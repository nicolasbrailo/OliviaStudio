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
    }
};

// Start the sound on the very first click / key / touch
['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
    window.addEventListener(ev, () => Sounds.unlock(), { capture: true }));
