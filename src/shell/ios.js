// iOS UI kit helpers for mobile scenes (classes in src/styles/ios.css). Generic glyphs only.
import { gsap } from 'gsap';
import { SPRING_SOFT, EXIT, DUR } from './motion.js';

const SIGNAL = '<svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>';
const WIFI = '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8 .6 10.2 10.2 0 0 0 .8 3.5L2 4.7a8.5 8.5 0 0 1 6-2.4Zm0 3.4c1.4 0 2.6.5 3.6 1.4l1.2-1.2A6.8 6.8 0 0 0 8 4 6.8 6.8 0 0 0 3.2 5.9l1.2 1.2c1-.9 2.2-1.4 3.6-1.4Zm0 3.4c.5 0 1 .2 1.3.5L8 11 6.7 9.6c.3-.3.8-.5 1.3-.5Z"/></svg>';
const BATTERY = '<svg viewBox="0 0 27 12" aria-hidden="true"><rect x=".5" y=".5" width="23" height="11" rx="3" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="18" height="8" rx="1.6"/><path d="M25 4v4a2 2 0 0 0 0-4Z" opacity=".4"/></svg>';

/** Status bar markup: 9:41, signal, wifi, battery. */
export function statusBar(time = '9:41') {
    return `<div class="ios-status" aria-hidden="true"><span>${time}</span><span class="ios-status__icons">${SIGNAL}${WIFI}${BATTERY}</span></div>`;
}
export const homeIndicator = () => '<div class="ios-home-ind" aria-hidden="true"></div>';

/** Nav bar. opts: { back, title, large, action } (plain text; escape yourself if untrusted). */
export function navBar({ back = '', title = '', large = '', action = '' } = {}) {
    return `<div class="ios-nav"><div class="ios-nav__row">${back ? `<span class="ios-nav__back">${back}</span>` : '<span></span>'}<span class="ios-nav__title">${large ? '' : title}</span>${action ? `<span class="ios-nav__action">${action}</span>` : '<span></span>'}</div>${large ? `<div class="ios-nav__large">${large}</div>` : ''}</div>`;
}

/**
 * Zoom an app view open from a home-screen icon (GSAP timeline). Both elements must share a positioned
 * ancestor (the .ios screen). Returns the timeline so scenes can nest it in their own.
 */
export function openFromIcon(iconEl, appEl, { duration = DUR.slow } = {}) {
    const box = appEl.offsetParent || appEl.parentElement;
    const p = box.getBoundingClientRect();
    const i = iconEl.getBoundingClientRect();
    const sx = i.width / p.width, sy = i.height / p.height;
    const tl = gsap.timeline();
    tl.set(appEl, { autoAlpha: 1, x: i.left - p.left, y: i.top - p.top, scaleX: sx, scaleY: sy, borderRadius: 60 / Math.max(sx, .01) * .225 })
      .to(appEl, { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 0, duration, ease: SPRING_SOFT });
    return tl;
}
/** Reverse: shrink the app back into its icon. */
export function closeToIcon(iconEl, appEl, { duration = DUR.base } = {}) {
    const box = appEl.offsetParent || appEl.parentElement;
    const p = box.getBoundingClientRect();
    const i = iconEl.getBoundingClientRect();
    return gsap.timeline().to(appEl, { x: i.left - p.left, y: i.top - p.top, scaleX: i.width / p.width, scaleY: i.height / p.height, duration, ease: EXIT })
        .set(appEl, { autoAlpha: 0 });
}
export const ios = { statusBar, homeIndicator, navBar, openFromIcon, closeToIcon };
export default ios;
