// ===========================
// THE KEEPER'S PARTNER: a boyfriend (or girlfriend) you design
// ===========================
// Designed with the same designer as the keeper (openKeeperEditor with
// who = 'partner'), from the '💕' button in the top bar; saved in
// giveAHomeRehome.partner. Only for grown-ups: the partner is 18+, and
// nobody appears while the keeper is under 18.
// The partner lives in the keeper's house: they potter about while you look
// in, and at night (keeperNight) the two of them say goodnight beside the bed
// with a quick kiss and a heart (once a night, when you are watching the
// house), then sleep side by side under the duvet.

const PARTNER_KEY = 'giveAHomeRehome.partner';
const PARTNER_LINES = ['Hey there! 😊', 'Cosy in here!', 'What shall we have for dinner?', 'I love this little flat.',
    '♪ hmm hmm ♪', 'Your keeper works so hard!'];
let partnerDesign = null;
let partner = null;          // { sprite, tag, bubble, gx, gy, ... }
let partnerButton = null;
let goodnight = null;        // the goodnight scene while it plays
let kissedNight = -1;
let argue = null;            // a quarrel while it plays
let partnerVisit = null;     // { t }: downstairs in the adoption centre
let partnerSulk = 0;         // frames until they make up / can quarrel again

// Jobs about the house: [emoji, where to stand, pose, line, puff]
const PARTNER_JOBS = [
    ['🍳', { x: HOME_X0 + 3.45, y: 1.3 }, 'stir', 'Cooking dinner! 🍳 Smells good!', '♨️', 'Dinner is ready! 🍝'],
    ['🧽', { x: HOME_X0 + 2.75, y: 1.3 }, 'stir', 'Washing up… so many plates!', '🫧', 'Dishes done! ✨'],
    ['📖', { x: HOME_X0 + 6.6, y: 1.3 }, 'stand', 'Ooh, a good book.', null, 'What a story!'],
    ['🚿', { x: HOME_X0 + 9.0, y: 1.5 }, 'stand', 'Watering the plants 🪴', '💧', 'There, happy plants!'],
    ['🛏️', { x: HOME_X0 + 2.5, y: 1.6 }, 'stand', 'Making the bed…', null, 'Nice and neat!'],
    ['🧹', null, 'sweep', 'Time to vacuum! VRRRRM 🧹', '💨', 'Spotless! ✨']
];
const ARGUMENTS = [
    ['Who ate the last slice of cake?!', 'Not me! …okay, maybe me.', 'That was MY cake! 🍰', 'I said sorry!'],
    ['You left your socks on the floor again!', "At least I don't snore!", 'I do NOT snore!', 'You do! Like a tractor! 🚜'],
    ['Where is the TV remote?', "I don't know, you had it last!", 'No, YOU did!', 'Ugh! 😤'],
    ['You forgot to do the dishes!', 'I was busy!', 'Busy napping!', 'Was not!'],
    ['You smell like a wet dog!', 'I work at an animal shelter!', 'Then take a shower!', 'Hmph!'],
    ['You took ALL the blanket last night!', 'You kicked me in your sleep!', 'I was dreaming about kittens!', 'Kittens don\'t kick! 😠']
];

function partnerHold(emoji) {
    const p = partner;
    if (p.holdText) { p.holdText.destroy(); p.holdText = null; }
    if (emoji) p.holdText = p.scene.add.text(0, 0, emoji, { fontSize: '13px' }).setOrigin(0.5);
}

function partnerDecide() {
    const p = partner, r = Math.random();
    const k = keeper;
    const keeperFree = keeperIn('keeperHome') && !k.asleep && k.state !== 'argue' && !k.food && k.state !== 'job';
    if (homeMeal) { p.timer = 60; return; }                         // busy with the meal
    if (typeof partnerBathDecide === 'function' && partnerBathDecide()) return;   // bathroom trip (bathroom.js)
    if (typeof maybeShopTrip === 'function' && maybeShopTrip('p')) return;
    if (r > 0.8 && r < 0.92 && !partnerSulk && !keeperNight() && fridgeCount() >= 2) { startHomeCooking(); return; }
    if (partnerSulk > 0) {
        // Still cross: keeps away. After sulking, goes to make up
        p.target = homeFreeSpot(); p.state = 'walk'; p.axis = 'x';
        return;
    }
    if (r < 0.2 && keeperFree) {
        // Go over to the keeper: a chat, or sometimes a quarrel
        p.target = { x: Phaser.Math.Clamp(k.gx + 0.5, HOME_X0 + 1, HOME_X0 + 9.5), y: Phaser.Math.Clamp(k.gy - 0.5, 1, 9.5) };
        p.state = 'walk'; p.axis = 'y';
        p.onArrive = () => {
            if (!(keeperIn('keeperHome') && !keeper.asleep && keeper.state !== 'job' && !keeper.food)) return;
            const mood = { Grumpy: 0.6, Funny: 0.3, Calm: 0.15, Shy: 0.2 }[keeperDesign.personality] || 0.35;
            if (Math.random() < mood) startArgue(); else { partnerSay(['How was work? 😊', 'Want a cup of tea? ☕', 'Love you! ❤️', 'Fancy a film tonight?'][Math.floor(Math.random() * 4)], 140); keeper.talkTimer = 60; }
        };
        return;
    }
    if (r < 0.3) { p.state = 'wave'; p.timer = 60; return; }
    if (r > 0.92 && !keeperNight() && minuteOfDay() < 21 * 60) { startPartnerVisit(); return; }
    if (r < 0.75 && !(typeof cleaner !== 'undefined' && cleaner && cleaner.here)) {   // Dot does the chores while she's in (cleaner.js)
        const [emoji, at, frame, line, puff, doneLine] = PARTNER_JOBS[Math.floor(Math.random() * PARTNER_JOBS.length)];
        const job = { emoji, frame: frame === 'stir' ? 'stand' : frame, line, puff, doneLine, time: frame === 'sweep' ? 300 : 260 };
        p.target = at ? { ...at } : homeFreeSpot(); p.state = 'walk'; p.axis = Math.random() < 0.5 ? 'x' : 'y';
        if (at && emoji === '🍳') { job.at = { x: at.x, y: 0.4 }; job.atZ = 30; }
        if (Math.random() < 0.7) partnerSay(line, 120);
        p.onArrive = () => { p.state = 'job'; p.job = job; p.timer = job.time; if (at) p.face = at.x < HOME_X0 + 3 && emoji === '🛏️' ? -1 : 1; partnerHold(emoji); };
        return;
    }
    p.target = homeFreeSpot(); p.state = 'walk'; p.axis = Math.random() < 0.5 ? 'x' : 'y';
}

