// ===========================
// 🐈 GALAXY and the other pets, and the 📖 animal book
// ===========================
// Owner: "make a cat come along called galaxy who can also turn into human after also make her tortisshell"
// and the extra ideas: pets, be an animal (animals.js, skins.js), an animal book.
// 🐾 Pets on the title screen: ONE of PETS comes along in the story chapters, next to Pluto; from the first
// minute on it is Galaxy (store 'mate': 'cat' | 'owl' | 'bunny' | 'hedgehog' | 'fox' | 'none'). They follow you, IT does not
// see them, click = they are happy. Galaxy turns into a girl when SHE wants (like plutoWish in wonders.js), for
// half a minute, and talks. Play as her, and 🌟 does it. Nothing ever happens to any of them.
// 📖 BOOK: in 12 story rooms sits a small animal in the dark. Walk to it and it is in your book (store
// 'animalBook', New Game keeps it). After BOOK_WAIT your pet goes there and calls. All 12: your pet leaves stars.

const PETS = {
    cat: { name: CAT_NAME, icon: '🐈', call: 'Meow!', sound: () => Sounds.meow(), happy: () => Sounds.purr(), about: 'A tortoiseshell cat. She can turn into a girl when she wants!' },
    owl: { name: OWL_NAME, icon: '🦉', call: 'Hoo-hoo!', sound: () => Sounds.hoot(), happy: () => Sounds.hoot(), about: 'An owl. She flies without a sound, or walks as a lady.', up: 44 },
    bunny: { name: BUNNY_NAME, icon: '🐰', call: 'Thump!', sound: () => Sounds.knock(1), happy: () => Sounds.pop(), about: 'A bunny. Hop, hop, hop! Sometimes he hops as a boy.' },
    hedgehog: { name: KID_NAME, icon: '🦔', call: 'Snuffle!', sound: () => Sounds.breath(), happy: () => Sounds.pop(), about: 'A hedgehog. Sometimes he is a boy. He never blinks.' },
    fox: { name: FOX_NAME, icon: '🦊', call: 'Yip!', sound: () => Sounds.yip(), happy: () => Sounds.yip(), about: 'A very polite fox, or a very polite gentleman.' }
};
const petNow = () => { const k = store.get('mate', 'cat'); return PETS[k] ? k : null; };
let mate = null, girlWish = { on: false, t: 60 * 30, said: 0 };
const GALAXY_TALK = ['Hello, Suzy. I only turned into a girl because I wanted to.', 'I pushed the glass off the table. It was looking at me.', 'I can see in the dark. You really do not want to know what I see.', 'Pluto is a good boy. Please never tell him that I said that.', 'My fur is a map of the stars, and that is why I am called Galaxy.', 'You may scratch my ear now. That is enough, thank you.', 'I have nine lives, and I have only used two of them so far.', 'Having hands is wonderful. I can open the fridge by myself.'];
const GIRL = { name: CAT_NAME, voice: { v: 'ljspeech', rate: 1 } };
// Owner: "make everyone turn into a human when they want": [picture (human.js), who speaks, what they say]
const PET_MAN = {
    cat: [s => galaxyTex(s), GIRL, GALAXY_TALK],
    owl: [s => humanTex(s, 'owl'), { name: OWL_NAME, voice: { v: 'cori', rate: 0.85 } }, ['Good evening, Suzy. I only use these legs on special days.', 'I can turn my head all the way round. People do not like that.', 'You have been awake for a long time. I approve of that.', 'I have read every book in the library, always at night.']],
    bunny: [s => humanTex(s, 'bunny'), { name: BUNNY_NAME, voice: { v: 'ryan', rate: 1.3 } }, ['Look, I have got thumbs! I can carry two carrots at once!', 'I still hop when nobody is looking. It is much faster.', 'These ears do not fit under any hat. I have tried them all.', 'Can we have dinner now? It is nearly dinner time somewhere.']],
    hedgehog: [s => humanTex(s, 'hedgehog'), { name: KID_NAME, voice: { v: 'lessac', rate: 1.2 } }, ['Hello, Suzy. I am a boy at school, and a hedgehog at night.', 'Please do not hug me too fast. My hair is very pointy.', 'When I am scared I roll up. It looks strange with trousers on.', 'I can look at you for a whole hour without blinking once.']],
    fox: [s => humanTex(s, 'fox'), { name: FOX_NAME, voice: { v: 'alan', rate: 1.02 } }, ['Good evening. May I walk next to you for a little while?', 'Two legs are not very elegant, but the pockets are wonderful.', 'I have never stolen a chicken. I have only borrowed some.', 'If you see my tail, please pretend that you did not.']]
};
// 🤫 Owner: "when i wasnt playing as galaxy she turned human in front of cody" ... "noone must know": only YOU may know that your pet and Pluto can be
// human. So they do it when your partner is not in the room, or for a few seconds behind his back; when he turns round or walks: an animal again.
// w = girlWish, or wish of Pluto (wonders.js). w.back = it happens behind your partner's back; w.reply = the next thing it says
const petHush = () => `Shhh! ${PARTNER_NAME} is not looking. Nobody else must know that I can do this.`;
let petTrust = {}, petAfter = null;
const partnerIn = () => partner.here && partner.room === player.room;
const looksAway = D => { const dx = D.sprite.x - partner.sprite.x; return Math.abs(dx) > 8 && partner.sprite.flipX === dx > 0; };      // (flipX = he looks to the left)
const petSafe = D => !player.hidden && monster.room !== player.room && boss.room !== player.room && (!partnerIn() || (!twoOn() && !partner.path.length && looksAway(D)));
// Right in front of him or behind him: a few steps to the side first
function petAside(D) { const R = ROOMS[D.room], T = freeTiles(D.room).filter(t => Math.hypot(t.gx - player.gx, t.gy - player.gy) < 2.5 && Math.hypot(t.gx - player.gx, t.gy - player.gy) > 0.7 && Math.abs(gridToWorld(t.gx, t.gy).x - partner.sprite.x) > 40), t = wPick(T); if (t) D.path = findPath(D, (x, y) => x === Math.floor(t.gx - R.x0) && y === Math.floor(t.gy - R.y0)) || []; }
// May it start now? If your partner stands still, he looks the other way for a moment
function petStart(w, D) {
    if (speechBusy || fright || player.path.length || D.path.length) return false; const near = partnerIn(); if (near && !petSafe(D)) { if (twoOn() || partner.path.length || partner.bubble) return false; if (Math.abs(D.sprite.x - partner.sprite.x) <= 8) { petAside(D); return false; } partner.sprite.setFlipX(D.sprite.x > partner.sprite.x); }
    if (!petSafe(D)) { return false; } Object.assign(w, { on: true, back: near, t: 60 * (near ? 10 : 35), said: 60 * (near ? 1 : 2) }); if (near && !petTrust[D.name]) { petTrust[D.name] = true; w.reply = petHush(); } return true;
}
// Every frame. over() makes it an animal again; sound = what your partner hears when he asks
function petSecret(w, D, over, sound) {
    if (w.on && !petSafe(D)) { over(); return; }
    if (w.on && w.back && canPlay() && w.t <= 1) { if (speechBusy) { w.t = 2; return; } over(); partner.sprite.setFlipX(D.sprite.x < partner.sprite.x); if (!partner.bubble) { say(partner, wPick(['Huh? Did somebody just say something?', 'That is funny. I thought that I heard a voice.', 'Who are you talking to over there?']), 3500); petAfter = { t: 60 * 4, sound }; } }
}
function petInnocent() { if (!petAfter || !canPlay() || --petAfter.t > 0) return; const f = petAfter.sound; petAfter = null; f(); }
function girlOver(puff = true) { if (girlWish.on && puff && mate.sprite.visible) { plutoPuff(mate.sprite); if (petNow()) PETS[petNow()].sound(); } Object.assign(girlWish, { on: false, t: 60 * Phaser.Math.Between(50, 130), said: 0, reply: null, back: false }); }

