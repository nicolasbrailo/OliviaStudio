// ===========================
// FRIGHTS: the 8 very scary things (Options: 😱 Very scary / 🙂 A bit scary)
// ===========================
// The owner asked "do you have any very scary things we can add" and picked
// "all of them they are to good". They only happen when veryScary is on
// (store 'veryScary'), each once per story (frightDone, reset by
// resetStory), and only while calm() so they never pile up on a chase.
//   mirror  hall wall: your reflection smiles, but you did not
//   wrong   your partner calls from another room... so who is next to you?
//   dark    your flashlight dies: two eyes, closer each time
//   phone   kitchen wall: your own voice says "do not turn around"
//   picture hall: a new picture, of you, from today
//   bed     hide under the bed: something is already there
//   song    nursery: the doll's song plays, but the doll is not singing
// "and more ideas that are super duper scary":
//   steps   you stop walking, and somebody else takes three more steps
//   writing words write themselves on the wall (a clue to the secret room)
//   empty   the faces leave the pictures: red eyes all round you in the dark
//   count   outside: the lights go out while something counts down from ten
// While `fright` is set the player and the monsters stand still. fright.run
// is called every frame (not during a talk) with fright.t counting up.
// Scary by waiting and by what you see: no blood, no screams, slow fades only.

let veryScary = store.get('veryScary', true), ultraScary = store.get('ultraScary', false);
// One button, three levels (title screen and Options). Owner: "make a button
// saying ultra scary wich means its super duper ultra": darker, the frights
// come back again and again, a faster IT, shapes in the corners,
// and a big face in the dark (not when 👻 Boo face is off).
const scaryLabel = () => !veryScary ? '🙂 A bit scary' : ultraScary ? '💀 ULTRA SCARY' : '😱 Very scary';
function nextScary() {
    if (!veryScary) veryScary = true; else if (!ultraScary) ultraScary = true; else veryScary = ultraScary = false;
    store.set('veryScary', veryScary); store.set('ultraScary', ultraScary);
    if (ultraScary) Sounds.dread();
}
const ultra = () => veryScary && ultraScary;
let oldFrights = [], spook = null;
let fright = null, frightDone = {}, frightGap = 480, blackout = 0, blackWant = 0, hideT = 0, stillT = 0, ringT = 0;
let frightEyes = null, closeUp = null, closeText = null, mirrorYou = null, pictureYou = null, wallWords = null, emptyFaces = null, wasWalking = 0, stepsT = 0;
const FAR_PARTNER = { name: 'Far', voice: { v: 'ryan', rate: 1.05 } }, PHONE_VOICE = { name: 'Phone', voice: { v: 'amy', rate: 0.9 } }, DARK_VOICE = { name: 'Dark', voice: { v: 'joe', rate: 0.8 } };

