// ===========================
// PLAY AS: characters you can unlock
// ===========================
// Owner: "make it so that you can unlock characters to play as". 🎭 Play as on the title screen: finish
// a chapter and you get its character; then you walk through the whole game as them (only the look and
// the voice change, the story stays Suzy's; in mirrors you still see Suzy). Not in bonus 44, that one
// has its own masks. Store 'skin' = who you are, 'skinsSeen' = no "NEW" any more, 'bonusWon' / 'partMax'
// = how far you got (New Game keeps all of them).
// A new character: one row in PLAY_AS (and it needs a row in MASKS, see bonus29.js and Ray in bonus30.js).

// Who finished bonus 45 before this file existed has no 'bonusWon': played it, and the chapter is back at its beginning
const wonRay = () => { const won = !!store.get('times', {}).b45 && bonusAt(3) === BONUS_BIG[2].from; if (won) store.set('bonusWon', 45); return won; };      // written down: bonusAt changes again
const partWon = n => storyDone() || store.get('partMax', store.get('chapterMax', 1)) > n || store.get('chapterMax', 1) > n, bonusWon = n => store.get('bonusMax', 1) > n || store.get('bonusWon', 0) >= n || (n === 45 && wonRay());
const inStory = n => [() => partWon(n), `Play the story, chapter ${bigOf(n)}!`], inBonus = n => [() => bonusWon(n), `Finish bonus part ${n}: ${BONUS[n - 1]}`];
const PLAY_AS = [
    [PLAYER_NAME, () => true, ''], [PARTNER_NAME, () => true, ''], [DOLL_NAME, ...inStory(3)], ['The Boss', ...inStory(4)], ['Paper King', ...inStory(1)], ['IT', ...inStory(10)], ['Skitterbone', () => storyDone(), 'Finish the story!'],
    ['Rattlegrim', ...inBonus(18)], [TEACHER_NAME, ...inBonus(16)], [CLERK_NAME, ...inBonus(19)], ['THE END', ...inBonus(20)], [DOG_NAME, ...inBonus(22)], [FRIEND_NAME, ...inBonus(24)], ['The Lady', ...inBonus(28)], [BDAY_NAME, ...inBonus(29)], [NINE_NAME, ...inBonus(30)],
    [KID_NAME, ...inBonus(31)], [TAILOR_NAME, ...inBonus(32)], [FACELESS_NAME, ...inBonus(33)], [SIS_NAME, ...inBonus(34)], [THIEF_NAME, ...inBonus(35)], [ICEMAN_NAME, ...inBonus(36)], ['Granny', ...inBonus(36)], [PUPPET_NAME, ...inBonus(37)],
    [HOUR_NAME, ...inBonus(38)], [HOUSE_NAME, ...inBonus(39)], [CAPTAIN_NAME, ...inBonus(40)], [BEAST_NAME, ...inBonus(40)], [NURSE_NAME, ...inBonus(41)], [BEHIND_NAME, ...inBonus(42)], [FRONT_NAME, ...inBonus(42)], [KID_BELOW, ...inBonus(43)], [FEAR_NAME, ...inBonus(43)], [LODGER_NAME, ...inBonus(45)], [NIGHT_NAME, ...inBonus(46)], [DAWN_NAME, ...inBonus(46)], [RAIN_NAME, ...inBonus(48)], [NORA_NAME, ...inBonus(48)], [CAT_NAME, () => true, ''], [OWL_NAME, ...inBonus(49)], [FOX_NAME, ...inBonus(49)], [REEL_NAME, ...inBonus(50)], [TILDA_NAME, ...inBonus(50)]
];
const skinMask = n => ANIMAL_SKIN[n] ? [ANIMAL_SKIN[n], -1] : [MASKS.find(M => M.n === n), MASKS.findIndex(M => M.n === n)];
const skinsOpen = () => PLAY_AS.filter(([, ok]) => ok()).map(([n]) => n), skinNow = () => { if (friendSkin) return friendSkin; const n = store.get('skin', PLAYER_NAME), row = PLAY_AS.find(s => s[0] === n); return row && row[1]() ? n : PLAYER_NAME; };

