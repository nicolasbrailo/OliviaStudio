// ===========================
// 🌙 THE MOON: floaty giant jumps and the secret cheese cave
// ===========================
// From the ideas list ("all"). On the Moon walking is hoppy; 🦘 Jump (button
// or Space) is a GIANT jump (player.z = height in px, vz = speed). Jump into
// the big crater in the Crater field -> the mice's secret cave. The cheese
// itself is the Moon's story (quests.js). updateJump also does the falling
// from the cyber city's ceiling (sneak.js).

const CHEESE_UP = 110, CRATER = { x: 6.5, y: 5.9, r: 1 };
let jumpBtn = null;
const mice = [];

ROOMS.cave = {
    name: '🧀 Secret cheese cave', x0: 440, y0: 0, w: 10, h: 9, space: true,
    floor: [0xf3cf5a, 0xeac34a], wall: 0xd9a93a, edge: 0x9a7020, outdoor: false, links: { forest: { x: 0, y: 4 } }
};
if (planetKey === 'moon') ROOMS.forest.links.cave = { x: 6, y: 5, hidden: true, out: { x: 0, y: 2 } };

function drawCave(scene, R) {
    const g = scene.add.graphics().setDepth(5), w = scene.add.graphics().setDepth(11);
    for (const [x, y, r] of [[2, 6.5, 0.6], [5, 2, 0.8], [8, 7, 0.7], [5.2, 6.2, 0.4], [8.6, 2, 0.5]]) floorSpot(g, R.x0 + x, R.y0 + y, r, 0xd0a030, 0.8);       // cheese holes
    for (const [x, h, r] of [[1.5, 55, 15], [4, 35, 10], [6.4, 60, 18], [8.8, 38, 12]]) { const p = gridToWorld(R.x0 + x, R.y0); w.fillStyle(0xb88a26, 1).fillEllipse(p.x, p.y - h, r * 1.5, r * 2); }
    for (const [y, h, r] of [[1.5, 42, 13], [6.8, 55, 16]]) { const p = gridToWorld(R.x0, R.y0 + y); w.fillStyle(0xa57a1e, 1).fillEllipse(p.x, p.y - h, r * 1.5, r * 2); }
}

function createMoon(scene) {
    jumpBtn = bigButton(scene, 690, 560, '🦘 Jump!', () => moonJump(), { depth: 1500, w: 180, color: 0x6a6fd0 });
    scene.input.keyboard.on('keydown-SPACE', () => { if (jumpBtn.visible) moonJump(); });
    if (planetKey !== 'moon') return;
    const g = scene.add.graphics().setDepth(6), R = ROOMS.forest;
    floorSpot(g, R.x0 + CRATER.x, R.y0 + CRATER.y, CRATER.r * 1.45, 0xc3c7d6); floorSpot(g, R.x0 + CRATER.x, R.y0 + CRATER.y, CRATER.r * 1.15, 0x23263c);
    floorSpot(g, R.x0 + CRATER.x, R.y0 + CRATER.y + 0.15, CRATER.r * 0.75, 0xffd23f, 0.5);                // cheese light from below
    for (const [x, y] of [[4, 6], [6, 3.5], [8, 2.5]]) {
        const M = cityThing(scene, { room: 'cave', x, y }, 40, 50, { name: 'mouse' + x, voice: { v: 'lessac', rate: 1.45 }, t: x * 40, said: false });
        M.g = scene.add.graphics(); drawBuddy(M.g, 'moon'); M.sprite.add(M.g.setScale(0.8));
        mice.push(M);
    }
}

function lowGravity() { return planetKey === 'moon' && ['crash', 'forest', 'beach', 'town', 'cave'].includes(player.room); }
function moonJump() {
    if (frozen() || !lowGravity() || player.z > 15) return;
    player.vz = 5.2; player.idle = 0; player.big = true;
    Sounds.pulley(-1);
}

// Height off the floor, each frame (from updatePlayer)
function updateJump(scene, moving) {
    const P = player, low = lowGravity();
    if (P.mag) return;                                       // the magnet decides (sneak.js)
    if (P.z <= 0 && P.vz <= 0) { P.z = 0; P.vz = low && moving ? 1.3 : 0; if (!P.vz) return; }
    P.z += P.vz;
    P.vz -= low ? 0.07 : 0.4;
    if (P.z > 0) return;
    P.z = 0; P.vz = 0;
    if (!P.big) return;
    P.big = false;
    Sounds.pop();
    if (P.room === 'forest' && planetKey === 'moon' && Math.hypot(P.gx - ROOMS.forest.x0 - CRATER.x, P.gy - CRATER.y) < CRATER.r + 0.5) {
        Sounds.fall();
        goToRoom(scene, 'cave');
        P.z = 260; P.vz = 0;                                 // falling in
        say(P, 'Wow! A secret cheese cave!', 3000);
    }
}

function updateMoon(scene) {
    jumpBtn.setVisible(lowGravity() && !photoing);
    if (planetKey !== 'moon') return;
    if (player.room === 'forest' && player.z < 20 && player.idle < AUTOPILOT_AFTER) {
        const near = Math.hypot(player.gx - ROOMS.forest.x0 - CRATER.x, player.gy - CRATER.y) < CRATER.r;
        if (near && !updateMoon.near) say(player, 'I smell cheese down there! I need a BIG jump!', 2800);
        updateMoon.near = near;
    }
    for (const M of mice) {
        updateBubble(M);
        if (player.room !== 'cave') { M.said = false; continue; }
        M.t++;
        M.g.y = -Math.abs(Math.sin(M.t * 0.07)) * 12;
        if (!M.said && Math.hypot(M.gx - player.gx, M.gy - player.gy) < 1.4) { M.said = true; say(M, ['Squeak! Who told you about our cave?', 'Cheese! Cheese! Cheese!', 'You jump like a mouse!'][mice.indexOf(M)], 2600); }
    }
}
