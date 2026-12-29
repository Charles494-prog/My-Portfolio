// s05-reports: Proof A: 30 days to 1-2 hours. Owned by the s05-reports scene agent (see docs/SCENE-CONTRACT.md).
// Round 13 (item 74): the part BEGINS on Part 4's end (the editorial, "Let me show you, with receipts."), replicated
// at the same rect. The page lifts away while a notebook sheet slides up; "Let me show you, with receipts." is
// handwritten, then a pen draws the "Monthly report" graph: a long bar labelled "30 days". Next: an eraser rubs out
// "30 days" and most of the bar, the pen closes the short bar and writes "1-2 hours". One plain takeaway line ends it.
// Every beat is derived from tweened proxies, so scrubbing/Back is exact. HTML/CSS default = end state.
import './s05-reports.css';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR } from '../shell/motion.js';
import { createGenie } from '../shell/genie.js';
import { createDock } from '../shell/apple.js';
import { statusBar } from '../shell/ios.js';

// Item 95 (mobile only): the notebook is a notes app's note: status bar, "< Notes" back, share + Done, date line.
const NOTE_TOP = `<div class="s05-app__status">${statusBar('9:41')}</div>
<div class="s05-app__nav"><span class="s05-app__back"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8"/></svg>Notes</span>
<span class="s05-app__acts"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M6 11H5v9h14v-9h-1"/></svg><b>Done</b></span></div>
<p class="s05-app__date">December 3, 2026 at 9:41 AM</p>`;

const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap';
const BAR_X0 = 80, BAR_X1 = 590, SHORT = 128, NEW_X0 = 146, NEW_X1 = 330, NAME_X0 = 40, NAME_X1 = 290;

