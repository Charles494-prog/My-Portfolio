import '../styles/base.css';
import '../styles/view.css';
import './lofi.css';
import DATA from '../data/portfolio.js';
import { esc } from '../data/render.js';
import { TYPE_LABEL } from '../scenes/projects.js';
import { mountViewSwitch } from '../shell/view.js';
import '../shell/resume-viewer.js';

const { person, belief, hire, reports, tests, journey, work, sdlc, skills, education, certifications, awards, contact, chapters, beats, projects, projectStats, skillStats, confidentialNote } = DATA;
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

['story', 'intro', 'deviceChooser', 'deviceToggle', 'world', 'cursorLayer', 'scrubHint', 'sceneAnnouncer'].forEach((id) => document.getElementById(id)?.remove());
document.querySelectorAll('.stepper, .rail-line').forEach((n) => n.remove());
html.classList.remove('needs-device');

const ch = Object.fromEntries(chapters.map((c, i) => [c.id, { ...c, n: String(i + 1).padStart(2, '0') }]));
const head = (id, title, lede = '') => `<header class="lf-head" data-reveal>
    <p class="lf-kicker"><span class="lf-num">${ch[id].n}</span>${esc(ch[id].name)}</p>
    <h2 class="lf-h2">${title}</h2>${lede ? `<p class="lf-lede">${lede}</p>` : ''}</header>`;

const nowYear = new Date().getFullYear() + (new Date().getMonth() + new Date().getDate() / 31) / 12;
const yearOf = (v) => (v == null ? nowYear : v.length === 7 ? Number(v.slice(0, 4)) + (Number(v.slice(5)) - 1) / 12 : Number(v));
const dated = work.filter((w) => w.start);
const spans = [
    ...dated.map((w) => ({ label: w.role, sub: `${w.note ? `${w.note}, ` : ''}${w.org} · ${w.dates}`, a: yearOf(w.start), b: w.end ? yearOf(w.end) + (w.end.length === 7 ? 1 / 12 : 0) : nowYear, kind: 'work', open: !w.end })),
    ...education.map((e) => ({ label: e.title, sub: e.detail, a: e.from, b: e.to, kind: 'edu' })),
];
const minY = Math.floor(Math.min(...spans.map((s) => s.a)));
const maxY = Math.ceil(nowYear);
const pct = (y) => ((y - minY) / (maxY - minY)) * 100;
const years = Array.from({ length: maxY - minY + 1 }, (_, i) => minY + i);

