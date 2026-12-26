// ---------------------------------------------------------------------------
// Playing together (online.js), owner asked:
//  * 🏡 Just hang out: whoever joins visits the HOST's game, whether they are
//    further on or just starting: they see the host's to-do list (and can do
//    the jobs), the host's boyfriend/girlfriend (their own is hidden while
//    visiting), the places the host has opened. The house gets guest beds
//    and guest stools at the table; Leo greets guests, makes them snacks and
//    cooks dinner for them too. Every player is on everyone's phone (real
//    texts through devserver.py, no made-up answers).
//  * Job games (lifeguard, police, fire station, hospital): no adoption
//    centre (only the job's places, plus the house for the night, can be
//    visited), no chores, and Mimi the trainer shows you what to do; after
//    MIMI_GOAL helps she lets you go solo (once per job, saved).
// ---------------------------------------------------------------------------

const GUEST_BEDS = [{ x: HOME_X0 + 1.75, y: 9.8 }, { x: HOME_X0 + 2.95, y: 9.8 }, { x: HOME_X0 + 4.15, y: 9.8 }];   // front left of the house (checked by screenshot)
const GUEST_BED_W = 0.9, GUEST_BED_L = 1.5;
const GUEST_SEATS = [[HOME_X0 + 6.55, 6.6, 14, 'guest stool'], [HOME_X0 + 7.6, 5.65, 14, 'guest stool'], [HOME_X0 + 8.6, 7.55, 14, 'guest stool']];
const LEO_SNACKS = [['☕', 'a hot chocolate'], ['🍪', 'some cookies'], ['🥪', 'a sandwich'], ['🧃', 'a juice'], ['🍰', 'a slice of cake'], ['🍎', 'an apple']];
const MIMI_GOAL = 3;
const MIMI_KEY = 'giveAHomeRehome.mimi';

let visit = { host: null, tasks: new Map(), doneIds: new Set(), leo: null, furn: null, seatsOn: false, plates: [], plateMeal: null,
    ate: null, gifts: [], giftN: 0, gotGifts: new Set(), greeted: new Set(), snackT: 2400, pSaid: '', pSaidAt: 0, mealCalled: null, welcomed: false };
let mimi = null;

function freeGame() { return !!(online && online.on && online.code && online.kind === 'free'); }
function visiting() { return freeGame() && !online.host && !!visit.host; }
function dutyGame() { return !!(online && online.on && online.code && typeof DUTY !== 'undefined' && DUTY[online.kind]); }
function hostName() {
    const h = online && online.hostId && online.others.get(online.hostId);
    return h ? h.name : 'your friend';
}
const r2 = n => Math.round(n * 100) / 100;

// ---------------------------------------------------------------------------
// The host: what friends need to see of this game
// ---------------------------------------------------------------------------
function homeWorld() {
    const list = (typeof tasks !== 'undefined' ? tasks : []).filter(t => !t.noJob && !t.remoteId && t.room && t.text).slice(0, 6)
        .map(t => ({ id: t.id, room: t.room, x: r2(t.x), y: r2(t.y), text: t.text, emoji: t.emoji || '✨', frame: t.frame || 'stand', puff: t.puff || '✨', time: t.time || 150, reward: t.reward || 3 }));
    let p = null;
    if (typeof partnerActive === 'function' && partnerActive() && partner && partner.sprite) {
        const where = partnerWhere(), s = partner.sprite;
        p = { name: partnerDesign.name, design: partnerDesign, room: where === 'home' ? 'keeperHome' : where === 'down' ? partner.room : '',
            sx: Math.round(s.x), sy: Math.round(s.y), depth: r2(s.depth), frame: Number(s.frame && s.frame.name) || 0, face: s.flipX ? -1 : 1,
            angle: Math.round(s.angle), say: visit.pSaid, sayAt: visit.pSaidAt,
            hold: partner.holdText && partner.holdText.visible ? partner.holdText.text : '' };
    }
    let locked = [];
    try { locked = Object.keys(ROOMS).filter(k => roomLocked(k)); } catch (e) { locked = []; }
    if (homeMeal && !homeMeal.vid) homeMeal.vid = Date.now();
    const meal = homeMeal && ['ready', 'eating'].includes(homeMeal.phase) ? { emoji: homeMeal.dish.emoji, id: homeMeal.vid, name: homeMeal.dish.name } : null;
    return { home: { tasks: list, partner: p, locked, meal, gifts: visit.gifts.slice(-6) } };
}

