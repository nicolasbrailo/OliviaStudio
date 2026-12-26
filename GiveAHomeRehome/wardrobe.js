// ===========================
// THE KEEPER'S WARDROBE: a closet full of clothes
// ===========================
// A tall wardrobe against the left wall of the keeper's house (the front
// part, beside the cat bed). Click it: the doors open (clothes hang inside)
// and a panel lets you try on tops (jacket, hoodie, T-shirt, jumper) and
// their colour, trousers/shorts/skirt/dress and colour, hats and glasses,
// with a big preview. "Wear it!" saves the look (same keeper save as the
// designer) and the keeper shows it off.

const WARDROBE = { x: HOME_X0 + 0.35, y: 9.6, a: 0.32, b: 0.66, h: 72 };
// Owner asked: "make a wardrobe for Leo": a darker one between the sofa and hers
const LEO_WARDROBE = { x: HOME_X0 + 0.35, y: 8.2, a: 0.3, b: 0.56, h: 76, wood: { left: 0x8a6a4a, right: 0x6a4e34, top: 0x9a7a58 }, who: 'p' };
let wardrobeG = null, leoWardrobeG = null;
let wardrobePanel = null;

function createWardrobe(scene) {
    wardrobeG = scene.add.graphics().setDepth(50 + WARDROBE.x + WARDROBE.y);
    drawWardrobe(false);
    const c = bunnyScreen(WARDROBE.x + WARDROBE.a, WARDROBE.y);
    const zone = scene.add.zone(c.x - 6, c.y - 36, 42, 80).setInteractive({ useHandCursor: true }).setDepth(60);
    zone.on('pointerdown', () => openWardrobe(scene));
    const tag = scene.add.text(c.x - 4, c.y - 90, '👗 Clothes', {
        fontSize: '10px', color: '#ffffff', backgroundColor: '#6a3a6acc', padding: { x: 3, y: 2 }
    }).setOrigin(0.5).setDepth(60);
    tag.setInteractive({ useHandCursor: true }).on('pointerdown', () => openWardrobe(scene));
    // Leo's
    const L = LEO_WARDROBE;
    leoWardrobeG = scene.add.graphics().setDepth(50 + L.x + L.y);
    drawWardrobe(false, L);
    const lc = bunnyScreen(L.x + L.a, L.y);
    const lz = scene.add.zone(lc.x - 6, lc.y - 38, 36, 84).setInteractive({ useHandCursor: true }).setDepth(60);
    lz.on('pointerdown', () => openWardrobe(scene, 'p'));
    L.tag = scene.add.text(lc.x - 4, lc.y - 96, '', { fontSize: '10px', color: '#ffffff', backgroundColor: '#3a5a8acc', padding: { x: 3, y: 2 } }).setOrigin(0.5).setDepth(60);
    L.tag.setInteractive({ useHandCursor: true }).on('pointerdown', () => openWardrobe(scene, 'p'));
    scene.events.on('update', () => {
        const on = typeof partnerActive === 'function' && partnerActive() && partnerDesign;
        L.tag.setVisible(!!on);
        if (on) L.tag.setText(`👔 ${partnerDesign.name}'s clothes`);
    });
}

