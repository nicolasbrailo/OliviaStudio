// ===========================
// BONUS CHAPTER 47: THE TABLE WITH FIVE CHAIRS (the boss fight)
// ===========================
// Owner: "do all of them even the extra 3": boss fight, "all the bad ones come back together: Rattlegrim,
// Hollowmaw, Nurse Hush and Mortimer". Each of them has taken a friend. You beat each one with what you know
// from their own chapter, and get the friend back:
//  1 Rattlegrim (bonus 13, 29, 30): say SEVEN right after her eight      -> Kate
//  2 Nurse Hush (bonus 41): make noise, not where her finger is          -> Pluto
//  3 Hollowmaw (bonus 39): butterflies, into the open mouth              -> Cody
//  4 Mortimer (bonus 38): stop his clock on twelve, never thirteen       -> Max
//  5 all four at once: the right friend against the right one (FOES)
// **They all stay bad** (owner, about Rattlegrim: "always bad"): they are locked up, not nice.
// 😱 / 💀: at their table stood FIVE chairs. The card on the fifth one says YOU. Slow fades only.

BONUS.push('The Table With Five Chairs');
BRIDGES.push('There is a letter on the mat. Four people have signed it, in four horrible handwritings. "Dinner is at midnight. We have your friends."');

Object.assign(ART, {
    // A long table in the dark, with candles and chairs
    evilTable: s => paintArt(s, 'artEvilTable', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#0c070c'], [0.6, '#1e1118'], [0.61, '#080508'], [1, '#150c10']]); for (let i = 0; i < 5; i++) { const x = 90 + i * 100; artBox(c, x - 25, 78, 50, 134, '#0a0608'); artPoly(c, [[x - 25, 80], [x, 44], [x + 25, 80]], '#0a0608'); artBox(c, x - 17, 90, 34, 100, '#1c0f14'); } artPoly(c, [[36, 196], [544, 196], [580, 290], [0, 290]], '#3a1a20'); artBox(c, 0, 286, 580, 44, '#241014'); for (const x of [140, 290, 440]) { artBox(c, x - 4, 164, 8, 44, '#d8ccb0'); artGlow(c, x, 156, 76, '255,180,90', 0.5); artOval(c, x, 156, 4, 9, '#ffe9b0'); } artOld(c, w, h, 24); })
});

function bonusBosses(scene) {
    const { B, K, soft, FR, dread, next, hush, back, top, words, btn, tap, oops, chat: chatPlain, tell, rnd, one, shuffle, hard, hearts, ease, tale, again } = chapterKit(scene, 'rattle');
    const RATTLE = { name: 'Rattlegrim', voice: { v: 'kathleen', rate: 0.7 } }, HUSH = { name: NURSE_NAME, voice: { v: 'southern_english_female', rate: 0.8 } }, MAW = { name: HOUSE_NAME, voice: { v: 'norman', rate: 0.72 } }, CLOCK = { name: HOUR_NAME, voice: { v: 'norman', rate: 0.9 } }, KATE = { name: DOLL_NAME, voice: KATE_VOICE }, MAX = { name: BOY_NAME, voice: BOY_VOICE };
    const chat = (lines, then) => { if (!bossRush) { chatPlain(lines, then); return; } endFright(); K.wipe(); hush(0); bossNext(scene, then); };       // bosses.js: only the fights
    // [who, face, colour on 🙂, the button that helps]
    const FOES = [[RATTLE, 'rattle', 0xffb0b0, '7️⃣ SEVEN!'], [HUSH, 'hush', 0xffffff, '🐶 WOOF!'], [MAW, 'house', 0xd8b080, '🦋 Butterfly'], [CLOCK, 'hour', 0xb0ffd0, '🕛 Twelve!']];
    const masked = o => { const m = scene.make.graphics().setScrollFactor(0); m.fillStyle(0xffffff, 1).fillRect(...FR); bonusBits.push(m); return o.setMask(m.createGeometryMask()); }, foe = (i, x, y, s, d = 1484) => { const o = masked(K.add(scene.add.image(x, y, i || soft ? monsterPic(scene, FOES[i][1]) : maskHead(scene, { f: 'rattle' }, 0)), d)).setScale(s); if (soft) o.setTint(FOES[i][2]); return o; };
    const bar = (g, k, col = 0x6ad08a) => g.fillStyle(0x0a080a, 0.9).fillRect(220, 48, 360, 16).fillStyle(col, 1).fillRect(222, 50, 356 * Phaser.Math.Clamp(k, 0, 1), 12);
    Object.assign(B, { no: 1, night: 0.45, quiet: true, friends: 0 }); partner.here = false; B.hud = () => `🪑 ${B.no}/5   ${'👧🐶👦🧒'.match(/./gu).slice(0, B.friends).join('')}`;

    // ---- The letter ----
    const start = () => { appearIn(scene, 'flat', 4.5, 4.5, 1200); talk([[player, 'Cody? Pluto? Is nobody at home?'], [null, '(On the table is the letter. "Dinner is at midnight. We have your friends. Come alone.")'], [player, 'It is signed by Rattlegrim, Nurse Hush, Hollowmaw and Mortimer.'], [player, 'All the bad ones, together. But I have met them before. I know what they are afraid of!']], table); };
    const table = () => { back(ART.evilTable(scene)); const w = words(), F = [0, 1, 2, 3].map(i => foe(i, 200 + i * 100, 150, 0.2).setAlpha(0)), L = { 20: 'Midnight. A long table, and four candles... no, three.', 220: 'They are already here.', 480: soft ? '"Good evening, Suzy. Sit down, please."' : '"Good evening, Suzy. You are the main course."' }; K.wait(700, () => chat([[RATTLE, 'I have taken the doll. She was mine first.'], [HUSH, 'I have taken the dog. He was much too loud.'], [MAW, 'I have taken Cody. He is in my second stomach.'], [CLOCK, 'And I have taken the boy. He has all the time in the world now.'], [player, 'Then I will take them back. One after the other!']], rattle), t => { if (L[t] !== undefined) w.setText(L[t]); F.forEach((o, i) => { o.setAlpha(ease(t, 220 + i * 50, 290 + i * 50)); o.y = 150 + Math.sin(t / 30 + i) * 3; }); if (t === 240) dread(); }); };

    // ---- 1. Rattlegrim counts ----
    const rattle = () => {
        next(1); back(ART.evilTable(scene)); const f = foe(0, 400, 180, 0.42), g = top(1486), big = K.text(400, 326, '', '46px', '#ffd76a'), w = words(), NEED = hard(5, 6, 7), WIN = hard(80, 52, 42); let n = 0, miss = 0, said = 0, u = 0, gap = 70, hit = 0, seq = []; const deal = () => { seq = one([[10, 9, 8], [10, 9, 8], [10, 9, 9, 8], [10, 10, 9, 8], [9, 10, 9, 8], [10, 9, 6, 8]]).slice(); if (n < 2) seq = [10, 9, 8]; said = 0; u = 0; gap = rnd(46, 90); }, NAME = { 10: 'TEN', 9: 'NINE', 8: 'EIGHT', 6: 'SIX' }, show = s => w.setText(`${s ? s + '\n' : ''}7️⃣ ${n}/${NEED}    ${hearts(miss)}`); deal(); w.setText(tell('She always stops at the same number.', 'Say SEVEN right after she says EIGHT. Not before!'));
        B.say1 = () => said === 8 && !hit; B.seven = () => { if (hit) return; if (said === 8) { n++; hit = 1; Sounds.keyFound(); big.setText('SEVEN!'); show('She holds her ears.'); } else { miss++; hit = -1; Sounds.boo(); show('Too early!'); } }; btn('7️⃣ SEVEN!', 400, 500, () => B.seven(), 320);
        beginFright('bonusRattle', t => {
            u++; g.clear(); bar(g, n / NEED); const near = said === 8 && !hit ? ease(u, 0, WIN) : 0; f.setScale(0.4 + near * 0.35 - (hit > 0 ? 0.1 : 0) + (hit < 0 ? 0.3 : 0)).setPosition(400 + (hit > 0 ? Math.sin(t) * 4 : 0), 180 + Math.sin(t / 26) * 4);
            if (hit) { hit += Math.sign(hit); if (Math.abs(hit) > 46) { hit = 0; big.setText(''); if (miss > 2) { oops('"Eight," she says. And then nothing.', rattle); return; } if (n >= NEED) { B.friends = 1; chat([[RATTLE, 'Please stop saying that number! I cannot listen to it!'], [null, '(She lets go of the doll and falls backwards into her own chest. CLICK. It is locked.)'], [KATE, 'Suzy! I knew that you would find me!'], [player, 'Stay behind me, Kate. That was only number one.']], noise); return; } deal(); } return; }
            if (said === 8) { if (u > WIN) { miss++; hit = -1; said = 0; Sounds.boo(); show('Say it faster!'); } } else if (u > gap) { u = 0; gap = rnd(34, 86); said = seq.shift(); big.setText(NAME[said]); Sounds.tone(160 + said * 12, 0.35, 'triangle', 0.25); if (Sounds.ready('rat', 100)) Sounds.noise(0.25, 0.15, 'highpass', 3000); }
        });
    };

    // ---- 2. Nurse Hush wants it quiet ----
    // Owner: "i keep on pressing the instremints and the bar keeps on going down": it only goes down when you
    // have been quiet for more than a second (idle), never while you keep tapping
    const noise = () => {
        next(2); back(ART.oldHall(scene)); const f = foe(1, 400, 150, 0.3), g = top(1486), w = words(), X = [190, 330, 470, 610], IC = ['🥁', '🎺', '🔔', '🎹'], P = IC.map((s, i) => K.add(scene.add.text(X[i], 300, s, { fontSize: '58px', padding: { x: 6, y: 8 } }).setOrigin(0.5), 1487)), NOTE = [130, 392, 880, 523], rest = [0, 0, 0, 0]; let finger = 1, to = 1, u = 0, stay = 130, power = 0, miss = 0, bad = 0, idle = 0; w.setText(tell('"Shhhhh."', 'Make NOISE! But never where her finger is!')); B.state2 = () => [finger, to, rest, power]; B.hit2 = i => { if (bad) return; if (rest[i]) { idle = 0; return; } if (i === finger) { miss++; bad = 1; Sounds.breath(); w.setText(`Her finger is on it! ${hearts(miss)}`); return; } rest[i] = 46; idle = 0; power += 1 / hard(16, 21, 24); Sounds.tone(NOTE[i], 0.5, i === 1 ? 'sawtooth' : 'triangle', 0.22); P[i].setScale(1.35); }; IC.forEach((s, i) => tap(X[i], 290, 136, 150, () => B.hit2(i)));
        beginFright('bonusNoise', t => {
            u++; if (bad && ++bad > 40) { bad = 0; if (miss > 2) { oops('Now it is quiet. So very, very quiet.', noise); return; } } if (u > stay - hard(34, 24, 18) && to === finger) { do to = rnd(0, 3); while (to === finger); } if (u > stay) { finger = to; u = 0; stay = rnd(...hard([110, 170], [72, 130], [54, 104])); if (Sounds.ready('tapf', 200)) Sounds.pop(); } if (!bad && ++idle > hard(110, 80, 70)) power = Math.max(0, power - hard(0.0009, 0.0015, 0.0018)); g.clear(); bar(g, power, 0xffb04a); f.setY(150 + Math.sin(t / 24) * 3).setAngle(power * Math.sin(t * 0.9) * 6);
            const shake = to !== finger ? Math.sin(t) * 5 : 0, x = X[finger] + shake; g.fillStyle(0xd8dce4, 1).fillRoundedRect(x - 13, 150, 26, 142, 13).fillStyle(0xb0a8a0, 1).fillRoundedRect(x - 9, 272, 18, 22, 8); P.forEach((o, i) => { if (rest[i]) rest[i]--; o.setScale(o.scale + (1 - o.scale) * 0.12).setAlpha(rest[i] ? 0.45 : 1); if (rest[i] > 26) g.lineStyle(4, 0xffd76a, (rest[i] - 26) / 20).strokeCircle(X[i], 300, 90 - rest[i]); });
            if (power >= 1) { B.friends = 2; chat([[HUSH, 'Too loud! Too LOUD! My poor, poor ears!'], [null, '(She runs into the last room of the corridor, and shuts the door. It has no handle inside.)'], [KATE, 'Pluto is here! He has a plaster on his nose. I will pull it off.'], [player, 'Good boy! Bark as loud as you like now. Two more!']], () => { Sounds.woof(); moths(); }); }
        });
    };

    // ---- 3. Hollowmaw and the butterflies ----
    // Owner: "the 3 one is to hard": he had moved away before the butterfly arrived. Now what counts is the moment
    // you tap: near his mouth = the butterfly follows it, open then = it goes in, even if he shuts it on the way
    const moths = () => {
        next(3); back(ART.nightWay(scene)); const f = foe(2, 400, 190, 0.42), g = top(1486), w = words(), NEED = hard(5, 6, 8), T = 60 * hard(120, 75, 60), F = []; let n = 0, miss = 0, open = 0, u = 0, state = 0, hold = 70, x = 400, y = 190, ph = 0, shut = 0; w.setText(tell('He is afraid of the same thing as Cody.', 'Tap his mouth when it is OPEN, and throw a butterfly in!')); B.mouth3 = () => [x, y + 62, open]; B.throw3 = (a, b) => { if (F.length) return; F.push({ x: 400, y: 380, a, b, t: 0, near: Math.hypot(a - x, b - y - 62) < 88, ok: open > 0.35 }); Sounds.pop(); }; tap(400, 205, 580, 330, p => B.throw3(p.x, p.y));
        beginFright('bonusMoths', t => {
            u++; ph += hard(0.009, 0.013, 0.018); x = 400 + Math.sin(ph) * 180; y = 170 + Math.sin(ph * 1.7) * 44; if (u > hold) { u = 0; state = state ? 0 : 1; hold = state ? hard(150, 115, 90) : rnd(...hard([30, 60], [36, 70], [40, 80])); if (state && !soft) Sounds.breath(); } open += ((state ? 1 : 0) - open) * 0.14; if (shut) shut--; f.setPosition(x, y).setScale(0.36, 0.36 + open * 0.05).setAngle(shut ? Math.sin(t) * 7 : 0); g.clear(); bar(g, n / NEED, 0x9ad8ff); g.fillStyle(0x000000, 1).fillEllipse(x, y + 62, 82, 6 + open * 60); if (open > 0.4) for (let i = 0; i < 6; i++) g.fillStyle(0xd8ccb0, 1).fillTriangle(x - 34 + i * 12, y + 62 - 26 * open, x - 24 + i * 12, y + 62 - 26 * open, x - 29 + i * 12, y + 62 - 12 * open);
            for (const m of F.slice()) { if (m.near) { m.a = x; m.b = y + 62; } const k = ++m.t / 20, X = m.x + (m.a - m.x) * k, Y = m.y + (m.b - m.y) * k - Math.sin(k * 3.14) * 34, q = Math.abs(Math.sin(m.t / 2)) * 12 + 4; g.fillStyle(0xffa0d0, 1).fillEllipse(X - q / 2, Y, q, 18).fillEllipse(X + q / 2, Y, q, 18).fillStyle(0x2a1a20, 1).fillRect(X - 1.5, Y - 8, 3, 16); if (m.t >= 20) { F.splice(0, 1); if (m.near) { if (m.ok) { n++; shut = 24; Sounds.coin(); w.setText(`🦋 ${n}/${NEED}    ${hearts(miss)}`); } else { miss++; Sounds.slam(); w.setText(`He shut his door on it! ${hearts(miss)}`); } } else w.setText('It flew past him.'); } }
            if (miss > 2 || t > T) { oops('He opens his door very wide. For you.', moths); return; } if (n >= NEED && !F.length) { B.friends = 3; chat([[MAW, 'It tickles! They are fluttering in my kitchen! Get them OUT!'], [null, '(He coughs. Cody flies out of the front door, and lands on the lawn.)'], [partner, 'Suzy! There were BUTTERFLIES in there! That was the worst part!'], [player, 'You are safe now. And his doors are nailed shut. One more, Cody!']], () => { partner.here = true; twelve(); }); }
        });
    };

    // ---- 4. Mortimer and his clock ----
    const twelve = () => {
        next(4); back(ART.nightRoom(scene)); const f = foe(3, 582, 160, 0.26), g = top(1486), w = words(), NEED = hard(5, 6, 7), Z = hard(0.36, 0.25, 0.2), CX = 330, CY = 208; const N = Array.from({ length: 13 }, (_, i) => K.text(CX + Math.sin(i / 13 * 6.283) * 118, CY - Math.cos(i / 13 * 6.283) * 118, i ? `${i === 12 ? 12 : i}` : '13', '19px', i === 12 ? '#9ae8b0' : i ? '#d8ccb0' : '#ff6a5a')); const AT = 12 / 13 * 6.283; let a = 1, n = 0, miss = 0, stop = 0, hit = 0; const V = () => hard(0.034, 0.045, 0.052) + n * 0.004; w.setText(tell('His clock has one number too many.', 'Stop the hand on the green TWELVE. Never let it get to THIRTEEN!')); B.off4 = () => stop ? 9 : Math.abs(a - AT); B.stop4 = () => { if (stop) return; stop = 1; if (Math.abs(a - AT) < Z) { n++; hit = 1; Sounds.keyFound(); w.setText(`🕛 ${n}/${NEED}    ${hearts(miss)}`); } else { miss++; hit = 0; Sounds.boo(); w.setText(`That is not twelve! ${hearts(miss)}`); } }; btn('✋ STOP', 400, 500, () => B.stop4(), 320);
        beginFright('bonusTwelve', t => {
            if (stop) { if (++stop > 38) { stop = 0; a = rnd(5, 30) / 10; if (miss > 2) { oops('BONG. Thirteen. This hour belongs to him.', twelve); return; } if (n >= NEED) { B.friends = 4; chat([[CLOCK, 'Twelve? Always only TWELVE? But then I have no hour left!'], [null, '(The clock opens like a cupboard. He falls in, and the hands lock the door.)'], [MAX, 'I waited for a hundred years! Or was it five minutes?'], [player, 'Everybody is here. Kate, Pluto, Cody, Max! Now let us go home.'], [null, '(All the candles go out. In the dark, somebody rattles. Somebody whispers. Somebody ticks.)'], [RATTLE, 'Did you think that ONE lock is enough?']], () => jumpAll()); return; } } } else { const was = a; a += V() * (1 + Math.sin(t / 50) * 0.35); if (Math.floor(a / 0.4833) !== Math.floor(was / 0.4833)) Sounds.tick ? Sounds.tick() : Sounds.click(); if (a > 6.32) { miss++; stop = 1; hit = 0; Sounds.dread(); w.setText(`BONG. Thirteen! ${hearts(miss)}`); } }
            g.clear(); g.fillStyle(0x1a120e, 0.86).fillCircle(CX, CY, 148).lineStyle(6, 0x8a6a3a, 1).strokeCircle(CX, CY, 148); g.fillStyle(0x4aa060, 0.55).slice(CX, CY, 98, AT - Z - 1.5708, AT + Z - 1.5708, false).fillPath(); g.fillStyle(0x7a1a1a, 0.5).slice(CX, CY, 98, 6.1 - 1.5708, 6.45 - 1.5708, false).fillPath(); g.lineStyle(7, stop ? (hit ? 0x9ae8b0 : 0xff6a5a) : 0xe8dcc0, 1).lineBetween(CX, CY, CX + Math.sin(a) * 96, CY - Math.cos(a) * 96).fillStyle(0xe8dcc0, 1).fillCircle(CX, CY, 9); N.forEach(o => o.setDepth(1487)); f.setY(160 + Math.sin(t / 20) * 5).setAngle(Math.sin(t / 30) * 4);
        });
    };

    // ---- 5. All of them ----
    const jumpAll = () => { endFright(); K.wipe(); if (bossRush) { finale5(); return; } jumpThen(scene, 'rattle', 60, () => talk([[player, 'Then we do it all together! Everybody helps!'], [KATE, 'I say SEVEN to her!'], [partner, 'And Pluto barks at the nurse. I... I will take the butterflies.'], [MAX, 'And I shout TWELVE!']], finale5)); };
    // Owner: "make the all thogether one 12x" (it was 18, and 22 on 💀)
    const finale5 = () => {
        next(5); back(ART.evilTable(scene)); const F = [0, 1, 2, 3].map(i => foe(i, 200 + i * 133, 130, 0.17)), g = top(1486), w = words(446, '19px'), NEED = 12; let n = 0, miss = 0, who = -1, u = -50, hit = 0, last = -1; const T = () => hard(230, 128, 104) - n * 2.4, show = s => w.setText(`${s ? s + '   ' : ''}⭐ ${n}/${NEED}   ${hearts(miss)}`); w.setText(tell('Who is coming? Who can help?', 'Which face gets BIG? Tap the friend who can stop it!')); B.who5 = () => u > 8 && !hit ? who : -1; B.help5 = i => { if (hit || who < 0 || u < 4) return; if (i === who) { hit = 1; n++; [() => Sounds.keyFound(), () => Sounds.woof(1), () => Sounds.coin(), () => Sounds.tone(660, 0.6, 'triangle', 0.3)][i](); show(); } else { hit = -1; miss++; Sounds.boo(); show(`That does not help against ${FOES[who][0].name}!`); } };
        [[1, 0], [0, 1], [2, 2], [3, 3]].forEach(([i, k]) => { const b = btn(FOES[i][3], k % 2 ? 570 : 230, k < 2 ? 494 : 560, () => B.help5(i), 320, 58, [0x6a2432, 0x4a6a8a, 0x7a4a8a, 0x2f6a5a][i]); b.label.setFontSize(20); });
        beginFright('bonusAllFour', t => {
            u++; if (who < 0 && u > 0) { do who = rnd(0, 3); while (who === last && Math.random() < 0.7); last = who; u = 0; if (!soft && Math.random() < 0.4) Sounds.breath(); } const k = who < 0 ? 0 : ease(u, 0, T()); F.forEach((o, i) => { const on = i === who, z = on ? 0.17 + k * k * 0.34 + (hit < 0 ? 0.25 : 0) - (hit > 0 ? 0.3 * ease(hit, 0, 16) * k : 0) : 0.16; o.setScale(o.scaleX + (z - o.scaleX) * 0.3).setDepth(on ? 1485 : 1484).setPosition(o.x + ((on ? 400 + (i - 1.5) * 40 : 200 + i * 133) - o.x) * 0.12, o.y + ((on ? 130 + k * 80 : 130 + Math.sin(t / 26 + i * 2) * 7) - o.y) * 0.14); }); g.clear(); bar(g, 1 - n / NEED, 0xd84a3a); if (k > 0.55 && !hit && t % 16 === 0) Sounds.heartbeat(0.45);
            if (hit) { hit += Math.sign(hit); if (Math.abs(hit) > 26) { hit = 0; who = -1; u = -rnd(...hard([20, 50], [6, 34], [2, 22])); if (miss > 2) { oops('Dinner is served.', finale5); return; } if (n >= NEED) { won(); return; } } } else if (who >= 0 && u >= T()) { miss++; hit = -1; Sounds.boo(); show('Too slow!'); }
        });
    };
    const won = () => {
        B.friends = 4; chat([[RATTLE, 'Seven... seven... they all say SEVEN!'], [CLOCK, 'It was HER idea! I wanted to eat at ten!'], [HUSH, 'Be QUIET, all of you!'], [MAW, 'I am so hungry. And you three are so close to me.'], [null, '(GULP. Hollowmaw has eaten the other three. Then his doors go CLICK, CLICK, CLICK.)'], [player, 'They are all in one house now, and it is locked from the outside.'], [partner, 'Seven locks! She will love that number.']], fin);
    };

    // ---- The end ----
    const fin = () => {
        B.night = 0.1; appearIn(scene, 'flat', 4.5, 4.5, 1400); partner.here = true; standNear(partner, 1); const T = (n, tex, v) => { const o = addCast(n, tex, v, 'flat', 5.5, 3.5); standNear(o, cast.length); return o; }; skinTex(scene, DOLL_NAME); const kate = T(DOLL_NAME, 'kin2', KATE_VOICE), max = T(BOY_NAME, 'boyTex', BOY_VOICE);
        const end = () => bonusEnd(scene, soft ? 'THE GOOD TABLE' : 'YOUR CHAIR IS READY', soft ? 'Five friends, five chairs, and a very big pizza. 🍕\nThe bad ones have to share one house now. Ha!' : 'They have a new table now.\nThe fifth chair is still empty. 🪑');
        talk([[kate, 'We did it! All of us, together!'], [max, 'Can we eat something now? I have not had dinner since 1926.'], [partner, 'Pizza for everybody! And no more butterflies, please.'], ...(soft ? [[player, 'You are the best friends in the whole world.']] : [[player, 'Wait a moment. There were four of them. Why did they have FIVE chairs?']])], () => { if (soft) end(); else after(end); });
    };
    const after = end => {
        back(ART.evilTable(scene)); const g = top(), dk = top(1486), w = words(404, '24px'), card = masked(K.text(510, 222, '', '20px', '#2a1410')).setStroke('#e8dcc0', 0), L = { 20: 'The table is still there. Nobody has cleared it.', 240: 'One chair for Rattlegrim. One for the nurse.', 440: 'One for the house, and one for the clock.', 650: 'And one more. It has a card on it.', 880: 'It does not say SUZY.', 1130: 'It says YOU.', 1330: 'They have kept your dinner warm.', 1500: '' };
        tale(L, 1590, () => { K.wipe(); jumpThen(scene, 'house', 40, () => { hush(0); end(); }); }, t => { if (t === 1130) { dread(); card.setText('YOU'); } if (t > 1130 && t % 28 === 0) Sounds.heartbeat(0.45); const o = ease(t, 640, 720), z = 1 + ease(t, 900, 1130) * 0.5; g.clear().fillStyle(0xffd76a, 0.13 * o).fillRect(474, 110, 74, 130); g.fillStyle(0xe8dcc0, o).fillRect(510 - 36 * z, 222 - 19 * z, 72 * z, 38 * z).lineStyle(2, 0x6a4a3a, o).strokeRect(510 - 36 * z, 222 - 19 * z, 72 * z, 38 * z); dk.clear().fillStyle(0x010101, ease(t, 1480, 1580)).fillRect(...FR); }, w);
    };

    B.label = () => null; B.use = () => {}; B.shut = () => 'Not now!'; B.start = { start, table, rattle, noise, moths, twelve, jumpAll, finale5, won, fin, after };       // for the tests
    B.run = again; if (bossRush) { appearIn(scene, 'flat', 4.5, 4.5, 300); bossClock(B); [rattle, noise, moths, twelve, finale5][Math.max(0, bossRush.i)](); } else start();
}
