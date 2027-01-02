// ===========================
// THE PLAYER (click the floor or arrow keys / WASD to walk)
// ===========================
// Walks ONE grid axis at a time (all of x, then all of y), i.e. along the
// floor's diagonals: moving straight at a target slides people up/down the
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
    const look = (saved && saved.look) || { skin: '#f5d0b5', hair: '#c9873e', shirt: '#ff8fb8', pants: '#34495e', sex: 'girl', age: 10 };
    makePersonTexture(scene, 'playerTex', look);
    const room = (saved && ROOMS[saved.room]) ? saved.room : 'home', R = ROOMS[room];
    player = {
        name: (saved && saved.name) || 'Player', sex: look.sex, age: look.age, look, room,
        gx: R.x0 + 5, gy: R.y0 + 5, path: [], idle: 0, walkT: 0, aiT: 120,
        sprite: scene.add.sprite(0, 0, 'playerTex', FRAME.STAND).setOrigin(0.5, 1).setScale(1.5)
    };
    player.sprite.setInteractive({ useHandCursor: true });
    player.sprite.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); waveHello(); });

    keys = scene.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D');
    scene.input.on('pointerdown', p => {
        if (titleOpen || gamePaused || p.button !== 0) return;
        const w = scene.cameras.main.getWorldPoint(p.x, p.y), g = worldToGrid(w.x, w.y);
        if (!inRoom(player.room, g.x, g.y)) return;
        walkTo(g.x - 0.5, g.y - 0.5);
        player.idle = 0;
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

function waveHello() {
    player.waveT = 60;
    say(player, 'Hi there! 👋');
    Sounds.pop();
}

function savePlayer() { store.set('player', { name: player.name, look: player.look, room: player.room }); }

function updatePlayer(scene) {
    const P = player, s = P.sprite;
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
        if (Math.random() < 0.3) say(P, ['La la la!', 'What a nice day!', 'Hmm, what shall I do?'][Math.floor(Math.random() * 3)]);
    }

    // follow the path
    let moving = false;
    if (P.path.length) {
        const t = P.path[0], dx = t.x - P.gx, dy = t.y - P.gy, d = Math.hypot(dx, dy);
        if (d < PLAYER_SPEED) { P.gx = t.x; P.gy = t.y; P.path.shift(); }
        else { P.gx += dx / d * PLAYER_SPEED; P.gy += dy / d * PLAYER_SPEED; faceTowards(s, dx, dy); moving = true; }
        const R = ROOMS[P.room];
        P.gx = Phaser.Math.Clamp(P.gx, R.x0 + 0.2, R.x0 + R.w - 0.2);
        P.gy = Phaser.Math.Clamp(P.gy, R.y0 + 0.2, R.y0 + R.h - 0.2);
        // door mats
        for (const [to, L] of Object.entries(R.links)) {
            if (Math.floor(P.gx) === R.x0 + L.x && Math.floor(P.gy) === R.y0 + L.y) { goToRoom(scene, to); return; }
        }
    }
    P.walkT = moving ? P.walkT + 1 : 0;
    s.setFrame(P.waveT > 0 ? FRAME.WAVE : moving ? (Math.floor(P.walkT / 8) % 2 ? FRAME.WALK_A : FRAME.WALK_B) : FRAME.STAND);
    if (P.waveT > 0) P.waveT--;
    const w = gridToWorld(P.gx, P.gy);
    s.setPosition(w.x, w.y).setDepth(100 + P.gx - ROOMS[P.room].x0 + P.gy - ROOMS[P.room].y0);
    updateBubble(P);
}

// Go through a door into another room
function goToRoom(scene, to) {
    const from = player.room, back = ROOMS[to].links[from], R = ROOMS[to];
    player.room = to;
    currentRoomKey = to;
    player.path = [];
    // come out on the other room's mat, one step inside
    player.gx = R.x0 + back.x + (back.x >= R.w - 1 ? -1 : back.x === 0 ? 1.2 : 0.5);
    player.gy = R.y0 + back.y + 0.5;
    scene.cameras.main.fadeOut(120, 0, 0, 0);
    scene.cameras.main.once('camerafadeoutcomplete', () => { lookAtRoom(scene, to); scene.cameras.main.fadeIn(180); });
    savePlayer();
}
