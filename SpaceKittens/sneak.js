// ===========================
// 🧲 MAGNET PAWS and 🤖 THE ROBOT DISGUISE (cyber city)
// ===========================
// From the ideas list ("all").
// 🧲: she walks to the wall, up it, and upside down across the ceiling for
//    MAG_TIME frames: munchers can't reach her there. player.mag { step:
//    'walk' | 'wall', t } / player.up = on the ceiling. Metal bolts (🔩, 3 on
//    each floor, hunt.bolts) fly to the magnet; every 3rd = a star.
// 🤖: a cardboard box. Munchers don't see her (tasty(), cyber.js) but she is
//    slow, and sooner or later she SNEEZES: off it comes, and for a moment
//    (alarmT) every muncher on the floor comes running.

const CEILING = 100, MAG_TIME = 60 * 20, MAG_REST = 60 * 8, DIS_REST = 60 * 8;
const BOLTS = [['cyber', 7.5, 1.8], ['cyber', 3.2, 8.4], ['cyber', 10.8, 4.8], ['cyberDown', 6.2, 2], ['cyberDown', 2, 8.8], ['cyberDown', 10.6, 8.9], ['cyberUp', 10.3, 2.2], ['cyberUp', 7.4, 8.7], ['cyberUp', 2, 6.9]];
let magBtn = null, disBtn = null, ceilingG = null, magT = 0, magRest = 0, disRest = 0, alarmT = 0;
const bolts = [];

function createSneak(scene) {
    magBtn = bigButton(scene, 92, 490, '', () => pressMagnet(scene), { depth: 1500, w: 164, h: 48, fontSize: '18px', color: 0xc0395a });
    disBtn = bigButton(scene, 92, 434, '', () => pressDisguise(scene), { depth: 1500, w: 164, h: 48, fontSize: '18px', color: 0x59627a });
    ceilingG = scene.add.graphics().setDepth(1390).setVisible(false);
    BOLTS.forEach(([room, x, y], i) => {
        if (hunt.bolts.includes(i)) return;
        const B = cityThing(scene, { room, x, y }, 30, 30, { i });
        B.sprite.add(scene.add.text(0, 0, '🔩', { fontSize: '24px' }).setOrigin(0.5, 0.8));
        bolts.push(B);
    });
}

// Back on the floor at once (arriving in a room)
function dropOff() {
    const P = player;
    if (!P.sprite) return;
    if (P.up) { P.sprite.setFlipY(false); magRest = MAG_REST; }
    P.sprite.setAngle(0);
    P.up = false; P.mag = null; P.z = 0; P.vz = 0;
    if (ceilingG) ceilingG.setVisible(false);
}

function pressMagnet(scene) {
    if (frozen() || eaten) return;
    const P = player;
    P.idle = 0;
    if (P.up) { letGo(scene); return; }
    if (P.mag || magRest > 0) return;
    if (P.dis) takeOffDisguise();
    P.mag = { step: 'walk', t: 0 };
    say(P, 'Magnet paws, on!', 1500);
}
function letGo(scene) {
    const P = player;
    P.sprite.setFlipY(false).setAngle(0);
    P.up = false; P.mag = null; P.vz = 0; P.path = [];
    magRest = MAG_REST; safeT = Math.max(safeT, 90);
    ceilingG.setVisible(false);
    Sounds.pop();
}

// From updatePlayer, every frame
function updateMagnet(scene) {
    const P = player, R = ROOMS[P.room];
    if (!P.mag) return;
    const left = P.gx - R.x0 < P.gy - R.y0, gap = left ? P.gx - R.x0 : P.gy - R.y0;
    P.mag.t++;
    if (P.mag.step === 'walk') {
        if (gap < 0.5) { P.mag = { step: 'wall', t: 0, left }; P.path = []; drawCeiling(); Sounds.clank(); }
        else if (!P.path.length) { if (left) walkTo(R.x0 + 0.3, P.gy); else walkTo(P.gx, R.y0 + 0.3); }
        if (P.mag.t > 600) P.mag = null;
    } else if (P.mag.step === 'wall') {                       // up the wall, feet on it
        P.path = [];
        P.z = P.mag.t / 55 * CEILING;
        P.sprite.setAngle(P.mag.left ? 90 : -90).setFrame(Math.floor(P.mag.t / 8) % 2 ? FRAME.WALK_A : FRAME.WALK_B);
        if (P.mag.t >= 55) { P.z = CEILING; P.up = true; P.mag.step = 'ceiling'; magT = MAG_TIME; P.sprite.setAngle(0).setFlipY(true); say(P, 'I am upside down! Ha ha!', 2200); }
    } else if (--magT <= 0) letGo(scene);
}

