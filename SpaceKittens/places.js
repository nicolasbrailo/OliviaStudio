// ===========================
// 🛒 THE 30 HIDE-N-BLEND PLACES, AND DRAWING YOUR OWN DISGUISE
// ===========================
// Owner: "make the places like lemme give you an example in the super market
// there ashelfs with objects and that you can draw yourself or click on the
// thing you want to be and you can have endless taunts".
// ROOMY: what stands where, 3 rows of 4, in the order of PLACES (blend.js).
// Everything is flat on the floor picture, so you can walk and hide anywhere,
// also on a shelf. Each piece gives slots: [x, y, row]; things stand in some of
// them (mostly one kind per row), and the empty ones are good places to hide.
// S shelf, T table, C boxes, P water, G garden, R rug, K stall, D desks, B beds,
// N tent, H pen with a fence, O rocks, L rails, W stage, Q bench, . nothing

const ROOMY = ['KPPK RR.R NR.C', 'OG.O GPOG .GO.', 'SSTS .TT. STCT', 'SWSS C.TC DWSC', 'SWWS DDDD DDDS', 'NKKN .WW. QCCQ', 'SW.S TRRT SCTS', 'SSSS STRS SSKC', 'KGKN PGGP SKGC', 'OPPO .OPN OPKO',
    'OP.O POOP O.PO', 'GOGO OCGO GOCG', 'OPNO .POW OC.P', 'HHGG HPGG CKHG', 'HHHH PKKP HHHH', 'SBTS .RR. TSBC', 'BBBB STTS BBBC', 'SSSS QTTQ SSSS', 'SWWS RQQR TCRT', 'SSSS SSSS KKTC',
    'PCOP RCCO PNCO', 'KKKK NW.N QKKC', 'OPGO N.OK OCON', 'OHHO PGGP HOOH', 'QQQQ R.RS CRTQ', 'SPPS RTTR SPSC', 'GGGG GPPG GQGG', 'KQQK LLLL CQQS', 'SSWS LLLL CTCS', 'TTTT WR.W KTTC'];
const WATER = { 10: [0xff6a1e, 0xffb13d], 8: [0x8a4a2a, 0xb0683e], 12: [0x8e909c, 0xa2a4b0] };        // a lava lake, a chocolate lake, a crater

