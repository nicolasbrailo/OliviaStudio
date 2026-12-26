// ===========================
// THE KEEPER'S HOUSE: a little flat above the adoption centre
// ===========================
// One room (ROOMS.keeperHome, area 'home'), up the stairs from the cats'
// playroom ('🪜 Upstairs' door) or the '🏡' button in the second row.
// Furniture is drawn in code: bed, bedside lamp, kitchen corner with fridge,
// sofa, coffee table, rug, dining table, bookshelf, plants, a window that
// shows day or night, family photos. The title shows the keeper's name.
// At night (22:00-06:30) the keeper sleeps in the bed here (and is nowhere
// else); in the morning they get up and go back to work.

let keeperHome = null;
const HOME_X0 = 560;
const HOME_BED = { x: HOME_X0 + 1.15, y: 1.3, a: 0.85, b: 1.3, top: 17 };
// Places the keeper may walk to in the house (clear of the furniture)
const HOME_FREE_SPOTS = [[563, 2.2], [564.5, 3.6], [566, 2.4], [567.6, 4.2], [569, 3], [565, 6.6], [565, 7.6], [563.4, 4.4], [563, 9.4], [565.5, 9.6]];

function keeperNight() {
    const m = minuteOfDay();
    return m >= 22 * 60 || m < 6 * 60 + 30;
}

function homeTitleText() {
    const d = typeof keeperDesign !== 'undefined' && keeperDesign ? keeperDesign : loadKeeper();
    return d && d.name ? `${d.name}'s House` : "Keeper's House";
}

function updateHomeTitle() {
    if (keeperHome && keeperHome.title) keeperHome.title.setText(homeTitleText());
    if (homeButton) {
        homeButton.setText(`🏡 ${homeTitleText()}`);
        if (keeperButton) homeButton.setX(keeperButton.x - keeperButton.width - 6);
    }
    if (typeof updatePartnerButton === 'function') updatePartnerButton();
}

// A flat iso quad on the floor (or at height z)
function homeFloorQuad(g, x1, y1, x2, y2, colour, z = 0, outline = true) {
    const P = (x, y) => { const p = bunnyScreen(x, y); return { x: p.x, y: p.y - z }; };
    const pts = [P(x1, y1), P(x2, y1), P(x2, y2), P(x1, y2)];
    g.fillStyle(colour, 1);
    g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fillPath();
    if (outline) { g.lineStyle(1.5, 0x2e2b27, 1); g.strokePath(); }
}

// Something flat on the back wall (y = -0.5): x from x1 to x2, height z1..z2
function homeBackWallQuad(g, x1, x2, z1, z2, colour, outline = true) {
    const P = (x, z) => { const p = bunnyScreen(x, -0.5); return { x: p.x, y: p.y - z }; };
    const pts = [P(x1, z1), P(x2, z1), P(x2, z2), P(x1, z2)];
    g.fillStyle(colour, 1);
    g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fillPath();
    if (outline) { g.lineStyle(1.5, 0x2e2b27, 1); g.strokePath(); }
}

// Something flat on the left wall (x = x0 - 0.5): y from y1 to y2, height z1..z2
function homeLeftWallQuad(g, y1, y2, z1, z2, colour, outline = true) {
    const P = (y, z) => { const p = bunnyScreen(HOME_X0 - 0.5, y); return { x: p.x, y: p.y - z }; };
    const pts = [P(y1, z1), P(y2, z1), P(y2, z2), P(y1, z2)];
    g.fillStyle(colour, 1);
    g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fillPath();
    if (outline) { g.lineStyle(1.5, 0x2e2b27, 1); g.strokePath(); }
}

