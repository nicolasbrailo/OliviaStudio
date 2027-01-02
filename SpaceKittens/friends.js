// ===========================
// FRIENDS: the robot friend, the ghost fish, and the party at home
// ===========================
// 🤖 The first robot you free follows you everywhere (with friends, online.js:
//    the 1st robot follows player 1, the 2nd player 2 ...), and scares a muncher
//    away when one gets too close (then it needs a rest: FRIEND_REST frames).
// 🐟 A friendly ghost fish floats in the old shop. Come close: it puts
//    sparkles on the spots where the ship pieces hide (hunt.clue).
// 🎉 At home all the robots dance under party lights.

const FRIEND_REST = 900, GHOST_AT = { x: 3, y: 6.3 };
let ghost = null, partyLights = null, partying = false;

function robotFriend() { return robots[hunt.robots[mySlot()]] || null; }

function updateFriend() {
    if (partying || atHome(player.room)) return;
    const busy = team().map((who, slot) => { const F = robots[hunt.robots[slot]]; if (F && who && who.room) followMe(F, who); return F; });
    for (const B of robots) if (B.friend && !busy.includes(B)) {          // that friend left: back to its place
        const D = ROBOTS[B.i], p = gridToWorld(ROOMS[D.room].x0 + D.x, ROOMS[D.room].y0 + D.y);
        Object.assign(B, { friend: false, room: D.room, gx: ROOMS[D.room].x0 + D.x, gy: ROOMS[D.room].y0 + D.y });
        B.sprite.setPosition(p.x, p.y).setDepth(100 + D.x + D.y);
    }
}

function followMe(F, who) {
    if (!F.friend) { F.friend = true; F.rest = 0; F.sprite.disableInteractive(); }      // clicks go through it
    if (F.rest > 0) F.rest--;
    const R = ROOMS[who.room];
    if (F.room !== who.room) {
        F.room = who.room;
        F.gx = Phaser.Math.Clamp(who.gx - 0.9, R.x0 + 0.3, R.x0 + R.w - 0.3); F.gy = who.gy;
    }
    const dx = who.gx - F.gx, dy = who.gy - F.gy, sp = 0.055 * WALK;
    if (Math.hypot(dx, dy) > 1.3) {
        if (Math.abs(dx) > Math.abs(dy)) F.gx += Math.sign(dx) * sp; else F.gy += Math.sign(dy) * sp;
    }
    const w = gridToWorld(F.gx, F.gy);
    F.sprite.setPosition(w.x, w.y).setDepth(100 + F.gx - R.x0 + F.gy - R.y0);
}

// A muncher is very close: does the robot friend save you?
function friendHelps(M) {
    const F = robotFriend();
    if (!F || F.rest > 0 || F.room !== player.room) return babyHelps(M);
    F.rest = FRIEND_REST;
    M.full = 260;
    emitEvent('full', { i: M.i, len: 260 });
    const R = ROOMS[M.room];
    M.path = [{ gx: Phaser.Math.Clamp(M.gx + Math.sign(M.gx - player.gx || 1) * 3, R.x0 + 1.5, R.x0 + R.w - 1.5), gy: M.gy }];
    say(F, 'Beep beep! Leave my friend alone!', 2500);
    showBubble(M, 'Eek! 😱', 1400);
    Sounds.beam();
    return true;
}

function createGhost(scene) {
    ghost = cityThing(scene, { room: 'shop', ...GHOST_AT }, 70, 60, { name: 'ghost', voice: { v: 'alan', rate: 1.1 }, told: false });
    const g = scene.add.graphics();
    g.fillStyle(0xbff4ff, 1).fillEllipse(0, -44, 62, 36).fillTriangle(-24, -44, -50, -62, -50, -26);
    g.fillStyle(0x8fdcf0, 1).fillTriangle(-4, -60, 14, -58, 0, -74).fillTriangle(-6, -30, 8, -30, -4, -18);
    g.fillStyle(0xffffff, 1).fillCircle(16, -48, 7);
    g.fillStyle(0x17304a, 1).fillCircle(18, -48, 4);
    g.lineStyle(2, 0x17304a, 1).beginPath().arc(20, -40, 6, 0.3, 2).strokePath();
    ghost.sprite.add(g).setAlpha(0.1);
    scene.tweens.add({ targets: g, y: -10, yoyo: true, repeat: -1, duration: 1100, ease: 'Sine.inOut' });
    if (hunt.clue) showClues(scene);
}
function updateGhost(scene) {
    updateBubble(ghost);
    if (player.room !== 'shop') { ghost.told = false; return; }
    const near = Math.hypot(ghost.gx - player.gx, ghost.gy - player.gy) < 2.2;
    ghost.sprite.setAlpha(Phaser.Math.Linear(ghost.sprite.alpha, near ? 0.9 : 0.1, 0.05));
    if (!near || ghost.told || player.idle > AUTOPILOT_AFTER) return;
    ghost.told = true;
    Sounds.pop();
    if (piecesLeft()) {
        say(ghost, 'Boo! Ha ha! I am a friendly fish! Look for my sparkles, they show your ship pieces!', 6000);
        if (!hunt.clue) { hunt.clue = true; saveHunt(); showClues(scene); }
    } else say(ghost, 'Boo! Ha ha! Munchers love my old chips! And their king is VERY hungry!', 6000);
}
function showClues(scene) {
    for (const S of spots) if (hunt.where[S.room] === S.i && !hunt.found.includes(S.room)) {
        S.clue = scene.add.text(S.g.x, S.g.y - 62, '✨', { fontSize: '28px' }).setOrigin(0.5).setDepth(1400);
        scene.tweens.add({ targets: S.clue, scale: 1.4, yoyo: true, repeat: -1, duration: 500 });
    }
}

// All the robots came along: dance party!
function updateParty(scene) {
    if (player.room !== 'home') return;
    if (STORY) { storyParty(scene); return; }                // this planet's friends dance instead (quests.js)
    const R = ROOMS.home, t = scene.time.now;
    if (!partying) {
        partying = true;
        partyLights = scene.add.graphics().setDepth(7);
        robots.forEach((B, i) => {
            const [x, y] = [[7, 2], [9.3, 4.2], [8.5, 8.3], [5.6, 9], [2.6, 7.4], [2.2, 5]][i], p = gridToWorld(R.x0 + x, R.y0 + y);
            B.room = 'home'; B.gx = R.x0 + x; B.gy = R.y0 + y;
            B.sprite.setPosition(p.x, p.y).setDepth(100 + x + y).disableInteractive();
        });
    }
    robots.forEach((B, i) => { B.body.y = -Math.abs(Math.sin(t / 200 + i)) * 12; B.body.setAngle(Math.sin(t / 260 + i * 2) * 9); updateBubble(B); });
    partyLights.clear();
    for (let i = 0; i < 5; i++) floorSpot(partyLights, R.x0 + 6 + Math.cos(t / 900 + i * 1.26) * 3, R.y0 + 5.7 + Math.sin(t / 700 + i * 1.26) * 2.6, 1.3, [0xff5de0, 0x25e6ff, 0xffe066, 0x7dffb0, 0xff8f5a][i], 0.4);
    if (Math.floor(t / 7000) !== updateParty.last) { updateParty.last = Math.floor(t / 7000); say(robots[updateParty.last % 6], ['Dance party!', 'Beep boop, shake it!', 'Your home is so nice!', 'Best kitten ever!'][updateParty.last % 4], 2500); }
}
