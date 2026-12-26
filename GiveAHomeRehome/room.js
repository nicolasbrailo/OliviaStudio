// ===========================
// ROOM CREATION FUNCTIONS
// ===========================

// Draw one room. `room` is an entry of ROOMS (game.js): its floor covers grid
// tiles x0..x0+w-1, y0..y0+h-1, with walls on its back (y0) and left (x0) edges.
function createRoom(scene, room, roomTiles) {
    const { x0, y0, w, h } = room;

    // Draw floor tiles (checkerboard when the room has two floor colours)
    for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
            const pos = ISO.toScreen(x, y);
            const color = room.floorAt ? room.floorAt(x, y) : room.floorColors[(x + y) % room.floorColors.length];

            const floorGraphics = scene.add.graphics();
            floorGraphics.fillStyle(color, 1);
            floorGraphics.beginPath();
            floorGraphics.moveTo(pos.x, pos.y - ISO.TILE_HEIGHT / 2); // Top
            floorGraphics.lineTo(pos.x + ISO.TILE_WIDTH / 2, pos.y); // Right
            floorGraphics.lineTo(pos.x, pos.y + ISO.TILE_HEIGHT / 2); // Bottom
            floorGraphics.lineTo(pos.x - ISO.TILE_WIDTH / 2, pos.y); // Left
            floorGraphics.closePath();
            floorGraphics.fillPath();

            // Add subtle outline for tile separation (none on the lawn)
            if (!room.outdoor) {
                floorGraphics.lineStyle(1, 0xB0A090, 0.3);
                floorGraphics.strokePath();
            }

            floorGraphics.setDepth(0);
            roomTiles.push(floorGraphics);
        }
    }

    if (room.town) {
        drawTownWalls(scene, room);       // town.js
    } else if (room.outdoor) {
        drawGardenWalls(scene, room);
    } else {
        drawWalls(scene, room);
    }

    // Room title above the back corner
    const corner = ISO.toScreen(x0, y0);
    const title = scene.add.text(corner.x, corner.y - 180, room.title, {
        fontSize: '24px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4
    });
    title.setOrigin(0.5);
    title.setDepth(15); // Above walls
    room.titleText = title;

    for (const link of Object.values(room.links)) {
        if (link.kind === 'flap') {
            drawFlap(scene, room, link);
        } else {
            drawDoor(scene, room, link);
        }
    }
}

// Door in the back wall with a mat in front; cats walk onto the mat to go
// to the other room. The door's pieces are kept on link.obj so the room
// transition (game.js) can light it up and swing it open.
const DOOR_HEIGHT = 75;

function drawDoor(scene, room, link) {
    // The door spans one tile along its wall, hinged at one end. `along` runs
    // one tile along the wall from the hinge and `into` one tile into the
    // room (screen space), so the same code draws back-wall and left-wall doors.
    const half = ISO.TILE_WIDTH / 4; // half a tile along the wall
    let hinge, along, into;
    if (link.wall === 'left') {
        // Left wall stands on grid line x = x0 - 0.5
        const gx = room.x0 - 0.5, gy = link.y - 0.5;
        hinge = { x: (gx - gy) * (ISO.TILE_WIDTH / 2), y: (gx + gy) * (ISO.TILE_HEIGHT / 2) };
        along = { x: -2 * half, y: half };
        into = { x: 2 * half, y: half };
    } else {
        const wallPos = ISO.toScreen(link.x, room.y0);
        hinge = { x: wallPos.x - half, y: wallPos.y + 16 - half / 2 };
        along = { x: 2 * half, y: half };
        into = { x: -2 * half, y: half };
    }
    const mid = { x: hinge.x + along.x / 2, y: hinge.y + along.y / 2 };

    // Warm light in the doorway, seen when the door is open
    const glow = scene.add.graphics();
    glow.fillStyle(0xfff1c4, 1);
    glow.beginPath();
    glow.moveTo(hinge.x, hinge.y);
    glow.lineTo(hinge.x + along.x, hinge.y + along.y);
    glow.lineTo(hinge.x + along.x, hinge.y + along.y - DOOR_HEIGHT);
    glow.lineTo(hinge.x, hinge.y - DOOR_HEIGHT);
    glow.closePath();
    glow.fillPath();
    glow.setDepth(10.5); // between the wall and the door panel

    const panel = scene.add.graphics();
    panel.setDepth(11); // just above the wall

    link.obj = { glow, panel, hinge, half, along, into, mat: null, sign: null };
    // Point the camera looks at when focusing on this door
    link.view = { x: mid.x, y: mid.y - DOOR_HEIGHT / 2 };
    drawDoorPanel(link, 0);

    const pos = ISO.toScreen(link.x, link.y);
    const mat = scene.add.graphics();
    mat.fillStyle(0x7a4a2a, 1);
    mat.beginPath();
    mat.moveTo(pos.x, pos.y - ISO.TILE_HEIGHT / 2);
    mat.lineTo(pos.x + ISO.TILE_WIDTH / 2, pos.y);
    mat.lineTo(pos.x, pos.y + ISO.TILE_HEIGHT / 2);
    mat.lineTo(pos.x - ISO.TILE_WIDTH / 2, pos.y);
    mat.closePath();
    mat.fillPath();
    mat.lineStyle(2, 0x4a2a14, 1);
    mat.strokePath();
    mat.setDepth(4);
    link.obj.mat = mat;

    const sign = scene.add.text(mid.x, mid.y - DOOR_HEIGHT - 14, link.label, {
        fontSize: '13px',
        color: '#ffffff',
        backgroundColor: '#4a2a14',
        padding: { x: 5, y: 2 }
    });
    sign.setOrigin(0.5);
    sign.setDepth(16);
    link.obj.sign = sign;
}

