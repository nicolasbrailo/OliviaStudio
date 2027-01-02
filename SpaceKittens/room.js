// ===========================
// ROOMS (isometric, drawn in code)
// ===========================
// Grid x goes down-right, grid y goes down-left; tiles are 64x32 (iso.js).
// Each room has its own spot on the one big grid (x0), far apart (20+ tiles)
// so neighbours' walls never show. Doors join rooms: links[otherRoom] =
// { x, y } is the mat tile; walking onto it goes through (player.js).
// Everything is drawn with Phaser Graphics; draw a room ONCE (not every
// frame) and keep it: redrawing thousands of shapes each frame is slow.

// space: true = the starry sky behind it; otherwise Earth's blue sky.

const ROOMS = {
    crash: {
        name: '💥 Crash!', x0: 0, y0: 0, w: 12, h: 10,
        floor: [0x86cc6c, 0x7cc262], wall: 0, edge: 0x8a6a45, outdoor: true,
        links: { forest: { x: 11, y: 4 }, town: { x: 0, y: 6 }, beach: { x: 6, y: 9 } }
    },
    forest: {
        name: '🌲 Forest', x0: 40, y0: 0, w: 12, h: 10,
        floor: [0x5fa852, 0x589e4b], wall: 0, edge: 0x6f5235, outdoor: true,
        links: { crash: { x: 0, y: 5 } }
    },
    beach: {
        name: '🏖️ Beach', x0: 80, y0: 0, w: 12, h: 10,
        floor: [0xf3dc9f, 0xeed592], wall: 0, edge: 0xc2a25e, outdoor: true,
        links: { crash: { x: 6, y: 0 } }
    },
    town: {
        name: '🏘️ Town', x0: 120, y0: 0, w: 12, h: 10,
        floor: [0xc4c8d0, 0xbabec7], wall: 0, edge: 0x858a96, outdoor: true,
        links: { crash: { x: 11, y: 5 }, shop: { x: 5, y: 3, out: { x: 0, y: 1 } } }
    },
    cyber: {
        name: '🤖 Cyber city', x0: 200, y0: 0, w: 12, h: 10, cyber: true, spawn: { x: 2, y: 5.5 },
        floor: [0x14183a, 0x1a1f48], wall: 0, edge: 0x8a3ffc, outdoor: true,
        links: { vent: { x: 0, y: 5 } }
    },
    cyberDown: {
        name: '🤖 Cyber city: bottom', x0: 320, y0: 0, w: 12, h: 10, cyber: true, spawn: { x: 4.1, y: 2.1 },
        floor: [0x0f2a2e, 0x13343a], wall: 0, edge: 0x1a9a6a, outdoor: true, links: {}
    },
    cyberUp: {
        name: '🤖 Cyber city: top', x0: 360, y0: 0, w: 12, h: 10, cyber: true, spawn: { x: 8.1, y: 8.1 },
        floor: [0x2c1440, 0x35194c], wall: 0, edge: 0xd63fb8, outdoor: true, links: {}
    },
    shop: {
        name: '🐟 Old fish & chip shop', x0: 240, y0: 0, w: 10, h: 9,
        floor: [0xb5b39a, 0x8f9a92], wall: 0x7d9a94, edge: 0x4c5a56, outdoor: false,
        links: { town: { x: 9, y: 5 }, vent: { x: 7, y: 0 } }
    },
    vent: {
        name: '💨 Vent', x0: 280, y0: 0, w: 14, h: 2, dark: true, spawn: { x: 6, y: 1 },
        floor: [0x8a95a2, 0x7f8a97], wall: 0x77828f, edge: 0x4a535e, outdoor: false,
        links: { shop: { x: 0, y: 0 }, cyber: { x: 13, y: 1 } }
    },
    home: {
        name: '💜 Home planet', x0: 160, y0: 0, w: 12, h: 10, space: true,
        floor: [0xb98be8, 0xb083e0], wall: 0, edge: 0x6f48a8, outdoor: true,
        links: { house: { x: 4, y: 4, out: { x: 0, y: 1 } } }
    },
    house: {                                    // walls and floor colours: paintHouse (house.js)
        name: '🏠 My house', x0: 400, y0: 0, w: 10, h: 9, space: true,
        floor: [0xffe3f1, 0xffd6ea], wall: 0xffb8dc, edge: 0x8a5a9a, outdoor: false,
        links: { home: { x: 9, y: 4 }, upstairs: { x: 6, y: 1, out: { x: 0, y: 1 } } }
    },
    upstairs: {                                 // chores.js
        name: '🛏️ Upstairs', x0: 440, y0: 0, w: 10, h: 9, space: true,
        floor: [0xffe3f1, 0xffd6ea], wall: 0xffb8dc, edge: 0x8a5a9a, outdoor: false,
        links: { house: { x: 6, y: 1, out: { x: 0, y: 1 } } }
    }
};

