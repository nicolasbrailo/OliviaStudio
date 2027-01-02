// ===========================
// THE STORY: dream -> alarm clock -> work -> the locked house -> outside
// ===========================
// Owner's story: you and your partner enter a hospital in a dream, a doll
// sings and warns you about a monster in a locked house, you investigate and
// the dream ends. The alarm clock wakes you, at work you are both told to
// find out what happened to a family, and it is all just like the dream: a
// monster locked in the basement, pictures with glowing red eyes, the door
// closes behind you, "just like my dream" says you, then your partner too:
// the dream was telling your future.
// phase:
//   'dream'   - Square > Hospital (doll, dollWarns) > Street, locked house
//   'morning' - flat (stop the alarm) > office (talk to the boss) > Street
//   'house'   - 3 clues > basement key > front door key (IT wakes up) > out
// (Split into 20 chapters by chapters.js, which also has the ending.)
//   'city'    - outside at night: a fuse for the light tower, sunrise, then
//               findFamily in the Ward: the family is dead (owner asked, and
//               checked with their dad, who said yes). Sad, never gory: they
//               lie still in the beds, no blood. The doll is their daughter.
// talk([[who, text], ...], then) plays a conversation: everything waits, a
// click or Space goes to the next line. who = null shows a caption.

let phase = 'dream', realLevel = 0, hasFuse = false, towerLit = false, dreamEndT = 0, winT = 0, windT = 60;
let warned = false, alarmOn = false, briefed = false, frontKey = false;
let fogs = [], leaks = [], skipBtn = null, talkSkipBtn = null, talkNextBtn = null, fastWait = null, goalText = null, partner = null, boss = null, family = [], familyFound = false, houseEyes = null, redEyes = null;
const talking = { on: false, lines: [], t: 0, age: 0, then: null };

const isCity = room => !!ROOMS[room].city;
const PARTNER_NAME = 'Cody';            // your partner, the owner's choice
const zoneOf = k => ROOMS[k].extra ? 'extra' : ROOMS[k].city ? 'city' : ROOMS[k].day ? 'day' : 'house';
const zoneRooms = () => Object.keys(ROOMS).filter(k => !isAlone(k) && zoneOf(k) === zoneOf(player.room));   // rooms IT can roam now
const dreamy = () => phase === 'dream' && !itIs() && !skIs();      // looks like a dream (for IT and Skitterbone nothing is a dream: itme.js, skit.js)
let goal = text => goalText.setText(text).setVisible(!!text);

function createDream(scene) {
    const tex = scene.textures.createCanvas('fogTex', 128, 64), c = tex.getContext();
    c.scale(1, 0.5);
    const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
    tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    for (let i = 0; i < 7; i++) {
        const f = scene.add.image(i * 150, 150 + (i * 97) % 380, 'fogTex').setScale(4 + i % 3, 3).setScrollFactor(0).setDepth(1305).setVisible(false);
        f.drift = 0.25 + (i % 4) * 0.12; fogs.push(f);
    }
    for (const key of Object.keys(ROOMS)) if (zoneOf(key) === 'house') drawLeaks(scene, key);
    skipBtn = bigButton(scene, 110, 560, '⏭ Skip', () => { if (!titleOpen && !gamePaused && !runOver) skipPart(); }, { depth: 1500, w: 170, h: 48, fontSize: '18px', color: 0x4a3a66 });
    skipBtn.setVisible(false);
    talkSkipBtn = bigButton(scene, 706, 560, '⏭ Skip all', skipTalk, { depth: 1502, w: 170, h: 56, fontSize: '19px', color: 0x4a3a66 }).setVisible(false);
    talkNextBtn = bigButton(scene, 510, 560, '▶ Next', () => hurryTalk(), { depth: 1502, w: 200, h: 56 }).setVisible(false);
    goalText = scene.add.text(14, 58, '', { fontSize: '16px', color: '#ffe9a8', backgroundColor: '#15121ecc', padding: { x: 8, y: 5 } }).setScrollFactor(0).setDepth(1500);
    createStoryPeople(scene);
    const eyes = (g, list, r, gap) => { for (const m of list) for (const k of [-gap, gap]) g.fillStyle(0xff2a2a, 0.25).fillCircle(m.x + k, m.y - 3, r * 2.4).fillStyle(0xff4a3a, 1).fillCircle(m.x + k, m.y - 3, r); };
    redEyes = scene.add.graphics().setDepth(1310).setVisible(false); eyes(redEyes, pictureEyes, 2, 3);
    houseEyes = scene.add.graphics().setDepth(1310).setVisible(false); eyes(houseEyes, [ROOMS.street.doors[0].window], 3.2, 7);
}

