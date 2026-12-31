// ===========================
// 🐾 A THIRD POWER FOR EVERYBODY, and your own face in the pictures
// ===========================
// Owner: "some people have 3 powers so make everyone have 3 powers and the picture in the huented house shows suzy when i was
// playing as kate". Play as: ⚡ (powers.js), 🌟 (wonders.js) and the third (H): the monsters turn into a human (human.js), and
//  - TURN_ANIMAL: who is a human already turns into an animal (a new human character gets a row here);
//  - Pluto and Galaxy, and every hero of the animal stories and Animal Town: THIRD (a new HERO gets a row), on until ⏹ Stop.
// The story chapters with the team bar of four have three buttons already.
const TURN_ANIMAL = {
    [PLAYER_NAME]: ['fox', '🦊 Be a fox'], [PARTNER_NAME]: ['turtle', '🐢 Be a turtle'], 'The Boss': ['elephant', '🐘 Be an elephant'], [TEACHER_NAME]: ['owl', '🦉 Be an owl'], [CLERK_NAME]: ['penguin', '🐧 Be a penguin'], [FRIEND_NAME]: ['chameleon', '🦎 Be a chameleon'], [BDAY_NAME]: ['parrot', '🦜 Be a parrot'], [FACELESS_NAME]: ['bunny', '🐰 Be a rabbit'],
    [SIS_NAME]: ['bat', '🦇 Be a bat'], Granny: ['hedgehog', '🦔 Be a hedgehog'], [CAPTAIN_NAME]: ['octopus', '🐙 Be an octopus'], [KID_BELOW]: ['frog', '🐸 Be a frog'], [DAWN_NAME]: ['swan', '🦢 Be a swan'], [NORA_NAME]: ['cat', '🐈 Be a cat'], [TILDA_NAME]: ['snail', '🐌 Be a snail']
};
for (const n in TURN_ANIMAL) HUMAN[n] = [s => animalSkin(s, TURN_ANIMAL[n][0]), `🧑 Be ${n} again`, 1.8];
const thirdLabel = humanLabel; humanLabel = n => TURN_ANIMAL[n] && !won.man ? TURN_ANIMAL[n][1] : thirdLabel(n);
const thirdWhat = n => TURN_ANIMAL[n] ? `You turn into an animal, and back: ${TURN_ANIMAL[n][1]}` : n === DOG_NAME ? 'Zoomies! You run round and round, super fast.' : n === CAT_NAME ? 'A ball of yarn rolls in front of you.' : n === KID_NAME ? 'You turn into a hedgehog, and back.' : 'You turn into a human, and back.';

// Suzy wears no skin, so her picture is changed here
const thirdMask = wonMask; wonMask = () => {
    const s = player.sprite; if (skinNow() !== PLAYER_NAME || (bonus && (bonus.tale || bonus.n === 44))) { if (player.turned && player.turned === s.texture.key && !(bonus && bonus.tale)) s.setTexture('playerTex', 0).setScale(1.5); player.turned = null; thirdMask(); return; }
    const k = animalSkin(s.scene, TURN_ANIMAL[PLAYER_NAME][0]), at = s.texture.key; if (at !== k && at !== 'playerTex') { won.man = false; player.turned = null; return; } player.turned = won.man ? k : null;
    if (won.man && at !== k) s.setTexture(k, +s.frame.name || 0).setScale(1.8); else if (!won.man && at === k) s.setTexture('playerTex', +s.frame.name || 0).setScale(1.5);
};

