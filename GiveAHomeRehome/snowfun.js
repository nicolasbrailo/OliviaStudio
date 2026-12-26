// ===========================
// SNOWY MOUNTAINS: SKI LIFT AND SNOWMEN
// ===========================
// Owner asked: "make Snowy Mountains have a ski lift and snowman".
// Drawn with the holiday room (calendar.js drawHolidayRoom → drawSnowFun):
// - ⛷️ Ski lift: a base station at the front, pylons and a cable climbing to
//   a top station on the mountain; chairs go round all the time, some with
//   skiers and snowboarders. Walk Stella to the station (or click its sign):
//   she sits on a chair and rides up, then skis down the piste (red/blue
//   flags) with snow spraying, and stops at the bottom. Leo sometimes rides it.
// - ⛄ A big snowman (top hat, scarf, carrot, coal buttons, stick arms). Walk
//   Stella to the "⛄ Build a snowman" patch: she rolls snowballs and a new
//   little snowman appears (up to 4 a trip, each with its own hat + scarf).

const LIFT_X = 8.5;                      // grid x (from the room's x0) of the lift line
let snowFun = null;   // { g (chairs), chairs, ride, built, labels }

function liftPoint(X, side, s) {
    // s: 0 at the bottom station → 1 at the top; side 0 = up, 1 = down
    const y = 10.6 - s * 11.1, z = 34 + s * 136;
    const p = bunnyScreen(X + LIFT_X + (side ? 0.32 : -0.32), y);
    return { x: p.x, y: p.y - z, gy: y };
}

function drawSnowman(g, x, y, size, hat, scarf) {
    const p = bunnyScreen(x, y), k = size;
    g.fillStyle(0x000000, 0.12); g.fillEllipse(p.x, p.y, 34 * k, 12 * k);
    const ball = (cy, r) => { g.fillStyle(0xffffff, 1); g.fillCircle(p.x, p.y - cy * k, r * k); g.fillStyle(0xdde6f2, 1); g.fillCircle(p.x + r * k * 0.35, p.y - cy * k + r * k * 0.25, r * k * 0.6); g.fillStyle(0xffffff, 1); g.fillCircle(p.x - r * k * 0.15, p.y - cy * k - r * k * 0.1, r * k * 0.75); g.lineStyle(1.2, 0x9aaac8, 1); g.strokeCircle(p.x, p.y - cy * k, r * k); };
    ball(14, 15); ball(38, 11); ball(57, 8.5);
    // stick arms
    g.lineStyle(2 * k, 0x6a4a2a, 1);
    g.lineBetween(p.x - 10 * k, p.y - 40 * k, p.x - 24 * k, p.y - 50 * k); g.lineBetween(p.x - 20 * k, p.y - 47 * k, p.x - 23 * k, p.y - 54 * k);
    g.lineBetween(p.x + 10 * k, p.y - 40 * k, p.x + 24 * k, p.y - 46 * k); g.lineBetween(p.x + 21 * k, p.y - 45 * k, p.x + 26 * k, p.y - 51 * k);
    // buttons, eyes, smile, carrot
    g.fillStyle(0x2e2b27, 1);
    for (const by of [32, 40, 20, 12]) g.fillCircle(p.x, p.y - by * k, 1.6 * k);
    g.fillCircle(p.x - 3 * k, p.y - 60 * k, 1.5 * k); g.fillCircle(p.x + 3 * k, p.y - 60 * k, 1.5 * k);
    for (let i = -2; i <= 2; i++) g.fillCircle(p.x + i * 2 * k, p.y - (52.5 - Math.abs(i) * 0.6) * k, 0.8 * k);
    g.fillStyle(0xe8742a, 1); g.fillTriangle(p.x, p.y - 57.5 * k, p.x + 11 * k, p.y - 56 * k, p.x, p.y - 55 * k);
    // scarf with a tail
    g.fillStyle(scarf, 1); g.fillRect(p.x - 9 * k, p.y - 49 * k, 18 * k, 4 * k); g.fillRect(p.x + 3 * k, p.y - 47 * k, 4 * k, 11 * k);
    g.fillStyle(0xffffff, 0.35); g.fillRect(p.x - 9 * k, p.y - 49 * k, 18 * k, 1 * k);
    // hat
    if (hat === 'top') { g.fillStyle(0x2e2b27, 1); g.fillRect(p.x - 10 * k, p.y - 66 * k, 20 * k, 3 * k); g.fillRect(p.x - 6 * k, p.y - 80 * k, 12 * k, 14 * k); g.fillStyle(0xd8443a, 1); g.fillRect(p.x - 6 * k, p.y - 69 * k, 12 * k, 2.5 * k); }
    else if (hat === 'beanie') { g.fillStyle(scarf, 1); g.fillEllipse(p.x, p.y - 66 * k, 18 * k, 12 * k); g.fillStyle(0xffffff, 1); g.fillCircle(p.x, p.y - 73 * k, 3 * k); g.fillRect(p.x - 9 * k, p.y - 65 * k, 18 * k, 3 * k); }
    else if (hat === 'bucket') { g.fillStyle(0x3a7ad8, 1); g.fillRect(p.x - 7 * k, p.y - 72 * k, 14 * k, 8 * k); g.fillStyle(0x5a9ae8, 1); g.fillRect(p.x - 8 * k, p.y - 72 * k, 16 * k, 2 * k); }
}

