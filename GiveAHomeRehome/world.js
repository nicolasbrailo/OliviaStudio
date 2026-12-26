// ===========================
// THE BEACH AND THE WHOLE WORLD
// ===========================
// Owner asked: "make a beach and make all countries and cities and continents".
// - 🏖️ Beach (ROOMS.beach, x0 1000, a town room): through a gate in the
//   park's back wall, or by car. Sea at the back (walk in: she wades, cropped
//   at the waist, ripples), swimmers, sunbathers, a sandcastle, lifeguard
//   tower, beach huts, seagulls, a crab, an ice cream kiosk (walk to it: 2 🪙).
// - 🌍 World flights: a door at the airport opens a world map of the 7
//   continents; pick one, then any of its countries (countries.js: every
//   country with its capital). She flies there and lands in the capital:
//   ROOMS.world (x0 1050, area 'world') is redrawn per trip with that
//   continent's scenery and the country's landmark if it has one, locals who
//   greet her in their language, local animals and a street-food stall
//   (2 🪙, the country's food). Walk onto "✈️ Fly home" to come back; the trip
//   also ends after 6 game hours or at 21:30. Countries visited are saved in
//   giveAHomeRehome.world ("Been to 3 of 196").

const BEACH_X0 = 1000, WORLD_X0 = 1050;
const WORLD_KEY = 'giveAHomeRehome.world';
TOWN_ROOMS.push('beach');
let worldTrip = null, worldPanel = null, worldVisited = [], beach = null, worldStalls = [];

function beachFloor(x, y) {
    if (y <= 1) return (x + y) % 2 ? 0x3aa8d8 : 0x48b4e0;           // sea
    if (y === 2) return (x + y) % 2 ? 0xd8c898 : 0xd0c090;           // wet sand
    return (x + y) % 2 ? 0xf0dca0 : 0xe8d494;
}