// ---- THIRD: [button, words, draw(t)] ----
let triSeeds = [];
const triGrow = L => t => { const P = player, S = triSeeds, l = S[S.length - 1]; if (!l || l.room !== P.room || Math.hypot(l.gx - P.gx, l.gy - P.gy) > 0.6) S.push({ room: P.room, gx: P.gx, gy: P.gy, t, f: wPick(L) }); if (S.length > 40) S.shift(); S.forEach(f => { if (f.room !== P.room) return; const p = gridToWorld(f.gx, f.gy), R = ROOMS[P.room], k = Math.min(1, (t - f.t) / 40); emo(f.f, p.x + 10, p.y - 9 * k, 4 + 20 * k, { d: 99 + f.gx - R.x0 + f.gy - R.y0 }); }); };
const triRain = (L, up) => t => { const s = player.sprite; for (let i = 0; i < 16; i++) { const q = ((t + i * 41) % 170) / 170, k = up ? 1 - q : q; emo(L[i % L.length], s.x + Math.sin(i * 7.3) * 170 + Math.sin(t / 30 + i) * 12, s.y - 230 + k * 250, 18, { a: Math.min(1, q * 5, (1 - q) * 5), rot: up ? 0 : t + i * 40 }); } };
const THIRD = {
    cat: ['🧶 Yarn ball', 'A ball of yarn! It rolls wherever you go.', t => { const s = player.sprite, k = s.flipX ? -1 : 1, x = s.x + k * (50 + Math.sin(t / 26) * 14), y = s.y - 6 - Math.abs(Math.sin(t / 13)) * 12; wT.lineStyle(3, 0xe86a8a, 0.9).lineBetween(s.x + k * 14, s.y - 4, x, y + 6); emo('🧶', x, y, 28, { rot: t * 6 * k }); if (t % 300 === 0) Sounds.meow(); }],
    dog: ['💨 Zoomies', 'ZOOM! Nobody can stop a happy dog.', t => { powSet('fast', 1); if (t % 240 === 0) Sounds.woof(); for (let i = 1; i < 5; i++) starHist(i * 5, { a: 0.4 - i * 0.07 }); if (player.walkT) triSeeds.push({ x: player.sprite.x, y: player.sprite.y, t }); triSeeds = triSeeds.filter(d => t - d.t < 26); triSeeds.forEach(d => { if (d.x) wT.fillStyle(0xe8dcc8, 0.35 * (1 - (t - d.t) / 26)).fillCircle(d.x, d.y - 4, 4 + (t - d.t) / 3); }); }],
    hedgehog: ['🍎 Apples', 'You carry your lunch on your back.', t => { const s = player.sprite, k = s.flipX ? 1 : -1; [[4, 30], [16, 24], [-7, 33]].forEach(([x, y], i) => emo(['🍎', '🍏', '🍓'][i], s.x + k * x, s.y - y - Math.min(8, t / 5) - Math.abs(Math.sin(t / 12 + i)) * 2, 17, { d: s.depth + 0.1 })); }],
    owl: ['🪶 Feathers', 'Soft feathers fall from everywhere.', triRain(['🪶'])], bunny: ['🥚 Eggs', 'A rabbit has to hide eggs, of course!', triGrow(['🥚', '🐣', '🥚'])], fox: ['🍂 Autumn', 'It is autumn wherever you go.', triRain(['🍂', '🍁'])], eclipse: ['⭐ Star rain', 'The night is falling, one star after the other.', triRain(['⭐', '✨', '🌟'])],
    frog: ['🫧 Bubbles', 'Blub! Bubbles rise out of the floor.', triRain(['🫧'], true)], bat: ['🎃 Pumpkins', 'It is always Halloween for a bat.', triGrow(['🎃'])], turtle: ['🌸 Garden', 'You are so slow that flowers have time to grow.', triGrow(['🌸', '🌼', '🌷'])], wolf: ['❄️ Snow', 'Awoo! It starts to snow.', triRain(['❄️'])],
    penguin: ['⛄ Snowmen', 'A new friend at every step!', triGrow(['⛄'])], chameleon: ['🦋 Butterflies', 'They think that you are a flower.', t => starRing(['🦋'], 7, 22, 66, 30, 40)(t)], swan: ['🪷 Lilies', 'Water lilies open wherever you swim.', triGrow(['🪷'])]
};
let tri = null, triBtn = null;
const triStop = () => { tri = null; triSeeds = []; };
// Who has this button now, and where: [kind, x, y, width] or null
function triWho() {
    if (!canPlay() || player.hidden || (bonus && bonus.dog)) return null;
    if (bonus && bonus.tale) { const b = bonus.starB; if (!b || !b.b.visible || !b.kind || (bonus.team && bonus.team.kinds.length < 5 && bonus.team.pow.visible)) return null; return THIRD[b.kind()] ? [b.kind(), b.b.x, b.b.y - 66, b.w] : null; }
    const n = powerWho(); return n && wonderIsHuman(n) ? [n === DOG_NAME ? 'dog' : 'cat', 686, 436, 214] : null;
}
function triGo() { const W = triWho(); if (tri) { triStop(); Sounds.pop(); return; } if (!W) return; triSeeds = []; tri = { kind: W[0], t: 0, of: bonus }; Sounds.keyFound(); caption(THIRD[tri.kind][1], 170); }
const triPlain = starDraw; starDraw = free => {
    triPlain(free); const scene = player.sprite.scene; if (!triBtn) { triBtn = bigButton(scene, 686, 436, '', triGo, { depth: 1500, w: 200, h: 54, fontSize: '17px', color: 0x3a7a4a }); scene.input.keyboard.on('keydown', e => { if (e.code === 'KeyH' && !e.repeat && triBtn.visible) triGo(); }); }
    const W = triWho(); if (tri && (tri.of !== bonus || (W && W[0] !== tri.kind))) triStop(); triBtn.setVisible(!!W && !(bonus && card));
    if (W) { triBtn.setPosition(W[1], W[2]); const k = THIRD[W[0]][0], s = tri ? `⏹ Stop ${k.split(' ')[0]}` : k; if (triBtn.label.text !== s) triBtn.label.setText(s); triBtn.paint(tri ? 0xc83a3a : 0x3a7a4a); }
    if (tri && !player.hidden && !fright) { THIRD[tri.kind][2](tri.t); if (free) tri.t++; }
};
const triReset = resetStory; resetStory = scene => { triStop(); triReset(scene); };