// A friend did one of my to-dos, ate dinner…
function visitAction(scene, from, a) {
    if (a.t === 'task') {
        const t = tasks.find(o => o.id === a.id);
        if (!t) return;
        removeTask(t);
        try { if (t.done) t.done(); } catch (e) { /* the mess may be gone already */ }
        calBanner(scene, `🌐 ${from} helped: ${t.text}`, '#3a7ad8');
    } else if (a.t === 'ate' && partnerActive()) {
        partnerSay(`Glad you like it, ${from}! 😊`, 130);
    }
}

// ---------------------------------------------------------------------------
// A friend: copy the host's house
// ---------------------------------------------------------------------------
function applyHomeWorld(scene, h) {
    if (!h) return;
    const first = !visit.host;
    visit.host = h;
    if (first) {
        for (const t of tasks.slice()) if (!t.remoteId) removeTask(t);      // the host's to-dos instead of mine
        if (typeof hidePartner === 'function' && partner) hidePartner();
    }
    if (!visit.welcomed && online.hostId && online.others.get(online.hostId)) {
        visit.welcomed = true;
        calBanner(scene, `🏡 You're visiting ${hostName()}'s game! Help with the to-do list 📋`, '#3a7ad8');
    }
    // The to-do list
    const ids = new Set(h.tasks.map(t => t.id));
    for (const t of h.tasks) {
        if (visit.tasks.has(t.id) || visit.doneIds.has(t.id)) continue;
        const id = t.id;
        const o = Object.assign({}, t, { remoteId: id, key: 'r' + id, done: () => { visit.doneIds.add(id); onlineAction({ t: 'task', id }); } });
        addTask(scene, o);
        if (o.marker) visit.tasks.set(id, o);
    }
    for (const [id, o] of visit.tasks) if (!ids.has(id)) { removeTask(o); visit.tasks.delete(id); }
    // Leo's snacks for me
    for (const g of h.gifts || []) {
        if (g.to !== online.id || visit.gotGifts.has(g.n)) continue;
        visit.gotGifts.add(g.n);
        const leo = h.partner ? h.partner.name : 'them';
        scene.time.delayedCall(1500, () => {
            if (!keeper || keeper.asleep) return;
            keeperHold({ emoji: g.emoji });
            keeperSay(`Thank you, ${leo}! ${g.emoji} Yum!`, 130);
            scene.time.delayedCall(6000, () => { if (keeper && keeper.food && keeper.food.emoji === g.emoji) keeperHold(null); });
        });
    }
}

