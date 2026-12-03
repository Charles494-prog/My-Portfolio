// Shell sound API (Round 4 item 36). ctx.sound.play('notify' | 'sent' | 'receive' | 'record' | 'click' | 'rightClick').
// 'sent' = iPhone "message sent" whoosh: play it when the narrator's own chat message is sent (Round 5 item 39).
// 'click' / 'rightClick' are synthesized with WebAudio (Round 5 item 41); the cursor plays them on its clicks.
// Short, quiet UI blips from /sounds. Silent until the visitor's first interaction (autoplay rules);
// on by default after that; the mute choice is remembered in localStorage.
const NAMES = ['notify', 'sent', 'receive', 'record', 'click'];
const KEY = 'portfolio-muted';
const VOLUME = 0.5;
const MAX_LEN = 1.6; // seconds: long files are cut short so every cue stays a blip
const GATE = 0.02;   // leading samples quieter than this are skipped (the downloaded clips start with silence)

// Sounds play through WebAudio: decoded once, leading silence trimmed, so each cue lands on its beat.
export function createSound({ button } = {}) {
    let unlocked = false;
    let muted = false;
    try { muted = localStorage.getItem(KEY) === '1'; } catch { /* storage blocked */ }
    let ac = null, master = null;
    const clips = {}; // name -> { buf, offset }

    const ctx = () => {
        if (!ac) {
            ac = new (window.AudioContext || window.webkitAudioContext)();
            master = ac.createGain(); master.gain.value = VOLUME; master.connect(ac.destination);
        }
        return ac;
    };
    const firstSound = (buf) => {
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > GATE) return Math.max(0, i / buf.sampleRate - 0.005);
        return 0;
    };
    const load = () => {
        const a = ctx();
        for (const n of NAMES) {
            if (clips[n]) continue;
            clips[n] = { pending: true };
            fetch(`/sounds/${n}.mp3`).then((r) => r.arrayBuffer()).then((ab) => a.decodeAudioData(ab))
                .then((buf) => { clips[n] = { buf, offset: firstSound(buf) }; })
                .catch(() => { delete clips[n]; });
        }
    };

    const reflect = () => {
        if (!button) return;
        button.setAttribute('aria-pressed', String(muted));
        button.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
        button.classList.toggle('is-muted', muted);
    };

    const unlock = () => {
        try { const a = ctx(); if (a.state === 'suspended') a.resume(); } catch { return; }
        if (unlocked) return;
        unlocked = true;
        load();
        for (const ev of ['pointerdown', 'keydown', 'touchstart', 'click']) removeEventListener(ev, unlock, true);
    };
    for (const ev of ['pointerdown', 'keydown', 'touchstart', 'click']) addEventListener(ev, unlock, { capture: true, passive: true });

    let lastClick = 0;
    function play(name) {
        if (!unlocked || muted || document.hidden || !ac) return;
        if (ac.state === 'suspended') ac.resume();
        if (name === 'click' || name === 'rightClick') {
            const t = performance.now();
            if (t - lastClick < 60) return; // skipping a timeline fires many clicks at once: play at most one
            lastClick = t; name = 'click';
        }
        const c = clips[name];
        if (!c?.buf) return;
        try {
            const src = ac.createBufferSource(); src.buffer = c.buf;
            const g = ac.createGain(); g.gain.value = name === 'click' ? 0.6 : 1;
            src.connect(g).connect(master);
            src.start(0, c.offset, MAX_LEN);
        } catch { /* ignore */ }
    }

    // Crowd ambience (Round 11 item 66): a soft band-passed noise bed whose level a scrubbed scene sets, 0..1.
    // Silent when muted, before the first interaction, or at level 0. Scenes call crowd(0) when they leave.
    let crowdGain = null, crowdLevel = 0;
    const applyCrowd = () => {
        if (!crowdGain) return;
        const v = muted || document.hidden ? 0 : crowdLevel * 0.35;
        crowdGain.gain.setTargetAtTime(v, ac.currentTime, 0.08);
    };
    function crowd(level) {
        crowdLevel = Math.max(0, Math.min(1, Number(level) || 0));
        if (!crowdGain) {
            if (!unlocked || !ac || crowdLevel === 0) return;
            try {
                const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
                let b = 0;
                for (let i = 0; i < len; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 4; }
                const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
                const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.6;
                crowdGain = ac.createGain(); crowdGain.gain.value = 0;
                src.connect(bp).connect(crowdGain).connect(master); src.start();
            } catch { crowdGain = null; return; }
        }
        applyCrowd();
    }

    function setMuted(v) {
        muted = !!v;
        applyCrowd();
        try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { /* storage blocked */ }
        reflect();
    }

    button?.addEventListener('click', () => setMuted(!muted));
    reflect();

    return { play, crowd, setMuted, unlock, get muted() { return muted; }, get unlocked() { return unlocked; } };
}
