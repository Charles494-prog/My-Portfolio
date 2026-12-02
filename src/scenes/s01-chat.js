// s01-chat: Start: the chat. Owned by the s01-chat scene agent (see docs/SCENE-CONTRACT.md).
// Storyboard Scene 1: an empty cream room, one floating chat bubble. The cursor clicks it, the chat window
// opens, a time-of-day greeting and lines type in, a visitor asks "Who are you?", Charles replies, and
// question chips jump to chapters.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import './s01-chat.css';

function greeting(date = new Date()) {
    const h = date.getHours();
    if (h < 12) return 'Good morning.';
    if (h < 18) return 'Good afternoon.';
    return 'Good evening.';
}

export default {
    id: 's01-chat',
    title: 'Start: the chat',
    length: 4,
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
        handoff: 'cut',
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, root, stage, theme, isMobile, quality, isStatic, goTo, onFrame, onTheme } = ctx;
        const $ = (s) => stage.querySelector(s);
        const $$ = (s) => [...stage.querySelectorAll(s)];

        // ---------- DOM ----------
        const openBtn = $('.s01-chat__open');
        const win = $('.s01-chat__window');
        const head = $('.s01-chat__head');
        const greet = $('.s01-chat__greet');
        greet.textContent = greeting();
        const [dots1, dots2] = $$('.s01-chat__dots');
        const [line1, line2] = $$('.s01-chat__msg:not(.s01-chat__msg--visitor):not(.s01-chat__msg--reply)');
        const visitor = $('.s01-chat__msg--visitor');
        const reply = $('.s01-chat__msg--reply');
        const chips = $$('.s01-chat__chip');
        const typed = [greet, line1, line2, reply];
        const fullText = new Map(typed.map((el) => [el, el.textContent]));

        const onChip = (e) => {
            const id = e.currentTarget.dataset.goto;
            if (!id || !document.getElementById(id)) return;
            e.preventDefault();
            goTo(id);
        };
        chips.forEach((c) => c.addEventListener('click', onChip));

        // Real click on the bubble: scroll far enough into the scene that the chat is open.
        const onOpen = () => {
            const top = root.getBoundingClientRect().top + window.scrollY;
            const span = Math.max(0, root.offsetHeight - window.innerHeight);
            window.scrollTo({ top: top + span * .45, behavior: ctx.reducedMotion ? 'auto' : 'smooth' });
        };
        openBtn.addEventListener('click', onOpen);

        // ---------- 3D: floating bubble + drifting particles ----------
        const bubble = new THREE.Group();
        const bodyGeo = new RoundedBoxGeometry(2.6, 1.7, .5, 6, .55);
        const bodyMat = new THREE.MeshStandardMaterial({ color: theme.colors.surfaceSolid, roughness: .45, metalness: 0 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        bubble.add(body);
        const tailGeo = new THREE.ConeGeometry(.32, .7, 4);
        const tail = new THREE.Mesh(tailGeo, bodyMat);
        tail.position.set(-.75, -.95, 0); tail.rotation.z = .55;
        bubble.add(tail);
        const dotGeo = new THREE.SphereGeometry(.16, 20, 14);
        const dotMat = new THREE.MeshStandardMaterial({ color: theme.colors.machine, roughness: .4 });
        const dots3d = [-.55, 0, .55].map((x) => {
            const d = new THREE.Mesh(dotGeo, dotMat); d.position.set(x, 0, .27); bubble.add(d); return d;
        });
        scene.add(bubble);

        const N = quality === 'high' ? 220 : 80;
        const pos = new Float32Array(N * 3);
        const seed = new Float32Array(N);
        for (let i = 0; i < N; i++) {
            pos[i * 3] = (Math.random() - .5) * 34;
            pos[i * 3 + 1] = (Math.random() - .5) * 20;
            pos[i * 3 + 2] = -Math.random() * 18 - 1;
            seed[i] = Math.random() * Math.PI * 2;
        }
        const ptsGeo = new THREE.BufferGeometry();
        ptsGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const ptsMat = new THREE.PointsMaterial({ color: theme.colors.muted, size: isMobile ? .07 : .06, transparent: true, opacity: .45, depthWrite: false });
        const points = new THREE.Points(ptsGeo, ptsMat);
        scene.add(points);

        const offTheme = onTheme((t) => {
            bodyMat.color.copy(t.colors.surfaceSolid);
            dotMat.color.copy(t.colors.machine);
            ptsMat.color.copy(t.colors.muted);
        });

        // Idle motion only (no story beats here).
        const bob = { y: 0 };
        const offFrame = onFrame((dt, t) => {
            bob.y = Math.sin(t * 1.4) * .12;
            body.position.y = bob.y; tail.position.y = -.95 + bob.y;
            bubble.rotation.y = Math.sin(t * .6) * .12;
            dots3d.forEach((d, i) => { d.position.y = bob.y + Math.max(0, Math.sin(t * 5 - i * .8)) * .1; });
            const a = ptsGeo.attributes.position.array;
            for (let i = 0; i < N; i++) {
                a[i * 3 + 1] += dt * .12;
                a[i * 3] += Math.sin(t * .3 + seed[i]) * dt * .05;
                if (a[i * 3 + 1] > 10) a[i * 3 + 1] = -10;
            }
            ptsGeo.attributes.position.needsUpdate = true;
        });

        // ---------- Initial (pre-scroll) state ----------
        if (!isStatic) {
            gsap.set(win, { autoAlpha: 0, scale: .9 });
            gsap.set([head, dots1, dots2, visitor, ...chips], { autoAlpha: 0 });
            typed.forEach((el) => { el.textContent = ''; });
        }

        // ---------- Timeline ----------
        const ff = (el, from, to) => gsap.fromTo(el, from, { ...to, immediateRender: false });
        const type = (el, duration) => {
            const full = fullText.get(el);
            const o = { n: 0 };
            return gsap.fromTo(o, { n: 0 }, {
                n: full.length, duration, ease: 'none', immediateRender: false,
                onUpdate: () => { el.textContent = full.slice(0, Math.round(o.n)); },
            });
        };
        const typingDots = (el, hold = .5) => gsap.timeline()
            .add(ff(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: .15 }))
            .add(ff(el, { autoAlpha: 1 }, { autoAlpha: 0, duration: .15 }), `+=${hold}`);
        const setExpanded = (on) => openBtn.setAttribute('aria-expanded', String(on));

        const tl = gsap.timeline();
        // Beat 1: cursor glides in on a curve, hovers, clicks the bubble.
        tl.add(cursor.enter(openBtn, { from: 'left', duration: 1.2 }))
            .add(cursor.hover({ hold: .3 }))
            .add(cursor.click({ onClick: setExpanded }));
        // Beat 2: cursor exits (ease-in) while the window opens (scale + fade, ease-out) and the bubble shrinks away.
        tl.add('open')
            .add(cursor.exit({ to: 'right', duration: .8 }), 'open')
            .add(ff(bubble.scale, { x: 1, y: 1, z: 1 }, { x: .001, y: .001, z: .001, duration: .6, ease: 'power2.in' }), 'open')
            .add(ff(bubble.position, { z: 0 }, { z: 3, duration: .6, ease: 'power2.in' }), 'open')
            .add(ff(win, { autoAlpha: 0, scale: .9 }, { autoAlpha: 1, scale: 1, duration: .8, ease: 'expo.out' }), 'open+=.2')
            .add(ff(head, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ease: 'power2.out' }), 'open+=.4')
            .add(director.to({ position: [0, .3, 10.5], target: [0, 0, -2], fov: 40 }, { duration: 2 }), 'open');
        // Beat 3: typing dots, then the greeting, then lines type in one at a time.
        tl.add(typingDots(dots1))
            .add(type(greet, .6))
            .add(type(line1, 1), '+=.2')
            .add(type(line2, 1.3), '+=.2');
        // Beat 4: the visitor asks, dots, Charles replies.
        tl.add(ff(visitor, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power2.out' }), '+=.3')
            .add(typingDots(dots2), '+=.2')
            .add(type(reply, 1.6));
        // Beat 5: question chips appear; settle the camera back toward home for the handoff.
        tl.add(ff(chips, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .1, ease: 'power2.out' }), '+=.2')
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: 1 }), '<');

        return {
            timeline: tl,
            static() {
                gsap.set(win, { autoAlpha: 1, scale: 1 });
                gsap.set([head, visitor, ...chips], { autoAlpha: 1, y: 0 });
                gsap.set([dots1, dots2], { autoAlpha: 0 });
                typed.forEach((el) => { el.textContent = fullText.get(el); });
            },
            dispose() {
                offFrame(); offTheme();
                chips.forEach((c) => c.removeEventListener('click', onChip));
                openBtn.removeEventListener('click', onOpen);
                scene.remove(bubble, points);
                [bodyGeo, tailGeo, dotGeo, ptsGeo].forEach((g) => g.dispose());
                [bodyMat, dotMat, ptsMat].forEach((m) => m.dispose());
            },
        };
    },
};
