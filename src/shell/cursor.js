// The 3D cursor narrator. A design element, not the visitor's mouse.
// Rendered by its own transparent canvas (#cursorLayer) that sits ABOVE every DOM layer (z-index 90),
// with an orthographic pixel-space camera, so it always lands exactly on DOM elements and is never hidden
// under a panel, tab or modal. Like a real cursor it changes shape: 'arrow', 'pointer' (hand, on buttons and
// links) and 'text' (I-beam, on inputs/textareas). The shape is picked automatically from what it arrives on.
//
// Every method returns a GSAP timeline/tween to ADD to a scroll-scrubbed scene timeline.
// All tweens are fromTo + immediateRender:false, so scrubbing backwards replays exactly.
//
// Targets: Element | CSS selector (resolved inside the scene root first, then document)
//          | { x, y } viewport fractions (0..1; may be outside, e.g. x: 1.2 = off-screen right)
// Options on element targets: { at: [fx, fy] } point inside the element (default [.5, .5]).
import * as THREE from 'three';

const OFF = { left: { x: -.12, y: .55 }, right: { x: 1.12, y: .5 }, top: { x: .55, y: -.12 }, bottom: { x: .5, y: 1.15 } };

function arrowGeometry(size) {
    const s = size / 26;
    const pts = [[0, 0], [0, -22], [5.6, -16.8], [9.6, -26], [13.2, -24.4], [9.3, -15.4], [16.2, -15.4]];
    const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * s, y * s)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: 4 * s, bevelEnabled: true, bevelThickness: 1.2 * s, bevelSize: .9 * s, bevelSegments: 2 });
    return g;
}

// Pointing hand, fingertip (hotspot) at the origin.
function handGeometry(size) {
    const s = size / 26;
    const pts = [[-2, -1], [-1, 0], [1, 0], [2, -1], [2, -10], [5, -10.5], [8, -11.5], [10, -13], [10, -20], [7, -26], [-3, -26], [-8, -19], [-8, -16], [-6, -15], [-3, -17], [-2, -17]];
    const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * s, y * s)));
    return new THREE.ExtrudeGeometry(shape, { depth: 4 * s, bevelEnabled: true, bevelThickness: 1.2 * s, bevelSize: .9 * s, bevelSegments: 2 });
}

// Text I-beam, centred on the origin (hotspot).
function beamGeometry(size) {
    const s = size / 26;
    const pts = [[-5, 12], [-1.5, 12], [0, 10.8], [1.5, 12], [5, 12], [5, 10], [1.2, 10], [1.2, -10], [5, -10], [5, -12], [1.5, -12], [0, -10.8], [-1.5, -12], [-5, -12], [-5, -10], [-1.2, -10], [-1.2, 10], [-5, 10]];
    const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * s, y * s)));
    return new THREE.ExtrudeGeometry(shape, { depth: 3 * s, bevelEnabled: true, bevelThickness: .8 * s, bevelSize: .6 * s, bevelSegments: 2 });
}

const FIELD = 'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"], [data-cursor="text"]';
const CONTROL = 'a[href], button, summary, label, select, [role="button"], [role="tab"], [role="link"], [data-cursor="pointer"]';

function shadowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    r.addColorStop(0, 'rgba(15,30,54,.5)'); r.addColorStop(1, 'rgba(15,30,54,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
}

import { SPRING } from './motion.js';

