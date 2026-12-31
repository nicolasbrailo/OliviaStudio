// ===========================
// HORROR ART: the scary look of the whole game, and the painted pictures
// ===========================
// Owner: "make it super scary even the art ghraphics".
// 1. The whole game on 😱 / 💀 (🙂 keeps the cosy look, it switches at once):
//    dark breathing edges and film grain; stains, cracks, cobwebs, scratches and
//    hand marks on the walls; portraits with hollow faces; IT gets a long hollow
//    face and claws, Skitterbone gets darker. Marks are soot, never blood.
// 2. paintArt(scene, key, w, h, draw) = a smooth painted picture on a canvas
//    texture (made once, when it is first needed). ART holds the pictures of
//    bonus13.js. Use them for new chapters too.
// itTex and crawlTex are repainted in place, so every file that uses them follows.

let horror = null;

function createHorror(scene) {
    const tex = scene.textures, H = horror = { t: 0, grime: scene.add.graphics().setDepth(10.45), floor: scene.add.graphics().setDepth(0.5), faces: scene.add.graphics().setDepth(10.55), old: {} };
    paintArt(scene, 'artEdge', 400, 300, c => { const g = c.createRadialGradient(200, 150, 90, 200, 150, 262); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.6, 'rgba(3,2,8,.4)'); g.addColorStop(1, 'rgba(2,1,5,.96)'); c.fillStyle = g; c.fillRect(0, 0, 400, 300); });
    paintArt(scene, 'artGrain', 256, 256, c => { const d = c.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); });
    H.edge = scene.add.image(400, 300, 'artEdge').setScale(2).setScrollFactor(0).setDepth(1464);
    H.grain = scene.add.tileSprite(400, 300, 800, 600, 'artGrain').setScrollFactor(0).setDepth(1465);
    for (const k of ['itTex', 'crawlTex', 'mummyTex']) { const t = tex.get(k), im = t.getSourceImage(); H.old[k] = t.getContext().getImageData(0, 0, im.width, im.height); }
    for (const [key, R] of Object.entries(ROOMS)) if (!R.day && !R.open && !(R.city && !R.indoor)) drawGrime(R);
    horrorLook(scene);
}
// Called at the start and each time the 🙂 / 😱 / 💀 button is pressed
function horrorLook(scene) {
    const H = horror, on = veryScary, T = k => scene.textures.get(k);
    if (!H) return;
    for (const o of [H.grime, H.floor, H.faces, H.edge, H.grain]) o.setVisible(on);
    H.grain.setAlpha(ultra() ? 0.075 : 0.05);
    for (const k of ['itTex', 'crawlTex', 'mummyTex']) T(k).getContext().putImageData(H.old[k], 0, 0);
    if (on) { const c = T('itTex').getContext(); c.clearRect(0, 0, 192, 104); for (let f = 0; f < 3; f++) paintScaryIt(c, f); darken(T('crawlTex')); darken(T('mummyTex')); scaryPaper(T('mummyTex').getContext()); }
    for (const k of ['itTex', 'crawlTex', 'mummyTex']) T(k).refresh();
}
function updateHorror() {
    const H = horror;
    if (!H || !veryScary) return;
    H.t++;
    const cosy = ROOMS[currentRoomKey].day && !bonus;
    H.edge.setAlpha((cosy || catEyes() ? 0.35 : ultra() ? 0.95 : 0.78) + Math.sin(H.t / 75) * 0.05);
    if (H.t % 8 === 0) H.grain.setTilePosition(Math.random() * 256, Math.random() * 256);
}
const horrorNext = nextScary;
nextScary = () => { horrorNext(); horrorLook(player.sprite.scene); };

