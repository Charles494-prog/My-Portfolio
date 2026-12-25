import { defineConfig } from 'vite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fillTokens } from './src/data/render.js';

// Inlines every scene's static markup (src/scenes/sNN-name.html) into index.html at build time,
// so all story text is real, crawlable DOM text before any JavaScript runs.
// Order comes from the file name prefix (s01..s12). The shell owns this file.
function sceneMarkup() {
    const dir = resolve(import.meta.dirname, 'src/scenes');
    return {
        name: 'scene-markup',
        transformIndexHtml(html) {
            const files = readdirSync(dir).filter((f) => /^s\d\d[a-z]?-[a-z0-9-]+\.html$/.test(f)).sort();
            const sections = files.map((f) => {
                const id = f.replace(/\.html$/, '');
                const body = fillTokens(readFileSync(resolve(dir, f), 'utf8'), f);
                return `<section class="scene" id="${id}" data-scene="${id}" aria-labelledby="${id}-title">\n<div class="scene-stage">\n${body}\n</div>\n</section>`;
            });
            return fillTokens(html, 'index.html').replace('<!-- scenes -->', () => sections.join('\n'));
        },
        handleHotUpdate({ file, server }) {
            if ((file.startsWith(dir) && file.endsWith('.html')) || file.includes('/src/data/')) server.ws.send({ type: 'full-reload' });
        },
    };
}

export default defineConfig({
    plugins: [sceneMarkup()],
    build: { target: 'es2022', chunkSizeWarningLimit: 1000 },
});
