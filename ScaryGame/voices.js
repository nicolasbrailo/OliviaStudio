// ===========================
// 🗣️ VOICES: the owner chooses how Galaxy and Pluto sound
// ===========================
// Owner: "could you send me a link to decide plutos and galaxys voices", and then the links made no sound: "i click on
// them and i cant hear it". So it is a page in the game: 🐾 Pets > 🗣️ Voices. Tap a name = you hear it and it is
// chosen, everywhere in the game. Store 'voices' = { galaxy: [voice, speed], pluto: [voice, speed] }.
const VOICE_PICK = {
    galaxy: { name: CAT_NAME, words: 'Hello, I am Galaxy. You may scratch my ear now.', list: [['ljspeech', 'LJ'], ['kristin', 'Kristin'], ['lessac', 'Lessac'], ['hfc_female', 'Fiona'], ['kathleen', 'Kathleen'], ['amy', 'Amy (Suzy)']], now: () => GIRL.voice },
    pluto: { name: DOG_NAME, words: 'Hello, I am Pluto. Can we play with the ball now?', list: [['ryan', 'Ryan (Cody)'], ['kusal', 'Kusal'], ['danny', 'Danny'], ['sam', 'Sam'], ['john', 'John'], ['alan', 'Alan']], now: () => PLUTO_MAN.voice }
}, VOICE_SPEED = [['🐢', 0.87], ['🙂', 1], ['🐇', 1.2]];
// The chapters use these same objects, so one change is enough
function useVoices() { const V = store.get('voices', {}); for (const [k, row] of [['galaxy', ANIMAL_SKIN[CAT_NAME]], ['pluto', MASKS.find(M => M.n === DOG_NAME)]]) if (V[k]) { const [v, rate] = V[k]; Object.assign(VOICE_PICK[k].now(), { v, rate }); row.v = [v, rate]; } }
useVoices();

function openVoices(scene) {
    const D = 5400, bits = [dimScreen(scene, D, 0.98)], put = (o, d = 2) => { o.setScrollFactor(0).setDepth(D + d); bits.push(o); return o; }, text = (x, y, s, size, col = '#ffd76a') => put(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 4, padding: { x: 3, y: 4 } }).setOrigin(0.5), 3), g = put(scene.add.graphics(), 1); let turn = 0;
    text(400, 34, '🗣️ Tap a name and listen!', '28px'); const note = text(270, 556, '', '17px', '#eae4d8').setWordWrapWidth(480), keys2 = Object.keys(VOICE_PICK), X = i => 204 + i * 392, marks = []; plutoManTex(scene); const pics = [galaxyTex(scene), 'plutoMan'].map((t, i) => put(scene.add.sprite(X(i) - 118, 156, t, 0).setOrigin(0.5, 1).setScale(1.9)));
    const show = () => { g.clear(); keys2.forEach((k, i) => g.fillStyle(0x1c1628, 1).fillRoundedRect(X(i) - 188, 62, 376, 450, 18)); marks.forEach(([k, what, b]) => { const V = VOICE_PICK[k].now(), on = typeof what === 'string' ? V.v === what : Math.abs(V.rate - what) < 0.07; b.setAlpha(on ? 1 : 0.55); if (on) g.fillStyle(0x8af0a8, 1).fillRoundedRect(b.x - b.width / 2 - 6, b.y - b.height / 2 - 6, b.width + 12, b.height + 12, 18); }); };
    const hear = k => { const P = VOICE_PICK[k], me = ++turn, pic = pics[keys2.indexOf(k)]; if (Sounds.muted) { note.setText('🔇 The sound of the game is OFF. Tap 🔊 Sound on!'); return; } claimSound(); stopSpeech(); Sounds.unlock(); note.setText('👂 Wait a moment...'); voiceBuffer({ name: P.name, voice: P.now() }, P.words).then(buf => { if (me !== turn || !note.active) return; if (!buf) { note.setText('This voice does not work here. Try another one!'); return; } note.setText(`🔊 "${P.words}"`); pic.setFrame(3); playVoice(buf, P.now().rate, () => { if (pic.active) pic.setFrame(0); }); }); };
    const pick = (k, v, rate) => { store.set('voices', { ...store.get('voices', {}), [k]: [v, rate] }); useVoices(); skinKey = ''; Sounds.click(); show(); hear(k); };
    keys2.forEach((k, i) => { const P = VOICE_PICK[k]; text(X(i) + 40, 112, P.name, '30px'); P.list.forEach(([v, name], n) => marks.push([k, v, put(bigButton(scene, X(i) + (n % 2 ? 92 : -92), 206 + Math.floor(n / 2) * 76, name, () => pick(k, v, P.now().rate), { w: 168, h: 58, fontSize: '18px', color: i ? 0x8a5a1e : 0x4a3a9a }), 4)])); VOICE_SPEED.forEach(([e, r], n) => marks.push([k, r, put(bigButton(scene, X(i) + (n - 1) * 118, 456, `${e} ${['Slow', 'Middle', 'Fast'][n]}`, () => pick(k, P.now().v, r), { w: 104, h: 58, fontSize: '15px', color: 0x2a6a7a }), 4)])); });
    put(bigButton(scene, 600, 556, Sounds.muted ? '🔇 Sound on' : '🔊', () => { if (Sounds.muted) { Sounds.setMuted(false); note.setText('🔊 The sound is on. Tap a name!'); } }, { w: 130, h: 52, fontSize: '15px', color: 0x3a6a4a }), 4); put(bigButton(scene, 724, 556, '⬅ Back', () => { turn++; stopSpeech(); bits.forEach(b => b.destroy()); }, { w: 104, h: 52, fontSize: '16px', color: 0x6a6a78 }), 4); show();
}
