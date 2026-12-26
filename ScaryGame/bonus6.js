// ===========================
// BONUS CHAPTER 21: THE COUNTDOWN DOLL (8 scary things)
// ===========================
// Owner: "more scary ideas", then "do all of them in order". All 8, one after
// the other; the doll in the corner of every room counts them down:
//   8 the doll itself   7 the old TV      6 the extra door   5 the wrong shadow
//   4 the birthday      3 the camera      2 the voice in the fog   1 the last bed
// On 🙂 (soft) the things in the TV, the chairs and the photos are Kate being
// silly; 😱 = a tall dark figure; 💀 = darker, bigger eyes. One soft flash per
// photo (slow fade), no screams. Rooms (room.js): longhall, party.

BONUS.push('The Countdown Doll');
BRIDGES.push('A new story began. In the corner of the room, there was a doll...');

function bonusEight(scene) {
    const B = bonus, soft = !veryScary, FAKE = { name: 'Fake', voice: { v: 'ryan', rate: 0.72 } }, SINGER = { ...DOLL_VOICE, name: 'Singer' };
    B.night = ultra() ? 0.7 : 0.5; B.count = 8; B.code = ''; B.quiet = true;
    appearIn(scene, 'nursery', 5.5, 5.5);
    B.hud = () => `🪆 ${B.count}`;

    // ---- The doll in the corner ----
    const dollT = scene.add.text(0, 0, '🪆', { fontSize: '30px', padding: { x: 6, y: 6 } }).setOrigin(0.5).setDepth(1309).setVisible(false);
    const numT = scene.add.text(0, 0, '', { fontSize: '24px', color: '#ff8a7a', fontStyle: 'bold', stroke: '#0a080c', strokeThickness: 6 }).setOrigin(0.5).setDepth(1309).setVisible(false);
    const doorG = scene.add.graphics().setDepth(12.9).setVisible(false);             // the door that was not there
    const shadow = scene.add.sprite(0, 0, 'playerTex').setOrigin(0.5, 0.95).setScale(1.5).setTint(0x000000).setVisible(false);
    const cake = scene.add.text(0, 0, '🎂', { fontSize: '34px', padding: { x: 6, y: 6 } }).setOrigin(0.5).setDepth(1309).setVisible(false);
    bonusBits.push(dollT, numT, doorG, shadow, cake);
    wallQuad(doorG, ROOMS.hall, 'left', 0.55, 1.65, 0, 98, 0xc9a24a); wallQuad(doorG, ROOMS.hall, 'left', 0.68, 1.52, 0, 90, 0xa32a3a);
    const knob = wallQuad(doorG, ROOMS.hall, 'left', 0.8, 0.95, 40, 48, 0xd8b04a), cw = gridToWorld(ROOMS.party.x0 + 4.5, 4); cake.setPosition(cw.x, cw.y - 42);
    let dollRoom = null;
    const placeDoll = () => {
        dollRoom = player.room;
        const t = randomFreeTile(dollRoom, 3) || randomFreeTile(dollRoom, 1.5) || player, p = gridToWorld(t.gx, t.gy);
        dollT.setPosition(p.x, p.y - 14); numT.setPosition(p.x, p.y - 44);
    };
    const tick = n => { B.count = n; updateHud(); };

    // ---- Pictures close to your face: TV and photos ----
    let pic = [];
    const picWipe = () => { pic.forEach(o => o.destroy()); pic = []; };
    const add = o => { o.setScrollFactor(0); pic.push(o); bonusBits.push(o); return o; };
    const figure = (x, y, scale) => {            // somebody who is not in the room
        const s = add(scene.add.sprite(x, y, soft ? 'kin2' : 'itTex', 0).setOrigin(0.5, 0.95).setScale(scale).setDepth(1483).setAlpha(0));
        if (!soft) s.setTint(0x10101a);
        return s;
    };
    const eyesOn = (g, s, a) => { if (soft || a <= 0) return; const r = s.scaleX * (ultra() ? 2 : 1.4), y = s.y - s.displayHeight * 0.8; for (const k of [-1, 1]) g.fillStyle(ultra() ? 0xff6a5a : 0xffe9a8, a).fillCircle(s.x + k * s.scaleX * 3.4, y, r); };
    const youIn = (x, y, scale) => add(scene.add.sprite(x, y, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(scale).setDepth(1484));
    const ramp = (t, a, b) => Phaser.Math.Clamp((t - a) / (b - a), 0, 1);

    // 7: the old TV
    const tv = () => {
        goal('');
        const g = add(scene.add.graphics().setDepth(1482)), top = add(scene.add.graphics().setDepth(1486)), you = youIn(360, 392, 4).setVisible(false), who = figure(470, 396, soft ? 4 : 2.25);
        beginFright('bonusTV', t => {
            blackWant = 0.95; g.clear(); top.clear();
            g.fillStyle(0x4a3626, 1).fillRoundedRect(180, 130, 440, 320, 18).fillStyle(0x0c0f12, 1).fillRect(206, 156, 388, 262);
            if (t === 5) Sounds.click();
            const on = t > 90 && t < 470;
            you.setVisible(on); who.setAlpha(on ? ramp(t, 200, 290) : 0);
            if (on) {
                g.fillStyle(0x4d6659, 1).fillRect(206, 156, 388, 150).fillStyle(0x5b4636, 1).fillRect(206, 306, 388, 112).fillStyle(0x3a2618, 1).fillRect(236, 176, 90, 130).fillRect(480, 176, 90, 130);
                eyesOn(top, who, ramp(t, 330, 380));
            } else if (t < 90) for (let i = 0; i < 60; i++) g.fillStyle(0xaab4bc, 0.25).fillRect(206 + (i * 97 + Math.floor(t / 6) * 31) % 372, 156 + (i * 53 + Math.floor(t / 6) * 17) % 256, 16, 4);
            top.fillStyle(0x000000, 0.16); for (let y = 158; y < 418; y += 6) top.fillRect(206, y, 388, 2);
            if (t === 100) caption('That is this room. And that is me!', 110);
            if (t === 230) { Sounds.dread(); caption('Who is that next to me?', 150); }
            if (t === 470) { Sounds.click(); blackWant = 0; }
            if (t < 520) return;
            picWipe(); endFright(); tick(6);
            talk([[player, soft ? 'That was only Kate, waving at me!' : 'There is nobody next to me. I looked twice.'], [player, 'I want to get out of here. Back to the Hall!']], () => { B.step = 2; goal('🚪 Go to the Hall'); });
        });
    };

    // 6: the door that was not there
    const extraDoor = () => {
        B.step = 3; goal(''); doorG.setVisible(true); Sounds.knock(1);
        talk([[null, '*Knock... knock... knock...*'], [player, 'I know every door in this house. That one was not here before!'], [player, 'And somebody is knocking from the inside.']], () => {
            goal('🚪 Look at the new door');
            addItem('hall', '❓', ask, [0.5, 1.5]);
        });
    };
    const ask = () => choose('Open the door?', '🚪 Open it', open, '🙅 No way!', () => {
        Sounds.knock(1); beginFright('bonusOpens', t => { if (t === 40) { Sounds.creak(0.4); caption('The door opens all by itself...', 160); } if (t > 170) { endFright(); open(); } });
    });
    const open = () => {
        Sounds.creak(0.4); tick(5); appearIn(scene, 'longhall', 1.5, 1.5, 1400);
        talk([[player, 'Hello? Nobody is here. It is only a very long corridor.']], () => { B.step = 4; goal('🕯️ Walk to the end'); });
    };

    // 5: the wrong shadow
    const wrongShadow = () => {
        B.step = 5; goal(''); const L = ROOMS.longhall; Sounds.breath();
        B.sh = { gx: player.gx, gy: player.gy, up: 0, walk: true, gone: 0 };
        beginFright('bonusShadow', t => {
            const S = B.sh;
            if (t === 1) caption('You stop walking.', 90);
            if (t === 110) { caption('Your shadow does not.', 170); Sounds.dread(); }
            S.walk = S.gx < L.x0 + 11.5;
            if (S.walk) { S.gx += 0.024; if (t % 26 === 0) Sounds.step(0.2); } else {
                S.up = Math.min(1, S.up + 0.012);
                if (S.up === 1 && ++S.gone === 40) caption('It waves at you. And it goes through the door.', 180);
                if (S.gone > 190) { B.sh = null; shadow.setVisible(false); endFright(); tick(4); talk([[player, 'Hey! Come back! That is MY shadow!']], () => { B.step = 6; goal('🚪 Follow your shadow'); }); }
            }
        });
    };
    const drawShadow = () => {
        const S = B.sh, on = player.room === 'longhall' && (S || B.step === 4);
        shadow.setVisible(!!on);
        if (!on) return;
        const o = S || player, p = gridToWorld(o.gx, o.gy), up = S ? S.up : 0;
        shadow.setPosition(p.x, p.y).setAngle(62 * (1 - up)).setAlpha((0.6 + 0.35 * up) * (S && S.gone > 110 ? Math.max(0, 1 - (S.gone - 110) / 70) : 1)).setDepth(up > 0 ? 100 + o.gx + o.gy : 60)
            .setFrame(S ? S.walk ? 1 + Math.floor(B.t / 9) % 2 : S.gone > 40 && S.gone < 110 ? FRAME.WAVE : 0 : player.sprite.frame.name).setFlipX(player.sprite.flipX);
    };

    // 4: the birthday party
    const SEATS = [[2.5, 3.5], [2.5, 4.5], [4.5, 2.5], [6.5, 3.5], [6.5, 4.5], [4.5, 5.5]];
    const birthday = () => {
        appearIn(scene, 'party', 1.5, 6.5, 1200); goal(''); cake.setVisible(true);
        talk([[SINGER, `Happy, happy birthday to you, dear ${PLAYER_NAME}.`], [player, 'All the chairs are empty. So who is singing?'], [player, 'And how do they know that the cake is for me?']], () => { B.step = 7; goal('🎂 Blow out the candles'); });
    };
    const blow = () => {
        goal(''); B.step = 8; Sounds.sand();
        beginFright('bonusCake', t => {
            blackWant = t < 330 ? 0.93 : 0; B.guests = ramp(t, 90, 170) * (1 - ramp(t, 300, 340));
            if (t === 100) { Sounds.dread(); caption('Now the chairs are not empty.', 170); }
            if (t === 230) speak(SINGER, 'Did you make a wish?');
            if (t < 390) return;
            B.guests = 0; endFright(); cake.setText('📷');
            talk([[player, soft ? 'Kate, was that you? Very funny!' : 'They are gone. And the cake is gone too!'], [player, 'There is a camera on the table. And the door has a lock with three numbers.']], () => { B.step = 9; cake.setVisible(false); tick(3); goal('📷 Take a photo of the cupboard, the clock and the curtain'); });
        });
    };

    // 3: the camera. Every photo shows a number, and somebody closer to you
    const photo = S => {
        S.shot = true; const n = B.code.length, d = String(1 + Math.floor(Math.random() * 9)); B.code += d;
        const g = add(scene.add.graphics().setDepth(1482)), top = add(scene.add.graphics().setDepth(1487)), white = add(scene.add.rectangle(400, 300, 800, 600, 0xffffff).setDepth(1490).setAlpha(0));
        const who = figure([540, 500, 455][n], [318, 350, 392][n], (soft ? 1.35 : 1) * [0.9, 1.5, 2.3][n]), you = youIn(370, 392, 3.6);
        const num = add(scene.add.text(270, 200, d, { fontSize: '64px', color: '#ff8a7a', fontStyle: 'bold', stroke: '#000', strokeThickness: 8 }).setOrigin(0.5).setDepth(1485));
        [who, you, num].forEach(o => o.setVisible(false)); g.setVisible(false);
        g.fillStyle(0xf2eee2, 1).fillRect(196, 130, 408, 330).fillStyle(0x3a3444, 1).fillRect(214, 148, 372, 160).fillStyle(0x54484a, 1).fillRect(214, 308, 372, 90);
        beginFright('bonusPhoto', t => {
            white.setAlpha(t < 14 ? t / 14 * 0.75 : Math.max(0, 0.75 - (t - 14) / 60));
            if (t === 4) Sounds.click();
            if (t === 14) { [who, you, num].forEach(o => o.setVisible(true)); who.setAlpha(1); g.setVisible(true); blackWant = 0.9; }
            top.clear(); if (t > 14) eyesOn(top, who, ramp(t, 70, 120));
            if (t === 90) { caption(['There is a number on the photo! And who is that in the corner?', 'Another number. And it is closer now...', 'The last number. It is RIGHT behind me!'][n], 210); if (n) Sounds.dread(); }
            if (t < 330) return;
            picWipe(); endFright(); updateHud();
            if (n < 2) goal(`📷 ${2 - n} more photo${n ? '' : 's'}   🔢 ${B.code}`);
            else talk([[player, soft ? 'Kate! You are in all of my photos!' : 'I turned around. There is nothing there. Let me out!']], () => { B.step = 10; goal(`🔢 ${B.code}   Open the door!`); });
        });
    };
    const lock = () => {
        const c = B.code, swap = (a, b, x) => { const q = c.split(''); [q[a], q[b]] = [q[b], q[a]]; if (q.join('') === c) q[a] = String(+q[a] % 9 + 1); return q.join('') === c ? x : q.join(''); };
        const wrong = () => { Sounds.pop(); caption('Click. It is still locked!', 120); lock(); };
        const list = [...new Set([swap(0, 1, '000'), swap(1, 2, '010'), swap(0, 2, '001')])].filter(x => x !== c);
        chooseMany('🔢 What are the three numbers?', Phaser.Utils.Array.Shuffle([[c, out], ...list.map(x => [x, wrong])]));
    };

    // 2: the voice in the fog
    let fake = null;
    const START = { street: [4.5, 1.5, 8.5, 6.5], square: [1.5, 5.5, 8.5, 8.5] };
    const fogRoom = room => { const [, , x, y] = START[room]; Object.assign(fake, { room, here: true, gx: ROOMS[room].x0 + x, gy: y, path: [] }); fake.wait = 60; };
    const out = () => {
        Sounds.creak(0.3); tick(2); goal(''); B.fog = true; partner.here = true; B.step = 11;
        fake = addCast('Fake', 'partnerTex', FAKE.voice, 'street', 8.5, 6.5, { speed: ultra() ? 0.02 : 0.016 }); fake.sprite.setTint(soft ? 0x7a86a0 : 0x2a3040);
        appearIn(scene, 'street', 4.5, 1.5, 1200); fogRoom('street');
        talk([[partner, 'There you are! I was waiting for you out here.'], [FAKE, `${PLAYER_NAME}, come over here. I have found something.`], [player, 'All right, I am coming!'], [partner, 'Who are you talking to? I did not say anything.'], [player, 'But that was your voice. And you are right next to me...'], [partner, 'Then do NOT go to him. Let us run to the hospital!']],
            () => { B.step = 12; goal('🏥 Get to the hospital. Stay away from the other one!'); });
    };
    // 1: the last bed
    const lastBed = () => {
        B.step = 14; goal('');
        const you = add(scene.add.sprite(400, 560, 'youZ').setOrigin(0.5, 0.95).setScale(9).setDepth(1484).setAlpha(0)), g = add(scene.add.graphics().setDepth(1486));
        const words = add(scene.add.text(400, 90, '', { fontSize: '40px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 8 }).setOrigin(0.5).setDepth(1487));
        beginFright('bonusBed', t => {
            blackWant = 1; you.setAlpha(ramp(t, 50, 140)); g.clear();
            if (t === 1) Sounds.sand();
            if (t === 150) { words.setText('It is YOU.'); Sounds.breath(); }
            if (t === 270) { tick(0); words.setText('🪆 0'); if (!soft) Sounds.dread(); }
            const e = ramp(t, 330, 350);         // she opens her eyes
            if (e) for (const x of [16.5, 20.5]) { const px = 400 + (x + 1.5 - 16) * 9, py = you.y - you.displayHeight * 0.95 + 13.2 * 9; g.fillStyle(0xffffff, e).fillEllipse(px, py, 30, 26 * e); g.fillStyle(ultra() ? 0x7a1a20 : 0x2a2a32, e).fillCircle(px, py, 8); }
            if (t === 350) words.setText('WAKE UP!');
            if (t === 430) Sounds.ring();
            if (t < 480) return;
            picWipe(); endFright(); B.night = 0.04; B.fog = false; partner.here = false; B.step = 15; appearIn(scene, 'flat', 2.5, 3.5, 1600);
            talk([[player, 'My own bed. My own room. So it was only a dream!'], [player, 'No doll, no shadow, and nobody in my photos.']], () => {
                tick(10); placeDoll(); B.step = 16; Sounds.scrape();
                talk([[player, 'Wait. What is that in the corner of my room?'], [player, 'It is the doll. And now it says... ten.']], () => bonusEnd(scene, 'TEN...', 'You were very, very brave! ⭐\nBut the doll has started to count again. 🪆'));
            });
        });
    };

    B.label = S => B.step === 6 && S.kind === 'partydoor' ? '🚪 Open' : B.step === 7 && S.kind === 'cake' ? '🎂 Blow!' : B.step === 9 && S.kind === 'photo' && !S.shot ? '📷 Take a photo' : B.step === 10 && S.kind === 'codedoor' ? '🔢 Open the lock' : B.step === 13 && S.name === 'messy bed' ? '🛏️ Pull back the blanket' : null;
    B.use = S => ({ partydoor: birthday, cake: blow, photo: () => photo(S), codedoor: lock }[S.kind] || lastBed)();
    B.shut = to => {
        const next = { 1: 'library', 2: 'hall', 12: { street: 'square', square: 'hospital' }[player.room], 13: 'ward' }[B.step];
        return to === next ? null : B.step === 12 ? 'Not that way! To the hospital!' : B.step === 3 ? 'It is locked! The only way is the new door.' : 'That door does not open tonight.';
    };
    spots.forEach(S => { S.shot = false; });
    const lump = scene.add.graphics().setDepth(107).setVisible(false), lp = gridToWorld(ROOMS.ward.x0 + 5.5, 1); bonusBits.push(lump);
    lump.fillStyle(0xdfe6ea, 1).fillEllipse(lp.x, lp.y - 26, 46, 30).fillStyle(0xc6d0d6, 1).fillEllipse(lp.x + 4, lp.y - 20, 40, 18);
    B.draw = () => {
        const g = bonusG;
        if (dollRoom !== player.room && !fright && B.step < 14 && B.step > 0) placeDoll();
        const d = B.step > 0 && B.step !== 14 && B.step !== 15 && dollRoom === player.room;
        dollT.setVisible(d); numT.setVisible(d).setText(`${B.count}`);
        doorG.setVisible(B.step === 3); cake.setVisible(player.room === 'party' && B.step < 9 && cake.visible);
        lump.setVisible(B.step === 13 && player.room === 'ward').setScale(1);
        drawShadow();
        if (B.guests > 0) for (const [x, y] of SEATS) { const p = gridToWorld(ROOMS.party.x0 + x, y); for (const k of [-6, 6]) g.fillStyle(soft ? 0xffd76a : ultra() ? 0xff6a5a : 0xffe9a8, B.guests).fillEllipse(p.x + k, p.y - 58, 7, soft ? 4 : 10); }
        if (B.fog && (player.room === 'street' || player.room === 'square')) {
            const R = ROOMS[player.room], m = gridToWorld(R.x0 + R.w / 2, R.h / 2);
            for (let i = 0; i < 16; i++) g.fillStyle(0xb8c2d8, 0.055).fillEllipse(m.x - 460 + (i * 137 + B.t * (0.25 + i % 3 * 0.12)) % 920, m.y - 170 + i * 83 % 340, 330, 100);
        }
    };
    B.run = () => {
        if (B.step === 2 && player.room === 'hall') { extraDoor(); return; }
        if (B.step === 4 && player.gx > ROOMS.longhall.x0 + 5.5) { wrongShadow(); return; }
        if (B.step === 12) {
            if (player.room === 'hospital') { fake.here = false; B.step = 13; tick(1); goal(''); talk([[partner, 'We are safe in here. I will hold the door shut.'], [partner, 'Can you look in the ward? I think somebody is asleep in there.']], () => { partner.here = false; goal('🛏️ Look in the last bed. Ward'); }); return; }
            if (fake.room !== player.room) fogRoom(player.room);
            if (fake.wait > 0) { fake.wait--; return; }
            if (fake.walkT % 25 === 0) walkTo(fake, player.gx, player.gy);
            if (B.t % 330 === 0) say(fake, `Come here, ${PLAYER_NAME}. I found something.`);
            if (nearTo(fake, 0.8)) { fake.here = false; const r = player.room; tryAgain(scene, `That is NOT ${PARTNER_NAME}!`, () => { appearIn(scene, r, START[r][0], START[r][1]); fogRoom(r); }); }
        }
    };
    talk([[player, 'I am all alone in the house tonight. ' + PARTNER_NAME + ' is outside.'], [player, 'That doll was not here before. It is holding a number.'], [player, 'Eight. What is it counting?']], () => {
        B.step = 1; tick(7); Sounds.scrape(); caption('You blink. Now it says seven.', 170); goal('📺 Something is on in the Library'); addItem('library', '📺', tv, [7.5, 2.5]);
    });
}
