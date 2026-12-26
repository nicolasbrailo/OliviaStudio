// ===========================
// TOOLS AND TOYS INSIDE THE ROOMS
// ===========================
// The owner wanted the broom, the brushes and the toys inside the rooms, not
// in the top bar: tools hang on a wooden rack on one wall (the broom leans
// beside it), toys sit in a wicker basket on the other side of the room. You
// drag them from there, exactly as you dragged them from the top bar: the
// objects carry the same itemType data, so all of ui.js's drag/drop code is
// unchanged. The top bar keeps only the hand (and the cat beds).

const ROOM_ITEM_TYPES = ['mop', 'scoop', 'bell', 'hayTube', 'tennisBall', 'exBall', 'torch', 'brush', 'mister'];

// Per room: what's where. wall 'back' + at = grid x offset, wall 'left' + at
// = grid y offset (like CABINET_SPOTS). Spots miss doors, cabinets and furniture.
const ROOM_ITEM_SPOTS = {
    play:        { tools: { wall: 'back', at: 9.6, items: ['mop', 'scoop'] }, toys: { wall: 'left', at: 6, items: ['bell'] } },
    dining:      { tools: { wall: 'back', at: 7.6, items: ['mop'] }, toys: { wall: 'left', at: 6.3, items: ['bell'] } },
    garden:      { tools: { wall: 'back', at: 3, items: ['mop'] }, toys: { wall: 'left', at: 2.4, items: ['bell'] } },
    bunny:       { toys: { wall: 'back', at: 6, items: ['hayTube'] } },
    bunnyDining: { toys: { wall: 'back', at: 2, items: ['hayTube'] } },
    bunnyGarden: { toys: { wall: 'left', at: 7, items: ['hayTube'] } },
    dogPlay:     { toys: { wall: 'back', at: 11.5, items: ['tennisBall'] } },
    dogDining:   { toys: { wall: 'back', at: 2, items: ['tennisBall'] } },
    dogGarden:   { toys: { wall: 'back', at: 3, items: ['tennisBall'] } },
    smallPlay:   { toys: { wall: 'back', at: 10.5, items: ['exBall'] } },
    smallDining: { toys: { wall: 'back', at: 2, items: ['exBall'] } },
    smallGarden: { toys: { wall: 'back', at: 3, items: ['exBall'] } },
    aquarium:    { tools: { wall: 'left', at: 7.8, items: ['torch'] } },
    barn:        { tools: { wall: 'left', at: 3.95, items: ['brush'] } },
    paddock:     { tools: { wall: 'back', at: 3.5, items: ['brush'] } },
    reptiles:    { tools: { wall: 'left', at: 8, items: ['mister'] } }
};

// Picture for each item where it sits in the room
const ROOM_ITEM_LOOK = {
    mop: { tex: 'roomBroom', scale: 1 },
    scoop: { tex: 'scoopIcon', scale: 0.8 },
    bell: { tex: 'bellToy', scale: 0.9 },
    hayTube: { tex: 'hayTubeIcon', scale: 0.8 },
    tennisBall: { tex: 'tennisBallIcon', scale: 0.55 },
    exBall: { tex: 'exBallIcon', scale: 0.75 },
    torch: { tex: 'aq_torch', scale: 0.75 },
    brush: { tex: 'fm_brush', scale: 0.8 },
    mister: { tex: 're_mister', scale: 0.75 }
};

let roomItems = [];

