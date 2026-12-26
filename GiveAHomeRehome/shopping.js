// ===========================
// ITEM CARDS IN EVERY SHOP + THE CLOTHES SHOP
// ===========================
// Owner asked: "in any shop if you click on an item it shows you the item
// and the price and whether or not you want to buy it". itemCard() is that
// card: the item big, its name, price, a line about it, your coins and
// "Do you want to buy it?" ✔ Yes / ✖ No (or one button per person for
// clothes). Used by the corner shop (its till list and the things on its
// shelves, crates and drinks cooler), the café, the phone's shop, the food
// stalls abroad / the beach ice cream kiosk and the clothes shop.
//
// Owner asked: "make a clothes shop": Style & Co. on the High Street (the
// old bookshop front, door at x 649): rails of tops and of trousers/dresses,
// folded jumpers, a hat and glasses table, two mannequins, a changing room,
// a mirror and Lily at the till. Click a piece of clothing → its card →
// "Buy for Stella" / "Buy for Leo": they put it on (wearClothes, wardrobe.js).

const CLOTHES_X0 = 1100;
let itemCardObjs = null;

// item: { emoji, name, price, about }; buyers: [{ label, go }] (default one "Yes, buy it")
// onYes(buyerIndex) runs after the coins are taken. why(): a reason it can't be bought now.
function itemCard(scene, item, onYes, opts = {}) {
    closeItemCard();
    const objs = [];
    const D = 1980;
    const add = (o, d = D + 2) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const name = typeof item.name === 'function' ? item.name() : item.name;
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.4).setInteractive(), D).on('pointerdown', () => closeItemCard());
    const g = add(scene.add.graphics(), D + 1);
    g.fillStyle(0x2e2b27, 1); g.fillRoundedRect(252, 142, 296, 316, 16);
    g.fillStyle(0xfffaf0, 1); g.fillRoundedRect(256, 146, 288, 308, 14);
    g.fillStyle(opts.colour || 0xe8f4ec, 1); g.fillRoundedRect(272, 160, 256, 110, 12);
    add(scene.add.text(400, 215, item.emoji, { fontSize: '58px' }).setOrigin(0.5));
    if (opts.swatch != null) { const sw = add(scene.add.rectangle(500, 182, 26, 26, opts.swatch).setStrokeStyle(2, 0x2e2b27)); sw.setAngle(8); }
    add(scene.add.text(400, 290, name, { fontSize: '16px', color: '#2e2b27', fontStyle: 'bold', align: 'center', wordWrap: { width: 260 } }).setOrigin(0.5));
    add(scene.add.text(400, 316, `🪙 ${item.price}`, { fontSize: '18px', color: '#b8860b', fontStyle: 'bold' }).setOrigin(0.5));
    if (item.about) add(scene.add.text(400, 340, item.about, { fontSize: '11px', color: '#6a5a4a', align: 'center', wordWrap: { width: 260 } }).setOrigin(0.5));
    const why = opts.why ? opts.why() : null;
    const msg = add(scene.add.text(400, 366, why || `You have 🪙 ${coins}. Do you want to buy it?`, { fontSize: '12px', color: why ? '#d8443a' : '#2e2b27', align: 'center', wordWrap: { width: 270 } }).setOrigin(0.5));
    const buyers = opts.buyers || [{ label: '✔ Yes, buy it' }];
    const btn = (x, y, label, colour, f) => {
        const b = add(scene.add.text(x, y, label, { fontSize: '13px', color: '#ffffff', backgroundColor: colour, padding: { x: 8, y: 5 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); f(); });
        return b;
    };
    if (!why) {
        const w = buyers.length === 1 ? [0] : buyers.length === 2 ? [-70, 70] : buyers.map((_, i) => (i - (buyers.length - 1) / 2) * 90);
        buyers.forEach((by, i) => btn(400 + w[i], 400, by.label, '#3a9a6a', () => {
            if (coins < item.price) { msg.setColor('#d8443a').setText('Not enough coins! Do some jobs on the to-do list 🧹'); return; }
            closeItemCard();
            addCoins(scene, -item.price);
            if (CatSounds.bell) CatSounds.bell();
            onYes(i);
        }));
    }
    btn(400, 434, why ? 'OK' : '✖ No thanks', '#8a5a4a', () => closeItemCard());
    itemCardObjs = objs;
}
function closeItemCard() {
    if (!itemCardObjs) return;
    itemCardObjs.forEach(o => o.destroy());
    itemCardObjs = null;
}

