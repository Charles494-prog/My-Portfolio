import { journey } from '../data/portfolio.js';

export const TONES = {
    intern: ['software'], developer: ['software'], techhead: ['systems', 'broadcast'], video: ['broadcast'],
};

function audience() {
    const items = [], n = journey.event.attendees, s = .72;
    const arc = 2.3, r0 = 6, gap = 1.12, rows = [];
    let left = n;
    for (let k = 0; left > 0; k += 1) { const c = Math.min(left, Math.floor((r0 + k * gap) * arc / 1.02)); rows.push(c); left -= c; }
    rows.forEach((c, k) => {
        const r = r0 + k * gap, full = Math.floor(r * arc / 1.02), span = arc * (c / full);
        for (let i = 0; i < c; i += 1) {
            const t = (i + .5) / c * span - span / 2;
            items.push({ x: Math.sin(t) * r, y: k * .3 + s / 2, z: Math.cos(t) * r, w: s, h: s, d: s, turn: t, tone: 'plain', group: 'seats', order: k / rows.length * .7 + Math.abs(t) * .08 });
        }
    });
    const far = r0 + rows.length * gap;
    items.push({ x: 0, y: .3, z: .4, w: 7, h: .6, d: 3.2, tone: 'systems', group: 'stage', order: 0 });
    return { items, box: [-far * .93, 0, -1.4, far * .93, rows.length * .3 + s, far + .2], az: -148, el: 34 };
}

export const MODELS = { audience };

export function view(az, el) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180;
    return {
        r: [Math.cos(a), 0, -Math.sin(a)],
        u: [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)],
        d: [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)],
    };
}
export const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
export function fit(box, v, rect) {
    const xs = [], ys = [];
    for (let i = 0; i < 8; i += 1) { const p = [box[i & 1 ? 3 : 0], box[i & 2 ? 4 : 1], box[i & 4 ? 5 : 2]]; xs.push(dot(p, v.r)); ys.push(dot(p, v.u)); }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const scale = Math.min(rect.w / (x1 - x0), rect.h / (y1 - y0));
    const cx = rect.x + rect.w * (rect.ax ?? .5) + (.5 - (rect.ax ?? .5)) * (x1 - x0) * scale;
    const cy = rect.y + rect.h * (rect.ay ?? .5) + (.5 - (rect.ay ?? .5)) * (y1 - y0) * scale;
    return { scale, ox: cx - (x0 + x1) / 2 * scale, oy: cy + (y0 + y1) / 2 * scale };
}
