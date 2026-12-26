// ===========================
// EXPANDING THE FLAT: THE LOUNGE
// ===========================
// Owner asked "you have to expand your flat". Bought in the phone's
// 🏗️ Upgrades (unlocks.js, 'flat'), the door in the house's back wall
// (x0 + 5.4, between the fridge and the bookshelf) opens into a new lounge
// (`ROOMS.lounge`, x0 1190, area 'home'): a big TV that plays cartoons, a
// games console, an L-shaped sofa + armchair + bean bags (all seats for
// sit.js), a fireplace with flickering flames, a balcony door with plants,
// bookcase, rug, floor lamp. Until then the door stays locked.

const LOUNGE_X0 = 1190;
let lounge = null;     // { tv, fire, t }

function createLounge(scene) {
    const R = ROOMS.lounge, X = R.x0;
    const piece = d => scene.add.graphics().setDepth(d);
    const wallQ = (t0, t1, z0, z1, c) => { const a = bunnyScreen(t0, -0.5), b = bunnyScreen(t1, -0.5); const g = piece(12.4); g.fillStyle(c, 1); g.fillPoints([{ x: a.x, y: a.y - z0 }, { x: b.x, y: b.y - z0 }, { x: b.x, y: b.y - z1 }, { x: a.x, y: a.y - z1 }], true); return g; };
    const leftQ = (y0, y1, z0, z1, c) => { const a = bunnyScreen(X - 0.5, y0), b = bunnyScreen(X - 0.5, y1); const g = piece(12.4); g.fillStyle(c, 1); g.fillPoints([{ x: a.x, y: a.y - z0 }, { x: b.x, y: b.y - z0 }, { x: b.x, y: b.y - z1 }, { x: a.x, y: a.y - z1 }], true); return g; };
    const wood = { left: 0x8a5a34, right: 0x6a4428, top: 0x9a6a40 };
    // Rug
    const rug = piece(1), rp = (x, y) => bunnyScreen(x, y);
    rug.fillStyle(0x3a6a9a, 1); rug.fillPoints([rp(X + 2.2, 2.6), rp(X + 6.4, 2.6), rp(X + 6.4, 6.2), rp(X + 2.2, 6.2)], true);
    rug.fillStyle(0xe8d8b0, 1); rug.fillPoints([rp(X + 2.5, 2.9), rp(X + 6.1, 2.9), rp(X + 6.1, 5.9), rp(X + 2.5, 5.9)], true);
    rug.fillStyle(0x3a6a9a, 1); rug.fillPoints([rp(X + 3.2, 3.6), rp(X + 5.4, 3.6), rp(X + 5.4, 5.2), rp(X + 3.2, 5.2)], true);
    // Balcony door on the back wall (glass, sky, plants outside)
    wallQ(X + 6.3, X + 8.1, 0, 74, 0xf4f1ea);
    wallQ(X + 6.45, X + 7.95, 4, 70, 0x9ad0f0);
    wallQ(X + 6.45, X + 7.95, 4, 22, 0x7ab84a);
    wallQ(X + 7.18, X + 7.22, 4, 70, 0xf4f1ea);
    // TV on the back wall + stand + console
    wallQ(X + 2.6, X + 5.0, 34, 72, 0x1e1e24);
    lounge = { scene, tv: null, fire: null, t: 0 };
    lounge.tv = piece(12.6);
    const stand = piece(50 + X + 3.8 + 0.5);
    drawIsoBox(stand, X + 3.8, 0.45, 1.3, 0.3, 14, wood);
    drawIsoBox(stand, X + 3.3, 0.45, 0.3, 0.2, 3, { left: 0xf4f4f8, right: 0xd8d8dc, top: 0xffffff }, 14);   // console
    const pad = bunnyScreen(X + 4.4, 0.5); scene.add.text(pad.x, pad.y - 22, '🎮', { fontSize: '10px' }).setOrigin(0.5).setDepth(51 + X + 4.4 + 0.6);
    // Fireplace on the left wall
    leftQ(2.6, 4.4, 0, 52, 0xb85a3a);
    leftQ(2.4, 4.6, 50, 56, 0xe8d8c8);
    leftQ(3.0, 4.0, 4, 30, 0x2e1e18);
    lounge.fire = piece(12.7);
    lounge.fireAt = bunnyScreen(X - 0.45, 3.5);
    // Bookcase on the left wall (front)
    const bc = piece(50 + X + 0.35 + 6.2);
    drawIsoBox(bc, X + 0.35, 6.2, 0.3, 0.7, 60, wood);
    const bp = bunnyScreen(X + 0.6, 6.2);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { bc.fillStyle([0xd8443a, 0x3a7ad8, 0xf2a83a, 0x3a9a5a][(r + i) % 4], 1); bc.fillRect(bp.x - 14 + i * 7, bp.y - 54 + r * 13, 5, 10); }
    // L-shaped sofa facing the TV, armchair, coffee table, bean bags
    const sofaC = { left: 0x8a5ad8, right: 0x6a3ab8, top: 0x9a6ae8 };
    const sofa = piece(50 + X + 4 + 6.2);
    drawIsoBox(sofa, X + 4.2, 6.6, 2.0, 0.14, 26, sofaC);                    // back
    drawIsoBox(sofa, X + 4.2, 6.1, 2.0, 0.45, 12, sofaC);                    // seat
    for (const x of [X + 3.0, X + 4.2, X + 5.4]) drawIsoBox(sofa, x, 6.1, 0.5, 0.35, 4, { left: 0xf2d27a, right: 0xd8b85a, top: 0xfff0b0 }, 12);
    const arm = piece(50 + X + 7.2 + 3.6);
    drawIsoBox(arm, X + 7.3, 3.6, 0.5, 0.55, 12, sofaC);
    drawIsoBox(arm, X + 7.75, 3.6, 0.12, 0.55, 26, sofaC);
    const table = piece(50 + X + 4.2 + 4);
    drawIsoBox(table, X + 4.2, 4.0, 0.9, 0.45, 10, wood);
    const tt = bunnyScreen(X + 4.2, 4.0); scene.add.text(tt.x, tt.y - 18, '🍿🥤', { fontSize: '10px' }).setOrigin(0.5).setDepth(51 + X + 4.2 + 4.1);
    for (const [x, y, c] of [[X + 1.6, 3.2, 0xe85a5a], [X + 1.7, 4.6, 0x3ac89a]]) {
        const b = piece(50 + x + y); const p = bunnyScreen(x, y);
        b.fillStyle(keeperShade(c, 0.8), 1); b.fillEllipse(p.x, p.y - 6, 34, 18); b.fillStyle(c, 1); b.fillEllipse(p.x - 2, p.y - 9, 28, 14);
    }
    // Floor lamp + plants
    const lamp = piece(50 + X + 7.6 + 6.6), lp = bunnyScreen(X + 7.6, 6.6);
    lamp.fillStyle(0x2e2e34, 1); lamp.fillRect(lp.x - 1.5, lp.y - 70, 3, 70); lamp.fillEllipse(lp.x, lp.y, 14, 5);
    lamp.fillStyle(0xfff0b0, 1); lamp.fillTriangle(lp.x - 12, lp.y - 62, lp.x + 12, lp.y - 62, lp.x, lp.y - 82);
    for (const [x, y] of [[X + 8.4, 0.6], [X + 0.5, 0.5]]) drawTree(scene, x, y, 0.45);
    // Seats for sit.js
    if (typeof SEATS !== 'undefined') SEATS.lounge = [[X + 3.0, 6.1, 12, 'sofa'], [X + 4.2, 6.1, 12, 'sofa'], [X + 5.4, 6.1, 12, 'sofa'], [X + 7.3, 3.6, 12, 'armchair'], [X + 1.6, 3.2, 8, 'bean bag'], [X + 1.7, 4.6, 8, 'bean bag']];
}

