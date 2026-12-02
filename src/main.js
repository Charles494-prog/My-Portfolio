// Shell entry. Owns: the one canvas, render loop, Lenis, ScrollTrigger wiring, camera director,
// cursor narrator, dock, Skip animation, reduced motion and mobile fallbacks.
// Scene agents must NOT edit this file; see docs/SCENE-CONTRACT.md.
import './styles/base.css';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { SCENES, CHAPTERS } from './scenes/index.js';
import { createTheme } from './shell/theme.js';
import { createDirector } from './shell/director.js';
import { createCursor } from './shell/cursor.js';

gsap.registerPlugin(ScrollTrigger);

const html = document.documentElement;
const isMobile = matchMedia('(max-width: 767px), (pointer: coarse)').matches;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCENE_SPACING = 160;   // world units between scene origins (along +x)
const HANDOFF_SHARE = 0.12;  // share of each scene's scroll used by the camera handoff into it

let isStatic = html.classList.contains('is-static');
const theme = createTheme();

// ---------- Renderer (falls back to static if WebGL is unavailable) ----------
const canvas = document.getElementById('world');
let renderer = null;
if (!isStatic) {
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: false, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile ? 1.5 : 2)); // DPR cap 2 (1.5 on phones)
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
world.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(6, 10, 8); world.add(sun);
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 400);
const applyTheme = (t) => { world.fog.color.copy(t.colors.bg); renderer?.setClearColor(t.colors.bg, 1); };
theme.onChange(applyTheme); applyTheme(theme.tokens);

const director = createDirector({ camera, gsap });
const cursor = createCursor({ gsap, theme, isMobile });

