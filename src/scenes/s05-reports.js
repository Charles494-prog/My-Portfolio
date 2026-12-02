// s05-reports: Proof A: 30+ days to 1 to 2 hours. Owned by the s05-reports scene agent (see docs/SCENE-CONTRACT.md).
// Beats (storyboard): dashboard "Monthly reports, secretariat office"; line starts high at 30+ days and drops to
// 1-2 hours while a big counter spins down; the cursor clicks "Automate" and the bars shrink to Before/Now;
// copy + secretariat closing line. Round 3: the 3D bars behind the chart are gone (they covered text). The HTML/CSS default is the end state (static mode, no-JS).
import './s05-reports.css';

export default {
    id: 's05-reports',
    title: 'Proof A: 30+ days to 1 to 2 hours',
    transition: 'turnRight',
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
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

        const io = 'power3.inOut';
        const tl = gsap.timeline();

        // Round 4 (item 30) fixes: start states are set at time 0 (immediateRender) so nothing flashes
        // in its end state, the counter renders immediately, every beat has an explicit position so the
        // cursor no longer drifts to the end of the timeline, and all motion is ease-in-out.
        tl.fromTo(title, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .6, ease: io }, 0)
            .fromTo(dash, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .7, ease: io }, .15)
            .fromTo(copy, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .6, ease: io }, 3.9)
            .fromTo(line, { strokeDashoffset: .55 }, { strokeDashoffset: 0, duration: 1.3, ease: io }, 1)
            .fromTo(counter, { v: 0 }, { v: 1, duration: 1.3, ease: io, onUpdate: renderCounter, onStart: renderCounter }, 1)
            .fromTo(area, { autoAlpha: 0 }, { autoAlpha: 1, duration: .5, ease: io }, 1.7)
            .fromTo(dot, { autoAlpha: 0, scale: 0, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: .3, ease: io }, 2.2)
            .fromTo(fillNow, { scaleX: 1 }, { scaleX: .03, duration: .8, ease: io }, 3.1)
            .add(director.to({ position: [0, .3, 10.8], target: [0, -.3, -1], fov: 40 }, { duration: 1, ease: io }), 0);
        counter.v = 0; renderCounter();

        tl.add(cursor.enter(auto, { from: isMobile ? 'bottom' : 'right' }), 1.6)
            .add(cursor.click({ onClick: (fwd) => auto.classList.toggle('is-pressed', fwd) }), 2.7)
            .add(cursor.exit({ to: 'right' }), 3.3)
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: 1, ease: io }), 3.9)
            .to({}, { duration: .4 }, 4.6);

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