function createKeeperHome(scene) {
    const x0 = HOME_X0;
    const room = ROOMS.keeperHome;
    const piece = depth => scene.add.graphics().setDepth(depth);
    const wood = { left: 0xb07a4a, right: 0x8f5f36, top: 0xc8915a };
    const darkWood = { left: 0x7a5032, right: 0x5e3c24, top: 0x8f6040 };
    const duvet = KEEPER_OPTIONS.shirt[(loadKeeper() || { shirt: 0 }).shirt];

    // Wooden floorboards + a round-ish rug in the living area
    const floor = piece(1);
    for (let y = 0; y < room.h; y++) for (let x = 0; x < room.w; x += 1) {
        floor.lineStyle(1, 0x9a7048, 0.35);
        const a = bunnyScreen(x0 + x - 0.5, y - 0.5), b = bunnyScreen(x0 + x - 0.5, y + 0.5);
        floor.lineBetween(a.x, a.y, b.x, b.y);
    }
    const rug = piece(2);
    homeFloorQuad(rug, x0 + 1.2, 4.3, x0 + 4.4, 7.9, 0xc85a5a);
    homeFloorQuad(rug, x0 + 1.5, 4.6, x0 + 4.1, 7.6, 0xe8c46a, 0, false);
    homeFloorQuad(rug, x0 + 1.9, 5.0, x0 + 3.7, 7.2, 0xc85a5a, 0, false);

    // ---- Back wall: window, picture, shelf with plants
    const wall = piece(12);
    homeBackWallQuad(wall, x0 + 4.2, x0 + 5.8, 40, 78, 0xf4f1ea);          // window frame
    const windowG = piece(12.1);
    // Picture above the bed (a paw print) and a clock
    homeBackWallQuad(wall, x0 + 0.6, x0 + 1.7, 52, 70, 0x8f5f36);
    homeBackWallQuad(wall, x0 + 0.7, x0 + 1.6, 54, 68, 0xf2e6c8, false);
    const paw = bunnyScreen(x0 + 1.15, -0.5);
    wall.fillStyle(0xd8443a, 1);
    wall.fillEllipse(paw.x, paw.y - 59, 7, 5);
    for (const [dx, dy] of [[-4, -5], [-1, -7], [2, -7], [5, -5]]) wall.fillCircle(paw.x + dx, paw.y - 59 + dy + 1, 1.4);
    const clock = bunnyScreen(x0 + 7.3, -0.5);
    wall.fillStyle(0xf4f1ea, 1); wall.fillCircle(clock.x, clock.y - 72, 7);
    wall.lineStyle(1.5, 0x2e2b27, 1); wall.strokeCircle(clock.x, clock.y - 72, 7);
    const clockHands = piece(12.2);
    // Kitchen tiles behind the counter
    homeBackWallQuad(wall, x0 + 2.3, x0 + 3.9, 22, 40, 0xdfeef0);
    for (let i = 1; i < 4; i++) homeBackWallQuad(wall, x0 + 2.3 + i * 0.4, x0 + 2.3 + i * 0.4 + 0.01, 22, 40, 0xb8ccd0, false);
    // Left wall: photo frames over the sofa
    homeLeftWallQuad(wall, 4.8, 5.8, 46, 60, 0x5e3c24);
    homeLeftWallQuad(wall, 4.9, 5.7, 48, 58, 0x8ac8e8, false);
    homeLeftWallQuad(wall, 6.4, 7.2, 44, 62, 0x5e3c24);
    homeLeftWallQuad(wall, 6.5, 7.1, 46, 60, 0xa8d88a, false);

    // ---- Bed against the back wall, head at the wall
    const B = HOME_BED;
    const bed = piece(50 + B.x + 0.2);
    drawIsoBox(bed, B.x, B.y, B.a, B.b, 8, darkWood);
    drawIsoBox(bed, B.x, B.y - B.b + 0.08, B.a, 0.08, 34, darkWood);                // headboard
    drawIsoBox(bed, B.x, B.y + 0.05, B.a - 0.06, B.b - 0.1, 7, { left: 0xf4f1ea, right: 0xdcd8cc, top: 0xffffff }, 8); // mattress
    drawIsoBox(bed, B.x, B.y - 0.8, 0.5, 0.25, 4, { left: 0xf4f1ea, right: 0xdcd8cc, top: 0xffffff }, 15);              // pillow
    // Duvet (drawn above the sleeping keeper so it tucks them in)
    const duvetG = piece(50 + B.x + B.y + 3);
    drawIsoBox(duvetG, B.x, B.y + 0.5, B.a - 0.02, 0.82, 4, { left: keeperShade(duvet, 0.9), right: keeperShade(duvet, 0.7), top: duvet }, 14);
    homeFloorQuad(duvetG, B.x - B.a + 0.02, B.y - 0.1, B.x + B.a - 0.02, B.y + 0.05, keeperShade(duvet, 1.3), 18, false);
    // Bedside table + lamp
    const side = piece(50 + x0 + 2.3 + 0.4);
    drawIsoBox(side, x0 + 2.35, 0.35, 0.3, 0.3, 16, wood);
    drawIsoBox(side, x0 + 2.35, 0.35, 0.08, 0.08, 8, { left: 0x9a9a9a, right: 0x7a7a7a, top: 0xaaaaaa }, 16);
    drawIsoBox(side, x0 + 2.35, 0.35, 0.2, 0.2, 9, { left: 0xf2d27a, right: 0xd8b85a, top: 0xfff0b0 }, 24);
    const lampGlow = piece(1449).setBlendMode(Phaser.BlendModes.ADD);

    // ---- Kitchen corner: counter with sink + hob, fridge
    const kitchen = piece(50 + x0 + 3.1 + 0.4);
    drawIsoBox(kitchen, x0 + 3.1, 0.4, 0.8, 0.4, 22, { left: 0xf4f1ea, right: 0xd8d4c8, top: 0x8a8a8a });
    const kt = bunnyScreen(x0 + 2.75, 0.4), kh = bunnyScreen(x0 + 3.45, 0.4);
    kitchen.fillStyle(0xb8ccd0, 1); kitchen.fillEllipse(kt.x, kt.y - 22, 16, 7);          // sink
    kitchen.lineStyle(2, 0x9a9a9a, 1); kitchen.lineBetween(kt.x - 2, kt.y - 26, kt.x - 2, kt.y - 33); // tap
    kitchen.fillStyle(0x2e2b27, 1); kitchen.fillEllipse(kh.x - 3, kh.y - 22, 9, 4); kitchen.fillEllipse(kh.x + 5, kh.y - 20, 9, 4); // hob rings
    for (const dx of [-0.4, 0.4]) {                                                         // cupboard doors
        const c = bunnyScreen(x0 + 3.1 + dx, 0.8);
        kitchen.lineStyle(1, 0x9a9488, 1); kitchen.strokeRect(c.x - 9, c.y - 18, 13, 13);
    }
    const fridge = piece(50 + x0 + 4.3 + 0.4);
    drawHomeFridge(fridge, false);
    // Click the fridge: look inside and choose something for the keeper
    const fc = bunnyScreen(HOME_FRIDGE.x, HOME_FRIDGE.y + 0.4);
    const fridgeZone = scene.add.zone(fc.x - 2, fc.y - 30, 34, 66).setInteractive({ useHandCursor: true }).setDepth(60);
    fridgeZone.on('pointerdown', () => openFridge(scene));

    // ---- Bookshelf on the back wall, right of the window
    const shelf = piece(50 + x0 + 6.6 + 0.3);
    drawIsoBox(shelf, x0 + 6.6, 0.3, 0.6, 0.3, 50, darkWood);
    const bookCols = [0xd8443a, 0x3a7ad8, 0xf2a83a, 0x3a9a6a, 0x8a5ad8, 0xe87ab8];
    for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 5; i++) {
            const bp = bunnyScreen(x0 + 6.15 + i * 0.18, 0.62);
            shelf.fillStyle(bookCols[(i + row * 2) % bookCols.length], 1);
            shelf.fillRect(bp.x - 2, bp.y - 14 - row * 14, 4, 10 - (i % 2) * 2);
        }
        const l1 = bunnyScreen(x0 + 6.0, 0.62), l2 = bunnyScreen(x0 + 7.2, 0.62);
        shelf.lineStyle(1.5, 0x3a2416, 1); shelf.lineBetween(l1.x, l1.y - 3 - row * 14, l2.x, l2.y - 3 - row * 14);
    }

    // ---- Sofa against the left wall, coffee table, dining table
    const sofaCol = { left: 0x5a8ac8, right: 0x4a72a8, top: 0x6a9ad8 };
    const sofa = piece(50 + x0 + 0.6 + 6);
    drawIsoBox(sofa, x0 + 0.1, 6.1, 0.12, 1.3, 30, sofaCol);                               // back
    drawIsoBox(sofa, x0 + 0.6, 6.1, 0.45, 1.3, 13, sofaCol);                               // seat
    drawIsoBox(sofa, x0 + 0.55, 4.9, 0.5, 0.12, 21, sofaCol);                              // arms
    const sofaArm = piece(50 + x0 + 0.6 + 7.4);
    drawIsoBox(sofaArm, x0 + 0.55, 7.3, 0.5, 0.12, 21, sofaCol);
    for (const y of [5.5, 6.7]) drawIsoBox(sofa, x0 + 0.5, y, 0.3, 0.5, 4, { left: 0xe8c46a, right: 0xc8a44a, top: 0xf2d27a }, 13); // cushions
    const table = piece(50 + x0 + 2.8 + 6);
    drawIsoBox(table, x0 + 2.8, 6.1, 0.45, 0.7, 10, wood);
    const mug = bunnyScreen(x0 + 2.7, 5.9);
    table.fillStyle(0xf4f1ea, 1); table.fillRect(mug.x - 3, mug.y - 18, 6, 7);
    table.lineStyle(1, 0x2e2b27, 1); table.strokeRect(mug.x - 3, mug.y - 18, 6, 7);
    const steam = piece(1440);
    const book = bunnyScreen(x0 + 2.95, 6.4);
    table.fillStyle(0x3a9a6a, 1); table.fillRect(book.x - 6, book.y - 13, 12, 3);
    // Little dining table with two stools
    const dine = piece(50 + x0 + 7.5 + 6.5);
    drawIsoBox(dine, x0 + 7.5, 6.5, 0.07, 0.07, 18, darkWood);
    drawIsoBox(dine, x0 + 7.5, 6.5, 0.6, 0.6, 3, wood, 18);
    const fruit = bunnyScreen(x0 + 7.5, 6.5);
    dine.fillStyle(0xf4f1ea, 1); dine.fillEllipse(fruit.x, fruit.y - 22, 16, 7);
    for (const [c, dx] of [[0xd8443a, -3], [0xf2a83a, 2], [0x8ac84a, 0]]) { dine.fillStyle(c, 1); dine.fillCircle(fruit.x + dx, fruit.y - 24 - (dx === 0 ? 2 : 0), 2.6); }
    for (const [sx, sy] of [[x0 + 7.5, 7.6], [x0 + 8.6, 6.5]]) {
        const st = piece(50 + sx + sy);
        drawIsoBox(st, sx, sy, 0.05, 0.05, 11, darkWood);
        drawIsoBox(st, sx, sy, 0.28, 0.28, 3, { left: 0xd8443a, right: 0xb8342a, top: 0xe8645a }, 11);
    }
    // Plants in the corners
    for (const [px, py, big] of [[x0 + 9.4, 0.5, true], [x0 + 0.45, 10.6, false]]) {
        const pl = piece(50 + px + py);
        drawIsoBox(pl, px, py, 0.22, 0.22, 12, { left: 0xc8704a, right: 0xa8583a, top: 0x6a4428 });
        const pp = bunnyScreen(px, py);
        const leaves = big ? [[-8, -24], [6, -28], [-2, -36], [9, -18], [-11, -14], [2, -44]] : [[-5, -18], [5, -20], [0, -26]];
        for (const [dx, dy] of leaves) { pl.fillStyle(0x3a8a4a, 1); pl.fillEllipse(pp.x + dx, pp.y + dy, 10, 6); pl.fillStyle(0x5aaa5a, 1); pl.fillEllipse(pp.x + dx - 1, pp.y + dy - 1, 5, 2.5); }
    }
    // A cat bed (for visitors!) by the sofa
    const cb = piece(50 + x0 + 1.6 + 8);
    homeFloorQuad(cb, x0 + 1.2, 7.7, x0 + 2.0, 8.5, 0x8a5ad8, 0);
    homeFloorQuad(cb, x0 + 1.32, 7.82, x0 + 1.88, 8.38, 0xe8d8f8, 2, false);

    keeperHome = {
        scene, windowG, lampGlow, clockHands, steam, fridge, night: null, t: 0,
        title: scene.children.list.find(o => o.type === 'Text' && (o.rawText || o.text) === room.title)
    };
    updateKeeperHomeWindow(true);
}

