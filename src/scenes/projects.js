// Shared project list (USER-FEEDBACK item 64). Single source for the Part 10 Drive (s10-built)
// and the Part 11 Files window (s11-toolkit). A node is a folder (has `children`) or a file.
// File types: txt (README), exe, sh, apk, xlsx, web (link), repo (GitHub link).
// `nested: true` = a real folder of several systems (opens like a folder in both windows).
// `confidential: true` = no link, no download; the polite note is shown instead.

export const CONFIDENTIAL_NOTE = "This project is confidential, so I can’t share the code or a live link. Thank you for understanding.";
export const NO_LINK_NOTE = 'Personal project, no public link';

const MASKED = 'Part of the name is hidden to keep the client confidential.';
const readme = (id) => ({ id: `${id}-readme`, name: 'README.txt', type: 'txt', readme: id });
const locked = (id, name, type = 'exe') => ({ id, name, type, confidential: true });
const host = (href) => href.replace(/^https?:\/\//, '').replace(/\/$/, '');

function project(p) {
    const files = [readme(p.id)];
    if (p.href) files.push({ id: `${p.id}-file`, name: p.file, type: p.fileType || 'exe', href: p.href, action: p.action, source: p.source, meta: p.action || `Opens ${host(p.href)}` });
    else if (p.confidential) files.push(locked(`${p.id}-file`, p.file, p.fileType));
    else files.push({ id: `${p.id}-file`, name: p.file, type: p.fileType || 'exe', meta: NO_LINK_NOTE, nolink: true });
    return { ...p, desc: p.credit ? `${p.desc} ${p.credit}` : p.desc, children: p.children ? [readme(p.id), ...p.children] : files };
}

export const PROJECTS = [
    project({ id: 'eskwela', name: 'E-Skwela E-School', file: 'ESkwela.exe', href: 'https://smartschoolinstallation.vercel.app',
        desc: 'Laravel 13 school management system, run hosted or on a school LAN. Enrollment, grades, attendance, billing and a parent portal.' }),
    project({ id: 'repwise', name: 'Repwise', file: 'Repwise.exe', href: 'https://repwisedownload.vercel.app/',
        desc: 'Offline-first fitness and nutrition app with an AI food scanner that counts calories from one photo.' }),
    project({ id: 'bluffshow', name: 'Celebrity Bluff Game Show', file: 'CelebrityBluff.exe', href: 'https://celebritybluffinstallation.vercel.app', noResume: true,
        desc: 'A TV-style game show for a live event: a big stage screen, a host controller, and phones as team buzzers. Runs on Windows and Linux without internet.' }),
    project({ id: 'ipon', name: 'Ipon', file: 'GitHub repository', fileType: 'repo', href: 'https://github.com/Charles494-prog/Ipon', noResume: true,
        desc: 'A financial advisor app for your pay, debts and investments. Made for the Philippines. Ask it anything: it plans your goals, tells you what to do next, compares a loan now with saving for later, and estimates Pag-IBIG MP2 growth, with studies behind its advice. Type “lunch 120” and it is recorded. Built in plain JavaScript. Saved numbers stay on the device; questions may go to Google’s AI.' }),
    project({ id: 'thesis', name: 'Traffic System Optimization', file: 'Thesis (in progress)', fileType: 'doc', confidential: true, noResume: true,
        desc: 'AI + Data Analytics and Research, with machine learning in development. My personal thesis, still in progress.',
        context: 'I will share more when it is finished.' }),
    project({ id: 'dental', name: 'Dental Clinic Management System', file: 'DentalClinic.exe', confidential: true,
        desc: 'Capstone: patient records, scheduling and inventory with restock alerts and 2FA. Deployed online through Hostinger.',
        context: 'Built for SmileSpace, who now hold all the rights to it.' }),
    project({ id: 'records', name: 'Records & Reporting Platform', confidential: true, nested: true,
        desc: 'In-house records and reporting systems for a nonprofit organization I volunteer for: web, desktop, mobile and spreadsheet. Its chatbot runs on a search algorithm I wrote: it weighs each word, forgives typos and ranks the best answer, in English or Filipino.',
        context: 'Built as a volunteer. The organization owns it.',
        children: [
            locked('records-web', 'Records Web', 'web'),
            locked('records-exe', 'Records Desktop.exe', 'exe'),
            locked('records-sh', 'Records Desktop.sh', 'sh'),
            locked('records-apk', 'Records Mobile.apk', 'apk'),
            locked('reports-web', 'Reports Web', 'web'),
            locked('reports-xlsx', 'Reports.xlsx', 'xlsx'),
        ] }),
    project({ id: 'events', name: 'Event systems', confidential: true, nested: true,
        desc: 'Systems for events: online RSVP, reservations and a venue attendance portal.',
        context: 'Proprietary: bought by a private company.',
        children: [
            locked('rsvp', 'Online RSVP System', 'web'),
            locked('reserve', 'Reservation System', 'web'),
            locked('venue', 'Venue Attendance Portal', 'web'),
        ] }),
    project({ id: 'loan', name: 'Loan Management System', file: 'LoanManagement.exe', confidential: true,
        desc: 'Loan records, schedules and payments in one system. Deployed on the company’s own local network.',
        context: 'Proprietary: now owned by an agricultural start-up in Libmanan, Bicol.' }),
    project({ id: 'supply', name: 'Supply Management System', file: 'SupplyManagement.exe', confidential: true,
        desc: 'Stock, suppliers and deliveries for a growing business.',
        context: 'Used by a business based in Quezon City.' }),
    project({ id: 'audit', name: 'Supply / Audit Tracker Mobile App', file: 'SupplyAuditTracker.apk', fileType: 'apk', confidential: true, noResume: true,
        desc: 'A mobile app for tracking supplies and audits.' }),
    project({ id: 'enrollment', name: 'L*S Monitoring', file: 'Monitoring.apk', fileType: 'apk', confidential: true, noResume: true,
        desc: `A requirement and enrollment management system: an offline Android app that replaced a spreadsheet. ${MASKED}` }),
    project({ id: 'office', name: 'L*PDMS', file: 'OfficeSystem.exe', confidential: true, noResume: true,
        desc: `An office automation system that keeps client records and automates legal forms and requirements. ${MASKED}` }),
    project({ id: 'organization', name: 'LT*VSS', confidential: true, nested: true, noResume: true,
        desc: `An organizational system for web, desktop and mobile that also automates the organization’s paperwork. ${MASKED}`,
        children: [
            locked('organization-web', 'Website', 'web'),
            locked('organization-exe', 'Desktop app.exe', 'exe'),
            locked('organization-apk', 'Mobile app.apk', 'apk'),
        ] }),
    project({ id: 'travel', name: 'Travel Mobile App', file: 'TravelApp.apk', fileType: 'apk', confidential: true,
        desc: 'A school thesis project: a mobile app for planning trips.' }),
    project({ id: 'social', name: 'Social Empires & Social Wars Revival', file: 'GitHub repository', fileType: 'repo',
        href: 'https://github.com/Charles494-prog/SocialEmpires-SocialWars-Modded-Fixed-Bugs-and-Optimized',
        desc: 'Revival of two shut-down social strategy games, modded, with bugs fixed and performance optimized.',
        credit: 'Original games by Social Point.' }),
    project({ id: 'dungeon', name: 'Dungeon Blitz Revival', file: 'GitHub repository', fileType: 'repo',
        href: 'https://github.com/Charles494-prog/DungeonBlitz-for-Old-People',
        desc: 'An abandoned Flash game made playable again, offline and single-player.',
        credit: 'Original game by Blue Mammoth Games.' }),
    project({ id: 'battlerealms', name: 'Battle Realms Clan Buff Mod', file: 'GitHub repository', fileType: 'repo', noResume: true,
        href: 'https://github.com/Charles494-prog/battle-realms-modded',
        desc: 'A mod for a classic strategy game: stronger clans, and built-in limits raised.',
        credit: 'Original game by Liquid Entertainment.' }),
    project({ id: 'soundboard', name: 'SoundBoard', file: 'GitHub repository', fileType: 'repo',
        href: 'https://github.com/Charles494-prog/SoundBoard',
        desc: 'A free soundboard for Windows and Ubuntu: add an MP3, get a button, play it with a click or a hotkey. No payment, no freemium.' }),
    project({ id: 'stride', name: 'Stride', file: 'GitHub repository', fileType: 'repo',
        href: 'https://github.com/Charles494-prog/Stride-App',
        desc: 'An Android music player that looks and works like Spotify but is completely offline, made for gym goers and cardio. Your own songs keep playing with the screen off.' }),
    project({ id: 'bluff', name: 'Celebrity Bluff PowerPoint Game', file: 'Celebrity Bluff', fileType: 'pptx',
        href: 'https://drive.google.com/drive/folders/1QUCfjQ6FZ_8ziCTF3bZgD3Q-8Ez4R9-k?usp=sharing', action: 'Get the game (Google Drive)', source: 'Google Drive',
        desc: 'An open-source study game for students, played like a TV game show. Works only on Windows with Microsoft PowerPoint.' }),
];

const index = new Map();
const walk = (nodes, parent) => nodes.forEach((n) => { index.set(n.id, { node: n, parent }); if (n.children) walk(n.children, n); });
walk(PROJECTS, null);

/** Node by id (folders and files). */
export const byId = (id) => index.get(id)?.node;
/** Folder chain from the top level down to `id` (excludes the root "Projects"). */
export function pathTo(id) {
    const out = [];
    for (let e = index.get(id); e; e = e.parent ? index.get(e.parent.id) : null) out.unshift(e.node);
    return out;
}
/** README / info for a node. A README describes its folder; a locked file describes itself within its folder. */
export function infoOf(id) {
    const n = byId(id);
    if (!n) return null;
    const folder = n.readme ? byId(n.readme) : index.get(id).parent || n;
    const launcher = folder.children?.find((c) => c.href);
    return {
        title: n.readme ? folder.name : n.name,
        desc: n.readme || n === folder ? folder.desc : `Part of ${folder.name}. ${folder.desc}`,
        locked: !!(folder.confidential || n.confidential),
        context: folder.context || '',
        launcher: launcher?.name || '',
        nolink: !!folder.children?.some((c) => c.nolink),
    };
}

const P = 'viewBox="0 0 24 24" aria-hidden="true"';
const FOLDER = `<svg class="pj-ico pj-ico--folder" ${P}><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2 2.2h8.4A1.5 1.5 0 0 1 21 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5Z"/></svg>`;
const DOC = (inner, cls) => `<svg class="pj-ico pj-ico--${cls}" ${P}><path d="M6 3h8l4 4v14H6Z"/><path d="M14 3v4h4"/>${inner}</svg>`;
const ICONS = {
    folder: FOLDER,
    txt: DOC('<path d="M9 12h6M9 15.5h6"/>', 'txt'),
    exe: `<svg class="pj-ico pj-ico--exe" ${P}><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 8.5h17M7 12.5l2.5 2-2.5 2M12 16.5h4"/></svg>`,
    sh: `<svg class="pj-ico pj-ico--sh" ${P}><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7 10l3 2.5L7 15M12.5 15.5H17"/></svg>`,
    apk: `<svg class="pj-ico pj-ico--apk" ${P}><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10.5 18.5h3"/></svg>`,
    xlsx: DOC('<path d="M9 11h6v6H9zM9 14h6M12 11v6"/>', 'xlsx'),
    doc: DOC('<path d="M9 17v-3M12 17v-6M15 17v-4"/>', 'doc'),
    pptx: DOC('<rect x="8.5" y="11" width="7" height="5" rx=".5"/>', 'pptx'),
    web: `<svg class="pj-ico pj-ico--web" ${P}><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/></svg>`,
    repo: `<svg class="pj-ico pj-ico--repo" ${P}><path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.4a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.5 2.6 5.5 2.9 5.5 2.9a4.3 4.3 0 0 0-.1 3.2A4.7 4.7 0 0 0 4 9.3c0 4.6 2.8 5.7 5.5 6a3 3 0 0 0-.8 2.3V21"/></svg>`,
};
export const LOCK = `<svg class="pj-lock" ${P}><rect x="6" y="11" width="12" height="9" rx="1.5"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/></svg>`;
/** Inline SVG icon for a node (folder or file type). */
export const iconOf = (n) => ICONS[n.children ? 'folder' : n.type] || ICONS.txt;
/** Short type label for file metadata lines. */
export const TYPE_LABEL = { txt: 'Text file', doc: 'Document', exe: 'Windows app', sh: 'Linux script', apk: 'Android app', xlsx: 'Spreadsheet', pptx: 'PowerPoint', web: 'Web app', repo: 'GitHub repository' };

/** Escape text for safe use inside HTML. */
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
