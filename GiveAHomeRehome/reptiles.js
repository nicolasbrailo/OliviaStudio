// ===========================
// REPTILE HOUSE: snakes, turtles, frogs and a tarantula
// ===========================
// One room (ROOMS.reptiles, area 'reptiles') of glass enclosures, drawn in
// code every frame while it's shown (like the aquarium, reusing its tank
// helpers: drawTankShell, tankPoint, inTank...). Reached through a door in
// the small pets' playroom or the '🐍 Reptiles' button (second row).
//
// Realistic: snakes live alone (a corn snake and a ball python, one
// vivarium each). They glide slowly about, flick their tongues, rest coiled
// under the heat lamp, and now and then shed their skin (left lying there).
// Bothered with ✋ the ball python curls into a ball (that's its name), the
// corn snake slips away. Red-eared slider turtles swim, come up to breathe,
// haul out to bask under the lamp (sometimes stacked) and dive off; tapped,
// they pull their heads in. Frogs: a red-eyed tree frog (asleep on a leaf or
// the glass by day, active at night) and two poison dart frogs (active by
// day) hop about, throats pulsing, and catch crickets with their tongues;
// misting makes them call. Frogs' skin is delicate, so ✋ just makes them hop off. The
// tarantula mostly sits still at its silk-lined hide, ambushes crickets,
// and raises its front legs in a threat pose if you bother it.

let reptileHouse = null;

// ---------------------------
// Menu pictures
// ---------------------------
function makeReptileTextures(scene) {
    if (scene.textures.exists('re_crickets')) return;
    let g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Tub of crickets with a mesh lid
    g.fillStyle(0xdfeef5, 0.8);
    g.fillRect(8, 12, 24, 22);
    g.fillStyle(0x9aa3ab, 1);
    g.fillRect(7, 9, 26, 5);
    g.lineStyle(1, 0x6a737b, 1);
    for (let i = 0; i < 6; i++) g.lineBetween(9 + i * 4, 9, 9 + i * 4, 14);
    for (const [x, y] of [[13, 22], [22, 27], [25, 19]]) {
        g.fillStyle(0x6a4a2a, 1);
        g.fillEllipse(x, y, 7, 3);
        g.lineStyle(0.8, 0x3a2a1a, 1);
        g.lineBetween(x + 3, y - 1, x + 7, y - 5);
        g.lineBetween(x - 2, y, x - 5, y + 3);
    }
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeRect(8, 12, 24, 22);
    g.generateTexture('re_crickets', 40, 40);
    g.destroy();

    g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Turtle pellets: a little can and some sticks
    g.fillStyle(0x3a8a4a, 1);
    g.fillRect(10, 10, 20, 24);
    g.fillStyle(0xf2d64a, 1);
    g.fillEllipse(20, 22, 12, 7);           // turtle shell on the label
    g.fillStyle(0xd8343a, 1);
    g.fillRect(9, 7, 22, 5);
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeRect(10, 10, 20, 24);
    g.fillStyle(0x8a6a3a, 1);
    for (const [x, y] of [[4, 32], [33, 30], [35, 35]]) g.fillRoundedRect(x, y, 5, 2.5, 1);
    g.generateTexture('re_pellets', 40, 40);
    g.destroy();

    g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Spray bottle (mister)
    g.fillStyle(0x7fc8e8, 0.8);
    g.fillRoundedRect(12, 16, 16, 20, 4);
    g.fillStyle(0xf4f1ea, 1);
    g.fillRect(15, 9, 10, 8);
    g.fillRect(24, 10, 8, 3);
    g.fillStyle(0x3a8a4a, 1);
    g.fillRect(14, 12, 4, 10);               // trigger
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeRoundedRect(12, 16, 16, 20, 4);
    g.strokeRect(15, 9, 10, 8);
    g.fillStyle(0x9fd8f0, 1);
    for (const [x, y] of [[35, 9], [37, 13], [34, 5]]) g.fillCircle(x, y, 1.2);
    g.generateTexture('re_mister', 40, 40);
    g.destroy();
}

// ---------------------------
// Little helpers
// ---------------------------
function gridOf(T, u, v) {
    return { x: T.cx - T.a + u * 2 * T.a, y: T.cy - T.b + v * 2 * T.b };
}

function gridDist(T, a, b) {
    return Math.hypot((a.u - b.u) * 2 * T.a, (a.v - b.v) * 2 * T.b);
}

function reptileFloatText(scene, x, y, text, colour = '#e8f8d8') {
    showFloatingText(scene, x, y, text, colour);
}

// ---------------------------
// Snakes
// ---------------------------
const SNAKE_KINDS = {
    corn:   { label: 'Corn Snake', base: 0xe8743a, blotch: 0xc8341a, edge: 0x2e2b27, belly: 0xf4e0c0, head: 0xd8642a, thick: 2.6, n: 32, speed: 0.0065 },
    python: { label: 'Ball Python', base: 0x3a2e24, blotch: 0xb8935a, edge: 0x2a2018, belly: 0xe8dcc0, head: 0x4a3a2a, thick: 3.6, n: 30, speed: 0.0045 }
};

function makeSnake(kind, T) {
    const k = SNAKE_KINDS[kind];
    const segs = [];
    for (let i = 0; i < k.n; i++) segs.push({ u: 0.2 + i * 0.016, v: 0.5 + Math.sin(i * 0.4) * 0.12 });
    return { kind, k, T, segs, heading: 0, state: 'rest', timer: 200, target: null, tongue: 0, tongueTimer: 60,
        shedTimer: 12000 + Math.floor(Math.random() * 12000), shed: null, coilT: 0 };
}

