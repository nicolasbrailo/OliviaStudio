// ===========================
// STAFF: a receptionist, café workers and care workers
// ===========================
// Owner asked: "get people who do Stella's jobs and work at the front
// reception and the café". All wear the keeper's uniform colour.
// - Rosa, the receptionist, stands at the front desk (beside the keeper's
//   spot), types, greets adopters, and if nobody helps an adopter for ~20 s
//   she fills in the adoption form herself.
// - Kim (barista, behind the café counter) and Ben (waiter: carries coffee
//   and cake from the counter to the tables and back).
// - Sam and Nadia, care workers: each picks a chore or mess from the to-do
//   list (not the ones only the keeper can do: meals, adopters, shopping,
//   phone, meet-ups), goes to that room and does it (it says "👷 Sam" on
//   the list). You only see them when you look at that room; elsewhere the
//   job just takes its time. The keeper still earns coins only for her own jobs.

const STAFF_HELPERS = ['Sam', 'Nadia'];
const ROSA_SPOT = { x: RECEPTION_X0 + 7.1, y: 3.3 };
let staff = null;

function staffDesign(sex, age, extra) {
    const d = Object.assign(randomKeeperDesign(), { sex, age, glasses: 0, beard: 0, hat: 0 }, extra || {});
    d.hair = sex === 'Female' ? pick([1, 2, 3, 4]) : pick([0, 4, 5, 6]);
    d.outfit = sex === 'Female' ? pick([0, 2]) : 0;
    if (keeperDesign) d.shirt = keeperDesign.shirt;          // the centre's uniform
    return d;
}

