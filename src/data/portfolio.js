import { PROJECTS, CONFIDENTIAL_NOTE } from '../scenes/projects.js';
import RESUME_FILE from './resume-file.js';

export const person = {
    name: 'Charles Andrei Galvan',
    first: 'Charles',
    photo: '/img/charles.jpg',
    degree: 'BS Information Technology',
    headline: 'BS Information Technology graduate. Software, networks and live broadcast.',
    whatIDo: "I’m a new BS Information Technology graduate who builds software, runs networks and keeps live broadcasts on air.",
    location: 'Metro Manila, Philippines',
    status: 'Open to entry-level roles',
    bio: 'I don’t believe machines will replace people. I believe they are the most reliable tools we have ever had. So I give them the repetitive work, the counting and checking and copying, and give people their time back for the work that really matters.',
};

export const belief = {
    machines: { title: 'Machines are great at', items: ['Repeating the same task perfectly', 'Counting thousands of records', 'Checking every rule, every time', 'Never getting tired'] },
    people: { title: 'People are great at', items: ["Judgment when rules don’t fit", 'Caring for the people we serve', 'Creativity and new ideas', 'Leading and teaching others'] },
};

export const hire = {
    question: 'Why Should We Hire You?',
    reply: 'I’m glad you asked...',
    answer: 'Every candidate says they work hard. I would rather show you the work, one receipt at a time, starting with a records office that used to lose a month to paperwork.',
    cta: 'Let me show you, with receipts.',
};

export const reports = {
    place: 'Nonprofit organization',
    label: 'Monthly report',
    before: { value: 30, unit: 'days', text: '30 days' },
    after: { min: 1, max: 2, unit: 'hours', text: '1–2 hours' },
    line: 'A whole team used to type every monthly report by hand: 30 days. I automated it, so one person now finishes in 1–2 hours.',
};

export const tests = {
    title: 'Things break. So I test them.',
    count: 500,
    passing: 500,
    approx: 'about 500',
    intro: { title: 'Fast is not enough. It also has to work.', text: 'This is the code and the installer of E‑Skwela, my school management system. Watch it check itself.' },
    line: 'I wrote about 500 automated tests, and every one passes before a release goes out.',
    fixes: [
        { at: 30, fail: 'report_total does not match source', fix: 'Recalculate totals from ledger' },
        { at: 50, fail: 'unexpected null in member record', fix: 'Guard optional member fields' },
        { at: 65, fail: 'timezone drift in attendance log', fix: 'Store times in Asia/Manila' },
        { at: 76, fail: 'duplicate receipt number', fix: 'Lock receipt sequence' },
        { at: 84, fail: 'grade rounding off by 0.01', fix: 'Round once, at the end' },
        { at: 90, fail: 'session expired mid-save', fix: 'Keep draft, re-auth quietly' },
        { at: 94, fail: 'QR scan read twice', fix: 'Debounce scanner input' },
        { at: 97, fail: 'PDF export cut off page 2', fix: 'Paginate long tables' },
    ],
};

export const journey = {
    title: '2020 to now',
    bridge: 'That is how I work today. This is the road that got me here.',
    milestones: [
        { when: '2020', from: 2020, to: 2020, lines: ['I joined a nonprofit’s', 'volunteer tech team.'], text: 'Joined a nonprofit organization’s volunteer tech team.' },
        { when: '2020 to 2024', from: 2020, to: 2024, lines: ['Network cabling, workstations,', 'the first live broadcasts,', 'training every new volunteer.'], text: 'Network cabling, workstations, the first live broadcasts, training every new volunteer.' },
        { when: '2024', from: 2024, to: 2024, lines: ['Promoted to Tech Lead.'], text: 'Promoted to Tech Lead.' },
        { when: 'Now', from: null, to: null, lines: ['…and we’re not done yet.'], text: '…and we’re not done yet.' },
    ],
    event: { kicker: 'One of my biggest projects', role: 'Lead Organizer', lines: ['Lead Organizer of a', 'TEDx-style event'], name: 'TEDx-style event', attendees: 400, foot: '400 attendees' },
};

