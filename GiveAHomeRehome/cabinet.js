// ===========================
// FOOD CABINETS (in the dining rooms)
// ===========================
// The foods are not in the top menu: each dining room (and the barn,
// paddock, aquarium and reptile house, which have none) has a cupboard against a
// wall (drawn in code, depth like furniture). Click its doors: they swing
// open and a close-up of the open cupboard shows that area's foods on the
// shelves. Drag a food out (the cupboard closes so you can see the room) and
// drop it as before. The shelf icons are the same draggable objects the menu
// used to show (createFoodMenu builds them, cabinetFoods[area] holds them),
// so all the drag-and-drop code in ui.js still applies.

const FOOD_ITEM_TYPES = ['food', 'bunnyFood', 'dogFood', 'smallFood', 'aquaFood', 'farmFood', 'reptFood'];
const cabinetFoods = { cats: [], bunnies: [], dogs: [], small: [], aquarium: [], farm: [], reptiles: [] };
const CABINET_HINT = {
    cats: 'Drag food into the 🍽️ Dining room',
    bunnies: 'Drag food into the bunnies\' 🍽️ Dining room',
    dogs: 'Drag food into the dogs\' 🍽️ Dining room',
    small: 'Drag food into the small pets\' 🍽️ Dining room',
    aquarium: 'Flakes → big tank, sea monkey food → small tank',
    farm: 'Drag food into the barn or the paddock',
    reptiles: 'Crickets → frogs or tarantula, pellets → turtles'
};
// Where each room's cupboard stands: back wall at grid x = x0 + x (centre),
// or left wall at grid y = y0 + y. Picked so they miss doors and furniture.
// Only rooms where food can be put down (owner's choice).
const CABINET_SPOTS = {
    dining: { wall: 'back', at: 2.2 }, bunnyDining: { wall: 'back', at: 6.5 },
    dogDining: { wall: 'back', at: 6.5 }, smallDining: { wall: 'back', at: 6.5 },
    aquarium: { wall: 'left', at: 1.7 }, barn: { wall: 'left', at: 2.6 }, paddock: { wall: 'back', at: 5.5 },
    reptiles: { wall: 'left', at: 2 }
};
let cabinets = [];
let cabinetPanel = null;

// Take the foods out of the top menu (called at the end of createFoodMenu)
function moveFoodsToCabinets() {
    const lists = { cats: catMenuItems, bunnies: bunnyMenuItems, dogs: dogMenuItems, small: smallMenuItems,
        aquarium: aquaMenuItems, farm: farmMenuItems, reptiles: reptileMenuItems };
    for (const [area, list] of Object.entries(lists)) {
        for (let i = list.length - 1; i >= 0; i--) {
            const item = list[i];
            if (!FOOD_ITEM_TYPES.includes(item.getData('itemType'))) continue;
            list.splice(i, 1);
            item.setVisible(false);
            item.setData('menuScale', item.scaleX);
            cabinetFoods[area].unshift(item);
        }
    }
}

function createCabinets(scene) {
    for (const [key, spot] of Object.entries(CABINET_SPOTS)) {
        const room = ROOMS[key];
        if (room) cabinets.push(makeCabinet(scene, room, spot));
    }
}

function makeCabinet(scene, room, spot) {
    const outdoor = !!room.outdoor;
    const C = {
        room: room.key, area: areaOf(room.key), wall: spot.wall, open: false,
        // painted cupboard indoors, a weatherproof wooden store outside
        colors: outdoor ? { left: 0x8a6a42, right: 0x6e5232, top: 0x9a7a52, door: 0x7a5a36, trim: 0x5a4024 }
            : { left: 0xe8dcc4, right: 0xc8b89c, top: 0xf2e8d4, door: 0xdccfb2, trim: 0xa8987c },
        h: 62
    };
    // a: half-size along x, b: half-size along y; the doors are on the face
    // that looks into the room
    if (spot.wall === 'back') { C.gx = room.x0 + spot.at; C.gy = room.y0 + 0.36; C.a = 0.72; C.b = 0.34; }
    else { C.gx = room.x0 + 0.36; C.gy = room.y0 + spot.at; C.a = 0.34; C.b = 0.72; }
    C.g = scene.add.graphics();
    C.g.setDepth(50 + C.gx + C.gy);
    drawCabinet(C);
    // Click the doors (the front of the cupboard)
    const fc = spot.wall === 'back' ? bunnyScreen(C.gx, C.gy + C.b) : bunnyScreen(C.gx + C.a, C.gy);
    C.zone = scene.add.zone(fc.x, fc.y - C.h / 2 - 4, 56, C.h + 14);
    C.zone.setInteractive({ useHandCursor: true });
    C.zone.on('pointerdown', () => {
        if (currentRoomKey === C.room && !roomTransitioning && !cabinetPanel && !keypad) openCabinet(scene, C);
    });
    return C;
}

