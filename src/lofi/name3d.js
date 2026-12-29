import {
    AmbientLight, Color, DirectionalLight, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial,
    PerspectiveCamera, Plane, Scene, Vector3, WebGLRenderer,
} from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { MOTION, angle, gsap, later, lens, pace } from './motion.js';
import { ASCENT, EM, SHAPES } from './name-shapes.js';
import { createWall } from './wall3d.js';

const DEPTH = .16;
const LINE = 1.02;
const FAR = 1e5;

function letterGeometry(char, detail) {
    const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${SHAPES[char]}"/></svg>`);
    const shapes = paths.flatMap((p) => SVGLoader.createShapes(p));
    const g = new ExtrudeGeometry(shapes, { depth: DEPTH * EM, curveSegments: detail, bevelEnabled: true, bevelSize: EM * .006, bevelThickness: EM * .012, bevelSegments: 2 });
    g.translate(0, 0, -DEPTH * EM);
    return g;
}

export function createName({ canvas, heading, coarse, still, onLost, onRestored }) {
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.localClippingEnabled = true;
    const scene = new Scene(), group = new Group(), camera = new PerspectiveCamera(40, 1, 10, 9000);
    const sun = new DirectionalLight(0xffffff, 2.1);
    sun.position.set(MOTION.light.x, MOTION.light.y, MOTION.light.z);
    scene.add(new AmbientLight(0xffffff, 1.5), sun, group);
    const wall = createWall({ coarse, still });
    scene.add(wall.mesh);
    const shared = {};
    const lines = [...heading.querySelectorAll('span')].map((word) => {
        const floor = new Plane(new Vector3(0, 1, 0), FAR), roof = new Plane(new Vector3(0, -1, 0), FAR);
        const look = { clippingPlanes: [floor, roof] };
        const face = new MeshBasicMaterial(look), edge = new MeshLambertMaterial(look), node = new Group();
        const letters = [...word.textContent].map((char) => {
            shared[char] ??= letterGeometry(char, coarse ? 6 : 10);
            const mesh = new Mesh(shared[char], [face, edge]);
            node.add(mesh);
            return mesh;
        });
        group.add(node);
        return { word, node, letters, face, edge, floor, roof, base: 0, state: { rise: still ? 0 : -1, turn: still ? 0 : -angle(MOTION.heading.from) } };
    });

    let width = 0, height = 0, size = 1, frame = 0, seen = true, lost = false, last = 0;
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };

    function theme() {
        const cs = getComputedStyle(document.documentElement);
        const color = (k) => new Color().setStyle(cs.getPropertyValue(k).trim());
        lines.forEach((l) => { l.face.color.copy(color('--ink')); l.edge.color.copy(color('--lf-edge')); });
        const solid = (n) => { const c = getComputedStyle(n).backgroundColor; return !n.parentElement || !/^(transparent|rgba\(.*, 0\))$/.test(c) ? c : solid(n.parentElement); };
        const paper = new Color().setStyle(solid(canvas));
        wall.theme(paper, paper.getHSL({}).l < .5);
        wake();
    }

    function measure() {
        const box = canvas.getBoundingClientRect();
        if (!box.width || !box.height) return;
        width = box.width; height = box.height;
        size = parseFloat(getComputedStyle(heading).fontSize);
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (width * height))));
        renderer.setSize(width, height, false);
        camera.fov = lens(height);
        camera.aspect = width / height;
        camera.position.z = MOTION.perspective;
        camera.updateProjectionMatrix();
        wall.size(width, height);
        const area = heading.getBoundingClientRect(), k = size / EM, thick = size < 48 ? 1.8 : 1, range = document.createRange();
        const cx = area.left + area.width / 2 - box.left - width / 2, cy = height / 2 - (area.top + area.height / 2 - box.top);
        group.position.set(cx, cy, -size * DEPTH * thick / 2);
        lines.forEach((l) => {
            l.letters.forEach((mesh, c) => {
                range.setStart(l.word.firstChild, c);
                range.setEnd(l.word.firstChild, c + 1);
                const r = range.getBoundingClientRect();
                if (!c) l.base = height / 2 - (r.top - box.top + ASCENT * k) - cy;
                mesh.scale.set(k, k, k * thick);
                mesh.position.set(r.left - box.left - width / 2 - cx, 0, size * DEPTH * thick / 2);
            });
        });
        wake();
    }

    function place(dt) {
        const follow = 1 - Math.exp(-dt * 5);
        lean.x += (lean.toX - lean.x) * follow;
        lean.y += (lean.toY - lean.y) * follow;
        group.rotation.set((size < 48 ? .3 : .1) + lean.x, lean.y, 0);
        lines.forEach((l) => {
            const { rise, turn } = l.state, resting = Math.abs(rise) < .0004 && Math.abs(turn) < .0004;
            l.node.position.y = l.base + rise * size * LINE;
            l.node.rotation.x = turn;
            l.node.visible = Math.abs(rise) < .999;
            l.floor.constant = resting ? FAR : -(group.position.y + l.base - size * .14);
            l.roof.constant = resting ? FAR : group.position.y + l.base + size * .86;
        });
        return Math.abs(lean.toX - lean.x) + Math.abs(lean.toY - lean.y) > .0004;
    }

    function tick(now) {
        frame = 0;
        if (lost || !seen || document.hidden || !width) return;
        if (coarse && now - last < 30) { frame = requestAnimationFrame(tick); return; }
        const dt = Math.min(.05, (now - last) / 1000 || .016);
        last = now;
        const more = place(dt);
        if (!still) wall.step(dt);
        renderer.render(scene, camera);
        if (more || !still) frame = requestAnimationFrame(tick);
    }
    function wake() { if (!frame && !lost && seen) { last = performance.now() - 34; frame = requestAnimationFrame(tick); } }

    const row = (l) => new Set(lines.map((o) => Math.round(o.base)).filter((base) => base > Math.round(l.base))).size;
    const move = (rise, turn, phase) => lines.forEach((l) => gsap.to(l.state, { rise, turn, ...pace(phase), delay: later(row(l) * MOTION.heading.stagger), overwrite: true, onUpdate: wake }));

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; onLost(); });
    canvas.addEventListener('webglcontextrestored', () => { lost = false; onRestored(); measure(); });
    document.addEventListener('visibilitychange', wake);
    theme();
    measure();

    return {
        measure,
        theme,
        see(on) { seen = on; wake(); },
        enter() { move(0, 0, MOTION.enter); wall.enter(); },
        leave() { move(1, -angle(MOTION.heading.to), MOTION.leave); wall.leave(); },
        look(x, y) { lean.toY = (x / innerWidth - .5) * .08; lean.toX = (y / innerHeight - .5) * .06; wall.look(x / innerWidth - .5); wake(); },
        rest() { lean.toX = lean.toY = 0; wall.rest(); wake(); },
    };
}