// ---------------------------
// The fridge: food for the keeper
// ---------------------------
const HOME_FRIDGE = { x: HOME_X0 + 4.35, y: 0.4, a: 0.38, b: 0.4, h: 56 };
const HOME_FRIDGE_SPOT = { x: HOME_X0 + 4.2, y: 1.6 };   // where the keeper stands to open it
const HOME_EAT_SPOT = { x: HOME_X0 + 6.6, y: 5.0 };      // by the dining table
const FRIDGE_FOODS = [
    { key: 'sandwich', emoji: '🥪', name: 'a sandwich' }, { key: 'apple', emoji: '🍎', name: 'an apple' },
    { key: 'cheese', emoji: '🧀', name: 'some cheese' }, { key: 'milk', emoji: '🥛', name: 'a glass of milk' },
    { key: 'cake', emoji: '🍰', name: 'a slice of cake' }, { key: 'pizza', emoji: '🍕', name: 'a pizza' },
    { key: 'yoghurt', emoji: '🍨', name: 'a yoghurt' }, { key: 'carrot', emoji: '🥕', name: 'a carrot' },
    { key: 'juice', emoji: '🧃', name: 'a juice box' }
];
const FRIDGE_STOCK = 2;                 // of each, filled up every morning
let fridgeStock = {};
let fridgePanel = null;
let fridgeDay = -1;