// ---------------------------
// The beach
// ---------------------------
function createBeach(scene) {
    const R = ROOMS.beach, X = R.x0;
    beach = { gulls: [], crab: null, t: 0 };
    const w = scene.add.graphics().setDepth(10.5);
    // The sea out to the horizon, an island, a boat, the sun
    wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 0, 72, 0x3a9ad0);
    wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 52, 72, 0x5ab8e0);
    const sun = wallPt(R, 'back', X + 14, 175); w.fillStyle(0xffe88a, 0.4); w.fillCircle(sun.x, sun.y, 30); w.fillStyle(0xffd84a, 1); w.fillCircle(sun.x, sun.y, 21);
    const isl = wallPt(R, 'back', X + 4, 64); w.fillStyle(0x5a9a46, 1); w.fillEllipse(isl.x, isl.y, 70, 18); w.fillStyle(0x9a7a4a, 1); w.fillRect(isl.x + 4, isl.y - 26, 3, 20); w.fillStyle(0x3a9a4a, 1); w.fillEllipse(isl.x + 6, isl.y - 27, 24, 7);
    const boat = wallPt(R, 'back', X + 10, 50);
    w.fillStyle(0xffffff, 1); w.fillTriangle(boat.x, boat.y - 30, boat.x, boat.y - 4, boat.x + 18, boat.y - 6);
    w.fillStyle(0xf0a040, 1); w.fillTriangle(boat.x - 2, boat.y - 26, boat.x - 2, boat.y - 6, boat.x - 14, boat.y - 7);
    w.fillStyle(0xd8443a, 1); w.fillRect(boat.x - 14, boat.y - 4, 34, 6);
    // Left wall: dunes with beach huts
    wallQuad(w, R, 'left', -0.5, R.h - 0.5, 0, 40, 0xe8d494);
    wallQuad(w, R, 'left', -0.5, R.h - 0.5, 34, 44, 0xb8c87a);
    [[2.2, 0xe85a5a], [3.6, 0x5a8ad8], [8.6, 0xf2c84a], [10, 0x5ab88a], [11.4, 0xe87ab8]].forEach(([t, c]) => {
        const p = wallPt(R, 'left', t, 0);
        for (let i = 0; i < 5; i++) { w.fillStyle(i % 2 ? 0xffffff : c, 1); w.fillRect(p.x - 13 + i * 5.2, p.y - 40, 5.2, 40); }
        w.fillStyle(0x8a5a3a, 1); w.fillTriangle(p.x - 17, p.y - 40, p.x, p.y - 56, p.x + 17, p.y - 40);
        w.fillStyle(0x6a4428, 1); w.fillRect(p.x - 5, p.y - 26, 10, 26);
        w.lineStyle(1.5, 0x2e2b27, 0.6); w.strokeRect(p.x - 13, p.y - 40, 26, 40);
    });
    // Props on the sand
    const g = scene.add.graphics().setDepth(0.7);
    const prop = (x, y) => scene.add.graphics().setDepth(50 + x + y);
    // Towels + parasols
    for (const [x, y, c, c2] of [[X + 5, 6, 0x5a8ad8, 0xe85a5a], [X + 8, 7.5, 0xe87ab8, 0x3aa8d8], [X + 11, 5.5, 0xf2c84a, 0x5ab88a]]) {
        drawIsoBox(g, x, y + 0.6, 0.4, 0.85, 1, { top: c, left: c, right: c });
        const pg = prop(x - 0.4, y), pp = bunnyScreen(x - 0.4, y);
        pg.lineStyle(2.5, 0x8a6a4a, 1); pg.lineBetween(pp.x, pp.y, pp.x, pp.y - 52);
        pg.fillStyle(c2, 1); pg.fillEllipse(pp.x, pp.y - 52, 70, 24); pg.fillStyle(0xffffff, 1); pg.fillEllipse(pp.x, pp.y - 55, 30, 10);
        pg.fillStyle(c2, 1); pg.fillEllipse(pp.x, pp.y - 56, 10, 5);
    }
    // Palms along the dunes
    for (const [x, y] of [[X + 1.2, 4.5], [X + 1.4, 10.8], [X + 16.4, 11]]) drawPalm(prop(x, y), x, y);
    // Sandcastle with a flag, bucket and spade
    const sc = bunnyScreen(X + 7, 10), sg = prop(X + 7, 10);
    sg.fillStyle(0xd8b870, 1); sg.fillRect(sc.x - 16, sc.y - 14, 32, 14); sg.fillRect(sc.x - 18, sc.y - 24, 9, 12); sg.fillRect(sc.x + 9, sc.y - 24, 9, 12); sg.fillRect(sc.x - 6, sc.y - 32, 12, 20);
    sg.fillStyle(0xc8a860, 1); for (const dx of [-18, -14, -10, 9, 13, 17]) sg.fillRect(sc.x + dx - 1, sc.y - 27, 3, 4);
    sg.lineStyle(1, 0x2e2b27, 1); sg.lineBetween(sc.x, sc.y - 32, sc.x, sc.y - 44); sg.fillStyle(0xd8443a, 1); sg.fillTriangle(sc.x, sc.y - 44, sc.x, sc.y - 38, sc.x + 8, sc.y - 41);
    const bk = bunnyScreen(X + 8.2, 10.4); sg.fillStyle(0x3aa8d8, 1); sg.fillRect(bk.x - 6, bk.y - 12, 12, 12); sg.fillStyle(0xf2c84a, 1); sg.fillRect(bk.x + 9, bk.y - 14, 3, 14);
    // Lifeguard tower with flags
    const lt = bunnyScreen(X + 14, 3.2), lg = prop(X + 14, 3.2);
    lg.lineStyle(3, 0xffffff, 1); lg.lineBetween(lt.x - 14, lt.y, lt.x - 10, lt.y - 44); lg.lineBetween(lt.x + 14, lt.y, lt.x + 10, lt.y - 44);
    lg.fillStyle(0xd8443a, 1); lg.fillRect(lt.x - 18, lt.y - 70, 36, 26); lg.fillStyle(0xffffff, 1); lg.fillRect(lt.x - 12, lt.y - 64, 24, 10);
    lg.fillStyle(0xf2c84a, 1); lg.fillTriangle(lt.x - 22, lt.y - 70, lt.x, lt.y - 84, lt.x + 22, lt.y - 70);
    for (const fx of [X + 12, X + 16]) { const f = bunnyScreen(fx, 2.6); g.lineStyle(1.5, 0x6a6a6a, 1); g.lineBetween(f.x, f.y, f.x, f.y - 34); g.fillStyle(0xd8443a, 1); g.fillRect(f.x, f.y - 34, 12, 6); g.fillStyle(0xf2d24a, 1); g.fillRect(f.x, f.y - 28, 12, 6); }
    // Ice cream kiosk
    const K = { x: X + 15.2, y: 8 }, kp = bunnyScreen(K.x, K.y), kg = prop(K.x + 0.6, K.y);
    drawIsoBox(kg, K.x, K.y, 0.7, 0.9, 30, { top: 0xf4f0e8, left: 0xe87ab8, right: 0xd86aa8 });
    for (let i = 0; i < 6; i++) { kg.fillStyle(i % 2 ? 0xffffff : 0x8ad0e8, 1); kg.fillRect(kp.x - 36 + i * 12, kp.y - 70, 12, 10); }
    kg.fillStyle(0x8a6a4a, 1); kg.fillRect(kp.x - 34, kp.y - 62, 3, 30); kg.fillRect(kp.x + 31, kp.y - 62, 3, 30);
    scene.add.text(kp.x, kp.y - 78, '🍦 Ice cream 2 🪙', { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffdd', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(60 + K.x + K.y);
    worldStalls.push({ room: 'beach', x: K.x - 1.3, y: K.y, food: '🍦', price: 2, line: 'Mmm, ice cream on the beach! 🍦' });
    // A rock pool
    const rp = bunnyScreen(X + 3, 8.5);
    g.fillStyle(0x8a8a8a, 1); g.fillEllipse(rp.x, rp.y, 66, 28); g.fillStyle(0x5ab8d8, 1); g.fillEllipse(rp.x, rp.y, 50, 18);
    g.fillStyle(0x6a6a6a, 1); g.fillCircle(rp.x - 30, rp.y - 4, 8); g.fillCircle(rp.x + 28, rp.y + 2, 7);
    scene.add.text(rp.x + 6, rp.y + 2, '🐚', { fontSize: '11px' }).setOrigin(0.5).setDepth(1);
    beach.crab = scene.add.text(rp.x + 40, rp.y + 10, '🦀', { fontSize: '15px' }).setOrigin(0.5, 1).setDepth(60);
    beach.crabBase = { x: rp.x + 40, y: rp.y + 10 };
    beach.waves = scene.add.graphics().setDepth(0.8);
    for (let i = 0; i < 4; i++) beach.gulls.push({ t: Math.random() * 1000, s: 0.4 + Math.random() * 0.4, z: 110 + Math.random() * 60, ph: Math.random() * 6 });
    beach.gullG = scene.add.graphics().setDepth(10.6);
    // People
    const P = (path, o) => { const p = new TownPerson(scene, 'beach', path, o); town.people.push(p); return p; };
    const sit = (x, y, lines, kind) => P([{ x, y, wait: 99999, pose: KEEPER_FRAMES.crouch }, { x, y: y + 0.01 }], { speed: 0.001, lines, kind });
    sit(X + 5.2, 6.4, ['Lovely and warm ☀️', '*reads a book* 📖', 'Pass the sun cream? 🧴']);
    sit(X + 8.2, 7.9, ['This is the life 😎', 'Ahh, holidays!']);
    sit(X + 6.4, 10.3, ['Look at my castle! 🏰', 'I need more sand!'], 0);
    P([{ x: X + 13.4, y: 4.2, wait: 99999 }, { x: X + 13.4, y: 4.21 }], { speed: 0.001, lines: ['Swim between the flags! 🚩', 'Careful out there! 🛟'], kind: 8 });
    P([{ x: X + 14.6, y: 9.4, wait: 99999 }, { x: X + 14.6, y: 9.41 }], { speed: 0.001, lines: ['Ice creams! 🍦', 'Strawberry or mint?'], kind: 5 });
    P([{ x: X + 1, y: 2.6 }, { x: X + 16, y: 2.6, wait: 200 }, { x: X + 1, y: 2.6, wait: 200 }], { extra: '🐕', lines: ['Fetch! 🎾', 'He loves the sea!'] });
    for (const [a, b, kind] of [[X + 3, X + 8, 2], [X + 9, X + 14, 4]]) {
        const s = P([{ x: a, y: 0.9 }, { x: b, y: 0.9, wait: 120 }, { x: b, y: 1.4 }, { x: a, y: 1.4, wait: 120 }], { speed: 0.01, kind, lines: ['The water\'s lovely! 🌊', 'Come in! 🏊', 'Wheee! 🌊'] });
        s.swim = true;
    }
}

function waistDeep(sprite, on) {
    if (on) sprite.setCrop(0, 0, sprite.frame.width, sprite.frame.height * 0.6);
    else if (sprite.isCropped) sprite.setCrop();
}

function updateBeach(scene) {
    if (!beach) return;
    const k = keeper;
    if (k && k.sprite) waistDeep(k.sprite, k.room === 'beach' && currentRoomKey === 'beach' && k.gy < 2.1 && k.sprite.visible);
    if (currentRoomKey !== 'beach') return;
    beach.t++;
    const R = ROOMS.beach, X = R.x0, W = beach.waves;
    W.clear();
    // Foam rolling up the sand and back
    const reach = 2.35 + Math.sin(beach.t / 70) * 0.25;
    W.fillStyle(0xffffff, 0.55);
    const pts = [];
    for (let x = X - 0.5; x <= X + R.w - 0.5; x += 0.5) pts.push(bunnyScreen(x, reach + Math.sin(x * 2 + beach.t / 25) * 0.06));
    for (let x = X + R.w - 0.5; x >= X - 0.5; x -= 0.5) pts.push(bunnyScreen(x, reach - 0.18));
    W.fillPoints(pts, true);
    // Sparkles on the water
    W.fillStyle(0xffffff, 0.7);
    for (let i = 0; i < 14; i++) { const p = bunnyScreen(X + ((i * 3.7 + beach.t / 90) % R.w) - 0.5, 0.2 + (i * 0.37) % 1.6); W.fillRect(p.x, p.y, 6, 1.5); }
    // Swimmers and the keeper in the sea: waist deep, ripples
    for (const p of town.people) if (p.swim) {
        waistDeep(p.sprite, true);
        const s = bunnyScreen(p.gx, p.gy); W.lineStyle(1.5, 0xffffff, 0.8); W.strokeEllipse(s.x, s.y - KEEPER_H * 0.4, 26 + Math.sin(beach.t / 9) * 4, 8);
    }
    if (k && k.room === 'beach' && k.gy < 2.1 && k.sprite.visible) {
        const s = bunnyScreen(k.gx, k.gy); W.lineStyle(1.5, 0xffffff, 0.8); W.strokeEllipse(s.x, s.y - KEEPER_H * k.sprite.scaleY * 0.4, 28 + Math.sin(beach.t / 9) * 4, 9);
        if (!beach.splashed) { beach.splashed = true; keeperSay(pick(['Splash! The water\'s lovely 🌊', 'Ooh, cold! 🥶🌊', 'Wheee! 🌊']), 140); }
    } else if (k && k.gy > 3) beach.splashed = false;
    // Seagulls gliding about
    const G = beach.gullG; G.clear(); G.lineStyle(2, 0xf4f4f4, 1);
    for (const b of beach.gulls) {
        b.t += b.s;
        const p = wallPt(R, 'back', X - 0.5 + ((b.t / 40) % (R.w + 2)) - 1, b.z + Math.sin(b.t / 30 + b.ph) * 10), f = Math.sin(b.t / 6) * 4;
        G.beginPath(); G.moveTo(p.x - 9, p.y - f); G.lineTo(p.x, p.y); G.lineTo(p.x + 9, p.y - f); G.strokePath();
    }
    // The crab scuttles sideways
    const c = beach.crab, ph = (beach.t % 600) / 600;
    c.setPosition(beach.crabBase.x + Math.sin(ph * Math.PI * 2) * 40, beach.crabBase.y + Math.sin(ph * Math.PI * 2) * 20);
}

// ---------------------------
// World map (from the airport's 🌍 door)
// ---------------------------
function loadWorld() {
    try { worldVisited = JSON.parse(localStorage.getItem(WORLD_KEY) || '{}').visited || []; } catch (e) { worldVisited = []; }
}
function saveWorld() { localStorage.setItem(WORLD_KEY, JSON.stringify({ visited: worldVisited })); }

const MAP_BLOBS = {
    NA: [[190, 175, 130, 70], [225, 222, 80, 60], [262, 262, 30, 36]], SA: [[296, 322, 62, 78], [290, 372, 30, 50]],
    EU: [[408, 168, 70, 42], [380, 150, 26, 30]], AF: [[418, 270, 76, 70], [440, 318, 52, 62]],
    AS: [[530, 180, 170, 80], [570, 232, 80, 40], [640, 200, 30, 50]], OC: [[625, 330, 76, 42], [690, 360, 20, 24]],
    AN: [[400, 418, 520, 22]]
};

function openWorldMap(scene) {
    if (worldPanel || roomTransitioning) return;
    if (typeof holidayActive === 'function' && holidayActive()) { keeperSay('We\'re already on holiday! 🧳', 120); return; }
    const t = minuteOfDay();
    if (t < 7 * 60 || t > 20 * 60) { keeperSay('No flights now: they start at 07:00 ✈️', 150); return; }
    worldPanel = { objs: [], mode: 'map' };
    drawWorldPanel(scene);
}
function closeWorldMap() {
    if (!worldPanel) return;
    worldPanel.objs.forEach(o => o.destroy());
    worldPanel = null;
}

function drawWorldPanel(scene, cont, page = 0) {
    const P = worldPanel;
    P.objs.forEach(o => o.destroy()); P.objs = [];
    const add = (o, d = 1952) => { o.setScrollFactor(0).setDepth(d); P.objs.push(o); return o; };
    const btn = (x, y, label, colour, fn, size = 12) => {
        const b = add(scene.add.text(x, y, label, { fontSize: size + 'px', color: '#ffffff', backgroundColor: colour, padding: { x: 5, y: 3 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }), 1954);
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); fn(); });
        return b;
    };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35).setInteractive(), 1950);
    add(scene.add.rectangle(400, 290, 740, 470, 0xfffaf0).setStrokeStyle(3, 0x2e2b27), 1951);
    btn(758, 70, '✖', '#8a6a42', () => closeWorldMap(), 13);
    add(scene.add.text(400, 485, `Been to ${worldVisited.length} of ${COUNTRIES.length} places 🌍`, { fontSize: '11px', color: '#5a4a3a' }).setOrigin(0.5));
    if (!cont) {
        add(scene.add.text(400, 76, '🌍 World flights: where to?', { fontSize: '16px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
        add(scene.add.rectangle(400, 285, 700, 360, 0x6ab4e0).setStrokeStyle(2, 0x3a7ab0), 1951);
        const g = add(scene.add.graphics(), 1952);
        for (const [k, blobs] of Object.entries(MAP_BLOBS)) {
            g.fillStyle(k === 'AN' ? 0xf4f8fc : k === 'AF' ? 0xd8b060 : k === 'AS' ? 0x9ac060 : 0x7cb85a, 1);
            for (const [x, y, w, h] of blobs) g.fillEllipse(x, y, w, h);
        }
        for (const [k, c] of Object.entries(CONTINENTS)) {
            const [x, y] = MAP_BLOBS[k][0];
            const n = COUNTRIES.filter(o => o[3] === k).length;
            btn(x, y, `${c.emoji} ${c.name}${k === 'AN' ? '' : ` (${n})`}`, '#2e5a8acc', () => drawWorldPanel(scene, k, 0));
        }
        add(scene.add.text(400, 458, 'Pick a continent, then a country. You land in its capital city.', { fontSize: '11px', color: '#2e2b27' }).setOrigin(0.5));
        return;
    }
    const list = COUNTRIES.filter(o => o[3] === cont), per = 48, pages = Math.ceil(list.length / per);
    add(scene.add.text(400, 76, `${CONTINENTS[cont].emoji} ${CONTINENTS[cont].name}: pick a country`, { fontSize: '15px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
    list.slice(page * per, page * per + per).forEach((c, i) => {
        const col = i % 4, row = Math.floor(i / 4), name = c[1].length > 18 ? c[1].slice(0, 17) + '…' : c[1];
        const been = worldVisited.includes(c[1]);
        const b = btn(130 + col * 180, 110 + row * 27, `${c[0]} ${name}${been ? ' ✓' : ''}`, been ? '#3a9a6a' : '#3a7ad8', () => { closeWorldMap(); flyTo(scene, c); }, 11);
        b.setFixedSize(168, 0).setAlign('left').setOrigin(0.5);
    });
    btn(250, 452, '◀ World map', '#8a6a42', () => drawWorldPanel(scene));
    if (pages > 1) btn(550, 452, page + 1 < pages ? 'More ▶' : '◀ Back', '#5a6a8a', () => drawWorldPanel(scene, cont, (page + 1) % pages));
}

function flyTo(scene, c) {
    const [flag, country, capital] = c;
    // A quick flight
    const objs = [];
    const add = o => { o.setScrollFactor(0).setDepth(2450); objs.push(o); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x8ac8f0));
    for (let i = 0; i < 6; i++) { const cl = add(scene.add.ellipse(Math.random() * 800, 120 + Math.random() * 380, 120 + Math.random() * 80, 40, 0xffffff, 0.9)); scene.tweens.add({ targets: cl, x: cl.x - 500, duration: 2400 }); }
    const plane = add(scene.add.text(-60, 300, '✈️', { fontSize: '64px' }).setOrigin(0.5));
    add(scene.add.text(400, 180, `Flying to ${capital}, ${country} ${flag}`, { fontSize: '22px', color: '#ffffff', fontStyle: 'bold', stroke: '#2e5a8a', strokeThickness: 4 }).setOrigin(0.5));
    scene.tweens.add({ targets: plane, x: 860, y: 260, duration: 2400, ease: 'Sine.easeInOut' });
    keeperHold(null);
    scene.time.delayedCall(2400, () => {
        objs.forEach(o => o.destroy());
        startWorldTrip(scene, c);
    });
}

function startWorldTrip(scene, c) {
    if (worldTrip) endWorldTrip(scene, false, true);
    worldTrip = { c, until: gameMinutes + 6 * 60, people: [], animals: [], scenery: [] };
    if (!worldVisited.includes(c[1])) { worldVisited.push(c[1]); saveWorld(); }
    drawCountry(scene, c);
    keeper.room = 'world';
    keeperEnter('world', 'airport');
    goToRoom(scene, 'world');
    calBanner(scene, `✈️ ${kName()} landed in ${c[2]}, ${c[1]} ${c[0]}`, '#3a7ad8');
    scene.time.delayedCall(2600, () => keeperSay(pick([`Wow, ${c[2]}! 😍`, `${c[1]}! I can't believe I'm here! ${c[0]}`, `${GREETINGS[c[4]] || 'Hello!'} 😄`]), 160));
    // Someone at home says have fun
    const who = typeof contactById === 'function' && (contactById(hasPartner() ? 'partner' : 'mum'));
    if (who && typeof phoneReceive === 'function') scene.time.delayedCall(9000, () => phoneReceive(scene, who, pick([`Have fun in ${c[1]}! ${c[0]} Send photos! 📸`, `Bring me something back from ${c[2]}! 🎁`, `Jealous!! Enjoy ${c[1]} ${c[0]}`])));
}

function endWorldTrip(scene, walked, quiet) {
    const T = worldTrip;
    if (!T) return;
    T.people.forEach(p => { p.sprite.destroy(); if (p.extra) p.extra.destroy(); if (p.bubble) p.bubble.destroy(); });
    T.animals.forEach(a => a.o.destroy());
    const wasAbroad = areaOf(currentRoomKey) === 'world';
    worldTrip = null;
    if (typeof clearAbroad === 'function') clearAbroad();
    if (quiet) return;
    if (walked || wasAbroad) { keeper.room = 'airport'; goToRoom(scene, 'airport'); }
    else { keeper.room = currentRoomKey; keeperEnter(currentRoomKey, null); keeper.sprite.setVisible(true); keeper.tag.setVisible(true); }
    calBanner(scene, `🏠 ${kName()} is back from ${T.c[1]} ${T.c[0]}`, '#3a7ad8');
}

// The keeper is only seen in the country while she's there (keeper.js)
function worldHide(k) {
    if (!worldTrip) return false;
    if (areaOf(currentRoomKey) === 'world') {      // the city or a place in it (abroad.js)
        if (k.room !== currentRoomKey) {
            const from = areaOf(k.room) === 'world' ? (currentRoomKey === 'world' ? k.room : 'world') : (currentRoomKey === 'world' ? 'airport' : 'world');
            keeperEnter(currentRoomKey, ROOMS[currentRoomKey].links[from] ? from : null);
        }
        k.sprite.setVisible(true); k.tag.setVisible(true);
        return false;
    }
    if (areaOf(k.room) !== 'world') k.room = 'world';
    k.sprite.setVisible(false); k.tag.setVisible(false);
    if (k.bubble) { k.bubble.destroy(); k.bubble = null; }
    if (k.foodText) k.foodText.setVisible(false);
    return true;
}

// ---------------------------
// The country: continent scenery + landmark
// ---------------------------
const WORLD_GROUND = {
    EU: [0xb8b0a0, 0xaea696], AS: [0xd8ccb8, 0xcec2ae], AF: [0xd8a868, 0xd0a060], NA: [0xbcbcc0, 0xb2b2b6],
    SA: [0xe8c890, 0xdcbc84], OC: [0xf0dca0, 0xe8d494], AN: [0xf4f8fc, 0xe8f0f8]
};
const WIDE_LANDMARKS = new Set(['alps', 'fuji', 'everest', 'greatwall', 'kilimanjaro', 'tablemountain', 'machupicchu', 'christ', 'hills', 'savanna', 'baobab', 'penguins', 'pyramids']);
const COUNTRY_ANIMALS = {
    China: ['🐼'], India: ['🐘', '🐄'], Thailand: ['🐘'], Japan: ['🦌'], Australia: ['🦘', '🦘'], 'New Zealand': ['🐑', '🐑'],
    Peru: ['🦙'], Bolivia: ['🦙'], Brazil: ['🦜'], Canada: ['🫎'], Egypt: ['🐪'], 'Saudi Arabia': ['🐪'], 'United Arab Emirates': ['🐪'],
    Kenya: ['🦒', '🦓', '🐘'], Tanzania: ['🦒', '🦓'], Botswana: ['🐘', '🦓'], Namibia: ['🦒'], Zambia: ['🦓'], Zimbabwe: ['🐘'],
    'South Africa': ['🦓'], Madagascar: ['🐒'], Antarctica: ['🐧', '🐧', '🐧', '🐧', '🐧'], Iceland: ['🐎'], Ireland: ['🐑'],
    'United Kingdom': ['🐕'], Netherlands: ['🐄'], Switzerland: ['🐄'], Mongolia: ['🐎'], Indonesia: ['🦎'], Russia: ['🐻']
};
const CONTINENT_ANIMALS = { EU: ['🕊️'], AS: ['🐈'], AF: ['🐐'], NA: ['🐿️'], SA: ['🦜'], OC: ['🦜'], AN: ['🐧'] };

function drawCountry(scene, c) {
    const [flag, country, capital, cont, lang, mark, food] = c;
    const R = ROOMS.world, X = R.x0, T = worldTrip;
    if (R.titleText) R.titleText.setText((capital + country).length > 20 ? `${capital.length > 18 ? country : capital} ${flag}` : `${capital}, ${country} ${flag}`);
    if (drawCountry.objs) drawCountry.objs.forEach(o => o.destroy());
    const objs = drawCountry.objs = [];
    const keep = o => { objs.push(o); return o; };
    worldStalls = worldStalls.filter(s => s.room !== 'world');
    const g = keep(scene.add.graphics().setDepth(0.5));
    const w = keep(scene.add.graphics().setDepth(10.5));
    const [c1, c2] = WORLD_GROUND[cont];
    const tile = (x, y, col) => { const p = bunnyScreen(x, y); g.fillStyle(col, 1); g.fillPoints([{ x: p.x, y: p.y - 16 }, { x: p.x + 32, y: p.y }, { x: p.x, y: p.y + 16 }, { x: p.x - 32, y: p.y }], true); };
    for (let x = X; x < X + R.w; x++) for (let y = 0; y < R.h; y++) {
        let col = (x + y) % 2 ? c1 : c2;
        if (cont === 'OC' && y < 2) col = (x + y) % 2 ? 0x3aa8d8 : 0x48b4e0;
        else if (cont !== 'AN' && cont !== 'OC' && (y === 6 || x === X + 8)) col = cont === 'AF' ? 0xc89858 : 0xd8d0c0;   // paths
        tile(x, y, col);
    }
    // Sky tint per continent + a flag on a pole
    const B = t => wallPt(R, 'back', X + t, 0);
    const wide = WIDE_LANDMARKS.has(mark), mt = 9.5;
    if (wide) drawLandmark(w, R, mark);
    drawSkyline(w, R, cont, wide ? null : [mt - 3.2, mt + 3.2]);
    if (mark && !wide) drawLandmark(w, R, mark);
    else if (!mark) drawLandmark(w, R, { EU: 'church', AS: 'pagoda', AF: 'savanna', NA: 'skyscraper', SA: 'mountains', OC: 'palms', AN: 'penguins' }[cont]);
    // Flagpole with the flag (an emoji)
    const fp = bunnyScreen(X + 2, 2), fg = keep(scene.add.graphics().setDepth(52 + X + 2));
    fg.lineStyle(3, 0xc8c8c8, 1); fg.lineBetween(fp.x, fp.y, fp.x, fp.y - 90);
    const fl = keep(scene.add.text(fp.x + 2, fp.y - 90, flag, { fontSize: '30px' }).setOrigin(0, 0).setDepth(52 + X + 2));
    fl.wave = true;
    // Props
    const prop = (x, y) => keep(scene.add.graphics().setDepth(50 + x + y));
    const props = {
        EU: () => { lampPost(prop(X + 5, 5), X + 5, 5); lampPost(prop(X + 11, 5), X + 11, 5); cafeTable(prop(X + 4, 9), X + 4, 9, 0xe85a5a); cafeTable(prop(X + 6, 10), X + 6, 10, 0x3a9a6a); },
        AS: () => { for (const [x, y] of [[X + 4, 4], [X + 12, 4]]) lantern(prop(x, y), x, y); blossom(prop(X + 3, 9.5), X + 3, 9.5); blossom(prop(X + 14.5, 10), X + 14.5, 10); },
        AF: () => { acacia(prop(X + 3.5, 9), X + 3.5, 9); acacia(prop(X + 14, 4), X + 14, 4); hut(prop(X + 5, 3), X + 5, 3); },
        NA: () => { lampPost(prop(X + 5, 5), X + 5, 5); hydrant(prop(X + 9, 5), X + 9, 5); taxi(prop(X + 4.5, 10), X + 4.5, 10); },
        SA: () => { drawPalm(prop(X + 3, 9), X + 3, 9); drawPalm(prop(X + 14, 4), X + 14, 4); lampPost(prop(X + 5, 5), X + 5, 5); },
        OC: () => { drawPalm(prop(X + 3, 9), X + 3, 9); drawPalm(prop(X + 14, 4), X + 14, 4); drawPalm(prop(X + 15, 10), X + 15, 10); },
        AN: () => { igloo(prop(X + 4, 9), X + 4, 9); station(prop(X + 13, 3.5), X + 13, 3.5); }
    };
    props[cont]();
    // Street food stall
    const S = { x: X + 12.5, y: 8.5 }, sp = bunnyScreen(S.x, S.y), sg = prop(S.x + 0.6, S.y);
    drawIsoBox(sg, S.x, S.y, 0.6, 1.0, 26, { top: 0xe8d8b8, left: 0x9a6a42, right: 0x8a5a3a });
    for (let i = 0; i < 6; i++) { sg.fillStyle(i % 2 ? 0xffffff : 0xd8443a, 1); sg.fillRect(sp.x - 38 + i * 12.6, sp.y - 64, 12.6, 9); }
    sg.fillStyle(0x6a4428, 1); sg.fillRect(sp.x - 36, sp.y - 56, 3, 28); sg.fillRect(sp.x + 34, sp.y - 56, 3, 28);
    keep(scene.add.text(sp.x, sp.y - 70, `${food} Local food · 2 🪙`, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffdd', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(60 + S.x + S.y));
    keep(scene.add.text(sp.x, sp.y - 30, `${food}${food}`, { fontSize: '13px' }).setOrigin(0.5, 1).setDepth(60 + S.x + S.y));
    worldStalls.push({ room: 'world', x: S.x - 1.2, y: S.y, food, price: 2, line: `Yum! ${food} When in ${capital}…` });
    // Locals
    const hello = GREETINGS[lang] || 'Hello!';
    const lines = cont === 'AN' ? ['Brrr! Welcome to the station! 🧊', 'Mind the penguins! 🐧', 'Hot cocoa in the hut ☕', 'It\'s -20 °C today! 🥶']
        : [hello, `${hello} Welcome to ${capital}!`, `Have you tried the ${food}?`, `Enjoy ${country}! ${flag}`, `First time in ${country}?`, '📸 Want me to take your photo?'];
    const spots = [[X + 3, 3], [X + 8, 4], [X + 13, 6], [X + 6, 8], [X + 10, 10], [X + 4, 6]];
    for (let i = 0; i < (cont === 'AN' ? 2 : 5); i++) {
        const path = [0, 1, 2].map(j => { const [x, y] = spots[(i * 2 + j * 3) % spots.length]; return { x, y, wait: 100 + Math.floor(Math.random() * 300) }; });
        T.people.push(new TownPerson(scene, 'world', path, { lines }));
    }
    // Animals (emoji) wandering about
    const kinds = (COUNTRY_ANIMALS[country] || []).concat(CONTINENT_ANIMALS[cont]);
    kinds.forEach((e, i) => {
        const o = scene.add.text(0, 0, e, { fontSize: e === '🐘' || e === '🦒' ? '34px' : '24px' }).setOrigin(0.5, 1);
        T.animals.push({ o, gx: X + 3 + (i * 4.3) % 11, gy: 3 + (i * 2.7) % 8, tx: 0, ty: 0, wait: 0, axis: 'x' });
    });
    if (typeof setupAbroad === 'function') setupAbroad(scene, c);    // school, hospital, water park, hotel (abroad.js)
}

// Back-wall scenery per continent (screen-space shapes standing on the wall's foot)
function drawSkyline(w, R, cont, skip) {
    const X = R.x0, B = t => wallPt(R, 'back', X + t, 0);
    const free = t => !skip || t < skip[0] || t > skip[1];
    const L = (t, z) => wallPt(R, 'left', t, z);
    if (cont === 'EU') {
        const cols = [0xe8c0a0, 0xd8a8a8, 0xa8c0d8, 0xe8d8a0, 0xb8d0a8, 0xd8b8d8];
        for (let t = -0.2, i = 0; t < 15.6; t += 1.5, i++) if (free(t)) {
            const p = B(t), h = 70 + (i * 37) % 40;
            w.fillStyle(cols[i % cols.length], 1); w.fillRect(p.x - 20, p.y - h, 40, h);
            w.fillStyle(0x8a4a3a, 1); w.fillTriangle(p.x - 23, p.y - h, p.x, p.y - h - 22, p.x + 23, p.y - h);
            w.fillStyle(0x4a6a8a, 1); for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) w.fillRect(p.x - 13 + q * 17, p.y - h + 10 + r * 20, 9, 12);
            w.lineStyle(1, 0x2e2b27, 0.5); w.strokeRect(p.x - 20, p.y - h, 40, h);
        }
    } else if (cont === 'AS') {
        for (let t = 0.5, i = 0; t < 15.6; t += 2.2, i++) if (free(t)) {
            const p = B(t), h = 50 + (i * 23) % 30;
            w.fillStyle(0xf0e4cc, 1); w.fillRect(p.x - 26, p.y - h, 52, h);
            w.fillStyle(0xc83a2a, 1); w.fillRect(p.x - 22, p.y - h + 8, 6, h - 8); w.fillRect(p.x + 16, p.y - h + 8, 6, h - 8);
            w.fillStyle(0x3a4a5a, 1); w.fillPoints([{ x: p.x - 38, y: p.y - h + 4 }, { x: p.x - 26, y: p.y - h - 14 }, { x: p.x + 26, y: p.y - h - 14 }, { x: p.x + 38, y: p.y - h + 4 }, { x: p.x, y: p.y - h - 4 }], true);
        }
    } else if (cont === 'AF') {
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 0, 36, 0xc8a060);
        wallQuad(w, R, 'left', -0.5, R.h - 0.5, 0, 36, 0xc8a060);
        for (let t = 1, i = 0; t < 15.6; t += 3.1, i++) if (free(t)) { const p = B(t); flatTree(w, p.x, p.y - 30, 0.9); }
    } else if (cont === 'NA') {
        for (let t = -0.2, i = 0; t < 15.8; t += 1.3, i++) if (free(t)) {
            const p = B(t), h = 90 + (i * 53) % 110, wd = 34;
            w.fillStyle([0x8a9ab0, 0x9aaabf, 0x7a8aa0, 0xa8b4c4][i % 4], 1); w.fillRect(p.x - wd / 2, p.y - h, wd, h);
            w.fillStyle(0xe8f0f8, 0.8); for (let y = p.y - h + 8; y < p.y - 10; y += 12) for (let x = p.x - wd / 2 + 5; x < p.x + wd / 2 - 4; x += 8) w.fillRect(x, y, 4, 6);
        }
    } else if (cont === 'SA') {
        w.fillStyle(0x4a8a4a, 1);
        w.fillPoints([B(-0.6), { x: B(-0.6).x, y: B(-0.6).y - 120 }, { x: B(4).x, y: B(4).y - 170 }, { x: B(9).x, y: B(9).y - 110 }, { x: B(13).x, y: B(13).y - 160 }, { x: B(15.6).x, y: B(15.6).y - 100 }, B(15.6)], true);
        const cols = [0xe85a5a, 0xf2c84a, 0x5a8ad8, 0x5ab88a, 0xe87ab8, 0xf0a040];
        for (let i = 0; i < 40; i++) { const t = (i * 0.41) % 15.4, p = B(t); if (!free(t)) continue; const z = 10 + (i * 17) % 70; w.fillStyle(cols[i % 6], 1); w.fillRect(p.x - 7, p.y - z - 12, 14, 12); }
    } else if (cont === 'OC') {
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 0, 60, 0x3a9ad0);
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 44, 60, 0x5ab8e0);
    } else if (cont === 'AN') {
        w.fillStyle(0xdcecf8, 1);
        w.fillPoints([B(-0.6), { x: B(-0.6).x, y: B(-0.6).y - 90 }, { x: B(3).x, y: B(3).y - 70 }, { x: B(6).x, y: B(6).y - 110 }, { x: B(10).x, y: B(10).y - 80 }, { x: B(15.6).x, y: B(15.6).y - 100 }, B(15.6)], true);
        wallQuad(w, R, 'left', -0.5, R.h - 0.5, 0, 80, 0xdcecf8);
        w.fillStyle(0xb8d4ec, 1); for (let t = 0; t < 15; t += 2.5) { const p = B(t); w.fillTriangle(p.x - 20, p.y - 10, p.x, p.y - 60, p.x + 14, p.y - 10); }
    }
    // Hide the bottom edge of the scenery behind a kerb/wall line
    wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, -4, 6, cont === 'AN' ? 0xf4f8fc : cont === 'OC' ? 0xf0dca0 : 0x9a9488);
}

function flatTree(w, x, y, s = 1) {
    w.lineStyle(4 * s, 0x5a3a22, 1); w.lineBetween(x, y + 30 * s, x, y); w.lineBetween(x, y + 8 * s, x - 12 * s, y - 2 * s); w.lineBetween(x, y + 6 * s, x + 14 * s, y - 2 * s);
    w.fillStyle(0x5a7a32, 1); w.fillEllipse(x, y - 4 * s, 64 * s, 14 * s);
}

// The famous sights (drawn upright at their spot on the back wall)
function drawLandmark(w, R, mark) {
    const X = R.x0, B = t => wallPt(R, 'back', X + t, 0);
    const p = B(9.5), x = p.x, y = p.y;
    const ol = (a = 0.7) => w.lineStyle(1.5, 0x2e2b27, a);
    const mountain = (t, h, wd, col, snow) => {
        const b = B(t); w.fillStyle(col, 1); w.fillTriangle(b.x - wd, b.y, b.x, b.y - h, b.x + wd, b.y);
        if (snow) { w.fillStyle(0xffffff, 1); w.fillTriangle(b.x - wd * 0.3, b.y - h * 0.7, b.x, b.y - h, b.x + wd * 0.3, b.y - h * 0.7); }
    };
    const hills = col => { w.fillStyle(col, 1); w.fillPoints([B(-0.6), { x: B(-0.6).x, y: B(-0.6).y - 60 }, { x: B(4).x, y: B(4).y - 80 }, { x: B(8).x, y: B(8).y - 50 }, { x: B(12).x, y: B(12).y - 90 }, { x: B(15.6).x, y: B(15.6).y - 55 }, B(15.6)], true); };
    switch (mark) {
    case 'eiffel':
        w.lineStyle(6, 0x8a6a4a, 1);
        for (const s of [-1, 1]) { w.beginPath(); w.moveTo(x + s * 44, y); w.lineTo(x + s * 14, y - 86); w.lineTo(x + s * 5, y - 160); w.lineTo(x, y - 215); w.strokePath(); }
        w.lineStyle(2, 0x8a6a4a, 1); for (let i = 0; i < 9; i++) { const yy = y - 10 - i * 18, hw = 40 - i * 4.4; w.lineBetween(x - hw, yy, x + hw * 0.7, yy - 16); w.lineBetween(x + hw, yy, x - hw * 0.7, yy - 16); }
        w.fillStyle(0x7a5a3a, 1); w.fillRect(x - 28, y - 70, 56, 6); w.fillRect(x - 14, y - 140, 28, 5); w.fillRect(x - 4, y - 222, 8, 10);
        w.lineStyle(4, 0x8a6a4a, 1); w.beginPath(); w.arc(x, y - 2, 24, Math.PI, 0); w.strokePath();
        break;
    case 'bigben':
        w.fillStyle(0xd8c08a, 1); w.fillRect(x - 110, y - 60, 96, 60); ol(); w.strokeRect(x - 110, y - 60, 96, 60);
        w.fillStyle(0xc8b07a, 1); for (let i = 0; i < 6; i++) w.fillRect(x - 108 + i * 17, y - 72, 5, 14);
        w.fillStyle(0x6a5a3a, 1); for (let i = 0; i < 9; i++) w.fillRect(x - 104 + i * 10, y - 48, 4, 30);
        w.fillStyle(0xd8c08a, 1); w.fillRect(x - 15, y - 170, 30, 170); ol(); w.strokeRect(x - 15, y - 170, 30, 170);
        w.fillStyle(0x6a5a3a, 1); for (let i = 0; i < 6; i++) w.fillRect(x - 9, y - 110 + i * 18, 18, 10);
        w.fillStyle(0xffffff, 1); w.fillCircle(x, y - 150, 11); w.lineStyle(1.5, 0x2e2b27, 1); w.strokeCircle(x, y - 150, 11); w.lineBetween(x, y - 150, x, y - 158); w.lineBetween(x, y - 150, x + 6, y - 150);
        w.fillStyle(0x4a5a4a, 1); w.fillTriangle(x - 17, y - 170, x, y - 220, x + 17, y - 170);
        break;
    case 'brandenburg':
        w.fillStyle(0xe8dcc0, 1); w.fillRect(x - 70, y - 100, 140, 16); w.fillRect(x - 64, y - 112, 128, 12);
        for (let i = 0; i < 6; i++) w.fillRect(x - 64 + i * 24, y - 84, 10, 84);
        ol(); w.strokeRect(x - 70, y - 100, 140, 16);
        w.fillStyle(0x3a6a5a, 1); w.fillRect(x - 16, y - 130, 32, 18); w.fillTriangle(x - 16, y - 130, x - 8, y - 140, x, y - 130);
        break;
    case 'colosseum':
        w.fillStyle(0xd8b880, 1); w.fillPoints([{ x: x - 90, y }, { x: x - 90, y: y - 110 }, { x: x + 30, y: y - 120 }, { x: x + 90, y: y - 70 }, { x: x + 90, y }], true);
        w.fillStyle(0x6a4a2a, 1);
        for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const ax = x - 80 + i * 22, ay = y - 20 - r * 32; if (ax > x + 50 && r === 2) continue; w.fillEllipse(ax, ay, 12, 22); }
        ol(); w.strokeRect(x - 90, y - 110, 180, 1);
        break;
    case 'windmill':
        w.fillStyle(0x8a5a3a, 1); w.fillPoints([{ x: x - 26, y }, { x: x - 16, y: y - 110 }, { x: x + 16, y: y - 110 }, { x: x + 26, y }], true);
        w.fillStyle(0x4a3a2a, 1); w.fillEllipse(x, y - 112, 38, 22); w.fillStyle(0xffffff, 1); w.fillRect(x - 6, y - 30, 12, 30);
        w.lineStyle(7, 0xe8e0d0, 1); w.lineBetween(x - 60, y - 172, x + 60, y - 52); w.lineBetween(x + 60, y - 172, x - 60, y - 52);
        w.fillStyle(0xd8443a, 1); for (let i = 0; i < 14; i++) { const b = B(2 + i * 0.95); w.fillCircle(b.x, b.y - 4, 4); }
        break;
    case 'alps':
        mountain(4, 180, 120, 0x7a8aa8, true); mountain(10, 210, 140, 0x6a7a98, true); mountain(14.5, 150, 100, 0x8a9ab8, true);
        break;
    case 'parthenon':
        w.fillStyle(0xa89a7a, 1); w.fillEllipse(x, y, 260, 60);
        w.fillStyle(0xeee4cc, 1); w.fillRect(x - 80, y - 40, 160, 10); w.fillRect(x - 74, y - 110, 148, 12);
        for (let i = 0; i < 8; i++) w.fillRect(x - 72 + i * 20, y - 98, 9, 58);
        w.fillTriangle(x - 78, y - 110, x, y - 136, x + 78, y - 110); ol(); w.strokeTriangle(x - 78, y - 110, x, y - 136, x + 78, y - 110);
        break;
    case 'kremlin':
        w.fillStyle(0xb83a2a, 1); w.fillRect(x - 120, y - 40, 240, 40);
        for (let i = 0; i < 20; i++) w.fillRect(x - 120 + i * 12, y - 48, 7, 8);
        for (const [dx, h, c] of [[-40, 110, 0x3a8a5a], [-15, 140, 0xd8443a], [15, 120, 0x3a6ad8], [40, 100, 0xf2c84a], [0, 170, 0xd8a84a]]) {
            w.fillStyle(0xe8dcc0, 1); w.fillRect(x + dx - 9, y - h + 18, 18, h - 18);
            w.fillStyle(c, 1); w.fillCircle(x + dx, y - h + 10, 14); w.fillTriangle(x + dx - 12, y - h + 4, x + dx, y - h - 20, x + dx + 12, y - h + 4);
            w.fillStyle(0xffffff, 0.5); w.fillRect(x + dx - 2, y - h - 2, 4, 20);
        }
        break;
    case 'greatwall':
        hills(0x5a9a4a);
        w.lineStyle(10, 0xb8a88a, 1); w.beginPath();
        const pts = [[-0.4, 40], [2, 62], [4, 76], [6, 56], [8, 46], [10, 70], [12, 86], [14, 64], [15.5, 50]];
        pts.forEach(([t, z], i) => { const q = B(t); if (i) w.lineTo(q.x, q.y - z); else w.moveTo(q.x, q.y - z); }); w.strokePath();
        w.fillStyle(0x9a8a6a, 1); for (const [t, z] of [pts[2], pts[5], pts[7]]) { const q = B(t); w.fillRect(q.x - 9, q.y - z - 24, 18, 24); }
        break;
    case 'fuji':
        w.fillStyle(0x5a6a9a, 1); w.fillPoints([{ x: x - 200, y }, { x: x - 40, y: y - 170 }, { x: x + 40, y: y - 170 }, { x: x + 200, y }], true);
        w.fillStyle(0xffffff, 1); w.fillPoints([{ x: x - 64, y: y - 120 }, { x: x - 40, y: y - 170 }, { x: x + 40, y: y - 170 }, { x: x + 64, y: y - 120 }, { x: x + 30, y: y - 132 }, { x, y: y - 118 }, { x: x - 30, y: y - 134 }], true);
        { const q = B(3); w.fillStyle(0xd8443a, 1); w.fillRect(q.x - 24, q.y - 66, 6, 66); w.fillRect(q.x + 18, q.y - 66, 6, 66); w.fillRect(q.x - 34, q.y - 72, 68, 7); w.fillRect(q.x - 28, q.y - 56, 56, 5); }
        break;
    case 'tajmahal':
        w.fillStyle(0xf4f0ea, 1); w.fillRect(x - 70, y - 70, 140, 70); w.fillEllipse(x, y - 100, 70, 70); w.fillTriangle(x - 6, y - 132, x, y - 150, x + 6, y - 132);
        for (const dx of [-38, 38]) { w.fillEllipse(x + dx, y - 80, 22, 22); }
        for (const dx of [-95, 95]) { w.fillRect(x + dx - 4, y - 120, 8, 120); w.fillEllipse(x + dx, y - 122, 14, 12); }
        w.fillStyle(0x8a8aa8, 1); w.fillEllipse(x, y - 30, 30, 50); ol(0.4); w.strokeRect(x - 70, y - 70, 140, 70);
        break;
    case 'everest':
        mountain(3, 160, 120, 0x6a7a98, true); mountain(9, 220, 150, 0x5a6a88, true); mountain(14, 170, 110, 0x7a8aa8, true);
        { w.lineStyle(1, 0x6a4a2a, 1); const a = B(2), b = B(7); w.lineBetween(a.x, a.y - 40, b.x, b.y - 30);
            const cols = [0x3a6ad8, 0xffffff, 0xd8443a, 0x3a9a4a, 0xf2c84a];
            for (let i = 0; i < 15; i++) { const f = i / 15; w.fillStyle(cols[i % 5], 1); w.fillRect(a.x + (b.x - a.x) * f, a.y - 40 + (b.y - a.y + 10) * f, 8, 9); } }
        break;
    case 'petra':
        w.fillStyle(0xc8786a, 1); w.fillRect(x - 130, y - 200, 260, 200);
        w.fillStyle(0xd88a7a, 1); w.fillRect(x - 70, y - 170, 140, 170); w.fillTriangle(x - 70, y - 120, x, y - 140, x + 70, y - 120);
        w.fillStyle(0xb8685a, 1); for (let i = 0; i < 6; i++) w.fillRect(x - 64 + i * 25, y - 110, 9, 110);
        w.fillStyle(0x4a2a2a, 1); w.fillRect(x - 12, y - 50, 24, 50);
        break;
    case 'burj':
        for (const [dx, h] of [[-110, 90], [-80, 120], [70, 110], [100, 80]]) { w.fillStyle(0x9ab0c8, 1); w.fillRect(x + dx - 15, y - h, 30, h); }
        w.fillStyle(0xb8cce0, 1);
        for (let i = 0; i < 6; i++) { const hw = 22 - i * 3.5; w.fillRect(x - hw, y - 40 * (i + 1), hw * 2, 40); }
        w.lineStyle(2, 0xb8cce0, 1); w.lineBetween(x, y - 240, x, y - 290);
        break;
    case 'angkor':
        w.fillStyle(0x9a8a6a, 1); w.fillRect(x - 120, y - 40, 240, 40);
        for (const [dx, h] of [[-80, 100], [-40, 120], [0, 160], [40, 120], [80, 100]]) w.fillPoints([{ x: x + dx - 18, y: y - 40 }, { x: x + dx - 12, y: y - h + 20 }, { x: x + dx, y: y - h }, { x: x + dx + 12, y: y - h + 20 }, { x: x + dx + 18, y: y - 40 }], true);
        w.fillStyle(0x7a6a4a, 1); for (let i = 0; i < 12; i++) w.fillRect(x - 115 + i * 20, y - 30, 8, 14);
        break;
    case 'pyramids':
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 0, 30, 0xe0c080);
        for (const [t, h, wd] of [[5, 150, 130], [11, 120, 105], [14.5, 70, 60]]) {
            const b = B(t); w.fillStyle(0xd8b468, 1); w.fillTriangle(b.x - wd, b.y, b.x, b.y - h, b.x, b.y); w.fillStyle(0xb8944a, 1); w.fillTriangle(b.x, b.y - h, b.x, b.y, b.x + wd, b.y);
        }
        break;
    case 'savanna':
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 0, 40, 0xd8b060);
        { const s = B(12); w.fillStyle(0xf0a040, 1); w.fillCircle(s.x, s.y - 140, 30); }
        for (const t of [2, 6.5, 13]) { const b = B(t); flatTree(w, b.x, b.y - 46, 1.3); }
        break;
    case 'kilimanjaro':
        w.fillStyle(0x7a6a5a, 1); w.fillPoints([{ x: x - 220, y }, { x: x - 60, y: y - 150 }, { x: x + 60, y: y - 156 }, { x: x + 220, y }], true);
        w.fillStyle(0xffffff, 1); w.fillPoints([{ x: x - 60, y: y - 150 }, { x: x + 60, y: y - 156 }, { x: x + 80, y: y - 136 }, { x: x - 80, y: y - 132 }], true);
        for (const t of [3, 14]) { const b = B(t); flatTree(w, b.x, b.y - 40, 1.2); }
        break;
    case 'tablemountain':
        w.fillStyle(0x6a7a6a, 1); w.fillPoints([{ x: x - 240, y }, { x: x - 160, y: y - 140 }, { x: x + 140, y: y - 140 }, { x: x + 220, y }], true);
        w.fillStyle(0xffffff, 0.85); w.fillEllipse(x - 20, y - 142, 280, 16);
        break;
    case 'baobab':
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 0, 30, 0xd8a060);
        for (const t of [2, 6, 10, 14]) { const b = B(t); w.fillStyle(0x8a6a4a, 1); w.fillPoints([{ x: b.x - 14, y: b.y }, { x: b.x - 9, y: b.y - 120 }, { x: b.x + 9, y: b.y - 120 }, { x: b.x + 14, y: b.y }], true); w.fillStyle(0x4a7a32, 1); w.fillEllipse(b.x, b.y - 126, 54, 20); }
        break;
    case 'liberty':
        w.fillStyle(0x9a9488, 1); w.fillRect(x - 26, y - 70, 52, 70); w.fillRect(x - 32, y - 76, 64, 8);
        w.fillStyle(0x6ab0a0, 1); w.fillPoints([{ x: x - 18, y: y - 76 }, { x: x - 10, y: y - 170 }, { x: x + 10, y: y - 170 }, { x: x + 18, y: y - 76 }], true);
        w.fillCircle(x, y - 180, 11); w.fillRect(x + 8, y - 230, 7, 62);
        w.fillStyle(0xf2c84a, 1); w.fillEllipse(x + 11, y - 236, 12, 16);
        w.lineStyle(2, 0x6ab0a0, 1); for (let i = -2; i <= 2; i++) w.lineBetween(x, y - 186, x + i * 7, y - 200);
        break;
    case 'cntower':
        w.fillStyle(0xc8c8cc, 1); w.fillPoints([{ x: x - 14, y }, { x: x - 5, y: y - 180 }, { x: x + 5, y: y - 180 }, { x: x + 14, y }], true);
        w.fillEllipse(x, y - 180, 40, 22); w.fillStyle(0x4a5a6a, 1); w.fillRect(x - 18, y - 184, 36, 5);
        w.lineStyle(3, 0xc8c8cc, 1); w.lineBetween(x, y - 190, x, y - 250);
        break;
    case 'chichenitza':
        w.fillStyle(0xc8b89a, 1);
        for (let i = 0; i < 6; i++) w.fillRect(x - 90 + i * 13, y - 20 * (i + 1), 180 - i * 26, 20);
        w.fillRect(x - 18, y - 150, 36, 30); w.fillStyle(0x9a8a6a, 1); w.fillRect(x - 12, y - 120, 24, 120); w.fillStyle(0x4a3a2a, 1); w.fillRect(x - 6, y - 144, 12, 18);
        break;
    case 'christ':
        w.fillStyle(0x3a7a3a, 1); w.fillPoints([{ x: x - 220, y }, { x: x - 30, y: y - 150 }, { x: x + 20, y: y - 154 }, { x: x + 220, y }], true);
        w.fillStyle(0xf4f0ea, 1); w.fillRect(x - 6, y - 200, 12, 48); w.fillRect(x - 34, y - 194, 68, 8); w.fillCircle(x, y - 206, 6); w.fillRect(x - 8, y - 156, 16, 6);
        break;
    case 'machupicchu':
        w.fillStyle(0x3a7a3a, 1); w.fillPoints([{ x: x - 60, y }, { x: x + 10, y: y - 190 }, { x: x + 40, y: y - 196 }, { x: x + 110, y }], true);
        w.fillStyle(0x5a9a4a, 1); w.fillPoints([{ x: x - 240, y }, { x: x - 140, y: y - 90 }, { x: x - 60, y: y - 70 }, { x: x - 20, y }], true);
        w.fillStyle(0xa89a8a, 1); for (let i = 0; i < 4; i++) w.fillRect(x - 200 + i * 30, y - 20 - i * 14, 90, 8);
        for (let i = 0; i < 5; i++) { w.fillRect(x - 170 + i * 24, y - 84, 16, 12); w.fillStyle(0x7a5a3a, 1); w.fillTriangle(x - 172 + i * 24, y - 84, x - 162 + i * 24, y - 96, x - 152 + i * 24, y - 84); w.fillStyle(0xa89a8a, 1); }
        break;
    case 'opera':
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 0, 50, 0x3a9ad0);
        w.fillStyle(0xe8e4dc, 1); w.fillRect(x - 70, y - 30, 140, 14);
        for (const [dx, h, s] of [[-50, 60, 30], [-20, 80, 36], [15, 70, 32], [45, 55, 26]]) { w.fillStyle(0xffffff, 1); w.fillTriangle(x + dx - s, y - 30, x + dx + s * 0.4, y - 30 - h, x + dx + s * 0.5, y - 30); w.lineStyle(1, 0xb8b4ac, 1); w.strokeTriangle(x + dx - s, y - 30, x + dx + s * 0.4, y - 30 - h, x + dx + s * 0.5, y - 30); }
        { const a = B(0.5), b = B(5.5); w.lineStyle(6, 0x6a6a72, 1); w.beginPath(); w.arc((a.x + b.x) / 2, (a.y + b.y) / 2 + 40, 110, Math.PI * 1.12, Math.PI * 1.88); w.strokePath(); w.lineStyle(4, 0x6a6a72, 1); w.lineBetween(a.x, a.y - 40, b.x, b.y - 40); }
        break;
    case 'hills':
        mountain(3, 170, 110, 0x7a8aa8, true); mountain(12, 190, 130, 0x6a7a98, true);
        hills(0x6aaa4a);
        break;
    case 'penguins':
        w.fillStyle(0xe8f4fc, 1); for (const [t, h, wd] of [[3, 90, 50], [8, 60, 70], [13, 110, 60]]) { const b = B(t); w.fillPoints([{ x: b.x - wd, y: b.y }, { x: b.x - wd * 0.6, y: b.y - h }, { x: b.x + wd * 0.5, y: b.y - h * 0.9 }, { x: b.x + wd, y: b.y }], true); }
        break;
    case 'church':
        w.fillStyle(0xd8ccb8, 1); w.fillRect(x - 50, y - 90, 100, 90); w.fillRect(x - 14, y - 160, 28, 70);
        w.fillStyle(0x4a6a8a, 1); w.fillTriangle(x - 18, y - 160, x, y - 220, x + 18, y - 160); w.fillTriangle(x - 56, y - 90, x, y - 120, x + 56, y - 90);
        w.fillStyle(0x8a5ad8, 1); w.fillCircle(x, y - 60, 14); w.fillStyle(0x4a3a2a, 1); w.fillRect(x - 10, y - 30, 20, 30);
        break;
    case 'pagoda':
        for (let i = 0; i < 5; i++) {
            const yy = y - i * 36, hw = 50 - i * 8;
            w.fillStyle(0xc83a2a, 1); w.fillRect(x - hw + 10, yy - 30, (hw - 10) * 2, 30);
            w.fillStyle(0x3a4a5a, 1); w.fillPoints([{ x: x - hw - 12, y: yy - 26 }, { x: x - hw + 6, y: yy - 40 }, { x: x + hw - 6, y: yy - 40 }, { x: x + hw + 12, y: yy - 26 }], true);
        }
        w.lineStyle(3, 0xd8a84a, 1); w.lineBetween(x, y - 180, x, y - 210);
        break;
    case 'skyscraper':
        w.fillStyle(0x6a7a90, 1); w.fillRect(x - 24, y - 220, 48, 220); w.fillStyle(0xe8f0f8, 0.8);
        for (let yy = y - 210; yy < y - 10; yy += 12) for (let xx = x - 18; xx < x + 18; xx += 9) w.fillRect(xx, yy, 5, 7);
        break;
    case 'mountains':
        mountain(4, 120, 100, 0x5a8a5a, false); mountain(11, 150, 120, 0x4a7a4a, false);
        break;
    case 'palms':
        { const s = B(12); w.fillStyle(0xffd84a, 1); w.fillCircle(s.x, s.y - 160, 22); }
        for (const t of [3, 7, 14]) { const b = B(t); drawPalm(w, X + t, -0.5); }
        break;
    }
}

