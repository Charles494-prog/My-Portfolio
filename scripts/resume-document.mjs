import { createHash } from 'node:crypto';
import { person } from '../src/data/portfolio.js';
import { resumeHTML } from '../src/data/resume.js';

const CSS = `
@page { size: A4; margin: 9.5mm 13mm; }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Segoe UI", "Noto Sans", Calibri, Arial, sans-serif; font-stretch: 87.5%; font-size: 8.8pt; line-height: 1.27; color: #1d2026; }
h1, h2, h3, p { margin: 0; }
a { color: #0f6b5c; text-decoration: underline; text-underline-offset: 1.5pt; text-decoration-thickness: .5pt; }
.rz-name { font-size: 21pt; line-height: 1.2; letter-spacing: .02em; font-weight: 700; text-transform: uppercase; }
.rz-title { margin-top: 1pt; color: #0f6b5c; font-size: 10.5pt; font-weight: 600; }
.rz-contact { margin-top: 3pt; color: #444; font-size: 8.8pt; }
.rz-contact a { color: #444; text-decoration: none; }
.rz-contact span + span::before { content: "| "; }
.rz-h { margin: 6.5pt 0 2.5pt; padding-bottom: 1.5pt; border-bottom: 1.2pt solid #0f6b5c; color: #0f6b5c; font-size: 10.5pt; line-height: 1.25; letter-spacing: .08em; text-transform: uppercase; break-after: avoid; }
.rz-row { display: flex; justify-content: space-between; gap: 8pt; margin-top: 3.5pt; break-after: avoid; }
.rz-row h3 { font-size: inherit; font-weight: 600; }
.rz-date { flex: none; color: #555; font-weight: 500; }
.rz-muted { color: #555; font-weight: 500; }
.rz-sub { color: #0f6b5c; font-size: 8.6pt; font-weight: 600; margin-top: 2pt; break-after: avoid; }
.rz-skill { margin: 1pt 0; }
.rz-project .rz-row { margin-top: 2.6pt; }
ul { margin: 1.2pt 0 0; padding-left: 12pt; }
li { margin: .3pt 0; break-inside: avoid; }
.rz-keep { break-inside: avoid; }
`;

export const resumeDocument = () => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${person.name} – Resume</title><style>${CSS}</style></head>
<body>${resumeHTML()}</body></html>`;

export const sha = (data) => createHash('sha256').update(data).digest('hex');
export const sourceHash = () => sha(resumeDocument());
export const fileSize = (bytes) => `${Math.round(bytes / 1024)} KB`;

export function pdfLinks(buffer) {
    const text = buffer.toString('latin1');
    const objects = new Map([...text.matchAll(/(?:^|\n)(\d+) 0 obj\s([\s\S]*?)\nendobj/g)].map((m) => [m[1], m[2]]));
    const pages = [...objects.values()].filter((o) => /\/Type\s*\/Page\b/.test(o));
    return pages.map((page) => {
        const box = page.match(/\/MediaBox\s*\[([^\]]+)\]/)[1].trim().split(/\s+/).map(Number);
        const refs = [...(page.match(/\/Annots\s*\[([^\]]*)\]/)?.[1] || '').matchAll(/(\d+) 0 R/g)].map((m) => m[1]);
        const links = refs.map((r) => objects.get(r)).map((o) => {
            const href = o?.match(/\/URI\s*\(((?:\\.|[^\\)])*)\)/)?.[1].replace(/\\(.)/g, '$1');
            if (!href) return null;
            const [x1, y1, x2, y2] = o.match(/\/Rect\s*\[([^\]]+)\]/)[1].trim().split(/\s+/).map(Number);
            const pct = (v, of) => Number(((v / of) * 100).toFixed(2));
            return { href, x: pct(Math.min(x1, x2), box[2]), y: pct(box[3] - Math.max(y1, y2), box[3]), w: pct(Math.abs(x2 - x1), box[2]), h: pct(Math.abs(y2 - y1), box[3]) };
        }).filter(Boolean);
        return { links };
    });
}
