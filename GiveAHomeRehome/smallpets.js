// ===========================
// SMALL PETS: hamster, gerbils and mice, their three rooms, food and toys
// ===========================
// Built like the bunny and dog areas: their own playroom (ROOMS.smallPlay),
// dining room (smallDining) and garden (smallGarden), reached through the
// 🐹 Small Pets door in the cats' playroom. Only small pets live there.
//
// Sprites: tools/make_smallpet_sprites.py → assets/SmallPets/<Species>_<Coat>/Pet.png
// (32x32 frames facing right, see SMALL_FRAME).
//
// Realistic touches: one Syrian hamster (they live alone, so it has its own
// house) and pairs of gerbils and mice (they need company and share the nest
// box). Hamsters and mice are night animals: they sleep a lot in the day and
// run on the wheel in the evening and at night; gerbils nap on and off. They
// move in quick dashes with stops to sniff; sit up to look out; groom their
// faces; the hamster stuffs food into its cheek pouches and carries it home
// to hoard; gerbils take sand baths and drum their back feet; they dig, run
// through tubes and the log, and drink from the water bottle. Stroked with ✋
// they keep still for a little while, then get wriggly and scurry off.

const SMALL_FRAME = {
    SIT: 0, TWITCH: 1, RUN_A: 2, RUN_B: 3, UP: 4, GROOM: 5, EAT: 6, CHEW: 7,
    SLEEP: 8, SLEEP_IN: 9, POUCH: 10, DIG: 11, PETTED: 12
};
const SMALL_SPECIES = {
    Hamster: { label: 'Syrian Hamster', coats: ['Golden', 'Cream', 'Panda'], speed: 0.034, voice: 1.4, count: 1 },
    Gerbil: { label: 'Gerbil', coats: ['Agouti', 'Black', 'Argente'], speed: 0.05, voice: 1.6, count: 2 },
    Mouse: { label: 'Mouse', coats: ['White', 'Brown', 'Pied'], speed: 0.056, voice: 1.9, count: 2 }
};
const SMALL_ROOMS = ['smallPlay', 'smallDining', 'smallGarden'];
const SMALL_FOOD_KINDS = ['seeds', 'sunflower', 'cucumber'];
const SAVED_SMALL_KEY = 'giveAHomeRehome.smallPets';
const SMALL_SCALE = 1.75;

let smallPets = [];
let smallFoods = [];
let smallSpots = null; // houses, wheel, tube, sand bath, bowls, bottle, dig box, log
let smallWheel = null;
let exBall = null;     // the exercise ball from the menu

function preloadSmallPets(scene) {
    for (const [sp, info] of Object.entries(SMALL_SPECIES)) {
        for (const coat of info.coats) {
            scene.load.spritesheet(`sp_${sp}_${coat}`, `assets/SmallPets/${sp}_${coat}/Pet.png`, { frameWidth: 32, frameHeight: 32 });
        }
    }
}

// ---------------------------
// Pictures: food and the exercise ball
// ---------------------------
function makeSmallPetTextures(scene) {
    if (scene.textures.exists('sf_seeds')) return;
    let g = scene.make.graphics({ x: 0, y: 0, add: false });
    // A little heap of seed mix
    g.fillStyle(0xc9a46a, 1);
    g.fillEllipse(20, 26, 30, 12);
    const seedCols = [0xe8d39a, 0x8a6a3a, 0xf1e6c8, 0x6b8a3a, 0xd98b3a, 0x3a3430];
    for (let i = 0; i < 26; i++) {
        g.fillStyle(seedCols[i % seedCols.length], 1);
        const a = i * 2.4, r = (i % 7) * 1.7;
        g.fillEllipse(20 + Math.cos(a) * r * 1.6, 23 + Math.sin(a) * r * 0.6 - (7 - r) * 0.6, 4, 2.6);
    }
    g.generateTexture('sf_seeds', 40, 36);
    g.destroy();

    g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Sunflower seeds: grey-and-white striped
    for (const [x, y, a] of [[12, 20, -0.4], [22, 17, 0.3], [27, 25, -0.2], [16, 27, 0.5]]) {
        g.fillStyle(0x3a3634, 1);
        g.fillEllipse(x, y, 11, 6);
        g.fillStyle(0xeae6dc, 1);
        g.fillRect(x - 4, y - 0.6 + a, 8, 1.2);
        g.fillRect(x - 3, y - 2 + a, 6, 0.8);
        g.lineStyle(1, 0x1e1a17, 1);
        g.strokeEllipse(x, y, 11, 6);
    }
    g.generateTexture('sf_sunflower', 40, 36);
    g.destroy();

    g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Cucumber slice
    g.fillStyle(0x3f7a2e, 1);
    g.fillEllipse(20, 20, 28, 20);
    g.fillStyle(0xcfe6a0, 1);
    g.fillEllipse(20, 20, 23, 16);
    g.fillStyle(0xe8f4c8, 1);
    g.fillEllipse(20, 20, 13, 8);
    g.fillStyle(0xf6f8e0, 1);
    for (let i = 0; i < 6; i++) g.fillEllipse(20 + Math.cos(i) * 5, 20 + Math.sin(i) * 3, 2.4, 1.6);
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeEllipse(20, 20, 28, 20);
    g.generateTexture('sf_cucumber', 40, 36);
    g.destroy();

    g = scene.make.graphics({ x: 0, y: 0, add: false });
    drawExBall(g, 20, 20, 15, 0);
    g.generateTexture('exBallIcon', 40, 40);
    g.destroy();
}