function updateSnake(S) {
    const T = S.T, k = S.k, head = S.segs[S.segs.length - 1];
    if (--S.tongueTimer <= 0) { S.tongue = 14; S.tongueTimer = 60 + Math.floor(Math.random() * 160); }
    if (S.tongue > 0) S.tongue--;
    if (--S.shedTimer <= 0) {
        // Sheds its skin in one piece and leaves it lying there
        S.shed = S.segs.map(s => ({ u: s.u, v: s.v }));
        S.shedTimer = 30000 + Math.floor(Math.random() * 20000);
    }
    let move = false;
    if (S.state === 'rest' || S.state === 'ball') {
        if (--S.timer <= 0) {
            S.state = 'move';
            // Explore, or go and lie under the heat lamp (the warm end)
            S.target = Math.random() < 0.35 ? { u: T.lampU + (Math.random() - 0.5) * 0.15, v: 0.4 + Math.random() * 0.3 }
                : { u: 0.1 + Math.random() * 0.8, v: 0.18 + Math.random() * 0.64 };
        }
    } else if (S.state === 'move' || S.state === 'flee') {
        move = true;
        if (gridDist(T, head, S.target) < 0.12) {
            if (Math.random() < 0.45) { S.state = 'coil'; S.coilT = 0; S.coilC = { u: head.u, v: head.v }; }
            else { S.state = 'rest'; S.timer = 400 + Math.floor(Math.random() * 900); }
        }
    } else if (S.state === 'coil') {
        // Loops round on itself and settles in a coil
        move = true;
        S.coilT += 0.022;
        const r = 0.28 - S.coilT * 0.025;
        S.target = { u: S.coilC.u + Math.cos(S.coilT * 2.2) * r / (2 * T.a), v: S.coilC.v + Math.sin(S.coilT * 2.2) * r / (2 * T.b) };
        if (S.coilT > 5) { S.state = 'rest'; S.timer = 800 + Math.floor(Math.random() * 1200); }
    }
    if (move) {
        const dx = (S.target.u - head.u) * 2 * T.a, dy = (S.target.v - head.v) * 2 * T.b;
        const want = Math.atan2(dy, dx);
        S.heading += Phaser.Math.Clamp(Phaser.Math.Angle.Wrap(want - S.heading), -0.06, 0.06);
        const wiggle = Math.sin(reptileHouse.time * 0.12) * 0.04; // slithering S-curves
        const sp = k.speed * (S.state === 'flee' ? 2.5 : 1);
        head.u += Math.cos(S.heading + wiggle) * sp / (2 * T.a);
        head.v += Math.sin(S.heading + wiggle) * sp / (2 * T.b);
        const cu = Phaser.Math.Clamp(head.u, 0.05, 0.95), cv = Phaser.Math.Clamp(head.v, 0.12, 0.88);
        if (cu !== head.u || cv !== head.v) {
            head.u = cu; head.v = cv;
            if (S.state !== 'coil') S.target = { u: 0.15 + Math.random() * 0.7, v: 0.2 + Math.random() * 0.6 };
        }
        // The body follows the head
        const spacing = 0.075;
        for (let i = S.segs.length - 2; i >= 0; i--) {
            const a = S.segs[i], b = S.segs[i + 1];
            const gx = (b.u - a.u) * 2 * T.a, gy = (b.v - a.v) * 2 * T.b;
            const d = Math.hypot(gx, gy);
            if (d > spacing) {
                const f = (d - spacing) / d;
                a.u += (b.u - a.u) * f;
                a.v += (b.v - a.v) * f;
            }
        }
    }
}

// Ball python's defence: a tight ball with its head tucked in the middle
function ballUp(S) {
    const T = S.T, n = S.segs.length;
    const mid = S.segs[Math.floor(n / 2)];
    const cu = Phaser.Math.Clamp(mid.u, 0.15, 0.85), cv = Phaser.Math.Clamp(mid.v, 0.3, 0.7);
    S.segs.forEach((s, i) => {
        const t = i / n;
        const ang = t * Math.PI * 2 * 2.6;
        const r = 0.08 + (1 - t) * 0.16;
        s.u = cu + Math.cos(ang) * r / (2 * T.a);
        s.v = cv + Math.sin(ang) * r / (2 * T.b);
    });
    S.state = 'ball';
    S.timer = 420;
}

function drawSnake(g, S) {
    const T = S.T, k = S.k, n = S.segs.length;
    if (S.shed) {
        // Pale papery shed skin
        g.lineStyle(k.thick * 1.6, 0xe8e0cc, 0.55);
        g.beginPath();
        S.shed.forEach((s, i) => { const p = tankPoint(T, s.u, s.v, 0); if (i) g.lineTo(p.x, p.y - 1); else g.moveTo(p.x, p.y - 1); });
        g.strokePath();
    }
    const pts = S.segs.map(s => tankPoint(T, s.u, s.v, 0));
    const radius = i => k.thick * (i < 6 ? 0.35 + i * 0.11 : 1) * (S.state === 'ball' ? 1.15 : 1);
    pts.forEach((p, i) => { g.fillStyle(k.edge, 1); g.fillCircle(p.x, p.y - radius(i), radius(i) + 0.9); });
    pts.forEach((p, i) => {
        const blotch = S.kind === 'corn' ? (i % 6 < 2) : (i % 5 < 2);
        g.fillStyle(blotch ? k.blotch : k.base, 1);
        g.fillCircle(p.x, p.y - radius(i), radius(i));
    });
    // Head (hidden in the middle of the ball when a python balls up)
    if (S.state === 'ball') return;
    const hp = pts[n - 1], pp = pts[n - 3];
    const ang = Math.atan2(hp.y - pp.y, hp.x - pp.x);
    const hx = hp.x + Math.cos(ang) * k.thick * 0.9, hy = hp.y - k.thick + Math.sin(ang) * k.thick * 0.6;
    g.fillStyle(k.edge, 1);
    g.fillEllipse(hx, hy, k.thick * 3.4, k.thick * 2.6);
    g.fillStyle(k.head, 1);
    g.fillEllipse(hx, hy, k.thick * 2.8, k.thick * 2.0);
    g.fillStyle(0x111111, 1);
    g.fillCircle(hx + Math.cos(ang) * k.thick * 0.4, hy - k.thick * 0.35, 0.9);
    if (S.tongue > 0 && S.tongue % 7 < 5) {
        // Forked tongue flicking out to taste the air
        const tx = hx + Math.cos(ang) * k.thick * 1.6, ty = hy + Math.sin(ang) * k.thick * 0.8;
        const ex = tx + Math.cos(ang) * 4, ey = ty + Math.sin(ang) * 4;
        g.lineStyle(0.9, 0xd8243a, 1);
        g.lineBetween(tx, ty, ex, ey);
        g.lineBetween(ex, ey, ex + Math.cos(ang - 0.5) * 2, ey + Math.sin(ang - 0.5) * 2);
        g.lineBetween(ex, ey, ex + Math.cos(ang + 0.5) * 2, ey + Math.sin(ang + 0.5) * 2);
    }
}

