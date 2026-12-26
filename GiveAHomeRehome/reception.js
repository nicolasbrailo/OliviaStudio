// ===========================
// FRONT RECEPTION, CAFÉ AND ADOPTERS (area 'centre')
// ===========================
// Owner asked: "make a front reception and a café and make random people
// come to adopt a pet". The reception (x0 790) is the front door of the
// adoption centre (from the High Street) with a door through to the cats'
// playroom; the café (x0 820) is next to it.
// Adopters: a made-up person comes in now and then (09:00-18:00) wanting a
// cat, dog, bunny or small pet and waits at the desk ("🐾 Help … adopt" goes
// to the top of the to-do list). Walk the keeper behind the desk: the
// adoption form opens, you pick the animal, they NAME it (the plan from the
// start: pets are unnamed until adopted) and take it home. +15 coins; the
// "Adopted!" board remembers them (giveAHomeRehome.adoptions). The pet
// leaves the shelter (removed from its list + save); the next time the game
// opens a new rescue fills the empty place.

const RECEPTION_X0 = 790, CAFE_X0 = 820;
const DESK_STAFF = { x: RECEPTION_X0 + 6, y: 3.3 };
const DESK_VISITOR = { x: RECEPTION_X0 + 6, y: 5.9 };
const RECEPTION_ENTRY = { x: RECEPTION_X0 + 0.8, y: 5 };
const CAFE_COUNTER = { x: CAFE_X0 + 4.5, y: 1.9 };
const ADOPTIONS_KEY = 'giveAHomeRehome.adoptions';

const ADOPTER_NAMES = ['Emma', 'Oliver', 'Amelia', 'Noah', 'Sophie', 'Arjun', 'Grace', 'Leo M.', 'Zara', 'Finn', 'Maya', 'Tom', 'Priya', 'Jack', 'Chloe', 'Omar', 'Lily', 'Sam', 'Ava', 'Ben', 'Isla', 'Kai', 'Ruby', 'Mr. Patel', 'Mrs. Jones'];
const PET_NAMES = ['Luna', 'Milo', 'Bella', 'Oscar', 'Daisy', 'Simba', 'Coco', 'Biscuit', 'Pepper', 'Shadow', 'Ginger', 'Mochi', 'Pumpkin', 'Socks', 'Nala', 'Teddy',
    'Willow', 'Peanut', 'Cookie', 'Ziggy', 'Honey', 'Pip', 'Marble', 'Waffles', 'Bean', 'Clover', 'Sunny', 'Toffee', 'Juniper', 'Rocket'];
const ADOPT_KINDS = {
    cat: { word: 'cat', emoji: '🐱', list: () => cats },
    dog: { word: 'dog', emoji: '🐶', list: () => dogs },
    bunny: { word: 'bunny', emoji: '🐰', list: () => bunnies },
    small: { word: 'small pet', emoji: '🐹', list: () => smallPets }
};

let reception = null;     // { scene, board, adopter, timer, cafePeople, barista }
let adoptions = [];       // [{ pet, label, emoji, by }]
let adoptPanel = null, adoptPanelUsed = false;
let receptionButton = null;