// The city breaking into the house: one Graphics per room and level
function drawLeaks(scene, key) {
    const R = ROOMS[key], G = depth => scene.add.graphics().setDepth(depth).setVisible(false);
    const weeds = G(6), hole = G(12), road = G(5.5);
    for (let x = 0; x < R.w; x++) for (let y = 0; y < R.h; y++) if (!blocked(key, x, y) && (x * 5 + y * 11) % 4 === 0) drawWeed(weeds, R.x0 + x + 0.5, R.y0 + y + 0.5, x + y);
    const [side, a, b] = R.crack, at = (t, h) => { const p = side === 'back' ? gridToWorld(R.x0 + t, R.y0) : gridToWorld(R.x0, R.y0 + t); return { x: p.x, y: p.y - h }; };
    const rim = grow => [[0, 40], [0.12, 78], [0.2, 70], [0.35, 108], [0.5, 94], [0.66, 112], [0.8, 82], [1, 70], [0.9, 38], [0.7, 26], [0.5, 34], [0.28, 20]]
        .map(([u, h]) => at(a + (b - a) * (0.5 + (u - 0.5) * grow), 65 + (h - 65) * grow));
    hole.fillStyle(0x0b090d, 1).fillPoints(rim(1.12), true).fillStyle(0x594a86, 1).fillPoints(rim(1), true);
    for (const [u, w, h] of [[0.16, 0.13, 60], [0.36, 0.14, 86], [0.55, 0.12, 70], [0.72, 0.12, 78]]) wallQuad(hole, R, side, a + (b - a) * u, a + (b - a) * (u + w), 36, h, 0x17142a);
    const mid = Math.floor(R.h / 2);
    for (let x = 0; x < R.w; x++) {
        road.fillStyle(0x2c2c36, 0.9); tilePoly(road, R.x0 + x, mid); tilePoly(road, R.x0 + x, mid + 1);
        const q = (dx, dy) => gridToWorld(R.x0 + x + dx, mid + 1 + dy);
        road.fillStyle(0xb8ad7a, 1).fillPoints([q(0.2, -0.06), q(0.75, -0.06), q(0.75, 0.06), q(0.2, 0.06)], true);
    }
    leaks.push([1, weeds], [2, hole], [3, road]);
}
function drawWeed(g, gx, gy, n) {
    const p = gridToWorld(gx, gy);
    g.lineStyle(1, 0x121212, 0.9).lineBetween(p.x - 15, p.y - 2, p.x - 2, p.y + 2).lineBetween(p.x - 2, p.y + 2, p.x + 13, p.y - 3);
    g.lineStyle(2, 0x5f7a45, 1);
    for (const k of [-6, -2, 3, 7]) g.lineBetween(p.x + k * 0.5, p.y + 1, p.x + k, p.y - 8 - (n * 3 + k * k) % 8);
}
function setReal(level) {
    realLevel = level;
    for (const [n, g] of leaks) g.setVisible(level >= n);
}

