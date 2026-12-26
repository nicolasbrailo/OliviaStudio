// ===========================
// CAT SOUNDS (synthesised, no audio files)
// ===========================

// Meows and purrs are generated with the Web Audio API. Browsers only allow
// sound after the player interacts with the page, so the audio context is
// started on the first click or key press (CatSounds.unlock).
const CatSounds = {
    ctx: null,
    master: null,
    muted: localStorage.getItem('giveAHomeRehome.muted') === '1',
    lastSoundAt: 0,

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
        // Owner asked: muted means NOTHING, not even the voices: silence what is
        // already playing too (the master volume), the browser's own speech and
        // any lines waiting their turn (voice.js)
        if (this.master) this.master.gain.value = muted ? 0 : 0.6;
        if (muted) {
            try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* no speech */ }
            if (typeof speechQ !== 'undefined') speechQ = [];
        }
        try {
            localStorage.setItem('giveAHomeRehome.muted', muted ? '1' : '0');
        } catch (e) { /* storage unavailable: just don't remember it */ }
    },

    // True if a sound may play now (unmuted, audio started, not too soon after
    // the last one so several cats don't talk over each other)
    ready(minGapMs) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return false;
        const now = performance.now();
        if (now - this.lastSoundAt < minGapMs) return false;
        this.lastSoundAt = now;
        return true;
    },

    // "Mi-aow": a buzzy voice whose pitch rises then falls, shaped by two
    // vowel filters moving from "ee" to "ah" to "ow". pitch ~0.8-1.3 per cat.
    meow(pitch = 1) {
        if (!this.ready(700)) return;
        const ctx = this.ctx, t = ctx.currentTime;
        const dur = 0.55 + Math.random() * 0.25;
        const f0 = 520 * pitch;

        const voice = ctx.createOscillator();
        voice.type = 'sawtooth';
        voice.frequency.setValueAtTime(f0 * 0.8, t);
        voice.frequency.linearRampToValueAtTime(f0 * 1.25, t + dur * 0.35);
        voice.frequency.linearRampToValueAtTime(f0 * 0.7, t + dur);

        // Slight wobble in the voice
        const vibrato = ctx.createOscillator();
        const vibratoDepth = ctx.createGain();
        vibrato.frequency.value = 6;
        vibratoDepth.gain.value = f0 * 0.02;
        vibrato.connect(vibratoDepth).connect(voice.frequency);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.35, t + 0.06);
        env.gain.setValueAtTime(0.35, t + dur * 0.6);
        env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        // Vowel formants: "ee" -> "ah" -> "ow"
        const formants = [[2300, 1300, 800], [900, 1100, 700]].map(([a, b, c]) => {
            const f = ctx.createBiquadFilter();
            f.type = 'bandpass';
            f.Q.value = 6;
            f.frequency.setValueAtTime(a * pitch, t);
            f.frequency.linearRampToValueAtTime(b * pitch, t + dur * 0.4);
            f.frequency.linearRampToValueAtTime(c * pitch, t + dur);
            return f;
        });

        for (const f of formants) {
            voice.connect(f).connect(env);
        }
        env.connect(this.master);

        voice.start(t);
        vibrato.start(t);
        voice.stop(t + dur + 0.05);
        vibrato.stop(t + dur + 0.05);
    },

    // Jingle bell (like on a cat toy): the little ball rattling inside the
    // shell gives a quick run of tiny metallic clicks. Each click is a short
    // noise tick plus a brief bright ring from the shell. The ring pitches are
    // fixed so it always sounds like the same bell.
    // Has its own throttle so it never blocks the cats' meows.
    lastBellAt: 0,
    BELL_RINGS: [[3250, 0.05, 0.07], [4870, 0.035, 0.05], [6930, 0.025, 0.035]], // [Hz, level, seconds]
    bell(volume = 1, minGapMs = 120) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const now = performance.now();
        if (now - this.lastBellAt < minGapMs) return;
        this.lastBellAt = now;
        const ctx = this.ctx;

        if (!this.tickBuffer) {
            // 3 ms of quickly fading noise: the click of the ball hitting the shell
            const len = Math.floor(ctx.sampleRate * 0.003);
            this.tickBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
            const d = this.tickBuffer.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }

        const out = ctx.createGain();
        out.gain.value = volume;
        out.connect(this.master);

        const clicks = 3 + Math.floor(Math.random() * 4); // 3-6 rattles
        let t = ctx.currentTime + 0.005;
        for (let c = 0; c < clicks; c++) {
            const amp = c === 0 ? 1 : 0.3 + Math.random() * 0.5;

            // The tick itself
            const tick = ctx.createBufferSource();
            tick.buffer = this.tickBuffer;
            const hp = ctx.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.value = 4000;
            const tickGain = ctx.createGain();
            tickGain.gain.value = 0.25 * amp;
            tick.connect(hp).connect(tickGain).connect(out);
            tick.start(t);

            // The shell ringing briefly
            for (const [freq, level, ring] of this.BELL_RINGS) {
                const osc = ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.value = freq;
                const env = ctx.createGain();
                env.gain.setValueAtTime(0.0001, t);
                env.gain.exponentialRampToValueAtTime(level * amp, t + 0.002);
                env.gain.exponentialRampToValueAtTime(0.0001, t + ring);
                osc.connect(env).connect(out);
                osc.start(t);
                osc.stop(t + ring + 0.01);
            }
            t += 0.018 + Math.random() * 0.03; // next rattle 18-48 ms later
        }
    },

    // Bunny squeak: a tiny, soft "eep" that slides up in pitch (sometimes
    // twice: "eep-eep"). pitch ~0.85-1.2 per bunny. Own throttle, so bunnies
    // don't block the cats (and vice versa).
    lastSqueakAt: 0,
    squeak(pitch = 1, count = 1, volume = 1) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const now = performance.now();
        if (now - this.lastSqueakAt < 250) return;
        this.lastSqueakAt = now;
        const ctx = this.ctx;
        const out = ctx.createBiquadFilter();
        out.type = 'lowpass';
        out.frequency.value = 6000; // keep it soft, not piercing
        const level = ctx.createGain();
        level.gain.value = volume;
        out.connect(level).connect(this.master);

        for (let i = 0; i < count; i++) {
            const t = ctx.currentTime + i * (0.13 + Math.random() * 0.03);
            const f = 1500 * pitch * (i ? 1.08 : 1);
            const dur = 0.09 + Math.random() * 0.04;
            for (const [type, mult, amp] of [['triangle', 1, 0.2], ['sine', 2, 0.05]]) {
                const osc = ctx.createOscillator();
                osc.type = type;
                osc.frequency.setValueAtTime(f * mult * 0.82, t);
                osc.frequency.exponentialRampToValueAtTime(f * mult * 1.35, t + dur * 0.45);
                osc.frequency.exponentialRampToValueAtTime(f * mult * 1.15, t + dur);
                const env = ctx.createGain();
                env.gain.setValueAtTime(0.0001, t);
                env.gain.exponentialRampToValueAtTime(amp, t + 0.012);
                env.gain.setValueAtTime(amp, t + dur * 0.5);
                env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
                osc.connect(env).connect(out);
                osc.start(t);
                osc.stop(t + dur + 0.02);
            }
        }
    },

    // Dog bark: "woof" = a short voiced burst whose pitch drops, plus a puff of
    // breathy noise, through a mouth-like filter. pitch ~0.75 (big dog) to
    // 1.2 (small dog); count 1-2 ("woof woof"). Own throttle.
    lastBarkAt: 0,
    bark(pitch = 1, count = 1, volume = 1) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const now = performance.now();
        if (now - this.lastBarkAt < 300) return;
        this.lastBarkAt = now;
        const ctx = this.ctx;
        if (!this.noiseBuffer) {
            const len = Math.floor(ctx.sampleRate * 0.3);
            this.noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
            const d = this.noiseBuffer.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        }
        for (let i = 0; i < count; i++) {
            const t = ctx.currentTime + i * (0.22 + Math.random() * 0.05);
            const dur = 0.13 + Math.random() * 0.04;
            const f0 = 330 * pitch;

            const mouth = ctx.createBiquadFilter(); // "wo" vowel
            mouth.type = 'bandpass';
            mouth.frequency.setValueAtTime(900 * pitch, t);
            mouth.frequency.exponentialRampToValueAtTime(550 * pitch, t + dur);
            mouth.Q.value = 1.4;
            const env = ctx.createGain();
            env.gain.setValueAtTime(0.0001, t);
            env.gain.exponentialRampToValueAtTime(0.55 * volume, t + 0.012);
            env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            mouth.connect(env).connect(this.master);

            const voice = ctx.createOscillator();
            voice.type = 'sawtooth';
            voice.frequency.setValueAtTime(f0 * 1.15, t);
            voice.frequency.exponentialRampToValueAtTime(f0 * 0.7, t + dur);
            voice.connect(mouth);
            voice.start(t);
            voice.stop(t + dur + 0.02);

            const breath = ctx.createBufferSource();
            breath.buffer = this.noiseBuffer;
            const breathGain = ctx.createGain();
            breathGain.gain.value = 0.5;
            breath.connect(breathGain).connect(mouth);
            breath.start(t);
            breath.stop(t + dur);
        }
    },

    // Gerbil foot drumming: a few soft low thuds in quick succession
    thump(count = 4, volume = 1) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const ctx = this.ctx;
        for (let i = 0; i < count; i++) {
            const t = ctx.currentTime + i * 0.07;
            const o = ctx.createOscillator();
            o.type = 'sine';
            o.frequency.setValueAtTime(140, t);
            o.frequency.exponentialRampToValueAtTime(60, t + 0.05);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.35 * volume, t + 0.004);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
            o.connect(g).connect(this.master);
            o.start(t);
            o.stop(t + 0.07);
        }
    },

    // Keypad: a short electronic beep
    beep(freq = 1200, dur = 0.06, volume = 1) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const ctx = this.ctx, t = ctx.currentTime;
        const o = ctx.createOscillator();
        o.type = 'square';
        o.frequency.value = freq;
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 3500;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.12 * volume, t + 0.005);
        g.gain.setValueAtTime(0.12 * volume, t + dur - 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(f).connect(g).connect(this.master);
        o.start(t);
        o.stop(t + dur + 0.01);
    },

    // Right code: two rising beeps and the lock clicking open. (Was also called
    // unlock(), which replaced the real unlock above: no sound ever started.)
    codeOK() {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        this.beep(1320, 0.08);
        setTimeout(() => this.beep(1760, 0.12), 110);
        setTimeout(() => this.thump(2, 0.6), 300);
    },

    // Wrong code: a low buzz
    buzz() {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        this.beep(150, 0.4, 1.4);
    },

    // Farm animals. kind: moo, neigh, oink, baa, goat, cluck, crow.
    // A buzzy voice (sawtooth + a little breath) shaped by a mouth filter;
    // each animal is a pitch contour, vibrato and length.
    lastFarmAt: 0,
    farm(kind, volume = 1) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const now = performance.now();
        if (now - this.lastFarmAt < 400) return;
        this.lastFarmAt = now;
        const V = {
            moo:   { notes: [[0, 105], [0.25, 128], [1.1, 92]], dur: 1.15, vib: [3, 2], mouth: [500, 900], q: 2, gain: 0.55 },
            neigh: { notes: [[0, 820], [0.15, 980], [0.9, 380]], dur: 1.0, vib: [11, 70], mouth: [1600, 900], q: 1.5, gain: 0.3, breath: 0.4 },
            oink:  { notes: [[0, 170], [0.1, 135]], dur: 0.13, vib: [0, 0], mouth: [700, 450], q: 2.5, gain: 0.5, breath: 0.6, repeat: 2, gap: 0.17 },
            baa:   { notes: [[0, 360], [0.6, 330]], dur: 0.65, vib: [7, 25], mouth: [1100, 800], q: 2, gain: 0.4, trem: 7 },
            goat:  { notes: [[0, 520], [0.45, 470]], dur: 0.5, vib: [9, 40], mouth: [1400, 1000], q: 2, gain: 0.35, trem: 10 },
            cluck: { notes: [[0, 620], [0.05, 520]], dur: 0.06, vib: [0, 0], mouth: [1400, 1100], q: 3, gain: 0.4, breath: 0.4, repeat: 3, gap: 0.13 },
            crow:  { notes: [[0, 480], [0.15, 760], [0.45, 860], [1.1, 820], [1.45, 560]], dur: 1.5, vib: [6, 15], mouth: [1800, 1300], q: 2, gain: 0.3 }
        }[kind];
        if (!V) return;
        const ctx = this.ctx;
        for (let r = 0; r < (V.repeat || 1); r++) {
            const t = ctx.currentTime + r * (V.gap || 0);
            const osc = ctx.createOscillator();
            osc.type = 'sawtooth';
            V.notes.forEach(([at, f], i) => {
                if (i === 0) osc.frequency.setValueAtTime(f, t);
                else osc.frequency.linearRampToValueAtTime(f, t + at);
            });
            if (V.vib[0]) {
                const lfo = ctx.createOscillator();
                lfo.frequency.value = V.vib[0];
                const depth = ctx.createGain();
                depth.gain.value = V.vib[1];
                lfo.connect(depth).connect(osc.frequency);
                lfo.start(t);
                lfo.stop(t + V.dur);
            }
            const mouth = ctx.createBiquadFilter();
            mouth.type = 'bandpass';
            mouth.Q.value = V.q;
            mouth.frequency.setValueAtTime(V.mouth[0], t);
            mouth.frequency.linearRampToValueAtTime(V.mouth[1], t + V.dur);
            const env = ctx.createGain();
            env.gain.setValueAtTime(0.0001, t);
            env.gain.exponentialRampToValueAtTime(V.gain * volume, t + Math.min(0.06, V.dur * 0.3));
            env.gain.setValueAtTime(V.gain * volume, t + V.dur * 0.75);
            env.gain.exponentialRampToValueAtTime(0.0001, t + V.dur);
            let out = env;
            if (V.trem) {
                // Bleating wobble in loudness
                const trem = ctx.createGain();
                trem.gain.value = 0.6;
                const tl = ctx.createOscillator();
                tl.frequency.value = V.trem;
                const td = ctx.createGain();
                td.gain.value = 0.4;
                tl.connect(td).connect(trem.gain);
                tl.start(t);
                tl.stop(t + V.dur);
                env.connect(trem);
                out = trem;
            }
            osc.connect(mouth).connect(env);
            out.connect(this.master);
            osc.start(t);
            osc.stop(t + V.dur + 0.02);
            if (V.breath) {
                if (!this.noiseBuffer) {
                    const len = Math.floor(ctx.sampleRate * 0.3);
                    this.noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
                    const d = this.noiseBuffer.getChannelData(0);
                    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
                }
                const n = ctx.createBufferSource();
                n.buffer = this.noiseBuffer;
                n.loop = true;
                const ng = ctx.createGain();
                ng.gain.value = V.breath;
                n.connect(ng).connect(mouth);
                n.start(t);
                n.stop(t + V.dur);
            }
        }
    },

    // Frog call: a quick buzzy "rib-bit" (pitch > 1 = small dart frog trill)
    ribbit(pitch = 1) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const ctx = this.ctx;
        const parts = pitch > 1.2 ? 6 : 2;
        for (let i = 0; i < parts; i++) {
            const t = ctx.currentTime + i * (pitch > 1.2 ? 0.05 : 0.14);
            const dur = pitch > 1.2 ? 0.03 : 0.09;
            const o = ctx.createOscillator();
            o.type = 'sawtooth';
            o.frequency.setValueAtTime(260 * pitch, t);
            o.frequency.linearRampToValueAtTime(320 * pitch, t + dur);
            const am = ctx.createGain();
            am.gain.value = 0.5;
            const lfo = ctx.createOscillator();
            lfo.frequency.value = 45;
            const ld = ctx.createGain();
            ld.gain.value = 0.5;
            lfo.connect(ld).connect(am.gain);
            const f = ctx.createBiquadFilter();
            f.type = 'bandpass';
            f.frequency.value = 900 * pitch;
            f.Q.value = 2;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.4, t + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            o.connect(am).connect(f).connect(g).connect(this.master);
            o.start(t); lfo.start(t);
            o.stop(t + dur + 0.01); lfo.stop(t + dur + 0.01);
        }
    },

    // Cricket chirp: a few very short high pulses
    lastChirpAt: 0,
    chirp() {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const now = performance.now();
        if (now - this.lastChirpAt < 800) return;
        this.lastChirpAt = now;
        const ctx = this.ctx;
        for (let i = 0; i < 4; i++) {
            const t = ctx.currentTime + i * 0.035;
            const o = ctx.createOscillator();
            o.type = 'sine';
            o.frequency.value = 4400;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.06, t + 0.004);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
            o.connect(g).connect(this.master);
            o.start(t);
            o.stop(t + 0.03);
        }
    },

    // Cupboard door: a short wooden creak and a soft knock
    creak() {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const ctx = this.ctx, t = ctx.currentTime;
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(140, t);
        o.frequency.linearRampToValueAtTime(220, t + 0.18);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = 900;
        f.Q.value = 6;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.12, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        o.connect(f).connect(g).connect(this.master);
        o.start(t);
        o.stop(t + 0.25);
        const k = ctx.createOscillator();
        k.frequency.setValueAtTime(180, t + 0.2);
        k.frequency.exponentialRampToValueAtTime(90, t + 0.28);
        const kg = ctx.createGain();
        kg.gain.setValueAtTime(0.0001, t + 0.2);
        kg.gain.exponentialRampToValueAtTime(0.25, t + 0.205);
        kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        k.connect(kg).connect(this.master);
        k.start(t + 0.2);
        k.stop(t + 0.32);
    },

    // Spray bottle: a soft "psst" of filtered noise
    spray() {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const ctx = this.ctx, t = ctx.currentTime;
        if (!this.noiseBuffer) {
            const len = Math.floor(ctx.sampleRate * 0.3);
            this.noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
            const d = this.noiseBuffer.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        }
        const n = ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const f = ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.value = 3000;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        n.connect(f).connect(g).connect(this.master);
        n.start(t);
        n.stop(t + 0.25);
    },

    // Hiss: a sharp burst of breathy high-pitched noise
    hiss() {
        if (!this.ready(350)) return;
        const ctx = this.ctx, t = ctx.currentTime;
        const seconds = 0.7;
        const length = Math.floor(ctx.sampleRate * seconds);
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const highpass = ctx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.value = 2500;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.5, t + 0.04);
        env.gain.setValueAtTime(0.5, t + 0.25);
        env.gain.exponentialRampToValueAtTime(0.0001, t + seconds);

        noise.connect(highpass).connect(env).connect(this.master);
        noise.start(t);
        noise.stop(t + seconds);
    },

    // Purr: low rumbling noise pulsing ~25 times a second, swelling in and out
    // with each breath
    purr(seconds = 2.5) {
        if (!this.ready(1500)) return;
        const ctx = this.ctx, t = ctx.currentTime;

        const length = Math.floor(ctx.sampleRate * seconds);
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 280;

        // Fast pulsing: gain driven by a ~25 Hz oscillator
        const pulse = ctx.createGain();
        pulse.gain.value = 0.5;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 23 + Math.random() * 4;
        const lfoDepth = ctx.createGain();
        lfoDepth.gain.value = 0.5;
        lfo.connect(lfoDepth).connect(pulse.gain);

        // Breathing: swell in, dip, swell again, fade out
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.9, t + seconds * 0.2);
        env.gain.linearRampToValueAtTime(0.45, t + seconds * 0.5);
        env.gain.linearRampToValueAtTime(0.9, t + seconds * 0.7);
        env.gain.linearRampToValueAtTime(0.0001, t + seconds);

        noise.connect(lowpass).connect(pulse).connect(env).connect(this.master);
        noise.start(t);
        lfo.start(t);
        noise.stop(t + seconds);
        lfo.stop(t + seconds);
    }
};

// Sound on/off button in the top-left corner of the menu bar
function createSoundButton(scene) {
    const btn = scene.add.text(30, 30, CatSounds.muted ? '🔇' : '🔊', { fontSize: '26px' });
    if (typeof soundButton !== 'undefined') soundButton = btn;     // the title screen's options (title.js)
    btn.setOrigin(0.5);
    btn.setDepth(1001);
    btn.setScrollFactor(0);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerdown', () => {
        CatSounds.unlock();
        CatSounds.setMuted(!CatSounds.muted);
        btn.setText(CatSounds.muted ? '🔇' : '🔊');
        if (!CatSounds.muted) CatSounds.meow(1); // let the player hear it's on
    });

    // Start audio on the first interaction (browsers block it before that)
    scene.input.once('pointerdown', () => CatSounds.unlock());
    scene.input.keyboard.once('keydown', () => CatSounds.unlock());
    // Any click or key anywhere (buttons stop Phaser's own event; owner heard no animals)
    for (const ev of ['pointerdown', 'keydown', 'touchstart']) window.addEventListener(ev, () => CatSounds.unlock(), true);
}