// ---------------------------
// Frogs and crickets
// ---------------------------
const FROG_KINDS = {
    redeye: { label: 'Red-eyed Tree Frog', body: 0x4fc04a, dark: 0x2f8a2a, flank: 0x3a7ad8, eye: 0xe8343a, feet: 0xf08a24, night: true, size: 1.15 },
    blue:   { label: 'Blue Poison Dart Frog', body: 0x2a6ae8, dark: 0x1a3a98, flank: 0x1a4ab8, eye: 0x111111, feet: 0x1a4ab8, spots: true, size: 0.9 },
    bumble: { label: 'Bumblebee Dart Frog', body: 0xf2d22a, dark: 0x1e1a17, flank: 0x1e1a17, eye: 0x111111, feet: 0x1e1a17, bands: true, size: 0.9 }
};

function frogActive(f) {
    const night = isNightInTank();
    return f.k.night ? (night || reptileHouse.mistBoost > 0) : !night;
}

function updateFrog(F) {
    const R = reptileHouse, T = R.frog;
    F.throat += 0.25;
    if (F.tongue > 0) F.tongue--;
    if (F.hop) {
        F.hop.t++;
        const t = F.hop.t / F.hop.dur;
        F.u = F.hop.a.u + (F.hop.b.u - F.hop.a.u) * t;
        F.v = F.hop.a.v + (F.hop.b.v - F.hop.a.v) * t;
        F.h = F.hop.a.h + (F.hop.b.h - F.hop.a.h) * t + Math.sin(t * Math.PI) * 0.12;
        if (t >= 1) { F.u = F.hop.b.u; F.v = F.hop.b.v; F.h = F.hop.b.h; F.spot = F.hop.b; F.hop = null; F.timer = 60 + Math.floor(Math.random() * 200); }
        return;
    }
    const active = frogActive(F);
    F.asleep = !active;
    if (!active) return; // tucked up asleep (eyes closed)
    // Cricket nearby? Hop close and flick out the tongue
    const prey = R.crickets.filter(c => c.T === T);
    if (prey.length) {
        let best = null, bd = 1e9;
        prey.forEach(c => { const d = Math.hypot(c.u - F.u, c.v - F.v, (c.h - F.h) * 0.5); if (d < bd) { bd = d; best = c; } });
        if (bd < 0.13) {
            F.tongue = 8;
            F.tongueTo = { u: best.u, v: best.v, h: best.h };
            R.crickets = R.crickets.filter(c => c !== best);
            F.timer = 90;
            return;
        }
        if (--F.timer <= 0) {
            F.face = best.u > F.u ? 1 : -1;
            F.hop = { a: { u: F.u, v: F.v, h: F.h }, b: { u: best.u - F.face * 0.06, v: best.v, h: 0 }, t: 0, dur: 22 };
            return;
        }
    }
    if (--F.timer <= 0) {
        const spots = R.frogSpots;
        const b = Math.random() < 0.6 ? spots[Math.floor(Math.random() * spots.length)]
            : { u: 0.1 + Math.random() * 0.8, v: 0.25 + Math.random() * 0.5, h: 0 };
        F.face = b.u > F.u ? 1 : -1;
        F.hop = { a: { u: F.u, v: F.v, h: F.h }, b, t: 0, dur: 24 + Math.floor(Math.random() * 10) };
        if (Math.random() < 0.15) frogCall(F);
    }
}

function frogCall(F) {
    const R = reptileHouse;
    if (currentRoomKey === 'reptiles' && !roomTransitioning) CatSounds.ribbit(F.kind === 'redeye' ? 0.9 : 1.6);
    const p = tankPoint(R.frog, F.u, F.v, F.h);
    reptileFloatText(R.scene, p.x, p.y - 12, F.kind === 'redeye' ? '*chack chack*' : '*buzz*');
}

function drawFrog(g, F) {
    const T = reptileHouse.frog, k = F.k, s = k.size * 1.25;
    const p = tankPoint(T, F.u, F.v, F.h);
    const d = F.face;
    const y = p.y - 2.2 * s;
    if (F.hop) {
        // Mid-leap: stretched out, back legs trailing
        g.fillStyle(k.dark, 1);
        g.fillEllipse(p.x - d * 5 * s, y + 1.5 * s, 6 * s, 1.6 * s);
        g.fillStyle(k.body, 1);
        g.fillEllipse(p.x, y, 8 * s, 3.6 * s);
    } else {
        g.fillStyle(k.dark, 1);
        g.fillEllipse(p.x - d * 2.4 * s, y + 1.2 * s, 4.6 * s, 3 * s);   // folded back legs
        g.fillStyle(k.body, 1);
        g.fillEllipse(p.x, y, 6.6 * s, F.asleep ? 3.2 * s : 4 * s);
        if (k.night) { g.fillStyle(k.flank, 1); g.fillEllipse(p.x - d * 0.5, y + 0.8 * s, 4 * s, 1 * s); }
        if (!F.asleep) {
            const th = 1 + Math.sin(F.throat) * 0.35;                      // throat pulsing
            g.fillStyle(0xf4f0d8, 0.9);
            g.fillEllipse(p.x + d * 2.4 * s, y + 1.4 * s, 2.2 * s * th, 1.4 * s * th);
        }
        g.fillStyle(k.feet, 1);
        g.fillCircle(p.x + d * 2.6 * s, p.y - 0.3, 0.9 * s);
        g.fillCircle(p.x - d * 3.4 * s, p.y - 0.3, 0.9 * s);
    }
    if (k.spots) { g.fillStyle(0x111111, 1); for (const o of [-1.5, 0.3, 1.6]) g.fillCircle(p.x + o * s, y - 0.6 * s + (o > 0 ? 0.5 : 0), 0.6 * s); }
    if (k.bands) { g.fillStyle(0x1e1a17, 1); for (const o of [-1.6, 1]) g.fillRect(p.x + o * s, y - 1.8 * s, 1.2 * s, 3.4 * s); }
    // Eyes (closed by day for the tree frog: just green lids)
    const ex = p.x + d * 2 * s, ey = y - 1.6 * s;
    if (F.asleep) {
        g.fillStyle(k.dark, 1);
        g.fillEllipse(ex, ey + 0.6, 2.2 * s, 1 * s);
    } else {
        g.fillStyle(k.eye, 1);
        g.fillCircle(ex, ey, 1.3 * s);
        g.fillStyle(0x111111, 1);
        g.fillRect(ex - 0.3, ey - 0.9 * s, 0.7, 1.8 * s);
    }
    if (F.tongue > 0 && F.tongueTo) {
        const q = tankPoint(T, F.tongueTo.u, F.tongueTo.v, F.tongueTo.h);
        g.lineStyle(1.2, 0xf08aa0, 1);
        g.lineBetween(p.x + d * 3 * s, y, q.x, q.y - 1);
    }
}

