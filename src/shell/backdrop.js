import './backdrop.css';

const PAGES = {
    cover: { tone: 'deep', word: '' },
    's01-chat': { tone: 'deep', word: 'Hello.' },
    's02-profile': { tone: 'plain', word: '' },
    's03-belief': { tone: 'plain', word: 'People.' },
    's04-hire': { tone: 'deep', word: '' },
    's05-reports': { tone: 'deep', word: 'Proof.' },
    's06-tests': { tone: 'plain', word: '' },
    's07-journey': { tone: 'plain', word: '' },
    's08-credits': { tone: 'plain', word: 'Work.' },
    's09-sdlc': { tone: 'plain', word: '' },
    's10-built': { tone: 'deep', word: '' },
    's11-toolkit': { tone: 'deep', word: '' },
    's11b-trophies': { tone: 'deep', word: '' },
    's12-contact': { tone: 'deep', word: '' },
};

export function createBackdrop(before) {
    const el = document.createElement('div');
    el.className = 'backdrop';
    el.setAttribute('aria-hidden', 'true');
    const page = document.createElement('i');
    page.className = 'backdrop__page';
    el.append(page);
    before.before(el);
    const phone = document.documentElement.dataset.device === 'mobile';
    let word = null;
    let shown = '';
    let tone = 'plain';
    const night = matchMedia('(prefers-color-scheme: dark)');
    const paint = () => {
        const mode = document.documentElement.dataset.theme;
        const dark = mode ? mode === 'dark' : night.matches;
        document.documentElement.dataset.page = dark ? tone : 'plain';
    };
    night.addEventListener('change', paint);
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return function show(id) {
        const next = PAGES[id] ?? PAGES.cover;
        tone = phone && id === 's04-hire' ? 'plain' : next.tone;
        paint();
        if (next.word === shown) return;
        shown = next.word;
        const old = word;
        if (old) {
            old.classList.remove('is-in');
            setTimeout(() => old.remove(), 700);
        }
        word = null;
        if (!shown) return;
        word = document.createElement('span');
        word.className = 'backdrop__word';
        word.textContent = shown;
        el.append(word);
        word.getBoundingClientRect();
        word.classList.add('is-in');
    };
}
