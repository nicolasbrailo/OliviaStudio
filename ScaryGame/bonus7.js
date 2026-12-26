// ===========================
// BONUS CHAPTER 22: THE ELEVENTH SCARECROW (6 scary places)
// ===========================
// Owner: "do all of them in order" (the 6 ideas after the countdown doll):
//  1 museum of masks (find the one that breathes, 3 times)   2 the radio that
//  knows what you will do   3 the lighthouse (4 fuses; something in the sea is
//  nearer every time the light goes round)   4 the puppet theatre (copy the
//  dance, then cut your own strings)   5 the lost dog (barks at empty corners)
//  6 the scarecrow field (ten... count again: eleven... again: NINE)
// The secret that joins them: the tall dark figure from bonus 21 has followed
// you everywhere to give back the shadow you lost there. He is scarecrow 11.
// Rooms (room.js): museum, pier, theatre, field (open: true = no walls).
// The dog: assets/Dogs/Golden, loaded in game.js preload.

BONUS.push('The Eleventh Scarecrow');
BRIDGES.push('Ten... Ten what? Then somebody sent you a map with six crosses on it.');
const DOG_NAME = 'Pluto';                 // the owner's choice
const CROWS = [[1, 1], [4, 1], [7, 1], [10, 1], [2, 4], [6, 4], [10, 4], [1, 7], [5, 7], [9, 7], [8, 5]];       // the last one is number 11

function drawScarecrow(g, x, y, k = 1) {
    g.fillStyle(0x5a4028, 1).fillRect(x - 2 * k, y - 58 * k, 4 * k, 58 * k).fillRect(x - 24 * k, y - 44 * k, 48 * k, 4 * k);
    g.fillStyle(0x4f5f7a, 1).fillRect(x - 11 * k, y - 48 * k, 22 * k, 28 * k).fillRect(x - 22 * k, y - 47 * k, 12 * k, 8 * k).fillRect(x + 10 * k, y - 47 * k, 12 * k, 8 * k);
    g.fillStyle(0xd8b45a, 1); for (const q of [-24, 21]) for (let i = 0; i < 3; i++) g.fillRect(x + q * k, y - (48 - i * 4) * k, 5 * k, 2 * k);
    g.fillStyle(0xcdb48a, 1).fillCircle(x, y - 58 * k, 9 * k).fillStyle(0x1a1618, 1).fillCircle(x - 3.5 * k, y - 59 * k, 1.7 * k).fillCircle(x + 3.5 * k, y - 59 * k, 1.7 * k).fillRect(x - 4 * k, y - 54 * k, 8 * k, 1.5 * k);
    g.fillStyle(0x3a2a20, 1).fillEllipse(x, y - 65 * k, 28 * k, 7 * k).fillTriangle(x - 8 * k, y - 66 * k, x + 8 * k, y - 66 * k, x + 2 * k, y - 82 * k);
}

