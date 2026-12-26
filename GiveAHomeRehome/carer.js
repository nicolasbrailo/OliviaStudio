// ===========================
// PRIYA, THE ANIMAL CARER (feeds and bathes the shelter animals)
// ===========================
// Owner asked: "make someone feed and bathe all animals except Mars and
// KitKat". Priya works 07:00-20:00 every day:
// - Feeding rounds (`CARER_FEEDS`): cat meals in the cats' dining room at
//   each meal, dog kibble/bone, bunny carrot/lettuce/hay, small pet seeds and
//   cucumber, farm hay/apples/corn (paddock by day, barn at night), fish
//   flakes + sea monkey food and the reptiles' crickets + turtle pellets
//   (those two only land while you watch the room: the tanks run only then).
//   She uses the same food objects as dropping them from a cupboard.
// - Between rounds (09:00-18:00) she bathes one animal at a time, the one
//   longest since its bath (every 2 game days): walks over, it keeps still
//   (pet()), bubbles and a scrub, "All clean ✨" (`animal.lastBath`).
//   Fish and reptiles aren't bathed. Mars and KitKat are the keeper's own
//   (kittens.js), never in these lists.
// Watched, you see her walk in and do it; otherwise it just happens.

const CARER_DESIGN = { name: 'Priya', sex: 'Female', age: 31, personality: 'Calm', skin: 2, hair: 2, hairColour: 0,
    shirt: 1, outfit: 0, bottoms: 0, glasses: 0, beard: 0, look: 0, hat: 0, top: 1 };
// [minute of day, room, foods [type, kind], line]
const CARER_FEEDS = [
    [7 * 60 + 2, 'dining', [['food'], ['food'], ['food'], ['food']], 'Breakfast, kitties! 🐟'],
    [7 * 60 + 15, 'paddock', [['farm', 'hay'], ['farm', 'apple'], ['farm', 'corn']], 'Morning, everyone! 🌾'],
    [7 * 60 + 30, 'dogDining', [['dog', 'kibble'], ['dog', 'kibble'], ['dog', 'bone']], 'Breakfast, doggies! 🦴'],
    [8 * 60, 'bunnyDining', [['bunny', 'carrot'], ['bunny', 'lettuce'], ['bunny', 'hay']], 'Fresh veggies! 🥕'],
    [8 * 60 + 30, 'smallDining', [['small', 'seeds'], ['small', 'sunflower'], ['small', 'cucumber']], 'Seed time, little ones! 🌻'],
    [9 * 60, 'aquarium', [['aqua', 'flakes'], ['aqua', 'smfood']], 'Fish food! 🐠'],
    [10 * 60, 'reptiles', [['rept', 'crickets'], ['rept', 'pellets']], 'Lunch for the reptiles 🦗'],
    [12 * 60 + 2, 'dining', [['food'], ['food'], ['food']], 'Lunch time, kitties! 🐟'],
    [13 * 60, 'bunnyDining', [['bunny', 'hay'], ['bunny', 'lettuce']], 'More hay! 🌾'],
    [15 * 60 + 2, 'dining', [['food'], ['food']], 'Snack time! 🐟'],
    [17 * 60, 'aquarium', [['aqua', 'flakes']], 'Dinner, fishies! 🐠'],
    [17 * 60 + 30, 'dogDining', [['dog', 'kibble'], ['dog', 'sausage'], ['dog', 'kibble']], 'Dinner, doggies! 🌭'],
    [18 * 60 + 2, 'dining', [['food'], ['food'], ['food'], ['food']], 'Dinner, kitties! 🐟'],
    [18 * 60 + 30, 'bunnyDining', [['bunny', 'carrot'], ['bunny', 'hay']], 'Supper, bunnies! 🥕'],
    [19 * 60, 'smallDining', [['small', 'seeds'], ['small', 'cucumber']], 'Supper, little ones! 🥒'],
    [19 * 60 + 45, 'barn', [['farm', 'hay'], ['farm', 'hay']], 'Night night, farm friends! 🌙']
];
let carer = null;     // { queue, job, walker, tag, done: {key}, rest }

function createCarer(scene) {
    makeKeeperTexture(scene, CARER_DESIGN, 'carerTex');
    carer = { scene, queue: [], job: null, walker: null, tag: null, done: {}, rest: 300 };
}

function carerAnimals() {
    const all = [];
    if (typeof cats !== 'undefined') all.push(...cats);
    if (typeof dogs !== 'undefined') all.push(...dogs);
    if (typeof bunnies !== 'undefined') all.push(...bunnies);
    if (typeof smallPets !== 'undefined') all.push(...smallPets);
    if (typeof farmAnimals !== 'undefined') all.push(...farmAnimals);
    return all.filter(a => a.sprite && !a.adopted && a.room && ROOMS[a.room]);
}

function carerEntry(roomKey) {
    const room = ROOMS[roomKey], link = Object.values(room.links)[0];
    return link ? { x: link.x + (link.wall === 'left' ? 0.8 : 0), y: link.y + (link.wall === 'back' ? 0.8 : 0) } : randomSpotIn(room);
}

