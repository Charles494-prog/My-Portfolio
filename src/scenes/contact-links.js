// Shared contact links (feedback item 59). Imported by s11-toolkit (Messages window) and s12-contact (chat).
// Fill FACEBOOK_URL to show the Facebook item; empty hides it.
import './contact-links.css';

export const NAME = 'Charles Andrei Galvan';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/charles-andrei';
export const GITHUB_URL = 'https://github.com/Charles494-prog';
export const FACEBOOK_URL = 'https://www.facebook.com/charles.andrei.galvan.2024';
export const PHONE_DISPLAY = '+63 927 617 9017';
export const PHONE_E164 = '+639276179017';
export const TEL_URL = `tel:${PHONE_E164}`;
export const WHATSAPP_URL = 'https://wa.me/639276179017';
export const VIBER_URL = 'viber://chat?number=%2B639276179017';

const ICONS = {
    linkedin: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13M7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0"/></svg>',
    github: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.57v-2c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41"/></svg>',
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
