const el = (cls) => { const n = document.createElement('div'); n.className = cls; n.setAttribute('aria-hidden', 'true'); return n; };

export function slideNav(nav) {
    const links = [...nav.querySelectorAll('a')];
    const lit = el('lf-nav-lit');
    lit.append(...links.map((a) => { const s = document.createElement('span'); s.textContent = a.textContent; return s; }));
    nav.append(lit);
    let at = null, current = null;
    const move = (a) => {
        if (!a) { nav.classList.remove('is-lit'); at = null; return; }
        const left = a.offsetLeft, right = left + a.offsetWidth;
        const fresh = !nav.classList.contains('is-lit');
        lit.classList.toggle('is-still', fresh);
        lit.dataset.way = at && left < at.left ? 'back' : 'on';
        lit.style.setProperty('--from', `${left}px`);
        lit.style.setProperty('--to', `${nav.offsetWidth - right}px`);
        at = { left };
        if (fresh) lit.offsetWidth;
        lit.classList.remove('is-still');
        nav.classList.add('is-lit');
    };
    links.forEach((a) => {
        a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') move(a); });
        a.addEventListener('focus', () => { if (a.matches(':focus-visible')) move(a); });
        a.addEventListener('blur', () => move(current));
    });
    nav.addEventListener('pointerleave', () => move(current));
    new ResizeObserver(() => move(current)).observe(nav);
    return (a) => { current = a ?? null; if (!nav.matches(':hover')) move(current); };
}

export function glide(list, { items = ':scope > li', pad = 20, rise = 0 } = {}) {
    const rows = [...list.querySelectorAll(items)];
    const block = document.createElement('li');
    block.className = 'lf-glide';
    block.setAttribute('aria-hidden', 'true');
    list.classList.add('lf-glides');
    list.append(block);
    let on = null;
    const place = () => {
        if (!on) return;
        block.style.width = `${on.offsetWidth + pad * 2}px`;
        block.style.height = `${on.offsetHeight + rise * 2}px`;
        block.style.translate = `${on.offsetLeft - pad}px ${on.offsetTop - rise}px`;
    };
    const go = (row) => {
        if (row === on) return;
        on?.classList.remove('is-over');
        const fresh = !on;
        on = row;
        list.classList.toggle('is-hot', !!row);
        if (!row) return;
        row.classList.add('is-over');
        block.style.setProperty('--side', getComputedStyle(row).getPropertyValue('--t') || 'var(--ink)');
        if (fresh) { block.classList.add('is-still'); place(); block.offsetWidth; block.classList.remove('is-still'); } else place();
    };
    const sizes = new ResizeObserver(place);
    rows.forEach((row) => {
        sizes.observe(row);
        row.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') go(row); });
        row.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) go(row); });
    });
    list.addEventListener('pointerleave', () => go(null));
    list.addEventListener('focusout', (e) => { if (!list.contains(e.relatedTarget) && !list.matches(':hover')) go(null); });
    return go;
}