// A quarrel: four angry lines back and forth with 💢, then both stomp off
function startArgue() {
    const k = keeper, p = partner;
    argue = { t: 0, lines: ARGUMENTS[Math.floor(Math.random() * ARGUMENTS.length)], first: Math.random() < 0.5 ? 'k' : 'p' };
    k.state = 'argue'; k.onArrive = null; keeperHold(null);
    k.talkTimer = Math.max(k.talkTimer, 900); p.talkTimer = Math.max(p.talkTimer, 900);
    p.state = 'argue'; p.onArrive = null; partnerHold(null);
    const sdx = (p.gx - k.gx) - (p.gy - k.gy);
    k.face = sdx >= 0 ? 1 : -1; p.face = -k.face;
}

function endArgue(stomp) {
    const k = keeper, p = partner;
    argue = null;
    if (k && k.state === 'argue') { k.state = 'idle'; k.timer = 40; k.argueFrame = null; }
    if (p && p.state === 'argue') { p.state = 'idle'; p.timer = 40; p.argueFrame = null; }
    if (!stomp) return;
    partnerSulk = 900 + Math.floor(Math.random() * 600);
    k.target = homeFreeSpot(); k.state = 'walk'; k.axis = 'x';
    p.target = homeFreeSpot(); p.state = 'walk'; p.axis = 'y';
}

function updateArgue() {
    const A = argue, k = keeper, p = partner;
    A.t++;
    const i = Math.floor(A.t / 85);
    const speakerIsK = (i % 2 === 0) === (A.first === 'k');
    if (A.t % 85 === 1 && i < A.lines.length) {
        if (speakerIsK) keeperSay(A.lines[i], 84); else partnerSay(A.lines[i], 84);
        const who = speakerIsK ? k : p;
        const s = bunnyScreen(who.gx, who.gy);
        const mark = who.scene.add.text(s.x + 12, s.y - KEEPER_H * who.sprite.scaleY + 6, '💢', { fontSize: '13px' }).setOrigin(0.5).setDepth(1449);
        who.scene.tweens.add({ targets: mark, y: mark.y - 10, alpha: 0, scale: 1.4, duration: 900, onComplete: () => mark.destroy() });
        if (CatSounds.hiss && Math.random() < 0) CatSounds.hiss();
    }
    // The speaker waves their arms about, the other folds theirs
    const gesture = Math.floor(A.t / 12) % 2 ? KEEPER_FRAMES.wave : KEEPER_FRAMES.stand;
    k.argueFrame = speakerIsK ? gesture : KEEPER_FRAMES.cross;
    p.argueFrame = speakerIsK ? KEEPER_FRAMES.cross : gesture;
    if (A.t === A.lines.length * 85 + 10) { keeperSay('Hmph! 😤', 90); partnerSay('Hmph! 😤', 90); }
    if (A.t >= A.lines.length * 85 + 70) endArgue(true);
}

// After sulking, the partner comes over to make up: sorry, a hug and hearts
function updateMakeUp() {
    if (partnerSulk <= 0) return;
    if (--partnerSulk > 0) return;
    const k = keeper, p = partner;
    if (!(keeperIn('keeperHome') && !k.asleep && k.state !== 'job' && !k.food)) { partnerSulk = 300; return; }
    partnerHold(null); p.job = null;
    p.target = { x: Phaser.Math.Clamp(k.gx + 0.5, HOME_X0 + 1, HOME_X0 + 9.5), y: Phaser.Math.Clamp(k.gy - 0.5, 1, 9.5) };
    p.state = 'walk'; p.axis = 'y';
    p.onArrive = () => {
        if (!(keeperIn('keeperHome') && !keeper.asleep && !keeper.food)) return;
        keeperHold(null); keeper.job = null; keeper.onArrive = null;
        partnerSay(`Sorry about before, ${keeperDesign.name}… 💐`, 130);
        p.talkTimer = Math.max(p.talkTimer, 700); keeper.talkTimer = Math.max(keeper.talkTimer, 700);
        keeper.state = 'idle'; keeper.timer = 200;
        const sdx = (p.gx - keeper.gx) - (p.gy - keeper.gy);
        keeper.face = sdx >= 0 ? 1 : -1; p.face = -keeper.face;
        p.scene.time.delayedCall(1800, () => {
            if (!keeper || keeper.asleep || !keeperIn('keeperHome') || !keeper.sprite.visible) return;
            keeperSay(keeperDesign.personality === 'Grumpy' ? 'Fine… me too. ❤️' : 'Me too. ❤️', 130);
            // Make-up kiss: lean in towards each other, a kiss and a heart
            keeper.state = 'idle'; keeper.timer = 200; p.state = 'idle'; p.timer = 200;
            const kTilt = 7 * keeper.face, pTilt = 7 * p.face;
            p.scene.tweens.add({ targets: keeper.sprite, angle: kTilt, duration: 500, delay: 700, yoyo: true, hold: 1200, onComplete: () => keeper && keeper.sprite.setAngle(0) });
            p.scene.tweens.add({ targets: p.sprite, angle: pTilt, duration: 500, delay: 700, yoyo: true, hold: 1200, onComplete: () => p.sprite.setAngle(0) });
            p.scene.time.delayedCall(1300, () => {
                if (!keeper || keeper.asleep || currentRoomKey !== 'keeperHome' || !keeperIn('keeperHome') || !keeper.sprite.visible) return;
                const ks = bunnyScreen(keeper.gx, keeper.gy), ps = bunnyScreen(p.gx, p.gy);
                const y = ks.y - KEEPER_H * keeper.sprite.scaleY + 10;
                const kiss = p.scene.add.text((ks.x + ps.x) / 2, y, '💋', { fontSize: '12px' }).setOrigin(0.5).setDepth(1449);
                p.scene.tweens.add({ targets: kiss, y: y - 14, alpha: 0, duration: 900, onComplete: () => kiss.destroy() });
                const heart = p.scene.add.text((ks.x + ps.x) / 2, y - 8, '❤️', { fontSize: '16px' }).setOrigin(0.5).setDepth(1449);
                p.scene.tweens.add({ targets: heart, y: y - 40, alpha: 0, scale: 1.6, duration: 1500, onComplete: () => heart.destroy() });
            });
            for (let n = 0; n < 3; n++) {
                const s = bunnyScreen((keeper.gx + p.gx) / 2, (keeper.gy + p.gy) / 2);
                const h = p.scene.add.text(s.x + (n - 1) * 10, s.y - 70, '❤️', { fontSize: '12px' }).setOrigin(0.5).setDepth(1449).setAlpha(0);
                p.scene.tweens.add({ targets: h, y: h.y - 24, alpha: { from: 1, to: 0 }, duration: 1300, delay: 900 + n * 250, onComplete: () => h.destroy() });
            }
        });
    };
}

