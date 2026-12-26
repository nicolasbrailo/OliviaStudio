// ===========================
// BONUS CHAPTER 29: ROOM NUMBER EIGHT (8 ideas, one story)
// ===========================
// Owner: "more horror stories more creepy", then "do all of them in order".
//  1 under Suzy's bed (where did Rattlegrim hide?)   2 the babysitter (Suzy dreams
//  that she is little; her shadow has 8 legs)   3 Channel 0   4 the button shop
//  (follow the thread to your doll)   5 the house with one more room (count the
//  doors)   6 the voicemail from tomorrow (a fake: she counts in it)   7 the bus at
//  midnight (do not fall asleep)   8 the birthday nobody remembers
// The secret: Rattlegrim hides people in room 8, and when she hides you, everybody
// FORGETS you. "Found you!" breaks it. She stays bad (owner: "make rattlegrim always
// bad"): you lock her in, she can wait. 😱 / 💀: next year the cake says SUZY, and
// Cody asks who that is. BDAY_NAME: the girl, 'Stella', the owner's choice.
// Painted pictures: ART (horrorart.js). Rooms (room.js): bus, eight.

BONUS.push('Room Number Eight');
BRIDGES.push('The painting was quiet now. But something small still lived in the house. Something with a lot of legs...');
const BDAY_NAME = 'Stella';