function updateCricket(C) {
    if (C.hop) {
        C.hop.t++;
        const t = C.hop.t / C.hop.dur;
        C.u = C.hop.a.u + (C.hop.b.u - C.hop.a.u) * t;
        C.v = C.hop.a.v + (C.hop.b.v - C.hop.a.v) * t;
        C.h = Math.sin(t * Math.PI) * 0.06;
        if (t >= 1) C.hop = null;
        return;
    }
    if (Math.random() < 0.012) {
        const b = { u: Phaser.Math.Clamp(C.u + (Math.random() - 0.5) * 0.3, 0.05, 0.95), v: Phaser.Math.Clamp(C.v + (Math.random() - 0.5) * 0.4, 0.1, 0.9) };
        C.face = b.u > C.u ? 1 : -1;
        C.hop = { a: { u: C.u, v: C.v }, b, t: 0, dur: 14 };
    }
    if (Math.random() < 0.0015 && currentRoomKey === 'reptiles') CatSounds.chirp();
}

function drawCricket(g, C) {
    const p = tankPoint(C.T, C.u, C.v, C.h);
    g.fillStyle(0x6a4a2a, 1);
    g.fillEllipse(p.x, p.y - 1, 4.4, 1.8);
    g.lineStyle(0.6, 0x3a2a1a, 1);
    g.lineBetween(p.x + C.face * 2, p.y - 1.4, p.x + C.face * 5, p.y - 4);
    g.lineBetween(p.x - C.face * 1, p.y - 1, p.x - C.face * 3, p.y - 3);
}

// ---------------------------
// Turtles
// ---------------------------
const TURTLE_WATER = 0.6; // water level (fraction of tank height)

function updateTurtle(U) {
    const R = reptileHouse, T = R.turtle;
    U.paddle += U.state === 'swim' || U.state === 'surface' ? 0.25 : 0;
    if (U.headIn > 0) U.headIn--;
    let tu, tv, th, speed = 0.0035;
    const pellet = R.pellets.length ? R.pellets.reduce((a, b) => (Math.hypot(a.u - U.u, a.v - U.v) < Math.hypot(b.u - U.u, b.v - U.v) ? a : b)) : null;
    if (U.state === 'bask') {
        // Basking on the dock under the lamp, legs stretched out
        if (--U.timer <= 0 || (pellet && Math.random() < 0.02)) {
            U.state = 'dive';
            U.target = { u: 0.6, v: U.v, h: TURTLE_WATER * 0.5 };
            R.splashes.push({ u: 0.72, v: U.v, t: 0 });
        }
        return;
    }
    if (pellet) {
        U.state = 'swim';
        tu = pellet.u; tv = pellet.v; th = TURTLE_WATER - 0.03;
        speed = 0.006;
        if (Math.hypot(pellet.u - U.u, pellet.v - U.v, (th - U.h) * 0.6) < 0.05) {
            R.pellets = R.pellets.filter(x => x !== pellet); // snap!
            U.headOut = 10;
        }
    } else {
        if (!U.target || --U.timer <= 0) {
            const r = Math.random();
            if (r < 0.3 && !R.turtles.some(o => o !== U && o.state === 'climb')) {
                U.state = 'climb';
                U.target = { u: 0.74, v: 0.5, h: TURTLE_WATER };
            } else if (r < 0.5) {
                U.state = 'surface'; // up for a breath
                U.target = { u: U.u, v: U.v, h: TURTLE_WATER - 0.02 };
            } else {
                U.state = 'swim';
                U.target = { u: 0.08 + Math.random() * 0.6, v: 0.15 + Math.random() * 0.7, h: 0.04 + Math.random() * (TURTLE_WATER - 0.12) };
            }
            U.timer = 300 + Math.floor(Math.random() * 400);
        }
        tu = U.target.u; tv = U.target.v; th = U.target.h;
    }
    const du = tu - U.u, dv = tv - U.v, dh = th - U.h;
    const d = Math.hypot(du, dv, dh);
    if (d > 0.01) {
        U.u += du / d * Math.min(speed, d);
        U.v += dv / d * Math.min(speed, d);
        U.h += dh / d * Math.min(speed, d);
        const sdx = du * 2 * T.a - dv * 2 * T.b;
        if (Math.abs(sdx) > 0.002) U.face = sdx > 0 ? 1 : -1;
    } else if (U.state === 'climb') {
        // Haul out onto the dock (on top of the other turtle if it's already there)
        const other = R.turtles.find(o => o !== U && o.state === 'bask');
        U.state = 'bask';
        U.u = 0.86; U.v = other ? other.v : 0.5; U.h = TURTLE_WATER + 0.08 + (other ? 0.09 : 0);
        U.face = -1;
        U.timer = 900 + Math.floor(Math.random() * 1200);
    } else if (U.state === 'dive') {
        U.state = 'swim';
        U.target = null;
    }
}

function drawTurtle(g, U) {
    const T = reptileHouse.turtle;
    const p = tankPoint(T, U.u, U.v, U.h);
    const d = U.face, s = 1.15;
    const basking = U.state === 'bask';
    const pad = Math.sin(U.paddle) * 1.5;
    // Legs (paddling, or stretched out when basking)
    g.fillStyle(0x4a6a3a, 1);
    const legs = basking ? [[-6, 2.4], [5, 2.4], [-4.5, 3.2], [3.5, 3.2]] : [[-5 + pad, 2.6], [4.5 - pad, 2.6], [-3.5 - pad, 3], [3 + pad, 3]];
    legs.forEach(([lx, ly]) => g.fillEllipse(p.x + lx * s * d, p.y - 3 * s + ly * s, (basking ? 4 : 3) * s, 1.6 * s));
    // Head and neck with the yellow stripes and red "ear"
    if (U.headIn <= 0) {
        const hx = p.x + d * 7 * s, hy = p.y - 3.6 * s;
        g.fillStyle(0x4a6a3a, 1);
        g.fillEllipse(hx, hy, 4.6 * s, 2.8 * s);
        g.fillStyle(0xd8343a, 1);
        g.fillEllipse(hx - d * 0.8 * s, hy - 0.2 * s, 1.6 * s, 1 * s);
        g.lineStyle(0.6, 0xf2d64a, 1);
        g.lineBetween(hx - d * 2 * s, hy + 0.8 * s, hx + d * 1.8 * s, hy + 0.6 * s);
        g.fillStyle(0x111111, 1);
        g.fillCircle(hx + d * 0.8 * s, hy - 0.5 * s, 0.6);
    }
    // Shell: domed, dark green with yellow-edged scutes
    g.fillStyle(0xd8c060, 1);
    g.fillEllipse(p.x, p.y - 2.4 * s, 13 * s, 3 * s);              // underside edge
    g.fillStyle(0x3a5a2a, 1);
    g.fillEllipse(p.x, p.y - 4 * s, 12 * s, 6 * s);
    g.lineStyle(0.6, 0x8a9a4a, 1);
    g.strokeEllipse(p.x, p.y - 4.2 * s, 7 * s, 3.4 * s);
    g.lineBetween(p.x - 3.5 * s, p.y - 4.2 * s, p.x - 5.5 * s, p.y - 2.8 * s);
    g.lineBetween(p.x + 3.5 * s, p.y - 4.2 * s, p.x + 5.5 * s, p.y - 2.8 * s);
    g.lineStyle(1, 0x1e1a17, 1);
    g.strokeEllipse(p.x, p.y - 4 * s, 12 * s, 6 * s);
}