function loadPartner() {
    try { const d = JSON.parse(localStorage.getItem(PARTNER_KEY)); if (d && d.name) { d.look = d.look || 0; d.hat = d.hat || 0; d.top = d.top || 0; return d; } } catch (e) { /* ignore */ }
    return null;
}
function savePartner(d) {
    try { localStorage.setItem(PARTNER_KEY, JSON.stringify(d)); } catch (e) { /* ignore */ }
}

function randomPartnerDesign() {
    const d = randomKeeperDesign();
    const k = keeperDesign;
    // A boyfriend by default, about the keeper's age
    d.sex = 'Male';
    d.hair = [0, 4, 5, 6][Math.floor(Math.random() * 4)];
    d.outfit = Math.random() < 0.7 ? 0 : 1;
    d.beard = Math.random() < 0.4 ? 1 + Math.floor(Math.random() * 3) : 0;
    d.age = Math.max(18, (k ? k.age : 25) + Math.floor(Math.random() * 7) - 3);
    return d;
}

function nightId() { return Math.floor((gameMinutes - 22 * 60) / (24 * 60)); }

// The partner only exists for a grown-up keeper
function partnerActive() {
    return !!(partner && partnerDesign && keeperDesign && keeperDesign.age >= 18);
}

// Owner asked: you can't buy anything for your boyfriend/girlfriend until
// they live with you (story.js `story.moved`). Items marked `forPartner` are
// hidden from the shop lists till then; clothes lose the 'For <name>' button.
function livesWithYou() {
    return partnerActive() && !(typeof story !== 'undefined' && story && !story.moved);
}

function partnerWord() {
    const engaged = typeof story !== 'undefined' && story && story.engaged;
    if (typeof story !== 'undefined' && story && story.married) return partnerDesign && partnerDesign.sex === 'Female' ? 'Wife' : 'Husband';
    if (engaged) return partnerDesign && partnerDesign.sex === 'Female' ? 'Fiancée' : 'Fiancé';
    return partnerDesign && partnerDesign.sex === 'Female' ? 'Girlfriend' : 'Boyfriend';
}

function updatePartnerButton() {
    if (!partnerButton) return;
    partnerButton.setText(partnerDesign ? `💕 ${partnerDesign.name}` : '💕 Boyfriend');
    if (homeButton) partnerButton.setX(homeButton.x - homeButton.width - 6);
}

function createPartner(scene) {
    partnerDesign = loadPartner();
    const b = scene.add.text(560, 30, '💕 Boyfriend', {
        fontSize: '13px', color: '#ffffff', backgroundColor: '#c0507a', padding: { x: 6, y: 6 }
    }).setOrigin(1, 0.5).setDepth(1001).setScrollFactor(0).setInteractive({ useHandCursor: true });
    b.on('pointerover', () => b.setBackgroundColor('#e070a0'));
    b.on('pointerout', () => b.setBackgroundColor('#c0507a'));
    b.on('pointerdown', () => {
        if (roomTransitioning || keeperEditor || !keeperDesign) return;
        if (keeperDesign.age < 18) {
            showFloatingText(scene, 400 + scene.cameras.main.scrollX, 140 + scene.cameras.main.scrollY, `${keeperDesign.name} is too young for a ${partnerWord().toLowerCase()}!`);
            return;
        }
        openKeeperEditor(scene, false, 'partner');
    });
    partnerButton = b;
    updatePartnerButton();
    if (partnerDesign) spawnPartner(scene, false);
}

function spawnPartner(scene, hello) {
    makeKeeperTexture(scene, partnerDesign, 'partnerTex');
    if (partner) { partner.sprite.destroy(); partner.tag.destroy(); if (partner.bubble) partner.bubble.destroy(); }
    const sprite = scene.add.sprite(0, 0, 'partnerTex', 0).setOrigin(0.5, 1);
    sprite.setScale(keeperScale(partnerDesign));
    sprite.setInteractive({ useHandCursor: true });
    sprite.on('pointerdown', () => { if (typeof openLeoMenu === 'function') { openLeoMenu(sprite.scene); return; } partnerSay(`Hi! I'm ${partnerDesign.name}, ${keeperDesign.name}'s ${partnerWord().toLowerCase()}! 💕`, 180); partner.state = 'wave'; partner.timer = 70; });
    const tag = scene.add.text(0, 0, partnerDesign.name, {
        fontSize: '10px', color: '#ffffff', backgroundColor: '#a0406acc', padding: { x: 3, y: 1 }
    }).setOrigin(0.5, 1);
    const spot = homeFreeSpot();
    partner = { scene, sprite, tag, bubble: null, bubbleTimer: 0, gx: spot.x, gy: spot.y, state: 'idle', timer: 60,
        target: null, axis: 'x', walkT: 0, face: 1, talkTimer: 500, asleep: false };
    updatePartnerButton();
    if (hello) { partnerSay(`Hi! I'm ${partnerDesign.name}! 💕`, 180); partner.state = 'wave'; partner.timer = 90; }
}

function partnerSay(text, time = 150) {
    const p = partner;
    if (typeof noteTalk === 'function') noteTalk('partner', text);
    noteDinnerQuestion(text);
    if (p.bubble) p.bubble.destroy();
    p.bubble = p.scene.add.text(0, 0, text, {
        fontSize: '11px', color: '#2e2b27', backgroundColor: '#ffe8f0', padding: { x: 4, y: 2 }, wordWrap: { width: 170 }
    }).setOrigin(0.5, 1).setDepth(1450);
    p.bubbleTimer = time;
}

