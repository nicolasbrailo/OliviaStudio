// ===========================
// BONUS CHAPTER 31: THE MISSING EYE (8 ideas, one story)
// ===========================
// Owner, after 8 ideas: "do all of them in order".
//  1 the doll moves (each time you come back; then the chair is empty)   2 the smiling
//  people (keep smiling, or they all look at you)   3 the bath (pull the plug; something
//  holds it)   4 the camera that sees them (you only see it in a photo)   5 two barks
//  (one = safe, two = danger... tonight THREE)   6 the new kid (never blinks: a staring
//  game)   7 the corn maze (the corn moves where it runs; stand still when it is near)
//  8 the stone with your name (whose handwriting is it?)
// The secret: one of Nocturnine's nine eyes is missing and hides in somebody. In YOU:
// that is why it always knew where you were, why Pluto barked three times at you, and
// why you did not blink either. You wrote the stone yourself, as a warning. You give
// the eye back. 😱 / 💀: it saw everything that Suzy saw. And who was in front of the
// screen all the time? KID_NAME: the owner picked Zack.
// Painted pictures: ART (horrorart.js). Room (room.js): corn. B.noHaunt = haunt.js waits.

BONUS.push('The Missing Eye');
BRIDGES.push('Nocturnine closed all of its eyes. One, two, three, four, five, six, seven, eight... Only eight?');
const KID_NAME = 'Zack';
// One pale eye that looks at (lx, ly)
function paleEye(g, x, y, r, open = 1, lx = x, ly = y, col = 0xf2e2d2) { if (open <= 0) return; const a = Math.atan2(ly - y, lx - x), d = Math.min(r * 0.32, Math.hypot(lx - x, ly - y) / 16), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; g.fillStyle(col, 0.12).fillCircle(x, y, r * 1.8).fillStyle(col, 1).fillEllipse(x, y, r * 2, r * 1.75 * open); if (open > 0.15) g.fillStyle(0x5a1420, 1).fillEllipse(X, Y, r, Math.min(r, r * 1.7 * open)).fillStyle(0x030204, 1).fillEllipse(X, Y, r * 0.56, Math.min(r * 0.56, r * 1.7 * open)); if (open > 0.5) g.fillStyle(0xffffff, 1).fillCircle(X + r * 0.17, Y - r * 0.17, r * 0.1); }

