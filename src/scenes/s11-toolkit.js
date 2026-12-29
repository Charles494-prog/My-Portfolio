// s11-toolkit: Toolkit (Round 4 item 34). The cursor closes the browser, a macOS-like desktop with a Dock shows,
// the cursor clicks the 3D toolbox in the Dock, MyTools opens: stars fill, Software expands, the cursor hovers the
// opt-in Tech Stack button. Achievements live in s11b-trophies (terminal).
import './s11-toolkit.css';
import { linksBubbleHTML, bindContactPopup } from './contact-links.js';
import { PROJECTS, byId, pathTo, iconOf, esc, LOCK, TYPE_LABEL, CONFIDENTIAL_NOTE } from './projects.js';
import { createGenie } from '../shell/genie.js';
import { phoneDesk, originAt } from './ios-desk.js';
import { statusBar } from '../shell/ios.js';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER } from '../shell/motion.js';

const STAR = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';
const HOME = { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };

export default {
    id: 's11-toolkit',
    title: 'Toolkit: the skill game',
    continuesFrom: true, // Round 5 item 40: frame 0 = Part 10's end (its browser window, same place, same size)
    camera: {
        home: HOME,
        handoff: 'zoomOut', // storyboard: "zoom out again, then exit the browser to a desktop"
    },

    mount(ctx) {
        const { gsap, cursor, stage, isStatic, reducedMotion } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];
        const mobile = phoneDesk($('.s11-desk'), ctx); // item 95: iPhone home screen on mobile

        // Item 60: Messages window gets the same "links & contact" bubble as Part 13; it opens the shared popup.
        const msgBox = $('#s11-w-chat .s11-msgs');
        if (msgBox && !msgBox.querySelector('[data-cl-open]')) msgBox.insertAdjacentHTML('beforeend', linksBubbleHTML());
        const unbindPopup = msgBox ? bindContactPopup(msgBox) : () => {};

        // ---------- DOM: stars (meaning lives in aria-label; these are the visuals) ----------
        $$('.s11-stars').forEach((el) => {
            const n = Number(el.dataset.stars) || 0;
            el.innerHTML = Array.from({ length: 5 }, (_, i) =>
                `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="${i < n ? 'is-on' : ''}" d="${STAR}"/></svg>`).join('');
        });

        // ---------- DOM: real, keyboard-usable controls ----------
        const toolsBtn = $('.s11-icon--tools');
        const app = $('.s11-app');
        const swBtn = $('.s11-skill--open .s11-skill__row');
        const chips = $('#s11-software');
        const nerdBtn = $('.s11-nerd');
        const stack = $('#s11-stack');
        const setExpanded = (btn, panel, on) => { btn.setAttribute('aria-expanded', String(on)); panel.hidden = !on; };

        // ---------- Item 57: visitor desktop. Every Dock icon opens a real window that grows out of its icon
        // (SPRING_POP), stacks/focuses on click and closes with its close light or Escape. ----------
        let zTop = 10;
        let cascade = 0;
        const dockBtns = $$('.s11-dockbtn');
        const btnFor = (win) => dockBtns.find((b) => b.getAttribute('aria-controls') === win.id);
        const isOpen = (win) => !win.hidden && (win !== app || Number(getComputedStyle(win).opacity) > .05);
        const raise = (win) => { win.style.zIndex = String(++zTop); };
        const fromIcon = (win, btn) => {
            const w = win.getBoundingClientRect(); const b = btn.getBoundingClientRect();
            const sx = win === app ? 0 : Number(gsap.getProperty(win, 'x')) || 0;
            const sy = win === app ? 0 : Number(gsap.getProperty(win, 'y')) || 0;
            return { x: b.left + b.width / 2 - (w.left + w.width / 2) + sx, y: b.top + b.height / 2 - (w.top + w.height / 2) + sy, scale: .08, autoAlpha: 0 };
        };
        const openWin = (win, btn) => {
            if (isOpen(win)) { raise(win); win.focus({ preventScroll: true }); return; }
            gsap.killTweensOf(win);
            win.hidden = false;
            raise(win);
            if (win !== app) {
                const n = cascade++ % 4;
                win.style.marginLeft = `${(n - 1.5) * 1.5}rem`;
                win.style.marginTop = `${(n - 1.5) * 1.25}rem`;
            }
            btn?.classList.add('is-running');
            if (reducedMotion) gsap.set(win, { autoAlpha: 1, x: 0, y: 0, scale: 1 });
            else gsap.fromTo(win, fromIcon(win, btn), { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: DUR.slow, ease: SPRING_POP });
            win.focus({ preventScroll: true });
        };
        const closeWin = (win) => {
            if (!isOpen(win)) return;
            const btn = btnFor(win);
            gsap.killTweensOf(win);
            const done = () => { win.hidden = true; btn?.classList.remove('is-running'); };
            if (reducedMotion) { gsap.set(win, { autoAlpha: 0 }); done(); }
            else gsap.to(win, { ...fromIcon(win, btn), duration: DUR.fast, ease: EXIT, onComplete: done });
            btn?.focus({ preventScroll: true });
        };
        const visitorWins = $$('.s11-vwin');
        const resetWins = () => {
            visitorWins.forEach((w) => { gsap.killTweensOf(w); gsap.set(w, { clearProps: 'all' }); w.hidden = true; w.style.zIndex = ''; });
            dockBtns.forEach((b) => { if (b !== toolsBtn) b.classList.remove('is-running'); });
            app.hidden = false; app.style.zIndex = ''; cascade = 0;
        };
        const onDock = (e) => {
            const btn = e.currentTarget;
            openWin(stage.querySelector(`#${btn.getAttribute('aria-controls')}`), btn);
        };
        const onCloseBtn = (e) => { e.stopPropagation(); closeWin(stage.querySelector(`#${e.currentTarget.dataset.close}`)); };
        const closeBtns = $$('.s11-close');
        const allWins = [app, ...visitorWins];
        const onWinDown = (e) => { const w = e.currentTarget; if (isOpen(w)) raise(w); };
        const onWinKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeWin(e.currentTarget); } };
        const onRun = () => {
            closeWin($('#s11-w-term'));
            document.getElementById('nextScene')?.click();
        };
        const runBtn = $('.s11-run');

        // Item 64: the Files window lists src/scenes/projects.js; nested folders open in place, path crumbs go back.
        const filesPath = $('#s11-w-files .s11-path');
        const filesList = $('#s11-w-files .s11-projs');
        const projRow = (n, inFolder) => {
            const name = `<p class="s11-proj__name">${esc(n.name)}${n.confidential && n.children ? LOCK.replace('pj-lock', 's11-lock') : ''}</p>`;
            if (n.nested) {
                return `<li class="s11-proj">${iconOf(n)}<div>${name}<p class="s11-proj__desc">${esc(n.desc)}</p><button type="button" class="s11-link s11-open" data-folder="${n.id}">Open folder (${n.children.filter((c) => !c.readme).length} items)</button></div></li>`;
            }
            if (inFolder) {
                return `<li class="s11-proj">${iconOf(n)}<div>${name}<p class="s11-proj__desc">${TYPE_LABEL[n.type] || 'File'}</p><span class="s11-muted">${esc(CONFIDENTIAL_NOTE)}</span></div></li>`;
            }
            const link = n.children?.find((c) => c.href);
            const tail = link ? `<a class="s11-link" href="${esc(link.href)}" target="_blank" rel="noopener">${esc(link.action || link.meta.replace(/^Opens /, 'Open '))}</a>`
                : n.confidential ? `<span class="s11-muted">${esc(CONFIDENTIAL_NOTE)}${n.context ? ` ${esc(n.context)}` : ''}</span>`
                : '<span class="s11-muted">Download link coming soon.</span>';
            return `<li class="s11-proj">${iconOf(n)}<div>${name}<p class="s11-proj__desc">${esc(n.desc)}</p>${tail}</div></li>`;
        };
        const showFiles = (id) => {
            const folder = id ? byId(id) : null;
            const chain = id ? pathTo(id) : [];
            const crumb = (label, key, last) => last ? `<span aria-current="page">${esc(label)}</span>` : `<button type="button" class="s11-crumb" data-folder="${key}">${esc(label)}</button>`;
            filesPath.innerHTML = [crumb('Projects', '', !chain.length), ...chain.map((n, i) => crumb(n.name, n.id, i === chain.length - 1))].join('<span aria-hidden="true"> / </span>');
            const items = folder ? folder.children.filter((c) => !c.readme) : PROJECTS;
            filesList.innerHTML = (folder?.confidential ? `<li class="s11-proj s11-proj--note">${LOCK.replace('pj-lock', 's11-lock')}<div><p class="s11-proj__desc">${esc(CONFIDENTIAL_NOTE)}</p>${folder.context ? `<span class="s11-muted">${esc(folder.context)}</span>` : ''}</div></li>` : '')
                + items.map((n) => projRow(n, !!folder)).join('');
            filesList.parentElement.scrollTop = 0;
        };
        const onFiles = (e) => {
            const t = e.target.closest('[data-folder]');
            if (!t) return;
            showFiles(t.dataset.folder);
            filesList.parentElement.querySelector('button, a')?.focus({ preventScroll: true });
        };
        showFiles('');
        $('#s11-w-files').addEventListener('click', onFiles);
        dockBtns.filter((b) => b !== toolsBtn).forEach((b) => b.addEventListener('click', onDock));
        closeBtns.forEach((b) => b.addEventListener('click', onCloseBtn));
        allWins.forEach((w) => { w.addEventListener('pointerdown', onWinDown); w.addEventListener('keydown', onWinKey); });
        runBtn?.addEventListener('click', onRun);

        // The narrator never dispatches a click on the toolbox; a visitor's click (re)opens or focuses MyTools.
        const onTools = () => openWin(app, toolsBtn);
        // Every skill group expands to its own stack. Accordion: one open at a time so the window fits.
        const groupBtns = $$('button.s11-skill__row');
        const panelOf = (btn) => stage.querySelector(`#${btn.getAttribute('aria-controls')}`);
        const onGroup = (e) => {
            const btn = e.currentTarget;
            const open = btn.getAttribute('aria-expanded') !== 'true';
            groupBtns.forEach((b) => setExpanded(b, panelOf(b), b === btn ? open : false));
        };
        const onNerd = () => setExpanded(nerdBtn, stack, nerdBtn.getAttribute('aria-expanded') !== 'true');
        toolsBtn.addEventListener('click', onTools);
        groupBtns.forEach((b) => b.addEventListener('click', onGroup));
        nerdBtn.addEventListener('click', onNerd);

        // LIVE timecode on the AV mini icon
        const tc = $('.s11-tc');
        const pad = (v) => String(v).padStart(2, '0');
        let lastSec = -1;
        const offFrame = ctx.onFrame((dt, t) => {
            if (reducedMotion || !tc) return;
            const s = Math.floor(t);
            if (s === lastSec) return;
            lastSec = s;
            tc.textContent = `${pad(Math.floor(s / 3600) % 24)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
        });

        // ---------- Timeline (end state = MyTools open on the desktop, Software expanded) ----------
        // Round 4 item 34: the cursor closes the browser, the desktop and Dock show, it clicks the 3D toolbox in
        // the Dock, MyTools opens. The old floating three.js toolbox is gone (it read as crude).
        const browser = $('.s11-browser');
        const closeBtn = $('.s11-browser__close');
        const menuApp = $('.s11-menu-app');
        const dock = $('.mac-dock');
        const rows = $$('.s11-skill');
        const starsOn = $$('.s11-stars .is-on');
        const fr = { immediateRender: false };
        const io = SPRING;
        const setMenu = (name) => () => { menuApp.textContent = name; };

        if (!isStatic) {
            groupBtns.forEach((b) => setExpanded(b, panelOf(b), false));
            gsap.set(app, { autoAlpha: 0, scale: .2, y: 80 });
            gsap.set(dock, { yPercent: 160 });
            gsap.set([...rows, nerdBtn], { autoAlpha: 0 });
            gsap.set(starsOn, { scale: 0, transformOrigin: '50% 50%' });
        }

        const tl = gsap.timeline({ defaults: { ease: io } });
        const desk = $('.s11-desk');

        // 0. Hand-over (Round 5 item 40). Frame 0 is Part 10's browser exactly where Part 10 left it: a replica
        // (computed styles inlined, so it looks identical outside Part 10's scope). It pulls back in 3D into this
        // desktop's browser window while the desktop rises in around it; then the real window takes over.
        const ghost = document.createElement('div');
        ghost.className = 's11-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        ghost.inert = true;
        stage.append(ghost);
        const g = { on: false, x: 0, y: 0, sx: 1, sy: 1 };
        const closeTarget = { el: closeBtn }; // resolved per frame by the cursor: Part 10's close light when handed over
        const inlineStyles = (src, dst) => {
            const cs = getComputedStyle(src);
            if (cs.display === 'none' || src.hidden) { dst.remove(); return; }
            for (let i = 0; i < cs.length; i++) dst.style.setProperty(cs[i], cs.getPropertyValue(cs[i]));
            dst.style.transition = 'none';
            dst.style.animation = 'none';
            const a = [...src.children]; const b = [...dst.children];
            a.forEach((el, i) => { if (b[i]) inlineStyles(el, b[i]); });
        };
        const genie = createGenie(stage, { strips: 30 });
        const suck = { p: 0 };
        const buildGenie = (srcEl, left, top, w, h) => {
            const twin = document.createElement('div');
            twin.className = 's10-twin';
            Object.assign(twin.style, { width: `${stage.clientWidth}px`, height: `${stage.clientHeight}px` });
            twin.innerHTML = '<div class="mac-desk" style="all:unset;display:block"></div>';
            const copy = srcEl.cloneNode(true);
            copy.querySelectorAll('[hidden], .s10-skeleton').forEach((n) => n.remove());
            copy.querySelectorAll('[style]').forEach((n) => n.removeAttribute('style'));
            copy.removeAttribute('style');
            Object.assign(copy.style, { position: 'absolute', left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px`, maxHeight: 'none' });
            twin.firstElementChild.append(copy);
            const sr = stage.getBoundingClientRect();
            const was = gsap.getProperty(dock, 'yPercent');
            gsap.set(dock, { yPercent: 0 });
            const icon = $('.mac-app--files').getBoundingClientRect();
            gsap.set(dock, { yPercent: was });
            genie.build(twin, { left, top, width: w, height: h }, { x: icon.left + icon.width / 2 - sr.left, y: icon.top + icon.height / 2 - sr.top, width: 36 });
        };
        const onEnter = ({ from } = {}) => {
            genie.clear();
            ghost.style.removeProperty('opacity');
            resetWins();
            ghost.replaceChildren();
            g.on = false;
            closeTarget.el = closeBtn;
            gsap.set(browser, { clearProps: 'opacity,visibility' });
            if (isStatic || !from || from.id !== 's10-built') return;
            const srcEl = from.section.querySelector('.s10-browser');
            const r = from.rectOf(srcEl);
            if (!srcEl || !r || r.width < 2 || Number(getComputedStyle(srcEl).opacity) < .05) return;
            const copy = srcEl.cloneNode(true);
            copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
            inlineStyles(srcEl, copy);
            copy.style.margin = '0';
            copy.style.width = `${r.width}px`; copy.style.height = `${r.height}px`;
            copy.style.transform = 'none'; copy.style.opacity = '1'; copy.style.visibility = 'visible';
            const inner = srcEl.querySelector('.s10-content, .s10-window');
            const innerCopy = inner && copy.querySelector(inner.classList.contains('s10-content') ? '.s10-content' : '.s10-window');
            if (innerCopy) requestAnimationFrame(() => { innerCopy.scrollTop = inner.scrollTop; });
            if (mobile) copy.insertAdjacentHTML('afterbegin', statusBar());
            ghost.append(copy);
            // Placement: the section is laid out (only hidden) when onEnter runs, so both rects are measurable.
            const sr = stage.getBoundingClientRect();
            const tr = browser.getBoundingClientRect();
            g.on = true;
            g.from = { left: r.left - sr.left + stage.scrollLeft, top: r.top - sr.top + stage.scrollTop, w: r.width, h: r.height };
            g.to = tr.width > 2 ? { x: tr.left - r.left, y: tr.top - r.top, sx: tr.width / r.width, sy: tr.height / r.height } : { x: 0, y: 0, sx: .9, sy: .9 };
            gsap.set(ghost, { left: g.from.left, top: g.from.top, width: r.width, height: r.height, x: 0, y: 0, scaleX: 1, scaleY: 1, rotationX: 0, autoAlpha: 1 });
            // Item 65: the handed-over window IS the browser here. The desktop sits behind it; the cursor closes it.
            closeTarget.el = (mobile ? copy.querySelector('.s10-dot--close') : copy.querySelectorAll('.s10-dot')[1]) || closeBtn;
            if (!mobile) buildGenie(srcEl, g.from.left, g.from.top, r.width, r.height);
            gsap.set(browser, { autoAlpha: 0 });
            gsap.set(desk, { autoAlpha: 1, scale: 1 });
            tl.invalidate();
        };
        // 1. Close the browser window.
        tl.add(cursor.enter({ x: .5, y: .7 }, { from: 'bottom', duration: .6 }), .3)
            .add(cursor.moveTo(closeTarget, { duration: DUR.slow }))
            .add(cursor.click({ onClick: (fwd) => closeTarget.el.classList.toggle('is-pressed', fwd) }))
            .addLabel('closeWin')
            .fromTo(suck, { p: 0 }, { p: 1, duration: .95, ease: 'none', onUpdate: () => { if (genie.ready) { genie.render(suck.p); ghost.style.setProperty('opacity', '0', 'important'); } }, ...fr }, 'closeWin')
            .fromTo(genie.wrap, { autoAlpha: 1 }, { autoAlpha: 0, duration: .01, ...fr }, 'closeWin+=.95')
            .fromTo(ghost, { autoAlpha: () => (g.on ? 1 : 0), scale: 1, y: 0, transformOrigin: '50% 50%' }, { autoAlpha: 0, scale: mobile ? .3 : .9, y: mobile ? 0 : 24, duration: DUR.base, ease: EXIT, ...fr }, 'closeWin')
            .fromTo(browser, { autoAlpha: () => (g.on ? 0 : 1), scale: 1 }, { autoAlpha: 0, scale: mobile ? .3 : .92, duration: DUR.base, ease: EXIT, ...fr }, 'closeWin')
            .call(setMenu('Finder'), null, 'closeWin')
            .fromTo(dock, { yPercent: 160 }, { yPercent: 0, duration: DUR.slow, ease: SPRING_SOFT, ...fr }, mobile ? 'closeWin+=.15' : 'closeWin-=.55')
            .to({}, { duration: mobile ? .01 : .45 });

        // 2. Click the toolbox in the Dock: it bounces, MyTools opens out of it.
        tl.add(cursor.hover(toolsBtn, { move: .8, hold: .25 }))
            .add(cursor.click({ onClick: (fwd) => { toolsBtn.classList.toggle('is-running', fwd); } }))
            .addLabel('open')
            .to(toolsBtn, { y: -14, duration: DUR.micro, yoyo: true, repeat: 1, ease: 'power2.out' }, 'open')
            .call(setMenu('MyTools'), null, 'open+=.2')
            .fromTo(app, mobile ? { autoAlpha: 0, scale: .1, y: 0, transformOrigin: originAt(app, toolsBtn) } : { autoAlpha: 0, scale: .2, y: 80 },
                { autoAlpha: 1, scale: 1, y: 0, duration: DUR.slow, ease: mobile ? SPRING_SOFT : SPRING_POP, ...fr }, mobile ? 'open+=.1' : 'open+=.3');

        // 3. The skill menu fills in; stars pop.
        tl.fromTo(rows, { autoAlpha: 0, x: -12, scale: .97 }, { autoAlpha: 1, x: 0, scale: 1, duration: DUR.base, stagger: STAGGER, ...fr }, 'open+=.75')
            .fromTo(starsOn, { scale: 0 }, { scale: 1, duration: DUR.fast, stagger: .02, ease: SPRING_POP, ...fr }, 'open+=.95');

        // 4. Expand Software.
        tl.add(cursor.moveTo({ el: swBtn, at: [.35, .5] }, { duration: DUR.slow }), 'open+=1.4')
            .add(cursor.click({ onClick: (fwd) => setExpanded(swBtn, chips, fwd) }))
            .fromTo(chips, { autoAlpha: 0, y: -6, scale: .94 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, stagger: STAGGER, ...fr });

        // 5. Hover (not click) the opt-in Tech Stack button: the visitor opens it. Then leave.
        tl.fromTo(nerdBtn, { autoAlpha: 0, y: 8, scale: .94 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.base, ease: SPRING_POP, ...fr })
            .add(cursor.hover(nerdBtn, { move: .7, hold: .5 }))
            .add(cursor.exit({ to: 'right' }))
            .to({}, { duration: .3 });

        return {
            timeline: tl,
            onEnter,
            static() {
                genie.clear();
                ghost.replaceChildren();
                resetWins();
                gsap.set(ghost, { autoAlpha: 0 });
                gsap.set(desk, { clearProps: 'opacity,visibility,transform' });
                gsap.set([app, dock, ...rows, nerdBtn, chips], { clearProps: 'opacity,visibility,transform' });
                gsap.set(starsOn, { clearProps: 'transform' });
                gsap.set(browser, { autoAlpha: 0 });
                toolsBtn.classList.add('is-running');
                menuApp.textContent = 'MyTools';
                groupBtns.forEach((b) => setExpanded(b, panelOf(b), b === swBtn));
            },
            dispose() {
                $('#s11-w-files').removeEventListener('click', onFiles);
                offFrame();
                unbindPopup();
                ghost.remove();
                genie.dispose();
                toolsBtn.removeEventListener('click', onTools);
                dockBtns.forEach((b) => b.removeEventListener('click', onDock));
                closeBtns.forEach((b) => b.removeEventListener('click', onCloseBtn));
                allWins.forEach((w) => { w.removeEventListener('pointerdown', onWinDown); w.removeEventListener('keydown', onWinKey); });
                runBtn?.removeEventListener('click', onRun);
                groupBtns.forEach((b) => b.removeEventListener('click', onGroup));
                nerdBtn.removeEventListener('click', onNerd);
            },
        };
    },
};
