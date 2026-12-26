// ===========================
// THE MAZE (chapter 10, on the way down to the Basement)
// ===========================
// Owner: "make it so that at one point the flahslight ran out of batterys and
// they had to find batterys and make a horror maze". The first time you go to
// the Basement the stairs lead into a maze instead: no partner, no light. Find
// 3 batteries (each one brings some light back), then the green door.
// Something walks in there too, counting (the voice from secrets.js). If it
// gets you, you go back to the start but keep your batteries (`caught` makes it slower). It stops to
// count now and then, so you can always get away.
// ROOMS.maze is empty until enterMaze() builds a new maze each time: walls
// are `furn` boxes, so blocked() and findPath() just work. No links, so IT
// can't come in. The camera follows you (updateMaze).

const MAZE_SIZE = 15, MAZE_BATTERIES = 3;
let maze = { on: false, done: false, found: 0, items: [], bits: [], words: [], caught: 0, t: 0 };
const isAlone = room => room === 'secret' || room === 'maze';          // rooms IT can't reach
const mazeFirst = to => to === 'basement' && phase === 'house' && runDone && !frontKey && keysFound >= KEYS_NEEDED && !maze.done;
const flashPower = () => maze.on ? maze.found / MAZE_BATTERIES : 1;

function createMaze(scene) {
    maze.glow = scene.add.graphics().setDepth(1311);
    maze.thing = { room: 'maze', gx: 0, gy: 0, path: [], walkT: 0, rest: 0, sprite: scene.add.sprite(0, 0, 'crawlTex', 0).setOrigin(0.5, 0.95).setScale(1.6).setVisible(false) };
}
function buildMaze(scene) {
    const N = MAZE_SIZE, R = ROOMS.maze, open = new Set(['1,1']), stack = [[1, 1]], pick = Phaser.Utils.Array.GetRandom;
    while (stack.length) {
        const [x, y] = stack[stack.length - 1];
        const next = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => x + a > 0 && y + b > 0 && x + a < N && y + b < N && !open.has(`${x + a},${y + b}`));
        if (!next.length) { stack.pop(); continue; }
        const [a, b] = pick(next);
        open.add(`${x + a / 2},${y + b / 2}`).add(`${x + a},${y + b}`); stack.push([x + a, y + b]);
    }
    for (let n = 0, tries = 0; n < 10 && tries < 400; tries++) {        // a few extra ways round, so nothing can trap you
        const x = Phaser.Math.Between(1, N - 2), y = Phaser.Math.Between(1, N - 2);
        if ((x + y) % 2 && !open.has(`${x},${y}`)) { open.add(`${x},${y}`); n++; }
    }
    R.furn = [];
    const rows = {};
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if (!open.has(`${x},${y}`)) {
        R.furn.push({ x, y, w: 1, d: 1 });
        const g = rows[x + y] = rows[x + y] || scene.add.graphics().setDepth(100.95 + x + y);
        drawBox(g, R.x0 + x, R.y0 + y, 1, 1, 0, 38, shade(0x4d465c, (x * 7 + y * 13) % 9 - 4));
    }
    maze.bits.push(...Object.values(rows));
    // batteries: in different corners of the maze, away from the start
    maze.items = [];
    const cells = [...open].map(s => s.split(',').map(Number)).filter(([x, y]) => x % 2 && y % 2 && x + y > 7 && x + y < 2 * N - 6);
    for (let gap = 7; maze.items.length < MAZE_BATTERIES; gap--) for (const [x, y] of Phaser.Utils.Array.Shuffle(cells)) {
        if (maze.items.length < MAZE_BATTERIES && maze.items.every(o => Math.abs(o.x - x) + Math.abs(o.y - y) >= gap)) {
            const p = gridToWorld(R.x0 + x + 0.5, R.y0 + y + 0.5);
            maze.items.push({ x, y, t: scene.add.text(p.x, p.y - 8, '🔋', { fontSize: '22px' }).setOrigin(0.5).setDepth(1311).setAlpha(0) });
        }
    }
    maze.bits.push(...maze.items.map(o => o.t));
    maze.words = [];
    if (veryScary) mazeHorror(scene, open);
}
// Owner: "make it horror for my sisters sake". Words on the floor.
// (Stone children stood here too, until the owner said statues are annoying.)
function mazeHorror(scene, open) {
    const R = ROOMS.maze, is = (x, y) => open.has(`${x},${y}`), mix = a => Phaser.Utils.Array.Shuffle(a);
    const cells = [...open].map(s => s.split(',').map(Number)), rows = cells.filter(([x, y]) => is(x + 1, y) && is(x + 2, y) && x + y > 3);
    const words = ['TURN BACK', 'IT IS NEAR', '3... 2... 1...', 'NO WAY OUT', 'BEHIND YOU', 'STAY HERE'], used = [];
    for (const [x, y] of mix(rows)) {
        if (used.length >= words.length) break;
        if (used.some(([a, b]) => b === y && Math.abs(a - x) < 4)) continue;
        const p = gridToWorld(R.x0 + x + 1.5, R.y0 + y + 0.5);
        const word = scene.add.text(p.x, p.y - 14, words[used.length], { fontSize: '17px', color: '#ff7a84', fontStyle: 'bold', stroke: '#0a080c', strokeThickness: 4 }).setOrigin(0.5).setAngle(26.5).setDepth(1312).setAlpha(0);
        maze.words.push({ x: x + 1, y, t: word }); maze.bits.push(word);
        used.push([x, y]);
    }
}
function updateMazeWords(near) {
    for (const w of maze.words) w.t.setAlpha(Phaser.Math.Clamp(1.6 - near(w) / 2.2, 0, 0.95));        // only when you are close
}

