// ===========================
// FARM: the barn, the paddock and the barn animals
// ===========================
// Built like the other animal areas: ROOMS.barn (indoor: stalls, hay bales,
// nest boxes, chicken perch) and ROOMS.paddock (outdoor field: mud wallow,
// water trough, haystack, tree stump), area 'farm'. A gate in the cats' back
// garden fence leads into the barn; the '🐄 Barn' button (second row) jumps
// there from anywhere. Only farm animals live here and they never leave.
//
// Sprites: tools/make_farm_sprites.py → assets/Farm/<Species>_<Coat>/Farm.png
// (48x40 frames facing right, see FARM_FRAME).
//
// Realistic routine: in the day they go out to the paddock and come in to the
// barn in the evening to sleep (each has its own spot: horse/cow/pig stalls,
// sheep in the straw, the goat up on the hay bales, chickens roost on the
// perch). Horses doze standing up, cows lie down and chew the cud, the pig
// roots and wallows in the mud (and stays muddy until brushed), sheep keep
// together as a flock, the goat climbs on things, hens peck, scratch, dust
// bathe and lay eggs in the nest boxes (click an egg to collect it), and the
// rooster crows at dawn.

const FARM_FRAME = {
    STAND: 0, SWISH: 1, WALK1: 2, WALK2: 3, WALK3: 4, GRAZE: 5, CHEW: 6, LIE: 7, CUD: 8,
    SLEEP: 9, SLEEP_IN: 10, CALL: 11, HAPPY: 12, DOZE: 13,
    // chickens
    LOOK: 1, PECK: 5, PECK2: 6, SIT: 7, FLUFF: 8, FLAP: 13
};
const FARM_SPECIES = {
    Horse:   { label: 'Horse', speed: 0.03, scale: 1.6, voice: 'neigh', grazer: true, words: ['Neigh!', 'Whinny!', '*snort*'] },
    Cow:     { label: 'Cow', speed: 0.017, scale: 1.6, voice: 'moo', grazer: true, words: ['Moooo!', 'Mooo'] },
    Pig:     { label: 'Pig', speed: 0.022, scale: 1.5, voice: 'oink', words: ['Oink oink!', '*grunt*', 'Oink!'] },
    Sheep:   { label: 'Sheep', speed: 0.022, scale: 1.45, voice: 'baa', grazer: true, words: ['Baa!', 'Baaa!'] },
    Goat:    { label: 'Goat', speed: 0.03, scale: 1.45, voice: 'goat', grazer: true, words: ['Meh-eh-eh!', 'Maa!'] },
    Chicken: { label: 'Hen', speed: 0.02, scale: 1.3, voice: 'cluck', words: ['Cluck cluck', 'Bawk!', '*cluck*'] }
};
// Who lives here (coats are kept between visits)
const FARM_LINEUP = [
    ['Horse', ['Bay', 'Chestnut', 'Grey']], ['Cow', ['Holstein', 'Jersey']], ['Pig', ['Pink', 'Spotted', 'Berkshire']],
    ['Sheep', ['Suffolk', 'White', 'Black']], ['Sheep', ['Suffolk', 'White', 'Black']], ['Goat', ['White', 'Toggenburg', 'Black']],
    ['Chicken', ['Brown']], ['Chicken', ['White']], ['Chicken', ['Black']], ['Chicken', ['Rooster']]
];
const FARM_FOOD_KINDS = ['hay', 'apple', 'corn'];
const SAVED_FARM_KEY = 'giveAHomeRehome.farm';

let farmAnimals = [];
let farmFoods = [];
let farmSpots = null;
let farmEggs = [];
let eggsCollected = 0;

function preloadFarm(scene) {
    for (const [sp, coats] of FARM_LINEUP) {
        for (const coat of coats) {
            const key = `farm_${sp}_${coat}`;
            if (!scene.textures.exists(key)) {
                scene.load.spritesheet(key, `assets/Farm/${sp}_${coat}/Farm.png`, { frameWidth: 48, frameHeight: 40 });
            }
        }
    }
}

// ---------------------------
// Menu pictures: hay, apple, chicken corn, grooming brush
// ---------------------------
function makeFarmTextures(scene) {
    if (scene.textures.exists('fm_hay')) return;
    let g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Hay bale with twine
    g.fillStyle(0xe0c060, 1);
    g.fillRect(5, 12, 30, 20);
    g.fillStyle(0xf0d878, 1);
    g.fillRect(5, 12, 30, 5);
    g.lineStyle(1, 0xb89a40, 1);
    for (let i = 0; i < 9; i++) g.lineBetween(7 + i * 3, 18, 8 + i * 3, 31);
    g.lineStyle(2, 0x8a5a2a, 1);
    g.lineBetween(14, 12, 14, 32);
    g.lineBetween(26, 12, 26, 32);
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeRect(5, 12, 30, 20);
    g.generateTexture('fm_hay', 40, 40);
    g.destroy();

    g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Apple
    g.fillStyle(0xd8343a, 1);
    g.fillCircle(16, 23, 10);
    g.fillCircle(24, 23, 10);
    g.fillStyle(0xf06a6a, 1);
    g.fillEllipse(14, 19, 6, 4);
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeCircle(16, 23, 10);
    g.strokeCircle(24, 23, 10);
    g.fillStyle(0xd8343a, 1);
    g.fillRect(16, 16, 8, 14);
    g.lineStyle(2, 0x5a3a1a, 1);
    g.lineBetween(20, 14, 21, 8);
    g.fillStyle(0x4f9a3a, 1);
    g.fillEllipse(26, 10, 8, 4);
    g.generateTexture('fm_apple', 40, 40);
    g.destroy();

    g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Scoop of chicken corn
    g.fillStyle(0x9aa3ab, 1);
    g.fillRoundedRect(6, 18, 24, 14, 4);
    g.fillRect(28, 22, 9, 4);
    g.fillStyle(0xf0c030, 1);
    g.fillEllipse(18, 18, 22, 8);
    g.fillStyle(0xe8a020, 1);
    for (let i = 0; i < 12; i++) g.fillCircle(9 + (i * 5) % 19, 16 + (i % 3) * 1.5, 1.5);
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeRoundedRect(6, 18, 24, 14, 4);
    g.generateTexture('fm_corn', 40, 40);
    g.destroy();

    g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Grooming brush (wooden back, bristles underneath)
    g.fillStyle(0x3a3430, 1);
    for (let i = 0; i < 12; i++) g.fillRect(7 + i * 2.2, 22, 1.2, 8);
    g.fillStyle(0xa06a3a, 1);
    g.fillRoundedRect(5, 13, 30, 10, 5);
    g.fillStyle(0xc08a5a, 1);
    g.fillRoundedRect(8, 14, 24, 3, 1.5);
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeRoundedRect(5, 13, 30, 10, 5);
    g.generateTexture('fm_brush', 40, 40);
    g.destroy();
}

