// ===========================
// THE KEEPER: the adoption centre worker you design
// ===========================
// A designer screen (name, sex, age, personality and looks) saved in
// localStorage 'giveAHomeRehome.keeper'. Opens by itself the first time and
// from the '🧑 Keeper' button. The keeper is drawn in code into a texture
// strip (KEEPER_W x KEEPER_H frames) and walks about whichever room you are
// looking at (one grid axis at a time, like the animals), pets animals,
// chats and does things that fit their personality. Click them to say hi.

const KEEPER_KEY = 'giveAHomeRehome.keeper';
const KEEPER_W = 32, KEEPER_H = 72;
const KEEPER_FRAMES = { stand: 0, walkA: 1, walkB: 2, wave: 3, crouch: 4, cross: 5, sleep: 6, eat: 7 };
const KEEPER_HUNGRY = 60 * 120; // frames (~2 real minutes) until the keeper fancies a snack

const KEEPER_OPTIONS = {
    sex: ['Male', 'Female'],
    personality: ['Cheerful', 'Calm', 'Energetic', 'Shy', 'Funny', 'Grumpy'],
    skin: [0xf6d7c0, 0xe8b896, 0xc68a5e, 0x8d5a3a, 0x5a3a26],
    hair: ['Short', 'Long', 'Ponytail', 'Bun', 'Curly', 'Spiky', 'Buzz', 'Bald'],
    hairColour: [0x2a2420, 0x6a4428, 0xe8c86a, 0xd8743a, 0xb8b8b8, 0xf2f2f2, 0x4a7ad8, 0xe87ab8, 0x8a5ad8],
    shirt: [0x3a9a6a, 0x3a7ad8, 0xd8443a, 0xf2a83a, 0x8a5ad8, 0xe87ab8, 0x2e3a4a, 0xf2f2f2,
        0x1e2a4a, 0x7a7a4a, 0x7a2a3a, 0x2a2a2a, 0x8a8a90,    // + navy, khaki, maroon, black, grey (Leo's wardrobe)
        0xc8302a, 0x5a2a7a, 0xf8e89a, 0xa8d8f0],             // + Santa red, witch purple, pastel yellow, pastel blue (costumes, wardrobe.js)
    outfit: ['Trousers', 'Shorts', 'Skirt', 'Dress'],
    bottoms: [0x2e3a5a, 0x4a4a4a, 0x8a6a42, 0x6a8ad8, 0x2a2a2a, 0xd8c8a8, 0xe87ab8,
        0x9a8a5a, 0x6a6a70, 0x2a3a6a,                          // + khaki, grey, dark denim
        0xc8302a, 0x3a1a4a, 0xa8e0b8,                          // + Santa red, witch purple, pastel green (costumes)
        0xf2c83a],                                             // + jester yellow (April Fools costume)
    glasses: ['None', 'Round', 'Square', 'Sunglasses'],
    beard: ['None', 'Stubble', 'Moustache', 'Beard'],
    look: ['Anime', 'Realistic'],
    top: ['Jacket', 'Hoodie', 'T-shirt', 'Jumper', 'Shirt & tie', 'Football shirt', 'Checked shirt', 'Polo', 'Blazer', 'Puffer jacket', 'Vest'],
    hat: ['None', 'Cap', 'Beret', 'Beanie', 'Bucket hat', 'Witch hat', 'Santa hat', 'Heart band', 'Bunny ears', 'Jester hat']
};
// Costume hats stick up above the head: their textures get extra room on top
const TALL_HATS = ['Witch hat', 'Santa hat', 'Heart band', 'Bunny ears', 'Jester hat'];
const PERSONALITY_INFO = {
    Cheerful: 'Always smiling, waves and says hello',
    Calm: 'Slow and gentle, loves quiet cuddles',
    Energetic: 'Fast and bouncy, always on the go',
    Shy: 'Quiet, keeps to the walls, very gentle',
    Funny: 'Tells jokes and does silly dances',
    Grumpy: 'Grumbles a lot, secretly loves the animals'
};
const KEEPER_LINES = {
    Cheerful: ['What a lovely day!', 'Hello, everyone! 😊', 'I love my job!', '♪ la la la ♪', 'Good morning, sweeties!'],
    Calm: ['Nice and peaceful…', 'Take it easy, friends.', 'Mmm, quiet today.', 'Deep breaths…'],
    Energetic: ["Let's go, let's go!", 'Who wants to play?!', 'Zoom zoom!', 'So much to do!'],
    Shy: ['…hi', 'um… good boy…', '*blushes*', '…hello, little one'],
    Funny: ['What do you call a pile of kittens? A meow-ntain!', "What's a dog's favourite pizza? Pup-peroni!",
        'What do you call a fish with no eyes? A fsh!', 'Why are cats good at video games? Nine lives!'],
    Grumpy: ['Who made this mess?', 'Hmph.', 'Too noisy in here.', "Fine. FINE. I'll give you a pat."]
};
// Away from the animals (town, shop, reception, café, home) she says other
// things: the lines above talk to the animals ("good boy", "sweeties")
const KEEPER_PLACE_LINES = {
    town: ['What a lovely day! ☀️', 'I love this town!', '♪ la la la ♪', 'Ooh, look at that!', 'Nice to get some fresh air 🌳'],
    shop: ['What shall I get…', 'Ooh, cake! 🍰', 'Did I bring my shopping list?', 'Everything looks yummy!'],
    centre: ['Welcome to the adoption centre! 🐾', 'Who will find a home today? 🏡', 'Mmm, I can smell coffee ☕', 'So many forms to fill in!'],
    world: ['Wow, look at this place! 😍', 'I need a photo of this! 📸', 'Wish the animals could see this!', 'I don\'t speak the language… 😅', '♪ la la la ♪'],
    holiday: ['Best holiday ever! 😍', 'I love it here!', 'Wish the animals could see this!', 'No work today! 🥳', '♪ la la la ♪'],
    services: ['Ready to help! 💪', 'Everyone stay safe!', 'What a busy day!', 'I love helping people 😊'],
    home: ['Home sweet home 🏡', 'Ahh, time to relax.', 'What shall we have for dinner?', '♪ la la la ♪']
};
// Where there are no animals to talk to
function keeperAwayFromAnimals(k) {
    const area = areaOf(k.room);
    return KEEPER_PLACE_LINES[area] ? area : null;
}

let keeper = null;          // the keeper in the game
let keeperDesign = null;    // their saved design
let keeperEditor = null;    // the designer screen while open
let keeperButton = null;    // '🧑 Keeper' button (second row)

function randomKeeperDesign() {
    const pick = list => list[Math.floor(Math.random() * list.length)];
    const sex = pick(KEEPER_OPTIONS.sex);
    return {
        name: '', sex, age: 18 + Math.floor(Math.random() * 40),
        personality: pick(KEEPER_OPTIONS.personality),
        skin: Math.floor(Math.random() * KEEPER_OPTIONS.skin.length),
        hair: sex === 'Female' ? pick([1, 2, 3, 4]) : pick([0, 4, 5, 6]),
        hairColour: Math.floor(Math.random() * 6),
        shirt: Math.floor(Math.random() * KEEPER_OPTIONS.shirt.length),
        outfit: sex === 'Female' ? pick([0, 1, 2, 3]) : pick([0, 1]),
        bottoms: Math.floor(Math.random() * KEEPER_OPTIONS.bottoms.length),
        glasses: Math.random() < 0.3 ? 1 + Math.floor(Math.random() * 2) : 0,
        beard: sex === 'Male' && Math.random() < 0.3 ? 1 + Math.floor(Math.random() * 3) : 0,
        look: 0, hat: Math.floor(Math.random() * 3), top: Math.floor(Math.random() * 4)
    };
}

function loadKeeper() {
    try {
        const d = JSON.parse(localStorage.getItem(KEEPER_KEY));
        if (d && d.name) { d.look = d.look || 0; d.hat = d.hat || 0; d.top = d.top || 0; return d; }
    } catch (e) { /* ignore */ }
    return null;
}

function saveKeeper(d) {
    try { localStorage.setItem(KEEPER_KEY, JSON.stringify(d)); } catch (e) { console.warn('Could not save keeper:', e); }
}

// ---------------------------
// Drawing a keeper (pixel rects; s = size of one pixel)
// ---------------------------
// Lighter/darker version of a colour (k < 1 darker, k > 1 lighter)
function keeperShade(c, k) {
    const f = v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)));
    return (f(c >> 16 & 255) << 16) | (f(c >> 8 & 255) << 8) | f(c & 255);
}

