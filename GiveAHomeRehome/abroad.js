// ===========================
// PLACES IN EVERY COUNTRY: school, hospital, water park, hotel
// ===========================
// Owner asked: "make a school, a hospital and a water park and a hotel in
// every country and city". Four rooms (area 'world') reached by doors from
// the city you fly to (`ROOMS.world`); their titles, signs, people and words
// change with the country (`setupAbroad`, called by world.js drawCountry).
// Owner then said "I don't see them in town": school, water park and hotel
// are also in your own town (doors in the park, beach and airport) while
// you're not abroad (`setupAbroad(scene, null)`, room `area` getters in
// game.js; each room shows only the door that leads where you are).
// - 🏫 School: blackboard with "hello" in the local language, kids at desks,
//   a teacher. Stand in front of her desk → a lesson (+2 🪙 once a trip).
// - 🏥 Hospital: desk, beds, a doctor. Stand by the doctor → a check-up.
// - 🌊 Water park: pool, two slides. Walk to the ladder → up and down the
//   slide with a splash (in her swimsuit, waist-deep in the pool).
// - 🏨 Hotel: lobby desk (book a room, 5 🪙) and a bedroom: book, then walk
//   to the bed → a nap, and the trip lasts 3 hours longer.

const SCHOOL_X0 = 1340, ABROAD_HOSP_X0 = 1370, WATERPARK_X0 = 1400, HOTEL_X0 = 1440;
const ABROAD_ROOMS = ['abroadSchool', 'abroadHospital', 'waterPark', 'hotel'];
const WP_POOL = { x1: WATERPARK_X0 + 2, x2: WATERPARK_X0 + 9, y1: 5, y2: 10.5 };
const WP_LADDER = { x: WATERPARK_X0 + 12.6, y: 3.6 };
const SPOTS_ABROAD = {
    lesson: { room: 'abroadSchool', x: SCHOOL_X0 + 5.5, y: 3.6 },
    checkup: { room: 'abroadHospital', x: ABROAD_HOSP_X0 + 7, y: 5.2 },
    checkin: { room: 'hotel', x: HOTEL_X0 + 3, y: 3.8 },
    bed: { room: 'hotel', x: HOTEL_X0 + 9.2, y: 3.7 }
};
let abroad = null;     // { people: [], texts: [], done: {}, booked, ride, nap, at }

function inPool(x, y) { return x > WP_POOL.x1 && x < WP_POOL.x2 && y > WP_POOL.y1 && y < WP_POOL.y2; }