// Move the player (and partner) somewhere with a fade, no walking through a door
function appearIn(scene, room, x, y, fade = 900) {
    endBits.forEach(b => b.destroy()); endBits = [];
    const R = ROOMS[room];
    player.room = currentRoomKey = room;
    Object.assign(player, { gx: R.x0 + x, gy: R.y0 + y, path: [], hidden: null, sawHide: false, search: null, goal: null });
    if (partner.here) {
        const mats = Object.values(R.links);
        const [dx, dy] = [[-1, 0], [0, 1], [1, 0], [0, -1]].find(([a, b]) => !blocked(room, x + a, y + b) && !mats.some(m => m.x === Math.floor(x + a) && m.y === Math.floor(y + b))) || [0, 0];
        Object.assign(partner, { room, gx: player.gx + dx, gy: player.gy + dy, path: [] });
    }
    lookAtRoom(scene, room);
    scene.cameras.main.fadeIn(fade);
    runOver = false;
    updateHud();
}

// ---- People: your partner (follows you) and the boss ----
function createStoryPeople(scene) {
    makePersonTexture(scene, 'partnerTex', { skin: '#9a6440', hair: '#2e2b27', shirt: '#4a6f9a', pants: '#2f3646', sex: 'boy', age: 30 });
    makePersonTexture(scene, 'bossTex', { skin: '#e8b996', hair: '#a9a9b0', shirt: '#7a3b5a', pants: '#222222', sex: 'girl', age: 55 });
    const sprite = tex => scene.add.sprite(0, 0, tex, FRAME.STAND).setOrigin(0.5, 0.95).setScale(1.5);
    partner = { name: 'Partner', voice: { v: 'ryan', rate: 1.05 }, here: true, room: 'square', gx: 285.5, gy: 6.5, path: [], walkT: 0, delay: 0, sprite: sprite('partnerTex') };
    boss = { name: 'Boss', voice: { v: 'lessac', rate: 1 }, room: 'office', gx: 485, gy: 1.7, sprite: sprite('bossTex') };
    placeSprite(boss);
    const kin = [['Mum', 1, 'cori', 1, { skin: '#e8b996', hair: '#a33b2a', shirt: '#7fb0a0', pants: '#4a5a70', sex: 'girl', age: 38 }],
        ['Dad', 3, 'alan', 1, { skin: '#c98e66', hair: '#3a2a20', shirt: '#c9a24e', pants: '#4a4038', sex: 'boy', age: 40 }],
        ['Kid', 5, 'amy', 1.3, { skin: '#d9a57c', hair: '#a33b2a', shirt: '#e87a9a', pants: '#5a6a8a', sex: 'girl', age: 8 }]];
    kin.forEach(([name, x, v, rate, look], i) => {
        makePersonTexture(scene, 'kin' + i, look);
        const tex = scene.textures.createCanvas('kinZ' + i, PERSON_W, PERSON_H), c = tex.getContext();
        c.save(); drawPerson(c, look, FRAME.STAND);        // the same person with closed eyes
        c.fillStyle = look.skin; c.fillRect(16, 11, 7.5, 4.5); c.fillStyle = '#2e2b27'; c.fillRect(16.5, 14, 3, 1); c.fillRect(20.5, 14, 3, 1);
        c.restore(); tex.refresh();
        family.push({ name, voice: { v, rate }, room: 'ward', x, i, gx: 0, gy: 0, sprite: scene.add.sprite(0, 0, 'kinZ' + i).setOrigin(0.5, 1) });
    });
    layFamilyDown();
    player.voice = { v: 'amy', rate: 1.05 };
}
// Lying in the three Ward beds, heads on the pillows
function layFamilyDown() {
    familyFound = false;
    for (const F of family) {
        const p = gridToWorld(ROOMS.ward.x0 + F.x + 0.5, 1.75);
        F.sprite.setTexture('kinZ' + F.i).setScale(1.2).setAngle(63).setPosition(p.x, p.y - 20).setDepth(100 + F.x + 1.6).setVisible(false);
    }
}
// Chapter 15. The doll is the family's little girl: her body is in the third bed
function findFamily(scene) {
    familyFound = true;
    doll.g.setVisible(true);
    talk([[partner, 'EEK! He... he is not moving!'], [player, 'It is the family. None of them are moving.'], [partner, 'Are they asleep?'],
        [player, 'No... They are dead. We came too late.'], [doll, 'They were my mum and my dad.'], [player, 'Your family? Then the little girl in that bed is...'],
        [doll, 'Yes. That is me. My soul went into this doll.'], [partner, 'We are so sorry. What happened to you all?'],
        [doll, 'We hid from the one that crawls, and we never woke up.'],
        [player, 'Look at this photo. Our boss is in it, with all of them!'], [doll, 'Yes. Your boss is in our family too.'],
        ...(letterRead ? [[partner, 'Then the letter was true. Poor boss...']] : [[partner, 'So the boss sent us to find their own family...']]), [player, 'We will tell everyone your story. We promise.']], () => {
        Sounds.boom(); winT = 0; towerLit = false;
        talk([[partner, 'Oh no! The big light broke!'], [doll, 'More monsters are coming. You have to go now!']], () => startFinale(1));
    });
}
function updatePartner() {
    const M = partner, P = player;
    M.sprite.setVisible(M.here && M.room === P.room && !P.hidden);
    updateBubble(boss); updateBubble(M); updateBubble(monster); family.forEach(updateBubble);
    if (!M.here) return;
    if (M.room !== P.room) {            // comes through the door just after you
        if (--M.delay <= 0) Object.assign(M, { room: P.room, gx: (P.cameIn || P).gx, gy: (P.cameIn || P).gy, path: [] });
        return;
    }
    M.walkT++;
    const R = ROOMS[M.room], far = Math.hypot(P.gx - M.gx, P.gy - M.gy);
    if (far > 1.9 && M.walkT % 20 === 0) {
        const x = Math.floor(P.gx - R.x0), y = Math.floor(P.gy - R.y0);
        M.path = findPath(M, (a, b) => a === x && b === y) || [];
    }
    if (far < 0.6 && !M.path.length && !P.path.length) {       // never stand on top of you
        const x = Math.floor(P.gx - R.x0), y = Math.floor(P.gy - R.y0), mat = (a, b) => Object.values(R.links).some(L => L.x === a && L.y === b);
        const side = [[-1, 0], [1, 0], [0, -1], [0, 1]].find(([a, b]) => !blocked(M.room, x + a, y + b) && !mat(x + a, y + b));
        if (side) M.path = [{ x: R.x0 + x + side[0] + 0.5, y: R.y0 + y + side[1] + 0.5 }];
    } else if (far < 1.2 && far >= 0.6) { if (M.path.length > 1) M.path = []; }
    const moved = stepPath(M, 0.055);
    if (moved) faceTowards(M.sprite, moved.dx, moved.dy);
    M.sprite.setFrame(moved ? (Math.floor(M.walkT / 8) % 2 ? FRAME.WALK_A : FRAME.WALK_B) : FRAME.STAND);
    placeSprite(M);
}

