// s12-contact: Contact (feedback items 6, 7; Round 4 items 24, 35; Round 6 item 46: system line + email chip with Copy button).
// Round 4: Part 13 starts on Part 12's exact end (transition 'seamless'): the same desktop, terminal and macOS-style
// banner. The desktop is cloned from s11b at mount (decorative, inert); the cursor clicks the banner and the chat
// opens over the dimmed terminal. Only the contact actions are visitor-clickable (data-visitor).
// Beats: a notification "You have 1 new message" pops in. The cursor clicks it and the chat window opens
// (same messenger look as Scene 1): typing dots, then Charles: "I'm ready to start right away...", then three
// action cards: resume.pdf, Copy email, Open Gmail. Item 21: the fake cursor only touches the notification and
// leaves before the actions appear; the visitor clicks the actions themselves.
// No 3D here: the chat window owns the screen and nothing may cover its text.
// End state: notification read, chat open, all actions visible.
import './s12-contact.css';
import { socialItems, linkPreviewHTML, contactCardHTML } from './contact-links.js';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER } from '../shell/motion.js';

export default {
    id: 's12-contact',
    title: 'Contact: New Message',
    continuesFrom: true, // frame 0 = Part 12's end (same desktop, terminal and banner)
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
        // Item 59: socials + contact card as incoming Messenger rows, appended after the email bubble.
        const thread = q('.s12-chat__thread');
        if (thread && !thread.querySelector('[data-action="social"]')) {
            const mini = '<span class="s12-chat__mini" aria-hidden="true"><img src="/img/charles.jpg" alt="" width="160" height="160"></span>';
            const rows = [...socialItems().map((i) => linkPreviewHTML(i)), contactCardHTML()]
                .map((b) => `<div class="s12-chat__row s12-chat__msg" data-action="social">${mini}${b}</div>`).join('');
            q('.s12-chat__toast').insertAdjacentHTML('beforebegin', rows);
        }
        const msgs = [...stage.querySelectorAll('.s12-chat__msg')];
        const copyBtn = q('.s12-chat__copy');
        const status = q('.s12-chat__toast');

        // Desktop backdrop: clone s11b's finished desk, keep terminal + Dock + menu bar, drop its MyTools and banner.
        const src = document.querySelector('#s11b-trophies .mac-desk');
        if (src && !wrap.querySelector('.mac-desk')) {
            const desk = src.cloneNode(true);
            desk.querySelectorAll('.s11b-tools, .s11b-banner').forEach((el) => el.remove());
            desk.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style'));
            desk.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
            ['ssh charles@arch', 'sudo pacman -S mytrophycase', 'mytrophycase']
                .forEach((t, i) => { const c = desk.querySelectorAll('.s11b-cmd')[i]; if (c) c.textContent = t; });
            const menuName = desk.querySelector('.s11b-menu-app');
            if (menuName) menuName.textContent = 'Terminal';
            desk.querySelector('.s11b-dock-tools')?.classList.remove('is-running');
            desk.querySelector('.s11b-dock-term')?.classList.add('is-running');
            const deskTerm = desk.querySelector('.s11b-term');
            deskTerm?.classList.add('s12-desk-term');
            [deskTerm, desk.querySelector('.mac-menubar'), desk.querySelector('.mac-dock')].forEach((el) => {
                if (!el) return;
                el.setAttribute('aria-hidden', 'true');
                el.inert = true;
            });
            const area = desk.querySelector('.mac-area');
            area.append(note, chat);
            wrap.append(desk);
            wrap.classList.add('has-desk');
            const tb = deskTerm?.querySelector('.s11b-term__body');
            if (tb) requestAnimationFrame(() => { tb.scrollTop = tb.scrollHeight; });
        }
        const resumeLink = q('[data-action="resume"] .s12-chat__file');
        const revealed = [chat, ...msgs];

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
        let copiedTimer = 0;
        const markCopied = () => {
            copyBtn.classList.add('is-copied');
            copyBtn.setAttribute('aria-label', 'Copied');
            clearTimeout(copiedTimer);
            copiedTimer = setTimeout(() => { copyBtn.classList.remove('is-copied'); copyBtn.setAttribute('aria-label', 'Copy email address'); }, 2500);
        };
        const onCopy = async () => {
            try {
                await navigator.clipboard.writeText(copyBtn.dataset.email);
                markCopied();
                say('Copied.');
            } catch {
                const range = document.createRange();
                range.selectNodeContents(q('.s12-chat__email'));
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
            gsap.set([...revealed, typing], { autoAlpha: 0 });
        }

        // 1-2. The banner is already up (Part 12 ended on it). Cursor clicks it.
        tl.to({}, { duration: .3 })
            .add(cursor.enter(note, { from: 'bottom', duration: .6 }))
            .add(cursor.hover(note, { duration: .3, move: .4 }))
            .add(cursor.click({ onClick: (fwd) => setOpen(fwd) }))
            .add(cursor.exit({ to: 'right', duration: DUR.base }));

        // 3. Chat window opens; typing dots, then the message.
        // Item 53: no fade. macOS-style window open: the chat scales out of the banner it was launched from
        // (origin = banner centre), fully opaque, then settles with a small spring.
        const originFromNote = () => {
            chat.style.transform = '';
            const c = chat.getBoundingClientRect();
            const n = note.getBoundingClientRect();
            if (c.width < 2 || n.width < 2) return '50% 0%';
            return `${n.left + n.width / 2 - c.left}px ${n.top + n.height / 2 - c.top}px`;
        };
        tl.set(chat, { transformOrigin: originFromNote, autoAlpha: 1, scale: .06, borderRadius: 28 }, '<.1')
            .to(chat, { keyframes: [
                { scale: 1.015, borderRadius: 14, duration: DUR.base, ease: SPRING },
                { scale: 1, duration: DUR.fast, ease: SPRING_SOFT },
            ] })
            .set(chat, { clearProps: 'borderRadius' });

        // Item 58: Messenger-style run. Each message is preceded by the typing bubble, then springs up out of
        // its tail (bottom-left origin) with SPRING_POP. No opacity fades: elements appear at full opacity.
        const pop = { transformOrigin: '0% 100%' };
        msgs.forEach((m, i) => {
            tl.set(typing, { display: 'flex', visibility: 'visible', opacity: 1, ...pop }, i ? '+=.35' : undefined)
                .fromTo(typing, { scale: .4 }, { scale: 1, duration: DUR.fast, ease: SPRING_POP }, '<')
                .to({}, { duration: i ? .6 : .8 })
                .set(typing, { display: 'none' })
                .set(m, { visibility: 'visible', opacity: 1, ...pop }, '<')
                .fromTo(m, { scale: .3, y: 8 }, { scale: 1, y: 0, duration: DUR.base, ease: SPRING_POP, onStart: () => ctx.sound?.play?.('receive') }, '<');
        });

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
                clearTimeout(copiedTimer);
                clearInline();
                setOpen(true);
            },
        };
    },
};
