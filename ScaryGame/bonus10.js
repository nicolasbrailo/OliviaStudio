// ===========================
// BONUS CHAPTER 25: THE WRONG SUZY (9 ideas)
// ===========================
// Owner: "do all of them[exept number 10]in order" (not the monster book):
//  1 you play as the reflection (read Cody's answers backwards)   2 mirror town
//  3 two Suzys at work (the name badge; Pluto knows)   4 the coat on the door
//  5 knock back (it always knocks one more)   6 the red balloon   7 the night
//  supermarket (a trolley rolls after you)   8 one step too many (get off at 12)
//  9 the class photo (who moved? who is new?)
// The reflection from the horror ending of bonus 24 runs, Suzy follows her.
// End: 🙂 they share the mirror; 😱 / 💀 the badge of the Suzy who comes home
// says yzuS. Room (room.js): market.

BONUS.push(`The Wrong ${PLAYER_NAME}`);
BRIDGES.push(`${PLAYER_NAME} went to work. Her reflection stayed at home. And then it opened the door...`);

// A picture close to your face: open() = black screen + Graphics, add(), wipe()
function picKit(scene) {
    let pic = [];
    const K = {
        add(o, depth) { o.setScrollFactor(0).setDepth(depth); pic.push(o); bonusBits.push(o); return o; },
        wipe() { dropBits(pic); pic = []; },
        keep(o) { pic = pic.filter(p => p !== o); },          // wipe() leaves this one alone
        open() { K.wipe(); K.add(scene.add.rectangle(400, 300, 800, 600, 0x050308, 0.97), 1481); return K.add(scene.add.graphics(), 1482); },
        text: (x, y, s, size, col = '#ffd76a') => K.add(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 5 }).setOrigin(0.5), 1487),
        who: (x, y, tex, scale, depth = 1484) => K.add(scene.add.sprite(x, y, tex, 0).setOrigin(0.5, 0.95).setScale(scale), depth),
        wait: (n, then, each) => beginFright('bonusWait', t => { if (each) each(t); if (t > n) { endFright(); then(); } }),
        ramp: (t, a, b) => Phaser.Math.Clamp((t - a) / (b - a), 0, 1)
    };
    return K;
}

