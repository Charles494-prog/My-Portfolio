// s07-journey: Journey, 2020 to now. Owned by the s07-journey scene agent (see docs/SCENE-CONTRACT.md).
// Round 11 item 66: a scroll-driven drive down the road. Each milestone is a 3D checkpoint beside the road with
// its words on a thick 3D sign; scrolling drives past them and they slide behind us:
//   -> 2024 Tech Lead -> "...and we're not done yet" (camera zooms in) -> speed up onto the highway, under a
//   gantry: Lead Organizer of a TEDx-style event, 400 attendees -> the road runs into the venue: the camera glides
//   low down the aisle between 400 people, rises to the stage, then the switcher cuts Cam 1/2/3 (item 67).
//   Music (item 68): "Multo" by Cup of Joe plays as two stems through ctx.sound.music; the band fades in as we
//   approach, swells at the stage, the vocals join on their sync point; a Now Playing pill names the track.
// End state: desk live on Cam 1, stage lit, every sign standing. Facts are also in an sr-only list.
import { journey, tests } from '../data/portfolio.js';
const MS = journey.milestones;
import './s07-journey.css';
import { SPRING, SPRING_POP, MOVE, EXIT, DUR } from '../shell/motion.js';
import { createReplica } from './s06-tests.replica.js';
import { wallPlace, WALL, tileGeometry, tileTone } from './s06-tests.js';

const ROAD_START = 6;
const ROAD_LEN = 96;
const STAGE_Z = -102;
const CROWD = journey.event.attendees;