export const work = [
    { id: 'intern', role: 'Web Content Developer Intern', note: '', org: 'Nephila Web Technology', start: '2025-12', end: '2026-04', dates: 'Dec 2025 to Apr 2026' },
    { id: 'developer', role: 'Software Developer', note: 'Volunteer', org: 'Nonprofit Organization', start: '2023', end: null, dates: '2023 to present' },
    { id: 'techhead', role: 'Head of Technical Department', note: 'Volunteer', org: 'Nonprofit Organization', start: '2020', end: null, dates: '2020 to present' },
    { id: 'video', role: 'Freelance Video Editor', note: '', org: 'Independent', start: '2019', end: null, dates: '2019 to present' },
    { id: 'staff', role: 'Administrative Staff', note: 'Part-Time', org: 'Nonprofit Organization', start: null, end: null, dates: '2 years, during college', years: 2 },
];

export const sdlc = {
    title: 'My SDLC is a loop, not a line.',
    loop: 'and the cycle starts again, a little wiser each time.',
    steps: [
        { verb: 'I listen', heading: 'Listen and gather requirements', outcome: 'Clear requirements and the real rules behind them.' },
        { verb: 'I plan', heading: 'Plan the route', outcome: 'A prioritized plan with small, deliverable steps.' },
        { verb: 'I design', heading: 'Design the data, screens and security', outcome: 'A data model, screen layouts and access rules.' },
        { verb: 'I build', heading: 'Build backend and frontend, with tests alongside', outcome: 'Working screens on a backend already protected by tests.' },
        { verb: 'I test', heading: 'Test everything, together', outcome: 'About 500 automated tests and a real-browser run: proof, not a feeling.' },
        { verb: 'I launch', heading: 'Deploy safely, then listen again', outcome: 'A live system, no data lost, and feedback that becomes the next requirements.' },
    ],
};

const AS_OF = 2026;
export const experience = (g) => { const n = Math.max(1, AS_OF - g.since); return `${n} year${n > 1 ? 's' : ''}`; };

export const skills = [
    { id: 'software', name: 'Software', since: 2023, where: 'Volunteer software developer', mini: 'code', items: ['PHP', 'JavaScript', 'TypeScript', 'Python', 'Rust', 'Java', 'SQL', 'Laravel', 'React', 'Node.js', 'Tauri', 'Tailwind CSS', 'WordPress', 'Shopify', 'UI/UX design', 'Batch', 'PowerShell'] },
    { id: 'mobile', name: 'Mobile, testing & DevOps', since: 2026, where: 'Repwise and Stride', mini: 'pipe', items: ['Capacitor 8', 'Android (Gradle, signed APK)', 'iOS builds', 'Offline-first apps', 'Local notifications', 'Leaflet / OpenStreetMap', 'GPS tracking', 'GitHub Actions CI/CD', 'Vercel', 'Node.js test runner', 'Chrome DevTools Protocol', 'End-to-end UI testing', 'CSS theming (custom properties)', 'WCAG AA accessibility'] },
    { id: 'data', name: 'Data', since: 2023, where: 'Records and reports for a nonprofit', mini: 'data', items: ['MySQL / MariaDB', 'SQLite', 'Database design', 'Excel VBA', 'Power BI', 'Dashboards (Chart.js)', 'Data visualization'] },
    { id: 'net', name: 'Networking', since: 2020, where: 'Volunteer technical team', mini: 'net', items: ['LAN design', 'Routers & switches', 'Firewalls', 'SSH', 'Cybersecurity', 'Cloud computing'] },
    { id: 'linux', name: 'Linux & virtual machines', since: 2020, where: 'Volunteer technical team', mini: 'ssh', items: ['Ubuntu', 'Kali Linux', 'Arch Linux', 'Linux admin', 'Virtual machines', 'Cloud labs', 'SSH'] },
    { id: 'windows', name: 'Windows troubleshooting', since: 2020, where: 'Volunteer technical team', mini: 'bsod', items: ['WhoCrashed (BSOD analysis)', 'DDU (driver cleanup)', 'System Restore', 'Driver troubleshooting', 'Windows admin', 'RustDesk (remote desktop)'] },
    { id: 'av', name: 'AV & video', since: 2019, where: 'Freelance video editing, live broadcasts', mini: 'live', items: ['OBS Studio', 'Live streaming', 'NDI / RTMP', 'Sound systems', 'Premiere Pro'] },
];

