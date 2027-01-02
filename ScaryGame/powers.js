// ===========================
// POWERS: everybody you play as can do something special
// ===========================
// Owner: "make every character have a power and all 3 ideas", "remeber everone has to have a power even
// suzy". The 3 ideas: they say your real name, a power for everybody, and they notice who you are.
// ⚡ button (or Q) in all story chapters and in the walking parts of the bonus chapters. In a bonus
// chapter the monsters have their own rules, so there a power about IT or clues makes everything stand
// still instead (`bonus: true` = works the same everywhere).
// Owner: "the powers have a stop button so that you decide when to stop the power": what a power switches on (powSet) stays
// on until ⏹ Stop (pow.run, powStop), or until it is over by itself (you wake IT up, you leave the room). The seconds in
// powSet only count for what is no power of the player.
// A new character (skins.js) gets a row in POWERS too: button, what it does, needs, seconds to
// wait, what the partner says when they see you, and go(scene).
// pow.on[key] = frames left of an effect; it only runs while you can play.

let pow = { on: {}, cool: 0, t: 0, met: {}, past: [], bits: [] }, powBtn = null, powG = null, powText = null;
const powOn = k => (pow.on[k] || 0) > 0, powSet = (k, seconds) => { pow.on[k] = seconds * 60; };
const powerWho = () => bonus && bonus.n === 44 ? null : player.skinned ? skinNow() : (player.sprite.texture.key === 'playerTex' || (player.turned && player.turned === player.sprite.texture.key && !(bonus && bonus.tale))) && skinNow() === PLAYER_NAME ? PLAYER_NAME : null;
const itAwake = () => !bonus && ['house', 'city'].includes(phase) && !['locked', 'ask', 'away'].includes(monster.state) && !!monster.room;
const itHere = () => monster.room === player.room;
const powerSpeed = () => (powOn('fast') ? 1.8 : 1) * (powOn('skate') ? 1.35 : 1);
const powerLight = () => pow.light || 0;                              // dark.js: 0 = normal, 1 = no darkness
const floating = () => { const R = ROOMS[player.room]; return powOn('ghost') || blocked(player.room, player.gx - R.x0, player.gy - R.y0); };
const buddy = () => partner.swapped ? PLAYER_NAME : PARTNER_NAME;

// What there is to find now (like hintTarget, but the partner need not be near)
function powClue() {
    if (bonus || seeking) return null;
    const key = phase === 'house' && runDone && !frontKey ? (keysFound < KEYS_NEEDED ? 'hasKey' : 'hasFrontKey') : finale === 2 ? 'hasExit' : phase === 'city' && outsideReady && !finale && !hasFuse ? 'hasFuse' : null, all = key ? spots.filter(S => S[key] && !S.searched) : [];
    return all.find(S => S.room === player.room) || all.sort((a, b) => roomRoute(player.room, a.room).length - roomRoute(player.room, b.room).length)[0] || null;
}
const freeTiles = room => { const R = ROOMS[room], mats = Object.values(R.links), out = []; for (let x = 0; x < R.w; x++) for (let y = 0; y < R.h; y++) if (!blocked(room, x, y) && !mats.some(m => m.x === x && m.y === y)) out.push({ gx: R.x0 + x + 0.5, gy: R.y0 + y + 0.5 }); return out; };
const farTile = () => freeTiles(monster.room).sort((a, b) => Math.hypot(b.gx - player.gx, b.gy - player.gy) - Math.hypot(a.gx - player.gx, a.gy - player.gy))[0];
const itSays = (icon, who = monster) => { if (who.room === player.room) floatText(who.sprite.scene, who.sprite.x, who.sprite.y - 130, icon); };
const holdIt = (seconds, tint = 0) => { powSet('hold', seconds); pow.tint = tint; };
const stopLooking = () => Object.assign(monster, { state: 'idle', timer: 60, path: [], shy: 60 * 15 });
const gone = seconds => { if (finale) holdIt(6); else sendMonsterAway(seconds * 60); };          // in the last chase IT has to stay

