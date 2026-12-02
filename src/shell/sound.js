// Shell sound API (Round 4 item 36). ctx.sound.play('notify' | 'sent' | 'receive' | 'record').
// Short, quiet UI blips from /sounds. Silent until the visitor's first interaction (autoplay rules);
// on by default after that; the mute choice is remembered in localStorage.
const NAMES = ['notify', 'sent', 'receive', 'record'];
const KEY = 'portfolio-muted';
const VOLUME = 0.4;
const MAX_LEN = 1.6; // seconds: long files are cut short so every cue stays a blip

export function createSound({ button } = {}) {
    let unlocked = false;
    let muted = false;
    try { muted = localStorage.getItem(KEY) === '1'; } catch { /* storage blocked */ }
    const clips = {};

    const load = () => {
        for (const n of NAMES) {
            if (clips[n]) continue;
            const a = new Audio(`/sounds/${n}.mp3`);
            a.preload = 'auto'; a.volume = VOLUME;
            clips[n] = a;
        }
    };

    const reflect = () => {
        if (!button) return;
        button.setAttribute('aria-pressed', String(muted));
        button.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
        button.classList.toggle('is-muted', muted);
    };

    const unlock = () => {
        if (unlocked) return;
        unlocked = true;
        load();
        for (const ev of ['pointerdown', 'keydown', 'touchstart']) removeEventListener(ev, unlock, true);
    };
    for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, unlock, { capture: true, passive: true });

    function play(name) {
        if (!unlocked || muted || document.hidden) return;
        const a = clips[name];
        if (!a) return;
        try {
            a.pause(); a.currentTime = 0;
            const p = a.play();
            if (p?.catch) p.catch(() => {});
            clearTimeout(a._stop);
            a._stop = setTimeout(() => a.pause(), MAX_LEN * 1000);
        } catch { /* ignore */ }
    }

    function setMuted(v) {
        muted = !!v;
        try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { /* storage blocked */ }
        if (muted) Object.values(clips).forEach((a) => a.pause());
        reflect();
    }

    button?.addEventListener('click', () => setMuted(!muted));
    reflect();

    return { play, setMuted, get muted() { return muted; }, get unlocked() { return unlocked; } };
}
