# Charles Andrei Galvan · Portfolio

A static portfolio written as an interview: the recruiter's questions sit in the margin in blue-pen serif, the answers beside them. HTML, CSS and a little JavaScript. No build step.

## Files

| File | What it is |
|---|---|
| `index.html` | All the text |
| `styles.css` | Colours (`:root`), layout, light/dark theme |
| `script.js` | Theme toggle and copy-email button |
| `img/eskwela-site.webp` | Screenshot of the E-Skwela installation site |
| `public/resume.pdf` | The résumé. Generated: never edit it by hand |
| `src/data/resume.js` | The résumé's own text. Names, dates, links and projects come from `src/data/portfolio.js` and `src/scenes/projects.js` |
| `scripts/resume.mjs` | `npm run resume` makes the PDF, its page pictures and `src/data/resume-file.js` (needs Chromium or Chrome, and `pdftoppm` from poppler-utils) |
| `src/shell/resume-viewer.js` | The window that shows the résumé inside the site |

After changing the data, run `npm run resume`, then `npm run check:data`. The check fails while the PDF is out of date. Vercel only needs the committed files.

## Run it locally

Open it through a local server, not by double-clicking `index.html` (browsers block the 3D module on `file://`):
`npx serve .` or `python -m http.server 8000`.
If animations look frozen, turn on Windows **Settings → Accessibility → Visual effects → Animation effects**.

## Deploy to Vercel

**Option A: drag and drop**
1. Sign in at https://vercel.com, choose **Add New → Project**.
2. Drag this folder in. Framework preset: **Other**. Leave build and output settings empty.
3. Deploy. You get a link like `charles-galvan.vercel.app`.

**Option B: from GitHub (updates deploy automatically)**
1. Push this folder to a new GitHub repository.
2. In Vercel, **Add New → Project → Import** that repository, preset **Other**, and deploy.
3. Every push to the main branch updates the live site.