// Realistic proportions (head ~1/6 of the height), light from the left:
// every part gets a highlight on its left edge and a shadow on its right.
function drawKeeper(g, ox, oy, s, d, frame) {
    if (typeof REAL_PEOPLE !== 'undefined' && REAL_PEOPLE) return drawKeeperLife(g, ox, oy, s, d, frame);   // lifelike (people.js)
    if (!d.look) return drawKeeperAnime(g, ox, oy, s, d, frame);
    const O = KEEPER_OPTIONS, F = KEEPER_FRAMES;
    const skin = O.skin[d.skin], hairC = O.hairColour[d.hairColour], shirt = O.shirt[d.shirt], bottoms = O.bottoms[d.bottoms];
    const outfit = O.outfit[d.outfit], hair = O.hair[d.hair], female = d.sex === 'Female';
    const line = 0x2e2b27, shoe = 0x4a3426, dark = 0x1e1a17;
    const parts = [], details = [];
    const P = (x, y, w, h, c) => parts.push([x, y, w, h, c]);
    const D = (x, y, w, h, c) => details.push([x, y, w, h, c]);
    const crouch = frame === F.crouch;
    const dy = crouch ? 11 : 0;
    let lA = 0, lB = 0;
    if (frame === F.walkA) { lA = -2; lB = 2; }
    if (frame === F.walkB) { lA = 2; lB = -2; }
    const bareLegs = outfit !== 'Trousers';
    const legCol = bareLegs ? skin : bottoms;

    // Ponytail hangs behind the head
    if (hair === 'Ponytail') P(21, 6 + dy, 3, 15, hairC);
    // Legs and shoes
    if (crouch) {
        P(9, 51, 14, 6, outfit === 'Trousers' || outfit === 'Shorts' ? bottoms : skin); // thighs, knees forward
        P(10, 56, 5, 11, legCol); P(17, 56, 5, 11, legCol);
        P(9, 67, 7, 4, shoe); P(16, 67, 7, 4, shoe);
    } else {
        P(10 + lA, 39, 6, 29, legCol);
        P(16 + lB, 39, 6, 29, legCol);
        P(9 + lA, 67, 7, 4, shoe);
        P(16 + lB, 67, 7, 4, shoe);
    }
    if (outfit === 'Shorts' && !crouch) P(9, 38, 14, 9, bottoms);
    if (outfit === 'Skirt') P(8, 37 + dy, 16, crouch ? 8 : 12, bottoms);
    // Torso (narrower waist for women) / dress
    const sh0 = female ? 9 : 8, shW = female ? 14 : 16;
    if (outfit === 'Dress') { P(sh0, 19 + dy, shW, 16, shirt); P(7, 33 + dy, 18, crouch ? 12 : 18, shirt); }
    else { P(sh0, 19 + dy, shW, 12, shirt); P(female ? 10 : 9, 30 + dy, female ? 12 : 14, 9, shirt); }
    if (outfit === 'Trousers' && !crouch) D(9, 38, 14, 1, keeperShade(bottoms, 0.6)); // belt
    // Arms: short sleeves, then skin
    const sl = sh0 - 4, sr = sh0 + shW;
    const arm = (x, y, len) => {
        const fx = x === sl ? x : x + 1; // forearm on the outer side
        P(x, y, 4, 8, shirt);
        P(fx, y + 8, 3, len - 8, skin);
        P(fx, y + len, 3, 3, keeperShade(skin, 0.92)); // hand
    };
    if (frame === F.wave) {
        arm(sl, 20 + dy, 22);
        P(sr + 1, 8 + dy, 3, 12, skin); P(sr, 13 + dy, 4, 7, shirt); P(sr + 1, 4 + dy, 3, 4, keeperShade(skin, 0.92)); // arm up
    } else if (frame === F.cross) {
        P(sl, 20 + dy, 4, 8, shirt); P(sr, 20 + dy, 4, 8, shirt);
        P(sl + 2, 27 + dy, shW + 4, 4, skin); // folded arms
    } else if (frame === F.eat) {
        arm(sl, 20 + dy, 22);
        P(sr, 20 + dy, 4, 8, shirt); P(sr - 1, 16 + dy, 3, 5, skin); P(sr - 3, 13 + dy, 3, 3, keeperShade(skin, 0.92));
    } else if (crouch) {
        arm(sl, 20 + dy, 15);
        P(sr, 20 + dy, 4, 8, shirt); P(sr + 1, 28 + dy, 3, 8, skin); P(sr + 2, 36 + dy, 3, 3, keeperShade(skin, 0.92));
    } else {
        const sw = frame === F.walkA ? 1 : frame === F.walkB ? -1 : 0;
        arm(sl, 20 + dy + sw, 22);
        arm(sr, 20 + dy - sw, 22);
    }
    // Neck, ears, head
    P(14, 15 + dy, 4, 5, keeperShade(skin, 0.9));
    P(10, 8 + dy, 1, 3, skin); P(21, 8 + dy, 1, 3, skin);
    P(11, 4 + dy, 10, 12, skin);
    // Hair
    const hy = dy, hairD = keeperShade(hairC, 0.7), hairL = keeperShade(hairC, 1.3);
    if (hair === 'Short') { P(10, 2 + hy, 12, 4, hairC); P(10, 5 + hy, 2, 4, hairC); P(20, 5 + hy, 2, 3, hairC); }
    if (hair === 'Long') { P(10, 2 + hy, 12, 4, hairC); P(9, 5 + hy, 3, 19, hairC); P(20, 5 + hy, 3, 19, hairC); }
    if (hair === 'Ponytail') { P(10, 2 + hy, 12, 4, hairC); P(10, 5 + hy, 2, 3, hairC); }
    if (hair === 'Bun') { P(10, 2 + hy, 12, 4, hairC); P(13, -1 + hy, 6, 4, hairC); P(10, 5 + hy, 2, 4, hairC); P(20, 5 + hy, 2, 4, hairC); }
    if (hair === 'Curly') { P(8, 0 + hy, 16, 7, hairC); P(8, 6 + hy, 3, 9, hairC); P(21, 6 + hy, 3, 9, hairC); }
    if (hair === 'Spiky') { P(10, 2 + hy, 12, 3, hairC); P(11, 0 + hy, 2, 3, hairC); P(14, -1 + hy, 2, 4, hairC); P(17, 0 + hy, 2, 3, hairC); P(19, 1 + hy, 2, 2, hairC); }
    if (hair === 'Buzz') { P(11, 3 + hy, 10, 2, hairC); }

    // Silhouette outline, then fills with left light / right shadow
    for (const [x, y, w, h] of parts) { g.fillStyle(line, 1); g.fillRect(ox + (x - 1) * s, oy + (y - 1) * s, (w + 2) * s, (h + 2) * s); }
    for (const [x, y, w, h, c] of parts) {
        g.fillStyle(c, 1); g.fillRect(ox + x * s, oy + y * s, w * s, h * s);
        if (w >= 3) {
            g.fillStyle(keeperShade(c, 1.15), 1); g.fillRect(ox + x * s, oy + y * s, s, h * s);
            g.fillStyle(keeperShade(c, 0.78), 1); g.fillRect(ox + (x + w - 1) * s, oy + y * s, s, h * s);
        }
    }

    // Hair strands and shine
    if (hair !== 'Bald' && hair !== 'Buzz') {
        D(12, 3 + hy, 3, 1, hairL); D(16, 2 + hy, 2, 1, hairL);
        D(14, 4 + hy, 1, 2, hairD); D(18, 4 + hy, 1, 1, hairD);
        if (hair === 'Long') { D(10, 10 + hy, 1, 12, hairD); D(21, 10 + hy, 1, 12, hairD); }
        if (hair === 'Curly') for (const [x, y] of [[9, 2], [12, 1], [16, 1], [20, 2], [9, 9], [22, 9], [9, 12], [22, 12]]) D(x, y + hy, 1, 1, hairL);
    }
    if (hair === 'Bald') D(13, 5 + hy, 3, 1, keeperShade(skin, 1.25));
    // Face
    const fy = dy, p = d.personality;
    const brow = keeperShade(hairC === 0xf2f2f2 ? 0x8a8a8a : hairC, 0.75);
    D(11, 14 + fy, 10, 2, keeperShade(skin, 0.9));             // jaw shadow
    if (p === 'Grumpy') { D(13, 7 + fy, 1, 1, brow); D(14, 8 + fy, 1, 1, brow); D(18, 7 + fy, 1, 1, brow); D(17, 8 + fy, 1, 1, brow); }
    else { D(13, 7 + fy, 2, 1, brow); D(17, 7 + fy, 2, 1, brow); }
    D(13, 9 + fy, 2, 1, 0xffffff); D(17, 9 + fy, 2, 1, 0xffffff);   // eye whites
    D(14, 9 + fy, 1, 1, 0x5a3a24); D(17, 9 + fy, 1, 1, 0x5a3a24);   // irises
    if (female) { D(12, 9 + fy, 1, 1, dark); D(19, 9 + fy, 1, 1, dark); D(13, 8 + fy, 2, 1, dark); D(17, 8 + fy, 2, 1, dark); }
    D(16, 10 + fy, 1, 2, keeperShade(skin, 0.8));                // nose
    const lip = female ? 0xc8545a : keeperShade(skin, 0.72);
    if (p === 'Grumpy') D(15, 13 + fy, 3, 1, lip);
    else if (p === 'Shy') D(15, 13 + fy, 2, 1, lip);
    else { D(15, 13 + fy, 3, 1, lip); D(14, 12 + fy, 1, 1, lip); D(18, 12 + fy, 1, 1, lip); }
    if (p === 'Shy' || p === 'Cheerful' || female) { D(12, 11 + fy, 2, 1, keeperShade(0xf08a8a, 1.1)); D(18, 11 + fy, 2, 1, keeperShade(0xf08a8a, 1.1)); }
    const beard = O.beard[d.beard];
    if (beard === 'Stubble') for (let x = 12; x < 21; x += 2) { D(x, 14 + fy, 1, 1, hairD); D(x + 1, 15 + fy, 1, 1, hairD); }
    if (beard === 'Moustache') D(14, 12 + fy, 5, 1, hairC);
    if (beard === 'Beard') { D(11, 11 + fy, 10, 5, hairC); D(12, 16 + fy, 8, 1, hairC); D(15, 13 + fy, 3, 1, 0x9a4a4a); D(13, 12 + fy, 1, 3, hairD); }
    const glasses = O.glasses[d.glasses];
    if (glasses !== 'None') {
        const gc = glasses === 'Sunglasses' ? dark : 0x3a3a3a;
        if (glasses === 'Sunglasses') { D(12, 8 + fy, 4, 3, gc); D(16, 8 + fy, 4, 3, gc); D(13, 8 + fy, 1, 1, 0x6a6a7a); D(17, 8 + fy, 1, 1, 0x6a6a7a); }
        else {
            for (const x of [12, 17]) { D(x, 8 + fy, 4, 1, gc); D(x, 10 + fy, 4, 1, gc); D(x, 8 + fy, 1, 3, gc); D(x + 3, 8 + fy, 1, 3, gc); }
            if (glasses === 'Round') for (const [x, y] of [[12, 8], [15, 10], [17, 8], [20, 10]]) D(x, y + fy, 1, 1, skin);
            D(16, 9 + fy, 1, 1, gc);
        }
    }
    // Uniform: polo collar, buttons, name badge with a paw
    if (outfit !== 'Dress' || true) {
        const cl = keeperShade(shirt, 1.3);
        D(13, 19 + dy, 2, 2, cl); D(17, 19 + dy, 2, 2, cl);
        D(15, 19 + dy, 2, 3, keeperShade(skin, 0.9));
        D(16, 22 + dy, 1, 1, keeperShade(shirt, 0.6)); D(16, 24 + dy, 1, 1, keeperShade(shirt, 0.6));
    }
    if (frame !== F.cross) { D(19, 23 + dy, 3, 2, 0xffffff); D(20, 23 + dy, 1, 1, 0xd8443a); }
    // Shoe soles and knee/fold shading
    if (!crouch) { D(9 + lA, 70, 7, 1, 0x241a14); D(16 + lB, 70, 7, 1, 0x241a14); }
    if (outfit === 'Dress' || outfit === 'Skirt') D(8, (outfit === 'Dress' ? 50 : 48) + dy - (crouch ? 6 : 0), 16, 1, keeperShade(outfit === 'Dress' ? shirt : bottoms, 0.7));
    if (frame === F.sleep) { D(13, 8 + fy, 6, 2, skin); D(13, 9 + fy, 2, 1, dark); D(17, 9 + fy, 2, 1, dark); }
    for (const [x, y, w, h, c] of details) { g.fillStyle(c, 1); g.fillRect(ox + x * s, oy + y * s, w * s, h * s); }
}

