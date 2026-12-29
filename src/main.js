// Shell entry. Owns: the one canvas, render loop, the step controller (Next/Back), camera director,
// cursor narrator, theme toggle, reduced motion and no-WebGL fallbacks.
// The site is a sequence of full-screen scenes with no page scrolling. Entering a scene plays its GSAP
// timeline in real time, then waits on the finished state until the visitor presses Next.
// Scene agents must NOT edit this file; see docs/SCENE-CONTRACT.md.
import './styles/base.css';
import './styles/ios.css';
import './styles/view.css';
import './shell/chrome.css';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { SCENES } from './scenes/index.js';
import { createTheme } from './shell/theme.js';
import { createSound } from './shell/sound.js';
import { createDirector, EASE } from './shell/director.js';
import { motion, SPRING, SPRING_SOFT, DUR } from './shell/motion.js';
import { createCursor } from './shell/cursor.js';
import { createBackdrop } from './shell/backdrop.js';
import { mountViewSwitch, chapterOfScene, go } from './shell/view.js';
import { chapters, beats } from './data/portfolio.js';

const html = document.documentElement;
// Item 92: the visitor's layout choice (set before paint in index.html, stored in localStorage 'device').
const device = html.dataset.device === 'mobile' ? 'mobile' : 'desktop';
const isPhone = device === 'mobile';
const isMobile = isPhone || matchMedia('(max-width: 767px), (pointer: coarse)').matches;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCENE_SPACING = 160;   // world units between scene origins (along +x)
const HANDOFF_DURATION = DUR.camera; // seconds for the camera handoff between scenes

let isStatic = html.classList.contains('is-static'); // no WebGL: canvas hidden, scenes still step
const instant = () => reducedMotion || isStatic;     // scenes jump to their end state
const theme = createTheme();
const sound = createSound();

// ---------- Renderer (falls back to static if WebGL is unavailable) ----------
const canvas = document.getElementById('world');
let renderer = null;
if (!isStatic) {
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isPhone ? 1.25 : isMobile ? 1.5 : 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.autoClear = false;
    } catch {
        renderer = null;
        isStatic = true;
        html.classList.add('is-static');
    }
}

const world = new THREE.Scene();
world.fog = new THREE.Fog(theme.tokens.colors.bg, 40, 140);
world.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(6, 10, 8); world.add(sun);
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 400);
const setPage = createBackdrop(document.getElementById('world'));
setPage('cover');
const applyTheme = (t) => { world.fog.color.copy(t.colors.bg); renderer?.setClearColor(t.colors.bg, 0); };
theme.onChange(applyTheme); applyTheme(theme.tokens);

const director = createDirector({ camera, gsap });
const cursor = createCursor({ gsap, theme, isMobile, touch: isPhone, sound, canvas: isStatic ? null : document.getElementById('cursorLayer') });
gsap.ticker.lagSmoothing(0);

