// ===========================
// VOICES (real-person speech, never robotic)
// ===========================
// say(person, text) shows a bubble (ui.js) and speaks it. Speech comes from
// devserver.py GET /tts?v=<voice>&t=<text>, which runs Piper (offline neural
// voices in ~/.local/share/gahr-voices, `make voices`). If Piper or the voice
// is missing the server answers 404 and the line is simply not spoken:
// no robot voices, no beeps (the owner disliked both).
//
// Lessons from the last game, built in here:
// - People take turns: every line goes into speechQ and plays only after the
//   one before has finished (180 ms gap). A newer line from the same person
//   replaces their waiting one; lines that waited over 8 s are dropped.
// - Only people you can see are heard (canHear: same room as the camera).
// - Emojis, *actions* and stretched words ("Heyyy" → "Hey") are cleaned up
//   before speaking: Piper spells odd words letter by letter.
// - Mute (🔊) silences voices too: Sounds.master, and the queue is emptied.
// - The browser's own speechSynthesis is NOT used: on Linux Firefox it is
//   missing or a robotic espeak voice.
//
// Voices (short names = the Piper model's middle part, see `make voices`):
//   girls: amy, cori, kathleen, kristin, lessac, ljspeech, alba, jenny_dioco,
//          hfc_female, southern_english_female
//   boys:  alan, bryce, danny, hfc_male, john, joe, kusal, norman,
//          reza_ibrahim, ryan, sam, northern_english_male
// rate = playback speed: 1.15-1.3 sounds younger/higher, 0.95 older.

const GIRL_VOICES = ['amy', 'cori', 'kathleen', 'kristin', 'lessac', 'ljspeech', 'hfc_female', 'southern_english_female'];
const BOY_VOICES = ['alan', 'bryce', 'danny', 'hfc_male', 'john', 'kusal', 'norman', 'reza_ibrahim', 'ryan', 'sam', 'northern_english_male'];

const speechQ = [];
let speechBusy = false;

function hashOf(s) { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }

// The same voice every time for the same person (unless they set .voice)
function voiceFor(person) {
    if (person.voice) return person.voice;
    const list = person.sex === 'boy' ? BOY_VOICES : GIRL_VOICES;
    const age = person.age || 30;
    const rate = age < 13 ? 1.3 : age < 18 ? 1.18 : age > 65 ? 0.95 : 1.05;
    return (person.voice = { v: list[hashOf(person.name || '') % list.length], rate });
}

// What's worth saying out loud
function speakable(text) {
    let t = String(text).replace(/\*[^*]*\*/g, ' ')
        .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}]/gu, ' ')
        .replace(/[♪♥]/g, ' ').replace(/\s+/g, ' ').trim();
    t = t.replace(/([a-z])\1{2,}/gi, '$1')
        .replace(/\bOMG\b/gi, 'oh my gosh').replace(/\bLOL\b/gi, 'ha ha')
        .replace(/\b[A-Z]{4,}\b/g, w => w.charAt(0) + w.slice(1).toLowerCase());
    return /[a-z]/i.test(t) ? t.slice(0, 160) : '';
}

function canHear(person) {
    return !Sounds.muted && (!person.room || person.room === currentRoomKey);
}

// Speak a line in a person's voice (no bubble: use say() for both)
function speak(person, text) {
    const t = speakable(text);
    const ctx = Sounds.ctx;
    if (!t || !canHear(person) || !ctx || ctx.state !== 'running' || !/^https?:/.test(location.protocol)) return;
    const V = voiceFor(person), who = person.name || '?', ask = Date.now();
    fetch(`tts?v=${encodeURIComponent(V.v)}&t=${encodeURIComponent(t)}`)
        .then(r => { if (!r.ok) throw new Error('no voice'); return r.arrayBuffer(); })
        .then(b => ctx.decodeAudioData(b))
        .then(buf => queueSpeech({ who, person, buf, rate: V.rate, ask }))
        .catch(() => { /* no real voice: stay quiet */ });
}

function queueSpeech(item) {
    if (Sounds.muted || !item.buf) return;
    for (let i = speechQ.length - 1; i >= 0; i--) if (speechQ[i].who === item.who) speechQ.splice(i, 1);
    speechQ.push(item);
    while (speechQ.length > 3) speechQ.shift();
    nextSpeech();
}

function nextSpeech() {
    if (speechBusy) return;
    let item;
    while ((item = speechQ.shift())) {
        if (Date.now() - item.ask < 8000 && canHear(item.person)) break;    // too old, or they left
    }
    if (!item || Sounds.muted) return;
    const ctx = Sounds.ctx, src = ctx.createBufferSource();
    src.buffer = item.buf;
    src.playbackRate.value = item.rate || 1;
    src.connect(Sounds.master);
    speechBusy = true;
    src.onended = () => setTimeout(() => { speechBusy = false; nextSpeech(); }, 180);
    src.start();
}

// Bubble + voice
function say(person, text, ms = 2600) {
    if (typeof showBubble === 'function') showBubble(person, text, ms);
    if (person === player) onlineSaid(text);                 // friends see it too (online.js)
    speak(person, text);
}
