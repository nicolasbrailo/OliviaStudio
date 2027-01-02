// ===========================
// THE PLAYER: a space alien kitten (click the floor or arrow keys / WASD to walk)
// ===========================
// Walks ONE grid axis at a time (all of x, then all of y), i.e. along the
// floor's diagonals: moving straight at a target slides characters up/down the
// screen, which looked like "walking sideways".
// Walking onto a door mat takes you to the other room (goToRoom).
// 🤖 Autopilot (owner liked it in the last game): On = after a while with no
// input the character does things by herself; Off = she only moves when you
// move her. Saved as store 'autopilot'.

const PLAYER_SPEED = 0.06;            // tiles per frame
const AUTOPILOT_AFTER = 60 * 20;      // frames without input (~20 s)
let player = null, keys = null, autopilotOn = store.get('autopilot', true), autopilotBtn = null;

function createPlayer(scene) {
    const saved = store.get('player', null);
    const mine = store.get('kitten', null) || saved || {};           // your own design (design.js)
    const look = mine.look || { fur: '#b58cf0', light: '#eadcff', glow: '#7dffb0', spots: '#8f63d6' };
    makeKittenTexture(scene, 'playerTex', look);
    makeKittenTexture(scene, 'playerCyber', neonLook(look));
    makeKittenTexture(scene, 'playerRobot', { ...look, robot: true });
    const room = (saved && ROOMS[saved.room] && (planetKey === 'earth' || !EARTH_ONLY.includes(saved.room))) ? saved.room : 'crash', R = ROOMS[room];
    player = {
        name: mine.name || 'Pip', voice: { v: 'amy', rate: 1.3 }, look, room,
        gx: R.x0 + (R.spawn ? R.spawn.x : 5), gy: R.y0 + (R.spawn ? R.spawn.y : 5), path: [], idle: 0, walkT: 0, aiT: 120,
        z: 0, vz: 0, up: false, mag: null, dis: null,         // height off the floor (moon.js), magnet paws and disguise (sneak.js)
        sprite: scene.add.sprite(0, 0, 'playerTex', FRAME.STAND).setOrigin(0.5, 0.95).setScale(2)
    };
    player.shadow = scene.add.ellipse(0, 0, 40, 15, 0x000000, 0.3).setVisible(false);
    wearRoomLook();
    player.sprite.setInteractive({ useHandCursor: true });
    player.sprite.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); if (!frozen()) waveHello(); });

    keys = scene.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE');
    scene.input.on('pointerdown', p => {
        if (frozen() || p.button !== 0) return;
        const w = scene.cameras.main.getWorldPoint(p.x, p.y), g = worldToGrid(w.x, w.y + (player.up ? CEILING : 0));
        if (!inRoom(player.room, g.x, g.y)) return;
        steerTo(g.x, g.y);
    });

    autopilotBtn = scene.add.text(14, 586, '', { fontSize: '15px', color: '#fff', padding: { x: 10, y: 8 } })
        .setOrigin(0, 1).setScrollFactor(0).setDepth(1500).setInteractive({ useHandCursor: true });
    autopilotBtn.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); setAutopilot(!autopilotOn); });
    setAutopilot(autopilotOn);
}

function setAutopilot(on) {
    autopilotOn = on;
    store.set('autopilot', on);
    autopilotBtn.setText(`🤖 Autopilot: ${on ? 'On' : 'Off'}`).setBackgroundColor(on ? '#3a9a5acc' : '#6a6a78cc');
}

// Plan an x-then-y path to a grid spot (clamped inside the room)
function walkTo(tx, ty) {
    const R = ROOMS[player.room];
    tx = Phaser.Math.Clamp(tx, R.x0 + 0.3, R.x0 + R.w - 0.7);
    ty = Phaser.Math.Clamp(ty, R.y0 + 0.3, R.y0 + R.h - 0.7);
    player.path = [{ x: tx, y: player.gy }, { x: tx, y: ty }];
}

// The same, when the PLAYER asked for it (not the autopilot)
function steerTo(tx, ty) { walkTo(tx, ty); player.idle = 0; }

function waveHello() {
    player.waveT = 60;
    say(player, `Meow! I am ${player.name}! 👋`);
    Sounds.meow(1);
}

function savePlayer() { savePlayerAs(player.room); }
function savePlayerAs(room) { store.set('player', { name: player.name, look: player.look, room }); }

function wearRoomLook() { player.sprite.setTexture(player.dis ? 'playerRobot' : ROOMS[player.room].cyber ? 'playerCyber' : 'playerTex', FRAME.STAND); }

