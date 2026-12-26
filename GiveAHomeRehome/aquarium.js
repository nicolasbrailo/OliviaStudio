// ===========================
// AQUARIUM: small fish and sea monkeys, behind a door with a keypad
// ===========================
// The aquarium room (ROOMS.aquarium, area 'aquarium') is reached through a
// locked door in the cats' dining room. Clicking the door or its keypad opens
// a keypad: the code is AQUARIUM_CODE (8-4-2-5, chosen by the owner). Every
// visit needs the code. Room buttons never lead in; they lead out.
//
// Everything here is drawn in code, every frame, while the room is shown.
//
// Big tank (realistic community tank): neon tetras school in the middle,
// zebra danios dart about near the top, guppies flash their big tails,
// platies potter about, and corydoras catfish snuffle along the gravel and
// now and then dash up for a gulp of air. Plants sway; an airstone bubbles.
// Flakes from the menu float, then slowly sink: the fish rush up to eat;
// corys clean up what reaches the bottom. Tapping the glass with ✋ makes the
// fish dart away (and a sign says why you shouldn't). At night the tank light
// goes off and the fish rest low down, colours paler.
//
// Sea monkey tank: sea monkeys are brine shrimp. They swim upside down (legs
// up), with jerky strokes of their feathery legs; tiny babies grow slowly.
// They swim towards light: wave the torch from the menu next to the tank.
// Their food makes a little cloud that drifts down and they gather to graze.

const AQUARIUM_CODE = '8425';
// Opened from the door + keypad in the cats' dining room, or from the
// '🔒 Aquarium' button under the room buttons (any room).

let aquarium = null; // { big, sea, torch, ... } once created
let keypad = null;   // the keypad overlay while open

// ---------------------------
// Keypad on the locked door
// ---------------------------
function createKeypadDoor(scene) {
    const room = ROOMS.dining;
    const link = room.links.aquarium;
    // Keypad on the left wall just past the door's free edge
    const gx = room.x0 - 0.5, gy = link.y + 0.85;
    const p = bunnyScreen(gx, gy);
    const k = scene.add.graphics();
    const kx = p.x, ky = p.y - 44;
    k.fillStyle(0x4a525a, 1);
    k.fillRoundedRect(kx - 8, ky - 13, 16, 26, 2);
    k.lineStyle(1.5, 0x2e2b27, 1);
    k.strokeRoundedRect(kx - 8, ky - 13, 16, 26, 2);
    k.fillStyle(0x1a2a20, 1);
    k.fillRect(kx - 6, ky - 11, 12, 5);
    k.fillStyle(0xd8dde2, 1);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) k.fillRect(kx - 5.5 + c * 4, ky - 4 + r * 4, 3, 3);
    k.setDepth(12);
    const led = scene.add.circle(kx + 5, ky - 15.5, 1.8, 0xe8414f);
    led.setDepth(12.1);
    link.locked = true;
    link.led = led;

    // Click the door or the keypad
    const mid = link.view;
    const zone = scene.add.zone((mid.x + kx) / 2, mid.y + 4, Math.abs(kx - mid.x) + 60, DOOR_HEIGHT + 20);
    zone.setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
        if (currentRoomKey === 'dining' && !roomTransitioning && !keypad) openKeypad(scene);
    });
    // A little "Staff only" sign
    const sign = scene.add.text(kx, ky - 26, '🔒', { fontSize: '11px' });
    sign.setOrigin(0.5);
    sign.setDepth(12.2);
}

function openKeypad(scene) {
    isCameraDragging = false;
    const objs = [];
    const add = o => { o.setScrollFactor(0); o.setDepth(3000 + objs.length * 0.01); objs.push(o); return o; };
    const cx = 400, cy = 330;
    const dim = add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.55));
    dim.setInteractive();
    dim.on('pointerdown', () => closeKeypad(scene));
    const panel = add(scene.add.graphics());
    panel.fillStyle(0x5c6670, 1);
    panel.fillRoundedRect(cx - 105, cy - 165, 210, 330, 14);
    panel.fillStyle(0x6e7882, 1);
    panel.fillRoundedRect(cx - 99, cy - 159, 198, 318, 11);
    panel.lineStyle(3, 0x2e2b27, 1);
    panel.strokeRoundedRect(cx - 105, cy - 165, 210, 330, 14);
    panel.setInteractive(new Phaser.Geom.Rectangle(cx - 105, cy - 165, 210, 330), Phaser.Geom.Rectangle.Contains);
    add(scene.add.text(cx, cy - 148, 'AQUARIUM · STAFF ONLY', { fontSize: '11px', color: '#e8eef2', fontStyle: 'bold' })).setOrigin(0.5);
    add(scene.add.rectangle(cx, cy - 112, 168, 44, 0x10261a).setStrokeStyle(2, 0x2e2b27));
    const display = add(scene.add.text(cx, cy - 112, '_ _ _ _', { fontSize: '26px', color: '#6cff8a', fontFamily: 'monospace' }));
    display.setOrigin(0.5);
    const led = add(scene.add.circle(cx + 74, cy - 148, 5, 0xe8414f));
    const close = add(scene.add.text(cx + 92, cy - 160, '✕', { fontSize: '14px', color: '#ffffff' }));
    close.setOrigin(0.5);
    close.setInteractive({ useHandCursor: true });
    close.on('pointerdown', () => closeKeypad(scene));

    keypad = { objs, display, led, panel, entered: '', busy: false, keyHandler: null };
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];
    keys.forEach((key, i) => {
        const bx = cx - 58 + (i % 3) * 58, by = cy - 52 + Math.floor(i / 3) * 52;
        const colour = key === 'C' ? 0xc0563a : key === '✓' ? 0x3a9a4a : 0xd8dde2;
        const btn = add(scene.add.rectangle(bx, by, 48, 42, colour).setStrokeStyle(2, 0x2e2b27));
        const label = add(scene.add.text(bx, by, key, {
            fontSize: '20px', color: key === 'C' || key === '✓' ? '#ffffff' : '#2e2b27', fontStyle: 'bold'
        }));
        label.setOrigin(0.5);
        btn.setInteractive({ useHandCursor: true });
        btn.on('pointerdown', () => {
            btn.setScale(0.92);
            label.setScale(0.92);
            scene.time.delayedCall(90, () => { btn.setScale(1); label.setScale(1); });
            keypadPress(scene, key);
        });
    });
    keypad.keyHandler = e => {
        if (/^[0-9]$/.test(e.key)) keypadPress(scene, e.key);
        else if (e.key === 'Backspace') keypadPress(scene, 'C');
        else if (e.key === 'Enter') keypadPress(scene, '✓');
        else if (e.key === 'Escape') closeKeypad(scene);
    };
    scene.input.keyboard.on('keydown', keypad.keyHandler);
    CatSounds.beep(900, 0.05);
}

