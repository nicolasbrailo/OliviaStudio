// ===========================
// SECRETS: the 8 story ideas (owner: "do all and more ideas that are super
// duper scary")
// ===========================
//   1 the doll's name      Nursery: her blanket on the wall (DOLL_NAME)
//   2 the family's tapes   Bedroom, Library, Kitchen: 3 tape recorders
//                          (numbered in the order you find them)
//   3 why IT is there      a child who played hide and seek; nobody came to
//                          find him (the letter, and the secret ending)
//   4 the boss's secret    the letter: the boss was the one counting
//   5 the secret room      Library, between the shelves: push. ROOMS.secret has
//                          no links (you go in and out with appearIn), so IT
//                          can never follow: monsterDistance() is 9 in there
//   6 the partner's dream  hint at clue 2 (dream.js), told in chapter 18
//   7 set the doll free    goodbye(): both endings, her family fetches her
//   8 two endings          chapter 20 asks: No = the chase, Yes = playSeek
//                          (you look for HIM; `seeking`), found = secret end
//   9 our own ghosts      chapter 3 (owner: "in the 3 chapter they found out
//                          the thing writing on the walls was ghosts of
//                          themselves"): ourGhosts(). They write on the walls
//                          to warn you; both endings change that future
//  10 why the boss ran    owner: "you have to find clues to find out what
//                          happend and i liked it where someone was counting
//                          with the boss". 4 clues (✨, store 'bossClues' as
//                          bits): Hall photo, Basement numbers, secret room
//                          page, Street poster. All 4 = solveBoss(). The
//                          other voice was the crawler (crawler.js)
// Works in all scary settings. No blood, a sad and kind ending.

const DOLL_NAME = 'Kate';          // the owner's choice: "her name is kate"
const TAPE_MUM = { name: 'TapeMum', voice: { v: 'cori', rate: 0.95 } }, TAPE_DAD = { name: 'TapeDad', voice: { v: 'alan', rate: 0.95 } }, TAPE_KID = { name: 'TapeKid', voice: { v: 'amy', rate: 1.3 } };
const LETTER_BOSS = { name: 'Letter', voice: { v: 'lessac', rate: 0.95 } };
let tapes = 0, shelfOpen = false, letterRead = false, tapeOrder = [], shelfCover = null, dreamHint = false, seeking = null, ending = false, giggleT = 0, choiceBits = [], ghosts = [], blanketStar = null;
const nameKnown = () => store.get('dollName', false);

