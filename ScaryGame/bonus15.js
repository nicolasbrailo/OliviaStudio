// ===========================
// BONUS CHAPTER 30: DOOR NUMBER NINE
// ===========================
// Bonus 29 ends with a door number nine. What is behind it? Owner: "something scary".
//  1 you are CODY, and you forgot somebody (3 things of hers; Pluto remembers; which
//  name?)   2 nine doors, and a voice that says SEVEN   3 the dark: collect her 6
//  things; the thing MOVES ONLY WHEN YOU MOVE, and one more eye opens for each   4
//  Suzy forgot who she is   5 ZERO: close your eyes! It sees you only when you see it.
//  Follow Pluto's woof in the dark   6 Rattlegrim at the door
// The secret: Rattlegrim always stops at "eight" because something else counts the
// rest, and she is afraid of it too (she stays bad: she wants to lock you in with it).
// It has nine eyes. NINE_NAME 'Nocturnine' (nocturnal + nine; owner: "you think of a scary name").
// 😱 / 💀: a photo at home: three friends, six eyes. And then you count nine more.
// Painted pictures: ART (horrorart.js). Room (room.js): nine.

BONUS.push('Door Number Nine');
BRIDGES.push(`${PARTNER_NAME} sat at work. Everything was normal. So why were there two chairs?`);
const NINE_NAME = 'Nocturnine';
// Its nine eyes, in the picture (200 x 300)
const NINE_EYES = [[100, 52, 9], [80, 76, 6], [121, 74, 7], [100, 98, 6], [70, 108, 5], [131, 106, 5], [88, 130, 5], [115, 134, 6], [100, 162, 5]];

Object.assign(ART, {
    nine: s => paintArt(s, 'artNine', 200, 300, c => {
        for (let i = 0; i < 900; i++) { const u = Math.random(), a = artR(-1, 1), w = 18 + Math.sin(Math.min(1, u * 1.5) * Math.PI / 2) * 46, x = 100 + a * w, y = 14 + u * 280; artLine(c, [[x, y], [x + a * artR(2, 16), y + artR(14, 50)]], artR(2, 7), ['rgba(3,2,5,.9)', 'rgba(9,7,13,.8)', 'rgba(22,17,30,.5)'][i % 3]); }
        for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { const y = 110 + i * 54, hx = 100 + k * (88 - i * 8), hy = 226 + i * 44; artLine(c, [[100 + k * 36, y], [100 + k * (80 - i * 4), y + 42], [hx, hy]], 8 - i, '#07050a'); artLine(c, [[100 + k * 38, y], [100 + k * (81 - i * 4), y + 42], [hx + k, hy]], 1.6, 'rgba(110,100,130,.4)'); for (let q = -2; q < 3; q++) artLine(c, [[hx, hy], [hx + q * 5, hy + 24 - Math.abs(q) * 3]], 2.2, '#15111c'); }
    }),
    // The dark, very close, all of it (580 x 330)
    zero: s => paintArt(s, 'artZero', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#020103'], [1, '#07050a']]); for (let i = 0; i < 1100; i++) { const a = Math.random() * 6.3, r = artR(40, 330), x = 290 + Math.cos(a) * r, y = 165 + Math.sin(a) * r * 0.62; artLine(c, [[x, y], [x + Math.cos(a) * artR(12, 60), y + Math.sin(a) * artR(10, 40)]], artR(1, 4), ['rgba(34,27,44,.5)', 'rgba(0,0,0,.8)', 'rgba(54,44,66,.25)'][i % 3]); } artOld(c, w, h, 30); }),
    // Nine doors; the last one has no colour at all
    nineDoors: s => paintArt(s, 'artNineDoors', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#0d0e15'], [0.72, '#1c1f2b'], [0.73, '#120c0f'], [1, '#040305']]); for (let x = 4; x < w; x += 17) artBox(c, x, 0, 6, 238, 'rgba(0,0,0,.14)');
        for (let i = 0; i < 8; i++) { const x = 40 + i * 58; artBox(c, x - 22, 96, 44, 144, '#120a08'); artBox(c, x - 18, 101, 36, 139, i === 7 ? '#2c0c10' : '#271b17'); for (const y of [110, 172]) artBox(c, x - 12, y, 24, 50, 'rgba(0,0,0,.28)'); artBox(c, x - 7, 74, 14, 15, '#8d8262'); c.fillStyle = '#120d0c'; c.font = 'bold 13px serif'; c.textAlign = 'center'; c.fillText(i + 1, x, 86); }
        artPoly(c, [[482, 240], [486, 40], [566, 28], [572, 240]], '#1a1016'); artPoly(c, [[490, 240], [493, 50], [558, 40], [564, 240]], '#000000'); artGlow(c, 528, 250, 60, '0,0,0', 0.95); artBox(c, 516, 6, 22, 20, '#8d8262'); c.fillStyle = '#7a1410'; c.font = 'bold 19px serif'; c.fillText('9', 527, 23); for (let q = 0; q < 4; q++) artLine(c, [[556, 120 + q * 6], [572, 117 + q * 7]], 3, '#2a2234'); artOld(c, w, h, 30);
    })
});

