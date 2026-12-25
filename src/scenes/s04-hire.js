// s04-hire: Why should we hire you? Owned by the s04-hire scene agent (see docs/SCENE-CONTRACT.md).
// Round 13 (item 73): the part BEGINS on Part 3's end UI (Charles's profile scrolled to the shared news post,
// which the cursor just clicked), cloned into a replica at the exact same rect. A NEW BROWSER TAB grows out of
// the shared post: tab strip, address bar, loading bar, then The Hiring Times front page. The page zooms in on
// "Why Should We Hire You?" and holds with an ink highlight + hand-drawn underline (step stop: the visitor
// presses Next). Then the site zooms back and scrolls to the Opinion page, whose editorial starts blank; Charles's
// answer is typed in with the typewriter sound. End state = the editorial, last line "Let me show you, with
// receipts." (Part 5 starts from it).
import './s04-hire.css';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER } from '../shell/motion.js';
import { statusBar } from '../shell/ios.js';

const G = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
// Item 95 (mobile only): the news app's chrome. Generic glyphs; the wordmark is plain serif text.
const APP_TOP = `<div class="s04-app__status">${statusBar('9:41')}</div>
<div class="s04-app__nav"><span class="s04-app__btn">${G('<path d="M4 7h16M4 12h16M4 17h16"/>')}</span><span class="s04-app__mark">The Hiring Times</span><span class="s04-app__btn">${G('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>')}</span></div>
<div class="s04-app__sections"><span class="s04-app__sec is-on" data-sec="top">Top stories</span><span class="s04-app__sec" data-sec="op">Opinion</span><span class="s04-app__sec">Business</span><span class="s04-app__sec">Metro</span><span class="s04-app__sec">Sports</span></div>`;
const APP_TABS = [
    ['Today', '<path d="M5 5h14v14H5z"/><path d="M8 9h8M8 13h8M8 16h5"/>', true],
    ['Sections', '<path d="M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z"/>'],
    ['Saved', '<path d="M7 4h10v16l-5-4-5 4z"/>'],
    ['Account', '<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>'],
].map(([t, d, on]) => `<span class="s04-app__tab${on ? ' is-on' : ''}">${G(d)}${t}</span>`).join('');

const HOME = { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };
const CPS = 46;       // typing speed, characters per second
const PAUSE = 14;     // pause between typed lines, in characters