// ---------- Frame hooks + render loop ----------
const frameHooks = new Map(); // sceneId -> Set(fn)
const active = new Set();      // scenes currently rendered (current, plus the outgoing one during a handoff)
const clock = new THREE.Clock();
function tick() {
    if (isStatic || !renderer || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
    for (const id of active) frameHooks.get(id)?.forEach((fn) => fn(dt, t));
    director.update();
    cursor.frame();
    renderer.clear();
    if (active.size) renderer.render(world, camera);
    cursor.render(); // separate top-most canvas: the cursor is always above every DOM layer
}
gsap.ticker.add(tick);

function resize() {
    if (!renderer) return;
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    cursor.resize();
}
addEventListener('resize', resize); resize();

// ---------- Hand-over info (Round 5 item 40) ----------
// ctx.handoff lets a scene read the previous part while it is still painted at its END state, so its own
// first frame can replicate it exactly (same element, same position) before morphing.
let lastFrom = null;
function handoffInfo(o) {
    return {
        id: o.mod.id, section: o.section, result: o.result,
        /** Viewport rect of an element in the previous part's end state (null if absent). */
        rectOf(sel) { const el = typeof sel === 'string' ? o.section.querySelector(sel) : sel; return el ? el.getBoundingClientRect() : null; },
        /** Deep clone of an element of the previous part (ids removed, aria-hidden) to seed a replica. */
        clone(sel) {
            const el = typeof sel === 'string' ? o.section.querySelector(sel) : sel;
            if (!el) return null;
            const c = el.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
            c.setAttribute('aria-hidden', 'true'); return c;
        },
    };
}

// ---------- Mount scenes ----------
const mounted = [];
SCENES.forEach((mod, i) => {
    const section = document.getElementById(mod.id);
    if (!section) { console.warn(`[shell] no section for ${mod.id}`); return; }
    const stage = section.querySelector('.scene-stage');

    const origin = new THREE.Vector3(i * SCENE_SPACING, 0, 0);
    const group = new THREE.Group(); group.name = mod.id; group.position.copy(origin); group.visible = false;
    world.add(group);
    const home = mod.camera?.home ?? { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };
    const sceneDirector = director.scoped(origin, home);
    const hooks = new Set(); frameHooks.set(mod.id, hooks);

    const ctx = {
        THREE, gsap,
        id: mod.id, index: i,
        scene: group, world, camera, renderer,
        director: sceneDirector, cursor, sound, motion,
        root: section, stage,
        theme: theme.tokens, onTheme: theme.onChange,
        device, isMobile, reducedMotion, isStatic,
        quality: isMobile ? 'low' : 'high',
        onFrame(fn) { hooks.add(fn); return () => hooks.delete(fn); },
        /** Same as pressing > (for visitor buttons inside a scene, e.g. s04 "Read the answer"). */
        next: () => next(),
        /** Previous part's end state while entering forward (null otherwise). See SCENE-CONTRACT "Continuity". */
        get handoff() { return lastFrom && mounted[current]?.mod.id === mod.id ? handoffInfo(lastFrom) : null; },
        /** The part before this one in story order (its <section>), for replicas built at mount time. */
        get prevSection() { return i > 0 ? document.getElementById(SCENES[i - 1].id) : null; },
    };

    cursor.scope(section);
    let result;
    try { result = mod.mount(ctx) ?? {}; } catch (err) { console.error(`[shell] ${mod.id} failed to mount`, err); result = {}; }
    cursor.scope(document);
    const timeline = (result.timeline ?? gsap.timeline()).pause();
    if (mod.speed) timeline.timeScale(mod.speed);

    mounted.push({ mod, section, group, timeline, result, home: sceneDirector.home(), end: sceneDirector.end() });
});

// ---------- Step controller ----------
// Round 4: icon-only < > buttons; navigation is LOCKED while a part plays (wheel, swipe and keys do nothing;
// only > works and it skips to the end of the current animation). Scenes may declare internal `steps`
// (> stops at each) or `scrub` mode (the wheel scrubs the timeline). Each scene picks its entry `transition`.
const nextBtn = document.getElementById('nextScene');
const backBtn = document.getElementById('prevScene');
const stepper = document.querySelector('.stepper');
const stepNow = document.getElementById('stepNow');
const stepTotal = document.getElementById('stepTotal');
const announcer = document.getElementById('sceneAnnouncer');
const intro = document.getElementById('intro');
const scrubHint = document.getElementById('scrubHint');
if (isPhone) {
    document.getElementById('scrubLabel').textContent = 'Swipe up, or tap Next';
    document.querySelectorAll('.intro-lead').forEach((lead) => { lead.textContent = 'Better experience with headphones.'; });
}
const pad = (n) => String(n).padStart(2, '0');
stepTotal.textContent = pad(mounted.length);

let current = -1;      // -1 = intro screen
let handoff = null;    // running camera tween
let busy = false;      // true while a handoff, a scene timeline or a step segment is playing
let stepIdx = 0;       // index of the next stop in the current scene's steps
let scrubTween = null;

const cameraShot = () => ({ position: director.state.p.toArray(), target: director.state.t.toArray(), fov: director.state.fov });

/** Resolve a scene's step stops (labels or seconds) to sorted timeline times strictly inside (0, duration). */
function stopsOf(m) {
    const raw = m.result.steps;
    if (!Array.isArray(raw) || !raw.length) return [];
    const dur = m.timeline.duration();
    return raw.map((s) => (typeof s === 'string' ? m.timeline.labels[s] : s))
        .filter((t) => typeof t === 'number' && t > 0 && t < dur).sort((a, b) => a - b);
}
const restOf = (m) => (m.result.rest && !instant() ? m.timeline.labels[m.result.rest] : null);
const isRested = (m) => { const at = restOf(m); return m.timeline.progress() >= 1 || (at != null && m.timeline.time() >= at - 1e-3); };
const isScrub = (m) => !!m?.result.scrub && !instant();

function setRendered(m, on) {
    m.group.visible = on && !isStatic;
    if (on) active.add(m.mod.id); else active.delete(m.mod.id);
    m.result.onActive?.(on);
}

// ---------- Transition library (item 30) ----------
// Every transition uses the shared spring curves (item 56): starts at once, decelerates softly. A scene picks how it ARRIVES with `transition` in its module.
// Going back always uses 'fade' in reverse.
const clearT = 'opacity,visibility,transform,filter,transformOrigin,zIndex';
const TRANSITIONS = {
    // Out: ease back + blur; in: settle from a slight scale + blur.
    fade: { out: { autoAlpha: 0, scale: .97, filter: 'blur(8px)', y: -14 }, from: { autoAlpha: 0, scale: 1.03, filter: 'blur(10px)', y: 16 }, outDur: .35, inDur: .5, delay: .1 },
    // Page turn to the right: the old page swings away around its left edge, the new one lies beneath.
    turnRight: {
        setup: (o, n) => { gsap.set(o, { transformOrigin: '0% 50%', zIndex: 3 }); gsap.set(n, { zIndex: 2 }); o.classList.add('is-turning'); },
        out: { rotationY: -100, autoAlpha: 0, filter: 'brightness(.85)' }, from: { autoAlpha: 0, scale: .96, y: 10 }, outDur: .6, inDur: .45, delay: .06,
    },
    // Page turn to the left (mirror).
    turnLeft: {
        setup: (o, n) => { gsap.set(o, { transformOrigin: '100% 50%', zIndex: 3 }); gsap.set(n, { zIndex: 2 }); o.classList.add('is-turning'); },
        out: { rotationY: 100, autoAlpha: 0, filter: 'brightness(.85)' }, from: { autoAlpha: 0, scale: .96, y: 10 }, outDur: .6, inDur: .45, delay: .06,
    },
    // The camera flies away from the old place and arrives somewhere else: old layer recedes into depth,
    // new one comes in from the side and from depth. Paired with a long camera 'flyAway' handoff.
    flyAway: {
        out: { z: -900, rotationY: 18, autoAlpha: 0, filter: 'blur(6px)' }, from: { z: -700, x: '60vw', rotationY: -24, autoAlpha: 0, filter: 'blur(6px)' },
        outDur: .55, inDur: .75, delay: .18, camera: 'flyAway',
    },
    // The camera dives in: old layer rushes past the viewer, the new one grows from the distance.
    flyIn: {
        out: { z: 500, autoAlpha: 0, filter: 'blur(10px)' }, from: { z: -800, autoAlpha: 0, filter: 'blur(8px)' },
        outDur: .45, inDur: .7, delay: .12, camera: 'zoomIn',
    },
    // Instant hand-over for parts that continue the previous part's exact end UI (item 23).
    seamless: { out: { autoAlpha: 0 }, from: { autoAlpha: 1 }, outDur: .01, inDur: .01, delay: 0 },
};
const T_EASE = SPRING;

const afterPaint = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn)); // incoming has painted a frame