// ---- Conversations ----
// One line at a time: the next one waits until the voice has finished (or,
// with no voice, until there was time to read). A click cuts to the next.
// A talk never cuts into another one: it waits its turn (talkQueue)
const talkQueue = [];
function talk(lines, then = null) {
    if (talking.on) { talkQueue.push([lines, then]); return; }
    Object.assign(talking, { on: true, lines: lines.slice(), then });
    Object.assign(player, { path: [], goal: null, search: null });
    nextLine();
}
function nextLine() {
    stopSpeech();
    for (const w of [player, partner, boss, doll, monster, ...family, ...ghosts, ...cast]) if (w.bubble) { w.bubble.destroy(); w.bubble = null; }
    captionFrames = 0; captionText.setAlpha(0);          // the last line's words go away
    const line = talking.lines.shift();
    if (!line) { talking.on = false; const f = talking.then; talking.then = null; if (f) f(); return; }
    talking.now = line;
    const [who, text] = line, id = (talking.id = (talking.id || 0) + 1);
    Object.assign(talking, { born: Date.now(), t: 80 + Math.floor(text.length * 4.2), age: 0, skip: false, voice: 'none', gap: 0 });
    if (who) {
        talking.voice = 'wait';
        if (who.sprite) showBubble(who, text, 60000); else caption(`"${text}"`, 99999);       // a voice from the dark
        sayStory(who, text, how => { if (talking.id === id) talking.voice = how; });
    } else caption(text, 99999);
    const next = talking.lines.find(l => l[0]);
    if (next && !Sounds.muted) voiceBuffer(next[0], next[1]);         // get the next voice ready
}
// After a pause: a line whose voice had not started yet is asked for again
function talkAgain() {
    if (!talking.on || talking.voice !== 'wait' || speechSrc) return;
    const [who, text] = talking.now, id = talking.id = talking.id + 1;
    talking.age = 0;
    sayStory(who, text, how => { if (talking.id === id) talking.voice = how; });
}
function updateTalk() {
    if (!talking.on) { if (talkQueue.length && !fright && !bomb && !dreamEndT) talk(...talkQueue.shift()); return; }
    talking.age++;
    const done = talking.voice === 'done' ? talking.age > 60 && ++talking.gap > 22
        : talking.voice === 'none' ? talking.age > talking.t
        : talking.age > 60 * 15;                         // a stuck voice never blocks the game
    if (talking.skip || done) nextLine();
}
function endTalk() { talkQueue.length = 0; while (talking.on) { talking.lines = []; nextLine(); } }
const hurryTalk = () => { if (talking.on && Date.now() - talking.born > 250 && !gamePaused && !titleOpen && !runOver) talking.skip = true; };
// ▶ Next and ⏭ Skip all: owner: "on this computer i could skip the talking but when my dad tried to skip
// it on his computer he couldnt" (the old ⏭ Skip only shows for parts you have seen before),
// "my dad has no speakers so he reads the talking and he reads fast". These are there on every
// computer and phone, whenever somebody talks: one line (a tap anywhere does the same), or the whole talk. In the
// picture stories (picKit's K.wait, fright 'bonusWait') it plays the rest very fast.
const skipTalk = () => {
    if (gamePaused || titleOpen || runOver) return;
    talkSkipBtn.setVisible(false); talkNextBtn.setVisible(false);
    if (talking.on) { talking.lines = []; nextLine(); } else if (fright && fright.kind === 'bonusWait') fastWait = fright;
};
function updateTalkSkip() {
    if (fastWait) for (let i = 0; i < 14 && fright === fastWait && !talking.on; i++) { fright.t++; fright.run(fright.t); }
    if (fright !== fastWait) fastWait = null;
    talkNextBtn.setVisible(!runOver && talking.on);
    talkSkipBtn.setVisible(!runOver && (talking.on || !!fright && fright.kind === 'bonusWait' && !fastWait));
}
window.addEventListener('pointerdown', hurryTalk);
window.addEventListener('keydown', e => { if (['Space', 'Enter', 'KeyE'].includes(e.code) && !e.repeat) hurryTalk(); });

