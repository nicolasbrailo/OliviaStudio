// ===========================
// SHOPPING TRIPS
// ===========================
// Now and then (much more often when the fridge is getting empty) the keeper
// or the partner goes to the shop: says so ("Need anything?"), the other one
// asks for something, they walk out of the house door and are gone for a
// while (a note by the door says who is at the shop; the keeper is then
// nowhere in the adoption centre either). They come back with shopping bags,
// walk to the fridge and fill it up. Only by day; night brings them home.

let shopTrip = null;          // { who: 'k' | 'p', phase: 'leaving' | 'away' | 'back', t }
let shopNote = null;
const SHOP_DOOR = { x: HOME_X0 + 8, y: 1.15 };
const SHOP_LEAVE_LINES = ['Off to the shop! Need anything? 🛒', "We're nearly out of food! Back soon 🛒", 'Shopping time! 🛍️'];
const SHOP_ASK_LINES = ['Get some cake! 🍰', 'Milk, please! 🥛', "Don't forget the pizza! 🍕", 'Bring me a surprise! 😊', 'Some apples! 🍎'];
const SHOP_BACK_LINES = ["I'm back! 🛍️ Got everything!", 'Home! The shop was so busy! 🛍️', "I'm back, and I got cake! 🍰"];

function fridgeCount() { return FRIDGE_FOODS.reduce((a, f) => a + (fridgeStock[f.key] || 0), 0); }

function shopper(who) { return who === 'k' ? keeper : partner; }
function shopSay(who, text, time) { if (who === 'k') keeperSay(text, time); else partnerSay(text, time); }
function shopHold(who, emoji) { if (who === 'k') keeperHold(emoji ? { emoji } : null); else partnerHold(emoji); }
function shopName(who) { return who === 'k' ? keeperDesign.name : partnerDesign.name; }

// Called when the keeper / partner decides what to do next in the house
function maybeShopTrip(who) {
    if (shopTrip || keeperNight() || (typeof holidayActive === 'function' && holidayActive()) || minuteOfDay() > 20 * 60 || minuteOfDay() < 8 * 60) return false;
    if ((typeof argue !== 'undefined' && argue) || (typeof goodnight !== 'undefined' && goodnight)) return false;
    if (typeof tripOn === 'function' && calendar && tripOn(today()) && !calendar.done[ymd(today()) + ':trip']) return false;   // holiday flight this morning
    if (typeof worldTrip !== 'undefined' && worldTrip && who === 'k') return false;
    if (who === 'k' && keeper.player > 0) return false;               // you're steering her
    if (who === 'k' && !(keeper && keeper.room === 'keeperHome')) return false;
    if (who === 'p' && !partnerActive()) return false;
    const low = fridgeCount() <= 6;
    if (Math.random() > (low ? 0.5 : 0.05)) return false;
    startShopTrip(who);
    return true;
}

function startShopTrip(who) {
    const o = shopper(who);
    shopTrip = { who, phase: 'leaving', t: 0 };
    // Off to the shop: any make-up hug in progress is called off
    if (keeper) { keeper.scene.tweens.killTweensOf(keeper.sprite); keeper.sprite.setAngle(0); }
    if (partner && partner.sprite) { partner.scene.tweens.killTweensOf(partner.sprite); partner.sprite.setAngle(0).setAlpha(1); }
    shopHold(who, null);
    o.job = null; o.state = 'walk'; o.axis = 'x';
    o.target = { ...SHOP_DOOR };
    // Leo sometimes takes his car to the big supermarket (town.js shows it drive off)
    shopTrip.car = who === 'p' && Math.random() < 0.5 && (typeof hasUnlock !== 'function' || hasUnlock('car'));
    // No petrol, no car (drive.js): he walks instead
    if (shopTrip.car && typeof carFuel !== 'undefined') {
        if (carFuel < 15) { shopTrip.car = false; o.scene.time.delayedCall(2600, () => { if (o.sprite && o.sprite.visible) partnerSay('The car needs petrol… I\'ll walk! ⛽', 130); }); }
        else useFuel(15);
    }
    shopSay(who, shopTrip.car ? "I'll take the car to the big supermarket! 🚗🔑" : SHOP_LEAVE_LINES[Math.floor(Math.random() * SHOP_LEAVE_LINES.length)], 140);
    o.talkTimer = Math.max(o.talkTimer, 600);
    // The other one (if home and awake) asks for something
    const other = who === 'k' ? 'p' : 'k';
    const otherHere = other === 'p' ? partnerActive() && currentRoomKey === 'keeperHome' : keeper && keeper.room === 'keeperHome';
    if (otherHere) o.scene.time.delayedCall(1600, () => { if (shopTrip && !keeperNight()) shopSay(other, SHOP_ASK_LINES[Math.floor(Math.random() * SHOP_ASK_LINES.length)], 130); });
    o.onArrive = () => {
        if (!shopTrip) return;
        shopTrip.phase = 'away';
        shopTrip.t = 1500 + Math.floor(Math.random() * 1200);   // ~25-45 s
        swingHouseDoor(o.scene);
        if (o.bubble) { o.bubble.destroy(); o.bubble = null; }
    };
}