function drawRoomy(g, loc, rnd) {
    const P = PLACES[loc], slots = [], rects = [], dark = (c, n) => Phaser.Display.Color.ValueToColor(c).darken(n).color, light = (c, n) => Phaser.Display.Color.ValueToColor(c).lighten(n).color, main = P[4], wood = [0xa8743f, 0x9a6b3f, 0xb98a54][loc % 3];
    let row = 0;
    const line = (xs, y) => { row++; for (const x of xs) slots.push([x, y, row]); }, five = [-124, -62, 0, 62, 124], four = [-105, -35, 35, 105];
    ROOMY[loc].split(' ').forEach((codes, j) => [...codes].forEach((k, i) => {
        if (k === '.') return;
        const x = 200 + i * 400 + (k === 'L' ? 0 : rnd.between(-22, 22)), y = [185, 540, 890][j] + (k === 'L' ? 0 : rnd.between(-12, 12)), at = a => a.map(v => x + v), R = (c, dx, dy, w, h, r = 8, a = 1) => g.fillStyle(c, a).fillRoundedRect(x + dx, y + dy, w, h, r), E = (c, dx, dy, w, h, a = 1) => g.fillStyle(c, a).fillEllipse(x + dx, y + dy, w, h);
        rects.push([x - 175, y - 110, 350, 220]);
        if (k === 'S') {                                     // shelves, three boards
            E(0x000000, 0, 104, 350, 26, 0.16); R(dark(wood, 22), -168, -118, 336, 222); R(dark(wood, 34), -158, -110, 316, 206, 4);
            for (const b of [-48, 22, 92]) { R(wood, -168, b, 336, 13, 3); R(light(main, 12), -60, b + 2, 46, 9, 2); R(0xffffff, 30, b + 2, 34, 9, 2); line(at(five), y + b + 1); }
        } else if (k === 'T') {
            E(0x000000, 0, 74, 290, 30, 0.16); for (const dx of [-120, 104]) R(dark(wood, 25), dx, 0, 16, 74, 3); R(wood, -145, -62, 290, 88, 14); R(light(main, 16), -125, -54, 250, 68, 10); line(at(four), y - 8);
        } else if (k === 'C') {
            for (const [dx, dy] of [[-130, 4], [-20, 14], [-75, -76], [70, -40]]) { R(wood, dx, dy, 96, 78, 5); g.lineStyle(4, dark(wood, 22), 1).strokeRoundedRect(x + dx, y + dy, 96, 78, 5).lineBetween(x + dx + 4, y + dy + 4, x + dx + 92, y + dy + 74); }
            line([x - 27, x + 118], y - 70); line(at([-82, 28, 118]), y + 74);
        } else if (k === 'P') {
            const [a, b] = WATER[loc] || [0x4ab4e6, 0x8fd6f5]; E(dark(P[2], 14), 0, 0, 350, 190); E(a, 0, 0, 326, 168); E(b, -40, -22, 170, 50, 0.55); E(b, 60, 38, 110, 26, 0.45); line(at([-90, 0, 90]), y - 14); line(at([-50, 50]), y + 50);
        } else if (k === 'G') {
            R(loc === 11 ? 0x2f7a6a : loc === 8 ? 0xf7a8cf : 0x7a5230, -165, -95, 330, 190, 18); for (const b of [-60, 0, 60]) { R(loc === 11 ? 0x3c9a84 : loc === 8 ? 0xffd0e8 : 0x93673f, -150, b - 16, 300, 30, 12); line(at(four), y + b + 6); }
        } else if (k === 'R') {
            R(main, -150, -80, 300, 160, 16); for (let s = 0; s < 4; s++) R(s % 2 ? light(main, 30) : 0xffffff, -134, -66 + s * 34, 268, 24, 8, 0.75); line(at([-90, 0, 90]), y - 20); line(at([-45, 45]), y + 52);
        } else if (k === 'K') {                              // a stall with a striped roof
            for (const dx of [-140, 126]) R(0xe8e2d4, dx, -90, 14, 170, 3); for (let s = 0; s < 8; s++) { g.fillStyle(s % 2 ? 0xffffff : main, 1).fillRect(x - 160 + s * 40, y - 118, 40, 44).fillCircle(x - 140 + s * 40, y - 74, 20); }
            R(wood, -155, 8, 310, 84, 8); R(light(wood, 14), -162, -2, 324, 20, 6); line(at(five), y + 8); line(at([-90, 0, 90]), y + 78);
        } else if (k === 'D') {
            for (const [dx, dy] of [[-150, -84], [20, -84], [-150, 20], [20, 20]]) { E(0x000000, dx + 65, dy + 68, 130, 18, 0.15); R(dark(wood, 20), dx + 42, dy + 50, 46, 24, 4); R(wood, dx, dy, 130, 54, 8); R(light(wood, 12), dx + 8, dy + 6, 114, 36, 6); }
            line(at([-118, -52, 52, 118]), y - 48); line(at([-118, -52, 52, 118]), y + 56);
        } else if (k === 'B') {
            for (const dx of [-155, 15]) { R(dark(wood, 15), dx, -104, 140, 205, 10); R(0xffffff, dx + 8, -92, 124, 186, 10); R(0xe3ecf5, dx + 24, -84, 92, 42, 14); R(light(main, 14), dx + 8, -22, 124, 116, 10); } line([x - 85, x + 85], y - 44); line([x - 85, x + 85], y + 46);
        } else if (k === 'N') {
            E(0x000000, 0, 92, 330, 30, 0.16); for (let s = 0; s < 6; s++) g.fillStyle(s % 2 ? 0xffffff : main, 1).fillTriangle(x, y - 125, x - 156 + s * 52, y + 92, x - 104 + s * 52, y + 92);
            g.fillStyle(0x2c2236, 1).fillTriangle(x, y - 30, x - 46, y + 92, x + 46, y + 92).fillStyle(0xffe066, 1).fillCircle(x, y - 126, 9); line(at([-105, 0, 105]), y + 84);
        } else if (k === 'H') {
            R(0xcbb27a, -165, -92, 330, 184, 10, 0.55); g.lineStyle(7, 0xf4ead6, 1); for (const b of [-86, 88]) { g.lineBetween(x - 168, y + b - 12, x + 168, y + b - 12).lineBetween(x - 168, y + b, x + 168, y + b); for (let s = 0; s < 8; s++) g.lineBetween(x - 168 + s * 48, y + b - 24, x - 168 + s * 48, y + b + 10); }
            line(at([-100, 0, 100]), y - 12); line(at([-60, 50]), y + 52);
        } else if (k === 'O') {
            const c = loc === 9 ? 0xbfe4f7 : loc === 11 ? 0xe88a7a : loc === 10 ? 0x3c2724 : loc === 22 ? 0xb97a44 : 0x8d8f96;
            for (const [dx, dy, w, h] of [[-80, 20, 170, 120], [70, 30, 190, 110], [0, -40, 180, 120]]) { E(0x000000, dx, dy + h / 2 - 6, w, 26, 0.15); E(dark(c, 12), dx, dy, w, h); E(c, dx - 8, dy - 10, w * 0.82, h * 0.72); E(light(c, 14), dx - 22, dy - 26, w * 0.4, h * 0.25); } line(at([-40, 40]), y - 56); line(at([-110, -40, 50, 120]), y + 28);
        } else if (k === 'L') {
            rects.pop(); rects.push([x - 200, y - 60, 400, 120]); R(dark(P[2], 12), -200, -62, 400, 124, 0); for (let s = 0; s < 8; s++) R(0x6b4a30, -190 + s * 50, -48, 22, 96, 3); for (const b of [-30, 22]) R(0xd5d9e0, -200, b, 400, 9, 0); line(at(four), y - 24); line(at([-70, 0, 70]), y + 44);
        } else if (k === 'W') {
            R(dark(wood, 30), -175, 52, 350, 42, 6); R(wood, -175, -80, 350, 140, 8); for (let s = 1; s < 6; s++) g.lineStyle(3, dark(wood, 14), 1).lineBetween(x - 175, y - 80 + s * 23, x + 175, y - 80 + s * 23); for (let s = 0; s < 7; s++) g.fillStyle(0xffe066, 1).fillCircle(x - 150 + s * 50, y + 73, 7); line(at(four), y - 26); line(at([-70, 0, 70]), y + 38);
        } else if (k === 'Q') {
            E(0x000000, 0, 62, 320, 24, 0.16); for (const dx of [-130, 112]) R(0x4a4a55, dx, 10, 18, 52, 3); R(dark(main, 10), -155, -72, 310, 54, 12); R(main, -160, -14, 320, 38, 10); line(at(five), y + 6); line(at([-95, 95]), y + 84);
        }
    }));
    return { slots, clear: (x, y) => !rects.some(([a, b, w, h]) => x > a && x < a + w && y > b && y < b + h) };
}

