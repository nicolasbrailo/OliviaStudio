// ===========================
// THE BONUS CHAPTERS 1-5 (6-12: bonus2.js) (⭐ in the 📖 Chapters menu, after finishing the story)
// ===========================
// Owner: "make a option when you press chapters once you completed the story
// there is a bonus chapter", then "make more chapters for all of them in the
// order you said them":
//   1 you ARE Skitterbone: count, find 3 hiders, stay out of the flashlight
//   2 Kate's story: a happy evening, then music under the floor
//   3 the boss as a kid: hide and seek, and a second voice that counts
//   4 the happy party: cake, balloons, a present... who sent the invitations?
//   5 one more dream: everything is backwards, "you never woke up"
// phase is 'bonus' and `bonus` holds the chapter that is running (null in the
// normal story), so the monster, frights, hints and clues all stay away:
//   night (darkness), torch, quiet (no song), hud(), shut(to) = a closed door,
//   label(S) = button text for a piece of furniture (null: can't use it),
//   use(S) = the button, run() = every frame while nobody talks.
// `cast` = the people in it (addCast). store 'storyDone' opens them,
// 'bonusMax' = how many are open. New Game keeps both.

const BONUS = ['Play as Skitterbone', `${DOLL_NAME}'s Story`, 'The Boss as a Kid', 'The Happy Party', 'One More Dream'];
const KATE_VOICE = { v: 'amy', rate: 1.3 }, BOY_VOICE = { v: 'amy', rate: 1.15 }, KID_BOSS = { v: 'lessac', rate: 1.25 }, MY_VOICE = { v: 'amy', rate: 1.05 };
let bonus = null, cast = [], bonusG = null, bonusBits = [], partyG = null, sleeper = null;
const storyDone = () => store.get('storyDone', false) || store.get('endNormal', false) || store.get('endSecret', false);
const bonusOpen = () => { const m = store.get('bonusMax', 1); return !storyDone() ? 0 : [5, 12, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49].includes(m) ? m + 1 : m; };      // (5, 12 and 18-49 used to be the last ones)

function createBonus(scene) {
    bonusG = scene.add.graphics().setDepth(1310);
    makePersonTexture(scene, 'kidBossTex', { skin: '#e8b996', hair: '#8a5a34', shirt: '#7a3b5a', pants: '#39424f', sex: 'girl', age: 9 });
    const tex = scene.textures.createCanvas('youZ', PERSON_W, PERSON_H), c = tex.getContext(), look = player.look;       // you, asleep
    c.save(); drawPerson(c, look, FRAME.STAND);
    c.fillStyle = look.skin; c.fillRect(16, 11, 7.5, 4.5); c.fillStyle = '#2e2b27'; c.fillRect(16.5, 14, 3, 1); c.fillRect(20.5, 14, 3, 1);
    c.restore(); tex.refresh();
    const p = gridToWorld(ROOMS.ward.x0 + 5.5, 1.75);
    sleeper = scene.add.sprite(p.x, p.y - 20, 'youZ').setOrigin(0.5, 1).setScale(1.35).setAngle(63).setDepth(106.6).setVisible(false);
    // party flags and balloons in the Hall
    partyG = scene.add.graphics().setDepth(12.8).setVisible(false);
    const cols = [0xff6b8a, 0xffd76a, 0x6ad0ff, 0x8be07a, 0xc08aff], H = ROOMS.hall;
    for (const [side, len] of [['back', H.w], ['left', H.h]]) for (let i = 0; i < len * 2; i++) {
        const w = side === 'back' ? gridToWorld(H.x0 + i / 2 + 0.25, H.y0) : gridToWorld(H.x0, H.y0 + i / 2 + 0.25), y = w.y - 112 + (i % 4 === 1 || i % 4 === 2 ? 5 : 0);
        partyG.fillStyle(cols[i % 5], 1).fillTriangle(w.x - 7, y, w.x + 7, y, w.x, y + 15);
    }
}

// ---- The 3 bonus chapters ----
// Owner: "make the bonus chapters bundled into 3 chapters as well". The 38
// stories are the parts inside; one leads into the next with its BRIDGES line,
// an end screen comes only after the last part of a chapter. store 'bonusAt' =
// { chapter: part where it goes on }. New stories land in chapter 3 by themselves.
const BONUS_BIG = [
    { from: 1, icon: '🕷️', name: 'Something Is Still Counting', color: 0x7a5a1a },     // Skitterbone ... the phone call
    { from: 13, icon: '🚪', name: 'She Rattles at Your Door', color: 0x6a2432 },        // Rattlegrim ... the fourth friend
    { from: 25, icon: '🪞', name: 'You Are Not the Real One', color: 0x3a2a66 }];       // the wrong Suzy ...
const bonusBigOf = n => BONUS_BIG.filter(C => n >= C.from).length;      // part -> chapter 1-3
const bonusLast = k => k < BONUS_BIG.length ? BONUS_BIG[k].from - 1 : BONUS.length;      // last part of chapter k
function bonusAt(k) {               // where chapter k goes on
    const open = bonusOpen(), from = BONUS_BIG[k - 1].from;
    return Math.min(open, store.get('bonusAt', {})[k] || (open <= bonusLast(k) ? open : from));
}
const setBonusAt = (k, n) => store.set('bonusAt', { ...store.get('bonusAt', {}), [k]: n });

