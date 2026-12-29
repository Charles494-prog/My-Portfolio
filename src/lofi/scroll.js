import Lenis from 'lenis';

const RISING = ['.lf-sec > h2', '.lf-job', '.lf-panel', '.lf-res h3', '.lf-res p', '.lf-shot', '.lf-lead h3', '.lf-lead p', '.lf-lead .lf-a', '.lf-best > li:not(.lf-glide)', '.lf-more', '.lf-groups > li', '.lf-school', '.lf-creds > *', '.lf-contact h2', '.lf-mail', '.lf-contact .lf-actions', '.lf-elsewhere'].join(',');

export function raiseOnScroll(root) {
    const page = document.documentElement;
    let waiting = [...root.querySelectorAll(RISING)].filter((n) => n.getBoundingClientRect().top > innerHeight);
    const show = (node, wait) => {
        node.style.setProperty('--wait', `${wait}ms`);
        node.classList.replace('lf-rise', 'lf-risen');
        node.addEventListener('transitionend', (t) => { if (t.target === node && t.propertyName === 'transform') node.classList.remove('lf-risen'); });
    };
    const check = () => {
        const atEnd = scrollY + innerHeight > page.scrollHeight - 80;
        let order = 0;
        waiting = waiting.filter((node) => {
            const { top, bottom } = node.getBoundingClientRect();
            if (bottom < 0) node.classList.remove('lf-rise');
            else if (atEnd || top < innerHeight * .96) show(node, Math.min(order++, 5) * 70);
            else return true;
            return false;
        });
        if (!waiting.length) removeEventListener('scroll', check);
    };
    waiting.forEach((n) => n.classList.add('lf-rise'));
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check, { passive: true });
    root.addEventListener('toggle', check, true);
    root.addEventListener('focusin', (e) => { const node = e.target.closest('.lf-rise'); if (node) show(node, 0); });
    check();
}

export function smoothWheel() {
    const lenis = new Lenis({ autoRaf: true, lerp: .09, wheelMultiplier: 1, anchors: { duration: 1.25, easing: (t) => 1 - (1 - t) ** 4 }, prevent: (n) => !!n.closest?.('.rv') });
    const page = document.documentElement;
    const step = { ArrowDown: () => 90, ArrowUp: () => -90, PageDown: () => innerHeight * .88, PageUp: () => innerHeight * -.88, ' ': (e) => innerHeight * (e.shiftKey ? -.88 : .88), Home: () => -Infinity, End: () => Infinity };
    addEventListener('keydown', (e) => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !step[e.key] || lenis.isStopped) return;
        if (e.target.closest?.('input, textarea, select, [contenteditable], dialog') || (e.key === ' ' && e.target.closest?.('button, summary'))) return;
        e.preventDefault();
        lenis.scrollTo(Math.max(0, Math.min(lenis.limit, lenis.targetScroll + step[e.key](e))));
    });
    let locked = false;
    new MutationObserver(() => {
        if (page.classList.contains('rv-locked') === locked) return;
        locked = !locked;
        if (locked) lenis.stop(); else lenis.start();
    }).observe(page, { attributeFilter: ['class'] });
    return lenis;
}
