// ===========================
// IT: the monster
// ===========================
// An original creature: very tall, long arms, a round smiley
// face with pink cheeks: silly, not scary (the owner asked for less scary).
// Starts 'locked': asleep in the family's basement until you take the front
// door key there (dream.js foundFrontKey).
// States: away (not in the house yet) → idle (stands and listens) → walk (to
// another room) → notice (sees you: a short frozen moment, your chance to
// run) → chase (follows you through doors) → look (you hid in time: it sniffs
// round the room, comes right up to you... and leaves).
// Hiding only works if IT was not already chasing you in the same room.
// You always run a bit faster than it does, even on later nights.

const IT_VOICE = { name: 'It', voice: { v: 'joe', rate: 0.92 } };
const IT_LINES = ['Peekaboo, I can see you!', 'Are you in here?', 'I am good at hide and seek.', 'No, they are not in this one.', 'Ready or not, here I come!', 'Oops, I bumped my toe.'];
let monster = null;

function createMonster(scene) {
    makeMonsterTexture(scene);
    monster = {
        room: null, gx: 0, gy: 0, path: [], state: 'away', timer: 60 * 25, walkT: 0, next: null, lost: 0, shy: 0, beat: 0, whisperT: 600, stops: [],
        sprite: scene.add.sprite(0, 0, 'itTex', 0).setOrigin(0.5, 0.97).setScale(1.5).setVisible(false),
        eyes: scene.add.graphics().setDepth(1310)
    };
}