const artBox = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const artPoly = (c, P, col) => { c.fillStyle = col; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
Object.assign(ART, {
    // A bedroom at night, with five hiding places (580 x 330)
    night: s => paintArt(s, 'artNight', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#1c2433'], [0.62, '#33405a'], [0.63, '#2a2026'], [1, '#0f0b10']]); for (let x = 6; x < w; x += 24) artBox(c, x, 0, 9, 205, 'rgba(0,0,0,.13)');
        artBox(c, 236, 22, 104, 104, '#0d0b10'); artBox(c, 243, 29, 90, 90, '#4a628c'); artGlow(c, 304, 52, 50, '235,238,210', 0.7); artOval(c, 306, 52, 11, 11, '#f0eed8'); artTree(c, 262, 119, 26, -1.4, 5, '#0a0a12'); artBox(c, 285, 29, 5, 90, '#0d0b10'); artBox(c, 243, 72, 90, 5, '#0d0b10');
        artBox(c, 24, 34, 104, 178, '#120b0a'); artBox(c, 30, 40, 44, 166, '#4a3324'); artBox(c, 86, 40, 36, 166, '#3c291d'); artBox(c, 74, 40, 12, 166, '#020103'); artOval(c, 69, 126, 3, 3, '#c8a04a'); artOval(c, 91, 126, 3, 3, '#c8a04a');
        for (let i = 0; i < 9; i++) artLine(c, [[164 + i * 8, 20], [162 + i * 8 + (i % 2) * 3, 212]], 9, i % 2 ? '#3f1c26' : '#542633'); artBox(c, 156, 14, 82, 7, '#1a1210');
        artBox(c, 396, 118, 9, 104, '#241812'); artBox(c, 396, 168, 66, 9, '#2f2018'); artBox(c, 453, 168, 8, 56, '#241812'); artPoly(c, [[390, 112], [414, 106], [446, 150], [452, 206], [400, 214], [386, 160]], '#151a26'); artLine(c, [[400, 118], [424, 160], [418, 208]], 3, '#2a3346');
        artBox(c, 486, 172, 78, 54, '#4a3a22'); artPoly(c, [[482, 172], [492, 152], [560, 152], [570, 172]], '#5e4a2c'); artBox(c, 488, 172, 74, 5, '#040305');
        artGlow(c, 290, 330, 210, '0,0,0', 0.7); artBox(c, 164, 214, 12, 112, '#1e130e'); artBox(c, 404, 214, 12, 112, '#1e130e'); artBox(c, 172, 236, 236, 48, '#33506e'); artBox(c, 172, 226, 236, 16, '#a9a496'); artOval(c, 216, 226, 36, 13, '#cfc9ba'); for (let i = 0; i < 7; i++) artLine(c, [[artR(180, 400), 244], [artR(180, 400), 282]], 2, 'rgba(0,0,0,.25)'); artBox(c, 176, 284, 228, 42, '#020103');
        artOld(c, w, h, 24);
    }),
    // Rattlegrim's face, close, and upside down (580 x 420)
    rattle: s => paintArt(s, 'artRattle', 580, 420, (c, w, h) => {
        artFill(c, w, h, [[0, '#020103'], [1, '#0d080f']]);
        for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 120 + i * 44; artLine(c, [[290 + k * 60, 170 + i * 14], [290 + k * (180 + i * 14), y - 90 + i * 22], [290 + k * (250 + i * 9), y + 150]], 13 - i, '#2b2630'); artLine(c, [[290 + k * 62, 168 + i * 14], [290 + k * (180 + i * 14), y - 93 + i * 22], [290 + k * (248 + i * 9), y + 150]], 3, 'rgba(150,142,160,.4)'); }
        for (let i = 0; i < 260; i++) { const a = artR(-1, 1); artLine(c, [[290 + a * 90, 300], [290 + a * artR(100, 160), 360], [290 + a * artR(80, 190), 420]], artR(1, 3.4), i % 3 ? '#0a070c' : '#251d2a'); }
        const g = c.createRadialGradient(270, 190, 14, 290, 205, 170); g.addColorStop(0, '#d8d0d4'); g.addColorStop(0.6, '#8f8790'); g.addColorStop(1, '#262029'); c.fillStyle = g; c.beginPath(); c.moveTo(290, 36); c.bezierCurveTo(350, 40, 400, 130, 398, 220); c.bezierCurveTo(396, 310, 350, 350, 290, 350); c.bezierCurveTo(230, 350, 184, 310, 182, 220); c.bezierCurveTo(180, 130, 230, 40, 290, 36); c.fill();
        for (const k of [-1, 1]) { artGlow(c, 290 + k * 50, 236, 60, '8,4,10', 0.95); artOval(c, 290 + k * 50, 236, 33, 38, '#050306'); artGlow(c, 290 + k * 50, 236, 30, '255,50,30', 0.75); artOval(c, 290 + k * 50, 236, 10, 13, '#ff5a3a'); artOval(c, 290 + k * 50, 236, 3, 11, '#120204'); artGlow(c, 290 + k * 78, 150, 40, '30,20,34', 0.6); for (let i = 0; i < 2; i++) artOval(c, 290 + k * (22 + i * 62), 292 - i * 8, 5, 6, '#d83a28'); }
        c.fillStyle = '#040205'; c.beginPath(); c.moveTo(214, 146); c.quadraticCurveTo(290, 70, 366, 146); c.quadraticCurveTo(290, 104, 214, 146); c.fill(); for (let i = 0; i < 13; i++) { const x = 228 + i * 10.4, y = 136 - Math.sin((i + 0.6) / 13 * Math.PI) * 30; artLine(c, [[x, y - 10], [x + artR(-2, 2), y + 11]], 2, 'rgba(190,180,186,.65)'); }
        artOld(c, w, h, 50);
    }),
    // Tea with the babysitter; the wall is empty for her shadow
    tea: s => paintArt(s, 'artTea', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#6a4a30'], [0.7, '#b98a52'], [0.71, '#4a3020'], [1, '#1f130c']]); for (let x = 6; x < w; x += 26) for (let y = 14; y < 226; y += 30) artOval(c, x + (y % 60 ? 13 : 0), y, 2.4, 4, 'rgba(70,40,24,.45)'); artGlow(c, 290, 200, 190, '255,220,140', 0.35); artOld(c, w, h, 16); }),
    // An old television (580 x 330); the screen is empty: 170,46 - 410,226
    tv: s => paintArt(s, 'artTv', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#0d0f16'], [0.75, '#1b1c26'], [0.76, '#1a1210'], [1, '#080506']]); artGlow(c, 290, 150, 280, '120,150,170', 0.22); for (const k of [-1, 1]) artLine(c, [[290 + k * 6, 26], [290 + k * 60, -8]], 3, '#6a6a74');
        artPoly(c, [[190, 262], [170, 322], [182, 322], [206, 262]], '#1a100b'); artPoly(c, [[390, 262], [410, 322], [398, 322], [374, 262]], '#1a100b'); const g = c.createLinearGradient(0, 24, 0, 268); g.addColorStop(0, '#5a3c26'); g.addColorStop(1, '#23150d'); c.fillStyle = g; c.fillRect(146, 24, 324, 244); artBox(c, 160, 36, 260, 200, '#0a0809'); artBox(c, 170, 46, 240, 180, '#05070a');
        for (const y of [74, 122]) { artOval(c, 444, y, 14, 14, '#120c0a'); artOval(c, 444, y, 11, 11, '#a89a80'); artLine(c, [[444, y], [450, y - 8]], 3, '#2a1c14'); } for (let i = 0; i < 6; i++) artBox(c, 432, 160 + i * 9, 25, 4, '#120c0a'); artOld(c, w, h, 12);
    }),
    // The wall of dolls in the button shop
    shop: s => paintArt(s, 'artShop', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#251a1c'], [1, '#120b0c']]); for (let r = 0; r < 3; r++) { artBox(c, 0, 92 + r * 104, w, 9, '#4a3020'); artBox(c, 0, 101 + r * 104, w, 7, 'rgba(0,0,0,.6)'); }
        for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = 34 + i * 64 + artR(-6, 6), y = 92 + r * 104, z = artR(0.8, 1.1), col = ['#6a5140', '#4a5a4c', '#5a4258', '#6a6048'][(i + r) % 4]; artPoly(c, [[x - 11 * z, y], [x - 8 * z, y - 30 * z], [x + 8 * z, y - 30 * z], [x + 11 * z, y]], col); artOval(c, x, y - 42 * z, 12 * z, 14 * z, '#b0a08a'); artOval(c, x, y - 50 * z, 13 * z, 8 * z, ['#2a1a12', '#5a3a1a', '#120d10'][(i * 2 + r) % 3]); for (const k of [-1, 1]) { artOval(c, x + k * 5 * z, y - 42 * z, 3.4 * z, 3.4 * z, '#0a0708'); artOval(c, x + k * 5 * z, y - 42 * z, 0.9, 0.9, '#cfc4b0'); } artLine(c, [[x - 6 * z, y - 34 * z], [x + 6 * z, y - 34 * z]], 1.2, '#3a1a1c'); for (let q = -1; q < 2; q++) artLine(c, [[x + q * 4 * z, y - 36 * z], [x + q * 4 * z, y - 32 * z]], 1, '#3a1a1c'); }
        artOld(c, w, h, 20);
    }),
    // Seven doors, or eight
    doors: (s, n) => paintArt(s, 'artDoors' + n, 580, 330, (c, w, h) => {
        const day = n === 7; artFill(c, w, h, day ? [[0, '#6a6450'], [0.72, '#8d8262'], [0.73, '#4a3626'], [1, '#2a1c12']] : [[0, '#12131c'], [0.72, '#262a3a'], [0.73, '#1a1216'], [1, '#070508']]); for (let x = 4; x < w; x += 17) artBox(c, x, 0, 6, 238, 'rgba(0,0,0,.1)');
        for (let i = 0; i < n; i++) { const x = 290 + (i - (n - 1) / 2) * (day ? 76 : 69), last = i === 7; artBox(c, x - 27, 84, 54, 156, last ? '#020102' : '#1c110c'); artBox(c, x - 22, 90, 44, 150, last ? '#3a0f14' : day ? '#6a4628' : '#33241e'); for (const y of [100, 168]) artBox(c, x - 15, y, 30, 54, 'rgba(0,0,0,.24)'); artOval(c, x + 15, 166, 3, 3, '#c8a04a'); artBox(c, x - 8, 60, 16, 17, '#c8b88a'); c.fillStyle = '#1a1210'; c.font = 'bold 14px serif'; c.textAlign = 'center'; c.fillText(last ? '8' : i + 1, x, 74); if (last) { artGlow(c, x, 246, 44, '255,60,40', 0.5); for (let q = 0; q < 5; q++) artLine(c, [[x - 12 + q * 5, 186], [x - 14 + q * 6, 226]], 1.6, '#0a0304'); } }
        artOld(c, w, h, 24);
    }),
    // The birthday table, no cake yet
    party: s => paintArt(s, 'artParty', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#140d16'], [0.7, '#2a1a2a'], [1, '#080509']]); for (let i = 0; i < 14; i++) { const x = i * 44, y = 26 + Math.sin(i / 13 * Math.PI) * 34; artPoly(c, [[x - 14, y], [x + 14, y + 2], [x + artR(-3, 3), y + 30]], ['#5a3a42', '#5a5238', '#36485a', '#4a3a5a'][i % 4]); artLine(c, [[x - 22, y - 1], [x + 22, y + 1]], 1.4, '#6a6270'); }
        for (let i = 0; i < 6; i++) { const x = 60 + i * 92, y = artR(120, 170); artLine(c, [[x, y + 20], [x + artR(-8, 8), 240]], 1, 'rgba(150,140,150,.4)'); artOval(c, x, y, 13, 17, ['#4a2a30', '#2f3f4a', '#4a4430'][i % 3]); artLine(c, [[x - 7, y - 4], [x + 6, y + 6]], 1, 'rgba(0,0,0,.5)'); }
        artPoly(c, [[40, 250], [540, 250], [580, 330], [0, 330]], '#8d8478'); for (let i = 0; i < 24; i++) artLine(c, [[artR(50, 530), 256], [artR(10, 570), 330]], 2, 'rgba(40,30,34,.22)'); artGlow(c, 290, 240, 150, '255,180,90', 0.22); artOld(c, w, h, 26);
    })
});