function createFrights(scene) {
    const H = ROOMS.hall, K = ROOMS.kitchen, g = scene.add.graphics().setDepth(12.5);        // over the broken wall (dream.js leaks)
    wallQuad(g, H, 'back', 8.08, 8.92, 18, 98, 0x8a6a30);
    const m = wallQuad(g, H, 'back', 8.16, 8.84, 23, 93, 0x8fa9bd);
    wallQuad(g, H, 'back', 8.22, 8.32, 60, 88, 0xc4d6e2);
    addSpot(scene, 'hall', { name: 'mirror', kind: 'mirror', x: 8, y: 0, w: 1, d: 0, h: 100 });
    mirrorYou = scene.add.sprite(m.x, m.y + 27, 'playerTex', 0).setOrigin(0.5, 1).setScale(1.05).setAlpha(0.85).setDepth(12.6).setVisible(false);
    wallQuad(g, K, 'back', 4.2, 4.8, 48, 88, 0x5a1f28);
    const p = wallQuad(g, K, 'back', 4.27, 4.73, 52, 84, 0x7c2f38);
    g.fillStyle(0xe8dfc4, 1).fillCircle(p.x, p.y + 6, 6).fillStyle(0x222222, 1).fillCircle(p.x, p.y + 6, 2.5);
    g.lineStyle(5, 0x15121e, 1).lineBetween(p.x - 9, p.y - 13, p.x + 9, p.y - 5);
    addSpot(scene, 'kitchen', { name: 'old phone', kind: 'phone', x: 4, y: 0, w: 1, d: 0, h: 92 });
    const at = gridToWorld(H.x0, H.y0 + 3.45);          // over the first picture in the hall
    pictureYou = scene.add.sprite(at.x, at.y - 47, 'playerTex', 0).setOrigin(0.5, 1).setCrop(6, 3, 20, 19).setScale(1.05).setDepth(10.6).setVisible(false);
    frightEyes = scene.add.graphics().setDepth(1311);
    closeUp = scene.add.graphics().setScrollFactor(0).setDepth(1470).setPosition(400, 290).setVisible(false);
    closeText = scene.add.text(400, 508, '', { fontSize: '26px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0).setDepth(1471);
    wallWords = scene.add.text(0, 0, '', { fontSize: '30px', color: '#e8e2d4', fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 5 }).setOrigin(0.5).setDepth(1312);
    emptyFaces = scene.add.graphics().setDepth(10.7).setVisible(false);
    for (const m of pictureEyes) emptyFaces.fillStyle(0x0c0b0f, 1).fillEllipse(m.x, m.y - 1, 17, 24);
    makeSpook(scene);
}

// Your own face, big. k = 0 normal .. 1 a much too big smile
function drawCloseUp(k, redEyed) {
    const g = closeUp.clear();
    g.fillStyle(0x020208, 0.82).fillRect(-400, -290, 800, 600);
    if (redEyed) g.fillStyle(0x7a6030, 1).fillRect(-150, -205, 300, 385).fillStyle(0x1c1a20, 1).fillRect(-134, -189, 268, 353);
    else g.fillStyle(0x8a6a30, 1).fillEllipse(0, -12, 330, 420).fillStyle(0x5d7284, 1).fillEllipse(0, -12, 298, 388);
    g.fillStyle(0x4a301c, 1).fillEllipse(0, -20, 206, 232).fillRect(-103, -20, 34, 130).fillRect(69, -20, 34, 130);
    g.fillStyle(0xb08a56, 1).fillEllipse(0, 146, 180, 66);
    g.fillStyle(0xd9b397, 1).fillRect(-20, 78, 40, 46);
    g.fillStyle(0xf5d0b5, 1).fillEllipse(0, 0, 164, 204);
    g.fillStyle(0x5d3e26, 1).slice(0, -36, 84, Math.PI, 0).fillPath();
    for (const s of [-1, 1]) {
        g.fillStyle(0xffffff, 1).fillEllipse(s * 35, 0, 34, 24 + 14 * k);
        g.fillStyle(0x07060a, 1).fillCircle(s * 35, 0, 7 + 8 * k);
        if (redEyed) g.fillStyle(0xff2a2a, 0.3).fillCircle(s * 35, 0, 22).fillStyle(0xff4a3a, 1).fillCircle(s * 35, 0, 8);
        else g.fillStyle(0xffffff, 1 - k).fillCircle(s * 35 + 3, -4, 2.5);
        g.fillStyle(0x4a301c, 1).fillRect(s * 35 - 16, -26 - 8 * k, 32, 5);
    }
    const w = 20 + 42 * k, edge = i => ({ x: -w + i * w / 10, y: 52 + 26 * k * (1 - Math.pow(i / 10 - 1, 2)) - 14 * k }), top = [], low = [];
    for (let i = 0; i <= 20; i++) { const p = edge(i), open = (1 - Math.pow(i / 10 - 1, 2)) * (4 + 12 * k); top.push(p); low.unshift({ x: p.x, y: p.y + open }); }
    g.fillStyle(0x4a1c26, 1).fillPoints(top.concat(low), true);
    closeUp.setVisible(true);
}

// ---- Starting and stopping ----
function beginFright(kind, run) {
    frightDone[kind] = true;
    if (!talking.on) stopSpeech();           // no small talk left over from before
    fright = { kind, t: 0, run };
    Object.assign(player, { path: [], goal: null, search: null });
    if (card) { card.destroy(); card = null; }        // no chapter name on top
    captionFrames = 0; captionText.setAlpha(0);
}
function endFright() {
    if (fright && ultra() && ['dark', 'empty', 'count', 'wrong', 'song', 'bed', 'mirror', 'writing', 'face', 'crawl'].includes(fright.kind)) {
        oldFrights.push(fright.kind);
        if (oldFrights.length > 3) delete frightDone[oldFrights.shift()];         // may happen again
    }
    fright = null; blackWant = 0; frightGap = ultra() ? 60 * 6 : 60 * 12; hideT = 0;
    frightEyes.clear(); closeUp.setVisible(false); closeText.setText('').setScale(1); wallWords.setText(''); emptyFaces.setVisible(false); shadowSprite.setVisible(false); crawler.sprite.setVisible(false); music.near = 1;
    partner.voice.rate = 1.05;
}
function resetFrights() { endFright(); frightDone = {}; oldFrights = []; spookGone(); frightGap = ultra() ? 240 : 480; blackout = music.hush = 0; ringT = 60 * 10; }

// The story parts where they may happen
const frightTime = () => veryScary && !finale && !winT && ((phase === 'house' && runDone) || (phase === 'city' && outsideReady));
const calm = () => frightTime() && !fright && !talking.on && !bomb && !runOver && !player.search
    && ['locked', 'away', 'idle', 'walk'].includes(monster.state) && monsterDistance() > 0 && !mummies.some(m => m.room === player.room);

function updateFrights(scene) {
    blackout += (blackWant - blackout) * 0.09;
    updateReflection(scene);
    pictureYou.setVisible(veryScary && phase === 'house' && (!!frightDone.picture));
    updateSpook();
    if (fright) { if (!talking.on) { fright.t++; fright.run(fright.t); } return; }
    if (!calm()) { hideT = 0; return; }
    if (player.hidden) {
        hideT = ['bed', 'hbed'].includes(player.hidden.style) ? hideT + 1 : 0;
        if (hideT > 110 && !frightDone.bed) underTheBed();
        return;
    }
    hideT = 0;
    if (phoneRings() && --ringT <= 0) { ringT = 340; Sounds.ring(); if (captionFrames <= 0) caption('📞 Ring ring! The old phone in the Kitchen!', 150); }
    extraSteps();
    if (--frightGap > 0 || player.path.length) return;
    const room = player.room, near = partner.room === room && Math.hypot(partner.gx - player.gx, partner.gy - player.gy) < 2.6;
    if (room === 'basement' || isAlone(room)) return;
    if (ultra() && jumpScaresOn && !frightDone.face && Object.keys(frightDone).length > 1) faceInTheDark();
    else if (room === 'nursery' && !frightDone.song && doll.g.visible) notHerSong();
    else if (room === 'hall' && keysFound >= 2 && phase === 'house' && !frightDone.picture) newPicture();
    else if ((keysFound >= 1 || phase === 'city') && near && !frightDone.wrong) wrongPartner();
    else if (phase === 'house' && keysFound >= 1 && room !== 'hall' && !shelfOpen && !frightDone.writing) wallWriting();
    else if ((keysFound >= 1 || phase === 'city') && !frightDone.crawl && (heardMusic.length || !music.on || Sounds.muted)) crawlerVisit('crawl', 'Three, two, one. Now I can see you.', () => talk([[partner, 'What was THAT? It was crawling on the floor!'], [player, 'Is there more than one monster in here?'], ...musicReveal()]));      // crawler.js
    else if (phase === 'house' && keysFound >= 2 && ROOMS[room].pictures.length && !frightDone.empty) emptyPictures();
    else if (phase === 'city' && !ROOMS[room].indoor && !frightDone.count) countDown();
    else if (keysFound >= 2 && !frightDone.dark) lightsOut();
}

// ---- 1. The mirror ----
function updateReflection(scene) {
    const P = player, d = P.room === 'hall' ? Math.hypot(P.gx - (ROOMS.hall.x0 + 8.5), P.gy - 0.5) : 9;
    mirrorYou.setVisible(d < 1.7 && !P.hidden);
    stillT = d < 1.7 && !P.path.length && !talking.on ? stillT + 1 : 0;
    // stand still and it waves at you
    mirrorYou.setFrame(veryScary && frightDone.mirror && stillT % 300 > 200 ? FRAME.WAVE : P.sprite.frame.name).setFlipX(!P.sprite.flipX);
}
function useMirror() {
    if (!calm() || frightDone.mirror) { caption(frightDone.mirror ? 'I am not looking in there again!' : 'Just me. I look tired.', 140); return; }
    beginFright('mirror', t => {
        const k = Phaser.Math.Clamp((t - 130) / 130, 0, 1);
        drawCloseUp(k * k, false);
        if (t === 1) closeText.setText('Just me...');
        if (t === 125) { closeText.setText(''); Sounds.dread(); }
        if (t === 270) closeText.setText('...I am not smiling.');
        if (t === 300) Sounds.heartbeat(0.4);
        if (t > 390) { endFright(); talk([[player, 'My reflection smiled at me! But I did not smile!'], [partner, 'Do not look in the mirror again.']]); }
    });
}

// ---- 2. The wrong partner ----
function wrongPartner() {
    beginFright('wrong', () => {});
    talk([[FAR_PARTNER, 'Hello? Where did you go? I am all alone out here!'], [player, `That is ${PARTNER_NAME}, shouting from another room...`], [player, 'So who is standing next to me?']], () => {
        partner.voice.rate = 0.82; blackWant = 0.55; Sounds.dread();
        const s = partner.sprite, k = s.flipX ? -1 : 1;
        for (const x of [3.5, 9.5]) frightEyes.fillStyle(0xff2a2a, 0.3).fillCircle(s.x + k * x, s.y - 47, 6).fillStyle(0xff4a3a, 1).fillCircle(s.x + k * x, s.y - 47, 2.6);
        talk([[partner, 'I am right here. I was always right here.']], () => {
            fright.t = 0;
            fright.run = t => {
                if (t === 1) blackWant = 1;
                if (t === 60) { frightEyes.clear(); player.cameIn = arrivalSpot(Object.keys(ROOMS[player.room].links)[0], player.room); Object.assign(partner, { room: '', path: [], delay: 100 }); partner.voice.rate = 1.05; Sounds.breath(); }
                if (t === 120) blackWant = 0;
                if (t > 210 && partner.room === player.room) {
                    endFright();
                    talk([[partner, 'There you are! I was looking everywhere for you!'], [player, 'Then that was not you, standing next to me...']]);
                }
            };
        });
    });
}

// ---- 3. Lights out ----
function lightsOut() {
    const from = randomFreeTile(player.room, 3.5) || randomFreeTile(player.room, 2), a = gridToWorld(from.gx, from.gy), b = gridToWorld(player.gx, player.gy);
    const STEP = 110;
    beginFright('dark', t => {
        blackWant = 1;
        if (t === 1) { Sounds.click(); caption('My flashlight! It went out!', 110); }
        frightEyes.clear();
        const n = Math.floor((t - 90) / STEP), u = (t - 90) % STEP;
        if (t >= 90 && n < 4) {
            const f = [1, 0.7, 0.42, 0.16][n], r = [2.2, 3.2, 5, 9][n], x = b.x + (a.x - b.x) * f + (n === 3 ? 26 : 0), y = b.y - 62 + (a.y - b.y) * f;
            const open = Math.min(1, u / 14, (STEP - 22 - u) / 10);          // they open slowly, look, and close
            if (open > 0) for (const s of [-1, 1]) frightEyes.fillStyle(0xf4e9c0, 0.2 * open).fillCircle(x + s * r * 2, y, r * 2).fillStyle(0xf4e9c0, 1).fillEllipse(x + s * r * 2, y, r * 2, r * 2 * open).fillStyle(0x07060a, 1).fillEllipse(x + s * r * 2, y, r * 0.7, r * 1.5 * open);
            if (u === 1) { Sounds.heartbeat(0.2 + n * 0.1); if (n) Sounds.step(0.2 + n * 0.1); }
            if (n === 1 && u === 20) caption('Two eyes...', 80);
            if (n === 2 && u === 20) caption('They are closer!', 80);
            if (n === 3 && u === 10) { Sounds.breath(); speak(DARK_VOICE, 'I can see you in the dark.'); caption('"I can see you in the dark."', 110); }
        }
        if (t === 90 + STEP * 4 + 20) blackWant = 0;
        if (t > 90 + STEP * 4 + 60) { endFright(); talk([[partner, 'The light is back. Was somebody standing here?'], [player, 'I do not want to know. Keep walking!']]); }
    });
}

// Is your flashlight shining on it? (for the ghost)
// The stone statues that lived here are gone (owner: "they are to annoying").
function inLight(S) {
    const s = player.sprite, dx = S.sprite.x - s.x, dy = S.sprite.y - 30 - (s.y - 34);
    return Math.hypot(dx, dy) < 370 && Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - dark.angle)) < 0.62;
}