// ---- IT and Skitterbone ----
function paintScaryIt(c, f) {
    const s = f === 1 ? 4 : f === 2 ? -4 : 0;
    const line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    c.save(); c.translate(f * 64, 0);
    line([[31, 60], [27 + s, 80], [29 + s, 102]], 3.4, '#2c2836'); line([[36, 60], [39 - s, 80], [37 - s, 102]], 3.4, '#191621');
    const g = c.createLinearGradient(0, 28, 0, 76); g.addColorStop(0, '#4a4456'); g.addColorStop(1, '#0d0b12'); c.fillStyle = g;
    c.beginPath(); c.moveTo(21, 31); c.lineTo(46, 31); for (let i = 0; i <= 8; i++) c.lineTo(43 - i * 2.4, i % 2 ? 62 : 74 - (i * 5) % 7); c.fill();       // rags
    for (let i = 0; i < 4; i++) line([[28, 38 + i * 4.5], [33.5, 40 + i * 4.5], [39, 38 + i * 4.5]], 1, 'rgba(190,184,200,.32)');       // ribs
    for (const [x0, k, o] of [[22, -1, s], [45, 1, -s]]) {
        const hx = x0 + k * 7, hy = 80 + o * 0.6;
        line([[x0, 32], [x0 + k * 11, 54 + o * 0.6], [hx, hy]], 3, k < 0 ? '#3b3547' : '#231f2c');
        for (const q of [-5, -1.7, 1.7, 5]) line([[hx, hy], [hx + q, hy + 9], [hx + q * 0.8, hy + 17]], 1.3, '#b9b2a4');
    }
    line([[34, 30], [34, 25]], 4, '#8f897e');
    const m = c.createRadialGradient(33, 11, 2, 34, 16, 18); m.addColorStop(0, '#e4ded0'); m.addColorStop(0.7, '#a59d90'); m.addColorStop(1, '#4c4650');
    c.fillStyle = m; c.beginPath(); c.moveTo(34, 0); c.bezierCurveTo(47, 0, 46, 14, 43, 20); c.bezierCurveTo(41, 27, 39, 33, 34.5, 33); c.bezierCurveTo(29, 33, 27, 27, 25, 20); c.bezierCurveTo(22, 13, 22, 0, 34, 0); c.fill();
    for (const x of [30, 39]) { c.fillStyle = '#4a4048'; c.beginPath(); c.ellipse(x, 13.5, 4.3, 6, 0, 0, 7); c.fill(); c.fillStyle = '#030204'; c.beginPath(); c.ellipse(x, 13.5, 3.3, 4.8, 0, 0, 7); c.fill(); line([[x, 18], [x + (x < 34 ? -0.6 : 0.6), 25]], 1, 'rgba(10,8,12,.65)'); }
    c.fillStyle = '#060407'; c.beginPath(); c.ellipse(34.5, 25.5, 2.7, 5.4, 0, 0, 7); c.fill();       // a long open mouth
    for (const h of [[26, 3, 21, 24], [29, 1, 24, 17], [42, 2, 47, 22], [44, 6, 48, 30]]) line([[h[0], h[1]], [h[2], h[3]]], 0.8, '#17131c');        // thin hair
    c.restore();
}
// The toilet paper monsters: old, dirty, and nobody looks out of the holes
function scaryPaper(c) {
    for (let f = 0; f < 3; f++) { const x = f * 36; c.fillStyle = '#8d8474'; c.fillRect(x + 11, 9, 14, 4); for (const e of [14.4, 21.6]) { artOval(c, x + e, 10.5, 2.9, 3.7, '#020103'); artOval(c, x + e, 11, 0.8, 0.8, '#ffe2c0'); } artOval(c, x + 18, 17, 2.4, 3.2, '#050305'); }
}
function darken(t) {
    const c = t.getContext(), im = t.getSourceImage(), g = c.createLinearGradient(0, 0, 0, im.height);
    g.addColorStop(0, 'rgba(18,10,24,.3)'); g.addColorStop(1, 'rgba(6,3,10,.78)');
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, im.width, im.height); c.restore();
}