function keypadShow() {
    const d = keypad.entered.split('');
    while (d.length < 4) d.push('_');
    keypad.display.setText(d.join(' '));
}

function keypadPress(scene, key) {
    if (!keypad || keypad.busy) return;
    if (key === 'C') {
        keypad.entered = '';
        CatSounds.beep(700, 0.06);
    } else if (key === '✓') {
        keypadCheck(scene);
        return;
    } else if (keypad.entered.length < 4) {
        keypad.entered += key;
        CatSounds.beep(1250, 0.06);
    }
    keypadShow();
    if (keypad.entered.length === 4) scene.time.delayedCall(180, () => keypadCheck(scene));
}

function keypadCheck(scene) {
    if (!keypad || keypad.busy) return;
    keypad.busy = true;
    if (keypad.entered === AQUARIUM_CODE) {
        keypad.display.setText('OPEN');
        keypad.led.setFillStyle(0x4ae86a);
        const link = ROOMS.dining.links.aquarium;
        if (link.led) link.led.setFillStyle(0x4ae86a);
        CatSounds.codeOK();
        scene.time.delayedCall(650, () => {
            closeKeypad(scene);
            link.locked = false;
            goToRoom(scene, 'aquarium');
            // Locks again behind you
            scene.time.delayedCall(2500, () => { link.locked = true; if (link.led) link.led.setFillStyle(0xe8414f); });
        });
    } else {
        keypad.display.setText('ERROR');
        keypad.display.setColor('#ff6a6a');
        CatSounds.buzz();
        scene.tweens.add({ targets: keypad.objs, x: '+=6', duration: 50, yoyo: true, repeat: 3 });
        scene.time.delayedCall(800, () => {
            if (!keypad) return;
            keypad.entered = '';
            keypad.display.setColor('#6cff8a');
            keypadShow();
            keypad.busy = false;
        });
    }
}

function closeKeypad(scene) {
    if (!keypad) return;
    scene.input.keyboard.off('keydown', keypad.keyHandler);
    keypad.objs.forEach(o => { scene.tweens.killTweensOf(o); o.destroy(); });
    keypad = null;
}

// ---------------------------
// Menu pictures
// ---------------------------
function makeAquariumTextures(scene) {
    if (scene.textures.exists('aq_flakes')) return;
    let g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Fish food tub
    g.fillStyle(0xf4f1ea, 1);
    g.fillRect(11, 12, 18, 22);
    g.fillStyle(0x2f8fd8, 1);
    g.fillRect(11, 19, 18, 9);
    g.fillStyle(0xf08a24, 1);
    g.fillEllipse(20, 23.5, 9, 5);           // little fish on the label
    g.fillTriangle(24, 23.5, 28, 21, 28, 26);
    g.fillStyle(0xd8343a, 1);
    g.fillRect(10, 8, 20, 5);                 // red lid
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeRect(11, 12, 18, 22);
    g.strokeRect(10, 8, 20, 5);
    g.fillStyle(0xe8a040, 1);
    for (const [x, y] of [[6, 30], [33, 28], [31, 34], [5, 22]]) g.fillRect(x, y, 3, 2);
    g.generateTexture('aq_flakes', 40, 40);
    g.destroy();

    g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Sea monkey food sachet with a tiny scoop
    g.fillStyle(0xf2d64a, 1);
    g.fillRect(8, 8, 22, 26);
    g.fillStyle(0xe85a8a, 1);
    g.fillEllipse(19, 20, 12, 5);             // a pink sea monkey on the packet
    g.fillStyle(0x2e2b27, 1);
    g.fillCircle(24, 19, 1);
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeRect(8, 8, 22, 26);
    g.lineBetween(8, 12, 30, 12);
    g.fillStyle(0xffffff, 1);
    g.fillEllipse(32, 32, 6, 4);
    g.lineBetween(30, 32, 26, 36);
    g.generateTexture('aq_smfood', 40, 40);
    g.destroy();

    g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Torch
    g.fillStyle(0xfff3a0, 0.5);
    g.fillTriangle(30, 14, 40, 4, 40, 26);
    g.fillStyle(0x3a3f44, 1);
    g.fillRect(4, 12, 20, 8);
    g.fillStyle(0x9aa3ab, 1);
    g.fillRect(22, 9, 8, 14);
    g.fillStyle(0xfff3a0, 1);
    g.fillRect(29, 10, 2, 12);
    g.fillStyle(0xd8343a, 1);
    g.fillRect(10, 11, 4, 2);
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeRect(4, 12, 20, 8);
    g.strokeRect(22, 9, 8, 14);
    g.generateTexture('aq_torch', 40, 32);
    g.destroy();
}

// ---------------------------
// Tank geometry helpers
// ---------------------------
function tankPoint(T, u, v, h) {
    const gx = T.cx - T.a + u * 2 * T.a, gy = T.cy - T.b + v * 2 * T.b;
    const p = bunnyScreen(gx, gy);
    return { x: p.x, y: p.y - (T.z0 + T.gravel + h * (T.water - T.gravel - 3)) };
}

function tankCorner(T, sx, sy, z) {
    const p = bunnyScreen(T.cx + sx * T.a, T.cy + sy * T.b);
    return { x: p.x, y: p.y - z };
}

function fillPoly(g, pts, colour, alpha) {
    g.fillStyle(colour, alpha);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    pts.slice(1).forEach(p => g.lineTo(p.x, p.y));
    g.closePath();
    g.fillPath();
}

// Screen bounding box of a tank's water (for drops and taps)
function tankBounds(T) {
    const pts = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const z of [T.z0, T.z0 + T.water]) pts.push(tankCorner(T, sx, sy, z));
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    return { x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) };
}

function inTank(T, wx, wy, pad = 0) {
    const b = tankBounds(T);
    return wx >= b.x1 - pad && wx <= b.x2 + pad && wy >= b.y1 - pad - 14 && wy <= b.y2 + pad;
}

// Screen point → rough tank u (along its length) and h (height)
function tankUH(T, wx, wy) {
    const b = tankBounds(T);
    return {
        u: Phaser.Math.Clamp((wx - b.x1) / (b.x2 - b.x1), 0.05, 0.95),
        h: Phaser.Math.Clamp(1 - (wy - b.y1) / (b.y2 - b.y1), 0, 1)
    };
}

