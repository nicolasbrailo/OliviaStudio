// ===========================
// VOICES FOR STELLA AND LEO
// ===========================
// Owner asked: "make Stella have a cute girl voice and Leo a cute boy voice".
// What they say in their bubbles (keeperSay / partnerSay, wrapped below) is
// spoken out loud when you can see them:
// - With a natural speech voice (speechSynthesis; not espeak): a female voice,
//   pitched up and a little quick for Stella; a male voice, pitched up a bit
//   for Leo. Emojis and *actions* are left out; a new line cuts off the old.
// - Only espeak voices (Linux): those are used (owner wanted real words).
// - No voices at all (Firefox on Linux needs speech-dispatcher): cute
//   babble instead: a soft blip per syllable, Stella high, Leo lower, rising
//   at the end of questions and "!" lines.
// Muted with the 🔊 button like every other sound.

// Owner then asked for a witch-school-cartoon feel (not copied from any real
// actor): Stella excited and bouncy (higher, quicker, big jumps up and down,
// extra-high ends), Leo calm and polite (lower, slower, steady, gently falling ends).
const VOICE_STYLE = {
    k: { pitch: 2, rate: 1.15, base: 680, female: true, vary: 0.45, len: 0.06, gap: 0.012, endUp: 1.3, bounce: true },
    p: { pitch: 1.1, rate: 0.94, base: 290, female: false, vary: 0.12, len: 0.095, gap: 0.03, endUp: 1.05, bounce: false }
};
let voiceList = [];

function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const all = speechSynthesis.getVoices();
    voiceList = all.filter(v => /^en/i.test(v.lang));
    if (!voiceList.length) voiceList = all;
}
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

function pickVoice(female) {
    // espeak-ng (speech-dispatcher on Linux) sounds robotic: babble is cuter
    // Owner asked them to "actually say words": nicer voices first, but the
    // robotic espeak ones (Linux speech-dispatcher) are used too, never babble
    let nice = voiceList.filter(v => !/\+|espeak|speechd|^english|^en-|^en_/i.test(v.name));
    if (!nice.length) {
        if (!voiceList.length) return null;
        const gb = voiceList.filter(v => /gb|great britain|uk/i.test(v.lang + ' ' + v.name));
        const pool = gb.length ? gb : voiceList;
        const fem = pool.find(v => /female|\+f\d|woman/i.test(v.name)), male = pool.find(v => /\bmale|\+m\d/i.test(v.name.replace(/female/i, '')));
        const v = (female ? fem : male) || pool[0];
        v.robotic = true;
        return v;
    }
    const F = /female|woman|girl|zira|samantha|susan|karen|moira|tessa|fiona|victoria|serena|kate|libby|sonia|jenny|aria|hazel|emma|amy|joanna|salli|kimberly|ivy|f[1-5]\b/i;
    const M = /\bmale|\bman\b|boy|david|daniel|alex|fred|tom|george|ryan|guy|mark|james|brian|matthew|joey|justin|arthur|oliver|m[1-7]\b/i;
    const want = nice.filter(v => female ? F.test(v.name) && !/\bmale/i.test(v.name.replace(/female/i, '')) : M.test(v.name) && !/female/i.test(v.name));
    return want[0] || nice[0];
}

// What's worth saying out loud
function speakable(text) {
    let t = String(text).replace(/\*[^*]*\*/g, ' ')                       // *actions*
        .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}]/gu, ' ')
        .replace(/[♪♥❤️]/g, ' ').replace(/\bz( z)+\b|z z z…?/gi, ' ').replace(/\s+/g, ' ').trim();
    // Stretched words read letter by letter ("Heyyy", "Hiii", "Miaaa" came out as
    // "heiiiiii", owner heard): squash 3+ of a letter, say what OMG/LOL mean
    t = t.replace(/([a-z])\1{2,}/gi, '$1').replace(/\bOMG\b/gi, 'oh my gosh').replace(/\bLOL\b/gi, 'ha ha').replace(/\bBRB\b/gi, 'be right back')
        .replace(/\b[A-Z]{4,}\b/g, w => w.charAt(0) + w.slice(1).toLowerCase());     // SHOUTING words: say them, don't spell them
    return /[a-z]/i.test(t) ? t : '';
}