function swingHouseDoor(scene) {
    const link = ROOMS.keeperHome.links.play;
    if (!link.obj || currentRoomKey !== 'keeperHome') return;
    drawDoorPanel(link, 1);
    if (CatSounds.creak) CatSounds.creak();
    scene.time.delayedCall(700, () => drawDoorPanel(link, 0));
}

// Hide someone who is out at the shop; true while they are away
function shopAway(who) {
    if (!shopTrip || shopTrip.who !== who || shopTrip.phase !== 'away') return false;
    const o = shopper(who);
    if (currentRoomKey === 'shop' && !shopTrip.car) { updateShopper(who); return true; }
    o.sprite.setVisible(false); o.tag.setVisible(false);
    if (o.bubble) { o.bubble.destroy(); o.bubble = null; }
    if (o.foodText) o.foodText.setVisible(false);
    if (o.holdText) o.holdText.setVisible(false);
    return true;
}

// Back from the shop while you look elsewhere: just there again
function shopReappear(o) {
    o.gx = SHOP_DOOR.x; o.gy = SHOP_DOOR.y + 0.6;
    if (o === keeper) o.room = 'keeperHome';
    o.sprite.setVisible(true); o.tag.setVisible(true);
    if (o.foodText) o.foodText.setVisible(true);
    o.state = 'idle'; o.timer = 60; o.onArrive = null;
}

function updateShopTrip(scene) {
    // A note by the door while someone is out
    const away = shopTrip && shopTrip.phase === 'away';
    if (away && !shopNote) {
        const p = bunnyScreen(SHOP_DOOR.x - 0.5, 0);
        shopNote = scene.add.text(p.x - 40, p.y - 96, '', { fontSize: '10px', color: '#2e2b27', backgroundColor: '#fff6a8', padding: { x: 4, y: 3 } })
            .setOrigin(0.5).setDepth(14).setAngle(-3);
        shopNote.setInteractive({ useHandCursor: true }).on('pointerdown', () => goToRoom(scene, shopTrip && shopTrip.car ? 'street' : 'shop'));
    }
    if (shopNote) {
        if (away) shopNote.setText(shopTrip.car ? `🚗 ${shopName(shopTrip.who)} drove to the supermarket` : `🛒 ${shopName(shopTrip.who)} is at the shop (click to see)`);
        else { shopNote.destroy(); shopNote = null; }
    }
    if (!shopTrip) return;
    const T = shopTrip, o = shopper(T.who);
    if (!o || (T.who === 'p' && !partnerActive())) { shopTrip = null; return; }
    if (keeperNight()) { if (T.phase === 'away') { restockFridge(); shopReappear(o); } shopTrip = null; return; } // home for the night
    if (T.phase === 'leaving' && o.state !== 'walk' && !o.onArrive) { shopTrip = null; return; } // interrupted
    if (T.phase !== 'away') return;
    if (--T.t > 0) return;
    if (currentRoomKey === 'shop' && T.inShop) return;               // updateShopper walks them out
    // Back home with the shopping
    restockFridge();
    const watching = currentRoomKey === 'keeperHome';
    if (!watching) { shopReappear(o); shopTrip = null; return; }
    T.phase = 'back';
    swingHouseDoor(scene);
    o.gx = SHOP_DOOR.x; o.gy = SHOP_DOOR.y;
    o.sprite.setVisible(true); o.tag.setVisible(true);
    if (T.who === 'k') o.room = 'keeperHome';
    shopHold(T.who, '🛍️');
    shopSay(T.who, SHOP_BACK_LINES[Math.floor(Math.random() * SHOP_BACK_LINES.length)], 140);
    o.state = 'walk'; o.axis = 'y'; o.target = { ...HOME_FRIDGE_SPOT };
    o.onArrive = () => {
        setFridgeOpen(true);
        if (CatSounds.creak) CatSounds.creak();
        o.state = 'idle'; o.timer = 120; o.face = 1;
        scene.time.delayedCall(1200, () => {
            shopHold(T.who, null);
            setFridgeOpen(false);
            shopSay(T.who, 'The fridge is full again! 🥳', 120);
            shopTrip = null;
        });
    };
}