function updateMate(scene) {
    if (!mate) { mate = { name: 'Pet', room: null, gx: 0, gy: 0, path: [], t: 0, delay: 30, look: 0, happy: 0, sprite: scene.add.sprite(0, 0, animalTex(scene, 'cat'), 0).setOrigin(0.5, 0.92).setScale(1.5).setVisible(false).setInteractive({ useHandCursor: true }) };
        mate.sprite.on('pointerdown', (p, x, y, e) => { const k = petNow(); if (!canPlay() || !k) return; e.stopPropagation(); mate.happy = 100; mate.path = []; PETS[k].happy(); floatText(scene, mate.sprite.x, mate.sprite.y - 44, girlWish.on ? 'Thank you!' : '💛'); }); }
    const D = mate, P = player, s = D.sprite, k = petNow(), who = powerWho();
    if (!k || (bonus && !bonus.den) || who === PETS[k].name) { s.setVisible(false); D.room = null; girlOver(false); return; }
    if (D.room !== P.room) { s.setVisible(false); if (--D.delay <= 0) { const T = freeTiles(P.room).filter(t => Math.hypot(t.gx - P.gx, t.gy - P.gy) < 2.2).sort((a, b) => Math.hypot(a.gx - P.gx, a.gy - P.gy) - Math.hypot(b.gx - P.gx, b.gy - P.gy)), t = T.find(q => Math.hypot(q.gx - P.gx, q.gy - P.gy) > 0.7 && !(pluto.room === P.room && Math.hypot(q.gx - pluto.gx, q.gy - pluto.gy) < 0.7)) || T[0] || P; Object.assign(D, { room: P.room, gx: t.gx, gy: t.gy, path: [], delay: 60, look: 0 }); } return; }
    D.delay = 60; D.t++; const busy = talking.on || !!fright, R = ROOMS[D.room], B = bookHere(), dist = o => Math.hypot(o.gx - D.gx, o.gy - D.gy), found = B && !busy && !P.hidden && ++D.look > BOOK_WAIT ? B : null;
    if (D.happy > 0) D.happy--;
    else if (!busy && D.t % 24 === 0) { if (found ? dist(found) > 1.3 : dist(P) > 2.9) { const G = found || P, r = found ? 1.1 : 2.1; D.path = findPath(D, (x, y) => { const d = Math.hypot(R.x0 + x + 0.5 - G.gx, R.y0 + y + 0.5 - G.gy); return d < r && d > 0.5; }) || []; } }
    if (!busy && !D.path.length && !P.path.length && (dist(P) < 0.6 || pluto.room === D.room && pluto.sprite.visible && dist(pluto) < 0.5)) D.path = findPath(D, (x, y) => [P, pluto].every(o => o.room !== D.room || Math.hypot(R.x0 + x + 0.5 - o.gx, R.y0 + y + 0.5 - o.gy) >= 1)) || [];
    const m = busy ? null : stepPath(D, 0.055), T = PETS[k]; if (m) faceTowards(s, m.dx, m.dy);
    if (found && !D.path.length && D.t % 200 === 0) { T.sound(); floatText(scene, s.x, s.y - 44, girlWish.on ? 'Look, over there!' : T.call, '#ffd76a'); if (D.told !== D.room) { D.told = D.room; caption(`${T.name} has seen something small in here.`, 200); } }
    D.name = T.name; petInnocent(); petSecret(girlWish, D, girlOver, () => { T.sound(); caption(`${T.icon} "${T.call}"`, 160); });
    if (canPlay()) { if (--girlWish.t <= 0) { if (girlWish.on) girlOver(); else if (petStart(girlWish, D)) plutoPuff(s); else girlWish.t = 20; } if (girlWish.on && --girlWish.said <= 0) { girlWish.said = 60 * (girlWish.back ? 99 : 15); const l = girlWish.reply || wPick(PET_MAN[k][2]); girlWish.reply = null; if (!speechBusy) speak(PET_MAN[k][1], l); caption(`${T.icon} "${l}"`, 300); } }
    const step = Math.floor(D.t / 7) % 4; if (girlWish.on) s.setTexture(PET_MAN[k][0](scene), m ? 1 + Math.floor(D.t / 8) % 2 : D.happy > 0 ? 3 : 0); else s.setTexture(animalTex(scene, k), T.up ? [2, 3, 2, 4][step] : m ? [2, 3, 2, 4][step] : D.happy > 0 ? (D.t % 20 < 10 ? 1 : 0) : D.t % 260 > 215 ? 6 : 5);
    s.setVisible(!P.hidden); if (dreamy()) s.setTint(0xb4c4ff).setAlpha(0.85); else s.clearTint().setAlpha(1); placeSprite(D); if (T.up && !girlWish.on) { s.y -= T.up + Math.sin(D.t / 18) * 6; s.depth += 1.5; }
    if (booked().length >= BOOK_ALL && m && D.t % 7 === 0) starTrail(scene, s);
}
// Owner: "why are the stars coming out of galaxys but": they lagged behind her and fell down. Now they start above her head and back, go UP, and move along with her
const starTrail = (scene, s) => { const dx = Phaser.Math.Between(-16, 16), o = { up: s.displayHeight * 0.8 + Phaser.Math.Between(0, 8) }, t = scene.add.text(s.x + dx, s.y - o.up, wPick(['✨', '⭐', '💫']), { fontSize: '13px', padding: { x: 3, y: 4 } }).setOrigin(0.5).setDepth(1306); scene.tweens.add({ targets: o, up: o.up + 26, duration: 1000, onUpdate: () => { if (!t.active) return; t.setPosition(s.x + dx, s.y - o.up).setVisible(s.visible); }, onComplete: () => t.destroy() }); scene.tweens.add({ targets: t, alpha: 0, duration: 1000 }); };

