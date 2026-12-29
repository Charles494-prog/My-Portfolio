import './s01-web.css';
import { person, education, certifications, projects } from '../data/portfolio.js';

const icon = (d) => `<svg viewBox="0 0 24 24">${d}</svg>`;
const ROWS = [
    ['me', person.name, 'Active now', `<img src="${person.photo}" alt="" width="160" height="160">`],
    ['news', 'The Hiring Times', 'Why should we hire you?', icon('<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12.5h7M7 16h4"/>')],
    ['files', 'Projects', `${projects[0].name}, ${projects[1].name} and more`, icon('<path d="M3 7h6l2 2h10v10H3z"/>')],
    ['tools', 'MyTools', 'Software, AI, networks, live video', icon('<path d="M4 9h16v10H4zM9 9V6h6v3M4 13h16"/>')],
    ['term', 'Trophy case', `BSIT, ${certifications.map((c) => c.title).join(', ')}`, icon('<path d="M6 8l4 4-4 4M12 17h6"/>')],
];
const FACTS = [
    ['<path d="M3 10l9-5 9 5-9 5zM7 12.5V17c3 2 7 2 10 0v-4.5"/>', person.degree, education[0].school],
    ['<path d="M12 21c4-5 6-8 6-11a6 6 0 0 0-12 0c0 3 2 6 6 11z"/><circle cx="12" cy="10" r="2"/>', person.location, ''],
    ['<path d="M4 8h16v11H4zM9 8V5h6v3"/>', person.status, ''],
];

export function webChat(win) {
    if (!win || win.classList.contains('is-web')) return;
    win.classList.add('is-web');
    win.insertAdjacentHTML('afterbegin', `<div class="s01-web__bar" aria-hidden="true"><span class="s01-web__lights"><i></i><i></i><i></i></span><span class="s01-web__url">${icon('<rect x="6" y="11" width="12" height="9" rx="1.5"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>')}ChatWithCharles.com</span></div>
<aside class="s01-web__side" aria-hidden="true"><b class="s01-web__title">Chats</b><span class="s01-web__find">${icon('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>')}Search</span>
${ROWS.map(([id, name, text, art], i) => `<span class="s01-web__row${i ? '' : ' is-on'}"><span class="s01-web__ico s01-web__ico--${id}">${art}</span><span class="s01-web__txt"><b>${name}</b><span>${text}</span></span></span>`).join('')}</aside>`);
    win.insertAdjacentHTML('beforeend', `<aside class="s01-web__info" aria-hidden="true"><img src="${person.photo}" alt="" width="160" height="160"><b>${person.name}</b><span class="s01-web__on">Active now</span>
<span class="s01-web__facts">${FACTS.map(([d, a, b]) => `<span>${icon(d)}<span>${a}${b ? `<small>${b}</small>` : ''}</span></span>`).join('')}</span></aside>`);
}
