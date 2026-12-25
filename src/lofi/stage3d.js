import {
    AmbientLight, CanvasTexture, Color, DirectionalLight, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D,
    OrthographicCamera, PCFShadowMap, PlaneGeometry, Raycaster, Scene, ShadowMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { fit, view } from './blocks.js';

const FONT = '"Mona Sans", system-ui, sans-serif';
const TONE_NAMES = ['software', 'systems', 'broadcast', 'plain'];
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);
const near = (a, b, e) => Math.abs(a - b) < e;

export function createWorld({ coarse, still, onLost, onRestored }) {
    const canvas = document.createElement('canvas');
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    const scene = new Scene();
    const ambient = new AmbientLight(0xffffff, 1.75);
    const sun = new DirectionalLight(0xffffff, 1.75);
    sun.castShadow = true;
    sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
    sun.shadow.normalBias = .03;
    sun.shadow.radius = 3;
    const floor = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ opacity: .2 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(ambient, sun, sun.target, floor);
    const camera = new OrthographicCamera();
    const ray = new Raycaster();
    const dummy = new Object3D();
    const shade = new Color();
    const stages = new Set();
    let tones = {}, ink = '#000', soft = '#666', frame = 0, lost = false, W = 0, H = 0;

    function readTheme() {
        const cs = getComputedStyle(document.documentElement);
        const get = (k) => cs.getPropertyValue(k).trim();
        TONE_NAMES.forEach((t) => { tones[t] = new Color().setStyle(get(`--lf-${t}`)); });
        ink = get('--ink'); soft = get('--muted');
        floor.material.opacity = Number(get('--lf-shadow'));
    }

    function label(l) {
        const px = coarse ? 64 : 112, c = document.createElement('canvas'), g = c.getContext('2d');
        const font = `${l.soft ? 500 : 700} ${px}px ${FONT}`;
        g.font = font;
        const tw = Math.ceil(g.measureText(l.text).width) + 8;
        c.width = tw; c.height = Math.ceil(px * 1.3);
        g.font = font;
        g.fillStyle = l.soft ? soft : ink;
        g.textBaseline = 'alphabetic';
        g.fillText(l.text, 4, px);
        const map = new CanvasTexture(c);
        map.colorSpace = SRGBColorSpace;
        map.anisotropy = renderer.capabilities.getMaxAnisotropy();
        const k = l.size / px, w = tw * k, h = c.height * k;
        const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
        m.rotation.x = -Math.PI / 2;
        m.position.set(l.align === 'right' ? l.x - w / 2 : l.x + w / 2, .03, l.z + h / 2 - px * k);
        m.renderOrder = 2;
        return m;
    }

    function build(s, fresh = false) {
        if (!fresh) s.group?.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); });
        if (s.group) scene.remove(s.group);
        const g = new Group(), kinds = new Map();
        s.model.items.forEach((b) => { const k = `${b.w}|${b.h}|${b.d}`; if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(b); });
        s.meshes = [...kinds.values()].map((list) => {
            const b = list[0], min = Math.min(b.w, b.h, b.d);
            const m = new InstancedMesh(new RoundedBoxGeometry(b.w, b.h, b.d, coarse ? 1 : 2, min * .09), new MeshLambertMaterial(), list.length);
            m.castShadow = m.receiveShadow = true;
            m.frustumCulled = false;
            list.forEach((it, i) => { const h = Math.sin(i * 127.1 + 3.7) * 43758.5; m.setColorAt(i, shade.copy(tones[it.tone]).multiplyScalar(.93 + (h - Math.floor(h)) * .09)); });
            m.userData.list = list;
            g.add(m);
            return m;
        });
        s.model.labels.forEach((l) => g.add(label(l)));
        s.model.lines.forEach((l) => {
            const m = new Mesh(new PlaneGeometry(.14, l.z1 - l.z0), new MeshBasicMaterial({ color: new Color().setStyle(soft), transparent: true, opacity: .45, depthWrite: false }));
            m.rotation.x = -Math.PI / 2;
            m.position.set(l.x, .015, (l.z0 + l.z1) / 2);
            m.renderOrder = 1;
            g.add(m);
        });
        if (s.model.picture) {
            const p = s.model.picture;
            const map = new TextureLoader().load(p.src, () => { s.dirty = true; wake(); });
            map.colorSpace = SRGBColorSpace;
            map.anisotropy = renderer.capabilities.getMaxAnisotropy();
            const m = new Mesh(new PlaneGeometry(p.w, p.d), new MeshBasicMaterial({ map }));
            m.rotation.x = -Math.PI / 2;
            m.position.y = p.y;
            g.add(m);
        }
        g.visible = false;
        scene.add(g);
        s.group = g;
        s.lifts = Object.fromEntries([...new Set(s.model.items.map((b) => b.group))].map((k) => [k, 0]));
        s.placed = false;
    }

    function place(s, t) {
        const drop = s.model.box[4] * .9 + 2;
        s.meshes.forEach((m) => {
            m.userData.list.forEach((b, i) => {
                const k = still ? 1 : ease((t - b.order * 1.1) / .75);
                dummy.position.set(b.x, b.y + (1 - k) * drop + s.lifts[b.group] * s.lift, b.z);
                dummy.rotation.y = b.turn || 0;
                dummy.scale.setScalar(k > 0 ? .4 + .6 * k : 0);
                dummy.updateMatrix();
                m.setMatrixAt(i, dummy.matrix);
            });
            m.instanceMatrix.needsUpdate = true;
            m.computeBoundingSphere();
        });
    }

    function step(s, now, dt) {
        let busy = s.dirty;
        s.dirty = false;
        const mix = 1 - Math.exp(-dt * 7);
        const go = (key, to, e) => { if (near(s[key], to, e)) { if (s[key] !== to) { s[key] = to; busy = true; } } else { s[key] += (to - s[key]) * (still ? 1 : mix); busy = true; } };
        go('yaw', s.toYaw + s.drag, .03);
        go('tilt', s.toTilt, .03);
        let moving = !s.placed;
        Object.keys(s.lifts).forEach((k) => {
            const to = s.active === k ? 1 : 0;
            if (s.lifts[k] === to) return;
            s.lifts[k] = near(s.lifts[k], to, .01) || still ? to : s.lifts[k] + (to - s.lifts[k]) * (1 - Math.exp(-dt * 14));
            moving = true;
        });
        if (s.t0 == null) s.t0 = now;
        const t = (now - s.t0) / 1000;
        if (t < 2.1 && !still) moving = true;
        if (moving) { place(s, still ? 9 : t); s.placed = still || t >= 2.1; }
        return busy || moving;
    }

    const P = new Vector3();
    function aim(s) {
        const v = view(s.model.az + s.yaw, Math.min(84, s.model.el + s.tilt));
        const f = fit(s.model.box, v, s.rect);
        const far = 400;
        camera.left = -f.ox / f.scale; camera.right = (s.w - f.ox) / f.scale;
        camera.top = f.oy / f.scale; camera.bottom = (f.oy - s.h) / f.scale;
        camera.near = 1; camera.far = far * 2;
        camera.position.set(...v.d).multiplyScalar(far);
        camera.up.set(0, 1, 0);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        return f;
    }

    function draw(s) {
        const f = aim(s);
        const [x0, , z0, x1, y1, z1] = s.model.box;
        const r = Math.hypot(x1 - x0, y1, z1 - z0) / 2 + 1;
        const a = (s.model.az + s.sun) * Math.PI / 180;
        sun.target.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
        P.set(Math.sin(a) * .62, s.model.high ?? 1.25, Math.cos(a) * .62).normalize().multiplyScalar(r * 3);
        sun.position.copy(sun.target.position).add(P);
        Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .1, far: r * 7 });
        sun.shadow.camera.updateProjectionMatrix();
        floor.scale.set(r * 6, r * 6, 1);
        floor.position.copy(sun.target.position);
        stages.forEach((o) => { if (o.group) o.group.visible = o === s; });
        const pw = s.canvas.width, ph = s.canvas.height;
        if (pw > W || ph > H) { W = Math.max(W, pw); H = Math.max(H, ph); renderer.setSize(W, H, false); }
        renderer.setViewport(0, 0, pw, ph);
        renderer.setScissor(0, 0, pw, ph);
        renderer.setScissorTest(true);
        renderer.render(scene, camera);
        s.ctx.clearRect(0, 0, pw, ph);
        s.ctx.drawImage(canvas, 0, H - ph, pw, ph, 0, 0, pw, ph);
        s.canvas.dataset.ready = '';
        s.scale = f.scale;
    }

    let last = 0;
    function tick(now) {
        frame = 0;
        if (lost || document.hidden) return;
        const dt = Math.min(.05, (now - last) / 1000 || .016);
        last = now;
        let again = false;
        stages.forEach((s) => { if (s.seen && s.w && step(s, now, dt)) { draw(s); again = true; } });
        if (again) frame = requestAnimationFrame(tick);
    }
    function wake() { if (!frame && !lost) { last = performance.now(); frame = requestAnimationFrame(tick); } }

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; onLost(); });
    canvas.addEventListener('webglcontextrestored', () => { lost = false; W = H = 0; stages.forEach((s) => { if (s.group) build(s, true); s.dirty = true; }); onRestored(); wake(); });
    document.addEventListener('visibilitychange', wake);
    readTheme();

    return {
        canvas,
        add(node, opts) {
            const s = { canvas: node, ctx: node.getContext('2d'), yaw: 0, toYaw: 0, drag: 0, tilt: 0, toTilt: 0, active: null, seen: false, lift: 1, sun: -44, w: 0, h: 0, ...opts };
            stages.add(s);
            return {
                state: s,
                size(w, h, rect, model) {
                    const dpr = Math.min(Math.max(1.5, devicePixelRatio || 1), coarse ? 1.75 : 2, Math.sqrt(4.2e6 / Math.max(1, w * h)));
                    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
                    if (node.width !== pw || node.height !== ph) { node.width = pw; node.height = ph; }
                    Object.assign(s, { w, h, rect, dirty: true });
                    if (model && model !== s.model) { s.model = model; if (s.group) build(s); }
                    wake();
                },
                see(on) { s.seen = on; if (on && !s.group) build(s); if (on) { s.dirty = true; wake(); } },
                set(patch) { Object.assign(s, patch); if (s.seen) wake(); },
                pick(x, y) {
                    if (!s.group || lost) return null;
                    aim(s);
                    ray.setFromCamera(new Vector2(x / s.w * 2 - 1, 1 - y / s.h * 2), camera);
                    const hit = ray.intersectObjects(s.meshes, false)[0];
                    return hit ? hit.object.userData.list[hit.instanceId].group : null;
                },
            };
        },
        retheme() { readTheme(); stages.forEach((s) => { if (s.group) { build(s); s.dirty = true; } }); wake(); },
    };
}