// ---- 1. The dream ----
function startDream(scene) {
    talking.on = false; talking.then = null; stopSpeech();
    phase = 'dream'; towerLit = false; dreamEndT = 0; winT = 0; hasFuse = false;
    warned = alarmOn = briefed = frontKey = false;
    partner.here = true;
    setReal(0); redEyes.setVisible(false); houseEyes.setVisible(false);
    sendMonsterAway(99999);
    appearIn(scene, 'square', 6.5, 6.5, 1800);
    moveDoll();
    skipBtn.setVisible(store.get('dreamSeen', false));
    clearMummies(); goal(''); layFamilyDown();
    talk([[partner, `${PLAYER_NAME}, where are we? The whole city is empty.`], [player, `I do not know, ${PARTNER_NAME}. It is so quiet...`]],
        () => dropBomb(scene, 2, 7, [[partner, 'Monsters wrapped in toilet paper?!'], [player, 'Covered in red paint! Do not go too close.'], [player, 'Quick, into the hospital!']],
            () => goal('🏥 Go into the Hospital')));
}
// song.js calls this when you walk up to the doll
function dollWarns() {
    warned = true;
    talk([[doll, 'Please listen, detectives.'], [doll, 'There is a monster in the locked house.'], [doll, 'It is down in the basement. Be careful!'],
        [partner, 'A monster? In a locked house?'], [player, 'Let us investigate!']], () => goal('🏚️ Find the locked house in the Street'));
}
function dreamHouseDoor() {
    if (!warned) { Sounds.knock(1); caption('It is locked. Let us look in the Hospital first.'); return; }
    Sounds.knock(3);
    talk([[player, 'It is locked. But something is knocking inside...'], [partner, 'Look! Red eyes in the window!']], () => { dreamEndT = 1; skipBtn.setVisible(false); goal(''); });
    houseEyes.setVisible(true);
}