// ---------------------------
// Food from the menu
// ---------------------------
class FarmFood {
    constructor(scene, roomKey, gx, gy, kind) {
        this.scene = scene;
        this.room = roomKey;
        this.kind = kind;
        this.gridX = gx;
        this.gridY = gy;
        this.bites = kind === 'hay' ? 8 : kind === 'corn' ? 12 : 2;
        this.full = this.bites;
        const p = bunnyScreen(gx, gy);
        this.g = scene.add.graphics();
        if (kind === 'corn') {
            // Scattered grains
            this.grains = [];
            for (let i = 0; i < 26; i++) this.grains.push({ x: p.x + (Math.random() - 0.5) * 44, y: p.y + (Math.random() - 0.5) * 20 });
            this.drawCorn();
            this.g.setDepth(3.8);
        } else {
            this.sprite = scene.add.image(p.x, p.y, `fm_${kind}`);
            this.sprite.setOrigin(0.5, 0.8);
            this.sprite.setScale(kind === 'hay' ? 1.1 : 0.45);
            this.sprite.setDepth(50 + gx + gy);
            if (kind === 'hay') {
                // Loose hay pulled off the bale
                this.g.lineStyle(1.5, 0xe0c060, 1);
                for (let i = 0; i < 16; i++) {
                    const a = Math.random() * Math.PI;
                    const x = p.x + (Math.random() - 0.5) * 50, y = p.y + 4 + (Math.random() - 0.5) * 16;
                    this.g.lineBetween(x, y, x + Math.cos(a) * 7, y + Math.sin(a) * 3);
                }
                this.g.setDepth(3.8);
            }
        }
    }

    drawCorn() {
        this.g.clear();
        this.grains.forEach((gr, i) => {
            this.g.fillStyle(i % 2 ? 0xf0c030 : 0xe8a020, 1);
            this.g.fillCircle(gr.x, gr.y, 1.4);
        });
    }

    bite() {
        this.bites--;
        if (this.kind === 'corn') {
            this.grains.splice(0, 2);
            this.drawCorn();
        } else if (this.sprite) {
            this.sprite.setScale(this.sprite.scale * 0.88);
        }
        if (this.bites <= 0) {
            this.g.destroy();
            if (this.sprite) this.sprite.destroy();
            farmFoods = farmFoods.filter(f => f !== this);
            return true;
        }
        return false;
    }
}

function dropFarmFood(scene, roomKey, gx, gy, kind) {
    const food = new FarmFood(scene, roomKey, gx, gy, kind);
    farmFoods.push(food);
    // Who's interested: grazers in hay, horse/goat/pig in apples, chickens in corn
    const fans = farmAnimals.filter(a => a.room === roomKey && a.isFree() && a.likes(kind));
    fans.sort((a, b) => Math.hypot(a.gridX - gx, a.gridY - gy) - Math.hypot(b.gridX - gx, b.gridY - gy));
    const n = kind === 'apple' ? 1 : kind === 'corn' ? 4 : 3;
    fans.slice(0, n).forEach((a, i) => {
        const ang = (i / n) * Math.PI * 2;
        const ox = kind === 'corn' ? Math.cos(ang) * 0.5 : -0.7 + i * 0.1;
        const oy = kind === 'corn' ? Math.sin(ang) * 0.5 : 0.2 * i;
        a.goTo(gx + ox, gy + oy, 'eatFood', food);
        if (i === 0) a.call();
    });
}

// ---------------------------
// Eggs in the nest boxes (click to collect)
// ---------------------------
function layEgg(scene, nest) {
    if (nest.egg) return;
    const p = bunnyScreen(nest.x, nest.y);
    const egg = scene.add.graphics();
    const brown = Math.random() < 0.6;
    egg.fillStyle(brown ? 0xd8a070 : 0xf8f4ea, 1);
    egg.fillEllipse(0, 0, 8, 10);
    egg.lineStyle(1, 0x2e2b27, 1);
    egg.strokeEllipse(0, 0, 8, 10);
    egg.setPosition(p.x + 2, p.y - 12);
    egg.setDepth(50 + nest.x + nest.y + 0.6);
    egg.setInteractive(new Phaser.Geom.Circle(0, 0, 8), Phaser.Geom.Circle.Contains);
    egg.on('pointerdown', () => {
        eggsCollected++;
        showFloatingText(scene, egg.x, egg.y - 14, `🥚 Egg collected! (${eggsCollected})`, '#fff4c8');
        egg.destroy();
        nest.egg = null;
        farmEggs = farmEggs.filter(e => e !== egg);
    });
    nest.egg = egg;
    farmEggs.push(egg);
}

