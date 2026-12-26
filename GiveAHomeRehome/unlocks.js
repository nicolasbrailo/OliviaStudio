// ===========================
// START SMALL: BUY EVERYTHING ON THE PHONE
// ===========================
// Owner asked: "you have no café or people to help you and you only have
// cats until you can buy all of the stuff on your phone, and you have to
// expand your flat". A new game starts with the cats, the reception, the
// house and the town only. The phone's 🏗️ Upgrades app sells the rest:
// each animal area, the café, the staff (Rosa, Sam + Nadia, Dot, Priya) and
// the flat's new lounge (expand.js draws it). Locked rooms can't be entered
// (`goToRoom` asks `roomLocked`), their chores never reach the to-do list
// (`addTask`), adopters only want animals you have, locked staff stay home.
// Games from before this (a keeper already saved) get everything unlocked.
// Saved in giveAHomeRehome.unlocks.

const UNLOCKS_KEY = 'giveAHomeRehome.unlocks';
const UNLOCK_ITEMS = [
    { key: 'bunnies', emoji: '🐰', name: 'Bunny rooms + 3 bunnies', price: 40, area: 'bunnies', about: 'A playroom, dining room and garden for three bunnies 🥕' },
    { key: 'small', emoji: '🐹', name: 'Small pets + hamster, gerbils, mice', price: 30, area: 'small', about: 'Wheels, tubes and a sand bath for five little furballs 🐭' },
    { key: 'dogs', emoji: '🐶', name: 'Dog kennels + 5 dogs', price: 60, area: 'dogs', about: 'Three rooms, a garden to play fetch and five happy dogs 🎾' },
    { key: 'cafe', emoji: '☕', name: 'Paws Café (next to the reception)', price: 50, room: 'cafe', about: 'Coffee, cakes, Kim the barista and Ben the waiter ☕🧁' },
    { key: 'rosa', emoji: '🛎️', name: 'Hire Rosa (receptionist)', price: 30, staff: true, about: 'Rosa helps adopters at the desk when you are busy 📋' },
    { key: 'helpers', emoji: '👷', name: 'Hire Sam and Nadia (care workers)', price: 40, staff: true, about: 'They take chores off your to-do list 🧹' },
    { key: 'cleaner', emoji: '🧽', name: 'Hire Dot the cleaner (house)', price: 25, staff: true, about: 'Dot cleans the house Monday to Saturday 10:00-14:00 ✨' },
    { key: 'carer', emoji: '🩺', name: 'Hire Priya (animal carer)', price: 35, staff: true, about: 'Priya feeds the animals at meal times and gives baths 🛁' },
    { key: 'aquarium', emoji: '🐠', name: 'Aquarium + sea monkeys', price: 50, area: 'aquarium', about: 'A big fish tank and a tank of sea monkeys (door code 8425) 🐟' },
    { key: 'farm', emoji: '🐴', name: 'Barn + paddock farm animals', price: 80, area: 'farm', about: 'A horse, cow, pig, sheep, goat and chickens 🐄🐖🐑' },
    { key: 'reptiles', emoji: '🐍', name: 'Reptile House', price: 70, area: 'reptiles', needs: 'small', about: 'Snakes, frogs, a turtle and a tarantula 🐸🐢' },
    { key: 'flat', emoji: '🏠', name: 'Expand the flat (a new lounge)', price: 100, room: 'lounge', about: 'Knock through the wall: a big lounge with a TV, games, a fireplace and a balcony 🛋️📺' }
];
let unlocks = null, unlockMsgAt = 0;

