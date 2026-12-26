// ===========================
// PYJAMAS, CUDDLES, A FAST NIGHT, SWIMSUITS, A BEACH DAY
// ===========================
// Owner asked:
// - "when Stella and Leo go to sleep make them put on pyjamas, make them go
//   close with Leo putting an arm over Stella, and make the night seem to go
//   really fast": at home from 21:30 to 07:00 both wear pyjamas (own textures
//   built from their design: long-sleeved top + trousers in a pastel, no
//   hat/glasses). In bed they lie close; his arm lies over her on the duvet
//   and little hearts float up. While they sleep the clock runs 12× faster
//   (nightSpeed(), game.js) with a "🌙 ⏩" note.
// - "when Stella or Leo go to the beach they bring beach stuff and swimsuits":
//   at the beach she wears a swimsuit + sunglasses, lays out a towel with her
//   bag, sun cream and flip-flops; Leo comes along if he's at home (swim
//   shorts; partnerWhere() === 'beach'), paddles and sunbathes.
// - "Leo doesn't move": couldn't make it happen; a watchdog gets him going
//   again if he stands frozen in the same state for 25 s.

const PJ_COLOURS = { k: [0xd8b8f0, 0xb898e0], p: [0x9ac8f0, 0x6a9ad8] };
const SWIM_COLOURS = { k: 0xe8508a, p: 0x2a8ad8 };
let outfitNow = { k: 'day', p: 'day' }, nightNote = null, cuddleG = null, cuddleT = 0, beachDay = null, leoWatch = { n: 0, key: '' };

// A texture for an outfit: the person's own design with other clothes
function makeOutfitTexture(scene, d, key, o) {
    const O = KEEPER_OPTIONS, shirts = O.shirt.length, bots = O.bottoms.length;
    O.shirt.push(o.shirt); O.bottoms.push(o.bottoms);
    const dd = Object.assign({}, d, { shirt: shirts, bottoms: bots, top: o.top, outfit: o.outfit, hat: o.hat || 0, costume: null, glasses: o.glasses != null ? o.glasses : d.glasses });
    try { makeKeeperTexture(scene, dd, key); } finally { O.shirt.length = shirts; O.bottoms.length = bots; }
}

function wantOutfit(who) {
    const t = minuteOfDay(), o = who === 'k' ? keeper : partner;
    if (!o) return 'day';
    if (who === 'p' && beachDay && beachDay.leo) return 'day';      // his beach look is on the walker
    const room = who === 'k' ? o.room : (partnerWhere() === 'home' ? 'keeperHome' : partnerWhere() === 'bath' ? 'bathroom' : o.room);
    if ((t >= 21 * 60 + 30 || t < 7 * 60 || o.asleep) && (room === 'keeperHome' || room === 'bathroom')) return 'pj';
    if (typeof weddingDressOn === 'function' && weddingDressOn(who)) return 'wedding';   // wedding.js
    if (who === 'k' && typeof duty !== 'undefined' && duty && room !== 'keeperHome' && room !== 'bathroom') return duty.kind;   // uniform (jobs.js)
    if (who === 'k' && (room === 'beach' || room === 'waterPark')) return 'swim';
    return 'day';
}

function outfitKey(who, kind) {
    const base = who === 'k' ? 'keeperTex' : 'partnerTex';
    return kind === 'day' ? base : base + '_' + kind;
}

function buildOutfit(scene, who, kind) {
    const d = who === 'k' ? keeperDesign : partnerDesign, key = outfitKey(who, kind);
    if (kind === 'pj') makeOutfitTexture(scene, d, key, { shirt: PJ_COLOURS[who][0], bottoms: PJ_COLOURS[who][1], top: 3, outfit: 0, glasses: 0 });
    else if (kind === 'swim') makeOutfitTexture(scene, d, key, { shirt: SWIM_COLOURS[who], bottoms: SWIM_COLOURS[who], top: 2, outfit: 1, glasses: 3 });
    else if (kind === 'wedding') makeOutfitTexture(scene, d, key, weddingClothes(d));
    else if (typeof DUTY !== 'undefined' && DUTY[kind]) makeOutfitTexture(scene, d, key, DUTY[kind].uniform);
    return key;
}