// ---------------------------
// Tarantula
// ---------------------------
function updateSpider(P) {
    const R = reptileHouse, T = R.spider;
    if (P.threat > 0) { P.threat--; return; }
    if (P.state === 'eat') { if (--P.timer <= 0) P.state = 'sit'; return; }
    const prey = R.crickets.filter(c => c.T === T);
    const near = prey.find(c => gridDist(T, c, P) < 0.35);
    if (near && P.state !== 'lunge') {
        P.state = 'lunge';  // ambush!
        P.target = near;
    }
    if (P.state === 'lunge') {
        const c = P.target;
        if (!R.crickets.includes(c)) { P.state = 'sit'; P.timer = 300; return; }
        const du = c.u - P.u, dv = c.v - P.v, dist = gridDist(T, c, P);
        if (dist < 0.06) {
            R.crickets = R.crickets.filter(x => x !== c);
            P.state = 'eat';
            P.timer = 900; // eats slowly, a long time
            return;
        }
        P.u += du * 0.18; P.v += dv * 0.18;
        P.walk += 0.8;
        P.face = Math.atan2(dv * 2 * T.b, du * 2 * T.a);
        return;
    }
    if (P.state === 'sit') {
        if (--P.timer <= 0) {
            // Very occasionally wanders a few steps, then sits again for ages
            P.state = 'walk';
            P.target = Math.random() < 0.5 ? { u: P.home.u, v: P.home.v } : { u: 0.2 + Math.random() * 0.6, v: 0.25 + Math.random() * 0.5 };
        }
        return;
    }
    // walking: slow, deliberate
    const dx = (P.target.u - P.u) * 2 * T.a, dy = (P.target.v - P.v) * 2 * T.b, dist = Math.hypot(dx, dy);
    if (dist < 0.02) { P.state = 'sit'; P.timer = 1200 + Math.floor(Math.random() * 2400); return; }
    const st = Math.min(0.004, dist);
    P.u += dx / dist * st / (2 * T.a);
    P.v += dy / dist * st / (2 * T.b);
    P.face = Math.atan2(dy, dx);
    P.walk += 0.2;
}

function drawSpider(g, P) {
    const T = reptileHouse.spider;
    const p = tankPoint(T, P.u, P.v, 0);
    // Facing → a screen direction
    const fx = Math.cos(P.face) - Math.sin(P.face), fy = (Math.cos(P.face) + Math.sin(P.face)) * 0.5;
    const fl = Math.hypot(fx, fy) || 1;
    const ux = fx / fl, uy = fy / fl;
    const K = 1.5; // drawn a bit bigger than life so it can be seen
    const cx = p.x, cy = p.y - 3 * K;
    // 8 legs, 4 each side: femur up and out, then down to the floor
    const sideX = -uy, sideY = ux;
    for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 4; i++) {
            const along = (1.6 - i * 1.1) * K;
            const reach = (7.5 + (i === 0 || i === 3 ? 1.5 : 0)) * K;
            const step = Math.sin(P.walk + i * 1.6 + (side > 0 ? Math.PI : 0)) * 1.2 * K;
            const bx = cx + ux * along, by = cy + uy * along * 0.5;
            const tx = cx + ux * (along * 2.4 + step) + sideX * side * reach, ty = p.y + uy * along + sideY * side * reach * 0.45;
            let kx = (bx + tx) / 2 + sideX * side * 1.5 * K, ky = Math.min(by, ty) - 4 * K;
            let ex = tx, ey = ty;
            if (P.threat > 0 && i === 0) { ex = bx + ux * 4 * K + sideX * side * 3 * K; ey = by - 9 * K; kx = bx + ux * 3 * K + sideX * side * 2 * K; ky = by - 5 * K; }
            g.lineStyle(2, 0x2a201a, 1);
            g.lineBetween(bx, by, kx, ky);
            g.lineBetween(kx, ky, ex, ey);
            g.fillStyle(0xe8742a, 1); // the red-orange "knees"
            g.fillCircle(kx, ky, 1.4);
        }
    }
    // Abdomen behind, carapace in front
    g.fillStyle(0x2a201a, 1);
    g.fillEllipse(cx - ux * 4 * K, cy - uy * 2 * K + 0.5, 6.5 * K, 5 * K);
    g.fillStyle(0xc8642a, 0.6); // reddish hairs
    g.fillEllipse(cx - ux * 4 * K, cy - uy * 2 * K - 0.5, 4 * K, 2.4 * K);
    g.fillStyle(0x3a2a20, 1);
    g.fillEllipse(cx + ux * 1.5 * K, cy + uy * 0.7 * K, 5 * K, 4 * K);
    g.fillStyle(0xd8a060, 0.8);
    g.fillCircle(cx + ux * 1.5 * K, cy + uy * 0.7 * K - 0.5, 1.2 * K);
    if (P.state === 'eat') { g.fillStyle(0x6a4a2a, 1); g.fillEllipse(cx + ux * 4.5 * K, cy + uy * 2 * K + 1, 3 * K, 1.6 * K); }
}

