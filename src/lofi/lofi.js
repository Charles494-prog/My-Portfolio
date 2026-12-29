import { scrawl } from './kit.js';
import '../styles/base.css';
import '../styles/view.css';
import './lofi.css';
import { person } from '../data/portfolio.js';
import { mountViewSwitch } from '../shell/view.js';
import '../shell/resume-viewer.js';
import { lofiHTML, SECTIONS } from './content.js';
import { MODELS } from './blocks.js';
import { glide, slideNav } from './hover.js';
import { MOTION, ScrollTrigger, gsap, later, pace } from './motion.js';
import { smoothWheel } from './scroll.js';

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

let under = null;
const paintChrome = () => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(under ?? html).getPropertyValue('--bg').trim());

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
const TOKENS = ['--bg', '--ink', '--ink-2', '--muted', '--line', '--surface', '--surface-2', '--surface-solid', '--machine', '--machine-soft', '--accent-ink', '--ring', '--lf-software', '--lit', '--lit-ink'];
const chrome = [root.querySelector('.lf-top'), document.querySelector('.view-switch'), document.getElementById('themeToggle')];
const dressChrome = () => {
    const style = getComputedStyle(under), values = TOKENS.map((k) => style.getPropertyValue(k).trim());
    chrome.forEach((n) => n && TOKENS.forEach((k, i) => (values[i] ? n.style.setProperty(k, values[i]) : n.style.removeProperty(k))));
    paintChrome();
};
const findArea = () => {
    const now = places.findLast((n) => n.getBoundingClientRect().top <= 34) ?? places[0];
    if (now === under) return;
    under = now;
    dressChrome();
};
addEventListener('scroll', findArea, { passive: true });
addEventListener('resize', findArea, { passive: true });
addEventListener('scroll', findPlace, { passive: true });
addEventListener('resize', findPlace, { passive: true });
root.addEventListener('toggle', findPlace, true);
findPlace();
mountViewSwitch({ anchorFor: () => TO_STORY[here] ?? '' });
chrome[1] ??= document.querySelector('.view-switch');
findArea();
query('(prefers-color-scheme: dark)').addEventListener('change', dressChrome);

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
const rectOf = (w, h) => ({ x: w * -.16, y: h * -.16, w: w * 1.32, h: h * 1.32 });
const models = {};
const modelOf = (id) => { const k = `${id}|${!wide()}`; return (models[k] ??= MODELS[id]({ compact: !wide() })); };

const stages = $$('.lf-stage', root).map((node) => ({ node, id: node.dataset.stage, canvas: node.querySelector('canvas'), three: null, w: 0, h: 0 }));
let flat = false, flatDrawer = null;

const flatten = async () => {
    flat = true;
    html.classList.add('lf-is-flat');
    flatDrawer ??= (await import('./flat.js')).drawFlat;
    if (flat) stages.forEach((s) => { if (s.w) flatDrawer(s.node, modelOf(s.id), rectOf(s.w, s.h), s.w, s.h); });
};
const unflatten = () => { flat = false; html.classList.remove('lf-is-flat'); $$('.lf-flat', root).forEach((n) => n.remove()); };

const measure = (s) => {
    const w = s.node.clientWidth, h = s.node.clientHeight;
    if (!w || !h) return;
    Object.assign(s, { w, h });
    s.three?.size(w, h, rectOf(w, h), modelOf(s.id));
    if (flat && flatDrawer) flatDrawer(s.node, modelOf(s.id), rectOf(w, h), w, h);
};
const sizes = new ResizeObserver((list) => list.forEach((e) => measure(stages.find((s) => s.node === e.target))));
stages.forEach((s) => sizes.observe(s.node));

glide(root.querySelector('.lf-jobs'));
glide(root.querySelector('.lf-outcomes'));
$$('.lf-best', root).forEach((list) => glide(list, { pad: 14, rise: 14 }));
glide(root.querySelector('#projects .lf-more ul'));
$$('.lf-creds ul', root).forEach((n) => glide(n, { rise: 20 }));
glide(root.querySelector('.lf-groups'));
$$('.lf-btn', root).forEach((n) => ['pointerenter', 'pointerleave'].forEach((t) => n.addEventListener(t, (e) => {
    const r = n.getBoundingClientRect();
    n.style.setProperty('--x', `${e.clientX - r.left}px`);
    n.style.setProperty('--y', `${e.clientY - r.top}px`);
})));

