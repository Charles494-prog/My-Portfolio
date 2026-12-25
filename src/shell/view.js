import { chapters } from '../data/portfolio.js';

export const VIEWS = ['hifi', 'lofi'];
export const currentView = () => (document.documentElement.dataset.view === 'lofi' ? 'lofi' : 'hifi');

export const chapterOfScene = (sceneId) => chapters.find((c) => c.scenes.includes(sceneId)) ?? chapters[0];

export function go(view, anchor = '') {
    try { localStorage.setItem('view', view); } catch { }
    const url = new URL(location.href);
    url.searchParams.set('view', currentView());
    history.replaceState(history.state, '', url);
    url.searchParams.set('view', view);
    url.hash = anchor ? `#${anchor}` : '';
    location.assign(url.toString());
}

export function mountViewSwitch({ anchorFor } = {}) {
    const now = currentView();
    const wrap = document.createElement('div');
    wrap.className = 'view-switch';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Portfolio view');
    wrap.innerHTML = `
        <span class="view-switch__thumb" aria-hidden="true"></span>
        <button type="button" class="view-switch__opt" data-view="hifi" aria-pressed="${now === 'hifi'}" title="Hi-Fi: the story, with animation">Hi-Fi</button>
        <button type="button" class="view-switch__opt" data-view="lofi" aria-pressed="${now === 'lofi'}" title="Lo-Fi: everything at a glance">Lo-Fi</button>`;
    wrap.dataset.on = now;
    const opts = [...wrap.querySelectorAll('button')];
    opts.forEach((b, i) => {
        b.addEventListener('click', () => {
            if (b.dataset.view === now) return;
            wrap.dataset.on = b.dataset.view;
            setTimeout(() => go(b.dataset.view, anchorFor?.(b.dataset.view) ?? ''), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
        });
        b.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault(); e.stopPropagation();
            opts[(i + 1) % opts.length].focus();
        });
    });
    addEventListener('pageshow', (e) => {
        if (!e.persisted) return;
        wrap.dataset.on = now;
        try { localStorage.setItem('view', now); } catch { }
    });
    const skip = document.querySelector('.skip-link');
    if (skip) skip.after(wrap); else document.body.prepend(wrap);
    return wrap;
}
