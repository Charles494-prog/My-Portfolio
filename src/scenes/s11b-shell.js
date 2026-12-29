import { person, work, skills, education, certifications, awards, contact, projects } from '../data/portfolio.js';
import { openResume } from '../shell/resume-viewer.js';

const FONT = {
    A: ['.###.', '#...#', '#####', '#...#', '#...#'],
    B: ['####.', '#...#', '####.', '#...#', '####.'],
    C: ['.####', '#....', '#....', '#....', '.####'],
    D: ['####.', '#...#', '#...#', '#...#', '####.'],
    I: ['#####', '..#..', '..#..', '..#..', '#####'],
    N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'],
    P: ['####.', '#...#', '####.', '#....', '#....'],
    R: ['####.', '#...#', '####.', '#..#.', '#...#'],
    S: ['.####', '#....', '.###.', '....#', '####.'],
    T: ['#####', '..#..', '..#..', '..#..', '..#..'],
    W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
};
const COLS = 36;
const FRAMES = [
    ['BSIT', `${education[0].title}, ${education[0].detail}`],
    ...certifications.map((c) => [c.title, c.detail]),
    ['AWARDS', awards.map((a) => a.title).join(', ')],
].map(([word, caption]) => ({
    caption,
    rows: [0, 1, 2, 3, 4].map((y) => [...word].map((ch) => FONT[ch][y]).join('.').padEnd(COLS, '.').replace(/\./g, ' ').replace(/#/g, '█')),
}));
export const FRAME_COUNT = FRAMES.length;
const EDGE = ['▓', '▒', '░'];

export function createArt(root) {
    const pre = root.querySelector('.s11b-art__word');
    const cap = root.querySelector('.s11b-art__cap');
    return (at) => {
        const i = Math.min(Math.floor(at), Number.MAX_SAFE_INTEGER);
        const next = FRAMES[i % FRAMES.length];
        const prev = i > 0 ? FRAMES[(i - 1) % FRAMES.length] : null;
        const cut = Math.round(Math.min(1, (at - i) / .45) * (COLS + EDGE.length)) - EDGE.length;
        pre.textContent = next.rows.map((row, y) => {
            let out = '';
            for (let x = 0; x < COLS; x++) {
                if (x < cut) out += row[x];
                else if (x < cut + EDGE.length) out += (x + y) % 2 ? EDGE[x - cut] : ' ';
                else out += prev ? prev.rows[y][x] : ' ';
            }
            return out;
        }).join('\n');
        cap.textContent = cut > COLS / 2 || !prev ? next.caption : prev.caption;
    };
}

const bare = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const anchor = (href, text) => {
    const a = el('a', '', text); a.href = href;
    if (!href.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
};
const line = (text) => el('p', 's11b-ln s11b-out', text);
const table = (heading, rows) => {
    const box = el('div', 's11b-out s11b-case');
    if (heading) box.append(el('h3', 's11b-sec', heading));
    const dl = el('dl');
    rows.forEach(([name, detail, href]) => {
        const row = el('div'), dd = el('dd', '', href ? null : detail);
        if (href) dd.append(anchor(href, detail));
        row.append(el('dt', '', name), dd); dl.append(row);
    });
    box.append(dl);
    return box;
};
const facts = (list) => list.map((x) => [x.title, x.detail]);

const COMMANDS = {
    help: ['Show this list', () => [table('Commands', Object.entries(COMMANDS).filter(([, c]) => c[0]).map(([name, c]) => [name, c[0]]))]],
    education: ['Where I studied', () => [table('Education', facts(education))]],
    certs: ['My certifications', () => [table('Certifications', facts(certifications))]],
    awards: ['Awards and leadership', () => [table('Awards and leadership', facts(awards))]],
    projects: ['What I have built', () => [table('Projects', projects.map((p) => {
        const href = p.children.find((c) => c.href)?.href;
        return [p.name, href ? bare(href) : p.confidential ? 'Confidential' : 'Part 10 has the details', href];
    }))]],
    skills: ['My tools', () => [table('Skills', skills.map((s) => [s.name, s.items.join(', ')]))]],
    work: ['Where I have worked', () => [table('Work', work.map((w) => [w.role + (w.note ? ` (${w.note})` : ''), `${w.org}, ${w.dates}`]))]],
    contact: ['How to reach me', () => [table('Contact', [['Email', contact.email, `mailto:${contact.email}`], ['LinkedIn', bare(contact.linkedin), contact.linkedin], ['GitHub', bare(contact.github), contact.github]])]],
    resume: ['Open my résumé', () => { openResume(); return [line('Opening my résumé.')]; }],
    whoami: ['Who I am', () => [line(`${person.name}. ${person.whatIDo}`)]],
    clear: ['Clear the screen', () => null],
    sudo: ['', () => [line('Nice try. You already saw the password.')]],
};
const ALIAS = { '?': 'help', ls: 'help', certifications: 'certs', cert: 'certs', achievements: 'awards', award: 'awards', trophies: 'awards', project: 'projects', skill: 'skills', tools: 'skills', experience: 'work', jobs: 'work', about: 'whoami', email: 'contact', cv: 'resume', 'résumé': 'resume', school: 'education', cls: 'clear' };
const KEYS = ['help', 'education', 'certs', 'awards', 'projects', 'skills', 'work', 'contact'];

export function createShell(term) {
    const body = term.querySelector('.s11b-term__body');
    const log = term.querySelector('.s11b-log');
    const form = term.querySelector('.s11b-prompt');
    const field = form.querySelector('input');
    const keys = el('div', 's11b-keys');
    keys.setAttribute('role', 'group');
    keys.setAttribute('aria-label', 'Terminal commands');
    keys.append(...KEYS.map((name) => { const b = el('button', '', name); b.type = 'button'; return b; }));
    form.after(keys);
    const history = [];
    let at = 0;

    const run = (raw) => {
        const text = raw.trim();
        const echo = el('p', 's11b-ln');
        echo.append(el('span', 's11b-ps', '[charles@arch ~]$'), ` ${text}`);
        if (text) { history.push(text); at = history.length; }
        const word = text.toLowerCase().split(/\s+/)[0];
        const name = Object.hasOwn(ALIAS, word) ? ALIAS[word] : word;
        const out = !text ? [] : Object.hasOwn(COMMANDS, name) ? COMMANDS[name][1]() : [line(`${word}: command not found. Type help to see what works.`)];
        term.classList.add('is-used');
        if (!out) { log.replaceChildren(); body.classList.add('is-clear'); body.scrollTop = 0; return; }
        log.append(echo, ...out);
        body.scrollTop = body.scrollHeight;
        const over = body.getBoundingClientRect().top + 8 - echo.getBoundingClientRect().top;
        if (over > 0) body.scrollTop -= over;
    };
    const onSubmit = (e) => { e.preventDefault(); const v = field.value; field.value = ''; run(v); };
    const onKey = (e) => {
        if (e.key === 'Escape') { field.blur(); return; }
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        e.preventDefault();
        at = Math.max(0, Math.min(history.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
        field.value = history[at] ?? '';
    };
    const onKeys = (e) => { const b = e.target.closest('button'); if (b) run(b.textContent); };
    const onBody = (e) => { if (!field.disabled && !e.target.closest('a, input') && !String(getSelection())) field.focus({ preventScroll: true }); };
    form.addEventListener('submit', onSubmit);
    field.addEventListener('keydown', onKey);
    keys.addEventListener('click', onKeys);
    body.addEventListener('click', onBody);

    return {
        field,
        enable(on) {
            term.classList.toggle('is-waiting', !on);
            field.disabled = !on;
            keys.querySelectorAll('button').forEach((b) => { b.disabled = !on; });
            if (!on) field.blur();
        },
        reset() { log.replaceChildren(); field.value = ''; term.classList.remove('is-used'); body.classList.remove('is-clear'); },
        dispose() {
            form.removeEventListener('submit', onSubmit);
            field.removeEventListener('keydown', onKey);
            keys.removeEventListener('click', onKeys);
            body.removeEventListener('click', onBody);
            keys.remove();
        },
    };
}
