// ===========================
// BONUS CHAPTER 23: THE TINY HOUSE (8 terrifying ideas)
// ===========================
// Owner: "any more terrifying horror ideas", "do all of them in order":
//  1 the lift game (never look at the lady)   2 the copy of Cody   3 the X-ray
//  with one hand too many   4 the book about you   5 under the ice (keep
//  walking)   6 the baby monitor that knows where you are   7 the model house
//  (move tiny Suzy: she steps, the thing steps every second time)   8 the dark
//  that eats lights (3 matches push it back)
// The secret: it was all a toy house, and Kate was playing with it. The dark is
// her blanket: bedtime. On 🙂 (soft) no eyes and no dread sound.
// Room (room.js): lake. The others are old ones.

BONUS.push('The Tiny House');
BRIDGES.push(`Your shadow has a hat now. And in the hotel, the lift is waiting for ${PLAYER_NAME}...`);
const TINY = { w: 4, h: 3, suzy: [0, 2], thing: [3, 0], keys: [[2, 2], [1, 0], [3, 1]], door: [0, 0] };
// Where the thing goes: straight at tiny Suzy
function tinyChase([x, y], [sx, sy]) { const dx = sx - x, dy = sy - y; return Math.abs(dx) >= Math.abs(dy) && dx ? [x + Math.sign(dx), y] : [x, y + Math.sign(dy)]; }

