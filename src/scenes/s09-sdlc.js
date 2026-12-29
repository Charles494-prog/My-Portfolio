// s09-sdlc: How I work: my SDLC. Owned by the s09-sdlc scene agent (see docs/SCENE-CONTRACT.md).
// Item 84: a 3D recording tape. Six frames (one per SDLC step) on a long strip of film that drifts in the air,
// bending and folding gently like a long paper ribbon. The camera flies frame to frame (one > per frame); at the
// end the tape curls round, its last frame attaches to the first and recolours it ("06 feeds 01"), and a glow
// runs once round the loop. Frame text is drawn on canvas textures; the DOM list is the accessible copy and the
// flat layout for static / reduced motion.
import './s09-sdlc.css';
import { SPRING, MOVE, DUR } from '../shell/motion.js';

// Round 5 item 40: a faithful, frozen replica of the previous part's END UI.
function replicaOf(src, host) {
    const copy = src.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    const a = [src, ...src.querySelectorAll('*')];
    const b = [copy, ...copy.querySelectorAll('*')];
    a.forEach((el, i) => {
        const cs = getComputedStyle(el);
        const st = b[i].style;
        for (let k = 0; k < cs.length; k++) st.setProperty(cs[k], cs.getPropertyValue(cs[k]));
        st.setProperty('transition', 'none');
        st.setProperty('animation', 'none');
    });
    const r = src.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    Object.assign(copy.style, {
        position: 'absolute', margin: '0', left: `${r.left - h.left}px`, top: `${r.top - h.top}px`,
        width: `${r.width}px`, height: `${r.height}px`, transform: 'none', pointerEvents: 'none',
    });
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('inert', '');
    return copy;
}

// ---- tape geometry ----
const N = 6;
const SEG = 4.6;            // one frame of film (window + gap), world units
const H = 3;                // film height
const L = SEG * N;          // whole tape
const R = L / (2 * Math.PI); // radius once the ends meet
const RING = 2 * Math.PI / L;
const frontOf = (i) => Math.PI - 2 * Math.PI * (i + .5) / N;
const COLS = 40, ROWS = 6;
const uOf = (i) => (i + .5) * SEG - L / 2; // centre of frame i along the tape
const FOV = 40, TAN = Math.tan((FOV / 2) * Math.PI / 180);

// Centre line + frame of the ribbon at arc position u (tape coords). loop 0 = drifting strip, 1 = closed ring.
// Writes the point for width offset v into out; n (optional) receives the outward normal of the centre line.
function tapePoint(u, v, t, loop, out, n) {
    const w = 1 - loop;
    const yW = w * (.5 * Math.sin(.42 * u + .6) + .1 * Math.sin(.9 * u + t * .7));
    const nW = w * (.8 * Math.sin(.33 * u + 1.1) + .14 * Math.sin(.7 * u - t * .6)) + .05 * Math.sin(u * RING * 2 + t * .8);
    const tw = w * .17 * Math.sin(.27 * u + 2 + t * .4) + .03 * Math.sin(u * RING * 3 - t * .5);
    const k = loop * 2 * Math.PI / L;
    let cx, cz, nx, nz;
    if (k < 1e-5) { cx = u; cz = 0; nx = 0; nz = 1; } else {
        const a = k * u;
        cx = Math.sin(a) / k; cz = -(1 - Math.cos(a)) / k; nx = Math.sin(a); nz = Math.cos(a);
    }
    const off = nW + v * Math.sin(tw);
    out.x = cx + nx * off;
    out.y = yW + v * Math.cos(tw) + .12 * Math.sin(t * .5 + u * RING);
    out.z = cz + nz * off;
    if (n) { n.x = nx; n.y = 0; n.z = nz; }
    return out;
}

function wrap(g, text, maxW) {
    const words = text.split(' '); const lines = []; let line = '';
    for (const wd of words) {
        const tryL = line ? `${line} ${wd}` : wd;
        if (g.measureText(tryL).width > maxW && line) { lines.push(line); line = wd; } else line = tryL;
    }
    if (line) lines.push(line);
    return lines;
}

