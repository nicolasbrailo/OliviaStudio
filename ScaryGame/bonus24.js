// ===========================
// BONUS CHAPTER 39: THE HOUSE THAT IS HUNGRY (8 ideas, one story)
// ===========================
// Owner, after 8 ideas: "all of them".
//  1 one door is gone every night (tap the wall that breathes)   2 the thing in the wall
//  (count its knocks)   3 the coat on the chair (lamp on, lamp off)   4 dinner with nobody
//  (keep the spoon going)   5 the bedtime story (do NOT do what the radio says)   6 the
//  long hallway (shield the candle)   7 Pluto growls at Cody (ask what the house cannot
//  know)   8 the tiny door that grows (which one is the good one?), then run!
// Clues: the knocks are 5, 4, 5 = LEAVE THIS HOUSE. The house hears everything that is said
// INSIDE it; Cody told his secret (butterflies) in the garden. The secret: the house eats
// the people who live in it, and they were the ones who knocked, to warn Suzy.
// The house stays bad, and hungry. 😱 / 💀: one door too many in Suzy's new flat, and count
// the doors in YOUR house. Rooms: garden, hungry. Big face: HFACE.house (haunt.js).
// Every timer is 10 seconds (owner, about bonus 37 and 38: "make the seconds to 10 secs").

const HOUSE_NAME = 'Hollowmaw';          // owner: "you name the house" (a maw is a big hungry mouth)
BONUS.push('The House That Is Hungry');
BRIDGES.push('Suzy does not want to live so high up any more. And look, she found a house! It is big, and very cheap. Nobody ever moved out of it.');

Object.assign(ART, {
    // The house from the front: it has a face (580 x 330)
    house: s => paintArt(s, 'artHouse', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#141626'], [0.6, '#3a3048'], [0.78, '#54404a'], [0.79, '#1c2018'], [1, '#0a0c08']]); artOval(c, 90, 60, 26, 26, '#d8d4c0'); artGlow(c, 90, 60, 90, '220,215,190', 0.3);
        for (const x of [40, 520]) artTree(c, x, 300, 62, -1.57, 9, '#0a080c');
        artPoly(c, [[150, 130], [290, 18], [430, 130]], '#1c1420'); artBox(c, 172, 126, 236, 150, '#4a3a44'); for (let y = 134; y < 276; y += 11) artLine(c, [[172, y], [408, y + artR(-1.5, 1.5)]], 1.4, 'rgba(10,6,12,.45)'); artBox(c, 372, 40, 24, 62, '#241a26');
        for (const x of [222, 358]) { artBox(c, x - 32, 146, 64, 50, '#1a1018'); artBox(c, x - 26, 152, 52, 38, '#e8b85a'); artGlow(c, x, 171, 70, '255,190,90', 0.4); artPoly(c, [[x - 38, 146], [x + 38, 146], [x + (x < 290 ? 38 : -38), 130]], '#1c1420'); }
        artPoly(c, [[246, 276], [250, 222], [290, 206], [330, 222], [334, 276]], '#0a0406'); for (let i = 0; i < 6; i++) artPoly(c, [[252 + i * 13, 220 - Math.sin((i + 0.5) / 6 * 3.14) * 11], [264 + i * 13, 220 - Math.sin((i + 0.5) / 6 * 3.14) * 11], [258 + i * 13, 236 - Math.sin((i + 0.5) / 6 * 3.14) * 8]], '#c8bca0');
        artPoly(c, [[262, 276], [318, 276], [352, 330], [224, 330]], '#7a2432'); artOld(c, w, h, 18);
    }),
    // The upstairs wallpaper (580 x 330)
    paperWall: s => paintArt(s, 'artPaperWall', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#2e2030'], [0.82, '#4e3444'], [0.83, '#2a1a18'], [1, '#120a0a']]); for (let x = 0; x < w; x += 29) artBox(c, x, 0, 13, 270, 'rgba(255,220,220,.045)'); for (let y = 24; y < 260; y += 42) for (let x = 14; x < w; x += 58) { artOval(c, x + (y % 84 ? 29 : 0), y, 6, 8, 'rgba(180,120,130,.22)'); artLine(c, [[x + (y % 84 ? 29 : 0), y + 7], [x + (y % 84 ? 29 : 0), y + 20]], 1.4, 'rgba(180,120,130,.2)'); }
        artBox(c, 0, 264, 580, 10, '#1c1010'); for (let i = 0; i < 8; i++) artLine(c, [[i * 82, 274], [i * 100 - 60, 330]], 2, 'rgba(0,0,0,.4)'); artOld(c, w, h, 16);
    })
});