function createAbroad(scene) {
    abroad = { scene, people: [], texts: [], done: {}, booked: false, ride: null, nap: null, at: null };
    const P = (x, y) => bunnyScreen(x, y);
    const gr = d => scene.add.graphics().setDepth(d);
    const wood = { top: 0xc8a070, left: 0xa07848, right: 0x8a6438 };
    const white = { top: 0xffffff, left: 0xe8eaee, right: 0xd8dade };
    // ---- School
    let R = ROOMS.abroadSchool, X = R.x0, w = gr(10.5);
    wallQuad(w, R, 'back', X + 2.6, X + 8.4, 26, 74, 0x8a6438);       // frame
    wallQuad(w, R, 'back', X + 2.8, X + 8.2, 29, 71, 0x2e4a3a);       // blackboard
    wallQuad(w, R, 'back', X + 2.8, X + 8.2, 24, 27, 0xc8a070);       // chalk ledge
    for (let i = 0; i < 9; i++) { const a = wallPt(R, 'back', X + 9 + i * 0.3, 80); w.fillStyle([0xd8443a, 0xf2a83a, 0x3a9a5a, 0x3a7ad8][i % 4], 1); w.fillRect(a.x - 6, a.y, 12, 12); }   // alphabet cards
    wallQuad(w, R, 'left', 2, 4, 30, 66, 0xbfe3f5); wallQuad(w, R, 'left', 7, 9, 30, 66, 0xbfe3f5);   // windows
    let g = gr(50 + X + 5.5 + 2.2); drawIsoBox(g, X + 5.5, 2.2, 0.9, 0.4, 16, wood);
    scene.add.text(P(X + 5.2, 2.2).x, P(X + 5.2, 2.2).y - 16, '🌍📚', { fontSize: '12px' }).setOrigin(0.5, 1).setDepth(51 + X + 7.7);
    for (const x of [X + 3.2, X + 5.2, X + 7.6, X + 9.6]) for (const y of [5, 7.4]) {
        g = gr(50 + x + y); drawIsoBox(g, x, y, 0.45, 0.32, 13, wood);
        g = gr(50 + x + y + 0.7); drawIsoBox(g, x, y + 0.75, 0.22, 0.2, 7, { top: 0x3a7ad8, left: 0x2a6ac8, right: 0x2a5ab8 });
    }
    // ---- Hospital
    R = ROOMS.abroadHospital; X = R.x0; w = gr(10.5);
    wallQuad(w, R, 'back', X + 0.5, X + R.w - 0.5, 0, 14, 0x9ad0e8);
    const cross = wallPt(R, 'back', X + 2.5, 64); w.fillStyle(0xffffff, 1); w.fillRect(cross.x - 16, cross.y - 16, 32, 32); w.fillStyle(0xd8443a, 1); w.fillRect(cross.x - 4, cross.y - 12, 8, 24); w.fillRect(cross.x - 12, cross.y - 4, 24, 8);
    g = gr(50 + X + 2.5 + 3); drawIsoBox(g, X + 2.5, 3, 0.5, 1.0, 18, white);
    for (const x of [X + 5.4, X + 7.8, X + 10.2]) {
        g = gr(50 + x + 1.5); drawIsoBox(g, x, 1.5, 0.55, 0.9, 10, { top: 0x7ab8e8, left: 0xd8dade, right: 0xc8cace });
        drawIsoBox(g, x, 0.85, 0.5, 0.22, 13, white);
        const c = wallPt(R, 'back', x + 0.9, 70); w.lineStyle(2, 0xa8a8b0, 1); w.lineBetween(c.x - 24, c.y, c.x + 18, c.y - 9);
        w.fillStyle(0xa8e0c8, 0.85); w.fillRect(c.x + 12, c.y - 8, 10, 58);   // curtain
    }
    scene.add.text(P(X + 7.8, 1.5).x, P(X + 7.8, 1.5).y - 18, '🤒', { fontSize: '14px' }).setOrigin(0.5, 1).setDepth(52 + X + 9.3);
    for (const y of [6.5, 7.5, 8.5]) { g = gr(50 + X + 1 + y); drawIsoBox(g, X + 1, y, 0.35, 0.4, 9, { top: 0x3a9a6a, left: 0x2a8a5a, right: 0x2a7a4a }); }
    // ---- Water park
    R = ROOMS.waterPark; X = R.x0; g = gr(0.6);
    for (let x = Math.ceil(WP_POOL.x1); x < WP_POOL.x2; x++) for (let y = Math.ceil(WP_POOL.y1); y < WP_POOL.y2; y++) {
        const p = P(x, y); g.fillStyle((x + y) % 2 ? 0x3aa8e0 : 0x4ab4e8, 1);
        g.fillPoints([{ x: p.x, y: p.y - 16 }, { x: p.x + 32, y: p.y }, { x: p.x, y: p.y + 16 }, { x: p.x - 32, y: p.y }], true);
    }
    abroad.waves = gr(0.7);
    const sky = gr(10.5); wallQuad(sky, R, 'back', X - 0.5, X + R.w - 0.5, -4, 200, 0x9ad8f8); wallQuad(sky, R, 'left', -0.5, R.h - 0.5, -4, 200, 0xaee0fa);
    // Slide tower + two slides into the pool
    g = gr(50 + X + 13 + 2.4); drawIsoBox(g, X + 13, 2.4, 0.8, 0.8, 96, { top: 0xf2c83a, left: 0xe85a4a, right: 0xd84a3a });
    const top = { x: P(X + 13, 2.4).x, y: P(X + 13, 2.4).y - 96 };
    abroad.slide = [];
    const slide = (colour, pts, keepIt) => {
        const s = gr(49 + X + 10); s.lineStyle(14, colour, 1); s.beginPath(); s.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => s.lineTo(p.x, p.y)); s.strokePath();
        s.lineStyle(4, 0xffffff, 0.5); s.beginPath(); s.moveTo(pts[0].x, pts[0].y - 3); pts.slice(1).forEach(p => s.lineTo(p.x, p.y - 3)); s.strokePath();
        if (keepIt) abroad.slide = pts;
    };
    const land = P(WP_POOL.x2 - 1.5, 6.5);
    slide(0x3a7ad8, [top, { x: top.x - 60, y: top.y + 40 }, { x: top.x - 20, y: top.y + 80 }, { x: land.x + 40, y: land.y - 30 }, { x: land.x, y: land.y - 6 }], true);
    const land2 = P(WP_POOL.x2 - 1.2, 9.5);
    slide(0xe85a9a, [{ x: top.x + 10, y: top.y + 6 }, { x: top.x + 40, y: top.y + 70 }, { x: land2.x + 30, y: land2.y - 40 }, { x: land2.x, y: land2.y - 6 }]);
    for (let z = 0; z < 96; z += 12) { const a = P(WP_LADDER.x, WP_LADDER.y); g.lineStyle(2, 0xffffff, 1); g.lineBetween(a.x - 8, a.y - z, a.x + 8, a.y - z - 6); }
    for (const [x, y] of [[X + 1, 2], [X + 15, 8], [X + 11, 11]]) drawPalm(gr(50 + x + y), x, y);
    for (const [x, y, c] of [[X + 3, 2.4, 0xe85a5a], [X + 6, 2.4, 0x3a9a6a]]) {
        g = gr(50 + x + y); drawIsoBox(g, x, y, 0.3, 0.75, 4, { top: 0xffffff, left: 0xe0e0e0, right: 0xd0d0d0 });
        const p = P(x, y); g.lineStyle(2, 0x8a6a4a, 1); g.lineBetween(p.x + 14, p.y, p.x + 14, p.y - 44); g.fillStyle(c, 1); g.fillEllipse(p.x + 14, p.y - 44, 50, 16);
    }
    // ---- Hotel
    R = ROOMS.hotel; X = R.x0; w = gr(10.5);
    wallQuad(w, R, 'back', X + 0.5, X + 7.4, 0, 10, 0xc8a050);
    wallQuad(w, R, 'back', X + 4.6, X + 6.4, 0, 60, 0xd8c070); wallQuad(w, R, 'back', X + 4.8, X + 5.45, 2, 56, 0xb8b8c0); wallQuad(w, R, 'back', X + 5.55, X + 6.2, 2, 56, 0xb8b8c0);   // lift
    const up = wallPt(R, 'back', X + 5.5, 64); scene.add.text(up.x, up.y, '🛗', { fontSize: '12px' }).setOrigin(0.5).setDepth(10.6);
    wallQuad(w, R, 'back', X + 7.6, X + 7.8, 0, 90, 0xa08040);    // the bedroom's wall
    wallQuad(w, R, 'back', X + 7.8, X + R.w - 0.5, 0, 90, 0xe8d8f0);
    g = gr(50 + X + 3 + 2.5); drawIsoBox(g, X + 3, 2.5, 0.5, 1.2, 20, { top: 0x6a4428, left: 0x8a5a34, right: 0x7a4a2a });
    scene.add.text(P(X + 3, 2.2).x, P(X + 3, 2.2).y - 20, '🛎️', { fontSize: '12px' }).setOrigin(0.5, 1).setDepth(52 + X + 5);
    g = gr(50 + X + 1 + 7); drawIsoBox(g, X + 1, 7, 0.4, 1.2, 10, { top: 0x8a3a5a, left: 0x7a2a4a, right: 0x6a1a3a });
    for (const [x, y] of [[X + 1, 1], [X + 7, 9]]) scene.add.text(P(x, y).x, P(x, y).y, '🪴', { fontSize: '22px' }).setOrigin(0.5, 1).setDepth(50 + x + y);
    // The bedroom: rug + double bed
    g = gr(1); const r0 = P(X + 8.4, 2.2), r1 = P(X + 10.8, 2.2), r2 = P(X + 10.8, 5), r3 = P(X + 8.4, 5); g.fillStyle(0xc87ab8, 0.6); g.fillPoints([r0, r1, r2, r3], true);
    g = gr(50 + X + 9.6 + 2); drawIsoBox(g, X + 9.6, 1.7, 0.9, 1.2, 12, { top: 0xffffff, left: 0xd8d8e8, right: 0xc8c8d8 });
    drawIsoBox(g, X + 9.6, 0.65, 0.8, 0.2, 15, { top: 0xf8f0ff, left: 0xe8e0f0, right: 0xd8d0e0 });
    const quilt = gr(51 + X + 9.6 + 2); drawIsoBox(quilt, X + 9.6, 2.1, 0.92, 0.8, 13, { top: 0x8a5ad8, left: 0x7a4ac8, right: 0x6a3ab8 });
    const bs = wallPt(R, 'back', X + 9.6, 70); scene.add.text(bs.x, bs.y, '🚪 Room 101', { fontSize: '9px', color: '#2e2b27', backgroundColor: '#ffffffcc', padding: { x: 2, y: 1 } }).setOrigin(0.5).setDepth(10.7);
    scene.events.on('postupdate', () => postAbroad(scene));
}

