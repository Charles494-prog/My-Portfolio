// The 3D cursor narrator. A design element, not the visitor's mouse.
// Rendered in its own pixel-space overlay pass (orthographic camera), so it is independent of the
// world camera and always lands exactly on DOM elements.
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

function shadowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    r.addColorStop(0, 'rgba(15,30,54,.5)'); r.addColorStop(1, 'rgba(15,30,54,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
}

export function createCursor({ gsap, theme, isMobile }) {
    const size = isMobile ? 22 : 28;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, innerWidth, 0, -innerHeight, -500, 500);
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-1, 1.5, 2); scene.add(key);

    const root = new THREE.Group(); scene.add(root);
    const tilt = new THREE.Group(); root.add(tilt);
    const body = new THREE.Mesh(arrowGeometry(size), new THREE.MeshStandardMaterial({ color: theme.tokens.colors.ink, roughness: .45, metalness: .05 }));
    const rim = new THREE.Mesh(arrowGeometry(size * 1.14), new THREE.MeshBasicMaterial({ color: theme.tokens.colors.surfaceSolid }));
    rim.position.set(-1.6, 1.2, -3);
    tilt.add(rim, body);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.5, size * 1.5), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
    shadow.position.set(size * .5, -size * .75, -20); root.add(shadow);
    const ripple = new THREE.Mesh(new THREE.RingGeometry(size * .45, size * .55, 40), new THREE.MeshBasicMaterial({ color: theme.tokens.colors.human, transparent: true, opacity: 0, depthWrite: false }));
    ripple.position.z = -10; root.add(ripple);
    theme.onChange((t) => { body.material.color.copy(t.colors.ink); rim.material.color.copy(t.colors.surfaceSolid); ripple.material.color.copy(t.colors.human); });

    // Visual state (all tweened deterministically).
    const vis = { opacity: 0, press: 0, hover: 0, ripple: 0, rippleRight: 0 };
    let seg = null;            // active movement segment { from, to, bend, k }
    let lastTarget = OFF.left; // build-time bookkeeping for default `from`
    let scopeRoot = document;
    const px = new THREE.Vector2(-100, -100), prevPx = new THREE.Vector2(-100, -100);

    function resolve(target) {
        if (target && typeof target.x === 'number') return new THREE.Vector2(target.x * innerWidth, target.y * innerHeight);
        const el = typeof target === 'string' ? (scopeRoot.querySelector(target) ?? document.querySelector(target)) : target?.el ?? target;
        if (!el?.getBoundingClientRect) return new THREE.Vector2(innerWidth / 2, innerHeight / 2);
        const at = target?.at ?? [.5, .5];
        const r = el.getBoundingClientRect();
        return new THREE.Vector2(r.left + r.width * at[0], r.top + r.height * at[1]);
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
        const s = 1 - vis.press * .18 + vis.hover * .08;
        tilt.scale.setScalar(s);
        tilt.rotation.y = THREE.MathUtils.lerp(tilt.rotation.y, THREE.MathUtils.clamp(v.x * .02, -.5, .5) + .25, .2);
        tilt.rotation.x = THREE.MathUtils.lerp(tilt.rotation.x, THREE.MathUtils.clamp(v.y * .02, -.5, .5) - .2, .2);
        shadow.position.set(size * (.5 + vis.hover * .25), -size * (.75 + vis.hover * .25), -20);
        shadow.material.opacity = vis.opacity * (.8 - vis.press * .3);
        body.material.opacity = rim.material.opacity = vis.opacity;
        body.material.transparent = rim.material.transparent = vis.opacity < 1;
        const r = Math.max(vis.ripple, vis.rippleRight);
        ripple.scale.setScalar(.6 + r * 2.4); ripple.material.opacity = r > 0 && r < 1 ? (1 - r) * .6 : 0;
        ripple.material.color.copy(vis.rippleRight > 0 ? theme.tokens.colors.machine : theme.tokens.colors.human);
    }

    function resize() { camera.right = innerWidth; camera.bottom = -innerHeight; camera.updateProjectionMatrix(); }

    const tween = (props, to, opts) => gsap.fromTo(vis, props, { ...to, immediateRender: false, ...opts });
    const tl = (o) => gsap.timeline(o);
    /** Fires fn(true) when the playhead passes forward, fn(false) when it passes backwards. */
    const signal = (fn) => { const o = { v: 0 }; return gsap.fromTo(o, { v: 0 }, { v: 1, duration: .001, immediateRender: false, onComplete: () => fn?.(true), onReverseComplete: () => fn?.(false) }); };

    const api = {
        scene, camera, frame, resize,
        /** Scope selector lookups to a scene root (the shell calls this before each scene builds). */
        scope(el) { scopeRoot = el ?? document; },

        /** Glide along a curved path. `path` is one target or an array of targets (visited in order). */
        moveTo(path, { duration = 1, ease = 'power2.inOut', bend = .18, from } = {}) {
            const pts = Array.isArray(path) ? path : [path];
            const t = tl();
            let prev = from ?? lastTarget;
            const each = duration / pts.length;
            for (const p of pts) {
                const s = { from: prev, to: p, bend, k: 0 };
                t.add(gsap.fromTo(s, { k: 0 }, { k: 1, duration: each, ease: pts.length > 1 ? 'sine.inOut' : ease, immediateRender: false, onUpdate: () => { seg = s; }, onStart: () => { seg = s; } }));
                prev = p;
            }
            lastTarget = prev;
            return t;
        },
        /** Fly in from off-screen (`from`: left|right|top|bottom) and fade in. */
        enter(target, { from = 'left', duration = 1.1, ease = 'power2.inOut' } = {}) {
            return tl().add(tween({ opacity: 0 }, { opacity: 1, duration: duration * .3 }), 0).add(api.moveTo(target, { from: OFF[from], duration, ease }), 0);
        },
        /** Leave the screen (ease-in) and fade out. */
        exit({ to = 'right', duration = .8, ease = 'power2.in' } = {}) {
            return tl().add(api.moveTo(OFF[to], { duration, ease, bend: .08 }), 0).add(tween({ opacity: 1 }, { opacity: 0, duration: duration * .4 }), duration * .6);
        },
        show(duration = .2) { return tween({ opacity: 0 }, { opacity: 1, duration }); },
        hide(duration = .2) { return tween({ opacity: 1 }, { opacity: 0, duration }); },
        /** Hover lift: slight scale-up and a longer shadow. `hold` keeps it lifted for that long, then settles. */
        hover({ duration = .25, hold = .3 } = {}) {
            return tl().add(tween({ hover: 0 }, { hover: 1, duration, ease: 'power2.out' })).add(tween({ hover: 1 }, { hover: 0, duration }), `+=${hold}`);
        },
        /** Press dip + ripple. onClick(forward) fires at the press. */
        click({ onClick, duration = .35 } = {}) {
            return tl()
                .add(tween({ press: 0 }, { press: 1, duration: duration * .35, ease: 'power2.in' }))
                .add(signal(onClick))
                .add(tween({ press: 1 }, { press: 0, duration: duration * .65, ease: 'back.out(3)' }))
                .add(tween({ ripple: 0 }, { ripple: 1, duration: duration * 1.4, ease: 'power2.out' }), '<');
        },
        /** Right click: same dip, secondary-coloured ripple. onClick(forward) fires at the press (open your context menu there). */
        rightClick({ onClick, duration = .35 } = {}) {
            return tl()
                .add(tween({ press: 0 }, { press: 1, duration: duration * .35, ease: 'power2.in' }))
                .add(signal(onClick))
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
        reset() { vis.opacity = 0; },
    };
    return api;
}