function hidePartner() {
    const p = partner;
    if (argue) endArgue(false);
    if (p.holdText) p.holdText.setVisible(false);
    p.sprite.setVisible(false); p.tag.setVisible(false);
    if (p.bubble) { p.bubble.destroy(); p.bubble = null; }
}

// Lying in bed on the right-hand side
function placeSleepingPartner() {
    const p = partner, B = HOME_BED;
    const s = bunnyScreen(B.x + (typeof bedOffset === 'function' ? bedOffset('p') : 0.4), B.y + 1.05);
    p.sprite.setVisible(true).setFrame(KEEPER_FRAMES.sleep).setFlipX(false).setAngle(63.4);
    p.sprite.setPosition(s.x, s.y - B.top).setDepth(50 + B.x + B.y + 2.1);
    p.tag.setVisible(false);
    if (p.bubble) p.bubble.setPosition(s.x + 30, s.y - 86);
}

// Is the keeper really in this room (not out at the shop / on the way)?
function keeperIn(roomKey) {
    if (!keeper || keeper.room !== roomKey) return false;
    if (typeof shopTrip !== 'undefined' && shopTrip && shopTrip.who === 'k') return false;
    return keeper.sprite.visible || currentRoomKey !== roomKey;
}

// Where the partner is: at home, out at the shop, or downstairs visiting
function partnerWhere() {
    if (typeof shopTrip !== 'undefined' && shopTrip && shopTrip.who === 'p' && shopTrip.phase === 'away') return 'shop';
    if (typeof holidayActive === 'function' && holidayActive()) return 'holiday';   // away together (calendar.js)
    if (typeof bath !== 'undefined' && bath.p) return 'bath';                       // in the bathroom (bathroom.js)
    if (typeof beachDay !== 'undefined' && beachDay && beachDay.leo) return 'beach';   // at the beach with her (bedtime.js)
    if (partnerVisit) return 'down';
    if (typeof partnerMeeting === 'function' && partnerMeeting()) return 'meet';     // out meeting the keeper (meetups.js)
    return 'home';
}

// Downstairs visits: the partner goes down to the adoption centre for a while
function startPartnerVisit() {
    const p = partner;
    partnerSay(['Going downstairs to see the animals! 🐾', "I'll go and help downstairs! 😊", 'Off to visit the cats! 🐱'][Math.floor(Math.random() * 3)], 140);
    p.state = 'walk'; p.axis = 'x'; p.target = { x: HOME_X0 + 8, y: 1.15 };
    p.onArrive = () => {
        partnerVisit = { t: 2000 + Math.floor(Math.random() * 1500) };
        if (typeof swingHouseDoor === 'function') swingHouseDoor(p.scene);
        if (p.bubble) { p.bubble.destroy(); p.bubble = null; }
    };
}

function endPartnerVisit() {
    const p = partner;
    partnerVisit = null;
    partnerHold(null); p.onArrive = null; p.state = 'idle'; p.timer = 60;
    p.scene.tweens.killTweensOf(p.sprite);
    p.sprite.setAlpha(1);
    if (currentRoomKey === 'keeperHome') {
        // Comes back in through the door
        p.gx = HOME_X0 + 8; p.gy = 1.75; p.room = 'keeperHome';
        partnerSay("I'm back! The animals say hi 🐾", 140);
    } else {
        const s = homeFreeSpot(); p.gx = s.x; p.gy = s.y; p.room = 'keeperHome';
    }
}

function updatePartnerVisit() {
    const p = partner;
    if (!partnerVisit) return;
    if (keeperNight()) { endPartnerVisit(); return; }
    if (--partnerVisit.t > 0) return;
    const seenDown = currentRoomKey !== 'keeperHome' && currentRoomKey !== 'shop';
    if (seenDown && !partnerVisit.leaving) {
        // Says bye and slips off upstairs
        partnerVisit.leaving = true; partnerVisit.t = 70;
        partnerSay('Back upstairs! See you later! 👋', 70);
        p.scene.tweens.add({ targets: p.sprite, alpha: 0, duration: 1000, delay: 300 });
        return;
    }
    endPartnerVisit();
}

// Pettable animals in a room
function animalsIn(roomKey) {
    const all = [];
    for (const list of [typeof cats !== 'undefined' ? cats : [], typeof bunnies !== 'undefined' ? bunnies : [], typeof dogs !== 'undefined' ? dogs : [],
        typeof smallPets !== 'undefined' ? smallPets : [], typeof farmAnimals !== 'undefined' ? farmAnimals : []]) {
        for (const a of list) if (a && a.room === roomKey && a.sprite && a.sprite.visible && typeof a.pet === 'function') all.push(a);
    }
    return all;
}

// Downstairs: wander, pet the animals, bring the keeper something
function partnerDecideDown() {
    const p = partner, room = ROOMS[p.room], r = Math.random();
    const animals = animalsIn(p.room);
    if (r < 0.4 && animals.length) {
        const a = animals[Math.floor(Math.random() * animals.length)];
        const g = screenToGrid(a.sprite.x, a.sprite.y);
        p.target = { x: Phaser.Math.Clamp(g.x + 0.9, room.x0 + 1, room.x0 + room.w - 2), y: Phaser.Math.Clamp(g.y, room.y0 + 1, room.y0 + room.h - 2) };
        p.state = 'walk'; p.axis = Math.random() < 0.5 ? 'x' : 'y';
        p.onArrive = () => {
            if (!(a.room === p.room && a.sprite.visible)) return;
            p.state = 'pet'; p.timer = 160; p.animal = a;
            const sdx = (g.x - p.gx) - (g.y - p.gy); if (Math.abs(sdx) > 0.05) p.face = sdx > 0 ? 1 : -1;
            if (Math.random() < 0.6) partnerSay(['Aww, hello there! 🐾', "Who's a cutie?", 'So soft! 😊'][Math.floor(Math.random() * 3)], 110);
        };
        return;
    }
    const k = keeper;
    if (r < 0.6 && keeperIn(p.room) && !k.asleep && k.state !== 'job' && k.state !== 'argue' && !k.food) {
        p.target = { x: Phaser.Math.Clamp(k.gx + 0.5, room.x0 + 1, room.x0 + room.w - 2), y: Phaser.Math.Clamp(k.gy - 0.5, room.y0 + 1, room.y0 + room.h - 2) };
        p.state = 'walk'; p.axis = 'y';
        p.onArrive = () => {
            if (!(keeperIn(p.room))) return;
            partnerSay(['Hi love! Brought you a sandwich 🥪', 'Need a hand? 😊', 'Tea break? ☕'][Math.floor(Math.random() * 3)], 130);
            p.scene.time.delayedCall(1500, () => { if (keeper && !keeper.asleep && keeperIn(p.room)) keeperSay(['Aww, thank you! ❤️', "You're the best! 💕", 'Yes please! 😊'][Math.floor(Math.random() * 3)], 120); });
        };
        return;
    }
    const s = randomSpotIn(room);
    p.target = { x: s.x, y: s.y }; p.state = 'walk'; p.axis = Math.random() < 0.5 ? 'x' : 'y';
}

