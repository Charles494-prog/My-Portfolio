import { view, dot, fit } from './blocks.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function drawFlat(host, model, rect, w, h) {
    const v = view(model.az, model.el), f = fit(model.box, v, rect);
    const at = (p) => [f.ox + dot(p, v.r) * f.scale, f.oy - dot(p, v.u) * f.scale];
    const put = (list) => list.map((p) => at(p).map((n) => n.toFixed(1)).join(',')).join(' ');
    const out = model.lines.map((l) => { const [a, b] = [at([l.x, 0, l.z0]), at([l.x, 0, l.z1])]; return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="lf-flat__line"/>`; });
    model.labels.forEach((l) => {
        const o = at([l.x, 0, l.z]), k = f.scale;
        out.push(`<text class="lf-flat__text${l.soft ? ' is-soft' : ''}" transform="matrix(${v.r[0] * k} ${-v.u[0] * k} ${v.r[2] * k} ${-v.u[2] * k} ${o[0]} ${o[1]})" font-size="${l.size}" text-anchor="${l.align === 'right' ? 'end' : 'start'}">${esc(l.text)}</text>`);
    });
    [...model.items].sort((p, q) => dot([p.x, p.y, p.z], v.d) - dot([q.x, q.y, q.z], v.d)).forEach((b) => {
        const t = b.turn || 0, c = Math.cos(t), s = Math.sin(t);
        const P = (i, j, k) => { const x = i * b.w / 2, z = k * b.d / 2; return [b.x + x * c + z * s, b.y + j * b.h / 2, b.z - x * s + z * c]; };
        const side = (i, k) => dot(k ? [s * k, 0, c * k] : [c * i, 0, -s * i], v.d) > 0;
        const X = side(1, 0) ? 1 : -1, Z = side(0, 1) ? 1 : -1;
        out.push(`<g class="lf-t-${b.tone}"><polygon class="f1" points="${put([P(-1, -1, Z), P(1, -1, Z), P(1, 1, Z), P(-1, 1, Z)])}"/><polygon class="f2" points="${put([P(X, -1, -1), P(X, -1, 1), P(X, 1, 1), P(X, 1, -1)])}"/><polygon points="${put([P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1)])}"/></g>`);
    });
    if (model.picture) {
        const p = model.picture, k = f.scale, o = at([-p.w / 2, p.y, -p.d / 2]);
        out.push(`<image href="${p.src}" width="${p.w}" height="${p.d}" preserveAspectRatio="none" transform="matrix(${v.r[0] * k} ${-v.u[0] * k} ${v.r[2] * k} ${-v.u[2] * k} ${o[0]} ${o[1]})"/>`);
    }
    host.querySelector('.lf-flat')?.remove();
    host.insertAdjacentHTML('beforeend', `<svg class="lf-flat" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${out.join('')}</svg>`);
}