const HOME = { position: [-4, 2.4, 22], target: [-6, 0, 0], fov: FOV };

export default {
    id: 's09-sdlc',
    title: 'How I work: my SDLC',
    continuesFrom: true, // begins on Part 8's final credits list, which tips away as the tape flies in
    camera: { home: HOME, handoff: 'zoomIn' },

    mount(ctx) {
        const { gsap, THREE, stage, director, scene, theme, onTheme, onFrame, renderer, camera, root: section } = ctx;
        const root = stage.querySelector('.s09-sdlc');
        const $$ = (s) => [...root.querySelectorAll(s)];
        const stages = $$('.s09-sdlc__stage');
        const nodes = $$('.s09-sdlc__node');
        const note = root.querySelector('.s09-sdlc__loop');
        const head = root.querySelector('.s09-sdlc__head');
        const flat = ctx.isStatic || ctx.reducedMotion || !renderer;

        // Replica layer: Part 8's end UI (the full credits list) for the opening frame.
        const ghost = document.createElement('div');
        ghost.className = 's09-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        Object.assign(ghost.style, { position: 'absolute', inset: '0', zIndex: '2', pointerEvents: 'none', perspective: '1100px' });
        section.appendChild(ghost);
        const onEnter = ({ from }) => {
            ghost.replaceChildren();
            const src = from?.section.querySelector('.s08-credits');
            if (src) ghost.appendChild(replicaOf(src, section));
            leaving = [...ghost.querySelectorAll('.s08-credits__entry')];
            leavingHead = ghost.querySelector('.s08-credits__head');
            leavingHead?.style.setProperty('visibility', 'visible');
        };

        let leaving = [];
        let leavingHead = null;
        const out = { p: 0 };
        const sweep = () => {
            leaving.forEach((card, i) => {
                const k = Math.min(1, Math.max(0, (out.p - i * .09) / .6));
                const e = k * k * (3 - 2 * k);
                card.style.transform = `perspective(1100px) translate3d(${-e * 85}vw, ${-e * 60}px, ${-e * 260}px) rotateY(${e * 58}deg)`;
                card.style.opacity = String(1 - Math.max(0, (e - .6) / .4));
            });
            if (leavingHead) { leavingHead.style.transform = `translateX(${-out.p * 60}px)`; leavingHead.style.opacity = String(Math.max(0, 1 - out.p * 2.6)); }
        };
        let current = -1;
        const mark = (i) => {
            if (i === current) return;
            current = i;
            nodes.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
        };

        // ---------- flat fallback: the readable list, no 3D ----------
        if (flat) {
            const tl = gsap.timeline();
            tl.fromTo(ghost, { autoAlpha: 1 }, { autoAlpha: 0, duration: DUR.base }, 0)
                .fromTo([head, ...stages, note], { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.base, stagger: .05, immediateRender: false }, 0);
            nodes.forEach((b, i) => b.addEventListener('click', () => { mark(i); stages[i].scrollIntoView({ block: 'nearest' }); }));
            return {
                timeline: tl, onEnter,
                static() { mark(0); ghost.replaceChildren(); gsap.set([head, ...stages, note], { clearProps: 'all' }); },
                dispose() { ghost.remove(); },
            };
        }

        root.classList.add('is-tape');
        const steps = stages.map((li) => ({
            num: li.querySelector('.s09-sdlc__num').textContent.trim(),
            kicker: li.querySelector('.s09-sdlc__kicker').textContent.trim(),
            heading: li.querySelector('.s09-sdlc__heading').textContent.trim(),
            outcome: li.querySelector('.s09-sdlc__outcome').textContent.trim(),
        }));

        // ---------- frame textures (canvas, DPR-aware) ----------
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const CW = Math.round(Math.min(2048, (ctx.isMobile ? 640 : 900) * dpr));
        const CH = Math.round(CW * H / SEG);
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        function makeTex() {
            const c = document.createElement('canvas'); c.width = CW; c.height = CH;
            const tex = new THREE.CanvasTexture(c);
            tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, maxAniso);
            return tex;
        }
        const filmBase = () => (theme.dark ? '#2b2c2f' : '#0d0e10');
        const PRINT = { paper: '#e9eaec', fresh: '#ffffff', ink: '#0b0c0e', soft: '#46484d' };
        function drawFrame(tex, s, wiser) {
            const c = tex.image, g = c.getContext('2d'), css = theme.css, ink = PRINT.ink;
            const W = CW, Hc = CH, band = Hc * .115;
            g.clearRect(0, 0, W, Hc);
            g.fillStyle = filmBase(); g.fillRect(0, 0, W, Hc);
            // perforations (sprocket holes) on both edges
            g.fillStyle = css.bg;
            const holeW = W * .028, holeH = band * .46, step = W / 12;
            for (let x = step / 2; x < W; x += step) {
                for (const y of [band / 2, Hc - band / 2]) { g.beginPath(); g.roundRect(x - holeW / 2, y - holeH / 2, holeW, holeH, holeH * .3); g.fill(); }
            }
            // the frame window (the "picture")
            const fx = W * .035, fy = band * 1.15, fw = W - fx * 2, fh = Hc - fy * 2;
            g.fillStyle = wiser ? PRINT.fresh : PRINT.paper; g.beginPath(); g.roundRect(fx, fy, fw, fh, W * .006); g.fill();
            const px = fx + W * .055, maxW = fw - W * .11;
            let y = fy + fh * .1;
            g.textBaseline = 'top';
            g.fillStyle = ink;
            g.font = `300 ${Math.round(Hc * .25)}px Fraunces, Georgia, serif`;
            g.fillText(s.num, px - Hc * .012, y - Hc * .05);
            g.fillStyle = PRINT.soft;
            g.font = `italic 400 ${Math.round(Hc * .056)}px Fraunces, Georgia, serif`;
            g.textAlign = 'right';
            g.fillText(s.kicker.replace(/^Step \d+ · /i, '') + (wiser ? ', again' : ''), fx + fw - W * .055, y + Hc * .02);
            g.textAlign = 'left';
            y += Hc * .235;
            g.fillStyle = ink;
            const hs = Math.round(Hc * .084);
            g.font = `400 ${hs}px Fraunces, Georgia, serif`;
            for (const ln of wrap(g, s.heading, maxW).slice(0, 2)) { g.fillText(ln, px, y); y += hs * 1.15; }
            y += Hc * .025;
            const os = Math.round(Hc * .05);
            g.fillStyle = PRINT.soft;
            g.font = `400 ${os}px Inter, system-ui, sans-serif`;
            const out = wiser ? 'Fed by 06: what the launch taught me becomes the next requirements.' : s.outcome;
            for (const ln of wrap(g, out, maxW).slice(0, 3)) { g.fillText(ln, px, y); y += os * 1.45; }
            tex.needsUpdate = true;
        }

        // ---------- meshes ----------
        const pivot = new THREE.Group(); pivot.position.set(0, 0, -R);
        const tape = new THREE.Group(); tape.position.set(0, 0, R);
        pivot.add(tape); scene.add(pivot);
        const frames = [];
        const disposables = [];
        const backMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true, fog: false });
        disposables.push(backMat);
        for (let i = 0; i < N; i++) {
            const geo = new THREE.PlaneGeometry(SEG, H, COLS, ROWS);
            const base = geo.attributes.position.array.slice();
            geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3));
            const tex = makeTex();
            const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, vertexColors: true, fog: false });
            const front = new THREE.Mesh(geo, mat);
            const back = new THREE.Mesh(geo, backMat);
            front.frustumCulled = back.frustumCulled = false;
            tape.add(front, back);
            frames.push({ geo, base, tex, mat, u0: i * SEG - L / 2 });
            disposables.push(geo, tex, mat);
        }
        // Frame 01, reinforced by 06: an overlay that fades in when the loop closes.
        const wiseTex = makeTex();
        const wiseMat = new THREE.MeshBasicMaterial({ map: wiseTex, transparent: true, opacity: 0, depthWrite: false, vertexColors: true, fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
        const wise = new THREE.Mesh(frames[0].geo, wiseMat); wise.frustumCulled = false; wise.renderOrder = 2;
        tape.add(wise);
        disposables.push(wiseTex, wiseMat);
        // The glow that runs round the closed loop.
        const glowC = document.createElement('canvas'); glowC.width = glowC.height = 128;
        const glowTex = new THREE.CanvasTexture(glowC); glowTex.colorSpace = THREE.SRGBColorSpace;
        const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false });
        const glow = new THREE.Sprite(glowMat); glow.scale.set(.9, .9, 1); glow.renderOrder = 3;
        tape.add(glow);
        disposables.push(glowTex, glowMat);
        function drawGlow() {
            const g = glowC.getContext('2d'); g.clearRect(0, 0, 128, 128);
            const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
            grd.addColorStop(0, theme.css.ink); grd.addColorStop(.12, theme.css.ink); grd.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = grd; g.fillRect(0, 0, 128, 128); glowTex.needsUpdate = true;
        }
        function paint() {
            frames.forEach((f, i) => drawFrame(f.tex, steps[i], false));
            drawFrame(wiseTex, steps[0], true);
            backMat.color.set(filmBase());
            drawGlow();
        }
        paint();
        document.fonts?.ready.then(paint);
        const offTheme = onTheme(paint);

        // ---------- per-frame deformation ----------
        const S = { loop: 0, spin: 0, tint: 0, pu: -L / 2, pa: 0, enter: 0, peel: 0, run: 0 };
        const FAR = 230, NS = 180, REST = frontOf(0) - 2 * Math.PI, U0 = uOf(0), DU = L / NS;
        const line = Array.from({ length: NS + 1 }, () => ({ x: 0, y: 0, z: 0, h: 0 }));
        const ease = THREE.MathUtils.smoothstep;
        const bend = () => (aspect() > 1.2 ? 1.2 : 1.4);
        const heading = (s) => bend() * ease(s, 2, 30) + .8 * ease(s, 16, 60) * Math.sin(s * .078);
        const climb = (s) => .17 * ease(s, 8, 60) + .2 * ease(s, 20, 70) * Math.sin(s * .055);
        const path = [];
        const layPath = () => {
            let x = 0, y = 0, z = 0; path.length = 0;
            for (let s = 0; s <= FAR + L + 2; s++) {
                path.push([x, y, z]);
                const h = heading(s + .5), c = climb(s + .5);
                x += Math.cos(h) * Math.cos(c); y += Math.sin(c); z -= Math.sin(h) * Math.cos(c);
            }
        };
        const layLine = () => {
            const m = S.peel, at = Math.min(path.length - 2, Math.floor(S.run)), fr = S.run - at;
            const mid = (U0 + L / 2) / DU, i0 = Math.round(mid);
            const start = path[at].map((v, k) => (v + (path[at + 1][k] - v) * fr) * m);
            const dir = (i) => {
                const d = (i - mid) * DU;
                const h = d * RING * (1 - m) + heading(S.run + d) * m, c = climb(S.run + d) * m;
                return [Math.cos(h) * Math.cos(c), Math.sin(c), -Math.sin(h) * Math.cos(c), h];
            };
            const put = (i, x, y, z) => { const o = line[i]; o.x = x; o.y = y; o.z = z; o.h = dir(i)[3]; };
            put(i0, ...start);
            for (let i = i0; i < NS; i++) { const d = dir(i + .5), a = line[i]; put(i + 1, a.x + d[0] * DU, a.y + d[1] * DU, a.z + d[2] * DU); }
            for (let i = i0; i > 0; i--) { const d = dir(i - .5), a = line[i]; put(i - 1, a.x - d[0] * DU, a.y - d[1] * DU, a.z - d[2] * DU); }
        };
        const clothPoint = (u, v, t, o) => {
            const f = Math.min(NS - .001, Math.max(0, (u + L / 2) / DU)), i = Math.floor(f), k = f - i, a = line[i], b = line[i + 1];
            const h = a.h + (b.h - a.h) * k, s = S.run + u - U0, w = S.peel * (.12 + 1.5 * ease(s, 4, 70));
            const nx = Math.sin(h), nz = Math.cos(h);
            const tw = .03 * Math.sin(u * RING * 3 - t * .5) + w * .34 * Math.sin(u * .24 - t * 1.7);
            const off = .05 * Math.sin(u * RING * 2 + t * .8) + w * .8 * Math.sin(u * .42 - t * 2.6) + v * Math.sin(tw);
            o.x = a.x + (b.x - a.x) * k + nx * off;
            o.y = a.y + (b.y - a.y) * k + v * Math.cos(tw) + .12 * Math.sin(t * .5 + u * RING) + w * .5 * Math.sin(u * .3 - t * 2.1 + 1);
            o.z = a.z + (b.z - a.z) * k + nz * off;
        };
        let clear = false;
        const fade = () => {
            const o = 1 - ease(S.run / FAR, .78, 1);
            if (clear !== o < 1) { clear = o < 1; [backMat, ...frames.map((f) => f.mat)].forEach((m) => { m.transparent = clear; m.needsUpdate = true; }); }
            backMat.opacity = o; frames.forEach((f) => { f.mat.opacity = o; });
            return o;
        };
        const p = new THREE.Vector3(), q = new THREE.Vector3(), nrm = new THREE.Vector3();
        const view = new THREE.Vector3(), turn = new THREE.Quaternion();
        function deform(t) {
            const e = S.enter;
            tape.position.set((1 - e) * 16, (1 - e) * -2.5, R - (1 - e) * 12);
            tape.rotation.set(0, (1 - e) * -.6, (1 - e) * .12);
            const loose = S.peel > 0;
            pivot.position.set(0, 0, loose ? 0 : -R);
            pivot.rotation.set(0, loose ? 0 : S.spin, 0);
            if (loose) { tape.position.set(0, 0, 0); layLine(); }
            const seen = fade();
            pivot.visible = S.run < FAR;
            camera.getWorldDirection(view).applyQuaternion(tape.getWorldQuaternion(turn).invert());
            for (const f of frames) {
                const pos = f.geo.attributes.position, arr = pos.array, b = f.base;
                for (let j = 0; j < arr.length; j += 3) {
                    if (loose) clothPoint(f.u0 + b[j] + SEG / 2, b[j + 1], t, p);
                    else tapePoint(f.u0 + b[j] + SEG / 2, b[j + 1], t, S.loop, p);
                    arr[j] = p.x; arr[j + 1] = p.y; arr[j + 2] = p.z;
                }
                pos.needsUpdate = true;
                f.geo.computeVertexNormals();
                const nA = f.geo.attributes.normal.array, col = f.geo.attributes.color.array;
                for (let j = 0; j < nA.length; j += 3) {
                    const facing = Math.abs(nA[j] * view.x + nA[j + 1] * view.y + nA[j + 2] * view.z);
                    const s = .74 + .26 * THREE.MathUtils.smoothstep(facing, .1, .78);
                    col[j] = col[j + 1] = col[j + 2] = s;
                }
                f.geo.attributes.color.needsUpdate = true;
            }
            wiseMat.opacity = S.tint * seen;
            glowMat.opacity = S.pa;
            if (S.pa > .001) {
                tapePoint(S.pu, H / 2 + .02, t, S.loop, q);
                glow.position.copy(q);
            }
        }

        // ---------- camera shots ----------
        const aspect = () => Math.max(.3, window.innerWidth / Math.max(1, window.innerHeight));
        const frameDist = () => {
            const a = aspect();
            const fill = a < .8 ? .86 : a < 1.2 ? .72 : .58;
            return Math.max(SEG / (fill * 2 * TAN * a), H / ((a < .8 ? .42 : .52) * 2 * TAN));
        };
        const r3 = (v) => v.toArray().map((x) => +x.toFixed(3));
        function lineShot(i) {
            tapePoint(uOf(i), 0, 0, 0, p);
            const wide = aspect() > 1.2;
            const d = frameDist() * (wide ? 1.12 : 1);
            const side = (i % 2 ? .45 : -.45);
            p.y += wide ? .54 : .25;
            return { position: [p.x + side, p.y + .35, p.z + d], target: r3(p), fov: FOV };
        }
        function ringShot(i) {
            tapePoint(uOf(i), 0, 0, 1, p, nrm);
            const c = Math.cos(S.spin), n = Math.sin(S.spin), z = p.z + R;
            p.set(p.x * c + z * n, p.y, z * c - p.x * n - R);
            nrm.set(nrm.x * c + nrm.z * n, 0, nrm.z * c - nrm.x * n);
            const d = frameDist() * (window.innerHeight < 720 && aspect() > 1.2 ? 1.6 : 1.08);
            return { position: [p.x + nrm.x * d, p.y + .5, p.z + nrm.z * d], target: r3(p), fov: FOV };
        }
        function wideShot() {
            const a = aspect();
            const el = .16;
            const d = Math.max((2 * R + .6) / ((ctx.device === 'mobile' ? 1.18 : a < .8 ? .94 : .85) * 2 * TAN * a), (H + 2 * R * Math.sin(el)) / ((window.innerHeight < 720 && a > 1.2 ? .5 : .6) * 2 * TAN)) + R;
            return { position: [0, d * Math.sin(el), -R + d * Math.cos(el)], target: [0, -.8, -R], fov: FOV };
        }

        const farewell = () => {
            const w = wideShot(), z = w.position[2];
            return aspect() > 1.2 ? { position: [-1, -.8, z * .8], target: [4.5, 1, -8], fov: FOV } : { position: [-.5, -.6, z * .86], target: [1.6, .8, -8], fov: FOV };
        };
        const onPath = (d) => path[Math.min(path.length - 1, Math.max(0, Math.round(d)))];
        const chase = () => {
            const from = farewell();
            return Array.from({ length: 24 }, (_, i) => {
                const k = (i + 1) / 24, run = FAR * k * k, near = onPath(run * .62), aim = onPath(run + 9), hold = ease(k, .08, .5);
                return {
                    position: from.position.map((v, a) => v + near[a] * .9),
                    target: from.target.map((v, a) => v + (aim[a] - [0, 1.5, 0][a] - v) * hold), fov: FOV,
                };
            });
        };
        layPath();

        // ---------- the timeline ----------
        const tl = gsap.timeline();
        const T0 = 1.1;
        tl.fromTo(ghost, { autoAlpha: 1 }, { autoAlpha: 0, duration: .01 }, T0)
            .fromTo(out, { p: 0 }, { p: 1, duration: T0, ease: 'none', onUpdate: sweep }, 0)
            .fromTo(S, { enter: 0 }, { enter: 1, duration: 1.6, ease: MOVE, immediateRender: false }, .1)
            .fromTo(head, { autoAlpha: 0, y: 28, scale: .96, transformOrigin: '0% 100%' }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING }, .45)
            .fromTo(root.querySelector('.s09-sdlc__steps'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: DUR.slow, ease: SPRING, immediateRender: false }, 1.1)
            .add(director.to(HOME, { duration: .01 }), 0)
            .add(director.to(lineShot(0), { duration: 1.7, ease: MOVE }), .35);
        const labels = ['at0'];
        tl.addLabel('at0', '+=.15');
        for (let i = 1; i < N; i++) {
            tl.add(director.to(lineShot(i), { duration: 1.25, ease: MOVE }), `at${i - 1}`);
            tl.addLabel(`at${i}`, `at${i - 1}+=1.3`);
            labels.push(`at${i}`);
        }
        // the end curls round: 06 meets 01, the ring turns the joint to face us
        tl.addLabel('loop', 'at5');
        tl.fromTo(S, { loop: 0, spin: 0 }, { loop: 1, spin: Math.PI, duration: 2.6, ease: 'power2.inOut', immediateRender: false }, 'loop+=.05')
            .add(director.to(wideShot(), { duration: 2.6, ease: MOVE }), 'loop+=.05')
            .fromTo(S, { pa: 0, pu: -L / 2 }, { pa: 1, duration: .3, ease: 'none', immediateRender: false }, 'loop+=2.5')
            .fromTo(S, { tint: 0 }, { tint: 1, duration: .9, ease: SPRING, immediateRender: false }, 'loop+=2.55')
            .fromTo(S, { pu: -L / 2 }, { pu: L / 2, duration: 2.4, ease: 'power1.inOut', immediateRender: false }, 'loop+=2.5')
            .fromTo(S, { pa: 1 }, { pa: 0, duration: .4, ease: 'none', immediateRender: false }, 'loop+=4.6')
            .fromTo(note, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'loop+=2.9');
        gsap.set(note, { autoAlpha: 0 });
        tl.addLabel('again', 'loop+=4.7');
        for (let i = 0; i < N; i++) {
            tl.to(S, { spin: frontOf(i), duration: i ? .5 : .4, ease: 'power2.inOut' }, i ? '>.16' : 'again');
        }
        tl.to(S, { spin: REST, duration: .7, ease: 'power2.inOut' }, '>.16')
            .to({}, { duration: .25 })
            .addLabel('rest')
            .fromTo(S, { peel: 0 }, { peel: 1, duration: 2.1, ease: 'power2.inOut', immediateRender: false }, 'rest+=.1')
            .add(director.to(farewell(), { duration: 1.3, ease: 'sine.inOut' }), 'rest+=.1')
            .add(director.path(chase(), { duration: 4.6, ease: 'none' }), 'rest+=1.4')
            .fromTo(S, { run: 0 }, { run: FAR, duration: 4.6, ease: 'power1.in', immediateRender: false }, 'rest+=1.4')
            .add(director.to(wideShot(), { duration: .01, ease: 'none' }), 'rest+=6.02')
            .to([root.querySelector('.s09-sdlc__steps'), note], { autoAlpha: 0, y: 24, duration: DUR.base, ease: 'power2.in' }, 'rest+=.1')
            .to(head, { autoAlpha: 0, x: -50, duration: DUR.base, ease: 'power2.in' }, 'rest+=.55');

        // ---------- visitor: click a step to fly to its frame ----------
        let manual = false;
        const cam = { p: new THREE.Vector3(), t: new THREE.Vector3() };
        let camTween = null;
        const fly = (i) => {
            const shot = ringShot(i);
            camTween?.kill();
            const fromP = camera.position.clone();
            const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
            const fromT = fromP.clone().add(dir.multiplyScalar(10)).sub(scene.getWorldPosition(new THREE.Vector3()));
            fromP.sub(scene.getWorldPosition(new THREE.Vector3()));
            const toP = new THREE.Vector3(...shot.position), toT = new THREE.Vector3(...shot.target);
            const k = { v: 0 };
            camTween = gsap.to(k, {
                v: 1, duration: 1.1, ease: MOVE,
                onUpdate: () => {
                    cam.p.lerpVectors(fromP, toP, k.v); cam.t.lerpVectors(fromT, toT, k.v);
                    director.set({ position: cam.p.toArray(), target: cam.t.toArray(), fov: FOV });
                },
            });
        };
        
        nodes.forEach((b, i) => b.addEventListener('click', () => {
            if (tl.time() !== tl.labels.rest) tl.pause(tl.labels.rest);
            manual = true; mark(i);
            fly(i);
        }));

        const offFrame = onFrame((dt, t) => {
            deform(t);
            if (!manual) {
                const time = tl.time();
                let idx = 0;
                labels.forEach((lb, k) => { if (time >= tl.labels[lb] - .35) idx = k; });
                if (time >= tl.labels.loop + 2.5) idx = 0;
                if (time >= tl.labels.again) idx = (((Math.round((Math.PI - S.spin) * N / (2 * Math.PI) - .5) % N) + N) % N);
                if (time >= tl.labels.rest) idx = 0;
                mark(idx);
            }
            if (tl.time() !== tl.labels.rest && manual) { manual = false; camTween?.kill(); }
        });
        deform(0);

        return {
            timeline: tl,
            steps: [...labels, 'rest'],
            rest: 'rest',
            autoNext: true,
            onEnter,
            static() { mark(0); ghost.replaceChildren(); },
            dispose() {
                offFrame(); offTheme();
                camTween?.kill();
                root.classList.remove('is-tape'); ghost.remove();
                scene.remove(pivot); disposables.forEach((d) => d.dispose());
            },
        };
    },
};
