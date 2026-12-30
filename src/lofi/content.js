import { KIT } from './kit.js';
import DATA, { experience } from '../data/portfolio.js';
import { esc } from '../data/render.js';
import { NO_LINK_NOTE } from '../scenes/projects.js';
import { TONES } from './blocks.js';

const { person, reports, tests, journey, work, skills, education, badges, awards, contact, projects } = DATA;

const DONE = {
    intern: 'Built interactive Moodle course pages in HTML, CSS and JavaScript.',
    developer: 'Build and maintain internal staff software for web, desktop and mobile.',
    techhead: 'Lead the team: network, workstations, live events and broadcasts.',
    video: 'Edit gaming and film content, motion graphics and color.',
    staff: 'Office work alongside college.',
};
const CARDS = ['eskwela', 'repwise', 'stride', 'ipon', 'bluffshow', 'soundboard', 'dungeon', 'social', 'battlerealms'];
const ACCENTS = ['software', 'broadcast', 'systems'];
const SHOWN_TOOLS = 3;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const keep = (s) => esc(s).replace(/ /g, '&nbsp;');
const firstLine = (s) => s.match(/^.*?\.(?= [A-Z]|$)/)[0];
const find = (id) => { const p = projects.find((x) => x.id === id); if (!p) throw new Error(`[lofi] no project "${id}"`); return p; };
const linkOf = (p) => p.children.find((c) => c.href);
const NEW_TAB = '<span class="sr-only"> (opens in a new tab)</span>';
const ARROW = '<svg class="lf-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';
const PLUS = '<svg class="lf-plus" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14"/><path class="v" d="M10 3v14"/></svg>';
const out = (href, text) => `<a class="lf-a" href="${esc(href)}" target="_blank" rel="noopener"><span>${text}</span>${ARROW}${NEW_TAB}</a>`;
const picture = (p) => { const img = `<img src="/img/project-${p.id}.webp" width="1000" height="750" alt="" loading="lazy" decoding="async">`; return linkOf(p) ? `<a class="lf-pic" href="${esc(linkOf(p).href)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${img}</a>` : `<span class="lf-pic">${img}</span>`; };
const pictured = (p, i) => `<li class="lf-t-${ACCENTS[i % ACCENTS.length]}">${picture(p)}<h3>${esc(p.name)}</h3><p>${esc(firstLine(p.desc))}</p>${p.credit ? `<p class="lf-credit">${esc(p.credit)}</p>` : ''}${linkOf(p) ? projectLink(p) : `<span class="lf-quiet">${NO_LINK_NOTE}</span>`}</li>`;
const projectLink = (p) => { const f = linkOf(p), text = esc(f.action || (f.type === 'repo' ? 'View on GitHub' : 'Visit the website')); return `<a class="lf-go" data-text="${text}" href="${esc(f.href)}" target="_blank" rel="noopener">${text}<span class="sr-only">, ${esc(p.name)}</span>${NEW_TAB}</a>`; };
const stage = (id, label) => `<div class="lf-stage lf-stage--${id}" data-stage="${id}" role="img" aria-label="${esc(label)}"><canvas aria-hidden="true"></canvas></div>`;

export const SECTIONS = [['experience', 'Experience'], ['results', 'Highlights'], ['projects', 'Projects'], ['skills', 'Skills'], ['education', 'Education'], ['contact', 'Contact']];
export const restOfProjects = projects.filter((p) => !['thesis', ...CARDS].includes(p.id));

