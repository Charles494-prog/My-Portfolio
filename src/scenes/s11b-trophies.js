// s11b-trophies: Trophy Case (feedback Round 3 item 20). Achievements moved out of the Toolkit window.
// Beats: the shelves draw in, the case pans across (left to right) as each trophy rises onto its plank,
// the cursor glides over the CCNA medal, then leaves. All text is real DOM; no 3D (nothing crude to ship).
import './s11b-trophies.css';

const HOME = { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };

export default {
    id: 's11b-trophies',
    title: 'Trophy Case',
    camera: { home: HOME, handoff: 'zoomOut' },

    mount(ctx) {
        const { gsap, cursor, stage, isStatic } = ctx;
        const $$ = (s) => [...stage.querySelectorAll(s)];
        const shelves = $$('.s11b-shelf');
        const items = $$('.s11b-item');
        const icons = $$('.s11b-icon');
        const fr = { immediateRender: false };
        const apple = 'expo.out';

        if (!isStatic) {
            gsap.set(shelves, { '--plank': 0, x: 0 });
            gsap.set(items, { autoAlpha: 0, y: 24, filter: 'blur(6px)' });
        }

        const tl = gsap.timeline({ defaults: { ease: apple } });
        // Shelves draw left to right while the case pans right into place (a DOM pan; page text never rides the 3D camera).
        tl.fromTo(shelves, { '--plank': 0, x: -40 }, { '--plank': 1, x: 0, duration: 1.4, stagger: .2, ease: 'sine.inOut', ...fr }, 0)
            .fromTo(items, { autoAlpha: 0, y: 24, filter: 'blur(6px)' },
                { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, stagger: .12, ...fr }, .4)
            .fromTo(icons, { scale: .8 }, { scale: 1, duration: 1.1, stagger: .12, ...fr }, .4);

        tl.add(cursor.enter({ x: .15, y: 1.1 }, { from: 'bottom' }), '-=.4')
            .add(cursor.hover(items[1], { move: 1, hold: .7 }))
            .add(cursor.exit({ to: 'right' }))
            .to({}, { duration: .4 });

        return {
            timeline: tl,
            static() {
                gsap.set(shelves, { '--plank': 1, clearProps: 'transform' });
                gsap.set([...items, ...icons], { clearProps: 'opacity,visibility,transform,filter' });
            },
            dispose() {},
        };
    },
};
