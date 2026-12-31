// ===========================
// COSTUMES: a whole body for everybody who was only a painted head
// ===========================
// Owner: "some people have legs and costumes but some are bad". The monsters walked about (🎭 Play as and
// bonus 44) as a big head on a black blob. Now each one has a costume of their own, arms, two legs that
// walk and a hand that waves. The heads are still the big painted faces (HFACE, or the silly one on 🙂).
// COSTUMES: one row per character who has `f` or `art` in MASKS (bonus29.js). A NEW ONE NEEDS A ROW HERE.
//   coat / dark = the clothes and their folds, legs, shoes, hand = colours, long = how far down the coat
//   goes (legs start at 206, feet are at 290), wide = how wide it is at the bottom,
//   on(c, P) = what is special, painted over the coat. P = { f, soft, hand: [x, y] the waving hand, other }
// Frames are 200 x 300, the same four as a person: stand, walk A, walk B, wave. No random numbers in here,
// or the clothes tremble when they walk. No blood.

const COS_W = 200, COS_H = 300;
const cosButtons = (c, col, n = 3) => { for (let i = 0; i < n; i++) artOval(c, 100, 168 + i * 18, 4, 4, col); };
const cosBow = (c, col) => { artPoly(c, [[100, 153], [80, 143], [80, 163]], col); artPoly(c, [[100, 153], [120, 143], [120, 163]], col); artOval(c, 100, 153, 5, 6, '#1a1218'); };

