// ===========================
// BONUS CHAPTER 33: THE GIRL WITH NO FACE (8 ideas, one story)
// ===========================
// Owner, after 8 ideas: "do all of them".
//  1 the slow mirror (press when it does something that Suzy did not do)   2 lost and
//  found (everything has her name on it)   3 the piano upstairs (which note is wrong?
//  the last time: none)   4 the deep end (move while the pump runs, stand still when
//  the water is flat)   5 one plate too many (what changed in the dark?)   6 the book
//  (writes what the player REALLY did: B.first, B.fails, the seconds)   7 the mask shop
//  (tap the mask that opens its eyes)   8 the last stop (do not wake the sleepers)
// The secret: a girl without a face wants to be somebody. From part 4 on, "Cody" is HER
// with the Cody mask (he says strange things). Then she takes Suzy's face, and the real
// Cody has to choose: he asks what only the player can know. Suzy draws her a face of
// her own. 😱 / 💀: at home, the mirror is still one second late.
// She is "Nobody" until Suzy gives her a name: FACELESS_NAME, the owner picked Aya. HFACE.blank: haunt.js.

const FACELESS_NAME = 'Aya';
BONUS.push('The Girl With No Face');
BRIDGES.push('Everybody has a shadow again. But a face can be stolen too. And somebody in this town never had one.');

Object.assign(ART, {
    // A very old book, open (580 x 330); the words are written on top
    book: s => paintArt(s, 'artBook', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#17110f'], [1, '#2c1f18']]); artGlow(c, 290, 150, 300, '240,190,110', 0.28); artPoly(c, [[24, 34], [290, 22], [556, 34], [566, 312], [290, 322], [14, 312]], '#2f1712');
        for (const k of [0, 1]) { const g = c.createLinearGradient(k ? 290 : 30, 0, k ? 550 : 290, 0); g.addColorStop(k ? 0 : 1, '#8f7c58'); g.addColorStop(k ? 0.16 : 0.84, '#d8c69c'); g.addColorStop(k ? 1 : 0, '#b7a274'); c.fillStyle = g; c.beginPath(); c.moveTo(290, 38); c.quadraticCurveTo(k ? 420 : 160, 14, k ? 546 : 34, 44); c.lineTo(k ? 554 : 26, 302); c.quadraticCurveTo(k ? 420 : 160, 284, 290, 308); c.fill(); }
        for (let i = 0; i < 40; i++) artGlow(c, artR(30, 550), artR(40, 300), artR(4, 24), '70,40,16', 0.12); artLine(c, [[290, 38], [290, 308]], 3, 'rgba(40,22,12,.7)'); artOld(c, w, h, 22);
    }),
    // The dinner room, without the things on the table (580 x 330)
    dinner: s => paintArt(s, 'artDinner', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#2c2a26'], [0.6, '#4a3c30'], [0.61, '#2a1c14'], [1, '#0e0907']]); for (let x = 14; x < w; x += 38) artLine(c, [[x, 0], [x, 198]], 9, 'rgba(0,0,0,.13)'); artGlow(c, 290, 150, 280, '255,190,100', 0.22);
        for (const x of [96, 193, 290, 387, 484]) { artPoly(c, [[x - 24, 100], [x + 24, 100], [x + 27, 212], [x - 27, 212]], '#120b08'); artPoly(c, [[x - 19, 106], [x + 19, 106], [x + 22, 212], [x - 22, 212]], '#3a2418'); for (const k of [-1, 0, 1]) artLine(c, [[x + k * 11, 110], [x + k * 12, 206]], 3, '#1c100a'); }
        artPoly(c, [[40, 196], [540, 196], [574, 300], [6, 300]], '#cfc6b4'); artPoly(c, [[6, 300], [574, 300], [574, 330], [6, 330]], '#8f8676'); for (let x = 20; x < 570; x += 30) artLine(c, [[x, 300], [x + 4, 328]], 3, 'rgba(50,40,34,.35)'); artGlow(c, 290, 250, 260, '255,214,140', 0.16); artOld(c, w, h, 24);
    }),
    // The mask shop at night (580 x 330)
    maskShop: s => paintArt(s, 'artMaskShop', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#1c1220'], [1, '#0b070d']]); for (let x = 0; x < w; x += 46) { artBox(c, x, 0, 43, h, x % 92 ? '#2c1c22' : '#24171d'); artLine(c, [[x + 43, 0], [x + 43, h]], 3, '#0a0609'); } for (const y of [30, 180]) { artBox(c, 0, y, w, 9, '#4a3020'); for (const x of [96, 290, 484]) { artLine(c, [[x, y + 8], [x, y + 22]], 3, '#a08a5a'); } } artGlow(c, 290, 0, 330, '255,170,90', 0.2);
        for (let i = 0; i < 24; i++) artLine(c, [[artR(0, w), 0], [artR(0, w), artR(10, 40)]], 1, 'rgba(200,200,210,.12)'); artOld(c, w, h, 28);
    }),
    // The night train from inside (580 x 330)
    wagon: s => paintArt(s, 'artWagon', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#28242c'], [0.7, '#3c3038'], [0.71, '#1d181c'], [1, '#0a080a']]); for (let i = 0; i < 4; i++) { const x = 26 + i * 140; artBox(c, x, 44, 108, 88, '#141018'); artBox(c, x + 6, 50, 96, 76, '#0a1220'); for (let k = 0; k < 5; k++) artLine(c, [[x + 8, artR(56, 120)], [x + 100, artR(56, 120)]], 1.4, 'rgba(130,150,190,.22)'); } for (let i = 0; i < 6; i++) { artBox(c, 12 + i * 94, 176, 84, 68, '#17090f'); artBox(c, 16 + i * 94, 180, 76, 62, '#5a2434'); } artLine(c, [[0, 26], [580, 26]], 5, '#8a7a5a'); for (let x = 40; x < 580; x += 62) { artLine(c, [[x, 26], [x + 4, 54]], 2, '#8a7a5a'); artOval(c, x + 4, 60, 7, 7, '#2a2228'); } artOld(c, w, h, 26);
    })
});

