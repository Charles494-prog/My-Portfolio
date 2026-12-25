import { person, reports, tests, journey, work, education, certifications, awards, contact, projects } from './portfolio.js';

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

export const resume = {
    title: 'IT Graduate | Software Development · Networking · IT Support · AV & Broadcast',
    location: 'Marikina City, Philippines',
    summary: `${person.degree} graduate with 5+ years of hands-on experience in software development, networking, IT support, cybersecurity, virtualization, and live AV/broadcast operations. Builds and maintains production systems in Laravel, Rust, and Tauri, including a platform with ${tests.approx} automated tests that cut reporting from ${reports.before.text} of work by a full team to ${reports.after.text} for one person. Open-source contributor to Flash game preservation projects, Cisco Networking Academy CCNA course graduate, and experienced technical team lead.`,
    skills: [
        ['Languages', 'PHP, JavaScript, TypeScript, Python, Rust, Java, Kotlin, SQL, HTML5, CSS3, C, C++, VB.NET, Batch'],
        ['Platforms', 'Windows desktop apps, Android and iOS mobile apps, and games (game servers, mods, reverse engineering)'],
        ['Frameworks & Tools', 'Laravel 12, React JS, Tauri 2, Electron, Capacitor, Jetpack Compose, Node.js, Express, Flask, Vite, Tailwind CSS, WordPress, Shopify, UI/UX design, REST APIs, Laravel Reverb, PHPUnit, Git, GitHub, GitHub Actions CI/CD'],
        ['Data', 'MySQL, MariaDB, SQLite, database design, Excel VBA/Macros & advanced formulas, Power BI, data visualization & dashboards (Chart.js)'],
        ['Networking', 'TCP/IP, LAN design, router & switch configuration, firewall configuration, wired & wireless networks, MAC filtering, network troubleshooting'],
        ['Cloud & Security', 'Virtual machines (VMs), cloud computing, cybersecurity, SSH remote administration'],
        ['IT Support & Systems', 'Windows administration & configuration, System Restore points, driver troubleshooting (DDU, WhoCrashed crash/BSOD analysis), Linux installation & use (Ubuntu), BIOS configuration, user & admin accounts, Windows debloating, drive encryption, backups, PowerShell, Batch, Bash, RustDesk & AnyDesk (remote desktop configuration)'],
        ['AV & Video', 'OBS Studio, live streaming, NDI, RTSP, RTMP, sound systems, LED walls, HDMI matrix, Adobe Premiere Pro, Filmora Pro, color grading'],
        ['AI Tools', 'Claude Code, Codex, ChatGPT; AI-assisted development and workflow automation'],
    ],
    experience: [
        { title: `${role('intern')} | Nephila Web Technology Inc.`, date: span('intern'), points: [
            'Built interactive course pages for the EdTech department’s Moodle LMS using HTML, CSS, and JavaScript.',
            'Delivered front-end components on schedule as part of an agile development team.',
            'Applied UI/UX best practices for e-learning and contributed layout and visual design decisions to improve learner engagement.',
        ] },
        { title: `${role('developer')} (Volunteer) | Nonprofit Organization`, aside: 'confidential internal systems', date: span('developer'), points: [
            'Build and maintain the organization’s internal software (Excel VBA, a Laravel web platform, and a desktop/mobile app), used daily to manage thousands of records with complex eligibility rules.',
            `Cut monthly reporting from ${reports.before.text} of work by a full team to ${reports.after.text} for one person with automated report builders and Word, PDF, and Excel generation.`,
            'Laravel 12 platform: MVC with service classes, MariaDB with migrations and transactional row locking, queues and scheduler, REST APIs, and real-time chat via Laravel Reverb (WebSockets).',
            'Made the platform available to every staff computer on the office network (LAN), so the whole team works in it at the same time.',
            'Built an in-app chatbot that answers staff questions in English or Filipino, such as record counts and lookups, by querying the live database.',
            'Security: OTP login, encrypted database columns, role-based access, rate limiting, CSRF protection, session timeout, and audit logging.',
            `Wrote ${tests.approx} PHPUnit feature tests; built a responsive front end with Vite, Tailwind CSS, and Chart.js dashboards.`,
            'Ported a companion PHP records app to Rust as a single-file Windows desktop app (WebView2, embedded HTTP server, SQLite) and an Android app with Tauri 2, sharing one Rust core with identical document output.',
            'Automated deployment with PowerShell launchers that install dependencies, pull updates from GitHub, and back up the database before migrations.',
        ] },
        { title: `${role('techhead')} (Volunteer) | Nonprofit Organization`, date: span('techhead'), groups: [
            ['Network & IT Support', [
                'Designed and installed the organization’s LAN: network topology, structured Ethernet cabling, and wired and wireless coverage.',
                'Configured routers, switches, and firewalls, including firewall rules, MAC address whitelisting/blocklisting, and other access-control settings.',
                'Set up and maintain workstations: BIOS configuration, Windows and Linux installation, application setup, and user/admin account management.',
                'Optimize and secure systems through Windows debloating, drive encryption, and Microsoft management tools.',
                'Provide hardware, software, and network troubleshooting, data backups, and remote support via RustDesk and AnyDesk.',
            ]],
            ['AV & Broadcast', [
                'Lead the technical team for regular live events and online broadcasts; train volunteers on equipment and OBS Studio.',
                'Run live production in OBS Studio: scenes, sources, overlays, transitions, virtual cameras, recording, streaming, and online conferencing.',
                'Integrate IP-based video (NDI, RTSP, RTMP) over the network for camera feeds, monitoring, and live streaming.',
                'Troubleshoot audio/video sync, dropped frames, encoding, and signal-routing issues in real time during live broadcasts.',
                'Operate sound systems and microphones; design HDMI, Ethernet, audio, and video signal chains for PCs, cameras, LED walls, projectors, and multi-display setups.',
            ]],
        ] },
        { title: `${role('staff')} (Part-Time) | Nonprofit Organization`, date: '2 Years (College)', points: ['Supporting administrative office work part-time for 2 years alongside college.'] },
        { title: `${role('video')} | Gaming Creators & Film Projects`, date: span('video'), points: [
            'Edit gaming and film content: cuts, transitions, motion graphics, effects, and thumbnails.',
            'Perform color correction and grading in Adobe Premiere Pro, Filmora Pro, and KineMaster to client specifications.',
        ] },
    ],
    projectNotes: {
        repwise: { tech: 'JavaScript, Capacitor, Android, iOS', date: '2026', more: 'One JavaScript codebase shipped to Android and iOS with Capacitor 8 and GitHub Actions releases; muscle-region workout picker, WHO/AHA-based health mode, WCAG AA theme engine, and 217 automated tests including a Chrome DevTools Protocol UI audit across 3 screen sizes.' },
        dental: { tech: 'Laravel, MySQL, Hostinger', date: '2025', more: 'Built and deployed full-stack, live on Hostinger, with role-based access control, full CRUD appointment scheduling, and automatic restock thresholds.' },
        travel: { tech: 'React JS, Java' },
        social: { role: 'Open-Source Contributor', tech: 'Python, Flask', more: 'Extended Flask-based preservation servers with JSON-patch game mods and built a Python launcher that starts each game’s server and opens the client.' },
        dungeon: { role: 'Open-Source Contributor', tech: 'TypeScript, Node.js, Python, Java', more: 'Made the MMO single-player by implementing missing enemy AI and pathfinding and fixing broken game logic on a local Node.js game server with a binary TCP protocol. Optimized rendering and UI; built a mod system, Python tools that patch the client’s ActionScript bytecode, a one-click launcher, and Discord integration.' },
        soundboard: { tech: 'JavaScript, Electron', date: '2026' },
        stride: { tech: 'Kotlin, Jetpack Compose, Media3', date: '2026' },
        bluff: { role: 'Open-Source Project', tech: 'Microsoft PowerPoint', date: '2024', more: 'Presenter-driven and interactive, with advanced animations, triggers, and branching logic.' },
    },
    otherProjects: [
        { name: 'Battle Realms Clan Buff Mod', role: 'Personal Project', tech: 'Python, x86 Assembly, AutoHotkey', date: '2026', desc: 'Built Python tools that generate 9 balanced gameplay presets from one INI file by patching only the target cells of the game’s data spreadsheet, with a CSV audit of all 10,127 changes and checksum-verified backups. Reverse-engineered the compiled Windows executable (no source code available) and added a new PE section with x86 hooks that lift hard-coded unit, yin/yang, and building caps and replace the cubic peasant-spawn curve with a logarithmic one.' },
    ],
    leadership: [
        { title: `${journey.event.role}, University TEDx-Style Event | ${degree.school}`, points: [`Led speakers, logistics, AV setup, and program flow for an event of ${journey.event.attendees} attendees, managing technical, creative, and operations teams.`] },
        { title: `Director & Cinematographer, “Para Pasada” Documentary | ${degree.school}`, points: [`Won ${awards[0].title} at the college-level film competition; led concept, scripting, shooting, and post-production.`] },
        { title: 'Competitor, Cisco NetRiders International Competition | Cisco' },
    ],
    certifications: [
        'CCNA: Switching, Routing & Wireless Essentials (SRWE) – Cisco Networking Academy',
        'CCNA: Enterprise Networking, Security & Automation (ENSA) – Cisco Networking Academy',
        `${pick(certifications, 'title', 'CISDSP').detail} (CISDSP) – EastWest`,
    ],
};