export default {
    id: 's05-reports',
    title: 'Receipt 1: 30 days to 1-2 hours',
    continuesFrom: true,
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
    },

    mount(ctx) {
        const { gsap, director, stage, root } = ctx;
        const $ = (s) => stage.querySelector(s);
        if (!document.querySelector(`link[href="${FONT_HREF}"]`)) {
            const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FONT_HREF; document.head.appendChild(l);
        }
        const sheet = $('.s05-sheet'), eyebrow = $('.s05-eyebrow'), ink = $('.s05-title__ink'), line = $('.s05-line');
        const axes = $('.s05-axes'), bar = $('.s05-bar'), fillEl = $('.s05-fill'), old = $('.s05-old'), capPath = $('.s05-cap');
        const note = $('.s05-axis-note');
        const eraseRect = $('.s05-erase-rect'), writeRect = $('.s05-write-rect'), nameRect = $('.s05-name-rect');
        const pen = $('.s05-pen'), eraser = $('.s05-eraser');
        if (ctx.device === 'mobile') {
            const top = document.createElement('div');
            top.className = 's05-app'; top.setAttribute('aria-hidden', 'true'); top.innerHTML = NOTE_TOP;
            const home = document.createElement('i'); home.className = 's05-app__home'; home.setAttribute('aria-hidden', 'true');
            sheet.classList.add('s05-sheet--app');
            sheet.prepend(top); sheet.append(home);
        }

        // Replica of Part 4's end (filled in onEnter; empty on deep links / static).
        const ghost = document.createElement('div');
        ghost.className = 's05-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        root.appendChild(ghost);
        const desktop = ctx.device !== 'mobile';
        const genie = createGenie(root);
        const dock = createDock(root, ['news', 'notes', 'term', 'files']);
        const news = dock.app('news');
        const place = (icon) => ({ x: root.clientWidth / 2 + icon.offsetLeft + icon.offsetWidth / 2 - dock.el.offsetWidth / 2, y: root.clientHeight - 14 - dock.el.offsetHeight + icon.offsetTop + icon.offsetHeight / 2 });
        const fill = (from) => {
            ghost.replaceChildren();
            genie.clear();
            const c = from?.clone('.s04-hire');
            if (!c) return;
            const vars = getComputedStyle(from.section);
            ['--app-top', '--app-font'].forEach((k) => c.style.setProperty(k, vars.getPropertyValue(k)));
            const base = root.getBoundingClientRect();
            const r = from.section.getBoundingClientRect();
            Object.assign(c.style, { left: `${r.left - base.left}px`, top: `${r.top - base.top}px`, width: `${r.width}px`, height: `${r.height}px`, maxWidth: 'none' });
            if (!desktop) { ghost.appendChild(c); return; }
            const win = from.section.querySelector('.s04-browser').getBoundingClientRect();
            const spot = place(news);
            c.querySelectorAll('.s04-news > *').forEach((n) => n.remove());
            genie.build(c, { left: win.left - base.left, top: win.top - base.top, width: win.width, height: win.height }, { x: spot.x, y: spot.y, width: 40 });
            genie.render(0);
        };

        // State proxies (0..1). render() derives every attribute from them.
        const s = { title: 1, name: 1, axes: 1, bar: 1, hatch: 1, old: 1, erase: 1, cap: 1, write: 1, pen: 0, eraser: 0 };
        const lerp = (a, b, t) => a + (b - a) * t;
        const penAt = (x, y) => pen.setAttribute('transform', `translate(${x} ${y})`);
        const along = (path, p) => { const L = path.getTotalLength(); const pt = path.getPointAtLength(L * p); return [pt.x, pt.y]; };
        let penSrc = 'name'; // which beat the pen follows
        // Item 86: pencil sound while any stroke or the handwriting is mid-draw; the eraser plays it slower.
        // A short watchdog turns it off when updates stop (pause, scrub end, jump).
        let quiet = 0, lastRate = 0;
        const penOff = () => { clearTimeout(quiet); lastRate = 0; ctx.sound?.drawing?.(false); };
        const mid = (v) => v > 0 && v < 1;
        const soundTick = () => {
            const erasing = mid(s.erase);
            const drawing = ['title', 'name', 'axes', 'bar', 'old', 'cap', 'write'].some((k) => mid(s[k]));
            if (!erasing && !drawing) { penOff(); return; }
            const rate = erasing ? .7 : 1;
            if (rate !== lastRate) { lastRate = rate; ctx.sound?.drawing?.(true, { rate }); }
            clearTimeout(quiet);
            quiet = setTimeout(penOff, 140);
        };
        const render = () => {
            soundTick();
            ink.style.clipPath = `inset(-20% ${(1 - s.title) * 100}% -20% 0)`;
            nameRect.setAttribute('width', lerp(NAME_X0, NAME_X1, s.name));
            axes.style.strokeDashoffset = 1 - s.axes;
            note.style.opacity = s.axes;
            bar.style.strokeDashoffset = 1 - s.bar;
            fillEl.style.opacity = s.hatch;
            old.style.clipPath = `inset(-30% ${(1 - s.old) * 100}% -30% 0)`;
            // Eraser sweeps right -> left: the clip edge follows it; it scrubs up and down over label and bar.
            const ex = lerp(BAR_X1 + 8, SHORT, s.erase);
            eraseRect.setAttribute('width', ex);
            eraser.setAttribute('opacity', s.eraser);
            eraser.setAttribute('transform', `translate(${ex} ${165 + Math.sin(s.erase * Math.PI * 22) * 48})`);
            capPath.style.strokeDashoffset = 1 - s.cap;
            writeRect.setAttribute('width', lerp(NEW_X0, NEW_X1 + 20, s.write));
            pen.setAttribute('opacity', s.pen);
            if (penSrc === 'name') penAt(lerp(NAME_X0, NAME_X1, s.name), 48 + Math.sin(s.name * 40) * 5);
            else if (penSrc === 'axes') penAt(...along(axes, s.axes));
            else if (penSrc === 'bar') penAt(...along(bar, s.bar));
            else if (penSrc === 'old') penAt(lerp(478, 566, s.old), 178 + Math.sin(s.old * 30) * 5);
            else if (penSrc === 'cap') penAt(...along(capPath, s.cap));
            else if (penSrc === 'write') penAt(lerp(NEW_X0, NEW_X1, s.write), 178 + Math.sin(s.write * 36) * 5);
        };
        const zero = () => Object.assign(s, { title: 0, name: 0, axes: 0, bar: 0, hatch: 0, old: 0, erase: 0, cap: 0, write: 0, pen: 0, eraser: 0 });
        const draw = (key, dur, at, ease = 'sine.inOut') => tl.fromTo(s, { [key]: 0 }, {
            [key]: 1, duration: dur, ease, immediateRender: false,
            onStart: () => { penSrc = key; }, onReverseComplete: () => { penSrc = key; },
            onUpdate: () => { penSrc = key; render(); },
        }, at);
        const show = (key, to, dur, at) => tl.to(s, { [key]: to, duration: dur, ease: SPRING, onUpdate: render }, at);

        const tl = gsap.timeline();
        // Progress 0: Part 4's end, exactly. Notebook hidden.
        tl.set(ghost, { autoAlpha: 1 }, 0)
            .fromTo(sheet, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 0)
            .fromTo([eyebrow, line], { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 0);
        // Beat 1: the editorial page lifts up and back; the notebook slides up from the desk.
        const OPEN = desktop ? 1.75 : .3;
        const LATE = OPEN - .3;
        const notes = () => { const at = place(dock.app('notes')); const r = sheet.getBoundingClientRect(); const b = root.getBoundingClientRect();
            return { x: at.x - (sheet.offsetWidth / 2 + r.left - b.left - gsap.getProperty(sheet, 'x')), y: at.y - (r.bottom - b.top - gsap.getProperty(sheet, 'y')) }; };
        if (desktop) {
            const g = { p: 0 };
            tl.fromTo(dock.el, { autoAlpha: 1, xPercent: -50, y: 120 }, { y: 0, duration: DUR.slow, ease: SPRING_SOFT }, .1)
                .fromTo(g, { p: 0 }, { p: 1, duration: .95, ease: 'none', onUpdate: () => genie.render(g.p), immediateRender: false }, .5)
                .fromTo(genie.wrap, { autoAlpha: 1 }, { autoAlpha: 0, duration: .01, immediateRender: false }, 1.45)
                .to(news, { y: -12, duration: DUR.micro, yoyo: true, repeat: 1, ease: 'power2.out' }, 1.35)
                .to(dock.app('notes'), { y: -16, duration: DUR.micro, yoyo: true, repeat: 1, ease: 'power2.out' }, 1.6)
                .fromTo(sheet, { autoAlpha: 0, x: () => notes().x, y: () => notes().y, scale: .07, rotate: 0 }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: DUR.camera, ease: SPRING_SOFT, immediateRender: false }, OPEN)
                .to(dock.el, { y: 120, duration: DUR.base, ease: EXIT }, OPEN + .55)
                .set(dock.el, { autoAlpha: 0 }, OPEN + 1);
        } else {
            tl.to(ghost, { yPercent: -18, scale: .9, autoAlpha: 0, duration: DUR.cameraLong, ease: MOVE }, .15)
                .fromTo(sheet, { autoAlpha: 0, y: 80, scale: .95, rotate: -1.2 }, { autoAlpha: 1, y: 0, scale: 1, rotate: 0, duration: DUR.cameraLong, ease: SPRING_SOFT, immediateRender: false }, OPEN);
        }
        tl.add(director.to({ position: [0, .15, 11.4], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), .2)
            .fromTo(eyebrow, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: DUR.base, ease: SPRING, immediateRender: false }, LATE + 1);
        // Beat 2: "Let me show you, with receipts." handwritten.
        tl.fromTo(s, { title: 0 }, { title: 1, duration: 1.1, ease: 'sine.inOut', onUpdate: render, immediateRender: false }, LATE + 1.1);
        // Beat 3: the pen draws the graph, a long bar, "30 days".
        show('pen', 1, DUR.fast, LATE + 2.1);
        draw('name', .8, LATE + 2.2);
        draw('axes', .7, LATE + 3.05);
        draw('bar', 1.1, LATE + 3.8);
        tl.fromTo(s, { hatch: 0 }, { hatch: 1, duration: DUR.slow, ease: SPRING, onUpdate: render, immediateRender: false }, LATE + 4.6);
        draw('old', .6, LATE + 4.95);
        show('pen', 0, DUR.fast, LATE + 5.6);
        tl.addLabel('drawn', LATE + 6);
        // Beat 4 (after Next): the eraser rubs out "30 days" and most of the bar.
        show('eraser', 1, DUR.fast, 'drawn+=.1');
        tl.fromTo(s, { erase: 0 }, { erase: 1, duration: 1.8, ease: 'power1.inOut', onUpdate: render, immediateRender: false }, 'drawn+=.3');
        tl.to(s, { eraser: 0, duration: DUR.fast, ease: EXIT, onUpdate: render }, 'drawn+=2.15');
        // Beat 5: the pen closes the short bar and writes "1-2 hours".
        show('pen', 1, DUR.fast, 'drawn+=2.2');
        draw('cap', .35, 'drawn+=2.35');
        draw('write', 1, 'drawn+=2.75');
        show('pen', 0, DUR.fast, 'drawn+=3.8');
        // Beat 6: one plain takeaway.
        tl.fromTo(line, { autoAlpha: 0, y: 10, scale: .97 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'drawn+=4')
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), 'drawn+=3.9')
            .to({}, { duration: .8 });
        render();

        const end = () => { penOff(); Object.assign(s, { title: 1, name: 1, axes: 1, bar: 1, hatch: 1, old: 1, erase: 1, cap: 1, write: 1, pen: 0, eraser: 0 }); render(); };
        return {
            timeline: tl,
            steps: ['drawn'],
            onEnter({ from, direction }) {
                fill(direction > 0 ? from : null);
                if (direction > 0) { zero(); render(); gsap.set(ghost, { autoAlpha: 1, yPercent: 0, scale: 1 }); gsap.set([sheet, eyebrow, line], { autoAlpha: 0 }); }
            },
            onActive(on) { if (!on) penOff(); },
            onLeave() { penOff(); },
            dispose() { penOff(); ghost.remove(); genie.dispose(); dock.el.remove(); },
            static() {
                penOff();
                ghost.replaceChildren();
                genie.clear();
                gsap.set(dock.el, { autoAlpha: 0 });
                end();
                gsap.set([sheet, eyebrow, line, ghost], { clearProps: 'all' });
            },
        };
    },
};