// Grid (absolute) -> world pixels. The whole world is shifted right so
// rooms with small x0 still have positive x.
const WORLD_OFFSET = { x: 2000, y: 200 };
function gridToWorld(gx, gy) {
    const s = ISO.toScreen(gx, gy);
    return { x: s.x + WORLD_OFFSET.x, y: s.y + WORLD_OFFSET.y };
}
// World pixels -> fractional grid (ISO.toGrid floors, this doesn't)
function worldToGrid(wx, wy) {
    const sx = wx - WORLD_OFFSET.x, sy = wy - WORLD_OFFSET.y;
    return { x: (sx / 32 + sy / 16) / 2, y: (sy / 16 - sx / 32) / 2 };
}

function tilePoly(g, gx, gy) {
    const a = gridToWorld(gx, gy), b = gridToWorld(gx + 1, gy), c = gridToWorld(gx + 1, gy + 1), d = gridToWorld(gx, gy + 1);
    g.fillPoints([a, b, c, d], true);
}

const roomBits = {};                   // everything drawRoom made: only the room you look at is shown (much faster)
let shownRoom = null;
function drawRoom(scene, key) {
    const before = scene.children.list.length, R = ROOMS[key], g = scene.add.graphics().setDepth(0);
    for (let x = 0; x < R.w; x++) for (let y = 0; y < R.h; y++) {
        g.fillStyle(R.floor[(x + y) % 2], 1);
        tilePoly(g, R.x0 + x, R.y0 + y);
    }
    // back wall (along x at y0) and left wall (along y at x0)
    const W = 90, walls = scene.add.graphics().setDepth(10);
    const p0 = gridToWorld(R.x0, R.y0), p1 = gridToWorld(R.x0 + R.w, R.y0), p2 = gridToWorld(R.x0, R.y0 + R.h);
    if (!R.outdoor) {
        walls.fillStyle(R.wall, 1).fillPoints([p0, p1, { x: p1.x, y: p1.y - W }, { x: p0.x, y: p0.y - W }], true);
        walls.fillStyle(Phaser.Display.Color.ValueToColor(R.wall).darken(12).color, 1)
            .fillPoints([p0, p2, { x: p2.x, y: p2.y - W }, { x: p0.x, y: p0.y - W }], true);
    }
    // the thick front edge: rooms float in space
    const p3 = gridToWorld(R.x0 + R.w, R.y0 + R.h), T = 26, C = Phaser.Display.Color.ValueToColor(R.edge);
    g.fillStyle(R.edge, 1).fillPoints([p2, p3, { x: p3.x, y: p3.y + T }, { x: p2.x, y: p2.y + T }], true);
    g.fillStyle(C.darken(15).color, 1).fillPoints([p1, p3, { x: p3.x, y: p3.y + T }, { x: p1.x, y: p1.y + T }], true);
    // door mats
    for (const [to, L] of Object.entries(R.links)) {
        if (L.hidden) continue;                     // a secret way (moon.js)
        g.fillStyle(0x7dffb0, 1);
        tilePoly(g, R.x0 + L.x, R.y0 + L.y);
        const m = gridToWorld(R.x0 + L.x + 0.5, R.y0 + L.y + 0.5);
        scene.add.text(m.x, m.y - 30, `${ROOMS[to].name}`, { fontSize: '12px', color: '#fff', backgroundColor: '#2c3e50cc', padding: { x: 4, y: 2 } })
            .setOrigin(0.5).setDepth(99);        // under people, so it never hides a head
    }
    const t = gridToWorld(R.x0, R.y0);
    scene.add.text(t.x, t.y - (R.outdoor ? 50 : 110), R.name, { fontSize: '18px', color: '#fff', backgroundColor: '#3b2f2fcc', padding: { x: 8, y: 3 } })
        .setOrigin(0.5).setDepth(1400);
    DRAW_PLACE[key](scene, R, key);
    if (key === 'home') homeExtras(scene, R);              // homes.js
    moreScenery(scene, R, key);                            // big.js
    roomBits[key] = scene.children.list.slice(before);
}

