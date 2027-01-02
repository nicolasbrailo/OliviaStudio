// ===========================
// 👾 THE GLITCH and 🎢 THE BUCKET ROLLER COASTER (cyber city)
// ===========================
// From the ideas list ("all", mixed together as we suggested). The Glitch is
// a naughty computer bug: now and then it turns the screen upside down or
// swaps the colours for a few seconds (glitchStops puts it right; also when
// the game freezes). The first time you walk into a bucket it STEALS it:
// chase it round the track (coasterFilm: film.coast, lean left / right, you
// can't lose), then it's your friend (hunt.glitch) and 🎢 rides again.

const COAST_LEN = 60 * 24, COAST_SEE = 210, MISCHIEF_EVERY = 60 * 26, MISCHIEF_LEN = 200;
let glitch = null, coastBtn = null, mischief = null, mischiefT = 60 * 14;

function drawGlitch(g, t) {
    g.clear();
    const shift = i => (Math.floor(t / 9) + i) % 5 === 0 ? 5 : 0;      // slices slip sideways
    ['..xxxxxx..', '.xxxxxxxx.', 'xxooxxooxx', 'xxo.xxo.xx', 'xxxxxxxxxx', 'xx.xxxx.xx', 'xxx....xxx', '.xxxxxxxx.', '.xx.xx.xx.'].forEach((row, j) => [...row].forEach((c, i) => {
        if (c === '.' && !(j === 3 || j === 5 || j === 6)) return;
        g.fillStyle(c === 'o' ? 0xffffff : c === '.' ? 0x17132e : [0xff3fd0, 0x25e6ff, 0x7dffb0][(i + j + Math.floor(t / 14)) % 3], 1).fillRect(-25 + i * 5 + shift(j), -62 + j * 5, 5, 5);
    }));
}

