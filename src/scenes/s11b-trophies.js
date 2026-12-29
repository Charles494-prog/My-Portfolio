// s11b-trophies: Trophy Case (Round 4 item 35).
// Beats: the cursor closes MyTools; the desktop again; it opens Terminal from the Dock; types `ssh charles@arch`,
// `sudo pacman -S mytrophycase` (install output), then `mytrophycase`, which prints every achievement. While the
// terminal is still up, a macOS-style banner slides in ("You have 1 new message"); s12-contact starts on that
// exact banner (transition 'seamless') and the cursor clicks it there. All text is real DOM; no 3D.
import './s11b-trophies.css';
import { phoneDesk, originAt } from './ios-desk.js';
import { createArt, createShell, FRAME_COUNT } from './s11b-shell.js';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER } from '../shell/motion.js';

const HOME = { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };

export default {
    id: 's11b-trophies',
    title: 'Trophy Case',
    continuesFrom: true, // Round 5 item 40: frame 0 = Part 11's end (MyTools open, Software expanded) on the same desktop
    camera: { home: HOME, handoff: 'zoomOut' },

    mount(ctx) {
        const { gsap, cursor, stage, isStatic } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];
        // Item 95: on phones the desktop is an iPhone home screen and Terminal a full-screen app with a key bar.
        const desk = $('.mac-desk');
        const mobile = phoneDesk(desk, ctx);
        const shell = createShell($('.s11b-term'));
        const drawArt = createArt($('.s11b-art'));
        drawArt(.99);
        const darkApp = (on) => { if (mobile) desk.classList.toggle('is-dark-app', on); };
        // Round 5 item 40: the MyTools window at frame 0 is a faithful replica of Part 11's END (real skill menu,
        // stars, Software expanded), cloned from Part 11's section. Decorative + inert; the cursor closes it.
        const placeholder = $('.s11b-tools');
        const srcApp = ctx.prevSection?.querySelector('.s11-app');
        let syncTools = () => {};
        if (srcApp && placeholder) {
            const c = srcApp.cloneNode(true);
            c.removeAttribute('id'); c.removeAttribute('tabindex'); c.removeAttribute('aria-label');
            c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
            [c, ...c.querySelectorAll('[style]')].forEach((n) => n.removeAttribute('style'));
            // Item 91: carry the visitor's ACTUAL accordion state (e.g. Networking open), read from Part 11's live
            // DOM, so frame 0 matches what was on screen. Narrated default (Software) only without a source row.
            // Mount runs at page load, so this is re-run in onEnter (forward) to pick up what the visitor changed.
            syncTools = () => {
                const srcRows = [...srcApp.querySelectorAll('.s11-skill__row')];
                c.querySelectorAll('.s11-skill__row').forEach((b, i) => {
                    const src = srcRows[i];
                    const open = src ? src.getAttribute('aria-expanded') === 'true' : i === 0;
                    b.setAttribute('aria-expanded', String(open));
                    const panel = b.nextElementSibling;
                    if (panel) panel.hidden = !open;
                });
                const srcNerd = [...srcApp.querySelectorAll('.s11-nerd')];
                c.querySelectorAll('.s11-nerd').forEach((b, i) => {
                    const open = srcNerd[i]?.getAttribute('aria-expanded') === 'true';
                    b.setAttribute('aria-expanded', String(open));
                    const panel = b.nextElementSibling;
                    if (panel?.classList.contains('s11-stack')) panel.hidden = !open;
                });
                const scrolls = (n) => [...n.querySelectorAll('.s11-app__body, .s11-pane, .s11-stack')];
                const from = scrolls(srcApp).map((n) => n.scrollTop);
                requestAnimationFrame(() => scrolls(c).forEach((n, i) => { n.scrollTop = from[i]; }));
            };
            syncTools();
            c.querySelectorAll('button, a, [tabindex]').forEach((n) => n.setAttribute('tabindex', '-1'));
            c.classList.add('s11b-tools');
            c.querySelector('.mac-close')?.classList.add('s11b-tools__close');
            c.setAttribute('aria-hidden', 'true');
            c.inert = true;
            placeholder.replaceWith(c);
        }
        const tools = $('.s11b-tools');
        const toolsClose = mobile ? $('.s11b-tools__close') : $('.s11b-tools .mac-lights')?.children[1] ?? $('.s11b-tools__close');
        const dockTools = $('.s11b-dock-tools');
        const dockTerm = $('.s11b-dock-term');
        const menuApp = $('.s11b-menu-app');
        const term = $('.s11b-term');
        const body = $('.s11b-term__body');
        const banner = $('.s11b-banner');
        const cmds = $$('.s11b-cmd');
        const full = cmds.map((c) => c.textContent);
        // Gag (user): sudo asks for a password and it is typed in plain sight.
        const pw = $('.s11b-pw'); const pwFull = pw?.textContent ?? ''; const pwLine = pw?.closest('.s11b-ln');
        const lines = $$('.s11b-term__body > *');
        const barFill = $('.s11b-bar__track b');
        const fr = { immediateRender: false };
        const io = SPRING;
        // Item 94: on phones the short terminal overflows, and lines not yet printed (visibility:hidden) still take
        // space, so scrolling to scrollHeight showed an empty screen and the trophy case all at once. Scroll to the
        // last line actually shown instead. Desktop keeps scrollHeight (unchanged).
        const toBottom = () => {
            let last = null;
            for (const el of body.querySelectorAll('.s11b-ln, .s11b-case > h3, .s11b-case dl > div')) { if (getComputedStyle(el).visibility !== 'hidden' && el.offsetHeight) last = el; }
            if (!last) { body.scrollTop = 0; return; }
            const b = body.getBoundingClientRect(); const r = last.getBoundingClientRect();
            body.scrollTop = Math.max(0, body.scrollTop + r.bottom - b.bottom + 12);
        };
        const art = $('.s11b-art');
        const caseEl = $('.s11b-case');
        let loop = null;
        const stopLoop = () => { loop?.kill(); loop = null; };
        const startLoop = () => {
            stopLoop();
            const p = { n: FRAME_COUNT - .01 };
            loop = gsap.timeline({ repeat: 2, onUpdate: () => { if (term.classList.contains('is-used') || document.activeElement === shell.field) stopLoop(); else drawArt(p.n); } })
                .fromTo(p, { n: FRAME_COUNT }, { n: FRAME_COUNT * 2 - .01, duration: FRAME_COUNT * 2.6, ease: 'none' });
        };
        const ready = (on) => { shell.enable(on); if (on && !isStatic) startLoop(); else stopLoop(); };
        // Item 94: on phones the trophy case prints row by row (each heading and entry), scrolling as it goes,
        // instead of three whole blocks landing at once. Desktop keeps its block stagger.
        const caseRows = mobile
            ? [...caseEl.querySelectorAll(':scope > h3, :scope > dl > div')]
            : [...caseEl.children];
        const menu = (name) => () => { menuApp.textContent = name; };

        if (!isStatic) {
            shell.enable(false);
            body.classList.remove('is-run');
            cmds.forEach((c) => { c.textContent = ''; });
            if (pw) pw.textContent = '';
            gsap.set(term, { autoAlpha: 0, scale: .9, y: 40 });
            gsap.set(lines, { autoAlpha: 0 });
            gsap.set(banner, { autoAlpha: 0, x: 40 });
            gsap.set(barFill, { scaleX: 0 });
            if (mobile) gsap.set(caseRows, { autoAlpha: 0 });
        }

        // Typing: a proxy counter writes a growing slice, so scrubbing back un-types cleanly.
        const type = (i, dur) => {
            const p = { n: 0 };
            return gsap.fromTo(p, { n: 0 }, {
                n: full[i].length, duration: dur, ease: 'none', ...fr,
                onUpdate: () => { cmds[i].textContent = full[i].slice(0, Math.round(p.n)); toBottom(); },
            });
        };
        const show = (els, gap = .08) => gsap.fromTo(els, { autoAlpha: 0 }, {
            autoAlpha: 1, duration: .12, stagger: gap, ease: 'power1.out', ...fr, onUpdate: toBottom,
        });
        const lineOf = (el) => el.closest('.s11b-ln');
        const [ssh, pac, run] = cmds.map(lineOf);
        const afterSsh = lines.slice(lines.indexOf(ssh) + 1, lines.indexOf(pac));
        const afterPac = lines.slice(lines.indexOf(pac) + 1, lines.indexOf(run)).filter((l) => l !== pwLine);
        const typePw = () => { const p = { n: 0 }; return gsap.fromTo(p, { n: 0 }, { n: pwFull.length, duration: .9, ease: 'none', ...fr, onUpdate: () => { if (pw) pw.textContent = pwFull.slice(0, Math.round(p.n)); toBottom(); } }); };
        const reel = { n: 0 };
        const afterRun = lines.slice(lines.indexOf(run) + 1);

        const tl = gsap.timeline({ defaults: { ease: io } });

        // 1. Close MyTools.
        tl.add(cursor.enter({ x: .6, y: .8 }, { from: 'bottom', duration: .6 }), .15)
            .add(cursor.moveTo(toolsClose, { duration: DUR.slow }))
            .add(cursor.click({ onClick: (fwd) => { toolsClose.classList.toggle('is-pressed', fwd); } }))
            .fromTo(tools, { autoAlpha: 1, scaleX: 1, scaleY: 1, rotationX: 0, transformPerspective: 1200, transformOrigin: originAt(tools, dockTools) },
                { scaleX: .06, scaleY: .04, rotationX: mobile ? 0 : -24, duration: mobile ? DUR.base : .7, ease: MOVE, ...fr })
            .fromTo(tools, { opacity: 1 }, { opacity: 0, duration: .16, ease: 'none', ...fr }, '>-.16')
            .set(tools, { autoAlpha: 0 })
            .call(menu('Finder'), null, '<');

        // 2. Open Terminal from the Dock.
        tl.add(cursor.hover(dockTerm, { move: .7, hold: .2 }))
            .add(cursor.click({ onClick: (fwd) => { dockTerm.classList.toggle('is-running', fwd); dockTerm.classList.toggle('is-hover', fwd); darkApp(fwd); } }))
            .to(dockTerm, { y: -12, duration: DUR.micro, yoyo: true, repeat: 1, ease: 'power2.out' })
            .call(menu('Terminal'), null, '<.2')
            .fromTo(term, mobile ? { autoAlpha: 0, scale: .08, y: 0, transformOrigin: originAt(term, dockTerm) } : { autoAlpha: 0, scale: .9, y: 40 },
                { autoAlpha: 1, scale: 1, y: 0, duration: DUR.slow, ease: mobile ? SPRING_SOFT : SPRING_POP, ...fr }, '<.1')
            .add(cursor.exit({ to: 'right', duration: .5 }), '<')
            .call(() => dockTerm.classList.remove('is-hover'));

        // 3. ssh, install, run.
        tl.add(show(ssh, 0)).add(type(0, .7)).add(show(afterSsh), '+=.2')
            .add(show(pac, 0), '+=.25').add(type(1, 1))
            .add(show(pwLine ? [pwLine] : [], 0), '+=.15').add(typePw(), '+=.25')
            .add(show(afterPac.slice(0, -1), .18), '+=.3')
            .add(show(afterPac.slice(-1), 0))
            .fromTo(barFill, { scaleX: 0 }, { scaleX: 1, duration: .7, ease: SPRING_SOFT, ...fr })
            .add(show(run, 0), '+=.25').add(type(2, .5))
            .add(cursor.signal((f) => { body.classList.toggle('is-run', f); body.scrollTop = f ? 0 : body.scrollHeight; }), '+=.2')
            .fromTo([art, caseEl], { autoAlpha: 0 }, { autoAlpha: 1, duration: .12, ...fr })
            .fromTo(reel, { n: 0 }, { n: FRAME_COUNT - .01, duration: FRAME_COUNT * 1.1, ease: 'none', ...fr, onUpdate: () => drawArt(reel.n) }, '<')
            .fromTo(caseRows, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: DUR.fast, stagger: mobile ? .24 : STAGGER * 1.6, ...fr,  }, '<')
            .set(afterRun.slice(2), { autoAlpha: 1 });

        // 4. Read time, then the banner slides in while the terminal stays up.
        tl.to({}, { duration: 1.6 })
            .fromTo(banner, { autoAlpha: 0, x: 40, scale: .96 }, {
                autoAlpha: 1, x: 0, scale: 1, duration: DUR.slow, ease: SPRING_SOFT, ...fr,
                onStart: () => ctx.sound?.play?.('notify'),
            })
            .to({}, { duration: .5 })
            .add(cursor.signal(ready));

        return {
            onEnter({ direction }) { if (direction > 0) { syncTools(); shell.reset(); } else startLoop(); },
            onLeave: stopLoop,
            timeline: tl,
            static() {
                cmds.forEach((c, i) => { c.textContent = full[i]; });
                if (pw) pw.textContent = pwFull;
                gsap.set([term, ...lines, banner, barFill, ...caseRows], { clearProps: 'opacity,visibility,transform' });
                gsap.set(tools, { autoAlpha: 0 });
                menuApp.textContent = 'Terminal';
                darkApp(true);
                body.classList.add('is-run');
                drawArt(.99);
                shell.enable(true);
            },
            dispose() { stopLoop(); shell.dispose(); cmds.forEach((c, i) => { c.textContent = full[i]; }); },
        };
    },
};