// Per trip: titles, signs, people (world.js drawCountry calls this)
function setupAbroad(scene, c) {
    if (!abroad) return;
    clearAbroad();
    const home = !c;
    if (home) c = ['⭐', 'our town', 'Town', '', 'English', '', 'pizza'];
    const [flag, country, capital, cont, lang, mark, food] = c;
    const hello = GREETINGS[lang] || 'Hello!';
    const A = abroad, P = (x, y) => bunnyScreen(x, y);
    A.home = home;
    A.done = {}; A.booked = false;
    const title = (key, text) => { const R = ROOMS[key]; if (R.titleText) R.titleText.setText(text); };
    title('abroadSchool', home ? '🏫 Town School' : `🏫 School · ${capital} ${flag}`);
    title('abroadHospital', `🏥 Hospital · ${capital} ${flag}`);
    title('waterPark', home ? '🌊 Splash Water Park' : `🌊 Water Park · ${capital} ${flag}`);
    title('hotel', home ? '🏨 Grand Hotel ⭐⭐⭐⭐' : `🏨 Hotel ${capital} ⭐⭐⭐⭐ ${flag}`);
    // Words on the blackboard
    const b = wallPt(ROOMS.abroadSchool, 'back', SCHOOL_X0 + 5.5, 56);
    A.texts.push(scene.add.text(b.x, b.y, home ? 'A B C  1 2 3\n2 + 2 = 4 ✏️' : `${hello}\n= Hello! 👋`, { fontSize: '13px', color: '#f6f6f2', align: 'center', fontStyle: 'bold' }).setOrigin(0.5).setDepth(10.8));
    const f = wallPt(ROOMS.abroadSchool, 'back', SCHOOL_X0 + 1.4, 60);
    A.texts.push(scene.add.text(f.x, f.y, flag, { fontSize: '26px' }).setOrigin(0.5).setDepth(10.8));
    const wp = wallPt(ROOMS.waterPark, 'back', WATERPARK_X0 + 5, 120);
    A.texts.push(scene.add.text(wp.x, wp.y, home ? '🌊 Splash Water Park 💦' : `🌊 ${capital} Water Park ${flag}`, { fontSize: '14px', color: '#ffffff', backgroundColor: '#3a7ad8', padding: { x: 6, y: 3 }, fontStyle: 'bold' }).setOrigin(0.5).setDepth(10.8));
    const hs = wallPt(ROOMS.hotel, 'back', HOTEL_X0 + 2.5, 70);
    A.texts.push(scene.add.text(hs.x, hs.y, home ? '🏨 GRAND HOTEL' : `🏨 HOTEL ${capital.toUpperCase()}`, { fontSize: '11px', color: '#f2d878', backgroundColor: '#5a3a22', padding: { x: 4, y: 2 }, fontStyle: 'bold' }).setOrigin(0.5).setDepth(10.8));
    // People
    const person = (room, x, y, lines, o = {}) => {
        const p = new TownPerson(scene, room, [{ x, y, wait: 99999, pose: o.sit ? KEEPER_FRAMES.crouch : undefined }, { x, y: y + 0.01 }], { speed: 0.001, lines, kind: o.kind });
        if (o.kid) p.sprite.setScale(p.sprite.scaleX * 0.72, p.sprite.scaleY * 0.72);
        p.face = o.face || 1; p.abroadRoom = room; if (o.wade) p.wade = true;
        A.people.push(p); return p;
    };
    A.teacher = person('abroadSchool', SCHOOL_X0 + 6.6, 2.5, home ? ['Good morning, class! 📚', 'What is 2 + 2? 🤔', '✏️ Write it down!'] : [`${hello} Class, sit down please! 📚`, `The capital of ${country} is ${capital}!`, '✏️ Write it down!'], { face: -1 });
    [[3.2, 5.8], [5.2, 5.8], [7.6, 8.2], [9.6, 5.8], [3.2, 8.2]].forEach(([x, y], i) => person('abroadSchool', SCHOOL_X0 + x, y, [hello, `${hello} 👋`, `I love ${food}!`, '📚✏️', '🙋 Me! Me!'], { sit: true, kid: true, face: -1 }));
    A.doctor = person('abroadHospital', ABROAD_HOSP_X0 + 7.8, 4.4, [`${hello} I'm the doctor 🩺`, 'Say "aaah"! 😮', 'Take your medicine! 💊'], { face: -1 });
    person('abroadHospital', ABROAD_HOSP_X0 + 2.5, 1.6, [`${hello} Can I help you? 🏥`, 'The doctor is in! 🩺'], { face: 1 });
    person('abroadHospital', ABROAD_HOSP_X0 + 1, 7.4, ['*cough cough* 🤧', 'I hurt my foot 🦶'], { sit: true });
    for (const [x, y] of [[3.5, 7], [6, 9], [7.5, 6.5]]) person('waterPark', WATERPARK_X0 + x, y, ['Wheee! 💦', 'The water is lovely! 🌊', `${hello} 😎`, 'Try the slide! 🛝'], { wade: true, face: x > 5 ? -1 : 1 });
    person('waterPark', WATERPARK_X0 + 4.5, 2.6, ['Sunbathing ☀️😎', `${hello}!`], { sit: true });
    A.reception = person('hotel', HOTEL_X0 + 3, 1.3, [home ? 'Welcome to the Grand Hotel! 🛎️' : `${hello} Welcome to Hotel ${capital}! 🛎️`, 'Would you like a room? 🔑'], { face: 1 });
    A.c = c;
}
function clearAbroad() {
    const A = abroad;
    if (!A) return;
    A.people.forEach(p => { p.sprite.destroy(); if (p.extra) p.extra.destroy(); if (p.bubble) p.bubble.destroy(); });
    A.texts.forEach(t => t.destroy());
    A.people = []; A.texts = []; A.home = false;
    if (A.ride) endSlide(); if (A.nap) endNap();
}