// ---- 5. The phone ----
const phoneRings = () => !frightDone.phone && phase === 'house' && keysFound >= 1 && ['kitchen', 'hall'].includes(player.room);
function usePhone() {
    if (!calm() || !phoneRings()) { caption('No sound. The phone is dead.', 130); return; }
    beginFright('phone', () => {});
    Sounds.click();
    talk([[player, 'Hello? This is the detective speaking.'], [PHONE_VOICE, 'Listen to me. Do not turn around.'], [player, 'Wait. That is MY voice on the phone!']], () => {
        // somebody tall is standing behind you
        const R = ROOMS[player.room], x = player.gx - R.x0, y = player.gy - R.y0;
        const [dx, dy] = [[-1, 1], [-1, 2], [1, -1], [0, 2], [0, 1]].find(([a, b]) => !blocked(player.room, x + a, y + b)) || [0, 1];
        const w = gridToWorld(player.gx + dx, player.gy + dy);
        shadowSprite.setPosition(w.x, w.y).setDepth(100 + x + y + dx + dy).setAlpha(0).setVisible(true);
        shadowSprite.scene.tweens.add({ targets: shadowSprite, alpha: 1, duration: 900 });
        Sounds.dread();
        talk([[PHONE_VOICE, 'It is standing right behind you.']], () => {
            fright.t = 0;
            fright.run = t => {
                if (t === 1) Sounds.breath();
                if (t === 60) blackWant = 1;
                if (t === 115) { shadowSprite.setVisible(false); blackWant = 0; }
                if (t > 160) { endFright(); talk([[partner, 'Who was that on the phone?'], [player, 'It was me. And something was behind me...']]); }
            };
        });
    });
}