// Clear plastic exercise ball with air slots and a screw-on door
function drawExBall(g, cx, cy, r, spin) {
    g.fillStyle(0x9fd8f0, 0.28);
    g.fillCircle(cx, cy, r);
    g.lineStyle(1.5, 0x4aa3c8, 0.9);
    for (let i = 0; i < 3; i++) {          // seam lines that turn as it rolls
        const a = spin + i * Math.PI / 3;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.35);
        g.lineTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r * 0.35);
        g.strokePath();
    }
    g.fillStyle(0x4aa3c8, 0.8);             // air slots
    for (let i = 0; i < 6; i++) {
        const a = spin * 1.3 + i * Math.PI / 3;
        g.fillEllipse(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72, 3, 1.6);
    }
    g.fillStyle(0xffffff, 0.6);             // shine
    g.fillEllipse(cx - r * 0.4, cy - r * 0.45, r * 0.5, r * 0.28);
    g.lineStyle(1.5, 0x2e6f8e, 1);
    g.strokeCircle(cx, cy, r);
}

// ---------------------------
// Food dropped from the menu (small pets dining room)
// ---------------------------
class SmallFood {
    constructor(scene, gx, gy, kind) {
        this.scene = scene;
        this.kind = kind;
        this.gridX = gx;
        this.gridY = gy;
        this.bites = 4;
        this.reserved = null;
        const p = bunnyScreen(gx, gy);
        this.sprite = scene.add.image(p.x, p.y, `sf_${kind}`);
        this.sprite.setOrigin(0.5, 0.7);
        this.sprite.setScale(0.55);
        this.sprite.setDepth(50 + gx + gy);
    }

    bite(all = false) {
        this.bites = all ? 0 : this.bites - 1;
        this.sprite.setScale(0.55 * (0.4 + 0.6 * this.bites / 4));
        if (this.bites <= 0) {
            this.sprite.destroy();
            smallFoods = smallFoods.filter(f => f !== this);
            return true;
        }
        return false;
    }
}

function dropSmallFood(scene, gx, gy, kind) {
    smallFoods.push(new SmallFood(scene, gx, gy, kind));
    smallPets.forEach(p => {
        if (p.hunger > 25 && p.isFree()) { p.hunger = Math.max(p.hunger, 61); p.timer = 0; }
    });
    const fan = smallPets.find(p => p.room === 'smallDining' && p.sprite.visible);
    if (fan) fan.squeak(1);
}

// ---------------------------
// The exercise ball: a hamster or mouse climbs in and rolls about the room
// (gerbils don't go in: their tails can get hurt, so vets advise against it)
// ---------------------------
class ExerciseBall {
    constructor(scene, roomKey, gx, gy) {
        this.scene = scene;
        this.room = roomKey;
        const room = ROOMS[roomKey];
        this.gx = Phaser.Math.Clamp(gx, room.x0 + 1, room.x0 + room.w - 2);
        this.gy = Phaser.Math.Clamp(gy, room.y0 + 1, room.y0 + room.h - 2);
        this.rider = null;
        this.cooldown = 30;
        this.spin = 0;
        this.dir = { x: 1, y: 0 };
        this.shadow = scene.add.graphics();
        this.shadow.fillStyle(0x000000, 0.18);
        this.shadow.fillEllipse(0, 0, 30, 10);
        this.g = scene.add.graphics();
        this.draw();
    }

    draw() {
        const p = bunnyScreen(this.gx, this.gy);
        this.shadow.setPosition(p.x, p.y);
        this.shadow.setDepth(50 + this.gx + this.gy);
        this.g.clear();
        drawExBall(this.g, 0, 0, 18, this.spin);
        this.g.setPosition(p.x, p.y - 18);
        this.g.setDepth(100 + this.gx + this.gy + 0.5); // over the rider inside
    }

    update() {
        if (this.rider) {
            const r = this.rider;
            const room = ROOMS[this.room];
            // Rolls in the direction the animal runs; turns at walls and now and then
            const sp = 0.03;
            let nx = this.gx + this.dir.x * sp, ny = this.gy + this.dir.y * sp;
            const out = nx < room.x0 + 0.8 || nx > room.x0 + room.w - 1.8 || ny < room.y0 + 0.8 || ny > room.y0 + room.h - 1.8;
            if (out || Math.random() < 0.008) {
                const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
                this.dir = dirs[Math.floor(Math.random() * 4)];
                if (out) {
                    // a little bump off the wall
                    this.scene.tweens.add({ targets: this.g, x: this.g.x - 2, duration: 50, yoyo: true });
                }
                return;
            }
            this.gx = nx;
            this.gy = ny;
            this.spin += 0.12;
            r.gridX = this.gx;
            r.gridY = this.gy;
            const sdx = this.dir.x - this.dir.y;
            r.sprite.setFlipX(sdx < 0);
            r.anim++;
            r.sprite.setFrame(Math.floor(r.anim / 4) % 2 ? SMALL_FRAME.RUN_A : SMALL_FRAME.RUN_B);
            const p = bunnyScreen(this.gx, this.gy);
            r.sprite.setPosition(p.x, p.y - 5);
            r.sprite.setDepth(100 + this.gx + this.gy);
            this.draw();
            if (--r.timer <= 0) this.letOut();
        } else if (this.cooldown > 0) {
            this.cooldown--;
        } else {
            // Someone curious comes over and climbs in
            const keen = smallPets.filter(p => p.room === this.room && p.species !== 'Gerbil' && p.isFree() && p.energy > 30);
            if (keen.length) {
                const p = keen[Math.floor(Math.random() * keen.length)];
                this.cooldown = 99999; // reserved
                p.goTo(this.gx - 0.6, this.gy + 0.05, 'exBall', this);
            } else {
                this.cooldown = 240;
            }
        }
    }

    climbIn(pet) {
        if (this.rider || exBall !== this) { pet.sitFor(30); return; }
        this.rider = pet;
        pet.state = 'inBall';
        pet.timer = 480 + Math.floor(Math.random() * 360); // 8-14 s
        pet.gridX = this.gx;
        pet.gridY = this.gy;
        this.dir = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }][Math.floor(Math.random() * 4)];
    }

    letOut() {
        const pet = this.rider;
        this.rider = null;
        this.cooldown = 1200; // 20 s before anyone else has a go
        if (!pet) return;
        pet.gridX = this.gx - 0.6;
        pet.gridY = this.gy + 0.05;
        pet.place();
        pet.state = 'groom'; // climbs out and has a wash
        pet.timer = 120;
        pet.anim = 0;
    }

    destroy() {
        this.letOut();
        this.g.destroy();
        this.shadow.destroy();
    }
}