function powTravel(scene, room, at) {
    if (room !== player.room) { Object.assign(player, { room, path: [], goal: null, search: null }); currentRoomKey = room; partner.delay = 28; lookAtRoom(scene, room); scene.cameras.main.fadeIn(220); moveDoll(); }
    Object.assign(player, { gx: at.gx, gy: at.gy, path: [], goal: null, search: null });
}
// Choose a room: everything waits while you think
function powMenu(scene, title, rooms) {
    beginFright('power', () => {});
    const close = () => { pow.bits.forEach(b => b.destroy()); pow.bits = []; endFright(); }, D = 1600;
    pow.bits.push(dimScreen(scene, D, 0.7), scene.add.text(400, 110, title, { fontSize: '26px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setScrollFactor(0).setDepth(D + 1));
    rooms.slice(0, 8).forEach((k, i) => pow.bits.push(bigButton(scene, 270 + (i % 2) * 260, 185 + Math.floor(i / 2) * 72, ROOMS[k].name, () => { const from = Object.keys(ROOMS[k].links).includes(player.room) ? player.room : Object.keys(ROOMS[k].links)[0]; close(); powTravel(scene, k, arrivalSpot(from, k)); }, { depth: D + 2, w: 240 })));
    pow.bits.push(bigButton(scene, 400, 500, '✖ Stay here', () => { close(); pow.cool = 0; }, { depth: D + 2, w: 240, color: 0x6a6a78 }));
}
const nextRooms = () => { const z = zoneRooms(); return Object.keys(ROOMS[player.room].links).filter(k => z.includes(k) && !doorShut(k)); };
const liftRooms = () => zoneRooms().filter(k => k !== player.room && !ROOMS[k].extra && !doorShut(k));

// needs: 'it' = IT is awake, 'clue' = something is hidden, 'rooms' = there is another room
const POWERS = {
    [PLAYER_NAME]: { b: '🔎 Look sharp', what: 'You see exactly where the clue is.', needs: 'clue', wait: 40, go() { powSet('clue', 10); const S = powClue(); caption(S.room === player.room ? `🔎 There! The ${S.name}!` : `🔎 It is in the ${ROOMS[S.room].name}, in the ${S.name}!`, 300); } },
    [PARTNER_NAME]: { b: '📢 HEY!', what: 'You shout, and IT jumps back.', needs: 'it', wait: 25, hi: `${PARTNER_NAME}, you go first today. I am right behind you.`, go() { if (itHere()) Object.assign(monster, farTile(), { path: [] }); holdIt(3); itSays('😨'); caption('"HEY! LEAVE US ALONE!"', 140); } },
    [DOLL_NAME]: { b: '🎵 Sing', what: 'IT stops to listen to your song.', needs: 'it', wait: 30, hi: 'Kate? You look like the girl from my dream. Please hold my hand.', go() { holdIt(8); powSet('notes', 8); caption('♪ Night night... ♪', 200); } },
    'The Boss': { b: '👉 Search!', what: 'Your partner searches the whole room for you.', needs: 'clue', wait: 20, hi: 'Boss! You came with us? Then I will work extra hard.', go(scene) {
        if (!partner.here || partner.room !== player.room) { caption(`${buddy()} is not here yet.`); return false; }
        const all = spots.filter(S => S.room === player.room && S.kind === 'search' && !S.searched), S = powClue(); say(partner, 'Yes, boss! I am looking everywhere!');
        for (const o of all) { const p = gridToWorld(o.gx + o.w / 2, o.gy + o.d / 2); floatText(scene, p.x, p.y - o.h - 6, o === S ? '✨' : '💨'); if (o !== S) o.searched = true; }
        if (S.room === player.room) finishSearch(scene, S); else caption('Nothing in this room. Try another one!', 220); } },
    'Paper King': { b: '🧻 Wrap it', what: 'IT gets wrapped in toilet paper and is very slow.', needs: 'it', wait: 35, hi: 'Your Majesty! Please do not throw sand at me today.', go() { powSet('slow', 18); pow.tint = 0xf4f0e4; itSays('🧻'); } },
    IT: { b: '👋 Hi, friend', what: 'IT thinks you are its friend and does not chase you.', needs: 'it', wait: 40, hi: 'Aaah! Oh, it is you. Please do not smile at me like that.', see: 'You look just like me. Are you my brother?', go() { powSet('unseen', 20); stopLooking(); itSays('💛'); caption('IT waves at you. It thinks you are a friend!', 200); } },
    Skitterbone: { b: '🕷️ Run!', what: 'You run super fast.', bonus: true, wait: 25, hi: 'So many legs! Please do not walk on the ceiling again.', see: 'There you are, little brother! Back into the toy box with you!', go() { powSet('fast', 8); } },
    Rattlegrim: { b: '🔔 Rattle', what: 'IT is afraid and runs away from you.', needs: 'it', wait: 35, hi: 'Stay away from me, Rattlegrim! I do not trust you at all.', see: 'Oh no, not the big sister! Go away, please!', go() { powSet('flee', 12); itSays('😱'); caption('Rattle... rattle... Even IT is afraid of you.', 200); } },
    [TEACHER_NAME]: { b: '📏 SIT DOWN!', what: 'IT must sit still until you leave the room.', needs: 'it', wait: 30, hi: 'Miss Mia! I did my homework, I promise you!', go() { if (!itHere()) { caption('IT cannot hear you from here. Wait until it is in the room!', 200); return false; } powSet('sit', 25); itSays('🪑'); } },
    [CLERK_NAME]: { b: '🛎️ Lift', what: 'Your lift goes to any room.', needs: 'rooms', wait: 30, hi: 'The man from the hotel? I still cannot see you in the mirror.', go(scene) { powMenu(scene, '🛎️ Which floor, please?', liftRooms()); } },
    'THE END': { b: '🔚 The end', what: 'The chase is over. IT stops and forgets you.', needs: 'it', wait: 35, hi: 'Why are there big letters floating next to me?', go() { stopLooking(); powSet('unseen', 7); caption('And so the chase was over. THE END.', 200); } },
    [DOG_NAME]: { b: '🐾 Sniff', what: 'Paw prints show the way to the clue.', needs: 'clue', wait: 25, hi: 'Good dog, Pluto! Can you smell something in here?', go() { powSet('paws', 20); Sounds.woof(); caption('Sniff, sniff... Follow the paw prints!', 200); } },
    [FRIEND_NAME]: { b: '✨ Vanish', what: 'Nobody can see you.', needs: 'it', wait: 35, hi: 'Did somebody say something? Oh, Lily! You are so hard to see.', go() { powSet('unseen', 12); powSet('pale', 12); } },
    'The Lady': { b: '🖼️ Paint me', what: 'You paint a second you, and IT runs to the picture.', needs: 'it', wait: 35, hi: 'You climbed out of the painting! Your dress is still wet.', go(scene) {
        const s = player.sprite, d = pow.copy = scene.add.sprite(s.x, s.y, s.texture.key, 0).setOrigin(s.originX, s.originY).setScale(s.scaleX, s.scaleY).setDepth(s.depth - 1).setTint(0xd8c8a0); pow.copyAt = { room: player.room, gx: player.gx, gy: player.gy }; d.setVisible(true);
        powSet('unseen', 10); powSet('copy', 10); if (itHere()) { startLooking(); monster.timer = 1; monster.stops = [[Math.floor(player.gx - ROOMS[player.room].x0), Math.floor(player.gy - ROOMS[player.room].y0)]]; } caption('Now walk away. IT looks at the picture!', 200); } },
    [BDAY_NAME]: { b: '🎂 Candles', what: 'Your birthday candles light up everything.', bonus: true, wait: 30, hi: 'Happy birthday, Stella! Did you bring some cake for us?', go() { powSet('light', 20); } },
    [NINE_NAME]: { b: '👁️ Nine eyes', what: 'You see which room IT is in.', needs: 'it', wait: 35, hi: 'Nine eyes, and all of them are looking at me. Help!', see: 'Stop that. It is my job to stare at people!', go() { powSet('see', 30); } },
    [KID_NAME]: { b: '👻 Through a wall', what: 'You walk through the wall into the next room.', needs: 'rooms', wait: 15, hi: 'Zack! Please knock first when you come through a wall.', go(scene) { powMenu(scene, '👻 Through which wall?', nextRooms()); } },
    [TAILOR_NAME]: { b: '🧵 Shadow trap', what: 'You sew a shadow on the floor. IT gets stuck on it.', needs: 'it', wait: 30, hi: 'Aiden, please leave my shadow on my feet today.', go() { powSet('trap', 60); pow.trap = { room: player.room, gx: player.gx, gy: player.gy }; caption('The trap is ready. Let IT walk over it!', 200); } },
    [FACELESS_NAME]: { b: '🎭 Copy', what: 'You copy a different power every time.', wait: 25, hi: 'Aya, you look nice today. Is that your own face?', go(scene) { const can = Object.keys(POWERS).filter(n => n !== FACELESS_NAME && powReady(POWERS[n])), n = Phaser.Utils.Array.GetRandom(can); if (!n) return powNo('it'); if (POWERS[n].go(scene) === false) return false; floatText(scene, player.sprite.x, player.sprite.y - 100, `🎭 ${n}`); } },
    [SIS_NAME]: { b: '🌙 Float', what: 'You float right over the furniture.', bonus: true, wait: 25, hi: 'Luna, your feet are not on the floor. Did you know that?', go() { powSet('ghost', 15); } },
    [THIEF_NAME]: { b: '🗣️ Fake voice', what: 'Your voice calls IT into a far room.', needs: 'it', wait: 35, hi: 'Henry, stop talking with my voice. It is really creepy!', go() { const far = zoneRooms().filter(k => !doorShut(k)).sort((a, b) => roomRoute(player.room, b).length - roomRoute(player.room, a).length)[0]; pow.lure = far; monster.state = 'idle'; monster.path = []; powSet('lure', 15); powSet('unseen', 15); caption(`"I am in the ${ROOMS[far].name}!" IT believes you.`, 220); } },
    [ICEMAN_NAME]: { b: '🍦 Ice floor', what: 'You skate, and IT slips and slides.', bonus: true, wait: 30, hi: 'The ice cream man! No, thank you, I do not want any.', go() { powSet('skate', 12); powSet('slow', 12); pow.tint = 0x9ad8ff; } },
    Granny: { b: '🧶 Magic jumper', what: 'If IT catches you, nothing happens. It works one time.', needs: 'it', wait: 45, hi: 'Granny! That is a very nice jumper. Is it for me?', go() { pow.shield = true; caption('Your jumper keeps you safe, one time.', 200); } },
    [PUPPET_NAME]: { b: '🪡 Strings', what: 'Your strings search for you, super quick.', needs: 'clue', wait: 30, hi: 'Why does my arm go up? Silas, cut that out!', go() { powSet('quick', 30); caption('Tap the furniture. Your strings are very quick!', 200); } },
    [HOUR_NAME]: { b: '⏰ Stop time', what: 'Time stops for everybody but you.', bonus: true, wait: 30, hi: 'My watch stopped the moment you came in, Mortimer.', go() { powSet('stop', 5); } },
    [HOUSE_NAME]: { b: '🚪 Lock doors', what: 'You lock the doors and IT must wait outside.', needs: 'it', wait: 35, hi: 'You are a house. How did you get inside this house?', go() { if (itHere()) { const n = Object.keys(ROOMS[player.room].links).filter(k => zoneRooms().includes(k))[0]; if (!n) return powNo('rooms'); Object.assign(monster, arrivalSpot(player.room, n), { room: n, path: [], state: 'idle', timer: 60 }); } powSet('tied', 15); Sounds.creak(0.3); caption('Clack! All the doors are locked for IT.', 200); } },
    [CAPTAIN_NAME]: { b: '⚓ Anchor', what: 'IT is tied to your anchor and cannot go far.', needs: 'it', wait: 35, hi: 'Captain, there is no water in here. Where is your ship?', go() { powSet('anchor', 15); pow.anchor = { room: monster.room, gx: monster.gx, gy: monster.gy }; itSays('⚓'); } },
    [BEAST_NAME]: { b: '🦶 Giant step', what: 'One giant step, right over everything.', bonus: true, wait: 6, hi: 'Please be careful, Morgrath. You are as big as an island!', go(scene) { const d = pow.dir || { x: 1, y: 0 }, t = freeTiles(player.room).filter(p => { const a = p.gx - player.gx, b = p.gy - player.gy, f = a * d.x + b * d.y; return f > 1 && f < 5.5 && Math.abs(a * d.y - b * d.x) < 0.9; }).sort((a, b) => Math.hypot(b.gx - player.gx, b.gy - player.gy) - Math.hypot(a.gx - player.gx, a.gy - player.gy))[0]; if (!t) { caption('No room for a giant step that way. Turn round!'); return false; } powTravel(scene, player.room, t); Sounds.step(0.4); } },
    [NURSE_NAME]: { b: '💤 Hush', what: 'IT falls asleep. Do not go too near!', needs: 'it', wait: 35, hi: 'Nurse Hush, I am not sick. I feel really fine!', go() { powSet('sleep', 15); caption('Shhh... Do not go too near, or it wakes up.', 200); } },
    [BEHIND_NAME]: { b: '👣 Step back', what: 'You are back where you were 5 seconds ago.', bonus: true, wait: 12, hi: 'Afterstep, for once you are walking in front of me!', go(scene) { const p = pow.past[0]; if (!p) { caption('Walk a little first.'); return false; } powTravel(scene, p.room, p); pow.past = []; } },
    [FRONT_NAME]: { b: '🗿 Do not move', what: 'When you stand still, IT cannot see you.', needs: 'it', wait: 40, hi: 'Facewell, please look the other way. You scare me.', go() { powSet('still', 25); caption('Stand still, and IT cannot see you!', 200); } },
    [KID_BELOW]: { b: '🫙 Jar', what: 'You catch IT in a jar for a while.', needs: 'it', wait: 45, hi: 'Pim! It is so nice that you came up the stairs.', go() { if (!itHere()) { caption('IT must be in the same room for that!', 180); return false; } itSays('🫙'); gone(20); caption('Plop! IT is in your jar. The lid will not hold for long!', 220); } },
    [FEAR_NAME]: { b: '🤏 Shrink it', what: 'IT becomes tiny and slow.', needs: 'it', wait: 35, hi: 'I am not afraid of you, Grizzlewick. Well, maybe a little.', go() { powSet('slow', 15); powSet('small', 15); } },
    [LODGER_NAME]: { b: '🧱 Into the wall', what: 'You hide in the wall, everywhere, even when IT looks.', needs: 'it', wait: 30, hi: 'Ray, you do not have to live in the wall any more.', go() { player.path = []; player.goal = player.search = null; player.keysFree = false; player.sawHide = false; player.hidden = { room: player.room, kind: 'hide', name: 'wall', style: 'wall', gx: player.gx - 0.5, gy: player.gy - 0.5, w: 1, d: 1, h: 0 }; Sounds.creak(0.1); caption('Nobody looks behind the wallpaper...', 200); } },
    [NIGHT_NAME]: { b: '🌑 Midnight', what: 'It gets so dark that IT loses you, and walks slowly.', needs: 'it', wait: 35, hi: 'Nightgorge, please do not eat my flashlight. I need it.', go() { powSet('unseen', 11); powSet('slow', 11); pow.tint = 0x3a4a8a; stopLooking(); caption('Midnight! IT cannot see its own feet.', 200); } },
    [DAWN_NAME]: { b: '🌅 Sunrise', what: 'It gets bright, and IT must shut its eyes.', needs: 'it', wait: 35, hi: 'Good morning, Dawn! It is so nice and warm next to you.', go() { powSet('light', 14); holdIt(6, 0xffe08a); itSays('😎'); caption('Good morning! IT cannot look at you.', 200); } },
    [RAIN_NAME]: { b: '☂️ Rain cloud', what: 'It rains on IT. IT runs away from the water, and you run faster.', needs: 'it', wait: 35, hi: 'Weepwell, please leave your umbrella at the door. It drips.', go() { powSet('flee', 8); powSet('fast', 6); itSays('🌧️'); caption('It rains inside the house, but only on IT.', 200); } },
    [CAT_NAME]: { b: '😽 Purr', what: 'You purr, and IT sits still and smiles.', needs: 'it', wait: 30, hi: 'Galaxy, you walk in front today. But no mice, please!', go() { holdIt(10, 0xffb0d0); itSays('😽'); Sounds.purr(); caption('Purrrr... IT has never heard anything so nice.', 200); } },      // (she always sees in the dark: dark.js)
    [NORA_NAME]: { b: '👋 Wave', what: 'You wave, and IT has to wave back. Then IT is slow.', needs: 'it', wait: 35, hi: 'Hello, Nora! Your little brother is waving at you from the window.', go() { holdIt(6, 0xffe08a); powSet('slow', 16); itSays('👋'); caption('IT waves back. It cannot do two things at once.', 200); } },
    [OWL_NAME]: { b: '🪶 Fly', what: 'You fly over the furniture without a sound, and fast.', bonus: true, wait: 22, hi: 'Juno, please do not say my name tonight.', go() { powSet('ghost', 12); powSet('fast', 12); Sounds.hoot(); } },
    [REEL_NAME]: { b: '⏸ Hold it!', what: 'Everybody stands still, as if it was a photo.', bonus: true, wait: 30, hi: 'Mr Flickerjaw, please do not film me before breakfast.', go() { holdIt(6); caption('"Nobody moves! Lovely light!"', 160); } },
    [TILDA_NAME]: { b: '🧦 Fast shoes', what: 'Tilda knits you quick socks. You run much faster.', bonus: true, wait: 22, hi: 'Tilda! You can carry three bags. That is so useful.', go() { powSet('fast', 14); Sounds.coin(); caption('Click, clack, three needles. Finished!', 180); } },
    [FOX_NAME]: { b: '🦊 Clever nose', what: 'You smell the way to the clue.', needs: 'clue', wait: 25, hi: 'Good evening, Mr Russet. What a very nice coat!', go() { powSet('paws', 20); Sounds.yip(); caption('A clever fox finds everything. Follow the paws!', 200); } }
};
const powNo = why => { caption(why === 'clue' ? 'There is no clue to find now. Keep your power!' : why === 'rooms' ? 'There is no other room now. Keep your power!' : 'IT is not here now. Keep your power!', 170); return false; };
const powHas = P => P.needs === 'it' ? itAwake() : P.needs === 'clue' ? !!powClue() : P.needs === 'rooms' ? !bonus && (P === POWERS[KID_NAME] ? nextRooms() : liftRooms()).length > 0 : true;
const powReady = P => bonus ? !!P.bonus : powHas(P);

function powStop(wait = 3) { const r = pow.run; if (!r) return; for (const k in r.on) pow.on[k] = 0; if (r.shield) pow.shield = false; pow.run = null; pow.cool = wait * 60; }
// Runs go(), and remembers what it has switched on
function powStart(go) { const was = pow.on, had = pow.shield; pow.on = {}; const ok = go() !== false, mine = pow.on; pow.on = { ...was, ...mine }; if (ok && (Object.keys(mine).length || (pow.shield && !had))) { pow.run = { on: { ...mine }, shield: pow.shield && !had, at: phase + finale }; pow.cool = 0; } return ok; }
function usePower(scene) {
    if (pow.run && canPlay() && powerWho()) { powStop(); Sounds.pop(); return; }
    const n = powerWho(); if (!n || !canPlay() || player.hidden || pow.cool > 0) return;
    const P = POWERS[n];
    if (bonus && !P.bonus) { powStart(() => powSet('stop', 4)); caption('⚡ Everything stands still, until you press Stop!', 200); Sounds.keyFound(); return; }
    if (!powHas(P)) { powNo(P.needs); return; }
    pow.cool = P.wait * 60; Sounds.keyFound();                         // before go(): "Stay here" gives it back
    if (!powStart(() => P.go(scene))) pow.cool = 0;
}

// ---- What IT does while a power works ----
const powStand = () => { const M = monster; M.sprite.setVisible(itHere()).setFrame(0); placeSprite(M); M.eyes.clear(); if (itHere()) drawItEyes(M, false); };
const plainUpdateMonster = updateMonster;
updateMonster = scene => {
    if (!itAwake() || !canPlay()) { plainUpdateMonster(scene); return; }
    const M = monster, P = player;
    if (powOn('stop') || powOn('hold')) { powStand(); return; }
    if (powOn('sit')) { if (itHere()) { powStand(); return; } pow.on.sit = 0; }
    if (powOn('sleep')) { if (!itHere() || Math.hypot(M.gx - P.gx, M.gy - P.gy) > 1.3) { showSleeping(); return; } pow.on.sleep = 0; caption('Oh no, you woke it up!'); }
    if (powOn('tied')) { if (!itHere()) { powStand(); return; } pow.on.tied = 0; }
    if (powOn('flee')) {
        if (!itHere()) { powStand(); return; }
        if (!M.path.length || pow.t % 40 === 0) { const t = farTile(), R = ROOMS[M.room]; M.path = findPath(M, (x, y) => R.x0 + x + 0.5 === t.gx && R.y0 + y + 0.5 === t.gy) || []; }
        const m = stepPath(M, 0.05); M.walkT++; powStand(); if (m) { faceTowards(M.sprite, m.dx, m.dy); M.sprite.setFrame(1 + Math.floor(M.walkT / 8) % 2); } return;
    }
    if (powOn('slow') && pow.t % 5 > 1) return;
    if (powOn('lure') && M.state !== 'walk') { if (M.room === pow.lure) { powStand(); return; } monsterWalksTo(pow.lure); }
    const hide = !P.hidden && (powOn('unseen') || (powOn('still') && !P.walkT)), was = { room: M.room, gx: M.gx, gy: M.gy };
    if (hide) { P.hidden = { room: P.room }; P.sawHide = false; }
    plainUpdateMonster(scene);
    if (hide) P.hidden = null;
    if (powOn('anchor') && (M.room !== pow.anchor.room || Math.hypot(M.gx - pow.anchor.gx, M.gy - pow.anchor.gy) > 1.6)) { Object.assign(M, was, { path: [] }); if (M.state === 'walk') { M.state = 'idle'; M.timer = 60; } powStand(); }
    if (powOn('trap') && M.room === pow.trap.room && Math.hypot(M.gx - pow.trap.gx, M.gy - pow.trap.gy) < 1.4) { pow.on.trap = 0; holdIt(12, 0x6a5a9a); if (pow.run) pow.run.on.hold = 720; caption('IT is stuck on the shadow!', 200); }
};
const plainCaught = caught;
caught = scene => {
    if (!pow.shield || runOver) { plainCaught(scene); return; }
    pow.shield = false; Object.assign(monster, farTile(), { path: [] }); holdIt(5); Sounds.pop(); floatText(scene, player.sprite.x, player.sprite.y - 90, '🧶'); caption('Boing! The magic jumper saved you.', 200);
};
const plainUpdateMummies = updateMummies; updateMummies = scene => { if (!powOn('stop') || bomb) plainUpdateMummies(scene); };
const plainUpdateBonus = updateBonus; updateBonus = scene => { if (!bonus || !powOn('stop') || !canPlay()) plainUpdateBonus(scene); };
const plainUpdateSpots = updateSpots; updateSpots = scene => { if (powOn('quick') && player.search) player.search.t = Math.max(player.search.t, SEARCH_FRAMES - 12); plainUpdateSpots(scene); };
const powResetStory = resetStory; resetStory = scene => { powClean(); pow.met = {}; powResetStory(scene); };
function powClean() {
    pow.bits.forEach(b => b.destroy()); if (pow.copy) pow.copy.destroy();
    Object.assign(pow, { on: {}, run: null, cool: 0, past: [], bits: [], shield: false, copy: null, tint: 0, light: 0 }); player.sprite.setAlpha(1); monster.sprite.clearTint().setScale(1.5);
}

// ---- Every frame (game.js) ----
function updatePowers(scene) {
    if (!powBtn) {
        powBtn = bigButton(scene, 686, 556, '', () => usePower(scene), { depth: 1500, w: 214, h: 54, fontSize: '16px', color: 0x6a3a9a }); powBtn.label.setAlign('center'); powG = scene.add.graphics().setDepth(1311);
        powText = scene.add.text(400, 92, '', { fontSize: '19px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setScrollFactor(0).setDepth(1500);
        scene.input.keyboard.on('keydown', e => { if (e.code === 'KeyQ' && !e.repeat) usePower(scene); });
    }
    const n = powerWho(), P = player, free = canPlay(), M = monster, was = pow.who; pow.who = n; if (was && n && was !== n) powClean();
    powBtn.setVisible(!!n && free && !P.hidden && !(bonus && bonus.dog));      // (as Pluto in bonus 26 the WOOF button is there)
    if (n) { const s = pow.run ? `⏹ Stop ${POWERS[n].b.split(' ')[0]}` : pow.cool > 0 ? `⚡ ${Math.ceil(pow.cool / 60)}` : POWERS[n].b; if (powBtn.label.text !== s) powBtn.label.setText(s); powBtn.setAlpha(pow.cool > 0 ? 0.5 : 1); powBtn.paint(pow.run ? 0xc83a3a : 0x6a3a9a); }
    powG.clear();
    if (free) {
        pow.t++; if (pow.cool > 0) pow.cool--; for (const k in pow.on) if (pow.on[k] > 0) pow.on[k]--;
        if (pow.run) { const r = pow.run; let any = r.shield && pow.shield; for (const k in r.on) if (pow.on[k] > 0) { pow.on[k] = r.on[k]; any = true; } if (!any || r.at !== phase + finale) powStop(8); }
        if (pow.t % 10 === 0) { const l = pow.past[pow.past.length - 1]; if (l && zoneOf(l.room) !== zoneOf(P.room)) pow.past = []; pow.past.push({ room: P.room, gx: P.gx, gy: P.gy }); if (pow.past.length > 30) pow.past.shift(); if (l && l.room === P.room) { const dx = P.gx - l.gx, dy = P.gy - l.gy; if (Math.hypot(dx, dy) > 0.1) pow.dir = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) }; } }
        powNotice(scene, n);
    }
    pow.light = (pow.light || 0) + ((powOn('light') ? 0.85 : 0) - (pow.light || 0)) * 0.05;
    if (pow.pale !== powOn('pale')) { pow.pale = powOn('pale'); P.sprite.setAlpha(pow.pale ? 0.35 : 1); }
    const tint = pow.tint && (powOn('hold') || powOn('slow')); if (tint) M.sprite.setTint(pow.tint); else if (pow.tint) { pow.tint = 0; M.sprite.clearTint(); }
    if (pow.small !== powOn('small')) { pow.small = powOn('small'); M.sprite.setScale(pow.small ? 0.7 : 1.5); } if (pow.small) M.eyes.clear();
    if (pow.copy) { pow.copy.setVisible(pow.copyAt.room === P.room); if (!powOn('copy')) { pow.copy.destroy(); pow.copy = null; } }
    if (powOn('notes') && itHere() && pow.t % 30 === 0) floatText(scene, P.sprite.x + Math.sin(pow.t) * 30, P.sprite.y - 90, '♪');
    powText.setText(powOn('see') && !bonus ? `👁️ IT is ${!M.room ? 'far away' : itHere() ? 'HERE' : 'in the ' + ROOMS[M.room].name}` : pow.shield ? '🧶 Safe one time' : '');
    const circle = (gx, gy, r, col, a) => { const w = gridToWorld(gx, gy); powG.fillStyle(col, a).fillEllipse(w.x, w.y, r * 2, r); };
    if (powOn('trap') && pow.trap.room === P.room) circle(pow.trap.gx, pow.trap.gy, 52, 0x5a3a9a, 0.75);
    if (powOn('anchor') && pow.anchor.room === P.room && itHere()) { const a = gridToWorld(pow.anchor.gx, pow.anchor.gy); powG.lineStyle(4, 0x9aa4b8, 1).lineBetween(a.x, a.y, M.sprite.x, M.sprite.y - 12); circle(pow.anchor.gx, pow.anchor.gy, 12, 0x6a7488, 1); }
    if (powOn('clue') || powOn('paws')) {
        const S = powClue(), R = ROOMS[P.room]; if (!S) return; const here = S.room === P.room, next = here ? null : roomRoute(P.room, S.room)[0], L = next && R.links[next];
        if (powOn('clue')) { const w = here ? gridToWorld(S.gx + S.w / 2, S.gy + S.d / 2) : L ? gridToWorld(R.x0 + L.x + 0.5, R.y0 + L.y + 0.5) : null, r = 26 + Math.sin(pow.t / 14) * 5; if (w) powG.lineStyle(5, 0xffe27a, 0.95).strokeCircle(w.x, w.y - (here ? S.h / 2 : 8), r).lineBetween(w.x + r * 0.7, w.y - (here ? S.h / 2 : 8) + r * 0.7, w.x + r * 1.4, w.y - (here ? S.h / 2 : 8) + r * 1.4); }
        else if (here || L) { if (pow.t % 15 === 0 || !pow.trail) pow.trail = findPath(P, here ? (x, y) => spotDistance(S, { gx: R.x0 + x + 0.5, gy: R.y0 + y + 0.5 }) < 0.6 : (x, y) => x === L.x && y === L.y) || []; pow.trail.forEach((p, i) => { const w = gridToWorld(p.x, p.y), a = 0.55 + 0.4 * Math.sin(pow.t / 12 - i); powG.fillStyle(0xffd76a, a).fillEllipse(w.x, w.y, 13, 9); for (const k of [-7, 0, 7]) powG.fillCircle(w.x + k, w.y - 8 + Math.abs(k) / 3, 2.6); }); }
    }
}

// ---- They notice who you are (once in every chapter) ----
const SPOKEN = { 'The Boss': 'Boss', 'The Lady': 'Lady', 'THE END': 'The End' };
const spokenName = () => SPOKEN[skinNow()] || skinNow();
function powNotice(scene, n) {
    if (bonus || !n || n === PLAYER_NAME || speechBusy || talkQueue.length || !player.skinned) { pow.quiet = 0; return; }
    if (++pow.quiet < 70) return;
    const met = pow.met, line = (k, who, text) => { met[k] = true; pow.quiet = 0; pow.raw = true; say(who, text, 5000); pow.raw = false; };
    if (!met.boss && phase === 'morning' && player.room === boss.room) line('boss', boss, n === 'The Boss' ? 'Wait a moment. I am the boss here. So who are you?' : `Is that really you, ${spokenName()}? Then you are my detective today.`);
    else if (!met.partner && partner.here && partner.room === player.room && partner.sprite.visible) line('partner', partner, POWERS[n].hi);
    else if (!met.doll && song.hushed && ROOMS[player.room].song) { met.doll = true; pow.quiet = 0; const t = n === DOLL_NAME ? 'You look just like the girl that I was once. Then I am singing for you.' : `You are not ${PLAYER_NAME}. You are ${spokenName()}, and I know you.`; once(() => { speak(DOLL_VOICE, t); caption(`"${t}"`, 260); }); }
}
const plainNotices = monsterNotices;
monsterNotices = () => { plainNotices(); const n = powerWho(); if (bonus || !n || n === PLAYER_NAME || pow.met.it) return; pow.met.it = true; const t = POWERS[n].see || `I can see you, ${spokenName()}! Come and play with me!`; once(() => { speak(IT_VOICE, t); caption(`"${t}"`, 200); }); };

// ---- They say your real name ----
// As the partner you swap: then the partner's words about you and about Suzy change places.
// Owner: "cody called kate and henry suzy": a chapter's first talk begins before the first frame, when you
// still wear Suzy's picture. So wearSkin() comes first here. Also for captions, goals, answers and pictures.
function realNames(text) {
    if (typeof text !== 'string' || !player || !player.sprite || !partner || !new RegExp(`\\b(${PLAYER_NAME}|${PARTNER_NAME})\\b`, 'i').test(text)) return text;
    wearSkin(player.sprite.scene); if (!player.skinned) return text;
    const n = spokenName(), put = (t, big) => { const me = big(PLAYER_NAME), pal = big(PARTNER_NAME), now = big(n); return n === PARTNER_NAME ? t.replace(new RegExp(`\\b(${me}|${pal})\\b`, 'g'), m => m === me ? pal : me) : t.replace(new RegExp(`\\b${me}\\b`, 'g'), () => now); };
    return put(put(text, x => x), x => x.toUpperCase());
}
const nameIt = t => pow.raw ? t : realNames(t);
const plainNextLine = nextLine;
nextLine = () => { if (talking.lines.length) wearSkin(player.sprite.scene); talking.lines = talking.lines.map(l => { if (l.named) return l; const m = [l[0], realNames(l[1]), ...l.slice(2)]; m.named = true; return m; }); if (talking.lines.length) once(plainNextLine); else plainNextLine(); };      // (no line left: that starts what comes next, with its own names)
// (as the partner a text must be changed only once, or the names swap back: that is what pow.raw is for)
const once = (f, ...a) => { const was = pow.raw; pow.raw = true; try { return f(...a); } finally { pow.raw = was; } };
const plainSay = say, plainSpeak = speak, plainCaption = caption, plainGoalText = goal;
say = (person, text, ms) => once(plainSay, person, nameIt(text), ms);
speak = (person, text) => once(plainSpeak, person, nameIt(text));
caption = (text, frames) => plainCaption(nameIt(text), frames);
goal = text => plainGoalText(nameIt(text));
const plainMany = chooseMany, plainChoose = choose, plainKit = picKit, plainEndScreen = bonusEnd;
chooseMany = (question, options) => plainMany(nameIt(question), options.map(([l, f]) => [nameIt(l), f]));
choose = (question, yes, onYes, no, onNo) => plainChoose(nameIt(question), nameIt(yes), onYes, nameIt(no), onNo);
picKit = scene => { const K = plainKit(scene), text = K.text; K.text = (x, y, s, ...a) => { const o = text(x, y, nameIt(s), ...a), set = o.setText; o.setText = t => set.call(o, nameIt(t)); return o; }; return K; };
bonusEnd = (scene, title, words, ...a) => plainEndScreen(scene, nameIt(title), nameIt(words), ...a);