function staffTag(scene, text, colour = '#3a7a5acc') {
    return scene.add.text(0, 0, text, { fontSize: '9px', color: '#ffffff', backgroundColor: colour, padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
}

function createStaff(scene) {
    staff = { scene, helpers: [], t: 0 };
    makeKeeperTexture(scene, staffDesign('Female', 34), 'staffRosa');
    makeKeeperTexture(scene, staffDesign('Male', 22, { top: 2 }), 'staffBen');
    makeKeeperTexture(scene, staffDesign('Female', 27, { top: 3 }), 'staffKim');
    // Receptionist
    const rosa = new TownPerson(scene, 'reception', [{ ...ROSA_SPOT }, { x: ROSA_SPOT.x, y: ROSA_SPOT.y + 0.01, wait: 999999 }], { texture: 'staffRosa', speed: 0.01 });
    rosa.face = 1;
    staff.rosa = rosa; staff.rosaTag = staffTag(scene, 'Rosa (reception)');
    // Café: Kim replaces the old barista, Ben waits on tables
    const C = CAFE_X0;
    if (reception.barista) { reception.barista.sprite.destroy(); reception.people = reception.people.filter(p => p !== reception.barista); }
    const kim = new TownPerson(scene, 'cafe', [{ x: C + 4, y: 0.25 }, { x: C + 4, y: 0.25, wait: 400, pose: KEEPER_FRAMES.eat }, { x: C + 5.2, y: 0.25, wait: 300 }],
        { texture: 'staffKim', speed: 0.012, lines: ['Welcome to Paws Café! ☕', 'Fresh cupcakes! 🧁', 'One latte coming up!', 'Order for table two! 🔔'] });
    const ben = new TownPerson(scene, 'cafe', [{ x: C + 4.5, y: 1.9, wait: 120 }, { x: C + 2.5, y: 1.9 }, { x: C + 2.5, y: 4.2, wait: 150 }, { x: C + 2.5, y: 1.9 },
        { x: C + 4.5, y: 1.9, wait: 120 }, { x: C + 4.5, y: 6.5, wait: 150 }, { x: C + 4.5, y: 1.9 }, { x: C + 6.8, y: 1.9 }, { x: C + 6.8, y: 3.8, wait: 150 }, { x: C + 6.8, y: 1.9 }],
        { texture: 'staffBen', speed: 0.03, extra: '☕', lines: ['Here you go! ☕', 'Enjoy! 😊', 'Careful, it\'s hot!'] });
    reception.barista = kim;
    reception.people.push(kim, ben);
    staff.cafe = [[kim, staffTag(scene, 'Kim (barista)')], [ben, staffTag(scene, 'Ben (waiter)')]];
    // Care workers
    STAFF_HELPERS.forEach((name, i) => {
        const key = 'staffHelper' + i;
        makeKeeperTexture(scene, staffDesign(i ? 'Female' : 'Male', 24 + i * 6, { top: 1 }), key);
        staff.helpers.push({ name, key, task: null, walker: null, tag: null, rest: 600 + i * 900, t: 0 });
    });
}

// Jobs the care workers may take: the plain chores and messes
function helperCanTake(t) {
    return !t.noJob && !t.taken && t.room && t.room !== 'keeperHome' && t.room !== 'bathroom';
}

function helperStart(h) {
    const scene = staff.scene;
    const t = tasks.find(helperCanTake);
    if (!t) { h.rest = 600; return; }
    t.taken = h.name;
    t.text = t.text.replace(/ 👷 .*$/, '') + ` 👷 ${h.name}`;
    h.task = t; h.t = 900 + Math.floor(Math.random() * 600);      // how long it takes when you're not watching
    // In through a door of that room, over to the job
    const room = ROOMS[t.room], link = Object.values(room.links)[0];
    const entry = link ? { x: link.x + (link.wall === 'left' ? 0.8 : 0), y: link.y + (link.wall === 'back' ? 0.8 : 0) } : randomSpotIn(room);
    const spot = { x: t.x + 0.05, y: t.y + 0.05 };
    const pose = t.frame === 'crouch' ? KEEPER_FRAMES.crouch : t.frame === 'sweep' ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.eat;
    h.walker = new TownPerson(scene, t.room, [entry, spot, { x: spot.x, y: spot.y + 0.01, wait: 220, pose }, { x: spot.x, y: spot.y + 0.02 }],
        { texture: h.key, speed: 0.03, once: () => helperFinish(h, true) });
    h.walker.extra = scene.add.text(0, 0, t.emoji || '🧹', { fontSize: '12px' }).setOrigin(0.5, 1);
    h.tag = staffTag(scene, `${h.name} (care worker)`, '#5a7ad8cc');
}

function helperFinish(h, done) {
    const t = h.task;
    if (done && t && tasks.includes(t)) {
        if (!t.valid || t.valid()) { if (t.done) t.done(); }
        removeTask(t);
        if (h.walker && h.walker.room === currentRoomKey) {
            const s = h.walker.sprite;
            const b = staff.scene.add.text(s.x, s.y - KEEPER_H - 6, pick(['Done! ✨', 'All clean! 🧽', 'That\'s sorted! 👍']), { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 3, y: 2 } }).setOrigin(0.5, 1).setDepth(1450);
            staff.scene.tweens.add({ targets: b, alpha: 0, delay: 1500, duration: 500, onComplete: () => b.destroy() });
        }
    } else if (t) { t.taken = null; t.text = t.text.replace(/ 👷 .*$/, ''); }
    if (h.walker) { h.walker.sprite.destroy(); if (h.walker.extra) h.walker.extra.destroy(); if (h.walker.bubble) h.walker.bubble.destroy(); h.walker = null; }
    if (h.tag) { h.tag.destroy(); h.tag = null; }
    h.task = null; h.rest = 400 + Math.floor(Math.random() * 600);
}

function updateStaff(scene) {
    if (!staff) return;
    const cur = currentRoomKey, night = keeperNight();
    // Rosa at the desk (home at night)
    const rosaHired = typeof hasUnlock !== 'function' || hasUnlock('rosa');
    const R = staff.rosa, rOn = cur === 'reception' && !night && rosaHired;
    R.sprite.setVisible(rOn); staff.rosaTag.setVisible(rOn);
    if (rOn) {
        R.update();
        // typing away: hands up and down
        R.place(Math.floor(scene.game.loop.frame / 20) % 2 ? KEEPER_FRAMES.eat : KEEPER_FRAMES.stand);
    }
    staff.rosaTag.setPosition(R.sprite.x, R.sprite.y - KEEPER_H * R.sprite.scaleY - 2);
    const A = reception && reception.adopter;
    if (A && A.state === 'desk' && !night && rosaHired) {
        A.rosaT = (A.rosaT || 0) + 1;
        if (A.rosaT === 90 && rOn) rosaSay(`Hello ${A.name}! Someone will be right with you 😊`);
        // Nobody came to help: Rosa does the form herself
        const keeperHelping = adoptPanel || (keeper && keeper.room === 'reception' && keeper.player > 0 && Math.abs(keeper.gx - DESK_STAFF.x) < 1.5);
        if (A.rosaT > 1200 && !keeperHelping && A.give) { if (rOn) rosaSay(`Thank you, ${A.name}! We'll find it a lovely home 💕`); acceptGivenPet(scene, 'Rosa'); }
        else if (A.rosaT > 1200 && !keeperHelping) {
            const list = adoptCandidates(A.kind);
            if (list.length) { if (rOn) rosaSay(`I'll help you! Let's find you a ${ADOPT_KINDS[A.kind].word} 📋`); completeAdoption(scene, pick(list), A.kind, 'Rosa'); }
            else if (A.rosaT > 2400) { if (rOn) rosaSay(`Sorry, no ${ADOPT_KINDS[A.kind].word}s right now 😔`); adopterLeave(null); }
        }
    }
    // Café staff name tags
    for (const [p, tag] of staff.cafe) { tag.setVisible(cur === 'cafe'); tag.setPosition(p.sprite.x, p.sprite.y - KEEPER_H * p.sprite.scaleY - 2); }
    // Care workers
    for (const h of staff.helpers) {
        if (!h.task) {
            if (night || (typeof hasUnlock === 'function' && !hasUnlock('helpers'))) continue;
            if (--h.rest <= 0) helperStart(h);
            continue;
        }
        // The job went away (the keeper did it, or it sorted itself out)
        if (!tasks.includes(h.task) || (h.task.valid && !h.task.valid()) || night) { helperFinish(h, false); continue; }
        const w = h.walker, on = w.room === cur;
        w.sprite.setVisible(on); if (w.extra) w.extra.setVisible(on); h.tag.setVisible(on);
        if (on) { w.update(); if (!h.walker) continue; }
        else if (--h.t <= 0) { helperFinish(h, true); continue; }
        h.tag.setPosition(w.sprite.x, w.sprite.y - KEEPER_H * w.sprite.scaleY - 2);
    }
}

function rosaSay(text) {
    const R = staff.rosa;
    if (R.bubble) R.bubble.destroy();
    R.bubble = staff.scene.add.text(0, 0, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 4, y: 2 }, wordWrap: { width: 170 } }).setOrigin(0.5, 1).setDepth(1450);
    if (typeof noteTalk === 'function') noteTalk(R, text);
    const b = R.bubble;
    staff.scene.time.delayedCall(3000, () => { if (R.bubble === b) { b.destroy(); R.bubble = null; } });
}