function dropExerciseBall(scene, roomKey, gx, gy) {
    if (exBall) {
        smallPets.forEach(p => { if (p.target && p.target.data === exBall) p.sitFor(20); });
        exBall.destroy();
    }
    exBall = new ExerciseBall(scene, roomKey, gx, gy);
    exBall.cooldown = 40;
}

// The hamster wheel spins while someone runs in it
function drawWheel(w) {
    const g = w.g;
    const p = bunnyScreen(w.x, w.y);
    const cx = p.x, cy = p.y - 28, R = 26;
    g.clear();
    // Stand
    g.fillStyle(0xd8c7a8, 1);
    g.fillRect(cx - 3, cy, 6, 28);
    g.fillEllipse(cx, p.y, 26, 8);
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeRect(cx - 3, cy, 6, 28);
    // Wheel (seen a bit from the side, so an ellipse)
    g.fillStyle(0xf2a33a, 0.25);
    g.fillEllipse(cx, cy, R * 1.25, R * 2);
    g.lineStyle(3, 0xf2a33a, 1);
    g.strokeEllipse(cx, cy, R * 1.25, R * 2);
    g.lineStyle(1.5, 0xd27f1a, 1);
    for (let i = 0; i < 6; i++) {
        const a = w.angle + i * Math.PI / 3;
        g.lineBetween(cx, cy, cx + Math.cos(a) * R * 0.6, cy + Math.sin(a) * R);
    }
    // Running rungs on the rim
    g.fillStyle(0xd27f1a, 1);
    for (let i = 0; i < 12; i++) {
        const a = w.angle + i * Math.PI / 6;
        g.fillCircle(cx + Math.cos(a) * R * 0.62, cy + Math.sin(a) * R, 1.3);
    }
    g.fillStyle(0x8a5a2a, 1);
    g.fillCircle(cx, cy, 3);
    g.setDepth(50 + w.x + w.y);
    w.runPoint = { x: cx, y: cy + R - 2 };
}

function updateSmallPetThings() {
    if (smallWheel && smallWheel.user) {
        smallWheel.angle += smallWheel.speed;
        drawWheel(smallWheel);
    }
    if (exBall) exBall.update();
}

// ---------------------------
// The rooms
// ---------------------------
function particles(scene, x, y, depth, colours, dir = 0, n = 1) {
    for (let i = 0; i < n; i++) {
        const s = scene.add.graphics();
        s.fillStyle(colours[Math.floor(Math.random() * colours.length)], 1);
        s.fillCircle(0, 0, 1 + Math.random());
        s.setPosition(x, y);
        s.setDepth(depth);
        const dx = dir ? dir * (8 + Math.random() * 14) : (Math.random() - 0.5) * 24;
        scene.tweens.add({ targets: s, x: x + dx, y: { from: y - 6, to: y + 3 }, alpha: 0, duration: 450,
            ease: 'Quad.easeOut', onComplete: () => s.destroy() });
    }
}

function drawRoofHouse(scene, gx, gy, a, b, h, wall, roof, doorSide = 'front') {
    const g = scene.add.graphics();
    const P = drawIsoBox(g, gx, gy, a, b, h, { left: wall, right: Phaser.Display.Color.IntegerToColor(wall).darken(12).color, top: wall });
    // Arched door in the front (left) face
    const d = P(gx, gy + b, 0);
    g.fillStyle(0x2a1a10, 1);
    g.fillRect(d.x - 5, d.y - 9, 10, 8);
    g.fillCircle(d.x, d.y - 9, 5);
    // Pitched roof
    const ridgeZ = h + 12, o = 0.12;
    const poly = (pts, colour) => {
        g.fillStyle(colour, 1);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        pts.slice(1).forEach(p => g.lineTo(p.x, p.y));
        g.closePath();
        g.fillPath();
        g.lineStyle(1.5, 0x2e2b27, 1);
        g.strokePath();
    };
    poly([P(gx + a + o, gy - b - o, h), P(gx + a + o, gy + b + o, h), P(gx + a + o, gy, ridgeZ)], wall);
    poly([P(gx - a - o, gy + b + o, h), P(gx + a + o, gy + b + o, h), P(gx + a + o, gy, ridgeZ), P(gx - a - o, gy, ridgeZ)], roof);
    g.setDepth(50 + gx + gy + b);
    return { x: gx, y: gy + b + 0.35 };
}

// A tube/log lying along grid x from x1 to x2 at row y
function drawTube(scene, x1, x2, y, body, ring, depthBias = 0) {
    const g = scene.add.graphics();
    const a = bunnyScreen(x1, y), b = bunnyScreen(x2, y);
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = a.x + (b.x - a.x) * t, yy = a.y + (b.y - a.y) * t - 8;
        g.fillStyle(i % 3 === 0 ? ring : body, 1);
        g.fillEllipse(x, yy, 14, 17);
    }
    g.lineStyle(1.5, 0x2e2b27, 1);
    g.strokeEllipse(b.x, b.y - 8, 14, 17);
    g.fillStyle(0x2a1a10, 1);          // dark open ends
    g.fillEllipse(b.x, b.y - 8, 9, 12);
    g.fillEllipse(a.x, a.y - 8, 9, 12);
    g.setDepth(50 + x2 + y + depthBias);
    return { a: { x: x1 - 0.5, y }, b: { x: x2 + 0.5, y } };
}

