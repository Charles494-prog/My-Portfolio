// s04-hire: Why should we hire you? Owned by the s04-hire scene agent (see docs/SCENE-CONTRACT.md).
// Storyboard: the feed scrolls up, a new post types itself, my comment lands, then the feed
// swipes sideways into the dashboard (s05) like switching apps.
import './s04-hire.css';

export default {
    id: 's04-hire',
    title: 'Why should we hire you?',
    length: 3,
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
        handoff: 'push',
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile, quality } = ctx;
        const feed = stage.querySelector('.s04-hire__feed');
        const old = stage.querySelector('.s04-hire__old');
        const post = stage.querySelector('.s04-hire__post');
        const q = stage.querySelector('.s04-hire__q');
        const comment = stage.querySelector('.s04-hire__comment');
        const reply = stage.querySelector('.s04-hire__reply');

        // Split the question into letters for the typing beat. The heading keeps an aria-label,
        // so the text stays whole for screen readers and search.
        const text = q.textContent.trim();
        q.setAttribute('aria-label', text);
        q.textContent = '';
        const chars = [...text].map((c) => {
            const s = document.createElement('span');
            s.className = 's04-hire__ch';
            s.setAttribute('aria-hidden', 'true');
            s.textContent = c;
            q.appendChild(s);
            return s;
        });

        // 3D: a column of thin "feed" slabs behind the text that drift up, then swipe sideways.
        const count = quality === 'low' ? 5 : 9;
        const geo = new THREE.BoxGeometry(isMobile ? 4 : 6, 1.1, .06);
        const mat = new THREE.MeshStandardMaterial({ color: theme.colors.surfaceSolid, roughness: .8, transparent: true, opacity: .55 });
        const edgeGeo = new THREE.EdgesGeometry(geo);
        const edgeMat = new THREE.LineBasicMaterial({ color: theme.colors.machine, transparent: true, opacity: .35 });
        const column = new THREE.Group();
        for (let i = 0; i < count; i++) {
            const m = new THREE.Mesh(geo, mat);
            m.add(new THREE.LineSegments(edgeGeo, edgeMat));
            m.position.set(0, -i * 1.6, -i * .02);
            column.add(m);
        }
        column.position.set(isMobile ? 0 : 5, 4, -6);
        column.rotation.y = -.35;
        scene.add(column);
        const offFrame = ctx.onFrame((dt, t) => { column.rotation.x = Math.sin(t * .4) * .03; });
        const offTheme = ctx.onTheme((th) => { mat.color.copy(th.colors.surfaceSolid); edgeMat.color.copy(th.colors.machine); });

        const F = { immediateRender: false };
        const tl = gsap.timeline();

        // Beat 1: the feed scrolls up, the new post arrives.
        tl.fromTo(old, { y: 0, autoAlpha: 1 }, { y: -40, autoAlpha: .35, duration: 1, ease: 'power2.inOut', ...F }, 0)
            .fromTo(column.position, { y: 4 }, { y: 4 + 1.6 * 2, duration: 1, ease: 'power2.inOut', ...F }, 0)
            .fromTo(post, { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .8, ease: 'power2.out', ...F }, .3)
            .fromTo(chars, { autoAlpha: 0 }, { autoAlpha: 1, duration: .02, stagger: 1.4 / chars.length, ease: 'none', ...F }, 1.1);

        // Beat 2: my comment appears right away; the cursor points at it.
        tl.add(cursor.enter(comment, { from: 'right' }), 2.4)
            .fromTo(comment, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, ease: 'expo.out', ...F }, 2.6)
            .fromTo(reply, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ease: 'power2.out', ...F }, 2.8)
            .add(cursor.moveTo({ el: reply, at: [.9, .5] }, { duration: .6 }), 2.9)
            .add(cursor.hover({ hold: .5 }))
            .add(director.to({ position: [0, 0, 10.5], target: [0, 0, 0], fov: 40 }, { duration: 1.2, ease: 'power2.inOut' }), 2.6);

        // Beat 3: swipe sideways into the dashboard, like switching apps. The cursor drags the feed.
        const swipe = tl.duration() + .2;
        tl.add(cursor.drag({ x: .05, y: .5 }, { duration: .8 }), swipe)
            .fromTo(feed, { xPercent: 0, autoAlpha: 1 }, { xPercent: -45, autoAlpha: 0, duration: .9, ease: 'power2.in', ...F }, swipe + .1)
            .fromTo(column.position, { x: column.position.x }, { x: column.position.x - 12, duration: .9, ease: 'power2.in', ...F }, swipe + .1)
            .add(cursor.exit({ to: 'left' }), swipe + .9)
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: .9, ease: 'power2.inOut' }), swipe + .1);

        return {
            timeline: tl,
            // Static mode (Skip animation / reduced motion / no WebGL): the timeline sits at its end,
            // where the feed has swiped away. Put the finished post back so the layout reads.
            static() {
                gsap.set([feed, post, comment, reply, ...chars], { clearProps: 'all' });
                gsap.set(old, { clearProps: 'all' });
            },
            dispose() {
                offFrame(); offTheme();
                scene.remove(column);
                geo.dispose(); mat.dispose(); edgeGeo.dispose(); edgeMat.dispose();
                q.textContent = text; q.removeAttribute('aria-label');
            },
        };
    },
};
