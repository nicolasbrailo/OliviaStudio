// ===========================
// THE TOWN OUTSIDE (area 'town'): High Street, Park, Airport
// ===========================
// Owner asked: "make outside with a park, cars, streets, airports".
// The gate in the cats' garden fence leads to the High Street; the street
// has the corner shop, the park and the airport. Everything is drawn in code.
// Moving things (cars, ducks, planes) are Graphics drawn once and moved with
// setPosition (marked noCull so cull.js leaves them alone); they only update
// while you are looking at their room.

const STREET_X0 = 640, PARK_X0 = 690, AIRPORT_X0 = 740;
const TOWN_ROOMS = ['street', 'park', 'airport'];
const CROSS_X = STREET_X0 + 8;              // zebra crossing on the street

let town = null;

// Floor colours per tile
function streetFloor(x, y) {
    if (y >= 3 && y <= 6) return (x + y) % 2 ? 0x55555c : 0x515158;
    return (x + y) % 2 ? 0xc4bfb5 : 0xb8b3a9;
}
function parkFloor(x, y) {
    const lx = x - PARK_X0;
    if (y === 6 || lx === 8) return (x + y) % 2 ? 0xdccca4 : 0xd4c49c;  // gravel paths
    return (x + y) % 2 ? 0x7cb85a : 0x76b254;
}
function airportFloor(x, y) {
    const lx = x - AIRPORT_X0;
    if (y >= 9 && y <= 12) return 0x47474c;                              // runway
    if (y >= 6 && y <= 8 && !(lx === 19 || lx === 2)) return (x + y) % 2 ? 0x7cb85a : 0x76b254;
    if (y === 13) return 0x7cb85a;
    if (y <= 5) return (x + y) % 2 ? 0x9a9aa0 : 0x94949a;                 // apron by the terminal
    return 0x5e5e64;                                                      // taxiways
}

// A point on a wall: back wall (along x at y0-0.5) or left wall (along y at x0-0.5), z up
function wallPt(room, wall, t, z) {
    const p = wall === 'back' ? bunnyScreen(t, room.y0 - 0.5) : bunnyScreen(room.x0 - 0.5, t);
    return { x: p.x, y: p.y - z };
}
function wallQuad(g, room, wall, t0, t1, z0, z1, color, alpha = 1) {
    const a = wallPt(room, wall, t0, z0), b = wallPt(room, wall, t1, z0), c = wallPt(room, wall, t1, z1), d = wallPt(room, wall, t0, z1);
    g.fillStyle(color, alpha);
    g.fillPoints([a, b, c, d], true);
}

// Sky + backdrop instead of fences (called from createRoom for town rooms)
function drawTownWalls(scene, room) {
    const g = scene.add.graphics().setDepth(10);
    const xs = room.x0 - 0.5, xe = room.x0 + room.w - 0.5, ys = room.y0 - 0.5, ye = room.y0 + room.h - 0.5;
    // Sky
    wallQuad(g, room, 'back', xs, xe, 0, 230, 0xbfe3f5);
    wallQuad(g, room, 'left', ys, ye, 0, 230, 0xcfeaf8);
    wallQuad(g, room, 'back', xs, xe, 150, 230, 0xa8d8f0, 0.6);
    // Clouds
    for (const [t, z, r] of [[xs + 3, 200, 14], [xs + 9, 180, 18], [xs + 14, 210, 12]]) {
        const p = wallPt(room, 'back', t, z);
        g.fillStyle(0xffffff, 0.9);
        g.fillCircle(p.x, p.y, r); g.fillCircle(p.x + r, p.y + 3, r * 0.8); g.fillCircle(p.x - r, p.y + 4, r * 0.7);
    }
    if (room.key === 'street') drawStreetBackdrop(g, room);
    else if (room.key === 'park') drawParkBackdrop(g, room);
    else if (room.key === 'airport') drawAirportBackdrop(g, room);
}

function drawStreetBackdrop(g, room) {
    const x0 = room.x0, ys = room.y0 - 0.5, ye = room.y0 + room.h - 0.5;
    // Shop and house fronts along the back
    const fronts = [[0x5a7ac8, 'POLICE', 0x2a4a8a], [0x8ab8d8, 'CORNER SHOP', 0xd8443a], [0xe8d8a8, 'CAFÉ', 0x3a9a6a],
        [0xf2b8cc, 'CLOTHES', 0xc0507a], [0x3a1a2e, 'CINEMA', 0xd8b048], [0xd8443a, 'POST OFFICE', 0xf2c83a]];
    const widths = [2.5, 3, 2.5, 2.5, 2.5, 3];
    let t = x0 - 0.5;
    fronts.forEach(([wall, sign, awning], i) => {
        const t1 = t + widths[i], h = 120 + (i % 3) * 18;
        wallQuad(g, room, 'back', t, t1, -4, h, wall);
        // roof line
        wallQuad(g, room, 'back', t, t1, h, h + 6, 0x6a5a4a);
        // upstairs windows
        for (let w = t + 0.35; w < t1 - 0.5; w += 0.8) {
            wallQuad(g, room, 'back', w, w + 0.45, h - 40, h - 14, 0x5a7a9a);
            wallQuad(g, room, 'back', w + 0.03, w + 0.42, h - 37, h - 17, 0xa8d0f0);
        }
        // awning and sign
        if (sign) {
            for (let k = 0; k < 6; k++) wallQuad(g, room, 'back', t + 0.1 + k * (widths[i] - 0.2) / 6, t + 0.1 + (k + 1) * (widths[i] - 0.2) / 6, 82, 92, k % 2 ? 0xffffff : awning);
            wallQuad(g, room, 'back', t + 0.3, t1 - 0.3, 96, 108, 0xfaf6ee);
            // shop window
            wallQuad(g, room, 'back', t + 0.25, t + 1.0, 14, 70, 0x5a7a9a);
            wallQuad(g, room, 'back', t + 0.3, t + 0.95, 18, 66, 0xbfe0f4);
        }
        g.lineStyle(1.5, 0x2e2b27, 0.6);
        const a = wallPt(room, 'back', t1, -4), b = wallPt(room, 'back', t1, h + 6);
        g.lineBetween(a.x, a.y, b.x, b.y);
        t = t1;
    });
    // Left: a brick wall with a tunnel arch where the road goes through
    wallQuad(g, room, 'left', ys, ye, -4, 120, 0xb0644a);
    g.lineStyle(1, 0xe6d3c0, 0.45);
    for (let z = 6; z < 120; z += 10) { const a = wallPt(room, 'left', ys, z), b = wallPt(room, 'left', ye, z); g.lineBetween(a.x, a.y, b.x, b.y); }
    const arch = [];
    for (let k = 0; k <= 16; k++) {
        const a = Math.PI * k / 16;
        arch.push(wallPt(room, 'left', 4.5 - Math.cos(a) * 2.1, 30 + Math.sin(a) * 50));
    }
    g.fillStyle(0x8a4a34, 1);
    g.fillPoints([wallPt(room, 'left', 2.2, -4), ...arch.map((p, i) => i === 0 ? wallPt(room, 'left', 2.2, 30) : p), wallPt(room, 'left', 6.8, 30), wallPt(room, 'left', 6.8, -4)], true);
    g.fillStyle(0x1e1e24, 1);
    g.fillPoints([wallPt(room, 'left', 2.4, -4), ...arch.map(p => ({ x: p.x, y: p.y + 6 })).slice(1, -1), wallPt(room, 'left', 6.6, -4)], true);
}

