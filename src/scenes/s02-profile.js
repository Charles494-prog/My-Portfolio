// s02-profile: Profile: View Profile. Owned by the s02-profile scene agent (see docs/SCENE-CONTRACT.md).
// Feedback item 10i + item 1: arrives from "View profile" in scene 1 -> skeleton loading -> resolves into the
// profile. Round 4 item 27: the Intro bio is cut off (no signature) until the narrated cursor clicks "See more...";
// the rest then simply expands (no typewriting). Snappy ease-in-out zoom/pan. Item 24: See more is narrated-only.
// Item 22: opens on Part 1's final chat state; the cursor right-clicks Charles's avatar, picks "View profile"
// from a small context menu, the chat fades out, then the skeleton -> profile sequence runs unchanged.
import './s02-profile.css';

export default {
    id: 's02-profile',
    title: 'Profile: View Profile',
    // Round 5 item 40: begins on Part 1's exact end UI (the open chat), no fade or camera trip.
    continuesFrom: true,
    camera: {
        home: { position: [0, 0, 14], target: [0, 0, 0], fov: 40 },
        handoff: 'push',
    },

    mount(ctx) {
        const { gsap, director, cursor, stage, isMobile, isStatic } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];

        const chat = $('.s02-chat');
        const chatWin = $('.s02-chat__win');
        const chatAv = $('.s02-chat__av--last');
        const menu = $('.s02-menu');
        const viewItem = $('.s02-menu__item--view');
        const skel = $('.s02-skel');
        const card = $('.s02-card');
        const cover = $('.s02-cover');
        const avatar = $('.s02-avatar');
        const idText = $$('.s02-id__text > *');
        const tabs = $('.s02-tabs');
        const intro = $('.s02-intro');
        const bio = $('.s02-bio');
        const more = $('.s02-more');
        const fullP = $('.s02-bio__full');
        const sign = $('.s02-sign');
        // Item 23: the opening chat copy matches Part 1's end exactly (same greeting + timestamp text).
        const h = new Date().getHours();
        $('.s02-chat .s01-greet').textContent = h < 12 ? 'Good morning.' : h < 18 ? 'Good afternoon.' : 'Good evening.';
        $('.s02-chat .s01-time__t').textContent = `Today ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
        // Item 27: bio stays truncated (no signature) until See more is clicked; then the rest simply expands.
        const setOpen = (on) => { bio.classList.toggle('is-open', on); more.setAttribute('aria-expanded', String(on)); };
        const IO = 'power3.inOut';
        const F = { immediateRender: false };

        if (!isStatic) {
            gsap.set(chat, { autoAlpha: 1 });
            gsap.set(menu, { autoAlpha: 0 });
            gsap.set(skel, { autoAlpha: 0 });
            gsap.set([card, intro], { autoAlpha: 0 });
            setOpen(false);
        }

        // Round 5 item 37: the context menu opens right beside Charles's avatar (inside the chat window),
        // measured at the moment it appears, flipped below/clamped so it never leaves the window.
        const frame = $('.s02-chat__frame');
        const placeMenu = () => {
            const fr = frame.getBoundingClientRect(), av = chatAv.getBoundingClientRect(), wr = chatWin.getBoundingClientRect();
            const mw = menu.offsetWidth, mh = menu.offsetHeight, gap = 6;
            let left = av.right - fr.left + gap;
            left = Math.max(wr.left - fr.left + gap, Math.min(left, wr.right - fr.left - mw - gap));
            let top = av.top - fr.top - mh - gap, origin = '0% 100%';
            if (top < wr.top - fr.top + gap) { top = av.bottom - fr.top + gap; origin = '0% 0%'; }
            Object.assign(menu.style, { left: `${left}px`, top: `${top}px`, transformOrigin: origin });
        };
        // Round 5 item 40: line the replica up pixel-for-pixel with Part 1's window before the first frame.
        const align = (from) => {
            gsap.set(chatWin, { x: 0, y: 0 });
            const r = from?.rectOf('.s01-win');
            if (!r || !r.width) return;
            const me = chatWin.getBoundingClientRect();
            gsap.set(chatWin, { x: r.left - me.left, y: r.top - me.top });
        };

        const tl = gsap.timeline();
        // Beat 0 (item 22): the chat from Part 1; right-click Charles's avatar -> View profile -> chat fades out.
        const hov = (el) => (f) => el.classList.toggle('is-hover', f);
        tl.add(cursor.enter(chatAv, { from: 'right', duration: .8 }), .3)
            .add(cursor.hover(chatAv, { hold: .2, move: .3 }))
            .add(cursor.signal(hov(chatAv)), '<')
            .add(cursor.rightClick())
            .add('menu')
            .call(placeMenu, null, 'menu')
            .fromTo(menu, { autoAlpha: 0, scale: .94, y: 6 }, { autoAlpha: 1, scale: 1, y: 0, duration: .3, ease: IO, ...F }, 'menu')
            .add(cursor.signal((f) => chatAv.classList.toggle('is-hover', !f)), 'menu')
            .add(cursor.hover(viewItem, { hold: .3, move: .4 }), 'menu+=.3')
            .add(cursor.signal(hov(viewItem)), '>-.3')
            .add(cursor.click())
            .add('chatOut')
            .fromTo(menu, { autoAlpha: 1 }, { autoAlpha: 0, duration: .2, ease: IO, ...F }, 'chatOut')
            // The chat window swings away in 3D (a card turning) while the profile skeleton turns in behind it.
            .fromTo(chatWin, { rotationY: 0, z: 0, scale: 1, transformPerspective: 1100 },
                { rotationY: -75, z: -260, scale: .9, duration: .8, ease: IO, ...F }, 'chatOut+=.1')
            .fromTo(chat, { autoAlpha: 1 }, { autoAlpha: 0, duration: .35, ease: IO, ...F }, 'chatOut+=.55')
            .add(cursor.exit({ to: 'right', duration: .5 }), 'chatOut+=.1')
            .fromTo(skel, { autoAlpha: 0, rotationY: 60, z: -200, transformPerspective: 1100, transformOrigin: '0% 50%' },
                { autoAlpha: 1, rotationY: 0, z: 0, duration: .8, ease: IO, ...F }, 'chatOut+=.4');

        // Beat 1: skeleton holds briefly, then resolves into the profile.
        tl.fromTo(skel, { autoAlpha: 1 }, { autoAlpha: 0, duration: .3, ease: IO, ...F }, 'chatOut+=1.7')
            .add('open', '<')
            .fromTo(card, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, ease: IO, ...F }, 'open')
            .fromTo(cover, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .5, ease: IO, ...F }, 'open')
            .fromTo(avatar, { autoAlpha: 0, scale: .85 }, { autoAlpha: 1, scale: 1, duration: .4, ease: IO, ...F }, 'open+=.15')
            .fromTo(idText, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .4, stagger: .06, ease: IO, ...F }, 'open+=.2')
            .fromTo(tabs, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, ease: IO, ...F }, 'open+=.4');

        // Beat 2: the Intro panel rises in, bio cut off at two lines, no signature yet.
        tl.add('intro', '+=.3')
            .fromTo(intro, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .5, ease: IO, ...F }, 'intro');

        // Beat 3: snappy zoom + pan onto the Intro (camera + matching DOM), cursor clicks See more, the rest expands.
        const zx = isMobile ? 0 : 4, zs = isMobile ? 1.04 : 1.12;
        tl.add('zoom', '+=.2')
            .add(director.zoomIn({ by: 4, fov: 2, duration: .7, ease: IO }), 'zoom')
            .fromTo(card, { autoAlpha: 1, y: 0 }, { autoAlpha: .35, y: isMobile ? -10 : -20, duration: .7, ease: IO, ...F }, 'zoom')
            .fromTo(intro, { scale: 1, xPercent: 0 }, { scale: zs, xPercent: zx, duration: .7, ease: IO, ...F }, 'zoom')
            .add(director.panRight({ by: 2.5, duration: .7, ease: IO }), 'zoom+=.6')
            .fromTo(intro, { xPercent: zx }, { xPercent: zx - (isMobile ? 0 : 6), duration: .7, ease: IO, ...F }, 'zoom+=.6')
            .add(cursor.enter(more, { from: 'right', duration: .8 }), 'zoom+=.8')
            .add(cursor.hover({ hold: .2 }))
            .add(cursor.signal((f) => more.classList.toggle('is-hover', f)), '<')
            .add(cursor.click({ onClick: (f) => { more.classList.remove('is-hover'); setOpen(f); } }))
            .add('expand')
            .fromTo([fullP, sign], { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: .45, stagger: .12, ease: IO, ...F }, 'expand')
            .add(cursor.exit({ to: 'right', duration: .5 }), 'expand+=.2');

        // Beat 4: hold to read, then zoom back out.
        tl.add(director.zoomOut({ by: 2, duration: .7, ease: IO }), '+=1.6')
            .fromTo(card, { autoAlpha: .35 }, { autoAlpha: 1, duration: .7, ease: IO, ...F }, '<')
            .fromTo(intro, { scale: zs }, { scale: 1, xPercent: 0, duration: .7, ease: IO, ...F }, '<')
            .to({}, { duration: .4 });

        return {
            timeline: tl,
            onEnter({ from, direction }) { if (direction > 0) align(from); },
            static() {
                gsap.set([card, intro, avatar, tabs, sign, fullP, ...idText], { clearProps: 'all' });
                gsap.set(cover, { clearProps: 'clipPath' });
                setOpen(true);
                gsap.set(skel, { display: 'none' });
                gsap.set(chat, { display: 'none' });
            },
            dispose() {},
        };
    },
};
