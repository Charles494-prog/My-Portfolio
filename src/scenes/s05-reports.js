// s05-reports: Proof A: 30+ days to 1 to 2 hours. Owned by the s05-reports scene agent (see docs/SCENE-CONTRACT.md).
// Round 5 (items 38, 40): the part BEGINS on Part 4's end, the "I'm glad you asked!" post, replicated at the exact
// same rect. The post flies up and settles into a compact post; a report attachment slides out of it; the cursor
// opens it and it unfolds in 3D into one big Before -> After: 30+ days by a whole team -> 1-2 hours by one person.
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
        const cap = $('.s05-proof__cap'), before = $('.s05-card--before'), after = $('.s05-card--after');
        const arrow = $('.s05-arrow__path'), line = $('.s05-proof__line'), num = $('.s05-card__num--after');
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

        // Counter: "30+ days" counting down to "1-2 hours" on the After card (reversible).
        const count = { v: 1 };
        const renderCount = () => {
            const v = count.v;
            num.textContent = v >= .98 ? '1–2' : String(Math.max(2, Math.round(30 * (1 - v))));
            num.nextSibling.textContent = v >= .98 ? ' hours' : ' days';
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
        // Beat 3: the attachment unfolds (3D) into the proof: one big Before -> After.
        tl.fromTo(proof, { autoAlpha: 0, rotateX: -70, y: -20, scale: .9, transformPerspective: 1400 },
            { autoAlpha: 1, rotateX: 0, y: 0, scale: 1, duration: .9, ease: io, immediateRender: false }, 'open')
            .add(cursor.exit({ to: 'right' }), 'open+=.2')
            .fromTo(cap, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .5, ease: io }, 'open+=.4')
            .fromTo(before, { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: .6, ease: io }, 'open+=.7')
            .fromTo(arrow, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6, ease: io }, 'open+=1.2')
            .fromTo(after, { autoAlpha: 0, x: 20 }, { autoAlpha: 1, x: 0, duration: .6, ease: io }, 'open+=1.5')
            .fromTo(count, { v: 0 }, { v: 1, duration: 1.4, ease: io, onUpdate: renderCount, onStart: renderCount }, 'open+=1.6')
            .fromTo(line, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .6, ease: io }, 'open+=3')
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: 1.2, ease: io }), 'open+=1.2')
            .to({}, { duration: .5 });
        count.v = 1; renderCount();

        return {
            timeline: tl,
            onEnter({ from, direction }) {
                fill(direction > 0 ? from : null);
                if (direction > 0) { fly.p = 0; renderFly(); gsap.set(ghost, { autoAlpha: 1 }); gsap.set([post, proof, file], { autoAlpha: 0 }); count.v = 0; renderCount(); }
            },
            dispose() { ghost.remove(); },
            static() {
                ghost.replaceChildren();
                count.v = 1; renderCount();
                file.classList.remove('is-pressed');
                gsap.set([post, proof, file, cap, before, after, line, ghost], { clearProps: 'all' });
            },
        };
    },
};
