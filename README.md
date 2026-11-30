# Charles Andrei Galvan · Portfolio

A static portfolio written as an interview: the recruiter's questions sit in the margin in blue-pen serif, the answers beside them. HTML, CSS and a little JavaScript. No build step.

## Files

| File | What it is |
|---|---|
| `index.html` | All the text |
| `styles.css` | Colours (`:root`), layout, light/dark theme |
| `script.js` | Theme toggle and copy-email button |
| `img/eskwela-site.webp` | Screenshot of the E-Skwela installation site |
| `resume.pdf` | The résumé download |
| `tools/resume.html` | Source of `resume.pdf` (not deployed) |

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