Object.assign(ART, {
    // The old doll, sitting (160 x 220). One eye is a button, the other one is a hole
    olddoll: s => paintArt(s, 'artOldDoll', 160, 220, c => {
        for (const k of [-1, 1]) { artLine(c, [[80 + k * 16, 160], [80 + k * 24, 196], [80 + k * 30, 210]], 13, '#b8a894'); artOval(c, 80 + k * 32, 211, 13, 7, '#17100f'); artLine(c, [[80 + k * 24, 112], [80 + k * 44, 140], [80 + k * 38, 168]], 10, '#a89884'); }
        const g = c.createLinearGradient(0, 95, 0, 190); g.addColorStop(0, '#7a3444'); g.addColorStop(1, '#2a1018'); artPoly(c, [[58, 98], [102, 98], [128, 182], [32, 182]], '#000'); c.fillStyle = g; c.beginPath(); c.moveTo(58, 98); c.lineTo(102, 98); c.lineTo(126, 178); c.lineTo(34, 178); c.fill();
        for (let i = 0; i < 60; i++) { const k = i % 2 ? 1 : -1; artLine(c, [[80 + k * artR(4, 30), 18], [80 + k * artR(38, 50), 60], [80 + k * artR(34, 54), artR(100, 150)]], artR(2, 5), ['#1c120d', '#2e1d14', '#0f0907'][i % 3]); }
        const f = c.createRadialGradient(72, 58, 4, 80, 64, 44); f.addColorStop(0, '#e8dccb'); f.addColorStop(0.7, '#b5a590'); f.addColorStop(1, '#5c4f49'); artOval(c, 80, 64, 36, 41, '#000'); c.fillStyle = f; c.beginPath(); c.ellipse(80, 64, 35, 40, 0, 0, 7); c.fill();
        for (let i = 0; i < 16; i++) artLine(c, [[80 + artR(-32, 32), 26], [80 + artR(-34, 34), 44]], 4, '#1c120d'); artOval(c, 66, 62, 10, 10, '#0c0809'); artOval(c, 66, 62, 7, 7, '#2a2224'); for (const [x, y] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) artOval(c, 66 + x, 62 + y, 1, 1, '#b8a894');
        artOval(c, 96, 62, 11, 12, '#030203'); for (let i = 0; i < 4; i++) artLine(c, [[90 + i * 4, 72], [90 + i * 4 + artR(-1, 1), artR(82, 98)]], 1.6, 'rgba(12,7,9,.7)'); artLine(c, [[96, 50], [106, 30]], 1.4, '#3a2c28'); artLine(c, [[100, 40], [111, 42]], 1.2, '#3a2c28');
        artLine(c, [[62, 84], [80, 90], [98, 84]], 2.4, '#4a1822'); for (let i = 0; i < 5; i++) artLine(c, [[66 + i * 7, 82 + Math.sin(i / 4 * 3.14) * 4], [66 + i * 7, 90 + Math.sin(i / 4 * 3.14) * 4]], 1.4, '#4a1822'); artOval(c, 58, 78, 6, 4, 'rgba(170,70,70,.35)'); artOval(c, 102, 78, 6, 4, 'rgba(170,70,70,.35)');
    }),
    // A neighbour who cannot stop smiling (580 x 330)
    smiler: s => paintArt(s, 'artSmiler', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#4a5a6a'], [1, '#1a1f28']]); artGlow(c, 290, 120, 260, '190,200,190', 0.25); artPoly(c, [[120, 330], [190, 276], [390, 276], [460, 330]], '#3a2f2a'); artBox(c, 262, 240, 56, 50, '#a88d78');
        const g = c.createRadialGradient(262, 120, 12, 290, 150, 150); g.addColorStop(0, '#f0d6c0'); g.addColorStop(0.65, '#c29f86'); g.addColorStop(1, '#4e3b38'); c.fillStyle = g; c.beginPath(); c.ellipse(290, 152, 98, 124, 0, 0, 7); c.fill(); c.fillStyle = '#2a1c16'; c.beginPath(); c.ellipse(290, 62, 100, 46, 0, Math.PI, 0); c.fill(); artBox(c, 190, 60, 200, 14, '#2a1c16');
        for (const k of [-1, 1]) { artOval(c, 290 + k * 40, 128, 21, 19, '#f4efe6'); artOval(c, 290 + k * 40, 128, 7, 7, '#120d10'); for (let i = 0; i < 8; i++) { const a = artR(0, 6.3); artLine(c, [[290 + k * 40 + Math.cos(a) * 20, 128 + Math.sin(a) * 18], [290 + k * 40 + Math.cos(a) * 12, 128 + Math.sin(a) * 10]], 0.8, 'rgba(150,50,50,.6)'); } artLine(c, [[290 + k * 22, 98], [290 + k * 40, 90], [290 + k * 62, 98]], 6, '#2a1c16'); artGlow(c, 290 + k * 82, 176, 34, '70,34,34', 0.6); artLine(c, [[290 + k * 58, 130], [290 + k * 66, 168]], 1.5, 'rgba(160,190,220,.7)'); }
        artLine(c, [[290, 136], [282, 166], [294, 170]], 3, '#8a6a58'); c.fillStyle = '#1a0808'; c.beginPath(); c.moveTo(200, 172); c.quadraticCurveTo(290, 208, 380, 172); c.quadraticCurveTo(290, 290, 200, 172); c.fill(); c.save(); c.clip(); artBox(c, 200, 172, 180, 34, '#e8e0cc'); artBox(c, 200, 222, 180, 30, '#d8cfb8'); for (let i = 0; i < 16; i++) artLine(c, [[206 + i * 11.4, 170], [206 + i * 11.4, 252]], 1.5, 'rgba(60,40,30,.7)'); c.restore(); artLine(c, [[198, 169], [190, 158]], 3, '#5a3a34'); artLine(c, [[382, 169], [390, 158]], 3, '#5a3a34'); artOld(c, w, h, 22);
    }),
    // The bathroom; the water is drawn on top (580 x 330)
    bath: s => paintArt(s, 'artBath', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#33443f'], [0.75, '#5a6e64'], [0.76, '#2a2f2c'], [1, '#0d100f']]); for (let x = 0; x < w; x += 34) artLine(c, [[x, 0], [x, 248]], 1.6, 'rgba(8,14,12,.5)'); for (let y = 0; y < 248; y += 26) artLine(c, [[0, y], [w, y]], 1.6, 'rgba(8,14,12,.5)');
        for (let i = 0; i < 26; i++) { const x = artR(0, w); artLine(c, [[x, 0], [x + artR(-5, 5), artR(30, 190)]], artR(2, 9), 'rgba(12,16,10,.28)'); } artLine(c, [[430, 40], [430, 126], [408, 126]], 9, '#8f948c'); artLine(c, [[430, 40], [430, 126], [408, 126]], 3, '#cfd4cc'); artOval(c, 416, 74, 9, 9, '#8f948c'); artOval(c, 446, 74, 9, 9, '#8f948c');
        artGlow(c, 290, 316, 220, '0,0,0', 0.8); const g = c.createLinearGradient(0, 140, 0, 316); g.addColorStop(0, '#d8d8cc'); g.addColorStop(1, '#6a6d64'); c.fillStyle = g; c.beginPath(); c.moveTo(112, 146); c.lineTo(468, 146); c.bezierCurveTo(468, 250, 430, 306, 380, 308); c.lineTo(200, 308); c.bezierCurveTo(150, 306, 112, 250, 112, 146); c.fill(); artOval(c, 290, 146, 186, 40, '#e8e8dc'); artOval(c, 290, 148, 170, 32, '#3a3f3a'); for (let i = 0; i < 9; i++) { const x = artR(130, 450); artLine(c, [[x, 184], [x + artR(-3, 3), artR(210, 290)]], artR(1, 5), 'rgba(40,34,24,.35)'); } artOld(c, w, h, 26);
    }),
    // The stone (580 x 330); the words are written on top
    stone: s => paintArt(s, 'artStone', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#0e121c'], [0.55, '#2b3444'], [0.6, '#171c1a'], [1, '#050706']]); artGlow(c, 470, 62, 90, '220,226,210', 0.5); artOval(c, 470, 62, 21, 21, '#dcdfcd'); artTree(c, 74, 210, 56, -1.45, 11, '#07080c'); artTree(c, 520, 206, 36, -1.7, 7, '#07080c');
        for (const [x, y, z] of [[150, 196, 0.36], [214, 190, 0.26], [430, 194, 0.32]]) { c.fillStyle = '#20262c'; c.beginPath(); c.moveTo(x - 50 * z, y); c.lineTo(x - 50 * z, y - 80 * z); c.quadraticCurveTo(x, y - 150 * z, x + 50 * z, y - 80 * z); c.lineTo(x + 50 * z, y); c.fill(); }
        const g = c.createLinearGradient(190, 0, 400, 0); g.addColorStop(0, '#8b918f'); g.addColorStop(1, '#3f4548'); c.fillStyle = g; c.beginPath(); c.moveTo(192, 306); c.lineTo(196, 112); c.quadraticCurveTo(290, 6, 386, 112); c.lineTo(392, 306); c.fill(); c.save(); c.clip(); for (let i = 0; i < 160; i++) artOval(c, artR(190, 394), artR(50, 306), artR(1, 7), artR(1, 4), i % 2 ? 'rgba(20,26,24,.25)' : 'rgba(150,170,130,.12)'); c.restore();
        for (let i = 0; i < 260; i++) { const x = artR(0, w), y = artR(292, 332); artLine(c, [[x, y], [x + artR(-5, 5), y - artR(8, 26)]], 1.6, ['#141a12', '#263020', '#0a0d09'][i % 3]); } for (let i = 0; i < 30; i++) { c.globalAlpha = 0.05; artOval(c, artR(0, w), artR(190, 310), artR(50, 140), artR(6, 18), '#c8d4dc'); } c.globalAlpha = 1; artOld(c, w, h, 26);
    }),
    // One corn plant (56 x 120)
    corn: s => paintArt(s, 'artCorn', 56, 120, c => { for (let q = 0; q < 3; q++) { const x = 14 + q * 14; artLine(c, [[x, 118], [x + artR(-3, 3), 60], [x + artR(-5, 5), artR(6, 22)]], 3.4, ['#5a5a26', '#4a4c20', '#66602c'][q]); for (let i = 0; i < 6; i++) { const y = 104 - i * 15, k = i % 2 ? 1 : -1; artLine(c, [[x, y], [x + k * 10, y - 12], [x + k * artR(16, 22), y + artR(-2, 9)]], 3, ['#6a6a2e', '#4e5222', '#3c401a'][(i + q) % 3]); } artOval(c, x + 3, 58, 4, 10, '#a8863a'); artLine(c, [[x, 20], [x + artR(-6, 6), 4]], 2, '#8a7a4a'); } })
});

