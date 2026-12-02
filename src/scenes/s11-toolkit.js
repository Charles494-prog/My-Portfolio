// s11-toolkit: Toolkit, the desktop and the skill game (storyboard Scene 11).
// Beats: the browser shrinks away to a desktop, the cursor double-clicks MyTools, a game-style skill menu opens,
// stars fill, Software expands (every group can expand to its own stack) to its list, the cursor points at the opt-in Tech Stack button, achievements land.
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
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile, isStatic, reducedMotion } = ctx;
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
        const achBlock = $('.s11-ach');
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

        // ---------- 3D: a low-poly toolbox that opens and launches the app ----------
        const box = new THREE.Group();
        const mats = {
            body: new THREE.MeshStandardMaterial({ color: theme.colors.machine, roughness: .55, metalness: .1 }),
            trim: new THREE.MeshStandardMaterial({ color: theme.colors.human, roughness: .4, metalness: .3 }),
        };
        const geos = [
            new THREE.BoxGeometry(4, 1.8, 2), new THREE.BoxGeometry(4.1, .5, 2.1),
            new THREE.TorusGeometry(.55, .1, 8, 24, Math.PI), new THREE.BoxGeometry(.6, .4, .1),
        ];
        const body = new THREE.Mesh(geos[0], mats.body);
        const lidPivot = new THREE.Group(); lidPivot.position.set(0, .9, -1.05);
        const lid = new THREE.Mesh(geos[1], mats.body); lid.position.set(0, .25, 1.05);
        const handle = new THREE.Mesh(geos[2], mats.trim); handle.position.set(0, .5, 0);
        const latch = new THREE.Mesh(geos[3], mats.trim); latch.position.set(0, .55, 1.06);
        lid.add(handle); lidPivot.add(lid);
        box.add(body, lidPivot, latch);
        box.rotation.set(.35, -.5, 0);
        const baseScale = isMobile ? .7 : 1;
        const baseY = isMobile ? -1.5 : -.5;
        box.position.set(0, baseY, 0);
        box.scale.setScalar(.001);
        box.visible = false;
        scene.add(box);

        const offTheme = ctx.onTheme((t) => { mats.body.color.copy(t.colors.machine); mats.trim.color.copy(t.colors.human); });

        // LIVE timecode + idle float (CSS animates the other mini icons)
        const tc = $('.s11-tc');
        const pad = (v) => String(v).padStart(2, '0');
        let lastSec = -1;
        const offFrame = ctx.onFrame((dt, t) => {
            if (box.visible) box.position.y = baseY + Math.sin(t * 1.2) * .08;
            if (reducedMotion || !tc) return;
            const s = Math.floor(t);
            if (s === lastSec) return;
            lastSec = s;
            tc.textContent = `${pad(Math.floor(s / 3600) % 24)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
        });

        // ---------- Timeline (scrubbed both ways; end state = the complete static layout) ----------
        const browser = $('.s11-browser');
        const icons = $$('.s11-icons > li');
        const rows = $$('.s11-skill');
        const starsOn = $$('.s11-stars .is-on');
        const ach = $$('.s11-ach__list li');
        const fr = { immediateRender: false };

        if (!isStatic) {
            // Start state. The fromTo tweens below restore it when scrubbing back to the top.
            groupBtns.forEach((b) => setExpanded(b, panelOf(b), false));
            gsap.set(app, { autoAlpha: 0, scale: .15 });
            gsap.set([...icons, ...rows, nerdBtn, achBlock, ...ach], { autoAlpha: 0 });
            gsap.set(starsOn, { scale: 0, transformOrigin: '50% 50%' });
        }

        const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

        // 1. Exit the browser: its window shrinks into the desktop; icons and the toolbox appear.
        tl.fromTo(browser, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .2, duration: 1, ease: 'power2.in', ...fr }, 0)
            .fromTo(icons, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .1, ...fr }, .6)
            .fromTo(box.scale, { x: .001, y: .001, z: .001 }, {
                x: baseScale, y: baseScale, z: baseScale, duration: .8, ease: 'back.out(1.6)', ...fr,
                onStart: () => { box.visible = true; }, onReverseComplete: () => { box.visible = false; },
            }, .7);

        // 2. Cursor double-clicks MyTools; the lid opens and the app launches out of the box.
        tl.add(cursor.enter({ x: .5, y: .6 }, { from: 'bottom' }), 1.1)
            .add(cursor.moveTo(toolsBtn, { duration: 1 }))
            .add(cursor.doubleClick({ onClick: (fwd) => toolsBtn.classList.toggle('is-picked', fwd) }))
            .addLabel('open')
            .add(director.to({ position: [0, .3, 9], target: [0, -.4, 0], fov: 40 }, { duration: 1, ease: 'power2.inOut' }), 'open')
            .fromTo(lidPivot.rotation, { x: 0 }, { x: -1.9, duration: .7, ease: 'back.out(1.4)', ...fr }, 'open')
            .fromTo(box.scale, { x: baseScale, y: baseScale, z: baseScale }, {
                x: .001, y: .001, z: .001, duration: .6, ease: 'power2.in', ...fr,
                onComplete: () => { box.visible = false; }, onReverseComplete: () => { box.visible = true; },
            }, 'open+=.7')
            .fromTo(app, { autoAlpha: 0, scale: .15 }, { autoAlpha: 1, scale: 1, duration: .9, ease: 'expo.out', ...fr }, 'open+=.8');

        // 3. The skill menu fills in; stars pop.
        tl.fromTo(rows, { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: .5, stagger: .12, ...fr }, 'open+=1.3')
            .fromTo(starsOn, { scale: 0 }, { scale: 1, duration: .3, stagger: .03, ease: 'back.out(2.4)', ...fr }, 'open+=1.6');

        // 4. Expand Software; camera settles back home.
        tl.add(cursor.moveTo({ el: swBtn, at: [.35, .5] }, { duration: .9 }), 'open+=2.4')
            .add(cursor.click({ onClick: (fwd) => setExpanded(swBtn, chips, fwd) }))
            .fromTo(chips, { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: .5, ...fr })
            .add(director.to(HOME, { duration: 1.2, ease: 'power2.inOut' }), '<');

        // 5. Point at the opt-in Tech Stack button, leave; achievements land.
        tl.fromTo(nerdBtn, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ...fr })
            .add(cursor.moveTo(nerdBtn, { duration: .8 }))
            .add(cursor.hover({ hold: .4 }))
            .add(cursor.exit({ to: 'right' }))
            .fromTo(achBlock, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, ...fr }, '<')
            .fromTo(ach, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .08, ...fr }, '<+.1')
            .to({}, { duration: .4 }); // hold the finished layout

        return {
            timeline: tl,
            static() {
                box.visible = false;
                gsap.set([app, ...icons, ...rows, nerdBtn, achBlock, ...ach, chips], { clearProps: 'opacity,visibility,transform' });
                gsap.set(starsOn, { clearProps: 'transform' });
                gsap.set(browser, { autoAlpha: 0 });
                toolsBtn.classList.remove('is-picked');
                groupBtns.forEach((b) => setExpanded(b, panelOf(b), b === swBtn));
            },
            dispose() {
                offFrame(); offTheme();
                toolsBtn.removeEventListener('click', onTools);
                groupBtns.forEach((b) => b.removeEventListener('click', onGroup));
                nerdBtn.removeEventListener('click', onNerd);
                scene.remove(box);
                geos.forEach((g) => g.dispose());
                Object.values(mats).forEach((m) => m.dispose());
            },
        };
    },
};