function createSecrets(scene) {
    const wall = (room, spot) => { addSpot(scene, room, { y: 0, w: 1, d: 0, h: 100, ...spot }); spots[spots.length - 1].d = 0.2; };       // d: a bit nearer than the furniture beside it
    // her blanket (owner: "i cant find kates blanket with her name on it in the nursery": it was
    // dark, had no name, and the button took the cot. Now: her name, a 🧸 that glows in the dark
    // until you have read it, and nearestSpot (spots.js) prefers it)
    const N = ROOMS.nursery, g = scene.add.graphics().setDepth(12.5);
    wallQuad(g, N, 'back', 6.98, 7.94, 38, 90, 0xd9a3b8); wallQuad(g, N, 'back', 7.04, 7.88, 42, 86, 0xf6dbe4);
    for (const h of [47, 77]) wallQuad(g, N, 'back', 7.08, 7.84, h, h + 3, 0xd98aa6);
    const A = { K: [[0, 0, 0, 1], [0, 0.45, 1, 1], [0.3, 0.6, 1, 0]], A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.4, 0.8, 0.4]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], E: [[0, 0, 0, 1], [0, 0, 1, 0], [0, 0.5, 0.8, 0.5], [0, 1, 1, 1]] };      // letters as lines
    const on = (t, h) => { const p = gridToWorld(N.x0 + t, N.y0); return [p.x, p.y - h]; };
    g.lineStyle(2, 0x9a2f58, 1); [...DOLL_NAME.toUpperCase()].forEach((c, i) => (A[c] || []).forEach(([a, b, d, e]) => g.lineBetween(...on(7.1 + i * 0.2 + a * 0.13, 56 + b * 15), ...on(7.1 + i * 0.2 + d * 0.13, 56 + e * 15))));
    const q = on(7.46, 104); blanketStar = scene.add.text(q[0], q[1], '🧸', { fontSize: '22px' }).setOrigin(0.5).setDepth(1311).setVisible(false);
    wall('nursery', { name: 'blanket', kind: 'blanket', x: 7 });
    // tape recorders on the floor (not in ROOMS: you can walk past)
    [['bedroom', 7.2, 0.15], ['library', 8.2, 0.15], ['kitchen', 6.2, 0.15]].forEach(([room, x, y], i) => {
        const p = gridToWorld(ROOMS[room].x0 + x + 0.3, y + 0.25);
        addSpot(scene, room, { name: 'tape', kind: 'tape', x, y, w: 0.6, d: 0.5, h: 12, color: 0x4a4f5e, tape: i });
        scene.add.graphics().setDepth(100.6 + x + y).fillStyle(0xd8cfae, 1).fillEllipse(p.x - 5, p.y - 14, 9, 5).fillEllipse(p.x + 5, p.y - 12, 9, 5).fillStyle(0xd9453c, 1).fillCircle(p.x + 1, p.y - 7, 2);
    });
    // a narrow bookcase that is really a door
    const L = ROOMS.library, door = scene.add.graphics().setDepth(10.4), c = shelfCover = scene.add.graphics().setDepth(10.5), cols = [0x7a2f2f, 0x2f4f6a, 0x5f6a2f, 0x6a4f7a, 0x8a7038];
    wallQuad(door, L, 'back', 4.02, 4.98, 0, 94, 0x2a1810); wallQuad(door, L, 'back', 4.12, 4.88, 0, 88, 0x030305);
    wallQuad(c, L, 'back', 4, 5, 0, 96, 0x4a2f1e);
    for (let r = 0; r < 4; r++) {
        wallQuad(c, L, 'back', 4.05, 4.95, 6 + r * 22, 24 + r * 22, 0x140d0a);
        for (let i = 0; i < 6; i++) wallQuad(c, L, 'back', 4.08 + i * 0.145, 4.19 + i * 0.145, 6 + r * 22, 19 + r * 22 + (i * 3 + r) % 5, cols[(i * 3 + r) % 5]);
    }
    wall('library', { name: 'strange shelf', kind: 'shelf', x: 4 });
    // in the secret room: the drawing and the letter
    const S = ROOMS.secret, w = scene.add.graphics().setDepth(12.5);
    wallQuad(w, S, 'back', 2.1, 3.1, 42, 92, 0x6a4a2c); const d = wallQuad(w, S, 'back', 2.18, 3.02, 46, 88, 0xe6dcc0);
    w.lineStyle(2, 0x2a2438, 1); for (const k of [-6, 3]) w.strokeCircle(d.x + k, d.y - 2 + k * 0.5, 3).lineBetween(d.x + k, d.y + 1 + k * 0.5, d.x + k, d.y + 9 + k * 0.5);
    wall('secret', { name: 'drawing', kind: 'drawing', x: 2, w: 1.2 });
    createBossClues(scene, wall);
    createChandelier(scene);
    makePersonTexture(scene, 'boyTex', { skin: '#e8c9b0', hair: '#4a3a2a', shirt: '#6d649c', pants: '#4b4470', sex: 'boy', age: 9 });
}
const isAlone = room => room === 'secret';          // where IT can't go
function resetSecrets() {
    hangChandelier(); heardMusic = []; musicT = 0; musicKnown = false;
    tapes = 0; tapeOrder = []; letterRead = shelfOpen = dreamHint = ending = false; seeking = null; giggleT = 0;
    shelfCover.setVisible(true);
    choiceBits.forEach(b => b.destroy()); choiceBits = [];
    clearGhosts();
    const R = ROOMS.office;
    Object.assign(boss, { room: 'office', gx: R.x0 + 5, gy: 1.7 }); placeSprite(boss);
}
const SECRET_LABELS = { blanket: '🧸 Look', tape: '📼 Play tape', shelf: '📚 Push', drawing: '🖍️ Look', letter: '✉️ Read', back: '📚 Go back', bossclue: '🔍 Clue!' };

// spots.js / dream.js storyUse sends these kinds here; true = it was ours
function secretUse(S, scene) {
    if (!SECRET_LABELS[S.kind]) return false;
    if (S.kind === 'blanket') readName();
    else if (S.kind === 'tape') playTape(S.tape);
    else if (S.kind === 'shelf') pushShelf(scene);
    else if (S.kind === 'drawing') seeDrawing();
    else if (S.kind === 'letter') readLetter();
    else if (S.kind === 'bossclue') readBossClue(S.clue);
    else if (S.kind === 'back') { Sounds.creak(0.2); appearIn(scene, 'library', 4.5, 1.5, 500); }
    return true;
}

// ---- 1. Her name ----
function readName() {
    const first = !nameKnown();
    store.set('dollName', true);
    const near = doll.g.visible ? [[doll, `${DOLL_NAME}! That is my name! I had forgotten it.`], [doll, 'Nobody has said my name for so long. Thank you.']] : [[partner, 'I think it is the name of the doll.']];
    Sounds.keyFound();
    talk([[player, `There is a name sewn on this little blanket. It says ${DOLL_NAME}.`], ...(first || doll.g.visible ? near : [])]);
}

// ---- 2. The tapes ----
const TAPES = [
    [[TAPE_MUM, 'Our little girl keeps talking to somebody in the basement.'], [TAPE_KID, 'He only wants to play hide and seek, Mummy.'], [TAPE_MUM, 'Sweetheart, there is nobody down there.']],
    [[TAPE_DAD, 'We found a hidden door in the library, between the bookshelves.'], [TAPE_DAD, 'There is a drawing in there. It is a hundred years old.'], [TAPE_DAD, 'I do not know the two people in it. But they look like detectives.']],
    [[TAPE_DAD, 'It got out of the basement. I can hear it counting.'], [TAPE_MUM, 'Take her to the hospital! We can hide in there.'], [TAPE_KID, 'But Daddy, it is on the floor, right behind you.']]];
