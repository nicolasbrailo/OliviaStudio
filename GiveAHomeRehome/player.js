// ===========================
// YOU ARE THE KEEPER (Stella): walk her yourself
// ===========================
// Owner asked: "you are in perspective of Stella so you move Stella".
// Click/tap the floor → she walks there (one grid axis at a time like
// everyone else). Arrow keys or WASD walk her (↑/W = towards the back right,
// → /D = front right, ↓/S = front left, ←/A = back left: along the floor
// tiles). Walking onto a door mat takes her (and you) into the next room.
// The camera follows her. After a minute without input she goes back to
// doing things on her own (jobs, shopping, petting).

const PLAYER_AUTOPILOT_AFTER = 60 * 60;    // frames without input
let playerKeys = null, playerTap = null, playerMarker = null, playerKeysLocked = false;

// 🤖 Autopilot button (owner asked): On = after a minute without input she
// does things by herself (as before); Off = she never moves by herself, only
// when you move her (k.player never runs out, so every "you're steering her"
// check holds: jobs wait for you, etc.). Saved in giveAHomeRehome.autopilot.
const AUTOPILOT_KEY = 'giveAHomeRehome.autopilot';
let autopilotOn = true, autopilotButton = null;
try { autopilotOn = localStorage.getItem(AUTOPILOT_KEY) !== '0'; } catch (e) { /* keep it on */ }
function setAutopilot(on) {
    autopilotOn = on;
    try { localStorage.setItem(AUTOPILOT_KEY, on ? '1' : '0'); } catch (e) { /* ignore */ }
    const k = keeper;
    if (k) {
        if (on) { k.player = Math.min(k.player || 0, 60); if (k.sprite.visible) keeperSay('I can do things by myself now! 🤖', 110); }
        else {                                    // stop whatever she was doing by herself
            k.player = PLAYER_AUTOPILOT_AFTER;
            if (k.state === 'walk' && !(typeof sitGoing !== 'undefined' && sitGoing)) { k.state = 'idle'; k.timer = 30; k.onArrive = null; }
            if (k.sprite.visible) keeperSay('Okay! I\'ll wait for you to move me 🙂', 110);
        }
    }
    drawAutopilotButton();
}
function drawAutopilotButton() {
    if (!autopilotButton) return;
    autopilotButton.setText(`🤖 Autopilot: ${autopilotOn ? 'On' : 'Off'}`).setBackgroundColor(autopilotOn ? '#3a9a5acc' : '#6a6a78cc');
}
function createAutopilotButton(scene) {
    autopilotButton = scene.add.text(598, 590, '', { fontSize: '12px', color: '#ffffff', padding: { x: 6, y: 6 } })
        .setOrigin(1, 1).setScrollFactor(0).setDepth(1001).setInteractive({ useHandCursor: true });
    autopilotButton.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); setAutopilot(!autopilotOn); });
    drawAutopilotButton();
}

function createPlayerControls(scene) {
    createAutopilotButton(scene);
    playerKeys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    scene.input.on('pointerdown', p => { playerTap = { x: p.x, y: p.y, t: Date.now() }; });
    scene.input.on('pointerup', (p, over) => {
        const s = playerTap; playerTap = null;
        if (!s || Math.hypot(p.x - s.x, p.y - s.y) > 8 || Date.now() - s.t > 450) return;  // that was a drag
        if (p.y < 70 || (over && over.length) || draggedItemSprite || keeperEditor || roomTransitioning) return;
        if (typeof cabinetPanel !== 'undefined' && cabinetPanel) return;
        const w = scene.cameras.main.getWorldPoint(p.x, p.y);
        // A chair / sofa / bench: sit down with a coffee (sit.js)
        if (typeof seatAt === 'function') { const st = seatAt(w.x, w.y); if (st && goSit(scene, st)) return; }
        const g = screenToGrid(w.x, w.y);
        playerWalkTo(scene, g.x, g.y);
    });
}

function playerCanMove() {
    const k = keeper;
    if (!k || keeperEditor || roomTransitioning || k.room !== currentRoomKey) return false;
    if (keeperNight() || k.asleep) return false;
    if (typeof shopTrip !== 'undefined' && shopTrip && shopTrip.who === 'k') return false;
    if (typeof goodnight !== 'undefined' && goodnight) return false;
    return true;
}

// Take over from whatever she was doing
function playerTakeOver() {
    const k = keeper;
    k.player = PLAYER_AUTOPILOT_AFTER;
    if (typeof argue !== 'undefined' && argue) endArgue(false);
    if (k.state === 'job' || k.job || k.state === 'eat') { k.job = null; keeperHold(null); }
    k.onArrive = null; k.animal = null;
    if (typeof setFridgeOpen === 'function') setFridgeOpen(false);
}

function playerBounds(room) {
    return { x1: room.x0 - 0.2, x2: room.x0 + room.w - 0.8, y1: room.y0 - 0.2, y2: room.y0 + room.h - 0.8 };
}