// Small props
function lampPost(g, x, y) { const p = bunnyScreen(x, y); g.lineStyle(3, 0x2e3a4a, 1); g.lineBetween(p.x, p.y, p.x, p.y - 64); g.fillStyle(0x2e3a4a, 1); g.fillRect(p.x - 6, p.y - 72, 12, 10); g.fillStyle(0xffe88a, 1); g.fillRect(p.x - 4, p.y - 70, 8, 6); }
function cafeTable(g, x, y, c) { const p = bunnyScreen(x, y); g.fillStyle(0x4a4a4a, 1); g.fillRect(p.x - 1, p.y - 20, 3, 20); g.fillStyle(0xffffff, 1); g.fillEllipse(p.x, p.y - 20, 30, 12); g.lineStyle(2, 0x6a6a6a, 1); g.lineBetween(p.x, p.y - 20, p.x, p.y - 56); g.fillStyle(c, 1); g.fillEllipse(p.x, p.y - 56, 54, 18); }
function lantern(g, x, y) { const p = bunnyScreen(x, y); g.lineStyle(3, 0x5a3a2a, 1); g.lineBetween(p.x, p.y, p.x, p.y - 60); g.lineBetween(p.x, p.y - 60, p.x + 16, p.y - 60); g.fillStyle(0xd8443a, 1); g.fillEllipse(p.x + 16, p.y - 48, 16, 20); g.fillStyle(0xf2c84a, 1); g.fillRect(p.x + 12, p.y - 60, 8, 3); }
function blossom(g, x, y) { const p = bunnyScreen(x, y); g.lineStyle(5, 0x5a3a2a, 1); g.lineBetween(p.x, p.y, p.x, p.y - 40); g.fillStyle(0xf4b8d0, 1); for (const [dx, dy, r] of [[0, -54, 20], [-16, -46, 14], [16, -46, 14], [-8, -66, 12], [10, -64, 12]]) g.fillCircle(p.x + dx, p.y + dy, r); }
function acacia(g, x, y) { const p = bunnyScreen(x, y); flatTree(g, p.x, p.y - 44, 1.1); }
function hut(g, x, y) { const p = bunnyScreen(x, y); g.fillStyle(0xb8804a, 1); g.fillRect(p.x - 22, p.y - 30, 44, 30); g.fillEllipse(p.x, p.y, 44, 12); g.fillStyle(0xd8b860, 1); g.fillTriangle(p.x - 30, p.y - 28, p.x, p.y - 62, p.x + 30, p.y - 28); g.fillStyle(0x4a2a1a, 1); g.fillRect(p.x - 6, p.y - 20, 12, 20); }
function hydrant(g, x, y) { const p = bunnyScreen(x, y); g.fillStyle(0xd8443a, 1); g.fillRect(p.x - 5, p.y - 18, 10, 18); g.fillCircle(p.x, p.y - 18, 5); g.fillRect(p.x - 9, p.y - 13, 18, 4); }
function taxi(g, x, y) { drawIsoBox(g, x, y, 0.9, 0.45, 18, { top: 0xf2c84a, left: 0xe0b83a, right: 0xd0a82a }); const p = bunnyScreen(x, y); g.fillStyle(0x2e2b27, 1); g.fillRect(p.x - 8, p.y - 36, 16, 6); g.fillStyle(0xffffff, 1); g.fillRect(p.x - 6, p.y - 35, 12, 4); }
function igloo(g, x, y) { const p = bunnyScreen(x, y); g.fillStyle(0xffffff, 1); g.slice(p.x, p.y, 34, Math.PI, 0, false); g.fillPath(); g.lineStyle(1, 0xb8d4ec, 1); for (let i = 1; i < 4; i++) g.lineBetween(p.x - 34 + i * 3, p.y - i * 9, p.x + 34 - i * 3, p.y - i * 9); g.fillStyle(0x4a6a8a, 1); g.slice(p.x + 14, p.y, 9, Math.PI, 0, false); g.fillPath(); }
function station(g, x, y) { drawIsoBox(g, x, y, 1.3, 0.9, 34, { top: 0xd8443a, left: 0xe85a4a, right: 0xc83a2a }); const p = bunnyScreen(x, y); g.fillStyle(0xbfe3f5, 1); g.fillRect(p.x - 30, p.y - 26, 12, 10); g.fillRect(p.x + 18, p.y - 26, 12, 10); }

