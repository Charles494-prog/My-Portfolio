// s10-built: What I have built. Owned by the s10-built scene agent (see docs/SCENE-CONTRACT.md).
// Beats (feedback item 3): browser window -> cursor clicks the address bar, the old URL is selected, deleted
// and WhatIhaveBuilt.com is typed letter by letter -> camera closes up, a skeleton loader resolves into a file
// manager of project folders inside the browser -> cursor opens a folder and its README.txt window.
// End state (static / Next mid-scene): browser with the new URL, all folders listed, E-Skwela open with README.
import './s10-built.css';

export default {
    id: 's10-built',
    title: 'What I have built',
    camera: {
        home: { position: [0, 0, 14], target: [0, 0, 0], fov: 40 },
        handoff: 'zoomOut',
    },

    mount(ctx) {
        const { gsap, cursor, director, stage, isStatic } = ctx;
        const $ = (s) => stage.querySelector(s);
        const browser = $('.s10-browser');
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

        const typed = $('.s10-typed');
        const OLD = 'charlesandreigalvan.com';
        const NEW = typed.textContent.trim() || 'WhatIhaveBuilt.com';
        // No 3D in this scene: the old receding outline panes read as a stray hairline box behind the title.

        // URL text is a pure function of two proxies, so the playhead can move both ways.
        const del = { k: OLD.length };
        const typ = { n: 0 };
        const renderUrl = () => {
            const n = Math.round(typ.n);
            typed.textContent = n > 0 ? NEW.slice(0, n) : OLD.slice(0, Math.round(del.k));
        };
        const setSel = (on) => address.classList.toggle('is-selected', on);
        const setFocus = (on) => address.classList.toggle('is-focus', on);
        const setOpen = (on) => { first.open = on; };
        const setReadme = (on) => { readme.open = on; };
        if (!isStatic) {
            renderUrl();
            first.open = false;
            readme.open = false;
            gsap.set(files, { autoAlpha: 0 });
        }

        const tl = gsap.timeline();
        const io = { immediateRender: false };
        // Beat 1: the page becomes a browser window, showing the old address.
        tl.fromTo(browser, { scale: .96, y: 24, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: .8, ease: 'power2.out', ...io })
            .fromTo(head, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power2.out', ...io }, '<')
            .fromTo(files, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01, ...io }, 0)
            .fromTo(skeleton, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01, ...io }, 0);

        // Beat 2: click the address bar, select the URL, delete it, type the new one letter by letter.
        tl.add(cursor.enter({ el: address, at: [.4, .5] }, { from: 'right' }))
            .add(cursor.click())
            .add(cursor.signal(setFocus))
            .add(cursor.signal(setSel), '+=.25')
            .add(cursor.signal((on) => setSel(!on)), '+=.45')
            .fromTo(del, { k: OLD.length }, { k: 0, duration: .45, ease: 'none', onUpdate: renderUrl, ...io })
            .fromTo(typ, { n: 0 }, { n: NEW.length, duration: NEW.length * .08, ease: 'none', onUpdate: renderUrl, ...io }, '+=.2')
            .add(cursor.signal((on) => setFocus(!on)), '+=.3')
            .add(cursor.exit({ to: 'right', duration: .5 }), '<');

        // Beat 3: zoom/close up into the page; skeleton loads inside the browser, then the file manager.
        tl.add(director.to({ position: [0, 0, 10], target: [0, 0, 0], fov: 40 }, { duration: .9 }))
            .fromTo(browser, { scale: 1 }, { scale: 1.03, duration: .9, ease: 'power2.inOut', ...io }, '<')
            .fromTo(skeleton, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, ...io }, '<.3')
            .fromTo(skeleton, { autoAlpha: 1 }, { autoAlpha: 0, duration: .4, ...io }, '>.9')
            .fromTo(files, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ...io }, '<')
            .fromTo(items, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, stagger: .06, duration: .4, ease: 'power2.out', ...io }, '<')
            .fromTo(browser, { scale: 1.03 }, { scale: 1, duration: .6, ease: 'power2.inOut', ...io }, '>.2');

        // Beat 4: open a folder, then its README.txt window.
        tl.add(cursor.enter(firstName, { from: 'right', duration: .8 }))
            .add(cursor.click())
            .add(cursor.signal(setOpen))
            .add(cursor.moveTo(readmeFile, { duration: .6 }))
            .add(cursor.click())
            .add(cursor.signal(setReadme))
            .fromTo(readmeWin, { scale: .9, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .5, ease: 'expo.out', ...io })
            .add(cursor.exit({ to: 'right' }), '+=.4')
            .add(director.to({ position: [0, 0, 14], target: [0, 0, 0], fov: 40 }, { duration: .8 }), '<');

        return {
            timeline: tl,
            static() {
                typed.textContent = NEW;
                address.classList.remove('is-selected', 'is-focus');
                first.open = true;
                readme.open = true;
                gsap.set([browser, head, files, readmeWin, ...items], { clearProps: 'all' });
                gsap.set(skeleton, { autoAlpha: 0 });
            },
            dispose() {},
        };
    },
};