function restockFridge() {
    FRIDGE_FOODS.forEach(f => { fridgeStock[f.key] = FRIDGE_STOCK; });
}
function fridgeHasFood() { return FRIDGE_FOODS.some(f => fridgeStock[f.key] > 0); }
function randomFridgeFood() {
    const left = FRIDGE_FOODS.filter(f => fridgeStock[f.key] > 0);
    return left.length ? left[Math.floor(Math.random() * left.length)] : null;
}

// Closed: white fridge with a handle and a magnet. Open: the door swings
// out towards you and the lit inside with its shelves shows.
function drawHomeFridge(g, open) {
    const F = HOME_FRIDGE;
    g.clear();
    drawIsoBox(g, F.x, F.y, F.a, F.b, F.h, { left: 0xe8eef0, right: 0xc8d0d4, top: 0xf4f8fa });
    const P = (x, y, z) => { const p = bunnyScreen(x, y); return { x: p.x, y: p.y - z }; };
    const quad = (pts, c) => {
        g.fillStyle(c, 1); g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fillPath();
        g.lineStyle(1.5, 0x2e2b27, 1); g.strokePath();
    };
    const fy = F.y + F.b, xl = F.x - F.a, xr = F.x + F.a;
    if (!open) {
        const fh = bunnyScreen(F.x - 0.25, fy);
        g.lineStyle(2, 0x8a9498, 1); g.lineBetween(fh.x, fh.y - 30, fh.x, fh.y - 44);
        const l = P(xl, fy, 22), r = P(xr, fy, 22);
        g.lineStyle(1.5, 0x8a9498, 1); g.lineBetween(l.x, l.y, r.x, r.y);           // freezer line
        g.fillStyle(0xd8443a, 1); g.fillCircle(fh.x + 8, fh.y - 46, 2);               // fridge magnet
        g.fillStyle(0x3a7ad8, 1); g.fillCircle(fh.x + 13, fh.y - 40, 1.6);
        return;
    }
    // Lit inside
    quad([P(xl + 0.04, fy, 3), P(xr - 0.04, fy, 3), P(xr - 0.04, fy, F.h - 3), P(xl + 0.04, fy, F.h - 3)], 0xfff8e0);
    g.lineStyle(1.5, 0xb8c8d0, 1);
    for (const z of [16, 30, 44]) { const l = P(xl + 0.04, fy, z), r = P(xr - 0.04, fy, z); g.lineBetween(l.x, l.y, r.x, r.y); }
    // A few coloured things on the shelves
    const cols = [0xd8443a, 0xf2d27a, 0xffffff, 0x8ac84a, 0xf2a83a, 0xe87ab8];
    let i = 0;
    for (const z of [16, 30, 44]) for (const u of [0.25, 0.55, 0.8]) {
        if (i % 4 === 3) { i++; continue; }
        const p = P(xl + (xr - xl) * u, fy, z + 3);
        g.fillStyle(cols[i++ % cols.length], 1); g.fillRect(p.x - 2.5, p.y - 4, 5, 5);
    }
    // The door, swung open on its left hinge towards you
    quad([P(xl, fy, 0), P(xl, fy + 0.75, 0), P(xl, fy + 0.75, F.h), P(xl, fy, F.h)], 0xe8eef0);
    g.lineStyle(1, 0xb8c8d0, 1);
    for (const z of [14, 30]) { const a = P(xl, fy + 0.1, z), b = P(xl, fy + 0.65, z); g.lineBetween(a.x, a.y, b.x, b.y); }
}

