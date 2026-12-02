// Shell sound API (Round 4 item 36). ctx.sound.play('notify' | 'sent' | 'receive' | 'record' | 'click' | 'rightClick').
// 'sent' = iPhone "message sent" whoosh: play it when the narrator's own chat message is sent (Round 5 item 39).
// 'click' / 'rightClick' are synthesized with WebAudio (Round 5 item 41); the cursor plays them on its clicks.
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

    // Synthesized mouse click: a very short filtered noise tick plus a tiny body thump. Subtle by design.
    let ac = null, lastClick = 0;
    function synthClick(right) {
        try {
            ac ??= new (window.AudioContext || window.webkitAudioContext)();
            if (ac.state === 'suspended') ac.resume();
            const now = ac.currentTime;
            const len = Math.floor(ac.sampleRate * .03);
            const buf = ac.createBuffer(1, len, ac.sampleRate);
            const d = buf.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
            const src = ac.createBufferSource(); src.buffer = buf;
            const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = right ? 2600 : 3400; bp.Q.value = 1.2;
            const g = ac.createGain(); g.gain.setValueAtTime(.22, now); g.gain.exponentialRampToValueAtTime(.001, now + .04);
            src.connect(bp).connect(g).connect(ac.destination); src.start(now);
            const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(right ? 150 : 190, now); o.frequency.exponentialRampToValueAtTime(70, now + .03);
            const og = ac.createGain(); og.gain.setValueAtTime(.07, now); og.gain.exponentialRampToValueAtTime(.001, now + .035);
            o.connect(og).connect(ac.destination); o.start(now); o.stop(now + .05);
        } catch { /* no WebAudio */ }
    }

    function play(name) {
        if (!unlocked || muted || document.hidden) return;
        if (name === 'click' || name === 'rightClick') {
            const t = performance.now();
            if (t - lastClick < 60) return; // skipping a timeline fires many clicks at once: play at most one
            lastClick = t; synthClick(name === 'rightClick'); return;
        }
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
