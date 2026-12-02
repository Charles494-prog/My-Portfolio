// s10-built: What I have built. Owned by the s10-built scene agent (see docs/SCENE-CONTRACT.md).
// Round 4 (items 25, 34a): a Drive-like file browser inside a browser window.
// Beats: browser appears -> cursor retypes the URL -> skeleton resolves into "My Drive / Projects" ->
// cursor opens the E-Skwela folder, opens README.txt, closes it, goes back to Projects -> STOP ('explore'):
// the visitor browses folders, README.txt and .exe files themselves (the only data-visitor area) ->
// on > the cursor clicks the window's close button and the browser closes (lead-in to the macOS desktop, s11).
import './s10-built.css';
import { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER } from '../shell/motion.js';

// Round 5 item 40: a faithful, frozen replica of the previous part's END UI. Computed styles are inlined so
// the copy looks identical outside its own section's id-scoped CSS; it is placed at the original's rect.
function replicaOf(src, host) {
    const copy = src.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    const a = [src, ...src.querySelectorAll('*')];
    const b = [copy, ...copy.querySelectorAll('*')];
    a.forEach((el, i) => {
        const cs = getComputedStyle(el);
        const st = b[i].style;
        for (let k = 0; k < cs.length; k++) st.setProperty(cs[k], cs.getPropertyValue(cs[k]));
        st.setProperty('transition', 'none');
        st.setProperty('animation', 'none');
    });
    const r = src.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    Object.assign(copy.style, {
        position: 'absolute', margin: '0', left: `${r.left - h.left}px`, top: `${r.top - h.top}px`,
        width: `${r.width}px`, height: `${r.height}px`, transform: 'none', pointerEvents: 'none',
    });
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('inert', '');
    return copy;
}

