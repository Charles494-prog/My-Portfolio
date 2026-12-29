import '../styles/base.css';
import '../styles/view.css';
import './lofi.css';
import { person, work } from '../data/portfolio.js';
import { esc } from '../data/render.js';
import { mountViewSwitch } from '../shell/view.js';
import '../shell/resume-viewer.js';
import { lofiHTML, SECTIONS } from './content.js';
import { MODELS, dot, fit, view } from './blocks.js';
import { glide, slideNav } from './hover.js';
import { raiseOnScroll, smoothWheel } from './scroll.js';

const html = document.documentElement;
const $$ = (s, from = document) => [...from.querySelectorAll(s)];
const query = (q) => matchMedia(q);
const reduce = query('(prefers-reduced-motion: reduce)');
const coarse = query('(pointer: coarse)').matches;
const fine = query('(hover: hover) and (pointer: fine)').matches;

['story', 'intro', 'deviceChooser', 'deviceToggle', 'world', 'cursorLayer', 'scrubHint', 'sceneAnnouncer'].forEach((id) => document.getElementById(id)?.remove());
$$('.stepper, .rail-line').forEach((n) => n.remove());
html.classList.remove('needs-device');

const root = document.createElement('main');
root.id = 'lofi';
root.className = 'lf';
root.innerHTML = lofiHTML();
document.body.append(root);
document.title = `${person.name}, ${person.degree}`;
document.querySelector('.skip-link')?.setAttribute('href', '#lf-name');
document.getElementById('lf-name').tabIndex = -1;

const paintChrome = () => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(html).getPropertyValue('--bg').trim());
paintChrome();

const FROM_STORY = { receipts: 'results', path: 'experience', method: 'skills', built: 'projects', talk: 'contact' };
const TO_STORY = { experience: 's08-credits', results: 's05-reports', projects: 's10-built', skills: 's11-toolkit', education: 's11b-trophies', contact: 's12-contact' };
let here = '';
const navLinks = $$('.lf-top nav a');
const showCurrent = slideNav(root.querySelector('.lf-top nav'));
const places = [root.querySelector('.lf-hero'), ...SECTIONS.map(([id]) => document.getElementById(id))];
const findPlace = () => {
    const atEnd = scrollY > 0 && scrollY + innerHeight >= html.scrollHeight - 4;
    const now = atEnd ? places.at(-1) : places.findLast((n) => n.getBoundingClientRect().top <= innerHeight * .5) ?? places[0];
    if (now.id === here) return;
    here = now.id;
    showCurrent(navLinks.find((a) => a.dataset.id === here));
    navLinks.forEach((a) => (a.dataset.id === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
};
addEventListener('scroll', findPlace, { passive: true });
addEventListener('resize', findPlace, { passive: true });
root.addEventListener('toggle', findPlace, true);
findPlace();
mountViewSwitch({ anchorFor: () => TO_STORY[here] ?? '' });

const bar = root.querySelector('.lf-bar');
const menu = bar.querySelector('details');
const shown = new Set();
const barWatch = new IntersectionObserver((list) => {
    list.forEach((e) => (e.isIntersecting ? shown.add(e.target) : shown.delete(e.target)));
    bar.classList.toggle('is-on', shown.size === 0);
    if (shown.size) menu.open = false;
});
$$('.lf-hero .lf-actions, .lf-contact .lf-actions', root).forEach((n) => barWatch.observe(n));
document.addEventListener('click', (e) => { if (menu.open && (!menu.contains(e.target) || e.target.closest('a'))) menu.open = false; });
menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); } });