function makeRoomBroomTexture(scene) {
    if (scene.textures.exists('roomBroom')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    // A long-handled broom, upright (it leans on the wall in the room)
    g.fillStyle(0x2e2b27, 1);
    g.fillRect(13, 2, 6, 44);
    g.fillStyle(0xb07a3a, 1);
    g.fillRect(14, 3, 4, 42);
    g.fillStyle(0xd84a3a, 1);
    g.fillRect(12, 40, 8, 5);              // band
    g.fillStyle(0x2e2b27, 1);
    g.fillTriangle(6, 63, 26, 63, 16, 43);
    g.fillRect(5, 50, 22, 14);
    g.fillStyle(0xe8c45a, 1);              // straw bristles
    g.fillTriangle(8, 62, 24, 62, 16, 45);
    g.fillRect(7, 51, 18, 11);
    g.lineStyle(1, 0xb8922a, 1);
    for (let x = 9; x <= 23; x += 3) g.lineBetween(x, 52, x + (x - 16) * 0.15, 62);
    g.generateTexture('roomBroom', 32, 64);
    g.destroy();
}

// Hide the items that now live in the rooms from the top bar
// (called at the end of createFoodMenu)
function moveToolsIntoRooms() {
    for (const list of [catMenuItems, bunnyMenuItems, dogMenuItems, smallMenuItems, aquaMenuItems, farmMenuItems, reptileMenuItems]) {
        for (let i = list.length - 1; i >= 0; i--) {
            if (!ROOM_ITEM_TYPES.includes(list[i].getData('itemType'))) continue;
            list[i].setVisible(false);
            list[i].disableInteractive();
            list.splice(i, 1);
        }
    }
}

// Floor point just in front of a wall spot, plus "along the wall" and
// "out into the room" screen vectors
function wallSpot(room, wall, at, along = 0) {
    if (wall === 'back') {
        const gx = room.x0 + at + along, gy = room.y0 + 0.3;
        return { gx, gy, p: bunnyScreen(gx, gy), wallP: bunnyScreen(gx, room.y0) };
    }
    const gx = room.x0 + 0.3, gy = room.y0 + at + along;
    return { gx, gy, p: bunnyScreen(gx, gy), wallP: bunnyScreen(room.x0, gy) };
}

function addRoomItem(scene, type, x, y, depth, originY = 1) {
    const look = ROOM_ITEM_LOOK[type];
    const img = scene.add.image(x, y, look.tex);
    img.setOrigin(0.5, originY);
    img.setScale(look.scale);
    img.setDepth(depth);
    img.setInteractive({ draggable: true, useHandCursor: true });
    img.setData('itemType', type);
    img.setData('roomScale', look.scale);
    img.on('pointerover', function() { this.setScale(this.getData('roomScale') * 1.15); });
    img.on('pointerout', function() { this.setScale(this.getData('roomScale')); });
    roomItems.push(img);
    return img;
}

function createRoomTools(scene) {
    makeRoomBroomTexture(scene);
    makeScoopTexture(scene);
    for (const [key, spec] of Object.entries(ROOM_ITEM_SPOTS)) {
        const room = ROOMS[key];
        if (!room) continue;
        if (spec.tools) createToolRack(scene, room, spec.tools);
        if (spec.toys) createToyBasket(scene, room, spec.toys);
    }
}

// A wooden rail with pegs on the wall; the broom leans on the floor beside
// it, everything else hangs from a peg
function createToolRack(scene, room, spot) {
    const hanging = spot.items.filter(t => t !== 'mop');
    const hasBroom = spot.items.includes('mop');
    const g = scene.add.graphics();
    const base = wallSpot(room, spot.wall, spot.at);
    g.setDepth(12);
    const railY = 46; // height of the rail on the wall
    const n = Math.max(1, hanging.length);
    const span = 0.45 * n;
    const ends = [wallSpot(room, spot.wall, spot.at, -span / 2 - 0.15).wallP, wallSpot(room, spot.wall, spot.at, span / 2 + 0.15).wallP];
    if (hanging.length) {
        g.fillStyle(0x2e2b27, 1);
        g.beginPath();
        g.moveTo(ends[0].x, ends[0].y - railY - 3);
        g.lineTo(ends[1].x, ends[1].y - railY - 3);
        g.lineTo(ends[1].x, ends[1].y - railY + 4);
        g.lineTo(ends[0].x, ends[0].y - railY + 4);
        g.closePath();
        g.fillPath();
        g.fillStyle(0x9a6a3a, 1);
        g.beginPath();
        g.moveTo(ends[0].x, ends[0].y - railY - 2);
        g.lineTo(ends[1].x, ends[1].y - railY - 2);
        g.lineTo(ends[1].x, ends[1].y - railY + 3);
        g.lineTo(ends[0].x, ends[0].y - railY + 3);
        g.closePath();
        g.fillPath();
    }
    hanging.forEach((type, i) => {
        const s = wallSpot(room, spot.wall, spot.at, (i - (n - 1) / 2) * 0.45);
        const pegX = s.wallP.x, pegY = s.wallP.y - railY;
        g.fillStyle(0xc8a040, 1);
        g.fillCircle(pegX, pegY, 2);
        // hangs from the peg, flat against the wall
        addRoomItem(scene, type, pegX, pegY - 2, 12.5, 0);
    });
    if (hasBroom) {
        const s = wallSpot(room, spot.wall, spot.at, (spot.wall === 'back' ? -1 : 1) * (span / 2 + 0.45));
        const broom = addRoomItem(scene, 'mop', s.wallP.x, s.wallP.y + 6, 50 + s.gx + s.gy, 1);
        broom.setAngle(spot.wall === 'back' ? 8 : -8); // leaning on the wall
    }
}

// A round wicker basket on the floor with the area's toy poking out
function createToyBasket(scene, room, spot) {
    const s = wallSpot(room, spot.wall, spot.at);
    const { gx, gy } = { gx: s.gx + (spot.wall === 'left' ? 0.3 : 0), gy: s.gy + (spot.wall === 'back' ? 0.3 : 0) };
    const p = bunnyScreen(gx, gy);
    const depth = 50 + gx + gy;
    const back = scene.add.graphics();
    back.setDepth(depth);
    const front = scene.add.graphics();
    front.setDepth(depth + 0.2);
    const W = 40, H = 22, R = 10;
    // inside of the basket (behind the toys)
    back.fillStyle(0x2e2b27, 1);
    back.fillEllipse(p.x, p.y - H, W + 3, R * 2 + 3);
    back.fillStyle(0x6a4a24, 1);
    back.fillEllipse(p.x, p.y - H, W, R * 2);
    // front wall of the basket (in front of the toys), woven
    front.fillStyle(0x2e2b27, 1);
    front.fillRect(p.x - W / 2 - 1.5, p.y - H, W + 3, H);
    front.fillEllipse(p.x, p.y, W + 3, R * 2 + 3);
    front.fillStyle(0xc89a5a, 1);
    front.fillRect(p.x - W / 2, p.y - H, W, H);
    front.fillEllipse(p.x, p.y, W, R * 2);
    front.lineStyle(1, 0x9a6a34, 1);
    for (let i = 1; i < 4; i++) {
        const y = p.y - H + i * (H / 4);
        front.lineBetween(p.x - W / 2, y, p.x + W / 2, y);
    }
    for (let x = -W / 2 + 5; x < W / 2; x += 6) {
        front.lineBetween(p.x + x, p.y - H, p.x + x, p.y - H + (H + Math.sqrt(Math.max(0, 1 - (x / (W / 2)) ** 2)) * R));
    }
    // rim
    front.lineStyle(3, 0x2e2b27, 1);
    front.beginPath();
    front.arc(p.x, p.y - H, W / 2, 0, Math.PI, false);
    front.strokePath();
    front.lineStyle(2, 0xa87a3a, 1);
    front.beginPath();
    front.arc(p.x, p.y - H, W / 2, 0, Math.PI, false);
    front.strokePath();
    spot.items.forEach((type, i) => {
        // the toy pokes out of the top (drawn between the back and the front)
        const img = addRoomItem(scene, type, p.x + (i - (spot.items.length - 1) / 2) * 16, p.y - H + 6, depth + 0.1, 1);
        if (type === 'bell') img.setAngle(-20);
    });
}