// ---- 6. The new picture ----
function newPicture() {
    beginFright('picture', () => {});
    talk([[partner, 'Look at the wall. That picture was not here before.'], [player, 'I will take a closer look...']], () => {
        fright.t = 0;
        fright.run = t => {
            drawCloseUp(0.12, true);
            if (t === 1) Sounds.dread();
            if (t === 70) closeText.setText('It is a picture of YOU.');
            if (t === 170) closeText.setText('And the date on it is... TODAY.');
            if (t > 300) { endFright(); talk([[player, 'Somebody is watching us in this house.'], [partner, 'Then we should hurry and find the clues!']]); }
        };
    });
}

// ---- 7. Under the bed ----
function underTheBed() {
    const S = player.hidden, side = S.w >= S.d ? gridToWorld(S.gx + S.w * 0.5, S.gy + S.d) : gridToWorld(S.gx + S.w, S.gy + S.d * 0.5);
    beginFright('bed', t => {
        if (t === 1) { blackWant = 0.6; Sounds.breath(); caption('Do you hear that? Something is breathing...', 170); }
        if (t === 130) Sounds.breath();
        if (t > 150) {
            const open = Math.min(1, (t - 150) / 25);
            frightEyes.clear();
            for (const k of [-6, 6]) frightEyes.fillStyle(0xf4e9c0, 0.25).fillCircle(side.x + k, side.y - S.h * 0.25, 6).fillStyle(0xf4e9c0, 1).fillEllipse(side.x + k, side.y - S.h * 0.25, 6, 6 * open);
        }
        if (t === 215) talk([[DARK_VOICE, 'This is my hiding place. Go and find your own.']], () => {
            stopHiding(); endFright();
            caption('Something was ALREADY under the bed!', 200);
        });
    });
}

