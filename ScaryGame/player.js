// ===========================
// THE PLAYER (click the floor or arrow keys / WASD to walk)
// ===========================
// Owner: "i cant move easily". So: a click on a wall goes to the nearest
// floor, holding the mouse keeps walking, two arrows work together, you slide
// along walls and a corner you just missed still works (walkKeys).
// Paths go one grid axis at a time. Clicking furniture walks there and uses it
// (spots.js). No autopilot in this game: she would walk into the monster.

const PLAYER_SPEED = 0.06;            // tiles per frame
const PLAYER_NAME = 'Suzy';            // the detective you play, the owner's choice
let player = null, keys = null;

const canPlay = () => !club.panel && !titleOpen && !gamePaused && !runOver && !talking.on && !dreamEndT && !bomb && !fright;

function createPlayer(scene) {
    const look = { skin: '#f5d0b5', hair: '#6b4a2b', shirt: '#b08a56', pants: '#3f4a5e', sex: 'girl', age: 30 };
    makePersonTexture(scene, 'playerTex', look);
    player = {
        name: 'Player', sex: look.sex, age: look.age, look, room: 'square', gx: 286.5, gy: 6.5, path: [], walkT: 0,
        hidden: null, sawHide: false, search: null, goal: null,
        sprite: scene.add.sprite(0, 0, 'playerTex', FRAME.STAND).setOrigin(0.5, 0.95).setScale(1.5)
    };
    keys = scene.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D');
    scene.input.keyboard.on('keydown', e => { if (((e.code === 'KeyE' && !twoReady()) || e.code === 'Space') && !e.repeat && canPlay()) useNearest(); });
    scene.input.on('pointerdown', p => {
        if (!canPlay() || p.button !== 0) return;
        if (player.hidden) { stopHiding(); return; }
        player.holding = 1;
        goToPointer(scene, p);
    });
    const letGo = () => { player.holding = 0; };
    window.addEventListener('pointerup', letGo, true); window.addEventListener('pointercancel', letGo, true); window.addEventListener('blur', () => { letGo(); scene.input.keyboard.resetKeys(); });      // Owner: "galaxy is moving by herself": a key held while you click away never came up again
}
function goToPointer(scene, p) {
    const w = scene.cameras.main.getWorldPoint(p.x, p.y), g = worldToGrid(w.x, w.y), R = ROOMS[player.room];
    const x = Phaser.Math.Clamp(g.x - R.x0, 0, R.w - 0.01), y = Phaser.Math.Clamp(g.y - R.y0, 0, R.h - 0.01);
    if (!blockedFor(player, player.room, x, y)) { playerGoTo(Math.floor(x), Math.floor(y)); if (player.path.length) return; }
    // a wall or furniture: the nearest floor you can reach (never a door by accident)
    const near = [], mats = Object.values(R.links);
    for (let a = 0; a < R.w; a++) for (let b = 0; b < R.h; b++) if (!blocked(player.room, a, b) && !mats.some(m => m.x === a && m.y === b)) near.push([Math.hypot(a + 0.5 - x, b + 0.5 - y), a, b]);
    near.sort((m, n) => m[0] - n[0]);
    for (const [, a, b] of near.slice(0, 12)) { playerGoTo(a, b); if (player.path.length) return; }
}
// Arrow keys: each direction on its own, so you slide along walls. Nearly at
// a corner (less than half a tile off)? Then step towards the opening.
function walkKeys(kx, ky, speed) {
    const P = player, R = ROOMS[P.room], was = [P.gx, P.gy], v = kx && ky ? speed * 0.75 : speed;
    const free = (x, y) => !blockedFor(P, P.room, x - R.x0, y - R.y0);
    const go = (a, b, k) => {               // a = the way you walk, b = the other way
        if (!k) return false;
        const at = (m, n) => a === 'gx' ? free(m, n) : free(n, m), next = P[a] + k * (v + 0.25);
        if (at(next, P[b])) { P[a] += k * v; return true; }
        return false;
    };
    const help = (a, b, k) => {
        const at = (m, n) => a === 'gx' ? free(m, n) : free(n, m), next = P[a] + k * (v + 0.25), f = P[b] - Math.floor(P[b]), side = f < 0.5 ? -1 : 1;
        if (Math.min(f, 1 - f) < 0.45 && at(next, P[b] + side) && at(P[a], P[b] + side)) P[b] += side * v;
    };
    const mx = go('gx', 'gy', kx), my = go('gy', 'gx', ky);
    if (!mx && !my) { if (kx) help('gx', 'gy', kx); if (ky && P.gx === was[0] && P.gy === was[1]) help('gy', 'gx', ky); }
    const dx = P.gx - was[0], dy = P.gy - was[1];
    return dx || dy ? { dx, dy } : null;
}

