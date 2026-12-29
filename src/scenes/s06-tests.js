// s06-tests: Proof B: 500 tests. Owned by the s06-tests scene agent (see docs/SCENE-CONTRACT.md).
// Round 13 item 75: slides in from Part 5; the console is an install wizard over a source-code background.
// Beats (Round 6 items 44/45): a build console climbs 0 -> 100%; errors land at 30, 50, 65% and then ever
// closer together near the end; each red FAIL row is fixed (cursor clicks the first ones; the row turns green
// with a short fix label) before progress resumes -> camera pulls back to a 3D wall of 500 tiles (one
// InstancedMesh) that starts red and flips to green as fixes land while the counter climbs to 500 of 500.
// End state: copy + counter at 500 (static too).
import './s06-tests.css';
import { createReplica } from './s06-tests.replica.js';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER } from '../shell/motion.js';
import { statusBar } from '../shell/ios.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Item 95 (mobile only): the code background is a mobile code editor app; the wizard is an iOS progress sheet.
const IDE_TOP = `<div class="s06-app__status">${statusBar('9:41')}</div>
<div class="s06-app__nav"><span class="s06-app__back"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8"/></svg>Files</span>
<span class="s06-app__title">E-Skwela</span>
<span class="s06-app__run"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg></span></div>`;

const COLS = 25;
const ROWS = 20;
const N = COLS * ROWS; // 500
const STEP = .5;       // tile pitch in world units

export function wallPlace(ctx) {
    const phone = ctx.device === 'mobile';
    const visH = 2 * 16 * Math.tan((40 / 2) * Math.PI / 180);
    const visW = visH * (innerWidth / Math.max(1, innerHeight));
    return {
        x: ctx.isMobile ? 0 : 3.6,
        y: phone ? visH * .235 : (ctx.isMobile ? 2.6 : 0),
        s: phone ? Math.min(.36, (visW * .78) / (COLS * STEP)) : (ctx.isMobile ? .5 : .78),
    };
}
export const WALL = { COLS, ROWS, N, STEP, YAW: -.3 };
export const tileGeometry = () => new RoundedBoxGeometry(STEP * .84, STEP * .84, .16, 2, .045);
export const tileTone = (colors, i, out) => {
    const c = (i % COLS) / (COLS - 1), r = Math.floor(i / COLS) / (ROWS - 1);
    const t = .65 * c + .35 * (1 - r);
    const night = colors.bg.r + colors.bg.g + colors.bg.b < .5;
    return out.setHSL(.618 - .012 * t, .78, (night ? .36 : .27) + .36 * t);
};