// ---- The menu ----
const bonusTitle = (scene, y, s, size, col) => scene.add.text(400, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center' }).setOrigin(0.5).setScrollFactor(0).setDepth(5401);
function openBonus(scene) {
    const open = bonusOpen(), bits = [dimScreen(scene, 5400, 0.96)], close = () => bits.forEach(b => b.destroy());
    const go = f => { close(); closeTitle(); f(); };
    bits.push(bonusTitle(scene, 40, '⭐ Bonus Chapters', '32px', '#ffd76a'), bonusTitle(scene, 78, open ? 'You finished the story! These are for you.' : '🔒 Finish the story first!', '18px', '#d6cfe4'));
    BONUS_BIG.forEach((C, i) => {
        const ok = open >= C.from, at = ok ? bonusAt(i + 1) : 0, y = 152 + i * 108;
        const b = bigButton(scene, ok ? 350 : 400, y, ok ? `${C.icon} Bonus Chapter ${i + 1}\n${C.name}${at > C.from ? `\n▶ ${BONUS[at - 1]}` : ''}` : `🔒 Bonus Chapter ${i + 1}\n???`, () => { if (ok) go(() => { bigChapter = false; startBonus(scene, at); }); },
            { depth: 5401, w: ok ? 560 : 660, h: 96, fontSize: ok && at > C.from ? '22px' : '26px', color: ok ? C.color : 0x2a2a32 });
        b.label.setAlign('center').setAlpha(ok ? 1 : 0.5); bits.push(b);
        if (ok) { const l = bigButton(scene, 690, y, '📜\nParts', () => { close(); openBonusParts(scene, i + 1); }, { depth: 5401, w: 100, h: 96, fontSize: '20px', color: 0x3a6a9a }); l.label.setAlign('center'); bits.push(l); }
    });
    if (open) bits.push(bigButton(scene, 400, 470, `🎬 THE BIG CHAPTER${store.get('bigPart', 1) > 1 ? `: part ${store.get('bigPart', 1)}` : ': all in one!'}`, () => go(() => startBig(scene)), { depth: 5401, w: 660, h: 58, color: 0x7a2432 }));
    bits.push(bigButton(scene, 400, 550, '⬅ Back', close, { depth: 5401, w: 220, h: 50, color: 0x6a6a78 }));
}
// 📜 All the parts of one chapter, to play a favourite again
function openBonusParts(scene, k) {
    const from = BONUS_BIG[k - 1].from, last = bonusLast(k), rows = Math.ceil((last - from + 1) / 2), gap = Math.min(56, 400 / rows), open = bonusOpen();
    const bits = [dimScreen(scene, 5400, 0.96), bonusTitle(scene, 50, `📜 ${BONUS_BIG[k - 1].name}`, '28px', '#ffd76a')], close = () => bits.forEach(b => b.destroy());
    for (let n = from; n <= last; n++) {
        const i = n - from, ok = n <= open, b = bigButton(scene, i < rows ? 206 : 594, 118 + (i % rows) * gap, ok ? BONUS[n - 1] : '🔒 ???', () => { if (ok) { close(); closeTitle(); bigChapter = false; startBonus(scene, n); } },
            { depth: 5401, w: 376, h: gap - 8, fontSize: '18px', color: ok ? BONUS_BIG[k - 1].color : 0x2a2a32 });
        b.label.setAlpha(ok ? 1 : 0.5); bits.push(b);
    }
    bits.push(bigButton(scene, 400, 555, '⬅ Back', () => { close(); openBonus(scene); }, { depth: 5401, w: 220, h: 50, color: 0x6a6a78 }));
}

// ---- Starting and stopping ----
function startBonus(scene, n, goesOn = false) {      // goesOn: from the part before (small name card)
    resetStory(scene);                       // calls clearBonus
    phase = 'bonus'; partner.here = false; partner.sprite.setVisible(false);
    doll.g.setVisible(false);
    monster.timer = 1e9;
    bonus = { n, t: 0, step: 0, night: 0.6, torch: false, quiet: false, items: [], hintT: 0, hud: () => '', shut: () => null, label: () => null, use: () => {}, run: () => {} };
    [bonusCrawler, bonusKate, bonusBoss, bonusParty, bonusDream, bonusLetters, bonusToymaker, bonusName, bonusSecret, bonusKing, bonusUnder, bonusPhone, bonusRattle, bonusDolls, bonusFair, bonusSchool, bonusTrain, bonusMirror, bonusHotel, bonusBeyond, bonusEight, bonusCrow, bonusTiny, bonusFriend, bonusWrong, bonusDog, bonusOther, bonusLady, bonusRoom8, bonusNine, bonusEye, bonusHome, bonusFaceless, bonusAya, bonusWord, bonusVan, bonusStrings, bonusHour, bonusHungry, bonusIsland, bonusHospital, bonusBehind, bonusStairs, bonusEverybody, bonusLodger, bonusMorning, bonusBosses, bonusChair, bonusAnimals, bonusFilm][n - 1](scene);
    updateHud();
    if (card) card.destroy();
    const k = bonusBigOf(n), T = (y, s, size, col) => scene.add.text(0, y, s, { fontSize: size, color: col, fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0);
    if (!bigChapter) setBonusAt(k, n);
    const c = card = scene.add.container(400, 480, bigChapter ? [T(-18, `🎬 Part ${n}`, '22px', '#d6cfe4'), T(14, BONUS[n - 1], '30px', '#ffd76a')]
        : goesOn ? [T(14, BONUS[n - 1], '22px', '#ffd76a')]
        : [T(-24, `⭐ Bonus Chapter ${k}`, '22px', '#d6cfe4'), T(12, BONUS_BIG[k - 1].name, '34px', '#ff6a5a'), T(46, BONUS[n - 1], '18px', '#ffd76a')]).setScrollFactor(0).setDepth(1490).setAlpha(0);
    scene.tweens.add({ targets: c, alpha: 1, duration: 350, hold: 2300, yoyo: true, onComplete: () => { if (card === c) card = null; c.destroy(); } });
}
function clearBonus() {
    if (!bonusG) return;
    cast.forEach(o => { if (o.bubble) o.bubble.destroy(); o.sprite.destroy(); }); cast = [];
    if (bonus) bonus.items.forEach(o => o.t.destroy());
    bonusBits.forEach(b => b.destroy()); bonusBits = [];
    bonus = null;
    bonusG.clear(); partyG.setVisible(false); sleeper.setVisible(false);
    crawler.room = null; crawler.sprite.setVisible(false);
    bePlayer('playerTex', MY_VOICE); player.sprite.setAlpha(1).clearTint(); player.hidden = null;
    crawler.sprite.setScale(1.6).clearTint(); crawler.slow = 1; blackWant = 0; boss.sprite.setVisible(true); music.hush = 0;
}
function bePlayer(tex, voice, scale = 1.5) { player.skinned = null; player.sprite.setTexture(tex, 0).setScale(scale); player.voice = voice; }

function addCast(name, tex, voice, room, x, y, more = {}) {
    const R = ROOMS[room], o = { name, voice, room, gx: R.x0 + x, gy: R.y0 + y, path: [], walkT: 0, speed: 0.035, here: true, sprite: player.sprite.scene.add.sprite(0, 0, tex, 0).setOrigin(0.5, 0.95).setScale(1.5).setVisible(false), ...more };
    cast.push(o); placeSprite(o);
    return o;
}
const nearTo = (o, d = 1.5) => o.room === player.room && Math.hypot(o.gx - player.gx, o.gy - player.gy) < d;
const walkTo = (o, gx, gy) => { const R = ROOMS[o.room]; o.path = findPath(o, (a, b) => a === Math.floor(gx - R.x0) && b === Math.floor(gy - R.y0)) || []; };
function standNear(o, n = 0) { const T = tilesNear().filter(q => !cast.some(c => c !== o && c.here && c.room === player.room && Math.hypot(c.gx - q.gx, c.gy - q.gy) < 0.8)), t = T[n] || T[0]; Object.assign(o, { room: player.room, gx: t.gx, gy: t.gy, path: [], here: true }); placeSprite(o); }

function updateBonus(scene) {
    if (!bonus) return;
    const B = bonus, busy = talking.on || !!fright;
    B.t++;
    bonusG.clear();
    for (const o of cast) {
        if (o.follow && !busy) followStep(o);
        if (o.mirror) { const R = ROOMS[o.room]; o.gx = 2 * R.x0 + R.w - player.gx; o.gy = R.h - player.gy; }
        const s = o.sprite, m = busy && !o.always ? null : stepPath(o, o.speed);
        o.walkT++;
        if (m) { faceTowards(s, m.dx, m.dy); o.dir = Math.atan2((m.dx + m.dy) / 2, m.dx - m.dy); }
        s.setVisible(o.here && o.room === player.room).setFrame(m || (o.dance && o.crawls) ? 1 + Math.floor(o.walkT / 9) % 2 : o.dance && Math.floor(o.walkT / 26) % 2 ? FRAME.WAVE : 0);
        if (o.mirror) s.setFrame(player.sprite.frame.name).setFlipX(!player.sprite.flipX);
        placeSprite(o);
        if (o.dance) s.y -= Math.abs(Math.sin(o.walkT / 9 + o.gx)) * 9;
        if (s.visible && o.crawls) crawlerEyes(bonusG, s);
        if (s.visible && B.hats) partyHat(s, o.crawls);
        updateBubble(o);
    }
    if (B.hats) { partyHat(player.sprite); if (partner.here && partner.room === player.room) partyHat(partner.sprite); }
    if (B.n === 1) crawlerEyes(bonusG, player.sprite);
    for (const o of B.items) if (o.t.visible) {
        o.t.setY(o.y + Math.sin(B.t / 18) * 4);
        if (!busy && (o.who ? Math.hypot(o.gx - o.who.gx, o.gy - o.who.gy) < 0.9 : nearTo(o, 1.5))) { o.t.setVisible(false); Sounds.keyFound(); o.got(); }
    }
    if (B.draw) B.draw();
    if (busy) return;
    B.run(scene);
}
function partyHat(s, crawls) {
    const x = s.x + (crawls ? (s.flipX ? -1 : 1) * 38 : 0), small = s.texture.key === 'kin2' || s.texture.key === 'boyTex', y = s.y - (crawls ? 50 : small ? 50 : 64);
    bonusG.fillStyle(0xff6b8a, 1).fillTriangle(x - 7, y, x + 7, y, x, y - 18).fillStyle(0xffd76a, 1).fillCircle(x, y - 18, 3);
}
function addItem(room, emoji, got, at = null, who = null) {          // who: somebody else has to get it
    const t = at ? { gx: ROOMS[room].x0 + at[0], gy: at[1] } : randomFreeTile(room, 3) || randomFreeTile(room, 0), w = gridToWorld(t.gx, t.gy);
    // Owner: "i cant reach the last clock": it floats, so a click on it landed on
    // the tile behind. Now the thing itself is a button that walks you there.
    const text = player.sprite.scene.add.text(w.x, w.y - 14, emoji, { fontSize: '30px', padding: { x: 10, y: 10 } }).setOrigin(0.5).setDepth(1309).setInteractive({ useHandCursor: true });
    text.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); if (canPlay()) playerGoTo(Math.floor(t.gx - ROOMS[room].x0), Math.floor(t.gy - ROOMS[room].y0)); });
    bonus.items.push({ room, gx: t.gx, gy: t.gy, y: w.y - 14, got, who, t: text });
}
// Counts down in the dark. say(n) can answer with another voice's words
function countThen(from, then, say = () => null) {
    beginFright('bonusCount', t => {
        const n = from - Math.floor((t - 1) / 52), first = (t - 1) % 52 === 0;
        blackWant = 1;
        if (n > 0 && first) { const other = say(n); closeText.setText(other || `${n}...`).setColor(other ? '#ff6a5a' : '#ffd76a'); Sounds.heartbeat(0.25); }
        if (n <= 0) { closeText.setColor('#ffd76a'); endFright(); then(); }
    });
}
// Takes away the parts of one question, and leaves the chapter's other things
function dropBits(own) { own.forEach(b => b.destroy()); bonusBits = bonusBits.filter(b => !own.includes(b)); }
function choose(question, yes, onYes, no, onNo) {
    const scene = player.sprite.scene, done = f => () => { dropBits(own); endFright(); f(); };
    beginFright('bonusChoice', () => {});
    const own = [scene.add.text(400, 372, question, { fontSize: '26px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0).setDepth(1500),
        bigButton(scene, 230, 450, yes, done(onYes), { depth: 1500, w: 300, h: 70 }), bigButton(scene, 570, 450, no, done(onNo), { depth: 1500, w: 300, h: 70, color: 0x4a3a66 })];
    bonusBits.push(...own);
}
// Music notes over the door that leads to `room`, louder when you are closer
function musicTrail(room) {
    const way = roomRoute(player.room, room), L = way.length ? ROOMS[player.room].links[way[0]] : null, R = ROOMS[player.room];
    music.near = [1.9, 1.4, 0.9, 0.6][Math.min(3, way.length)];
    if (!L || bonus.t % 45) return;
    const p = gridToWorld(R.x0 + L.x + 0.5, R.y0 + L.y + 0.5);
    floatText(player.sprite.scene, p.x, p.y - 30, bonus.t % 90 ? '♪' : '♫', '#d9b8ff');
}
// Someone hiding in S gives themselves away now and then
function hidingHints(list, faces, line) {
    const B = bonus, scene = player.sprite.scene;
    if (!list.length) return;
    if (B.t % 130 === 0) for (const S of list) if (S.room === player.room) {
        const p = gridToWorld(S.gx + S.w / 2, S.gy + S.d / 2);
        floatText(scene, p.x, p.y - Math.min(70, S.h) - 8, faces[B.t % 260 ? 0 : 1], '#ffffff');
    }
    if (++B.hintT > 60 * 18) { B.hintT = 0; if (!list.some(S => S.room === player.room)) caption(line(ROOMS[list[0].room].name), 220); }
}
const houseHides = not => Phaser.Utils.Array.Shuffle(spots.filter(S => S.kind === 'hide' && zoneOf(S.room) === 'house' && !not.includes(S.room)));

// Skitterbone comes after you, through doors too, always slower than you
function crawlerHunts(room, wait) {
    const far = () => { let best = null; for (let i = 0; i < 12; i++) { const t = randomFreeTile(room, 0); if (!best || Math.hypot(t.gx - player.gx, t.gy - player.gy) > Math.hypot(best.gx - player.gx, best.gy - player.gy)) best = t; } return best; };
    const t = far();
    Object.assign(crawler, { room, gx: t.gx, gy: t.gy, path: [], walkT: 0, wait, slow: crawler.slow || 1 });
}
function crawlerStep(onCatch) {
    const C = crawler, P = player, s = C.sprite;
    if (!C.room) return;
    const same = C.room === P.room, R = ROOMS[C.room];
    C.walkT++;
    let m = null;
    if (C.wait > 0) C.wait--;
    else {
        const next = same ? null : roomRoute(C.room, P.room)[0], L = next && R.links[next];
        const tx = L ? L.x : Math.floor(P.gx - R.x0), ty = L ? L.y : Math.floor(P.gy - R.y0);
        if (C.walkT % 14 === 0 || !C.path.length) C.path = findPath(C, (x, y) => x === tx && y === ty) || [];
        m = stepPath(C, (ultra() ? 0.04 : veryScary ? 0.034 : 0.026) * C.slow);
        if (L && Math.floor(C.gx) === R.x0 + L.x && Math.floor(C.gy) === R.y0 + L.y) { Object.assign(C, arrivalSpot(C.room, next), { room: next, path: [], wait: 50 }); Sounds.creak(0.2); }
    }
    if (m) { faceTowards(s, m.dx, m.dy); if (C.walkT % 34 === 0) Sounds.scrape(); }
    const here = C.room === P.room;
    s.setAlpha(1).setVisible(here).setFrame(m ? 1 + Math.floor(C.walkT / 9) % 2 : 0);
    placeSprite(C);
    music.near = here ? 1.9 : 1.2;
    if (!here) return;
    crawlerEyes(bonusG, s);
    if (C.walkT % 60 === 0) Sounds.heartbeat(0.25);
    if (C.wait <= 0 && Math.hypot(C.gx - P.gx, C.gy - P.gy) < 0.65) { C.slow = Math.max(0.5, C.slow * 0.8); C.room = null; onCatch(); }
}
function tryAgain(scene, words, back) {
    beginFright('bonusAgain', t => {
        blackWant = 1;
        if (t === 1) { Sounds.boo(); closeText.setText(words); }
        if (t === 90) { back(); closeText.setText(''); }
        if (t > 110) endFright();
    });
}
function bonusEnd(scene, title, words) {
    const n = bonus.n;
    goal(''); runOver = true; useBtn.setVisible(false); Sounds.cheer();
    crawler.room = null; music.near = 1;
    store.set('bonusWon', Math.max(store.get('bonusWon', 0), n));           // for skins.js: also the last one counts
    store.set('bonusMax', Math.max(store.get('bonusMax', 1), Math.min(BONUS.length, n + 1)));
    const k = bonusBigOf(n), more = n < BONUS.length;
    if (more && (bigChapter || n < bonusLast(k))) { runOver = false; bridgeTo(scene, n + 1); return; }
    if (bigChapter) { store.set('bigPart', 1); title = 'THE BIG END?'; }
    else setBonusAt(k, BONUS_BIG[k - 1].from);         // done: next time from its beginning
    endScreen(scene, title, '#ffd76a', words, more ? `⭐ Bonus Chapter ${k + 1}` : '🏠 Title', () => { if (more) startBonus(scene, n + 1); else location.reload(); });
    if (more) endBits.push(bigButton(scene, 400, 490, '🏠 Title', () => location.reload(), { depth: 4501, w: 280, color: 0x6a6a78 }));
}

// ---- 1. Play as Skitterbone ----
function bonusCrawler(scene) {
    const B = bonus, sayYou = DARK_VOICE;
    B.night = 0.6; B.eyes = true;
    bePlayer('crawlTex', DARK_VOICE.voice, 1.6);
    appearIn(scene, 'basement', 4.5, 5.5);
    const hides = houseHides(['basement']).slice(0, 3);
    const who = [['Detective', 'playerTex', MY_VOICE, 'Oh no! How did you find me in there?'], ['Boss', 'bossTex', { v: 'lessac', rate: 1 }, 'You again! You counted with me when I was little.'], ['Boy', 'boyTex', BOY_VOICE, 'You found me! You are really good at this game.']];
    B.hiders = hides.map((S, i) => ({ S, line: who[i][3], o: addCast(who[i][0], who[i][1], who[i][2], S.room, 0.5, 0.5, { here: false }) }));
    const guard = B.guard = addCast('Partner', 'partnerTex', { v: 'ryan', rate: 1.05 }, 'hall', 6.5, 7.5, { speed: 0.027, dir: 0, wait: 0, saw: 0 });
    B.hud = () => `🙈 Found ${3 - B.hiders.length}/3`;
    B.label = S => B.step === 1 && S.kind === 'hide' ? '🔍 Look inside' : null;
    B.use = S => {
        const h = B.hiders.find(x => x.S === S);
        Sounds.creak(0.25);
        if (!h) { caption(B.hiders.some(x => x.S.room === S.room) ? 'Not in here. But I can hear somebody breathing...' : 'Empty. Nobody is hiding in this one.', 170); return; }
        B.hiders = B.hiders.filter(x => x !== h); B.hintT = 0;
        standNear(h.o); Sounds.boo(); updateHud();
        floatText(scene, h.o.sprite.x, h.o.sprite.y - 90, '😱');
        talk([[sayYou, 'Found you! Now it is my turn to say boo.'], [h.o, h.line]], () => {
            if (B.hiders.length) { h.o.here = false; goal(`🔍 Find ${B.hiders.length} more. Stay out of the flashlight!`); return; }
            standNear(guard, 1); guard.dir = 0; B.step = 2;
            talk([[guard, 'You found everybody! You win the game.'], [sayYou, 'I have counted in this house for a hundred years.'], [sayYou, 'Everybody always ran away. Nobody stayed to play.'],
                [h.o, 'Then we will stay and play one more time.'], [guard, 'But no more creepy counting, please!']], () => bonusEnd(scene, 'YOU WIN!', 'Skitterbone found everybody.\nAnd nobody ran away.'));
        });
    };
    B.run = () => { if (B.step === 1) { guardWalks(scene, guard); hidingHints(B.hiders.map(h => h.S), ['😰', '💦'], room => `Achoo! Somebody sneezed in the ${room}!`); } };
    talk([[null, 'You are not a detective any more. You are SKITTERBONE.'], [sayYou, 'The detectives are back in my house. How nice.'], [sayYou, 'I will count to ten, and they will hide.']], () => countThen(10, () => {
        B.step = 1; goal('🔍 Find 3 people. Stay out of the flashlight!');
        caption('"Ready or not, here I come..."', 200); speak(DARK_VOICE, 'Ready or not, here I come.');
    }));
}
// Your partner walks round with the flashlight: its light sends you back down
function guardWalks(scene, G) {
    const R = ROOMS[G.room];
    if (!G.path.length && --G.wait <= 0) {
        if (G.next) { const from = G.room; Object.assign(G, arrivalSpot(from, G.next), { room: G.next, next: null, wait: 40 }); if (G.room === player.room) caption('Careful! A flashlight!', 120); return; }
        G.wait = 60 + Math.floor(Math.random() * 60);
        const doors = Object.keys(R.links).filter(k => k !== 'basement');
        if (Math.random() < 0.55) { const to = Phaser.Utils.Array.GetRandom(doors), L = R.links[to]; G.next = to; G.wait = 0; walkTo(G, R.x0 + L.x, R.y0 + L.y); }
        else { let t = null; for (let i = 0; i < 9 && !t; i++) { const x = 1 + Math.floor(Math.random() * (R.w - 2)), y = 1 + Math.floor(Math.random() * (R.h - 2)); if (!blocked(G.room, x, y)) t = [x, y]; } if (t) walkTo(G, R.x0 + t[0], R.y0 + t[1]); }
    }
    if (G.room !== player.room) { G.saw = 0; return; }
    const x = G.sprite.x, y = G.sprite.y - 34, far = 165, half = 0.38, a = G.dir || 0;
    for (const [k, al] of [[1, 0.13], [0.7, 0.15], [0.4, 0.17]]) { bonusG.fillStyle(0xfff0b0, al).slice(x, y, far, a - half * k, a + half * k).fillPath(); }
    const dx = player.sprite.x - x, dy = player.sprite.y - 24 - y, lit = Math.hypot(dx, dy) < far && Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - a)) < half;
    G.saw = lit ? G.saw + 1 : Math.max(0, G.saw - 1);
    if (G.saw === 6) floatText(scene, x, y - 50, '❗', '#ffd76a');
    if (G.saw > 32) {
        G.saw = 0; G.path = []; G.next = null;
        say(G, 'Go away, Skitterbone! Back to the basement!');
        tryAgain(scene, 'Too bright!', () => { appearIn(scene, 'basement', 4.5, 5.5); Object.assign(G, { room: 'nursery', gx: ROOMS.nursery.x0 + 4.5, gy: 5.5 }); caption('Sneak round behind the light.', 200); });
    }
}

