import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const digest = (s) => createHash('sha256').update(`portfolio:${s}`).digest('hex').slice(0, 16);
const SINGLE = new Set([
    '0050e81b37430bc0', '10f53704596382d9', '12333b36188478ad', '12e68dad2104a15e', '1968f38583bfe495', '1980b5cf6c9f3632',
    '1a1949dd9f6121ac', '1e4cc3a0658b8741', '217f30e6a9f9b503', '220902656f3681f8', '228141916d000be0', '2956dadefe745403',
    '2a374c3a141555e9', '2b45b11d4dcbbeff', '2b54414e397aa40e', '348377c70a0131db', '37daa8def8fd38e9', '38138314b09881ac',
    '3853f50e9ea37792', '3bb182df9ad73f91', '3eeeeeac0779e554', '42fbf7ecfd652a3b', '43d39449d063e6ce', '4f618da30f08e064',
    '56f839ad35f877e8', '5a3a8f0e34128b7b', '5b3d6d9872c14015', '61490444076c21fd', '623ae015ad6b5138', '6678bfe0cc27d977',
    '6c69f7751d5f548f', '6cd2799d3775578b', '7b64ed9ad9c89c92', '8003ddf2ae66c823', '80084a960831a447', '8256a1c727ced2c0',
    '8b4cf81e6c5ad2f1', '8f30899546b0db1a', '990bf0d2a9f4f7b7', '9d8b0e6ffe3b16a4', '9e9656a751fab004', 'afb21921b7253612',
    'b206da0969e80c9c', 'b21bfdef32d4e45a', 'b67024eecd8aea75', 'bbb7ce807b96377b', 'bc3c0373d80cdc23', 'c2277959619afbb5',
    'c2af6b7303e45a2b', 'cbf54ef7a53e4cc1', 'cd01c0e980d7535a', 'd26e81fda949737f', 'd58d983cc3a6291a', 'dc3e30684a7bb676',
    'ddd7d3c4b71d48b7', 'e3ec46b20968b408', 'e55486ba1e3f9492', 'ec5aa378eeb309fa', 'fce06ee25ece1e7b', 'fdab8eadeeadbac9',
]);
const PAIR = new Set([
    '12abe0f40c8aec66', '4246edb49fdb7596', '4aae4dbd970ff2bb', '887a584668b29e6f', 'e0d92f69487cd594',
]);
const TEXT = /\.(html|js|mjs|css|json|svg|txt|md|xml|map|webmanifest)$|(^|\/)\.[a-z]+ignore$/i;
const SKIP = /(^|\/)(node_modules|\.git|\.verify|\.claude|vendor)(\/|$)/;

const wordsOf = (text) => [...text.matchAll(/\p{Lu}+(?!\p{Ll})|\p{Lu}?\p{Ll}+/gu)].map((m) => m[0].toLowerCase());

export function privateWords(text) {
    const words = wordsOf(text);
    const found = new Set();
    words.forEach((w, i) => {
        const pair = `${w} ${words[i + 1] ?? ''}`;
        if (SINGLE.has(digest(w))) found.add(w);
        if (PAIR.has(digest(pair))) found.add(pair);
    });
    return [...found];
}

const filesIn = (path) => (statSync(path).isDirectory() ? readdirSync(path).flatMap((f) => (SKIP.test(f) ? [] : filesIn(join(path, f)))) : [path]);
const pdfText = (file) => [execFileSync('pdftotext', [file, '-']), execFileSync('pdfinfo', [file])].join('\n');

export function scanPrivateWords(root, paths) {
    return paths.flatMap((p) => filesIn(join(root, p))).flatMap((file) => {
        const name = relative(root, file);
        const text = /\.pdf$/i.test(file) ? pdfText(file) : TEXT.test(file) ? readFileSync(file, 'utf8') : '';
        return privateWords(`${name}\n${text}`).map((w) => `${name} says "${w}"`);
    });
}
