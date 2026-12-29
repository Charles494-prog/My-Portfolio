import './s05-reports.css';
import { SPRING, SPRING_SOFT, MOVE, EXIT, DUR } from '../shell/motion.js';
import { createGenie } from '../shell/genie.js';
import { createDock } from '../shell/apple.js';

const DAYS = 30;
const LEFT = 2 / 24;

export default {
    id: 's05-reports',
    title: 'Receipt 1: 30 days to 1-2 hours',
    continuesFrom: true,
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
    },

    mount(ctx) {
        const { gsap, director, stage, root } = ctx;
        const $ = (s) => stage.querySelector(s);
        const eyebrow = $('.s05-eyebrow'), ink = $('.s05-title__ink'), label = $('.s05-label'), line = $('.s05-line');
        const before = $('.s05-num__old'), after = $('.s05-num__new'), ticks = $('.s05-ticks'), row = $('.s05-days');
        row.innerHTML = '<span class="s05-day"><i></i></span>'.repeat(DAYS);
        const cells = [...row.children];
        const bars = cells.map((c) => c.firstElementChild);

        const ghost = document.createElement('div');
        ghost.className = 's05-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        root.appendChild(ghost);
        const desktop = ctx.device !== 'mobile';
        const genie = createGenie(root);
        const dock = createDock(root, ['news', 'term', 'files']);
        const news = dock.app('news');
        const place = (icon) => ({ x: root.clientWidth / 2 + icon.offsetLeft + icon.offsetWidth / 2 - dock.el.offsetWidth / 2, y: root.clientHeight - 14 - dock.el.offsetHeight + icon.offsetTop + icon.offsetHeight / 2 });
        const fill = (from) => {
            ghost.replaceChildren();
            genie.clear();
            const c = from?.clone('.s04-hire');
            if (!c) return;
            const vars = getComputedStyle(from.section);
            ['--app-top', '--app-font'].forEach((k) => c.style.setProperty(k, vars.getPropertyValue(k)));
            const base = root.getBoundingClientRect();
            const r = from.section.getBoundingClientRect();
            Object.assign(c.style, { left: `${r.left - base.left}px`, top: `${r.top - base.top}px`, width: `${r.width}px`, height: `${r.height}px`, maxWidth: 'none' });
            if (!desktop) { ghost.appendChild(c); return; }
            const win = from.section.querySelector('.s04-browser').getBoundingClientRect();
            const spot = place(news);
            c.querySelectorAll('.s04-news > *').forEach((n) => n.remove());
            genie.build(c, { left: win.left - base.left, top: win.top - base.top, width: win.width, height: win.height }, { x: spot.x, y: spot.y, width: 40 });
            genie.render(0);
        };

        const F = { immediateRender: false };
        const quiet = [eyebrow, label, line, ticks];
        const OPEN = desktop ? 1.55 : .45;
        const tl = gsap.timeline();
        tl.set(ghost, { autoAlpha: 1 }, 0)
            .fromTo(quiet, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 0)
            .fromTo(ink, { yPercent: 125 }, { yPercent: 125, duration: .01 }, 0)
            .fromTo([before, after], { yPercent: 125, autoAlpha: 1 }, { yPercent: 125, autoAlpha: 1, duration: .01 }, 0)
            .fromTo(cells, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 0)
            .fromTo(bars, { scaleY: 0 }, { scaleY: 0, duration: .01 }, 0);
        if (desktop) {
            const g = { p: 0 };
            tl.fromTo(dock.el, { autoAlpha: 1, xPercent: -50, y: 120 }, { y: 0, duration: DUR.slow, ease: SPRING_SOFT }, .1)
                .fromTo(g, { p: 0 }, { p: 1, duration: .95, ease: 'none', onUpdate: () => genie.render(g.p), ...F }, .5)
                .fromTo(genie.wrap, { autoAlpha: 1 }, { autoAlpha: 0, duration: .01, ...F }, 1.45)
                .to(news, { y: -12, duration: DUR.micro, yoyo: true, repeat: 1, ease: 'power2.out' }, 1.35)
                .to(dock.el, { y: 120, duration: DUR.base, ease: EXIT }, 1.6)
                .set(dock.el, { autoAlpha: 0 }, 2.05);
        } else {
            tl.to(ghost, { yPercent: -18, scale: .9, autoAlpha: 0, duration: DUR.cameraLong, ease: MOVE }, .15);
        }
        tl.add(director.to({ position: [0, .15, 11.4], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), .2)
            .fromTo(eyebrow, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: DUR.base, ease: SPRING, ...F }, OPEN + .3)
            .fromTo(ink, { yPercent: 125 }, { yPercent: 0, duration: 1, ease: SPRING, ...F }, OPEN + .4)
            .fromTo(cells, { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.fast, stagger: .025, ...F }, OPEN + 1.1)
            .fromTo(bars, { scaleY: 0 }, { scaleY: 1, duration: .9, ease: SPRING, stagger: .045, ...F }, OPEN + 1.1)
            .fromTo([label, ticks], { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.slow, ...F }, OPEN + 1.3)
            .fromTo(before, { yPercent: 125 }, { yPercent: 0, duration: 1.2, ease: SPRING, ...F }, OPEN + 1.7)
            .addLabel('drawn', OPEN + 3.4)
            .fromTo(bars.slice(1).reverse(), { scaleY: 1 }, { scaleY: 0, duration: .8, ease: MOVE, stagger: .04, ...F }, 'drawn+=.1')
            .fromTo(bars[0], { scaleY: 1 }, { scaleY: LEFT, duration: 1, ease: MOVE, ...F }, 'drawn+=1.25')
            .fromTo(before, { yPercent: 0 }, { yPercent: -125, duration: .9, ease: MOVE, ...F }, 'drawn+=1.2')
            .fromTo(after, { yPercent: 125 }, { yPercent: 0, duration: 1.1, ease: SPRING, ...F }, 'drawn+=1.65')
            .fromTo(line, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: DUR.slow, ease: SPRING, ...F }, 'drawn+=2.3')
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), 'drawn+=2.2')
            .to({}, { duration: .8 });

        return {
            timeline: tl,
            steps: ['drawn'],
            onEnter({ from, direction }) {
                fill(direction > 0 ? from : null);
                if (direction > 0) {
                    gsap.set(ghost, { autoAlpha: 1, yPercent: 0, scale: 1 });
                    gsap.set([...quiet, ...cells], { autoAlpha: 0 });
                    gsap.set([ink, before, after], { yPercent: 125 });
                }
            },
            dispose() { ghost.remove(); genie.dispose(); dock.el.remove(); },
            static() {
                ghost.replaceChildren();
                genie.clear();
                gsap.set(dock.el, { autoAlpha: 0 });
                gsap.set([...quiet, ink, before, after, ghost, ...cells, ...bars], { clearProps: 'all' });
            },
        };
    },
};