const result = (tone, title, text, visual) => `<li class="lf-res lf-t-${tone}"><div class="lf-res__text"><h3>${title}</h3><p>${text}</p></div>${visual}</li>`;
const COLS = 50;
const dots = (n) => `<svg class="lf-dots" viewBox="0 0 ${COLS * 10} ${Math.ceil(n / COLS) * 10}" role="img" aria-label="${n} dots, one for each automated test">${Array.from({ length: n }, (_, i) => `<circle cx="${(i % COLS) * 10 + 5}" cy="${Math.floor(i / COLS) * 10 + 5}" r="3.4" style="--n:${i % COLS + Math.floor(i / COLS)}"/>`).join('')}</svg>`;
const bar = (id, text, share) => `<div class="lf-bars__row lf-bars__row--${id}"><b>${esc(text)}</b><span class="lf-bars__track"><i style="--share:${share}"></i></span></div>`;
const yearsOf = (g) => parseInt(experience(g), 10);
const most = (f) => Math.max(...skills.map(f));
const MAX = { years: most(yearsOf), tools: most((g) => g.items.length) };
const badgeCard = (x) => `<li class="lf-badge"><a class="lf-badge__pic" href="${esc(x.url)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="/img/badge-${x.id}.webp" width="320" height="320" alt="" loading="lazy" decoding="async"></a><b>${esc(x.title)}</b><span>${esc(x.detail)}</span><a class="lf-go" data-text="Verify" href="${esc(x.url)}" target="_blank" rel="noopener" aria-label="Verify ${esc(x.title)} on Credly, opens in a new tab">Verify</a></li>`;
const awardCard = (x) => `<li><b>${esc(x.title)}</b><span>${esc(x.detail)}</span></li>`;
const cred = (title, list, tone, card) => `<div class="lf-t-${tone}"><h3>${title}</h3><ul class="lf-creds--${list.length}">${list.map(card).join('')}</ul></div>`;