function updateAbroad(scene) {
    const A = abroad;
    if (!A) return;
    const here = currentRoomKey;
    for (const p of A.people) {
        const on = p.abroadRoom === here;
        p.sprite.setVisible(on); if (p.extra) p.extra.setVisible(on); if (p.bubble) p.bubble.setVisible(on);
        if (on) { p.update(); if (p.wade) waistDeep(p.sprite, true); }
    }
    // Ripples in the pool
    if (here === 'waterPark' && A.waves) {
        A.waves.clear(); A.waves.lineStyle(1.5, 0xffffff, 0.5);
        for (let i = 0; i < 8; i++) { const p = bunnyScreen(WP_POOL.x1 + 1 + (i * 1.7) % 6, 5.8 + (i * 1.3) % 4.4); const o = Math.sin(scene.time.now / 400 + i) * 6; A.waves.lineBetween(p.x - 10 + o, p.y, p.x + 6 + o, p.y); }
    }
    // Home town or abroad: people, signs and the door that leads where you are
    if (!worldTrip && !A.home) setupAbroad(scene, null);
    for (const [key, homeLink] of [['abroadSchool', 'park'], ['waterPark', 'beach'], ['hotel', 'airport']]) {
        const L = ROOMS[key].links;
        for (const [lk, show] of [['world', !!worldTrip], [homeLink, !worldTrip]]) { const o = L[lk] && L[lk].obj; if (o) [o.glow, o.panel, o.mat, o.sign].forEach(x => x && x.setVisible(show)); }
    }
    const k = keeper;
    if (!k || !ABROAD_ROOMS.includes(k.room) || k.room !== here || A.ride || A.nap) return;
    if (k.state === 'walk') { A.at = null; return; }
    const at = Object.keys(SPOTS_ABROAD).find(key => { const s = SPOTS_ABROAD[key]; return s.room === k.room && Math.abs(k.gx - s.x) < 0.7 && Math.abs(k.gy - s.y) < 0.7; })
        || (k.room === 'waterPark' && Math.abs(k.gx - WP_LADDER.x) < 0.7 && Math.abs(k.gy - WP_LADDER.y) < 0.7 ? 'slide' : null);
    if (at === A.at) return;
    A.at = at;
    if (at) abroadDo(scene, at);
}

