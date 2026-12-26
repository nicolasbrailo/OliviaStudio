// ===========================
// BONUS CHAPTER 24: THE FOURTH FRIEND (7 more terrifying ideas)
// ===========================
// Owner: "do all of them in order" (the 7 ideas after the tiny house):
//  1 the music box that knows your song   2 the foggy mirror (wipe it, find the
//  missing letter)   3 the old video of you asleep   4 swap the toys (which one
//  moved while you blinked?)   5 the taxi that knows your house (only one sign
//  is spelled right)   6 the whispering forest (trees walk when you look the
//  other way)   7 the campfire: four friends, but only three came with you
// The secret: all of it was Suzy's imaginary friend from when she was four,
// who only wanted to be remembered. FRIEND_NAME is the owner's choice.
// Owner: "make a horror ending" = horror() + morning(), on 😱 / 💀 only; 🙂 keeps
// the cosy one, no eyes and no dread sound. Rooms (room.js): forest, camp.

BONUS.push('The Fourth Friend');
BRIDGES.push(`The next day, ${PLAYER_NAME} heard a little song. It came from the old toy shop...`);
const FRIEND_NAME = 'Lily';          // the owner's choice ("call them lily")

function drawTree(g, k = 1) {
    g.fillStyle(0x3a2c26, 1).fillRect(-6 * k, -52 * k, 12 * k, 52 * k).fillTriangle(-6 * k, -40 * k, -30 * k, -74 * k, -2 * k, -50 * k).fillTriangle(6 * k, -40 * k, 32 * k, -70 * k, 2 * k, -52 * k);
    for (const [x, y, r] of [[0, -84, 30], [-26, -76, 19], [27, -74, 20], [2, -106, 20]]) g.fillStyle(0x24403a, 1).fillCircle(x * k, y * k, r * k);
    g.fillStyle(0x2e5048, 1).fillCircle(-6 * k, -94 * k, 15 * k);
}