// ---- The big pictures of YOU in the haunted house ----
// They were painted with Suzy's face. Now they show who you are: the head of your character, or a small one from head to foot.
function youImage(g, tex) {
    if (!g.youP) { g.youP = []; g.youN = 0; const clear = g.clear, vis = g.setVisible; g.clear = () => { g.youP.forEach(s => s.setVisible(false)); g.youN = 0; return clear.call(g); }; g.setVisible = v => { if (!v) g.youP.forEach(s => s.setVisible(false)); return vis.call(g, v); }; }
    const s = g.youP[g.youN++] || g.youP[g.youP.push(g.scene.add.image(0, 0, tex, 0).setScrollFactor(0)) - 1]; return s.setTexture(tex, 0).setCrop().setOrigin(0.5, 1).setAngle(0).clearTint().setAlpha(1).setDepth(g.depth + 0.01).setVisible(true);
}
const triClose = drawCloseUp; drawCloseUp = (k, redEyed) => {
    const Y = youFor(closeUp.scene, 'playerTex'); if (!Y) { triClose(k, redEyed); return; } const g = closeUp.clear(); g.fillStyle(0x020208, 0.82).fillRect(-400, -290, 800, 600);
    if (redEyed) g.fillStyle(0x7a6030, 1).fillRect(-150, -205, 300, 385).fillStyle(0x3a3440, 1).fillRect(-134, -189, 268, 353); else g.fillStyle(0x8a6a30, 1).fillEllipse(0, -12, 330, 420).fillStyle(0x5d7284, 1).fillEllipse(0, -12, 298, 388);
    const s = youImage(g, Y[0]), w = s.frame.realWidth, h = s.frame.realHeight; let top = 0; if (h === 48) while (top < 20 && ![12, 16, 20].some(x => g.scene.textures.getPixelAlpha(x, top, Y[0], 0) > 60)) top++;      // (a child is smaller)
    const C = w === 32 && h === 48 ? [6, top, 21, 24] : w === 32 && h === 32 ? [0, 0, 32, 32] : [w * 0.12, 0, w * 0.76, Math.min(h, w * 0.95)], z = Math.min(250 / C[2], (redEyed ? 320 : 270) / C[3]) * (1 + 0.12 * k), cy = redEyed ? -10 : -12;
    s.setOrigin(0, 0).setCrop(...C).setScale(z).setPosition(400 - (C[0] + C[2] / 2) * z, 290 + cy - (C[1] + C[3] / 2) * z); if (redEyed) s.setTint(0xffb8ac); else if (k > 0.2) { const q = Math.round(255 - 120 * k); s.setTint(Phaser.Display.Color.GetColor(q, q, 255)); s.setAngle(Math.sin(k * 9) * 3); } closeUp.setVisible(true);
};
// The hundred-year-old drawing in the secret room: you, and your partner
const triDrawing = drawTheDrawing; drawTheDrawing = t => {
    triDrawing(t); const g = closeUp, a = youFor(g.scene, 'playerTex'), b = youFor(g.scene, 'partnerTex'); [[a, 10], [b, 90]].forEach(([Y, x]) => { if (!Y) return; g.fillStyle(0xe6dcc0, 1).fillRect(x - 36, -12, 72, 146); const s = youImage(g, Y[0]); s.setScale(Math.min(124 / s.frame.realHeight, 74 / s.frame.realWidth)).setPosition(400 + x, 290 + 130).setTint(0xd8b888); });
};