// ---- 2. Kate's story ----
function bonusKate(scene) {
    const B = bonus;
    B.night = 0.12; B.quiet = true;
    bePlayer('kin2', KATE_VOICE);
    appearIn(scene, 'nursery', 5.5, 4.5);
    const mum = addCast('Mum', 'kin0', { v: 'cori', rate: 1 }, 'kitchen', 2.5, 3.5), dad = addCast('Dad', 'kin1', { v: 'alan', rate: 1 }, 'library', 5.5, 2.5);
    B.hud = () => B.step < 3 ? '☀️ Before it all happened' : '🌙 That night';
    B.shut = to => to === 'basement' && B.step < 5 ? (B.step < 4 ? 'Mum says I must never go down there.' : null) : B.step === 6 && to === 'basement' ? 'No! Not back down there!' : null;
    B.label = S => B.step === 2 && S.name === 'toy box' && S.room === 'nursery' ? '🧸 Take your doll' : B.step === 3 && S.name === 'bed' ? '🛏️ Go to sleep' : null;
    B.use = S => {
        if (B.step === 2) {
            Sounds.keyFound(); B.step = 3;
            floatText(scene, player.sprite.x, player.sprite.y - 80, '🧸');
            talk([[player, 'There you are, dolly! You always look after me.'], [player, 'I will hold you all night long.']], () => goal('🛏️ Go to sleep in Mum and Dad\'s bed. Bedroom!'));
        } else sleep();
    };
    const sleep = () => {
        B.step = 4; goal('');
        beginFright('bonusSleep', t => {
            blackWant = 1;
            if (t === 40) closeText.setText('Zzz...');
            if (t === 150) { closeText.setText(''); B.night = 0.72; B.quiet = false; mum.here = dad.here = false; updateHud(); }
            if (t > 230) { endFright(); talk([[player, 'Huh? I can hear music. It is the middle of the night.'], [player, 'It is coming from under the floor...']], () => goal('🎵 Follow the music ♪')); }
        });
    };
    const meetBoy = () => {
        B.step = 5; goal('');
        talk([[player, 'Oh! Hello. Who are you?'], [monster, 'Hello! I am hiding. I have been hiding for a very long time.'], [player, `My name is ${DOLL_NAME}. Are you the one who plays the music?`], [monster, 'No. That is the other one. Shhh, it can hear you!']],
            () => crawlerVisit('bonus', `Ten, nine, eight. I can see you, little ${DOLL_NAME}.`, () => talk([[monster, `Run, ${DOLL_NAME}! Run to your mum and dad!`]], run)));
    };
    const run = () => {
        B.step = 6; updateHud();
        Object.assign(mum, { here: true, room: 'bedroom', gx: 4.5, gy: 3.5, path: [] }); Object.assign(dad, { here: true, room: 'bedroom', gx: 4.5, gy: 4.5, path: [] });
        appearIn(scene, 'hall', 7.5, 3.5, 300);
        crawlerHunts('basement', 100);
        goal('🏃 Run to Mum and Dad in the Bedroom!');
    };
    B.run = () => {
        if (B.step === 0 && nearTo(mum)) { B.step = 1; talk([[mum, `Good evening, ${DOLL_NAME}! Did you have a nice day?`], [player, 'Yes! I played hide and seek with a boy in the basement.'], [mum, 'You and your stories! Go and say good night to Dad.']], () => goal('👋 Say good night to Dad in the Library')); }
        else if (B.step === 1 && nearTo(dad)) { B.step = 2; talk([[dad, `Time for bed, ${DOLL_NAME}. Where is your doll?`], [player, 'She is in my toy box. Dad, who plays music at night?'], [dad, 'Music? Nobody plays any music in this house.']], () => goal('🧸 Get your doll from the toy box. Nursery!')); }
        else if (B.step === 4) {
            musicTrail('basement');
            if (monster.state !== 'ask') Object.assign(monster, { room: 'basement', gx: ROOMS.basement.x0 + 4.5, gy: 5.5, path: [], state: 'ask', name: 'It', voice: IT_VOICE.voice });
            if (player.room === 'basement' && ++B.wait > 40) meetBoy();
        } else if (B.step === 6) {
            crawlerStep(() => tryAgain(scene, 'Run faster!', () => { appearIn(scene, 'hall', 7.5, 3.5); crawlerHunts('basement', 200); }));
            if (player.room === 'bedroom') {
                B.step = 7; crawler.room = null; crawler.sprite.setVisible(false); goal(''); sendMonsterAway(1e9);
                talk([[player, 'Mum! Dad! It crawls on the floor, and it is counting!'], [dad, 'I can hear it too. Quick, we have to go to the hospital!'], [mum, 'We can hide in there. Hold my hand, and hold your dolly tight.'],
                    [player, 'I am not scared. My doll will look after me.']], () => bonusEnd(scene, `${DOLL_NAME.toUpperCase()}'S STORY`, `${DOLL_NAME} held her doll very, very tight.\nAnd the doll never let her go. 🧸`));
            }
        }
    };
    B.wait = 0;
    talk([[null, 'A long time before the detectives came...'], [player, `Hello! I am ${DOLL_NAME}, and this is my house.`], [player, 'It is nearly bedtime. First I will find Mum.']], () => goal('👋 Say good night to Mum in the Kitchen'));
}

