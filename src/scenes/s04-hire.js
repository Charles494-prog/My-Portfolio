// s04-hire: Why should we hire you? Owned by the s04-hire scene agent (see docs/SCENE-CONTRACT.md).
// Round 5 (items 40, 42): the part BEGINS on Part 3's end UI (the stories tray with the "seen" ring), cloned
// into a replica at the exact same rect. The tray tips back onto the desk in 3D while a full-bleed broadsheet
// drops over it; the camera pushes in on "Why Should We Hire You?"; the cursor takes the page corner and the
// front page turns to page 2, Charles's editorial "I'm glad you asked!" (Part 5 begins on that page; item 50).
import './s04-hire.css';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER } from '../shell/motion.js';

export default {
    id: 's04-hire',
    title: 'Why should we hire you?',
    continuesFrom: true,
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
    },

    mount(ctx) {
        const { gsap, cursor, director, stage, root } = ctx;
        const $ = (s) => stage.querySelector(s);
        const news = $('.s04-news'), head = $('.s04-news__head'), mast = $('.s04-news__mast');
        const sides = stage.querySelectorAll('.s04-news__side, .s04-news__strip, .s04-news__deck, .s04-news__more, .s04-news__kicker');
        const corner = $('.s04-news__corner');
        const post = $('.s04-article'), reply = $('.s04-article__head'), sub = stage.querySelectorAll('.s04-article__by, .s04-article__cols');
        const io = MOVE; // item 56: page/3D moves decelerate softly

        // Replica layer for Part 3's end state (filled in onEnter, empty on deep links / static).
        const ghost = document.createElement('div');
        ghost.className = 's04-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        root.appendChild(ghost);
        const fill = (from) => {
            ghost.replaceChildren();
            const r = from?.rectOf('.s03-belief');
            const c = r && from.clone('.s03-belief');
            if (!c) return;
            Object.assign(c.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
            ghost.appendChild(c);
        };
        const tray = () => ghost.firstElementChild;

        const tl = gsap.timeline();
        // Beat 0 (progress 0): Part 3's end, exactly. Newspaper and post hidden.
        tl.set(ghost, { autoAlpha: 1 }, 0)
            .set(post, { autoAlpha: 0 }, 0)
            .set(news, { autoAlpha: 0 }, 0);
        // Beat 1: the tray tips back onto the desk and sinks; the broadsheet falls over it from above.
        const tip = { p: 0 };
        tl.to(tip, {
            p: 1, duration: 1.1, ease: io,
            onUpdate: () => { const t = tray(); if (t) gsap.set(t, { rotateX: 62 * tip.p, scale: 1 - .3 * tip.p, y: -40 * tip.p, opacity: 1 - .85 * tip.p }); },
        }, .15)
            .fromTo(news, { autoAlpha: 1, yPercent: -105, rotateX: -14, transformPerspective: 1600, transformOrigin: '50% 0%' },
                { yPercent: 0, rotateX: 0, duration: 1.1, ease: io, immediateRender: false }, .3)
            .set(ghost, { autoAlpha: 0 }, 1.45)
            .fromTo(mast, { autoAlpha: 0, y: -10, scale: .97, transformOrigin: '50% 0%' }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, ease: SPRING }, .7)
            .fromTo(head, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: DUR.slow, ease: SPRING_SOFT }, 1)
            .fromTo(sides, { autoAlpha: 0, y: 12, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, ease: SPRING, stagger: STAGGER }, 1.2)
            // Slow push-in on the headline: the focus of the page.
            .fromTo(head, { scale: 1 }, { scale: 1.05, duration: 2, ease: 'sine.inOut', immediateRender: false }, 1.6)
            .add(director.to({ position: [0, 0, 10.6], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), .4);

        // Beat 2: the cursor takes the corner and turns the page.
        tl.add(cursor.enter(corner, { from: 'right' }), 2.2)
            .add(cursor.click(), '>')
            .addLabel('turn')
            .set(post, { autoAlpha: 1 }, 'turn')
            .to(news, { rotateY: -110, x: '-8%', transformOrigin: 'left center', duration: .9, ease: io }, 'turn')
            .to(news, { autoAlpha: 0, duration: DUR.fast, ease: EXIT }, 'turn+=.6')
            .add(cursor.exit({ to: 'right' }), 'turn+=.2')
            .fromTo(post, { scale: .96, y: 10 }, { scale: 1, y: 0, duration: DUR.slow, ease: SPRING_SOFT, immediateRender: false }, 'turn+=.2')
            .fromTo(reply, { autoAlpha: 0, y: 14, scale: .92, transformOrigin: '0% 100%' }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, ease: SPRING_POP }, 'turn+=.55')
            .fromTo(sub, { autoAlpha: 0, y: 8, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, ease: SPRING, stagger: STAGGER * 2 }, 'turn+=.75')
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), 'turn+=.4')
            .to({}, { duration: .4 });

        return {
            timeline: tl,
            onEnter({ from, direction }) {
                fill(direction > 0 ? from : null);
                if (direction > 0) { tip.p = 0; const t = tray(); if (t) gsap.set(t, { rotateX: 0, scale: 1, y: 0, opacity: 1 }); gsap.set(ghost, { autoAlpha: 1 }); }
            },
            dispose() { ghost.remove(); },
            static() { ghost.replaceChildren(); gsap.set([news, post, mast, head, sides, reply, sub, ghost], { clearProps: 'all' }); },
        };
    },
};
