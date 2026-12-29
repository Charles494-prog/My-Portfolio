import DATA, { experience } from './portfolio.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const RENDER = {
    testLog: () => DATA.tests.fixes.map((f) => `<li class="s06-log__row" data-at="${f.at}">
                    <span class="s06-log__tag"><span class="s06-log__fail">FAIL</span><span class="s06-log__ok">FIXED</span></span>
                    <span class="s06-log__msg">${esc(f.fail)}</span>
                    <span class="s06-log__fix">${esc(f.fix)}</span>
                </li>`).join('\n                '),
    milestones: () => [
        ...DATA.journey.milestones.map((m) => `<li>${esc(m.when)}: ${esc(m.text)}</li>`),
        `<li>${esc(DATA.journey.event.kicker)}: ${esc(DATA.journey.event.role)} of a ${esc(DATA.journey.event.name)}, ${esc(DATA.journey.event.foot)}.</li>`,
    ].join('\n        '),
    credits: () => DATA.work.map((w) => {
        const t = (v) => v.length === 7 ? new Date(`${v}-01T00:00:00Z`).toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : v;
        const dates = w.start ? `<time datetime="${w.start}">${t(w.start)}</time> to ${w.end ? `<time datetime="${w.end}">${t(w.end)}</time>` : 'present'}` : esc(w.dates);
        return `<li class="s08-credits__entry">
                <h3 class="s08-credits__role">${esc(w.role)}</h3>
                <p class="s08-credits__org">${esc(w.org)}${w.note ? `<span class="s08-credits__note">${esc(w.note)}</span>` : ''}</p>
                <p class="s08-credits__dates">${dates}</p>
            </li>`;
    }).join('\n            '),
    sdlc: () => DATA.sdlc.steps.map((s, i) => {
        const n = String(i + 1).padStart(2, '0');
        return `<li class="s09-sdlc__stage">
            <span class="s09-sdlc__num" aria-hidden="true">${n}</span>
            <div class="s09-sdlc__body">
                <p class="s09-sdlc__kicker eyebrow">Step ${n} &middot; ${esc(s.verb)}</p>
                <h3 class="s09-sdlc__heading">${esc(s.heading)}</h3>
                <p class="s09-sdlc__outcome">${esc(s.outcome)}</p>
            </div>
        </li>`;
    }).join('\n        '),
    sdlcNodes: () => DATA.sdlc.steps.map((s, i) => `<button type="button" class="s09-sdlc__node" data-stage="${i}" aria-label="Show step ${String(i + 1).padStart(2, '0')}, ${esc(s.verb)}">${String(i + 1).padStart(2, '0')}</button>`).join('\n        '),
    skills: () => DATA.skills.map((g, i) => `<li class="s11-skill${i === 0 ? ' s11-skill--open' : ''}">
                        <button type="button" class="s11-skill__row" aria-expanded="${i === 0}" aria-controls="s11-${g.id}">
                            ${glyph(g.mini)}
                            <span class="s11-skill__name">${esc(g.name)}</span>
                            <span class="s11-years">${experience(g)}</span>
                            <svg class="s11-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                        </button>
                        <div class="s11-pane" id="s11-${g.id}"${i === 0 ? '' : ' hidden'}>
                            <div class="s11-pane__head" aria-hidden="true">${glyph(g.mini)}<span><b>${esc(g.name)}</b><span class="s11-pane__sub"><strong>${experience(g)} of experience</strong><span>${esc(g.where)}</span></span></span></div>
                            <ul class="s11-chips">
                                ${g.items.map((t) => `<li><i aria-hidden="true">${esc(mono(t))}</i><span>${esc(t).replace(/(Street|Cyber)(?=[A-Za-z])/g, '$1<wbr>')}</span></li>`).join('')}
                            </ul>
                        </div>
                    </li>`).join('\n                    '),
    stack: () => DATA.skills.map((g) => `<dt>${esc(g.name)}</dt><dd>${esc(g.items.join(', '))}</dd>`).join('\n                        '),
    trophies: (key) => DATA[key].map((t) => `<div><dt>${esc(t.title)}</dt><dd>${esc(t.detail)}${t.url ? ` <a class="s11b-verify" href="${esc(t.url)}" target="_blank" rel="noopener" aria-label="Verify ${esc(t.title)} on Credly, opens in a new tab">[Verify]</a>` : ''}</dd></div>`).join('\n                            '),
};

