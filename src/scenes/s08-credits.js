// s08-credits: Where I have worked. Owned by the s08-credits scene agent (see docs/SCENE-CONTRACT.md).
// Beats (storyboard): black-to-cream fade -> roles roll up like film end credits (role in large serif,
// organization in italics, dates small) -> the roll slows to a stop on each entry so it stays readable ->
// settles into the full list. Two film strips of frames run up the sides in 3D, tied to the roll.
// End state: the complete list, all entries at full opacity (what static mode / Next mid-scene shows).
import './s08-credits.css';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR } from '../shell/motion.js';
import { createReplica } from './s06-tests.replica.js';

export default {
    id: 's08-credits',
    title: 'Where I have worked',
    continuesFrom: true, // Round 5 item 40: begins on Part 7's end frame, which becomes a film frame and rolls up
    camera: {
        home: { position: [0, 0, 16], target: [0, 0, 0], fov: 40 },
        handoff: 'cut', // a hard cut to black suits end credits
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile, isStatic, quality } = ctx;
        const $ = (s) => stage.querySelector(s);
        const curtain = $('.s08-credits__curtain');
        const win = $('.s08-credits__window');
        const roll = $('.s08-credits__roll');
        const entries = [...stage.querySelectorAll('.s08-credits__entry')];
        const head = $('.s08-credits__head');
        const fin = $('.s08-credits__fin');

        // ---------- 3D: two film strips (one InstancedMesh of frames) + sprocket holes ----------
        const frames = quality === 'low' ? 10 : 16;
        const perStrip = frames / 2;
        const gap = 2.6;
        const span = perStrip * gap;
        const frameGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(2, 1.5));
        const frameMat = new THREE.LineBasicMaterial({ color: theme.colors.machine, transparent: true, opacity: .35 });
        const strips = [];
        const xs = isMobile ? [-3.75, 3.75] : [-9, 9];
        for (let s = 0; s < 2; s++) {
            const g = new THREE.Group();
            g.position.set(xs[s], 0, -3);
            g.rotation.y = s ? -.35 : .35;
            for (let i = 0; i < perStrip; i++) {
                const seg = new THREE.LineSegments(frameGeo, frameMat);
                seg.userData.base = i * gap;
                g.add(seg);
            }
            scene.add(g);
            strips.push(g);
        }
        const holeGeo = new THREE.PlaneGeometry(.18, .18);
        const holeMat = new THREE.MeshBasicMaterial({ color: theme.colors.human, transparent: true, opacity: .45 });
        const holesPer = perStrip * 3;
        const holes = new THREE.InstancedMesh(holeGeo, holeMat, holesPer * 4);
        scene.add(holes);
        const m4 = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        const v = new THREE.Vector3();
        const one = new THREE.Vector3(1, 1, 1);
        const wrap = (y) => ((((y + span / 2) % span) + span) % span) - span / 2;

        const film = { p: 0 };
        const placeFilm = () => {
            const shift = film.p * span * 1.5;
            strips.forEach((g, s) => {
                g.children.forEach((seg) => { seg.position.y = wrap(seg.userData.base + shift * (s ? 1 : .85)); });
                q.setFromEuler(g.rotation);
                let k = s * holesPer * 2;
                for (let i = 0; i < holesPer; i++) {
                    const y = wrap(i * (gap / 3) + shift * (s ? 1 : .85));
                    for (const side of [-1.25, 1.25]) {
                        v.set(side, y, 0).applyQuaternion(q).add(g.position);
                        m4.compose(v, q, one);
                        holes.setMatrixAt(k++, m4);
                    }
                }
            });
            holes.instanceMatrix.needsUpdate = true;
        };
        placeFilm();

        const offTheme = ctx.onTheme((t) => { frameMat.color.copy(t.colors.machine); holeMat.color.copy(t.colors.human); });

        // ---------- Roll geometry (recomputed on resize via tl.invalidate) ----------
        const H = () => win.clientHeight;
        const R = () => roll.offsetHeight;
        const centerOf = (el) => el.offsetTop + el.offsetHeight / 2 - R() / 2; // relative to roll centre
        const startY = () => H() / 2 + R() / 2 + 20; // just below the window
        const fit = () => Math.min(1, (H() - 8) / Math.max(1, R()));

        // ---------- Timeline ----------
        const tl = gsap.timeline({ defaults: { immediateRender: false } });
        if (!isStatic) {
            gsap.set(roll, { y: startY() });
            gsap.set(head, { autoAlpha: 0 });
            gsap.set(fin, { autoAlpha: 0 });
        }

        gsap.set(curtain, { autoAlpha: 0 });
        tl.fromTo(head, { autoAlpha: 0, y: 16, scale: .96, transformOrigin: '50% 100%' }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING }, .5)
            .fromTo(film, { p: 0 }, { p: 1, duration: 1, ease: 'none', onUpdate: placeFilm }, 0)
            .add(director.to({ position: [0, 0, 13], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), 0);

        // Entries start dim; each brightens as the roll slows on it, then dims as it passes.
        tl.fromTo(entries, { opacity: .18 }, { opacity: .18, duration: .01 }, 1);

        // Item 83: the narrator drags the roll like a person would. Rest in the middle (not pressed), press,
        // pull up while holding (the roll follows the cursor 1:1), release; glide back to the middle, repeat.
        // `grip` reads the live roll offset each frame, so the cursor travels exactly with the content.
        const anchorY = () => { const r = win.getBoundingClientRect(); return r.top + r.height * .62; };
        const mid = { x: .5, get y() { return anchorY() / innerHeight; } };
        const gripFor = (fromFn) => ({ x: .5, get y() { return (anchorY() + (gsap.getProperty(roll, 'y') - fromFn())) / innerHeight; } });

        let prev = startY;
        entries.forEach((el, i) => {
            const target = () => -centerOf(el);
            const from = prev;
            const at = `s${i}`;
            tl.addLabel(at);
            if (i === 0) {
                // The credits rise on their own; the narrator then drops in and settles in the middle.
                tl.fromTo(roll, { y: from }, { y: target, duration: 1, ease: SPRING }, at)
                    .fromTo(el, { opacity: .18 }, { opacity: 1, duration: DUR.base, ease: SPRING }, `${at}+=.35`)
                    .add(cursor.enter(mid, { from: 'right', duration: .7 }), `${at}+=.9`);
            } else {
                // Back to the middle (released), then press and pull the roll up by exactly one entry.
                const grab = .45 + .15; // glide + press dip
                const pull = .8;
                tl.add(cursor.moveTo(mid, { duration: .45 }), at)
                    .add(cursor.drag(gripFor(from), { duration: pull, ease: 'none' }), `${at}+=.45`)
                    .fromTo(roll, { y: from }, { y: target, duration: pull, ease: 'power2.inOut' }, `${at}+=${grab}`)
                    .fromTo(entries[i - 1], { opacity: 1 }, { opacity: .3, duration: DUR.fast, ease: EXIT }, `${at}+=${grab}`)
                    .fromTo(el, { opacity: .18 }, { opacity: 1, duration: DUR.base, ease: SPRING }, `${at}+=${grab + .35}`);
            }
            tl.to({}, { duration: .7 }); // hold: the roll rests on this entry
            prev = target;
        });

        // The film strips keep running through the roll.
        tl.fromTo(film, { p: 1 }, { p: 3, duration: tl.duration() - 1, ease: 'none', onUpdate: placeFilm }, 1);

        // Settle: the whole list, every entry readable, scaled to fit small screens.
        tl.addLabel('settle')
            .add(cursor.exit({ to: 'right', duration: .6 }), 'settle')
            .fromTo(roll, { y: prev, scale: 1 }, { y: 0, scale: fit, duration: DUR.camera, ease: MOVE }, 'settle')
            .fromTo(entries, { opacity: (i) => (i === entries.length - 1 ? 1 : .3) }, { opacity: 1, duration: DUR.slow, ease: SPRING }, 'settle+=.3')
            .fromTo(fin, { autoAlpha: 0, y: 12, scale: .94, transformOrigin: '50% 0%' }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING_POP }, 'settle+=.8')
            .add(director.to({ position: [0, 0, 16], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), 'settle');

        // Beat 0 (Round 5 item 40): Part 7's end frame (the lit stage) is on screen at progress 0. It shrinks into
        // a single film frame and rolls up and away over the dark curtain, and the credits begin.
        const rep = createReplica(ctx, 's08-replica');
        const MORPH = .45;
        tl.shiftChildren(MORPH, true);
        tl.fromTo(rep.plate, { scale: 1, yPercent: 0, borderRadius: 0 }, { scale: .4, yPercent: -6, borderRadius: 18, duration: .7, ease: MOVE }, 0)
            .fromTo(rep.plate, { yPercent: -6 }, { yPercent: -125, duration: 1.1, ease: 'power1.in' }, .7)
            .fromTo(rep.wrap, { autoAlpha: 1 }, { autoAlpha: 0, duration: .01 }, 1.81);

        // Layout-dependent values (roll offsets) must be re-measured when the viewport changes.
        let rt = 0, settled = false;
        const fitRoll = () => { if (!isStatic) gsap.set(roll, { y: 0, scale: fit() }); };
        const onResize = () => {
            clearTimeout(rt);
            rt = setTimeout(() => { if (settled) { fitRoll(); return; } const p = tl.progress(); tl.invalidate(); tl.progress(p); }, 150);
        };
        window.addEventListener('resize', onResize);

        const clearInline = () => gsap.set([curtain, roll, head, fin, ...entries], { clearProps: 'all' });

        return {
            timeline: tl,
            onEnter({ from }) { rep.build(from); if (settled) fitRoll(); },
            static() {
                gsap.set(rep.wrap, { autoAlpha: 0 });
                // Plain flow: nothing clipped, nothing scaled, film black gone.
                clearInline();
                settled = true;
                fitRoll();
                document.fonts?.ready.then(() => { if (settled) fitRoll(); });
            },
            dispose() {
                window.removeEventListener('resize', onResize);
                rep.dispose();
                clearTimeout(rt);
                offTheme();
                strips.forEach((g) => scene.remove(g));
                scene.remove(holes);
                frameGeo.dispose(); frameMat.dispose();
                holeGeo.dispose(); holeMat.dispose(); holes.dispose();
                clearInline();
            },
        };
    },
};