function bonusEye(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, FR = [110, 40, 580, 330], CREAM = '#eae4d8', FOLKV = { v: 'hfc_male', rate: 0.82 }, KIDV = { v: 'lessac', rate: 1.2 }, NINE = { name: 'Nine', voice: { v: 'joe', rate: 0.72 } };
    const dread = () => { if (!soft) Sounds.dread(); }, next = n => { B.no = n; B.step = 0; B.noHaunt = false; updateHud(); goal(''); }, hush = on => { music.hush = on && Sounds.ctx ? Sounds.ctx.currentTime + 90 : 0; };
    const art = (key, x, y, z = 1, d = 1483) => K.add(scene.add.image(x, y, key).setScale(z), d), back = key => { const g = K.open(); if (key) art(key, 400, 205); return g; }, top = (d = 1485) => K.add(scene.add.graphics(), d), words = (y = 430, size = '24px') => K.text(400, y, '', size, CREAM);
    const cut = o => { const m = scene.make.graphics().setScrollFactor(0); m.fillStyle(0xffffff, 1).fillRect(...FR); bonusBits.push(m); return o.setMask(m.createGeometryMask()); };
    const person = (key, look) => { if (!scene.textures.exists(key)) makePersonTexture(scene, key, look); return key; }, put = (o, room, x, y) => { Object.assign(o, { room, gx: ROOMS[room].x0 + x, gy: y, path: [], here: true }); placeSprite(o); };
    // A big button for one part of the chapter
    const mkBtn = (label, f) => { const b = bigButton(scene, 400, 535, label, () => { if (!gamePaused) f(); }, { depth: 1500, w: 340, h: 76 }).setVisible(false); bonusBits.push(b); return b; };
    const smileB = mkBtn('😁 Keep smiling', () => { if (B.step === 2 && !fright && !talking.on) { B.smile = Math.min(1, B.smile + 0.4); Sounds.click(); } }), photoB = mkBtn('📸 Take a photo', () => { if (B.step === 4 && !fright && !talking.on && B.cool <= 0) { B.flash = 70; B.cool = 95; Sounds.click(); Sounds.tone(2400, 0.05, 'triangle', 0.12); } });
    const stopB = mkBtn('✋ STOP!', () => { if (B.step === 7) Object.assign(player, { path: [], goal: null }); }); B.btns = { smileB, photoB, stopB }; partner.here = false; B.no = 1; B.night = 0.55; B.quiet = true; B.got = 0; B.smile = 1; B.flash = 0; B.cool = 0;
    B.hud = () => `👁️ ${B.no}/8${B.step === 2 ? `   📰 ${B.got}/3` : B.step === 4 ? `   🧩 ${B.got}/4` : B.step === 7 ? `   🏮 ${B.got}/3` : ''}`;
    const pup = addCast('Pup', 'dogGolden', { v: 'amy', rate: 1 }, 'hall', 4.5, 5.5, { here: false, speed: 0.05 }); pup.sprite.setOrigin(0.5, 0.9);

    // ---- 1. The doll moves ----
    const DOLL_AT = [[1.5, 5.5], [3.5, 4.5], [5.5, 3.5]], dollS = scene.add.image(0, 0, ART.olddoll(scene)).setOrigin(0.5, 0.95).setScale(0.3).setVisible(false); bonusBits.push(dollS); let visits = 0, was = null;
    const placeDoll = i => { const [x, y] = DOLL_AT[i], w = gridToWorld(ROOMS.nursery.x0 + x, y); B.dollOn = true; dollS.setPosition(w.x, w.y).setDepth(100 + x + y).setScale(0.3 + i * 0.05); };
    const doll1 = () => {
        appearIn(scene, 'nursery', 5.5, 5.5, 1200); placeDoll(0); visits = 0; was = 'nursery';
        talk([[player, `Somebody phoned about a noise in this old nursery.`], [player, `That is ${DOLL_NAME}'s oldest doll. One eye is a button. The other one is gone.`], [player, 'I will get some candles from the Hall, so that I can see more.']], () => { B.step = 1; candle(); });
    };
    const candle = () => { goal(`🕯️ Get a candle from the Hall (${visits}/3)`); addItem('hall', '🕯️', () => { B.carry = true; goal('🧸 Take it back to the Nursery'); }, [[4.5, 5.5], [6.5, 6.5], [3.5, 6.5]][visits]); };
    const doll2 = () => {
        if (!B.carry) return; B.carry = false; visits++; Sounds.creak(0.2);
        if (visits < 3) { placeDoll(visits); dread(); caption(['', 'Was the doll sitting THERE before?', 'She is very close to the door now...'][visits], 200); candle(); return; }
        B.step = 0; B.dollOn = false; goal(''); hush(1); talk([[player, 'The doll is gone. The chair is empty.'], [player, 'I can feel something. A very small hand, on my back.']], () => {
            back(); const g = top(1482); g.fillStyle(0x120d12, 1).fillRect(...FR); const d = cut(art(ART.olddoll(scene), 400, 560, 2.2)), e = cut(top()), w = words(); K.wait(520, () => { K.wipe(); hush(0); talk([[player, 'She only wanted to show me something! A note, in her pocket.'], [null, '(The note says: "My eye was a hiding place. Now it has found a warmer one.")'], [player, 'So something hid inside her eye. And now it is inside somebody ELSE?']], smile1); }, t => { d.setY(560 - K.ramp(t, 30, 190) * 190 + Math.sin(t / 40) * 2); e.clear(); if (t === 60) w.setText('She looks at you with one eye.'); if (t === 200) Sounds.breath(); if (t === 250) { dread(); w.setText('In the hole, there is nothing. Nothing at all...'); } if (t === 400) w.setText('...but somebody LIVED in there.'); });
        });
    };

    // ---- 2. The smiling people ----
    const LOOKS = [['#c8a890', '#2a1a12', '#5a6472', 'boy', 40], ['#8a5f45', '#1a1210', '#6a5a3a', 'girl', 35], ['#d8c0b0', '#c8a04a', '#4a5f4e', 'girl', 50], ['#b08a70', '#5a5a62', '#6a4452', 'boy', 62]]; let folk = [];
    const smile1 = () => {
        next(2); B.dollOn = false; B.night = 0.3; appearIn(scene, 'street', 1.5, 5.5, 1200); folk = LOOKS.map(([skin, hair, shirt, sex, age], i) => addCast('Smiler' + i, person('smiler' + i, { skin, hair, shirt, pants: '#2a2a34', sex, age }), FOLKV, 'street', [4.5, 7.5, 9.5, 2.5][i], [3.5, 6.5, 3.5, 3.5][i], { speed: 0.02 }));
        talk([[player, 'Good morning! What happened here? Everybody is so... happy.'], [folk[0], 'Good morning! We are happy. We are always happy. Why are YOU not happy?']], () => {
            hush(1); back(ART.smiler(scene)); const w = words(); K.wait(330, () => { K.wipe(); hush(0); talk([[player, 'He does not blink, and he cries while he smiles. I must smile too!']], () => { B.got = 0; B.smile = 1; B.step = 2; B.noHaunt = true; updateHud(); goal('📰 Get 3 newspapers. Never stop smiling!'); papers(); }); }, t => { if (t === 20) w.setText('He smiles.'); if (t === 130) w.setText('He does not stop.'); if (t === 220) { dread(); w.setText('"Smile. It is watching."'); speak(NINE, 'You have to smile. It is watching you.'); } });
        });
    };
    const papers = () => { for (const p of [[5.5, 6.5], [8.5, 4.5], [10.5, 6.5]]) addItem('street', '📰', () => { if (++B.got < 3) { updateHud(); caption(['"EIGHT EYES SEEN OVER THE TOWN!"', '"WHERE IS NUMBER NINE?"'][B.got - 1], 190); return; } B.step = 0; B.noHaunt = false; goal(''); talk([[player, '"One eye of the monster is missing. It hides in somebody that you KNOW."'], [folk[1], 'It looked into my head too. But it was cold in there. It left again.'], [folk[1], 'Now go home, and wash your face. Wash your EYES.']], bath); }, p); };
    const caught2 = () => { folk.forEach(o => faceTowards(o.sprite, player.gx - o.gx, player.gy - o.gy)); tryAgain(scene, '"Why are you not smiling?"', () => { B.smile = 1; appearIn(scene, 'street', 1.5, 5.5); }); };

    // ---- 3. The bath ----
    const bath = () => {
        next(3); folk.forEach(o => { o.here = false; }); B.night = 0.5; appearIn(scene, 'flat', 3.5, 4.5, 1000); talk([[player, 'I will only wash my face. But why is the bath full? I did not do that.'], [player, 'The water is black. And the plug is at the bottom.']], tug);
    };
    const tug = () => {
        hush(1); back(ART.bath(scene)); const g = top(), w = words(400, '22px'); let pull = 0, done = 0; w.setText('Pull the plug out. Quickly, again and again!');
        const btn = K.add(bigButton(scene, 400, 500, '✊ PULL!', () => { if (gamePaused || done) return; pull = Math.min(1, pull + (soft ? 0.15 : 0.12)); Sounds.pop(); }, { depth: 1500, w: 300, h: 84 }), 1500); B.pull = btn;
        beginFright('bonusBath', t => {
            g.clear(); if (!done) { if (pull < 1) pull = Math.max(0, pull - 0.0025); if (pull < 1 && t % 170 === 120 && pull > 0.15) { pull = Math.max(0, pull - 0.16); Sounds.breath(); w.setText('Something pulls BACK!'); } if (pull >= 1) { done = 1; btn.setVisible(false); Sounds.boom(); w.setText('The plug is out. The water goes down...'); } } else done++;
            const low = K.ramp(done, 10, 250); g.fillStyle(0x030406, 1).fillEllipse(400, 188 + low * 20, 340 - low * 90, 64 - low * 26); g.lineStyle(2, 0x3a4650, 0.7); for (let i = 0; i < 3; i++) g.strokeEllipse(400, 188 + low * 20, (60 + ((t * 1.2 + i * 50) % 150)) * (1 - low * 0.4), (10 + ((t * 1.2 + i * 50) % 150) * 0.17) * (1 - low * 0.4));
            const x = 400 + Math.sin(t / 9) * 5 * (done ? 0 : 1); if (!done) { g.lineStyle(3, 0x9a9a92, 1).lineBetween(x, 188, x, 188 - 40 - pull * 60).fillStyle(0xc8a04a, 1).fillCircle(x, 188 - 44 - pull * 60, 8); for (let q = 0; q < 4; q++) if (pull > 0.35) g.lineStyle(5, 0x8d97a0, Math.min(1, (pull - 0.35) * 4)).lineBetween(x - 14 + q * 8, 190, x - 9 + q * 5, 190 - 22 * pull - q % 2 * 4); }
            if (done > 120) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.3; g.lineStyle(3, 0x3a303c, K.ramp(done, 120, 200)).lineBetween(400 + Math.cos(a) * 14, 204 + Math.sin(a) * 5, 400 + Math.cos(a + 0.3) * (50 + i % 5 * 12), 206 + Math.sin(a + 0.3) * 15); } if (done === 130) { dread(); w.setText('Hair. A lot of long, black hair...'); } if (done > 250) { const o = K.ramp(done, 270, 280) * (soft ? 0 : 1); paleEye(g, 384, 201, 7, o, 400, 500); paleEye(g, 416, 201, 7, o, 400, 500); } if (done === 272 && !soft) { Sounds.breath(); w.setText('And under the hair, somebody looks up at you.'); }
            if (done > 420) { endFright(); K.wipe(); hush(0); talk([[player, 'It went down the drain! And it left something behind. An old camera!'], [player, 'There is a label on it. "It sees what you cannot see."']], cam); }
        });
    };

    // ---- 4. The camera ----
    const it = B.it = { room: 'school', gx: 0, gy: 0, path: [], here: false, sprite: scene.add.image(0, 0, ART.nine(scene)).setOrigin(0.5, 0.96).setScale(soft ? 0.36 : 0.5).setVisible(false) }; bonusBits.push(it.sprite);
    const flashR = scene.add.rectangle(400, 300, 800, 600, 0xe8f0ff).setScrollFactor(0).setDepth(1461).setAlpha(0); bonusBits.push(flashR);
    const START4 = () => { appearIn(scene, 'school', 1.5, 6.5); const R = ROOMS.school; Object.assign(it, { room: 'school', gx: R.x0 + R.w - 1.5, gy: 1.5, path: [], here: true, wait: 160 }); };
    const cam = () => {
        next(4); B.night = 0.6; appearIn(scene, 'school', 1.5, 6.5, 1200); talk([[player, `${TEACHER_NAME}'s class. The camera led me here. It looks empty.`], [player, 'Let me take a photo, only to be sure...']], () => {
            Sounds.click(); START4(); B.step = 4; B.got = 0; B.flash = 70; B.cool = 95; B.noHaunt = true; updateHud(); dread(); caption('The room is NOT empty. You only see it in a photo!', 230); goal('🧩 Get 4 pieces. Use 📸 to see where it is!');
            const R = ROOMS.school; const T = []; while (T.length < 4) { const f = randomFreeTile('school', 2); if (f && !T.some(q => Math.hypot(q[0] - (f.gx - R.x0), q[1] - f.gy) < 2)) T.push([f.gx - R.x0, f.gy]); else if (++B.tries > 300) T.push([f.gx - R.x0, f.gy]); } T.forEach(p => addItem('school', '🧩', () => { B.got++; updateHud(); if (B.got === 4) { B.step = 0; it.here = false; B.noHaunt = false; goal(''); photos(); } }, p));
        });
    }; B.tries = 0;
    const seek = () => { if (it.wait > 0) { it.wait--; return; } if (B.t % 24 === 0) it.path = findPath(it, (a, b) => a === Math.floor(player.gx - ROOMS.school.x0) && b === Math.floor(player.gy)) || []; if (B.flash < 1) stepPath(it, soft ? 0.013 : ultra() ? 0.021 : 0.017); const d = Math.hypot(it.gx - player.gx, it.gy - player.gy); if (B.t % Math.max(24, Math.round(d * 17)) === 0) Sounds.heartbeat(Math.min(0.5, 0.75 / Math.max(1, d))); if (d < 0.8) tryAgain(scene, 'It was right in front of you.', START4); };
    const photos = () => {
        hush(1); back(); const g = top(1484), w = words(); K.wait(560, () => { K.wipe(); hush(0); talk([[player, 'It has only EIGHT eyes. There is a hole where number nine was.'], [player, 'And in every photo, it looks at the same thing. It always looks at ME.'], [player, `I need help. ${DOG_NAME} can smell if somebody is good or bad!`]], barks); }, t => {
            const n = Math.min(3, Math.floor(t / 130)), u = t - n * 130; g.clear(); for (let i = 0; i <= n; i++) { const x = 190 + i * 140, y = 205 + (i % 2 ? 14 : -10); g.fillStyle(0xe8dcc8, 1).fillRect(x - 60, y - 80, 120, 156).fillStyle(0x15171f, 1).fillRect(x - 51, y - 71, 102, 112).fillStyle(0x030204, 1).fillEllipse(x, y + 10, 40 + i * 9, 92); NINE_EYES.forEach(([ex, ey, r], k) => { if (k === 3) { g.fillStyle(0x5a1420, 0.8).fillCircle(x + (ex - 100) * (0.34 + i * 0.1), y - 34 + (ey - 90) * (0.3 + i * 0.08) + 10, r * 0.5); return; } paleEye(g, x + (ex - 100) * (0.34 + i * 0.1), y - 24 + (ey - 90) * (0.3 + i * 0.08), r * (0.34 + i * 0.12), 1, 400, 700); }); }
            if (u === 3) { Sounds.click(); if (n > 1) dread(); w.setText(['Photo one. It is far away.', 'Photo two. It is nearer.', 'Photo three. It is so close.', 'Photo four. It looks right into the camera.'][n]); }
        });
    };

    // ---- 5. Two barks ----
    const barks = () => { next(5); B.night = 0.45; appearIn(scene, 'hall', 5.5, 5.5, 1100); put(pup, 'hall', 4.5, 5.5); pup.follow = true; Sounds.woof(1.1); talk([[player, `Good boy, ${DOG_NAME}! You know our secret code. One bark is safe.`], [player, 'Two barks mean danger. Show me the way to somebody who can help!']], () => sniff(0)); };
    const sniff = r => {
        const g = back(); g.fillStyle(0x211a22, 1).fillRect(...FR).fillStyle(0x151014, 1).fillRect(110, 290, 580, 80); const X = [220, 400, 580], safe = Math.floor(Math.random() * 3), d = K.who(400, 366, 'dogGolden', 3.2, 1486).setOrigin(0.5, 0.9), bark = K.text(400, 250, '', '26px'), w = words(396, '20px'), g2 = top(); B.safe = safe;
        X.forEach((x, i) => { g.fillStyle(0x0c0808, 1).fillRect(x - 46, 80, 92, 212).fillStyle([0x4a3428, 0x2f3d44, 0x43303f][i], 1).fillRect(x - 40, 87, 80, 205).fillStyle(0x000000, 0.25).fillRect(x - 28, 102, 56, 74).fillRect(x - 28, 194, 56, 74).fillStyle(0xc8a04a, 1).fillCircle(x + 28, 190, 5); K.text(x, 62, `${i + 1}`, '22px'); }); w.setText(['One bark = safe. Two barks = danger.', 'Listen again!', 'And one last time...'][r]);
        const S = 105, order = Phaser.Utils.Array.Shuffle([0, 1, 2]); K.wait(40 + 3 * S, () => { bark.setText(''); d.x = 400; const ask = () => chooseMany('Which door is SAFE?', [0, 1, 2].map(i => [`🚪 Door ${i + 1}`, () => { if (i !== safe) { dread(); Sounds.slam(); w.setText('Something scratches behind it. Close it, quick!'); K.wait(120, () => sniff(r)); return; } Sounds.coin(); if (r < 2) sniff(r + 1); else three(); }])); ask(); }, t => {
            const i = Math.floor((t - 30) / S), u = (t - 30) % S; if (t < 30 || i > 2) return; const at = order[i], n = at === safe ? 1 : 2; d.x += (X[at] - d.x) * 0.16; d.setFlipX(X[at] < d.x - 1).setFrame(u < 26 ? 2 + Math.floor(t / 6) % 3 : 5); bark.x = X[at]; if (u === 40 || n === 2 && u === 62) { Sounds.woof(n === 1 ? 1.2 : 0.75); bark.setText(u === 40 ? 'WOOF!' : 'WOOF! WOOF!').setColor(n === 1 ? '#8be07a' : '#ff8a7a'); } if (u === S - 4) bark.setText(''); g2.clear(); if (n === 2 && u > 44 && !soft) paleEye(g2, X[at] - 8, 134, 5, K.ramp(u, 44, 56), X[at], 300);
        });
    };
    const three = () => {
        hush(1); const g = back(); g.fillStyle(0x17121a, 1).fillRect(...FR); const d = cut(K.who(400, 372, 'dogGolden', 8, 1485)).setOrigin(0.5, 0.9).setFrame(5), b = K.text(400, 74, '', '34px', '#ff8a7a'), w = words(); K.wait(480, () => { K.wipe(); hush(0); pup.follow = false; talk([[player, 'Three barks? You never did that before. What does it mean?'], [null, `(${DOG_NAME} walks backwards. He does not look at the doors. He looks at YOU.)`], [player, 'All right. Stay here, and I will go through the safe door alone.']], kid); }, t => {
            if (t === 30) w.setText(`${DOG_NAME} turns round. He looks at you.`); if ([110, 160, 230].includes(t)) { Sounds.woof([0.9, 0.8, 0.6][[110, 160, 230].indexOf(t)]); b.setText(['WOOF!', 'WOOF! WOOF!', 'WOOF! WOOF! WOOF!'][[110, 160, 230].indexOf(t)]); } if (t === 270) { dread(); w.setText('Three. He has NEVER done that before.'); } d.setScale(8 + K.ramp(t, 230, 470) * 1.2);
        });
    };

    // ---- 6. The new kid ----
    let kidO = null;
    const kid = () => {
        next(6); pup.here = false; B.night = 0.35; appearIn(scene, 'school', 1.5, 6.5, 1200); makeTeacherTexture(scene); const mia = B.mia = addCast('Mia', 'teacherTex', { v: 'hfc_female', rate: 0.9 }, 'school', 4.5, 1.8); kidO = addCast('Kid', person('newKidTex', { skin: '#e4e6ea', hair: '#16161e', shirt: '#2e3440', pants: '#1a1c24', sex: 'boy', age: 9 }), KIDV, 'school', 3.5, 6.5);
        talk([[mia, `Hello, ${PLAYER_NAME}. We have a new kid. This is ${KID_NAME}. Nobody ever saw ${KID_NAME} eat, or blink.`], [kidO, 'Hello. I want to go home with you. But first, we play a game.'], [kidO, 'Look into my eyes. Who blinks first, loses.']], stare);
    };
    const stare = () => {
        hush(1); const g = back(); g.fillStyle(0x20252c, 1).fillRect(...FR); const k = cut(K.who(400, 590, 'newKidTex', 15)), e = cut(top()), lids = top(1487), w = words(400, '22px'), num = K.text(660, 66, '10', '34px'); let shut = 0, left = 600; w.setText('Do not blink! Press when your eyes close.');
        const btn = K.add(bigButton(scene, 400, 500, '👁️ Eyes OPEN!', () => { if (!gamePaused) { shut = Math.max(0, shut - 0.36); Sounds.click(); } }, { depth: 1500, w: 340, h: 84 }), 1500); B.open = btn;
        beginFright('bonusStare', t => {
            shut += (soft ? 0.0034 : ultra() ? 0.0068 : 0.0055); left--; num.setText(`${Math.max(0, Math.ceil(left / 60))}`); k.setScale(15 + (600 - left) / 400); lids.clear().fillStyle(0x050306, 1).fillRect(FR[0], FR[1], FR[2], 165 * Math.min(1, shut)).fillRect(FR[0], FR[1] + 330 - 165 * Math.min(1, shut), FR[2], 165 * Math.min(1, shut)); if (t % 60 === 0) Sounds.heartbeat(0.25); if (left === 300) { dread(); w.setText('They do not blink. They do not breathe...'); }
            if (shut >= 1) { endFright(); K.wipe(); tryAgain(scene, '"You blinked."', () => {}); B.again = stare; return; } if (left <= 0) { endFright(); K.wipe(); hush(0); Sounds.coin(); talk([[player, 'I won! I did not blink. So YOU have the missing eye!'], [kidO, 'No. I never blink, because I am a ghost. That is normal for ghosts.'], [kidO, `But you are not a ghost, ${PLAYER_NAME}. You did not blink for one whole minute.`], [kidO, 'People blink. Look at the old stone, behind the corn. Hurry!']], corn); }
        });
    };

    // ---- 7. The corn maze ----
    const C = ROOMS.corn, plants = C.furn.map(f => { const w = gridToWorld(C.x0 + f.x + 0.5, f.y + 0.5), i = scene.add.image(w.x, w.y + 9, ART.corn(scene)).setOrigin(0.5, 1).setDepth(100 + f.x + f.y + 1.02).setVisible(false); i.at = [C.x0 + f.x + 0.5, f.y + 0.5]; bonusBits.push(i); return i; });
    const run = B.run7 = { room: 'corn', gx: 0, gy: 0, path: [], wait: 0, sprite: null };
    const START7 = () => { appearIn(scene, 'corn', 0.5, 9.5); Object.assign(run, { gx: C.x0 + 12.5, gy: 1.5, path: [], wait: 60 }); B.px = player.gx; B.py = player.gy; };
    const corn = () => {
        next(7); kidO.here = B.mia.here = false; B.night = 0.6; appearIn(scene, 'corn', 0.5, 9.5, 1200); talk([[player, 'The corn is taller than me. And something runs in there!'], [null, '(When the corn shakes near you, STAND STILL. It only hears your steps.)']], () => { START7(); B.step = 7; B.got = 0; B.noHaunt = true; updateHud(); goal('🏮 Light 3 lanterns. Stand still when it is near!'); for (const p of [[3.5, 1.5], [9.5, 9.5], [12.5, 2.5]]) addItem('corn', '🏮', () => { B.got++; updateHud(); Sounds.coin(); if (B.got === 3) { B.step = 0; B.noHaunt = false; goal(''); talk([[player, 'All the lanterns are on. There is the old stone!']], stone); } }, p); });
    };
    const runner = () => {
        const moved = Math.hypot(player.gx - B.px, player.gy - B.py) > 0.004, d = Math.hypot(run.gx - player.gx, run.gy - player.gy); B.px = player.gx; B.py = player.gy; B.still = moved ? 0 : (B.still || 0) + 1;
        if (run.wait > 0) run.wait--; else if (!run.path.length) { const near = Math.random() < 0.55, f = near ? { gx: Math.floor(player.gx) + 0.5, gy: Math.floor(player.gy) + 0.5 } : randomFreeTile('corn', 0); run.path = findPath(run, (a, b) => a === Math.floor(f.gx - C.x0) && b === Math.floor(f.gy)) || []; run.wait = near ? 0 : 30; if (d < 1.8) { run.path = []; const g = randomFreeTile('corn', 6); if (g) run.path = findPath(run, (a, b) => a === Math.floor(g.gx - C.x0) && b === Math.floor(g.gy)) || []; } }
        if (run.path.length) { stepPath(run, soft ? 0.032 : ultra() ? 0.05 : 0.042); if (B.t % 22 === 0 && d < 8) Sounds.noise(0.2, Math.min(0.2, 0.3 / Math.max(1, d)), 'highpass', 2200); }
        if (d < 3 && B.t % 40 === 0) Sounds.heartbeat(0.4); if (d < 4.6 && !B.warn) { B.warn = 1; caption('It is near! STAND STILL!', 90); } if (d > 5.4) B.warn = 0; if (d < (soft ? 1.3 : 1.7) && B.still < 9) { dread(); tryAgain(scene, 'It heard your steps.', START7); }
    };

    // ---- 8. The stone ----
    const stone = () => {
        next(8); hush(1); back(ART.stone(scene)); const T = (y, s, z) => K.text(401, y, s, z, '#1c2224').setStroke('#9aa09c', 1), a = T(150, '', '38px'), b = T(206, '', '22px'), w = words(); K.wait(480, () => { K.wipe(); hush(0); talk([[player, 'That is MY name! And the date is tomorrow. Who wrote that?'], [player, 'The writing is still wet. I have to find out who did this!']], hand); }, t => { if (t < 100) a.setText(PLAYER_NAME.toUpperCase().slice(0, Math.floor(t / 22))); if (t > 0 && t < 100 && t % 22 === 0) Sounds.scrape(); if (t === 190) { b.setText('TOMORROW'); dread(); w.setText('An old stone. With a very new date.'); } if (t === 350) w.setText('The letters are not old. They are WET.'); });
    };
    const hand = () => {
        const g = back(); g.fillStyle(0x2a2420, 1).fillRect(...FR); const L = Phaser.Utils.Array.Shuffle([[`${PARTNER_NAME}'s letter`, 0], ['Rattlegrim\'s wall', 1], [`${PLAYER_NAME}'s notebook`, 2]]), wave = (x, y, k, col) => { g.lineStyle(4, col, 1); let P = null; for (let i = 0; i < 40; i++) { const u = i / 39, X = x + u * 120, Y = y + (k === 0 ? Math.sin(u * 30) * 7 : k === 1 ? (i % 2 ? 15 : -15) : Math.sin(u * 17) * 14 + Math.sin(u * 41) * 5); if (P) g.lineBetween(P[0], P[1], X, Y); P = [X, Y]; } };
        g.fillStyle(0x8b918f, 1).fillRect(300, 50, 200, 92); K.text(400, 64, 'the stone', '15px', '#1c2224').setStroke('#8b918f', 0); wave(340, 104, 2, 0x1c2224); L.forEach(([n, k], i) => { const x = 215 + i * 185; g.fillStyle(0xe8dcc0, 1).fillRect(x - 80, 176, 160, 140); K.text(x, 194, n, '14px', '#3a2a22').setStroke('#e8dcc0', 0); wave(x - 60, 250, k, 0x2a2030); });
        const ask = () => chooseMany('Whose writing is on the stone?', L.map(([n, k]) => [`✍️ ${n.replace(/'s.*/, '')}`, () => { if (k !== 2) { Sounds.pop(); caption('No. Look at the waves again!', 120); ask(); return; } dread(); K.wipe(); talk([[player, 'That is... MY handwriting. I wrote this. Last night, in my sleep.'], [player, 'I wanted to warn myself. But of what?'], [null, '(The doll. The photos. Three barks. And you did not blink...)']], mirror); }])); ask();
    };
    const mirror = () => {
        hush(1); const g = back(); g.fillStyle(0x3a4650, 1).fillRect(...FR); const s = cut(K.who(400, 640, 'playerTex', 13)), e = cut(top()), w = words(); w.setText('You look into the water next to the stone.');
        K.wait(620, () => { K.wipe(); hush(0); talk([[player, 'It is in ME. The missing eye is in MY eye!'], [player, 'That is why it always knew where I was. It could see everything that I saw!'], [NINE, 'Give it back to me... I cannot sleep with only eight...']], give); }, t => { s.setScale(13 + K.ramp(t, 100, 600)); const z = s.scaleX, x = 400 + (17.6 - 14.9) * z, y = 640 - 32 * z, o = K.ramp(t, 240, 300); e.clear(); if (o) { paleEye(e, x, y, 24 * z / 13, o, x + Math.sin(t / 35) * 200, y + Math.cos(t / 47) * 90); } if (t === 150) w.setText('One of your eyes is not yours.'); if (t === 250) { dread(); if (!soft) Sounds.heartbeat(0.5); } if (t === 420) w.setText('It moves. But you did not move it.'); });
    };
    const eyes8 = (g, t, nine) => NINE_EYES.forEach(([x, y, r], i) => { const X = 400 + (x - 100) * 2.8, Y = 205 + (y - 105) * 1.9; if (i === 3 && !nine) { g.fillStyle(0x3a0a12, 1).fillCircle(X, Y, r * 2.4).fillStyle(0x000000, 1).fillCircle(X, Y, r * 2); return; } paleEye(g, X, Y, r * (soft ? 1.6 : 2.3), (t + i * 47) % 230 < 9 ? 0.1 : i === 3 && nine ? nine : 1, 400 + Math.sin(t / 50) * 200, 440); });
    const give = () => {
        hush(1); back(ART.zero(scene)); const g = top(), w = words(400); dread(); K.wait(200, ask, t => { g.clear(); eyes8(g, t); if (t === 20) w.setText('Nocturnine. Eight eyes, and one hole.'); });
        function ask() { w.setText(''); choose('What do you do?', '🤲 Give the eye back', () => K.wait(330, () => { K.wipe(); hush(0); talk([[NINE, 'Nine... Now I can close them all, and sleep...'], [player, 'Good night. And please stay asleep!'], [NINE, 'Thank you, Suzy... I saw so many things with you...']], fin); }, t => { g.clear(); eyes8(g, t, K.ramp(t, 150, 200)); const k = K.ramp(t, 10, 150); if (k < 1) paleEye(g, 400 + Math.sin(k * 9) * 60, 440 - k * 250, 15, 1, 400, 100); if (t === 150) { Sounds.keyFound(); w.setText('NINE.'); } }), '🙈 Keep it', () => { Sounds.pop(); w.setText('Your hand wants to keep it. Your hand is not listening to you!'); K.wait(170, ask, t => { g.clear(); eyes8(g, t); }); }); }
    };
    const fin = () => {
        B.night = 0.1; appearIn(scene, 'office', 4.5, 4.5, 1200); partner.here = true; standNear(partner); put(pup, 'office', 6.5, 5.5); Sounds.woof(1.2);
        talk([[null, `(${DOG_NAME} looks at you. He barks. ONE time.)`], [player, 'One bark! That means safe. It is really gone!'], [partner, `Good to have you back, ${PLAYER_NAME}. You were a bit strange this week.`]], () => { if (soft) { bonusEnd(scene, 'ONE BARK', 'Safe! And the doll got a new button for her eye. 🧸\nShe likes it very much. 🐶'); return; } saw(); });
    };
    // 😱 / 💀: what the eye saw
    const saw = () => {
        hush(1); back(ART.zero(scene)); const g = top(), w = words(430, '25px'), L = ['It is asleep now. And it dreams.', 'It dreams of everything that the eye saw.', 'It saw the doll. It saw the corn. It saw the stone.', 'And it saw somebody else. All the time.', 'Somebody who looks at Suzy through a window.', 'A window that glows in the dark.', 'It is YOU.'], S = 165, N = L.length * S + (ultra() ? 260 : 120);
        K.wait(N, () => { hush(0); bonusEnd(scene, 'IT SAW YOU TOO', 'Do not worry. It is asleep. 😴\nMostly. 👁️'); }, t => { const i = Math.min(L.length - 1, Math.floor(t / S)); if (t % S === 1 && t < L.length * S) { w.setText(L[i]); if (i === 3 || i === 6) dread(); else Sounds.breath(); } g.clear(); const o = i < 3 ? 0 : i === 6 ? K.ramp(t - 6 * S, 30, 44) : 0.22 * K.ramp(t - 3 * S, 0, 90), z = 70 + (i === 6 ? K.ramp(t, 6 * S, N) * 60 : 0); if (o) paleEye(g, 400, 205, z, o, 400 + Math.sin(t / 60) * 60, 260); if (ultra() && t > 7 * S) NINE_EYES.forEach(([x, y, r], k) => { if (k !== 3) paleEye(g, 400 + (x - 100) * 7.4, 205 + (y - 105) * 2.1, r * 2.2, K.ramp(t, 7 * S + k * 12, 7 * S + 12 + k * 12), 400, 300); }); });
    };

    B.label = () => null; B.use = () => {}; B.shut = to => B.step === 1 && ['hall', 'nursery'].includes(to) ? null : 'Not now!';
    B.start = { doll1, smile1, bath, tug, cam, photos, barks, sniff, three, kid, stare, corn, stone, hand, mirror, give, fin, saw };       // for the tests
    B.draw = () => {
        const free = !fright && !talking.on; dollS.setVisible(!!B.dollOn && player.room === 'nursery'); smileB.setVisible(B.step === 2 && free); stopB.setVisible(B.step === 7 && free); photoB.setVisible(B.step === 4 && free).setAlpha(B.cool > 0 ? 0.45 : 1);
        if (pup.here) pup.sprite.setFrame(pup.path.length ? 2 + Math.floor(B.t / 7) % 3 : 5);
        if (player.room === 'street') for (const o of folk) if (o.here) { const s = o.sprite, k = s.flipX ? -1 : 1; bonusG.lineStyle(2.4, 0xfff4e0, 1).beginPath().arc(s.x + k * 6, s.y - 43, 7, 0.25, Math.PI - 0.25).strokePath(); }
        if (B.step === 2) { const x = player.sprite.x, y = player.sprite.y - 84; bonusG.fillStyle(0x100c14, 0.9).fillRect(x - 32, y, 64, 9).fillStyle(B.smile < 0.35 ? 0xff5a4a : 0xffd76a, 1).fillRect(x - 30, y + 2, 60 * Math.max(0, B.smile), 5); }
        if (B.flash > 0) B.flash--; if (B.cool > 0) B.cool--; flashR.setAlpha(B.step === 4 ? Math.max(0, (B.flash - 45) / 25) * 0.55 : 0); const on = it.here && player.room === 'school' && B.flash > 0; it.sprite.setVisible(on);
        if (on) { placeSprite(it); const a = Math.min(1, B.flash / 25); it.sprite.setAlpha(a); const z = it.sprite.scaleX; NINE_EYES.forEach(([x, y, r], i) => { if (i !== 3) paleEye(bonusG, it.sprite.x + (x - 100) * z, it.sprite.y - (288 - y) * z, Math.max(2.4, r * z * 1.2), a, player.sprite.x, player.sprite.y - 30); }); }
        const field = player.room === 'corn'; for (const p of plants) { p.setVisible(field); if (!field) continue; const d = B.step === 7 ? Math.hypot(p.at[0] - run.gx, p.at[1] - run.gy) : 9; p.setAngle(d < 1.9 && run.path.length ? Math.sin(B.t / 3 + p.x) * 13 * (1 - d / 2.2) : Math.sin(B.t / 50 + p.x) * 1.6); }
        if (field && B.step === 7 && !soft && run.path.length) { const w = gridToWorld(run.gx, run.gy); bonusG.fillStyle(0x040305, 0.55).fillEllipse(w.x, w.y - 12, 26, 40); paleEye(bonusG, w.x - 6, w.y - 24, 3, 1); paleEye(bonusG, w.x + 6, w.y - 24, 3, 1); }
    };
    B.run = () => {
        if (B.again) { const f = B.again; B.again = null; f(); return; }
        if (B.step === 1 && player.room !== was) { was = player.room; if (was === 'nursery') doll2(); }
        if (B.step === 2) { B.smile -= soft ? 0.0022 : ultra() ? 0.0048 : 0.0038; if (B.t % 150 === 0) for (const o of folk) walkTo(o, ROOMS.street.x0 + 2.5 + Math.floor(Math.random() * 8), 3.5 + Math.floor(Math.random() * 4)); if (B.smile <= 0) caught2(); }
        if (B.step === 4) seek(); if (B.step === 7) runner();
    };
    doll1();
}