const TAPE_AFTER = [[partner, 'So the girl could see the monster!'], [player, 'A hidden door? We have to find it.'], [partner, 'I did not like that tape. Not one bit.']];
function playTape(spot) {
    if (!tapeOrder.includes(spot)) tapeOrder.push(spot);
    const i = tapeOrder.indexOf(spot);         // the first one you find is always tape 1
    tapes |= 1 << i;
    Sounds.click();
    talk([[null, `📼 Tape ${i + 1} of 3: *click... hisss...*`], ...TAPES[i], [null, '*click*'], TAPE_AFTER[i]], () => { if (tapes === 7) caption('You heard all 3 tapes!', 200); });
}

// ---- 5. The secret room ----
function pushShelf(scene) {
    const enter = () => {
        if (monster.state !== 'locked') sendMonsterAway(60 * 20);
        doll.g.setVisible(false);
        appearIn(scene, 'secret', 5.5, 1.5, 900);
    };
    if (shelfOpen) { enter(); return; }
    if (phase !== 'house' || !runDone) { caption('Just some old books.', 120); return; }
    Sounds.scrape(); Sounds.creak(0.3);
    talk([[player, 'This bookshelf is moving! There is a door behind it!']], () => {
        shelfOpen = true; shelfCover.setVisible(false);
        Sounds.slam();
        enter();
        talk([[partner, 'A secret room! Nobody has been here for a hundred years.'], [player, 'Then who lit the candle?']]);
    });
}
function drawTheDrawing(t) {
    const g = closeUp.clear(), line = (x0, y0, x1, y1) => g.lineBetween(x0, y0, x1, y1);
    g.fillStyle(0x020208, 0.85).fillRect(-400, -290, 800, 600).fillStyle(0x6a4a2c, 1).fillRect(-250, -205, 500, 385).fillStyle(0xe6dcc0, 1).fillRect(-234, -189, 468, 353);
    g.lineStyle(5, 0x3a4a6a, 1).strokeRect(-200, -40, 130, 130); line(-210, -40, -135, -110); line(-135, -110, -60, -40);
    for (const [x, hair, shirt] of [[10, 0x4a301c, 0xb08a56], [90, 0x2e2b27, 0x4a6f9a]]) {        // you and your partner
        g.lineStyle(6, shirt, 1); line(x, 35, x, 90); line(x, 50, x - 24, 70); line(x, 50, x + 24, 70); line(x, 90, x - 16, 128); line(x, 90, x + 16, 128);
        g.lineStyle(5, hair, 1).strokeCircle(x, 14, 19); if (x === 10) { line(x - 21, 8, x - 23, 42); line(x + 21, 8, x + 23, 42); } else line(x - 20, 0, x + 20, 0);
        g.fillStyle(hair, 1).fillCircle(x - 7, 12, 2.5).fillCircle(x + 7, 12, 2.5);
    }
    const k = Phaser.Math.Clamp((t - 190) / 120, 0, 1);         // slowly, somebody else is in it too
    if (k > 0) {
        g.lineStyle(7, 0x2a2438, k); line(170, -80, 170, 60); line(170, -50, 135, 50); line(170, -50, 205, 50); line(170, 60, 155, 128); line(170, 60, 185, 128);
        g.lineStyle(6, 0x2a2438, k).strokeEllipse(170, -115, 50, 70); g.beginPath(); g.arc(170, -108, 14, 0.2, Math.PI - 0.2); g.strokePath();
        g.fillStyle(0xff4a3a, k).fillCircle(160, -122, 5).fillCircle(180, -122, 5);
    }
    closeUp.setVisible(true);
}
function seeDrawing() {
    beginFright('drawing', t => {
        drawTheDrawing(t);
        if (t === 1) closeText.setText('It is 100 years old...');
        if (t === 90) closeText.setText(`...and it is YOU and ${PARTNER_NAME}!`);
        if (t === 190) { closeText.setText(''); if (veryScary) Sounds.dread(); }
        if (t === 300) closeText.setText('Wait. Who is THAT?');
        if (t > 420) { endFright(); talk([[partner, 'Somebody drew us, a hundred years ago!'], [player, 'And they knew that we would come here.']]); }
    });
}

// ---- 3 + 4. The boss's letter ----
function readLetter() {
    letterRead = true;
    talk([[player, 'It is a letter. And our boss wrote it!'], [LETTER_BOSS, 'I know what is in the basement. Once he was only a little boy.'], [LETTER_BOSS, 'We played hide and seek, and it was my turn to look for him.'],
        [LETTER_BOSS, 'But I got scared and ran home. Nobody ever came to find him.'], [LETTER_BOSS, 'He is still hiding, and he is still waiting.'], [LETTER_BOSS, 'And now my own family lives in that house.'],
        [partner, 'The missing family is the family of our BOSS!'], [player, 'So he does not want to hurt us. He wants somebody to find him.'],
        ...(bossSolved() ? [] : [[partner, 'But why did the boss get so scared?'], [player, 'We are detectives. We will look for clues!']])],
        () => { if (!bossSolved()) caption(`🔍 Boss clues: ${bossCount()}/4. Look for the ✨`, 240); });
}