export function createCursor({ gsap, theme, isMobile, touch = false, canvas = null, sound = null }) {
    const size = isMobile ? 22 : 28;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, innerWidth, 0, -innerHeight, -500, 500);
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-1, 1.5, 2); scene.add(key);

    const root = new THREE.Group(); scene.add(root);
    const tilt = new THREE.Group(); root.add(tilt);
    const bodyMat = new THREE.MeshStandardMaterial({ color: theme.tokens.colors.ink, roughness: .45, metalness: .05 });
    const rimMat = new THREE.MeshBasicMaterial({ color: theme.tokens.colors.surfaceSolid });
    const glyph = (geo, rimGeo, rimOffset) => {
        const g = new THREE.Group();
        const rim = new THREE.Mesh(rimGeo, rimMat); rim.position.set(...rimOffset);
        g.add(rim, new THREE.Mesh(geo, bodyMat));
        g.visible = false; tilt.add(g); return g;
    };
    const glyphs = {
        arrow: glyph(arrowGeometry(size), arrowGeometry(size * 1.14), [-1.6, 1.2, -3]),
        pointer: glyph(handGeometry(size), handGeometry(size * 1.12), [0, 1.2, -3]),
        text: glyph(beamGeometry(size), beamGeometry(size * 1.25), [0, 0, -3]),
    };
    glyphs.arrow.visible = true;
    let shape = 'arrow', pop = 1;
    const setShape = (name) => {
        if (!glyphs[name] || name === shape) return;
        glyphs[shape].visible = false; glyphs[name].visible = true; shape = name; pop = .8;
    };
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.5, size * 1.5), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
    shadow.position.set(size * .5, -size * .75, -20); root.add(shadow);
    const ripple = new THREE.Mesh(new THREE.RingGeometry(size * .45, size * .55, 40), new THREE.MeshBasicMaterial({ color: theme.tokens.colors.human, transparent: true, opacity: 0, depthWrite: false }));
    ripple.position.z = -10; root.add(ripple);
    // Item 93: touch mode (mobile layout). Same API; instead of the 3D arrow a fingertip is drawn: a soft
    // translucent disc with a ring that squeezes on press, and the ripple on taps.
    const tip = new THREE.Group(); tip.visible = touch; root.add(tip);
    const tipFill = new THREE.Mesh(new THREE.CircleGeometry(size * .62, 40), new THREE.MeshBasicMaterial({ color: theme.tokens.colors.ink, transparent: true, opacity: 0, depthWrite: false }));
    const tipRing = new THREE.Mesh(new THREE.RingGeometry(size * .58, size * .66, 48), new THREE.MeshBasicMaterial({ color: theme.tokens.colors.surfaceSolid, transparent: true, opacity: 0, depthWrite: false }));
    tipRing.position.z = 1; tip.add(tipFill, tipRing);
    if (touch) { tilt.visible = false; shadow.visible = false; }
    theme.onChange((t) => { tipFill.material.color.copy(t.colors.ink); tipRing.material.color.copy(t.colors.surfaceSolid); });
    theme.onChange((t) => { bodyMat.color.copy(t.colors.ink); rimMat.color.copy(t.colors.surfaceSolid); ripple.material.color.copy(t.colors.human); });

    // Visual state (all tweened deterministically).
    const vis = { opacity: 0, press: 0, hover: 0, ripple: 0, rippleRight: 0 };
    let seg = null;            // active movement segment { from, to, bend, k }
    let lastTarget = OFF.left; // build-time bookkeeping for default `from`
    let scopeRoot = document;
    const px = new THREE.Vector2(-100, -100), prevPx = new THREE.Vector2(-100, -100);

    const elementOf = (target) => {
        if (!target || typeof target.x === 'number') return null;
        const el = typeof target === 'string' ? (scopeRoot.querySelector(target) ?? document.querySelector(target)) : target?.el ?? target;
        return el?.getBoundingClientRect ? el : null;
    };
    /** 'text' over fields, 'pointer' over buttons/links, else 'arrow'. `data-cursor` on an element overrides. */
    function shapeFor(target) {
        const el = elementOf(target);
        if (!el) return 'arrow';
        const forced = el.closest('[data-cursor]')?.dataset.cursor;
        if (forced === 'arrow' || forced === 'pointer' || forced === 'text') return forced;
        if (el.closest(FIELD)) return 'text';
        if (el.closest(CONTROL)) return 'pointer';
        return 'arrow';
    }

    const lastSpot = new WeakMap();
    function resolve(target) {
        if (target && typeof target.x === 'number') return new THREE.Vector2(target.x * innerWidth, target.y * innerHeight);
        const el = typeof target === 'string' ? (scopeRoot.querySelector(target) ?? document.querySelector(target)) : target?.el ?? target;
        if (!el?.getBoundingClientRect) return new THREE.Vector2(innerWidth / 2, innerHeight / 2);
        const at = target?.at ?? [.5, .5];
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return (lastSpot.get(el) ?? px).clone();
        const spot = new THREE.Vector2(r.left + r.width * at[0], r.top + r.height * at[1]);
        lastSpot.set(el, spot);
        return spot.clone();
    }

    function frame() {
        if (seg) {
            const a = resolve(seg.from), b = resolve(seg.to), k = seg.k;
            const mid = a.clone().lerp(b, .5); const n = new THREE.Vector2(-(b.y - a.y), b.x - a.x).multiplyScalar(seg.bend);
            const c = mid.add(n); // quadratic bezier control point gives the curved path
            px.set((1 - k) ** 2 * a.x + 2 * (1 - k) * k * c.x + k * k * b.x, (1 - k) ** 2 * a.y + 2 * (1 - k) * k * c.y + k * k * b.y);
        }
        const v = px.clone().sub(prevPx); prevPx.copy(px);
        root.position.set(px.x, -px.y, 0);
        root.visible = vis.opacity > .01;
        pop += (1 - pop) * .25;
        const s = (1 - vis.press * .18 + vis.hover * .08) * pop;
        tilt.scale.setScalar(s);
        tilt.rotation.y = THREE.MathUtils.lerp(tilt.rotation.y, THREE.MathUtils.clamp(v.x * .02, -.5, .5) + .25, .2);
        tilt.rotation.x = THREE.MathUtils.lerp(tilt.rotation.x, THREE.MathUtils.clamp(v.y * .02, -.5, .5) - .2, .2);
        shadow.position.set(size * (.5 + vis.hover * .25), -size * (.75 + vis.hover * .25), -20);
        shadow.material.opacity = vis.opacity * (.8 - vis.press * .3);
        bodyMat.opacity = rimMat.opacity = vis.opacity;
        bodyMat.transparent = rimMat.transparent = vis.opacity < 1;
        if (touch) {
            tip.scale.setScalar((1 - vis.press * .22) * (.9 + pop * .1));
            tipFill.material.opacity = vis.opacity * (.28 + vis.press * .22 + vis.hover * .06);
            tipRing.material.opacity = vis.opacity * .9;
        }
        const r = Math.max(vis.ripple, vis.rippleRight);
        ripple.scale.setScalar(.6 + r * 2.4); ripple.material.opacity = r > 0 && r < 1 ? (1 - r) * .6 : 0;
        ripple.material.color.copy(vis.rippleRight > 0 ? theme.tokens.colors.machine : theme.tokens.colors.human);
    }

    // Own renderer on the top-most overlay canvas, so the cursor is above all DOM.
    let renderer = null;
    if (canvas) {
        try {
            renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true });
            renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.setClearColor(0x000000, 0);
        } catch { renderer = null; }
    }
    function render() {
        if (!renderer) return;
        renderer.clear();
        if (root.visible) renderer.render(scene, camera);
    }
    function resize() {
        camera.right = innerWidth; camera.bottom = -innerHeight; camera.updateProjectionMatrix();
        renderer?.setSize(innerWidth, innerHeight, false);
    }

    const tween = (props, to, opts) => gsap.fromTo(vis, props, { ...to, immediateRender: false, ...opts });
    const tl = (o) => gsap.timeline(o);
    /** Fires fn(true) when the playhead passes forward, fn(false) when it passes backwards. */
    const signal = (fn) => { const o = { v: 0 }; return gsap.fromTo(o, { v: 0 }, { v: 1, duration: .001, immediateRender: false, onComplete: () => fn?.(true), onReverseComplete: () => fn?.(false) }); };

    // Round 5 item 41: audible press (WebAudio click via the sound module; muted toggle respected there).
    // A skip that jumps past many clicks is throttled by the sound module to a single click.
    const clickSound = (name) => { if (vis.opacity > .05) sound?.play(name); };

    const api = {
        scene, camera, frame, resize, render,
        /** Current shape name ('arrow' | 'pointer' | 'text'). */
        get shape() { return shape; },
        /** The shape the cursor would take over `target` (auto-detect). */
        shapeFor,
        /** Timeline step: switch shape explicitly ('arrow'|'pointer'|'text'); reverts on reset. */
        setShape(name) { let prev = 'arrow'; return signal((fwd) => { if (fwd) { prev = shape; setShape(name); } else setShape(prev); }); },
        /** Scope selector lookups to a scene root (the shell calls this before each scene builds). */
        scope(el) { scopeRoot = el ?? document; },

        /** Glide along a curved path. `path` is one target or an array of targets (visited in order). */
        moveTo(path, { duration = .55, ease = SPRING, bend = .18, from } = {}) {
            const pts = Array.isArray(path) ? path : [path];
            const t = tl();
            let prev = from ?? lastTarget;
            const each = duration / pts.length;
            for (const p of pts) {
                const s = { from: prev, to: p, bend, k: 0 };
                const startShape = shapeFor(prev), endShape = shapeFor(p);
                const upd = () => { seg = s; setShape(s.k >= .9 ? endShape : s.k <= .06 ? startShape : 'arrow'); };
                t.add(gsap.fromTo(s, { k: 0 }, { k: 1, duration: each, ease: pts.length > 1 ? (p === pts[pts.length - 1] ? ease : 'power1.out') : ease, immediateRender: false, onUpdate: upd, onStart: upd }));
                prev = p;
            }
            lastTarget = prev;
            return t;
        },
        /** Fly in from off-screen (`from`: left|right|top|bottom) and fade in. */
        enter(target, { from = 'left', duration = .7, ease = SPRING } = {}) {
            return tl().add(tween({ opacity: 0 }, { opacity: 1, duration: duration * .3 }), 0).add(api.moveTo(target, { from: OFF[from], duration, ease }), 0);
        },
        /** Leave the screen (ease-in) and fade out. */
        exit({ to = 'right', duration = .5, ease = 'power2.in' } = {}) {
            return tl().add(signal((fwd) => fwd && setShape('arrow')), 0).add(api.moveTo(OFF[to], { duration, ease, bend: .08 }), 0).add(tween({ opacity: 1 }, { opacity: 0, duration: duration * .4 }), duration * .6);
        },
        show(duration = .2) { return tween({ opacity: 0 }, { opacity: 1, duration }); },
        hide(duration = .2) { return tween({ opacity: 1 }, { opacity: 0, duration }); },
        /**
         * Hover lift: slight scale-up and a longer shadow, holding for `hold` seconds, then settles.
         * hover(target, opts): first glides to `target`, then lifts. The shape follows the element:
         * I-beam on input/textarea/contenteditable, pointer hand on button/link/[role=button], else arrow.
         * hover(opts) (no target) lifts in place and sets the shape for whatever the cursor last moved to.
         */
        hover(target, opts) {
            const isOpts = target && !opts && typeof target === 'object' && !target.getBoundingClientRect && !('el' in target) && typeof target.x !== 'number';
            if (isOpts || target === undefined) { opts = isOpts ? target : opts; target = null; }
            const { duration = .25, hold = .3, move = .8 } = opts ?? {};
            const t = tl();
            if (target) t.add(api.moveTo(target, { duration: move }));
            const name = shapeFor(target ?? lastTarget);
            t.add(signal((fwd) => setShape(fwd ? name : 'arrow')));
            return t.add(tween({ hover: 0 }, { hover: 1, duration, ease: 'power2.out' })).add(tween({ hover: 1 }, { hover: 0, duration }), `+=${hold}`);
        },
        /** Press dip + ripple. onClick(forward) fires at the press. */
        click({ onClick, duration = .35 } = {}) {
            return tl()
                .add(tween({ press: 0 }, { press: 1, duration: duration * .35, ease: 'power2.in' }))
                .add(signal((fwd) => { if (fwd) clickSound('click'); onClick?.(fwd); }))
                .add(tween({ press: 1 }, { press: 0, duration: duration * .65, ease: 'back.out(3)' }))
                .add(tween({ ripple: 0 }, { ripple: 1, duration: duration * 1.4, ease: 'power2.out' }), '<');
        },
        /** Right click: same dip, secondary-coloured ripple. onClick(forward) fires at the press (open your context menu there). */
        rightClick({ onClick, duration = .35 } = {}) {
            return tl()
                .add(tween({ press: 0 }, { press: 1, duration: duration * .35, ease: 'power2.in' }))
                .add(signal((fwd) => { if (fwd) clickSound('rightClick'); onClick?.(fwd); }))
                .add(tween({ press: 1 }, { press: 0, duration: duration * .65, ease: 'back.out(3)' }))
                .add(tween({ rippleRight: 0 }, { rippleRight: 1, duration: duration * 1.4, ease: 'power2.out' }), '<');
        },
        doubleClick({ onClick, duration = .5 } = {}) {
            return tl().add(api.click({ duration: duration * .45 })).add(api.click({ duration: duration * .45, onClick }), `-=${duration * .2}`);
        },
        /** Press on the current point, drag to `to`, release. onDrop(forward) fires on release. */
        drag(to, { duration = 1, ease = 'power1.inOut', onDrop } = {}) {
            return tl()
                .add(tween({ press: 0 }, { press: 1, duration: .15, ease: 'power2.in' }))
                .add(api.moveTo(to, { duration, ease, bend: .06 }))
                .add(signal(onDrop))
                .add(tween({ press: 1 }, { press: 0, duration: .2, ease: 'back.out(3)' }));
        },
        /** Fire fn(forward) at this point of the timeline (both scroll directions). */
        signal,
        /** Force-hide (static mode). */
        reset() { vis.opacity = 0; setShape('arrow'); },
    };
    return api;
}
