import {
    CanvasTexture, DirectionalLight, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PerspectiveCamera, PlaneGeometry,
    PMREMGenerator, RepeatWrapping, Scene, Shape, ShapeGeometry, SRGBColorSpace, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { contact, person } from '../data/portfolio.js';
import { MOTION, gsap, lens, pace } from './motion.js';
import { createSatin } from './satin.js';

const W = 420, H = 240, THICK = 3.2, K = 4;
const RED = '#ee3a1f', INK = '#111213', PAPER = '#f7f6f4';
const face = (weight, px, stretch = '') => `${weight} ${stretch} ${px}px "Mona Sans", sans-serif`;

function plate(r) {
    const s = new Shape(), x = -W / 2, y = -H / 2;
    s.moveTo(x + r, y); s.lineTo(x + W - r, y); s.absarc(x + W - r, y + r, r, -Math.PI / 2, 0);
    s.lineTo(x + W, y + H - r); s.absarc(x + W - r, y + H - r, r, 0, Math.PI / 2);
    s.lineTo(x + r, y + H); s.absarc(x + r, y + H - r, r, Math.PI / 2, Math.PI);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    return s;
}
function paint(w, h, draw) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    draw(cv.getContext('2d'));
    return new CanvasTexture(cv);
}
const print = (draw) => Object.assign(paint(W * K, H * K, (g) => { g.scale(K, K); draw(g); }), { colorSpace: SRGBColorSpace });

const nameSide = (g) => {
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f4f4f4'; g.font = face(680, 30); g.letterSpacing = '-0.6px';
    g.fillText(person.name, 32, 62);
    g.fillStyle = RED; g.fillRect(32, 82, 34, 3);
    g.fillStyle = '#b9bcc0'; g.font = face(450, 13.5); g.letterSpacing = '0px';
    ['Software Engineer', 'Sound Engineer', 'Event Technician', 'IT Personnel'].forEach((t, i) => g.fillText(t, i % 2 ? 190 : 32, 184 + (i > 1 ? 24 : 0)));
};
const contactSide = (g) => {
    g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
    g.fillStyle = RED; g.fillRect(32, 32, 34, 3);
    g.fillStyle = INK; g.font = face(620, 17);
    [contact.phoneDisplay, contact.email, contact.linkedin.replace(/^https:\/\/www\./, '')].forEach((t, i) => g.fillText(t, 32, 66 + i * 27));
};