(function loadUnlocks() {
    try { unlocks = JSON.parse(localStorage.getItem(UNLOCKS_KEY) || 'null'); } catch (e) { unlocks = null; }
    if (!unlocks || typeof unlocks !== 'object') {
        let old = false;
        try { old = !!localStorage.getItem('giveAHomeRehome.keeper'); } catch (e) { /* ignore */ }
        unlocks = {};
        // An older game: keep everything they already had
        if (old) { UNLOCK_ITEMS.forEach(it => { if (it.key !== 'flat') unlocks[it.key] = true; }); unlocks.phone = true; unlocks.kittens = true; unlocks.car = true; }
        // A brand-new game starts with no coins (Elly gives the phone after 10)
        else { try { localStorage.setItem('giveAHomeRehome.coins', '0'); } catch (e) { /* ignore */ } }
        saveUnlocks();
    }
})();
function saveUnlocks() { try { localStorage.setItem(UNLOCKS_KEY, JSON.stringify(unlocks)); } catch (e) { /* ignore */ } }
function hasUnlock(key) { return !!(unlocks && unlocks[key]); }

// Owner asked: "the airport and other places are closed until you meet Leo,
// but the park is always open"
const CLOSED_TILL_LEO = { airport: '✈️ The airport', world: '✈️ The airport', beach: '🏖️ The beach', clothesShop: '👗 The clothes shop', postOffice: '📮 The post office' };
function metLeo() { return !!(typeof partnerDesign !== 'undefined' && partnerDesign) || !!(typeof story !== 'undefined' && story && story.met); }

// Why a room can't be entered (null = it can)
function roomLocked(roomKey) {
    const R = ROOMS[roomKey];
    if (!R) return null;
    const trip = typeof worldTrip !== 'undefined' && worldTrip, cur = typeof currentRoomKey !== 'undefined' ? currentRoomKey : null;
    if (roomKey === 'abroadHospital' && !trip) return '✈️ Fly somewhere first! (Airport → 🌍 World flights)';
    // School, water park and hotel are in your own town too (abroad.js): each door only leads where you are
    if (['abroadSchool', 'waterPark', 'hotel'].includes(cur)) {
        if (roomKey === 'world' && !trip) return '🚪 That door is for when you fly abroad! ✈️';
        if (['park', 'beach', 'airport'].includes(roomKey) && trip) return '🚪 You\'re abroad! Use the city door 🏙️';
    }
    if (['abroadSchool', 'waterPark', 'hotel'].includes(roomKey) && trip && areaOf(cur || 'world') !== 'world') return '✈️ You\'re on a trip abroad!';
    if (roomKey === 'wedding' && !(typeof story !== 'undefined' && story && story.engaged)) return '💒 The Wedding Garden is for weddings! 💍 It opens when you get engaged.';
    if (roomKey === 'beach' && typeof duty !== 'undefined' && duty && duty.kind === 'lifeguard') return null;   // lifeguards can always go (jobs.js)
    if (CLOSED_TILL_LEO[roomKey] && !metLeo()) return `🔒 ${CLOSED_TILL_LEO[roomKey]} is closed for now… it opens later on! ✨ (The park is always open 🌳)`;
    for (const it of UNLOCK_ITEMS) {
        if (hasUnlock(it.key)) continue;
        if ((it.area && R.area === it.area) || (it.room && it.room === roomKey))
            return `🔒 ${it.name.replace(/ \(.*\)$/, '')} isn't yours yet! Buy it in 🏗️ Upgrades on your 📱 phone (🪙${it.price})`;
    }
    return null;
}
function lockedMessage(scene, why) {
    if (Date.now() - unlockMsgAt < 2500) return;
    unlockMsgAt = Date.now();
    const t = scene.add.text(400, 300, why, { fontSize: '14px', color: '#ffffff', backgroundColor: '#5a3a8aee', padding: { x: 10, y: 7 }, align: 'center', wordWrap: { width: 420 } })
        .setOrigin(0.5).setScrollFactor(0).setDepth(2700);
    scene.tweens.add({ targets: t, alpha: 0, delay: 2600, duration: 500, onComplete: () => t.destroy() });
    if (keeper && keeper.room === currentRoomKey && !keeper.asleep) keeperSay('I need to buy that first! 📱', 100);
}

// Which adopter kinds can come in
function adoptKindUnlocked(kind) {
    return kind === 'cat' || (kind === 'dog' && hasUnlock('dogs')) || (kind === 'bunny' && hasUnlock('bunnies')) || (kind === 'small' && hasUnlock('small'));
}