// ---------------------------
// The rooms
// ---------------------------
function isoFence(g, x1, y1, x2, y2, h, colour) {
    // A low plank partition from (x1,y1) to (x2,y2) (grid), h pixels high
    const a = bunnyScreen(x1, y1), b = bunnyScreen(x2, y2);
    g.fillStyle(colour, 1);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.lineTo(b.x, b.y - h);
    g.lineTo(a.x, a.y - h);
    g.closePath();
    g.fillPath();
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokePath();
    g.lineStyle(1, 0x5a3a1a, 0.6);
    for (const f of [0.33, 0.66]) g.lineBetween(a.x, a.y - h * f, b.x, b.y - h * f);
}

function createBarn(scene) {
    const room = ROOMS.barn;
    const x0 = room.x0, y0 = room.y0;
    // Straw on the floor
    const straw = scene.add.graphics();
    for (let i = 0; i < 260; i++) {
        const fx = (i * 0.7548776662) % 1, fy = (i * 0.5698402910) % 1;
        const p = bunnyScreen(x0 + 0.3 + fx * (room.w - 1.2), y0 + 0.3 + fy * (room.h - 1.2));
        const a = (i * 1.3) % Math.PI;
        straw.lineStyle(1.2, [0xe0c060, 0xd0b050, 0xf0d878][i % 3], 1);
        straw.lineBetween(p.x, p.y, p.x + Math.cos(a) * 6, p.y + Math.sin(a) * 2.5);
    }
    straw.setDepth(2);

    // Stalls along the back wall: horse, cow, pig (partitions between)
    const stalls = scene.add.graphics();
    for (const sx of [x0 + 3.9, x0 + 7.3, x0 + 10.4]) isoFence(stalls, sx, y0 - 0.4, sx, y0 + 3.4, 26, 0x9a5a32);
    stalls.setDepth(50 + x0 + 3.9 + y0 + 3.4);
    // Feed troughs at the back of each stall
    const troughs = scene.add.graphics();
    for (const tx of [x0 + 2.1, x0 + 5.6, x0 + 8.85]) {
        drawIsoBox(troughs, tx, y0 + 0.75, 0.8, 0.22, 12, { left: 0x7a4a24, right: 0x6a3e1e, top: 0xe0c060 });
    }
    troughs.setDepth(50 + x0 + y0 + 3);
    // Name boards over the stalls
    [['HORSE', 2.1], ['COW', 5.6], ['PIG', 8.85]].forEach(([t, dx]) => {
        const p = bunnyScreen(x0 + dx, y0 - 0.5);
        const s = scene.add.text(p.x, p.y - 70, t, { fontSize: '9px', color: '#f4f1ea', backgroundColor: '#6b3a1e', padding: { x: 3, y: 1 } });
        s.setOrigin(0.5);
        s.setDepth(11);
    });

    // Hay bales stacked front right (the goat sleeps up on top)
    const bales = scene.add.graphics();
    const baleCols = { left: 0xd8b858, right: 0xc8a848, top: 0xf0d878 };
    drawIsoBox(bales, x0 + 10.6, y0 + 7.2, 0.9, 0.5, 16, baleCols);
    drawIsoBox(bales, x0 + 11.4, y0 + 6.2, 0.9, 0.5, 16, baleCols);
    drawIsoBox(bales, x0 + 11.0, y0 + 6.7, 0.9, 0.5, 16, baleCols, 16);
    bales.setDepth(50 + x0 + 11 + y0 + 7.7);

    // Chicken corner (front left): nest boxes against the left wall, perch
    const nests = [];
    const nb = scene.add.graphics();
    for (const ny of [y0 + 7.2, y0 + 8.2]) {
        drawIsoBox(nb, x0 + 0.6, ny, 0.4, 0.42, 14, { left: 0xa07444, right: 0x8a6038, top: 0xe0c060 });
        nests.push({ x: x0 + 0.6, y: ny, egg: null, user: null });
    }
    nb.setDepth(50 + x0 + 0.6 + y0 + 8.6);
    const perch = scene.add.graphics();
    const pa = bunnyScreen(x0 + 3.6, y0 + 8.4), pb = bunnyScreen(x0 + 6.4, y0 + 8.4);
    perch.lineStyle(3, 0x7a4a24, 1);
    perch.lineBetween(pa.x, pa.y, pa.x, pa.y - 24);
    perch.lineBetween(pb.x, pb.y, pb.x, pb.y - 24);
    perch.lineStyle(4, 0x9a6a3a, 1);
    perch.lineBetween(pa.x, pa.y - 22, pb.x, pb.y - 22);
    perch.setDepth(50 + x0 + 5 + y0 + 8.2);

    // Lantern and a pitchfork on the back wall
    const lan = scene.add.graphics();
    const lp = bunnyScreen(x0 + 0.6, y0 - 0.5);
    lan.fillStyle(0xfff1c4, 0.25);
    lan.fillCircle(lp.x, lp.y - 62, 20);
    lan.fillStyle(0x3a3430, 1);
    lan.fillRect(lp.x - 5, lp.y - 70, 10, 14);
    lan.fillStyle(0xffd860, 1);
    lan.fillRect(lp.x - 3, lp.y - 67, 6, 9);
    lan.setDepth(10.8);
    const fork = scene.add.graphics();
    const fp = bunnyScreen(x0 + 3.5, y0 - 0.4);
    fork.lineStyle(2, 0x8a5a2a, 1);
    fork.lineBetween(fp.x, fp.y, fp.x + 6, fp.y - 60);
    fork.lineStyle(1.5, 0x7a7f84, 1);
    for (const o of [-3, 0, 3]) fork.lineBetween(fp.x + 6 + o, fp.y - 60, fp.x + 7 + o, fp.y - 74);
    fork.lineBetween(fp.x + 3, fp.y - 60, fp.x + 9, fp.y - 60);
    fork.setDepth(10.8);

    return {
        nests,
        home: {
            Horse: [{ x: x0 + 2.1, y: y0 + 2.2 }], Cow: [{ x: x0 + 5.6, y: y0 + 2.3 }], Pig: [{ x: x0 + 8.85, y: y0 + 2.3 }],
            Sheep: [{ x: x0 + 8.6, y: y0 + 6.3 }, { x: x0 + 9.2, y: y0 + 7.3 }], Goat: [{ x: x0 + 11.0, y: y0 + 6.7, lift: 32 }],
            Chicken: [0, 1, 2, 3].map(i => ({ x: x0 + 4 + i * 0.7, y: y0 + 8.4, lift: 22 }))
        }
    };
}

