import './resume-viewer.css';
import { contact } from '../data/portfolio.js';
import { resumeHTML } from '../data/resume.js';
import FILE from '../data/resume-file.js';

const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const DOWN = icon('<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/>');
const CLOSE = icon('<path d="M6 6l12 12M18 6L6 18"/>');
const OPEN = icon('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>');
const ZOOM_IN = icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20M10.5 8v5M8 10.5h5"/>');
const ZOOM_OUT = icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20M8 10.5h5"/>');
const SR = '<span class="sr-only"> (opens in a new tab)</span>';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => matchMedia('(max-width: 720px)').matches || document.documentElement.dataset.device === 'mobile';
const version = FILE.sha256.slice(0, 10);
const labelOf = (href) => (href.startsWith('mailto:') ? `Email ${href.slice(7)}` : href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''));

let dialog = null;
let opener = null;
let closing = false;
const $ = (s) => dialog.querySelector(s);

async function pdfExists() {
    try {
        const r = await fetch(contact.resume, { method: 'HEAD', cache: 'no-store' });
        return r.ok && (r.headers.get('content-type') || '').includes('pdf');
    } catch { return false; }
}

function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'rv';
    dialog.tabIndex = -1;
    dialog.dataset.visitor = '';
    dialog.setAttribute('aria-labelledby', 'rv-title');
    dialog.innerHTML = `<div class="rv__sheet">
        <header class="rv__bar">
            <div class="rv__who"><h2 class="rv__title" id="rv-title">Resume</h2><p class="rv__meta">${contact.resumeMeta} · ${FILE.pages.length} page${FILE.pages.length === 1 ? '' : 's'}</p></div>
            <div class="rv__seg" role="group" aria-label="How to show the resume"><button type="button" data-rv-mode="pages">Pages</button><button type="button" data-rv-mode="text">Text</button></div>
            <div class="rv__acts">
                <button type="button" class="rv__icon rv__zoom" data-rv-zoom></button>
                <a class="rv__icon rv__open" href="${contact.resume}" target="_blank" rel="noopener" title="Open the PDF in a new tab">${OPEN}<span class="sr-only">Open the PDF in a new tab</span></a>
                <a class="rv__down" href="${contact.resume}" download="${contact.resumeName}" data-resume-download>${DOWN}Download</a>
                <button type="button" class="rv__icon rv__close" data-rv-close aria-label="Close resume">${CLOSE}</button>
            </div>
        </header>
        <p class="rv__note" role="status" hidden></p>
        <div class="rv__body" tabindex="0" role="region" aria-label="Resume">
            <div class="rv__pages">${FILE.pages.map((p, i) => `<div class="rv__page"><img data-src="${p.src}?v=${p.sha256.slice(0, 10)}" width="${p.w}" height="${p.h}" alt="Resume, page ${i + 1} of ${FILE.pages.length}. Choose Text to read it as text.">${p.links.map((l) => `<a href="${l.href}"${l.href.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"'} style="left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%"><span class="sr-only">${labelOf(l.href)}</span>${l.href.startsWith('mailto:') ? '' : SR}</a>`).join('')}</div>`).join('')}</div>
            <article class="rv__text">${resumeHTML(2)}</article>
        </div>
    </div>`;
    (document.getElementById('lofi') || document.body).append(dialog);

    dialog.addEventListener('click', (e) => {
        const mode = e.target.closest('[data-rv-mode]');
        const page = e.target.closest('.rv__page');
        if (e.target === dialog || e.target.closest('[data-rv-close]')) closeResume();
        else if (mode) setMode(mode.dataset.rvMode);
        else if (e.target.closest('[data-rv-zoom]')) setZoom(!('zoom' in dialog.dataset));
        else if (page && !e.target.closest('a')) setZoom(!('zoom' in dialog.dataset), e, page);
    });
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeResume(); });
    dialog.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); closeResume(); } });
    ['keydown', 'wheel', 'touchstart', 'touchmove', 'touchend'].forEach((t) => dialog.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    addEventListener('keydown', (e) => {
        if (!dialog.open || dialog.contains(e.target)) return;
        e.stopImmediatePropagation();
        if (e.key === 'Escape') { e.preventDefault(); closeResume(); }
    }, true);
    dialog.querySelectorAll('.rv__page img').forEach((img) => img.addEventListener('error', () => {
        if (dialog.dataset.mode !== 'pages') return;
        setMode('text');
        if ($('.rv__note').hidden) note('The page pictures did not load, so here is the same resume as text.');
    }));
}

