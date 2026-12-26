// ===========================
// PACKING THE SUITCASES FOR A HOLIDAY
// ===========================
// Owner asked: "when Stella goes on holiday you have to put stuff in their
// suitcases". From 17:00 the evening before a holiday (calendar.js trips:
// Snowy Mountains / Sunny Beach; owner asked for it earlier: from 3 days before) until the flight at 08:00, two open
// suitcases lie on the house floor with a "🧳 Pack the suitcases" job.
// Walk Stella to them (or click their label) → the packing panel: pick whose
// case (Stella's / Leo's), click things to put them in (click again in the
// case to take them out). A checklist shows what they mustn't forget
// (passport, toothbrush, tops + swimsuit and sun cream, or coat and gloves).
// When the holiday starts: all packed → "Everything packed! 🧳" (+5 🪙);
// otherwise they find out what they forgot ("I forgot my gloves! 🥶").
// Saved with the calendar (calendar.done['<date>:pack']).

const PACK_ITEMS = {
    any: [['👕', 'Tops'], ['👖', 'Trousers'], ['🧦', 'Socks'], ['🩲', 'Pants'], ['🪥', 'Toothbrush'], ['🛂', 'Passport'], ['🔌', 'Charger'], ['📚', 'Book'], ['🧸', 'Teddy'], ['📷', 'Camera']],
    beach: [['👙', 'Swimsuit'], ['🩳', 'Swim shorts'], ['🧴', 'Sun cream'], ['🕶️', 'Sunglasses'], ['👒', 'Sun hat'], ['🩴', 'Flip-flops'], ['🏐', 'Beach ball']],
    snow: [['🧥', 'Coat'], ['🧣', 'Scarf'], ['🧤', 'Gloves'], ['🥾', 'Boots'], ['🧶', 'Woolly hat'], ['🎿', 'Skis'], ['🛷', 'Sledge']]
};
PACK_ITEMS.honeymoon = PACK_ITEMS.beach;       // the honeymoon is a beach island
const PACK_SPOT = { x: HOME_X0 + 4.5, y: 3.6 };
let packPanel = null, packG = null, packLabel = null, packAt = false;

function packMust(kind, who) {
    const m = ['👕', '🪥', '🛂'];
    if (kind !== 'snow') m.push(who === 'k' ? '👙' : '🩳', '🧴'); else m.push('🧥', '🧤');
    return m;
}
function packName(e) { for (const l of Object.values(PACK_ITEMS)) { const f = l.find(o => o[0] === e); if (f) return f[1].toLowerCase(); } return e; }

// Which trip are we packing for (if any)?
function packTrip() {
    if (!calendar) return null;
    const t = minuteOfDay(), d = today();
    const kNow = tripOn(d);
    if (kNow && t < 8 * 60 && !calendar.done[ymd(d) + ':trip']) return { date: ymd(d), kind: kNow };
    // Owner wanted to pack well before: the suitcases come out 3 days ahead
    for (let n = 1; n <= 3; n++) {
        const d2 = addDays(d, n), k2 = tripOn(d2);
        if (k2) return { date: ymd(d2), kind: k2, days: n };
    }
    return null;
}
function packState(date) {
    const key = date + ':pack';
    if (!calendar.done[key] || typeof calendar.done[key] !== 'object') calendar.done[key] = { k: [], p: [] };
    return calendar.done[key];
}
function packWho() { return hasPartner() ? ['k', 'p'] : ['k']; }
function packDone(trip) {
    const st = packState(trip.date);
    return packWho().every(w => packMust(trip.kind, w).every(e => st[w].includes(e)));
}

