// s12-contact: Contact (feedback items 6, 7).
// Beats: a notification "You have 1 new message" pops in. The cursor clicks it and the chat window opens
// (same messenger look as Scene 1): typing dots, then Charles: "I'm ready to start right away...", then three
// action cards: resume.pdf, Copy email, Open Gmail. Item 21: the fake cursor only touches the notification and
// leaves before the actions appear; the visitor clicks the actions themselves.
// No 3D here: the chat window owns the screen and nothing may cover its text.
// End state: notification read, chat open, all actions visible.
import './s12-contact.css';

export default {
    id: 's12-contact',
    title: 'Contact: New Message',
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
        handoff: 'zoomIn',
    },

    mount(ctx) {
        const { gsap, cursor, stage, isStatic } = ctx;
        const q = (s) => stage.querySelector(s);
        const wrap = q('.s12-contact');
        const note = q('.s12-note');
        const chat = q('.s12-chat');
        const typing = q('.s12-chat__typing');
        const msg = q('.s12-chat__msg');
        const actions = [...stage.querySelectorAll('.s12-chat__action')];
        const copyBtn = q('.s12-chat__copy');
        const status = q('.s12-chat__status');
        const resumeLink = q('[data-action="resume"] .s12-chat__card');
        const revealed = [chat, msg, ...actions];

        const setOpen = (on) => {
            wrap.classList.toggle('is-open', on);
            note.setAttribute('aria-expanded', String(on));
        };
        const onNote = () => {
            setOpen(true);
            gsap.set(revealed, { clearProps: 'opacity,visibility,transform' });
            gsap.set(typing, { display: 'none' });
            resumeLink?.focus({ preventScroll: true });
        };
        let statusTimer = 0;
        const say = (text) => {
            status.textContent = text;
            clearTimeout(statusTimer);
            statusTimer = setTimeout(() => { status.textContent = ''; }, 5000);
        };
        const onCopy = async () => {
            try {
                await navigator.clipboard.writeText(copyBtn.dataset.email);
                say('Email copied. Paste it anywhere.');
            } catch {
                const range = document.createRange();
                range.selectNodeContents(copyBtn.querySelector('.s12-chat__email'));
                const sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(range);
                say('Press Ctrl+C (or Cmd+C) to copy the selected email.');
            }
        };
        note.addEventListener('click', onNote);
        copyBtn.addEventListener('click', onCopy);

        const tl = gsap.timeline({ defaults: { immediateRender: false } });
        if (!isStatic) {
            setOpen(false);
            gsap.set(note, { autoAlpha: 0, y: -30, scale: .95 });
            gsap.set([...revealed, typing], { autoAlpha: 0 });
        }

        // 1. Notification pops in, holds so it can be read.
        tl.fromTo(note, { autoAlpha: 0, y: -30, scale: .95 }, { autoAlpha: 1, y: 0, scale: 1, duration: .7, ease: 'expo.out' })
            .to({}, { duration: .6 });

        // 2. Cursor clicks it.
        tl.add(cursor.enter(note, { from: 'bottom' }))
            .add(cursor.hover(note, { duration: .3, move: .4 }))
            .add(cursor.click({ onClick: (fwd) => setOpen(fwd) }))
            .add(cursor.exit({ to: 'right', duration: .7 }));

        // 3. Chat window opens; typing dots, then the message.
        tl.fromTo(chat, { autoAlpha: 0, y: 24, scale: .97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1, ease: 'expo.out' }, '<.1')
            .fromTo(typing, { autoAlpha: 0, display: 'none' }, { autoAlpha: 1, display: 'flex', duration: .2 })
            .to({}, { duration: 1 })
            .fromTo(typing, { autoAlpha: 1, display: 'flex' }, { autoAlpha: 0, display: 'none', duration: .15 })
            .fromTo(msg, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'expo.out' }, '<')
            .to({}, { duration: .5 })
            .fromTo(actions, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out', stagger: .18 });

        // 4. Hold. The visitor takes it from here (cursor never clicks the actions).
        tl.to({}, { duration: .8 });

        const clearInline = () => {
            gsap.set([note, ...revealed], { clearProps: 'all' });
            gsap.set(typing, { display: 'none' });
        };

        return {
            timeline: tl,
            static() { setOpen(true); clearInline(); },
            dispose() {
                note.removeEventListener('click', onNote);
                copyBtn.removeEventListener('click', onCopy);
                clearTimeout(statusTimer);
                clearInline();
                setOpen(true);
            },
        };
    },
};