function drawCabinet(C) {
    const g = C.g, col = C.colors;
    g.clear();
    const P = drawIsoBox(g, C.gx, C.gy, C.a, C.b, C.h, col);
    // Plinth line and a top edge
    const front = C.wall === 'back'
        ? (u, z) => P(C.gx - C.a + u * 2 * C.a, C.gy + C.b, z)   // front = the y+ face
        : (u, z) => P(C.gx + C.a, C.gy + C.b - u * 2 * C.b, z);  // front = the x+ face
    const quad = (pts, fill, alpha = 1) => {
        g.fillStyle(fill, alpha);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        pts.slice(1).forEach(p => g.lineTo(p.x, p.y));
        g.closePath();
        g.fillPath();
        g.lineStyle(1.2, 0x2e2b27, 1);
        g.strokePath();
    };
    quad([front(0, 0), front(1, 0), front(1, 5), front(0, 5)], col.trim);
    if (!C.open) {
        // Two closed doors with knobs
        quad([front(0.05, 7), front(0.495, 7), front(0.495, C.h - 4), front(0.05, C.h - 4)], col.door);
        quad([front(0.505, 7), front(0.95, 7), front(0.95, C.h - 4), front(0.505, C.h - 4)], col.door);
        // Panel insets
        g.lineStyle(1, col.trim, 1);
        for (const [a, b] of [[0.12, 0.43], [0.57, 0.88]]) {
            const pts = [front(a, 13), front(b, 13), front(b, C.h - 10), front(a, C.h - 10)];
            g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.strokePath();
        }
        g.fillStyle(0xc8a040, 1);
        const k1 = front(0.44, C.h / 2 + 2), k2 = front(0.56, C.h / 2 + 2);
        g.fillCircle(k1.x, k1.y, 1.8);
        g.fillCircle(k2.x, k2.y, 1.8);
        g.lineStyle(0.8, 0x2e2b27, 1);
        g.strokeCircle(k1.x, k1.y, 1.8);
        g.strokeCircle(k2.x, k2.y, 1.8);
    } else {
        // Open: dark inside with shelves and a few packets, doors swung out
        quad([front(0.05, 7), front(0.95, 7), front(0.95, C.h - 4), front(0.05, C.h - 4)], 0x4a3a2a);
        for (const z of [24, 42]) {
            const a = front(0.05, z), b = front(0.95, z);
            g.lineStyle(2, col.top, 1);
            g.lineBetween(a.x, a.y, b.x, b.y);
        }
        const packets = [0xd8443a, 0x3a8ad8, 0xf2c23a, 0x4aa04a];
        [[0.2, 8], [0.42, 8], [0.68, 8], [0.3, 26], [0.6, 26], [0.25, 44], [0.7, 44]].forEach(([u, z], i) => {
            const p = front(u, z);
            g.fillStyle(packets[i % 4], 1);
            g.fillRect(p.x - 3, p.y - 12, 7, 12);
        });
        // Door panels sticking out into the room (perpendicular to the front)
        const out = C.wall === 'back' ? (p, d) => ({ x: p.x - d * 32, y: p.y + d * 16 }) : (p, d) => ({ x: p.x + d * 32, y: p.y + d * 16 });
        const hingeL = [front(0.05, 7), front(0.05, C.h - 4)], hingeR = [front(0.95, 7), front(0.95, C.h - 4)];
        quad([hingeL[0], out(hingeL[0], 0.62), out(hingeL[1], 0.62), hingeL[1]], col.door);
        quad([hingeR[0], out(hingeR[0], 0.62), out(hingeR[1], 0.62), hingeR[1]], col.door);
    }
}

