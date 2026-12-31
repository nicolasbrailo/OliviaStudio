// ===========================
// BONUS CHAPTER 49: THE ANIMALS ARE RUNNING (8 ideas, one story)
// ===========================
// Owner: "make more ideas with animals in it", then "do all of them", "you decide the name for the bad one".
//  1 the cat with too many shadows (one of them does not do what Galaxy does)
//  2 the owl that knows your name (say "not here" for the others, NEVER answer to your own name)
//  3 the empty aquarium (press where a hand appears, leave the bubbles alone)
//  4 the rocking horse (stop it when it stands straight)   5 the crows bring presents (remember the order)
//  6 the fox at the bus stop (be polite; keep the mouse off its tail)
//  7 counting sheep (one of them is no sheep)   8 the zoo at midnight (which voice is wrong?)
// The secret: the animals are good. They run away from GNARL_NAME, who steals animal voices and puts them on, but
// always gets one little thing wrong. Only Pluto understands them, so he turns into a boy to tell you.
// 🙂: the voices fly home. 😱 / 💀: something purrs on your bed, and Galaxy sits on the chair. He stays bad.
// Nothing ever happens to the animals: they lose their voice and get it back. No fast flashing.

BONUS.push('The Animals Are Running');
BRIDGES.push('The rain has stopped. But now the animals come: a cat, an owl, a fox. All of them run the same way. Away from something.');