function drawWardrobe(open, C = WARDROBE) {
    const g = C === LEO_WARDROBE ? leoWardrobeG : wardrobeG;
    if (!g) return;
    g.clear();
    drawIsoBox(g, C.x, C.y, C.a, C.b, C.h, C.wood || { left: 0xf2ead8, right: 0xd8ccb0, top: 0xfaf4e6 });
    const fx = C.x + C.a;
    const P = (y, z, x = fx) => { const p = bunnyScreen(x, y); return { x: p.x, y: p.y - z }; };
    const quad = (pts, c, line = true) => {
        g.fillStyle(c, 1); g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fillPath();
        if (line) { g.lineStyle(1.5, 0x2e2b27, 1); g.strokePath(); }
    };
    const y1 = C.y - C.b + 0.06, y2 = C.y + C.b - 0.06, ym = C.y;
    if (!open) {
        quad([P(y1 + 0.08, 12), P(ym - 0.06, 12), P(ym - 0.06, C.h - 8), P(y1 + 0.08, C.h - 8)], 0xbfe0f0);   // mirror door
        g.fillStyle(0xffffff, 0.6); const m = P(y1 + 0.2, 50); g.fillTriangle(m.x, m.y, m.x + 6, m.y - 3, m.x + 2, m.y + 10);
        const a = P(ym, 4), b = P(ym, C.h - 4);
        g.lineStyle(1.5, 0xa8987a, 1); g.lineBetween(a.x, a.y, b.x, b.y);
        for (const dy of [-0.07, 0.07]) { const k = P(ym + dy, 38); g.fillStyle(0xc8a84a, 1); g.fillCircle(k.x, k.y, 1.8); }
        const d1 = P(y1, 5), d2 = P(y2, 5);
        g.lineStyle(1.2, 0xa8987a, 1); g.lineBetween(d1.x, d1.y, d2.x, d2.y);                              // drawer line
        return;
    }
    // Open: dark inside, a rail of hanging clothes, shoes below, doors swung out
    quad([P(y1, 4), P(y2, 4), P(y2, C.h - 4), P(y1, C.h - 4)], 0x4a3a2a);
    const r1 = P(y1 + 0.05, C.h - 12), r2 = P(y2 - 0.05, C.h - 12);
    g.lineStyle(2, 0xb8b8b8, 1); g.lineBetween(r1.x, r1.y, r2.x, r2.y);
    const cols = KEEPER_OPTIONS.shirt;
    for (let i = 0; i < 8; i++) {
        const p = P(y1 + 0.1 + i * 0.145, C.h - 12);
        g.fillStyle(cols[i % cols.length], 1);
        const long = i % 3 === 1;
        g.fillRect(p.x - 3, p.y + 2, 6, long ? 34 : 22);
        g.lineStyle(0.8, 0x2e2b27, 0.8); g.strokeRect(p.x - 3, p.y + 2, 6, long ? 34 : 22);
    }
    for (const [yy, c] of [[y1 + 0.3, 0xd8443a], [y2 - 0.35, 0xf4f1ea]]) { const s = P(yy, 8); g.fillStyle(c, 1); g.fillEllipse(s.x, s.y - 2, 10, 5); }
    quad([P(y1, 2), P(y1, 2, fx + 0.6), P(y1, C.h - 2, fx + 0.6), P(y1, C.h - 2)], 0xbfe0f0);
    quad([P(y2, 2), P(y2, 2, fx + 0.6), P(y2, C.h - 2, fx + 0.6), P(y2, C.h - 2)], 0xe8dcc4);
}