function createSmallPlayroom(scene) {
    const room = ROOMS.smallPlay;
    const x0 = room.x0, y0 = room.y0;
    // Scattered paper bedding
    const bed = scene.add.graphics();
    for (let i = 0; i < 160; i++) {
        // evenly scattered (R2 sequence), little curled paper flakes
        const fx = (i * 0.7548776662) % 1, fy = (i * 0.5698402910) % 1;
        const p = bunnyScreen(x0 + 0.3 + fx * (room.w - 1.3), y0 + 0.3 + fy * (room.h - 1.3));
        bed.fillStyle([0xfaf3e0, 0xe2d2a8, 0xd9c79a][i % 3], 1);
        bed.fillEllipse(p.x, p.y, 4 + (i % 3), 2);
    }
    bed.setDepth(2);

    const hamsterHouse = drawRoofHouse(scene, x0 + 2.4, y0 + 2.2, 0.7, 0.6, 22, 0xc89b62, 0xb0503a);
    // Nest box: a round ceramic igloo the gerbils and mice share
    const ig = scene.add.graphics();
    const ip = bunnyScreen(x0 + 2.5, y0 + 6.4);
    ig.fillStyle(0xf2b6c6, 1);
    ig.fillEllipse(ip.x, ip.y - 10, 46, 34);
    ig.fillStyle(0xf6ccd8, 1);
    ig.fillEllipse(ip.x - 6, ip.y - 18, 18, 10);
    ig.fillStyle(0x2a1a10, 1);
    ig.fillEllipse(ip.x + 6, ip.y - 4, 14, 14);
    ig.lineStyle(1.5, 0x2e2b27, 1);
    ig.strokeEllipse(ip.x, ip.y - 10, 46, 34);
    ig.setDepth(50 + x0 + 2.5 + y0 + 6.4);
    const nest = { x: x0 + 3.1, y: y0 + 6.9 };

    // Wheel
    smallWheel = { x: x0 + 10, y: y0 + 5, angle: 0, speed: 0, user: null, g: scene.add.graphics() };
    drawWheel(smallWheel);

    // Plastic tube to run through, sand bath (gerbils love these)
    const tube = drawTube(scene, x0 + 6, x0 + 9, y0 + 7.4, 0x7fc8e8, 0x4aa3c8);
    const sb = scene.add.graphics();
    const sp = bunnyScreen(x0 + 6.4, y0 + 3.4);
    sb.fillStyle(0x8fb8d8, 1);
    sb.fillEllipse(sp.x, sp.y + 2, 58, 26);
    sb.fillStyle(0xe8d6a4, 1);
    sb.fillEllipse(sp.x, sp.y, 50, 20);
    sb.lineStyle(1.5, 0x2e2b27, 1);
    sb.strokeEllipse(sp.x, sp.y + 2, 58, 26);
    sb.setDepth(4);
    return { hamsterHouse, nest, tube, sandBath: { x: x0 + 6.4, y: y0 + 3.4 }, wheelSpot: { x: x0 + 10, y: y0 + 5.1 } };
}

function createSmallDining(scene) {
    const room = ROOMS.smallDining;
    const x0 = room.x0, y0 = room.y0;
    const g = scene.add.graphics();
    const bowl = (gx, gy, fill, dots) => {
        const p = bunnyScreen(gx, gy);
        g.fillStyle(0xd06a5a, 1);
        g.fillEllipse(p.x, p.y + 2, 26, 12);
        g.fillStyle(0xe88a78, 1);
        g.fillEllipse(p.x, p.y - 1, 24, 10);
        g.fillStyle(fill, 1);
        g.fillEllipse(p.x, p.y - 1, 18, 6);
        for (let i = 0; i < 8; i++) {
            g.fillStyle(dots[i % dots.length], 1);
            g.fillCircle(p.x - 6 + (i * 5) % 13, p.y - 2 + (i % 3), 1.2);
        }
        g.lineStyle(1.5, 0x2e2b27, 1);
        g.strokeEllipse(p.x, p.y - 1, 24, 10);
    };
    bowl(x0 + 3, y0 + 3.4, 0xc9a46a, [0xe8d39a, 0x6b8a3a, 0x3a3430]);
    bowl(x0 + 5.4, y0 + 4.2, 0x9fd36a, [0xd94a3a, 0xf08a24]);
    g.setDepth(50 + x0 + y0 + 7);
    // Water bottle on the back wall, with a metal spout
    const b = scene.add.graphics();
    const bp = bunnyScreen(x0 + 7, y0 + 0.6);
    b.fillStyle(0xbfe6f6, 0.8);
    b.fillRoundedRect(bp.x - 6, bp.y - 52, 12, 30, 4);
    b.fillStyle(0x7fc8e8, 0.9);
    b.fillRoundedRect(bp.x - 5, bp.y - 40, 10, 17, 3);
    b.fillStyle(0x9aa3ab, 1);
    b.fillRect(bp.x - 1.5, bp.y - 23, 3, 12);
    b.lineStyle(1.5, 0x2e2b27, 1);
    b.strokeRoundedRect(bp.x - 6, bp.y - 52, 12, 30, 4);
    b.setDepth(12);
    // Hay pile in the corner
    const hay = scene.add.graphics();
    const hp = bunnyScreen(x0 + 1.4, y0 + 5);
    for (let i = 0; i < 40; i++) {
        hay.lineStyle(1.5, [0xd8c06a, 0xc9a94a, 0xe8d690][i % 3], 1);
        const a = (i * 0.7) % Math.PI;
        hay.lineBetween(hp.x - 16 + (i * 7) % 32, hp.y - (i % 5) * 2, hp.x - 16 + (i * 7) % 32 + Math.cos(a) * 9, hp.y - (i % 5) * 2 - Math.sin(a) * 5);
    }
    hay.setDepth(50 + x0 + y0 + 6);
    return { bowls: [{ x: x0 + 2.4, y: y0 + 3.4 }, { x: x0 + 4.8, y: y0 + 4.2 }], bottle: { x: x0 + 7, y: y0 + 1.3 } };
}