function createPaddock(scene) {
    const room = ROOMS.paddock;
    const x0 = room.x0, y0 = room.y0;
    decorateLawn(scene, room, 'paddock');
    // Mud wallow
    const mud = scene.add.graphics();
    const mp = bunnyScreen(x0 + 3.5, y0 + 6.5);
    mud.fillStyle(0x6a4a2a, 1);
    mud.fillEllipse(mp.x, mp.y, 120, 48);
    mud.fillStyle(0x5a3e22, 1);
    mud.fillEllipse(mp.x + 10, mp.y + 4, 70, 24);
    mud.fillStyle(0x8a6a4a, 0.8);
    for (let i = 0; i < 6; i++) mud.fillEllipse(mp.x - 40 + i * 15, mp.y - 10 + (i % 3) * 8, 8, 3);
    mud.setDepth(3.5);
    // Dusty patch where the chickens dust-bathe
    const dust = scene.add.graphics();
    const dp = bunnyScreen(x0 + 7, y0 + 6);
    dust.fillStyle(0xc8a878, 1);
    dust.fillEllipse(dp.x, dp.y, 60, 24);
    dust.setDepth(3.5);
    // Water trough
    const tr = scene.add.graphics();
    drawIsoBox(tr, x0 + 8, y0 + 2, 1.4, 0.4, 16, { left: 0x8a9aa3, right: 0x7a8a93, top: 0x6ab8e0 });
    tr.setDepth(50 + x0 + 8 + y0 + 2.4);
    // Round haystack
    const hs = scene.add.graphics();
    const hp = bunnyScreen(x0 + 11, y0 + 2.5);
    hs.fillStyle(0xd8b858, 1);
    hs.fillEllipse(hp.x, hp.y - 18, 60, 44);
    hs.fillStyle(0xf0d878, 1);
    hs.fillEllipse(hp.x - 8, hp.y - 28, 30, 16);
    hs.lineStyle(1, 0xb89a40, 1);
    for (let i = 0; i < 12; i++) hs.lineBetween(hp.x - 24 + i * 4, hp.y - 30 + (i % 3) * 6, hp.x - 22 + i * 4, hp.y - 4);
    hs.lineStyle(1.5, 0x2e2b27, 1);
    hs.strokeEllipse(hp.x, hp.y - 18, 60, 44);
    hs.setDepth(50 + x0 + 11 + y0 + 3);
    // Tree stump the goat likes to stand on
    const st = scene.add.graphics();
    const sp = bunnyScreen(x0 + 10, y0 + 6.5);
    st.fillStyle(0x7a5232, 1);
    st.fillRect(sp.x - 16, sp.y - 18, 32, 18);
    st.fillEllipse(sp.x, sp.y, 32, 12);
    st.fillStyle(0xc89a62, 1);
    st.fillEllipse(sp.x, sp.y - 18, 32, 12);
    st.lineStyle(1, 0x8a5a32, 1);
    st.strokeEllipse(sp.x, sp.y - 18, 20, 7);
    st.strokeEllipse(sp.x, sp.y - 18, 10, 3.5);
    st.lineStyle(1.5, 0x2e2b27, 1);
    st.strokeEllipse(sp.x, sp.y - 18, 32, 12);
    st.setDepth(50 + x0 + 10 + y0 + 6.5 - 0.5);
    return {
        mud: { x: x0 + 3.5, y: y0 + 6.5 }, dust: { x: x0 + 7, y: y0 + 6 }, trough: { x: x0 + 8, y: y0 + 2.8 },
        haystack: { x: x0 + 11, y: y0 + 3.5 }, stump: { x: x0 + 10, y: y0 + 6.5, lift: 18 }
    };
}

function createFarm(scene) {
    makeFarmTextures(scene);
    farmSpots = Object.assign({}, createBarn(scene), createPaddock(scene));
    let saved = [];
    try {
        saved = JSON.parse(localStorage.getItem(SAVED_FARM_KEY)) || [];
    } catch (e) {
        saved = [];
    }
    const counts = {};
    FARM_LINEUP.forEach(([sp, coats], i) => {
        const old = saved[i] && saved[i].species === sp && coats.includes(saved[i].coat) ? saved[i].coat : null;
        // Two sheep: give them different coats
        const taken = farmAnimals.filter(a => a.species === sp).map(a => a.coat);
        const choices = coats.filter(c => !taken.includes(c));
        const coat = old || choices[Math.floor(Math.random() * choices.length)] || coats[0];
        if (!scene.textures.exists(`farm_${sp}_${coat}`)) return;
        const n = counts[sp] = (counts[sp] || 0) + 1;
        const homes = farmSpots.home[sp];
        const home = homes[(n - 1) % homes.length];
        farmAnimals.push(new FarmAnimal(scene, sp, coat, home));
    });
    try {
        localStorage.setItem(SAVED_FARM_KEY, JSON.stringify(farmAnimals.map(a => ({ name: a.name, species: a.species, coat: a.coat }))));
    } catch (e) {
        console.warn('Could not save farm animals:', e);
    }
}

function farmHour() {
    return (typeof minuteOfDay === 'function' ? minuteOfDay() : 600) / 60;
}

function farmDaytime() {
    const h = farmHour();
    return h >= 7 && h < 19.5;
}

