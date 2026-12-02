// s09-sdlc: How I work: my SDLC. Owned by the s09-sdlc scene agent (see docs/SCENE-CONTRACT.md).
// Centerpiece: a large flat SVG cycle with six numbered stations. The marker travels station to station;
// at each one that stage fades in on the left (only one stage visible at a time), then fades out as the
// marker moves on. After 06 the marker returns to 01, stage 01 shows again with the "06 feeds 01" note.
// No WebGL meshes (the old Mobius ribbon was removed: user found it illegible).
import './s09-sdlc.css';
import { SPRING, SPRING_POP, MOVE, EXIT, DUR } from '../shell/motion.js';

// Round 5 item 40: a faithful, frozen replica of the previous part's END UI. Computed styles are inlined so
// the copy looks identical outside its own section's id-scoped CSS; it is placed at the original's rect.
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

const HOME = { position: [0, 0, 24], target: [0, 0, 0], fov: 40 };

export default {
    id: 's09-sdlc',
    title: 'How I work: my SDLC',
    continuesFrom: true, // begins on Part 8's final credits list, then tilts it away into the loop
    camera: { home: HOME, handoff: 'zoomIn' },

    mount(ctx) {
        const { gsap, stage, director, root: section } = ctx;
        const root = stage.querySelector('.s09-sdlc');
        const $$ = (s) => [...root.querySelectorAll(s)];
        const stages = $$('.s09-sdlc__stage');
        const halos = $$('.s09-sdlc__halo');
        const marker = root.querySelector('.s09-sdlc__marker');
        const progress = root.querySelector('.s09-sdlc__progress');
        const note = root.querySelector('.s09-sdlc__loop');
        const n = stages.length;
        root.classList.add('is-stepped');
        const head = root.querySelector('.s09-sdlc__head');
        const ring = root.querySelector('.s09-sdlc__ring');

        // Replica layer: holds Part 8's end UI (the full credits list) for the opening frame.
        const ghost = document.createElement('div');
        ghost.className = 's09-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        Object.assign(ghost.style, { position: 'absolute', inset: '0', zIndex: '2', pointerEvents: 'none', perspective: '1100px' });
        section.appendChild(ghost);
        const onEnter = ({ from }) => {
            ghost.replaceChildren();
            const src = from?.section.querySelector('.s08-credits');
            if (src) ghost.appendChild(replicaOf(src, section));
        };

        // start state (stage 0 hidden; the timeline end state shows stage 01 + note)
        gsap.set(stages, { autoAlpha: 0 });
        gsap.set(halos, { autoAlpha: 0 });
        gsap.set(note, { autoAlpha: 0 });
        gsap.set(progress, { strokeDashoffset: 100 });
        gsap.set(marker, { rotation: 0, svgOrigin: '200 200' });

        const tl = gsap.timeline();
        const T0 = 1.1; // hand-over length
        const E = MOVE;
        // Hand-over: the credits list tips back and sinks away like the last frame of a film reel, while the
        // loop swings forward out of depth and the title rises in its place.
        tl.fromTo(ghost, { autoAlpha: 1, rotationX: 0, z: 0, yPercent: 0 },
            { autoAlpha: 0, rotationX: 38, z: -260, yPercent: -12, transformOrigin: '50% 40%', duration: T0, ease: E }, 0)
            .fromTo(ring, { autoAlpha: 0, scale: .55, rotation: -120, transformPerspective: 1100, rotationY: 50 },
                { autoAlpha: 1, scale: 1, rotation: 0, rotationY: 0, duration: T0, ease: E }, .2)
            .fromTo(head, { autoAlpha: 0, y: 28, scale: .96, transformOrigin: '50% 100%' }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING }, .45);
        const show = (i, at) => {
            tl.fromTo(stages[i], { autoAlpha: 0, y: 16, scale: .94, transformOrigin: '50% 50%' },
                { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, ease: SPRING_POP, immediateRender: false }, at);
            tl.fromTo(halos[i], { autoAlpha: 0, scale: .7, svgOrigin: '200 200' },
                { autoAlpha: 1, scale: 1, duration: DUR.base, ease: SPRING_POP, immediateRender: false }, at);
        };
        const hide = (i, at) => {
            tl.fromTo(stages[i], { autoAlpha: 1, y: 0 },
                { autoAlpha: 0, y: -12, scale: .96, duration: DUR.fast, ease: EXIT, immediateRender: false }, at);
            tl.fromTo(halos[i], { autoAlpha: 1 }, { autoAlpha: 0, duration: DUR.fast, ease: EXIT, immediateRender: false }, at);
        };

        tl.add(director.to(HOME, { duration: .01 }), 0);
        // Item 62: no per-stage steps; > skips the whole part. Short holds keep each stage readable.
        const stop = () => { tl.to({}, { duration: .9 }); };
        show(0, T0 + .2);
        tl.to({}, { duration: .6 });
        stop(0);
        for (let i = 1; i < n; i++) {
            const label = `s${i}`;
            tl.addLabel(label);
            hide(i - 1, label);
            tl.fromTo(marker, { rotation: (i - 1) * 60 }, { rotation: i * 60, svgOrigin: '200 200', duration: DUR.slow, ease: SPRING, immediateRender: false }, label);
            tl.fromTo(progress, { strokeDashoffset: 100 - ((i - 1) / n) * 100 },
                { strokeDashoffset: 100 - (i / n) * 100, duration: DUR.slow, ease: SPRING, immediateRender: false }, label);
            show(i, `${label}+=.6`);
            stop(i);
        }
        // back to 01: close the loop
        tl.addLabel('loop');
        hide(n - 1, 'loop');
        tl.fromTo(marker, { rotation: (n - 1) * 60 }, { rotation: 360, svgOrigin: '200 200', duration: DUR.camera, ease: MOVE, immediateRender: false }, 'loop');
        tl.fromTo(progress, { strokeDashoffset: 100 - ((n - 1) / n) * 100 },
            { strokeDashoffset: 0, duration: DUR.camera, ease: MOVE, immediateRender: false }, 'loop');
        show(0, 'loop+=.9');
        tl.fromTo(note, { autoAlpha: 0, y: 12, scale: .94, transformOrigin: '50% 100%' }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'loop+=1.3');

        // Item 62: the visitor can click any station to jump to that stage (outside the timeline).
        const nodes = $$('.s09-sdlc__node');
        let current = 0;
        const mark = (i) => nodes.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
        const jump = (i) => {
            if (tl.progress() < 1) tl.progress(1);
            if (i === current && gsap.getProperty(stages[i], 'autoAlpha') > .5) return;
            current = i; mark(i);
            gsap.killTweensOf([...stages, ...halos, marker, progress]);
            stages.forEach((s, k) => { if (k !== i) gsap.to(s, { autoAlpha: 0, y: -12, scale: .96, duration: DUR.fast, ease: EXIT }); });
            halos.forEach((h, k) => { if (k !== i) gsap.to(h, { autoAlpha: 0, duration: DUR.fast, ease: EXIT }); });
            gsap.fromTo(stages[i], { autoAlpha: 0, y: 16, scale: .94 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, ease: SPRING_POP, delay: .12 });
            gsap.fromTo(halos[i], { autoAlpha: 0, scale: .7, svgOrigin: '200 200' }, { autoAlpha: 1, scale: 1, duration: DUR.base, ease: SPRING_POP, delay: .12 });
            const from = gsap.getProperty(marker, 'rotation') % 360;
            const to = i * 60;
            gsap.fromTo(marker, { rotation: from }, { rotation: to, svgOrigin: '200 200', duration: DUR.slow, ease: SPRING });
            gsap.to(progress, { strokeDashoffset: i === 0 ? 0 : 100 - (i / n) * 100, duration: DUR.slow, ease: SPRING });
        };
        nodes.forEach((b, i) => b.addEventListener('click', () => jump(i)));
        tl.eventCallback('onComplete', () => { current = 0; mark(0); });
        tl.eventCallback('onUpdate', () => { if (tl.progress() < 1) nodes.forEach((b) => b.removeAttribute('aria-current')); });

        return {
            timeline: tl,
            onEnter,
            static() { mark(0); director.set(HOME); ghost.replaceChildren(); gsap.set([ring, head], { clearProps: 'all' }); },
            dispose() { root.classList.remove('is-stepped'); ghost.remove(); },
        };
    },
};