// Owner asked for a Halloween, Christmas, Valentine's Day and Easter costume.
// Each wardrobe (Stella's + Leo's) has a costume row; "👕 Normal" puts back
// what was worn before (`before`). `costume` adds the details (keeper.js).
const COSTUMES = [
    { key: 'halloween', emoji: '🎃', name: 'Halloween', line: 'Trick or treat! 🎃👻',
        k: { top: 'T-shirt', shirt: 0x5a2a7a, outfit: 'Dress', bottoms: 0x3a1a4a, hat: 'Witch hat', costume: 'witch' },
        p: { top: 'Blazer', shirt: 0x2a2a2a, outfit: 'Trousers', bottoms: 0x2a2a2a, hat: 'Witch hat', costume: 'wizard' } },
    { key: 'christmas', emoji: '🎅', name: 'Christmas', line: 'Ho ho ho! Merry Christmas! 🎅🎄',
        k: { top: 'Jumper', shirt: 0xc8302a, outfit: 'Dress', bottoms: 0xc8302a, hat: 'Santa hat', costume: 'santa' },
        p: { top: 'Jumper', shirt: 0xc8302a, outfit: 'Trousers', bottoms: 0xc8302a, hat: 'Santa hat', costume: 'santa' } },
    { key: 'valentine', emoji: '💘', name: 'Valentine', line: 'Happy Valentine\'s Day! 💘',
        k: { top: 'T-shirt', shirt: 0xe87ab8, outfit: 'Dress', bottoms: 0xe87ab8, hat: 'Heart band', costume: 'valentine' },
        p: { top: 'Shirt & tie', shirt: 0xf2f2f2, outfit: 'Trousers', bottoms: 0x2a2a2a, hat: 'Heart band', costume: 'valentine' } },
    { key: 'aprilFools', emoji: '🤡', name: 'April Fools', line: 'April Fools! Hehe, got you! 🤡😜',
        k: { top: 'T-shirt', shirt: 0xd8443a, outfit: 'Skirt', bottoms: 0xf2c83a, hat: 'Jester hat', costume: 'jester' },
        p: { top: 'T-shirt', shirt: 0xd8443a, outfit: 'Trousers', bottoms: 0xf2c83a, hat: 'Jester hat', costume: 'jester' } },
    { key: 'easter', emoji: '🐰', name: 'Easter', line: 'Hoppy Easter! 🐰🥚',
        k: { top: 'T-shirt', shirt: 0xf8e89a, outfit: 'Dress', bottoms: 0xa8e0b8, hat: 'Bunny ears', costume: 'easter' },
        p: { top: 'Hoodie', shirt: 0xa8d8f0, outfit: 'Shorts', bottoms: 0xa8e0b8, hat: 'Bunny ears', costume: 'easter' } }
];
const COSTUME_FIELDS = ['top', 'shirt', 'outfit', 'bottoms', 'hat'];
function costumeDesign(c, who) {
    const O = KEEPER_OPTIONS, s = c[who === 'p' ? 'p' : 'k'];
    return { top: O.top.indexOf(s.top), shirt: O.shirt.indexOf(s.shirt), outfit: O.outfit.indexOf(s.outfit), bottoms: O.bottoms.indexOf(s.bottoms), hat: O.hat.indexOf(s.hat), costume: s.costume };
}
function costumeLine(costume) { const c = COSTUMES.find(o => o.k.costume === costume || o.p.costume === costume); return c ? c.line : null; }

