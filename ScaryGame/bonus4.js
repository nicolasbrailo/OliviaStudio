// ===========================
// BONUS CHAPTER 19: THE HOTEL WITH NO ROOM 13
// ===========================
// Owner: "i like it add it to the extra chapter and the game is called beyond".
// A free night in a hotel. The lift stops on floor 13, which is not there.
// Two puzzle rooms (upside down: riddles; rain: three taps) give 2 keys, they
// open the door with YOUR name, your suitcase is inside. Before the clock
// strikes one! The hotel man is stuck too: nobody ever said "thank you" to him
// (the guest book is full of complaints: that is the hint). At the end the lift
// has a new button: BEYOND. Rooms (room.js): lobby, floor13, ceiling, rainroom,
// myroom. Same engine as bonus.js.

BONUS.push('The Hotel, Floor 13');
BRIDGES.push('A letter came: you won a free night in a hotel! But who sent it?');
const CLERK_NAME = 'Estaban';          // the hotel man, the owner's choice
const HOTEL_TIME = 60 * 60 * 4;     // frames from twelve to one o'clock (only while you can move)

function bonusHotel(scene) {
    const B = bonus, CLERK_VOICE = { v: 'alan', rate: 0.95 }, H = {};
    if (!scene.textures.exists('clerkTex')) makePersonTexture(scene, 'clerkTex', { skin: '#dfe3ea', hair: '#22222a', shirt: '#8a2432', pants: '#1c1c24', sex: 'boy', age: 50 });
    B.night = 0.3; B.keys = 0; B.time = HOTEL_TIME; B.pulled = 0; B.taps = [1, 1, 1]; B.wet = 1;
    partner.here = true;
    appearIn(scene, 'lobby', 5.5, 5.5, 1200);
    const clerk = addCast('Hotel man', 'clerkTex', CLERK_VOICE, 'lobby', 2.5, 2.5);
    const clock = () => { const m = Math.min(59, Math.floor((1 - B.time / HOTEL_TIME) * 60)); return `12:${m < 10 ? '0' : ''}${m}`; };
    B.hud = () => B.step === 2 ? `🕐 ${clock()}   🔑 ${B.keys}/2` : '🏨 Hotel';

    // ---- Things hanging from the ceiling, and the riddles ----
    const RIDDLES = [['clock', 'It has two hands, but it cannot clap.'], ['chair', 'It has four legs, but it cannot walk.'], ['piano', 'It has many keys, but it cannot open a door.']];
    const EMOJI = { clock: '🕰️', chair: '🪑', piano: '🎹', teddy: '🧸', teapot: '🫖' };
    for (const S of spots.filter(q => q.kind === 'hang')) {
        const F = ROOMS.ceiling.furn.find(f => f.name === S.name), w = gridToWorld(ROOMS.ceiling.x0 + F.x + 0.5, F.y + 0.5);
        H[S.name] = scene.add.text(w.x, w.y - 104, EMOJI[S.name], { fontSize: '36px', padding: { x: 8, y: 8 } }).setOrigin(0.5).setAngle(180).setDepth(1309);
        bonusBits.push(H[S.name]);
    }
    const riddle = () => goal(`🙃 "${RIDDLES[B.pulled][1]}" Pull it down!`);
    const gotKey = then => { B.keys++; updateHud(); Sounds.keyFound(); floatText(scene, player.sprite.x, player.sprite.y - 80, '🔑', '#ffd76a'); then(); };
    const floorGoal = () => goal(B.keys === 2 ? `🧳 Open the door that says ${PLAYER_NAME}!` : `🔑 Find ${2 - B.keys} key${B.keys ? '' : 's'} behind the doors`);
    const enter = (room, x, y) => { Sounds.creak(0.25); appearIn(scene, room, x, y, 500); };

    const USE = {
        hotelbook: ['📖 Read', () => { B.read = true; talk([[player, `There is my name, ${PLAYER_NAME}! I checked in one hundred years ago.`], [player, 'And I never checked out!'], [partner, 'Look what the guests wrote. My bed was too hard. The soup was cold.'], [partner, 'A hundred years, and nobody wrote one kind word to him.']]); }],
        hotelmirror: ['🪞 Look', () => talk([[player, 'I can see me, and I can see you.'], [partner, `But ${CLERK_NAME} is standing right there. Where is HE?`]])],
        lift: ['🛗 Go up', () => goUp()],
        upsidedoor: ['🚪 Go in', () => { enter('ceiling', 4.5, 6.5); if (B.pulled < 3) { riddle(); if (!B.sawUp) { B.sawUp = true; talk([[partner, 'Everything is on the ceiling!'], [player, 'There is a riddle on the wall. I have to pull the right thing down.']], riddle); } } }],
        raindoor: ['🚪 Go in', () => { enter('rainroom', 4.5, 6.5); if (B.taps.some(Boolean)) { goal('🚰 Turn all 3 taps off'); if (!B.sawRain) { B.sawRain = true; talk([[player, 'It is raining INSIDE the room!'], [partner, 'There are three taps. But they are joined together, so be clever.']], () => goal('🚰 Turn all 3 taps off')); } } }],
        mydoor: [`🚪 ${PLAYER_NAME}`, () => {
            if (B.keys < 2) { Sounds.knock(1); caption(`${PLAYER_NAME}. That is your own name! The door has two locks.`, 170); return; }
            enter('myroom', 3.5, 4.5); goal('');
            talk([[player, 'This is my bedroom. It is exactly like my bedroom at home!'], [partner, 'And there is your suitcase!']], () => { goal('🧳 Take your suitcase'); if (!B.caseThere) { B.caseThere = true; addItem('myroom', '🧳', gotCase, [5.5, 2.5]); } });
        }],
        backdoor: ['🚪 Go out', () => { const from = player.room; enter('floor13', from === 'ceiling' ? 2.5 : from === 'rainroom' ? 5.5 : 8.5, 1.5); floorGoal(); }],
        hang: ['⬇️ Pull it down', S => {
            const t = H[S.name];
            if (S.name !== RIDDLES[B.pulled][0]) { Sounds.pop(); floatText(scene, t.x, t.y, '❌'); caption('No, that is not it. Read the riddle again!', 150); return; }
            B.pulled++; Sounds.slam();
            scene.tweens.add({ targets: t, y: t.y + 90, angle: 360, duration: 600, ease: 'Bounce.out' });
            if (B.pulled < 3) { riddle(); return; }
            goal(''); gotKey(() => talk([[player, 'One of the piano keys is a real key!']], () => goal('🚪 Go out')));
        }],
        tap: ['🚰 Turn it', S => {
            const i = ['red tap', 'yellow tap', 'blue tap'].indexOf(S.name);
            Sounds.creak(0.2); B.taps[i] ^= 1; if (i < 2) B.taps[i + 1] ^= 1;          // each one also turns the next one
            if (B.taps.some(Boolean)) return;
            goal(''); gotKey(() => talk([[partner, 'The rain has stopped! And there is a key in the puddle.']], () => goal('🚪 Go out')));
        }]
    };
    // Finished things stop asking to be used
    const usable = S => {
        if (B.step === 1) return ['lift', 'hotelbook', 'hotelmirror'].includes(S.kind);
        if (B.step !== 2 || S.kind === 'lift' || S.kind === 'hotelmirror') return false;
        return S.kind === 'hang' ? B.pulled < 3 && !RIDDLES.slice(0, B.pulled).some(r => r[0] === S.name) : S.kind === 'tap' ? B.taps.some(Boolean) : S.kind === 'upsidedoor' ? B.pulled < 3 : S.kind === 'raindoor' ? B.taps.some(Boolean) : true;
    };
    B.label = S => USE[S.kind] && usable(S) ? USE[S.kind][0] : null;
    B.use = S => USE[S.kind][1](S);

    const goUp = () => {
        B.step = 0; goal(''); Sounds.creak(0.3);
        beginFright('bonusLift', t => {
            blackWant = 1;
            if (t % 45 === 1 && t < 230) { const n = ['🛗 1', '🛗 5', '🛗 9', '🛗 12', '🛗 13'][Math.floor(t / 45)]; closeText.setText(n || ''); Sounds.click(); }
            if (t === 225) Sounds.ring();
            if (t < 290) return;
            closeText.setText(''); endFright(); clerk.here = false; B.night = 0.5;
            appearIn(scene, 'floor13', 9.5, 2.5, 900);
            talk([[partner, 'Floor thirteen? But there was no button for thirteen!'], [player, 'The lift is gone. And look, the doors have names on them.'], [null, '🕛 "Dear guests, if you are still here at one o\'clock, you will stay for ever."'], [player, 'My suitcase is up here somewhere. We have to hurry!']], () => { B.step = 2; updateHud(); floorGoal(); });
        });
    };
    B.draw = () => {
        const g = bonusG;
        if (player.room === 'rainroom') {
            const on = B.taps[0] + B.taps[1] + B.taps[2], R = ROOMS.rainroom; B.wet += (on / 3 - B.wet) * 0.04;
            g.lineStyle(2, 0x9fd0ff, 0.55);
            for (let i = 0; i < Math.round(B.wet * 80); i++) { const p = gridToWorld(R.x0 + (i * 37 % 90) / 10, (i * 53 % 80) / 10), y = p.y - 150 + (B.t * 5 + i * 41) % 150; g.lineBetween(p.x, y, p.x - 2, y + 12); }
            spots.filter(S => S.kind === 'tap').forEach((S, i) => { const F = R.furn[i], p = gridToWorld(R.x0 + F.x + 0.5, F.y + 0.5); g.fillStyle([0xff5a5a, 0xffd84a, 0x5a9aff][i], 1).fillCircle(p.x, p.y - 58, 9); if (B.taps[i]) g.fillStyle(0x9fd0ff, 1).fillRect(p.x - 3, p.y - 46, 6, 20); else g.lineStyle(4, 0x7dff9a, 1).lineBetween(p.x - 7, p.y - 38, p.x - 2, p.y - 32).lineBetween(p.x - 2, p.y - 32, p.x + 8, p.y - 46); });
        }
    };
    B.run = () => {
        if (B.step !== 2) return;
        B.time--;
        if (B.time % 60 === 0) updateHud();
        if (B.time === 60 * 60) { Sounds.ring(); caption('🕐 It is nearly one o\'clock. Hurry!', 170); }
        if (B.time <= 0) { B.time = HOTEL_TIME / 2; tryAgain(scene, 'BONG! One o\'clock!', () => { appearIn(scene, 'floor13', 9.5, 2.5); floorGoal(); caption('The clock went back! You have another half hour.', 190); updateHud(); }); }
    };

    // ---- The hotel man ----
    const gotCase = () => {
        B.step = 3; goal(''); updateHud(); Sounds.keyFound();
        talk([[player, 'I have got it! Now let us get out of here.']], () => {
            appearIn(scene, 'floor13', 7.5, 2.5, 900); B.night = 0.6; Sounds.slam();
            Object.assign(clerk, { here: true, room: 'floor13', path: [] }); standNear(clerk, 2);
            talk([[clerk, 'Leaving already? I am so sorry. Nobody can leave floor thirteen.'], [clerk, 'I have been trying to leave for one hundred years.'], [partner, 'So you are stuck here too?'], [clerk, 'I must ring this bell until a guest says the right words to me.'], [clerk, 'But nobody has ever said them.']], ask);
        });
    };
    const no = lines => () => talk(lines, ask);
    const ask = () => chooseMany(`🛎️ What do you say to ${CLERK_NAME}?`, [['😡 Let us out!', no([[clerk, 'That is what everybody says.'], [partner, 'Remember the guest book. Nobody was ever kind to him.']])], ['💰 How much is it?', no([[clerk, 'It is free. Money does not help me.'], [partner, 'I think he wants to hear something kind.']])],
        ['🥣 The soup is cold!', no([[clerk, 'Oh dear. That is what they all wrote in the book.'], [partner, 'That was not very kind. Try again.']])], ['💛 Thank you!', thanks]]);
    const thanks = () => talk([[player, `Thank you for looking after us, ${CLERK_NAME}. You did a good job.`]], () => {
        Sounds.ring(); Sounds.cheer(); B.night = 0.1;
        for (const k of [-20, 0, 20]) floatText(scene, clerk.sprite.x + k, clerk.sprite.y - 90, '✨', '#ffd76a');
        talk([[clerk, 'You said it. After a hundred years, somebody said it!'], [clerk, 'Now I can go home. Good night, dear guests.']], () => {
            beginFright('bonusBye', t => {
                clerk.sprite.setAlpha(Math.max(0, 1 - t / 100));
                if (t < 130) return;
                clerk.here = false; endFright(); morning();
            });
        });
    });
    const morning = () => {
        appearIn(scene, 'lobby', 5.5, 4.5, 1200); B.night = 0.05;
        talk([[partner, 'It is morning! But look at all this dust.'], [player, 'This hotel has been closed for one hundred years.'], [partner, 'Then who sent us the letter? And look at the lift!'], [player, 'There is a new button. It says... beyond.']],
            () => bonusEnd(scene, 'BEYOND', CLERK_NAME + ' went home at last. 💛\nBut the lift has a new button. Do you press it? 🛗'));
    };
    talk([[clerk, `Welcome, dear guests! My name is ${CLERK_NAME}. You won a free night in our hotel.`], [partner, 'That is funny. We never played any game.'], [clerk, 'I took your suitcase up already. The lift is over there.']], () => { B.step = 1; goal('🛗 Take the lift'); });
}
