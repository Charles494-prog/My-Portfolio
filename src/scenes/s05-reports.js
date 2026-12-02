// s05-reports: Proof A: 30+ days to 1 to 2 hours. Owned by the s05-reports scene agent (see docs/SCENE-CONTRACT.md).
// Beats (storyboard): dashboard "Monthly reports, secretariat office"; line starts high at 30+ days and drops to
// 1-2 hours while a big counter spins down; the cursor clicks "Automate" and the bars shrink to Before/Now;
// copy + secretariat closing line. Round 3: the 3D bars behind the chart are gone (they covered text). The HTML/CSS default is the end state (static mode, no-JS).
import './s05-reports.css';

export default {
    id: 's05-reports',
    title: 'Proof A: 30+ days to 1 to 2 hours',
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
        handoff: 'zoomIn',
    },

    mount(ctx) {
        const { gsap, cursor, director, stage, isMobile } = ctx;
        const $ = (s) => stage.querySelector(s);
        const title = $('.s05-head'), dash = $('.s05-dash'), copy = $('.s05-copy');
        const line = $('.s05-graph__line'), area = $('.s05-graph__area'), dot = $('.s05-graph__dot');
        const num = $('.s05-counter__num'), unit = $('.s05-counter__unit');
        const auto = $('.s05-auto'), fillBefore = $('.s05-fill--before'), fillNow = $('.s05-fill--now');

        // Counter: 30+ days spinning down to 1-2 hours, driven by a scrubbed proxy (reversible).
        const counter = { v: 1 };
        const renderCounter = () => {
            const v = counter.v;
            if (v <= 0.02) { num.textContent = '30+'; unit.textContent = 'days'; }
            else if (v < .8) { num.textContent = String(Math.max(1, Math.round(30 * (1 - v / .8)))); unit.textContent = 'days'; }
            else if (v < .98) { num.textContent = String(Math.max(2, Math.round(24 * (1 - (v - .8) / .18)))); unit.textContent = 'hours'; }
            else { num.textContent = '1–2'; unit.textContent = 'hours'; }
        };

        const ease = 'expo.out';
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
            .add(director.to({ position: [0, .4, 10.5], target: [0, -.4, -2], fov: 40 }, { duration: 1.4, ease: 'power3.inOut' }), '<');

        // Beat 2: the line drops sharply while the big counter spins down.
        tl.addLabel('drop', '+=.2')
            .fromTo(line, { strokeDashoffset: .55 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power3.inOut', ...ir }, 'drop')
            .fromTo(counter, { v: 0 }, { v: 1, duration: 1.4, ease: 'power3.inOut', onUpdate: renderCounter, ...ir }, 'drop')
            .fromTo(area, { autoAlpha: 0 }, { autoAlpha: 1, duration: .6, ...ir }, 'drop+=.8')
            .fromTo(dot, { autoAlpha: 0, scale: 0, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: .3, ease: 'back.out(2)', ...ir }, 'drop+=1.3');
        if (director.shake) tl.add(director.shake(.05, .3), 'drop+=.7');

        // Beat 3: cursor clicks "Automate", bars shrink to the Before/Now comparison.
        tl.add(cursor.enter(auto, { from: isMobile ? 'bottom' : 'right' }), 'drop+=.6')
            .add(cursor.hover(auto, { hold: .3 }))
            .add(cursor.click({ onClick: (fwd) => auto.classList.toggle('is-pressed', fwd) }))
            .addLabel('shrink')
            .fromTo(fillNow, { scaleX: 1 }, { scaleX: .03, duration: .9, ease: 'expo.out', ...ir }, 'shrink')
            .add(cursor.moveTo({ el: fillNow.parentElement, at: [.05, .5] }, { duration: .8 }), 'shrink+=.1')
            .add(cursor.exit({ to: 'right' }));

        // Beat 4: copy lands, closing line on the secretariat; camera settles home for the handoff.
        tl.fromTo(copy, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .7, ease, ...ir }, 'shrink+=.6')
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: 1.4, ease: 'power3.inOut' }), '<')
            .to({}, { duration: .4 }); // short hold on the finished layout

        return {
            timeline: tl,
            dispose() {
            },
            static() {
                counter.v = 1; renderCounter();
                auto.classList.remove('is-pressed');
            },
        };
    },
};
