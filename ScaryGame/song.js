// ===========================
// THE DOLL'S SONG (in the hospital)
// ===========================
// Owner asked: "make a hospital where you enter and you hear a song from the
// doll". Rooms with song: true. The doll is always there, the song starts as
// you come in: an original slow waltz on a music box, and the doll says the
// words in her real voice (jenny_dioco). Go too close: the song stops dead and
// she is gone, until you come into a hospital room again.
// Notes are scheduled 0.3 s ahead from update(), so pausing stops the song.

const DOLL_VOICE = { name: 'Doll', voice: { v: 'jenny_dioco', rate: 1.15 } };
const SONG_BEAT = 0.5;         // seconds
// One entry per beat, 3 beats to a bar, 16 bars; 0 = let it ring
const SONG_TUNE = [
    76, 0, 72, 69, 0, 0, 71, 72, 74, 71, 0, 0,
    72, 0, 69, 65, 0, 0, 68, 69, 71, 64, 0, 0,
    76, 0, 77, 76, 0, 72, 74, 0, 72, 71, 0, 0,
    72, 71, 69, 68, 0, 71, 69, 0, 0, 0, 0, 0];
const SONG_BASS = [57, 57, 52, 52, 53, 53, 52, 52, 57, 57, 50, 52, 53, 52, 57, 57];
const SONG_WORDS = ['Night night, I see you are scared tonight.', 'But be calm, and I\'ll be happy, happy, happy...']      /* the owner's own words */;
let song = { on: false, gain: null, step: 0, next: 0, hushed: false };

function chime(midi, at, vol) {
    const ctx = Sounds.ctx, f = 440 * Math.pow(2, (midi - 69) / 12);
    for (const [mult, v, len] of [[1, 1, 1.9], [2, 0.25, 1.1], [5.4, 0.12, 0.25]]) {      // a slightly sour little bell
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f * mult; o.detune.value = Math.random() * 24 - 12;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(vol * v, at + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, at + len);
        o.connect(g).connect(song.gain);
        o.start(at); o.stop(at + len + 0.05);
    }
}

function stopSong() {
    song.on = false;
    if (song.gain) { const g = song.gain; g.gain.setTargetAtTime(0, Sounds.ctx.currentTime, 0.04); setTimeout(() => g.disconnect(), 500); song.gain = null; }
    for (let i = speechQ.length - 1; i >= 0; i--) if (speechQ[i].who === 'Doll') speechQ.splice(i, 1);
}

function updateSong(scene) {
    const atHome = dollHome && player.room === 'flat';
    const here = (atHome || (ROOMS[player.room].song && phase !== 'morning')) && doll.g.visible && !winT && !song.hushed;
    if (!here) { if (song.on) stopSong(); return; }
    const ctx = Sounds.ctx;
    if (!ctx || ctx.state !== 'running') return;
    if (!song.on) {
        song.on = true; song.step = 0; song.next = ctx.currentTime + 0.6;
        song.gain = ctx.createGain(); song.gain.gain.value = 0.9; song.gain.connect(Sounds.master);
    }
    doll.g.setAngle(Math.sin(scene.time.now / 480) * 7);          // she sways to it
    song.gain.gain.setTargetAtTime(speechBusy ? 0.4 : 0.9, ctx.currentTime, 0.15);        // softer under the words
    if (song.next < ctx.currentTime) song.next = ctx.currentTime + 0.05;       // was paused
    while (song.next < ctx.currentTime + 0.3) {
        const n = song.step % SONG_TUNE.length, bar = Math.floor(n / 3), round = Math.floor(song.step / SONG_TUNE.length);
        const slow = SONG_BEAT * (1 + round * 0.06);              // the music box winds down...
        if (SONG_TUNE[n]) {
            chime(SONG_TUNE[n], song.next, 0.2);
            floatText(scene, doll.g.x + (n % 2 ? 12 : -12), doll.g.y - 46, n % 2 ? '♪' : '♫', '#d9b8ff');
        }
        if (n % 3 === 0) chime(SONG_BASS[bar], song.next, 0.11);
        if (n % 24 === 2 && !talking.on && !fright && !bomb) {
            const line = SONG_WORDS[n / 24 | 0];
            speak({ ...DOLL_VOICE, room: player.room }, line);
            if (captionFrames <= 0) caption(`♪ ${line} ♪`, 300);
        }
        song.next += slow;
        song.step++;
        if (song.step >= SONG_TUNE.length * 4) song.step = 0;     // ...and somebody winds it up again
    }
    // too close
    if (!talking.on && !fright && !bomb && Math.hypot(doll.gx - player.gx, doll.gy - player.gy) < 1.4) {
        song.hushed = true;
        stopSong();
        if (atHome) { doll.g.setAngle(0); dollSecret(); return; }
        if (phase === 'dream' && !warned) { doll.g.setAngle(0); dollWarns(); return; }
        doll.g.setVisible(false).setAngle(0);
        Sounds.pop();
        caption('Oh! She is shy. She will sing again soon.', 200);
    }
}
