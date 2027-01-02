// ===========================
// THE CYBER CITY: trapped robots, munchers and buckets
// ===========================
// Owner asked: "you go in the cyber city with robots who are trapped in there
// and there are these creatures that trie to eat anything and there are
// buckets that transport you down and up".
// Three floors: cyberUp / cyber (middle, where the vent comes out) /
// cyberDown, joined by BUCKETS (walk into one to ride it). Free the 6 ROBOTS
// (walk up to a cage): they give you the 💎 power crystal and switch on the
// portal (top floor) -> portalFilm (crash.js) -> home.
// MUNCHERS chase you when you come close. Caught = gulp, then spat out at the
// start of that floor ("Too furry!"): nothing is lost. 🍟 (button or Space)
// throws chips: they always go for the chips first.
// Saved in store 'hunt': robots: [indexes freed].

const CITY = ['cyberUp', 'cyber', 'cyberDown'];
const ROBOTS = [
    { room: 'cyber', x: 5, y: 2.3, c: 0xff8f5a }, { room: 'cyber', x: 5.5, y: 8, c: 0x6fd66a },
    { room: 'cyberDown', x: 9.5, y: 2.5, c: 0xffd84d }, { room: 'cyberDown', x: 8, y: 8, c: 0xff7ab8 },
    { room: 'cyberUp', x: 9, y: 2, c: 0x7ab8ff }, { room: 'cyberUp', x: 3, y: 8, c: 0xc79bff }
];
const BUCKETS = [
    { room: 'cyber', x: 9.5, y: 2.2, to: 'cyberUp', dir: -1 }, { room: 'cyber', x: 10, y: 7.8, to: 'cyberDown', dir: 1 },
    { room: 'cyberUp', x: 10, y: 7.8, to: 'cyber', dir: 1 }, { room: 'cyberDown', x: 2.2, y: 2.4, to: 'cyber', dir: -1 }
];
const MUNCHERS = [
    { room: 'cyber', x: 7.5, y: 5, c: 0x9b4fd6 },
    { room: 'cyberDown', x: 7.5, y: 5.5, c: 0xe0603a }, { room: 'cyberDown', x: 4.5, y: 7.5, c: 0x3aa86a },
    { room: 'cyberUp', x: 6, y: 3.5, c: 0xd63f8b }, { room: 'cyberUp', x: 4.2, y: 6.2, c: 0x9b4fd6 }
];
const CITY_START = { cyber: [2, 5.5], cyberDown: [4.1, 2.1], cyberUp: [8.1, 8.1] };
const PORTAL_AT = { x: 3, y: 2.6 };
const MUNCH_SEE = 3.6, MUNCH_RUN = 0.036, MUNCH_WALK = 0.02;      // the kitten walks at 0.06
const robots = [], munchers = [], buckets = [], chips = [];
let cyberBack = null, portal = null, chipBtn = null, eaten = null, safeT = 0;

function drawCyberBack(scene) {
    cyberBack = scene.add.container(0, 0).setScrollFactor(0).setDepth(-10);
    const g = scene.add.graphics();
    g.fillStyle(0x05060f, 1).fillRect(0, 0, 800, 600);
    g.lineStyle(1, 0x1b4f7a, 0.5);
    for (let x = 0; x <= 800; x += 40) g.lineBetween(x, 0, x, 600);
    for (let y = 0; y <= 600; y += 40) g.lineBetween(0, y, 800, y);
    cyberBack.add(g);
    for (let i = 0; i < 16; i++) {                       // falling computer code
        const code = Array.from({ length: 9 }, () => (Math.random() < 0.5 ? '0' : '1')).join('\n');
        const t = scene.add.text(20 + i * 50, -180, code, { fontSize: '16px', color: i % 3 ? '#1fd98a' : '#e04fd0' }).setAlpha(0.55);
        cyberBack.add(t);
        scene.tweens.add({ targets: t, y: 620, duration: 6000 + (i * 1700) % 5000, delay: (i * 900) % 5000, repeat: -1 });
    }
}