function drawCeiling() {
    const R = ROOMS[player.room], H = CEILING + 61, g = ceilingG.clear().setVisible(true);
    const p = (x, y, h = H) => { const q = gridToWorld(R.x0 + x, R.y0 + y); return { x: q.x, y: q.y - h }; };
    g.fillStyle(0xff3f8a, 0.07).fillPoints([p(0, 0, 0), p(R.w, 0, 0), p(R.w, 0), p(0, 0)], true).fillPoints([p(0, 0, 0), p(0, R.h, 0), p(0, R.h), p(0, 0)], true);
    g.fillStyle(0x25e6ff, 0.1).fillPoints([p(0, 0), p(R.w, 0), p(R.w, R.h), p(0, R.h)], true);
    g.lineStyle(1.5, 0x9af4ff, 0.4);
    for (let x = 0; x <= R.w; x += 2) { const a = p(x, 0), b = p(x, R.h); g.lineBetween(a.x, a.y, b.x, b.y); }
    for (let y = 0; y <= R.h; y += 2) { const a = p(0, y), b = p(R.w, y); g.lineBetween(a.x, a.y, b.x, b.y); }
}

function pressDisguise(scene) {
    if (frozen() || eaten || player.up || player.mag) return;
    player.idle = 0;
    if (player.dis) { takeOffDisguise(); return; }
    if (disRest > 0) return;
    player.dis = { t: 600 + Math.floor(Math.random() * 500) };
    wearRoomLook();
    Sounds.clank();
    say(player, 'Beep boop. I am a robot.', 2200);
}
function takeOffDisguise() { player.dis = null; disRest = DIS_REST; wearRoomLook(); }

function updateSneak(scene) {
    const city = CITY.includes(player.room), D = player.dis;
    magBtn.setVisible(city && !photoing); disBtn.setVisible(city && !photoing);
    if (magRest > 0) magRest--;
    if (disRest > 0) disRest--;
    if (alarmT > 0) alarmT--;
    if (D && !city) takeOffDisguise();
    else if (D) {
        D.t--;
        if (D.t === 100) say(player, 'Ah... ah...', 1600);
        if (D.t <= 0) {
            takeOffDisguise();
            Sounds.boom();
            say(player, 'ACHOO!', 1800);
            floatText(scene, player.sprite.x + 20, player.sprite.y - 50, '🤧💨');
            alarmT = 200;
            for (const M of munchers) if (M.room === player.room) { M.full = 0; M.saw = false; }
        }
    }
    if (!city) return;
    const sec = f => Math.ceil(f / 60);
    magBtn.label.setText(player.up ? `⬇ Let go ${sec(magT)}` : magRest > 0 ? `🧲 wait ${sec(magRest)}` : '🧲 Magnet');
    disBtn.label.setText(D ? '🤖 Take off' : disRest > 0 ? `🤖 wait ${sec(disRest)}` : '🤖 Disguise');
    magBtn.setAlpha(magRest > 0 ? 0.6 : 1); disBtn.setAlpha(disRest > 0 ? 0.6 : 1);
    if (!player.mag) return;
    for (const B of [...bolts]) if (B.room === player.room && Math.hypot(B.gx - player.gx, B.gy - player.gy) < 3) {
        takeBolt(B.i);
        hunt.bolts.push(B.i); saveHunt();
        scene.tweens.add({ targets: B.sprite, x: player.sprite.x, y: player.sprite.y - 30, angle: 540, duration: 450, onComplete: () => B.sprite.destroy() });
        Sounds.clank();
        floatText(scene, player.sprite.x, player.sprite.y - 70, `🔩 ${hunt.bolts.length}/${BOLTS.length}`);
        if (hunt.bolts.length % 3 === 0) addStars(1, player.sprite.x, player.sprite.y - 100);
    }
}
function takeBolt(i) { const k = bolts.findIndex(b => b.i === i); return k < 0 ? null : bolts.splice(k, 1)[0]; }