const mazeAt = (who, x, y) => Object.assign(who, { gx: ROOMS.maze.x0 + x + 0.5, gy: ROOMS.maze.y0 + y + 0.5, path: [] });
function enterMaze(scene) {
    clearMaze();
    buildMaze(scene);
    Object.assign(maze, { on: true, found: 0, caught: 0, t: 0 });
    partner.here = false; partner.sprite.setVisible(false);
    doll.g.setVisible(false);
    appearIn(scene, 'maze', 1.5, 1.5, 1200);
    mazeAt(maze.thing, MAZE_SIZE - 2, MAZE_SIZE - 2); maze.thing.rest = 60 * 20;
    Sounds.slam();
    goal(`🔋 Find ${MAZE_BATTERIES} batteries in the maze`);
    talk([[null, 'The stairs go down... and down... and down.'], [player, 'This is not the basement. It is a MAZE!'], [FAR_PARTNER, 'Where did you go? I cannot find you!'],
        [player, 'Oh no! The batteries in my flashlight ran out!'], [player, 'There must be some more batteries in here.'], [player, 'And I can hear music. If it gets louder, I will run!'], [player, 'When it stops to count, I can sneak past.']]);
}
function clearMaze() {
    maze.bits.forEach(b => b.destroy());
    Object.assign(maze, { on: false, items: [], bits: [], words: [], found: 0 });
    maze.thing.sprite.setVisible(false); maze.glow.clear();
    ROOMS.maze.furn = []; music.near = 1;
}
function leaveMaze(scene) {
    clearMaze();
    maze.done = true;
    partner.here = true;
    Sounds.creak(0.3);
    appearIn(scene, 'basement', 1.5, 4.5, 1200);
    goal('🗝️ Find the front door key in the Basement'); updateHud();
    talk([[partner, 'There you are! You were gone for a whole hour!'], [player, 'There was a maze! And something was crawling in there, counting.'], [partner, 'But there is no maze down here. Only these stairs.']]);
}