function bonusCrow(scene) {
    const B = bonus, soft = !veryScary, RADIO = { name: 'Radio', voice: { v: 'northern_english_male', rate: 0.9 } }, TALL_VOICE = { v: 'sam', rate: 0.8 };
    B.night = ultra() ? 0.66 : 0.5; B.quiet = true; B.place = 1; partner.here = true;
    appearIn(scene, 'museum', 5.5, 6.5, 1200);
    B.hud = () => `🗺️ ${B.place}/6`;
    const placeIs = n => { B.place = n; updateHud(); };
    const dread = () => { if (!soft) Sounds.dread(); };
    const keep = o => { bonusBits.push(o); return o; };

    // ---- 1. The museum of masks ----
    const masks = spots.filter(S => S.kind === 'mask').map((S, i) => {
        const p = gridToWorld(S.gx + 0.5, S.gy + 0.5), t = keep(scene.add.text(p.x, p.y - 62, ['👹', '🤡', '👺', '👽', '🎭', '👻'][i], { fontSize: '34px', padding: { x: 8, y: 8 } }).setOrigin(0.5).setDepth(1309));
        S.i = i; return t;
    });
    B.found = 0; B.alive = Math.floor(Math.random() * 6);
    const maskUse = S => {
        if (S.i !== B.alive) { Sounds.pop(); caption('Cold and still. It is only a mask.', 120); return; }
        B.found++; Sounds.breath();
        if (B.found < 3) { B.alive = (B.alive + 1 + Math.floor(Math.random() * 5)) % 6; caption(['', 'It was warm! But now another one is breathing...', 'It moved again! Look very closely.'][B.found], 180); return; }
        B.step = 2; goal('');
        beginFright('bonusMask', t => {
            const m = masks[S.i];
            if (t === 1) { caption('You lift the mask off the wall...', 110); Sounds.creak(0.2); }
            m.y -= t < 60 ? 0.4 : 0;
            if (t === 120) { dread(); caption(soft ? 'Nothing there. But something giggles.' : 'There are two eyes behind it.', 150); }
            if (!soft && t > 120 && t < 270) for (const k of [-6, 6]) bonusG.fillStyle(0xffe9a8, Math.min(1, (t - 120) / 40)).fillEllipse(m.x + k, m.y + 30, 7, t % 90 < 6 ? 2 : 10);
            if (t < 300) return;
            endFright(); m.setVisible(false);
            talk([[player, 'Somebody was hiding behind the masks. They ran away!'], [partner, 'Quick, let us go home and look at the map again.']], radio);
        });
    };

    // ---- 2. The radio ----
    const radio = () => {
        placeIs(2); partner.here = false; B.step = 3; appearIn(scene, 'flat', 2.5, 3.5, 1200);
        const dark = then => beginFright('bonusLamp', t => { if (t === 1) Sounds.click(); B.night = 0.75; if (t > 80) { endFright(); then(); } });
        talk([[player, 'Home again. Wait, who turned my radio on?']], () => { goal('📻 Listen to the radio'); addItem('flat', '📻', () => { goal('');
            talk([[RADIO, `Good evening. ${PLAYER_NAME} is standing next to the radio.`], [player, 'What? It is talking about me!'], [RADIO, 'And now the lamp goes out.']], () => dark(() => talk([[RADIO, 'And now somebody knocks at the door.']], () => {
                Sounds.knock(3);
                beginFright('bonusKnock', t => { if (t === 20) caption('Knock... knock... knock...', 120); if (t > 150) { endFright(); talk([[player, 'Stop it! How do you know all that?'], [RADIO, `${PLAYER_NAME} has two buttons. ${PLAYER_NAME} will press the red one.`]], buttons); } });
            })));
        }, [5.5, 3.5]); });
        const buttons = () => choose('📻 Which button?', '🔴 The red one', () => told('I told you so.'), '🔵 The blue one', () => told('I knew that. That is why I said red.'));
        const told = line => talk([[RADIO, line], [RADIO, `Now ${PLAYER_NAME} will drive to the lighthouse.`], [RADIO, 'There is something in the sea. It wants to meet you.'], [player, 'I am NOT going to the lighthouse!']], () => {
            beginFright('bonusDrive', t => { blackWant = 1; if (t === 40) closeText.setText('One hour later, at the lighthouse...'); if (t > 200) { closeText.setText(''); endFright(); sea(); } });
        });
    };

    // ---- 3. The lighthouse ----
    const L = ROOMS.pier, TURN = 480;
    const sprite = keep(scene.add.sprite(0, 0, soft ? 'kin2' : 'itTex', 0).setOrigin(0.5, 0.95).setScale(soft ? 1.5 : 1.35).setDepth(1311).setVisible(false));
    if (!soft) sprite.setTint(0x10101a);
    const sea = () => {
        placeIs(3); B.night = 0.5; B.have = 0; B.near = 0; B.turn = 0;
        partner.here = true; appearIn(scene, 'pier', 9.5, 3.5, 1200); goal('');
        talk([[partner, 'The lighthouse is nearly broken. It needs four new fuses.'], [player, 'Did you see that? There is something out there in the water.'], [partner, 'Every time the light goes round, it is nearer. Hurry!']], () => {
            B.step = 4; goal('🔌 Find 4 fuses before it gets here!');
            for (const at of [[1.5, 1.5], [5.5, 4.5], [2.5, 4.5], [7.5, 0.5]]) addItem('pier', '🔌', () => { B.have++; Sounds.coin(); if (B.have < 4) caption(`${4 - B.have} more!`, 80); else lightOn(); }, at);
        });
    };
    const seaRun = () => {
        B.turn++;
        if (B.turn % TURN === 0) {
            B.near++; Sounds.sand();
            if (B.near >= 6) { B.near = 1; tryAgain(scene, 'SPLASH! It got you wet!', () => appearIn(scene, 'pier', 9.5, 3.5)); return; }
            if (B.near === 4) caption('It is very close now!', 130);
        }
    };
    const lightOn = () => {
        B.step = 5; goal(''); B.night = 0.2; Sounds.cheer();
        talk([[partner, 'The light is bright again! And the sea is empty.'], [player, 'Then why are there wet footprints on the pier?'], [player, 'It came out of the water. And it went that way, to the old theatre.']], theatre);
    };
    const drawSea = () => {
        const g = bonusG, t = B.t, at = (x, y) => gridToWorld(L.x0 + x, y);
        for (let i = 0; i < 46; i++) { const p = at(-9 + (i * 47 % 85) / 10, -3 + (i * 29 % 120) / 10); g.fillStyle(0x4a7a9a, 0.35).fillEllipse(p.x + Math.sin(t / 40 + i) * 10, p.y, 34, 3); }
        const lamp = at(11.5, 0.5), a = B.step === 5 ? 0 : (B.turn % TURN) / TURN * Math.PI * 2, tip = at(-8, 3 + Math.sin(a) * 11), seen = B.step === 5 ? 0 : Math.max(0, Math.cos(a));
        if (seen > 0) g.fillStyle(0xfff2b8, 0.13 * seen + 0.04).fillTriangle(lamp.x, lamp.y - 112, tip.x - 40, tip.y - 70, tip.x + 40, tip.y + 70);
        g.fillStyle(0xfff2b8, 0.9).fillCircle(lamp.x, lamp.y - 112, 9);
        const p = at(-7.6 + B.near * 1.35, 3), bob = Math.sin(t / 30) * 3;
        sprite.setVisible(B.step === 4).setPosition(p.x, p.y + 30 + bob).setAlpha(0.12 + 0.88 * Math.min(1, seen * 2)).setCrop(0, 0, sprite.width, sprite.height * 0.62);
        if (B.step === 4) { g.fillStyle(0x6a9aba, 0.5 * seen + 0.1).fillEllipse(p.x, p.y + 2, 46, 8); if (!soft) for (const k of [-1, 1]) g.fillStyle(ultra() ? 0xff6a5a : 0xffe9a8, 0.9).fillCircle(p.x + k * 4.6, sprite.y - sprite.displayHeight * 0.8, 2.2); }
        if (B.step === 5) for (let i = 0; i < 6; i++) { const f = at(0.6 + i * 1.8, 2.6 + (i % 2) * 0.5); g.fillStyle(0x9fd0ff, 0.45).fillEllipse(f.x, f.y, 12, 6); }
    };

    // ---- 4. The puppet theatre ----
    const theatre = () => {
        placeIs(4); B.step = 6; B.night = 0.45; appearIn(scene, 'theatre', 5.5, 6.5, 1200); goal('');
        B.pup = [['playerTex', 3.5], ['partnerTex', 6.5]].map(([tex, x]) => { const p = gridToWorld(ROOMS.theatre.x0 + x, 1.5); return keep(scene.add.sprite(p.x, p.y - 18, tex, 0).setOrigin(0.5, 0.95).setScale(1.25).setDepth(1308)); });
        talk([[partner, 'Look at the puppets on the stage. They are us!'], [player, 'They want to dance. I think we have to play their song.']], () => simon(4, '🎵 The puppets\' song', () => {
            B.step = 7; dread();
            talk([[partner, 'They bowed! But who is pulling their strings?'], [player, 'Nobody. The strings go up and up, into the dark.'], [player, 'Wait. There are strings on MY arms too!']], () => { goal('✂️ Get the scissors!'); addItem('theatre', '✂️', () => {
                B.step = 8; goal(''); Sounds.click();
                talk([[null, '*Snip!*'], [partner, 'You are free! Did you hear that? Something is walking on the roof.'], [player, 'And there is a dog barking outside. Come on!']], dog);
            }, [9.5, 6.5]); });
        }));
    };
    const drawTheatre = () => {
        B.pup.forEach((s, i) => {
            s.setVisible(player.room === 'theatre').setAngle(Math.sin(B.t / 24 + i) * 5).setFrame(player.path.length ? 1 + Math.floor(B.t / 9) % 2 : Math.floor(B.t / 60 + i) % 3 === 0 ? FRAME.WAVE : 0);
            if (s.visible) for (const k of [-14, 0, 14]) bonusG.lineStyle(1.5, 0xe8e0d0, 0.6).lineBetween(s.x + k, s.y - (k ? 34 : 62), s.x + k * 0.6, s.y - 230);
        });
        if (B.step === 7 && player.room === 'theatre') for (const o of [player.sprite, partner.sprite]) for (const k of [-13, 13]) bonusG.lineStyle(2, 0xff9a9a, 0.75).lineBetween(o.x + k, o.y - 32, o.x + k * 0.5, o.y - 420);
    };

    // ---- 5. The lost dog ----
    let pup = null;
    const WALKS = { street: [[10.5, 2.5], 'alley', 'Nothing. But the floor is wet here.'], alley: [[8.5, 6.5], 'square', 'Nothing. Only a piece of straw.'], square: [[9.5, 8.5], null, 'More straw. And a big, long footprint.'] };
    const dog = () => {
        placeIs(5); B.step = 9; B.night = 0.5; appearIn(scene, 'street', 2.5, 4.5, 1200);
        pup = B.pupDog = addCast('Dog', 'dogGolden', RADIO.voice, 'street', 4.5, 4.5, { speed: 0.05, dog: true }); pup.sprite.setOrigin(0.5, 0.9); B.sniffed = {};
        talk([[partner, 'Oh, a dog! He is all alone.'], [player, `There is a name on his collar. It says ${DOG_NAME}. Good boy, ${DOG_NAME}!`], [player, 'He is not looking at us. He is barking at that corner.'], [partner, 'There is nothing in the corner. Is there?']], () => { B.step = 10; sniff(); });
    };
    const sniff = () => {
        const [at, , words] = WALKS[player.room], room = player.room, to = WALKS[room][1];
        Object.assign(pup, { room, here: true, path: [] }); standNear(pup, 1); walkTo(pup, ROOMS[room].x0 + at[0] - 1, at[1]);
        goal('🐾 Look at the empty corner');
        addItem(room, '❔', () => {
            Sounds.breath(); goal('');
            talk([[player, words]], () => {
                if (to) { goal(`🐾 ${DOG_NAME} runs on! ${ROOMS[to].name}`); B.next = to; pup.path = []; const K = ROOMS[room].links[to]; walkTo(pup, ROOMS[room].x0 + K.x, K.y); return; }
                talk([[partner, 'Straw, and wet feet. What has got feet AND straw?'], [player, 'The last cross on the map is a field. With scarecrows in it.']], field);
            });
        }, at);
    };
    const drawDog = () => {
        if (!pup) return;
        const s = pup.sprite, sit = !pup.path.length, bark = B.step === 10 && !B.next && sit && B.t % 90 < 14;
        s.setFrame(!sit ? 2 + Math.floor(B.t / 7) % 3 : bark ? 16 : B.wag ? (B.t % 20 < 10 ? 1 : 6) : 5);
        if (bark && B.t % 90 === 1 && s.visible && !gamePaused) { Sounds.woof(1); floatText(scene, s.x, s.y - 40, 'WOOF!', '#ffd76a'); }
    };

    // ---- 6. The scarecrow field ----
    const crowG = CROWS.map(([x, y], i) => { const g = keep(scene.add.graphics().setDepth(100 + x + y + 1).setVisible(false)), p = gridToWorld(ROOMS.field.x0 + x + 0.5, y + 0.5); drawScarecrow(g, p.x, p.y, i === 10 ? 1.12 : 1); return g; });
    const showCrows = n => crowG.forEach((g, i) => g.setVisible(i < n));
    const field = () => {
        placeIs(6); B.step = 11; B.night = 0.42; B.next = null; appearIn(scene, 'field', 6.5, 8.5, 1200); goal(''); showCrows(10);
        Object.assign(pup, { room: 'field', here: true, follow: true, path: [], delay: 0 }); standNear(pup, 2);
        talk([[partner, 'What a creepy field. How many scarecrows are there?']], () => { B.step = 12; goal('🌽 Count them! Then go to the old sign'); });
    };
    // Owner: "and you count the scarecrows again and theres 9": 10, 11, then 9.
    // The two that are missing stand right behind you.
    const COUNTS = { 12: 10, 13: 11, 14: 9 };
    const count = () => {
        const right = COUNTS[B.step], no = () => { Sounds.pop(); caption('Hmm, count again.', 110); };
        chooseMany('🌽 How many scarecrows?', [9, 10, 11, 12].map(n => [`${n}`, n === right ? { 10: ten, 11: eleven, 9: nine }[n] : no]));
    };
    const cloud = (words, change, then) => beginFright('bonusBlink', t => {
        blackWant = t < 130 ? 1 : 0;
        if (t === 20) caption(words, 110);
        if (t === 90) { change(); Sounds.step(0.4); }
        if (t > 190) { endFright(); then(); }
    });
    const ten = () => {
        goal(''); B.step = 0;
        talk([[player, 'Ten. Just like the number on the doll!']], () => cloud('A cloud goes over the moon.', () => showCrows(11), () => talk([[partner, 'That was dark! Um, can you count them again, please?']], () => { B.step = 13; goal('🌽 Count them again...'); })));
    };
    const eleven = () => {
        goal(''); B.step = 0; dread();
        talk([[player, 'Eleven. There are ELEVEN now.'], [partner, 'That cannot be right. One of them was not there before!']], () => cloud('Another cloud. Something is walking...', () => showCrows(9), () => talk([[partner, 'Count them one more time. Quickly!']], () => { B.step = 14; goal('🌽 Count them one more time...'); })));
    };
    const nine = () => {
        goal(''); B.step = 0; dread();
        talk([[player, 'Nine. Now there are only NINE.'], [partner, 'So two of them are gone. But where did they go?']], () => beginFright('bonusBehind', t => {
            blackWant = t < 150 ? 0.9 : 0;
            if (t === 30) caption('Do not turn around...', 110);
            if (t === 90) {                  // one on each side, right behind you
                const X = ROOMS.field.x0; Object.assign(player, { gx: X + 7.5, gy: 6.5, path: [], goal: null }); placeSprite(player);          // the middle, so that you can see them
                Object.assign(partner, { gx: X + 7.5, gy: 7.5, path: [] }); Object.assign(pup, { gx: X + 6.5, gy: 7.5, path: [] });
                [[9, -1], [10, 1]].forEach(([i, side]) => { const p = gridToWorld(ROOMS.field.x0 + CROWS[i][0] + 0.5, CROWS[i][1] + 0.5); crowG[i].setVisible(true).setPosition(player.sprite.x + side * 50 - p.x, player.sprite.y - 12 - p.y).setDepth(player.sprite.depth - 0.4); });
                Sounds.breath();
            }
            if (t > 220) { endFright(); talk([[partner, 'They are right BEHIND you!'], [player, 'One of them is only straw. But the other one is breathing.']], which); }
        }));
    };
    const which = () => choose('Which one do you touch?', '👈 The left one', () => { Sounds.pop(); talk([[player, 'Only straw. So it has to be the other one...']], which); }, '👉 The right one', touch);
    const touch = () => {
        B.step = 15; goal(''); Sounds.breath();
        beginFright('bonusEleven', t => {
            blackWant = t < 200 ? 0.8 : 0;
            if (t === 20) caption('You touch its hand. It is warm.', 130);
            if (t === 170) { dread(); showCrows(9); B.tall = addCast('Tall', 'itTex', TALL_VOICE, 'field', 9.5, 5.5); B.tall.sprite.setTint(soft ? 0x8a94b0 : 0x3a3a4e); }
            if (t > 260) { endFright(); meet(); }
        });
    };
    const meet = () => {
        const T = B.tall; pup.follow = false; B.wag = true; Sounds.woof(1.3);
        talk([[T, 'Please do not run away. I have been behind you for such a long time.'], [player, 'It was YOU! Behind the mask, in the sea, and in all of my photos!'], [T, 'You lost something in the long corridor. I only wanted to give it back.'], [T, 'Here it is. It is your shadow.']], () => {
            const sh = keep(scene.add.sprite(0, 0, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(1.5).setTint(0).setAlpha(0).setDepth(60).setAngle(62)); B.mine = sh; Sounds.keyFound();
            talk([[player, 'My shadow! You followed me through the sea, only for that?'], [T, 'I tried to tell you on the radio. But everybody always runs from me.'], [partner, `Look, ${DOG_NAME} likes you. Dogs always know who is kind.`], [T, `${DOG_NAME} is my dog! I was looking for him too.`], [player, 'Thank you, number eleven. We will come and visit you!'], [T, `Take ${DOG_NAME} with you, ${PLAYER_NAME}. He is very good at finding things.`]],
                () => { store.set('pluto', true); bonusEnd(scene, 'NUMBER ELEVEN', 'You have your shadow back! 👤\nBut wait... why is your shadow wearing a hat? 🎩\n🐶 Pluto comes with you now, in the big story too!'); });
        });
    };
    const drawField = () => {
        const g = bonusG;
        if (B.tall && B.tall.sprite.visible) { const s = B.tall.sprite, y = s.y - s.displayHeight * 0.93; g.fillStyle(0x4a3626, 1).fillEllipse(s.x, y, 46, 10).fillTriangle(s.x - 14, y - 2, s.x + 14, y - 2, s.x + 4, y - 30); for (const k of [-5, 5]) g.fillStyle(0xffe9a8, 0.9).fillCircle(s.x + k, s.y - s.displayHeight * 0.8, 2.4); }
        if (B.mine) { const a = Math.min(0.6, B.mine.alpha + 0.01); B.mine.setAlpha(a).setPosition(player.sprite.x, player.sprite.y).setFrame(player.sprite.frame.name); g.fillStyle(0x000000, a).fillTriangle(player.sprite.x + 62, player.sprite.y - 46, player.sprite.x + 70, player.sprite.y - 24, player.sprite.x + 88, player.sprite.y - 44); }
    };

    B.label = S => B.step === 1 && S.kind === 'mask' ? '✋ Is it breathing?' : B.step >= 12 && B.step <= 14 && S.kind === 'sign' ? '🔢 I counted them!' : null;
    B.use = S => ({ mask: maskUse, sign: count}[S.kind])(S);
    B.shut = to => B.step === 10 && to === B.next ? null : B.step === 10 ? (B.next ? `${DOG_NAME} went the other way!` : 'First we look at that corner.') : 'Not now!';
    B.draw = () => {
        if (B.step === 1) masks.forEach((m, i) => m.setScale(i === B.alive ? 1 + Math.sin(B.t / 28) * [0.12, 0.09, 0.065][B.found] : 1));
        sprite.setVisible(false);
        if (player.room === 'pier') drawSea();
        if (B.pup) drawTheatre();
        drawDog();
        if (player.room === 'field') drawField();
    };
    B.run = () => {
        if (B.step === 4 && player.room === 'pier') seaRun();
        if (B.step === 10 && B.next && player.room === B.next) { B.next = null; sniff(); }
    };
    talk([[partner, 'The first cross on the map is this old museum.'], [player, 'Six masks. And one of them... is breathing.']], () => { B.step = 1; goal('🎭 Find the mask that breathes'); });
}