function abroadDo(scene, what) {
    const A = abroad, k = keeper, c = A.c, [flag, country, capital, cont, lang, mark, food] = c, hello = GREETINGS[lang] || 'Hello!';
    if (what === 'lesson') {
        if (A.done.lesson) { townSay(A.teacher, 'Class is over for today! 📚 Come back another time!'); return; }
        A.done.lesson = true;
        if (A.home) {
            townSay(A.teacher, 'Welcome! Today\'s lesson: counting animals! 🐱🐶🐰');
            scene.time.delayedCall(2600, () => townSay(A.teacher, '3 cats + 2 dogs = 5 pets! 🎓'));
            scene.time.delayedCall(5200, () => { keeperSay('I learned something new! 🎓', 150); addCoins(scene, 2, k.sprite.x, k.sprite.y - 80); });
            return;
        }
        townSay(A.teacher, `Welcome! Today's lesson: in ${country} we say "${hello}" 👋`);
        scene.time.delayedCall(2600, () => townSay(A.teacher, `The capital is ${capital}, and everyone loves ${food}! 🎓`));
        scene.time.delayedCall(5200, () => { keeperSay(`${hello}! I learned something new! 🎓`, 150); addCoins(scene, 2, k.sprite.x, k.sprite.y - 80); });
    } else if (what === 'checkup') {
        if (A.done.checkup) { townSay(A.doctor, 'You\'re still perfectly healthy! 😊'); return; }
        A.done.checkup = true;
        townSay(A.doctor, `${hello}! Time for your check-up 🩺 Say "aaah"!`);
        scene.time.delayedCall(2200, () => keeperSay('Aaaaah! 😮', 90));
        scene.time.delayedCall(4200, () => { townSay(A.doctor, 'All done! You\'re healthy and strong! 💪 Have a lollipop 🍭'); keeperHold({ emoji: '🍭' }); });
        scene.time.delayedCall(12000, () => { if (k.food && k.food.emoji === '🍭') keeperHold(null); });
    } else if (what === 'checkin') {
        if (A.booked) { townSay(A.reception, 'Your room is ready! Room 101, on the right 🔑'); return; }
        itemCard(scene, { emoji: '🔑', name: A.home ? 'A room at the Grand Hotel' : `A room at Hotel ${capital}`, price: 5, about: A.home ? 'A comfy room for a nap. A mint on the pillow! 🍬' : 'A comfy room for a nap. A mint on the pillow! 🍬 You can stay in the city 3 hours longer.' }, () => {
            A.booked = true;
            keeperHold({ emoji: '🔑', keep: true });
            townSay(A.reception, 'Here is your key! Room 101 🔑 Enjoy your stay!');
        }, { colour: 0xfff0d0 });
    } else if (what === 'bed') {
        if (!A.booked) { keeperSay('I need a key first! The desk is by the door 🛎️', 140); return; }
        startNap(scene);
    } else if (what === 'slide') startSlide(scene);
}