function updateOutfits(scene) {
    for (const who of ['k', 'p']) {
        const o = who === 'k' ? keeper : partner;
        if (!o || !o.sprite || (who === 'p' && !partnerActive())) continue;
        const want = wantOutfit(who);
        if (want !== outfitNow[who] || o.sprite.texture.key !== outfitKey(who, want)) {
            const frame = o.sprite.frame.name;
            const key = want === 'day' ? outfitKey(who, 'day') : buildOutfit(scene, who, want);
            o.sprite.setTexture(key, frame);
            const was = outfitNow[who];
            outfitNow[who] = want;
            if (o.sprite.visible && !o.asleep && was !== want) {
                const say = who === 'k' ? keeperSay : partnerSay;
                if (want === 'pj') say(pick(['Pyjama time! 🌙', 'Into my comfy pyjamas 😌', 'Cosy pyjamas on! 💤']), 140);
                else if (want === 'swim') say(pick(['Swimsuit on! 👙☀️', 'Beach time! 🏖️', 'Sunglasses on 😎']), 140);
                else if (was === 'pj') say(pick(['Getting dressed! 👕', 'Right, clothes on, work time!']), 120);
            }
        }
    }
}

// ---------------------------
// Cuddled up in bed: his arm over her, hearts now and then
// ---------------------------
function updateCuddle(scene) {
    const k = keeper, p = partner;
    const on = k && p && partnerActive() && k.asleep && p.asleep && !goodnight && currentRoomKey === 'keeperHome' && k.sprite.visible && p.sprite.visible && partnerWhere() === 'home';
    if (!cuddleG) cuddleG = scene.add.graphics();
    cuddleG.clear();
    if (!on) return;
    const B = HOME_BED, dir = { x: 0.894, y: -0.447 };
    const chest = (o) => { const L = KEEPER_H * o.sprite.scaleY; return { x: o.sprite.x + dir.x * L * 0.62, y: o.sprite.y + dir.y * L * 0.62 }; };
    const a = chest(p), b = chest(k);
    const ex = b.x + (b.x - a.x) * 0.35, ey = b.y + (b.y - a.y) * 0.35;
    const sleeve = PJ_COLOURS.p[0], skin = KEEPER_OPTIONS.skin[partnerDesign.skin];
    cuddleG.setDepth(50 + B.x + B.y + 3.3);
    cuddleG.lineStyle(9, 0x2e2b27, 1); cuddleG.lineBetween(a.x, a.y, ex, ey);
    cuddleG.lineStyle(7, sleeve, 1); cuddleG.lineBetween(a.x, a.y, a.x + (ex - a.x) * 0.75, a.y + (ey - a.y) * 0.75);
    cuddleG.lineStyle(7, skin, 1); cuddleG.lineBetween(a.x + (ex - a.x) * 0.75, a.y + (ey - a.y) * 0.75, ex, ey);
    cuddleG.fillStyle(skin, 1); cuddleG.fillCircle(ex, ey, 4.5); cuddleG.lineStyle(1, 0x2e2b27, 1); cuddleG.strokeCircle(ex, ey, 4.5);
    if (++cuddleT % 260 === 0) {
        const h = scene.add.text((a.x + b.x) / 2, (a.y + b.y) / 2 - 30, pick(['💕', '❤️', '💤']), { fontSize: '13px' }).setOrigin(0.5).setDepth(1449);
        scene.tweens.add({ targets: h, y: h.y - 30, alpha: 0, duration: 1600, onComplete: () => h.destroy() });
    }
}

// Lying close together (home.js / partner.js call these offsets)
function bedOffset(who) { return partnerActive() ? (who === 'k' ? -0.2 : 0.22) : 0; }

// ---------------------------
// The night flies by while they sleep
// ---------------------------
function nightSpeed() {
    const fast = keeperNight() && keeper && keeper.asleep && !goodnight && !keeperEditor;
    return fast ? 12 : 1;
}
function updateNightNote(scene) {
    const on = nightSpeed() > 1;
    if (!nightNote) nightNote = scene.add.text(400, 560, '🌙 Night-time… z z z  ⏩', { fontSize: '13px', color: '#ffffff', backgroundColor: '#2a3a6acc', padding: { x: 8, y: 4 } }).setOrigin(0.5).setScrollFactor(0).setDepth(1003);
    nightNote.setVisible(on);
    if (on) nightNote.setText(`🌙 Night-time… z z z  ⏩  ${formatTime(minuteOfDay())}`);
}