function drawSnowFun(scene, keep) {
    const R = ROOMS.holiday, X = R.x0;
    snowFun = { scene, ride: null, built: 0, chairs: [] };
    // ---- Piste: a groomed run with flags, from the mountain down to the front
    const pg = keep(scene.add.graphics().setDepth(0.7));
    const run = [[X + 12.2, 3.4], [X + 11.4, 5.4], [X + 12.6, 7.4], [X + 11.8, 9.4], [X + 12.2, 11]];
    for (let i = 0; i < run.length - 1; i++) {
        const [x1, y1] = run[i], [x2, y2] = run[i + 1];
        const pts = [bunnyScreen(x1 - 0.7, y1), bunnyScreen(x1 + 0.7, y1), bunnyScreen(x2 + 0.7, y2), bunnyScreen(x2 - 0.7, y2)];
        pg.fillStyle(0xffffff, 1); pg.fillPoints(pts, true);
        pg.lineStyle(1, 0xc8d8ec, 1); for (let k = 0; k < 4; k++) { const a = bunnyScreen(x1 - 0.5 + k * 0.33, y1), b = bunnyScreen(x2 - 0.5 + k * 0.33, y2); pg.lineBetween(a.x, a.y, b.x, b.y); }
    }
    run.forEach(([x, y], i) => {
        for (const side of [-0.85, 0.85]) {
            const f = keep(scene.add.graphics().setDepth(50 + x + side + y));
            const p = bunnyScreen(x + side, y);
            f.lineStyle(1.5, 0x2e2b27, 1); f.lineBetween(p.x, p.y, p.x, p.y - 22);
            f.fillStyle(i % 2 ? 0x3a7ad8 : 0xd8443a, 1); f.fillTriangle(p.x, p.y - 22, p.x + 9, p.y - 18, p.x, p.y - 14);
        }
    });
    // ---- Ski lift: stations, pylons, cable
    const st = keep(scene.add.graphics().setDepth(50 + X + LIFT_X + 11));
    drawIsoBox(st, X + LIFT_X, 11.1, 0.75, 0.45, 30, { top: 0xffffff, left: 0x8a5a34, right: 0x7a4a2a });
    drawIsoBox(st, X + LIFT_X, 11.1, 0.85, 0.55, 5, { top: 0xffffff, left: 0xd8443a, right: 0xb8342a }, 30);
    const wheel = bunnyScreen(X + LIFT_X, 10.6);
    st.lineStyle(3, 0x5a5a60, 1); st.strokeCircle(wheel.x, wheel.y - 34, 9);
    const top = wallPt(R, 'back', X + LIFT_X, 172);
    const ts = keep(scene.add.graphics().setDepth(10.8));
    ts.fillStyle(0x8a5a34, 1); ts.fillRect(top.x - 14, top.y - 6, 28, 16); ts.fillStyle(0xffffff, 1); ts.fillRect(top.x - 16, top.y - 10, 32, 5);
    const cable = keep(scene.add.graphics().setDepth(1190));
    for (const y of [9.3, 6.2, 3.0]) {
        const s = (10.6 - y) / 11.1, z = 34 + s * 136;
        const p = bunnyScreen(X + LIFT_X, y);
        cable.lineStyle(4, 0x6a6a70, 1); cable.lineBetween(p.x, p.y, p.x, p.y - z);
        const a = bunnyScreen(X + LIFT_X - 0.4, y), b = bunnyScreen(X + LIFT_X + 0.4, y);
        cable.lineStyle(3, 0x6a6a70, 1); cable.lineBetween(a.x, a.y - z, b.x, b.y - z);
        cable.fillStyle(0x000000, 0.12); cable.fillEllipse(p.x, p.y, 16, 6);
    }
    for (const side of [0, 1]) {
        cable.lineStyle(1.5, 0x2e2e34, 1);
        cable.beginPath();
        for (let i = 0; i <= 20; i++) { const q = liftPoint(X, side, i / 20); if (i === 0) cable.moveTo(q.x, q.y); else cable.lineTo(q.x, q.y); }
        cable.strokePath();
    }
    snowFun.g = keep(scene.add.graphics().setDepth(1195));
    const riders = ['⛷️', '', '🏂', '', '⛷️', ''];
    for (let i = 0; i < 6; i++) {
        const c = { u: i / 6, who: riders[i] };
        if (c.who) c.text = keep(scene.add.text(0, 0, c.who, { fontSize: '12px' }).setOrigin(0.5, 1).setDepth(1196));
        snowFun.chairs.push(c);
    }
    // ---- The big snowman (replaces the old little one) and the building patch
    const sm = keep(scene.add.graphics().setDepth(50 + X + 6 + 6));
    drawSnowman(sm, X + 6, 6, 1, 'top', 0xd8443a);
    snowFun.buildSpot = { x: X + 4.2, y: 7.6 };
    const label = (gx, gy, z, text, colour, onClick) => {
        const p = bunnyScreen(gx, gy);
        const t = keep(scene.add.text(p.x, p.y - z, text, { fontSize: '9px', color: '#ffffff', backgroundColor: colour, padding: { x: 3, y: 1 } }).setOrigin(0.5).setDepth(1440).setInteractive({ useHandCursor: true }));
        t.on('pointerdown', (pp, lx, ly, e) => { if (e) e.stopPropagation(); onClick(); });
        return t;
    };
    snowFun.liftSpot = { x: X + LIFT_X - 1.2, y: 10.4 };
    label(X + LIFT_X, 11.1, 46, '🚡 Ski lift (ride it!)', '#3a7ad8cc', () => goToSnowSpot(scene, snowFun.liftSpot));
    label(snowFun.buildSpot.x, snowFun.buildSpot.y, 8, '⛄ Build a snowman', '#7a9ab8cc', () => goToSnowSpot(scene, snowFun.buildSpot));
    label(X + 6, 6, 96, '⛄ Mr Snowman', '#d8443acc', () => { if (keeper && keeper.room === 'holiday') keeperSay(pick(['Hello, Mr Snowman! ⛄', 'He\'s so cute! ⛄❤️', 'I love his little hat! 🎩']), 110); });
    // Runs after everyone's own update, so the ride can move her
    if (!snowFunHooked) { snowFunHooked = true; scene.events.on('postupdate', () => updateSnowFun(scene)); }
}
let snowFunHooked = false;