function canHear(who) {
    if (CatSounds.muted) return false;
    const o = who === 'k' ? keeper : partner;
    if (!o || !o.sprite || !o.sprite.visible) return false;
    if (who === 'k') return o.room === currentRoomKey;
    // Only when he's really here: in the room you're watching, not away (owner heard Leo when he wasn't there)
    return o.room === currentRoomKey && !['shop', 'bath', 'meet', 'holiday'].includes(partnerWhere());
}

function speakAs(who, text, force) {
    const t = speakable(text);
    if (!t || CatSounds.muted || (!force && !canHear(who))) return;     // muted: nobody talks, ever
    const S = VOICE_STYLE[who];
    // Owner: "no robotic voice". A voice picked on voices.html, or no natural
    // browser voice: the game's server speaks (real-person Piper voices only)
    let v = 'speechSynthesis' in window ? pickVoice(S.female) : null;
    if (v && v.robotic) v = null;
    if ((voicePick(who).v || !v) && serverSpeak(who, t, force)) return;
    if (v) {
        try {
            // Take turns (owner asked "nobody talks over each other"): the browser queues
            // lines itself; only drop the backlog if it gets long
            if (speechSynthesis.pending) speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(t);
            u.voice = v;
            u.pitch = S.pitch; u.rate = S.rate; u.volume = 1;
            speechSynthesis.speak(u);
            return;
        } catch (e) { /* fall back to babble */ }
    }
    serverSpeak(who, t, force);       // nothing else: no robot voice, no beeps
}

// ---------- taking turns ----------
// Owner asked: "make it so that nobody talks over each other". Every spoken
// line (real voice or babble) goes into one queue and plays only when the
// one before has finished. A newer line from the same person replaces their
// waiting one, and lines that waited too long (8 s) are dropped so talk
// never lags behind the bubbles.
let speechQ = [], speechBusy = false;
function queueSpeech(item) {
    if (CatSounds.muted || !item.buf) return;       // real voices only: no babble beeps (owner: "no robotic voice")
    item.at = Date.now();
    speechQ = speechQ.filter(o => o.who !== item.who);
    speechQ.push(item);
    while (speechQ.length > 3) speechQ.shift();
    nextSpeech();
}
function nextSpeech() {
    if (speechBusy) return;
    const ctx = CatSounds.ctx;
    speechQ = speechQ.filter(o => Date.now() - o.at < 8000);
    let it = speechQ.shift();
    while (it && !it.force && !canHear(it.who)) it = speechQ.shift();          // they left while waiting their turn
    if (!it || !ctx || CatSounds.muted) return;
    speechBusy = true;
    const done = () => { if (!speechBusy) return; speechBusy = false; ttsNow['src' + it.who] = null; setTimeout(nextSpeech, 180); };   // a little pause between speakers
    if (it.buf) {
        const src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = it.buf; g.gain.value = 1.6;
        src.playbackRate.value = it.rate;
        src.connect(g).connect(CatSounds.master);
        src.onended = done; src.speech = it.who;
        src.start();
        ttsNow['src' + it.who] = src;
        setTimeout(done, (it.buf.duration / it.rate) * 1000 + 500);      // just in case onended never comes
    } else {
        const end = babble(it.who, it.text);
        setTimeout(done, Math.max(0, end - ctx.currentTime) * 1000 + 50);
    }
}

// No speech voices in the browser (Firefox on Linux): the game's own server
// says it (devserver.py /tts, espeak-ng), played through the game's sound so
// the 🔊 button still mutes it. Falls back to babble if the server can't.
let ttsBroken = false, ttsNow = {};
// The voices picked on voices.html: { k: { v, rate }, p: { v, rate } }
function voicePick(who) {
    try { return (JSON.parse(localStorage.getItem('giveAHomeRehome.voices') || '{}') || {})[who] || {}; } catch (e) { return {}; }
}
function serverSpeak(who, text, force) {
    if (ttsBroken || !/^https?:/.test(location.protocol) || !CatSounds.ctx || CatSounds.ctx.state !== 'running') return false;
    const ctx = CatSounds.ctx, ask = Date.now();
    ttsNow[who] = ask;
    const pick = voicePick(who);      // chosen on voices.html
    fetch(`tts?who=${who}&real=1&t=${encodeURIComponent(text.slice(0, 160))}${pick.v ? '&v=' + pick.v : ''}`)
        .then(r => { if (!r.ok) throw new Error('no tts'); return r.arrayBuffer(); })
        .then(b => ctx.decodeAudioData(b))
        .then(buf => {
            if (ttsNow[who] !== ask || CatSounds.muted) return;          // something newer was said
            // younger and cuter (or the speed picked on voices.html); waits its turn
            queueSpeech({ who, buf, force, rate: pick.rate || (who === 'k' ? 1.18 : 1.12) });
        })
        .catch(() => { /* no real voice for this line: stay quiet (never a robot) */ });
    return true;
}

