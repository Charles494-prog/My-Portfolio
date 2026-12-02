// s12-contact: Contact (feedback items 6, 7).
// Beats: a notification "You have 1 new message" pops in. The cursor clicks it and the chat window opens
// (same messenger look as Scene 1): typing dots, then Charles: "So... when can I start?", then three action
// cards: resume.pdf, Copy email, Open Gmail. The cursor points at the resume, then Gmail, and leaves.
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
        const gmailLink = q('[data-action="gmail"] .s12-chat__card');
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
            .add(cursor.hover({ duration: .3 }))
            .add(cursor.click({ onClick: (fwd) => setOpen(fwd) }));

        // 3. Chat window opens; typing dots, then the message.
        tl.fromTo(chat, { autoAlpha: 0, y: 24, scale: .97 }, { autoAlpha: 1, y: 0, scale: 1, duration: .6, ease: 'expo.out' })
            .fromTo(typing, { autoAlpha: 0, display: 'none' }, { autoAlpha: 1, display: 'flex', duration: .2 })
            .to({}, { duration: 1 })
            .fromTo(typing, { autoAlpha: 1, display: 'flex' }, { autoAlpha: 0, display: 'none', duration: .15 })
            .fromTo(msg, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' }, '<')
            .to({}, { duration: .5 })
            .fromTo(actions, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out', stagger: .25 });

        // 4. Cursor points at resume, then Gmail, then leaves.
        tl.add(cursor.moveTo({ el: resumeLink, at: [.1, .5] }, { duration: .9 }))
            .add(cursor.hover({ duration: .5 }))
            .add(cursor.moveTo({ el: gmailLink, at: [.1, .5] }, { duration: .7 }))
            .add(cursor.hover({ duration: .4 }))
            .add(cursor.exit({ to: 'right', duration: .6 }));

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
