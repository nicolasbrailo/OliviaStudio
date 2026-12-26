// ===========================
// CALENDAR, CELEBRATIONS AND HOLIDAYS AWAY
// ===========================
// Owner asked: "make Stella a calendar and make her celebrate everything and
// go on vacation for example at Christmas, and celebrate her birthday (6 Aug)
// and Leo's birthday (1 Jan) by going on vacation".
// - The game has a real date: each visit starts on today's real date, then one
//   day per game day while you play (a reload goes back to the real date).
//   The clock shows it ("Tue 22 Dec").
// - 📅 button (bottom right): a month calendar with the special days.
// - Special days (`calendarEvents`): Christmas Eve/Day, New Year's Eve
//   (fireworks at night), New Year's Day, Valentine's Day, Easter (egg hunt in
//   the cats' garden), Halloween, the keeper's birthday (6 Aug) and the
//   partner's (1 Jan). At 07:00 a banner, texts from family and friends,
//   presents/coins. Decorations go up by themselves for the season
//   (decor.js themes) when the season changes.
// - Holidays away on Christmas Day, 1 Jan (Leo's birthday) and 6 Aug (the
//   keeper's birthday): at 08:00 both fly from the airport to ROOMS.holiday
//   (Snowy Mountains or Sunny Beach, one room redrawn per trip) until 19:30.
//   The staff (staff.js) look after the animals meanwhile.