function updateMaze(scene) {
    if (!maze.on) return;
    const P = player, cam = scene.cameras.main, T = maze.thing, R = ROOMS.maze, now = scene.time.now;
    cam.centerOn(Math.round(P.sprite.x), Math.round(P.sprite.y - 30));
    maze.glow.clear();
    const near = o => Math.hypot(R.x0 + o.x + 0.5 - P.gx, R.y0 + o.y + 0.5 - P.gy);
    // the longer you look, the further away you can see them
    const far = 7 + maze.t / (60 * 8);
    for (const o of maze.items) o.t.setAlpha(near(o) < far && blackout < 0.5 ? 0.75 + Math.sin(now / 300) * 0.25 : 0);
    const E = { x: MAZE_SIZE - 2, y: MAZE_SIZE - 2 }, full = maze.found === MAZE_BATTERIES;
    if (full && blackout < 0.5) {
        const p = gridToWorld(R.x0 + E.x + 0.5, R.y0 + E.y + 0.5), k = 0.6 + Math.sin(now / 350) * 0.25;
        maze.glow.fillStyle(0x5dff9a, k * 0.25).fillEllipse(p.x, p.y, 80, 40).fillStyle(0x0c2a18, 1).fillRect(p.x - 13, p.y - 48, 26, 48).lineStyle(3, 0x5dff9a, k + 0.15).strokeRect(p.x - 13, p.y - 48, 26, 48);
    }
    const d = Math.hypot(T.gx - P.gx, T.gy - P.gy);
    placeSprite(T); T.sprite.setVisible(true);
    music.near = fright ? 1.9 : Phaser.Math.Clamp(2.1 - d * 0.16, 0.25, 1.9);           // it carries the music box (crawler.js)
    if (d < 7 && maze.t % 40 === 5 && !fright && !talking.on) floatText(scene, T.sprite.x, T.sprite.y - 74, maze.t % 80 === 5 ? '♪' : '♫', '#d9b8ff');
    if (d < 7 && blackout < 0.6) crawlerEyes(maze.glow, T.sprite, 3);
    if (fright || talking.on) return;
    maze.t++;
    // batteries and the way out
    const got = maze.items.find(o => near(o) < 0.6);
    if (got) {
        maze.items = maze.items.filter(o => o !== got); got.t.setVisible(false);
        T.rest = Math.max(T.rest, 60 * 6); T.path = [];
        maze.found++; updateHud(); Sounds.keyFound();
        floatText(scene, P.sprite.x, P.sprite.y - 80, '+1 🔋');
        const left = MAZE_BATTERIES - maze.found;
        caption(left ? `The light is a bit better! ${left} more.` : 'The flashlight works again! Now find the green door!', 220);
        if (veryScary && left) {          // every battery wakes something up
            const say = left === 2 ? 'You took my battery. I heard that.' : 'You are getting closer. And so am I.';
            Sounds.dread(); speak(DARK_VOICE, say); caption(`"${say}"`, 200);
        }
        goal(left ? `🔋 Find ${left} more` : '🚪 Find the green door! Bottom of the maze ⬇️');
        return;
    }
    if (full && near(E) < 0.6) { leaveMaze(scene); return; }
    updateMazeWords(near);
    // the thing that counts
    // Owner: "its to hard to get the batteies without the monster finding me".
    // So it does not know where you are: it wanders, only follows you from
    // close by, gives up when it stops to count, and waits after each battery.
    // While it stands still it can't catch you, and every catch makes it slower.
    const speed = (!veryScary ? 0.015 : ultraScary ? 0.032 : 0.023) * Math.max(0.4, 1 - maze.caught * 0.2), hears = Math.max(1.5, (!veryScary ? 2.2 : ultraScary ? 4 : 3) - maze.caught * 0.5);
    if (T.rest > 0) T.rest--;
    else {
        T.walkT++;
        if (d < hears) { if (T.walkT % 30 === 1) T.path = findPath(T, (x, y) => x === Math.floor(P.gx - R.x0) && y === Math.floor(P.gy - R.y0)) || []; }
        else if (!T.path.length) { const t = randomFreeTile('maze', 0); if (t) T.path = findPath(T, (x, y) => x === Math.floor(t.gx - R.x0) && y === Math.floor(t.gy - R.y0)) || []; }
        const m = stepPath(T, speed);
        if (m) faceTowards(T.sprite, m.dx, m.dy);
        T.sprite.setFrame(1 + Math.floor(T.walkT / 12) % 2);
        if (d < 6 && T.walkT % 40 === 0) Sounds.scrape();
        if (T.walkT % 420 === 0) {         // it stops to count: run!
            T.rest = ultraScary && veryScary ? 200 : 300; T.path = []; T.sprite.setFrame(0);
            const line = Phaser.Utils.Array.GetRandom(['Three, two, one. Where are you hiding?', 'I can hear you walking in my maze.', 'Nobody ever finds the way out of here.']);
            speak(DARK_VOICE, line); caption(`"${line}"`, 170);
        }
    }
    if (d < 5 && maze.t % 55 === 0) Sounds.heartbeat(0.4 - d * 0.05);
    if (d < 0.7 && T.rest <= 0) { maze.caught++; mazeCatch(); }          // while it counts, its eyes are shut: sneak past
}
function mazeCatch() {
    beginFright('mazeCatch', t => {
        if (t === 1) { blackWant = 1; if (veryScary) Sounds.dread(); else Sounds.boo(); }
        if (ultra() && jumpScaresOn && t > 20 && t < 125) drawDarkFace(Phaser.Math.Clamp((t - 20) / 45, 0, 1));       // the face
        if (t === 125) closeUp.setVisible(false);
        if (t === 40) closeText.setText('...FOUND YOU.');
        if (t === 130) {
            closeText.setText(''); blackWant = 0;
            mazeAt(player, 1, 1); placeSprite(player);
            mazeAt(maze.thing, MAZE_SIZE - 2, MAZE_SIZE - 2); Object.assign(maze.thing, { rest: 60 * 15, walkT: 0 });
        }
        if (t > 175) { endFright(); caption('Huh? I am back at the start. But I still have my batteries!', 220); }
    });
}
