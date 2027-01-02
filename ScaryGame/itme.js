// ===========================
// 🙈 YOU ARE IT: THEN SUZY IS THE SEEKER
// ===========================
// Owner: "it doesnt make sence if you are playing as IT but you have powers to use against IT". So in the 20 story chapters
// the two change places when you play as IT: the one who walks through the rooms and looks for you is Suzy with her flashlight.
// She looks like Suzy, speaks with Suzy's voice and has her own lines, every text that says IT says Suzy, the caught face is hers,
// and the secret end is about YOU: the boss says sorry to you, and you are a boy again.
// ⚡ My turn = Suzy hides and you find her, again and again, until ⏹ Stop.
const itMe = () => !!player && !!player.sprite && !bonus && !titleOpen && skinNow() === 'IT' && !!player.skinned;
const SEEK_LINES = ['Come out, come out! I have got my flashlight.', 'I am not scared of you. Not even a little bit!', 'Did I just hear somebody giggle in here?', 'You are really good at this game!', 'I will find you. I am a detective!', 'Is that a very long arm behind the door?'];
let itOn = false, itVoiceWas = null;
function itSwap(scene) {
    const on = itMe(), s = monster.sprite; if (on !== itOn) { itOn = on; if (on) { itVoiceWas = IT_VOICE.voice; IT_VOICE.voice = { ...MY_VOICE }; } else { IT_VOICE.voice = itVoiceWas; } plainHauntLines(); if (on) itLines(); if (['ask', 'locked'].includes(monster.state)) monster.voice = IT_VOICE.voice; }
    const key = on ? 'playerTex' : skGrimTex(s.scene); if (s.texture.key !== key) s.setTexture(key, 0);
}
const itLines = () => { IT_LINES.splice(0, IT_LINES.length, ...SEEK_LINES); IT_VOICE.voice.rate = MY_VOICE.rate; };
const plainHauntLines = hauntLines; hauntLines = () => { plainHauntLines(); if (itOn) itLines(); };
const itPlainUpdate = updateMonster; updateMonster = scene => { itSwap(scene); itComes(); itKey(); itOutside(scene); if (!itInDream(scene)) itPlainUpdate(scene); if (itOn) itFind(scene); };
// Owner: "it is still locked from the basement and there is no suzy": nobody sleeps down there when IT is you. She comes in
function itComes() { if (!itOn || monster.state !== 'locked' || phase !== 'house' || !runDone || !canPlay()) return; sendMonsterAway(60 * 4); caption('🔦 The front door creaks. IT has come to look for you!', 300); }
// Her flashlight instead of two shining eyes
const itPlainEyes = drawItEyes; drawItEyes = (M, angry) => {
    if (!itOn) { itPlainEyes(M, angry); return; } const g = M.eyes, s = M.sprite, k = s.flipX ? -1 : 1, x = s.x + k * 13, y = s.y - 26, L = angry ? 104 : 78, w = Math.sin(M.walkT / 34) * 9; g.clear(); g.fillStyle(0xfff0b0, angry ? 0.3 : 0.2).fillTriangle(x, y, x + k * L, y + 2 + w, x + k * L, y + 46 + w).fillStyle(0xfff6d0, 1).fillCircle(x, y, 3.5);
};
// Words: IT is you now, and the one who looks for you is Suzy. Owner: "suzy is not a it": she is always she / her, so every line that
// calls the seeker it / him needs a row here (or in MY_STORY.IT in me.js). Write IT for her name
const IT_SAID = { 'The light is on! It is running home!': 'The light is on! IT turns off her flashlight and goes home.', 'Will you play with him?': 'Will you play with IT?', 'It saw you! Run!': 'IT saw you! Run!', '...it is leaving.': '...IT is leaving.', 'Not yet! He is still hiding.': 'Not yet! IT is still hiding.',
    'Uh oh, it saw you hide!': 'Uh oh, IT saw you hide!', 'It is still in the house. And so are you.': 'IT is still in the house. And so are you.', 'It is gone! We lost it! We are safe now.': 'IT is gone! We lost her! We are safe now.', 'The sun is coming up! It ran away!': 'The sun is coming up! IT went home!',
    '🔍 Find him! Look in the hiding places outside': '🔍 Find IT! Look in the hiding places outside', 'Somebody finally found him.\nEverybody went home.': 'Somebody finally said sorry to you.\nEverybody went home.', 'You all got away.\n🤫 But what if you say YES to him?': 'You all got away.\n🤫 But what if you say YES to IT?', 'Someone is playing hide and seek...': 'Somebody is looking for you with a flashlight...' };