Object.assign(ART, {
    tanks: s => paintArt(s, 'artTanks', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#04070c'], [0.8, '#0a141c'], [0.81, '#0a0a0e'], [1, '#14161a']]); for (let i = 0; i < 6; i++) { const x = 16 + (i % 3) * 186, y = 22 + Math.floor(i / 3) * 142; artBox(c, x - 5, y - 5, 178, 128, '#1a2026'); const g = c.createLinearGradient(0, y, 0, y + 118); g.addColorStop(0, '#1e5a66'); g.addColorStop(1, '#0a2430'); c.fillStyle = g; c.fillRect(x, y, 168, 118); artBox(c, x, y + 104, 168, 14, '#4a4434'); for (let k = 0; k < 4; k++) artLine(c, [[x + 20 + k * 40, y + 106], [x + 14 + k * 40 + artR(-6, 6), y + 80], [x + 22 + k * 40, y + artR(50, 66)]], 4, 'rgba(30,90,60,.7)'); artLine(c, [[x + 10, y + 34], [x + 40, y + 6]], 5, 'rgba(255,255,255,.08)'); } artOld(c, w, h, 20); }),
    busStop: s => paintArt(s, 'artBusStop', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#060812'], [0.7, '#1a2030'], [0.71, '#101216'], [1, '#22242a']]); for (let i = 0; i < 40; i++) artOval(c, artR(0, 580), artR(0, 130), 1, 1, 'rgba(255,255,255,.5)'); artTree(c, 500, 240, 48, -1.5, 7, '#040508'); artTree(c, 40, 240, 40, -1.6, 6, '#040508'); artGlow(c, 150, 60, 190, '255,220,150', 0.4); artBox(c, 146, 60, 8, 220, '#0a0b0e'); artBox(c, 126, 46, 48, 40, '#c8a838'); c.fillStyle = '#1a1408'; c.font = 'bold 18px monospace'; c.fillText('BUS', 134, 72); artBox(c, 230, 226, 260, 10, '#3a2c20'); for (const x of [250, 460]) artBox(c, x, 234, 9, 44, '#2a2018'); artOld(c, w, h, 22); }),
    meadow: s => paintArt(s, 'artMeadow', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#0a0a20'], [0.6, '#2a2a56'], [1, '#1a1a36']]); for (let i = 0; i < 70; i++) artOval(c, artR(0, 580), artR(0, 190), artR(0.6, 1.8), artR(0.6, 1.8), 'rgba(255,250,220,.7)'); artGlow(c, 470, 60, 90, '255,250,210', 0.4); artOval(c, 470, 60, 30, 30, '#f4eccc'); artOval(c, 484, 52, 26, 26, '#1c1c40'); artOval(c, 160, 360, 380, 130, '#14281e'); artOval(c, 480, 370, 330, 120, '#1a3224'); artOld(c, w, h, 0); }),
    zooNight: s => paintArt(s, 'artZooNight', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#05070e'], [0.72, '#161e24'], [0.73, '#12100c'], [1, '#241e16']]); artGlow(c, 290, 40, 200, '180,200,255', 0.22); for (let i = 0; i < 3; i++) { const x = 20 + i * 186; artBox(c, x, 66, 168, 190, '#07080a'); artBox(c, x - 6, 56, 180, 14, '#3a3a36'); artBox(c, x - 6, 250, 180, 12, '#3a3a36'); artBox(c, x - 6, 56, 8, 206, '#3a3a36'); artBox(c, x + 166, 56, 8, 206, '#3a3a36'); } artOld(c, w, h, 30); })
});

function bonusAnimals(scene) {
    const { B, K, soft, FR, dread, next, hush, back, top, words, btn, tap, oops, chat, tell, jump, rnd, one, shuffle, hard, hearts, ease, tale, again } = chapterKit(scene, 'gnarl');
    const GNARL = { name: GNARL_NAME, voice: { v: 'reza_ibrahim', rate: 0.76 } }, OWL = { name: OWL_NAME, voice: { v: 'cori', rate: 0.85 } }, FOX = { name: FOX_NAME, voice: { v: 'alan', rate: 1.02 } }, MAN = { name: DOG_NAME, voice: PLUTO_MAN.voice }, CAT = { name: CAT_NAME, voice: { v: 'jenny_dioco', rate: 1.12 } };
    Object.assign(B, { no: 1, night: 0.35, quiet: true }); partner.here = true; B.hud = () => `🐾 ${B.no}/8`; const pet = (kind, x, y, z, f = 0, d = 1484) => K.who(x, y, animalTex(scene, kind), z, d).setOrigin(0.5, 0.95).setFrame(f);
    const start = () => { appearIn(scene, 'flat', 4.5, 4.5, 1200); talk([[partner, 'Suzy, look out of the window! All the animals of the town are running.'], [player, 'Cats, foxes, and even the ducks. And all of them run the same way!'], [null, `(Only ${CAT_NAME} stays. She sits in the kitchen and stares at the wall.)`], [partner, `${CAT_NAME}? You have one tail. So why do I see so many shadows?`]], () => shadows(0)); };

    // ---- 1. The cat with too many shadows ----
    const shadows = r => {
        next(1); if (!r) B.miss1 = 0; back(ART.nightRoom(scene)); const g = top(1483.5), w = words(), N = hard([3, 4, 4], [4, 5, 6], [5, 6, 7])[r], X = i => 400 + (i - (N - 1) / 2) * (N > 5 ? 82 : 104), bad = rnd(0, N - 1), kind = shuffle([0, 1, 2])[0], T = 60 * hard(40, 22, 17); let end = 0, pick = -1;
        const S = Array.from({ length: N }, (_, i) => pet('cat', X(i), 196, N > 5 ? 2.7 : 3.2, 5, 1484.2).setTintFill(0x07050a).setAlpha(0.85)), cat = pet('cat', 400, 356, 4, 5, 1486); w.setText(tell(`${r + 1}/3   One of them is lying.`, `${r + 1}/3   All shadows do what ${CAT_NAME} does. Only one does not. Tap it!`)); B.bad1 = () => end ? -1 : bad; B.tap1 = i => { if (!end) pick = i; }; S.forEach((_, i) => tap(X(i), 150, 78, 120, () => B.tap1(i)));
        beginFright('bonusShadows', t => {
            const step = Math.floor(t / 34), F = [5, 6, 0, 1, 5, 3, 6, 1], f = F[step % 8], flip = Math.floor(t / 150) % 2 === 1, slow = F[(step + 8 - 1) % 8]; cat.setFrame(f).setFlipX(flip);
            S.forEach((s, i) => { const lie = i === bad && t > 60; s.setFrame(lie && kind === 0 ? slow : f).setFlipX(lie && kind === 1 ? !flip : flip).setY(196 + (lie && kind === 2 ? Math.sin(t / 9) * 7 : 0)); if (end > 0 && i === bad) s.setAlpha(0.85 * Math.max(0, 1 - end / 50)).setScale(s.scaleX * 1.012); });
            g.clear().fillStyle(0xffe2a0, 0.22).fillEllipse(400, 146, 560, 210).fillStyle(0x0a080a, 0.9).fillRect(300, 50, 200, 10).fillStyle(0xffd76a, 1).fillRect(302, 52, 196 * Math.max(0, 1 - t / T), 6);
            if (pick >= 0) { if (pick === bad) { end = 1; Sounds.meow(); w.setText('It lets go of the wall.'); dread(); } else { B.miss1++; Sounds.boo(); w.setText(`That one is a good shadow. ${hearts(B.miss1)}`); } pick = -1; }
            if (B.miss1 > 2 || (t > T && !end)) { oops('The shadow has taken your shadow by the hand.', () => shadows(0)); return; }
            if (end && ++end > 80) { if (r < 2) { endFright(); shadows(r + 1); return; } chat([[player, `Something has hidden behind ${CAT_NAME}. It wanted to come in with her!`], [null, '(The wrong shadow runs up the wall and out of the window. It says MEOW. But a shadow has no mouth.)'], [partner, 'Did you hear that? That was not a cat. A cat does not breathe IN when it meows.'], [null, '(Then it gets dark. An owl sits on the lamp in the street.)']], owl); }
        });
    };

    // ---- 2. The owl that knows your name ----
    const owl = () => {
        next(2); back(ART.darkTown(scene)); const g = top(1483.5), o = pet('owl', 400, 246, 5.4, 0), say2 = K.text(400, 288, '', '34px'), w = words(), NEED = hard(9, 13, 16), OTHERS = [PARTNER_NAME, DOLL_NAME, BOY_NAME, 'Granny', 'Nora', 'Zack', 'Stella', 'Boss'], TRICK = ['Susan', 'Suki', 'Lucy', 'Sunny']; let n = 0, miss = 0, call = null, u = 0, gap = 60, hit = 0; const T = () => hard(150, 100, 80) - n * 2, show = s => w.setText(`${s ? s + '   ' : ''}🦉 ${n}/${NEED}   ${hearts(miss)}`);
        w.setText(tell('It calls somebody. Every night one name.', 'Other names: say NOT HERE! Your own name: be quiet!')); B.call2 = () => call && !hit && u > 6 ? call !== PLAYER_NAME : null; B.say2 = () => { if (!call || hit) return; if (call === PLAYER_NAME) { hit = -1; miss++; Sounds.boo(); show('"Thank you, Suzy. Now I know where you are."'); } else { hit = 1; n++; Sounds.coin(); show(); } }; btn('🙅 Not here!', 400, 500, () => B.say2(), 340, 80, 0x7a4a2a);
        beginFright('bonusOwl', t => {
            if (hit) { hit += Math.sign(hit); if (Math.abs(hit) > 34) { hit = 0; call = null; gap = rnd(...hard([40, 80], [24, 70], [16, 60])); say2.setText(''); } }
            else if (call) { if (++u > T()) { if (call === PLAYER_NAME) { hit = 1; n++; Sounds.pop(); show('Shhh.'); } else { hit = -1; miss++; Sounds.breath(); show('Nobody said a word. It comes nearer.'); } } }
            else if (--gap <= 0) { const p = Math.random(); call = p < 0.3 && n > 0 ? PLAYER_NAME : p < 0.55 && n > 3 && !soft ? one(TRICK) : one(OTHERS); u = 0; Sounds.hoot(); say2.setText(`"${call}..."`); }
            o.setFrame(call ? 6 : t % 200 < 12 ? 1 : 0).setScale(5.4 + miss * 0.8).setY(246 + miss * 14); g.clear().fillStyle(0xffe8b0, 0.16).fillCircle(400, 170, 120).fillStyle(0x0a0b10, 1).fillRect(392, 246, 16, 124).fillRect(350, 240, 100, 12);
            if (miss > 2) { oops('"Suzy. Suzy. SUZY." Now it knows the way.', owl); return; }
            if (n >= NEED) chat([[OWL, 'Good. You did not answer. He was sitting under me the whole time, and listening.'], [player, 'Who was listening? And why do you know my name?'], [OWL, 'He knows it. He taught it to me. He collects voices, little one, and he is hungry.'], [OWL, 'He has already been to the fish. Go and look at what is left there.']], tanks);
        });
    };

    // ---- 3. The empty aquarium ----
    const tanks = () => {
        next(3); back(ART.tanks(scene)); const g = top(), w = words(), NEED = hard(9, 14, 18), X = i => 210 + (i % 3) * 186, Y = i => 121 + Math.floor(i / 3) * 142; let H = [], n = 0, miss = 0, spawn = 40; const show = s => w.setText(`${s ? s + '   ' : ''}🖐️ ${n}/${NEED}   ${hearts(miss)}`), LIFE = () => hard(160, 104, 82) - n;
        w.setText(tell('The tanks are empty. So who is knocking?', 'A HAND on the glass: press against it, quickly! Bubbles: do not touch!')); B.hands3 = () => H.filter(h => h.hand && !h.up && h.t > 8).map(h => h.i); B.press3 = i => { const h = H.find(q => q.i === i && !q.up); if (!h) return; h.up = 1; if (h.hand) { n++; Sounds.knock(1); show(); } else { miss++; Sounds.boo(); show('The bubble opened its eyes.'); } }; for (let i = 0; i < 6; i++) tap(X(i), Y(i), 168, 118, () => B.press3(i));
        beginFright('bonusTanks', t => {
            if (--spawn <= 0) { spawn = rnd(...hard([50, 80], [30, 56], [22, 44])); const free = [0, 1, 2, 3, 4, 5].filter(i => !H.some(h => h.i === i)); if (free.length) { const hand = Math.random() > 0.3; H.push({ i: one(free), t: 0, hand, up: 0, x: rnd(-40, 40) }); if (hand && Sounds.ready('tank', 300)) Sounds.knock(1); } }
            g.clear(); for (const h of H) { h.t++; if (h.up) h.up++; const x = X(h.i) + h.x, y = Y(h.i) + 4, a = h.up ? Math.max(0, 1 - h.up / 16) : Math.min(1, h.t / 14), k = h.t / LIFE();
                if (h.hand) { g.fillStyle(0xd8f0f4, 0.75 * a).fillEllipse(x, y + 8, 27, 30); for (let q = 0; q < 5; q++) { const b = -2.5 + q * 0.47 + (q === 4 ? 0.35 : 0); g.lineStyle(7, 0xd8f0f4, 0.75 * a).lineBetween(x, y + 6, x + Math.cos(b) * (q === 4 ? 25 : 31), y + 6 + Math.sin(b) * (q === 4 ? 25 : 31)); } if (k > 0.5 && !h.up) for (let q = 0; q < 6; q++) g.lineStyle(2, 0xffffff, k * 0.8).lineBetween(x, y, x + Math.cos(q * 1.1 + h.i) * 74 * k, y + Math.sin(q * 1.1 + h.i) * 52 * k); }
                else for (let q = 0; q < 4; q++) g.lineStyle(2, 0xb8f0ff, 0.8 * a).strokeCircle(x + Math.sin(h.t / 11 + q) * 9, y + 34 - (h.t * 0.6 + q * 20) % 76, 7 + q * 2);
                if (!h.up && h.t > LIFE()) { h.up = 20; if (h.hand) { miss++; Sounds.crash(); show('Crack! The water runs out. Cold.'); } } } H = H.filter(h => h.up < 18);
            if (miss > 2) { oops('The glass breaks. You stand on the wrong side of it.', tanks); return; }
            if (n >= NEED) chat([[player, 'The knocking did not come from the water. The hands were on MY side of the glass!'], [null, '(A small fish looks at you. It opens its mouth. It says: "Help". With the voice of a duck.)'], [partner, 'He mixes up the voices. He has taken so many that he does not know whose they are.'], [null, '(At home something creaks. Up and down, up and down. In the attic.)']], () => horse(0));
        });
    };

    // ---- 4. The rocking horse ----
    const horse = r => {
        next(4); if (!r) B.miss4 = 0; back(ART.nightRoom(scene)); const g = top(), w = words(), WHO = [[PARTNER_NAME, 'It looks at Cody.'], [DOG_NAME, 'It looks at Pluto.'], [CAT_NAME, 'It looks at Galaxy.'], [OWL_NAME, 'It looks out of the window.'], ['YOU', soft ? 'It looks at you. It winks!' : 'It looks at you. And you were not sitting there before.']], SPEED = hard(0.025, 0.032, 0.038) + r * hard(0.002, 0.003, 0.004), WIN = hard(0.18, 0.15, 0.12) /* owner: "make the rocking horse easier" */; let ph = rnd(0, 60) / 10, stop = 0, ok = 0, a = 0;
        w.setText(tell(`${r + 1}/5   Nobody sits on it. Stop it.`, `${r + 1}/5   Stop it when it stands STRAIGHT! ${hearts(B.miss4)}`)); B.angle4 = () => stop ? 9 : Math.sin(ph) * 0.5; B.win4 = WIN; B.stop4 = () => { if (stop) return; stop = 1; ok = Math.abs(a) < WIN; if (ok) { Sounds.keyFound(); w.setText(WHO[r][1]); } else { B.miss4++; Sounds.creak(0.3); w.setText(`It goes on. Faster. ${hearts(B.miss4)}`); } }; btn('✋ Stop!', 400, 500, () => B.stop4(), 300, 80, 0x7a4a2a);
        beginFright('bonusHorse', t => {
            if (!stop) { ph += SPEED; a = Math.sin(ph) * 0.5; if (Math.abs(Math.cos(ph)) < 0.06) { if (Sounds.ready('rock', 300)) Sounds.creak(0.2); } } else stop++;
            const X = 400, Y = 330, q = Math.cos(a), s = Math.sin(a), P = (x, y) => ({ x: X + x * q - y * s, y: Y + x * s + y * q }), L = (x1, y1, x2, y2, wd, c) => { const m = P(x1, y1), n = P(x2, y2); g.lineStyle(wd, c, 1).lineBetween(m.x, m.y, n.x, n.y); }, O = (x, y, wd, h, c) => { const m = P(x, y); g.fillStyle(c, 1).fillEllipse(m.x, m.y, wd, h); };
            g.clear().fillStyle(0x000000, 0.4).fillEllipse(400, 344, 260, 24); for (let i = 0; i < 12; i++) { const u = (i / 12 - 0.5) * 2.3, v = ((i + 1) / 12 - 0.5) * 2.3; L(Math.sin(u) * 120, Math.cos(u) * 42 - 46, Math.sin(v) * 120, Math.cos(v) * 42 - 46, 12, 0x6a2c24); }
            for (const x of [-52, -34, 40, 58]) L(x * 0.75, -90, x, -20, 13, 0xb8aa98); O(0, -104, 150, 62, 0xd8ccb8); O(-6, -128, 66, 22, 0x8a2a34); L(52, -116, 84, -176, 32, 0xd8ccb8); O(100, -186, 66, 34, 0xd8ccb8); O(124, -180, 26, 24, 0xb8aa98); for (let i = 0; i < 6; i++) L(48 + i * 7, -120 - i * 13, 30 + i * 7, -122 - i * 12, 9, 0x2a1a1c); L(-72, -112, -104, -76, 13, 0x2a1a1c); L(84, -200, 80, -218, 9, 0xb8aa98);
            const e = P(98, -192); g.fillStyle(0xffffff, 1).fillCircle(e.x, e.y, 7).fillStyle(0x0a0608, 1).fillCircle(e.x + (stop && ok ? Math.sin(r) * 3 : 0), e.y, r > 3 && stop && !soft ? 6 : 3.4); g.fillStyle(0x0a080a, 0.9).fillRect(280, 48, 240, 14).fillStyle(0x5ac88a, 1).fillRect(400 - 236 * WIN, 50, 472 * WIN, 10).fillStyle(0xffffff, 1).fillRect(397 + a * 236, 45, 6, 20);
            if (B.miss4 > 2 && !ok && stop > 40) { oops('You sit on it. You do not remember how.', () => { B.miss4 = 0; horse(r); }); return; }
            if (stop > (ok ? 80 : 46)) { if (!ok) { stop = 0; return; } if (r < 4) { endFright(); horse(r + 1); return; } chat([[player, 'It stopped five times. It looked at everybody whose voice he wants to have next.'], [partner, 'At me, too? But I am not an animal! Well, only in the morning.'], [null, '(Something taps on the window. A crow. It has got something in its beak.)']], () => jump(() => crows(0))); }
        });
    };

    // ---- 5. The crows bring presents (👀 Again shows them once more, as often as you want) ----
    const GIFTS = ['🔘', '🗝️', '💍', '🦷', '🧦', '🔔', '🥄', '🖼️'];
    const crows = r => {
        next(5); B.miss5 = 0; back(ART.nightRoom(scene)); const g = top(1483.5), w = words(), LEN = hard([2, 3, 3], [3, 3, 4], [3, 4, 5])[r], L = r === 2 ? [...shuffle(GIFTS.slice(0, 7)).slice(0, LEN - 1), '🖼️'] : shuffle(GIFTS.slice(0, 7)).slice(0, LEN), ALL = shuffle([...L, ...shuffle(GIFTS.filter(e => !L.includes(e))).slice(0, 2)]), SEE = hard(90, 76, 64), it = K.text(400, 214, '', '70px'); let at = 0, open = 0, end = 0, t0 = 70, again5 = 0;
        w.setText(tell(`${r + 1}/3   They bring something. And again.`, `${r + 1}/3   Remember what they bring, and in which order!`)); const B5 = ALL.map((e, i) => btn(e, 400 + (i - (ALL.length - 1) / 2) * 92, 500, () => B.tap5(e), 80, 80, 0x3a3a56)); B5.forEach(b => b.setAlpha(0.3)); B.more5 = () => { if (open && !end) again5 = 1; }; const more = btn('👀 Again', 676, 200, () => B.more5(), 150, 60, 0x3a5a4a).setAlpha(0.3); B.next5 = () => open && !end ? L[at] : null;
        B.tap5 = e => { if (!open || end) return; if (e === L[at]) { at++; Sounds.pop(); w.setText(L.slice(0, at).join(' ')); if (at === LEN) { end = 1; Sounds.keyFound(); } } else { B.miss5++; Sounds.caw(); w.setText(`The crow shakes its head. ${hearts(B.miss5)}`); } };
        beginFright('bonusCrows', t => {
            if (again5) { again5 = open = at = 0; t0 = t + 20; w.setText('Look again!'); B5.forEach(b => b.setAlpha(0.3)); more.setAlpha(0.3); }
            const u = t - t0, i = Math.floor(u / SEE), v = u % SEE, on = u >= 0 && i < LEN; if (on && v === 0) Sounds.caw(); it.setText(on && v < SEE - 9 ? L[i] : '').setY(214); if (i >= LEN && !open && u > 0) { open = 1; w.setText('What did they bring? The first one first!'); B5.forEach(b => b.setAlpha(1)); more.setAlpha(1); }
            g.clear().fillStyle(0x0a0e1a, 1).fillRect(250, 62, 300, 220).fillStyle(0x3a4a7a, 0.35).fillCircle(470, 120, 40).fillStyle(0x3a2a20, 1).fillRect(236, 278, 328, 18).fillRect(238, 54, 12, 230).fillRect(550, 54, 12, 230).fillRect(238, 50, 324, 12);
            for (let k = 0; k < (on ? 1 : 3); k++) { const x = on ? 400 + (v < 9 ? (9 - v) * 26 : 0) : 310 + k * 90, y = (on ? 160 : 258) - Math.abs(Math.sin(t / 12 + k)) * 5; g.fillStyle(0x06060a, 1).fillEllipse(x, y, 62, 30).fillCircle(x - 28, y - 12, 13).fillTriangle(x - 38, y - 15, x - 58, y - 8, x - 38, y - 7).fillTriangle(x + 22, y - 6, x + 56, y + 8, x + 20, y + 8); if (on) { const f = Math.sin(t / 4) * 24; g.fillTriangle(x - 8, y, x + 16, y, x + 14, y - 42 - f); } g.fillStyle(0xffffff, 1).fillCircle(x - 32, y - 14, 2.6); }
            if (B.miss5 > 2) { oops('They take everything back. And your left shoe.', () => crows(r)); return; }
            if (end && ++end > 70) { if (r < 2) { endFright(); crows(r + 1); return; } chat([[player, 'The last one is a photo. That is me! I am asleep in my bed!'], [partner, 'And who took the photo? Look, there is a hand on your blanket. It has fur, and feathers.'], [player, 'The crows are not mean. They steal the things back from him, and they bring them to me.'], [null, '(On the back of the photo it says: LAST BUS, MIDNIGHT. BE POLITE.)']], () => fox(0)); }
        });
    };

    // ---- 6. The fox at the bus stop ----
    const TALKS = [['Good evening. Is this seat free?', 'Of course, please sit down!', ['Foxes take the train!', 'You are a fox!']], ['Do you like my coat? It is new.', 'It suits you very well, sir.', ['Is that a real fox?', 'It has a hole at the back.']], ['It is cold tonight, is it not?', 'Very cold. Would you like my scarf?', ['You have got fur already!', 'I do not talk to foxes.']], ['What are you looking at, young lady?', 'At the stars. They are lovely.', ['At your tail!', 'At nothing with a tail!']], ['Do people say things about foxes?', 'Only that they are very clever.', ['That they eat chickens.', 'My dog says a lot!']]];
    const fox = r => {
        next(6); if (!r) B.look6 = B.miss6 = 0; back(ART.busStop(scene)); const g = top(1485), f = pet('fox', 420, 288, 5.6, 5), w = words(396, '20px'), [ask, yes, no] = TALKS[r], O = shuffle([yes, ...no]), T = 60 * hard(26, 15, 12), P = scene.input.activePointer; let pick = '', end = 0; w.setText(`"${ask}"`); if (!r || B.lost[6]) K.text(470, 24, tell('Do not look at its tail.', 'Be POLITE! And keep the mouse away from the tail!'), '13px', '#9ad8ff'); speak(FOX, ask);
        B.yes6 = () => yes; B.say6 = s => { if (!end) pick = s; }; O.forEach((s, i) => btn(s, 400, 444 + i * 55, () => B.say6(s), 520, 48, 0x3a4a5a));
        beginFright('bonusFox', t => {
            const tx = 318 + Math.sin(t / 26) * hard(20, 44, 60), ty = 250 + Math.sin(t / 17) * hard(14, 34, 46); g.clear(); for (let i = 0; i < 9; i++) { const k = i / 8; g.fillStyle(i > 6 ? 0xf6ead8 : 0xd8662a, 1).fillCircle(372 + (tx - 372) * k, 268 + (ty - 268) * k + Math.sin(k * 3) * 14, 13 + Math.sin(k * 3) * 11); }
            g.fillStyle(0x3a4a3a, 1).fillRoundedRect(392, 186, 74, 96, 16).fillStyle(0x2a382a, 1).fillRect(427, 190, 4, 90).fillStyle(0xd8b04a, 1).fillCircle(436, 212, 3).fillCircle(436, 236, 3).fillCircle(436, 260, 3).fillStyle(0x1c2018, 1).fillEllipse(440, 122, 92, 14).fillRoundedRect(414, 90, 52, 32, 8); f.setFrame(t % 170 > 120 ? 6 : 5);
            const seen = P.y < 370 && Math.hypot(P.x - tx, P.y - ty) < 46; if (seen && !end) { B.look6 = Math.min(1, B.look6 + 1 / 70); if (Sounds.ready('tail', 800)) Sounds.heartbeat(0.4); } g.fillStyle(0x0a080a, 0.9).fillRect(300, 50, 200, 12).fillStyle(0xff8a5a, 1).fillRect(302, 52, 196 * B.look6, 8).fillStyle(0x9ad8ff, 0.9).fillRect(302, 64, 196 * Math.max(0, 1 - t / T), 3);
            if (t > T && !end) pick = '-'; if (pick && !end) { end = pick === yes ? 1 : -1; if (end > 0) { Sounds.coin(); w.setText(one(['"How very kind of you."', '"What a polite child."', '"Well, thank you."'])); } else { B.miss6++; Sounds.yip(); w.setText(`"I beg your pardon?" ${hearts(B.miss6)}`); } }
            if (B.look6 >= 1 || B.miss6 > 2) { oops('"You looked at my tail." The bus leaves without you.', () => fox(0)); return; }
            if (end) { end += Math.sign(end); if (Math.abs(end) > 76) { if (end < 0) { endFright(); fox(r); return; } if (r < 4) { endFright(); fox(r + 1); return; } chat([[FOX, 'You looked at my face, and not at my tail. So I will tell you something.'], [FOX, `His name is ${GNARL_NAME}. He has a hundred voices and not one of his own.`], [FOX, 'You cannot see that he is wrong. You can only HEAR it. One little thing is always wrong.'], [player, 'And where does he live, Mr Russet?'], [FOX, 'Where all the cages are open. You must fall asleep to get there. Good night, Suzy.']], () => sheep(0)); } }
        });
    };

    // ---- 7. Counting sheep ----
    const sheep = r => {
        next(7); if (!r) B.miss7 = 0; back(ART.meadow(scene)); const g = top(), w = words(), n = [rnd(6, 8), rnd(8, 11), 13][r], fake = r === 0 && !soft ? [rnd(2, n - 2)] : r === 0 ? [] : r === 1 ? shuffle([...Array(n - 2).keys()].map(i => i + 1)).slice(0, hard(1, 2, 3)) : [12, ...shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, hard(0, 1, 2))], real = n - fake.length, GAP = hard(62, 50, 42), T0 = 90; let asked = 0, pick = 0, end = 0;
        w.setText(tell(`${r + 1}/3   Count the sheep. Only the sheep.`, `${r + 1}/3   How many SHEEP? One with hands is no sheep!`)); B.real7 = () => asked && !end ? real : 0; B.say7 = k => { if (!end) pick = k; };
        beginFright('bonusSheep', t => {
            g.clear().fillStyle(0xd8ccb8, 1); for (const x of [380, 420]) g.fillRect(x - 5, 268, 10, 62); g.fillRect(366, 280, 68, 8).fillRect(366, 302, 68, 8);
            for (let i = 0; i < n; i++) { const u = (t - T0 - i * GAP) / 150; if (u < 0 || u > 1) continue; const x = 96 + u * 608, y = 312 - (Math.abs(u - 0.5) < 0.2 ? Math.sin((u - 0.3) / 0.4 * Math.PI) * 108 : Math.abs(Math.sin(u * 40)) * 6), bad = fake.includes(i), C = bad && !soft ? 0xc8c4c4 : 0xf0ece4;
                for (const k of [-18, -8, 10, 20]) if (bad) { g.lineStyle(5, 0xc89a78, 1).lineBetween(x + k, y + 8, x + k, y + 24); for (const q of [-5, 0, 5]) g.lineStyle(3, 0xc89a78, 1).lineBetween(x + k, y + 24, x + k + q, y + 32); } else g.fillStyle(0x1a1618, 1).fillRect(x + k - 3, y + 8, 6, 21);
                g.fillStyle(C, 1); for (let k = 0; k < 8; k++) g.fillCircle(x + Math.cos(k * 0.785) * 22, y - 3 + Math.sin(k * 0.785) * 11, 12); g.fillEllipse(x, y - 2, 52, 30).fillStyle(0x1a1618, 1).fillEllipse(x + 34, y - 10, 21, 25).fillEllipse(x + 24, y - 15, 13, 7).fillStyle(0xffffff, 1).fillCircle(x + 38, y - 13, 3.6); if (bad) g.fillCircle(x + 30, y - 13, 3.6).fillStyle(0xf0e8d8, 1).fillRect(x + 28, y - 4, 13, 4); if (Math.abs(u - 0.5) < 0.004 && Sounds.ready('baa', 200)) Sounds.pop(); }
            if (!asked && t > T0 + (n - 1) * GAP + 160) { asked = 1; w.setText('How many of them were really sheep?'); const O = new Set([real, n]); while (O.size < 4) O.add(Math.max(1, real + rnd(-2, 3))); [...O].sort((a, b) => a - b).forEach((k, i) => btn(`${k}`, 190 + i * 140, 500, () => B.say7(k), 120, 76, 0x3a4a7a)); }
            if (pick && !end) { end = pick === real ? 1 : -1; if (end > 0) Sounds.coin(); else { B.miss7++; Sounds.boo(); } w.setText(end > 0 ? (r === 2 ? `Right. Number 13 was not a sheep. It has counted YOU.` : 'Right! Your eyes get heavy.') : `No, it was ${real}. ${hearts(B.miss7)}`); }
            if (B.miss7 > 2 && end < -60) { oops('You count and count. You will never sleep again.', () => sheep(0)); return; }
            if (end) { end += Math.sign(end); if (Math.abs(end) > 90) { endFright(); if (end < 0) { sheep(r); return; } if (r < 2) { sheep(r + 1); return; } jump(() => chat([[null, '(You sleep. You stand in front of a big gate. ZOO, it says. All the cages are open.)'], [player, 'Every cage has a sign with a name on it. And that one says HUMAN.'], [null, '(In the cage that says HUMAN stands your own bed. It is still warm.)'], [MAN, 'Suzy! It is me, Pluto! I can only be a boy in here, so listen, quickly!'], [MAN, 'He is hiding between the others. I know all their voices. Find the one that is WRONG!']], () => zoo())); } }
        });
    };

    // ---- 8. The zoo at midnight ----
    const VOICES = [['cat', '🐱', 'Meow!'], ['owl', '🦉', 'Hoo-hoo!'], ['fox', '🦊', 'Yip yip!'], [0, '🐄', 'Moo!'], [0, '🐑', 'Baa!'], [0, '🦆', 'Quack!'], [0, '🐷', 'Oink!'], [0, '🐸', 'Ribbit!'], [0, '🦁', 'ROAR!'], [0, '🐴', 'Neigh!'], [0, '🐝', 'Bzzz!'], [0, '🐍', 'Hisss!'], [0, '🐔', 'Cluck!'], [0, '🐺', 'Awooo!']], SLIP = { 'Meow!': 'Mewo!', 'Hoo-hoo!': 'Who-who?', 'Moo!': 'Mou!', 'Baa!': 'Bah!', 'Quack!': 'Quick!', 'Ribbit!': 'Rabbit!', 'Neigh!': 'Nay!', 'Cluck!': 'Clock!', 'Oink!': 'Ink!' };
    const zoo = () => {
        next(8); back(ART.zooNight(scene)); const g = top(), w = words(), X = i => 214 + i * 186, face = [0, 1, 2].map(i => K.text(X(i), 178, '', '74px')), say8 = [0, 1, 2].map(i => K.text(X(i), 268, '', '22px', '#ffe9b0')), NEED = hard(9, 13, 16); let bad = 0, n = 0, miss = 0, u = -30, hit = 0, freed = []; const T = () => hard(330, 220, 175) - n * hard(3, 5, 5), show = s => w.setText(`${s ? s + '   ' : ''}🎤 ${n}/${NEED}   ${hearts(miss)}`);
        const deal = () => { const V = shuffle(VOICES.slice()).slice(0, 3), sly = n > 3 && !soft; bad = rnd(0, 2); if (sly) { const s = one(VOICES.filter(q => SLIP[q[2]])); V.forEach((q, i) => { if (q === s) V[i] = VOICES.find(z => !V.includes(z) && z !== s); }); V[bad] = s; } V.forEach((q, i) => { face[i].setText(q[1]); say8[i].setText(i !== bad ? q[2] : sly && Math.random() < 0.65 ? SLIP[q[2]] : one(VOICES.filter(z => !V.includes(z)))[2]); }); V.stolen = V[bad][1]; B.V8 = V; };
        w.setText(tell('He is one of the three. Listen.', 'Which animal has a WRONG voice? Tap it! Read every letter!')); B.bad8 = () => hit || u < 20 ? -1 : bad; B.tap8 = i => { if (hit || u < 6) return; if (i === bad) { hit = 1; n++; freed.push(B.V8.stolen); Sounds.coin(); show(); } else { hit = -1; miss++; Sounds.boo(); show('That was a real one.'); } }; for (let i = 0; i < 3; i++) tap(X(i), 200, 170, 200, () => B.tap8(i));
        beginFright('bonusZoo', t => {
            if (++u === 0) deal(); if (hit) { hit += Math.sign(hit); if (hit > 0) face[bad].setScale(1 + hit * 0.02).setAlpha(Math.max(0, 1 - hit / 26)); if (Math.abs(hit) > 34) { face.forEach(f => f.setScale(1).setAlpha(1)); hit = 0; u = 0; if (miss < 3 && n < NEED) deal(); } } else if (u > T()) { hit = -1; miss++; Sounds.breath(); show('Too late. He has moved.'); }
            g.clear(); for (let i = 0; i < 3; i++) { for (let k = 0; k < 7; k++) g.lineStyle(4, 0x4a4a44, 0.75).lineBetween(X(i) - 78 + k * 26, 104, X(i) - 78 + k * 26, 288); if (u > 0) face[i].setY(178 + Math.sin(t / 13 + i * 2) * 5); if (!soft && i === bad && u > T() * 0.55 && !hit) g.fillStyle(0xfff0c0, 0.5).fillCircle(X(i) + 58, 122, 3).fillCircle(X(i) + 70, 122, 3); }
            g.fillStyle(0x0a080a, 0.9).fillRect(300, 50, 200, 10).fillStyle(0xffd76a, 1).fillRect(302, 52, 196 * Phaser.Math.Clamp(1 - u / T(), 0, 1), 6); freed.slice(-3).forEach((e, i) => { const q = (t * 2 + i * 60) % 180; g.fillStyle(0xffe9b0, 1 - q / 180).fillCircle(330 + i * 70, 350 - q, 3); });
            if (miss > 2) { oops('"Suzy," says somebody with your own voice. "Come into your cage."', zoo); return; }
            if (n >= NEED) chat([[GNARL, 'Please stop shouting. I want to say something, and I do not know how.'], [player, 'You have taken all these voices. But which one is YOUR voice?'], [GNARL, 'I have never had one. I only wanted that somebody answers when I call.'], [MAN, 'Do not go near him, Suzy! That sentence belongs to a lost dog. I know that dog!'], [null, `(Then ${PLAYER_NAME}, ${DOG_NAME} and ${CAT_NAME} shout all together. ${GNARL_NAME} opens his mouth, and a hundred voices fly out.)`]], () => jump(fin));
        });
    };

    // ---- The end ----
    const fin = () => {
        B.night = 0.1; appearIn(scene, 'flat', 4.5, 4.5, 1500); partner.here = true; plutoManTex(scene); const dog = addCast(DOG_NAME, 'plutoMan', MAN.voice, 'flat', 5.5, 3.5), girl = addCast(CAT_NAME, galaxyTex(scene), CAT.voice, 'flat', 6.5, 4.5); const R = ROOMS.flat; Object.assign(partner, { room: 'flat', gx: R.x0 + 3.5, gy: R.y0 + 5.5, path: [] }); placeSprite(partner);
        const end = () => bonusEnd(scene, soft ? 'ALL THE VOICES' : 'WHO IS PURRING?', soft ? `The birds sing again. All of them are right.\n${CAT_NAME} sleeps on your feet. 🐈` : 'Call your pet tonight. 🐾\nListen well to the voice that answers.');
        talk([[partner, 'Suzy, wake up! There are two strangers in our kitchen, and they eat sausages!'], [dog, 'Good morning! I am Pluto. I wanted to say it once with words: you are my best friend.'], [girl, 'And I am Galaxy. I am a cat, so I do not say things like that. But he is right.'], [player, 'You can both be human! Will you stay like that now?'], [girl, 'Only when we want to. Now give me the fish, please, and scratch my left ear.'], ...(soft ? [[partner, 'Listen! The birds are singing. And the ducks are going home.']] : [[partner, 'Then everybody is here. But who is purring in your bedroom?']])], () => { if (soft) end(); else after(end); });
    };
    const after = end => {
        back(ART.nightRoom(scene)); const g = top(), dk = top(1486), w = words(404, '24px'), cat = pet('cat', 612, 318, 3, 5, 1485.5), L = { 20: 'Night. Something warm lies on your blanket.', 230: 'It purrs. How nice.', 430: 'You stroke it. It is very, very soft.', 640: 'It has got feathers, too.', 850: `Then you see ${CAT_NAME}. She sits on the chair.`, 1080: 'She does not look at you. She looks at the bed.', 1310: 'Hoo-hoo, purrs the thing.', 1500: '' };
        tale(L, 1580, () => { K.wipe(); jumpThen(scene, 'gnarl', 40, () => { hush(0); end(); }); }, t => { if (t > 230 && t % 150 === 0) Sounds.purr(); if (t === 850) dread(); if (t > 1080 && t % 30 === 0) Sounds.heartbeat(0.45); cat.setAlpha(ease(t, 830, 900)).setFlipX(true).setFrame(t % 200 < 160 ? 5 : 6); const b = 1 + Math.sin(t / 22) * 0.05, k = ease(t, 1080, 1500);
            g.clear().fillStyle(0x2a1a14, 1).fillRect(140, 236, 380, 120).fillStyle(0xd8d4cc, 1).fillRoundedRect(150, 206, 110, 50, 16).fillStyle(0x4a3a6a, 1).fillRoundedRect(150, 240, 370, 90, 20).fillStyle(0x0a0709, 1).fillEllipse(400, 232 - k * 14, (150 + k * 40) * b, (64 + k * 66) * b).fillTriangle(340, 222 - k * 30, 346, 178 - k * 60, 374, 208 - k * 30).fillTriangle(376, 208 - k * 30, 404, 178 - k * 60, 410, 218 - k * 30); if (k > 0) for (let i = 0; i < 5; i++) g.fillStyle([0xffe9a8, 0xc8e85a, 0xffb02a, 0xffffff, 0xff9a6a][i], ease(k, i * 0.15, i * 0.15 + 0.2)).fillCircle(350 + i * 24, 214 - k * 24 + (i % 2) * 13, 5 + i % 3); if (t > 830) g.fillStyle(0x3a2418, ease(t, 830, 900)).fillRect(576, 314, 74, 9).fillRect(580, 320, 7, 36).fillRect(638, 320, 7, 36).fillRect(642, 250, 8, 68); dk.clear().fillStyle(0x010102, ease(t, 1480, 1570)).fillRect(...FR); }, w);
    };

    B.label = () => null; B.use = () => {}; B.shut = () => 'Not now!'; B.start = { start, shadows, owl, tanks, horse, crows, fox, sheep, zoo, fin, after };       // for the tests
    B.run = again; start();
}
