// ===========================
// 🔨 A BIGGER HOME PLANET AND HOUSE, and one house for everybody
// ===========================
// Owner: "you can expand your home planet and your house and you live in the
// same house", "if you and your friend dont go on the same ship you still go on
// the same planet".
// Sizes: stores 'homeSize' / 'houseSize' (0-3), paid with stars. sizeHome()
// changes ROOMS and draws the room again.
// Online everybody lives in the HOST's house: the host sends it (homeNews .d
// .w .h .p); friends send what they own (own) and what they did (ed: moved a
// thing, painted, paid for bigger); everybody's furniture is in it together.
// The friend's own house is safe: store.js FRIEND_KEYS.
// Next planet: a friend may choose too (planets.js); the host's game starts it
// for everybody as soon as the host is home as well (wishPlanet).

const HOUSE_SIZES = [[10, 9], [13, 11], [16, 13], [19, 16]], HOME_SIZES = [[12, 10], [16, 14], [20, 17], [25, 21]], BIGGER = [5, 10, 20];
let houseLv = store.get('houseSize', 0), homeLv = store.get('homeSize', 0), biggerBtn = null, homeEd = [], homeEdN = 0, homeMine = 0, homeJson = '', planetWish = null;
const shownIds = new Set();

function sizeRooms() {
    Object.assign(ROOMS.house, { w: HOUSE_SIZES[houseLv][0], h: HOUSE_SIZES[houseLv][1], big: houseLv > 1 });
    Object.assign(ROOMS.home, { w: HOME_SIZES[homeLv][0], h: HOME_SIZES[homeLv][1], big: homeLv > 0 });
    ROOMS.house.links.home.x = ROOMS.house.w - 1;
    Object.assign(ROOMS.upstairs, { w: ROOMS.house.w, h: ROOMS.house.h, big: ROOMS.house.big });
    ROOMS.house.links.upstairs.x = ROOMS.upstairs.links.house.x = ROOMS.house.w - 4;
}
function sizeHome(scene, house, home) {
    house = Phaser.Math.Clamp(Math.floor(fin(house)), 0, 3); home = Phaser.Math.Clamp(Math.floor(fin(home)), 0, 3);
    if (house === houseLv && home === homeLv) return;
    houseLv = house; homeLv = home; store.set('houseSize', house); store.set('homeSize', home); sizeRooms();
    for (const k of ['home', 'house', 'upstairs']) { roomBits[k].forEach(b => { scene.tweens.killTweensOf(b); b.destroy(); }); drawRoom(scene, k); }
    paintHouse(); messShown = ''; lookAtRoom(scene, player.room);
}
function createHomes(scene) {
    biggerBtn = bigButton(scene, 690, 496, '', () => {
        if (frozen()) return; const inside = inHouse(), lv = inside ? houseLv : homeLv, cost = BIGGER[lv]; if (cost === undefined) return;
        if (stars < cost) { say(player, `I need ${cost - stars} more stars for that!`, 2400); return; }
        addStars(-cost); homeEdit(inside ? { up: 'house' } : { up: 'home' });
        if (inside) sizeHome(scene, houseLv + 1, homeLv); else sizeHome(scene, houseLv, homeLv + 1);
        Sounds.cheer(); say(player, inside ? 'Wow! My house is bigger!' : 'Wow! My planet grew!', 2600);
    }, { depth: 1500, w: 180, h: 60, fontSize: '17px', color: 0xe08a2a });
    biggerBtn.label.setAlign('center'); biggerBtn.setVisible(false);
}
function updateHomes() {
    const inside = inHouse(), lv = inside ? houseLv : homeLv, on = (inside || player.room === 'home') && lv < 3 && !photoing;
    biggerBtn.setVisible(on); if (!on) return;
    const s = `🔨 Bigger ${inside ? 'house' : 'planet'}\n${BIGGER[lv]} ⭐`; if (biggerBtn.label.text !== s) biggerBtn.label.setText(s);
}
// More to see on a bigger home planet (room.js, after the old things)
function homeExtras(scene, R) {
    if (homeLv < 1) return;
    const rnd = new Phaser.Math.RandomDataGenerator(['home']), g = scene.add.graphics().setDepth(5), busy = [[4, 3, 3], [9, 7, 2.4]];
    for (let i = 0; i < [0, 14, 30, 55][homeLv]; i++) {
        const x = rnd.realInRange(1, R.w - 1), y = rnd.realInRange(1, R.h - 1); if (x < 12 && y < 10 || busy.some(([a, b, r]) => Math.hypot(a - x, b - y) < r)) continue; busy.push([x, y, 1.9]);
        const c = rnd.pick([0xff8fe0, 0x7df0ff, 0xffe066, 0x7dffb0]), k = i % 4;
        if (k === 0) { floorSpot(g, R.x0 + x, R.y0 + y, 1.1, 0x7df0ff); floorSpot(g, R.x0 + x, R.y0 + y, 0.7, 0xb8f8ff); } else standing(scene, R, x, y, h => {
            h.fillStyle(0x000000, 0.18).fillEllipse(0, 0, 40, 14);
            if (k === 1) { h.fillStyle(0x7a4fb0, 1).fillRect(-5, -44, 10, 44).fillStyle(c, 1).fillCircle(-15, -52, 17).fillCircle(15, -52, 17).fillCircle(0, -70, 20); }          // a fluffy tree
            else if (k === 2) { h.fillStyle(0xfff0e0, 1).fillRect(-6, -24, 12, 24).fillStyle(c, 1).slice(0, -24, 24, Math.PI, 0).fillPath().fillStyle(0xffffff, 0.9).fillCircle(-10, -34, 4).fillCircle(7, -38, 5); }      // a mushroom
            else { h.fillStyle(c, 1).fillTriangle(-16, 0, 0, 0, -10, -46).fillTriangle(-2, 0, 15, 0, 6, -62).fillStyle(0xffffff, 0.5).fillTriangle(-2, 0, 5, 0, 6, -62); }       // crystals
        });
    }
}