export const education = [{ title: 'BS Information Technology', detail: 'FEU Roosevelt Marikina, 2022 to 2026', school: 'FEU Roosevelt Marikina', from: 2022, to: 2026 }];
export const certifications = [
    { title: 'CCNA', detail: 'Cisco: SRWE and ENSA' },
    { title: 'CISDSP', detail: 'Certified Information Data Security Practitioner' },
];
export const awards = [
    { title: 'Best in Cinematography', detail: '“Para Pasada” documentary' },
    { title: 'TEDx-style event', detail: 'Lead Organizer, 400 attendees' },
    { title: 'Cisco NetRiders', detail: 'International competitor' },
];

export const contact = {
    message: 'I’m ready to start right away. Let’s talk about how I can help your team.',
    email: 'formalcharlesandreigalvan@gmail.com',
    linkedin: 'https://www.linkedin.com/in/charles-andrei',
    github: 'https://github.com/Charles494-prog',
    facebook: 'https://www.facebook.com/charles.andrei.galvan.2024',
    phoneDisplay: '+63 927 617 9017',
    phoneE164: '+639276179017',
    whatsapp: 'https://wa.me/639276179017',
    viber: 'viber://chat?number=%2B639276179017',
    resume: '/resume.pdf',
    resumeName: 'Charles-Andrei-Galvan-resume.pdf',
    resumeMeta: `PDF · ${RESUME_FILE.size}`,
};

export const chapters = [
    { id: 'hello', name: 'Hello', scenes: ['s01-chat', 's02-profile'] },
    { id: 'belief', name: 'What I believe', scenes: ['s03-belief'] },
    { id: 'receipts', name: 'Why hire me', scenes: ['s04-hire', 's05-reports', 's06-tests'] },
    { id: 'path', name: 'My path', scenes: ['s07-journey', 's08-credits'] },
    { id: 'method', name: 'How I work', scenes: ['s09-sdlc'] },
    { id: 'built', name: 'What I’ve built', scenes: ['s10-built', 's11-toolkit', 's11b-trophies'] },
    { id: 'talk', name: 'Let’s talk', scenes: ['s12-contact'] },
];

export const beats = {
    's01-chat': 'A chat to start',
    's02-profile': 'My profile',
    's03-belief': 'Machine vs human',
    's04-hire': 'The question',
    's05-reports': 'Receipt 1 of 2',
    's06-tests': 'Receipt 2 of 2',
    's07-journey': '2020 to now',
    's08-credits': 'Where I have worked',
    's09-sdlc': 'My SDLC',
    's10-built': 'Projects',
    's11-toolkit': 'Toolkit',
    's11b-trophies': 'Trophy case',
    's12-contact': 'New message',
};

export const projects = PROJECTS;
export const confidentialNote = CONFIDENTIAL_NOTE;

const flat = (nodes) => nodes.flatMap((n) => [n, ...(n.children ? flat(n.children) : [])]);
export const projectStats = (() => {
    const top = PROJECTS;
    const isPublic = (p) => !p.confidential;
    return {
        total: top.length,
        public: top.filter(isPublic).length,
        confidential: top.filter((p) => p.confidential).length,
        liveLinks: top.filter((p) => flat(p.children || []).some((c) => c.href && c.type !== 'repo')).length,
        repos: top.filter((p) => flat(p.children || []).some((c) => c.type === 'repo')).length,
    };
})();

export const skillStats = {
    groups: skills.length,
    tools: skills.reduce((n, g) => n + g.items.length, 0),
};

export const DATA = { person, belief, hire, reports, tests, journey, work, sdlc, skills, education, certifications, awards, contact, chapters, beats, projects, projectStats, skillStats, confidentialNote };
export default DATA;