const CAL_KEY = 'giveAHomeRehome.calendar';
const KEEPER_BIRTHDAY = [8, 6], PARTNER_BIRTHDAY = [1, 1];     // [month, day]
const HOLIDAY_SPOTS = { snow: 'Snowy Mountains', beach: 'Sunny Beach', honeymoon: 'Honeymoon Island' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

let calendar = null;      // { start: 'YYYY-MM-DD' (date of game day 0), done: {key: true}, season }
let holiday = null;       // { kind: 'snow'|'beach', phase: 'away'|'over', leo, objs }
let calPanel = null, calButton = null;
let eggHunt = [];

function ymd(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function parseYmd(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); }
function addDays(d, n) { const o = new Date(d); o.setDate(o.getDate() + n); return o; }

function loadCalendar() {
    try { calendar = JSON.parse(localStorage.getItem(CAL_KEY)); } catch (e) { calendar = null; }
    if (!calendar) calendar = { done: {}, season: undefined };
    // Every visit starts on the real date (owner: a reload had carried on from the
    // game's own date, a day ahead); game days still go by while you play
    calendar.start = ymd(new Date());
    calendar.done = calendar.done || {};
}
function saveCalendar() {
    // The next visit starts on the date we're on now
    const save = { start: ymd(today()), done: calendar.done, season: calendar.season };
    try { localStorage.setItem(CAL_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
}

function gameDay() { return Math.floor(gameMinutes / 1440); }
function today() { return addDays(parseYmd(calendar.start), gameDay()); }
function dateLabel(d = today()) { return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; }

// Easter Sunday (Gregorian computus)
function easterOf(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day, 12);
}

function kName() { return keeperDesign ? keeperDesign.name : 'Stella'; }
function pName() { return typeof partnerDesign !== 'undefined' && partnerDesign ? partnerDesign.name : 'Leo'; }
function hasPartner() { return typeof partnerActive === 'function' && partnerActive(); }

// The special days on a date
function calendarEvents(d) {
    const m = d.getMonth() + 1, day = d.getDate(), ev = [];
    const is = (mm, dd) => m === mm && day === dd;
    if (is(12, 24)) ev.push({ key: 'xmasEve', emoji: '🎄', name: 'Christmas Eve' });
    if (is(12, 25)) ev.push({ key: 'xmas', emoji: '🎅', name: 'Christmas Day', trip: 'snow' });
    if (is(12, 31)) ev.push({ key: 'nye', emoji: '🎆', name: "New Year's Eve" });
    if (is(1, 1)) ev.push({ key: 'newYear', emoji: '🎉', name: "New Year's Day" });
    if (is(...PARTNER_BIRTHDAY) && hasPartner()) ev.push({ key: 'pBday', emoji: '🎂', name: `${pName()}'s birthday`, trip: 'snow' });
    if (is(2, 14)) ev.push({ key: 'valentine', emoji: '💝', name: "Valentine's Day" });
    const e = easterOf(d.getFullYear());
    if (m === e.getMonth() + 1 && day === e.getDate()) ev.push({ key: 'easter', emoji: '🐣', name: 'Easter Sunday' });
    if (is(10, 31)) ev.push({ key: 'halloween', emoji: '🎃', name: 'Halloween' });
    if (is(4, 1)) ev.push({ key: 'aprilFools', emoji: '🤡', name: "April Fools' Day" });          // owner asked
    if (is(4, 10) && typeof story !== 'undefined' && story && story.baby) ev.push({ key: 'babyBday', emoji: '🎂', name: `${story.baby.name}'s birthday` });   // owner asked: the baby's birthday is 10 April
    if (is(...KEEPER_BIRTHDAY)) ev.push({ key: 'kBday', emoji: '🎂', name: `${kName()}'s birthday`, trip: 'beach' });
    return ev;
}
function tripOn(d) {
    // The day after the wedding: the honeymoon (owner asked; wedding.js)
    if (typeof story !== 'undefined' && story && story.married && partnerDesign && ymd(d) === ymd(addDays(parseYmd(story.married), 1))) return 'honeymoon';
    const e = calendarEvents(d).find(o => o.trip); return e && partnerDesign ? e.trip : null;
}   // no holidays until you've met Leo (story.js)

// Which decorations belong to this date (null = none)
function seasonOf(d) {
    const m = d.getMonth() + 1, day = d.getDate();
    if (m === 12 || (m === 1 && day <= 6)) return 'christmas';
    if (m === 10) return 'halloween';
    if (m === 2 && day <= 14) return 'valentine';
    const e = easterOf(d.getFullYear()), diff = Math.round((d - e) / 86400000);
    if (diff >= -14 && diff <= 1) return 'easter';
    return null;
}

// ---------- texts and banners ----------
const CAL_TEXTS = {
    xmasEve: { mum: 'Christmas Eve!! 🎄 Leave a carrot out for the reindeer 🥕', gran: 'Merry Christmas Eve dear, I knitted you something 🧶', mia: 'IT\'S CHRISTMAS EVE 🎄🎄 movie night?' },
    xmas: { mum: 'MERRY CHRISTMAS sweetheart!! 🎄❤️', dad: 'Merry Christmas kiddo! 🎅 Did Santa come?', gran: 'Merry Christmas my darling 🎄 there\'s money in your card 💷', mia: 'MERRY CHRISTMAS BESTIE 🎁💖', jay: 'Merry Christmas! 🎅⚽' },
    nye: { mia: 'Last day of the year!! 🎆 Fireworks tonight!', jay: 'Happy New Year\'s Eve! 🥳', mum: 'Don\'t stay up too late! 😄🎆' },
    newYear: { mum: 'Happy New Year sweetie! 🎉❤️', dad: 'Happy New Year! New year, same jokes 😆', mia: 'HAPPY NEW YEAR 🎉🥳', gran: 'Happy New Year dear 🎉' },
    pBday: { mum: () => `Tell ${pName()} happy birthday from us! 🎂`, mia: () => `Happy birthday to ${pName()}!! 🎉🎂` },
    valentine: { mum: 'Happy Valentine\'s Day! 💝 Love you!', mia: 'Happy Galentine\'s 💖 love youuu', gran: 'A little Valentine for my favourite grandchild 💌' },
    easter: { mum: 'Happy Easter!! 🐣 Don\'t eat all the chocolate at once 🍫', gran: 'Happy Easter dear 🐰 I hid eggs in your garden!', jay: 'Happy Easter! 🥚' },
    halloween: { mia: 'HAPPY HALLOWEEN 🎃👻 what are you dressing up as?', jay: 'Boo! 👻 Happy Halloween', dad: 'Happy Halloween! 🎃 Save me some sweets 🍬' },
    aprilFools: { mum: 'Your dad dyed his hair PINK! 🩷 …April Fools! 😂', dad: 'I bought a pet giraffe 🦒 It\'s in the garden! …April Fools! 🤪', mia: 'OMG the café is giving away free cake FOREVER 🍰😱 …APRIL FOOLS 😂😂', jay: 'Your car got painted with spots 🚗🐆 …just kidding, April Fools! 😆' },
    babyBday: { mum: () => `Happy birthday little ${story.baby.name}! 🎂 Grandma loves you SO much 💕`, gran: () => `Happy birthday to my precious ${story.baby.name} 🎂🧸 I knitted you a bear!`, mia: () => `HAPPY BIRTHDAY ${story.baby.name.toUpperCase()}!!! 🎂🎈 Auntie Mia is coming to the party 🥳`, dad: () => `Happy birthday ${story.baby.name}! 🎂 Look how big you're getting! 😊` },
    kBday: { mum: () => `HAPPY BIRTHDAY ${kName().toUpperCase()}!! 🎂🎉 We love you so much ❤️`, dad: 'Happy birthday kiddo! 🎂 Have the best day!', gran: 'Happy birthday my darling 🎂 there\'s a little something in your card 💷', mia: 'HAPPY BIRTHDAY BESTIEEEE 🎂🎉💖🥳', jay: 'Happy birthday!! 🎉🎂' }
};
const CAL_BANNERS = {
    xmasEve: "🎄 It's Christmas Eve! 🎄", xmas: '🎅 Merry Christmas! 🎄', nye: "🎆 New Year's Eve! Fireworks tonight 🎆",
    newYear: '🎉 Happy New Year! 🎉', valentine: "💝 Happy Valentine's Day! 💝", easter: '🐣 Happy Easter! Egg hunt in the cats\' garden 🥚',
    halloween: '🎃 Happy Halloween! 👻', aprilFools: "🤡 April Fools' Day! Watch out for pranks! 😜 (try the 🤡 costume!)"
};
const CAL_KEEPER_LINES = {
    xmasEve: 'Christmas Eve! I\'m so excited! 🎄', xmas: 'Merry Christmas, everyone! 🎄', nye: 'Last day of the year! 🎆', newYear: 'Happy New Year! 🎉',
    valentine: 'Happy Valentine\'s Day! 💝', easter: 'Happy Easter! 🐣', halloween: 'Boo! Happy Halloween! 🎃',
    kBday: 'It\'s my birthday!! 🎂🥳', pBday: () => `Happy birthday, ${pName()}! 🎂`,
    aprilFools: 'Hehe… it\'s April Fools\' Day! 🤡', babyBday: () => `Happy birthday, ${story.baby.name}! 🎂👶💕`
};

function calBanner(scene, text, colour = '#d85a8a') {
    const b = scene.add.text(400, 165, text, { fontSize: '17px', color: '#ffffff', backgroundColor: colour, padding: { x: 10, y: 6 } })
        .setOrigin(0.5).setScrollFactor(0).setDepth(1965);
    scene.tweens.add({ targets: b, alpha: 0, delay: 5000, duration: 900, onComplete: () => b.destroy() });
    // Confetti
    const bits = ['🎉', '✨', '🎊', '⭐', '💖'];
    for (let i = 0; i < 18; i++) {
        const c = scene.add.text(100 + Math.random() * 600, 120 + Math.random() * 40, bits[i % bits.length], { fontSize: '14px' })
            .setOrigin(0.5).setScrollFactor(0).setDepth(1964);
        scene.tweens.add({ targets: c, y: c.y + 220 + Math.random() * 200, x: c.x + (Math.random() - 0.5) * 120, angle: 360, alpha: 0,
            duration: 2600 + Math.random() * 1500, delay: Math.random() * 600, onComplete: () => c.destroy() });
    }
}

function celebrate(scene, ev) {
    const val = v => typeof v === 'function' ? v() : v;
    const banner = ev.key === 'babyBday' ? `🎂 Happy Birthday, ${story.baby.name}! 🎈👶🎉` : ev.key === 'kBday' ? `🎂 Happy Birthday, ${kName()}! 🎈🎉` : ev.key === 'pBday' ? `🎂 Happy Birthday, ${pName()}! 🎈🎉` : CAL_BANNERS[ev.key];
    calBanner(scene, banner, ev.key === 'aprilFools' ? '#e8a82a' : ev.key === 'babyBday' ? '#7ab8e8' : ev.key === 'halloween' ? '#d8742a' : ev.key.includes('xmas') ? '#3a9a5a' : '#d85a8a');
    if (CatSounds.bell) CatSounds.bell();
    if (keeper && keeper.sprite.visible && !keeper.asleep) { keeperSay(val(CAL_KEEPER_LINES[ev.key]), 200); keeper.state = 'jump'; keeper.timer = 70; keeper.jumpT = 0; }
    // Texts from family and friends, one after another
    const texts = CAL_TEXTS[ev.key] || {};
    Object.entries(texts).forEach(([id, t], i) => scene.time.delayedCall(2500 + i * 2200, () => {
        const c = contactById(id);
        if (c) phoneReceive(scene, c, val(t));
    }));
    // Presents
    const gift = (delay, from, coins, emoji) => scene.time.delayedCall(delay, () => {
        addCoins(scene, coins, 400, 220);
        const g = scene.add.text(400, 205, `${emoji} ${from}: +${coins} coins`, { fontSize: '13px', color: '#2e2b27', backgroundColor: '#fff6a8', padding: { x: 6, y: 3 } })
            .setOrigin(0.5).setScrollFactor(0).setDepth(1965);
        scene.tweens.add({ targets: g, alpha: 0, y: 190, delay: 2500, duration: 700, onComplete: () => g.destroy() });
    });
    if (ev.key === 'xmas') { gift(4000, 'Presents under the tree', 25, '🎁'); gift(9000, "Grandma's card", 10, '💌'); }
    if (ev.key === 'kBday') { gift(4000, `${hasPartner() ? pName() : 'Mum and Dad'}'s present`, 20, '🎁'); gift(9000, "Grandma's card", 10, '💌'); }
    if (ev.key === 'pBday' && hasPartner()) scene.time.delayedCall(4000, () => { if (typeof partnerSay === 'function') partnerSay('Best birthday ever! 🥳', 150); });
    if (ev.key === 'valentine' && hasPartner()) scene.time.delayedCall(3000, () => {
        const c = contactById('partner');
        if (c) phoneReceive(scene, c, pick(['Happy Valentine\'s Day my love 💝 Flowers are on the table 💐', 'Roses are red, violets are blue… happy Valentine\'s 💕']));
    });
    if (ev.key === 'easter') startEggHunt(scene);
    if (ev.key === 'babyBday') {
        story.baby.age = (story.baby.age || 0) + 1; saveStory();      // a year older (baby.js)
        if (typeof showBabyThings === 'function') showBabyThings();
        if (story.baby.age >= 4 && typeof startBabyParty === 'function') scene.time.delayedCall(6000, () => startBabyParty(scene));   // owner asked: a party from 4
        else gift(5000, `Presents for ${story.baby.name}`, 15, '🎁');
    }
    if (ev.key === 'aprilFools' && hasPartner()) scene.time.delayedCall(6000, () => { const c = contactById('partner'); if (c) phoneReceive(scene, c, pick(['There\'s a spider in your hair!! 🕷️ …April Fools! 😂', 'I put salt in the sugar bowl 🧂 …or did I? April Fools! 😜', 'Elly says you have to work all night!! …April Fools! 🤪'])); });
    // A holiday tomorrow? A reminder tonight
}

// ---------- Easter egg hunt ----------
function startEggHunt(scene) {
    const G = ROOMS.garden;
    for (let i = 0; i < 6; i++) {
        const s = randomSpotIn(G), p = bunnyScreen(s.x + Math.random() * 0.6, s.y + Math.random() * 0.6);
        const egg = scene.add.text(p.x, p.y, pick(['🥚', '🪺', '🍫']), { fontSize: '14px' }).setOrigin(0.5, 1).setDepth(48 + s.x + s.y).setInteractive({ useHandCursor: true });
        egg.on('pointerdown', () => {
            addCoins(scene, 2, egg.x, egg.y - 20);
            eggHunt = eggHunt.filter(e => e !== egg);
            scene.tweens.add({ targets: egg, y: egg.y - 30, alpha: 0, duration: 500, onComplete: () => egg.destroy() });
            if (!eggHunt.length) calBanner(scene, '🐣 You found all the eggs! 🐣', '#e8a83a');
        });
        eggHunt.push(egg);
    }
}

// ---------- New Year's Eve fireworks (21:00-22:00, in the sky outdoors) ----------
function updateFireworks(scene) {
    const ev = calendarEvents(today());
    const t = minuteOfDay();
    if (!ev.some(e => e.key === 'nye') || t < 21 * 60 || t >= 22 * 60) return;
    if (!ROOMS[currentRoomKey].outdoor || Math.random() > 0.03) return;
    const x = 120 + Math.random() * 560, y = 110 + Math.random() * 90;
    const col = pick([0xff5a5a, 0xffd84a, 0x5ad8ff, 0xd85aff, 0x7aff7a, 0xffffff]);
    const g = scene.add.graphics().setScrollFactor(0).setDepth(990);
    const n = 14, start = scene.time.now;
    scene.tweens.addCounter({ from: 0, to: 1, duration: 1200, onUpdate: tw => {
        const v = tw.getValue();
        g.clear();
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2, r = 8 + v * 46;
            g.fillStyle(col, 1 - v);
            g.fillCircle(x + Math.cos(a) * r, y + Math.sin(a) * r + v * v * 18, 2.5);
        }
    }, onComplete: () => g.destroy() });
    if (CatSounds.thump && Math.random() < 0.5) CatSounds.thump();
}

// ---------- holiday away ----------
function holidayActive() { return !!(holiday && holiday.phase === 'away'); }

function startHoliday(scene, kind) {
    holiday = { kind, phase: 'away', objs: [] };
    drawHolidayRoom(scene, kind);
    if (typeof packedForTrip === 'function') packedForTrip(scene, kind);   // did they pack? (packing.js)
    const place = HOLIDAY_SPOTS[kind];
    if (kind === 'honeymoon') calBanner(scene, `💕 ${kName()} and ${pName()} fly off on their honeymoon to ${place}! 🏝️`, '#e8509a');
    else calBanner(scene, `✈️ ${kName()}${hasPartner() ? ' and ' + pName() : ''} fly off to the ${place}! ${kind === 'snow' ? '🏔️' : '🏖️'}`, '#3a7ad8');
    // The staff look after the animals
    if (typeof staff !== 'undefined' && staff) scene.time.delayedCall(3000, () => {
        const b = scene.add.text(400, 205, '👷 Rosa, Sam and Nadia look after the animals today', { fontSize: '12px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 6, y: 3 } })
            .setOrigin(0.5).setScrollFactor(0).setDepth(1965);
        scene.tweens.add({ targets: b, alpha: 0, delay: 3000, duration: 700, onComplete: () => b.destroy() });
    });
    // The keeper (and you, if you're steering her) go along
    if (keeper) {
        keeperHold(null);
        keeperEnter('holiday', 'airport');
        if (keeper.player > 0 || (typeof eyesOn !== 'undefined' && eyesOn)) goToRoom(scene, 'holiday');
    }
}

function endHoliday(scene, early) {
    if (!holidayActive()) return;
    holiday.phase = 'over';
    if (holiday.leo) { holiday.leo.sprite.destroy(); if (holiday.leo.bubble) holiday.leo.bubble.destroy(); holiday.leoTag.destroy(); holiday.leo = null; }
    calBanner(scene, early ? '🏠 Home early from the holiday!' : holiday.kind === 'honeymoon' ? '🏠 Home from the honeymoon! The best trip ever 💕' : `🏠 Home from the ${HOLIDAY_SPOTS[holiday.kind]}! What a day ✈️`, holiday.kind === 'honeymoon' ? '#e8509a' : '#3a7ad8');
    if (keeper) {
        keeper.room = currentRoomKey === 'holiday' ? 'airport' : currentRoomKey;
        if (currentRoomKey === 'holiday') goToRoom(scene, 'airport');
        else keeperEnter(currentRoomKey, null);
        keeper.sprite.setVisible(true); keeper.tag.setVisible(true);
    }
}

// The keeper is only seen in the holiday room while away (keeper.js)
function holidayHide(k) {
    if (!holidayActive()) return false;
    if (currentRoomKey === 'holiday') {
        if (k.room !== 'holiday') { k.room = 'holiday'; keeperEnter('holiday', 'airport'); }
        k.sprite.setVisible(true); k.tag.setVisible(true);
        return false;
    }
    k.room = 'holiday';
    k.sprite.setVisible(false); k.tag.setVisible(false);
    if (k.bubble) { k.bubble.destroy(); k.bubble = null; }
    if (k.foodText) k.foodText.setVisible(false);
    return true;
}

// Scenery: one room, drawn for the trip
function drawHolidayRoom(scene, kind) {
    const R = ROOMS.holiday, X = R.x0, objs = holiday.objs;
    if (R.titleText) R.titleText.setText(HOLIDAY_SPOTS[kind]);
    if (holidayScenery) holidayScenery.forEach(o => o.destroy());
    holidayScenery = [];
    const keep = o => { holidayScenery.push(o); return o; };
    const g = keep(scene.add.graphics().setDepth(0.5));        // ground
    const w = keep(scene.add.graphics().setDepth(10.5));       // backdrop on the walls
    const tile = (x, y, c) => { const p = bunnyScreen(x, y); g.fillStyle(c, 1); g.fillPoints([{ x: p.x, y: p.y - 16 }, { x: p.x + 32, y: p.y }, { x: p.x, y: p.y + 16 }, { x: p.x - 32, y: p.y }], true); };
    for (let x = X; x < X + R.w; x++) for (let y = 0; y < R.h; y++) {
        if (kind === 'snow') tile(x, y, (x + y) % 2 ? 0xf4f8fc : 0xe8f0f8);
        else tile(x, y, y < 2 ? ((x + y) % 2 ? 0x3aa8d8 : 0x48b4e0) : y < 3 ? 0xf4ecd0 : ((x + y) % 2 ? 0xf0dca0 : 0xe8d494));
    }
    if (kind === 'snow') {
        // Mountains on the back wall, pines on the left
        for (const [t, h, c] of [[X + 1, 150, 0x8a9ab8], [X + 5, 190, 0x7a8aa8], [X + 10, 170, 0x8a9ab8], [X + 14, 140, 0x9aaac8]]) {
            const a = wallPt(R, 'back', t - 3, 0), b = wallPt(R, 'back', t, h), c2 = wallPt(R, 'back', t + 3, 0);
            w.fillStyle(c, 1); w.fillTriangle(a.x, a.y, b.x, b.y, c2.x, c2.y);
            const s1 = wallPt(R, 'back', t - 1, h * 0.66), s2 = wallPt(R, 'back', t + 1, h * 0.66);
            w.fillStyle(0xffffff, 1); w.fillTriangle(s1.x, s1.y, b.x, b.y, s2.x, s2.y);
        }
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, -4, 22, 0xf4f8fc);
        wallQuad(w, R, 'left', -0.5, R.h - 0.5, -4, 22, 0xf4f8fc);
        // Log cabin with a smoking chimney
        drawIsoBox(g, X + 11.5, 1.6, 1.6, 1.1, 52, { top: 0xffffff, left: 0x8a5a34, right: 0x7a4a2a });
        const door = bunnyScreen(X + 11.9, 2.7); g.fillStyle(0x4a2a1a, 1); g.fillRect(door.x - 7, door.y - 30, 12, 28);
        const win = bunnyScreen(X + 10.7, 2.7); g.fillStyle(0xffd86a, 1); g.fillRect(win.x - 6, win.y - 34, 11, 10);
        holiday.smoke = bunnyScreen(X + 12.4, 1.0);
        for (const [x, y] of [[X + 2, 2], [X + 1.5, 6], [X + 3, 9.5], [X + 14, 6], [X + 13.5, 9.8], [X + 7, 1.2]]) drawPine(g, x, y);
        // A sledge; the snowman, ski lift and piste are in snowfun.js
        drawIsoBox(g, X + 9, 8, 0.7, 0.3, 5, { top: 0xd8443a, left: 0xa8342a, right: 0xb83a2e });
        if (typeof drawSnowFun === 'function') drawSnowFun(scene, keep);
        g.setDepth(0.5);
        // Falling snow
        holiday.flakes = [];
        for (let i = 0; i < 60; i++) {
            const f = keep(scene.add.text(0, 0, '•', { fontSize: (6 + Math.random() * 6) + 'px', color: '#ffffff' }).setDepth(1300));
            f.base = { x: Math.random(), y: Math.random(), sp: 0.4 + Math.random() * 0.6 };
            holiday.flakes.push(f);
        }
    } else {
        // Sea and sky on the back wall, palms, a parasol, towels, a sandcastle
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, -4, 40, 0x3aa8d8);
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 36, 42, 0x7ad0f0);
        wallQuad(w, R, 'left', -0.5, R.h - 0.5, -4, 14, 0xf0dca0);
        const sun = wallPt(R, 'back', X + 12, 170); w.fillStyle(0xffd84a, 1); w.fillCircle(sun.x, sun.y, 20); w.fillStyle(0xffe88a, 0.4); w.fillCircle(sun.x, sun.y, 28);
        const boat = wallPt(R, 'back', X + 4, 44); w.fillStyle(0xffffff, 1); w.fillTriangle(boat.x, boat.y - 26, boat.x, boat.y - 4, boat.x + 16, boat.y - 6); w.fillStyle(0xd8443a, 1); w.fillRect(boat.x - 12, boat.y - 4, 26, 5);
        for (const [x, y] of [[X + 2, 4], [X + 1.5, 9], [X + 14, 5], [X + 13.5, 10]]) drawPalm(g, x, y);
        // Parasol + towels
        const pp = bunnyScreen(X + 7, 5.5);
        g.lineStyle(2, 0x8a6a4a, 1); g.lineBetween(pp.x, pp.y, pp.x, pp.y - 46);
        g.fillStyle(0xe85a5a, 1); g.fillEllipse(pp.x, pp.y - 46, 64, 22); g.fillStyle(0xffffff, 1); g.fillEllipse(pp.x, pp.y - 48, 30, 10);
        drawIsoBox(g, X + 6, 6.5, 0.45, 0.9, 1, { top: 0x5a8ad8, left: 0x4a7ac8, right: 0x4a7ac8 });
        drawIsoBox(g, X + 7.2, 6.5, 0.45, 0.9, 1, { top: 0xe87ab8, left: 0xd86aa8, right: 0xd86aa8 });
        const sc = bunnyScreen(X + 10, 8);
        g.fillStyle(0xd8b870, 1); g.fillRect(sc.x - 14, sc.y - 14, 28, 14); g.fillRect(sc.x - 16, sc.y - 24, 8, 12); g.fillRect(sc.x + 8, sc.y - 24, 8, 12); g.fillRect(sc.x - 5, sc.y - 30, 10, 18);
        g.fillStyle(0xd8443a, 1); g.fillTriangle(sc.x, sc.y - 40, sc.x, sc.y - 32, sc.x + 7, sc.y - 36);
        const ball = keep(scene.add.text(bunnyScreen(X + 9, 4).x, bunnyScreen(X + 9, 4).y, '🏐', { fontSize: '14px' }).setOrigin(0.5, 1).setDepth(60));
        holiday.waves = keep(scene.add.graphics().setDepth(0.6));
    }
    // Honeymoon Island: a pink sunset, a heart arch, a "Just Married" sign, a hut, drinks, hearts
    if (kind === 'honeymoon') {
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 42, 200, 0xf8b0c8);
        wallQuad(w, R, 'back', X - 0.5, X + R.w - 0.5, 42, 70, 0xffc890);
        const sun = wallPt(R, 'back', X + 8, 56); w.fillStyle(0xff8a5a, 1); w.fillCircle(sun.x, sun.y, 22); w.fillStyle(0xffb07a, 0.5); w.fillCircle(sun.x, sun.y, 32);
        const em = (e, x, y, size, d) => { const p = bunnyScreen(x, y); return keep(scene.add.text(p.x, p.y, e, { fontSize: size + 'px' }).setOrigin(0.5, 1).setDepth(d || 50 + x + y)); };
        em('🛖', X + 11.6, 2.4, 46); em('🌺', X + 10.4, 3, 16); em('🌺', X + 12.8, 3.2, 16);
        em('🍹', X + 6.2, 6.3, 14); em('🍹', X + 7.3, 6.3, 14); em('🥥', X + 8.2, 6.6, 13);
        em('💖', X + 4, 3, 40); em('🌸', X + 3.4, 3.1, 14); em('🌸', X + 4.6, 3.1, 14);
        const sign = bunnyScreen(X + 3, 9);
        keep(scene.add.text(sign.x, sign.y - 30, '💕 Just Married! 💕', { fontSize: '12px', color: '#ffffff', backgroundColor: '#e8509a', padding: { x: 5, y: 3 }, fontStyle: 'bold' }).setOrigin(0.5).setDepth(50 + X + 12));
        g.fillStyle(0x8a6a4a, 1); g.fillRect(sign.x - 2, sign.y - 22, 4, 22);
        holiday.honeyHearts = true;
    }
    // The partner comes along
    if (hasPartner()) {
        const path = kind === 'snow'
            ? [{ x: X + 5, y: 4 }, { x: X + 5, y: 5, wait: 300 }, { x: X + 8, y: 7 }, { x: X + 8.4, y: 8, wait: 240, pose: KEEPER_FRAMES.crouch }, { x: X + 11, y: 4.2, wait: 300 }]
            : [{ x: X + 6.5, y: 7.2 }, { x: X + 6.5, y: 7.4, wait: 500, pose: KEEPER_FRAMES.crouch }, { x: X + 9, y: 3.2, wait: 300 }, { x: X + 10.6, y: 7.5, wait: 250, pose: KEEPER_FRAMES.crouch }, { x: X + 8, y: 5, wait: 200 }];
        const lines = kind === 'honeymoon' ? ['I love you, my ' + (keeperDesign && keeperDesign.sex === 'Male' ? 'husband' : 'wife') + '! 💕', 'Best honeymoon ever! 🏝️', 'Look at the sunset! 🌅', 'Want a coconut drink? 🥥', 'Just married! 💍😍']
            : kind === 'snow' ? ['Snowball fight! ❄️', 'Brrr! ❄️', 'Hot chocolate later? ☕', 'Best holiday ever! 🏔️', 'Look at the mountains! 😍']
            : ['The sea is so warm! 🌊', 'Sun cream! ☀️', 'Ice cream time? 🍦', 'This is the life 😎', 'Want to build a sandcastle? 🏰'];
        holiday.leo = new TownPerson(scene, 'holiday', path, { texture: 'partnerTex', speed: 0.028, lines });
        holiday.leoTag = scene.add.text(0, 0, pName(), { fontSize: '10px', color: '#ffffff', backgroundColor: '#e87ab8cc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    }
}
let holidayScenery = null;

function drawPine(g, x, y) {
    const p = bunnyScreen(x, y);
    g.fillStyle(0x6a4a2a, 1); g.fillRect(p.x - 3, p.y - 10, 6, 10);
    for (let i = 0; i < 3; i++) {
        const w = 22 - i * 5, top = p.y - 18 - i * 14;
        g.fillStyle(0x2a6a4a, 1); g.fillTriangle(p.x - w, top + 14, p.x, top - 10, p.x + w, top + 14);
        g.fillStyle(0xffffff, 1); g.fillTriangle(p.x - w * 0.5, top - 2, p.x, top - 10, p.x + w * 0.5, top - 2);
    }
}
function drawPalm(g, x, y) {
    const p = bunnyScreen(x, y);
    g.lineStyle(5, 0x9a7a4a, 1);
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + 4, p.y - 30); g.lineTo(p.x + 2, p.y - 60); g.strokePath();
    g.fillStyle(0x3a9a4a, 1);
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        g.fillEllipse(p.x + 2 + Math.cos(a) * 16, p.y - 60 + Math.sin(a) * 6, 30, 8);
    }
    g.fillStyle(0x6a4a2a, 1); g.fillCircle(p.x, p.y - 56, 3); g.fillCircle(p.x + 5, p.y - 57, 3);
}