// ---- 3. The boss as a kid ----
function bonusBoss(scene) {
    const B = bonus;
    B.night = 0.3; B.quiet = true; B.round = 0;
    bePlayer('kidBossTex', KID_BOSS);
    appearIn(scene, 'hall', 6.5, 2.5);
    const boy = addCast('Boy', 'boyTex', BOY_VOICE, 'hall', 7.5, 3.5);
    B.hud = () => B.round > 2 ? '🌙 Round 3' : `🙈 Round ${Math.max(1, B.round)}`;
    B.shut = to => to === 'basement' && B.round < 3 ? 'We never play down there. It is too dark.' : B.step === 3 && to === 'basement' ? 'No! It is down there!' : null;
    B.label = S => B.step === 1 && S.kind === 'hide' ? '🔍 Look inside' : B.step === 3 && S.kind === 'exit' ? '🚪 Run home!' : null;
    const hide = () => {
        B.round++; B.hintT = 0; updateHud();
        countThen(B.round < 3 ? 5 : 8, () => {
            boy.here = false; B.step = B.round < 3 ? 1 : 2;
            B.at = houseHides(['basement', B.at ? B.at.room : 'hall'])[0];
            if (B.round < 3) { goal('🔍 Find your friend!'); caption('Ready or not, here I come!', 150); return; }
            B.night = 0.68; B.quiet = false;
            talk([[player, 'Wait. Who said those numbers? That was not me.'], [player, 'Is that you? Stop it, that is not funny!']], () => goal('🎵 Where does the voice come from? Follow the music ♪'));
        }, n => {
            if (B.round < 3 || n > 4) return null;
            if (n === 4) speak(DARK_VOICE, 'Four, three, two, one. Ready or not.');
            return `"...${['', 'one', 'two', 'three', 'four'][n]}..."`;
        });
    };
    B.use = S => {
        Sounds.creak(0.25);
        if (S.kind === 'exit') {
            B.step = 4; crawler.room = null; crawler.sprite.setVisible(false); goal('');
            talk([[player, 'I am sorry! I will come back for you. I promise!'], [null, 'You ran all the way home. And you never told anybody.'], [LETTER_BOSS, 'I was only nine years old, and I was so scared.'],
                [LETTER_BOSS, 'So I grew up, and I became the boss of the detectives.'], [LETTER_BOSS, 'Because one day, somebody had to go and find him.']], () => bonusEnd(scene, 'THE PROMISE', 'It took a very long time.\nBut the boss kept that promise.'));
            return;
        }
        if (S !== B.at) { caption(S.room === B.at.room ? 'Not here. But I heard a giggle, very close!' : 'Nobody in here. Where is he?', 160); return; }
        B.step = 0; standNear(boy); Sounds.pop(); goal('');
        talk(B.round === 1 ? [[player, 'Found you! That was easy.'], [boy, 'Again! Again! I will find a better place now.']] : [[player, 'Found you again! You always giggle.'], [boy, 'One more time! I know the best hiding place of all.'], [boy, 'You will never, ever find me there.']], hide);
    };
    B.run = () => {
        if (B.step === 1) hidingHints([B.at], ['🤭', '😆'], room => `Hee hee! Somebody giggled in the ${room}!`);
        if (B.step === 2) {
            musicTrail('basement');
            if (player.room !== 'basement' || ++B.wait < 40) return;
            B.step = 5; goal('');
            talk([[player, 'Hello? Are you hiding down here?'], [player, 'Somebody is counting. It comes from down on the floor!']], () => crawlerVisit('bonus', 'You count, and I count. Let us find him together.', () =>
                talk([[player, 'That is not my friend! I want to go home!']], () => { B.step = 3; appearIn(scene, 'kitchen', 4.5, 5.5, 300); crawlerHunts('basement', 100); goal('🏃 Run home! Front door, in the Hall'); })));
        }
        if (B.step === 3) crawlerStep(() => tryAgain(scene, 'Run faster!', () => { appearIn(scene, 'kitchen', 4.5, 5.5); crawlerHunts('basement', 200); }));
    };
    B.wait = 0;
    talk([[null, 'Many, many years ago. The boss is nine years old.'], [boy, 'Let us play hide and seek in the old house!'], [player, 'Okay! I will count, and you hide.']], hide);
}