function createSmallGarden(scene) {
    const room = ROOMS.smallGarden;
    const x0 = room.x0, y0 = room.y0;
    decorateLawn(scene, room, 'smallGarden');
    // Sandbox for digging
    const sb = scene.add.graphics();
    drawIsoBox(sb, x0 + 4, y0 + 6, 1.2, 0.9, 6, { left: 0xb98a55, right: 0xa07444, top: 0xe8d6a4 });
    sb.setDepth(4);
    // Hollow log to run through
    const log = drawTube(scene, x0 + 7, x0 + 9.5, y0 + 3, 0x8a5a32, 0x6b4224);
    // Wooden arch bridge
    const br = scene.add.graphics();
    const p1 = bunnyScreen(x0 + 8, y0 + 6.5);
    br.lineStyle(5, 0xb98a55, 1);
    br.beginPath();
    br.arc(p1.x, p1.y + 8, 22, Math.PI * 1.15, Math.PI * 1.85);
    br.strokePath();
    br.setDepth(50 + x0 + 8 + y0 + 6.5);
    return { dig: { x: x0 + 4, y: y0 + 6 }, log };
}

function createSmallPetRooms(scene) {
    makeSmallPetTextures(scene);
    smallSpots = Object.assign({}, createSmallPlayroom(scene), createSmallDining(scene), createSmallGarden(scene));

    let saved = [];
    try {
        saved = JSON.parse(localStorage.getItem(SAVED_SMALL_KEY)) || [];
    } catch (e) {
        saved = [];
    }
    // One hamster, two gerbils, two mice (keeping coats from last time)
    for (const [sp, info] of Object.entries(SMALL_SPECIES)) {
        const had = saved.filter(s => s && s.species === sp && info.coats.includes(s.coat)).map(s => s.coat);
        const fresh = Phaser.Utils.Array.Shuffle(info.coats.filter(c => !had.includes(c)));
        for (let i = 0; i < Math.max(info.count, Math.min(info.count + 2, had.length)); i++) {   // + ones people brought in (reception.js)
            const coat = had[i] || fresh.shift() || info.coats[0];
            if (!scene.textures.exists(`sp_${sp}_${coat}`)) continue;
            const s = randomSpotIn(ROOMS.smallPlay);
            smallPets.push(new SmallPet(scene, sp, coat, s.x + Math.random() * 0.5, s.y + Math.random() * 0.5));
        }
    }
    try {
        localStorage.setItem(SAVED_SMALL_KEY, JSON.stringify(smallPets.map(p => ({ name: p.name, species: p.species, coat: p.coat }))));
    } catch (e) {
        console.warn('Could not save small pets:', e);
    }
}

// ---------------------------
// The animals
// ---------------------------
class SmallPet {
    constructor(scene, species, coat, gx, gy) {
        this.scene = scene;
        this.species = species;
        this.coat = coat;
        this.name = null; // named when adopted
        this.info = SMALL_SPECIES[species];
        this.room = 'smallPlay';
        this.gridX = gx;
        this.gridY = gy;
        this.sprite = scene.add.sprite(0, 0, `sp_${species}_${coat}`, SMALL_FRAME.SIT);
        this.sprite.setOrigin(0.5, 0.95);
        this.sprite.setScale(SMALL_SCALE);
        this.sprite.setFlipX(Math.random() < 0.5);
        this.state = 'sit';
        this.timer = 30 + Math.floor(Math.random() * 120);
        this.anim = 0;
        this.hunger = Math.random() * 40;
        this.energy = 50 + Math.random() * 50;
        this.target = null;
        this.route = null;
        this.walkAxis = 'x';
        this.burst = 0;      // frames left in this dash
        this.pause = 0;      // frames left in a sniffing stop
        this.pouch = false;  // hamster with stuffed cheeks
        this.pettedFrames = 0;
        this.petTime = 0;
        this.lastHeartAt = 0;
        this.voicePitch = this.info.voice * (0.95 + Math.random() * 0.1);
        this.voiceTimer = 1800 + Math.floor(Math.random() * 3000);
        this.place();
    }

    get label() {
        return this.name || `${this.coat} ${this.info.label}`;
    }

    place(lift = 0) {
        const p = bunnyScreen(this.gridX, this.gridY);
        this.sprite.setPosition(p.x, p.y - lift);
        this.sprite.setDepth(100 + this.gridX + this.gridY);
    }

    isFree() {
        return ['sit', 'groom', 'lookout'].includes(this.state) && !this.route && this.sprite.visible && !this.pouch;
    }

    sitFor(frames) {
        this.state = 'sit';
        this.timer = frames;
        this.sprite.setVisible(true);
        this.sprite.setAngle(0);
    }

    // How likely it is to go for a sleep now: hamsters and mice sleep in the day
    sleepiness() {
        const h = (typeof minuteOfDay === 'function' ? minuteOfDay() : 600) / 60;
        const day = h >= 7 && h < 19;
        if (this.species === 'Hamster') return day ? 0.45 : 0.06;
        if (this.species === 'Mouse') return day ? 0.3 : 0.08;
        return 0.15; // gerbils nap on and off all day and night
    }

    // ---- Moving: quick dashes along one grid axis, stopping to sniff
    goTo(x, y, then = 'sit', data = null) {
        this.target = { x, y, then, data };
        this.state = 'walk';
        this.walkAxis = Math.random() < 0.5 ? 'x' : 'y';
        this.burst = 20 + Math.floor(Math.random() * 40);
        this.pause = 0;
        this.sprite.setVisible(true);
    }