const GLYPHS = {
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.1 7.9-7.5 9.5-4.4-1.6-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12l2.3 2.3 4.2-4.6"/>',
    ai: '<path d="M7 7h10v10H7z"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
    code: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',
    pipe: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M10 12l1.6 1.6L14.5 10.5"/>',
    data: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
    net: '<circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M10.8 7.8l-4 7.8M13.2 7.8l4 7.8M8 18h8"/>',
    ssh: '<path d="M5 7l5 5-5 5M12.5 17H19"/>',
    bsod: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20h6M12 16.5V20M12 4.5v12M3 10.5h18"/>',
    live: '<rect x="3" y="6.5" width="12" height="11" rx="2.5"/><path d="M15 11l6-3.5v9L15 13"/>',
};
const glyph = (key) => `<span class="s11-mini" aria-hidden="true"><svg viewBox="0 0 24 24">${GLYPHS[key]}</svg></span>`;
const MONO = { 'AWS VPS': 'AWS', 'Home server lab (old laptop)': 'Lab', Subnetting: 'Sub', 'Webhooks (payments)': 'WH', 'WebSockets (live)': 'WS', DHCP: 'DH', 'Static IP internet': 'SI', 'IP addressing': 'IP', VLANs: 'VL', 'Network design': 'ND', 'PoE cameras': 'PoE', 'IoT setups': 'IoT', Fortinet: 'Fo', OWASP: 'OW', VPNs: 'VPN', 'Database cleaning': 'DC', 'Idempotency keys': 'Key', OAuth: 'OA', 'Data cleaning': 'Cl', JavaScript: 'JS', TypeScript: 'TS', PHP: 'PHP', SQL: 'SQL', SSH: 'SSH', Java: 'Jv', 'Node.js': 'No', PowerShell: 'PS', WordPress: 'WP', Shopify: 'Sh', Laravel: 'Lv', 'UI/UX design': 'UX', 'iOS builds': 'iOS', 'Android (Gradle, signed APK)': 'APK', 'Leaflet / OpenStreetMap': 'Map', 'GPS tracking': 'GPS', 'GitHub Actions CI/CD': 'CI', 'WCAG AA accessibility': 'AA', 'CSS theming (custom properties)': 'CSS', 'MySQL / MariaDB': 'My', SQLite: 'Lite', 'Dashboards (Chart.js)': 'Ch', 'LAN design': 'LAN', 'NDI / RTMP': 'NDI', 'WhoCrashed (BSOD analysis)': 'WC', 'DDU (driver cleanup)': 'DDU', 'OBS Studio': 'OBS', 'RustDesk (remote desktop)': 'RD', Cybersecurity: 'Cy' };
const mono = (t) => MONO[t] ?? (t.split(/[\s-]+/).length > 1 ? t.split(/[\s-]+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('').replace(/[^A-Z0-9]/g, '') : t.slice(0, 2));

const get = (path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), DATA);

export function fillTokens(html, where = 'html') {
    return html.replace(/\{\{\s*([\w.:-]+)\s*\}\}/g, (m, key) => {
        if (key.startsWith('render:')) {
            const [, name, arg] = key.split(':');
            if (!RENDER[name]) throw new Error(`[data] unknown renderer ${name} in ${where}`);
            return RENDER[name](arg);
        }
        const v = get(key);
        if (v == null || typeof v === 'object') throw new Error(`[data] unknown token ${key} in ${where}`);
        return esc(v);
    });
}