// ---- Old, dirty walls ----
function drawGrime(R) {
    let seed = R.x0 * 7 + R.w * 31 + 5;
    const rnd = (a = 0, b = 1) => { seed = (seed * 16807 + 11) % 2147483647; return a + (seed % 10000) / 10000 * (b - a); }, g = horror.grime, SOOT = 0x08060a;
    const at = (side, t, h) => { const p = side === 'back' ? gridToWorld(R.x0 + t, R.y0) : gridToWorld(R.x0, R.y0 + t); return { x: p.x, y: p.y - h }; };
    const line = (P, w, col, a) => { g.lineStyle(w, col, a); for (let i = 1; i < P.length; i++) g.lineBetween(P[i - 1].x, P[i - 1].y, P[i].x, P[i].y); };
    for (const [side, len] of [['back', R.w], ['left', R.h]]) {
        const doors = [...Object.values(R.links).filter(L => side === 'back' ? L.y === 0 : L.x === 0 && L.y !== 0).map(L => side === 'back' ? L.x : L.y), ...(R.doors || []).map(d => side === 'back' ? d.x : -9)], free = t => !doors.some(d => t > d - 0.4 && t < d + 1.4);
        for (let h = 0; h < 4; h++) wallQuad(g, R, side, 0, len, WALL_H - 7 * (h + 1) - h * 3, WALL_H, SOOT, 0.13);       // black damp from the ceiling
        for (let t = 0.15; t < len; t += rnd(0.22, 0.6)) wallQuad(g, R, side, t, t + rnd(0.04, 0.13), WALL_H - rnd(18, free(t) ? 78 : 26), WALL_H, SOOT, rnd(0.12, 0.3));      // it runs down
        for (let i = 0; i < len / 3; i++) { let t = rnd(0.4, len - 0.4), h = WALL_H - 4; const P = [at(side, t, h)]; for (let k = 0; k < 6; k++) { t = Phaser.Math.Clamp(t + rnd(-0.22, 0.22), 0.05, len - 0.05); h -= rnd(5, 13); P.push(at(side, t, h)); } if (free(t)) { line(P, 2, SOOT, 0.7); const q = P[3], z = at(side, Math.min(len, t + 0.35), h + 12); line([q, z], 1, SOOT, 0.6); } }
        for (let i = 0; i < 2; i++) {
            const t = rnd(0.6, len - 0.8), h = rnd(38, 74); if (!free(t)) continue;
            if (i) for (let k = 0; k < 4; k++) line([at(side, t + k * 0.09, h + 14 - k), at(side, t + 0.1 + k * 0.09, h - 16 - k * 2)], 1.6, SOOT, 0.75);       // four scratches
            else { const p = at(side, t, h); g.fillStyle(SOOT, 0.55).fillEllipse(p.x, p.y, 9, 11); for (let k = -2; k < 3; k++) line([{ x: p.x + k * 2, y: p.y - 3 }, { x: p.x + k * 3.4, y: p.y - 15 + Math.abs(k) * 2 }], 2, SOOT, 0.55); line([{ x: p.x, y: p.y + 4 }, { x: p.x + 1, y: p.y + 24 }], 5, SOOT, 0.22); }     // a hand that slid down
        }
    }
    // cobweb in the corner
    const o = at('back', 0, WALL_H - 1), A = [at('back', 1.1, WALL_H - 2), at('back', 0.8, WALL_H - 26), at('back', 0.02, WALL_H - 44), at('left', 0.8, WALL_H - 26), at('left', 1.1, WALL_H - 2)];
    for (const p of A) line([o, p], 1, 0xc8c4d0, 0.35);
    for (const k of [0.35, 0.65, 0.92]) line(A.map(p => ({ x: o.x + (p.x - o.x) * k, y: o.y + (p.y - o.y) * k + 2 })), 1, 0xc8c4d0, 0.3);
    for (let i = 0; i < R.w * R.h / 14; i++) { const p = gridToWorld(R.x0 + rnd(0.8, R.w - 0.8), R.y0 + rnd(0.8, R.h - 0.8)), w = rnd(24, 60); horror.floor.fillStyle(SOOT, 0.14).fillEllipse(p.x, p.y, w, w * 0.45).fillEllipse(p.x + rnd(-14, 14), p.y + 3, w * 0.6, w * 0.27); }
    const e = horror.faces;
    for (const [side, a, b] of R.pictures) {
        const m = at(side, (a + b) / 2, 74);
        e.fillStyle(0x0c0a10, 1).fillEllipse(m.x, m.y, 18, 28).fillStyle(0x8d867c, 1).fillEllipse(m.x, m.y, 13, 25).fillStyle(0x5a5452, 1).fillEllipse(m.x + 3.5, m.y + 3, 5, 17).fillStyle(0x030204, 1).fillEllipse(m.x - 3, m.y - 3, 4.6, 7).fillEllipse(m.x + 3, m.y - 3, 4.6, 7).fillEllipse(m.x, m.y + 7, 4, 8);
        e.fillStyle(0x030204, 0.7).fillRect(m.x - 3.5, m.y, 1, 6).fillRect(m.x + 2.5, m.y, 1, 7);
    }
}

// ---- Painted pictures ----
function paintArt(scene, key, w, h, draw) {
    if (scene.textures.exists(key)) return key;
    const t = scene.textures.createCanvas(key, w, h); draw(t.getContext(), w, h); t.refresh(); t.setFilter(Phaser.Textures.FilterMode.LINEAR);
    return key;
}
const artR = (a, b) => a + Math.random() * (b - a);
const artFill = (c, w, h, stops) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([k, col]) => g.addColorStop(k, col)); c.fillStyle = g; c.fillRect(0, 0, w, h); };
const artGlow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const artLine = (c, P, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const artOval = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
// Old varnish: brush strokes, cracks, dark edges
function artOld(c, w, h, cracks = 26) {
    c.save(); c.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 700; i++) { const x = artR(0, w), y = artR(0, h); artLine(c, [[x, y], [x + artR(6, 26), y + artR(-3, 3)]], artR(0.5, 2), Math.random() < 0.5 ? 'rgba(255,240,200,.035)' : 'rgba(0,0,0,.07)'); }
    for (let i = 0; i < cracks; i++) { let x = artR(0, w), y = artR(0, h); const P = [[x, y]]; for (let k = 0; k < 6; k++) P.push([x += artR(-11, 11), y += artR(2, 13)]); artLine(c, P, 0.6, 'rgba(5,3,6,.5)'); }
    const g = c.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(4,2,6,.85)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore();
}
function artTree(c, x, y, len, a, w, col) { if (len < 5) return; const u = x + Math.cos(a) * len, v = y + Math.sin(a) * len; artLine(c, [[x, y], [(x + u) / 2 + artR(-3, 3), (y + v) / 2], [u, v]], w, col); for (let i = 0; i < 3; i++) artTree(c, u, v, len * artR(0.5, 0.76), a + artR(-0.75, 0.75), w * 0.6, col); }

