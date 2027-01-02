// ===========================
// 🐟 THE GIANT FISH FINGER (old fish and chip shop)
// ===========================
// From the ideas list ("all"). It wakes up when you take the old chips and
// chases you round the shop. 🥫 Ketchup! slows it; FINGER_HITS squirts and it
// turns into a happy sandwich. Caught = a crumby hug and back to the door:
// nothing is lost. Saved: hunt.finger = squirts so far.

const FINGER_HITS = 5, FINGER_AT = { x: 2, y: 6.8 };
let finger = null, ketchupBtn = null;

function fingerAwake() { return planetKey === 'earth' && !!hunt.chips && (hunt.finger || 0) < FINGER_HITS; }

function createFinger(scene) {
    ketchupBtn = bigButton(scene, 690, 560, '🥫 Ketchup!', () => squirt(scene), { depth: 1500, w: 180, color: 0xd0312a });
    scene.input.keyboard.on('keydown-SPACE', () => { if (ketchupBtn.visible) squirt(scene); });
    finger = cityThing(scene, { room: 'shop', ...FINGER_AT }, 80, 110, { name: 'finger', voice: { v: 'joe', rate: 0.9 }, wait: 110, slow: 0, t: 0, cool: 0 });
    finger.g = scene.add.graphics();
    finger.sprite.add(finger.g);
    drawFinger();
}

function drawFinger() {
    const g = finger.g.clear(), done = (hunt.finger || 0) >= FINGER_HITS, n = hunt.finger || 0;
    g.fillStyle(0x000000, 0.3).fillEllipse(0, 0, 66, 22);
    if (done) g.fillStyle(0xf0c98a, 1).fillRoundedRect(-44, -104, 20, 100, 9).fillRoundedRect(24, -104, 20, 100, 9).fillStyle(0x6fc24a, 1).fillRect(-26, -96, 6, 86).fillRect(20, -96, 6, 86);
    else g.lineStyle(7, 0x8a4a14, 1).lineBetween(-12, -12, -14, 0).lineBetween(12, -12, 14, 0).lineBetween(-26, -50, -42, -34).lineBetween(26, -50, 42, -34);
    g.fillStyle(0xb5691f, 1).fillRoundedRect(-28, -108, 56, 100, 13).fillStyle(0xe39a3a, 1).fillRoundedRect(-25, -105, 50, 94, 11);
    for (let i = 0; i < 26; i++) g.fillStyle(i % 2 ? 0xf7bd62 : 0xc47a26, 1).fillCircle(-20 + (i * 17) % 41, -99 + (i * 29) % 84, 2);      // crumbs
    g.fillStyle(0xffffff, 1).fillCircle(-10, -80, 9).fillCircle(10, -80, 9);
    g.fillStyle(0x17132e, 1).fillCircle(-8, -79, 4).fillCircle(12, -79, 4);
    if (done) g.lineStyle(4, 0x6a2a10, 1).beginPath().arc(0, -62, 11, 0.2, Math.PI - 0.2).strokePath();
    else g.lineStyle(5, 0x8a4a14, 1).lineBetween(-20, -95, -4, -89).lineBetween(20, -95, 4, -89).fillStyle(0x6a2a10, 1).fillEllipse(0, -56, 26, 13);
    for (let i = 0; i < n; i++) g.fillStyle(0xd0312a, 1).fillEllipse([-12, 13, -3, 15, -14][i], [-36, -42, -24, -68, -60][i], 20, 13);
}

function squirt(scene) {
    if (frozen() || eaten || finger.cool > 0 || !fingerAwake()) return;
    finger.cool = 45; player.idle = 0; player.waveT = 20;
    Sounds.pop();
    const k = scene.add.circle(player.sprite.x, player.sprite.y - 30, 9, 0xd0312a).setDepth(1440);
    scene.tweens.add({
        targets: k, x: finger.sprite.x, y: finger.sprite.y - 50, duration: 350, onComplete: () => {
            k.destroy();
            if (!fingerAwake()) return;
            hunt.finger = (hunt.finger || 0) + 1; saveHunt();
            fingerHit(scene, true);
        }
    });
}
function fingerHit(scene, mine) {
    drawFinger();
    finger.slow = 140; finger.wait = 0;
    Sounds.munch();
    scene.tweens.add({ targets: finger.g, scaleX: 1.2, scaleY: 0.85, duration: 100, yoyo: true });
    if (fingerAwake()) { showBubble(finger, ['Splat! Hey!', 'Not ketchup!', 'I am all red!', 'So... sticky...'][hunt.finger - 1] || 'Hey!', 1600); return; }
    Sounds.cheer();
    say(finger, 'Ooh! Now I am a fish finger sandwich! I always wanted that!', 5000);
    if (mine) addStars(3, finger.sprite.x, finger.sprite.y - 120);
}

function updateFinger(scene) {
    ketchupBtn.setVisible(player.room === 'shop' && fingerAwake() && !photoing);
    finger.sprite.setVisible(planetKey === 'earth' && !!hunt.chips);
    updateBubble(finger);
    const F = finger, R = ROOMS.shop;
    if (F.cool > 0) F.cool--;
    if (player.room !== 'shop' || !fingerAwake()) { F.wait = Math.max(F.wait, 60); return; }
    F.t++;
    let sp = F.slow > 0 ? 0.01 : 0.04;
    if (F.slow > 0) F.slow--;
    if (F.wait > 0) { F.wait--; sp = 0; if (F.wait === 50) { say(F, 'WHO took my chips?', 2400); Sounds.boom(); scene.cameras.main.shake(300, 0.008); } }
    if (player.idle > AUTOPILOT_AFTER) return;
    const dx = player.gx - F.gx, dy = player.gy - F.gy, d = Math.hypot(dx, dy);
    if (Math.abs(dx) > Math.abs(dy)) F.gx += Math.sign(dx) * sp; else F.gy += Math.sign(dy) * sp;
    const w = gridToWorld(F.gx, F.gy);
    F.sprite.setPosition(w.x, w.y - (sp ? Math.abs(Math.sin(F.t * 0.16)) * 9 : 0)).setDepth(100 + F.gx - R.x0 + F.gy - R.y0);
    F.g.setAngle(sp ? Math.sin(F.t * 0.16) * 6 : 0);
    if (d > 0.75 || F.wait > 0) return;
    Sounds.bonk();
    say(F, 'Crumby hug!', 1800);
    F.gx = R.x0 + FINGER_AT.x; F.gy = R.y0 + FINGER_AT.y; F.wait = 170;
    placeInRoom('shop', 7.6, 5.5);
    player.idle = 0;
    say(player, 'Ew! Breadcrumbs everywhere! Where is the ketchup?', 2800);
}