// Anime "trainer" look (the default): big head and eyes with shine, lots of
// hair with bangs, a cropped jacket over a tee, chunky sneakers, shoulder bag.
const KEEPER_EYES = [0x6a4428, 0x7a5030, 0x3a8ad8, 0x3a9a5a, 0x5a6a8a, 0x5a9ad8, 0x3a6ad8, 0xd85a9a, 0x8a5ad8];
function drawKeeperAnime(g, ox, oy, s, d, frame) {
    const O = KEEPER_OPTIONS, F = KEEPER_FRAMES;
    const skin = O.skin[d.skin], hairC = O.hairColour[d.hairColour], jacket = O.shirt[d.shirt], bottoms = O.bottoms[d.bottoms];
    const outfit = O.outfit[d.outfit], hair = O.hair[d.hair], female = d.sex === 'Female', hat = O.hat[d.hat || 0];
    const line = 0x2e2b27, dark = 0x1e1a17, white = 0xf6f6f2;
    const tee = jacket === 0xf2f2f2 ? 0x2e3a4a : white;
    const parts = [], details = [];
    const P = (x, y, w, h, c) => parts.push([x, y, w, h, c]);
    const D = (x, y, w, h, c) => details.push([x, y, w, h, c]);
    const crouch = frame === F.crouch, dy = crouch ? 11 : 0;
    let lA = 0, lB = 0;
    if (frame === F.walkA) { lA = -2; lB = 2; }
    if (frame === F.walkB) { lA = 2; lB = -2; }
    const legCol = outfit === 'Trousers' ? bottoms : skin;
    const costume = d.costume || null, cSh0 = female ? 10 : 9, cShW = female ? 12 : 14;
    // Halloween cape (behind everything)
    if (costume === 'witch' || costume === 'wizard') { P(cSh0 - 3, 21 + dy, cShW + 6, crouch ? 22 : 30, 0x2a1a3a); }

    if (hair === 'Ponytail') P(22, 3 + dy, 4, 16, hairC);             // high ponytail
    if (hair === 'Long') { P(7, 7 + dy, 3, 22, hairC); P(22, 7 + dy, 3, 22, hairC); }
    // Legs + sneakers
    const shoe = (x, y) => { P(x, y, 7, 5, white); D(x + 1, y + 2, 5, 1, jacket); D(x, y + 4, 7, 1, 0x9a9a9a); };
    if (crouch) {
        P(10, 50, 12, 6, outfit === 'Trousers' || outfit === 'Shorts' ? bottoms : skin);
        P(11, 55, 5, 11, legCol); P(16, 55, 5, 11, legCol);
        shoe(10, 66); shoe(16, 66);
    } else {
        P(11 + lA, 38, 5, 29, legCol); P(16 + lB, 38, 5, 29, legCol);
        shoe(10 + lA, 66); shoe(16 + lB, 66);
        if (outfit !== 'Trousers') { D(11 + lA, 60, 5, 2, white); D(16 + lB, 60, 5, 2, white); } // socks
    }
    if (outfit === 'Shorts' && !crouch) P(10, 37, 12, 8, bottoms);
    if (outfit === 'Skirt') P(9, 36 + dy, 14, crouch ? 8 : 11, bottoms);
    // Torso: tee under an open cropped jacket
    const sh0 = female ? 10 : 9, shW = female ? 12 : 14;
    P(sh0, 20 + dy, shW, 11, jacket);
    const top = O.top[d.top || 0];
    P(sh0 + 1, 30 + dy, shW - 2, 8, outfit === 'Dress' || top !== 'Jacket' ? jacket : tee);
    if (outfit === 'Dress') P(8, 34 + dy, 16, crouch ? 12 : 15, jacket);
    // Arms: long jacket sleeves, white cuffs
    const sl = sh0 - 3, sr = sh0 + shW;
    const cuff = top === 'Jacket' ? white : keeperShade(jacket, 0.8);
    const arm = (x, y, len) => {
        if (top === 'T-shirt' || top === 'Football shirt' || top === 'Polo') { P(x, y, 3, 6, jacket); P(x, y + 6, 3, len - 7, skin); return; }
        if (top === 'Vest') { P(x, y, 3, 2, jacket); P(x, y + 2, 3, len - 3, skin); return; }
        P(x, y, 3, len - 4, jacket); D(x, y + len - 5, 3, 1, cuff); P(x, y + len - 4, 3, 3, skin);
    };
    let waveArm = false, eatArm = false;
    if (frame === F.wave) {
        arm(sl, 21 + dy, 18);
        waveArm = true;
    } else if (frame === F.cross) {
        P(sl, 21 + dy, 3, 8, jacket); P(sr, 21 + dy, 3, 8, jacket);
        P(sl + 1, 27 + dy, shW + 4, 4, jacket); D(sl + 1, 28 + dy, 2, 2, skin); D(sr, 28 + dy, 2, 2, skin);
    } else if (frame === F.eat) {
        arm(sl, 21 + dy, 18);
        eatArm = true;
    } else if (crouch) {
        arm(sl, 21 + dy, 15); arm(sr, 21 + dy, 15);
    } else {
        const sw = frame === F.walkA ? 1 : frame === F.walkB ? -1 : 0;
        arm(sl, 21 + dy + sw, 18); arm(sr, 21 + dy - sw, 18);
    }
    // Neck and the big head (rounded, small chin)
    P(14, 17 + dy, 4, 4, keeperShade(skin, 0.88));
    P(9, 4 + dy, 14, 10, skin); P(10, 14 + dy, 12, 2, skin); P(12, 16 + dy, 8, 1, skin);
    // Hair volume
    const hy = dy;
    if (hair !== 'Bald' && hair !== 'Buzz') {
        if (hair === 'Curly') P(7, 0 + hy, 18, 9, hairC);
        else P(8, 1 + hy, 16, 7, hairC);
        if (hair !== 'Ponytail') { P(8, 7 + hy, 2, 7, hairC); P(22, 7 + hy, 2, 7, hairC); }
        if (hair === 'Bun') P(13, -1 + hy, 6, 3, hairC);
        if (hair === 'Spiky') { P(9, -1 + hy, 3, 3, hairC); P(13, -1 + hy, 3, 2, hairC); P(18, -1 + hy, 3, 3, hairC); P(22, 1 + hy, 3, 3, hairC); }
    }
    if (hair === 'Buzz') P(9, 3 + hy, 14, 3, hairC);
    // Hats
    if (hat === 'Cap') { P(8, 0 + hy, 16, 5, jacket); P(4, 4 + hy, 8, 2, keeperShade(jacket, 0.8)); }
    if (hat === 'Beret') P(7, -1 + hy, 18, 4, 0xd8443a);
    if (hat === 'Beanie') { P(8, -1 + hy, 16, 7, 0x2e3a5a); P(14, -3 + hy, 4, 2, 0xf2f2f2); }
    if (hat === 'Bucket hat') { P(9, -1 + hy, 14, 5, 0xb8a878); P(6, 3 + hy, 20, 2, keeperShade(0xb8a878, 0.85)); }
    if (hat === 'Witch hat') { const b = 0x2a2a30; P(3, 2 + hy, 26, 2, b); P(9, -2 + hy, 14, 4, b); P(11, -6 + hy, 10, 4, b); P(13, -9 + hy, 7, 3, b); P(16, -12 + hy, 5, 3, b); P(20, -13 + hy, 3, 2, b); }
    if (hat === 'Santa hat') { const r = 0xc8302a; P(9, -2 + hy, 14, 5, r); P(12, -5 + hy, 10, 3, r); P(17, -7 + hy, 7, 2, r); P(23, -7 + hy, 3, 4, r); P(23, -3 + hy, 4, 4, 0xf6f6f2); P(7, 2 + hy, 18, 3, 0xf6f6f2); }
    if (hat === 'Heart band') { const r = 0xe8244a; P(8, 1 + hy, 16, 2, r); P(10, -9 + hy, 5, 4, r); P(18, -9 + hy, 5, 4, r); }
    if (hat === 'Bunny ears') { P(10, -12 + hy, 4, 13, 0xf6f6f2); P(18, -12 + hy, 4, 13, 0xf6f6f2); P(8, 1 + hy, 16, 2, 0xf8c8dc); }
    if (hat === 'Jester hat') {      // April Fools: two floppy points with bells
        const r = 0xd8443a, y = 0xf2c83a;
        P(8, -1 + hy, 8, 5, r); P(16, -1 + hy, 8, 5, y);
        P(5, -5 + hy, 6, 5, r); P(2, -9 + hy, 5, 5, r); P(21, -5 + hy, 6, 5, y); P(25, -9 + hy, 5, 5, y);
        P(1, -12 + hy, 4, 4, 0xf2e27a); P(27, -12 + hy, 4, 4, 0xf2e27a);
        P(7, 3 + hy, 18, 2, 0xf6f6f2);
    }
    if (eatArm) { P(sr, 21 + dy, 3, 7, jacket); P(sr - 2, 18 + dy, 3, 5, jacket); D(sr - 2, 18 + dy, 3, 1, white); P(sr - 3, 15 + dy, 3, 3, skin); }
    if (waveArm) { P(sr + 1, 9 + dy, 3, 13, jacket); P(sr + 1, 4 + dy, 3, 4, skin); D(sr + 1, 9 + dy, 3, 1, white); }
    // Shoulder bag (behind-hip bag + strap)
    if (frame !== F.cross) P(20, 33 + dy, 6, 5, 0x8a5a3a);

    for (const [x, y, w, h] of parts) { g.fillStyle(line, 1); g.fillRect(ox + (x - 1) * s, oy + (y - 1) * s, (w + 2) * s, (h + 2) * s); }
    for (const [x, y, w, h, c] of parts) {
        g.fillStyle(c, 1); g.fillRect(ox + x * s, oy + y * s, w * s, h * s);
        if (w >= 3 && h >= 2) { // cel shading: light left, shadow right
            g.fillStyle(keeperShade(c, 1.18), 1); g.fillRect(ox + x * s, oy + y * s, s, h * s);
            g.fillStyle(keeperShade(c, 0.75), 1); g.fillRect(ox + (x + w - 1) * s, oy + y * s, s, h * s);
        }
    }
    // Bangs over the forehead + glossy hair shine
    const hairL = keeperShade(hairC, 1.45), hairD = keeperShade(hairC, 0.7);
    if (hair !== 'Bald' && hair !== 'Buzz' && hat !== 'Cap') {
        D(9, 7 + hy, 14, 1, hairC);
        D(10, 8 + hy, 2, 1, hairC); D(14, 8 + hy, 2, 1, hairC); D(19, 8 + hy, 2, 1, hairC);
        D(11, 3 + hy, 5, 1, hairL); D(17, 2 + hy, 3, 1, hairL); D(15, 5 + hy, 1, 2, hairD); D(19, 5 + hy, 1, 2, hairD);
    }
    if (hat === 'Cap') { D(9, 5 + hy, 14, 2, hairC); D(14, 1 + hy, 4, 2, white); }
    if (hat === 'Beret') { D(15, -2 + hy, 2, 1, 0x9a2a24); D(9, 0 + hy, 5, 1, keeperShade(0xd8443a, 1.3)); }
    if (hat === 'Beanie') { D(8, 4 + hy, 16, 2, keeperShade(0x2e3a5a, 1.35)); for (let x = 9; x < 24; x += 2) D(x, 0 + hy, 1, 4, keeperShade(0x2e3a5a, 0.7)); }
    if (hat === 'Bucket hat') D(9, 2 + hy, 14, 1, keeperShade(0xb8a878, 0.7));
    if (hat === 'Witch hat') { D(10, 0 + hy, 12, 1, 0x8a5ad8); D(15, 0 + hy, 2, 1, 0xf2c83a); }
    if (hat === 'Heart band') { D(12, -5 + hy, 1, 6, 0x2e2b27); D(20, -5 + hy, 1, 6, 0x2e2b27); D(12, -4 + hy, 1, 1, 0xe8244a); D(10, -9 + hy, 1, 1, 0xf8a8bc); D(18, -9 + hy, 1, 1, 0xf8a8bc); D(10, -5 + hy, 1, 1, 0xf6f6f2); D(14, -5 + hy, 1, 1, 0xf6f6f2); D(18, -5 + hy, 1, 1, 0xf6f6f2); D(22, -5 + hy, 1, 1, 0xf6f6f2); }
    if (hat === 'Bunny ears') { D(11, -10 + hy, 2, 9, 0xf8a8c8); D(19, -10 + hy, 2, 9, 0xf8a8c8); }
    // Costume details (wardrobe.js costumes)
    if (costume) {
        const hemY = 34 + dy + (crouch ? 12 : 15) - 2, dress = outfit === 'Dress';
        if (costume === 'santa') {
            D(15, 20 + dy, 2, 11, 0xf6f6f2);                                        // fluffy front
            D(cSh0, 31 + dy, cShW, 2, 0x2e2b27); D(15, 31 + dy, 3, 2, 0xf2c83a);   // belt + buckle
            if (dress) D(8, hemY, 16, 2, 0xf6f6f2); else D(cSh0 + 1, 37 + dy, cShW - 2, 1, 0xf6f6f2);
        }
        if (costume === 'witch' || costume === 'wizard') {
            D(14, 24 + dy, 4, 3, 0xe8742a); D(15, 23 + dy, 2, 1, 0x3a9a5a); D(15, 25 + dy, 1, 1, 0x2e2b27);   // little pumpkin
            if (costume === 'wizard') { D(cSh0 + 1, 22 + dy, 1, 1, 0xf2c83a); D(cSh0 + cShW - 3, 28 + dy, 1, 1, 0xf2c83a); D(cSh0 + 3, 33 + dy, 1, 1, 0xf2c83a); }
            if (dress) for (let x = 8; x < 24; x += 3) D(x, hemY + 1, 2, 1, 0x8a5ad8);
        }
        if (costume === 'valentine') {
            const h = 0xe8244a, y0 = 23 + dy;
            D(13, y0, 2, 1, h); D(16, y0, 2, 1, h); D(13, y0 + 1, 5, 1, h); D(14, y0 + 2, 3, 1, h); D(15, y0 + 3, 1, 1, h);
            if (dress) for (let x = 9; x < 23; x += 4) D(x, hemY - 2, 2, 1, h);
        }
        if (costume === 'jester') {      // April Fools: diamonds, a zigzag collar, pompom buttons
            const yel = 0xf2c83a, red = 0xd8443a;
            for (let i = 0; i < cShW; i += 2) D(cSh0 + i, 20 + dy + (i % 4 ? 1 : 0), 2, 1, i % 4 ? yel : red);
            for (const [x, y] of [[cSh0 + 2, 25], [cSh0 + cShW - 4, 25], [cSh0 + 3, 31], [cSh0 + cShW - 5, 31]]) { D(x, y + dy, 2, 1, yel); D(x - 1 + 1, y + 1 + dy, 2, 1, yel); }
            for (const y of [24, 28, 32]) D(15, y + dy, 2, 2, 0xf6f6f2);
        }
        if (costume === 'easter') {
            const eggs = [0xe87ab8, 0x5a9ad8, 0x8a5ad8, 0xf2a83a];
            const spots = dress ? [[10, 38], [15, 41], [20, 37], [12, 44], [19, 43]] : [[cSh0 + 2, 24], [cSh0 + cShW - 4, 27], [cSh0 + 4, 32]];
            spots.forEach(([x, y], i) => { if (!crouch || y < 44) { D(x, y + dy, 2, 3, eggs[i % 4]); D(x, y + 1 + dy, 2, 1, 0xf6f6f2); } });
        }
    }
    if (hair === 'Ponytail') D(23, 3 + hy, 3, 1, 0xd8443a);                 // hair tie
    // Big anime eyes: lash line, coloured iris, pupil, two shines
    const fy = dy, p = d.personality, eye = KEEPER_EYES[d.hairColour] || 0x6a4428;
    for (const x of [11, 18]) {
        if (p === 'Calm' || frame === F.sleep) { D(x - 1, 11 + fy, 4, 1, dark); continue; } // eyes closed
        const out = x === 11 ? x - 1 : x + 3;
        D(x, 9 + fy, 3, 1, dark); D(out, 10 + fy, 1, 1, dark);              // upper lashes, flick
        if (female) D(out, 9 + fy, 1, 1, dark);
        D(x, 10 + fy, 3, 4, eye); D(x, 12 + fy, 3, 2, keeperShade(eye, 1.35));
        D(x + 1, 11 + fy, 1, 2, dark);
        D(x, 10 + fy, 1, 2, 0xffffff); D(x + 2, 13 + fy, 1, 1, 0xffffff);
    }
    if (p === 'Grumpy') { D(11, 7 + fy, 2, 1, dark); D(13, 8 + fy, 1, 1, dark); D(19, 7 + fy, 2, 1, dark); D(18, 8 + fy, 1, 1, dark); }
    D(16, 14 + fy, 1, 1, keeperShade(skin, 0.82));                          // tiny nose
    if (d.costume === 'jester') { D(15, 13 + fy, 3, 2, 0xe8243a); D(15, 13 + fy, 1, 1, 0xff8a8a); }   // red clown nose (April Fools)
    D(9, 14 + fy, 2, 1, 0xf29a9a); D(21, 14 + fy, 2, 1, 0xf29a9a);        // blush
    if (p === 'Grumpy') { D(15, 15 + fy, 3, 1, line); D(14, 16 + fy, 1, 1, line); }
    else if (p === 'Shy' || p === 'Calm') D(15, 15 + fy, 2, 1, line);
    else { D(14, 15 + fy, 4, 1, line); D(15, 16 + fy, 2, 1, 0xc8545a); }   // open smile
    const beard = O.beard[d.beard];
    if (beard === 'Stubble') for (let x = 11; x < 21; x += 2) D(x, 15 + fy, 1, 1, hairD);
    if (beard === 'Moustache') D(14, 14 + fy, 4, 1, hairC);
    if (beard === 'Beard') { D(10, 14 + fy, 12, 2, hairC); D(12, 16 + fy, 8, 1, hairC); D(15, 15 + fy, 2, 1, 0x9a4a4a); }
    const glasses = O.glasses[d.glasses];
    if (glasses !== 'None') {
        const gc = glasses === 'Sunglasses' ? dark : 0x3a3a3a;
        if (glasses === 'Sunglasses') { D(10, 9 + fy, 5, 4, gc); D(17, 9 + fy, 5, 4, gc); D(16, 10 + fy, 1, 1, gc); D(11, 10 + fy, 1, 1, 0x7a7a9a); D(18, 10 + fy, 1, 1, 0x7a7a9a); }
        else for (const x of [10, 17]) { D(x, 9 + fy, 5, 1, gc); D(x, 13 + fy, 5, 1, gc); D(x, 9 + fy, 1, 5, gc); D(x + 4, 9 + fy, 1, 5, gc); D(15, 10 + fy, 2, 1, gc); }
    }
    // Tops: jacket (open front, tee, white trim), hoodie, T-shirt, jumper
    const tShade = keeperShade(jacket, 0.78);
    if (top === 'Jacket') {
        if (outfit !== 'Dress') D(15, 21 + dy, 2, 9, tee);
        D(sh0, 30 + dy, shW, 1, white);
        D(13, 20 + dy, 2, 2, white); D(17, 20 + dy, 2, 2, white);
    } else if (top === 'Hoodie') {
        D(12, 19 + dy, 8, 2, tShade); D(13, 20 + dy, 6, 1, keeperShade(jacket, 0.6));      // hood round the neck
        D(14, 21 + dy, 1, 5, white); D(17, 21 + dy, 1, 5, white);                           // drawstrings
        D(sh0 + 3, 31 + dy, shW - 6, 4, keeperShade(jacket, 0.88));                          // front pocket
        D(sh0 + 1, 37 + dy, shW - 2, 1, tShade);
    } else if (top === 'T-shirt') {
        D(14, 20 + dy, 4, 1, tShade);                                                        // crew neck
        D(sh0 + 1, 37 + dy, shW - 2, 1, tShade);
    } else if (top === 'Jumper') {
        D(13, 20 + dy, 6, 1, tShade);
        for (let x = sh0; x < sh0 + shW; x += 2) { D(x, 26 + dy, 1, 1, white); D(x + 1, 27 + dy, 1, 1, white); } // knitted zigzag
        D(sh0 + 1, 36 + dy, shW - 2, 2, tShade);                                             // ribbed hem
    } else if (top === 'Shirt & tie') {
        const tie = jacket === 0xd8443a ? 0x2e3a5a : 0xd8443a;
        D(13, 20 + dy, 2, 2, white); D(17, 20 + dy, 2, 2, white);                            // collar points
        D(15, 20 + dy, 2, 2, keeperShade(tie, 0.8)); D(15, 22 + dy, 2, 8, tie); D(15, 30 + dy, 2, 1, keeperShade(tie, 0.7));   // knot + tie
        D(16, 23 + dy, 1, 1, keeperShade(tie, 1.3)); D(16, 27 + dy, 1, 1, keeperShade(tie, 1.3));
        D(sh0 + 1, 37 + dy, shW - 2, 1, tShade);
    } else if (top === 'Football shirt') {
        D(14, 20 + dy, 4, 1, white); D(15, 21 + dy, 2, 1, white);                            // V-neck trim
        D(sh0, 21 + dy, 1, 15, white); D(sh0 + shW - 1, 21 + dy, 1, 15, white);              // side stripes
        D(13, 26 + dy, 1, 5, white); D(15, 26 + dy, 3, 1, white); D(15, 26 + dy, 1, 5, white); D(17, 26 + dy, 1, 5, white); D(15, 30 + dy, 3, 1, white);   // "10"
    } else if (top === 'Checked shirt') {
        for (let x = sh0 + 1; x < sh0 + shW; x += 3) D(x, 21 + dy, 1, 16, tShade);
        for (let y = 22; y < 37; y += 3) D(sh0, y + dy, shW, 1, tShade);
        D(13, 20 + dy, 2, 2, keeperShade(jacket, 1.3)); D(17, 20 + dy, 2, 2, keeperShade(jacket, 1.3));
        D(16, 23 + dy, 1, 1, white); D(16, 27 + dy, 1, 1, white); D(16, 31 + dy, 1, 1, white);
    } else if (top === 'Polo') {
        D(13, 20 + dy, 6, 1, keeperShade(jacket, 1.3)); D(13, 21 + dy, 2, 1, keeperShade(jacket, 1.3)); D(17, 21 + dy, 2, 1, keeperShade(jacket, 1.3));   // collar
        D(16, 21 + dy, 1, 4, tShade); D(16, 22 + dy, 1, 1, white); D(16, 24 + dy, 1, 1, white);   // placket
        D(19, 23 + dy, 1, 1, white);                                                         // little logo
        D(sh0 + 1, 37 + dy, shW - 2, 1, tShade);
    } else if (top === 'Blazer') {
        D(14, 20 + dy, 4, 6, white); D(15, 21 + dy, 2, 6, 0x2a2a34);                         // shirt + dark tie
        D(13, 20 + dy, 1, 8, keeperShade(jacket, 0.65)); D(18, 20 + dy, 1, 8, keeperShade(jacket, 0.65));   // lapels
        D(16, 30 + dy, 1, 1, 0xc8a84a); D(16, 33 + dy, 1, 1, 0xc8a84a);                     // buttons
        D(sh0 + 1, 29 + dy, 2, 1, tShade); D(sh0 + shW - 3, 29 + dy, 2, 1, tShade);          // pockets
    } else if (top === 'Puffer jacket') {
        D(12, 18 + dy, 8, 3, jacket); D(12, 18 + dy, 8, 1, keeperShade(jacket, 1.3));         // high collar
        for (let y = 23; y < 37; y += 3) D(sh0, y + dy, shW, 1, tShade);                      // quilting
        D(16, 21 + dy, 1, 16, 0xb8b8c0);                                                     // zip
    } else if (top === 'Vest') {
        D(13, 20 + dy, 6, 2, skin); D(14, 22 + dy, 4, 1, skin);                              // scoop neck
        D(sh0 + 1, 37 + dy, shW - 2, 1, tShade);
    }
    if (frame !== F.cross) {
        for (let i = 0; i < 12; i++) D(sh0 + 1 + i, 21 + dy + i, 1, 1, 0x6a3a24);   // bag strap
        D(11, 24 + dy, 3, 2, 0xffffff); D(12, 24 + dy, 1, 1, 0xd8443a);            // badge with a paw
    }
    if (outfit === 'Trousers' && !crouch) D(10, 37, 12, 1, keeperShade(bottoms, 0.6));
    for (const [x, y, w, h, c] of details) { g.fillStyle(c, 1); g.fillRect(ox + x * s, oy + y * s, w * s, h * s); }
}

