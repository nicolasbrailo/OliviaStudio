// ===========================
// BATHROOM + NEEDS METERS (toilet, wash, teeth)
// ===========================
// Owner asked: "make a bathroom and a meter for Leo and Stella to go to the
// toilet, have a bath/shower and brush their teeth at night".
// - ROOMS.bathroom (x0 950, area 'home'), door in the house's back wall
//   (right of the Downstairs door): bath with a shower and curtain, toilet,
//   sink + mirror + toothbrush cup, towels, bath mat, rubber duck.
// - Meters (bottom left) for the keeper and the partner: 🚽 toilet,
//   🛁 clean, 🪥 teeth (100 = fine). They go down over time; teeth drop at
//   bedtime (21:00) so both brush before bed.
// - Low → a to-do item ("🚽 Stella needs the toilet"). Walk her to the
//   toilet / bath / sink in the bathroom and she uses it (a keeper job; for
//   the toilet and the shower she's out of sight: "Occupied" sign, curtain
//   drawn, water, steam, singing). On autopilot she goes herself: in the
//   house she pops through the bathroom door for a while.
// - The partner goes on his own (partnerWhere() === 'bath'); if you watch
//   the bathroom then you see him there.
// Kept innocent: nobody is ever seen on the toilet or in the shower.

const BATH_X0 = 950;
const BATH_FIX = {
    toilet: { x: BATH_X0 + 1.7, y: 3.3, emoji: '🚽', need: 'toilet' },
    shower: { x: BATH_X0 + 2.6, y: 2.0, emoji: '🚿', need: 'clean' },
    teeth: { x: BATH_X0 + 5.2, y: 1.5, emoji: '🪥', need: 'teeth' }
};
const HOUSE_BATH_DOOR = { x: HOME_X0 + 10, y: 1.8 };      // in front of the bathroom door in the house
const NEED_RATE = { toilet: 0.012, clean: 0.0016, teeth: 0.003 };   // per frame
let needs = { k: { toilet: 80, clean: 90, teeth: 90 }, p: { toilet: 70, clean: 85, teeth: 90 } };
let bath = { k: null, p: null, g: null, curtain: null, occupied: null, meterG: null, meterTexts: [], brushNight: {} };