// Static parts: stand, back glass + water, gravel, (later) front glass and lid
function drawTankShell(scene, T, style) {
    const D = 50 + T.cx + T.cy + T.b;
    const stand = scene.add.graphics();
    drawIsoBox(stand, T.cx, T.cy, T.a + 0.06, T.b + 0.06, T.z0, style.stand);
    if (style.cabinet) {
        // Cabinet doors on the front of the stand
        const P = (x, y, z) => { const p = bunnyScreen(x, y); return { x: p.x, y: p.y - z }; };
        stand.lineStyle(1, 0x2e2b27, 0.8);
        const fy = T.cy + T.b + 0.06;
        for (const f of [-0.5, 0, 0.5]) {
            const a = P(T.cx + f * T.a * 2 * 0.5, fy, 4), b2 = P(T.cx + f * T.a * 2 * 0.5, fy, T.z0 - 4);
            stand.lineBetween(a.x, a.y, b2.x, b2.y);
        }
    }
    stand.setDepth(D - 0.3);

    const back = scene.add.graphics();
    const zT = T.z0 + T.water;
    // Back and far-left panes, seen through the water
    fillPoly(back, [tankCorner(T, -1, -1, T.z0), tankCorner(T, 1, -1, T.z0), tankCorner(T, 1, -1, zT), tankCorner(T, -1, -1, zT)], style.deep, 0.92);
    fillPoly(back, [tankCorner(T, -1, -1, T.z0), tankCorner(T, -1, 1, T.z0), tankCorner(T, -1, 1, zT), tankCorner(T, -1, -1, zT)], style.deep, 0.8);
    if (style.rocks) {
        // Rocky background picture
        for (let i = 0; i < 7; i++) {
            const u = 0.08 + i * 0.14, p = tankPoint(T, u, 0.02, 0);
            back.fillStyle(i % 2 ? 0x31586a : 0x3a6274, 1);
            back.fillEllipse(p.x, p.y - 8, 34, 26 + (i % 3) * 10);
        }
    }
    // Light rays from the lamp
    if (style.rays) {
        for (let i = 0; i < 5; i++) {
            const u = 0.12 + i * 0.19;
            const top = tankPoint(T, u, 0.1, 1), bot = tankPoint(T, u + 0.05, 0.1, 0);
            fillPoly(back, [{ x: top.x - 4, y: top.y }, { x: top.x + 6, y: top.y }, { x: bot.x + 14, y: bot.y }, { x: bot.x - 2, y: bot.y }], 0xbfefff, 0.08);
        }
    }
    // Gravel / sand floor
    const zg = T.z0 + T.gravel;
    fillPoly(back, [tankCorner(T, -1, -1, zg), tankCorner(T, 1, -1, zg), tankCorner(T, 1, 1, zg), tankCorner(T, -1, 1, zg)], style.gravel, 1);
    for (let i = 0; i < 140; i++) {
        const fu = (i * 0.7548776662) % 1, fv = (i * 0.5698402910) % 1;
        const p = tankPoint(T, fu, fv, 0);
        back.fillStyle(style.pebbles[i % style.pebbles.length], 1);
        back.fillEllipse(p.x, p.y + 1, 2.5, 1.6);
    }
    back.setDepth(D);

    const contents = scene.add.graphics();
    contents.setDepth(D + 0.1);

    const front = scene.add.graphics();
    const glass = [
        [tankCorner(T, -1, 1, T.z0), tankCorner(T, 1, 1, T.z0), tankCorner(T, 1, 1, zT), tankCorner(T, -1, 1, zT)],
        [tankCorner(T, 1, -1, T.z0), tankCorner(T, 1, 1, T.z0), tankCorner(T, 1, 1, zT), tankCorner(T, 1, -1, zT)]
    ];
    glass.forEach(face => fillPoly(front, face, style.water, style.waterAlpha));
    // Gravel seen through the front glass
    glass.forEach(face => fillPoly(front, [face[0], face[1], { x: face[1].x, y: face[1].y - T.gravel }, { x: face[0].x, y: face[0].y - T.gravel }], style.gravelSide, 0.95));
    // Water surface line and glass edges
    front.lineStyle(1.5, 0xdff6ff, 0.8);
    const wl = T.water - 4;
    front.lineBetween(tankCorner(T, -1, 1, T.z0 + wl).x, tankCorner(T, -1, 1, T.z0 + wl).y, tankCorner(T, 1, 1, T.z0 + wl).x, tankCorner(T, 1, 1, T.z0 + wl).y);
    front.lineBetween(tankCorner(T, 1, 1, T.z0 + wl).x, tankCorner(T, 1, 1, T.z0 + wl).y, tankCorner(T, 1, -1, T.z0 + wl).x, tankCorner(T, 1, -1, T.z0 + wl).y);
    front.lineStyle(1.5, 0xffffff, 0.35);   // reflections on the glass
    for (const f of [0.2, 0.26, 0.7]) {
        const a = tankCorner(T, -1 + f * 2, 1, T.z0 + T.water * 0.85), b2 = tankCorner(T, -1 + f * 2 + 0.08, 1, T.z0 + T.water * 0.45);
        front.lineBetween(a.x, a.y, b2.x, b2.y);
    }
    front.lineStyle(2, style.frame, 1);
    const edges = [
        [tankCorner(T, -1, 1, T.z0), tankCorner(T, -1, 1, zT)], [tankCorner(T, 1, 1, T.z0), tankCorner(T, 1, 1, zT)],
        [tankCorner(T, 1, -1, T.z0), tankCorner(T, 1, -1, zT)],
        [tankCorner(T, -1, 1, zT), tankCorner(T, 1, 1, zT)], [tankCorner(T, 1, 1, zT), tankCorner(T, 1, -1, zT)],
        [tankCorner(T, 1, -1, zT), tankCorner(T, -1, -1, zT)], [tankCorner(T, -1, -1, zT), tankCorner(T, -1, 1, zT)],
        [tankCorner(T, -1, 1, T.z0), tankCorner(T, 1, 1, T.z0)], [tankCorner(T, 1, 1, T.z0), tankCorner(T, 1, -1, T.z0)]
    ];
    edges.forEach(([a, b2]) => front.lineBetween(a.x, a.y, b2.x, b2.y));
    front.setDepth(D + 0.2);

    // Lid / light hood on top
    const lid = scene.add.graphics();
    if (style.meshLid) {
        // See-through mesh screen top (terrariums)
        const zL = zT + 2;
        const top = [tankCorner(T, -1, -1, zL), tankCorner(T, 1, -1, zL), tankCorner(T, 1, 1, zL), tankCorner(T, -1, 1, zL)];
        fillPoly(lid, top, 0x4a4f54, 0.18);
        lid.lineStyle(0.6, 0x3a3f44, 0.45);
        for (let i = 1; i < 12; i++) {
            const f = i / 12 * 2 - 1;
            const a = tankCorner(T, f, -1, zL), b = tankCorner(T, f, 1, zL);
            lid.lineBetween(a.x, a.y, b.x, b.y);
            const c = tankCorner(T, -1, f, zL), d = tankCorner(T, 1, f, zL);
            lid.lineBetween(c.x, c.y, d.x, d.y);
        }
        lid.lineStyle(2, 0x3a3f44, 1);
        lid.beginPath();
        lid.moveTo(top[0].x, top[0].y);
        top.slice(1).forEach(p => lid.lineTo(p.x, p.y));
        lid.closePath();
        lid.strokePath();
    } else if (!style.noLid) {
        drawIsoBox(lid, T.cx, T.cy, T.a + 0.04, T.b + 0.04, style.lidH, style.lid, zT);
    }
    if (style.lamp) {
        const a = tankCorner(T, -0.8, 1.04, zT + 3), b2 = tankCorner(T, 0.8, 1.04, zT + 3);
        lid.lineStyle(2, 0xfff6c0, 1);
        lid.lineBetween(a.x, a.y, b2.x, b2.y);
    }
    lid.setDepth(D + 0.25);

    // Night shade (lights off)
    const shade = scene.add.graphics();
    fillPoly(shade, [tankCorner(T, -1, 1, T.z0), tankCorner(T, 1, 1, T.z0), tankCorner(T, 1, -1, T.z0), tankCorner(T, 1, -1, zT), tankCorner(T, -1, -1, zT), tankCorner(T, -1, 1, zT)], 0x06121f, 1);
    shade.setDepth(D + 0.15);
    shade.setAlpha(0);
    return { contents, shade, lid };
}