export function lofiHTML() {
    const thesis = find('thesis');
    return `
<header class="lf-top"><a class="lf-top__name" href="#lofi">${esc(person.name)}</a>
<nav aria-label="Sections">${SECTIONS.map(([id, t]) => `<a href="#${id}" data-id="${id}">${t}</a>`).join('')}</nav></header>

<section class="lf-hero is-waiting" aria-labelledby="lf-name">
    <div class="lf-hero__pin">
        <canvas class="lf-hero__name" aria-hidden="true"></canvas>
        <h1 class="lf-name" id="lf-name">${person.name.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')}</h1>
        <div class="lf-hero__text">
            <p class="lf-role">${esc(person.whatIDo)}</p>
            <p class="lf-where"><b>${esc(person.status).replace(/\w+-\w+/, (w) => `<i class="lf-nb">${w}</i>`)}</b><span>${esc(person.location)}</span></p>
            <div class="lf-actions">
                <a class="lf-btn lf-btn--main" href="${esc(contact.resume)}" data-resume-open aria-haspopup="dialog">Read résumé</a>
                <a class="lf-btn" href="mailto:${esc(contact.email)}">Email me</a>
            </div>
        </div>
    </div>
</section>

<section class="lf-sec" id="experience" aria-labelledby="lf-h-exp">
    <h2 id="lf-h-exp">Experience</h2>
    <ol class="lf-jobs">${work.map((w) => `<li class="lf-job lf-t-${TONES[w.id]?.at(-1) ?? 'systems'}">
        <div><h3>${esc(w.role)}</h3><p class="lf-job__org">${esc(w.org)}${w.note ? `, ${esc(w.note.toLowerCase())}` : ''}</p></div>
        <p class="lf-job__done">${esc(DONE[w.id])}</p>
        <p class="lf-job__when">${esc(w.dates)}</p>
    </li>`).join('')}</ol>
</section>

<section class="lf-results" id="results" aria-labelledby="lf-h-res">
    <h2 id="lf-h-res">Highlights</h2>
    <ul class="lf-outcomes">
        ${result('software', `Monthly reports cut from ${keep(reports.before.text)} to ${keep(reports.after.text)}`, 'One person now finishes what took a whole team.', `<div class="lf-chart lf-bars">${bar('before', reports.before.text, 1)}${bar('after', reports.after.text, reports.after.max / 24 / reports.before.value)}<small>Drawn to scale.</small></div>`)}
        ${result('broadcast', `${esc(cap(tests.approx))} automated tests`, 'Every one passes before a release goes out.', `<div class="lf-chart">${dots(tests.count)}<small>Each dot is a test.</small></div>`)}
        ${result('software', `${journey.event.attendees} people at&nbsp;a <span class="lf-nowrap">${esc(journey.event.name)}</span>`, `I was ${esc(journey.event.role)}. Each block is a person.`, stage('audience', `${journey.event.attendees} blocks seated in curved rows in front of a stage.`))}
    </ul>
</section>

<section class="lf-sec" id="projects" aria-labelledby="lf-h-proj">
    <h2 id="lf-h-proj">Projects</h2>
    <article class="lf-lead"><div class="lf-shot"><img src="/img/project-thesis.webp" width="1600" height="800" alt="A jeepney, motorcycles and cars driving fast on a highway in the evening" loading="lazy" decoding="async"><canvas class="lf-traffic" aria-hidden="true"></canvas></div>
        <h3>${esc(thesis.name)}</h3>
        <div><p>${esc(thesis.desc)}</p><span class="lf-quiet">Confidential, teaser only.</span></div></article>
    <ul class="lf-best">${CARDS.map(find).map(pictured).join('')}</ul>
    <p class="lf-quiet lf-thanks">Fan-made games. Credit goes to the original creators.</p>
    <details class="lf-more"><summary>${PLUS}${restOfProjects.length} more projects</summary>
        <ul>${restOfProjects.map((p, i) => `<li class="lf-t-${ACCENTS[i % ACCENTS.length]}"><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>${linkOf(p) ? projectLink(p) : '<span class="lf-quiet">Confidential, no public link</span>'}</li>`).join('')}</ul></details>
</section>

<section class="lf-sec" id="skills" aria-labelledby="lf-h-skills">
    <h2 id="lf-h-skills">Skills</h2>
    ${KIT}
    <div class="lf-skills">
        <div class="lf-pick" role="group" aria-label="What the bars show"><button type="button" data-show="years" aria-pressed="true">Years</button><button type="button" data-show="tools" aria-pressed="false">Tools</button></div>
        <ul class="lf-groups lf-chart">${skills.map((g) => { const y = yearsOf(g), t = g.items.length; return `<li class="lf-t-broadcast" data-group="${g.id}"><details><summary><span class="lf-groups__name"><b>${esc(g.name)}</b><span class="lf-groups__few">${esc(g.items.slice(0, SHOWN_TOOLS).join(', '))}</span></span><span class="lf-groups__bar"><i style="--share:${y / MAX.years}" data-years="${y / MAX.years}" data-tools="${t / MAX.tools}"></i></span><span class="lf-groups__value" data-years="${experience(g)}" data-tools="${t} tools">${experience(g)}</span><span class="lf-go lf-see" data-text="See all ${t} tools" data-close="Hide tools"><span class="lf-see__open">See all ${t} tools</span><span class="lf-see__close">Hide tools</span></span></summary>
            <div class="lf-groups__all"><ul class="lf-tools">${g.items.map((x, i) => `<li style="--n:${i}">${esc(x)}</li>`).join('')}</ul><span class="lf-years"><b>${experience(g)} of experience</b> ${esc(g.where)}</span></div></details></li>`; }).join('')}</ul>
    </div>
</section>

<section class="lf-sec" id="education" aria-labelledby="lf-h-edu">
    <h2 id="lf-h-edu">${esc(education[0].title)}</h2>
    <p class="lf-school">${esc(education[0].detail)}</p>
    <div class="lf-creds">${cred('Certifications', badges, 'software', badgeCard)}${cred('Academic Awards', awards.filter((a) => a.title !== journey.event.name), 'broadcast', awardCard)}</div>
</section>

<section class="lf-contact" id="contact" aria-labelledby="lf-h-con">
    <canvas class="lf-cards3d" aria-hidden="true"></canvas>
    <h2 id="lf-h-con">${esc(contact.message)}</h2>
    <p class="lf-mail"><a href="mailto:${esc(contact.email)}">${esc(contact.email).replace('@', '<wbr>@')}</a></p>
    <div class="lf-actions">
        <a class="lf-btn lf-btn--main" href="${esc(contact.resume)}" download="${esc(contact.resumeName)}" data-resume-download>Download résumé</a>
        <a class="lf-btn" href="tel:${esc(contact.phoneE164)}">Call ${esc(contact.phoneDisplay)}</a>
    </div>
    <p class="lf-elsewhere">${out(contact.linkedin, 'LinkedIn')}${out(contact.github, 'GitHub')}</p>
    <details class="lf-more"><summary>${PLUS}Other ways to reach me</summary><p class="lf-elsewhere">${out(contact.whatsapp, 'WhatsApp')}<a class="lf-a" href="${esc(contact.viber)}">Viber</a>${out(contact.facebook, 'Facebook')}</p></details>
</section>

<div class="lf-bar"><a href="${esc(contact.resume)}" data-resume-open aria-haspopup="dialog">Résumé</a><a href="mailto:${esc(contact.email)}">Email</a><details><summary>Sections</summary><ul>${SECTIONS.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul></details></div>`;
}