function setFridgeOpen(open) {
    if (keeperHome) drawHomeFridge(keeperHome.fridge, open);
}

// Close-up of the open fridge: click a food and the keeper goes to eat it
function openFridge(scene) {
    if (fridgePanel || roomTransitioning || keeperEditor || draggedItemSprite || currentRoomKey !== 'keeperHome') return;
    const name = keeperDesign ? keeperDesign.name : 'Your keeper';
    setFridgeOpen(true);
    if (CatSounds.creak) CatSounds.creak();
    const objs = [];
    const add = o => { o.setScrollFactor(0); o.setDepth(1900 + objs.length * 0.001); objs.push(o); return o; };
    const dim = add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.45)).setInteractive();
    dim.on('pointerdown', () => closeFridge());
    const px = 230, py = 120, W = 340, H = 400;
    const g = add(scene.add.graphics());
    g.fillStyle(0xc8d0d4, 1); g.fillRoundedRect(px - 10, py - 10, W + 20, H + 20, 16);
    g.fillStyle(0xfff8e0, 1); g.fillRoundedRect(px, py, W, H, 10);
    g.lineStyle(3, 0x2e2b27, 1); g.strokeRoundedRect(px - 10, py - 10, W + 20, H + 20, 16);
    g.fillStyle(0xdfeef5, 1); g.fillRect(px + 10, py + 10, W - 20, 70);   // freezer
    g.lineStyle(2, 0xb8c8d0, 1);
    for (const y of [py + 90, py + 190, py + 290]) { g.fillStyle(0xe8f0f4, 0.7); g.fillRect(px + 10, y + 86, W - 20, 6); g.lineBetween(px + 10, y + 92, px + W - 10, y + 92); }
    add(scene.add.text(px + W / 2, py + 30, `🧊 ${name}'s fridge`, { fontSize: '16px', color: '#2e2b27', fontStyle: 'bold' })).setOrigin(0.5);
    const hint = add(scene.add.text(px + W / 2, py + 58, `Click a food for ${name} to eat`, { fontSize: '12px', color: '#2e2b27' })).setOrigin(0.5);
    if (keeper && keeper.asleep) hint.setText(`${name} is asleep! 😴 Food in the morning.`);
    FRIDGE_FOODS.forEach((f, i) => {
        const x = px + 60 + (i % 3) * 110, y = py + 140 + Math.floor(i / 3) * 100;
        const n = fridgeStock[f.key] || 0;
        const t = add(scene.add.text(x, y, f.emoji, { fontSize: '40px' })).setOrigin(0.5);
        const c = add(scene.add.text(x + 26, y + 22, n ? `×${n}` : 'gone', { fontSize: '12px', color: n ? '#2e2b27' : '#a03a2c', fontStyle: 'bold' })).setOrigin(0.5);
        if (!n) { t.setAlpha(0.25); return; }
        t.setInteractive({ useHandCursor: true });
        t.on('pointerover', () => t.setScale(1.2));
        t.on('pointerout', () => t.setScale(1));
        t.on('pointerdown', () => {
            if (!keeper || keeper.asleep) return;
            closeFridge();
            keeperGoEat(f, true);
        });
    });
    if (!fridgeHasFood()) hint.setText('The fridge is empty! It gets filled up every morning.');
    fridgePanel = { objs };
}