// Put `many` things in the place; what is left of the slots is for the robots (and you)
function fillRoomy(scene, place, rnd, many, emo) {
    const kind = {}, S = rnd.shuffle(place.slots.slice()), inside = Math.min(Math.floor(S.length * 0.8), Math.round(many * 0.85)), of = r => (kind[r] === undefined ? (kind[r] = rnd.between(0, 7)) : kind[r]);
    for (let i = 0; i < many; i++) {
        let x, y, p;
        if (i < inside) { [x, y] = S[i]; x += rnd.between(-5, 5); p = rnd.frac() < 0.75 ? of(S[i][2]) : rnd.between(0, 7); }
        else { let n = 0; do { x = rnd.between(50, BW - 50); y = rnd.between(60, BH - 20); } while (!place.clear(x, y) && ++n < 25); p = rnd.between(0, 7); }
        bThing(scene, { x, y, p, c: rnd.frac() < 0.7 ? 0 : rnd.between(1, 3), f: rnd.between(0, 1), txt: null, small: i % 3 === 0 }, emo);
    }
    return S.slice(inside).map(s => ({ x: s[0], y: s[1], p: of(s[2]) }));
}

// --- ✏️ draw your own disguise: 14 x 14 squares, one letter each, sent to the others as text ---

const PAD = 14, INKS = [0x2e2b27, 0xffffff, 0x9aa0a8, 0xe23b3b, 0xff8f2e, 0xffdf3d, 0x49b848, 0x2f7fe0, 0x8a4fd0, 0xff8fc8, 0x8a5a33, 0x7fe0f0], isDrawing = d => typeof d === 'string' && /^[.a-l]{196}$/.test(d) && /[a-l]/.test(d);
function drawingTexture(scene, d) {
    const key = 'draw_' + d;
    if (!scene.textures.exists(key)) {
        const t = scene.textures.createCanvas(key, PAD * 4, PAD * 4), c = t.getContext();
        [...d].forEach((ch, i) => { if (ch === '.') return; c.fillStyle = '#' + INKS[ch.charCodeAt(0) - 97].toString(16).padStart(6, '0'); c.fillRect(i % PAD * 4, Math.floor(i / PAD) * 4, 4, 4); });
        t.refresh();
    }
    return key;
}
function openPad(scene) {
    const B = blend, saved = store.get('drawing', ''), cell = 28, X = 60, Y = 108, D = 3320;
    if (!B || B.pad.length) return;
    let pic = isDrawing(saved) ? [...saved] : Array(PAD * PAD).fill('.'), ink = 'd', last = null;
    const put = (o, d = 1) => { o.setScrollFactor(0).setDepth(D + d); B.pad.push(o); return o; }, close = () => { if (blend) bClear(scene, 'pad'); };
    const cover = put(scene.add.graphics(), 0); cover.fillStyle(0x1d1638, 0.93).fillRect(0, 0, 800, 600).setInteractive(new Phaser.Geom.Rectangle(0, 0, 800, 600), Phaser.Geom.Rectangle.Contains);
    const text = (x, y, s, size) => put(scene.add.text(x, y, s, { fontSize: size, color: '#ffe066', fontStyle: 'bold' }).setOrigin(0.5)), g = put(scene.add.graphics()), mark = put(scene.add.graphics(), 4);
    text(300, 50, '✏️ Draw what you want to be!', '28px'); const time = text(700, 50, '', '24px');
    const show = () => { g.clear(); for (let i = 0; i < PAD * PAD; i++) { const x = X + i % PAD * cell, y = Y + Math.floor(i / PAD) * cell; g.fillStyle((i + Math.floor(i / PAD)) % 2 ? 0x564c7c : 0x62588a, 1).fillRect(x, y, cell, cell); if (pic[i] !== '.') g.fillStyle(INKS[pic[i].charCodeAt(0) - 97], 1).fillRect(x, y, cell, cell); } };
    const spot = (n) => [520 + n % 4 * 66, 150 + Math.floor(n / 4) * 62], pick = () => { const n = ink === '.' ? 12 : ink.charCodeAt(0) - 97, [x, y] = spot(n); mark.clear().lineStyle(5, 0xffe066, 1).strokeRoundedRect(x - 27, y - 25, 54, 50, 10); };
    const paint = p => { const a = { x: Math.floor((p.x - X) / cell), y: Math.floor((p.y - Y) / cell) }, b = last || a, n = Math.max(1, Math.abs(a.x - b.x), Math.abs(a.y - b.y)); for (let i = 0; i <= n; i++) { const x = Math.round(b.x + (a.x - b.x) * i / n), y = Math.round(b.y + (a.y - b.y) * i / n); if (x >= 0 && y >= 0 && x < PAD && y < PAD) pic[y * PAD + x] = ink; } last = a; show(); };
    put(scene.add.zone(X, Y, PAD * cell, PAD * cell).setOrigin(0), 2).setInteractive().on('pointerdown', p => { last = null; paint(p); }).on('pointermove', p => { if (p.isDown) paint(p); else last = null; }).on('pointerout', () => { last = null; });
    INKS.forEach((c, n) => { const [x, y] = spot(n); put(bigButton(scene, x, y, '', () => { ink = String.fromCharCode(97 + n); pick(); }, { w: 46, h: 42, color: c }), 3); });
    const [ex, ey] = spot(12); put(bigButton(scene, ex, ey, '🧽', () => { ink = '.'; pick(); }, { w: 46, h: 42, color: 0x564c7c }), 3);
    put(bigButton(scene, 670, 336, '🗑️ Clear', () => { pic.fill('.'); show(); }, { w: 150, h: 44, fontSize: '18px', color: 0xc0566a }), 3);
    put(bigButton(scene, 620, 420, '✔ Be this!', () => { const d = pic.join(''); if (!isDrawing(d)) { Sounds.bonk(); return; } store.set('drawing', d); Object.assign(B.me, { p: 8, d, c: 0, f: 0 }); close(); bPuff(scene); }, { w: 250, h: 64 }), 3);
    put(bigButton(scene, 620, 490, '⬅ Back', close, { w: 250, h: 44, fontSize: '18px', color: 0x6a6a78 }), 3);
    B.padTime = () => time.setText(`⏱️ ${Math.ceil(B.G.left)}`); show(); pick();
}

// --- 😜 endless taunts ---
const TAUNTS = ['🎵 Meow!', 'Over here! 👋', 'You are cold! ❄️', 'Nah nah nah! 😜', 'Is it a bird? 🐦', 'I am just a thing!', '*giggle* 🤭', 'Too slow! 🐌', 'Warmer... 🔥', 'Boop! 👉', 'Pffft! 💨', 'Look behind you! 👀', 'Cannot catch me! 🏃', 'Tra la la! 🎶', 'Yoo-hoo! 🙋', 'Did you lose something?', 'Zzz... so bored! 💤', 'Beep beep! 🚗', 'Knock knock! 🚪', 'I can see you! 🔭', 'La la la! 🎤', 'Quack! 🦆', 'Wrong way! ↩️', 'Ha ha ha! 😂'];
function tauntNoise(n) { if (n % 4 === 0) Sounds.meow(1.2); else if (n % 4 === 1) Sounds.pop(); else if (n % 4 === 2) { Sounds.tone(520, 0.15, 'triangle', 0.3, 0, 700); Sounds.tone(700, 0.2, 'triangle', 0.3, 0.16, 480); } else Sounds.tone(180, 0.35, 'sawtooth', 0.15, 0, 90); }