// ---- 📖 The animal book ----
const BOOK_WAIT = 60 * 14, BOOK = {
    flat: ['🐹', 'Hamster', 'He runs at night. Not in his wheel. Round your bed.'], street: ['🦔', 'Hedgehog', 'He knows every street, and he is never in a hurry.'], alley: ['🐀', 'Rat', 'She wears a ring. Nobody knows who she has married.'], square: ['🐿️', 'Squirrel', 'He has buried 400 nuts, and he has found 3 of them.'],
    hospital: ['🐢', 'Tortoise', 'He has been in the waiting room since 1962.'], ward: ['🐁', 'White mouse', 'She sings the lullaby too, but much too high for you.'], bedroom: ['🦋', 'Moth', 'She sat on the lamp for so long that she can glow a bit.'], hall: ['🦇', 'Bat', 'He hangs on the chandelier and thinks YOU are upside down.'],
    kitchen: ['🐌', 'Snail', 'It took him a hundred years to come in from the garden.'], library: ['🐛', 'Bookworm', 'He ate chapter 9. He says that it was too salty.'], nursery: ['🐸', 'Frog', 'He was a prince, but he likes this much better.'], basement: ['🦎', 'Lizard', 'Look at the wall. No, that one is just a crack.']
}, BOOK_ALL = Object.keys(BOOK).length, booked = () => store.get('animalBook', []);
let bookText = null;
// Always the same tile of a room: free, away from doors and from the golden moon, and you can walk there
function bookTile(room) {
    const R = ROOMS[room]; if (R.small) return R.small; const M = Object.values(R.links), moon = MOON_ROOMS.includes(room) ? moonTile(room) : { gx: -9, gy: -9 }, near = p => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => blocked(room, p.gx - R.x0 + a, p.gy - R.y0 + b)).length;
    const from = M[0] ? arrivalSpot2(room, M[0]) : freeTiles(room)[0], L = freeTiles(room).filter(p => Math.hypot(p.gx - moon.gx, p.gy - moon.gy) > 2 && M.every(m => Math.hypot(p.gx - R.x0 - 0.5 - m.x, p.gy - R.y0 - 0.5 - m.y) > 1.6) && findPath({ room, ...from }, (x, y) => R.x0 + x + 0.5 === p.gx && R.y0 + y + 0.5 === p.gy)).sort((a, b) => near(b) - near(a));
    return R.small = L[0] || freeTiles(room)[0];
}
const bookHere = () => { const r = player.room; if (bonus || !BOOK[r] || booked().includes(r)) return null; const p = bookTile(r); return { gx: p.gx, gy: p.gy, room: r }; };
function updateBook(scene) {
    if (!bookText) bookText = scene.add.text(0, 0, '', { fontSize: '20px', padding: { x: 4, y: 5 } }).setOrigin(0.5, 0.8).setVisible(false);
    const B = bookHere(); bookText.setVisible(!!B); if (!B) return; const [icon, name] = BOOK[B.room], w = gridToWorld(B.gx, B.gy), R = ROOMS[B.room], t = scene.game.loop.frame; if (bookText.text !== icon) bookText.setText(icon); bookText.setPosition(w.x, w.y - Math.abs(Math.sin(t / 26)) * 3).setDepth(100 + B.gx - R.x0 + B.gy - R.y0 - 0.1).setFlipX(t % 300 > 150);
    if (canPlay() && Math.hypot(player.gx - B.gx, player.gy - B.gy) < 0.85) { store.set('animalBook', [...booked(), B.room]); Sounds.keyFound(); floatText(scene, w.x, w.y - 40, `📖 ${booked().length}/${BOOK_ALL}`); caption(`${icon} ${name}: ${BOOK[B.room][2]}`, 380); if (booked().length === BOOK_ALL) { Sounds.cheer(); floatText(scene, w.x, w.y - 80, '⭐ ALL THE ANIMALS! ⭐'); } }
}
// Owner: "yes" to "Should Galaxy help Suzy see, too? Maybe with glowing green eyes?" (dark.js makes the light)
const petLight = () => !!mate && petNow() === 'cat' && mate.sprite.visible && mate.room === player.room;
let petEyes = null;
function drawPetEyes(scene) {
    if (!petEyes) petEyes = scene.add.graphics().setDepth(1310); petEyes.clear(); if (!petLight() || mate.sprite.frame.name === 6) return;
    const s = mate.sprite, z = Math.abs(s.scaleX), k = s.flipX ? -1 : 1, f = +s.frame.name, [X, y] = girlWish.on ? [[18, 22], 13.5] : f === 5 ? [[18.4, 22.6], 11.5] : [[22.4, 26.6], f === 1 ? 12.5 : 13.5], h = girlWish.on ? 48 : 32;
    for (const q of X) { const x = s.x + k * (q - 16) * z, yy = s.y + (y - h * 0.92) * z; if ([player, partner, pluto].some(o => o.sprite.visible && o.room === mate.room && o.sprite.depth > s.depth && Math.abs(o.sprite.x - x) < 17 && yy > o.sprite.y - 72 && yy < o.sprite.y)) continue;      // somebody stands in front of her
        petEyes.fillStyle(0x7dff5a, 0.2).fillCircle(x, yy, 8).fillStyle(0x9cff6a, 1).fillCircle(x, yy, 2.4); }
}
const petsPluto = updatePluto; updatePluto = scene => { petsPluto(scene); updateMate(scene); updateBook(scene); drawPetEyes(scene); };
const petsReset = resetStory; resetStory = scene => { petTrust = {}; petAfter = null; if (mate) { mate.room = null; mate.sprite.setVisible(false); girlOver(false); girlWish.t = 60 * 30; } petsReset(scene); };