function closeFridge() {
    if (!fridgePanel) return;
    fridgePanel.objs.forEach(o => o.destroy());
    fridgePanel = null;
    if (!(keeper && keeper.state === 'fridge')) setFridgeOpen(false);
}

// Morning: fill the fridge up again
function updateFridgeStock() {
    const day = Math.floor((gameMinutes - 6 * 60 - 30) / (24 * 60));
    if (day !== fridgeDay) { fridgeDay = day; restockFridge(); }
}

// The window shows the sky (stars and a moon at night) and the lamp glows
function updateKeeperHomeWindow(force = false) {
    const H = keeperHome;
    const night = keeperNight();
    if (!force && night === H.night) return;
    H.night = night;
    const g = H.windowG;
    g.clear();
    const x0 = HOME_X0;
    homeBackWallQuad(g, x0 + 4.35, x0 + 5.65, 44, 74, night ? 0x1a2448 : 0x9ad0f0);
    if (night) {
        const c = bunnyScreen(x0 + 5.3, -0.5);
        g.fillStyle(0xfff3c4, 1); g.fillCircle(c.x, c.y - 66, 4);
        g.fillStyle(0x1a2448, 1); g.fillCircle(c.x + 2, c.y - 67, 3.5);
        g.fillStyle(0xffffff, 1);
        for (const [dx, dz] of [[-30, 62], [-20, 52], [-12, 66], [-4, 56]]) { const s = bunnyScreen(x0 + 5.0, -0.5); g.fillRect(s.x + dx, s.y - dz + dx * 0.5 + 12, 1.5, 1.5); }
    } else {
        const c = bunnyScreen(x0 + 4.8, -0.5);
        g.fillStyle(0xffffff, 1); g.fillEllipse(c.x, c.y - 64, 14, 5); g.fillEllipse(c.x + 5, c.y - 66, 9, 5);
    }
    // Window cross bars and curtains
    const m = bunnyScreen(x0 + 5, -0.5);
    g.lineStyle(2, 0xf4f1ea, 1);
    g.lineBetween(m.x, m.y - 44, m.x, m.y - 74);
    const l = bunnyScreen(x0 + 4.35, -0.5), r = bunnyScreen(x0 + 5.65, -0.5);
    g.lineBetween(l.x, l.y - 59, r.x, r.y - 59);
    homeBackWallQuad(g, x0 + 4.0, x0 + 4.45, 36, 80, 0xe87a7a);
    homeBackWallQuad(g, x0 + 5.55, x0 + 6.0, 36, 80, 0xe87a7a);
    // Bedside lamp glow at night
    H.lampGlow.clear();
    if (night) {
        const p = bunnyScreen(x0 + 2.35, 0.35);
        H.lampGlow.fillStyle(0xffd88a, 0.12); H.lampGlow.fillCircle(p.x, p.y - 28, 60);
        H.lampGlow.fillStyle(0xffd88a, 0.15); H.lampGlow.fillCircle(p.x, p.y - 28, 30);
    }
}