// Put the kitten somewhere straight away (room grid x, y)
function placeInRoom(room, x, y) {
    player.room = room; currentRoomKey = room; player.roomSince = Date.now();
    dropOff();                                               // sneak.js: feet back on the floor
    player.gx = ROOMS[room].x0 + x; player.gy = ROOMS[room].y0 + y;
    player.path = [];
    wearRoomLook();
    savePlayer();
}

const R0 = () => ROOMS[player.room];
function updatePlayer(scene) {
    const P = player, s = P.sprite, SPEED = PLAYER_SPEED * spellSpeed() * (R0().big ? WALK : 1) * (P.dis ? 0.6 : P.z > 20 && !P.up ? 1.7 : 1);      // sneaky: slow; a moon jump: far
    // keyboard: one grid axis per key
    let kx = 0, ky = 0;
    if (!titleOpen) {
        if (keys.RIGHT.isDown || keys.D.isDown) kx = 1; else if (keys.LEFT.isDown || keys.A.isDown) kx = -1;
        else if (keys.DOWN.isDown || keys.S.isDown) ky = 1; else if (keys.UP.isDown || keys.W.isDown) ky = -1;
    }
    if (kx || ky) { P.path = [{ x: P.gx + kx * 0.5, y: P.gy + ky * 0.5 }]; P.idle = 0; }

    // autopilot: wander now and then when nobody moves her
    P.idle++;
    if (autopilotOn && P.idle > AUTOPILOT_AFTER && !P.path.length && --P.aiT <= 0) {
        const R = ROOMS[P.room];
        walkTo(R.x0 + 1 + Math.random() * (R.w - 2), R.y0 + 1 + Math.random() * (R.h - 2));
        P.aiT = 180 + Math.random() * 300;
        if (Math.random() < 0.3) say(P, Phaser.Utils.Array.GetRandom(P.room === 'home' ? ['Home sweet home!', 'I love my planet!', 'It is so good to be home!', 'No more crashing today!'] : inHouse() ? ['So cosy in here!', 'I love my house!', 'Where shall I put the sofa?'] : ['What a strange place!', 'I miss my home planet.', 'Which way is home?']));
    }

    // follow the path
    let moving = false;
    if (P.path.length) {
        const t = P.path[0], dx = t.x - P.gx, dy = t.y - P.gy, d = Math.hypot(dx, dy);
        if (d < SPEED) { P.gx = t.x; P.gy = t.y; P.path.shift(); }
        else { P.gx += dx / d * SPEED; P.gy += dy / d * SPEED; faceTowards(s, dx, dy); moving = true; }
        const R = ROOMS[P.room];
        P.gx = Phaser.Math.Clamp(P.gx, R.x0 + 0.2, R.x0 + R.w - 0.2);
        P.gy = Phaser.Math.Clamp(P.gy, R.y0 + 0.2, R.y0 + R.h - 0.2);
        // door mats
        if (P.z < 20 && !P.mag) for (const [to, L] of Object.entries(R.links)) {
            if (!L.hidden && Math.floor(P.gx) === R.x0 + L.x && Math.floor(P.gy) === R.y0 + L.y && mayGo(scene, to)) { goToRoom(scene, to); return; }
        }
    }
    P.walkT = moving ? P.walkT + 1 : 0;
    s.setFrame(P.waveT > 0 ? FRAME.WAVE : moving ? (Math.floor(P.walkT / 8) % 2 ? FRAME.WALK_A : FRAME.WALK_B) : FRAME.STAND);
    if (P.waveT > 0) P.waveT--;
    updateMagnet(scene);
    updateJump(scene, moving);
    const w = gridToWorld(P.gx, P.gy);
    P.shadow.setPosition(w.x, w.y).setVisible(P.z > 3).setDepth(99);
    s.setPosition(w.x, w.y - P.z).setDepth(P.up ? 1395 : 100 + P.gx - ROOMS[P.room].x0 + P.gy - ROOMS[P.room].y0);
    updateBubble(P);
}

// Go through a door into another room
function goToRoom(scene, to) {
    const from = player.room, back = ROOMS[to].links[from], R = ROOMS[to];
    // come out one step inside from the other place's mat
    const out = back.out || {};                // mats in the middle of a room say which way is out
    const dx = out.x !== undefined ? out.x : back.x === 0 ? 1 : back.x === R.w - 1 ? -1 : 0, dy = out.y !== undefined ? out.y : dx ? 0 : back.y === 0 ? 1 : -1;
    placeInRoom(to, back.x + dx + 0.5, back.y + dy + 0.5);
    if (CITY.includes(to)) calmFloor(to);
    showGoal();
    scene.cameras.main.fadeOut(120, 0, 0, 0);
    scene.cameras.main.once('camerafadeoutcomplete', () => { lookAtRoom(scene, to); scene.cameras.main.fadeIn(180); });
}