function bonusFaceless(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, FR = [110, 40, 580, 330], CREAM = '#eae4d8', INK = '#2c1a10', NOB = { name: 'Nobody', voice: { v: 'amy', rate: 0.72 } }, FAKE = { name: PARTNER_NAME, voice: { ...partner.voice, rate: 0.78 } }, BOOK = { v: 'norman', rate: 0.82 };
    const AYA = { name: FACELESS_NAME, voice: { v: 'amy', rate: 0.95 } };
    const dread = () => { if (!soft) Sounds.dread(); }, next = n => { B.no = n; B.step = 0; B.noHaunt = false; updateHud(); goal(''); }, hush = on => { music.hush = on && Sounds.ctx ? Sounds.ctx.currentTime + 90 : 0; };
    const art = (key, x, y, z = 1, d = 1483) => K.add(scene.add.image(x, y, key).setScale(z), d), back = key => { const g = K.open(); if (key) art(key, 400, 205); return g; }, top = (d = 1485) => K.add(scene.add.graphics(), d), words = (y = 430, size = '24px') => K.text(400, y, '', size, CREAM);
    const cut = o => { const m = scene.make.graphics().setScrollFactor(0); m.fillStyle(0xffffff, 1).fillRect(...FR); bonusBits.push(m); return o.setMask(m.createGeometryMask()); };
    const press = (label, y, f) => K.add(bigButton(scene, 400, y, label, () => { if (!gamePaused) f(); }, { depth: 1500, w: 360, h: 80 }), 1500), tap = (x, y, w, h, f) => { const z = K.add(scene.add.rectangle(x, y, w, h, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 1486); z.on('pointerdown', () => { if (!gamePaused) f(); }); return z; };
    // Caught: the book counts it. `again` starts the same part once more
    const oops = (words, again) => { B.fails++; K.wipe(); hush(0); tryAgain(scene, words, () => {}); B.again = again; };
    const stopB = B.stopB = bigButton(scene, 400, 535, '✋ STOP!', () => { if (!gamePaused && B.step === 4) Object.assign(player, { path: [], goal: null }); }, { depth: 1500, w: 300, h: 76, color: 0xa03a3a }).setVisible(false); bonusBits.push(stopB);
    // Suzy without a face
    if (!scene.textures.exists('blankTex')) { const t = scene.textures.createCanvas('blankTex', 128, 48), c = t.getContext(); c.drawImage(scene.textures.get('playerTex').getSourceImage(), 0, 0); for (let f = 0; f < 4; f++) { c.fillStyle = '#d9cfc2'; c.fillRect(f * 32 + 12, 11, 9, 9); c.fillRect(f * 32 + 21, 12, 2, 6); c.fillStyle = '#b8ada0'; c.fillRect(f * 32 + 14, 15, 6, 1); t.add(f, 0, f * 32, 0, 32, 48); } t.refresh(); }
    Object.assign(B, { no: 1, night: 0.5, quiet: true, got: 0, fails: 0, first: null, t0: 0 }); partner.here = false; B.hud = () => `🎭 ${B.no}/8${B.step === 2 ? `   📦 ${B.got}/5` : B.step === 4 ? `   🔑 ${B.got}/4` : ''}`;

    // ---- 1. The slow mirror ----
    const start = () => { appearIn(scene, 'flat', 4.5, 4.5, 1200); talk([[player, 'It is late. I will just brush my teeth, and then I go to bed.'], [player, 'Wait. My reflection was slow. I moved first, and THEN she moved!']], mirror); };
    const mirror = () => {
        hush(1); const g = back(); g.fillStyle(0x3a3440, 1).fillRect(...FR).fillStyle(0x8a744a, 1).fillRect(424, 52, 232, 306).fillStyle(0x56707c, 1).fillRect(434, 62, 212, 286).fillStyle(0xffffff, 0.06).fillTriangle(434, 62, 540, 62, 434, 230); const me = cut(K.who(250, 372, 'playerTex', 5.4, 1486)), she = cut(K.who(540, 372, 'playerTex', 5.4, 1484)).setTint(0xb8c8d8), w = words(404, '22px'), cnt = K.text(400, 24, '👀 0/3', '22px'); let wrong = 0, got = 0, lie = null, done = 0, said = 0; const log = [];
        w.setText('Press when she does something that YOU did not!'); B.lying = () => lie; const LATE = soft ? 34 : 44;
        const pose = (o, p, x, flip) => o.setFrame(p === 1 ? 3 : 0).setX(x + (p === 2 ? -26 : p === 3 ? 26 : 0) * (flip ? -1 : 1)).setY(372 - (p === 4 ? 22 : 0)).setFlipX(flip), rnd = not => { let p; do p = 1 + Math.floor(Math.random() * 4); while (p === not); return p; };
        B.mb = press('❗ That was not me!', 500, () => { if (done) return; if (lie && lie.on) { got++; Sounds.coin(); lie = null; cnt.setText(`👀 ${got}/3`); w.setText(['She smiles. You did not smile.', 'She knows that you know.', ''][got - 1]); if (got === 3) done = 1; } else { wrong++; Sounds.pop(); w.setText('No, you did that too. A moment ago!'); if (wrong > 4) { endFright(); oops('She learned your face. Try again.', mirror); } } });
        beginFright('bonusMirror', t => {
            if (done) { done++; if (done === 30) { w.setText('You stand still. She walks away...'); dread(); } she.setFrame(done > 30 ? 1 + Math.floor(t / 9) % 2 : 0).setFlipX(false).setX(540 + Math.max(0, done - 30) * 1.1); if (done > 210) { endFright(); K.wipe(); hush(0); talk([[player, 'The mirror is empty! That was not my reflection.'], [player, 'Somebody is practising to be ME.']], lost); } return; }
            const u = t % 110, r = Math.floor(t / 110); if (u === 0) { log[r] = r > 1 && r % 3 === 2 ? 0 : rnd(log[r - 1]); if (!log[r]) said++; } const mine = u < 55 ? log[r] : 0; pose(me, mine, 250, false);
            const q = t - LATE, rr = Math.floor(q / 110), v = ((q % 110) + 110) % 110; let hers = q >= 0 && v < 55 ? log[rr] || 0 : 0; if (q >= 0 && !log[rr] && rr > 1) { if (v === 0) lie = { p: rnd(0), on: 1 }; if (lie && v < 62) hers = lie.p; if (v === 100 && lie) { lie = null; Sounds.breath(); } } pose(she, hers, 540, true); if (t % 110 === 0) Sounds.heartbeat(0.2);
        });
    };

    // ---- 2. Lost and found ----
    const THINGS = [['🧤', 'glove'], ['☂️', 'umbrella'], ['🧢', 'cap'], ['🥪', 'sandwich'], ['🖍️', 'crayon']];
    const lost = () => { next(2); B.night = 0.5; appearIn(scene, 'school', 1.5, 6.5, 1200); talk([[player, `This is ${TEACHER_NAME}'s school. There is a new box here, for lost things.`], [player, 'It fell over. I will put everything back.']], () => { B.step = 2; B.got = 0; updateHud(); goal('📦 Pick up the 5 lost things. You choose which one is first!');
        [[3.5, 1.5], [7.5, 1.5], [4.5, 4.5], [8.5, 4.5], [5.5, 6.5]].forEach((p, i) => addItem('school', THINGS[i][0], () => { if (!B.first) B.first = THINGS[i]; const n = B.got++; updateHud(); if (n < 4) { caption([`It has a name on it. "${PLAYER_NAME.toUpperCase()}".`, `"${PLAYER_NAME.toUpperCase()}". This one too?`, `"${PLAYER_NAME.toUpperCase()}". But I never lost this!`, 'It is still warm...'][n], 190); if (n === 2) dread(); return; } B.step = 0; goal(''); box(); }, p)); }); };
    const box = () => {
        hush(1); const g = back(); g.fillStyle(0x1d181c, 1).fillRect(...FR).fillStyle(0x000000, 0.4).fillEllipse(400, 338, 330, 30).fillStyle(0x6a4e30, 1).fillRect(260, 170, 280, 160).fillStyle(0x120c0a, 1).fillEllipse(400, 170, 280, 62).fillStyle(0x7c5c3a, 1).fillRect(260, 186, 280, 144); g.lineStyle(2, 0x3a2818, 1).strokeRect(260, 186, 280, 144); K.text(400, 250, 'LOST', '34px', '#2a1a10').setStroke('#7c5c3a', 0); const s = K.who(400, 178, 'blankTex', 3.2, 1484), m = scene.make.graphics().setScrollFactor(0); m.fillStyle(0xffffff, 1).fillRect(110, 40, 580, 130).fillEllipse(400, 170, 280, 34); bonusBits.push(m); s.setMask(m.createGeometryMask()); const w = words();
        K.wait(470, () => { K.wipe(); hush(0); talk([[player, 'There was a girl in the box! And she did not have a face.'], [null, '(On the wall, somebody wrote: "WHO CAN I BE?")']], piano); }, t => { s.setY(330 - K.ramp(t, 150, 300) * 120).setVisible(t < 400); if (t === 20) w.setText('You look into the box.'); if (t === 150) w.setText('Something looks back.'); if (t === 290) { dread(); w.setText('But it has nothing to look WITH.'); } if (t === 400) { Sounds.slam(); w.setText('And then it is gone.'); } });
    };

    // ---- 3. The piano upstairs ----
    const SONG = [0, 2, 4, 2, 5, 4, 1], HZ = [262, 294, 330, 349, 392, 440, 494], note = (k, v = 0.3) => { Sounds.tone(HZ[k], 0.8, 'triangle', v); Sounds.tone(HZ[k] * 2, 0.5, 'sine', v * 0.3); };
    const piano = () => { next(3); B.night = 0.55; appearIn(scene, 'flat', 4.5, 4.5, 1000); talk([[null, '(At home. Above you, somebody plays the piano.)'], [player, 'Every night the same song, and always one wrong note.'], [player, 'But nobody lives up there!']], () => keys(0)); };
    const keys = r => {
        hush(1); const g = back(), g2 = top(), w = words(400, '22px'); const N = SONG.length, bad = r === 2 ? -1 : 1 + Math.floor(Math.random() * (N - 1)), tune = SONG.map((k, i) => i === bad ? (k + 3) % 7 : k); B.bad = bad;
        g.fillStyle(0x0d090c, 1).fillRect(...FR).fillStyle(0x2a1a16, 1).fillRect(150, 90, 500, 190); const X = i => 190 + i * 70; for (let i = 0; i < 7; i++) g.fillStyle(0xe4dcc8, 1).fillRect(X(i) - 31, 150, 62, 124); for (const i of [0, 1, 3, 4, 5]) g.fillStyle(0x100c10, 1).fillRect(X(i) + 18, 150, 34, 74);
        const nums = tune.map((_, i) => K.text(X(i), 322, `${i + 1}`, '24px', '#8a8078')); w.setText(['First, listen to the RIGHT song.', 'Listen to the right song again.', 'One last time...'][r]);
        const T = 34, A = 60, C = A + N * T + 70; K.wait(C + N * T + 40, () => { w.setText(''); const o = [0, 1, 2, 3].map(() => 0), pick = new Set(bad < 0 ? [] : [bad]); while (pick.size < 3) { const i = 1 + Math.floor(Math.random() * (N - 1)); pick.add(i); } const L = [...pick].sort((a, b) => a - b).map(i => [`🎹 Note ${i + 1}`, i]).concat([['✅ No wrong note', -1]]);
            chooseMany('Which note was wrong?', L.map(([l, i]) => [l, () => { if (i !== bad) { Sounds.pop(); B.fails++; caption('No. Listen again!', 110); keys(r); return; } if (r < 2) { Sounds.coin(); keys(r + 1); return; } right(); }])); }, t => {
            g2.clear(); const show = (list, s, col) => { const i = Math.floor((t - s) / T), u = (t - s) % T; if (t < s || i >= N) return; if (u === 0) { note(list[i]); nums.forEach((n, k) => n.setColor(k === i ? '#ffd76a' : '#8a8078')); } if (u < 24) { g2.fillStyle(col, 0.6).fillRect(X(list[i]) - 31, 224, 62, 50); if (col !== 0xffd76a && !soft) for (let q = 0; q < 4; q++) g2.lineStyle(6, 0xb8ada0, 1).lineBetween(X(list[i]) - 14 + q * 9, 118, X(list[i]) - 12 + q * 8, 232 + (q % 2) * 8); } };
            show(SONG, A, 0xffd76a); if (t === C - 40) w.setText('And now, from upstairs...'); show(tune, C, 0x9ab0ff); });
    };
    const right = () => { K.wipe(); dread(); talk([[player, 'No wrong note at all. Tonight, she plays it RIGHT.'], [player, 'She learns so fast. I need my partner!'], [null, '(The door opens. It is Cody. You did not even phone him yet.)'], [FAKE, 'Hello. I am Cody. I am your partner. That is right, is it not?']], pool); };

    // ---- 4. The deep end ----
    const START4 = () => { B.fake = true; appearIn(scene, 'pool', 1.5, 7.5); B.pump = 1; B.pt = 200; B.px = player.gx; B.py = player.gy; };
    const pool = () => { next(4); B.night = 0.6; partner.here = true; B.fake = true; appearIn(scene, 'pool', 1.5, 7.5, 1200); talk([[player, 'The swimming pool is closed. But look, wet footprints!'], [player, 'They only go IN. Not one of them comes out again.'], [FAKE, 'I like water. People like water. Yes?']], () => { START4(); B.got = 0; B.step = 4; B.noHaunt = true; updateHud(); caption('Water moves: walk! Water is FLAT: stand still!', 260); for (const p of [[4.5, 4.5], [8.5, 5.5], [11.5, 2.5], [9.5, 8.5]]) addItem('pool', '🔑', () => { B.got++; updateHud(); if (B.got < 4) return; B.step = 0; B.noHaunt = false; goal(''); talk([[player, 'Four keys! One says "Dinner", one says "Book", one says "Masks".'], [player, 'And the last one says "Train". Come on, Cody!'], [FAKE, 'Yes. I am coming, my partner Suzy. I walk with my feet.']], dinner); }, p); }); };
    const water = () => {
        if (--B.pt <= 0) { B.pump = !B.pump; B.pt = B.pump ? Phaser.Math.Between(130, 220) : Phaser.Math.Between(110, 170); B.flat = 0; if (B.pump) Sounds.noise(1.6, 0.14, 'lowpass', 500, 300, 0.4); else { Sounds.click(); if (Sounds.ctx) music.hush = Sounds.ctx.currentTime + 3; } goal(B.pump ? '🌊 The pump runs. Walk! 🔑' : '🛑 FLAT WATER. It listens. Stand still!'); }
        const moved = Math.hypot(player.gx - B.px, player.gy - B.py) > 0.004; B.px = player.gx; B.py = player.gy; if (!B.pump) { B.flat++; if (B.flat % 40 === 0) Sounds.heartbeat(0.4); if (moved && B.flat > (soft ? 62 : ultra() ? 34 : 44)) { B.pump = 1; B.pt = 200; B.fails++; tryAgain(scene, 'It heard you. Splash.', START4); } }
    };

    // ---- 5. One plate too many ----
    const TB = []; for (let i = 0; i < 5; i++) TB.push({ k: 'plate', x: 206 + i * 97, y: 284 }); for (const x of [254, 546]) TB.push({ k: 'candle', x, y: 244 }); for (const x of [352, 448]) TB.push({ k: 'glass', x, y: 250 }); TB.push({ k: 'pic', x: 190, y: 90 }, { k: 'clock', x: 400, y: 84 }, { k: 'pic', x: 610, y: 90 });
    const table = (g, st, t) => { g.clear(); TB.forEach((o, i) => { const { x, y } = o, a = st[i]; if (o.k === 'plate') { g.fillStyle(0x000000, 0.3).fillEllipse(x, y + 4, 74, 25).fillStyle(0xf2eee4, 1).fillEllipse(x, y, 72, 23).fillStyle(0xd8d2c4, 1).fillEllipse(x, y, 52, 15); if (!a) g.fillStyle(0xa8683a, 1).fillEllipse(x - 8, y - 5, 28, 14).fillStyle(0x6a8a3a, 1).fillCircle(x + 14, y - 3, 5).fillCircle(x + 20, y - 1, 4); else g.fillStyle(0x6a3a24, 1).fillEllipse(x - 5, y, 18, 4).fillCircle(x + 12, y + 1, 2); }
        if (o.k === 'candle') { g.fillStyle(0xe8dcc0, 1).fillRect(x - 5, y - 40, 10, 42).fillStyle(0x8a744a, 1).fillEllipse(x, y + 3, 30, 9); if (!a) g.fillStyle(0xffc860, 0.18).fillCircle(x, y - 50, 24 + Math.sin(t / 9 + x) * 2).fillStyle(0xffd880, 1).fillEllipse(x, y - 50, 8, 17); else g.lineStyle(2, 0xa0a0a0, 0.5).lineBetween(x, y - 44, x + 4, y - 66); }
        if (o.k === 'glass') { g.fillStyle(0xcfe0e8, 0.4).fillRect(x - 11, y - 30, 22, 32); if (!a) g.fillStyle(0x7a1c3a, 0.9).fillRect(x - 9, y - 21, 18, 21); g.lineStyle(2, 0xe8f4fa, 0.8).strokeRect(x - 11, y - 30, 22, 32); }
        if (o.k === 'pic') { g.fillStyle(0x7a5c30, 1).fillRect(x - 32, y - 40, 64, 80).fillStyle(0x2a3438, 1).fillRect(x - 26, y - 34, 52, 68).fillStyle(0x4a3040, 1).fillRect(x - 18, y + 12, 36, 22).fillStyle(0x2a1a14, 1).fillCircle(x, y - 6, 18).fillStyle(0xd8b498, 1).fillEllipse(x, y - 2, 24, 30); if (!a) g.fillStyle(0x140e10, 1).fillCircle(x - 5, y - 4, 2.4).fillCircle(x + 5, y - 4, 2.4).fillRect(x - 5, y + 5, 10, 2); }
        if (o.k === 'clock') { g.fillStyle(0x6a4a2c, 1).fillCircle(x, y, 28).fillStyle(0xe8e0cc, 1).fillCircle(x, y, 23).lineStyle(3, 0x1a1210, 1); const h = a ? 2.6 : 0; g.lineBetween(x, y, x + Math.sin(h) * 17, y - Math.cos(h) * 17).lineBetween(x, y, x + Math.sin(h * 2 + 1.6) * 11, y - Math.cos(h * 2 + 1.6) * 11); } }); };
    const dinner = () => { next(5); B.night = 0.5; appearIn(scene, 'flat', 4.5, 4.5, 900); hush(1); back(ART.dinner(scene)); const g = top(), w = words(); K.wait(520, () => { K.wipe(); hush(0); talk([[FAKE, 'I am not hungry. I ate already. From the last plate.'], [player, 'Hm. When the candles blink, something changes on the table. Watch!']], () => { B.st = TB.map(() => 0); differ(0); }); }, t => { table(g, TB.map(() => 0), t); if (t === 20) w.setText('You put four plates on the table.'); if (t === 160) w.setText('One, two, three, four... FIVE.'); if (t === 320) { dread(); w.setText('Who is the fifth plate for?'); } }); };
    const differ = r => {
        hush(1); back(ART.dinner(scene)); const g = top(), dark = top(1488), w = words(404, '22px'), free = TB.map((_, i) => i).filter(i => !B.st[i]), ch = r === 2 && !B.st[4] ? 4 : Phaser.Utils.Array.GetRandom(free), after = B.st.slice(); after[ch] = 1; B.ch = ch; let done = 0, bad = 0; w.setText(`Look at everything... (${r + 1}/3)`); const A = soft ? 260 : 200; B.taps = [];
        beginFright('bonusTable', t => {
            if (bad && ++bad > 70) { endFright(); K.wipe(); differ(r); return; } if (done && ++done > 100) { endFright(); K.wipe(); B.st = after; if (r < 2) differ(r + 1); else { hush(0); talk([[player, 'Somebody sits at our table. We just cannot see her.'], [FAKE, 'Maybe she only wants a family. Is that bad?'], [player, 'Cody? You never talk like that...']], book); } return; }
            table(g, t < A + 35 ? B.st : after, t); dark.clear().fillStyle(0x030204, t < A ? 0 : Math.max(0, 1 - Math.abs(t - A - 35) / 35 + 0.3) * (t < A + 80 ? 1 : 0)).fillRect(...FR); if (t === A + 35) { Sounds.breath(); }
            if (t === A + 80) { w.setText('What changed? Tap it!'); TB.forEach((o, i) => B.taps[i] = tap(o.x, o.y - (o.k === 'candle' ? 26 : o.k === 'glass' ? 14 : 0), o.k === 'plate' ? 84 : o.k === 'pic' ? 72 : o.k === 'clock' ? 60 : 40, o.k === 'plate' ? 40 : o.k === 'pic' ? 88 : 62, () => { if (done || bad) return; if (i === ch) { done = 1; Sounds.coin(); w.setText({ plate: 'Somebody ate it. In the dark, next to you.', candle: 'Somebody blew it out.', glass: 'Somebody drank it. Gulp.', pic: 'The face in the picture is gone!', clock: 'The clock jumped. How long was it dark?' }[o.k]); } else { bad = 1; B.fails++; Sounds.pop(); w.setText('No, that is the same. Look again!'); } })); }
        });
    };

    // ---- 6. The library book: it writes what the player really did ----
    const book = () => { next(6); B.night = 0.6; appearIn(scene, 'library', 4.5, 4.5, 1200); talk([[player, `There is a book on the floor. It is called "${PLAYER_NAME}".`], [FAKE, 'Do not read it. Please.'], [player, 'Now I really want to read it!']], page1); };
    const pageText = (k, y) => K.text(k ? 540 : 262, y, '', '15px', INK).setStroke('#d0be94', 0).setOrigin(0.5, 0).setWordWrapWidth(214).setLineSpacing(5);
    const page1 = () => {
        hush(1); back(ART.book(scene)); const a = pageText(0, 86), b = pageText(1, 86), min = Math.max(1, Math.round((B.t - B.t0) / 3600)), F = B.first || THINGS[0], n = B.fails, L = `Tonight, ${PLAYER_NAME} looked into a mirror that was too slow.\n\nThen she found a box. The first thing that she took was the ${F[1]}.\n\nShe did not know that somebody was watching her choose.`, R = `${n === 0 ? 'She made no mistakes. Not one.\nHow strange.' : n === 1 ? 'She made one mistake.\nI wrote it down.' : `She made ${n} mistakes.\nI wrote them all down.`}\n\nShe has been here for ${min} ${min === 1 ? 'minute' : 'minutes'}.\n\nNow she is reading this.`; let t1 = 0; const btn = B.turn = press('📖 Turn the page', 500, () => { if (t1) { endFright(); K.wipe(); page2(); } }).setVisible(false), w = words(410, '22px');
        beginFright('bonusBook', t => { const i = Math.floor(t / 1.6); a.setText(L.slice(0, i)); b.setText(R.slice(0, Math.max(0, i - L.length))); if (t % 14 === 0 && i < L.length + R.length) Sounds.noise(0.06, 0.07, 'highpass', 3000); if (i > L.length + R.length && !t1) { t1 = t; btn.setVisible(true); dread(); w.setText('How does the book know that?'); } });
    };
    const page2 = () => {
        hush(1); back(ART.book(scene)); const a = pageText(0, 86), b = pageText(1, 110), w = words(410, '22px'); let t1 = 0; Sounds.scrape(); const L = 'This is the last page but one.\n\nShe can stop reading now.\n\nShe does not stop.'; const btn = B.turn = press('📖 Turn the page', 500, () => { endFright(); K.wipe(); page3(); }).setVisible(false);
        beginFright('bonusBook', t => { a.setText(L.slice(0, Math.floor(t / 1.7))); if (t < 190) return; if (!t1) { t1 = t; btn.setVisible(true); } const s = Math.floor((t - t1) / 60); b.setText(`She waits.\n${s} ${s === 1 ? 'second' : 'seconds'}.\n\n${s < 4 ? '' : s < 9 ? 'She does not want to turn the page.' : s < 16 ? 'I can wait too.' : 'I can wait MUCH longer than she can.'}`); if ((t - t1) % 60 === 0) Sounds.click(); });
    };
    const page3 = () => { hush(1); back(ART.book(scene)); const a = pageText(1, 130), w = words(); Sounds.scrape(); const L = 'She turned the page.\n\nIt was behind her.'; K.wait(330, () => { K.wipe(); if (veryScary && jumpScaresOn) bigJump(scene, 'blank', 70); B.after = behind; }, t => { a.setText(L.slice(0, Math.floor(t / 4))); if (t === 40 && !speechBusy) speak(BOOK, 'She turned the page. It was behind her.'); if (t === 200) Sounds.breath(); }); };
    const behind = () => { hush(0); talk([[player, 'Cody! There was a face behind me! No... there was NO face!'], [FAKE, 'I was behind you, Suzy. Only me.'], [player, 'You are right. Let us go to the mask shop, quickly.']], masks); };

    // ---- 7. The mask shop ----
    const MASKS = [[TEACHER_NAME, 0xe0b898, 0x4a2c1c], [BOY_NAME, 0xf0cdb0, 0x9a6a34], [PARTNER_NAME, 0, 0], [DOLL_NAME, 0xe8d8cc, 0x1c1210], [KID_NAME, 0xe4e6ea, 0x16161e], ['Boss', 0xc89878, 0x5a5a5e]], MX = i => [206, 400, 594][i % 3], MY = i => 112 + Math.floor(i / 3) * 150;
    const wall = (g, open, o) => { g.clear(); MASKS.forEach(([, skin, hair], i) => { const x = MX(i), y = MY(i); if (!skin) return; g.fillStyle(0x000000, 0.4).fillEllipse(x + 5, y + 8, 82, 104).fillStyle(hair, 1).fillEllipse(x, y - 8, 86, 100).fillStyle(skin, 1).fillEllipse(x, y + 4, 70, 88).fillStyle(0x000000, 0.12).fillEllipse(x + 12, y + 10, 44, 76); for (const k of [-1, 1]) { g.fillStyle(0x050305, 1).fillEllipse(x + k * 15, y - 2, 19, 14); if (i === open) paleEye(g, x + k * 15, y - 2, 6.5, o, 400, 460); } g.lineStyle(3, 0x4a1c1c, 1).beginPath().arc(x, y + 18, 14, 0.3, Math.PI - 0.3).strokePath(); }); };
    const masks = () => {
        next(7); B.night = 0.6; appearIn(scene, 'toyshop', 4.5, 4.5, 1000); hush(1); back(ART.maskShop(scene)); const g = top(), w = words(); MASKS.forEach(([n], i) => K.text(MX(i), MY(i) + 66, n, '14px', '#e8d8b0')); K.wait(540, () => { K.wipe(); hush(0); talk([[player, `All my friends are here! But the hook of ${PARTNER_NAME} is empty.`], [FAKE, 'Look at the masks, Suzy. Do not look at me. Look at the masks.'], [player, 'Some of them have real eyes! I must close them, before they see me.']], whack); }, t => { wall(g, t > 300 ? 3 : -1, K.ramp(t, 300, 320)); if (t === 20) w.setText('All the masks look like people that you know.'); if (t === 200) w.setText('One hook is empty.'); if (t === 300) { dread(); w.setText('And one mask looks at you.'); } });
    };
    const whack = () => {
        hush(1); back(ART.maskShop(scene)); const g = top(), w = words(404, '22px'), NEED = 8; MASKS.forEach(([n], i) => K.text(MX(i), MY(i) + 66, n, '14px', '#e8d8b0')); let open = -1, at = 0, got = 0, wait = 60, last = -1; const LIMIT = () => (soft ? 125 : ultra() ? 66 : 84) - got * 2; w.setText('Tap the mask that opens its eyes!'); B.eye = () => open;
        B.taps = MASKS.map((_, i) => tap(MX(i), MY(i), 120, 128, () => { if (i !== open) return; got++; Sounds.pop(); last = open; open = -1; wait = Phaser.Math.Between(20, 70); w.setText(`Closed! ${got}/${NEED}`); }));
        beginFright('bonusMasks', t => { if (open < 0) { if (got >= NEED) { endFright(); K.wipe(); hush(0); reveal(); return; } if (--wait <= 0) { do open = Math.floor(Math.random() * 6); while (open === last || open === 2); at = t; Sounds.creak(0.2); } } wall(g, open, open < 0 ? 0 : K.ramp(t, at, at + 9)); if (open >= 0 && t - at > LIMIT()) { endFright(); oops('The mask saw you. Now it knows your face.', whack); } });
    };
    const reveal = () => {
        hush(1); const g = back(); g.fillStyle(0x1c1220, 1).fillRect(...FR); const c = cut(K.who(400, 520, 'partnerTex', 9, 1484)), s = cut(K.who(400, 520, 'blankTex', 9, 1483)).setVisible(false), w = words();
        talk([[player, 'Wait. The mask of Cody is gone. And you came before I phoned you.'], [player, 'You talk so strangely. You are NOT Cody!']], () => K.wait(560, () => { K.wipe(); hush(0); partner.here = false; talk([[NOB, 'I was Cody all night. Was I good? I tried so hard.'], [player, 'Where is the real Cody?'], [NOB, 'He sleeps in the last train. And now I want to be YOU.']], train); }, t => { c.setAngle(t > 200 ? K.ramp(t, 200, 300) * 24 : 0).setY(520 + K.ramp(t, 220, 330) * 330); s.setVisible(t > 200); if (t === 20) w.setText('Cody does not answer.'); if (t === 120) w.setText('He puts his hands on his face...'); if (t === 200) { Sounds.scrape(); w.setText('...and he takes it off.'); } if (t === 330) { dread(); w.setText('Under it, there is nothing.'); } }));
    };

    // ---- 8. The last stop ----
    if (!scene.textures.exists('sleepTex0')) ['#7a4a2a', '#2e2b27', '#c9a03e', '#5a5a62', '#8a3b2a'].forEach((hair, i) => makePersonTexture(scene, 'sleepTex' + i, { skin: ['#c8b0a0', '#a88468', '#d0bcb0', '#b8a498', '#c0a48c'][i], hair, shirt: ['#5a6472', '#4a5f4e', '#6a5a3a', '#6a4452', '#3a4a6a'][i], pants: '#2a2a34', sex: i % 2 ? 'boy' : 'girl', age: 40 }));
    const train = () => { next(8); B.fake = false; B.night = 0.6; appearIn(scene, 'train', 1.5, 2.5, 1200); talk([[player, 'The night train! Everybody sleeps. They all have their eyes closed.'], [player, 'The real Cody must be in the front. I have to be very, very quiet.']], tiptoe); };
    const tiptoe = () => {
        hush(1); back(ART.wagon(scene)); const L = [0, 1, 2, 3, 4].map(i => cut(K.who(170 + i * 100, 262, 'sleepTex' + i, 2.6, 1484))), g = top(), me = cut(K.who(140, 356, 'playerTex', 2.6, 1487)), w = words(404, '22px'), N = 14; let n = 0, loud = 0, tr = 0; w.setText('Step quietly. When the train is LOUD, you can run!');
        B.stepB = press('👣 Step', 500, () => { n++; if (tr <= 0) { loud += soft ? 0.22 : ultra() ? 0.34 : 0.29; Sounds.creak(0.12 + loud * 0.2); } else Sounds.step(0.3); }); B.loud = () => loud;
        beginFright('bonusTiptoe', t => {
            if (t % 330 === 200) { tr = 110; Sounds.noise(1.9, 0.3, 'lowpass', 300, 120, 0.2); w.setText('🚂 The train is loud. RUN!'); } if (tr > 0 && --tr === 0) w.setText('Quiet again. Shhh...'); loud = Math.max(0, loud - 0.0042); const x = 140 + n / N * 500; me.x += (x - me.x) * 0.15; me.setFrame(x - me.x > 3 ? 1 + Math.floor(t / 7) % 2 : 0); const sh = tr > 0 ? Math.sin(t) * 2 : 0; g.clear().fillStyle(0x100c14, 0.9).fillRect(300, 50, 200, 16).fillStyle(loud > 0.65 ? 0xff5a4a : 0xffd76a, 1).fillRect(302, 52, 196 * Math.min(1, loud), 12);
            L.forEach((o, i) => { o.setY(262 + sh); const X = o.x, Y = 262 + sh - 45.6 * 2.6 + 13 * 2.6; g.fillStyle([0xc8b0a0, 0xa88468, 0xd0bcb0, 0xb8a498, 0xc0a48c][i], 1).fillRect(X + 1, Y - 4, 17, 10).lineStyle(2, 0x2a1c18, 1).lineBetween(X + 2, Y + 2, X + 8, Y + 2).lineBetween(X + 12, Y + 2, X + 17, Y + 2); if (loud > 0.7 && !soft) for (const k of [5, 14]) paleEye(g, X + k, Y, 3.4, K.ramp(loud, 0.7, 1), me.x, 330); });
            if (loud >= 1) { endFright(); oops('They all opened their eyes. At the same time.', tiptoe); } else if (n >= N && Math.abs(x - me.x) < 4) { endFright(); K.wipe(); hush(0); twins(); }
        });
    };
    const twins = () => { appearIn(scene, 'train', 9.5, 2.5, 900); partner.here = true; standNear(partner); const n = B.nob = addCast('Copy', 'playerTex', NOB.voice, 'train', 7.5, 2.5); faceTowards(n.sprite, 1, 0); dread(); talk([[partner, 'Oh! I had such a strange dream. Suzy? And... Suzy?'], [n, 'I am Suzy. She has no face under there. Pull it off!'], [player, 'Cody, do not believe her! She took my face.'], [partner, 'Then I ask you three questions. Only the real Suzy knows.']], () => quiz(0)); };
    const quiz = i => {
        const F = B.first || THINGS[0], O = Phaser.Utils.Array.Shuffle(THINGS.filter(x => x !== F)).slice(0, 2), Q = [['What did you take FIRST from the lost box?', Phaser.Utils.Array.Shuffle([F, ...O]).map(x => [`${x[0]} The ${x[1]}`, x === F])], ['What was wrong in the piano song tonight?', [['🎹 The last note', false], ['✅ Nothing', true], ['🎵 Everything', false]]], ['And now, tell me: are you scared?', [['💪 No, never', false], ['😨 Yes, very', true]]]][i];
        chooseMany(Q[0], Q[1].map(([l, ok]) => [l, () => { if (!ok) { dread(); talk([[B.nob || NOB, ['That is wrong! I was watching her. I know it.', 'Wrong again! She does not even remember.', 'I am not scared either. See? We are the same.'][i]], [partner, 'Hm. Think again, please. This is important!']], () => quiz(i)); return; } Sounds.coin(); if (i < 2) quiz(i + 1); else talk([[partner, 'The real Suzy is scared, and she comes to help me anyway.'], [partner, 'YOU are my Suzy!'], [B.nob || NOB, 'It is not fair. Everybody is somebody. I am nobody.']], face); }]));
    };
    const face = () => {
        hush(1); const g = back(); g.fillStyle(0x3a3038, 1).fillRect(...FR); const s = cut(K.who(400, 560, 'blankTex', 11)), d = cut(top()), w = words(), z = 11, X = 400 - 16 * z, Y = 560 - 45.6 * z, L = [[[15, 12.5], [15, 15]], [[19.5, 12.5], [19.5, 15]], [[14, 17], [16, 18.6], [18.6, 18.6], [20.6, 17]]]; w.setText('Suzy takes the crayon from the lost box.');
        K.wait(520, () => { K.wipe(); hush(0); talk([[NOB, 'Is that... me?'], [player, 'Yes. This face is only yours. You do not have to be somebody else.'], [player, `And you need a name too. I will call you ${FACELESS_NAME}.`], [AYA, `${FACELESS_NAME}... I am ${FACELESS_NAME}! Thank you, Suzy.`]], fin); }, t => { d.clear(); L.forEach((P, i) => { const k = K.ramp(t, 90 + i * 80, 150 + i * 80); for (let q = 0; q < P.length - 1; q++) { const u = Phaser.Math.Clamp(k * (P.length - 1) - q, 0, 1); if (u) d.lineStyle(12, i < 2 ? 0x3a6ad8 : 0xd84a5a, 1).lineBetween(X + P[q][0] * z, Y + P[q][1] * z, X + (P[q][0] + (P[q + 1][0] - P[q][0]) * u) * z, Y + (P[q][1] + (P[q + 1][1] - P[q][1]) * u) * z); } }); if ([90, 170, 250].includes(t)) Sounds.scrape(); if (t === 90) w.setText('One eye. Two eyes.'); if (t === 250) w.setText('And a smile.'); if (t === 350) Sounds.keyFound(); });
    };
    const fin = () => {
        store.set('aya', 1);           // from now on she visits you (aya.js)
        const end = () => bonusEnd(scene, soft ? 'SOMEBODY' : 'ONE SECOND LATE', soft ? `She has her own face now, and her own name.\nHello, ${FACELESS_NAME}! What a nice smile! 🖍️` : `${FACELESS_NAME} has her own face now, and ${PLAYER_NAME} is home.\nIt IS ${PLAYER_NAME}. Cody was almost sure. 🪞`); if (B.nob) B.nob.here = false; if (soft) { B.night = 0.1; appearIn(scene, 'office', 4.5, 4.5, 1200); partner.here = true; standNear(partner); talk([[partner, 'Good morning! Is it really you?'], [player, 'Yes! Ask me something. I took the lost box back to school.']], end); return; }
        partner.here = false; B.night = 0.5; appearIn(scene, 'flat', 4.5, 4.5, 900); hush(1); const g = back(); g.fillStyle(0x3a3440, 1).fillRect(...FR).fillStyle(0x8a744a, 1).fillRect(424, 52, 232, 306).fillStyle(0x56707c, 1).fillRect(434, 62, 212, 286); const me = cut(K.who(250, 372, 'playerTex', 5.4, 1486)), she = cut(K.who(540, 372, 'playerTex', 5.4, 1484)).setTint(0xb8c8d8).setFlipX(true), w = words(), wv = t => t > 120 && t < 230 ? 3 : 0, N = ultra() ? 900 : 560;
        K.wait(N, () => { hush(0); end(); }, t => { me.setFrame(wv(t)); she.setFrame(wv(t - 60)); if (t === 20) w.setText('Home again. Suzy brushes her teeth.'); if (t === 120) w.setText('She waves to the mirror.'); if (t === 300) { w.setText('The mirror waves back.'); } if (t === 400) { dread(); w.setText('One second late.'); } if (t === 580) { w.setText('So who did Cody bring home?'); } if (t === 730) { she.setTexture('blankTex', 0); Sounds.breath(); w.setText(''); } });
    };

    B.label = () => null; B.use = () => {}; B.shut = () => 'Not now!'; B.start = { start, mirror, lost, box, piano, keys, right, pool, dinner, book, page1, page2, page3, masks, whack, reveal, train, tiptoe, twins, quiz, face, fin };       // for the tests
    B.draw = () => {
        const on = B.step === 4 && player.room === 'pool'; stopB.setVisible(on && !fright && !talking.on); if (!on && !(player.room === 'pool' && B.no === 4)) return; const R = ROOMS.pool, P = (x, y) => gridToWorld(R.x0 + x, y), q = [P(3, 3), P(10, 3), P(10, 7), P(3, 7)]; bonusG.fillStyle(B.pump ? 0x3a6a9a : 0x0a1a2c, B.pump ? 0.22 : 0.5).fillPoints(q, true);
        if (B.pump) for (let i = 0; i < 9; i++) { const p = P(3.8 + (i * 2.3) % 5.6, 3.6 + (i * 1.7) % 2.9), u = (B.t + i * 31) % 90; bonusG.lineStyle(1.5, 0xbfe0ff, 0.5 * (1 - u / 90)).strokeEllipse(p.x, p.y, 8 + u * 0.5, 4 + u * 0.25); } else { const p = P(6.5, 5); bonusG.fillStyle(0x020306, 0.7).fillEllipse(p.x, p.y, 96, 34); if (!soft) for (const k of [-1, 1]) paleEye(bonusG, p.x + k * 12, p.y - 2, 4.5, Math.min(1, (B.flat || 0) / 20), player.sprite.x, player.sprite.y); }
        for (let i = 0; i < 7; i++) { const p = P(1.2 + i * 0.36, 6.6 - i * 0.16 + (i % 2) * 0.22); bonusG.fillStyle(0x16303e, 0.5).fillEllipse(p.x, p.y, 7, 4); }
    };
    B.run = () => { if (B.again) { const f = B.again; B.again = null; f(); return; } if (B.after) { const f = B.after; B.after = null; f(); return; } if (B.step === 4) water(); };
    B.t0 = B.t || 0; start();
}