let friendSkin = null;          // who you are in a game with friends (club.js): also somebody you have not unlocked

// The walking picture of somebody: [texture, size]. Every one has the 4 frames of a person.
function skinTex(scene, n) {
    if (n === PLAYER_NAME) return ['playerTex', 1.5]; if (ANIMAL_SKIN[n] && ANIMAL_SKIN[n].tex) return [ANIMAL_SKIN[n].tex(scene), 1.5]; if (ANIMAL_SKIN[n]) return [animalSkin(scene, ANIMAL_SKIN[n].kind), 1.8]; const [M, i] = skinMask(n), T = scene.textures;
    if (n === DOG_NAME) { if (!T.exists('skinDog')) { const t = T.createCanvas('skinDog', 128, 32), src = T.get('dogGolden'); [0, 2, 4, 1].forEach((f, k) => { const F = src.get(f); t.getContext().drawImage(src.getSourceImage(), F.cutX, F.cutY, 32, 32, k * 32, 0, 32, 32); t.add(k, 0, k * 32, 0, 32, 32); }); t.refresh(); } return ['skinDog', 1.8]; }
    if (M.f || M.art) return [maskFig(scene, M, i), n === BEHIND_NAME ? 0.46 : 98 / 300];      // costumes.js
    const k = maskPic(scene, M, i)[0]; if (['itTex', 'crawlTex', 'mummyTex'].includes(k)) { const t = T.get(k), F = t.get(0); if (!t.has(3)) t.add(3, 0, 0, 0, F.width, F.height); return [k, Math.min(100 / F.width, (k === 'itTex' ? 118 : 84) / F.height)]; }
    return [k, k === 'teacherTex' ? 1.3 : 1.5];
}

// Every frame (game.js): put it on when you would be Suzy, take it off when you chose somebody else
let skinKey = '', skinGot = null;
function wearSkin(scene) {
    const n = bonus && bonus.n === 44 ? PLAYER_NAME : skinNow(), key = n + veryScary, s = player.sprite; if (key !== skinKey) { skinKey = key; skinGot = skinTex(scene, n); }
    if (player.skinned && player.skinned !== skinGot[0]) bePlayer('playerTex', MY_VOICE);
    if (n !== PLAYER_NAME && s.texture.key === 'playerTex') { bePlayer(skinGot[0], null, skinGot[1]); player.skinned = skinGot[0]; player.voice = { v: skinMask(n)[0].v[0], rate: skinMask(n)[0].v[1] }; }
    if (n !== PLAYER_NAME && s.texture.key === 'littleTex') { const v = player.voice; bePlayer(skinGot[0], v, skinGot[1] * 0.75); player.skinned = skinGot[0]; }      // little Suzy (bonus 29)
    // you are Cody: then your partner is Suzy. You are Pluto: then there is no second Pluto
    const swap = n === PARTNER_NAME && player.skinned, P = partner.sprite; if (swap && P.texture.key === 'partnerTex') { P.setTexture('playerTex', 0); partner.voice = { ...MY_VOICE }; partner.swapped = true; } else if (!swap && partner.swapped) { P.setTexture('partnerTex', 0); partner.voice = { v: 'ryan', rate: 1.05 }; partner.swapped = false; }
    if (pluto) pluto.sprite.setAlpha(n === DOG_NAME && player.skinned ? 0 : 1);
}

// ---- 🎭 on the title screen ----
const skinsNew = () => { const seen = store.get('skinsSeen', [PLAYER_NAME, PARTNER_NAME]); return skinsOpen().filter(n => !seen.includes(n)); };
const skinLabel = () => { const k = skinsNew().length; return `🎭 Play as\n${skinNow()}${k ? `\n🎁 ${k} new!` : ''}`; };
function skinButton(scene) { const b = bigButton(scene, 668, 325, skinLabel(), () => openSkins(scene, () => { if (b.active) b.label.setText(skinLabel()); }), { depth: 5001, w: 200, h: 116, color: 0x8a5a1e }); b.label.setAlign('center'); return b; }