// Cat flap low down in the left wall: a framed see-through flap hinged at its
// top edge, with a little mat in front. It swings into the room when a cat
// pushes through (swingLink in game.js) and during the room transition.
const FLAP_W = 0.32; // half its width, in tiles along the wall
const FLAP_H = 24;   // height in pixels

function drawFlap(scene, room, link) {
    // The left wall stands on grid line x = x0 - 0.5
    const wx = room.x0 - 0.5;
    const toS = (gx, gy) => ({
        x: (gx - gy) * (ISO.TILE_WIDTH / 2),
        y: (gx + gy) * (ISO.TILE_HEIGHT / 2)
    });
    const a = toS(wx, link.y - FLAP_W), b = toS(wx, link.y + FLAP_W);
    const lift = 3; // the flap sits just above the floor
    a.y -= lift; b.y -= lift;

    // Daylight (or room light) seen through the open flap
    const glow = scene.add.graphics();
    glow.fillStyle(room.outdoor ? 0xfff1c4 : 0xd8f0ff, 1);
    glow.beginPath();
    glow.moveTo(a.x, a.y);
    glow.lineTo(b.x, b.y);
    glow.lineTo(b.x, b.y - FLAP_H);
    glow.lineTo(a.x, a.y - FLAP_H);
    glow.closePath();
    glow.fillPath();
    glow.setDepth(10.5);

    // Plastic frame around the opening
    const frame = scene.add.graphics();
    const pad = 4;
    const fa = { x: a.x + 7, y: a.y - 3.5 }, fb = { x: b.x - 7, y: b.y + 3.5 }; // a bit wider along the wall
    frame.lineStyle(pad, 0xe8e4da, 1);
    frame.beginPath();
    frame.moveTo(fa.x, fa.y + 2);
    frame.lineTo(fb.x, fb.y + 2);
    frame.lineTo(fb.x, fb.y - FLAP_H - 4);
    frame.lineTo(fa.x, fa.y - FLAP_H - 4);
    frame.closePath();
    frame.strokePath();
    frame.lineStyle(1, 0x2e2b27, 0.6);
    frame.strokePath();
    frame.setDepth(10.6);

    const panel = scene.add.graphics();
    panel.setDepth(11);

    link.obj = { glow, panel, frame, a, b, swing: { open: 0 }, mat: null, sign: null };
    link.view = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - FLAP_H / 2 };
    drawDoorPanel(link, 0);

    // Small mat in front of the flap
    const pos = ISO.toScreen(link.x, link.y);
    const mat = scene.add.graphics();
    mat.fillStyle(room.outdoor ? 0x8a8a80 : 0x7a4a2a, 1);
    mat.beginPath();
    mat.moveTo(pos.x, pos.y - ISO.TILE_HEIGHT / 3);
    mat.lineTo(pos.x + ISO.TILE_WIDTH / 3, pos.y);
    mat.lineTo(pos.x, pos.y + ISO.TILE_HEIGHT / 3);
    mat.lineTo(pos.x - ISO.TILE_WIDTH / 3, pos.y);
    mat.closePath();
    mat.fillPath();
    mat.lineStyle(2, room.outdoor ? 0x5c5c54 : 0x4a2a14, 1);
    mat.strokePath();
    mat.setDepth(4);
    link.obj.mat = mat;

    const sign = scene.add.text(link.view.x, a.y - FLAP_H - 20, link.label, {
        fontSize: '11px',
        color: '#ffffff',
        backgroundColor: '#4a2a14',
        padding: { x: 4, y: 2 }
    });
    sign.setOrigin(0.5);
    sign.setDepth(16);
    link.obj.sign = sign;
}