const COSTUMES = {
    // the big sister of Skitterbone: a toy in a torn party dress, with a baby's rattle
    'Rattlegrim': { coat: '#6a2438', dark: '#451424', legs: '#cfc4ae', shoes: '#1c1016', hand: '#cfc4ae', long: 246, wide: 52, on: (c, P) => {
        for (let i = 0; i < 6; i++) artPoly(c, [[48 + i * 18, 240], [66 + i * 18, 240], [57 + i * 18, 262]], i % 2 ? '#6a2438' : '#451424');
        artLine(c, [[62, 206], [138, 206]], 8, '#d8a83a'); for (let i = 0; i < 4; i++) artOval(c, 70 + i * 20, 212, 6, 6, '#f0cc62');
        artLine(c, [P.hand, [P.hand[0] + 5, P.hand[1] - 24]], 6, '#d8a83a'); artOval(c, P.hand[0] + 6, P.hand[1] - 32, 13, 13, '#c84a5a'); artLine(c, [[P.hand[0] - 6, P.hand[1] - 32], [P.hand[0] + 18, P.hand[1] - 32]], 4, '#f0e4d0'); } },
    // painted long ago: an old green gown, lace and a golden frame round her neck
    'The Lady': { coat: '#23483e', dark: '#142e28', legs: '#e4dccc', shoes: '#3a1a22', hand: '#e4dccc', long: 258, wide: 58, on: c => {
        artPoly(c, [[88, 190], [112, 190], [126, 258], [74, 258]], '#35695a'); for (let i = 0; i < 9; i++) artOval(c, 46 + i * 13.5, 257, 8, 6, '#d8ccb0'); artLine(c, [[70, 192], [130, 192]], 7, '#c8a04a');
        artPoly(c, [[86, 152], [114, 152], [114, 182], [86, 182]], '#c8a04a'); artPoly(c, [[91, 157], [109, 157], [109, 177], [91, 177]], '#1c1418'); } },
    // the dark itself: a cloak full of small stars that are not stars
    [NINE_NAME]: { coat: '#17132a', dark: '#0b0916', legs: '#1e1936', shoes: '#0d0a18', hand: '#2c2548', long: 240, wide: 54, on: (c, P) => {
        artLine(c, [[70, 150], [100, 164], [130, 150]], 7, '#54468a'); for (const [x, y] of [[74, 186], [122, 180], [98, 204], [66, 224], [132, 222]]) { artOval(c, x, y, 8, 5, '#e8e2d0'); artOval(c, x, y, 3, 4, P.soft ? '#3a2a6a' : '#8a1a2a'); } } },
    // a tailor: waistcoat, measuring tape, and always the scissors
    [TAILOR_NAME]: { coat: '#5a2a3a', dark: '#3a1826', arms: '#e0d8c8', legs: '#26222e', shoes: '#120e14', hand: '#c8bca8', long: 220, wide: 40, on: (c, P) => {
        artPoly(c, [[86, 146], [114, 146], [100, 186]], '#e0d8c8'); for (let i = 0; i < 2; i++) artOval(c, 100, 194 + i * 14, 4, 4, '#d8b04a');
        artLine(c, [[76, 150], [80, 212]], 8, '#e8cc4a'); artLine(c, [[124, 150], [120, 226]], 8, '#e8cc4a'); for (let i = 0; i < 6; i++) { artLine(c, [[75, 158 + i * 9], [81, 158 + i * 9]], 2, '#4a3a1a'); artLine(c, [[119, 158 + i * 10], [126, 158 + i * 10]], 2, '#4a3a1a'); }
        const [x, y] = P.hand; artLine(c, [[x, y], [x + 14, y - 30]], 5, '#c8d0d8'); artLine(c, [[x + 8, y], [x - 6, y - 30]], 5, '#c8d0d8'); artOval(c, x - 2, y + 5, 6, 6, '#8a2a2a'); artOval(c, x + 11, y + 5, 6, 6, '#8a2a2a'); } },
    // the voice thief: a long coat with a voice in every pocket
    [THIEF_NAME]: { coat: '#6a5a40', dark: '#463a28', legs: '#2e2a26', shoes: '#1c1612', hand: '#a89a8e', long: 256, wide: 48, on: c => {
        artLine(c, [[100, 150], [100, 254]], 4, '#463a28'); artPoly(c, [[80, 144], [100, 172], [70, 170]], '#7e6c4e'); artPoly(c, [[120, 144], [100, 172], [130, 170]], '#7e6c4e');
        for (const [x, y] of [[76, 190], [124, 190], [74, 226], [126, 226]]) { artPoly(c, [[x - 14, y - 10], [x + 14, y - 10], [x + 12, y + 14], [x - 12, y + 14]], '#463a28'); artOval(c, x, y, 9, 5, '#b85a5a'); artLine(c, [[x - 8, y], [x + 8, y]], 2, '#2a1014'); } } },
    // the ice cream man: white and pink stripes, bow tie, paper hat colours, a cone for you
    [ICEMAN_NAME]: { coat: '#e4eef2', dark: '#aac0cc', legs: '#5a86a8', shoes: '#24384a', hand: '#a8cfe0', long: 224, wide: 40, on: (c, P) => {
        for (const x of [72, 86, 114, 128]) artLine(c, [[x, 152], [x + (x - 100) * 0.12, 220]], 6, '#e08aa4'); cosButtons(c, '#24384a'); cosBow(c, '#c83a52');
        const [x, y] = P.hand; artPoly(c, [[x - 9, y - 14], [x + 11, y - 14], [x + 1, y + 12]], '#d8a058'); artOval(c, x + 1, y - 20, 12, 11, '#f8d0dc'); artOval(c, x + 1, y - 33, 9, 8, '#c8f0e0'); } },
    'Granny': { coat: '#7a5a9a', dark: '#5a3e78', legs: '#d8b8a0', shoes: '#c85a6a', hand: '#e0bfa6', long: 250, wide: 50, on: (c, P) => {
        artPoly(c, [[56, 206], [144, 206], [150, 250], [50, 250]], '#4a5a7a'); for (let i = 0; i < 4; i++) { const y = 162 + i * 12; for (let x = 66; x < 134; x += 10) artLine(c, [[x, y], [x + 5, y + 5], [x + 10, y]], 3, i % 2 ? '#f0cc62' : '#e8a0b0'); }
        for (const [x, y] of [P.hand, P.other]) artLine(c, [[x - 6, y + 10], [x + 8, y - 26]], 4, '#d8d8e0'); const [x, y] = P.other; artOval(c, x - 2, y + 10, 14, 13, '#c8483c'); artLine(c, [[x - 12, y + 5], [x + 9, y + 14]], 2, '#8a2a24'); artLine(c, [[x - 11, y + 13], [x + 8, y + 3]], 2, '#8a2a24'); } },
    // wooden legs with joints, a red showman's coat, and strings that go UP
    [PUPPET_NAME]: { coat: '#a8283a', dark: '#6e1826', legs: '#a87848', shoes: '#2a1a12', hand: '#a87848', long: 226, wide: 46, under: (c, P) => { for (const [x, y] of [P.hand, P.other]) artLine(c, [[x, y], [x, 0]], 2, '#e8c860'); }, on: (c, P) => {
        artPoly(c, [[84, 146], [116, 146], [100, 200]], '#f0e4c8'); cosBow(c, '#1c1620'); for (const k of [-1, 1]) { for (let i = 0; i < 3; i++) artOval(c, 100 + k * 26, 172 + i * 16, 4, 4, '#f0cc62'); artOval(c, 100 + k * 40, 154, 13, 7, '#f0cc62'); } for (const [x, y] of P.knees) artOval(c, x, y, 9, 9, '#7a5230'); } },
    // the thirteenth hour: black suit, and a clock for a tummy
    [HOUR_NAME]: { coat: '#2c3040', dark: '#191c28', legs: '#22242e', shoes: '#0e0f14', hand: '#b0aea4', long: 232, wide: 44, on: c => {
        artPoly(c, [[88, 146], [112, 146], [100, 166]], '#d8d4c8'); artOval(c, 100, 192, 27, 27, '#c8a04a'); artOval(c, 100, 192, 22, 22, '#f0ead8'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; artOval(c, 100 + Math.cos(a) * 18, 192 + Math.sin(a) * 18, 1.8, 1.8, '#1a1820'); } artLine(c, [[100, 192], [100, 177]], 3, '#1a1820'); artLine(c, [[100, 192], [106, 180]], 4, '#8a1a2a'); } },
    // the hungry house: bricks, windows with light in them, and a front door
    [HOUSE_NAME]: { coat: '#7a3e30', dark: '#4e261e', legs: '#5a4636', shoes: '#2a1e18', hand: '#5a4636', long: 240, wide: 46, on: c => {
        for (let r = 0; r < 7; r++) for (let i = 0; i < 4; i++) { const x = 70 + i * 18 + (r % 2) * 8; artLine(c, [[x, 158 + r * 12], [x + 11, 158 + r * 12]], 3, '#9a5a46'); }
        for (const x of [74, 126]) { artPoly(c, [[x - 10, 170], [x + 10, 170], [x + 10, 194], [x - 10, 194]], '#2a1812'); artPoly(c, [[x - 7, 173], [x + 7, 173], [x + 7, 191], [x - 7, 191]], '#f0b84a'); artLine(c, [[x, 172], [x, 192]], 3, '#2a1812'); } artPoly(c, [[86, 240], [86, 204], [100, 194], [114, 204], [114, 240]], '#24140f'); artOval(c, 109, 222, 3, 3, '#f0cc62'); } },
    // out of the deep: scales, seaweed, a big anchor on a chain, webbed feet
    [BEAST_NAME]: { coat: '#2e5e58', dark: '#1b3d3c', legs: '#3a6e62', shoes: '#4a8a72', hand: '#4a8a72', long: 226, wide: 48, webbed: true, on: c => {
        c.strokeStyle = '#5a9a86'; c.lineWidth = 3; for (let r = 0; r < 5; r++) for (let i = 0; i < 5 - r % 2; i++) { c.beginPath(); c.arc(68 + i * 16 + (r % 2) * 8, 158 + r * 14, 7, 0, Math.PI); c.stroke(); }
        for (const x of [58, 78, 122, 142]) artLine(c, [[x, 216], [x + 5, 232], [x - 3, 246]], 6, '#6a9a3a'); artLine(c, [[70, 150], [100, 176], [130, 150]], 4, '#b0b4b0'); artLine(c, [[100, 176], [100, 206]], 5, '#d0d4d0'); artLine(c, [[86, 196], [92, 206], [100, 209], [108, 206], [114, 196]], 5, '#d0d4d0'); } },
    // the night nurse of 1962: white dress and apron, a red cross, a tray with a bottle
    [NURSE_NAME]: { coat: '#c4d4d8', dark: '#8ea4ac', legs: '#e8eaea', shoes: '#f4f4f0', hand: '#b8b4b0', long: 246, wide: 48, on: (c, P) => {
        artPoly(c, [[82, 156], [118, 156], [126, 240], [74, 240]], '#f4f6f4'); artLine(c, [[66, 202], [134, 202]], 6, '#8ea4ac'); artLine(c, [[100, 166], [100, 188]], 7, '#c83a42'); artLine(c, [[89, 177], [111, 177]], 7, '#c83a42'); artPoly(c, [[82, 146], [118, 146], [100, 160]], '#f4f6f4');
        const [x, y] = P.other; artLine(c, [[x - 18, y + 2], [x + 18, y + 2]], 5, '#a8b0b8'); artPoly(c, [[x - 7, y], [x + 7, y], [x + 7, y - 18], [x - 7, y - 18]], '#6a8a5a'); artLine(c, [[x - 4, y - 21], [x + 4, y - 21]], 5, '#3a2a1a'); } },
    // walks behind you, and is good: a big old coat, a warm scarf, and slippers that make no sound
    [BEHIND_NAME]: { coat: '#4a4238', dark: '#2e2922', legs: '#3a342e', shoes: '#8a6a4a', hand: '#8a8074', long: 258, wide: 48, on: c => {
        artLine(c, [[100, 160], [100, 256]], 4, '#2e2922'); for (let i = 0; i < 3; i++) artOval(c, 108, 184 + i * 20, 5, 5, '#c8a868'); artPoly(c, [[62, 206], [86, 206], [84, 228], [64, 228]], '#6a5a48'); artLine(c, [[64, 150], [100, 160], [136, 150]], 15, '#a85a4a'); artLine(c, [[122, 156], [128, 204]], 13, '#a85a4a'); for (const y of [172, 186]) artLine(c, [[117, y], [134, y - 1]], 4, '#e0a878'); } },
    // so polite, so friendly: a perfect suit, a flower, and a bit too many masks at the belt
    [FRONT_NAME]: { coat: '#8a8478', dark: '#5e5a52', legs: '#6a665c', shoes: '#2a2622', hand: '#d8ccb4', long: 226, wide: 40, on: c => {
        artPoly(c, [[84, 146], [116, 146], [100, 190]], '#f4f0e4'); artPoly(c, [[96, 154], [104, 154], [108, 184], [100, 194], [92, 184]], '#a83a4a'); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; artOval(c, 126 + Math.cos(a) * 6, 168 + Math.sin(a) * 6, 5, 5, '#e85a6a'); } artOval(c, 126, 168, 4, 4, '#f0cc62');
        for (const x of [72, 128]) { artOval(c, x, 214, 11, 14, '#e8dcc4'); artOval(c, x - 4, 211, 2, 3, '#2a1a18'); artOval(c, x + 4, 211, 2, 3, '#2a1a18'); artLine(c, [[x - 5, 219], [x, 222], [x + 5, 219]], 2, '#2a1a18'); } } },
    // Suzy's own fear wears Suzy's own coat ("It has your voice. It has your coat.")
    [FEAR_NAME]: { coat: '#b08a50', dark: '#80622f', legs: '#625c6c', shoes: '#46414e', hand: '#625c6c', long: 214, wide: 44, fluffy: true, on: c => {
        artLine(c, [[100, 150], [100, 212]], 3, '#80622f'); cosButtons(c, '#5a4220'); for (const x of [74, 126]) artLine(c, [[x - 9, 194], [x + 9, 194]], 4, '#80622f'); artPoly(c, [[60, 206], [76, 206], [70, 226]], '#36323c'); artPoly(c, [[112, 208], [126, 208], [120, 224]], '#36323c'); } },
    // lives in the wall: pyjamas cut out of Suzy's wallpaper, and one glove that is hers
    [LODGER_NAME]: { coat: '#8a9a8a', dark: '#64746a', legs: '#8a9a8a', shoes: '#b0aca0', hand: '#b0aca0', long: 220, wide: 38, on: (c, P) => {
        for (const x of [70, 85, 115, 130]) artLine(c, [[x, 152], [x, 218]], 4, '#c8d0b8'); for (const [x, y] of [[78, 168], [122, 176], [80, 200], [124, 206]]) { artOval(c, x, y, 5, 5, '#c87a8a'); artOval(c, x, y, 2, 2, '#f0e0a0'); } cosButtons(c, '#f0ead8'); artPoly(c, [[82, 146], [100, 166], [118, 146]], '#c8d0b8');
        artOval(c, P.hand[0], P.hand[1], 12, 12, '#c83a4a'); artOval(c, P.hand[0] - 9, P.hand[1] - 6, 5, 7, '#c83a4a'); } },
    // only two words, but now they can run after you
    'THE END': { words: true, legs: '#d8a83a', shoes: '#8a2a3a', hand: '#f4f0e4' }
};
// eats mornings: a night sky for a coat, a moon for a buckle, and a very round tummy
COSTUMES[NIGHT_NAME] = { coat: '#202c5e', dark: '#131a3c', legs: '#1a2146', shoes: '#0d1128', hand: '#3a4a8a', long: 238, wide: 60, on: c => {
    artOval(c, 100, 200, 48, 38, '#2b3a78'); for (const [x, y, r] of [[70, 172, 5], [128, 166, 6], [64, 208, 6], [136, 206, 5], [84, 226, 5], [118, 228, 6]]) artPoly(c, Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283 - 1.571, k = i % 2 ? r * 0.45 : r * 1.3; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), '#f0dc8a'); artOval(c, 100, 198, 16, 16, '#f0dc8a'); artOval(c, 107, 193, 14, 14, '#2b3a78'); } };

