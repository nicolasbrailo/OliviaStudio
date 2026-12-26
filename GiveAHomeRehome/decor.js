// ===========================
// SEASONAL DECORATIONS: a closet in the keeper's house
// ===========================
// Click the wardrobe in the keeper's house: choose Christmas, Halloween,
// Valentine's Day or Easter (or pack it all away). Every room of the adoption
// centre and the house gets a decorated string along the top of its walls
// (garland + baubles + twinkling lights / spooky bunting + bats + cobwebs /
// hearts / pastel bunting + eggs), and the house and the cats' playroom get
// a centrepiece in a corner. The choice is saved in giveAHomeRehome.decor.

const DECOR_KEY = 'giveAHomeRehome.decor';
const DECOR_THEMES = {
    christmas: { label: '🎄 Christmas', line: 'Ho ho ho! Merry Christmas! 🎄', colour: 0x2e7a3a },
    halloween: { label: '🎃 Halloween', line: 'Boo! 👻 Happy Halloween!', colour: 0xe8761a },
    valentine: { label: "💝 Valentine's Day", line: 'Love is in the air! 💕', colour: 0xe8507a },
    easter: { label: '🐣 Easter', line: 'Hoppy Easter! 🐰🥚', colour: 0xf2d27a }
};
const DECOR_CLOSET = { x: HOME_X0 + 0.35, y: 3.75, a: 0.3, b: 0.6, h: 66 };
// Centrepieces: a free corner in the house and in the cats' playroom
const DECOR_CENTRES = [{ x: HOME_X0 + 9.3, y: 8.2 }, { x: 1.3, y: 10.6 }];

let decorTheme = null;
let decorObjs = [];
let decorPanel = null;
let decorCloset = null;
let decorTwinkle = 0;

function loadDecor() {
    try { const t = localStorage.getItem(DECOR_KEY); return DECOR_THEMES[t] ? t : null; } catch (e) { return null; }
}
function saveDecor(t) {
    try { localStorage.setItem(DECOR_KEY, t || ''); } catch (e) { /* ignore */ }
}

function createDecor(scene) {
    // The wardrobe against the house's left wall
    const g = scene.add.graphics().setDepth(50 + DECOR_CLOSET.x + DECOR_CLOSET.y);
    decorCloset = { g, open: false };
    drawDecorCloset(false);
    const c = bunnyScreen(DECOR_CLOSET.x + DECOR_CLOSET.a, DECOR_CLOSET.y);
    const zone = scene.add.zone(c.x - 6, c.y - 34, 40, 76).setInteractive({ useHandCursor: true }).setDepth(60);
    zone.on('pointerdown', () => openDecorPanel(scene));
    const tag = scene.add.text(c.x - 4, c.y - 84, '🎁 Decorations', {
        fontSize: '10px', color: '#ffffff', backgroundColor: '#6a3a2acc', padding: { x: 3, y: 2 }
    }).setOrigin(0.5).setDepth(60);
    tag.setInteractive({ useHandCursor: true }).on('pointerdown', () => openDecorPanel(scene));
    setDecor(scene, loadDecor(), false);
}