function updatePartner() {
    const p = partner;
    if (!p) return;
    if (!partnerActive() || keeperEditor) { hidePartner(); return; }
    updatePartnerVisit();
    maybeAskDinner();
    const where = partnerWhere(), cur = currentRoomKey;
    const seen = where === 'meet' || where === 'holiday' || where === 'bath' || where === 'beach' ? false : where === 'home' ? cur === 'keeperHome' : where === 'shop' ? (cur === 'shop' && !shopTrip.car) : (cur !== 'keeperHome' && cur !== 'shop');
    if (!seen) { hidePartner(); return; }
    if (where === 'shop') { shopAway('p'); return; }                // shopping (shop.js)
    if (where === 'down' && p.room !== cur) {
        // Arrives in the room you're looking at (at the door you came through)
        const link = ROOMS[cur].links[p.room];
        const spot = link ? { x: link.x + (link.wall === 'left' ? 0.8 : 0), y: link.y + (link.wall === 'back' ? 0.8 : 0) } : randomSpotIn(ROOMS[cur]);
        p.room = cur; p.gx = spot.x; p.gy = spot.y; p.state = 'idle'; p.timer = 40; p.onArrive = null; p.job = null; partnerHold(null);
    }
    if (where === 'home') p.room = 'keeperHome';
    if (p.holdText) p.holdText.setVisible(true);
    if (keeperNight()) {
        if (argue) endArgue(false);
        if (p.job) { partnerHold(null); p.job = null; p.onArrive = null; }
        p.asleep = true;
        if (goodnight) return;                       // the goodnight scene places them
        placeSleepingPartner();
        if (p.bubble && --p.bubbleTimer <= 0) { p.bubble.destroy(); p.bubble = null; }
        return;
    }
    if (p.asleep) {
        p.asleep = false;
        p.sprite.setAngle(0); p.tag.setVisible(true);
        p.gx = HOME_BED.x + 1.6; p.gy = HOME_BED.y + 1.6; p.state = 'idle'; p.timer = 120;
        partnerSay('Morning, sleepyhead! ☀️', 150);
    }
    p.sprite.setVisible(true); p.tag.setVisible(true);
    if (argue) updateArgue(); else updateMakeUp();
    if (where === 'home') updateHomeMeal();
    let frame = KEEPER_FRAMES.stand;
    if (p.state === 'walk') {
        const sp = 0.03;
        const dx = p.target.x - p.gx, dy = p.target.y - p.gy;
        if (Math.abs(dx) < sp && Math.abs(dy) < sp) {
            p.gx = p.target.x; p.gy = p.target.y; p.state = 'idle'; p.timer = 90 + Math.floor(Math.random() * 200);
            if (p.onArrive) { const f = p.onArrive; p.onArrive = null; f(); }
        }
        else {
            if (p.axis === 'x' && Math.abs(dx) < sp) p.axis = 'y';
            if (p.axis === 'y' && Math.abs(dy) < sp) p.axis = 'x';
            const mx = p.axis === 'x' ? Math.sign(dx) * sp : 0, my = p.axis === 'y' ? Math.sign(dy) * sp : 0;
            p.gx += mx; p.gy += my;
            if (Math.abs(mx - my) > 0.0001) p.face = mx - my > 0 ? 1 : -1;
            p.walkT += sp * 9;
            frame = Math.floor(p.walkT) % 2 ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.walkB;
        }
    } else if (p.state === 'wave') {
        frame = Math.floor(p.timer / 10) % 2 ? KEEPER_FRAMES.wave : KEEPER_FRAMES.stand;
        if (--p.timer <= 0) { p.state = 'idle'; p.timer = 60; }
    } else if (p.state === 'job') {
        const J = p.job;
        if (J.frame === 'sweep') { frame = Math.floor(p.timer / 12) % 2 ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.walkB; if (p.timer % 24 === 0) p.face = -p.face; }
        else if (J.frame === 'crouch') frame = KEEPER_FRAMES.crouch;
        else frame = Math.floor(p.timer / 18) % 2 ? KEEPER_FRAMES.eat : KEEPER_FRAMES.stand;
        if (p.timer % 28 === 0 && J.puff) {
            const s = bunnyScreen(J.at ? J.at.x : p.gx, J.at ? J.at.y : p.gy);
            const puff = p.scene.add.text(s.x + (Math.random() - 0.5) * 14, s.y - (J.atZ || 6), J.puff, { fontSize: '10px' }).setOrigin(0.5).setDepth(1449);
            p.scene.tweens.add({ targets: puff, y: puff.y - 16, alpha: 0, duration: 800, onComplete: () => puff.destroy() });
        }
        if (--p.timer <= 0) { partnerHold(null); if (Math.random() < 0.5 || J.done) partnerSay(J.doneLine || 'Done! ✨', 110); p.job = null; p.state = 'idle'; p.timer = 80; if (J.done) J.done(); }
    } else if (p.state === 'argue') {
        frame = p.argueFrame != null ? p.argueFrame : KEEPER_FRAMES.cross;
    } else if (p.state === 'pet') {
        frame = KEEPER_FRAMES.crouch;
        const a = p.animal;
        if (a && a.room === p.room && a.sprite.visible && p.timer % 6 === 0) a.pet();
        if (--p.timer <= 0) { p.state = 'idle'; p.timer = 60; p.animal = null; }
    } else if (--p.timer <= 0) {
        if (p.room !== 'keeperHome') partnerDecideDown(); else partnerDecide();
    }
    if (--p.talkTimer <= 0) {
        const lines = p.room === 'keeperHome' ? PARTNER_LINES : ['So many cute animals! 🐾', 'Hello, everyone!', 'This place is great!', 'Stella works so hard!'];
        partnerSay(lines[Math.floor(Math.random() * lines.length)]);
        p.talkTimer = 900 + Math.floor(Math.random() * 700);
    }
    const s = bunnyScreen(p.gx, p.gy);
    p.sprite.setPosition(s.x, s.y).setFrame(frame).setFlipX(p.face < 0).setDepth(100 + p.gx + p.gy);
    const top = s.y - KEEPER_H * p.sprite.scaleY;
    if (p.holdText) {
        const sc = p.sprite.scaleY, mouth = frame === KEEPER_FRAMES.eat, low = frame === KEEPER_FRAMES.crouch;
        p.holdText.setPosition(s.x + 8 * sc * p.face * (mouth ? 0.4 : 1), s.y - (mouth ? 57 : low ? 22 : 33) * sc).setDepth(100 + p.gx + p.gy + 0.01);
    }
    p.tag.setPosition(s.x, top - 2).setDepth(1440);
    if (p.bubble) {
        p.bubble.setPosition(s.x, top - 16);
        if (--p.bubbleTimer <= 0) { p.bubble.destroy(); p.bubble = null; }
    }
}