const wide = () => innerWidth >= 900;
const RECTS = {
    career: (w, h) => {
        if (!wide()) return { x: 16, y: 4, w: w - 32, h: h - 12 };
        const model = modelOf('career'), v = view(model.az, model.el), slope = v.u[0] / v.r[0], x0 = w * .045;
        const box = root.querySelector('.lf-stage--career').getBoundingClientRect();
        const text = $$('.lf-hero__text > :not(.lf-name):not(.lf-actions), .lf-hero .lf-btn', root).map((n) => n.getBoundingClientRect());
        let rect;
        for (let x = x0; x < w * .5; x += 16) {
            rect = { x, y: h * .2, w: w - x0 - x, h: h * .76, ax: 1, ay: x > x0 ? .7 : 1 };
            const f = fit(model.box, v, rect), back = [0, 6, model.box[2]];
            const tipX = f.ox + dot(back, v.r) * f.scale, tipY = f.oy - dot(back, v.u) * f.scale;
            if (!text.some((r) => { const right = r.right - box.left + 28; return tipX < right && tipY - (right - tipX) * slope < r.bottom - box.top + 28; })) break;
        }
        return rect;
    },
};
const rectOf = (id, w, h) => RECTS[id]?.(w, h) ?? { x: w * .05, y: h * .05, w: w * .9, h: h * .88 };
const models = {};
const modelOf = (id) => { const k = `${id}|${!wide()}`; return (models[k] ??= MODELS[id]({ compact: !wide() })); };

const stages = $$('.lf-stage', root).map((node) => ({ node, id: node.dataset.stage, canvas: node.querySelector('canvas'), three: null, w: 0, h: 0 }));
let flat = false, flatDrawer = null;

const flatten = async () => {
    flat = true;
    html.classList.add('lf-is-flat');
    flatDrawer ??= (await import('./flat.js')).drawFlat;
    if (flat) stages.forEach((s) => { if (s.w) flatDrawer(s.node, modelOf(s.id), rectOf(s.id, s.w, s.h), s.w, s.h); });
};
const unflatten = () => { flat = false; html.classList.remove('lf-is-flat'); $$('.lf-flat', root).forEach((n) => n.remove()); };

const measure = (s) => {
    const w = s.node.clientWidth, h = s.node.clientHeight;
    if (!w || !h) return;
    Object.assign(s, { w, h });
    s.three?.size(w, h, rectOf(s.id, w, h), modelOf(s.id));
    if (flat && flatDrawer) flatDrawer(s.node, modelOf(s.id), rectOf(s.id, w, h), w, h);
};
const sizes = new ResizeObserver((list) => list.forEach((e) => measure(stages.find((s) => s.node === e.target))));
stages.forEach((s) => sizes.observe(s.node));

glide(root.querySelector('.lf-jobs'));
glide(root.querySelector('.lf-best'), { pad: 24, rise: 22 });
glide(root.querySelector('#projects .lf-more ul'));
$$('.lf-creds ul', root).forEach((n) => glide(n, { rise: 11 }));
glide(root.querySelector('.lf-groups'));
$$('.lf-btn', root).forEach((n) => ['pointerenter', 'pointerleave'].forEach((t) => n.addEventListener(t, (e) => {
    const r = n.getBoundingClientRect();
    n.style.setProperty('--x', `${e.clientX - r.left}px`);
    n.style.setProperty('--y', `${e.clientY - r.top}px`);
})));

const info = Object.fromEntries(work.map((w) => [w.id, [w.role, `${w.org}${w.note ? `, ${w.note.toLowerCase()}` : ''}, ${w.dates}`]]));
const readout = root.querySelector('[data-readout]');
const resting = readout.innerHTML;
const byId = (id) => stages.find((s) => s.id === id);
const activate = (id, group) => {
    const s = byId(id);
    if (!s.three || s.three.state.active === group) return;
    s.three.set({ active: group });
    if (id === 'career') readout.innerHTML = group ? `<b>${esc(info[group][0])}</b><br><span>${esc(info[group][1])}</span>` : resting;
};
$$('.lf-groups details', root).forEach((d, i, all) => d.addEventListener('toggle', () => { if (d.open) all.forEach((o) => { if (o !== d) o.open = false; }); }));
const picks = $$('.lf-pick button', root);
picks.forEach((b) => b.addEventListener('click', () => {
    const { show } = b.dataset;
    picks.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    b.parentElement.dataset.on = show;
    $$('.lf-groups__bar i', root).forEach((n) => n.style.setProperty('--share', n.dataset[show]));
    $$('.lf-groups__value', root).forEach((n) => { n.textContent = n.dataset[show]; });
}));
const charts = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); charts.unobserve(e.target); } }), { threshold: .3 });
$$('.lf-chart', root).forEach((n) => charts.observe(n));