// Draw the door panel swung open by `open` (0 = closed, 1 = fully open).
// The free edge rotates around the hinge from along the wall towards the
// room, so the door swings inwards towards the viewer.
function drawDoorPanel(link, open) {
    if (link.kind === 'flap') {
        drawFlapPanel(link, open);
        return;
    }
    const { panel, hinge, along, into } = link.obj;
    const angle = open * Math.PI * 0.45; // up to ~80 degrees
    const free = {
        x: hinge.x + Math.cos(angle) * along.x + Math.sin(angle) * into.x,
        y: hinge.y + Math.cos(angle) * along.y + Math.sin(angle) * into.y
    };

    panel.clear();
    panel.fillStyle(open > 0 ? 0x5a361f : 0x6b4226, 1); // a bit darker when swung
    panel.beginPath();
    panel.moveTo(hinge.x, hinge.y);
    panel.lineTo(free.x, free.y);
    panel.lineTo(free.x, free.y - DOOR_HEIGHT);
    panel.lineTo(hinge.x, hinge.y - DOOR_HEIGHT);
    panel.closePath();
    panel.fillPath();
    panel.lineStyle(2, 0x3e2414, 1);
    panel.strokePath();
    // Door knob near the free edge
    panel.fillStyle(0xe0c068, 1);
    panel.fillCircle(free.x + (hinge.x - free.x) * 0.15, free.y + (hinge.y - free.y) * 0.15 - DOOR_HEIGHT / 2, 2);
}

// The cat flap hangs from its top edge; opening swings its bottom edge up and
// out into the room (towards the viewer)
function drawFlapPanel(link, open) {
    const { panel, a, b } = link.obj;
    const angle = open * Math.PI * 0.42;
    // Out of the left wall = grid +x = screen down-right
    const out = { x: 0.89, y: 0.45 };
    const drop = FLAP_H * Math.cos(angle);
    const push = FLAP_H * Math.sin(angle) * 0.8;
    const topA = { x: a.x, y: a.y - FLAP_H }, topB = { x: b.x, y: b.y - FLAP_H };
    const botA = { x: topA.x + out.x * push, y: topA.y + drop + out.y * push };
    const botB = { x: topB.x + out.x * push, y: topB.y + drop + out.y * push };

    panel.clear();
    panel.fillStyle(0xbcd3dc, open > 0 ? 0.95 : 0.85); // smoky see-through plastic
    panel.beginPath();
    panel.moveTo(topA.x, topA.y);
    panel.lineTo(topB.x, topB.y);
    panel.lineTo(botB.x, botB.y);
    panel.lineTo(botA.x, botA.y);
    panel.closePath();
    panel.fillPath();
    panel.lineStyle(1.5, 0x5f7882, 1);
    panel.strokePath();
    // Shine
    panel.lineStyle(1.5, 0xffffff, 0.7);
    panel.lineBetween(topA.x + (botA.x - topA.x) * 0.25 - 3, topA.y + (botA.y - topA.y) * 0.25 + 2,
                      topA.x + (botA.x - topA.x) * 0.7 - 3, topA.y + (botA.y - topA.y) * 0.7 + 2);
    // Hinge bar
    panel.lineStyle(3, 0x8d8a82, 1);
    panel.lineBetween(topA.x, topA.y, topB.x, topB.y);
}

// Lift a door or flap above the black transition overlay (or put it back)
function setDoorSpotlight(link, on) {
    const d = link.obj;
    d.glow.setDepth(on ? 2600 : 10.5);
    if (d.frame) d.frame.setDepth(on ? 2600.5 : 10.6);
    d.panel.setDepth(on ? 2601 : 11);
    d.mat.setDepth(on ? 2600 : 4);
    d.sign.setDepth(on ? 2602 : 16);
}