/**
 * Round 5 item 40: never a blank frame. The outgoing part stays fully visible underneath (or on top for page
 * turns, which reveal the incoming part already at full opacity) until the incoming part has painted and
 * finished arriving; only then is it hidden. `continuesFrom` parts appear instantly on top of the outgoing part
 * (their first frame replicates its end state), so the hand-over is invisible and the scene's own morph plays.
 */
function showSection(m, from, direction = 1) {
    mounted.forEach((o) => {
        const on = o === m;
        o.section.classList.toggle('is-current', on);
        o.section.inert = !on;
        o.section.setAttribute('aria-hidden', String(!on));
        if (!on && o !== from) { gsap.killTweensOf(o.section); o.section.classList.remove('is-turning', 'is-outgoing'); gsap.set(o.section, { clearProps: clearT }); }
    });
    m.section.querySelector('.scene-stage').scrollTop = 0;
    gsap.killTweensOf(m.section);
    const release = () => { if (!from || from === m) return; from.section.classList.remove('is-turning', 'is-outgoing'); gsap.set(from.section, { clearProps: clearT }); };
    if (from && from !== m) { gsap.killTweensOf(from.section); from.section.classList.add('is-outgoing'); } // stays painted
    if (instant() || (!from && direction > 0)) { gsap.set(m.section, { autoAlpha: 1, clearProps: 'transform,filter' }); afterPaint(release); return; }
    const continues = direction > 0 && continuesFrom(m);
    const t = continues ? TRANSITIONS.seamless : direction > 0 ? (TRANSITIONS[m.mod.transition] ?? TRANSITIONS.fade) : TRANSITIONS.fade;
    const rev = direction < 0;
    const flip = (v) => (rev ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'number' && ['y', 'scale'].includes(k) ? (k === 'scale' ? 2 - x : -x) : x])) : v);
    const turning = !!t.setup && from && from !== m;
    if (from && from !== m) {
        if (turning) t.setup(from.section, m.section);
        else { gsap.set(from.section, { zIndex: 2 }); gsap.set(m.section, { zIndex: 3 }); }
        // Outgoing: movement only; its opacity is kept (except a page turn, whose page swings away on top).
        const { autoAlpha, ...move } = flip(t.out);
        gsap.to(from.section, { ...(turning ? flip(t.out) : move), duration: t.outDur, ease: T_EASE, overwrite: true });
        // Non-turn: once the incoming part is mostly in (and painted), the outgoing one dissolves beneath it,
        // so the two never both sit at low opacity (no blank or empty-looking frame). Seamless: hidden after paint.
        if (!turning && !continues) gsap.to(from.section, { autoAlpha: 0, duration: t.inDur * .5, delay: t.inDur * .45, ease: T_EASE, overwrite: false });
    }
    // Incoming under a turning page is already fully opaque, so nothing blank ever shows.
    const fromVars = turning ? { ...flip(t.from), autoAlpha: 1 } : { ...flip(t.from) };
    gsap.fromTo(m.section, fromVars, {
        autoAlpha: 1, scale: 1, filter: 'blur(0px)', x: 0, y: 0, z: 0, rotationY: 0,
        duration: t.inDur, delay: from && !continues ? Math.min(t.delay, .1) : 0, ease: T_EASE, overwrite: true,
        onComplete: () => { gsap.set(m.section, { clearProps: clearT }); afterPaint(release); },
    });
}