const stars = (n) => `<span class="lf-stars" role="img" aria-label="${n} out of 5 stars">${Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const maxTools = Math.max(...skills.map((g) => g.items.length));

const fileOf = (p) => (p.children || []).find((c) => c.href);
const kindOf = (p) => (p.nested ? 'Collection' : ({ exe: 'App', apk: 'Mobile app', repo: 'GitHub repository', pptx: 'Game' }[(p.children || []).find((c) => !c.readme)?.type] || 'App'));

const R = 52, C = 2 * Math.PI * R;

const root = document.createElement('main');
root.id = 'lofi';
root.className = 'lf';
root.innerHTML = `
<section class="lf-hero" id="hello" aria-labelledby="lf-name">
    <div class="lf-hero__id" data-reveal>
        <img class="lf-avatar" src="${person.photo}" alt="${esc(person.name)}" width="160" height="160">
        <p class="lf-kicker"><span class="lf-num">${ch.hello.n}</span>${esc(ch.hello.name)}</p>
        <h1 class="lf-name" id="lf-name">${esc(person.name)}</h1>
        <p class="lf-headline">${esc(person.whatIDo)}</p>
        <ul class="lf-pills"><li>${esc(person.location)}</li><li>${esc(person.degree)}</li><li class="is-accent"><i></i>${esc(person.status)}</li></ul>
        <div class="lf-actions"><a class="lf-btn lf-btn--primary" href="${esc(contact.resume)}" data-resume-open aria-haspopup="dialog">Read my resume <small>${esc(contact.resumeMeta)}</small></a>
        <a class="lf-btn" href="#talk">Contact me</a></div>
    </div>
    <dl class="lf-tiles" aria-label="At a glance">
        <div class="lf-tile lf-tile--wide" data-reveal><dt>${esc(reports.label)}, ${esc(reports.place.toLowerCase())}</dt><dd><s>${esc(reports.before.text)}</s> <span class="lf-arrow" aria-hidden="true">→</span> <b>${esc(reports.after.text)}</b></dd></div>
        <div class="lf-tile" data-reveal><dt>Automated tests passing</dt><dd><b data-count="${tests.passing}">${tests.passing}</b><small>/ ${tests.count}</small></dd></div>
        <div class="lf-tile" data-reveal><dt>Attendees, ${esc(journey.event.name)}</dt><dd><b data-count="${journey.event.attendees}">${journey.event.attendees}</b></dd></div>
        <div class="lf-tile" data-reveal><dt>Projects in the drive</dt><dd><b data-count="${projectStats.total}">${projectStats.total}</b></dd></div>
        <div class="lf-tile" data-reveal><dt>Tools across ${skillStats.groups} skill groups</dt><dd><b data-count="${skillStats.tools}">${skillStats.tools}</b></dd></div>
        <div class="lf-tile lf-tile--wide" data-reveal><dt>Certifications</dt><dd><b data-count="${certifications.length}">${certifications.length}</b><small>${certifications.map((c) => esc(c.title)).join(' · ')}</small></dd></div>
    </dl>
    <blockquote class="lf-bio" data-reveal><p>${esc(person.bio)}</p><footer>${esc(person.first)}</footer></blockquote>
</section>

<section class="lf-sec" id="belief" aria-labelledby="lf-belief">
    ${head('belief', '<span id="lf-belief">Machine vs human</span>')}
    <div class="lf-vs">
        ${['machines', 'people'].map((k) => `<article class="lf-vs__col lf-vs__col--${k}" data-reveal>
            <h3>${esc(belief[k].title)}</h3>
            <ol>${belief[k].items.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
        </article>`).join('<span class="lf-vs__mid" aria-hidden="true">vs</span>')}
    </div>
</section>

<section class="lf-sec" id="receipts" aria-labelledby="lf-receipts">
    ${head('receipts', `<span id="lf-receipts">${esc(hire.question)}</span>`, esc(hire.answer))}
    <div class="lf-grid2">
        <figure class="lf-card lf-chart" data-reveal>
            <figcaption><span class="lf-tag">${esc(beats['s05-reports'])} · ${esc(reports.place)}</span><strong>${esc(reports.label)}: time it takes</strong></figcaption>
            <div class="lf-bars" role="img" aria-label="${esc(reports.label)}: before ${esc(reports.before.text)}, now ${esc(reports.after.text)}">
                <div class="lf-bar"><span class="lf-bar__k">Before</span><span class="lf-bar__track"><span class="lf-bar__fill lf-bar__fill--muted" style="--w:100%"></span></span><span class="lf-bar__v">${esc(reports.before.text)}</span></div>
                <div class="lf-bar"><span class="lf-bar__k">Now</span><span class="lf-bar__track"><span class="lf-bar__fill" style="--w:${((reports.after.max / 24) / reports.before.value) * 100}%"></span><span class="lf-bar__range" style="--a:${((reports.after.min / 24) / reports.before.value) * 100}%"></span></span><span class="lf-bar__v lf-bar__v--accent">${esc(reports.after.text)}</span></div>
            </div>
            <p class="lf-note">${esc(reports.line)}</p>
        </figure>
        <figure class="lf-card lf-chart" data-reveal>
            <figcaption><span class="lf-tag">${esc(beats['s06-tests'])}</span><strong>${esc(tests.title)}</strong></figcaption>
            <div class="lf-donut">
                <svg viewBox="0 0 120 120" role="img" aria-label="${tests.passing} of ${tests.count} tests passing">
                    <circle cx="60" cy="60" r="${R}" class="lf-donut__bg"/>
                    <circle cx="60" cy="60" r="${R}" class="lf-donut__fg" style="--c:${C};--v:${C * (1 - tests.passing / tests.count)}"/>
                </svg>
                <p><b data-count="${tests.passing}">${tests.passing}</b><span>of ${tests.count} passing</span></p>
            </div>
            <p class="lf-note">${esc(tests.line)}</p>
        </figure>
        <figure class="lf-card lf-chart lf-span2" data-reveal>
            <figcaption><span class="lf-tag">Setup checks</span><strong>Where each issue appeared during setup, and how it was fixed</strong></figcaption>
            <div class="lf-track" role="img" aria-label="${tests.fixes.length} issues found and fixed, at ${tests.fixes.map((f) => `${f.at}%`).join(', ')} of setup progress">
                <span class="lf-track__line"><span class="lf-track__fill"></span></span>
                ${tests.fixes.map((f, i) => `<span class="lf-track__dot" style="--x:${f.at}%;--i:${i}"><em>${f.at}%</em></span>`).join('')}
                <span class="lf-track__scale"><span>0%</span><span>100%</span></span>
            </div>
            <ol class="lf-fixes">${tests.fixes.map((f) => `<li><span class="lf-fixes__at">${f.at}%</span><s>${esc(f.fail)}</s><span>${esc(f.fix)}</span></li>`).join('')}</ol>
        </figure>
    </div>