function carerDrop() {
    const C = carer;
    if (C.walker) { C.walker.sprite.destroy(); if (C.walker.extra) C.walker.extra.destroy(); if (C.walker.bubble) C.walker.bubble.destroy(); C.walker = null; }
    if (C.tag) { C.tag.destroy(); C.tag = null; }
}
function carerWalker(room, path, extra) {
    const C = carer;
    carerDrop();
    C.walker = new TownPerson(C.scene, room, path, { texture: 'carerTex', speed: 0.032 });
    if (extra) C.walker.extra = C.scene.add.text(0, 0, extra, { fontSize: '12px' }).setOrigin(0.5, 1);
    C.tag = C.scene.add.text(0, 0, '🩺 Priya (animal carer)', { fontSize: '10px', color: '#ffffff', backgroundColor: '#3a7ad8cc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
}
function carerSay(text) {
    const w = carer.walker;
    if (!w || w.room !== currentRoomKey) return;
    if (w.bubble) w.bubble.destroy();
    w.bubble = carer.scene.add.text(0, 0, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setDepth(1450);
    if (typeof noteTalk === 'function') noteTalk(w, text);
    const b = w.bubble;
    carer.scene.time.delayedCall(2600, () => { if (w.bubble === b) { b.destroy(); w.bubble = null; } });
}

// Put the food down (the same objects as dropping it from the cupboard)
function carerPutFood(scene, room, foods, at) {
    foods.forEach(([type, kind], i) => {
        const gx = at.x + (i % 2 ? 0.5 : -0.4) + (Math.random() - 0.5) * 0.3, gy = at.y + (i - foods.length / 2) * 0.35;
        if (type === 'food') foodItems.push(new Food(scene, Math.round(gx), Math.round(gy), Math.floor(Math.random() * Math.min(FOOD_TYPES, 6)), true));
        else if (type === 'dog') { dogFoods.push(new DogFood(scene, gx, gy, kind)); dogs.forEach(d => { if (d.hunger > 20 && d.isFree()) { d.hunger = Math.max(d.hunger, 61); d.timer = 0; } }); }
        else if (type === 'bunny') { bunnyFoods.push(new BunnyFood(scene, gx, gy, kind)); bunnies.forEach(b => { if (b.hunger > 25 && b.state === 'sit') b.hunger = Math.max(b.hunger, 61); }); }
        else if (type === 'small') dropSmallFood(scene, gx, gy, kind);
        else if (type === 'farm') dropFarmFood(scene, room, gx, gy, kind);
        else if (type === 'aqua' && currentRoomKey === 'aquarium' && typeof aquarium !== 'undefined' && aquarium) {
            const b = tankBounds(kind === 'flakes' ? aquarium.big : aquarium.sea);
            feedAquarium(scene, kind, (b.x1 + b.x2) / 2 + (Math.random() - 0.5) * 20, (b.y1 + b.y2) / 2);
        } else if (type === 'rept' && currentRoomKey === 'reptiles' && typeof reptileHouse !== 'undefined' && reptileHouse) {
            const b = tankBounds(kind === 'crickets' ? reptileHouse.frog : reptileHouse.turtle);
            feedReptiles(scene, kind, (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2);
        }
    });
}

function carerStart(job) {
    const C = carer, scene = C.scene;
    C.job = job; job.t = 0;
    const room = ROOMS[job.room];
    if (job.kind === 'feed') {
        // Where to put it: the middle of a dining room, or by the tanks
        const tankRoom = job.room === 'aquarium' || job.room === 'reptiles';
        job.at = tankRoom ? { x: room.x0 + room.w / 2, y: room.y0 + room.h / 2 + 1 } : { x: room.x0 + room.w / 2 + (Math.random() - 0.5) * 2, y: room.y0 + room.h / 2 + (Math.random() - 0.5) * 1.5 };
        job.time = job.room === currentRoomKey ? 0 : 240;             // offscreen: just a little while
        carerWalker(job.room, [carerEntry(job.room), { x: job.at.x - 0.8, y: job.at.y }, { x: job.at.x - 0.8, y: job.at.y + 0.01, wait: 99999, pose: KEEPER_FRAMES.crouch }],
            job.foods[0][0] === 'aqua' ? '🐟' : job.foods[0][0] === 'rept' ? '🦗' : '🥣');
        carerSay(job.line);
    } else {
        // A bath: over to the animal
        const a = job.animal, g = a.gridX != null ? { x: a.gridX, y: a.gridY } : screenToGrid(a.sprite.x, a.sprite.y);
        if (a.pet) a.pet();                              // stays put while she comes over
        job.at = { x: Phaser.Math.Clamp(g.x - 0.8, room.x0 + 1, room.x0 + room.w - 2), y: Phaser.Math.Clamp(g.y, room.y0 + 1, room.y0 + room.h - 2) };
        job.time = 360;
        carerWalker(job.room, [carerEntry(job.room), job.at, { x: job.at.x, y: job.at.y + 0.01, wait: 99999, pose: KEEPER_FRAMES.crouch }], '🧽');
        carerSay(pick(['Bath time! 🛁', `Time for a wash, ${a.label || 'sweetie'}! 🫧`, 'Let\'s get you squeaky clean! 🧼']));
    }
}

function carerFinish() {
    const C = carer, J = C.job;
    if (J.kind === 'feed') carerPutFood(C.scene, J.room, J.foods, J.at);
    else {
        J.animal.lastBath = gameMinutes;
        if (J.room === currentRoomKey && J.animal.sprite.visible) {
            const s = J.animal.sprite;
            const t = C.scene.add.text(s.x, s.y - 36, '✨ All clean! ✨', { fontSize: '11px', color: '#2e2b27', backgroundColor: '#e8f8ffee', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setDepth(1455);
            C.scene.tweens.add({ targets: t, y: t.y - 16, alpha: 0, delay: 1000, duration: 700, onComplete: () => t.destroy() });
        }
    }
    carerSay(J.kind === 'feed' ? pick(['Enjoy! 😊', 'Eat up! 💚', 'There you go!']) : pick(['Good as new! ✨', 'So fluffy! 🥰']));
    C.job = null; C.rest = 90 + Math.floor(Math.random() * 120);
    C.scene.time.delayedCall(1800, () => { if (!carer.job) carerDrop(); });
}

function updateCarer(scene) {
    if (!carer) return;
    const C = carer, t = minuteOfDay(), day = Math.floor(gameMinutes / 1440);
    const hired = typeof hasUnlock !== 'function' || hasUnlock('carer');
    if (!hired || keeperNight() || t < 7 * 60 || t >= 20 * 60 + 30) { if (C.job) { C.job = null; carerDrop(); } C.queue = []; return; }
    // Feeding rounds come due
    CARER_FEEDS.forEach(([at, room, foods, line], i) => {
        const key = day + ':' + i;
        if (t >= at && t < at + 120 && !C.done[key] && ROOMS[room] && !(typeof roomLocked === 'function' && roomLocked(room))) { C.done[key] = true; C.queue.push({ kind: 'feed', room, foods, line }); }
    });
    if (!C.job && --C.rest <= 0) {
        if (C.queue.length) carerStart(C.queue.shift());
        else if (t >= 9 * 60 && t < 18 * 60) {
            // A bath for whoever's waited longest (every 2 game days)
            const a = carerAnimals().filter(o => o.sprite.visible && (o.lastBath == null || gameMinutes - o.lastBath > 2 * 1440) && !o.held)
                .sort((x, y) => (x.lastBath || -1e9) - (y.lastBath || -1e9))[0];
            if (a) carerStart({ kind: 'bath', room: a.room, animal: a });
            else C.rest = 600;
        } else C.rest = 300;
    }
    const J = C.job;
    if (!J) return;
    const w = C.walker, on = w && w.room === currentRoomKey;
    if (w) { w.sprite.setVisible(on); C.tag.setVisible(on); if (w.extra) w.extra.setVisible(on); if (w.bubble) w.bubble.setVisible(on); }
    if (on) { w.update(); C.tag.setPosition(w.sprite.x, w.sprite.y - KEEPER_H * w.sprite.scaleY - 2); }
    // Arrived (or not watched): count down the job
    const arrived = !on || (w.wait > 1000);
    if (!arrived) return;
    J.t++;
    if (J.kind === 'bath') {
        const a = J.animal;
        if (!a.sprite.visible || a.room !== J.room || a.adopted) { C.job = null; C.rest = 60; carerDrop(); return; }
        if (on && J.t % 25 === 0) {
            if (a.pet) a.pet();                         // keeps still for it
            const s = a.sprite;
            for (let n = 0; n < 2; n++) {
                const b = scene.add.text(s.x + (Math.random() - 0.5) * 36, s.y - 10 - Math.random() * 20, pick(['🫧', '🫧', '💧']), { fontSize: '10px' }).setOrigin(0.5).setDepth(1449);
                scene.tweens.add({ targets: b, y: b.y - 20, alpha: 0, duration: 900, onComplete: () => b.destroy() });
            }
        } else if (!on && J.t % 25 === 0 && a.pet) { /* nothing to see */ }
        // It wandered off: follow it
        if (on && J.t % 60 === 0 && a.gridX != null && Math.abs(a.gridX - (w.gx + 0.8)) + Math.abs(a.gridY - w.gy) > 1.4) {
            const room = ROOMS[J.room], to = { x: Phaser.Math.Clamp(a.gridX - 0.8, room.x0 + 1, room.x0 + room.w - 2), y: a.gridY };
            w.path = [{ x: w.gx, y: w.gy }, to, { x: to.x, y: to.y + 0.01, wait: 99999, pose: KEEPER_FRAMES.crouch }]; w.i = 1; w.wait = 0;
        }
        if (on && J.t === 120) carerSay('*scrub scrub* 🧽');
        if (on && J.t === 240) carerSay('*rinse* 🚿');
    }
    if (J.t >= (J.time || 120)) carerFinish();
}