// ---------------------------
// Fish
// ---------------------------
const FISH_KINDS = {
    tetra:  { len: 9, ht: 3.6, speed: 0.0042, zone: [0.3, 0.7] },
    danio:  { len: 9, ht: 3.0, speed: 0.0065, zone: [0.65, 0.95] },
    guppy:  { len: 7, ht: 3.0, speed: 0.0038, zone: [0.3, 0.9] },
    platy:  { len: 8, ht: 4.6, speed: 0.0032, zone: [0.15, 0.7] },
    cory:   { len: 8, ht: 4.0, speed: 0.0022, zone: [0, 0.02] }
};
const GUPPY_TAILS = [0xf08a24, 0x2f8fd8, 0xe8414f, 0xf2d64a];

function makeFish(kind, i) {
    const k = FISH_KINDS[kind];
    return {
        kind, i,
        u: 0.1 + Math.random() * 0.8, v: 0.15 + Math.random() * 0.7,
        h: k.zone[0] + Math.random() * (k.zone[1] - k.zone[0]),
        vu: 0, vv: 0, vh: 0,
        target: null, wait: Math.floor(Math.random() * 60),
        tail: Math.random() * 6, face: Math.random() < 0.5 ? 1 : -1,
        hunger: 40 + Math.random() * 40, scare: 0,
        tailColour: GUPPY_TAILS[i % GUPPY_TAILS.length], size: 0.9 + Math.random() * 0.25,
        air: 0 // cory going up for air
    };
}

function drawFish(g, f, p, night) {
    const k = FISH_KINDS[f.kind];
    const s = f.size * 1.25, L = k.len * s, H = k.ht * s, d = f.face;
    const wag = Math.sin(f.tail) * 1.6;
    const tx = p.x - d * L * 0.5; // tail base
    const pale = night ? 0.6 : 1;
    if (f.kind === 'tetra') {
        g.fillStyle(0xbfd0d8, 0.9 * pale);
        g.fillTriangle(tx, p.y, tx - d * 3.5 * s, p.y - 2 * s + wag, tx - d * 3.5 * s, p.y + 2 * s + wag);
        g.fillStyle(0xcfd8dc, pale);
        g.fillEllipse(p.x, p.y, L, H);
        g.fillStyle(0xe2343a, pale);                                  // red rear belly
        g.fillEllipse(p.x - d * L * 0.18, p.y + H * 0.18, L * 0.55, H * 0.45);
        g.fillStyle(night ? 0x5a7a9a : 0x2fc8ff, 1);                  // glowing blue stripe
        g.fillRect(Math.min(p.x - d * L * 0.38, p.x + d * L * 0.32), p.y - H * 0.25, L * 0.7, Math.max(1, H * 0.28));
    } else if (f.kind === 'danio') {
        g.fillStyle(0xd8cfa0, 0.9 * pale);
        g.fillTriangle(tx, p.y, tx - d * 3.5 * s, p.y - 2.2 * s + wag, tx - d * 3.5 * s, p.y + 2.2 * s + wag);
        g.fillStyle(0xe8dca8, pale);
        g.fillEllipse(p.x, p.y, L, H);
        g.fillStyle(0x3a5fb0, pale);                                  // zebra stripes
        for (const o of [-0.25, 0.05, 0.32]) g.fillRect(Math.min(p.x - d * L * 0.42, p.x + d * L * 0.36), p.y + H * o - 0.4, L * 0.78, 0.9);
    } else if (f.kind === 'guppy') {
        g.fillStyle(f.tailColour, 0.95 * pale);                       // big flowing tail fan
        g.fillTriangle(tx + d, p.y, tx - d * 7 * s, p.y - 4 * s + wag, tx - d * 7 * s, p.y + 4 * s + wag);
        g.fillStyle(0x9aa5a0, pale);
        g.fillEllipse(p.x, p.y, L, H);
        g.fillStyle(f.tailColour, pale);
        g.fillCircle(p.x - d * L * 0.1, p.y, H * 0.28);
    } else if (f.kind === 'platy') {
        g.fillStyle(0xe0501a, pale);
        g.fillTriangle(tx, p.y, tx - d * 4 * s, p.y - 2.6 * s + wag, tx - d * 4 * s, p.y + 2.6 * s + wag);
        g.fillStyle(0xf06a2a, pale);
        g.fillEllipse(p.x, p.y, L, H);
        g.fillTriangle(p.x - d * 1, p.y - H * 0.45, p.x - d * L * 0.3, p.y - H * 0.85, p.x - d * L * 0.35, p.y - H * 0.4);
    } else {
        // Corydoras: flat belly, speckled, little whiskers
        g.fillStyle(0xa8987a, pale);
        g.fillTriangle(tx, p.y - 0.5, tx - d * 3.5 * s, p.y - 2.5 * s + wag, tx - d * 3.5 * s, p.y + 1.5 * s + wag);
        g.fillEllipse(p.x, p.y - 0.5, L, H);
        g.fillTriangle(p.x, p.y - H * 0.45, p.x - d * L * 0.2, p.y - H * 1.05, p.x - d * L * 0.3, p.y - H * 0.4);
        g.fillStyle(0x5a4a3a, pale);
        for (const o of [-0.25, 0, 0.22]) g.fillCircle(p.x + d * L * o, p.y - H * 0.1, 0.8);
        g.lineStyle(0.8, 0xd8c8a8, pale);
        g.lineBetween(p.x + d * L * 0.48, p.y + 0.5, p.x + d * (L * 0.48 + 2), p.y + 1.6);
    }
    g.fillStyle(0x111111, 1);                                          // eye
    g.fillCircle(p.x + d * L * 0.3, p.y - H * 0.12, Math.max(0.8, 0.9 * s));
}

