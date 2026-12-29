// s03-belief: "My Day" story, told on the profile (Round 7 item 49).
// Part 2 ends on Charles's profile whose avatar wears a blue story ring. This part CONTINUES on that same screen
// (a copy of s02's profile markup, aligned to Part 2's exact rect on enter; no new tray screen): the cursor clicks
// the avatar, a small menu beside it offers "View story", and the story viewer opens over the profile, growing out
// of the avatar (progress bars, avatar + name). Story 1: machine photo + "Machines are great at"; story 2: human
// photo + "People are great at". The cursor taps close; the viewer shrinks back into the avatar, whose ring is now
// grey (seen). Round 13 (item 72): stories are faster (~2.5s) and visitor-controlled like Facebook (tap left = previous,
// tap right / > = next; steps stop after each story). Item 73: after closing, the profile scrolls to the shared news
// post below the bio and the cursor presses it; that pressed card in view is the end state. Part 4 clones `.s03-belief` via ctx.handoff, so the whole end state lives inside this article.
import './s03-belief.css';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER, fromOrigin } from '../shell/motion.js';

const HOME = { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };

export default {
    id: 's03-belief',
    title: 'Belief: Machine vs Human',
    speed: 1,
    continuesFrom: true,
    camera: { home: HOME, handoff: 'cut' },

    mount(ctx) {
        const { gsap, cursor, stage, isStatic } = ctx;
        const q = (s) => stage.querySelector(s);
        const root = q('.s03-belief');
        const host = q('.s03-belief__profile');
        const scrim = q('.s03-belief__scrim');
        const viewer = q('.s03-belief__viewer');
        const close = q('.s03-belief__x');
        const bars = [...stage.querySelectorAll('.s03-belief__bars b')];
        const sM = q('.s03-belief__story--machine');
        const sH = q('.s03-belief__story--human');
        const lines = (s) => [s.querySelector('.s03-belief__h'), s.querySelector('.s03-belief__quote')];
        const fr = { immediateRender: false };
        const E = SPRING;
        const tapPrev = q('.s03-belief__tap--prev');
        const tapNext = q('.s03-belief__tap--next');

        // Copy Part 2's profile markup in its end state (bio open, everything shown). Inline styles and ids from
        // s02's animation are stripped; the skeleton and the opening chat are not part of the end state.
        const src = document.querySelector('#s02-profile .s02-profile');
        if (src && !host.firstChild) {
            const c = src.cloneNode(true);
            // Item 95: the phone app chrome stays put while the page scrolls, so it sits beside the copy, not in it.
            const chromeSrc = c.querySelector('.s02-ios');
            if (chromeSrc) { [chromeSrc, ...chromeSrc.querySelectorAll('[style]')].forEach((n) => n.removeAttribute('style')); root.append(chromeSrc); }
            c.querySelectorAll('.s02-chat, .s02-skel, h2').forEach((n) => n.remove());
            [c, ...c.querySelectorAll('*')].forEach((n) => { n.removeAttribute('id'); n.removeAttribute('style'); n.removeAttribute('aria-labelledby'); n.removeAttribute('aria-controls'); });
            c.querySelector('.s02-bio')?.classList.add('is-open');
            c.querySelector('.s02-post')?.classList.remove('is-unloved', 'is-pending');
            c.querySelectorAll('.s02-comment, .s02-compose, .s02-act').forEach((n) => n.classList.remove('is-raw', 'is-typing', 'is-focus', 'is-hover'));
            c.querySelectorAll('.s02-compose__t').forEach((n) => { n.textContent = ''; });
            host.append(c);
        }
        const avatar = host.querySelector('.s02-avatar');
        const page = host.querySelector('.s02-profile');
        const share = host.querySelector('.s02-share');
        const shareLink = host.querySelector('.s02-share__link');
        // The menu is a child of the avatar (position:absolute against it), so it cannot land anywhere else.
        const menu = document.createElement('span');
        menu.className = 's03-belief__menu';
        menu.innerHTML = '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z"/></svg>View story</span>';
        // Item 95: on a phone the avatar tap raises an iOS action sheet over the bottom of the screen instead.
        const phone = ctx.device === 'mobile';
        if (phone) {
            menu.classList.add('s03-belief__menu--sheet');
            menu.insertAdjacentHTML('beforeend', '<span>View profile picture</span><span class="s03-belief__cancel">Cancel</span>');
            root.append(menu);
        } else avatar?.append(menu);
        const viewItem = menu.firstElementChild;

        // Line the copy up pixel-for-pixel with where Part 2 left its profile (no jump on the first frame).
        const align = (from) => {
            gsap.set(host, { x: 0, y: 0 });
            const r = from?.rectOf('.s02-card');
            const me = host.querySelector('.s02-card')?.getBoundingClientRect();
            if (r?.width && me) gsap.set(host, { x: r.left - me.left, y: r.top - me.top });
        };
        // Offset from the viewer's resting centre to the avatar's centre (the viewer grows out of the ring).
        const toAvatar = () => {
            if (!avatar) return { x: 0, y: 0 };
            const a = avatar.getBoundingClientRect(), v = viewer.getBoundingClientRect();
            const vx = v.left + v.width / 2 - gsap.getProperty(viewer, 'x'), vy = v.top + v.height / 2 - gsap.getProperty(viewer, 'y');
            return { x: a.left + a.width / 2 - vx, y: a.top + a.height / 2 - vy };
        };
        let off = { x: 0, y: 0 };
        const measure = () => { off = toAvatar(); };
        // Item 73: how far the profile page must scroll so the shared post sits centred above the controls.
        let scrollY = 0;
        const measureScroll = () => {
            if (!share) { scrollY = 0; return; }
            const r = share.getBoundingClientRect();
            const cur = gsap.getProperty(page, 'y') || 0;
            const ctrl = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--controls-h')) || 72;
            let mid = (window.innerHeight - ctrl) / 2;
            // Item 95: in the phone app, centre between the nav bar and the tab bar.
            const t = phone && q('.s02-ios__top')?.getBoundingClientRect(), b = phone && q('.s02-ios__tabs')?.getBoundingClientRect();
            if (t?.height && b?.height) mid = (t.bottom + b.top) / 2;
            scrollY = Math.min(0, Math.round(cur - (r.top + r.height / 2 - mid)));
        };
        const press = (on) => share?.classList.toggle('is-pressed', on);

        const seen = (on) => root.classList.toggle('is-seen', on);
        const hov = (el) => (f) => el?.classList.toggle('is-hover', f);
        if (!isStatic) {
            seen(false); press(false);
            gsap.set(page, { y: 0 });
            gsap.set(viewer, { autoAlpha: 0, scale: .12, transformOrigin: '50% 50%' });
            gsap.set([sM, sH, scrim, menu], { autoAlpha: 0 });
            gsap.set(bars, { scaleX: 0 });
        }

        const story = (s, bar, dur = 5) => gsap.timeline()
            .fromTo(s, { autoAlpha: 0, xPercent: 8 }, { autoAlpha: 1, xPercent: 0, duration: DUR.base, ease: E, ...fr }, 0)
            .fromTo(s.querySelector('.s03-belief__photo'), { scale: 1.08 }, { scale: 1, duration: dur, ease: 'sine.inOut', ...fr }, 0)
            .fromTo(lines(s), { ...fromOrigin({ y: 10, scale: .97 }), transformOrigin: '0% 100%' }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: DUR.base, stagger: .16, ease: E, ...fr }, .2)
            .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: dur, ease: 'none', ...fr }, 0);

        const tl = gsap.timeline();
        tl.set([viewer, scrim, menu, sM, sH], { autoAlpha: 0 }, 0);
        // Beat 1: on Part 2's end screen, the cursor clicks the ringed avatar; "View story" appears beside it.
        tl.add(cursor.enter(avatar ?? root, { from: 'right' }), .3)
            .add(cursor.hover(avatar ?? root, { hold: .2, move: .3 }))
            .add(cursor.signal(hov(avatar)), '<')
            .add(cursor.click())
            .addLabel('menu')
            .add(cursor.signal((f) => avatar?.classList.toggle('is-hover', !f)), 'menu')
            .fromTo(menu, phone ? { autoAlpha: 0, yPercent: 100 } : { autoAlpha: 0, scale: .94, transformOrigin: '0% 0%' },
                phone ? { autoAlpha: 1, yPercent: 0, duration: DUR.base, ease: SPRING_SOFT, ...fr } : { autoAlpha: 1, scale: 1, duration: DUR.fast, ease: SPRING_POP, ...fr }, 'menu')
            .add(cursor.hover(viewItem, { hold: .3, move: .4 }), 'menu+=.3')
            .add(cursor.signal(hov(viewItem)), '>-.3')
            .add(cursor.click())
            .addLabel('open')
            .call(measure, null, 'open')
            .call(() => ctx.sound?.play('record'), null, 'open')
            .fromTo(menu, { autoAlpha: 1 }, phone ? { autoAlpha: 0, yPercent: 100, duration: DUR.fast, ease: EXIT, ...fr } : { autoAlpha: 0, scale: .96, duration: DUR.micro, ease: EXIT, ...fr }, 'open')
            // Beat 2: the viewer grows out of the avatar over the dimmed profile.
            .fromTo(scrim, { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.base, ease: E, ...fr }, 'open')
            .fromTo(viewer, { autoAlpha: 0, scale: .12, x: () => off.x, y: () => off.y },
                { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: DUR.slow, ease: SPRING_SOFT, ...fr }, 'open')
            .add(cursor.exit({ to: 'right' }), 'open');
        tl.addLabel('machine', 'open+=.4')
            .add(story(sM, bars[0]), 'machine');
        tl.addLabel('human', '>')
            .fromTo(sM, { autoAlpha: 1, xPercent: 0 }, { autoAlpha: 0, xPercent: -8, duration: DUR.fast, ease: EXIT, ...fr }, 'human')
            .add(story(sH, bars[1]), 'human');
        tl.addLabel('humanEnd', '>');
        // Beat 3: close; the viewer shrinks back into the avatar, whose ring is now seen (grey).
        tl.add(cursor.enter({ el: close, at: [.5, .5] }, { from: 'right' }), 'humanEnd')
            .add(cursor.click())
            .addLabel('exit')
            .call(measure, null, 'exit')
            .fromTo(viewer, { autoAlpha: 1, scale: 1, x: 0, y: 0 },
                { autoAlpha: 0, scale: .12, x: () => off.x, y: () => off.y, duration: DUR.base, ease: EXIT, ...fr }, 'exit')
            .fromTo(scrim, { autoAlpha: 1 }, { autoAlpha: 0, duration: DUR.fast, ease: EXIT, ...fr }, 'exit+=.1')
            .add(cursor.signal(seen), 'exit+=.45')
            .addLabel('scroll', 'exit+=.75')
            // Item 73: the profile scrolls down to the shared news post; the cursor clicks it (pressed = end state).
            .call(measureScroll, null, 'scroll')
            .fromTo(page, { y: 0 }, { y: () => scrollY, duration: DUR.cameraLong, ease: MOVE, ...fr }, 'scroll')
            .add(cursor.enter(shareLink ?? root, { from: 'right' }), 'scroll+=.5')
            .add(cursor.signal(hov(shareLink)), '>')
            .add(cursor.click({ onClick: (f) => { shareLink?.classList.remove('is-hover'); press(f); } }), '>+=.2')
            .add(cursor.exit({ to: 'right', duration: .45 }), '>+=.25'); // Part 4 has no narrator cursor

        // Item 72: visitor taps. Next = the shell's > (plays to the next story stop, or skips the one playing).
        // Previous = back to the start of the machine story, then play on (Facebook replays the previous story).
        const nextBtn = document.getElementById('nextScene');
        const onNext = (e) => { e.stopPropagation(); nextBtn?.click(); };
        const onPrev = (e) => {
            e.stopPropagation();
            if (tl.time() > tl.labels.humanEnd) return;
            tl.seek('machine', false);
            if (tl.paused() || !tl.isActive()) nextBtn?.click();
        };
        tapPrev?.addEventListener('click', onPrev);
        tapNext?.addEventListener('click', onNext);

        return {
            timeline: tl,
            steps: ['human', 'humanEnd'],
            autoNext: true, // item 76: the cursor clicks the shared post -> Part 4 opens by itself
            onEnter({ from, direction } = {}) { if (direction > 0) align(from); },
            static() {
                seen(true); press(true);
                gsap.set(page, { y: 0 });
                gsap.set(host, { x: 0, y: 0 });
                gsap.set([viewer, scrim, menu], { autoAlpha: 0 });
            },
            dispose() { menu.remove(); tapPrev?.removeEventListener('click', onPrev); tapNext?.removeEventListener('click', onNext); },
        };
    },
};
