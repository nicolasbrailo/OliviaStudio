// ===========================
// HAUNT: the whole game is scary, from the first minute (😱 / 💀 only)
// ===========================
// Owner: "make it super scary because some friends played the game and didnt find
// it scary". Before, the frights only began deep inside the house, and the big face
// was silly. Now, in EVERY chapter (story and bonus):
//  - real jump scares: a big painted face and a loud hit (HFACE, bigJump), by surprise:
//    any time, any face, 8 ways to come (ENTER), at doors and cupboards too. Also when a monster catches you (jumpScare, tryAgain).
//    Options 👻 Jump scares: Off = none of them.
//  - Nocturnine (bonus15.js) follows you: it stands in the dark, and each time you see
//    it more of its eyes are open (STAGES). It may jump after any of them, or not at all.
//  - little things between (CREEPS): steps behind you, long fingers round the edge of
//    the screen, whispers, the lights die, a scare that does not come... or does it?
//  - darker rooms (dark.js), IT says creepier things, a scary face on the title.
// One picture that appears at once and fades slowly: NEVER fast flashing. No blood.
// 🙂 has none of this. New ones: add to CREEPS. The sound of a jump has a limit, it
// must not hurt anybody's ears (friends play with headphones): keep `jolt` as it is.

const STAGES = [2, 5, 9], HAUNT_NUM = { 2: 'Seven...', 5: 'Four...', 9: 'Zero.' };
const SCARY_LINES = ['I can hear your heart. It is so loud.', 'You are breathing too fast, little one.', 'I looked under the bed. You were not there yet.', 'I know this house better than you do.', 'Ready or not, I am already behind you.', 'Keep hiding. I love it when they hide.'], SILLY_LINES = IT_LINES.slice();
let haunt = null, hauntFace = null;

Sounds.jolt = function () {
    if (!this.ready('jolt', 900)) return;
    this.noise(0.75, 0.5, 'bandpass', 1500, 380, 0.006); this.tone(82, 0.8, 'sine', 0.55, 0, 34);
    for (const [f, to] of [[622, 540], [659, 700], [933, 820], [988, 1090]]) this.tone(f, 0.85, 'sawtooth', 0.075, 0, to);
};