function note(html) {
    const n = $('.rv__note');
    n.innerHTML = html;
    n.hidden = !html;
}

function setMode(mode) {
    dialog.dataset.mode = mode;
    dialog.querySelectorAll('[data-rv-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rvMode === mode)));
    $('.rv__pages').hidden = mode !== 'pages';
    $('.rv__text').hidden = mode !== 'text';
    $('.rv__zoom').hidden = mode !== 'pages';
    if (mode === 'pages') dialog.querySelectorAll('img[data-src]').forEach((i) => { if (!i.src || !i.naturalWidth) i.src = i.dataset.src; });
    setZoom(false);
    $('.rv__body').scrollTo(0, 0);
}

function setZoom(on, e = null, page = null) {
    const body = $('.rv__body');
    const target = page || dialog.querySelector('.rv__page');
    const before = target.getBoundingClientRect();
    const view = body.getBoundingClientRect();
    const at = e ? { x: e.clientX, y: e.clientY } : { x: view.left, y: view.top };
    const fx = before.width ? (at.x - before.left) / before.width : 0;
    const fy = before.height ? (at.y - before.top) / before.height : 0;
    if (on) dialog.dataset.zoom = ''; else delete dialog.dataset.zoom;
    const btn = $('.rv__zoom');
    btn.innerHTML = on ? ZOOM_OUT : ZOOM_IN;
    btn.setAttribute('aria-label', on ? 'Zoom out' : 'Zoom in');
    btn.title = on ? 'Zoom out' : 'Zoom in';
    if (!before.width) return;
    const after = target.getBoundingClientRect();
    body.scrollLeft += after.left + fx * after.width - at.x;
    body.scrollTop += after.top + fy * after.height - at.y;
}

function showMissing() {
    note(`The PDF file is not available right now. You can still read the whole resume here, or <a href="mailto:${contact.email}">email me</a> and I will send it to you.`);
    $('.rv__down').hidden = true;
    $('.rv__open').hidden = true;
}

export async function openResume(from = document.activeElement, { missing = false } = {}) {
    if (!dialog) build();
    if (!dialog.open) {
        opener = from;
        note('');
        $('.rv__down').hidden = false;
        $('.rv__open').hidden = false;
        const root = document.documentElement;
        root.style.setProperty('--rv-gap', `${innerWidth - root.clientWidth}px`);
        root.classList.add('rv-locked');
        dialog.showModal();
        setMode(small() ? 'text' : 'pages');
        $('.rv__close').focus({ preventScroll: true });
        if (!reduced()) {
            const sheet = $('.rv__sheet');
            const r = from?.getBoundingClientRect?.();
            const s = sheet.getBoundingClientRect();
            sheet.style.transformOrigin = r?.width ? `${r.left + r.width / 2 - s.left}px ${r.top + r.height / 2 - s.top}px` : '50% 100%';
            sheet.animate([{ transform: 'scale(.2)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)' });
            dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out', pseudoElement: '::backdrop' });
        }
    }
    if (missing || !(await pdfExists())) showMissing();
}

export async function closeResume() {
    if (!dialog?.open || closing) return;
    closing = true;
    if (!reduced()) {
        const o = { duration: 160, easing: 'ease-in', fill: 'forwards' };
        const a = [$('.rv__sheet').animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.94)', opacity: 0 }], o), dialog.animate([{ opacity: 1 }, { opacity: 0 }], { ...o, pseudoElement: '::backdrop' })];
        await Promise.race([Promise.allSettled(a.map((x) => x.finished)), new Promise((r) => { setTimeout(r, 220); })]);
        dialog.close();
        a.forEach((x) => x.cancel());
    } else dialog.close();
    closing = false;
    document.documentElement.classList.remove('rv-locked');
    opener?.focus?.({ preventScroll: true });
    opener = null;
}

async function download(link) {
    if (!(await pdfExists())) { openResume(link, { missing: true }); return; }
    const a = document.createElement('a');
    a.href = `${contact.resume}?v=${version}`;
    a.download = contact.resumeName;
    a.click();
}

document.addEventListener('click', (e) => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const read = e.target.closest?.('[data-resume-open]');
    const down = e.target.closest?.('[data-resume-download]');
    if (!read && !down) return;
    e.preventDefault();
    if (down) download(down); else openResume(read);
});