// ---------------------------
// The close-up of the open cupboard
// ---------------------------
function openCabinet(scene, C) {
    isCameraDragging = false;
    C.open = true;
    drawCabinet(C);
    if (typeof CatSounds.creak === 'function') CatSounds.creak();
    const objs = [];
    const add = o => { o.setScrollFactor(0); o.setDepth(1900 + objs.length * 0.01); objs.push(o); return o; };
    const cx = 400, cy = 335, W = 300, H = 290;
    const dim = add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.5));
    dim.setInteractive();
    dim.on('pointerdown', () => closeCabinet(scene));
    const g = add(scene.add.graphics());
    const col = C.colors;
    // Body and inside
    g.fillStyle(col.right, 1);
    g.fillRect(cx - W / 2, cy - H / 2, W, H);
    g.fillStyle(0x5a4632, 1);
    g.fillRect(cx - W / 2 + 14, cy - H / 2 + 34, W - 28, H - 48);
    g.fillStyle(0x4a3a28, 1);
    g.fillRect(cx - W / 2 + 14, cy - H / 2 + 34, W - 28, 10);           // shadow under the top
    // Shelves
    const shelfY = [cy - 20, cy + 70];
    shelfY.forEach(y => {
        g.fillStyle(col.top, 1);
        g.fillRect(cx - W / 2 + 14, y, W - 28, 8);
        g.lineStyle(1.5, 0x2e2b27, 1);
        g.strokeRect(cx - W / 2 + 14, y, W - 28, 8);
    });
    g.lineStyle(3, 0x2e2b27, 1);
    g.strokeRect(cx - W / 2, cy - H / 2, W, H);
    g.strokeRect(cx - W / 2 + 14, cy - H / 2 + 34, W - 28, H - 48);
    // Doors swung open (seen at an angle, so narrow), with knobs
    const door = (x, dir) => {
        const pts = [[x, cy - H / 2], [x + dir * 70, cy - H / 2 - 22], [x + dir * 70, cy + H / 2 + 22], [x, cy + H / 2]];
        g.fillStyle(col.door, 1);
        g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fillPath();
        g.lineStyle(3, 0x2e2b27, 1);
        g.strokePath();
        g.lineStyle(2, col.trim, 1);
        g.strokeRect(Math.min(x + dir * 14, x + dir * 56), cy - H / 2 + 10, 42, H - 20);
        g.fillStyle(0xc8a040, 1);
        g.fillCircle(x + dir * 60, cy, 5);
    };
    door(cx - W / 2, -1);
    door(cx + W / 2, 1);
    const title = add(scene.add.text(cx, cy - H / 2 + 17, '🗄️ Food Cabinet', { fontSize: '16px', color: '#2e2b27', fontStyle: 'bold' }));
    title.setOrigin(0.5);
    const hint = add(scene.add.text(cx, cy + H / 2 + 34, CABINET_HINT[C.area], {
        fontSize: '13px', color: '#ffffff', backgroundColor: '#2c3e50', padding: { x: 6, y: 4 }
    }));
    hint.setOrigin(0.5);
    const close = add(scene.add.text(cx + W / 2 - 12, cy - H / 2 + 12, '✕', { fontSize: '16px', color: '#2e2b27', fontStyle: 'bold' }));
    close.setOrigin(0.5);
    close.setInteractive({ useHandCursor: true });
    close.on('pointerdown', () => closeCabinet(scene));
    // The foods, standing on the shelves (up to 3 a shelf)
    const items = cabinetFoods[C.area];
    items.forEach((item, i) => {
        const shelf = Math.floor(i / 3), inRow = Math.min(3, items.length - shelf * 3);
        const x = cx + ((i % 3) - (inRow - 1) / 2) * 82;
        const big = (item.getData('menuScale') || 1) * 1.5;
        item.setData('cabinetScale', big);
        item.setScale(big);
        item.setPosition(x, shelfY[shelf] - item.displayHeight / 2 - 2);
        item.setDepth(1950);
        item.setVisible(true);
        item.off('pointerover').off('pointerout');
        item.on('pointerover', function() { this.setScale(this.getData('cabinetScale') * 1.12); });
        item.on('pointerout', function() { this.setScale(this.getData('cabinetScale')); });
    });
    cabinetPanel = { objs, C, items };
}

function closeCabinet(scene) {
    if (!cabinetPanel) return;
    cabinetPanel.objs.forEach(o => o.destroy());
    cabinetPanel.items.forEach(item => { item.setVisible(false); item.setScale(item.getData('cabinetScale')); });
    const C = cabinetPanel.C;
    cabinetPanel = null;
    // Doors swing shut a moment later
    scene.time.delayedCall(250, () => { C.open = false; drawCabinet(C); });
}

// Picking up a food: shut the close-up so you can see where to drop it
function cabinetDragStart(scene, gameObject) {
    if (cabinetPanel && cabinetPanel.items.includes(gameObject)) {
        cabinetPanel.objs.forEach(o => o.destroy());
        cabinetPanel.items.forEach(item => { if (item !== gameObject) item.setVisible(false); });
        gameObject.setAlpha(0); // stays "visible" so Phaser keeps the drag going
        const C = cabinetPanel.C;
        cabinetPanel.dragging = gameObject;
        cabinetPanel.objs = [];
        scene.time.delayedCall(250, () => { C.open = false; drawCabinet(C); });
    }
}

function cabinetDragEnd(gameObject) {
    if (cabinetPanel && cabinetPanel.dragging === gameObject) {
        cabinetPanel.items.forEach(item => { item.setVisible(false); item.setAlpha(1); item.setScale(item.getData('cabinetScale')); });
        cabinetPanel = null;
    }
}