export default {
    id: 's10-built',
    title: 'What I have built',
    continuesFrom: true, // begins on Part 9's closed loop, then flies through it into the browser
    camera: {
        home: { position: [0, 0, 14], target: [0, 0, 0], fov: 40 },
        handoff: 'zoomOut',
    },

    mount(ctx) {
        const { gsap, cursor, director, stage, isStatic, root: section } = ctx;
        // Replica layer: holds Part 9's end UI (loop + stage 01 + "06 feeds 01") for the opening frame.
        const ghost = document.createElement('div');
        ghost.className = 's10-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        Object.assign(ghost.style, { position: 'absolute', inset: '0', zIndex: '2', pointerEvents: 'none', perspective: '1200px' });
        section.appendChild(ghost);
        const onEnter = ({ from }) => {
            ghost.replaceChildren();
            const src = from?.section.querySelector('.s09-sdlc');
            if (src) ghost.appendChild(replicaOf(src, section));
        };
        const $ = (s) => stage.querySelector(s);
        const browser = $('.s10-browser');
        const address = $('.s10-address');
        const skeleton = $('.s10-skeleton');
        const drive = $('.s10-drive');
        const content = $('.s10-content');
        const head = $('.s10-head');
        const here = $('.s10-here');
        const hint = $('.s10-hint');
        const closeDot = $('.s10-dot--close');
        const views = [...stage.querySelectorAll('.s10-view')];
        const folders = [...stage.querySelectorAll('.s10-folder')];
        const typed = $('.s10-typed');
        const OLD = 'charlesandreigalvan.com';
        const NEW = typed.textContent.trim() || 'WhatIhaveBuilt.com';

        // ---- Drive state (shared by the narrator timeline and the visitor's own clicks) ----
        let openKey = 'root';
        const viewOf = (k) => views.find((v) => v.dataset.view === k);
        function show(k) {
            openKey = k;
            views.forEach((v) => {
                v.hidden = v.dataset.view !== k;
                const vw = v.querySelector('.s10-viewer');
                if (vw) vw.hidden = true;
            });
            const sub = k !== 'root';
            stage.querySelectorAll('.s10-sub').forEach((el) => { el.hidden = !sub; });
            here.textContent = sub ? viewOf('root').querySelector(`[data-open="${k}"] .s10-fname`).textContent : '';
            hint.textContent = sub ? 'Open a file' : 'Open a folder';
            content.scrollTop = 0;
        }
        function readme(on) {
            const vw = viewOf(openKey)?.querySelector('.s10-viewer');
            if (!vw) return;
            vw.hidden = !on;
            if (on) gsap.fromTo(vw, { autoAlpha: 0, scale: .94, y: 8 }, { autoAlpha: 1, scale: 1, y: 0, duration: DUR.fast, ease: SPRING_POP });
        }
        const onClick = (e) => {
            const t = e.target.closest('button, a');
            if (!t) return;
            if (t.dataset.open) show(t.dataset.open);
            else if (t.hasAttribute('data-root')) show('root');
            else if (t.dataset.readme) readme(true);
            else if (t.hasAttribute('data-close-readme')) readme(false);
            else if (t.hasAttribute('data-nolink')) {
                const meta = t.querySelector('.s10-fmeta');
                gsap.fromTo(meta, { x: -3 }, { x: 0, duration: DUR.fast, ease: SPRING });
            }
        };
        content.addEventListener('click', onClick);
        const onKey = (e) => { if (e.key === 'Escape') readme(false); };
        content.addEventListener('keydown', onKey);

        const eskFolder = $('[data-open="eskwela"]');
        const eskReadme = $('[data-readme="eskwela"]');
        const eskClose = viewOf('eskwela').querySelector('[data-close-readme]');
        const projectsCrumb = stage.querySelectorAll('[data-root]')[1];

        const del = { k: OLD.length };
        const typ = { n: 0 };
        const renderUrl = () => {
            const n = Math.round(typ.n);
            typed.textContent = n > 0 ? NEW.slice(0, n) : OLD.slice(0, Math.round(del.k));
        };
        const setSel = (on) => address.classList.toggle('is-selected', on);
        const setFocus = (on) => address.classList.toggle('is-focus', on);
        show('root');
        if (!isStatic) { renderUrl(); gsap.set(drive, { autoAlpha: 0 }); }

        const tl = gsap.timeline();
        const io = { immediateRender: false };
        const E = SPRING;

        // Beat 1: the browser window, still on the old address.
        // Hand-over from Part 9: the loop swells and swings past the viewer (we fly through it) while the browser
        // window rises out of depth, tilted back, and settles flat.
        tl.fromTo(ghost, { autoAlpha: 1, scale: 1, rotationY: 0 },
            { autoAlpha: 0, scale: 1.5, rotationY: -28, transformOrigin: '60% 50%', duration: DUR.camera, ease: MOVE }, 0)
            .fromTo(browser, { autoAlpha: 0, scale: .78, y: 60, rotationX: 24, transformPerspective: 1200 },
                { autoAlpha: 1, scale: 1, y: 0, rotationX: 0, duration: DUR.camera, ease: SPRING_SOFT }, .2)
            .fromTo(head, { autoAlpha: 0, y: 16, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: DUR.slow, ease: E }, .45)
            .fromTo(drive, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01, ...io }, 0)
            .fromTo(skeleton, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01, ...io }, 0);

        // Beat 2: retype the URL.
        tl.add(cursor.enter({ el: address, at: [.4, .5] }, { from: 'right' }))
            .add(cursor.click())
            .add(cursor.signal(setFocus))
            .add(cursor.signal(setSel), '+=.2')
            .add(cursor.signal((on) => setSel(!on)), '+=.35')
            .fromTo(del, { k: OLD.length }, { k: 0, duration: .35, ease: 'none', onUpdate: renderUrl, ...io })
            .fromTo(typ, { n: 0 }, { n: NEW.length, duration: NEW.length * .06, ease: 'none', onUpdate: renderUrl, ...io }, '+=.15')
            .add(cursor.signal((on) => setFocus(!on)), '+=.2');

        // Beat 3: push in while the Drive loads.
        tl.add(director.zoomIn({ by: 3, duration: DUR.camera, ease: MOVE }))
            .fromTo(skeleton, { autoAlpha: 0, scale: .98 }, { autoAlpha: 1, scale: 1, duration: DUR.fast, ease: SPRING, ...io }, '<.1')
            .fromTo(skeleton, { autoAlpha: 1 }, { autoAlpha: 0, duration: DUR.micro, ease: EXIT, ...io }, '>.6')
            .fromTo(drive, { autoAlpha: 0, scale: .97, y: 8 }, { autoAlpha: 1, scale: 1, y: 0, duration: DUR.base, ease: E, ...io }, '<')
            .fromTo(folders, { autoAlpha: 0, y: 10, scale: .94 }, { autoAlpha: 1, y: 0, scale: 1, stagger: STAGGER, duration: DUR.base, ease: E, ...io }, '<');

        // Beat 4: demo one folder and its README, then back to Projects.
        tl.add(cursor.moveTo(eskFolder, { duration: .6 }))
            .add(cursor.click())
            .add(cursor.signal((on) => show(on ? 'eskwela' : 'root')))
            .add(cursor.moveTo(eskReadme, { duration: .5 }), '+=.2')
            .add(cursor.click())
            .add(cursor.signal((on) => readme(on)))
            .add(cursor.moveTo(eskClose, { duration: .6 }), '+=1.6')
            .add(cursor.click())
            .add(cursor.signal((on) => readme(!on)))
            .add(cursor.moveTo(projectsCrumb, { duration: .5 }), '+=.15')
            .add(cursor.click())
            .add(cursor.signal((on) => show(on ? 'root' : 'eskwela')))
            .add(cursor.exit({ to: 'right', duration: .5 }), '+=.2')
            .addLabel('explore');

        // Beat 5 (after the visitor's turn): close the browser window.
        tl.add(cursor.signal((on) => { if (on) show('root'); }))
            .add(cursor.enter(closeDot, { from: 'right', duration: .7 }))
            .add(cursor.click())
            .fromTo(browser, { scale: 1, autoAlpha: 1, y: 0 }, { scale: .9, autoAlpha: 0, y: 24, duration: DUR.base, ease: EXIT, ...io })
            .fromTo(head, { autoAlpha: 1 }, { autoAlpha: 0, y: -8, duration: DUR.fast, ease: EXIT, ...io }, '<')
            .add(cursor.exit({ to: 'right', duration: .4 }), '<.1')
            .add(director.zoomOut({ by: 3, duration: DUR.camera, ease: MOVE }), '<');

        return {
            timeline: tl,
            steps: ['explore'],
            onEnter,
            static() {
                ghost.replaceChildren();
                // Reduced motion / no WebGL: keep the Drive open and browsable instead of the closed window.
                typed.textContent = NEW;
                address.classList.remove('is-selected', 'is-focus');
                show('root');
                gsap.set([browser, head, drive, ...folders], { clearProps: 'all' });
                gsap.set(skeleton, { autoAlpha: 0 });
            },
            dispose() {
                content.removeEventListener('click', onClick);
                content.removeEventListener('keydown', onKey);
                ghost.remove();
            },
        };
    },
};