// ---- 4. The happy party ----
function bonusParty(scene) {
    const B = bonus, need = [['fridge', '🎂', 'the cake'], ['toy box', '🎈', 'the balloons'], ['drawers', '🎁', 'the present']];
    B.night = 0.06; B.quiet = B.hats = true; B.got = []; B.danceT = 0;
    partner.here = true;
    appearIn(scene, 'hall', 7.5, 2.5);
    partyG.setVisible(true);
    const kate = addCast('Kate', 'kin2', KATE_VOICE, 'hall', 3.5, 3.5), mum = addCast('Mum', 'kin0', { v: 'cori', rate: 1 }, 'hall', 2.5, 4.5), dad = addCast('Dad', 'kin1', { v: 'alan', rate: 1 }, 'hall', 3.5, 6.5),
        chief = addCast('Boss', 'bossTex', { v: 'lessac', rate: 1 }, 'hall', 6.5, 6.5), boy = addCast('Boy', 'boyTex', BOY_VOICE, 'hall', 6.5, 3.5);
    let skit = null;
    const want = S => need.find(([name]) => name === S.name && ['kitchen', 'nursery', 'bedroom'].includes(S.room));
    B.hud = () => `🎉 Party ${B.got.length}/3`;
    B.shut = to => to === 'basement' ? 'The party is up here!' : null;
    B.label = S => { const w = want(S); return B.step === 1 && w && !B.got.includes(w[1]) ? `${w[1]} Take ${w[2]}` : null; };
    B.use = S => {
        const w = want(S), p = gridToWorld(ROOMS.hall.x0 + [4.5, 5.6, 5][B.got.length], [4.7, 4.9, 5.6][B.got.length]);
        B.got.push(w[1]); Sounds.keyFound(); updateHud();
        floatText(scene, player.sprite.x, player.sprite.y - 80, w[1]);
        bonusBits.push(scene.add.text(p.x, p.y - 34, w[1], { fontSize: '30px' }).setOrigin(0.5).setDepth(112));
        goal(B.got.length < 3 ? partyGoal() : '🎉 Bring it all to the Hall!');
    };
    const partyGoal = () => 'Get ' + need.filter(w => !B.got.includes(w[1])).map(w => `${w[1]} ${{ fridge: 'Kitchen', 'toy box': 'Nursery', drawers: 'Bedroom' }[w[0]]}`).join('  ');
    const dance = (frames, then) => { B.danceT = frames; B.after = then; cast.forEach(o => { o.dance = true; }); };
    B.run = () => {
        if (B.step === 1 && B.got.length === 3 && player.room === 'hall') {
            B.step = 2; goal('');
            talk([[kate, 'Hooray! Cake and balloons and a present!'], [boy, 'I have never been to a party before.'], [mum, 'Then let us dance!']], () => dance(420, invitations));
        }
        if (B.danceT > 0) {
            const TUNE = [72, 76, 79, 76, 77, 81, 79, 0, 74, 77, 81, 77, 79, 76, 72, 0];
            if (B.danceT % 15 === 0) { const n = TUNE[(B.danceT / 15) % 16]; if (n && Sounds.ready('party', 50)) Sounds.tone(440 * 2 ** ((n - 69) / 12), 0.22, 'triangle', 0.18); }
            if (B.danceT % 40 === 0) floatText(scene, player.sprite.x + Math.random() * 240 - 120, player.sprite.y - 60, ['🎉', '🎈', '♪', '⭐'][B.danceT / 40 % 4], '#ffd76a');
            if (--B.danceT === 0) { cast.forEach(o => { o.dance = false; }); B.after(); }
        }
        if (B.step === 3 && skit && !skit.path.length) { B.step = 4; meet(); }
    };
    const invitations = () => talk([[chief, 'What a lovely party. Thank you for my invitation!'], [mum, 'Oh, we did not send it. We thought that YOU did!'], [partner, 'It was not me. I got an invitation too.'], [player, 'Then who invited all of us?']], () => {
        B.night = 0.5; Sounds.scrape(); B.step = 3;
        caption('Something is crawling to the party...', 200);
        skit = addCast('Skitterbone', 'crawlTex', DARK_VOICE.voice, 'hall', 8.5, 6.5, { crawls: true, speed: 0.022 });
        skit.sprite.setScale(1.6); walkTo(skit, ROOMS.hall.x0 + 7.5, 4.5);
    });
    const meet = () => talk([[kate, 'It is Skitterbone! And it has a party hat on!'], [skit, 'I heard the music. Nobody ever invited me to a party.'], [boy, 'It looks a little bit sad.']], () =>
        choose('Give Skitterbone some cake?', '🎂 Yes!', () => talk([[player, 'Here you are. This is the biggest piece.'], [skit, 'For me? This is the best day in a hundred years.']], happy),
            '🙅 No way', () => talk([[player, 'No! You are much too scary.'], [kate, 'Then it can have my piece. Everybody gets cake at a party.'], [skit, 'Thank you, little Kate. I am sorry that I scared you.']], happy)));
    const happy = () => { B.night = 0.06; Sounds.cheer(); dance(420, () => talk([[player, 'So, Skitterbone, you sent the invitations!'], [skit, 'No. I cannot write. I only have my music box.'], [partner, 'But then who did it? Look, there is one more letter...'],
        [null, '💌 "Dear detective. Come and dream with me one more time."']], () => bonusEnd(scene, 'WHAT A PARTY!', 'Everybody danced, and everybody got cake.\n🤫 But who wrote the invitations?'))); };
    talk([[kate, 'You came! Welcome to the party!'], [dad, 'But we have no cake yet. And no balloons.'], [player, 'We are detectives. We will find them!']], () => { B.step = 1; goal(partyGoal()); });
}