/** A scene that begins on the previous part's end UI: `continuesFrom: true` (or the old `transition: 'seamless'`). */
const continuesFrom = (m) => !!m.mod.continuesFrom || m.mod.transition === 'seamless';

const railChapter = document.getElementById('railChapter');
const railBeat = document.getElementById('railBeat');
const railFill = document.getElementById('railFill');
const railTicks = document.getElementById('railTicks');
const railEl = document.querySelector('.story-rail');
const sceneOrder = mounted.map((m) => m.mod.id);
railTicks.innerHTML = chapters.map((c) => {
    const at = sceneOrder.indexOf(c.scenes[0]);
    return at > 0 ? `<i style="left:${(at / sceneOrder.length) * 100}%"></i>` : '';
}).join('');
const labelOf = (m) => beats[m.mod.id] ?? m.mod.title;
let railKey = '';
function setRailText(chapter, beat, upNext) {
    const key = `${chapter}|${beat}|${upNext}`;
    if (key === railKey) return;
    const changedChapter = railKey.split('|')[0] !== chapter;
    railKey = key;
    const write = () => {
        railChapter.textContent = chapter;
        railBeat.textContent = beat;
        railEl.classList.toggle('is-next', upNext);
    };
    if (instant() || !railChapter.textContent) { write(); return; }
    const targets = changedChapter ? [railChapter, railBeat] : [railBeat];
    gsap.to(targets, { y: -6, autoAlpha: 0, duration: DUR.micro, ease: 'power2.in', overwrite: true, onComplete: () => {
        write();
        gsap.fromTo(targets, { y: 6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: DUR.fast, ease: SPRING, stagger: .04, overwrite: true });
    } });
}
function updateRail() {
    if (current < 0) { railEl.classList.add('is-hidden'); railFill.style.transform = 'scaleX(0)'; return; }
    railEl.classList.remove('is-hidden');
    const m = mounted[current];
    const p = Math.min(1, Math.max(0, m.timeline.progress() || 0));
    railFill.style.transform = `scaleX(${(current + p) / mounted.length})`;
    const ch = chapterOfScene(m.mod.id);
    const nextM = mounted[current + 1];
    const ready = isRested(m) && !busy && nextM;
    if (ready) setRailText('Up next', labelOf(nextM), true);
    else setRailText(ch.name, labelOf(m), false);
}
gsap.ticker.add(updateRail);

function updateControls() {
    updateRail();
    const m = mounted[current];
    const scrubbing = isScrub(m) && m.timeline.progress() < 1;
    stepper.classList.toggle('is-locked', busy);
    scrubHint.classList.toggle('is-on', !!scrubbing && !busy && !scrubTween?.glide);
    if (current < 0) {
        stepNow.textContent = '00'; backBtn.hidden = true; nextBtn.hidden = false;
        nextBtn.classList.add('is-ready'); nextBtn.setAttribute('aria-label', 'Start the story');
        announcer.textContent = 'Introduction: this portfolio tells a story.';
        return;
    }
    stepNow.textContent = pad(current + 1);
    backBtn.hidden = false;
    backBtn.disabled = busy;
    const atEnd = isRested(m);
    nextBtn.hidden = current >= mounted.length - 1 && atEnd && !busy;
    nextBtn.classList.toggle('is-ready', !busy);
    nextBtn.setAttribute('aria-label', busy ? 'Skip animation' : !atEnd ? 'Next step' : `Next: ${mounted[current + 1] ? labelOf(mounted[current + 1]) : ''}`);
    announcer.textContent = `Part ${current + 1} of ${mounted.length}: ${chapterOfScene(m.mod.id).name}, ${labelOf(m)}`;
    if (m.section.id && history.replaceState) history.replaceState(null, '', current ? `#${m.section.id}` : location.pathname + location.search);
}

