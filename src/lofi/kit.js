const ring = (cx, cy, rx, ry = rx) => `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}`;
const BIG = '140 120', SMALL = '56 56';
const ART = {
    box: [BIG, 'M14 52L112 52L112 104L14 104ZM14 52L28 38L126 38L112 52M126 38L126 90L112 104M48 45L48 30C48 22 53 19 60 19L80 19C88 19 92 23 92 30L92 45M54 30C54 26 57 25 61 25L79 25C84 25 86 27 86 30L86 38M54 52L54 65L72 65L72 52M63 56L63 61M14 69L54 69M72 69L112 69M112 62L126 48M112 71L126 57M112 80L126 66M112 89L126 75M112 98L126 84'],
    software: [BIG, 'M12 10L128 10L128 82L12 82ZM19 17L121 17L121 75L19 75ZM60 82L56 101M80 82L84 101M42 101L98 101L105 108L35 108ZM52 34L39 46L52 58M88 34L101 46L88 58M76 30L64 62M100 75L121 54M107 75L121 61M114 75L121 68'],
    linux: [SMALL, `M28 5C19 5 18 13 18 19C18 26 12 31 12 40C12 48 19 51 28 51C37 51 44 48 44 40C44 31 38 26 38 19C38 13 37 5 28 5M21 24C16 32 17 46 28 46C39 46 40 32 35 24M21 24C23 20 26 20 28 22C30 20 33 20 35 24${ring(24.5, 14, 1)}${ring(31.5, 14, 1)}M25 17L31 17L28 21ZM14 31C9 35 8 40 9 43M42 31C47 35 48 40 47 43M20 51L15 54L25 54M36 51L41 54L31 54`],
    ai: [SMALL, 'M14 14L42 14L42 42L14 42ZM21 21L35 21L35 35L21 35ZM20 14L20 6M28 14L28 6M36 14L36 6M20 42L20 50M28 42L28 50M36 42L36 50M14 20L6 20M14 28L6 28M14 36L6 36M42 20L50 20M42 28L50 28M42 36L50 36'],
    data: [SMALL, `${ring(28, 12, 17, 6)}M11 12L11 44M45 12L45 44M11 44C13 52 43 52 45 44M11 23C13 31 43 31 45 23M11 34C13 42 43 42 45 34`],
    security: [SMALL, 'M28 5L46 11C46 30 43 42 28 51C13 42 10 30 10 11L28 5M19 28L26 35L38 20'],
    mobile: [SMALL, `M16 5L40 5L40 51L16 51ZM16 11L40 11M16 43L40 43${ring(28, 47, 1.4)}M22 27L27 32L35 21`],
    net: [SMALL, 'M20 6L36 6L36 18L20 18ZM5 38L21 38L21 50L5 50ZM35 38L51 38L51 50L35 50ZM28 18L28 28M13 38L13 28L43 28L43 38'],
    av: [SMALL, `M6 17L36 17L36 41L6 41ZM36 25L50 18L50 40L36 33${ring(14, 24, 3)}`],
};
const TURN = { box: -3, software: 2, linux: 3, ai: 5, security: -5, data: -5, net: 4, mobile: 6, av: -4 };

export const KIT = `<div class="lf-kit" aria-hidden="true"><svg width="0" height="0"><filter id="lf-chalk" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4" result="dust"/><feDisplacementMap in="SourceGraphic" in2="dust" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="rough"/><feColorMatrix in="dust" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 7 0 -2.7" result="grain"/><feComposite in="rough" in2="grain" operator="in"/></filter></svg>${Object.keys(ART).map((id) => `<svg class="lf-kit__art" data-k="${id}" viewBox="0 0 ${ART[id][0]}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path filter="url(#lf-chalk)" d="${ART[id][1]}"/></svg>`).join('')}</div>`;

const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - .5; };
const FRAMES = 4, RATE = 170;

function strokesOf(d) {
    const out = [];
    let at = [0, 0], from = at, curve = null;
    for (const [, c, rest] of d.matchAll(/([MLCAZ])([^MLCAZ]*)/g)) {
        const n = rest.trim().split(/[\s,]+/).filter(Boolean).map(Number), to = c === 'Z' ? from : n.slice(-2);
        if (c === 'M') { from = to; curve = null; }
        else if (c === 'L' || c === 'Z') { out.push({ line: [at, to] }); curve = null; }
        else if (curve) curve.d += `${c}${rest}`;
        else { curve = { d: `M${at.join(' ')}${c}${rest}` }; out.push(curve); }
        at = to;
    }
    return out;
}

function sketch(path, seed, size) {
    const next = random(seed * 7919 + 13), probe = path.cloneNode(), f = (v) => v.toFixed(2);
    const strokes = strokesOf(path.getAttribute('d')).map((s) => {
        if (s.line) return s;
        probe.setAttribute('d', s.d);
        const length = probe.getTotalLength(), n = Math.max(4, Math.round(length / 4));
        return { points: Array.from({ length: n + 1 }, (_, i) => { const p = probe.getPointAtLength(length * i / n); return [p.x, p.y]; }) };
    });
    const pass = (loose) => strokes.map(({ line, points }) => {
        if (line) {
            const [[ax, ay], [bx, by]] = line, long = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / long, uy = (by - ay) / long;
            const over = Math.min(1.6, long * .05) * size, bow = next() * Math.min(2.2, long * .035) * loose, j = () => next() * .9 * loose * size;
            return `M${f(ax - ux * over + j())} ${f(ay - uy * over + j())}Q${f((ax + bx) / 2 - uy * bow)} ${f((ay + by) / 2 + ux * bow)} ${f(bx + ux * over + j())} ${f(by + uy * over + j())}`;
        }
        const a = next() * 6, b = next() * 6, amp = .5 * loose * size;
        const p = points.map(([x, y], i) => [x + Math.sin(i * .45 + a) * amp, y + Math.cos(i * .38 + b) * amp]);
        let d = `M${f(p[0][0])} ${f(p[0][1])}`;
        for (let i = 1; i < p.length - 1; i += 1) d += `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + p[i + 1][0]) / 2)} ${f((p[i][1] + p[i + 1][1]) / 2)}`;
        return `${d}L${f(p.at(-1)[0])} ${f(p.at(-1)[1])}`;
    }).join('');
    return Array.from({ length: FRAMES }, () => pass(.7) + (size > 1 ? pass(1.5) : ''));
}

export function scrawl(kit, still) {
    const arts = [...kit.querySelectorAll('.lf-kit__art')].map((svg, s) => {
        const next = random(s * 31 + 5), node = svg.querySelector('path');
        return { svg, node, tilt: Array.from({ length: FRAMES }, () => (TURN[svg.dataset.k] + next() * 1.4).toFixed(2)), frames: sketch(node, s + 1, svg.viewBox.baseVal.width > 100 ? 1.3 : .8) };
    });
    let at = 0, timer = 0;
    const show = () => arts.forEach((a, s) => {
        const f = (at + s) % FRAMES;
        a.node.setAttribute('d', a.frames[f]);
        a.svg.style.rotate = `${a.tilt[f]}deg`;
    });
    show();
    return (on) => {
        clearInterval(timer);
        if (on && !still) timer = setInterval(() => { at += 1; show(); }, RATE);
    };
}
