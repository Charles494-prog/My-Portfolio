// s10-built: What I have built. Owned by the s10-built scene agent (see docs/SCENE-CONTRACT.md).
// Beats (storyboard): camera zooms out and the site becomes a window inside a browser -> cursor clicks the
// address bar, charlesandreigalvan.com becomes WhatIhaveBuilt.com -> zoom out again, a skeleton loader
// resolves into a file manager of project folders -> cursor opens a folder and its README.txt window.
// End state (static / Skip animation): browser with the new URL, all folders listed, E-Skwela open with README.
import './s10-built.css';

export default {
    id: 's10-built',
    title: 'What I have built',
    length: 4,
    camera: {
        home: { position: [0, 0, 14], target: [0, 0, 0], fov: 40 },
        handoff: 'zoomOut',
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile, isStatic } = ctx;
        const $ = (s) => stage.querySelector(s);
        const browser = $('.s10-browser');
        const chrome = $('.s10-chrome');
        const address = $('.s10-address');
        const skeleton = $('.s10-skeleton');
        const files = $('.s10-files');
        const head = $('.s10-head');
        const first = $('.s10-item[data-project="eskwela"] > .s10-folder');
        const firstName = first.querySelector(':scope > summary');
        const readme = first.querySelector('.s10-readme');
        const readmeFile = readme.querySelector(':scope > summary');
        const readmeWin = readme.querySelector('.s10-readme__win');
        const items = [...stage.querySelectorAll('.s10-item')];

        // ---------- 3D: receding browser-window outlines that sell the "zoom out" ----------
        const panes = new THREE.Group();
        const n = isMobile ? 3 : 5;
        const geo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(isMobile ? 6 : 16, isMobile ? 9 : 10));
        const barGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(isMobile ? 6 : 16, .8));
        const mat = new THREE.LineBasicMaterial({ color: theme.colors.machine, transparent: true, opacity: .22 });
        const accent = new THREE.LineBasicMaterial({ color: theme.colors.human, transparent: true, opacity: .35 });
        for (let i = 0; i < n; i++) {
            const g = new THREE.Group();
            g.add(new THREE.LineSegments(geo, i === 0 ? accent : mat));
            const bar = new THREE.LineSegments(barGeo, mat);
            bar.position.y = (isMobile ? 4.5 : 5) - .4;
            g.add(bar);
            g.position.set(i * .6, i * .3, -4 - i * 4);
            panes.add(g);
        }
        scene.add(panes);
        const offFrame = ctx.onFrame((dt, t) => { panes.rotation.y = Math.sin(t * .2) * .06; panes.position.y = Math.sin(t * .5) * .15; });
        const offTheme = ctx.onTheme((th) => { mat.color.copy(th.colors.machine); accent.color.copy(th.colors.human); });

        // ---------- Starting DOM state for the scrubbed story (static keeps the HTML end state) ----------
        const setOpen = (on) => { first.open = on; };
        const setReadme = (on) => { readme.open = on; };
        if (!isStatic) {
            address.classList.add('is-old');
            first.open = false;
            readme.open = false;
        }

        const tl = gsap.timeline();
        const io = { immediateRender: false };
        // Beat 1: the page shrinks into a browser window.
        tl.fromTo(browser, { scale: 1.18, y: 30 }, { scale: 1.06, y: 0, duration: 1, ease: 'power2.inOut', ...io })
            .fromTo(chrome, { autoAlpha: 0 }, { autoAlpha: 1, duration: .6, ease: 'power2.out', ...io }, '<.3')
            .fromTo(head, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power2.out', ...io }, '<')
            .fromTo(files, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01, ...io }, 0)
            .add(director.to({ position: [0, 0, 18], target: [0, 0, -2], fov: 40 }, { duration: 1 }), 0);

        // Beat 2: click the address bar, URL changes.
        tl.add(cursor.enter({ el: address, at: [.35, .5] }, { from: 'right' }))
            .add(cursor.hover())
            .add(cursor.click())
            .add(cursor.signal((on) => address.classList.toggle('is-old', !on)));

        // Beat 3: zoom out again, skeleton resolves into the file manager.
        tl.fromTo(browser, { scale: 1.06 }, { scale: 1, duration: .9, ease: 'power2.inOut', ...io })
            .add(director.to({ position: [0, 0, 24], target: [0, 0, -4], fov: 40 }, { duration: .9 }), '<')
            .fromTo(skeleton, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, ...io }, '<')
            .fromTo(skeleton, { autoAlpha: 1 }, { autoAlpha: 0, duration: .4, ...io }, '>.4')
            .fromTo(files, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ...io }, '<')
            .fromTo(items, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, stagger: .06, duration: .4, ease: 'power2.out', ...io }, '<');

        // Beat 4: open a folder, then its README.txt window.
        tl.add(cursor.moveTo(firstName, { duration: .8 }))
            .add(cursor.click())
            .add(cursor.signal(setOpen))
            .add(cursor.moveTo(readmeFile, { duration: .6 }))
            .add(cursor.click())
            .add(cursor.signal(setReadme))
            .fromTo(readmeWin, { scale: .9, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .5, ease: 'expo.out', ...io })
            .add(cursor.exit({ to: 'right' }), '+=.3')
            .add(director.to({ position: [0, 0, 14], target: [0, 0, 0], fov: 40 }, { duration: .8 }), '<');

        return {
            timeline: tl,
            static() {
                address.classList.remove('is-old');
                first.open = true;
                readme.open = true;
                gsap.set([browser, chrome, head, files, readmeWin, ...items], { clearProps: 'all' });
                gsap.set(skeleton, { autoAlpha: 0 });
            },
            dispose() {
                offFrame(); offTheme();
                geo.dispose(); barGeo.dispose(); mat.dispose(); accent.dispose();
                scene.remove(panes);
            },
        };
    },
};