// Little blips, one per syllable (no voices available)
function babble(who, text, ctx = CatSounds.ctx, out = CatSounds.master) {
    if (!ctx || !out) return 0;
    const S = VOICE_STYLE[who];
    const syll = Math.min(14, Math.max(2, (text.match(/[aeiouy]+/gi) || []).length));
    const ask = /\?\s*$/.test(text), excl = /!\s*$/.test(text);
    let t = ctx.currentTime + 0.02;
    for (let i = 0; i < syll; i++) {
        const end = i >= syll - 2;
        const hop = S.bounce ? (i % 2 ? 1.12 : 0.94) : (1 - i * 0.008);        // bouncy up-and-down, or calm and slowly falling
        const f = S.base * hop * (1 + (Math.random() - 0.5) * S.vary) * (end && ask ? 1.35 : end && excl ? S.endUp : end && !S.bounce ? 0.9 : 1);
        const d = S.len + Math.random() * 0.035;
        const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), bp = ctx.createBiquadFilter();
        o.type = 'triangle'; o2.type = 'sine';
        o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (1.06 + Math.random() * 0.08), t + d);
        o2.frequency.setValueAtTime(f * 2, t);
        bp.type = 'bandpass'; bp.frequency.value = f * 2.2; bp.Q.value = 0.8;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(bp); o2.connect(bp); bp.connect(g).connect(out);
        o.start(t); o2.start(t); o.stop(t + d + 0.02); o2.stop(t + d + 0.02);
        t += d + S.gap + (Math.random() < 0.15 ? 0.06 : 0);
    }
    return t;
}