// ---- 8. Yes or no? (chapters.js wontPlay) ----
function askToPlay(scene, no) {
    beginFright('choice', () => {});
    const pick = f => () => { choiceBits.forEach(b => b.destroy()); choiceBits = []; endFright(); f(); };
    choiceBits = [scene.add.text(400, 372, nameIt('Will you play with him?'), { fontSize: '28px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0).setDepth(1500),
        bigButton(scene, 230, 450, '🙈 Yes, let\'s play', pick(() => playSeek(scene)), { depth: 1500, w: 300, h: 70 }),
        bigButton(scene, 570, 450, '🏃 NO!', pick(no), { depth: 1500, w: 300, h: 70, color: 0x7a2432 })];
}
function playSeek(scene) {
    talk([[player, 'Okay. We will play hide and seek with you.'], [monster, 'You will? You will really play with me?'], [monster, 'Then I will hide, and you have to find me!'], [player, 'I will count. Ready?']], () => {
        beginFright('count2', t => {
            blackWant = 1;
            const n = 5 - Math.floor((t - 1) / 55);
            closeText.setText(n > 0 ? `${n}...` : '');
            if (t % 55 === 1 && n > 0) Sounds.heartbeat(0.3);
            if (t === 70) sendMonsterAway(99999);
            if (t < 290) return;
            seeking = Phaser.Utils.Array.GetRandom(spots.filter(S => S.kind === 'hide' && ['street', 'square', 'alley'].includes(S.room)));
            endFright(); giggleT = 60 * 8;
            goal('🔍 Find him! Look in the hiding places outside');
            caption('Ready or not, here we come!', 160);
        });
    });
}
// Every hiding place is now somewhere to look
function seekIn(S) {
    if (S === seeking) { foundHim(); return; }
    Sounds.creak(0.25);
    caption(S.room === seeking.room ? 'Not in here... but you are very close!' : ['Not in here. But it is still warm...', 'Empty. But something giggled, far away.'][Math.floor(Math.random() * 2)], 170);
}
// Free tiles near you, nearest first, not on top of anybody
function tilesNear() {
    const R = ROOMS[player.room], out = [], mats = Object.values(R.links);
    for (let x = 0; x < R.w; x++) for (let y = 0; y < R.h; y++) {
        const gx = R.x0 + x + 0.5, gy = R.y0 + y + 0.5, d = Math.hypot(gx - player.gx, gy - player.gy);
        if (d > 0.95 && !blocked(player.room, x, y) && !mats.some(m => m.x === x && m.y === y) && Math.hypot(gx - partner.gx, gy - partner.gy) > 0.8) out.push({ gx, gy, d });
    }
    return out.sort((a, b) => a.d - b.d);
}
function makeGhost(tex, voice, gx, gy) {
    const o = { name: tex, voice, room: player.room, gx, gy, sprite: player.sprite.scene.add.sprite(0, 0, tex, FRAME.STAND).setOrigin(0.5, 0.95).setScale(1.5).setTint(0x9cc4ff).setAlpha(0) };
    placeSprite(o); o.sprite.setDepth(1320);            // they shine in the dark
    o.sprite.scene.tweens.add({ targets: o.sprite, alpha: 0.62, duration: 1500 });
    ghosts.push(o);
    return o;
}
function clearGhosts() { ghosts.forEach(o => { if (o.bubble) o.bubble.destroy(); o.sprite.destroy(); }); ghosts = []; }
function ghostsLeave() { for (const o of ghosts) o.sprite.scene.tweens.add({ targets: o.sprite, alpha: 0, y: o.sprite.y - 90, duration: 2200 }); }

function foundHim() {
    const scene = player.sprite.scene, T = tilesNear(), at = T[0], b = T.find(t => Math.hypot(t.gx - at.gx, t.gy - at.gy) > 1.3) || T[1];
    seeking = null; ending = true; goal(''); Sounds.creak(0.3);
    Object.assign(monster, { room: player.room, gx: at.gx, gy: at.gy, path: [], state: 'ask', name: 'It', voice: IT_VOICE.voice });
    talk([[player, 'Found you! There you are!'], [monster, 'You found me. Somebody really found me!'], [monster, 'I waited for such a long, long time.']], () => {
        Object.assign(boss, { room: player.room, gx: b.gx, gy: b.gy }); placeSprite(boss); Sounds.step(0.3);
        talk([[partner, 'Look! The boss is here!'], [boss, 'It was me. I was counting, and I got scared and ran away.'],
            ...(bossSolved() ? [[player, 'We know why. Somebody was counting with you.'], [boss, 'Yes! It was Skitterbone. I never told anybody.']] : []), [boss, 'I am so sorry. I should have come to find you.'], [monster, 'That is okay. You came. The game is over now.']], () => {
            sendMonsterAway(99999); Sounds.keyFound();
            const boy = makeGhost('boyTex', { v: 'amy', rate: 1.25 }, at.gx, at.gy);
            talk([[partner, 'He is not a monster any more. He is a little boy!'], [boy, 'Thank you for playing with me. Now I can go home.']], () => goodbye(scene, () => finish(scene, true), true));
        });
    });
}

// ---- 7. The doll goes free (both endings) ----
function goodbye(scene, then, secret) {
    moveDoll(true); song.hushed = true;
    const x = doll.gx, y = doll.gy, name = nameKnown() ? DOLL_NAME : 'little one';
    talk([[partner, 'Look, the doll is here!'], [doll, 'You kept your promise. Now I can leave this doll.']], () => {
        Sounds.keyFound(); doll.g.setVisible(false);
        const girl = makeGhost('kin2', TAPE_KID.voice, x, y);
        makeGhost('kin0', TAPE_MUM.voice, x - 0.8, y + 0.1); makeGhost('kin1', TAPE_DAD.voice, x + 0.1, y - 0.8);
        ghosts.slice(-3).forEach(o => o.sprite.setFrame(FRAME.WAVE));
        talk([[girl, 'Look! Mum and Dad came to get me!'], [player, `Goodbye, ${name}. We will never forget you.`], ...(nameKnown() ? [] : [[girl, 'I wish that somebody had found my name.']]),
            [partner, 'My dream was wrong. We all got out.'], [player, 'And our own ghosts are gone. We changed the future!'], ...(secret ? [[boss, 'My family. I am so sorry that I was too late.'], [girl, 'It is not your fault. We love you.'], [boss, 'I love you too. Good work, detectives.']]
                : [[girl, 'Please tell your boss that we love them.']])], () => {
            ghostsLeave(); Sounds.cheer();
            beginFright('bye', t => { if (t > 130) { endFright(); then(); } });
        });
    });
}
function finish(scene, secret) {
    runOver = true; useBtn.setVisible(false); goal('');
    store.set('night', ++night);
    store.set('chapter', secret ? 1 : 20);          // after the normal end, Play goes back to the choice
    store.set(secret ? 'endSecret' : 'endNormal', true); store.set('storyDone', true);
    endScreen(scene, secret ? 'THE SECRET END' : 'THE END', '#ffd76a', (bossSolved() ? '' : `🔍 Why was the boss scared? Clues: ${bossCount()}/4\n`) + (secret ? 'Somebody finally found him.\nEverybody went home.' : 'You all got away.\n🤫 But what if you say YES to him?'),
        secret ? '📖 Play again' : '🔀 Try again', () => startChapter(scene, secret ? 1 : 20));
    endBits.push(bigButton(scene, 400, 490, '🎬 Carry on: THE BIG CHAPTER', () => startBig(scene), { depth: 4501, w: 460, color: 0x8a6a1e }));
}

function updateSecrets() {
    ghosts.forEach(updateBubble);
    twinkleClues();
    blanketStar.setVisible(player.room === 'nursery' && !bonus && !nameKnown()).setScale(1 + Math.sin(Date.now() / 260) * 0.12);
    updateChandelier();
    wonderAboutMusic();
    if (!seeking || talking.on || fright) return;
    if (player.room === seeking.room && --giggleT <= 0) {       // he can't help it
        giggleT = 60 * 9;
        speak(IT_VOICE, 'You will never find me in here!'); caption('*hee hee...* "You will never find me in here!"', 170);
    }
}

// ---- 9. The ghosts of yourselves (chapter 3, at home) ----
const makeOurGhosts = (a, b) => [makeGhost('playerTex', { v: 'amy', rate: 0.9 }, a.gx, a.gy), makeGhost('partnerTex', { v: 'ryan', rate: 0.88 }, b.gx, b.gy)];
function twoTiles() {          // two free places by the back wall, side by side if possible
    const T = tilesNear().filter(t => !doll.g.visible || Math.hypot(t.gx - doll.gx, t.gy - doll.gy) > 0.9).sort((a, b) => a.gy - b.gy || a.d - b.d);
    return [T[0], T.find(t => t !== T[0] && Math.hypot(t.gx - T[0].gx, t.gy - T[0].gy) < 1.5) || T[1]];
}
function ourGhosts(then) {
    const R = ROOMS.flat, p = gridToWorld(R.x0 + 2.9, R.y0), words = 'DO NOT GO IN\nTHAT HOUSE';
    Sounds.knock(2); goal('');
    const t0 = tilesNear()[0];
    Object.assign(partner, { here: true, room: 'flat', gx: t0.gx, gy: t0.gy, path: [] });
    talk([[partner, 'Good morning! The door was open. Are you ready for work?'], [player, 'Wait. Look at the wall behind you!']], () => {
        wallWords.setPosition(p.x, p.y - 72).setAngle(26.5).setAlpha(1).setFontSize(22);
        beginFright('ourGhosts', t => {
            blackWant = 0.6;
            const n = Math.floor((t - 30) / 11);
            if (n > 0 && n <= words.length) { wallWords.setText(words.slice(0, n)); if (t % 33 === 0) Sounds.scrape(); }
            if (t < 340) return;
            fright.run = () => {};
            talk([[partner, 'The wall is writing all by itself!'], [player, 'No. Somebody is there. Look closely...']], () => {
                Sounds.dread();
                const [you, pal] = makeOurGhosts(...twoTiles());
                talk([[partner, 'Two ghosts! But they look just like US!'], [you, 'We are you. We are the ghosts of yourselves.'], [pal, 'We went into that house, and we never came out again.'],
                    [you, 'So we write on the walls, to warn you.'], [player, 'Then we will be very careful. We will change the future.'], [pal, 'Watch the walls. We will help you.']], () => {
                    ghostsLeave(); fright.t = 0; blackWant = 0;
                    fright.run = t => { wallWords.setAlpha(Math.max(0, 1 - t / 80)); if (t > 140) { clearGhosts(); endFright(); then(); } };
                });
            });
        });
    });
}

// ---- 10. Why did the boss get scared? ----
const bossBits = () => store.get('bossClues', 0), bossCount = () => [0, 1, 2, 3].filter(i => bossBits() >> i & 1).length, bossSolved = () => bossCount() === 4;
let clueStars = [];
function createBossClues(scene, wall) {
    const star = (room, clue, p) => clueStars.push({ room, clue, t: scene.add.text(p.x, p.y, '✨', { fontSize: '20px' }).setOrigin(0.5).setDepth(1311).setVisible(false) });
    // 0: an old photo in the hall
    const H = ROOMS.hall, g = scene.add.graphics().setDepth(12.5);
    wallQuad(g, H, 'back', 6.12, 6.88, 50, 88, 0x5a4326); const m = wallQuad(g, H, 'back', 6.2, 6.8, 54, 84, 0xb9a47c);
    for (const [k, c] of [[-5, 0x5a4a3a], [5, 0x7a5a5a]]) g.fillStyle(c, 1).fillCircle(m.x + k, m.y - 4 + k * 0.5, 3.5).fillRect(m.x + k - 3, m.y - 1 + k * 0.5, 6, 9);
    wall('hall', { name: 'old photo', kind: 'bossclue', clue: 0, x: 6 }); star('hall', 0, { x: m.x, y: m.y + 28 });
    // 1: numbers scratched in the basement wall
    const B = ROOMS.basement;
    [['10 9 8 7', 80, '#e8e2d4'], ['10 9 8 7', 66, '#c96a5a'], ['6 5 4 3', 50, '#e8e2d4'], ['6 5 4 3', 36, '#c96a5a']].forEach(([s, h, color], i) => {
        const p = gridToWorld(B.x0 + 6.45, B.y0); scene.add.text(p.x + i % 2 * 3, p.y - h, s, { fontSize: '11px', color, fontStyle: 'bold' }).setOrigin(0.5).setAngle(26.5).setDepth(12.6);
    });
    wall('basement', { name: 'scratches', kind: 'bossclue', clue: 1, x: 6 }); const b = gridToWorld(B.x0 + 6.45, B.y0); star('basement', 1, { x: b.x, y: b.y - 100 });
    // 2: a torn page on the floor of the secret room
    const S = ROOMS.secret, q = (x, y) => gridToWorld(S.x0 + x, S.y0 + y), f = scene.add.graphics().setDepth(6);
    f.fillStyle(0xf4ecd4, 1).fillPoints([q(5.2, 3.9), q(5.75, 3.8), q(5.85, 4.4), q(5.5, 4.35), q(5.3, 4.6)], true).lineStyle(1, 0x4a4438, 1);
    for (const y of [4, 4.12, 4.24]) { const u = q(5.32, y), v = q(5.68, y); f.lineBetween(u.x, u.y, v.x, v.y); }
    addSpot(scene, 'secret', { name: 'torn page', kind: 'bossclue', clue: 2, x: 5.2, y: 3.8, w: 0.6, d: 0.7, h: 1, color: 0xf4ecd4 }); star('secret', 2, { x: q(5.5, 4.2).x, y: q(5.5, 4.2).y - 20 });
    // 3: a poster in the Street
    const T = ROOMS.street, w = scene.add.graphics().setDepth(12.5);
    wallQuad(w, T, 'back', 10.15, 10.85, 40, 88, 0xe6dcc0); const p = wallQuad(w, T, 'back', 10.3, 10.7, 50, 70, 0xb9a47c); wallQuad(w, T, 'back', 10.22, 10.78, 76, 84, 0xa8322a);
    w.fillStyle(0x4a3a2a, 1).fillCircle(p.x, p.y - 2, 4);
    wall('street', { name: 'old poster', kind: 'bossclue', clue: 3, x: 10 }); star('street', 3, { x: p.x, y: p.y - 40 });
}
const clueReady = i => i === 3 ? phase === 'city' && !finale : phase === 'house' && runDone;
function twinkleClues() {
    const k = 0.6 + Math.sin(player.sprite.scene.time.now / 350) * 0.4;
    for (const o of clueStars) o.t.setVisible(o.room === player.room && clueReady(o.clue) && !(bossBits() >> o.clue & 1) && blackout < 0.3).setAlpha(k);
}
const BOSS_CLUES = [
    [[player, 'An old photo of two children, playing hide and seek.'], [partner, 'I know that face. One of them is our boss!'], [player, 'And the boy... I think he is the one who is still hiding.']],
    [[player, 'Somebody scratched numbers here, counting down from ten.'], [partner, 'But look! Every number is here two times.'], [player, 'And the writing is different. TWO people were counting.']],
    [[player, 'It is a torn page, from the diary of our boss.'], [LETTER_BOSS, 'I closed my eyes and started counting. Ten, nine, eight.'], [LETTER_BOSS, 'And then I heard another voice, counting with me.'], [LETTER_BOSS, 'It came from down on the floor, and it was crawling closer.'],
        [LETTER_BOSS, 'It whispered its name to me. It said: I am Skitterbone.']],
    [[player, 'A very old poster. It says that a boy is missing.'], [player, 'It says that only two children were in the house that day.'], [partner, 'Only two? The boss, and the boy who was hiding...']]];
function readBossClue(i) {
    if (!clueReady(i)) { caption(i === 3 ? (finale ? 'No time to read now!' : 'The letters keep moving. I cannot read it.') : 'Not now!', 140); return; }
    const isNew = !(bossBits() >> i & 1);
    if (isNew) { store.set('bossClues', bossBits() | 1 << i); Sounds.keyFound(); floatText(player.sprite.scene, player.sprite.x, player.sprite.y - 80, '+1 🔍'); }
    talk(BOSS_CLUES[i], () => {
        if (!isNew) return;
        if (bossSolved()) solveBoss(); else caption(`🔍 Boss clues: ${bossCount()}/4`, 220);
    });
}
function solveBoss() {
    talk([[player, 'Wait. Now I know why the boss got so scared!'], [player, 'The boss was counting, and another voice counted too.'], [partner, 'Maybe it was the boy?'],
        [player, 'No. He was hiding. And nobody else was in the house.'], [partner, 'Then... who was counting?']], () => {
        crawlerVisit('solved', 'Ready or not, here I come again.', () =>
            talk([[partner, 'Skitterbone! THAT was counting with the boss!'], ...musicReveal(), [player, 'And it is still here. No wonder the boss ran home.']], () => { Sounds.cheer(); caption('🔍 You solved the mystery of the boss!', 260); }));
    });
}

// ---- The chandelier ----
// Owner: "make a chanedelier drop". It hangs over the table in the Hall. Once,
// after the first clue, the chain breaks and it crashes down right next to you
// (on the table, so nobody is hurt and nothing is blocked). Its light is gone.
let chand = null;
function createChandelier(scene) {
    const R = ROOMS.hall, p = gridToWorld(R.x0 + 5, R.y0 + 5), chain = scene.add.graphics(), body = scene.add.graphics(), wreck = scene.add.graphics();
    chain.lineStyle(3, 0x8a6a30, 1).lineBetween(0, -400, 0, -34);
    body.lineStyle(4, 0xb98d3e, 1).strokeEllipse(0, 0, 92, 30).lineBetween(-46, 0, 0, -34).lineBetween(46, 0, 0, -34).lineBetween(-20, 13, 0, -34).lineBetween(20, 13, 0, -34);
    body.fillStyle(0xd9ae58, 1).fillCircle(0, -34, 6).fillCircle(0, 4, 5);
    for (const [x, y] of [[-46, 0], [-26, 12], [0, 15], [26, 12], [46, 0], [-24, -12], [24, -12]]) {
        body.fillStyle(0xe8dfc4, 1).fillRect(x - 2, y - 12, 5, 12).fillStyle(0xffc04d, 1).fillEllipse(x + 0.5, y - 16, 5, 9);
        body.fillStyle(0xbfe3f2, 0.9).fillTriangle(x - 3, y + 3, x + 3, y + 3, x, y + 13);
    }
    // the wreck on the table
    wreck.fillStyle(0x0a080c, 0.45).fillEllipse(0, 4, 116, 46);
    wreck.lineStyle(4, 0x9a7534, 1).strokeEllipse(-6, -4, 88, 26).lineBetween(-46, -2, 14, -26).lineBetween(36, -6, 14, -26).lineBetween(-12, 9, 14, -26);
    const r = new Phaser.Math.RandomDataGenerator(['glass']);
    for (let i = 0; i < 46; i++) { const a = r.frac() * 6.28, d = 20 + r.frac() * 68, x = Math.cos(a) * d, y = 6 + Math.sin(a) * d * 0.45, s = 2 + r.frac() * 3; wreck.fillStyle(0xbfe3f2, 0.85).fillTriangle(x, y - s, x + s, y + s, x - s, y + s * 0.6); }
    for (const x of [-34, -8, 24]) wreck.fillStyle(0xe8dfc4, 1).fillRect(x, 2, 13, 4);
    chand = { top: p.y - 172, x: p.x, land: p.y - 30, down: false, wait: 100, body: scene.add.container(p.x, p.y - 172, [chain, body]).setDepth(130), chain, wreck: wreck.setPosition(p.x, p.y - 28).setDepth(112) };
    hangChandelier();
}
function hangChandelier() {
    Object.assign(chand, { down: false, wait: 100 });
    chand.body.setPosition(chand.x, chand.top).setAngle(0).setVisible(true); chand.chain.setVisible(true); chand.wreck.setVisible(false);
    ROOMS.hall.candles[0].out = false;
}
function updateChandelier() {
    const C = chand, P = player, R = ROOMS.hall;
    if (C.down || P.room !== 'hall' || phase !== 'house' || !runDone || keysFound < 1 || fright || talking.on || bomb || P.hidden || P.search || runOver) return;
    if (!['locked', 'away', 'idle', 'walk'].includes(monster.state) || monsterDistance() === 0 || mummies.some(m => m.room === 'hall')) return;
    if (Math.hypot(P.gx - R.x0 - 5, P.gy - R.y0 - 5) > 3.2 || --C.wait > 0) return;
    C.down = true;
    beginFright('chandelier', t => {
        if (t === 1) { Sounds.creak(0.5); caption('Creeeak... LOOK UP!', 110); }
        if (t < 85) { C.body.setAngle(Math.sin(t / 7) * t * 0.09); if (t === 50) Sounds.creak(0.6); return; }
        const f = (t - 85) / 24;
        if (f < 1) { C.chain.setVisible(false); C.body.setAngle(8 + f * 14).setY(C.top + (C.land - C.top) * f * f); return; }
        if (t === 109) {
            C.body.setVisible(false); C.wreck.setVisible(true); R.candles[0].out = true;
            Sounds.crash(); captionFrames = 0; captionText.setAlpha(0);
            if (veryScary) P.sprite.scene.cameras.main.shake(260, 0.008);
            for (const s of [P.sprite, partner.sprite]) floatText(s.scene, s.x, s.y - 80, '😱');
        }
        if (t > 190) {
            endFright();
            talk([[partner, 'That nearly fell right on top of us!'], [player, 'It did not just fall. Look, somebody cut the chain.'], ...(veryScary ? [[DARK_VOICE, 'Oops. I missed you. I will try again.']] : [])]);
        }
    });
}

// ---- Who is playing the music? ----
// Owner: "you and your partner can (hear) the music and wander whos playing
// it". Once in each place, when it is calm and the song really is playing.
// The music stops when they ask, as if somebody heard them.
let heardMusic = [], musicT = 0;
const MUSIC_TALK = {
    outside: [[() => partner, 'Do you hear that music?'], [() => player, 'Yes. But the whole city is empty. Who is playing it?']],
    house: [[() => player, 'Listen. There is music in this house.'], [() => partner, 'I looked in every room, but nobody is playing.'], [() => player, 'Then where is it coming from?']],
    hospital: [[() => partner, 'The music is different in here.'], [() => player, 'And that is not the doll. So who is playing it?']]
};
const MUSIC_STOPS = { outside: 'The music stopped. Did it hear us?', house: 'It stopped, right when you asked!', hospital: 'Now it is quiet. Somebody is listening to us.' };
function wonderAboutMusic() {
    const now = songPlace(), S = placeSongs[now];
    const good = now && !musicKnown && phase !== 'dream' && phase !== 'bonus' && !song.on && !heardMusic.includes(now) && S && S.ok && !S.el.paused && !Sounds.muted && (phase !== 'house' || runDone) && !finale && !winT && !dreamEndT
        && !fright && !talking.on && !bomb && !runOver && !isAlone(player.room) && !player.hidden && !player.search && partner.here && partner.room === player.room
        && ['locked', 'away', 'idle', 'walk'].includes(monster.state) && monsterDistance() > 0 && !mummies.some(m => m.room === player.room);
    if (!good) { musicT = Math.max(0, musicT - 1); return; }
    if (++musicT < 60 * 7) return;
    musicT = 0; heardMusic.push(now); frightGap = Math.max(frightGap, 60 * 8);
    talk(MUSIC_TALK[now].map(([who, text]) => [who(), text]), () => {
        music.hush = Sounds.ctx.currentTime + 9;
        beginFright('music', t => {
            if (t < 110) return;
            endFright();
            talk([[partner, MUSIC_STOPS[now]], ...(heardMusic.length === 3 ? [[player, 'The music follows us everywhere we go.'], [partner, 'So the one who plays it must be following us too.']] : [])],
                () => caption('🎵 ...and then the music starts again.', 200));
        });
    });
}