function bonusTiny(scene) {
    const B = bonus, soft = !veryScary, LADY = { name: 'Lady', voice: { v: 'southern_english_female', rate: 0.78 } }, BOOK = { name: 'Book', voice: { v: 'norman', rate: 0.85 } },
        PHONE = { name: 'CodyPhone', voice: { v: 'ryan', rate: 1.05 } }, WHISPER = { ...DOLL_VOICE, name: 'Whisper' }, BIG_KATE = { name: 'BigKate', voice: KATE_VOICE };
    B.night = ultra() ? 0.68 : 0.5; B.quiet = true; B.no = 1; partner.here = true;
    appearIn(scene, 'lobby', 5.5, 5.5, 1200);
    B.hud = () => `🏠 ${B.no}/8${B.step === 9 ? `   🔑 ${B.keys}/3` : ''}`;
    const next = n => { B.no = n; updateHud(); goal(''); };
    const dread = () => { if (!soft) Sounds.dread(); };

    // ---- A picture close to your face ----
    let pic = [];
    const add = (o, depth) => { o.setScrollFactor(0).setDepth(depth); pic.push(o); bonusBits.push(o); return o; };
    const wipe = () => { dropBits(pic); pic = []; };
    const openPic = () => { wipe(); add(scene.add.rectangle(400, 300, 800, 600, 0x050308, 0.97), 1481); return add(scene.add.graphics(), 1482); };
    const eyes = (g, x, y, gap, r, a = 1) => { if (!soft) for (const k of [-1, 1]) g.fillStyle(ultra() ? 0xff6a5a : 0xffe9a8, a).fillCircle(x + k * gap, y, r); };
    const wait = (n, then, each) => beginFright('bonusWait', t => { if (each) each(t); if (t > n) { endFright(); then(); } });

    // ---- 1. The lift game ----
    const ORDER = ['4', '2', '5'];
    const press = i => chooseMany(`🛗 ${ORDER.map((n, k) => k < i ? n : '?').join('  ')}    Which button now?`, ['2', '3', '4', '5'].map(n => [n, () => {
        Sounds.click();
        if (n !== ORDER[i]) { caption('Wrong button. The order is four, two, five.', 150); press(0); } else if (i < 2) press(i + 1); else ladyIn();
    }]));
    const lift = (seen = 1) => {
        const g = openPic();
        g.fillStyle(0x4a4650, 1).fillRect(170, 60, 460, 350).fillStyle(0x5a5662, 1).fillRect(200, 60, 195, 350).fillRect(405, 60, 195, 350).fillStyle(0x2a2630, 1).fillRect(395, 60, 10, 350).fillStyle(0xffd76a, 1).fillRect(360, 72, 80, 26);
        add(scene.add.text(400, 85, '▲ 5', { fontSize: '20px', color: '#1a1618', fontStyle: 'bold' }).setOrigin(0.5), 1483);
        add(scene.add.sprite(310, 400, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(3.4), 1484);
        B.lady = add(scene.add.sprite(500, 402, 'kin0', 0).setOrigin(0.5, 0.95).setScale(4.6).setTint(0x56607a).setFlipX(true).setAlpha(seen), 1484);
        return add(scene.add.graphics(), 1485);
    };
    const ladyIn = () => {
        partner.here = false; const e = lift(0); Sounds.ring();
        wait(260, () => talk([[LADY, 'Which floor, dear?']], ask1), t => {
            if (t === 20) caption('Floor five. The doors open...', 120);
            if (t === 130) { dread(); caption('A lady gets in. Never look at her. Never talk to her.', 200); }
            B.lady.setAlpha(Phaser.Math.Clamp((t - 100) / 60, 0, 1)); if (t > 220) { e.clear(); eyes(e, 497, 400 - B.lady.displayHeight * 0.69, 9, 4); }
        });
    };
    const bad = again => () => { wipe(); tryAgain(scene, 'NEVER do that!', () => { lift(); again(); }); };
    const ask1 = () => choose('What do you do?', '👟 Look at my shoes', () => talk([[LADY, `Do I know you? Are you ${PLAYER_NAME}?`]], ask2), '👀 Look at her', bad(ask1));
    const ask2 = () => choose('What do you do?', '🤐 Say nothing', () => talk([[LADY, 'Hmm. What a very clever girl.']], () => { Sounds.ring(); wipe(); copy(); }), '💬 Say yes', bad(ask2));

    // ---- 2. The copy ----
    const copy = () => {
        next(2); partner.here = true; appearIn(scene, 'hospital', 5.5, 5.5, 1200);
        talk([[player, 'The lift went to the hospital? That is not possible!'], [partner, 'I will look in the ward. Wait here, I will be quick!']], () => {
            partner.here = false; Sounds.creak(0.2);
            wait(150, () => {
                B.copy = addCast('Copy', 'partnerTex', { v: 'ryan', rate: 0.82 }, 'hospital', 5.5, 1.5); walkTo(B.copy, ROOMS.hospital.x0 + 5.5, 4.5); Sounds.creak(0.2);
                talk([[B.copy, 'I am back. There is nothing in the ward.'], [player, 'That was quick. Wait, a phone is ringing!']], () => { Sounds.ring(); goal('📞 Answer the phone'); addItem('hospital', '📞', () => {
                    goal(''); dread();
                    talk([[PHONE, `${PLAYER_NAME}? It is ${PARTNER_NAME}. I am still in the ward!`], [PHONE, 'Who is that standing next to you?'], [player, 'I will ask him something. Only the real one knows.']], quiz);
                }, [2.5, 3.5]); });
            }, t => { if (t === 60) caption('One... two... three...', 90); });
        });
    };
    const quiz = () => chooseMany(`🤔 Ask ${PARTNER_NAME} something!`, [['🐶 Our dog\'s name?', () => liar('We do not have a dog. We have never had a dog.')], ['📖 Who do you read to?', () => liar('I cannot read. Why would I read?')], ['🌙 Our first dream?', () => liar('I do not dream. I only wait.')]]);
    const liar = words => talk([[B.copy, words], [player, `You are not ${PARTNER_NAME}!`], [B.copy, 'No. But I nearly was.']], () => {
        dread();
        wait(150, () => { B.copy.here = false; partner.here = true; Object.assign(partner, { room: 'hospital', gx: ROOMS.hospital.x0 + 5.5, gy: 2.5, path: [] }); talk([[partner, 'I am here! I ran as fast as I could. Is it really you?'], [player, 'It is really me. Come on, what is that machine over there?']], xray); },
            t => { const s = B.copy.sprite; s.setAlpha(Math.max(0, 1 - t / 130)).setTint(0x20202c); eyes(bonusG, s.x, s.y - 53, 4, 2.6, Math.max(0, 1 - Math.abs(t - 90) / 60)); });
    });

    // ---- 3. The X-ray ----
    const xray = () => { next(3); goal('🩻 Look at the X-ray machine'); addItem('hospital', '🩻', shot3, [7.5, 6.5]); };
    const bones = (g, more) => {
        const C = 0xd6ecff, L = (w, a, b, c, d, al = 0.9) => g.lineStyle(w, C, al).lineBetween(a, b, c, d);
        g.clear().fillStyle(0x0c1c2c, 1).fillRoundedRect(240, 60, 320, 330, 12).lineStyle(6, 0x4a6a8a, 1).strokeRoundedRect(240, 60, 320, 330, 12);
        g.fillStyle(C, 0.9).fillEllipse(400, 130, 62, 70).fillRect(382, 158, 36, 18).fillStyle(0x0c1c2c, 1).fillCircle(387, 130, 9).fillCircle(413, 130, 9).fillRect(388, 164, 24, 3);
        L(7, 400, 176, 400, 320); for (let i = 0; i < 5; i++) L(5, 400 - 40 + i * 4, 206 + i * 17, 400 + 40 - i * 4, 206 + i * 17);
        L(6, 345, 196, 455, 196); L(6, 345, 196, 325, 262); L(5, 325, 262, 330, 322); L(6, 455, 196, 475, 262); L(5, 475, 262, 470, 322); L(8, 372, 322, 428, 322); L(7, 376, 326, 372, 386); L(7, 424, 326, 428, 386);
        for (const [x, y] of [[330, 326], [470, 326]]) for (let i = -2; i < 3; i++) L(3, x, y, x + i * 5, y + 20);
        if (more > 0) { for (let i = 0; i < 5; i++) L(5, 452, 190, 436 - i * 2 + i * 9, 218 + (i % 4) * 4, more); L(8, 456, 188, 530, 150, more); L(8, 530, 150, 556, 90, more); }           // the hand that is not yours
    };
    const shot3 = () => {
        goal(''); openPic(); const g = add(scene.add.graphics(), 1483); Sounds.scrape();
        wait(420, () => choose('What do you do?', '🤝 Hold the hand', () => page('It is cold. But it gives you a piece of paper!'), '🏃 Pull away', () => page('It lets go. But it drops a piece of paper!')), t => {
            bones(g, Phaser.Math.Clamp((t - 190) / 90, 0, 1));
            if (t === 20) caption('It is a picture of your bones. One hand, two hands...', 150);
            if (t === 200) { dread(); caption('...THREE hands. One of them is on your shoulder.', 210); }
        });
    };
    const page = words => { Sounds.breath(); wait(190, () => { wipe(); talk([[player, 'There is nobody behind me. But look at this paper!'], [partner, `It says: ${PLAYER_NAME}, your book is ready. Come to the library.`]], book); }, t => { if (t === 1) caption(words, 170); }); };

    // ---- 4. The book about you ----
    const book = () => {
        next(4); partner.here = false; appearIn(scene, 'library', 4.5, 5.5, 1200);
        talk([[player, 'I know this library. This is the locked house!']], () => { goal('📖 Read your book'); addItem('library', '📖', () => {
            goal('');
            talk([[BOOK, `Today, ${PLAYER_NAME} pressed three buttons in the lift.`], [BOOK, 'Today, she met two partners, and only one was real.'], [player, 'This book is about ME. Who wrote it?'], [BOOK, 'Now she is standing in the library, and she is reading a book.'], [BOOK, 'She did not look up.']], up);
        }, [5.5, 2.5]); });
    };
    const up = () => choose('What do you do?', '👀 Look up', ceiling, '📖 Keep reading', () => talk([[BOOK, 'Good. Because something is looking down at her.']], ceiling));
    const ceiling = () => {
        const g = openPic(); Sounds.creak(0.4);
        wait(330, () => { wipe(); talk([[player, 'There was light all around the ceiling. Like the lid of a box!'], [player, 'I want to go outside. Now.']], ice); }, t => {
            const a = Phaser.Math.Clamp((t - 60) / 120, 0, 1) * Phaser.Math.Clamp((330 - t) / 60, 0, 1);
            g.clear().lineStyle(5, 0xffe9a8, a * 0.9).strokeRect(210, 160, 380, 240); if (t > 150) { g.fillStyle(0xffe9a8, a * 0.25).fillRect(213, 163, 374, 10 + (t - 150) / 8); }
            if (t === 20) caption('You look up. The ceiling is very dark...', 130);
            if (t === 170) { dread(); caption('It is OPENING. Just a little bit.', 150); }
        });
    };

    // ---- 5. Under the ice ----
    const under = scene.add.sprite(0, 0, 'itTex', 0).setOrigin(0.5, 0.95).setScale(1.3).setFlipY(true).setTint(0x142238).setAlpha(0.5).setDepth(6).setVisible(false), cracks = scene.add.graphics().setDepth(7);
    bonusBits.push(under, cracks);
    const ice = () => {
        next(5); B.night = 0.35; partner.here = false; appearIn(scene, 'lake', 1.5, 4.5, 1200); B.still = 0; B.crack = 0; B.lit = 0; B.ux = player.gx; B.uy = player.gy;
        talk([[player, 'The lake is frozen. I can walk to the other side.'], [player, 'Wait. Somebody is walking under the ice. Right under my feet!']], () => {
            B.step = 5; goal('🏮 Get the 3 lamps. KEEP WALKING, do not stand still!');
            for (const at of [[4.5, 1.5], [7.5, 7.5], [11.5, 2.5]]) addItem('lake', '🏮', () => {
                if (++B.lit < 3) { caption(`${3 - B.lit} more! Do not stop!`, 90); return; }
                B.step = 0; goal(''); Sounds.knock(1); talk([[null, '*Knock, knock, knock*'], [player, 'It is knocking on the ice from below. I am not staying here!']], monitor);
            }, at);
        });
    };
    const iceRun = () => {
        const moved = player.gx !== B.px || player.gy !== B.py; B.px = player.gx; B.py = player.gy;
        if (moved) { B.still = 0; return; }
        if (++B.still % 100 === 0) { B.crack++; Sounds.crash(); caption(['It knocks! The ice is cracking!', 'CRACK! Keep walking!'][Math.min(1, B.crack - 1)], 100); }
        if (B.crack >= 3) { B.crack = 0; B.still = 0; tryAgain(scene, 'SPLASH! So cold!', () => { appearIn(scene, 'lake', 1.5, 4.5); B.still = -60; }); }
    };
    const drawIce = () => {
        const on = player.room === 'lake'; under.setVisible(on); cracks.clear(); if (!on) return;
        B.ux += (player.gx - B.ux) * 0.06; B.uy += (player.gy - B.uy) * 0.06; const p = gridToWorld(B.ux, B.uy);
        under.setPosition(p.x, p.y + under.displayHeight * 0.9).setFrame(player.path.length ? 1 + Math.floor(B.t / 9) % 2 : 0).setFlipX(player.sprite.flipX);
        for (let i = 0; i < B.crack * 5; i++) { const a = i * 2.4, r = 18 + i * 5, q = player.sprite; cracks.lineStyle(2, 0xf0faff, 0.85).lineBetween(q.x, q.y, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.5); }
    };

    // ---- 6. The baby monitor ----
    const PLACES6 = { 'toy box': 'the toy box', cot: 'the cot', wardrobe: 'the wardrobe', dollhouse: 'the little doll house' };
    const monitor = () => {
        next(6); B.night = 0.5; appearIn(scene, 'nursery', 5.5, 5.5, 1200); B.looked = {};
        talk([[player, 'I ran, and now I am in the nursery. How did I get here?'], [player, 'That is an old baby monitor. It is still on!']], () => { goal('📟 Listen to the baby monitor'); addItem('nursery', '📟', () => {
            goal('');
            talk([[WHISPER, 'La la la, sleep little one, the night is long.'], [WHISPER, `Be quiet now. ${PLAYER_NAME} is listening.`], [player, 'Who is that? They can see me! There must be another one in this room.']], () => { B.step = 6; B.say = 200; goal('🔍 Find the other monitor'); });
        }, [4.5, 2.5]); });
    };
    const nearThing = () => spots.filter(S => S.room === 'nursery' && PLACES6[S.name]).sort((a, b) => spotDistance(a, player) - spotDistance(b, player))[0];
    const monitorRun = () => {
        if (++B.say % 330) return;
        const words = `${PLAYER_NAME} is standing next to ${PLACES6[nearThing().name]}.`; caption(`"${words}"`, 170); speak(WHISPER, words);
    };
    const look6 = S => {
        Sounds.creak(0.2);
        if (S.name !== 'dollhouse') { B.looked[S.name] = true; B.say = 0; const n = Object.keys(B.looked).length; const w = ['No, not in there.', 'Not there. You are getting colder.', 'Not there. Look at something small.'][n - 1]; caption(`"${w}"`, 150); speak(WHISPER, w); return; }
        B.step = 0; goal('');
        talk([[player, 'Here it is! A tiny monitor, inside the doll house.'], [player, 'And this doll house looks just like THIS house.'], [player, 'There is a tiny me in it. And something is in there with her!']], () => { next(7); tiny(); });
    };

    // ---- 7. The model house ----
    const X = c => 140 + c * 130 + 65, Y = r => 96 + r * 104 + 100;
    const tiny = () => {
        const g = openPic(), S = { suzy: [...TINY.suzy], thing: [...TINY.thing], got: [], turn: 0, over: 0 }; B.tiny = S;
        g.fillStyle(0x7a3b30, 1).fillTriangle(110, 92, 690, 92, 400, 22).fillStyle(0x6a4a34, 1).fillRect(130, 88, 540, 326);
        const COL = [0x5b6b52, 0x6a5368, 0x4f6272, 0x6e5a40];
        const me = add(scene.add.sprite(0, 0, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(1.5), 1486), it = add(scene.add.sprite(0, 0, 'itTex', 0).setOrigin(0.5, 0.95).setScale(0.8).setTint(soft ? 0x9a8ac0 : 0x14141e), 1485), top = add(scene.add.graphics(), 1487);
        const keys = TINY.keys.map(([c, r]) => add(scene.add.text(X(c) + 34, Y(r) - 24, '🔑', { fontSize: '22px', padding: { x: 4, y: 4 } }).setOrigin(0.5), 1484));
        add(scene.add.text(X(TINY.door[0]) - 40, Y(TINY.door[1]) - 28, '🚪', { fontSize: '30px', padding: { x: 4, y: 4 } }).setOrigin(0.5), 1484);
        const help = add(scene.add.text(400, 448, '', { fontSize: '20px', color: '#ffd76a', fontStyle: 'bold', align: 'center', stroke: '#000', strokeThickness: 5 }).setOrigin(0.5), 1486);
        const tell = () => help.setText(S.got.length < 3 ? `Click a room next to tiny ${PLAYER_NAME}. Get the 3 keys!\nThe other one moves every SECOND step.` : 'All 3 keys! Now go to the tiny door 🚪');
        const same = (a, b) => a[0] === b[0] && a[1] === b[1], reset = () => { Object.assign(S, { suzy: [...TINY.suzy], thing: [...TINY.thing], got: [], turn: 0, over: 0 }); keys.forEach(k => k.setVisible(true)); tell(); };
        const go = S.go = (c, r) => {
            if (S.over || gamePaused || Math.abs(c - S.suzy[0]) + Math.abs(r - S.suzy[1]) !== 1) return;
            S.suzy = [c, r]; S.turn++; Sounds.step(0.4);
            if (!same(S.suzy, S.thing) && S.turn % 2 === 0) S.thing = tinyChase(S.thing, S.suzy);
            if (same(S.suzy, S.thing)) { S.over = 1; Sounds.boo(); help.setText('It got tiny you! Try again...'); return; }
            const k = TINY.keys.findIndex(q => same(q, S.suzy)); if (k >= 0 && !S.got.includes(k)) { S.got.push(k); keys[k].setVisible(false); Sounds.coin(); }
            tell(); if (S.got.length === 3 && same(S.suzy, TINY.door)) { S.over = 100; Sounds.keyFound(); }
        };
        for (let c = 0; c < TINY.w; c++) for (let r = 0; r < TINY.h; r++) {
            g.fillStyle(COL[(c + r * 3) % 4], 1).fillRect(X(c) - 61, Y(r) - 98, 122, 98).fillStyle(0x3a2a20, 0.7).fillRect(X(c) - 61, Y(r) - 8, 122, 8);
            add(scene.add.zone(X(c), Y(r) - 49, 126, 100).setInteractive({ useHandCursor: true }), 1490).on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); go(c, r); });
        }
        tell(); me.setPosition(X(S.suzy[0]) - 12, Y(S.suzy[1])); it.setPosition(X(S.thing[0]) + 14, Y(S.thing[1]));
        beginFright('bonusTiny', t => {
            me.x += (X(S.suzy[0]) - 12 - me.x) * 0.2; me.y += (Y(S.suzy[1]) - me.y) * 0.2; it.x += (X(S.thing[0]) + 14 - it.x) * 0.12; it.y += (Y(S.thing[1]) - it.y) * 0.12;
            top.clear(); eyes(top, it.x, it.y - 68, 3, 2);
            if (S.over > 0 && S.over < 100 && ++S.over > 90) reset();
            if (S.over >= 100 && ++S.over > 150) { endFright(); eye(); }
        });
    };
    const eye = () => {
        const g = openPic(); dread();
        wait(430, () => { wipe(); talk([[player, 'There was a giant EYE at my window!'], [player, 'I looked into the little house. And somebody is looking into MINE!']], dark); }, t => {
            const o = Phaser.Math.Clamp((t - 110) / 80, 0, 1) * (t > 370 ? Math.max(0, 1 - (t - 370) / 40) : 1), look = Math.sin(t / 45) * 34;
            g.clear().fillStyle(0x4a3a30, 1).fillRect(190, 60, 420, 330);
            if (o > 0) { g.fillStyle(0xf6f0e4, 1).fillEllipse(400, 225, 380, 250 * o); if (o > 0.5) g.fillStyle(0x5a8a4a, 1).fillCircle(400 + look, 225, 74 * o).fillStyle(0x0a0a0a, 1).fillCircle(400 + look, 225, 34 * o).fillStyle(0xffffff, 0.9).fillCircle(420 + look, 200, 11); }
            g.fillStyle(0x050308, 1).fillRect(190, 40, 420, 60).fillRect(190, 350, 420, 60).fillStyle(0x7a5a3a, 1).fillRect(392, 100, 16, 250).fillRect(190, 217, 420, 14).lineStyle(16, 0x7a5a3a, 1).strokeRect(198, 100, 404, 250);
            if (t === 20) caption('It got dark outside your window. You turn around...', 110);
        });
    };

    // ---- 8. The dark that eats lights ----
    const LH = ROOMS.longhall; let match = null;
    const dark = () => {
        next(8); B.night = 0.35; partner.here = true; appearIn(scene, 'longhall', 6.5, 1.5, 1200); B.edge = -1;
        talk([[partner, 'There you are! Look behind you. The lamps are going out!'], [player, 'The dark is coming closer. It is eating the lights!'], [partner, 'I have only got three matches. The door has three locks!']], () => {
            B.step = 9; B.keys = 0; B.matches = 3; updateHud(); goal('🔑 Get 3 keys, then the door. Light a match to push the dark back!');
            match = bigButton(scene, 660, 540, '', () => { if (!canPlay() || B.step !== 9 || B.matches <= 0) return; B.matches--; B.edge = Math.max(-1, B.edge - 5); Sounds.sand(); floatText(scene, player.sprite.x, player.sprite.y - 80, '🔥'); showMatch(); }, { depth: 1500, w: 240, h: 60, color: 0x8a4a1e }); bonusBits.push(match); showMatch();
            for (const x of [9.5, 2.5, 11.5]) addItem('longhall', '🔑', () => { B.keys++; updateHud(); Sounds.coin(); if (B.keys === 3) goal('🚪 The door! Quick!'); }, [x, x === 2.5 ? 2.5 : 0.5]);
        });
    };
    const showMatch = () => match.label.setText(`🔥 Match (${B.matches})`);
    const darkRun = () => {
        B.edge += ultra() ? 0.0125 : 0.0095;
        if (player.gx - LH.x0 < B.edge - 0.2) { tryAgain(scene, 'So dark in here...', () => { appearIn(scene, 'longhall', 7.5, 1.5); B.edge = -1; B.matches = 3; showMatch(); }); }
    };
    const drawDark = () => {
        if (player.room !== 'longhall' || B.edge <= -1) return;
        const g = bonusG, q = (x, y, h) => { const p = gridToWorld(LH.x0 + x, y); return { x: p.x, y: p.y - h }; };
        for (let i = 0; i < 6; i++) { const e = Math.min(13.4, B.edge - i * 0.22 + Math.sin(B.t / 30 + i) * 0.08); if (e > -0.4) g.fillStyle(0x020104, 0.45).fillPoints([q(-0.4, 3.3, -6), q(-0.4, -0.3, 0), q(-0.4, -0.3, 135), q(e, -0.3, 135), q(e, 3.3, 40), q(e, 3.3, -6)], true).fillPoints([q(-0.4, -0.3, 135), q(e, -0.3, 135), q(e, 3.3, 50), q(-0.4, 3.3, 135)], true); }
        for (let i = 0; i < 4; i++) { const x = B.edge - 1.2 - i * 1.7, p = q(x, 0.6 + (i * 1.3) % 2, 40 + i % 2 * 18); if (x > 0 && (B.t + i * 60) % 210 > 14) eyes(g, p.x, p.y, 5, 2.6, 0.85); }
    };
    const bed = () => {
        B.step = 0; goal(''); match.setVisible(false); B.edge = -1; const g = openPic(); Sounds.creak(0.3);
        wait(200, () => talk([[BIG_KATE, `Time for bed, ${PLAYER_NAME}. Time for bed, ${PARTNER_NAME}.`], [BIG_KATE, 'I am putting the blanket over your house now, so you can sleep.'], [BIG_KATE, 'You were very brave today! Tomorrow we will play again.']], () => {
            wipe(); B.night = 0.3; appearIn(scene, 'nursery', 5.5, 5.5, 1500); partner.here = true;
            talk([[player, 'That was Kate! But why was she so BIG?'], [partner, 'Maybe she was not big. Maybe we were very, very small.'], [player, 'Then all of today was only a game in her doll house!'], [partner, 'And who is playing with the doll house now?']], () => bonusEnd(scene, `GOOD NIGHT, ${PLAYER_NAME.toUpperCase()}`, 'It was a toy house all along. 🏠\nBut in the little window, somebody just waved. 👋'));
        }), t => {
            const o = Phaser.Math.Clamp(t / 90, 0, 1); g.clear().fillStyle(0xf6f0e4, 1).fillEllipse(400, 235, 300, 170 * o); if (o > 0.5) g.fillStyle(0x5a8a4a, 1).fillCircle(400, 235, 52 * o).fillStyle(0x0a0a0a, 1).fillCircle(400, 235, 24 * o).fillStyle(0xffffff, 1).fillCircle(414, 218, 8);
            if (t === 100) caption('The door opens. And there it is again: the giant eye. But it is smiling.', 170);
        });
    };

    B.label = S => B.step === 1 && S.kind === 'lift' ? '🛗 Play the lift game' : B.step === 6 && S.room === 'nursery' && PLACES6[S.name] && !B.looked[S.name] ? '🔍 Look inside' : B.step === 9 && B.keys === 3 && S.kind === 'partydoor' ? '🚪 OPEN IT!' : null;
    B.use = S => { if (S.kind === 'lift') { B.step = 0; goal(''); press(0); } else if (S.kind === 'partydoor') bed(); else look6(S); };
    B.shut = () => 'Not now!';
    B.draw = () => { drawIce(); if (B.step === 9) drawDark(); };
    B.run = () => { if (B.step === 5) iceRun(); if (B.step === 6) monitorRun(); if (B.step === 9) darkRun(); };
    talk([[partner, 'Do you know the lift game? You press four, then two, then five.'], [partner, 'On floor five, a lady gets in. Never look at her, and never talk to her.'], [player, 'That is only a story. Come on, let us try it!']], () => { B.step = 1; goal('🛗 The lift. Remember: 4, 2, 5'); });
}