// Walk to a room tile
function playerGoTo(x, y) {
    if (player.hidden) stopHiding();
    player.goal = null; player.search = null;
    player.path = findPath(player, (a, b) => a === x && b === y) || [];
}

// Walk to furniture, then use it
function playerUse(spot) {
    if (player.hidden) { stopHiding(); return; }
    if (spot.room !== player.room) return;
    player.search = null;
    if (spotDistance(spot, player) < REACH) { player.path = []; useSpot(spot); return; }
    const R = ROOMS[spot.room];
    player.path = findPath(player, (x, y) => spotDistance(spot, { gx: R.x0 + x + 0.5, gy: R.y0 + y + 0.5 }) < 0.6) || [];
    player.goal = player.path.length ? spot : null;
}

function updatePlayer(scene) {
    const P = player, s = P.sprite, R = ROOMS[P.room];
    const speed = (sandT > 0 ? PLAYER_SPEED * 0.6 : PLAYER_SPEED) * powerSpeed();       // sand in your eyes (mummies.js)
    let kx = 0, ky = 0;
    if (talking.on || bomb || fright) { /* listening, or looking up */ }
    else if (keys.RIGHT.isDown || keys.D.isDown) kx = 1; else if (keys.LEFT.isDown || keys.A.isDown) kx = -1;
    if (talking.on || bomb || fright) { /* the same */ }
    else if (keys.DOWN.isDown || keys.S.isDown) ky = 1; else if (keys.UP.isDown || keys.W.isDown) ky = -1;
    let moved = null;
    if (P.hidden) {
        if (!(kx || ky)) P.keysFree = true;
        else if (P.keysFree) stopHiding();
    } else if (kx || ky) {
        P.path = []; P.goal = null; P.search = null;
        moved = walkKeys(kx, ky, speed);
        lightTowards(kx - ky, (kx + ky) / 2);
    } else if (P.path.length) {
        moved = stepPath(P, speed);
        if (!P.path.length && P.goal) { const g = P.goal; P.goal = null; useSpot(g); }
    }
    if (P.holding && !canPlay()) P.holding = 0;
    if (P.holding && ++P.holding > 15 && !P.path.length && !P.goal && !P.search && !P.hidden) { goToPointer(scene, scene.input.activePointer); if (P.path.length === 1 && Math.hypot(P.path[0].x - P.gx, P.path[0].y - P.gy) < 0.05) P.path = []; }
    if (moved) {
        faceTowards(s, moved.dx, moved.dy);
        for (const [to, L] of Object.entries(R.links)) {
            if (Math.floor(P.gx) === R.x0 + L.x && Math.floor(P.gy) === R.y0 + L.y) {
                const shut = doorShut(to);
                if (!shut) { goToRoom(scene, to); break; }
                Sounds.knock(1); caption(shut, 160);
                const back = arrivalSpot2(P.room, L);
                P.path = []; P.gx = back.gx; P.gy = back.gy;
                break;
            }
        }
        if (P.walkT % 18 === 9) Sounds.step(0.06);
    }
    P.walkT = moved ? P.walkT + 1 : 0;
    s.setFrame(P.search && !bonus ? FRAME.WAVE : moved ? (Math.floor(P.walkT / 8) % 2 ? FRAME.WALK_A : FRAME.WALK_B) : FRAME.STAND);
    s.setVisible(!P.hidden);
    placeSprite(P);
    updateBubble(P);
}

function goToRoom(scene, to) {
    const spot = arrivalSpot(player.room, to);
    player.room = to; currentRoomKey = to;
    player.path = []; player.goal = null; player.search = null;
    player.gx = spot.gx; player.gy = spot.gy;
    player.cameIn = spot; partner.delay = 28;
    Sounds.creak(0.12);
    lookAtRoom(scene, to);
    scene.cameras.main.fadeIn(220);
    moveDoll();
}