// ---- 8. The song, but not the doll ----
function notHerSong() {
    beginFright('song', t => {
        if (t % 34 === 1) {          // the same tune, lower and slower, from nowhere
            const n = (t - 1) / 34, ctx = Sounds.ctx;
            if (ctx && ctx.state === 'running' && !song.gain) { song.gain = ctx.createGain(); song.gain.gain.value = 0.9; song.gain.connect(Sounds.master); }
            if (song.gain && SONG_TUNE[n]) chime(SONG_TUNE[n] - 12, ctx.currentTime + 0.05, 0.22);
        }
        if (t === 40) caption('♪ ... ♪', 200);
        if (t < 330) return;
        blackWant = 0.45;
        talk([[player, 'The doll is singing her song again.'], [doll, 'No. I am not singing. Listen...'], [DARK_VOICE, SONG_WORDS[0]], [player, 'Then who is singing?']], () => {
            stopSong(); Sounds.creak(0.3); endFright();
            caption('The song stopped.', 140);
        });
    });
}

// ---- And more ----
// You stop. The footsteps don't.
function extraSteps() {
    const walking = player.walkT > 0;
    if (wasWalking > 70 && !walking && stepsT <= -60 * (ultra() ? 8 : 25)) stepsT = 75;
    wasWalking = walking ? wasWalking + 1 : 0;
    stepsT--;
    if (stepsT > 0 && stepsT % 24 === 0) Sounds.step(0.3);
    if (stepsT === 1 && !frightDone.steps) { frightDone.steps = true; caption('I stopped walking. So who was that?', 200); }
}
function wallWriting() {
    const R = ROOMS[player.room], p = gridToWorld(R.x0 + R.w / 2, R.y0), words = 'LOOK BEHIND\nTHE BOOKS';
    wallWords.setPosition(p.x, p.y - 72).setAngle(26.5).setAlpha(1).setFontSize(26);
    beginFright('writing', t => {
        blackWant = 0.6;
        if (t === 1) caption('Something is scratching on the wall...', 170);
        const n = Math.floor((t - 50) / 12);
        if (n > 0 && n <= words.length) { wallWords.setText(words.slice(0, n)); if (t % 36 === 0) Sounds.scrape(); }
        if (t === 330) makeOurGhosts(...twoTiles());          // it is them (chapter 3)
        if (t === 420) ghostsLeave();
        if (t > 420) wallWords.setAlpha(Math.max(0, 1 - (t - 420) / 50));
        if (t > 555) { clearGhosts(); endFright(); talk([[partner, 'It was our own ghosts again!'], [player, 'They are helping us. Behind the books? That is the Library!']]); }
    });
}
function emptyPictures() {
    const all = [], R = ROOMS[player.room], c = gridToWorld(R.x0 + R.w / 2, R.y0 + R.h / 2);
    for (let i = 0; i < 11; i++) all.push({ x: c.x + Math.cos(i * 2.4) * (90 + i * 19), y: c.y - 60 + Math.sin(i * 2.4) * (50 + i * 11) });
    beginFright('empty', t => {
        emptyFaces.setVisible(true); redEyes.setVisible(false); pictureYou.setVisible(false);
        if (t === 1) { Sounds.creak(0.3); caption('The picture is empty! Where did the face go?', 190); }
        if (t === 150) { blackWant = 1; Sounds.dread(); }
        if (t > 200) {
            frightEyes.clear();
            const n = Math.min(all.length, 1 + Math.floor((t - 200) / 26));
            if (t < 560) for (let i = 0; i < n; i++) for (const k of [-6, 6]) frightEyes.fillStyle(0xff2a2a, 0.25).fillCircle(all[i].x + k, all[i].y, 9).fillStyle(0xff4a3a, 1).fillEllipse(all[i].x + k, all[i].y, 7, 7 * Math.min(1, (t - 200 - i * 26) / 15));
            if (t < 486 && t % 52 === 20) Sounds.heartbeat(0.35);
        }
        if (t === 330) caption('They are all around us...', 150);
        if (t === 500) { speak(DARK_VOICE, 'We can see you from every wall.'); caption('"We can see you from every wall."', 120); }
        if (t === 600) blackWant = 0;
        if (t > 640) { redEyes.setVisible(true); endFright(); talk([[partner, 'The faces are back in the pictures!'], [player, 'Do not touch them. Just keep walking.']]); }
    });
}
function countDown() {
    beginFright('count', t => {
        const n = 10 - Math.floor((t - 60) / 48);
        if (t === 1) { caption('Shhh. Somebody is counting...', 150); speak(DARK_VOICE, 'Ten, nine, eight, seven, six, five, four, three, two, one.'); }
        blackWant = Math.min(1, t / 400);
        if (t >= 60 && n > 0) { closeText.setText(`${n}`).setScale(1 + (10 - n) * 0.18); if ((t - 60) % 48 === 0) Sounds.heartbeat(0.15 + (10 - n) * 0.03); }
        if (n === 0) closeText.setText('');
        if (t === 590) { speak(DARK_VOICE, 'Ready or not, here I come!'); closeText.setScale(1).setText('READY OR NOT...'); Sounds.breath(); }
        if (t === 740) { closeText.setText(''); blackWant = 0; }
        if (t > 780) { endFright(); talk([[partner, 'Who was counting in the dark?'], [player, 'Somebody who is still looking for us.']]); }
    });
}

