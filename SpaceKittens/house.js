// ===========================
// ⭐ STARS, 🛒 THE SHOP and 🏠 YOUR HOUSE
// ===========================
// Stars: +1 for pieces, robots, hats; more from flying, cooking and racing.
// The shop (🛒 on the right) sells ship colours, toys and furniture. Things
// for the house appear inside it (walk onto the mat on the home planet):
// drag them where you like; 🎨 changes the walls. All of it survives a new
// game: stores 'stars', 'owned', 'ship', 'decor' { id: {x, y} }, 'wall'.

const SHIPS = { purple: [0x7a58c8, 0xb79cf5], red: [0xc23a3a, 0xff8a7a], green: [0x2f9a5a, 0x8ff0a8], pink: [0xd6458f, 0xffb0dc], gold: [0xc9951a, 0xffe27a] };
const SHOP = [
    ['ship:purple', '🟣', 'Purple ship', 0], ['ship:red', '🔴', 'Red ship', 3], ['ship:green', '🟢', 'Green ship', 3], ['ship:pink', '🌸', 'Pink ship', 3],
    ['ship:gold', '🟡', 'Gold ship', 8], ['yarn', '🧶', 'Yarn', 1], ['ball', '⚽', 'Ball', 1], ['teddy', '🧸', 'Teddy', 2],
    ['plant', '🪴', 'Plant', 2], ['fish', '🐠', 'Fish', 2], ['sofa', '🛋️', 'Sofa', 3], ['bed', '🛏️', 'Bed', 3],
    ['tv', '📺', 'TV', 3], ['cake', '🎂', 'Cake', 2], ['tree', '🎄', 'Tree', 4], ['rocket', '🚀', 'Rocket', 5]
];
const WALLS = [[0xffb8dc, 0xffe3f1, 0xffd6ea], [0xa8d8ff, 0xe3f3ff, 0xd2eaff], [0xc4b0f5, 0xece4ff, 0xe0d4ff], [0xa8e6b8, 0xe4f9e8, 0xd4f2da], [0xffd98a, 0xfff4d6, 0xffebbf], [0x3a3560, 0x5a5488, 0x524c7e]];
let stars = store.get('stars', 3), owned = store.get('owned', ['ship:purple']), decor = store.get('decor', {});
let starText = null, menuOpen = false, houseG = null, wallBtn = null;
const decorThings = {};

function shipColours() { return SHIPS[store.get('ship', 'purple')] || SHIPS.purple; }

function addStars(n, x, y) {
    stars = Math.max(0, stars + n);
    store.set('stars', stars);
    if (starText) starText.setText(`⭐ ${stars}`);
    if (n > 0 && starText) { Sounds.coin(); if (x !== undefined) floatText(starText.scene, x, y, `+${n} ⭐`); }
}

// A full-screen menu. menuOpen freezes the game (frozen()). Returns helpers.
function openPanel(scene, title, D = 3600) {
    menuOpen = true;
    player.path = [];
    const bits = [], P = { open: true };
    P.add = o => { o.setScrollFactor(0); if (o.depth < D) o.setDepth(D + 1); bits.push(o); return o; };
    P.text = (x, y, t, size = '20px') => P.add(scene.add.text(x, y, t, { fontSize: size, color: '#fff', fontStyle: 'bold', align: 'center' }).setOrigin(0.5));
    P.button = (x, y, label, fn, o = {}) => { const b = bigButton(scene, x, y, label, fn, { depth: D + 2, ...o }); bits.push(b); return b; };
    P.close = () => { if (!P.open) return; P.open = false; bits.forEach(b => { scene.tweens.killTweensOf(b); b.destroy(); }); menuOpen = false; if (P.onClose) P.onClose(); };
    P.add(dimScreen(scene, D, 0.93));
    P.text(400, 42, title, '32px').setColor('#ffe066');
    P.button(745, 42, '✖', P.close, { w: 60, h: 50, color: 0xc0566a });
    return P;
}

function openShop(scene) {
    const P = openPanel(scene, '🛒 Star shop'), count = P.text(110, 42, '', '26px'), note = P.text(400, 565, 'Click something to buy it!', '20px');
    const cards = SHOP.map(([id, icon, name, cost], i) => {
        const x = 145 + (i % 4) * 170, y = 145 + Math.floor(i / 4) * 112;
        const b = P.button(x, y, '', () => buy(id, icon, name, cost), { w: 156, h: 100, color: 0x3d4a78 });
        b.label.setPosition(0, 32).setFontSize(15);
        b.add(scene.add.text(0, -14, icon, { fontSize: '36px' }).setOrigin(0.5));
        return { id, cost, b };
    });
    const show = () => {
        count.setText(`⭐ ${stars}`);
        for (const c of cards) {
            const mine = owned.includes(c.id), ship = c.id.startsWith('ship:');
            c.b.label.setText(!mine ? `${c.cost} ⭐` : ship ? (c.id === 'ship:' + store.get('ship', 'purple') ? '✔ Flying it' : 'Use it') : '🏠 Yours');
        }
    };
    const buy = (id, icon, name, cost) => {
        const ship = id.startsWith('ship:');
        if (!owned.includes(id)) {
            if (stars < cost) { note.setText(`You need ${cost - stars} more ⭐ for that!`); return; }
            addStars(-cost);
            owned.push(id);
            store.set('owned', owned);
            Sounds.cheer();
            note.setText(ship ? `${name}! Your ship looks great!` : `${icon} is in your house on the home planet!`);
            if (!ship) makeDecor(scene, id);
        } else note.setText(ship ? `Now you fly the ${name.toLowerCase()}!` : `${icon} is waiting in your house!`);
        if (ship) { store.set('ship', id.slice(5)); paintShip(earthShip); }
        show();
    };
    show();
}