// ---------------------------
// A beach day: towel and bag, Leo comes along
// ---------------------------
function updateBeachDay(scene) {
    const k = keeper;
    const there = k && k.room === 'beach' && currentRoomKey === 'beach' && k.sprite.visible;
    if (there && !beachDay) {
        const X = ROOMS.beach.x0, T = { x: X + 3.4, y: 4.6 }, s = bunnyScreen(T.x, T.y);
        beachDay = { objs: [] };
        const g = scene.add.graphics().setDepth(0.9);
        drawIsoBox(g, T.x, T.y, 0.38, 0.85, 1, { top: 0xf2c84a, left: 0xe0b83a, right: 0xe0b83a });
        for (let i = -2; i <= 2; i++) { const a = bunnyScreen(T.x - 0.38, T.y + i * 0.3), b = bunnyScreen(T.x + 0.38, T.y + i * 0.3); g.lineStyle(3, 0xffffff, 0.8); g.lineBetween(a.x, a.y, b.x, b.y); }
        beachDay.objs.push(g);
        beachDay.objs.push(scene.add.text(s.x + 30, s.y + 4, '👜', { fontSize: '16px' }).setOrigin(0.5, 1).setDepth(52 + T.x + T.y));
        beachDay.objs.push(scene.add.text(s.x + 14, s.y + 18, '🧴🩴', { fontSize: '11px' }).setOrigin(0.5, 1).setDepth(52 + T.x + T.y));
        scene.time.delayedCall(1500, () => keeperSay(pick(['Towel down, sun cream on! 🧴', 'I brought everything! 👜🏖️', 'Perfect spot for my towel! ☀️']), 150));
        // Leo comes too, if he's free at home
        if (partnerActive() && partnerWhere() === 'home' && !partner.asleep && !argue && !partner.job && !keeperNight()) {
            const key = buildOutfit(scene, 'p', 'swim');
            const L = new TownPerson(scene, 'beach', [{ x: X + 4.4, y: 4.8, wait: 500, pose: KEEPER_FRAMES.crouch }, { x: X + 6, y: 1.2, wait: 400 }, { x: X + 9, y: 1.2, wait: 300 }, { x: X + 4.6, y: 5.6, wait: 400 }],
                { texture: key, speed: 0.025, lines: ['Last one in the sea is a soggy sandwich! 🌊', 'Sun cream on your nose! 🧴', 'I brought snacks! 🍉', 'Ahh, this is great 😎', 'The water\'s lovely! 🏊'] });
            L.tag = scene.add.text(0, 0, partnerDesign.name, { fontSize: '10px', color: '#ffffff', backgroundColor: '#e87ab8cc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
            beachDay.leo = L;
            partner.sprite.setVisible(false); partner.tag.setVisible(false);
            beachDay.objs.push(scene.add.text(s.x - 36, s.y + 20, '🧺🍉', { fontSize: '13px' }).setOrigin(0.5, 1).setDepth(52 + T.x + T.y));
        }
    } else if (beachDay && !there && !(k && k.room === 'beach' && roomTransitioning)) {
        beachDay.objs.forEach(o => o.destroy());
        if (beachDay.leo) { const L = beachDay.leo; L.sprite.destroy(); L.tag.destroy(); if (L.bubble) L.bubble.destroy(); }
        beachDay = null;
    }
    if (beachDay && beachDay.leo) {
        const L = beachDay.leo;
        L.update();
        waistDeep(L.sprite, L.gy < 2.1);
        L.tag.setPosition(L.sprite.x, L.sprite.y - KEEPER_H * L.sprite.scaleY - 2);
    }
}

// ---------------------------
// Leo watchdog
// ---------------------------
function updateLeoWatch() {
    const p = partner;
    if (!p || !partnerActive() || !p.sprite.visible || p.asleep || goodnight || argue || keeperNight()) { leoWatch.n = 0; return; }
    const key = `${p.state}|${p.gx.toFixed(2)}|${p.gy.toFixed(2)}|${p.timer}`;
    if (key === leoWatch.key) leoWatch.n++; else { leoWatch.key = key; leoWatch.n = 0; }
    if (leoWatch.n > 1500) {
        leoWatch.n = 0;
        p.state = 'idle'; p.timer = 1; p.onArrive = null;
        if (p.job) { partnerHold(null); p.job = null; }
    }
}

function updateBedtime(scene) {
    if (!keeper || keeperEditor) return;
    updateOutfits(scene);
    updateCuddle(scene);
    updateNightNote(scene);
    updateBeachDay(scene);
    updateLeoWatch();
}