// ---- The big faces (460 x 560) ----
const facePaint = (s, key, draw) => paintArt(s, key, 460, 560, (c, w, h) => { draw(c, w, h); });
const HFACE = {
    it: s => facePaint(s, 'hfIt', c => {
        for (let i = 0; i < 170; i++) { const a = artR(-1, 1); artLine(c, [[230 + a * 70, 20], [230 + a * 170, 150], [230 + a * artR(120, 215), artR(340, 540)]], artR(1, 5), i % 3 ? '#070509' : '#17121c'); }
        const g = c.createRadialGradient(205, 170, 20, 230, 260, 290); g.addColorStop(0, '#e6dfd0'); g.addColorStop(0.45, '#a89f92'); g.addColorStop(0.8, '#4c444c'); g.addColorStop(1, '#120e15'); c.fillStyle = g;
        c.beginPath(); c.moveTo(230, 14); c.bezierCurveTo(360, 14, 372, 150, 346, 250); c.bezierCurveTo(332, 330, 330, 540, 230, 546); c.bezierCurveTo(130, 540, 128, 330, 114, 250); c.bezierCurveTo(88, 150, 100, 14, 230, 14); c.fill();
        for (const k of [-1, 1]) { artGlow(c, 230 + k * 84, 340, 74, '14,9,16', 0.85); artGlow(c, 230 + k * 58, 190, 84, '8,4,10', 0.95); artOval(c, 230 + k * 58, 192, 42, 58, '#020103'); artGlow(c, 230 + k * 58, 200, 22, '255,235,210', 0.9); artOval(c, 230 + k * 58, 200, 6, 6, '#fff6e6'); for (let i = 0; i < 5; i++) artLine(c, [[230 + k * (36 + i * 11), 240], [230 + k * (38 + i * 11), artR(280, 400)]], artR(2, 5), 'rgba(6,3,8,.75)'); }
        artGlow(c, 230, 420, 120, '6,3,8', 0.9); c.fillStyle = '#020103'; c.beginPath(); c.moveTo(230, 300); c.bezierCurveTo(296, 306, 300, 470, 230, 522); c.bezierCurveTo(160, 470, 164, 306, 230, 300); c.fill();
        for (let i = 0; i < 9; i++) { const x = 182 + i * 12, d = Math.sin((i + 1) / 10 * Math.PI) * 26; artLine(c, [[x, 334 - d * 0.7], [x + artR(-3, 3), 376 + d * 0.9]], 2.4, 'rgba(176,164,152,.6)'); } artOval(c, 219, 262, 5, 11, '#060307'); artOval(c, 241, 262, 5, 11, '#060307'); artOld(c, 460, 560, 90);
    }),
    // Gnarlthroat (bonus34.js): every animal has given him something. Nothing fits, and there is a mouth in the mouth
    gnarl: s => facePaint(s, 'hfGnarl', c => {
        artGlow(c, 230, 300, 280, '120,110,70', 0.35); for (const k of [-1, 1]) { artLine(c, [[230 + k * 60, 130], [230 + k * 110, 70], [230 + k * 96, 14]], 14, '#6a5a44'); artLine(c, [[230 + k * 108, 72], [230 + k * 170, 40]], 10, '#6a5a44'); } artPoly(c, [[92, 190], [84, 60], [184, 124]], '#1c1614'); artPoly(c, [[280, 120], [356, 30], [372, 190]], '#8a4a22');
        for (let i = 0; i < 1500; i++) { const a = artR(0, 6.3), q = Math.sqrt(Math.random()), x = 230 + Math.cos(a) * 172 * q, y = 306 + Math.sin(a) * 226 * q, L = x < 190 ? ['#1c1614', '#2c2420', '#120e0e'] : x > 280 ? ['#8a4a22', '#6a3418', '#a45c2c'] : ['#5a5048', '#3e3630', '#746858']; artLine(c, [[x, y], [x + artR(-7, 7), y + artR(12, 30)]], artR(2, 6), L[i % 3]); }
        for (const [x, y, r, q, slit] of [[150, 212, 44, '#c8e85a', 1], [306, 196, 56, '#ffb02a', 0], [232, 148, 20, '#e8e4dc', 0], [96, 292, 17, '#ff9a6a', 1], [366, 290, 15, '#e8e4dc', 0]]) { artGlow(c, x, y, r * 1.7, '4,2,4', 0.9); artOval(c, x, y, r, r, q); artOval(c, x, y, slit ? r * 0.18 : r * 0.42, r * (slit ? 0.8 : 0.42), '#050304'); artOval(c, x + r * 0.3, y - r * 0.35, r * 0.13, r * 0.13, '#fff'); }
        artOval(c, 230, 424, 122, 108, '#050203'); artPoly(c, [[196, 274], [264, 274], [232, 352]], '#c8923a'); artLine(c, [[202, 296], [230, 306], [258, 296]], 3, '#6a4414'); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283, x = 230 + Math.cos(a) * 116, y = 424 + Math.sin(a) * 102; artPoly(c, [[x - Math.sin(a) * 14, y + Math.cos(a) * 14], [x + Math.sin(a) * 14, y - Math.cos(a) * 14], [230 + Math.cos(a) * artR(66, 88), 424 + Math.sin(a) * artR(56, 76)]], i % 2 ? '#e0d4b8' : '#b8a888'); }
        artOval(c, 230, 432, 46, 36, '#4a1620'); artOval(c, 230, 432, 32, 22, '#080203'); for (let i = 0; i < 6; i++) artPoly(c, [[204 + i * 9, 416], [212 + i * 9, 416], [208 + i * 9, 430]], '#d8ccb0'); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) artLine(c, [[230 + k * 90, 356 + i * 14], [230 + k * 218, 330 + i * 34]], 2.4, 'rgba(230,224,210,.6)'); artOld(c, 460, 560, 60);
    }),
    // Flickerjaw (bonus35.js): a film camera for a head, and film between the teeth
    reel: s => facePaint(s, 'hfReel', c => {
        artGlow(c, 230, 280, 280, '200,180,130', 0.35); artPoly(c, [[80, 170], [120, 60], [340, 60], [380, 170], [368, 420], [300, 540], [160, 540], [92, 420]], '#2a2622'); for (let i = 0; i < 700; i++) { const x = artR(92, 368), y = artR(66, 520); artLine(c, [[x, y], [x + artR(-3, 3), y + artR(8, 40)]], artR(1, 3), ['rgba(10,8,8,.6)', 'rgba(90,82,70,.35)', 'rgba(60,52,44,.5)'][i % 3]); }
        for (const [x, y] of [[92, 96], [368, 96]]) { artOval(c, x, y, 84, 84, '#14110f'); for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; artOval(c, x + Math.cos(a) * 46, y + Math.sin(a) * 46, 19, 19, '#4a443a'); artOval(c, x + Math.cos(a) * 46, y + Math.sin(a) * 46, 13, 13, '#050404'); } artOval(c, x, y, 12, 12, '#8a7a5a'); }
        artOval(c, 230, 232, 98, 98, '#0c0a0a'); artOval(c, 230, 232, 84, 84, '#5a5246'); artOval(c, 230, 232, 72, 72, '#080606'); artGlow(c, 230, 232, 120, '255,246,200', 0.95); artOval(c, 230, 232, 44, 44, '#fff8dc'); artOval(c, 230, 232, 13, 19, '#120a08'); artOval(c, 208, 208, 10, 8, '#ffffff'); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; artLine(c, [[230 + Math.cos(a) * 50, 232 + Math.sin(a) * 50], [230 + Math.cos(a + 0.5) * 72, 232 + Math.sin(a + 0.5) * 72]], 4, '#1c1814'); }
        artPoly(c, [[104, 370], [356, 370], [330, 512], [130, 512]], '#050304'); for (const [y, d] of [[370, 1], [512, -1]]) { artLine(c, [[104 + (d < 0 ? 24 : 0), y], [356 - (d < 0 ? 24 : 0), y]], 22, '#0c0a0a'); for (let i = 0; i < 11; i++) { const x = 118 + i * 22; artBox(c, x, y - 6, 11, 12, '#d8ccac'); artPoly(c, [[x - 3, y + d * 10], [x + 17, y + d * 10], [x + 7 + artR(-3, 3), y + d * artR(38, 60)]], i % 2 ? '#d8ccac' : '#a89c80'); } }
        artLine(c, [[300, 440], [360, 470], [392, 540], [440, 556]], 20, '#1a1410'); for (let i = 0; i < 6; i++) artBox(c, 306 + i * 20, 446 + i * 16, 7, 7, '#c8b88a'); artOld(c, 460, 560, 80);
    }),
    // Four that belong to nobody, so they may come from the first minute on and spoil no story
    grin: s => facePaint(s, 'hfGrin', c => {
        artGlow(c, 230, 290, 270, '70,60,90', 0.4); artOval(c, 230, 284, 176, 250, '#08060c'); for (let i = 0; i < 160; i++) { const a = artR(0, 6.3); artLine(c, [[230 + Math.cos(a) * 165, 284 + Math.sin(a) * 238], [230 + Math.cos(a) * artR(180, 212), 284 + Math.sin(a) * artR(248, 274)]], artR(2, 5), '#0b0810'); }
        for (const k of [-1, 1]) { artGlow(c, 230 + k * 70, 190, 60, '255,250,230', 0.35); artOval(c, 230 + k * 70, 190, 36, 36, '#f6f0e2'); artOval(c, 230 + k * 66, 192, 6, 6, '#050306'); }
        c.fillStyle = '#e6dcc4'; c.beginPath(); c.moveTo(70, 300); c.quadraticCurveTo(230, 400, 390, 300); c.quadraticCurveTo(370, 500, 230, 506); c.quadraticCurveTo(90, 500, 70, 300); c.fill(); for (let i = 1; i < 14; i++) { const x = 70 + i * 23; artLine(c, [[x, 296], [230 + (x - 230) * 0.8, 510]], 4, '#1a1216'); } artLine(c, [[78, 372], [150, 420], [230, 434], [310, 420], [382, 372]], 5, '#1a1216'); artOld(c, 460, 560, 50);
    }),
    porcelain: s => facePaint(s, 'hfPorcelain', c => {
        for (let i = 0; i < 90; i++) { const a = artR(-1, 1); artLine(c, [[230 + a * 90, 30], [230 + a * 196, 190], [230 + a * 206, artR(360, 540)]], artR(3, 8), i % 2 ? '#1c1014' : '#2c1a1e'); } const g = c.createRadialGradient(195, 220, 20, 230, 290, 230); g.addColorStop(0, '#fbf6f0'); g.addColorStop(0.65, '#d6cbc8'); g.addColorStop(1, '#6a5c64'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 290, 148, 204, 0, 0, 7); c.fill();
        for (const k of [-1, 1]) { artGlow(c, 230 + k * 92, 350, 44, '220,120,130', 0.5); artOval(c, 230 + k * 60, 262, 42, 46, k < 0 ? '#f8f8fa' : '#040206'); } artOval(c, 172, 262, 27, 29, '#4a7aa0'); artOval(c, 172, 262, 14, 15, '#020204'); artOval(c, 182, 250, 6, 6, '#fff'); artGlow(c, 290, 266, 15, '255,240,210', 0.9);
        for (const L of [[[290, 216], [306, 160], [288, 116], [310, 88]], [[306, 160], [346, 170], [366, 214]], [[322, 290], [346, 330], [326, 384], [344, 430]], [[346, 330], [372, 336]], [[262, 238], [236, 200], [246, 160]]]) artLine(c, L, 3.4, '#1c1216'); artOval(c, 230, 398, 40, 9, '#5a2030'); for (const k of [-1, 1]) artLine(c, [[230 + k * 26, 402], [230 + k * 30, 492]], 3, '#3a2a30'); artOval(c, 230, 332, 9, 6, '#b8a8a8'); artOld(c, 460, 560, 50);
    }),
    hair: s => facePaint(s, 'hfHair', c => {
        const g = c.createRadialGradient(230, 250, 20, 230, 290, 240); g.addColorStop(0, '#c4ccca'); g.addColorStop(0.6, '#7a8484'); g.addColorStop(1, '#20262a'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 290, 132, 226, 0, 0, 7); c.fill(); artGlow(c, 274, 246, 62, '4,6,8', 0.95); artOval(c, 274, 246, 37, 31, '#eeeee4'); artOval(c, 268, 252, 13, 13, '#0a0c10'); artOval(c, 272, 247, 3, 3, '#fff');
        artGlow(c, 230, 440, 80, '4,6,8', 0.9); artOval(c, 236, 440, 30, 58, '#020304'); for (let i = 0; i < 210; i++) { const x0 = artR(110, 350), right = x0 > 262, x = right ? artR(322, 420) : artR(40, 236); artLine(c, [[230 + (x0 - 230) * 0.5, 20], [right ? x + 6 : x + 12, artR(140, 230)], [x + artR(-10, 10), artR(410, 556)]], artR(2, 6), ['#040406', '#0b0c10', '#15171d'][i % 3]); } artOld(c, 460, 560, 40);
    }),
    moth: s => facePaint(s, 'hfMoth', c => {
        for (const k of [-1, 1]) for (let i = 0; i < 26; i++) artLine(c, [[230 + k * 40, 90], [230 + k * (70 + i * 3), 20 + i * 3]], 3, '#4a4038'); artGlow(c, 230, 300, 250, '110,90,60', 0.3); for (let i = 0; i < 1100; i++) { const a = artR(0, 6.3), q = Math.sqrt(Math.random()), x = 230 + Math.cos(a) * 160 * q, y = 300 + Math.sin(a) * 214 * q; artLine(c, [[x, y], [x + artR(-5, 5), y + artR(12, 26)]], artR(2, 5), ['#2a231e', '#4a3e34', '#6a5a4a', '#8a7a64'][Math.floor((1 - q) * 3.9)]); }
        for (const k of [-1, 1]) { artGlow(c, 230 + k * 88, 220, 92, '4,2,4', 0.9); artOval(c, 230 + k * 88, 220, 68, 78, '#0a0608'); for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) if (x * x + y * y < 11) artOval(c, 230 + k * 88 + x * 17 + (y & 1) * 8, 220 + y * 20, 6, 7, '#7a2a24'); artOval(c, 230 + k * 74, 190, 10, 13, '#ffd8b0'); }
        artOval(c, 230, 416, 60, 66, '#050304'); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) artLine(c, [[230 + k * 62, 380 + i * 34], [230 + k * 42, 392 + i * 30], [230 + k * 12, 402 + i * 24]], 9 - i * 2, '#a89a80'); artOld(c, 460, 560, 40);
    }),
    lady: s => facePaint(s, 'hfLady', c => { for (const k of [ART.face(s), ART.eyes(s, false), ART.mouth(s, false)]) c.drawImage(s.textures.get(k).getSourceImage(), -160, 10, 774, 560); }),
    rattle: s => facePaint(s, 'hfRattle', c => { c.translate(0, 560); c.scale(1, -1); c.drawImage(s.textures.get(ART.rattle(s)).getSourceImage(), -160, 0, 774, 560); }),
    // Nightgorge (bonus31.js). He is made of night. There are stars in him, and teeth, and something bright far down in his throat
    gorge: s => facePaint(s, 'hfGorge', c => {
        artGlow(c, 230, 290, 290, '40,60,130', 0.5); artOval(c, 230, 285, 176, 262, '#020309'); const g = c.createRadialGradient(200, 160, 20, 230, 290, 270); g.addColorStop(0, '#34406e'); g.addColorStop(0.5, '#141a36'); g.addColorStop(1, '#04050c'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 285, 168, 254, 0, 0, 7); c.fill();
        for (let i = 0; i < 90; i++) { const a = artR(0, 6.28), r = Math.sqrt(Math.random()); artOval(c, 230 + Math.cos(a) * r * 160, 285 + Math.sin(a) * r * 246, artR(0.6, 2), artR(0.6, 2), `rgba(220,228,255,${artR(0.2, 0.9)})`); }
        for (const k of [-1, 1]) { artGlow(c, 230 + k * 70, 170, 74, '0,0,4', 0.95); artPoly(c, [[230 + k * 26, 192], [230 + k * 66, 144], [230 + k * 118, 150], [230 + k * 92, 196]], '#000004'); artGlow(c, 230 + k * 72, 172, 34, '255,214,120', 0.9); artOval(c, 230 + k * 72, 172, 8, 14, '#fff2c0'); artOval(c, 230 + k * 72, 172, 2.6, 12, '#100804'); }
        c.fillStyle = '#000002'; c.beginPath(); c.moveTo(82, 300); c.quadraticCurveTo(230, 260, 378, 300); c.quadraticCurveTo(372, 520, 230, 524); c.quadraticCurveTo(88, 520, 82, 300); c.fill(); artGlow(c, 230, 420, 110, '255,150,50', 0.75); artGlow(c, 230, 428, 44, '255,236,170', 0.95);
        for (let i = 0; i < 15; i++) { const x = 92 + i * 19.7, e = Math.sin(i / 14 * 3.14); artPoly(c, [[x - 9, 300 - e * 20], [x + 9, 300 - e * 20], [x + artR(-3, 3), 340 - e * 12 + artR(0, 34)]], i % 2 ? '#d6d2c4' : '#aeb0b8'); if (i > 1 && i < 13) artPoly(c, [[x - 9, 474 + e * 48], [x + 9, 474 + e * 48], [x + artR(-3, 3), 428 + e * 44 - artR(0, 26)]], i % 2 ? '#c4c0b4' : '#9c9ea8'); } artOld(c, 460, 560, 40);
    }),
    // Weepwell (bonus33.js): a face that the rain has made, under the edge of a black umbrella
    brella: s => facePaint(s, 'hfBrella', c => {
        artGlow(c, 230, 320, 260, '120,160,200', 0.35); const g = c.createRadialGradient(205, 260, 20, 230, 310, 240); g.addColorStop(0, '#cfdce6'); g.addColorStop(0.5, '#7f95a8'); g.addColorStop(1, '#141c26'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 320, 142, 226, 0, 0, 7); c.fill();
        for (let i = 0; i < 46; i++) { const x = artR(96, 364), y = artR(150, 220); artLine(c, [[x, y], [x + artR(-8, 8), y + artR(60, 150)], [x + artR(-12, 12), y + artR(170, 330)]], artR(2, 6), Math.abs(x - 230) < 76 ? 'rgba(20,28,40,.35)' : '#10161f'); }
        for (const k of [-1, 1]) { const x = 230 + k * 58; artGlow(c, x, 286, 72, '4,8,14', 0.98); artOval(c, x, 286, 36, 44, '#020408'); artGlow(c, x, 290, 20, '190,230,255', 0.95); artOval(c, x, 290, 6, 7, '#f4fbff'); for (let i = 0; i < 4; i++) { const q = x - 18 + i * 12; artLine(c, [[q, 318], [q + artR(-4, 4), 400], [q + artR(-6, 6), artR(440, 530)]], artR(3, 7), 'rgba(170,215,250,.6)'); } }
        artGlow(c, 230, 440, 110, '4,8,14', 0.8); artPoly(c, [[130, 398], [180, 424], [230, 430], [282, 424], [332, 396], [300, 476], [230, 500], [162, 476]], '#02050a'); for (let i = 0; i < 14; i++) { const x = 146 + i * 13, d = 1 - Math.abs(x - 230) / 104; artPoly(c, [[x - 5, 408 + d * 20], [x + 5, 408 + d * 20], [x + artR(-2, 2), 424 + d * 48]], i % 2 ? '#c8d8e0' : '#9ab0bc'); } artOval(c, 219, 360, 5, 9, '#0a1018'); artOval(c, 241, 360, 5, 9, '#0a1018');
        artPoly(c, [[-10, 214], [40, 110], [130, 30], [230, 4], [330, 30], [420, 110], [470, 214], [392, 178], [312, 210], [230, 180], [148, 210], [68, 178]], '#0b0d13'); for (const x of [68, 148, 312, 392]) artLine(c, [[230, 6], [230 + (x - 230) * 0.7, 90], [x, x === 68 || x === 392 ? 178 : 210]], 4, '#2a303c'); for (let i = 0; i < 26; i++) { const x = artR(10, 450), y = artR(190, 540); artLine(c, [[x, y], [x - 5, y + artR(14, 34)]], 2, 'rgba(190,220,250,.45)'); } artOld(c, 460, 560, 40);
    }),
    // The shadow tailor (bonus17.js): a top hat, button eyes and a mouth sewn shut
    tailor: s => facePaint(s, 'hfTailor', c => {
        artGlow(c, 230, 300, 270, '60,50,70', 0.5); artOval(c, 230, 320, 142, 222, '#000'); const g = c.createRadialGradient(200, 240, 20, 230, 320, 230); g.addColorStop(0, '#e8e2d2'); g.addColorStop(0.65, '#a39a8c'); g.addColorStop(1, '#2c262e'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 320, 136, 216, 0, 0, 7); c.fill(); artBox(c, 110, 0, 240, 140, '#09080c'); artBox(c, 34, 130, 392, 30, '#09080c'); artBox(c, 110, 100, 240, 26, '#5a2430');
        for (const k of [-1, 1]) { const x = 230 + k * 60; artGlow(c, x, 262, 80, '8,4,10', 0.9); artOval(c, x, 262, 42, 42, '#050305'); artOval(c, x, 262, 34, 34, '#2c2630'); artOval(c, x, 262, 24, 24, '#1a161e'); for (const [a, b] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) artOval(c, x + a, 262 + b, 4, 4, '#000'); artLine(c, [[x - 8, 254], [x + 8, 270]], 3, '#d8d0c0'); artLine(c, [[x + 8, 254], [x - 8, 270]], 3, '#d8d0c0'); artGlow(c, 230 + k * 96, 390, 46, '20,10,18', 0.8); }
        artLine(c, [[230, 290], [218, 350], [236, 356]], 5, '#5a5048'); artLine(c, [[124, 392], [176, 436], [230, 448], [284, 436], [336, 392]], 9, '#16080c'); for (let i = 0; i < 13; i++) { const x = 132 + i * 16.3, y = 398 + Math.sin(i / 12 * Math.PI) * 48; artLine(c, [[x + artR(-3, 3), y - 20], [x + artR(-3, 3), y + 20]], 4, '#16080c'); } artOld(c, 460, 560, 80);
    }),
    // The girl with no face (bonus18.js)
    blank: s => facePaint(s, 'hfBlank', c => {
        for (let i = 0; i < 190; i++) { const a = artR(-1, 1); artLine(c, [[230 + a * 60, 24], [230 + a * 178, 170], [230 + a * artR(150, 220), artR(380, 556)]], artR(2, 6), ['#1c100a', '#33200f', '#0d0704'][i % 3]); }
        artOval(c, 230, 280, 136, 202, '#0a0608'); const g = c.createRadialGradient(195, 210, 20, 230, 280, 215); g.addColorStop(0, '#efe6da'); g.addColorStop(0.6, '#b9aa9b'); g.addColorStop(1, '#2f262a'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 280, 130, 196, 0, 0, 7); c.fill();
        for (const k of [-1, 1]) { artGlow(c, 230 + k * 54, 232, 50, '60,40,44', 0.5); artGlow(c, 230 + k * 92, 350, 60, '20,12,18', 0.6); } artGlow(c, 230, 380, 60, '50,30,36', 0.5); artLine(c, [[230, 262], [224, 318], [238, 322]], 5, 'rgba(90,70,66,.45)'); for (let i = 0; i < 9; i++) { const y = 366 + i * 5; artLine(c, [[186 + i, y], [230, y + 10], [274 - i, y]], 1.5, 'rgba(70,46,48,.35)'); }
        for (let i = 0; i < 90; i++) artLine(c, [[230 + artR(-70, 70), 84], [230 + artR(-116, 116), artR(110, 176)]], artR(2, 5), ['#1c100a', '#33200f'][i % 2]); artOld(c, 460, 560, 70);
    }),
    // The sister without a face, scratched out with a black crayon (bonus19.js)
    scrib: s => facePaint(s, 'hfScrib', c => {
        c.drawImage(s.textures.get(HFACE.blank(s)).getSourceImage(), 0, 0); c.fillStyle = 'rgba(14,12,30,.4)'; c.fillRect(0, 0, 460, 560);
        const swirl = (x, y, r, n, col) => { const P = []; for (let i = 0; i < n; i++) { const a = i * 0.7; P.push([x + Math.cos(a) * r * artR(0.3, 1), y + Math.sin(a) * r * artR(0.3, 1)]); } artLine(c, P, 5, col); };
        for (const k of [-1, 1]) { swirl(230 + k * 58, 226, 50, 70, '#08060a'); swirl(230 + k * 58, 226, 14, 16, '#a02030'); } for (let i = 0; i < 34; i++) artLine(c, [[112 + artR(-8, 8), 350 + artR(-26, 40)], [230, 400 + artR(-30, 56)], [348 + artR(-8, 8), 350 + artR(-26, 40)]], 4, '#08060a'); for (let i = 0; i < 13; i++) artLine(c, [[136 + i * 15.6, 362 + Math.sin(i / 12 * 3.14) * 30], [140 + i * 15.6, 404 + Math.sin(i / 12 * 3.14) * 40]], 6, '#d8ccb8');
    }),
    // The voice thief: no eyes, only mouths (bonus20.js)
    mouths: s => facePaint(s, 'hfMouths', c => {
        artOval(c, 230, 285, 152, 236, '#050406'); const g = c.createRadialGradient(200, 220, 20, 230, 285, 240); g.addColorStop(0, '#c9c2bc'); g.addColorStop(0.6, '#7d757a'); g.addColorStop(1, '#1a161c'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 285, 146, 230, 0, 0, 7); c.fill();
        for (const [x, y, w, h] of [[168, 190, 40, 24], [292, 196, 42, 28], [230, 118, 34, 15], [230, 270, 36, 18], [142, 306, 26, 18], [320, 312, 27, 20], [230, 400, 88, 58]]) { artGlow(c, x, y, w * 1.6, '10,4,8', 0.8); artOval(c, x, y, w, h, '#4a1c26'); artOval(c, x, y, w * 0.86, h * 0.76, '#060204'); const n = Math.round(w / 5); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, e = Math.sqrt(1 - u * u) * h * 0.76, X = x + u * w * 0.84; artLine(c, [[X, y - e], [X, y - e * 0.4]], w / n * 1.1, '#cfc4ae'); artLine(c, [[X, y + e], [X, y + e * 0.45]], w / n * 1.1, '#b3a893'); } } artOld(c, 460, 560, 80);
    }),
    // The ice cream man: frozen, with icicles for teeth (bonus21.js)
    ice: s => facePaint(s, 'hfIce', c => {
        artGlow(c, 230, 300, 280, '120,170,210', 0.4); artOval(c, 230, 300, 146, 224, '#04070c'); const g = c.createRadialGradient(195, 220, 20, 230, 300, 230); g.addColorStop(0, '#f0f8ff'); g.addColorStop(0.55, '#a8c0d4'); g.addColorStop(1, '#22303e'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 300, 140, 218, 0, 0, 7); c.fill(); artPoly(c, [[92, 128], [368, 128], [346, 40], [114, 40]], '#e8dcdc'); artBox(c, 80, 118, 300, 26, '#8a3a4c');
        for (const k of [-1, 1]) { artGlow(c, 230 + k * 56, 232, 66, '4,10,20', 0.95); artOval(c, 230 + k * 56, 234, 36, 32, '#02050a'); artGlow(c, 230 + k * 56, 236, 22, '170,225,255', 0.95); artOval(c, 230 + k * 56, 236, 6, 6, '#fff'); artGlow(c, 230 + k * 96, 330, 50, '30,50,80', 0.7); } artPoly(c, [[220, 262], [240, 262], [246, 312], [230, 338], [214, 312]], '#8aa4ba'); c.fillStyle = '#02040a'; c.beginPath(); c.moveTo(124, 356); c.quadraticCurveTo(230, 392, 336, 356); c.quadraticCurveTo(326, 492, 230, 496); c.quadraticCurveTo(134, 492, 124, 356); c.fill();
        for (let i = 0; i < 13; i++) { const x = 134 + i * 16, y = 360 + Math.sin(i / 12 * 3.14) * 15; artPoly(c, [[x - 7, y], [x + 7, y], [x + artR(-2, 2), y + artR(34, 72)]], i % 2 ? '#d8f0ff' : '#a8cce4'); if (i > 1 && i < 11) artPoly(c, [[x - 6, 488 - Math.abs(i - 6) * 7], [x + 6, 488 - Math.abs(i - 6) * 7], [x, 454 - Math.abs(i - 6) * 5]], '#c0dcf0'); } for (let i = 0; i < 40; i++) { const x = artR(100, 360), y = artR(110, 480); artLine(c, [[x, y], [x + artR(-18, 18), y + artR(-18, 18)]], 1.2, 'rgba(255,255,255,.5)'); } artOld(c, 460, 560, 50);
    }),
    // The puppet man: a wooden face with a jaw that drops (bonus22.js)
    wood: s => facePaint(s, 'hfWood', c => {
        artGlow(c, 230, 290, 280, '150,80,40', 0.35); artOval(c, 230, 285, 150, 222, '#080403'); const g = c.createRadialGradient(190, 200, 20, 230, 290, 240); g.addColorStop(0, '#d8a878'); g.addColorStop(0.55, '#94623a'); g.addColorStop(1, '#241208'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 285, 143, 214, 0, 0, 7); c.fill(); for (let i = 0; i < 34; i++) { const x = artR(100, 360); artLine(c, [[x, artR(90, 260)], [x + artR(-7, 7), artR(280, 470)]], 1.3, 'rgba(40,18,8,.35)'); }
        artBox(c, 122, 20, 216, 92, '#0c0809'); artBox(c, 84, 104, 292, 18, '#0c0809'); artBox(c, 122, 88, 216, 15, '#6a1a24'); for (const k of [-1, 1]) { const x = 230 + k * 58; artOval(c, x, 214, 45, 47, '#120805'); artOval(c, x, 214, 38, 40, '#ece4d4'); artOval(c, x - k * 7, 218, 9, 9, '#050303'); artLine(c, [[x - 44, 154 + k * 12], [x + 44, 154 - k * 12]], 9, '#1a0c06'); artGlow(c, 230 + k * 92, 306, 36, '190,40,30', 0.6); artLine(c, [[230 + k * 74, 318], [230 + k * 66, 486]], 6, '#0a0503'); } artPoly(c, [[230, 226], [252, 298], [208, 298]], '#6a4022');
        artBox(c, 158, 330, 144, 92, '#050202'); for (let i = 0; i < 8; i++) { artBox(c, 161 + i * 17.6, 331, 14, 26, '#e0d4b4'); artBox(c, 161 + i * 17.6, 398, 14, 24, '#c0b490'); } artLine(c, [[284, 110], [262, 150], [292, 176], [274, 200]], 3, '#0a0503'); for (const x of [150, 230, 310]) artLine(c, [[x, 0], [x, 24]], 2.5, '#d8d0c0'); artOld(c, 460, 560, 60);
    }),
    // Mortimer: clocks for eyes, and thirteen teeth (bonus23.js)
    hour: s => facePaint(s, 'hfHour', c => {
        artGlow(c, 230, 300, 280, '120,120,150', 0.35); artOval(c, 230, 310, 136, 232, '#050408'); const g = c.createRadialGradient(200, 230, 20, 230, 310, 240); g.addColorStop(0, '#e4dcd2'); g.addColorStop(0.6, '#8f8788'); g.addColorStop(1, '#1c181e'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 310, 129, 225, 0, 0, 7); c.fill(); artBox(c, 128, 0, 204, 120, '#08070a'); artBox(c, 70, 112, 320, 20, '#08070a');
        for (const k of [-1, 1]) { const x = 230 + k * 56, y = 240; artGlow(c, x, y, 78, '6,4,8', 0.95); artOval(c, x, y, 43, 43, '#8a6a3a'); artOval(c, x, y, 37, 37, '#ece4d0'); for (let i = 0; i < 12; i++) { const a = i * 0.5236; artLine(c, [[x + Math.cos(a) * 29, y + Math.sin(a) * 29], [x + Math.cos(a) * 34, y + Math.sin(a) * 34]], 3, '#1a1214'); } artLine(c, [[x, y], [x + k * 5, y - 27]], 4, '#0a0608'); artLine(c, [[x, y], [x - k * 14, y - 12]], 6, '#0a0608'); artOval(c, x, y, 6, 6, '#7a1018'); artGlow(c, 230 + k * 88, 350, 50, '20,16,24', 0.7); }
        artPoly(c, [[230, 270], [246, 336], [214, 336]], '#5a5254'); c.fillStyle = '#050206'; c.beginPath(); c.moveTo(128, 374); c.quadraticCurveTo(230, 424, 332, 374); c.quadraticCurveTo(312, 494, 230, 498); c.quadraticCurveTo(148, 494, 128, 374); c.fill(); for (let i = 0; i < 13; i++) { const x = 140 + i * 15, y = 380 + Math.sin(i / 12 * 3.14) * 19; artBox(c, x - 6, y, 12, 30 + (i * 7) % 11, i % 2 ? '#ddd2b4' : '#b8ac90'); } for (const y of [160, 172, 184]) artLine(c, [[160, y], [230, y - 6], [300, y]], 2, 'rgba(20,14,18,.5)'); artOld(c, 460, 560, 70);
    }),
    // Ray, who lives behind the wall: long, thin, the colour of dust, half behind torn wallpaper (bonus30.js)
    ray: s => facePaint(s, 'hfRay', c => {
        artGlow(c, 230, 280, 270, '190,185,170', 0.25); const g = c.createLinearGradient(120, 0, 340, 0); g.addColorStop(0, '#3a3834'); g.addColorStop(0.4, '#c4beb0'); g.addColorStop(0.75, '#8d877c'); g.addColorStop(1, '#141312'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 285, 112, 262, 0, 0, 7); c.fill();
        for (let i = 0; i < 90; i++) { const x = artR(135, 325), y = artR(40, 530); artLine(c, [[x, y], [x + artR(-4, 4), y + artR(14, 60)]], 1.2, 'rgba(40,36,32,.28)'); } for (let i = 0; i < 26; i++) artLine(c, [[artR(150, 310), 30], [artR(120, 340), artR(90, 180)]], 2.2, '#4a4640');
        for (const k of [-1, 1]) { const x = 230 + k * 48; artGlow(c, x, 230, 66, '0,0,0', 0.95); artOval(c, x, 230, 34, 46, '#060506'); artOval(c, x, 232, 25, 33, '#ece6d4'); artOval(c, x, 236, 6, 6, '#020202'); artOval(c, x - 9, 218, 4, 4, '#ffffff'); for (let i = 0; i < 6; i++) artLine(c, [[x + (i - 2.5) * 8, 262], [x + (i - 2.5) * 3, 240]], 1, 'rgba(140,40,30,.5)'); }
        artLine(c, [[226, 262], [218, 336], [236, 342]], 4, 'rgba(50,44,40,.7)'); artGlow(c, 230, 412, 96, '20,10,8', 0.8); artPoly(c, [[136, 372], [180, 404], [230, 412], [280, 404], [324, 372], [292, 440], [230, 462], [168, 440]], '#060203'); for (let i = 0; i < 13; i++) { const x = 156 + i * 12.4, d = 1 - Math.abs(x - 230) / 95; artPoly(c, [[x - 5.6, 394 + d * 17], [x + 5.6, 394 + d * 17], [x + 4, 404 + d * 34], [x - 4, 404 + d * 34]], i % 3 ? '#d6ccae' : '#b0a482'); }
        for (const [k, col] of [[-1, '#2c2836'], [1, '#26222f']]) { const P = [[230 + k * 230, 0]]; for (let y = 0; y <= 560; y += 40) P.push([230 + k * (116 + Math.sin(y / 60 + k) * 18 + (y % 80 ? 14 : 0)), y]); P.push([230 + k * 230, 560]); artPoly(c, P, col); for (let y = 20; y < 560; y += 46) artOval(c, 230 + k * 186, y, 6, 10, 'rgba(255,255,255,.07)'); artLine(c, P.slice(1, -1), 4, '#8a8094'); }
        for (let i = 0; i < 4; i++) artLine(c, [[352, 300 + i * 30], [306, 306 + i * 30], [286, 318 + i * 30]], 11, '#a49d90'); artOld(c, 460, 560, 60);
    }),
    // Grizzlewick, Suzy's fear: grey fluff and dust, and a mouth that opens sideways (bonus28.js)
    fear: s => facePaint(s, 'hfFear', c => {
        artGlow(c, 230, 280, 290, '150,160,190', 0.28); for (let i = 0; i < 420; i++) { const a = artR(0, 6.28), r = artR(120, 200), x = 230 + Math.cos(a) * r * 0.86, y = 285 + Math.sin(a) * r * 1.2; artLine(c, [[230 + Math.cos(a) * r * 0.6, 285 + Math.sin(a) * r * 0.9], [x, y], [x + Math.cos(a + 0.5) * artR(10, 50), y + Math.sin(a + 0.5) * artR(10, 60)]], artR(1.5, 5), ['#0c0c12', '#16161e', '#24242e', '#05050a'][i % 4]); }
        artOval(c, 230, 290, 150, 214, '#0d0d13'); for (let i = 0; i < 200; i++) { const x = artR(100, 360), y = artR(100, 480); artLine(c, [[x, y], [x + (x - 230) * 0.14, y + artR(10, 34)]], 1.6, i % 3 ? 'rgba(110,112,130,.35)' : 'rgba(170,172,190,.3)'); }
        const W = y => 74 * Math.sqrt(Math.max(0, 1 - ((y - 330) / 176) ** 2)); for (let y = 154; y <= 506; y += 2) artLine(c, [[230 - W(y), y], [230 + W(y), y]], 3, '#3a0a10'); artOval(c, 230, 336, 40, 130, '#060204'); for (let i = 0; i < 21; i++) { const y = 166 + i * 16.2, q = W(y); for (const m of [-1, 1]) artPoly(c, [[230 + m * (q + 5), y - 7.5], [230 + m * (q + 5), y + 7.5], [230 + m * q * (i % 2 ? 0.16 : 0.34), y + (i % 3) * 3]], i % 2 ? '#e2dcc6' : '#c2baa0'); }
        for (const [k, y, r] of [[-1, 178, 33], [1, 190, 27]]) { const x = 230 + k * 104; artGlow(c, x, y, r * 2.4, '0,0,0', 0.95); artOval(c, x, y, r, r, '#f4f0e2'); artGlow(c, x, y, r, '150,150,120', 0.25); artOval(c, x + k * 3, y + 4, r * 0.24, r * 0.24, '#020202'); artOval(c, x - r * 0.35, y - r * 0.4, 4, 4, '#ffffff'); } artOld(c, 460, 560, 50);
    }),
    // Facewell: a friendly face, much too friendly (bonus27.js)
    front: s => facePaint(s, 'hfFront', c => {
        artGlow(c, 230, 280, 280, '235,220,200', 0.25); const g = c.createRadialGradient(215, 210, 20, 230, 290, 270); g.addColorStop(0, '#f2e6d8'); g.addColorStop(0.55, '#c0aa98'); g.addColorStop(1, '#1e1512'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 285, 188, 252, 0, 0, 7); c.fill();
        for (const k of [-1, 1]) { const x = 230 + k * 108; artGlow(c, x, 200, 70, '40,22,18', 0.8); artOval(c, x, 200, 29, 33, '#f6f1e6'); artOval(c, x - k * 5, 201, 9, 10, '#050303'); artOval(c, x - k * 8, 197, 2.6, 2.6, '#ffffff'); artLine(c, [[x - 38, 150 - k * 4], [x, 136], [x + 38, 150 + k * 4]], 5, '#3a2620'); for (let i = 0; i < 4; i++) artLine(c, [[x + k * 34, 206 + i * 9], [x + k * (58 + i * 3), 200 + i * 16]], 1.6, 'rgba(50,28,22,.6)'); }
        artLine(c, [[222, 250], [218, 300], [236, 304]], 3, 'rgba(60,36,30,.7)'); const Y = x => 432 - Math.pow((x - 230) / 172, 2) * 150, H = x => 58 * Math.sqrt(Math.max(0, 1 - ((x - 230) / 174) ** 2)); for (let x = 56; x <= 404; x += 2) artLine(c, [[x, Y(x) - H(x)], [x, Y(x) + H(x) * 0.8]], 3, '#080303'); for (let i = 0; i < 27; i++) { const x = 64 + i * 12.8, h = H(x); artPoly(c, [[x - 5.6, Y(x) - h], [x + 5.6, Y(x) - h], [x + 4.4, Y(x) - h * 0.12], [x - 4.4, Y(x) - h * 0.12]], i % 3 ? '#ece4cc' : '#d8ceb2'); artPoly(c, [[x - 5.4, Y(x) + h * 0.8], [x + 5.4, Y(x) + h * 0.8], [x + 4, Y(x)], [x - 4, Y(x)]], i % 4 ? '#ddd3b8' : '#c8bda0'); }
        for (const m of [-1, 1]) for (const q of [0, 14]) artLine(c, [[230 + m * (170 + q), 262 - q], [230 + m * (182 + q * 0.4), 300], [230 + m * (170 + q * 0.2), 340 + q]], 2.4, 'rgba(50,28,22,.7)'); artOld(c, 460, 560, 60);
    }),
    // Nurse Hush: a white cap, no eyes, and a finger on her mouth (bonus26.js)
    hush: s => facePaint(s, 'hfHush', c => {
        artGlow(c, 230, 290, 280, '190,220,205', 0.3); artOval(c, 230, 310, 178, 246, '#0a0807'); for (let i = 0; i < 90; i++) { const m = i % 2 ? 1 : -1; artLine(c, [[230 + m * artR(20, 120), artR(90, 160)], [230 + m * artR(130, 172), artR(240, 340)], [230 + m * artR(110, 175), artR(420, 550)]], artR(1, 4), '#171210'); }
        const g = c.createRadialGradient(200, 240, 20, 230, 310, 240); g.addColorStop(0, '#ece6dc'); g.addColorStop(0.6, '#a49c92'); g.addColorStop(1, '#1c1816'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 312, 128, 210, 0, 0, 7); c.fill(); artPoly(c, [[92, 150], [120, 50], [340, 50], [368, 150]], '#e4eae2'); artPoly(c, [[92, 150], [368, 150], [356, 172], [104, 172]], '#b4bcb2'); artBox(c, 220, 66, 20, 66, '#8a1c22'); artBox(c, 197, 89, 66, 20, '#8a1c22');
        for (const k of [-1, 1]) { const x = 230 + k * 54; artGlow(c, x, 268, 62, '30,20,18', 0.95); artOval(c, x, 270, 32, 20, '#b8aea2'); for (let i = 0; i < 6; i++) artLine(c, [[x - 28 + i * 11, 256], [x - 24 + i * 11, 284]], 2.4, '#1a100e'); artLine(c, [[x - 34, 270], [x + 34, 270]], 3, '#2a1a16'); }
        artOval(c, 230, 420, 84, 40, '#050303'); for (let i = 0; i < 12; i++) { const x = 160 + i * 12.7, d = Math.sqrt(Math.max(0, 1 - ((x - 230) / 84) ** 2)) * 36; artPoly(c, [[x - 6, 420 - d], [x + 6, 420 - d], [x, 420 - d + 26]], '#ddd4bc'); artPoly(c, [[x - 6, 420 + d], [x + 6, 420 + d], [x, 420 + d - 24]], '#c4baa2'); } artLine(c, [[236, 558], [232, 480], [230, 340]], 26, '#c4bab0'); artLine(c, [[230, 340], [230, 326]], 16, '#3a2a26'); for (const y of [404, 456]) artLine(c, [[220, y], [243, y]], 2.5, 'rgba(40,24,20,.6)'); artOld(c, 460, 560, 80);
    }),
    // Morgrath, out of the deep: a lamp on a string, and a mouth without an end (bonus25.js)
    deep: s => facePaint(s, 'hfDeep', c => {
        artGlow(c, 230, 70, 210, '210,255,190', 0.5); artOval(c, 230, 350, 226, 210, '#040a0c'); const g = c.createRadialGradient(230, 200, 20, 230, 340, 250); g.addColorStop(0, '#5a7468'); g.addColorStop(0.55, '#26383a'); g.addColorStop(1, '#070d10'); c.fillStyle = g; c.beginPath(); c.ellipse(230, 350, 216, 200, 0, 0, 7); c.fill(); for (let i = 0; i < 120; i++) artOval(c, artR(40, 420), artR(180, 330), artR(2, 7), artR(2, 5), i % 2 ? 'rgba(10,20,20,.5)' : 'rgba(150,180,160,.12)');
        artLine(c, [[230, 190], [196, 140], [204, 96], [230, 72]], 7, '#16211f'); artGlow(c, 230, 62, 70, '235,255,200', 0.9); artOval(c, 230, 62, 27, 27, '#f2ffd8'); for (const k of [-1, 1]) { const x = 230 + k * 112; artGlow(c, x, 256, 74, '0,0,0', 0.9); artOval(c, x, 256, 44, 40, '#d8d8a0'); artOval(c, x, 256, 38, 34, '#ece8c0'); artOval(c, x - k * 5, 260, 9, 9, '#040302'); }
        artOval(c, 230, 410, 186, 116, '#010304'); artOval(c, 230, 430, 96, 62, '#1c0a10'); for (let i = 0; i < 17; i++) { const a = (i + 0.5) / 17 * 3.14, x = 230 - Math.cos(a) * 180, y = 410 - Math.sin(a) * 108, l = artR(50, 108); artPoly(c, [[x - 9, y - 4], [x + 9, y - 4], [x + (230 - x) * 0.12, y + l]], i % 2 ? '#dfe4cc' : '#b4bca4'); const v = 410 + Math.sin(a) * 108; if (i > 1 && i < 15) artPoly(c, [[x - 9, v + 4], [x + 9, v + 4], [x + (230 - x) * 0.16, v - artR(44, 90)]], '#c8ceb4'); } artOld(c, 460, 560, 50);
    }),
    // The hungry house: windows for eyes, a front door full of teeth (bonus24.js)
    house: s => facePaint(s, 'hfHouse', c => {
        artGlow(c, 230, 300, 280, '140,70,60', 0.35); artPoly(c, [[20, 190], [230, 6], [440, 190]], '#0c080e'); artBox(c, 62, 184, 336, 360, '#3e2e38'); for (let y = 196; y < 544; y += 15) artLine(c, [[62, y], [230, y + artR(-3, 3)], [398, y]], 2.4, 'rgba(8,4,8,.55)');
        for (const k of [-1, 1]) { const x = 230 + k * 86; artGlow(c, x, 262, 100, '255,170,60', 0.45); artBox(c, x - 52, 216, 104, 92, '#0c0608'); artBox(c, x - 45, 223, 90, 78, '#f0c060'); artOval(c, x - k * 6, 264, 21, 26, '#3a0a0c'); artOval(c, x - k * 6, 264, 10, 18, '#050203'); artOval(c, x - k * 6 + 6, 252, 4, 5, '#fff'); artPoly(c, [[x - 62, k < 0 ? 196 : 240], [x + 62, k < 0 ? 240 : 196], [x + 62, k < 0 ? 214 : 170], [x - 62, k < 0 ? 170 : 214]], '#0c080e'); }
        artOval(c, 230, 442, 128, 98, '#050203'); artOval(c, 230, 478, 74, 54, '#6a1822'); artLine(c, [[230, 440], [230, 524]], 3, '#3a0a12'); for (let i = 0; i < 11; i++) { const a = (i + 0.5) / 11 * 3.14, x = 230 - Math.cos(a) * 118, y = 442 - Math.sin(a) * 88; artPoly(c, [[x - 13, y - 6], [x + 13, y - 6], [x + (230 - x) * 0.1, y + 40]], i % 2 ? '#d8ccaa' : '#b8aa88'); const v = 442 + Math.sin(a) * 88; if (i > 0 && i < 10) artPoly(c, [[x - 11, v + 4], [x + 11, v + 4], [x + (230 - x) * 0.1, v - 30]], '#a89a7a'); } artOld(c, 460, 560, 90);
    }),
    nine: s => facePaint(s, 'hfNine', c => {
        for (let i = 0; i < 900; i++) { const a = Math.random() * 6.3, r = artR(10, 215); artLine(c, [[230 + Math.cos(a) * r, 280 + Math.sin(a) * r * 1.2], [230 + Math.cos(a) * (r + artR(8, 28)), 280 + Math.sin(a) * (r * 1.2 + artR(8, 28))]], artR(2, 7), ['#030204', '#0a0710', '#191322'][i % 3]); }
        for (const [x, y, r] of NINE_EYES) { const X = 230 + (x - 100) * 4.2, Y = 262 + (y - 105) * 3.7, z = r * 5; artGlow(c, X, Y, z * 1.8, '255,226,206', 0.2); artOval(c, X, Y, z, z * 0.84, '#f0dccc'); for (let i = 0; i < 9; i++) { const a = artR(0, 6.3); artLine(c, [[X + Math.cos(a) * z * 0.95, Y + Math.sin(a) * z * 0.78], [X + Math.cos(a + 0.2) * z * 0.6, Y + Math.sin(a + 0.2) * z * 0.5]], 1, 'rgba(140,40,40,.6)'); } artOval(c, X, Y, z * 0.46, z * 0.46, '#5a1420'); artOval(c, X, Y, z * 0.25, z * 0.25, '#020102'); artOval(c, X + z * 0.17, Y - z * 0.17, z * 0.09, z * 0.09, '#fff'); }
    })
};
const anyFace = () => { const A = Object.keys(HFACE).filter(k => (k !== 'reel' || phase === 'bonus' && bonus.n > 49) && (k !== 'gnarl' || phase === 'bonus' && bonus.n > 48 && !bonus.tale) && (k !== 'brella' || phase === 'bonus' && bonus.n > 47) && (k !== 'gorge' || phase === 'bonus' && bonus.n > 45) && (k !== 'ray' || phase === 'bonus' && bonus.n > 44) && (k !== 'rattle' || phase === 'bonus' || storyDone()) && (k !== 'fear' || phase === 'bonus' && bonus.n > 42) && (k !== 'front' || phase === 'bonus' && bonus.n > 41) && (k !== 'hush' || phase === 'bonus' && bonus.n > 40) && (k !== 'deep' || phase === 'bonus' && bonus.n > 39) && (k !== 'house' || phase === 'bonus' && bonus.n > 38) && (k !== 'hour' || phase === 'bonus' && bonus.n > 37) && (k !== 'wood' || phase === 'bonus' && bonus.n > 36) && (k !== 'ice' || phase === 'bonus' && bonus.n > 35) && (k !== 'mouths' || phase === 'bonus' && bonus.n > 34) && (k !== 'scrib' || phase === 'bonus' && bonus.n > 33) && (k !== 'blank' || phase === 'bonus' && bonus.n > 32) && (k !== 'tailor' || phase === 'bonus' && bonus.n > 31) && (k !== 'lady' || (phase === 'bonus' && bonus.n > 27) || storyDone())); const L = A.filter(k => !haunt.recent.includes(k)); return Phaser.Utils.Array.GetRandom(L.length ? L : A); };
// The face that belongs to this place, or (often) somebody you did not expect
const pickFace = (key, sure = 0.55) => key && Math.random() < sure ? key : anyFace();
// How it comes. Never twice the same way in a row, and all ways once before one comes back
const ENTER = ['zoom', 'left', 'right', 'below', 'above', 'far', 'close', 'corner'];
const showFace = (scene, key, depth, how = null) => {
    const H = haunt; dropFace(); H.recent = [...H.recent, key].slice(-4); if (!H.ways.length) { H.ways = Phaser.Utils.Array.Shuffle(ENTER.slice()); if (H.ways[H.ways.length - 1] === H.way) H.ways.reverse(); }
    H.way = how || H.ways.pop(); hauntFace = scene.add.image(400, 300, HFACE[key](scene)).setScrollFactor(0).setDepth(depth); hauntFace.way = H.way; moveFace(0); return hauntFace;
}, dropFace = () => { if (hauntFace) hauntFace.destroy(); hauntFace = null; };
// t = frames since it appeared: it comes at you with the loud hit, and fades slowly ('far' stands there, small and silent, first)
const moveFace = t => {
    const f = hauntFace; if (!f) return; const W = f.way, far = W === 'far', u = far ? Math.max(0, t - 24) : t, k = Math.min(1, u / 9), e = 1 - Math.pow(1 - k, 3); if (!f.hit && (!far || u > 0)) { f.hit = true; Sounds.jolt(); }
    if (!f.snap && u > 13) { f.snap = true; takePhoto(); }      // for the album (extras.js)
    let z = 0.75 + 0.6 * e, x = 400, y = 300, a = 0; if (far) z = 0.13 + 1.3 * e; else if (W === 'left' || W === 'right') { x += (W === 'left' ? -620 : 620) * (1 - e); a = (W === 'left' ? 14 : -14); } else if (W === 'below') y += 620 * (1 - e); else if (W === 'above') { y -= 620 * (1 - e); a = 180; } else if (W === 'close') { z = 2.3; y = 330; } else if (W === 'corner') { x = 400 - 300 * (1 - e * 0.35); y = 300 + 260 * (1 - e * 0.45); a = 32; }
    f.setScale(z + u * 0.0035).setAngle(a).setPosition(x + Math.sin(u * 0.9) * Math.max(0, 9 - u * 0.2), y + Math.cos(u * 0.7) * Math.max(0, 7 - u * 0.16)).setAlpha(Phaser.Math.Clamp((74 - t) / 28, 0, 1));
};
const FACE_T = 74;