function openSkins(scene, closed = () => {}, pick = null) {
    const D = 5300, LIST = pick ? PLAY_AS.filter(([n]) => clubChars().includes(n)) : PLAY_AS, open = pick ? clubChars() : skinsOpen(), fresh = pick ? [] : skinsNew(), bits = [dimScreen(scene, D, 0.96)], put = (o, d = 2) => { o.setScrollFactor(0).setDepth(D + d); bits.push(o); return o; }, text = (x, y, s, size, col) => put(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 4 }).setOrigin(0.5), 3);
    const g = put(scene.add.graphics(), 1), X = i => 40 + (i % 11) * 72, Y = i => 104 + Math.floor(i / 11) * 104, note = text(270, 552, 'Tap somebody!', '15px', '#eae4d8').setWordWrapWidth(490); let at = 0;
    text(400, 28, `🎭 Who do you want to be?   ${open.length}/${LIST.length}`, '22px', '#ffd76a');
    const boxes = () => { g.clear(); LIST.forEach(([n], i) => { const on = open.includes(n), me = n === skinNow(); g.fillStyle(me ? 0x2a5a3a : on ? 0x2a2236 : 0x131017, 1).fillRoundedRect(X(i) - 34, Y(i) - 47, 68, 98, 10).lineStyle(me ? 4 : 2, me ? 0x8af0a8 : on ? 0x8a6ab0 : 0x2c2634, 1).strokeRoundedRect(X(i) - 34, Y(i) - 47, 68, 98, 10); }); }; boxes();
    // one picture a frame: painting them all at once takes long
    const paint = scene.time.addEvent({ delay: 16, loop: true, callback: () => { if (at >= LIST.length) { paint.remove(); return; } const i = at++, [n] = LIST[i], on = open.includes(n), [k] = skinTex(scene, n), o = put(scene.add.image(X(i), Y(i) - 8, k, 0)); o.setScale(Math.min(58 / o.width, 70 / o.height)); if (!on) { o.setTint(0x000000).setAlpha(0.75); text(X(i), Y(i) - 6, '🔒', '22px', '#fff'); } text(X(i), Y(i) + 40, on ? n : '???', n.length > 8 ? '9px' : '12px', on ? '#eae4d8' : '#6a6474'); if (fresh.includes(n)) text(X(i) + 18, Y(i) - 40, 'NEW', '12px', '#ffd76a'); } });
    const close = () => { paint.remove(); bits.forEach(b => b.destroy()); closed(); }; if (!pick) store.set('skinsSeen', open.concat(PLAYER_NAME));
    LIST.forEach(([n, , how], i) => { const z = put(scene.add.rectangle(X(i), Y(i), 70, 100, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 4); z.on('pointerdown', () => { if (!open.includes(n)) { Sounds.pop(); note.setText(`🔒 ${how}\n⚡ ${POWERS[n].what}\n🌟 ${WONDERS[n].what}`); return; } Sounds.coin(); if (pick) pick(n); else store.set('skin', n); boxes(); note.setText(`You are ${n} now!\n⚡ ${POWERS[n].what}\n🌟 ${WONDERS[n].what}`); }); });
    bits.push(bigButton(scene, 660, 552, pick ? '✔ Ready!' : '⬅ Back', close, { depth: D + 5, w: 220, h: 62, color: 0x6a6a78 }));
}

const skinGrid = openSkins;        // this page itself: fun.js puts its party in openSkins later; club.js needs the plain list

// After a bonus part: say who is new
const plainBonusEnd = bonusEnd;
bonusEnd = (scene, ...a) => { const old = skinsOpen(); plainBonusEnd(scene, ...a); const got = skinsOpen().filter(n => !old.includes(n)); if (got.length) { const t = scene.add.text(400, 582, `🎁 New to play as: ${got.join(', ')}!  (title screen 🎭)`, { fontSize: '15px', color: '#9ae8b0', fontStyle: 'bold', stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setScrollFactor(0).setDepth(4501); endBits.push(t); if (!runOver) scene.tweens.add({ targets: t, alpha: 0, delay: 6000, duration: 900 }); Sounds.cheer(); } };