// ---------------------------
// Drawing the two rooms
// ---------------------------
function createReception(scene) {
    reception = { scene, adopter: null, timer: 600, people: [] };
    try { adoptions = JSON.parse(localStorage.getItem(ADOPTIONS_KEY)) || []; } catch (e) { adoptions = []; }
    const X = RECEPTION_X0;
    const wood = { left: 0xc8945e, right: 0xa87a48, top: 0xe8d8c0 };
    const piece = d => scene.add.graphics().setDepth(d);
    // The desk with a computer and a bell
    const desk = piece(50 + X + 6 + 4.6);
    drawIsoBox(desk, X + 6, 4.6, 1.5, 0.35, 30, wood);
    drawIsoBox(desk, X + 6, 4.6, 1.55, 0.4, 3, { left: 0x8a5a3a, right: 0x7a4a2a, top: 0xf4f1ea }, 30);
    drawIsoBox(desk, X + 5.2, 4.5, 0.06, 0.2, 18, { left: 0x2e2e34, right: 0x1e1e24, top: 0x3a3a40 }, 34);
    const scr = bunnyScreen(X + 5.2, 4.7);
    desk.fillStyle(0x8ad8f0, 1); desk.fillRect(scr.x - 7, scr.y - 49, 12, 10);
    scene.add.text(bunnyScreen(X + 6.8, 4.6).x, bunnyScreen(X + 6.8, 4.6).y - 40, '🛎️', { fontSize: '12px' }).setOrigin(0.5).setDepth(51 + X + 6.8 + 4.6);
    // Signs on the back wall
    const wallText = (gx, z, text, style) => { const p = bunnyScreen(gx, -0.5); return scene.add.text(p.x, p.y - z, text, style).setOrigin(0.5).setDepth(12.5).setAngle(26.5); };
    wallText(X + 6, 102, '🐾 RECEPTION 🐾', { fontSize: '13px', color: '#ffffff', backgroundColor: '#3a9a6a', padding: { x: 6, y: 3 }, fontStyle: 'bold' });
    wallText(X + 1.3, 78, 'Adopt,\ndon\'t shop! 🐾', { fontSize: '9px', color: '#2e2b27', backgroundColor: '#fff6a8', padding: { x: 4, y: 3 }, align: 'center' });
    // "Adopted!" board on the back wall
    const bp = bunnyScreen(X + 4.9, -0.5);
    reception.board = scene.add.text(bp.x, bp.y - 50, '', { fontSize: '8px', color: '#2e2b27', backgroundColor: '#f4f1ea', padding: { x: 5, y: 4 }, lineSpacing: 1 })
        .setOrigin(0.5).setDepth(12.6).setAngle(26.5).setStroke('#c8945e', 0);
    updateAdoptionBoard();
    // Waiting chairs, a plant, a rug
    for (const [cx, cy] of [[X + 2.2, 8.3], [X + 3.2, 8.3], [X + 4.2, 8.3]]) {
        const ch = piece(50 + cx + cy);
        drawIsoBox(ch, cx, cy, 0.3, 0.3, 12, { left: 0x3a7ad8, right: 0x2a5aa8, top: 0x4a8ae8 });
        drawIsoBox(ch, cx, cy + 0.27, 0.3, 0.04, 16, { left: 0x3a7ad8, right: 0x2a5aa8, top: 0x4a8ae8 }, 12);
    }
    const rug = piece(1);
    const rp = (x, y) => { const p = bunnyScreen(x, y); return { x: p.x, y: p.y }; };
    rug.fillStyle(0x8a3a4a, 1); rug.fillPoints([rp(X - 0.4, 4.2), rp(X + 1.4, 4.2), rp(X + 1.4, 5.8), rp(X - 0.4, 5.8)], true);
    rug.fillStyle(0xd8b85a, 1); rug.fillPoints([rp(X - 0.2, 4.4), rp(X + 1.2, 4.4), rp(X + 1.2, 5.6), rp(X - 0.2, 5.6)], true);
    drawTree(scene, X + 10.6, 0.9, 0.55);
    // Pictures of happy adopted pets on the back wall
    for (const [gx, e] of [[X + 10.3, '🐱'], [X + 11.0, '🐶'], [X + 7.6, '🐰']]) wallText(gx, 70, e, { fontSize: '14px', backgroundColor: '#f4f1ea', padding: { x: 3, y: 2 } });

    // ---- Café
    const C = CAFE_X0;
    const counter = piece(50 + C + 4.5 + 1.0);
    drawIsoBox(counter, C + 4.5, 0.95, 2.2, 0.4, 30, { left: 0x6a4428, right: 0x5a3a22, top: 0xe8d8c0 });
    drawIsoBox(counter, C + 3.2, 0.8, 0.3, 0.25, 22, { left: 0xb8b8bc, right: 0x9a9aa0, top: 0x3a3a40 }, 32);   // coffee machine
    drawIsoBox(counter, C + 5.4, 0.95, 0.7, 0.3, 14, { left: 0xd8f0ff, right: 0xb8d8e8, top: 0xe8f6ff }, 32);  // cake display
    const cakes = bunnyScreen(C + 5.4, 1.25);
    scene.add.text(cakes.x, cakes.y - 40, '🍰🧁🍩', { fontSize: '10px' }).setOrigin(0.5).setDepth(51 + C + 5.4 + 1.3);
    const cm = bunnyScreen(C + 3.2, 0.9);
    scene.add.text(cm.x, cm.y - 60, '☕', { fontSize: '11px' }).setOrigin(0.5).setDepth(51 + C + 3.2 + 1);
    const cafeWall = (gx, z, text, style) => { const p = bunnyScreen(gx, -0.5); return scene.add.text(p.x, p.y - z, text, style).setOrigin(0.5).setDepth(12.5).setAngle(26.5); };
    cafeWall(C + 4.5, 98, '☕ PAWS CAFÉ ☕', { fontSize: '13px', color: '#f4f1ea', backgroundColor: '#5a3a22', padding: { x: 6, y: 3 }, fontStyle: 'bold' });
    cafeWall(C + 7.8, 80, 'MENU\n☕ Coffee 2\n🍫 Hot choc 2\n🍰 Cake 3\n🧁 Cupcake 2', { fontSize: '8px', color: '#f4f1ea', backgroundColor: '#2e2e34', padding: { x: 4, y: 3 } });
    // Tables with chairs
    for (const [tx, ty] of [[C + 2.5, 5], [C + 6, 4.6], [C + 4.5, 7.3]]) {
        const t = piece(50 + tx + ty);
        drawIsoBox(t, tx, ty, 0.06, 0.06, 18, { left: 0x3a3a40, right: 0x2e2e34, top: 0x4a4a50 });
        drawIsoBox(t, tx, ty, 0.45, 0.45, 3, { left: 0xe8d8c0, right: 0xc8b8a0, top: 0xf4ecdc }, 18);
        for (const [dx, dy] of [[0.75, 0], [0, 0.75]]) {
            const ch = piece(50 + tx + dx + ty + dy);
            drawIsoBox(ch, tx + dx, ty + dy, 0.22, 0.22, 10, { left: 0xd8443a, right: 0xb8342a, top: 0xe8645a });
        }
    }
    drawTree(scene, C + 0.6, 8.4, 0.5);
    // Barista and café customers
    reception.barista = new TownPerson(scene, 'cafe', [{ x: C + 4, y: 0.25 }, { x: C + 4, y: 0.25, wait: 400 }, { x: C + 5.2, y: 0.25, wait: 300 }],
        { speed: 0.012, kind: 8, lines: ['Welcome to Paws Café! ☕', 'Fresh cupcakes! 🧁', 'One latte coming up!'] });
    reception.people.push(reception.barista,
        new TownPerson(scene, 'cafe', [{ x: C + 3.25, y: 5 }, { x: C + 3.25, y: 5.02, wait: 900 }], { speed: 0.001, extra: '☕', lines: ['Mmm, lovely coffee ☕', 'Have you seen the kittens? 😻'] }),
        new TownPerson(scene, 'cafe', [{ x: C + 4.5, y: 8.05 }, { x: C + 4.5, y: 8.07, wait: 900 }], { speed: 0.001, extra: '🍰', lines: ['Best cake in town! 🍰', 'I might adopt a puppy… 🐶'] }));
    // Second-row button
    receptionButton = scene.add.text(792, 104, '🛎️ Reception', { fontSize: '12px', color: '#ffffff', backgroundColor: '#3a7a5a', padding: { x: 5, y: 5 } })
        .setOrigin(1, 0).setDepth(1001).setScrollFactor(0).setInteractive({ useHandCursor: true });
    receptionButton.on('pointerover', () => receptionButton.setBackgroundColor('#5a9a7a'));
    receptionButton.on('pointerout', () => receptionButton.setBackgroundColor('#3a7a5a'));
    receptionButton.on('pointerdown', () => goToRoom(scene, 'reception'));
    if (roomButtons.length) setArea(areaOf(currentRoomKey));      // lay out the second row with it
}

