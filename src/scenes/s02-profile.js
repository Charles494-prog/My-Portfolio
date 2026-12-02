// s02-profile: Profile: View Profile. Owned by the s02-profile scene agent (see docs/SCENE-CONTRACT.md).
// Feedback item 10i + item 1: arrives from "View profile" in scene 1 -> skeleton loading -> resolves into the
// profile (cover, photo, name below the banner beside the photo, headline) -> camera pushes to the bio, which
// reveals line by line. No 3D (the orbit rings and the old chat echo were removed by request).
import './s02-profile.css';

export default {
    id: 's02-profile',
    title: 'Profile: View Profile',
    camera: {
        home: { position: [0, 0, 14], target: [0, 0, 0], fov: 40 },
        handoff: 'push',
    },

    mount(ctx) {
        const { gsap, director, stage, isMobile, isStatic } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];

        const skel = $('.s02-skel');
        const card = $('.s02-card');
        const cover = $('.s02-cover');
        const avatar = $('.s02-avatar');
        const idText = $$('.s02-id__text > *');
        const tabs = $('.s02-tabs');
        const bio = $('.s02-bio');
        const lines = $$('.s02-line');
        const sign = $('.s02-sign');
        const F = { immediateRender: false };

        if (!isStatic) {
            gsap.set(skel, { autoAlpha: 1 });
            gsap.set([card, bio], { autoAlpha: 0 });
            gsap.set(lines, { clipPath: 'inset(0 100% 0 0)' });
            gsap.set(sign, { autoAlpha: 0 });
        }

        const tl = gsap.timeline();
        // Beat 1: skeleton holds while "loading", then resolves into the profile.
        tl.fromTo(skel, { autoAlpha: 1 }, { autoAlpha: 0, duration: .4, ease: 'power2.in', ...F }, 1.4)
            .add('open', '<')
            .fromTo(card, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, ...F }, 'open')
            .fromTo(cover, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .7, ease: 'expo.out', ...F }, 'open')
            .fromTo(avatar, { autoAlpha: 0, scale: .8 }, { autoAlpha: 1, scale: 1, duration: .5, ease: 'expo.out', ...F }, 'open+=.2')
            .fromTo(idText, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .08, ease: 'power2.out', ...F }, 'open+=.3')
            .fromTo(tabs, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ...F }, 'open+=.6');

        // Beat 2: camera pushes toward the bio; it reveals line by line.
        tl.add('bio', '+=1')
            .add(director.to({ position: [0, -.6, 8], target: [0, -.8, 0], fov: 38 }, { duration: 1.4, ease: 'power2.inOut' }), 'bio')
            .fromTo(card, { y: 0, scale: 1 }, { y: isMobile ? -10 : -20, scale: .96, duration: 1.2, ease: 'power2.inOut', transformOrigin: '50% 0', ...F }, 'bio')
            .fromTo(bio, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'power2.out', ...F }, 'bio+=.2');
        lines.forEach((ln, i) => {
            tl.fromTo(ln, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .9, ease: 'none', ...F }, i === 0 ? 'bio+=.6' : '>+.05');
        });
        tl.fromTo(sign, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: .5, ease: 'power2.out', ...F }, '>+.1')
            .to({}, { duration: .4 });

        return {
            timeline: tl,
            static() {
                gsap.set([card, bio, avatar, tabs, sign, ...idText], { clearProps: 'all' });
                gsap.set([cover, ...lines], { clearProps: 'clipPath' });
                gsap.set(skel, { display: 'none' });
            },
            dispose() {},
        };
    },
};