function openWardrobe(scene, who = 'k') {
    if (wardrobePanel || roomTransitioning || keeperEditor || draggedItemSprite || fridgePanel || decorPanel || !keeperDesign) return;
    if (who === 'p' && !(typeof partnerActive === 'function' && partnerActive() && partnerDesign)) return;
    const own = who === 'p' ? partnerDesign : keeperDesign, C = who === 'p' ? LEO_WARDROBE : WARDROBE;
    drawWardrobe(true, C);
    if (CatSounds.creak) CatSounds.creak();
    const d = { ...own, top: own.top || 0 };
    const objs = [];
    const add = o => { o.setScrollFactor(0); o.setDepth(1900 + objs.length * 0.001); objs.push(o); return o; };
    const dim = add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.5)).setInteractive();
    dim.on('pointerdown', () => closeWardrobe());
    const px = 140, py = 100, W = 520, H = 420;
    const bg = add(scene.add.graphics());
    bg.fillStyle(0xd8ccb0, 1); bg.fillRoundedRect(px - 10, py - 10, W + 20, H + 20, 14);
    bg.fillStyle(0xfaf4e6, 1); bg.fillRoundedRect(px, py, W, H, 10);
    bg.lineStyle(3, 0x2e2b27, 1); bg.strokeRoundedRect(px - 10, py - 10, W + 20, H + 20, 14);
    bg.fillStyle(0xbfe0f0, 1); bg.fillRoundedRect(px + 20, py + 50, 170, 300, 10);   // mirror
    bg.lineStyle(2, 0x2e2b27, 1); bg.strokeRoundedRect(px + 20, py + 50, 170, 300, 10);
    add(scene.add.text(px + W / 2, py + 24, `${who === 'p' ? '👔' : '👗'} ${d.name}'s wardrobe`, { fontSize: '18px', color: '#2e2b27', fontStyle: 'bold' })).setOrigin(0.5);
    const preview = add(scene.add.graphics());
    const button = (x, y, text, w, onClick, colour = 0xffffff) => {
        const r = add(scene.add.rectangle(x, y, w, 26, colour).setStrokeStyle(2, 0x2e2b27));
        add(scene.add.text(x, y, text, { fontSize: '13px', color: '#2e2b27', fontStyle: 'bold' })).setOrigin(0.5);
        r.setInteractive({ useHandCursor: true }).on('pointerdown', onClick);
        return r;
    };
    const rows = [];
    const rx = px + 210, vx = px + 418;
    let ry = py + 75;
    // Leo's wardrobe has boys' clothes: no skirts or dresses, no pink
    const allowed = key => {
        const all = KEEPER_OPTIONS[key].map((_, i) => i);
        if (who !== 'p') return all;
        if (key === 'outfit') return all.filter(i => ['Trousers', 'Shorts'].includes(KEEPER_OPTIONS.outfit[i]));
        if (key === 'shirt' || key === 'bottoms') return all.filter(i => KEEPER_OPTIONS[key][i] !== 0xe87ab8);
        if (key === 'hat') return all.filter(i => KEEPER_OPTIONS.hat[i] !== 'Beret');
        return all;
    };
    const step = (key, dir) => { const A = allowed(key), i = A.indexOf(d[key]); d[key] = A[(Math.max(0, i) + dir + A.length) % A.length]; d.costume = null; };
    if (who === 'p' && !d.costume) for (const key of ['outfit', 'shirt', 'bottoms', 'hat']) if (!allowed(key).includes(d[key])) d[key] = allowed(key)[0];
    const row = (label, key) => {
        const list = KEEPER_OPTIONS[key];
        add(scene.add.text(rx, ry, label, { fontSize: '14px', color: '#2e2b27', fontStyle: 'bold' })).setOrigin(0, 0.5);
        button(vx - 60, ry, '<', 30, () => { step(key, -1); refresh(); });
        button(vx + 80, ry, '>', 30, () => { step(key, 1); refresh(); });
        const v = add(scene.add.text(vx + 10, ry, '', { fontSize: '13px', color: '#2e2b27' })).setOrigin(0.5);
        const sw = add(scene.add.rectangle(vx + 10, ry, 70, 18, 0xffffff).setStrokeStyle(1.5, 0x2e2b27));
        rows.push(() => {
            const val = list[d[key]];
            const colour = typeof val === 'number';
            sw.setVisible(colour); v.setVisible(!colour);
            if (colour) sw.setFillStyle(val); else v.setText(val);
        });
        ry += 40;
    };
    row('Top', 'top');
    row('Top colour', 'shirt');
    row('Bottoms', 'outfit');
    row('Bottoms colour', 'bottoms');
    row('Hat', 'hat');
    row('Glasses', 'glasses');
    // Costumes
    add(scene.add.text(rx, ry - 4, '🎭 Costumes', { fontSize: '14px', color: '#2e2b27', fontStyle: 'bold' })).setOrigin(0, 0.5);
    COSTUMES.forEach((c, i) => button(rx + 18 + i * 40, ry + 24, c.emoji, 36, () => {
        if (!d.costume) d.before = Object.fromEntries(COSTUME_FIELDS.map(f => [f, d[f]]));
        Object.assign(d, costumeDesign(c, who));
        refresh();
    }, 0xf8e0f0));
    button(rx + 18 + COSTUMES.length * 40 + 20, ry + 24, '👕 Normal', 80, () => {
        if (d.before) Object.assign(d, d.before);
        d.costume = null; d.before = null;
        refresh();
    }, 0xe0f0f8);
    button(px + 300, py + H - 30, '🎲 Surprise me', 130, () => {
        for (const k of ['top', 'shirt', 'outfit', 'bottoms', 'hat']) { const A = allowed(k).filter(i => !TALL_HATS.includes(KEEPER_OPTIONS.hat[i]) || k !== 'hat'); d[k] = A[Math.floor(Math.random() * A.length)]; }
        d.costume = null;
        refresh();
    }, 0xf2d27a);
    button(px + 445, py + H - 30, '✓ Wear it!', 120, () => {
        closeWardrobe();
        const wear = { top: d.top, shirt: d.shirt, outfit: d.outfit, bottoms: d.bottoms, hat: d.hat, glasses: d.glasses, costume: d.costume || null, before: d.costume ? d.before || null : null };
        if (who === 'p') { wearClothes(scene, 'p', wear); return; }
        Object.assign(keeperDesign, wear);
        saveKeeper(keeperDesign);
        makeKeeperTexture(scene, keeperDesign);
        if (typeof outfitNow !== 'undefined') outfitNow.k = null;
        if (keeper) {
            keeper.sprite.setTexture('keeperTex', 0);
            if (!keeper.asleep) {
                const lines = { Grumpy: 'Hmph. It fits, I suppose.', Shy: '…do I look okay?', Funny: 'Fashion show! *strikes a pose*', Energetic: 'Looking good, feeling great!' };
                keeperSay(costumeLine(keeperDesign.costume) || lines[keeperDesign.personality] || 'How do I look? ✨', 160);
                if (!keeper.food) { keeper.state = 'dance'; keeper.timer = 90; }
            }
        }
    }, 0x8ad88a);
    button(px + W - 22, py + 18, '✕', 26, () => closeWardrobe());
    const refresh = () => {
        preview.clear();
        const s = 3.4 * keeperScale(d) / 1.05;
        drawKeeper(preview, px + 105 - (KEEPER_W / 2) * s, py + 340 - KEEPER_H * s, s, d, KEEPER_FRAMES.stand);
        rows.forEach(f => f());
    };
    wardrobePanel = { objs, C };
    refresh();
}