// ---- 🐾 on the title screen ----
const petsLabel = () => `🐾 Pets\n${petNow() ? PETS[petNow()].name : 'Nobody'}`;
function petsButton(scene) { const b = bigButton(scene, 132, 186, petsLabel(), () => openPets(scene, () => { if (b.active) b.label.setText(petsLabel()); }), { depth: 5001, w: 200, h: 84, color: 0x3a7a4a }); b.label.setAlign('center'); return b; }
const petsTitle = openTitle; openTitle = scene => { petsTitle(scene); titleBits.push(petsButton(scene)); };
function openPets(scene, closed) {
    const D = 5300, bits = [dimScreen(scene, D, 0.97)], put = (o, d = 2) => { o.setScrollFactor(0).setDepth(D + d); bits.push(o); return o; }, text = (x, y, s, size, col = '#ffd76a') => put(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 4 }).setOrigin(0.5), 3), g = put(scene.add.graphics(), 1), L = [...Object.keys(PETS), 'none'], X = i => 70 + i * 132;
    text(400, 40, '🐾 Who comes along?', '30px'); const note = text(400, 368, '', '18px', '#eae4d8').setWordWrapWidth(700), pics = L.map((k, i) => { text(X(i), 282, PETS[k] ? PETS[k].name : 'Nobody', '20px', '#eae4d8'); return PETS[k] ? put(scene.add.sprite(X(i), 250, animalTex(scene, k), 5).setOrigin(0.5, 0.95).setScale(4)) : (text(X(i), 190, '🚫', '50px'), null); });
    const show = () => { const now = petNow() || 'none'; g.clear(); L.forEach((k, i) => g.fillStyle(k === now ? 0x2a5a3a : 0x2a2236, 1).fillRoundedRect(X(i) - 62, 96, 124, 214, 16).lineStyle(k === now ? 5 : 2, k === now ? 0x8af0a8 : 0x8a6ab0, 1).strokeRoundedRect(X(i) - 62, 96, 124, 214, 16)); note.setText(now === 'none' ? 'You go without a pet. (Pluto still comes!)' : `${PETS[now].icon} ${PETS[now].about}`); };
    L.forEach((k, i) => { const z = put(scene.add.rectangle(X(i), 203, 124, 214, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 4); z.on('pointerdown', () => { store.set('mate', k); girlOver(false); if (PETS[k]) PETS[k].happy(); else Sounds.pop(); show(); }); });
    let t = 0; const move = scene.time.addEvent({ delay: 160, loop: true, callback: () => { t++; const now = L.indexOf(petNow() || 'none'); pics.forEach((p, i) => { if (!p) return; const girl = i === now && t % 44 > 24; p.setTexture(girl ? PET_MAN[L[i]][0](scene) : animalTex(scene, L[i]), girl ? (t % 4 < 2 ? 3 : 0) : i === now ? [2, 3, 2, 4][t % 4] : t % 20 > 16 ? 6 : 5).setScale(girl ? 3 : 4); }); } });
    const close = () => { move.remove(); bits.forEach(b => b.destroy()); closed(); };
    bits.push(bigButton(scene, 170, 470, `📖 Animal book ${booked().length}/${BOOK_ALL}`, () => openBook(scene), { depth: D + 5, w: 270, h: 76, fontSize: '19px', color: 0x8a5a1e }), bigButton(scene, 430, 470, '🗣️ Voices', () => openVoices(scene), { depth: D + 5, w: 220, h: 76, color: 0x4a3a9a }), bigButton(scene, 660, 470, '⬅ Back', close, { depth: D + 5, w: 200, h: 76, color: 0x6a6a78 })); show();
}
function openBook(scene) {
    const D = 5400, have = booked(), bits = [dimScreen(scene, D, 0.98)], put = (o, d = 2) => { o.setScrollFactor(0).setDepth(D + d); bits.push(o); return o; }, text = (x, y, s, size, col = '#ffd76a') => put(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 4, padding: { x: 4, y: 5 } }).setOrigin(0.5), 3), g = put(scene.add.graphics(), 1), note = text(290, 548, 'Tap an animal!', '17px', '#eae4d8').setWordWrapWidth(520);
    text(400, 34, `📖 The animal book   ${have.length}/${BOOK_ALL}`, '26px');
    Object.entries(BOOK).forEach(([room, [icon, name, about]], i) => { const x = 106 + (i % 4) * 196, y = 138 + Math.floor(i / 4) * 142, on = have.includes(room); g.fillStyle(on ? 0xe8dcc0 : 0x1a1620, 1).fillRoundedRect(x - 88, y - 62, 176, 126, 12).lineStyle(3, on ? 0x8a5a1e : 0x3a3244, 1).strokeRoundedRect(x - 88, y - 62, 176, 126, 12); const o = text(x, y - 12, icon, '50px'); if (!on) o.setTint(0x000000).setAlpha(0.7); text(x, y + 44, on ? name : '???', '16px', on ? '#ffe9b0' : '#7a7484');
        put(scene.add.rectangle(x, y, 176, 126, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 4).on('pointerdown', () => { Sounds.pop(); note.setText(on ? `${icon} ${about}` : `🔒 It hides in the dark: ${ROOMS[room].name}.`); }); });
    bits.push(bigButton(scene, 672, 548, '⬅ Back', () => bits.forEach(b => b.destroy()), { depth: D + 5, w: 200, h: 62, color: 0x6a6a78 }));
}

