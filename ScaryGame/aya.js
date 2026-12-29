// ===========================
// AYA VISITS YOU (😱 / 💀, after bonus 33)
// ===========================
// Owner, asked if Aya should come back as a friend or stay creepy: "a little bit
// creepy". So she is kind, but strange: once you have finished bonus 33 (store 'aya'),
// she sometimes stands in the dark, in any chapter. First you only see her crayon eyes
// and her crayon smile. She does everything that you do, one second late. Go to her and
// she says something nice... in a way. She never hurts you. One of the CREEPS (haunt.js).
// After bonus 34 Luna comes too (owner: "yes"), with the face that the player drew (store
// 'luna' = { eye, col, mouth }). Aya copies you; Luna SEEKS: she walks slowly up to you.

const AYA_LINES = ['Hello, Suzy. I practised your walk. Look!', 'I drew you while you were sleeping. You sleep very still.', 'Do you like my smile? I cannot take it off.', 'I counted your steps today. It is a very nice number.', 'I told the others to leave you alone. Most of them listened.', 'You are my best friend. I know where you live.', 'Do not turn round. It is fine. I am smiling at it.'];
const LUNA_LINES = ['Found you! I always find you.', 'You looked for me, but you did not look UP.', 'I can see in the dark. You have something behind you.', 'Ninety-nine... one hundred. You did not even hide.', 'I like the face that you drew. I wear it every night.', 'My sister copies you. I just follow you home.', 'Do not worry. We only hide the people that we like.'];
let aya = null;

function lunaTexture(scene) {
    if (scene.textures.exists('sisTex')) return 'sisTex';
    const t = scene.textures.createCanvas('sisTex', 128, 48), c = t.getContext(); c.drawImage(scene.textures.get('playerTex').getSourceImage(), 0, 0);
    for (let f = 0; f < 4; f++) { c.fillStyle = '#c4beb8'; c.fillRect(f * 32 + 12, 11, 9, 9); c.fillRect(f * 32 + 21, 12, 2, 6); t.add(f, 0, f * 32, 0, 32, 48); }
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(24,22,40,.42)'; c.fillRect(0, 0, 128, 48); t.refresh(); return 'sisTex';
}
// Luna's crayon face, small, on her sprite (glows a little, like the moon)
function lunaFace(g, s, F, a) {
    const L = s.flipX ? -1 : 1, X = u => s.x + (u - 16) * 1.5 * L, Y = v => s.y + (v - 45.6) * 1.5, col = F.col === 0x1a1418 || F.col === undefined ? 0x8f96c8 : F.col, y = Y(13.5);
    for (const u of [14.4, 19.6]) { const x = X(u); g.fillStyle(col, a * 0.16).fillCircle(x, y, 8); if (F.eye === 1) { g.lineStyle(1.6, col, a); for (const q of [0, 1.05, 2.1]) g.lineBetween(x - Math.cos(q) * 3.6, y - Math.sin(q) * 3.6, x + Math.cos(q) * 3.6, y + Math.sin(q) * 3.6); } else if (F.eye === 2) g.lineStyle(2, col, a).lineBetween(x - 3, y, x + 3, y + 1); else if (F.eye === 3) g.lineStyle(1.8, col, a).lineBetween(x - 3, y - 3, x + 3, y + 3).lineBetween(x + 3, y - 3, x - 3, y + 3); else g.fillStyle(col, a).fillCircle(x, y, 3.2).fillStyle(0x100c14, a).fillCircle(x, y, 1.2); }
    const w = F.mouth === 1 ? 3.8 : 2.4, m = Y(17.2); g.lineStyle(2, 0xf0586a, a).lineBetween(X(17 - w), m - 1.5, X(17 - w / 2), m).lineBetween(X(17 - w / 2), m, X(17 + w / 2), m).lineBetween(X(17 + w / 2), m, X(17 + w), m - 1.5); if (F.mouth === 2) g.fillStyle(0xe07a9a, a).fillEllipse(X(17), m + 2.5, 4, 5); if (F.mouth === 3) for (const u of [16, 18]) g.fillStyle(0xf4f0e4, a).fillTriangle(X(u) - 1.4, m, X(u) + 1.4, m, X(u), m + 4);
}