function makeMonsterTexture(scene) {
    const W = 64, H = 104, tex = scene.textures.createCanvas('itTex', W * 3, H), c = tex.getContext();
    for (let f = 0; f < 3; f++) {
        c.save(); c.translate(f * W, 0);
        const s = f === 1 ? 4 : f === 2 ? -4 : 0;
        const line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
        const body = '#4b4470', edge = '#6d649c';
        line([[30, 62], [28 + s, 82], [27 + s, 102]], 5, edge); line([[36, 62], [37 - s, 82], [38 - s, 102]], 5, body);     // legs
        c.fillStyle = edge; c.beginPath(); c.moveTo(22, 30); c.lineTo(44, 30); c.lineTo(41, 66); c.lineTo(37, 61); c.lineTo(33, 69); c.lineTo(29, 61); c.lineTo(25, 66); c.fill();
        c.fillStyle = body; c.beginPath(); c.moveTo(26, 30); c.lineTo(44, 30); c.lineTo(40, 63); c.lineTo(33, 58); c.lineTo(28, 63); c.fill();
        for (const [x0, k, o] of [[23, -1, s], [43, 1, -s]]) {      // arms nearly to the floor, long fingers
            line([[x0, 33], [x0 + k * 9, 54 + o], [x0 + k * 6, 78 + o]], 4, k < 0 ? edge : body);
            for (const q of [-3, 0, 3]) line([[x0 + k * 6, 77 + o], [x0 + k * 6 + q, 88 + o]], 1.5, '#8f8a99');
        }
        c.fillStyle = '#d8d3cc'; c.beginPath(); c.ellipse(34, 17, 10, 15, 0, 0, 7); c.fill();       // face
        c.fillStyle = '#07060a'; c.beginPath(); c.ellipse(30, 13, 3, 5, 0, 0, 7); c.ellipse(39, 13, 3, 5, 0, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(31, 11, 1.4, 0, 7); c.arc(40, 11, 1.4, 0, 7); c.fill();     // shiny eyes
        c.fillStyle = '#e9a9b4'; c.beginPath(); c.arc(27, 20, 2, 0, 7); c.arc(41.5, 20, 2, 0, 7); c.fill();         // pink cheeks
        c.strokeStyle = '#3a3346'; c.lineWidth = 1.6; c.beginPath(); c.arc(34.5, 20, 4.5, 0.25, Math.PI - 0.25); c.stroke();
        c.restore();
        tex.add(f, 0, f * W, 0, W, H);
    }
    tex.refresh();
}

// How many rooms away IT is (0 = same room, 9 = not around)
function monsterDistance() { return !monster || !monster.room || isAlone(player.room) ? 9 : roomRoute(monster.room, player.room).length; }

function sendMonsterAway(frames) { Object.assign(monster, { room: null, state: 'away', timer: frames, path: [], shy: 0 }); monster.sprite.setVisible(false); monster.eyes.clear(); }
function wakeMonster() { if (monster.state === 'away') monster.timer = Math.min(monster.timer, 120); }

function monsterEnters(from, to) {
    const M = monster, chasing = M.state === 'chase';
    Object.assign(M, arrivalSpot(from, to), { room: to, path: [] });
    if (to !== player.room) { if (!chasing) { M.state = 'idle'; M.timer = 90 + Math.floor(Math.random() * 180); } return; }
    Sounds.creak(0.3);
    if (player.hidden) startLooking(); else if (!chasing) monsterNotices();
}
function monsterNotices() {
    monster.state = 'notice'; monster.timer = 80; monster.path = [];
    Sounds.shriek(); caption('It saw you! Run!', 90);
}
function startLooking() {
    const M = monster, R = ROOMS[M.room];
    const free = [];
    for (let x = 1; x < R.w - 1; x++) for (let y = 1; y < R.h - 1; y++) if (!blocked(M.room, x, y)) free.push([x, y]);
    M.state = 'look'; M.timer = 40; M.path = [];
    M.stops = [Phaser.Utils.Array.GetRandom(free), [Math.floor(player.gx - R.x0), Math.floor(player.gy - R.y0)]];
}
function monsterWalksTo(room) {
    const M = monster, next = roomRoute(M.room, room)[0];
    if (!next) { M.timer = 60; return; }
    const L = ROOMS[M.room].links[next];
    M.next = next; M.state = 'walk';
    M.path = findPath(M, (x, y) => x === L.x && y === L.y) || [];
}

function updateMonster(scene) {
    if (isAlone(player.room)) return;             // it can't find you in there (secrets.js)
    if (monster.state === 'ask') { showSleeping(); return; }        // "will you play?" (chapters.js)
    if (talking.on || bomb || fright || phase === 'dream' || phase === 'morning') { if (talking.on && monster.state === 'locked') showSleeping(); return; }
    const M = monster, P = player, chaseSpeed = (ultra() ? 0.006 : 0) + Math.min(0.048, 0.038 + night * 0.002 + keysFound * 0.001);
    let moved = null;
    if (M.shy > 0) M.shy--;
    if (M.state === 'away') {
        if (--M.timer <= 0) {       // appears as far from you as possible
            const far = zoneRooms().sort((a, b) => roomRoute(b, P.room).length - roomRoute(a, P.room).length)[0], L = Object.keys(ROOMS[far].links)[0];
            Object.assign(M, arrivalSpot(L, far), { room: far, state: 'idle', timer: 120 });
            Sounds.creak(0.2); caption('Someone is playing hide and seek...', 140);
        }
        return;
    }
    let same = M.room === P.room;
    if (same && !P.hidden && ['idle', 'walk', 'look'].includes(M.state)) monsterNotices();

    if (M.state === 'locked') { showSleeping(); if (monsterDistance() <= 1 && M.walkT++ % 260 === 0) Sounds.snore(); return; }
    if (M.state === 'idle') {
        if (--M.timer <= 0) {
            const others = zoneRooms().filter(k => k !== M.room);
            monsterWalksTo(!M.shy && Math.random() < 0.6 ? P.room : Phaser.Utils.Array.GetRandom(M.shy ? others.filter(k => k !== P.room) : others));
        }
    } else if (M.state === 'walk') {
        moved = stepPath(M, 0.034);
        if (!M.path.length) monsterEnters(M.room, M.next);
    } else if (M.state === 'notice') {
        if (--M.timer <= 0) { M.state = 'chase'; M.lost = 0; }
    } else if (M.state === 'look') {
        if (M.path.length) moved = stepPath(M, 0.03);
        else if (--M.timer <= 0) {
            const stop = M.stops.shift();
            if (stop) { M.path = findPath(M, (x, y) => x === stop[0] && y === stop[1]) || []; M.timer = 110; Sounds.breath(); }
            else { M.shy = 60 * 14; M.state = 'idle'; M.timer = 1; caption('...it is leaving.', 140); }
        }
    } else if (M.state === 'chase') {
        if (same) {
            M.lost = 0;
            if (P.hidden && !P.sawHide) startLooking();
            else {
                const R = ROOMS[M.room], tx = Math.floor(P.gx - R.x0), ty = Math.floor(P.gy - R.y0);
                if (M.walkT % 10 === 0 || !M.path.length) M.path = findPath(M, (x, y) => x === tx && y === ty) || [];
                if (M.path.length <= 1) M.path = [{ x: P.gx, y: P.gy }];
                moved = stepPath(M, chaseSpeed);
                if (Math.hypot(M.gx - P.gx, M.gy - P.gy) < 0.65) { caught(scene); return; }
            }
        } else if (++M.lost > 60 * 7) { M.state = 'idle'; M.timer = 120; M.shy = 60 * 6; }
        else {
            const next = roomRoute(M.room, P.room)[0], L = ROOMS[M.room].links[next];
            if (M.next !== next || M.walkT % 10 === 0 || !M.path.length) { M.next = next; M.path = findPath(M, (x, y) => x === L.x && y === L.y) || []; }
            moved = stepPath(M, chaseSpeed);
            if (Math.floor(M.gx) === ROOMS[M.room].x0 + L.x && Math.floor(M.gy) === ROOMS[M.room].y0 + L.y) monsterEnters(M.room, next);
        }
    }
    M.walkT++;
    same = M.room === P.room;
    const s = M.sprite;
    if (moved) faceTowards(s, moved.dx, moved.dy);
    s.setFrame(moved ? 1 + Math.floor(M.walkT / 11) % 2 : 0).setVisible(same);
    placeSprite(M);
    if (M.state === 'notice') s.x += Math.sin(M.timer * 1.7) * 2;
    M.eyes.clear();
    if (same) drawItEyes(M, M.state === 'chase');

    // what you hear: heartbeat, footsteps, whispers
    const dist = monsterDistance();
    if (dist <= 1) {
        if (--M.beat <= 0) { Sounds.heartbeat(dist === 0 ? 0.25 : 0.12); M.beat = dist === 0 ? 50 : 75; }
        if (moved && M.walkT % 22 === 0) Sounds.step(dist === 0 ? 0.35 : 0.16);
        if (dist === 1 && M.state !== 'chase' && !song.on && !speechBusy && --M.whisperT <= 0) {
            const line = Phaser.Utils.Array.GetRandom(IT_LINES);
            speak(IT_VOICE, line); caption(`"${line}"`, 150);
            M.whisperT = 60 * 14 + Math.floor(Math.random() * 600);
        }
    }
}

// Two eyes shining through the dark
function drawItEyes(M, angry) {
    M.eyes.clear();
    const s = M.sprite, k = s.flipX ? -1 : 1;
    if (!angry && M.walkT % 190 < 7) return;       // blink
    for (const ex of [-2, 7]) M.eyes.fillStyle(angry ? 0xffc04d : 0xf4e9c0, 1).fillCircle(s.x + k * ex * 1.5, s.y - 87 * 1.5, 2.4);
}

// Asleep in the basement
function lockMonsterIn() {
    const R = ROOMS.basement;
    Object.assign(monster, { room: 'basement', gx: R.x0 + 4.5, gy: R.y0 + 6.5, state: 'locked', path: [], walkT: 0, seen: false });
}
function showSleeping() {
    const M = monster, s = M.sprite, here = M.room === player.room;
    M.eyes.clear();
    s.setVisible(here).setFrame(0);
    placeSprite(M);
    if (!here) return;
    s.y += Math.sin(s.scene.time.now / 700) * 2;
    if (Math.floor(s.scene.time.now / 1400) !== M.zzz) { M.zzz = Math.floor(s.scene.time.now / 1400); floatText(s.scene, s.x + 20, s.y - 150, M.state === 'ask' ? '🙈' : '💤'); }
}
