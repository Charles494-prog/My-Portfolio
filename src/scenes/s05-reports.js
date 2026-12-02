// s05-reports: Proof A: 30+ days to 1 to 2 hours. Owned by the s05-reports scene agent (see docs/SCENE-CONTRACT.md).
// Beats (storyboard): dashboard "Monthly reports, secretariat office"; line starts high at 30+ days and drops to
// 1-2 hours while a big counter spins down; the cursor clicks "Automate" and the bars shrink to Before/Now;
// copy + secretariat closing line. The HTML/CSS default is the end state (static mode, no-JS).
import './s05-reports.css';

const MONTHS = 12;

export default {
    id: 's05-reports',
    title: 'Proof A: 30+ days to 1 to 2 hours',
    length: 3.5,
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
        handoff: 'zoomIn',
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile } = ctx;
        const $ = (s) => stage.querySelector(s);
        const title = $('.s05-head'), dash = $('.s05-dash'), copy = $('.s05-copy');
        const line = $('.s05-graph__line'), area = $('.s05-graph__area'), dot = $('.s05-graph__dot');
        const num = $('.s05-counter__num'), unit = $('.s05-counter__unit');
        const auto = $('.s05-auto'), fillBefore = $('.s05-fill--before'), fillNow = $('.s05-fill--now');

        // 3D: a quiet row of monthly bars behind the dashboard (one InstancedMesh). Tall, then shrink after Automate.
        const geo = new THREE.BoxGeometry(.5, 1, .5);
        geo.translate(0, .5, 0);
        const mat = new THREE.MeshStandardMaterial({ color: theme.colors.machine, roughness: .6, transparent: true, opacity: isMobile ? .18 : .32 });
        const bars = new THREE.InstancedMesh(geo, mat, MONTHS);
        bars.position.set(isMobile ? -3.3 : 1, -3.2, -6);
        scene.add(bars);
        const m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3();
        const state = { h: 0 }; // 0 = tall (before), 1 = shrunk (now)
        const drawBars = () => {
            for (let i = 0; i < MONTHS; i++) {
                const tall = 5.5 + Math.sin(i * 1.7) * .6;
                // later months shrink first, so the drop reads left-to-right like the line
                const k = gsap.utils.clamp(0, 1, state.h * 1.6 - (1 - i / (MONTHS - 1)) * .6);
                pos.set((i - MONTHS / 2) * .85, 0, 0);
                scl.set(1, Math.max(.08, tall * (1 - k) + .15 * k), 1);
                m4.compose(pos, quat, scl);
                bars.setMatrixAt(i, m4);
            }
            bars.instanceMatrix.needsUpdate = true;
        };
        state.h = 1; drawBars(); // end state by default
        const offTheme = ctx.onTheme((t) => mat.color.copy(t.colors.machine));
        const offFrame = ctx.onFrame((dt, t) => { bars.rotation.y = Math.sin(t * .2) * .06; });

        // Counter: 30+ days spinning down to 1-2 hours, driven by a scrubbed proxy (reversible).
        const counter = { v: 1 };
        const renderCounter = () => {
            const v = counter.v;
            if (v <= 0.02) { num.textContent = '30+'; unit.textContent = 'days'; }
            else if (v < .8) { num.textContent = String(Math.max(1, Math.round(30 * (1 - v / .8)))); unit.textContent = 'days'; }
            else if (v < .98) { num.textContent = String(Math.max(2, Math.round(24 * (1 - (v - .8) / .18)))); unit.textContent = 'hours'; }
            else { num.textContent = '1–2'; unit.textContent = 'hours'; }
        };

        const ease = 'power2.out';
        const ir = { immediateRender: false };
        const tl = gsap.timeline();

        // Beat 1: dashboard comes in, line sits high at 30+ days.
        tl.fromTo(title, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .6, ease, ...ir })
            .fromTo(dash, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out', ...ir }, '<.15')
            .fromTo(copy, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01, ...ir }, '<')
            .fromTo(line, { strokeDashoffset: .55 }, { strokeDashoffset: .55, duration: .01, ...ir }, '<')
            .fromTo(area, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01, ...ir }, '<')
            .fromTo(dot, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01, ...ir }, '<')
            .fromTo(counter, { v: 0 }, { v: 0, duration: .01, onUpdate: renderCounter, ...ir }, '<')
            .fromTo(fillNow, { scaleX: 1 }, { scaleX: 1, duration: .01, ...ir }, '<')
            .fromTo(fillBefore, { scaleX: 1 }, { scaleX: 1, duration: .01, ...ir }, '<')
            .fromTo(state, { h: 0 }, { h: 0, duration: .01, onUpdate: drawBars, ...ir }, '<')
            .add(director.to({ position: [0, .4, 10.5], target: [0, -.4, -2], fov: 40 }, { duration: .8 }), '<');

        // Beat 2: the line drops sharply while the big counter spins down.
        tl.addLabel('drop', '+=.2')
            .fromTo(line, { strokeDashoffset: .55 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', ...ir }, 'drop')
            .fromTo(counter, { v: 0 }, { v: 1, duration: 1.4, ease: 'power2.inOut', onUpdate: renderCounter, ...ir }, 'drop')
            .fromTo(area, { autoAlpha: 0 }, { autoAlpha: 1, duration: .6, ...ir }, 'drop+=.8')
            .fromTo(dot, { autoAlpha: 0, scale: 0, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: .3, ease: 'back.out(2)', ...ir }, 'drop+=1.3');
        if (director.shake) tl.add(director.shake(.05, .3), 'drop+=.7');

        // Beat 3: cursor clicks "Automate", bars shrink to the Before/Now comparison.
        tl.add(cursor.enter(auto, { from: isMobile ? 'bottom' : 'right' }), 'drop+=.6')
            .add(cursor.hover())
            .add(cursor.click({ onClick: (fwd) => auto.classList.toggle('is-pressed', fwd) }))
            .addLabel('shrink')
            .fromTo(fillNow, { scaleX: 1 }, { scaleX: .03, duration: .9, ease: 'expo.out', ...ir }, 'shrink')
            .fromTo(state, { h: 0 }, { h: 1, duration: 1.1, ease: 'power2.inOut', onUpdate: drawBars, ...ir }, 'shrink')
            .add(cursor.moveTo({ el: fillNow.parentElement, at: [.05, .5] }, { duration: .6 }), 'shrink+=.1')
            .add(cursor.exit({ to: 'right' }));

        // Beat 4: copy lands, closing line on the secretariat; camera settles home for the handoff.
        tl.fromTo(copy, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .7, ease, ...ir }, 'shrink+=.6')
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: .8 }), '<')
            .to({}, { duration: .4 }); // short hold on the finished layout

        return {
            timeline: tl,
            dispose() {
                offFrame(); offTheme();
                scene.remove(bars); bars.dispose(); geo.dispose(); mat.dispose();
            },
            static() {
                counter.v = 1; renderCounter(); state.h = 1; drawBars();
                auto.classList.remove('is-pressed');
            },
        };
    },
};