function buyUnlock(scene, it) {
    unlocks[it.key] = true; saveUnlocks();
    if (typeof calBanner === 'function') calBanner(scene, `🎉 ${it.emoji} ${it.name.replace(/ \(.*\)$/, '')} is yours now!`, '#5a3a8a');
    if (keeper && !keeper.asleep) { keeperSay(pick(['Yay! It\'s ours now! 🎉', 'Best. Day. Ever! 🥳', 'I can\'t wait to show everyone! 😍']), 140); if (keeper.state === 'idle') { keeper.state = 'jump'; keeper.timer = 60; } }
    if (it.key === 'flat' && typeof expandFlat === 'function') expandFlat(scene);
    const left = UNLOCK_ITEMS.filter(o => !hasUnlock(o.key)).length;
    if (!left) scene.time.delayedCall(2500, () => calBanner(scene, '🏆 You bought everything! The whole adoption centre is yours! 🏆', '#c8a84a'));
    return `${it.emoji} It's yours! 🎉`;
}

// The 🏗️ Upgrades app (phone.js view 'build'), 5 to a page
function drawUpgradesApp(scene, add, button, header, P, L, T) {
    header('🏗️ Upgrades', () => { phone.view = 'home'; drawPhone(scene); });
    const page = phone.page || 0, per = 5, pages = Math.ceil(UNLOCK_ITEMS.length / per);
    const owned = UNLOCK_ITEMS.filter(o => hasUnlock(o.key)).length;
    add(scene.add.text(P.x, T + 64, `🪙 ${coins} · ${owned}/${UNLOCK_ITEMS.length} bought`, { fontSize: '11px', color: '#5a5a64' }).setOrigin(0.5));
    const msg = add(scene.add.text(P.x, T + P.h - 64, '', { fontSize: '11px', color: '#3a9a6a', align: 'center', wordWrap: { width: P.w - 20 } }).setOrigin(0.5));
    UNLOCK_ITEMS.slice(page * per, page * per + per).forEach((it, i) => {
        const y = T + 100 + i * 52, have = hasUnlock(it.key);
        add(scene.add.rectangle(P.x, y, P.w - 10, 46, have ? 0xe8f8ec : 0xffffff).setStrokeStyle(1, 0xe0e0e8), 1952);
        add(scene.add.text(L + 14, y, it.emoji, { fontSize: '22px' }).setOrigin(0, 0.5), 1953);
        add(scene.add.text(L + 46, y, it.name, { fontSize: '10px', color: '#2e2b27', wordWrap: { width: 112 } }).setOrigin(0, 0.5), 1953);
        if (have) { add(scene.add.text(L + P.w - 12, y, '✅', { fontSize: '16px' }).setOrigin(1, 0.5), 1953); return; }
        button(L + P.w - 12, y, `🪙${it.price}`, { fontSize: '11px', color: '#ffffff', backgroundColor: '#8a5ad8', padding: { x: 5, y: 3 } }, () => itemCard(scene, it, () => {
            const said = buyUnlock(scene, it);
            if (msg.active) msg.setText(said);
            if (CatSounds.bell) CatSounds.bell();
            scene.time.delayedCall(1400, () => { if (phone && phone.view === 'build') drawPhone(scene); });
        }, { why: () => it.needs && !hasUnlock(it.needs) ? `Buy the ${UNLOCK_ITEMS.find(o => o.key === it.needs).name.replace(/ \(.*\)$/, '').toLowerCase()} first (the door is in there)!` : null, colour: 0xf0e8f8 }), [1, 0.5]);
    });
    if (pages > 1) {
        const yb = T + P.h - 38;
        if (page > 0) button(L + 14, yb, '◀ Back', { fontSize: '11px', color: '#ffffff', backgroundColor: '#6a6a78', padding: { x: 5, y: 3 } }, () => { phone.page = page - 1; drawPhone(scene); }, [0, 0.5]);
        add(scene.add.text(P.x, yb, `${page + 1}/${pages}`, { fontSize: '10px', color: '#5a5a64' }).setOrigin(0.5), 1953);
        if (page < pages - 1) button(L + P.w - 14, yb, 'More ▶', { fontSize: '11px', color: '#ffffff', backgroundColor: '#8a5ad8', padding: { x: 5, y: 3 } }, () => { phone.page = page + 1; drawPhone(scene); }, [1, 0.5]);
    }
}

