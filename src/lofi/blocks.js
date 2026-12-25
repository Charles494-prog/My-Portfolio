import { work, reports, tests, journey, skills } from '../data/portfolio.js';

export const TONES = {
    intern: ['software'], developer: ['software'], techhead: ['systems', 'broadcast'], video: ['broadcast'],
    software: 'software', mobile: 'software', data: 'software', net: 'systems', linux: 'systems', windows: 'systems', av: 'broadcast',
};

const monthOf = (v) => { const [y, m = '1'] = String(v).split('-'); return Number(y) * 12 + Number(m) - 1; };
const thisMonth = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };

function career({ compact }) {
    const now = thisMonth();
    const rows = work.filter((w) => w.start)
        .map((w) => ({ id: w.id, name: w.role, a: monthOf(w.start), b: w.end ? monthOf(w.end) : now, tones: TONES[w.id] }))
        .sort((p, q) => p.a - q.a || q.b - p.b);
    const first = Math.min(...rows.map((r) => r.a));
    const last = Math.max(...rows.map((r) => r.b)) + 1;
    const depth = 5, height = 3.2, size = compact ? 5.7 : 3.7, pitch = depth + size + 5.2;
    const items = [], labels = [], lines = [];
    rows.forEach((r, i) => {
        const z = i * pitch;
        for (let m = r.a; m <= r.b; m += 1) r.tones.forEach((tone, k) => {
            const h = height / r.tones.length;
            items.push({ x: m - first + .5, y: h * k + h / 2, z, w: .74, h: h - (r.tones.length > 1 ? .12 : 0), d: depth, tone, group: r.id, order: (m - first) / (last - first) * .7 + i * .06 });
        });
        const room = last - r.a > 60;
        labels.push({ text: r.name, x: room ? r.a - first : last - first, z: z + depth / 2 + size * .74 + .9, size, align: room ? 'left' : 'right', group: r.id });
    });
    const end = (rows.length - 1) * pitch + depth / 2 + size * 2.15;
    for (let m = first; m < last; m += 12) {
        lines.push({ x: m - first, z0: -depth / 2 - 1, z1: end });
        const y = Math.floor(m / 12);
        if ((y - Math.floor(first / 12)) % 2 === 0) labels.push({ text: String(y), x: m - first + .9, z: end, size: size * .9, align: 'left', soft: true });
    }
    return { items, labels, lines, box: [0, 0, -depth / 2 - 1, last - first, height, end + 1], az: compact ? -34 : -25, el: compact ? 50 : 45 };
}

function report() {
    const items = [], n = reports.before.value, cols = 6, s = .86;
    for (let i = 0; i < n; i += 1) items.push({ x: i % cols, y: s / 2, z: Math.floor(i / cols), w: s, h: s, d: s, tone: 'plain', group: 'before', order: i / n * .7 });
    const h = reports.after.max / 24;
    const x = cols + 1.4, z = Math.ceil(n / cols) - 1;
    items.push({ x, y: h * s / 2, z, w: s, h: h * s, d: s, tone: 'software', group: 'after', order: .9 });
    return { items, lines: [], labels: [
        { text: reports.before.text, x: -s / 2, z: z + 1.25, size: .8, align: 'left' },
        { text: reports.after.text, x: x - s / 2, z: z + 1.25, size: .8, align: 'left' },
    ], box: [-.5, 0, -.5, x + 3.2, s, z + 1.7], az: -30, el: 36 };
}

function suite() {
    const items = [], side = 5, layer = side * side, n = tests.count, s = .85;
    for (let i = 0; i < n; i += 1) {
        const l = Math.floor(i / layer), r = i % layer;
        items.push({ x: r % side, y: l + s / 2, z: Math.floor(r / side), w: s, h: s, d: s, tone: 'software', group: 'tests', order: l / (n / layer) * .8 + (r / layer) * .04 });
    }
    return { items, lines: [], labels: [], box: [-.5, 0, -.5, side - .5, n / layer, side - .5], az: -34, el: 28, high: 2.6 };
}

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
    return { items, lines: [], labels: [], box: [-far * .93, 0, -1.4, far * .93, rows.length * .3 + s, far + .2], az: -148, el: 34 };
}

function tools() {
    const items = [], w = 2.3, pitch = 3.5;
    const most = Math.max(...skills.map((g) => g.items.length));
    skills.forEach((g, i) => {
        g.items.forEach((_, k) => items.push({ x: i * pitch, y: k + .43, z: 0, w, h: .86, d: w, tone: TONES[g.id], group: g.id, order: i * .06 + k / most * .5 }));
    });
    return { items, labels: [], lines: [], box: [-w / 2, 0, -w / 2, (skills.length - 1) * pitch + w / 2, most, w / 2], az: -28, el: 24, high: 2.4 };
}

function plate() {
    const w = 16, d = 10, h = .7;
    return { items: [{ x: 0, y: h / 2, z: 0, w, h, d, tone: 'systems', group: 'plate', order: 0 }], labels: [], lines: [], picture: { src: '/img/eskwela-site.webp', w: w - .5, d: d - .5, y: h + .02 }, box: [-w / 2, 0, -d / 2, w / 2, h, d / 2], az: -24, el: 48 };
}

export const MODELS = { career, report, suite, audience, tools, plate };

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