// Is Stella in this room to buy something? (a reason if not)
function notHereToBuy(room, place) {
    const k = keeper;
    if (!k || !k.sprite.visible || k.room !== room || k.asleep) return `Walk ${keeperDesign ? keeperDesign.name : 'her'} into the ${place} to buy it 🚶`;
    return null;
}

// ---------------------------
// Things on the corner shop's shelves (clickable)
// ---------------------------
const SHOP_SHELF_ITEMS = [
    { emoji: '🍪', name: 'Cookies', price: 2, about: 'Chocolate chip, a whole packet.', eat: true },
    { emoji: '🥣', name: 'Cereal', price: 3, about: 'Crunchy breakfast flakes.', eat: true },
    { emoji: '🍫', name: 'Chocolate bar', price: 1, about: 'Milk chocolate. Just one bite…', eat: true },
    { emoji: '🧻', name: 'Toilet roll', price: 2, about: 'Super soft, 4 rolls.' },
    { emoji: '🧼', name: 'Soap', price: 1, about: 'Smells of lavender.' },
    { emoji: '🍞', name: 'Bread', price: 2, about: 'Fresh this morning from the bakery.', fridge: 'sandwich' },
    { emoji: '🥫', name: 'Tin of soup', price: 2, about: 'Tomato soup, warming.', eat: true },
    { emoji: '🐟', name: 'Cat treats', price: 3, about: 'The kittens will love these!' },
    { emoji: '🍕', name: 'Frozen pizza', price: 4, about: 'Goes in the fridge. Bake it at home!', fridge: 'pizza' }
];
const SHOP_CRATE_ITEMS = [
    { emoji: '🍎', name: 'Apples', price: 1, about: 'Crunchy red apples.', fridge: 'apple' },
    { emoji: '🍊', name: 'Oranges', price: 1, about: 'Juicy and sweet.', eat: true },
    { emoji: '🥬', name: 'Lettuce', price: 1, about: 'For a salad (or the bunnies!).', eat: true },
    { emoji: '🍌', name: 'Bananas', price: 1, about: 'A bunch of five.', eat: true }
];
const SHOP_COOLER_ITEMS = [
    { emoji: '🧃', name: 'Juice box', price: 1, about: 'Apple juice. Goes in the fridge.', fridge: 'juice' },
    { emoji: '🥛', name: 'Milk', price: 1, about: 'Fresh milk. Goes in the fridge.', fridge: 'milk' },
    { emoji: '🧀', name: 'Cheese', price: 2, about: 'Mature cheddar. Goes in the fridge.', fridge: 'cheese' },
    { emoji: '🍨', name: 'Yoghurt', price: 1, about: 'Strawberry. Goes in the fridge.', fridge: 'yoghurt' },
    { emoji: '🥤', name: 'Fizzy drink', price: 1, about: 'Ice cold!', eat: true }
];