</section>

<section class="lf-sec" id="path" aria-labelledby="lf-path">
    ${head('path', `<span id="lf-path">${esc(journey.title)}</span>`)}
    <figure class="lf-card lf-gantt" data-reveal>
        <figcaption><span class="lf-tag">Work and study</span><strong>Where I have worked</strong></figcaption>
        <div class="lf-gantt__plot">
            <div class="lf-gantt__years" aria-hidden="true">${years.map((y) => `<span style="--x:${pct(y)}%">${y}</span>`).join('')}</div>
            <ol class="lf-gantt__rows" style="--n:${maxY - minY}">${spans.map((s, i) => `<li class="lf-gantt__row lf-gantt__row--${s.kind}">
                <span class="lf-gantt__label"><b>${esc(s.label)}</b><small>${esc(s.sub)}</small></span>
                <span class="lf-gantt__lane"><span class="lf-gantt__bar${s.open ? ' is-open' : ''}" style="--a:${pct(s.a)}%;--b:${pct(s.b)}%;--i:${i}"></span></span>
            </li>`).join('')}</ol>
            <div class="lf-gantt__marks" aria-hidden="true">${journey.milestones.filter((m) => m.from && m.from === m.to).map((m) => `<span style="--x:${pct(m.from)}%"><i></i>${esc(m.text.replace(/\.$/, ''))}</span>`).join('')}</div>
        </div>
        <p class="lf-note">${work.filter((w) => !w.start).map((w) => `${esc(w.role)} (${esc(w.note)}), ${esc(w.org.toLowerCase())}: ${esc(w.dates)}.`).join(' ')} Bars that end in a fade are still going.</p>
    </figure>
    <div class="lf-grid2">
        <ol class="lf-card lf-milestones" data-reveal>${journey.milestones.map((m) => `<li><span>${esc(m.when)}</span><p>${esc(m.text)}</p></li>`).join('')}</ol>
        <figure class="lf-card lf-crowd" data-reveal>
            <figcaption><span class="lf-tag">${esc(journey.event.kicker)}</span><strong>${esc(journey.event.role)}, ${esc(journey.event.name)}</strong></figcaption>
            <div class="lf-dots" role="img" aria-label="${journey.event.attendees} dots, one per attendee">${'<i></i>'.repeat(journey.event.attendees)}</div>
            <p class="lf-crowd__n"><b data-count="${journey.event.attendees}">${journey.event.attendees}</b> attendees, one dot each</p>
        </figure>
    </div>
