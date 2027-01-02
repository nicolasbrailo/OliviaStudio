// ===========================
// SOUNDS (made in code, no audio files)
// ===========================
// Web Audio API. Browsers only allow sound after the player clicks or
// presses a key, so the audio context starts then (Sounds.unlock).
// Everything goes through Sounds.master: muted = gain 0 = total silence
// (voices too).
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
        if (this.ctx.state === 'suspended') this.ctx.resume();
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
    // A little alien mew: a voice-like buzz that slides up then down, with a
    // wobble. pitch 1 = the player, higher = babies.
    meow(pitch = 1) {
        if (!this.ready('meow', 200)) return;
        const ctx = this.ctx, t = ctx.currentTime, d = 0.45;
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        const wob = ctx.createOscillator(), wobG = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(480 * pitch, t);
        o.frequency.linearRampToValueAtTime(760 * pitch, t + 0.14);
        o.frequency.linearRampToValueAtTime(420 * pitch, t + d);
        wob.frequency.value = 14; wobG.gain.value = 22 * pitch;
        wob.connect(wobG).connect(o.frequency);
        f.type = 'bandpass'; f.Q.value = 2.5;
        f.frequency.setValueAtTime(900, t);
        f.frequency.linearRampToValueAtTime(2200, t + 0.16);
        f.frequency.linearRampToValueAtTime(700, t + d);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(f).connect(g).connect(this.master);
        for (const x of [o, wob]) { x.start(t); x.stop(t + d + 0.05); }
    },
    // The ship flying off
    beam() { if (this.ready('beam', 500)) this.tone(220, 1.4, 'sine', 0.3, 0, 1400); },
    // Falling to Earth: a long slide down
    fall() { if (this.ready('fall', 500)) this.tone(1300, 1.9, 'sine', 0.22, 0, 160); },
    // The space rock bumps the ship
    bonk() { if (this.ready('bonk', 200)) { this.noise(0.2, 900, 0.5); this.tone(240, 0.25, 'triangle', 0.5, 0, 90); } },
    boom() { if (this.ready('boom', 400)) { this.noise(1.1, 420, 0.9); this.tone(110, 0.7, 'sine', 0.6, 0, 35); } },
    // Cyber city: a cage opening, a muncher munching, the bucket's squeaky wheel
    clank() { if (this.ready('clank', 200)) { this.tone(520, 0.3, 'triangle', 0.3); this.tone(783, 0.35, 'triangle', 0.25, 0.06); this.noise(0.12, 4000, 0.3); } },
    munch() { if (this.ready('munch', 150)) for (const at of [0, 0.16]) { this.noise(0.1, 1300, 0.4, at); this.tone(170, 0.08, 'triangle', 0.25, at, 90); } },
    pulley(dir) { if (this.ready('pulley', 500)) for (let i = 0; i < 5; i++) this.tone(430 - dir * i * 30, 0.14, 'triangle', 0.12, i * 0.24, 560 - dir * i * 30); },
    rustle() { if (this.ready('rustle', 200)) { this.noise(0.15, 3500, 0.25); this.noise(0.18, 2800, 0.25, 0.17); } },
    // A puff of noise through a low filter (crashes, leaves)
    noise(dur, cutoff, vol, at = 0) {
        const ctx = this.ctx, t = ctx.currentTime + at, n = Math.ceil(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = buf; f.type = 'lowpass'; f.frequency.value = cutoff; g.gain.value = vol;
        src.connect(f).connect(g).connect(this.master);
        src.start(t);
    }
};

// Start the sound on the very first click / key / touch
['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
    window.addEventListener(ev, () => Sounds.unlock(), { capture: true }));
