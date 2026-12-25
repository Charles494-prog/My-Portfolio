import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import DATA from '../src/data/portfolio.js';
import FILE from '../src/data/resume-file.js';
import { resumeLinks } from '../src/data/resume.js';
import { fileSize, pdfLinks, sha, sourceHash } from './resume-document.mjs';
import { scanPrivateWords } from './private-words.mjs';

const raw = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const text = raw.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&middot;/g, '·').replace(/\s+/g, ' ');
const fails = [];
const must = (label, s) => { if (!text.includes(String(s))) fails.push(`${label}: "${s}"`); };

if (/\{\{[^}]*\}\}/.test(raw)) fails.push('unreplaced {{token}} in dist/index.html');
['whatIDo', 'headline', 'location', 'degree', 'status', 'bio'].forEach((k) => must(`person.${k}`, DATA.person[k]));
['machines', 'people'].forEach((k) => DATA.belief[k].items.forEach((t) => must(`belief.${k}`, t)));
must('hire.answer', DATA.hire.answer);
must('reports.before', DATA.reports.before.text); must('reports.after', DATA.reports.after.text); must('reports.line', DATA.reports.line);
must('tests.count', `of ${DATA.tests.count} passing`); must('tests.line', DATA.tests.line);
DATA.tests.fixes.forEach((f) => { must('tests.fail', f.fail); must('tests.fix', f.fix); });
DATA.journey.milestones.forEach((m) => must('journey', `${m.when}: ${m.text}`));
must('journey.event', DATA.journey.event.foot);
DATA.work.forEach((w) => { must('work.role', w.role); must('work.org', w.org); must('work.dates', w.dates); });
must('reports.place', DATA.reports.place); must('sdlc.title', DATA.sdlc.title); must('journey.title', DATA.journey.title);
DATA.sdlc.steps.forEach((s) => { must('sdlc.heading', s.heading); must('sdlc.outcome', s.outcome); });
DATA.skills.forEach((g) => { must('skills.name', g.name); g.items.forEach((t) => must(`skills.${g.id}`, t)); if (!raw.includes(`data-stars="${g.stars}" role="img" aria-label="${g.stars} out of 5 stars"`)) fails.push(`skills.stars ${g.id}`); });
[...DATA.education, ...DATA.certifications, ...DATA.awards].forEach((t) => { must('trophy.title', t.title); must('trophy.detail', t.detail); });
must('contact.message', DATA.contact.message);
must('contact.resumeMeta', DATA.contact.resumeMeta);
const mustRaw = (label, s) => { if (!raw.includes(s)) fails.push(`${label}: "${s}"`); };
mustRaw('contact.email', `mailto:${DATA.contact.email}`);
mustRaw('contact.resume', `href="${DATA.contact.resume}" download="${DATA.contact.resumeName}"`);
const facts = { email: /[\w.]+@gmail\.com/g, phone: /\+63[\d ]{10,}/g };
const known = new Set([DATA.contact.email, DATA.contact.phoneDisplay, DATA.contact.phoneE164]);
Object.entries(facts).forEach(([k, re]) => (raw.match(re) ?? []).forEach((v) => { if (!known.has(v.trim())) fails.push(`contact.${k}: page has "${v}"`); }));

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
console.log(`Hi-Fi markup and resume.pdf (${FILE.pages.length} pages, ${FILE.size}) match src/data`);