function bonusHungry(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, FR = [110, 40, 580, 330], CREAM = '#eae4d8';
    const RADIO = { name: 'Radio', voice: { v: 'alan', rate: 0.92 } }, OLD = { name: 'Somebody', voice: { v: 'john', rate: 0.9 } }, IN_WALL = { name: PARTNER_NAME, voice: partner.voice }, FAKE = partner;
    const dread = () => { if (!soft) Sounds.dread(); }, next = n => { B.no = n; B.step = 0; updateHud(); goal(''); }, hush = on => { music.hush = on && Sounds.ctx ? Sounds.ctx.currentTime + 90 : 0; };
    const back = key => { const g = K.open(); if (key) K.add(scene.add.image(400, 205, key), 1483); return g; }, plain = col => { const g = back(); g.fillStyle(col, 1).fillRect(...FR); return g; }, top = (d = 1485) => K.add(scene.add.graphics(), d), words = (y = 404, size = '22px') => K.text(400, y, '', size, CREAM);
    const cut = o => { const m = scene.make.graphics().setScrollFactor(0); m.fillStyle(0xffffff, 1).fillRect(...FR); bonusBits.push(m); return o.setMask(m.createGeometryMask()); };
    const btn = (label, x, y, f, w = 240) => K.add(bigButton(scene, x, y, label, () => { if (!gamePaused) f(); }, { depth: 1500, w, h: 80 }), 1500), tap = (x, y, w, h, f) => { const z = K.add(scene.add.rectangle(x, y, w, h, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 1486); z.on('pointerdown', () => { if (!gamePaused) f(); }); return z; };
    const oops = (words, again) => { K.wipe(); hush(0); tryAgain(scene, words, () => {}); B.again = again; }, say = lines => (t, w) => { for (const [at, s, f] of lines) if (t === at) { w.setText(s); if (f) f(); } }, shuffle = a => Phaser.Utils.Array.Shuffle(a);
    const bar = (g, k, col = 0xd84a4a) => g.fillStyle(0x100c14, 0.9).fillRect(300, 48, 200, 12).fillStyle(col, 1).fillRect(302, 50, 196 * Phaser.Math.Clamp(k, 0, 1), 8), LEN = 600, secs = (c, t, e) => c.setText(`${e} ${Math.max(0, Math.ceil((LEN - t) / 60))}`);
    Object.assign(B, { no: 1, night: 0.3, quiet: true }); partner.here = true; B.hud = () => `🏚️ ${B.no}/8`;
    const pup = addCast('Pup', 'dogGolden', { v: 'amy', rate: 1 }, 'garden', 3.5, 6.5); pup.sprite.setOrigin(0.5, 0.9);

    // ---- In the garden, where the house cannot hear you ----
    const start = () => {
        appearIn(scene, 'garden', 4.5, 5.5, 1200); talk([[partner, 'Here it is, Suzy! The house was so cheap. Nobody else wanted it.'], [player, 'I like it! It has big windows, and a very big door.'], [partner, `There is a name on the letter box. It says ${HOUSE_NAME}. What a strange name!`], [partner, 'Wait. Before we go in, I must tell you a secret. Out here, in the garden.'], [partner, 'I am terribly afraid of butterflies. Please do not laugh at me!'], [player, 'I will never laugh at you. Come on, let us go in!']], front);
    };
    const lids = (g, k) => { for (const x of [332, 468]) g.fillStyle(0x1a1018, 1).fillRect(x - 27, 191, 54, 40 * k); };
    const front = () => {
        hush(1); back(ART.house(scene)); const g = cut(top()), w = words(), L = say([[20, 'What a friendly face it has, that house.'], [190, 'Wait. Did it just blink?'], [360, 'The door opens all by itself. It is warm inside.', () => { Sounds.creak(0.3); dread(); }]]);
        K.wait(540, () => { K.wipe(); hush(0); B.night = 0.42; appearIn(scene, 'hungry', 4.5, 4.5, 1100); Object.assign(pup, { room: 'hungry', gx: ROOMS.hungry.x0 + 2.5, gy: 5.5 }); talk([[partner, 'This is your bedroom! I will sleep downstairs. Good night, Suzy.'], [player, 'Good night, Cody! And Pluto sleeps here, with me.'], [player, 'Look, there is a tiny door in the wall. It is only big enough for a mouse!']], () => { partner.here = false; B.eaten = shuffle([0, 1, 2, 3, 4]); doors(0); }); }, t => { L(t, w); g.clear(); lids(g, K.ramp(t, 150, 158) * (1 - K.ramp(t, 166, 176))); });
    };

    // ---- 1. The hungry house: which door is gone? ----
    const X5 = [168, 284, 400, 516, 632], COL5 = [0x8a3a3a, 0x3a5a8a, 0x4a7a4a, 0x9a7a3a, 0x6a4a8a];
    const doors = r => {
        if (!r) next(1); hush(1); back(ART.paperWall(scene)); const g = cut(top()), dk = top(1486), w = words(), before = B.eaten.slice(0, r), gone = B.eaten[r], A = 150; let on = false; B.goneDoor = gone;
        w.setText(r ? 'The next night. Look at the doors!' : 'The hallway upstairs. Five doors. Remember them!');
        B.tapDoor = i => { if (!on) return; if (i !== gone) { Sounds.pop(); w.setText(before.includes(i) ? 'That one was gone before. Which is NEW?' : 'That door is still here. Which one is GONE?'); return; } on = false; Sounds.coin(); endFright(); if (r < 2) { doors(r + 1); return; } K.wipe(); hush(0); dread(); talk([[player, 'The wall is warm. And it goes in and out. It is BREATHING!'], [player, 'Three doors are gone. I think that this house is eating them.'], [null, '(Something knocks. It is INSIDE the wall.)']], () => wall(0)); };
        X5.forEach((x, i) => tap(x, 205, 108, 230, () => B.tapDoor(i)));
        beginFright('bonusDoors', t => {
            const n = K.ramp(t, A, A + 18) * (1 - K.ramp(t, A + 75, A + 100)), night = t > A + 40; g.clear();
            X5.forEach((x, i) => { if (before.includes(i) || (night && i === gone)) { if (i === gone && t > A + 90) { const b = Math.sin(t / 26); g.fillStyle(0xc85a5a, 0.13 + b * 0.07).fillEllipse(x, 205, 78 + b * 12, 176 + b * 18).lineStyle(2, 0x1a0c12, 0.35 + b * 0.15).strokeEllipse(x, 205, 82 + b * 12, 182 + b * 18); } return; } g.fillStyle(0x1a1010, 1).fillRect(x - 40, 116, 80, 190).fillStyle(COL5[i], 1).fillRect(x - 34, 122, 68, 184).fillStyle(0x000000, 0.22).fillRect(x - 25, 134, 50, 62).fillRect(x - 25, 212, 50, 76).fillStyle(0xe8c86a, 1).fillCircle(x + 25, 208, 5); });
            dk.clear().fillStyle(0x020204, n).fillRect(...FR); if (t === A + 14) { w.setText('Night... You hear somebody chewing.'); for (let i = 0; i < 4; i++) Sounds.noise(0.16, 0.3, 'lowpass', 500, 160, 0.02, i * 0.28); } if (t === A + 100) { on = true; w.setText('Morning! Which door is GONE? Tap the place.'); } if (on && t % 160 === 0) Sounds.breath();
        });
    };

    // ---- 2. The thing in the wall: knock the same number ----
    const KNOCKS = [5, 4, 5];
    const crack = (g, k) => { g.clear().lineStyle(4 + k * 3, 0x0a0508, 1).lineBetween(400, 110, 384 - k * 4, 150).lineBetween(384 - k * 4, 150, 412 + k * 4, 190).lineBetween(412 + k * 4, 190, 392, 236).lineBetween(392, 236, 404, 276).lineBetween(412 + k * 4, 190, 452, 212).lineBetween(384 - k * 4, 150, 344, 166); if (k) g.fillStyle(0xd8c8b8, k * 0.8).fillCircle(360, 300 - k * 30, 3).fillCircle(430, 310 - k * 40, 2.5).fillCircle(396, 316 - k * 26, 3); };
    const wall = r => {
        if (!r) next(2); hush(1); back(ART.paperWall(scene)); const g = cut(top()), w = words(), hand = K.text(400, 348, '', '26px'), N = KNOCKS[r], at = []; let last = 60, mine = 0, bad = 0, off = 0; for (let i = 0; i < N; i++) { at.push(last); last += Phaser.Math.Between(38, soft ? 48 : 66); } const end = last + 24; B.need = N; let on = false; w.setText('Shhh. Listen, and COUNT the knocks!');
        B.knock = () => { if (!on) return; mine = Math.min(9, mine + 1); Sounds.tone(150, 0.1, 'sine', 0.5, 0, 70); hand.setText('👊'.repeat(mine)); };
        B.doneKnock = () => { if (!on || !mine) return; if (mine === N) { on = false; Sounds.coin(); endFright(); if (r < 2) { wall(r + 1); return; } K.wipe(); hush(0); talk([[player, 'Five knocks. Four knocks. Five knocks. What does it want to tell me?'], [player, 'Maybe they are words. Five letters, four letters, five letters.'], [null, '(It is late. You go to bed. There is a coat on the chair.)'], [player, 'That is strange. I do not have a coat like that.']], coat); return; } mine = 0; hand.setText(''); on = false; if (++bad > 2) { endFright(); oops('It is quiet. Now it knows which room you are in.', () => wall(r)); return; } Sounds.scrape(); w.setText('Not the same! It knocks again...'); off = -1; };
        btn('👊 Knock', 270, 500, () => B.knock()); btn('✅ Done', 530, 500, () => B.doneKnock());
        beginFright('bonusWall', t => { if (off < 0) off = t; const q = t - off, i = at.findIndex(a => q >= a && q < a + 14); if (at.includes(q)) { Sounds.tone(120, 0.14, 'sine', 0.8, 0, 50); Sounds.noise(0.08, 0.3, 'lowpass', 420, 100, 0.004); } crack(g, i < 0 ? 0 : 1 - (q - at[i]) / 14); if (q === end) { on = true; w.setText('Now you! Knock the same number.'); } });
    };

    // ---- 3. The coat on the chair ----
    const coat = () => {
        next(3); hush(1); const g0 = plain(0x1c1a28); g0.fillStyle(0x120e16, 1).fillRect(110, 290, 580, 80); const g = cut(top()), w = words(), cnt = K.text(400, 24, '', '22px'), come = 1 / (60 * (soft ? 6 : ultra() ? 3.4 : 4.4)); let near = 0, heat = 0, lit = false, broke = 0; w.setText('Lamp ON: he stops. But the lamp gets hot!');
        B.lampState = () => [near, heat, lit, broke]; B.lamp = () => { if (broke) { Sounds.pop(); return; } lit = !lit; Sounds.click(); lb.label.setText(lit ? '🌑 Lamp OFF' : '💡 Lamp ON'); }; const lb = btn('💡 Lamp ON', 400, 500, () => B.lamp(), 300);
        beginFright('bonusCoat', t => {
            secs(cnt, t, '🌅'); if (broke && --broke === 0) heat = 0.4; if (lit) { near = Math.max(0, near - 0.003); heat += 1 / 150; if (heat >= 1) { lit = false; broke = 80; Sounds.pop(); lb.label.setText('💡 Lamp ON'); w.setText('Too hot! The lamp goes out!'); } } else { near += come; if (!broke) heat = Math.max(0, heat - 1 / 170); if (t % 50 === 0) Sounds.step(0.25 + near * 0.5); }
            g.clear(); const x = 560 - near * 160, y = 316 + near * 50, z = 0.85 + near * 1.5; g.fillStyle(0x3a2a22, 1).fillRect(524, 236, 9, 96).fillRect(586, 262, 9, 70).fillRect(524, 268, 70, 11);
            if (lit) { g.fillStyle(0xffd890, 0.17).fillCircle(210, 200, 330).fillStyle(0xffd890, 0.16).fillCircle(210, 200, 170); g.fillStyle(0x4a5a48, 1).fillRoundedRect(518, 222, 66, 86, 12).fillRect(512, 236, 15, 62).fillRect(574, 236, 15, 62).lineStyle(2, 0x2a3428, 1).lineBetween(551, 230, 551, 306); for (let i = 0; i < 3; i++) g.fillStyle(0xd8c88a, 1).fillCircle(556, 246 + i * 20, 3); g.fillStyle(0x2a2420, 1).fillEllipse(551, 218, 56, 11).fillRect(534, 200, 34, 18); }
            else { g.fillStyle(0x05040a, 1).fillRoundedRect(x - 32 * z, y - 104 * z, 64 * z, 108 * z, 14 * z).fillCircle(x, y - 118 * z, 17 * z).fillEllipse(x, y - 128 * z, 56 * z, 11 * z).fillRect(x - 16 * z, y - 148 * z, 32 * z, 20 * z); if (!soft || near > 0.5) for (const q of [-7, 7]) paleEye(g, x + q * z, y - 117 * z, 3 * z, 0.35 + near * 0.65, 400, 300); }
            g.fillStyle(0x4a3426, 1).fillRect(166, 268, 88, 70).fillStyle(0x8a7a5a, 1).fillRect(206, 226, 8, 42).fillStyle(lit ? 0xffe8a8 : broke ? 0x3a1c18 : 0x4a4034, 1).fillPoints([{ x: 178, y: 230 }, { x: 242, y: 230 }, { x: 226, y: 184 }, { x: 194, y: 184 }], true); g.fillStyle(0x100c14, 0.9).fillRect(160, 348, 100, 10).fillStyle(heat > 0.7 ? 0xff5a3a : 0xffb04a, 1).fillRect(162, 350, 96 * Math.min(1, heat), 6);
            if (near > 0.6 && t % 24 === 0) Sounds.heartbeat(0.5); if (near >= 1) { endFright(); oops('He bends down to you. "Get up," he whispers.', coat); return; } if (t >= LEN) { endFright(); K.wipe(); hush(0); Sounds.keyFound(); talk([[player, 'It is morning! And it is only a coat. An old, old coat.'], [null, '(There is a note in the pocket. "I lived here, too. You do not have to be afraid of ME.")'], [player, 'Not of him? Then of what? And look, the tiny door is bigger today!'], [IN_WALL, 'Suzy, dinner is ready! Come down to the kitchen!']], table); }
        });
    };

    // ---- 4. Dinner with nobody ----
    const table = () => { next(4); talk([[player, 'Four plates? But there are only two of us!'], [IN_WALL, 'The others are already here. Please do not stop eating. They do not like that.']], dinner); };
    const dinner = () => {
        hush(1); const g0 = plain(0x2c2026); g0.fillStyle(0x3a2a30, 1).fillRect(110, 40, 580, 130); const g = cut(top()), w = words(), cnt = K.text(400, 24, '', '22px'), fall = soft ? 0.0042 : ultra() ? 0.0072 : 0.0056; let m = 0.55, bad = 0, sp = 0; w.setText('Tap to eat. Not too slow, and not too fast!');
        B.spoon = () => m; B.eat = () => { m = Math.min(1, m + 0.17); sp = 14; Sounds.tone(1900, 0.05, 'triangle', 0.08); }; btn('🥄 Eat', 400, 500, () => B.eat(), 300); tap(400, 205, 580, 330, () => B.eat());
        beginFright('bonusDinner', t => {
            secs(cnt, t, '🍽️'); m = Math.max(0, m - fall); if (sp) sp--; const slow = m < 0.18, fast = m > 0.9; bad = Math.max(0, bad + (slow || fast ? 1 : -0.4)); g.clear(); const look = Math.min(1, bad / 50);
            [210, 400, 590].forEach((x, i) => { const s = Math.sin(t / 30 + i * 2) * 3; g.fillStyle(0x5a3a2a, 1).fillRoundedRect(x - 40, 84, 80, 130, 10).fillStyle(0x3a2420, 1).fillRect(x - 28, 96, 56, 100); if (look > 0.05) { g.fillStyle(0xb8ccd8, look * 0.35).fillEllipse(x, 190 + s, 74, 90).fillCircle(x, 128 + s, 25); for (const q of [-9, 9]) paleEye(g, x + q, 126 + s, 5.5, soft ? look * 0.6 : look, 400, 360); } });
            g.fillStyle(0x6a4430, 1).fillEllipse(400, 296, 640, 190).fillStyle(0x7a5238, 1).fillEllipse(400, 288, 610, 168); const left = 1 - t / LEN; [[220, 250], [400, 236], [580, 250], [400, 326]].forEach(([x, y], i) => { const z = i === 3 ? 1.5 : 1; g.fillStyle(0xe4dcd0, 1).fillEllipse(x, y, 88 * z, 34 * z).fillStyle(0xc8beb0, 1).fillEllipse(x, y, 66 * z, 24 * z).fillStyle(0xb0552e, 1).fillEllipse(x, y, 60 * z * Math.max(0.12, left), 21 * z * Math.max(0.12, left)); if (i < 3) { const k = Math.sin(t / 11 + i * 2); g.lineStyle(4, 0xc8ccd4, 1).lineBetween(x + 14, y - 4 - Math.max(0, k) * 42, x + 38, y - 22 - Math.max(0, k) * 42).fillStyle(0xc8ccd4, 1).fillEllipse(x + 11, y - 2 - Math.max(0, k) * 42, 14, 9); } }); g.lineStyle(6, 0xd8dce4, 1).lineBetween(420, 318 - sp * 2, 466, 288 - sp * 2).fillStyle(0xd8dce4, 1).fillEllipse(415, 321 - sp * 2, 22, 13);
            g.fillStyle(0x100c14, 0.9).fillRect(250, 48, 300, 18).fillStyle(0x4a9a5a, 0.55).fillRect(250 + 300 * 0.18, 50, 300 * 0.72, 14).fillStyle(slow || fast ? 0xff5a4a : 0xffffff, 1).fillRect(247 + 300 * m, 44, 7, 26); if (slow && t % 20 === 0) w.setText('Too slow! They look at you!'); else if (fast && t % 20 === 0) w.setText('Too fast! They can hear your spoon!'); else if (!slow && !fast && t % 60 === 0) w.setText('Good. Just like that...');
            if (look > 0.5 && t % 22 === 0) Sounds.heartbeat(0.5); if (bad >= 80) { endFright(); oops('"You do not like our food? Then WE will eat."', dinner); return; } if (t >= LEN) { endFright(); K.wipe(); hush(0); Sounds.coin(); dread(); talk([[null, '(All the plates are empty. Three chairs move back, and nobody gets up.)'], [player, 'I want to go to my room. There is a radio. It can read me a story.']], () => radio(0)); }
        });
    };

    // ---- 5. The bedtime story: do NOT do what it says ----
    const STORY = [[[[RADIO, 'Once there was a girl called Suzy. She lived in a hungry house.'], [player, 'That is MY name! Is this a story about me?'], [RADIO, 'It was dark. So Suzy turned on the big light.']], [['💡 Turn on the light', false], ['🪟 Open the window', true], ['🛏️ Go to bed', true]]],
        [[[RADIO, 'Oh. Well. Then Suzy was very tired, and she went to bed.'], [player, 'It says everything BEFORE I do it! I must do something else.']], [['🛏️ Go to bed', false], ['🐶 Pat Pluto', true], ['🎵 Sing a song', true]]],
        [[[RADIO, 'You are a difficult girl. But listen to the end of my story.'], [RADIO, 'Suzy did NOT turn off the radio. No, she never turned it off.']], [['👂 Listen to the end', false], ['🪑 Sit very still', false], ['📻 Turn it OFF', true]]]];
    const radio = r => {
        if (!r) { next(5); B.night = 0.5; appearIn(scene, 'hungry', 5.5, 3.5, 900); } const [L, O] = STORY[r]; B.right = O.find(o => o[1])[0];
        talk(L, () => chooseMany('📻 Do something that is NOT in the story!', shuffle(O.slice()).map(([l, ok]) => [l, () => {
            if (!ok) { oops('"...and that was just what she did. Good girl," says the radio.', () => radio(r)); return; } Sounds.coin(); if (r < 2) { radio(r + 1); return; }
            Sounds.click(); dread(); talk([[RADIO, 'Stop! That is not in my story! That is not...'], [null, '(Click. Then all the lights go out. In the whole house.)'], [player, 'I have one candle. I have to find Cody!']], hallway);
        }])));
    };

    // ---- 6. The long hallway: shield the candle ----
    const hallway = () => {
        next(6); hush(1); const g0 = plain(0x0a070a), g = cut(top()), w = words(), G = soft ? 135 : ultra() ? 84 : 108, NG = 8, MAX = soft ? 5 : 3; let hand = -1, who = 0, flick = 0; const S = []; for (let i = 0; i < NG; i++) S.push(i > 1 && S[i - 1] === S[i - 2] ? -S[i - 1] : i ? (Math.random() < 0.5 ? 1 : -1) : 1); B.wind = S; B.hand = d => { hand = d; Sounds.pop(); }; B.gust = () => 0;
        w.setText('Hold your hand on the side of the WIND!'); btn('👈 Left hand', 250, 500, () => B.hand(-1)); btn('Right hand 👉', 550, 500, () => B.hand(1));
        beginFright('bonusCandle', t => {
            const q = t - 60, i = Math.max(0, Math.floor(q / G)), u = q < 0 ? 0 : (q % G) / G, s = S[Math.min(i, NG - 1)], p = Math.min(1, t / (60 + NG * G)), a = Math.max(0.35, 1 - who * 0.16) * (flick ? 0.35 : 1) + Math.sin(t / 5) * 0.03; B.gust = () => i < NG && u < 0.72 ? s : 0; if (flick) flick--;
            g.clear(); const z = 0.16 + p * p * 0.5, Q = [400, 190]; g.fillStyle(0x4a3440, 0.75 * a).fillPoints([{ x: 110, y: 40 }, { x: Q[0] - 150 * z, y: Q[1] - 100 * z }, { x: Q[0] - 150 * z, y: Q[1] + 110 * z }, { x: 110, y: 370 }], true).fillPoints([{ x: 690, y: 40 }, { x: Q[0] + 150 * z, y: Q[1] - 100 * z }, { x: Q[0] + 150 * z, y: Q[1] + 110 * z }, { x: 690, y: 370 }], true).fillStyle(0x6a2a34, 0.65 * a).fillPoints([{ x: 230, y: 370 }, { x: 570, y: 370 }, { x: Q[0] + 70 * z, y: Q[1] + 110 * z }, { x: Q[0] - 70 * z, y: Q[1] + 110 * z }], true).fillStyle(0x2c1c1a, 1).fillRect(Q[0] - 150 * z, Q[1] - 100 * z, 300 * z, 210 * z).fillStyle(0x8a6a4a, 1).fillRect(Q[0] - 45 * z, Q[1] - 62 * z, 90 * z, 172 * z).fillStyle(0xe8c86a, 1).fillCircle(Q[0] + 32 * z, Q[1] + 30 * z, 5 * z);
            for (let k = 0; k < 5; k++) { const d = ((k / 5 + t / 460) % 1), e = d * d; for (const m of [-1, 1]) g.fillStyle(0x1c1014, 0.8 * a).fillRect(400 + m * (150 * z + (290 - 150 * z) * e) - 12 * e, 190 - 60 * e - 10, 24 * e, 200 * e); }
            for (let k = 0; k < who; k++) { const m = k % 2 ? 1 : -1, x = 400 + m * (238 - Math.floor(k / 2) * 74), y = 206 + Math.sin(t / 26 + k) * 4; g.fillStyle(0x030204, 0.86).fillEllipse(x, y + 96, 78, 210).fillCircle(x, y - 34, 28); if (!soft) for (const e of [-9, 9]) paleEye(g, x + e, y - 38, 4, 0.9, 400, 300); }
            const lean = flick ? -s * 20 : i < NG && u > 0.4 && u < 0.8 && hand !== s ? -s * 14 * (u - 0.4) * 2 : Math.sin(t / 9) * 2; g.fillStyle(0xffc060, 0.14 * a).fillCircle(400, 280, 150).fillStyle(0xffd890, 0.2 * a).fillCircle(400, 280, 72).fillStyle(0xe8e0d0, 1).fillRect(390, 302, 20, 68).fillStyle(0xffa030, a).fillTriangle(391, 302, 409, 302, 400 + lean, 262).fillStyle(0xfff0b0, a).fillTriangle(395, 302, 405, 302, 400 + lean * 0.6, 280); g.fillStyle(0xe0b090, 1).fillRoundedRect(400 + hand * 46 - 11, 270, 22, 58, 9); for (let f = 0; f < 4; f++) g.fillRoundedRect(400 + hand * 46 - 13 + f * 7, 248 + (f % 3) * 3, 6, 32, 3); g.fillRoundedRect(400 + hand * 60 - 4, 320, 24, 50, 8);
            if (q >= 0 && i < NG) { if (u < 0.72) for (let k = 0; k < 6; k++) { const f = (u / 0.72 + k * 0.09) % 1, x = 400 + s * (290 - f * 235), y = 150 + k * 34; g.lineStyle(3, 0xd0e4f4, 0.75).lineBetween(x, y, x + s * 58, y - 5).lineBetween(x + s * 14, y + 9, x + s * 46, y + 7); } if (Math.floor(q % G) === 1) { Sounds.noise(G / 75, 0.13, 'bandpass', 420, 800, 0.4); w.setText(i < 3 || soft ? (s < 0 ? '💨 Wind from the LEFT!' : 'Wind from the RIGHT! 💨') : who ? 'Do not turn round...' : 'Go on. Slowly.'); }
                if (Math.floor(q % G) === Math.floor(G * 0.72)) { if (hand !== s) { who++; flick = 26; Sounds.breath(); dread(); w.setText(['', 'Somebody is behind you now.', 'Now there are two of them...', 'Three. Do not stop!', 'Four of them...', ''][who] || ''); if (who >= MAX) { endFright(); oops('The candle is out. A cold hand takes your hand.', hallway); return; } } else Sounds.tone(700, 0.08, 'sine', 0.1); } }
            if (t >= 60 + NG * G) { endFright(); K.wipe(); hush(0); Sounds.creak(0.3); talk([[player, 'The end of the hallway! And now... I have to look behind me.'], [null, '(The hallway is full of people. Old clothes, pale faces. They do not touch you.)'], [OLD, 'Do not trust your friend, child. He is not your friend any more.'], [player, 'Cody? What do you mean? What is wrong with Cody?']], growl); }
        });
    };

    // ---- 7. Pluto growls at Cody ----
    const growl = () => {
        next(7); B.night = 0.45; B.asked = 0; partner.here = false; appearIn(scene, 'hungry', 5.5, 4.5, 900); partner.here = true; Object.assign(partner, { room: 'hungry', gx: ROOMS.hungry.x0 + 3.5, gy: 3.5, path: [] }); Object.assign(pup, { gx: ROOMS.hungry.x0 + 5.5, gy: 5.5 }); B.shade = true; Sounds.woof(0.5);
        talk([[null, '(Pluto growls. He has never growled at Cody before.)'], [FAKE, 'Silly dog, it is only me! Come downstairs, Suzy. The house... I mean, dinner is waiting.'], [player, 'He smiles. But his shadow does not smile. I will ask him something.']], askHim);
    };
    const askHim = () => {
        const no = (a, b) => () => { Sounds.pop(); B.asked++; talk([[FAKE, a], [player, b], ...(B.asked > 1 ? [[player, 'The house hears everything INSIDE. What did Cody tell me in the GARDEN?']] : [])], askHim); };
        chooseMany('Which question can the house NOT answer?', [['🐶 Our dog\'s name?', no('He is called Pluto, of course. What a funny question!', 'Right. But I said that name here, in the house.')], ['📻 The radio story?', no('It was a story about a girl called Suzy. A lovely story!', 'Right. But the walls heard the radio, too.')], ['🦋 What scares you?', caught], ['🍽️ How many plates?', no('There were four plates on the table. Four empty plates.', 'Right. But that was here, in the kitchen.')]]);
    };
    const caught = () => { Sounds.coin(); dread(); talk([[FAKE, 'What scares me? Nothing scares me! I am as strong as a house.'], [player, 'Wrong! Cody is afraid of butterflies. He told me in the GARDEN.'], [FAKE, 'In the garden. I cannot hear the garden. What a clever little dinner you are.'], [null, '(His face goes flat, like wallpaper. And then there is only the wall.)']], () => { partner.here = false; partner.sprite.setVisible(false); B.shade = false; talk([[IN_WALL, 'Suzy! Help! I am in here, inside the wall!'], [player, 'It has eaten Cody! And look at the tiny door. It is not tiny any more.'], [player, 'It is just as big as me. And now there are THREE of them!']], three); }); };

    // ---- 8. The door in the bedroom ----
    const three = () => {
        next(8); hush(1); back(ART.paperWall(scene)); const g = cut(top()), w = words(), D = B.doors3 = shuffle(['breath', 'cake', 'knock']), X = [220, 400, 580]; let sel = -1, q = 0; w.setText('Two are mouths. One is good. Tap to listen!');
        const open = btn('🚪 Open this one', 400, 500, () => B.open3(), 320); open.setVisible(false); B.listen = i => { sel = i; q = 1; open.setVisible(true); stopSpeech(); w.setText({ breath: '"Hhhhh... hhhhh..." The door is warm.', cake: '"Come in, Suzy! I have cake for you!"', knock: 'Knock knock knock knock knock...' }[D[i]]); if (D[i] === 'breath') Sounds.breath(); if (D[i] === 'cake') speak(IN_WALL, 'Come in, Suzy! I have cake for you!'); };
        B.open3 = () => { if (sel < 0) return; const k = D[sel]; endFright(); if (k !== 'knock') { oops('GULP. That was not a door. That was a mouth.', three); return; } K.wipe(); hush(0); Sounds.keyFound(); talk([[player, 'Five, four, five. Five letters, four letters, five letters...'], [player, 'LEAVE THIS HOUSE! It was never a monster in the wall!'], [OLD, `We all lived here, and ${HOUSE_NAME} ate us all. We knocked for every new child.`], [OLD, 'This door is ours. We pushed it open, a little more every night. We have your friend. Now RUN!']], throat); }; X.forEach((x, i) => tap(x, 205, 150, 250, () => B.listen(i)));
        const kn = []; let c = 0; KNOCKS.forEach(n => { for (let j = 0; j < n; j++) { kn.push(c); c += 15; } c += 34; });
        beginFright('bonusThree', t => { g.clear(); if (q) q++; const kNow = sel >= 0 && D[sel] === 'knock' && kn.includes(q - 2); if (kNow) { Sounds.tone(120, 0.12, 'sine', 0.7, 0, 50); const n = kn.indexOf(q - 2); w.setText(n < 5 ? `Knock: ${n + 1}` : n < 9 ? `Knock: 5, ${n - 4}` : `Knock: 5, 4, ${n - 8}`); } if (sel >= 0 && D[sel] === 'knock' && q > c + 60) q = 1; if (sel >= 0 && D[sel] === 'breath' && q % 130 === 0) Sounds.breath();
            X.forEach((x, i) => { const b = D[i] === 'breath' && sel === i ? Math.sin(t / 22) * 5 : 0; g.fillStyle(0x140a0c, 1).fillRect(x - 58 - b, 98 - b, 116 + b * 2, 208 + b).fillStyle(0x7a5236, 1).fillRect(x - 50 - b, 106 - b, 100 + b * 2, 200 + b).fillStyle(0x000000, 0.2).fillRect(x - 36, 122, 72, 66).fillRect(x - 36, 204, 72, 84).fillStyle(0xe8c86a, 1).fillCircle(x + 38, 204, 6); if (sel === i) g.lineStyle(5, 0xffd76a, 1).strokeRect(x - 62 - b, 94 - b, 124 + b * 2, 214 + b); }); });
    };
    const throat = () => {
        hush(1); plain(0x1a0608); const g = cut(top()), w = words(), cnt = K.text(400, 24, '', '22px'), NEED = soft ? 18 : ultra() ? 32 : 25, me = cut(K.who(400, 352, 'playerTex', 2.4, 1487)); let n = 0, p = 0, step = 0; w.setText('RUN! Tap, tap, tap! The house closes its mouth!'); B.run8 = () => { n++; step = 8; Sounds.step(0.4); }; btn('👣 RUN!', 400, 500, () => B.run8(), 320); tap(400, 205, 580, 330, () => B.run8());
        beginFright('bonusThroat', t => {
            secs(cnt, t, '👄'); p += (Math.min(1, n / NEED) - p) * 0.12; if (step) step--; me.setFrame(step ? 1 + Math.floor(t / 5) % 2 : 0); g.clear(); const shut = t / LEN * 0.8; for (let i = 7; i >= 0; i--) { const k = ((i + p * 9 % 1) / 8), z = 0.1 + k * k * 1.5, b = Math.sin(t / 14 - i) * 7; g.fillStyle(i % 2 ? 0x5a1a22 : 0x742832, 1); if (i === 7) g.fillRect(...FR); g.fillStyle(i % 2 ? 0x4a141c : 0x6a222c, 1).fillEllipse(400, 205, 440 * z + 30 + b, (330 * z + 24 + b) * (1 - shut * 0.5)); } const o = 0.25 + p * 0.95; g.fillStyle(0xe8f0ff, 0.16).fillEllipse(400, 200, 200 * o, 220 * o * (1 - shut * 0.5)).fillStyle(0xd8e8ff, 1).fillRoundedRect(400 - 36 * o, 200 - 56 * o, 72 * o, 112 * o, 10 * o).fillStyle(0x5a8a5a, 1).fillRect(400 - 36 * o, 200 + 26 * o, 72 * o, 30 * o);
            for (let i = 0; i < 9; i++) { const x = 142 + i * 64, y = 40 + shut * 88, v = 370 - shut * 60; g.fillStyle(0xd8ccb0, 1).fillTriangle(x - 30, 40, x + 30, 40, x, y + 14).fillTriangle(x - 30, 370, x + 30, 370, x, v - 8); } if (t % 40 === 0) Sounds.heartbeat(0.5); if (n >= NEED && p > 0.96) { endFright(); K.wipe(); Sounds.slam(); hush(0); fin(); return; } if (t >= LEN) { endFright(); oops('Snap! And the hallway is dark, and very warm.', throat); }
        });
    };

    // ---- Out! ----
    const fin = () => {
        B.night = 0.2; B.shade = false; partner.here = true; appearIn(scene, 'garden', 4.5, 5.5, 1200); Object.assign(pup, { room: 'garden', gx: ROOMS.garden.x0 + 3.5, gy: 6.5 }); ['#8a8a92', '#2a1a12', '#c8a04a', '#5a3a2a'].forEach((hair, i) => { const k = 'eatenTex' + i; if (!scene.textures.exists(k)) makePersonTexture(scene, k, { skin: '#d0c4bc', hair, shirt: ['#4a5a48', '#6a5a6a', '#7a6a4a', '#4a4a6a'][i], pants: '#2a2a34', sex: i % 2 ? 'girl' : 'boy', age: [60, 40, 9, 30][i] }); const o = addCast('Eaten' + i, k, OLD.voice, 'garden', [6.5, 7.5, 6.5, 7.5][i], [4.5, 5.5, 6.5, 3.5][i]); o.sprite.setTint(0xc8d8f0); if (!i) B.old = o; });
        const end = () => bonusEnd(scene, soft ? 'EVERYBODY IS OUT!' : 'COUNT YOUR DOORS', soft ? 'They all have a big picnic in the garden.\nThe house only gets the crumbs. 🧺' : `If there is a new one, do not open it.\n${HOUSE_NAME} is still hungry. 🚪`);
        talk([[partner, 'Aaah! A butterfly! Suzy, help me, there is a butterfly!'], [player, 'Ha ha! Yes, that is the REAL Cody!'], [B.old, 'After a hundred years, we are free again! Thank you so much, child.'], [null, '(Behind you, the house shuts its door. You can hear its tummy. It is empty now.)'], [player, `We will never, ever live in there. Good night, ${HOUSE_NAME}!`]], () => { if (soft) end(); else after(end); });
    };
    const after = end => {
        hush(1); back(ART.paperWall(scene)); const g = cut(top()), w = words(404, '24px'); let hs = null; const L = say([[20, 'One week later. Suzy has a new, small flat.'], [190, 'Two doors. She counts them every evening.'], [360, 'One. Two.'], [470, 'Three.', dread], [640, 'And how many doors are there in YOUR house?', () => { hs = K.add(scene.add.image(400, 205, ART.house(scene)).setAlpha(0), 1486); g.setDepth(1487); }], [840, 'Are you sure?'], [980, 'Count them again tonight.', () => { Sounds.breath(); speak({ name: HOUSE_NAME, voice: { v: 'norman', rate: 0.72 } }, 'Count them again tonight.'); }]]);
        K.wait(1200, () => { hush(0); end(); }, t => { L(t, w); g.clear(); if (t < 640) { [[230, 1], [570, 1], [400, 0.3 * K.ramp(t, 440, 480)]].forEach(([x, z], i) => { if (!z) return; const h = 190 * z; g.fillStyle(0x140a0c, 1).fillRect(x - 44 * z, 304 - h - 6 * z, 88 * z, h + 6 * z).fillStyle(i === 2 ? 0x7a5236 : 0xd8d0c0, 1).fillRect(x - 37 * z, 304 - h, 74 * z, h).fillStyle(0xe8c86a, 1).fillCircle(x + 26 * z, 304 - h / 2, 5 * z); }); return; } if (hs) hs.setAlpha(K.ramp(t, 640, 700)); const o = K.ramp(t, 760, 860), P = scene.input.activePointer; if (o) for (const x of [332, 468]) { g.fillStyle(0xe8b85a, o).fillRect(x - 26, 192, 52, 38); paleEye(g, x, 211, 17, o, P.x || 400, P.y || 420); } if (t > 1000) lids(g, K.ramp(t, 1060, 1068) * (1 - K.ramp(t, 1078, 1090))); });
    };

    B.label = () => null; B.use = () => {}; B.shut = () => 'Not now!'; B.start = { start, front, doors: () => { B.eaten = shuffle([0, 1, 2, 3, 4]); doors(0); }, wall, coat, table, dinner, radio, hallway, growl, askHim, three, throat, fin, after };       // for the tests
    B.draw = () => { if (!B.shade || !partner.here || player.room !== 'hungry') return; const p = gridToWorld(partner.gx, partner.gy), s = Math.sin(B.t / 40) * 4; bonusG.fillStyle(0x040206, 0.72).fillEllipse(p.x - 44, p.y - 62, 44 + s, 120).fillCircle(p.x - 44 + s, p.y - 128, 20).lineStyle(6, 0x040206, 0.72).lineBetween(p.x - 60, p.y - 90, p.x - 86, p.y - 40 + s).lineBetween(p.x - 28, p.y - 90, p.x - 10, p.y - 40 - s); if (!soft) for (const q of [-6, 6]) paleEye(bonusG, p.x - 44 + s + q, p.y - 130, 3, 1, player.sprite.x, player.sprite.y - 30); };
    B.run = () => { if (B.again) { const f = B.again; B.again = null; f(); } };
    start();
}
