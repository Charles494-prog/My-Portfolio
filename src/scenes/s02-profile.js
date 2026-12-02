// s02-profile: Profile: View Profile. Owned by the s02-profile scene agent (see docs/SCENE-CONTRACT.md).
// Feedback item 10i + item 1: arrives from "View profile" in scene 1 -> skeleton loading -> resolves into the
// profile (cover, photo, name below the banner beside the photo, headline). Round 3 item 15: a Facebook-like
// "Intro" panel shows the bio cut off; the view zooms in and pans onto it, the cursor clicks "See more..." and the
// full bio typewrites, signed "Charles". No 3D.
import './s02-profile.css';

export default {
    id: 's02-profile',
    title: 'Profile: View Profile',
    camera: {
        home: { position: [0, 0, 14], target: [0, 0, 0], fov: 40 },
        handoff: 'push',
    },

    mount(ctx) {
        const { gsap, director, cursor, stage, isMobile, isStatic } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];

        const skel = $('.s02-skel');
        const card = $('.s02-card');
        const cover = $('.s02-cover');
        const avatar = $('.s02-avatar');
        const idText = $$('.s02-id__text > *');
        const tabs = $('.s02-tabs');
        const intro = $('.s02-intro');
        const bio = $('.s02-bio');
        const more = $('.s02-more');
        const type = $('.s02-type');
        const sign = $('.s02-sign');
        const full = $('.s02-bio__text').textContent.trim();
        const setOpen = (on) => { bio.classList.toggle('is-open', on); more.setAttribute('aria-expanded', String(on)); };
        // Visitor can click See more too: shows the whole bio at once.
        const onMore = () => { setOpen(true); type.textContent = full; };
        more.addEventListener('click', onMore);
        const APPLE = 'expo.out';
        const SMOOTH = 'power3.inOut';
        const F = { immediateRender: false };

        if (!isStatic) {
            gsap.set(skel, { autoAlpha: 1 });
            gsap.set([card, intro], { autoAlpha: 0 });
            setOpen(false);
            type.textContent = '';
        }

        const tl = gsap.timeline();
        // Beat 1: skeleton holds while "loading", then resolves into the profile.
        tl.fromTo(skel, { autoAlpha: 1 }, { autoAlpha: 0, duration: .4, ease: 'power2.in', ...F }, 1.4)
            .add('open', '<')
            .fromTo(card, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, ...F }, 'open')
            .fromTo(cover, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .7, ease: APPLE, ...F }, 'open')
            .fromTo(avatar, { autoAlpha: 0, scale: .8 }, { autoAlpha: 1, scale: 1, duration: .5, ease: 'expo.out', ...F }, 'open+=.2')
            .fromTo(idText, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .08, ease: 'power2.out', ...F }, 'open+=.3')
            .fromTo(tabs, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ...F }, 'open+=.6');

        // Beat 2: the Intro panel rises in, bio cut off at two lines.
        tl.add('intro', '+=.6')
            .fromTo(intro, { autoAlpha: 0, y: 28, scale: .98, filter: 'blur(6px)' }, { autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 1.1, ease: APPLE, ...F }, 'intro');

        // Beat 3: zoom in on the Intro and pan right onto it (camera + matching DOM move), cursor clicks See more.
        const zx = isMobile ? 0 : 6, zs = isMobile ? 1.06 : 1.18;
        tl.add('zoom', '+=.5')
            .add(director.zoomIn({ by: 4, fov: 2, duration: 1.4, ease: SMOOTH }), 'zoom')
            .fromTo(card, { autoAlpha: 1, y: 0 }, { autoAlpha: .35, y: isMobile ? -12 : -24, duration: 1.4, ease: SMOOTH, ...F }, 'zoom')
            .fromTo(intro, { scale: 1, xPercent: 0 }, { scale: zs, xPercent: zx, duration: 1.4, ease: SMOOTH, ...F }, 'zoom')
            .add(director.panRight({ by: 2.5, duration: 1.6, ease: SMOOTH }), 'zoom+=1.2')
            .fromTo(intro, { xPercent: zx }, { xPercent: zx - (isMobile ? 0 : 8), duration: 1.6, ease: SMOOTH, ...F }, 'zoom+=1.2')
            .add(cursor.enter(more, { from: 'right', duration: 1.1 }), 'zoom+=1.6')
            .add(cursor.hover({ hold: .3 }))
            .add(cursor.signal((f) => more.classList.toggle('is-hover', f)), '<')
            .add(cursor.click({ onClick: (f) => { more.classList.remove('is-hover'); setOpen(f); if (!f) type.textContent = ''; } }))
            .add(cursor.exit({ to: 'right', duration: .7 }), '+=.3');

        // Beat 4: the full bio typewrites, then the signature settles in.
        const tw = { n: 0 };
        tl.add('type', '<-.5')
            .fromTo(tw, { n: 0 }, { n: full.length, duration: Math.min(7, full.length * .03), ease: 'none', immediateRender: false,
                onUpdate: () => { type.textContent = full.slice(0, Math.round(tw.n)); } }, 'type')
            .fromTo(sign, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .8, ease: APPLE, ...F }, '>+.15')
            .add(director.zoomOut({ by: 2, duration: 1.4, ease: SMOOTH }), '>+.3')
            .fromTo(card, { autoAlpha: .35 }, { autoAlpha: 1, duration: 1.2, ease: SMOOTH, ...F }, '<')
            .fromTo(intro, { scale: zs }, { scale: 1, xPercent: 0, duration: 1.4, ease: SMOOTH, ...F }, '<')
            .to({}, { duration: .5 });

        return {
            timeline: tl,
            static() {
                gsap.set([card, intro, avatar, tabs, sign, ...idText], { clearProps: 'all' });
                gsap.set(cover, { clearProps: 'clipPath' });
                setOpen(true);
                type.textContent = full;
                gsap.set(skel, { display: 'none' });
            },
            dispose() { more.removeEventListener('click', onMore); },
        };
    },
};