function createHaunt(scene) {
    haunt = { t: 0, creep: 0, stalkT: 0, stage: 0, sinceJump: 0, see: null, lights: 0, fingers: 0, fake: 0, bag: [], recent: [], ways: [], way: null, how: null, next: 0, room: null, looked: false,
        g: scene.add.graphics().setDepth(1312), top: scene.add.graphics().setScrollFactor(0).setDepth(1466), black: scene.add.rectangle(400, 300, 800, 600, 0x000000).setScrollFactor(0).setDepth(1494).setVisible(false),
        body: scene.add.image(0, 0, ART.nine(scene)).setOrigin(0.5, 0.96).setScale(0.5).setVisible(false) };
    hauntReset(); hauntLines();
}
// Frames until a face comes out of nowhere: from half a minute to 4 minutes, you can never count it
const nextJump = () => Math.round((30 + 210 * Math.pow(Math.random(), 1.6)) * 60 * (ultra() ? 0.6 : 1));
function hauntReset() { if (!haunt) return; const H = haunt, q = ultra() ? 0.6 : 1; Object.assign(H, { creep: 60 * 14 * q, stalkT: 60 * 28 * q, stage: 0, see: null, lights: 0, fingers: 0, fake: 0, sinceJump: 0, next: nextJump(), room: null, looked: false }); H.g.clear(); H.top.clear(); H.body.setVisible(false); H.black.setVisible(false); dropFace(); }
function hauntLines() { IT_LINES.splice(0, IT_LINES.length, ...(veryScary ? SCARY_LINES : SILLY_LINES)); IT_VOICE.voice.rate = veryScary ? 0.8 : 0.92; }