function updateFish(A, f, night) {
    const T = A.big;
    const k = FISH_KINDS[f.kind];
    let speed = k.speed * (night ? 0.35 : 1);
    f.hunger = Math.min(100, f.hunger + 0.01);
    let tu, tv, th;
    // Food: hungry fish rush to the nearest flake (corys only to sunk ones)
    let food = null;
    if (f.hunger > 25 && !night) {
        let best = 1e9;
        for (const fl of A.flakes) {
            if (f.kind === 'cory' ? fl.h > 0.08 : fl.h < 0.02 && fl.landed) continue;
            const dd = Math.hypot(fl.u - f.u, fl.v - f.v, fl.h - f.h);
            if (dd < best) { best = dd; food = fl; }
        }
    }
    if (f.scare > 0) {
        f.scare--;
        speed *= 4;
        tu = f.target.u; tv = f.target.v; th = f.target.h;
    } else if (food) {
        speed *= 2.2;
        tu = food.u; tv = food.v; th = food.h;
        if (Math.hypot(food.u - f.u, food.v - f.v, food.h - f.h) < 0.04) {
            A.flakes = A.flakes.filter(x => x !== food);
            f.hunger = Math.max(0, f.hunger - 15);
        }
    } else if (f.kind === 'cory' && f.air > 0) {
        // Corys dash up to the surface for a gulp of air, then sink back down
        f.air--;
        speed *= 3;
        tu = f.u; tv = f.v; th = f.air > 40 ? 1 : 0;
    } else {
        if (f.kind === 'cory' && !night && Math.random() < 0.0006) f.air = 90;
        if (!f.target || f.wait-- <= 0 || Math.hypot(f.target.u - f.u, f.target.v - f.v, f.target.h - f.h) < 0.03) {
            const z = night ? [0.02, 0.3] : k.zone;
            f.target = { u: 0.06 + Math.random() * 0.88, v: 0.1 + Math.random() * 0.8, h: z[0] + Math.random() * (z[1] - z[0]) };
            f.wait = 120 + Math.floor(Math.random() * 300);
        }
        tu = f.target.u; tv = f.target.v; th = f.target.h;
        if (f.kind === 'tetra') {
            // Schooling: drift towards the middle of the school and swim the same way
            const school = A.fish.filter(o => o.kind === 'tetra');
            const n = school.length;
            const mu = school.reduce((a, o) => a + o.u, 0) / n, mv = school.reduce((a, o) => a + o.v, 0) / n,
                mh = school.reduce((a, o) => a + o.h, 0) / n, ma = school.reduce((a, o) => a + o.vu, 0) / n;
            tu = mu + (f.i % 4 - 1.5) * 0.05 + ma * 30;
            tv = mv + ((f.i * 3) % 5 - 2) * 0.06;
            th = mh + ((f.i * 7) % 5 - 2) * 0.04;
            if (f.i === 0) { tu = f.target.u; tv = f.target.v; th = f.target.h; } // the leader
        }
    }
    // Steer
    const du = tu - f.u, dv = tv - f.v, dh = th - f.h;
    const dist = Math.hypot(du, dv, dh) || 1;
    const acc = speed * 0.08;
    f.vu += du / dist * acc; f.vv += dv / dist * acc; f.vh += dh / dist * acc;
    const sp = Math.hypot(f.vu, f.vv, f.vh);
    if (sp > speed) { f.vu *= speed / sp; f.vv *= speed / sp; f.vh *= speed / sp; }
    if (dist < 0.02) { f.vu *= 0.9; f.vv *= 0.9; f.vh *= 0.9; }
    f.u = Phaser.Math.Clamp(f.u + f.vu, 0.04, 0.96);
    f.v = Phaser.Math.Clamp(f.v + f.vv, 0.06, 0.94);
    f.h = Phaser.Math.Clamp(f.h + f.vh, 0, 1);
    const screenDx = f.vu * 2 * T.a - f.vv * 2 * T.b;
    if (Math.abs(screenDx) > 0.0006) f.face = screenDx > 0 ? 1 : -1;
    f.tail += 0.15 + Math.hypot(f.vu, f.vv, f.vh) * 60;
}

// ---------------------------
// Sea monkeys (brine shrimp)
// ---------------------------
function makeSeaMonkey(baby) {
    return {
        u: Math.random(), v: 0.1 + Math.random() * 0.8, h: 0.1 + Math.random() * 0.8,
        vu: 0, vv: 0, vh: 0, heading: Math.random() * Math.PI * 2, climb: (Math.random() - 0.5),
        size: baby ? 0.25 + Math.random() * 0.15 : 0.8 + Math.random() * 0.3,
        stroke: Math.floor(Math.random() * 20), legs: 0, hunger: Math.random() * 50
    };
}

