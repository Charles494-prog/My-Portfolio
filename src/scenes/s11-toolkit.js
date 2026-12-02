// s11-toolkit: Toolkit (Round 4 item 34). The cursor closes the browser, a macOS-like desktop with a Dock shows,
// the cursor clicks the 3D toolbox in the Dock, MyTools opens: stars fill, Software expands, the cursor hovers the
// opt-in Tech Stack button. Achievements live in s11b-trophies (terminal).
// TODO(open-question): star ratings in s11-toolkit.html are placeholders (only Software = 5 is from the storyboard).
import './s11-toolkit.css';

const STAR = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';
const HOME = { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };

export default {
    id: 's11-toolkit',
    title: 'Toolkit: the skill game',
    camera: {
        home: HOME,
        handoff: 'zoomOut', // storyboard: "zoom out again, then exit the browser to a desktop"
    },

    mount(ctx) {
        const { gsap, cursor, stage, isStatic, reducedMotion } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];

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

        const onTools = () => app.focus({ preventScroll: false });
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
        const io = 'power3.inOut';
        const setMenu = (name) => () => { menuApp.textContent = name; };

        if (!isStatic) {
            groupBtns.forEach((b) => setExpanded(b, panelOf(b), false));
            gsap.set(app, { autoAlpha: 0, scale: .2, y: 80 });
            gsap.set(dock, { yPercent: 160 });
            gsap.set([...rows, nerdBtn], { autoAlpha: 0 });
            gsap.set(starsOn, { scale: 0, transformOrigin: '50% 50%' });
        }

        const tl = gsap.timeline({ defaults: { ease: io } });

        // 1. Close the browser window.
        tl.add(cursor.enter({ x: .5, y: .7 }, { from: 'bottom', duration: .6 }), .2)
            .add(cursor.moveTo(closeBtn, { duration: .8 }))
            .add(cursor.click({ onClick: (fwd) => closeBtn.classList.toggle('is-pressed', fwd) }))
            .fromTo(browser, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .92, duration: .45, ...fr })
            .call(setMenu('Finder'), null, '<')
            .fromTo(dock, { yPercent: 160 }, { yPercent: 0, duration: .55, ...fr }, '<.15');

        // 2. Click the toolbox in the Dock: it bounces, MyTools opens out of it.
        tl.add(cursor.hover(toolsBtn, { move: .8, hold: .25 }))
            .add(cursor.click({ onClick: (fwd) => { toolsBtn.classList.toggle('is-running', fwd); } }))
            .addLabel('open')
            .to(toolsBtn, { y: -14, duration: .22, yoyo: true, repeat: 1, ease: 'power2.inOut' }, 'open')
            .call(setMenu('MyTools'), null, 'open+=.2')
            .fromTo(app, { autoAlpha: 0, scale: .2, y: 80 }, { autoAlpha: 1, scale: 1, y: 0, duration: .6, ...fr }, 'open+=.3');

        // 3. The skill menu fills in; stars pop.
        tl.fromTo(rows, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: .4, stagger: .07, ...fr }, 'open+=.75')
            .fromTo(starsOn, { scale: 0 }, { scale: 1, duration: .25, stagger: .02, ...fr }, 'open+=.95');

        // 4. Expand Software.
        tl.add(cursor.moveTo({ el: swBtn, at: [.35, .5] }, { duration: .7 }), 'open+=1.4')
            .add(cursor.click({ onClick: (fwd) => setExpanded(swBtn, chips, fwd) }))
            .fromTo(chips, { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: .4, ...fr });

        // 5. Hover (not click) the opt-in Tech Stack button: the visitor opens it. Then leave.
        tl.fromTo(nerdBtn, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ...fr })
            .add(cursor.hover(nerdBtn, { move: .7, hold: .5 }))
            .add(cursor.exit({ to: 'right' }))
            .to({}, { duration: .3 });

        return {
            timeline: tl,
            static() {
                gsap.set([app, dock, ...rows, nerdBtn, chips], { clearProps: 'opacity,visibility,transform' });
                gsap.set(starsOn, { clearProps: 'transform' });
                gsap.set(browser, { autoAlpha: 0 });
                toolsBtn.classList.add('is-running');
                menuApp.textContent = 'MyTools';
                groupBtns.forEach((b) => setExpanded(b, panelOf(b), b === swBtn));
            },
            dispose() {
                offFrame();
                toolsBtn.removeEventListener('click', onTools);
                groupBtns.forEach((b) => b.removeEventListener('click', onGroup));
                nerdBtn.removeEventListener('click', onNerd);
            },
        };
    },
};
