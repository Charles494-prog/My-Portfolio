import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import DATA, { experience } from '../src/data/portfolio.js';
import FILE from '../src/data/resume-file.js';
import { resumeLinks } from '../src/data/resume.js';
import { fileSize, pdfLinks, sha, sourceHash } from './resume-document.mjs';
import { scanPrivateWords } from './private-words.mjs';
import { lofiHTML } from '../src/lofi/content.js';
import { MODELS } from '../src/lofi/blocks.js';

const raw = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const text = raw.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&middot;/g, '·').replace(/\s+/g, ' ');
const fails = [];
const must = (label, s) => { if (!text.includes(String(s))) fails.push(`${label}: "${s}"`); };

if (/\{\{[^}]*\}\}/.test(raw)) fails.push('unreplaced {{token}} in dist/index.html');
['whatIDo', 'headline', 'location', 'degree', 'status', 'bio'].forEach((k) => must(`person.${k}`, DATA.person[k]));
['machines', 'people'].forEach((k) => must(`belief.${k}`, DATA.belief[k].quote));
must('hire.answer', DATA.hire.answer);
must('reports.before', DATA.reports.before.text); must('reports.after', DATA.reports.after.text); must('reports.line', DATA.reports.line);
must('tests.count', `of ${DATA.tests.count} passing`); must('tests.line', DATA.tests.line);
DATA.tests.fixes.forEach((f) => { must('tests.fail', f.fail); must('tests.fix', f.fix); });
DATA.journey.milestones.forEach((m) => must('journey', `${m.when}: ${m.text}`));
must('journey.event', DATA.journey.event.foot);
DATA.work.forEach((w) => { must('work.role', w.role); must('work.org', w.org); must('work.dates', w.dates); });
must('reports.place', DATA.reports.place); must('sdlc.title', DATA.sdlc.title); must('journey.title', DATA.journey.title);
DATA.sdlc.steps.forEach((s) => { must('sdlc.heading', s.heading); must('sdlc.outcome', s.outcome); });
DATA.skills.forEach((g) => { must('skills.name', g.name); g.items.forEach((t) => must(`skills.${g.id}`, t)); must(`skills.years ${g.id}`, `${experience(g)} of experience`); must(`skills.where ${g.id}`, g.where); });
[...DATA.education, ...DATA.badges, ...DATA.awards].forEach((t) => { must('trophy.title', t.title); must('trophy.detail', t.detail); });
DATA.badges.forEach((b) => { if (raw.split(`href="${b.url}"`).length < 2) fails.push(`Hi-Fi is missing the Credly link for ${b.title}`); });
must('contact.message', DATA.contact.message);
must('contact.resumeMeta', DATA.contact.resumeMeta);
const mustRaw = (label, s) => { if (!raw.includes(s)) fails.push(`${label}: "${s}"`); };
mustRaw('contact.email', `mailto:${DATA.contact.email}`);
mustRaw('contact.resume', `href="${DATA.contact.resume}" download="${DATA.contact.resumeName}"`);
const facts = { email: /[\w.]+@gmail\.com/g, phone: /\+63[\d ]{10,}/g };
const known = new Set([DATA.contact.email, DATA.contact.phoneDisplay, DATA.contact.phoneE164]);
Object.entries(facts).forEach(([k, re]) => (raw.match(re) ?? []).forEach((v) => { if (!known.has(v.trim())) fails.push(`contact.${k}: page has "${v}"`); }));