// ---------- the water slide ----------
function startSlide(scene) {
    const A = abroad, k = keeper;
    if (!A.slide.length) return;
    A.ride = { t: 0 };
    k.state = 'idle'; k.timer = 9999; k.onArrive = null;
    keeperSay('Here I go!! 😆', 100);
}
function endSlide() { const A = abroad; A.ride = null; const k = keeper; if (k) { k.sprite.setAngle(0); k.state = 'idle'; k.timer = 60; } }
// ---------- the hotel nap ----------
function startNap(scene) {
    const A = abroad, k = keeper;
    A.nap = { t: 0 };
    k.state = 'idle'; k.timer = 9999; k.onArrive = null;
    if (k.food && k.food.emoji === '🔑') keeperHold(null);
    keeperSay('What a comfy bed! 😴', 100);
}
function endNap() { const A = abroad; A.nap = null; const k = keeper; if (k) { k.sprite.setAngle(0); k.state = 'idle'; k.timer = 60; } }

// Runs after everyone's update so it can place her (like snowfun.js)
function postAbroad(scene) {
    const A = abroad, k = keeper;
    if (!A || !k || !k.sprite) return;
    if (k.room === 'waterPark') waistDeep(k.sprite, inPool(k.gx, k.gy) && !A.ride && k.sprite.visible);
    if ((A.ride || A.nap) && currentRoomKey !== k.room) { if (A.ride) endSlide(); if (A.nap) endNap(); return; }
    if (A.ride) {
        const R = A.ride; R.t++;
        const top = A.slide[0], ladder = bunnyScreen(WP_LADDER.x, WP_LADDER.y);
        if (R.t <= 70) {                 // climbing the ladder
            const f = R.t / 70; k.sprite.setPosition(ladder.x, ladder.y - f * 96).setFrame(R.t % 20 < 10 ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.walkB);
        } else if (R.t <= 80) { k.sprite.setPosition(top.x, top.y).setFrame(KEEPER_FRAMES.crouch); if (R.t === 72) keeperSay('Wheeeee!! 💦', 90); }
        else {                            // whoosh down the slide
            const pts = A.slide, f = Math.min(1, (R.t - 80) / 70), seg = f * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(seg)), u = seg - i;
            k.sprite.setPosition(pts[i].x + (pts[i + 1].x - pts[i].x) * u, pts[i].y + (pts[i + 1].y - pts[i].y) * u).setFrame(KEEPER_FRAMES.crouch).setAngle(Math.sin(R.t / 4) * 10);
            k.sprite.setDepth(200);
            if (f >= 1) {
                const land = { x: WP_POOL.x2 - 1.5, y: 6.5 };
                k.gx = land.x; k.gy = land.y;
                for (let n = 0; n < 6; n++) { const s = scene.add.text(k.sprite.x + (n - 2.5) * 8, k.sprite.y - 10, '💦', { fontSize: '14px' }).setOrigin(0.5).setDepth(1449); scene.tweens.add({ targets: s, y: s.y - 30 - Math.random() * 20, alpha: 0, duration: 900, onComplete: () => s.destroy() }); }
                if (CatSounds.splash) CatSounds.splash(); else if (CatSounds.thump) CatSounds.thump();
                keeperSay(pick(['SPLASH! 😂💦', 'Again! Again! 🛝', 'That was amazing! 🤩']), 130);
                endSlide();
            }
        }
        return;
    }
    if (A.nap) {
        const N = A.nap; N.t++;
        const bed = bunnyScreen(HOTEL_X0 + 9.6, 1.8);
        k.sprite.setPosition(bed.x, bed.y - 14).setFrame(KEEPER_FRAMES.sleep).setAngle(63.4).setDepth(52 + HOTEL_X0 + 12);
        if (N.t % 90 === 30) { const z = scene.add.text(bed.x + 10, bed.y - 40, 'z', { fontSize: '13px', color: '#5a5a8a' }).setDepth(1449); scene.tweens.add({ targets: z, y: z.y - 26, alpha: 0, duration: 1400, onComplete: () => z.destroy() }); }
        if (N.t > 360) {
            k.gx = SPOTS_ABROAD.bed.x - 0.6; k.gy = SPOTS_ABROAD.bed.y + 0.3;
            endNap();
            if (worldTrip) {
                worldTrip.until += 180;
                keeperSay('What a lovely nap! 😊 Now I can stay longer!', 160);
                calBanner(scene, '🏨 Rested! You can stay 3 hours longer 🌍', '#8a5ad8');
            } else keeperSay('What a lovely nap! 😊💤', 140);
            A.booked = false; A.done.nap = true;
        }
    }
}
