// Item 95: on phones (ctx.device === 'mobile') the shared .mac-desk of Parts 10-13 becomes an iPhone screen:
// iOS status bar, a home screen of generic app icons behind the apps, and a home indicator. Styles live in
// ios-desk.css (all scoped under :root[data-device="mobile"]). Desktop markup is never touched.
import './ios-desk.css';
import { statusBar } from '../shell/ios.js';

const G = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
// Generic glyphs only (no brand artwork).
const APPS = [
    ['Calendar', G('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>')],
    ['Photos', G('<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>')],
    ['Camera', G('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>')],
    ['Mail', G('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>')],
    ['Clock', G('<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>')],
    ['Maps', G('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>')],
    ['Weather', G('<path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.5A3.8 3.8 0 0 1 17 18z"/>')],
    ['Settings', G('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>')],
];

/**
 * Turn a .mac-desk into a phone screen when on mobile. Idempotent. Returns true when applied.
 * opts.home: add the home-screen icon grid (behind any open app).
 */
export function phoneDesk(desk, ctx, { home = true } = {}) {
    if (!desk || ctx.device !== 'mobile' || desk.classList.contains('ios-desk')) return false;
    desk.classList.add('ios', 'ios-desk');
    desk.insertAdjacentHTML('afterbegin', statusBar('9:41').replace('class="ios-status"', 'class="ios-status ios-desk__status"'));
    const area = desk.querySelector('.mac-area');
    if (home && area) {
        const icons = APPS.map(([n, svg]) => `<span class="ios-app"><span class="ios-app__icon">${svg}</span><span class="ios-app__name">${n}</span></span>`).join('');
        area.insertAdjacentHTML('afterbegin', `<div class="ios-desk__home" aria-hidden="true"><div class="ios-grid"><span class="ios-desk__widget"><span>Thursday</span><b>3</b><span>No events today</span></span>${icons}</div></div>`);
    }
    desk.insertAdjacentHTML('beforeend', '<div class="ios-home-ind ios-desk__ind" aria-hidden="true"></div>');
    return true;
}

/** GSAP function value: `el`'s transform-origin at the centre of `icon` (ignores el's current transform). */
export const originAt = (el, icon) => () => {
    const t = el.style.transform; el.style.transform = 'none';
    const a = el.getBoundingClientRect(); const b = icon.getBoundingClientRect();
    el.style.transform = t;
    return `${b.left + b.width / 2 - a.left}px ${b.top + b.height / 2 - a.top}px`;
};

/** Keyboard accessory row of a phone terminal app (decorative). */
export const KEYBAR = '<div class="s11b-kbar" aria-hidden="true"><span>esc</span><span>ctrl</span><span>tab</span><span>~</span><span>/</span><span>|</span>'
    + '<span><svg viewBox="0 0 16 16"><path d="M4 10l4-4 4 4"/></svg></span><span><svg viewBox="0 0 16 16"><path d="M4 6l4 4 4-4"/></svg></span></div>';