const lofi = lofiHTML();
const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const lofiText = plain(lofi);
const lofiMust = (label, s) => { if (!lofiText.includes(String(s))) fails.push(`Lo-Fi is missing ${label}: "${s}"`); };
const lofiNever = (label, s) => { if (lofiText.includes(String(s))) fails.push(`Lo-Fi must not show ${label}: "${s}"`); };
['name', 'whatIDo', 'status', 'location'].forEach((k) => lofiMust(`person.${k}`, DATA.person[k]));
DATA.work.forEach((w) => { lofiMust('work.role', w.role); lofiMust('work.org', w.org); lofiMust('work.dates', w.dates); });
[DATA.reports.before.text, DATA.reports.after.text, 'bout 500 automated tests'.replace('500', DATA.tests.count), `${DATA.journey.event.attendees} people`, DATA.journey.event.role].forEach((t) => lofiMust('a result', t));
DATA.projects.forEach((p) => { lofiMust('project', p.name); const f = p.children.find((c) => c.href); if (f && !lofi.includes(`href="${f.href}"`)) fails.push(`Lo-Fi is missing the link for ${p.name}`); });
DATA.projects.filter((p) => p.credit).forEach((p) => lofiMust('a credit', p.credit));
DATA.skills.forEach((g) => { lofiMust('skills.name', g.name); g.items.forEach((t) => lofiMust(`skills.${g.id}`, t)); if (!lofi.includes(`data-group="${g.id}"`) || !lofi.split(`data-group="${g.id}"`)[1].split('</details>')[0].includes(`${experience(g)} of experience`)) fails.push(`Lo-Fi has the wrong years for ${g.name}`); });
[...DATA.education, ...DATA.badges, ...DATA.awards.filter((a) => a.title !== DATA.journey.event.name)].forEach((t) => { lofiMust('credential', t.title); lofiMust('credential', t.detail); });
[`mailto:${DATA.contact.email}`, `tel:${DATA.contact.phoneE164}`, DATA.contact.linkedin, DATA.contact.github, DATA.contact.resume].forEach((h) => { if (!lofi.includes(`href="${h}"`)) fails.push(`Lo-Fi is missing the link ${h}`); });
lofiNever('the belief quote', DATA.person.bio); lofiNever('the interview answer', DATA.hire.answer); lofiNever('the interview question', DATA.hire.question);
['machines', 'people'].forEach((k) => lofiNever('the belief quotes', DATA.belief[k].quote));
lofiNever('the development steps', DATA.sdlc.title); DATA.sdlc.steps.forEach((s) => lofiNever('a development step', s.heading));
DATA.tests.fixes.forEach((f) => lofiNever('a test failure', f.fail)); DATA.chapters.forEach((c) => { if (lofiText.replace(DATA.contact.message, '').includes(c.name)) fails.push(`Lo-Fi must not show the chapter name "${c.name}"`); });
const closed = lofi.replace(/<details[\s\S]*?<\/details>/g, '');
const words = plain(closed.replace(/<[^>]+>/g, ' ')).trim().split(' ').length;
if (words > 620) fails.push(`Lo-Fi shows ${words} words before anything is opened; keep it to 620 or fewer`);
const blocks = (id, group) => MODELS[id]({ compact: false }).items.filter((b) => b.group === group).length;
const barOf = (g) => lofi.split(`data-group="${g.id}"`)[1].match(/data-tools="(\d+) tools"/)?.[1];
[['tests', (lofi.match(/<circle /g) ?? []).length, DATA.tests.count], ['attendees', blocks('audience', 'seats'), DATA.journey.event.attendees], ['tools', DATA.skills.reduce((n, g) => n + Number(barOf(g)), 0), DATA.skillStats.tools]]
    .forEach(([what, n, want]) => { if (n !== want) fails.push(`Lo-Fi draws ${n} marks for ${want} ${what}`); });


const { SHAPES } = await import('../src/lofi/name-shapes.js');
[...DATA.person.name.replace(/ /g, '')].forEach((c) => { if (!SHAPES[c]) fails.push(`Lo-Fi has no 3D letter "${c}". Run: python3 scripts/name-shapes.py`); });

const local = (path) => new URL(`..${path}`, import.meta.url);
const stale = (why) => fails.push(`resume: ${why}. Run: npm run resume`);
['/public/resume.pdf', '/dist/resume.pdf'].forEach((path) => {
    if (!existsSync(local(path))) { stale(`${path.slice(1)} is missing`); return; }
    const pdf = readFileSync(local(path));
    if (sha(pdf) !== FILE.sha256) stale(`${path.slice(1)} is not the file that was generated`);
    if (fileSize(pdf.length) !== FILE.size) stale(`the site says ${FILE.size} but ${path.slice(1)} is ${fileSize(pdf.length)}`);
    const found = new Set(pdfLinks(pdf).flatMap((p) => p.links).map((l) => l.href.replace(/\/$/, '')));
    resumeLinks.forEach((href) => { if (!found.has(href.replace(/\/$/, ''))) stale(`${path.slice(1)} has no link to ${href}`); });
});
if (sourceHash() !== FILE.source) stale('public/resume.pdf is older than the data it is made from');
FILE.pages.forEach((p) => { const f = local(`/public${p.src}`); if (!existsSync(f) || sha(readFileSync(f)) !== p.sha256) stale(`the page picture ${p.src} is missing or old`); });
must('contact.resumeMeta', DATA.contact.resumeMeta);
readdirSync(local('/src'), { recursive: true }).filter((f) => /\.(js|html|css)$/.test(f) && !f.endsWith('resume-file.js')).forEach((f) => {
    const typed = readFileSync(new URL(f.replace(/\\/g, '/'), local('/src/')), 'utf8').match(/PDF[^\n]{0,12}?\d+ KB|\b\d+ (?:projects|public|confidential)\b/);
    if (typed) fails.push(`src/${f} has a typed-in number "${typed[0]}"; use the data instead`);
});

scanPrivateWords(fileURLToPath(local('/')), ['dist', 'public', 'src', 'scripts', 'docs', 'legacy', 'tools', 'index.html', 'README.md', 'FEATURES.md', 'package.json'].filter((p) => existsSync(local(`/${p}`))))
    .forEach((hit) => fails.push(`private wording: ${hit}`));

if (fails.length) { console.error(`Site and data disagree (${fails.length}):\n- ${fails.join('\n- ')}`); process.exit(1); }
console.log(`Hi-Fi markup, Lo-Fi content and blocks, and resume.pdf (${FILE.pages.length} pages, ${FILE.size}) match src/data`);