function finished() { busy = false; updateControls(); }

// Item 76: a scene returning `autoNext: true` moves on by itself once it has PLAYED (forward) to its end.
let autoTimer = null;
function reachedEnd(m) {
    finished();
    if (!m.result.autoNext || isScrub(m)) return;
    autoTimer?.kill();
    autoTimer = gsap.delayedCall(AUTO_NEXT_BEAT, () => {
        autoTimer = null;
        if (mounted[current] === m && !busy && m.timeline.progress() >= 1) next();
    });
}
const AUTO_NEXT_BEAT = .35;

/** Play the current scene from where it is to its next stop (a step or the end). */
function playSegment() {
    const m = mounted[current];
    const stops = stopsOf(m);
    const tl = m.timeline;
    while (stepIdx < stops.length && stops[stepIdx] <= tl.time() + 1e-3) stepIdx++;
    busy = true; updateControls();
    if (stepIdx < stops.length) {
        const at = stops[stepIdx++];
        tl.eventCallback('onComplete', null);
        tl.play();
        tl.addPause(at);
        const check = () => { if (tl.time() >= at - 1e-3 || !tl.isActive()) { gsap.ticker.remove(check); tl.removePause(at); tl.pause(at); finished(); } };
        gsap.ticker.add(check);
        m.stopCheck = check;
    } else {
        tl.eventCallback('onComplete', () => reachedEnd(m)).play();
    }
}
function clearStopCheck(m) { if (m?.stopCheck) { gsap.ticker.remove(m.stopCheck); m.stopCheck = null; } }

/** > while playing: jump to the end of what is playing (the next stop, or the end of the scene). */
function finishNow() {
    const m = mounted[current];
    if (handoff) { const h = handoff; handoff = null; h.progress(1); return; } // its onComplete starts the scene
    if (scrubTween) { scrubTween.kill(); scrubTween = null; }
    const stops = stopsOf(m);
    clearStopCheck(m);
    const at = stepIdx > 0 && stepIdx <= stops.length && m.timeline.time() < stops[stepIdx - 1] ? stops[stepIdx - 1] : null;
    if (at != null) { m.timeline.removePause(at); m.timeline.pause(at, false); }
    else { m.timeline.progress(1).pause(); reachedEnd(m); return; }
    finished();
}

/** Start the scene once the camera is home (forward). */
function startScene(m) {
    stepIdx = 0;
    if (isScrub(m)) { m.timeline.pause(0); finished(); glideToStop(m, m.result.scrubOpen); return; }
    playSegment();
}

/**
 * Show scene `to`. Forward: the scene plays from the start after the camera arrives.
 * Backward: the scene shows its finished state (camera glides to the shot it ends on).
 */