function goToSnowSpot(scene, spot) {
    const k = keeper;
    if (!k || k.room !== 'holiday' || currentRoomKey !== 'holiday' || (snowFun && snowFun.ride)) return;
    k.player = Math.max(k.player || 0, 900);
    snowFun.used = null;
    playerWalkTo(scene, spot.x, spot.y);
}

function startRide(scene) {
    const k = keeper;
    snowFun.ride = { phase: 'up', t: 0 };
    k.state = 'idle'; k.timer = 99999; k.onArrive = null;
    keeperHold(null);
    keeperSay(pick(['Up we go! 🚡', 'Wheee, the ski lift! ⛷️', 'Hold on tight! 😆']), 110);
    if (holiday && holiday.leo && Math.random() < 0.5) townSay(holiday.leo, pick(['Wait for me! ⛷️', 'Race you down! 😄', 'Don\'t fall off! 😂']));
}

function updateSnowFun(scene) {
    const F = snowFun;
    if (!F || !holiday || holiday.kind !== 'snow' || currentRoomKey !== 'holiday') return;
    const X = ROOMS.holiday.x0, k = keeper;
    // Chairs going round
    const g = F.g; g.clear();
    for (const c of F.chairs) {
        c.u = (c.u + 0.0009) % 1;
        const side = c.u < 0.5 ? 0 : 1, s = side ? 1 - (c.u - 0.5) * 2 : c.u * 2;
        const q = liftPoint(X, side, s);
        g.lineStyle(1.5, 0x3a3a40, 1); g.lineBetween(q.x, q.y, q.x, q.y + 14);
        g.fillStyle(0xd8443a, 1); g.fillRect(q.x - 7, q.y + 14, 14, 3); g.fillRect(q.x - 7, q.y + 8, 2, 8);
        if (c.text) c.text.setPosition(q.x, q.y + 15);
        c.q = q;
    }
    // Snow building / lift start when she walks up
    const at = spot => k && k.room === 'holiday' && k.state !== 'walk' && Math.abs(k.gx - spot.x) < 0.7 && Math.abs(k.gy - spot.y) < 0.7;
    if (!F.ride && k && k.sprite.visible && !k.asleep) {
        if (at(F.liftSpot) && F.used !== 'lift' && k.state !== 'job') { F.used = 'lift'; startRide(scene); }
        else if (at(F.buildSpot) && F.used !== 'build' && k.state !== 'job') {
            F.used = 'build';
            if (F.built >= 4) keeperSay('That\'s enough snowmen for one day! ⛄⛄⛄⛄', 120);
            else {
                k.state = 'job'; k.timer = 300; k.face = 1;
                k.job = { emoji: '⚪', frame: 'crouch', puff: '❄️', doneLine: 'Ta-da! A snowman! ⛄', done: () => buildSnowman(scene) };
                keeperHold({ emoji: '⚪' });
                keeperSay('Roll, roll, roll… ⚪', 110);
            }
        } else if (!at(F.liftSpot) && !at(F.buildSpot)) F.used = null;
    }
    // Riding
    const Rd = F.ride;
    if (!Rd || !k) return;
    Rd.t++;
    k.state = 'idle'; k.timer = 99999;
    if (Rd.phase === 'up') {
        const s = Math.min(1, Rd.t / 520), q = liftPoint(X, 0, s);
        k.sprite.setPosition(q.x, q.y + 30).setFrame(KEEPER_FRAMES.crouch).setDepth(1197).setAngle(0);
        k.sprite.noShadow = true;     // in the air: no shadow on the snow (depth3d.js)
        k.tag.setPosition(q.x, q.y + 30 - KEEPER_H * k.sprite.scaleY);
        g.lineStyle(1.5, 0x3a3a40, 1); g.lineBetween(q.x, q.y, q.x, q.y + 14); g.fillStyle(0x3a7ad8, 1); g.fillRect(q.x - 8, q.y + 14, 16, 3);
        if (Rd.t === 200) keeperSay(pick(['Wow, look at the view! 😍', 'So high up! 😱', 'I can see the cabin! 🏠']), 110);
        k.sprite.setAlpha(s > 0.9 ? Math.max(0, (1 - s) * 10) : 1);
        if (s >= 1) { Rd.phase = 'ski'; Rd.t = 0; k.sprite.setAlpha(1); k.sprite.noShadow = false; keeperSay('Here I come! ⛷️💨', 110); }
    } else if (Rd.phase === 'ski') {
        // Down the piste, swishing side to side
        const pts = [[X + 12.2, 3.4], [X + 11.4, 5.4], [X + 12.6, 7.4], [X + 11.8, 9.4], [X + 12.2, 10.6]];
        const u = Math.min(1, Rd.t / 360) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), f = u - i;
        const gx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, gy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
        k.gx = gx; k.gy = gy;
        const p = bunnyScreen(gx, gy);
        const dir = pts[i + 1][0] - pts[i][0] - (pts[i + 1][1] - pts[i][1]);
        k.sprite.setPosition(p.x, p.y).setFrame(KEEPER_FRAMES.crouch).setDepth(100 + gx + gy).setFlipX(dir < 0).setAngle(dir < 0 ? -8 : 8);
        k.tag.setPosition(p.x, p.y - KEEPER_H * k.sprite.scaleY);
        g.lineStyle(2.5, 0xd8443a, 1); g.lineBetween(p.x - 14, p.y + 1, p.x + 14, p.y - 2);             // skis
        g.lineStyle(1.2, 0x5a5a60, 1); g.lineBetween(p.x - 9, p.y - 26, p.x - 13, p.y); g.lineBetween(p.x + 9, p.y - 26, p.x + 13, p.y);   // poles
        if (Rd.t % 6 === 0) {
            const sp = scene.add.circle(p.x + (Math.random() - 0.5) * 16, p.y, 3, 0xffffff, 0.9).setDepth(1198);
            scene.tweens.add({ targets: sp, y: sp.y - 10, x: sp.x + (Math.random() - 0.5) * 20, alpha: 0, scale: 2, duration: 600, onComplete: () => sp.destroy() });
        }
        if (Rd.t === 150) keeperSay('Wheeee! ⛷️', 80);
        if (Rd.t >= 360) {
            F.ride = null; F.used = 'lift';
            k.sprite.setAngle(0);
            k.state = 'idle'; k.timer = 90;
            keeperSay(pick(['That was amazing! Again! ⛷️', 'I didn\'t fall over once! 🥳', 'Best. Run. Ever! ⛷️']), 140);
            if (holiday.leo) scene.time.delayedCall(1200, () => holiday.leo && townSay(holiday.leo, pick(['You\'re a natural! 👏', 'Wow, you\'re fast! 😮', 'My turn next! ⛷️'])));
        }
    }
    // Her speech bubble follows her up the lift / down the piste
    if (k.bubble && F.ride) k.bubble.setPosition(k.sprite.x, k.sprite.y - KEEPER_H * k.sprite.scaleY - 6);
}

function buildSnowman(scene) {
    const F = snowFun, X = ROOMS.holiday.x0;
    if (!F) return;
    const spots = [[X + 3.2, 7.0], [X + 5.4, 8.6], [X + 2.4, 8.2], [X + 6.6, 9.4]];
    const [x, y] = spots[F.built % spots.length];
    F.built++;
    const g = scene.add.graphics().setDepth(50 + x + y);
    holidayScenery.push(g);
    drawSnowman(g, x, y, 0.62 + Math.random() * 0.15, pick(['top', 'beanie', 'bucket', 'beanie']), pick([0x3a9a6a, 0x3a7ad8, 0xe87ab8, 0xf2a83a, 0x8a5ad8]));
    g.setAlpha(0); scene.tweens.add({ targets: g, alpha: 1, duration: 500 });
    if (holiday && holiday.leo) scene.time.delayedCall(900, () => holiday.leo && townSay(holiday.leo, pick(['He looks just like me! 😂', 'Aww, a little snowman! ⛄', 'Let\'s call him Frosty! ⛄'])));
}
