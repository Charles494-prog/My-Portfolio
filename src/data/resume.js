import { person, reports, tests, journey, work, education, certifications, contact, projects } from './portfolio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bare = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const link = (url, label) => `<a href="${esc(url)}"${url.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"'}>${esc(label)}</a>`;
const pick = (list, key, value) => {
    const found = list.find((x) => x[key] === value);
    if (!found) throw new Error(`[resume] nothing with ${key} "${value}" in src/data/portfolio.js`);
    return found;
};
const when = (v) => (v == null ? 'Present' : v.length === 7 ? new Date(`${v}-01T00:00:00Z`).toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : v);
const span = (id) => { const w = pick(work, 'id', id); return `${when(w.start)} – ${when(w.end)}`; };
const role = (id) => pick(work, 'id', id).role;

const SITE = 'https://charlesandreigalvanportfolio.vercel.app';
const degree = education[0];
const project = (id, extra) => {
    const p = pick(projects, 'id', id);
    const file = (p.children || []).find((c) => c.href);
    return { title: p.name, link: file?.href, linkLabel: file && (file.type === 'repo' || file.source ? file.source || 'GitHub' : bare(file.href)), ...extra };
};

export const resume = {
    name: person.name,
    title: 'Information Technology Graduate',
    contact: [['', 'Marikina City, Philippines'], [`mailto:${contact.email}`, contact.email], [contact.linkedin, bare(contact.linkedin)], [contact.github, bare(contact.github)], [SITE, bare(SITE)]],
    sections: [
        { heading: 'Summary', text: `Information Technology graduate with more than five years of hands-on work in software development, networking, IT support, and live broadcasting. Built a records platform that cut a team’s monthly reporting from ${reports.before.text} to ${reports.after.text} for one person. Fluent in AI, with chatbots, search, and AI features built into working apps. Completed the Cisco Networking Academy CCNA courses and leads a volunteer technical team.` },
        { heading: 'Technical Skills', skills: [
            ['Languages', 'PHP, JavaScript, TypeScript, Python, Java, Kotlin, Rust, SQL, HTML5, CSS3, C, C++, VB.NET'],
            ['Frameworks', 'Laravel, React, Node.js, Express, Flask, Tauri, Electron, Capacitor, Jetpack Compose, Tailwind CSS, WordPress, Shopify, UI/UX design'],
            ['AI and Machine Learning', 'AI chatbots (NLP), search algorithms, machine learning, data analytics, statistics, Ollama (open-source models), Gemini API, AI-assisted development, Claude Code, Codex, ChatGPT'],
            ['Data and Testing', 'MySQL, MariaDB, SQLite, Excel VBA, Power BI, REST APIs, PHPUnit, Git, GitHub Actions (CI/CD)'],
            ['Networking and Security', 'TCP/IP, LAN design, router and switch configuration, firewall rules, wireless networks, virtual machines, cloud computing, SSH, cybersecurity'],
            ['IT Support', 'Windows administration, Linux (Ubuntu), BIOS configuration, user accounts, driver and crash troubleshooting, backups, drive encryption, PowerShell, Batch, Bash, remote support (RustDesk, AnyDesk)'],
            ['AV and Video', 'OBS Studio, live streaming, NDI, RTSP, RTMP, sound systems, LED walls, Adobe Premiere Pro, Filmora Pro'],
        ] },
        { heading: 'Experience', entries: [
            { title: role('intern'), org: 'Nephila Web Technology Inc.', date: span('intern'), points: [
                'Built interactive course pages for the EdTech department’s Moodle site using HTML, CSS, and JavaScript.',
                'Delivered front-end components on schedule in an agile team and contributed to layout and visual design.',
            ] },
            { title: `${role('developer')} (Volunteer)`, org: 'Nonprofit Organization, confidential internal systems', date: span('developer'), points: [
                'Build and maintain the internal software staff use every day to manage thousands of records: a Laravel web platform, a desktop and mobile app, and Excel VBA tools.',
                `Cut monthly reporting from ${reports.before.text} of work by a full team to ${reports.after.text} for one person by automating Word, PDF, and Excel reports.`,
                'Added real-time chat, and wrote a chatbot search algorithm that forgives typos and ranks answers in English or Filipino.',
                'Secured the platform with one-time password login, encrypted database columns, role-based access, and audit logs.',
                `Wrote ${tests.approx} PHPUnit tests and automated deployment, with a database backup before each update.`,
                'Ported a companion records app from PHP to Rust as a Windows desktop app and an Android app that share one core.',
            ] },
            { title: `${role('techhead')} (Volunteer)`, org: 'Nonprofit Organization', date: span('techhead'), groups: [
                ['Network and IT Support', [
                    'Designed and installed the office LAN, including structured cabling and wired and wireless coverage.',
                    'Configured routers, switches, and firewalls, including firewall rules and MAC address filtering.',
                    'Set up and maintain Windows and Linux workstations, user accounts, drive encryption, and data backups.',
                    'Troubleshoot hardware, software, and network problems on site and remotely.',
                ]],
                ['AV and Broadcast', [
                    'Lead the technical team for regular live events and online broadcasts, and train volunteers on the equipment.',
                    'Run live production in OBS Studio with networked cameras (NDI, RTSP, RTMP), overlays, recording, and streaming.',
                    'Operate sound systems and set up signal routing for cameras, LED walls, projectors, and multiple displays.',
                ]],
            ] },
            { title: role('video'), org: 'Gaming Creators and Film Projects', date: span('video'), points: [
                'Edit gaming and film content, including motion graphics, color grading, and thumbnails, to client specifications.',
            ] },
            { title: `${role('staff')} (Part-Time)`, org: 'Nonprofit Organization', date: '2 years, during college' },
        ] },
        { heading: 'Projects', compact: true, entries: [
            project('eskwela', { org: 'Laravel 13', points: ['School management system with enrollment, grades, attendance, billing, and a parent portal.'] }),
            project('repwise', { org: 'JavaScript, Capacitor', date: '2026', points: ['Offline-first fitness, nutrition, and fasting app for Android and iPhone, covered by 217 automated tests.', 'Built an AI food scanner that identifies a meal and counts its calories from a single photo (Gemini API).'] }),
            project('dental', { org: 'Capstone, Laravel, MySQL', date: '2025', points: ['Deployed a clinic system through Hostinger, with patient records, appointments, restock alerts, and two-factor login.'] }),
            { title: pick(projects, 'id', 'thesis').name, org: 'Personal Thesis, Confidential', date: 'In progress', points: ['AI + Data Analytics and Research, with machine learning in development.'] },
            project('dungeon', { org: 'Open-Source Contributor, TypeScript, Node.js, Python', points: ['Wrote the missing enemy AI and pathfinding for an abandoned online game and made it playable offline.'] }),
            project('social', { org: 'Open-Source Contributor, Python, Flask', points: ['Extended the servers that keep two shut-down strategy games running, and built a launcher and mod support.'] }),
            { title: 'Battle Realms Clan Buff Mod', org: 'Python, x86 Assembly', date: '2026', points: ['Reverse-engineered a Windows game to raise hard-coded limits, and built tools that generate nine presets.'] },
            project('stride', { linkLabel: 'github.com/Charles494-prog/Stride-App', org: 'Kotlin, Jetpack Compose', date: '2026', points: ['Offline music player for Android that keeps playing with the screen off.'] }),
            project('soundboard', { linkLabel: 'github.com/Charles494-prog/SoundBoard', org: 'JavaScript, Electron', date: '2026', points: ['Free soundboard for Windows and Ubuntu with hotkeys for each sound.'] }),
            project('bluff', { org: 'Microsoft PowerPoint', date: '2024', points: ['Open-source study game for students, played like a TV game show.'] }),
            { title: 'Other Confidential Systems', points: ['Event RSVP, reservation, and attendance systems; loan management on a company’s local network; supply management; and a travel planning app (school thesis project).'] },
        ] },
        { heading: 'Education', compact: true, entries: [{ title: 'Bachelor of Science in Information Technology', org: degree.school, date: `${degree.from} – ${degree.to}` }] },
        { heading: 'Certifications', bullets: [
            'CCNA: Switching, Routing, and Wireless Essentials (SRWE), Cisco Networking Academy',
            'CCNA: Enterprise Networking, Security, and Automation (ENSA), Cisco Networking Academy',
            `${pick(certifications, 'title', 'CISDP').detail} (CISDP), East West International Educational Specialists`,
        ] },
        { heading: 'Leadership and Academic Awards', compact: true, entries: [
            { title: `${journey.event.role}, University TEDx-Style Event`, org: degree.school, points: [`Led speakers, logistics, AV setup, and program flow for an event with ${journey.event.attendees} attendees.`] },
            { title: 'Competitor, Cisco NetRiders', org: 'Cisco international competition with students across Southeast Asia' },
            { title: 'Academic Honors', org: 'Dean’s Lister, multiple times (college); High Honors (high school); Top 5 graduate (elementary)' },
        ] },
    ],
};

const allEntries = resume.sections.flatMap((s) => s.entries || []);
export const resumeLinks = [...resume.contact.map(([href]) => href), ...allEntries.map((e) => e.link)].filter(Boolean);

export function resumeHTML(level = 1) {
    const h = (n, text, cls) => `<h${level + n} class="${cls}">${text}</h${level + n}>`;
    const bullets = (list) => (list?.length ? `<ul>${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '');
    const small = (e) => `<div class="rz-entry rz-keep"><div class="rz-row">${h(2, `${esc(e.title)}${e.org || e.link ? `<span class="rz-side">${[e.org && esc(e.org), e.link && link(e.link, e.linkLabel)].filter(Boolean).map((t) => ` | ${t}`).join('')}</span>` : ''}`, 'rz-role')}${e.date ? `<span class="rz-date">${esc(e.date)}</span>` : ''}</div>${bullets(e.points)}</div>`;
    const entry = (e) => `<div class="rz-entry${e.groups ? '' : ' rz-keep'}"><div class="rz-row">${h(2, esc(e.title), 'rz-role')}${e.date ? `<span class="rz-date">${esc(e.date)}</span>` : ''}</div>${e.org || e.link ? `<p class="rz-org">${[e.org && esc(e.org), e.link && link(e.link, e.linkLabel)].filter(Boolean).join(' | ')}</p>` : ''}${bullets(e.points)}${(e.groups || []).map(([name, list]) => `<div class="rz-keep"><p class="rz-sub">${esc(name)}</p>${bullets(list)}</div>`).join('')}</div>`;
    const body = (s) => (s.text ? `<p>${esc(s.text)}</p>` : '') + (s.skills || []).map(([k, v]) => `<p class="rz-skill"><b>${esc(k)}:</b> ${esc(v)}</p>`).join('') + (s.entries || []).map(s.compact ? small : entry).join('') + bullets(s.bullets);
    return `<header class="rz-head">${h(0, esc(resume.name), 'rz-name')}
<p class="rz-title">${esc(resume.title)}</p>
<p class="rz-contact">${resume.contact.map(([href, label]) => `<span>${href ? link(href, label) : esc(label)}</span>`).reduce((t, x, i) => t + (i === 3 ? '<br>' : i ? ' | ' : '') + x, '')}</p></header>
${resume.sections.map((s) => `<section class="rz-section${['Experience', 'Projects'].includes(s.heading) ? '' : ' rz-keep'}">${h(1, esc(s.heading), 'rz-h')}${body(s)}</section>`).join('\n')}`;
}