function createHouse(scene) {
    starText = scene.add.text(14, 64, `⭐ ${stars}`, { fontSize: '20px', color: '#fff', fontStyle: 'bold', backgroundColor: '#2c3e50dd', padding: { x: 10, y: 5 } }).setScrollFactor(0).setDepth(1500);
    iconButton(scene, 768, 92, '🛒', () => { if (!frozen() && !eaten) openShop(scene); });
    houseG = scene.add.graphics().setDepth(12);
    houseG.floor = scene.add.graphics().setDepth(4);
    paintHouse();
    wallBtn = bigButton(scene, 690, 560, '🎨 Walls', () => { if (frozen()) return; const k = (store.get('wall', 0) + 1) % WALLS.length; store.set('wall', k); paintHouse(); homeEdit({ wall: k }); }, { depth: 1500, w: 180, color: 0xe0609f });
    for (const id of owned) if (!id.startsWith('ship:')) makeDecor(scene, id);
}

function paintHouse() { houseG.clear(); houseG.floor.clear(); paintFloor(ROOMS.house); paintFloor(ROOMS.upstairs); }
function paintFloor(R) {
    const [wall, f1, f2] = WALLS[store.get('wall', 0)] || WALLS[0], W = 90;
    const p = (x, y, h = 0) => { const q = gridToWorld(R.x0 + x, R.y0 + y); return { x: q.x, y: q.y - h }; };
    for (let x = 0; x < R.w; x++) for (let y = 0; y < R.h; y++) {
        if (Object.values(R.links).some(L => x === L.x && y === L.y)) continue;
        houseG.floor.fillStyle((x + y) % 2 ? f1 : f2, 1); tilePoly(houseG.floor, R.x0 + x, R.y0 + y);
    }
    houseG.fillStyle(wall, 1).fillPoints([p(0, 0), p(R.w, 0), p(R.w, 0, W), p(0, 0, W)], true);
    houseG.fillStyle(Phaser.Display.Color.ValueToColor(wall).darken(10).color, 1).fillPoints([p(0, 0), p(0, R.h), p(0, R.h, W), p(0, 0, W)], true);
    for (let x = 2.5; x < R.w - 1; x += 4) {                          // paw prints on the wall
        const c = p(x, 0, 50);
        houseG.fillStyle(0xffffff, 0.75).fillEllipse(c.x, c.y + 5, 20, 16);
        for (const [dx, dy] of [[-11, -6], [-4, -12], [4, -12], [11, -6]]) houseG.fillCircle(c.x + dx, c.y + dy, 4);
    }
    const a = p(0, 4.5, 50);                               // a round window
    houseG.fillStyle(0xffffff, 1).fillCircle(a.x, a.y, 25).fillStyle(0x14123a, 1).fillCircle(a.x, a.y, 20);
    houseG.fillStyle(0xffe9a8, 1).fillCircle(a.x - 7, a.y - 6, 2).fillCircle(a.x + 6, a.y + 3, 2.5).fillCircle(a.x + 3, a.y - 11, 1.5);
}

// Something in the house: drag it about, or click it to play
function makeDecor(scene, id) {
    if (decorThings[id]) return;
    const R = ROOMS.house, icon = SHOP.find(s => s[0] === id)[1], i = SHOP.findIndex(s => s[0] === id);
    const toy = ['yarn', 'ball', 'teddy'].includes(id);
    if (!decor[id]) { decor[id] = { x: 1.5 + (i % 4) * 2, y: 1.3 + (Math.floor(i / 4) - 1) * 2 }; store.set('decor', decor); }
    const s = decorThings[id] = scene.add.text(0, 0, icon, { fontSize: toy ? '34px' : '58px' }).setOrigin(0.5, 0.85);
    const put = () => { const D = decor[id], p = gridToWorld(R.x0 + D.x, R.y0 + D.y); s.setPosition(p.x, p.y).setDepth(100 + D.x + D.y); };
    put(); s.put = put;
    s.setInteractive({ draggable: true, useHandCursor: true });
    s.on('pointerdown', (p, lx, ly, e) => e.stopPropagation());
    s.on('drag', (p, x, y) => { if (!frozen()) { s.moved = true; s.setPosition(x, y).setDepth(1440); } });
    s.on('dragend', () => {
        const g = worldToGrid(s.x, s.y);
        moveDecor(id, g.x - R.x0, g.y - R.y0);             // homes.js
        homeEdit({ id, x: decor[id].x, y: decor[id].y });
        Sounds.pop();
    });
    s.on('pointerup', () => {
        if (s.moved) { s.moved = false; return; }
        if (frozen()) return;
        Sounds.pop();
        scene.tweens.add({ targets: s, scale: 1.25, angle: toy ? 360 : 0, duration: 220, yoyo: true, onComplete: () => s.setAngle(0).setScale(1) });
        player.waveT = 40;
        say(player, { yarn: 'Yarn! My favourite!', ball: 'Goal!', teddy: 'Cuddle time!', cake: 'Yum yum!', tv: 'Ooh, space cartoons!', bed: 'So cosy!', fish: 'Hello, little fish!' }[id] || 'I love my house!', 2000);
    });
}

function updateHouse(scene) {
    if (player.room === 'home') showAgain(scene);           // also when the game was loaded inside the house
    wallBtn.setVisible(inHouse() && !photoing);
    if (againBtn) againBtn.setVisible(player.room === 'home' && !photoing);
}
