import './apple.css';

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const APPS = {
    me: ['Messages', ''],
    news: ['The Hiring Times', 'H'],
    notes: ['Notes', svg('<path d="M6 4h12v16H6zM9 9h6M9 13h6M9 17h3"/>')],
    term: ['Terminal', svg('<path d="M6 8l4 4-4 4M12 17h6"/>')],
    files: ['Browser', svg('<path d="M3 7h6l2 2h10v10H3z"/>')],
};
const icon = (id) => `<span class="fx-app fx-app--${id}" data-app="${id}">${APPS[id][1]}</span>`;

function add(host, cls, html) {
    const el = document.createElement('div');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = html;
    host.append(el);
    return el;
}

export function createDock(host, ids) {
    const el = add(host, 'fx-dock', ids.map(icon).join(''));
    return { el, app: (id) => el.querySelector(`[data-app="${id}"]`) };
}

export function createSwitcher(host, ids) {
    const el = add(host, 'fx-switch', `<div class="fx-switch__row"><i class="fx-switch__pick"></i>${ids.map(icon).join('')}</div><span class="fx-switch__name"></span>`);
    const pick = el.querySelector('.fx-switch__pick');
    const name = el.querySelector('.fx-switch__name');
    const STEP = 110;
    return {
        el,
        last: el.querySelector('.fx-app:last-of-type'),
        select(at) {
            const i = Math.round(at);
            pick.style.transform = `translateX(${at * STEP}px)`;
            const label = APPS[ids[i]][0];
            if (name.textContent !== label) name.textContent = label;
        },
    };
}