function makeKeeperTexture(scene, d, key = 'keeperTex') {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const n = Object.keys(KEEPER_FRAMES).length;
    const T = TALL_HATS.includes(KEEPER_OPTIONS.hat[d.hat || 0]) ? 14 : 0;   // room for a costume hat (feet stay at the bottom)
    for (let f = 0; f < n; f++) drawKeeper(g, f * (KEEPER_W + 2) + 1, 2 + T, 1, d, f);
    g.generateTexture(key, n * (KEEPER_W + 2), KEEPER_H + 3 + T);
    g.destroy();
    const tex = scene.textures.get(key);
    for (let f = 0; f < n; f++) tex.add(f, 0, f * (KEEPER_W + 2), 0, KEEPER_W + 2, KEEPER_H + 3 + T);
    if (typeof shade3dTexture === 'function') shade3dTexture(scene, key);   // rounded look (depth3d.js)
}

// ---------------------------
// The keeper in the rooms
// ---------------------------
function createKeeper(scene) {
    keeperDesign = loadKeeper();
    if (keeperDesign) spawnKeeper(scene);
    else if (typeof titleOpen !== 'undefined' && titleOpen) { /* the title screen opens it after Continue (title.js) */ }
    else scene.time.delayedCall(600, () => openKeeperEditor(scene, true)); // first visit: design them
}

