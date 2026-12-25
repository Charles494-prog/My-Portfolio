import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { fileSize, pdfLinks, resumeDocument, sha, sourceHash } from './resume-document.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const MAX_PAGES = 2;

function findBrowser() {
    const cache = join(homedir(), '.cache/ms-playwright');
    const cached = existsSync(cache) ? readdirSync(cache).filter((d) => d.startsWith('chromium')).sort().reverse().flatMap((d) => [
        join(cache, d, 'chrome-headless-shell-linux64/chrome-headless-shell'),
        join(cache, d, 'chrome-linux64/chrome'),
        join(cache, d, 'chrome-linux/chrome'),
    ]) : [];
    const found = [process.env.CHROME_PATH, ...cached, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => p && existsSync(p));
    if (!found) throw new Error('No Chromium found. Install Chrome or set CHROME_PATH to its program file.');
    return found;
}

const browser = findBrowser();
const work = mkdtempSync(join(tmpdir(), 'resume-'));
const chrome = (...args) => execFileSync(browser, ['--headless', '--no-sandbox', '--disable-gpu', `--user-data-dir=${join(work, 'profile')}`, ...args], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });

try {
    const html = join(work, 'resume.html');
    const out = join(work, 'resume.pdf');
    writeFileSync(html, resumeDocument());
    chrome('--no-pdf-header-footer', `--print-to-pdf=${out}`, pathToFileURL(html).href);
    const pdf = readFileSync(out);
    const pages = pdfLinks(pdf);
    if (!pages.length || pages.length > MAX_PAGES) throw new Error(`The resume came out as ${pages.length} pages; it must be 1 to ${MAX_PAGES}. Shorten src/data/resume.js.`);

    execFileSync('pdftoppm', ['-r', '150', '-png', out, join(work, 'page')]);
    const shots = readdirSync(work).filter((f) => /^page-\d+\.png$/.test(f)).sort();
    const images = shots.map((f, i) => {
        const png = readFileSync(join(work, f));
        const shell = join(work, `convert-${i}.html`);
        writeFileSync(shell, `<!doctype html><pre id="o"></pre><script>const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);o.textContent=c.toDataURL('image/webp',.7)};i.src='data:image/png;base64,${png.toString('base64')}'</script>`);
        const data = chrome('--virtual-time-budget=10000', '--dump-dom', pathToFileURL(shell).href).toString().match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/)?.[1];
        if (!data) throw new Error(`Could not make the picture of page ${i + 1}.`);
        return { name: `resume-page-${i + 1}.webp`, bytes: Buffer.from(data, 'base64'), w: png.readUInt32BE(16), h: png.readUInt32BE(20) };
    });

    readdirSync(join(ROOT, 'public/img')).filter((f) => /^resume-page-\d+\.webp$/.test(f)).forEach((f) => rmSync(join(ROOT, 'public/img', f)));
    images.forEach((i) => writeFileSync(join(ROOT, 'public/img', i.name), i.bytes));
    writeFileSync(join(ROOT, 'public/resume.pdf'), pdf);
    const info = {
        size: fileSize(pdf.length), bytes: pdf.length, sha256: sha(pdf), source: sourceHash(),
        pages: images.map((i, n) => ({ src: `/img/${i.name}`, sha256: sha(i.bytes), w: i.w, h: i.h, links: pages[n].links })),
    };
    writeFileSync(join(ROOT, 'src/data/resume-file.js'), `export default ${JSON.stringify(info, null, 4)};\n`);
    console.log(`public/resume.pdf: ${info.pages.length} pages, ${info.size}`);
} finally {
    rmSync(work, { recursive: true, force: true });
}
