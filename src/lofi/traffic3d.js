import {
    ACESFilmicToneMapping, AdditiveBlending, BackSide, CanvasTexture, CapsuleGeometry, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Fog, Group,
    InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene,
    Shape, SphereGeometry, SRGBColorSpace, BoxGeometry, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const SPEED = 62;
const LENGTH = 240;
const BEHIND = 30;
const NIGHT = 0x0b0d12;
const PAINTS = [0x7d858f, 0xe9eaec, 0xee3b1f, 0x16181c, 0xf7b500, 0x7d858f, 0xe9eaec, 0x23314d];
const AHEAD = [
    ['jeepney', 5.5, -11.5], ['car', 1.9, -6], ['car', 9.1, -17], ['car', 5.5, -30], ['car', 1.9, -25], ['jeepney', 1.9, -46],
    ['car', 9.1, -40], ['car', 5.5, -58], ['jeepney', 9.1, -68], ['car', 1.9, -76], ['car', 5.5, -90], ['car', 9.1, -108], ['car', 1.9, -120],
    ['bike', 3.75, -19], ['bike', 7.75, -5.5],
];
const RIDERS = [[10.9, -20, 9], [7.3, -48, 8], [3.7, -84, 6], [7.3, -118, 8], [10.8, -60, 11], [3.7, -160, 6], [10.8, -170, 11]];
const ONCOMING = [['car', -2.3, -20], ['jeepney', -5.9, -58], ['car', -9.5, -36], ['car', -2.3, -96], ['car', -5.9, -128], ['jeepney', -9.5, -160], ['car', -2.3, -185], ['bike', -4.1, -78], ['bike', -7.7, -150]];

const wrap = (z) => ((z + LENGTH - BEHIND) % LENGTH + LENGTH) % LENGTH - LENGTH + BEHIND;

function outline(points) {
    const s = new Shape();
    points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    return s;
}

function side(points, width, bevel) {
    const g = new ExtrudeGeometry(outline(points), { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 6 });
    g.translate(0, 0, -(width - bevel * 2) / 2);
    g.rotateY(Math.PI / 2);
    return g;
}

function glowTexture(draw, w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
}

const round = glowTexture((x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
}, 128, 128);

const trail = glowTexture((x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
}, 4, 256);

const sky = glowTexture((x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    [[0, '#060911'], [.3, '#0d1424'], [.43, '#1f2b45'], [.485, '#6d6470'], [.5, '#c08a62'], [.506, '#10131a'], [1, '#0b0d12']].forEach(([at, c]) => g.addColorStop(at, c));
    x.fillStyle = g; x.fillRect(0, 0, w, h);
}, 8, 512);

const LIVERY = [['#e0301e', '#f7b500', '#1f4fa8'], ['#1f4fa8', '#f4f1e8', '#e0301e'], ['#1c8a5a', '#f7b500', '#e0301e']];
const livery = ([base, band, accent]) => glowTexture((x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    x.fillStyle = band; x.fillRect(0, h * .16, w, h * .12); x.fillRect(0, h * .8, w, h * .08);
    x.fillStyle = accent;
    x.beginPath(); x.moveTo(0, h * .72); x.lineTo(w * .42, h * .36); x.lineTo(w, h * .36); x.lineTo(w, h * .5); x.lineTo(w * .5, h * .5); x.lineTo(w * .16, h * .72); x.fill();
    x.fillStyle = band;
    [.2, .5, .8].forEach((at) => {
        x.beginPath();
        for (let i = 0; i < 10; i += 1) { const r = i % 2 ? h * .065 : h * .16, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(w * at + Math.cos(a) * r, h * .57 + Math.sin(a) * r); }
        x.fill();
    });
}, 1024, 256);
const board = (text) => glowTexture((x, w, h) => {
    x.fillStyle = '#fff3c9'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#e0301e'; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = '#c4210f'; x.font = '900 74px "Mona Sans", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, w / 2, h / 2 + 4);
}, 512, 128);

const shine = (color, map, opacity) => new MeshBasicMaterial({ color, map, opacity, transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false });

function carKit() {
    const flat = (w, h) => new PlaneGeometry(w, h).rotateX(-Math.PI / 2);
    return {
        body: side([[-2.2, .34], [2.15, .34], [2.24, .66], [1.5, .84], [.9, .9], [-1.75, .94], [-2.24, .84]], 1.86, .09),
        cabin: side([[1.05, .9], [.25, 1.3], [-.95, 1.32], [-1.8, .94]], 1.56, .1),
        wheel: new CylinderGeometry(.35, .35, .26, 20).rotateZ(Math.PI / 2),
        lamp: new BoxGeometry(.46, .09, .06),
        bar: new BoxGeometry(1.6, .07, .06),
        glow: new PlaneGeometry(1.5, 1.5),
        pool: flat(3.4, 9),
        shade: flat(3, 6),
        tail: flat(.2, 11),
        beam: flat(.2, 26),
        glass: new MeshStandardMaterial({ color: 0x07090d, roughness: .08, metalness: .6 }),
        rubber: new MeshStandardMaterial({ color: 0x0a0a0b, roughness: .8 }),
        white: new MeshBasicMaterial({ color: 0xfff6e6, fog: false }),
        red: new MeshBasicMaterial({ color: 0xff2a14, fog: false }),
        whiteGlow: shine(0xffe9c4, round, .8),
        redGlow: shine(0xff2a14, round, .75),
        poolGlow: shine(0xffe9c4, round, .42),
        tailTrail: shine(0xff2a14, trail, .75),
        beamTrail: shine(0xffe2b0, trail, .8),
        chrome: new MeshStandardMaterial({ color: 0xdfe4ea, roughness: .12, metalness: 1 }),
        cloth: new MeshStandardMaterial({ color: 0x232a38, roughness: .9 }),
        front: new MeshBasicMaterial({ map: board('MABUHAY') }),
        back: new MeshBasicMaterial({ map: board('INGAT PO') }),
        hood: side([[1.7, .55], [2.95, .55], [2.98, 1.1], [2.75, 1.25], [1.7, 1.4]], 1.5, .08),
        cabinBox: new BoxGeometry(1.86, 1, 4.6),
        roof: side([[-3.02, 2.28], [1.95, 2.28], [1.8, 2.44], [-2.95, 2.46]], 2.16, .05),
        big: new CylinderGeometry(.42, .42, .3, 20).rotateZ(Math.PI / 2),
        lampRound: new CylinderGeometry(.15, .15, .08, 18).rotateX(Math.PI / 2),
        thin: new CylinderGeometry(.27, .27, .1, 18).rotateZ(Math.PI / 2),
        bikeBody: side([[-.85, .62], [-.3, .42], [.3, .42], [.62, .8], [.5, .98], [.12, .84], [-.9, .82]], .28, .04),
        torso: new CapsuleGeometry(.2, .42, 6, 12),
        limb: new CapsuleGeometry(.075, .4, 4, 8),
        helmet: new SphereGeometry(.17, 18, 14),
        crate: new BoxGeometry(.5, .46, .46),
        dark: new MeshBasicMaterial({ color: 0x000000, map: round, transparent: true, opacity: .85, depthWrite: false }),
    };
}

function buildCar(kit, paint, oncoming) {
    const car = new Group();
    const put = (geometry, material, x, y, z) => { const m = new Mesh(geometry, material); m.position.set(x, y, z); car.add(m); return m; };
    put(kit.shade, kit.dark, 0, .02, 0);
    put(kit.body, new MeshStandardMaterial({ color: paint, roughness: .22, metalness: .45 }), 0, 0, 0);
    put(kit.cabin, kit.glass, 0, 0, 0);
    [[-.84, -1.38], [.84, -1.38], [-.84, 1.36], [.84, 1.36]].forEach(([x, z]) => put(kit.wheel, kit.rubber, x, .35, z));
    [-.64, .64].forEach((x) => put(kit.lamp, kit.white, x, .68, -2.3));
    put(kit.bar, kit.red, 0, .76, 2.32);
    put(kit.pool, kit.poolGlow, 0, .04, -6.6);
    if (oncoming) {
        [-.64, .64].forEach((x) => { put(kit.glow, kit.whiteGlow, x, .68, -2.4).rotation.y = Math.PI; const b = put(kit.beam, kit.beamTrail, x, .66, 10.6); b.rotation.y = Math.PI; });
    } else {
        [-.7, .7].forEach((x) => { put(kit.glow, kit.redGlow, x, .76, 2.42); const t = put(kit.tail, kit.tailTrail, x, .5, 7.9); t.rotation.y = Math.PI; });
    }
    return car;
}

function buildJeepney(kit, index, oncoming) {
    const jeep = new Group(), [base, band] = LIVERY[index % LIVERY.length];
    const put = (geometry, material, x, y, z) => { const m = new Mesh(geometry, material); m.position.set(x, y, z); jeep.add(m); return m; };
    const block = (w, h, d, material, x, y, z) => put(new BoxGeometry(w, h, d), material, x, y, z);
    const paint = new MeshStandardMaterial({ color: base, roughness: .3, metalness: .3 }), trim = new MeshStandardMaterial({ color: band, roughness: .35, metalness: .3 });
    const art = new MeshStandardMaterial({ map: livery(LIVERY[index % LIVERY.length]), roughness: .32, metalness: .25 });
    put(kit.shade, kit.dark, 0, .02, 0).scale.set(1.1, 1, 1.35);
    put(kit.hood, paint, 0, 0, 0);
    block(1.98, .86, 4.75, [art, art, paint, paint, paint, paint], 0, .95, .62);
    put(kit.cabinBox, kit.glass, 0, 1.8, .62);
    put(kit.roof, trim, 0, 0, 0);
    [-.96, .96].forEach((x) => {
        [-1.7, -.75, .2, 1.15, 2.1, 2.95].forEach((z) => block(.06, .92, .07, kit.chrome, x, 1.83, z));
        block(.05, .07, 4.75, kit.chrome, x * 1.04, 1.4, .62);
        block(.05, .05, 4.2, kit.chrome, x * .9, 2.68, .75);
        [-1.2, .1, 1.4, 2.7].forEach((z) => block(.04, .22, .04, kit.chrome, x * .9, 2.56, z));
        block(.42, .08, 1.15, kit.chrome, x * .98, .98, -2.35);
        block(.1, .3, .22, kit.chrome, x * 1.16, 1.65, -1.95);
    });
    [-.6, 2.7].forEach((z) => block(1.75, .05, .05, kit.chrome, 0, 2.68, z));
    block(1.3, .5, .06, kit.chrome, 0, .88, -3.08);
    [-.42, -.21, 0, .21, .42].forEach((x) => block(.05, .4, .03, kit.rubber, x, .88, -3.12));
    block(2.05, .16, .16, kit.chrome, 0, .5, -3.18);
    block(2.05, .16, .18, kit.chrome, 0, .5, 3.16);
    block(.9, 1.3, .05, kit.rubber, 0, 1.3, 3.0);
    put(new PlaneGeometry(1.5, .34), kit.front, 0, 2.42, -2.06).rotation.y = Math.PI;
    put(new PlaneGeometry(1.5, .34), kit.back, 0, 2.42, 3.1);
    [[-.92, -2.2], [.92, -2.2], [-.92, 1.95], [.92, 1.95]].forEach(([x, z]) => { put(kit.big, kit.rubber, x, .42, z); block(.32, .3, .3, kit.chrome, x, .42, z); });
    [-.68, .68].forEach((x) => {
        put(kit.lampRound, kit.white, x, 1.02, -3.08);
        block(.26, .14, .05, kit.red, x * 1.18, .82, 3.03);
        if (oncoming) { put(kit.glow, kit.whiteGlow, x, 1.02, -3.18).rotation.y = Math.PI; put(kit.beam, kit.beamTrail, x, .9, 11.5).rotation.y = Math.PI; }
        else { put(kit.glow, kit.redGlow, x * 1.18, .82, 3.14); put(kit.tail, kit.tailTrail, x * 1.18, .6, 8.6).rotation.y = Math.PI; }
    });
    put(kit.pool, kit.poolGlow, 0, .04, -7.6);
    return jeep;
}

function buildBike(kit, index, oncoming) {
    const bike = new Group();
    const put = (geometry, material, x, y, z) => { const m = new Mesh(geometry, material); m.position.set(x, y, z); bike.add(m); return m; };
    const matt = (color) => new MeshStandardMaterial({ color, roughness: .55, metalness: .1 });
    const shirt = matt([0xf7b500, 0xe9eaec, 0x1f4fa8, 0xee3b1f][index % 4]);
    put(kit.shade, kit.dark, 0, .02, 0).scale.set(.42, 1, .5);
    put(kit.bikeBody, matt([0xee3b1f, 0x16181c, 0xe9eaec][index % 3]), 0, 0, 0);
    [-.72, .72].forEach((z) => put(kit.thin, kit.rubber, 0, .27, z));
    put(new BoxGeometry(.66, .05, .05), kit.chrome, 0, 1.03, -.5);
    put(kit.torso, shirt, 0, 1.28, .12).rotation.x = -.28;
    put(kit.helmet, matt([0x16181c, 0xee3b1f, 0xe9eaec][index % 3]), 0, 1.75, -.06);
    [-.2, .2].forEach((x) => {
        put(kit.limb, shirt, x * 1.25, 1.28, -.2).rotation.x = -1.05;
        put(kit.limb, kit.cloth, x, .86, -.08).rotation.x = -1.3;
        put(kit.limb, kit.cloth, x * 1.05, .58, -.22).rotation.x = .25;
    });
    if (index % 2 === 0) put(kit.crate, matt(0xee3b1f), 0, 1.14, .74);
    put(new BoxGeometry(.2, .08, .05), kit.red, 0, .76, .95);
    put(new BoxGeometry(.18, .14, .05), kit.white, 0, .88, -.7);
    if (oncoming) { put(kit.glow, kit.whiteGlow, 0, .88, -.8).rotation.y = Math.PI; put(kit.beam, kit.beamTrail, 0, .7, 9).rotation.y = Math.PI; }
    else { put(kit.glow, kit.redGlow, 0, .76, 1.02).scale.setScalar(.7); put(kit.tail, kit.tailTrail, 0, .5, 6.4).rotation.y = Math.PI; }
    put(kit.pool, kit.poolGlow, 0, .04, -4.6).scale.set(.5, 1, .7);
    return bike;
}

export async function createTraffic({ canvas, frame }) {
    const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    renderer.debug.checkShaderErrors = false;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new Scene(), camera = new PerspectiveCamera(32, 4 / 3, .1, 400);
    const dome = new Mesh(new SphereGeometry(300, 24, 24), new MeshBasicMaterial({ map: sky, side: BackSide, fog: false }));
    scene.add(dome);
    scene.fog = new Fog(NIGHT, 60, 200);
    const studio = new PMREMGenerator(renderer);
    scene.environment = studio.fromScene(new RoomEnvironment(), .04).texture;
    scene.environmentIntensity = .62;
    studio.dispose();
    await new Promise((next) => setTimeout(next, 60));
    const moon = new DirectionalLight(0xbfd0ff, 1.5);
    moon.position.set(-6, 9, 5);
    scene.add(moon);

    const road = new Mesh(new PlaneGeometry(27, 340).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: 0x0f1217, roughness: .5, metalness: .2 }));
    road.position.set(0, 0, -120);
    const ground = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0x0a0c10 }));
    ground.position.set(0, -.05, -120);
    scene.add(road, ground);

    const paintLine = new MeshBasicMaterial({ color: 0xaeb4bd }), gold = new MeshBasicMaterial({ color: 0xf7b500 });
    const strip = (x, material) => { const m = new Mesh(new BoxGeometry(.16, .02, 340), material); m.position.set(x, .02, -120); scene.add(m); };
    strip(-.35, gold); strip(.05, gold); strip(11.2, paintLine); strip(-11.6, paintLine);

    const GAP = 12, dashes = new InstancedMesh(new BoxGeometry(.15, .02, 5), paintLine, LENGTH / GAP * 4);
    const POST = 40, posts = new InstancedMesh(new BoxGeometry(.14, 7, .14), new MeshStandardMaterial({ color: 0x2a2f38, roughness: .5 }), LENGTH / POST);
    const bulbs = new InstancedMesh(new BoxGeometry(1.5, .1, .34), new MeshBasicMaterial({ color: 0xffdf9e }), LENGTH / POST);
    [dashes, posts, bulbs].forEach((m) => { m.frustumCulled = false; scene.add(m); });

    const kit = carKit();
    const make = (type, i, oncoming) => (type === 'jeepney' ? buildJeepney(kit, i, oncoming) : type === 'bike' ? buildBike(kit, i, oncoming) : buildCar(kit, PAINTS[i % PAINTS.length], oncoming));
    const cars = [
        ...AHEAD.map(([type, x, z], i) => ({ node: make(type, i, false), x, z, sway: i, reach: 2.4 })),
        ...RIDERS.map(([x, z, speed], i) => ({ node: make('bike', i, false), x, z, speed, sway: i + 40 })),
        ...ONCOMING.map(([type, x, z], i) => { const node = make(type, i + 1, true); node.rotation.y = Math.PI; return { node, x, z, speed: -SPEED * 1.9, sway: i + 20 }; }),
    ];
    cars.forEach((c) => scene.add(c.node));

    const spot = new Matrix4();
    let time = 0, last = 0, tick = 0, seen = false, lost = false, held = false, width = 0;

    function draw(show = true) {
        const run = time * SPEED;
        let n = 0;
        [3.7, 7.3, -4.1, -7.7].forEach((x) => { for (let i = 0; i < LENGTH / GAP; i += 1) dashes.setMatrixAt(n++, spot.makeTranslation(x, .02, wrap(run - i * GAP))); });
        n = 0;
        for (let i = 0; i < LENGTH / POST; i += 1) {
            const z = wrap(run - i * POST);
            posts.setMatrixAt(n, spot.makeTranslation(-13, 3.5, z));
            bulbs.setMatrixAt(n++, spot.makeTranslation(-12.2, 7, z));
        }
        [dashes, posts, bulbs].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
        cars.forEach((c) => c.node.position.set(c.x + Math.sin(time * .7 + c.sway * 2.1) * .12, 0, c.reach ? c.z + Math.sin(time * .38 + c.sway * 1.7) * c.reach : wrap(c.z - c.speed * time)));
        camera.position.set(11.3 + Math.sin(time * .32) * .35, 2.5 + Math.sin(time * .45) * .1, 7.5);
        camera.lookAt(4.3, .35, -10);
        if (show) renderer.render(scene, camera);
    }

    function loop(now) {
        tick = 0;
        if (!seen || lost || held || document.hidden || !width) return;
        time += Math.min(.05, (now - last) / 1000);
        last = now;
        draw();
        tick = requestAnimationFrame(loop);
    }
    const wake = () => { if (!tick && seen && !lost && !held) { last = performance.now(); tick = requestAnimationFrame(loop); } };

    function size() {
        width = frame.clientWidth;
        const height = frame.clientHeight;
        if (!width || !height) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        draw();
        canvas.dataset.ready = '';
        wake();
    }

    camera.aspect = Math.max(.1, frame.clientWidth / Math.max(1, frame.clientHeight));
    draw(false);
    await renderer.compileAsync(scene, camera);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; delete canvas.dataset.ready; });
    canvas.addEventListener('webglcontextrestored', () => { lost = false; size(); });
    document.addEventListener('visibilitychange', wake);
    new ResizeObserver(size).observe(frame);
    new IntersectionObserver((l) => { seen = l.at(-1).isIntersecting; wake(); }).observe(frame);
    return { hold(on) { held = on; wake(); } };
}