function updateKeeperHome() {
    const H = keeperHome;
    updateFridgeStock();
    if (fridgePanel && currentRoomKey !== 'keeperHome') closeFridge();
    if (!H || currentRoomKey !== 'keeperHome') return;
    H.t++;
    updateKeeperHomeWindow();
    // Clock hands follow the game clock
    const m = minuteOfDay(), c = bunnyScreen(HOME_X0 + 7.3, -0.5);
    const g = H.clockHands;
    g.clear();
    g.lineStyle(1.5, 0x2e2b27, 1);
    const ha = ((m / 60) % 12) / 12 * Math.PI * 2, ma = (m % 60) / 60 * Math.PI * 2;
    g.lineBetween(c.x, c.y - 72, c.x + Math.sin(ha) * 4, c.y - 72 - Math.cos(ha) * 4);
    g.lineStyle(1, 0x2e2b27, 1);
    g.lineBetween(c.x, c.y - 72, c.x + Math.sin(ma) * 6, c.y - 72 - Math.cos(ma) * 6);
    // Steam from the mug
    const s = H.steam, mug = bunnyScreen(HOME_X0 + 2.7, 5.9);
    s.clear();
    for (let i = 0; i < 3; i++) {
        const k = ((H.t * 0.5 + i * 12) % 36) / 36;
        s.fillStyle(0xffffff, 0.45 * (1 - k));
        s.fillCircle(mug.x + Math.sin(k * 6 + i) * 2, mug.y - 20 - k * 16, 1.5 + k * 1.5);
    }
}

// The keeper asleep in bed: lying along the bed, head on the pillow
function placeSleepingKeeper(k) {
    const B = HOME_BED;
    const off = typeof bedOffset === 'function' ? bedOffset('k') : (typeof partnerActive === 'function' && partnerActive() ? -0.4 : 0); // close to the partner (bedtime.js)
    const p = bunnyScreen(B.x + off, B.y + 1.05);
    k.sprite.setVisible(true);
    k.sprite.setFrame(KEEPER_FRAMES.sleep);
    k.sprite.setFlipX(false);
    k.sprite.setAngle(63.4);
    k.sprite.setPosition(p.x, p.y - B.top);
    k.sprite.setDepth(50 + B.x + B.y + 2);
    k.tag.setVisible(false);
    if (k.bubble) k.bubble.setPosition(p.x + 34, p.y - 70);
}

// Somewhere the keeper can walk to in the house without crossing furniture
function homeFreeSpot() {
    const [x, y] = HOME_FREE_SPOTS[Math.floor(Math.random() * HOME_FREE_SPOTS.length)];
    return { x, y };
}