function enter(to, { direction = 1, immediate = false } = {}) {
    if (to < 0 || to >= mounted.length || to === current) return;
    const from = mounted[current];
    const m = mounted[to];
    const fromShot = cameraShot();
    if (current < 0) hideIntro();

    if (handoff) { handoff.kill(); handoff = null; }
    autoTimer?.kill(); autoTimer = null;
    if (scrubTween) { scrubTween.kill(); scrubTween = null; }
    clearStopCheck(from);
    if (from) {
        if (direction > 0) from.timeline.progress(1).pause();
        else from.timeline.pause().progress(0);
        try { from.result.onLeave?.({ direction }); } catch (err) { console.error(err); } // e.g. stop an ambience bed
    }

    mounted.forEach((o) => { if (o !== from && o !== m && active.has(o.mod.id)) setRendered(o, false); });
    current = to;
    lastFrom = direction > 0 ? from ?? null : null;
    setPage(m.mod.id);
    try { m.result.onEnter?.({ from: lastFrom ? handoffInfo(lastFrom) : null, direction }); } catch (err) { console.error(err); }
    showSection(m, from, direction);
    setRendered(m, true);

    const skipAnim = immediate || instant();
    let target;
    if (direction > 0 && !skipAnim) { m.timeline.pause().progress(0); target = m.home; }
    else {
        if (restOf(m) != null) m.timeline.pause(restOf(m)); else m.timeline.progress(1).pause();
        stepIdx = stopsOf(m).length;
        if (instant()) m.result.static?.();
        target = m.end;
    }

    const done = () => { if (from && from !== m) setRendered(from, false); };

    if (skipAnim || !from || (direction > 0 && continuesFrom(m))) {
        if (from && !skipAnim) { // continues: no camera trip, the scene's first frame IS the previous end
            director.apply(target);
            busy = true; updateControls();
            afterPaint(() => { done(); startScene(m); });
            return;
        }
        director.apply(target);
        done();
        if (direction > 0 && !skipAnim) startScene(m);
        else finished();
        return;
    }

    busy = direction > 0;
    updateControls();
    const tr = TRANSITIONS[m.mod.transition];
    const camStyle = m.mod.camera?.handoff === 'cut' ? 'glide' : (m.mod.camera?.handoff ?? tr?.camera ?? 'zoomOut');
    const style = camStyle === 'flyAway' ? 'zoomOut' : camStyle;
    const dur = camStyle === 'flyAway' ? HANDOFF_DURATION * 1.15 : HANDOFF_DURATION;
    const shots = direction > 0 ? director.handoffShots(fromShot, target, style) : director.handoffShots(fromShot, target, 'glide');
    if (direction > 0 && camStyle === 'flyAway' && shots.length >= 2) {
        // Lift the mid shot high and wide so the camera visibly leaves for another place.
        const mid = shots[Math.floor(shots.length / 2)];
        if (mid?.position) mid.position = [mid.position[0], mid.position[1] + 18, mid.position[2] + 26];
    }
    handoff = director.path(shots, { duration: direction > 0 ? dur : HANDOFF_DURATION * .7, ease: EASE.camera });
    handoff.eventCallback('onComplete', () => {
        handoff = null;
        done();
        if (direction > 0) startScene(m);
        else finished();
    });
    handoff.play(0);
}

function next() {
    if (current < 0) { enter(0, { direction: 1 }); return; }
    if (busy) { finishNow(); return; }
    const m = mounted[current];
    if (m.timeline.progress() < 1) {
        if (isScrub(m)) { glideToStop(m); return; }
        playSegment(); return;
    }
    enter(current + 1, { direction: 1 });
}
function back() {
    if (busy) return; // locked while playing
    if (current === 0) { showIntro(); return; }
    enter(current - 1, { direction: -1 });
}

// ---------- Intro (item 33) ----------
function showIntro() {
    const m = mounted[current];
    clearStopCheck(m);
    if (m) { m.timeline.pause().progress(0); m.section.classList.remove('is-current'); setRendered(m, false); }
    current = -1;
    setPage('cover');
    intro.hidden = false;
    if (!instant()) gsap.fromTo(intro, { autoAlpha: 0, scale: .96, y: 12 }, { autoAlpha: 1, scale: 1, y: 0, duration: DUR.slow, ease: SPRING_SOFT, clearProps: 'transform' });
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    finished();
}
function hideIntro() {
    if (instant()) { intro.hidden = true; return; }
    gsap.to(intro, { autoAlpha: 0, duration: .06, ease: 'none', onComplete: () => { intro.hidden = true; gsap.set(intro, { clearProps: 'opacity,visibility,transform' }); } });
}

// ---------- Scrub mode (item 31) ----------
const SCRUB_PX = 2400; // default wheel distance for a whole scrub timeline
function scrubTo(p, quick = false) {
    const m = mounted[current];
    const tl = m.timeline;
    p = Math.min(1, Math.max(0, p));
    if (scrubTween) scrubTween.kill();
    scrubTween = gsap.to(tl, {
        progress: p, duration: quick ? DUR.slow : DUR.base, ease: SPRING, overwrite: true,
        onComplete: () => { scrubTween = null; updateControls(); },
    });
    updateControls();
}

const scrubBase = (m) => (scrubTween && !scrubTween.glide ? scrubTween.vars.progress : m.timeline.progress());

function glideToStop(m, seconds) {
    const tl = m.timeline, dur = tl.duration();
    const from = scrubTween ? scrubTween.vars.progress : tl.progress();
    const stop = (m.result.scrubStops ?? []).map((s) => tl.labels[s] / dur).find((p) => p > from + .004) ?? 1;
    scrubTween?.kill();
    scrubTween = gsap.to(tl, {
        progress: stop, duration: seconds ?? Math.min(6, Math.max(.7, (stop - tl.progress()) * dur / 1.8)), ease: seconds ? 'none' : 'sine.inOut', overwrite: true,
        onComplete: () => { scrubTween = null; updateControls(); },
    });
    scrubTween.glide = true;
    updateControls();
}

