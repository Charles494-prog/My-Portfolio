import DATA from './portfolio.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const STARS_LABEL = (n) => `${n} out of 5 stars`;

const RENDER = {
    beliefList: (key) => DATA.belief[key].items.map((t) => `<li>${esc(t)}</li>`).join('\n                    '),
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
                <h3 class="s08-credits__role">${esc(w.role)}${w.note ? ` <span class="s08-credits__note">(${esc(w.note)})</span>` : ''}</h3>
                <p class="s08-credits__org">${esc(w.org)}</p>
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
                            ${MINI[g.mini]}
                            <span class="s11-skill__name">${esc(g.name)}</span>
                            <span class="s11-stars" data-stars="${g.stars}" role="img" aria-label="${STARS_LABEL(g.stars)}"></span>
                            <svg class="s11-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                        </button>
                        <ul class="s11-chips" id="s11-${g.id}"${i === 0 ? '' : ' hidden'}>
                            ${g.items.map((t) => `<li>${esc(t)}</li>`).join('')}
                        </ul>
                    </li>`).join('\n                    '),
    stack: () => DATA.skills.map((g) => `<dt>${esc(g.name)}</dt><dd>${esc(g.items.join(', '))}</dd>`).join('\n                        '),
    trophies: (key) => DATA[key].map((t) => `<div><dt>${esc(t.title)}</dt><dd>${esc(t.detail)}</dd></div>`).join('\n                            '),
};

const MINI = {
    code: '<span class="s11-mini s11-mini--code" aria-hidden="true"><i>&lt;/&gt;</i><b></b></span>',
    pipe: '<span class="s11-mini s11-mini--pipe" aria-hidden="true"><i></i><i></i><i></i><i></i></span>',
    data: '<span class="s11-mini s11-mini--data" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>',
    net: '<span class="s11-mini s11-mini--net" aria-hidden="true"><i></i><i></i><i></i><b></b></span>',
    ssh: '<span class="s11-mini s11-mini--ssh" aria-hidden="true"><i>$ ssh</i><b></b></span>',
    bsod: '<span class="s11-mini s11-mini--bsod" aria-hidden="true"><i>:(</i><b></b></span>',
    live: '<span class="s11-mini s11-mini--live" aria-hidden="true"><i>LIVE</i><b class="s11-tc">00:00:00</b></span>',
};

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