function updateLounge(scene) {
    if (!lounge || currentRoomKey !== 'lounge') return;
    const L = lounge, X = LOUNGE_X0;
    L.t++;
    // Cartoon on the TV: a sky, a bouncing ball, a cat chasing it
    if (L.t % 3 === 0) {
        const g = L.tv; g.clear();
        const a = bunnyScreen(X + 2.7, -0.5), b = bunnyScreen(X + 4.9, -0.5);
        const pt = (f, z) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f - z });
        const quad = (f0, f1, z0, z1, c) => { g.fillStyle(c, 1); g.fillPoints([pt(f0, z0), pt(f1, z0), pt(f1, z1), pt(f0, z1)], true); };
        const scene_ = Math.floor(L.t / 600) % 3;
        quad(0, 1, 37, 69, [0x7ac8f0, 0xf8c8a0, 0x2a2a5a][scene_]);
        quad(0, 1, 37, 46, [0x6ab84a, 0xe8b85a, 0x3a3a6a][scene_]);
        const u = (L.t % 240) / 240, bx = 0.1 + u * 0.8, bz = 48 + Math.abs(Math.sin(u * Math.PI * 4)) * 14;
        const ball = pt(bx, bz); g.fillStyle(0xd8443a, 1); g.fillCircle(ball.x, ball.y, 3);
        const cat = pt(Math.max(0.05, bx - 0.15), 50); g.fillStyle(0xf2a83a, 1); g.fillEllipse(cat.x, cat.y, 9, 5); g.fillCircle(cat.x + 4, cat.y - 3, 3);
        if (scene_ === 2) { g.fillStyle(0xffffff, 1); for (let i = 0; i < 5; i++) { const s = pt(0.1 + i * 0.2, 62 - (i % 2) * 4); g.fillCircle(s.x, s.y, 1); } }
    }
    // Fire flickering
    if (L.t % 4 === 0) {
        const g = L.fire, f = L.fireAt; g.clear();
        for (let i = 0; i < 4; i++) {
            const h = 12 + Math.random() * 10, x = f.x - 1 + (i - 1.5) * 5 + Math.random() * 2;
            g.fillStyle(0xe8742a, 0.95); g.fillTriangle(x - 4, f.y - 6, x + 4, f.y - 6, x, f.y - 6 - h);
            g.fillStyle(0xffd86a, 0.95); g.fillTriangle(x - 2, f.y - 6, x + 2, f.y - 6, x, f.y - 6 - h * 0.6);
        }
        g.fillStyle(0x6a4428, 1); g.fillRect(f.x - 12, f.y - 7, 22, 3);
    }
}

function expandFlat(scene) {
    if (keeper && !keeper.asleep) scene.time.delayedCall(1800, () => keeperSay('A whole new lounge! Let\'s go and see it! 🛋️📺', 150));
}