// ---- 2. The morning ----
function startMorning(scene) {
    endTalk();
    clearMummies();
    dollHome = dollMet = false;
    phase = 'morning'; dreamEndT = 0; alarmOn = true; briefed = false;
    store.set('dreamSeen', true);
    houseEyes.setVisible(false);
    partner.here = false;
    appearIn(scene, 'flat', 2.5, 3.5, 700);
    doll.g.setVisible(false);
    skipBtn.setVisible(store.get('workSeen', false));
    goal('⏰ Turn off the alarm clock');
}
function stopAlarm() {
    if (!alarmOn) { caption('It is quiet now.', 100); return; }
    alarmOn = false; Sounds.click();
    talk([[player, 'Huh? It was only a dream.'], [player, 'What a strange dream... Wait. What is that song?']], dollComesHome);
}
// The doll from the dream is in your home, singing (chapter 3)
function dollComesHome() {
    dollHome = true;
    moveDoll(true);
    goal('🪆 Who is singing? Walk to the doll');
}
function dollSecret() {         // owner: "make the doll say she was someones soul trapped in a doll"
    talk([[player, 'You are the doll from my dream!'], [doll, 'Do not be scared. I was a real person once.'], [doll, 'Now I am a soul, trapped in this doll.'],
        [player, 'Oh no! Can we help you?'], [doll, 'Help the family first. Your dream was true...']], () => ourGhosts(() => {       // secrets.js
        dollHome = false; dollMet = true;
        doll.g.setVisible(false); Sounds.pop();
        caption('She is gone! ...Oh! Time for work!', 200);
        goal('🚪 Go to work');
    }));
}
function leaveDoor(scene) {
    if (player.room === 'flat') {
        if (alarmOn) { caption('The alarm is still ringing!', 100); return; }
        if (!dollMet) { caption('First I want to know who is singing.', 140); return; }
        Sounds.creak(0.12);
        appearIn(scene, 'office', 2.5, 4.5, 500);
        partner.here = true;
        Object.assign(partner, { room: 'office', gx: 480 + 3.5, gy: 3.5, path: [] });
        goal('💬 Talk to the boss');
    } else if (!briefed) caption('I should talk to the boss first.', 120);
    else {
        Sounds.creak(0.12);
        appearIn(scene, 'street', 7.5, 3.5, 600);
        goal('🏚️ Open the house with the key');
        talk([[partner, 'That is the family\'s house.'], [player, 'I have seen this house before... in my dream!']]);
    }
}
function talkToBoss() {
    if (briefed) { say(boss, 'Good luck, detectives!'); return; }
    briefed = true;
    talk([[boss, `Good morning, ${PLAYER_NAME} and ${PARTNER_NAME}. I have a case for you.`], [boss, 'The Hill family is missing. Nobody knows where they went.'],
        [boss, 'Find out what happened to them. Here is their house key.'], [boss, 'Please hurry. They are very important to me.'], [partner, `Detective ${PARTNER_NAME} is on it, boss!`]], () => goal('🚪 Go to the family\'s house'));
}