function drawSuitcases(scene, trip) {
    if (!packG) packG = scene.add.graphics();
    packG.clear().setDepth(50 + PACK_SPOT.x + PACK_SPOT.y);
    if (!trip) { if (packLabel) packLabel.setVisible(false); return; }
    const st = packState(trip.date), done = packDone(trip);
    packWho().forEach((w, i) => {
        const x = PACK_SPOT.x + i * 1.0, y = PACK_SPOT.y, c = w === 'k' ? 0xe87ab8 : 0x3a7ad8;
        drawIsoBox(packG, x, y, 0.42, 0.3, 10, { top: done ? c : keeperShade(c, 0.7), left: keeperShade(c, 0.85), right: keeperShade(c, 0.7) });
        const s = bunnyScreen(x, y);
        if (!done) {
            // Open lid leaning back + a peek of what's inside
            packG.fillStyle(keeperShade(c, 0.9), 1); packG.fillPoints([{ x: s.x - 22, y: s.y - 14 }, { x: s.x + 6, y: s.y - 28 }, { x: s.x + 6, y: s.y - 46 }, { x: s.x - 22, y: s.y - 32 }], true);
            packG.fillStyle(0xf4f0e8, 1); packG.fillEllipse(s.x, s.y - 12, 26, 9);
            packG.fillStyle(0xffffff, 1); for (let j = 0; j < Math.min(6, st[w].length); j++) packG.fillRect(s.x - 10 + (j % 3) * 7, s.y - 15 + Math.floor(j / 3) * 3, 5, 3);
        } else {
            packG.fillStyle(0x2e2b27, 1); packG.fillRect(s.x - 5, s.y - 24, 10, 3);
        }
    });
    if (!packLabel) {
        packLabel = scene.add.text(0, 0, '', { fontSize: '10px', color: '#ffffff', backgroundColor: '#8a5a3acc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440).setInteractive({ useHandCursor: true });
        packLabel.on('pointerdown', (p, x, y, e) => {
            if (e) e.stopPropagation();
            const k = keeper;
            if (k && k.room === 'keeperHome' && currentRoomKey === 'keeperHome' && !k.asleep) { k.player = Math.max(k.player || 0, 600); playerWalkTo(scene, PACK_SPOT.x, PACK_SPOT.y + 0.8); }
            else openPackPanel(scene);
        });
    }
    const s = bunnyScreen(PACK_SPOT.x + 0.5, PACK_SPOT.y);
    packLabel.setPosition(s.x, s.y - 50).setVisible(true).setText(done ? '🧳 All packed!' : `🧳 Pack for the ${HOLIDAY_SPOTS[trip.kind]}!`);
}

function openPackPanel(scene) {
    const trip = packTrip();
    if (!trip || packPanel) return;
    packPanel = { objs: [], trip, who: 'k' };
    drawPackPanel(scene);
}
function closePackPanel(scene) {
    if (!packPanel) return;
    packPanel.objs.forEach(o => o.destroy());
    const trip = packPanel.trip;
    packPanel = null;
    if (packDone(trip)) {
        if (typeof tasks !== 'undefined') { const t = tasks.find(o => o.key === 'pack'); if (t) removeTask(t); }
        keeperSay(pick(['All packed! 🧳✨', 'Suitcases ready! ✈️', 'Can\'t wait for the holiday! 😍']), 140);
    }
}

function drawPackPanel(scene) {
    const P = packPanel, st = packState(P.trip.date), kind = P.trip.kind;
    P.objs.forEach(o => o.destroy()); P.objs = [];
    const add = (o, d = 1956) => { o.setScrollFactor(0).setDepth(d); P.objs.push(o); return o; };
    const btn = (x, y, label, colour, fn, size = 12, txt = '#ffffff') => {
        const b = add(scene.add.text(x, y, label, { fontSize: size + 'px', color: txt, backgroundColor: colour, padding: { x: 5, y: 3 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }), 1958);
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); fn(); });
        return b;
    };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35).setInteractive(), 1954);
    add(scene.add.rectangle(400, 300, 720, 470, 0xfffaf0).setStrokeStyle(3, 0x2e2b27), 1955);
    add(scene.add.text(400, 84, `🧳 Packing for the ${HOLIDAY_SPOTS[kind]} ${kind === 'snow' ? '🏔️' : '🏖️'}`, { fontSize: '16px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
    // Whose suitcase
    packWho().forEach((w, i) => {
        const nm = w === 'k' ? kName() : pName(), on = P.who === w;
        btn(300 + i * 200, 114, `${on ? '👉 ' : ''}${nm}'s suitcase`, on ? (w === 'k' ? '#d85a9a' : '#3a7ad8') : '#9a9a9a', () => { P.who = w; drawPackPanel(scene); });
    });
    // The open case with what's in it
    const g = add(scene.add.graphics(), 1956), c = P.who === 'k' ? 0xe87ab8 : 0x3a7ad8;
    g.fillStyle(c, 1); g.fillRoundedRect(70, 140, 300, 180, 10); g.fillStyle(0xf4f0e8, 1); g.fillRoundedRect(82, 152, 276, 156, 6);
    g.lineStyle(2, 0x2e2b27, 1); g.strokeRoundedRect(70, 140, 300, 180, 10);
    const inside = st[P.who];
    if (!inside.length) add(scene.add.text(220, 230, 'Empty! Click things on the right\nto put them in →', { fontSize: '12px', color: '#8a7a6a', align: 'center' }).setOrigin(0.5));
    inside.forEach((e, i) => {
        const b = add(scene.add.text(104 + (i % 7) * 38, 176 + Math.floor(i / 7) * 40, e, { fontSize: '24px' }).setOrigin(0.5).setInteractive({ useHandCursor: true }), 1957);
        b.on('pointerdown', (p, lx, ly, ev) => { if (ev) ev.stopPropagation(); st[P.who] = inside.filter(o => o !== e); saveCalendar(); drawPackPanel(scene); });
    });
    // Things to pack
    const items = PACK_ITEMS.any.concat(PACK_ITEMS[kind]);
    add(scene.add.text(560, 140, 'Put in the case:', { fontSize: '12px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
    items.forEach(([e, name], i) => {
        const has = inside.includes(e);
        const b = btn(452 + (i % 3) * 108, 166 + Math.floor(i / 3) * 27, `${e} ${name}`, has ? '#cfe8d0' : '#fff0d8', () => {
            if (!has) { inside.push(e); if (CatSounds.thump) CatSounds.thump(); } else st[P.who] = inside.filter(o => o !== e);
            saveCalendar(); drawPackPanel(scene);
        }, 11, '#2e2b27');
        b.setFixedSize(102, 0).setAlign('left');
    });
    // Checklist
    const must = packMust(kind, P.who);
    add(scene.add.text(220, 340, "Don't forget:", { fontSize: '12px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
    must.forEach((e, i) => {
        const ok = inside.includes(e);
        add(scene.add.text(90 + (i % 3) * 112, 364 + Math.floor(i / 3) * 22, `${ok ? '✅' : '⬜'} ${e} ${packName(e)}`, { fontSize: '11px', color: ok ? '#3a8a4a' : '#8a3a3a' }).setOrigin(0, 0.5));
    });
    btn(400, 500, packDone(P.trip) ? '✔ All packed!' : '✔ Done for now', '#3a9a6a', () => closePackPanel(scene), 14);
}

// The holiday starts (calendar.js): did they pack?
function packedForTrip(scene, kind) {
    const d = ymd(today()), st = calendar.done[d + ':pack'];
    if (packG) packG.clear(); if (packLabel) packLabel.setVisible(false);
    if (packPanel) closePackPanel(scene);
    const empty = !st || packWho().every(w => !st[w] || !st[w].length);
    scene.time.delayedCall(4500, () => {
        if (empty) { calBanner(scene, '😱 Nobody packed the suitcases! They\'ll have to buy things there…', '#d8743a'); return; }
        const missing = packWho().map(w => [w, packMust(kind, w).filter(e => !(st[w] || []).includes(e))]).filter(([, m]) => m.length);
        if (!missing.length) {
            calBanner(scene, '🧳 Everything packed! Well done ✨ +5 🪙', '#3a9a6a');
            if (keeper) addCoins(scene, 5, keeper.sprite.x, keeper.sprite.y - 80);
            return;
        }
        const [w, m] = missing[0], n = w === 'k' ? kName() : pName();
        calBanner(scene, `😱 ${n} forgot ${m.map(e => e + ' ' + packName(e)).join(', ')}!`, '#d8743a');
        if (w === 'k' && keeper) scene.time.delayedCall(2500, () => keeperSay(`Oh no, I forgot my ${packName(m[0])}! ${kind === 'snow' ? '🥶' : '☀️'}`, 180));
    });
}

function updatePacking(scene) {
    if (!calendar || !keeper) return;
    const trip = packTrip();
    if (!trip && packPanel) closePackPanel(scene);
    if (scene.game.loop.frame % 30 === 0 || packPanel) drawSuitcases(scene, trip);
    if (packLabel) packLabel.setVisible(!!trip && currentRoomKey === 'keeperHome');
    if (!trip) return;
    // The job on the to-do list
    if (typeof tasks !== 'undefined' && !packDone(trip) && !tasks.some(t => t.key === 'pack') && !keeper.asleep)
        addTask(scene, { key: 'pack', room: 'keeperHome', x: PACK_SPOT.x + 0.5, y: PACK_SPOT.y + 0.8, noJob: true, text: `🧳 Pack the suitcases (${HOLIDAY_SPOTS[trip.kind]} ${trip.days > 1 ? 'in ' + trip.days + ' days' : trip.days === 1 ? 'tomorrow' : 'this morning'}!)`, valid: () => !!packTrip() && !packDone(packTrip()) });
    // Walked up to the suitcases
    const k = keeper;
    const near = k.room === 'keeperHome' && currentRoomKey === 'keeperHome' && k.state !== 'walk' && !k.asleep && k.player > 0 &&
        Math.abs(k.gx - (PACK_SPOT.x + 0.5)) < 0.9 && Math.abs(k.gy - (PACK_SPOT.y + 0.8)) < 0.7;
    if (near && !packAt && !packPanel) openPackPanel(scene);
    packAt = near;
}
