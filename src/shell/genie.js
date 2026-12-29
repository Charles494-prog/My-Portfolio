const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => v * v * (3 - 2 * v);
const mix = (a, b, t) => a + (b - a) * t;

export function createGenie(host, { strips = 40 } = {}) {
    const wrap = document.createElement('div');
    wrap.className = 'genie';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.inert = true;
    Object.assign(wrap.style, { position: 'absolute', inset: '0', zIndex: '7', overflow: 'hidden', pointerEvents: 'none', display: 'none' });
    host.append(wrap);
    let rows = [];
    let from = null;
    let to = null;

    return {
        wrap,
        get ready() { return rows.length > 0; },
        build(node, rect, target) {
            wrap.replaceChildren();
            from = rect;
            to = target;
            const step = rect.height / strips;
            rows = Array.from({ length: strips }, (_, i) => {
                const row = document.createElement('div');
                Object.assign(row.style, { position: 'absolute', left: `${rect.left}px`, top: `${rect.top + i * step}px`, width: `${rect.width}px`, height: `${step + 1}px`, overflow: 'hidden', transformOrigin: '0 0', willChange: 'transform' });
                const copy = i === strips - 1 ? node : node.cloneNode(true);
                Object.assign(copy.style, { position: 'absolute', left: `${-rect.left}px`, top: `${-rect.top - i * step}px` });
                row.append(copy);
                wrap.append(row);
                return { row, y: i * step };
            });
        },
        clear() { wrap.replaceChildren(); rows = []; wrap.style.display = 'none'; },
        render(p) {
            if (!rows.length) return;
            wrap.style.display = p >= 1 ? 'none' : 'block';
            const bend = smooth(clamp(p / .45));
            const slide = clamp((p - .22) / .78) ** 1.7;
            const reach = to.y - from.top;
            const middle = from.left + from.width / 2;
            const step = from.height / strips;
            const edge = (at) => {
                const pull = bend * smooth(clamp(at / reach));
                const width = mix(from.width, to.width, pull);
                return { width, left: mix(middle, to.x, pull) - width / 2 - from.left };
            };
            rows.forEach(({ row, y }) => {
                const at = y + slide * reach;
                row.style.visibility = at >= reach ? 'hidden' : 'visible';
                if (at >= reach) return;
                const top = edge(at);
                const bottom = edge(at + step);
                const ratio = top.width / bottom.width;
                const lean = (ratio - 1) / step;
                const drop = at - y;
                row.style.transform = `matrix3d(${top.width / from.width},0,0,0,${(bottom.left * ratio - top.left) / step},${ratio + drop * lean},0,${lean},0,0,1,0,${top.left},${drop},0,1)`;
            });
        },
        dispose() { wrap.remove(); },
    };
}