// ---- 3. The locked house ----
function enterHouse(scene) {
    endTalk();
    resetFrights(); clearGhosts();
    clearMummies();
    dollHome = false; dollMet = true; doll.g.setVisible(false);
    phase = 'house'; alarmOn = false; briefed = true;
    store.set('workSeen', true);
    skipBtn.setVisible(false);
    partner.here = true;
    lockMonsterIn();
    redEyes.setVisible(true);
    appearIn(scene, 'hall', 7.5, 2.5, 900);
    Sounds.slam();
    goal('');
    talk([[null, 'SLAM! The door closed behind you.'], [player, 'The door shut by itself! And the pictures have red eyes!'], [player, 'This is just like my dream.'],
        [partner, 'Wait... this is just like MY dream!'], [player, PARTNER_NAME + ', you had the same dream? The city, the doll, the locked house?'], [partner, 'Yes! All of it!'],
        [player, 'Then it was not just a dream...'], [player, 'It was telling us our future!'], [partner, 'So there really is a monster in the basement.']],
    () => talk([[partner, 'Look out! Toilet paper monsters! In the house!'], [player, 'Quick, run away from them!']], startRun));
}
// Doors that will not open right now: returns what to say, or null
function doorShut(to) {
    if (bonus) return bonus.shut(to);
    if (phase === 'morning') return 'Not that way. The family\'s house first!';
    if (finaleShut(to)) return finaleShut(to);
    if (phase === 'city' && to === 'ward' && winT <= 170 && !familyFound) return 'It is too dark in there. We need the light tower first!';
    if (phase === 'house' && to === 'basement' && keysFound < KEYS_NEEDED) return 'The basement is locked. Something is snoring down there...';
    return null;
}
function foundClue(n) {
    setReal(Math.max(realLevel, n));
    talk([
        [[null, '📖 Clue 1: "Dear diary, we found something BIG in our basement."'], [partner, 'And look, weeds in the house. Just like the dream city!']],
        [[null, '📖 Clue 2: "We locked it in, so we can sleep. This is a new beginning!"'], [player, 'The wall broke! I can see the city from our dream!'],
            [partner, 'I dreamed one more thing. But I do not want to tell you.']],
        [[null, '📖 Clue 3: "We are going to the Hospital. We will be safe there." And a key!'], [partner, 'I hope they got there... And this is the basement key.'], [player, 'The front door key must be down there.']]
    ][n - 1], () => goal(n < KEYS_NEEDED ? `🔎 Search the house: ${KEYS_NEEDED - n} more` : '🗝️ Find the front door key in the Basement'));
}
function basementVisit() {
    if (phase !== 'house' || frontKey || monster.state !== 'locked' || monster.seen) return;
    monster.seen = true;
    talk([[partner, 'There it is! Just like the doll said!'], [player, 'Shhh. It is asleep. Find the key quietly.']]);
}
function foundFrontKey() {
    frontKey = true; updateHud();
    talk([[player, 'The front door key!'], [partner, 'Uh oh. It is waking up!']], () => { goal('🏃 Get out! Front door, in the Hall'); if (monster.state === 'locked') monsterNotices(); });
}
function backToHall(scene) {
    sendMonsterAway(60 * 18);
    appearIn(scene, 'hall', 7.5, 2.5);
    say(partner, 'Are you okay? Let us try again.');
}

// ---- 4. Outside, for real ----
function goOutside(scene) {
    Sounds.creak(0.3);
    hideFuse();
    startCity(scene);
    talk([[partner, 'The empty city from our dream... It is real!'], [player, 'And it is following us! It is shy of bright light.'], [player, 'We can switch on the light tower in the Square!']],
        () => dropBomb(scene, 9, 3, [[partner, 'The toilet paper monsters! Just like the dream!'], [player, 'Stay back, or they spray sand!']],
            () => { outsideReady = true; goal('🔌 Find a fuse for the light tower'); }));
}
function startCity(scene) {
    family.forEach(F => F.sprite.setVisible(true));
    phase = 'city'; towerLit = false; winT = 0;
    redEyes.setVisible(false);
    sendMonsterAway(60 * 14);
    appearIn(scene, 'street', 2.5, 4.5);
}
function hideFuse() {
    hasFuse = false;
    spots.forEach(S => { S.hasFuse = false; if (isCity(S.room)) S.searched = false; });
    Phaser.Utils.Array.GetRandom(spots.filter(S => S.kind === 'search' && isCity(S.room) && S.room !== 'ward')).hasFuse = true;
}
function useTower() {
    if (phase !== 'city') caption('A big light tower. It is switched off.');
    else if (finale) caption('The big light is broken for good.');
    else if (!hasFuse) { Sounds.knock(1); caption('The big light is broken. It needs a fuse!'); }
    else if (!winT) {
        winT = 1; towerLit = true;
        sendMonsterAway(99999);
        clearMummies();
        Sounds.keyFound(); goal('');
        caption('The light is on! It is running home!', 160);
    }
}