const CITY_BLOCKS = {       // [x, y, height, colour]
    cyber: [[2, 0.2, 80, 0x8a3ffc], [6.6, 0.2, 100, 0x0f8fd6], [10.8, 0.2, 60, 0xd63fb8], [0.2, 8.6, 50, 0x8a3ffc], [0.2, 2.6, 70, 0x0f8fd6]],
    cyberDown: [[4.5, 0.2, 60, 0x1a9a6a], [7.2, 0.2, 90, 0x0f8fd6], [10.6, 0.2, 110, 0x1a9a6a], [0.2, 5, 80, 0x8a3ffc], [0.2, 8.4, 60, 0x0f8fd6]],
    cyberUp: [[6, 0.2, 110, 0xd63fb8], [10.8, 0.2, 70, 0x8a3ffc], [0.2, 5.4, 60, 0xd63fb8], [0.2, 8.6, 90, 0x0f8fd6]]
};
function drawCyberPlace(scene, R, key) {
    const g = scene.add.graphics().setDepth(5);
    g.lineStyle(2, 0x25e6ff, 0.45);
    const line = (x1, y1, x2, y2) => { const a = gridToWorld(R.x0 + x1, R.y0 + y1), b = gridToWorld(R.x0 + x2, R.y0 + y2); g.lineBetween(a.x, a.y, b.x, b.y); };
    for (let x = 0; x <= R.w; x++) line(x, 0, x, R.h);
    for (let y = 0; y <= R.h; y++) line(0, y, R.w, y);
    for (const [x, y, h, c] of CITY_BLOCKS[key]) {
        isoBox(scene, R.x0 + x, R.y0 + y, 1, 1, h, c);
        const e = scene.add.graphics().setDepth(boxDepth(x, y, 1, 1) + 0.01), p = gridToWorld(R.x0 + x + 1, R.y0 + y + 1);
        for (let k = 14; k < h - 6; k += 14) e.fillStyle(0xb8fff0, 0.9).fillRect(p.x + 6, p.y - k - 6, 5, 5).fillRect(p.x - 12, p.y - k - 6, 5, 5).fillRect(p.x + 16, p.y - k - 11, 5, 5);
    }
}

// --- making everything -----------------------------------------------------

