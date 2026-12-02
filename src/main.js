// Shell entry. Owns: the one canvas, render loop, the step controller (Next/Back), camera director,
// cursor narrator, theme toggle, reduced motion and no-WebGL fallbacks.
// The site is a sequence of full-screen scenes with no page scrolling. Entering a scene plays its GSAP
// timeline in real time, then waits on the finished state until the visitor presses Next.
// Scene agents must NOT edit this file; see docs/SCENE-CONTRACT.md.
import './styles/base.css';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { SCENES } from './scenes/index.js';
import { createTheme } from './shell/theme.js';
import { createDirector, EASE } from './shell/director.js';
import { createCursor } from './shell/cursor.js';

const html = document.documentElement;
const isMobile = matchMedia('(max-width: 767px), (pointer: coarse)').matches;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCENE_SPACING = 160;   // world units between scene origins (along +x)
const HANDOFF_DURATION = 1.4; // seconds for the camera handoff between scenes

let isStatic = html.classList.contains('is-static'); // no WebGL: canvas hidden, scenes still step
const instant = () => reducedMotion || isStatic;     // scenes jump to their end state
const theme = createTheme();

// ---------- Renderer (falls back to static if WebGL is unavailable) ----------
const canvas = document.getElementById('world');
let renderer = null;
if (!isStatic) {
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: false, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile ? 1.5 : 2));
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
const applyTheme = (t) => { world.fog.color.copy(t.colors.bg); renderer?.setClearColor(t.colors.bg, 1); };
theme.onChange(applyTheme); applyTheme(theme.tokens);

const director = createDirector({ camera, gsap });
const cursor = createCursor({ gsap, theme, isMobile, canvas: isStatic ? null : document.getElementById('cursorLayer') });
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
        director: sceneDirector, cursor,
        root: section, stage,
        theme: theme.tokens, onTheme: theme.onChange,
        isMobile, reducedMotion, isStatic,
        quality: isMobile ? 'low' : 'high',
        onFrame(fn) { hooks.add(fn); return () => hooks.delete(fn); },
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
const nextBtn = document.getElementById('nextScene');
const backBtn = document.getElementById('prevScene');
const stepNow = document.getElementById('stepNow');
const stepTotal = document.getElementById('stepTotal');
const announcer = document.getElementById('sceneAnnouncer');
const pad = (n) => String(n).padStart(2, '0');
stepTotal.textContent = pad(mounted.length);

let current = -1;
let handoff = null;   // running camera tween
let busy = false;     // true while a handoff or the scene timeline is running

const cameraShot = () => ({ position: director.state.p.toArray(), target: director.state.t.toArray(), fov: director.state.fov });

function setRendered(m, on) {
    m.group.visible = on && !isStatic;
    if (on) active.add(m.mod.id); else active.delete(m.mod.id);
    m.result.onActive?.(on);
}

// Apple-like section transition: the old layer eases back and blurs out, the new one settles in from a
// slight scale with a long expo landing. Direction only changes which way the subtle drift goes.
function showSection(m, from, direction = 1) {
    mounted.forEach((o) => {
        const on = o === m;
        o.section.classList.toggle('is-current', on);
        o.section.inert = !on;
        o.section.setAttribute('aria-hidden', String(!on));
        if (!on && o !== from) { gsap.killTweensOf(o.section); gsap.set(o.section, { clearProps: 'opacity,visibility,transform,filter' }); }
    });
    m.section.querySelector('.scene-stage').scrollTop = 0;
    gsap.killTweensOf(m.section);
    if (instant()) { gsap.set(m.section, { autoAlpha: 1, clearProps: 'transform,filter' }); if (from && from !== m) gsap.set(from.section, { clearProps: 'opacity,visibility,transform,filter' }); return; }
    if (from && from !== m) {
        gsap.killTweensOf(from.section);
        gsap.fromTo(from.section, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', y: 0 }, {
            autoAlpha: 0, scale: direction > 0 ? .97 : 1.03, filter: 'blur(8px)', y: direction > 0 ? -16 : 16,
            duration: .55, ease: 'power2.in', overwrite: true,
            onComplete: () => gsap.set(from.section, { clearProps: 'opacity,visibility,transform,filter' }),
        });
    }
    gsap.fromTo(m.section, { autoAlpha: 0, scale: direction > 0 ? 1.03 : .97, filter: 'blur(10px)', y: direction > 0 ? 18 : -18 }, {
        autoAlpha: 1, scale: 1, filter: 'blur(0px)', y: 0, duration: 1.1, delay: from ? .25 : 0, ease: EASE.enter, overwrite: true,
        onComplete: () => gsap.set(m.section, { clearProps: 'transform,filter' }),
    });
}

function updateControls() {
    const m = mounted[current];
    stepNow.textContent = pad(current + 1);
    backBtn.hidden = current <= 0;
    nextBtn.hidden = current >= mounted.length - 1;
    nextBtn.classList.toggle('is-ready', !busy);
    nextBtn.setAttribute('aria-label', busy ? 'Finish this scene' : `Next: ${mounted[current + 1]?.mod.title ?? ''}`);
    announcer.textContent = `Scene ${current + 1} of ${mounted.length}: ${m.mod.title}`;
    if (m.section.id && history.replaceState) history.replaceState(null, '', current ? `#${m.section.id}` : location.pathname + location.search);
}

function finished() { busy = false; updateControls(); }