// Behind everything, fixed on screen: space (home planet) or Earth's sky.
// lookAtRoom shows the right one.
let spaceBack = null, skyBack = null;
function drawStarDots(g, seed) {
    const rnd = new Phaser.Math.RandomDataGenerator([seed]);
    for (let i = 0; i < 170; i++) {
        g.fillStyle(rnd.pick([0xffffff, 0xffe9a8, 0xa8d8ff, 0xffb8e6]), rnd.realInRange(0.4, 1));
        g.fillCircle(rnd.between(0, 800), rnd.between(0, 600), rnd.pick([1, 1, 1.5, 2]));
    }
}
function drawBackdrops(scene) {
    drawCyberBack(scene);
    const g = spaceBack = scene.add.graphics().setScrollFactor(0).setDepth(-10);
    drawStarDots(g, 'space');
    g.fillStyle(0xff9ecb, 1).fillCircle(690, 130, 42);
    g.lineStyle(5, 0xffe3a3, 0.9).strokeEllipse(690, 132, 136, 26);
    g.fillStyle(0xff9ecb, 1).slice(690, 130, 42, Math.PI, 0).fillPath();      // ring goes behind the top half
    g.fillStyle(0x3d8fe0, 1).fillCircle(90, 480, 26);                          // Earth, far away
    g.fillStyle(0x58b85c, 1).fillEllipse(82, 472, 20, 14).fillEllipse(98, 488, 16, 18);
    const k = skyBack = scene.add.graphics().setScrollFactor(0).setDepth(-10);
    k.fillStyle(PLANET.sky, 1).fillRect(0, 0, 800, 600);
    k.fillStyle(PLANET.sun, 1).fillCircle(700, 130, 38);
    k.fillStyle(PLANET.cloud || 0xffffff, 0.9);
    if (PLANET.stars) drawStarDots(k, 'moon');
    else if (PLANET.bubbles) for (let i = 0; i < 26; i++) k.lineStyle(2, 0xffffff, 0.55).strokeCircle((i * 137) % 800, (i * 211) % 600, 5 + (i * 7) % 14);
    else for (const [x, y] of [[120, 130], [620, 500], [90, 430], [560, 90]]) k.fillEllipse(x, y, 90, 30).fillEllipse(x - 18, y - 13, 46, 32).fillEllipse(x + 18, y - 9, 40, 26);
}

// A flat iso ellipse on the floor
function floorSpot(g, gx, gy, r, color, alpha = 1) {
    const p = gridToWorld(gx, gy);
    g.fillStyle(color, alpha).fillEllipse(p.x, p.y, r * 64, r * 32);
}

// A standing thing: draw(g) with 0,0 = its foot on the floor
function standing(scene, R, x, y, draw) {
    const p = gridToWorld(R.x0 + x, R.y0 + y);
    const g = scene.add.graphics().setPosition(p.x, p.y).setDepth(100 + x + y);
    draw(g);
    return g;
}
function pineTree(g) {
    g.fillStyle(0x000000, 0.18).fillEllipse(0, 0, 54, 20);
    g.fillStyle(0x7a5230, 1).fillRect(-6, -24, 12, 26);
    [[0, 34, 50], [-26, 28, 44], [-50, 21, 38]].forEach(([y, w, h], i) =>
        g.fillStyle([0x23693a, 0x2c7d45, 0x389254][i], 1).fillTriangle(-w, y - 18, w, y - 18, 0, y - 18 - h));
}
function palmTree(g) {
    g.fillStyle(0x000000, 0.18).fillEllipse(0, 0, 44, 16);
    for (let i = 0; i < 9; i++) g.fillStyle(i % 2 ? 0x9a6b3c : 0xad7b48, 1).fillRect(-5 + i * i * 0.25, -i * 10 - 8, 10, 10);
    for (const [dx, dy] of [[-34, 8], [-28, -14], [34, 8], [28, -14], [0, -24]])
        g.fillStyle(0x3fa04d, 1).fillTriangle(12, -98, 22, -86, 17 + dx * 1.3, -90 + dy).fillEllipse(17 + dx * 0.6, -92 + dy * 0.6, 34, 13);
    g.fillStyle(0x6b4428, 1).fillCircle(12, -84, 5).fillCircle(22, -83, 5);
}
// A little house: box walls + a pointed roof + door and window
function house(scene, R, x, y, w, d, wall, roof) {
    isoBox(scene, R.x0 + x, R.y0 + y, w, d, 62, wall);
    const g = scene.add.graphics().setDepth(boxDepth(x, y, w, d) + 0.01), up = (p, h) => ({ x: p.x, y: p.y - h });
    const at = (i, j, h) => up(gridToWorld(R.x0 + x + i, R.y0 + y + j), h), top = at(w / 2, d / 2, 118);
    const dark = Phaser.Display.Color.ValueToColor(roof).darken(15).color;
    g.fillStyle(dark, 1).fillPoints([at(0, d, 60), at(w, d, 60), top], true);
    g.fillStyle(roof, 1).fillPoints([at(w, 0, 60), at(w, d, 60), top], true);
    g.fillStyle(0x7a4a2c, 1).fillPoints([at(w * 0.35, d, 0), at(w * 0.65, d, 0), at(w * 0.65, d, 36), at(w * 0.35, d, 36)], true);
    g.fillStyle(0xfff0a8, 1).fillPoints([at(w, d * 0.3, 24), at(w, d * 0.7, 24), at(w, d * 0.7, 46), at(w, d * 0.3, 46)], true);
}