export function createCards({ canvas, section, heading, coarse, still }) {
    let width = 0, height = 0, base = 0, frame = 0, seen = false, lost = false, last = 0, clock = 0;
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.debug.onShaderError = () => { lost = true; canvas.hidden = true; };
    const scene = new Scene(), camera = new PerspectiveCamera(40, 1, 10, 9000);
    const pmrem = new PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
    scene.environmentIntensity = .3;
    const sun = new DirectionalLight(0xffffff, 1.7);
    sun.position.set(-.55, .8, 1);
    const satin = createSatin({ still });
    scene.add(sun, satin.mesh);

    const grain = paint(256, 256, (g) => {
        const px = g.createImageData(256, 256);
        for (let i = 0; i < px.data.length; i += 4) { const v = 112 + Math.random() * 32; px.data.set([v, v, v, 255], i); }
        g.putImageData(px, 0, 0);
    });
    grain.wrapS = grain.wrapT = RepeatWrapping;
    grain.repeat.set(4, 2.3);
    const soft = paint(640, 460, (g) => {
        g.shadowColor = 'rgba(38,4,0,.9)'; g.shadowBlur = 90; g.shadowOffsetX = 2000;
        g.fillStyle = '#000'; g.fillRect(-2000 + 130, 120, 380, 220);
    });
    const shape = plate(5), slab = new ExtrudeGeometry(shape, { depth: THICK, bevelEnabled: true, bevelSize: .5, bevelThickness: .4, bevelSegments: 2, curveSegments: 8 });
    const flat = new ShapeGeometry(shape, 8), at = flat.attributes.position, uv = flat.attributes.uv;
    for (let i = 0; i < at.count; i += 1) uv.setXY(i, at.getX(i) / W + .5, at.getY(i) / H + .5);

    const makeCard = (draw, side, rough, gloss) => {
        const map = print(draw);
        map.anisotropy = renderer.capabilities.getMaxAnisotropy();
        const front = new MeshPhysicalMaterial({ map, roughness: rough, bumpMap: grain, bumpScale: .35, specularIntensity: gloss });
        const seat = new Group(), card = new Group(), sheet = new Mesh(flat, front);
        const shade = new Mesh(new PlaneGeometry(640, 460), new MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false }));
        sheet.position.z = THICK + .6;
        card.add(new Mesh(slab, new MeshPhysicalMaterial({ color: side, roughness: .7 })), sheet);
        seat.add(shade, card);
        return { seat, card, shade };
    };
    const back = makeCard(contactSide, '#e9e6e1', .9, .2), front = makeCard(nameSide, RED, .62, .32);
    const pair = new Group();
    pair.add(back.seat, front.seat);
    scene.add(pair);

    const state = { back: still ? 1 : 0, front: still ? 1 : 0 };
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };

    function measure() {
        const box = section.getBoundingClientRect();
        if (!box.width || !box.height) return;
        width = box.width; height = box.height;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (width * height))));
        renderer.setSize(width, height, false);
        camera.fov = lens(height);
        camera.aspect = width / height;
        camera.position.z = MOTION.perspective;
        camera.updateProjectionMatrix();
        const small = innerWidth < MOTION.small.below;
        satin.size(renderer, width, height, small);
        const wide = W * 1.24, tall = H * 1.72;
        const area = { left: 20, right: width - 20, top: height - 300, bottom: height - 84 };
        if (!small) {
            const words = document.createRange();
            words.selectNodeContents(section.querySelector('.lf-mail'));
            area.left = words.getBoundingClientRect().right - box.left + 44;
            area.right = width - Math.max(36, parseFloat(getComputedStyle(section).paddingRight) * .8);
            area.top = heading.getBoundingClientRect().bottom - box.top + 18;
            area.bottom = Math.min(height - 40, area.top + 560, Math.max(innerHeight - 92, area.top + 260));
        }
        const k = Math.min(1.3, (area.right - area.left) / wide, (area.bottom - area.top) / tall);
        pair.scale.setScalar(Math.max(.01, k));
        pair.visible = k > .25;
        pair.position.x = (small ? width / 2 : area.right - wide * k / 2) - width / 2;
        base = height / 2 - (area.top + area.bottom) / 2;
        wake();
    }

    function place(dt) {
        const follow = 1 - Math.exp(-dt * 4);
        lean.x += (lean.toX - lean.x) * follow;
        lean.y += (lean.toY - lean.y) * follow;
        const t = still ? 0 : clock, b = 1 - state.back, f = 1 - state.front;
        pair.position.y = base;
        back.seat.position.set(38 + b * 260, 74 - b * 190, -60);
        back.seat.rotation.z = .1 - b * .5;
        back.card.rotation.set(-.16 + lean.x * .7 + Math.sin(t * .5) * .012, -.2 + lean.y * .7 + b * .8, 0);
        back.card.position.z = 14 + Math.sin(t * .6) * 3;
        front.seat.position.set(-26 + f * 320, -62 - f * 260, 40);
        front.seat.rotation.z = -.07 - f * .6;
        front.card.rotation.set(-.2 + lean.x + Math.sin(t * .55 + 1) * .016, -.26 + lean.y + Math.sin(t * .4) * .03 + f * 1.1, 0);
        front.card.position.z = 34 + Math.sin(t * .7 + 2) * 5;
        [back, front].forEach((c, i) => {
            c.shade.position.set(16, -26, -34);
            c.shade.material.opacity = .62 * (i ? state.front : state.back);
        });
    }

    function tick(now) {
        frame = 0;
        if (lost || !seen || document.hidden || !width) return;
        if (coarse && now - last < 30) { frame = requestAnimationFrame(tick); return; }
        const dt = Math.min(.05, (now - last) / 1000 || .016);
        last = now;
        clock += dt;
        place(dt);
        satin.step(still ? 0 : dt, lean.y * 2.4, -lean.x * 2.4);
        renderer.render(scene, camera);
        if (!still) frame = requestAnimationFrame(tick);
    }
    function wake() { if (!frame && !lost && seen) { last = performance.now() - 34; frame = requestAnimationFrame(tick); } }

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; canvas.hidden = true; });
    document.addEventListener('visibilitychange', wake);
    satin.theme(section);
    measure();
    return {
        measure,
        see(on) { seen = on; wake(); },
        theme() { satin.theme(section); wake(); },
        enter() {
            gsap.to(satin.open, { value: 1, ...pace(MOTION.enter, 1.8), overwrite: true });
            gsap.to(state, { back: 1, ...pace(MOTION.enter, 1.3), overwrite: true });
            gsap.to(state, { front: 1, ...pace(MOTION.enter, 1.4), delay: .18 });
        },
        leave() { gsap.to(satin.open, { value: 0, ...pace(MOTION.leave), overwrite: true }); gsap.to(state, { back: 0, front: 0, ...pace(MOTION.leave), overwrite: true }); },
        look(x, y) { lean.toY = (x / innerWidth - .5) * .42; lean.toX = (y / innerHeight - .5) * .3; },
        rest() { lean.toX = lean.toY = 0; },
    };
}