// ---------- Smooth scroll ----------
let lenis = null;
if (!isStatic) {
    lenis = new Lenis({ lerp: isMobile ? 0.14 : 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
}
gsap.ticker.lagSmoothing(0);

function goTo(target, { immediate = false } = {}) {
    const el = typeof target === 'string' ? document.getElementById(target) : target;
    if (!el) return;
    if (lenis && !immediate) lenis.scrollTo(el, { duration: 1.4 });
    else el.scrollIntoView({ behavior: immediate || reducedMotion ? 'auto' : 'smooth' });
}

// ---------- Frame hooks + render loop ----------
const frameHooks = new Map(); // sceneId -> Set(fn)
const active = new Set();      // scenes within one viewport of the screen
const clock = new THREE.Clock();
function tick() {
    lenis?.raf(performance.now());
    if (isStatic || !renderer || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
    for (const id of active) frameHooks.get(id)?.forEach((fn) => fn(dt, t));
    director.update();
    cursor.frame();
    renderer.clear();
    if (active.size) renderer.render(world, camera); // nothing on screen -> only clear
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
let prevHome = null;
SCENES.forEach((mod, i) => {
    const section = document.getElementById(mod.id);
    if (!section) { console.warn(`[shell] no section for ${mod.id}`); return; }
    const stage = section.querySelector('.scene-stage');
    section.style.setProperty('--scene-length', mod.length ?? 3);

    const origin = new THREE.Vector3(i * SCENE_SPACING, 0, 0);
    const group = new THREE.Group(); group.name = mod.id; group.position.copy(origin); group.visible = false;
    world.add(group);
    const home = mod.camera?.home ?? { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };
    const sceneDirector = director.scoped(origin, home);
    const hooks = new Set(); frameHooks.set(mod.id, hooks);

    const ctx = {
        THREE, gsap, ScrollTrigger,
        id: mod.id, index: i,
        scene: group, world, camera, renderer,
        director: sceneDirector, cursor,
        root: section, stage,
        theme: theme.tokens, onTheme: theme.onChange,
        isMobile, reducedMotion, isStatic,
        quality: isMobile ? 'low' : 'high',
        onFrame(fn) { hooks.add(fn); return () => hooks.delete(fn); },
        goTo,
    };

    cursor.scope(section);
    let result;
    try { result = mod.mount(ctx) ?? {}; } catch (err) { console.error(`[shell] ${mod.id} failed to mount`, err); result = {}; }
    cursor.scope(document);
    const sceneTl = result.timeline ?? gsap.timeline();

    // Master timeline = handoff into this scene + the scene's own timeline.
    const master = gsap.timeline({ paused: true });
    const absHome = sceneDirector.home();
    const sceneDur = Math.max(sceneTl.duration(), 1);
    const handoffDur = sceneDur * HANDOFF_SHARE / (1 - HANDOFF_SHARE);
    const from = prevHome ?? absHome;
    master.add(director.path(director.handoffShots(from, absHome, prevHome ? (mod.camera?.handoff ?? 'zoomOut') : 'cut'), { duration: handoffDur, ease: 'power2.inOut' }), 0);
    master.add(sceneTl, handoffDur);
    master.addLabel('scene', handoffDur);
    prevHome = absHome;

    mounted.push({ mod, section, group, master, result, home: absHome });
});

// ---------- Scroll wiring ----------
function setActiveScene(m, on) {
    m.group.visible = on;
    if (on) active.add(m.mod.id); else active.delete(m.mod.id);
    m.result.onActive?.(on);
}

function animate() {
    mounted.forEach((m) => {
        ScrollTrigger.create({ trigger: m.section, start: 'top top', end: 'bottom bottom', scrub: isMobile ? true : 0.6, animation: m.master });
        // Render (and run frame hooks) only while within one viewport of the screen: offscreen scenes pause.
        ScrollTrigger.create({ trigger: m.section, start: 'top bottom', end: 'bottom top', onToggle: (st) => setActiveScene(m, st.isActive) });
    });
    if (mounted[0]) director.apply(mounted[0].home);
    ScrollTrigger.addEventListener('refresh', () => { if (scrollY < 4 && mounted[0]) director.apply(mounted[0].home); });
}

function makeStatic() {
    isStatic = true;
    html.classList.add('is-static');
    ScrollTrigger.getAll().forEach((st) => st.kill());
    lenis?.destroy(); lenis = null;
    cursor.reset();
    mounted.forEach((m) => {
        m.master.progress(1);       // final, readable state
        m.result.static?.();        // optional scene hook for a hand-tuned static layout
        setActiveScene(m, false);
    });
    ScrollTrigger.refresh();
}

if (isStatic) makeStatic(); else animate();

// ---------- Skip animation ----------
const skipBtn = document.getElementById('skipAnimation');
function labelSkip() {
    skipBtn.querySelector('span').textContent = isStatic ? 'Play animation' : 'Skip animation';
    skipBtn.setAttribute('aria-pressed', String(isStatic));
}
labelSkip();
skipBtn.addEventListener('click', () => {
    if (!isStatic) {
        try { localStorage.setItem('motion', 'off'); } catch { /* ignore */ }
        const current = mounted.find((m) => m.section.getBoundingClientRect().bottom > innerHeight / 2);
        makeStatic(); labelSkip();
        if (current) goTo(current.section, { immediate: true });
    } else {
        try { localStorage.setItem('motion', 'on'); } catch { /* ignore */ }
        location.reload();
    }
});

// ---------- Dock (chapter index) ----------
const dockLinks = document.getElementById('dockLinks');
const firstOf = new Map(CHAPTERS.map((c) => [c.from, c]));
dockLinks.innerHTML = CHAPTERS.map((c) => `<a href="#${c.from}" data-chapter="${c.key}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${c.icon}"/></svg><span>${c.label}</span></a>`).join('');
dockLinks.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); goTo(a.getAttribute('href').slice(1));
});
const chapterOf = new Map(); let cur = CHAPTERS[0];
SCENES.forEach((s) => { cur = firstOf.get(s.id) ?? cur; chapterOf.set(s.id, cur.key); });
const progressBar = document.getElementById('dockProgress');
function updateDock() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const mid = innerHeight * 0.5;
    const here = mounted.find((m) => { const r = m.section.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }) ?? mounted[0];
    const key = here && chapterOf.get(here.mod.id);
    dockLinks.querySelectorAll('a').forEach((a) => a.setAttribute('aria-current', String(a.dataset.chapter === key)));
}
addEventListener('scroll', updateDock, { passive: true }); updateDock();

document.getElementById('themeToggle').addEventListener('click', () => theme.toggle());

// Expose for debugging in the console only.
if (import.meta.env.DEV) window.__shell = { mounted, director, cursor, lenis: () => lenis, gsap, ScrollTrigger };
