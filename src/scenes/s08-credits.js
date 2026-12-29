import './s08-credits.css';
import { SPRING, SPRING_SOFT, MOVE, DUR } from '../shell/motion.js';
import { work } from '../data/portfolio.js';
import { createReplica } from './s06-tests.replica.js';

const HOME = { position: [0, 0, 16], target: [0, 0, 0], fov: 40 };
const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b - a) * t;
const years = work.map((w) => w.start?.slice(0, 4) ?? 'College');
const since = `Since ${Math.min(...work.filter((w) => w.start).map((w) => Number(w.start.slice(0, 4))))}`;

export default {
    id: 's08-credits',
    title: 'Where I have worked',
    continuesFrom: true,
    camera: { home: HOME, handoff: 'cut' },

    mount(ctx) {
        const { gsap, stage, isStatic, reducedMotion } = ctx;
        const roll = stage.querySelector('.s08-credits__roll');
        const cards = [...stage.querySelectorAll('.s08-credits__entry')];
        const head = stage.querySelector('.s08-credits__head');
        const year = stage.querySelector('.s08-credits__year');
        const last = cards.length - 1;
        const S = { at: -1.2, list: 0 };
        year.textContent = since;

        const setYear = (text) => {
            if (year.textContent === text) return;
            year.textContent = text;
            if (!reducedMotion) gsap.fromTo(year, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: DUR.fast, ease: SPRING, overwrite: true });
        };
        const render = () => {
            const middle = roll.offsetHeight / 2;
            cards.forEach((card, i) => {
                const deep = i - S.at;
                const back = Math.max(0, deep);
                const past = clamp(-deep);
                const settle = SPRING_AT(clamp((S.list * 1.5) - i * .1));
                const home = middle - card.offsetTop - card.offsetHeight / 2;
                const y = mix(home + 105 - back * 80 + past * 210, 0, settle);
                const z = mix(110 - back * 190 + past * 420, 0, settle);
                const tilt = mix(past * -34, 0, settle);
                card.style.transform = settle >= 1 ? '' : `translate3d(0, ${y}px, ${z}px) rotateX(${tilt}deg)`;
                card.style.zIndex = String(cards.length - i);
                card.style.opacity = String(mix(back > 0 ? clamp(4.4 - back) : clamp(1.5 - past * 1.6), 1, clamp(settle * 1.6)));
card.style.setProperty('--deep', settle < 1 ? (Math.min(back, 4) * 24 * (1 - settle)).toFixed(1) : '0');
            });
            setYear(S.list > .15 ? since : years[Math.min(last, Math.max(0, Math.round(S.at)))]);
        };
        const SPRING_AT = gsap.parseEase(SPRING_SOFT);
        const F = { immediateRender: false };
        const rep = createReplica(ctx, 's08-replica');

        const tl = gsap.timeline();
        tl.fromTo(rep.plate, { scale: 1, borderRadius: 0 }, { scale: .52, borderRadius: 28, duration: .75, ease: MOVE }, 0)
            .fromTo(rep.wrap, { autoAlpha: 1 }, { autoAlpha: 0, duration: .28, ease: 'none', ...F }, .84)
            .fromTo(rep.plate, { scale: .52, yPercent: 0, rotationX: 0 }, { scale: 1.9, yPercent: 46, rotationX: -30, duration: .4, ease: 'power2.in', ...F }, .75)
            .fromTo(head, { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: DUR.slow, ease: SPRING }, 1.15)
            .fromTo(S, { at: -1.2, list: 0 }, { at: 0, duration: .9, ease: SPRING_SOFT, onUpdate: render }, 1)
            .to({}, { duration: .85 });
        for (let i = 1; i <= last; i++) {
            tl.to(S, { at: i, duration: .75, ease: MOVE, onUpdate: render }).to({}, { duration: .85 });
        }
        tl.to(S, { list: 1, duration: 1.25, ease: 'none', onUpdate: render }).to({}, { duration: .3 });
        if (!isStatic) render();

        const settleNow = () => { S.at = last; S.list = 1; render(); };
        const onResize = () => render();
        window.addEventListener('resize', onResize);

        return {
            timeline: tl,
            onEnter({ from }) { rep.build(from); render(); },
            static() {
                gsap.set(rep.wrap, { autoAlpha: 0 });
                gsap.set(head, { clearProps: 'all' });
                settleNow();
            },
            dispose() { window.removeEventListener('resize', onResize); rep.dispose(); },
        };
    },
};