function bonusFriend(scene) {
    const B = bonus, soft = !veryScary, DRIVER = { name: 'Driver', voice: { v: 'danny', rate: 0.85 } }, TREES = { name: 'Trees', voice: { v: 'cori', rate: 0.75 } }, FRIEND_VOICE = { v: 'kristin', rate: 1 };
    if (!scene.textures.exists('friendTex')) makePersonTexture(scene, 'friendTex', { skin: '#efe6f6', hair: '#7ad0c0', shirt: '#e8c04a', pants: '#5a4a8a', sex: 'girl', age: 5 });
    B.night = ultra() ? 0.66 : 0.48; B.quiet = true; B.no = 1; partner.here = true;
    appearIn(scene, 'toyshop', 6.5, 4.5, 1200);
    B.hud = () => `🎵 ${B.no}/7${B.step === 6 ? `   🪵 ${B.wood}/4` : ''}`;
    const next = n => { B.no = n; updateHud(); goal(''); };
    const dread = () => { if (!soft) Sounds.dread(); };
    let pic = [];
    const add = (o, depth) => { o.setScrollFactor(0).setDepth(depth); pic.push(o); bonusBits.push(o); return o; };
    const wipe = () => { dropBits(pic); pic = []; };
    const openPic = () => { wipe(); add(scene.add.rectangle(400, 300, 800, 600, 0x050308, 0.97), 1481); return add(scene.add.graphics(), 1482); };
    const label = (x, y, s, size, col = '#ffd76a') => add(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 5 }).setOrigin(0.5), 1487);
    const wait = (n, then, each) => beginFright('bonusWait', t => { if (each) each(t); if (t > n) { endFright(); then(); } });
    const ramp = (t, a, b) => Phaser.Math.Clamp((t - a) / (b - a), 0, 1);

    // ---- 1. The music box ----
    const BOXES = ['workbench', 'old till', 'toy shelf'];
    B.open = {};
    const box = S => {
        B.open[S.name] = true; const n = Object.keys(B.open).length; Sounds.click();
        if (n === 1) { caption('A happy little song. Not this one.', 150); B.tune = 120; return; }
        if (n === 2) { caption('This box is empty. But it is still warm...', 150); Sounds.breath(); return; }
        B.step = 0; goal(''); dread();
        talk([[null, '♪ La, la la, la... ♪'], [player, 'I know this song! I made it up when I was four years old.'], [partner, 'So what?'], [player, 'I never told anybody. Not one person in the whole world.']], () => simon(4, '🎵 Play your own song', () => {
            talk([[player, 'There is a note in the box. It says: go home and look in the mirror.']], mirror);
        }));
    };

    // ---- 2. The foggy mirror ----
    const mirror = () => {
        next(2); partner.here = false; appearIn(scene, 'flat', 2.5, 3.5, 1200);
        talk([[player, 'My mirror is covered in fog. But nobody had a bath.']], () => { goal('🪞 Look in the mirror'); addItem('flat', '🪞', fog, [5.5, 2.5]); });
    };
    const fog = () => {
        goal(''); const g = openPic();
        g.fillStyle(0x7a5a3a, 1).fillRoundedRect(210, 40, 380, 370, 26).fillStyle(0x31465a, 1).fillRoundedRect(226, 56, 348, 338, 18);
        add(scene.add.sprite(370, 392, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(4), 1484);
        const who = add(scene.add.sprite(490, 392, 'friendTex', 0).setOrigin(0.5, 0.95).setScale(3.6).setAlpha(0), 1483); if (!soft) who.setTint(0x20202e);
        const words = label(400, 158, 'R_MEMBER ME', '34px', '#eaf4ff'), help = label(400, 446, '👆 Wipe the fog away!', '22px');
        let left = 0;
        for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
            left++; const f = add(scene.add.ellipse(270 + c * 87, 98 + r * 84, 118, 112, 0xc3d2de, 0.93), 1488).setInteractive({ useHandCursor: true }), off = () => { if (!f.fresh || gamePaused) return; f.fresh = false; left--; scene.tweens.add({ targets: f, alpha: 0, duration: 260 }); if (Sounds.ready('wipe', 90)) Sounds.sand(); };
            f.fresh = true; f.wipe = off; f.on('pointerdown', off).on('pointerover', off);
        }
        beginFright('bonusFog', t => {
            if (left > 0) return;
            help.setText(''); B.fogT = (B.fogT || 0) + 1; who.setAlpha(ramp(B.fogT, 60, 160));
            if (B.fogT === 70) { dread(); caption('Somebody small is standing behind you.', 160); }
            if (B.fogT > 250) { endFright(); letter(words, who); }
        });
    };
    const letter = (words, who) => chooseMany('Which letter is missing?', ['A', 'E', 'O', 'I'].map(l => [l, () => {
        if (l !== 'E') { Sounds.pop(); caption(`R${l}MEMBER ME? No...`, 120); letter(words, who); return; }
        words.setText('REMEMBER ME'); Sounds.scrape(); wait(190, () => { wipe(); talk([[player, 'Remember who? There is nobody behind me!'], [player, 'And now there is a video tape under the mirror.']], video); }, t => who.setAlpha(1 - ramp(t, 90, 150)));
    }]));

    // ---- 3. The old video ----
    const video = () => { next(3); goal('📼 Watch the old video'); addItem('flat', '📼', play, [1.5, 4.5]); };
    const play = () => {
        goal(''); const g = openPic();
        const you = add(scene.add.sprite(410, 300, 'youZ', 0).setOrigin(0.5, 0.5).setScale(2.6).setAngle(-90), 1484), top = add(scene.add.graphics(), 1486), time = label(520, 372, '', '20px', '#e8e8e8'); time.setDepth(1487);
        const hand = add(scene.add.text(300, 160, '👋', { fontSize: '34px', padding: { x: 6, y: 6 } }).setOrigin(0.5).setAlpha(0), 1485);
        const draw = (t, z) => {
            g.clear().fillStyle(0x4a3626, 1).fillRoundedRect(170, 50, 460, 370, 18).fillStyle(0x26364a, 1).fillRect(196, 76, 408, 318).fillStyle(0x0d1420, 1).fillRect(256, 110, 90, 90).lineStyle(4, 0x6a7a8a, 1).strokeRect(256, 110, 90, 90).fillStyle(0x34547a, 1).fillRoundedRect(300, 270 - z * 10, 230 + z * 20, 72 + z * 10, 8);
            top.clear().fillStyle(0x4a78a8, 0.95).fillRoundedRect(330, 300, 190 + z * 20, 46, 10).fillStyle(0x000000, 0.16); for (let y = 78; y < 394; y += 6) top.fillRect(196, y, 408, 2);
            you.setScale(2.6 + z * 0.5); time.setText(`● 03:${String(10 + Math.floor(t / 60)).padStart(2, '0')}`);
        };
        wait(400, () => choose('What do you do?', '⏸ Stop and look', look, '▶ Watch more', () => { caption('It comes even closer... and pulls up your blanket.', 200); wait(220, look, t => draw(400 + t, 1 + t / 220)); }), t => {
            draw(t, ramp(t, 160, 380));
            if (t === 20) caption('That is me. I am asleep!', 130);
            if (t === 170) { dread(); caption('It is coming closer. So WHO is holding the camera?', 210); }
        });
        const look = () => wait(330, () => { wipe(); talk([[player, 'It is so small! It was only watching over me.'], [player, 'Then there were toys on the floor. I have to go to the nursery!']], toys); }, t => { draw(700, 1); hand.setAlpha(ramp(t, 40, 110)); if (t === 60) caption('Look at the window! You can see a little hand in the glass.', 230); });
    };

    // ---- 4. Swap the toys ----
    const toys = () => {
        next(4); appearIn(scene, 'nursery', 5.5, 5.5, 1200);
        talk([[player, 'All the old toys are in a row on the shelf. Did that one just move?']], () => { goal('🧸 Look at the toys'); addItem('nursery', '🧸', shelf, [4.5, 2.5]); });
    };
    const shelf = () => {
        goal(''); const g = openPic(); let row = ['🧸', '🚗', '🪀', '🐘', '⚽', '🦖'], round = 0, moved = [], open = false, t0 = 0;
        g.fillStyle(0x6a4a30, 1).fillRect(100, 292, 600, 20).fillRect(100, 112, 600, 12).fillStyle(0x3a2c3a, 1).fillRect(110, 124, 580, 168);
        const head = label(400, 420, 'Look at the toys. Remember where they are!', '22px'), lid = add(scene.add.rectangle(400, 220, 640, 230, 0x050308, 1).setAlpha(0), 1488);
        const T = row.map((e, i) => add(scene.add.text(160 + i * 96, 262, e, { fontSize: '50px', padding: { x: 8, y: 8 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }), 1485));
        B.shelf = { T, get moved() { return moved; }, get open() { return open; } };
        T.forEach((x, i) => x.on('pointerdown', (p, lx, ly, e) => {
            if (e) e.stopPropagation(); if (!open || gamePaused) return;
            if (!moved.includes(i)) { Sounds.pop(); head.setText('No, that one did not move. Look again!'); return; }
            open = false; round++; Sounds.coin(); t0 = fright.t + 60; head.setText(['', 'Yes! They heard you. Look again...', 'Right! And one more time...', 'A rabbit! That one was NOT here before!'][round]);
        }));
        beginFright('bonusToys', t => {
            if (open) return;
            const k = t - t0;
            if (round === 3) { if (k > 130) { endFright(); wipe(); talk([[player, 'That rabbit was mine! I lost it when I was four.'], [player, 'There is a car outside. It is a taxi. I did not call a taxi.']], taxi); } return; }
            lid.setAlpha(k > 170 && k < 215 ? 1 : 0);
            if (k === 172) { Sounds.breath(); head.setText('*Blink*'); }
            if (k === 190) { if (round < 2) { const a = Math.floor(Math.random() * 6), b = (a + 1 + Math.floor(Math.random() * 5)) % 6; [row[a], row[b]] = [row[b], row[a]]; moved = [a, b]; } else { const a = 1 + Math.floor(Math.random() * 4); row[a] = '🐰'; moved = [a]; } T.forEach((x, i) => x.setText(row[i])); }
            if (k === 216) { open = true; head.setText(round < 2 ? 'Which toy moved? Click it!' : 'Which toy is NEW? Click it!'); }
        });
    };

    // ---- 5. The taxi ----
    const taxi = () => {
        next(5); const g = openPic(); let fork = 0;
        const signs = [['HOME', 'HOWE'], ['HOME', 'HONE'], ['HOME', 'H0ME']];
        const top = add(scene.add.graphics(), 1485); add(scene.add.sprite(270, 520, 'bossTex', 0).setOrigin(0.5, 0.95).setScale(6).setTint(0x1a1c28), 1483);
        const draw = t => {
            g.clear().fillStyle(0x10182a, 1).fillRect(120, 60, 560, 240);
            for (let i = 0; i < 7; i++) { const z = ((t * 0.012 + i / 7) % 1), y = 170 + z * z * 130; g.fillStyle(0xe8d890, 0.9).fillRect(400 - 3 - z * 5, y, 6 + z * 10, 4 + z * 18); }
            for (let i = 0; i < 6; i++) { const z = (t * 0.012 + i / 6) % 1, s = i % 2 ? 1 : -1; g.fillStyle(0x1c3a34, 1).fillTriangle(400 + s * (60 + z * 260) - 14 - z * 30, 180 + z * 110, 400 + s * (60 + z * 260) + 14 + z * 30, 180 + z * 110, 400 + s * (60 + z * 260), 160 - z * 90); }
            g.fillStyle(0x2a2420, 1).fillRect(100, 300, 600, 110).fillRect(100, 44, 600, 18).fillRect(104, 44, 18, 260).fillRect(678, 44, 18, 260).lineStyle(9, 0x14100e, 1).strokeCircle(280, 352, 52);
            top.clear().fillStyle(0x14100e, 1).fillRoundedRect(400, 66, 190, 50, 12).fillStyle(0x5a6a7a, 1).fillRoundedRect(407, 72, 176, 38, 9);
            for (const k of [-1, 1]) top.fillStyle(0xf4f0e0, 1).fillEllipse(495 + k * 32, 91, 34, t % 200 < 9 ? 3 : 18).fillStyle(soft ? 0x4a78a8 : 0x101010, 1).fillCircle(495 + k * 32 + Math.sin(t / 60) * 7, 91, t % 200 < 9 ? 1 : 7);          // he looks at you in the mirror
        };
        const road = (n, then) => wait(n, then, t => { draw(t); if (t % 60 === 0) Sounds.step(0.1); });
        const turn = () => { draw(fork * 40); choose(`🚕 Which sign is right?  (${fork + 1} of 3)`, ...Phaser.Utils.Array.Shuffle([[`➡️ ${signs[fork][0]}`, () => { Sounds.coin(); if (++fork < 3) road(110, turn); else road(130, there); }], [`➡️ ${signs[fork][1]}`, () => { Sounds.pop(); caption('That sign is spelled wrong. The road goes round in a circle!', 170); road(150, turn); }]]).flat()); };
        const there = () => { talk([[DRIVER, 'Here we are. That will be one happy memory, please.'], [{ name: 'SuzyTaxi', voice: MY_VOICE }, 'But this is not my house. This is a forest!'], [DRIVER, 'It is where you used to play. Somebody is waiting for you.']], () => { wipe(); forest(); }); };
        draw(0); road(150, () => talk([[DRIVER, `Good evening, ${PLAYER_NAME}. I am taking you home.`], [{ name: 'SuzyTaxi', voice: MY_VOICE }, 'How do you know my name? And I never told you where I live!'], [DRIVER, 'A little friend told me. Now help me to read the signs.']], turn));
    };

    // ---- 6. The whispering forest ----
    const W = ROOMS.forest, walkers = [];
    const forest = () => {
        next(6); B.night = 0.42; B.wood = 0; appearIn(scene, 'forest', 6.5, 8.5, 1200);
        [[1.5, 1.5], [6.5, 1.5], [11.5, 1.5], [1.5, 6.5], [11.5, 6.5]].forEach(([x, y]) => { const g = scene.add.graphics(); drawTree(g); bonusBits.push(g); walkers.push({ g, hx: W.x0 + x, hy: y, gx: W.x0 + x, gy: y, step: 0 }); });
        talk([[TREES, `${PLAYER_NAME}... ${PLAYER_NAME}, you came back...`], [player, 'The trees are talking! And did that one just take a step?'], [player, 'They only walk when I look the other way. I need wood for a fire!']], () => {
            B.step = 6; updateHud(); goal('🪵 Get 4 pieces of wood. LOOK at the trees and they stop!');
            for (const at of [[3.5, 2.5], [9.5, 2.5], [2.5, 7.5], [10.5, 7.5]]) addItem('forest', '🪵', () => { B.wood++; updateHud(); Sounds.coin(); if (B.wood === 4) { B.step = 0; goal(''); talk([[player, 'That is enough. I can see a light between the trees!'], [player, 'It is a campfire. And there are my friends!']], camp); } }, at);
        });
    };
    const treesRun = () => {
        for (const T of walkers) {
            const sx = (T.gx - player.gx) - (T.gy - player.gy), seen = Math.abs(sx) < 0.4 || (sx > 0) !== player.sprite.flipX, dx = player.gx - T.gx, dy = player.gy - T.gy, d = Math.hypot(dx, dy) || 1;
            T.walk = !seen && d > 0.6; if (!T.walk) continue;
            T.gx += dx / d * (ultra() ? 0.017 : 0.013); T.gy += dy / d * (ultra() ? 0.017 : 0.013); if (++T.step % 50 === 0) Sounds.step(0.25);
            if (d < 0.8) { tryAgain(scene, 'A tree gave you a hug!', () => { walkers.forEach(q => { q.gx = q.hx; q.gy = q.hy; }); appearIn(scene, 'forest', 6.5, 5.5); }); return; }
        }
        if (B.t % 400 === 0) { speak(TREES, `${PLAYER_NAME}, do you remember?`); caption(`"${PLAYER_NAME}... do you remember?"`, 150); }
    };
    const drawTrees = () => {
        for (const T of walkers) {
            const on = player.room === 'forest', p = gridToWorld(T.gx, T.gy); T.g.setVisible(on).setPosition(p.x, p.y).setDepth(100 + T.gx - W.x0 + T.gy).setAngle(T.walk ? Math.sin(B.t / 8) * 4 : 0);
            if (on && !soft && T.walk) for (const k of [-7, 7]) bonusG.fillStyle(ultra() ? 0xff6a5a : 0xffe9a8, 0.9).fillEllipse(p.x + k, p.y - 86, 6, 9);
        }
    };

    // ---- 7. The campfire ----
    const C = ROOMS.camp, SEATS = [[2.5, 5.5], [3.5, 3.5], [5.5, 2.5], [7.5, 1.5]];
    const camp = () => {
        next(7); B.night = 0.6; appearIn(scene, 'camp', 1.5, 7.5, 1200);
        const who = Phaser.Utils.Array.Shuffle([['Cody', 'partnerTex', { v: 'ryan', rate: 1.05 }, 'Once I read a book to some ghosts. They always said: again, again!'], ['Kate', 'kin2', KATE_VOICE, 'Once there was a girl inside a doll. She sang until somebody came.'], ['Max', 'boyTex', BOY_VOICE, 'Once my grandpa made a toy that could count. It never stopped looking for me.']]);
        who.splice(1 + Math.floor(Math.random() * 3), 0, ['Friend', 'friendTex', FRIEND_VOICE, 'Once there was a girl who had a best friend. Then she grew up, and she forgot.']);
        B.seats = who.map(([name, tex, voice, story], i) => { const o = addCast('Seat' + i, tex, voice, 'camp', ...SEATS[i]); o.sprite.setTint(0x141420); o.real = name; o.story = story; const p = gridToWorld(o.gx, o.gy); o.num = scene.add.text(p.x, p.y - 82, `${i + 1}`, { fontSize: '24px', color: '#ffd76a', fontStyle: 'bold', stroke: '#0a080c', strokeThickness: 6 }).setOrigin(0.5).setDepth(1310); bonusBits.push(o.num); return o; });
        talk([[player, 'Hello, everybody! It is so dark, I cannot see your faces.'], ...B.seats.map(o => [o, o.story]), [player, 'Good stories! One, two, three, four friends.'], [player, 'Wait. Only THREE came with me tonight. Cody, Kate and Max.']], () => { dread(); guess(); });
    };
    const guess = () => chooseMany('🔥 Who did NOT come with you?', B.seats.map((o, i) => [`${i + 1}`, () => {
        o.sprite.clearTint(); o.num.setVisible(false);
        if (o.real === 'Friend') reveal(o); else talk([[o, `It is only me, ${o.real === 'Cody' ? PARTNER_NAME : o.real === 'Max' ? BOY_NAME : DOLL_NAME}!`]], guess);
    }]));
    const reveal = o => {
        B.friend = o; Sounds.breath(); B.ears = true;
        wait(200, () => {
            B.seats.forEach(q => { q.sprite.clearTint(); q.num.setVisible(false); }); B.night = 0.35;
            talk([[o, 'Hello. You can see me again!'], [player, 'The song. The mirror. The video. The rabbit. That was all YOU?'], [o, 'You made me up when you were four. I was your very best friend.'], [o, 'Then you got big, and one day you did not see me any more.'], [o, 'I was not trying to scare you. I only wanted you to remember.']],
                () => choose('What do you do?', '🤗 A big hug', () => friends(o, 'I am so sorry! I will never forget you again.'), '🐰 Give the rabbit back', () => friends(o, 'Here is our rabbit. You looked after it for all this time!')));
        }, t => { if (t === 20) caption('The fire gets brighter. You have seen that face before...', 170); });
    };
    const friends = (o, words) => {
        Sounds.cheer(); B.seats.forEach(q => { q.dance = true; }); B.night = 0.2;
        talk([[player, words], [o, 'Can I come on your next adventure?'], [player, 'Of course you can! You are a detective now.'], ...(FRIEND_NAME ? [[player, `I remember now. Your name is ${FRIEND_NAME}!`]] : [[o, 'Do you still remember my name?'], [player, 'It is on the tip of my tongue. Give me one minute!']])],
            () => !soft ? horror() : bonusEnd(scene, 'THE FOURTH FRIEND', FRIEND_NAME ? `${FRIEND_NAME} was with you all along. 💛🐰\nAnd now nobody at the campfire is alone.` : 'Your friend was with you all along. 💛\nBut what was their name? 🐰'));
    };
    // Owner: "make a horror ending" (only on 😱 and 💀; 🙂 keeps the cosy one).
    // The fire goes out. If Suzy made up her friend, she made up ALL of them.
    const horror = () => {
        B.seats.forEach(q => { q.dance = false; });
        talk([[B.friend, 'There is just one more thing. You did not only make up ME.']], () => {
            const g = openPic(), top = add(scene.add.graphics(), 1486), words = label(400, 440, '', '32px', '#eaf4ff'), big = ultra(); pic[0].setAlpha(0);
            const crowd = [['itTex', 400, 1.9], ['crawlTex', 190, 2], ['crawlTex', 610, 2.7], ['clerkTex', 300, 2.7], ['kin0', 505, 2.7], ['mummyTex', 110, 2.2], ['teacherTex', 700, 2.4], ['partnerTex', 245, 2.4], ['friendTex', 455, 2.6]].filter(([k]) => scene.textures.exists(k))
                .map(([k, x, z]) => { const s = add(scene.add.sprite(x, 390, k, 0).setOrigin(0.5, 0.95).setScale(z).setTint(0x0a0a12).setAlpha(0), 1484); s.z0 = z; s.x0 = x; return s; });
            const write = (s, t, a) => { const n = Math.floor((t - a) / 9); if (t >= a && n <= s.length) { words.setText(s.slice(0, n)); if ((t - a) % 27 === 0) Sounds.scrape(); } };
            beginFright('bonusHorror', t => {
                B.fire = 1 - ramp(t, 30, 190); blackWant = t < 960 ? Math.min(1, ramp(t, 60, 220)) : 1; pic[0].setAlpha(0.97 * ramp(t, 120, 230));
                if (t === 20) caption('The fire goes out.', 170);
                if (t === 200) Sounds.breath();
                const a = ramp(t, 300, 420) * (1 - ramp(t, 940, 960)), near = 1 + ramp(t, 640, 940) * 0.45;
                g.clear().fillStyle(0x1c2440, a * 0.9).fillEllipse(400, 270, 760, 330).fillStyle(0x2a3558, a * 0.7).fillEllipse(400, 250, 560, 230);
                top.clear();
                crowd.forEach((s, i) => {                     // everybody you ever met, and they all open their eyes
                    s.setAlpha(a).setScale(s.z0 * near).setPosition(400 + (s.x0 - 400) * near, 390 + (near - 1) * 90);
                    const e = ramp(t, 440 + i * 22, 470 + i * 22) * a, high = { itTex: 0.8, crawlTex: 0.55, teacherTex: 0.73 }[s.texture.key] || 0.7, dx = s.texture.key === 'crawlTex' ? s.displayWidth * 0.3 : 2;
                    if (e > 0 && (t + i * 37) % 230 > 9) for (const k of [-1, 1]) top.fillStyle(big ? 0xff5a4a : 0xffe9a8, e).fillCircle(s.x + dx + k * 6 * near, s.y - s.displayHeight * high, 3.4 * near);
                });
                if (t === 310) Sounds.dread(); if (t === 640) Sounds.dread();
                if (t < 640) write(`YOU MADE US ALL UP, ${PLAYER_NAME.toUpperCase()}`, t, 420); else write('AND NOW WE ARE AWAKE', t, 660);
                if (t === 700) speak(TREES, 'And now we are awake.');
                if (t === 960) { words.setText(''); Sounds.ring(); }
                if (t < 1060) return;
                endFright(); wipe(); morning();
            });
        });
    };
    // A sunny morning. But her reflection does not go away when she does.
    const morning = () => {
        B.seats.forEach(q => { q.here = false; }); B.ears = false; B.night = 0.03; appearIn(scene, 'flat', 2.5, 3.5, 1500);
        talk([[player, 'My bed! The sun is shining. So it was only a dream.'], [player, 'I will just brush my hair, and then I will go to work.']], () => {
            const g = openPic(), top = add(scene.add.graphics(), 1486), twin = add(scene.add.sprite(400, 392, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(5), 1484), me = add(scene.add.sprite(330, 470, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(6).setTint(0x2a2430).setAlpha(0.96), 1488), big = ultra();
            wait(big ? 800 : 700, () => bonusEnd(scene, 'SHE IS AWAKE', `${PLAYER_NAME} went to work. 💼\nHer reflection stayed at home. 🪞👁️`), t => {
                g.clear().fillStyle(0x7a5a3a, 1).fillRoundedRect(230, 40, 340, 370, 26).fillStyle(t < 300 ? 0x8ab4cc : Phaser.Display.Color.GetColor(138 - 110 * ramp(t, 300, 520), 180 - 150 * ramp(t, 300, 520), 204 - 150 * ramp(t, 300, 520)), 1).fillRoundedRect(246, 56, 308, 338, 18);
                if (t === 20) caption('You smile at the mirror. The mirror smiles back.', 170);
                if (t > 200) { me.x -= 3.2; me.setFlipX(true).setFrame(1 + Math.floor(t / 9) % 2); if (t % 26 === 0 && t < 380) Sounds.step(0.3); }
                if (t === 210) caption('You go to work.', 120);
                if (t === 370) { Sounds.dread(); caption('Your reflection does not.', 190); }
                const e = ramp(t, 470, 540); top.clear();
                if (e) for (const x of [2, 6]) top.fillStyle(0x0a080c, e).fillRect(400 + x * 5 - 10, twin.y - 34.5 * 5 + 1, 13, 18).fillStyle(big ? 0xff5a4a : 0xffe9a8, e).fillCircle(400 + x * 5 - 4, twin.y - 33 * 5 + 2, 4.5);
                twin.setFrame(t > 560 && Math.floor(t / 24) % 2 ? FRAME.WAVE : 0);
                if (t === 560) caption('It is waving. But not at her. At YOU.', 200);
                if (big && t > 640) twin.setScale(5 + (t - 640) / 60);
            });
        });
    };
    const drawCamp = () => {
        if (player.room !== 'camp') return;
        const k0 = B.fire ?? 1, p = gridToWorld(C.x0 + 5, 5), g = bonusG, f = n => Math.sin(B.t / 7 + n) * 5; if (k0 <= 0) return;
        g.fillStyle(0xff8a2a, 0.95).fillTriangle(p.x - 18, p.y - 8, p.x + 18, p.y - 8, p.x + f(0), p.y - 8 - 44 * k0 + f(1) * k0).fillStyle(0xffd23a, 1).fillTriangle(p.x - 11, p.y - 8, p.x + 11, p.y - 8, p.x + f(2) * 0.7, p.y - 8 - 28 * k0 + f(3) * k0).fillStyle(0xfff2b8, 1).fillTriangle(p.x - 5, p.y - 8, p.x + 5, p.y - 8, p.x, p.y - 22);
        if (B.ears) { const s = B.friend.sprite; for (const k of [-6, 6]) g.fillStyle(0xf4eefa, 1).fillEllipse(s.x + k, s.y - 62, 8, 26).fillStyle(0xf0a8c0, 1).fillEllipse(s.x + k, s.y - 61, 4, 17); }
    };

    B.label = S => B.step === 1 && BOXES.includes(S.name) && !B.open[S.name] ? '🎵 Open the music box' : null;
    B.use = box;
    B.camp = camp;                   // so the tests can start at the campfire
    B.shut = () => 'Not now!';
    B.draw = () => { if (B.tune > 0) partyTune(B.tune--); drawTrees(); drawCamp(); };
    B.run = () => { if (B.step === 6 && player.room === 'forest') treesRun(); };
    talk([[partner, 'The song came from in here. Look, there are three music boxes!'], [player, 'Let us open them, one by one.']], () => { B.step = 1; goal('🎵 Open the 3 music boxes'); });
}