// the man in the rain: a long wet coat, and yellow boots that he has borrowed; legs of clear water
COSTUMES[RAIN_NAME] = { coat: '#1c2430', dark: '#10151e', legs: '#6a98c0', shoes: '#f0c83a', hand: '#9ab4c8', long: 250, wide: 46, on: (c, P) => {
    artLine(c, [[100, 150], [100, 248]], 3, '#0a0e14'); for (let i = 0; i < 4; i++) artOval(c, 108, 172 + i * 20, 4, 4, '#8aa0b4'); for (const [x, y] of [[68, 184], [84, 222], [126, 196], [136, 230], [74, 246], [118, 246]]) { artOval(c, x, y, 3, 6, '#8ac0f0'); }
    const [x, y] = P.other; artLine(c, [[x, y - 14], [x - 4, y + 56]], 5, '#0a0e14'); artPoly(c, [[x - 11, y + 2], [x + 8, y + 2], [x - 4, y + 58]], '#2a3240'); artLine(c, [[x, y - 14], [x + 8, y - 22], [x + 14, y - 14]], 5, '#8a5a2a'); } };

// One frame of somebody. head = a canvas with the head on it, 460 x 560
function drawCostume(c, S, f, head, soft) {
    const sw = f === 1 ? 15 : f === 2 ? -15 : 0, bob = sw ? 2 : 0, L = S.long || 206, W = S.wide || 40;
    const hand = f === 3 ? [172, 122] : [147 + sw * 0.7, 214], other = [53 - sw * 0.7, 214], feet = [[82 + sw, 290 - (sw > 0 ? 7 : 0)], [118 - sw, 290 - (sw < 0 ? 7 : 0)]], hips = [[84, 204], [116, 204]];
    const P = { f, soft, hand, other, knees: feet.map(([x, y], i) => [(x + hips[i][0]) / 2 + 2, 250]) }; if (S.under) S.under(c, P);
    // legs and shoes (toes to the right, like everybody)
    feet.forEach(([x, y], i) => { artLine(c, [hips[i], P.knees[i], [x, y - 4]], S.fluffy ? 24 : 17, S.legs); if (S.webbed) artPoly(c, [[x - 12, y + 6], [x, y - 10], [x + 26, y - 1], [x + 20, y + 3], [x + 26, y + 7]], S.shoes); else artOval(c, x + 5, y, 17, 9, S.shoes); });
    if (S.words) { artLine(c, [[44, 150], other], 11, S.legs); artLine(c, [[156, 150], [172, f === 3 ? 140 : 180], hand], 11, S.legs); for (const [x, y] of [hand, other]) artOval(c, x, y, 11, 11, S.hand); c.drawImage(head, -5, 12 + bob, 210, 256); return; }
    // the arm behind, the coat with its folds, the arm in front
    const arm = (x, [hx, hy], k) => { artLine(c, [[x, 160], [(x + hx) / 2 + k * 9, (160 + hy) / 2 + 4], [hx, hy - 4]], S.fluffy ? 22 : 17, S.arms || S.dark); artOval(c, hx, hy, 10, 10, S.hand); };
    arm(66, other, -1); arm(134, hand, 1);
    artPoly(c, [[72, 142], [128, 142], [141, 156], [100 + W * 0.86, 196], [100 + W + sw * 0.2, L], [100 - W + sw * 0.2, L], [100 - W * 0.86, 196], [59, 156]], S.coat);
    artPoly(c, [[59, 156], [72, 150], [100 - W * 0.6, 200], [100 - W * 0.72 + sw * 0.2, L], [100 - W + sw * 0.2, L], [100 - W * 0.86, 196]], S.dark);
    if (S.fluffy) for (let i = 0; i < 9; i++) artOval(c, 60 + i * 10, 148 - Math.sin(i / 8 * Math.PI) * 6, 9, 9, S.legs);
    if (S.on) S.on(c, P);
    c.drawImage(head, 33, bob - 2, 134, 163);
}