function drawDecorCloset(open) {
    const C = DECOR_CLOSET, g = decorCloset.g;
    g.clear();
    const wood = { left: 0xa8703e, right: 0x8f5c30, top: 0xc08550 };
    drawIsoBox(g, C.x, C.y, C.a, C.b, C.h, wood);
    const P = (y, z, x = C.x + C.a) => { const p = bunnyScreen(x, y); return { x: p.x, y: p.y - z }; };
    const quad = (pts, c) => {
        g.fillStyle(c, 1); g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fillPath();
        g.lineStyle(1.5, 0x2e2b27, 1); g.strokePath();
    };
    const y1 = C.y - C.b + 0.06, y2 = C.y + C.b - 0.06, ym = C.y;
    if (!open) {
        const a = P(ym, 6), b = P(ym, C.h - 4);
        g.lineStyle(1.5, 0x5e3c24, 1); g.lineBetween(a.x, a.y, b.x, b.y);
        for (const dy of [-0.08, 0.08]) { const k = P(ym + dy, 34); g.fillStyle(0xf2d27a, 1); g.fillCircle(k.x, k.y, 1.8); }
        // Little carved star on each door
        for (const yy of [ym - 0.3, ym + 0.3]) { const s = P(yy, 52); g.fillStyle(0xf2d27a, 1); g.fillCircle(s.x, s.y, 2); }
        return;
    }
    // Open: dark inside with boxes of decorations, doors swung out
    quad([P(y1, 4), P(y2, 4), P(y2, C.h - 4), P(y1, C.h - 4)], 0x3a2416);
    const boxes = [[0xd8443a, 8], [0xe8761a, 8], [0xe8507a, 30], [0xf2d27a, 30], [0x2e7a3a, 50]];
    boxes.forEach(([c, z], i) => {
        const p = P(y1 + 0.2 + (i % 2) * 0.55, z);
        g.fillStyle(c, 1); g.fillRect(p.x - 7, p.y - 14, 14, 12);
        g.lineStyle(1, 0x2e2b27, 1); g.strokeRect(p.x - 7, p.y - 14, 14, 12);
    });
    quad([P(y1, 2), P(y1, 2, C.x + C.a + 0.55), P(y1, C.h - 2, C.x + C.a + 0.55), P(y1, C.h - 2)], 0xa8703e);
    quad([P(y2, 2), P(y2, 2, C.x + C.a + 0.55), P(y2, C.h - 2, C.x + C.a + 0.55), P(y2, C.h - 2)], 0x9a6436);
}

// ---------------------------
// The closet panel
// ---------------------------
function openDecorPanel(scene) {
    if (decorPanel || roomTransitioning || keeperEditor || draggedItemSprite || fridgePanel) return;
    drawDecorCloset(true);
    if (CatSounds.creak) CatSounds.creak();
    const objs = [];
    const add = o => { o.setScrollFactor(0); o.setDepth(1900 + objs.length * 0.001); objs.push(o); return o; };
    const dim = add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.45)).setInteractive();
    dim.on('pointerdown', () => closeDecorPanel());
    const px = 220, py = 130, W = 360, H = 360;
    const g = add(scene.add.graphics());
    g.fillStyle(0x8f5c30, 1); g.fillRoundedRect(px - 10, py - 10, W + 20, H + 20, 14);
    g.fillStyle(0xf4ead8, 1); g.fillRoundedRect(px, py, W, H, 10);
    g.lineStyle(3, 0x2e2b27, 1); g.strokeRoundedRect(px - 10, py - 10, W + 20, H + 20, 14);
    add(scene.add.text(px + W / 2, py + 26, '🎁 Decorations closet', { fontSize: '17px', color: '#2e2b27', fontStyle: 'bold' })).setOrigin(0.5);
    add(scene.add.text(px + W / 2, py + 50, 'Decorate the adoption centre and the house!', { fontSize: '12px', color: '#2e2b27' })).setOrigin(0.5);
    const choices = [...Object.keys(DECOR_THEMES), null];
    choices.forEach((t, i) => {
        const y = py + 95 + i * 52;
        const on = t === decorTheme;
        const r = add(scene.add.rectangle(px + W / 2, y, 280, 40, on ? 0xbfe6a8 : 0xffffff).setStrokeStyle(2, 0x2e2b27));
        const label = t ? DECOR_THEMES[t].label : '📦 Pack it all away';
        add(scene.add.text(px + W / 2, y, label + (on ? '  ✓' : ''), { fontSize: '16px', color: '#2e2b27', fontStyle: 'bold' })).setOrigin(0.5);
        r.setInteractive({ useHandCursor: true });
        r.on('pointerover', () => r.setFillStyle(on ? 0xa8d890 : 0xf2e6c8));
        r.on('pointerout', () => r.setFillStyle(on ? 0xbfe6a8 : 0xffffff));
        r.on('pointerdown', () => { closeDecorPanel(); setDecor(scene, t, true); });
    });
    decorPanel = { objs };
}

function closeDecorPanel() {
    if (!decorPanel) return;
    decorPanel.objs.forEach(o => o.destroy());
    decorPanel = null;
    drawDecorCloset(false);
}