// --- one house together ---

const myThings = () => owned.filter(id => !id.startsWith('ship:')), decorIds = () => SHOP.map(s => s[0]).filter(id => !id.startsWith('ship:'));
function homeEdit(e) { if (!isGuest() || !online.on) return; homeEd.push({ n: ++homeEdN, ...e }); if (homeEd.length > 8) homeEd.shift(); homeMine = Date.now(); }
function moveDecor(id, x, y) { const R = ROOMS.house; decor[id] = { x: +Phaser.Math.Clamp(fin(x, 2), 0.4, R.w - 0.5).toFixed(1), y: +Phaser.Math.Clamp(fin(y, 2), 0.4, R.h - 0.5).toFixed(1) }; store.set('decor', decor); if (decorThings[id]) decorThings[id].put(); }
function homeNews() {
    const wish = planetWish;
    if (isGuest()) return { own: myThings(), ed: homeEd, wish };
    const d = {}; for (const id of Object.keys(decorThings)) if (decor[id]) d[id] = [decor[id].x, decor[id].y];
    return { d, w: store.get('wall', 0), h: houseLv, p: homeLv, m: messNews(), wish };
}
function friendHome(scene, o, N) {
    if (!N || typeof N !== 'object') return;
    o.wish = PLANETS[N.wish] && typeof N.wish === 'string' ? N.wish : null;
    if (!isGuest()) {
        for (const id of Array.isArray(N.own) ? N.own.slice(0, 20) : []) if (decorIds().includes(id) && !decorThings[id]) makeDecor(scene, id);
        const first = o.edN === undefined; if (first) o.edN = 0;
        for (const e of Array.isArray(N.ed) ? N.ed.slice(0, 8) : []) { if (!e || fin(e.n) <= o.edN) continue; o.edN = fin(e.n); if (MESS_KEYS.includes(e.clean)) cleanMess(e.clean); else if (decorIds().includes(e.id)) { if (!decorThings[e.id]) makeDecor(scene, e.id); moveDecor(e.id, e.x, e.y); } else if (Number.isInteger(e.wall) && WALLS[e.wall]) { store.set('wall', e.wall); paintHouse(); } else if (e.up === 'house') sizeHome(scene, houseLv + 1, homeLv); else if (e.up === 'home') sizeHome(scene, houseLv, homeLv + 1); }
        return;
    }
    if (o.id !== online.hostId || !N.d || typeof N.d !== 'object' || Date.now() - homeMine < 1500 || Object.values(decorThings).some(s => s.moved)) return;
    const json = JSON.stringify([N.d, N.w, N.h, N.p, N.m]); if (json === homeJson) return; homeJson = json;
    sizeHome(scene, N.h, N.p);
    messNet = (Array.isArray(N.m) ? N.m : []).filter(k => MESS_KEYS.includes(k));
    if (Number.isInteger(N.w) && WALLS[N.w] && N.w !== store.get('wall', 0)) { store.set('wall', N.w); paintHouse(); }
    for (const id of decorIds()) { const at = N.d[id]; if (Array.isArray(at)) { if (!decorThings[id]) makeDecor(scene, id); moveDecor(id, at[0], at[1]); } else if (decorThings[id] && !owned.includes(id)) { decorThings[id].destroy(); delete decorThings[id]; } }
}

// --- the same next planet for everybody ---

const atHome = room => room === 'home' || INSIDE.includes(room);
let leaving = false;                 // only once: a new reload every frame stops the one before, and nothing happens
function startPlanet(k) { if (leaving) return; leaving = true; store.wipeGame(); store.set('planet', k); store.locked = true; onlineNewRound(); location.reload(); }
function wishPlanet(scene, k) { planetWish = k; say(player, 'Everybody into the ship!', 2600); }
let wishTold = 0;
function updateWish(scene) {
    if (!online.on) return;
    if (isGuest()) { if (planetWish && !frozen() && Date.now() - wishTold > 5000) { wishTold = Date.now(); const h = online.others.get(online.hostId); onlineNews(scene, h && !atHome(h.room) ? `Waiting for ${h.name} to get home...` : 'Off we go!'); } return; }
    const o = [...online.others.values()].find(f => f.wish); if (!o) return;
    if (atHome(player.room) && !away && !frozen() && !eaten) { onlineNews(scene, `${o.name} chose the next planet!`); startPlanet(o.wish); }
    else if (!frozen() && Date.now() - wishTold > 15000) { wishTold = Date.now(); onlineNews(scene, `${o.name} is home and waits for you!`); }
}
