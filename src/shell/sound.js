// Shell sound API (Round 4 item 36). ctx.sound.play('notify' | 'sent' | 'receive' | 'record' | 'click' | 'rightClick').
// 'sent' = iPhone "message sent" whoosh: play it when the narrator's own chat message is sent (Round 5 item 39).
// 'click' / 'rightClick' are synthesized with WebAudio (Round 5 item 41); the cursor plays them on its clicks.
// Short, quiet UI blips from /sounds. Silent until the visitor's first interaction (autoplay rules);
// on by default after that. Item 82: there is no mute toggle any more, so sound is always on (an old stored
// mute choice is cleared so a returning visitor is not stuck silent).
const NAMES = ['notify', 'sent', 'receive', 'record', 'click', 'typing', 'drawing'];
const KEY = 'portfolio-muted';
const VOLUME = 0.5;
const MAX_LEN = 1.6; // seconds: long files are cut short so every cue stays a blip
const GATE = 0.02;   // leading samples quieter than this are skipped (the downloaded clips start with silence)

// Sounds play through WebAudio: decoded once, leading silence trimmed, so each cue lands on its beat.
export function createSound({ button } = {}) {
    let unlocked = false;
    let muted = false;
    try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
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

    // Continuous typing (Round 13): sound.typing(true) loops public/sounds/typing.mp3 while a typewriter
    // runs; sound.typing(false) fades it out (~0.15s). Idempotent; silent when muted, hidden or before unlock.
    const ty = { want: false, src: null, gain: null };
    const applyTyping = () => {
        if (!ac) return;
        const c = clips.typing;
        const audible = ty.want && !muted && !document.hidden && unlocked;
        if (audible && !ty.src && c?.buf) {
            try {
                if (ac.state === 'suspended') ac.resume();
                const g = ac.createGain(); g.gain.value = 0; g.connect(master);
                const src = ac.createBufferSource(); src.buffer = c.buf; src.loop = true;
                src.loopStart = c.offset; src.loopEnd = c.buf.duration;
                src.connect(g); src.start(0, c.offset);
                g.gain.setTargetAtTime(0.7, ac.currentTime, 0.03);
                ty.src = src; ty.gain = g;
            } catch { /* ignore */ }
        } else if (!audible && ty.src) {
            const { src, gain } = ty; ty.src = ty.gain = null;
            gain.gain.setTargetAtTime(0, ac.currentTime, 0.05);
            try { src.stop(ac.currentTime + 0.2); } catch { /* already stopped */ }
        }
    };
    function typing(on) {
        ty.want = !!on;
        applyTyping();
        if (ty.want && !ty.src && unlocked && !clips.typing?.buf) {
            // clip still decoding: retry briefly so a typewriter that starts right after unlock still clicks
            let n = 0; const t = setInterval(() => { if (!ty.want || ty.src || ++n > 20) return clearInterval(t); applyTyping(); }, 100);
        }
    }

    // Continuous drawing (Round 14): sound.drawing(true, { rate }) loops public/sounds/drawing.mp3 (leading silence
    // trimmed) while a pen/marker draws; sound.drawing(false) fades it out (~0.15s). `rate` (default 1) sets the
    // playbackRate, e.g. 0.7 for an eraser; changing it while on glides. Idempotent; silent when muted/hidden/locked.
    const dr = { want: false, rate: 1, src: null, gain: null };
    const applyDrawing = () => {
        if (!ac) return;
        const c = clips.drawing;
        const audible = dr.want && !muted && !document.hidden && unlocked;
        if (audible && dr.src) {
            dr.src.playbackRate.setTargetAtTime(dr.rate, ac.currentTime, 0.05);
        } else if (audible && c?.buf) {
            try {
                if (ac.state === 'suspended') ac.resume();
                const g = ac.createGain(); g.gain.value = 0; g.connect(master);
                const src = ac.createBufferSource(); src.buffer = c.buf; src.loop = true;
                src.loopStart = c.offset; src.loopEnd = c.buf.duration;
                src.playbackRate.value = dr.rate;
                src.connect(g); src.start(0, c.offset);
                g.gain.setTargetAtTime(0.7, ac.currentTime, 0.03);
                dr.src = src; dr.gain = g;
            } catch { /* ignore */ }
        } else if (!audible && dr.src) {
            const { src, gain } = dr; dr.src = dr.gain = null;
            gain.gain.setTargetAtTime(0, ac.currentTime, 0.05);
            try { src.stop(ac.currentTime + 0.2); } catch { /* already stopped */ }
        }
    };
    function drawing(on, { rate = 1 } = {}) {
        dr.want = !!on;
        dr.rate = Math.max(0.25, Math.min(4, Number(rate) || 1));
        applyDrawing();
        if (dr.want && !dr.src && unlocked && !clips.drawing?.buf) {
            let n = 0; const t = setInterval(() => { if (!dr.want || dr.src || ++n > 20) return clearInterval(t); applyDrawing(); }, 100);
        }
    }

    // Stem player (Round 12 item 68): "Multo" by Cup of Joe as two stems on the shared AudioContext.
    // The instrumental is the band; the vocal stem's 0:01 lands on the instrumental's 0:23, so the voice
    // starts VOICE_LAG seconds after the instrumental (both scheduled on the same clock: sample-accurate).
    // A scrubbed scene calls music.load() when near, music.setLevel(0..1) as it plays (0 fades and pauses,
    // keeping the position), and music.stop() when it leaves. Silent when muted or before the first interaction.
    const VOICE_LAG = 22;
    const STEMS = { band: '/sounds/multo/instrumental.mp3', voice: '/sounds/multo/voice.mp3' };
    const mu = { bufs: null, loading: null, gain: null, stems: null, mix: { voice: 1, band: 1, out: 1 }, srcs: [], startedAt: 0, pos: 0, level: 0, pauseT: 0 };
    const musicGain = () => {
        if (!mu.gain) { mu.gain = ac.createGain(); mu.gain.gain.value = 0; mu.gain.connect(master); }
        return mu.gain;
    };
    // Item 70: one gain per stem (the AV desk's MIC and BAND faders) feeding the music gain (level x STREAM).
    const stemGain = (name) => {
        if (!mu.stems) {
            mu.stems = {};
            for (const k of ['band', 'voice']) { const g = ac.createGain(); g.gain.value = mu.mix[k]; g.connect(musicGain()); mu.stems[k] = g; }
        }
        return mu.stems[name];
    };
    const playing = () => mu.srcs.length > 0;
    const halt = () => {
        if (!playing()) return;
        mu.pos = ac.currentTime - mu.startedAt;
        mu.srcs.forEach((s) => { try { s.stop(); } catch { /* already stopped */ } });
        mu.srcs = [];
    };
    const begin = () => {
        if (playing() || !mu.bufs) return;
        const { band, voice } = mu.bufs;
        if (mu.pos >= band.duration) mu.pos = 0;
        const t0 = ac.currentTime + .05;
        const b = ac.createBufferSource(); b.buffer = band; b.connect(stemGain('band')); b.start(t0, mu.pos);
        mu.srcs = [b];
        const vOff = mu.pos - VOICE_LAG; // where the vocal stem is at instrumental time mu.pos
        if (vOff < voice.duration) {
            const v = ac.createBufferSource(); v.buffer = voice; v.connect(stemGain('voice'));
            if (vOff >= 0) v.start(t0, vOff); else v.start(t0 - vOff, 0);
            mu.srcs.push(v);
        }
        mu.startedAt = t0 - mu.pos;
        b.onended = () => { if (mu.srcs[0] === b) { mu.srcs = []; mu.pos = 0; } };
    };
    const applyMusic = (slow = false) => {
        if (!ac || !mu.gain && mu.level === 0) return;
        const audible = !muted && !document.hidden && unlocked && mu.level > 0;
        clearTimeout(mu.pauseT);
        if (audible) {
            if (ac.state === 'suspended') ac.resume();
            begin();
            musicGain().gain.setTargetAtTime(mu.level * .9 * mu.mix.out, ac.currentTime, .25);
        } else if (mu.gain) {
            mu.gain.gain.setTargetAtTime(0, ac.currentTime, slow ? .45 : .12);
            mu.pauseT = setTimeout(halt, slow ? 2400 : 600); // fade out, then pause and keep the position
        }
    };
    const music = {
        load() {
            if (mu.bufs || mu.loading || !unlocked || !ac) return mu.loading;
            const get = (u) => fetch(u).then((r) => r.arrayBuffer()).then((ab) => ac.decodeAudioData(ab));
            mu.loading = Promise.all([get(STEMS.band), get(STEMS.voice)])
                .then(([band, voice]) => { mu.bufs = { band, voice }; applyMusic(); })
                .catch(() => { mu.loading = null; });
            return mu.loading;
        },
        setLevel(level) {
            mu.level = Math.max(0, Math.min(1, Number(level) || 0));
            if (mu.level > 0 && !mu.bufs) music.load();
            applyMusic();
        },
        stop() { mu.level = 0; applyMusic(true); }, // item 71: leaving the part fades out over ~2s
        /** Item 70: live mix, each 0..1.5 (1 = as recorded). { voice, band } set the stems, `out` the overall output. */
        setMix(mix = {}) {
            for (const k of ['voice', 'band', 'out']) {
                if (mix[k] == null) continue;
                mu.mix[k] = Math.max(0, Math.min(1.5, Number(mix[k]) || 0));
                if (k !== 'out' && ac && mu.stems) mu.stems[k].gain.setTargetAtTime(mu.mix[k], ac.currentTime, .08);
            }
            if (mix.out != null && ac && mu.gain && mu.level > 0 && mu.srcs.length) mu.gain.gain.setTargetAtTime(mu.level * .9 * mu.mix.out, ac.currentTime, .08);
        },
        get level() { return mu.level; },
        get ready() { return !!mu.bufs; },
    };
    document.addEventListener('visibilitychange', () => { applyMusic(); applyTyping(); applyDrawing(); });

    function setMuted(v) {
        muted = !!v;
        applyMusic();
        applyTyping();
        applyDrawing();
        reflect();
    }

    button?.addEventListener('click', () => setMuted(!muted));
    reflect();

    return { play, typing, drawing, music, setMuted, unlock, get muted() { return muted; }, get unlocked() { return unlocked; } };
}