// ---------------------------
// Stalls (ice cream at the beach, local food abroad)
// ---------------------------
function updateStalls(scene) {
    const k = keeper;
    if (!k || !(k.player > 0) || k.room !== currentRoomKey || k.state === 'walk') { if (k && k.state === 'walk') k.atStall = null; return; }
    const s = worldStalls.find(o => o.room === k.room && Math.abs(k.gx - o.x) < 0.8 && Math.abs(k.gy - o.y) < 0.8);
    if (!s) { k.atStall = null; return; }
    if (k.atStall === s) return;
    k.atStall = s;
    // Its card: the food, the price, buy it? (shopping.js)
    itemCard(scene, { emoji: s.food, name: s.room === 'beach' ? 'Ice cream' : `Local food in ${worldTrip && worldTrip.c ? worldTrip.c[2] : 'town'}`, price: s.price, about: s.room === 'beach' ? 'Two scoops in a cone.' : 'Fresh from the stall, the local speciality!' }, () => {
        keeperHold({ emoji: s.food });
        keeperSay(s.line, 160);
        if (typeof k.hunger === 'number') k.hunger = 0;
        scene.time.delayedCall(9000, () => { if (k.food && k.food.emoji === s.food) keeperHold(null); });
    }, { colour: 0xfff0d0 });
}