nextBtn.addEventListener('click', next);
backBtn.addEventListener('click', back);

// ---------- Item 24: the visitor cannot click what the narrator clicks ----------
// Real (trusted) pointer/keyboard activations inside a scene are swallowed unless the target sits inside an
// element marked [data-visitor]. Programmatic clicks from scene timelines (untrusted) still pass.
const storyEl = document.getElementById('story');
const visitorOK = (e) => !e.isTrusted || !!e.target.closest?.('[data-visitor]');
['click', 'dblclick', 'contextmenu', 'pointerdown', 'mousedown', 'auxclick'].forEach((type) =>
    storyEl.addEventListener(type, (e) => { if (!visitorOK(e)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true));
// Keep narrated controls out of the tab order so keyboard users land only on visitor controls.
function inertNarrated() {
    storyEl.querySelectorAll('.scene a[href], .scene button, .scene input, .scene textarea, .scene select, .scene [tabindex], .scene summary')
        .forEach((el) => { if (!el.closest('[data-visitor]') && el.tabIndex >= 0) { el.tabIndex = -1; el.dataset.narrated = ''; } });
}
inertNarrated();

const isField = (el) => el?.closest?.('input, textarea, select, [contenteditable="true"]');
const isControl = (el) => el?.closest?.('a, button, summary, [role="button"], input, textarea, select, [contenteditable="true"]');
addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!chooser.hidden) return; // item 92: the device chooser takes the keys
    if (isField(e.target)) return;
    if ((e.key === 'Enter' || e.key === ' ') && isControl(e.target)) return;
    const fwd = ['Enter', ' ', 'ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key);
    const bwd = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key);
    if (!fwd && !bwd) return;
    e.preventDefault();
    if (busy) return; // locked: only the > button skips
    const m = mounted[current];
    if (isScrub(m) && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key.startsWith('Page'))) {
        const p = m.timeline.progress();
        if (fwd && p < 1) { scrubTo(p + .12); return; }
        if (bwd && p > 0) { scrubTo(p - .12); return; }
    }
    if (fwd) { if (current < 0 || current < mounted.length - 1 || m.timeline.progress() < 1) next(); }
    else back();
});

// ---------- Wheel / touchpad / swipe ----------
// Item 80: the wheel never changes parts. It only drives scrub parts (Part 7's road) between progress 0 and 1;
// moving on is always < / > or the arrow keys. Locked while a part plays.

function forward() {
    if (current < 0 || current < mounted.length - 1) next();
    else if (mounted[current].timeline.progress() < 1) next();
}
function stageCanScroll(dir) {
    const st = mounted[current]?.section.querySelector('.scene-stage');
    if (!st || st.scrollHeight - st.clientHeight < 2) return false;
    return dir > 0 ? st.scrollTop + st.clientHeight < st.scrollHeight - 1 : st.scrollTop > 0;
}

function innerCanScroll(from, dir) {
    for (let el = from; el && el !== storyEl && el !== document.body; el = el.parentElement) {
        if (el.scrollHeight - el.clientHeight < 2 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
        if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
}

addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;
    const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    const d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * scale;
    const dir = Math.sign(d);
    if (!dir) return;
    if (current >= 0 && (stageCanScroll(dir) || (!busy && Math.abs(e.deltaY) >= Math.abs(e.deltaX) && innerCanScroll(e.target, dir)))) return;
    e.preventDefault();
    if (busy) return; // locked while playing
    const m = mounted[current];
    if (isScrub(m)) {
        const target = scrubBase(m);
        if ((dir > 0 && target < 1) || (dir < 0 && target > 0)) {
            scrubTo(target + d / (m.result.scrubDistance || SCRUB_PX));
        }
    }
    // Item 80: outside a scrub part's road the wheel never changes parts; only < > / keys do.
}, { passive: false });