export default {
    id: 's06-tests',
    title: 'Receipt 2: 500 tests',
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
        // Item 93 (mobile device): fit the wall inside the band between the top toggles and the copy, portrait-wide.
        const phone = ctx.device === 'mobile';
        const { x: wallX, y: wallY, s: wallS } = wallPlace(ctx);
        wall.position.set(wallX, wallY, 0);
        wall.scale.setScalar(wallS);
        scene.add(wall);

        const tileGeo = tileGeometry();
        const tileMat = new THREE.MeshStandardMaterial({ roughness: .38, metalness: .05 });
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
        // Every tile starts failing (red); a deterministic shuffled order decides when each flips to green,
        // slow at first, then faster, then settling (ease-in-out over the order).
        const fixAt = new Float32Array(N);
        // Truly scattered order (user item 55): seeded Fisher-Yates shuffle (mulberry32), same every play so scrubbing is stable.
        let seed = 0x5eed1234;
        const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        const order = Array.from({ length: N }, (_, i) => i);
        for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        order.forEach((idx, k) => { const u = k / (N - 1); fixAt[idx] = .02 + .93 * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)); });
        wall.add(tiles);

        // Colours: a pure function of sweep progress, so scrubbing back is exact.
        const cols = { bad: new THREE.Color(), good: Array.from({ length: N }, () => new THREE.Color()) };
        const tmp = new THREE.Color();
        const setColors = (t) => {
            cols.bad.copy(t.colors.bad);
            cols.good.forEach((c, i) => tileTone(t.colors, i, c));
        };
        setColors(theme);

        const countEl = $('.s06-count__n');
        const meterFill = $('.s06-meter__fill');
        const sweep = { p: 0 };
        let lastPassing = -1;
        const FLASH = .09;
        const turn = new THREE.Matrix4();
        const pose = (i, u) => {
            const c = i % COLS, r = Math.floor(i / COLS);
            m4.makeTranslation(c * STEP - w / 2, h / 2 - r * STEP, Math.sin(Math.PI * u) * .9);
            tiles.setMatrixAt(i, u > 0 && u < 1 ? m4.multiply(turn.makeRotationY(Math.PI * u)) : m4);
        };
        const paint = () => {
            const p = sweep.p;
            let passing = 0;
            for (let i = 0; i < N; i++) {
                if (p < fixAt[i]) { tiles.setColorAt(i, cols.bad); pose(i, 0); continue; }
                passing++;
                const u = p >= 1 ? 1 : Math.min(1, (p - fixAt[i]) / FLASH);
                pose(i, u);
                tiles.setColorAt(i, u < 1 ? tmp.copy(cols.bad).lerp(cols.good[i], THREE.MathUtils.smoothstep(u, .3, .7)) : cols.good[i]);
            }
            tiles.instanceColor.needsUpdate = true;
            tiles.instanceMatrix.needsUpdate = true;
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
            wall.rotation.y = Math.sin(t * .25) * .05 + (isMobile ? 0 : WALL.YAW);
            wall.rotation.x = Math.sin(t * .2) * .03;
        });

        // ---------- DOM ----------
        const boot = $('.s06-boot');
        const fill = $('.s06-boot__fill');
        const pct = $('.s06-boot__pct');
        const rows = [...stage.querySelectorAll('.s06-log__row')];
        const fixedEl = $('.s06-boot__fixed');
        const copy = $('.s06-copy');
        const heading = [$('.scene-index'), $('.scene-title')];
        const count = $('.s06-count');
        const meter = $('.s06-meter');
        const line = $('.s06-line');
        if (phone) {
            const top = document.createElement('div');
            top.className = 's06-app'; top.innerHTML = IDE_TOP;
            $('.s06-code').prepend(top);
            $('.s06-boot__frame').insertAdjacentHTML('afterbegin', '<i class="s06-app__grabber"></i>');
            boot.classList.add('s06-boot--sheet');
            const nx = $('.s06-win__next'); if (nx) nx.textContent = 'Installing…';
        }

        const load = { v: 0 };
        const showPct = () => { pct.textContent = String(Math.round(load.v)); fill.style.transform = `scaleX(${load.v / 100})`; };
        const loadTo = (from, to, duration) => gsap.fromTo(load, { v: from }, { v: to, duration, ease: 'power1.inOut', onUpdate: showPct, ...F });
        // Fixed state per row, driven by a tween proxy so scrubbing either way restores it exactly.
        const fixed = rows.map(() => ({ f: 0 }));
        // Round 13 item 75: each error also lights its source line in the background red, then green once fixed.
        const codeCol = $('.s06-code__col');
        const codeEl = $('.s06-code');
        const allLines = [...stage.querySelectorAll('.s06-ln')];
        const errLines = rows.map((_, k) => stage.querySelector(`.s06-ln[data-err="${k}"]`));
        const lineIdx = errLines.map((l) => allLines.indexOf(l));
        // Round 13 item 79: after the green fix, the line settles back to normal text.
        const settled = rows.map(() => ({ s: 0 }));
        const KEEP = isMobile ? 2 : 3; // wizard log shows only the latest rows, so none is ever clipped
        const showFixed = () => {
            let n = 0;
            const seenRows = [];
            rows.forEach((r, k) => {
                const on = fixed[k].f >= .5;
                const done = settled[k].s >= .5;
                const seen = Number(gsap.getProperty(r, 'autoAlpha')) > .01;
                if (seen) seenRows.push(r);
                r.classList.toggle('is-fixed', on); n += on;
                errLines[k]?.classList.toggle('is-bad', seen && !on);
                errLines[k]?.classList.toggle('is-ok', on && !done);
                errLines[k]?.classList.toggle('is-done', done);
            });
            rows.forEach((r) => { const i = seenRows.indexOf(r); r.classList.toggle('is-old', i < 0 || i < seenRows.length - KEEP); });
            fixedEl.textContent = String(n);
        };

        // Pre-roll state (progress 0).
        const intro = $('.s06-intro');
        gsap.set([boot, intro], { autoAlpha: 0 });
        boot.classList.remove('is-done');
        gsap.set(rows, { autoAlpha: 0 });
        showFixed();
        gsap.set([...heading, count, meter, line], { autoAlpha: 0 });
        gsap.set(wall.scale, { x: .001, y: .001, z: .001 });
        showPct();

        const close = { position: [isMobile ? 0 : 3.6, wallY, 5], target: [isMobile ? 0 : 3.6, wallY, 0], fov: 40 };
        const ws = wallS;
        const tl = gsap.timeline();
        tl.set([...heading, count, meter, line], { autoAlpha: 0 }, 0); // hidden on every play, even after a static render
        const rep = createReplica(ctx, 's06-replica');

        // Beats 1-2: progress climbs; each error stops it and is fixed; the gaps shrink toward the end.
        tl.add(director.to(close, { duration: DUR.fast, ease: MOVE }));
        let prev = 0;
        rows.forEach((row, k) => {
            const at = Number(row.dataset.at);
            tl.add(loadTo(prev, at, Math.max(.2, (at - prev) * .03)), k === 0 ? '<' : `fix${k - 1}+=.05`);
            const lbl = `err${k}`;
            tl.add(lbl).fromTo(row, { autoAlpha: 0, x: -8, scale: .98, transformOrigin: '0% 50%' }, { autoAlpha: 1, x: 0, scale: 1, duration: DUR.micro, ease: SPRING, onUpdate: showFixed, ...F }, lbl)
                .fromTo(codeCol, { '--row': k ? lineIdx[k - 1] : 0 }, { '--row': lineIdx[k], duration: DUR.base, ease: MOVE, ...F }, lbl);
            if (k < 3) tl.add(director.shake(.2 + k * .08, .35), lbl);
            if (k < 2) {
                // Charles fixes the first ones by hand.
                tl.add(cursor.enter(row, { from: 'right' }), `${lbl}+=.15`)
                    .add(cursor.hover(row.querySelector('.s06-log__msg'), { duration: .2, hold: .1, move: .5 }))
                    .add(cursor.click());
            } else {
                tl.to({}, { duration: Math.max(.12, .45 - k * .05) });
            }
            tl.add(`fix${k}`).fromTo(fixed[k], { f: 0 }, { f: 1, duration: .05, ease: 'none', onUpdate: showFixed, ...F }, `fix${k}`)
                .fromTo(settled[k], { s: 0 }, { s: 1, duration: .05, ease: 'none', onUpdate: showFixed, ...F }, `fix${k}+=${Math.max(.35, .9 - k * .08)}`);
            if (k === 1) tl.add(cursor.exit({ to: 'bottom' }), 'fix1+=.05');
            prev = at;
        });
        tl.add(loadTo(prev, 100, .35), `fix${rows.length - 1}+=.05`).to({}, { duration: .3 });
        // Round 18 item 88: the wizard shows an "installed" finish screen; Charles clicks Finish before the wall.
        const done = { d: 0 };
        const showDone = () => boot.classList.toggle('is-done', done.d >= .5);
        tl.add('installed').fromTo(done, { d: 0 }, { d: 1, duration: .05, ease: 'none', onUpdate: showDone, ...F }, 'installed')
            .fromTo($('.s06-done'), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: DUR.base, ease: SPRING, ...F }, 'installed+=.05')
            .add(cursor.enter($('.s06-win__finish'), { from: 'bottom' }), 'installed+=.6')
            .add(cursor.click())
            .add(cursor.exit({ to: 'bottom' }))
            .to({}, { duration: .2 });

        // Beat 3: camera pulls back to reveal the wall of 500 tiles.
        tl.add('reveal')
            .fromTo([boot, codeEl], { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .96, duration: DUR.base, ease: EXIT, ...F }, 'reveal')
            .fromTo(wall.scale, { x: .001, y: .001, z: .001 }, { x: ws, y: ws, z: ws, duration: DUR.slow, ease: SPRING_POP, ...F }, 'reveal+=.1')
            .add(director.to({ position: [0, 0, 16], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), 'reveal+=.1')
            .fromTo(heading, { autoAlpha: 0, y: 16, scale: .97 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, stagger: STAGGER, ease: SPRING, ...F }, 'reveal+=.6')
            .fromTo([count, meter], { autoAlpha: 0, y: 10, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, stagger: STAGGER, ease: SPRING, ...F }, 'reveal+=.8');

        // Beat 4: the red wall flips to green tile by tile; counter climbs to 500.
        tl.fromTo(sweep, { p: 0 }, { p: 1, duration: 3, ease: 'none', onUpdate: paint, ...F }, 'reveal+=1.2');

        // Beat 0 (Round 13 item 75): a plain slide. Part 5's end frame slides off to the left while the code
        // background and the setup wizard slide in from the right.
        const MORPH = DUR.camera;
        const READ = 3.4;
        tl.shiftChildren(MORPH + READ + .55, true);
        tl.fromTo(rep.plate, { xPercent: 0 }, { xPercent: -100, duration: MORPH, ease: MOVE, ...F }, 0)
            .set(rep.wrap, { autoAlpha: 0 }, MORPH)
            .fromTo(codeEl, { autoAlpha: 1, xPercent: 100 }, { xPercent: 0, duration: MORPH, ease: MOVE, ...F }, 0)
            .set(boot, { autoAlpha: 0 }, 0)
            .fromTo(intro, { autoAlpha: 0, y: 24, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING, ...F }, MORPH * .6)
            .fromTo(intro, { autoAlpha: 1, y: 0, scale: 1 }, { autoAlpha: 0, y: -18, scale: .98, duration: DUR.fast, ease: EXIT, ...F }, MORPH + READ)
            .fromTo(boot, phone ? { autoAlpha: 1, yPercent: 110, scale: 1 } : { autoAlpha: 0, y: 30, scale: .9 }, { autoAlpha: 1, y: 0, yPercent: 0, scale: 1, duration: DUR.slow, ease: SPRING_SOFT, ...F }, MORPH + READ + .1);

        // Beat 5: the closing line lands.
        tl.fromTo(line, { autoAlpha: 0, y: 14, scale: .97 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING, ...F }, '+=0') // after everything else (the '>' anchor pointed at an early tween)
            .to({}, { duration: .6 });

        return {
            timeline: tl,
            onEnter({ from }) { rep.build(from); },
            static() {
                gsap.set(rep.wrap, { autoAlpha: 0 });
                gsap.set([...heading, count, meter, line, copy], { clearProps: 'all' });
                countEl.textContent = String(N);
                meterFill.style.transform = 'scaleX(1)';
            },
            dispose() {
                offFrame(); offTheme(); rep.dispose();
                wall.remove(tiles);
                scene.remove(wall);
                tiles.dispose(); tileGeo.dispose(); tileMat.dispose();
            },
        };
    },
};