// ULTRA only: a huge pale face comes up out of the dark, right in front of you
function drawDarkFace(k) {
    const g = closeUp.clear(), z = 0.35 + 1.05 * k * k;
    g.fillStyle(0x020208, 1).fillRect(-400, -290, 800, 600);
    if (k > 0.01) {
        const E = (col, a, x, y, w, h) => g.fillStyle(col, a * Math.min(1, k * 1.6)).fillEllipse(x * z, y * z, w * z, h * z);
        E(0x4b4a58, 0.6, 0, 0, 320, 470); E(0xcfcabf, 1, 0, 0, 290, 440); E(0xa8a298, 1, -70, 60, 60, 120); E(0xa8a298, 1, 70, 60, 60, 120); E(0xcfcabf, 1, 0, 40, 180, 260);
        for (const s of [-1, 1]) { E(0x8d877f, 1, s * 64, -62, 104, 118); E(0x050407, 1, s * 64, -60, 84, 100); E(0xff3a2a, 0.35, s * 64, -56, 30, 30); E(0xff4a3a, 1, s * 64, -56, 11, 11); }
        const up = [], lo = [];
        for (let i = -10; i <= 10; i++) { const u = i / 10, c = (1 - u * u); up.push({ x: u * 118 * z, y: (70 + 62 * c) * z }); lo.unshift({ x: u * 118 * z, y: (70 + 62 * c + c * (10 + 42 * k)) * z }); }
        g.fillStyle(0x050407, Math.min(1, k * 1.6)).fillPoints(up.concat(lo), true);
    }
    closeUp.setVisible(true);
}
function faceInTheDark() {
    beginFright('face', t => {
        if (t === 1) { blackWant = 1; caption('It is so quiet. Too quiet...', 120); }
        if (t === 130) Sounds.breath();
        if (t === 210) Sounds.dread();
        if (t >= 200) drawDarkFace(Phaser.Math.Clamp((t - 210) / 85, 0, 1) * (t > 380 ? Math.max(0, 1 - (t - 380) / 25) : 1));
        if (t === 280) { Sounds.boom(); speak(DARK_VOICE, 'I found you, and now it is your turn.'); }
        if (t === 300) closeText.setText('I FOUND YOU');
        if (t > 380) closeText.setText('');
        if (t > 420) { endFright(); caption('It is gone... I think.', 170); }
    });
}

