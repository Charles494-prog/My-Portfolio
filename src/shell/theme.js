// Theme tokens for WebGL. Reads the CSS custom properties so 3D colours always match the DOM.
import * as THREE from 'three';

const KEYS = ['bg', 'surface-solid', 'surface-2', 'ink', 'ink-2', 'muted', 'machine', 'human', 'good', 'bad'];
const camel = (k) => k.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

export function createTheme() {
    const listeners = new Set();
    const tokens = { dark: false, colors: {}, css: {} };

    function read() {
        const cs = getComputedStyle(document.documentElement);
        for (const k of KEYS) {
            const raw = cs.getPropertyValue(`--${k}`).trim();
            tokens.css[camel(k)] = raw;
            const c = tokens.colors[camel(k)] ?? new THREE.Color();
            try { c.setStyle(raw.startsWith('rgba') ? raw.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, 'rgb($1,$2,$3)') : raw); } catch { /* keep previous */ }
            tokens.colors[camel(k)] = c;
        }
        tokens.dark = cs.colorScheme.includes('dark');
        listeners.forEach((fn) => fn(tokens));
    }

    function set(mode) {
        document.documentElement.dataset.theme = mode;
        try { localStorage.setItem('theme', mode); } catch { /* private mode */ }
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
        read();
    }

    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', read);
    read();

    return {
        tokens,
        /** Subscribe to theme changes. Returns an unsubscribe function. */
        onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
        toggle() { set(tokens.dark ? 'light' : 'dark'); },
        set,
    };
}