// A container standing at room grid x, y; has what showBubble/say need
function cityThing(scene, D, w, h, extra) {
    const R = ROOMS[D.room], T = { room: D.room, gx: R.x0 + D.x, gy: R.y0 + D.y, ...extra };
    const p = gridToWorld(T.gx, T.gy);
    T.sprite = scene.add.container(p.x, p.y).setDepth(100 + D.x + D.y).setSize(w, h);
    return T;
}
// Clicking it walks the kitten there (hit box stands on the floor point)
function clickToWalk(T, w, h, dx = 0, dy = 0) {
    T.sprite.setInteractive({ hitArea: new Phaser.Geom.Rectangle(T.sprite.width / 2 - w / 2, T.sprite.height / 2 - h, w, h + 6), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    T.sprite.on('pointerdown', (q, lx, ly, e) => { e.stopPropagation(); if (frozen() || eaten) return; if (T !== baby && babyUnder(q)) careForBaby(T.sprite.scene); else { T.near = false; steerTo(T.gx + dx, T.gy + dy); } });
}

function createCyber(scene) {
    if (!hunt.robots) hunt.robots = [];
    ROBOTS.forEach((D, i) => robots.push(makeRobot(scene, D, i)));
    BUCKETS.forEach(D => buckets.push(makeBucket(scene, D)));
    MUNCHERS.forEach((D, i) => munchers.push(makeMuncher(scene, D, i)));

    portal = cityThing(scene, { room: 'cyberUp', ...PORTAL_AT }, 84, 110, {});
    portal.sprite.setDepth(portal.sprite.depth - 1);
    portal.ring = scene.add.graphics().setPosition(0, -48);
    portal.sprite.add(portal.ring);
    drawPortal(portal.ring, robotsLeft() === 0);
    clickToWalk(portal, 84, 110, 0.3, 0.3);
    scene.tweens.add({ targets: portal.ring, scaleX: 0.9, scaleY: 1.05, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.inOut' });

    chipBtn = bigButton(scene, 690, 560, '🍟 Throw!', () => throwChips(scene), { depth: 1500, w: 180, color: 0xe0952a });
    scene.input.keyboard.on('keydown-SPACE', () => { if (chipBtn.visible) throwChips(scene); });
}

function robotsLeft() { return ROBOTS.length - ((hunt && hunt.robots) || []).length; }

function drawRobot(g, colour) {
    g.fillStyle(0x000000, 0.3).fillEllipse(0, 0, 46, 18);
    g.fillStyle(0x59627a, 1).fillRect(-12, -14, 8, 14).fillRect(4, -14, 8, 14);
    g.fillStyle(colour, 1).fillRoundedRect(-16, -38, 32, 26, 5).fillRoundedRect(-19, -66, 38, 27, 7);
    g.fillStyle(0x59627a, 1).fillRect(-23, -36, 6, 18).fillRect(17, -36, 6, 18).fillRect(-1.5, -76, 3, 10);
    g.fillStyle(0xff5d7a, 1).fillCircle(0, -78, 4);
    g.fillStyle(0x10182c, 1).fillRoundedRect(-15, -61, 30, 17, 4);
    g.fillStyle(0x7dffb0, 1).fillCircle(-7, -54, 4).fillCircle(7, -54, 4).fillRect(-5, -48, 10, 2);
    g.fillStyle(0xffffff, 0.8).fillRect(-8, -32, 16, 4);
}

function makeRobot(scene, D, i) {
    const B = cityThing(scene, D, 50, 66, { i, name: 'robot' + i, voice: { v: ['john', 'kusal', 'joe', 'danny', 'sam', 'ryan'][i], rate: 1.12 }, free: hunt.robots.includes(i) });
    const g = scene.add.graphics();
    drawRobot(g, D.c);
    B.body = g;
    B.sprite.add(g);
    if (!B.free) {
        const c = B.cage = scene.add.graphics();
        c.fillStyle(0xff3f6a, 0.14).fillRect(-30, -86, 60, 90);
        c.lineStyle(4, 0xff3f6a, 1).strokeRect(-30, -86, 60, 90);
        for (const x of [-15, 0, 15]) c.lineStyle(3, 0xff3f6a, 0.9).lineBetween(x, -86, x, 4);
        B.sprite.add(c);
    }
    clickToWalk(B, 60, 90, 0.5, 0.5);
    return B;
}

function drawBucket(g, dir) {
    g.lineStyle(3, 0xdfe6ec, 1).beginPath().arc(0, -34, 26, Math.PI, 0).strokePath();
    g.fillStyle(0x6a7486, 1).fillEllipse(0, -34, 54, 18);
    g.fillStyle(0x2a3040, 1).fillEllipse(0, -34, 46, 13);
    g.fillStyle(0x8f9bb0, 1).fillPoints([{ x: -27, y: -33 }, { x: -18, y: -26 }, { x: 0, y: -24 }, { x: 18, y: -26 }, { x: 27, y: -33 }, { x: 19, y: 2 }, { x: 8, y: 6 }, { x: -8, y: 6 }, { x: -19, y: 2 }], true);
    g.fillStyle(0xffe066, 1);
    if (dir < 0) g.fillTriangle(-9, -8, 9, -8, 0, -20); else g.fillTriangle(-9, -18, 9, -18, 0, -6);
}

function makeBucket(scene, D) {
    const B = cityThing(scene, D, 60, 60, { to: D.to, dir: D.dir });
    const rope = scene.add.graphics(), g = scene.add.graphics();
    rope.lineStyle(3, 0xd9c08a, 1).lineBetween(0, -62, 0, -700);
    drawBucket(g, D.dir);
    B.sprite.add([rope, g]);
    clickToWalk(B, 60, 66);
    const R = ROOMS[D.room], p = gridToWorld(R.x0 + D.x, R.y0 + D.y);
    scene.add.text(p.x, p.y + 20, D.dir < 0 ? '⬆ Up' : '⬇ Down', { fontSize: '14px', color: '#fff', fontStyle: 'bold', backgroundColor: '#2c3e50cc', padding: { x: 5, y: 2 } }).setOrigin(0.5).setDepth(99);
    return B;
}

function muncherFace(scene, color, open) {
    const dark = Phaser.Display.Color.ValueToColor(color).darken(18).color;
    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.3).fillEllipse(0, 0, 58, 20);
    for (let a = 0; a < 18; a++) { const t = a / 18 * Math.PI * 2; g.fillStyle(dark, 1).fillCircle(Math.cos(t) * 25, -28 + Math.sin(t) * 23, 7); }     // fluff
    g.fillStyle(color, 1).fillEllipse(0, -28, 52, 48);
    g.fillStyle(0xffe066, 1).fillTriangle(-20, -48, -9, -52, -19, -64).fillTriangle(20, -48, 9, -52, 19, -64);
    g.fillStyle(0xffffff, 1).fillCircle(-9, -40, 8).fillCircle(9, -40, 8);
    g.fillStyle(0x17132e, 1).fillCircle(-7, -39, 4).fillCircle(7, -39, 4);
    g.fillStyle(0x3a1030, 1).fillEllipse(0, open ? -18 : -20, 38, open ? 26 : 8);
    if (open) g.fillStyle(0xff7a9c, 1).fillEllipse(0, -10, 20, 9);
    g.fillStyle(0xffffff, 1);
    for (const x of [-12, -4, 4, 12]) g.fillTriangle(x - 4, open ? -28 : -23, x + 4, open ? -28 : -23, x, open ? -20 : -17);
    return g;
}

function makeMuncher(scene, D, i) {
    const M = cityThing(scene, D, 64, 58, { i, name: 'muncher' + i, path: [], wait: 60 + i * 40, t: i * 13, full: 0, chew: 0 });
    M.shut = muncherFace(scene, D.c, false); M.open = muncherFace(scene, D.c, true);
    M.sprite.add([M.shut, M.open]);
    return M;
}

// A tall oval doorway: dark when off, a colourful swirl when on
function drawPortal(g, on) {
    g.clear();
    const cols = on ? [0xff5de0, 0x8a3ffc, 0x25e6ff, 0x7dffb0, 0xffffff] : [0x4a5068, 0x343950, 0x22263a, 0x191c2c, 0x12141f];
    cols.forEach((c, i) => g.fillStyle(c, 1).fillEllipse(0, 0, 80 - i * 15, 108 - i * 20));
}

// --- every frame -----------------------------------------------------------

function updateCyber(scene) {
    const here = CITY.includes(player.room);
    chipBtn.setVisible(here && !!hunt.chips && !photoing);
    for (const T of [...robots, ...munchers]) updateBubble(T);
    if (!here) return;
    if (safeT > 0) safeT--;
    if (eaten) updateEaten(scene);
    for (const M of munchers) if (M.room === player.room) updateMuncher(scene, M);
    for (const B of robots) if (B.free && B.room === player.room) B.body.y = -Math.abs(Math.sin(scene.time.now / 220 + B.i)) * 8;     // happy hops
    for (const c of [...chips]) if (++c.age > 900) dropChip(c);
    if (eaten || player.mag || player.idle > AUTOPILOT_AFTER) return;

    const far = T => Math.hypot(T.gx - player.gx, T.gy - player.gy);
    for (const B of robots) if (B.room === player.room && !B.free && far(B) < 0.95) { freeRobot(scene, B); break; }
    for (const B of buckets) if (B.room === player.room && far(B) < 0.6) { if (sameStops(scene)) return; if (!glitchSteals(scene, B)) rideBucket(scene, B); return; }
    if (player.room === 'cyberUp') {
        const near = far(portal) < 0.9;
        if (near && !portal.near) {
            if (robotsLeft() === 0 && !kingHungry()) { portalFilm(scene); return; }
            say(player, robotsLeft() ? 'The portal is off. I must free the robots first!' : 'King Muncher is in the way!', 3000);
        }
        portal.near = near;
    }
}

function openCage(scene, B) {
    const c = B.cage;
    B.free = true; B.cage = null;
    if (c) scene.tweens.add({ targets: c, y: -160, alpha: 0, duration: 700, ease: 'Quad.in', onComplete: () => c.destroy() });
}

function freeRobot(scene, B) {
    hunt.robots.push(B.i);
    saveHunt();
    Sounds.clank();
    addStars(1, B.sprite.x + 40, B.sprite.y - 60);
    Sounds.cheer();
    openCage(scene, B);
    if (robotsLeft() === 0) {
        drawPortal(portal.ring, true);
        say(B, 'We are all free! Take this power crystal! The portal is on, go up!', 6000);
        const t = scene.add.text(B.sprite.x, B.sprite.y - 90, '💎', { fontSize: '44px' }).setOrigin(0.5).setDepth(1455);
        scene.tweens.add({ targets: t, x: player.sprite.x, y: player.sprite.y - 30, scale: 0.5, delay: 900, duration: 900, onComplete: () => t.destroy() });
    } else say(B, ['Thank you! I will come with you, my friend!', 'Hooray! I am free!', 'I was stuck in there for ages!', 'You saved me! Watch out for the munchers!', 'Free at last! Dance time!'][hunt.robots.length - 1], 3500);
    showGoal();
}

// Ride to another floor. `cutscene` freezes the game meanwhile.
function rideBucket(scene, B) {
    cutscene = true;
    player.path = [];
    const s = player.sprite, home = { x: B.sprite.x, y: B.sprite.y, d: B.sprite.depth }, cam = scene.cameras.main;
    if (player.bubble) { player.bubble.destroy(); player.bubble = null; }
    s.setFrame(FRAME.HAPPY).setPosition(home.x, home.y - 14).setDepth(1441);
    B.sprite.setDepth(1442);
    Sounds.pulley(B.dir);
    scene.tweens.add({ targets: [s, B.sprite], y: `+=${B.dir * 430}`, duration: 1300, ease: 'Sine.in' });
    cam.fadeOut(1250, 0, 0, 0);
    cam.once('camerafadeoutcomplete', () => {
        scene.tweens.killTweensOf([s, B.sprite]);          // or it flies off again after we put it back
        B.sprite.setPosition(home.x, home.y).setDepth(home.d);
        const back = BUCKETS.find(b => b.room === B.to && b.to === B.room), [bx, by] = besideBucket(back);
        placeInRoom(B.to, bx, by);
        calmFloor(B.to);
        const w = gridToWorld(player.gx, player.gy);
        s.setPosition(w.x, w.y);
        lookAtRoom(scene, B.to);
        showGoal();
        cutscene = false;
        cam.fadeIn(300);
    });
}

// Arriving: a few safe seconds, and the munchers go back to their places
function calmFloor(room) {
    safeT = 150;
    if (friendsIn(room).length) return;                      // a friend is playing with them (online.js)
    for (const M of munchers) if (M.room === room) { const D = MUNCHERS[M.i]; M.gx = ROOMS[room].x0 + D.x; M.gy = ROOMS[room].y0 + D.y; M.path = []; M.wait = 60; }
}

// --- munchers ----------------------------------------------------------------

function throwChips(scene) {
    if (frozen() || eaten || chips.filter(c => c.mine).length >= 3) return;
    player.idle = 0;
    const R = ROOMS[player.room], far = T => Math.hypot(T.gx - player.gx, T.gy - player.gy);
    const forKing = player.room === 'cyberUp' && kingHungry() && far(king) < 5.5;       // he comes first
    const M = forKing ? king : munchers.filter(m => m.room === player.room).sort((a, b) => far(a) - far(b))[0];
    if (!M) return;
    // over the muncher's head, away from the kitten
    const d = far(M) || 1, k = forKing ? (d - 0.7) / d : Math.min(d + 1.5, 4.5) / d;
    const gx = Phaser.Math.Clamp(player.gx + (M.gx - player.gx) * k, R.x0 + 0.6, R.x0 + R.w - 0.6), gy = Phaser.Math.Clamp(player.gy + (M.gy - player.gy) * k, R.y0 + 0.6, R.y0 + R.h - 0.6);
    flyChip(scene, player, gx, gy, forKing, true);
    emitEvent('chip', { gx, gy, k: forKing ? 1 : 0 });
    player.waveT = 25;
    Sounds.pop();
}
function flyChip(scene, from, gx, gy, forKing, mine) {
    const R = ROOMS[player.room], p = gridToWorld(gx, gy), c = { gx, gy, room: player.room, king: forKing, mine, wait: 0, age: 0, landed: false };
    c.s = scene.add.text(from.sprite.x, from.sprite.y - 30, '🍟', { fontSize: '28px' }).setOrigin(0.5, 0.8).setDepth(1440);
    scene.tweens.add({ targets: c.s, x: p.x, y: p.y, angle: 360, duration: 450, onComplete: () => { c.landed = true; if (c.s.active) c.s.setDepth(99 + gx - R.x0 + gy - R.y0); } });
    chips.push(c);
}
function dropChip(c) { c.s.scene.tweens.killTweensOf(c.s); c.s.destroy(); chips.splice(chips.indexOf(c), 1); }

function updateMuncher(scene, M) {
    const s = M.sprite, R = ROOMS[M.room];
    M.t++;
    if (!amBoss()) { followMuncher(scene, M); return; }       // a friend's game moves them (online.js)
    let sp = MUNCH_WALK, goal = null, open = false;
    for (const c of [...chips]) if (c.room !== player.room) dropChip(c);
    const chip = chips.filter(c => c.landed && !c.king).sort((a, b) => Math.hypot(a.gx - M.gx, a.gy - M.gy) - Math.hypot(b.gx - M.gx, b.gy - M.gy))[0];
    // the nearest kitten it can see: you, or a friend
    const prey = [...(tasty() ? [player] : []), ...friendsIn(player.room).filter(o => !o.safe)]
        .map(who => ({ who, d: Math.hypot(who.gx - M.gx, who.gy - M.gy) })).sort((a, b) => a.d - b.d)[0], d = prey ? prey.d : 99;
    if (M.chew > 0) {                                       // munch munch
        M.chew--;
        open = M.chew % 16 < 8;
        if (M.chew % 32 === 0) Sounds.munch();
        if (M.chew === 0) M.full = 150;
    } else if (eaten) {
        open = eaten.by === M && eaten.t % 20 < 6;
    } else if (chip) {
        goal = chip; sp = 0.05; open = true;
        if (Math.hypot(chip.gx - M.gx, chip.gy - M.gy) < 0.3) { dropChip(chip); M.chew = 200; M.path = []; showBubble(M, 'Nom nom nom! 🍟', 2800); }
    } else if (M.full > 0) {
        M.full--;
    } else if (d < (alarmT > 0 ? 20 : MUNCH_SEE)) {           // alarmT: you sneezed! (sneak.js)
        goal = prey.who; sp = MUNCH_RUN; open = M.t % 24 < 12;
        if (!M.saw) { M.saw = true; showBubble(M, 'Food?! 😋', 1200); Sounds.munch(); }
        if (prey.who === player && d < 1.1 && friendHelps(M)) return;
        if (prey.who === player && d < 0.55) { gulp(M); return; }
    }
    if (d > MUNCH_SEE + 1) M.saw = false;
    if (!goal && M.chew <= 0 && !eaten) {                   // wander, one axis at a time, tasting things
        if (M.path.length) goal = M.path[0];
        else if (--M.wait <= 0) {
            const tx = R.x0 + 2.5 + Math.random() * (R.w - 5), ty = R.y0 + 2 + Math.random() * (R.h - 4);
            M.path = [{ gx: tx, gy: M.gy }, { gx: tx, gy: ty }];
            M.wait = 120 + Math.floor(Math.random() * 200);
            if (Math.random() < 0.4) { showBubble(M, ['Yum, a sock! 🧦', 'Crunch! A phone! 📱', 'Mmm, a boot! 🥾', 'Tasty floor!'][Math.floor(Math.random() * 4)], 1800); M.chew = 90; }
        }
    }
    if (goal) {
        const dx = goal.gx - M.gx, dy = goal.gy - M.gy;
        // one axis at a time here too: the longer one first
        if (Math.hypot(dx, dy) < sp) { M.gx = goal.gx; M.gy = goal.gy; M.path.shift(); }
        else if (Math.abs(dx) > Math.abs(dy)) M.gx += Math.sign(dx) * Math.min(sp, Math.abs(dx));
        else M.gy += Math.sign(dy) * Math.min(sp, Math.abs(dy));
    }
    M.open.setVisible(open); M.shut.setVisible(!open);
    const w = gridToWorld(M.gx, M.gy);
    s.setPosition(w.x, w.y - (goal ? Math.abs(Math.sin(M.t * 0.18)) * 6 : 0)).setDepth(100 + M.gx - R.x0 + M.gy - R.y0);
}

// May a muncher (or the king) eat you now?
function tasty() { return safeT <= 0 && !eaten && !player.up && !player.dis && player.idle < AUTOPILOT_AFTER; }

// Gulp! ... ptooey! (silly, never scary: you only go back to the start of the floor)
function gulp(M) {
    eaten = { by: M, t: 75 };
    player.path = [];
    player.sprite.setVisible(false);
    Sounds.munch();
    showBubble(M, 'GULP!', 1200);
}
function updateEaten(scene) {
    if (--eaten.t > 0) return;
    const M = eaten.by, [x, y] = CITY_START[player.room];
    eaten = null;
    showBubble(M, 'Bleh! Too furry! 🤢', 2000);
    M.full = 240;
    if (M !== king) emitEvent('full', { i: M.i, len: 240 });
    Sounds.pop();
    player.sprite.setVisible(true);
    player.idle = 0;
    placeInRoom(player.room, x, y);
    safeT = 180;
    say(player, 'Eww! I am all slimy!', 2500);
}
