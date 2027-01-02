// ===========================
// 🥚 THE BABY MUNCHER
// ===========================
// An egg lies at the bottom of the cyber city. Touch it: it rolls along with
// you and hatches after HATCH frames of playing. The baby follows you
// everywhere, also in the next game (store 'baby' { hatch, fed }). Click it:
// chips and hearts; it grows a little each time, until BABY_BIG.

const EGG_AT = { room: 'cyberDown', x: 10.8, y: 5.2 }, HATCH = 60 * 12, BABY_BIG = 8;
let baby = null, egg = null;

function drawEgg(g) {
    g.fillStyle(0x000000, 0.25).fillEllipse(0, 0, 30, 11);
    g.fillStyle(0xfff0c8, 1).fillEllipse(0, -19, 32, 40);
    g.fillStyle(0xff8fc8, 1).fillCircle(-7, -24, 5).fillCircle(8, -14, 4).fillCircle(4, -31, 3).fillCircle(-5, -9, 3);
}

function createBaby(scene) {
    if (store.get('baby', null)) { makeBaby(scene); return; }
    egg = cityThing(scene, EGG_AT, 40, 44, {});
    const g = scene.add.graphics();
    drawEgg(g);
    egg.sprite.add(g);
    clickToWalk(egg, 44, 50);
    scene.tweens.add({ targets: g, angle: { from: -7, to: 7 }, yoyo: true, repeat: -1, duration: 420 });
}

function makeBaby(scene) {
    const D = store.get('baby'), R = ROOMS[player.room];
    baby = cityThing(scene, { room: player.room, x: player.gx - R.x0, y: player.gy - R.y0 }, 44, 44, { ...D, t: 0, rest: 0 });
    baby.eggG = scene.add.graphics();
    drawEgg(baby.eggG);
    baby.big = scene.add.container(0, 0);
    baby.shut = muncherFace(scene, 0xff8fc8, false); baby.open = muncherFace(scene, 0xff8fc8, true);
    baby.big.add([baby.shut, baby.open]);
    baby.sprite.add([baby.eggG, baby.big]);
    baby.sprite.setInteractive({ hitArea: new Phaser.Geom.Rectangle(2, -16, 40, 42), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    baby.sprite.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); if (!frozen() && !eaten) careForBaby(scene); });
}
function saveBaby() { store.set('baby', { hatch: baby.hatch, fed: baby.fed }); }

function careForBaby(scene) {
    if (baby.hatch > 0) { Sounds.pop(); showBubble(baby, '*wobble wobble*', 1200); return; }
    if (baby.rest > 0) return;
    baby.rest = 100;
    baby.t = 0;
    Sounds.munch();
    if (baby.fed < BABY_BIG) { baby.fed++; saveBaby(); }
    showBubble(baby, baby.fed >= BABY_BIG ? 'Mama! 💕' : ['Nom! 🍟💕', 'Yum yum! 💕', 'Hee hee! 💕'][baby.fed % 3], 1800);
}

function updateBaby(scene) {
    if (egg) {
        if (player.room === egg.room && player.idle < AUTOPILOT_AFTER && !eaten && Math.hypot(egg.gx - player.gx, egg.gy - player.gy) < 0.85) {
            egg.sprite.destroy();
            egg = null;
            store.set('baby', { hatch: HATCH, fed: 0 });
            makeBaby(scene);
            Sounds.cheer();
            say(player, 'An egg! It is wobbling! I will look after it!', 3500);
        }
        return;
    }
    if (!baby) return;
    updateBubble(baby);
    const R = ROOMS[player.room];
    if (baby.room !== player.room) { baby.room = player.room; baby.gx = player.gx; baby.gy = player.gy; }
    // it walks to a spot BESIDE the kitten (left on screen), so you can always click it
    const tx = Phaser.Math.Clamp(player.gx - 0.8, R.x0 + 0.3, R.x0 + R.w - 0.3), ty = Phaser.Math.Clamp(player.gy + 0.8, R.y0 + 0.3, R.y0 + R.h - 0.3);
    const dx = tx - baby.gx, dy = ty - baby.gy, far = Math.hypot(dx, dy) > 0.12;
    if (far) { if (Math.abs(dx) > Math.abs(dy)) baby.gx += Math.sign(dx) * 0.057; else baby.gy += Math.sign(dy) * 0.057; }
    baby.t++;
    if (baby.rest > 0) baby.rest--;
    if (baby.hatch > 0 && --baby.hatch % 120 === 0) {
        saveBaby();
        if (baby.hatch === 0) { Sounds.cheer(); showBubble(baby, 'Mew... munch! 💕', 2500); say(player, 'It hatched! A baby muncher!', 3500); }
    }
    const isEgg = baby.hatch > 0, size = 0.45 + baby.fed * 0.03, open = baby.rest > 40 ? baby.rest % 14 < 7 : baby.t > 1800 && baby.t % 60 < 20;
    if (!isEgg && baby.t % 1800 === 0) showBubble(baby, 'Hungry! 🍟?', 3000);
    baby.eggG.setVisible(isEgg).setAngle(far ? Math.sin(baby.t * 0.2) * 20 : Math.sin(baby.t * 0.1) * 5);
    baby.big.setVisible(!isEgg).setScale(size);
    baby.open.setVisible(open); baby.shut.setVisible(!open);
    const w = gridToWorld(baby.gx, baby.gy);
    baby.sprite.setPosition(w.x, w.y - (far && !isEgg ? Math.abs(Math.sin(baby.t * 0.25)) * 7 : 0)).setDepth(100 + baby.gx - R.x0 + baby.gy - R.y0);
}