    goToRoom(roomKey, x, y, then = 'sit', data = null) {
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
        if (this.pause > 0) {
            // Stopped to sniff the air, whiskers going
            this.pause--;
            this.sprite.setFrame(this.pouch ? SMALL_FRAME.POUCH :
                Math.floor(this.pause / 6) % 2 ? SMALL_FRAME.TWITCH : SMALL_FRAME.SIT);
            if (this.pause === 0) this.burst = 20 + Math.floor(Math.random() * 50);
            return;
        }
        if (this.walkAxis === 'x' && Math.abs(dx) < 0.01) this.walkAxis = 'y';
        else if (this.walkAxis === 'y' && Math.abs(dy) < 0.01) this.walkAxis = 'x';
        const speed = this.info.speed * (this.pouch ? 0.8 : 1);
        let mx = 0, my = 0;
        if (this.walkAxis === 'x') mx = Math.sign(dx) * Math.min(Math.abs(dx), speed);
        else my = Math.sign(dy) * Math.min(Math.abs(dy), speed);
        this.gridX += mx;
        this.gridY += my;
        if (Math.abs(mx - my) > 0.001) this.sprite.setFlipX(mx - my < 0);
        this.anim++;
        const fast = this.species === 'Hamster' ? 6 : 4;
        if (this.pouch) {
            this.sprite.setFrame(SMALL_FRAME.POUCH);
            this.place(Math.floor(this.anim / fast) % 2);
        } else {
            this.sprite.setFrame(Math.floor(this.anim / fast) % 2 ? SMALL_FRAME.RUN_A : SMALL_FRAME.RUN_B);
            // Gerbils bound along with little hops
            this.place(this.species === 'Gerbil' ? Math.abs(Math.sin(this.anim * 0.4)) * 2 : 0);
        }
        this.energy -= 0.004;
        if (--this.burst <= 0 && t.then !== 'door') this.pause = 15 + Math.floor(Math.random() * 35);
    }

    // ---- Deciding what to do next
    decide() {
        if (this.hunger > 60) {
            const food = smallFoods.find(f => !f.reserved);
            if (food) {
                food.reserved = this;
                this.goToRoom('smallDining', food.gridX - 0.4, food.gridY - 0.1, 'food', food);
            } else {
                const b = smallSpots.bowls[Math.floor(Math.random() * 2)];
                this.goToRoom('smallDining', b.x, b.y, 'bowl');
            }
            return;
        }
        if (this.energy < 25 || Math.random() < this.sleepiness() * 0.5) {
            this.goHome('sleep');
            return;
        }
        const r = Math.random();
        if (r < 0.2) {
            const s = randomSpotIn(ROOMS[this.room]);
            this.goTo(s.x + Math.random() - 0.5, s.y + Math.random() - 0.5, 'sit');
        } else if (r < 0.3) {
            const others = SMALL_ROOMS.filter(k => k !== this.room);
            const k = others[Math.floor(Math.random() * others.length)];
            const s = randomSpotIn(ROOMS[k]);
            this.goToRoom(k, s.x, s.y, 'sit');
        } else if (r < 0.4) {
            this.startGroom();
        } else if (r < (this.species === 'Gerbil' ? 0.58 : 0.47)) {
            this.startLookout();
        } else {
            this.roomActivity();
        }
    }

    roomActivity() {
        const r = Math.random();
        if (this.room === 'smallPlay') {
            const night = this.sleepiness() < 0.1;
            const wheelChance = this.species === 'Gerbil' ? 0.15 : night ? 0.5 : 0.25;
            if (r < wheelChance && !smallWheel.user) {
                smallWheel.user = this; // reserved
                this.goTo(smallSpots.wheelSpot.x, smallSpots.wheelSpot.y, 'wheel');
            } else if (r < wheelChance + 0.2) {
                const t = smallSpots.tube;
                const fromA = Math.random() < 0.5;
                this.goTo((fromA ? t.a : t.b).x, (fromA ? t.a : t.b).y, 'tube', { tube: t, fromA });
            } else if (r < wheelChance + (this.species === 'Gerbil' ? 0.55 : 0.3)) {
                const s = smallSpots.sandBath;
                this.goTo(s.x + (Math.random() - 0.5) * 0.6, s.y + (Math.random() - 0.5) * 0.4, 'sandbath');
            } else {
                const s = randomSpotIn(ROOMS.smallPlay);
                this.goTo(s.x, s.y, 'dig'); // burrowing in the bedding
            }
        } else if (this.room === 'smallDining') {
            if (r < 0.5) this.goTo(smallSpots.bottle.x, smallSpots.bottle.y, 'drink');
            else {
                const b = smallSpots.bowls[Math.floor(Math.random() * 2)];
                this.goTo(b.x, b.y, 'bowl');
            }
        } else {
            if (r < 0.35) {
                this.goTo(smallSpots.dig.x + (Math.random() - 0.5) * 1.4, smallSpots.dig.y + (Math.random() - 0.5), 'dig');
            } else if (r < 0.6) {
                const t = smallSpots.log;
                const fromA = Math.random() < 0.5;
                this.goTo((fromA ? t.a : t.b).x, (fromA ? t.a : t.b).y, 'tube', { tube: t, fromA });
            } else {
                const s = randomSpotIn(ROOMS.smallGarden);
                this.goTo(s.x, s.y, 'graze'); // nibbling grass and dandelions
            }
        }
    }

    // Hamster: its own house; gerbils and mice: the shared nest box
    goHome(then) {
        const h = this.species === 'Hamster' ? smallSpots.hamsterHouse : smallSpots.nest;
        this.goToRoom('smallPlay', h.x, h.y, then);
    }

    startGroom() {
        this.state = 'groom';
        this.timer = 120 + Math.floor(Math.random() * 90);
        this.anim = 0;
    }

    startLookout() {
        this.state = 'lookout';
        this.timer = 90 + Math.floor(Math.random() * 90);
        this.anim = 0;
        // Gerbils drum their back feet when excited or alarmed
        if (this.species === 'Gerbil' && Math.random() < 0.3) this.thump();
    }