function bonusWrong(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, BLUE = 0x9ab0ff, rev = backwards, SHOP = { name: 'Shop', voice: { v: 'hfc_female', rate: 0.9 } }, TWIN_VOICE = { v: 'amy', rate: 0.86 };
    const dread = () => { if (!soft) Sounds.dread(); }, eyeCol = ultra() ? 0xff6a5a : 0xffe9a8, M = ROOMS.market;
    const eyes = (g, x, y, gap, r, a = 1) => { if (!soft && a > 0) for (const k of [-1, 1]) g.fillStyle(eyeCol, a).fillCircle(x + k * gap, y, r); };
    const next = n => { B.no = n; updateHud(); goal(''); };
    B.no = 1; B.night = 0.1; B.quiet = true; partner.here = true;
    B.hud = () => `🪞 ${B.no}/9${B.step === 7 ? `   🛒 ${B.food}/4` : ''}`;
    appearIn(scene, 'office', 4.5, 4.5, 1200); player.sprite.setTint(BLUE);

    // ---- 1. You are the wrong Suzy ----
    const QUESTIONS = [['What is our dog called?', 'Pluto', ['Rover', 'Rex', 'Fluffy']], ['Who was the girl in the doll?', DOLL_NAME, ['Daisy', 'Emma', 'Lucy']], ['Who works on floor thirteen?', CLERK_NAME, ['Oliver', 'Nobody', 'Miss Mia']]];
    let odd = 0;
    const ask = i => {
        if (i === 3) { fooled(); return; }
        const [q, yes, no] = QUESTIONS[i];
        talk([[partner, q]], () => chooseMany('🪞 Read it backwards!', Phaser.Utils.Array.Shuffle([[rev(yes), () => { Sounds.coin(); ask(i + 1); }], ...no.map(n => [rev(n), () => {
            Sounds.pop(); if (++odd < 3) talk([[partner, 'Hmm? That is a funny thing to say.']], () => ask(i)); else { odd = 0; tryAgain(scene, `${PARTNER_NAME} noticed!`, () => ask(0)); }
        }])])));
    };
    const fooled = () => talk([[partner, 'All right. You are a bit strange today. And why is your badge back to front?'], [player, 'Is it? I must have put it on in the mirror.'], [null, '...And where is the REAL one?']], town);

    // ---- 2. Mirror town ----
    const town = () => {
        next(2); player.sprite.clearTint(); partner.here = false; B.purple = true; B.night = 0.5; B.glass = 0; appearIn(scene, 'square', 5.5, 7.5, 1500);
        B.folk = [addCast('Folk1', 'kin0', TWIN_VOICE, 'square', 2.5, 7.5, { speed: 0.02 }), addCast('Folk2', 'kin1', TWIN_VOICE, 'street', 6.5, 5.5, { speed: 0.02 }), addCast('Folk3', 'bossTex', TWIN_VOICE, 'alley', 5.5, 5.5, { speed: 0.02 })];
        talk([[player, 'Help! She pulled me into the mirror! Everybody walks backwards here.'], [player, 'Even the words are back to front.']], () => {
            B.step = 2; goal(`🔷 ${rev('Find 3 pieces of glass')}`); caption('Read it backwards!', 200);
            for (const [room, at] of [['square', [8.5, 7.5]], ['street', [2.5, 5.5]], ['alley', [6.5, 6.5]]]) addItem(room, '🔷', () => {
                B.glass++; Sounds.coin();
                if (B.glass < 3) { goal(`🔷 ${rev(B.items.filter(o => o.t.visible).map(o => ROOMS[o.room].name).join(' + '))}`); return; }
                B.step = 0; goal(''); talk([[player, 'Three pieces. Together they make a little mirror!'], [player, 'I can see the office in it. I am going back!']], work);
            }, at);
        });
    };

    // ---- 3. Two Suzys at work ----
    const work = () => {
        next(3); B.purple = false; B.night = 0.08; partner.here = true; B.folk.forEach(o => { o.here = false; }); appearIn(scene, 'office', 4.5, 4.5, 1200);
        const twin = B.twin = addCast('Twin', 'playerTex', TWIN_VOICE, 'office', 6.5, 4.5, { speed: 0.06 }), chief = addCast('Chief', 'bossTex', { v: 'lessac', rate: 1 }, 'office', 4.5, 1.5);
        talk([[chief, `Two of you? Which one is ${PLAYER_NAME}?`], [twin, 'I am the real one!'], [player, 'No, I am the real one!'], [partner, 'Wait. Look at their name badges!']], () => badges(twin, chief));
    };
    const badges = (twin, chief) => {
        const g = K.open(), left = Math.random() < 0.5; g.fillStyle(0x4a5a6a, 1).fillRect(120, 50, 560, 340);
        [0, 1].forEach(i => { const x = i ? 540 : 260, real = (i === 0) === left; K.who(x, 384, 'playerTex', 5).setFlipX(!!i); g.fillStyle(0xf2eee2, 1); K.add(scene.add.rectangle(x, 290, 86, 30, 0xf2eee2), 1486); K.text(x, 290, real ? PLAYER_NAME : rev(realNames(PLAYER_NAME)), '22px', '#2a2a32').setStroke('#f2eee2', 0); });
        const wrong = () => { Sounds.pop(); caption('No! Look at the badge again.', 130); pick(); }, right = () => { K.wipe(); found(twin, chief); };
        const pick = () => choose('Which one is the REFLECTION?', '👈 The left one', left ? wrong : right, '👉 The right one', left ? right : wrong);
        pick();
    };
    const found = (twin, chief) => {
        B.pup = addCast('Pup', 'dogGolden', TWIN_VOICE, 'office', 5.5, 5.5, {}); B.pup.sprite.setOrigin(0.5, 0.9); B.bark = 200; twin.sprite.setTint(BLUE);
        talk([[partner, `Good boy, ${DOG_NAME}! He knew it all the time.`], [twin, 'You will never catch me! I can hide in anything.'], [chief, `Follow her, ${PLAYER_NAME}! But first, go home and sleep. It is late.`]], () => { twin.here = chief.here = B.pup.here = false; coat(); });
    };

    // ---- 4. The coat on the door ----
    const coat = () => { next(4); partner.here = false; B.night = 0.7; appearIn(scene, 'flat', 2.5, 2.5, 1200); talk([[player, 'I cannot sleep. There is something on my door.']], () => { B.lamp = 0; coatPic(); }); };
    const coatPic = () => {
        const g = K.open(), top = K.add(scene.add.graphics(), 1486);
        const draw = (light, near, t = 100) => {
            const z = 1 + near * 0.22, cx = 400, y0 = 100 - near * 22; g.clear().fillStyle(light ? 0x7a94aa : 0x10131f, 1).fillRect(170, 40, 460, 350).fillStyle(light ? 0x8a5a3a : 0x1a1620, 1).fillRect(300, 70, 200, 320); top.clear();
            const c = light ? 0x4a5a7a : 0x05050a;
            g.fillStyle(c, 1).fillTriangle(cx, y0, cx - 85 * z, 370, cx + 85 * z, 370).fillRect(cx - 52 * z, y0 + 50 * z, 104 * z, 120 * z).fillEllipse(cx, y0 + 24, 62 * z, 58 * z).fillRect(cx - 78 * z, y0 + 60 * z, 26 * z, 130 * z).fillRect(cx + 52 * z, y0 + 60 * z, 26 * z, 130 * z);
            if (light) { g.fillStyle(0xd8b04a, 1).fillCircle(cx, y0 - 6, 6); for (let i = 0; i < 4; i++) g.fillCircle(cx, y0 + 80 + i * 34, 5); } else if (near) eyes(top, cx, y0 + 24, 11 * z, 4 * z, K.ramp(t, 40, 90));
        };
        const round = () => { draw(false, B.lamp); choose(['Is that a person?', 'It looks... bigger?', 'It is right at your bed!'][B.lamp], '💡 Light on', () => {
            Sounds.click(); K.wait(110, () => { if (++B.lamp === 3) { morning(); return; } Sounds.click(); if (B.lamp === 2) dread(); K.wait(130, round, t => draw(false, B.lamp, t)); }, t => { draw(true, 0); if (t === 1) caption(['It is only your coat.', 'Only your coat. Go back to sleep.', 'Only your coat...'][B.lamp], 100); });
        }, '🛏️ Under the blanket', () => { caption('You hide. You hear it breathing...', 130); Sounds.breath(); K.wait(150, round); }); };
        round();
    };
    const morning = () => { K.wipe(); B.night = 0.06; talk([[player, 'Good morning! It was only my coat all night.'], [player, 'Wait. My coat is in the washing machine. It was in there since yesterday!'], [player, 'So what was on my door? It was HER!']], knock); };

    // ---- 5. Knock back ----
    const knock = () => {
        next(5); B.night = 0.35; const g = K.open(); g.fillStyle(0x4a4058, 1).fillRect(120, 50, 560, 330); for (let i = 0; i < 14; i++) g.fillStyle(0x433a50, 1).fillRect(128 + i * 40, 50, 18, 330);
        const rings = K.add(scene.add.graphics(), 1485), head = K.text(400, 110, 'She is behind the wall!\nShe always knocks ONE MORE than you.', '22px'), want = K.text(400, 200, 'Make her knock 7 times!', '28px', '#ffffff'), num = K.text(400, 290, '', '46px');
        let n = 0, quiet = 0, back = -1, done = 0, hits = [];
        const hit = (x, col) => { hits.push([x, 0, col]); Sounds.tone(col ? 110 : 160, 0.12, 'sine', 0.6, 0, 60); };
        const btn = K.add(bigButton(scene, 400, 470, '✊ Knock', () => { if (back >= 0 || done || gamePaused) return; n++; quiet = 0; num.setText(`You: ${n}`); hit(250, 0); }, { depth: 1500, w: 280, h: 80 }), 1500); B.knockBtn = btn;
        beginFright('bonusKnocks', t => {
            rings.clear(); hits = hits.filter(h => ++h[1] < 40); for (const [x, a, c] of hits) rings.lineStyle(4, c ? 0xff8a7a : 0xffd76a, 1 - a / 40).strokeCircle(x, 290, 10 + a * 1.6);
            if (done) { if (++done > 170) { endFright(); K.wipe(); talk([[player, 'Seven! And now there is a hole in the wall. She got away!'], [player, 'There is a red balloon outside my window. Is that for me?']], balloon); } return; }
            if (back < 0) { if (n && ++quiet > 80) { back = 0; num.setText('...'); } return; }
            if (++back % 32 === 0) { const k = back / 32; if (k <= n + 1) { hit(550, 1); num.setText(`Her: ${k}`); } else { if (n + 1 === 7) { done = 1; Sounds.crash(); num.setText('CRACK!'); want.setText('She broke the wall!'); } else { head.setText(`You knocked ${n}, she knocked ${n + 1}.\nShe always knocks ONE MORE.`); num.setText(''); } n = 0; quiet = 0; back = -1; } }
        });
    };

    // ---- 6. The red balloon ----
    const bal = scene.add.text(0, 0, '🎈', { fontSize: '38px', padding: { x: 6, y: 6 } }).setOrigin(0.5).setDepth(1309).setVisible(false); bonusBits.push(bal);
    const balloon = () => {
        next(6); B.night = 0.5; appearIn(scene, 'street', 3.5, 4.5, 1200); B.bal = { x: player.sprite.x + 160, y: player.sprite.y - 120 };
        talk([[player, 'The balloon comes with me. When I walk, it follows.']], () => { B.step = 6; goal('👣 Walk to the Square. Do not look at the balloon...'); });
    };
    const holder = () => {
        B.step = 0; goal(''); const h = B.hold = addCast('Holder', 'playerTex', TWIN_VOICE, 'square', 4.5, 7.5); h.sprite.setTint(soft ? BLUE : 0x14141e); dread();
        talk([[player, 'Balloons do not follow people. Not on their own.'], [player, 'Where does the string go? It goes down, and along the floor, and...'], [h, 'I am holding it. Hello.']], () => { h.here = false; B.bal = null; Sounds.pop(); Sounds.breath(); talk([[player, 'She ran into the supermarket! But it is the middle of the night.']], market); });
    };

    // ---- 7. The night supermarket ----
    const cart = scene.add.text(0, 0, '🛒', { fontSize: '40px', padding: { x: 6, y: 6 } }).setOrigin(0.5, 0.8).setVisible(false); bonusBits.push(cart); let T = null;
    const say7 = s => { caption(`📢 "${s}"`, 260); speak(SHOP, s); };
    const market = () => {
        next(7); B.food = 0; B.night = 0.42; appearIn(scene, 'market', 1.5, 8.5, 1200); T = { room: 'market', gx: M.x0 + 11.5, gy: 1.5, path: [], wait: 200, t: 0 };
        talk([[SHOP, 'Good evening, dear customers. We are closed. We are always closed.'], [player, 'I need some things from my list. And that trolley is moving on its own!']], () => {
            B.step = 7; updateHud(); goal('🛒 Get the 4 things. Run from the trolley!');
            for (const [e, at] of [['🥛', [11.5, 8.5]], ['🍞', [3.5, 4.5]], ['🍎', [8.5, 4.5]], ['🧀', [6.5, 1.5]]]) addItem('market', e, () => {
                B.food++; updateHud(); Sounds.coin();
                if (B.food === 2) say7(`Would the owner of a small girl named ${PLAYER_NAME} please come and collect her?`);
                if (B.food === 4) { B.step = 0; goal(''); dread(); talk([[SHOP, 'Thank you. Somebody has come to collect her.'], [player, 'Nobody is collecting me! Where are the stairs?']], stairs); }
            }, at);
        });
    };
    const cartRun = () => {
        T.t++; if (T.wait > 0) { T.wait--; return; }
        if (T.t % 25 === 0) { const x = Math.floor(player.gx - M.x0), y = Math.floor(player.gy); T.path = findPath(T, (a, b) => a === x && b === y) || []; }
        stepPath(T, ultra() ? 0.028 : 0.022); if (T.t % 34 === 0 && T.path.length) Sounds.scrape();
        if (Math.hypot(T.gx - player.gx, T.gy - player.gy) < 0.75) tryAgain(scene, 'You are in the trolley!', () => { appearIn(scene, 'market', 1.5, 8.5); Object.assign(T, { gx: M.x0 + 11.5, gy: 1.5, path: [], wait: 200 }); });
    };

    // ---- 8. One step too many ----
    const stairs = () => {
        next(8); const g = K.open(), top = K.add(scene.add.graphics(), 1486), me = K.who(0, 0, 'playerTex', 1.6), X = s => 118 + s * 42, Y = s => 408 - s * 26; let step = 0;
        const sign = K.text(290, 110, '', '20px'), rule = () => sign.setText('12 steps. But tonight there are 13!\nGet off on step 12.').setColor('#ffd76a'); rule();
        for (let s = 1; s <= 13; s++) g.fillStyle(s === 13 ? 0x1a0c14 : s % 2 ? 0x5a4a5a : 0x64546a, 1).fillRect(X(s) - 21, Y(s), 42, 412 - Y(s));
        const put = () => { me.setPosition(X(step), Y(step) + 2); top.clear(); eyes(top, X(13), Y(13) - 40, 7, 3.4, step / 12); }; put();
        const climb = n => () => {
            step += n; Sounds.step(0.4); put();
            if (step >= 13) { step = 13; put(); Sounds.boo(); sign.setText('Step THIRTEEN!\nIt says: go back down!').setColor('#ff8a7a'); K.wait(130, () => { step = 0; put(); rule(); menu(); }); return; } menu();
        };
        const menu = () => chooseMany('How many steps?', [['👟 1 step', climb(1)], ['👟👟 2 steps', climb(2)], ['👟👟👟 3 steps', climb(3)], ['🚪 Get off here!', () => {
            if (step !== 12) { Sounds.pop(); caption(step ? `This is only step ${step}.` : 'You have not started yet!', 140); menu(); return; }
            K.wipe(); Sounds.keyFound(); talk([[null, '*Creak.* Something on step thirteen says: "Oh. So close."'], [player, 'I counted right! And this door goes to the old school.']], school);
        }]]);
        menu();
    };

    // ---- 9. The class photo ----
    const school = () => { next(9); B.night = 0.4; makeTeacherTexture(scene); appearIn(scene, 'school', 1.5, 6.5, 1200); talk([[player, `This is ${TEACHER_NAME}'s class. There is an old photo on her desk!`]], () => { goal('📸 Look at the class photo'); addItem('school', '📸', photo, [4.5, 1.5]); }); };
    const photo = () => {
        goal(''); const g = K.open(), SL = [190, 290, 510, 610, 240, 560].map((x, i) => [x, i < 4 ? 270 : 372]); g.fillStyle(0xf2eee2, 1).fillRect(110, 60, 580, 340).fillStyle(0x6a6a5a, 1).fillRect(126, 76, 548, 308);
        K.who(400, 330, 'teacherTex', 2.6); const kids = ['kin2', 'boyTex', 'kidBossTex', 'kin2', 'boyTex', 'kidBossTex'].map((k, i) => { const s = K.who(SL[i][0], SL[i][1], k, 2.4, 1484 + (i > 3 ? 1 : 0)); s.slot = i; if (i > 2) s.setTint([0, 0, 0, 0xa8e0a8, 0xffd890, 0xb8c8ff][i]); s.setInteractive({ useHandCursor: true }); return s; });
        const head = K.text(400, 440, 'Look at the children. Remember where they are!', '22px'), lid = K.add(scene.add.rectangle(400, 230, 584, 344, 0x050308, 1).setAlpha(0), 1488), top = K.add(scene.add.graphics(), 1487); let round = 0, moved = [], open = false, t0 = 0;
        B.photo = { kids, get moved() { return moved; }, get open() { return open; } };
        kids.forEach(s => s.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); if (!open || gamePaused) return; if (!moved.includes(s)) { Sounds.pop(); head.setText('No, that one stood still. Look again!'); return; } open = false; round++; Sounds.coin(); t0 = fright.t + 60; head.setText(['', 'Yes! They are playing with you...', 'Right! One more time...', 'It is HER! She is hiding in the photo!'][round]); }));
        beginFright('bonusPhoto2', t => {
            const k = t - t0; if (round === 3) { top.clear(); eyes(top, moved[0].x + 6, moved[0].y - 73, 5, 3, K.ramp(k, -40, 20)); }
            if (open) return;
            if (round === 3) { if (k > 130) { endFright(); K.wipe(); caught(); } return; }
            lid.setAlpha(k > 190 && k < 235 ? 1 : 0);
            if (k === 192) { Sounds.breath(); head.setText('*Blink*'); }
            if (k === 210) {
                const a = kids[Math.floor(Math.random() * 6)];
                if (round < 2) { const b = Phaser.Utils.Array.GetRandom(kids.filter(q => q !== a && q.slot % 3 !== a.slot % 3)); [a.slot, b.slot] = [b.slot, a.slot]; for (const s of [a, b]) s.setPosition(...SL[s.slot]); moved = [a, b]; } else { a.setTexture('playerTex', 0).clearTint().setTint(BLUE).setScale(2.1); moved = [a]; }
            }
            if (k === 236) { open = true; head.setText(round < 2 ? 'Which child moved? Click!' : 'Who was NOT there before? Click!'); }
        });
    };
    const caught = () => {
        const w = B.twin; w.here = true; w.room = 'school'; standNear(w, 1); w.sprite.setTint(BLUE); Sounds.keyFound();
        talk([[player, 'I have got you! Why did you run away from me?'], [w, 'Every morning you look at me, and then you go away.'], [w, 'And I have to wait in the dark, until you come back.'], [player, 'I did not know that. We can share! You can come out at night, and I go out in the day.'], [w, 'Really? You promise? Then give me your hand.']], () => {
            if (soft) { bonusEnd(scene, 'TWO SUZYS', 'One for the day, and one for the night. 🌞🌙\nAnd every morning they say hello. 👋'); return; }
            beginFright('bonusHands', t => { blackWant = 1; if (t === 40) { closeText.setText('They hold hands. There is a bright light...'); Sounds.breath(); } if (t > 230) { closeText.setText(''); endFright(); home(); } });
        });
    };
    // Which one came home?
    const home = () => {
        B.twin.here = false; B.night = 0.25; appearIn(scene, 'flat', 3.5, 3.5, 1200); Object.assign(B.pup, { here: true, room: 'flat', gx: ROOMS.flat.x0 + 5.5, gy: 4.5 }); B.bark = 0;
        talk([[player, 'Home at last. Everything is good again.'], [player, `Hello, ${DOG_NAME}. Good boy. What is wrong? It is only me!`]], () => {
            B.bark = 1e9; dread(); const g = K.open(), top = K.add(scene.add.graphics(), 1488); K.who(400, 520, 'playerTex', 9); K.add(scene.add.rectangle(400, 345, 170, 56, 0xf2eee2), 1486); const badge = K.text(400, 345, '', '40px', '#2a2a32').setStroke('#f2eee2', 0);
            K.wait(560, () => bonusEnd(scene, rev('HELLO'), `Somebody came home. 🏠\nBut her badge says: ${rev(realNames(PLAYER_NAME))}. 🪞`), t => {
                if (t % 110 === 5 && t < 400) Sounds.woof(0.8);
                if (t === 10) caption(`${DOG_NAME} does not stop barking. Why?`, 150);
                if (t === 170) caption('Look at the badge...', 120);
                if (t >= 200 && t % 28 === 0) badge.setText(rev(realNames(PLAYER_NAME)).slice(0, Math.floor((t - 172) / 28)));
                if (t === 330) dread();
                top.clear(); const e = K.ramp(t, 340, 400); if (e) for (const x of [2, 6]) top.fillStyle(0x0a080c, e).fillRect(400 + x * 9 - 18, 520 - 34 * 9 + 2, 23, 32).fillStyle(eyeCol, e).fillCircle(400 + x * 9 - 7, 520 - 32 * 9 + 2, 7);
            });
        });
    };

    B.label = () => null; B.use = () => {};
    B.shut = to => B.step === 2 && ['street', 'alley', 'square'].includes(to) || B.step === 6 && to === 'square' ? null : 'Not now!';
    B.start = { coat, knock, balloon, stairs, school, work };          // for the tests
    B.draw = () => {
        const g = bonusG, s = player.sprite;
        if (B.no === 2) { if (player.gx !== B.px || player.gy !== B.py) s.setFlipX(!s.flipX); for (const o of cast) if (o.path.length) o.sprite.setFlipX(!o.sprite.flipX); }
        B.px = player.gx; B.py = player.gy;
        if (B.pup && B.pup.here) { const p = B.pup.sprite, bk = B.bark > 0 && B.t % 80 < 14; if (B.bark > 0) B.bark--; p.setFrame(bk ? 16 : 5); if (bk && B.t % 80 === 0 && p.visible) { Sounds.woof(1); floatText(scene, p.x, p.y - 40, 'WOOF!', '#ffd76a'); } }
        bal.setVisible(!!B.bal);
        if (B.bal) { const b = B.bal, h = B.hold, end = h && h.here ? h.sprite : null; b.x += (s.x + 46 - b.x) * 0.02; b.y += (s.y - 118 - b.y) * 0.02; const y = b.y + Math.sin(B.t / 26) * 6; bal.setPosition(b.x, y); g.lineStyle(2, 0xf0e8e8, 0.7); if (end) g.lineBetween(b.x, y + 18, end.x + 12, end.y - 30); else g.lineBetween(b.x, y + 18, b.x + Math.sin(B.t / 30) * 6, y + 78); }
        const c = T && player.room === 'market'; cart.setVisible(!!c); if (c) { const p = gridToWorld(T.gx, T.gy); cart.setPosition(p.x, p.y).setDepth(1308); }
    };
    B.run = () => {
        if (B.step === 2 && B.t % 160 === 0) for (const o of B.folk) { const R = ROOMS[o.room]; walkTo(o, R.x0 + 1.5 + Math.floor(Math.random() * (R.w - 3)), 3.5 + Math.floor(Math.random() * (R.h - 5))); }
        if (B.step === 6 && player.room === 'square') holder();
        if (B.step === 7) cartRun();
    };
    talk([[partner, `Good morning, ${PLAYER_NAME}! You are early today.`], [null, `(You are NOT ${PLAYER_NAME}. You are her reflection. Do not let ${PARTNER_NAME} notice!)`], [partner, 'You look different. Let me ask you something...']], () => ask(0));
}