function bonusNine(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, N = ROOMS.nine, FR = [110, 40, 580, 330], CREAM = '#eae4d8', COUNT = { name: 'Nine', voice: { v: 'joe', rate: 0.72 } }, eyeCol = ultra() ? 0xffd8c8 : 0xf2ecd8;
    const NUM = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'], dread = () => { if (!soft) Sounds.dread(); }, next = n => { B.no = n; B.step = 0; updateHud(); goal(''); }, hush = on => { music.hush = on && Sounds.ctx ? Sounds.ctx.currentTime + 90 : 0; };
    const art = (key, x, y, z = 1, d = 1483) => K.add(scene.add.image(x, y, key).setScale(z), d), back = key => { const g = K.open(); if (key) art(key, 400, 205); return g; }, top = (d = 1485) => K.add(scene.add.graphics(), d), words = (y = 430, size = '24px') => K.text(400, y, '', size, CREAM);
    // One pale eye that looks at (lx, ly)
    const eye = (g, x, y, r, open, lx = x, ly = y) => { if (open <= 0) return; const a = Math.atan2(ly - y, lx - x), d = Math.min(r * 0.3, Math.hypot(lx - x, ly - y) / 20); g.fillStyle(eyeCol, 0.12).fillCircle(x, y, r * 1.8).fillStyle(eyeCol, 1).fillEllipse(x, y, r * 2, r * 1.7 * open); if (open > 0.5) g.fillStyle(0x4a1420, 1).fillCircle(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.5).fillStyle(0x030204, 1).fillCircle(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.28); };
    partner.here = false; bePlayer('partnerTex', { v: 'ryan', rate: 1.05 }); B.no = 1; B.night = 0.15; B.quiet = true; B.left = 7;
    B.hud = () => B.no === 3 ? `🔢 ${B.left}   🎒 ${7 - B.left}/6` : `9️⃣ ${B.no}/6`;
    const pup = addCast('Pup', 'dogGolden', { v: 'amy', rate: 1 }, 'office', 6.5, 5.5, { follow: true, speed: 0.05 }); pup.sprite.setOrigin(0.5, 0.9); boss.sprite.setVisible(true); B.boss = [boss.gx, boss.gy];

    // ---- 1. Who did you forget? ----
    const work = () => {
        appearIn(scene, 'office', 4.5, 4.5, 1200);
        talk([[null, `(You are ${PARTNER_NAME}. You are a detective. You work alone. You ALWAYS worked alone.)`], [player, 'What a quiet day. But something is wrong. Something is missing.'], [player, `And ${DOG_NAME} looks at the door all day. Who is he waiting for?`]], () => {
            let n = 0; goal('🔎 Look at 3 things in the office'); for (const [e, p, s] of [['☕', [7.5, 1.5], 'Two cups. One is mine. Whose is the other one?'], ['🧥', [1.5, 5.5], 'A brown jacket. It is much too small for me.'], ['📷', [8.5, 5.5], 'A photo of me. My arm is round... nobody.']]) addItem('office', e, () => { caption(s, 210); Sounds.breath(); if (++n === 3) { goal(''); K.wait(200, photo); } }, p);
        });
    };
    const photo = () => {
        hush(1); const g = back(); g.fillStyle(0xe8dcc0, 1).fillRect(180, 44, 440, 322).fillStyle(0x6a7a6a, 1).fillRect(200, 62, 400, 250).fillStyle(0x4a5a44, 1).fillRect(200, 250, 400, 62); K.who(310, 304, 'partnerTex', 4.4).setTint(0xd8c8a8); const her = K.who(440, 304, 'playerTex', 4.4).setTint(0x000000).setAlpha(0.13), d = K.who(545, 306, 'dogGolden', 2.4).setOrigin(0.5, 0.9).setFrame(5).setTint(0xd8c8a8), w = words(400, '22px');
        K.wait(250, name, t => { if (t === 40) w.setText('Somebody was cut out of this photo.'); if (t === 150) { dread(); w.setText(`${DOG_NAME} looks at the empty place. HE remembers.`); } her.setAlpha(0.13 + Math.sin(t / 30) * 0.05); }); B.her = her;
        function name() { w.setText(''); const L = Phaser.Utils.Array.Shuffle(['Emma', 'Lucy', 'Rosie']).slice(0, 3).map(x => [x, () => { Sounds.pop(); caption(`${DOG_NAME} shakes his head. That is not her name.`, 130); K.wait(140, name); }]); L.splice(Math.floor(Math.random() * 4), 0, [PLAYER_NAME, () => { Sounds.woof(1.1); K.wait(170, () => { K.wipe(); hush(0); talk([[player, `${PLAYER_NAME}! Her name is ${PLAYER_NAME}! She is my partner, and my best friend!`], [player, 'How could I forget her? Rattlegrim must have hidden her somewhere.'], [player, `${DOG_NAME}, find ${PLAYER_NAME}! Good boy. Go!`]], doors); }, t => { her.clearTint().setTint(0xd8c8a8).setAlpha(K.ramp(t, 5, 110)); if (t === 60) Sounds.keyFound(); }); }]); chooseMany('Who is missing? What is her name?', L); }
    };

    // ---- 2. Nine doors ----
    const doors = () => {
        next(2); B.night = 0.7; appearIn(scene, 'hall', 5.5, 5.5, 1200); Object.assign(pup, { room: 'hall', gx: ROOMS.hall.x0 + 4.5, gy: 5.5, path: [] });
        talk([[player, 'The house with too many doors. We found room number eight in here.'], [null, `(${DOG_NAME} runs up the stairs. Then he stops, and he makes himself very small.)`]], () => {
            hush(1); back(ART.nineDoors(scene)); const g = top(), w = words(400); K.wait(690, () => { K.wipe(); hush(0); talk([[player, 'Seven? Rattlegrim always says ten, nine, eight. And then she STOPS.'], [player, 'She never says seven. So who counts the rest?'], [null, '(Far away, very quietly, somebody is crying.)'], [player, `${PLAYER_NAME}? I am coming! ${DOG_NAME}, you wait here. Bark, so that I find the way back.`]], dark); }, t => {
                g.clear(); if (t === 20) w.setText('Eight doors. And one that was not here before.'); if (t === 200) w.setText('Door number nine is open. It is very dark in there.'); if (t === 340) { Sounds.breath(); w.setText(''); } if (t > 400) { eye(g, 636, 150, 6, K.ramp(t, 400, 420) * (t % 170 < 8 ? 0.1 : 1), 400, 500); } if (t === 480) { dread(); w.setText('"SEVEN."'); speak(COUNT, 'Seven... Here is number seven...'); }
            });
        });
    };

    // ---- 3. It moves when you move ----
    const SPOTS = [[1.5, 8.5], [11.5, 8.5], [6.5, 6.5], [1.5, 4.5], [11.5, 3.5], [6.5, 1.5]], THINGS = ['🔦', '📓', '🧣', '🎒', '🔑', '💛'];
    const it = B.it = { room: 'nine', gx: 0, gy: 0, path: [], t: 0, x: 0, y: 0, here: false, sprite: scene.add.image(0, 0, ART.nine(scene)).setOrigin(0.5, 0.96).setScale(soft ? 0.34 : 0.46).setVisible(false) }; bonusBits.push(it.sprite);
    const far = () => { const y = player.gy > N.h / 2 ? 0.5 : N.h - 0.5, x = player.gx - N.x0 > N.w / 2 ? 0.5 : N.w - 0.5; Object.assign(it, { gx: N.x0 + x, gy: y, path: [], here: true }); };
    const dark = () => {
        next(3); pup.follow = false; pup.here = false; B.left = 7; B.night = 0.88; appearIn(scene, 'nine', 6.5, 9.5, 1500); far(); it.x = player.gx; it.y = player.gy;
        talk([[player, 'I cannot see any walls. It is only dark, and more dark.'], [player, 'Something is standing over there. When I stand still, it stands still too.'], [null, `(It moves ONLY when you move. Find the 6 things that ${PLAYER_NAME} lost.)`]], () => { B.step = 3; updateHud(); goal('🎒 Find 6 things. It moves only when YOU move!'); SPOTS.forEach((p, i) => addItem('nine', THINGS[i], () => got(i), p)); });
    };
    const got = i => {
        B.left--; updateHud(); Sounds.coin(); caption(`"${NUM[B.left]}."`, 130); speak(COUNT, ['', 'One... Only number one is left...', 'Two... Here is number two...', 'Three... Here is number three...', 'Four... Here is number four...', 'Five... Here is number five...', 'Six... Here is number six...'][B.left]);
        if (B.left === 1) { B.step = 0; goal(''); lost(); }
    };
    const chase = () => {
        const moved = Math.hypot(player.gx - it.x, player.gy - it.y) > 0.004; it.x = player.gx; it.y = player.gy; it.moving = moved; if (!moved) return;
        if (it.t++ % 18 === 0) it.path = findPath(it, (a, b) => a === Math.floor(player.gx - N.x0) && b === Math.floor(player.gy)) || [];
        stepPath(it, (soft ? 0.02 : ultra() ? 0.034 : 0.029) + (7 - B.left) * 0.0008); if (it.t % 30 === 0) Sounds.step(0.3);
        if (Math.hypot(it.gx - player.gx, it.gy - player.gy) < 0.85) { dread(); tryAgain(scene, '"I found one."', () => { appearIn(scene, 'nine', 6.5, 9.5); far(); it.x = player.gx; it.y = player.gy; }); }
    };

    // ---- 4. She forgot who she is ----
    let suzy = null;
    const lost = () => {
        next(4); it.here = false; suzy = addCast('Suzy', 'playerTex', MY_VOICE, 'nine', 0.5, 0.5); standNear(suzy, 0); suzy.sprite.setTint(0x5a6078).setAlpha(0.55);
        talk([[suzy, 'Who are you? I do not know you. I do not know me.'], [player, 'It is me! You are my partner. We are detectives!'], [suzy, 'Am I? It is so dark. I forgot everything. Tell me who I am.']], () => ask(0));
    };
    const Q = [['What do I love?', '🔎 Solving mysteries', ['🥱 Doing nothing', '🧦 Washing socks']], ['Who is waiting for me?', `🐶 ${DOG_NAME}`, ['👤 Nobody', '🕷️ Rattlegrim']], ['And what is my name?', PLAYER_NAME, ['Nobody', 'Number nine']]];
    const ask = i => { if (i === 3) { awake(); return; } const [q, yes, no] = Q[i]; chooseMany(q, Phaser.Utils.Array.Shuffle([[yes, () => { Sounds.coin(); suzy.sprite.setAlpha(0.7 + i * 0.15); ask(i + 1); }], ...no.map(x => [x, () => { Sounds.pop(); talk([[suzy, 'No... That makes me feel even smaller.']], () => ask(i)); }])])); };
    const awake = () => { suzy.sprite.clearTint().setAlpha(1); Sounds.keyFound(); talk([[suzy, `${PLAYER_NAME}. I am ${PLAYER_NAME}! And you are ${PARTNER_NAME}, and you found me!`], [player, 'FOUND YOU! Now quickly, before it says the last number.'], [suzy, `Oh no. ${PARTNER_NAME}, it is standing right behind you.`]], zero); };

    // ---- 5. Zero ----
    const nineEyes = (g, t, from, gap, scale = 1.9) => NINE_EYES.forEach(([x, y, r], i) => { const o = K.ramp(t, from + i * gap, from + i * gap + 14) * ((t + i * 47) % 230 < 9 ? 0.1 : 1); eye(g, 400 + (x - 100) * scale * 1.5, 205 + (y - 105) * scale, r * scale * (soft ? 0.8 : 1.25), o, 400 + Math.sin(t / 50) * 200, 430); });
    const zero = () => {
        next(5); hush(1); back(ART.zero(scene)); const g = top(), w = words(400); let done = false;
        K.wait(440, () => { const pick = () => chooseMany('It is looking at you!', [['🏃 Run!', () => bad('You run. But all nine eyes run with you.')], ['🙈 Close your eyes!', () => { if (done) return; done = true; Sounds.click(); K.wipe(); follow(0); }], ['🔦 Use the light', () => bad('The light makes the eyes bigger. Bad idea!')], ['👋 Say hello', () => bad('"Hello," say nine voices. That did not help.')]]), bad = s => { Sounds.pop(); dread(); w.setText(s); K.wait(170, () => { w.setText(''); pick(); }, u => { g.clear(); nineEyes(g, 400 + u, 0, 0, 1.9 + 0.25 * Math.sin(Math.min(1, u / 80) * 1.57)); }); }; w.setText(''); pick(); }, t => {
            g.clear(); nineEyes(g, t, 60, 26); if (t === 30) w.setText('One eye. Two eyes. Three...'); if (t >= 60 && t < 60 + 234 && (t - 60) % 26 === 0) Sounds.heartbeat(0.3); if (t === 300) { dread(); w.setText('"ZERO."'); speak(COUNT, 'Zero... Now I am coming to look for you.'); } if (t === 385) w.setText('Nine eyes. And they see you, because YOU see them...');
        });
    };
    const SIDES = Array.from({ length: 6 }, () => Math.random() < 0.5); B.sides = SIDES;
    const follow = i => {
        K.open(); hush(1); const g = top(), w = words(120, '22px'); w.setText(i ? '' : `Your eyes are closed. Now it cannot see you.\nListen! Where is ${DOG_NAME}?`); if (i === 6) { K.wipe(); hush(0); atDoor(); return; }
        const left = SIDES[i], x = left ? 190 : 610, woof = K.text(x, 250, '', `${24 + i * 5}px`), other = K.text(800 - x, 250, '', '22px', '#8a8496');
        const bark = t => { if (t % 80 === 20) { Sounds.woof(0.8 + i * 0.06); woof.setText('WOOF!').setAlpha(1); } woof.setAlpha(Math.max(0.25, 1 - (t % 80) / 90)); if (t % 80 === 60) { Sounds.breath(); other.setText(i > 2 ? '"...woof..."' : '*breathing*'); } if (i > 1 && !soft) { g.clear(); eye(g, 800 - x, 320, 7, K.ramp(t, 60, 90) * 0.4); } }; B.scr = bark; const t0 = B.t; B.scrT = t0;
        K.wait(i ? 60 : 170, () => choose(['Which way?', 'And now?', 'It is right next to you. Which way?', 'Something copies him! Which one is real?', 'Do not open your eyes. Which way?', 'Nearly there!'][i], '👈 Left', go(true), '👉 Right', go(false)), bark);
        function go(l) { return () => { B.scr = null; if (l === left) { Sounds.step(0.4); follow(i + 1); return; } Sounds.breath(); dread(); w.setText('Something cold is in front of you. Go back, quietly!'); K.wait(150, () => follow(i)); }; }
    };

    // ---- 6. Rattlegrim at the door ----
    const atDoor = () => {
        next(6); B.scr = null; B.night = 0.6; appearIn(scene, 'hall', 5.5, 5.5, 1000); put(suzy, 6.5, 5.5); Object.assign(pup, { here: true, room: 'hall', gx: ROOMS.hall.x0 + 4.5, gy: 5.5, path: [] }); const big = B.big = addRattlegrim('hall', 8.5, 3.5); if (soft) big.sprite.setScale(1.6);
        talk([[big, 'Stop! Nobody leaves door number nine. Go back in there!'], [suzy, 'You are afraid of it. That is why you always stop at eight!'], [big, `Be quiet, or you will wake it up! Its name is ${NINE_NAME}.`], [big, `When ${NINE_NAME} is busy with you, it does not look for ME.`], [player, `So you gave it ${PLAYER_NAME}? You are the worst monster in the world!`], [big, 'Yes. Thank you! And now I will push you back in. Ten, nine, eight...']], () => choose('What do you say?', '7️⃣ "SEVEN!"', seven, '🤫 Nothing', () => { Sounds.pop(); talk([[suzy, `She stopped again. ${PARTNER_NAME}, say the next number!`]], () => choose('What do you say?', '7️⃣ "SEVEN!"', seven, '7️⃣ "SEVEN!!!"', seven)); }));
    };
    const put = (o, x, y) => { Object.assign(o, { room: 'hall', gx: ROOMS.hall.x0 + x, gy: y, path: [], here: true }); placeSprite(o); };
    const seven = () => {
        dread(); hush(1); const g = back(ART.nineDoors(scene)), e = top(), w = words(400); w.setText('SEVEN! SIX! FIVE! FOUR! THREE! TWO! ONE!');
        K.wait(470, () => { K.wipe(); hush(0); B.big.here = false; talk([[B.big, 'No! Not me! I am hiding! You cannot see me!'], [suzy, 'She ran away. I never saw her so scared.'], [player, 'And door number nine is shut. Come on, partner. We are going home.']], home); }, t => { e.clear(); if (t > 130 && t < 400) NINE_EYES.forEach(([x, y, r], i) => eye(e, 638 + (x - 100) * 0.5, 74 + y * 0.72, r * 0.55, Math.min(K.ramp(t, 130 + i * 9, 145 + i * 9), 1 - K.ramp(t, 380, 398)), 300, 400)); if (t === 140) { Sounds.breath(); w.setText('The dark behind the door wakes up...'); } if (t === 270) { w.setText('"ZERO. Hello, Rattlegrim."'); speak(COUNT, 'Zero... I have found you now, Rattlegrim.'); dread(); } if (t === 400) Sounds.slam(); });
    };
    const home = () => {
        B.night = 0.12; appearIn(scene, 'office', 4.5, 4.5, 1200); Object.assign(suzy, { room: 'office', gx: ROOMS.office.x0 + 6.5, gy: 4.5, path: [] }); Object.assign(pup, { room: 'office', gx: ROOMS.office.x0 + 5.5, gy: 5.5, path: [], follow: true }); suzy.dance = true; Sounds.cheer(); Sounds.woof(1.2);
        talk([[suzy, 'My cup! My jacket! And my chair! It is so good to be back.'], [player, 'I will never forget you again. I promise.'], [suzy, 'Let us take a new photo. All three of us. Smile!']], () => { if (soft) { bonusEnd(scene, 'FOUND YOU, SUZY!', `Two cups, two chairs, one good dog. ☕☕🐶\nAnd nobody ever wakes up ${NINE_NAME} again. 🤫`); return; } last(); });
    };
    // 😱 / 💀: count the eyes in the new photo
    const last = () => {
        hush(1); const g = back(); g.fillStyle(0xe8dcc0, 1).fillRect(150, 30, 500, 350).fillStyle(0x2a2c38, 1).fillRect(168, 46, 464, 290).fillStyle(0x1b1a22, 1).fillRect(168, 286, 464, 50); const bk = art(ART.zero(scene), 400, 191, 0.8).setDisplaySize(464, 290).setAlpha(0); K.who(290, 332, 'partnerTex', 4.6, 1486).setTint(0xb8b0a8); K.who(430, 332, 'playerTex', 4.6, 1486).setTint(0xb8b0a8); K.who(552, 334, 'dogGolden', 2.6, 1486).setOrigin(0.5, 0.9).setFrame(5).setTint(0xb8b0a8); const e = top(1484), w = words(425, '26px'), lid = K.add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 1), 1486).setDepth(1488).setAlpha(0), v = K.text(400, 300, '', '30px', CREAM).setDepth(1489);
        const AT = [[200, 80], [250, 120], [350, 70], [372, 130], [494, 84], [520, 150], [596, 70], [604, 140], [440, 64]];
        K.wait(ultra() ? 1090 : 900, () => { hush(0); bonusEnd(scene, 'ZERO', `You can open your eyes now. 🙈\nBut ${NINE_NAME} never closes them. 👁️`); }, t => {
            e.clear(); if (t === 30) w.setText('Three friends. That makes six eyes.'); if (t === 200) { w.setText('Count them again.'); Sounds.breath(); } bk.setAlpha(K.ramp(t, 220, 420) * 0.9); AT.forEach(([x, y], i) => eye(e, x, y, 8 + (i * 5) % 7, K.ramp(t, 260 + i * 28, 276 + i * 28) * ((t + i * 61) % 260 < 9 ? 0.1 : 1), 400, 600)); if (t >= 260 && t < 512 && (t - 260) % 28 === 0) Sounds.heartbeat(0.3);
            if (t === 530) { dread(); w.setText('Nine more.'); } if (t === 650) w.setText('Quick! Close your eyes!'); lid.setAlpha(K.ramp(t, 720, 750)); if (t === 770) v.setText('Is it gone?'); if (t === 860) { v.setText('"Seven."'); speak(COUNT, 'Seven. Here is number seven again.'); }
            if (ultra() && t > 950) { v.setText(''); lid.setDepth(1488); if (!B.fin) { B.fin = top(1490); dread(); } B.fin.clear(); nineEyes(B.fin, t, 950, 9, 2.3); }
        });
    };

    B.label = () => null; B.use = () => {}; B.shut = () => 'Not now!';
    B.start = { work, photo, doors, dark, lost, zero, follow, atDoor, seven, home, last };       // for the tests
    B.draw = () => {
        pup.sprite.setFrame(pup.path.length ? 2 + Math.floor(B.t / 7) % 3 : 5); boss.sprite.setVisible(false);
        if (B.scr && fright && fright.kind === 'bonusChoice') B.scr(B.t - B.scrT);
        const on = it.here && player.room === 'nine'; it.sprite.setVisible(on); if (!on) return; placeSprite(it); it.sprite.x += it.moving ? Math.sin(B.t / 5) * 1.5 : 0;
        const z = it.sprite.scaleX, open = 9 - B.left; NINE_EYES.forEach(([x, y, r], i) => { if (i < open) eye(bonusG, it.sprite.x + (x - 100) * z, it.sprite.y - (288 - y) * z, Math.max(2.2, r * z * 1.15), (B.t + i * 47) % 230 < 8 ? 0.1 : 1, player.sprite.x, player.sprite.y - 30); });
    };
    B.run = () => { if (B.step === 3) chase(); };
    work();
}