// ---------------------------
// The animals
// ---------------------------
class FarmAnimal {
    constructor(scene, species, coat, home) {
        this.scene = scene;
        this.species = species;
        this.coat = coat;
        this.rooster = coat === 'Rooster';
        this.info = FARM_SPECIES[species];
        this.name = null; // named when adopted
        this.home = home;
        this.room = farmDaytime() ? 'paddock' : 'barn';
        const s = this.room === 'barn' ? home : randomSpotIn(ROOMS.paddock);
        this.gridX = s.x + (this.room === 'barn' ? 0 : Math.random() * 0.5);
        this.gridY = s.y;
        this.lift = 0;
        this.sprite = scene.add.sprite(0, 0, `farm_${species}_${coat}`, FARM_FRAME.STAND);
        this.sprite.setOrigin(0.5, 38 / 40);
        this.sprite.setScale(this.info.scale);
        this.sprite.setFlipX(Math.random() < 0.5);
        this.state = 'stand';
        this.timer = 60 + Math.floor(Math.random() * 120);
        this.anim = 0;
        this.target = null;
        this.route = null;
        this.walkAxis = 'x';
        this.task = null;
        this.mud = 0;
        this.pettedFrames = 0;
        this.brushedFrames = 0;
        this.lastHeartAt = 0;
        this.voiceTimer = 1200 + Math.floor(Math.random() * 3000);
        this.layTimer = 3000 + Math.floor(Math.random() * 6000);
        this.place();
    }

    get label() {
        return this.name || (this.rooster ? 'Rooster' : `${this.coat} ${this.info.label}`);
    }

    place() {
        const p = bunnyScreen(this.gridX, this.gridY);
        this.sprite.setPosition(p.x, p.y - this.lift);
        this.sprite.setDepth(100 + this.gridX + this.gridY + (this.lift ? 1 : 0));
    }

    isFree() {
        return ['stand', 'graze', 'lie', 'peck'].includes(this.state) && !this.route && this.lift === 0;
    }

    likes(kind) {
        if (kind === 'hay') return this.info.grazer;
        if (kind === 'apple') return ['Horse', 'Goat', 'Pig', 'Cow'].includes(this.species);
        return this.species === 'Chicken';
    }

    standFor(frames) {
        this.state = 'stand';
        this.timer = frames;
        this.lift = 0;
        this.place();
    }

    // ---- Moving (one grid axis at a time, like everyone else)
    goTo(x, y, then = 'stand', data = null) {
        this.lift = 0;
        this.target = { x, y, then, data };
        this.state = 'walk';
        this.walkAxis = Math.random() < 0.5 ? 'x' : 'y';
    }

    goToRoom(roomKey, x, y, then = 'stand', data = null) {
        if (roomKey === this.room) {
            this.route = null;
            this.goTo(x, y, then, data);
            return;
        }
        this.route = { room: roomKey, x, y, then, data };
        const exit = exitTowards(this.room, roomKey);
        this.goTo(exit.x, exit.y, 'door');
    }

    walkThroughDoor() {
        const via = nextHop(this.room, this.route.room);
        const exit = ROOMS[this.room].links[via];
        const entry = ROOMS[via].links[this.room];
        swingLink(this.scene, exit);
        swingLink(this.scene, entry);
        this.room = via;
        this.gridX = entry.x;
        this.gridY = entry.y;
        this.place();
        if (via === this.route.room) {
            const r = this.route;
            this.route = null;
            this.goTo(r.x, r.y, r.then, r.data);
        } else {
            const next = exitTowards(via, this.route.room);
            this.goTo(next.x, next.y, 'door');
        }
    }

    updateWalk() {
        const t = this.target;
        const dx = t.x - this.gridX, dy = t.y - this.gridY;
        if (Math.hypot(dx, dy) < 0.04) {
            this.gridX = t.x;
            this.gridY = t.y;
            this.place();
            this.arrive(t.then, t.data);
            return;
        }
        if (this.walkAxis === 'x' && Math.abs(dx) < 0.01) this.walkAxis = 'y';
        else if (this.walkAxis === 'y' && Math.abs(dy) < 0.01) this.walkAxis = 'x';
        const speed = this.info.speed * (t.hurry ? 2 : 1);
        let mx = 0, my = 0;
        if (this.walkAxis === 'x') mx = Math.sign(dx) * Math.min(Math.abs(dx), speed);
        else my = Math.sign(dy) * Math.min(Math.abs(dy), speed);
        this.gridX += mx;
        this.gridY += my;
        if (Math.abs(mx - my) > 0.001) this.sprite.setFlipX(mx - my < 0);
        this.anim++;
        const div = this.species === 'Chicken' ? 5 : Math.round(0.2 / this.info.speed);
        this.sprite.setFrame([FARM_FRAME.WALK1, FARM_FRAME.WALK2, FARM_FRAME.WALK3, FARM_FRAME.WALK2][Math.floor(this.anim / div) % 4]);
        this.place();
        // Chickens bob their heads as they walk
        if (this.species === 'Chicken' && this.anim % 10 < 5) this.sprite.y -= 0.6;
    }

    // ---- Deciding what to do next
    decide() {
        const day = farmDaytime();
        // Evening: everyone comes in to the barn to sleep; morning: out to the paddock
        if (!day) {
            this.goToRoom('barn', this.home.x, this.home.y, 'sleep');
            return;
        }
        if (this.room === 'barn') {
            // Hens sometimes go and lay an egg first
            if (this.species === 'Chicken' && !this.rooster && this.layTimer <= 0) {
                const nest = farmSpots.nests.find(n => !n.user && !n.egg);
                if (nest) {
                    nest.user = this;
                    this.goTo(nest.x + 0.15, nest.y, 'lay', nest);
                    return;
                }
            }
            const s = randomSpotIn(ROOMS.paddock);
            this.goToRoom('paddock', s.x, s.y, 'stand');
            return;
        }
        if (this.species === 'Chicken' && !this.rooster && this.layTimer <= 0 && Math.random() < 0.5) {
            this.goToRoom('barn', this.home.x, this.home.y - 1, 'stand'); // off to lay (decided in the barn)
            return;
        }
        this.paddockActivity();
    }

