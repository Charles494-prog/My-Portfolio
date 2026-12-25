// Shared contact links (feedback item 59). Imported by s11-toolkit (Messages window) and s12-contact (chat).
// Fill FACEBOOK_URL to show the Facebook item; empty hides it.
import './contact-links.css';
import { BEZIER } from '../shell/motion.js';
import { person, contact } from '../data/portfolio.js';
import '../shell/resume-viewer.js';

export const NAME = person.name;
export const LINKEDIN_URL = contact.linkedin;
export const GITHUB_URL = contact.github;
export const FACEBOOK_URL = contact.facebook;
export const PHONE_DISPLAY = contact.phoneDisplay;
export const PHONE_E164 = contact.phoneE164;
export const TEL_URL = `tel:${PHONE_E164}`;
export const WHATSAPP_URL = contact.whatsapp;
export const VIBER_URL = contact.viber;
export const EMAIL = contact.email;
export const GMAIL_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent("Let's talk")}`;
export const RESUME_URL = contact.resume;
export const RESUME_NAME = contact.resumeName;
export const AVATAR = person.photo;

const ICONS = {
    linkedin: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13M7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0"/></svg>',
    github: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.57v-2c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41"/></svg>',
    gmail: '<svg viewBox="0 0 48 36" width="24" height="18" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 32V8l20 15L44 8v24" stroke="currentColor" stroke-width="5"/><path d="M4 8l20 15L44 8" stroke="#ea4335" stroke-width="5"/></svg>',
    copy: '<svg class="cl-ico-copy" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    check: '<svg class="cl-ico-check" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    file: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    viber: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5c5 0 8.5 2 8.5 8.5S17 19.5 12 19.5c-.8 0-1.6-.05-2.3-.15L6.5 22v-3.6C4.3 17.2 3.5 15 3.5 11 3.5 4.5 7 2.5 12 2.5z"/><path d="M9.2 7.4c.3-.3.8-.3 1 .1l.7 1.3c.2.3.1.7-.2.9l-.4.3c.4 1.1 1.3 2 2.4 2.5l.3-.4c.2-.3.6-.4.9-.2l1.3.7c.4.2.4.7.1 1l-.6.6c-.5.5-1.3.6-2 .3a8 8 0 0 1-4-4c-.3-.7-.2-1.5.3-2z" fill="currentColor" stroke="none"/><path d="M13 6.5a4 4 0 0 1 3.5 3.5M13 4.8a5.7 5.7 0 0 1 5.2 5.2"/></svg>',
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NEW_TAB = 'target="_blank" rel="noopener"';
const SR = (t) => `<span class="cl-sr">${t}</span>`;

/** Link-preview items (Messenger "shared link"). Facebook only when FACEBOOK_URL is set. */
export function socialItems() {
    return [
        { key: 'linkedin', url: LINKEDIN_URL, title: `${NAME} on LinkedIn`, domain: 'linkedin.com' },
        { key: 'github', url: GITHUB_URL, title: 'Charles494-prog on GitHub', domain: 'github.com' },
        { key: 'facebook', url: FACEBOOK_URL, title: `${NAME} on Facebook`, domain: 'facebook.com' },
    ].filter((i) => i.url);
}

/** One link-preview bubble. `cls` adds the host scene's bubble class. */
export function linkPreviewHTML(item, cls = '') {
    return `<a class="cl-preview cl-preview--${item.key} ${cls}" href="${esc(item.url)}" ${NEW_TAB} data-visitor>`
        + `<span class="cl-preview__ico" aria-hidden="true">${ICONS[item.key]}</span>`
        + `<span class="cl-preview__text"><span class="cl-preview__title">${esc(item.title)}</span><span class="cl-preview__domain">${esc(item.domain)}</span></span>`
        + `${SR(' (opens in a new tab)')}</a>`;
}

/** Messenger contact-card bubble: name, number, Call / WhatsApp / Viber. */
export function contactCardHTML(cls = '', avatar = '/img/charles.jpg') {
    return `<div class="cl-card ${cls}" role="group" aria-label="Contact card: ${esc(NAME)}">`
        + `<div class="cl-card__who"><img class="cl-card__pic" src="${avatar}" alt="" width="160" height="160">`
        + `<span class="cl-card__meta"><span class="cl-card__name">${esc(NAME)}</span><span class="cl-card__num">${PHONE_DISPLAY}</span></span></div>`
        + '<div class="cl-card__acts">'
        + `<a class="cl-act cl-act--call" href="${TEL_URL}" data-visitor>${ICONS.phone}<span>Call</span>${SR(` ${PHONE_DISPLAY}`)}</a>`
        + `<a class="cl-act cl-act--wa" href="${WHATSAPP_URL}" ${NEW_TAB} data-visitor>${ICONS.whatsapp}<span>WhatsApp</span>${SR(' (opens in a new tab)')}</a>`
        + `<a class="cl-act cl-act--viber" href="${VIBER_URL}" ${NEW_TAB} data-visitor>${ICONS.viber}<span>Viber</span>${SR(' (opens the Viber app)')}</a>`
        + '</div></div>';
}

// ---------- Item 60: one "links & contact" bubble + a popup sheet with everything ----------

/** The single shared bubble that opens the popup: avatar, title and a small row of brand marks. */
export function linksBubbleHTML(cls = '') {
    const marks = ['gmail', 'linkedin', 'github', ...(FACEBOOK_URL ? ['facebook'] : []), 'whatsapp', 'viber']
        .map((k) => `<span class="cl-mark cl-mark--${k}">${ICONS[k]}</span>`).join('');
    return `<button type="button" class="cl-links ${cls}" data-visitor data-cl-open aria-haspopup="dialog">`
        + `<span class="cl-links__top"><img class="cl-links__pic" src="${AVATAR}" alt="" width="160" height="160">`
        + `<span class="cl-links__text"><span class="cl-links__title">Charles&rsquo;s links &amp; contact</span>`
        + '<span class="cl-links__sub">Email, phone, LinkedIn, GitHub and more</span></span></span>'
        + `<span class="cl-links__marks" aria-hidden="true">${marks}</span></button>`;
}

const row = (key, href, title, sub, ext = true) => `<a class="cl-row cl-row--${key}" href="${esc(href)}" ${ext ? NEW_TAB : ''} data-visitor>`
    + `<span class="cl-row__ico">${ICONS[key]}</span><span class="cl-row__text"><span class="cl-row__title">${esc(title)}</span>`
    + `<span class="cl-row__sub">${esc(sub)}</span></span>${ICONS.chev}${ext ? SR(' (opens in a new tab)') : ''}</a>`;

function popupHTML() {
    const label = { linkedin: 'LinkedIn', github: 'GitHub', facebook: 'Facebook' };
    const socials = socialItems().map((i) => row(i.key, i.url, label[i.key], i.url.replace(/^https?:\/\/(www\.)?/, ''))).join('');
    return `<div class="cl-pop" data-visitor hidden>`
        + '<div class="cl-pop__backdrop" data-cl-close></div>'
        + '<div class="cl-pop__sheet" role="dialog" aria-modal="true" aria-labelledby="cl-pop-title">'
        + `<button type="button" class="cl-pop__close" data-cl-close aria-label="Close">${ICONS.close}</button>`
        + `<header class="cl-pop__head"><img class="cl-pop__pic" src="${AVATAR}" alt="" width="160" height="160">`
        + `<h2 class="cl-pop__name" id="cl-pop-title">${esc(NAME)}</h2><p class="cl-pop__role">Links &amp; contact</p></header>`
        + '<div class="cl-pop__body">'
        + '<section class="cl-group" aria-label="Email"><h3 class="cl-group__label">Email</h3>'
        + `<div class="cl-email"><a class="cl-email__addr" href="mailto:${EMAIL}" data-visitor>${EMAIL}</a>`
        + `<button type="button" class="cl-email__copy" data-visitor data-cl-copy aria-label="Copy email address">${ICONS.copy}${ICONS.check}</button></div>`
        + row('gmail', GMAIL_URL, 'Write in Gmail', 'mail.google.com')
        + '</section>'
        + '<section class="cl-group" aria-label="Phone"><h3 class="cl-group__label">Phone</h3>'
        + `<p class="cl-phone">${PHONE_DISPLAY}</p><div class="cl-card__acts cl-phone__acts">`
        + `<a class="cl-act cl-act--call" href="${TEL_URL}" data-visitor>${ICONS.phone}<span>Call</span></a>`
        + `<a class="cl-act cl-act--wa" href="${WHATSAPP_URL}" ${NEW_TAB} data-visitor>${ICONS.whatsapp}<span>WhatsApp</span>${SR(' (opens in a new tab)')}</a>`
        + `<a class="cl-act cl-act--viber" href="${VIBER_URL}" data-visitor>${ICONS.viber}<span>Viber</span>${SR(' (opens the Viber app)')}</a>`
        + '</div></section>'
        + `<section class="cl-group" aria-label="Profiles"><h3 class="cl-group__label">Profiles</h3>${socials}</section>`
        + '<section class="cl-group" aria-label="Resume">'
        + `<div class="cl-file"><a class="cl-row cl-row--file" href="${RESUME_URL}" data-resume-open aria-haspopup="dialog" data-visitor><span class="cl-row__ico">${ICONS.file}</span>`
        + `<span class="cl-row__text"><span class="cl-row__title">Read my resume</span><span class="cl-row__sub">${esc(contact.resumeMeta)}</span></span></a>`
        + `<a class="cl-file__down" href="${RESUME_URL}" download="${RESUME_NAME}" data-resume-download data-visitor aria-label="Download resume, ${esc(contact.resumeMeta)}" title="Download">${ICONS.download}</a></div>`
        + '</section></div>'
        + '<p class="cl-sr" role="status" aria-live="polite" data-cl-status></p>'
        + '</div></div>';
}

let pop = null;
let opener = null;
let copiedTimer = 0;
const FOCUSABLE = 'a[href], button:not([disabled])';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function ensurePopup() {
    if (pop) return pop;
    document.body.insertAdjacentHTML('beforeend', popupHTML());
    pop = document.body.lastElementChild;
    pop.addEventListener('click', (e) => {
        if (e.target.closest('[data-cl-close]')) closeContactPopup();
        else if (e.target.closest('[data-cl-copy]')) copyEmail();
    });
    pop.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
    pop.addEventListener('keydown', (e) => {
        // Keep story keys (arrows, Enter, Space) from paging the story behind the modal.
        e.stopPropagation();
        if (e.key === 'Escape') { e.preventDefault(); closeContactPopup(); return; }
        if (e.key !== 'Tab') return;
        const f = [...pop.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    return pop;
}

async function copyEmail() {
    const btn = pop.querySelector('[data-cl-copy]');
    const status = pop.querySelector('[data-cl-status]');
    try {
        await navigator.clipboard.writeText(EMAIL);
        btn.classList.add('is-copied');
        btn.setAttribute('aria-label', 'Copied');
        status.textContent = 'Email address copied.';
        clearTimeout(copiedTimer);
        copiedTimer = setTimeout(() => { btn.classList.remove('is-copied'); btn.setAttribute('aria-label', 'Copy email address'); status.textContent = ''; }, 2500);
    } catch {
        const range = document.createRange();
        range.selectNodeContents(pop.querySelector('.cl-email__addr'));
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        status.textContent = 'Press Ctrl+C (or Cmd+C) to copy the selected email.';
    }
}

/** Opens the sheet; it springs up out of `from` (the bubble that was clicked). */
export function openContactPopup(from = null) {
    const el = ensurePopup();
    if (!el.hidden) return;
    opener = from || document.activeElement;
    el.hidden = false;
    document.documentElement.classList.add('cl-locked');
    const sheet = el.querySelector('.cl-pop__sheet');
    sheet.scrollTop = 0;
    if (!reduced()) {
        let origin = '50% 100%';
        const r = from?.getBoundingClientRect?.();
        const s = sheet.getBoundingClientRect();
        if (r && r.width) origin = `${r.left + r.width / 2 - s.left}px ${r.top + r.height / 2 - s.top}px`;
        sheet.style.transformOrigin = origin;
        sheet.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1)' }],
            { duration: 420, easing: `cubic-bezier(${BEZIER.springPop.join(',')})` });
        el.querySelector('.cl-pop__backdrop').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    }
    el.querySelector('.cl-pop__close').focus({ preventScroll: true });
}

export function closeContactPopup() {
    if (!pop || pop.hidden) return;
    const done = () => {
        pop.hidden = true;
        document.documentElement.classList.remove('cl-locked');
        opener?.focus?.({ preventScroll: true });
        opener = null;
    };
    if (reduced()) { done(); return; }
    const sheet = pop.querySelector('.cl-pop__sheet');
    sheet.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.92)', opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' })
        .finished.then(() => { sheet.getAnimations().forEach((a) => a.cancel()); done(); });
    pop.querySelector('.cl-pop__backdrop').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' })
        .finished.then((a) => a.cancel());
}

/** Wires every [data-cl-open] inside `root` to the popup. Returns a disposer. */
export function bindContactPopup(root) {
    const onClick = (e) => {
        const b = e.target.closest('[data-cl-open]');
        if (b && root.contains(b)) { e.preventDefault(); openContactPopup(b); }
    };
    root.addEventListener('click', onClick);
    return () => { root.removeEventListener('click', onClick); closeContactPopup(); };
}
