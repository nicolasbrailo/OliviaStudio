// ===========================
// 🐾 THE ANIMAL TEAM: heroes, swapping between them, and Galaxy + Pluto for two players
// ===========================
// Owner: "do all of them plus extra 3" (8 animal stories in pack.js, and): "2 players: one of you is Galaxy, and one is
// Pluto", "Animal house" (zoo.js), "More powers: Pluto digs, Zack rolls, Juno flies, and you can swap between them any time".
// HERO = the animals you can be in nights.js / pack.js. TEAM = the four of the swap bar and what 🐾 (or Q) does.
// teamBar(scene, { can(kind), swap(kind), power: { kind: f } }) puts the bar on the screen (keys 1-4, or your own `kinds`: 8 in town.js).
// Owner: "make it so that if you press the power it gos on until you press stop": T.run = the kind whose power is on;
// power[kind](t) runs every frame (t = 0 at the start) until ⏹ Stop, or until you change the animal.
// petTwo(o) = Pluto is player 2 (W A S D, E): tale.js and the last story of pack.js use it when 👫 is on.

const HERO = {
    cat: { icon: '🐈', name: CAT_NAME, tex: s => animalSkin(s, 'cat'), z: 1.8, man: s => galaxyTex(s), voice: () => GIRL.voice, be: '🧑 Be a girl', back: '🐈 Be a cat', sound: () => Sounds.meow() },
    dog: { icon: '🐶', name: DOG_NAME, tex: s => skinTex(s, DOG_NAME)[0], z: 1.7, man: s => { plutoManTex(s); return 'plutoMan'; }, voice: () => PLUTO_MAN.voice, back: '🐶 Be a dog', sound: () => Sounds.woof() },
    hedgehog: { icon: '🦔', name: KID_NAME, tex: s => animalSkin(s, 'hedgehog'), z: 1.6, man: s => humanTex(s, 'hedgehog'), voice: () => ({ v: 'lessac', rate: 1.2 }), be: '🧑 Be a boy', back: '🦔 Be a hedgehog', sound: () => Sounds.pop() },
    owl: { icon: '🦉', name: OWL_NAME, tex: s => animalSkin(s, 'owl'), z: 1.7, man: s => humanTex(s, 'owl'), voice: () => ({ v: 'cori', rate: 0.85 }), back: '🦉 Be an owl', sound: () => Sounds.hoot() },
    bunny: { icon: '🐰', name: BUNNY_NAME, tex: s => animalSkin(s, 'bunny'), z: 1.6, man: s => humanTex(s, 'bunny'), voice: () => ({ v: 'ryan', rate: 1.3 }), back: '🐰 Be a rabbit', sound: () => Sounds.pop() },
    fox: { icon: '🦊', name: FOX_NAME, tex: s => animalSkin(s, 'fox'), z: 1.8, man: s => humanTex(s, 'fox'), voice: () => ({ v: 'alan', rate: 1.02 }), back: '🦊 Be a fox', sound: () => Sounds.yip() },
    eclipse: { icon: '🐈‍⬛', name: ECLIPSE, tex: s => animalSkin(s, 'cat'), z: 1.8, tint: 0x4a3a72, man: s => galaxyTex(s), voice: () => ({ v: GIRL.voice.v, rate: GIRL.voice.rate * 0.8 }), be: '🧑 Be a girl', back: '🐈‍⬛ Be a cat', sound: () => Sounds.meow(0.7) }
};
const TEAM = { cat: '😽 Purr', dog: '🐾 Dig', hedgehog: '🌀 Roll', owl: '🪶 Fly' };