// Away from the house Leo is a walking TownPerson (beach, holiday, meet-ups,
// wedding, hospital, the street…) who talks with townSay: give him his voice
// there too (owner: "it only works when he's in his house")
function isLeoWalker(person) {
    const key = (person && person.sprite && person.sprite.texture && person.sprite.texture.key) || '';
    return person && (person.talkAs === 'partner' || /^(partnerTex|weddingPartner|leoMeetTex)/.test(key));
}
// Elly talks too (owner asked: "make Elly talk like Alba higher"): the Alba
// Piper voice at the Higher speed of voices.html, wherever you can see her
const ELLY_VOICE = { v: 'alba', g: 'k', rate: 1.15 };
function isElly(person) {
    const key = (person && person.sprite && person.sprite.texture && person.sprite.texture.key) || '';
    return !!person && (person.talkAs === 'elly' || key === 'ellyTex');
}
// Any line in a named server voice ({v, g: 'k'|'p' for the babble fallback, rate}), taking turns
function voiceLine(text, V, key) {
    const t = speakable(text), ctx = CatSounds.ctx;
    if (!t || CatSounds.muted) return;
    if (!/^https?:/.test(location.protocol) || !ctx || ctx.state !== 'running') return;
    fetch(`tts?who=${V.g}&real=1&t=${encodeURIComponent(t.slice(0, 160))}&v=${V.v}`)
        .then(r => { if (!r.ok) throw new Error('no tts'); return r.arrayBuffer(); })
        .then(b => ctx.decodeAudioData(b))
        .then(buf => queueSpeech({ who: key, buf, rate: V.rate || 1, force: true }))
        .catch(() => { /* no real voice: quiet */ });
}
// ---------- a real voice for everyone ----------
// Owner asked: "make everyone talk but no robotic voice". Every person gets
// one of the real-person Piper voices, girls' or boys' by their look (sex and
// age saved per texture when it's drawn), the same voice every time; children
// a bit higher and quicker, grandparents slower. Stella (Jenny), Leo (Joe)
// and Elly (Alba) keep theirs.
const GIRL_VOICES = ['amy', 'cori', 'kathleen', 'kristin', 'lessac', 'ljspeech', 'hfc_female', 'southern_english_female'];
const BOY_VOICES = ['alan', 'bryce', 'danny', 'hfc_male', 'john', 'kusal', 'norman', 'reza_ibrahim', 'ryan', 'sam', 'northern_english_male'];
const TEX_LOOK = {};
let directSpeech = false;
(function rememberLooks() {
    const mk = makeKeeperTexture;
    makeKeeperTexture = function (scene, d, key) { if (d && key) TEX_LOOK[key] = { sex: d.sex, age: d.age }; return mk.apply(this, arguments); };
})();
function hashOf(s) { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
function voiceFor(person) {
    if (person._voice) return person._voice;
    if (isElly(person)) return (person._voice = ELLY_VOICE);
    const key = (person.sprite && person.sprite.texture && person.sprite.texture.key) || '';
    const look = TEX_LOOK[key] || TEX_LOOK[key.replace(/_[^_]*$/, '')] || {};
    const id = (person.name || '') + key;
    const sex = person.sex || look.sex || (hashOf(id) % 2 ? 'Female' : 'Male'), age = look.age || 30;
    const list = sex === 'Male' ? BOY_VOICES : GIRL_VOICES;
    const rate = age < 13 ? 1.3 : age < 18 ? 1.18 : age > 65 ? 0.95 : 1.05;
    return (person._voice = { v: list[hashOf(id) % list.length], g: sex === 'Male' ? 'p' : 'k', rate });
}
function personSpeaks(person, text, direct) {
    try {
        if (!person || CatSounds.muted) return;
        if (person === 'cashier') {                       // Mo at the corner shop
            if (currentRoomKey === 'shop' && !roomTransitioning) voiceLine(text, { v: 'john', g: 'p', rate: 1.05 }, 'cashier');
            return;
        }
        if (typeof person !== 'object' || person === keeper || person === partner) return;
        if (typeof isLeoWalker === 'function' && isLeoWalker(person)) return;          // Leo has his own voice
        if (!person.sprite || !person.sprite.visible || roomTransitioning) return;
        if (person.room !== undefined && person.room !== currentRoomKey) return;
        if (!direct && (speechBusy || speechQ.length)) return;                            // chatter only in a quiet moment
        voiceLine(text, voiceFor(person), 'v' + hashOf((person.name || '') + (person.sprite.texture.key || '')));
    } catch (e) { /* never break talking */ }
}

function ellySpeaks(person, text) {
    try {
        if (isElly(person) && person.room === currentRoomKey && person.sprite.visible && !roomTransitioning) voiceLine(text, ELLY_VOICE, 'elly');
    } catch (e) { /* never break talking */ }
}
(function wrapTownSay() {
    const ts = townSay;
    townSay = function (person, text) {
        const r = ts.apply(this, arguments);
        try { if (isLeoWalker(person) && person.room === currentRoomKey && person.sprite.visible) speakAs('p', text, true); } catch (e) { /* never break talking */ }
        return r;
    };
    // Everyone who talks to you through townSay gets a voice
    const ts2 = townSay;
    townSay = function (person, text) { const r = ts2.apply(this, arguments); personSpeaks(person, text, true); return r; };
    // Bubbles everywhere else go through noteTalk: Elly's visits, Rosa, Priya,
    // Dot, adopters, the cashier (said to you: always heard) and people's
    // chatter as they walk about (only when nobody else is talking)
    const nt = noteTalk;
    noteTalk = function (who, text) { personSpeaks(who, text, directSpeech || isElly(who)); return nt.apply(this, arguments); };
    for (const name of ['rosaSay', 'carerSay', 'cleanerSay', 'adopterSay', 'cashierSay']) {
        const f = window[name];
        if (typeof f !== 'function') continue;
        window[name] = function () { directSpeech = true; try { return f.apply(this, arguments); } finally { directSpeech = false; } };
    }
})();

// Speak whatever goes into their speech bubbles
(function wrapSay() {
    const ks = keeperSay, ps = partnerSay;
    keeperSay = function (text, time) { const r = ks.apply(this, arguments); speakAs('k', text); return r; };
    partnerSay = function (text, time) { const r = ps.apply(this, arguments); speakAs('p', text); return r; };
})();
