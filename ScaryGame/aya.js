// ===========================
// AYA VISITS YOU (😱 / 💀, after bonus 33)
// ===========================
// Owner, asked if Aya should come back as a friend or stay creepy: "a little bit
// creepy". So she is kind, but strange: once you have finished bonus 33 (store 'aya'),
// she sometimes stands in the dark, in any chapter. First you only see her crayon eyes
// and her crayon smile. She does everything that you do, one second late. Go to her and
// she says something nice... in a way. She never hurts you. One of the CREEPS (haunt.js).

const AYA_LINES = ['Hello, Suzy. I practised your walk. Look!', 'I drew you while you were sleeping. You sleep very still.', 'Do you like my smile? I cannot take it off.', 'I counted your steps today. It is a very nice number.', 'I told the others to leave you alone. Most of them listened.', 'You are my best friend. I know where you live.', 'Do not turn round. It is fine. I am smiling at it.'];
let aya = null;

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
    [523, 494, 440].forEach((n, i) => Sounds.tone(n, 0.5, 'triangle', 0.1, i * 0.35));          // she hums
};
function updateAya() {
    const A = aya; if (!A) return; A.g.clear();
    if (!A.on || player.room !== A.room || titleOpen || runOver || fright || talking.on) { A.on = false; A.s.setVisible(false); return; }
    A.t++; const p = player.sprite, R = ROOMS[A.room]; A.log.push([player.gx, player.gy, p.frame.name, p.flipX]);
    if (A.log.length > 62) {                // one second late, she does what you did
        const a = A.log.shift(), b = A.log[0], x = A.gx + b[0] - a[0], y = A.gy + b[1] - a[1], ok = (u, v) => u > R.x0 + 0.4 && u < R.x0 + R.w - 0.4 && v > R.y0 + 0.4 && v < R.y0 + R.h - 0.4 && !blocked(A.room, Math.floor(u - R.x0), Math.floor(v - R.y0)) && Math.hypot(u - player.gx, v - player.gy) > 0.7;
        if (ok(x, y)) { A.gx = x; A.gy = y; } A.s.setFrame(a[2]).setFlipX(a[3]);
    }
    const d = Math.hypot(A.gx - player.gx, A.gy - player.gy); if (A.bye) A.bye++;
    if (!A.said && A.t > 60 && d < 1.7) { A.said = true; if (!A.lines.length) A.lines = Phaser.Utils.Array.Shuffle(AYA_LINES.slice()); const l = A.lines.pop(); if (!speechBusy) speak({ v: 'amy', rate: 0.86 }, l); caption(`${FACELESS_NAME}: "${l}"`, 260); A.bye = 1; }
    if (!A.bye && A.t > 60 * 16) A.bye = 240;
    const see = Math.min(1, A.t / 60) * (A.bye > 250 ? Math.max(0, 1 - (A.bye - 250) / 30) : 1); placeSprite({ room: A.room, gx: A.gx, gy: A.gy, sprite: A.s }); A.s.setVisible(true).setAlpha(see * Phaser.Math.Clamp((A.t - 50) / 60, 0, 1));
    const k = 1.5, L = A.s.flipX ? -1 : 1, X = u => A.s.x + (u - 16) * k * L, Y = v => A.s.y + (v - 45.6) * k; A.g.lineStyle(2, 0x5a8af8, see * 0.9).lineBetween(X(14.5), Y(12), X(14.5), Y(15)).lineBetween(X(19.5), Y(12), X(19.5), Y(15)).lineStyle(2, 0xf0586a, see * 0.9).lineBetween(X(13.4), Y(16.2), X(15), Y(17.6)).lineBetween(X(15), Y(17.6), X(19), Y(17.6)).lineBetween(X(19), Y(17.6), X(20.6), Y(16.2));
    if (A.bye > 280) { A.on = false; A.s.setVisible(false); A.g.clear(); }
}
const ayaFrights = updateFrights; updateFrights = scene => { ayaFrights(scene); updateAya(); };