function updateHoliday(scene) {
    const t = minuteOfDay();
    const kind = tripOn(today());
    const key = ymd(today()) + ':trip';
    if (kind && !holiday && !shopTrip && !calendar.done[key] && t >= 8 * 60 && t < 18 * 60 && keeper && !keeperNight()) {
        calendar.done[key] = true; saveCalendar();
        startHoliday(scene, kind);
    }
    if (!holidayActive()) return;
    if (t >= 19 * 60 + 30 || keeperNight()) { endHoliday(scene, false); return; }
    const on = currentRoomKey === 'holiday';
    // Leo
    const L = holiday.leo;
    if (L) {
        L.sprite.setVisible(on); holiday.leoTag.setVisible(on); if (L.bubble) L.bubble.setVisible(on);
        if (on) {
            L.update();
            holiday.leoTag.setPosition(L.sprite.x, L.sprite.y - KEEPER_H * L.sprite.scaleY - 2);
            // Now and then a snowball / beach ball flies over to her
            if (keeper && keeper.sprite.visible && Math.random() < 0.004) throwToKeeper(scene, L);
        }
    }
    if (!on) return;
    // Honeymoon: little hearts float up over the island
    if (holiday.honeyHearts && Math.random() < 0.03) {
        const v = scene.cameras.main.worldView, h = scene.add.text(v.x + Math.random() * v.width, v.y + v.height * (0.5 + Math.random() * 0.5), pick(['💕', '❤️', '💖', '🌸']), { fontSize: (10 + Math.random() * 8) + 'px' }).setOrigin(0.5).setDepth(1300);
        scene.tweens.add({ targets: h, y: h.y - 120, alpha: 0, duration: 3500, onComplete: () => h.destroy() });
    }
    // Falling snow, smoke, waves
    const cam = scene.cameras.main, view = cam.worldView;
    if (holiday.flakes) holiday.flakes.forEach(f => {
        f.base.y = (f.base.y + f.base.sp * 0.002) % 1;
        f.setPosition(view.x + ((f.base.x + Math.sin(scene.time.now / 900 + f.base.y * 9) * 0.01) * view.width), view.y + f.base.y * view.height);
    });
    if (holiday.smoke && scene.game.loop.frame % 40 === 0) {
        const s = scene.add.circle(holiday.smoke.x, holiday.smoke.y - 70, 5, 0xdddddd, 0.7).setDepth(70);
        scene.tweens.add({ targets: s, y: s.y - 50, x: s.x + 14, scale: 2.4, alpha: 0, duration: 2200, onComplete: () => s.destroy() });
    }
    if (holiday.waves) {
        const g = holiday.waves; g.clear();
        const X = ROOMS.holiday.x0, ph = scene.time.now / 700;
        g.lineStyle(2, 0xffffff, 0.8);
        for (let x = X; x < X + 16; x += 0.5) {
            const a = bunnyScreen(x, 1.95 + Math.sin(ph + x) * 0.12), b = bunnyScreen(x + 0.5, 1.95 + Math.sin(ph + x + 0.5) * 0.12);
            g.lineBetween(a.x, a.y, b.x, b.y);
        }
    }
}