function createBathroom(scene) {
    const R = ROOMS.bathroom, X = BATH_X0;
    const g = scene.add.graphics();
    const piece = d => { const o = scene.add.graphics().setDepth(d); return o; };
    // Tiles on the walls (lower half), a stripe
    wallQuad(g.setDepth(10.5), R, 'back', X - 0.5, X + R.w - 0.5, 0, 70, 0xd8eef4);
    wallQuad(g, R, 'left', -0.5, R.h - 0.5, 0, 70, 0xcce6ee);
    g.lineStyle(1, 0xffffff, 0.8);
    for (let z = 10; z <= 70; z += 12) { let a = wallPt(R, 'back', X - 0.5, z), b = wallPt(R, 'back', X + R.w - 0.5, z); g.lineBetween(a.x, a.y, b.x, b.y); a = wallPt(R, 'left', -0.5, z); b = wallPt(R, 'left', R.h - 0.5, z); g.lineBetween(a.x, a.y, b.x, b.y); }
    wallQuad(g, R, 'back', X - 0.5, X + R.w - 0.5, 70, 74, 0x5ab4d0);
    wallQuad(g, R, 'left', -0.5, R.h - 0.5, 70, 74, 0x5ab4d0);
    // Bath (with water) against the back wall, shower on the wall above it
    const tub = piece(50 + X + 2.5 + 0.85);
    drawIsoBox(tub, X + 2.5, 0.85, 1.35, 0.5, 18, { top: 0xffffff, left: 0xf0f0f0, right: 0xe4e4e4 });
    const wtr = bunnyScreen(X + 2.5, 0.85);
    tub.fillStyle(0x8ad0ec, 1); tub.fillEllipse(wtr.x, wtr.y - 18, 70, 18);
    const duck = scene.add.text(wtr.x + 22, wtr.y - 20, '🦆', { fontSize: '10px' }).setOrigin(0.5, 1).setDepth(51 + X + 3.35);
    const sh = wallPt(R, 'back', X + 1.4, 96), pipe = wallPt(R, 'back', X + 1.4, 40);
    g.lineStyle(3, 0xb8b8c0, 1); g.lineBetween(pipe.x, pipe.y, sh.x, sh.y);
    g.fillStyle(0xb8b8c0, 1); g.fillEllipse(sh.x + 8, sh.y + 2, 18, 7);
    bath.showerHead = { x: sh.x + 8, y: sh.y + 4 };
    // Curtain rail
    const r1 = bunnyScreen(X + 1.15, 1.35), r2 = bunnyScreen(X + 3.85, 1.35);
    const rail = piece(1440 - 1); rail.setDepth(52 + X + 4.2);
    rail.lineStyle(2, 0xa8a8b0, 1); rail.lineBetween(r1.x, r1.y - 100, r2.x, r2.y - 100);
    bath.rail = { a: r1, b: r2 };
    bath.curtain = piece(52 + X + 4.2); bath.curtain.noCull = true;
    bath.water = piece(51 + X + 3.4); bath.water.noCull = true;
    // Toilet against the left wall
    const T = piece(50 + X + 0.9 + 3.3);
    drawIsoBox(T, X + 0.35, 3.3, 0.16, 0.36, 34, { top: 0xffffff, left: 0xf0f0f0, right: 0xe4e4e4 });
    drawIsoBox(T, X + 0.8, 3.3, 0.32, 0.26, 13, { top: 0xffffff, left: 0xf0f0f0, right: 0xe4e4e4 });
    const seat = bunnyScreen(X + 0.82, 3.3); T.fillStyle(0xd8eef4, 1); T.fillEllipse(seat.x, seat.y - 13, 24, 11);
    const roll = wallPt(R, 'left', 4.2, 30); g.fillStyle(0xffffff, 1); g.fillCircle(roll.x, roll.y, 5); g.lineStyle(1, 0x9a9488, 1); g.strokeCircle(roll.x, roll.y, 5);
    bath.toiletAt = bunnyScreen(X + 0.8, 3.3);
    bath.occupied = scene.add.text(bath.toiletAt.x + 10, bath.toiletAt.y - 62, '', { fontSize: '10px', color: '#ffffff', backgroundColor: '#d8443acc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    // A folding privacy screen in front of the toilet (pulled across when in use)
    bath.screen = piece(52 + X + 1.4 + 3.3); bath.screen.noCull = true;
    // Sink with a mirror and toothbrush cup
    const S = piece(50 + X + 5.2 + 0.45);
    drawIsoBox(S, X + 5.2, 0.45, 0.12, 0.12, 22, { top: 0xffffff, left: 0xf0f0f0, right: 0xe4e4e4 });
    drawIsoBox(S, X + 5.2, 0.45, 0.42, 0.34, 7, { top: 0xffffff, left: 0xf0f0f0, right: 0xe4e4e4 }, 22);
    const basin = bunnyScreen(X + 5.2, 0.45); S.fillStyle(0xcfe6ee, 1); S.fillEllipse(basin.x, basin.y - 29, 30, 11);
    S.fillStyle(0xb8b8c0, 1); S.fillRect(basin.x - 2, basin.y - 40, 4, 8);
    wallQuad(g, R, 'back', X + 4.75, X + 5.65, 46, 92, 0xb8b8c0);
    wallQuad(g, R, 'back', X + 4.8, X + 5.6, 49, 89, 0xd8f0fa);
    const shine = wallPt(R, 'back', X + 4.95, 82), shine2 = wallPt(R, 'back', X + 5.15, 60);
    g.lineStyle(2, 0xffffff, 0.8); g.lineBetween(shine.x, shine.y, shine2.x, shine2.y);
    scene.add.text(basin.x + 15, basin.y - 30, '🪥', { fontSize: '9px' }).setOrigin(0.5, 1).setDepth(51 + X + 5.7);
    bath.sinkAt = basin;
    // Towels on the left wall, bath mat, plant
    for (const [t, c] of [[1.1, 0xe87ab8], [1.9, 0x5a9ad8]]) {
        const a = wallPt(R, 'left', t, 62), b = wallPt(R, 'left', t + 0.6, 62);
        g.fillStyle(c, 1); g.fillPoints([a, b, wallPt(R, 'left', t + 0.6, 28), wallPt(R, 'left', t, 28)], true);
    }
    const rl = wallPt(R, 'left', 0.95, 64), rr = wallPt(R, 'left', 2.65, 64); g.lineStyle(2, 0xb8b8c0, 1); g.lineBetween(rl.x, rl.y, rr.x, rr.y);
    const mat = piece(4.8), mp = bunnyScreen(X + 2.6, 2.2);
    mat.fillStyle(0x8ad0b8, 1); mat.fillPoints([{ x: mp.x, y: mp.y - 12 }, { x: mp.x + 30, y: mp.y + 2 }, { x: mp.x, y: mp.y + 16 }, { x: mp.x - 30, y: mp.y + 2 }], true);
    scene.add.text(bunnyScreen(X + 6, 5.6).x, bunnyScreen(X + 6, 5.6).y, '🪴', { fontSize: '22px' }).setOrigin(0.5, 1).setDepth(50 + X + 6 + 5.6);
    // Needs meters
    bath.meterG = scene.add.graphics().setScrollFactor(0).setDepth(1001);
    for (let i = 0; i < 2; i++) bath.meterTexts.push(scene.add.text(12, 0, '', { fontSize: '10px', color: '#ffffff' }).setScrollFactor(0).setDepth(1002));
    drawCurtain(false); drawScreen(false);
}

function drawCurtain(closed) {
    const c = bath.curtain; c.clear();
    const { a, b } = bath.rail;
    const w = closed ? 1 : 0.18;
    c.fillStyle(0xf2a8c8, 0.95);
    // folds
    const n = closed ? 10 : 3;
    for (let i = 0; i < n; i++) {
        const t0 = i / 10 * w * 10 / n, t1 = (i + 1) / 10 * w * 10 / n;
        const x0 = a.x + (b.x - a.x) * t0, y0 = a.y + (b.y - a.y) * t0, x1 = a.x + (b.x - a.x) * t1, y1 = a.y + (b.y - a.y) * t1;
        c.fillStyle(i % 2 ? 0xf2a8c8 : 0xe890b8, 0.95);
        c.fillPoints([{ x: x0, y: y0 - 100 }, { x: x1, y: y1 - 100 }, { x: x1, y: y1 - 8 }, { x: x0, y: y0 - 8 }], true);
    }
    if (closed) for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6; c.fillStyle(0xffffff, 0.8); c.fillCircle(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - 60 + (i % 2) * 14, 3); }
}
function drawScreen(closed) {
    const g = bath.screen; g.clear();
    if (!closed) return;
    const p = bunnyScreen(BATH_X0 + 1.35, 3.3);
    // a three-panel folding screen
    for (let i = 0; i < 3; i++) {
        const y0 = 2.75 + i * 0.37, a = bunnyScreen(BATH_X0 + 1.35, y0), b = bunnyScreen(BATH_X0 + 1.35, y0 + 0.37);
        g.fillStyle(i % 2 ? 0xe8d8b8 : 0xf4e8cc, 1); g.lineStyle(1.5, 0x8a6a42, 1);
        g.fillPoints([{ x: a.x, y: a.y - 58 }, { x: b.x, y: b.y - 58 }, { x: b.x, y: b.y }, { x: a.x, y: a.y }], true);
        g.strokePoints([{ x: a.x, y: a.y - 58 }, { x: b.x, y: b.y - 58 }, { x: b.x, y: b.y }, { x: a.x, y: a.y }], true);
    }
}

function needName(who) { return who === 'k' ? (keeperDesign ? keeperDesign.name : 'Stella') : (partnerDesign ? partnerDesign.name : 'Leo'); }
const NEED_TEXT = { toilet: n => `🚽 ${n} needs the toilet (bathroom)`, shower: n => `🛁 ${n} needs a bath or shower (bathroom)`, teeth: n => `🪥 ${n}: brush your teeth (bathroom)` };

// A bathroom visit as a keeper job (shower and toilet out of sight)
function bathJob(kind, who = 'k') {
    const F = BATH_FIX[kind], n = needName(who);
    const lines = {
        toilet: ['Excuse me a moment! 🚽', 'Nature calls! 😅', 'Be right back!'],
        shower: ['Shower time! 🚿', 'Time for a nice bath 🛁', 'I need a wash!'],
        teeth: ['Brushing my teeth 🪥', 'Teeth time! 😁', 'Brush brush brush!']
    }[kind];
    return {
        emoji: kind === 'teeth' ? '🪥' : kind === 'shower' ? '🧴' : '', frame: kind === 'teeth' ? 'brush' : 'stand', time: kind === 'shower' ? 700 : kind === 'toilet' ? 260 : 360,
        puff: kind === 'teeth' ? '🫧' : null, line: pick(lines), spot: { x: F.x, y: F.y }, hidden: kind !== 'teeth', bathKind: kind,
        doneLine: { toilet: '*flush* 🚽 …and wash my hands! 🧼', shower: 'Squeaky clean! ✨🧖', teeth: '*spit* Sparkly! 😁✨' }[kind],
        start: () => bathStart(kind, 'k'),
        done: () => bathEnd(kind, 'k')
    };
}

function bathStart(kind, who) {
    bath[who] = { kind, t: 0 };
    if (kind === 'shower') drawCurtain(true);
    if (kind === 'toilet') { drawScreen(true); bath.occupied.setText(`🚽 ${needName(who)}: occupied`); }
}
function bathEnd(kind, who) {
    needs[who][BATH_FIX[kind].need] = 100;
    if (kind === 'teeth') bath.brushNight[who] = nightKey();
    if (kind === 'shower') { drawCurtain(false); bath.water.clear(); }
    if (kind === 'toilet') { drawScreen(false); bath.occupied.setText(''); if (currentRoomKey === 'bathroom' && CatSounds.spray) CatSounds.spray(); }
    bath[who] = null;
    if (who === 'k' && typeof tasks !== 'undefined') { const t = tasks.find(o => o.key === 'need_' + kind); if (t) removeTask(t); }
}
function nightKey() { return Math.floor((gameMinutes + 6 * 60) / 1440); }   // same value from 18:00 to 18:00

// Which bathroom thing does someone need most (or null)?
function mostNeeded(who, limit) {
    const n = needs[who];
    const order = [['toilet', n.toilet], ['teeth', n.teeth], ['shower', n.clean]].filter(([, v]) => v < limit).sort((a, b) => a[1] - b[1]);
    return order.length ? order[0][0] : null;
}

// keeperDecide hook: the keeper goes to the bathroom herself (autopilot)
function bathroomDecide(k) {
    if (k.player > 0 || k.asleep) return false;
    if (k.room === 'bathroom') {
        const kind = mostNeeded('k', 70);
        if (kind) { keeperStartJob(bathJob(kind)); return true; }
        // Kittens to bath? (a job at the mini bath, kittens.js)
        const kt = typeof tasks !== 'undefined' && tasks.find(t => t.room === 'bathroom' && !t.noJob);
        if (kt) { k.state = 'walk'; k.target = { x: kt.x, y: kt.y }; k.axis = 'x'; k.timer = 200; return true; }
        const s = randomSpotIn(ROOMS.bathroom);
        k.state = 'walk'; k.target = { x: s.x, y: Math.max(2, s.y) }; k.axis = 'x'; k.timer = 200;
        return true;
    }
    if (k.room === 'keeperHome') {
        const kind = mostNeeded('k', 28);
        if (!kind) return false;
        // Off through the bathroom door; out of sight for a while
        keeperSay(pick(['Just popping to the bathroom! 🚪', 'Back in a minute! 🛁', 'Excuse me! 😅']), 120);
        k.state = 'walk'; k.axis = 'x'; k.target = { ...HOUSE_BATH_DOOR };
        k.onArrive = () => { k.bathAway = { kind, t: kind === 'shower' ? 700 : 400 }; };
        return true;
    }
    return false;
}

// updateKeeper hook: out of sight in the bathroom while you watch the house
function bathroomHide(k) {
    const A = k.bathAway;
    if (!A) {
        // Doing a hidden bathroom job (toilet, shower): out of sight
        if (k.state === 'job' && k.job && k.job.hidden && k.room === 'bathroom') {
            k.sprite.setVisible(false); k.tag.setVisible(false);
        } else if (k.room === currentRoomKey && !k.asleep && !k.sprite.visible && !(typeof holidayActive === 'function' && holidayActive()) && !(typeof shopTrip !== 'undefined' && shopTrip && shopTrip.who === 'k')) {
            k.sprite.setVisible(true); k.tag.setVisible(true);
        }
        return false;
    }
    if (currentRoomKey === 'bathroom') {
        // You came in: she's doing it here
        k.bathAway = null;
        keeperEnter('bathroom', 'keeperHome');
        k.gx = BATH_FIX[A.kind].x; k.gy = BATH_FIX[A.kind].y;
        const J = bathJob(A.kind); k.state = 'job'; k.job = J; k.timer = Math.max(60, A.t); if (J.emoji) keeperHold({ emoji: J.emoji }); J.start();
        return false;
    }
    k.sprite.setVisible(false); k.tag.setVisible(false);
    if (k.bubble) { k.bubble.destroy(); k.bubble = null; }
    if (--A.t <= 0 || keeperNight()) {
        k.bathAway = null;
        needs.k[BATH_FIX[A.kind].need] = 100;
        if (A.kind === 'teeth') bath.brushNight.k = nightKey();
        const t = typeof tasks !== 'undefined' && tasks.find(o => o.key === 'need_' + A.kind); if (t) removeTask(t);
        k.gx = HOUSE_BATH_DOOR.x - 0.3; k.gy = HOUSE_BATH_DOOR.y + 0.4; k.state = 'idle'; k.timer = 60;
        k.sprite.setVisible(true); k.tag.setVisible(true);
        keeperSay({ toilet: 'Ahh, much better! 😌', shower: 'Squeaky clean! ✨🧖', teeth: 'Minty fresh! 😁' }[A.kind], 120);
    }
    return true;
}

// The partner's bathroom trips
function partnerBathDecide() {
    const p = partner;
    if (bath.p || keeperNight()) return false;
    const kind = mostNeeded('p', 28);
    if (!kind) return false;
    partnerSay(pick(['Bathroom! Back in a sec 🚪', 'Just going to freshen up 🛁', 'Nature calls! 😅']), 120);
    p.state = 'walk'; p.axis = 'x'; p.target = { ...HOUSE_BATH_DOOR, x: HOUSE_BATH_DOOR.x - 0.2 };
    p.onArrive = () => { bath.p = { kind, t: kind === 'shower' ? 900 : 500 }; hidePartner(); if (kind !== 'teeth') bathStart(kind, 'p'); bath.p.t = kind === 'shower' ? 900 : 500; };
    return true;
}

function updatePartnerBath(scene) {
    const B = bath.p;
    if (!B) { if (bath.leo) { bath.leo.sprite.destroy(); if (bath.leo.bubble) bath.leo.bubble.destroy(); bath.leo = null; } return; }
    // Seen in the bathroom only brushing his teeth (else behind the curtain/screen)
    if (currentRoomKey === 'bathroom' && B.kind === 'teeth' && !bath.leo) {
        const F = BATH_FIX.teeth;
        bath.leo = new TownPerson(scene, 'bathroom', [{ x: F.x + 0.6, y: F.y }, { x: F.x + 0.6, y: F.y + 0.01, wait: 99999, pose: KEEPER_FRAMES.eat }], { texture: 'partnerTex', speed: 0.02 });
        bath.leo.face = -1;
    }
    if (bath.leo) {
        const on = currentRoomKey === 'bathroom';
        bath.leo.sprite.setVisible(on);
        if (on) { bath.leo.update(); bath.leo.place(Math.floor(scene.game.loop.frame / 18) % 2 ? KEEPER_FRAMES.eat : KEEPER_FRAMES.stand); }
    }
    if (currentRoomKey === 'bathroom' && B.kind === 'shower' && scene.game.loop.frame % 300 === 60) {
        const s = bunnyScreen(BATH_X0 + 2.5, 1.2);
        const b = scene.add.text(s.x, s.y - 110, pick(['♪ la la la ♪', '♪ Singing in the shower ♪', '*splish splash*']), { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffdd', padding: { x: 3, y: 2 } }).setOrigin(0.5, 1).setDepth(1450);
        scene.tweens.add({ targets: b, alpha: 0, delay: 2000, duration: 500, onComplete: () => b.destroy() });
    }
    if (--B.t <= 0 || keeperNight()) {
        bathEnd(B.kind, 'p');
        const p = partner;
        p.gx = HOUSE_BATH_DOOR.x - 0.4; p.gy = HOUSE_BATH_DOOR.y + 0.5; p.state = 'idle'; p.timer = 60;
        if (currentRoomKey === 'keeperHome') partnerSay({ toilet: 'Much better! 😌', shower: 'All fresh! ✨', teeth: 'Minty! 😁' }[B.kind], 110);
    }
}

function updateBathroom(scene) {
    if (!bath.meterG) return;
    const asleep = keeper && keeper.asleep;
    const pOn = typeof partnerActive === 'function' && partnerActive();
    // Needs go down (slowly while asleep; teeth drop at bedtime so both brush)
    for (const who of ['k', 'p']) {
        if (who === 'p' && !pOn) continue;
        const n = needs[who], slow = asleep ? 0.3 : 1;
        n.toilet = Math.max(0, n.toilet - NEED_RATE.toilet * slow);
        n.clean = Math.max(0, n.clean - NEED_RATE.clean * slow);
        n.teeth = Math.max(0, n.teeth - NEED_RATE.teeth * slow);
        if (minuteOfDay() >= 21 * 60 && minuteOfDay() < 22 * 60 && bath.brushNight[who] !== nightKey()) n.teeth = Math.min(n.teeth, 25);
        // Away from home (town, the centre, on holiday) they find a loo / wash eventually
        const awayK = who === 'k' && keeper && keeper.room !== 'keeperHome' && keeper.room !== 'bathroom';
        const awayP = who === 'p' && typeof partnerWhere === 'function' && !['home', 'bath'].includes(partnerWhere());
        if ((awayK || awayP) && n.toilet < 15 && Math.random() < 0.002) n.toilet = 100;
        if (asleep && bath.brushNight[who] !== nightKey() && n.teeth < 30) { n.teeth = 60; }   // (sleepy brush)
        if (n.toilet <= 0 && !asleep) weeAccident(scene, who);
    }
    // To-do items for the keeper
    if (typeof tasks !== 'undefined' && keeper && !asleep) {
        for (const kind of ['toilet', 'shower', 'teeth']) {
            const v = needs.k[BATH_FIX[kind].need], key = 'need_' + kind;
            if (v < (kind === 'teeth' ? 30 : 25) && !tasks.some(t => t.key === key) && !(keeper.state === 'job' && keeper.job && keeper.job.bathKind === kind) && !keeper.bathAway)
                addTask(scene, { key, room: 'bathroom', x: BATH_FIX[kind].x, y: BATH_FIX[kind].y, noJob: true, text: NEED_TEXT[kind](needName('k')), valid: () => needs.k[BATH_FIX[kind].need] < 90 });
        }
    }
    // You steer her to a toilet/bath/sink: she uses it
    const k = keeper;
    if (k && k.room === 'bathroom' && currentRoomKey === 'bathroom' && k.player > 0 && k.state === 'idle' && !k.asleep) {
        for (const kind of ['toilet', 'shower', 'teeth']) {
            const F = BATH_FIX[kind];
            if (Math.abs(k.gx - F.x) < 0.45 && Math.abs(k.gy - F.y) < 0.45 && k.lastBath !== kind) {
                k.lastBath = kind;
                if (needs.k[F.need] > 92) { keeperSay(pick(["I don't need to right now 😊", 'Maybe later!']), 90); break; }
                keeperStartJob(bathJob(kind));
                break;
            }
        }
        if (!Object.values(BATH_FIX).some(F => Math.abs(k.gx - F.x) < 0.45 && Math.abs(k.gy - F.y) < 0.45)) k.lastBath = null;
    }
    // Keeper's job started: the curtain/screen (keeperStartJob's onArrive doesn't know)
    if (k && k.state === 'job' && k.job && k.job.bathKind && !bath.k) k.job.start();
    if (bath.k && !(k.state === 'job' && k.job && k.job.bathKind)) {
        // job finished (or interrupted)
        if (bath.k.kind === 'shower') { drawCurtain(false); bath.water.clear(); }
        if (bath.k.kind === 'toilet') { drawScreen(false); bath.occupied.setText(''); }
        bath.k = null;
    }
    // Brushing: hand to the mouth
    if (k && k.state === 'job' && k.job && k.job.bathKind === 'teeth') k.face = 1;
    // Shower water and steam
    const showering = (bath.k && bath.k.kind === 'shower') || (bath.p && bath.p.kind === 'shower');
    if (showering && currentRoomKey === 'bathroom') {
        const w = bath.water; w.clear();
        const h = bath.showerHead, f = scene.game.loop.frame;
        w.lineStyle(1.5, 0x8ad0f0, 0.8);
        for (let i = 0; i < 7; i++) { const x = h.x - 9 + i * 3 + ((f + i * 7) % 6) - 3, y0 = h.y + ((f * 3 + i * 11) % 30); w.lineBetween(x, y0, x - 2, y0 + 14); }
        if (f % 25 === 0) {
            const st = scene.add.circle(h.x + (Math.random() - 0.5) * 40, h.y + 20, 7, 0xffffff, 0.5).setDepth(1300);
            scene.tweens.add({ targets: st, y: st.y - 50, scale: 2.5, alpha: 0, duration: 1800, onComplete: () => st.destroy() });
        }
    }
    updatePartnerBath(scene);
    drawMeters(pOn);
}

function drawMeters(pOn) {
    const g = bath.meterG; g.clear();
    const show = !keeperEditor && keeper;
    bath.meterTexts.forEach(t => t.setVisible(!!show));
    if (!show) return;
    const rows = [['k', needName('k')]].concat(pOn ? [['p', needName('p')]] : []);
    const y0 = 600 - 8 - rows.length * 20;
    g.fillStyle(0x2c3e50, 0.85); g.fillRoundedRect(6, y0 - 4, 196, rows.length * 20 + 6, 5);
    rows.forEach(([who, name], i) => {
        const y = y0 + i * 20, n = needs[who];
        bath.meterTexts[i].setText(`${name.slice(0, 7)}`).setPosition(12, y + 2);
        [['🚽', n.toilet], ['🛁', n.clean], ['🪥', n.teeth]].forEach(([e, v], j) => {
            const x = 62 + j * 46;
            const col = v > 60 ? 0x5ac85a : v > 25 ? 0xf2c83a : 0xd8443a;
            g.fillStyle(0x1e2a36, 1); g.fillRect(x + 14, y + 4, 28, 8);
            g.fillStyle(col, 1); g.fillRect(x + 14, y + 4, Math.max(1, 28 * v / 100), 8);
            if (!bath['icon' + i + j]) bath['icon' + i + j] = bath.meterG.scene.add.text(x, y + 1, e, { fontSize: '11px' }).setScrollFactor(0).setDepth(1002);
        });
    });
    bath.meterTexts[1].setVisible(!!pOn);
    for (let j = 0; j < 3; j++) if (bath['icon1' + j]) bath['icon1' + j].setVisible(!!pOn);
}

// Owner asked: "make them wee themselves if they don't go to the toilet on
// time". The toilet meter running out → an accident where they stand: a
// puddle, "Oh no! 😳", a blush, the clean meter drops (bath needed) and a
// "🧽 Mop up the puddle" job. Somewhere you can't see (out shopping, on
// holiday, abroad) they found a loo just in time.
let weePuddles = [];
function weeAccident(scene, who) {
    const n = needs[who];
    n.toilet = 100;
    const k = keeper, p = typeof partner !== 'undefined' ? partner : null;
    const o = who === 'k' ? k : p;
    const shown = o && o.sprite && o.sprite.visible && o.room && ROOMS[o.room] && !(o.state === 'job' && o.job && o.job.bathKind);
    if (!shown || (who === 'p' && !['home', 'down'].includes(partnerWhere()))) return;
    n.clean = Math.min(n.clean, 12);
    const name = needName(who), room = o.room, gx = o.gx, gy = o.gy, s = bunnyScreen(gx, gy);
    const g = scene.add.graphics().setDepth(1.6);
    g.fillStyle(0xf2e27a, 0.75); g.fillEllipse(s.x, s.y + 2, 46, 18); g.fillEllipse(s.x + 16, s.y + 8, 20, 9);
    g.fillStyle(0xffffff, 0.5); g.fillEllipse(s.x - 8, s.y, 10, 3);
    g.setScale(0.2); g.x = s.x * 0.8; g.y = s.y * 0.8;
    scene.tweens.add({ targets: g, scale: 1, x: 0, y: 0, duration: 1200 });
    const P = { g, room, gx, gy };
    weePuddles.push(P);
    const say = who === 'k' ? keeperSay : partnerSay;
    say(pick(["Oh no!! I didn't make it… 😳💦", 'Uh oh… 😳 I should have gone to the toilet!', 'Oops!! 😖💦 Too late!']), 200);
    if (o.sprite) { o.sprite.setTint(0xffb8b8); scene.time.delayedCall(2500, () => o.sprite && o.sprite.clearTint()); }
    // The other one is kind about it
    const other = who === 'k' ? p : k;
    if (other && other.room === room && other.sprite && other.sprite.visible)
        scene.time.delayedCall(1800, () => (who === 'k' ? partnerSay : keeperSay)(pick(["Don't worry, it happens! 🤗", 'Aww, never mind! Go and get changed 😊', "I'll get the mop! 🧽"]), 160));
    const clean = () => {
        if (!weePuddles.includes(P)) return;
        weePuddles = weePuddles.filter(q => q !== P);
        scene.tweens.add({ targets: g, alpha: 0, duration: 500, onComplete: () => g.destroy() });
        if (typeof tasks !== 'undefined') { const t = tasks.find(o => o.key === P.key); if (t) removeTask(t); }
    };
    P.key = 'wee' + weePuddles.length + '_' + Date.now();
    if (typeof addTask === 'function') addTask(scene, { key: P.key, room, x: gx, y: gy, emoji: '🧽', frame: 'sweep', puff: '🫧', time: 200, reward: 2,
        text: `🧽 Mop up ${name}'s puddle (${ROOMS[room].title})`, line: 'Mopping up… 🧽', doneLine: 'All clean again! ✨',
        valid: () => weePuddles.includes(P), done: clean });
    // Owner asked: "make someone have to clean the accident". Someone fetches
    // the mop: the other one if they're there, else the keeper herself when
    // she's on autopilot; if you're steering her, the job waits for you (and
    // the staff / Dot can take it from the to-do list).
    scene.time.delayedCall(3000, () => weeMopper(scene, who, P, clean));
}

function weeMopper(scene, who, P, clean) {
    if (!weePuddles.includes(P)) return;
    const k = keeper, p = typeof partner !== 'undefined' ? partner : null;
    const here = o => o && o.sprite && o.sprite.visible && o.room === P.room && !o.asleep;
    const pFree = here(p) && partnerActive() && !p.job && !(typeof argue !== 'undefined' && argue) && !(typeof homeMeal !== 'undefined' && homeMeal && p.room === 'keeperHome');
    const kAuto = here(k) && !(k.player > 0) && k.state !== 'job';
    const mopJob = (spot) => ({ emoji: '🧽', frame: 'sweep', puff: '🫧', spot, time: 220, line: pick(["I'll get the mop! 🧽", 'Don\'t worry, I\'ll clean it up 🧽', 'Mop time! 🧽']), doneLine: 'All clean again! ✨', done: clean });
    const t = typeof tasks !== 'undefined' && tasks.find(o => o.key === P.key);
    // Leo mops up after Stella (and anyone when Stella is being steered)
    if (pFree && (who === 'k' || k.player > 0)) {
        if (t) removeTask(t);
        partnerSay(pick(["I'll get the mop! 🧽", "Don't worry, I've got it 🧽"]), 130);
        partnerHold('🧽');
        p.state = 'walk'; p.axis = 'x'; p.target = { x: P.gx + 0.5, y: P.gy }; p.onArrive = null;
        p.onArrive = () => { p.state = 'job'; p.timer = 220; p.job = { emoji: '🧽', frame: 'sweep', puff: '🫧', at: { x: P.gx, y: P.gy }, doneLine: 'All mopped up! ✨', done: clean }; partnerHold('🧽'); };
        return;
    }
    // Stella mops up (after Leo, or her own on autopilot)
    if (kAuto) {
        if (t) removeTask(t);
        keeperStartJob(mopJob({ x: P.gx + 0.5, y: P.gy }));
        return;
    }
    // Nobody free yet: ask again in a bit (the to-do item stays for you / the staff);
    // while you're not looking it gets done anyway after a while
    P.tries = (P.tries || 0) + 1;
    if (P.tries > 6 && currentRoomKey !== P.room) { clean(); return; }
    if (k && k.player > 0 && who === 'p' && here(k)) keeperSay('Better mop that up! 🧽', 120);
    scene.time.delayedCall(8000, () => weeMopper(scene, who, P, clean));
}
