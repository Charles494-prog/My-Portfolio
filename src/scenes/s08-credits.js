import './s08-credits.css';
import { SPRING, MOVE, DUR } from '../shell/motion.js';
import { work } from '../data/portfolio.js';
import { createReplica } from './s06-tests.replica.js';

const HOME = { position: [0, 0, 16], target: [0, 0, 0], fov: 40 };
const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b - a) * t;
const years = work.map((w) => w.start?.slice(0, 4) ?? 'College');
const since = `Since ${Math.min(...work.filter((w) => w.start).map((w) => Number(w.start.slice(0, 4))))}`;

export default {
    id: 's08-credits',
    title: 'Experience',
    continuesFrom: true,
    camera: { home: HOME, handoff: 'cut' },

    mount(ctx) {
        const { gsap, stage, isStatic, reducedMotion } = ctx;
        const roll = stage.querySelector('.s08-credits__roll');
        const cards = [...stage.querySelectorAll('.s08-credits__entry')];
        const head = stage.querySelector('.s08-credits__head');
        const year = stage.querySelector('.s08-credits__year');
        const last = cards.length - 1;
        const S = { at: -1, list: 0 };
        year.textContent = since;

        const setYear = (text) => {
            if (year.textContent === text) return;
            year.textContent = text;
            if (!reducedMotion) gsap.fromTo(year, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: DUR.fast, ease: SPRING, overwrite: true });
        };
        const render = () => {
            cards.forEach((card, i) => {
                const shown = clamp(S.at - i + 1);
                const focus = 1 - clamp(S.at - i);
                card.style.setProperty('--in', shown.toFixed(3));
                card.style.setProperty('--lit', (shown * mix(.42, 1, Math.max(focus, S.list))).toFixed(3));
            });
            setYear(S.list > .15 ? since : years[Math.min(last, Math.max(0, Math.round(S.at)))]);
        };
        const F = { immediateRender: false };
        const rep = createReplica(ctx, 's08-replica');
        const edge = document.createElement('i');
        edge.className = 's08-edge';
        rep.wrap.append(edge);
        const line = { t: 0, l: 0, w: 1, h: 1 };
        const measure = () => {
            const a = rep.wrap.getBoundingClientRect(), r = roll.getBoundingClientRect();
            Object.assign(line, { t: r.top - a.top, l: r.left - a.left, w: r.width, h: a.height, full: a.width });
        };

        const tl = gsap.timeline();
        tl.set(rep.wrap, { autoAlpha: 1 }, 0)
            .fromTo(rep.plate, { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.05, duration: 1, ease: 'power2.inOut' }, 0)
            .fromTo(edge, { autoAlpha: 0, x: () => line.full / 2, y: () => line.h * .6, width: 0 }, { autoAlpha: 1, x: 0, width: () => line.full, duration: .7, ease: 'expo.inOut' }, 0)
            .fromTo(edge, { x: 0, y: () => line.h * .6, width: () => line.full }, { x: () => line.l, y: () => line.t, width: () => line.w, duration: 1, ease: 'expo.inOut', ...F }, .7)
            .fromTo(rep.wrap, { autoAlpha: 1 }, { autoAlpha: 0, duration: .3, ease: 'none', ...F }, 1.9)
            .fromTo(head, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: DUR.slow, ease: SPRING }, 1.45)
            .fromTo(S, { at: -1, list: 0 }, { at: 0, duration: .8, ease: MOVE, onUpdate: render }, 1.45)
            .to({}, { duration: .7 });
        for (let i = 1; i <= last; i++) {
            tl.to(S, { at: i, duration: .7, ease: MOVE, onUpdate: render }).to({}, { duration: .7 });
        }
        tl.to(S, { list: 1, duration: .8, ease: MOVE, onUpdate: render }).to({}, { duration: .3 });
        if (!isStatic) render();

        const settleNow = () => { S.at = last; S.list = 1; render(); };
        const onResize = () => { measure(); render(); };
        window.addEventListener('resize', onResize);

        return {
            timeline: tl,
            onEnter({ from }) { rep.build(from); measure(); tl.invalidate(); render(); },
            static() {
                gsap.set(rep.wrap, { autoAlpha: 0 });
                gsap.set(head, { clearProps: 'all' });
                settleNow();
            },
            dispose() { window.removeEventListener('resize', onResize); rep.dispose(); },
        };
    },
};
