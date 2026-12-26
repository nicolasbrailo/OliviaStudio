// ===========================
// PETS (sprite sheets made by tools/make_*_sprites.py)
// ===========================
// Example of using pixel-art sprite strips: a dog and a bunny that wander
// their room, one grid axis at a time, and react when clicked (bark, hearts,
// +1 coin). Strips are 32x32 frames, scaled 1.5x, outline #2e2b27.
// Dog frames (tools/make_dog_sprites.py): STAND 0, WAG 1, WALK 2-4, SIT 5,
// PANT 6 ... BARK 16, RUN 17. Bunny frames: see tools/make_bunny_sprites.py.
// Timers count frames (~60/s): use whole numbers and `<= 0` checks.

const DOG = { STAND: 0, WAG: 1, WALK: [2, 3, 4], SIT: 5, PANT: 6, BARK: 16 };
const BUNNY = { SIT: 0, HOP: [1, 2, 3] };
const pets = [];

function preloadPets(scene) {
    scene.load.spritesheet('dogGolden', 'assets/Dogs/Golden/Dog.png', { frameWidth: 32, frameHeight: 32 });
    scene.load.spritesheet('bunnyWhite', 'assets/Bunnies/White/Bunny.png', { frameWidth: 32, frameHeight: 32 });
}

function createPets(scene) {
    pets.push(makePet(scene, 'dog', 'dogGolden', 'garden', 4, 5));
    pets.push(makePet(scene, 'bunny', 'bunnyWhite', 'garden', 8, 3));
}

function makePet(scene, kind, tex, room, x, y) {
    const R = ROOMS[room];
    const pet = {
        kind, room, name: kind === 'dog' ? 'Dog' : 'Bunny', gx: R.x0 + x, gy: R.y0 + y, path: [], wait: 60, t: 0, happy: 0,
        sprite: scene.add.sprite(0, 0, tex, 0).setOrigin(0.5, 0.9).setScale(1.5).setInteractive({ useHandCursor: true })
    };
    pet.sprite.on('pointerdown', (p, lx, ly, e) => {
        e.stopPropagation();
        pet.happy = 90; pet.path = [];
        if (kind === 'dog') { Sounds.woof(1.1); showBubble(pet, 'Woof! 🐾', 1200); } else { Sounds.pop(); showBubble(pet, '💕', 1200); }
        addCoins(1, pet.sprite.x, pet.sprite.y - 40);
    });
    return pet;
}

function updatePets() {
    for (const P of pets) {
        const s = P.sprite, R = ROOMS[P.room];
        s.setVisible(P.room === currentRoomKey);
        P.t++;
        if (P.happy > 0) {
            P.happy--;
            s.setFrame(P.kind === 'dog' ? (P.happy % 20 < 10 ? DOG.WAG : DOG.PANT) : BUNNY.SIT);
        } else if (P.path.length) {
            const t = P.path[0], dx = t.x - P.gx, dy = t.y - P.gy, d = Math.hypot(dx, dy), sp = P.kind === 'dog' ? 0.045 : 0.035;
            if (d < sp) { P.gx = t.x; P.gy = t.y; P.path.shift(); }
            else { P.gx += dx / d * sp; P.gy += dy / d * sp; faceTowards(s, dx, dy); }
            const W = P.kind === 'dog' ? DOG.WALK : BUNNY.HOP;
            s.setFrame(W[Math.floor(P.t / 7) % W.length]);
        } else {
            s.setFrame(P.kind === 'dog' ? DOG.SIT : BUNNY.SIT);
            if (--P.wait <= 0) {
                const tx = R.x0 + 1 + Math.random() * (R.w - 2), ty = R.y0 + 1 + Math.random() * (R.h - 2);
                P.path = [{ x: tx, y: P.gy }, { x: tx, y: ty }];        // x first, then y
                P.wait = 90 + Math.floor(Math.random() * 240);
            }
        }
        const w = gridToWorld(P.gx, P.gy);
        s.setPosition(w.x, w.y).setDepth(100 + P.gx - R.x0 + P.gy - R.y0);
        updateBubble(P);
    }
}