// ---------------------------
function createWorld(scene) {
    loadWorld();
    createBeach(scene);
}

function updateWorld(scene) {
    updateBeach(scene);
    updateStalls(scene);
    if (worldPanel && (roomTransitioning || currentRoomKey !== 'airport')) closeWorldMap();
    const T = worldTrip;
    if (!T) return;
    if (gameMinutes > T.until || minuteOfDay() > 21 * 60 + 30) { endWorldTrip(scene, false); return; }
    const viewing = currentRoomKey === 'world';
    T.people.forEach(p => { p.sprite.setVisible(viewing); if (p.extra) p.extra.setVisible(viewing); if (p.bubble) p.bubble.setVisible(viewing); if (viewing) p.update(); });
    if (!viewing) return;
    const R = ROOMS.world, X = R.x0;
    for (const a of T.animals) {
        if (a.wait > 0) a.wait--;
        else {
            if (!a.tx) { a.tx = X + 1 + Math.random() * 13; a.ty = 2.5 + Math.random() * 8.5; a.axis = Math.random() < 0.5 ? 'x' : 'y'; }
            const dx = a.tx - a.gx, dy = a.ty - a.gy, sp = 0.012;
            if (Math.abs(dx) < sp && Math.abs(dy) < sp) { a.tx = 0; a.wait = 120 + Math.floor(Math.random() * 400); }
            else {
                if (a.axis === 'x' && Math.abs(dx) < sp) a.axis = 'y'; if (a.axis === 'y' && Math.abs(dy) < sp) a.axis = 'x';
                const mx = a.axis === 'x' ? Math.sign(dx) * sp : 0, my = a.axis === 'y' ? Math.sign(dy) * sp : 0;
                a.gx += mx; a.gy += my;
                if (Math.abs(mx - my) > 0.0001) a.o.setScale(mx - my > 0 ? -1 : 1, 1);   // emoji animals face left
            }
        }
        const s = bunnyScreen(a.gx, a.gy);
        a.o.setPosition(s.x, s.y).setDepth(100 + a.gx + a.gy).setAngle(a.wait > 0 ? 0 : Math.sin(Date.now() / 120) * 5);
    }
}
