// s07-journey: Journey, 2020 to now. Owned by the s07-journey scene agent (see docs/SCENE-CONTRACT.md).
// Storyboard beats: a road of light into the distance, the camera flies along it.
//   2020 joined the tech volunteer team (marker lights) -> 2020-24 small moments (network cabling,
//   first broadcasts) -> 2024 promoted to Tech Lead (bigger marker) -> present, the road keeps going,
//   "...and we're not done." -> the party: lights come up, 3D stage with truss lights, a 400-dot
//   instanced crowd, sweeping spotlights; Overall Organizer of a TEDx-style event, 400 attendees.
// AV ideas, all included: mixing console faders that move through the scene, OBS-style switcher cutting between
// three camera angles, LIVE timecode + red tally light, a camera rig orbiting the stage.
// End state: every milestone listed, desk live on Cam 1, stage lit. Static mode shows the same.
import './s07-journey.css';
import { SPRING, SPRING_POP, MOVE, EXIT, DUR } from '../shell/motion.js';
import { createReplica } from './s06-tests.replica.js';

const ROAD_START = 6;
const ROAD_LEN = 66;
const STAGE_Z = -50;
const CROWD = 400; // storyboard: "a crowd made of 400 small dots"

export default {
    id: 's07-journey',
    title: 'Journey: 2020 to now',
    continuesFrom: true, // Round 5 item 40: begins on Part 6's end frame, which tips down into the road
    speed: 1.8,                  // 22.8 timeline units -> about 12.7 s of real time
    camera: {
        home: { position: [0, 3.2, 14], target: [0, 0, -6], fov: 45 },
        handoff: 'push',
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile, quality } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];
        const disposables = [];
        const keep = (o) => { disposables.push(o); return o; };

        // Desktop text sits on the left, so the road runs slightly right of centre.
        const ox = isMobile ? 0 : 4;
        const root = new THREE.Group();
        root.position.x = ox;
        scene.add(root);

        // ---------- materials ----------
        const roadMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.machine, transparent: true, opacity: .14, depthWrite: false }));
        const edgeMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.machine }));
        const litMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.human }));
        const dimMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.muted }));
        const inkMat = keep(new THREE.MeshStandardMaterial({ color: theme.colors.ink, roughness: .6 }));
        const haloMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.human, transparent: true, opacity: .35, depthWrite: false }));
        const beamMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.human, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
        const crowdMat = keep(new THREE.MeshBasicMaterial({ color: theme.colors.ink2 }));

        // ---------- the road ----------
        const roadGeo = keep(new THREE.PlaneGeometry(2.6, ROAD_LEN).rotateX(-Math.PI / 2).translate(0, 0, -ROAD_LEN / 2));
        const road = new THREE.Mesh(roadGeo, roadMat);
        road.position.z = ROAD_START;
        root.add(road);
        const edgeGeo = keep(new THREE.PlaneGeometry(.05, ROAD_LEN).rotateX(-Math.PI / 2).translate(0, .005, -ROAD_LEN / 2));
        [-1.3, 1.3].forEach((x) => { const e = new THREE.Mesh(edgeGeo, edgeMat); e.position.set(x, 0, ROAD_START); root.add(e); });
        // the light that travels with you: a centre strip that grows as the scene plays
        const stripGeo = keep(new THREE.PlaneGeometry(.18, ROAD_LEN).rotateX(-Math.PI / 2).translate(0, .01, -ROAD_LEN / 2));
        const strip = new THREE.Mesh(stripGeo, litMat);
        strip.position.z = ROAD_START;
        strip.scale.z = .001;
        root.add(strip);

        // roadside lamps: one InstancedMesh
        const lampSpacing = quality === 'low' ? 4 : 2.5;
        const lampRows = Math.floor(ROAD_LEN / lampSpacing);
        const lampGeo = keep(new THREE.SphereGeometry(.07, 8, 6));
        const lamps = new THREE.InstancedMesh(lampGeo, dimMat, lampRows * 2);
        const m4 = new THREE.Matrix4();
        for (let i = 0; i < lampRows; i++) {
            [-1.6, 1.6].forEach((x, s) => { m4.makeTranslation(x, .12, ROAD_START - i * lampSpacing); lamps.setMatrixAt(i * 2 + s, m4); });
        }
        root.add(lamps);

        // ---------- milestone markers ----------
        const postGeo = keep(new THREE.CylinderGeometry(.03, .03, 1, 8).translate(0, .5, 0));
        const bulbGeo = keep(new THREE.SphereGeometry(.22, 20, 14));
        const haloGeo = keep(new THREE.RingGeometry(.35, .5, 40).rotateX(-Math.PI / 2));
        const makeMarker = (z, size, side) => {
            const g = new THREE.Group();
            g.position.set(side * 2.1, 0, z);
            const post = new THREE.Mesh(postGeo, inkMat); post.scale.y = 1.6 * size; g.add(post);
            const off = new THREE.Mesh(bulbGeo, dimMat); off.position.y = 1.6 * size + .2 * size; off.scale.setScalar(size * .6); g.add(off);
            const on = new THREE.Mesh(bulbGeo, litMat); on.position.copy(off.position); on.scale.setScalar(.001); g.add(on);
            const halo = new THREE.Mesh(haloGeo, haloMat); halo.position.y = .02; halo.scale.setScalar(.001); g.add(halo);
            root.add(g);
            return { g, on, halo, size };
        };
        const m2020 = makeMarker(-2, 1, -1);
        const m2024 = makeMarker(-30, 2, 1);

        // ---------- small moments along the way ----------
        // network cabling: a coiled cable (helix tube) next to a small switch box
        const helix = new THREE.Curve();
        helix.getPoint = (t, out = new THREE.Vector3()) => out.set(Math.cos(t * Math.PI * 10) * .45, t * .6, Math.sin(t * Math.PI * 10) * .45);
        const cableGeo = keep(new THREE.TubeGeometry(helix, quality === 'low' ? 120 : 240, .035, 6, false));
        const cable = new THREE.Mesh(cableGeo, litMat);
        cable.position.set(2.4, 0, -12);
        root.add(cable);
        const switchGeo = keep(new THREE.BoxGeometry(1.1, .22, .5));
        const sw = new THREE.Mesh(switchGeo, inkMat); sw.position.set(-2.4, .5, -13); root.add(sw);
        const portGeo = keep(new THREE.BoxGeometry(.08, .06, .02));
        const ports = new THREE.InstancedMesh(portGeo, litMat, 8);
        for (let i = 0; i < 8; i++) { m4.makeTranslation(-.42 + i * .12, 0, .26); ports.setMatrixAt(i, m4); }
        sw.add(ports);
        // first broadcasts: a camera on a tripod pointing at the road
        const broadcast = new THREE.Group();
        broadcast.position.set(-2.4, 0, -21);
        broadcast.rotation.y = .7;
        const bodyGeo = keep(new THREE.BoxGeometry(.7, .45, .4));
        const lensGeo = keep(new THREE.CylinderGeometry(.15, .17, .35, 16).rotateX(Math.PI / 2));
        const legGeo = keep(new THREE.CylinderGeometry(.02, .02, 1.3, 6).translate(0, -.65, 0));
        const camBody = new THREE.Mesh(bodyGeo, inkMat); camBody.position.y = 1.35; broadcast.add(camBody);
        const lens = new THREE.Mesh(lensGeo, inkMat); lens.position.set(0, 1.35, .37); broadcast.add(lens);
        const tally = new THREE.Mesh(bulbGeo, litMat); tally.scale.setScalar(.18); tally.position.set(.25, 1.62, .1); broadcast.add(tally);
        [0, 2.1, 4.2].forEach((a) => { const l = new THREE.Mesh(legGeo, inkMat); l.position.y = 1.15; l.rotation.set(Math.cos(a) * .35, 0, Math.sin(a) * .35); broadcast.add(l); });
        root.add(broadcast);
        const moments = [cable, sw, broadcast];
        moments.forEach((o) => o.scale.setScalar(.001));

        // ---------- the stage ----------
        const stageG = new THREE.Group();
        stageG.position.set(isMobile ? 0 : 1.5, 0, STAGE_Z);
        stageG.scale.setScalar(isMobile ? .7 : .85); // keep the stage and crowd clear of the text column
        root.add(stageG);
        const deckGeo = keep(new THREE.BoxGeometry(12, .6, 5));
        const deck = new THREE.Mesh(deckGeo, inkMat); deck.position.y = .3; stageG.add(deck);
        const trussV = keep(new THREE.BoxGeometry(.25, 6, .25));
        const trussH = keep(new THREE.BoxGeometry(12.5, .25, .25));
        [-6.1, 6.1].forEach((x) => { const t = new THREE.Mesh(trussV, inkMat); t.position.set(x, 3, -1.8); stageG.add(t); });
        const beam = new THREE.Mesh(trussH, inkMat); beam.position.set(0, 6, -1.8); stageG.add(beam);
        // truss lights + spotlight beams (open cones), swept by onFrame as idle motion
        const spotCount = isMobile ? 4 : 6;
        const coneGeo = keep(new THREE.ConeGeometry(1.4, 7, 24, 1, true).translate(0, -3.5, 0));
        const cans = [];
        const spots = [];
        for (let i = 0; i < spotCount; i++) {
            const x = -5 + (10 / (spotCount - 1)) * i;
            const pivot = new THREE.Group(); pivot.position.set(x, 5.8, -1.6); stageG.add(pivot);
            const can = new THREE.Mesh(bulbGeo, dimMat); can.scale.setScalar(.7); pivot.add(can);
            const canOn = new THREE.Mesh(bulbGeo, litMat); canOn.scale.setScalar(.001); pivot.add(canOn);
            const cone = new THREE.Mesh(coneGeo, beamMat); pivot.add(cone);
            pivot.rotation.x = .55;
            cans.push(canOn); spots.push({ pivot, phase: i * 1.3 });
        }
        // the crowd: 400 instanced dots in front of the stage
        const dotGeo = keep(new THREE.SphereGeometry(.13, 8, 6));
        const crowd = new THREE.InstancedMesh(dotGeo, crowdMat, CROWD);
        const seat = [];
        const cols = 25;
        for (let i = 0; i < CROWD; i++) {
            const c = i % cols, r = Math.floor(i / cols);
            const jx = (((i * 37) % 13) / 13 - .5) * .3, jz = (((i * 53) % 11) / 11 - .5) * .3;
            const x = -7 + (14 / (cols - 1)) * c + jx, z = 4 + r * .6 + jz;
            seat.push([x, z, ((i * 29) % 17) / 17 * Math.PI * 2]);
            m4.makeTranslation(x, .15, z); crowd.setMatrixAt(i, m4);
        }
        crowd.scale.y = .001;
        stageG.add(crowd);

        // ---------- idle motion (not story beats) ----------
        const offFrame = ctx.onFrame((dt, t) => {
            for (const s of spots) { s.pivot.rotation.z = Math.sin(t * .7 + s.phase) * .45; }
            if (crowd.scale.y > .5 && !ctx.reducedMotion) {
                for (let i = 0; i < CROWD; i++) {
                    const [x, z, p] = seat[i];
                    m4.makeTranslation(x, .15 + Math.max(0, Math.sin(t * 3 + p)) * .12, z);
                    crowd.setMatrixAt(i, m4);
                }
                crowd.instanceMatrix.needsUpdate = true;
            }
        });
        const offTheme = ctx.onTheme((th) => {
            roadMat.color.copy(th.colors.machine); edgeMat.color.copy(th.colors.machine);
            litMat.color.copy(th.colors.human); haloMat.color.copy(th.colors.human); beamMat.color.copy(th.colors.human);
            dimMat.color.copy(th.colors.muted); inkMat.color.copy(th.colors.ink); crowdMat.color.copy(th.colors.ink2);
        });

        // ---------- DOM ----------
        const stops = Object.fromEntries($$('.s07-stop').map((el) => [el.dataset.stop, el]));
        const desk = $('.s07-desk');
        const angles = $$('.s07-angle');
        const timecode = $('.s07-timecode');
        const knobs = $$('.s07-fader__knob');
        const knobFrom = ['8%', '5%', '12%', '6%'];
        const knobTo = ['78%', '62%', '70%', '85%'];

        const setProgram = (n) => { angles.forEach((a) => a.classList.toggle('is-program', Number(a.dataset.angle) === n)); };
        const setLive = (on) => desk.classList.toggle('is-live', on);
        const fps = 30;
        const tc = { f: 0 };
        const pad = (v) => String(v).padStart(2, '0');
        const drawTimecode = () => {
            const f = Math.round(tc.f);
            timecode.textContent = `${pad(Math.floor(f / (fps * 3600)))}:${pad(Math.floor(f / (fps * 60)) % 60)}:${pad(Math.floor(f / fps) % 60)}:${pad(f % fps)}`;
        };

        // initial state; the timeline's end restores everything
        const hidden = [stops['2020'], stops.moments, stops['2024'], stops.present, stops.party];
        gsap.set(hidden, { autoAlpha: 0, y: 16, scale: .96, transformOrigin: '0% 100%' });
        gsap.set(desk, { autoAlpha: 0, y: 24, scale: .94, transformOrigin: '50% 100%' });
        knobs.forEach((k, i) => gsap.set(k, { bottom: knobFrom[i] }));
        setProgram(0);

        const reveal = (el) => gsap.fromTo(el, { autoAlpha: 0, y: 16, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, transformOrigin: '0% 100%', duration: DUR.slow, ease: SPRING, immediateRender: false });
        const pop = (o, s, d = DUR.slow) => gsap.fromTo(o.scale, { x: .001, y: .001, z: .001 }, { x: s, y: s, z: s, duration: d, ease: SPRING_POP, immediateRender: false });
        const travel = (to, d) => gsap.to(strip.scale, { z: to, duration: d, ease: 'none', immediateRender: false });
        const cut = (shot) => director.to(shot, { duration: .02, ease: 'none' });

        const C = [0, 1.5, STAGE_Z].map((v, i) => (i === 0 ? v + ox : v)); // stage centre (scene-local)
        const shot = (p, t, fov = 45) => ({ position: [p[0] + ox, p[1], p[2]], target: [t[0] + ox, t[1], t[2]], fov });
        const cam1 = shot([0, 5.5, -28], [0, 2, STAGE_Z], 46);
        const cam2 = shot([1.2, 2.6, -40], [0, 2.4, STAGE_Z - 1], 38);
        const cam3 = shot([7, 1.4, -38], [-1, .6, -45], 44);

        const tl = gsap.timeline();

        // 2020: you join the volunteer team; a marker lights up
        tl.addLabel('y2020')
            .add(director.to(shot([1.2, 2, 5], [-1.5, 1.2, -4], 42), { duration: DUR.camera, ease: MOVE }), 'y2020')
            .add(travel(8 / ROAD_LEN, 1.2), 'y2020')
            .add(pop(m2020.on, .6), 'y2020+=.6')
            .add(pop(m2020.halo, 1.4), 'y2020+=.7')
            .add(reveal(stops['2020']), 'y2020+=.6');

        // 2020 to 2024: fly past the small moments
        tl.addLabel('moments')
            .add(director.path([
                shot([0, 1.6, -5], [1.5, .6, -12], 48),
                shot([.4, 1.7, -14], [-2, 1, -21], 48),
            ], { duration: 1.8, ease: MOVE }), 'moments')
            .add(travel(26 / ROAD_LEN, 2.2), 'moments')
            .add(pop(cable, 1, .5), 'moments+=.4')
            .add(pop(sw, 1, .5), 'moments+=.5')
            .add(pop(broadcast, 1, .5), 'moments+=1.2')
            .add(reveal(stops.moments), 'moments+=.4');

        // 2024: Tech Lead, a bigger marker
        tl.addLabel('y2024')
            .add(director.to(shot([-1.5, 3.2, -20], [2, 3, -30], 44), { duration: DUR.camera, ease: MOVE }), 'y2024')
            .add(travel(36 / ROAD_LEN, 1.2), 'y2024')
            .add(pop(m2024.on, .6), 'y2024+=.7')
            .add(pop(m2024.halo, 1.6), 'y2024+=.8')
            .add(reveal(stops['2024']), 'y2024+=.7')
            .add(director.shake(.06, .3), 'y2024+=.8');

        // Present: the road keeps going
        tl.addLabel('present')
            .add(director.to(shot([0, 2.2, -27], [0, .4, -64], 50), { duration: DUR.camera, ease: MOVE }), 'present')
            .add(travel(1, 1.4), 'present')
            .add(reveal(stops.present), 'present+=.5');

        // The party: the lights come up
        tl.addLabel('party')
            .add(director.to(cam1, { duration: DUR.camera, ease: MOVE }), 'party')
            .fromTo(crowd.scale, { y: .001 }, { y: 1, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'party+=.4')
            .fromTo(beamMat, { opacity: 0 }, { opacity: .16, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'party+=.7')
            .add(cans.map((c) => pop(c, .7, .5)), 'party+=.7')
            .add(reveal(stops.party), 'party+=.8')
            .fromTo(desk, { autoAlpha: 0, y: 24, scale: .94 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'party+=.9')
            .add(cursor.signal((on) => { setLive(on); setProgram(on ? 1 : 0); if (on) ctx.sound?.play('record'); }), 'party+=1.2')
            // LIVE timecode: runs for the rest of the scene (scrubs both ways)
            .fromTo(tc, { f: 0 }, { f: fps * 94 + 17, duration: 5.4, ease: 'none', immediateRender: false, onUpdate: drawTimecode }, 'party+=1.2');

        // AV: the operator (cursor) cuts between three angles, then rides the faders
        tl.addLabel('switch', 'party+=1.4')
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

        // Beat 0 (Round 5 item 40): Part 6's end frame (the wall of 500 passing tests) is on screen at progress 0.
        // It tips back on its bottom edge and lies down, becoming the road this part travels along.
        const rep = createReplica(ctx, 's07-replica');
        const MORPH = 1.3;
        tl.shiftChildren(MORPH, true);
        tl.fromTo(rep.plate, { rotationX: 0, yPercent: 0, scale: 1, transformOrigin: '50% 100%' },
            { rotationX: 76, yPercent: 14, scale: .92, duration: MORPH, ease: MOVE, immediateRender: false }, 0)
            .fromTo(rep.wrap, { autoAlpha: 1 }, { autoAlpha: 0, duration: .45, ease: EXIT, immediateRender: false }, MORPH - .45);

        const showEnd = () => {
            gsap.set([...hidden, desk], { autoAlpha: 1, y: 0, scale: 1 });
            knobs.forEach((k, i) => gsap.set(k, { bottom: knobTo[i] }));
            setLive(true); setProgram(1);
            tc.f = fps * 94 + 17; drawTimecode();
        };

        return {
            timeline: tl,
            scrub: true,            // item 31: the visitor scrolls through 2020 to now
            scrubDistance: 3200,
            static() { showEnd(); gsap.set(rep.wrap, { autoAlpha: 0 }); },
            onEnter({ from }) { rep.build(from); },
            dispose() {
                rep.dispose();
                offFrame(); offTheme();
                tl.kill();
                scene.remove(root);
                lamps.dispose(); ports.dispose(); crowd.dispose();
                disposables.forEach((d) => d.dispose());
            },
        };
    },
};
