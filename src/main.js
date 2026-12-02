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
import { createDirector } from './shell/director.js';
import { createCursor } from './shell/cursor.js';

const html = document.documentElement;
const isMobile = matchMedia('(max-width: 767px), (pointer: coarse)').matches;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCENE_SPACING = 160;   // world units between scene origins (along +x)
const HANDOFF_DURATION = 1.3; // seconds for the camera handoff between scenes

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
const cursor = createCursor({ gsap, theme, isMobile });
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
    renderer.clearDepth();
    renderer.render(cursor.scene, cursor.camera);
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

function showSection(m) {
    mounted.forEach((o) => {
        const on = o === m;
        o.section.classList.toggle('is-current', on);
        o.section.inert = !on;
        o.section.setAttribute('aria-hidden', String(!on));
        if (!on) { gsap.killTweensOf(o.section); gsap.set(o.section, { clearProps: 'opacity,visibility' }); }
    });
    m.section.querySelector('.scene-stage').scrollTop = 0;
    if (!instant()) gsap.fromTo(m.section, { autoAlpha: 0 }, { autoAlpha: 1, duration: .45, ease: 'power2.out', overwrite: true });
    else gsap.set(m.section, { autoAlpha: 1 });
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
    showSection(m);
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
    handoff = director.path(shots, { duration: direction > 0 ? HANDOFF_DURATION : HANDOFF_DURATION * .7, ease: 'power2.inOut' });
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

// Swipe left = Next, swipe right = Back (horizontal gestures only, so inner vertical scroll still works).
let touch = null;
addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; touch = { x: t.clientX, y: t.clientY }; }, { passive: true });
addEventListener('touchend', (e) => {
    if (!touch) return;
    const t = e.changedTouches[0]; const dx = t.clientX - touch.x, dy = t.clientY - touch.y; touch = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) { if (current < mounted.length - 1 || busy) next(); } else back();
}, { passive: true });

document.getElementById('themeToggle').addEventListener('click', () => theme.toggle());

// Start: first scene, or a deep-linked scene shown in its finished state (e.g. /#s10-built).
const startAt = Math.max(0, mounted.findIndex((m) => `#${m.mod.id}` === location.hash));
if (startAt > 0) enter(startAt, { direction: -1, immediate: true });
else enter(0, { direction: 1 });

// Expose for debugging in the console only.
if (import.meta.env.DEV) window.__shell = { mounted, director, cursor, gsap, next, back, enter };