function drawWalls(scene, room) {
    const { x0, y0, w, h } = room;
    const WALL_HEIGHT = 120;
    const FLOOR_EXTENSION = 16; // Extra pixels to reach down to floor level
    const graphics = scene.add.graphics();

    // Back wall (top) - draw as continuous smooth wall
    const backWallStartPos = ISO.toScreen(x0, y0);
    const backWallEndPos = ISO.toScreen(x0 + w - 1, y0);

    // Back wall main panel - extended to floor
    graphics.fillStyle(room.wallColors.back, 1);
    graphics.beginPath();
    graphics.moveTo(backWallStartPos.x - ISO.TILE_WIDTH / 2, backWallStartPos.y - WALL_HEIGHT);
    graphics.lineTo(backWallEndPos.x + ISO.TILE_WIDTH / 2, backWallEndPos.y - WALL_HEIGHT);
    graphics.lineTo(backWallEndPos.x + ISO.TILE_WIDTH / 2, backWallEndPos.y + FLOOR_EXTENSION);
    graphics.lineTo(backWallStartPos.x - ISO.TILE_WIDTH / 2, backWallStartPos.y + FLOOR_EXTENSION);
    graphics.closePath();
    graphics.fillPath();

    // Back wall gradient overlay for depth
    graphics.fillStyle(0x000000, 0.12);
    graphics.beginPath();
    graphics.moveTo(backWallStartPos.x - ISO.TILE_WIDTH / 2, backWallStartPos.y - WALL_HEIGHT);
    graphics.lineTo(backWallEndPos.x + ISO.TILE_WIDTH / 2, backWallEndPos.y - WALL_HEIGHT);
    graphics.lineTo(backWallEndPos.x + ISO.TILE_WIDTH / 2, backWallEndPos.y - WALL_HEIGHT / 2);
    graphics.lineTo(backWallStartPos.x - ISO.TILE_WIDTH / 2, backWallStartPos.y - WALL_HEIGHT / 2);
    graphics.closePath();
    graphics.fillPath();

    // Left wall - ONE smooth continuous parallelogram
    const leftWallTop = ISO.toScreen(x0, y0);
    const leftWallBottom = ISO.toScreen(x0, y0 + h);

    graphics.fillStyle(room.wallColors.left, 1);
    graphics.beginPath();
    graphics.moveTo(leftWallTop.x - ISO.TILE_WIDTH / 2, leftWallTop.y - WALL_HEIGHT);
    graphics.lineTo(leftWallBottom.x - ISO.TILE_WIDTH / 2, leftWallBottom.y - WALL_HEIGHT);
    graphics.lineTo(leftWallBottom.x - ISO.TILE_WIDTH / 2, leftWallBottom.y + FLOOR_EXTENSION);
    graphics.lineTo(leftWallTop.x - ISO.TILE_WIDTH / 2, leftWallTop.y + FLOOR_EXTENSION);
    graphics.closePath();
    graphics.fillPath();

    // Subtle gradient overlay for depth
    graphics.fillStyle(0x000000, 0.1);
    graphics.beginPath();
    graphics.moveTo(leftWallTop.x - ISO.TILE_WIDTH / 2, leftWallTop.y - WALL_HEIGHT);
    graphics.lineTo(leftWallBottom.x - ISO.TILE_WIDTH / 2, leftWallBottom.y - WALL_HEIGHT);
    graphics.lineTo(leftWallBottom.x - ISO.TILE_WIDTH / 2, leftWallBottom.y - WALL_HEIGHT / 2);
    graphics.lineTo(leftWallTop.x - ISO.TILE_WIDTH / 2, leftWallTop.y - WALL_HEIGHT / 2);
    graphics.closePath();
    graphics.fillPath();

    // Set wall depth (below furniture and cats)
    graphics.setDepth(10);
}