function keeperScale(d) {
    return 1.05 * (d.age < 10 ? 0.75 : d.age < 13 ? 0.82 : d.age < 17 ? 0.92 : 1);
}

function spawnKeeper(scene) {
    makeKeeperTexture(scene, keeperDesign);
    if (keeper) { keeper.sprite.destroy(); keeper.tag.destroy(); if (keeper.bubble) keeper.bubble.destroy(); }
    const sprite = scene.add.sprite(0, 0, 'keeperTex', 0);
    sprite.setOrigin(0.5, 1);
    sprite.setScale(keeperScale(keeperDesign));
    sprite.setInteractive({ useHandCursor: true });
    sprite.on('pointerdown', () => {
        if (typeof openStellaMenu === 'function') { openStellaMenu(sprite.scene); return; }   // stellamenu.js
        const d = keeperDesign;
        keeperSay(`Hi! I'm ${d.name}, I'm ${d.age}. ${d.personality === 'Shy' ? '…' : ''}I look after the animals here!`, 180);
        keeper.state = 'wave'; keeper.timer = 70;
    });
    const tag = scene.add.text(0, 0, keeperDesign.name, {
        fontSize: '10px', color: '#ffffff', backgroundColor: '#2c3e50cc', padding: { x: 3, y: 1 }
    });
    tag.setOrigin(0.5, 1);
    keeper = { scene, sprite, tag, room: null, gx: 0, gy: 0, state: 'idle', timer: 60, target: null, axis: 'x',
        walkT: 0, animal: null, bubble: null, bubbleTimer: 0, talkTimer: 400, jumpT: 0, face: 1 };
    keeperEnter(currentRoomKey, null);
    if (typeof updateHomeTitle === 'function') updateHomeTitle();
}

// Appear in a room: at the door you came through, else anywhere
function keeperEnter(roomKey, fromKey) {
    const room = ROOMS[roomKey];
    const link = fromKey && room.links[fromKey];
    const spot = link ? { x: link.x + (link.wall === 'left' ? 0.8 : 0), y: link.y + (link.wall === 'back' ? 0.8 : 0) } : randomSpotIn(room);
    keeper.room = roomKey;
    keeper.gx = spot.x; keeper.gy = spot.y;
    keeper.state = 'idle'; keeper.timer = 40; keeper.animal = null;
    keeper.onArrive = null;
    keeper.job = null;
    if (!(keeper.food && keeper.food.keep)) keeperHold(null);   // things bought at the shop come along
    if (typeof setFridgeOpen === 'function') setFridgeOpen(false);
    if (link && Math.random() < 0.6) keeper.talkTimer = 30; // says something on arrival
}

function keeperSpeed() {
    const d = keeperDesign;
    let sp = { Calm: 0.022, Energetic: 0.05, Shy: 0.026 }[d.personality] || 0.032;
    if (d.age >= 70) sp *= 0.75;
    return sp;
}

function keeperSay(text, time = 150) {
    const k = keeper;
    if (k.bubble) k.bubble.destroy();
    const shy = keeperDesign.personality === 'Shy';
    k.bubble = k.scene.add.text(0, 0, text, {
        fontSize: shy ? '10px' : '11px', color: '#2e2b27', backgroundColor: '#ffffff', padding: { x: 4, y: 2 },
        wordWrap: { width: 170 }
    });
    k.bubble.setOrigin(0.5, 1);
    k.bubble.setDepth(1450);
    k.bubbleTimer = time;
}

// Pettable animals in the keeper's room
function keeperAnimalsHere() {
    const lists = [cats, bunnies, dogs, smallPets, typeof farmAnimals !== 'undefined' ? farmAnimals : []];
    const out = [];
    lists.forEach(list => list.forEach(a => { if (a.room === keeper.room && a.sprite && a.sprite.visible) out.push(a); }));
    return out;
}

function screenToGrid(sx, sy) {
    return { x: (sx / 32 + sy / 16) / 2, y: (sy / 16 - sx / 32) / 2 };
}