const itPlainNames = realNames; realNames = text => { if (typeof text !== 'string' || !itMe()) return itPlainNames(text); const t = IT_SAID[text] || text; if (t === t.toUpperCase()) return itPlainNames(t); return itPlainNames(t.replace(/\bIT\b/g, '\u0001')).replace(/\u0001/g, PLAYER_NAME); };
const itPlainEnd = endScreen; endScreen = (scene, title, color, line, ...a) => {
    if (itMe()) { if (title === 'IT FOUND YOU') title = `${PLAYER_NAME.toUpperCase()} FOUND YOU`; const k = Object.keys(IT_SAID).find(k => line.endsWith(k)); if (k) line = line.slice(0, -k.length) + realNames(k); }      // (the end of the story has the boss clues in front)
    itPlainEnd(scene, title, color, line, ...a);
};
// Her face when she has found you (🙂), and never your own face as a jump scare (😱/💀)
const itPlainFace = makeFace; makeFace = (scene, depth) => { if (!itMe()) return itPlainFace(scene, depth); const c = scene.add.container(0, 0).setScrollFactor(0).setDepth(depth), p = scene.add.image(0, 60, 'playerTex', 3); p.setScale(7.6); c.add([p, scene.add.text(0, -190, '🔦 Found you!', { fontSize: '44px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 8 }).setOrigin(0.5)]); return c; };
const itPlainShow = showFace; showFace = (scene, key, ...a) => itPlainShow(scene, key === 'it' && itMe() ? wPick(['grin', 'porcelain', 'hair', 'moth']) : key, ...a);

// ---- ⚡ My turn ----
const itFar = () => { const L = zoneRooms().filter(k => !doorShut(k) && k !== player.room).sort((a, b) => roomRoute(player.room, a).length - roomRoute(player.room, b).length); return wPick(L.slice(0, 3)) || player.room; };
function itHide() { const to = itFar(), T = freeTiles(to), t = wPick(T); pow.lure = to; Object.assign(monster, { room: to, gx: t.gx, gy: t.gy, path: [], state: 'idle', timer: 60 }); }
Object.assign(POWERS.IT, { b: '🙈 My turn', what: 'You count to ten, and Suzy has to hide. Go and find her!', needs: null, see: 'Found you! I am the seeker today, and you are IT.', go() { if (!['dream', 'house', 'city'].includes(phase) || itStart % 2) { caption('IT is not here yet. Keep your power!', 170); return false; } powSet('lure', 60); powSet('unseen', 60); pow.found = 0; Sounds.pop(); itHide(); caption(`🙈 You count: eight, nine, ten! IT hides in the ${ROOMS[pow.lure].name}.`, 260); } });
function itFind(scene) {
    if (!powOn('lure') || !canPlay() || !itHere() || Math.hypot(monster.gx - player.gx, monster.gy - player.gy) > 1.2) return;
    pow.found = (pow.found || 0) + 1; Sounds.coin(); floatText(scene, monster.sprite.x, monster.sprite.y - 90, '🙌'); itHide(); caption(`🙌 You found IT ${pow.found} time${pow.found > 1 ? 's' : ''}! Now IT hides in the ${ROOMS[pow.lure].name}.`, 260);
}

// ---- The secret end, from your side ----
const itPlainFound = foundHim; foundHim = () => {
    if (!itMe()) { itPlainFound(); return; } const scene = player.sprite.scene, T = tilesNear(), at = T[0], b = T.find(t => Math.hypot(t.gx - at.gx, t.gy - at.gy) > 1.3) || T[1]; seeking = null; ending = true; goal(''); Sounds.creak(0.3);
    Object.assign(monster, { room: player.room, gx: at.gx, gy: at.gy, path: [], state: 'ask', name: 'It', voice: IT_VOICE.voice });
    talk([[player, 'Found you! There you are!'], [monster, 'You found me! You are the best at this game.'], [player, 'I have played it for a hundred years. But nobody ever came to find ME.']], () => {
        Object.assign(boss, { room: player.room, gx: b.gx, gy: b.gy }); placeSprite(boss); Sounds.step(0.3);
        talk([[boss, 'It was me. I was counting, and I got scared and ran away.'], ...(bossSolved() ? [[boss, 'Skitterbone was counting with me. I never told anybody.']] : []), [boss, 'I am so sorry. I should have come to find you.'], [player, 'That is okay. You came. The game is over now.']], () => {
            Sounds.keyFound(); won.man = true; talk([[partner, 'Look at you! You are not a monster any more. You are a little boy!'], [player, `I remember my name now. I am ${BOY_NAME}.`]], () => { sendMonsterAway(99999); goodbye(scene, () => finish(scene, true), true); });
        });
    });
};

// ---- From chapter 1 on ----
// Owner: "i played from chapter 1 as IT but were is suzy and the basement". So as IT the game begins in YOUR basement; the stairs
// lead to the Hall ("i went out of the basement and there was cody and i was on the street"), Suzy looks for you in the house, and
// the front door leads into the dream city, where you meet Cody. Suzy is in the city as well (there she only finds you, nothing starts again), and in the
// house the basement is open for you. The front door key is hidden in there only after the third clue.
let itStart = 0, itKeys = [], itKeyAt = null, itHome = false;
const itIs = () => !bonus && skinNow() === 'IT';
const itDreamGo = startDream; startDream = scene => {
    if (!itIs()) { itDreamGo(scene); return; } itDreamGo(scene); hushTalk(); itStart = 1; itKeys = spots.filter(S => S.hasKey); itKeys.forEach(S => { S.hasKey = false; }); appearIn(scene, 'basement', 5.5, 5.5, 1800); partner.here = false; partner.sprite.setVisible(false); if (doll) doll.g.setVisible(false);
    talk([[null, '(It is dark. It is quiet. This is your room, down in the basement.)'], [player, 'Eight... nine... ten. I have counted for such a long time.'], [player, 'Nobody ever came to find me. But listen! Somebody is walking up there!'], [player, 'She is a detective with a flashlight. Her name is IT, and she is looking for me!']], () => { goal('🚪 Go up the stairs, out of your basement'); updateHud(); });
};
// Owner: "but what if you start at chapter 3 or2 as IT": chapter 2 (part 5) begins in your basement as well, and up in the Hall Cody
// comes in. In chapter 3 (part 12) Suzy is there after a few seconds
// Owner: "it was going good but it was a dream ITS MEANT TO BE DIFFERENT RIGHT": for IT nothing is a dream. No alarm clock, no office: parts 2-4
// do not exist, the doll sends you home to look for clues (MY_STORY in me.js), and the locked house is your own (itHomeDoor)
let itJump = false;
const itChapter = startChapter; startChapter = (scene, n) => {
    if (itIs() && n > 1 && n < 5) n = 5; itJump = true; try { itChapter(scene, n); } finally { itJump = false; } if (!itIs()) return; if (n >= 12 && n <= 14) monster.timer = 60 * 5; };
// From the office you walk home to your basement, not into the street (owner: "i went on chapter 2 from 1 as IT but i was on the street with cody")
const itLeaveDoor = leaveDoor; leaveDoor = scene => {
    itLeaveDoor(scene); if (!itIs() || phase !== 'morning' || player.room !== 'street') return; clearGhosts();
    hushTalk(); itStart = 3; phase = 'house'; goal(''); skipBtn.setVisible(false); appearIn(scene, 'basement', 5.5, 5.5, 1200); partner.here = false; partner.sprite.setVisible(false); redEyes.setVisible(true);
    talk([[null, '(You are at home, in your basement. Somebody is knocking upstairs.)'], [player, `That must be ${PARTNER_NAME}! The detective wants to visit me. I will go up and say hello.`]], () => { goal('🚪 Go up the stairs to the Hall'); updateHud(); });
};
const itGo = goToRoom; goToRoom = (scene, to) => { if (itStart === 3) { itStart = 0; Sounds.creak(0.3); enterHouse(scene); updateHud(); return; } itGo(scene, to); if (itStart === 1) { itStart = 2; monster.timer = 60 * 4; goal('🙈 Hide from IT! Then find the front door, in the Hall'); caption('Shhh! IT is somewhere in the house, with her flashlight.', 260); } };
// The clues that were taken away for this first part go back to their places
function itLeave() { itStart = 0; itKeys.forEach(S => { S.hasKey = true; }); itKeys = []; spots.forEach(S => { S.searched = false; }); partner.here = true; pow.run && powStop(); }
const itUse = storyUse; storyUse = S => { if (!itStart || S.kind !== 'exit') { itUse(S); return; } const scene = player.sprite.scene; itLeave(); itOutGo(scene); };
const itMorning = startMorning; startMorning = scene => { if (itStart) itLeave(); if (itIs() && !itJump) { itOut = false; enterHouse(scene); return; } itMorning(scene); };
const itHomeDoor = dreamHouseDoor; dreamHouseDoor = () => {
    if (!itIs() || !warned) { itHomeDoor(); return; } const scene = player.sprite.scene; Sounds.knock(3); houseEyes.setVisible(true); goal('');
    talk([[partner, 'Look! Red eyes in the window!'], [player, 'Those are only my pictures. They always do that.'], [player, 'And I know where the spare key is. Come in!']], () => { houseEyes.setVisible(false); itOut = false; enterHouse(scene); });
};
const itHud = updateHud; updateHud = () => { itHud(); if (itStart) hud.setText('🏚️ My house'); };
const itReset = resetStory; resetStory = scene => { itStart = 0; itKeys = []; itKeyAt = null; itHome = itOut = false; itReset(scene); };
// Owner: "i went out of the basement into the hall and exited but ... they started acting like the dream and suzy didnt appear again".
// So the front door leads into your own Street (no new beginning of the dream, no bomb), Cody meets you there, and Suzy comes out of the
// door right after you (itOut; also in chapter 3). Later she always comes back from the room next door, never from the other end of the city.
let itOut = false;
function itOutGo(scene) {
    itDreamGo(scene); hushTalk(); goal(''); Sounds.creak(0.3); appearIn(scene, 'street', 7.5, 2.5, 900);
    talk([[player, 'I am outside! I have not been out here for a hundred years.'], [partner, 'Aaah! A monster! Oh... you only want to play hide and seek?'], [player, 'Yes! IT is looking for me. Will you hide with me?'], [partner, `Okay! I am ${PARTNER_NAME}. IT is my partner, and she never gives up!`]], () => { itOut = true; goal('🏥 Run! Hide in the Hospital'); });
}
const itOutside0 = goOutside; goOutside = scene => { itOutside0(scene); if (itIs()) itOut = true; };
function itOutside(scene) {
    const M = monster; if (!itOn || !canPlay() || bomb || fright || winT || finale || dreamEndT || !(phase === 'dream' && itStart !== 1 || phase === 'city' || phase === 'house' && runDone && !itStart)) return;
    if (itOut && phase !== 'house' && !itStart) {
        if (phase === 'city' && !outsideReady) return; itOut = false; const R = ROOMS.street; Sounds.creak(0.3);
        Object.assign(M, { room: 'street', gx: R.x0 + 4.5, gy: R.y0 + 1.5, path: [], state: 'notice', timer: 110, shy: 0, lost: 0, name: 'It', voice: IT_VOICE.voice });
        if (player.room !== 'street') { M.state = 'chase'; return; } M.sprite.setVisible(true).setFrame(0); placeSprite(M); talk([[M, 'There you are! You can not hide from me out here!']]); return;
    }
    if (M.state !== 'away' || M.timer > 1) return;
    const near = Object.keys(ROOMS[player.room].links).filter(k => zoneRooms().includes(k) && !doorShut(k)), to = wPick(near); if (!to) return;
    Object.assign(M, arrivalSpot(player.room, to), { room: to, path: [], state: 'idle', shy: 0 }); monsterWalksTo(player.room); caption('Someone is playing hide and seek...', 140);
}
let itDreamT = false;
function itInDream(scene) {
    if (!itOn) return false; const M = monster; if (phase === 'morning' && M.room && M.state !== 'ask') sendMonsterAway(99999); if (phase !== 'dream') return false; if (itStart === 1 || dreamEndT) return true;
    if (M.state === 'away' && M.timer > 60 * 40) M.timer = 60 * 7; phase = 'city'; itDreamT = true; try { itPlainUpdate(scene); } finally { itDreamT = false; if (phase === 'city') phase = 'dream'; } return true;
}
const itCaught = caught; caught = scene => { if (!itDreamT) { itCaught(scene); return; } Sounds.coin(); floatText(scene, player.sprite.x, player.sprite.y - 120, '🔦 Found you!'); speak(IT_VOICE, 'Found you! That was fun. Now hide again, and I will count!'); caption('"Found you! That was fun. Now hide again, and I will count!"', 260); sendMonsterAway(60 * 10); };
const itShut = doorShut; doorShut = to => { if (itStart) return null; const w = itShut(to); return w && to === 'basement' && phase === 'house' && itIs() ? null : w; };
function itKey() {
    if (!itOn || !(phase === 'house' || itStart) || frontKey) return; if (keysFound < KEYS_NEEDED) { const S = spots.find(S => S.hasFrontKey); if (S) { S.hasFrontKey = false; itKeyAt = S; } } else if (itKeyAt) { itKeyAt.hasFrontKey = true; itKeyAt.searched = false; itKeyAt = null; }
    if (!itHome && player.room === 'basement' && canPlay()) { itHome = true; caption('Home, sweet home! This is my old room.', 240); }
}