// Once a night, while you watch the house: goodnight by the bed, a kiss and
// a heart, then into bed. Returns true while it is playing (the keeper's
// night code then leaves the keeper alone).
function updateGoodnight(k) {
    if (!partnerActive()) return false;
    if (typeof shopTrip !== 'undefined' && shopTrip) return false;   // nobody kisses anyone who's at the shop
    if (partnerWhere() !== 'home') return false;
    const id = nightId();
    if (kissedNight === id && !goodnight) return false;
    const p = partner, B = HOME_BED;
    if (!goodnight) {
        goodnight = { t: 0, hearts: [] };
        if (k.bubble) { k.bubble.destroy(); k.bubble = null; }
        if (p.bubble) { p.bubble.destroy(); p.bubble = null; }
    }
    const G = goodnight;
    G.t++;
    // Standing in front of the bed, facing each other, stepping closer
    const close = Math.min(1, G.t / 50);
    // Side by side on screen (x and y moved in opposite directions), in front of the bed
    const cx = B.x + 0.6, cy = B.y + B.b + 0.9, dd = 0.5 - close * 0.25;
    const lean = G.t > 50 && G.t < 140 ? 7 : 0;
    const place = (o, design, gx, gy, face, angle) => {
        const s = bunnyScreen(gx, gy);
        o.sprite.setVisible(true).setFrame(KEEPER_FRAMES.stand).setFlipX(face < 0).setAngle(angle);
        o.sprite.setPosition(s.x, s.y).setDepth(100 + gx + gy);
        o.tag.setVisible(false).setPosition(s.x, s.y - KEEPER_H * o.sprite.scaleY - 2).setDepth(1440);
        if (o.bubble) o.bubble.setPosition(s.x, s.y - KEEPER_H * o.sprite.scaleY - 16);
        return s;
    };
    const ks = place(k, keeperDesign, cx - dd, cy + dd, 1, lean);
    const ps = place(p, partnerDesign, cx + dd, cy - dd, -1, -lean);
    if (G.t === 15) keeperSay(`Goodnight, ${partnerDesign.name} 💕`, 90);
    if (G.t === 70) {
        // The kiss: a little heart pops up between them
        const h = k.scene.add.text((ks.x + ps.x) / 2, ks.y - KEEPER_H * k.sprite.scaleY + 4, '❤️', { fontSize: '16px' }).setOrigin(0.5).setDepth(1449);
        G.hearts.push(h);
        k.scene.tweens.add({ targets: h, y: h.y - 30, alpha: 0, scale: 1.6, duration: 1400, onComplete: () => h.destroy() });
        const h2 = k.scene.add.text((ks.x + ps.x) / 2 - 2, ks.y - KEEPER_H * k.sprite.scaleY + 14, '💋', { fontSize: '11px' }).setOrigin(0.5).setDepth(1449);
        k.scene.tweens.add({ targets: h2, y: h2.y - 14, alpha: 0, duration: 900, delay: 100, onComplete: () => h2.destroy() });
        if (CatSounds.purr) { /* quiet moment: no sound */ }
    }
    if (G.t === 110) partnerSay(`Sweet dreams, ${keeperDesign.name} ❤️`, 90);
    if (k.bubble && --k.bubbleTimer <= 0) { k.bubble.destroy(); k.bubble = null; }
    if (p.bubble && --p.bubbleTimer <= 0) { p.bubble.destroy(); p.bubble = null; }
    if (G.t >= 200) {
        kissedNight = id;
        goodnight = null;
        k.sprite.setAngle(0); p.sprite.setAngle(0);
        k.talkTimer = 200;
        return false;
    }
    return true;
}

// ---------------------------
// Leo cooks for two (owner asked: "Leo gets stuff out of the fridge and
// cooks, and Stella eats it with him; sometimes a burger to share or an omelette")
// ---------------------------
const HOME_DISHES = [
    { name: 'burgers', emoji: '🍔', takes: ['🧀', '🥩'], line: 'Burgers for two coming up! 🍔', eatLine: 'Ooh, burgers! My favourite! 🍔', call: 'Burgers are ready! 🍔 Come and eat!' },
    { name: 'an omelette', emoji: '🍳', takes: ['🥚', '🧀'], line: "I'll make us an omelette! 🍳", eatLine: 'Mmm, a fluffy omelette! 🍳', call: 'Omelette time! 🍳 Come and eat!' },
    // Owner asked: Leo sometimes bakes a pizza for Stella (the oven glows, pizza.js)
    { name: 'pizza', emoji: '🍕', takes: ['🍕', '🧀'], oven: true, line: `I'll bake you a pizza! 🍕❤️`, eatLine: 'Hot pizza! Yum! 🍕', call: 'Pizza for my favourite person! 🍕 Come and eat!' }
];
const HOME_SEAT_K = { x: HOME_X0 + 7.5, y: 7.45 };   // the stools by the little dining table
const HOME_SEAT_P = { x: HOME_X0 + 8.45, y: 6.5 };
let homeMeal = null;    // { dish, phase: 'fridge'|'cook'|'serve'|'ready'|'eating', plates, t }

