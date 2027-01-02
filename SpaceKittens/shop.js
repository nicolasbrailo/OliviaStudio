// ===========================
// THE ABANDONED FISH AND CHIP SHOP, and the vent you crawl through
// ===========================
// Owner asked: "you go through a vent ventalation a abandonded fish and chip
// shop and that after the fish and chip shop you go in the cyber city".
// Town -> shop -> vent -> cyber city (door mats, ROOMS in room.js). The vent
// only lets you in with the 3 ship pieces and the old chips (mayGo).
// 🍟 The chips are for throwing to the munchers (cyber.js). Never run out.
// Saved in store 'hunt': chips: true.

const CHIPS_AT = { x: 4.5, y: 4 };
let chipBag = null, blockedAt = -9999;

function createShop(scene) {
    if (hunt.chips) return;
    const R = ROOMS.shop, p = gridToWorld(R.x0 + CHIPS_AT.x, R.y0 + CHIPS_AT.y);
    chipBag = scene.add.text(p.x, p.y, '🍟', { fontSize: '40px' }).setOrigin(0.5, 0.9).setDepth(100 + CHIPS_AT.x + CHIPS_AT.y).setInteractive({ useHandCursor: true });
    chipBag.on('pointerdown', (q, lx, ly, e) => { e.stopPropagation(); if (!frozen()) steerTo(R.x0 + CHIPS_AT.x, R.y0 + CHIPS_AT.y); });
    scene.tweens.add({ targets: chipBag, scale: 1.12, yoyo: true, repeat: -1, duration: 600 });
}

function dropChipBag(scene) { if (chipBag) { scene.tweens.killTweensOf(chipBag); chipBag.destroy(); chipBag = null; } }

function updateShop(scene) {
    if (!chipBag || player.room !== 'shop') return;
    const R = ROOMS.shop;
    if (Math.hypot(R.x0 + CHIPS_AT.x - player.gx, R.y0 + CHIPS_AT.y - player.gy) > 0.8) return;
    dropChipBag(scene);
    hunt.chips = true;
    saveHunt();
    Sounds.cheer();
    say(player, 'Yuck, old chips! But maybe somebody will eat them!', 3500);
    showGoal();
}

// May the kitten use this door? (if not, it says why, now and then)
function mayGo(scene, to) {
    if (sameStops(scene)) return false;                     // same.js
    if (away && to === 'home') { if (scene.time.now - blockedAt > 4000) { blockedAt = scene.time.now; say(player, 'My adventure is not over yet! 🚀', 2600); } return false; }
    if (to !== 'vent' || player.room !== 'shop') return true;
    const why = piecesLeft() ? 'I must find my ship pieces first!' : !hunt.chips ? 'I will take those old chips first!' : '';
    if (why && scene.time.now - blockedAt > 4000) { blockedAt = scene.time.now; say(player, why, 3000); }
    return !why;
}

function drawShop(scene, R) {
    const g = scene.add.graphics().setDepth(5), w = scene.add.graphics().setDepth(11);
    for (const [x, y, r] of [[2, 7, 0.9], [7, 6.3, 1.2], [5.4, 7.6, 0.6], [8.3, 3, 0.6]]) floorSpot(g, R.x0 + x, R.y0 + y, r, 0x7a7355, 0.5);    // dirt
    isoBox(scene, R.x0 + 1, R.y0 + 2, 5, 0.9, 34, 0x4f9aa8);                         // the counter
    const fry = scene.add.graphics().setDepth(boxDepth(1, 2, 5, 0.9) + 0.01);
    for (const x of [1.6, 2.9]) { const p = gridToWorld(R.x0 + x + 0.4, R.y0 + 2.45); fry.fillStyle(0x3a3f4a, 1).fillEllipse(p.x, p.y - 34, 44, 20); fry.fillStyle(0x8a6a2a, 1).fillEllipse(p.x, p.y - 33, 32, 13); }
    // a crooked sign and a boarded-up window on the back wall
    const s = gridToWorld(R.x0 + 2.6, R.y0);
    scene.add.text(s.x, s.y - 58, '🐟 FISH & CHIPS 🍟', { fontSize: '15px', color: '#ffe9b0', fontStyle: 'bold', backgroundColor: '#8a3b3b', padding: { x: 7, y: 5 } }).setOrigin(0.5).setAngle(34).setDepth(12);
    const at = (x, h) => { const p = gridToWorld(R.x0 + x, R.y0); return { x: p.x, y: p.y - h }; }, left = (y, h) => { const p = gridToWorld(R.x0, R.y0 + y); return { x: p.x, y: p.y - h }; };
    w.fillStyle(0x23303a, 1).fillPoints([left(3, 26), left(6, 26), left(6, 72), left(3, 72)], true);
    w.lineStyle(9, 0x9a7448, 1);
    for (const [a, b] of [[left(2.7, 34), left(6.3, 60)], [left(2.7, 64), left(6.3, 32)]]) w.lineBetween(a.x, a.y, b.x, b.y);
    // cobwebs in the corner
    const c = at(0, 90);
    w.lineStyle(1.5, 0xffffff, 0.7);
    for (const [dx, dy] of [[-46, 24], [-26, 42], [0, 52], [26, 42], [46, 24]]) w.lineBetween(c.x, c.y, c.x + dx, c.y + dy);
    for (const k of [0.45, 0.8]) w.strokePoints([[-46, 24], [-26, 42], [0, 52], [26, 42], [46, 24]].map(([x, y]) => ({ x: c.x + x * k, y: c.y + y * k })));
    // the open vent in the back wall
    w.fillStyle(0xb8c2cc, 1).fillPoints([at(6.9, 2), at(9.1, 2), at(9.1, 64), at(6.9, 64)], true);
    w.fillStyle(0x11161c, 1).fillPoints([at(7.1, 6), at(8.9, 6), at(8.9, 58), at(7.1, 58)], true);
    w.lineStyle(3, 0x6e7884, 1);
    for (const h of [20, 32, 44]) { const a = at(7.1, h + 4), b = at(7.9, h); w.lineBetween(a.x, a.y, b.x, b.y); }
}

function drawVent(scene, R) {
    const w = scene.add.graphics().setDepth(11), g = scene.add.graphics().setDepth(5);
    for (let x = 0; x <= R.w; x += 2) {                       // metal panels and screws
        const p = gridToWorld(R.x0 + x, R.y0), q = gridToWorld(R.x0 + x, R.y0 + R.h);
        w.lineStyle(3, 0x56606c, 1).lineBetween(p.x, p.y, p.x, p.y - 90);
        g.lineStyle(3, 0x56606c, 1).lineBetween(p.x, p.y, q.x, q.y);
        if (x < R.w) for (const h of [12, 78]) w.fillStyle(0xdfe6ec, 1).fillCircle(p.x + 8, p.y - h + 4, 2.5);
    }
    for (const x of [3, 7, 11]) {                             // slots with cyber light shining in
        const a = gridToWorld(R.x0 + x - 0.6, R.y0), b = gridToWorld(R.x0 + x + 0.6, R.y0);
        for (const h of [36, 48, 60]) w.lineStyle(5, x > 9 ? 0x25e6ff : x > 5 ? 0x1b8fb0 : 0x1e4656, 1).lineBetween(a.x, a.y - h, b.x, b.y - h);
    }
}
