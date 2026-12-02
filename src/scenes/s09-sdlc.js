// s09-sdlc: How I work: my SDLC. Owned by the s09-sdlc scene agent (see docs/SCENE-CONTRACT.md).
// Centerpiece: a large flat SVG cycle with six numbered stations. The marker travels station to station;
// at each one that stage fades in on the left (only one stage visible at a time), then fades out as the
// marker moves on. After 06 the marker returns to 01, stage 01 shows again with the "06 feeds 01" note.
// No WebGL meshes (the old Mobius ribbon was removed: user found it illegible).
import './s09-sdlc.css';

const HOME = { position: [0, 0, 24], target: [0, 0, 0], fov: 40 };

export default {
    id: 's09-sdlc',
    title: 'How I work: my SDLC',
    camera: { home: HOME, handoff: 'zoomIn' },

    mount(ctx) {
        const { gsap, stage, director } = ctx;
        const root = stage.querySelector('.s09-sdlc');
        const $$ = (s) => [...root.querySelectorAll(s)];
        const stages = $$('.s09-sdlc__stage');
        const halos = $$('.s09-sdlc__halo');
        const marker = root.querySelector('.s09-sdlc__marker');
        const progress = root.querySelector('.s09-sdlc__progress');
        const note = root.querySelector('.s09-sdlc__loop');
        const n = stages.length;
        root.classList.add('is-stepped');

        // start state (stage 0 hidden; the timeline end state shows stage 01 + note)
        gsap.set(stages, { autoAlpha: 0 });
        gsap.set(halos, { autoAlpha: 0 });
        gsap.set(note, { autoAlpha: 0 });
        gsap.set(progress, { strokeDashoffset: 100 });
        gsap.set(marker, { rotation: 0, svgOrigin: '200 200' });

        const tl = gsap.timeline();
        const show = (i, at) => {
            tl.fromTo(stages[i], { autoAlpha: 0, y: 16 },
                { autoAlpha: 1, y: 0, duration: .6, ease: 'power2.inOut', immediateRender: false }, at);
            tl.fromTo(halos[i], { autoAlpha: 0, scale: .7, svgOrigin: '200 200' },
                { autoAlpha: 1, scale: 1, duration: .5, ease: 'power2.inOut', immediateRender: false }, at);
        };
        const hide = (i, at) => {
            tl.fromTo(stages[i], { autoAlpha: 1, y: 0 },
                { autoAlpha: 0, y: -12, duration: .4, ease: 'power2.inOut', immediateRender: false }, at);
            tl.fromTo(halos[i], { autoAlpha: 1 }, { autoAlpha: 0, duration: .4, immediateRender: false }, at);
        };

        tl.add(director.to(HOME, { duration: .01 }));
        // Item 32: one stop per stage (01..06); the > button advances stage by stage.
        const steps = [];
        const stop = (i) => { tl.to({}, { duration: .05 }); tl.addLabel(`stop${i}`); steps.push(`stop${i}`); };
        show(0, .3);
        tl.to({}, { duration: .6 });
        stop(0);
        for (let i = 1; i < n; i++) {
            const label = `s${i}`;
            tl.addLabel(label);
            hide(i - 1, label);
            tl.fromTo(marker, { rotation: (i - 1) * 60 }, { rotation: i * 60, svgOrigin: '200 200', duration: .8, ease: 'power2.inOut', immediateRender: false }, label);
            tl.fromTo(progress, { strokeDashoffset: 100 - ((i - 1) / n) * 100 },
                { strokeDashoffset: 100 - (i / n) * 100, duration: .8, ease: 'power2.inOut', immediateRender: false }, label);
            show(i, `${label}+=.6`);
            stop(i);
        }
        // back to 01: close the loop
        tl.addLabel('loop');
        hide(n - 1, 'loop');
        tl.fromTo(marker, { rotation: (n - 1) * 60 }, { rotation: 360, svgOrigin: '200 200', duration: 1.1, ease: 'power2.inOut', immediateRender: false }, 'loop');
        tl.fromTo(progress, { strokeDashoffset: 100 - ((n - 1) / n) * 100 },
            { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', immediateRender: false }, 'loop');
        show(0, 'loop+=.9');
        tl.fromTo(note, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power2.inOut', immediateRender: false }, 'loop+=1.3');

        return {
            timeline: tl,
            steps,
            static() { director.set(HOME); },
            dispose() { root.classList.remove('is-stepped'); },
        };
    },
};