$$('.lf-groups details', root).forEach((d, i, all) => d.addEventListener('toggle', () => { if (d.open) all.forEach((o) => { if (o !== d) o.open = false; }); }));
const kit = root.querySelector('.lf-kit');
const lightKit = (e) => { const id = e.target.closest?.('[data-group]')?.dataset.group; kit.querySelectorAll('[data-k]').forEach((n) => n.classList.toggle('is-lit', n.dataset.k === id)); };
['pointerover', 'focusin', 'pointerleave', 'focusout'].forEach((t) => root.querySelector('.lf-groups').addEventListener(t, (e) => lightKit(t === 'pointerleave' || t === 'focusout' ? { target: root } : e)));
const jiggle = scrawl(kit, reduce.matches);
new IntersectionObserver((l) => jiggle(l.at(-1).isIntersecting)).observe(kit);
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
        const k = Math.max(0, ((r.top + r.height / 2) / innerHeight - .5) * 1.5);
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
}

const hero = root.querySelector('.lf-hero');
const heroCanvas = hero.querySelector('.lf-hero__name');
const heading = hero.querySelector('.lf-name');
async function raiseName() {
    const calm = reduce.matches;
    if (calm) hero.classList.add('is-calm');
    const show = () => hero.classList.remove('is-waiting');
    const fallback = setTimeout(show, 2500);
    let name;
    try {
        const [{ createName }] = await Promise.all([import('./name3d.js'), document.fonts?.load('700 40px "Mona Sans"')]);
        name = createName({ canvas: heroCanvas, heading, coarse, still: calm, onLost: () => hero.classList.remove('is-3d'), onRestored: () => hero.classList.add('is-3d') });
    } catch { hero.classList.add('is-calm'); show(); return; }
    clearTimeout(fallback);
    hero.classList.add('is-3d');
    const pin = hero.firstElementChild, details = [...hero.querySelectorAll('.lf-hero__text > *')], { shift, delay, stagger } = MOTION.text;
    const reveal = () => {
        name.enter();
        gsap.to(details, { y: 0, clipPath: 'inset(0% -1% 0% -1%)', visibility: 'visible', ...pace(MOTION.enter), delay: later(delay), stagger: later(stagger), overwrite: true, clearProps: 'clipPath,transform' });
    };
    const hide = () => {
        name.leave();
        gsap.to(details, { y: -shift, clipPath: 'inset(0% -1% 100% -1%)', ...pace(MOTION.leave), stagger: later(stagger / 2), overwrite: true, onComplete: () => gsap.set(details, { visibility: 'hidden' }) });
    };
    if (!calm) {
        gsap.set(details, { y: shift, clipPath: 'inset(0% -1% 100% -1%)' });
        if (getComputedStyle(pin).position === 'sticky') ScrollTrigger.create({ start: () => innerHeight * MOTION.heading.leaveAt, end: 'max', onEnter: hide, onLeaveBack: reveal });
        if (scrollY < innerHeight * MOTION.heading.leaveAt) reveal();
    }
    show();
    new ResizeObserver(name.measure).observe(pin);
    new IntersectionObserver((l) => name.see(l.at(-1).isIntersecting)).observe(pin);
    if (fine && !calm) {
        addEventListener('pointermove', (e) => { if (scrollY < innerHeight) name.look(e.clientX, e.clientY); }, { passive: true });
        document.documentElement.addEventListener('pointerleave', name.rest);
    }
    query('(prefers-color-scheme: dark)').addEventListener('change', name.theme);
    document.getElementById('themeToggle')?.addEventListener('click', () => requestAnimationFrame(name.theme));
    document.fonts?.ready.then(name.measure);
}

let traffic = null, trafficHeld = false;
const holdTraffic = (on) => { trafficHeld = on; traffic?.hold(on); };
async function raisePicture() {
    if (reduce.matches) return;
    const frame = root.querySelector('.lf-shot'), picture = frame.querySelector('img');
    try {
        const panel = await (await import('./panel3d.js')).createPanel({ frame, picture, live: frame.querySelector('.lf-traffic'), hold: holdTraffic });
        document.getElementById('themeToggle')?.addEventListener('click', () => requestAnimationFrame(panel.theme));
    } catch { frame.classList.remove('is-moving'); holdTraffic(false); }
}

