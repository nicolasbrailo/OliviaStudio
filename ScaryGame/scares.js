// ===========================
// SCARES: the jump scare face, the doll, little random frights
// ===========================
// Jump scares can be turned off in Options (store 'jumpScares'): then being
// caught only fades to black.

let jumpScaresOn = store.get('jumpScares', true), scareT = 60 * 18, doll = null, shadowSprite = null, shadowT = 0;

// The big face, drawn round (0,0), about 440 px tall. Silly, no teeth.
function makeFace(scene, depth) {
    const g = scene.add.graphics().setScrollFactor(0).setDepth(depth);
    g.fillStyle(0x6d649c, 1).fillEllipse(0, 10, 350, 470);
    g.fillStyle(0xe4dfd8, 1).fillEllipse(0, 0, 300, 420);
    for (const k of [-1, 1]) {
        g.fillStyle(0x2a2438, 1).fillEllipse(k * 62, -50, 74, 92);
        g.fillStyle(0xffffff, 1).fillCircle(k * 62 + 14, -72, 13).fillCircle(k * 62 - 12, -34, 6);
        g.fillStyle(0xe9a9b4, 1).fillEllipse(k * 98, 34, 48, 30);
    }
    g.fillStyle(0x5a3348, 1).slice(0, 52, 62, 0, Math.PI).fillPath();
    g.fillStyle(0xe88a9a, 1).fillEllipse(0, 92, 56, 34);
    return g;
}

function jumpScare(scene, then) {
    const black = dimScreen(scene, 4400, 0.8);
    const done = extra => { black.destroy(); if (extra) extra.destroy(); then(); };
    if (!jumpScaresOn) { Sounds.heartbeat(0.5); scene.time.delayedCall(900, () => done()); return; }
    const face = makeFace(scene, 4401).setPosition(400, 300).setScale(0.25);
    Sounds.boo();
    scene.tweens.add({ targets: face, scale: 0.9, duration: 600, ease: 'Back.out' });
    scene.tweens.add({ targets: face, angle: { from: -4, to: 4 }, duration: 220, yoyo: true, repeat: 2 });
    scene.tweens.add({ targets: face, alpha: 0, delay: 1000, duration: 350, onComplete: () => done(face) });
}

// A doll that is never where you left it
function createScares(scene) {
    const g = scene.add.graphics();
    g.fillStyle(0x7a2f45, 1).fillTriangle(-11, 0, 11, 0, 0, -24);
    g.fillStyle(0x3a2a20, 1).fillCircle(0, -29, 11).fillRect(-11, -29, 5, 15).fillRect(6, -29, 5, 15);
    g.fillStyle(0xe6dcd0, 1).fillCircle(0, -27, 8);
    g.fillStyle(0x000000, 1).fillCircle(-3, -28, 2.4).fillCircle(3, -28, 2.4).fillRect(-2, -22, 4, 1).fillRect(-3, -23, 1, 1).fillRect(2, -23, 1, 1);
    g.fillStyle(0xe9a9b4, 1).fillCircle(-5.5, -24.5, 1.5).fillCircle(5.5, -24.5, 1.5);
    doll = { ...DOLL_VOICE, g, seen: false, get room() { return player.room; },
        sprite: { scene, displayHeight: 42, get x() { return g.x; }, get y() { return g.y; }, get visible() { return g.visible; } } };
    g.setVisible(false);
    shadowSprite = scene.add.sprite(0, 0, 'itTex', 0).setOrigin(0.5, 0.97).setScale(1.5).setTint(0x000000).setVisible(false);
}
function randomFreeTile(room, minFromPlayer) {
    const R = ROOMS[room], out = [];
    for (let x = 1; x < R.w - 1; x++) for (let y = 1; y < R.h - 1; y++) {
        if (!blocked(room, x, y) && Math.hypot(R.x0 + x + 0.5 - player.gx, R.y0 + y + 0.5 - player.gy) >= minFromPlayer) out.push({ gx: R.x0 + x + 0.5, gy: R.y0 + y + 0.5, d: 100 + x + y + 1 });
    }
    return Phaser.Utils.Array.GetRandom(out);
}
// Called each time you enter a room: always in the nursery, and once you
// have met it, sometimes somewhere else...
function moveDoll(force = false) {
    doll.g.setAngle(0);
    song.hushed = false;
    if (bonus) { doll.g.setVisible(false); return; }
    const here = force || !!ROOMS[player.room].song || player.room === 'nursery' || (doll.seen && ['house', 'city'].includes(phase) && Math.random() < 0.3);
    doll.g.setVisible(here);
    if (!here) return;
    doll.seen = true;
    const t = randomFreeTile(player.room, ROOMS[player.room].song || dollHome ? 3 : 2) || randomFreeTile(player.room, 1.6), w = gridToWorld(t.gx, t.gy);
    doll.gx = t.gx; doll.gy = t.gy;
    doll.g.setPosition(w.x, w.y).setDepth(t.d);
}

function updateScares(scene) {
    if (shadowT > 0 && --shadowT === 0) shadowSprite.setVisible(false);
    if (talking.on || fright || !['house', 'city'].includes(phase) || winT || --scareT > 0) return;
    scareT = 60 * 35 + Math.floor(Math.random() * 60 * 30);
    if (monsterDistance() === 0 || player.hidden) return;
    if (song.on) return;
    if (ultra()) scareT = 60 * 14 + Math.floor(Math.random() * 60 * 12);
    const pick = Math.floor(Math.random() * (ultra() ? 6 : 4));
    if (pick === 0) { Sounds.knock(3); caption('*knock... knock... knock*', 130); }
    else if (pick === 1) dimLight(100);
    else if (pick === 2) { Sounds.creak(0.25); caption('*creeeak*', 100); }
    else if (pick === 3 && !doll.g.visible) Sounds.knock(1);          // she only talks when she is there
    else if (pick === 3) { speak(DOLL_VOICE, 'Will you play with me?'); caption('"Will you play with me?"', 150); }
    else if (pick >= 4) {      // ULTRA only: a shape in the corner, gone before you are sure
        const t = randomFreeTile(player.room, 3.5);
        if (!t) return;
        const w = gridToWorld(t.gx, t.gy);
        shadowSprite.setPosition(w.x, w.y).setDepth(t.d).setAlpha(1).setVisible(true);
        shadowT = 45; dark.flash = Math.max(dark.flash, 0.7); Sounds.sting();
    }
}