const hauntCalm = () => veryScary && canPlay() && !talkQueue.length && !finale && !winT && !player.hidden && !player.search && !visitBusy()
    && (phase === 'bonus' ? !(bonus && (bonus.noHaunt || bonus.n === 30 && bonus.step === 3)) : ['locked', 'away', 'idle', 'walk'].includes(monster.state) && monsterDistance() > 0);      // (the toilet paper monsters may be there: chapter 1 is full of them)
const visitBusy = () => !!copy;

function updateHaunt(scene) {
    const H = haunt;
    if (!H || !veryScary) return;
    updateSeen(scene); updateFingers(); updateLights();
    if (player.search) H.looked = true;
    if (!hauntCalm()) { if (talking.on) H.looked = false; return; }
    H.t++; H.sinceJump++;
    // A door or a cupboard: mostly nothing, but sometimes somebody is there. Not directly after another one
    const door = H.room && H.room !== player.room, rested = H.sinceJump > 60 * (ultra() ? 20 : 35); H.room = player.room;
    if (!H.fake && rested && (door && Math.random() < 0.09 || H.looked && Math.random() < 0.1)) H.fake = Phaser.Math.Between(2, door ? 90 : 25); H.looked = false;
    if (H.fake > 0 && --H.fake === 0) { bigJump(scene, null, 0); return; }
    if (--H.next <= 0) { H.next = nextJump(); if (rested) { bigJump(scene); return; } }
    if (H.see) return;
    if (--H.stalkT <= 0) { stalk(); return; }
    if (--H.creep <= 0) {
        if (!H.bag.length) H.bag = Phaser.Utils.Array.Shuffle(Object.keys(CREEPS));
        H.creep = Phaser.Math.Between(8, 34) * 60 * (ultra() ? 0.6 : 1); const k = H.bag.pop(); H.last = k; CREEPS[k](scene);
    }
}