// The host's boyfriend/girlfriend, drawn in my game
function drawVisitLeo(scene) {
    const h = visit.host, P = h && h.partner, V = visit.leo;
    if (!visiting() || !P) { if (V) { V.sprite.setVisible(false); V.tag.setVisible(false); if (V.bubble) V.bubble.setVisible(false); V.hold.setVisible(false); } return; }
    if (!V) {
        visit.leo = { sprite: scene.add.sprite(0, 0, 'keeperTex', 0).setOrigin(0.5, 1), json: null, sayAt: 0, bubble: null, bubbleT: 0, x: P.sx, y: P.sy,
            tag: scene.add.text(0, 0, '', { fontSize: '10px', color: '#ffffff', backgroundColor: '#c0507acc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440),
            hold: scene.add.text(0, 0, '', { fontSize: '13px' }).setOrigin(0.5) };
        return;
    }
    const json = JSON.stringify(P.design);
    if (json !== V.json) {
        V.json = json;
        try { V.sprite.setTexture('keeperTex', 0); makeKeeperTexture(scene, Object.assign(randomKeeperDesign(), P.design), 'visitLeoTex'); V.sprite.setTexture('visitLeoTex', 0).setScale(keeperScale(P.design)); } catch (e) { /* keep the default look */ }
    }
    const here = P.room === currentRoomKey && !roomTransitioning;
    V.sprite.setVisible(here); V.tag.setVisible(here && !P.angle); V.hold.setVisible(here && !!P.hold);
    if (V.bubble) V.bubble.setVisible(here);
    if (!here) return;
    V.x += (P.sx - V.x) * 0.25; V.y += (P.sy - V.y) * 0.25;
    if (Math.abs(P.sx - V.x) > 200 || Math.abs(P.sy - V.y) > 200) { V.x = P.sx; V.y = P.sy; }
    V.sprite.setPosition(V.x, V.y).setDepth(P.depth).setFlipX(P.face < 0).setAngle(P.angle || 0);
    if (V.sprite.texture.key === 'visitLeoTex' && V.sprite.texture.has(P.frame)) V.sprite.setFrame(P.frame);
    const top = V.y - KEEPER_H * V.sprite.scaleY;
    V.tag.setText(`💕 ${P.name}`).setPosition(V.x, top - 2);
    V.hold.setText(P.hold || '').setPosition(V.x + 12 * (P.face || 1), V.y - 34).setDepth(P.depth + 0.1);
    if (P.say && P.sayAt && P.sayAt !== V.sayAt) {
        V.sayAt = P.sayAt;
        if (V.bubble) V.bubble.destroy();
        V.bubble = scene.add.text(0, 0, P.say, { fontSize: '11px', color: '#2e2b27', backgroundColor: '#ffe8f0', padding: { x: 4, y: 2 }, wordWrap: { width: 170 } }).setOrigin(0.5, 1).setDepth(1450);
        V.bubbleT = Date.now();
        if (typeof speakAs === 'function') speakAs('p', P.say, true);
    }
    if (V.bubble) {
        V.bubble.setPosition(V.x, top - 14);
        if (Date.now() - V.bubbleT > 3500) { V.bubble.destroy(); V.bubble = null; }
    }
}

// ---------------------------------------------------------------------------
// Guest beds and guest stools in the house (while a hang-out game is on)
// ---------------------------------------------------------------------------
function isoQuad(g, x0, y0, x1, y1, lift, colour, alpha = 1) {
    const a = bunnyScreen(x0, y0), b = bunnyScreen(x1, y0), c = bunnyScreen(x1, y1), d = bunnyScreen(x0, y1);
    g.fillStyle(colour, alpha);
    g.fillPoints([{ x: a.x, y: a.y - lift }, { x: b.x, y: b.y - lift }, { x: c.x, y: c.y - lift }, { x: d.x, y: d.y - lift }], true);
}
function drawGuestFurniture(scene) {
    const F = { objs: [] };
    const colours = [0x5aa0e8, 0x8ad86a, 0xf2a83a];
    GUEST_BEDS.forEach((B, i) => {
        const g = scene.add.graphics().setDepth(50 + B.x + B.y + GUEST_BED_L / 2);
        const x0 = B.x - GUEST_BED_W / 2, x1 = B.x + GUEST_BED_W / 2, y0 = B.y - GUEST_BED_L / 2, y1 = B.y + GUEST_BED_L / 2;
        // wooden frame: front + side, then the top
        const p = (x, y, z) => { const s = bunnyScreen(x, y); return { x: s.x, y: s.y - z }; };
        g.fillStyle(0x6a4e34, 1); g.fillPoints([p(x0, y1, 0), p(x1, y1, 0), p(x1, y1, 7), p(x0, y1, 7)], true);
        g.fillStyle(0x8a6a4a, 1); g.fillPoints([p(x1, y0, 0), p(x1, y1, 0), p(x1, y1, 7), p(x1, y0, 7)], true);
        isoQuad(g, x0, y0, x1, y1, 7, 0xf4f1ea);                                 // mattress
        isoQuad(g, x0 + 0.04, y0 + 0.45, x1 - 0.04, y1 - 0.04, 9, colours[i]);   // duvet
        isoQuad(g, x0 + 0.12, y0 + 0.08, x1 - 0.12, y0 + 0.38, 10, 0xffffff);    // pillow
        g.lineStyle(1, 0x2e2b27, 0.6); g.strokePoints([p(x0, y0, 7), p(x1, y0, 7), p(x1, y1, 7), p(x0, y1, 7)], true);
        F.objs.push(g);
    });
    const s = bunnyScreen(GUEST_BEDS[1].x, GUEST_BEDS[1].y + 1.1);
    F.objs.push(scene.add.text(s.x, s.y, '🛏️ Guest beds', { fontSize: '10px', color: '#ffffff', backgroundColor: '#3a7ad8cc', padding: { x: 3, y: 1 } }).setOrigin(0.5).setDepth(1400));
    for (const [x, y] of GUEST_SEATS) {
        const g = scene.add.graphics().setDepth(50 + x + y), c = bunnyScreen(x, y);
        g.fillStyle(0x3a7ad8, 1); g.fillRect(c.x - 2, c.y - 12, 4, 12);         // leg
        g.fillStyle(0x5aa0e8, 1); g.fillEllipse(c.x, c.y - 13, 18, 9);          // blue seat (the family's are red)
        g.lineStyle(1, 0x2e2b27, 0.7); g.strokeEllipse(c.x, c.y - 13, 18, 9);
        F.objs.push(g);
    }
    return F;
}
function updateGuestFurniture(scene) {
    const on = freeGame() && (online.host ? online.count > 0 : true);
    if (on && !visit.furn) visit.furn = drawGuestFurniture(scene);
    if (visit.furn) visit.furn.objs.forEach(o => o.setVisible(on && currentRoomKey === 'keeperHome' && !roomTransitioning));
    // the stools are seats (sit.js) only while they're there
    if (typeof SEATS !== 'undefined' && on !== visit.seatsOn) {
        visit.seatsOn = on;
        SEATS.keeperHome = SEATS.keeperHome.filter(s => s[3] !== 'guest stool');
        if (on) SEATS.keeperHome.push(...GUEST_SEATS);
    }
}

// Which guest bed is mine (guests in id order, the host sleeps in their own bed)
function guestIndex() {
    if (!online) return -1;
    const ids = [online.id, ...online.others.keys()].filter(id => id !== online.hostId).sort();
    return ids.indexOf(online.id);
}
function guestBedOf() {
    if (!visiting() || !keeper || !keeper.asleep || keeper.room !== 'keeperHome') return -1;
    const i = guestIndex();
    return i >= 0 && i < GUEST_BEDS.length ? i : -1;
}
function guestPillow(i) {
    const B = GUEST_BEDS[i], s = bunnyScreen(B.x, B.y - GUEST_BED_L / 2 + 0.55);
    return { x: s.x, y: s.y - 12, depth: 50 + B.x + B.y + GUEST_BED_L / 2 + 1 };
}
// Another player asleep in a guest bed
function placeGuestSleeper(o) {
    const i = o.lie - 1;
    if (!GUEST_BEDS[i]) return;
    const P = guestPillow(i);
    o.sprite.setPosition(P.x, P.y).setAngle(63.4).setFlipX(false).setDepth(P.depth);
    if (o.sprite.texture.has(KEEPER_FRAMES.sleep)) o.sprite.setFrame(KEEPER_FRAMES.sleep);
    o.tag.setVisible(false);
}

// ---------------------------------------------------------------------------
// Dinner for the guests too
// ---------------------------------------------------------------------------
function updateGuestPlates(scene) {
    const meal = online && online.host ? (homeMeal && ['ready', 'eating'].includes(homeMeal.phase) ? { emoji: homeMeal.dish.emoji, id: homeMeal.vid } : null)
        : visiting() ? visit.host.meal : null;
    const id = meal && freeGame() ? meal.id : null;
    if (id !== visit.plateMeal) {
        visit.plates.forEach(o => o.destroy()); visit.plates = [];
        visit.plateMeal = id;
        if (id) for (const [x, y] of GUEST_SEATS) {
            // on the table edge in front of each guest stool
            const tx = x + (HOME_X0 + 7.55 - x) * 0.45, ty = y + (6.6 - y) * 0.45, s = bunnyScreen(tx, ty);
            const plate = scene.add.ellipse(s.x, s.y - 22, 16, 7, 0xf4f1ea).setStrokeStyle(1, 0x2e2b27).setDepth(50 + HOME_X0 + 7.5 + 6.5 + 0.1);
            const food = scene.add.text(s.x, s.y - 22, meal.emoji, { fontSize: '11px' }).setOrigin(0.5, 0.8).setDepth(50 + HOME_X0 + 7.5 + 6.5 + 0.2);
            visit.plates.push(plate, food);
        }
    }
    visit.plates.forEach(o => o.setVisible(currentRoomKey === 'keeperHome' && !roomTransitioning && o.alpha > 0));
    // A guest sitting on a guest stool eats
    if (visiting() && id && visit.ate !== id && typeof sitting !== 'undefined' && sitting && sitting.room === 'keeperHome' && sitting.seat[3] === 'guest stool') {
        visit.ate = id;
        const i = GUEST_SEATS.findIndex(s => s[0] === sitting.seat[0] && s[1] === sitting.seat[1]);
        if (i >= 0 && visit.plates[i * 2 + 1]) visit.plates[i * 2 + 1].setAlpha(0);
        if (sitting.cup) sitting.cup.setText(meal.emoji);
        keeperSay(`Mmm, ${meal.name || 'dinner'}! Thank you, ${visit.host.partner ? visit.host.partner.name : 'chef'}! 😋`, 150);
        keeper.hunger = 0;
        addCoins(scene, 2, keeper.sprite.x, keeper.sprite.y - 80);
        onlineAction({ t: 'ate' });
    }
}

// The host's Leo looks after the guests
function updateHostLeo(scene) {
    if (!freeGame() || !online.host || !online.count || !partnerActive() || !partner || partnerWhere() !== 'home' || keeperNight()) return;
    const guests = [...online.others.values()].filter(o => o.room === 'keeperHome' && o.name !== 'A friend');
    for (const o of guests) if (!visit.greeted.has(o.id)) {
        visit.greeted.add(o.id);
        partnerSay(`Hi ${o.name}! Welcome to our house! 😊🏡`, 150);
        return;
    }
    // Dinner's ready: there's some for the guests too
    if (homeMeal && homeMeal.phase === 'ready' && visit.mealCalled !== homeMeal.vid && homeMeal.vid) {
        visit.mealCalled = homeMeal.vid;
        const names = [...online.others.values()].map(o => o.name).join(' and ');
        scene.time.delayedCall(2500, () => partnerSay(`There's some for ${names} too! Sit on a blue stool 🍽️`, 170));
        return;
    }
    if (--visit.snackT > 0 || !guests.length || homeMeal || partner.state !== 'idle') return;
    visit.snackT = 3600 + Math.floor(Math.random() * 2400);          // every 1-1.6 minutes
    const o = guests[Math.floor(Math.random() * guests.length)], [emoji, what] = LEO_SNACKS[Math.floor(Math.random() * LEO_SNACKS.length)];
    partnerSay(`${o.name}, I made you ${what}! ${emoji}`, 160);
    partnerHold(emoji);
    scene.time.delayedCall(2500, () => { if (partner && !homeMeal) partnerHold(null); });
    visit.gifts.push({ to: o.id, emoji, n: ++visit.giftN });
}

// ---------------------------------------------------------------------------
// Everyone in the game is on your phone (real texts, no made-up answers)
// ---------------------------------------------------------------------------
(function wrapPhone() {
    const pc = phoneContacts;
    phoneContacts = function () {
        const list = pc.apply(this, arguments);
        if (online && online.on && online.code) for (const o of online.others.values()) {
            if (o.name === 'A friend') continue;
            list.push({ id: 'mp_' + o.id, mp: o.id, name: `🌐 ${o.name}`, face: '🌐', colour: 0x3a7ad8, incoming: [],
                options: [['Hi! 👋', null], ['Come to the house! 🏡', null], ['Let\'s go to the park! 🌳', null], ['Help me with a job? 🙋', null], ['You\'re the best! ⭐', null], ['Good night! 🌙', null]] });
        }
        return list;
    };
    const ps = phoneSend;
    phoneSend = function (scene, c, option) {
        if (!c || !c.mp) return ps.apply(this, arguments);
        if (phoneBattery <= 0 || phoneCharging) return;
        const text = option[0];
        (phoneChats[c.id] = phoneChats[c.id] || []).push({ me: true, text });
        phoneBattery = Math.max(0, phoneBattery - 1);
        savePhone(); drawPhone(scene);
        if (keeper && keeper.sprite.visible && !keeper.food) keeperSay('*typing* 📱', 60);
        if (online.on && online.code) postJSON('/mp/action', { id: online.id, code: online.code, action: { t: 'text', to: c.mp, text } }).catch(() => {});
    };
})();
function visitInbox(scene, list) {
    for (const m of list) {
        const c = phoneContacts().find(o => o.id === 'mp_' + m.from) || { id: 'mp_' + m.from, mp: m.from, name: `🌐 ${m.name}`, face: '🌐', colour: 0x3a7ad8, options: [], incoming: [] };
        phoneReceive(scene, c, m.text);
    }
}

// ---------------------------------------------------------------------------
// While visiting / on a job game: what's open, what's on the to-do list
// ---------------------------------------------------------------------------
function dutyRooms(kind) { return new Set([...DUTY[kind].rooms, DUTY_HOME[kind][0], 'keeperHome', 'bathroom']); }
(function wrapRules() {
    const rl = roomLocked;
    roomLocked = function (key) {
        if (dutyGame() && ROOMS[key] && !dutyRooms(online.kind).has(key))
            return `🌐 You're on a ${DUTY[online.kind].name.toLowerCase()} game with friends: no adoption centre today! ${DUTY[online.kind].emoji}`;
        if (visiting() && visit.host.locked && ROOMS[key]) return visit.host.locked.includes(key) ? `🔒 ${hostName()} hasn't opened that yet!` : null;
        return rl.apply(this, arguments);
    };
    const rt = refreshTasks;
    refreshTasks = function (scene) {
        if (dutyGame() || visiting()) {                   // no chores of my own: the job, or the host's list
            for (const t of tasks.slice()) if (!t.remoteId) removeTask(t);
            return;
        }
        return rt.apply(this, arguments);
    };
    const pa = partnerActive;
    partnerActive = function () { return visiting() ? false : pa.apply(this, arguments); };   // mine stays home: you see the host's
    const da = dutyAction;
    dutyAction = function (scene, from, a) { if (a && (a.t === 'task' || a.t === 'ate')) return visitAction(scene, from, a); return da.apply(this, arguments); };
    const ps = partnerSay;
    partnerSay = function (text) { visit.pSaid = String(text || ''); visit.pSaidAt = Date.now(); return ps.apply(this, arguments); };
    // No adoption centre on a job game: no adopters, pets brought in, Elly visits or gifts
    for (const name of ['spawnAdopter', 'updateBoss', 'updatePhoneGift']) {
        const f = window[name] || (typeof globalThis[name] === 'function' ? globalThis[name] : null);
        if (typeof f !== 'function') continue;
        const wrapped = function () { if (dutyGame()) return; return f.apply(this, arguments); };
        if (name === 'spawnAdopter') spawnAdopter = wrapped;
        else if (name === 'updateBoss') updateBoss = wrapped;
        else updatePhoneGift = wrapped;
    }
    const sk = placeSleepingKeeper;
    placeSleepingKeeper = function (k) {
        const i = guestBedOf();
        if (i < 0) return sk.apply(this, arguments);
        const P = guestPillow(i);
        k.sprite.setVisible(true).setFrame(KEEPER_FRAMES.sleep).setFlipX(false).setAngle(63.4).setPosition(P.x, P.y).setDepth(P.depth);
        k.tag.setVisible(false);
        if (k.bubble) k.bubble.setPosition(P.x + 34, P.y - 50);
    };
})();

// ---------------------------------------------------------------------------
// Mimi the trainer (job games)
// ---------------------------------------------------------------------------
const MIMI_TIPS = {
    lifeguard: ['Watch the sea! Swimmers who shout 🆘 need you fast!', 'People on the sand need help too: stings, sunburn, lost children.'],
    police: ['Robbers 🦹 run away, so be quick and chase them!', 'Help lost dogs, cats in trees and lost tourists too.'],
    firefighter: ['Walk up to a fire 🔥 and your hose puts it out! 💦', 'Kittens up trees and ducklings in drains need you too!'],
    doctor: ['Patients wait on the chairs and the beds 🛏️', 'Walk up to someone poorly and you\'ll make them better! 🩺']
};
function mimiSaved() { try { return JSON.parse(localStorage.getItem(MIMI_KEY) || '{}') || {}; } catch (e) { return {}; } }
function mimiSave(m) { try { localStorage.setItem(MIMI_KEY, JSON.stringify(m)); } catch (e) { /* ignore */ } }

function startMimi(scene) {
    const kind = duty.kind, D = DUTY[kind], k = keeper, saved = mimiSaved();
    if (!saved.design) { saved.design = Object.assign(randomKeeperDesign(), { name: 'Mimi', sex: 'Female', age: 23, beard: 0, glasses: 0 }); mimiSave(saved); }
    const key = 'mimiTex_' + kind;
    if (!scene.textures.exists(key)) makeOutfitTexture(scene, saved.design, key, D.uniform);
    const x = k.gx + 1, y = k.gy + 0.6;
    const p = new TownPerson(scene, k.room, [{ x, y, wait: 99999 }, { x, y: y + 0.01 }], { texture: key, speed: 0.03 });
    p.sprite.setScale(keeperScale(saved.design));
    p.name = 'Mimi';
    p.tag = scene.add.text(0, 0, '⭐ Mimi (trainer)', { fontSize: '10px', color: '#ffffff', backgroundColor: D.hud + 'cc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    p.arrow = scene.add.text(0, 0, '👇', { fontSize: '20px' }).setOrigin(0.5, 1).setDepth(1448).setVisible(false);
    mimi = { p, kind, step: 0, t: 120, helped: duty.helped, room: k.room, walkT: 0 };
    const name = keeperDesign ? keeperDesign.name : 'there';
    mimi.lines = [`Hi ${name}! I'm Mimi 👋 I'll show you how to be a ${D.name.toLowerCase()}!`, ...MIMI_TIPS[kind], `Help ${MIMI_GOAL} people and you can work on your own! 💪`];
}
function endMimi() {
    if (!mimi) return;
    const p = mimi.p;
    if (p.bubble) p.bubble.destroy();
    p.sprite.destroy(); p.tag.destroy(); p.arrow.destroy();
    mimi = null;
}
function mimiSay(text) { townSay(mimi.p, text); mimi.p.wait = 0; }

function updateMimi(scene) {
    const k = keeper;
    if (mimi && (!dutyGame() || !duty || duty.kind !== mimi.kind)) endMimi();
    if (!dutyGame() || !duty || !k || !keeperDesign || keeperEditor) return;
    if (!mimi) { if (!mimiSaved()[duty.kind] && !k.asleep && k.room === currentRoomKey) startMimi(scene); return; }
    const M = mimi, p = M.p;
    // She stays with you, through every door
    if (p.room !== k.room) { p.room = k.room; p.gx = k.gx + 1; p.gy = k.gy + 0.6; }
    const R = ROOMS[p.room], here = p.room === currentRoomKey && !roomTransitioning && !k.asleep;
    const tx = Phaser.Math.Clamp(k.gx + 1, R.x0 + 0.5, R.x0 + R.w - 0.6), ty = Phaser.Math.Clamp(k.gy + 0.6, R.y0 + 0.6, R.y0 + R.h - 0.6);
    let frame = KEEPER_FRAMES.stand;
    const dx = tx - p.gx, dy = ty - p.gy;
    if (Math.abs(dx) + Math.abs(dy) > 1.2 || (M.walking && Math.abs(dx) + Math.abs(dy) > 0.1)) {
        M.walking = true;
        const sp = 0.04, mx = Math.abs(dx) > sp ? Math.sign(dx) * sp : 0, my = mx ? 0 : Math.abs(dy) > sp ? Math.sign(dy) * sp : 0;
        p.gx += mx; p.gy += my;
        if (!mx && !my) M.walking = false;
        if (Math.abs(mx - my) > 0.0001) p.face = mx - my > 0 ? 1 : -1;
        M.walkT += 0.35; frame = Math.floor(M.walkT) % 2 ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.walkB;
    } else {
        M.walking = false;
        const sdx = (k.gx - p.gx) - (k.gy - p.gy);
        if (Math.abs(sdx) > 0.05) p.face = sdx > 0 ? 1 : -1;
    }
    p.place(M.finale ? KEEPER_FRAMES.wave : frame);
    p.sprite.setVisible(here); p.tag.setVisible(here); if (p.bubble) p.bubble.setVisible(here);
    const s = bunnyScreen(p.gx, p.gy);
    p.tag.setPosition(s.x, s.y - KEEPER_H * p.sprite.scaleY - 2);
    if (p.bubble) p.bubble.setPosition(s.x, s.y - KEEPER_H * p.sprite.scaleY - 16);
    // An arrow over the person who needs you
    const near = incidents.filter(i => i.room === k.room).sort((a, b) => Math.hypot(a.x - k.gx, a.y - k.gy) - Math.hypot(b.x - k.gx, b.y - k.gy))[0];
    if (near && here && !M.finale) {
        const ns = bunnyScreen(near.x, near.y);
        p.arrow.setVisible(true).setPosition(ns.x, ns.y - (INCIDENTS[near.kind].high ? 100 : 54) + Math.sin(Date.now() / 150) * 4);
    } else p.arrow.setVisible(false);
    if (M.finale) return;
    // Well done!
    if (duty.helped > M.helped) {
        M.helped = duty.helped;
        const n = Math.min(M.helped, MIMI_GOAL);
        if (n >= MIMI_GOAL) {
            M.finale = true;
            const D = DUTY[M.kind];
            mimiSay(`You did it! You're a real ${D.name.toLowerCase()}! Now you can go solo! 🎉 Bye bye! 👋`);
            calBanner(scene, `⭐ ${keeperDesign.name} finished training! A real ${D.name.toLowerCase()} now! ${D.emoji}`, D.hud);
            addCoins(scene, 10, p.sprite.x, p.sprite.y - 80);
            const saved = mimiSaved(); saved[M.kind] = true; mimiSave(saved);
            scene.tweens.add({ targets: [p.sprite, p.tag], alpha: 0, delay: 4000, duration: 900, onComplete: () => endMimi() });
            return;
        }
        mimiSay(`${['Well done! 🌟', 'Brilliant! You\'re a natural! ⭐', 'Super job! 🎉'][n % 3]} That's ${n} of ${MIMI_GOAL}!`);
        M.t = 300;
        return;
    }
    if (--M.t > 0 || !here) return;
    if (M.step < M.lines.length) { mimiSay(M.lines[M.step++]); M.t = 240; return; }
    M.t = 520;
    const where = r => ({ beach: 'the beach', street: 'the High Street', park: 'the park', police: 'the police station', fireStation: 'the fire station', hospital: 'the hospital' }[r] || r);
    if (near) mimiSay(`Look! ${INCIDENTS[near.kind].emoji} needs help! Walk over to them 👇`);
    else if (incidents.length) mimiSay(`Someone needs help at ${where(incidents[0].room)}! Use the door 🚪`);
    else mimiSay(['All quiet… keep watching! 👀', 'Someone will need us soon! 👀'][Math.floor(Math.random() * 2)]);
}

// ---------------------------------------------------------------------------
function updateVisit(scene) {
    if (!online) return;
    try {
        updateGuestFurniture(scene);
        updateGuestPlates(scene);
        drawVisitLeo(scene);
        updateHostLeo(scene);
        updateMimi(scene);
        if ((dutyGame() || visiting()) && tasks.some(t => !t.remoteId)) for (const t of tasks.slice()) if (!t.remoteId) removeTask(t);   // no chores of my own
        if (!visiting() && visit.host) {           // left the game: back to my own house
            visit.host = null; visit.welcomed = false;
            for (const o of visit.tasks.values()) removeTask(o);
            visit.tasks.clear(); visit.doneIds.clear();
        }
    } catch (e) { console.warn('visit', e); }
}