// ---------------------------
// Elly's gifts: your phone after 10 coins, a car after 40
// ---------------------------
// Owner asked: "Elly gives you your phone after you pass 10 coins" and "you
// don't have a car until you get past 40 coins, when Elly decides to give
// you one". Now always in her office (owner asked): she calls Stella down
// while Stella is at home and not visiting anyone.
const ELLY_GIFTS = [
    { key: 'phone', over: 10, emoji: '📱', lines: n => [
        `${n}, darling! 💗 You've earned your first coins!`,
        'Every adoption centre boss needs a phone… so here\'s yours! 📱✨',
        ['My very own phone?! Thank you, Elly! 😍'],
        'Look in 🏗️ Upgrades: you can buy new animals, the café and staff! 💖'],
        banner: n => `📱 ${n} got a phone! Tap 📱 (bottom right)` },
    { key: 'car', over: 40, emoji: '🔑', lines: n => [
        `${n}! You're doing brilliantly, darling! 🌟`,
        'I\'ve decided… you deserve your very own CAR! 🚗💗 Here are the keys!',
        ['A CAR?! No way!! 😱💕 Thank you, Elly!'],
        'It\'s parked on the High Street. Don\'t forget to fill it up with petrol! ⛽'],
        banner: n => `🚗 ${n} got a car! It's parked on the High Street` }
];
let ellyGift = null;
function updatePhoneGift(scene) {
    if (!keeper || !keeperDesign) return;
    if (typeof titleOpen !== 'undefined' && titleOpen) return;
    if (ellyGift) { runEllyGift(scene); return; }
    const gift = ELLY_GIFTS.find(g => !hasUnlock(g.key) && coins > g.over);
    if (!gift || roomTransitioning || keeperNight() || minuteOfDay() >= 20 * 60 || minuteOfDay() < 8 * 60 || keeper.asleep || !keeper.sprite.visible || keeper.room !== currentRoomKey) return;
    if ((typeof welcome !== 'undefined' && welcome) || (typeof leoMeet !== 'undefined' && leoMeet) || (typeof kittenGift !== 'undefined' && kittenGift)) return;
    const R = ROOMS[currentRoomKey];
    if (!R || ['holiday', 'world'].includes(R.area) || (typeof elly !== 'undefined' && elly) || currentRoomKey === 'wedding') return;
    // Owner asked: Elly always gives her presents in her office. She calls
    // Stella in only while Stella is at home (house, bathroom, lounge) and not
    // off visiting someone; then Stella walks to the office to get it.
    const t = minuteOfDay(), atDesk = t >= 9 * 60 && t < 17 * 60 && typeof ellyInOffice === 'function' && ellyInOffice();
    if (!atDesk) return;
    if (currentRoomKey === 'ellyOffice' && keeper.room === 'ellyOffice' && office) {
        const tk = tasks.find(o => o.key === 'ellyCall'); if (tk) removeTask(tk);
        office.panelUsed = true;
        ellyGift = { gift, E: office.elly, room: 'ellyOffice', t: 0, arrived: true };
        return;
    }
    if (tasks.find(o => o.key === 'ellyCall')) return;          // already called: waiting for her to come
    const atHome = areaOf(keeper.room) === 'home';
    const visiting = (typeof meetups !== 'undefined' && meetups.some(m => m.state === 'waiting' || m.state === 'met')) ||
        (typeof shopTrip !== 'undefined' && shopTrip && shopTrip.who === 'k') || (typeof holidayActive === 'function' && holidayActive()) ||
        (typeof worldTrip !== 'undefined' && worldTrip) || (typeof stellaDrive !== 'undefined' && stellaDrive);
    if (!atHome || visiting || keeper.bathAway) return;
    addTask(scene, { key: 'ellyCall', room: 'ellyOffice', x: ELLY_DESK_SPOT.x, y: ELLY_DESK_SPOT.y, noJob: true, text: '🏢 Elly wants to see you in her office', valid: () => !hasUnlock(gift.key) });
    const n = keeperDesign.name;
    const hasPhone = hasUnlock('phone');
    const msg = hasPhone ? `📱 Elly: "${n}, could you pop down to my office, please? 💗"` : `📢 *ding dong* Elly on the speaker: "${n}, could you pop down to my office, please? 💗"`;
    if (hasPhone && typeof contactById === 'function') { const c = contactById('elly'); if (c) phoneReceive(scene, c, `${n}, darling, could you pop down to my office, please? 💗`); }
    const b = scene.add.text(400, 190, msg, { fontSize: '14px', color: '#ffffff', backgroundColor: '#e8509aee', padding: { x: 10, y: 7 }, fontStyle: 'bold', wordWrap: { width: 560 }, align: 'center' })
        .setOrigin(0.5).setScrollFactor(0).setDepth(1965);
    if (CatSounds.bell && currentRoomKey === keeper.room) { CatSounds.bell(0.5); scene.time.delayedCall(300, () => CatSounds.bell(0.4)); }
    scene.time.delayedCall(1500, () => keeperSay(pick(['Uh oh… am I in trouble? 😬', 'Coming, Elly! 🏃', 'I wonder what she wants… 🤔']), 140));
    scene.time.delayedCall(7000, () => { if (b.active) scene.tweens.add({ targets: b, alpha: 0, duration: 700, onComplete: () => b.destroy() }); });
}
function ellyGiftGone(E) { if (E.walker) { E.sprite.destroy(); if (E.bubble) E.bubble.destroy(); if (E.tagText) E.tagText.destroy(); } }
function runEllyGift(scene) {
    const G = ellyGift, E = G.E, k = keeper, name = keeperDesign.name, L = G.gift.lines(name);
    if (currentRoomKey !== G.room || k.room !== G.room) { ellyGiftGone(E); ellyGift = null; return; }
    // Bedtime: she doesn't stand there talking to a sleeping Stella (owner saw it); the present comes another day
    if ((keeperNight() || k.asleep) && !G.leaving) { ellyGiftGone(E); ellyGift = null; return; }
    if (E.walker) { E.update(); if (E.tagText && E.sprite.active) E.tagText.setPosition(E.sprite.x, E.sprite.y - KEEPER_H * E.sprite.scaleY - 2); }
    if (G.leaving) { if (E.done) ellyGift = null; return; }
    if (!G.arrived) { const t = E.path[E.path.length - 1]; if (Math.abs(E.gx - t.x) < 0.05 && Math.abs(E.gy - t.y) < 0.05) G.arrived = true; return; }
    G.t++;
    if (k.state === 'idle') k.timer = Math.max(k.timer, 300);
    k.talkTimer = Math.max(k.talkTimer || 0, 300);
    const steps = [
        [1, () => townSay(E, L[0])],
        [170, () => townSay(E, L[1])],
        [300, () => { keeperHold({ emoji: G.gift.emoji }); keeperSay(L[2][0], 150); if (k.state === 'idle') { k.state = 'jump'; k.timer = 60; } }],
        [470, () => townSay(E, L[3])],
        [620, () => {
            unlocks[G.gift.key] = true; saveUnlocks();
            keeperHold(null);
            if (typeof calBanner === 'function') calBanner(scene, G.gift.banner(name), '#3a7ad8');
            if (E.walker) {
                const R = ROOMS[G.room], door = Object.values(R.links)[0];
                E.path = [{ x: E.gx, y: E.gy }, { x: door.x + (door.wall === 'left' ? 0.8 : 0), y: door.y + (door.wall === 'back' ? 0.8 : 0) }];
                E.i = 1; E.wait = 0;
                E.once = () => ellyGiftGone(E);
                G.leaving = true;
            } else ellyGift = null;
        }]
    ];
    for (const [at, fn] of steps) if (G.t === at) fn();
}
