// Camera director: the only thing that moves the world camera.
// Scenes never write camera.position directly; they add director tweens to their scroll timeline.
//
// A "shot" is { position: [x,y,z], target: [x,y,z], fov } in WORLD units.
// ctx.director (scene-scoped) takes shots RELATIVE to the scene's origin.
import * as THREE from 'three';
import { MOVE, SPRING, EXIT, DUR } from './motion.js';

const lerp = (a, b, t) => a + (b - a) * t;
const toShot = (s) => ({ position: [...s.position], target: [...(s.target ?? [0, 0, 0])], fov: s.fov ?? 40 });
const addVec = (a, o) => [a[0] + o.x, a[1] + o.y, a[2] + o.z];

/** Apple-like easing (item 56): quick start, long soft landing. */
export const EASE = { camera: MOVE, enter: SPRING, exit: EXIT };

export function createDirector({ camera, gsap }) {
    const state = { p: new THREE.Vector3(0, 0, 10), t: new THREE.Vector3(), fov: camera.fov };
    const shake = { amount: 0 };

    function apply(shot) {
        state.p.set(...shot.position);
        state.t.set(...shot.target);
        state.fov = shot.fov;
    }

    /** Tween between explicit shots through optional waypoint shots. Deterministic, so scrubbing backwards is exact. */
    function path(shots, { duration = 1, ease = 'power2.inOut' } = {}) {
        const list = shots.map(toShot);
        const proxy = { k: 0 };
        const seg = list.length - 1;
        return gsap.fromTo(proxy, { k: 0 }, {
            k: 1, duration, ease, immediateRender: false,
            onUpdate() {
                const f = Math.min(seg - 1e-6, proxy.k * seg);
                const i = Math.floor(Math.max(0, f)); const u = proxy.k >= 1 ? 1 : f - i;
                const a = list[i], b = list[Math.min(i + 1, seg)];
                apply({
                    position: a.position.map((v, j) => lerp(v, b.position[j], u)),
                    target: a.target.map((v, j) => lerp(v, b.target[j], u)),
                    fov: lerp(a.fov, b.fov, u),
                });
            },
        });
    }

    /** Waypoints for a handoff between two absolute shots. */
    function handoffShots(from, to, style = 'zoomOut') {
        const f = toShot(from), t = toShot(to);
        const dir = (s) => new THREE.Vector3(...s.position).sub(new THREE.Vector3(...s.target)).normalize();
        const along = (s, d) => s.position.map((v, j) => v + dir(s).toArray()[j] * d);
        switch (style) {
            case 'cut': return [t, t];
            case 'zoomOut': // pull back from the old scene, then glide in on the new one
                return [f, { ...f, position: along(f, 18), fov: f.fov + 10 }, { ...t, position: along(t, 18), fov: t.fov + 10 }, t];
            case 'zoomIn': // the new scene arrives from far away, as if we dive into it
                return [f, { ...t, position: along(t, 40), fov: t.fov - 8 }, t];
            case 'push': // push through the old target, out the other side into the new shot
                return [f, { ...f, position: f.target.map((v, j) => v - dir(f).toArray()[j] * 2), fov: f.fov - 12 }, t];
            default: return [f, t];
        }
    }

    function update() {
        camera.position.copy(state.p);
        if (shake.amount > 0) camera.position.add(new THREE.Vector3((Math.random() - .5) * shake.amount, (Math.random() - .5) * shake.amount, 0));
        camera.lookAt(state.t);
        if (Math.abs(camera.fov - state.fov) > 1e-3) { camera.fov = state.fov; camera.updateProjectionMatrix(); }
    }

    /** Scene-scoped API handed to each scene as ctx.director. Shots are relative to `origin`. */
    function scoped(origin, home) {
        const rel = (s) => { const x = toShot(s); return { ...x, position: addVec(x.position, origin), target: addVec(x.target, origin) }; };
        let last = rel(home);
        const v = (a) => new THREE.Vector3(...a);
        const move = (shot, duration, ease) => { const from = last; last = shot; return path([from, last], { duration, ease }); };
        const dolly = (by, dfov, focus) => {
            const tgt = focus ? v(focus).add(origin) : v(last.target);
            const dir = tgt.clone().sub(v(last.position)).normalize();
            return { position: v(last.position).addScaledVector(dir, by).toArray(), target: tgt.toArray(), fov: THREE.MathUtils.clamp(last.fov + dfov, 10, 90) };
        };
        const truck = (by) => {
            const dir = v(last.target).sub(v(last.position));
            const right = dir.cross(new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(by);
            return { position: v(last.position).add(right).toArray(), target: v(last.target).add(right).toArray(), fov: last.fov };
        };
        return {
            home: () => rel(home),
            /** Absolute shot the scene's timeline ends on (build-time). The shell starts the next handoff here. */
            end: () => last,
            /** Snap the camera to a shot (relative). Use for static mode / mount. */
            set(shot) { last = rel(shot); apply(last); },
            /** Tween from the previous shot (build-time order) to `shot`. Add the result to your timeline. */
            to(shot, opts) { const from = last; last = rel(shot); return path([from, last], opts); },
            /** Tween through several shots: [a, b, c]. */
            path(shots, opts) { const abs = shots.map(rel); const from = last; last = abs[abs.length - 1]; return path([from, ...abs], opts); },
            /** Hard cut: hold the previous shot, then snap to `shot` (a near-zero-length tween, exact when scrubbed). */
            cut(shot) { const from = last; last = rel(shot); return path([from, last], { duration: .001, ease: 'none' }); },
            /** Tween back to this scene's home shot. */
            toHome(opts) { const from = last; last = rel(home); return path([from, last], opts); },
            /**
             * Cinematic moves, relative to the shot the camera is on at this point of the timeline.
             * zoomIn/zoomOut: dolly along the view direction by `by` world units (and optionally narrow/widen fov
             *   by `fov` degrees); `focus: [x,y,z]` re-aims at a new local point while zooming.
             * panLeft/panRight: truck sideways by `by` units (position AND target move, so the view slides).
             * All default to { duration: DUR.camera (0.85s), ease: MOVE } (Apple spring); add the result to your timeline.
             */
            zoomIn({ by = 4, fov = 0, focus, duration = DUR.camera, ease = EASE.camera } = {}) { return move(dolly(by, -fov, focus), duration, ease); },
            zoomOut({ by = 4, fov = 0, focus, duration = DUR.camera, ease = EASE.camera } = {}) { return move(dolly(-by, fov, focus), duration, ease); },
            panLeft({ by = 3, duration = DUR.cameraLong, ease = EASE.camera } = {}) { return move(truck(-by), duration, ease); },
            panRight({ by = 3, duration = DUR.cameraLong, ease = EASE.camera } = {}) { return move(truck(by), duration, ease); },
            /** Camera shake as a tween (e.g. scene 6 critical error). */
            shake(amount = .15, duration = .4) { return gsap.fromTo(shake, { amount }, { amount: 0, duration, ease: 'power2.out', immediateRender: false }); },
        };
    }

    return { state, update, path, handoffShots, scoped, apply };
}