// Owner asked: when Leo asks what she wants for dinner, whatever she suggests
// (typed in person or texted) he cooks. `dinnerAsked` = when he last asked.
const DINNER_IDEAS = [
    [['spag', 'pasta', 'bolognese', 'carbonara', 'macaroni', 'mac and cheese'], 'pasta', '🍝', ['🍝', '🍅'], false],
    [['lasagne', 'lasagna'], 'lasagne', '🫕', ['🍝', '🧀'], true],
    [['burger'], 'burgers', '🍔', ['🧀', '🥩'], false],
    [['omelet', 'egg'], 'an omelette', '🍳', ['🥚', '🧀'], false],
    [['pizza'], 'pizza', '🍕', ['🍕', '🧀'], true],
    [['curry'], 'a curry', '🍛', ['🍗', '🍚'], false],
    [['rice'], 'rice', '🍚', ['🍚', '🥕'], false],
    [['taco', 'burrito', 'mexican'], 'tacos', '🌮', ['🥩', '🧀'], false],
    [['soup'], 'soup', '🍲', ['🥕', '🥔'], false],
    [['salad'], 'a salad', '🥗', ['🥬', '🍅'], false],
    [['steak'], 'steak', '🥩', ['🥩', '🥔'], false],
    [['fish and chips', 'fish n chips', 'fish'], 'fish and chips', '🐟', ['🐟', '🥔'], true],
    [['chips', 'fries'], 'chips', '🍟', ['🥔', '🧂'], true],
    [['sushi'], 'sushi', '🍣', ['🐟', '🍚'], false],
    [['chicken', 'roast'], 'roast chicken', '🍗', ['🍗', '🥔'], true],
    [['pancake', 'waffle'], 'pancakes', '🥞', ['🥚', '🥛'], false],
    [['sandwich', 'toastie', 'toast'], 'sandwiches', '🥪', ['🍞', '🧀'], false],
    [['noodle', 'ramen', 'stir fry', 'stirfry'], 'noodles', '🍜', ['🍜', '🥕'], false],
    [['sausage', 'hot dog', 'hotdog', 'bangers'], 'sausages', '🌭', ['🌭', '🥔'], false],
    [['cake', 'dessert', 'pudding'], 'a cake', '🎂', ['🥚', '🍫'], true],
    [['potato', 'mash', 'jacket'], 'jacket potatoes', '🥔', ['🥔', '🧀'], true],
    [['cheese'], 'cheese on toast', '🧀', ['🍞', '🧀'], true],
    [['veg', 'vegetable', 'carrot', 'broccoli'], 'veggie stir fry', '🥦', ['🥦', '🥕'], false]
];
let dinnerAsked = 0;
function dinnerWasAsked() { return Date.now() - dinnerAsked < 180000; }
function dishFromText(text) {
    const t = ' ' + String(text).toLowerCase() + ' ';
    for (const [words, name, emoji, takes, oven] of DINNER_IDEAS) {
        if (!words.some(w => t.includes(w))) continue;
        const known = HOME_DISHES.find(d => d.name === name);
        if (known) return known;
        return { name, emoji, takes, oven, line: `${name[0].toUpperCase() + name.slice(1)} coming up! ${emoji}`,
            eatLine: `Mmm, ${name}! Yum! ${emoji}`, call: `${name[0].toUpperCase() + name.slice(1)} is ready! ${emoji} Come and eat!` };
    }
    return null;
}
// He notices when he's asked (partnerSay / his texts)
function noteDinnerQuestion(text) { if (/dinner|tea tonight|to eat|hungry/i.test(text) && text.includes('?')) dinnerAsked = Date.now(); }
// Around tea time he asks once a day
let dinnerAskDay = null;
function maybeAskDinner() {
    const t = minuteOfDay(), day = ymd(today());
    if (dinnerAskDay === day || t < 17 * 60 || t > 18 * 60 + 30 || keeperNight() || homeMeal) return;
    if (partnerWhere() !== 'home' || (typeof argue !== 'undefined' && argue)) return;
    dinnerAskDay = day;
    const k = keeper, here = k && k.room === 'keeperHome' && currentRoomKey === 'keeperHome' && k.sprite.visible;
    if (here) partnerSay(`${keeperDesign.name}, what do you want for dinner? 🍽️ I'll cook!`, 260);
    else { const c = contactById('partner'); if (c) phoneReceive(partner.scene, c, "What do you want for dinner tonight? 🍽️ I'll cook whatever you like!"); }
    dinnerAsked = Date.now();
}

function startHomeCooking(chosen) {
    const p = partner, dish = chosen || HOME_DISHES[Math.floor(Math.random() * HOME_DISHES.length)];
    homeMeal = { dish, phase: 'fridge', plates: [], t: 0 };
    partnerSay(dish.line, 140);
    p.state = 'walk'; p.axis = 'x'; p.target = { ...HOME_FRIDGE_SPOT };
    p.onArrive = () => {
        if (!homeMeal) return;
        // Takes two things out of the fridge
        setFridgeOpen(true);
        if (CatSounds.creak) CatSounds.creak();
        let took = 0;
        for (const f of Phaser.Utils.Array.Shuffle(FRIDGE_FOODS.slice())) if (took < 2 && fridgeStock[f.key] > 0) { fridgeStock[f.key]--; took++; }
        p.face = 1; p.state = 'idle'; p.timer = 9999;
        partnerHold(dish.takes[0]);
        partnerSay(`Let's see… ${dish.takes.join(' ')}`, 90);
        p.scene.time.delayedCall(1300, () => {
            setFridgeOpen(false);
            if (!homeMeal) return;
            homeMeal.phase = 'cook';
            p.state = 'walk'; p.axis = 'x'; p.target = { x: HOME_X0 + 3.45, y: 1.3 };
            p.onArrive = () => {
                if (!homeMeal) return;
                p.state = 'job'; p.timer = 420; p.face = 1;
                const oven = homeMeal.dish.oven;
                p.job = { frame: oven ? 'crouch' : 'stand', puff: '♨️', at: { x: HOME_X0 + 3.45, y: 0.4 }, atZ: oven ? 14 : 30, doneLine: oven ? 'Ding! 🍕 Pizza\'s ready!' : 'Smells amazing! 😋',
                    done: () => { if (oven && CatSounds.bell) CatSounds.bell(0.7); serveHomeMeal(); } };
                partnerHold(oven ? '🍕' : '🍳');
                partnerSay(oven ? 'Into the oven it goes! 🍕🔥' : 'Sizzle sizzle… ♨️', 110);
                if (oven) p.scene.time.delayedCall(700, () => { if (p.job) partnerHold(null); });
                if (oven && typeof ovenGlow === 'function') ovenGlow(false);   // makes sure the oven light is set up (pizza.js)
            };
        });
    };
}