// ---- The ghost ----
// Owner: "make it so that a ghost appears quickly once and then disapperas and
// you can only see it with your flashlight". Once per story it stands
// somewhere in the room, invisible, until your light finds it: then you see it
// for under a second. Leave the room and it waits for you in the next one.
function makeSpook(scene) {
    const W = 48, H = 72, c = scene.textures.createCanvas('spookTex', W, H), x = c.getContext();
    const fade = x.createLinearGradient(0, 34, 0, H); fade.addColorStop(0, '#dfe9f5'); fade.addColorStop(1, 'rgba(190,210,240,0)');
    x.fillStyle = fade; x.beginPath(); x.moveTo(17, 24); x.lineTo(31, 24); x.lineTo(40, H); x.lineTo(33, H - 7); x.lineTo(28, H); x.lineTo(22, H - 7); x.lineTo(15, H); x.lineTo(8, H - 5); x.fill();
    x.strokeStyle = '#dfe9f5'; x.lineWidth = 4; x.lineCap = 'round';
    for (const k of [-1, 1]) { x.beginPath(); x.moveTo(24 + k * 7, 28); x.lineTo(24 + k * 15, 40); x.lineTo(24 + k * 12, 53); x.stroke(); }
    x.fillStyle = '#8fa3bd'; x.beginPath(); x.ellipse(24, 16, 12, 14, 0, 0, 7); x.fill(); x.fillRect(12, 16, 5, 24); x.fillRect(31, 16, 5, 24);       // long hair
    x.fillStyle = '#f1f6fc'; x.beginPath(); x.ellipse(24, 17, 8.5, 11, 0, 0, 7); x.fill();
    x.fillStyle = '#05060a'; for (const k of [-3.6, 3.6]) { x.beginPath(); x.ellipse(24 + k, 15, 2.3, 3.2, 0, 0, 7); x.fill(); }
    x.beginPath(); x.ellipse(24, 23, 2, 3, 0, 0, 7); x.fill();
    c.refresh();
    spook = { room: null, wait: 420, seen: 0, sprite: scene.add.sprite(0, 0, 'spookTex').setOrigin(0.5, 0.97).setScale(1.6).setDepth(1304).setVisible(false) };
}
function spookGone() { Object.assign(spook, { room: null, wait: 420, seen: 0 }); spook.sprite.setVisible(false); }
function updateSpook() {
    const G = spook, s = G.sprite;
    if (frightDone.ghost) { if (G.seen) spookGone(); return; }
    if (G.seen) {
        G.seen++;
        s.y -= 0.35; s.setAlpha(G.seen < 28 ? Math.min(0.9, G.seen / 5) : Math.max(0, 0.9 - (G.seen - 28) / 20));
        if (G.seen > 48) { frightDone.ghost = true; caption('A ghost! ...It is gone. Did you see it?', 200); frightGap = Math.max(frightGap, 60 * 8); }
        return;
    }
    if (!calm() || player.hidden || player.room === 'basement' || isAlone(player.room)) return;
    if (G.room !== player.room) {
        if (--G.wait > 0) return;
        const t = randomFreeTile(player.room, 3);
        if (!t) return;
        const w = gridToWorld(t.gx, t.gy);
        s.setPosition(w.x, w.y);
        if (inLight(G)) return;                  // starts somewhere dark: try again next frame
        G.room = player.room; G.wait = 150;
        if (captionFrames <= 0) caption('Brrr. It is so cold in here...', 150);
    } else if (inLight(G)) { G.seen = 1; s.setAlpha(0).setVisible(true); Sounds.breath(); }
}