// Use a story thing (spots.js useSpot)
function storyUse(S) {
    const scene = player.sprite.scene;
    if (secretUse(S, scene)) return;             // secrets.js
    if (S.kind === 'power') useTower();
    else if (S.kind === 'alarm') stopAlarm();
    else if (S.kind === 'boss') talkToBoss();
    else if (S.kind === 'leave') leaveDoor(scene);
    else if (S.kind === 'toyshop') { Sounds.knock(1); caption('An old toy shop. It has been closed for a hundred years.', 180); }          // opens in bonus2.js
    else if (S.kind === 'mirror') useMirror();           // frights.js
    else if (S.kind === 'phone') usePhone();
    else if (S.kind === 'house') {
        if (phase === 'dream') dreamHouseDoor();
        else if (phase === 'morning') enterHouse(scene);
        else caption('We are not going back in there!', 120);
    } else if (S.kind === 'exit') {
        if (frontKey) goOutside(scene);
        else { Sounds.knock(1); caption('It will not open! We need the front door key.'); }
    }
}
const STORY_LABELS = { toyshop: '🧸 Look', power: '💡 Switch on', alarm: '⏰ Stop the alarm', boss: '💬 Talk', leave: '🚪 Go out', house: '🚪 Open', exit: '🚪 Open', mirror: '🪞 Look', phone: '📞 Answer' };

function skipPart() {
    const scene = player.sprite.scene;
    talking.then = null; endTalk();
    if (phase === 'dream') startMorning(scene); else if (phase === 'morning') enterHouse(scene);
}

function updateDream(scene) {
    updateTalk(); updateTalkSkip();
    updateChapter(scene);
    updateFinale(scene);
    updatePartner();
    updateBubble(doll);
    const outside = isCity(player.room) && !ROOMS[player.room].indoor;
    for (const f of fogs) {
        f.setVisible(outside && phase !== 'morning').setTint(dreamy() ? 0xb08ad8 : 0x7c8794).setAlpha(dreamy() ? 0.42 : 0.2);
        f.x += f.drift; if (f.x > 1150) f.x = -350;
    }
    if (outside && --windT <= 0) { Sounds.wind(); windT = 260 + Math.floor(Math.random() * 200); }
    const pulse = 0.75 + Math.sin(scene.time.now / 500) * 0.25;       // a slow glow, no flashing
    redEyes.setAlpha(pulse); houseEyes.setAlpha(pulse);
    if (alarmOn && !talking.on) Sounds.alarm();
    if (player.room === 'basement' && !talking.on) basementVisit();
    if (dreamEndT) {                    // fades to white, the alarm clock rings
        dreamEndT++;
        if (dreamEndT === 20) scene.cameras.main.fadeOut(900, 235, 230, 255);
        if (dreamEndT > 45) Sounds.alarm();
        if (dreamEndT > 110) startMorning(scene);
    }
    if (winT) {
        if (++winT === 170) talk([[partner, 'The sun is coming up! It ran away!'], [player, 'Now, where is the family? The diary said the Hospital...']], () => goal('🛏️ Look for the family in the Hospital Ward'));
        if (winT > 170 && player.room === 'ward' && !familyFound && !talking.on) findFamily(scene);
    }
}