/** Jump the current scene (and any running handoff) to its finished state. */
function finishNow() {
    const m = mounted[current];
    if (handoff) { handoff.progress(1); handoff = null; }
    m.timeline.progress(1).pause();
    finished();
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

    if (handoff) { handoff.kill(); handoff = null; }
    if (from) {
        if (direction > 0) from.timeline.progress(1).pause();  // leave the old scene finished
        else from.timeline.pause().progress(0);                // going back: un-play it so it replays next time
    }

    // A handoff interrupted mid-way may have left an older scene rendered: keep only `from` and `m`.
    mounted.forEach((o) => { if (o !== from && o !== m && active.has(o.mod.id)) setRendered(o, false); });
    current = to;
    showSection(m, from, direction);
    setRendered(m, true);

    const skipAnim = immediate || instant();
    let target;
    if (direction > 0 && !skipAnim) {
        m.timeline.pause().progress(0);
        target = m.home;
    } else {
        m.timeline.progress(1).pause();
        if (instant()) m.result.static?.(); // optional hand-tuned end layout for reduced motion / no WebGL
        target = m.end;
    }

    const done = () => { if (from && from !== m) setRendered(from, false); };

    if (skipAnim || !from) {
        director.apply(target);
        done();
        if (direction > 0 && !skipAnim) { busy = true; updateControls(); m.timeline.eventCallback('onComplete', finished).play(0); }
        else finished();
        return;
    }

    busy = direction > 0;
    updateControls();
    const style = m.mod.camera?.handoff === 'cut' ? 'glide' : (m.mod.camera?.handoff ?? 'zoomOut');
    const shots = direction > 0 ? director.handoffShots(fromShot, target, style) : director.handoffShots(fromShot, target, 'glide');
    handoff = director.path(shots, { duration: direction > 0 ? HANDOFF_DURATION : HANDOFF_DURATION * .75, ease: EASE.camera });
    handoff.eventCallback('onComplete', () => {
        handoff = null;
        done();
        if (direction > 0) m.timeline.eventCallback('onComplete', finished).play(0);
        else finished();
    });
    handoff.play(0);
}

function next() {
    if (busy) { finishNow(); return; }
    enter(current + 1, { direction: 1 });
}
function back() { enter(current - 1, { direction: -1 }); }

nextBtn.addEventListener('click', next);
backBtn.addEventListener('click', back);

const isField = (el) => el?.closest?.('input, textarea, select, [contenteditable="true"]');
const isControl = (el) => el?.closest?.('a, button, summary, [role="button"], input, textarea, select, [contenteditable="true"]');
addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (isField(e.target)) return;
    if ((e.key === 'Enter' || e.key === ' ') && isControl(e.target)) return; // let focused controls handle it
    if (['Enter', ' ', 'ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); if (current < mounted.length - 1 || busy) next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); back(); }
});

// ---------- Section navigation by wheel / touchpad / swipe ----------
// One gesture = one part. Arriving at a part plays ALL of its animation on its own (not scrubbed).
// Fast Linux touchpads fire long inertia streams, so: accumulate until a minimum delta, then lock for 1.2s,
// and after the lock also wait for a short quiet gap so the tail of the same flick can't move again.
// The stage's own internal scroll (small phones) wins until it reaches its edge.
const WHEEL_MIN = 60, WHEEL_LOCK = 1200, WHEEL_QUIET = 160;
let wheelAcc = 0, wheelLockUntil = 0, lastWheel = 0;

function forward() {
    if (current < mounted.length - 1) enter(current + 1, { direction: 1 }); // leaves the current part finished
    else if (busy) finishNow();
}
function stageCanScroll(dir) {
    const st = mounted[current]?.section.querySelector('.scene-stage');
    if (!st || st.scrollHeight - st.clientHeight < 2) return false;
    return dir > 0 ? st.scrollTop + st.clientHeight < st.scrollHeight - 1 : st.scrollTop > 0;
}

addEventListener('wheel', (e) => {
    if (e.ctrlKey) return; // pinch-zoom
    const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    const d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * scale;
    const dir = Math.sign(d);
    if (!dir) return;
    if (stageCanScroll(dir)) { wheelAcc = 0; return; }
    e.preventDefault();
    const now = performance.now();
    const gap = now - lastWheel; lastWheel = now;
    if (now < wheelLockUntil) return;
    if (gap < WHEEL_QUIET && now < wheelLockUntil + 700) return; // still the same flick's inertia
    if (gap > 250 || Math.sign(wheelAcc) !== dir) wheelAcc = 0;
    wheelAcc += d;
    if (Math.abs(wheelAcc) < WHEEL_MIN) return;
    wheelAcc = 0; wheelLockUntil = now + WHEEL_LOCK;
    if (dir > 0) forward(); else back();
}, { passive: false });

// Swipe up = Next, swipe down = Back (also left/right). Ignored while the stage can still scroll that way.
let touch = null, lastSwipe = 0;
addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; touch = { x: t.clientX, y: t.clientY }; }, { passive: true });
addEventListener('touchend', (e) => {
    if (!touch) return;
    const t = e.changedTouches[0]; const dx = t.clientX - touch.x, dy = t.clientY - touch.y; touch = null;
    const vertical = Math.abs(dy) > Math.abs(dx) * 1.2;
    const dist = vertical ? dy : dx;
    if (Math.abs(dist) < 60) return;
    const dir = dist < 0 ? 1 : -1;
    if (vertical && stageCanScroll(dir)) return;
    const now = performance.now();
    if (now - lastSwipe < 500) return;
    lastSwipe = now;
    if (dir > 0) forward(); else back();
}, { passive: true });

document.getElementById('themeToggle').addEventListener('click', () => theme.toggle());

// Start: first scene, or a deep-linked scene shown in its finished state (e.g. /#s10-built).
const startAt = Math.max(0, mounted.findIndex((m) => `#${m.mod.id}` === location.hash));
if (startAt > 0) enter(startAt, { direction: -1, immediate: true });
else enter(0, { direction: 1 });

// Expose for debugging in the console only.
if (import.meta.env.DEV) window.__shell = { mounted, director, cursor, gsap, next, back, enter };