// ---- 🌟 for the animals you play as (wonders.js) ----
Object.assign(WONDERS, {
    [CAT_NAME]: { b: '🧑 Be human', what: 'Galaxy turns into a girl, and back, whenever she wants.', s: 0, wait: 1, go() { won.man = !won.man; plutoPuff(player.sprite); Sounds.meow(); caption(won.man ? wPick(['Hands! Now nobody can close a door in front of me.', 'Two legs are fine. But four are more elegant.', 'I have kept the ears. They are perfect.']) : 'Meow. Much better.', 240); } },
    [OWL_NAME]: { b: '🔭 Owl eyes', what: 'You see where small animals are still hiding.', s: 12, wait: 10, light: 0.5, go() { Sounds.hoot(); const L = Object.keys(BOOK).filter(r => !booked().includes(r)); caption(!L.length ? 'You have found all the small animals!' : bookHere() ? 'There is one in this room!' : `Somebody small sits in: ${ROOMS[wPick(L)].name}`, 300); }, draw(t) { const B = bookHere(), a = fadeInOut(t, 12); if (B) { const p = gridToWorld(B.gx, B.gy); wT.lineStyle(4, 0xffb02a, a).strokeCircle(p.x, p.y - 8, 24 + Math.sin(t / 12) * 5); } for (const k of [-1, 1]) wT.fillStyle(0xffb02a, 0.8 * a).fillCircle(player.sprite.x + k * 20, player.sprite.y - 96, 15).fillStyle(0x0a080a, a).fillCircle(player.sprite.x + k * 20 + Math.sin(t / 30) * 5, player.sprite.y - 96, 7); } },
    [REEL_NAME]: { b: '🎞️ Old film', what: 'The whole room turns into an old brown film, with a countdown.', s: 14, wait: 8, go() { Sounds.tone(880, 0.3, 'sine', 0.12); caption('"And... ACTION!"', 160); }, draw(t) { const a = fadeInOut(t, 14), s = player.sprite, cam = s.scene.cameras.main.worldView, n = 5 - Math.floor(t / 60); wT.fillStyle(0x9a6a2a, 0.24 * a).fillRect(cam.x, cam.y, cam.width, cam.height).fillStyle(0x0a0806, 0.92 * a).fillRect(cam.x, cam.y, cam.width, 44).fillRect(cam.x, cam.y + cam.height - 44, cam.width, 44); for (let i = 0; i < 17; i++) for (const y of [14, cam.height - 28]) wT.fillStyle(0xd8c8a0, 0.8 * a).fillRect(cam.x + (i * 50 + t * 1.5) % 850 - 30, cam.y + y, 24, 14); wT.fillStyle(0x1a1008, 0.3 * a).fillRect(cam.x + (t * 3) % 800, cam.y, 1.5, cam.height); if (n > 0) emo(`${n}`, s.x, s.y - 120, 60, { a: 0.9, col: '#ffe9b0' }); } },
    [TILDA_NAME]: { b: '🧶 Wool!', what: 'Balls of wool roll through the room, and a scarf grows behind you.', s: 16, wait: 6, go() { won.wool = []; Sounds.pop(); caption('Oh dear, my basket fell over!', 180); }, draw(t) { const a = fadeInOut(t, 16), s = player.sprite, L = won.wool || (won.wool = []), Q = [0xd8485a, 0x4a8ad8, 0xf0c04a, 0x5ab86a]; if (t % 3 === 0) { L.push({ x: s.x, y: s.y - 34 }); if (L.length > 60) L.shift(); } for (let i = 1; i < L.length; i++) wG.lineStyle(8, Q[Math.floor(i / 5) % 4], a * 0.9).lineBetween(L[i - 1].x, L[i - 1].y + 30, L[i].x, L[i].y + 30); for (let i = 0; i < 6; i++) { const b = t / 60 + i * 1.05, x = s.x + Math.cos(b) * (70 + i * 14), y = s.y + Math.sin(b) * (34 + i * 7) - Math.abs(Math.sin(t / 14 + i)) * 12; wT.fillStyle(Q[i % 4], a).fillCircle(x, y, 10).lineStyle(1.6, 0xffffff, a * 0.5).strokeEllipse(x, y, 17, 8).strokeEllipse(x, y, 8, 17); } } },
    [FOX_NAME]: { b: '🔥 Fox fire', what: 'Little blue flames dance around you, and one runs ahead.', s: 18, wait: 8, light: 0.25, go() { Sounds.yip(); caption('Foxes know an old trick with fire. It is not hot at all.', 260); }, draw(t) { const a = fadeInOut(t, 18), s = player.sprite, F = (x, y, z) => { for (let i = 0; i < 4; i++) wT.fillStyle([0x1a4ad8, 0x3a8aff, 0x9ad8ff, 0xffffff][i], a * 0.75).fillEllipse(x + Math.sin(t / 5 + i + x) * 2, y - i * 4 * z, (17 - i * 4) * z, (28 - i * 6) * z); }; for (let i = 0; i < 6; i++) { const b = t / 38 + i * 1.047; F(s.x + Math.cos(b) * 78, s.y - 20 + Math.sin(b) * 36, 1); } const B = bookHere(), q = B ? gridToWorld(B.gx, B.gy) : null; if (q) { const k = (t % 150) / 150; F(s.x + (q.x - s.x) * k, s.y - 10 + (q.y - s.y) * k, 0.8); } } }
});