function drawParkBackdrop(g, room) {
    const ys = room.y0 - 0.5, ye = room.y0 + room.h - 0.5, xs = room.x0 - 0.5, xe = room.x0 + room.w - 0.5;
    // Trees behind the railings
    for (let t = xs + 0.6; t < xe; t += 1.4) {
        const p = wallPt(room, 'back', t, 70 + Math.sin(t * 3) * 12);
        g.fillStyle(0x4a8a3a, 1); g.fillCircle(p.x, p.y, 24); g.fillStyle(0x5a9a46, 1); g.fillCircle(p.x - 8, p.y - 8, 14);
    }
    wallQuad(g, room, 'back', xs, xe, -4, 40, 0x5a9a46);
    // Iron railings
    g.lineStyle(2, 0x2e2e34, 1);
    for (let t = xs; t <= xe; t += 0.25) { const a = wallPt(room, 'back', t, 0), b = wallPt(room, 'back', t, 52); g.lineBetween(a.x, a.y, b.x, b.y); }
    for (const z of [10, 46]) { const a = wallPt(room, 'back', xs, z), b = wallPt(room, 'back', xe, z); g.lineBetween(a.x, a.y, b.x, b.y); }
    // Left: a tall clipped hedge
    wallQuad(g, room, 'left', ys, ye, -4, 60, 0x3e7a32);
    g.fillStyle(0x4e8a3e, 1);
    for (let t = ys; t < ye; t += 0.5) { const p = wallPt(room, 'left', t + 0.25, 60); g.fillCircle(p.x, p.y, 9); }
}

function drawAirportBackdrop(g, room) {
    const ys = room.y0 - 0.5, ye = room.y0 + room.h - 0.5, xs = room.x0 - 0.5, xe = room.x0 + room.w - 0.5;
    // Control tower at the right end
    const tw = xe - 2.2;
    wallQuad(g, room, 'back', tw, tw + 0.8, 100, 200, 0xd8d8dc);
    wallQuad(g, room, 'back', tw - 0.35, tw + 1.15, 200, 228, 0x3a5a7a);
    wallQuad(g, room, 'back', tw - 0.3, tw + 1.1, 204, 224, 0x8ac8e8);
    wallQuad(g, room, 'back', tw - 0.45, tw + 1.25, 228, 234, 0x6a6a70);
    // Terminal building: glass front
    wallQuad(g, room, 'back', xs, xe, -4, 110, 0xd8d8dc);
    wallQuad(g, room, 'back', xs, xe, 104, 112, 0x6a6a70);
    for (let t = xs + 0.3; t < xe - 0.3; t += 1) {
        wallQuad(g, room, 'back', t, t + 0.85, 20, 96, 0x5a8ab0);
        wallQuad(g, room, 'back', t + 0.05, t + 0.8, 24, 92, 0x9ed0ec);
    }
    wallQuad(g, room, 'back', xs + 6.5, xs + 11.5, 76, 98, 0x2e3a5a);
    // Left: a wire fence with the road behind
    wallQuad(g, room, 'left', ys, ye, -4, 20, 0x7cb85a);
    g.lineStyle(1, 0x8a8a90, 0.9);
    for (let t = ys; t < ye; t += 0.3) {
        const a = wallPt(room, 'left', t, 0), b = wallPt(room, 'left', t + 0.6, 60), c = wallPt(room, 'left', t + 0.6, 0), d = wallPt(room, 'left', t, 60);
        g.lineBetween(a.x, a.y, b.x, b.y); g.lineBetween(c.x, c.y, d.x, d.y);
    }
    g.lineStyle(3, 0x6a6a70, 1);
    for (let t = ys; t <= ye; t += 2) { const a = wallPt(room, 'left', t, 0), b = wallPt(room, 'left', t, 64); g.lineBetween(a.x, a.y, b.x, b.y); }
}

// ---------------------------
// Helpers for drawing on the ground
// ---------------------------
function groundPoly(g, pts, color, alpha = 1) {
    g.fillStyle(color, alpha);
    g.fillPoints(pts.map(([x, y, z]) => { const p = bunnyScreen(x, y); return { x: p.x, y: p.y - (z || 0) }; }), true);
}
function drawTree(scene, x, y, size = 1) {
    const g = scene.add.graphics().setDepth(50 + x + y);
    const p = bunnyScreen(x, y);
    g.fillStyle(0x000000, 0.15); g.fillEllipse(p.x, p.y, 50 * size, 22 * size);
    g.fillStyle(0x7a5232, 1); g.fillRect(p.x - 4 * size, p.y - 40 * size, 8 * size, 40 * size);
    g.lineStyle(1.5, 0x2e2b27, 1); g.strokeRect(p.x - 4 * size, p.y - 40 * size, 8 * size, 40 * size);
    for (const [ox, oy, r, c] of [[0, -62, 26, 0x3e7a32], [-14, -52, 18, 0x4a8a3a], [14, -54, 18, 0x4a8a3a], [-4, -72, 16, 0x5a9a46], [8, -64, 10, 0x6aaa52]]) {
        g.fillStyle(c, 1); g.fillCircle(p.x + ox * size, p.y + oy * size, r * size);
    }
    g.lineStyle(1.5, 0x2e2b27, 0.6); g.strokeCircle(p.x, p.y - 62 * size, 26 * size);
    return g;
}
function drawBench(scene, x, y) {
    const g = scene.add.graphics().setDepth(50 + x + y);
    drawIsoBox(g, x, y, 0.6, 0.18, 4, { left: 0x5a5a60, right: 0x4a4a50, top: 0x6a6a70 }, 0);
    drawIsoBox(g, x, y, 0.6, 0.2, 3, { left: 0xa87a48, right: 0x8f6a42, top: 0xc8945e }, 12);
    drawIsoBox(g, x, y - 0.2, 0.6, 0.04, 12, { left: 0xa87a48, right: 0x8f6a42, top: 0xc8945e }, 16);
    return g;
}
function drawLamp(scene, x, y) {
    const g = scene.add.graphics().setDepth(50 + x + y);
    const p = bunnyScreen(x, y);
    g.fillStyle(0x2e2e34, 1); g.fillRect(p.x - 2, p.y - 96, 4, 96); g.fillRect(p.x - 5, p.y - 4, 10, 4);
    g.fillStyle(0x3a3a40, 1); g.fillTriangle(p.x - 8, p.y - 92, p.x + 8, p.y - 92, p.x, p.y - 104);
    g.fillStyle(0xfff1a8, 1); g.fillRect(p.x - 5, p.y - 92, 10, 5);
    const glow = scene.add.graphics().setDepth(1300);
    glow.fillStyle(0xfff1a8, 0.25); glow.fillCircle(p.x, p.y - 88, 26);
    glow.fillStyle(0xfff1a8, 0.12); glow.fillEllipse(p.x, p.y, 90, 40);
    glow.setVisible(false);
    town.lampGlows.push(glow);
}

// ---------------------------
// Town people (made-up passers-by, drawn like the keeper)
// ---------------------------
const TOWN_PEOPLE_KINDS = 10;
function makeTownPeopleTextures(scene) {
    for (let i = 0; i < TOWN_PEOPLE_KINDS; i++) {
        const d = randomKeeperDesign();
        d.age = [9, 12, 30, 45, 25, 60, 75, 35, 20, 50][i];
        d.look = Math.random() < 0.6 ? 0 : 1;
        d.hat = Math.random() < 0.3 ? 1 + Math.floor(Math.random() * 2) : 0;
        d.top = Math.floor(Math.random() * 4);
        makeKeeperTexture(scene, d, 'townsfolk' + i);
    }
}

