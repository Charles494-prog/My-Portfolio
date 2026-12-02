// s03-belief: "My Day" story (Round 4 item 28). A stories tray with Charles's avatar in a blue gradient ring,
// labelled "My Day". The cursor clicks it; a full-height story viewer opens from the ring (progress bars, avatar,
// name). Story 1: the machine photo + "Machines are great at"; story 2: the human photo + "People are great at".
// Then the cursor taps close; the viewer shrinks back into the ring, which turns "seen". DOM only, no 3D.
import './s03-belief.css';

const HOME = { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };

export default {
    id: 's03-belief',
    title: 'Belief: Machine vs Human',
    speed: 1.1,
    // Round 5 item 40: begins on Part 2's end state (the open profile), then morphs into the My Day tray.
    continuesFrom: true,
    camera: { home: HOME, handoff: 'zoomIn' },

    mount(ctx) {
        const { gsap, cursor, director, stage, isStatic } = ctx;
        const q = (s) => stage.querySelector(s);
        const root = q('.s03-belief');
        const tray = q('.s03-belief__tray');
        const ring = q('.s03-belief__ringbtn');
        const viewer = q('.s03-belief__viewer');
        const close = q('.s03-belief__x');
        const bars = [...stage.querySelectorAll('.s03-belief__bars b')];
        const sM = q('.s03-belief__story--machine');
        const sH = q('.s03-belief__story--human');
        const lines = (s) => [s.querySelector('.s03-belief__h'), ...s.querySelectorAll('li')];
        const fr = { immediateRender: false };
        const E = 'power3.inOut';

        const reset = () => {
            root.classList.remove('is-seen');
            gsap.set(viewer, { autoAlpha: 0, scale: .2, transformOrigin: '50% 20%' });
            gsap.set([sM, sH], { autoAlpha: 0 });
            gsap.set(bars, { scaleX: 0 });
            gsap.set(tray, { autoAlpha: 0, scale: 1 });
        };

        // Opening replica of Part 2's end UI (profile + Intro), laid on <body> at the exact rects s02 left it.
        // The profile body tilts away in 3D while its avatar flies into the "My Day" ring.
        const layer = document.createElement('div');
        layer.className = 's03-belief__from';
        layer.setAttribute('aria-hidden', 'true');
        const page = document.createElement('div');
        const face = document.createElement('div');
        layer.append(page, face);
        if (!isStatic) document.body.append(layer);
        let avR = null;
        const place = (el, r) => Object.assign(el.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
        const onEnter = ({ from } = {}) => {
            page.replaceChildren(); face.replaceChildren(); avR = null;
            const pr = from?.rectOf('.s02-profile');
            const p0 = pr && from.clone('.s02-profile');
            if (!p0) return;
            place(page, pr);
            p0.style.margin = '0';
            p0.querySelector('.s02-avatar')?.style.setProperty('visibility', 'hidden');
            page.append(p0);
            avR = from.rectOf('.s02-avatar');
            const f0 = avR && from.clone('.s02-avatar');
            if (!f0) return;
            place(face, avR);
            f0.style.margin = '0';
            // Keep s02's scoped avatar styles by wrapping the clone in a bare .s02-profile shell.
            const shell = document.createElement('div');
            shell.className = 's02-profile';
            shell.style.cssText = 'display:block;width:100%;height:100%;max-width:none;margin:0';
            shell.append(f0);
            face.append(shell);
        };
        const ringBox = () => {
            const r = q('.s03-belief__bubble--me .s03-belief__ring');
            const b = r.getBoundingClientRect();
            return { cx: b.left + b.width / 2, cy: b.top + b.height / 2, w: r.offsetWidth };
        };
        if (!isStatic) reset();

        const seen = (on) => root.classList.toggle('is-seen', on);
        const story = (s, bar, dur = 5.2) => {
            const t = gsap.timeline();
            t.fromTo(s, { autoAlpha: 0, xPercent: 8 }, { autoAlpha: 1, xPercent: 0, duration: .5, ease: E, ...fr }, 0)
                .fromTo(s.querySelector('.s03-belief__photo'), { scale: 1.08 }, { scale: 1, duration: dur, ease: 'sine.inOut', ...fr }, 0)
                .fromTo(lines(s), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .4, stagger: .45, ease: E, ...fr }, .4)
                .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: dur, ease: 'none', ...fr }, 0);
            return t;
        };

        const tl = gsap.timeline();
        // Beat 0 (item 40): the profile page tips back in 3D and dissolves; its avatar flies into the ring.
        tl.addLabel('morph', .25)
            .fromTo(page, { autoAlpha: 1, rotateX: 0, y: 0, scale: 1 },
                { autoAlpha: 0, rotateX: 38, y: -40, scale: .9, transformPerspective: 1400, transformOrigin: '50% 0%', duration: 1, ease: E, ...fr }, 'morph')
            .fromTo(face, { x: 0, y: 0, scale: 1 }, {
                x: () => (avR ? ringBox().cx - (avR.left + avR.width / 2) : 0),
                y: () => (avR ? ringBox().cy - (avR.top + avR.height / 2) : 0),
                scale: () => (avR ? ringBox().w / avR.width : 1), duration: 1.1, ease: E, ...fr,
            }, 'morph')
            .fromTo(tray, { autoAlpha: 0, y: 0 }, { autoAlpha: 1, y: 0, duration: .6, ease: E, ...fr }, 'morph+=.55')
            .fromTo(face, { autoAlpha: 1 }, { autoAlpha: 0, duration: .25, ease: E, ...fr }, 'morph+=1.1')
            .fromTo(layer, { autoAlpha: 1 }, { autoAlpha: 0, duration: .01, ...fr }, 'morph+=1.36');
        // The cursor taps "My Day".
        tl.add(cursor.enter({ el: ring, at: [.5, .4] }, { from: 'right', duration: .9, ease: E }), 'morph+=1.2')
            .add(cursor.hover(ring, { hold: .25 }))
            .add(cursor.click())
            .add(director.to({ position: [0, 0, 10.5], target: [0, 0, 0], fov: 40 }, { duration: 1, ease: E }), '<');
        // The viewer grows out of the ring; the tray recedes.
        tl.addLabel('open').call(() => ctx.sound?.play('record'), null, 'open')
            .fromTo(viewer, { autoAlpha: 0, scale: .2 }, { autoAlpha: 1, scale: 1, duration: .7, ease: E, ...fr }, 'open')
            .fromTo(tray, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .94, duration: .5, ease: E, ...fr }, 'open')
            .add(cursor.exit({ to: 'right' }), 'open');
        tl.add(story(sM, bars[0]), 'open+=.5');
        // Story 2 replaces story 1.
        tl.addLabel('human', '>')
            .fromTo(sM, { autoAlpha: 1, xPercent: 0 }, { autoAlpha: 0, xPercent: -8, duration: .5, ease: E, ...fr }, 'human')
            .add(story(sH, bars[1]), 'human');
        // The cursor taps close; the viewer shrinks back into the ring, now "seen".
        tl.add(cursor.enter({ el: close, at: [.5, .5] }, { from: 'right', duration: .7, ease: E }), '-=.6')
            .add(cursor.click())
            .addLabel('exit')
            .fromTo(viewer, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .2, duration: .6, ease: E, ...fr }, 'exit')
            .fromTo(tray, { autoAlpha: 0, scale: .94 }, { autoAlpha: 1, scale: 1, duration: .6, ease: E, ...fr }, 'exit+=.1')
            .add(cursor.signal(seen), 'exit+=.3')
            .add(director.to(HOME, { duration: 1, ease: E }), 'exit')
            .add(cursor.exit({ to: 'right' }), 'exit+=.4');

        return {
            timeline: tl,
            onEnter,
            static() {
                layer.remove();
                seen(true);
                gsap.set(viewer, { autoAlpha: 0 });
                gsap.set(tray, { clearProps: 'all' });
            },
            dispose() { layer.remove(); },
        };
    },
};
