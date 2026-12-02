// s06-tests: Proof B: 500 tests. Owned by the s06-tests scene agent (see docs/SCENE-CONTRACT.md).
// Beats (storyboard): fake boot "System loading..." -> red Critical error + camera shake -> cursor clicks
// Debug, progress restarts -> second Critical error -> camera pulls back to a 3D wall of 500 tiles
// (one InstancedMesh) -> a scan line sweeps, failing tiles flash red then turn green one by one while the
// counter climbs to 500 of 500 passing -> copy lands, end line. End state: copy + counter at 500 (static too).
import './s06-tests.css';
import { createReplica } from './s06-tests.replica.js';

const COLS = 25;
const ROWS = 20;
const N = COLS * ROWS; // 500
const STEP = .5;       // tile pitch in world units
const SCAN_END = .55;  // share of the sweep progress spent scanning; the rest fixes failing tiles

export default {
    id: 's06-tests',
    title: 'Proof B: 500 tests',
    continuesFrom: true, // Round 5 item 40: begins on Part 5's end frame, which sinks into the test machine
    camera: {
        home: { position: [0, 0, 16], target: [0, 0, 0], fov: 40 },
        handoff: 'zoomOut',
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile } = ctx;
        const $ = (s) => stage.querySelector(s);
        const F = { immediateRender: false };

        // ---------- 3D: the wall of 500 tiles ----------
        const wall = new THREE.Group();
        wall.position.set(isMobile ? 0 : 3.6, isMobile ? 2.6 : 0, 0);
        wall.scale.setScalar(isMobile ? .5 : .78);
        scene.add(wall);

        const tileGeo = new THREE.BoxGeometry(STEP * .82, STEP * .82, .12);
        const tileMat = new THREE.MeshStandardMaterial({ roughness: .55, metalness: 0 });
        const tiles = new THREE.InstancedMesh(tileGeo, tileMat, N);
        const w = (COLS - 1) * STEP;
        const h = (ROWS - 1) * STEP;
        const m4 = new THREE.Matrix4();
        const colOf = new Float32Array(N);
        for (let i = 0; i < N; i++) {
            const c = i % COLS, r = Math.floor(i / COLS);
            colOf[i] = c / (COLS - 1);
            m4.makeTranslation(c * STEP - w / 2, h / 2 - r * STEP, 0);
            tiles.setMatrixAt(i, m4);
        }
        // Deterministic "failing" set (~14%) and the order they get fixed in.
        const failing = [];
        for (let i = 0; i < N; i++) if (((i * 2654435761) >>> 0) % 100 < 14) failing.push(i);
        const fixAt = new Float32Array(N).fill(-1);
        failing.forEach((idx, k) => { fixAt[idx] = SCAN_END + .05 + (.4 * k) / failing.length; });
        wall.add(tiles);

        // Scan line: a thin bright bar that sweeps across the wall.
        const scanGeo = new THREE.PlaneGeometry(.06, h + STEP * 2);
        const scanMat = new THREE.MeshBasicMaterial({ color: theme.colors.human, transparent: true, opacity: 0, depthWrite: false });
        const scan = new THREE.Mesh(scanGeo, scanMat);
        scan.position.z = .2;
        wall.add(scan);

        // Colours, recomputed whenever the sweep progress (or theme) changes. Pure function of progress -> reversible.
        const cols = { idle: new THREE.Color(), bad: new THREE.Color(), good: new THREE.Color(), flash: new THREE.Color() };
        const tmp = new THREE.Color();
        const setColors = (t) => {
            cols.idle.copy(t.colors.surface2).lerp(t.colors.muted, .25);
            cols.bad.copy(t.colors.bad);
            cols.good.copy(t.colors.good);
            cols.flash.copy(t.colors.bad).lerp(new THREE.Color(1, 1, 1), .35);
            scanMat.color.copy(t.colors.human);
        };
        setColors(theme);

        const countEl = $('.s06-count__n');
        const meterFill = $('.s06-meter__fill');
        const sweep = { p: 0 };
        let lastPassing = -1;
        const paint = () => {
            const p = sweep.p;
            const s = Math.min(p / SCAN_END, 1);
            let passing = 0;
            for (let i = 0; i < N; i++) {
                if (s < colOf[i] || p === 0) { tiles.setColorAt(i, cols.idle); continue; }
                if (fixAt[i] < 0 || p >= fixAt[i]) { tiles.setColorAt(i, cols.good); passing++; continue; }
                // failing: flash right after the scan passes, then hold red until fixed
                const since = (s - colOf[i]) * SCAN_END;
                tmp.copy(cols.flash).lerp(cols.bad, Math.min(since / .04, 1));
                tiles.setColorAt(i, since < .04 ? tmp : cols.bad);
            }
            tiles.instanceColor.needsUpdate = true;
            scan.position.x = s * w - w / 2;
            scanMat.opacity = p > 0 && s < 1 ? .9 : 0;
            if (passing !== lastPassing) {
                lastPassing = passing;
                countEl.textContent = String(passing);
                meterFill.style.transform = `scaleX(${passing / N})`;
            }
        };
        paint();
        const offTheme = ctx.onTheme((t) => { setColors(t); paint(); });

        // gentle idle drift of the wall (not a story beat)
        const offFrame = ctx.onFrame((dt, t) => {
            wall.rotation.y = Math.sin(t * .25) * .06 - (isMobile ? 0 : .12);
            wall.rotation.x = Math.sin(t * .2) * .03;
        });

        // ---------- DOM ----------
        const boot = $('.s06-boot');
        const fill = $('.s06-boot__fill');
        const pct = $('.s06-boot__pct');
        const label = $('.s06-boot__label');
        const err1 = $('.s06-err--1');
        const err2 = $('.s06-err--2');
        const btn = $('.s06-err__btn');
        const copy = $('.s06-copy');
        const heading = [$('.scene-index'), $('.scene-title')];
        const count = $('.s06-count');
        const meter = $('.s06-meter');
        const line = $('.s06-line');
        const end = $('.s06-end');

        const load = { v: 0 };
        const showPct = () => { pct.textContent = String(Math.round(load.v)); fill.style.transform = `scaleX(${load.v / 100})`; };
        const loadTo = (from, to, duration) => gsap.fromTo(load, { v: from }, { v: to, duration, ease: 'power1.inOut', onUpdate: showPct, ...F });

        // Pre-roll state (progress 0).
        gsap.set(boot, { autoAlpha: 1 });
        gsap.set([err1, err2], { autoAlpha: 0 });
        gsap.set([...heading, count, meter, line, end], { autoAlpha: 0 });
        gsap.set(wall.scale, { x: .001, y: .001, z: .001 });
        showPct();

        const close = { position: [isMobile ? 0 : 3.6, isMobile ? 2.6 : 0, 5], target: [isMobile ? 0 : 3.6, isMobile ? 2.6 : 0, 0], fov: 40 };
        const ws = isMobile ? .5 : .78;
        const tl = gsap.timeline();
        const rep = createReplica(ctx, 's06-replica');

        // Beat 1: boot screen loads, then a red Critical error takes over; camera shakes.
        tl.add(director.to(close, { duration: .3, ease: 'power3.inOut' }))
            .add(loadTo(0, 64, 1.1), '<')
            .add('err1')
            .fromTo(err1, { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: .35, ease: 'expo.out', ...F }, 'err1')
            .add(director.shake(.35, .5), 'err1');

        // Beat 2: cursor clicks Debug, progress restarts, a second critical error appears.
        // Cursor lives on the shell's top layer (#cursorLayer), so it lands ON the Debug button above the card.
        tl.add(cursor.enter(err1, { from: 'right' }), 'err1+=.3')
            .add(cursor.hover(btn, { duration: .25, hold: .15, move: .7 }))
            .add(cursor.click())
            .fromTo(err1, { autoAlpha: 1 }, { autoAlpha: 0, duration: .2, ease: 'power2.in', ...F })
            .add(cursor.exit({ to: 'bottom' }), '<')
            .add(loadTo(0, 81, 1), '<')
            .add('err2')
            .fromTo(err2, { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: .35, ease: 'expo.out', ...F }, 'err2')
            .add(director.shake(.5, .6), 'err2')
            .to({}, { duration: .35 });

        // Beat 3: camera pulls back to reveal the wall of 500 tiles.
        tl.add('reveal')
            .fromTo(boot, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .96, duration: .55, ease: 'power2.in', ...F }, 'reveal')
            .fromTo(wall.scale, { x: .001, y: .001, z: .001 }, { x: ws, y: ws, z: ws, duration: .6, ease: 'expo.out', ...F }, 'reveal+=.1')
            .add(director.to({ position: [0, 0, 16], target: [0, 0, 0], fov: 40 }, { duration: 1.4, ease: 'power3.inOut' }), 'reveal+=.1')
            .fromTo(heading, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .9, stagger: .08, ease: 'expo.out', ...F }, 'reveal+=.6')
            .fromTo([count, meter], { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ...F }, 'reveal+=.8');

        // Beat 4: scan line sweeps; failing tiles flash red, then turn green one by one; counter climbs to 500.
        tl.fromTo(sweep, { p: 0 }, { p: 1, duration: 3, ease: 'none', onUpdate: paint, ...F }, 'reveal+=1.2');

        // Beat 0 (Round 5 item 40): Part 5's end frame is on screen at progress 0. It shrinks into the test rig:
        // pushed back and turned in 3D as the boot screen rises in front of it, so the report is "run through tests".
        const MORPH = 1.1;
        tl.shiftChildren(MORPH, true);
        tl.fromTo(rep.plate, { scale: 1, rotationY: 0, rotationX: 0, z: 0, borderRadius: 0 },
            { scale: .34, rotationY: -22, rotationX: 8, z: -260, borderRadius: 12, duration: MORPH, ease: 'power2.inOut', ...F }, 0)
            .fromTo(rep.wrap, { autoAlpha: 1 }, { autoAlpha: 0, duration: .45, ease: 'power2.inOut', ...F }, MORPH - .4)
            .fromTo(boot, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: .6, ease: 'power2.inOut', ...F }, MORPH - .5);

        // Beat 5: text lands, then the end line.
        tl.fromTo(line, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'expo.out', ...F }, '>-.2')
            .fromTo(end, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'expo.out', ...F }, '>+.2')
            .to({}, { duration: .5 });

        return {
            timeline: tl,
            onEnter({ from }) { rep.build(from); },
            static() {
                gsap.set(rep.wrap, { autoAlpha: 0 });
                gsap.set([...heading, count, meter, line, end, copy], { clearProps: 'all' });
                countEl.textContent = String(N);
                meterFill.style.transform = 'scaleX(1)';
            },
            dispose() {
                offFrame(); offTheme(); rep.dispose();
                wall.remove(tiles, scan);
                scene.remove(wall);
                tiles.dispose(); tileGeo.dispose(); tileMat.dispose(); scanGeo.dispose(); scanMat.dispose();
            },
        };
    },
};