// ---------------------------
// Jobs
// ---------------------------
// What needs doing in the keeper's room: real messes (urgent) then chores
function keeperJobsHere(k) {
    const room = ROOMS[k.room], area = areaOf(k.room), jobs = [];
    if (!room) return jobs;
    const inRoom = (x, y) => roomAt(Math.round(x), Math.round(y)) === room;
    const vom = typeof vomitSplatters !== 'undefined' && vomitSplatters.find(v => v.active && inRoom(v.getData('gridX'), v.getData('gridY')));
    if (vom) jobs.push({ urgent: true, emoji: '🧽', frame: 'crouch', time: 170, puff: '🫧', line: 'Oh dear, someone was sick. I\'ll clean it up!',
        spot: { x: vom.getData('gridX') + 0.7, y: vom.getData('gridY') }, doneLine: 'Squeaky clean! ✨',
        done: () => {
            if (!vom.active) return;
            vomitSplatters = vomitSplatters.filter(v => v !== vom);
            k.scene.vomitSplatters = vomitSplatters;
            vom.destroy();
        } });
    const box = typeof litterBoxes !== 'undefined' && litterBoxes.find(b => b.waste.length && inRoom(b.entrance.x, b.entrance.y));
    if (box) jobs.push({ urgent: true, emoji: '🧻', frame: 'crouch', time: 160, line: 'Pooh! Litter box time…', puff: '💨',
        spot: { x: box.entrance.x + 0.6, y: box.entrance.y + 0.3 }, doneLine: 'Fresh and clean! ✨',
        done: () => { if (box.clean() > 0) { const t = box.point(box.gridX, box.gridY, 50); showFloatingText(k.scene, t.x, t.y, '✨ Scooped clean!', '#fff4a8'); } } });
    if (jobs.length) return jobs;
    const spot = () => randomSpotIn(room);
    const chores = {
        cats: [['🧹', 'sweep', 'A quick sweep… so much cat hair!', '💨'], ['💧', 'crouch', 'Fresh water for everyone! 💧', '💧'], ['🪮', 'crouch', 'Time to brush the scratching post fluff off…', null]],
        bunnies: [['🌾', 'crouch', 'More hay for the bunnies! 🌾', '🌾'], ['🧹', 'sweep', 'Sweeping up the hay…', '💨'], ['💧', 'crouch', 'Filling the water bowl.', '💧']],
        dogs: [['🧹', 'sweep', 'Muddy paw prints everywhere!', '💨'], ['🦴', 'stand', 'Tidying up the toys…', null], ['💧', 'crouch', 'Water bowls full! 💧', '💧']],
        small: [['🧹', 'sweep', 'Sweeping up spilled seeds…', '💨'], ['🥕', 'crouch', 'Chopping fresh veggies…', null], ['💧', 'crouch', 'Topping up the water bottle.', '💧']],
        aquarium: [['🧽', 'stand', 'Cleaning the fingerprints off the glass…', '🫧'], ['📋', 'stand', 'Water temperature: just right!', null]],
        reptiles: [['🌡️', 'stand', 'Checking the heat lamps…', null], ['💦', 'stand', 'A bit of humidity for the frogs.', '💦'], ['📋', 'stand', 'Feeding chart done!', null]],
        farm: [['🪣', 'crouch', 'Mucking out… phew, smelly!', '💨'], ['🌾', 'stand', 'Fresh straw for the stalls.', '🌾'], ['🥚', 'crouch', 'Any eggs today?', null]],
        home: [['🛏️', 'stand', 'Making the bed…', null], ['🧺', 'stand', 'Folding the laundry.', null], ['🧹', 'sweep', 'A quick tidy-up!', '💨']],
        town: [['📸', 'stand', 'What a view! 📸', null], ['🍦', 'stand', 'Ice cream time! 🍦', null], ['📱', 'stand', 'Texting a friend… 💬', null]],
        shop: [['🧺', 'stand', 'Just browsing!', null]],
        world: [['📸', 'stand', 'Got to get a photo of this! 📸', null], ['🗺️', 'stand', 'Where shall we go next? 🗺️', null]],
        centre: [['📋', 'stand', 'Filing adoption forms…', null], ['☎️', 'stand', 'Answering the phone: "Paws Adoption Centre!"', null], ['🧽', 'stand', 'Wiping the tables.', '🫧']]
    }[area] || [];
    if ((k.room === 'keeperHome' || k.room === 'bathroom') && typeof cleaner !== 'undefined' && cleaner && cleaner.here) chores.length = 0;   // Dot's doing them (cleaner.js)
    for (const [emoji, frame, line, puff] of chores) {
        const s = k.room === 'keeperHome' ? homeFreeSpot() : spot();
        jobs.push({ emoji, frame, line, puff, spot: s, time: frame === 'sweep' ? 260 : 200 });
    }
    if (!['home', 'town', 'shop', 'services', 'world'].includes(area)) jobs.push({ emoji: '📋', frame: 'stand', line: 'Adoption paperwork… so many forms!', spot: spot(), time: 180 });
    return jobs;
}

function keeperStartJob(job) {
    const k = keeper;
    const room = ROOMS[k.room];
    k.animal = null;
    keeperHold(null);
    if (Math.random() < 0.8) keeperSay(job.line, 140);
    k.talkTimer = Math.max(k.talkTimer, 400);
    k.state = 'walk';
    k.target = { x: Phaser.Math.Clamp(job.spot.x, room.x0 + 1, room.x0 + room.w - 2), y: Phaser.Math.Clamp(job.spot.y, room.y0 + 1, room.y0 + room.h - 2) };
    k.axis = Math.random() < 0.5 ? 'x' : 'y';
    k.onArrive = () => { k.state = 'job'; k.job = job; k.timer = job.time; keeperHold({ emoji: job.emoji }); };
}

// Hold a fridge food (shown as its emoji in the hand), or nothing
function keeperHold(food) {
    const k = keeper;
    if (k.foodText) { k.foodText.destroy(); k.foodText = null; }
    k.food = food;
    if (food) k.foodText = k.scene.add.text(0, 0, food.emoji, { fontSize: '13px' }).setOrigin(0.5);
}

// Walk to the fridge, open it, take the food and go and eat it at the table
function keeperGoEat(food, asked = false) {
    const k = keeper;
    if (!k || k.room !== 'keeperHome' || k.asleep || !food || !(fridgeStock[food.key] > 0)) return;
    fridgeStock[food.key]--;
    keeperHold(null);
    k.animal = null;
    k.talkTimer = Math.max(k.talkTimer, 900); // no chit-chat over the food
    if (asked) keeperSay(`Ooh, ${food.name}! Thank you! 😊`, 120);
    else keeperSay(`Time for a snack…`, 100);
    k.state = 'walk'; k.target = { ...HOME_FRIDGE_SPOT }; k.axis = 'x';
    k.onArrive = () => { k.state = 'fridge'; k.timer = 70; k.face = 1; k.food = food; setFridgeOpen(true); if (CatSounds.creak) CatSounds.creak(); };
}

function keeperDecide() {
    const k = keeper, p = keeperDesign.personality;
    if (typeof bathroomDecide === 'function' && bathroomDecide(k)) return;   // toilet, wash, teeth (bathroom.js)
    if (typeof maybeShopTrip === 'function' && maybeShopTrip('k')) return;
    if (k.room === 'keeperHome' && k.hunger > KEEPER_HUNGRY && fridgeHasFood()) { keeperGoEat(randomFridgeFood()); return; }
    const room = ROOMS[k.room];
    const r = Math.random();
    const animals = keeperAnimalsHere();
    const petChance = { Calm: 0.4, Cheerful: 0.3, Shy: 0.25, Grumpy: 0.15 }[p] || 0.25;
    if (r < petChance && animals.length) {
        const a = animals[Math.floor(Math.random() * animals.length)];
        const g = screenToGrid(a.sprite.x, a.sprite.y);
        k.animal = a;
        k.target = { x: Phaser.Math.Clamp(g.x + (Math.random() < 0.5 ? -0.9 : 0.9), room.x0 + 1, room.x0 + room.w - 2), y: Phaser.Math.Clamp(g.y, room.y0 + 1, room.y0 + room.h - 2) };
        k.state = 'walk';
        k.axis = Math.random() < 0.5 ? 'x' : 'y';
        return;
    }
    // Jobs: real messes first (sick to mop, a dirty litter box), else chores
    const jobs = keeperJobsHere(k);
    if (jobs.length && (jobs[0].urgent ? Math.random() < 0.7 : r > 0.55)) { keeperStartJob(jobs[0].urgent ? jobs[0] : jobs[Math.floor(Math.random() * jobs.length)]); return; }
    if (r < petChance + 0.2) {
        // A personality thing
        if (p === 'Cheerful') { k.state = 'wave'; k.timer = 90; keeperSay(Math.random() < 0.5 || keeperAwayFromAnimals(k) ? 'Hiya! 👋' : 'Hello, my lovelies!'); }
        else if (p === 'Energetic') { k.state = 'jump'; k.timer = 70; k.jumpT = 0; }
        else if (p === 'Funny') { k.state = 'dance'; k.timer = 120; keeperSay(keeperAwayFromAnimals(k) ? '♪ Doing a little dance! ♪' : '♪ Doing the shelter shuffle! ♪'); }
        else if (p === 'Grumpy') { k.state = 'cross'; k.timer = 150; keeperSay('Hmph.'); }
        else if (p === 'Calm') { k.state = 'crouch'; k.timer = 200; keeperSay('*sits quietly*'); }
        else { k.state = 'idle'; k.timer = 120; }
        return;
    }
    // Walk somewhere (shy keepers stay close to the walls)
    let spot = k.room === 'keeperHome' ? homeFreeSpot() : randomSpotIn(room);
    if (p === 'Shy' && k.room !== 'keeperHome') spot = Math.random() < 0.5 ? { x: room.x0 + 1.2, y: spot.y } : { x: spot.x, y: room.y0 + 1.2 };
    k.target = { x: spot.x, y: spot.y };
    k.animal = null;
    k.state = 'walk';
    k.axis = Math.random() < 0.5 ? 'x' : 'y';
}