let teamNow = null, teamKeys = false;
function teamBar(scene, O) {
    const T = { kind: 'cat', run: null, t: 0, btns: [], kinds: O.kinds || ['cat', 'dog', 'hedgehog', 'owl'] }, K = O.kinds || ['cat', 'dog', 'hedgehog', 'owl'], SP = K.length > 4 ? 66 : 78, XP = K.length > 4 ? 662 : 446, D = 1500, g = scene.add.graphics().setScrollFactor(0).setDepth(D - 1); bonusBits.push(g);
    T.swap = kind => { if (kind === T.kind || !canPlay() || !O.can(kind)) return; T.set(kind); Sounds.pop(); plutoPuff(player.sprite); HERO[kind].sound(); caption(`${HERO[kind].icon} You are ${HERO[kind].name}!   ${TEAM[kind]}: key Q`, 150); };
    T.stop = () => { if (T.run === 'hedgehog') pow.on.fast = 0; if (T.run === 'frog') pow.on.ghost = pow.on.fast = 0; if (T.run === 'owl') pow.on.ghost = 0; T.run = null; };
    T.set = kind => { T.stop(); T.kind = kind; const H = HERO[kind]; bePlayer(H.tex(scene), H.voice(), H.z); O.swap(kind); };
    T.power = () => { if (T.run) { T.stop(); Sounds.pop(); return; } if (!canPlay() || player.hidden) return; T.run = T.kind; T.t = 0; O.power[T.kind](T.t++); };
    K.forEach((k, i) => { const b = bigButton(scene, 48 + i * SP, 552, HERO[k].icon, () => T.swap(k), { depth: D, w: SP - 10, h: 60, fontSize: '30px', color: 0x3a3450 }); T.btns.push(b); bonusBits.push(b); });
    T.pow = bigButton(scene, XP, 552, TEAM.cat, () => T.power(), { depth: D, w: 210, h: 60, fontSize: '20px', color: 0x6a3a9a }); bonusBits.push(T.pow);
    const starB = bonus.starB || starButton(scene, K.length > 4 ? XP : 690, 482, () => T.kind, () => T.pow.visible, K.length > 4 ? 210 : 190); T.draw = () => {
        const on = !talking.on && !fright && !runOver && !player.hidden && O.can(null), Y = useBtn.visible ? 478 : 552; [...T.btns, T.pow].forEach(b => b.setY(Y)); T.btns.forEach((b, i) => b.setVisible(on && O.can(K[i]))); T.pow.setVisible(on); g.clear(); if (T.run && T.run !== T.kind) T.stop(); starB.draw(); if (on && T.run && canPlay()) O.power[T.run](T.t++); if (!on) return;
        g.fillStyle(0x8af0a8, 1).fillRoundedRect(48 + K.indexOf(T.kind) * SP - SP / 2, Y - 35, SP, 70, 14); const s = T.run ? `⏹ Stop ${TEAM[T.kind].split(' ')[0]}` : TEAM[T.kind]; if (T.pow.label.text !== s) T.pow.label.setText(s); T.pow.paint(T.run ? 0xc83a3a : 0x6a3a9a); if (K.length > 4) starB.b.setY(Y - 68);
    };
    if (!teamKeys) { teamKeys = true; scene.input.keyboard.on('keydown', e => { if (e.repeat || !teamNow || !bonus || bonus.team !== teamNow || !teamNow.pow.visible) return; const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8'].indexOf(e.code); if (i >= 0 && teamNow.btns[i]) { if (teamNow.btns[i].visible) teamNow.swap(teamNow.kinds[i]); } else if (e.code === 'KeyQ') teamNow.power(); }); }
    bonus.team = teamNow = T; return T;
}
// The powers that are the same everywhere
const teamRoll = t => { powSet('fast', 1); if (!t) { Sounds.whistle(); caption('🌀 You roll very fast, until you press Stop!', 150); } }, teamFly = t => { powSet('ghost', 1); if (!t) { Sounds.hoot(); caption('🪶 You fly over everything, until you press Stop!', 150); } };

// ---- 👫 Galaxy and Pluto on one computer ----
const petTwoReady = () => !!(bonus && bonus.two && twoOn() && bonus.two.here && bonus.two.room === player.room && !player.hidden);
let petTold = null, petE = false;
const petTwoPlayer = updatePlayer;
updatePlayer = scene => { if (!petTwoReady()) { petTwoPlayer(scene); return; } const all = keys, off = { isDown: false }; keys = { ...all, W: off, A: off, S: off, D: off }; try { petTwoPlayer(scene); } finally { keys = all; } };
// Every frame, after updateBonus has drawn everybody. use() = what E does
function petTwo(use) {
    const o = bonus.two, scene = player.sprite.scene; if (!o) return; if (!twoOn()) { if (o.wasTwo) { o.wasTwo = false; o.follow = true; } return; }
    if (!petE) { petE = true; scene.input.keyboard.on('keydown', e => { if (e.code === 'KeyE' && !e.repeat && petTwoReady() && canPlay() && bonus.twoUse) bonus.twoUse(); }); } bonus.twoUse = use;
    o.wasTwo = true; o.follow = !petTwoReady(); if (!petTwoReady() || !canPlay()) return; if (petTold !== bonus) { petTold = bonus; caption(`👫 You: arrow keys     ${o.name}: W A S D + E`, 420); }
    const kx = keys.D.isDown ? 1 : keys.A.isDown ? -1 : 0, ky = keys.S.isDown ? 1 : keys.W.isDown ? -1 : 0, me = player, R = ROOMS[o.room]; if (!kx && !ky) return; o.path = []; let m = null; player = o; try { m = walkKeys(kx, ky, PLAYER_SPEED); } finally { player = me; }
    for (const L of Object.values(R.links)) if (Math.floor(o.gx) === R.x0 + L.x && Math.floor(o.gy) === R.y0 + L.y) { const b = arrivalSpot2(o.room, L); o.gx = b.gx; o.gy = b.gy; }
    if (m) { faceTowards(o.sprite, m.dx, m.dy); o.sprite.setFrame(1 + Math.floor(bonus.t / 8) % 2); } placeSprite(o);
    for (const q of bonus.items) if (q.room === o.room && q.t.visible && !q.who && Math.hypot(q.gx - o.gx, q.gy - o.gy) < 0.9) { q.t.setVisible(false); Sounds.keyFound(); q.got(); break; }
}