const follow = () => {
    if (reduce.matches) return;
    stages.forEach((s) => {
        if (!s.three || !s.three.state.seen) return;
        const r = s.node.getBoundingClientRect();
        const k = s.id === 'career' ? Math.max(0, -r.top / r.height) * .9 : Math.max(0, ((r.top + r.height / 2) / innerHeight - .5) * 1.5);
        s.three.set({ toTilt: Math.min(1, k) * 40 });
    });
};

function drive(s) {
    const el = s.node;
    let from = null, moved = false;
    el.addEventListener('pointerenter', (e) => { s.over = e.pointerType === 'mouse'; });
    el.addEventListener('pointerleave', () => { s.over = false; });
    el.addEventListener('pointerdown', (e) => { if (e.button) return; from = { x: e.clientX, drag: s.three.state.drag }; moved = false; });
    addEventListener('pointermove', (e) => {
        if (!from) return;
        const dx = e.clientX - from.x;
        if (!moved && Math.abs(dx) < 6) return;
        if (!moved) { moved = true; el.classList.add('is-turning'); }
        s.three.set({ drag: Math.max(-38, Math.min(38, from.drag - dx * .18)) });
    });
    const stop = () => { from = null; el.classList.remove('is-turning'); };
    addEventListener('pointerup', stop);
    addEventListener('pointercancel', stop);
    if (s.id !== 'career') return;
    const at = (e) => { const r = el.getBoundingClientRect(); return s.three.pick(e.clientX - r.left, e.clientY - r.top); };
    let queued = false;
    el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || from || queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; const g = at(e); activate(s.id, g); el.classList.toggle('is-over', !!g); });
    });
    el.addEventListener('pointerleave', () => { activate(s.id, null); });
    el.addEventListener('click', (e) => { if (!moved) { const g = at(e); activate(s.id, e.pointerType === 'mouse' || g !== s.three.state.active ? g : null); } });
}

async function raise() {
    let world;
    try {
        const [{ createWorld }] = await Promise.all([import('./stage3d.js'), document.fonts?.load('700 40px "Mona Sans"')]);
        world = createWorld({ coarse, still: reduce.matches, onLost: flatten, onRestored: unflatten });
    } catch { await flatten(); return; }
    stages.forEach((s) => {
        s.three = world.add(s.canvas, { lift: s.id === 'career' ? 2.6 : 1.4 });
        measure(s);
        drive(s);
    });
    const seen = new IntersectionObserver((list) => {
        list.forEach((e) => stages.find((s) => s.node === e.target).three.see(e.isIntersecting));
        follow();
    }, { rootMargin: '0px 0px -8% 0px' });
    stages.forEach((s) => seen.observe(s.node));
    addEventListener('scroll', follow, { passive: true });
    if (fine) addEventListener('pointermove', (e) => { if (!reduce.matches) stages.forEach((s) => { if (s.three.state.seen) s.three.set({ toYaw: (.5 - e.clientX / innerWidth) * (s.over && s.id !== 'career' ? 34 : 7) }); }); }, { passive: true });
    reduce.addEventListener('change', () => location.reload());
    const retheme = () => { paintChrome(); world.retheme(); };
    query('(prefers-color-scheme: dark)').addEventListener('change', retheme);
    document.getElementById('themeToggle')?.addEventListener('click', retheme);
    if (import.meta.env.DEV) window.__lofi = { world, stages };
}

document.getElementById('themeToggle')?.addEventListener('click', () => {
    html.dataset.theme = getComputedStyle(html).colorScheme.includes('dark') ? 'light' : 'dark';
    try { localStorage.setItem('theme', html.dataset.theme); } catch { }
    paintChrome();
});

const goTo = location.hash.slice(1);
if (goTo) requestAnimationFrame(() => document.getElementById(FROM_STORY[goTo] ?? goTo)?.scrollIntoView({ behavior: 'instant' }));
if (!reduce.matches) requestAnimationFrame(() => { raiseOnScroll(root); smoothWheel(); });
requestAnimationFrame(() => setTimeout(raise, 0));
