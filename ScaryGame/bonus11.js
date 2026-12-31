// ===========================
// BONUS CHAPTER 26: GOOD BOY, PLUTO (10 ideas)
// ===========================
// Owner: "all of them":
//  1 you ARE Pluto: show Cody she is the wrong Suzy   2 follow the gold smell
//  3 what dogs see (WOOF shows the invisible)   4 bark the real Suzy out of
//  the mirror   5 the lost and found box (what is not lost YET?)   6 steps above
//  you, but there is no upstairs   7 statues: one is breathing   8 the empty
//  pool (it hears you walk)   9 the backwards clock   10 tomorrow's newspaper
// The secret: all of 5-10 is Suzy herself, eighty years old, from the upstairs
// that is not built yet. No smell, because she has not happened yet. She only
// wanted to see Pluto again. 😱 / 💀: "I thought those steps were YOU", and
// then there is always one more floor. Room (room.js): pool.

BONUS.push(`Good Boy, ${DOG_NAME}`);
BRIDGES.push(`Everybody was happy that ${PLAYER_NAME} was home. Only ${DOG_NAME} did not stop barking...`);

function bonusDog(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, OLD = { v: 'southern_english_female', rate: 0.85 }, TWIN_VOICE = { v: 'amy', rate: 0.86 }, BLUE = 0x9ab0ff, eyeCol = ultra() ? 0xff6a5a : 0xffe9a8;
    const look = { skin: '#f0cbb0', shirt: '#b08a56', pants: '#3f4a5e', sex: 'girl' };
    if (!scene.textures.exists('oldTex')) { makePersonTexture(scene, 'oldTex', { ...look, hair: '#eceaf2', age: 80 }); makePersonTexture(scene, 'greyTex', { ...look, hair: '#9a9298', age: 55 }); }
    const dread = () => { if (!soft) Sounds.dread(); }, next = n => { B.no = n; B.step = 0; updateHud(); goal(''); };
    const at = (room, x, y) => { appearIn(scene, room, x, y, 1200); if (B.pup) Object.assign(B.pup, { room, gx: ROOMS[room].x0 + x + 1, gy: y, path: [] }); };
    B.no = 1; B.night = 0.1; B.quiet = true; partner.here = false; B.dog = true; B.see = B.rest = 0;
    B.hud = () => `🐾 ${B.no}/10${B.step === 1 ? `   🔎 ${B.got}/3` : B.step === 3 ? `   🦴 ${B.got}/3` : B.step === 6 ? `   👣 ${Math.floor(B.up / 3.6)}%` : B.step === 8 ? `   🦆 ${B.got}/3` : ''}`;
    const dog = scene.add.sprite(0, 0, 'dogGolden', 0).setOrigin(0.5, 0.9).setScale(1.7); bonusBits.push(dog);
    const woofBtn = bigButton(scene, 690, 552, '🐶 WOOF!', () => { if (canPlay() && B.dog) woof(); }, { depth: 1500, w: 180, h: 60 }); bonusBits.push(woofBtn);
    // Owner: "plutos power is still woof when i refreshed it": here he can be a boy too (wonders.js), and barks as one
    const manBtn = bigButton(scene, 690, 484, '🧑 Be human', () => { if (!canPlay() || !B.dog) return; B.man = !B.man; plutoManTex(scene); plutoPuff(dog); manBtn.label.setText(B.man ? '🐶 Be a dog' : '🧑 Be human'); caption(B.man ? wPick(MAN_LINES.start) : 'Woof! Four legs are better.', 200); }, { depth: 1500, w: 180, h: 60, fontSize: '18px', color: 0x2a6a7a }); bonusBits.push(manBtn);
    const woof = () => { if (B.rest > 0) return; B.rest = B.step === 3 ? 240 : 40; B.barkT = 14; Sounds.woof(1); floatText(scene, dog.x, dog.y - 40, 'WOOF!', '#ffd76a'); if (B.step === 3) B.see = 150; };

    // ---- 1. You are Pluto ----
    const twin = B.twin = addCast('Twin', 'playerTex', TWIN_VOICE, 'flat', 5.5, 2.5, { speed: ultra() ? 0.02 : 0.015 }), cody = addCast('Cody', 'partnerTex', { v: 'ryan', rate: 1.05 }, 'flat', 7.5, 5.5);
    const home = () => { appearIn(scene, 'flat', 2.5, 3.5, 900); Object.assign(twin, { gx: ROOMS.flat.x0 + 5.5, gy: 2.5, path: [] }); };
    const proof = [['📛', [6.5, 4.5], [[cody, 'Her badge? Oh! It says yzuS. That is back to front!']]], ['🪞', [2.5, 0.5], [[cody, 'The mirror? But there is nobody in it. She has no reflection!']]], ['🥣', [1.5, 5.5], [[cody, `Your dinner? She gave you a salad? ${PLAYER_NAME} would never do that!`]]]];
    const start = () => {
        B.got = 0; B.step = 1; updateHud(); goal('🐶 Show Cody 3 things. Do not let her pick you up!');
        for (const [e, p, words] of proof) addItem('flat', e, () => { B.got++; updateHud(); Sounds.woof(1.1); talk(words, () => { if (B.got === 3) runs(); }); }, p);
    };
    const runs = () => { B.step = 0; goal(''); talk([[cody, `You are not ${PLAYER_NAME}! So where is she?`], [twin, 'Silly dog. You will never find her!'], [cody, `She ran away! ${DOG_NAME}, you have the best nose in the city. Find ${PLAYER_NAME}!`]], () => { twin.here = cody.here = false; smell(0); }); };

    // ---- 2. Follow your nose ----
    const SMELL = ['street', 'alley', 'square']; let trails = [], marks = [];
    const mark = (gx, gy, room, got) => { const w = gridToWorld(gx, gy), t = scene.add.text(w.x, w.y - 14, '❔', { fontSize: '26px', padding: { x: 10, y: 10 } }).setOrigin(0.5).setDepth(1309).setInteractive({ useHandCursor: true }); t.on('pointerdown', (p, x, y, e) => { e.stopPropagation(); if (canPlay()) playerGoTo(Math.floor(gx - ROOMS[room].x0), Math.floor(gy)); }); bonusBits.push(t); marks.push({ gx, gy, room, got, t }); };
    const smell = n => {
        dropBits(marks.map(m => m.t)); marks = []; trails = [];
        if (n === 3) { Sounds.cheer(); talk([[null, 'The gold smell goes under a door. It is the door of the museum.']], unseen); return; }
        const room = SMELL[n], R = ROOMS[room], from = [[2.5, 4.5], [4.5, 7.5], [2.5, 7.5]][n]; if (!n) next(2);
        B.night = 0.5; appearIn(scene, room, ...from, 900);
        const ends = [];
        for (let i = 0; i < 400 && ends.length < 3; i++) {
            const f = randomFreeTile(room, i < 250 ? 4 : 2.5), x = f && Math.floor(f.gx - R.x0), y = f && Math.floor(f.gy); if (!f || ends.some(e => Math.hypot(e.x - x, e.y - y) < 2.2)) continue;
            const path = findPath(player, (a, b) => a === x && b === y); if (path) ends.push({ x, y, path });
        }
        ends.sort((a, b) => a.path.length - b.path.length);       // the gold one never walks over another end
        ends.forEach((e, k) => {
            trails.push({ room, path: e.path, kind: k });
            mark(R.x0 + e.x + 0.5, e.y + 0.5, room, [() => smell(n + 1), () => { Sounds.pop(); caption(`Only ${PARTNER_NAME}'s sandwich. Blue is ${PARTNER_NAME}!`, 170); appearIn(scene, room, ...from, 700); }, () => { dread(); caption(n === 0 ? 'This smell has NO colour. Who smells of nothing?' : 'No colour again. Somebody is walking here...', 200); appearIn(scene, room, ...from, 700); }][k]);
        });
        const say = () => { B.step = 2; goal('👃 Follow the GOLD smell'); };
        if (n === 0) talk([[null, '(Smells have colours for a dog. Gold is Suzy, and blue is Cody.)'], [null, '(You only see a smell when your nose is close to it.)']], say); else say();
    };
    const drawSmell = g => { for (const T of trails) if (T.room === player.room) T.path.forEach((p, i) => { const d = Math.hypot(p.x - player.gx, p.y - player.gy), a = Phaser.Math.Clamp((3 - d) / 1.4, 0, 1); if (!a) return; const w = gridToWorld(p.x, p.y), k = T.kind, x = w.x + (k - 1) * 9, y = w.y - 4 + Math.sin(B.t / 14 + i) * 3; if (k === 2) g.lineStyle(2, 0xb8b8c8, a * 0.7).strokeEllipse(x, y, 13, 9); else g.fillStyle(k ? 0x5aa0ff : 0xffd23a, a * 0.8).fillEllipse(x, y, 15, 10).fillStyle(0xffffff, a * 0.4).fillEllipse(x - 2, y - 2, 5, 3); }); };

    // ---- 3. What dogs see ----
    const ghosts = [], bones = [[9.5, 4.5], [0.5, 4.5], [5.5, 0.5]];
    const unseen = () => {
        next(3); B.night = 0.45; appearIn(scene, 'museum', 5.5, 7.5, 1200);
        if (!ghosts.length) for (const [k, x, y] of [['oldTex', 2.5, 3.5], ['kin1', 8.5, 3.5], ['kin0', 5.5, 3.5]]) { const o = addCast('Unseen', k, OLD, 'museum', x, y, { speed: 0.018 }); o.sprite.setTint(soft ? BLUE : 0x30303e).setAlpha(0); o.home = [o.gx, o.gy]; ghosts.push(o); }
        talk([[null, '(This room is empty. So why is your fur standing up?)'], [null, '(Bark! For a moment, a dog can see what people cannot see.)']], () => { B.got = 0; B.step = 3; updateHud(); goal('🦴 Get 3 bones. WOOF shows what is really there!'); for (const p of bones) addItem('museum', '🦴', () => { B.got++; updateHud(); if (B.got === 3) pointing(); }, p); });
    };
    const pointing = () => { B.step = 0; goal(''); B.see = 400; ghosts.forEach((o, i) => { Object.assign(o, { gx: ROOMS.museum.x0 + 3.5 + i * 2, gy: 3.5, path: [], dance: true }); }); talk([[null, '(They are not bad. All three of them wave, and point at the big mirror!)'], [null, '(One is an old lady. She has no smell. She looks at you, and she smiles.)']], () => { B.see = 0; ghosts.forEach(o => { o.here = false; }); glass(); }); };

    // ---- 4. Bring her back ----
    const glass = () => {
        next(4); const g = K.open(), me = K.who(400, 372, 'playerTex', 5, 1483), top = K.add(scene.add.graphics(), 1486), head = K.text(400, 420, `${PLAYER_NAME} is behind the glass!\nBark when the ball is in the GOLD part.`, '20px');
        let hits = 0, x = 400, done = 0, flash = 0;
        B.hit = () => Math.abs(x - 400) < 46;
        const btn = K.add(bigButton(scene, 400, 535, '🐶 WOOF!', () => { if (done || gamePaused) return; Sounds.woof(1); if (B.hit()) { hits++; flash = 20; Sounds.sting(); if (hits === 4) { done = 1; Sounds.crash(); head.setText('CRACK! She is free!'); } else head.setText(['', 'The glass has a crack!', 'More! She can hear you!', 'One more time, good boy!'][hits]); } else head.setText('Not yet! Wait for the GOLD part.'); }, { w: 260, h: 70 }), 1500); B.glassBtn = btn;
        beginFright('bonusGlass', t => {
            x = 400 + Math.sin(t / (30 - hits * 4)) * 210; if (flash) flash--;
            g.clear().fillStyle(0x7a5a3a, 1).fillRoundedRect(230, 40, 340, 350, 26).fillStyle(0x1e2c48, 1).fillRoundedRect(246, 56, 308, 318, 18);
            top.clear().fillStyle(0xc3d8ee, done ? 0 : 0.42 - hits * 0.08 + flash / 60).fillRoundedRect(246, 56, 308, 318, 18).lineStyle(3, 0xffffff, 0.9);
            for (let i = 0; i < hits; i++) { const a = i * 1.7 + 0.4; for (let k = 0; k < 4; k++) { const b = a + k * 1.5; top.lineBetween(400, 210, 400 + Math.cos(b) * (60 + k * 22), 210 + Math.sin(b) * (60 + k * 26)); } }
            top.fillStyle(0x2a2a3a, 1).fillRoundedRect(180, 462, 440, 22, 10).fillStyle(0xd8a83a, 1).fillRect(354, 462, 92, 22).fillStyle(0xffffff, 1).fillCircle(x, 473, 13);
            me.setFrame(t % 60 < 30 ? FRAME.WAVE : 0); if (t % 120 === 60 && !done) Sounds.knock(2);
            if (done && ++done > 110) { endFright(); K.wipe(); free(); }
        });
    };
    const free = () => {
        B.dog = false; dog.setVisible(false); at('museum', 5.5, 6.5);
        const pup = B.pup = addCast('Pup', 'dogGolden', TWIN_VOICE, 'museum', 6.5, 6.5, { follow: true, speed: 0.05 }); pup.sprite.setOrigin(0.5, 0.9);
        Object.assign(twin, { here: true, room: 'museum', gx: ROOMS.museum.x0 + 4.5, gy: 6.5, path: [] }); twin.sprite.setTint(BLUE);
        talk([[player, `${DOG_NAME}! You found me! You are the best dog in the world!`], [twin, 'I only wanted to see the sun. It is so dark in there.'], [player, 'Then take my flashlight. And I will wave at you every morning.'], [twin, 'Thank you. But be careful. Somebody else walks around here. Somebody without a smell.']], () => { twin.here = false; Sounds.breath(); lost(); });
    };

    // ---- 5. The lost and found box ----
    const lost = () => { next(5); B.night = 0.35; at('school', 1.5, 6.5); talk([[player, 'We are in the old school again. There is a box. It says: lost and found.']], () => { goal('📦 Look in the box'); addItem('school', '📦', boxPic, [4.5, 1.5]); }); };
    const THINGS = [['🧤', 'Your glove.\nYou lost it last winter.', 0], ['👓', 'Glasses with your name on them.\nBut you do not wear glasses!', 1], ['🧸', 'Your old bear.\nYou lost him when you were five.', 0], ['🔑', 'The key of your house.\nBut that is in your pocket right now...', 1], ['⚽', 'Your ball.\nIt went over the wall last week.', 0], ['📛', `A badge: "${PLAYER_NAME}, 80 years old".`, 1]];
    const boxPic = () => {
        goal(''); const g = K.open(), seen = new Set(); let found = 0, end = 0; g.fillStyle(0x7a5a3a, 1).fillRect(110, 90, 580, 260).fillStyle(0x4a3422, 1).fillRect(126, 106, 548, 228);
        K.text(400, 60, 'LOST AND FOUND', '26px', '#eae4d8'); const head = K.text(400, 420, 'Everything in here is yours.\nClick on all 6 things.', '22px');
        B.things = THINGS.map(([e, words, yet], i) => { const o = K.add(scene.add.text(200 + (i % 3) * 200, 165 + Math.floor(i / 3) * 110, e, { fontSize: '56px', padding: { x: 8, y: 8 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }), 1485); o.yet = yet;
            o.on('pointerdown', (p, x, y, ev) => { if (ev) ev.stopPropagation(); if (gamePaused || end || o.gone) return;
                if (seen.size < 6) { seen.add(i); Sounds.click(); head.setText(words + (seen.size === 6 ? '\n\nSome of these you did not lose YET! Click those 3.' : '')); return; }
                if (!yet) { Sounds.pop(); head.setText('No, that one you really lost.\nWhich 3 did you not lose YET?'); return; }
                o.gone = true; o.setAlpha(0.35); Sounds.coin(); head.setText(`Yes! ${++found} of 3.`); if (found === 3) end = 1; }); return o; });
        beginFright('bonusBox', () => { if (end && ++end > 80) { endFright(); K.wipe(); dread(); talk([[player, 'How can I lose something that I still have?'], [player, 'Somebody is playing with time. Come on, we are going home!']], above); } });
    };

    // ---- 6. The neighbour upstairs ----
    const above = () => { next(6); B.night = 0.55; at('flat', 2.5, 3.5); B.up = 0; B.feet = { room: 'flat', gx: ROOMS.flat.x0 + 5.5, gy: 3.5, path: [] }; talk([[null, '*Step. Step. Step.*'], [player, 'Somebody is walking upstairs. Every night I hear it.'], [player, 'But my house has no upstairs!']], () => { B.step = 6; updateHud(); goal('👣 Stay under the footsteps! Look at the dust'); }); };
    const feetRun = () => {
        const F = B.feet, R = ROOMS.flat, near = Math.hypot(F.gx - player.gx, F.gy - player.gy) < 1.5;
        if (!F.path.length) { const t = randomFreeTile('flat', 0); if (t) F.path = findPath(F, (x, y) => x === Math.floor(t.gx - R.x0) && y === Math.floor(t.gy)) || []; }
        stepPath(F, 0.022); if (B.t % 28 === 0) Sounds.step(0.5);
        if (near) B.up++; if (B.t % 15 === 0) updateHud();
        if (B.up >= 360) { B.step = 0; updateHud(); goal(''); Sounds.creak(0.4); dread(); talk([[null, 'The steps stop. Right above your head.'], [null, '*Creak.* A little door opens in the ceiling. It was never there before.'], [player, 'There is music up there. A party? Come on, boy!']], statues); }
    };
    const drawFeet = g => { if (B.step !== 6 || player.room !== 'flat') return; const p = gridToWorld(B.feet.gx, B.feet.gy); g.lineStyle(3, 0xffe9a8, 0.5).strokeEllipse(p.x, p.y, 76, 38); for (let i = 0; i < 9; i++) { const k = (B.t * 0.013 + i / 9) % 1; g.fillStyle(0xe8dcc8, 0.8 * (1 - k * 0.5)).fillCircle(p.x + Math.sin(i * 7) * 24, p.y - 130 + k * 130, 2.4); } };

    // ---- 7. The game of statues ----
    const statues = () => {
        next(7); const g = K.open(), KINDS = ['kin0', 'kin1', 'boyTex', 'kidBossTex', 'kin2', 'oldTex'], head = K.text(400, 420, '', '22px'), lid = K.add(scene.add.rectangle(400, 220, 700, 330, 0x050308, 1).setAlpha(0), 1488); let round = 0, S = [], live = null, open = false, t0 = 0;
        g.fillStyle(0x3a2c4a, 1).fillRect(60, 60, 680, 220).fillStyle(0x5a4a5e, 1).fillRect(60, 280, 680, 100);
        const set = () => { dropBits(S); const n = 4 + round; S = KINDS.slice(0, n).map((k, i) => { const s = K.who(400 + (i - (n - 1) / 2) * 112, 340, k, 2.8); s.setTint(0xb4b4c2).setInteractive({ useHandCursor: true }); s.on('pointerdown', (p, x, y, e) => { if (e) e.stopPropagation(); if (!open || gamePaused) return; if (s !== live) { Sounds.pop(); head.setText('That one is stone. Look again: who is BREATHING?'); return; } open = false; round++; Sounds.coin(); t0 = fright.t + 90; head.setText(['', 'Yes! It winks at you...', 'Right! Again...', 'The old lady! She laughs, and runs away!'][round]); }); return s; }); live = round === 2 ? S[5] : S[Math.floor(Math.random() * n)]; };
        set(); B.stat = { get live() { return live; }, get open() { return open; } };
        beginFright('bonusStatues', t => {
            const k = t - t0;
            if (k === 0) { if (round === 3) { endFright(); K.wipe(); talk([[player, 'An old lady! And she runs like a girl.'], [player, 'I hear splashing. Is there a swimming pool up here?']], pool); return; } set(); }
            if (k >= 0 && k < 200) { if (k % 200 < 199) partyTune(k); S.forEach((s, i) => { s.setFrame(Math.floor((t + i * 9) / 22) % 2 ? FRAME.WAVE : 0).setY(340 - Math.abs(Math.sin((t + i * 11) / 9)) * 12); }); if (k === 1) head.setText(round === 2 ? '♪ Dance! ...Wait. Were there SIX before?' : '♪ Everybody dances ♪'); }
            lid.setAlpha(k > 200 && k < 235 ? 1 : 0);
            if (k === 201) { Sounds.click(); head.setText('The music stops!'); S.forEach(s => s.setY(340).setFrame(0)); }
            if (k === 236) { open = true; head.setText('Everybody is stone. But one is BREATHING.\nClick on it!'); }
            if (open) live.setScale(2.8, 2.8 * (1 + [0.05, 0.038, 0.03][round] * (0.5 + 0.5 * Math.sin(t / 20)))); if (open && t % 130 === 0) Sounds.breath();
        });
    };

    // ---- 8. The empty swimming pool ----
    const L = ROOMS.pool, W = { room: 'pool', gx: L.x0 + 10.5, gy: 2.5, path: [], calm: 0 }, rings = [];
    const pool = () => { next(8); B.night = 0.4; at('pool', 1.5, 8.5); B.got = 0; talk([[player, 'The pool is empty. There is not one drop of water.'], [null, '*Splash. Splash. Splash.*'], [player, 'Then what is swimming in there?'], [player, 'I think it can only hear me when I walk. I must stand still when it is close!']], () => { B.step = 8; updateHud(); goal('🦆 Get 3 ducks. Stand STILL when the splashes are close!'); for (const p of [[2.5, 1.5], [11.5, 1.5], [11.5, 8.5]]) addItem('pool', '🦆', () => { B.got++; updateHud(); Sounds.coin(); if (B.got === 3) { B.step = 0; goal(''); talk([[null, 'The splashing stops. Three wet footprints go to a door.'], [player, 'They are small. And I hear a clock. It ticks the wrong way round!']], clock); } }, p); }); };
    const swim = () => {
        const walking = player.walkT > 0; W.calm = walking ? 0 : W.calm + 1;
        if (B.t % 15 === 0) { if (walking) { const x = Math.floor(player.gx - L.x0), y = Math.floor(player.gy); W.path = findPath(W, (a, b) => a === x && b === y) || []; } else if (W.calm > 20 && !W.away || !W.path.length) { const t = randomFreeTile('pool', 5); if (t) W.path = findPath(W, (a, b) => a === Math.floor(t.gx - L.x0) && b === Math.floor(t.gy)) || []; W.away = true; } if (walking) W.away = false; }
        stepPath(W, walking ? (ultra() ? 0.036 : 0.031) : 0.026); const d = Math.hypot(W.gx - player.gx, W.gy - player.gy);
        if (B.t % 16 === 0) rings.push([W.gx, W.gy, 0]); if (B.t % 40 === 0) { Sounds.sand(); if (d < 3.5) { B.barkT = 14; Sounds.woof(1.1); } }
        if (d < 0.75 && walking) tryAgain(scene, 'SPLASH! You are all wet!', () => { at('pool', 1.5, 8.5); Object.assign(W, { gx: L.x0 + 10.5, gy: 2.5, path: [] }); });
    };
    const drawSwim = g => { if (player.room !== 'pool') { rings.length = 0; return; } for (const r of rings) { r[2]++; const p = gridToWorld(r[0], r[1]), k = r[2] / 60; g.lineStyle(3, 0x9ad8ff, Math.max(0, 0.9 - k)).strokeEllipse(p.x, p.y, 12 + k * 60, 6 + k * 30); } while (rings.length && rings[0][2] > 58) rings.shift(); if (B.step === 8) { const p = gridToWorld(W.gx, W.gy); for (let i = 0; i < 5; i++) g.fillStyle(0xc8ecff, 0.9).fillCircle(p.x + Math.sin(i * 4 + B.t / 9) * 13, p.y - 5 - Math.abs(Math.sin(B.t / 11 + i)) * 20, 2.6); } };

    // ---- 9. The backwards clock ----
    const ASK = [[5, 2, 3, [7, 4, 2]], [9, 4, 5, [1, 6, 4]], [2, 3, 11, [5, 1, 12]]], PLANT = ['🌱', '🌿', '🌳', '🍂'], BIRD = ['🥚', '🐣', '🐥', '🐓'], YOU = ['playerTex', 'greyTex', 'oldTex'];
    const clock = () => {
        next(9); const g = K.open(), a = K.text(170, 330, PLANT[0], '54px'), b = K.text(630, 330, BIRD[0], '54px'), me = K.who(250, 350, 'playerTex', 3); let n = 0, age = 0, hour = 5;
        const draw = h => { g.clear().fillStyle(0x3a2c26, 1).fillRect(60, 40, 680, 320).fillStyle(0x6e4b2e, 1).fillRoundedRect(300, 50, 200, 310, 14).fillStyle(0xf2e8d0, 1).fillCircle(400, 150, 82).lineStyle(4, 0x2a1c16, 1).strokeCircle(400, 150, 82); for (let i = 0; i < 12; i++) g.fillStyle(0x2a1c16, 1).fillCircle(400 + Math.sin(i * Math.PI / 6) * 70, 150 - Math.cos(i * Math.PI / 6) * 70, i % 3 ? 3 : 6); const A = h * Math.PI / 6, M = (h % 1) * Math.PI * 2; g.lineStyle(8, 0x2a1c16, 1).lineBetween(400, 150, 400 + Math.sin(A) * 42, 150 - Math.cos(A) * 42).lineStyle(4, 0x8a2f2f, 1).lineBetween(400, 150, 400 + Math.sin(M) * 64, 150 - Math.cos(M) * 64); };
        const strike = then => { const from = hour, to = ASK[n][0], turn = (from - to + 12) % 12 || 12; K.wait(130, () => { hour = to; draw(hour); then(); }, t => { draw((from - turn * K.ramp(t, 0, 120) + 24) % 12); if (t % 30 === 1) Sounds.click(); if (t === 60) { Sounds.boom(); a.setText(PLANT[Math.min(3, n + 1)]); b.setText(BIRD[Math.min(3, n + 1)]); caption(['The plant gets older. And the egg...', 'Everything gets older!', 'It is too fast!'][n], 120); } }); };
        const ask = () => { const [h, back, yes, no] = ASK[n]; chooseMany(`BACKWARDS! It is ${h}. After ${back} hours it is...`, Phaser.Utils.Array.Shuffle([[`🕐 ${yes} o'clock`, () => { Sounds.coin(); age = 0; me.setTexture(YOU[0], 0); hour = yes; draw(hour); if (++n === 3) K.wait(100, () => { K.wipe(); talk([[player, 'The clock stopped! And I am young again.'], [player, 'That face in the clock glass... The old lady looked just like ME.'], [null, 'Something slides under the door. It is a newspaper.']], paper); }); else strike(ask); }], ...no.map(x => [`🕐 ${x} o'clock`, () => { Sounds.pop(); if (age < 2) { age++; me.setTexture(YOU[age], 0); caption(age === 1 ? 'Your hair is going grey! Count back again.' : 'Now YOU are old! Quick, count back!', 170); } else caption('Count back, one hour at a time.', 150); ask(); }])])); };
        draw(hour); talk([[null, 'The clock goes backwards. When it strikes, everything gets OLDER.']], () => { n = 0; strike(ask); });
    };

    // ---- 10. Tomorrow's newspaper ----
    const PAGES = [['A DOG BARKS', 'Tonight, a dog barks\nat exactly this moment.', () => { Sounds.woof(1); }], ['THE LIGHT GOES OUT', 'It is dark for a moment.\nNobody knows why.', () => { Sounds.click(); }], ['THREE KNOCKS', 'Somebody knocks on the door,\nthree times.', () => { Sounds.knock(3); }]];
    const paper = () => {
        next(10); B.night = 0.45; at('flat', 3.5, 4.5); const g = K.open(), day = K.text(400, 66, 'THE NEWS OF TOMORROW', '24px', '#2a2a32').setStroke('#f0ead8', 0), big = K.text(400, 140, '', '34px', '#1a1a22').setStroke('#f0ead8', 0), txt = K.text(400, 240, '', '20px', '#3a3a44').setStroke('#f0ead8', 0), note = K.text(400, 420, '', '22px'), lid = K.add(scene.add.rectangle(400, 300, 800, 600, 0x030206).setAlpha(0), 1488);
        g.fillStyle(0xf0ead8, 1).fillRect(170, 40, 460, 330).fillStyle(0x2a2a32, 1).fillRect(190, 86, 420, 3).fillRect(190, 176, 420, 2); for (let i = 0; i < 5; i++) g.fillStyle(0xc8c0ae, 1).fillRect(200, 290 + i * 14, 400, 5);
        const page = i => { if (i === 3) { big.setText(`${PLAYER_NAME} OPENS THE DOOR`); txt.setText('And there stands...\n(the rest is torn off)'); dread(); K.wait(150, () => choose('What do you do?', '🚪 Open the door', reveal, '✏️ Write "a friend"', () => { txt.setText('And there stands a friend.'); Sounds.scrape(); K.wait(110, reveal); })); return; } const [h, w, real] = PAGES[i]; big.setText(h); txt.setText(w); Sounds.sand(); K.wait(300, () => page(i + 1), t => { if (t === 150) { real(); note.setText(['It really happened. Just now!', '', 'That was MY door!'][i]); } lid.setAlpha(i === 1 && t > 150 ? Math.min(1, (t - 150) / 15) * Phaser.Math.Clamp((250 - t) / 20, 0, 1) : 0); }); };
        page(0);
    };
    const reveal = () => {
        K.wipe(); Sounds.creak(0.4); B.night = 0.2; const o = addCast('Old', 'oldTex', OLD, 'flat', 5.5, 3.5);
        talk([[o, `Hello, ${PLAYER_NAME}. I have waited for this for a very long time.`], [player, `You are the old lady! ${DOG_NAME} says that you have no smell.`], [o, 'That is because I have not happened yet. I am YOU. I am eighty years old!'], [player, 'So those were MY glasses. And the paper of tomorrow is an old paper for you!'], [o, 'And I live upstairs. In the upstairs that you have not built yet.'], [o, `I only came to see ${DOG_NAME} one more time. He was the best dog in the world.`]], () => choose('What do you do?', '🤗 A big hug', () => cosy(o), '🐶 Go on, boy!', () => cosy(o)));
    };
    const cosy = o => {
        Sounds.cheer(); B.pup.dance = o.dance = true; B.barkT = 14; Sounds.woof(1.2);
        talk([[o, 'Oh, you good, good boy! You still give the best kisses.'], [player, 'Then I am going to be a very nice old lady.'], ...(soft ? [[o, 'You are. Now go to sleep, dear. And build me a big window, please!']] : [[player, 'One more question. Was that you, walking around up there every night?'], [o, 'No, dear. I walk very quietly. I thought that was YOU.']])], () => soft ? bonusEnd(scene, 'THE HOUSE THAT GROWS', `One day ${PLAYER_NAME} built an upstairs. 🏠\nAnd ${DOG_NAME} always slept on the top step. 🐶💛`) : floors());
    };
    // There is always one more floor
    const floors = () => {
        B.pup.dance = false; const g = K.open(), w = K.text(400, 440, '', '26px', '#eae4d8'), AGE = ['30', '40', '50', '60', '70', '80', '100', '200', '1000', '???'], H = 130, big = ultra();
        K.wait(820, () => bonusEnd(scene, 'ONE MORE FLOOR', `Good night, ${PLAYER_NAME}. Sleep well. 🌙\nIt is only somebody upstairs. 👣`), t => {
            const up = K.ramp(t, 110, 600), sc = up * up * (3 - 2 * up) * H * 9; g.clear().fillStyle(0x0a1020, 1).fillRect(100, 40, 600, 370);
            AGE.forEach((n, i) => {
                const y = 270 - i * H + sc; if (y < -90 || y > 410) return; const top = Math.max(40, y), h = Math.min(410, y + H) - top; if (h <= 0) return; g.fillStyle(i % 2 ? 0x2e2638 : 0x352c40, 1).fillRect(260 - i * 3, top, 280 + i * 6, h);
                if (y + 20 < 40 || y + 105 > 410) return; const lit = i < 9 ? Math.max(0.25, 1 - i * 0.09) : 0.1; g.fillStyle(0xd8b860, lit).fillRect(350, y + 20, 100, 85); const s = 1 + i * 0.05; g.fillStyle(0x0c0a14, 1).fillEllipse(400, y + 62 - i * 1.5, 30 * s, 34 * s).fillRect(400 - 20 * s, y + 80, 40 * s, 25);
                if (i > 5) for (const k of [-1, 1]) g.fillStyle(eyeCol, Math.min(1, (i - 5) / 3)).fillCircle(400 + k * 7 * s, y + 60 - i * 1.5, i === 9 ? 5 : 2.6);
            });
            const f = Math.min(9, Math.round(sc / H)); if (t > 60) w.setText(t > 690 ? 'And who lives above HER?' : `${PLAYER_NAME}, ${AGE[f]} years old`);
            if (t % (t > 600 ? 40 : 26) === 0) Sounds.step(0.3 + f * 0.05); if (t === 560 || t === 700) Sounds.dread(); if (big && t === 740) speak(DARK_VOICE, 'Come up. There is always one more floor.');
        });
    };

    B.label = () => null; B.use = () => {}; B.shut = () => 'Not now!';
    B.start = { smell, unseen, glass, free, lost, above, statues, pool, clock, paper, reveal };        // for the tests
    B.draw = () => {
        const g = bonusG, s = player.sprite; if (B.rest > 0) B.rest--; if (B.see > 0) B.see--; if (B.barkT > 0) B.barkT--;
        manBtn.setVisible(!!B.dog && canPlay()); woofBtn.setVisible(!!B.dog && canPlay()).setAlpha(B.rest > 0 ? 0.45 : 1);
        if (B.dog) { s.setAlpha(0); dog.setVisible(true).setPosition(s.x, s.y).setDepth(s.depth).setFlipX(s.flipX).setTexture(B.man ? 'plutoMan' : 'dogGolden', B.man ? (player.walkT > 0 ? 1 + Math.floor(B.t / 8) % 2 : B.barkT > 0 ? 3 : 0) : player.walkT > 0 ? 2 + Math.floor(B.t / 7) % 3 : B.barkT > 0 ? 16 : 5).setScale(B.man ? 1.5 : 1.7); } else s.setAlpha(1);
        if (B.pup) { const p = B.pup.sprite; p.setFrame(B.barkT > 0 ? 16 : B.pup.path.length ? 2 + Math.floor(B.t / 7) % 3 : B.pup.dance ? 1 : 5); }
        const see = Math.min(1, B.see / 40); ghosts.forEach(o => { o.sprite.setAlpha(see * 0.9).setDepth(1304); if (o.sprite.visible && !soft && see) { const k = o.sprite.flipX ? -1 : 1; for (const x of [3, 9]) g.fillStyle(eyeCol, see).fillCircle(o.sprite.x + k * x, o.sprite.y - 47, 2.4); } });
        if (B.step === 2) drawSmell(g); drawFeet(g); drawSwim(g);
    };
    B.run = () => {
        if (B.step === 1) { if (B.t % 20 === 0) walkTo(twin, player.gx, player.gy); if (nearTo(twin, 0.75)) tryAgain(scene, 'Got you, bad dog!', home); }
        if (B.step === 2) for (const m of marks) if (m.room === player.room && Math.hypot(m.gx - player.gx, m.gy - player.gy) < 0.6) { m.got(); break; }
        if (B.step === 3) { for (const [i, o] of ghosts.entries()) { if (!o.path.length && B.t % 50 === i * 10) { const t = randomFreeTile('museum', 0); if (t) walkTo(o, t.gx, t.gy); } if (nearTo(o, 0.75)) { tryAgain(scene, 'Brrr! You walked into somebody!', () => { appearIn(scene, 'museum', 5.5, 7.5); ghosts.forEach(q => { [q.gx, q.gy] = q.home; q.path = []; }); }); break; } } }
        if (B.step === 6) feetRun();
        if (B.step === 8) swim();
    };
    home();
    talk([[cody, `Good morning, ${PLAYER_NAME}! Why is ${DOG_NAME} growling at you?`], [twin, 'I have no idea. He is a very bad dog today!'], [null, `(You are ${DOG_NAME}. She does not smell like ${PLAYER_NAME}! But you can only bark.)`]], start);
}
