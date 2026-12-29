import { createHash } from 'node:crypto';
import { person } from '../src/data/portfolio.js';
import { resumeHTML } from '../src/data/resume.js';

const CSS = `
@page { size: A4; margin: 15mm 18mm 14mm; }
* { box-sizing: border-box; }
body { margin: 0; font-family: Caladea, Cambria, Georgia, serif; font-variant-ligatures: none; font-size: 10pt; line-height: 1.32; color: #000; }
h1, h2, h3, p { margin: 0; font-weight: 400; }
a { color: inherit; text-decoration: none; }
.rz-head { text-align: center; }
.rz-name { font-size: 21pt; line-height: 1.15; font-weight: 700; }
.rz-title { margin-top: 2pt; font-size: 11.5pt; }
.rz-contact { margin-top: 5pt; font-size: 9.5pt; }
.rz-contact span { white-space: nowrap; }
.rz-h { margin: 10.5pt 0 4pt; padding-bottom: 2pt; border-bottom: .75pt solid #000; font-size: 11.5pt; line-height: 1.2; font-weight: 700; text-transform: uppercase; break-after: avoid; }
.rz-entry + .rz-entry { margin-top: 5.75pt; }
.rz-row { display: flex; justify-content: space-between; gap: 12pt; break-after: avoid; }
.rz-role { font-size: 10.5pt; font-weight: 700; }
.rz-date { flex: none; }
.rz-side { font-size: 10pt; font-weight: 400; font-style: italic; }
.rz-org { font-style: italic; break-after: avoid; }
.rz-sub { margin-top: 4pt; font-weight: 700; break-after: avoid; }
.rz-skill { margin-top: 2pt; }
ul { margin: 2pt 0 0; padding-left: 14pt; }
li { margin-top: 1pt; break-inside: avoid; }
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