    thump() {
        this.floatText('*thump thump*', '#6b4a2a', '10px');
        this.scene.tweens.add({ targets: this.sprite, y: this.sprite.y - 1.5, duration: 35, yoyo: true, repeat: 3 });
        if (this.room === currentRoomKey && !roomTransitioning) CatSounds.thump(4, 0.7);
    }

    // ---- Arriving somewhere
    arrive(what, data) {
        this.anim = 0;
        if (what === 'door') {
            this.walkThroughDoor();
        } else if (what === 'bowl') {
            this.state = 'eat';
            this.timer = 150 + Math.floor(Math.random() * 120);
        } else if (what === 'graze') {
            this.state = 'eat';
            this.timer = 120;
        } else if (what === 'food') {
            if (!smallFoods.includes(data)) { this.sitFor(20); return; }
            this.sprite.setFlipX((data.gridX - this.gridX) - (data.gridY - this.gridY) < 0);
            this.foodTarget = data;
            // The hamster fills its cheek pouches to take home; the others eat it there
            this.state = this.species === 'Hamster' && data.kind !== 'cucumber' ? 'stuff' : 'eatFood';
            this.timer = this.state === 'stuff' ? 100 : 70;
        } else if (what === 'hoard' || what === 'sleep') {
            // Into the house/nest (hidden)
            this.sprite.setVisible(false);
            this.state = what === 'hoard' ? 'hoarding' : 'sleep';
            this.timer = what === 'hoard' ? 150 : 900 + Math.floor(Math.random() * 1500);
        } else if (what === 'wheel') {
            if (smallWheel.user && smallWheel.user !== this) { this.sitFor(30); return; }
            smallWheel.user = this;
            this.state = 'wheel';
            this.timer = 360 + Math.floor(Math.random() * 600);
            this.sprite.setFlipX(false);
        } else if (what === 'tube') {
            this.sprite.setVisible(false);
            this.state = 'tube';
            this.task = data;
            this.timer = 50 + Math.floor(Math.random() * 40);
        } else if (what === 'sandbath') {
            this.state = 'sandbath';
            this.timer = 150;
        } else if (what === 'dig') {
            this.state = 'dig';
            this.timer = 90 + Math.floor(Math.random() * 90);
        } else if (what === 'drink') {
            this.state = 'drink';
            this.timer = 100;
            this.sprite.setFlipX(true);
        } else if (what === 'exBall') {
            if (data && data === exBall) data.climbIn(this);
            else this.sitFor(30);
        } else {
            this.sitFor(60 + Math.floor(Math.random() * 120));
        }
    }

    squeak(count = 1) {
        if (!this.sprite.visible) return;
        this.floatText(count > 1 ? 'eek eek' : 'eek', '#c4607a', '10px');
        if (this.room === currentRoomKey && !roomTransitioning) CatSounds.squeak(this.voicePitch, count, 0.45);
    }

    floatText(text, color, size) {
        const t = this.scene.add.text(this.sprite.x, this.sprite.y - 30, text, {
            fontSize: size, color, backgroundColor: '#fffdf4', padding: { x: 3, y: 1 }, fontStyle: 'bold'
        });
        t.setOrigin(0.5);
        t.setDepth(1450);
        this.scene.tweens.add({ targets: t, y: t.y - 12, alpha: { from: 1, to: 0 }, delay: 500, duration: 700, onComplete: () => t.destroy() });
    }

