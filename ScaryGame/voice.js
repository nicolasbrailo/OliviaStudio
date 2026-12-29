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
//   replaces their waiting one; lines that waited over 3.5 s are dropped.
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

// What's worth saying out loud. Piper says each sentence on its own and turns
// very short ones ("Hey!", "Shhh.", "EEK!") into long GIBBERISH (the owner
// heard it), so: noises are dropped, short sentences are joined to a
// neighbour, "..." becomes a comma, CAPITALS become normal words.
// The bubble still shows the text as written.
function speakable(text) {
    let t = String(text).replace(/\*[^*]*\*/g, ' ')
        .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}]/gu, ' ')
        .replace(/[♪♥"]/g, ' ').replace(/\bRtyu\b/g, 'Rityoo');          // Captain Rtyu (bonus25.js)
    t = t.replace(/([a-z])\1{2,}/gi, '$1$1')
        .replace(/\bOMG\b/gi, 'oh my gosh').replace(/\bLOL\b/gi, 'ha ha')
        .replace(/\b(sh+|h+m+|huh|phew|aw+|eek|ee+k|sniff|ptoo|achoo|oops)\b[\s.,!?]*/gi, ' ')
        .replace(/\b(\w+)\s*\.\.\.\s*\1\b/gi, '$1')
        .replace(/\s*\.\.\.\s*$/, '.').replace(/\s*\.\.\.\s*/g, ', ')
        .replace(/\b[A-Z]{2,}\b/g, w => w.toLowerCase())
        .replace(/\s+/g, ' ').replace(/^[\s.,!?]+/, '').trim();
    const parts = (t.match(/[^.!?]+[.!?]*/g) || []).map(p => p.trim()).filter(p => /[a-z]/i.test(p)), out = [];
    for (const p of parts) {
        const last = out.length - 1, words = x => x.split(/\s+/).length;
        if (last >= 0 && (words(p) < 5 || words(out[last]) < 5)) out[last] = out[last].replace(/[.!?,]+$/, '') + ', ' + p;
        else out.push(p);
    }
    t = out.join(' ');
    return t ? (t.charAt(0).toUpperCase() + t.slice(1)).slice(0, 160) : '';
}

function canHear(person) {
    return !Sounds.muted && (!person.room || person.room === currentRoomKey);
}

// The sound of a line, fetched once and kept (null if there is no voice)
const voiceCache = new Map();
function voiceBuffer(person, text) {
    const t = speakable(text), V = voiceFor(person), key = V.v + '|' + t, ctx = Sounds.ctx;
    if (!t || !ctx || !/^https?:/.test(location.protocol)) return Promise.resolve(null);
    if (!voiceCache.has(key)) {
        if (voiceCache.size > 150) voiceCache.clear();
        voiceCache.set(key, fetch(`tts?v=${encodeURIComponent(V.v)}&t=${encodeURIComponent(t)}`)
            .then(r => { if (!r.ok) throw new Error('no voice'); return r.arrayBuffer(); })
            .then(b => ctx.decodeAudioData(b))
            .catch(() => { voiceCache.delete(key); return null; }));       // no real voice: stay quiet
    }
    return voiceCache.get(key);
}

// Only ONE voice ever plays. stopSpeech() cuts it, empties the queue, and
// makes sounds that are still loading (older speechGen) never play.
let speechGen = 0, speechSrc = null;
function stopSpeech() {
    speechGen++;
    speechQ.length = 0;
    speechBusy = false;
    if (speechSrc) { const s = speechSrc; speechSrc = null; s.onended = null; s.stop(); }
}
function playVoice(buf, rate, then) {
    const src = Sounds.ctx.createBufferSource(), gen = speechGen;
    src.buffer = buf;
    src.playbackRate.value = rate || 1;
    src.connect(Sounds.master);
    speechSrc = src; speechBusy = true;
    src.onended = () => { speechSrc = null; setTimeout(() => { if (gen === speechGen) { speechBusy = false; then(); } }, 180); };
    src.start();
    // No speakers (owner's dad): in some browsers the sound clock then stands still and a voice never
    // ends, so the talk would wait for it. If the clock has not moved, go on without the voice.
    const from = Sounds.ctx.currentTime, check = () => {
        if (speechSrc !== src) return;
        if (Sounds.held) { setTimeout(check, 1000); return; }
        if (Sounds.ctx.currentTime - from < 0.2) { src.onended = null; speechSrc = null; speechBusy = false; if (gen === speechGen) then(); }
    };
    setTimeout(check, 2500);
}

// A story line (dream.js talk): cuts anything else, then calls
// then('done') when it has been said, or then('none') if it can't be
function sayStory(person, text, then) {
    stopSpeech();
    const ctx = Sounds.ctx, gen = speechGen;
    if (!canHear(person) || !ctx || otherTabPlays || document.hidden) { then('none'); return; }
    // right after the first click the sound may still be starting: give it a second
    const awake = ctx.state === 'running' ? Promise.resolve() : Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 1000))]);
    awake.then(() => voiceBuffer(person, text)).then(buf => {
        if (gen !== speechGen) return;            // the story has moved on
        if (ctx.state !== 'running') buf = null;
        if (buf) playVoice(buf, voiceFor(person).rate, () => then('done')); else then('none');
    });
}

// Small talk (no bubble: use say() for both). Never during a story talk.
function speak(person, text) {
    const ctx = Sounds.ctx, gen = speechGen, ask = Date.now();
    if (talking.on || !speakable(text) || !canHear(person) || !ctx || ctx.state !== 'running') return;
    voiceBuffer(person, text).then(buf => {
        if (buf && gen === speechGen && !talking.on) queueSpeech({ who: person.name || '?', person, buf, rate: voiceFor(person).rate, ask });
    });
}

function queueSpeech(item) {
    if (Sounds.muted) return;
    for (let i = speechQ.length - 1; i >= 0; i--) if (speechQ[i].who === item.who) speechQ.splice(i, 1);
    speechQ.push(item);
    nextSpeech();
}

function nextSpeech() {
    if (speechBusy || Sounds.muted) return;
    let item;
    while ((item = speechQ.shift())) {
        if (Date.now() - item.ask < 3500 && canHear(item.person)) break;    // too late now, or they left
    }
    if (item) playVoice(item.buf, item.rate, nextSpeech);
}

// Bubble + voice
function say(person, text, ms = 2600) {
    if (typeof showBubble === 'function') showBubble(person, text, ms);
    speak(person, text);
}

// Only one game makes sound: a hidden tab goes quiet, and pressing ▶ Play
// silences the game in any other tab or window (two at once = everyone
// talking over each other).
const gameTabs = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(SAVE_PREFIX + 'tabs');
let otherTabPlays = false;
function tabSound() {
    if (!Sounds.ctx) return;
    if (document.hidden || otherTabPlays || Sounds.held) Sounds.ctx.suspend(); else Sounds.ctx.resume();
}
function claimSound() { otherTabPlays = false; if (gameTabs) gameTabs.postMessage('playing'); tabSound(); }
if (gameTabs) gameTabs.onmessage = () => { otherTabPlays = true; stopSpeech(); tabSound(); };
document.addEventListener('visibilitychange', tabSound);
window.addEventListener('pointerdown', () => { if (otherTabPlays) claimSound(); }, true);       // you came back to this one