    paddockActivity() {
        const r = Math.random();
        const room = ROOMS.paddock;
        const spot = () => { const s = randomSpotIn(room); return { x: s.x + Math.random() - 0.5, y: s.y + Math.random() - 0.5 }; };
        const sp = this.species;
        if (sp === 'Chicken') {
            if (r < 0.55) { const s = spot(); this.goTo(s.x, s.y, 'peck'); }
            else if (r < 0.7) this.goTo(farmSpots.dust.x + (Math.random() - 0.5), farmSpots.dust.y + (Math.random() - 0.5) * 0.6, 'dustbath');
            else if (r < 0.85) this.startScratch();
            else if (this.rooster && Math.random() < 0.5) this.call();
            else { const s = spot(); this.goTo(s.x, s.y, 'stand'); }
            return;
        }
        if (sp === 'Pig') {
            if (r < 0.35) this.goTo(farmSpots.mud.x + (Math.random() - 0.5) * 1.4, farmSpots.mud.y + (Math.random() - 0.5) * 0.6, 'wallow');
            else if (r < 0.75) { const s = spot(); this.goTo(s.x, s.y, 'root'); }
            else if (r < 0.85) this.lieDown(400);
            else { const s = spot(); this.goTo(s.x, s.y, 'stand'); }
            return;
        }
        if (sp === 'Sheep' && r < 0.45) {
            // Stick with the flock: go and graze next to another sheep
            const friend = farmAnimals.find(a => a !== this && a.species === 'Sheep' && a.room === this.room);
            if (friend) {
                this.goTo(friend.gridX + (Math.random() < 0.5 ? -0.9 : 0.9), friend.gridY + (Math.random() - 0.5) * 0.8, 'graze');
                return;
            }
        }
        if (sp === 'Goat' && r < 0.25) {
            this.goTo(farmSpots.stump.x - 0.4, farmSpots.stump.y + 0.1, 'climb', farmSpots.stump);
            return;
        }
        if (r < 0.15) {
            this.goTo(farmSpots.trough.x + (Math.random() - 0.5) * 2, farmSpots.trough.y, 'drink');
        } else if (r < 0.65) {
            const s = spot();
            this.goTo(s.x, s.y, 'graze');
        } else if (r < 0.82) {
            this.lieDown(sp === 'Cow' ? 700 : 400);
        } else if (r < 0.9) {
            this.call();
        } else {
            const s = spot();
            this.goTo(s.x, s.y, 'stand');
        }
    }

    lieDown(frames) {
        this.state = 'lie';
        this.timer = frames + Math.floor(Math.random() * frames);
        this.anim = 0;
    }

    startScratch() {
        this.state = 'scratch';
        this.timer = 120;
        this.anim = 0;
    }

    call(volume = 1) {
        // Only stops to call out when it's not busy with something else
        if (['stand', 'graze', 'peck', 'root', 'lie'].includes(this.state)) {
            this.state = 'call';
            this.timer = this.rooster ? 80 : 50;
            this.anim = 0;
        }
        const words = this.rooster ? ['Cock-a-doodle-doo!'] : this.info.words;
        const t = this.scene.add.text(this.sprite.x, this.sprite.y - 30 - this.sprite.displayHeight * 0.5,
            words[Math.floor(Math.random() * words.length)], {
                fontSize: '11px', color: '#3a2a20', backgroundColor: '#fffdf4', padding: { x: 4, y: 1 }, fontStyle: 'bold'
            });
        t.setOrigin(0.5);
        t.setDepth(1450);
        this.scene.tweens.add({ targets: t, y: t.y - 14, alpha: { from: 1, to: 0 }, delay: 700, duration: 700, onComplete: () => t.destroy() });
        if (this.room === currentRoomKey && !roomTransitioning) {
            CatSounds.farm(this.rooster ? 'crow' : this.info.voice, volume);
        }
    }

    // ---- Arriving
    arrive(what, data) {
        this.anim = 0;
        if (what === 'door') {
            this.walkThroughDoor();
        } else if (what === 'graze') {
            this.state = 'graze';
            this.timer = 300 + Math.floor(Math.random() * 400);
        } else if (what === 'drink') {
            this.sprite.setFlipX(false);
            this.state = 'graze';
            this.timer = 150;
        } else if (what === 'root') {
            this.state = 'root';
            this.timer = 240 + Math.floor(Math.random() * 200);
        } else if (what === 'wallow') {
            this.state = 'wallow';
            this.timer = 500 + Math.floor(Math.random() * 400);
        } else if (what === 'peck') {
            this.state = 'peck';
            this.timer = 200 + Math.floor(Math.random() * 300);
        } else if (what === 'dustbath') {
            this.state = 'dustbath';
            this.timer = 300;
        } else if (what === 'climb') {
            // Hop up onto the stump/bales
            this.gridX = data.x;
            this.gridY = data.y;
            this.lift = data.lift;
            this.place();
            this.scene.tweens.add({ targets: this.sprite, y: this.sprite.y, from: this.sprite.y + data.lift, duration: 200, ease: 'Quad.easeOut' });
            this.state = 'perched';
            this.timer = 400 + Math.floor(Math.random() * 400);
        } else if (what === 'sleep') {
            this.sprite.setFlipX(this.species === 'Chicken' ? Math.random() < 0.5 : false);
            if (this.home.lift) {
                this.lift = this.home.lift;
                this.place();
            }
            this.state = 'sleep';
            this.timer = 600;
            // Horses mostly doze on their feet; now and then they lie down flat
            this.standingSleep = this.species === 'Horse' && Math.random() < 0.75;
        } else if (what === 'lay') {
            this.state = 'lay';
            this.timer = 420; // sits in the nest a while
            this.task = data;
            this.lift = 8;
            this.place();
        } else if (what === 'eatFood') {
            if (!farmFoods.includes(data)) { this.standFor(30); return; }
            this.sprite.setFlipX((data.gridX - this.gridX) - (data.gridY - this.gridY) < 0);
            this.state = 'eatFood';
            this.task = data;
            this.timer = 60;
        } else {
            this.standFor(60 + Math.floor(Math.random() * 150));
        }
    }

