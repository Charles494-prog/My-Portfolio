// s01-chat: Start: the chat. Owned by the s01-chat scene agent (see docs/SCENE-CONTRACT.md).
// Feedback items 7 + 10: app icon with badge "1" -> cursor clicks -> messaging window opens -> header "is typing..."
// -> greeting -> visitor asks "What do you do?" -> typing -> reply -> typing -> "Wanna know more about me?"
// -> cursor right-clicks Charles's avatar -> "View profile" -> click (scene 2 opens with the skeleton profile).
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
        const avatar = $('.s01-av--target');
        const menu = $('.s01-menu');
        const viewItem = $('.s01-menu__item--on');
        $('.s01-greet').textContent = greeting();
        $('.s01-time__t').textContent = `Today ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;

        let tlRef = null;
        const onOpen = () => { if (tlRef && tlRef.progress() < 1) tlRef.progress(1); };
        app.addEventListener('click', onOpen);

        const F = { immediateRender: false };
        const ff = (el, from, to) => gsap.fromTo(el, from, { ...to, ...F });
        const setTyping = (on) => { win.classList.toggle('is-typing', on); typingRow.style.display = on ? 'flex' : ''; };
        // Typing indicator on for `hold` seconds, reversible both ways.
        const typing = (hold) => gsap.timeline()
            .add(cursor.signal((f) => setTyping(f)))
            .add(cursor.signal((f) => setTyping(!f)), `+=${hold}`);
        const msgIn = (el) => ff(el, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out' });

        if (!isStatic) {
            gsap.set(win, { autoAlpha: 0, scale: .92 });
            gsap.set([m1, m2, m3, m4], { autoAlpha: 0 });
            gsap.set(badge, { scale: 0 });
            app.classList.add('is-floating');
        }

        const tl = gsap.timeline();
        // a. Icon floats; the badge pops.
        tl.add(ff(badge, { scale: 0 }, { scale: 1, duration: .45, ease: 'back.out(2.4)' }), .6);
        // b. Cursor clicks the icon; the window opens.
        tl.add(cursor.enter(app, { from: 'left', duration: 1.1 }), '+=.3')
            .add(cursor.hover({ hold: .25 }))
            .add(cursor.click({ onClick: (f) => app.setAttribute('aria-expanded', String(f)) }))
            .add('open')
            .add(ff(app, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .6, duration: .35, ease: 'power2.in' }), 'open')
            .add(ff(win, { autoAlpha: 0, scale: .92 }, { autoAlpha: 1, scale: 1, duration: .6, ease: 'expo.out' }), 'open+=.15')
            .add(cursor.exit({ to: 'right', duration: .6 }), 'open');
        // c-d. Typing, then the greeting.
        tl.add(typing(1.2), '+=.2').add(msgIn(m1));
        // e. Visitor asks.
        tl.add(msgIn(m2), '+=1.4');
        // f. Typing, reply.
        tl.add(typing(1.4), '+=.3').add(msgIn(m3));
        // g. Typing, the question.
        tl.add(typing(1), '+=1.8').add(msgIn(m4));
        // h. Cursor right-clicks the avatar, menu, View profile.
        tl.add(cursor.enter(avatar, { from: 'bottom', duration: 1 }), '+=.8')
            .add(cursor.rightClick({ onClick: (f) => avatar.classList.toggle('is-picked', f) }))
            .add(ff(menu, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: .25, ease: 'expo.out' }))
            .add(cursor.moveTo(viewItem, { duration: .6 }), '+=.2')
            .add(cursor.signal((f) => viewItem.classList.toggle('is-hover', f)))
            .add(cursor.click(), '+=.15')
            .add(cursor.exit({ to: 'right', duration: .6 }), '+=.1');
        tlRef = tl;

        return {
            timeline: tl,
            static() {
                gsap.set(app, { display: 'none' });
                gsap.set(win, { autoAlpha: 1, scale: 1 });
                gsap.set([m1, m2, m3, m4], { autoAlpha: 1, y: 0 });
                setTyping(false);
            },
            dispose() {
                app.removeEventListener('click', onOpen);
                app.classList.remove('is-floating');
            },
        };
    },
};