// ---------------------------
// Putting the decorations up
// ---------------------------
function setDecor(scene, theme, announce) {
    decorObjs.forEach(o => o.destroy());
    decorObjs = [];
    decorTwinkleTargets = [];
    decorTheme = theme;
    saveDecor(theme);
    if (!theme) {
        if (announce && keeper && !keeper.asleep) keeperSay('All packed away for next time! 📦', 150);
        return;
    }
    for (const room of Object.values(ROOMS)) if (!room.town) decorateRoom(scene, room, theme);
    for (const c of DECOR_CENTRES) drawCentrepiece(scene, c.x, c.y, theme);
    if (announce) {
        if (keeper && !keeper.asleep) { keeperSay(DECOR_THEMES[theme].line, 180); if (!keeper.food) { keeper.state = 'jump'; keeper.timer = 60; keeper.jumpT = 0; } }
        if (CatSounds.bell) CatSounds.bell();
    }
}

// Point on a wall: back wall (along x) or left wall (along y), height z
function decorWallPoint(room, wall, t, z) {
    const p = wall === 'back' ? bunnyScreen(t, room.y0 - 0.5) : bunnyScreen(room.x0 - 0.5, t);
    return { x: p.x, y: p.y - z };
}

function decorateRoom(scene, room, theme) {
    const g = scene.add.graphics().setDepth(12.6);
    const lights = scene.add.graphics().setDepth(12.7);
    decorObjs.push(g, lights);
    const walls = [
        { wall: 'back', from: room.x0 - 0.45, to: room.x0 + room.w - 0.55, z: room.outdoor ? 64 : 108 },
        { wall: 'left', from: room.y0 - 0.45, to: room.y0 + room.h - 0.55, z: room.outdoor ? 100 : 108 }
    ];
    for (const W of walls) {
        // Swags between pins every ~1.5 tiles, sagging in the middle
        const n = Math.max(1, Math.round((W.to - W.from) / 1.5));
        const step = (W.to - W.from) / n;
        for (let i = 0; i < n; i++) {
            const pts = [];
            for (let k = 0; k <= 10; k++) {
                const u = k / 10;
                pts.push(decorWallPoint(room, W.wall, W.from + (i + u) * step, W.z - Math.sin(u * Math.PI) * 9));
            }
            drawDecorSwag(g, lights, pts, theme, i);
        }
    }
    // Cobwebs in the back corner for Halloween
    if (theme === 'halloween') {
        const c = decorWallPoint(room, 'back', room.x0 - 0.5, room.outdoor ? 66 : 118);
        g.lineStyle(1, 0xf4f4f4, 0.8);
        for (const a of [0.46, 1.2, 1.94, 2.68]) g.lineBetween(c.x, c.y, c.x + Math.cos(a) * 30, c.y + Math.sin(a) * 30);
        for (const r of [10, 18, 26]) { g.beginPath(); g.arc(c.x, c.y, r, 0.45, 2.7); g.strokePath(); }
        // A dangling spider
        g.lineBetween(c.x + 12, c.y + 8, c.x + 12, c.y + 36);
        g.fillStyle(0x1e1a17, 1); g.fillCircle(c.x + 12, c.y + 38, 3);
        g.lineStyle(1, 0x1e1a17, 1);
        for (const s of [-1, 1]) for (const d of [-2, 0, 2]) g.lineBetween(c.x + 12, c.y + 38 + d, c.x + 12 + s * 6, c.y + 36 + d * 1.6);
    }
    if (theme === 'christmas') decorTwinkleTargets.push(lights);
}

let decorTwinkleTargets = [];

