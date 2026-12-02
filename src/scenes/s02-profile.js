// s02-profile: Profile: View Profile. Owned by the s02-profile scene agent (see docs/SCENE-CONTRACT.md).
// Beats (storyboard): chat slides aside -> cursor right-clicks the name -> context card "View Profile" ->
// click -> social-style profile (cover, photo, name, headline) -> camera pushes to the bio, which types
// out line by line. End state: profile header + full bio, readable (static mode shows the same).
import './s02-profile.css';

export default {
    id: 's02-profile',
    title: 'Profile: View Profile',
    length: 4,
    camera: {
        home: { position: [0, 0, 14], target: [0, 0, 0], fov: 40 },
        handoff: 'push',
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile, quality } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];

        // ---------- 3D: hairline orbit rings + a few drifting "dots", like a cover backdrop ----------
        const group = new THREE.Group();
        group.position.set(isMobile ? 0 : 5, isMobile ? 2.5 : 0.5, -4);
        // the orbit rings + dots read as a 'galaxy' over the profile (user): built but not added to the scene
        group.visible = false;
        const ringMat = new THREE.MeshBasicMaterial({ color: theme.colors.machine, transparent: true, opacity: .55 });
        const ringGeos = [3.2, 4.4, 5.6].map((r) => new THREE.TorusGeometry(r, .018, 6, quality === 'low' ? 96 : 180));
        const rings = ringGeos.map((g, i) => {
            const m = new THREE.Mesh(g, ringMat);
            m.rotation.set(1.1 + i * .22, i * .4, 0);
            group.add(m);
            return m;
        });
        const dotCount = quality === 'low' ? 24 : 60;
        const dotGeo = new THREE.SphereGeometry(.07, 8, 6);
        const dotMat = new THREE.MeshBasicMaterial({ color: theme.colors.human });
        const dots = new THREE.InstancedMesh(dotGeo, dotMat, dotCount);
        const seeds = Array.from({ length: dotCount }, (_, i) => ({
            r: 3 + (i % 3) * 1.2, a: (i / dotCount) * Math.PI * 2, s: .08 + ((i * 37) % 11) / 100, y: (((i * 53) % 17) / 17 - .5) * 2,
        }));
        const m4 = new THREE.Matrix4();
        group.add(dots);
        group.scale.setScalar(.001);

        const offFrame = ctx.onFrame((dt, t) => {
            rings.forEach((r, i) => { r.rotation.z += dt * (.05 + i * .03); });
            for (let i = 0; i < dotCount; i++) {
                const d = seeds[i];
                const a = d.a + t * d.s;
                m4.makeTranslation(Math.cos(a) * d.r, d.y + Math.sin(t * .6 + i) * .15, Math.sin(a) * d.r);
                dots.setMatrixAt(i, m4);
            }
            dots.instanceMatrix.needsUpdate = true;
        });
        const offTheme = ctx.onTheme((t) => { ringMat.color.copy(t.colors.machine); dotMat.color.copy(t.colors.human); });

        // ---------- DOM ----------
        const chat = $('.s02-chat');
        const name = $('.s02-chat__name');
        const menu = $('.s02-menu');
        const viewItem = $('.s02-menu__item--active');
        const card = $('.s02-card');
        const cover = $('.s02-cover');
        const avatar = $('.s02-avatar');
        const idText = $$('.s02-id__text > *');
        const tabs = $('.s02-tabs');
        const bio = $('.s02-bio');
        const lines = $$('.s02-line');
        const sign = $('.s02-sign');
        const F = { immediateRender: false };

        // Pre-roll state (progress 0). Static mode jumps to the end, so these never show there.
        gsap.set(chat, { autoAlpha: 1, x: 0 });
        gsap.set(menu, { autoAlpha: 0, scale: .9 });
        gsap.set([card, bio], { autoAlpha: 0 });
        gsap.set(lines, { clipPath: 'inset(0 100% 0 0)' });
        gsap.set(sign, { autoAlpha: 0 });

        const tl = gsap.timeline();

        // Beat 1: chat window slides aside; cursor returns and right-clicks the name.
        tl.fromTo(chat, { x: 0 }, { x: isMobile ? 0 : '-6vw', duration: .8, ease: 'power2.inOut', ...F })
            .add(cursor.enter(name, { from: 'right' }), '<')
            .add(cursor.hover())
            .add(cursor.rightClick({ onClick: (fwd) => name.style.setProperty('background', fwd ? 'var(--machine-soft)' : '') }))
            .fromTo(menu, { autoAlpha: 0, scale: .9, y: -6 }, { autoAlpha: 1, scale: 1, y: 0, duration: .35, ease: 'expo.out', transformOrigin: '0 0', ...F }, '<+.05');

        // Beat 2: cursor clicks "View Profile"; the page transforms into the profile.
        tl.add(cursor.moveTo(viewItem, { duration: .7 }))
            .add(cursor.hover({ duration: .2 }))
            .add(cursor.click())
            .add('open')
            .fromTo(chat, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: .94, x: isMobile ? 0 : '-16vw', duration: .5, ease: 'power2.in', ...F }, 'open')
            .fromTo(card, { autoAlpha: 0 }, { autoAlpha: 1, duration: .2, ...F }, 'open+=.15')
            .fromTo(cover, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .7, ease: 'expo.out', ...F }, 'open+=.2')
            .fromTo(group.scale, { x: .001, y: .001, z: .001 }, { x: 1, y: 1, z: 1, duration: 1, ease: 'expo.out', ...F }, 'open+=.2')
            .fromTo(avatar, { autoAlpha: 0, scale: .6 }, { autoAlpha: 1, scale: 1, duration: .5, ease: 'back.out(1.6)', ...F }, 'open+=.5')
            .fromTo(idText, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .08, ease: 'power2.out', ...F }, 'open+=.6')
            .fromTo(tabs, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ...F }, 'open+=.9')
            .add(cursor.exit({ to: 'right' }), 'open+=.9');

        // Beat 3: camera pushes toward the bio; it fills the screen and types out line by line.
        tl.add('bio', '+=.2')
            .add(director.to({ position: [0, -.6, 8], target: [0, -.8, 0], fov: 38 }, { duration: 1.4, ease: 'power2.inOut' }), 'bio')
            .fromTo(card, { y: 0, scale: 1 }, { y: isMobile ? -10 : -20, scale: .94, duration: 1.2, ease: 'power2.inOut', transformOrigin: '50% 0', ...F }, 'bio')
            .fromTo(bio, { autoAlpha: 0, scale: .94, y: 30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1, ease: 'power2.out', transformOrigin: '0 50%', ...F }, 'bio+=.2');
        lines.forEach((ln, i) => {
            tl.fromTo(ln, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .9, ease: 'none', ...F }, i === 0 ? 'bio+=.6' : '>+.05');
        });
        tl.fromTo(sign, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: .5, ease: 'power2.out', ...F }, '>+.1')
            .to({}, { duration: .4 }); // short hold on the finished bio

        return {
            timeline: tl,
            static() {
                gsap.set([card, bio, avatar, tabs, sign, ...idText], { clearProps: 'all' });
                gsap.set([cover, ...lines], { clearProps: 'clipPath' });
                gsap.set(chat, { display: 'none' });
            },
            dispose() {
                offFrame(); offTheme();
                ringGeos.forEach((g) => g.dispose()); ringMat.dispose();
                dotGeo.dispose(); dotMat.dispose(); dots.dispose();
                scene.remove(group);
            },
        };
    },
};