function updateSeaMonkey(A, m) {
    const T = A.sea;
    if (m.size < 1.05) m.size += 0.00004; // babies slowly grow up
    m.hunger = Math.min(100, m.hunger + 0.01);
    // Where to go: towards the torch light, then food, else wander
    let goal = null;
    if (A.torch && inTank(T, A.torch.x, A.torch.y, 110)) {
        const t = tankUH(T, A.torch.x, A.torch.y);
        goal = { u: t.u, h: t.h, pull: 0.7 };
    } else if (A.seaFood.length && m.hunger > 20) {
        let best = null, bd = 1e9;
        for (const p of A.seaFood) { const d = Math.hypot(p.u - m.u, p.h - m.h); if (d < bd) { bd = d; best = p; } }
        goal = { u: best.u, h: best.h, pull: 0.5 };
        if (bd < 0.05) { A.seaFood = A.seaFood.filter(x => x !== best); m.hunger = Math.max(0, m.hunger - 20); }
    }
    if (goal) {
        const want = Math.atan2(goal.u - m.u, goal.h - m.h);
        m.heading += Phaser.Math.Angle.Wrap(want - m.heading) * 0.08 * goal.pull;
    } else {
        m.heading += (Math.random() - 0.5) * 0.25;
    }
    // Jerky swimming: a stroke of the legs, then gliding
    if (--m.stroke <= 0) {
        m.stroke = 12 + Math.floor(Math.random() * 12);
        const power = 0.004 * (0.6 + m.size * 0.5) * (goal ? 1.3 : 1);
        m.vu += Math.sin(m.heading) * power;
        m.vh += Math.cos(m.heading) * power;
        m.vv += (Math.random() - 0.5) * power * 0.6;
        m.legs = 8;
    }
    if (m.legs > 0) m.legs--;
    m.vu *= 0.93; m.vv *= 0.93; m.vh *= 0.93;
    m.vh -= 0.00003; // slowly sinks between strokes
    m.u += m.vu; m.v += m.vv; m.h += m.vh;
    if (m.u < 0.05 || m.u > 0.95) { m.u = Phaser.Math.Clamp(m.u, 0.05, 0.95); m.heading = -m.heading; m.vu = -m.vu; }
    if (m.h < 0.03 || m.h > 0.97) { m.h = Phaser.Math.Clamp(m.h, 0.03, 0.97); m.heading = Math.PI - m.heading; m.vh = -m.vh; }
    m.v = Phaser.Math.Clamp(m.v, 0.08, 0.92);
}

function drawSeaMonkey(g, m, p, time) {
    // Direction on screen from its velocity (falls back to heading)
    let dx = m.vu * 2 * (aquarium.sea.a + aquarium.sea.b), dy = -m.vh;
    if (Math.hypot(dx, dy) < 1e-5) { dx = Math.sin(m.heading); dy = -Math.cos(m.heading); }
    const ang = Math.atan2(dy, dx);
    const c = Math.cos(ang), s = Math.sin(ang);
    const L = 9 * m.size;
    // Legs go on the side facing up: sea monkeys swim upside down
    let nx = -s, ny = c;
    if (ny > 0) { nx = -nx; ny = -ny; }
    if (m.size < 0.5) {
        // Baby (nauplius): a little orange speck with three pairs of tiny legs
        g.fillStyle(0xf29a5a, 0.9);
        g.fillEllipse(p.x, p.y, 3.2 * m.size * 2, 2.2 * m.size * 2);
        g.lineStyle(0.6, 0xf2b08a, 0.8);
        const flick = m.legs > 0 ? 1.6 : 0.8;
        g.lineBetween(p.x, p.y, p.x + nx * flick * 2, p.y + ny * flick * 2);
        g.fillStyle(0x111111, 1);
        g.fillCircle(p.x + c * 0.8, p.y + s * 0.8, 0.5);
        return;
    }
    // Feathery legs along the front half of the body
    g.lineStyle(0.7, 0xf8c8b0, 0.85);
    for (let i = 0; i < 6; i++) {
        const t = 0.35 - i * 0.12;
        const bx = p.x + c * L * t, by = p.y + s * L * t;
        const len = (m.legs > 0 ? 2.6 : 1.6) * m.size * (1 + Math.sin(time * 0.6 + i) * 0.3);
        g.lineBetween(bx, by, bx + nx * len - c * 0.8, by + ny * len - s * 0.8);
    }
    // Segmented see-through body, head to tail
    for (let i = 0; i < 5; i++) {
        const t = 0.4 - i * 0.2;
        g.fillStyle(i === 0 ? 0xf0907a : 0xf4a98a, 0.75);
        g.fillCircle(p.x + c * L * t, p.y + s * L * t, (1.6 - i * 0.2) * m.size);
    }
    // Forked tail
    g.lineStyle(0.8, 0xf4a98a, 0.8);
    const tx = p.x - c * L * 0.5, ty = p.y - s * L * 0.5;
    g.lineBetween(tx, ty, tx - c * 2 + nx, ty - s * 2 + ny);
    g.lineBetween(tx, ty, tx - c * 2 - nx, ty - s * 2 - ny);
    // Two dark eyes on stalks
    g.fillStyle(0x111111, 1);
    const hx = p.x + c * L * 0.55, hy = p.y + s * L * 0.55;
    g.fillCircle(hx + nx * 1.2, hy + ny * 1.2, 0.9);
    g.fillCircle(hx - nx * 1.2, hy - ny * 1.2, 0.9);
}