function throwToKeeper(scene, L) {
    const k = keeper, a = L.sprite, b = k.sprite;
    const o = scene.add.text(a.x, a.y - 50, holiday.kind === 'snow' ? '⚪' : '🏐', { fontSize: '12px' }).setOrigin(0.5).setDepth(1400);
    scene.tweens.add({ targets: o, x: b.x, duration: 700 });
    scene.tweens.add({ targets: o, y: { from: a.y - 50, to: a.y - 110 }, duration: 350, yoyo: true, ease: 'Quad.easeOut',
        onComplete: () => {
            o.destroy();
            keeperSay(holiday.kind === 'snow' ? pick(['Hey! ❄️😂', 'You\'re going down! ⚪', 'Brrr! 😆']) : pick(['Got it! 🏐', 'Nice one! 😄', 'My turn! 🏐']), 110);
            k.state = 'jump'; k.timer = 60; k.jumpT = 0;
        } });
}

// ---------- the day loop ----------
function updateCalendar(scene) {
    if (!calendar) return;
    // A new day: save the date (and what season it is)
    const day = gameDay();
    if (day !== calendar.lastDay) {
        calendar.lastDay = day;
        const season = seasonOf(today());
        if (season !== calendar.season && typeof setDecor === 'function') {
            calendar.season = season;
            // Only change the decorations when the season changes (keeps your own choice)
            if (season || DECOR_THEMES[decorTheme]) setDecor(scene, season, false);
        }
        if (holiday && holiday.phase === 'over') holiday = null;
        saveCalendar();
        if (calText) calText.setText('📅');
        // Tomorrow's trip: a reminder from the partner (or Mum)
        const tmr = tripOn(addDays(today(), 1));
        if (tmr) scene.time.delayedCall(20000, () => {
            const c = contactById(hasPartner() ? 'partner' : 'mum');
            if (c) phoneReceive(scene, c, tmr === 'snow' ? 'Don\'t forget, we fly to the Snowy Mountains tomorrow!! 🏔️✈️ Pack your scarf 🧣' : 'Beach tomorrow!!! 🏖️✈️ Don\'t forget your swimsuit 👙');
        });
    }
    // 07:00 on a special day: celebrate
    if (minuteOfDay() >= 7 * 60 && !keeperNight()) {
        for (const ev of calendarEvents(today())) {
            const key = ymd(today()) + ':' + ev.key;
            if (calendar.done[key]) continue;
            calendar.done[key] = true; saveCalendar();
            celebrate(scene, ev);
            break;                 // one at a time
        }
    }
    updateFireworks(scene);
    updateHoliday(scene);
    if (calButton) calButton.setVisible(!keeperEditor);
}