// ---- Jump scares ----
// quiet = how long it is about silent and dark before it comes (0 = at once). Owner: "make the jumpscares more
// by surprise because after a few jumpscares i know its coming and wich jumpscare it is". So (JUMP_HOW):
//   now    no dark and no silence at all: it is just there       dark   like before, but you never know how long
//   later  it gets dark, the light comes back, "nothing"... and then it comes
//   never  it gets dark, and nothing comes
const JUMP_HOW = ['now', 'now', 'now', 'dark', 'later', 'never'];
function bigJump(scene, key = null, quiet = 50) {
    const H = haunt; H.sinceJump = 0; H.jumps = (H.jumps || 0) + 1; H.see = null; H.lights = 0; H.fingers = 0;
    if (!jumpScaresOn) { Sounds.dread(); return; }
    let how = 'now'; if (quiet) { do how = Phaser.Utils.Array.GetRandom(JUMP_HOW); while (how === H.how && how !== 'now'); } H.how = how;
    const dark = how === 'now' ? 0 : Phaser.Math.Between(25, 150), at = how === 'now' ? 1 : how === 'later' ? dark + Phaser.Math.Between(35, 130) : dark, end = how === 'never' ? dark + 40 : at + FACE_T + 26, face = pickFace(key);
    if (dark && Sounds.ctx) music.hush = Sounds.ctx.currentTime + at / 60 + 3;
    beginFright('haunt', t => {
        const before = !dark ? 0 : t < dark || how === 'dark' ? Math.min(0.9, t / 22) : Math.max(0, 0.9 - (t - dark) / 26), shown = how !== 'never' && t >= at;
        H.black.setVisible(true).setAlpha(shown ? Phaser.Math.Clamp((end - t) / 40, 0, 1) * 0.97 : before);
        if (shown && t === at) showFace(scene, face, 1495);
        if (shown) moveFace(t - at);
        if (t > end) { dropFace(); H.black.setVisible(false); endFright(); }
    });
}
// The old silly face becomes a real one, and it does not wait
const sillyFace = makeFace, sillyJump = jumpScare;
makeFace = (scene, depth) => !veryScary ? sillyFace(scene, depth) : scene.add.image(400, 300, HFACE.it(scene)).setScrollFactor(0).setDepth(depth);
jumpScare = (scene, then) => {
    if (!veryScary || !jumpScaresOn) { sillyJump(scene, then); return; }
    const black = dimScreen(scene, 4400, 1); if (Sounds.ctx) music.hush = Sounds.ctx.currentTime + 3; haunt.sinceJump = 0;
    scene.time.delayedCall(Phaser.Math.Between(40, 1300), () => { showFace(scene, pickFace('it', 0.6), 4401); const o = { t: 0 }; scene.tweens.add({ targets: o, t: FACE_T, duration: 1230, onUpdate: () => moveFace(o.t), onComplete: () => { dropFace(); black.destroy(); then(); } }); });
};
// Caught in a bonus chapter (not where you play the monster, or for a wrong answer)
const calmTry = tryAgain, NO_JUMP = [1, 3, 4, 5, 9, 10, 20, 25], CATCH_FACE = { 2: 'rattle', 13: 'rattle', 14: 'rattle', 28: 'lady', 29: 'rattle', 30: 'nine', 31: 'nine', 32: 'tailor', 33: 'blank', 34: 'scrib', 35: 'mouths', 36: 'ice', 37: 'wood', 38: 'hour', 39: 'house', 40: 'deep', 41: 'hush', 42: 'front', 43: 'fear', 44: 'blank', 45: 'ray', 46: 'gorge', 47: 'rattle', 48: 'brella', 49: 'gnarl', 50: 'reel' };
// A monster you look at in a game: its real face, or on 🙂 a silly, fluffy one
const monsterPic = (s, key) => veryScary ? HFACE[key](s) : facePaint(s, 'hfSilly', c => {
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; artOval(c, 230 + Math.cos(a) * 158, 290 + Math.sin(a) * 200, 34, 34, '#8a78b8'); } artOval(c, 230, 290, 168, 210, '#9a88c8');
    for (const k of [-1, 1]) { artOval(c, 230 + k * 62, 220, 42, 48, '#ffffff'); artOval(c, 230 + k * 54, 228, 17, 20, '#2a2038'); artOval(c, 230 + k * 48, 220, 6, 6, '#ffffff'); artOval(c, 230 + k * 108, 304, 26, 15, '#e89ab8'); } artLine(c, [[150, 340], [178, 372], [230, 386], [282, 372], [310, 340]], 11, '#2a2038'); artPoly(c, [[216, 384], [244, 384], [230, 412]], '#ffffff');
});
// A big face, and THEN the story goes on (for the moment when you think you have won).
// 🙂 or Jump scares off: the story just goes on.
function jumpThen(scene, key, quiet, then) {
    if (!veryScary || !jumpScaresOn) { then(); return; }
    bigJump(scene, key, quiet); const f = fright, r = f.run;
    f.run = t => { r(t); if (fright !== f) then(); };
}
tryAgain = (scene, words, back) => {
    if (bonus && bonus.tale) { calmTry(scene, words, back); return; }      // animal story: Gnarlthroat never does anything to you (the owner's wish)
    if (!veryScary || !jumpScaresOn || !bonus || NO_JUMP.includes(bonus.n)) { calmTry(scene, words, back); return; }
    haunt.sinceJump = 0; if (Math.random() < 0.2) { Sounds.dread(); calmTry(scene, words, back); return; }       // sometimes nobody comes
    const at = Math.random() < 0.5 ? 2 : Phaser.Math.Between(20, 110);
    beginFright('hauntCatch', t => { haunt.black.setVisible(true).setAlpha(t < at ? 1 : 0.97); if (t === at) showFace(scene, pickFace(CATCH_FACE[bonus.n] || 'it'), 1495); if (t >= at) moveFace(t - at); if (t > at + FACE_T) { dropFace(); haunt.black.setVisible(false); endFright(); calmTry(scene, words, back); } });
};