function playerWalkTo(scene, x, y) {
    if (!playerCanMove()) {
        if (keeper && keeper.room === currentRoomKey && keeperNight()) keeperSay('z z z… (it\'s night!)', 80);
        return;
    }
    const k = keeper, room = ROOMS[k.room], B = playerBounds(room);
    // Clicked on (or just beyond) a door: walk onto its mat
    for (const link of Object.values(room.links)) {
        if (Math.abs(x - link.x) < 0.9 && Math.abs(y - link.y) < 0.9) { x = link.x; y = link.y; break; }
    }
    x = Phaser.Math.Clamp(x, B.x1, B.x2); y = Phaser.Math.Clamp(y, B.y1, B.y2);
    playerTakeOver();
    k.state = 'walk'; k.target = { x, y };
    k.axis = Math.abs(x - k.gx) > Math.abs(y - k.gy) ? 'x' : 'y';
    // A little ring where you clicked
    const s = bunnyScreen(x, y);
    if (playerMarker) playerMarker.destroy();
    playerMarker = scene.add.ellipse(s.x, s.y, 26, 13).setStrokeStyle(2, 0xffffff, 0.9).setDepth(4.5);
    scene.tweens.add({ targets: playerMarker, scaleX: 0.4, scaleY: 0.4, alpha: 0, duration: 700 });
}

function updatePlayer(scene) {
    const k = keeper;
    if (!k || !playerKeys) return;
    if (k.player > 0) k.player--;
    if (!autopilotOn) k.player = Math.max(k.player, 2);      // autopilot off: never takes over by herself
    if (autopilotButton) autopilotButton.setVisible(!keeperEditor);
    // Arrow keys / WASD
    const K = playerKeys;
    let dx = 0, dy = 0;
    if (!keeperEditor && !typeBox && !(typeof titleOpen !== 'undefined' && titleOpen) && !(typeof kittenNaming !== 'undefined' && kittenNaming)) {
        if (K.UP.isDown || K.W.isDown) dy = -1;
        else if (K.DOWN.isDown || K.S.isDown) dy = 1;
        else if (K.RIGHT.isDown || K.D.isDown) dx = 1;
        else if (K.LEFT.isDown || K.A.isDown) dx = -1;
    }
    // After going through a door, wait for the key to be let go (else holding
    // it walks her straight back through the door she came out of)
    if (roomTransitioning) playerKeysLocked = true;
    else if (playerKeysLocked && !dx && !dy) playerKeysLocked = false;
    if ((dx || dy) && playerCanMove() && !playerKeysLocked) {
        const B = playerBounds(ROOMS[k.room]);
        playerTakeOver();
        k.state = 'walk';
        k.target = { x: Phaser.Math.Clamp(k.gx + dx * 0.4, B.x1, B.x2), y: Phaser.Math.Clamp(k.gy + dy * 0.4, B.y1, B.y2) };
        k.axis = dx ? 'x' : 'y';
        k.timer = 30;
    }
    if (!(k.player > 0) || !playerCanMove()) return;
    // On a door mat: through the door
    const room = ROOMS[k.room];
    for (const [key, link] of Object.entries(room.links)) {
        if (Math.abs(k.gx - link.x) < 0.35 && Math.abs(k.gy - link.y) < 0.35) {
            if (key === 'aquarium') {
                // Locked: the keypad asks for the code; step back off the mat
                k.gx += link.wall === 'left' ? 0.8 : 0; k.gy += link.wall === 'back' ? 0.8 : 0;
                k.state = 'idle';
                if (typeof openKeypad === 'function') openKeypad(scene);
                return;
            }
            if (key === 'holiday' && !(typeof holidayActive === 'function' && holidayActive())) {
                // Only open on holiday days
                k.gx += 0.8; k.state = 'idle';
                keeperSay('No holiday booked today. Check the 📅 calendar!', 150);
                return;
            }
            if (k.room === 'holiday' && key === 'airport') { endHoliday(scene, true); return; }
            if (key === 'world' && k.room === 'airport') { k.gx += 0.8; k.state = 'idle'; openWorldMap(scene); return; }   // world.js
            if (k.room === 'world' && key === 'airport') { k.state = 'idle'; endWorldTrip(scene, true); return; }
            k.state = 'idle';
            goToRoom(scene, key);
            return;
        }
    }
    // Camera follows her when she gets near the edge of the screen
    if (!eyesOn && !isCameraDragging && k.sprite.visible) {
        const cam = scene.cameras.main, v = cam.worldView;
        const sx = k.sprite.x, sy = k.sprite.y - 40;
        const mx = v.width * 0.28, my = v.height * 0.28;
        let ox = 0, oy = 0;
        if (sx < v.x + mx) ox = sx - (v.x + mx); else if (sx > v.right - mx) ox = sx - (v.right - mx);
        if (sy < v.y + my + 40) oy = sy - (v.y + my + 40); else if (sy > v.bottom - my) oy = sy - (v.bottom - my);
        cam.scrollX += ox * 0.08; cam.scrollY += oy * 0.08;
    }
}