// ---- 5. One more dream ----
const backwards = s => Array.from(s).reverse().join('');
function bonusDream(scene) {
    const B = bonus, plain = (icon, s) => goal(`${icon} ${backwards(s)}\n     (${s})`);
    B.night = 0.6; B.purple = true; B.clocks = 0; B.wait = 0;
    partner.here = true;
    appearIn(scene, 'square', 6.5, 6.5, 1800);
    spawnMummies(['square', 'alley']);
    const LINES = [[[partner, 'That clock is running backwards.'], [player, 'And I can hear the alarm, but it is so far away...']], [[partner, 'Do you remember the party? You dreamed it.'], [player, 'So the invitation came from my own dream?']],
        [[partner, 'Do you remember waking up? You dreamed that too.'], [player, 'Stop it. You are scaring me now.']], [[player, 'That is the last clock. Now tell me the truth!'], [partner, 'Look in the Ward. Somebody is sleeping there.']]];
    const findClocks = () => plain('⏰', 'Clocks: ' + B.items.filter(o => o.t.visible).map(o => ROOMS[o.room].name).join(', '));
    B.hud = () => `⏰ ${B.clocks}/4`;
    B.shut = to => to === 'ward' && B.clocks < 4 ? 'Shhh. Somebody is sleeping in there. Find the 4 clocks first.' : null;
    B.label = S => S.name === 'messy bed' && B.step === 2 ? '⏰ Wake up!' : null;
    B.use = () => choose('Do you want to wake up?', '⏰ Wake up!', wake, '🌙 Keep dreaming', () => talk([[partner, 'Good. Then we can be detectives for ever and ever.'], [null, 'The city is quiet. The doll starts to sing...']], () => bonusEnd(scene, 'SWEET DREAMS', 'You are still in the empty city.\nBut you are not alone. 🌙')));
    const wake = () => beginFright('bonusWake', t => {
        if (t === 1) scene.cameras.main.fadeOut(1200, 235, 230, 255);
        if (t > 40) Sounds.alarm();
        if (t < 120) return;
        endFright(); clearMummies();
        B.step = 4; B.night = 0.04; B.purple = false; B.quiet = true; partner.here = false; partner.sprite.setVisible(false); sleeper.setVisible(false); goal('');
        appearIn(scene, 'flat', 2.5, 3.5, 1200);
        talk([[player, 'I am in my own bed! It was only a dream. All of it!'], [player, 'No doll, no monster, and no Skitterbone.']], () => {
            const w = gridToWorld(ROOMS.flat.x0 + 5.5, 2.5);
            doll.gx = ROOMS.flat.x0 + 5.5; doll.gy = 2.5; doll.g.setPosition(w.x, w.y).setDepth(108).setVisible(true); Sounds.pop();
            talk([[doll, 'Good morning, detective. Did you sleep well?'], [player, 'Wait... am I still dreaming?']], () => bonusEnd(scene, 'AWAKE?', 'The alarm clock is ringing. ⏰\nAre you awake now? Are you sure? 🌙'));
        });
    });
    B.run = () => {
        if (B.step === 1 && player.room === 'ward') { sleeper.setVisible(true); if (++B.wait > 50) { B.step = 3; goal(''); talk([[player, 'Look, somebody is in that bed. That is... ME!'], [partner, 'Yes. You fell asleep on the very first night.'], [partner, 'And you never woke up.']], () => { B.step = 2; plain('⏰', 'Go to the bed and wake up'); }); } }
    };
    talk([[player, 'Oh no. The empty city! Am I dreaming again?'], [partner, 'Hello, detective. Everything is backwards tonight.'], [partner, 'Find the four clocks, and I will tell you a secret.']], () => {
        for (const room of ['square', 'street', 'alley', 'hospital']) addItem(room, '⏰', () => {
            const k = B.clocks++; updateHud();
            talk(LINES[k], () => { if (B.clocks < 4) findClocks(); else { B.step = 1; plain('🛏️', 'Go to the Ward in the Hospital'); } });
        });
        findClocks();
    });
}