const DRAW_PLACE = {
    cave: (...a) => drawCave(...a),                       // moon.js
    house: (...a) => drawIndoors(...a), upstairs: (...a) => drawIndoors(...a),          // chores.js; walls and floor: house.js, so they can change
    // arrows, because these files load after this one: cyber.js, shop.js
    cyber: (...a) => drawCyberPlace(...a), cyberUp: (...a) => drawCyberPlace(...a), cyberDown: (...a) => drawCyberPlace(...a),
    shop: (...a) => drawShop(...a), vent: (...a) => drawVent(...a),
    crash(scene, R) {
        const g = scene.add.graphics().setDepth(5);
        floorSpot(g, R.x0 + 3.2, R.y0 + 3.2, 3.1, 0x6b4f34);                 // the hole the ship made
        floorSpot(g, R.x0 + 3.3, R.y0 + 3.3, 2.5, 0x523a26);
        for (const [x, y, c] of [[8, 1.5, 0xff8fb8], [9, 7, 0xffe066], [4, 8, 0xffffff], [2, 8.5, 0xff8fb8], [7, 6, 0xffffff], [10, 2, 0xffe066], [8.5, 8.4, 0xff8fb8]]) {
            const p = gridToWorld(R.x0 + x, R.y0 + y);
            g.fillStyle(c, 1).fillCircle(p.x - 3, p.y, 3).fillCircle(p.x + 3, p.y, 3).fillCircle(p.x, p.y - 3, 3).fillCircle(p.x, p.y + 3, 3);
            g.fillStyle(0xf2a33d, 1).fillCircle(p.x, p.y, 2);
        }
        standing(scene, R, 7.5, 0.6, planetTree); standing(scene, R, 10.6, 0.7, planetTree);
    },
    forest(scene, R) {
        for (const [x, y] of [[1, 0.7], [3.6, 0.6], [6, 0.6], [8.3, 0.5], [10.8, 0.7], [0.7, 2.4], [6, 3.6], [0.6, 7.6], [1, 9.3], [6.7, 8.6], [11.2, 5]]) standing(scene, R, x, y, planetTree);
    },
    beach(scene, R) {
        const g = scene.add.graphics().setDepth(5);
        for (let y = 0; y < R.h; y++) {                                       // the sea, down the left side
            g.fillStyle(PLANET.sea[y % 2], 1); tilePoly(g, R.x0, R.y0 + y);
            floorSpot(g, R.x0 + 1, R.y0 + y + 0.5, 0.7, 0xffffff, 0.8);
        }
        standing(scene, R, 3.5, 0.7, planetPalm); standing(scene, R, 10.6, 1, planetPalm); standing(scene, R, 2.6, 8.8, planetPalm);
        floorSpot(g, R.x0 + 7, R.y0 + 4.6, 1.5, 0xff5d7a); floorSpot(g, R.x0 + 7, R.y0 + 4.6, 1, 0xffffff); floorSpot(g, R.x0 + 7, R.y0 + 4.6, 0.5, 0xff5d7a);
    },
    town(scene, R) {
        const g = scene.add.graphics().setDepth(5);
        for (let x = 0; x < R.w; x++) { g.fillStyle(0x6a6f7c, 1); tilePoly(g, R.x0 + x, R.y0 + 5); }       // the road
        for (let x = 0; x < R.w; x++) floorSpot(g, R.x0 + x + 0.5, R.y0 + 5.5, 0.22, 0xffffff);
        house(scene, R, 0.6, 0.4, 2.4, 2, 0xffd9a0, 0xd9534f);
        house(scene, R, 4.4, 0.4, 2.4, 2, 0x8fa09c, 0x5a6a72);                  // the old fish and chip shop
        const f = gridToWorld(R.x0 + 5.6, R.y0 + 2.4);
        if (planetKey === 'earth') scene.add.text(f.x, f.y - 62, '🐟 Fish & Chips', { fontSize: '13px', color: '#ffe9b0', fontStyle: 'bold', backgroundColor: '#8a3b3b', padding: { x: 5, y: 3 } })
            .setOrigin(0.5).setAngle(-8).setDepth(boxDepth(4.4, 0.4, 2.4, 2) + 0.02);
        house(scene, R, 8.2, 0.4, 2.4, 2, 0xffc9dd, 0x8a6ad6);
        standing(scene, R, 10.5, 8.8, planetTree);
    },
    home(scene, R) {
        const g = scene.add.graphics().setDepth(5);
        for (const [x, y, r, c] of [[9, 7, 1.6, 0x7df0ff], [9, 7, 1.1, 0xb8f8ff], [3, 7.5, 0.9, 0x9a6ad0], [10, 2.5, 0.8, 0x9a6ad0]]) floorSpot(g, R.x0 + x, R.y0 + y, r, c);
        standing(scene, R, 4, 2.8, h => {                                     // a kitten-shaped house
            h.fillStyle(0xff9ecb, 1).fillTriangle(-62, -60, -22, -88, -56, -122).fillTriangle(62, -60, 22, -88, 56, -122);
            h.fillStyle(0xffc2e2, 1).fillEllipse(0, -38, 140, 116);
            h.fillStyle(0x17132e, 1).fillCircle(-30, -58, 12).fillCircle(30, -58, 12);
            h.fillStyle(0xffffff, 1).fillCircle(-34, -62, 4).fillCircle(26, -62, 4);
            h.fillStyle(0x8a6ad6, 1).fillEllipse(0, -4, 42, 56);
            h.fillStyle(0xffe066, 1).fillCircle(12, -2, 3);
        });
        for (const [x, y, c] of [[8, 1, 0x7dffb0], [10.5, 5, 0xffe066], [1.2, 6, 0x7df0ff], [5.5, 8.7, 0x7dffb0], [7, 3.5, 0xff8fe0]])
            standing(scene, R, x, y, p => { p.lineStyle(4, 0x5a3a90, 1).lineBetween(0, 0, 0, -30); p.fillStyle(c, 0.35).fillCircle(0, -36, 15); p.fillStyle(c, 1).fillCircle(0, -36, 9); });
    }
};