// ---------------------------
// The corner shop room (ROOMS.shop): through the gate in the cats' garden
// ---------------------------
const SHOP_X0 = 600;
const SHOP_ENTRY = { x: SHOP_X0 + 0.8, y: 2 };
// Where a shopper stops: shelves (reach up), fruit crates (bend down), cooler
const SHOP_SPOTS = [
    { x: SHOP_X0 + 2.5, y: 1.5, pose: 'reach', item: '🥫', face: -1 },
    { x: SHOP_X0 + 5.5, y: 1.5, pose: 'reach', item: '🍞', face: -1 },
    { x: SHOP_X0 + 8.5, y: 1.5, pose: 'reach', item: '🧀', face: -1 },
    { x: SHOP_X0 + 5.2, y: 5.6, pose: 'crouch', item: '🍎', face: -1 },
    { x: SHOP_X0 + 1.5, y: 5.6, pose: 'reach', item: '🥛', face: -1 }
];
const SHOP_COUNTER = { x: SHOP_X0 + 10.3, y: 5.6 };
const CASHIER_DESIGN = { name: 'Mo', sex: 'Male', age: 45, personality: 'Cheerful', skin: 2, hair: 0, hairColour: 0, shirt: 2,
    outfit: 0, bottoms: 1, glasses: 1, beard: 2, look: 0, hat: 1, top: 0 };
const CASHIER_LINES = ['Welcome to the corner shop! 😊', 'Fresh apples today! 🍎', 'Lovely weather, isn\'t it?', 'Two-for-one on cake! 🍰'];
let shopRoom = null;

function createShop(scene) {
    const x0 = SHOP_X0;
    const piece = d => scene.add.graphics().setDepth(d);
    // Back wall: three shelf units full of products, OPEN sign
    const prods = [0xd8443a, 0xf2d27a, 0x3a9a6a, 0x3a7ad8, 0xf2a83a, 0xe87ab8, 0xf4f1ea, 0x8a5ad8];
    for (const [sx, i0] of [[x0 + 2.5, 0], [x0 + 5.5, 3], [x0 + 8.5, 5]]) {
        const g = piece(50 + sx + 0.4);
        drawIsoBox(g, sx, 0.4, 1.1, 0.35, 64, { left: 0xe8e8e8, right: 0xc8c8c8, top: 0xf4f4f4 });
        for (let row = 0; row < 4; row++) {
            const z = 8 + row * 15;
            const l = bunnyScreen(sx - 1.05, 0.75), r = bunnyScreen(sx + 1.05, 0.75);
            g.lineStyle(1.5, 0x9a9a9a, 1); g.lineBetween(l.x, l.y - z, r.x, r.y - z);
            for (let k = 0; k < 8; k++) {
                const p = bunnyScreen(sx - 0.9 + k * 0.26, 0.75);
                g.fillStyle(prods[(k + row + i0) % prods.length], 1);
                const h = 8 + ((k * 7 + row * 3) % 4);
                g.fillRect(p.x - 3, p.y - z - h, 6, h);
                g.lineStyle(0.6, 0x2e2b27, 0.6); g.strokeRect(p.x - 3, p.y - z - h, 6, h);
            }
        }
    }
    const sign = piece(12.5);
    const sp = bunnyScreen(x0 + 4, -0.5);
    sign.fillStyle(0xd8443a, 1); sign.fillRoundedRect(sp.x - 20, sp.y - 100, 40, 14, 4);
    scene.add.text(sp.x, sp.y - 93, 'OPEN', { fontSize: '10px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5).setDepth(12.6);
    // Drinks cooler on the left wall (glass front, bottles, glow)
    const c = piece(50 + x0 + 0.4 + 5.6);
    drawIsoBox(c, x0 + 0.4, 5.6, 0.35, 1.2, 62, { left: 0xd8e8f0, right: 0x8aa8b8, top: 0xe8f0f4 });
    for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) {
        const p = bunnyScreen(x0 + 0.76, 4.6 + k * 0.38);
        c.fillStyle([0xd8443a, 0x3a9a6a, 0xf2a83a, 0x3a7ad8][(k + row) % 4], 1);
        c.fillRect(p.x - 2, p.y - 14 - row * 16, 4, 11);
    }
    // Fruit and veg crates in the middle
    for (const [fx, fy, fruit] of [[x0 + 4.6, 4.6, 0xd8443a], [x0 + 5.6, 4.6, 0xf2a83a], [x0 + 4.6, 5.6, 0x8ac84a], [x0 + 5.6, 5.6, 0xf2d27a]]) {
        const g = piece(50 + fx + fy);
        drawIsoBox(g, fx, fy, 0.42, 0.42, 14, { left: 0xb08a5a, right: 0x8f6a42, top: 0x6a4a2a });
        const p = bunnyScreen(fx, fy);
        for (let k = 0; k < 7; k++) {
            g.fillStyle(fruit, 1); g.fillCircle(p.x + ((k * 9) % 20) - 10, p.y - 15 - (k % 3) * 2, 3.4);
            g.fillStyle(0xffffff, 0.4); g.fillCircle(p.x + ((k * 9) % 20) - 11, p.y - 16 - (k % 3) * 2, 1);
        }
    }
    // Counter with a till, and a stack of shopping baskets by the door
    const counter = piece(50 + x0 + 9.4 + 5.6);
    drawIsoBox(counter, x0 + 9.4, 5.6, 0.45, 1.1, 26, { left: 0xc8945e, right: 0xa87a48, top: 0xe8d8c0 });
    drawIsoBox(counter, x0 + 9.35, 5.2, 0.22, 0.22, 10, { left: 0x4a4a4a, right: 0x3a3a3a, top: 0x6a6a6a }, 26);
    const till = bunnyScreen(x0 + 9.35, 5.2);
    counter.fillStyle(0x8ad8a8, 1); counter.fillRect(till.x - 4, till.y - 44, 9, 6);
    const baskets = piece(50 + x0 + 1.5 + 1.2);
    for (let k = 0; k < 3; k++) drawIsoBox(baskets, x0 + 1.6, 0.9, 0.3, 0.22, 6, { left: 0xd8443a, right: 0xb8342a, top: 0x8a2420 }, k * 6);
    // Cashier behind the counter
    makeKeeperTexture(scene, CASHIER_DESIGN, 'cashierTex');
    const cp = bunnyScreen(x0 + 8.6, 5.6);
    const cashier = scene.add.sprite(cp.x, cp.y, 'cashierTex', 0).setOrigin(0.5, 1).setScale(1.05).setDepth(100 + x0 + 8.6 + 5.6);
    cashier.setFlipX(false);
    const tag = scene.add.text(cp.x, cp.y - 80, 'Mo (shopkeeper)', { fontSize: '10px', color: '#ffffff', backgroundColor: '#2c3e50cc', padding: { x: 3, y: 1 } })
        .setOrigin(0.5, 1).setDepth(1440);
    cashier.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (keeper && keeper.room === 'shop' && keeper.sprite.visible && !(shopTrip && shopTrip.who === 'k')) openBuyPanel(scene); else cashierSay(CASHIER_LINES[Math.floor(Math.random() * CASHIER_LINES.length)]); });
    shopRoom = { scene, cashier, cp, bubble: null, bubbleTimer: 0, talk: 400, t: 0 };
}

