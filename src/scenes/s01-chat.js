// s01-chat: Start: the chat. Owned by the s01-chat scene agent (see docs/SCENE-CONTRACT.md).
// Feedback items 7 + 10: app icon with badge "1" -> cursor clicks -> messaging window opens -> header "is typing..."
// -> greeting -> visitor asks "What do you do?" -> typing -> reply -> typing -> "Wanna know more about me?"
// Item 22: Part 1 ends here, chat open. The right-click / View profile beat lives at the start of Part 2.
// Item 13: cursor.hover() takes the hand shape on the app icon (a button); all motion ease-in-out (Round 4).
// All DOM; the old 3D speech bubble was removed by request.
import './s01-chat.css';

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
        app.tabIndex = -1;
        app.dataset.narrated = '';

        const F = { immediateRender: false };
        const ff = (el, from, to) => gsap.fromTo(el, from, { ...to, ...F });
        const setTyping = (on) => { win.classList.toggle('is-typing', on); typingRow.style.display = on ? 'flex' : ''; };
        // Typing indicator on for `hold` seconds, reversible both ways.
        const typing = (hold) => gsap.timeline()
            .add(cursor.signal((f) => setTyping(f)))
            .add(cursor.signal((f) => setTyping(!f)), `+=${hold}`);
        const msgIn = (el) => ff(el, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power3.inOut' });

        if (!isStatic) {
            gsap.set(win, { autoAlpha: 0, scale: .92 });
            gsap.set([m1, m2, m3, m4], { autoAlpha: 0 });
            gsap.set(badge, { scale: 0 });
            app.classList.add('is-floating');
        }

        const tl = gsap.timeline();
        // a. Icon floats; the badge pops.
        tl.add(ff(badge, { scale: 0 }, { scale: 1, duration: .45, ease: 'power3.inOut' }), .6)
            .call(() => ctx.sound?.play('notify'), null, .6);
        // b. Cursor clicks the icon; the window opens.
        tl.add(cursor.enter(app, { from: 'left', duration: 1.1 }), '+=.3')
            .add(cursor.hover(app, { hold: .3, move: .4 }))
            .add(cursor.click({ onClick: (f) => app.setAttribute('aria-expanded', String(f)) }))
            .add('open')
            .add(ff(app, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .6, duration: .4, ease: 'power3.inOut' }), 'open')
            .add(ff(win, { autoAlpha: 0, scale: .92 }, { autoAlpha: 1, scale: 1, duration: .9, ease: 'power3.inOut' }), 'open+=.15')
            .add(cursor.exit({ to: 'right', duration: .6 }), 'open');
        // c-d. Typing, then the greeting.
        tl.add(typing(1.2), '+=.2').call(() => ctx.sound?.play('receive')).add(msgIn(m1));
        // e. Visitor asks.
        tl.call(() => ctx.sound?.play('sent'), null, '+=1.4').add(msgIn(m2));
        // f. Typing, reply.
        tl.add(typing(1.4), '+=.3').call(() => ctx.sound?.play('receive')).add(msgIn(m3));
        // g. Typing, the question.
        tl.add(typing(1), '+=1.8').call(() => ctx.sound?.play('receive')).add(msgIn(m4));
        // h. Hold on the question so it can be read; Part 1 ends with the chat open.
        tl.to({}, { duration: 1.2 });

        return {
            timeline: tl,
            static() {
                gsap.set(app, { display: 'none' });
                gsap.set(win, { autoAlpha: 1, scale: 1 });
                gsap.set([m1, m2, m3, m4], { autoAlpha: 1, y: 0 });
                setTyping(false);
            },
            dispose() {
                app.classList.remove('is-floating');
            },
        };
    },
};