const ART = {
    // The painting: a grey field, dead trees, crows (580 x 330)
    field: s => paintArt(s, 'artField', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#161821'], [0.32, '#4a4a48'], [0.5, '#8a7a55'], [0.52, '#38341f'], [1, '#0c0b08']]);
        artGlow(c, 400, 130, 120, '214,190,120', 0.35);
        for (let i = 0; i < 60; i++) { c.globalAlpha = 0.09; artOval(c, artR(0, w), artR(0, 130), artR(30, 110), artR(5, 17), Math.random() < 0.6 ? '#0d0e16' : '#8d8672'); } c.globalAlpha = 1;
        for (const [x, y, l] of [[60, 176, 34], [140, 172, 20], [522, 180, 40], [470, 171, 16]]) artTree(c, x, y, l, -Math.PI / 2 + artR(-0.15, 0.15), l / 7, '#0a090c');
        for (let i = 0; i < 1500; i++) { const y = 168 + Math.pow(Math.random(), 1.6) * 165, k = (y - 160) / 170, x = artR(0, w); artLine(c, [[x, y], [x + artR(-4, 9) * k, y - 4 - 30 * k * Math.random()]], 0.5 + 1.6 * k, ['rgba(120,108,62,.5)', 'rgba(26,24,14,.7)', 'rgba(70,64,36,.6)'][i % 3]); }
        for (let i = 0; i < 9; i++) { const x = artR(80, 330), y = artR(24, 100), z = artR(3, 7); artLine(c, [[x - z * 1.6, y - z * 0.7], [x - z * 0.5, y - z], [x, y], [x + z * 0.5, y - z], [x + z * 1.6, y - z * 0.6]], 1.4, '#08070a'); }
        artOld(c, w, h);
    }),
    // The lady without a face (200 x 520, feet at the bottom)
    lady: s => paintArt(s, 'artLady', 200, 520, c => {
        const g = c.createLinearGradient(0, 100, 0, 520); g.addColorStop(0, '#4b3442'); g.addColorStop(0.5, '#22161f'); g.addColorStop(1, '#070508'); c.fillStyle = g;
        c.beginPath(); c.moveTo(84, 112); c.bezierCurveTo(58, 120, 64, 190, 70, 235); c.bezierCurveTo(60, 340, 34, 430, 22, 505); for (let i = 0; i <= 13; i++) c.lineTo(24 + i * 11.8, i % 2 ? 519 : 498 + (i * 7) % 12); c.bezierCurveTo(168, 420, 142, 330, 130, 235); c.bezierCurveTo(138, 190, 142, 120, 116, 112); c.fill();
        for (let i = 0; i < 26; i++) { const x = 72 + i * 2.2, u = 30 + i * 5.6; artLine(c, [[x, 236], [(x + u) / 2 + artR(-2, 2), 370], [u, artR(480, 508)]], artR(0.7, 2.4), i % 2 ? 'rgba(130,98,116,.18)' : 'rgba(0,0,0,.45)'); }
        for (const k of [-1, 1]) {      // arms much too long
            const x = 100 + k * 36, hx = 100 + k * 47; artLine(c, [[100 + k * 24, 124], [x + k * 9, 215], [hx, 318]], 11, '#2a1c27'); artLine(c, [[x + k * 9, 262], [hx, 322]], 6, '#b9ab9c');
            for (let q = -2; q < 3; q++) artLine(c, [[hx, 320], [hx + q * 3.4, 345], [hx + q * 3 - k * 3, 376 - Math.abs(q) * 5]], 2.2, '#c6b9a8');
        }
        artLine(c, [[100, 112], [100, 86]], 13, '#a3968a');
        for (let i = 0; i < 90; i++) { const a = artR(-1, 1), x = 100 + a * 27; artLine(c, [[100 + a * 8, 17 + Math.abs(a) * 14], [x + a * 9, 66], [x + a * artR(6, 18), artR(150, 238)]], artR(1, 2.8), Math.random() < 0.8 ? '#0b080c' : '#2a2027'); }
        const f = c.createRadialGradient(95, 52, 4, 100, 60, 42); f.addColorStop(0, '#efe6d6'); f.addColorStop(0.6, '#c5b8a6'); f.addColorStop(1, '#62555a'); c.fillStyle = f; c.beginPath(); c.ellipse(100, 60, 19, 30, 0, 0, 7); c.fill();
        for (const k of [-1, 1]) { artGlow(c, 100 + k * 8, 56, 8, '40,26,36', 0.38); for (let i = 0; i < 9; i++) artLine(c, [[100, 24], [100 + k * (13 + i), 46], [100 + k * artR(17, 25), 112]], 1.8, '#0b080c'); }
    }),
    // Her face, close: nothing on it (580 x 420)
    face: s => paintArt(s, 'artFace', 580, 420, (c, w, h) => {
        artFill(c, w, h, [[0, '#17131a'], [1, '#050406']]);
        for (let i = 0; i < 260; i++) { const a = artR(-1, 1); artLine(c, [[290 + a * 60, 8 + Math.abs(a) * 30], [290 + a * 175, 150], [290 + a * artR(150, 240), 420]], artR(1, 5), ['#0a070b', '#15101a', '#241b26'][i % 3]); }
        const g = c.createRadialGradient(262, 160, 20, 290, 205, 205); g.addColorStop(0, '#f1e8d8'); g.addColorStop(0.55, '#cbbfae'); g.addColorStop(0.85, '#7f7274'); g.addColorStop(1, '#2d2430'); c.fillStyle = g;
        c.beginPath(); c.moveTo(290, 32); c.bezierCurveTo(400, 32, 420, 150, 402, 240); c.bezierCurveTo(390, 320, 340, 398, 290, 398); c.bezierCurveTo(240, 398, 190, 320, 178, 240); c.bezierCurveTo(160, 150, 180, 32, 290, 32); c.fill();
        for (const k of [-1, 1]) { artGlow(c, 290 + k * 50, 180, 48, '42,28,42', 0.55); artGlow(c, 290 + k * 84, 288, 56, '50,36,48', 0.5); }
        artGlow(c, 290, 318, 34, '60,42,50', 0.3); artGlow(c, 290, 245, 24, '250,240,220', 0.3);
        for (let i = 0; i < 22; i++) { const x = artR(215, 365), y = i < 10 ? artR(178, 200) : artR(335, 375), l = artR(24, 110); artLine(c, [[x, y], [x + artR(-2, 2), y + l]], artR(1, 3.4), 'rgba(160,146,134,.5)'); artOval(c, x, y + l, 3, 4.5, 'rgba(190,176,160,.6)'); }       // the paint runs
        for (let i = 0; i < 46; i++) { const k = i % 2 ? 1 : -1; artLine(c, [[290 + k * artR(4, 50), 26], [290 + k * artR(96, 128), artR(100, 190)], [290 + k * artR(100, 160), 420]], artR(1, 3), '#0b080c'); }
        artOld(c, w, h, 60);
    }),
    // Parts of a face, same size as `face`: kind or not kind
    eyes: (s, kind) => paintArt(s, kind ? 'artEyesA' : 'artEyesB', 580, 420, c => { for (const k of [-1, 1]) {
        const x = 290 + k * 50, y = 182; c.save(); c.beginPath(); c.moveTo(x - 32, y + (kind ? 2 : k * -9)); c.quadraticCurveTo(x, y - (kind ? 24 : 15), x + 32, y + (kind ? 2 : k * 9)); c.quadraticCurveTo(x, y + 20, x - 32, y + (kind ? 2 : k * -9)); c.closePath(); c.fillStyle = kind ? '#f6f0e4' : '#0a0508'; c.fill(); c.clip();
        artOval(c, x, y, 13, 15, kind ? '#6a4a34' : '#8a1f16'); artOval(c, x, y, kind ? 7 : 2.5, kind ? 8 : 12, '#080508'); artOval(c, x + 5, y - 6, 3.4, 3.4, kind ? '#fff' : '#ffb39a'); c.restore();
        artLine(c, [[x - 32, y + (kind ? 2 : k * -9)], [x, y - (kind ? 12 : 8)], [x + 32, y + (kind ? 2 : k * 9)]], 4, '#1a1016'); artLine(c, [[x - 32, y - (kind ? 30 : 20 + k * 14)], [x, y - (kind ? 41 : 26)], [x + 32, y - (kind ? 32 : 20 - k * 14)]], 6, '#241820');
    } }),
    nose: s => paintArt(s, 'artNose', 580, 420, c => { artLine(c, [[296, 196], [304, 236], [306, 252], [290, 260], [276, 253]], 4, 'rgba(96,70,70,.8)'); artOval(c, 281, 254, 4, 2.6, '#4a3238'); artOval(c, 300, 255, 4, 2.6, '#4a3238'); }),
    mouth: (s, kind) => paintArt(s, kind ? 'artMouthA' : 'artMouthB', 580, 420, c => {
        if (kind) { c.fillStyle = '#9a4a50'; c.beginPath(); c.moveTo(246, 302); c.quadraticCurveTo(290, 316, 334, 302); c.quadraticCurveTo(290, 352, 246, 302); c.fill(); artLine(c, [[243, 299], [262, 311], [290, 316], [318, 311], [337, 299]], 3, '#4a2028'); for (const k of [-1, 1]) artGlow(c, 290 + k * 78, 262, 34, '214,120,110', 0.45); }
        else { c.fillStyle = '#050305'; c.beginPath(); c.moveTo(208, 268); c.quadraticCurveTo(290, 330, 372, 268); c.quadraticCurveTo(290, 420, 208, 268); c.fill(); for (let i = 0; i < 17; i++) { const x = 220 + i * 8.8; artLine(c, [[x, 276 + Math.sin(i / 16 * Math.PI) * 14], [x, 292 + Math.sin(i / 16 * Math.PI) * 44]], 1.6, 'rgba(150,136,126,.7)'); } }       // sewn, much too wide
    }),
    // A long hallway (580 x 330)
    hall: s => paintArt(s, 'artHall', 580, 330, (c, w, h) => {
        c.fillStyle = '#06050a'; c.fillRect(0, 0, w, h); const P = (x, y, k) => [290 + (x - 290) * k, 140 + (y - 140) * k], quad = (A, col) => { c.fillStyle = col; c.beginPath(); A.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
        for (let i = 0; i < 22; i++) { const a = Math.pow(0.84, i), b = Math.pow(0.84, i + 1), l = Math.max(0.05, 1 - i / 13), C = (r, g, u) => `rgb(${r * l | 0},${g * l | 0},${u * l | 0})`, L = -60, R = 640, T = -110, B = 390;
            quad([P(L, B, a), P(R, B, a), P(R, B, b), P(L, B, b)], C(i % 2 ? 62 : 52, i % 2 ? 44 : 36, 36)); quad([P(L, T, a), P(R, T, a), P(R, T, b), P(L, T, b)], C(24, 21, 28));
            for (const X of [L, R]) { quad([P(X, T, a), P(X, B, a), P(X, B, b), P(X, T, b)], C(i % 2 ? 66 : 58, i % 2 ? 48 : 42, i % 2 ? 58 : 52)); if (i % 3 === 1) quad([P(X, 20, a), P(X, B, a), P(X, B, b), P(X, 20, b)], C(26, 17, 18)); if (i % 3 === 2) quad([P(X, 40, a), P(X, 160, a), P(X, 160, b), P(X, 40, b)], C(92, 72, 40)); }
        }
        artOld(c, w, h, 34); artGlow(c, 290, 140, 60, '0,0,0', 0.95);
    }),
    // The package (320 x 260), shut or open
    box: (s, open) => paintArt(s, open ? 'artBoxB' : 'artBoxA', 320, 260, c => {
        artGlow(c, 160, 215, 150, '0,0,0', 0.7); const g = c.createLinearGradient(40, 0, 280, 0); g.addColorStop(0, '#8a6844'); g.addColorStop(1, '#3a2a1c'); c.fillStyle = g; c.fillRect(44, 90, 232, 142);
        if (open) { c.fillStyle = '#030204'; c.beginPath(); c.moveTo(44, 90); c.lineTo(80, 52); c.lineTo(240, 52); c.lineTo(276, 90); c.fill(); for (const [A, col] of [[[[44, 90], [80, 52], [34, 22], [4, 64]], '#6a4e32'], [[[276, 90], [240, 52], [288, 20], [316, 62]], '#4a3522']]) { c.fillStyle = col; c.beginPath(); A.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); } }
        else { c.fillStyle = '#a07c52'; c.beginPath(); c.moveTo(44, 90); c.lineTo(80, 52); c.lineTo(240, 52); c.lineTo(276, 90); c.fill(); c.fillStyle = '#030204'; c.beginPath(); c.moveTo(48, 90); c.quadraticCurveTo(160, 74, 272, 90); c.quadraticCurveTo(160, 108, 48, 90); c.fill(); c.fillStyle = 'rgba(200,180,140,.55)'; c.fillRect(146, 52, 28, 180); }
        for (let i = 0; i < 40; i++) artLine(c, [[artR(46, 270), artR(100, 228)], [artR(46, 270), artR(100, 228)]], 0.7, 'rgba(20,12,8,.25)'); for (let i = 0; i < 5; i++) artLine(c, [[196 + i * 11, 122], [188 + i * 13, 190]], 2.4, 'rgba(16,9,7,.85)'); for (const [x, y] of [[62, 210], [88, 222], [244, 216]]) artOval(c, x, y, 22, 12, 'rgba(14,9,10,.4)');
    }),
    // The small thing that lives in it (300 x 220)
    thing: s => paintArt(s, 'artThing', 300, 220, c => {
        for (let i = 0; i < 1500; i++) { const a = artR(Math.PI, Math.PI * 2), r = Math.sqrt(Math.random()), x = 150 + Math.cos(a) * 104 * r, y = 210 + Math.sin(a) * 178 * r; artLine(c, [[x, y], [x + Math.cos(a) * 13 + artR(-4, 4), y + Math.sin(a) * 9 + artR(0, 9)]], artR(1, 2.6), ['#0c0a10', '#1b1722', '#2f2938'][i % 3]); }
        for (const k of [-1, 1]) { const x = 150 + k * 37; artOval(c, x, 112, 31, 35, '#050407'); artOval(c, x, 112, 27, 31, '#e9e2cf'); artOval(c, x + 2, 116, 19, 23, '#3a2a4a'); artOval(c, x + 2, 117, 14, 18, '#050308'); artOval(c, x + 9, 104, 6, 7, '#fff'); artOval(c, x - 5, 126, 3, 3, '#cfc8e8'); artOval(c, x + k * 8, 150, 4, 6, 'rgba(190,214,240,.8)'); for (let q = -1; q < 2; q++) artLine(c, [[150 + k * 86, 196], [150 + k * 86 + q * 7, 214]], 4, '#8d8292'); }
        artLine(c, [[136, 168], [143, 163], [150, 167], [157, 163], [164, 168]], 2.4, '#6a5f70');
    }),
    // The empty class (580 x 330)
    school: s => paintArt(s, 'artSchool', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#2c3632'], [0.6, '#4d5a50'], [0.61, '#33281f'], [1, '#171009']]); c.fillStyle = '#3a2a1c'; c.fillRect(150, 22, 280, 110); c.fillStyle = '#121a17'; c.fillRect(158, 30, 264, 94);
        c.font = 'italic 20px serif'; c.fillStyle = 'rgba(220,226,214,.55)'; c.fillText('Today', 172, 66); c.fillText('we paint', 336, 66); for (let i = 0; i < 40; i++) artLine(c, [[artR(165, 410), artR(40, 118)], [artR(165, 410), artR(40, 118)]], 6, 'rgba(200,210,200,.012)');
        for (const x of [24, 468]) { c.fillStyle = '#1c1512'; c.fillRect(x, 26, 88, 122); artFill2(c, x + 6, 32, 76, 110); c.fillStyle = '#1c1512'; c.fillRect(x + 41, 32, 6, 110); c.fillRect(x, 84, 88, 5); }
        for (let i = 0; i < 26; i++) artLine(c, [[artR(0, w), 200], [artR(0, w), h]], 1, 'rgba(0,0,0,.25)'); for (let i = 0; i < 16; i++) { const x = artR(0, w); artLine(c, [[x, 0], [x + artR(-3, 3), artR(20, 120)]], artR(2, 8), 'rgba(8,8,8,.22)'); }
        artOld(c, w, h, 30);
    }),
    // Your room, `now` = five things are different (290 x 290)
    room: (s, now) => paintArt(s, now ? 'artRoomB' : 'artRoomA', 290, 290, (c, w, h) => {
        artFill(c, w, h, [[0, '#2b3a44'], [0.66, '#4c606a'], [0.67, '#4a3524'], [1, '#20150e']]); const rect = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(x, y, a, b); };
        for (let x = 4; x < w; x += 18) rect(x, 0, 7, 192, 'rgba(0,0,0,.09)');
        rect(16, 52, 58, 142, '#241710'); rect(21, 57, 48, 137, '#6a4a30'); if (now) { rect(21, 57, 24, 137, '#020103'); artLine(c, [[45, 57], [45, 194]], 2, '#8a6442'); } artOval(c, 62, 128, 3, 3, '#d8b04a');        // 1 the door
        artOval(c, 108, 44, 18, 18, '#1a1210'); artOval(c, 108, 44, 15, 15, '#d8ceb4'); artLine(c, [[108, 44], now ? [108, 33] : [117, 50]], 2, '#1a1210'); artLine(c, [[108, 44], now ? [99, 38] : [108, 32]], 2.4, '#1a1210');     // 2 the clock
        rect(134, 26, 52, 66, '#8a6a30'); rect(139, 31, 42, 56, '#33321f'); rect(139, 31, 42, 24, '#6b6750'); if (!now) { artOval(c, 160, 50, 4, 6, '#d5c9b6'); c.fillStyle = '#120c12'; c.beginPath(); c.moveTo(160, 52); c.lineTo(149, 87); c.lineTo(171, 87); c.fill(); artLine(c, [[156, 46], [154, 64]], 3, '#0b080c'); artLine(c, [[164, 46], [166, 64]], 3, '#0b080c'); }      // 3 the painting
        rect(206, 18, 74, 8, '#1a1210'); for (let i = 0; i < 9; i++) { const k = now ? Math.sin(i / 8 * Math.PI) * 5 : 0; artLine(c, [[210 + i * 8, 24], [210 + i * 8 - k, 110], [210 + i * 8, 200]], 9, i % 2 ? '#5a2530' : '#74323e'); } if (now) for (const x of [232, 252]) { artLine(c, [[x, 190], [x, 199]], 7, '#e0d2c0'); artOval(c, x - 2, 201, 10, 5, '#e0d2c0'); }      // 4 the curtain
        rect(96, 196, 150, 16, '#d8cfbe'); rect(96, 208, 150, 34, '#3a5a78'); rect(90, 182, 8, 74, '#3a2618'); rect(244, 194, 8, 62, '#3a2618'); rect(98, 242, 146, 16, '#040306'); artOval(c, 124, 198, 23, 9, '#f0e9da');
        if (now) for (let q = 0; q < 4; q++) artLine(c, [[176 + q * 7, 250], [172 + q * 8, 266], [170 + q * 8, 277]], 3.6, '#d8cab8');         // 5 fingers under the bed
        artOld(c, w, h, 14);
    }),
    // A child from behind / turned round (64 x 96)
    kid: (s, front, smile, i) => paintArt(s, `artKid${front ? 1 : 0}${smile ? 1 : 0}${i}`, 64, 96, c => {
        const col = ['#5a6472', '#6e5358', '#5c6a50', '#6d6448'][i % 4]; for (const k of [-1, 1]) { artLine(c, [[32 + k * 6, 66], [32 + k * 6, 90]], 6, '#a89c92'); artLine(c, [[32 + k * 6, 91], [32 + k * 8, 92]], 7, '#0d0a0e'); artLine(c, [[32 + k * 13, 42], [32 + k * 17, 66]], 6, col); artOval(c, 32 + k * 17, 69, 3, 4, '#b9ab9f'); }
        c.fillStyle = col; c.beginPath(); c.moveTo(21, 37); c.lineTo(43, 37); c.lineTo(49, 74); c.lineTo(15, 74); c.fill(); const g = c.createLinearGradient(0, 36, 0, 76); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fill();
        artOval(c, 32, 21, 15, 17, ['#171016', '#2e2018', '#3a2a1a', '#120e14'][i % 4]);
        if (front) { artOval(c, 32, 24, 11.5, 14, '#d0c4b6'); artOval(c, 36, 28, 6, 9, 'rgba(90,74,80,.28)'); if (smile) { artOval(c, 28, 23, 1.6, 2.2, '#17131c'); artOval(c, 36, 23, 1.6, 2.2, '#17131c'); artLine(c, [[27, 29], [32, 32], [37, 29]], 1.6, '#7a3b45'); } else for (const x of [28, 36]) artLine(c, [[x, 24], [x, 33]], 1.4, 'rgba(120,104,104,.4)'); artLine(c, [[20, 16], [28, 11], [44, 15]], 5, ['#171016', '#2e2018', '#3a2a1a', '#120e14'][i % 4]); }
        else if (i % 2) for (const k of [-1, 1]) artLine(c, [[32 + k * 12, 22], [32 + k * 17, 42]], 5, '#2e2018');
    }),
    // An old tape recorder (420 x 220)
    tape: s => paintArt(s, 'artTape', 420, 220, c => {
        artGlow(c, 210, 190, 200, '0,0,0', 0.6); const g = c.createLinearGradient(0, 10, 0, 210); g.addColorStop(0, '#5a5148'); g.addColorStop(1, '#1d1815'); c.fillStyle = g; c.fillRect(20, 14, 380, 190); c.fillStyle = '#0d0b0c'; c.fillRect(44, 30, 332, 104); c.fillStyle = '#100e10'; c.fillRect(44, 146, 210, 44);
        for (let i = 0; i < 5; i++) { c.fillStyle = i === 1 ? '#7a2a24' : '#8d8474'; c.fillRect(268 + i * 22, 150, 18, 34); } for (let i = 0; i < 90; i++) artLine(c, [[artR(24, 396), artR(16, 200)], [artR(24, 396), artR(16, 200)]], 0.5, 'rgba(230,220,200,.05)');
    })
};
function artFill2(c, x, y, w, h) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#10141f'); g.addColorStop(1, '#59604f'); c.fillStyle = g; c.fillRect(x, y, w, h); artTree(c, x + w * 0.3, y + h, h * 0.32, -1.6, 4, '#07070a'); }