// ---------------------------
// The room
// ---------------------------
function createAquariumRoom(scene) {
    makeAquariumTextures(scene);
    createKeypadDoor(scene);
    const room = ROOMS.aquarium;
    const x0 = room.x0, y0 = room.y0;

    const big = { cx: x0 + 6, cy: y0 + 1.3, a: 3.3, b: 0.75, z0: 40, water: 100, gravel: 8 };
    const sea = { cx: x0 + 9.6, cy: y0 + 5.2, a: 0.55, b: 0.38, z0: 38, water: 50, gravel: 3 };
    const bigG = drawTankShell(scene, big, {
        stand: { left: 0x3a2a20, right: 0x2e2018, top: 0x4a3628 }, cabinet: true,
        deep: 0x1d6f96, water: 0x58b8e0, waterAlpha: 0.16, gravel: 0xcdb88e, gravelSide: 0xb89f70,
        pebbles: [0xb8a078, 0xe0d0aa, 0x8a7a62, 0xd8c8a0], frame: 0x1e1a17,
        lid: { left: 0x22262a, right: 0x1a1d20, top: 0x2c3136 }, lidH: 8, lamp: true, rocks: true, rays: true
    });
    const seaG = drawTankShell(scene, sea, {
        stand: { left: 0xb98a55, right: 0xa07444, top: 0xc99a65 },
        deep: 0xbfe0ea, water: 0xd8f0f6, waterAlpha: 0.14, gravel: 0xe8d6a4, gravelSide: 0xd9c48a,
        pebbles: [0xf2e6c4, 0xd9c48a], frame: 0x3a7ab8,
        lid: { left: 0x3a8ad8, right: 0x2a70b8, top: 0x4a9ae8 }, lidH: 6
    });
    // Sea monkey tank: the classic blue base and two round magnifier windows
    const lens = scene.add.graphics();
    for (const f of [-0.45, 0.45]) {
        const p = tankCorner(sea, f, 1, sea.z0 + sea.water * 0.55);
        lens.lineStyle(2, 0x3a7ab8, 1);
        lens.strokeEllipse(p.x, p.y, 16, 18);
        lens.fillStyle(0xffffff, 0.18);
        lens.fillEllipse(p.x - 3, p.y - 4, 6, 4);
    }
    lens.setDepth(50 + sea.cx + sea.cy + sea.b + 0.22);
    const tag = scene.add.text(tankCorner(sea, 0, 1, 18).x, tankCorner(sea, 0, 1, 18).y, 'SEA MONKEYS', {
        fontSize: '7px', color: '#ffffff', backgroundColor: '#2a70b8', padding: { x: 2, y: 1 }
    });
    tag.setOrigin(0.5);
    tag.setDepth(50 + sea.cx + sea.cy + sea.b + 0.23);

    // "Please don't tap the glass" sign on the left wall, a bench, a plant
    const signP = bunnyScreen(x0 - 0.5, y0 + 6.3);
    const sign = scene.add.text(signP.x, signP.y - 62, "Please don't\ntap the glass\n🐟", {
        fontSize: '9px', color: '#2e2b27', backgroundColor: '#f4f1ea', padding: { x: 4, y: 3 }, align: 'center'
    });
    sign.setOrigin(0.5);
    sign.setDepth(12);
    const bench = scene.add.graphics();
    drawIsoBox(bench, x0 + 5.5, y0 + 5.2, 1.6, 0.35, 14, { left: 0x8a5a32, right: 0x6b4224, top: 0xa06a3a });
    bench.setDepth(50 + x0 + 5.5 + y0 + 5.6);
    const pot = scene.add.graphics();
    const pp = bunnyScreen(x0 + 1.2, y0 + 1.6);
    pot.fillStyle(0xc0603a, 1);
    pot.fillRect(pp.x - 9, pp.y - 18, 18, 18);
    pot.lineStyle(1.5, 0x2e2b27, 1);
    pot.strokeRect(pp.x - 9, pp.y - 18, 18, 18);
    for (let i = 0; i < 7; i++) {
        pot.fillStyle(i % 2 ? 0x3f8a3a : 0x4f9a4a, 1);
        pot.fillEllipse(pp.x + Math.cos(i * 0.9) * 10, pp.y - 30 - Math.sin(i * 1.7) * 8, 12, 22);
    }
    pot.setDepth(50 + x0 + 1.2 + y0 + 1.6);

    const fish = [];
    let n = 0;
    for (const [kind, count] of [['tetra', 8], ['danio', 4], ['guppy', 4], ['platy', 2], ['cory', 3]]) {
        for (let i = 0; i < count; i++) fish.push(makeFish(kind, i));
        n += count;
    }
    const plants = [];
    for (let i = 0; i < 9; i++) {
        plants.push({ u: 0.05 + i * 0.11 + Math.random() * 0.04, v: i % 3 === 1 ? 0.75 : 0.15 + Math.random() * 0.2,
            h: 0.45 + Math.random() * 0.45, phase: Math.random() * 6, colour: [0x3f9a4a, 0x2f8a3a, 0x6ab84a][i % 3] });
    }
    const seaMonkeys = [];
    for (let i = 0; i < 9; i++) seaMonkeys.push(makeSeaMonkey(false));
    for (let i = 0; i < 6; i++) seaMonkeys.push(makeSeaMonkey(true));

    aquarium = {
        scene, big, sea, bigG, seaG, fish, plants, seaMonkeys,
        flakes: [], seaFood: [], bubbles: [], torch: null, torchGlow: scene.add.graphics().setDepth(1990),
        time: 0, lastTap: 0, toldTap: false
    };
}

function isNightInTank() {
    const h = (typeof minuteOfDay === 'function' ? minuteOfDay() : 600) / 60;
    return h >= 21.5 || h < 7;
}

function updateAquarium() {
    const A = aquarium;
    if (!A) return;
    A.time++;
    const night = isNightInTank();
    A.fish.forEach(f => updateFish(A, f, night));
    A.seaMonkeys.forEach(m => updateSeaMonkey(A, m));
    // Flakes float a while, then sink slowly with a wobble; corys find them on the bottom
    A.flakes.forEach(fl => {
        if (fl.float > 0) { fl.float--; fl.u += Math.sin(A.time * 0.02 + fl.ph) * 0.0006; }
        else if (fl.h > 0) { fl.h = Math.max(0, fl.h - 0.0018); fl.u += Math.sin(A.time * 0.05 + fl.ph) * 0.0008; }
        else { fl.landed = true; fl.life--; }
    });
    A.flakes = A.flakes.filter(fl => fl.life > 0);
    A.seaFood.forEach(p => { p.h = Math.max(0, p.h - 0.0008); p.u += (Math.random() - 0.5) * 0.002; p.life--; });
    A.seaFood = A.seaFood.filter(p => p.life > 0);
    // Airstone bubbles
    if (A.time % 4 === 0) A.bubbles.push({ u: 0.9 + (Math.random() - 0.5) * 0.02, v: 0.3, h: 0, r: 1 + Math.random() * 1.5 });
    A.bubbles.forEach(b => { b.h += 0.012 + b.r * 0.002; b.u += Math.sin(b.h * 20) * 0.001; });
    A.bubbles = A.bubbles.filter(b => b.h < 1);

    if (currentRoomKey !== 'aquarium') return; // only draw while someone is looking
    drawBigTank(A, night);
    drawSeaTank(A);
    A.bigG.shade.setAlpha(night ? 0.45 : 0);
    A.torchGlow.clear();
    if (A.torch) {
        A.torchGlow.fillStyle(0xfff3a0, 0.12);
        A.torchGlow.fillCircle(A.torch.x, A.torch.y, 34);
        A.torchGlow.fillStyle(0xfff8c8, 0.22);
        A.torchGlow.fillCircle(A.torch.x, A.torch.y, 16);
    }
}

