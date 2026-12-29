import {
    AmbientLight, CanvasTexture, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LinearFilter, Mesh, MeshLambertMaterial,
    PerspectiveCamera, Plane, Scene, Shape, ShapeGeometry, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
} from 'three';
import { MOTION, ScrollTrigger, angle, gsap, lens, pace } from './motion.js';

const PAD = 90;

function plate(w, h, r) {
    const s = new Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
    s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    return s;
}

export async function createPanel({ frame, picture, live, hold }) {
    const map = await new TextureLoader().loadAsync(picture.currentSrc || picture.src);
    map.colorSpace = SRGBColorSpace;
    const canvas = document.createElement('canvas');
    canvas.className = 'lf-panel3d';
    canvas.setAttribute('aria-hidden', 'true');
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.localClippingEnabled = true;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    frame.after(canvas);

    const scene = new Scene(), group = new Group(), camera = new PerspectiveCamera(40, 1, 10, 9000);
    const sun = new DirectionalLight(0xffffff, 2.2), ambient = new AmbientLight(0xffffff, 1);
    sun.position.set(MOTION.light.x, MOTION.light.y, MOTION.light.z);
    scene.add(ambient, sun, group);
    const left = new Plane(), right = new Plane(), clippingPlanes = [left, right];
    const front = new MeshLambertMaterial({ map, clippingPlanes });
    let moving = null, held = '', fresh = true, ratio = 1;
    const use = () => {
        if (!fresh) return ratio;
        fresh = false;
        if (live?.dataset.ready === undefined) { front.map = map; ratio = picture.naturalWidth / picture.naturalHeight; return ratio; }
        if (held !== `${live.width}x${live.height}`) {
            held = `${live.width}x${live.height}`;
            moving?.dispose();
            moving = Object.assign(new CanvasTexture(live), { colorSpace: SRGBColorSpace, generateMipmaps: false, minFilter: LinearFilter });
        }
        moving.needsUpdate = true;
        front.map = moving;
        ratio = live.width / live.height;
        return ratio;
    };
    const body = new MeshLambertMaterial({ side: DoubleSide, clippingPlanes });
    let slab = null, sheet = null, w = 0, h = 0, lost = false;
    const state = { from: 0, to: 0, turn: angle(MOTION.image.from), zoom: MOTION.image.zoom };

    const square = Math.hypot(MOTION.light.x, MOTION.light.y, MOTION.light.z);
    sun.intensity = (Math.PI - ambient.intensity) * square / MOTION.light.z;

    function build() {
        fresh = true;
        w = frame.offsetWidth; h = frame.offsetHeight;
        if (!w || !h) return;
        const r = parseFloat(getComputedStyle(frame).borderRadius) || 0, W = w + PAD * 2, H = h + PAD * 2;
        Object.assign(canvas.style, { left: `${frame.offsetLeft - PAD}px`, top: `${frame.offsetTop - PAD}px`, width: `${W}px`, height: `${H}px` });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        renderer.setSize(W, H, false);
        camera.fov = lens(H);
        camera.aspect = W / H;
        camera.position.z = MOTION.perspective;
        camera.updateProjectionMatrix();
        slab?.geometry.dispose(); sheet?.geometry.dispose();
        group.clear();
        const shape = plate(w, h, r), depth = MOTION.image.thickness, flat = new ShapeGeometry(shape, 12), at = flat.attributes.position, uv = flat.attributes.uv;
        for (let i = 0; i < at.count; i += 1) uv.setXY(i, at.getX(i) / w + .5, at.getY(i) / h + .5);
        slab = new Mesh(new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 }), body);
        slab.position.z = -depth - .6;
        sheet = new Mesh(flat, front);
        group.add(slab, sheet);
        body.color.copy(new Color().setStyle(getComputedStyle(document.documentElement).getPropertyValue('--lf-edge').trim()));
        draw();
    }

    const inward = new Vector3(1, 0, 0), outward = new Vector3(-1, 0, 0);
    function draw() {
        if (lost || !w) return;
        const { from, to, turn, zoom } = state, settled = from <= 0 && to >= 1 && !turn && zoom === 1;
        frame.style.setProperty('--shade', Math.max(0, Math.min(1, (to - from) * 12 - 11)).toFixed(3));
        if (frame.classList.contains('is-moving') === settled) { fresh = true; hold?.(!settled); }
        frame.classList.toggle('is-moving', !settled);
        canvas.hidden = settled || to - from < .001;
        if (canvas.hidden) return;
        group.rotation.y = turn;
        group.updateMatrixWorld();
        left.set(inward, w / 2 - from * (w + 2) + 1).applyMatrix4(group.matrixWorld);
        right.set(outward, to * (w + 2) - w / 2 - 1).applyMatrix4(group.matrixWorld);
        const fit = use() / (w / h), across = Math.min(1, 1 / fit) / zoom, up = Math.min(1, fit) / zoom;
        front.map.repeat.set(across, up);
        front.map.offset.set((1 - across) / 2, (1 - up) / 2);
        renderer.render(scene, camera);
    }

    const go = (goal, zoom, phase, stretch = 1) => {
        gsap.killTweensOf(state);
        gsap.to(state, { ...goal, ...pace(phase), onUpdate: draw });
        gsap.to(state, { zoom, ...pace(phase, stretch), onUpdate: draw });
    };
    const { image } = MOTION;
    const open = () => go({ from: 0, to: 1, turn: 0 }, 1, MOTION.enter, image.settle);
    const closeAhead = () => go({ from: 1, to: 1, turn: angle(image.to) }, 1, MOTION.leave);
    const closeBack = () => go({ from: 0, to: 0, turn: angle(image.from) }, image.zoom, MOTION.leave);

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; canvas.hidden = true; frame.classList.remove('is-moving'); hold?.(false); });
    canvas.addEventListener('webglcontextrestored', () => { lost = false; build(); });
    build();
    new ResizeObserver(() => { if (frame.offsetWidth !== w || frame.offsetHeight !== h) build(); }).observe(frame);
    ScrollTrigger.create({ trigger: frame, start: image.enterAt, end: image.leaveAt, onEnter: open, onEnterBack: open, onLeave: closeAhead, onLeaveBack: closeBack });
    return { theme: build };
}