export default {
    id: 's07-journey',
    title: 'Journey: 2020 to now',
    continuesFrom: true, // Round 5 item 40: begins on Part 6's end frame, which tips down into the road
    speed: 1.8,
    camera: {
        home: { position: [0, 0, 16], target: [0, 0, 0], fov: 40 },
        handoff: 'push',
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile, quality } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];
        const disposables = [];
        const keep = (o) => { disposables.push(o); return o; };

        // Item 66: no text column any more; the road runs down the centre and the words live in 3D.
        const ox = 0;
        const root = new THREE.Group();
        root.position.x = ox;
        scene.add(root);

        // ---------- materials ----------
        const roadMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.machine, transparent: true, opacity: 0, depthWrite: false }));
        const edgeMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.machine, transparent: true, opacity: 0 }));
        const lampMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.muted, transparent: true, opacity: 0 }));
        const litMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.human }));
        const dimMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.muted }));
        const inkMat = keep(new THREE.MeshStandardMaterial({ color: theme.colors.ink, roughness: .6 }));
        const haloMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.human, transparent: true, opacity: .35, depthWrite: false }));
        const beamMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.human, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
        const crowdMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
        const isNight = () => ctx.theme.colors.ink.getHSL({}).l > .5;
        const rigMat = keep(new THREE.MeshBasicMaterial({ color: 0x1b2a45 }));
        const lipMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.machine }));
        const fadeCv = document.createElement('canvas'); fadeCv.width = 4; fadeCv.height = 256;
        const fadeG = fadeCv.getContext('2d'), ramp = fadeG.createLinearGradient(0, 0, 0, 256);
        ramp.addColorStop(0, '#fff'); ramp.addColorStop(.35, '#777'); ramp.addColorStop(1, '#000');
        fadeG.fillStyle = ramp; fadeG.fillRect(0, 0, 4, 256);
        beamMat.alphaMap = keep(new THREE.CanvasTexture(fadeCv));

        // ---------- the road ----------
        const roadGeo = keep(new THREE.PlaneGeometry(2.6, ROAD_LEN).rotateX(-Math.PI / 2).translate(0, 0, -ROAD_LEN / 2));
        const road = new THREE.Mesh(roadGeo, roadMat);
        road.position.z = ROAD_START;
        root.add(road);
        const edgeGeo = keep(new THREE.PlaneGeometry(.05, ROAD_LEN).rotateX(-Math.PI / 2).translate(0, .005, -ROAD_LEN / 2));
        [-1.3, 1.3].forEach((x) => { const e = new THREE.Mesh(edgeGeo, edgeMat); e.position.set(x, 0, ROAD_START); root.add(e); });
        // the light that travels with you: a centre strip that grows as the scene plays
        const stripGeo = keep(new THREE.PlaneGeometry(.1, ROAD_LEN + 9.9).rotateX(-Math.PI / 2).translate(0, .01, -(ROAD_LEN + 9.9) / 2));
        const strip = new THREE.Mesh(stripGeo, litMat);
        strip.position.z = ROAD_START;
        strip.scale.z = .001;
        strip.position.y = .03;
        root.add(strip);

        // roadside lamps: one InstancedMesh
        const lampSpacing = quality === 'low' ? 4 : 2.5;
        const lampRows = Math.floor(ROAD_LEN / lampSpacing);
        const lampGeo = keep(new THREE.SphereGeometry(.032, 10, 8));
        const lamps = new THREE.InstancedMesh(lampGeo, lampMat, lampRows * 2);
        const m4 = new THREE.Matrix4();
        for (let i = 0; i < lampRows; i++) {
            [-1.6, 1.6].forEach((x, s) => { m4.makeTranslation(x, .12, ROAD_START - i * lampSpacing); lamps.setMatrixAt(i * 2 + s, m4); });
        }
        root.add(lamps);

        const place = wallPlace(ctx);
        const tileMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .38, metalness: .05, transparent: true }));
        const tiles = new THREE.InstancedMesh(keep(tileGeometry()), tileMat, WALL.N);
        tiles.frustumCulled = false;
        root.add(tiles);
        const LANES = 5;
        const wallQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, isMobile ? 0 : WALL.YAW, 0));
        const flatQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
        const paving = Array.from({ length: WALL.N }, (_, i) => {
            const c = i % WALL.COLS, r = Math.floor(i / WALL.COLS);
            const from = new THREE.Vector3((c - (WALL.COLS - 1) / 2) * WALL.STEP, ((WALL.ROWS - 1) / 2 - r) * WALL.STEP, 0)
                .multiplyScalar(place.s).applyQuaternion(wallQ).add(new THREE.Vector3(place.x, place.y, 0));
            const order = (WALL.ROWS - 1 - r) * WALL.COLS + c;
            const to = new THREE.Vector3((order % LANES - (LANES - 1) / 2) * WALL.STEP, .012, ROAD_START - 1.5 - Math.floor(order / LANES) * WALL.STEP);
            return { from, to, delay: .5 * order / WALL.N };
        });
        const lay = { p: 0, tone: 0 };
        const tileP = new THREE.Vector3(), tileQ = new THREE.Quaternion(), tileS = new THREE.Vector3();
        const drawPaving = () => {
            paving.forEach((t, i) => {
                const u = THREE.MathUtils.clamp((lay.p - t.delay) / .5, 0, 1);
                const e = u * u * (3 - 2 * u);
                tileP.lerpVectors(t.from, t.to, e); tileP.y += Math.sin(Math.PI * u) * .9;
                tileQ.slerpQuaternions(wallQ, flatQ, e);
                const s = THREE.MathUtils.lerp(place.s, 1, e);
                tiles.setMatrixAt(i, m4.compose(tileP, tileQ, tileS.set(s, s, THREE.MathUtils.lerp(place.s, .1, e))));
            });
            tiles.instanceMatrix.needsUpdate = true;
        };
        const tintPaving = () => {
            const c = new THREE.Color();
            const even = Math.min(1, lay.tone * .75);
            for (let i = 0; i < WALL.N; i++) tiles.setColorAt(i, tileTone(ctx.theme.colors, i, c).lerp(ctx.theme.colors.machine, even));
            tiles.instanceColor.needsUpdate = true;
            tileMat.opacity = 1 - .72 * lay.tone;
        };
        drawPaving(); tintPaving();

        // ---------- checkpoints: roadside posts with their text in 3D (item 66) ----------
        // Each sign is a thick panel (a box) with its face drawn on a 2x canvas, so the words sit in the
        // world, turn toward the road, and slide past and behind the camera as the visitor scrolls.
        const bulbGeo = keep(new THREE.SphereGeometry(.22, 20, 14));
        const haloGeo = keep(new THREE.RingGeometry(.35, .5, 40).rotateX(-Math.PI / 2));
        const maxAniso = ctx.renderer?.capabilities?.getMaxAnisotropy?.() ?? 4;
        const css = (c) => `#${c.getHexString()}`;
        const signs = [];
        const drawSign = (sg) => {
            const { cv, spec } = sg;
            const g = cv.getContext('2d');
            const W = cv.width, H = cv.height, k = W / 1024;
            const tone = isNight() ? { cloth: '#f3f5f8', text: '#0c1424', mark: '#2f5d9e' } : { cloth: '#14294d', text: '#ffffff', mark: '#a9c8f5' };
            g.fillStyle = tone.cloth; g.fillRect(0, 0, W, H);
            const pad = 72 * k, room = W - pad * 2, tx = spec.center ? W / 2 : pad;
            const write = (font, px, text, x, y) => { const z = px / 16; g.save(); g.translate(x, y); g.scale(z, z); g.font = font(16); g.fillText(text, 0, 0); g.restore(); };
            const footFont = (px) => `600 ${px}px Fraunces, Georgia, serif`;
            const fit = (font, px, texts) => { g.font = font(16); return Math.min(px, 16 * room / Math.max(...texts.map((t) => g.measureText(t).width))); };
            const kickFont = (px) => `italic 600 ${px}px Fraunces, Georgia, serif`;
            const lineFont = (px) => `${spec.italic ? 'italic ' : ''}500 ${px}px Fraunces, Georgia, serif`;
            const kick = spec.kicker ? fit(kickFont, (spec.kicker.length > 14 ? 66 : 128) * k, [spec.kicker]) : 0;
            const size = fit(lineFont, spec.size * k, spec.lines);
            const foot = spec.foot ? spec.footSize * k : 0;
            let y = (H - (kick * 1.2 + size * 1.18 * spec.lines.length + foot * 1.25)) / 2;
            g.textAlign = spec.center ? 'center' : 'left';
            if (kick) { g.fillStyle = tone.mark; write(kickFont, kick, spec.kicker, tx, y + kick * .84); y += kick * 1.2; }
            g.fillStyle = tone.text;
            for (const line of spec.lines) { write(lineFont, size, line, tx, y + size * .86); y += size * 1.18; }
            if (foot) { g.fillStyle = tone.mark; write(footFont, foot, spec.foot, tx, y + foot * 1.05); }
            sg.tex.needsUpdate = true;
        };
        // spec: { kicker, lines, size, foot, footSize, italic }, h = canvas height at 1024 wide
        const poleGeo = keep(new THREE.BoxGeometry(.035, 1, .035).translate(0, .5, 0));
        const barGeo = keep(new THREE.BoxGeometry(1, .035, .035));
        const sway = (t) => signs.forEach((sg, n) => {
            if (Math.abs(ctx.camera.position.z - sg.z) > 26) return;
            const pos = sg.cloth.attributes.position, col = sg.cloth.attributes.color;
            for (let i = 0; i < pos.count; i++) {
                const x = pos.getX(i), hang = .5 - pos.getY(i) / sg.h, a = x * 2.1 + hang * 1.4 - t * 1.5 + n;
                pos.setZ(i, (Math.sin(a) * .07 + Math.sin(a * .53 + 1) * .05) * (.15 + hang));
                const shade = .93 + .07 * Math.cos(a) * Math.min(1, .3 + hang);
                col.setXYZ(i, shade, shade, shade);
            }
            pos.needsUpdate = true; col.needsUpdate = true;
        });
        const makeSign = ({ z, side, w, h, spec, y = 1.9, yaw = .5, x }) => {
            const cv = document.createElement('canvas');
            cv.width = 2048; cv.height = Math.round(2048 * h / w);
            const tex = keep(new THREE.CanvasTexture(cv));
            tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
            const face = keep(new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide, toneMapped: false }));
            const g = new THREE.Group();
            g.position.set(x ?? side * (isMobile ? 2 : 3.7), 0, z);
            const panel = new THREE.Group();
            panel.position.y = y;
            panel.rotation.y = -side * yaw; // turn the face toward the oncoming camera
            const cloth = keep(new THREE.PlaneGeometry(w, h, 28, 10));
            cloth.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cloth.attributes.position.count * 3).fill(1), 3));
            const front = new THREE.Mesh(cloth, face);
            if (side) {
                [-1, 1].forEach((sd) => { const pole = new THREE.Mesh(poleGeo, lipMat); pole.scale.y = y + h / 2 + .06; pole.position.set(sd * (w / 2 + .07), -y, 0); panel.add(pole); });
                const bar = new THREE.Mesh(barGeo, lipMat); bar.scale.x = w + .175; bar.position.y = h / 2 + .05; panel.add(bar);
            }
            panel.add(front);
            g.add(panel);
                        const on = new THREE.Mesh(bulbGeo, litMat); on.position.set(side * -(w / 2 + .2), .25, 0); on.scale.setScalar(.001); on.visible = false; g.add(on);
            const halo = new THREE.Mesh(haloGeo, haloMat); halo.position.set(on.position.x, .02, 0); halo.scale.setScalar(.001); halo.visible = false; g.add(halo);
            panel.scale.setScalar(.001);
            root.add(g);
            const sg = { g, panel, on, halo, cv, tex, spec, cloth, h, z };
            drawSign(sg); signs.push(sg);
            return sg;
        };
        const sw2 = isMobile ? 2.4 : 4.4;
        const c2020 = makeSign({ z: -6, side: -1, w: sw2, h: sw2 * .46, spec: { kicker: MS[0].when, lines: MS[0].lines, size: 92 } });
        const cMoments = makeSign({ z: -17, side: 1, w: sw2, h: sw2 * .5, y: 2, spec: { kicker: MS[1].when, lines: MS[1].lines, size: 70 } });
        const c2024 = makeSign({ z: -28, side: -1, w: sw2 * 1.1, h: sw2 * 1.1 * .38, y: 2.3, spec: { kicker: MS[2].when, lines: MS[2].lines, size: 108 } });
        const cNow = makeSign({ z: -40, side: 1, w: sw2, h: sw2 * .36, yaw: .35, spec: { kicker: MS[3].when, lines: MS[3].lines, size: 88, italic: true } });
        // the highway gantry: a big sign spanning the road
        const gw = isMobile ? 3.6 : 5.2;
        const cTedx = makeSign({ z: -70, side: 0, x: 0, w: gw, h: gw * .5, y: 3.86, yaw: 0, spec: { kicker: journey.event.kicker, lines: journey.event.lines, center: true, size: 96, foot: journey.event.foot, footSize: 64 } });
        const gantryGeo = keep(new THREE.BoxGeometry(.035, 1, .035).translate(0, .5, 0));
        [-1, 1].forEach((sd) => { const leg = new THREE.Mesh(gantryGeo, lipMat); leg.scale.y = 3.9 + gw * .25; leg.position.set(sd * (gw / 2 + .2), 0, 0); cTedx.g.add(leg); });
        const lintel = new THREE.Mesh(keep(new THREE.BoxGeometry(gw + .435, .035, .035)), lipMat); lintel.position.y = 3.9 + gw * .25; cTedx.g.add(lintel);
        const redrawSigns = () => signs.forEach(drawSign);
        document.fonts?.ready?.then(() => { if (signs.length) redrawSigns(); });

        // ---------- the highway: fast lane dashes after "not done yet" ----------
        const HW0 = -44, HW1 = -84, DASH = 2.4;
        const dashCount = Math.floor((HW0 - HW1) / DASH);
        const dashGeo = keep(new THREE.PlaneGeometry(.12, 1.1).rotateX(-Math.PI / 2));
        const dashes = new THREE.InstancedMesh(dashGeo, litMat, dashCount * 2);
        root.add(dashes);
        const hw = { run: 0 }; // metres the dashes have slid toward the camera; scrubbed, so it runs both ways
        const drawDashes = () => {
            for (let i = 0; i < dashCount; i++) {
                const z = HW1 + ((i * DASH + hw.run) % (HW0 - HW1));
                m4.makeTranslation(-.65, .012, z); dashes.setMatrixAt(i * 2, m4);
                m4.makeTranslation(.65, .012, z); dashes.setMatrixAt(i * 2 + 1, m4);
            }
            dashes.instanceMatrix.needsUpdate = true;
        };
        drawDashes();

        // ---------- small moments along the way ----------
        // network cabling: a coiled cable (helix tube) next to a small switch box
        const helix = new THREE.Curve();
        helix.getPoint = (t, out = new THREE.Vector3()) => out.set(Math.cos(t * Math.PI * 10) * .45, t * .6, Math.sin(t * Math.PI * 10) * .45);
        const cableGeo = keep(new THREE.TubeGeometry(helix, quality === 'low' ? 120 : 240, .035, 6, false));
        const cable = new THREE.Mesh(cableGeo, lipMat);
        cable.position.set(1.9, 0, -14);
        root.add(cable);
        const switchGeo = keep(new THREE.BoxGeometry(1.1, .22, .5));
        const sw = new THREE.Mesh(switchGeo, rigMat); sw.position.set(-2.2, .5, -15); root.add(sw);
        const portGeo = keep(new THREE.BoxGeometry(.08, .06, .02));
        const ports = new THREE.InstancedMesh(portGeo, litMat, 8);
        for (let i = 0; i < 8; i++) { m4.makeTranslation(-.42 + i * .12, 0, .26); ports.setMatrixAt(i, m4); }
        sw.add(ports);
        // first broadcasts: a camera on a tripod pointing at the road
        const broadcast = new THREE.Group();
        broadcast.position.set(-2.2, 0, -21);
        broadcast.rotation.y = .7;
        const bodyGeo = keep(new THREE.BoxGeometry(.7, .45, .4));
        const lensGeo = keep(new THREE.CylinderGeometry(.15, .17, .35, 16).rotateX(Math.PI / 2));
        const legGeo = keep(new THREE.CylinderGeometry(.02, .02, 1.3, 6).translate(0, -.65, 0));
        const camBody = new THREE.Mesh(bodyGeo, rigMat); camBody.position.y = 1.35; broadcast.add(camBody);
        const lens = new THREE.Mesh(lensGeo, rigMat); lens.position.set(0, 1.35, .37); broadcast.add(lens);
        const tally = new THREE.Mesh(bulbGeo, litMat); tally.scale.setScalar(.18); tally.position.set(.25, 1.62, .1); broadcast.add(tally);
        [0, 2.1, 4.2].forEach((a) => { const l = new THREE.Mesh(legGeo, rigMat); l.position.y = 1.15; l.rotation.set(Math.cos(a) * .35, 0, Math.sin(a) * .35); broadcast.add(l); });
        root.add(broadcast);
        const moments = [cable, sw, broadcast];
        moments.forEach((o) => o.scale.setScalar(.001));

        // ---------- the stage ----------
        const stageG = new THREE.Group();
        stageG.position.set(0, 0, STAGE_Z);
        stageG.scale.setScalar(isMobile ? .7 : .85); // keep the stage and crowd clear of the text column
        root.add(stageG);
        const deckGeo = keep(new THREE.BoxGeometry(12, .6, 5));
        const deck = new THREE.Mesh(deckGeo, rigMat); deck.position.y = .3; stageG.add(deck);
        const lip = new THREE.Mesh(keep(new THREE.BoxGeometry(12.02, .05, .05)), lipMat); lip.position.set(0, .6, 2.5); stageG.add(lip);
        const aisleLen = 10;
        const aisle3d = new THREE.Mesh(keep(new THREE.PlaneGeometry(2.6, aisleLen).rotateX(-Math.PI / 2)), roadMat); aisle3d.position.set(0, 0, -90 - aisleLen / 2); root.add(aisle3d);
        [-1.3, 1.3].forEach((x) => { const e = new THREE.Mesh(keep(new THREE.PlaneGeometry(.05, aisleLen).rotateX(-Math.PI / 2)), edgeMat); e.position.set(x, .005, -90 - aisleLen / 2); root.add(e); });
        const trussV = keep(new THREE.BoxGeometry(.07, 6.6, .07));
        const trussH = keep(new THREE.BoxGeometry(12.6, .07, .07));
        [-6.25, -5.95, 5.95, 6.25].forEach((x) => { const t = new THREE.Mesh(trussV, rigMat); t.position.set(x, 3.3, -1.8); stageG.add(t); });
        [6.3, 6.6].forEach((y) => { const beam = new THREE.Mesh(trussH, rigMat); beam.position.set(0, y, -1.8); stageG.add(beam); });
        // truss lights + spotlight beams (open cones), swept by onFrame as idle motion
        const spotCount = isMobile ? 4 : 6;
        const coneGeo = keep(new THREE.ConeGeometry(1.25, 9, 40, 1, true).translate(0, -4.5, 0));
        const cans = [];
        const spots = [];
        for (let i = 0; i < spotCount; i++) {
            const x = -5 + (10 / (spotCount - 1)) * i;
            const pivot = new THREE.Group(); pivot.position.set(x, 6.3, -1.6); stageG.add(pivot);
            const can = new THREE.Mesh(bulbGeo, rigMat); can.scale.setScalar(.5); pivot.add(can);
            const canOn = new THREE.Mesh(bulbGeo, litMat); canOn.scale.setScalar(.001); pivot.add(canOn);
            const cone = new THREE.Mesh(coneGeo, beamMat); pivot.add(cone);
            pivot.rotation.x = .55;
            cans.push(canOn); spots.push({ pivot, phase: i * 1.3 });
        }
        // LED wall (item 81): the track title is a title card on the stage screen, not a DOM pill
        const ledCv = document.createElement('canvas'); ledCv.width = 2048; ledCv.height = 900;
        const ledTex = keep(new THREE.CanvasTexture(ledCv)); ledTex.colorSpace = THREE.SRGBColorSpace; ledTex.anisotropy = maxAniso;
        const ledMat = keep(new THREE.MeshBasicMaterial({ map: ledTex, transparent: true, opacity: 0, toneMapped: false }));
        const ledW = 10.8, ledH = ledW * 900 / 2048;
        const ledFrame = new THREE.Mesh(keep(new THREE.BoxGeometry(ledW + .06, ledH + .06, .1)), rigMat);
        ledFrame.position.set(0, 3.5, -2.05); stageG.add(ledFrame);
        const led = new THREE.Mesh(keep(new THREE.PlaneGeometry(ledW, ledH)), ledMat);
        led.position.set(0, 3.5, -1.96); stageG.add(led);
        const drawLed = () => {
            const g = ledCv.getContext('2d'); const W = ledCv.width, H = ledCv.height;
            const col = ctx.theme.colors;
            const sky = g.createLinearGradient(0, 0, W, H);
            sky.addColorStop(0, '#0d2450'); sky.addColorStop(.55, '#1f4a8a'); sky.addColorStop(1, '#5b8fd6');
            g.fillStyle = sky; g.fillRect(0, 0, W, H);
            g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(W * .8, H * .3, H * .62, 0, Math.PI * 2); g.fill();
            g.textAlign = 'left'; g.fillStyle = '#fff';
            g.font = 'italic 300 560px Fraunces, Georgia, serif'; g.fillText('Multo', 110, H - 210);
            g.font = '400 104px Fraunces, Georgia, serif'; g.fillText('Cup of Joe', 130, H - 72);
            g.textAlign = 'right'; g.fillStyle = 'rgba(255,255,255,.75)'; g.font = 'italic 400 60px Fraunces, Georgia, serif'; g.fillText('Now playing', W - 110, H - 80);
            ledTex.needsUpdate = true;
        };
        drawLed();
        document.fonts?.ready?.then(drawLed);
        // the crowd (item 67): 400 small people, a head and shoulders each, with an aisle down the middle that the
        // road leads into, so the camera can glide between them to the stage
        const crowdG = new THREE.Group();
        const headGeo = keep(new THREE.SphereGeometry(.098, 14, 10).scale(.88, 1.12, .95));
        const bodyGeo2 = keep(new THREE.LatheGeometry([[.15, 0], [.158, .25], [.172, .48], [.17, .57], [.14, .635], [.09, .675], [.05, .7], [.044, .78]].map(([x, y]) => new THREE.Vector2(x, y)), 16).scale(1.12, 1, .68));
        const heads = new THREE.InstancedMesh(headGeo, crowdMat, CROWD);
        const bodies = new THREE.InstancedMesh(bodyGeo2, crowdMat, CROWD);
        const seat = [];
        const cols = 25;
        for (let i = 0; i < CROWD; i++) {
            const c = i % cols, r = Math.floor(i / cols);
            const jx = (((i * 37) % 13) / 13 - .5) * .25, jz = (((i * 53) % 11) / 11 - .5) * .25;
            const u = -1 + (2 / (cols - 1)) * c; // -1..1 across the row
            const x = Math.sign(u || 1) * (1.3 + Math.abs(u) * 6.2) + jx, z = 4.2 + r * .62 + jz;
            const sc = .62 + (((i * 19) % 7) / 7) * .12; // small people: the stage stays the subject
            seat.push([x, z, ((i * 29) % 17) / 17 * Math.PI * 2, sc]);
        }
        const placeCrowd = (t = 0, jump = 0) => {
            for (let i = 0; i < CROWD; i++) {
                const [x, z, p, sc] = seat[i];
                const y = jump ? Math.max(0, Math.sin(t * 3 + p)) * jump : 0;
                m4.makeScale(sc, sc, sc).setPosition(x, y, z); bodies.setMatrixAt(i, m4);
                m4.makeScale(sc, sc, sc).setPosition(x, y + .86 * sc, z); heads.setMatrixAt(i, m4);
            }
            heads.instanceMatrix.needsUpdate = true; bodies.instanceMatrix.needsUpdate = true;
        };
        const tintCrowd = () => {
            const night = isNight(), near = new THREE.Color(night ? 0x13203a : 0x14294d), far = new THREE.Color(night ? 0x86b0ea : 0x7fa3d8), c = new THREE.Color();
            seat.forEach(([, z], i) => {
                const d = THREE.MathUtils.clamp((z - 4.2) / 9.6, 0, 1);
                c.copy(far).lerp(near, Math.pow(d, .7)); bodies.setColorAt(i, c);
                heads.setColorAt(i, c.lerp(far, .16));
            });
            bodies.instanceColor.needsUpdate = true; heads.instanceColor.needsUpdate = true;
            rigMat.color.set(night ? 0x2a3d61 : 0x14294d);
        };
        placeCrowd(); tintCrowd();
        crowdG.add(bodies, heads);
        crowdG.scale.y = .001;
        stageG.add(crowdG);

        // ---------- idle motion (not story beats) ----------
        const offFrame = ctx.onFrame((dt, t) => {
            sway(ctx.reducedMotion ? 0 : t);
            for (const s of spots) { s.pivot.rotation.z = Math.sin(t * .7 + s.phase) * .45; }
            if (crowdG.scale.y > .5 && !ctx.reducedMotion) placeCrowd(t, .08 * Math.min(1, vol.v * 1.5));
        });
        const offTheme = ctx.onTheme((th) => {
            roadMat.color.copy(th.colors.machine); edgeMat.color.copy(th.colors.machine);
            litMat.color.copy(th.colors.human); haloMat.color.copy(th.colors.human); beamMat.color.copy(th.colors.human);
            dimMat.color.copy(th.colors.muted); lampMat.color.copy(th.colors.muted); tintPaving(); inkMat.color.copy(th.colors.ink); lipMat.color.copy(th.colors.machine); tintCrowd();
            redrawSigns(); drawLed();
        });

        // ---------- DOM ----------
        const vol = { v: 0 }; // music level 0..1, scrubbed by the timeline
        const np = $('.s07-np'); // visually hidden now; keeps the is-playing state for screen readers
        const desk = $('.s07-desk');
        const angles = $$('.s07-angle');
        const timecode = $('.s07-timecode');
        const knobs = $$('.s07-fader__knob');
        const knobFrom = ['8%', '5%', '12%', '6%'];
        const knobTo = ['78%', '62%', '70%', '85%'];

        const setProgram = (n) => { angles.forEach((a) => { const on = Number(a.dataset.angle) === n; a.classList.toggle('is-program', on); a.setAttribute('aria-pressed', String(on)); }); };
        const setLive = (on) => desk.classList.toggle('is-live', on);
        const fps = 30;
        const tc = { f: 0 };
        const pad = (v) => String(v).padStart(2, '0');
        const drawTimecode = () => {
            const f = Math.round(tc.f);
            timecode.textContent = `${pad(Math.floor(f / (fps * 3600)))}:${pad(Math.floor(f / (fps * 60)) % 60)}:${pad(Math.floor(f / fps) % 60)}:${pad(f % fps)}`;
        };

        gsap.set(desk, { autoAlpha: 0, y: 24, scale: .94, transformOrigin: '50% 100%' });
        knobs.forEach((k, i) => gsap.set(k, { bottom: knobFrom[i] }));
        setProgram(0);

        const pop = (o, s, d = DUR.slow) => gsap.fromTo(o.scale, { x: .001, y: .001, z: .001 }, { x: s, y: s, z: s, duration: d, ease: SPRING_POP, immediateRender: false });
        // a checkpoint appears as we approach: the sign rises, the bulb lights, the halo spreads
        const arrive = (sg, at) => [
            [pop(sg.panel, 1, DUR.slow), at],
            [pop(sg.on, .7, .5), `${at}+=.25`],
            [pop(sg.halo, 1.4, .6), `${at}+=.3`],
        ];
        const travel = (to, d) => gsap.to(strip.scale, { z: to, duration: d, ease: 'none', immediateRender: false });
        const cut = (shot) => director.to(shot, { duration: .02, ease: 'none' });

        const C = [0, 1.5, STAGE_Z]; // stage centre (scene-local)
        // desktop: the desk sits on the right, so the stage shots aim a little right and the stage reads left of it
        const px = isMobile ? 0 : 3.3;
        const shot = (p, t, fov = 45) => ({ position: [p[0] + ox, p[1], p[2]], target: [t[0] + ox, t[1], t[2]], fov });
        const cam1 = shot([px, 5.5, STAGE_Z + 22], [px, 2, STAGE_Z], 46);
        const cam2 = shot([1.2 + px, 2.6, STAGE_Z + 10], [px, 2.4, STAGE_Z - 1], 38);
        const cam3 = shot([7 + px, 1.4, STAGE_Z + 12], [-1 + px, .6, STAGE_Z + 5], 44);
        // drive: the camera rides at eye height, looking down the road and a little toward the next sign
        const lk = isMobile ? 2.4 : 1.4; // narrow screens turn further toward the sign so it stays in frame
        const drive = (z, look = 0, fov = 50) => shot([look * .35, 1.7, z], [look * lk, 1.5, z - 10], fov);
        const signFov = isMobile ? 58 : 50;

        const tl = gsap.timeline();
        const add = (list) => list.forEach(([t, at]) => tl.add(t, at));

        const rep = createReplica(ctx, 's07-replica');
        rep.plate.style.background = 'color-mix(in srgb, var(--bg) calc(var(--pc, 1) * 100%), transparent)';
        const head = $('.s07-journey__head');
        const bridge = $('.s07-bridge'), bridgeN = $('.s07-bridge__n'), bridgeLine = $('.s07-bridge__line');
        const FIRST = Number(MS[0].from);
        const roll = { n: tests.passing };
        const F = { immediateRender: false };
        gsap.set([head, bridgeLine], { autoAlpha: 0 });
        const veil = { canvas: 1, dom: 1, bridge: 1 };
        const drawVeil = () => {
            rep.plate.style.setProperty('--pc', veil.canvas);
            rep.plate.style.setProperty('--pd', veil.dom);
            gsap.set(bridge, { autoAlpha: veil.bridge, y: (veil.bridge - 1) * 24 });
        };
        tl.fromTo(veil, { canvas: 1 }, { canvas: 0, duration: .3, ease: 'none', onUpdate: drawVeil, ...F }, .05)
            .fromTo(veil, { dom: 1 }, { dom: 0, duration: .45, ease: EXIT, onUpdate: drawVeil, ...F }, .2)
            .fromTo(rep.wrap, { autoAlpha: 1 }, { autoAlpha: 0, duration: .01, ...F }, .66)
            .fromTo(lay, { p: 0 }, { p: 1, duration: 2.6, ease: 'none', onUpdate: drawPaving, ...F }, .4)
            .fromTo([roadMat, edgeMat, lampMat], { opacity: 0 }, { opacity: (i) => [.14, 1, 1][i], duration: 1.2, ease: 'none', ...F }, .8)
            .fromTo(roll, { n: tests.passing }, { n: FIRST, duration: 1.5, ease: MOVE, onUpdate: () => { bridgeN.textContent = String(Math.round(roll.n)); }, ...F }, .7)
            .fromTo(bridgeLine, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: DUR.slow, ease: SPRING, ...F }, .7)
            .fromTo(head, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: DUR.slow, ease: SPRING, ...F }, .9)
            .add(director.to({ position: [0, 3.2, 14], target: [0, 0, -6], fov: 45 }, { duration: 2.2, ease: MOVE }), .5)
            .fromTo(veil, { bridge: 1 }, { bridge: 0, duration: .5, ease: EXIT, onUpdate: drawVeil, ...F }, 4)
            .fromTo(lay, { tone: 0 }, { tone: 1, duration: 1.4, ease: 'none', onUpdate: tintPaving, ...F }, 4);

        // 2020: the first checkpoint rises beside the road
        tl.addLabel('y2020', 4.1)
            .add(director.to(drive(2, -1, signFov), { duration: DUR.camera, ease: MOVE }), 'y2020')
            .add(travel(10 / ROAD_LEN, 1.2), 'y2020');
        add(arrive(c2020, 'y2020+=.5'));

        // 2020 to 2024: drive past 2020 (it slides behind us) toward the small moments
        tl.addLabel('moments', '+=.2')
            .add(director.to(drive(-8, 1, signFov), { duration: 1.6, ease: MOVE }), 'moments')
            .add(travel(22 / ROAD_LEN, 1.6), 'moments')
            .add(pop(cable, 1, .5), 'moments+=.3')
            .add(pop(sw, 1, .5), 'moments+=.4')
            .add(pop(broadcast, 1, .5), 'moments+=.9');
        add(arrive(cMoments, 'moments+=.5'));

        // 2024: Tech Lead, the biggest roadside sign so far
        tl.addLabel('y2024', '+=.2')
            .add(director.to(drive(-19, -1, signFov), { duration: 1.6, ease: MOVE }), 'y2024')
            .add(travel(34 / ROAD_LEN, 1.6), 'y2024')
            .add(director.shake(.05, .3), 'y2024+=1.1');
        add(arrive(c2024, 'y2024+=.6'));

        // Now: the camera slows and zooms in on "...and we're not done yet"
        tl.addLabel('present', '+=.2')
            .add(director.to(drive(-31, 1, signFov), { duration: 1.4, ease: MOVE }), 'present')
            .add(travel(46 / ROAD_LEN, 1.4), 'present');
        add(arrive(cNow, 'present+=.4'));
        tl.add(director.to(shot([isMobile ? 2.4 : 1.2, 1.9, isMobile ? -35.6 : -36.2], [cNow.g.position.x, 1.9, -40], isMobile ? 76 : 32), { duration: 1.1, ease: MOVE }), 'present+=1.3');

        // the highway: speed up, lane dashes rush past, the lens widens
        tl.addLabel('highway', '+=.15')
            .add(director.path([
                drive(-46, 0, 62),
                drive(-58, 0, 70),
            ], { duration: 1.6, ease: 'power2.in' }), 'highway')
            .add(travel(70 / ROAD_LEN, 1.6), 'highway')
            .fromTo(hw, { run: 0 }, { run: 60, duration: 2.6, ease: 'power2.in', immediateRender: false, onUpdate: drawDashes }, 'highway');
        add(arrive(cTedx, 'highway+=.6'));
        // ease off under the gantry so the sign is read, then pass beneath it
        tl.add(director.to(shot([0, 1.8, -63], [0, 3.3, -70], isMobile ? 62 : 52), { duration: .9, ease: MOVE }), 'highway+=1.6')
            .addLabel('gantry', 'highway+=2.6')
            .add(director.to(drive(-76, 0, 60), { duration: 1, ease: MOVE }), '+=.35')
            .add(travel(1, 1), '<')
            .fromTo(lay, { tone: 1 }, { tone: 1.38, duration: 1, ease: 'none', onUpdate: tintPaving, ...F }, '<');

        // The venue (item 67): the road becomes the aisle. Lights come up ahead, the band fades in (item 68), the camera
        // glides low between the audience, heads passing on both sides, then rises toward the stage.
        const setVol = () => { ctx.sound?.music?.setLevel(vol.v); np?.classList.toggle('is-playing', vol.v > .01); };
        const aisle = (z, y, tz, ty, fov) => shot([0, y, z], [0, ty, tz], fov);
        tl.addLabel('party')
            .fromTo(crowdG.scale, { y: .001 }, { y: 1, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'party')
            .fromTo(beamMat, { opacity: 0 }, { opacity: .5, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'party+=.2')
            .add(cans.map((c) => pop(c, .4, .5)), 'party+=.2')
            .fromTo(ledMat, { opacity: 0 }, { opacity: 1, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'party+=.3')
            .fromTo(vol, { v: 0 }, { v: .45, duration: 1.6, ease: 'none', immediateRender: false, onUpdate: setVol }, 'party')
            .add(director.path([
                aisle(-84, 1.35, -100, 1.5, 58),   // the road ends at the back row
                aisle(-91, .8, -101, 1.2, 64),   // low in the aisle, heads passing on both sides
                aisle(-96.5, .85, -103, 1.6, 62),
                aisle(-97.4, 2.9, -103, 2.9, 56),  // rise at the front row toward the stage
            ], { duration: 3, ease: 'sine.inOut' }), 'party')
            .fromTo(vol, { v: .45 }, { v: .8, duration: 1.2, ease: 'none', immediateRender: false, onUpdate: setVol }, 'party+=1.8')
            .add(cut(cam1), 'party+=3.1') // the switcher takes over: Cam 1 wide
            .fromTo(desk, { autoAlpha: 0, y: 24, scale: .94 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'party+=3.1')
            .add(cursor.signal((on) => { setLive(on); setProgram(on ? 1 : 0); if (on) ctx.sound?.play('record'); }), 'party+=3.2')
            // LIVE timecode: runs for the rest of the scene (scrubs both ways)
            .fromTo(tc, { f: 0 }, { f: fps * 94 + 17, duration: 5.4, ease: 'none', immediateRender: false, onUpdate: drawTimecode }, 'party+=3.2');

        // AV: the operator (cursor) cuts between three angles, then rides the faders
        tl.addLabel('switch', 'party+=3.4')
            .add(cursor.enter($('.s07-angle[data-angle="2"]'), { from: 'right' }), 'switch')
            .add(cursor.click({ onClick: (fwd) => setProgram(fwd ? 2 : 1) }))
            .add(cut(cam2))
            .add(cursor.moveTo($('.s07-angle[data-angle="3"]'), { duration: DUR.slow }), '+=.5')
            .add(cursor.click({ onClick: (fwd) => setProgram(fwd ? 3 : 2) }))
            .add(cut(cam3))
            .addLabel('faders', '+=.4')
            .add(cursor.moveTo({ el: knobs[0], at: [.5, .5] }, { duration: DUR.slow }), 'faders')
            .add(cursor.hover({ duration: DUR.fast }))
            .add(cursor.moveTo({ el: knobs[0].parentElement, at: [.5, .2] }, { duration: DUR.slow, bend: 0 }))
            .add(knobs.map((k, i) => gsap.fromTo(k, { bottom: knobFrom[i] }, { bottom: knobTo[i], duration: DUR.slow + i * .12, ease: SPRING, immediateRender: false })), '<')
            // riding the faders up swells the room (subtle; silent when muted)
            .fromTo(vol, { v: .8 }, { v: 1, duration: DUR.slow, ease: SPRING, immediateRender: false, onUpdate: setVol }, '<')
            .add(cursor.moveTo($('.s07-angle[data-angle="1"]'), { duration: DUR.slow }))
            .add(cursor.click({ onClick: (fwd) => setProgram(fwd ? 1 : 3) }))
            // camera rig orbits the stage on Cam 1
            .add(director.path([0, 1, 2, 3].map((k) => {
                const a = .35 + k * .5;
                return { position: [C[0] + Math.sin(a) * 15, 5, C[2] + Math.cos(a) * 15], target: C, fov: 46 };
            }), { duration: 1.4, ease: MOVE }))
            .add(cursor.exit({ to: 'right' }), '<')
            .add(director.to(cam1, { duration: DUR.camera, ease: MOVE }))
            .to({}, { duration: .4 }); // hold the finished frame

        const showEnd = () => {
            gsap.set(desk, { autoAlpha: 1, y: 0, scale: 1 });
            ledMat.opacity = 1;
            crowdG.scale.y = 1;
            signs.forEach((sg) => { sg.panel.scale.setScalar(1); sg.on.scale.setScalar(.7); sg.halo.scale.setScalar(1.4); });
            knobs.forEach((k, i) => gsap.set(k, { bottom: knobTo[i] }));
            setLive(true); setProgram(1);
            tc.f = fps * 94 + 17; drawTimecode();
        };

        // ---------- Item 70: the desk becomes the visitor's at the end of the part ----------
        // Faders: MIC = vocal stem, BAND = instrumental stem, VIDEO = how visible the venue is, STREAM = overall
        // output. Cam 1/2/3 cut the camera. Dragging the 3D view orbits the shot; ctrl+wheel / pinch zooms (a plain
        // wheel stays the part navigation). Everything returns to the authored end frame when the visitor scrubs back.
        const section = $('.s07-journey');
        const orbitEl = $('.s07-orbit');
        const hint = $('.s07-hint');
        const tracks = knobs.map((k) => k.parentElement);
        const base = knobTo.map((v) => parseFloat(v) / 100); // the authored end positions = "as recorded"
        const mix = base.slice();
        const cams = { 1: cam1, 2: cam2, 3: cam3 };
        const V3 = THREE.Vector3;
        const orbit = { t: new V3(), r: 20, th: 0, ph: 1, gTh: 0, gPh: 1, gR: 20, fov: 46 };
        const R_MIN = 6, R_MAX = 42, PH_MIN = .25, PH_MAX = 1.45; // never under the floor, never lost in the fog
        let interactive = false, left = false, hinted = false, venueA = 1, faded = null;

        const fromShot = (sh) => { // world-relative shot -> orbit state (scene-local)
            const p = new V3(sh.position[0] - ox, sh.position[1], sh.position[2]);
            orbit.t.set(sh.target[0] - ox, sh.target[1], sh.target[2]);
            const d = p.sub(orbit.t);
            orbit.r = orbit.gR = d.length();
            orbit.th = orbit.gTh = Math.atan2(d.x, d.z);
            orbit.ph = orbit.gPh = Math.acos(THREE.MathUtils.clamp(d.y / orbit.r, -1, 1));
            orbit.fov = sh.fov;
        };
        const applyOrbit = () => {
            const { t, r, th, ph } = orbit;
            const sp = Math.sin(ph);
            const y = Math.max(.4, t.y + r * Math.cos(ph));
            director.set({ position: [ox + t.x + r * sp * Math.sin(th), y, t.z + r * sp * Math.cos(th)], target: [ox + t.x, t.y, t.z], fov: orbit.fov });
        };

        // VIDEO: fade every material in the part; at 0 the venue is gone and only the page shows
        const setVenue = (a) => {
            venueA = a;
            if (!faded) {
                faded = new Map();
                scene.traverse((o) => { const ms = o.material ? [].concat(o.material) : []; ms.forEach((m) => { if (!faded.has(m)) faded.set(m, { o: m.opacity, t: m.transparent, d: m.depthWrite }); }); });
            }
            faded.forEach((b, m) => {
                const full = a >= .999;
                if (m.transparent !== (full ? b.t : true)) { m.transparent = full ? b.t : true; m.needsUpdate = true; }
                m.opacity = b.o * a; m.depthWrite = full ? b.d : false;
            });
            root.visible = a > .005;
        };
        const restoreVenue = () => { if (faded) { setVenue(1); faded = null; } root.visible = true; };

        const applyMix = () => {
            const rel = (i) => Math.min(1.5, mix[i] / base[i]);
            ctx.sound?.music?.setMix?.({ voice: rel(0), band: rel(1), out: rel(3) });
            setVenue(Math.min(1, mix[2] / base[2]));
        };
        const setFader = (i, v) => {
            mix[i] = THREE.MathUtils.clamp(v, 0, 1);
            knobs[i].style.bottom = `${(mix[i] * 100).toFixed(1)}%`;
            tracks[i].setAttribute('aria-valuenow', String(Math.round(mix[i] * 100)));
            tracks[i].setAttribute('aria-valuetext', `${Math.round(mix[i] * 100)} percent`);
            applyMix();
        };

        const pickCam = (n) => {
            if (!interactive || !cams[n]) return;
            setProgram(n);
            fromShot(cams[n]); applyOrbit(); // a hard cut, like the switcher's
            ctx.sound?.play('click');
        };
        angles.forEach((a) => a.addEventListener('click', (e) => { if (e.isTrusted) pickCam(Number(a.dataset.angle)); }));

        // fader drag + keyboard
        tracks.forEach((tr, i) => {
            const valueAt = (y) => { const r = tr.getBoundingClientRect(); return 1 - (y - r.top) / r.height; };
            tr.addEventListener('pointerdown', (e) => {
                if (!interactive) return;
                e.preventDefault();
                tr.setPointerCapture(e.pointerId); tr.classList.add('is-dragging');
                setFader(i, valueAt(e.clientY));
            });
            tr.addEventListener('pointermove', (e) => { if (tr.hasPointerCapture(e.pointerId)) setFader(i, valueAt(e.clientY)); });
            const end = (e) => { if (tr.hasPointerCapture?.(e.pointerId)) tr.releasePointerCapture(e.pointerId); tr.classList.remove('is-dragging'); };
            tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
            tr.addEventListener('keydown', (e) => {
                if (!interactive) return;
                const step = { ArrowUp: .05, ArrowRight: .05, ArrowDown: -.05, ArrowLeft: -.05, PageUp: .2, PageDown: -.2 }[e.key];
                if (step != null) setFader(i, mix[i] + step);
                else if (e.key === 'Home') setFader(i, 0);
                else if (e.key === 'End') setFader(i, 1);
                else return;
                e.preventDefault(); e.stopPropagation(); // arrows here move the fader, not the story
            });
        });

        // orbit: drag to look around, two-finger pinch / ctrl+wheel to zoom
        const ptrs = new Map();
        let pinch = 0;
        const hideHint = () => hint.classList.remove('is-on');
        orbitEl.addEventListener('pointerdown', (e) => {
            if (!interactive) return;
            orbitEl.setPointerCapture(e.pointerId);
            ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
            orbitEl.classList.add('is-dragging'); hideHint();
            if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
        });
        orbitEl.addEventListener('pointermove', (e) => {
            const prev = ptrs.get(e.pointerId);
            if (!prev || !interactive) return;
            const cur = { x: e.clientX, y: e.clientY };
            ptrs.set(e.pointerId, cur);
            if (ptrs.size >= 2) {
                const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
                if (pinch) orbit.gR = THREE.MathUtils.clamp(orbit.gR * pinch / d, R_MIN, R_MAX);
                pinch = d; return;
            }
            const k = 2.4 / Math.max(320, innerHeight);
            orbit.gTh -= (cur.x - prev.x) * k;
            orbit.gPh = THREE.MathUtils.clamp(orbit.gPh - (cur.y - prev.y) * k, PH_MIN, PH_MAX);
        });
        const release = (e) => {
            ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0;
            if (!ptrs.size) orbitEl.classList.remove('is-dragging');
        };
        orbitEl.addEventListener('pointerup', release); orbitEl.addEventListener('pointercancel', release);
        orbitEl.addEventListener('wheel', (e) => {
            if (!interactive || !e.ctrlKey) return; // plain wheel: the shell's part navigation
            e.preventDefault();
            orbit.gR = THREE.MathUtils.clamp(orbit.gR * Math.exp(e.deltaY * .004), R_MIN, R_MAX);
        }, { passive: false });

        const setInteractive = (on) => {
            if (on === interactive) return;
            interactive = on;
            section.classList.toggle('is-interactive', on);
            desk.toggleAttribute('data-visitor', on);
            orbitEl.toggleAttribute('data-visitor', on);
            [orbitEl, ...tracks].forEach((el) => el.toggleAttribute('data-own-gestures', on));
            [...angles, ...tracks].forEach((el) => { el.tabIndex = on ? 0 : -1; });
            if (on) {
                base.forEach((v, i) => setFader(i, v));
                const n = angles.findIndex((a) => a.classList.contains('is-program')) + 1 || 1;
                fromShot(cams[n] ?? cam1);
                if (!hinted) { hinted = true; hint.classList.add('is-on'); setTimeout(hideHint, 4200); }
            } else {
                ptrs.clear(); orbitEl.classList.remove('is-dragging'); hideHint();
                mix.splice(0, 4, ...base);
                ctx.sound?.music?.setMix?.({ voice: 1, band: 1, out: 1 });
                restoreVenue();
                director.set(cam1); // the authored end frame; the timeline takes over from here as it scrubs back
            }
        };
        const offOrbit = ctx.onFrame((dt) => {
            setInteractive(!left && tl.progress() >= 1 && ctx.root.classList.contains('is-current'));
            if (!interactive) return;
            const k = 1 - Math.exp(-dt * 10); // damped
            orbit.th += (orbit.gTh - orbit.th) * k;
            orbit.ph += (orbit.gPh - orbit.ph) * k;
            orbit.r += (orbit.gR - orbit.r) * k;
            applyOrbit();
        });

        return {
            timeline: tl,
            scrub: true,            // item 31: the visitor scrolls through 2020 to now
            scrubDistance: 3200,
            scrubOpen: 6.4,
            scrubStops: ['moments', 'y2024', 'present', 'highway', 'gantry', 'switch'],
            static() { showEnd(); gsap.set(rep.wrap, { autoAlpha: 0 }); },
            onEnter({ from }) {
                left = false;
                const r = from?.rectOf('.s06-count__n');
                if (r?.width) {
                    const b = section.getBoundingClientRect();
                    Object.assign(bridge.style, { left: `${r.left - b.left}px`, top: `${r.top - b.top}px` });
                }
                rep.build(from); ctx.sound?.music?.load();
            },
            onLeave() { left = true; setInteractive(false); ctx.sound?.music?.stop(); np?.classList.remove('is-playing'); },
            dispose() {
                ctx.sound?.music?.stop();
                rep.dispose();
                offFrame(); offTheme(); offOrbit();
                tl.kill();
                scene.remove(root);
                tiles.dispose(); lamps.dispose(); ports.dispose(); heads.dispose(); bodies.dispose(); dashes.dispose();
                disposables.forEach((d) => d.dispose());
            },
        };
    },
};