</section>

<section class="lf-sec" id="method" aria-labelledby="lf-method">
    ${head('method', `<span id="lf-method">${esc(sdlc.title)}</span>`)}
    <div class="lf-loop" data-reveal>
        <div class="lf-loop__ring" aria-hidden="true">
            <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="80" class="lf-loop__path"/><circle cx="100" cy="100" r="80" class="lf-loop__run"/></svg>
            ${sdlc.steps.map((s, i) => { const a = (i / sdlc.steps.length) * 2 * Math.PI - Math.PI / 2; return `<span class="lf-loop__node" style="--x:${50 + 40 * Math.cos(a)}%;--y:${50 + 40 * Math.sin(a)}%;--i:${i}">${String(i + 1).padStart(2, '0')}</span>`; }).join('')}
        </div>
        <ol class="lf-loop__list">${sdlc.steps.map((s, i) => `<li style="--i:${i}"><span class="lf-num">${String(i + 1).padStart(2, '0')}</span><div><p class="lf-kicker">${esc(s.verb)}</p><h3>${esc(s.heading)}</h3><p>${esc(s.outcome)}</p></div></li>`).join('')}</ol>
    </div>
    <p class="lf-loopnote" data-reveal><b>Then 06 feeds 01,</b> ${esc(sdlc.loop)}</p>
</section>

<section class="lf-sec" id="built" aria-labelledby="lf-built">
    ${head('built', '<span id="lf-built">What I have built</span>')}
    <div class="lf-split" data-reveal role="img" aria-label="${projectStats.total} projects: ${projectStats.public} public, ${projectStats.confidential} confidential">
        <span class="lf-split__a" style="--f:${projectStats.public}"><b>${projectStats.public}</b> public</span>
        <span class="lf-split__b" style="--f:${projectStats.confidential}"><b>${projectStats.confidential}</b> confidential</span>
    </div>
    <ul class="lf-projects">${projects.map((p) => { const f = fileOf(p); return `<li class="lf-proj${p.confidential ? ' is-locked' : ''}" data-reveal>
        <p class="lf-proj__kind">${esc(kindOf(p))}${p.confidential ? ' · Confidential' : ''}</p>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        ${p.nested ? `<ul class="lf-chips lf-proj__parts" aria-label="Inside this collection">${p.children.filter((c) => !c.readme).map((c) => `<li>${esc(c.name)} <small>${esc(TYPE_LABEL[c.type])}</small></li>`).join('')}</ul>` : ''}
        ${p.context ? `<p class="lf-proj__ctx">${esc(p.context)}</p>` : ''}
        ${f ? `<a class="lf-link" href="${esc(f.href)}" target="_blank" rel="noopener">${esc(f.action || (f.type === 'repo' ? 'View on GitHub' : 'Open website'))}&nbsp;<span aria-hidden="true">↗</span></a>` : p.confidential ? '' : '<p class="lf-proj__ctx">Download link coming soon</p>'}
    </li>`; }).join('')}</ul>
    <p class="lf-note">Marked confidential: ${esc(confidentialNote)}</p>

    <div class="lf-grid2 lf-grid2--wide">
        <figure class="lf-card lf-skills" data-reveal>
            <figcaption><span class="lf-tag">Toolkit</span><strong>Tools I work with, by group</strong><span class="lf-skills__hint">Open a group to see its tools.</span></figcaption>
            <ul>${skills.map((g, i) => `<li style="--i:${i}">
                <details><summary><span class="lf-skills__name">${esc(g.name)}</span>${stars(g.stars)}<span class="lf-skills__bar"><span style="--w:${(g.items.length / maxTools) * 100}%"></span></span><span class="lf-skills__n">${g.items.length}</span><svg class="lf-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>
                <ul class="lf-chips">${g.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></details>
            </li>`).join('')}</ul>
            <p class="lf-note">Bar length = number of tools listed in that group.</p>
        </figure>
        <div class="lf-trophies" data-reveal>
            ${[['Education', education], ['Certifications', certifications], ['Awards and leadership', awards]].map(([t, list]) => `<section><h3 class="lf-kicker">${t}</h3><dl>${list.map((x) => `<div><dt>${esc(x.title)}</dt><dd>${esc(x.detail)}</dd></div>`).join('')}</dl></section>`).join('')}
        </div>
    </div>