// One swag of the string plus what hangs from it
function drawDecorSwag(g, lights, pts, theme, i) {
    const low = pts[5];
    if (theme === 'christmas') {
        for (const p of pts) { g.fillStyle(0x2e6a32, 1); g.fillCircle(p.x, p.y, 3.6); }
        for (const p of pts) { g.fillStyle(0x4a9a4a, 1); g.fillCircle(p.x - 1, p.y - 1, 1.6); }
        const cols = [0xff4a4a, 0xffd84a, 0x4ad8ff, 0x8aff6a, 0xff8ae0];
        pts.forEach((p, k) => { if (k % 2) { lights.fillStyle(cols[(k + i) % cols.length], 1); lights.fillCircle(p.x, p.y + 2, 1.8); } });
        const bc = i % 2 ? 0xd8343a : 0xe8c43a;
        g.lineStyle(1, 0xc8a83a, 1); g.lineBetween(low.x, low.y, low.x, low.y + 8);
        g.fillStyle(bc, 1); g.fillCircle(low.x, low.y + 12, 4.5);
        g.fillStyle(0xffffff, 0.7); g.fillCircle(low.x - 1.5, low.y + 10.5, 1.3);
        if (i % 3 === 0) { g.fillStyle(0xd8343a, 1); g.fillTriangle(pts[0].x - 4, pts[0].y - 1, pts[0].x, pts[0].y + 4, pts[0].x + 4, pts[0].y - 1); } // bow at the pin
    } else if (theme === 'halloween' || theme === 'easter') {
        g.lineStyle(1.2, theme === 'halloween' ? 0x1e1a17 : 0xffffff, 1);
        g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.strokePath();
        const cols = theme === 'halloween' ? [0xe8761a, 0x6a3a9a, 0x1e1a17] : [0xf2d27a, 0xf2a8c8, 0xa8e8c8, 0xc8b0f0, 0xa8d0f8];
        for (let k = 1; k < pts.length - 1; k += 2) {
            const a = pts[k], b = pts[k + 1];
            g.fillStyle(cols[(k + i * 3) % cols.length], 1);
            g.fillTriangle(a.x, a.y, b.x, b.y, (a.x + b.x) / 2, (a.y + b.y) / 2 + 11);
            g.lineStyle(0.8, 0x2e2b27, 0.6); g.strokeTriangle(a.x, a.y, b.x, b.y, (a.x + b.x) / 2, (a.y + b.y) / 2 + 11);
        }
        if (theme === 'halloween' && i % 2 === 1) {
            // A bat hanging below
            const x = low.x, y = low.y + 20;
            g.lineStyle(0.8, 0x1e1a17, 1); g.lineBetween(x, low.y + 6, x, y - 3);
            g.fillStyle(0x1e1a17, 1);
            g.fillEllipse(x, y, 5, 6);
            g.fillTriangle(x - 2, y - 2, x - 12, y - 5, x - 7, y + 3);
            g.fillTriangle(x + 2, y - 2, x + 12, y - 5, x + 7, y + 3);
            g.fillStyle(0xffd84a, 1); g.fillRect(x - 2, y - 2, 1, 1); g.fillRect(x + 1, y - 2, 1, 1);
        } else if (theme === 'halloween') {
            // A little ghost
            const x = low.x, y = low.y + 20;
            g.lineStyle(0.8, 0xdddddd, 1); g.lineBetween(x, low.y + 6, x, y - 6);
            g.fillStyle(0xf8f8f8, 1); g.fillCircle(x, y - 2, 5); g.fillRect(x - 5, y - 2, 10, 8);
            g.fillStyle(0x1e1a17, 1); g.fillRect(x - 2, y - 3, 1.5, 2); g.fillRect(x + 1, y - 3, 1.5, 2);
        }
        if (theme === 'easter' && i % 2 === 0) {
            // A painted egg hanging on a ribbon
            const x = low.x, y = low.y + 20;
            g.lineStyle(0.8, 0xe8507a, 1); g.lineBetween(x, low.y + 6, x, y - 6);
            g.fillStyle([0xa8d0f8, 0xf2a8c8, 0xf2d27a][i % 3], 1); g.fillEllipse(x, y, 9, 12);
            g.lineStyle(1.2, 0xffffff, 1); g.lineBetween(x - 4, y - 1, x + 4, y - 1);
            g.fillStyle(0xe8507a, 1); g.fillCircle(x - 2, y + 3, 1); g.fillCircle(x + 2, y + 3, 1);
            g.lineStyle(1, 0x2e2b27, 0.7); g.strokeEllipse(x, y, 9, 12);
        }
    } else if (theme === 'valentine') {
        g.lineStyle(1.2, 0xe8507a, 1);
        g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.strokePath();
        for (let k = 1; k < pts.length; k += 3) drawDecorHeart(g, pts[k].x, pts[k].y + 5, 4, (k + i) % 2 ? 0xd8243a : 0xf28ab0);
        g.lineStyle(0.8, 0xe8507a, 1); g.lineBetween(low.x, low.y, low.x, low.y + 12);
        drawDecorHeart(g, low.x, low.y + 18, 7, i % 2 ? 0xf28ab0 : 0xd8243a);
    }
}

