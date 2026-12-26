// ===========================
// BONUS CHAPTER 20: BEYOND
// ===========================
// Owner: "make a chapter for when you press beyond" (the new button in the
// lift at the end of bonus 19, and the name of the game).
// Beyond = the place where stories go when they are finished. The monster is
// two words: THE END. It floats after you (through furniture, always slower
// than you) and wants to finish the story; your friends are fading. In 4 places
// 3 sparks wake a friend up. Then the twist: the screen is a window and the
// person behind it is the PLAYER, who moved your feet and sent the letters.
// The THE END button runs away, and THE END turns into THE BEGINNING.
// Room (room.js): beyond. Same engine as bonus.js.

BONUS.push('BEYOND');
BRIDGES.push('You looked at the new button for a long, long time. And then...');

function bonusBeyond(scene) {
    const B = bonus, R = ROOMS.beyond, END = { name: 'TheEnd', voice: { v: 'bryce', rate: 0.8 } };
    if (!scene.textures.exists('clerkTex')) makePersonTexture(scene, 'clerkTex', { skin: '#dfe3ea', hair: '#22222a', shirt: '#8a2432', pants: '#1c1c24', sex: 'boy', age: 50 });
    B.night = 0.3; B.saved = 0; B.sparks = 0; B.frame = 0; B.quiet = true;
    partner.here = true;
    appearIn(scene, 'lobby', 7.5, 3.5, 1200);

    const mid = gridToWorld(R.x0 + R.w / 2, R.h / 2), stars = [];
    while (stars.length < 90) {                  // the sky around the room
        const x = mid.x + Math.random() * 780 - 390, y = mid.y + Math.random() * 560 - 280;
        if (Math.abs(x - mid.x) / 350 + Math.abs(y - mid.y + 50) / 235 > 1) stars.push([x, y, Math.random() * 6, 1 + Math.random() * 1.6]);
    }
    const words = scene.add.text(0, 0, 'THE END', { fontSize: '40px', color: '#ffffff', fontStyle: 'bold', stroke: '#000000', strokeThickness: 9 }).setOrigin(0.5).setDepth(1311).setVisible(false);
    bonusBits.push(words);
    const end = B.end = { room: null, gx: 0, gy: 0, wait: 0 };

    // ---- The four places (three friends and a trap) ----
    const PLACES = {
        redback: { room: 'nursery', at: [5.5, 5.5], who: 'Kate', make: () => addCast('Kate', 'kin2', KATE_VOICE, 'nursery', 3.5, 3.5), say: 'Detective! I was nearly gone. I could not even sing any more.' },
        blueback: { room: 'toyshop', at: [5.5, 4.5], who: 'Skitterbone', make: () => { const s = addCast('Skitterbone', 'crawlTex', DARK_VOICE.voice, 'toyshop', 2.5, 2.5, { crawls: true }); s.sprite.setScale(1.6); return s; }, say: 'I was counting to ten, and somebody took away all the numbers.' },
        greenback: { room: 'fair', at: [8.5, 7.5], who: BOY_NAME, make: () => addCast('Boy', 'boyTex', BOY_VOICE, 'fair', 2.5, 4.5), say: 'I nearly forgot my name again! Thank you for coming back.' },
        purpleback: { room: 'under', at: [2.5, 4.5], who: 'your friend', bad: true, make: () => { const r = addRattlegrim('under', 8.5, 4.5); r.sprite.setScale(1.3); return r; } }        // a trap (owner: "make rattlegrim always bad")
    };
    B.hud = () => player.room === 'beyond' || B.step < 2 ? `🚪 ${B.saved}/4` : `✨ ${B.sparks}/3   🚪 ${B.saved}/4`;
    const pickDoor = () => goal(`🚪 Save your friends! ${4 - B.saved} door${B.saved === 3 ? '' : 's'} left`);
    const endComes = wait => {                   // as far away from you as it can
        const Q = ROOMS[player.room], x = player.gx - Q.x0;
        Object.assign(end, { room: player.room, gx: Q.x0 + (x < Q.w / 2 ? Q.w - 0.5 : 0.5), gy: player.gy - Q.y0 < Q.h / 2 ? Q.h - 0.5 : 0.5, wait });
    };
    B.label = S => B.step === 1 && S.kind === 'lift' ? '🛗 Press BEYOND' : B.step === 2 && player.room === 'beyond' && PLACES[S.kind] && !PLACES[S.kind].done ? PLACES[S.kind].bad ? '🚪 Help them' : `🚪 Save ${PLACES[S.kind].who}` : null;
    B.shut = () => 'I cannot leave my friend here!';
    B.use = S => {
        if (S.kind === 'lift') { ride(); return; }
        const L = PLACES[S.kind], back = () => appearIn(scene, L.room, L.at[0], L.at[1], 500);
        Sounds.creak(0.3); back(); B.sparks = 0; B.night = 0.5; B.back = back;
        const f = L.friend = L.friend || L.make(); f.sprite.setAlpha(0.2); f.fade = 0.2;
        for (let i = 0; i < 3; i++) addItem(L.room, '✨', () => {
            B.sparks++; f.fade = 0.2 + B.sparks * 0.27; updateHud(); Sounds.coin();
            if (B.sparks < 3) { caption(`${L.who} is coming back! ${3 - B.sparks} more.`, 130); return; }
            end.room = null; words.setVisible(false); L.done = true; goal(''); standNear(f); Sounds.keyFound();
            if (L.bad) { Sounds.dread(); f.sprite.setScale(BIG_SISTER); }
            talk(L.bad ? [[f, 'Help me, detective. I am so small, and so scared.'], [player, 'Wait. You are not my friend. You are RATTLEGRIM!'], [f, 'And you woke me up. Thank you! Now I will help THE END.']] : [[f, L.say], [player, 'Take my hand. Quick!']], () => {
                f.here = false; B.saved++; B.night = 0.15; appearIn(scene, 'beyond', 6.5, 5.5, 700); updateHud();
                if (B.saved < 4) pickDoor(); else theWindow();
            });
        });
        updateHud(); goal(`✨ Get 3 sparks to wake up ${L.who}. Do not touch THE END!`);
        endComes(170);
    };
    B.run = () => {
        if (!end.room || end.room !== player.room) return;
        if (end.wait > 0) end.wait--;
        else {
            const dx = player.gx - end.gx, dy = player.gy - end.gy, d = Math.hypot(dx, dy) || 1, v = 0.019 + B.saved * 0.003;
            end.gx += dx / d * v; end.gy += dy / d * v;
            if (B.t % 70 === 0) Sounds.heartbeat(0.2);
            if (d < 0.75) { end.room = null; words.setVisible(false); tryAgain(scene, 'THE END?  Not yet!', () => { B.back(); endComes(230); }); }
        }
    };
    B.draw = () => {
        const g = bonusG;
        if (player.room === 'beyond') for (const [x, y, p, s] of stars) g.fillStyle(0xdfe6ff, 0.55 + Math.sin(B.t / 50 + p) * 0.35).fillCircle(x, y, s);
        for (const L of Object.values(PLACES)) if (L.friend && !L.done) L.friend.sprite.setAlpha(L.friend.fade);
        if (end.room) {
            const w = gridToWorld(end.gx, end.gy);
            words.setVisible(end.room === player.room).setPosition(w.x, w.y - 34 + Math.sin(B.t / 22) * 6).setAngle(Math.sin(B.t / 35) * 5).setAlpha(end.wait > 0 ? 0.45 : 1);
        }
    };

    // ---- Up, up, up ----
    const ride = () => {
        B.step = 0; goal(''); Sounds.creak(0.3);
        beginFright('bonusLift', t => {
            blackWant = 1;
            const F = ['🛗 13', '🛗 100', '🛗 1000', '☁️', '🌙', '⭐', 'BEYOND'];
            if (t % 45 === 1 && t < 316) { closeText.setText(F[Math.floor(t / 45)] || ''); Sounds.click(); }
            if (t === 280) Sounds.ring();
            if (t < 350) return;
            closeText.setText(''); endFright(); B.night = 0.15;
            appearIn(scene, 'beyond', 6.5, 5.5, 1500);
            talk([[partner, 'There is no city any more. There are only stars.'], [player, 'What is this place?'], [END, 'This is where stories go when they are finished.'], [player, 'Who said that? Who are you?']], () => {
                endComes(1e9); end.gx = R.x0 + 6.5; end.gy = 2.5; Sounds.dread();
                talk([[END, 'I am the last two words of every story.'], [END, 'Your friends are in here. They are fading away, because it is all over.'], [partner, 'Over? No! We have to wake them up!']], () => { end.room = null; words.setVisible(false); B.step = 2; updateHud(); pickDoor(); });
            });
        });
    };

    // ---- The window ----
    let kate = null;
    const theWindow = () => {
        B.step = 3; B.night = 0.05;
        const all = Object.values(PLACES).filter(L => !L.bad).map(L => L.friend).concat(addCast('Boss', 'bossTex', { v: 'lessac', rate: 1 }, 'beyond', 0, 0), addCast('Hotel man', 'clerkTex', { v: 'alan', rate: 0.95 }, 'beyond', 0, 0), addCast('King', 'mummyTex', { v: 'hfc_male', rate: 0.85 }, 'beyond', 0, 0));
        all[5].sprite.setScale(0.9);
        [[3.5, 3.5], [1.5, 5.5], [5.5, 2.5], [8.5, 4.5], [10.5, 3.5], [4.5, 6.5]].forEach(([x, y], i) => { Object.assign(all[i], { here: true, room: 'beyond', gx: R.x0 + x, gy: y, path: [] }); all[i].sprite.setAlpha(1); });
        const [, skit, max] = all; kate = all[0];
        const glass = scene.add.graphics().setScrollFactor(0).setDepth(1480).setAlpha(0);
        glass.lineStyle(26, 0x7a5a2a, 1).strokeRect(8, 8, 784, 584); glass.lineStyle(8, 0xffd76a, 1).strokeRect(22, 22, 756, 556);
        glass.fillStyle(0xffffff, 0.07).fillPoints([{ x: 90, y: 26 }, { x: 210, y: 26 }, { x: 60, y: 574 }, { x: 26, y: 574 }, { x: 26, y: 260 }], true);
        bonusBits.push(glass);
        talk([[kate, 'We are all here! Everybody is awake again.'], [skit, 'Everybody but my sister. She is hiding, and she is counting us.'], [max, 'Wait. Look over there! That is not a wall. It is a window!']], () => {
            scene.tweens.add({ targets: glass, alpha: 1, duration: 1800 }); Sounds.breath();
            talk([[skit, 'And there is somebody behind the glass. They are looking at us!'], [partner, 'How long have they been watching us?'], [player, 'Since the very first night.']], () => theSecret(all, () => talk([[kate, 'Oh no, did we scare you? We only wanted to say hello!'], [player, 'I know who you are. You are the one who moves my feet.'], [player, 'You found every clue. You opened every door. You sent us that letter!'],
                [player, 'It is YOU. Yes, you, in front of the screen. Hello!']], () => oneButton('👋 Wave back!', () => {
                B.waving = true; Sounds.cheer(); all.slice(0, 1).concat(max, all[3], all[4]).forEach(o => { o.dance = true; });
                talk([[kate, 'They waved! They can see us!'], [partner, 'So that is why we always wake up when you press Play.']], theEnd);
            }))));
        });
    };
    // Owner: "make it a scary secert". Knocking on the inside of the glass, hands,
    // writing, and then they all look at you. Only on 😱 and 💀; slow fades, no
    // screams, and Kate says sorry right after it.
    const theSecret = (all, then) => {
        if (!veryScary) { then(); return; }
        const g = scene.add.graphics().setScrollFactor(0).setDepth(1482), big = ultra();
        const fog = scene.add.text(400, 210, '', { fontSize: '46px', color: '#dfe9ff', fontStyle: 'bold', stroke: '#0a0c18', strokeThickness: 6, align: 'center' }).setOrigin(0.5).setScrollFactor(0).setDepth(1483).setAlpha(0.85);
        bonusBits.push(g, fog);
        const fade = (t, a, b) => Phaser.Math.Clamp((t - a) / (b - a), 0, 1);
        const hand = (x, y, side, a) => {
            g.fillStyle(0xcfdcf5, a).fillEllipse(x, y, 58, 66);
            for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) g.fillCircle(x + (i - 1.5) * (15 + k * 1.6), y - 34 - k * (i === 0 || i === 3 ? 8 : 11), 7.5);
            for (let k = 0; k < 4; k++) g.fillCircle(x + side * (30 + k * 8), y + 4 - k * 7, 7.5);
        };
        const write = (s, t, a) => { const n = Math.floor((t - a) / 13); if (t >= a && n <= s.length) { fog.setText(s.slice(0, n)); if ((t - a) % 26 === 0) Sounds.scrape(); } };
        const cam = scene.cameras.main, faces = all.concat(partner, player).map(o => [o.sprite.x - cam.scrollX, o.sprite.y - cam.scrollY - o.sprite.displayHeight * 0.72]);
        const END_T = big ? 1120 : 900;
        beginFright('bonusGlass', t => {
            const out = 1 - fade(t, END_T - 90, END_T);
            blackWant = t < END_T - 90 ? 0.96 : 0;
            g.clear(); fog.setAlpha(0.85 * out);
            if (t === 100 || t === 145 || t === 190) Sounds.knock(1);
            if (t === 100) caption('Knock... knock... knock...', 130);
            if (t === 250 || t === 310) Sounds.breath();
            const h1 = fade(t, 250, 310) * 0.5 * out, h2 = fade(t, 310, 370) * 0.5 * out;
            if (h1) hand(200, 420, 1, h1);
            if (h2) hand(600, 400, -1, h2);
            if (t < 640) write('WE CAN SEE YOU', t, 390); else write('WHO IS DREAMING\nYOU?', t, 640);
            if (t === 560) Sounds.dread();
            const e = fade(t, 560, 620) * out, blink = t % 170 < 8 ? 0.15 : 1;          // they all look at you
            if (e) for (const [x, y] of faces) for (const k of [-7, 7]) { g.fillStyle(big ? 0xff6a5a : 0xffe9a8, e).fillEllipse(x + k, y, 9, 11 * blink); g.fillStyle(0x000000, e).fillCircle(x + k, y, 2 * blink); }
            if (big) {                       // ULTRA: something very big is behind them (Rattlegrim)
                const m = fade(t, 880, 960) * out;
                if (t === 880) Sounds.dread();
                if (m) for (const x of [270, 530]) { g.fillStyle(0xf4f0e0, m * 0.9).fillEllipse(x, 330, 170, 120); g.fillStyle(0x7a1a20, m).fillCircle(x, 330, 42); g.fillStyle(0x000000, m).fillCircle(x, 330, 22); }
            }
            if (t < END_T) return;
            g.clear(); fog.setText(''); endFright(); then();
        });
    };
    let row = [];
    const wipe = () => { row.forEach(b => b.destroy()); row = []; };
    const put = (x, y, label, f, more) => { const b = bigButton(scene, x, y, label, f, { depth: 1500, w: 300, h: 70, ...more }); row.push(b); bonusBits.push(b); };
    const oneButton = (label, f) => { beginFright('bonusChoice', () => {}); put(400, 480, label, () => { wipe(); endFright(); f(); }, { color: 0x3a9a5a }); };
    const theEnd = () => {
        cast.forEach(o => { o.dance = false; });
        endComes(1e9); end.gx = R.x0 + 9.5; end.gy = 7.5; Sounds.dread();
        talk([[END, 'Enough. Every story has to finish. Let them press the button.'], [SISTER, 'Yes, press THE END! Then I can keep all of them, for ever.'], [player, 'Then YOU choose, behind the glass!']], () => { beginFright('bonusChoice', () => {}); choice(0); });
    };
    // The button THE END does not want to be pressed
    const choice = n => {
        const at = [[570, 480], [570, 300], [230, 300]][n];
        wipe();
        put(230, 480, '💛 KEEP GOING!', () => { wipe(); endFright(); beginning(); }, { color: 0x3a9a5a });
        if (at) put(at[0], at[1], ['THE END', 'NOT ME!', 'STOP IT!'][n], () => { Sounds.pop(); caption(['It jumped away!', 'It is running away from you!', 'It is hiding. It is scared!'][n], 130); choice(n + 1); }, { color: 0x2a2a32 });
    };
    const beginning = () => {
        B.step = 4; Sounds.keyFound();
        talk([[END, 'Nobody ever wants me. Everybody is sad when I come.'], [player, 'Maybe you are not the end at all.'], [kate, 'When one story stops, the next one can start!'], [END, 'You mean, I could be something else?']], () => {
            beginFright('bonusLetters', t => {
                blackWant = 0;
                const W = 'THE BEGINNING', k = Math.floor(t / 14);
                if (t % 14 === 0 && k <= W.length) { words.setText(W.slice(0, k) || ' ').setColor('#ffd76a'); Sounds.pop(); }
                if (t < 250) return;
                endFright(); Sounds.cheer(); cast.forEach(o => { if (['Kate', 'Boy', 'Boss', 'Hotel man'].includes(o.name)) o.dance = true; });
                talk([[END, 'The beginning! I like that much, much better.'], [SISTER, 'A beginning? No! I will come back, and I will find you ALL.'], [partner, 'So, what happens next?'], [player, 'I do not know. Ask the one behind the glass. They have the best ideas!']],
                    () => bonusEnd(scene, 'THE BEGINNING', 'The story goes on, as long as somebody dreams it.\nAnd that somebody is YOU. 💛'));
            });
        });
    };
    talk([[partner, 'We should go home. We should not press that button.'], [player, 'But don\'t you want to know what is up there?'], [partner, 'Of course I do! We are detectives.']], () => { B.step = 1; goal('🛗 Press the button in the lift'); });
}