export default {
    id: 's04-hire',
    title: 'Why should we hire you?',
    continuesFrom: true,
    camera: { home: HOME },

    mount(ctx) {
        const { gsap, director, stage, root, isMobile } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];
        const browser = $('.s04-browser'), tabNew = $('.s04-tab--new'), load = $('.s04-load');
        const site = $('.s04-site'), news = $('.s04-news'), head = $('.s04-news__head'), mark = $('.s04-mark');
        const ink = $$('.s04-ink path');
        const parts = $$('.s04-news__mast, .s04-news__kicker, .s04-news__deck, .s04-news__more, .s04-news__side, .s04-ink');
        const typed = $$('.s04-type');
        const fr = { immediateRender: false };
        // Item 77: visitor buttons. "Read the answer" = > at the headline stop; "with receipts" = > to Part 5.
        const more = $('.s04-news__more'), receipts = $('.s04-ed__last');
        // Item 95: on a phone the tab is a news APP (status bar, wordmark, section tabs, tab bar), launched from the post.
        const phone = ctx.device === 'mobile';
        let secs = [];
        if (phone) {
            browser.classList.add('s04-browser--app');
            const top = document.createElement('div');
            top.className = 's04-app'; top.setAttribute('aria-hidden', 'true'); top.innerHTML = APP_TOP;
            top.append(load); // the loading bar runs under the section tabs
            const tabs = document.createElement('div');
            tabs.className = 's04-app__tabs'; tabs.setAttribute('aria-hidden', 'true');
            tabs.innerHTML = `${APP_TABS}<i class="s04-app__home"></i>`;
            browser.prepend(top); browser.append(tabs);
            secs = [...top.querySelectorAll('[data-sec]')];
        }
        const go = () => ctx.next?.();
        more.addEventListener('click', go);
        receipts.addEventListener('click', go);

        // ---- Typewriter: the real DOM text is the source; JS only shows a prefix of it while typing. ----
        const full = typed.map((el) => el.textContent);
        const spans = []; // [start, end] in the virtual char stream (each line followed by a pause)
        let total = 0;
        full.forEach((t, i) => { spans.push([total, total + t.length]); total += t.length + (i < full.length - 1 ? PAUSE : 0); });
        const ty = { n: total };
        const renderType = () => {
            const n = Math.round(ty.n);
            let caretAt = -1;
            typed.forEach((el, i) => {
                const [a, b] = spans[i];
                const k = Math.max(0, Math.min(b - a, n - a));
                const txt = full[i].slice(0, k);
                if (el.textContent !== txt) el.textContent = txt;
                el.classList.toggle('is-empty', k === 0);
                if (n >= a && (n < b || (i === typed.length - 1 ? false : n < spans[i + 1][0]))) caretAt = i;
            });
            if (n <= 0) caretAt = 0;
            typed.forEach((el, i) => el.classList.toggle('is-caret', i === caretAt && n < total));
        };
        // Sound: on while characters are actually advancing; off on a jump, a pause, Back or leaving.
        let quiet = 0;
        // Item 86: pencil sound while the highlight / underline are being drawn (silent on jumps).
        let quietPen = 0;
        const penOff = () => { clearTimeout(quietPen); ctx.sound?.drawing?.(false); };
        function penTick() {
            const p = this.progress();
            if (p <= 0 || p >= 1) { penOff(); return; }
            ctx.sound?.drawing?.(true);
            clearTimeout(quietPen);
            quietPen = setTimeout(penOff, 140);
        }
        const soundOff = () => { clearTimeout(quiet); ctx.sound?.typing(false); penOff(); };
        const soundTick = () => {
            const n = ty.n;
            if (n <= 0 || n >= total) { soundOff(); return; }
            // Between lines (the pause) the keys stop.
            const inLine = spans.some(([a, b]) => n > a && n < b);
            if (!inLine) { soundOff(); return; }
            ctx.sound?.typing(true);
            clearTimeout(quiet);
            quiet = setTimeout(() => ctx.sound?.typing(false), 160);
        };

        // ---- Page scroll (front page -> Opinion): the CSS `translate` of the two-page site. ----
        const sc = { p: 1 };
        const renderScroll = () => {
            site.style.translate = `0 ${-50 * sc.p}%`;
            if (secs.length) { const op = sc.p >= .5; secs[0].classList.toggle('is-on', !op); secs[1].classList.toggle('is-on', op); }
        };

        // ---- Replica of Part 3's end + the origin of the new tab (the shared post). ----
        const ghost = document.createElement('div');
        ghost.className = 's04-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        root.appendChild(ghost);
        const org = { x: 0, y: 0, sx: .6, sy: .6 };
        const fill = (from) => {
            ghost.replaceChildren();
            org.x = 0; org.y = 0; org.sx = .6; org.sy = .6;
            const base = root.getBoundingClientRect();
            const r = from?.rectOf('.s03-belief');
            const c = r && from.clone('.s03-belief');
            if (c) {
                Object.assign(c.style, { left: `${r.left - base.left}px`, top: `${r.top - base.top}px`, width: `${r.width}px`, height: `${r.height}px`, maxWidth: 'none' });
                ghost.appendChild(c);
                ['.s02-profile', '.s02-ios__top', '.s02-ios__tabs', '.s02-ios__home'].forEach((sel) => {
                    const was = from.rectOf(sel), el = c.querySelector(sel);
                    if (!was?.height || !el) return;
                    const now = el.getBoundingClientRect();
                    el.style.translate = `${was.left - now.left}px ${was.top - now.top}px`;
                });
            }
            // The tab grows out of the clicked shared post (falls back to Part 3's article, then the centre).
            const src = (from && (from.rectOf('.s02-share') || r)) || null;
            gsap.set(browser, { clearProps: 'transform' });
            const b = browser.getBoundingClientRect();
            if (src?.width && b.width) {
                org.sx = src.width / b.width; org.sy = src.height / b.height;
                org.x = src.left + src.width / 2 - (b.left + b.width / 2);
                org.y = src.top + src.height / 2 - (b.top + b.height / 2);
            }
        };
        // Zoom focus: the headline's centre, as a transform-origin on the front page.
        const focus = () => {
            const n = news.getBoundingClientRect(), h = head.getBoundingClientRect(), b = more.getBoundingClientRect();
            if (!n.width || !h.width) return '50% 45%';
            // Between the headline and the "Read the answer" button, so both stay in frame.
            const y = b.height ? (h.top + b.bottom) / 2 : h.top + h.height / 2;
            return `${((h.left + h.width / 2 - n.left) / n.width) * 100}% ${((y - n.top) / n.height) * 100}%`;
        };
        const Z = ctx.device === 'mobile' ? 1.04 : (isMobile ? 1.12 : 1.38); // item 93: phone zoom stays inside the column

        const tl = gsap.timeline();
        // Beat 0 (progress 0): Part 3's end, exactly. The browser is closed, the site on its front page, nothing typed.
        tl.set(ghost, { autoAlpha: 1, scale: 1, opacity: 1 }, 0)
            .set(browser, { autoAlpha: 0 }, 0)
            .set(news, { scale: 1 }, 0)
            .fromTo(sc, { p: 0 }, { p: 0, duration: 0, onUpdate: renderScroll, ...fr }, 0)
            .fromTo(ty, { n: 0 }, { n: 0, duration: 0, onUpdate: renderType, ...fr }, 0);

        // Beat 1: a new tab grows out of the shared post: window, tab, loading bar, then the front page.
        tl.fromTo(browser, { autoAlpha: 0, x: () => org.x, y: () => org.y, scaleX: () => org.sx, scaleY: () => org.sy },
            { autoAlpha: 1, x: 0, y: 0, scaleX: 1, scaleY: 1, duration: DUR.slow + .2, ease: SPRING_SOFT, ...fr }, .15)
            // Phone: the post fades out entirely as the app launches over it (no half-faded strip above the app).
            .fromTo(ghost, { scale: 1, opacity: 1 }, phone ? { scale: 1, opacity: 0, duration: DUR.base, ease: EXIT, ...fr } : { scale: .97, opacity: .35, duration: DUR.slow, ease: SPRING, ...fr }, .15)
            .set(ghost, { autoAlpha: 0 }, .95)
            .fromTo(tabNew, { autoAlpha: 0, scaleX: .2 }, { autoAlpha: 1, scaleX: 1, duration: DUR.base, ease: SPRING_POP, ...fr }, .45)
            .fromTo(load, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: .8, ease: 'power1.out', ...fr }, .55)
            .to(load, { autoAlpha: 0, duration: DUR.micro, ease: EXIT }, 1.35)
            .fromTo(parts, { autoAlpha: 0, y: 10, scale: .98 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, ease: SPRING, stagger: STAGGER, ...fr }, .8)
            .fromTo(head, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: DUR.slow, ease: SPRING_SOFT, ...fr }, .9)
            .fromTo(mark, { '--hl': '0%' }, { '--hl': '0%', duration: 0, ...fr }, 0)
            .fromTo(ink, { strokeDashoffset: 1 }, { strokeDashoffset: 1, duration: 0, ...fr }, 0);

        // Beat 2: zoom in on the headline, ink it, and hold (the visitor reads, then presses Next).
        tl.addLabel('zoom', 1.7)
            .fromTo(news, { scale: 1 }, { scale: Z, transformOrigin: focus, duration: DUR.camera + .25, ease: MOVE, ...fr }, 'zoom')
            .add(director.to({ position: [0, 0, 10.4], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera + .25, ease: MOVE }), 'zoom')
            .fromTo(mark, { '--hl': '0%' }, { '--hl': '100%', duration: .6, ease: 'power2.out', onUpdate: penTick, ...fr }, 'zoom+=.75')
            .fromTo(ink, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .45, ease: 'power1.inOut', stagger: .22, onUpdate: penTick, ...fr }, 'zoom+=1.2')
            .fromTo(head, { scale: 1 }, { scale: 1.035, duration: .9, ease: 'sine.inOut', yoyo: true, repeat: 1, ...fr }, 'zoom+=1.6')
            .addLabel('headline', 'zoom+=3.6');

        // Beat 3 (after Next): zoom back out and scroll the site down to the Opinion page.
        tl.to(news, { scale: 1, duration: DUR.slow, ease: SPRING }, 'headline')
            .add(director.to(HOME, { duration: DUR.camera, ease: MOVE }), 'headline')
            .fromTo(sc, { p: 0 }, { p: 1, duration: 1.2, ease: MOVE, onUpdate: renderScroll, ...fr }, 'headline+=.3');

        // Beat 4: the blank editorial is typed in, ending on "Let me show you, with receipts."
        tl.fromTo(ty, { n: 0 }, { n: total, duration: total / CPS, ease: 'none', onUpdate: () => { renderType(); soundTick(); }, ...fr }, 'headline+=1.9')
            .call(soundOff)
            .to({}, { duration: .6 });

        return {
            timeline: tl,
            steps: ['headline'],
            onEnter({ from, direction } = {}) {
                fill(direction > 0 ? from : null);
                if (direction > 0) {
                    // Paint the start state before the first frame (no flash of the typed end state).
                    gsap.set(ghost, { autoAlpha: 1, scale: 1, opacity: 1 });
                    gsap.set(browser, { autoAlpha: 0 });
                    gsap.set(news, { scale: 1 });
                    gsap.set(mark, { '--hl': '0%' });
                    gsap.set(ink, { strokeDashoffset: 1 });
                    ty.n = 0; renderType(); sc.p = 0; renderScroll();
                }
            },
            onActive(on) { if (!on) soundOff(); },
            onLeave() { soundOff(); },
            dispose() { soundOff(); ghost.remove(); more.removeEventListener('click', go); receipts.removeEventListener('click', go); },
            static() {
                soundOff();
                ghost.replaceChildren();
                ty.n = total; renderType(); sc.p = 1; renderScroll();
                gsap.set([browser, news, head, tabNew, load, parts, ghost], { clearProps: 'all' });
                gsap.set(load, { autoAlpha: 0 });
                gsap.set(mark, { '--hl': '100%' });
                gsap.set(ink, { strokeDashoffset: 0 });
            },
        };
    },
};