// The garden has the house's brick wall on the left (with the cat flap) and a
// wooden fence along the back
function drawGardenWalls(scene, room) {
    const { x0, y0, w, h } = room;
    const WALL_HEIGHT = 120;
    const FENCE_HEIGHT = 70;
    const FLOOR_EXTENSION = 16;
    const g = scene.add.graphics();
    const backStart = ISO.toScreen(x0, y0);
    const backEnd = ISO.toScreen(x0 + w - 1, y0);
    const leftBottom = ISO.toScreen(x0, y0 + h);
    const L = { x: backStart.x - ISO.TILE_WIDTH / 2, y: backStart.y }; // back corner

    // Sky behind the fence
    g.fillStyle(0xbfe3f5, 1);
    g.beginPath();
    g.moveTo(L.x, L.y - WALL_HEIGHT);
    g.lineTo(backEnd.x + ISO.TILE_WIDTH / 2, backEnd.y - WALL_HEIGHT);
    g.lineTo(backEnd.x + ISO.TILE_WIDTH / 2, backEnd.y - FENCE_HEIGHT);
    g.lineTo(L.x, L.y - FENCE_HEIGHT);
    g.closePath();
    g.fillPath();

    // Fence boards along the back
    const boards = (w) * 3;
    for (let i = 0; i < boards; i++) {
        const t0 = i / boards, t1 = (i + 0.85) / boards;
        const x0s = L.x + (backEnd.x + ISO.TILE_WIDTH / 2 - L.x) * t0;
        const y0s = L.y + (backEnd.y - L.y) * t0;
        const x1s = L.x + (backEnd.x + ISO.TILE_WIDTH / 2 - L.x) * t1;
        const y1s = L.y + (backEnd.y - L.y) * t1;
        const shade = i % 2 ? 0xb5834f : 0xa97a48;
        g.fillStyle(shade, 1);
        g.beginPath();
        g.moveTo(x0s, y0s + FLOOR_EXTENSION);
        g.lineTo(x1s, y1s + FLOOR_EXTENSION);
        g.lineTo(x1s, y1s - FENCE_HEIGHT);
        g.lineTo((x0s + x1s) / 2, (y0s + y1s) / 2 - FENCE_HEIGHT - 6); // pointed top
        g.lineTo(x0s, y0s - FENCE_HEIGHT);
        g.closePath();
        g.fillPath();
        g.lineStyle(1, 0x6e4a26, 0.6);
        g.strokePath();
    }
    // Two rails across the boards
    g.lineStyle(5, 0x8a5e34, 1);
    for (const hgt of [FENCE_HEIGHT * 0.25, FENCE_HEIGHT * 0.75]) {
        g.lineBetween(L.x, L.y - hgt, backEnd.x + ISO.TILE_WIDTH / 2, backEnd.y - hgt);
    }

    // House wall (bricks) on the left
    const LB = { x: leftBottom.x - ISO.TILE_WIDTH / 2, y: leftBottom.y };
    g.fillStyle(room.wallColors.left, 1);
    g.beginPath();
    g.moveTo(L.x, L.y - WALL_HEIGHT);
    g.lineTo(LB.x, LB.y - WALL_HEIGHT);
    g.lineTo(LB.x, LB.y + FLOOR_EXTENSION);
    g.lineTo(L.x, L.y + FLOOR_EXTENSION);
    g.closePath();
    g.fillPath();
    // Mortar lines: courses parallel to the ground, staggered joints
    const along = { x: LB.x - L.x, y: LB.y - L.y };
    const course = 10;
    g.lineStyle(1, 0xe6d3c0, 0.55);
    for (let row = 0, hgt = FLOOR_EXTENSION - 2; hgt > -WALL_HEIGHT; row++, hgt -= course) {
        g.lineBetween(L.x, L.y + hgt, LB.x, LB.y + hgt);
        const bricks = h * 3;
        for (let i = 0; i < bricks; i++) {
            const t = (i + (row % 2) * 0.5) / bricks;
            if (t > 1) continue;
            const x = L.x + along.x * t, y = L.y + along.y * t + hgt;
            g.lineBetween(x, y, x, y - course);
        }
    }
    // A shadow at the top of the wall (the roof overhang)
    g.fillStyle(0x000000, 0.15);
    g.beginPath();
    g.moveTo(L.x, L.y - WALL_HEIGHT);
    g.lineTo(LB.x, LB.y - WALL_HEIGHT);
    g.lineTo(LB.x, LB.y - WALL_HEIGHT + 18);
    g.lineTo(L.x, L.y - WALL_HEIGHT + 18);
    g.closePath();
    g.fillPath();

    g.setDepth(10);
}