    // ---- Every frame
    update() {
        if (this.pettedFrames > 0) this.pettedFrames--;
        if (this.brushedFrames > 0) this.brushedFrames--;
        if (this.layTimer > 0) this.layTimer--;
        if (this.mud > 0 && this.state !== 'wallow') this.mud = Math.max(0, this.mud - 0.00002);
        // Rooster crows around dawn
        if (this.rooster && this.state === 'sleep' && farmHour() >= 6 && farmHour() < 7 && Math.random() < 0.004) {
            this.call(); // from up on the perch
        }
        if (--this.voiceTimer <= 0) {
            this.voiceTimer = 1800 + Math.floor(Math.random() * 3600);
            if (this.state !== 'sleep' && this.state !== 'walk') this.call(0.8);
        }
        this.anim++;

        // Being petted or brushed overrides calm states
        if ((this.pettedFrames > 0 || this.brushedFrames > 0) && ['stand', 'graze', 'lie', 'peck', 'call', 'root', 'petted'].includes(this.state)) {
            this.state = 'petted';
            this.timer = 40;
        }

        switch (this.state) {
        case 'walk':
            this.updateWalk();
            break;
        case 'stand':
            this.sprite.setFrame(this.species === 'Chicken'
                ? (Math.floor(this.anim / 50) % 3 === 1 ? FARM_FRAME.LOOK : FARM_FRAME.STAND)
                : (this.anim % 200 < 20 ? FARM_FRAME.SWISH : FARM_FRAME.STAND)); // tail swish at the flies
            if (--this.timer <= 0) this.decide();
            break;
        case 'graze':
            // Head down, tearing at the grass and chewing
            this.sprite.setFrame(Math.floor(this.anim / 14) % 2 ? FARM_FRAME.GRAZE : FARM_FRAME.CHEW);
            if (this.anim % 200 === 199 && Math.random() < 0.5) {
                // Take a step to fresh grass
                this.goTo(this.gridX + (Math.random() - 0.5) * 0.8, this.gridY + (Math.random() - 0.5) * 0.8, 'graze');
                break;
            }
            if (--this.timer <= 0) this.standFor(60);
            break;
        case 'lie':
            // Lying down; cows chew the cud
            this.sprite.setFrame(this.species === 'Cow' && Math.floor(this.anim / 12) % 2 ? FARM_FRAME.CUD : FARM_FRAME.LIE);
            if (--this.timer <= 0) this.standFor(60);
            break;
        case 'call':
            this.sprite.setFrame(this.species === 'Chicken' && this.rooster && this.anim < 15 ? FARM_FRAME.FLAP : FARM_FRAME.CALL);
            if (--this.timer <= 0) this.standFor(60);
            break;
        case 'root':
            // Pig snuffling in the ground with its snout, earth flying
            this.sprite.setFrame(Math.floor(this.anim / 6) % 2 ? FARM_FRAME.GRAZE : FARM_FRAME.CHEW);
            if (this.anim % 8 === 0) this.particles([0x6a4a2a, 0x8a6a4a], 0.4);
            if (Math.random() < 0.005) this.call(0.6);
            if (--this.timer <= 0) this.standFor(40);
            break;
        case 'wallow':
            // Rolling in the mud to keep cool, getting muddier
            this.sprite.setFrame(this.anim % 120 < 60 ? FARM_FRAME.SLEEP : FARM_FRAME.LIE);
            if (this.anim % 120 === 60) this.particles([0x5a3e22, 0x6a4a2a], 1, 6);
            this.mud = Math.min(1, this.mud + 0.003);
            if (--this.timer <= 0) { this.call(0.7); this.standFor(60); }
            break;
        case 'peck':
            // Pecking about for bits, little steps in between
            this.sprite.setFrame(this.anim % 40 < 24 ? (Math.floor(this.anim / 4) % 2 ? FARM_FRAME.PECK : FARM_FRAME.PECK2) : FARM_FRAME.LOOK);
            if (this.anim % 80 === 79) this.goTo(this.gridX + (Math.random() - 0.5) * 0.6, this.gridY + (Math.random() - 0.5) * 0.6, 'peck');
            else if (--this.timer <= 0) this.standFor(40);
            break;
        case 'scratch': {
            // Scratch scratch, step back, peck at what turned up
            const ph = this.anim % 40;
            this.sprite.setFrame(ph < 10 ? FARM_FRAME.WALK1 : ph < 20 ? FARM_FRAME.WALK3 : ph < 30 ? FARM_FRAME.PECK2 : FARM_FRAME.LOOK);
            if (ph === 5 || ph === 15) this.particles([0x8a6a4a, 0x6a8a3a], -0.6);
            if (--this.timer <= 0) this.standFor(40);
            break;
        }
        case 'dustbath':
            // Fluffed up in the dust, kicking it over herself
            this.sprite.setFrame(Math.floor(this.anim / 10) % 2 ? FARM_FRAME.FLUFF : FARM_FRAME.SIT);
            if (this.anim % 6 === 0) this.particles([0xc8a878, 0xd8b888], 0, 2);
            if (--this.timer <= 0) { this.sprite.setFrame(FARM_FRAME.FLAP); this.standFor(40); }
            break;
        case 'perched':
            this.sprite.setFrame(Math.floor(this.anim / 60) % 4 === 3 ? FARM_FRAME.SWISH : FARM_FRAME.STAND);
            if (this.anim % 90 === 0) this.sprite.setFlipX(!this.sprite.flipX);
            if (--this.timer <= 0) {
                // Jump down
                this.lift = 0;
                this.gridX += 0.9;
                this.gridY += 0.3;
                this.place();
                this.standFor(40);
            }
            break;
        case 'eatFood': {
            const food = this.task;
            const chick = this.species === 'Chicken';
            this.sprite.setFrame(chick ? (Math.floor(this.anim / 4) % 2 ? FARM_FRAME.PECK : FARM_FRAME.PECK2)
                : (Math.floor(this.anim / 10) % 2 ? FARM_FRAME.GRAZE : FARM_FRAME.CHEW));
            if (--this.timer <= 0) {
                this.timer = chick ? 30 : 70;
                if (!food || !farmFoods.includes(food) || food.bite()) {
                    this.task = null;
                    this.standFor(60);
                }
            }
            break;
        }
        case 'lay':
            // Sitting in the nest box, then a proud announcement
            this.sprite.setFrame(Math.floor(this.anim / 50) % 2 ? FARM_FRAME.FLUFF : FARM_FRAME.SIT);
            if (--this.timer <= 0) {
                const nest = this.task;
                this.task = null;
                if (nest) { layEgg(this.scene, nest); nest.user = null; }
                this.layTimer = 6000 + Math.floor(Math.random() * 6000);
                this.gridX += 1;
                this.standFor(20);
                this.call(); // "bawk bawk!" - the egg song
            }
            break;
        case 'sleep': {
            // Asleep in its spot; slow breathing. Morning: up and out
            const chick = this.species === 'Chicken';
            if (this.standingSleep) this.sprite.setFrame(FARM_FRAME.DOZE);
            else this.sprite.setFrame(chick ? (Math.floor(this.anim / 80) % 2 ? FARM_FRAME.SLEEP_IN : FARM_FRAME.SLEEP)
                : (Math.floor(this.anim / 90) % 2 ? FARM_FRAME.SLEEP_IN : FARM_FRAME.SLEEP));
            if (--this.timer <= 0) {
                this.timer = 600;
                if (farmDaytime()) {
                    this.lift = 0;
                    this.place();
                    this.standFor(30 + Math.floor(Math.random() * 300)); // they don't all get up at once
                }
            }
            break;
        }
        case 'petted':
            this.sprite.setFrame(this.species === 'Chicken' && !this.rooster ? FARM_FRAME.SIT : FARM_FRAME.HAPPY);
            if (this.pettedFrames === 0 && this.brushedFrames === 0 && --this.timer <= 0) this.standFor(60);
            break;
        }
        // Mud shows as a brown tint
        if (this.mud > 0.02) {
            const c = Phaser.Display.Color.Interpolate.ColorWithColor(
                Phaser.Display.Color.ValueToColor(0xffffff), Phaser.Display.Color.ValueToColor(0x8a6a4a), 100, Math.round(this.mud * 70));
            this.sprite.setTint(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
        } else {
            this.sprite.clearTint();
        }
    }

    particles(colours, dir = 0, n = 1) {
        const back = this.sprite.flipX ? 1 : -1;
        for (let i = 0; i < n; i++) {
            const s = this.scene.add.graphics();
            s.fillStyle(colours[Math.floor(Math.random() * colours.length)], 1);
            s.fillCircle(0, 0, 1.2 + Math.random() * 1.3);
            const x = this.sprite.x + (this.sprite.flipX ? -1 : 1) * this.sprite.displayWidth * 0.3, y = this.sprite.y - 4;
            s.setPosition(x, y);
            s.setDepth(this.sprite.depth + 0.1);
            const dx = dir ? dir * back * -(10 + Math.random() * 16) : (Math.random() - 0.5) * 30;
            this.scene.tweens.add({ targets: s, x: x + dx, y: { from: y - 8, to: y + 4 }, alpha: 0, duration: 500,
                ease: 'Quad.easeOut', onComplete: () => s.destroy() });
        }
    }

    hearts() {
        const now = this.scene.time.now;
        if (now - this.lastHeartAt < 700) return;
        this.lastHeartAt = now;
        const t = this.scene.add.text(this.sprite.x + (Math.random() - 0.5) * 16, this.sprite.y - this.sprite.displayHeight * 0.6, '♥', {
            fontSize: '13px', color: '#e8414f', stroke: '#ffffff', strokeThickness: 2
        });
        t.setOrigin(0.5);
        t.setDepth(1450);
        this.scene.tweens.add({ targets: t, y: t.y - 20, alpha: 0, duration: 1000, onComplete: () => t.destroy() });
    }

    // ✋ Petting
    pet() {
        if (this.state === 'walk' || this.state === 'sleep' || this.state === 'lay') return;
        // Sheep are a bit shy: sometimes they trot off instead
        if (this.species === 'Sheep' && this.state !== 'petted' && Math.random() < 0.02) {
            this.goTo(this.gridX + (Math.random() < 0.5 ? -1.5 : 1.5), this.gridY, 'graze');
            return;
        }
        this.pettedFrames = 20;
        this.hearts();
        if (Math.random() < 0.006) this.call(0.5);
    }

    // Grooming brush: dust and loose hair fly off; brushes the mud off the pig
    brush() {
        if (this.state === 'walk' || this.state === 'sleep' || this.state === 'lay' || this.species === 'Chicken') return;
        this.brushedFrames = 20;
        if (this.anim % 5 === 0) this.particles(this.mud > 0.05 ? [0x8a6a4a, 0x6a4a2a] : [0xd8c8a8, 0xb8a888], 0, 1);
        this.mud = Math.max(0, this.mud - 0.01);
        this.hearts();
    }
}

function updateFarm() {
    farmAnimals.forEach(a => a.update());
}
