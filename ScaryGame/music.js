// ---------------------------------------------------------------------------
// Background music: a quiet low hum that slowly swells, with a gentle
// music box playing a few notes now and then. (The last game's lively
// guitar is in ~/src/GiveAHomeRehome/music.js.) No audio files: oscillators
// for the hum, Karplus-Strong plucked strings for the music box.
// Goes through Sounds.master so 🔊 mutes it; quieter while someone talks.
// On/Off in Options, saved as store 'music'.
// The owner chose a real song for each place (SONGS, by Kevin MacLeod, CC BY
// 4.0: keep his credit in the game). Files go in assets/music/; while one is
// missing, that place keeps the hum. Songs fade over when you change place.
// ---------------------------------------------------------------------------

const MUSIC_VOLUME = 0.3;
const MUSIC_SCALE = [67, 69, 72, 74, 76, 79, 81];      // C major pentatonic, up high: calm

const SONGS = { hospital: 'Evening of Chaos', house: 'The House of Leaves', outside: 'Night Break' };
const songPlace = () => { const R = ROOMS[currentRoomKey]; return titleOpen || R.day || (bonus && bonus.quiet) ? null : !R.city ? 'house' : R.indoor ? 'hospital' : 'outside'; };
const placeSongs = {};         // place -> { el, gain, ok, off }

let music = { on: store.get('music', true), ctx: null, gain: null, cache: {}, next: 0, hush: 0 /* silent until then */, near: 1 /* louder when the crawler, who plays it, is close */, timer: null, hum: [] };

// One plucked string (cached per note)
function pluckBuffer(ctx, midi, bright) {
    const key = midi + (bright ? 'b' : '');
    if (music.cache[key]) return music.cache[key];
    const sr = ctx.sampleRate, f = 440 * Math.pow(2, (midi - 69) / 12), N = Math.max(2, Math.round(sr / f));
    const len = Math.floor(sr * 1.6), buf = ctx.createBuffer(1, len, sr), out = buf.getChannelData(0);
    const ring = new Float32Array(N);
    let last = 0;
    for (let i = 0; i < N; i++) { const r = Math.random() * 2 - 1; last = bright ? r : (r + last) / 2; ring[i] = last; }   // softer pick for chords
    const decay = midi < 50 ? 0.996 : 0.994;
    for (let i = 0, p = 0; i < len; i++) {
        const nx = (p + 1) % N, v = ring[p];
        out[i] = v;
        ring[p] = decay * 0.5 * (v + ring[nx]);
        p = nx;
    }
    for (let i = 0; i < 64 && i < len; i++) out[i] *= i / 64;     // no click at the start
    music.cache[key] = buf;
    return buf;
}
function pluck(ctx, midi, at, vol, bright, len = 1.4) {
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = pluckBuffer(ctx, midi, bright);
    g.gain.setValueAtTime(vol, at);
    g.gain.setTargetAtTime(0, at + len * 0.6, len * 0.25);        // let go of the string
    src.connect(g).connect(music.gain);
    src.start(at); src.stop(at + len + 0.3);
}

function startMusic() {
    const ctx = Sounds.ctx;
    if (!music.on || music.timer || !ctx || !Sounds.master) return;
    music.ctx = ctx;
    music.gain = ctx.createGain(); music.gain.gain.value = MUSIC_VOLUME; music.gain.connect(Sounds.master);
    const f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), amt = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0.14;
    lfo.frequency.value = 0.07; amt.gain.value = 130; lfo.connect(amt).connect(f.frequency);
    music.humGain = ctx.createGain(); f.connect(g).connect(music.humGain).connect(music.gain);
    music.hum = [55, 82.4, 110, 130.8].map((hz, i) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz; o.detune.value = i * 5; o.connect(f); o.start(); return o; });
    lfo.start(); music.hum.push(lfo);
    music.next = ctx.currentTime + 3;
    music.timer = setInterval(scheduleMusic, 200);
}
function stopMusic() {
    for (const k of Object.keys(placeSongs)) { placeSongs[k].el.pause(); placeSongs[k].gain.disconnect(); delete placeSongs[k]; }
    if (music.timer) { clearInterval(music.timer); music.timer = null; }
    if (music.gain) {
        const g = music.gain, hum = music.hum;
        g.gain.setTargetAtTime(0, music.ctx.currentTime, 0.1); music.gain = null;
        setTimeout(() => { hum.forEach(o => o.stop()); g.disconnect(); }, 800);
    }
}
// Fade to the song of the place you are in; true while a real song plays
function updatePlaceSong(ctx) {
    const now = songPlace();
    if (now && !placeSongs[now]) {
        const el = new Audio(`assets/music/${encodeURIComponent(SONGS[now])}.mp3`), P = placeSongs[now] = { el, gain: ctx.createGain(), ok: false, off: 0 };
        el.loop = true; P.gain.gain.value = 0;
        el.addEventListener('playing', () => { P.ok = true; });
        ctx.createMediaElementSource(el).connect(P.gain).connect(music.gain);
    }
    for (const [k, P] of Object.entries(placeSongs)) {
        if (P.el.error) continue;               // no such file: the hum stays
        P.gain.gain.setTargetAtTime(k === now ? 1 : 0, ctx.currentTime, 0.7);
        P.off = k === now ? 0 : P.off + 1;
        if (k === now && P.el.paused) P.el.play().catch(() => {});
        else if (P.off > 20 && !P.el.paused) P.el.pause();        // 4 s after you left
    }
    const real = !!now && placeSongs[now].ok && !placeSongs[now].el.error;
    music.humGain.gain.setTargetAtTime(real ? 0 : 1, ctx.currentTime, 0.7);
    return real;
}
function setMusic(on) {
    music.on = on;
    store.set('music', on);
    if (on) { Sounds.unlock(); startMusic(); } else stopMusic();
}

// Every few seconds: 3-5 slow music-box notes
function scheduleMusic() {
    const ctx = music.ctx, singing = song.on;           // quieter for the doll's song (song.js)
    if (!ctx || !music.gain || ctx.state !== 'running' || Sounds.held) return;
    music.gain.gain.setTargetAtTime(ctx.currentTime < music.hush ? 0 : singing ? MUSIC_VOLUME * 0.3 : speechBusy ? MUSIC_VOLUME * 0.45 : MUSIC_VOLUME * music.near, ctx.currentTime, 0.2);
    if (updatePlaceSong(ctx)) return;
    if (singing || ctx.currentTime < music.next) return;
    let i = Math.floor(Math.random() * MUSIC_SCALE.length), at = ctx.currentTime + 0.1;
    for (let n = 3 + Math.floor(Math.random() * 3); n > 0; n--) {
        pluck(ctx, MUSIC_SCALE[i], at, 0.3, true, 1.5);
        i = Phaser.Math.Clamp(i + Math.floor(Math.random() * 5) - 2, 0, MUSIC_SCALE.length - 1);
        at += 0.55 + Math.random() * 0.25;
    }
    music.next = at + 5 + Math.random() * 7;
}

// Starts with the first click or key, like the other sounds
['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => {
    if (!music.on || music.timer) return;
    Sounds.unlock();
    setTimeout(startMusic, 50);
}, true));