function updateKeeper() {
    const k = keeper;
    if (!k || keeperEditor) return;
    if (typeof shopAway === 'function' && shopAway('k')) return;   // out at the shop
    if (typeof holidayHide === 'function' && holidayHide(k)) return; // away on holiday (calendar.js)
    if (typeof bathroomHide === 'function' && bathroomHide(k)) return; // in the bathroom (bathroom.js)
    if (typeof driveHide === 'function' && driveHide(k)) return;       // in the car (drive.js)
    if (typeof worldHide === 'function' && worldHide(k)) return;       // abroad (world.js)
    if (k.foodText) k.foodText.setVisible(true);
    // Night: the keeper is asleep in their bed upstairs, nowhere else
    if (keeperNight()) {
        if (!k.asleep && k.bubble) { k.bubble.destroy(); k.bubble = null; }
        if (!k.asleep) { keeperHold(null); k.onArrive = null; setFridgeOpen(false); }
        k.asleep = true;
        k.room = currentRoomKey;
        if (currentRoomKey !== 'keeperHome') {
            k.sprite.setVisible(false); k.tag.setVisible(false);
            if (k.bubble) { k.bubble.destroy(); k.bubble = null; }
            return;
        }
        if (typeof updateGoodnight === 'function' && updateGoodnight(k)) return;
        placeSleepingKeeper(k);
        if (--k.talkTimer <= 0) { keeperSay(Math.random() < 0.8 ? 'z z z…' : '*snore*', 120); k.talkTimer = 300 + Math.floor(Math.random() * 300); }
        if (k.bubble && --k.bubbleTimer <= 0) { k.bubble.destroy(); k.bubble = null; }
        placeSleepingKeeper(k);
        return;
    }
    if (k.asleep) {
        // Morning: up and about again
        k.asleep = false;
        k.sprite.setVisible(true).setAngle(0); k.tag.setVisible(true);
        if (k.bubble) { k.bubble.destroy(); k.bubble = null; }
        keeperEnter(currentRoomKey, null);
        if (currentRoomKey === 'keeperHome') { k.gx = HOME_BED.x + 1.2; k.gy = HOME_BED.y + 1.2; k.state = 'idle'; }
        keeperSay(currentRoomKey === 'keeperHome' ? '*yawn* Good morning! ☀️' : 'Morning, everyone!', 150);
    }
    if (k.room !== currentRoomKey) {
        const from = k.room;
        keeperEnter(currentRoomKey, from);
    }
    const d = keeperDesign;
    let frame = KEEPER_FRAMES.stand, lift = 0;
    if (k.state === 'walk') {
        // One grid axis at a time (along the floor's diagonals)
        const sp = keeperSpeed();
        const dx = k.target.x - k.gx, dy = k.target.y - k.gy;
        if (Math.abs(dx) < sp && Math.abs(dy) < sp) {
            k.gx = k.target.x; k.gy = k.target.y;
            if (k.onArrive) { const f = k.onArrive; k.onArrive = null; f(); }
            else if (k.animal && k.animal.room === k.room && k.animal.sprite.visible) {
                k.state = 'pet'; k.timer = 180;
                const ag = screenToGrid(k.animal.sprite.x, k.animal.sprite.y);
                const sdx = (ag.x - k.gx) - (ag.y - k.gy);
                if (Math.abs(sdx) > 0.05) k.face = sdx > 0 ? 1 : -1;
                const petLine = { Grumpy: 'Fine, just one pat.', Shy: '…good…', Funny: 'Who\'s a fluffy potato? You are!', Calm: 'Shh, there there…' }[d.personality] || 'Aww, who\'s a good one?';
                if (Math.random() < 0.6) keeperSay(petLine);
            } else { k.state = 'idle'; k.timer = 60 + Math.floor(Math.random() * 180); }
        } else {
            if (k.axis === 'x' && Math.abs(dx) < sp) k.axis = 'y';
            if (k.axis === 'y' && Math.abs(dy) < sp) k.axis = 'x';
            const mx = k.axis === 'x' ? Math.sign(dx) * sp : 0, my = k.axis === 'y' ? Math.sign(dy) * sp : 0;
            k.gx += mx; k.gy += my;
            const sdx = mx - my;
            if (Math.abs(sdx) > 0.0001) k.face = sdx > 0 ? 1 : -1;
            k.walkT += sp * 9;
            frame = Math.floor(k.walkT) % 2 ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.walkB;
        }
    } else if (k.state === 'pet') {
        frame = KEEPER_FRAMES.crouch;
        if (k.animal && k.animal.room === k.room && k.animal.sprite.visible && k.timer % 6 === 0) k.animal.pet();
        if (--k.timer <= 0) { k.state = 'idle'; k.timer = 60; k.animal = null; }
    } else if (k.state === 'wave') {
        frame = Math.floor(k.timer / 10) % 2 ? KEEPER_FRAMES.wave : KEEPER_FRAMES.stand;
        if (--k.timer <= 0) { k.state = 'idle'; k.timer = 60; }
    } else if (k.state === 'jump') {
        k.jumpT += 0.18;
        lift = Math.abs(Math.sin(k.jumpT)) * 14;
        frame = KEEPER_FRAMES.wave;
        if (--k.timer <= 0) { k.state = 'idle'; k.timer = 40; }
    } else if (k.state === 'dance') {
        frame = Math.floor(k.timer / 8) % 3 === 0 ? KEEPER_FRAMES.wave : (Math.floor(k.timer / 8) % 3 === 1 ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.walkB);
        if (k.timer % 16 === 0) k.face = -k.face;
        lift = Math.abs(Math.sin(k.timer * 0.2)) * 4;
        if (--k.timer <= 0) { k.state = 'idle'; k.timer = 40; }
    } else if (k.state === 'cross') {
        frame = KEEPER_FRAMES.cross;
        if (--k.timer <= 0) { k.state = 'idle'; k.timer = 40; }
    } else if (k.state === 'crouch') {
        frame = KEEPER_FRAMES.crouch;
        if (--k.timer <= 0) { k.state = 'idle'; k.timer = 40; }
    } else if (k.state === 'job') {
        // Doing a job: crouched (scrubbing, scooping) or busy on your feet
        const J = k.job;
        if (J.frame === 'crouch') frame = KEEPER_FRAMES.crouch;
        else if (J.frame === 'sweep') { frame = Math.floor(k.timer / 12) % 2 ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.walkB; if (k.timer % 24 === 0) k.face = -k.face; }
        else frame = Math.floor(k.timer / 20) % 2 ? KEEPER_FRAMES.eat : KEEPER_FRAMES.stand;
        if (k.timer % 30 === 0 && J.puff) {
            const s = bunnyScreen(k.gx, k.gy);
            const puff = k.scene.add.text(s.x + (Math.random() - 0.5) * 20, s.y - 6, J.puff, { fontSize: '10px' }).setOrigin(0.5).setDepth(1449);
            k.scene.tweens.add({ targets: puff, y: puff.y - 16, alpha: 0, duration: 700, onComplete: () => puff.destroy() });
        }
        if (--k.timer <= 0) {
            keeperHold(null);
            if (J.done) J.done();
            if (Math.random() < 0.5) keeperSay(J.doneLine || 'All done! ✨', 110);
            k.job = null; k.state = 'idle'; k.timer = 60;
        }
    } else if (k.state === 'argue') {
        // Quarrelling with the partner (partner.js runs the scene)
        frame = k.argueFrame != null ? k.argueFrame : KEEPER_FRAMES.cross;
    } else if (k.state === 'fridge') {
        // At the open fridge: reach in, take the food, close it, go and eat
        frame = k.timer > 30 ? KEEPER_FRAMES.wave : KEEPER_FRAMES.stand;
        if (k.timer === 30) keeperHold(k.food);
        if (--k.timer <= 0) {
            setFridgeOpen(false);
            if (k.food && k.food.key === 'pizza' && typeof startPizza === 'function') startPizza(k);   // she bakes it first (pizza.js)
            else {
                k.state = 'walk'; k.target = { ...HOME_EAT_SPOT }; k.axis = 'y';
                k.onArrive = () => { k.state = 'eat'; k.timer = 300; k.face = -1; keeperSay('Nom nom nom… 😋', 120); };
            }
        }
    } else if (k.state === 'pizza') {
        frame = updatePizza(k);
    } else if (k.state === 'eat') {
        frame = Math.floor(k.timer / 25) % 2 ? KEEPER_FRAMES.eat : KEEPER_FRAMES.stand;
        if (--k.timer <= 0) {
            const lines = { Grumpy: 'Hmph. Not bad.', Shy: '…yummy…', Funny: 'That was a-peel-ing!', Energetic: 'Fuel up! Back to work!', Calm: 'Mmm, lovely.' };
            keeperSay(lines[d.personality] || 'Yum! That was delicious! 😋', 150);
            keeperHold(null);
            k.hunger = 0;
            k.state = 'idle'; k.timer = 90;
        }
    } else if (--k.timer <= 0) {
        if (k.player > 0) k.timer = 30;      // you are steering her (player.js)
        else keeperDecide();
    }
    // Chatting now and then (Shy and Calm less often)
    if (--k.talkTimer <= 0) {
        const away = keeperAwayFromAnimals(k);
        const lines = away ? KEEPER_PLACE_LINES[away] : KEEPER_LINES[d.personality];
        const hungry = k.hunger > KEEPER_HUNGRY && k.room !== 'keeperHome' && Math.random() < 0.35;
        if (k.state !== 'pet' && k.state !== 'eat') keeperSay(hungry ? 'My tummy is rumbling… 🍽️' : lines[Math.floor(Math.random() * lines.length)]);
        k.talkTimer = ({ Shy: 1400, Calm: 1100, Funny: 600, Energetic: 600 }[d.personality] || 800) + Math.floor(Math.random() * 600);
    }
    // Place it
    const p = bunnyScreen(k.gx, k.gy);
    k.sprite.setPosition(p.x, p.y - lift);
    k.sprite.setFrame(frame);
    k.sprite.setFlipX(k.face < 0);
    k.sprite.setDepth(100 + k.gx + k.gy);
    k.hunger = (k.hunger || 0) + 1;
    if (k.foodText) {
        // In the hand: at the mouth while taking a bite, else down by the side
        const sc = k.sprite.scaleY, atMouth = frame === KEEPER_FRAMES.eat, up = frame === KEEPER_FRAMES.wave;
        const low = frame === KEEPER_FRAMES.crouch;
        const hx = atMouth ? 3 : up ? 8 : 8, hy = atMouth ? 57 : up ? 66 : low ? 22 : 33;
        k.foodText.setPosition(p.x + hx * sc * k.face, p.y - lift - hy * sc);
        k.foodText.setDepth(100 + k.gx + k.gy + 0.01);
    }
    const top = p.y - lift - KEEPER_H * k.sprite.scaleY;
    k.tag.setPosition(p.x, top - 2);
    k.tag.setDepth(1440);
    if (k.bubble) {
        k.bubble.setPosition(p.x, top - 16);
        if (--k.bubbleTimer <= 0) { k.bubble.destroy(); k.bubble = null; }
    }
}