// ---------------------------
// The room
// ---------------------------
function createReptileHouse(scene) {
    makeReptileTextures(scene);
    const room = ROOMS.reptiles;
    const x0 = room.x0, y0 = room.y0;
    const cornT = { cx: x0 + 2.7, cy: y0 + 1.15, a: 1.9, b: 0.6, z0: 34, water: 58, gravel: 6, lampU: 0.85 };
    const frogT = { cx: x0 + 6.2, cy: y0 + 1.1, a: 1.05, b: 0.55, z0: 26, water: 100, gravel: 8 };
    const pyT = { cx: x0 + 9.4, cy: y0 + 1.15, a: 1.55, b: 0.6, z0: 34, water: 52, gravel: 6, lampU: 0.15 };
    const turtleT = { cx: x0 + 7.4, cy: y0 + 5.3, a: 2.0, b: 0.75, z0: 26, water: 58, gravel: 4 };
    const spiderT = { cx: x0 + 1.1, cy: y0 + 6.3, a: 0.65, b: 0.75, z0: 30, water: 40, gravel: 6 };
    const wood = { left: 0x5a3e2a, right: 0x4a3222, top: 0x6a4a32 };
    const mesh = { left: 0x5a5f64, right: 0x4a4f54, top: 0x7a7f84 };
    const viv = (T, deep, sub, pebbles) => drawTankShell(scene, T, {
        stand: wood, deep, water: 0xe8f4f8, waterAlpha: 0.1, gravel: sub, gravelSide: sub, pebbles,
        frame: 0x1e1a17, lid: mesh, lidH: 3, meshLid: true
    });
    const corn = viv(cornT, 0x6a4a2a, 0x9a6a3a, [0xb88a5a, 0x7a5232]);
    const frog = drawTankShell(scene, frogT, {
        stand: wood, deep: 0x1f4a2e, water: 0xe8f8f0, waterAlpha: 0.1, gravel: 0x4a3a2a, gravelSide: 0x3a2a1a,
        pebbles: [0x5a4a32, 0x3a5a2a], frame: 0x1e1a17, lid: mesh, lidH: 3, meshLid: true
    });
    const py = viv(pyT, 0x5a4232, 0x8a6a44, [0xa8885a, 0x6a5234]);
    const spider = viv(spiderT, 0x5a4434, 0x8a6a4a, [0x9a7a5a, 0x6a4a32]);
    const turtle = drawTankShell(scene, turtleT, {
        stand: { left: 0x3a3f44, right: 0x2e3338, top: 0x4a4f54 }, deep: 0x2a5a6a, water: 0x8ad0e8, waterAlpha: 0.12,
        gravel: 0xc8b48e, gravelSide: 0xb89f70, pebbles: [0x8a7a62, 0xd8c8a0], frame: 0x1e1a17,
        lid: { left: 0x2a2e32, right: 0x22262a, top: 0x3a3f44 }, lidH: 2, noLid: true // open top
    });

    // Fixed scenery inside the enclosures (drawn on the back layer)
    const deco = scene.add.graphics();
    const dz = T => 50 + T.cx + T.cy + T.b + 0.05;
    deco.setDepth(dz(cornT));
    const halfLog = (G, T, u, v, col) => {
        const p = tankPoint(T, u, v, 0);
        G.fillStyle(col, 1);
        G.fillEllipse(p.x, p.y - 4, 24, 14);
        G.fillStyle(0x1e140c, 1);
        G.fillEllipse(p.x + 6, p.y - 2, 9, 8);
        G.lineStyle(1, 0x2e2b27, 1);
        G.strokeEllipse(p.x, p.y - 4, 24, 14);
    };
    const bowl = (G, T, u, v) => {
        const p = tankPoint(T, u, v, 0);
        G.fillStyle(0x8a9aa3, 1);
        G.fillEllipse(p.x, p.y - 1, 16, 7);
        G.fillStyle(0x7fc8e8, 1);
        G.fillEllipse(p.x, p.y - 1.5, 12, 4.5);
    };
    const warm = (G, T, u) => {
        // Warm glow under the basking lamp
        const p = tankPoint(T, u, 0.5, 0);
        G.fillStyle(0xffb050, 0.18);
        G.fillEllipse(p.x, p.y, 50, 22);
        const top = tankPoint(T, u, 0.5, 1);
        G.fillStyle(0xffe0a0, 0.9);
        G.fillEllipse(top.x, top.y - 4, 10, 4);
    };
    warm(deco, cornT, cornT.lampU);
    halfLog(deco, cornT, 0.12, 0.35, 0x7a5232);
    bowl(deco, cornT, 0.5, 0.3);
    const deco2 = scene.add.graphics();
    deco2.setDepth(dz(pyT));
    warm(deco2, pyT, pyT.lampU);
    halfLog(deco2, pyT, 0.82, 0.35, 0x6a4a2a);
    bowl(deco2, pyT, 0.5, 0.28);
    const deco3 = scene.add.graphics();
    deco3.setDepth(dz(spiderT));
    // Cork bark hide lined with silk
    const sp = tankPoint(spiderT, 0.3, 0.3, 0);
    deco3.fillStyle(0x7a5a3a, 1);
    deco3.fillEllipse(sp.x, sp.y - 4, 18, 10);
    deco3.fillStyle(0x1e140c, 1);
    deco3.fillEllipse(sp.x + 4, sp.y - 2, 7, 6);
    deco3.lineStyle(0.6, 0xf4f4f4, 0.7);
    for (let i = 0; i < 6; i++) deco3.lineBetween(sp.x + 1 + i, sp.y - 6 + i * 0.6, sp.x + 9 + i * 0.5, sp.y + 1);
    bowl(deco3, spiderT, 0.75, 0.7);
    // Frog tank: a little pool, mossy branch and big leaves to sit on
    const deco4 = scene.add.graphics();
    deco4.setDepth(dz(frogT));
    const pool = tankPoint(frogT, 0.3, 0.7, 0);
    deco4.fillStyle(0x3a8ab0, 0.8);
    deco4.fillEllipse(pool.x, pool.y, 30, 11);
    const b1 = tankPoint(frogT, 0.1, 0.3, 0.1), b2 = tankPoint(frogT, 0.9, 0.3, 0.6);
    deco4.lineStyle(4, 0x6a4a2a, 1);
    deco4.lineBetween(b1.x, b1.y, b2.x, b2.y);
    deco4.lineStyle(2, 0x4a8a3a, 1);
    deco4.lineBetween(b1.x, b1.y - 2, b2.x, b2.y - 2);
    const frogSpots = [
        { u: 0.25, v: 0.35, h: 0.25 }, { u: 0.7, v: 0.3, h: 0.5 }, { u: 0.45, v: 0.4, h: 0.72 }, { u: 0.8, v: 0.5, h: 0.2 },
        { u: 0.5, v: 0.32, h: 0.37 }, { u: 0.2, v: 0.96, h: 0.6 }, { u: 0.75, v: 0.96, h: 0.8 } // last two: on the glass
    ];
    frogSpots.slice(0, 5).forEach(s => {
        const p = tankPoint(frogT, s.u, s.v, s.h);
        const base = tankPoint(frogT, s.u - 0.05, s.v - 0.05, 0);
        deco4.lineStyle(1.5, 0x2f7a2a, 1);
        deco4.lineBetween(base.x, base.y, p.x, p.y + 2);
        deco4.fillStyle(0x3f9a3a, 1);
        deco4.fillEllipse(p.x, p.y + 1, 16, 6);
        deco4.lineStyle(0.6, 0x7ac86a, 1);
        deco4.lineBetween(p.x - 7, p.y + 1, p.x + 7, p.y + 1);
    });
    // Turtle tank: basking dock at the right end, clamp lamp above
    const lamp = scene.add.graphics();
    const dk = tankPoint(turtleT, 0.86, 0.5, TURTLE_WATER + 0.05);
    lamp.setDepth(50 + turtleT.cx + turtleT.cy + turtleT.b + 0.3);
    const lt = tankPoint(turtleT, 0.86, 0.5, 1.45);
    lamp.lineStyle(2, 0x3a3f44, 1);
    lamp.lineBetween(lt.x, lt.y - 4, lt.x - 14, lt.y - 16);
    lamp.fillStyle(0x3a3f44, 1);
    lamp.fillTriangle(lt.x - 8, lt.y + 2, lt.x + 8, lt.y + 2, lt.x, lt.y - 6);
    lamp.fillStyle(0xffd080, 1);
    lamp.fillEllipse(lt.x, lt.y + 2, 12, 3);
    lamp.fillStyle(0xffd080, 0.1);
    lamp.fillTriangle(lt.x - 6, lt.y + 2, lt.x + 6, lt.y + 2, dk.x, dk.y + 20);

    const R = reptileHouse = {
        scene, time: 0, cornT, pyT, frog: frogT, turtle: turtleT, spider: spiderT,
        g: { corn: corn.contents, py: py.contents, frog: frog.contents, turtle: turtle.contents, spider: spider.contents },
        frogShade: frog.shade,
        snakes: [makeSnake('corn', cornT), makeSnake('python', pyT)],
        frogs: [], frogSpots, crickets: [], pellets: [], splashes: [], drops: [],
        turtles: [], mistBoost: 0, toldFrog: false, lastTap: 0, dock: dk
    };
    R.snakes[1].segs.forEach(s => { s.u = 1 - s.u; });
    ['redeye', 'blue', 'bumble'].forEach((kind, i) => {
        const s = frogSpots[i];
        R.frogs.push({ kind, k: FROG_KINDS[kind], u: s.u, v: s.v, h: s.h, face: 1, timer: 60 + i * 50, throat: Math.random() * 6, tongue: 0, hop: null, asleep: false });
    });
    for (let i = 0; i < 2; i++) {
        R.turtles.push({ u: 0.2 + i * 0.3, v: 0.4 + i * 0.2, h: 0.1 + i * 0.2, face: 1, state: 'swim', target: null, timer: 0, paddle: Math.random() * 6, headIn: 0 });
    }
    R.tarantula = { u: 0.5, v: 0.62, home: { u: 0.5, v: 0.62 }, face: 0.6, state: 'sit', timer: 600, walk: 0, threat: 0 };
}

