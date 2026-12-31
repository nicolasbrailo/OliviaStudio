// ===========================
// BONUS CHAPTER 27: THE OTHER BOSS
// ===========================
// Owner, about bonus 25: "in the wrong suzy chapter there are to boses
// actullaly dose this give you an idea", and Suzy finds out "at the door".
// (The second boss there was a mistake. Now it is the start of this story, so
// leave both bosses in bonus 25.)
//  1 the boss forgets what the boss said   2 two hot coffees   3 AT THE DOOR: she
//  says goodbye inside, and the boss comes to work outside   4 whisper it to
//  Pluto   5-8 every day one more is there twice: bosses (one never blinks),
//  Codys (one has no shadow), Miss Mias (ruler in the wrong hand), Plutos (one
//  brings the ball before you throw it)   9 the archive at night, stay out of
//  the lamp   10 the photo: there were ALWAYS two bosses
// The secret: when the boss ran away from the hide and seek game as a child,
// the brave part stayed behind. 😱 / 💀: at the end Suzy goes out of the same
// door, and Suzy comes to work. YOU are the other one. Room (room.js): archive.

BONUS.push('The Other Boss');
BRIDGES.push(`When ${PLAYER_NAME} came out of the mirror, she did not close it. And somebody came out behind her...`);

function bonusOther(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, O = ROOMS.office, A = ROOMS.archive, eyeCol = ultra() ? 0xff6a5a : 0xffe9a8;
    const dread = () => { if (!soft) Sounds.dread(); }, next = n => { B.no = n; B.step = 0; updateHud(); goal(''); };
    const put = (o, room, x, y) => { Object.assign(o, { room, gx: ROOMS[room].x0 + x, gy: y, path: [] }); placeSprite(o); };
    const at = (room, x, y) => { appearIn(scene, room, x, y, 1200); Object.assign(pup, { room, gx: ROOMS[room].x0 + x + (x > 5 ? -1 : 1), gy: y, path: [] }); };
    partner.here = false; B.no = 1; B.night = 0.08; B.quiet = true; B.pairs = 0; B.got = 0; B.lids = [];
    B.hud = () => `👔 ${B.no}/10${B.no > 4 && B.no < 9 ? `   👥 ${B.pairs}/4` : B.step === 9 ? `   🖼️ ${B.got}/3` : ''}`;
    const pup = addCast('Pup', 'dogGolden', { v: 'amy', rate: 1 }, 'office', 6.5, 5.5, { follow: true, speed: 0.05 }); pup.sprite.setOrigin(0.5, 0.9);
    const other = addCast('Other', 'bossTex', { v: 'lessac', rate: 0.86 }, 'office', 3.5, 3.5, { here: false, speed: ultra() ? 0.03 : 0.024 });

    // ---- 1 + 2. Something is odd ----
    const odd = () => {
        at('office', 5.5, 4.5); put(boss, 'office', 5, 1.7);
        talk([[boss, `Good morning, ${PLAYER_NAME}! I have a job for you. Please go to the old school.`], [player, 'The old school? Of course, boss. I will just get my things.']], () => { goal('🔦 Get your flashlight'); addItem('office', '🔦', () => {
            goal(''); talk([[boss, `Where are you going, ${PLAYER_NAME}?`], [player, 'To the old school. You told me to go there.'], [boss, 'To the school? I never said that. Stay AWAY from the school!'], [player, 'How odd. The boss told me that only one minute ago...']], coffee);
        }, [1.5, 5.5]); });
    };
    const coffee = () => {
        next(2); let n = 0; goal('☕ What is on the floor by the desk?');
        for (const p of [[3.5, 3.5], [7.5, 2.5]]) addItem('office', '☕', () => { Sounds.click(); if (++n === 1) { caption('A cup of coffee. It is still hot.', 170); return; } goal(''); talk([[player, 'Another cup of coffee. And it is hot as well!'], [player, 'Two hot coffees. But there is only one boss in here.'], [boss, 'What are you looking at? It is time to go. Goodbye!'], [player, 'Goodbye, boss. See you tomorrow!']], () => { next(3); B.step = 3; goal('🚪 Go out of the door'); }); }, p);
    };

    // ---- 3. At the door ----
    const door = () => {
        B.step = 0; goal(''); Sounds.creak(0.3); B.night = 0.3; at('street', 6.5, 4.5); put(boss, 'street', 9.5, 4.5); music.hush = Sounds.ctx ? Sounds.ctx.currentTime + 60 : 0;
        talk([[boss, `Good morning, ${PLAYER_NAME}! I am sorry that I am so late. The bus did not come.`], [player, 'But... I just said goodbye to you. You are in your office!'], [boss, 'In my office? No. I was at the bus stop all morning.'], [boss, 'Is everything all right? You look like you have seen a ghost.']], () => {
            dread(); const g = K.open(); caption('You look back at the office...', 170);
            K.wait(430, () => { K.wipe(); music.hush = 0; whisper(); }, t => {
                g.clear().fillStyle(0x2a2636, 1).fillRect(150, 40, 500, 360); for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) g.fillStyle(0x332e42, 1).fillRect(154 + c * 56 - (r % 2) * 14, 44 + r * 40, 50, 35);
                g.fillStyle(0x5a4632, 1).fillRect(290, 90, 220, 250).fillStyle(0xe0c070, 1).fillRect(304, 104, 192, 222);
                const k = K.ramp(t, 90, 170); g.fillStyle(0x0c0a14, k).fillEllipse(400, 200, 74, 84).fillRect(340, 246, 120, 80).fillRect(388, 230, 24, 24); if (!soft && k === 1) for (const s of [-1, 1]) g.fillStyle(eyeCol, 1).fillCircle(400 + s * 15, 196, 5);
                const c = K.ramp(t, 270, 370) * 98; g.fillStyle(0x7a2f38, 1).fillRect(304, 104, c, 222).fillRect(496 - c, 104, c, 222);
                if (t === 170) caption('Somebody is standing at the window. It is THE BOSS.', 200); if (t === 270) Sounds.scrape(); if (t === 380) Sounds.breath();
            });
        });
    };

    // ---- 4. Who can you tell? ----
    const whisper = () => { next(4); talk([[player, 'There are TWO of them. And I am the only one who knows!'], [player, 'I have to tell somebody. But who?']], tell); };
    const tell = () => chooseMany('🤫 Who do you tell?', [['👔 The boss', () => no('But which boss is this one? Maybe it is the wrong one!')], [`🕵️ ${PARTNER_NAME}`, () => no(`${PARTNER_NAME} talks too loud. Somebody will hear us!`)], ['📢 Everybody', () => no('No! Then the wrong boss knows that I know.')], [`🐶 ${DOG_NAME}`, () => {
        Sounds.woof(1.1); talk([[null, `(You whisper it into ${DOG_NAME}'s ear. He growls at the office door.)`], [player, 'You believe me! Good boy. We will find out who is the wrong one.']], () => day(1));
    }]]);
    const no = words => { Sounds.pop(); talk([[player, words]], tell); };

    // ---- 5-8. Every day, one more ----
    const day = n => { next(4 + n); put(boss, 'office', 5, 1.7); K.open(); K.text(400, 260, `DAY ${n}`, '56px', '#eae4d8'); K.text(400, 340, ['Two bosses.', `Two bosses. Two ${PARTNER_NAME}s.`, `Two bosses. Two ${PARTNER_NAME}s. Two ${TEACHER_NAME}s.`, `And now... two ${DOG_NAME}s!`][n - 1], '22px'); Sounds.boom(); K.wait(170, () => { K.wipe(); [blink, shadow, hands, ball][n - 1](); }); };
    const back = (col = 0x4a5a6a) => { const g = K.open(); g.fillStyle(col, 1).fillRect(110, 44, 580, 318); return g; };
    const which = (q, wrongLeft, good, again) => { const bad = () => { Sounds.pop(); again(); }, yes = () => { Sounds.coin(); B.pairs++; updateHud(); good(); }; choose(q, '👈 The left one', wrongLeft ? yes : bad, '👉 The right one', wrongLeft ? bad : yes); };
    // Closes the eyes of a big person for a moment (eyes at pixels 17 and 21 of 32x48)
    const lid = (g, s, tex, z) => { if (s.asYou && s.frame.realWidth !== 32) { g.fillStyle(0x050308, 0.75).fillRect(s.x - s.displayWidth / 2, s.y - s.displayHeight * 0.95, s.displayWidth, s.displayHeight); return; } if (s.asYou) tex = s.texture.key; const k = s.flipX ? -1 : 1; for (const x of [17, 21]) { const c = scene.textures.getPixel(x, 15, tex, 0), l = s.x + k * (x - 16) * z - (k < 0 ? 2 * z : 0); g.fillStyle(c ? c.color : 0xe8b996, 1).fillRect(l - 0.5, s.y - 33.6 * z - 1, 2 * z + 1, 3 * z + 2).fillStyle(0x7a5040, 1).fillRect(l, s.y - 32 * z, 2 * z, 2); } };
    const blinking = (s, tex, z, every, from) => { const g = K.add(scene.add.graphics(), 1486); B.lids.push(t => { if (!g.active) return false; g.clear(); if ((t + from) % every < 11) lid(g, s, tex, z); return true; }); };

    const blink = () => {
        back(); const left = Math.random() < 0.5, S = [250, 550].map((x, i) => K.who(x, 356, 'bossTex', 6).setFlipX(!!i)); B.wrongLeft = left; blinking(S[left ? 1 : 0], 'bossTex', 6, 150, 60);
        caption('Look at their eyes. One of them never BLINKS...', 260);
        const go = () => which('Who never blinks?', left, () => { K.wipe(); talk([[player, 'That is the wrong one! Now I can always see which is which.'], [player, 'I will not say anything. I will just watch.']], () => day(2)); }, () => { caption('No. Keep looking at the eyes!', 150); K.wait(150, go); });
        K.wait(330, go);
    };
    const shadow = () => {
        back(0x3a4454); const left = Math.random() < 0.5, S = [250, 550].map((x, i) => K.who(x, 356, 'partnerTex', 5.4, 1485).setFlipX(!!i)); B.wrongLeft = left;
        const real = S[left ? 1 : 0], dark = K.who(real.x + 46, 352, 'partnerTex', 6, 1484).setTint(0x000000).setFlipX(real.flipX).setAlpha(0);
        const go = () => { dark.setAlpha(0.5); which('Which one has no SHADOW?', left, () => { K.wipe(); talk([[player, `So that is not ${PARTNER_NAME}. The light goes right through him!`]], () => day(3)); }, () => { caption('No, that one has a shadow. Look at the wall!', 150); K.wait(130, go); }); };
        choose(`Two ${PARTNER_NAME}s! How do you find out?`, '🔦 Shine a light', () => { Sounds.click(); K.wait(100, go, t => dark.setAlpha(0.5 * K.ramp(t, 0, 60))); }, `👋 Say hello`, () => { caption('Both of them say: "Hello!" That does not help. Use your light!', 200); K.wait(190, () => { Sounds.click(); K.wait(100, go, t => dark.setAlpha(0.5 * K.ramp(t, 0, 60))); }); });
    };
    const hands = () => {
        makeTeacherTexture(scene); const g = back(0x4f6a5a), left = Math.random() < 0.5; B.wrongLeft = left;
        [200, 600].forEach((x, i) => { K.who(x, 358, 'teacherTex', 4.4).setFrame(3).setFlipX((i === 0) === left); });
        g.fillStyle(0xf2eee2, 1).fillRect(330, 90, 140, 180).fillStyle(0x8a8a7a, 1).fillRect(340, 100, 120, 145); K.who(400, 246, 'teacherTex', 2).setFrame(3); K.text(400, 258, 'old photo', '14px', '#2a2a32').setStroke('#f2eee2', 0);
        caption(`Here is an old photo of the real ${TEACHER_NAME}. Which hand is the ruler in?`, 260);
        const go = () => which(`Who is the WRONG ${TEACHER_NAME}?`, left, () => { K.wipe(); talk([[player, 'The ruler is in the wrong hand, like in a mirror.'], [player, 'They all came out of the mirror! It was open, behind me...']], () => day(4)); }, () => { caption('No. Look at the photo again!', 140); K.wait(130, go); });
        K.wait(280, go);
    };
    const ball = () => {
        const g = back(0x5a7a4a); g.fillStyle(0x6a8a54, 1).fillRect(110, 230, 580, 132); const left = Math.random() < 0.5, X = [240, 440], S = X.map(x => K.who(x, 330, 'dogGolden', 4.4)), wrong = S[left ? 0 : 1], real = S[left ? 1 : 0]; B.wrongLeft = left;
        const emoji = (x, y, e, z) => K.add(scene.add.text(x, y, e, { fontSize: z, padding: { x: 6, y: 6 } }).setOrigin(0.5), 1486), mine = emoji(400, 400, '⚽', '40px'), has = emoji(0, 0, '⚽', '26px').setVisible(false), too = emoji(0, 0, '⚽', '26px').setVisible(false);
        const run = (s, home, k) => { const u = k < 0.5 ? k * 2 : 2 - k * 2; s.x = home + u * (760 - home); s.setFlipX(k > 0.5 && k < 1).setFrame(k > 0 && k < 1 ? 2 + Math.floor(B.t / 6) % 3 : 5).setVisible(s.x < 640); };
        const go = () => K.wait(500, () => which(`Who is the WRONG ${DOG_NAME}?`, left, () => { K.wipe(); talk([[player, 'He came back with the ball BEFORE I threw it! That is not my dog.'], [null, `(The real ${DOG_NAME} licks your hand. You would always know him.)`]], () => day5()); }, () => { caption('No. Watch again: who runs too early?', 150); go(); }), t => {
            const a = X[S.indexOf(wrong)], b = X[S.indexOf(real)], k = K.ramp(t, 70, 210), r = K.ramp(t, 300, 450);
            run(wrong, a, k); run(real, b, r); has.setVisible(k >= 0.5 && wrong.visible).setPosition(wrong.x + (wrong.flipX ? -46 : 46), 268); too.setVisible(r >= 0.5 && real.visible).setPosition(real.x + (real.flipX ? -46 : 46), 268);
            if (t === 5) caption('You hold the ball. Get ready...', 150); if (t === 212) { dread(); caption('Wait. You did not throw it yet!', 140); } if (t === 290) caption('You throw the ball!', 100);
            const f = K.ramp(t, 285, 340); mine.setPosition(400 + f * 330, 400 - Math.sin(f * Math.PI * 0.8) * 230).setScale(1 - f * 0.5).setVisible(f < 1);
        });
        go();
    };

    // ---- 9. Which boss do you trust? ----
    const day5 = () => {
        next(9); B.night = 0.35; at('office', 5.5, 5.5); put(boss, 'office', 5, 1.7); put(other, 'office', 2.5, 3.5); other.here = true;
        talk([[boss, `${PLAYER_NAME}, do not go into the archive. There is nothing in there!`], [other, `Go into the archive, ${PLAYER_NAME}. Tonight. Look for a photo.`], [player, 'They always say the opposite. Who do I trust?']], () => choose('Who do you trust?', '👔 The one who blinks', () => talk([[boss, 'Good. Then nobody has to know.'], [player, 'Know WHAT? The boss is hiding something. I have to look!']], archive), '👁️ The one who does not', () => talk([[other, 'Thank you. But be careful. I watch the archive at night.'], [other, 'When I see somebody, I have to send them home. I cannot stop myself.']], archive)));
    };
    const WAY = [[1.5, 4.5], [11.5, 4.5], [11.5, 8.5], [5.5, 8.5], [5.5, 4.5], [11.5, 4.5], [11.5, 0.5], [1.5, 0.5]]; let leg = 0;
    const guard = () => { leg = 0; put(other, 'archive', 6.5, 4.5); other.look = [1, 0]; };
    const archive = () => {
        B.night = 0.62; at('archive', 0.5, 9.5); guard(); other.here = true;
        talk([[player, 'The archive. All the old cases are in here.'], [player, 'And there is the wrong boss, with a lamp. I must stay out of the light!']], () => {
            B.step = 9; updateHud(); goal('🖼️ Get 3 pieces of the photo. Stay out of the LAMP light!');
            for (const p of [[12.5, 9.5], [0.5, 0.5], [12.5, 0.5]]) addItem('archive', '🧩', () => { B.got++; updateHud(); Sounds.coin(); if (B.got === 3) { B.step = 0; goal(''); other.here = false; photo(); } }, p);
        });
    };
    const lamp = () => ({ x: other.gx + other.look[0] * 1.8, y: other.gy + other.look[1] * 1.8 });
    const patrol = () => {
        if (!other.path.length) { leg = (leg + 1) % WAY.length; walkTo(other, A.x0 + WAY[leg][0], WAY[leg][1]); }
        const t = other.path[0]; if (t) { const dx = t.x - other.gx, dy = t.y - other.gy; if (Math.abs(dx) > 0.02) other.want = [Math.sign(dx), 0]; else if (Math.abs(dy) > 0.02) other.want = [0, Math.sign(dy)]; }
        if (other.want) other.look = other.look.map((v, i) => v + (other.want[i] - v) * 0.08);
        if (B.t % 26 === 0) Sounds.step(0.25); const L = lamp();
        if (Math.hypot(L.x - player.gx, L.y - player.gy) < 1.2 || nearTo(other, 0.9)) { Sounds.breath(); tryAgain(scene, `"Go home, ${PLAYER_NAME}. It is late."`, () => { at('archive', 0.5, 9.5); guard(); }); }
    };
    const drawLamp = g => { if (!other.here || other.room !== 'archive' || player.room !== 'archive') return; const L = lamp(), p = gridToWorld(L.x, L.y), o = gridToWorld(other.gx, other.gy); g.fillStyle(0xffe08a, 0.16).fillTriangle(o.x, o.y - 30, p.x - 50, p.y, p.x + 50, p.y).fillStyle(0xffe08a, 0.3).fillEllipse(p.x, p.y, 108, 54).fillStyle(0xfff2b8, 1).fillCircle(o.x, o.y - 30, 5); if (!soft) { const k = other.sprite.flipX ? -1 : 1; for (const x of [3, 9]) g.fillStyle(eyeCol, 1).fillCircle(o.x + k * x, o.y - 48, 2.6); } };

    // ---- 10. The photo ----
    const photo = () => {
        next(10); const g = K.open(), P = [], txt = K.text(400, 440, 'The three pieces fit together...', '22px'); g.fillStyle(0xe8dcc0, 1).fillRect(160, 40, 480, 350).fillStyle(0x9a8a6a, 1).fillRect(180, 60, 440, 270).fillStyle(0x7a6a4e, 1).fillRect(180, 270, 440, 60);
        K.text(400, 360, 'The office. The very first day.', '18px', '#4a3a2a').setStroke('#e8dcc0', 0);
        for (const [x, f] of [[330, false], [470, true]]) K.who(x, 322, 'bossTex', 4).setTint(0xd8c098).setFlipX(f);
        [250, 400, 550].forEach((x, i) => P.push(K.add(scene.add.rectangle(x, 215, 160, 356, 0x050308), 1486)));
        K.wait(560, () => { K.wipe(); truth(); }, t => { P.forEach((p, i) => p.setAlpha(1 - K.ramp(t, 60 + [0, 130, 260][[0, 2, 1][i]], 110 + [0, 130, 260][[0, 2, 1][i]]))); if (t === 350) { dread(); txt.setText('Two bosses.'); } if (t === 440) txt.setText('There were ALWAYS two bosses.'); });
    };
    const truth = () => {
        B.night = 0.2; at('office', 5.5, 5.5); put(boss, 'office', 4.5, 3.5); put(other, 'office', 6.5, 3.5); other.here = true;
        talk([[player, 'There were always two of you! Since the very first day.'], [boss, `When I was little, I played hide and seek with ${BOY_NAME}. Then something counted in the dark.`], [boss, 'I was so scared that I ran away. And I never told anybody.'], [other, 'But not all of you ran. The brave part stayed behind. That part is me.'], [player, 'So one of you says run, and one of you says go back!'], [other, 'I kept my eyes open for all these years. I was afraid to blink, and to miss him.'], [boss, 'You looked for him, when I could not. Thank you.']], () => choose('What do they do?', '🤝 Shake hands', peace, '☕ Drink the coffee', peace));
    };
    const peace = () => {
        Sounds.cheer(); other.dance = true; Sounds.woof(1.1);
        talk([[other, `${BOY_NAME} is safe now. So I think... I can close my eyes.`], [null, 'And for the first time, the other boss blinks. And smiles.'], [boss, 'Two bosses! Then one of us can always have a day off.'], ...(soft ? [[player, 'And the others all went home, through the mirror. This time I closed it!']] : [[other, 'The others went home, through the mirror. I counted them.'], [other, 'It is funny. One of them did not go back.'], [boss, `Never mind! Good work, ${PLAYER_NAME}. Go home now. Goodbye!`]])], () => {
            if (soft) { bonusEnd(scene, 'TWO HOT COFFEES', `Now there are two bosses at work. ☕☕\nAnd on Monday they both forget what they said.`); return; }
            other.dance = false; B.step = 10; goal('🚪 Go out of the door');
        });
    };
    // The same door. The same words. But it is not the boss who comes to work
    const again = () => {
        B.step = 0; goal(''); Sounds.creak(0.3); B.night = 0.3; at('street', 6.5, 4.5); pup.follow = false; const her = addCast('Her', 'playerTex', { v: 'amy', rate: 1.02 }, 'street', 9.5, 4.5); her.sprite.setFlipX(true); Object.assign(pup, { gx: her.gx, gy: her.gy + 1 }); music.hush = Sounds.ctx ? Sounds.ctx.currentTime + 60 : 0;
        talk([[her, 'Good morning! I am sorry that I am so late. The bus did not come.'], [player, 'But... that is my voice.'], [her, `Oh! ${DOG_NAME}, look. She looks just like me.`], [null, `(${DOG_NAME} stands next to HER. He growls at YOU.)`]], () => {
            dread(); back(0x232838); const you = K.who(250, 356, 'playerTex', 6), she = K.who(550, 356, 'playerTex', 6).setFlipX(true), top = K.add(scene.add.graphics(), 1487), w = K.text(400, 430, 'Look at the eyes.', '26px', '#eae4d8'); K.text(250, 74, 'YOU', '22px'); K.text(550, 74, 'HER', '22px'); blinking(she, 'playerTex', 6, 120, 30);
            K.wait(ultra() ? 900 : 820, () => { music.hush = 0; bonusEnd(scene, `GOOD MORNING, ${PLAYER_NAME.toUpperCase()}`, 'Somebody has to be the other one. 👯\nToday it is you. 👁️'); }, t => {
                if (t === 210) w.setText('She blinks.'); if (t === 370) { w.setText('You do not.'); Sounds.breath(); } if (t === 540) { w.setText('You never did.'); dread(); } if (t === 700 && ultra()) speak(DARK_VOICE, 'One of them did not go back.');
                you.setScale(6 + K.ramp(t, 560, 820) * 0.8); const e = K.ramp(t, 540, 640); top.clear(); if (e) for (const x of [17, 21]) top.fillStyle(eyeCol, e).fillCircle(you.x + (x - 15) * you.scaleX, you.y - 32.1 * you.scaleX, 5.5);
            });
        });
    };

    B.label = S => S.room === 'office' && S.kind === 'leave' && (B.step === 3 || B.step === 10) ? '🚪 Go out' : null;
    B.use = () => (B.step === 3 ? door : again)();
    B.shut = () => 'Not now!';
    B.start = { door, day, day5, archive, truth };          // for the tests
    B.draw = () => {
        pup.sprite.setFrame(pup.path.length ? 2 + Math.floor(B.t / 7) % 3 : 5); B.lids = B.lids.filter(f => f(B.t)); drawLamp(bonusG);
        boss.sprite.setVisible(boss.room === player.room);
    };
    B.run = () => { if (B.step === 9) patrol(); };
    odd();
}
