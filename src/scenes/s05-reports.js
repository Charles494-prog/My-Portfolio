// s05-reports: Proof A: 30+ days to 1 to 2 hours. Owned by the s05-reports scene agent (see docs/SCENE-CONTRACT.md).
// Round 8 (items 40, 50): the part BEGINS on Part 4's end, the editorial page "I'm glad you asked!", replicated at the
// exact same rect. The camera pushes in on the article's Fig. 1 inset; the page falls away behind it while the inset
// lifts off and flies (FLIP) into the meter, which takes over: one bar (item 43) fills while days tick past 30 and a
// whole team works; the cursor clicks Automate; the bar drops to 1-2 hours, one person; then the headline lands.
// The HTML/CSS default is the end state (static mode, no-JS).
import './s05-reports.css';
import { SPRING, SPRING_POP, MOVE, EXIT, DUR } from '../shell/motion.js';

export default {
    id: 's05-reports',
    title: 'Proof A: 30+ days to 1 to 2 hours',
    continuesFrom: true,
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
    },

    mount(ctx) {
        const { gsap, cursor, director, stage, root, isMobile } = ctx;
        const $ = (s) => stage.querySelector(s);
        const proof = $('.s05-proof');
        const cap = $('.s05-proof__cap'), line = $('.s05-proof__line');
        const meter = $('.s05-meter'), mode = $('.s05-meter__mode'), num = $('.s05-meter__num'), unit = $('.s05-meter__unit');
        const fillBar = $('.s05-bar__fill'), who = $('.s05-team__who'), auto = $('.s05-auto');
        const people = stage.querySelectorAll('.s05-person');
        const io = MOVE; // item 56

        // Replica of Part 4's page (`page`) plus its Fig. 1 chart lifted into its own layer (`fig`); `fit` maps the
        // chart onto .s05-meter (FLIP). One proxy drives both, so scrubbing is reversible.
        const ghost = document.createElement('div');
        ghost.className = 's05-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        root.appendChild(ghost);
        const fit = { x: 0, y: 0, sx: 1, sy: 1, ox: 50, oy: 50 };
        const fly = { p: 0 };
        let page = null, fig = null;
        const renderFly = () => {
            if (!page) return;
            const p = fly.p, z = gsap.parseEase(io)(Math.min(1, p / .55));
            // Push in on the figure, then the page drops back and away (depth, not a plain fade).
            gsap.set(page, { transformOrigin: `${fit.ox}% ${fit.oy}%`, scale: 1 + .35 * z - .5 * Math.max(0, p - .45), opacity: p < .45 ? 1 : Math.max(0, 1 - (p - .45) / .35) });
            if (fig) {
                const q = gsap.parseEase(io)(Math.max(0, (p - .3) / .7));
                gsap.set(fig, { x: fit.x * q, y: fit.y * q, scaleX: 1 + (fit.sx - 1) * q, scaleY: 1 + (fit.sy - 1) * q, opacity: p < .9 ? 1 : 1 - (p - .9) / .1 });
            }
        };
        const fill = (from) => {
            ghost.replaceChildren(); page = fig = null;
            const r = from?.rectOf('.s04-article');
            const c = r && from.clone('.s04-hire');
            if (!c) return;
            const base = root.getBoundingClientRect();
            c.querySelector('.s04-news')?.remove();
            Object.assign(c.style, { left: `${r.left - base.left}px`, top: `${r.top - base.top}px`, width: `${r.width}px`, height: `${r.height}px`, maxWidth: 'none' });
            ghost.appendChild(c); page = c;
            const chart = c.querySelector('.s04-article__chart');
            const fr = from.rectOf('.s04-article__chart');
            if (!chart || !fr || !fr.width) return;
            // Lift the chart out of the page into its own layer at the same spot (wrapped so its scoped styles hold).
            const wrap = document.createElement('div');
            wrap.className = 's04-hire s05-ghost__fig';
            wrap.appendChild(chart.cloneNode(true));
            chart.style.visibility = 'hidden';
            Object.assign(wrap.style, { left: `${fr.left - base.left}px`, top: `${fr.top - base.top}px`, width: `${fr.width}px`, height: `${fr.height}px`, maxWidth: 'none' });
            ghost.appendChild(wrap); fig = wrap;
            const t = meter.getBoundingClientRect();
            fit.sx = t.width / fr.width; fit.sy = t.height / fr.height; fit.x = t.left - fr.left; fit.y = t.top - fr.top;
            fit.ox = ((fr.left + fr.width / 2 - r.left) / r.width) * 100; fit.oy = ((fr.top + fr.height / 2 - r.top) / r.height) * 100;
        };

        // One state, rendered from two proxies (reversible when scrubbed): `run` = days of manual work (0..1),
        // `drop` = the bar shrinking after Automate (0..1); `done` flips at the click.
        const st = { run: 1, drop: 1, done: true };
        const render = () => {
            meter.classList.toggle('is-manual', !st.done);
            auto.classList.toggle('is-pressed', st.done);
            mode.textContent = st.done ? '(automated)' : '(manual)';
            who.textContent = st.done ? 'One person' : 'Whole team, by hand';
            if (st.done) { num.textContent = '1–2'; unit.textContent = 'hours'; }
            else { const d = Math.round(30 * st.run); num.textContent = st.run >= .999 ? '30+' : String(Math.max(1, d)); unit.textContent = d === 1 ? 'day' : 'days'; }
            const full = st.run;
            gsap.set(fillBar, { scaleX: st.done ? full + (.05 - full) * st.drop : full });
        };
        const tl = gsap.timeline();
        // Progress 0: Part 4's editorial page, exactly. Everything of ours hidden.
        tl.set(ghost, { autoAlpha: 1 }, 0)
            .fromTo(proof, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 0)
            .fromTo([cap, line], { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 0);
        // Beat 1: push in on Fig. 1; the page falls away and the inset lifts into the meter, which takes over.
        tl.to(fly, { p: 1, duration: 1.8, ease: 'none', onUpdate: renderFly }, .15)
            .add(director.to({ position: [0, .2, 11], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), .1)
            .fromTo(proof, { autoAlpha: 0, scale: .96 }, { autoAlpha: 1, scale: 1, duration: DUR.fast, ease: SPRING, immediateRender: false }, 1.7)
            .set(ghost, { autoAlpha: 0 }, 1.95)
            .addLabel('open', 1.95);
        // Beat 2: manual monthly reports, a busy team, days ticking past 30.
        tl.fromTo(st, { run: 0 }, { run: 1, duration: 3.2, ease: 'sine.inOut', onUpdate: render, immediateRender: false }, 'open+=.2')
            .fromTo(people, { y: 0 }, { y: -4, duration: .2, ease: 'sine.inOut', yoyo: true, repeat: 15, stagger: .07, immediateRender: false }, 'open+=.2')
            .addLabel('click', 'open+=3.6');
        // Beat 4: the cursor clicks Automate; the bar drops to a sliver, one person, "1-2 hours".
        // Item 61: the drop starts on the very frame of the press (cursor.click fires onClick 35% into its .35s),
        // a fast spring, and the counter snaps to "1-2 hours" at once.
        tl.add(cursor.enter(auto, { from: isMobile ? 'bottom' : 'right' }), 'click')
            .addLabel('press')
            .add(cursor.click({ onClick: (fwd) => { st.done = fwd; if (fwd) st.drop = 0; render(); } }), 'press')
            .addLabel('drop', 'press+=' + (.35 * .35))
            .fromTo(st, { drop: 0 }, { drop: 1, duration: .35, ease: SPRING, onUpdate: render, immediateRender: false }, 'drop')
            .fromTo(num, { scale: 1.25 }, { scale: 1, duration: DUR.base, ease: SPRING_POP, immediateRender: false }, 'drop')
            .add(cursor.exit({ to: 'right' }), 'drop+=.3')
            // Beat 5: the payoff headline, then one plain sentence.
            .fromTo(cap, { autoAlpha: 0, y: 12, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'drop+=.6')
            .fromTo(line, { autoAlpha: 0, y: 10, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: SPRING, immediateRender: false }, 'drop+=1.1')
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: DUR.camera, ease: MOVE }), 'drop')
            .to({}, { duration: .6 });
        render();

        return {
            timeline: tl,
            onEnter({ from, direction }) {
                fill(direction > 0 ? from : null);
                if (direction > 0) { fly.p = 0; renderFly(); gsap.set(ghost, { autoAlpha: 1 }); gsap.set([proof, cap, line], { autoAlpha: 0 }); Object.assign(st, { run: 0, drop: 0, done: false }); render(); }
            },
            dispose() { ghost.remove(); },
            static() {
                ghost.replaceChildren();
                Object.assign(st, { run: 1, drop: 1, done: true }); render();
                gsap.set([proof, cap, line, num, ghost, ...people], { clearProps: 'all' });
            },
        };
    },
};
