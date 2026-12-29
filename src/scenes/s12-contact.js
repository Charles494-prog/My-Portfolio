// s12-contact: Contact (feedback items 6, 7; Round 4 items 24, 35; Round 6 item 46: system line + email chip with Copy button).
// Round 4: Part 13 starts on Part 12's exact end (transition 'seamless'): the same desktop, terminal and macOS-style
// banner. The desktop is cloned from s11b at mount (decorative, inert); the cursor clicks the banner and the chat
// opens over the dimmed terminal. Only the contact actions are visitor-clickable (data-visitor).
// Beats: a notification "You have 1 new message" pops in. The cursor clicks it and the chat window opens
// (same messenger look as Scene 1): typing dots, then Charles: "I'm ready to start right away...", then three
// resume.pdf and one "links & contact" bubble that opens the
// shared contact popup (item 60). Item 21: the fake cursor only touches the notification and
// leaves before the actions appear; the visitor clicks the actions themselves.
// No 3D here: the chat window owns the screen and nothing may cover its text.
// End state: notification read, chat open, all actions visible.
import './s12-contact.css';
import { linksBubbleHTML, bindContactPopup } from './contact-links.js';
import { person, contact } from '../data/portfolio.js';
import { openResume } from '../shell/resume-viewer.js';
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
        // Item 60: one "links & contact" bubble after the resume; it opens the shared popup (contact-links.js).
        const thread = q('.s12-chat__thread');
        if (thread && !thread.querySelector('[data-action="links"]')) {
            const mini = '<span class="s12-chat__mini" aria-hidden="true"><img src="/img/charles.jpg" alt="" width="160" height="160"></span>';
            thread.insertAdjacentHTML('beforeend', `<div class="s12-chat__row s12-chat__msg" data-action="links">${mini}${linksBubbleHTML()}</div>`);
        }
        const unbindPopup = bindContactPopup(thread);
        const form = q('.s12-chat__composer');
        const field = q('.s12-chat__field');
        const mailNote = q('.s12-chat__mail');
        const onSend = (e) => {
            e.preventDefault();
            const text = field.value.trim();
            form.classList.toggle('is-empty', !text);
            if (!text) { mailNote.textContent = 'Write a message first.'; field.focus(); return; }
            mailNote.innerHTML = `Opening your email app. Nothing is sent until you press send there. No email app? Write to <a href="mailto:${contact.email}">${contact.email}</a>.`;
            const a = document.createElement('a');
            a.href = `mailto:${contact.email}?subject=${encodeURIComponent(`Message for ${person.first}, from your portfolio`)}&body=${encodeURIComponent(text)}`;
            a.click();
        };
        form.addEventListener('submit', onSend);
        const msgs = [...stage.querySelectorAll('.s12-chat__msg')];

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
            if (ctx.device === 'mobile') desk.classList.add('is-dark-app'); // item 95: terminal app is up, light status bar
            const deskTerm = desk.querySelector('.s11b-term');
            deskTerm?.classList.add('s12-desk-term');
            deskTerm?.classList.remove('is-waiting');
            deskTerm?.querySelectorAll('[disabled]').forEach((el) => { el.disabled = false; });
            deskTerm?.querySelector('.s11b-term__body')?.classList.add('is-run');
            const dock = desk.querySelector('.mac-dock');
            dock.removeAttribute('aria-hidden');
            dock.setAttribute('aria-label', 'Dock');
            const apps = [
                ['files', 'Files: my projects', () => { location.hash = 's10-built'; }],
                ['chat', 'Messages: write to me', () => field.focus()],
                ['notes', 'Notes: my resume', (b) => openResume(b)],
                ['term', 'Terminal: trophy case', () => { location.hash = 's11b-trophies'; }],
                ['tools', 'MyTools: my toolkit', () => { location.hash = 's11-toolkit'; }],
            ];
            apps.forEach(([key, label, run]) => {
                const old = dock.querySelector(`.mac-app--${key}`);
                const li = document.createElement('li');
                li.dataset.visitor = '';
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = old.className;
                btn.setAttribute('aria-label', label);
                btn.append(...old.querySelectorAll('svg'));
                btn.insertAdjacentHTML('beforeend', `<span class="mac-tip">${label.split(':')[0]}</span>`);
                btn.addEventListener('click', () => run(btn));
                li.append(btn);
                old.replaceWith(li);
            });
            [deskTerm, desk.querySelector('.mac-menubar')].forEach((el) => {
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
            const dock = wrap.querySelector('.mac-dock');
            if (dock) dock.inert = !on;
            wrap.classList.toggle('is-open', on);
            if (ctx.device === 'mobile') wrap.querySelector('.ios-desk')?.classList.toggle('is-dark-app', !on);
            note.setAttribute('aria-expanded', String(on));
        };
        const onNote = () => {
            setOpen(true);
            gsap.set(revealed, { clearProps: 'opacity,visibility,transform' });
            gsap.set(typing, { display: 'none' });
            resumeLink?.focus({ preventScroll: true });
        };
        note.addEventListener('click', onNote);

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
            // Item 93 mobile: the phone thread is short, so keep the newest message in view (Messenger-style).
            if (ctx.device === 'mobile') tl.call(() => { const th = chat.querySelector('.s12-chat__thread'); if (th) th.scrollTo({ top: th.scrollHeight, behavior: 'smooth' }); });
        });

        // 4. Hold. The visitor takes it from here (cursor never clicks the actions).
        tl.to({}, { duration: .8 });

        const clearInline = () => {
            gsap.set([note, ...revealed], { clearProps: 'all' });
            gsap.set(typing, { display: 'none' });
        };

        const syncTerm = () => {
            const from = src?.querySelector('.s11b-term__body'), to = wrap.querySelector('.s11b-term__body');
            if (!from || !to || isStatic) return;
            to.className = from.className;
            to.innerHTML = from.innerHTML;
            to.scrollTop = from.scrollTop;
        };

        return {
            timeline: tl,
            onEnter({ direction }) { if (direction > 0) syncTerm(); },
            static() { setOpen(true); clearInline(); },
            dispose() {
                note.removeEventListener('click', onNote);
                form.removeEventListener('submit', onSend);
                unbindPopup();
                clearInline();
                setOpen(true);
            },
        };
    },
};