function drawBigTank(A, night) {
    const T = A.big, g = A.bigG.contents;
    g.clear();
    const items = [];
    A.plants.forEach(pl => items.push({ v: pl.v, draw: () => {
        const base = tankPoint(T, pl.u, pl.v, 0);
        const sway = Math.sin(A.time * 0.02 + pl.phase) * 4;
        const top = tankPoint(T, pl.u, pl.v, pl.h);
        g.lineStyle(1.5, pl.colour, 1);
        for (let j = 0; j < 3; j++) {
            const ox = (j - 1) * 3;
            g.beginPath();
            g.moveTo(base.x + ox, base.y);
            g.lineTo(base.x + ox + sway * 0.4, (base.y + top.y) / 2);
            g.lineTo(top.x + ox + sway, top.y + j * 6);
            g.strokePath();
            for (let t = 0.25; t < 1; t += 0.2) {
                const lx = base.x + ox + sway * t, ly = base.y + (top.y + j * 6 - base.y) * t;
                g.fillStyle(pl.colour, 1);
                g.fillEllipse(lx + (j % 2 ? 3 : -3), ly, 6, 2.5);
            }
        }
    } }));
    // Ornament: a little sunken log with a cave
    items.push({ v: 0.45, draw: () => {
        const p = tankPoint(T, 0.6, 0.45, 0);
        g.fillStyle(0x6b4a2a, 1);
        g.fillEllipse(p.x, p.y - 5, 34, 12);
        g.fillStyle(0x2a1a10, 1);
        g.fillEllipse(p.x + 10, p.y - 4, 8, 7);
        g.lineStyle(1, 0x3a2a1a, 1);
        g.strokeEllipse(p.x, p.y - 5, 34, 12);
    } });
    A.fish.forEach(f => items.push({ v: f.v, draw: () => drawFish(g, f, tankPoint(T, f.u, f.v, f.h), night) }));
    A.bubbles.forEach(b => items.push({ v: b.v, draw: () => {
        const p = tankPoint(T, b.u, b.v, b.h);
        g.lineStyle(0.8, 0xe8f8ff, 0.8);
        g.strokeCircle(p.x, p.y, b.r);
    } }));
    A.flakes.forEach(fl => items.push({ v: fl.v, draw: () => {
        const p = tankPoint(T, fl.u, fl.v, fl.h);
        g.fillStyle(fl.colour, 1);
        g.fillRect(p.x - 1.2, p.y - 0.8, 2.4, 1.6);
    } }));
    items.sort((a, b) => a.v - b.v).forEach(it => it.draw());
}

function drawSeaTank(A) {
    const T = A.sea, g = A.seaG.contents;
    g.clear();
    A.seaFood.forEach(p => {
        const s = tankPoint(T, p.u, p.v, p.h);
        g.fillStyle(0x9ac84a, Math.min(0.8, p.life / 200));
        g.fillCircle(s.x, s.y, 0.8);
    });
    A.seaMonkeys.slice().sort((a, b) => a.v - b.v).forEach(m => drawSeaMonkey(g, m, tankPoint(T, m.u, m.v, m.h), A.time));
}

// ---------------------------
// Menu actions (called from ui.js)
// ---------------------------
function feedAquarium(scene, kind, wx, wy) {
    const A = aquarium;
    if (!A || currentRoomKey !== 'aquarium') return false;
    // The sea monkey tank stands in front of the big tank and their drop
    // areas overlap: the small tank (in front) wins, then the big one.
    const tank = inTank(A.sea, wx, wy, 6) ? 'sea' : inTank(A.big, wx, wy, 10) ? 'big' : null;
    if (kind === 'flakes' && tank === 'big') {
        const { u } = tankUH(A.big, wx, wy);
        for (let i = 0; i < 12; i++) {
            A.flakes.push({ u: Phaser.Math.Clamp(u + (Math.random() - 0.5) * 0.16, 0.04, 0.96), v: 0.2 + Math.random() * 0.6, h: 1,
                float: 90 + Math.floor(Math.random() * 200), ph: Math.random() * 6, life: 1500, landed: false,
                colour: [0xe8a040, 0xd8604a, 0xc8b040][i % 3] });
        }
        // Fish know feeding time: they come up to the surface
        A.fish.forEach(f => { f.hunger = Math.max(f.hunger, 40); });
        return true;
    }
    if (kind === 'smfood' && tank === 'sea') {
        const { u } = tankUH(A.sea, wx, wy);
        for (let i = 0; i < 40; i++) {
            A.seaFood.push({ u: Phaser.Math.Clamp(u + (Math.random() - 0.5) * 0.3, 0.05, 0.95), v: Math.random(), h: 0.85 + Math.random() * 0.15,
                life: 900 + Math.floor(Math.random() * 600) });
        }
        A.seaMonkeys.forEach(m => { m.hunger = Math.max(m.hunger, 30); });
        return true;
    }
    showFloatingText(scene, wx, wy - 20, kind === 'flakes'
        ? (tank === 'sea' ? "Flakes are for the fish: the big tank" : 'Drop it in the big fish tank')
        : (tank === 'big' ? "That's for the sea monkeys: the small tank" : 'Drop it in the small sea monkey tank'));
    return false;
}

function setAquariumTorch(wx, wy) {
    if (!aquarium) return;
    aquarium.torch = wx === null ? null : { x: wx, y: wy };
}

// Hand over a tank: tapping the glass. Fish dart away from it.
function tapAquarium(scene, wx, wy) {
    const A = aquarium;
    if (!A || currentRoomKey !== 'aquarium') return false;
    const now = scene.time.now;
    if (inTank(A.big, wx, wy)) {
        if (now - A.lastTap > 700) {
            A.lastTap = now;
            const { u, h } = tankUH(A.big, wx, wy);
            A.fish.forEach(f => {
                f.scare = 40 + Math.floor(Math.random() * 30);
                f.target = {
                    u: Phaser.Math.Clamp(f.u + (f.u < u ? -0.5 : 0.5), 0.05, 0.95), v: 0.1,
                    h: Phaser.Math.Clamp(f.h + (f.h < h ? -0.3 : 0.3), 0, 1)
                };
            });
            showFloatingText(scene, wx, wy - 16, A.toldTap ? '*tap*' : "*tap tap* The fish don't like that!", '#cfefff');
            A.toldTap = true;
            CatSounds.beep(2400, 0.02, 0.3);
        }
        return true;
    }
    if (inTank(A.sea, wx, wy)) {
        A.seaMonkeys.forEach(m => { m.stroke = 0; m.heading += (Math.random() - 0.5) * 2; });
        return true;
    }
    return false;
}