function closeWardrobe() {
    if (!wardrobePanel) return;
    wardrobePanel.objs.forEach(o => o.destroy());
    const C = wardrobePanel.C;
    wardrobePanel = null;
    drawWardrobe(false, C);
}

// Put clothes on Stella ('k') or Leo ('p'): save, rebuild the look, show off
// (the wardrobes and the clothes shop use it)
function wearClothes(scene, who, clothes) {
    if (!('costume' in clothes)) clothes = { ...clothes, costume: null, before: null };   // new clothes from a shop: costume off
    if (who === 'p') {
        if (!partnerDesign) return;
        Object.assign(partnerDesign, clothes);
        savePartner(partnerDesign);
        makeKeeperTexture(scene, partnerDesign, 'partnerTex');
        if (typeof outfitNow !== 'undefined') outfitNow.p = null;
        if (partner && partner.sprite) {
            partner.sprite.setTexture('partnerTex', 0);
            if (!partner.asleep && typeof partnerSay === 'function') partnerSay(costumeLine(partnerDesign.costume) || pick(['Looking sharp, eh? 😎', 'How do I look? 🕺', 'New look! Do you like it? 😄']), 150);
        }
        return;
    }
    Object.assign(keeperDesign, clothes);
    saveKeeper(keeperDesign);
    makeKeeperTexture(scene, keeperDesign);
    if (typeof outfitNow !== 'undefined') outfitNow.k = null;
    if (keeper) {
        keeper.sprite.setTexture('keeperTex', 0);
        if (!keeper.asleep) {
            keeperSay(pick(['I love it! 😍', 'How do I look? ✨', 'So pretty! 💕']), 150);
            if (!keeper.food && keeper.state !== 'job' && keeper.state !== 'walk') { keeper.state = 'dance'; keeper.timer = 90; }
        }
    }
}