    // ---- Every frame
    update() {
        if (this.pettedFrames > 0) this.pettedFrames--;
        if (this.hunger < 100 && !['eat', 'eatFood', 'sleep'].includes(this.state)) this.hunger += 0.008;
        if (this.state !== 'sleep' && this.energy > 0) this.energy -= 0.004;
        if (this.state !== 'sleep' && --this.voiceTimer <= 0) {
            this.voiceTimer = 1800 + Math.floor(Math.random() * 3000); // every 30-80 s; they're mostly quiet
            if (this.sprite.visible && this.state !== 'inBall') this.squeak(Math.random() < 0.3 ? 2 : 1);
        }
        this.anim++;

        switch (this.state) {
        case 'walk':
            this.updateWalk();
            break;
        case 'sit':
            this.sprite.setFrame(Math.random() < 0.08 ? SMALL_FRAME.TWITCH : SMALL_FRAME.SIT);
            if (--this.timer <= 0) this.decide();
            break;
        case 'groom':
            // Washing its face with its front paws
            this.sprite.setFrame(Math.floor(this.anim / 10) % 3 === 2 ? SMALL_FRAME.UP : SMALL_FRAME.GROOM);
            if (--this.timer <= 0) this.sitFor(40);
            break;
        case 'lookout':
            // Up on its hind legs, looking around
            this.sprite.setFrame(SMALL_FRAME.UP);
            if (this.anim % 50 === 0) this.sprite.setFlipX(!this.sprite.flipX);
            if (--this.timer <= 0) this.sitFor(30);
            break;
        case 'eat':
            // Sitting up, nibbling with food in its paws
            this.sprite.setFrame(Math.floor(this.anim / 7) % 2 ? SMALL_FRAME.EAT : SMALL_FRAME.CHEW);
            this.hunger = Math.max(0, this.hunger - 0.35);
            if (--this.timer <= 0) this.sitFor(40);
            break;
        case 'eatFood': {
            const food = this.foodTarget;
            this.sprite.setFrame(Math.floor(this.anim / 6) % 2 ? SMALL_FRAME.EAT : SMALL_FRAME.CHEW);
            if (--this.timer <= 0) {
                this.timer = 70;
                this.hunger = Math.max(0, this.hunger - 22);
                if (!food || !smallFoods.includes(food) || food.bite() || this.hunger < 5) {
                    this.foodTarget = null;
                    if (food && smallFoods.includes(food)) food.reserved = null;
                    this.startGroom();
                }
            }
            break;
        }
        case 'stuff': {
            // Stuffing its cheek pouches, cheeks getting fatter
            this.sprite.setFrame(this.timer < 40 ? SMALL_FRAME.POUCH : Math.floor(this.anim / 5) % 2 ? SMALL_FRAME.EAT : SMALL_FRAME.CHEW);
            if (--this.timer <= 0) {
                const food = this.foodTarget;
                this.foodTarget = null;
                if (food && smallFoods.includes(food)) food.bite(true);
                this.pouch = true;
                this.goHome('hoard'); // carries it home to its hoard
            }
            break;
        }
        case 'hoarding':
            // In its house, emptying its pouches into the hoard (and having a nibble)
            if (--this.timer <= 0) {
                this.pouch = false;
                this.hunger = Math.max(0, this.hunger - 40);
                this.comeOut();
                this.startGroom();
            }
            break;
        case 'sleep':
            // Curled up asleep in the house / nest box (hidden)
            this.energy = Math.min(100, this.energy + 0.1);
            if (--this.timer <= 0 || this.hunger > 85) {
                this.comeOut();
                this.startGroom(); // waking up: a good wash first
            }
            break;
        case 'wheel': {
            // Running on the wheel: it spins under its feet
            const w = smallWheel;
            w.speed = this.species === 'Hamster' ? 0.16 : 0.22;
            if (w.runPoint) this.sprite.setPosition(w.runPoint.x, w.runPoint.y);
            this.sprite.setDepth(50 + w.x + w.y + 0.5);
            this.sprite.setFrame(Math.floor(this.anim / 3) % 2 ? SMALL_FRAME.RUN_A : SMALL_FRAME.RUN_B);
            this.energy -= 0.02;
            if (--this.timer <= 0) {
                w.user = null;
                w.speed = 0;
                this.gridX = smallSpots.wheelSpot.x - 0.2;
                this.gridY = smallSpots.wheelSpot.y + 0.9;
                this.place();
                this.sitFor(60);
            }
            break;
        }
        case 'tube':
            // Inside the tube/log; pops out of the other end
            if (--this.timer <= 0) {
                const { tube, fromA } = this.task;
                const out = fromA ? tube.b : tube.a;
                this.gridX = out.x + (fromA ? 0.3 : -0.3);
                this.gridY = out.y;
                this.sprite.setFlipX(!fromA);
                this.task = null;
                this.comeOut();
                if (Math.random() < 0.4) this.startLookout(); else this.sitFor(50);
            }
            break;
        case 'sandbath': {
            // Rolling in the sand to clean its coat
            const phase = Math.floor(this.anim / 25) % 2;
            this.sprite.setFrame(phase ? SMALL_FRAME.PETTED : SMALL_FRAME.SLEEP);
            this.sprite.setAngle(phase ? Math.sin(this.anim * 0.3) * 40 : 0);
            if (this.anim % 6 === 0) particles(this.scene, this.sprite.x, this.sprite.y - 2, this.sprite.depth + 0.1, [0xe8d6a4, 0xd9c48a]);
            if (--this.timer <= 0) {
                this.sprite.setAngle(0);
                this.startGroom();
            }
            break;
        }
        case 'dig': {
            this.sprite.setFrame(Math.floor(this.anim / 3) % 2 ? SMALL_FRAME.DIG : SMALL_FRAME.RUN_B);
            if (this.anim % 4 === 0) {
                const cols = this.room === 'smallGarden' ? [0xe8d6a4, 0xd9c48a] : [0xfaf3e0, 0xe2d2a8];
                particles(this.scene, this.sprite.x, this.sprite.y - 2, this.sprite.depth + 0.1, cols, this.sprite.flipX ? 1 : -1);
            }
            if (--this.timer <= 0) this.sitFor(40);
            break;
        }
        case 'drink':
            // Sitting up licking the bottle's spout
            this.sprite.setFrame(Math.floor(this.anim / 8) % 2 ? SMALL_FRAME.UP : SMALL_FRAME.GROOM);
            if (--this.timer <= 0) this.sitFor(30);
            break;
        case 'inBall':
            break; // the ball moves it (ExerciseBall.update)
        case 'petted':
            this.sprite.setFrame(SMALL_FRAME.PETTED);
            if (this.pettedFrames > 0) {
                this.petTime++;
                if (this.petTime > 200) {
                    // Had enough: wriggles away
                    this.petTime = 0;
                    if (Math.random() < 0.5) this.squeak(1);
                    const s = randomSpotIn(ROOMS[this.room]);
                    this.goTo(s.x, s.y, 'sit');
                    this.burst = 80;
                }
            } else if (--this.timer <= 0) {
                this.startGroom(); // tidies its fur after being stroked
            }
            break;
        }
    }

    comeOut() {
        this.sprite.setVisible(true);
        this.sprite.setAngle(0);
        this.place();
    }

    // ---- Stroked with the ✋ (gently!)
    pet() {
        if (!this.sprite.visible || this.state === 'inBall' || this.state === 'wheel') return;
        this.pettedFrames = 20;
        if (['sit', 'groom', 'lookout', 'eat'].includes(this.state) || (this.state === 'walk' && this.pause > 0 && !this.route)) {
            if (this.state !== 'petted') this.petTime = 0;
            this.state = 'petted';
            this.timer = 30;
        }
        if (this.state !== 'petted') return;
        const now = this.scene.time.now;
        if (now - this.lastHeartAt > 800) {
            this.lastHeartAt = now;
            const t = this.scene.add.text(this.sprite.x + (Math.random() - 0.5) * 8, this.sprite.y - 26, '♥', {
                fontSize: '10px', color: '#e8414f', stroke: '#ffffff', strokeThickness: 2
            });
            t.setOrigin(0.5);
            t.setDepth(1450);
            this.scene.tweens.add({ targets: t, y: t.y - 16, alpha: 0, duration: 900, onComplete: () => t.destroy() });
        }
    }
}