// Depth by the middle of the box, within its own room (rooms sit 40 apart)
function boxDepth(gx, gy, w, d) { return 100 + gx % 40 + w / 2 + gy + d / 2; }

// An isometric box (furniture) at grid gx, gy of size w x d tiles, height h px
function isoBox(scene, gx, gy, w, d, h, color) {
    const g = scene.add.graphics().setDepth(boxDepth(gx, gy, w, d));
    const C = Phaser.Display.Color.ValueToColor(color);
    const a = gridToWorld(gx, gy), b = gridToWorld(gx + w, gy), c = gridToWorld(gx + w, gy + d), e = gridToWorld(gx, gy + d);
    const up = p => ({ x: p.x, y: p.y - h });
    g.fillStyle(C.clone().darken(18).color, 1).fillPoints([e, c, up(c), up(e)], true);      // front-left face
    g.fillStyle(C.clone().darken(8).color, 1).fillPoints([b, c, up(c), up(b)], true);       // front-right face
    g.fillStyle(color, 1).fillPoints([up(a), up(b), up(c), up(e)], true);                    // top
    return g;
}

// Is grid point (gx, gy) inside room key?
function inRoom(key, gx, gy) {
    const R = ROOMS[key];
    return gx >= R.x0 && gy >= R.y0 && gx < R.x0 + R.w && gy < R.y0 + R.h;
}

// Centre the camera on a room
function lookAtRoom(scene, key) {
    const R = ROOMS[key], c = gridToWorld(R.x0 + R.w / 2, R.y0 + R.h / 2);
    scene.cameras.main.centerOn(c.x, c.y - 40);
    shownRoom = key;
    for (const [k, bits] of Object.entries(roomBits)) bits.forEach(b => b.setVisible(k === key));
    followCamera(scene, true);
    spaceBack.setVisible(!!R.space);
    cyberBack.setVisible(!!(R.cyber || R.dark));
    skyBack.setVisible(!R.space && !R.cyber && !R.dark);
}