class TownPerson {
    constructor(scene, room, path, opts = {}) {
        this.once = opts.once || null;       // walk the path once, then call this
        this.scene = scene; this.room = room; this.path = path; this.i = 1;
        this.gx = path[0].x; this.gy = path[0].y;
        this.sp = opts.speed || 0.022 + Math.random() * 0.01;
        this.face = 1; this.walkT = Math.random() * 4; this.wait = 0; this.axis = 'x';
        const kind = opts.kind != null ? opts.kind : Math.floor(Math.random() * TOWN_PEOPLE_KINDS);
        this.sprite = scene.add.sprite(0, 0, opts.texture || 'townsfolk' + kind, 0).setOrigin(0.5, 1).setScale(opts.scale || 1);
        this.extra = opts.extra ? scene.add.text(0, 0, opts.extra, { fontSize: '13px' }).setOrigin(0.5, 1) : null;
        this.lines = opts.lines || null; this.bubble = null; this.talk = 300 + Math.floor(Math.random() * 900);
        this.place(KEEPER_FRAMES.stand);
    }
    update() {
        let frame = KEEPER_FRAMES.stand;
        const target = this.path[this.i];
        if (this.wait > 0) { this.wait--; frame = target.pose || KEEPER_FRAMES.stand; }
        else if (target.cross && town.light !== 'red') { frame = KEEPER_FRAMES.stand; }   // waits for the green man
        else {
            const dx = target.x - this.gx, dy = target.y - this.gy, sp = this.sp;
            if (Math.abs(dx) < sp && Math.abs(dy) < sp) {
                this.gx = target.x; this.gy = target.y;
                this.wait = target.wait || 0;
                if (this.once && this.i === this.path.length - 1) { const f = this.once; this.once = null; this.done = true; f(); return; }
                this.i = (this.i + 1) % this.path.length;
            } else {
                if (this.axis === 'x' && Math.abs(dx) < sp) this.axis = 'y';
                if (this.axis === 'y' && Math.abs(dy) < sp) this.axis = 'x';
                const mx = this.axis === 'x' ? Math.sign(dx) * sp : 0, my = this.axis === 'y' ? Math.sign(dy) * sp : 0;
                this.gx += mx; this.gy += my;
                if (Math.abs(mx - my) > 0.0001) this.face = mx - my > 0 ? 1 : -1;
                this.walkT += sp * 9;
                frame = Math.floor(this.walkT) % 2 ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.walkB;
            }
        }
        if (this.lines && --this.talk <= 0) {
            this.talk = 900 + Math.floor(Math.random() * 1200);
            if (this.bubble) this.bubble.destroy();
            const said = this.lines[Math.floor(Math.random() * this.lines.length)];
            if (typeof noteTalk === 'function' && this.room === currentRoomKey) noteTalk(this, said);
            this.bubble = this.scene.add.text(0, 0, said, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffdd', padding: { x: 3, y: 2 } })
                .setOrigin(0.5, 1).setDepth(1450);
            this.scene.time.delayedCall(2600, () => { if (this.bubble) { this.bubble.destroy(); this.bubble = null; } });
        }
        this.place(frame);
    }
    place(frame) {
        const s = bunnyScreen(this.gx, this.gy);
        this.sprite.setPosition(s.x, s.y).setFrame(frame).setFlipX(this.face < 0).setDepth(100 + this.gx + this.gy);
        if (this.extra) this.extra.setPosition(s.x - 16 * this.face, s.y + 2).setScale(this.face < 0 ? 1 : -1, 1).setDepth(100 + this.gx + this.gy - 0.01);
        if (this.bubble) this.bubble.setPosition(s.x, s.y - KEEPER_H * this.sprite.scaleY - 4);
    }
}

// ---------------------------
// Cars
// ---------------------------
function drawCar(g, color, dir, bus) {
    g.clear();
    const L = bus ? 1.6 : 0.85, H = bus ? 34 : 13;
    // shadow
    groundPoly(g, [[-L, -0.42], [L, -0.42], [L, 0.42], [-L, 0.42]], 0x000000, 0.25);
    // wheels
    for (const ox of [-L * 0.65, L * 0.65]) {
        const p = bunnyScreen(ox, 0.4);
        g.fillStyle(0x1e1e22, 1); g.fillEllipse(p.x, p.y - 3, 9, 8);
    }
    const P = drawIsoBox(g, 0, 0, L, 0.38, H, { left: color, right: Phaser.Display.Color.IntegerToColor(color).darken(18).color, top: Phaser.Display.Color.IntegerToColor(color).lighten(10).color }, 3);
    if (bus) {
        // windows along the side
        for (let u = -L + 0.2; u < L - 0.3; u += 0.42) groundPoly(g, [[u, 0.38, 20], [u + 0.3, 0.38, 20], [u + 0.3, 0.38, 32], [u, 0.38, 32]], 0xa8d0f0);
        groundPoly(g, [[-L + 0.1, 0.38, 6], [L - 0.1, 0.38, 6], [L - 0.1, 0.38, 9], [-L + 0.1, 0.38, 9]], 0xffffff);
    } else {
        // cabin with windows
        drawIsoBox(g, -0.1 * dir, 0, 0.5, 0.33, 10, { left: 0x9ed0ec, right: 0x7ab0d0, top: Phaser.Display.Color.IntegerToColor(color).lighten(10).color }, 16);
    }
    // headlights at the front, red lights at the back
    const f = bunnyScreen(L * dir, 0.25), b = bunnyScreen(-L * dir, 0.25);
    g.fillStyle(0xfff4b0, 1); g.fillCircle(f.x, f.y - 9, 2.2);
    g.fillStyle(0xd8443a, 1); g.fillCircle(b.x, b.y - 9, 2);
    return P;
}

function makeCar(scene, lane, x, color, bus = false) {
    const dir = lane === 0 ? 1 : -1;
    const g = scene.add.graphics();
    g.noCull = true;
    drawCar(g, color, dir, bus);
    return { g, lane, dir, gx: x, gy: lane === 0 ? 3.75 : 5.35, speed: 0, max: bus ? 0.04 : 0.05 + Math.random() * 0.025, bus, len: bus ? 1.6 : 0.85, stopT: 0, honk: 0 };
}

function updateCars() {
    const T = town, xs = STREET_X0 - 1.5, xe = STREET_X0 + 17;
    for (const c of T.cars) {
        if (c.leo) continue;                 // Leo's car moves itself (updateLeoCar)
        let want = c.max;
        // keep a safe gap to the car in front
        for (const o of T.cars) {
            if (o === c || o.lane !== c.lane) continue;
            const ahead = (o.gx - c.gx) * c.dir;
            if (ahead > 0 && ahead < c.len + o.len + 0.6) want = 0;
        }
        // stop at the crossing when the lights aren't green
        const toLine = (CROSS_X - c.dir * 1.0 - c.gx) * c.dir - c.len;
        if (T.light !== 'green' && toLine > -0.05 && toLine < 0.6) want = 0;
        // the bus stops at the bus stop
        if (c.bus) {
            const stop = STREET_X0 + 12.6;
            if (c.stopT > 0) { c.stopT--; want = 0; }
            else if (!c.stopped && Math.abs(c.gx - stop) < 0.06) { c.stopT = 240; c.stopped = true; want = 0; }
        }
        c.speed += Math.max(-0.006, Math.min(0.0015, want - c.speed));
        c.speed = Math.max(0, c.speed);
        c.gx += c.speed * c.dir;
        if (c.dir > 0 && c.gx > xe) { c.gx = xs; c.stopped = false; }
        if (c.dir < 0 && c.gx < xs) { c.gx = xe; c.stopped = false; }
        const s = bunnyScreen(c.gx, c.gy);
        // fades in out of the tunnel and away at the front edge
        const a = Math.max(0, Math.min(1, (c.gx - c.len - (STREET_X0 - 0.9)) / 1.2, (STREET_X0 + 16.6 - c.gx) / 1.2));
        c.g.setPosition(s.x, s.y).setDepth(100 + c.gx + c.gy).setAlpha(a);
        if (c.speed === 0 && want === 0 && !c.bus && Math.random() < 0.002 && T.light === 'green') {
            const t = c.g.scene.add.text(s.x, s.y - 40, 'beep beep! 🚗', { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffcc', padding: { x: 2, y: 1 } }).setOrigin(0.5).setDepth(1450);
            c.g.scene.tweens.add({ targets: t, y: t.y - 14, alpha: 0, duration: 1200, onComplete: () => t.destroy() });
        }
    }
}

function drawTrafficLight(scene, x, y) {
    const g = scene.add.graphics().setDepth(50 + x + y);
    const p = bunnyScreen(x, y);
    g.fillStyle(0x2e2e34, 1); g.fillRect(p.x - 2, p.y - 70, 4, 70);
    g.fillStyle(0x1e1e22, 1); g.fillRoundedRect(p.x - 6, p.y - 100, 12, 32, 3);
    const lamp = scene.add.graphics().setDepth(50 + x + y + 0.01);
    town.lightLamps.push({ g: lamp, p });
}
function drawLightLamps() {
    for (const { g, p } of town.lightLamps) {
        g.clear();
        const on = { red: 0, amber: 1, green: 2 }[town.light];
        [0xd8443a, 0xf2a83a, 0x3ac85a].forEach((c, i) => {
            g.fillStyle(i === on ? c : 0x3a3a3a, 1); g.fillCircle(p.x, p.y - 94 + i * 10, 3.5);
        });
    }
}

// ---------------------------
// Planes
// ---------------------------
// Project a point of a plane facing (fx, fy): u along, v across, z up
function planeDraw(g, fx, fy, shadow) {
    g.clear();
    const proj = (u, v, z) => { const gx = u * fx - v * fy, gy = u * fy + v * fx; return { x: (gx - gy) * 32, y: (gx + gy) * 16 - (shadow ? 0 : z) }; };
    const depthOf = (u, v) => (u * fx - v * fy) + (u * fy + v * fx);
    const poly = (pts, c, a = 1) => { g.fillStyle(shadow ? 0x000000 : c, shadow ? 0.22 : a); g.fillPoints(pts.map(p => proj(...p)), true); if (!shadow) { g.lineStyle(1.2, 0x2e2b27, 0.8); g.strokePoints(pts.map(p => proj(...p)), true); } };
    const wing = side => poly([[0.5, 0, 14], [-0.3, 0, 14], [-1.0, 2.3 * side, 16], [-0.6, 2.3 * side, 16]], 0xc8ccd4);
    const engine = side => {
        if (shadow) return;
        const p = proj(0.15, 0.9 * side, 9);
        g.fillStyle(0x5a6a7a, 1); g.fillEllipse(p.x, p.y, 12, 9); g.fillStyle(0x2e2e34, 1); g.fillEllipse(p.x + 3 * fx - 3 * fy, p.y, 5, 6);
    };
    const tailPlane = side => poly([[-1.65, 0, 22], [-2.0, 0, 22], [-2.2, 0.9 * side, 24], [-2.0, 0.9 * side, 24]], 0xc8ccd4);
    // Far side first
    const far = depthOf(0, 1) < depthOf(0, -1) ? 1 : -1;
    wing(far); engine(far); tailPlane(far);
    // Fuselage: a fat rounded line
    const a = proj(-2.1, 0, 20), b = proj(1.9, 0, 18);
    if (shadow) { g.lineStyle(14, 0x000000, 0.22); g.lineBetween(a.x, a.y, b.x, b.y); }
    else {
        g.lineStyle(18, 0x2e2b27, 1); g.lineBetween(a.x, a.y, b.x, b.y);
        g.lineStyle(15, 0xf4f4f6, 1); g.lineBetween(a.x, a.y, b.x, b.y);
        g.fillStyle(0xf4f4f6, 1); g.fillCircle(b.x, b.y, 7.5); g.fillCircle(a.x, a.y, 7.5);
        g.lineStyle(1.2, 0x2e2b27, 1); g.strokeCircle(b.x, b.y, 8);
        // blue stripe and windows
        const s0 = proj(-1.9, 0, 15), s1 = proj(1.7, 0, 15);
        g.lineStyle(3, 0x3a7ad8, 1); g.lineBetween(s0.x, s0.y, s1.x, s1.y);
        g.fillStyle(0x2e3a5a, 1);
        for (let u = -1.6; u < 1.5; u += 0.25) { const w = proj(u, 0, 21); g.fillRect(w.x - 1.5, w.y - 1.5, 3, 3); }
        const cockpit = proj(1.85, 0, 22); g.fillStyle(0x2e3a5a, 1); g.fillRect(cockpit.x - 4, cockpit.y - 2, 8, 3);
    }
    // Tail fin
    poly([[-1.55, 0, 22], [-2.15, 0, 22], [-2.35, 0, 50], [-2.05, 0, 50]], 0x3a7ad8);
    wing(-far); engine(-far); tailPlane(-far);
}

function makePlane(scene, x, y, fx, fy) {
    const shadow = scene.add.graphics().setDepth(2); shadow.noCull = true;
    const g = scene.add.graphics(); g.noCull = true;
    g.setScale(PLANE_SCALE); shadow.setScale(PLANE_SCALE);
    const pl = { g, shadow, gx: x, gy: y, z: 0, fx, fy, alpha: 1 };
    planeFace(pl, fx, fy);
    placePlane(pl);
    return pl;
}
function planeFace(pl, fx, fy) {
    pl.fx = fx; pl.fy = fy;
    planeDraw(pl.g, fx, fy, false); planeDraw(pl.shadow, fx, fy, true);
}
function placePlane(pl) {
    const s = bunnyScreen(pl.gx, pl.gy);
    pl.shadow.setPosition(s.x, s.y).setAlpha(pl.z > 0 ? Math.max(0, 1 - pl.z / 120) * pl.alpha : pl.alpha);
    pl.g.setPosition(s.x, s.y - pl.z).setAlpha(pl.alpha).setDepth(pl.z > 30 ? 1300 : 100 + pl.gx + pl.gy + 1);
}

// The big plane's day: board at the gate, push back, taxi, take off over the
// fence, then later another one lands, taxis back in to the gate
const GATE = { x: AIRPORT_X0 + 5, y: 3.4 };
const PLANE_SCALE = 1.5;
function planeScript() {
    const A = AIRPORT_X0;
    return [
        { do: 'wait', t: 700, say: 'GH425 BEACH  BOARDING' },
        { do: 'move', to: { x: A + 5, y: 4.6 }, face: [0, -1], sp: 0.012 },       // push back
        { do: 'move', to: { x: A + 19, y: 4.6 }, face: [1, 0], sp: 0.03 },          // taxi
        { do: 'move', to: { x: A + 19, y: 10.5 }, face: [0, 1], sp: 0.03 },
        { do: 'wait', t: 120, face: [-1, 0], say: 'GH425 BEACH  DEPARTED' },
        { do: 'takeoff' },
        { do: 'wait', t: 900, hidden: true },
        { do: 'land' },
        { do: 'move', to: { x: A + 2, y: 4.6 }, face: [0, -1], sp: 0.03 },
        { do: 'move', to: { x: A + 5, y: 4.6 }, face: [1, 0], sp: 0.025 },
        { do: 'move', to: { x: GATE.x, y: GATE.y }, face: [0, -1], sp: 0.015, say: 'GH425 HOME   ARRIVED' }
    ];
}

function updatePlane() {
    const T = town, pl = T.plane;
    const st = T.planeSteps[T.planeStep];
    const next = () => { T.planeStep = (T.planeStep + 1) % T.planeSteps.length; T.planeT = 0; };
    T.planeT++;
    if (T.planeT === 1) {
        if (st.face) planeFace(pl, st.face[0], st.face[1]);
        if (st.say) airportAnnounce(st.say);
    }
    if (st.do === 'wait') {
        pl.alpha = st.hidden ? 0 : 1;
        if (T.planeT >= st.t) next();
    } else if (st.do === 'move') {
        const dx = st.to.x - pl.gx, dy = st.to.y - pl.gy, sp = st.sp;
        if (Math.abs(dx) <= sp && Math.abs(dy) <= sp) { pl.gx = st.to.x; pl.gy = st.to.y; next(); }
        else { pl.gx += Math.sign(dx) * Math.min(sp, Math.abs(dx)); pl.gy += Math.sign(dy) * Math.min(sp, Math.abs(dy)); }
    } else if (st.do === 'takeoff') {
        // Roll down the runway faster and faster, lift off, climb away over the fence
        const t = T.planeT;
        const v = Math.min(0.16, 0.01 + t * 0.0009);
        pl.gx -= v;
        const lift = AIRPORT_X0 + 11 - pl.gx;
        pl.z = lift > 0 ? lift * lift * 2.2 : 0;
        pl.alpha = Math.max(0, Math.min(1, (pl.gx - (AIRPORT_X0 - 12)) / 6));
        if (pl.alpha <= 0) next();
    } else if (st.do === 'land') {
        // Comes in from the right, high, glides down onto the runway and slows
        if (T.planeT === 1) { planeFace(pl, -1, 0); pl.gx = AIRPORT_X0 + 34; pl.gy = 10.5; pl.z = 150; airportAnnounce('GH425 HOME   LANDING'); }
        const touch = AIRPORT_X0 + 17;
        if (pl.gx > touch) {
            pl.gx -= 0.12;
            pl.z = Math.max(0, (pl.gx - touch) / 17 * 150);
            pl.alpha = Math.min(1, T.planeT / 60);
        } else {
            pl.z = 0;
            const v = Math.max(0.02, 0.12 * (pl.gx - (AIRPORT_X0 + 2)) / 15);
            pl.gx = Math.max(AIRPORT_X0 + 2, pl.gx - v);
            if (pl.gx <= AIRPORT_X0 + 2) { pl.gx = AIRPORT_X0 + 2; next(); }
        }
    }
    placePlane(pl);
}

function airportAnnounce(text) {
    const T = town;
    if (!T.board) return;
    T.board.setText('✈ ' + text);
    if (currentRoomKey === 'airport' && CatSounds.bell) { /* a quiet "ding" would go here */ }
}

// ---------------------------
// Park: ducks on the pond, a fountain and swings
// ---------------------------
const POND = { x: PARK_X0 + 4, y: 9.6, rx: 2.6, ry: 2.0 };
function drawDuck(g, kind) {
    g.clear();
    const s = kind === 'baby' ? 0.6 : 1;
    const body = kind === 'drake' ? 0x8a6a4a : kind === 'baby' ? 0xf2d27a : 0xb8946a;
    g.fillStyle(0x000000, 0.15); g.fillEllipse(0, 1, 20 * s, 6 * s);
    g.fillStyle(body, 1); g.fillEllipse(0, -3 * s, 18 * s, 9 * s);
    g.fillStyle(kind === 'drake' ? 0x2a7a4a : body, 1); g.fillCircle(7 * s, -9 * s, 4.5 * s);
    g.fillStyle(0xf2a83a, 1); g.fillTriangle(10 * s, -10 * s, 15 * s, -8 * s, 10 * s, -7 * s);
    g.fillStyle(0x1e1e22, 1); g.fillCircle(8 * s, -10 * s, 1);
    g.fillStyle(0xffffff, 0.5); g.fillEllipse(-2 * s, -5 * s, 8 * s, 3 * s);
}
function updateDucks() {
    const T = town;
    for (const d of T.ducks) {
        d.a += d.sp;
        const x = POND.x + Math.cos(d.a) * POND.rx * d.r, y = POND.y + Math.sin(d.a) * POND.ry * d.r;
        const s = bunnyScreen(x, y);
        const dsx = s.x - d.g.x;
        d.g.setPosition(s.x, s.y + Math.sin(T.t * 0.08 + d.a * 3) * 0.6).setDepth(60 + x + y);
        if (Math.abs(dsx) > 0.01) d.g.setScale(dsx > 0 ? 1 : -1, 1);
        // little ripples behind
        if (T.t % 40 === d.ripple) {
            const r = d.g.scene.add.ellipse(s.x, s.y + 1, 10, 4).setStrokeStyle(1, 0xffffff, 0.7).setDepth(59 + x + y);
            d.g.scene.tweens.add({ targets: r, scaleX: 2.4, scaleY: 2.4, alpha: 0, duration: 1100, onComplete: () => r.destroy() });
        }
        if (!d.baby && Math.random() < 0.0015) {
            const t = d.g.scene.add.text(s.x, s.y - 16, 'quack!', { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffcc', padding: { x: 2, y: 1 } }).setOrigin(0.5).setDepth(1450);
            d.g.scene.tweens.add({ targets: t, y: t.y - 12, alpha: 0, duration: 1100, onComplete: () => t.destroy() });
        }
    }
}
function updateFountainAndSwings() {
    const T = town, g = T.fountainG;
    g.clear();
    const p = bunnyScreen(T.fountain.x, T.fountain.y);
    for (let k = 0; k < 10; k++) {
        const ph = ((T.t * 0.02) + k / 10) % 1, ang = k / 10 * Math.PI * 2;
        const r = ph * 22, h = 36 + Math.sin(ph * Math.PI) * 26 - ph * 30;
        g.fillStyle(0xbfe6ff, 1 - ph * 0.6);
        g.fillCircle(p.x + Math.cos(ang) * r, p.y - h + Math.sin(ang) * r * 0.5, 2);
    }
    g.fillStyle(0xe8f6ff, 0.9); g.fillRect(p.x - 1.5, p.y - 60, 3, 30);
    // Swings: two seats on chains swaying back and forth (along y)
    const sw = T.swingG; sw.clear();
    T.swings.forEach((s, i) => {
        const ang = Math.sin(T.t * 0.05 + i * 1.7) * s.amp;
        const top = bunnyScreen(s.x, s.y); top.y -= 70;
        const seatG = { x: s.x, y: s.y + Math.sin(ang) * 0.7 };
        const seat = bunnyScreen(seatG.x, seatG.y); seat.y -= 18 + (1 - Math.cos(ang)) * 30;
        sw.lineStyle(1.5, 0x6a6a70, 1); sw.lineBetween(top.x - 6, top.y, seat.x - 6, seat.y); sw.lineBetween(top.x + 6, top.y, seat.x + 6, seat.y);
        sw.fillStyle(0xd8443a, 1); sw.fillRect(seat.x - 8, seat.y - 2, 16, 4);
        if (s.kid) s.kid.setPosition(seat.x, seat.y + 6).setDepth(100 + s.x + s.y + 0.5);
    });
    sw.setDepth(100 + T.swings[0].x + T.swings[0].y + 0.4);
}

// ---------------------------
// Create everything
// ---------------------------
function createTown(scene) {
    town = { scene, cars: [], ducks: [], people: [], lampGlows: [], lightLamps: [], light: 'green', lightT: 0, t: 0 };
    makeTownPeopleTextures(scene);
    const S = STREET_X0, P = PARK_X0, A = AIRPORT_X0;

    // ---- High Street
    const m = scene.add.graphics().setDepth(1);
    const line = (x1, y1, x2, y2, w, c, a = 1) => { const p = bunnyScreen(x1, y1), q = bunnyScreen(x2, y2); m.lineStyle(w, c, a); m.lineBetween(p.x, p.y, q.x, q.y); };
    line(S - 0.5, 2.5, S + 15.5, 2.5, 4, 0xe8e4dc); line(S - 0.5, 6.5, S + 15.5, 6.5, 4, 0xe8e4dc);        // kerbs
    for (let x = S - 0.3; x < S + 15.5; x += 1) if (Math.abs(x + 0.35 - CROSS_X) > 1) line(x, 4.5, x + 0.5, 4.5, 2.5, 0xf4f4f4);   // centre dashes
    for (let y = 2.7; y < 6.4; y += 0.5) groundPoly(m, [[CROSS_X - 0.6, y], [CROSS_X + 0.6, y], [CROSS_X + 0.6, y + 0.26], [CROSS_X - 0.6, y + 0.26]], 0xf4f4f4);  // zebra
    for (const y of [2.55, 6.45]) groundPoly(m, [[CROSS_X - 0.75, y - 0.04], [CROSS_X + 0.75, y - 0.04], [CROSS_X + 0.75, y + 0.04], [CROSS_X - 0.75, y + 0.04]], 0xf2d27a);
    drawTrafficLight(scene, CROSS_X + 0.95, 2.2);
    drawTrafficLight(scene, CROSS_X - 0.95, 6.8);
    for (const x of [S + 2, S + 6, S + 11, S + 14.5]) drawLamp(scene, x, 2.25);
    drawTree(scene, S + 4.5, 8.8, 0.8); drawTree(scene, S + 10, 8.8, 0.8);
    // Bus stop with a bench and a sign
    const bs = scene.add.graphics().setDepth(50 + S + 12.6 + 8.4);
    drawIsoBox(bs, S + 12.6, 8.6, 0.8, 0.05, 50, { left: 0x9ed0ec, right: 0x7ab0d0, top: 0x6a6a70 });
    drawIsoBox(bs, S + 12.6, 8.45, 0.85, 0.3, 4, { left: 0x3a7ad8, right: 0x2a5aa8, top: 0x4a8ae8 }, 50);
    drawBench(scene, S + 12.6, 8.2);
    const sign = bunnyScreen(S + 13.6, 7.6);
    bs.fillStyle(0x2e2e34, 1); bs.fillRect(sign.x - 1.5, sign.y - 60, 3, 60);
    bs.fillStyle(0xd8443a, 1); bs.fillCircle(sign.x, sign.y - 64, 8);
    scene.add.text(sign.x, sign.y - 64, 'BUS', { fontSize: '7px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5).setDepth(51 + S + 13.6 + 7.6);
    // Post box
    const pb = scene.add.graphics().setDepth(50 + S + 3 + 8.3);
    drawIsoBox(pb, S + 3, 8.3, 0.18, 0.18, 30, { left: 0xd8443a, right: 0xb8342a, top: 0xe8544a });
    // Cars and the bus
    const colours = [0xd8443a, 0x3a7ad8, 0xf2d27a, 0x3a9a6a, 0xf4f4f4, 0x8a5ad8];
    town.cars.push(makeCar(scene, 0, S + 1, colours[0]), makeCar(scene, 0, S + 7, colours[1]), makeCar(scene, 0, S + 13, colours[2]));
    town.cars.push(makeCar(scene, 1, S + 3, colours[3]), makeCar(scene, 1, S + 10, colours[4]), makeCar(scene, 1, S + 16, 0xe8544a, true));
    createLeoCar(scene);
    // People on the pavements; some cross at the zebra crossing
    const lines = ['Lovely day! ☀️', 'Is that the adoption centre?', 'I want a kitten! 🐱', 'Running late!', 'Mmm, fresh bread 🥖'];
    town.people.push(
        new TownPerson(scene, 'street', [{ x: S + 0.5, y: 1.3 }, { x: CROSS_X, y: 1.3 }, { x: CROSS_X, y: 2.4, cross: true }, { x: CROSS_X, y: 7.8 }, { x: S + 15, y: 7.8 }, { x: S + 15, y: 8.4 }, { x: S + 0.8, y: 8.4 }, { x: S + 0.8, y: 1.3 }], { lines }),
        new TownPerson(scene, 'street', [{ x: S + 14, y: 1.6 }, { x: S + 2, y: 1.6, wait: 120 }], { lines }),
        new TownPerson(scene, 'street', [{ x: S + 3, y: 8.0 }, { x: S + 12.2, y: 8.0, wait: 300 }, { x: S + 14.5, y: 8.0 }, { x: S + 3, y: 8.0 }], { kind: 6 }),
        new TownPerson(scene, 'street', [{ x: S + 9, y: 1.2 }, { x: S + 15, y: 1.2 }, { x: S + 6, y: 1.2 }], { extra: '🐕', lines: ['Good boy!', 'Walkies! 🐾'] })
    );

    // ---- Park
    for (const [x, y, sz] of [[P + 2, 2, 1.1], [P + 6, 2.5, 0.9], [P + 13.5, 2, 1.2], [P + 14, 10, 1], [P + 1.2, 6.8, 0.8], [P + 10.5, 11.5, 0.9]]) drawTree(scene, x, y, sz);
    drawBench(scene, P + 4.5, 5.2); drawBench(scene, P + 11, 5.2);
    // Pond with rim stones and lily pads
    const pond = scene.add.graphics().setDepth(1);
    const ell = (k, r) => { const pts = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; pts.push([POND.x + Math.cos(a) * POND.rx * k, POND.y + Math.sin(a) * POND.ry * k]); } groundPoly(pond, pts, r); };
    ell(1.08, 0x8a8a80); ell(1.0, 0x4a90c0); ell(0.8, 0x5aa8d8);
    for (const [ox, oy] of [[-1.4, 0.3], [1.2, -0.8], [0.4, 1.2]]) { const p = bunnyScreen(POND.x + ox, POND.y + oy); pond.fillStyle(0x4a9a3a, 1); pond.fillEllipse(p.x, p.y, 12, 6); pond.fillStyle(0xf4b8d8, 1); pond.fillCircle(p.x + 2, p.y - 1, 2); }
    for (const [r, sp, kind, a] of [[0.55, 0.004, 'drake', 0], [0.55, 0.004, 'hen', -0.35], [0.55, 0.004, 'baby', -0.6], [0.55, 0.004, 'baby', -0.75], [0.35, -0.006, 'hen', 2]]) {
        const g = scene.add.graphics(); g.noCull = true; drawDuck(g, kind);
        town.ducks.push({ g, r, sp, a, baby: kind === 'baby', ripple: Math.floor(Math.random() * 40) });
    }
    // Fountain where the paths meet
    town.fountain = { x: P + 8, y: 6 };
    const fg = scene.add.graphics().setDepth(50 + P + 8 + 6);
    const fp = bunnyScreen(P + 8, 6);
    fg.fillStyle(0x9a9a92, 1); fg.fillEllipse(fp.x, fp.y, 64, 30); fg.fillStyle(0x5aa8d8, 1); fg.fillEllipse(fp.x, fp.y - 3, 54, 23);
    fg.lineStyle(1.5, 0x2e2b27, 0.7); fg.strokeEllipse(fp.x, fp.y, 64, 30);
    fg.fillStyle(0xb8b8b0, 1); fg.fillRect(fp.x - 4, fp.y - 32, 8, 30); fg.fillEllipse(fp.x, fp.y - 32, 22, 9);
    town.fountainG = scene.add.graphics().setDepth(51 + P + 8 + 6); town.fountainG.noCull = true;
    // Playground: swing frame, a slide, a sandpit
    const pg = scene.add.graphics().setDepth(50 + P + 12 + 8);
    const legs = (x, y) => { const a = bunnyScreen(x, y - 0.4), b = bunnyScreen(x, y + 0.4), t = bunnyScreen(x, y); pg.lineStyle(4, 0x3a7ad8, 1); pg.lineBetween(a.x, a.y, t.x, t.y - 72); pg.lineBetween(b.x, b.y, t.x, t.y - 72); };
    legs(P + 11, 8.4); legs(P + 13.4, 8.4);
    { const a = bunnyScreen(P + 11, 8.4), b = bunnyScreen(P + 13.4, 8.4); pg.lineStyle(4, 0x3a7ad8, 1); pg.lineBetween(a.x, a.y - 72, b.x, b.y - 72); }
    town.swingG = scene.add.graphics(); town.swingG.noCull = true;
    town.swings = [{ x: P + 11.7, y: 8.4, amp: 0.5 }, { x: P + 12.7, y: 8.4, amp: 0.25 }];
    const kid = scene.add.sprite(0, 0, 'townsfolk0', KEEPER_FRAMES.wave).setOrigin(0.5, 1).setScale(0.8);
    town.swings[0].kid = kid;
    const sl = scene.add.graphics().setDepth(50 + P + 12 + 11.5);
    drawIsoBox(sl, P + 11.2, 11.3, 0.35, 0.35, 40, { left: 0xf2a83a, right: 0xd8943a, top: 0xf2c25a });
    groundPoly(sl, [[P + 11.55, 11.0, 40], [P + 13.4, 11.0, 2], [P + 13.4, 11.6, 2], [P + 11.55, 11.6, 40]], 0xd8443a);
    const sand = scene.add.graphics().setDepth(1);
    groundPoly(sand, [[P + 13.2, 3.8], [P + 14.6, 3.8], [P + 14.6, 5.0], [P + 13.2, 5.0]], 0xe8d8a0);
    // Ice cream cart by the path
    const ic = scene.add.graphics().setDepth(50 + P + 2.8 + 5.1);
    drawIsoBox(ic, P + 2.8, 5.1, 0.55, 0.3, 26, { left: 0xf4f4f6, right: 0xd8d8dc, top: 0xe87ab8 });
    const um = bunnyScreen(P + 2.8, 5.1);
    ic.fillStyle(0x6a6a70, 1); ic.fillRect(um.x - 1, um.y - 70, 2, 44);
    ic.fillStyle(0xe87ab8, 1); ic.fillEllipse(um.x, um.y - 70, 64, 18); ic.fillStyle(0xffffff, 1); ic.fillEllipse(um.x, um.y - 72, 30, 8);
    scene.add.text(um.x, um.y - 22, '🍦', { fontSize: '14px' }).setOrigin(0.5).setDepth(51 + P + 2.8 + 5.1);
    town.people.push(
        new TownPerson(scene, 'park', [{ x: P + 2.2, y: 5.6, wait: 600, pose: KEEPER_FRAMES.stand }, { x: P + 2.2, y: 5.7 }], { speed: 0.001, kind: 7, lines: ['Ice cream! Get your ice cream! 🍦', 'Strawberry or chocolate?'] }),
        new TownPerson(scene, 'park', [{ x: P + 0.5, y: 6 }, { x: P + 15, y: 6 }, { x: P + 8, y: 6 }, { x: P + 8, y: 12 }, { x: P + 8, y: 0.8 }, { x: P + 8, y: 6 }], { speed: 0.055, lines: ['Puff… puff… 🏃', 'Five more laps!'] }),
        new TownPerson(scene, 'park', [{ x: P + 14, y: 6 }, { x: P + 4.5, y: 6 }, { x: P + 4.5, y: 5.55, wait: 500 }, { x: P + 4.5, y: 6 }, { x: P + 1, y: 6 }], { extra: '🐕', lines: ['Look at the ducks! 🦆', 'Sit! Good dog.'] }),
        new TownPerson(scene, 'park', [{ x: P + 6.5, y: 7.4 }, { x: P + 6.5, y: 7.4, wait: 400, pose: KEEPER_FRAMES.crouch }, { x: P + 3, y: 7.6 }, { x: P + 3, y: 7.6, wait: 300, pose: KEEPER_FRAMES.crouch }], { kind: 6, lines: ['Here, ducks! 🍞', 'Quack quack!'] })
    );

    // ---- Airport
    const r = scene.add.graphics().setDepth(1);
    const rl = (x1, y1, x2, y2, w, c) => { const p = bunnyScreen(x1, y1), q = bunnyScreen(x2, y2); r.lineStyle(w, c, 1); r.lineBetween(p.x, p.y, q.x, q.y); };
    for (let x = A + 3.5; x < A + 20; x += 1.2) rl(x, 10.5, x + 0.6, 10.5, 3, 0xf4f4f4);          // runway centre line
    for (let y = 8.9; y < 12.2; y += 0.4) rl(A + 0.3, y, A + 2.2, y, 3, 0xf4f4f4);                 // threshold stripes
    for (let x = A; x < A + 22; x += 1) { const p = bunnyScreen(x, 8.55), q = bunnyScreen(x, 12.45); r.fillStyle(0xf2d27a, 1); r.fillCircle(p.x, p.y, 2); r.fillCircle(q.x, q.y, 2); }
    rl(A + 2, 4.6, A + 19, 4.6, 2, 0xf2d27a); rl(A + 19, 4.6, A + 19, 10.5, 2, 0xf2d27a); rl(A + 2, 4.6, A + 2, 10.5, 2, 0xf2d27a);
    rl(A + 5, 2.8, A + 5, 4.6, 2, 0xf2d27a); rl(A + 12, 2.8, A + 12, 4.6, 2, 0xf2d27a);
    scene.add.text(bunnyScreen(A + 21, 10.5).x, bunnyScreen(A + 21, 10.5).y, '27', { fontSize: '14px', color: '#f4f4f4', fontStyle: 'bold' }).setOrigin(0.5).setDepth(1.5).setAngle(-27);
    // Jet bridges from the terminal to the gates
    for (const gx of [A + 5, A + 12]) {
        const jb = scene.add.graphics().setDepth(50 + gx + 0.5);
        drawIsoBox(jb, gx - 0.6, 0.6, 0.3, 0.5, 18, { left: 0xb8b8bc, right: 0x9a9aa0, top: 0xd8d8dc }, 26);
        const leg = bunnyScreen(gx - 0.6, 0.9); jb.fillStyle(0x6a6a70, 1); jb.fillRect(leg.x - 2, leg.y - 26, 4, 26);
    }
    // Windsock
    const ws = scene.add.graphics().setDepth(50 + A + 21 + 7);
    const wp = bunnyScreen(A + 21, 7);
    ws.fillStyle(0x6a6a70, 1); ws.fillRect(wp.x - 1.5, wp.y - 60, 3, 60);
    for (let k = 0; k < 4; k++) { ws.fillStyle(k % 2 ? 0xffffff : 0xf2a83a, 1); ws.fillRect(wp.x + 2 + k * 7, wp.y - 60 + k, 7, 9 - k); }
    // Departures board (text changes with the plane)
    const bp = wallPt(ROOMS.airport, 'back', A + 8.5, 87);
    town.board = scene.add.text(bp.x, bp.y, '', { fontSize: '9px', color: '#f2d27a', fontFamily: 'monospace' }).setOrigin(0.5).setDepth(12.5).setAngle(26.5);
    const sg = wallPt(ROOMS.airport, 'back', A + 2.5, 106);
    scene.add.text(sg.x, sg.y, '✈ AIRPORT', { fontSize: '13px', color: '#2e3a5a', fontStyle: 'bold' }).setOrigin(0.5).setDepth(12.5).setAngle(26.5);
    // A parked plane at gate 2 and the one that flies
    makePlane(scene, A + 12, 3.4, 0, -1);
    town.plane = makePlane(scene, GATE.x, GATE.y, 0, -1);
    town.planeSteps = planeScript(); town.planeStep = 0; town.planeT = 0;
    // Baggage cart going between the terminal and gate 2
    const cart = scene.add.graphics(); cart.noCull = true;
    drawIsoBox(cart, 0, 0, 0.25, 0.2, 8, { left: 0xf2d27a, right: 0xd8b85a, top: 0xf2e28a }, 3);
    for (let k = 1; k < 3; k++) drawIsoBox(cart, -0.6 * k, 0, 0.22, 0.2, 6, { left: 0x6a6a70, right: 0x5a5a60, top: 0x8a8a90 }, 3);
    for (let k = 1; k < 3; k++) { const p = bunnyScreen(-0.6 * k, 0); cart.fillStyle([0xd8443a, 0x3a7ad8][k - 1], 1); cart.fillRect(p.x - 5, p.y - 16, 10, 7); }
    town.cart = { g: cart, gx: A + 7, gy: 4.0, dir: 1 };
    town.people.push(
        new TownPerson(scene, 'airport', [{ x: A + 0.8, y: 3 }, { x: A + 8, y: 3 }, { x: A + 8, y: 1.2, wait: 200 }, { x: A + 15, y: 1.2 }, { x: A + 15, y: 3 }], { extra: '🧳', lines: ['Holiday time! 🏖️', 'Where is gate 2?'] }),
        new TownPerson(scene, 'airport', [{ x: A + 16, y: 1.5 }, { x: A + 3, y: 1.5, wait: 300 }], { extra: '🧳', lines: ["Don't miss the flight!"] }),
        new TownPerson(scene, 'airport', [{ x: A + 10, y: 5.2 }, { x: A + 10, y: 5.2, wait: 600, pose: KEEPER_FRAMES.wave }, { x: A + 16, y: 5.2 }, { x: A + 16, y: 5.2, wait: 600, pose: KEEPER_FRAMES.wave }], { kind: 9 })
    );
}

function updateTown() {
    const T = town;
    if (!T) return;
    const cur = currentRoomKey;
    const night = typeof keeperNight === 'function' && keeperNight();
    T.people.forEach(p => { const on = p.room === cur; p.sprite.setVisible(on); if (p.extra) p.extra.setVisible(on); if (p.bubble) p.bubble.setVisible(on); });
    if (cur !== 'street') syncLeoCar();
    if (!TOWN_ROOMS.includes(cur)) return;
    T.t++;
    T.lampGlows.forEach(g => g.setVisible(night));
    for (const p of T.people) if (p.room === cur) p.update();
    if (cur === 'street') {
        // Traffic lights: green 10 s, amber 1.5 s, red 6 s (people cross)
        T.lightT++;
        const prev = T.light;
        if (T.light === 'green' && T.lightT > 600) { T.light = 'amber'; T.lightT = 0; }
        else if (T.light === 'amber' && T.lightT > 90) { T.light = 'red'; T.lightT = 0; }
        else if (T.light === 'red' && T.lightT > 360) { T.light = 'green'; T.lightT = 0; }
        if (prev !== T.light || T.t === 1) drawLightLamps();
        updateCars();
        updateLeoCar();
    } else if (cur === 'park') {
        updateDucks();
        updateFountainAndSwings();
    } else if (cur === 'airport') {
        updatePlane();
        const c = T.cart;
        c.gx += 0.02 * c.dir;
        if (c.gx > AIRPORT_X0 + 11) c.dir = -1; if (c.gx < AIRPORT_X0 + 7) c.dir = 1;
        const s = bunnyScreen(c.gx, c.gy);
        c.g.setPosition(s.x, s.y).setScale(c.dir, 1).setDepth(100 + c.gx + c.gy);
    }
}

// ---------------------------
// Leo's car (owner asked: "Leo has a car that he sometimes drives to the shops")
// ---------------------------
// Parked in its own bay on the High Street's front pavement. On a car
// shopping trip (shopTrip.car, shop.js) it's gone; watching the street you
// see Leo walk out, get in, pull out and drive off into the tunnel, and later
// drive back, park and walk home with the bags.
const LEO_BAY = { x: STREET_X0 + 6.2, y: 8.95 };
const LEO_DOOR = { x: STREET_X0 + 5.0, y: 8.35 };
const LEO_PATH_HOME = () => [{ x: STREET_X0 + 0.8, y: 1.3 }, { x: CROSS_X, y: 1.3 }, { x: CROSS_X, y: 2.4, cross: true }, { x: CROSS_X, y: 7.8 }, { x: LEO_DOOR.x, y: 7.8 }, { ...LEO_DOOR }];

function createLeoCar(scene) {
    // The bay: white lines and a sign
    const g = scene.add.graphics().setDepth(1.2);
    for (const dx of [-1.05, 1.05]) groundPoly(g, [[LEO_BAY.x + dx - 0.03, 8.4], [LEO_BAY.x + dx + 0.03, 8.4], [LEO_BAY.x + dx + 0.03, 9.45], [LEO_BAY.x + dx - 0.03, 9.45]], 0xf4f4f4);
    const lp = bunnyScreen(LEO_BAY.x, 9.2);
    scene.add.text(lp.x, lp.y, 'RESIDENT', { fontSize: '8px', color: '#f4f4f4' }).setOrigin(0.5).setDepth(1.3).setAngle(26.5);
    const colour = partnerDesign ? KEEPER_OPTIONS.shirt[partnerDesign.shirt] : 0x8a5ad8;
    const c = makeCar(scene, 99, LEO_BAY.x, colour);
    c.leo = true; c.gy = LEO_BAY.y; c.dir = -1; drawCar(c.g, colour, -1, false);
    c.state = 'parked';
    c.tag = scene.add.text(0, 0, '🚗 Leo', { fontSize: '9px', color: '#ffffff', backgroundColor: '#c0507acc', padding: { x: 2, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    town.cars.push(c);
    town.leoCar = c;
    placeLeoCar();
}

function leoCarWanted() {
    if (typeof hasUnlock === 'function' && !hasUnlock('car')) return 'gone';   // Elly hasn't given them a car yet (unlocks.js)
    if (typeof stellaDrive !== 'undefined' && stellaDrive) return stellaDrive.phase === 'back' ? 'parked' : 'gone';   // the keeper has it (drive.js)
    return typeof shopTrip !== 'undefined' && shopTrip && shopTrip.who === 'p' && shopTrip.car && shopTrip.phase === 'away' ? 'gone' : 'parked';
}

function placeLeoCar() {
    const c = town.leoCar, s = bunnyScreen(c.gx, c.gy);
    const a = c.state === 'gone' ? 0 : Math.max(0, Math.min(1, (c.gx - c.len - (STREET_X0 - 0.9)) / 1.2, (STREET_X0 + 16.6 - c.gx) / 1.2));
    c.g.setPosition(s.x, s.y).setDepth(100 + c.gx + c.gy).setAlpha(a);
    c.tag.setPosition(s.x, s.y - 40).setVisible(c.state === 'parked' && (partnerActive() || (typeof hasUnlock === 'function' && hasUnlock('car'))));
    if (partnerDesign) c.tag.setText(`🚗 ${partnerDesign.name}'s car`);
}

// Not watching the street: the car is simply where it should be
function syncLeoCar() {
    const c = town.leoCar;
    if (!c) return;
    dropLeoWalker();
    c.state = leoCarWanted(); c.lane = 99; c.speed = 0;
    c.gx = LEO_BAY.x; c.gy = LEO_BAY.y;
    placeLeoCar();
}

function dropLeoWalker() {
    const c = town.leoCar, w = c && c.walker;
    if (!w) return;
    w.sprite.destroy(); if (w.extra) w.extra.destroy(); if (w.bubble) w.bubble.destroy(); if (w.tagText) w.tagText.destroy();
    c.walker = null;
}

function leoWalker(path, extra, onDone) {
    const c = town.leoCar;
    c.walker = new TownPerson(town.scene, 'street', path, { texture: 'partnerTex', speed: 0.035, extra, once: () => {
        dropLeoWalker(); onDone();
    } });
}

function updateLeoCar() {
    const c = town.leoCar;
    if (!c) return;
    const want = leoCarWanted();
    if (c.walker) c.walker.update();
    if (c.state === 'parked' && want === 'gone' && !c.walker) {
        // Leo walks out of the adoption centre to his car
        c.state = 'boarding';
        leoWalker(LEO_PATH_HOME(), '🔑', () => { c.state = 'pullout'; });
    } else if (c.state === 'gone' && want === 'parked') {
        // Back from the supermarket: comes up the street
        c.state = 'arriving'; c.lane = 1; c.gy = 5.35; c.gx = STREET_X0 + 17; c.speed = 0.05;
    } else if (c.state === 'pullout') {
        // Wait for a gap in the traffic, then out into the lane
        const busy = town.cars.some(o => !o.leo && o.lane === 1 && o.gx > c.gx - 1.5 && o.gx < c.gx + 3.5);
        if (!busy || c.gy < 6.5) {
            c.gy = Math.max(5.35, c.gy - 0.03);
            if (c.gy <= 5.35) { c.state = 'driving'; c.lane = 1; c.speed = 0; }
        }
    } else if (c.state === 'driving') {
        c.speed = Math.min(0.065, c.speed + 0.0012);
        c.gx -= c.speed;
        if (c.gx < STREET_X0 - 1.5) { c.state = 'gone'; c.lane = 99; }
    } else if (c.state === 'arriving') {
        if (c.gx > LEO_BAY.x) {
            c.speed = Math.max(0.012, Math.min(0.05, (c.gx - LEO_BAY.x) * 0.03));
            c.gx = Math.max(LEO_BAY.x, c.gx - c.speed);
        } else {
            c.lane = 99;
            c.gy = Math.min(LEO_BAY.y, c.gy + 0.03);
            if (c.gy >= LEO_BAY.y) {
                c.state = 'parked'; c.speed = 0;
                // Leo gets out with the shopping and walks home
                leoWalker([{ ...LEO_DOOR }, ...LEO_PATH_HOME().reverse().slice(1), { x: STREET_X0 + 0.2, y: 1 }], '🛍️', () => {});
                if (c.walker) { c.walker.gx = LEO_DOOR.x; c.walker.gy = LEO_DOOR.y; }
            }
        }
    } else if (c.state === 'boarding' && want === 'parked') {
        // The trip ended before he got to the car
        syncLeoCar();
    }
    placeLeoCar();
    if (c.walker && c.walker.sprite) {
        const s = c.walker.sprite;
        if (!c.walker.tagText) c.walker.tagText = town.scene.add.text(0, 0, partnerDesign ? partnerDesign.name : 'Leo', { fontSize: '10px', color: '#ffffff', backgroundColor: '#c0507acc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
        c.walker.tagText.setPosition(s.x, s.y - KEEPER_H * s.scaleY - 2);
    }
}