function cashierSay(text, time = 140) {
    if (typeof noteTalk === 'function') noteTalk('cashier', text);
    const S = shopRoom;
    if (S.bubble) S.bubble.destroy();
    S.bubble = S.scene.add.text(S.cp.x, S.cp.y - 94, text, { fontSize: '11px', color: '#2e2b27', backgroundColor: '#e8f4ff', padding: { x: 4, y: 2 }, wordWrap: { width: 170 } })
        .setOrigin(0.5, 1).setDepth(1450);
    S.bubbleTimer = time;
}

function updateShopRoom() {
    const S = shopRoom;
    if (!S || currentRoomKey !== 'shop') return;
    S.t++;
    S.cashier.setFrame(S.wave > 0 ? (Math.floor(S.wave / 10) % 2 ? KEEPER_FRAMES.wave : KEEPER_FRAMES.stand) : KEEPER_FRAMES.stand);
    if (S.wave > 0) S.wave--;
    if (--S.talk <= 0) { cashierSay(CASHIER_LINES[Math.floor(Math.random() * CASHIER_LINES.length)]); S.talk = 900 + Math.floor(Math.random() * 900); }
    if (S.bubble && --S.bubbleTimer <= 0) { S.bubble.destroy(); S.bubble = null; }
}

// Walk one grid axis at a time; true on arrival
function shopStep(o, target, sp = 0.032) {
    const dx = target.x - o.gx, dy = target.y - o.gy;
    if (Math.abs(dx) < sp && Math.abs(dy) < sp) { o.gx = target.x; o.gy = target.y; return true; }
    if (!o.axis || (o.axis === 'x' && Math.abs(dx) < sp)) o.axis = 'y';
    if (o.axis === 'y' && Math.abs(dy) < sp) o.axis = 'x';
    const mx = o.axis === 'x' ? Math.sign(dx) * sp : 0, my = o.axis === 'y' ? Math.sign(dy) * sp : 0;
    o.gx += mx; o.gy += my;
    if (Math.abs(mx - my) > 0.0001) o.face = mx - my > 0 ? 1 : -1;
    o.walkT = (o.walkT || 0) + sp * 9;
    return false;
}

