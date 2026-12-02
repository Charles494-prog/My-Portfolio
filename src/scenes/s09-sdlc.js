// s09-sdlc: How I work: my SDLC. Owned by the s09-sdlc scene agent (see docs/SCENE-CONTRACT.md).
// Beats (storyboard): one 3D Mobius ribbon loops down the page; the camera follows it stage to stage while each
// stage's numeral, heading and one-line outcome reveal line by line (masked). The ribbon draws itself as we go;
// after 06 a marker runs from the last stage back to the first and the camera pulls out to show the closed loop.
// End state: full list visible, full ribbon drawn, camera at home.
import './s09-sdlc.css';

const HOME = { position: [0, 0, 24], target: [0, 0, 0], fov: 40 };

export default {
    id: 's09-sdlc',
    title: 'How I work: my SDLC',
    length: 5,
    camera: { home: HOME, handoff: 'zoomIn' },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile, quality } = ctx;
        const $$ = (s) => [...stage.querySelectorAll(s)];
        const stages = $$('.s09-sdlc__stage');
        const loopNote = stage.querySelector('.s09-sdlc__loop');
        const n = stages.length;

        // ---------- 3D: Mobius ribbon along a tall closed loop ----------
        const ox = isMobile ? 0 : 6.5;
        const curve = new THREE.CatmullRomCurve3(
            Array.from({ length: 24 }, (_, i) => {
                const a = (i / 24) * Math.PI * 2;
                return new THREE.Vector3(ox + 3.2 * Math.sin(a), 7.2 * Math.cos(a), 2 * Math.sin(2 * a));
            }), true, 'centripetal');
        const segs = quality === 'low' ? 160 : 320;
        const width = isMobile ? .55 : .75;
        const frames = curve.computeFrenetFrames(segs, true);
        const pos = new Float32Array((segs + 1) * 2 * 3);
        const p = new THREE.Vector3();
        const nrm = new THREE.Vector3();
        for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            curve.getPointAt(u, p);
            const k = i % segs;
            nrm.copy(frames.normals[k]).applyAxisAngle(frames.tangents[k], u * Math.PI); // half twist = Mobius
            pos.set([p.x + nrm.x * width, p.y + nrm.y * width, p.z + nrm.z * width,
                p.x - nrm.x * width, p.y - nrm.y * width, p.z - nrm.z * width], i * 6);
        }
        const idx = [];
        for (let i = 0; i < segs; i++) {
            const a = i * 2;
            idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        const total = idx.length;
        const mat = new THREE.MeshStandardMaterial({
            color: theme.colors.machine, roughness: .45, metalness: .05, side: THREE.DoubleSide,
            transparent: isMobile, opacity: isMobile ? .35 : 1,
        });
        const ribbon = new THREE.Mesh(geo, mat);
        scene.add(ribbon);

        // ghost of the full loop so the cycle is legible before it is drawn
        const ghostGeo = new THREE.BufferGeometry().setFromPoints(curve.getSpacedPoints(segs));
        const ghostMat = new THREE.LineBasicMaterial({ color: theme.colors.muted, transparent: true, opacity: .25 });
        const ghost = new THREE.LineLoop(ghostGeo, ghostMat);
        scene.add(ghost);

        // stage beads (one InstancedMesh) + travelling marker
        const beadGeo = new THREE.SphereGeometry(.22, 16, 12);
        const beadMat = new THREE.MeshStandardMaterial({ color: theme.colors.ink, roughness: .6 });
        const beads = new THREE.InstancedMesh(beadGeo, beadMat, n);
        const m4 = new THREE.Matrix4();
        const stagePts = [];
        for (let i = 0; i < n; i++) {
            const pt = curve.getPointAt(i / n);
            stagePts.push(pt);
            beads.setMatrixAt(i, m4.makeTranslation(pt.x, pt.y, pt.z));
        }
        beads.instanceMatrix.needsUpdate = true;
        scene.add(beads);
        const markGeo = new THREE.SphereGeometry(.36, 20, 14);
        const markMat = new THREE.MeshBasicMaterial({ color: theme.colors.human });
        const marker = new THREE.Mesh(markGeo, markMat);
        scene.add(marker);

        const state = { draw: 0, mark: 0 };
        const apply = () => {
            ribbon.geometry.setDrawRange(0, Math.max(0, Math.round(state.draw * total / 6) * 6));
            curve.getPointAt(((state.mark % 1) + 1) % 1, p);
            marker.position.copy(p);
        };
        apply();

        let t0 = 0;
        const offFrame = ctx.onFrame((dt, t) => {
            t0 = t;
            ribbon.rotation.y = Math.sin(t0 * .25) * .04;
            marker.scale.setScalar(1 + Math.sin(t0 * 3) * .12);
        });
        const offTheme = ctx.onTheme((t) => {
            mat.color.copy(t.colors.machine); ghostMat.color.copy(t.colors.muted);
            beadMat.color.copy(t.colors.ink); markMat.color.copy(t.colors.human);
        });

        // ---------- timeline ----------
        const shotFor = (i) => {
            const pt = stagePts[i];
            const tx = isMobile ? pt.x : pt.x - 3.5; // keep the ribbon right of the text on desktop
            return { position: [tx, pt.y * .8, pt.z + 13], target: [tx, pt.y * .8, pt.z], fov: 40 };
        };
        const reveal = (els, at) => tl.fromTo(els, { yPercent: 110, autoAlpha: 0 },
            { yPercent: 0, autoAlpha: 1, duration: .6, stagger: .12, ease: 'power2.out', immediateRender: false }, at);

        const tl = gsap.timeline();
        tl.fromTo(stage.querySelectorAll('.s09-sdlc__head .s09-sdlc__mask, .s09-sdlc__head .scene-title'),
            { autoAlpha: .4 }, { autoAlpha: 1, duration: .3, immediateRender: false });
        tl.add(cursor.enter(stages[0], { from: 'left' }));

        stages.forEach((li, i) => {
            const label = `s${i}`;
            tl.addLabel(label);
            tl.add(director.to(shotFor(i), { duration: 1, ease: 'power2.inOut' }), label);
            tl.to(state, { draw: (i + 1) / n, mark: i / n, duration: 1, ease: 'power2.inOut', onUpdate: apply }, label);
            tl.fromTo(li.querySelector('.s09-sdlc__num'), { autoAlpha: 0, y: 24 },
                { autoAlpha: 1, y: 0, duration: .5, ease: 'expo.out', immediateRender: false }, `${label}+=.3`);
            reveal(li.querySelectorAll('.s09-sdlc__line'), `${label}+=.4`);
            if (i > 0) tl.add(cursor.moveTo({ el: li, at: [.05, .5] }, { duration: .8 }), `${label}+=.2`);
        });

        // close the loop: marker runs 06 -> 01, camera pulls back to the whole ribbon
        tl.addLabel('loop');
        tl.to(state, { mark: 1, duration: 1.2, ease: 'power2.inOut', onUpdate: apply }, 'loop');
        tl.add(director.to(HOME, { duration: 1.2, ease: 'power2.inOut' }), 'loop');
        tl.add(cursor.moveTo(loopNote, { duration: .8 }), 'loop');
        reveal(loopNote.querySelectorAll('.s09-sdlc__line'), 'loop+=.5');
        tl.add(cursor.hover());
        tl.add(cursor.exit({ to: 'right' }));

        return {
            timeline: tl,
            static() { state.draw = 1; state.mark = 0; apply(); director.set(HOME); },
            dispose() {
                offFrame(); offTheme();
                [ribbon, ghost, beads, marker].forEach((o) => scene.remove(o));
                [geo, ghostGeo, beadGeo, markGeo, mat, ghostMat, beadMat, markMat].forEach((r) => r.dispose());
                beads.dispose();
            },
        };
    },
};