function updateReptileHouse() {
    const R = reptileHouse;
    if (!R) return;
    R.time++;
    if (R.mistBoost > 0) R.mistBoost--;
    R.snakes.forEach(updateSnake);
    R.frogs.forEach(updateFrog);
    R.crickets.forEach(updateCricket);
    R.turtles.forEach(updateTurtle);
    updateSpider(R.tarantula);
    R.pellets.forEach(p => { p.u += Math.sin(R.time * 0.03 + p.ph) * 0.0004; p.life--; });
    R.pellets = R.pellets.filter(p => p.life > 0);
    R.splashes.forEach(s => s.t++);
    R.splashes = R.splashes.filter(s => s.t < 40);
    R.drops.forEach(d => { d.h -= d.speed; d.life--; });
    R.drops = R.drops.filter(d => d.life > 0 && d.h > 0);
    // Frogs croak now and then while active (tree frog at night, more after misting)
    if (R.time % 60 === 0) R.frogs.forEach(f => { if (!f.asleep && !f.hop && Math.random() < (R.mistBoost > 0 ? 0.12 : 0.02)) frogCall(f); });
    if (currentRoomKey !== 'reptiles') return;

    R.g.corn.clear(); drawSnake(R.g.corn, R.snakes[0]);
    R.g.py.clear(); drawSnake(R.g.py, R.snakes[1]);
    const fg = R.g.frog;
    fg.clear();
    R.crickets.filter(c => c.T === R.frog).forEach(c => drawCricket(fg, c));
    R.frogs.slice().sort((a, b) => a.v - b.v).forEach(f => drawFrog(fg, f));
    R.drops.filter(d => d.T === R.frog).forEach(d => drawDrop(fg, d));
    const sg = R.g.spider;
    sg.clear();
    R.crickets.filter(c => c.T === R.spider).forEach(c => drawCricket(sg, c));
    drawSpider(sg, R.tarantula);
    R.drops.filter(d => d.T === R.spider).forEach(d => drawDrop(sg, d));
    drawTurtleTank(R);
}

function drawDrop(g, d) {
    const p = tankPoint(d.T, d.u, 1, d.h);
    g.fillStyle(0xe8f8ff, 0.55);
    g.fillCircle(p.x, p.y, d.r);
    g.fillStyle(0xffffff, 0.8);
    g.fillCircle(p.x - d.r * 0.3, p.y - d.r * 0.3, d.r * 0.35);
}

