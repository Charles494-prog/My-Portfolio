// s01-chat: Start: the chat. Owned by the s01-chat scene agent (see docs/SCENE-CONTRACT.md).
// Feedback items 7 + 10: app icon with badge "1" -> cursor clicks -> messaging window opens -> header "is typing..."
// -> greeting -> visitor asks "What do you do?" -> typing -> reply -> typing -> "Wanna know more about me?"
// Item 22: Part 1 ends here, chat open. The right-click / View profile beat lives at the start of Part 2.
// Item 13: cursor.hover() takes the hand shape on the app icon (a button); motion uses the shared Apple-style eases (item 56).
// All DOM; the old 3D speech bubble was removed by request.
import './s01-chat.css';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER, fromOrigin } from '../shell/motion.js';

function greeting(date = new Date()) {
    const h = date.getHours();
    if (h < 12) return 'Good morning.';
    if (h < 18) return 'Good afternoon.';
    return 'Good evening.';
}

export default {
    id: 's01-chat',
    title: 'Start: the chat',
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
        handoff: 'cut',
    },

    mount(ctx) {
        const { gsap, cursor, stage, isStatic } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];

        const app = $('.s01-app');
        const badge = $('.s01-app__badge');
        const win = $('.s01-win');
        const [m1, m2, m3, m4] = $$('[data-msg]');
        const typingRow = $('.s01-row--typing');
        $('.s01-greet').textContent = greeting();
        $('.s01-time__t').textContent = `Today ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;

        // Item 24: the icon is clicked by the narrated cursor only; the visitor cannot click it.
        // Round 5 item 40: Part 1 begins on the intro screen's end UI (a static replica), then it tilts away.
        const rep = $('.s01-introrep');
        const introInner = document.querySelector('#intro .intro-inner');
        if (introInner && !rep.firstChild) {
            const c = introInner.cloneNode(true);
            c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
            rep.append(c);
        }
        const repInner = rep.firstElementChild;

        app.tabIndex = -1;
        app.dataset.narrated = '';

        const F = { immediateRender: false };
        const ff = (el, from, to) => gsap.fromTo(el, from, { ...to, ...F });
        // Round 7 item 48: Messenger-style typing. Unsent messages take no space (display:none), the typing row
        // (avatar + grey bubble with three bouncing dots) sits exactly where the next message will land, holds,
        // then the message replaces it with the receive sound. Every toggle is a reversible cursor.signal.
        const show = (el, on) => { el.style.display = on ? '' : 'none'; };
        const setTyping = (on, before) => {
            if (on && before) before.before(typingRow);
            win.classList.toggle('is-typing', on);
            typingRow.style.display = on ? 'flex' : '';
        };
        const typing = (hold, el) => gsap.timeline()
            .add(cursor.signal((f) => setTyping(f, el)))
            .add(cursor.signal((f) => { setTyping(!f, el); show(el, f); }), `+=${hold}`);
        const sent = (el) => cursor.signal((f) => show(el, f));
        const msgIn = (el) => ff(el, { ...fromOrigin({ y: 10, scale: .96 }), transformOrigin: el?.classList?.contains('s01-row--out') ? '100% 100%' : '0% 100%' }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: DUR.base, ease: SPRING_POP });

        if (!isStatic) {
            gsap.set(win, { autoAlpha: 0, scale: .92 });
            gsap.set([m1, m2, m3, m4], { autoAlpha: 0 });
            [m1, m2, m3, m4].forEach((m) => show(m, false));
            gsap.set(badge, { scale: 0 });
            gsap.set(rep, { autoAlpha: 1 });
            if (repInner) gsap.set(app, { autoAlpha: 0 });
            app.classList.add('is-floating');
        }

        // Item 95: on phones the app zooms open from its icon (iOS app launch). Rects are read when the tween first
        // renders (function values), so layout at mount time does not matter.
        const mobile = ctx.device === 'mobile';
        const rel = () => { const p = win.parentElement.getBoundingClientRect(), i = app.getBoundingClientRect(), w = win.offsetWidth, h = win.offsetHeight;
            return { x: i.left - p.left - win.offsetLeft, y: i.top - p.top - win.offsetTop, sx: i.width / w, sy: i.height / h }; };
        const openFromApp = () => ff(win,
            { autoAlpha: 1, transformOrigin: '0 0', x: () => rel().x, y: () => rel().y, scaleX: () => rel().sx, scaleY: () => rel().sy },
            { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: DUR.slow, ease: SPRING_SOFT });

        const tl = gsap.timeline();
        // 0. Intro hand-over: the intro text tilts back into depth while the app icon rises from the same spot.
        const IO = MOVE;
        if (repInner) {
            tl.add(ff(repInner, { rotationX: 0, z: 0, scale: 1, autoAlpha: 1 },
                { rotationX: 62, z: -420, scale: .7, autoAlpha: 0, duration: DUR.cameraLong, ease: IO }), .35)
                .add(ff(rep, { autoAlpha: 1 }, { autoAlpha: 0, duration: .01 }), '>');
        }
        tl.add(ff(app, { autoAlpha: 0, scale: .4, rotationX: -50, transformPerspective: 700 },
            { autoAlpha: 1, scale: 1, rotationX: 0, duration: DUR.camera, ease: SPRING_SOFT }), repInner ? .75 : 0);
        // a. Icon floats; the badge pops.
        tl.add(ff(badge, { scale: 0 }, { scale: 1, duration: DUR.base, ease: SPRING_POP }), '+=.15')
            .call(() => ctx.sound?.play('notify'), null, '<');
        // b. Cursor clicks the icon; the window opens.
        tl.add(cursor.enter(app, { from: 'left' }), '+=.3')
            .add(cursor.hover(app, { hold: .3, move: .4 }))
            .add(cursor.click({ onClick: (f) => app.setAttribute('aria-expanded', String(f)) }))
            .add('open')
            .add(ff(app, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .6, duration: DUR.fast, ease: EXIT }), 'open')
            .add(mobile ? openFromApp() : ff(win, { autoAlpha: 0, scale: .92 }, { autoAlpha: 1, scale: 1, duration: DUR.slow, ease: SPRING_SOFT }), mobile ? 'open' : 'open+=.15')
            .add(cursor.exit({ to: 'right' }), 'open');
        // c-d. Typing, then the greeting.
        tl.add(typing(1.2, m1), '+=.2').call(() => ctx.sound?.play('receive')).add(msgIn(m1));
        // e. Visitor asks (Round 5 item 39: the iPhone "message sent" cue, one per own message).
        tl.add(sent(m2), '+=1.4').call(() => ctx.sound?.play('sent')).add(msgIn(m2));
        // f. Typing, reply.
        tl.add(typing(1.1, m3), '+=.3').call(() => ctx.sound?.play('receive')).add(msgIn(m3));
        // g. Typing, the question.
        tl.add(typing(1, m4), '+=1.8').call(() => ctx.sound?.play('receive')).add(msgIn(m4));
        // h. Hold on the question so it can be read; Part 1 ends with the chat open.
        tl.to({}, { duration: 1.2 });

        return {
            timeline: tl,
            static() {
                gsap.set(app, { display: 'none' });
                gsap.set(rep, { display: 'none' });
                gsap.set(win, { autoAlpha: 1, scale: 1, x: 0, y: 0 });
                gsap.set([m1, m2, m3, m4], { autoAlpha: 1, y: 0, scale: 1 });
                [m1, m2, m3, m4].forEach((m) => show(m, true));
                setTyping(false);
            },
            dispose() {
                app.classList.remove('is-floating');
            },
        };
    },
};
