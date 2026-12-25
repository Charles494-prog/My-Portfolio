import DATA from '../data/portfolio.js';
import { esc } from '../data/render.js';
import { TONES } from './blocks.js';

const { person, reports, tests, journey, work, skills, education, certifications, awards, contact, projects } = DATA;

const DONE = {
    intern: 'Built interactive course pages in HTML, CSS and JavaScript for a Moodle learning site.',
    developer: 'Build and maintain the internal software staff use every day, on web, desktop and mobile.',
    techhead: 'Lead the technical team: network, workstations, live events and online broadcasts.',
    video: 'Edit gaming and film content: cuts, motion graphics, effects and color.',
    staff: 'Administrative office work alongside college.',
};
const BEST = ['repwise', 'stride', 'dungeon'];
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
const projectLink = (p) => { const f = linkOf(p); return out(f.href, `${esc(f.action || (f.type === 'repo' ? 'View on GitHub' : 'Visit the website'))}<span class="sr-only">, ${esc(p.name)}</span>`); };
const swatch = (t) => `<i class="lf-sw lf-t-${t}" aria-hidden="true"></i>`;
const stage = (id, label) => `<div class="lf-stage lf-stage--${id}" data-stage="${id}" role="img" aria-label="${esc(label)}"><canvas aria-hidden="true"></canvas></div>`;

export const SECTIONS = [['experience', 'Experience'], ['results', 'Results'], ['projects', 'Projects'], ['skills', 'Skills'], ['education', 'Education'], ['contact', 'Contact']];
export const restOfProjects = projects.filter((p) => p.id !== 'eskwela' && !BEST.includes(p.id));

const result = (id, label, title, text) => `<article class="lf-res lf-res--${id}"><div class="lf-res__text"><h3>${title}</h3><p>${text}</p></div>${stage(id, label)}</article>`;
const cred = (title, list) => `<div><h3>${title}</h3><ul>${list.map((x) => `<li><b>${esc(x.title)}</b><span>${esc(x.detail)}</span></li>`).join('')}</ul></div>`;

export function lofiHTML() {
    const eskwela = find('eskwela');
    return `
<header class="lf-top"><a class="lf-top__name" href="#lofi">${esc(person.name)}</a>
<nav aria-label="Sections">${SECTIONS.map(([id, t]) => `<a href="#${id}" data-id="${id}">${t}</a>`).join('')}</nav></header>

<section class="lf-hero" aria-labelledby="lf-name">
    <div class="lf-hero__text">
        <h1 class="lf-name" id="lf-name">${person.name.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')}</h1>
        <p class="lf-role">${esc(person.whatIDo)}</p>
        <p class="lf-where"><b>${esc(person.status)}</b><span>${esc(person.location)}</span></p>
        <div class="lf-actions">
            <a class="lf-btn lf-btn--main" href="${esc(contact.resume)}" data-resume-open aria-haspopup="dialog">Read résumé</a>
            <a class="lf-btn" href="mailto:${esc(contact.email)}">Email me</a>
        </div>
    </div>
    ${stage('career', `Model of jobs over time, one slab for each month. ${work.filter((w) => w.start).map((w) => `${w.role}, ${w.dates}`).join('. ')}.`)}
    <p class="lf-readout" data-readout>Each slab is one month of work. Jobs dated only by year start in January.</p>
</section>

<section class="lf-sec" id="experience" aria-labelledby="lf-h-exp">
    <h2 id="lf-h-exp">Experience</h2>
    <ol class="lf-jobs">${work.map((w) => `<li class="lf-job lf-t-${TONES[w.id]?.at(-1) ?? 'plain'}">
        <div><h3>${esc(w.role)}</h3><p class="lf-job__org">${esc(w.org)}${w.note ? `, ${esc(w.note.toLowerCase())}` : ''}</p></div>
        <p class="lf-job__done">${esc(DONE[w.id])}</p>
        <p class="lf-job__when">${esc(w.dates)}</p>
    </li>`).join('')}</ol>
</section>

<section class="lf-results" id="results" aria-labelledby="lf-h-res">
    <h2 class="sr-only" id="lf-h-res">Results</h2>
    ${result('report', `${reports.before.value} blocks, one for each day, beside one thin slice for ${reports.after.text}.`, `Monthly reports cut from ${keep(reports.before.text)} to ${keep(reports.after.text)}`, 'A whole team used to type them by hand. Now one person finishes. Each block is a day.')}
    ${result('suite', `A tower of ${tests.count} blocks, one for each automated test.`, `${esc(cap(tests.approx))} automated tests`, 'Every one passes before a release goes out. Each block is a test.')}
    ${result('audience', `${journey.event.attendees} blocks seated in curved rows in front of a stage.`, `${journey.event.attendees} people at a <span class="lf-nowrap">${esc(journey.event.name)}</span>`, `I was the ${esc(journey.event.role)}. Each block is a person.`)}
</section>

<section class="lf-sec" id="projects" aria-labelledby="lf-h-proj">
    <h2 id="lf-h-proj">Projects</h2>
    <article class="lf-lead">${stage('plate', `Screenshot of the ${eskwela.name} website.`)}
        <div><h3>${esc(eskwela.name)}</h3><p>${esc(firstLine(eskwela.desc))}</p>${projectLink(eskwela)}</div></article>
    <ul class="lf-best">${BEST.map(find).map((p) => `<li><h3>${esc(p.name)}</h3><p>${esc(firstLine(p.desc))}</p>${projectLink(p)}</li>`).join('')}</ul>
    <details class="lf-more"><summary>${PLUS}${restOfProjects.length} more projects</summary>
        <ul>${restOfProjects.map((p) => `<li><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>${linkOf(p) ? projectLink(p) : '<span class="lf-quiet">Confidential, no public link</span>'}</li>`).join('')}</ul></details>
</section>

<section class="lf-sec" id="skills" aria-labelledby="lf-h-skills">
    <h2 id="lf-h-skills">Skills</h2>
    <div class="lf-skills">
        <div class="lf-skills__model">${stage('tools', `Stacks of blocks, one block for each tool. ${skills.map((g) => `${g.name}: ${g.items.length}`).join('. ')}.`)}<p>Each block is a tool I work with.</p></div>
        <ul class="lf-groups">${skills.map((g) => `<li class="lf-t-${TONES[g.id]}" data-group="${g.id}"><details><summary>${swatch(TONES[g.id])}<span><b>${esc(g.name)}</b><span class="lf-groups__few">${esc(g.items.slice(0, SHOWN_TOOLS).join(', '))}</span></span>${PLUS}</summary>
            <div class="lf-groups__all"><p>${esc(g.items.join(', '))}</p><span class="lf-rate" role="img" aria-label="${g.stars} out of 5 stars">${Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 20 20" class="${i < g.stars ? 'on' : ''}"><path d="m10 1.8 2.5 5.3 5.8.7-4.3 4 1.1 5.8L10 14.8l-5.1 2.8L6 11.8l-4.3-4 5.8-.7Z"/></svg>`).join('')}</span></div></details></li>`).join('')}</ul>
    </div>
</section>

<section class="lf-sec" id="education" aria-labelledby="lf-h-edu">
    <h2 id="lf-h-edu">${esc(education[0].title)}</h2>
    <p class="lf-school">${esc(education[0].detail)}</p>
    <div class="lf-creds">${cred('Certifications', certifications)}${cred('Awards', awards.filter((a) => a.title !== journey.event.name))}</div>
</section>

<section class="lf-contact" id="contact" aria-labelledby="lf-h-con">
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