function ayaTexture(scene) {
    if (scene.textures.exists('ayaTex')) return 'ayaTex';
    const t = scene.textures.createCanvas('ayaTex', 128, 48), c = t.getContext(); c.drawImage(scene.textures.get('playerTex').getSourceImage(), 0, 0);
    for (let f = 0; f < 4; f++) { const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(f * 32 + x, y, w, h); }; R(12, 11, 9, 9, '#d9cfc2'); R(21, 12, 2, 6, '#d9cfc2'); R(14, 12, 1, 3, '#3a6ad8'); R(19, 12, 1, 3, '#3a6ad8'); R(13, 16, 1, 1, '#d84a5a'); R(14, 17, 6, 1, '#d84a5a'); R(20, 16, 1, 1, '#d84a5a'); t.add(f, 0, f * 32, 0, 32, 48); }
    t.refresh(); return 'ayaTex';
}
const ayaFree = () => store.get('aya', 0) && !(bonus && [33, 34].includes(bonus.n));
CREEPS.aya = scene => {
    const f = ayaFree() && (randomFreeTile(player.room, 3) || randomFreeTile(player.room, 2)); if (!f) { CREEPS.whisper(scene); return; }
    if (!aya) aya = { s: scene.add.sprite(0, 0, ayaTexture(scene), 0).setOrigin(0.5, 0.95).setScale(1.5), g: scene.add.graphics().setDepth(1312), lines: [] };
    Object.assign(aya, { on: true, t: 0, bye: 0, said: false, room: player.room, gx: f.gx, gy: f.gy, log: [] }); aya.s.setTexture(ayaTexture(scene), 0); haunt.stalkT = Math.max(haunt.stalkT, 60 * 24); haunt.creep = Math.max(haunt.creep, 60 * 20);
    const F = store.get('luna', 0), r = F && Phaser.Utils.Array.GetRandom([1, 2, 3, 4, 5, 6].map(() => randomFreeTile(player.room, 2.6)).filter(q => q && Math.hypot(q.gx - f.gx, q.gy - f.gy) > 1.2));
    if (F && !aya.luna) aya.luna = { s: scene.add.sprite(0, 0, lunaTexture(scene), 0).setOrigin(0.5, 0.95).setScale(1.5).setVisible(false), lines: [] };
    if (aya.luna) Object.assign(aya.luna, { on: !!r, face: F, said: false, room: player.room, path: [], walkT: 0, ...(r ? { gx: r.gx, gy: r.gy } : {}) });
    [523, 494, 440].forEach((n, i) => Sounds.tone(n, 0.5, 'triangle', 0.1, i * 0.35));          // she hums
};
function updateAya() {
    const A = aya; if (!A) return; A.g.clear();
    if (!A.on || player.room !== A.room || titleOpen || runOver || fright || talking.on) { A.on = false; A.s.setVisible(false); if (A.luna) A.luna.s.setVisible(false); return; }
    A.t++; const p = player.sprite, R = ROOMS[A.room]; A.log.push([player.gx, player.gy, p.frame.name, p.flipX]);
    if (A.log.length > 62) {                // one second late, she does what you did
        const a = A.log.shift(), b = A.log[0], x = A.gx + b[0] - a[0], y = A.gy + b[1] - a[1], ok = (u, v) => u > R.x0 + 0.4 && u < R.x0 + R.w - 0.4 && v > R.y0 + 0.4 && v < R.y0 + R.h - 0.4 && !blocked(A.room, Math.floor(u - R.x0), Math.floor(v - R.y0)) && Math.hypot(u - player.gx, v - player.gy) > 0.7;
        if (ok(x, y)) { A.gx = x; A.gy = y; } A.s.setFrame(a[2]).setFlipX(a[3]);
    }
    const d = Math.hypot(A.gx - player.gx, A.gy - player.gy); if (A.bye) A.bye++;
    if (!A.said && A.t > 60 && d < 1.7) { A.said = true; if (!A.lines.length) A.lines = Phaser.Utils.Array.Shuffle(AYA_LINES.slice()); const l = realNames(A.lines.pop()); if (!speechBusy) speak({ v: 'amy', rate: 0.86 }, l); caption(`${FACELESS_NAME}: "${l}"`, 260); A.bye = 1; }
    if (!A.bye && A.t > 60 * 16) A.bye = 240;
    updateLuna();
    const see = Math.min(1, A.t / 60) * (A.bye > 250 ? Math.max(0, 1 - (A.bye - 250) / 30) : 1); placeSprite({ room: A.room, gx: A.gx, gy: A.gy, sprite: A.s }); A.s.setVisible(true).setAlpha(see * Phaser.Math.Clamp((A.t - 50) / 60, 0, 1));
    const k = 1.5, L = A.s.flipX ? -1 : 1, X = u => A.s.x + (u - 16) * k * L, Y = v => A.s.y + (v - 45.6) * k; A.g.lineStyle(2, 0x5a8af8, see * 0.9).lineBetween(X(14.5), Y(12), X(14.5), Y(15)).lineBetween(X(19.5), Y(12), X(19.5), Y(15)).lineStyle(2, 0xf0586a, see * 0.9).lineBetween(X(13.4), Y(16.2), X(15), Y(17.6)).lineBetween(X(15), Y(17.6), X(19), Y(17.6)).lineBetween(X(19), Y(17.6), X(20.6), Y(16.2));
    if (A.bye > 280) { A.on = false; if (A.luna) A.luna.s.setVisible(false); A.s.setVisible(false); A.g.clear(); }
}
function updateLuna() {
    const A = aya, M = A.luna; if (!M || !M.on) return; const R = ROOMS[M.room], d = Math.hypot(M.gx - player.gx, M.gy - player.gy);
    if (A.t > 110 && d > 1.15) { if (A.t % 30 === 0) M.path = findPath(M, (a, b) => a === Math.floor(player.gx - R.x0) && b === Math.floor(player.gy)) || []; stepPath(M, 0.014); }
    M.s.setFrame(M.path.length && d > 1.15 && A.t > 110 ? 1 + Math.floor(A.t / 14) % 2 : 0).setFlipX(player.gx - player.gy < M.gx - M.gy);
    // She waits until Aya has finished; then both stay a little longer
    if (!M.said && d < 1.6 && A.t > 90 && !speechBusy && (!A.bye || A.bye > 200)) { M.said = true; A.bye = 1; if (!M.lines.length) M.lines = Phaser.Utils.Array.Shuffle(LUNA_LINES.slice()); const l = M.lines.pop(); speak({ v: 'kathleen', rate: 0.92 }, l); caption(`${SIS_NAME}: "${l}"`, 240); }
    const see = Math.min(1, A.t / 60) * (A.bye > 250 ? Math.max(0, 1 - (A.bye - 250) / 30) : 1); placeSprite({ room: M.room, gx: M.gx, gy: M.gy, sprite: M.s }); M.s.setVisible(true).setAlpha(see * Phaser.Math.Clamp((A.t - 50) / 60, 0, 1)); lunaFace(A.g, M.s, M.face, see);
}
const ayaFrights = updateFrights; updateFrights = scene => { ayaFrights(scene); updateAya(); };
