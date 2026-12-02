// s03-belief: Belief: Machine vs Human. Owned by the s03-belief scene agent (see docs/SCENE-CONTRACT.md).
// Storyboard: a feed post captioned "Machine vs Human" with two shimmering photos. They load; the cursor opens
// the computer (machine list), closes it, opens the person (human list) and the person flexes a bicep.
import './s03-belief.css';

const HOME = { position: [0, 0, 12], target: [0, 0, 0], fov: 40 };

export default {
    id: 's03-belief',
    title: 'Belief: Machine vs Human',
    length: 4,
    camera: { home: HOME, handoff: 'zoomOut' },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile, isStatic } = ctx;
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

        // ---------- 3D: glowing computer (left) and a flexing arm (right, fallback for the flex photo) ----------
        const disposables = [];
        const track = (o) => (disposables.push(o), o);
        const matBody = track(new THREE.MeshStandardMaterial({ color: theme.colors.ink2, roughness: .55, metalness: .2 }));
        const matScreen = track(new THREE.MeshStandardMaterial({ color: theme.colors.machine, emissive: theme.colors.machine, emissiveIntensity: .9, roughness: .3 }));
        const matSkin = track(new THREE.MeshStandardMaterial({ color: theme.colors.human, roughness: .6 }));

        const spread = isMobile ? 2.4 : 5.2;
        const computer = new THREE.Group();
        const monitor = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 2.1, .18)), matBody);
        const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(2.9, 1.8)), matScreen);
        screen.position.z = .1;
        const neck = new THREE.Mesh(track(new THREE.BoxGeometry(.3, .8, .12)), matBody);
        neck.position.y = -1.4;
        const base = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, .1, .7)), matBody);
        base.position.y = -1.8;
        const glow = new THREE.PointLight(theme.colors.machine, 0, 8);
        glow.position.z = 1.2;
        computer.add(monitor, screen, neck, base, glow);
        computer.position.set(-spread, isMobile ? -2.6 : -.4, -4);
        computer.rotation.y = .35;

        // Arm: shoulder at origin, upper arm along +x, elbow pivot rotates the forearm up into a flex.
        const arm = new THREE.Group();
        const upper = new THREE.Mesh(track(new THREE.CapsuleGeometry(.32, 1.6, 6, 14)), matSkin);
        upper.rotation.z = Math.PI / 2; upper.position.x = .9;
        const bulge = new THREE.Mesh(track(new THREE.SphereGeometry(.42, 20, 14)), matSkin);
        bulge.position.set(.95, .18, 0);
        const elbow = new THREE.Group();
        elbow.position.x = 1.9;
        const fore = new THREE.Mesh(track(new THREE.CapsuleGeometry(.27, 1.4, 6, 14)), matSkin);
        fore.rotation.z = Math.PI / 2; fore.position.x = .8;
        const fist = new THREE.Mesh(track(new THREE.SphereGeometry(.36, 18, 12)), matSkin);
        fist.position.x = 1.65;
        elbow.add(fore, fist);
        arm.add(upper, bulge, elbow);
        arm.position.set(spread - 1.6, isMobile ? -2.8 : -1, -4);
        arm.rotation.y = -.35;

        scene.add(computer, arm);

        const offTheme = ctx.onTheme((t) => {
            matBody.color.copy(t.colors.ink2);
            matScreen.color.copy(t.colors.machine); matScreen.emissive.copy(t.colors.machine);
            matSkin.color.copy(t.colors.human);
            glow.color.copy(t.colors.machine);
        });
        // Idle motion only (no story beats here).
        const offFrame = ctx.onFrame((dt, t) => {
            computer.position.y += Math.sin(t * 1.1) * dt * .08;
            arm.position.y += Math.cos(t * .9) * dt * .08;
        });

        // ---------- Initial (pre-scroll) state: photos loading, lists hidden ----------
        if (!isStatic) {
            gsap.set(shimmers, { opacity: 1 });
            gsap.set(arts, { opacity: 0 });
            gsap.set([...itemsM, ...itemsH], { autoAlpha: 0, y: 14 });
        }

        const fr = { immediateRender: false };
        const reveal = (els) => gsap.fromTo(els, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .22, ease: 'power2.out', ...fr });
        // "Expand to fill": the opened column takes the row, the other folds away; reverses cleanly.
        const open = (big, small) => gsap.timeline()
            .fromTo(big, { flexGrow: 1 }, { flexGrow: 8, duration: .7, ease: 'expo.out', ...fr }, 0)
            .fromTo(small, { flexGrow: 1, autoAlpha: 1 }, { flexGrow: .0001, autoAlpha: 0, duration: .5, ease: 'power2.out', ...fr }, 0);
        const close = (big, small) => gsap.timeline()
            .fromTo(big, { flexGrow: 8 }, { flexGrow: 1, duration: .6, ease: 'power2.inOut', ...fr }, 0)
            .fromTo(small, { flexGrow: .0001, autoAlpha: 0 }, { flexGrow: 1, autoAlpha: 1, duration: .6, ease: 'power2.inOut', ...fr }, 0);
        const pressed = (btn) => cursor.signal((on) => btn.setAttribute('aria-pressed', String(on)));

        const tl = gsap.timeline();
        // Beat 1: photos load in.
        tl.fromTo(shimmers, { opacity: 1 }, { opacity: 0, duration: .6, stagger: .2, ease: 'power2.out', ...fr })
            .fromTo(arts, { opacity: 0 }, { opacity: 1, duration: .6, stagger: .2, ease: 'power2.out', ...fr }, '<');

        // Beat 2: click the computer; it expands; the machine list appears.
        tl.add(cursor.enter({ el: photoM, at: [.5, .5] }, { from: 'left' }))
            .add(cursor.hover())
            .add(cursor.click())
            .add(pressed(photoM), '<')
            .add(open(colM, colH), '<')
            .fromTo(glow, { intensity: 0 }, { intensity: 6, duration: .7, ease: 'power2.out', ...fr }, '<')
            .add(director.to({ position: [-spread * .5, 0, 9.5], target: [-spread, -.4, -4], fov: 40 }, { duration: .9, ease: 'power2.inOut' }), '<')
            .add(reveal(itemsM));

        // Beat 3: the photo closes; the cursor clicks the person.
        tl.add(cursor.signal((on) => photoM.setAttribute('aria-pressed', String(!on))))
            .add(close(colM, colH), '+=.2')
            .add(director.to(HOME, { duration: .7, ease: 'power2.inOut' }), '<')
            .fromTo(glow, { intensity: 6 }, { intensity: 1.5, duration: .6, ...fr }, '<')
            .add(cursor.moveTo({ el: photoH, at: [.5, .5] }))
            .add(cursor.click())
            .add(pressed(photoH), '<')
            .add(open(colH, colM), '<')
            .add(director.to({ position: [spread * .5, 0, 9.5], target: [spread - .6, -1, -4], fov: 40 }, { duration: .9, ease: 'power2.inOut' }), '<')
            .add(reveal(itemsH));

        // Beat 4: the person flexes (SVG and 3D arm together).
        tl.addLabel('flex')
            .fromTo(elbow.rotation, { z: 0 }, { z: 2.2, duration: .7, ease: 'back.out(2)', ...fr }, 'flex')
            .fromTo(bulge.scale, { x: 1, y: 1, z: 1 }, { x: 1.35, y: 1.45, z: 1.35, duration: .7, ease: 'back.out(2)', ...fr }, 'flex')
            .fromTo(forearm, { rotation: 75, svgOrigin: '142 74' }, { rotation: 0, svgOrigin: '142 74', duration: .7, ease: 'back.out(2)', ...fr }, 'flex')
            .fromTo(bicep, { scale: .6, transformOrigin: '50% 50%' }, { scale: 1.25, transformOrigin: '50% 50%', duration: .7, ease: 'back.out(2)', ...fr }, 'flex');

        // Close: both sides side by side (the readable end state), cursor leaves, camera home for the handoff.
        tl.add(cursor.signal((on) => photoH.setAttribute('aria-pressed', String(!on))), '+=.3')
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
                offFrame(); offTheme();
                photoM.removeEventListener('click', onM);
                photoH.removeEventListener('click', onH);
                scene.remove(computer, arm);
                disposables.forEach((d) => d.dispose());
            },
        };
    },
};
