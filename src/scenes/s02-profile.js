// s02-profile: Profile: View Profile. Owned by the s02-profile scene agent (see docs/SCENE-CONTRACT.md).
// Feedback item 10i + item 1: arrives from "View profile" in scene 1 -> skeleton loading -> resolves into the
// profile. Round 4 item 27: the Intro bio is cut off (no signature) until the narrated cursor clicks "See more...";
// the rest then simply expands (no typewriting). Apple-style shared eases (item 56). Item 24: See more is narrated-only.
// Item 22: opens on Part 1's final chat state; the cursor right-clicks Charles's avatar, picks "View profile"
// from a small context menu, the chat fades out, then the skeleton -> profile sequence runs unchanged.
import './s02-profile.css';
import { webChat } from './s01-web.js';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER, fromOrigin } from '../shell/motion.js';
import { statusBar } from '../shell/ios.js';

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
        const $$ = (s, root = stage) => [...root.querySelectorAll(s)];

        const chat = $('.s02-chat');
        const chatWin = $('.s02-chat .s01-win');
        const chatAv = $('.s02-chat__av--last');
        if (ctx.device !== 'mobile') webChat(chatWin);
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
        const post = $('.s02-post');
        const share = $('.s02-share');
        const like = $('.s02-act--like');
        const picker = $('.s02-react');
        const faces = $$('.s02-rx', picker) ;
        const love = $('.s02-react .s02-rx--love');
        const stats = $('.s02-post__count');
        const commentBtn = $('.s02-act--comment');
        const compose = $('.s02-compose');
        const field = $('.s02-compose__f');
        const typed = $('.s02-compose__t');
        const comment = $('.s02-comment');
        const MSG = 'Awesome! <3';
        // Item 23: the opening chat copy matches Part 1's end exactly (same greeting + timestamp text).
        const h = new Date().getHours();
        $('.s02-chat .s01-greet').textContent = h < 12 ? 'Good morning.' : h < 18 ? 'Good afternoon.' : 'Good evening.';
        $('.s02-chat .s01-time__t').textContent = `Today ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
        // Item 27: bio stays truncated (no signature) until See more is clicked; then the rest simply expands.
        const setOpen = (on) => { bio.classList.toggle('is-open', on); more.setAttribute('aria-expanded', String(on)); };
        // Item 69: Love reaction + posted comment are flags on the post; the CSS default is the end state.
        const setLoved = (on) => { post.classList.toggle('is-unloved', !on); like.setAttribute('aria-pressed', String(on)); };
        const setPosted = (on) => { post.classList.toggle('is-pending', !on); };
        const type = { n: 0 };
        const showTyped = () => { const n = Math.round(type.n); typed.textContent = MSG.slice(0, n); compose.classList.toggle('is-typing', n > 0); };
        const IO = MOVE;
        const F = { immediateRender: false };
        // Item 95: on a phone the profile lives in the social app's iOS chrome (hidden on desktop by CSS).
        const phone = ctx.device === 'mobile';
        const chrome = $('.s02-ios');
        $('.s02-ios__status').innerHTML = statusBar('9:41');
        // Bottom edge of the app's top bar and top edge of its tab bar (content must stay between them).
        const band = () => {
            const t = $('.s02-ios__top')?.getBoundingClientRect(), b = $('.s02-ios__tabs')?.getBoundingClientRect();
            return { top: t?.bottom || 16, bottom: b?.top || window.innerHeight - 96 };
        };

        if (!isStatic) {
            gsap.set(chat, { autoAlpha: 1 });
            gsap.set(menu, { autoAlpha: 0 });
            gsap.set(skel, { autoAlpha: 0 });
            gsap.set([card, intro, share], { autoAlpha: 0 });
            setOpen(false);
            setLoved(false); setPosted(false);
            if (phone) gsap.set(chrome, { autoAlpha: 0 });
        }

        // Round 7 item 47: the menu is a CHILD of Charles's last message row (position:absolute against that row,
        // see CSS), so it can only ever appear right beside the avatar inside the chat window. No measuring.
        // Round 5 item 40: line the replica up pixel-for-pixel with Part 1's window before the first frame.
        const align = (from) => {
            if (!chatWin) return;
            gsap.set(chatWin, { x: 0, y: 0 });
            const r = from?.rectOf('.s01-win');
            if (!r || !r.width) return;
            const me = chatWin.getBoundingClientRect();
            gsap.set(chatWin, { x: r.left - me.left, y: r.top - me.top });
        };

        const tl = gsap.timeline();
        // Beat 0 (item 22): the chat from Part 1; right-click Charles's avatar -> View profile -> chat fades out.
        tl.set([picker, stats, comment], { autoAlpha: 0 }, 0);
        const hov = (el) => (f) => el.classList.toggle('is-hover', f);
        tl.add(cursor.enter(chatAv, { from: 'right' }), .3)
            .add(cursor.hover(chatAv, { hold: .2, move: .3 }))
            .add(cursor.signal(hov(chatAv)), '<')
            .add(cursor.rightClick())
            .add('menu')
            .fromTo(menu, { autoAlpha: 0, scale: .94, y: 6, transformOrigin: '0% 0%' }, { autoAlpha: 1, scale: 1, y: 0, duration: DUR.fast, ease: SPRING_POP, ...F }, 'menu')
            .add(cursor.signal((f) => chatAv.classList.toggle('is-hover', !f)), 'menu')
            .add(cursor.hover(viewItem, { hold: .3, move: .4 }), 'menu+=.3')
            .add(cursor.signal(hov(viewItem)), '>-.3')
            .add(cursor.click())
            .add('chatOut')
            .fromTo(menu, { autoAlpha: 1 }, { autoAlpha: 0, scale: .96, duration: DUR.micro, ease: EXIT, ...F }, 'chatOut')
            // The chat window swings away in 3D (a card turning) while the profile skeleton turns in behind it.
            .fromTo(chatWin, { rotationY: 0, z: 0, scale: 1, transformPerspective: 1100 },
                { rotationY: -75, z: -260, scale: .9, duration: DUR.camera, ease: EXIT, ...F }, 'chatOut+=.1')
            .fromTo(chat, { autoAlpha: 1 }, { autoAlpha: 0, duration: DUR.fast, ease: EXIT, ...F }, 'chatOut+=.55')
            .add(cursor.exit({ to: 'right' }), 'chatOut+=.1')
            .fromTo(skel, { autoAlpha: 0, rotationY: 60, z: -200, transformPerspective: 1100, transformOrigin: '0% 50%' },
                { autoAlpha: 1, rotationY: 0, z: 0, duration: DUR.camera, ease: SPRING_SOFT, ...F }, 'chatOut+=.4');
        if (phone) tl.fromTo(chrome, { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.base, ease: SPRING, ...F }, 'chatOut+=.4');

        // Beat 1: skeleton holds briefly, then resolves into the profile.
        tl.fromTo(skel, { autoAlpha: 1 }, { autoAlpha: 0, duration: DUR.fast, ease: EXIT, ...F }, 'chatOut+=1.7')
            .add('open', '<')
            .fromTo(card, { ...fromOrigin({ y: 16, scale: .97 }), transformOrigin: '50% 0%' }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: DUR.slow, ease: SPRING_SOFT, ...F }, 'open')
            .fromTo(cover, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: DUR.slow, ease: SPRING, ...F }, 'open')
            .fromTo(avatar, { autoAlpha: 0, scale: .85 }, { autoAlpha: 1, scale: 1, duration: DUR.base, ease: SPRING_POP, ...F }, 'open+=.15')
            .fromTo(idText, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: DUR.base, stagger: STAGGER, ease: SPRING, ...F }, 'open+=.2')
            .fromTo(tabs, { ...fromOrigin({ y: 8, scale: .98 }), transformOrigin: '50% 0%' }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: DUR.base, ease: SPRING, ...F }, 'open+=.4');

        // Beat 2: the Intro panel rises in, bio cut off at two lines, no signature yet.
        tl.add('intro', '+=.3')
            .fromTo(intro, { ...fromOrigin({ y: 20, scale: .97 }), transformOrigin: '50% 0%' }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: DUR.slow, ease: SPRING_SOFT, ...F }, 'intro');

        // Beat 3: snappy zoom + pan onto the Intro (camera + matching DOM), cursor clicks See more, the rest expands.
        const zx = isMobile ? 0 : 4, zs = phone ? 1 : isMobile ? 1.04 : 1.12;
        // Item 69: the post is tall; lift it while zoomed so the action bar and comment box stay above the controls.
        const lift = () => {
            // Item 95: in the phone app the post simply scrolls up to sit under the nav bar (no zoom).
            if (phone) return Math.min(0, Math.round(band().top + 8 - intro.getBoundingClientRect().top));
            const r = intro.getBoundingClientRect(), vh = window.innerHeight;
            const bottom = r.top + (r.height + 64) * (.3 + .7 * zs); // +64: stats row appears after the lift
            // Item 93: on a phone the posted comment row must also clear the 64px bottom bar.
            const pad = ctx.device === 'mobile' ? 170 : 96;
            return Math.round(Math.max(-(r.top - 16), Math.min(0, vh - pad - bottom)));
        };
        tl.add('zoom', '+=.2')
            .add(director.zoomIn({ by: 4, fov: 2 }), 'zoom')
            .fromTo(card, { autoAlpha: 1, y: 0 }, { autoAlpha: .35, y: isMobile ? -10 : -20, duration: DUR.camera, ease: IO, ...F }, 'zoom')
            .fromTo(intro, { scale: 1, xPercent: 0, y: 0 }, { scale: zs, xPercent: zx, y: lift, duration: DUR.camera, ease: IO, ...F }, 'zoom')
            .add(director.panRight({ by: 2.5, duration: DUR.camera }), 'zoom+=.6')
            .fromTo(intro, { xPercent: zx }, { xPercent: zx - (isMobile ? 0 : 6), duration: DUR.camera, ease: IO, ...F }, 'zoom+=.6')
            .add(cursor.enter(more, { from: 'right' }), 'zoom+=.8')
            .add(cursor.hover({ hold: .2 }))
            .add(cursor.signal((f) => more.classList.toggle('is-hover', f)), '<')
            .add(cursor.click({ onClick: (f) => { more.classList.remove('is-hover'); if (f) gsap.set([fullP, sign], { autoAlpha: 0 }); setOpen(f); } })) // hide before it un-collapses, so it never flashes in and then fades
            .add('expand', '<+=.13')
            .fromTo([fullP, sign], { ...fromOrigin({ y: 8, scale: .98 }), transformOrigin: '0% 0%' }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: DUR.base, stagger: .1, ease: SPRING, ...F }, 'expand')
            .add(cursor.hover({ hold: .1 }), 'expand+=.1');

        // Beat 3b (item 69): hover Like -> reaction picker springs up face by face -> click Love.
        const hv = (el) => cursor.signal((f) => el.classList.toggle('is-hover', f));
        tl.add('react', '+=.9');
        // Item 95: after See more the post is taller; on the phone it scrolls on so the action bar and the comment
        // box sit above the tab bar before the Like beat.
        if (phone) {
            tl.to(intro, { y: () => {
                const cur = gsap.getProperty(intro, 'y') || 0;
                return Math.round(cur + Math.min(0, band().bottom - 24 - (intro.getBoundingClientRect().bottom + 28)));
            }, duration: DUR.base, ease: IO, ...F }, 'react');
            tl.add('react2', '>');
        }
        tl.add(cursor.moveTo(like, { duration: .6 }), phone ? 'react2' : 'react')
            .add(hv(like), '>')
            .add('pick', '+=.35')
            .fromTo(picker, { autoAlpha: 0, scale: .6, y: 8 }, { autoAlpha: 1, scale: 1, y: 0, duration: DUR.fast, ease: SPRING_POP, ...F }, 'pick')
            .fromTo(faces, { autoAlpha: 0, scale: .3, y: 10 }, { autoAlpha: 1, scale: 1, y: 0, duration: DUR.base, stagger: STAGGER, ease: SPRING_POP, ...F }, 'pick+=.05')
            .add(cursor.signal((f) => like.classList.toggle('is-hover', !f)), 'pick+=.5')
            .add(cursor.moveTo(love, { duration: .45 }), 'pick+=.5')
            .add(hv(love), '>')
            .add(cursor.click({ onClick: (f) => { setLoved(f); love.classList.toggle('is-hover', !f); } }), '>+=.25')
            .add('loved')
            .fromTo(picker, { autoAlpha: 1 }, { autoAlpha: 0, scale: .8, y: 6, duration: DUR.micro, ease: EXIT, ...F }, 'loved')
            .fromTo(like, { scale: 1 }, { scale: 1.12, duration: DUR.micro, yoyo: true, repeat: 1, ease: SPRING_POP, ...F }, 'loved')
            .fromTo(stats, { autoAlpha: 0, scale: .6 }, { autoAlpha: 1, scale: 1, duration: DUR.base, ease: SPRING_POP, ...F }, 'loved+=.1');

        // Beat 3c: click Comment -> "Awesome! <3" types in -> posts; the "<3" turns into a heart, Messenger-style.
        tl.add(cursor.moveTo(commentBtn, { duration: .5 }), '+=.4')
            .add(hv(commentBtn), '>')
            .add(cursor.click({ onClick: (f) => { commentBtn.classList.remove('is-hover'); compose.classList.toggle('is-focus', f); } }), '>+=.15')
            .add(cursor.moveTo(field, { duration: .4 }))
            .add('type')
            .fromTo(type, { n: 0 }, { n: MSG.length, duration: MSG.length * .07, ease: 'none', onUpdate: showTyped, ...F }, 'type')
            .add(cursor.signal((f) => { setPosted(f); comment.classList.toggle('is-raw', f); compose.classList.toggle('is-focus', !f); typed.textContent = f ? '' : MSG; compose.classList.toggle('is-typing', !f); }), '+=.35')
            .add('posted')
            .fromTo(comment, { autoAlpha: 0, y: 8, scale: .96, transformOrigin: '0% 0%' }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, ease: SPRING, ...F }, 'posted')
            .to(intro, { y: () => {
                const cur = gsap.getProperty(intro, 'y') || 0, r = intro.getBoundingClientRect();
                return phone ? cur : Math.round(cur + Math.max(Math.min(0, 16 - r.top), Math.min(0, window.innerHeight - 96 - r.bottom)));
            }, duration: DUR.base, ease: IO }, 'posted')
            .add(cursor.signal((f) => comment.classList.toggle('is-raw', !f)), 'posted+=.6')
            .add(cursor.exit({ to: 'right' }), 'posted+=.3');

        // Beat 4: hold to read, then zoom back out.
        tl.add(director.zoomOut({ by: 2 }), '+=1.2')
            .fromTo(card, { autoAlpha: .35, y: isMobile ? -10 : -20 }, { autoAlpha: 1, y: 0, duration: DUR.camera, ease: IO, ...F }, '<')
            .fromTo(intro, { scale: zs }, { scale: 1, xPercent: 0, y: 0, duration: DUR.camera, ease: IO, ...F }, '<')
            // Item 72: the shared news post settles in below (it sits under the fold; Part 3 scrolls to it).
            .fromTo(share, { ...fromOrigin({ y: 16, scale: .98 }), transformOrigin: '50% 0%' }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: DUR.slow, ease: SPRING_SOFT, ...F }, '<+=.3')
            .to({}, { duration: .4 });

        return {
            timeline: tl,
            onEnter({ from, direction }) { if (direction > 0) align(from); },
            static() {
                gsap.set([card, intro, share, avatar, tabs, sign, fullP, picker, stats, comment, like, ...faces, ...idText], { clearProps: 'all' });
                gsap.set(cover, { clearProps: 'clipPath' });
                setOpen(true); setLoved(true); setPosted(true);
                typed.textContent = ''; compose.classList.remove('is-typing', 'is-focus');
                gsap.set(skel, { display: 'none' });
                gsap.set(chat, { display: 'none' });
                gsap.set(chrome, { clearProps: 'all' });
            },
            dispose() {},
        };
    },
};