export const resumeProjects = [
    ...projects.filter((p) => !p.noResume).map((p) => {
        const file = (p.children || []).find((c) => c.href);
        const note = resume.projectNotes[p.id] || {};
        return { ...note, name: p.name, desc: note.more ? `${p.desc} ${note.more}` : p.desc, confidential: !!p.confidential, href: file?.href, linkLabel: file && (file.source || (file.type === 'repo' ? 'GitHub' : bare(file.href))) };
    }),
    ...resume.otherProjects,
];

Object.keys(resume.projectNotes).forEach((id) => pick(projects, 'id', id));

export const resumeLinks = [`mailto:${contact.email}`, contact.linkedin, contact.github, SITE, ...resumeProjects.filter((p) => p.href).map((p) => p.href)];

export function resumeHTML(level = 1) {
    const h = (n, text, cls = '') => `<h${level + n}${cls ? ` class="${cls}"` : ''}>${text}</h${level + n}>`;
    const bullets = (list) => (list ? `<ul>${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '');
    const row = (title, date) => `<div class="rz-row">${h(2, title)}${date ? `<span class="rz-date">${esc(date)}</span>` : ''}</div>`;
    const entry = (e) => `<div class="rz-entry${e.groups || (e.points || []).length > 4 ? '' : ' rz-keep'}">${row(`${esc(e.title)}${e.aside ? ` <span class="rz-muted">(${esc(e.aside)})</span>` : ''}`, e.date)}${bullets(e.points)}${(e.groups || []).map(([name, list]) => `<p class="rz-sub">${esc(name)}</p>${bullets(list)}`).join('')}</div>`;
    const project = (p) => `<div class="rz-entry rz-project rz-keep">${row([
        `${esc(p.name)}${p.href ? ` (${link(p.href, p.linkLabel)})` : ''}`,
        p.role && esc(p.role),
        p.tech && esc(p.tech),
    ].filter(Boolean).join(' | ') + (p.confidential ? ' <span class="rz-muted">(confidential)</span>' : ''), p.date)}<p>${esc(p.desc)}</p></div>`;
    const section = (name, body, cls = '') => `<section class="rz-section${cls}">${h(1, name, 'rz-h')}${body}</section>`;
    return `<header class="rz-head">${h(0, esc(person.name), 'rz-name')}
<p class="rz-title">${esc(resume.title)}</p>
<p class="rz-contact"><span>${esc(resume.location)}</span> <span>${link(`mailto:${contact.email}`, contact.email)}</span> <span>${link(contact.linkedin, bare(contact.linkedin))}</span> <span>${link(contact.github, bare(contact.github))}</span> <span>${link(SITE, bare(SITE))}</span></p></header>
${section('Summary', `<p>${esc(resume.summary)}</p>`)}
${section('Technical Skills', resume.skills.map(([k, v]) => `<p class="rz-skill"><b>${esc(k)}:</b> ${esc(v)}</p>`).join(''))}
${section('Experience', resume.experience.map(entry).join(''))}
${section('Projects', resumeProjects.map(project).join(''))}
${section('Leadership &amp; Awards', resume.leadership.map(entry).join(''), ' rz-keep')}
${section('Education', row(`Bachelor of Science in Information Technology | ${esc(degree.school)}`, `${degree.from} – ${degree.to}`), ' rz-keep')}
${section('Certifications', bullets(resume.certifications), ' rz-keep')}`;
}