function buyShopThing(scene, it) {
    const k = keeper;
    if (it.fridge && typeof fridgeStock !== 'undefined') {
        fridgeStock[it.fridge] = (fridgeStock[it.fridge] || 0) + 1;
        keeperHold({ emoji: it.emoji, keep: true });
        keeperSay(`${it.name} for the fridge! ${it.emoji}`, 110);
    } else if (it.eat) {
        keeperHold({ emoji: it.emoji, keep: true });
        k.hunger = 0;
        keeperSay(pick([`Yum, ${it.name.toLowerCase()}! ${it.emoji}`, `Ooh, ${it.name.toLowerCase()} ${it.emoji}`]), 110);
    } else {
        keeperHold({ emoji: it.emoji, keep: true });
        keeperSay(`Got the ${it.name.toLowerCase()}! ${it.emoji}`, 110);
    }
    if (typeof shopRoom !== 'undefined' && shopRoom) cashierSay(pick(['Thank you! 😊', 'Lovely choice!', 'Enjoy! See you soon!']), 110);
    scene.time.delayedCall(9000, () => { if (k.food && k.food.emoji === it.emoji) keeperHold(null); });
}

// Pick from a group: a little row of the things there, click one for its card
function openShelfPicker(scene, title, list) {
    closeItemCard();
    const objs = [], D = 1980;
    const add = (o, d = D + 2) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.3).setInteractive(), D).on('pointerdown', () => closeItemCard());
    const w = Math.max(260, list.length * 62 + 40);
    add(scene.add.rectangle(400, 300, w, 150, 0xfffaf0).setStrokeStyle(3, 0x2e2b27), D + 1);
    add(scene.add.text(400, 246, title, { fontSize: '14px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
    add(scene.add.text(400, 352, 'Click something to see it', { fontSize: '10px', color: '#8a7a6a' }).setOrigin(0.5));
    list.forEach((it, i) => {
        const x = 400 + (i - (list.length - 1) / 2) * 62;
        const b = add(scene.add.text(x, 292, it.emoji, { fontSize: '30px', backgroundColor: '#f4ecdc', padding: { x: 6, y: 4 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        add(scene.add.text(x, 326, `🪙${it.price}`, { fontSize: '10px', color: '#b8860b' }).setOrigin(0.5));
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); itemCard(scene, it, () => buyShopThing(scene, it), { why: () => notHereToBuy('shop', 'shop') }); });
    });
    itemCardObjs = objs;
}

function makeShopShelvesClickable(scene) {
    const zone = (gx, gy, w, h, lift, title, list) => {
        const p = bunnyScreen(gx, gy);
        scene.add.zone(p.x, p.y - lift, w, h).setInteractive({ useHandCursor: true }).setDepth(60)
            .on('pointerdown', (pp, lx, ly, e) => { if (e) e.stopPropagation(); openShelfPicker(scene, title, list); });
    };
    const x0 = SHOP_X0;
    zone(x0 + 2.5, 0.75, 70, 66, 40, '🛒 Shelf: snacks & things', SHOP_SHELF_ITEMS.slice(0, 3));
    zone(x0 + 5.5, 0.75, 70, 66, 40, '🛒 Shelf: home & bakery', SHOP_SHELF_ITEMS.slice(3, 6));
    zone(x0 + 8.5, 0.75, 70, 66, 40, '🛒 Shelf: tins & frozen', SHOP_SHELF_ITEMS.slice(6));
    zone(x0 + 5.1, 5.1, 80, 40, 14, '🍎 Fruit & veg', SHOP_CRATE_ITEMS);
    zone(x0 + 0.6, 5.6, 34, 76, 34, '🧊 Drinks cooler', SHOP_COOLER_ITEMS);
}

// ---------------------------
// The clothes shop
// ---------------------------
// set: the clothes it puts on (indexes into KEEPER_OPTIONS)
const CLOTHES_ITEMS = [
    { emoji: '🧥', name: 'Green jacket', price: 10, about: 'Smart and warm, with a white T-shirt.', set: { top: 0, shirt: 0 }, rail: 'tops' },
    { emoji: '🧥', name: 'Blue jacket', price: 10, about: 'Denim-blue, goes with everything.', set: { top: 0, shirt: 1 }, rail: 'tops' },
    { emoji: '👚', name: 'Pink hoodie', price: 8, about: 'Super cosy, with a big pocket.', set: { top: 1, shirt: 5 }, rail: 'tops' },
    { emoji: '👚', name: 'Grey-blue hoodie', price: 8, about: 'Cosy for chilly mornings.', set: { top: 1, shirt: 6 }, rail: 'tops' },
    { emoji: '👕', name: 'Red T-shirt', price: 5, about: 'Soft cotton.', set: { top: 2, shirt: 2 }, rail: 'tops' },
    { emoji: '👕', name: 'White T-shirt', price: 5, about: 'A classic.', set: { top: 2, shirt: 7 }, rail: 'tops' },
    { emoji: '🧶', name: 'Purple jumper', price: 8, about: 'Knitted, nice and warm.', set: { top: 3, shirt: 4 }, rail: 'tops' },
    { emoji: '🧶', name: 'Orange jumper', price: 8, about: 'Autumn colours!', set: { top: 3, shirt: 3 }, rail: 'tops' },
    { emoji: '👖', name: 'Blue jeans', price: 7, about: 'Comfy straight-leg jeans.', set: { outfit: 0, bottoms: 3 }, rail: 'bottoms' },
    { emoji: '👖', name: 'Black trousers', price: 7, about: 'Smart enough for the office.', set: { outfit: 0, bottoms: 4 }, rail: 'bottoms' },
    { emoji: '🩳', name: 'Beige shorts', price: 5, about: 'For sunny days.', set: { outfit: 1, bottoms: 5 }, rail: 'bottoms' },
    { emoji: '👗', name: 'Pink skirt', price: 6, about: 'Twirly!', set: { outfit: 2, bottoms: 6 }, rail: 'bottoms' },
    { emoji: '👗', name: 'Red dress', price: 12, about: 'For a special night out.', set: { outfit: 3, shirt: 2 }, rail: 'bottoms' },
    { emoji: '👗', name: 'Blue dress', price: 12, about: 'Light and summery.', set: { outfit: 3, shirt: 1 }, rail: 'bottoms' },
    { emoji: '🧢', name: 'Cap', price: 4, about: 'Keeps the sun off.', set: { hat: 1 }, rail: 'table' },
    { emoji: '🎨', name: 'Beret', price: 5, about: 'Very French. Très chic!', set: { hat: 2 }, rail: 'table' },
    { emoji: '🕶️', name: 'Sunglasses', price: 6, about: 'Cool shades.', set: { glasses: 3 }, rail: 'table' },
    { emoji: '👓', name: 'Round glasses', price: 6, about: 'Clear lenses, cute frames.', set: { glasses: 1 }, rail: 'table' },
    { emoji: '❌', name: 'No hat (take it off)', price: 0, about: 'Free!', set: { hat: 0 }, rail: 'table' },
    { emoji: '😎', name: 'No glasses (take them off)', price: 0, about: 'Free!', set: { glasses: 0 }, rail: 'table' }
];
const CLOTHES_MANNEQUINS = [
    { x: CLOTHES_X0 + 4.2, y: 4.6, item: { emoji: '👗', name: 'Whole outfit: red dress + sunglasses', price: 16, about: 'Exactly what the mannequin is wearing.', set: { outfit: 3, shirt: 2, glasses: 3, hat: 0 } },
        look: { sex: 'Female', hair: 7, top: 2, outfit: 3, shirt: 2, bottoms: 4, glasses: 3, hat: 0 } },
    { x: CLOTHES_X0 + 7.0, y: 4.6, item: { emoji: '🧥', name: 'Whole outfit: blue jacket, jeans + cap', price: 18, about: 'Exactly what the mannequin is wearing.', set: { top: 0, shirt: 1, outfit: 0, bottoms: 3, hat: 1 } },
        look: { sex: 'Male', hair: 7, top: 0, outfit: 0, shirt: 1, bottoms: 3, glasses: 0, hat: 1 } }
];
let clothesShop = null;

function clothesCard(scene, it) {
    const buyers = [{ label: `For ${keeperDesign.name}` }];
    if (typeof livesWithYou === 'function' && livesWithYou() && partnerDesign) buyers.push({ label: `For ${partnerDesign.name}` });
    const sw = it.set.shirt != null ? KEEPER_OPTIONS.shirt[it.set.shirt] : it.set.bottoms != null ? KEEPER_OPTIONS.bottoms[it.set.bottoms] : null;
    itemCard(scene, it, i => {
        const who = i === 1 ? 'p' : 'k';
        wearClothes(scene, who, { ...it.set });
        if (clothesShop) clothesShop.lily.say(pick(['Ooh, that suits you! 😍', 'Great choice! 👗', 'You look fab! ✨']));
        if (who === 'p' && !(partner && partner.sprite && partner.sprite.visible)) keeperSay(`${partnerDesign.name} will look great in this! 🛍️`, 130);
    }, { buyers, swatch: sw, colour: 0xf8e8f0, why: () => notHereToBuy('clothesShop', 'clothes shop') });
}

function createClothesShop(scene) {
    const X = CLOTHES_X0;
    const piece = d => scene.add.graphics().setDepth(d);
    const wallText = (gx, z, text, style) => { const p = bunnyScreen(gx, -0.5); return scene.add.text(p.x, p.y - z, text, style).setOrigin(0.5).setDepth(12.5).setAngle(26.5); };
    wallText(X + 5.5, 104, '👗 STYLE & CO. 👕', { fontSize: '13px', color: '#ffffff', backgroundColor: '#c0507a', padding: { x: 6, y: 3 }, fontStyle: 'bold' });
    wallText(X + 9.6, 78, 'NEW IN ✨', { fontSize: '9px', color: '#2e2b27', backgroundColor: '#fff6a8', padding: { x: 4, y: 3 } });
    const clickable = [];
    const hit = (x, y, w, h, f) => { const z = scene.add.zone(x, y, w, h).setInteractive({ useHandCursor: true }).setDepth(60); z.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); f(); }); clickable.push(z); return z; };
    // Two clothes rails along the back wall
    const rail = (x1, x2, list) => {
        const g = piece(50 + x2 + 1.0);
        const a = bunnyScreen(x1, 1.0), b = bunnyScreen(x2, 1.0);
        g.lineStyle(3, 0x9a9aa0, 1);
        g.lineBetween(a.x, a.y, a.x, a.y - 62); g.lineBetween(b.x, b.y, b.x, b.y - 62); g.lineBetween(a.x, a.y - 62, b.x, b.y - 62);
        list.forEach((it, i) => {
            const t = (i + 0.5) / list.length, p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - 62 };
            const c = it.set.outfit === 3 ? KEEPER_OPTIONS.shirt[it.set.shirt] : it.set.shirt != null ? KEEPER_OPTIONS.shirt[it.set.shirt] : KEEPER_OPTIONS.bottoms[it.set.bottoms];
            g.lineStyle(1.2, 0x5a5a60, 1); g.strokeCircle(p.x, p.y + 2, 2);      // hanger hook
            g.fillStyle(c, 1);
            if (it.rail === 'tops') { g.fillRect(p.x - 6, p.y + 5, 12, 18); g.fillRect(p.x - 9, p.y + 5, 3, 10); g.fillRect(p.x + 6, p.y + 5, 3, 10); }
            else if (it.set.outfit === 3 || it.set.outfit === 2) g.fillPoints([{ x: p.x - 4, y: p.y + 5 }, { x: p.x + 4, y: p.y + 5 }, { x: p.x + 8, y: p.y + (it.set.outfit === 3 ? 34 : 22) }, { x: p.x - 8, y: p.y + (it.set.outfit === 3 ? 34 : 22) }], true);
            else { g.fillRect(p.x - 5, p.y + 5, 10, 6); g.fillRect(p.x - 5, p.y + 10, 4, it.set.outfit === 1 ? 8 : 24); g.fillRect(p.x + 1, p.y + 10, 4, it.set.outfit === 1 ? 8 : 24); }
            g.lineStyle(0.8, 0x2e2b27, 0.7); g.strokeRect(p.x - 6, p.y + 5, 12, 4);
            hit(p.x, p.y + 18, Math.max(10, (b.x - a.x) / list.length), 36, () => clothesCard(scene, it));
        });
    };
    rail(X + 1.4, X + 4.6, CLOTHES_ITEMS.filter(i => i.rail === 'tops'));
    rail(X + 6.0, X + 9.0, CLOTHES_ITEMS.filter(i => i.rail === 'bottoms'));
    // Folded jumpers on shelves (left wall)
    const sh = piece(50 + X + 0.4 + 2.6);
    drawIsoBox(sh, X + 0.35, 2.6, 0.3, 1.1, 66, { left: 0xe8dcc8, right: 0xc8b89c, top: 0xf4ecdc });
    for (let row = 0; row < 3; row++) for (let k = 0; k < 4; k++) {
        const p = bunnyScreen(X + 0.7, 1.75 + k * 0.5);
        sh.fillStyle(KEEPER_OPTIONS.shirt[(k + row * 2) % 8], 1); sh.fillRect(p.x - 6, p.y - 16 - row * 20, 12, 7);
        sh.lineStyle(0.6, 0x2e2b27, 0.6); sh.strokeRect(p.x - 6, p.y - 16 - row * 20, 12, 7);
    }
    const sp = bunnyScreen(X + 0.7, 2.6);
    hit(sp.x, sp.y - 36, 40, 70, () => openClothesPicker(scene, '🧶 Jumpers & hoodies', CLOTHES_ITEMS.filter(i => i.set.top === 3 || i.set.top === 1)));
    // Hats and glasses table
    const tb = piece(50 + X + 2.4 + 6.6);
    drawIsoBox(tb, X + 2.4, 6.6, 0.7, 0.5, 20, { left: 0xffffff, right: 0xe0dcd4, top: 0xf8f4ec });
    const tp = bunnyScreen(X + 2.4, 6.6);
    const table = CLOTHES_ITEMS.filter(i => i.rail === 'table' && i.price > 0);
    table.forEach((it, i) => scene.add.text(tp.x - 21 + i * 14, tp.y - 26 - (i % 2) * 4, it.emoji, { fontSize: '12px' }).setOrigin(0.5).setDepth(51 + X + 2.4 + 6.6));
    hit(tp.x, tp.y - 24, 70, 34, () => openClothesPicker(scene, '🧢 Hats & glasses', CLOTHES_ITEMS.filter(i => i.rail === 'table')));
    // Mannequins
    for (const M of CLOTHES_MANNEQUINS) {
        const key = 'mannequin' + M.x;
        const O = KEEPER_OPTIONS, n = O.skin.length;
        O.skin.push(0xe8e4dc);
        const d = Object.assign({ name: '', age: 30, personality: 'Calm', skin: n, hairColour: 4, beard: 0, look: 0 }, M.look);
        try { makeKeeperTexture(scene, d, key); } finally { O.skin.length = n; }
        const p = bunnyScreen(M.x, M.y);
        const base = piece(50 + M.x + M.y);
        base.fillStyle(0x9a9aa0, 1); base.fillEllipse(p.x, p.y, 26, 10);
        scene.add.sprite(p.x, p.y - 3, key, 0).setOrigin(0.5, 1).setScale(1.05).setDepth(100 + M.x + M.y);
        hit(p.x, p.y - 40, 30, 76, () => clothesCard(scene, M.item));
    }
    // Changing room with a curtain, a big mirror, a rug
    const cr = piece(50 + X + 10.6 + 1.2);
    drawIsoBox(cr, X + 10.9, 1.2, 0.6, 0.06, 80, { left: 0xd8c8b0, right: 0xc0b098, top: 0xe8dcc8 });
    drawIsoBox(cr, X + 10.3, 1.2, 0.06, 0.7, 80, { left: 0xd8c8b0, right: 0xc0b098, top: 0xe8dcc8 });
    const c1 = bunnyScreen(X + 10.3, 1.9), c2 = bunnyScreen(X + 11.5, 1.9);
    cr.fillStyle(0xc0507a, 1);
    for (let k = 0; k < 7; k++) { const t = k / 7, t2 = (k + 1) / 7; cr.fillPoints([{ x: c1.x + (c2.x - c1.x) * t, y: c1.y + (c2.y - c1.y) * t - 76 }, { x: c1.x + (c2.x - c1.x) * t2, y: c1.y + (c2.y - c1.y) * t2 - 76 }, { x: c1.x + (c2.x - c1.x) * t2, y: c1.y + (c2.y - c1.y) * t2 - 2 }, { x: c1.x + (c2.x - c1.x) * t, y: c1.y + (c2.y - c1.y) * t - 2 }], true); cr.fillStyle(k % 2 ? 0xc0507a : 0xa8406a, 1); }
    scene.add.text(bunnyScreen(X + 10.9, 1.9).x, bunnyScreen(X + 10.9, 1.9).y - 88, 'Changing room', { fontSize: '8px', color: '#ffffff', backgroundColor: '#2e2b27aa', padding: { x: 2, y: 1 } }).setOrigin(0.5).setDepth(60);
    const mi = piece(50 + X + 0.3 + 6);
    drawIsoBox(mi, X + 0.25, 6, 0.08, 0.5, 70, { left: 0xc8a84a, right: 0xa8883a, top: 0xd8b85a });
    const m1 = bunnyScreen(X + 0.35, 5.6), m2 = bunnyScreen(X + 0.35, 6.4);
    mi.fillStyle(0xbfe0f0, 1); mi.fillPoints([{ x: m1.x, y: m1.y - 8 }, { x: m2.x, y: m2.y - 8 }, { x: m2.x, y: m2.y - 66 }, { x: m1.x, y: m1.y - 66 }], true);
    mi.fillStyle(0xffffff, 0.6); mi.fillTriangle(m1.x + 3, m1.y - 50, m1.x + 9, m1.y - 54, m1.x + 5, m1.y - 40);
    const rug = piece(2);
    const rp = (x, y) => bunnyScreen(x, y);
    rug.fillStyle(0xe8b8d0, 1); rug.fillPoints([rp(X + 3.4, 3.8), rp(X + 7.8, 3.8), rp(X + 7.8, 5.4), rp(X + 3.4, 5.4)], true);
    // Till and Lily the shop assistant
    const till = piece(50 + X + 9.6 + 6.4);
    drawIsoBox(till, X + 9.6, 6.4, 0.45, 1.1, 26, { left: 0xc0507a, right: 0xa8406a, top: 0xf4e8ec });
    drawIsoBox(till, X + 9.55, 6.0, 0.2, 0.2, 10, { left: 0x4a4a4a, right: 0x3a3a3a, top: 0x6a6a6a }, 26);
    scene.add.text(bunnyScreen(X + 9.6, 6.9).x, bunnyScreen(X + 9.6, 6.9).y - 34, '🛍️', { fontSize: '11px' }).setOrigin(0.5).setDepth(51 + X + 9.6 + 6.9);
    const LILY = { name: 'Lily', sex: 'Female', age: 23, personality: 'Cheerful', skin: 2, hair: 2, hairColour: 0, shirt: 5, outfit: 2, bottoms: 4, glasses: 0, beard: 0, look: 0, hat: 0, top: 2 };
    makeKeeperTexture(scene, LILY, 'lilyTex');
    const lily = new TownPerson(scene, 'clothesShop', [{ x: X + 10.6, y: 6.1 }, { x: X + 10.6, y: 6.12, wait: 600 }, { x: X + 10.6, y: 6.8, wait: 400 }],
        { texture: 'lilyTex', speed: 0.01, lines: ['Hi! Let me know if you need any help! 😊', 'Everything on the rails is new in ✨', 'The changing room is free! 👗', 'Love your style! 💕'] });
    lily.name = 'Lily'; lily.talkAs = 'shop';
    lily.say = text => { if (typeof personSpeaks === 'function') personSpeaks(lily, text, true); if (lily.bubble) lily.bubble.destroy(); lily.bubble = scene.add.text(0, 0, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffdd', padding: { x: 3, y: 2 } }).setOrigin(0.5, 1).setDepth(1450); scene.time.delayedCall(2600, () => { if (lily.bubble) { lily.bubble.destroy(); lily.bubble = null; } }); };
    lily.tagText = scene.add.text(0, 0, 'Lily (shop)', { fontSize: '9px', color: '#ffffff', backgroundColor: '#c0507acc', padding: { x: 2, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    town.people.push(lily);
    // A couple of shoppers browsing
    const shopper1 = new TownPerson(scene, 'clothesShop', [{ x: X + 2.5, y: 2 }, { x: X + 3.5, y: 2, wait: 400 }, { x: X + 7.5, y: 2, wait: 500 }, { x: X + 7.5, y: 3 }], { lines: ['Ooh, this colour is lovely!', 'Do they have it in my size?', 'I need a new jacket…'] });
    const shopper2 = new TownPerson(scene, 'clothesShop', [{ x: X + 5.5, y: 7.4 }, { x: X + 2.6, y: 7.4, wait: 500 }, { x: X + 5.5, y: 7.4, wait: 300 }], { lines: ['Hats! I love hats 🧢', 'Hmm, sunglasses or a cap?'] });
    town.people.push(shopper1, shopper2);
    clothesShop = { scene, lily, clickable };
}

function openClothesPicker(scene, title, list) {
    closeItemCard();
    const objs = [], D = 1980;
    const add = (o, d = D + 2) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.3).setInteractive(), D).on('pointerdown', () => closeItemCard());
    const w = Math.max(280, list.length * 66 + 40);
    add(scene.add.rectangle(400, 300, w, 160, 0xfffaf0).setStrokeStyle(3, 0x2e2b27), D + 1);
    add(scene.add.text(400, 242, title, { fontSize: '14px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
    add(scene.add.text(400, 356, 'Click something to see it', { fontSize: '10px', color: '#8a7a6a' }).setOrigin(0.5));
    list.forEach((it, i) => {
        const x = 400 + (i - (list.length - 1) / 2) * 66;
        const b = add(scene.add.text(x, 290, it.emoji, { fontSize: '28px', backgroundColor: '#f8e8f0', padding: { x: 6, y: 4 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        add(scene.add.text(x, 326, it.name.replace(/^No (hat|glasses).*/, 'Take off'), { fontSize: '8px', color: '#2e2b27', align: 'center', wordWrap: { width: 60 } }).setOrigin(0.5));
        add(scene.add.text(x, 340, `🪙${it.price}`, { fontSize: '9px', color: '#b8860b' }).setOrigin(0.5));
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); clothesCard(scene, it); });
    });
    itemCardObjs = objs;
}

function updateShopping(scene) {
    if (itemCardObjs && roomTransitioning) closeItemCard();
    const C = clothesShop;
    if (!C) return;
    const on = currentRoomKey === 'clothesShop';
    if (on) for (const p of town.people) if (p.room === 'clothesShop') p.update();
    const L = C.lily;
    const s = bunnyScreen(L.gx, L.gy);
    L.tagText.setPosition(s.x, s.y - KEEPER_H * L.sprite.scaleY - 2).setVisible(on);
}
