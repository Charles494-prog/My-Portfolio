// s03-belief: Belief: Machine vs Human. Owned by the s03-belief scene agent (see docs/SCENE-CONTRACT.md).
// Storyboard: a feed post captioned "Machine vs Human" with two shimmering photos. They load; the cursor opens
// the computer photo, it expands, the machine lines appear one at a time, it closes; then the same for the
// person photo (whose illustration flexes). No 3D objects: the scene is DOM-only so nothing covers the text.
import './s03-belief.css';

const HOME = { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };

export default {
    id: 's03-belief',
    title: 'Belief: Machine vs Human',
    speed: 1.15,                 // about 14 timeline units -> about 12 s
    camera: { home: HOME, handoff: 'zoomOut' },

    mount(ctx) {
        const { gsap, cursor, director, stage, isStatic } = ctx;
        const q = (s) => stage.querySelector(s);
        const qa = (s) => [...stage.querySelectorAll(s)];

        const colM = q('.s03-belief__col--machine');
        const colH = q('.s03-belief__col--human');
        const photoM = colM.querySelector('.s03-belief__photo');
        const photoH = colH.querySelector('.s03-belief__photo');
        const shimmers = qa('.s03-belief__shimmer');
        const arts = qa('.s03-belief__art');
        const itemsM = [colM.querySelector('.s03-belief__h'), ...colM.querySelectorAll('li')];
        const itemsH = [colH.querySelector('.s03-belief__h'), ...colH.querySelectorAll('li')];
        const forearm = q('.s03-belief__forearm');
        const bicep = q('.s03-belief__bicep');

        // Keyboard/pointer use without the narrator: pressing a photo marks it as the highlighted side.
        const press = (btn) => () => {
            const on = btn.getAttribute('aria-pressed') !== 'true';
            [photoM, photoH].forEach((b) => b.setAttribute('aria-pressed', String(b === btn && on)));
        };
        const onM = press(photoM), onH = press(photoH);
        photoM.addEventListener('click', onM);
        photoH.addEventListener('click', onH);

        // ---------- Initial state: photos loading, lists hidden ----------
        if (!isStatic) {
            gsap.set(shimmers, { opacity: 1 });
            gsap.set(arts, { opacity: 0 });
            gsap.set([...itemsM, ...itemsH], { autoAlpha: 0, y: 14 });
        }

        const fr = { immediateRender: false };
        // One line at a time, with a readable hold between each.
        const reveal = (els) => gsap.fromTo(els, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .45, stagger: .6, ease: 'power2.out', ...fr });
        // "Expand to fill": the opened column takes the row, the other folds away; reverses cleanly.
        const open = (big, small) => gsap.timeline()
            .fromTo(big, { flexGrow: 1 }, { flexGrow: 8, duration: .7, ease: 'expo.out', ...fr }, 0)
            .fromTo(small, { flexGrow: 1, autoAlpha: 1 }, { flexGrow: .0001, autoAlpha: 0, duration: .5, ease: 'power2.out', ...fr }, 0);
        const close = (big, small) => gsap.timeline()
            .fromTo(big, { flexGrow: 8 }, { flexGrow: 1, duration: .6, ease: 'power2.inOut', ...fr }, 0)
            .fromTo(small, { flexGrow: .0001, autoAlpha: 0 }, { flexGrow: 1, autoAlpha: 1, duration: .6, ease: 'power2.inOut', ...fr }, 0);
        const pressed = (btn) => cursor.signal((on) => btn.setAttribute('aria-pressed', String(on)));

        const tl = gsap.timeline();
        // Beat 1: photos load in, one after the other.
        tl.fromTo(shimmers, { opacity: 1 }, { opacity: 0, duration: .6, stagger: .4, ease: 'power2.out', ...fr }, .3)
            .fromTo(arts, { opacity: 0 }, { opacity: 1, duration: .6, stagger: .4, ease: 'power2.out', ...fr }, '<');

        // Beat 2: the cursor clicks the computer; it expands.
        tl.add(cursor.enter({ el: photoM, at: [.5, .5] }, { from: 'left', duration: 1 }), '+=.3')
            .add(cursor.hover({ hold: .3 }))
            .add(cursor.click())
            .add(pressed(photoM), '<')
            .add(open(colM, colH), '<')
            .add(director.to({ position: [-1.2, 0, 10.5], target: [-1.2, 0, 0], fov: 40 }, { duration: .9, ease: 'power2.inOut' }), '<');
        // Beat 3: the heading, then the four machine lines, one at a time.
        tl.add(reveal(itemsM), '+=.2');
        // Beat 4: hold, then the computer closes.
        tl.add(cursor.signal((on) => photoM.setAttribute('aria-pressed', String(!on))), '+=1')
            .add(close(colM, colH), '<')
            .add(director.to(HOME, { duration: .7, ease: 'power2.inOut' }), '<');

        // Beat 5: the cursor clicks the person; it expands; the human lines appear one at a time.
        tl.add(cursor.moveTo({ el: photoH, at: [.5, .5] }), '+=.2')
            .add(cursor.click())
            .add(pressed(photoH), '<')
            .add(open(colH, colM), '<')
            .add(director.to({ position: [1.2, 0, 10.5], target: [1.2, 0, 0], fov: 40 }, { duration: .9, ease: 'power2.inOut' }), '<')
            .addLabel('flex', '>-.2')
            .fromTo(forearm, { rotation: 75, svgOrigin: '142 74' }, { rotation: 0, svgOrigin: '142 74', duration: .7, ease: 'back.out(2)', ...fr }, 'flex')
            .fromTo(bicep, { scale: .6, transformOrigin: '50% 50%' }, { scale: 1.25, transformOrigin: '50% 50%', duration: .7, ease: 'back.out(2)', ...fr }, 'flex')
            .add(reveal(itemsH), '+=.1');

        // Close: hold, then both sides side by side (the readable end state); cursor leaves, camera home.
        tl.add(cursor.signal((on) => photoH.setAttribute('aria-pressed', String(!on))), '+=1')
            .add(close(colH, colM), '<')
            .add(director.to(HOME, { duration: .7, ease: 'power2.inOut' }), '<')
            .add(cursor.exit({ to: 'right' }), '<.2');

        return {
            timeline: tl,
            static() {
                [photoM, photoH].forEach((b) => b.setAttribute('aria-pressed', 'false'));
                gsap.set([colM, colH], { clearProps: 'flexGrow,opacity,visibility' });
            },
            dispose() {
                photoM.removeEventListener('click', onM);
                photoH.removeEventListener('click', onH);
            },
        };
    },
};
