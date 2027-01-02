// ===========================
// ROOMS (isometric, drawn in code)
// ===========================
// Grid x goes down-right, grid y goes down-left; tiles are 64x32 (iso.js).
// Each room has its own spot on the one big grid (x0), far apart (20+ tiles)
// so neighbours' walls never show. Doors join rooms: links[otherRoom] =
// { x, y } is the mat tile; walking onto it goes through (player.js).
// Everything is drawn with Phaser Graphics; draw a room ONCE (not every
// frame) and keep it: redrawing thousands of shapes each frame is slow.

const ROOMS = {
    home: {
        name: '🏠 Home', x0: 0, y0: 0, w: 10, h: 9,
        floor: [0xd9b38c, 0xcfa57c], wall: 0x9ec5e0, outdoor: false,
        links: { garden: { x: 9, y: 4, wall: 'right' } }
    },
    garden: {
        name: '🌳 Garden', x0: 40, y0: 0, w: 12, h: 10,
        floor: [0x7cc36a, 0x72b862], wall: 0xc9a77a, outdoor: true,
        links: { home: { x: 0, y: 5, wall: 'left' } }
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

function drawRoom(scene, key) {
    const R = ROOMS[key], g = scene.add.graphics().setDepth(0);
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
    } else {      // a low fence
        walls.lineStyle(4, R.wall, 1);
        for (const [a, b] of [[p0, p1], [p0, p2]]) {
            for (const h of [12, 26]) walls.lineBetween(a.x, a.y - h, b.x, b.y - h);
            const n = 10;
            for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; walls.lineBetween(x, y, x, y - 32); }
        }
    }
    // door mats
    for (const [to, L] of Object.entries(R.links)) {
        g.fillStyle(0x8b4a3c, 1);
        tilePoly(g, R.x0 + L.x, R.y0 + L.y);
        const m = gridToWorld(R.x0 + L.x + 0.5, R.y0 + L.y + 0.5);
        scene.add.text(m.x, m.y - 30, `🚪 ${ROOMS[to].name}`, { fontSize: '12px', color: '#fff', backgroundColor: '#2c3e50cc', padding: { x: 4, y: 2 } })
            .setOrigin(0.5).setDepth(99);        // under people, so it never hides a head
    }
    const t = gridToWorld(R.x0, R.y0);
    scene.add.text(t.x, t.y - (R.outdoor ? 50 : 110), R.name, { fontSize: '18px', color: '#fff', backgroundColor: '#3b2f2fcc', padding: { x: 8, y: 3 } })
        .setOrigin(0.5).setDepth(1400);
    if (key === 'home') drawHomeFurniture(scene, R);
}

// Example furniture: a rug and a sofa (box helper below draws iso boxes)
function drawHomeFurniture(scene, R) {
    const g = scene.add.graphics().setDepth(5);
    g.fillStyle(0xc0566a, 1);
    for (let x = 3; x < 6; x++) for (let y = 3; y < 6; y++) tilePoly(g, R.x0 + x, R.y0 + y);
    isoBox(scene, R.x0 + 1, R.y0 + 1, 3, 1, 24, 0x5b7bd5);     // sofa
}

// An isometric box (furniture) at grid gx, gy of size w x d tiles, height h px
function isoBox(scene, gx, gy, w, d, h, color) {
    const g = scene.add.graphics().setDepth(50 + gx + w + gy + d);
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
}