function drawTurtleTank(R) {
    const T = R.turtle, g = R.g.turtle;
    g.clear();
    const under = R.turtles.filter(t => t.h < TURTLE_WATER);
    const over = R.turtles.filter(t => t.h >= TURTLE_WATER);
    under.sort((a, b) => a.v - b.v).forEach(t => drawTurtle(g, t));
    // The water itself, over the swimming turtles
    const zW = T.z0 + T.gravel + TURTLE_WATER * (T.water - T.gravel - 3);
    fillPoly(g, [tankCorner(T, -1, 1, T.z0 + T.gravel), tankCorner(T, 1, 1, T.z0 + T.gravel), tankCorner(T, 1, -1, T.z0 + T.gravel),
        tankCorner(T, 1, -1, zW), tankCorner(T, -1, -1, zW), tankCorner(T, -1, 1, zW)], 0x3a9ac0, 0.32);
    fillPoly(g, [tankCorner(T, -1, -1, zW), tankCorner(T, 1, -1, zW), tankCorner(T, 1, 1, zW), tankCorner(T, -1, 1, zW)], 0x8ad8f0, 0.3);
    // Ripples at the surface
    g.lineStyle(0.8, 0xe8f8ff, 0.6);
    for (let i = 0; i < 5; i++) {
        const p = tankPoint(T, ((i * 0.23 + R.time * 0.0008) % 1), 0.3 + (i % 3) * 0.2, TURTLE_WATER);
        g.strokeEllipse(p.x, p.y, 10, 2.5);
    }
    // Pellets floating
    R.pellets.forEach(pl => {
        const p = tankPoint(T, pl.u, pl.v, TURTLE_WATER);
        g.fillStyle(0x8a6a3a, 1);
        g.fillRoundedRect(p.x - 2, p.y - 1, 4, 2, 1);
    });
    R.splashes.forEach(s => {
        const p = tankPoint(T, s.u, s.v, TURTLE_WATER);
        g.lineStyle(1, 0xffffff, 1 - s.t / 40);
        g.strokeEllipse(p.x, p.y, 6 + s.t, 2 + s.t * 0.3);
    });
    // Basking dock (cork/rock), then anyone sitting on it
    const dk = tankPoint(T, 0.86, 0.5, TURTLE_WATER + 0.06);
    g.fillStyle(0x8a7a62, 1);
    g.fillEllipse(dk.x, dk.y, 44, 14);
    g.fillStyle(0xa89878, 1);
    g.fillEllipse(dk.x - 2, dk.y - 2, 36, 9);
    g.lineStyle(1, 0x2e2b27, 1);
    g.strokeEllipse(dk.x, dk.y, 44, 14);
    over.sort((a, b) => a.h - b.h).forEach(t => drawTurtle(g, t));
}

// ---------------------------
// Menu actions (ui.js)
// ---------------------------
function feedReptiles(scene, kind, wx, wy) {
    const R = reptileHouse;
    if (!R || currentRoomKey !== 'reptiles') return false;
    if (kind === 'crickets') {
        const T = inTank(R.frog, wx, wy, 8) ? R.frog : inTank(R.spider, wx, wy, 8) ? R.spider : null;
        if (!T) { reptileFloatText(scene, wx, wy - 20, 'Crickets are for the frogs or the tarantula'); return false; }
        for (let i = 0; i < (T === R.frog ? 5 : 2); i++) {
            R.crickets.push({ T, u: 0.2 + Math.random() * 0.6, v: 0.3 + Math.random() * 0.5, h: 0, face: Math.random() < 0.5 ? 1 : -1, hop: null });
        }
        CatSounds.chirp();
        if (T === R.frog) R.frogs.forEach(f => { f.timer = Math.min(f.timer, 20); });
        return true;
    }
    if (kind === 'pellets') {
        if (!inTank(R.turtle, wx, wy, 10)) { reptileFloatText(scene, wx, wy - 20, 'Pellets go in the turtle tank'); return false; }
        const { u } = tankUH(R.turtle, wx, wy);
        for (let i = 0; i < 8; i++) R.pellets.push({ u: Phaser.Math.Clamp(u + (Math.random() - 0.5) * 0.2, 0.05, 0.7), v: 0.2 + Math.random() * 0.6, ph: Math.random() * 6, life: 2400 });
        return true;
    }
    return false;
}

// Spray bottle dragged over a tank: mist on the glass, frogs perk up and call
function mistReptiles(scene, wx, wy) {
    const R = reptileHouse;
    if (!R || currentRoomKey !== 'reptiles') return;
    const T = [R.frog, R.spider, R.cornT, R.pyT].find(t => inTank(t, wx, wy));
    if (!T || R.time % 5) return;
    const { u, h } = tankUH(T, wx, wy);
    if (R.drops.length > 45) return;
    for (let i = 0; i < 2; i++) {
        R.drops.push({ T, u: Phaser.Math.Clamp(u + (Math.random() - 0.5) * 0.3, 0.03, 0.97), h: Phaser.Math.Clamp(h + (Math.random() - 0.5) * 0.3, 0.1, 1),
            r: 0.4 + Math.random() * 0.7, speed: 0.0004 + Math.random() * 0.001, life: 400 + Math.floor(Math.random() * 400) });
    }
    if (R.time % 30 === 0) CatSounds.spray();
    if (T === R.frog) R.mistBoost = 1800;
}

// ✋ over an enclosure
function touchReptiles(scene, wx, wy) {
    const R = reptileHouse;
    if (!R || currentRoomKey !== 'reptiles') return false;
    const now = scene.time.now;
    const once = (msg) => { if (now - R.lastTap > 1500) { R.lastTap = now; reptileFloatText(scene, wx, wy - 18, msg); } };
    if (inTank(R.frog, wx, wy)) {
        once("Frogs have delicate skin - look, don't touch!");
        R.frogs.forEach(f => { if (!f.hop) f.timer = Math.min(f.timer, 5); });
        return true;
    }
    if (inTank(R.turtle, wx, wy)) {
        R.turtles.forEach(t => { t.headIn = 120; if (t.state === 'bask' && Math.random() < 0.5) t.timer = 0; });
        once('The turtles pull their heads in');
        return true;
    }
    if (inTank(R.spider, wx, wy)) {
        R.tarantula.threat = 150;
        once('*raises its front legs* Leave me alone!');
        return true;
    }
    if (inTank(R.pyT, wx, wy)) {
        const S = R.snakes[1];
        if (S.state !== 'ball') ballUp(S);
        once('The ball python curls up into a ball');
        return true;
    }
    if (inTank(R.cornT, wx, wy)) {
        const S = R.snakes[0];
        S.state = 'flee';
        S.target = { u: S.segs[S.segs.length - 1].u < 0.5 ? 0.9 : 0.1, v: 0.5 };
        once('The corn snake slips away');
        return true;
    }
    return false;
}