function raiseTraffic() {
    if (reduce.matches) return;
    const canvas = root.querySelector('.lf-traffic'), frame = canvas.parentElement;
    let started = false;
    const near = new IntersectionObserver((l) => { if (l.at(-1).isIntersecting) start(); }, { rootMargin: '600px 0px' });
    const start = async () => {
        if (started) return;
        started = true;
        near.disconnect();
        try { traffic = await (await import('./traffic3d.js')).createTraffic({ canvas, frame }); traffic.hold(trafficHeld); } catch { canvas.remove(); }
    };
    near.observe(frame);
    setTimeout(() => (window.requestIdleCallback ?? setTimeout)(start), 3000);
}

function raiseCards() {
    const section = root.querySelector('.lf-contact'), canvas = section.querySelector('.lf-cards3d');
    let started = false;
    const near = new IntersectionObserver((l) => { if (l.at(-1).isIntersecting) start(); }, { rootMargin: '900px 0px' });
    const start = async () => {
        if (started) return;
        started = true;
        near.disconnect();
        const still = reduce.matches;
        try {
            const [{ createCards }] = await Promise.all([import('./cards3d.js'), document.fonts?.load('700 40px "Mona Sans"')]);
            const cards = createCards({ canvas, section, heading: section.querySelector('h2'), coarse, still });
            new ResizeObserver(cards.measure).observe(section);
            new IntersectionObserver((l) => cards.see(l.at(-1).isIntersecting)).observe(section);
            if (!still) new IntersectionObserver((l) => (l.at(-1).isIntersecting ? cards.enter() : cards.leave()), { rootMargin: '0px 0px -45% 0px' }).observe(section);
            if (fine && !still) {
                section.addEventListener('pointermove', (e) => cards.look(e.clientX, e.clientY), { passive: true });
                section.addEventListener('pointerleave', cards.rest);
            }
            document.getElementById('themeToggle')?.addEventListener('click', () => requestAnimationFrame(cards.theme));
            query('(prefers-color-scheme: dark)').addEventListener('change', cards.theme);
        } catch { canvas.remove(); }
    };
    near.observe(section);
}

async function raise() {
    let world;
    try {
        const [{ createWorld }] = await Promise.all([import('./stage3d.js'), document.fonts?.load('700 40px "Mona Sans"')]);
        world = createWorld({ coarse, still: reduce.matches, onLost: flatten, onRestored: unflatten });
    } catch { await flatten(); return; }
    stages.forEach((s) => {
        s.three = world.add(s.canvas, { lift: 1.4 });
        measure(s);
        drive(s);
    });
    const seen = new IntersectionObserver((list) => {
        list.forEach((e) => stages.find((s) => s.node === e.target).three.see(e.isIntersecting));
        follow();
    }, { rootMargin: '0px 0px -8% 0px' });
    stages.forEach((s) => seen.observe(s.node));
    addEventListener('scroll', follow, { passive: true });
    if (fine) addEventListener('pointermove', (e) => { if (!reduce.matches) stages.forEach((s) => { if (s.three.state.seen) s.three.set({ toYaw: (.5 - e.clientX / innerWidth) * (s.over ? 34 : 7) }); }); }, { passive: true });
    reduce.addEventListener('change', () => location.reload());
    const retheme = () => { paintChrome(); world.retheme(); };
    query('(prefers-color-scheme: dark)').addEventListener('change', retheme);
    document.getElementById('themeToggle')?.addEventListener('click', retheme);
    if (import.meta.env.DEV) window.__lofi = { world, stages };
}

document.getElementById('themeToggle')?.addEventListener('click', () => {
    html.dataset.theme = getComputedStyle(html).colorScheme.includes('dark') ? 'light' : 'dark';
    try { localStorage.setItem('theme', html.dataset.theme); } catch { }
    dressChrome();
});

const goTo = location.hash.slice(1);
if (goTo) requestAnimationFrame(() => document.getElementById(FROM_STORY[goTo] ?? goTo)?.scrollIntoView({ behavior: 'instant' }));
if (!reduce.matches) requestAnimationFrame(() => { smoothWheel(); });
requestAnimationFrame(() => setTimeout(() => { raiseName(); raisePicture(); raiseTraffic(); raiseCards(); raise(); }, 0));