// Someone out shopping, while you watch the shop: picks things off the
// shelves into a basket, pays at the counter, then leaves when it's time
function updateShopper(who) {
    const T = shopTrip, o = shopper(who), S = shopRoom;
    if (!T.inShop) {
        T.inShop = true;
        o.gx = SHOP_ENTRY.x; o.gy = SHOP_ENTRY.y; o.axis = 'x';
        const spots = Phaser.Utils.Array.Shuffle(SHOP_SPOTS.slice()).slice(0, 3);
        T.plan = [...spots, { ...SHOP_COUNTER, pose: 'pay', face: -1 }];
        T.step = 0; T.wait = 0; T.paid = false;
        shopHold(who, '🧺');
        if (S) { S.wave = 60; cashierSay(`Hello, ${shopName(who)}! 👋`, 100); }
    }
    o.sprite.setVisible(true).setAngle(0); o.tag.setVisible(true);
    let frame = KEEPER_FRAMES.stand;
    const leaving = T.t <= 0;
    const target = leaving ? SHOP_ENTRY : T.step < T.plan.length ? T.plan[T.step] : null;
    if (T.wait > 0) {
        // Doing something at a stop
        const stop = T.plan[T.step];
        frame = stop.pose === 'crouch' ? KEEPER_FRAMES.crouch : stop.pose === 'reach' ? KEEPER_FRAMES.wave : KEEPER_FRAMES.stand;
        o.face = stop.face;
        if (--T.wait === 0) {
            if (stop.pose === 'pay') { shopHold(who, '🛍️'); T.paid = true; }
            T.step++;
        }
    } else if (target) {
        if (shopStep(o, target)) {
            if (leaving) {
                // Out of the shop door: home with the shopping
                restockFridge();
                shopReappear(o);
                shopHold(who, null);
                if (who === 'p') { o.gx = SHOP_DOOR.x; o.gy = SHOP_DOOR.y + 0.6; }
                else { o.gx = SHOP_DOOR.x; o.gy = SHOP_DOOR.y + 0.6; o.room = 'keeperHome'; }
                shopTrip = null;
                return;
            }
            const stop = target;
            T.wait = stop.pose === 'pay' ? 200 : 90;
            if (stop.pose === 'pay') {
                if (S) cashierSay(`That's ${8 + Math.floor(Math.random() * 12)} coins, please! 🪙`, 90);
                o.scene.time.delayedCall(1500, () => { if (shopTrip === T) shopSay(who, 'Here you go! 🪙', 80); });
                o.scene.time.delayedCall(2800, () => { if (S && shopTrip === T) cashierSay('Thank you! Come again! 😊', 90); });
            } else {
                shopSay(who, `${stop.item} …in the basket!`, 70);
            }
        } else frame = Math.floor(o.walkT) % 2 ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.walkB;
    } else {
        // All done: browse slowly by the door until it's time to go
        frame = KEEPER_FRAMES.stand;
        if (!T.browse) T.browse = { x: SHOP_X0 + 2 + Math.random() * 5, y: 2.6 + Math.random() };
        if (!shopStep(o, T.browse, 0.018)) frame = Math.floor(o.walkT) % 2 ? KEEPER_FRAMES.walkA : KEEPER_FRAMES.walkB;
        else if (Math.random() < 0.01) T.browse = null;
    }
    const s = bunnyScreen(o.gx, o.gy);
    o.sprite.setPosition(s.x, s.y).setFrame(frame).setFlipX(o.face < 0).setDepth(100 + o.gx + o.gy);
    const top = s.y - KEEPER_H * o.sprite.scaleY;
    o.tag.setPosition(s.x, top - 2).setDepth(1440);
    const held = o.foodText || o.holdText;
    if (held) {
        held.setVisible(true);
        const sc = o.sprite.scaleY, low = frame === KEEPER_FRAMES.crouch, up = frame === KEEPER_FRAMES.wave;
        held.setPosition(s.x + 8 * sc * o.face, s.y - (up ? 66 : low ? 22 : 33) * sc).setDepth(100 + o.gx + o.gy + 0.01);
    }
    if (o.bubble) {
        o.bubble.setPosition(s.x, top - 16);
        if (--o.bubbleTimer <= 0) { o.bubble.destroy(); o.bubble = null; }
    }
}
