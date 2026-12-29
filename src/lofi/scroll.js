import Lenis from 'lenis';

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