// ---------- 📅 calendar panel ----------
let calText = null;
function createCalendar(scene) {
    loadCalendar();
    calendar.lastDay = -1;
    calButton = calText = scene.add.text(692, 590, '📅', { fontSize: '26px', backgroundColor: '#2c3e50', padding: { x: 4, y: 2 } })
        .setOrigin(1, 1).setScrollFactor(0).setDepth(1001).setInteractive({ useHandCursor: true });
    calButton.on('pointerdown', (p, x, y, e) => { if (e) e.stopPropagation(); calPanel ? closeCalendar() : openCalendar(scene); });
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && calPanel) closeCalendar(); });
}

function openCalendar(scene, month) {
    closeCalendar();
    const now = today();
    const view = month || new Date(now.getFullYear(), now.getMonth(), 1, 12);
    calPanel = { scene, view, objs: [] };
    const add = (o, d = 1952) => { o.setScrollFactor(0).setDepth(d); calPanel.objs.push(o); return o; };
    const L = 170, T = 90, W = 460, H = 440;
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35), 1950).setInteractive();
    add(scene.add.rectangle(L + W / 2, T + H / 2, W, H, 0xfffaf0).setStrokeStyle(3, 0x2e2b27), 1951);
    add(scene.add.rectangle(L + W / 2, T + 22, W, 44, 0xd85a5a), 1951);
    add(scene.add.text(L + W / 2, T + 22, `📅 ${MONTHS[view.getMonth()]} ${view.getFullYear()}`, { fontSize: '18px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5));
    const navBtn = (x, label, delta) => add(scene.add.text(x, T + 22, label, { fontSize: '18px', color: '#ffffff' }).setOrigin(0.5).setInteractive({ useHandCursor: true }))
        .on('pointerdown', () => openCalendar(scene, new Date(view.getFullYear(), view.getMonth() + delta, 1, 12)));
    navBtn(L + 24, '◀', -1); navBtn(L + W - 60, '▶', 1);
    add(scene.add.text(L + W - 22, T + 22, '✖', { fontSize: '16px', color: '#ffffff' }).setOrigin(0.5).setInteractive({ useHandCursor: true })).on('pointerdown', closeCalendar);
    // Grid (weeks start on Monday)
    const cw = 62, ch = 44, gx = L + 13, gy = T + 72;
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((d, i) => add(scene.add.text(gx + i * cw + cw / 2, T + 58, d, { fontSize: '11px', color: '#8a7a6a' }).setOrigin(0.5)));
    const first = (view.getDay() + 6) % 7, days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
        const i = first + d - 1, cx = gx + (i % 7) * cw, cy = gy + Math.floor(i / 7) * ch;
        const date = new Date(view.getFullYear(), view.getMonth(), d, 12);
        const isToday = ymd(date) === ymd(now), ev = calendarEvents(date);
        const trip = ev.some(e => e.trip);
        add(scene.add.rectangle(cx + cw / 2, cy + ch / 2, cw - 4, ch - 4, isToday ? 0xffe066 : trip ? 0xd8ecff : ev.length ? 0xffe4ee : 0xffffff).setStrokeStyle(1, 0xd8d0c4), 1952);
        add(scene.add.text(cx + 5, cy + 4, String(d), { fontSize: '11px', color: '#2e2b27', fontStyle: isToday ? 'bold' : '' }), 1953);
        if (ev.length) add(scene.add.text(cx + cw - 6, cy + ch - 6, ev.map(e => e.emoji).join('') + (trip ? '✈️' : ''), { fontSize: '13px' }).setOrigin(1, 1), 1953);
    }
    // Coming up
    const up = [];
    for (let n = 0; n < 400 && up.length < 4; n++) {
        const date = addDays(now, n);
        for (const e of calendarEvents(date)) if (up.length < 4) up.push(`${e.emoji} ${e.name}: ${n === 0 ? 'today!' : n === 1 ? 'tomorrow' : dateLabel(date) + ` (in ${n} days)`}${e.trip ? ` ✈️ ${HOLIDAY_SPOTS[e.trip]}` : ''}`);
    }
    add(scene.add.text(L + 16, T + H - 92, `Today: ${dateLabel(now)}${holidayActive() ? `  ✈️ on holiday (${HOLIDAY_SPOTS[holiday.kind]})` : ''}\nComing up:\n` + up.join('\n'),
        { fontSize: '11px', color: '#2e2b27', lineSpacing: 3 }), 1953);
}

function closeCalendar() {
    if (!calPanel) return;
    calPanel.objs.forEach(o => o.destroy());
    calPanel = null;
}
