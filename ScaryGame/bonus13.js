// ===========================
// BONUS CHAPTER 28: THE LADY IN THE PAINTING (8 ideas, one story)
// ===========================
// Owner, after 8 new ideas: "make it super scary even the art ghraphics".
// All pictures here are painted (ART in horrorart.js).
//  1 the empty desk (who sat there? then she skips YOUR name)   2 red light, green
//  light with children who have no faces   3 the package that breathes   4 the
//  sleep recording   5 the painting: she is nearer each time, then it is empty
//  6 the last candle   7 knock knock, but Cody is already here   8 Pluto will not
//  come in: five things in your room are different
// The secret: the thing in the box did not want to get in. It was hiding from HER.
// She paints everybody away, because nobody ever painted a face for her. You do.
// 😱 / 💀: Suzy is in a painting now, and each time YOU look she is nearer.
// Room (room.js): yard.

BONUS.push('The Lady in the Painting');
BRIDGES.push(`Now there were two bosses, and two hot coffees. But at the old school, there was one empty desk...`);

function bonusLady(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, F = ROOMS.flat, Y = ROOMS.yard, LADY = { name: 'Lady', voice: { v: 'cori', rate: 0.78 } }, THING = { name: 'Thing', voice: { v: 'amy', rate: 1.3 } }, eyeCol = ultra() ? 0xff6a5a : 0xffe9a8;
    const dread = () => { if (!soft) Sounds.dread(); }, next = n => { B.no = n; B.step = 0; updateHud(); goal(''); };
    const hush = on => { music.hush = on && Sounds.ctx ? Sounds.ctx.currentTime + 90 : 0; };
    partner.here = false; B.no = 1; B.night = 0.25; B.quiet = true; B.kids = []; B.lost = 0;
    B.hud = () => `🖼️ ${B.no}/8`;
    makeTeacherTexture(scene);
    // A painted picture in the middle of the screen; cut() keeps big things inside it
    const FR = [110, 40, 580, 330], art = (key, x, y, z = 1, d = 1483) => K.add(scene.add.image(x, y, key).setScale(z), d);
    const back = (key, gold) => { const g = K.open(); if (gold) g.fillStyle(0x2a1c0c, 1).fillRect(88, 18, 624, 374).fillStyle(0x8a6a30, 1).fillRect(94, 24, 612, 362).fillStyle(0x3a2a12, 1).fillRect(104, 34, 592, 342); return art(key, 400, 205); };
    const cut = o => { const m = scene.make.graphics().setScrollFactor(0); m.fillStyle(0xffffff, 1).fillRect(...FR); bonusBits.push(m); return o.setMask(m.createGeometryMask()); };
    const lid = (a = 1) => K.add(scene.add.rectangle(400, 300, 800, 600, 0x020105, 1).setAlpha(a), 1486);
    const say = (t, words) => { caption(words, t); };

    // ---- 1. The empty desk ----
    const KIDS = [['Ben', 'boyTex', 0xffffff], ['Rosa', 'kin2', 0xffffff], ['Finn', 'kidBossTex', 0xc8d8ff], ['Ella', 'kin2', 0xffd8b0]], SEAT = [190, 292, 508, 610], PAINT = [0x5a78a8, 0xa85a6a, 0x5a9a7a, 0xb8964a];
    const mia = addCast('Mia', 'teacherTex', { v: 'hfc_female', rate: 0.9 }, 'school', 4.5, 1.8);
    const desks = () => {
        back(ART.school(scene)); K.who(400, 220, 'teacherTex', 2.4);
        const g = K.add(scene.add.graphics(), 1485), S = KIDS.map(([n, tex, col], i) => { const here = !B.gone.includes(i), s = K.who(SEAT[i], 318, tex, 2.5, 1484).setTint(col).setVisible(here); g.fillStyle(0x120c08, 1).fillRect(SEAT[i] - 46, 288, 92, 74).fillStyle(0x5a4028, 1).fillRect(SEAT[i] - 46, 284, 92, 12).fillStyle(0x3a2818, 1).fillRect(SEAT[i] - 42, 296, 84, 62); if (!here) for (let k = 0; k < 7; k++) g.fillStyle(PAINT[i], 0.85).fillEllipse(SEAT[i] - 30 + k * 10, 288, 13, 7).fillRect(SEAT[i] - 32 + k * 10, 288, 4, 12 + (k * 13) % 42); return s; });
        K.who(400, 372, 'playerTex', 2.6, 1486).setTint(0x9a96a8); return S;
    };
    const lesson = () => {
        appearIn(scene, 'school', 4.5, 6.5, 1200); B.gone = [];
        talk([[mia, 'Good morning, children. Please sit down. I will read your names.'], [player, `I am only here to help ${TEACHER_NAME} today. What a quiet class.`]], () => call(0));
    };
    const call = i => {
        if (i === 4) { skipped(); return; }
        const order = [2, 0, 3, 1], S = desks(), L = lid(0), tags = SEAT.map((x, k) => K.text(x, 330, B.gone.includes(k) ? '' : KIDS[k][0], '16px', '#eae4d8')), who = order[i];
        caption(i ? 'She reads the names again...' : 'Look at the children. Remember their names!', 200); if (i) hush(1);
        K.wait(330, () => {
            const names = Phaser.Utils.Array.Shuffle(KIDS.map(k => k[0]));
            const ask = () => chooseMany('Who sat at the empty desk?', names.map(n => [n, () => { if (n !== KIDS[who][0]) { Sounds.pop(); caption('No... Who is not here any more?', 130); ask(); return; } Sounds.coin(); talk([[player, `${n} is gone! ${n} was sitting right there!`], [mia, ['Nobody ever sat there. Now be quiet, please.', 'That desk was always empty.', 'I do not know that name. Look at your paper.', 'There is no child with that name.'][i]]], () => call(i + 1)); }]));
            ask();
        }, t => {
            if (t < 200) L.setAlpha(0); else L.setAlpha(Math.min(K.ramp(t, 200, 226), 1 - K.ramp(t, 285, 325)));
            if (t === 215) Sounds.breath(); if (t === 245) { Sounds.scrape(); B.gone.push(who); S[who].setVisible(false); tags[who].setText(''); const g = K.add(scene.add.graphics(), 1485); for (let k = 0; k < 7; k++) g.fillStyle(PAINT[who], 0.85).fillEllipse(SEAT[who] - 30 + k * 10, 288, 13, 7).fillRect(SEAT[who] - 32 + k * 10, 288, 4, 12 + (k * 13) % 42); } if (t === 290) dread();
        });
    };
    const skipped = () => {
        desks(); talk([[player, 'All of them are gone. There is wet paint on every desk!'], [mia, 'That was everybody. The class is empty today.'], [player, `But I am here! ${TEACHER_NAME}, it is me, ${PLAYER_NAME}!`]], () => {
            const z = K.who(400, 660, 'teacherTex', 13, 1488).setAlpha(0), w = K.text(400, 540, '', '26px', '#eae4d8').setDepth(1489); hush(1);
            K.wait(400, () => { K.wipe(); hush(0); talk([[player, 'She looked right through me. As if I was not there.'], [player, 'Wait. I can hear children outside. They are singing!']], yard); }, t => { z.setAlpha(K.ramp(t, 10, 80)); z.setTint(0x8a8698); if (t === 100) { w.setText('She looks right through you.'); dread(); } if (t === 240) w.setText(`"I do not know anybody called ${PLAYER_NAME}."`); });
        });
    };

    // ---- 2. Red light, green light ----
    const SPOT = [[1.5, 1.5], [3.7, 1.5], [6.1, 1.5], [8.4, 1.5]]; let G = null;
    const kidsAt = () => B.kids.forEach(k => { Object.assign(k, { gx: Y.x0 + k.at[0], gy: k.at[1] }); });
    const yard = () => {
        next(2); mia.here = false; B.night = 0.5; appearIn(scene, 'yard', 5.5, 10.5, 1200);
        if (!B.kids.length) B.kids = SPOT.map((p, i) => { const s = scene.add.sprite(0, 0, ART.kid(scene, false, soft, i)).setOrigin(0.5, 0.96).setScale(0.86); bonusBits.push(s); return { i, home: p, at: [...p], room: 'yard', sprite: s }; });
        kidsAt(); talk([[player, 'There they are! Ben, Rosa, Finn and Ella. They are looking at the wall.'], [player, 'Hello! Can you hear me? Why do you not turn round?']], () => { G = { on: 'sing', t: 0, len: 75, n: 0 }; B.step = 2; goal('🎵 Walk to the wall while they SING. Stand still when they turn!'); });
    };
    const face = f => B.kids.forEach(k => k.sprite.setTexture(ART.kid(scene, f, soft, k.i)));
    const TUNE = [523, 440, 523, 440, 587, 523, 440, 392];
    const game2 = () => {
        G.t++; const moved = Math.hypot(player.gx - (G.x || player.gx), player.gy - (G.y || player.gy)); G.x = player.gx; G.y = player.gy;
        if (G.on === 'sing') {
            if (G.t % 22 === 1) { Sounds.tone(TUNE[Math.floor(G.t / 22) % 8] * (1 - G.n * 0.03), 0.34, 'triangle', 0.16); const k = B.kids[Math.floor(G.t / 22) % 4].sprite; floatText(scene, k.x, k.y - 80, '♪', '#d9b8ff'); }
            if (player.gy < 2.6) { B.step = 0; goal(''); face(false); touched(); return; }
            if (G.t > G.len) { G.on = 'stop'; G.t = 0; player.path = []; player.goal = null; caption('They stop singing. STAND STILL!', 100); hush(1); }
        } else if (G.on === 'stop') { if (G.t === 34) { G.on = 'look'; G.t = 0; face(true); dread(); Sounds.creak(0.2); } }
        else {
            if (G.t > 6 && moved > 0.004) { const words = '"We saw you move."'; tryAgain(scene, words, () => { B.kids.forEach(k => { k.at = [...k.home]; }); kidsAt(); face(false); appearIn(scene, 'yard', 5.5, 10.5); G = { on: 'sing', t: 0, len: 75, n: 0 }; hush(0); }); return; }
            if (G.t > 130) {       // they turn back. But one of them did not go back to the wall
                G.n++; face(false); hush(0); Object.assign(G, { on: 'sing', t: 0, len: Phaser.Math.Between(45, 85) }); const k = B.kids[(G.n - 1) % 4];
                if (!soft) { const x = Math.floor(player.gx - Y.x0), y = Math.min(10, Math.floor(player.gy) + 2); k.at = [Phaser.Math.Clamp(x + (G.n % 2 ? 1 : -1), 0, 9) + 0.5, y + 0.5]; kidsAt(); caption(['One of them is not at the wall any more...', 'Now two of them are behind you.', 'Do not look back.', 'All of them are behind you.'][Math.min(3, G.n - 1)], 130); }
            }
        }
    };
    const touched = () => { hush(0); Sounds.keyFound(); B.kids.forEach(k => { k.at = [...k.home]; }); kidsAt(); face(true); talk([[player, 'I touched the wall! I win. Now please tell me what happened.'], [player, soft ? 'They are so quiet. There is something written on the wall.' : 'Oh no. They have no FACES! There is something written on the wall.']], wall); };
    const wall = () => { const g = K.open(); for (let r = 0; r < 10; r++) for (let c = 0; c < 12; c++) g.fillStyle([0x3c302e, 0x443634, 0x352a29][(r * 5 + c * 3) % 3], 1).fillRect(112 + c * 52 - (r % 2) * 26, 44 + r * 33, 49, 30); const w = K.text(400, 200, '', '44px', '#d8d0c0'), s = 'SHE PAINTED\nUS AWAY'; K.wait(330, () => { K.wipe(); box(); }, t => { w.setText(s.slice(0, Math.floor(t / 9))); if (t < 170 && t % 30 === 5) Sounds.scrape(); if (t === 200) dread(); }); };

    // ---- 3. The package ----
    const box = () => {
        next(3); B.kids.forEach(k => k.sprite.setVisible(false)); B.night = 0.4; appearIn(scene, 'flat', 3.5, 4.5, 1200);
        talk([[player, 'I ran all the way home. Who is she? And why did she do that?'], [null, '*Ding dong.* Somebody is at your door.']], () => { goal('📦 Look at the package by the door'); addItem('flat', '📦', () => { goal(''); boxPic(1); }, [6.5, 1.5]); });
    };
    const boxPic = n => {
        const g = K.open(), open = n === 3; g.fillStyle(0x1c222c, 1).fillRect(...FR).fillStyle(0x2c2018, 1).fillRect(110, 268, 580, 102); const b = art(ART.box(scene, open), 400, 362).setOrigin(0.5, 1), e = K.add(scene.add.graphics(), 1485);
        const breathe = t => { if (!open) { b.setScale(1 + Math.sin(t / 26) * 0.012, 1 + Math.sin(t / 26) * 0.045); if (t % 164 === 20) Sounds.breath(); } e.clear(); const o = open ? 0 : Math.min(K.ramp(t, 130, 165), 1 - K.ramp(t, 262, 280)); if (o > 0) for (const k of [-1, 1]) e.fillStyle(0xf2e9cf, 1).fillEllipse(400 + k * 34, 193, 26, 13 * o).fillStyle(0x07050a, 1).fillEllipse(400 + k * 34 + 3, 193, 10, 12 * o); };
        if (n === 1) { caption('The package is for you. It is BREATHING.', 220); K.wait(290, () => { const ask = () => choose('What do you do?', '✂️ Open it', () => { caption('You pull. Something pulls back, from the INSIDE!', 190); Sounds.scrape(); dread(); K.wait(200, ask, t => { b.setX(400 + Math.sin(t / 5) * 3 * (1 - t / 200)); }); }, '🚪 Put it outside', () => { K.wipe(); Sounds.slam(); talk([[player, 'No, thank you! You stay outside. I am going to bed.'], [null, 'Something very small says: "Please. It is not safe out here."']], () => { B.night = 0.75; K.open(); K.text(400, 300, 'The next morning...', '30px', '#eae4d8'); K.wait(170, () => { K.wipe(); B.night = 0.3; talk([[player, 'Good morning! I slept very well. The door is still locked.'], [player, 'But the package is back. It is standing next to my BED.']], () => boxPic(3)); }); }); }); ask(); }, breathe); return; }
        dread(); K.text(400, 306, 'KEEP HER OUT', '20px', '#20120c').setStroke('#7a5a3a', 1).setAngle(-3); caption('It is open. And it is EMPTY.', 200);
        K.wait(300, () => { K.wipe(); talk([[player, 'Something is written on it. "Keep her out." Keep WHO out?'], [player, 'And whatever was in that box is somewhere in my house now.'], [player, 'I know! My phone was recording all night. I can listen to it.']], tape); }, t => { if (t === 150) Sounds.step(0.3); if (t === 185) Sounds.step(0.2); });
    };

    // ---- 4. The sleep recording ----
    const CLIP = [['23:00', 'snore', 'That is only me. I snore a little bit!'], ['01:00', 'steps', 'Somebody walks round my bed. Slowly.'], ['02:00', 'thing', '"Shhh. Please do not wake her up."'], ['03:00', 'lady', '"She is listening to this now."']];
    const tape = () => {
        next(4); B.night = 0.6; hush(1); const g = K.open(); g.fillStyle(0x15121a, 1).fillRect(...FR); art(ART.tape(scene), 400, 200, 1.25); const top = K.add(scene.add.graphics(), 1485), clock = K.text(400, 72, '', '30px'), words = K.text(400, 410, '', '22px', '#eae4d8'); let i = 0;
        const reel = (t, kind) => {
            top.clear(); for (const k of [-1, 1]) { const x = 400 + k * 104, y = 165; top.fillStyle(0x2a2422, 1).fillCircle(x, y, 52).fillStyle(0x6a5a4a, 1).fillCircle(x, y, 30 - k * i * 3).fillStyle(0x0a080a, 1); for (let q = 0; q < 3; q++) top.fillCircle(x + Math.cos(t / 22 + q * 2.1) * 17, y + Math.sin(t / 22 + q * 2.1) * 17, 7); top.fillStyle(0xd8d0c0, 1).fillCircle(x, y, 4); }
            for (let x = 0; x < 62; x++) { const u = (t + x * 2) / 9, loud = kind === 'snore' ? Math.abs(Math.sin(u / 5)) * 15 : kind === 'steps' ? ((t + x * 3) % 62 < 7 ? 20 : 2) : kind ? 5 + Math.abs(Math.sin(u * 1.7) * Math.sin(u / 3)) * 17 : 1; top.fillStyle(kind === 'lady' ? 0xff8a7a : 0x9ad0a0, 1).fillRect(286 + x * 3.8 - 74, 277 - loud / 2, 2.4, loud); }
        };
        const menu = () => { clock.setText(CLIP[i][0]); reel(0); choose(['The first one. Listen!', 'What else is on it?', 'There is more...', 'There is one more. It is very quiet.'][i], '▶️ Listen', play, '🙉 No, thank you', () => { Sounds.pop(); caption('You HAVE to know what it is...', 120); menu(); }); };
        const play = () => {
            const [, kind, line] = CLIP[i]; Sounds.click(); words.setText('');
            K.wait(kind === 'lady' ? 420 : 300, () => { words.setText(''); if (++i < 4) { menu(); return; } K.wipe(); hush(0); talk([[player, 'She is listening NOW? Who? Nobody else is here!'], [player, 'Only me, and... that painting on my wall.'], [player, 'I do not have a painting.']], paint); }, t => {
                reel(t, kind); if (kind === 'snore' && t % 110 === 10) Sounds.snore(); if (kind === 'steps' && t % 62 === 10) Sounds.step(0.2 + t / 900); if (kind === 'thing' && t === 60) { Sounds.breath(); speak(THING, 'Shhh. Please do not wake her up.'); } if (kind === 'lady') { if (t === 40) Sounds.breath(); if (t === 130) { speak(LADY, 'She is listening to this now.'); dread(); } if (t === 300) speak(LADY, `Good night, ${PLAYER_NAME}.`); }
                if (t === (kind === 'lady' ? 130 : 80)) words.setText(line); if (kind === 'lady' && t === 300) words.setText(`"Good night, ${PLAYER_NAME}."`);
            });
        };
        menu();
    };

    // ---- 5. The painting ----
    const SEE = [[330, 188, 0.055, 'A grey field. And somebody, very far away.'], [338, 208, 0.13, 'Was she standing THERE before?'], [360, 252, 0.3, 'She is nearer. And she has no face.'], [388, 408, 0.72, 'Do not blink.']];
    const look = (n, then) => {
        back(ART.field(scene), true); const L = lid(1), w = K.text(400, 470, '', '24px', '#eae4d8'); hush(1);
        let she = null; if (n < 4) { const [x, y, z] = SEE[n]; she = cut(art(ART.lady(scene), x, y, z, 1484).setOrigin(0.5, 1)); } else { const g = K.add(scene.add.graphics(), 1484); for (let i = 0; i < 9; i++) g.fillStyle(0x050406, 0.75).fillEllipse(352 + i * 7 + (i % 2) * 20, 238 + i * 16, 7 + i * 2, 4 + i); g.fillStyle(0x0a070a, 0.9); for (let i = 0; i < 6; i++) g.fillRect(396 + i * 14, 368, 6, 20 + (i * 17) % 34); }
        K.wait(n === 4 ? 430 : n === 3 ? 380 : 280, () => { K.wipe(); hush(0); then(); }, t => {
            const T = n === 4 ? 430 : n === 3 ? 380 : 280; L.setAlpha(Math.max(1 - K.ramp(t, 10, 80), K.ramp(t, T - 40, T))); if (t === 80) { w.setText(n < 4 ? SEE[n][3] : 'She is not in the painting any more.'); if (n > 1) dread(); } if (n === 4 && t === 260) w.setText('There are wet footprints. They go OUT of the frame.'); if (n === 4 && t % 40 === 0 && t > 240) Sounds.step(0.25);
            if (n === 3 && !soft) { she.setScale(0.72 + K.ramp(t, 90, 380) * 0.5).setY(408 + K.ramp(t, 90, 380) * 170); if (t === 200) Sounds.breath(); }
        });
    };
    const paint = () => {
        next(5); B.night = 0.45; let n = 0; look(0, () => talk([[player, 'I will not stay in here. I will get my things and go to a hotel!']], () => {
            const L = [['🔦', [1.5, 4.5]], ['🧥', [6.5, 4.5]], ['🎒', [4.5, 1.5]], ['🔑', [2.5, 5.5]]], one = () => { goal(`${L[n][0]} Get your things (${n}/4). Do not look at the painting!`); addItem('flat', L[n][0], () => { goal(''); n++; caption(n < 4 ? 'You look at the painting. Only for a moment...' : 'You have to look...', 110); K.wait(110, () => look(n, () => { if (n < 4) one(); else { B.night = 0.9; Sounds.click(); talk([[player, 'The painting is empty. So where is SHE?'], [player, 'And now the lights are out. I have some candles in the hallway.']], candles); } })); }, L[n][1]); }; one();
        }));
    };

    // ---- 6. The last candle ----
    const candles = (skip = false) => {
        next(6); hush(1); back(ART.hall(scene)); const she = cut(art(ART.lady(scene), 400, 200, 0.1, 1484).setOrigin(0.5, 1).setTint(soft ? 0x9a8aa8 : 0x6a6074)), dark = K.add(scene.add.rectangle(400, 205, 580, 330, 0x020104, 1), 1484), g = K.add(scene.add.graphics(), 1485), w = K.text(400, 412, '', '22px', '#eae4d8');
        let out = skip ? 6 : 0, seen = 0, wind = 0, safe = 0, blown = 0, calmT = 130; const at = i => { const k = Math.pow(0.74, i); return [400 + (i % 2 ? 1 : -1) * 205 * k, 180 + 175 * k, k]; };
        const btn = K.add(bigButton(scene, 400, 505, '🤲 Hands round the flame', () => { if (gamePaused || out < 6) return; if (wind) { safe = 80; Sounds.click(); } else { caption('Not yet. Wait for the wind!', 80); } }, { depth: 1500, w: 400, h: 80 }), 1500).setVisible(false); B.candle = { btn, get wind() { return wind; }, get out() { return out; } };
        const flame = (x, y, z, lean) => { g.fillStyle(0xe4dcc8, 1).fillRect(x - 6 * z, y - 44 * z, 12 * z, 44 * z).fillStyle(0xb8ac94, 1).fillRect(x + 1 * z, y - 44 * z, 5 * z, 44 * z); if (lean === null) { g.fillStyle(0x5a5660, 0.5).fillCircle(x + Math.sin(B.t / 20) * 4 * z, y - 58 * z, 3 * z); return; } for (const [r, a] of [[78, 0.07], [50, 0.1], [26, 0.18]]) g.fillStyle(0xffb050, a).fillCircle(x, y - 58 * z, r * z); g.fillStyle(0xffa030, 1).fillTriangle(x - 6 * z, y - 50 * z, x + 6 * z, y - 50 * z, x + lean * z, y - 76 * z).fillCircle(x, y - 51 * z, 6.4 * z).fillStyle(0xfff2b8, 1).fillCircle(x + lean * 0.12 * z, y - 52 * z, 3.4 * z); };
        const draw = () => {
            seen += ((soft ? out * 0.55 : out) + blown * 0.5 - seen) * 0.05; const z = 0.1 * Math.pow(1.36, seen), y = 176 + z * 260; she.setScale(z).setPosition(400 + Math.sin(B.t / 60) * 3 * z, y); dark.setAlpha(0.12 + out * 0.065); g.clear();
            for (let i = 6; i >= 0; i--) { const [x, fy, k] = at(i), lit = i < 7 - out; flame(x, fy, k * 1.15, lit ? (i === 0 && wind ? Math.sin(B.t / 4) * 4 + (safe ? 4 : 26 * wind / 110) : Math.sin(B.t / 13 + i) * 3) : null); }
            if (out > 3 && !soft) for (const k of [-1, 1]) g.fillStyle(eyeCol, Math.min(1, (seen - 3) / 2)).fillCircle(she.x + k * 8 * z, she.y - 464 * z, Math.max(1.5, 3.2 * z));
            if (safe && wind) { const [x, fy] = at(0); g.fillStyle(0xf0c8a8, 1).fillEllipse(x - 30, fy - 60, 17, 48).fillEllipse(x + 30, fy - 60, 17, 48); }
        };
        w.setText(skip ? 'Only one candle is left!' : 'Seven candles. Something stands at the end.');
        beginFright('bonusCandle', t => {
            draw();
            if (out < 6) { if (t % 105 === 100) { out++; Sounds.breath(); w.setText(['One goes out. And it takes one step.', 'Two. Another step.', 'Three. It is so tall...', 'Four. Now you can see its hands.', 'Five. It has no face.', 'Only one candle is left! Keep it burning!'][out - 1]); if (out === 4 || out === 6) dread(); } return; }
            btn.setVisible(true); if (safe) safe--;
            if (wind) { if (++wind > 110) { if (!safe) { endFright(); K.wipe(); tryAgain(scene, 'The last candle is out...', () => {}); B.again = () => candles(true); return; } wind = 0; safe = 0; blown++; calmT = 90; Sounds.coin(); w.setText(blown < 3 ? `It still burns! (${blown}/3)` : ''); if (blown === 3) { endFright(); K.wipe(); hush(0); B.night = 0.4; Sounds.click(); talk([[null, 'The lights come back on. The hallway is empty.'], [player, 'She is gone! Oh, I am so happy. I will call my partner.']], knock); } } else if (wind === 40 && !safe) Sounds.wind(); }
            else if (--calmT <= 0) { wind = 1; Sounds.wind(); w.setText('The WIND is coming! Press the button!'); }
        });
    };

    // ---- 7. Knock knock ----
    const knock = () => {
        next(7); B.night = 0.4; partner.here = true; appearIn(scene, 'flat', 3.5, 3.5, 900); let left = 3; const asked = {};
        const Q = [['🐶 What is our dog called?', `${DOG_NAME}! He is out here with me. And he does not want to come in.`, `${DOG_NAME}. He is a dog. He has got... legs.`], ['☕ How many bosses are there?', 'Two! And they both drink hot coffee.', 'There is one boss. There was always one boss.'], ['😂 Tell me a joke!', 'I am standing in the rain in my pyjamas. THAT is the joke!', 'Ha. Ha. Ha. Ha. Was that the right number?']];
        const ask = () => { const L = Q.map((q, i) => [q[0], () => { asked[i] = 1; talk([[FAR_PARTNER, q[1]], [partner, q[2]]], () => { left--; if (left) ask(); else decide(); }); }]).filter((q, i) => !asked[i]); chooseMany('Ask both of them:', L); };
        const decide = () => choose(`Who is the REAL ${PARTNER_NAME}?`, '🚪 The one outside', real, '🛋️ The one next to me', () => { Sounds.pop(); talk([[partner, 'Yes. I am the real one. Do not open the door.'], [player, 'He smells like paint. My real partner does not smell like paint!']], decide); });
        talk([[partner, `Hello, ${PLAYER_NAME}. I came as fast as I could.`], [player, 'I am so happy that you are here. There was a lady with no face!'], [partner, 'No face? How sad for her.']], () => { Sounds.knock(3); K.wait(130, () => talk([[FAR_PARTNER, `${PLAYER_NAME}! It is me, ${PARTNER_NAME}. Please let me in!`], [player, `But... ${PARTNER_NAME} is already in here. He is next to me.`]], ask)); });
    };
    const real = () => {
        Sounds.creak(0.3); hush(1); const g = K.open(); g.fillStyle(0x1b202a, 1).fillRect(...FR); const s = cut(K.who(400, 640, 'partnerTex', 13)), top = cut(K.add(scene.add.graphics(), 1485)), w = K.text(400, 430, `You open the door. The real ${PARTNER_NAME} is outside.`, '22px', '#eae4d8'); s.setTint(0xb8b4c4); const c = scene.textures.getPixel(14, 15, 'partnerTex', 0), col = c ? c.color : 0xe8b996;
        const L = [...Array(15)].map((_, i) => [i / 14, 30 + (i * 37) % 90, (i * 23) % 40]);
        K.wait(470, () => { K.wipe(); hush(0); partner.here = false; outside(); }, t => {
            if (t === 150) w.setText('So who is standing behind you?'); if (t === 250) { dread(); w.setText('His face is wet paint. And it runs down.'); }
            const k = K.ramp(t, 210, 380), z = 13, x0 = s.x + (10.4 - 16) * z, y0 = s.y + (11 - 45.6) * z, wd = 14 * z; top.clear(); if (!k) return; top.fillStyle(shade(col, -14), Math.min(1, k * 2)).fillRect(x0, y0, wd, 7.6 * z * k); for (const [u, l, d] of L) top.fillStyle(shade(col, -14 - d * 0.4), Math.min(1, k * 2)).fillRect(x0 + u * (wd - 10), y0 + 7 * z * k, 9, l * k).fillCircle(x0 + u * (wd - 10) + 4.5, y0 + 7 * z * k + l * k, 6);
        });
    };

    // ---- 8. Pluto will not come in ----
    const outside = () => {
        next(8); B.night = 0.4; appearIn(scene, 'street', 6.5, 4.5, 1100); partner.here = true; standNear(partner, 0);
        const pup = addCast('Pup', 'dogGolden', { v: 'amy', rate: 1 }, 'street', 8.5, 4.5, {}); pup.sprite.setOrigin(0.5, 0.9); B.pup = pup; Sounds.woof(0.7);
        talk([[partner, `That was NOT me! Come out, ${PLAYER_NAME}, quickly.`], [null, `(${DOG_NAME} stands at your front door. He growls, and he will not go in.)`], [partner, 'He never does that. Something in your house is wrong.'], [player, 'I took a photo of my room yesterday. Let us look through the window!']], spotIt);
    };
    const spotIt = () => {
        const g = K.open(); g.fillStyle(0x1a1420, 1).fillRect(94, 74, 612, 318); art(ART.room(scene, false), 250, 238); const now = art(ART.room(scene, true), 550, 238); K.text(250, 62, '📷 Yesterday', '20px'); K.text(550, 62, '🪟 NOW', '20px', '#ff8a7a');
        const w = K.text(400, 424, 'Five things are different. Click them!', '24px'), top = K.add(scene.add.graphics(), 1486), n0 = [405, 93], SP = [[45, 125, 40, 'The door is open. It was shut!'], [108, 44, 24, 'The clock runs backwards.'], [160, 58, 34, 'She is not in the painting.'], [242, 160, 48, 'Two FEET under the curtain!'], [186, 258, 28, 'Fingers. Under the bed.']]; let got = 0, bad = 0; const found = {}; B.spots = SP.map(([x, y]) => [n0[0] + x, n0[1] + y]);
        now.setInteractive({ useHandCursor: true }).on('pointerdown', (p, lx, ly, e) => {
            if (e) e.stopPropagation(); if (gamePaused || got === 5) return; const i = SP.findIndex(([x, y, r], k) => !found[k] && Math.hypot(lx - x, ly - y) < r);
            if (i < 0) { Sounds.pop(); bad++; w.setText('No, that is the same. Look again!'); if (bad === 3 && !soft) { Sounds.breath(); w.setText('Did the curtain just move?'); } return; }
            found[i] = 1; got++; Sounds.coin(); w.setText(`${SP[i][3]} (${got}/5)`); top.lineStyle(4, 0xffd76a, 1).strokeCircle(n0[0] + SP[i][0], n0[1] + SP[i][1], Math.min(34, SP[i][2]));
        });
        let done = 0; beginFright('bonusSpot', t => { if (got === 5 && ++done === 60) dread(); if (done > 190) { endFright(); K.wipe(); inside(); } });
    };
    const inside = () => {
        talk([[player, 'She is behind my curtain. But who is under the bed?'], [partner, 'You go in, and I hold the door. Be careful!']], () => { partner.here = false; B.pup.here = false; B.night = 0.55; appearIn(scene, 'flat', 5.5, 3.5, 1100); goal('🛏️ Look under the bed'); addItem('flat', '👀', () => { goal(''); thing(); }, [2.5, 2.5]); });
    };
    const thing = () => {
        const g = K.open(); g.fillStyle(0x08060a, 1).fillRect(...FR); const b = art(ART.thing(scene), 400, 262, 1.15), L = K.add(scene.add.rectangle(400, 205, 580, 330, 0x020105, 1), 1485); hush(1); Sounds.breath();
        K.wait(190, () => { K.add(b, 1484); hush(0); talk([[THING, 'Shhh! Please do not scream. She is behind the curtain.'], [player, 'You are the thing from the box! What do you want from me?'], [THING, 'I never wanted to scare you. I was hiding in there. From HER.'], [THING, 'I was in her first painting, and I climbed out. She has looked for me ever since.'], [THING, 'She paints everybody away, because nobody ever painted a face for HER.'], [player, 'Then give me a brush. I know what to do!']], () => { K.wipe(); meet(); }); }, t => { L.setAlpha(1 - K.ramp(t, 60, 150)); b.setX(400 + Math.sin(t / 3) * 1.6); if (t === 70) dread(); });
    };
    const meet = () => {
        hush(1); const g = K.open(); g.fillStyle(0x08060a, 1).fillRect(...FR); const f = cut(art(ART.face(scene), 400, 215, 0.8)), parts = []; const L = lid(1), w = K.text(400, 392, '', '22px', '#eae4d8'); let near = 0, n = 0;
        const size = () => { const z = 0.8 + near * 0.17; for (const o of [f, ...parts]) o.setScale(z); }, add = key => { const o = cut(art(key, 400, 215, f.scaleX, 1484)).setAlpha(0); parts.push(o); return o; };
        const STEPS = [['Which eyes do you paint?', '🥰 Kind eyes', '😠 Angry eyes', () => ART.eyes(scene, true), () => ART.eyes(scene, false)], ['And now her nose?', '👃 A small nose', '🥕 No nose', () => ART.nose(scene), null], ['And her mouth?', '😊 A smile', '🧵 A sewn mouth', () => ART.mouth(scene, true), () => ART.mouth(scene, false)]];
        const step = () => {
            w.setText(''); if (n === 3) { thanks(); return; } const [q, good, bad, a, b] = STEPS[n];
            const yes = () => { const o = add(a()); Sounds.sand(); n++; K.wait(120, step, t => o.setAlpha(K.ramp(t, 5, 90))); }, no = () => { const o = b ? add(b()) : null; near++; dread(); w.setText('"No. That is not me." She comes nearer.'); K.wait(230, () => { if (o) { o.destroy(); parts.splice(parts.indexOf(o), 1); } if (near > 3) { K.wipe(); tryAgain(scene, 'Too close! Paint her a KIND face.', () => {}); B.again = meet; return; } step(); }, t => { if (o) o.setAlpha(Math.min(K.ramp(t, 5, 60), 1 - K.ramp(t, 170, 225))); f.setScale(f.scaleX + 0.17 / 230); for (const p of parts) p.setScale(f.scaleX); }); };
            if (Math.random() < 0.5) choose(q, good, yes, bad, no); else choose(q, bad, no, good, yes);
        };
        const thanks = () => { hush(0); Sounds.cheer(); talk([[LADY, 'I can see. I can see everything. So this is what I look like?'], [player, 'Yes. And you look very kind.'], [LADY, 'I only wanted a face. I took so many, and none of them was mine.'], [LADY, 'I will give them all back. Every single one.']], () => { K.wipe(); after(); }); };
        K.wait(280, () => { size(); step(); }, t => { L.setAlpha(1 - K.ramp(t, 70, 190)); f.setScale(0.62 + K.ramp(t, 60, 280) * 0.18); if (t === 60) Sounds.scrape(); if (t === 80) caption('You pull the curtain away...', 170); if (t === 120) dread(); if (t === 200) w.setText('She has no face.'); });
    };

    // ---- The end ----
    const after = () => {
        next(8); B.gone = []; B.night = 0.12; mia.here = true; appearIn(scene, 'school', 4.5, 6.5, 1200); desks(); SEAT.forEach((x, k) => K.text(x, 330, KIDS[k][0], '16px', '#eae4d8'));
        talk([[mia, 'Good morning, children! Ben, Rosa, Finn and Ella. Everybody is here.'], ...(soft ? [[mia, `And ${PLAYER_NAME}! How nice that you came.`], [THING, 'And me! I sit in the box at the back. It is a very good box.']] : [[mia, `And... ${PLAYER_NAME}? Has anybody seen ${PLAYER_NAME}?`], [mia, 'How odd. She was in that new painting only a minute ago.']])], () => { K.wipe(); if (soft) bonusEnd(scene, 'THE LADY SMILES', 'She paints flowers now, and only flowers. 🌼\nAnd the thing in the box is not scared any more. 📦'); else framed(); });
    };
    // 😱 / 💀: the same painting. But now it is you who looks
    const framed = () => {
        hush(1); back(ART.field(scene), true); const me = cut(K.who(330, 190, 'playerTex', 0.3, 1484)).setTint(0xa8a090), top = cut(K.add(scene.add.graphics(), 1485)), L = lid(1), w = K.text(400, 470, '', '26px', '#eae4d8').setDepth(1488), S = [[330, 188, 0.45], [345, 222, 1.2], [370, 300, 3.2], [400, 560, 10]], W = [`A grey field. And ${PLAYER_NAME}, very far away.`, 'You looked away for a moment.', 'Every time you look, she is nearer.', 'She wants to come out. Where YOU are.'], N = 210;
        const glass = ultra() ? cut(art(ART.face(scene), 400, 215, 0.95, 1487)).setAlpha(0) : null;
        K.wait(N * 4 + (glass ? 330 : 120), () => { hush(0); bonusEnd(scene, 'DO NOT LOOK AWAY', `${PLAYER_NAME} is in the painting now. 🖼️\nAnd she can see you. 👁️`); }, t => {
            const n = Math.min(3, Math.floor(t / N)), u = t - n * N; const [x, y, z] = S[n]; me.setPosition(x, y).setScale(z + (n === 3 ? K.ramp(u, 0, 400) * 1.5 : 0)); L.setAlpha(Math.max(1 - K.ramp(u, 14, 60), n < 3 ? K.ramp(u, N - 26, N - 2) : 0)); if (u === 50) { w.setText(W[n]); if (n > 1) dread(); else Sounds.breath(); } if (u === N - 26 && n < 3) w.setText('');
            top.clear(); if (n === 3) { const e = K.ramp(u, 90, 170), q = me.scaleX; for (const px of [17, 21]) top.fillStyle(0x050305, e).fillRect(me.x + (px - 16) * q, me.y - 33.6 * q, 2.2 * q, 3.2 * q).fillStyle(eyeCol, e).fillCircle(me.x + (px - 14.9) * q, me.y - 32 * q, 0.65 * q); }
            if (glass) { if (t === N * 4) { dread(); w.setText('And who is that, behind you, in the glass?'); } glass.setAlpha(0.5 * K.ramp(t, N * 4, N * 4 + 160)); }
        });
    };

    B.label = () => null; B.shut = () => 'Not now!';
    B.start = { lesson, skipped, yard, wall, box, boxPic, tape, paint, look, candles, knock, real, outside, spotIt, thing, meet, after, framed };       // for the tests
    B.draw = () => {
        for (const k of B.kids) { const on = player.room === 'yard'; k.sprite.setVisible(on); if (on) placeSprite(k); }
        if (B.pup && B.pup.sprite.visible) { B.pup.sprite.setFrame(5); if (B.t % 170 === 0 && !fright) Sounds.woof(0.7); }
    };
    B.run = () => { if (B.again) { const f = B.again; B.again = null; f(); return; } if (B.step === 2) game2(); };
    lesson();
}
