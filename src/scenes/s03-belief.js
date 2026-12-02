// s03-belief: "My Day" story (Round 4 item 28). A stories tray with Charles's avatar in a blue gradient ring,
// labelled "My Day". The cursor clicks it; a full-height story viewer opens from the ring (progress bars, avatar,
// name). Story 1: the machine photo + "Machines are great at"; story 2: the human photo + "People are great at".
// Then the cursor taps close; the viewer shrinks back into the ring, which turns "seen". DOM only, no 3D.
import './s03-belief.css';

const HOME = { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };

export default {
    id: 's03-belief',
    title: 'Belief: Machine vs Human',
    speed: 1.1,
    transition: 'flyIn',
    camera: { home: HOME, handoff: 'zoomIn' },

    mount(ctx) {
        const { gsap, cursor, director, stage, isStatic } = ctx;
        const q = (s) => stage.querySelector(s);
        const root = q('.s03-belief');
        const tray = q('.s03-belief__tray');
        const ring = q('.s03-belief__ringbtn');
        const viewer = q('.s03-belief__viewer');
        const close = q('.s03-belief__x');
        const bars = [...stage.querySelectorAll('.s03-belief__bars b')];
        const sM = q('.s03-belief__story--machine');
        const sH = q('.s03-belief__story--human');
        const lines = (s) => [s.querySelector('.s03-belief__h'), ...s.querySelectorAll('li')];
        const fr = { immediateRender: false };
        const E = 'power3.inOut';

        const reset = () => {
            root.classList.remove('is-seen');
            gsap.set(viewer, { autoAlpha: 0, scale: .2, transformOrigin: '50% 20%' });
            gsap.set([sM, sH], { autoAlpha: 0 });
            gsap.set(bars, { scaleX: 0 });
            gsap.set(tray, { autoAlpha: 1, scale: 1 });
        };
        if (!isStatic) reset();

        const seen = (on) => root.classList.toggle('is-seen', on);
        const story = (s, bar, dur = 5.2) => {
            const t = gsap.timeline();
            t.fromTo(s, { autoAlpha: 0, xPercent: 8 }, { autoAlpha: 1, xPercent: 0, duration: .5, ease: E, ...fr }, 0)
                .fromTo(s.querySelector('.s03-belief__photo'), { scale: 1.08 }, { scale: 1, duration: dur, ease: 'sine.inOut', ...fr }, 0)
                .fromTo(lines(s), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .4, stagger: .45, ease: E, ...fr }, .4)
                .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: dur, ease: 'none', ...fr }, 0);
            return t;
        };

        const tl = gsap.timeline();
        tl.fromTo(tray, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .6, ease: E, ...fr }, .1);
        // The cursor taps "My Day".
        tl.add(cursor.enter({ el: ring, at: [.5, .4] }, { from: 'right', duration: .9, ease: E }), .5)
            .add(cursor.hover(ring, { hold: .25 }))
            .add(cursor.click())
            .add(director.to({ position: [0, 0, 10.5], target: [0, 0, 0], fov: 40 }, { duration: 1, ease: E }), '<');
        // The viewer grows out of the ring; the tray recedes.
        tl.addLabel('open').call(() => ctx.sound?.play('record'), null, 'open')
            .fromTo(viewer, { autoAlpha: 0, scale: .2 }, { autoAlpha: 1, scale: 1, duration: .7, ease: E, ...fr }, 'open')
            .fromTo(tray, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .94, duration: .5, ease: E, ...fr }, 'open')
            .add(cursor.exit({ to: 'right' }), 'open');
        tl.add(story(sM, bars[0]), 'open+=.5');
        // Story 2 replaces story 1.
        tl.addLabel('human', '>')
            .fromTo(sM, { autoAlpha: 1, xPercent: 0 }, { autoAlpha: 0, xPercent: -8, duration: .5, ease: E, ...fr }, 'human')
            .add(story(sH, bars[1]), 'human');
        // The cursor taps close; the viewer shrinks back into the ring, now "seen".
        tl.add(cursor.enter({ el: close, at: [.5, .5] }, { from: 'right', duration: .7, ease: E }), '-=.6')
            .add(cursor.click())
            .addLabel('exit')
            .fromTo(viewer, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .2, duration: .6, ease: E, ...fr }, 'exit')
            .fromTo(tray, { autoAlpha: 0, scale: .94 }, { autoAlpha: 1, scale: 1, duration: .6, ease: E, ...fr }, 'exit+=.1')
            .add(cursor.signal(seen), 'exit+=.3')
            .add(director.to(HOME, { duration: 1, ease: E }), 'exit')
            .add(cursor.exit({ to: 'right' }), 'exit+=.4');

        return {
            timeline: tl,
            static() {
                seen(true);
                gsap.set(viewer, { autoAlpha: 0 });
                gsap.set(tray, { clearProps: 'all' });
            },
        };
    },
};