function updateAdoptionBoard() {
    const recent = adoptions.slice(-6).reverse();
    reception.board.setText('❤️ ADOPTED! ❤️\n' + (recent.length ? recent.map(a => `${a.emoji} ${a.pet} → ${a.by}`).join('\n') : '(no one yet!)'));
}

// ---------------------------
// Adopters
// ---------------------------
function spawnAdopter(scene) {
    if (Math.random() < 0.35 && spawnGiver(scene)) return;     // or someone brings a pet in (below)
    const kinds = Object.keys(ADOPT_KINDS).filter(k => ADOPT_KINDS[k].list().some(a => !a.adopted) && (typeof adoptKindUnlocked !== 'function' || adoptKindUnlocked(k)));
    if (!kinds.length) return;
    // Cats are the favourite (owner asked for more cat adoptions)
    const weight = { cat: 40, dog: 25, bunny: 20, small: 15 };
    let r = Math.random() * kinds.reduce((n, k) => n + weight[k], 0), kind = kinds[0];
    for (const k of kinds) { r -= weight[k]; if (r <= 0) { kind = k; break; } }
    const name = pick(ADOPTER_NAMES);
    const person = new TownPerson(scene, 'reception', [{ ...RECEPTION_ENTRY }, { x: DESK_VISITOR.x, y: RECEPTION_ENTRY.y }, { ...DESK_VISITOR }, { x: DESK_VISITOR.x, y: DESK_VISITOR.y + 0.02, wait: 99999 }],
        { speed: 0.03, kind: Math.floor(Math.random() * TOWN_PEOPLE_KINDS) });
    person.face = -1;
    const tag = scene.add.text(0, 0, name, { fontSize: '10px', color: '#ffffff', backgroundColor: '#3a7a5acc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    reception.adopter = { person, tag, name, kind, state: 'arrive', t: 0 };
    if (typeof addTask === 'function') addTask(scene, { key: 'adopt', room: 'reception', x: DESK_STAFF.x, y: DESK_STAFF.y, noJob: true,
        text: `🐾 Help ${name} adopt a ${ADOPT_KINDS[kind].word} (reception)`, valid: () => !!reception.adopter && reception.adopter.state !== 'leave' });
    // A ding at the door, and a note if you're elsewhere
    if (currentRoomKey !== 'reception') {
        const t = scene.add.text(400, 150, `🛎️ ${name} came in to adopt a ${ADOPT_KINDS[kind].word}!`, { fontSize: '13px', color: '#2e2b27', backgroundColor: '#fff6a8', padding: { x: 6, y: 4 } })
            .setOrigin(0.5).setScrollFactor(0).setDepth(1960).setInteractive({ useHandCursor: true });
        t.on('pointerdown', () => { goToRoom(scene, 'reception'); t.destroy(); });
        scene.tweens.add({ targets: t, alpha: 0, delay: 4000, duration: 800, onComplete: () => t.destroy() });
    }
}

function adopterSay(text, time = 3200) {
    const A = reception.adopter;
    if (!A) return;
    const p = A.person;
    if (p.bubble) p.bubble.destroy();
    p.bubble = p.scene.add.text(0, 0, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 4, y: 2 }, wordWrap: { width: 170 } }).setOrigin(0.5, 1).setDepth(1450);
    if (typeof noteTalk === 'function') noteTalk(p, text);
    const b = p.bubble;
    p.scene.time.delayedCall(time, () => { if (p.bubble === b) { b.destroy(); p.bubble = null; } });
}