</section>

<section class="lf-sec lf-talk" id="talk" aria-labelledby="lf-talk">
    ${head('talk', `<span id="lf-talk">${esc(contact.message)}</span>`)}
    <div class="lf-actions" data-reveal>
        <a class="lf-btn lf-btn--primary" href="mailto:${esc(contact.email)}">Email me</a>
        <a class="lf-btn" href="${esc(contact.resume)}" data-resume-open aria-haspopup="dialog">Read resume</a>
        <a class="lf-btn" href="${esc(contact.resume)}" download="${esc(contact.resumeName)}" data-resume-download>Download resume <small>${esc(contact.resumeMeta)}</small></a>
        <a class="lf-btn" href="${esc(contact.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
        <a class="lf-btn" href="${esc(contact.github)}" target="_blank" rel="noopener">GitHub</a>
        <a class="lf-btn" href="${esc(contact.facebook)}" target="_blank" rel="noopener">Facebook</a>
        <a class="lf-btn" href="tel:${esc(contact.phoneE164)}">Call ${esc(contact.phoneDisplay)}</a>
        <a class="lf-btn" href="${esc(contact.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>
        <a class="lf-btn" href="${esc(contact.viber)}">Viber</a>
    </div>
    <p class="lf-mail" data-reveal>${esc(contact.email)}</p>
</section>`;

const nav = document.createElement('nav');
nav.className = 'lf-nav';
nav.setAttribute('aria-label', 'Sections');
nav.innerHTML = chapters.map((c) => `<a href="#${c.id}" data-id="${c.id}">${esc(c.name)}</a>`).join('');

document.body.append(root);
document.body.append(nav);
document.querySelector('.skip-link')?.setAttribute('href', '#lofi');
document.getElementById('themeToggle')?.addEventListener('click', () => {
    const dark = getComputedStyle(html).colorScheme.includes('dark');
    html.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('theme', html.dataset.theme); } catch { }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(html).getPropertyValue('--bg').trim());
});

if (!reduced) root.querySelectorAll('.lf-dots i').forEach((d, i) => { d.style.transitionDelay = `${300 + i * 3}ms`; });

const countUp = (el) => {
    const to = Number(el.dataset.count);
    if (reduced || !to) return;
    const t0 = performance.now(), d = 900;
    const step = (t) => { const k = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    el.textContent = '0';
    requestAnimationFrame(step);
};

if (reduced || !('IntersectionObserver' in window)) {
    root.querySelectorAll('[data-reveal]').forEach((n) => n.classList.add('is-in'));
} else {
    html.classList.add('lf-anim');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        e.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(e.target);
    }), { rootMargin: '0px 0px -12% 0px', threshold: .12 });
    root.querySelectorAll('[data-reveal]').forEach((n, i) => { n.style.setProperty('--d', `${(i % 6) * 60}ms`); io.observe(n); });
}

const links = [...nav.querySelectorAll('a')];
const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.toggleAttribute('aria-current', a.dataset.id === e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
chapters.forEach((c) => { const s = document.getElementById(c.id); if (s) spy.observe(s); });

let inView = chapters[0].id;
links.forEach((a) => a.addEventListener('click', () => { inView = a.dataset.id; }));
const track = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) inView = e.target.id; }), { rootMargin: '-45% 0px -50% 0px' });
chapters.forEach((c) => track.observe(document.getElementById(c.id)));

mountViewSwitch({ anchorFor: () => (inView === chapters[0].id ? '' : chapters.find((c) => c.id === inView)?.scenes[0] ?? '') });

if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