function serveHomeMeal() {
    const p = partner;
    if (!homeMeal) return;
    homeMeal.phase = 'serve';
    partnerHold(homeMeal.dish.emoji);
    p.state = 'walk'; p.axis = 'y'; p.target = { ...HOME_SEAT_P };
    p.onArrive = () => {
        if (!homeMeal) return;
        partnerHold(null);
        // Two plates on the table
        for (const [x, y] of [[HOME_X0 + 7.35, 6.75], [HOME_X0 + 7.75, 6.4]]) {
            const s = bunnyScreen(x, y);
            const plate = p.scene.add.ellipse(s.x, s.y - 22, 16, 7, 0xf4f1ea).setStrokeStyle(1, 0x2e2b27).setDepth(50 + HOME_X0 + 7.5 + 6.5 + 0.1);
            const food = p.scene.add.text(s.x, s.y - 22, homeMeal.dish.emoji, { fontSize: '11px' }).setOrigin(0.5, 0.8).setDepth(50 + HOME_X0 + 7.5 + 6.5 + 0.2);
            homeMeal.plates.push(plate, food);
        }
        homeMeal.phase = 'ready'; homeMeal.t = 0;
        p.state = 'idle'; p.timer = 60; p.face = -1;
        partnerSay(`${keeperDesign.name}! ${homeMeal.dish.call}`, 160);
        if (typeof addTask === 'function') addTask(p.scene, { key: 'meal', room: 'keeperHome', x: HOME_SEAT_K.x, y: HOME_SEAT_K.y, noJob: true,
            text: `${homeMeal.dish.emoji} Eat ${homeMeal.dish.name} with ${partnerDesign.name}`, valid: () => !!homeMeal });
    };
}

function endHomeMeal() {
    if (!homeMeal) return;
    homeMeal.plates.forEach(o => o.destroy());
    homeMeal = null;
    if (typeof tasks !== 'undefined') { const t = tasks.find(o => o.key === 'meal'); if (t) removeTask(t); }
}

// Called every frame while the partner is at home and you're watching
function updateHomeMeal() {
    const M = homeMeal, p = partner, k = keeper;
    if (!M) return;
    if (keeperNight()) { endHomeMeal(); return; }
    if (M.phase === 'ready') {
        M.t++;
        // Waits by the table, calling now and then
        if (p.state === 'idle') { p.timer = 60; p.face = -1; }
        if (M.by !== 'k' && M.t % 900 === 0) partnerSay(['The food is getting cold! 🥶', `${keeperDesign.name}, dinner! 🍽️`, "I'll eat yours too if you don't come! 😋"][Math.floor(Math.random() * 3)], 130);
        const kHere = keeperIn('keeperHome') && k.sprite.visible && !k.asleep && k.state !== 'job';
        if (!kHere) return;
        // On autopilot she comes by herself; when you steer her, walk her to the stool
        if (!(k.player > 0) && k.state !== 'walk' && k.state !== 'eat') { k.state = 'walk'; k.axis = 'y'; k.target = { ...HOME_SEAT_K }; k.onArrive = null; }
        if (Math.abs(k.gx - HOME_SEAT_K.x) < 0.6 && Math.abs(k.gy - HOME_SEAT_K.y) < 0.6 && Math.abs(p.gx - HOME_SEAT_P.x) < 0.3 && Math.abs(p.gy - HOME_SEAT_P.y) < 0.3) {
            M.phase = 'eating';
            const t = tasks && tasks.find(o => o.key === 'meal'); if (t) removeTask(t);
            k.gx = HOME_SEAT_K.x; k.gy = HOME_SEAT_K.y; k.face = 1; k.onArrive = null;
            keeperHold({ emoji: M.dish.emoji }); k.state = 'eat'; k.timer = 380;
            keeperSay(M.dish.eatLine || 'Yum! 😋', 120);
            M.plates[1].setVisible(false); M.plates[3].setVisible(false);
            p.state = 'job'; p.timer = 380; p.face = -1;
            p.job = { frame: 'stand', doneLine: 'Yum! 😋' };
            partnerHold(M.dish.emoji);
        }
    } else if (M.phase === 'eating') {
        if (p.state === 'job' && p.timer > 0) p.talkTimer = Math.max(p.talkTimer, 200);
        if (k.state !== 'eat' && p.state !== 'job') {
            if (M.by === 'k') {     // she cooked (stellamenu.js)
                partnerSay(`Thanks, ${keeperDesign.name}! You're the best cook ❤️`, 130);
                p.scene.time.delayedCall(900, () => keeperSay('Glad you liked it! 😊', 110));
            } else {
                partnerSay('Glad you liked it! ❤️', 110);
                p.scene.time.delayedCall(900, () => keeperSay(`Thanks, ${partnerDesign.name}! That was delicious ❤️`, 130));
            }
            const s = bunnyScreen(HOME_X0 + 7.9, 7);
            for (let n = 0; n < 3; n++) {
                const h = p.scene.add.text(s.x + (n - 1) * 12, s.y - 70, '❤️', { fontSize: '12px' }).setOrigin(0.5).setDepth(1449).setAlpha(0);
                p.scene.tweens.add({ targets: h, y: h.y - 24, alpha: { from: 1, to: 0 }, duration: 1300, delay: n * 250, onComplete: () => h.destroy() });
            }
            k.hunger = 0;
            endHomeMeal();
        }
    }
}