function adopterLeave(happyWith) {
    const A = reception.adopter;
    if (!A || A.state === 'leave') return;
    A.state = 'leave';
    const p = A.person;
    p.path = [{ x: p.gx, y: p.gy }, { x: p.gx, y: RECEPTION_ENTRY.y }, { ...RECEPTION_ENTRY }, { x: RECEPTION_X0 - 0.3, y: RECEPTION_ENTRY.y }];
    p.i = 1; p.wait = 60;
    if (happyWith) { p.extra = p.scene.add.text(0, 0, happyWith, { fontSize: '14px' }).setOrigin(0.5, 1); }
    p.once = () => {
        p.sprite.destroy(); if (p.extra) p.extra.destroy(); if (p.bubble) p.bubble.destroy(); A.tag.destroy();
        if (reception.adopter === A) reception.adopter = null;
    };
    const t = typeof tasks !== 'undefined' && tasks.find(o => o.key === 'adopt'); if (t) removeTask(t);
}

// The keeper's view of who can be adopted (visible, in their rooms)
function adoptCandidates(kind) {
    return ADOPT_KINDS[kind].list().filter(a => !a.adopted && a.sprite && a.sprite.visible).slice(0, 5);
}

function animalRoomName(a) {
    const r = ROOMS[a.room];
    return r ? r.title : '';
}