// ---- Nocturnine follows you ----
function stalk() {
    const H = haunt, f = randomFreeTile(player.room, 3.4) || randomFreeTile(player.room, 2.6);
    H.stalkT = Phaser.Math.Between(26, 44) * 60 * (ultra() ? 0.6 : 1); if (!f) return;
    const p = gridToWorld(f.gx, f.gy); H.see = { room: player.room, gx: f.gx, gy: f.gy, x: p.x, y: p.y, t: 0, gone: 0, eyes: STAGES[H.stage] }; H.body.setPosition(p.x, p.y).setDepth(f.d + 0.4);
    if (Sounds.ctx) music.hush = Sounds.ctx.currentTime + 5; Sounds.breath();
}
function updateSeen(scene) {
    const H = haunt, S = H.see; H.g.clear();
    if (!S || player.room !== S.room || titleOpen || runOver) { H.body.setVisible(false); if (S) H.see = null; return; }
    if (fright || talking.on) S.gone = S.gone || 1;
    S.t++; if (S.gone) S.gone++;
    const near = Math.hypot(player.gx - S.gx, player.gy - S.gy) < 2.1, a = Math.min(1, S.t / 40) * (S.gone ? Math.max(0, 1 - S.gone / 22) : 1), z = 0.5;
    H.body.setVisible(true).setAlpha(a * 0.92);
    NINE_EYES.forEach(([x, y, r], i) => { if (i >= S.eyes || i === 3 && bonus && bonus.n === 31) return; const o = Phaser.Math.Clamp((S.t - 40 - i * 16) / 9, 0, 1) * a * ((S.t + i * 53) % 240 < 8 ? 0.1 : 1); if (o <= 0) return; const X = S.x + (x - 100) * z, Y = S.y - (288 - y) * z, q = Math.max(2.6, r * 0.62), b = Math.atan2(player.sprite.y - 30 - Y, player.sprite.x - X); H.g.fillStyle(0xf2e2d2, 0.14).fillCircle(X, Y, q * 2.1).fillStyle(0xf2e2d2, 1).fillEllipse(X, Y, q * 2, q * 1.8 * o).fillStyle(0x2a0810, 1).fillCircle(X + Math.cos(b) * q * 0.35, Y + Math.sin(b) * q * 0.3, q * 0.48); });
    if (S.t % 55 === 0) Sounds.heartbeat(0.32);
    if (S.t === 60) { Sounds.dread(); if (!speechBusy) speak(DARK_VOICE, { 2: 'Seven... I can see you now...', 5: 'Four... I am much closer now...', 9: 'Zero. Now all of my eyes are open.' }[S.eyes]); caption(`"${HAUNT_NUM[S.eyes]}"`, 130); }
    if (!S.gone && (S.t > 60 * 6 || near && S.t > 50)) { S.gone = 1; Sounds.breath(); }
    if (S.gone > 24) { H.see = null; H.body.setVisible(false); const now = Math.random() < [0.15, 0.3, 0.55][H.stage]; H.stage = now ? 0 : (H.stage + 1) % STAGES.length; if (now) { if (hauntCalm()) bigJump(scene, 'nine', 80); else H.fake = Phaser.Math.Between(20, 400); } }
}