function drawDecorHeart(g, x, y, r, c) {
    g.fillStyle(c, 1);
    g.fillCircle(x - r * 0.5, y - r * 0.3, r * 0.6);
    g.fillCircle(x + r * 0.5, y - r * 0.3, r * 0.6);
    g.fillTriangle(x - r * 1.08, y - r * 0.1, x + r * 1.08, y - r * 0.1, x, y + r * 1.1);
}

// Something big in a corner: a tree, pumpkins, heart balloons, an egg basket
function drawCentrepiece(scene, gx, gy, theme) {
    const g = scene.add.graphics().setDepth(50 + gx + gy);
    decorObjs.push(g);
    const p = bunnyScreen(gx, gy);
    if (theme === 'christmas') {
        drawIsoBox(g, gx, gy, 0.2, 0.2, 10, { left: 0xd8443a, right: 0xb8342a, top: 0xe8645a });       // pot
        g.fillStyle(0x6a4428, 1); g.fillRect(p.x - 3, p.y - 18, 6, 8);
        const tiers = [[34, 20, 30], [26, 38, 26], [18, 54, 22]];
        for (const [w, y, h] of tiers) {
            g.fillStyle(0x2e6a32, 1); g.fillTriangle(p.x - w, p.y - y + 4, p.x + w, p.y - y + 4, p.x, p.y - y - h);
            g.fillStyle(0x3e8a42, 1); g.fillTriangle(p.x - w + 4, p.y - y + 2, p.x, p.y - y + 2, p.x, p.y - y - h + 6);
            g.lineStyle(1.5, 0x1e3a1e, 1); g.strokeTriangle(p.x - w, p.y - y + 4, p.x + w, p.y - y + 4, p.x, p.y - y - h);
        }
        const cols = [0xd8343a, 0xe8c43a, 0x4a8ad8, 0xe87ab8];
        [[-18, -22], [12, -26], [-6, -36], [16, -44], [-14, -50], [4, -58], [-4, -70], [8, -12]].forEach(([dx, dy], i) => {
            g.fillStyle(cols[i % 4], 1); g.fillCircle(p.x + dx, p.y + dy, 3);
        });
        // Star on top + presents
        const sx = p.x, sy = p.y - 84;
        g.fillStyle(0xffd84a, 1);
        g.fillTriangle(sx, sy - 7, sx - 6, sy + 4, sx + 6, sy + 4); g.fillTriangle(sx, sy + 7, sx - 6, sy - 3, sx + 6, sy - 3);
        decorTwinkleTargets.push(g);
        for (const [dx, dy, c] of [[-0.55, 0.35, 0x3a7ad8], [0.45, 0.45, 0xe8507a]]) {
            const P = drawIsoBox(g, gx + dx, gy + dy, 0.2, 0.2, 12, { left: c, right: keeperShade(c, 0.8), top: keeperShade(c, 1.2) });
            const a = P(gx + dx, gy + dy - 0.2, 12), b = P(gx + dx, gy + dy + 0.2, 12);
            g.lineStyle(2, 0xffd84a, 1); g.lineBetween(a.x, a.y, b.x, b.y);
        }
    } else if (theme === 'halloween') {
        for (const [dx, dy, s] of [[-14, 2, 1], [14, -4, 0.75], [0, 10, 0.6]]) {
            const x = p.x + dx, y = p.y + dy;
            g.fillStyle(0xe8761a, 1); g.fillEllipse(x, y - 12 * s, 34 * s, 26 * s);
            g.lineStyle(1.5, 0x8a3a0a, 1); g.strokeEllipse(x, y - 12 * s, 34 * s, 26 * s);
            g.lineBetween(x, y - 25 * s, x, y + 1 * s);
            g.strokeEllipse(x, y - 12 * s, 14 * s, 26 * s);
            g.fillStyle(0x4a7a2a, 1); g.fillRect(x - 2, y - 30 * s, 4, 6 * s);
            g.fillStyle(0xffd84a, 1);                                                      // glowing face
            g.fillTriangle(x - 9 * s, y - 16 * s, x - 3 * s, y - 16 * s, x - 6 * s, y - 21 * s);
            g.fillTriangle(x + 3 * s, y - 16 * s, x + 9 * s, y - 16 * s, x + 6 * s, y - 21 * s);
            g.fillTriangle(x - 9 * s, y - 9 * s, x + 9 * s, y - 9 * s, x, y - 3 * s);
        }
    } else if (theme === 'valentine') {
        drawIsoBox(g, gx, gy, 0.15, 0.15, 6, { left: 0xe8507a, right: 0xc8305a, top: 0xf28ab0 });
        [[-16, -78, 0xd8243a], [10, -88, 0xf28ab0], [0, -66, 0xe8507a], [20, -70, 0xd8243a], [-8, -96, 0xf2a8c8]].forEach(([dx, dy, c]) => {
            g.lineStyle(0.8, 0x8a8a8a, 1); g.lineBetween(p.x, p.y - 6, p.x + dx, p.y + dy + 8);
            drawDecorHeart(g, p.x + dx, p.y + dy, 10, c);
            g.fillStyle(0xffffff, 0.5); g.fillCircle(p.x + dx - 5, p.y + dy - 5, 2.5);
        });
    } else if (theme === 'easter') {
        // Wicker basket full of eggs, with tulips beside it
        g.fillStyle(0xc8964a, 1); g.fillEllipse(p.x, p.y - 8, 40, 20);
        g.lineStyle(1, 0x8a6430, 1);
        for (let i = -16; i <= 16; i += 5) g.lineBetween(p.x + i, p.y - 14, p.x + i * 0.9, p.y + 1);
        g.lineStyle(1.5, 0x2e2b27, 1); g.strokeEllipse(p.x, p.y - 8, 40, 20);
        g.fillStyle(0x8ac84a, 1); g.fillEllipse(p.x, p.y - 14, 34, 9);                // grass
        [[-10, 0xa8d0f8], [0, 0xf2a8c8], [10, 0xf2d27a], [-4, 0xc8b0f0], [6, 0xa8e8c8]].forEach(([dx, c], i) => {
            const y = p.y - 17 - (i > 2 ? 5 : 0);
            g.fillStyle(c, 1); g.fillEllipse(p.x + dx, y, 9, 12);
            g.lineStyle(1, 0xffffff, 1); g.lineBetween(p.x + dx - 4, y, p.x + dx + 4, y);
            g.lineStyle(1, 0x2e2b27, 0.7); g.strokeEllipse(p.x + dx, y, 9, 12);
        });
        g.lineStyle(3, 0xa8703e, 1); g.beginPath(); g.arc(p.x, p.y - 12, 19, Math.PI, 0); g.strokePath(); // handle
        for (const [dx, c] of [[26, 0xe8507a], [32, 0xf2d27a], [22, 0xc8b0f0]]) {
            g.lineStyle(1.5, 0x4a8a3a, 1); g.lineBetween(p.x + dx, p.y + 4, p.x + dx, p.y - 18);
            g.fillStyle(c, 1); g.fillEllipse(p.x + dx, p.y - 21, 6, 8);
        }
    }
}

// Christmas lights twinkle
function updateDecor() {
    if (decorTheme !== 'christmas') return;
    decorTwinkle++;
    if (decorTwinkle % 20 !== 0) return;
    decorTwinkleTargets = decorTwinkleTargets.filter(o => o.active);
    decorTwinkleTargets.forEach((o, i) => { if (o.depth < 50) o.setAlpha((decorTwinkle / 20 + i) % 3 === 0 ? 0.35 : 1); });
}