// The head: out of the painted picture, with a soft edge; on 🙂 the silly one in its own colour
function costumeHead(scene, M, i) {
    const cv = document.createElement('canvas'); cv.width = 460; cv.height = 560; const c = cv.getContext('2d'), tint = maskPic(scene, M, i)[1];
    if (M.n === 'Granny') { c.save(); c.beginPath(); c.ellipse(230, 285, 215, 262, 0, 0, 7); c.clip(); c.drawImage(scene.textures.get(ART.grannyFace(scene)).getSourceImage(), 58, 50, 344, 376, 0, 0, 460, 540); c.restore(); return cv; }
    c.drawImage(scene.textures.get(COSTUMES[M.n].words ? maskPic(scene, M, i)[0] : maskHead(scene, M, i)).getSourceImage(), 0, 0);
    if (tint) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.4; c.fillStyle = '#' + tint.toString(16).padStart(6, '0'); c.fillRect(0, 0, 460, 560); }
    return cv;
}

// Instead of the head on a blob (bonus29.js). Kate has a painted body already: her feet walk now
const blobFig = maskFig;
maskFig = (scene, M, i) => {
    const S = COSTUMES[M.n], k = 'cos' + M.n + (veryScary ? '' : 'Soft'), T = scene.textures; if (T.exists(k)) return k;
    const doll = !S && T.get(blobFig(scene, M, i)).getSourceImage(), w = S ? COS_W : doll.width, h = S ? COS_H : doll.height, t = T.createCanvas(k, w * 4, h), c = t.getContext(), head = S && costumeHead(scene, M, i);
    for (let f = 0; f < 4; f++) {
        c.save(); c.translate(f * w, 0); c.beginPath(); c.rect(0, 0, w, h); c.clip();
        if (S) drawCostume(c, S, f, head, !veryScary); else { const y = Math.round(h * 0.84), half = w / 2; c.drawImage(doll, 0, 0, w, y, 0, 0, w, y); [0, half].forEach((x, n) => { const up = f === n + 1 ? 9 : 0; c.drawImage(doll, x, y + up, half, h - y - up, x, y, half, h - y - up); }); }
        c.restore(); t.add(f, 0, f * w, 0, w, h);
    }
    t.refresh(); t.setFilter(Phaser.Textures.FilterMode.LINEAR); return k;
};

// THE END is words: never mirrored, or it says DNE EHT
const plainFace = faceTowards;
faceTowards = (sprite, dx, dy) => { if (sprite.texture.key.startsWith('cosTHE END')) sprite.setFlipX(false); else plainFace(sprite, dx, dy); };