// ---- Little things ----
const CREEPS = {
    // Somebody walks behind you, faster and faster, and stops
    steps() { const at = [0, 520, 980, 1370, 1700, 1970, 2190, 2370], s = player.sprite.scene; at.forEach((ms, i) => s.time.delayedCall(ms, () => { if (!gamePaused && !titleOpen && !runOver) Sounds.step(0.18 + i * 0.07); })); s.time.delayedCall(2700, () => { if (hauntCalm()) { Sounds.breath(); caption('Do not turn around.', 130); } }); },
    fingers() { haunt.fingers = 1; Sounds.scrape(); },
    whisper() { if (speechBusy) return; const l = Phaser.Utils.Array.GetRandom(['I am standing right behind you.', 'Your friends said that this is not scary.', 'You should look at the door behind you.', 'Do you know who is breathing next to you?', 'Play a bit longer. We are nearly there.']); speak(DARK_VOICE, l); caption(`"${l}"`, 190); blackDip(130, 0.4); },
    lights() { haunt.lights = 1; Sounds.click(); if (Sounds.ctx) music.hush = Sounds.ctx.currentTime + 6; },
    // It gets very quiet, your heart beats faster... nothing. You breathe out. And THEN
    fake(scene) {
        if (haunt.jumps && haunt.sinceJump < 60 * (ultra() ? 45 : 80)) { CREEPS.lights(); return; }
        if (Sounds.ctx) music.hush = Sounds.ctx.currentTime + 9; let gap = 44, n = 0; const cut = Math.random() < 0.3 ? Phaser.Math.Between(60, 260) : 0;      // sometimes it does not wait until the end
        beginFright('haunt', t => { blackWant = Math.min(0.94, t / 240); if (cut && t === cut) { blackWant = 0; endFright(); bigJump(scene, null, 0); return; } if (t === 1) caption('Shhh. Did you hear that?', 130); if (--n <= 0 && t < 270) { Sounds.heartbeat(0.45); gap = Math.max(17, gap * 0.88); n = gap; } if (t === 300) blackWant = 0; if (t > 300) blackWant = 0; if (t === 330) { caption('...no. It was nothing.', 130); } if (t > 370) { endFright(); if (Math.random() < 0.5) haunt.fake = Phaser.Math.Between(30, 900); } });
    }
};
let dipT = 0, dipA = 0;
function blackDip(frames, a) { dipT = frames; dipA = a; }
function updateLights() {
    const H = haunt;
    if (fright) { H.lights = 0; dipT = 0; return; }
    if (dipT > 0) blackWant = --dipT ? dipA : 0;
    if (!H.lights) return;
    const t = ++H.lights, p = player.sprite; blackWant = t < 300 ? 0.95 : 0;
    if (t === 60) Sounds.step(0.35); if (t === 110) Sounds.step(0.45); if (t === 150) Sounds.breath();
    const o = Phaser.Math.Clamp((t - 170) / 26, 0, 1) * Phaser.Math.Clamp((292 - t) / 8, 0, 1); if (o > 0) for (const k of [-1, 1]) H.g.fillStyle(0xf2e2d2, 0.12).fillCircle(p.x + 34 + k * 9, p.y - 104, 12).fillStyle(0xf2e2d2, 1).fillEllipse(p.x + 34 + k * 9, p.y - 104, 11, 12 * o).fillStyle(0x060204, 1).fillCircle(p.x + 33 + k * 9, p.y - 102, 2.6);
    if (t === 172) Sounds.dread(); if (t > 320) { H.lights = 0; blackWant = 0; }
}
// Long black fingers come round the edge of your screen
function updateFingers() {
    const H = haunt, g = H.top; g.clear(); if (!H.fingers) return;
    const t = ++H.fingers, k = Math.pow(Phaser.Math.Clamp(t / 230, 0, 1), 1.5) * Phaser.Math.Clamp((292 - t) / 12, 0, 1);
    if (t > 292 || runOver || titleOpen) { H.fingers = 0; g.clear(); return; }
    if (t === 90 || t === 170) Sounds.scrape(); if (t === 286) Sounds.slam();
    for (const side of [0, 1]) for (let i = 0; i < 4; i++) { const X = x => side ? 800 - x : x, y = 150 + i * 62 + side * 70, L = (235 - Math.abs(i - 1.4) * 40) * k + Math.sin(t / 16 + i) * 3 * k, P = [[-10, y + 26], [L * 0.5, y - 20 * k], [L, y + 8], [L + 34 * k, y + 44 * k]]; for (const [w, c] of [[38, 0x000000], [31, 0x110d18]]) for (let j = 0; j < 3; j++) g.lineStyle(w - j * 7, c, 1).lineBetween(X(P[j][0]), P[j][1], X(P[j + 1][0]), P[j + 1][1]).fillStyle(c, 1).fillCircle(X(P[j][0]), P[j][1], (w - j * 7) / 2); g.lineStyle(3, 0x5a4e6e, 0.8).lineBetween(X(P[0][0]), P[0][1] - 13, X(P[1][0]), P[1][1] - 11).lineBetween(X(P[1][0]), P[1][1] - 10, X(P[2][0]), P[2][1] - 6); }
}

// ---- Hooks ----
const hauntFrights = updateFrights, hauntStory = resetStory, hauntNext = nextScary;
updateFrights = scene => { hauntFrights(scene); updateHaunt(scene); };
resetStory = scene => { hauntReset(); hauntStory(scene); };
nextScary = () => { hauntNext(); hauntReset(); hauntLines(); const s = player.sprite.scene; if (titleOpen && titleBits[1]) { titleBits[1].destroy(); titleBits[1] = titleFace(s); } };
const titleFace = s => { const f = makeFace(s, 5000).setPosition(400, 330).setAlpha(veryScary ? 0.3 : 0.22); if (veryScary) { f.setScale(1.05); s.tweens.add({ targets: f, scale: 1.16, alpha: 0.5, duration: 5200, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); } return f; };
const hauntTitle = openTitle; openTitle = scene => { hauntTitle(scene); titleBits[1].destroy(); titleBits[1] = titleFace(scene); };
