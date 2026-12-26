// ---------------------------------------------------------------------------
// Background music (owner asked: "when you join the game play lively guitar
// music"). No audio files: a plucked-string guitar made with the
// Karplus-Strong method (a burst of noise fed round a short delay that loses
// a little each time: sounds like a real string), strumming a bouncy
// G - D - Em - C at 128 bpm, a bass note on beats 1 and 3, and a little
// pentatonic melody on top that changes every few times round.
// Starts with the first click/key (browsers block sound before that), goes
// through CatSounds.master so 🔊 mutes it, quieter while someone talks.
// 🎸 Music On/Off in both Options menus, saved in giveAHomeRehome.music.
// ---------------------------------------------------------------------------

const MUSIC_KEY = 'giveAHomeRehome.music';
const MUSIC_BPM = 128;
const MUSIC_VOLUME = 0.22;
// Guitar chord shapes as MIDI notes, low string first
const MUSIC_CHORDS = [
    { name: 'G', notes: [43, 47, 50, 55, 59, 67], bass: 43 },
    { name: 'D', notes: [50, 57, 62, 66], bass: 38 },
    { name: 'Em', notes: [40, 47, 52, 55, 59, 64], bass: 40 },
    { name: 'C', notes: [48, 52, 55, 60, 64], bass: 36 }
];
// Strum on these eighth notes of each bar: down, down-up, up-down-up
const MUSIC_STRUM = [[0, 'd'], [2, 'd'], [3, 'u'], [5, 'u'], [6, 'd'], [7, 'u']];
const MUSIC_SCALE = [67, 69, 71, 74, 76, 79, 81];      // G major pentatonic, up high

let music = { on: true, ctx: null, gain: null, cache: {}, next: 0, step: 0, timer: null, tune: [], loops: 0 };
try { music.on = localStorage.getItem(MUSIC_KEY) !== '0'; } catch (e) { /* keep it on */ }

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

// A little tune for 4 bars: one note (or a rest) every eighth
function newTune() {
    const tune = [];
    let i = 2 + Math.floor(Math.random() * 3);
    for (let n = 0; n < 32; n++) {
        if (Math.random() < 0.42 || n % 8 === 7) { tune.push(null); continue; }
        i = Phaser.Math.Clamp(i + Math.floor(Math.random() * 5) - 2, 0, MUSIC_SCALE.length - 1);
        tune.push(MUSIC_SCALE[i]);
    }
    return tune;
}

function startMusic() {
    const ctx = CatSounds.ctx;
    if (!music.on || music.timer || !ctx || !CatSounds.master) return;
    music.ctx = ctx;
    if (!music.gain) { music.gain = ctx.createGain(); music.gain.gain.value = MUSIC_VOLUME; music.gain.connect(CatSounds.master); }
    music.tune = newTune();
    music.next = ctx.currentTime + 0.15; music.step = 0;
    music.timer = setInterval(scheduleMusic, 90);
}
function stopMusic() {
    if (music.timer) { clearInterval(music.timer); music.timer = null; }
    if (music.gain) { const g = music.gain; g.gain.setTargetAtTime(0, music.ctx.currentTime, 0.1); music.gain = null; setTimeout(() => g.disconnect(), 800); }
}
function setMusic(on) {
    music.on = on;
    try { localStorage.setItem(MUSIC_KEY, on ? '1' : '0'); } catch (e) { /* ignore */ }
    if (on) { CatSounds.unlock(); startMusic(); } else stopMusic();
}

// Plays the next ~0.3 s of music ahead of time, so it never stutters
function scheduleMusic() {
    const ctx = music.ctx;
    if (!ctx || !music.gain || ctx.state !== 'running') return;
    const eighth = 60 / MUSIC_BPM / 2;
    // quieter while someone is talking (voice.js)
    const talking = typeof speechBusy !== 'undefined' && speechBusy;
    music.gain.gain.setTargetAtTime(talking ? MUSIC_VOLUME * 0.45 : MUSIC_VOLUME, ctx.currentTime, 0.2);
    if (music.next < ctx.currentTime) music.next = ctx.currentTime + 0.05;    // was asleep (tab in the background)
    while (music.next < ctx.currentTime + 0.3) {
        const at = music.next, s = music.step, bar = Math.floor(s / 8) % 4, e = s % 8, chord = MUSIC_CHORDS[bar];
        // strum: the strings one after another (down = low to high, up = high to low)
        const hit = MUSIC_STRUM.find(h => h[0] === e);
        if (hit) {
            const strings = hit[1] === 'd' ? chord.notes : chord.notes.slice(-4).reverse();
            strings.forEach((n, i) => pluck(ctx, n, at + i * 0.012, (hit[1] === 'd' ? 0.32 : 0.22) * (e === 0 ? 1.15 : 1), false, eighth * 2.2));
        }
        if (e === 0 || e === 4) pluck(ctx, chord.bass, at, 0.5, false, eighth * 3.5);            // bass
        const note = music.tune[s % 32];
        if (note && s >= 32) pluck(ctx, note, at, 0.34, true, eighth * 1.8);                     // tune joins on the 2nd time round
        music.step++;
        if (music.step % 32 === 0 && ++music.loops % 3 === 0) music.tune = newTune();            // a new tune now and then
        music.next += eighth * (e % 2 ? 0.92 : 1.08);                                            // a little swing
    }
}

// Starts with the first click or key, like the other sounds
['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => {
    if (!music.on || music.timer) return;
    CatSounds.unlock();
    setTimeout(startMusic, 50);
}, true));