function createGlitch(scene) {
    glitch = cityThing(scene, { room: 'cyber', x: 6, y: 4 }, 54, 60, { name: 'glitch', voice: { v: 'sam', rate: 1.45 }, t: 0, tx: 206, ty: 4 });
    glitch.g = scene.add.graphics();
    glitch.sprite.add(glitch.g);
    glitch.sprite.setInteractive({ hitArea: new Phaser.Geom.Rectangle(0, -34, 54, 60), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    glitch.sprite.on('pointerdown', (p, lx, ly, e) => {
        e.stopPropagation();
        if (frozen() || eaten) return;
        say(glitch, 'Watch this! Tee hee!', 1600);
        startMischief(scene);
    });
    coastBtn = bigButton(scene, 737, 492, '🎢', () => { if (!frozen() && !eaten && !player.up && !player.mag) coasterFilm(scene, false, null); }, { depth: 1500, w: 86, fontSize: '30px', color: 0x8a3ffc });
}

function startMischief(scene) {
    glitchStops();
    mischief = { t: MISCHIEF_LEN, flip: Math.random() < 0.5, scene };
    Sounds.beam();
    if (mischief.flip) scene.tweens.add({ targets: scene.cameras.main, rotation: Math.PI, duration: 500, ease: 'Sine.inOut' });
    else scene.game.canvas.style.filter = 'hue-rotate(150deg)';
}
function glitchStops() {
    if (!mischief) return;
    const cam = mischief.scene.cameras.main;
    mischief.scene.tweens.killTweensOf(cam);
    cam.setRotation(0);
    mischief.scene.game.canvas.style.filter = '';
    mischief = null;
}

function updateGlitch(scene) {
    const G = glitch, city = CITY.includes(player.room);
    coastBtn.setVisible(city && !!hunt.glitch && !photoing);
    G.sprite.setVisible(city);
    updateBubble(G);
    if (mischief && (--mischief.t <= 0 || !city)) glitchStops();
    if (!city) return;
    const R = ROOMS[player.room];
    G.t++;
    if (G.room !== player.room) { G.room = player.room; G.gx = R.x0 + 6; G.gy = R.y0 + 4; G.tx = -1; }
    if (G.sprite.input.enabled !== !!hunt.glitch) G.sprite.input.enabled = !!hunt.glitch;      // never in the way of a click while it's naughty
    if (hunt.glitch) { G.tx = player.gx + 0.9; G.ty = player.gy - 0.9; }               // a friend floats next to you
    else {
        const d = Math.hypot(G.gx - player.gx, G.gy - player.gy);
        if (G.tx < 0 || (d < 1.6 && G.t % 30 === 0) || G.t % 260 === 0) { G.tx = R.x0 + 1.5 + Math.random() * (R.w - 3); G.ty = R.y0 + 1.5 + Math.random() * (R.h - 3); }
        if (--mischiefT <= 0 && !eaten && !player.mag && safeT <= 0) { mischiefT = MISCHIEF_EVERY; say(G, ['Tee hee! Upside down?', 'Oops! Glitch!', 'Boop! Fixed it! Not!'][Math.floor(Math.random() * 3)], 2200); startMischief(scene); }
    }
    G.gx += (G.tx - G.gx) * 0.06; G.gy += (G.ty - G.gy) * 0.06;
    if (G.t % 3 === 0) drawGlitch(G.g, G.t);
    const w = gridToWorld(G.gx, G.gy);
    G.sprite.setPosition(w.x, w.y - 16 - Math.sin(G.t * 0.06) * 8).setDepth(100 + G.gx - R.x0 + G.gy - R.y0);
}

// You step into a bucket, but... (true = stolen, the chase is on)
function glitchSteals(scene, B) {
    if (hunt.glitch) return false;
    coasterFilm(scene, true, B);
    return true;
}

function coasterFilm(scene, chase, B) {
    const room = B ? B.to : player.room;
    startFilm(scene, () => {
        if (chase) { hunt.glitch = true; saveHunt(); }
        if (B) { const b = BUCKETS.find(b => b.room === B.to && b.to === B.room); placeInRoom(room, ...besideBucket(b)); calmFloor(room); }
        else safeT = 150;
        player.idle = 0;
        lookAtRoom(scene, room);
        showGoal();
        if (chase) { Sounds.cheer(); glitch.room = ''; say(player, 'I caught the Glitch! Now it is my friend!', 3500); }
    });
    film.bits.find(b => b.label).setPosition(710, 40);        // ⏭ Skip: out of the way when you lean right
    const bg = filmAdd(scene.add.graphics());
    bg.fillStyle(0x05060f, 1).fillRect(0, 0, 800, 600).fillStyle(0x1a0f3a, 1).fillRect(0, 150, 800, 90);
    for (let i = 0; i < 14; i++) { const h = 40 + (i * 53) % 90; bg.fillStyle([0x3a1f78, 0x123f66, 0x5c1f55][i % 3], 1).fillRect(i * 60 - 10, 240 - h, 48, h); for (let k = 10; k < h - 8; k += 14) bg.fillStyle(0xb8fff0, 0.7).fillRect(i * 60 + 2 + (k * 3) % 26, 240 - h + k, 5, 5); }
    const track = filmAdd(scene.add.graphics()), bar = filmAdd(scene.add.graphics());
    const bug = filmAdd(scene.add.container(400, 250)), bugB = scene.add.graphics(), bugG = scene.add.graphics();
    drawBucket(bugB, -1); drawGlitch(bugG, 0); bugG.y = -22;
    bug.add([bugG, bugB]); bug.setDepth(3513);
    const me = filmAdd(scene.add.container(400, 560)), mb = scene.add.graphics();
    drawBucket(mb, -1);
    me.add([scene.add.sprite(0, -20, 'playerCyber', FRAME.HAPPY).setOrigin(0.5, 0.95).setScale(1.7), mb]); me.setScale(2.1).setDepth(3515);
    const items = [];
    for (let at = 260; at < COAST_LEN - 120; at += 46 + Math.random() * 26) {
        const star = Math.random() < 0.6;
        items.push({ at, star, lane: -0.8 + Math.random() * 1.6, o: filmAdd(scene.add.text(0, -99, star ? '⭐' : '🚧', { fontSize: '64px' }).setOrigin(0.5, 1)).setVisible(false) });
    }
    film.coast = { track, bar, bug, bugG, me, items, chase, d: 0, lean: 0, aim: 0, px: scene.input.activePointer.x, stars: 0, dizzy: 0, over: false };
    filmSay(chase ? 'Hey! The Glitch took my bucket! After it!' : 'Wheee! Hold on tight!');
    filmAt(scene, 3200, () => film.caption.setText('⬅ Lean left and right! ➡'));
    filmAt(scene, 6500, () => film.caption.setText(''));
    Sounds.pulley(1);
}

// Track point at z (0 = here ... 1 = far away), lane -1..1
function coastAt(C, z, lane) {
    const s = 1 / (1 + z * 7), far = 1 - s, d = C.d + z * COAST_SEE;
    return { x: 400 + (Math.sin(d * 0.011) - Math.sin(C.d * 0.011)) * 260 * far + lane * 250 * s, y: 232 + 330 * s + (Math.sin(d * 0.017) - Math.sin(C.d * 0.017)) * 60 * far, s };
}

function updateCoaster(scene) {
    const C = film.coast, p = scene.input.activePointer, g = C.track.clear();
    if (!C.over) C.d += C.dizzy > 0 ? 0.5 : 1;
    if (C.dizzy > 0) C.dizzy--;
    if (Math.abs(p.x - C.px) > 2 || p.isDown) { C.px = p.x; C.aim = (p.x - 400) / 250; }
    if (keys.LEFT.isDown || keys.A.isDown) C.aim = C.lean - 0.4; else if (keys.RIGHT.isDown || keys.D.isDown) C.aim = C.lean + 0.4;
    C.aim = Phaser.Math.Clamp(C.aim, -1, 1);
    C.lean += Phaser.Math.Clamp(C.aim - C.lean, -0.05, 0.05);
    // the track: planks, then two rails
    for (let k = 20; k >= 0; k--) {
        const z = (k * 12 - C.d % 12) / COAST_SEE;
        if (z < 0) continue;
        const a = coastAt(C, z, -1.15), b = coastAt(C, z, 1.15);
        g.lineStyle(Math.max(1, 15 * a.s), k % 2 ? 0x5a3fd0 : 0x3a2a90, 1).lineBetween(a.x, a.y, b.x, b.y);
    }
    for (const lane of [-1.15, 1.15]) for (let k = 0; k < 24; k++) { const a = coastAt(C, k / 24, lane), b = coastAt(C, (k + 1) / 24, lane); g.lineStyle(Math.max(1.5, 9 * a.s), 0x25e6ff, 1).lineBetween(a.x, a.y, b.x, b.y); }
    for (const I of C.items) {
        const z = (I.at - C.d) / COAST_SEE;
        if (I.gone || z > 1) continue;
        if (z < 0.02) {
            I.gone = true; I.o.setVisible(false);
            if (Math.abs(I.lane - C.lean) > 0.38) continue;
            if (I.star) { C.stars++; if (C.stars % 3 === 0) addStars(1); else Sounds.coin(); }
            else { C.dizzy = 50; Sounds.bonk(); scene.cameras.main.shake(180, 0.008); }
            continue;
        }
        const q = coastAt(C, z, I.lane);
        I.o.setVisible(true).setPosition(q.x, q.y).setScale(q.s * 1.3);
    }
    const k = Math.min(1, C.d / COAST_LEN), q = coastAt(C, 0.55 - k * 0.42, Math.sin(C.d * 0.02) * 0.6);
    C.bug.setVisible(C.chase).setPosition(q.x, q.y).setScale(q.s * 2);
    if (Math.floor(C.d) % 4 === 0) drawGlitch(C.bugG, Math.floor(C.d));
    C.me.setPosition(400 + C.lean * 250, 580 + Math.sin(C.d * 0.5) * 2).setAngle((C.aim - C.lean) * 22 + (C.dizzy > 0 ? Math.sin(C.dizzy * 0.5) * 12 : 0));
    C.bar.clear().fillStyle(0x2c3e50, 1).fillRoundedRect(200, 100, 400, 16, 8).fillStyle(0xff3fd0, 1).fillRoundedRect(200, 100, Math.max(16, 400 * k), 16, 8);
    if (k < 1 || C.over) return;
    C.over = true;
    filmSay(C.chase ? 'Got you, little Glitch!' : 'That was fun!');
    film.caption.setText(C.chase ? '👾 Got you!' : '🎢 Wheee!');
    Sounds.cheer();
    filmAt(scene, 1900, () => endFilm(scene));
}