// ---------------------------
// The designer screen
// ---------------------------
function openKeeperEditor(scene, first = false, who = 'keeper') {
    if (keeperEditor) return;
    isCameraDragging = false;
    const meet = who === 'meet';           // story.js: designing who she just bumped into
    const partner = who === 'partner' || meet;
    const d = meet ? Object.assign(randomPartnerDesign(), { name: '', sex: keeperDesign && keeperDesign.sex === 'Male' ? 'Female' : 'Male' }) : partner ? (partnerDesign ? { ...partnerDesign } : randomPartnerDesign())
        : keeperDesign ? { ...keeperDesign } : randomKeeperDesign();
    const minAge = partner ? 18 : 8;
    const objs = [];
    const add = o => { o.setScrollFactor(0); o.setDepth(3000 + objs.length * 0.001); objs.push(o); return o; };
    const dim = add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.6));
    dim.setInteractive();
    const px = 100, py = 80, W = 600, H = 480;
    const bg = add(scene.add.graphics());
    bg.fillStyle(0xf4ead8, 1);
    bg.fillRoundedRect(px, py, W, H, 14);
    bg.lineStyle(3, 0x2e2b27, 1);
    bg.strokeRoundedRect(px, py, W, H, 14);
    bg.fillStyle(0xd8e8f0, 1);
    bg.fillRoundedRect(px + 20, py + 60, 180, 300, 10);
    bg.lineStyle(2, 0x2e2b27, 1);
    bg.strokeRoundedRect(px + 20, py + 60, 180, 300, 10);
    add(scene.add.text(px + W / 2, py + 22, meet ? `💥 ${keeperDesign.name} bumped into someone! Who is it?` : partner ? `💕 Design ${keeperDesign.name}'s ${d.sex === 'Female' ? 'girlfriend' : 'boyfriend'}` : first ? '🧑 Design your adoption centre worker!' : '🧑 Your adoption centre worker',
        { fontSize: '18px', color: '#2e2b27', fontStyle: 'bold' })).setOrigin(0.5);
    const preview = add(scene.add.graphics());
    const infoText = add(scene.add.text(px + 110, py + 372, '', { fontSize: '12px', color: '#2e2b27', align: 'center', wordWrap: { width: 190 } }));
    infoText.setOrigin(0.5, 0);
    const labelStyle = { fontSize: '14px', color: '#2e2b27', fontStyle: 'bold' };
    const valueStyle = { fontSize: '14px', color: '#2e2b27' };
    const rows = [];
    const rx = px + 225, vx = px + 420;
    let ry = py + 62;
    const button = (x, y, text, w, onClick, colour = 0xffffff) => {
        const r = add(scene.add.rectangle(x, y, w, 22, colour).setStrokeStyle(2, 0x2e2b27));
        const t = add(scene.add.text(x, y, text, { fontSize: '13px', color: '#2e2b27', fontStyle: 'bold' })).setOrigin(0.5);
        r.setInteractive({ useHandCursor: true });
        r.on('pointerdown', onClick);
        return { r, t };
    };
    // Name (type on the keyboard)
    add(scene.add.text(rx, ry, 'Name', labelStyle)).setOrigin(0, 0.5);
    const nameBox = add(scene.add.rectangle(vx + 20, ry, 210, 24, 0xffffff).setStrokeStyle(2, 0x2e2b27));
    const nameText = add(scene.add.text(vx - 80, ry, '', { fontSize: '14px', color: '#2e2b27' })).setOrigin(0, 0.5);
    nameText.noTr = true;
    ry += 32;
    // Sex
    add(scene.add.text(rx, ry, 'Sex', labelStyle)).setOrigin(0, 0.5);
    const sexBtns = KEEPER_OPTIONS.sex.map((s, i) => button(vx - 30 + i * 100, ry, s, 90, () => { d.sex = s; refresh(); }));
    ry += 32;
    // Age
    add(scene.add.text(rx, ry, 'Age', labelStyle)).setOrigin(0, 0.5);
    button(vx - 50, ry, '−', 30, () => { d.age = Math.max(minAge, d.age - 1); refresh(); });
    const ageText = add(scene.add.text(vx + 20, ry, '', valueStyle)).setOrigin(0.5);
    button(vx + 90, ry, '+', 30, () => { d.age = Math.min(99, d.age + 1); refresh(); });
    ry += 32;
    // Personality and looks: < value >
    const cycler = (label, key, show) => {
        add(scene.add.text(rx, ry, label, labelStyle)).setOrigin(0, 0.5);
        const list = KEEPER_OPTIONS[key];
        const isName = key === 'personality';
        const get = () => isName ? list.indexOf(d[key]) : d[key];
        const set = i => { d[key] = isName ? list[i] : i; refresh(); };
        button(vx - 50, ry, '<', 30, () => set((get() + list.length - 1) % list.length));
        button(vx + 90, ry, '>', 30, () => set((get() + 1) % list.length));
        const v = add(scene.add.text(vx + 20, ry, '', valueStyle)).setOrigin(0.5);
        const sw = add(scene.add.rectangle(vx + 20, ry, 60, 16, 0xffffff).setStrokeStyle(1.5, 0x2e2b27));
        rows.push(() => {
            const val = list[get()];
            const colour = typeof val === 'number';
            sw.setVisible(colour); v.setVisible(!colour);
            if (colour) sw.setFillStyle(val); else v.setText(show ? show(val) : val);
        });
        ry += 23;
    };
    cycler('Personality', 'personality');
    cycler('Skin', 'skin');
    cycler('Hair style', 'hair');
    cycler('Hair colour', 'hairColour');
    cycler('Uniform colour', 'shirt');
    cycler('Outfit', 'outfit');
    cycler('Outfit colour', 'bottoms');
    cycler('Glasses', 'glasses');
    cycler('Beard', 'beard');
    cycler('Hat', 'hat');
    cycler('Look', 'look');
    // Bottom buttons
    const warn = add(scene.add.text(px + W / 2 + 100, py + H - 58, '', { fontSize: '13px', color: '#c0392b', fontStyle: 'bold' })).setOrigin(0.5);
    button(px + 300, py + H - 28, '🎲 Random', 110, () => { const n = d.name; Object.assign(d, partner ? randomPartnerDesign() : randomKeeperDesign()); d.name = n; refresh(); }, 0xf2d27a);
    const done = () => {
        d.name = d.name.trim();
        if (!d.name) { warn.setText('Type a name first!'); return; }
        if (meet) {
            closeKeeperEditor(scene);
            if (typeof meetDesignDone === 'function') meetDesignDone({ ...d, age: Math.max(18, d.age) });
            return;
        }
        if (partner) {
            partnerDesign = { ...d, age: Math.max(18, d.age) };
            savePartner(partnerDesign);
            closeKeeperEditor(scene);
            spawnPartner(scene, true);
            return;
        }
        keeperDesign = { ...d };
        saveKeeper(keeperDesign);
        closeKeeperEditor(scene);
        spawnKeeper(scene);
        // First time playing: Elly hands her the adoption centre (places.js)
        if (first && typeof startWelcome === 'function') { startWelcome(scene); return; }
        keeperSay(`Hi! I'm ${keeperDesign.name}! 👋`, 180);
        keeper.state = 'wave'; keeper.timer = 90;
    };
    button(px + 440, py + H - 28, '✓ Done', 110, done, 0x8ad88a);
    if (!first) button(px + W - 24, py + 20, '✕', 26, () => closeKeeperEditor(scene));

    const refresh = () => {
        preview.clear();
        const s = 3.7 * keeperScale(d) / 1.05;
        drawKeeper(preview, px + 110 - (KEEPER_W / 2) * s, py + 350 - KEEPER_H * s, s, d, KEEPER_FRAMES.stand);
        nameText.setText(d.name + (Math.floor(scene.time.now / 500) % 2 ? '|' : ''));
        sexBtns.forEach((b, i) => b.r.setFillStyle(KEEPER_OPTIONS.sex[i] === d.sex ? 0x8ac8f0 : 0xffffff));
        ageText.setText(String(d.age));
        rows.forEach(f => f());
        infoText.setText(`${d.name || '???'}, ${d.age}, ${d.sex}\n${d.personality}: ${PERSONALITY_INFO[d.personality]}`);
        warn.setText(d.name.trim() ? '' : warn.text);
    };
    // Typing the name
    let lastKey = null;
    const keyHandler = e => {
        // the same key press can arrive twice (it typed 'Maax'): count it once
        const ev = e.originalEvent || e;
        if (ev === lastKey || (lastKey && ev.timeStamp === lastKey.timeStamp && ev.key === lastKey.key)) return;
        lastKey = ev;
        if (e.key === 'Enter') { done(); return; }
        if (e.key === 'Escape' && !first && !meet) { closeKeeperEditor(scene); return; }
        if (e.key === 'Backspace') d.name = d.name.slice(0, -1);
        else if (e.key.length === 1 && /[\p{L}\p{N} '\-]/u.test(e.key) && d.name.length < 14) d.name += e.key;
        else return;
        refresh();
    };
    scene.input.keyboard.on('keydown', keyHandler);
    const blink = scene.time.addEvent({ delay: 500, loop: true, callback: () => refresh() });
    keeperEditor = { objs, keyHandler, blink, d, done, refresh };
    refresh();
}

let keeperEditorClosedAt = 0;
function closeKeeperEditor(scene) {
    if (!keeperEditor) return;
    keeperEditorClosedAt = Date.now();
    keeperEditor.objs.forEach(o => o.destroy());
    scene.input.keyboard.off('keydown', keeperEditor.keyHandler);
    keeperEditor.blink.remove();
    keeperEditor = null;
}