let touch = null, lastSwipe = 0;
// A scene element marked [data-own-gestures] (e.g. Part 7's orbitable venue in its end state) keeps its touch drags:
// they never become swipes between parts. See SCENE-CONTRACT "Own gestures".
addEventListener('touchstart', (e) => {
    if (e.target.closest?.('[data-own-gestures]')) { touch = null; return; }
    const t = e.changedTouches[0]; touch = { x: t.clientX, y: t.clientY, inList: innerCanScroll(e.target, 1) || innerCanScroll(e.target, -1) };
}, { passive: true });
// Mobile (item 93): a vertical drag scrubs a scrub part continuously (finger follows the road).
addEventListener('touchmove', (e) => {
    if (!touch || busy) return;
    const m = mounted[current];
    if (!isScrub(m)) return;
    const t = e.changedTouches[0]; const dx = t.clientX - touch.x, dy = t.clientY - touch.y;
    if (!touch.scrub && (Math.abs(dy) < 12 || Math.abs(dy) < Math.abs(dx) * 1.2)) return;
    if (!touch.scrub) { touch.scrub = true; touch.lastY = t.clientY; }
    const d = touch.lastY - t.clientY; touch.lastY = t.clientY;
    const target = scrubBase(m);
    if ((d > 0 && target < 1) || (d < 0 && target > 0)) scrubTo(target + d / (innerHeight * 2.5));
}, { passive: true });
addEventListener('touchend', (e) => {
    if (!touch) return;
    if (touch.scrub) { touch = null; return; }
    const t = e.changedTouches[0]; const dx = t.clientX - touch.x, dy = t.clientY - touch.y, inList = touch.inList; touch = null;
    const vertical = Math.abs(dy) > Math.abs(dx) * 1.2;
    const dist = vertical ? dy : dx;
    if (Math.abs(dist) < 60 || busy) return;
    const dir = dist < 0 ? 1 : -1;
    if (vertical && current >= 0 && (stageCanScroll(dir) || inList)) return;
    const m = mounted[current];
    if (isScrub(m)) {
        const p = m.timeline.progress();
        if ((dir > 0 && p < 1) || (dir < 0 && p > 0)) { scrubTo(p + dir * Math.min(.35, Math.abs(dist) / innerHeight)); return; }
    }
    // Item 80: a vertical swipe (scroll gesture) never changes parts; a horizontal swipe still does (touch has no < > reach issue).
    if (vertical) return;
    const now = performance.now();
    if (now - lastSwipe < 500) return;
    lastSwipe = now;
    if (dir > 0) forward(); else back();
}, { passive: true });

document.getElementById('themeToggle').addEventListener('click', () => theme.toggle());

// ---------- Item 92: device chooser + toggle ----------
// Scenes read ctx.device at mount, so a different layout means a reload (same part via the hash).
const deviceToggle = document.getElementById('deviceToggle');
deviceToggle.setAttribute('aria-label', isPhone ? 'Switch to desktop layout' : 'Switch to mobile layout');
function chooseDevice(choice) {
    try { localStorage.setItem('device', choice); } catch { /* private mode: choice lasts this page only */ }
    html.classList.remove('needs-device');
    if (choice !== device) { html.dataset.device = choice; location.reload(); return true; }
    return false;
}
deviceToggle.addEventListener('click', () => chooseDevice(isPhone ? 'desktop' : 'mobile'));
const chooser = document.getElementById('deviceChooser');
function showChooser() {
    const coarse = matchMedia('(pointer: coarse)').matches && innerWidth < 768;
    chooser.querySelectorAll('[data-device-choice]').forEach((b) => {
        b.classList.toggle('is-suggested', b.dataset.deviceChoice === (coarse ? 'mobile' : 'desktop'));
        b.addEventListener('click', () => {
            if (chooseDevice(b.dataset.deviceChoice)) return;
            const done = () => { chooser.hidden = true; nextBtn.focus({ preventScroll: true }); };
            if (instant()) done();
            else gsap.to(chooser, { autoAlpha: 0, duration: DUR.fast, ease: 'power2.in', onComplete: () => { done(); gsap.set(chooser, { clearProps: 'opacity,visibility' }); } });
        });
    });
    chooser.hidden = false;
    chooser.querySelector('.is-suggested')?.focus({ preventScroll: true });
}


// A link to another part while the site is open (e.g. clicking /#s07-journey, or editing the address bar)
// jumps straight there in its finished state, like a fresh deep link. replaceState never fires this.
addEventListener('hashchange', () => {
    const i = mounted.findIndex((m) => `#${m.mod.id}` === location.hash);
    if (i < 0 || i === current) return;
    if (current < 0) intro.hidden = true;
    enter(i, { direction: -1, immediate: true });
});

// Start: the intro, or a deep-linked scene shown in its finished state (e.g. /#s10-built).
const startAt = mounted.findIndex((m) => `#${m.mod.id}` === location.hash);
if (startAt >= 0) { intro.hidden = true; enter(startAt, { direction: -1, immediate: true }); }
else { intro.hidden = false; updateControls(); }
if (html.classList.contains('needs-device')) showChooser();

document.getElementById('introLofi')?.addEventListener('click', () => go('lofi'));
mountViewSwitch({ anchorFor: () => (current >= 0 ? chapterOfScene(mounted[current].mod.id).id : '') });

if (import.meta.env.DEV) window.__shell = { mounted, director, cursor, gsap, next, back, enter };