function bonusRoom8(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, F = ROOMS.flat, eyeCol = 0xff4a3a, FR = [110, 40, 580, 330], CREAM = '#eae4d8';
    const SIT = { v: 'hfc_female', rate: 0.88 }, GIRL = { name: 'Girl', voice: { v: 'amy', rate: 1.28 } }, SEW = { v: 'cori', rate: 0.82 }, DRIVER = { v: 'norman', rate: 0.8 }, ME2 = { name: 'Phone', voice: { v: 'amy', rate: 0.92 } };
    const dread = () => { if (!soft) Sounds.dread(); }, next = n => { B.no = n; B.step = 0; updateHud(); goal(''); }, hush = on => { music.hush = on && Sounds.ctx ? Sounds.ctx.currentTime + 90 : 0; };
    const art = (key, x, y, z = 1, d = 1483) => K.add(scene.add.image(x, y, key).setScale(z), d), back = key => { const g = K.open(); if (key) art(key, 400, 205); return g; };
    const cut = o => { const m = scene.make.graphics().setScrollFactor(0); m.fillStyle(0xffffff, 1).fillRect(...FR); bonusBits.push(m); return o.setMask(m.createGeometryMask()); };
    const top = (d = 1485) => K.add(scene.add.graphics(), d), words = (y = 430, size = '24px') => K.text(400, y, '', size, CREAM), rattle = v => { if (Sounds.ready('rattle8', 300)) for (let i = 0; i < 7; i++) Sounds.tone(1500 + (i % 3) * 260, 0.03, 'triangle', v, i * 0.055); };
    const eyes = (g, x, y, r, a = 1) => { for (const k of [-1, 1]) g.fillStyle(eyeCol, 0.25 * a).fillCircle(x + k * r * 1.7, y, r * 2).fillStyle(eyeCol, a).fillEllipse(x + k * r * 1.7, y, r * 1.7, r * 2).fillStyle(0x080204, a).fillEllipse(x + k * r * 1.7, y, r * 0.45, r * 1.6); };
    const person = (key, look) => { if (!scene.textures.exists(key)) makePersonTexture(scene, key, look); return key; }, put = (o, room, x, y) => { Object.assign(o, { room, gx: ROOMS[room].x0 + x, gy: y, path: [], here: true }); placeSprite(o); };
    // Something that walks after you (slower than you)
    const hunt = (o, v, caught) => { if (B.t % 25 === 0) o.path = findPath(o, (a, b) => a === Math.floor(player.gx - ROOMS[o.room].x0) && b === Math.floor(player.gy)) || []; o.speed = v * (ultra() ? 1.25 : 1); if (nearTo(o, 0.8)) { o.path = []; caught(); } };
    const HAIR = { a: '#2a1a12', b: '#c8a04a', c: '#5a5a62', d: '#7a2a1a' };
    person('littleTex', { ...player.look, age: 8 }); person('sitterTex', { skin: '#e6d8d0', hair: '#141016', shirt: '#5a2a3a', pants: '#1a141c', sex: 'girl', age: 40 }); person('sewTex', { skin: '#d8c4b0', hair: '#8a8a92', shirt: '#4a3a5a', pants: '#2a2430', sex: 'girl', age: 60 }); person('driverTex', { skin: '#b8b4b8', hair: '#1a1a22', shirt: '#22303e', pants: '#12161e', sex: 'boy', age: 55 }); person('bdayTex', { skin: '#dcc8bc', hair: HAIR.b, shirt: '#c88a9a', pants: '#8a5a6a', sex: 'girl', age: 8 });
    ['a', 'b', 'c', 'd'].forEach((k, i) => person('lost' + i, { skin: ['#c8a890', '#8a5f45', '#d8c0b0', '#b08a70'][i], hair: HAIR[k], shirt: ['#5a6472', '#6a5a3a', '#4a5f4e', '#6a4452'][i], pants: '#2a2a34', sex: i % 2 ? 'boy' : 'girl', age: [30, 45, 12, 60][i] }));
    partner.here = false; B.no = 1; B.night = 0.7; B.quiet = true; B.lids = 0; B.found = 0;
    B.hud = () => `🚪 ${B.no}/8${B.step === 8 ? `   👋 ${B.found}/5` : ''}`;

    // ---- 1. Under Suzy's bed ----
    const HIDE = [[80, 120, 58, 'in the wardrobe', 80, 100], [198, 112, 46, 'behind the curtain', 204, 150], [424, 160, 44, 'under the clothes on the chair', 420, 150], [526, 186, 48, 'in the toy box', 525, 174], [290, 304, 96, 'under the BED', 290, 304]];
    const bed = () => {
        next(1); appearIn(scene, 'flat', 3.5, 3.5, 1200);
        talk([[player, 'Finally, a quiet night in my own bed.'], [player, 'Wait. What is that sound? It rattles, like little bones...'], [SISTER, 'Ten. Nine. Eight. I am so small now, little detective.'], [SISTER, 'I hide, and you seek. Every night, I hide a bit closer.']], () => nightOf(0));
    };
    const nightOf = n => {
        hush(1); const TO = [[0], [1], [0, 3], [1, 3, 2], [2, 0, 4]][n], last = TO[TO.length - 1]; B.where = last;
        const im = (back(ART.night(scene)), K.text(400, 60, `Night ${n + 1}`, '22px')), g = top(), w = words(400); const S = soft ? 105 : 80; w.setText('Two red eyes... Watch where she hides!');
        const watch = () => K.wait(80 + TO.length * S, click, t => { g.clear(); const i = Math.floor((t - 50) / S), u = (t - 50) % S; if (t >= 50 && i < TO.length) { const [, , , , x, y] = HIDE[TO[i]], a = Math.min(1, u / 12, (S - u) / 16); if (a > 0) eyes(g, FR[0] + x, FR[1] + y, 3.2 + n * 0.4, a); if (u === 1) rattle(0.05 + n * 0.012); } });
        const click = () => {
            g.clear(); w.setText('Where is she NOW? Click!'); let done = 0; const zone = K.add(scene.add.zone(400, 205, 580, 330).setInteractive({ useHandCursor: true }), 1486); B.zone = i => [FR[0] + HIDE[i][0], FR[1] + HIDE[i][1]];
            zone.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); if (gamePaused || done) return; const i = HIDE.findIndex(([x, y, r]) => Math.hypot(lx - x, ly - y) < r); if (i < 0) return; if (i === last) { done = 1; Sounds.coin(); w.setText(`Yes! She is ${HIDE[last][3]}.`); } else { done = 200; Sounds.pop(); w.setText('Not there. She laughs very quietly. Watch again!'); } });
            beginFright('bonusHide', t => { if (done && done < 100) { if (done === 1) dread(); eyes(g, FR[0] + HIDE[last][4], FR[1] + HIDE[last][5], 4 + done / 25, 1); if (++done > 90) { endFright(); K.wipe(); if (n < 4) nightOf(n + 1); else under(); } } else if (done >= 200 && ++done > 290) { endFright(); g.clear(); zone.destroy(); watch(); } });
        };
        watch();
    };
    const under = () => {
        back(); const f = cut(art(ART.rattle(scene), 400, 560, 0.85)), L = K.add(scene.add.rectangle(400, 300, 800, 600, 0x020103, 1), 1484), w = words(); w.setText('You look under your bed. Slowly...');
        K.wait(soft ? 260 : 400, () => { K.wipe(); hush(0); talk([[SISTER, 'You found me five times. How clever you are!'], [SISTER, 'But when I hide YOU, nobody will ever find you.'], [player, 'She is gone. I will just close my eyes, only for a moment...']], sitter); }, t => { L.setAlpha(1 - K.ramp(t, 80, 170) * (soft ? 0.4 : 1)); f.setY(560 - K.ramp(t, 90, 240) * 345 + Math.sin(t / 30) * 3); if (t === 120) { dread(); rattle(0.09); } if (t === 200) w.setText(soft ? 'There she is! Hello, spider.' : 'She hangs upside down. And she smiles.'); });
    };

    // ---- 2. The babysitter ----
    let nanny = null;
    const sitter = () => {
        next(2); bePlayer('littleTex', { v: 'amy', rate: 1.2 }); B.night = 0.35; appearIn(scene, 'flat', 3.5, 4.5, 1500); nanny = nanny || addCast('Sitter', 'sitterTex', SIT, 'flat', 5.5, 2.5); put(nanny, 'flat', 5.5, 2.5);
        talk([[null, '(You dream. In your dream, you are little again.)'], [nanny, 'Good evening, dear! I am your babysitter tonight. I am very, very nice.'], [player, 'Hello. Where is my mum?'], [nanny, 'She is out. Come and drink some tea with me!']], () => { let n = 0; goal('🔎 Something is strange. Look at 3 things'); for (const [e, p, s] of [['🧤', [1.5, 4.5], 'Her gloves. There are EIGHT of them.'], ['☕', [4.5, 1.5], 'Her tea. There is a fly in it. She likes it.'], ['🧶', [6.5, 4.5], 'Her knitting. It is not wool. It is a web.']]) addItem('flat', e, () => { caption(s, 200); Sounds.scrape(); if (++n === 3) { goal(''); K.wait(190, shadow); } }, p); });
    };
    const shadow = () => {
        hush(1); back(ART.tea(scene)); const g = top(1484), s = K.who(400, 372, 'sitterTex', 3.4, 1486), w = words(); w.setText('Then you look at her shadow on the wall...');
        K.wait(430, () => { K.wipe(); hush(0); Sounds.ring(); phone(); }, t => {
            const k = K.ramp(t, 60, 330), a = 0.75; g.clear().fillStyle(0x0a0508, a).fillEllipse(400, 170, 80, 92).fillEllipse(400, 270, 120 + 50 * k, 150);
            for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const u = K.ramp(k, i * 0.2, i * 0.2 + 0.4); if (!u) continue; const x = 400 + q * 50, y = 236 + i * 12, x1 = x + q * (70 + i * 22) * u, y1 = y - (120 - i * 26) * u, x2 = x1 + q * (50 + i * 8) * u, y2 = 360; g.lineStyle(13 - i, 0x0a0508, a).lineBetween(x, y, x1, y1).lineBetween(x1, y1, x1 + (x2 - x1) * u, y1 + (y2 - y1) * u); }
            if (t === 110) w.setText('It has two legs. Four legs. Six legs...'); if (t === 270) { dread(); rattle(0.08); w.setText('EIGHT legs.'); } if (t === 340) s.setFrame(3);
        });
    };
    const phone = () => talk([[null, '*Ring ring!* The phone is right next to you.'], [{ name: 'Mum', voice: { v: 'cori', rate: 1.02 } }, 'Hello, darling, it is Mum. I am so sorry, but the babysitter cannot come tonight.'], [player, 'But... then who is in my house?'], [nanny, 'Who is on the phone, dear?']], () => choose('What do you say?', '🤐 "Nobody. Wrong number."', () => run2('That is good. Then nobody will miss you. Ten, nine, eight...'), '📞 "It is my mum!"', () => run2('Oh dear. Then I have to count very fast. Ten, nine, eight...')));
    const run2 = line => talk([[nanny, line]], () => { B.night = 0.6; B.key = 0; appearIn(scene, 'flat', 1.5, 5.5, 300); put(nanny, 'flat', 6.5, 1.5); if (!soft) nanny.sprite.setTint(0x8a7a90); goal('🔑 Get the key. Do not let her touch you!'); B.step = 2; B.items.filter(o => o.t.text === '🔑').forEach(o => o.t.setVisible(false)); addItem('flat', '🔑', () => { B.key = 1; Sounds.keyFound(); goal('🚪 Now run to the door!'); }, [4.5, 5.5]); });
    const caught2 = () => tryAgain(scene, '"There you are, dear!"', () => { appearIn(scene, 'flat', 1.5, 5.5); put(nanny, 'flat', 6.5, 1.5); });

    // ---- 3. Channel 0 ----
    const tv = () => {
        B.step = 0; nanny.here = false; bePlayer('playerTex', MY_VOICE); next(3); B.night = 0.55; appearIn(scene, 'flat', 3.5, 4.5, 1200);
        talk([[player, 'Huh! It was only a dream. I am big again, and I am at home.'], [player, 'But I did not turn on the TV. Why is it on?']], () => channel(3));
    };
    const X0 = 280, Y0 = 86, SW = 240, SH = 180;          // the screen
    const channel = n => {
        hush(1); back(ART.tv(scene)); const g = top(1484), you = K.who(400, 262, 'playerTex', 2.6, 1485).setVisible(false), g2 = top(1486), lab = K.text(400, 58, `Channel ${n}`, '20px'), w = words(396, '22px'); let turn = 0;
        const snow = (a, m = 90) => { for (let i = 0; i < m; i++) g2.fillStyle(i % 2 ? 0xdfe6ea : 0x20242a, a).fillRect(X0 + Math.random() * SW, Y0 + Math.random() * SH, 9, 2); }, lines = () => { for (let y = 0; y < SH; y += 5) g2.fillStyle(0x000000, 0.16).fillRect(X0, Y0 + y, SW, 2); };
        const scr = t => {
            g.clear(); g2.clear(); const sl = Math.floor(t / 7);
            if (n === 3) { g.fillStyle(0x38506a, 1).fillRect(X0, Y0, SW, SH).fillStyle(0x4a6a4a, 1).fillRect(X0, Y0 + 120, SW, 60).fillStyle(0xe8d070, 1).fillCircle(X0 + 60, Y0 + 50, 18).fillStyle(0xd8dce4, 1).fillEllipse(X0 + 150, Y0 + 56, 74, 26); }
            if (n === 2) { g.fillStyle(0x3a1420, 1).fillRect(X0, Y0, SW, SH); for (const x of [70, 120, 170]) { const y = Y0 + 96 + Math.sin(t / 30 + x) * 6; g.lineStyle(1, 0xcfc4b0, 0.7).lineBetween(X0 + x, Y0, X0 + x, y - 20).fillStyle(0xb0a08a, 1).fillCircle(X0 + x, y, 17).fillStyle(0x4a5a4c, 1).fillTriangle(X0 + x, y + 10, X0 + x - 18, y + 62, X0 + x + 18, y + 62).fillStyle(0x0a0708, 1).fillCircle(X0 + x - 6, y, 4).fillCircle(X0 + x + 6, y, 4); } }
            if (n === 1) { g.fillStyle(0x0a0a0e, 1).fillRect(X0, Y0, SW, SH); }
            if (n < 1) {
                g.fillStyle(0x2b3a4a, 1).fillRect(X0, Y0, SW, SH).fillStyle(0x0c1018, 1).fillRect(X0 + 20, Y0 + 20, 46, 54).fillStyle(0x6a4a30, 1).fillRect(X0 + 182, Y0 + 22, 40, 34).fillStyle(0x1a1418, 1).fillRect(X0, Y0 + 140, SW, 40); const u = turn * 0.33, up = 74 * u;
                if (turn) { const hy = Y0 + 124 - up; g.fillStyle(0x060407, 1).fillEllipse(400 + 14, hy, 40, 52).fillRect(400 - 8, hy + 14, 44, 90); for (const q of [-1, 1]) for (let i = 0; i < 2; i++) g.lineStyle(6, 0x060407, 1).lineBetween(414 + q * 14, hy + 30, 414 + q * (54 + i * 18), hy - 4 + i * 16).lineBetween(414 + q * (54 + i * 18), hy - 4 + i * 16, 414 + q * (64 + i * 20), Y0 + 150); eyes(g, 414, hy - 2, 3.4, Math.min(1, (t % 200) / 20)); }
                g.fillStyle(0x4a2a34, 1).fillRect(X0 + 40, Y0 + 104, 160, 62).fillStyle(0x5e3642, 1).fillRect(X0 + 30, Y0 + 118, 20, 50).fillRect(X0 + 190, Y0 + 118, 20, 50); if (turn > 2) for (let q = 0; q < 4; q++) g2.lineStyle(4, 0xa09aa8, 1).lineBetween(426 + q * 5, 176, 420 + q * 5, 206);
            }
            snow(n ? 0.3 : 0.13, n ? 80 : 40); lines();
        };
        you.setVisible(n < 1); if (n === 1) K.text(400, 176, '8', '90px', '#ff8a7a');
        const W = ['This is your living room. And that is YOU.', 'Only a number. And somebody who counts.', 'Little dolls with button eyes. They wave at you.', 'The weather. It will be dark tomorrow. And after that, too.'];
        w.setText(W[n]); if (n === 1) speak(SISTER, 'Ten, nine, eight. Eight. Eight. Eight.'); if (n === 0) dread(); Sounds.noise(0.4, 0.12, 'highpass', 2400);
        if (n) { K.wait(190, () => choose(`Channel ${n}`, '⏬ Next channel', () => { Sounds.click(); channel(n - 1); }, '⏹️ Turn it off', () => { Sounds.pop(); caption('The button does not work. The channel changes on its own...', 130); K.wait(130, () => channel(n - 1), scr); }), scr); B.scr = scr; return; }
        const ask = () => { B.scr = scr; w.setText(''); choose(['Look at the sofa on the TV...', 'Somebody is behind the sofa!', 'It is getting up!', 'Its hand is on your shoulder!'][turn], '👀 Look behind you', () => { if (++turn > 3) { K.wipe(); hush(0); tryAgain(scene, '"Found you!"', () => {}); B.again = () => channel(0); return; } caption('You look behind you. Nobody is there.', 120); Sounds.breath(); K.wait(140, () => { if (turn > 1) dread(); w.setText('But on TV, she is there.'); ask(); }, scr); }, turn ? '🔌 Pull the plug!' : '📺 Keep watching', () => { if (!turn) { turn = 1; dread(); K.wait(110, ask, scr); return; } B.scr = null; off(); }); };
        const off = () => { Sounds.click(); g.clear().fillStyle(0x05070a, 1).fillRect(X0, Y0, SW, SH); g2.clear(); lab.setText(''); you.setTint(0x26303c).setAlpha(1); w.setText('The TV is off. The glass is black, like a mirror.'); K.wait(soft ? 230 : 380, () => { K.wipe(); hush(0); talk([[player, 'She was right behind me, the whole time. But only the TV can see her.'], [player, 'Those dolls had button eyes. I know a shop that sells buttons!']], shop); }, t => { g2.clear(); if (!soft && t > 170) { const a = K.ramp(t, 170, 250); eyes(g2, 432, 132, 5, a); if (t === 180) { dread(); w.setText('In the mirror, she is still there.'); } } }); };
        K.wait(210, ask, scr);
    };

    // ---- 4. The button shop ----
    let sew = null;
    const shop = () => {
        next(4); B.scr = null; B.night = 0.4; appearIn(scene, 'toyshop', 6.5, 5.5, 1200); sew = addCast('Sewing lady', 'sewTex', SEW, 'toyshop', 2.5, 1.5);
        talk([[sew, 'Good evening! Buttons, needles and thread. What can I sew for you?'], [player, 'These dolls look just like the people in our town!'], [sew, 'Of course. I sew one of everybody. Today I am sewing a very nice one.'], [player, 'That one has my hair. And my jacket. That is ME!'], [sew, 'Please stand still. I only need to do the eyes.']], () => thread(0));
    };
    const thread = r => {
        back(ART.shop(scene)); K.add(scene.add.rectangle(400, 205, 580, 330, 0x050306, 0.62), 1483); const g = top(1484), g2 = top(1487), Y = [82, 160, 238, 316], order = Phaser.Utils.Array.Shuffle([0, 1, 2, 3]), dolls = Phaser.Utils.Array.Shuffle(['playerTex', 'partnerTex', 'bossTex', 'kin2']), w = words(400, '18px'), mine = dolls.indexOf('playerTex'), z = 1.5;
        dolls.forEach((k, i) => { K.who(622, Y[i] + 36, k, z, 1486); for (const x of [17, 21]) g2.fillStyle(0x0a0708, 1).fillCircle(622 + (x - 15) * z, Y[i] + 36 - 32.1 * z, 3.6).fillStyle(0xcfc4b0, 1).fillCircle(622 + (x - 15) * z, Y[i] + 36 - 32.1 * z, 1); }); B.thread = order.indexOf(mine);
        const COL = [0xe8dcc8, 0xd8b0b0, 0xb0c8d8, 0xc8d8a8];
        order.forEach((to, i) => { const a = [170, Y[i]], b = [596, Y[to]], n = 60, wob = 26 + r * 26, P = []; const s1 = Math.random() * 6; for (let k = 0; k <= n; k++) { const u = k / n, m = u * u * (3 - 2 * u); P.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * m + Math.sin(u * Math.PI * (2 + r) + s1) * wob * Math.sin(u * Math.PI)]); } g.lineStyle(4, COL[i], 1); for (let k = 0; k < n; k++) g.lineBetween(P[k][0], Phaser.Math.Clamp(P[k][1], 46, 364), P[k + 1][0], Phaser.Math.Clamp(P[k + 1][1], 46, 364)); g.fillStyle(0x6a4a30, 1).fillRect(134, Y[i] - 15, 36, 30).fillStyle(COL[i], 1).fillRect(138, Y[i] - 10, 28, 20); K.text(152, Y[i], `${i + 1}`, '17px', '#1a1210').setStroke('#ffffff', 0); });
        const ask = () => chooseMany(['Which thread goes to YOUR doll?', 'She ties it again! Which one?', 'The last knot. Which one?'][r], [0, 1, 2, 3].map(i => [`✂️ Thread ${i + 1}`, () => { if (i !== B.thread) { Sounds.pop(); dread(); caption('Wrong thread! Follow the line with your finger.', 160); K.wait(160, ask); return; } Sounds.click(); Sounds.coin(); if (r < 2) { caption(['Snip! Your hands are free.', 'Snip! Your feet are free.'][r], 110); K.wait(110, () => thread(r + 1)); } else { K.wipe(); freeDoll(); } }]));
        ask();
    };
    const freeDoll = () => talk([[sew, 'Oh no, what did you do! Now she will be so angry with me.'], [player, 'Who? Who wants a doll of everybody?'], [sew, 'I only sew them. A lady with a lot of legs picks them up at night.'], [sew, 'She takes the doll, and then everybody forgets the person. Even I do.'], [sew, 'There is a bus ticket for you here. And an address: the house with one more room.']], house);

    // ---- 5. One more room ----
    const house = () => {
        next(5); sew.here = false; B.night = 0.3; appearIn(scene, 'hall', 5.5, 5.5, 1200); partner.here = true; standNear(partner);
        talk([[partner, `I came as fast as I could, ${PLAYER_NAME}. What are we looking for?`], [player, 'A room that is only here at night. We have to count the doors upstairs.']], () => count(7, () => talk([[partner, 'Seven. So everything is normal. Now we wait for the night.']], () => { B.night = 0.7; K.open(); K.text(400, 300, 'Midnight', '40px', CREAM); Sounds.boom(); K.wait(150, () => { K.wipe(); count(8, eighth); }); })));
    };
    const count = (n, then) => { back(ART.doors(scene, n)); const ask = () => chooseMany('How many doors are there?', ['6', '7', '8', '9'].map(k => [`🚪 ${k}`, () => { if (+k !== n) { Sounds.pop(); caption('Count them again, one by one!', 120); ask(); return; } Sounds.coin(); K.wipe(); then(); }])); caption(n === 7 ? 'The hallway upstairs, in the evening.' : 'The same hallway, at midnight.', 150); K.wait(120, ask); };
    const eighth = () => {
        dread(); talk([[partner, 'Eight! But there were only seven. Where did that one come from?'], [player, 'It is locked. And there is a light under the door. Shhh, listen!']], () => {
            hush(1); back(); const g = top(1484), w = words(); K.wait(460, () => { K.wipe(); hush(0); talk([[player, 'Who are you? We will get you out!'], [GIRL, 'I do not know my name. Nobody has said it for a hundred years.'], [GIRL, 'The key is on the bus at midnight. But do not fall asleep. They all fell asleep.']], voicemail); }, t => {
                g.clear().fillStyle(0x14080a, 1).fillRect(...FR).fillStyle(0x3a0f14, 1).fillRect(230, 40, 340, 300).fillStyle(0x24090d, 1).fillRect(256, 60, 288, 130).fillRect(256, 210, 288, 110).fillStyle(0xff7a4a, 0.75).fillRect(230, 340, 340, 9).fillStyle(0x080305, 1).fillRect(110, 349, 580, 21); const x = 400 + Math.sin(t / 60) * 60; g.fillStyle(0x080305, 1).fillRect(x - 22, 339, 15, 11).fillRect(x + 8, 339, 15, 11);       // two small feet behind the door
                if (t === 60) w.setText('Two small feet. They walk up and down.'); if (t % 60 === 20 && t < 240) Sounds.step(0.15); if (t === 270) { Sounds.knock(3); w.setText('"Hello? Are you still looking for me?"'); speak(GIRL, 'Hello? Are you still looking for me?'); } if (t === 390) w.setText('"I am very good at hiding. Nobody ever found me."');
            });
        });
    };

    // ---- 6. The voicemail ----
    const voicemail = () => {
        next(6); partner.here = false; B.night = 0.5; appearIn(scene, 'flat', 3.5, 4.5, 1200); let heard = 0;
        const MSG = [['"Hello, this is Suzy. I am calling from tomorrow."', 'Hello, this is Suzy. I am calling from tomorrow.'], ['"Do not open the door for Cody. He is not Cody."', 'Do not open the door for Cody. He is not Cody.'], ['"Stay at home, and count with me. Ten, nine, eight."', 'Stay at home, and count with me. Ten, nine, eight.']];
        const play = () => {
            const g = back(); g.fillStyle(0x0e1016, 1).fillRect(...FR).fillStyle(0x000000, 0.5).fillRoundedRect(306, 52, 200, 312, 22).fillStyle(0x23262f, 1).fillRoundedRect(300, 46, 200, 312, 22).fillStyle(0x0a1420, 1).fillRoundedRect(310, 66, 180, 262, 8); K.text(400, 92, 'VOICEMAIL', '16px', '#9ab0c8'); K.text(400, 122, `from: ${PLAYER_NAME}`, '18px', '#ffffff'); K.text(400, 146, 'tomorrow, 00:08', '14px', '#ff8a7a'); const wave = top(), w = words(400, '20px'); Sounds.click(); hush(1);
            K.wait(630, () => { K.wipe(); hush(0); heard++; Sounds.knock(2); decide(); }, t => { const i = Math.floor((t - 20) / 200), u = (t - 20) % 200; if (i < 3 && u === 1) { w.setText(MSG[i][0]); speak(ME2, MSG[i][1]); } if (i === 2 && u === 90) rattle(0.1); if (i === 2 && u === 150) rattle(0.1); wave.clear(); const bad = i === 2 && u > 90; for (let k = 0; k < 26; k++) wave.fillStyle(bad ? 0xff6a5a : 0x7ad0a0, 1).fillRect(322 + k * 6, 230 - (6 + Math.abs(Math.sin(k * 1.3 + t / 7) * Math.sin(t / 19 + k)) * 44) / 2, 3, 6 + Math.abs(Math.sin(k * 1.3 + t / 7) * Math.sin(t / 19 + k)) * 44); if (bad && u === 92) caption('Did you hear that? Rattle, rattle...', 100); });
        };
        const decide = () => chooseMany(heard > 1 ? 'Is that really your voice?' : `${PARTNER_NAME} knocks at the door!`, [['▶️ Listen again', play], ['🔒 Do not open', () => { Sounds.pop(); talk([[FAR_PARTNER, `${PLAYER_NAME}, the bus comes in five minutes! Please open the door.`], [player, 'My own voice told me not to. But was it really my voice?']], decide); }], ['🚪 Open the door', open6]]);
        talk([[player, 'My phone says that I have one new voicemail. From... myself?']], play);
    };
    const open6 = () => { partner.here = true; standNear(partner); Sounds.creak(0.3); talk([[player, 'The voice said ten, nine, eight. And it RATTLED. That was not me!'], [player, 'It was Rattlegrim. She did not want us to get the bus!'], [partner, `She can copy your voice now? That is so creepy, ${PLAYER_NAME}.`], [partner, 'Quick, there it is. The bus at midnight!']], bus); };

    // ---- 7. The bus at midnight ----
    let driver = null, folk = []; const FOLK = [[2.5, 1.5], [5.5, 1.5], [8.5, 1.5], [4.5, 3.5]];
    const lidTop = scene.add.rectangle(400, 0, 800, 1, 0x050306).setOrigin(0.5, 0).setScrollFactor(0).setDepth(1452).setVisible(false), lidLow = scene.add.rectangle(400, 600, 800, 1, 0x050306).setOrigin(0.5, 1).setScrollFactor(0).setDepth(1452).setVisible(false); bonusBits.push(lidTop, lidLow);
    const rub = bigButton(scene, 400, 535, '👀 Rub your eyes', () => { if (B.step !== 7 || gamePaused || fright || talking.on) return; B.lids = Math.max(0, B.lids - 0.42); Sounds.click(); }, { depth: 1500, w: 320, h: 76 }).setVisible(false); bonusBits.push(rub); B.rub = rub;
    const bus = () => {
        next(7); partner.here = false; B.night = 0.5; B.lids = 0; appearIn(scene, 'bus', 0.5, 2.5, 1200); driver = addCast('Driver', 'driverTex', DRIVER, 'bus', 11.5, 0.5); folk = FOLK.map(([x, y], i) => addCast('Lost' + i, 'lost' + i, [SIT, DRIVER, GIRL.voice, SEW][i], 'bus', x, y));
        talk([[partner.here ? partner : FAR_PARTNER, 'The doors are closed! I am still outside. Be careful!'], [driver, 'Good evening. Sit down, and close your eyes. It is a very long way.'], [player, 'Everybody in here is asleep. And the clock says midnight. Still midnight.'], [player, 'I am so... sleepy. But I must stay awake!']], ride);
    };
    const SAID = ['I only wanted to sleep for one stop. That was years ago.', 'Nobody waits for me at home. They all forgot me.', 'I have a doll with button eyes. It looks like me.', 'You have to find the key! She gave it to the driver.'];
    const ride = () => {
        B.step = 7; B.woke = 0; goal('💤 Wake up 4 people. Do not fall asleep!'); folk.forEach(o => { o.awake = false; }); B.items.filter(o => o.room === 'bus').forEach(o => o.t.setVisible(false));
        FOLK.forEach(([x, y], i) => addItem('bus', '💤', () => { folk[i].awake = true; talk([[folk[i], SAID[i]]], () => { if (++B.woke === 4) getKey(); }); }, [x, y]));
    };
    const getKey = () => {
        B.step = 0; goal(''); B.lids = 0; dread(); const ask = () => choose('What do you say to the driver?', '🛑 "I want to get off!"', () => { Sounds.pop(); talk([[driver, 'Nobody gets off. You have been on this bus for years, my dear.'], [player, 'No, I have not! Look, everybody is awake now.']], ask); }, '8️⃣ "Room number eight, please."', () => { Sounds.keyFound(); talk([[driver, 'Number eight? Nobody has asked me for that stop in a hundred years.'], [driver, 'I was asleep too, I think. Here is the key. Please hurry. She is counting.']], eight); }); ask();
    };
    const asleep = () => { B.lids = 1; tryAgain(scene, 'You have been on this bus for years...', () => { B.lids = 0; appearIn(scene, 'bus', 0.5, 2.5); B.redo = true; }); };

    // ---- 8. The birthday nobody remembers ----
    let girl = null, big = null;
    const CAKE = (g, t, lit, n = 8) => { g.fillStyle(0x3a1a22, 0.5).fillEllipse(400, 322, 250, 40).fillStyle(0xcbb9ae, 1).fillRect(296, 236, 208, 78).fillEllipse(400, 314, 208, 36).fillStyle(0xe4d6ca, 1).fillEllipse(400, 236, 208, 40).fillStyle(0x7a3a48, 1); for (let i = 0; i < 11; i++) g.fillCircle(300 + i * 20, 250 + Math.sin(i / 10 * Math.PI) * 10, 9).fillRect(295 + i * 20, 250, 9, 16 + (i * 13) % 34); for (let i = 0; i < n; i++) { const x = 400 + (i - (n - 1) / 2) * 21, y = 238 + (i % 2) * 7; g.fillStyle(i % 2 ? 0xb0c0d0 : 0xd8b0b8, 1).fillRect(x - 3, y - 36, 6, 36); if (i < lit) { g.fillStyle(0xffb050, 0.13).fillCircle(x, y - 46, 26).fillStyle(0xffa030, 1).fillEllipse(x + Math.sin(t / 11 + i) * 1.5, y - 44, 8, 15).fillStyle(0xfff2b8, 1).fillEllipse(x, y - 41, 4, 7); } else g.fillStyle(0x8a8690, 0.35).fillCircle(x + Math.sin(t / 24 + i) * 3, y - 48, 3); } };
    const eight = () => {
        next(8); driver.here = false; folk.forEach(o => { o.here = false; }); B.night = 0.45; appearIn(scene, 'eight', 5.5, 8.5, 1300); girl = addCast('Girl', 'bdayTex', GIRL.voice, 'eight', 5.5, 2.5);
        talk([[girl, 'You came! You really came! Today is my birthday.'], [girl, 'There is a cake every year. But nobody ever comes, because nobody remembers me.'], [player, 'Then we will have the party now. Look, I light the candles!']], cake8);
    };
    const cake8 = () => {
        hush(1); back(ART.party(scene)); const g = top(1484), g2 = top(1486), w = words(); w.setText('One candle for every person she has hidden.');
        K.wait(560, () => { K.wipe(); hush(0); arrives(); }, t => { g.clear(); g2.clear(); const lit = t < 260 ? Math.min(8, Math.floor(t / 26)) : Math.max(0, 8 - Math.floor((t - 260) / 24)); if (t < 208 && t % 26 === 0) Sounds.pop(); CAKE(g, t, lit); if (t === 262) { Sounds.breath(); w.setText('Somebody else blows them out.'); } const a = K.ramp(t, 440, 480); if (a) { eyes(g2, 400, 130, soft ? 6 : 13, a); if (t === 442) { dread(); rattle(0.1); w.setText('"Happy birthday to YOU."'); } } });
    };
    const HID = [[1.5, 1.5], [10.5, 1.5], [1.5, 8.5], [10.5, 8.5], [10.5, 5.5]];
    const arrives = () => {
        big = big || addRattlegrim('eight', 9.5, 3.5); put(big, 'eight', 9.5, 3.5); big.sprite.setScale(soft ? 1.6 : BIG_SISTER); B.night = 0.6;
        talk([[big, 'You found my very best hiding place. I am SO angry.'], [big, 'I hid all of them. And when I hide somebody, everybody forgets them.'], [player, 'Then I will find them! And I will say it very loud: FOUND YOU!'], [girl, 'They are behind the curtains and in the corners. Run!']], chase8);
    };
    const chase8 = () => {
        B.step = 8; B.found = 0; updateHud(); appearIn(scene, 'eight', 5.5, 8.5, 200); put(big, 'eight', 5.5, 1.5); B.wait = 110; put(girl, 'eight', 11.5, 3.5); goal('👋 Find 5 people. Run from Rattlegrim!'); B.items.filter(o => o.room === 'eight').forEach(o => o.t.setVisible(false)); folk.forEach(o => { o.here = false; });
        HID.forEach(([x, y], i) => addItem('eight', '👀', () => { B.found++; updateHud(); Sounds.coin(); floatText(scene, player.sprite.x, player.sprite.y - 90, 'FOUND YOU!', '#ffd76a'); if (i < 4) put(folk[i], 'eight', x, y); if (B.found === 5) { B.step = 0; goal(''); lock(); } }, [x, y]));
    };
    const lock = () => {
        big.path = []; Sounds.cheer(); talk([[girl, 'You said it! And now I can remember everything. Even my own name!'], [girl, `My name is ${BDAY_NAME}. I am ${BDAY_NAME}!`], [big, 'NO! Do not remember! Stay hidden! Ten! Nine! Eight!'], [player, 'Everybody out of the door, quickly! And now... I turn the key.']], () => {
            K.open(); const g = top(1484), g2 = top(1486), w = words(); Sounds.slam(); K.wait(430, () => { K.wipe(); over(); }, t => { g.clear().fillStyle(0x14080a, 1).fillRect(...FR).fillStyle(0x3a0f14, 1).fillRect(230, 40, 340, 330).fillStyle(0x24090d, 1).fillRect(256, 60, 288, 130).fillRect(256, 214, 288, 130).fillStyle(0xc8a04a, 1).fillCircle(540, 204, 13).fillStyle(0x050203, 1).fillEllipse(400, 204, 30, 38).fillRect(393, 212, 14, 30); g2.clear(); if (t === 10) w.setText('Click. The door is locked.'); if (t === 40) Sounds.click(); if (t === 150) { w.setText('"I can wait. I am very good at counting."'); speak(SISTER, 'I can wait. I am very good at counting.'); } if (t > 120) g2.fillStyle(eyeCol, K.ramp(t, 120, 170)).fillEllipse(400, 203, 17, 21).fillStyle(0x080204, 1).fillEllipse(400 + Math.sin(t / 30) * 3, 203, 4, 17); });
        });
    };
    const over = () => {
        big.here = false; B.night = 0.1; appearIn(scene, 'party', 4.5, 6.5, 1300); girl.here = true; put(girl, 'party', 7.5, 3.5); folk.forEach((o, i) => { put(o, 'party', [1.5, 7.5, 1.5, 7.5][i], [2.5, 5.5, 6.5, 1.5][i]); o.dance = true; }); partner.here = true; standNear(partner); girl.dance = true; Sounds.cheer();
        talk([[partner, `Happy birthday, ${BDAY_NAME}! We have a hundred years of cake to eat.`], [girl, 'Thank you for finding me. This is the best birthday ever!'], ...(soft ? [[player, 'And I will come again next year. I promise!']] : [[player, 'And next year, I will come again. Do not forget me!'], [girl, 'Forget you? That is a funny thing to say...']])], () => { if (soft) { bonusEnd(scene, 'FOUND YOU!', `Everybody is home, and nobody forgets ${BDAY_NAME} again. 🎂\nAnd Rattlegrim is still counting in room eight. 🕷️`); return; } year(); });
    };
    // 😱 / 💀: next year
    const year = () => {
        hush(1); K.open(); K.text(400, 300, 'One year later...', '32px', CREAM); K.wait(180, () => {
            back(ART.party(scene)); const g = top(1484), g2 = top(1486), w = words(430, '26px'), name = K.text(400, 292, '', '24px', '#5a1c28').setStroke('#e4d6ca', 0), H = K.who(196, 420, 'partnerTex', 4, 1485); H.setTint(0xa8a0b0); cut(H);
            K.wait(ultra() ? 1010 : 830, () => { hush(0); bonusEnd(scene, 'NOBODY REMEMBERS', 'There is a door number nine now. 🚪\nAre you still looking for her? 👀'); }, t => {
                g.clear(); g2.clear(); CAKE(g, t, t < 520 ? 9 : Math.max(0, 9 - Math.floor((t - 520) / 22)), 9); if (t === 40) w.setText('There is a new cake. With one more candle.'); if (t === 170) Sounds.scrape(); if (t > 170) name.setText(PLAYER_NAME.toUpperCase().slice(0, Math.floor((t - 150) / 26)));
                if (t === 330) { w.setText(`"${PLAYER_NAME}? Who is ${PLAYER_NAME}?"`); speak(FAR_PARTNER, `${PLAYER_NAME}? Who is ${PLAYER_NAME}? I do not know anybody with that name.`); dread(); } if (t === 540) { w.setText('The candles go out.'); Sounds.breath(); }
                if (t === 710) { w.setText('"Ten. Nine. Eight."'); rattle(0.1); speak(SISTER, 'Ten. Nine. Eight. Now nobody will ever find you.'); } const a = K.ramp(t, 700, 740); if (a) eyes(g2, 400, 130, 14, a);
                if (ultra() && t === 840) { const f = cut(art(ART.rattle(scene), 400, 205, 0.9, 1487)).setAlpha(0); B.face = f; dread(); } if (t > 840 && B.face) B.face.setAlpha(K.ramp(t, 840, 930)).setScale(0.9 + K.ramp(t, 840, 1010) * 0.25);
            });
        });
    };

    B.label = S => B.step === 2 && S.room === 'flat' && S.kind === 'leave' ? (B.key ? '🔑 Open the door' : '🔒 It is locked') : null;
    B.use = () => { if (!B.key) { caption('Locked! Where is the key?', 120); return; } B.step = 0; goal(''); Sounds.keyFound(); tv(); };
    B.shut = () => 'Not now!';
    B.start = { bed, nightOf, under, sitter, shadow, phone, run2, tv, channel, shop, thread, house, count, eighth, voicemail, open6, bus, getKey, eight, cake8, arrives, lock, over, year };       // for the tests
    B.draw = () => {
        if (B.scr && fright && fright.kind === 'bonusChoice') B.scr(B.t); const on = B.step === 7 && player.room === 'bus', h = Math.max(1, B.lids * 300); lidTop.setVisible(B.lids > 0.01).setSize(800, h); lidLow.setVisible(B.lids > 0.01).setSize(800, h).setY(600 - h).setOrigin(0.5, 0); rub.setVisible(on && !fright && !talking.on);
        for (const o of folk) if (o.here && o.room === 'bus' && !o.awake) { o.sprite.y += 5; if (B.t % 90 === 0 && player.room === 'bus') floatText(scene, o.sprite.x, o.sprite.y - 84, 'z', '#b8c8ff'); }
        if (big && big.here && big.room === player.room && B.step === 8 && B.t % 60 === 0) rattle(0.06);
    };
    B.run = () => {
        if (B.again) { const f = B.again; B.again = null; f(); return; } if (B.redo) { B.redo = false; ride(); return; }
        if (B.step === 2) hunt(nanny, soft ? 0.018 : 0.023, caught2);
        if (B.step === 7) { B.lids += (soft ? 0.0009 : ultra() ? 0.0019 : 0.0015); if (B.lids >= 0.97) asleep(); }
        if (B.step === 8) { if (B.wait > 0) B.wait--; else hunt(big, soft ? 0.018 : 0.024, () => tryAgain(scene, '"Now I hide YOU."', () => { chase8(); })); }
    };
    bed();
}
