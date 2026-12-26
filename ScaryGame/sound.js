// ===========================
// SOUNDS (made in code, no audio files)
// ===========================
// Web Audio API. Browsers only allow sound after the player clicks or
// presses a key, so the audio context starts then (Sounds.unlock).
// Everything goes through Sounds.master: muted = gain 0 = total silence
// (music and voices too).
// Never give two methods in Sounds the same name: the second silently
// replaces the first (this once broke all sound in the last game).

const Sounds = {
    ctx: null,
    master: null,
    muted: store.get('muted', false),
    lastAt: {},

    unlock() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            this.ctx = new AudioCtx();
            this.master = this.ctx.createGain();
            this.master.gain.value = this.muted ? 0 : 0.6;
            this.master.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended' && !this.held) this.ctx.resume();
    },

    // Pause menu: every sound freezes (music, voices, effects), then goes on
    held: false,
    hold(on) {
        this.held = on;
        for (const P of Object.values(placeSongs)) if (on) P.el.pause();        // music.js starts it again
        if (this.ctx) { if (on) this.ctx.suspend(); else tabSound(); }
    },

    setMuted(muted) {
        this.muted = muted;
        if (this.master) this.master.gain.value = muted ? 0 : 0.6;
        if (muted && typeof speechQ !== 'undefined') speechQ.length = 0;
        store.set('muted', muted);
    },

    // May a sound play now? (unmuted, started, and not the same sound too soon)
    ready(name, minGapMs = 80) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return false;
        const now = performance.now();
        if (now - (this.lastAt[name] || 0) < minGapMs) return false;
        this.lastAt[name] = now;
        return true;
    },

    // A short tone with a quick fade (the building block for UI sounds)
    tone(freq, dur, type = 'sine', vol = 0.3, at = 0, slideTo = null) {
        const ctx = this.ctx, t = ctx.currentTime + at;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(this.master);
        o.start(t); o.stop(t + dur + 0.05);
    },

    click() { if (this.ready('click')) this.tone(660, 0.06, 'triangle', 0.2); },
    pop() { if (this.ready('pop')) this.tone(300, 0.12, 'sine', 0.35, 0, 900); },
    coin() {
        if (!this.ready('coin')) return;
        this.tone(988, 0.08, 'square', 0.12);
        this.tone(1319, 0.25, 'square', 0.12, 0.08);
    },
    cheer() {
        if (!this.ready('cheer', 300)) return;
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.22, i * 0.09));
    },
    // A small dog's woof: a buzzy drop in pitch through a soft filter
    woof(pitch = 1) {
        if (!this.ready('woof', 250)) return;
        const ctx = this.ctx, t = ctx.currentTime;
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(420 * pitch, t);
        o.frequency.exponentialRampToValueAtTime(180 * pitch, t + 0.16);
        f.type = 'lowpass'; f.frequency.value = 1400;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.5, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(f).connect(g).connect(this.master);
        o.start(t); o.stop(t + 0.22);
    },

    // ---- Spooky sounds ----
    // Filtered noise with a fade in and out (wind, thunder, breath, steps)
    noise(dur, vol, type, freq, freqTo = freq, attack = 0.02, at = 0) {
        const ctx = this.ctx, t = ctx.currentTime + at, n = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        s.buffer = buf; f.type = type;
        f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(freqTo, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        s.connect(f).connect(g).connect(this.master);
        s.start(t);
    },
    step(vol) { if (this.ready('step', 120)) this.noise(0.13, vol, 'lowpass', 260, 70, 0.005); },
    heartbeat(vol) {
        if (!this.ready('heartbeat', 200)) return;
        this.tone(75, 0.14, 'sine', vol, 0, 45); this.tone(65, 0.16, 'sine', vol * 0.8, 0.17, 40);
    },
    creak(vol) {
        if (!this.ready('creak', 200)) return;
        for (let i = 0; i < 9; i++) this.tone(190 + i * 16 + Math.random() * 30, 0.06, 'sawtooth', vol * 0.35, i * 0.055 + Math.random() * 0.02);
    },
    knock(times) { if (this.ready('knock', 400)) for (let i = 0; i < times; i++) { this.tone(150, 0.1, 'sine', 0.6, i * 0.5, 70); this.noise(0.06, 0.3, 'lowpass', 900, 200, 0.004, i * 0.5); } },
    thunder() { if (this.ready('thunder', 1000)) { this.noise(3, 0.16, 'lowpass', 300, 50, 0.6); } },
    alarm() { if (this.ready('alarm', 900)) for (const i of [0, 1, 2]) this.tone(1175, 0.09, 'square', 0.1, i * 0.14); },
    whistle() { if (this.ready('whistle', 1000)) this.tone(1500, 1.6, 'sine', 0.12, 0, 330); },
    boom() { if (this.ready('boom', 1000)) { this.noise(1.3, 0.4, 'lowpass', 500, 60, 0.01); this.tone(110, 0.5, 'sine', 0.4, 0, 40); } },
    // very scary (frights.js): a low rising hum, an old telephone, stone on stone
    dread() { if (this.ready('dread', 1500)) for (const [f, to] of [[62, 92], [65.5, 98], [131, 185]]) this.tone(f, 2.8, 'triangle', 0.2, 0, to); },
    ring() { if (this.ready('ring', 1200)) for (let i = 0; i < 16; i++) this.tone(i % 2 ? 1050 : 840, 0.07, 'triangle', 0.13, i * 0.045 + (i > 7 ? 0.25 : 0)); },
    crash() { if (this.ready('crash', 800)) { this.noise(0.9, 0.5, 'lowpass', 1800, 120, 0.004); this.tone(90, 0.6, 'sine', 0.5, 0, 38); for (let i = 0; i < 14; i++) this.tone(1800 + Math.random() * 2600, 0.25, 'triangle', 0.09, 0.03 + Math.random() * 0.8); } },
    scrape() { if (this.ready('scrape', 400)) this.noise(0.5, 0.2, 'bandpass', 420, 240, 0.1); },
    sand() { if (this.ready('sand', 300)) this.noise(0.7, 0.16, 'highpass', 2600, 1800, 0.08); },
    slam() { if (this.ready('slam', 500)) { this.tone(120, 0.25, 'sine', 0.6, 0, 50); this.noise(0.25, 0.4, 'lowpass', 700, 120, 0.005); } },
    snore() { if (this.ready('snore', 1500)) { this.noise(1.2, 0.2, 'bandpass', 180, 320, 0.8); this.noise(1.1, 0.12, 'bandpass', 500, 260, 0.3, 1.5); } },
    wind() { if (this.ready('wind', 1000)) this.noise(5, 0.1, 'bandpass', 300, 520, 2.2); },
    breath() { if (this.ready('breath', 600)) { this.noise(1.1, 0.14, 'bandpass', 500, 900, 0.5); this.noise(1.3, 0.16, 'bandpass', 800, 300, 0.4, 1.2); } },
    sting() { if (this.ready('sting', 300)) [523, 440].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.16, i * 0.12)); },
    shriek() { if (this.ready('shriek', 500)) this.tone(300, 0.45, 'triangle', 0.22, 0, 620); },
    // Caught: a silly, soft "woo-OOP"
    boo() { if (this.ready('boo', 500)) { this.tone(260, 0.35, 'triangle', 0.25, 0, 180); this.tone(220, 0.5, 'triangle', 0.28, 0.35, 640); } },
    keyFound() { if (this.ready('keyFound')) [1047, 1319, 1568].forEach((f, i) => this.tone(f, 0.35, 'triangle', 0.18, i * 0.1)); }
};

// Start the sound on the very first click / key / touch
['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
    window.addEventListener(ev, () => Sounds.unlock(), { capture: true }));