function openAdoptPanel(scene) {
    const A = reception.adopter;
    if (adoptPanel || !A) return;
    adoptPanelUsed = true;
    const objs = [];
    const add = (o, d = 1902) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const draw = kind => {
        objs.forEach(o => o.destroy()); objs.length = 0;
        add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35).setInteractive(), 1900);
        add(scene.add.rectangle(400, 310, 440, 330, 0xfaf6ee).setStrokeStyle(3, 0x2e2b27), 1901);
        add(scene.add.text(400, 166, '📋 Adoption form', { fontSize: '18px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
        add(scene.add.text(400, 192, `${A.name} would love a ${ADOPT_KINDS[kind].word}! Which one goes home with them?`, { fontSize: '11px', color: '#6a5a4a', wordWrap: { width: 400 }, align: 'center' }).setOrigin(0.5));
        const list = adoptCandidates(kind);
        if (!list.length) add(scene.add.text(400, 260, `No ${ADOPT_KINDS[kind].word}s about right now 😢\n(sleeping ones are hiding!)`, { fontSize: '12px', color: '#d8443a', align: 'center' }).setOrigin(0.5));
        list.forEach((a, i) => {
            const y = 222 + i * 38;
            add(scene.add.text(200, y, ADOPT_KINDS[kind].emoji, { fontSize: '20px' }).setOrigin(0, 0.5));
            add(scene.add.text(232, y - 6, a.label, { fontSize: '13px', color: '#2e2b27' }).setOrigin(0, 0.5));
            add(scene.add.text(232, y + 9, animalRoomName(a), { fontSize: '9px', color: '#9a8a7a' }).setOrigin(0, 0.5));
            const b = add(scene.add.text(598, y, 'Choose ❤️', { fontSize: '12px', color: '#ffffff', backgroundColor: '#3a9a6a', padding: { x: 6, y: 4 } }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true }));
            b.on('pointerdown', () => { closeAdoptPanel(); completeAdoption(scene, a, kind); });
        });
        // Offer another kind of animal
        const others = Object.keys(ADOPT_KINDS).filter(k => k !== kind && adoptCandidates(k).length);
        others.forEach((k, i) => {
            const b = add(scene.add.text(250 + i * 100, 430, `${ADOPT_KINDS[k].emoji} Show ${ADOPT_KINDS[k].word}s`, { fontSize: '10px', color: '#3a7ad8', backgroundColor: '#ffffff', padding: { x: 4, y: 3 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
            b.on('pointerdown', () => draw(k));
        });
        const close = add(scene.add.text(400, 458, 'Not yet', { fontSize: '12px', color: '#ffffff', backgroundColor: '#8a5a4a', padding: { x: 8, y: 4 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        close.on('pointerdown', () => closeAdoptPanel());
    };
    draw(A.kind);
    adoptPanel = objs;
}
function closeAdoptPanel() {
    if (!adoptPanel) return;
    adoptPanel.forEach(o => o.destroy());
    adoptPanel = null;
}

// They name the pet and take it home
function completeAdoption(scene, a, kind, by) {     // by: a staff member's name (staff.js) instead of the keeper
    const A = reception.adopter;
    if (!A || a.adopted || A.state !== 'desk') return;
    A.state = 'adopting';                 // one pet each
    const used = adoptions.map(o => o.pet);
    const petName = pick(PET_NAMES.filter(n => !used.includes(n)).concat(PET_NAMES).slice(0, PET_NAMES.length));
    const label = a.label;
    adopterSay(pick([`Oh, the ${label}! I'll call you ${petName}! ❤️`, `${petName}! That's your name now! 🥰`, `Hello ${petName}, you're coming home with me! 🏡`]), 3600);
    if (!by && keeper && keeper.sprite.visible) scene.time.delayedCall(1600, () => keeperSay(pick([`${petName} is going to be so happy! 🥹`, `Take good care of ${petName}! ❤️`, 'Another happy ending! 🐾']), 140));
    removeAdoptedAnimal(a, kind, petName);
    adoptions.push({ pet: petName, label, emoji: ADOPT_KINDS[kind].emoji, by: A.name });
    try { localStorage.setItem(ADOPTIONS_KEY, JSON.stringify(adoptions.slice(-50))); } catch (e) { /* ignore */ }
    updateAdoptionBoard();
    if (typeof addCoins === 'function') { const who = by && staff ? staff.rosa.sprite : keeper.sprite; addCoins(scene, 15, who.x, who.y - 80); }
    const banner = scene.add.text(400, 150, `🎉 ${A.name} adopted ${petName} the ${label}! 🎉`, { fontSize: '15px', color: '#ffffff', backgroundColor: '#3a9a6a', padding: { x: 8, y: 5 } })
        .setOrigin(0.5).setScrollFactor(0).setDepth(1960);
    scene.tweens.add({ targets: banner, alpha: 0, delay: 3500, duration: 800, onComplete: () => banner.destroy() });
    scene.time.delayedCall(2600, () => adopterLeave(ADOPT_KINDS[kind].emoji));
}

// The pet goes home with its new family: out of the shelter for good
function removeAdoptedAnimal(a, kind, petName) {
    a.adopted = true; a.name = petName;
    if (a.hideStats) a.hideStats();
    if (a.currentBed) { a.currentBed.occupied = false; a.currentBed = null; }
    for (const key of ['sprite', 'shadow', 'playIndicator', 'sickIndicator', 'sleepIndicator', 'bubble']) {
        const o = a[key];
        if (o && o.setVisible) o.setVisible(false);
    }
    a.room = 'adopted';
    const list = ADOPT_KINDS[kind].list(), i = list.indexOf(a);
    if (i >= 0) list.splice(i, 1);
    try {
        if (kind === 'cat') saveCats(cats);
        else if (kind === 'dog') localStorage.setItem(SAVED_DOGS_KEY, JSON.stringify(dogs.map(d => ({ name: d.name, breed: d.breed }))));
        else if (kind === 'bunny') localStorage.setItem(SAVED_BUNNIES_KEY, JSON.stringify(bunnies.map(b => ({ name: b.name, coat: b.coat }))));
        else localStorage.setItem(SAVED_SMALL_KEY, JSON.stringify(smallPets.map(p => ({ name: p.name, species: p.species, coat: p.coat }))));
    } catch (e) { /* ignore */ }
}

// ---------------------------
// Every frame
// ---------------------------
function updateReception(scene) {
    const R = reception;
    if (!R) return;
    const cur = currentRoomKey, m = minuteOfDay();
    // Visitors come in during opening hours, one at a time
    if (!R.adopter && --R.timer <= 0) {
        R.timer = 2400 + Math.floor(Math.random() * 2400);          // ~40-80 s
        if (m >= 9 * 60 && m < 18 * 60) spawnAdopter(scene);
    }
    for (const p of R.people) { const on = p.room === cur; p.sprite.setVisible(on); if (p.extra) p.extra.setVisible(on); if (p.bubble) p.bubble.setVisible(on); if (on) p.update(); }
    const A = R.adopter;
    if (A) {
        const p = A.person, on = cur === 'reception';
        A.t++;
        if (on || A.state === 'leave') { p.sprite.setVisible(on); if (p.extra) p.extra.setVisible(on); A.tag.setVisible(on); p.update(); }
        else { p.sprite.setVisible(false); A.tag.setVisible(false); if (p.bubble) p.bubble.setVisible(false); }
        if (reception.adopter === A && A.tag.active) A.tag.setPosition(p.sprite.x, p.sprite.y - KEEPER_H * p.sprite.scaleY - 2);
        if (A.state === 'arrive' && p.i === 3) {
            A.state = 'desk';
            p.face = 1;
            if (A.give) adopterSay(A.line, 4200);
            else adopterSay(pick([`Hi! I'd love to adopt a ${ADOPT_KINDS[A.kind].word}! ${ADOPT_KINDS[A.kind].emoji}`, `Hello! Do you have a ${ADOPT_KINDS[A.kind].word} looking for a home? ${ADOPT_KINDS[A.kind].emoji}`]));
        }
        if (!on && A.state === 'arrive' && A.t > 300) { p.gx = DESK_VISITOR.x; p.gy = DESK_VISITOR.y; p.i = 3; }   // got to the desk while you were away
        if (A.state === 'desk') {
            if (on && A.t % 1100 === 0) adopterSay(A.give ? pick(['Hello? Anyone here? 🛎️', `Can you look after my ${ADOPT_KINDS[A.kind].word}? 🥺`]) : pick(['Hello? Anyone here? 🛎️', `I can't wait to meet my ${ADOPT_KINDS[A.kind].word}! 😊`, '*ding ding* 🛎️']));
            // Waited too long (~2 min): goes home
            if (A.t > 7800) { if (on) adopterSay('Maybe another day… 😔'); adopterLeave(null); }
            // At night everyone goes home
            if (keeperNight()) adopterLeave(null);
        }
    }
    // The keeper behind the desk: the adoption form
    const k = keeper;
    if (!k || cur !== 'reception' || k.room !== 'reception') { if (adoptPanel) closeAdoptPanel(); closeGivePanel(); return; }
    const behind = Math.abs(k.gx - DESK_STAFF.x) < 0.8 && Math.abs(k.gy - DESK_STAFF.y) < 0.8;
    if (!behind) adoptPanelUsed = false;
    if (!A || A.state !== 'desk') return;
    if (behind && k.player > 0 && !adoptPanel && !adoptPanelUsed && k.state !== 'walk') { if (A.give) openGivePanel(scene); else openAdoptPanel(scene); }
    // On autopilot she helps them herself
    if (!(k.player > 0) && k.sprite.visible && !k.asleep && k.state !== 'job') {
        if (!behind && k.state !== 'walk') { k.state = 'walk'; k.axis = 'y'; k.target = { ...DESK_STAFF }; k.onArrive = null; k.job = null; }
        else if (behind && k.state !== 'walk' && !A.autoT) A.autoT = 120;
        if (A.autoT && --A.autoT === 0 && A.give) { keeperSay('Of course we\'ll take care of it! 💕', 120); acceptGivenPet(scene); }
        else if (A.autoT === 0 && !A.give && !A.autoDone) {
            A.autoDone = true;
            const list = adoptCandidates(A.kind);
            if (list.length) { keeperSay(`Let me show you our ${ADOPT_KINDS[A.kind].word}s! 😊`, 110); completeAdoption(scene, pick(list), A.kind); }
        }
    }
}

// ---------------------------
// The café counter: buy a treat
// ---------------------------
const CAFE_ITEMS = [
    { emoji: '☕', name: 'Coffee', price: 2, about: 'A creamy latte, made by Kim.', line: 'Ahh, lovely coffee ☕' },
    { emoji: '🍫', name: 'Hot chocolate', price: 2, about: 'With whipped cream and marshmallows.', line: 'Mmm, chocolatey! 🍫' },
    { emoji: '🍰', name: 'Slice of cake', price: 3, about: 'Strawberry sponge, today\'s special.', line: 'Cake! The best! 🍰' },
    { emoji: '🧁', name: 'Cupcake', price: 2, about: 'With a little paw print on top.', line: 'So cute and yummy 🧁' }
];
let cafePanel = null, cafePanelUsed = false;

function updateCafe(scene) {
    const k = keeper;
    if (!k || currentRoomKey !== 'cafe' || k.room !== 'cafe') { if (cafePanel) closeCafePanel(); return; }
    const at = Math.abs(k.gx - CAFE_COUNTER.x) < 0.9 && Math.abs(k.gy - CAFE_COUNTER.y) < 0.7;
    if (!at) cafePanelUsed = false;
    else if (!cafePanel && !cafePanelUsed && k.player > 0 && k.state !== 'walk') openCafePanel(scene);
}

function openCafePanel(scene) {
    cafePanelUsed = true;
    const objs = [];
    const add = (o, d = 1902) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35).setInteractive(), 1900);
    add(scene.add.rectangle(400, 300, 340, 270, 0xfaf6ee).setStrokeStyle(3, 0x5a3a22), 1901);
    add(scene.add.text(400, 186, '☕ Paws Café', { fontSize: '18px', color: '#5a3a22', fontStyle: 'bold' }).setOrigin(0.5));
    const wallet = add(scene.add.text(400, 210, `You have 🪙 ${coins}`, { fontSize: '11px', color: '#6a5a4a' }).setOrigin(0.5));
    CAFE_ITEMS.forEach((it, i) => {
        const y = 244 + i * 36;
        const nm = add(scene.add.text(252, y, `${it.emoji}  ${it.name}`, { fontSize: '13px', color: '#2e2b27' }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true }));
        const b = add(scene.add.text(550, y, `Buy 🪙${it.price}`, { fontSize: '12px', color: '#ffffff', backgroundColor: '#3a9a6a', padding: { x: 6, y: 4 } }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true }));
        const show = () => itemCard(scene, it, () => {
            keeperHold({ emoji: it.emoji, keep: true });
            keeper.hunger = 0;
            keeperSay(it.line, 120);
            closeCafePanel();
        }, { colour: 0xf4e4d0 });
        b.on('pointerdown', show); nm.on('pointerdown', show);
    });
    const close = add(scene.add.text(400, 400, 'No thanks', { fontSize: '12px', color: '#ffffff', backgroundColor: '#8a5a4a', padding: { x: 8, y: 4 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    close.on('pointerdown', () => closeCafePanel());
    cafePanel = objs;
}
function closeCafePanel() {
    if (!cafePanel) return;
    cafePanel.forEach(o => o.destroy());
    cafePanel = null;
}

// ---------------------------
// People bring pets in (owner asked: "people give cats, or any other pets
// once you unlocked them, so that other people can take them to their
// house"). Sometimes the visitor carries a pet instead: a stray they found,
// or one they can't keep. Walk behind the desk → "Take it in?"; yes → the
// pet joins that animal's playroom (saved, so it stays) and can be adopted
// by the next visitors. +5 coins. Rosa / autopilot take it in too.
// ---------------------------
const GIVE_MAX = { cat: 8, dog: 7, bunny: 6, small: 9 };
const GIVE_LINES = [
    w => `Hi! I found this ${w} all alone in the park. Can you give it a home? 🥺`,
    w => `Hello… we're moving house and can't take our ${w}. Will you find it a new family? 😢`,
    w => `My grandma can't look after her ${w} any more. Can it live here? 💕`,
    w => `This little ${w} was hiding under my car! Can you help it? 🚗`,
    w => `I'm allergic to my ${w}, achoo! 🤧 Can you find it a nice home?`
];
let givePanel = null;

function newPetFor(kind) {
    const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];
    const sc = reception.scene;
    if (kind === 'cat') return availableCatTypes.length ? { type: pickOne(availableCatTypes) } : null;
    if (kind === 'dog') { const b = Object.keys(DOG_BREEDS).filter(b => sc.textures.exists(`dog_${b}`)); return b.length ? { type: pickOne(b) } : null; }
    if (kind === 'bunny') { const c = Object.keys(BUNNY_COATS).filter(c => sc.textures.exists(`bunny_${c}`)); return c.length ? { type: pickOne(c) } : null; }
    const opts = [];
    for (const [sp, info] of Object.entries(SMALL_SPECIES)) {
        if (smallPets.filter(p => p.species === sp).length >= info.count + 2) continue;
        for (const c of info.coats) if (sc.textures.exists(`sp_${sp}_${c}`)) opts.push({ species: sp, type: c });
    }
    return opts.length ? pickOne(opts) : null;
}

function spawnGiver(scene) {
    const kinds = Object.keys(ADOPT_KINDS).filter(k => (typeof adoptKindUnlocked !== 'function' || adoptKindUnlocked(k)) && ADOPT_KINDS[k].list().length < GIVE_MAX[k]);
    if (!kinds.length) return false;
    const kind = kinds[Math.floor(Math.random() * kinds.length)], pet = newPetFor(kind);
    if (!pet) return false;
    const name = pick(ADOPTER_NAMES), K = ADOPT_KINDS[kind];
    const person = new TownPerson(scene, 'reception', [{ ...RECEPTION_ENTRY }, { x: DESK_VISITOR.x, y: RECEPTION_ENTRY.y }, { ...DESK_VISITOR }, { x: DESK_VISITOR.x, y: DESK_VISITOR.y + 0.02, wait: 99999 }],
        { speed: 0.03, kind: Math.floor(Math.random() * TOWN_PEOPLE_KINDS), extra: K.emoji });
    person.face = -1;
    const tag = scene.add.text(0, 0, name, { fontSize: '10px', color: '#ffffff', backgroundColor: '#8a5ad8cc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    reception.adopter = { person, tag, name, kind, state: 'arrive', t: 0, give: true, pet, line: pick(GIVE_LINES)(K.word) };
    if (typeof addTask === 'function') addTask(scene, { key: 'adopt', room: 'reception', x: DESK_STAFF.x, y: DESK_STAFF.y, noJob: true,
        text: `${K.emoji} ${name} brought a ${K.word} that needs a home (reception)`, valid: () => !!reception.adopter && reception.adopter.state !== 'leave' });
    if (currentRoomKey !== 'reception') {
        const t = scene.add.text(400, 150, `🛎️ ${name} brought a ${K.word} that needs a home! ${K.emoji}`, { fontSize: '13px', color: '#2e2b27', backgroundColor: '#e8d8ff', padding: { x: 6, y: 4 } })
            .setOrigin(0.5).setScrollFactor(0).setDepth(1960).setInteractive({ useHandCursor: true });
        t.on('pointerdown', () => { goToRoom(scene, 'reception'); t.destroy(); });
        scene.tweens.add({ targets: t, alpha: 0, delay: 4000, duration: 800, onComplete: () => t.destroy() });
    }
    return true;
}

function openGivePanel(scene) {
    const A = reception.adopter;
    if (givePanel || adoptPanel || !A) return;
    adoptPanelUsed = true;
    const K = ADOPT_KINDS[A.kind], objs = [];
    const add = (o, d = 1902) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35).setInteractive(), 1900);
    add(scene.add.rectangle(400, 300, 400, 250, 0xfaf6ee).setStrokeStyle(3, 0x8a5ad8), 1901);
    add(scene.add.text(400, 200, '📥 A pet needs a home', { fontSize: '18px', color: '#5a3a8a', fontStyle: 'bold' }).setOrigin(0.5));
    add(scene.add.text(400, 250, K.emoji, { fontSize: '44px' }).setOrigin(0.5));
    add(scene.add.text(400, 300, `${A.name} brought a ${K.word}.\nWill you look after it until someone adopts it?`, { fontSize: '12px', color: '#2e2b27', align: 'center' }).setOrigin(0.5));
    const yes = add(scene.add.text(330, 370, '✅ Yes, welcome!', { fontSize: '14px', color: '#ffffff', backgroundColor: '#3a9a6a', padding: { x: 10, y: 6 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    yes.on('pointerdown', () => { closeGivePanel(); acceptGivenPet(scene); });
    const no = add(scene.add.text(480, 370, '✖ Not today', { fontSize: '14px', color: '#ffffff', backgroundColor: '#8a5a4a', padding: { x: 10, y: 6 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    no.on('pointerdown', () => { closeGivePanel(); adopterSay('Oh… okay. I\'ll try somewhere else 😔'); adopterLeave(null); });
    givePanel = objs;
}
function closeGivePanel() {
    if (!givePanel) return;
    givePanel.forEach(o => o.destroy());
    givePanel = null;
}

// The pet moves into its playroom and can be adopted from now on
function acceptGivenPet(scene, by) {
    const A = reception.adopter;
    if (!A || !A.give || A.state !== 'desk') return;
    A.state = 'giving';
    const kind = A.kind, P = A.pet;
    let pet = null;
    try {
        if (kind === 'cat') {
            const s = randomSpotIn(ROOMS.play);
            pet = new Cat(scene, Math.round(s.x), Math.round(s.y), P.type);
            cats.push(pet); pet.pickNewTarget(); saveCats(cats);
        } else if (kind === 'dog') {
            const s = randomSpotIn(ROOMS.dogPlay);
            pet = new Dog(scene, s.x, s.y, P.type); dogs.push(pet);
            localStorage.setItem(SAVED_DOGS_KEY, JSON.stringify(dogs.map(d => ({ name: d.name, breed: d.breed }))));
        } else if (kind === 'bunny') {
            const s = randomSpotIn(ROOMS.bunny);
            pet = new Bunny(scene, s.x, s.y, P.type); bunnies.push(pet);
            localStorage.setItem(SAVED_BUNNIES_KEY, JSON.stringify(bunnies.map(b => ({ name: b.name, coat: b.coat }))));
        } else {
            const s = randomSpotIn(ROOMS.smallPlay);
            pet = new SmallPet(scene, P.species, P.type, s.x, s.y); smallPets.push(pet);
            localStorage.setItem(SAVED_SMALL_KEY, JSON.stringify(smallPets.map(p => ({ name: p.name, species: p.species, coat: p.coat }))));
        }
    } catch (e) { console.warn('Could not take the pet in:', e); }
    const K = ADOPT_KINDS[kind], label = pet && pet.label ? pet.label : K.word;
    adopterSay(pick(['Thank you so much! 💕', `Bye bye, little ${K.word}! Be good! 👋`, 'You\'re the best! I know it\'ll be happy here 🥹']), 3400);
    if (!by && keeper && keeper.sprite.visible) scene.time.delayedCall(1400, () => keeperSay(pick([`Welcome to the centre, little ${K.word}! ${K.emoji}`, 'We\'ll find you a lovely family! 💕']), 140));
    if (typeof addCoins === 'function') { const who = by && staff ? staff.rosa.sprite : keeper.sprite; addCoins(scene, 5, who.x, who.y - 80); }
    const banner = scene.add.text(400, 150, `${K.emoji} A ${label} joined the adoption centre! ${K.emoji}`, { fontSize: '15px', color: '#ffffff', backgroundColor: '#8a5ad8', padding: { x: 8, y: 5 } })
        .setOrigin(0.5).setScrollFactor(0).setDepth(1960);
    scene.tweens.add({ targets: banner, alpha: 0, delay: 3500, duration: 800, onComplete: () => banner.destroy() });
    A.person.extra && A.person.extra.destroy(); A.person.extra = null;
    scene.time.delayedCall(2600, () => adopterLeave(null));
}
