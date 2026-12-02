// s05-reports: Proof A: 30+ days to 1 to 2 hours. Owned by the s05-reports scene agent (see docs/SCENE-CONTRACT.md).
// Round 5 (items 38, 40): the part BEGINS on Part 4's end, the "I'm glad you asked!" post, replicated at the exact
// same rect. The post flies up and settles into a compact post; a report attachment slides out of it; the cursor
// opens it and it unfolds into one bar (item 43): it fills while days tick past 30 and a whole team works; the
// cursor clicks Automate; the bar drops to 1-2 hours, one person; only then the headline lands as the payoff.
// The HTML/CSS default is the end state (static mode, no-JS).
import './s05-reports.css';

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
        const post = $('.s05-post'), file = $('.s05-file'), proof = $('.s05-proof');
        const cap = $('.s05-proof__cap'), line = $('.s05-proof__line');
        const meter = $('.s05-meter'), mode = $('.s05-meter__mode'), num = $('.s05-meter__num'), unit = $('.s05-meter__unit');
        const fillBar = $('.s05-bar__fill'), who = $('.s05-team__who'), auto = $('.s05-auto');
        const people = stage.querySelectorAll('.s05-person');
        const io = 'power3.inOut';

        // Replica of Part 4's post; `fit` maps it onto this part's compact post (FLIP), driven by a proxy.
        const ghost = document.createElement('div');
        ghost.className = 's05-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        root.appendChild(ghost);
        const fit = { x: 0, y: 0, s: 1 };
        const fly = { p: 0 };
        const renderFly = () => {
            const g = ghost.firstElementChild; if (!g) return;
            const p = fly.p;
            gsap.set(g, { x: fit.x * p, y: fit.y * p, scale: 1 + (fit.s - 1) * p, rotateX: Math.sin(p * Math.PI) * 10, transformPerspective: 1400, opacity: p < .7 ? 1 : 1 - (p - .7) / .3 });
        };
        const fill = (from) => {
            ghost.replaceChildren();
            const r = from?.rectOf('.s04-post');
            const c = r && from.clone('.s04-hire');
            if (!c) return;
            // Keep only the post visible inside the cloned scene wrapper, at its exact rect.
            c.querySelector('.s04-news')?.remove();
            Object.assign(c.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, maxWidth: 'none' });
            ghost.appendChild(c);
            const t = post.getBoundingClientRect();
            fit.s = t.width / r.width; fit.x = t.left - r.left; fit.y = t.top - r.top;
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
        // Progress 0: Part 4's post, exactly. Everything of ours hidden.
        tl.set(ghost, { autoAlpha: 1 }, 0)
            .fromTo([post, proof], { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 0)
            .set(file, { autoAlpha: 0 }, 0);
        // Beat 1: the post lifts and flies up into its compact place; the real post takes over underneath.
        tl.to(fly, { p: 1, duration: 1.1, ease: io, onUpdate: renderFly }, .15)
            .to(post, { autoAlpha: 1, duration: .35, ease: io }, .9)
            .set(ghost, { autoAlpha: 0 }, 1.3)
            .add(director.to({ position: [0, .2, 11], target: [0, 0, 0], fov: 40 }, { duration: 1.2, ease: io }), .1);
        // Beat 2: the report attachment slides out of the post; the cursor opens it.
        tl.fromTo(file, { autoAlpha: 0, y: -10, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: .5, ease: io, immediateRender: false }, 1.3)
            .add(cursor.enter(file, { from: isMobile ? 'bottom' : 'right' }), 1.6)
            .add(cursor.click({ onClick: (fwd) => file.classList.toggle('is-pressed', fwd) }), 2.6)
            .addLabel('open', 2.9);
        // Beat 3: the attachment unfolds into ONE bar: manual monthly reports, a busy team, days ticking past 30.
        tl.fromTo(proof, { autoAlpha: 0, rotateX: -70, y: -20, scale: .9, transformPerspective: 1400 },
            { autoAlpha: 1, rotateX: 0, y: 0, scale: 1, duration: .9, ease: io, immediateRender: false }, 'open')
            .fromTo(cap, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 'open')
            .fromTo(line, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 'open')
            .add(cursor.exit({ to: 'right' }), 'open+=.2')
            .fromTo(st, { run: 0 }, { run: 1, duration: 3.2, ease: 'sine.inOut', onUpdate: render, immediateRender: false }, 'open+=.6')
            .fromTo(people, { y: 0 }, { y: -4, duration: .2, ease: 'sine.inOut', yoyo: true, repeat: 15, stagger: .07, immediateRender: false }, 'open+=.6')
            .addLabel('click', 'open+=4');
        // Beat 4: the cursor clicks Automate; the bar drops to a sliver, one person, "1-2 hours".
        tl.add(cursor.enter(auto, { from: isMobile ? 'bottom' : 'right' }), 'click')
            .add(cursor.click({ onClick: (fwd) => { st.done = fwd; render(); } }), '>')
            .addLabel('drop')
            .fromTo(st, { drop: 0 }, { drop: 1, duration: .45, ease: io, onUpdate: render, immediateRender: false }, 'drop')
            .fromTo(num, { scale: 1.25 }, { scale: 1, duration: .5, ease: io, immediateRender: false }, 'drop')
            .add(cursor.exit({ to: 'right' }), 'drop+=.3')
            // Beat 5: the payoff headline, then one plain sentence.
            .fromTo(cap, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .6, ease: io, immediateRender: false }, 'drop+=.6')
            .fromTo(line, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .6, ease: io, immediateRender: false }, 'drop+=1.1')
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: 1.2, ease: io }), 'drop')
            .to({}, { duration: .6 });
        render();

        return {
            timeline: tl,
            onEnter({ from, direction }) {
                fill(direction > 0 ? from : null);
                if (direction > 0) { fly.p = 0; renderFly(); gsap.set(ghost, { autoAlpha: 1 }); gsap.set([post, proof, file], { autoAlpha: 0 }); Object.assign(st, { run: 0, drop: 0, done: false }); render(); }
            },
            dispose() { ghost.remove(); },
            static() {
                ghost.replaceChildren();
                Object.assign(st, { run: 1, drop: 1, done: true }); render();
                file.classList.remove('is-pressed');
                gsap.set([post, proof, file, cap, line, num, ghost, ...people], { clearProps: 'all' });
            },
        };
    },
};
