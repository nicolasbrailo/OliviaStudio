// ===========================
// THE BABY
// ===========================
// Owner asked: "make a baby after the honeymoon". Kept simple and sweet:
// 2 days after the honeymoon (married + 3 days, from 09:00) big news:
// "<k> and <p> are going to have a baby!" (texts, hearts, a cot appears in
// the house). 3 days later (`story.babyDue`) "🏥 The baby is coming! Go to
// the hospital" → in the hospital a 👶 appears in a bed, hearts, the partner
// is there, and you choose 👦 Boy / 👧 Girl and type a name (🎲 ideas) →
// `story.baby = { name, sex, born }`, banner, +30 🪙, texts.
// At home the baby lives in the cot (`BABY_COT`): every so often it cries
// and a to-do appears: 🍼 feed, 🧷 change the nappy, 🎵 rock to sleep (walk to
// the cot, like a chore). Nobody comes → the partner does it after a while.
// Sleeps at night. Click the baby → giggles and hearts.

const BABY_COT = { x: HOME_X0 + 9.6, y: 7.2 };     // free floor on the right (checked by screenshot)
const BABY_NAME_IDEAS = { Boy: ['Oliver', 'Noah', 'Leo', 'Teddy', 'Arthur', 'Freddie', 'Max', 'Sonny', 'Finn', 'Alfie'],
    Girl: ['Olivia', 'Lily', 'Rosie', 'Ava', 'Isla', 'Poppy', 'Ella', 'Grace', 'Mia', 'Daisy'] };
let baby = null;          // { cot: [], face, need, t, nextNeed, waited, birth }

function createBaby(scene) {
    baby = { scene, cot: [], need: null, t: 0, nextNeed: 1800, waited: 0, birth: null, bubbleT: 0 };
    const g = scene.add.graphics().setDepth(50 + BABY_COT.x + BABY_COT.y);
    const C = BABY_COT, wood = { left: 0xf4ecdc, right: 0xe0d6c4, top: 0xb8d8f0 };
    drawIsoBox(g, C.x, C.y, 0.42, 0.62, 16, wood);
    // Bars round the top
    const P = (x, y) => bunnyScreen(x, y);
    g.lineStyle(1.5, 0xf8f2e6, 1);
    const corners = [P(C.x - 0.42, C.y + 0.62), P(C.x + 0.42, C.y + 0.62), P(C.x + 0.42, C.y - 0.62)];
    for (let i = 0; i < 2; i++) for (let s = 0; s <= 6; s++) {
        const a = corners[i], b = corners[i + 1], x = a.x + (b.x - a.x) * s / 6, y = a.y + (b.y - a.y) * s / 6;
        g.lineBetween(x, y - 16, x, y - 30);
    }
    g.lineBetween(corners[0].x, corners[0].y - 30, corners[1].x, corners[1].y - 30);
    g.lineBetween(corners[1].x, corners[1].y - 30, corners[2].x, corners[2].y - 30);
    // A mobile above it
    const m = P(C.x, C.y);
    g.lineStyle(1, 0xa8a8b8, 1); g.lineBetween(m.x, m.y - 60, m.x, m.y - 48);
    baby.cot.push(g);
    baby.mobile = scene.add.text(m.x, m.y - 46, '⭐🌙⭐', { fontSize: '8px' }).setOrigin(0.5, 0).setDepth(51 + C.x + C.y);
    baby.cot.push(baby.mobile);
    baby.face = scene.add.text(m.x, m.y - 14, '👶', { fontSize: '15px' }).setOrigin(0.5, 1).setDepth(51 + C.x + C.y).setInteractive({ useHandCursor: true });
    baby.face.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); babyClick(scene); });
    baby.tag = scene.add.text(m.x, m.y - 72, '', { fontSize: '9px', color: '#ffffff', backgroundColor: '#7ab8e8cc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    // The costume they're wearing (shown as the outfit under the face)
    baby.outfit = scene.add.text(m.x, m.y - 2, '', { fontSize: '13px' }).setOrigin(0.5, 1).setDepth(51.1 + C.x + C.y);
    // Their own little wardrobe of festive costumes (owner asked: "make the same wardrobe and put in the festive costumes")
    const W = KID_WARDROBE, wg = scene.add.graphics().setDepth(50 + W.x + W.y);
    drawIsoBox(wg, W.x, W.y, 0.3, 0.45, 44, { top: 0xf8d8e8, left: 0xf2c0d8, right: 0xe8b0c8 });
    const wp = bunnyScreen(W.x, W.y + 0.45); wg.lineStyle(1, 0xc890a8, 1); wg.lineBetween(wp.x - 7, wp.y - 4, wp.x - 7, wp.y - 40);
    wg.fillStyle(0xf2c83a, 1); wg.fillCircle(wp.x - 10, wp.y - 22, 1.6); wg.fillCircle(wp.x - 4, wp.y - 24, 1.6);
    baby.cot.push(wg);
    baby.wardrobeTag = scene.add.text(wp.x, wp.y - 52, '', { fontSize: '9px', color: '#ffffff', backgroundColor: '#e87ab8cc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1439).setInteractive({ useHandCursor: true });
    baby.wardrobeTag.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); openKidWardrobe(scene); });
    wg.setInteractive(new Phaser.Geom.Rectangle(wp.x - 30, wp.y - 60, 40, 60), Phaser.Geom.Rectangle.Contains);
    wg.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); openKidWardrobe(scene); });
    showBabyThings();
}
function showBabyThings() {
    if (!baby) return;
    const on = !!(story && story.babyNews);
    baby.cot.forEach(o => o.setVisible(on));
    const has = !!(story && story.baby);
    baby.face.setVisible(has); baby.tag.setVisible(has); baby.outfit.setVisible(has); baby.wardrobeTag.setVisible(has);
    if (has) {
        const age = babyAge();
        baby.tag.setText(`${story.baby.sex === 'Girl' ? '👧' : '👦'} ${story.baby.name}${age ? ` (${age})` : ''}`);
        baby.wardrobeTag.setText(`👗 ${story.baby.name}'s costumes`);
        const C = KID_COSTUMES.find(o => o.key === story.baby.costume);
        baby.outfit.setText(C ? C.emoji : '');
    }
}
// The child grows a year older every 10 April (calendar.js babyBday)
function babyAge() { return story && story.baby ? (story.baby.age || 0) : 0; }
function kidFace() { const a = babyAge(); return a >= 2 ? (story.baby.sex === 'Girl' ? '👧' : '👦') : '👶'; }

// ---------- the costume wardrobe ----------
const KID_WARDROBE = { x: HOME_X0 + 10.4, y: 5.8 };
const KID_COSTUMES = [
    { key: 'halloween', emoji: '🎃', name: 'Pumpkin', line: 'Twick or tweat! 🎃' },
    { key: 'christmas', emoji: '🎅', name: 'Santa', line: 'Ho ho ho! 🎅' },
    { key: 'valentine', emoji: '💘', name: 'Cupid', line: 'Wuv you! 💘' },
    { key: 'aprilFools', emoji: '🤡', name: 'Clown', line: 'Honk honk! 🤡' },
    { key: 'easter', emoji: '🐰', name: 'Bunny', line: 'Hop hop! 🐰' }
];
let kidWardrobe = null;
function openKidWardrobe(scene) {
    if (kidWardrobe || !story.baby) return;
    const objs = [], add = (o, d = 1952) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const n = story.baby.name;
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35).setInteractive(), 1950);
    add(scene.add.rectangle(400, 300, 470, 250, 0xfff4fa).setStrokeStyle(4, 0xe87ab8), 1951);
    add(scene.add.text(400, 200, `👗 ${n}'s wardrobe`, { fontSize: '20px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
    add(scene.add.text(400, 228, 'Pick a festive costume! 🎉', { fontSize: '12px', color: '#6a6a78' }).setOrigin(0.5));
    const close = () => { objs.forEach(o => o.destroy()); kidWardrobe = null; };
    const pickIt = key => {
        story.baby.costume = key; saveStory(); showBabyThings(); close();
        const C = KID_COSTUMES.find(o => o.key === key);
        babySay(scene, C ? C.line : 'Comfy! 😊');
        const s = bunnyScreen(BABY_COT.x, BABY_COT.y); babyPop(scene, '✨', s.x, s.y - 30); babyPop(scene, '💕', s.x + 10, s.y - 34);
    };
    KID_COSTUMES.forEach((C, i) => {
        const b = add(scene.add.text(232 + i * 84, 285, `${C.emoji}\n${C.name}`, { fontSize: '15px', color: '#2e2b27', backgroundColor: story.baby.costume === C.key ? '#f8b8d8' : '#ffe6f0', padding: { x: 8, y: 6 }, align: 'center', fixedWidth: 70 }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); pickIt(C.key); });
    });
    const normal = add(scene.add.text(330, 360, '👕 Normal clothes', { fontSize: '14px', color: '#ffffff', backgroundColor: '#3a9a5a', padding: { x: 10, y: 6 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    normal.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); pickIt(null); });
    const x = add(scene.add.text(480, 360, '✖ Close', { fontSize: '14px', color: '#ffffff', backgroundColor: '#8a7a9a', padding: { x: 10, y: 6 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    x.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); close(); });
    kidWardrobe = objs;
}

// ---------- the birthday party (from 4 years old) ----------
// Owner asked: "by the time the baby is 4 they can have a birthday party".
// On 10 April (calendar.js) from the 4th birthday: balloons, a banner, a
// cake on the little table, the family + two little friends in the house
// (09:00-19:00, seen while you watch the house), a to-do at the table: walk
// there → everyone sings, then 🕯️ Blow out the candles! → confetti, presents.
const PARTY_CAKE = { x: HOME_X0 + 6.3, y: 6.2 };
let babyParty = null;
function startBabyParty(scene) {
    if (babyParty) return;
    const n = story.baby.name, age = babyAge(), P = (x, y) => bunnyScreen(x, y);
    babyParty = { day: ymd(today()), objs: [], people: [], phase: 'wait', t: 0 };
    const keep = o => { babyParty.objs.push(o); return o; };
    const R = ROOMS.keeperHome;
    const bw = wallPt(R, 'back', HOME_X0 + 6.5, 96);
    keep(scene.add.text(bw.x, bw.y, `🎉 HAPPY ${age}th BIRTHDAY ${n.toUpperCase()}! 🎉`, { fontSize: '12px', color: '#ffffff', backgroundColor: '#e87ab8', padding: { x: 6, y: 3 }, fontStyle: 'bold' }).setOrigin(0.5).setDepth(10.9));
    for (const [x, y] of [[1.5, 3], [4, 1], [8.5, 1.2], [10.5, 3.5], [3, 8.5], [9, 9.5], [6, 3.2]]) {
        const p = P(HOME_X0 + x, y), b = keep(scene.add.text(p.x, p.y - 40, pick(['🎈', '🎈', '🎈', '🎀']), { fontSize: '20px' }).setOrigin(0.5, 1).setDepth(1300));
        scene.tweens.add({ targets: b, y: b.y - 8, duration: 1200 + Math.random() * 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    const c = P(PARTY_CAKE.x, PARTY_CAKE.y);
    babyParty.cake = keep(scene.add.text(c.x, c.y - 18, `🎂`, { fontSize: '26px' }).setOrigin(0.5, 1).setDepth(60 + PARTY_CAKE.x + PARTY_CAKE.y));
    babyParty.candles = keep(scene.add.text(c.x, c.y - 42, '🕯️'.repeat(Math.min(age, 6)), { fontSize: '9px' }).setOrigin(0.5, 1).setDepth(61 + PARTY_CAKE.x + PARTY_CAKE.y));
    keep(scene.add.text(c.x + 30, c.y - 10, '🎁🎁', { fontSize: '14px' }).setOrigin(0.5, 1).setDepth(60 + PARTY_CAKE.x + PARTY_CAKE.y));
    // Guests
    const guests = [['mum', 3.6, 5.2], ['dad', 4.6, 7.8], ['gran', 8.4, 4.6], ['mia', 8.6, 8.2], ['jay', 5.2, 3.6]];
    const lines = [`Happy birthday, ${n}! 🎂`, 'Yay, party time! 🥳', `${age} already?! 😭💕`, 'Cake! Cake! Cake! 🎂', '🎈🎉'];
    for (const [id, x, y] of guests) {
        const p = new TownPerson(scene, 'keeperHome', [{ x: HOME_X0 + x, y, wait: 99999 }, { x: HOME_X0 + x, y: y + 0.01 }], { speed: 0.001, texture: friendTexture(scene, id), lines });
        p.face = HOME_X0 + x < PARTY_CAKE.x ? 1 : -1; babyParty.people.push(p);
    }
    for (const [x, y] of [[7.4, 3.8], [5, 9]]) {
        const p = new TownPerson(scene, 'keeperHome', [{ x: HOME_X0 + x, y, wait: 99999 }, { x: HOME_X0 + x, y: y + 0.01 }], { speed: 0.001, lines: [`Happy birthday ${n}!! 🎈`, 'Can we play tag? 🏃', 'I want the biggest slice! 🍰'] });
        p.sprite.setScale(p.sprite.scaleX * 0.7, p.sprite.scaleY * 0.7); babyParty.people.push(p);
    }
    addTask(scene, { key: 'babyParty', room: 'keeperHome', x: PARTY_CAKE.x + 0.9, y: PARTY_CAKE.y + 0.4, noJob: true, text: `🎂 ${n}'s birthday party! Go to the cake (house)`, valid: () => !!babyParty && babyParty.phase === 'wait' });
    calBanner(scene, `🥳 ${n} is ${age}! Birthday party at home! 🎈🎂`, '#e87ab8');
}
function endBabyParty() {
    if (!babyParty) return;
    babyParty.objs.forEach(o => o.destroy());
    babyParty.people.forEach(p => { p.sprite.destroy(); if (p.bubble) p.bubble.destroy(); });
    if (babyParty.button) babyParty.button.destroy();
    const tk = tasks.find(o => o.key === 'babyParty'); if (tk) removeTask(tk);
    babyParty = null;
}
function updateBabyParty(scene) {
    const B = babyParty;
    if (!B) return;
    if (ymd(today()) !== B.day || minuteOfDay() >= 19 * 60) { endBabyParty(); return; }
    const on = currentRoomKey === 'keeperHome';
    B.objs.forEach(o => o.setVisible(on));
    B.people.forEach(p => { p.sprite.setVisible(on); if (p.bubble) p.bubble.setVisible(on); if (on) p.update(); });
    if (B.button) B.button.setVisible(on);
    const k = keeper, n = story.baby.name;
    if (!on || !k) return;
    if (B.phase === 'wait') {
        if (k.room === 'keeperHome' && k.state !== 'walk' && Math.abs(k.gx - (PARTY_CAKE.x + 0.9)) < 0.8 && Math.abs(k.gy - (PARTY_CAKE.y + 0.4)) < 0.8) {
            B.phase = 'sing'; B.t = 0;
            const tk = tasks.find(o => o.key === 'babyParty'); if (tk) removeTask(tk);
        }
        return;
    }
    if (B.phase === 'sing') {
        B.t++;
        const song = ['🎶 Happy birthday to you… 🎶', '🎶 Happy birthday to you… 🎶', `🎶 Happy birthday dear ${n}… 🎶`, '🎶 Happy birthday to youuu! 🎶'];
        const i = Math.floor(B.t / 110);
        if (B.t % 110 === 1 && i < song.length) { keeperSay(song[i], 105); B.people.forEach((p, j) => { if (j % 2 === i % 2) townSay(p, song[i]); }); if (CatSounds.bell) CatSounds.bell(0.25); }
        if (B.t === 470) {
            B.phase = 'candles';
            B.button = scene.add.text(400, 470, '🕯️ Blow out the candles!', { fontSize: '20px', color: '#ffffff', backgroundColor: '#e87ab8', padding: { x: 16, y: 9 }, fontStyle: 'bold' }).setOrigin(0.5).setScrollFactor(0).setDepth(1960).setInteractive({ useHandCursor: true });
            B.button.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); blowCandles(scene); });
            if (!(k.player > 0)) scene.time.delayedCall(2500, () => { if (babyParty && babyParty.phase === 'candles') blowCandles(scene); });
        }
    }
}
function blowCandles(scene) {
    const B = babyParty, n = story.baby.name;
    if (!B || B.phase !== 'candles') return;
    B.phase = 'done';
    if (B.button) { B.button.destroy(); B.button = null; }
    const c = B.cake;
    for (let i = 0; i < 4; i++) { const s = scene.add.text(c.x - 10 + i * 6, c.y - 40, '💨', { fontSize: '12px' }).setOrigin(0.5).setDepth(1449); scene.tweens.add({ targets: s, x: s.x + 20, y: s.y - 20, alpha: 0, duration: 900, delay: i * 80, onComplete: () => s.destroy() }); }
    B.candles.setText('');
    babySay(scene, 'Yaaay!! 🥳🎂');
    B.people.forEach(p => townSay(p, pick(['Hooray!! 🎉', 'Yay! 👏👏', `Happy birthday, ${n}! 💕`, 'Make a wish! ✨'])));
    calBanner(scene, `🎂 Happy birthday, ${n}! 🎉`, '#e87ab8');
    scene.time.delayedCall(2500, () => { if (babyParty) babyParty.cake.setText('🍰🍰🍰'); keeperSay('Cake for everyone! 🍰', 130); });
    scene.time.delayedCall(4000, () => addCoins(scene, 20, keeper.sprite.x, keeper.sprite.y - 80));
}
function babyName() { return story && story.baby ? story.baby.name : 'the baby'; }

function babyPop(scene, emoji, x, y) {
    const h = scene.add.text(x, y, emoji, { fontSize: '13px' }).setOrigin(0.5).setDepth(1449);
    scene.tweens.add({ targets: h, y: y - 30, alpha: 0, scale: 1.4, duration: 1300, onComplete: () => h.destroy() });
}
function babySay(scene, text) {
    if (baby.bubble) baby.bubble.destroy();
    const s = bunnyScreen(BABY_COT.x, BABY_COT.y);
    baby.bubble = scene.add.text(s.x, s.y - 50, text, { fontSize: '11px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setDepth(1450);
    scene.time.delayedCall(1800, () => { if (baby.bubble) { baby.bubble.destroy(); baby.bubble = null; } });
}
function babyClick(scene) {
    if (!story.baby) return;
    if (baby.need) { babySay(scene, 'Waaah! 😭'); return; }
    const bday = today().getMonth() === 3 && today().getDate() === 10;
    babySay(scene, bday ? pick(['🎂 Ba-ba-birthday! 🥳', '*giggles at the balloons* 🎈']) : pick(['Hehe! 😊', 'Goo goo! 👶', '*giggles* 😆', 'Ba-ba! 💕']));
    const s = bunnyScreen(BABY_COT.x, BABY_COT.y);
    babyPop(scene, '💕', s.x - 6, s.y - 30); babyPop(scene, '✨', s.x + 8, s.y - 34);
    if (CatSounds.squeak) CatSounds.squeak(1.6, 2, 0.25);
}

// ---------- the news, the birth ----------
function updateBaby(scene) {
    if (!baby || !story || !keeper || !keeperDesign || !partnerDesign) return;
    if (typeof titleOpen !== 'undefined' && titleOpen) return;
    if (!baby.shown) { baby.shown = true; showBabyThings(); }     // the story is loaded after create()
    updateBabyParty(scene);
    const day = ymd(today()), t = minuteOfDay();
    if (story.married && !story.babyNews) {
        const newsDay = ymd(addDays(parseYmd(story.married), 3));
        if (day >= newsDay && t >= 9 * 60 && !keeperNight() && !(typeof holidayActive === 'function' && holidayActive()) && keeper.sprite.visible) babyNews(scene);
        return;
    }
    if (story.babyNews && !story.baby) { updateBirth(scene, day, t); return; }
    if (story.baby) updateBabyCare(scene, t);
}

function babyNews(scene) {
    const n = keeperDesign.name, p = partnerDesign.name;
    story.babyNews = ymd(today()); story.babyDue = ymd(addDays(today(), 3)); saveStory();
    calBanner(scene, `👶 Big news! ${n} and ${p} are going to have a baby! 🍼💕`, '#7ab8e8');
    if (keeper.sprite.visible && keeper.room === currentRoomKey) loveMoment(scene, keeper.sprite, 4000);
    showBabyThings();
    const texts = [['mum', 'A BABY?!! I\'m going to be a grandma!! 😭💕👶'], ['dad', 'Wonderful news! I\'ll start building a toy box 🧸😊'], ['gran', 'A great-grandchild! I\'ll knit some little socks 🧦👵💕'], ['mia', 'OMG a baby!!! I\'m going to be the best auntie ever 🍼🥰']];
    texts.forEach(([id, text], i) => scene.time.delayedCall(3500 + i * 3500, () => { const c = typeof contactById === 'function' && contactById(id); if (c) phoneReceive(scene, c, text); }));
    scene.time.delayedCall(2500, () => keeperSay('A baby! I put a little cot by our bed 🍼💕', 160));
}

function updateBirth(scene, day, t) {
    const B = baby, k = keeper;
    if (B.birth) { runBirth(scene); return; }
    if (day < story.babyDue || t < 9 * 60 || t >= 20 * 60 || keeperNight()) return;
    if (typeof holidayActive === 'function' && holidayActive()) return;
    if (!tasks.find(o => o.key === 'babyBorn')) {
        addTask(scene, { key: 'babyBorn', room: 'hospital', x: HOSPITAL_X0 + 10.2, y: 3.4, noJob: true, text: '🏥 The baby is coming! Go to the hospital (park)', valid: () => !story.baby });
        if (B.bornBanner !== day) { B.bornBanner = day; calBanner(scene, '🏥 The baby is coming! Go to the hospital! 👶', '#7ab8e8'); }
    }
    if (k.room === 'hospital' && currentRoomKey === 'hospital' && k.sprite.visible && !roomTransitioning) startBirth(scene);
}

function startBirth(scene) {
    const B = baby;
    const tk = tasks.find(o => o.key === 'babyBorn'); if (tk) removeTask(tk);
    const bed = bunnyScreen(HOSPITAL_X0 + 10.2, 2.6);
    B.birth = { t: 0, objs: [] };
    // The partner is there too
    B.birth.p = new TownPerson(scene, 'hospital', [{ x: HOSPITAL_X0 + 11.2, y: 3.4, wait: 99999 }, { x: HOSPITAL_X0 + 11.2, y: 3.41 }], { speed: 0.001, texture: 'partnerTex' });
    B.birth.p.sprite.setScale(keeperScale(partnerDesign)); B.birth.p.face = -1;
    B.birth.baby = scene.add.text(bed.x, bed.y - 22, '👶', { fontSize: '18px' }).setOrigin(0.5, 1).setDepth(1300).setAlpha(0);
    B.birth.objs.push(B.birth.baby);
}
function endBirth() {
    const Bi = baby.birth;
    if (!Bi) return;
    Bi.objs.forEach(o => o.destroy());
    if (Bi.p) { Bi.p.sprite.destroy(); if (Bi.p.bubble) Bi.p.bubble.destroy(); }
    baby.birth = null;
}
function runBirth(scene) {
    const Bi = baby.birth, k = keeper;
    if (currentRoomKey !== 'hospital') { if (!babyNaming) endBirth(); return; }
    Bi.p.update();
    Bi.t++;
    const bx = Bi.baby.x, by = Bi.baby.y;
    if (Bi.t === 30) townSay(Bi.p, 'It\'s time! 😳💕');
    if (Bi.t === 120) { scene.tweens.add({ targets: Bi.baby, alpha: 1, duration: 800 }); babyPop(scene, '✨', bx, by - 20); }
    if (Bi.t === 160) { const b = scene.add.text(bx, by - 24, 'Waaah! 👶', { fontSize: '11px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setDepth(1450); Bi.objs.push(b); scene.time.delayedCall(1800, () => b.destroy()); if (CatSounds.squeak) CatSounds.squeak(1.4, 3, 0.3); }
    if (Bi.t === 220) { keeperSay('Our baby!! 😭💕', 160); townSay(Bi.p, 'Hello, little one! 🥹'); loveMoment(scene, k.sprite, 5000); for (let i = 0; i < 5; i++) scene.time.delayedCall(i * 200, () => babyPop(scene, pick(['💕', '❤️', '💖']), bx + (i - 2) * 9, by - 30)); }
    if (Bi.t === 330 && !babyNaming) openBabyNaming(scene, (sex, name) => {
        story.baby = { name, sex, born: ymd(today()) }; saveStory();
        showBabyThings();
        calBanner(scene, `👶 Welcome to the world, ${name}! 💕`, '#7ab8e8');
        addCoins(scene, 30, k.sprite.x, k.sprite.y - 80);
        townSay(Bi.p, `${name}… it's perfect! 🥹💕`);
        const texts = [['mum', `${name}! What a beautiful name 😭💕 Send photos!!`], ['gran', `Welcome, little ${name}! 👵🧦💕`], ['mia', `Auntie Mia is coming to visit ${name} SOON 🍼🥰`]];
        texts.forEach(([id, text], i) => scene.time.delayedCall(4000 + i * 3500, () => { const c = typeof contactById === 'function' && contactById(id); if (c) phoneReceive(scene, c, text); }));
        scene.time.delayedCall(6000, () => { if (baby.birth) endBirth(); keeperSay(`Let's take ${name} home! 🏡`, 140); });
    });
}

// ---------- name the baby ----------
let babyNaming = null;
function openBabyNaming(scene, onDone) {
    const objs = [], add = (o, d = 2950) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    let sex = 'Girl', name = '';
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.5).setInteractive(), 2940);
    add(scene.add.rectangle(400, 300, 440, 290, 0xf4faff).setStrokeStyle(4, 0x7ab8e8));
    add(scene.add.text(400, 185, '👶 Your baby is here! 👶', { fontSize: '20px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
    const sexBtn = {};
    for (const [s, x, colour, label] of [['Boy', 330, '#3a7ad8', '👦 Boy'], ['Girl', 470, '#e87ab8', '👧 Girl']]) {
        sexBtn[s] = add(scene.add.text(x, 235, label, { fontSize: '17px', color: '#ffffff', backgroundColor: colour, padding: { x: 14, y: 6 }, fontStyle: 'bold' }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        sexBtn[s].on('pointerdown', () => { sex = s; draw(); });
    }
    add(scene.add.text(400, 272, 'Type a name:', { fontSize: '12px', color: '#6a6a78' }).setOrigin(0.5));
    add(scene.add.rectangle(400, 302, 200, 36, 0xffffff).setStrokeStyle(3, 0x7ab8e8));
    const nameT = add(scene.add.text(400, 302, '', { fontSize: '18px', color: '#2e2b27' }).setOrigin(0.5)); nameT.noTr = true;
    const dice = add(scene.add.text(530, 302, '🎲', { fontSize: '22px' }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    dice.on('pointerdown', () => { name = pick(BABY_NAME_IDEAS[sex].filter(n => n !== name)); draw(); });
    const warn = add(scene.add.text(400, 338, '', { fontSize: '11px', color: '#d8443a' }).setOrigin(0.5));
    const done = add(scene.add.text(400, 385, '✓ Done', { fontSize: '17px', color: '#ffffff', backgroundColor: '#3a9a5a', padding: { x: 16, y: 7 }, fontStyle: 'bold' }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    const finish = () => {
        if (!name.trim()) { warn.setText('Your baby needs a name! 👶'); return; }
        window.removeEventListener('keydown', onKey, true);
        objs.forEach(o => o.destroy()); if (babyNaming.blink) babyNaming.blink.remove();
        babyNaming = null;
        onDone(sex, name.trim());
    };
    done.on('pointerdown', finish);
    const draw = () => {
        sexBtn.Boy.setAlpha(sex === 'Boy' ? 1 : 0.45); sexBtn.Girl.setAlpha(sex === 'Girl' ? 1 : 0.45);
        nameT.setText(name + (Math.floor(Date.now() / 500) % 2 ? '|' : ''));
    };
    const onKey = e => {
        if (!babyNaming) return;
        e.preventDefault(); e.stopPropagation();
        if (e.repeat) return;
        if (e.key === 'Enter') { finish(); return; }
        if (e.key === 'Backspace') name = name.slice(0, -1);
        else if (e.key.length === 1 && /[\p{L}\p{N} '\-]/u.test(e.key) && name.length < 12) name += name ? e.key : e.key.toUpperCase();
        warn.setText(''); draw();
    };
    window.addEventListener('keydown', onKey, true);
    babyNaming = { objs, blink: scene.time.addEvent({ delay: 500, loop: true, callback: () => { if (babyNaming) draw(); } }) };
    draw();
}

// ---------- looking after the baby at home ----------
const BABY_NEEDS = [
    { key: 'feed', emoji: '🍼', cry: 'Waaah! 🍼', text: n => `🍼 Feed ${n} (house)`, done: 'Yum yum! 🍼😊' },
    { key: 'nappy', emoji: '🧷', cry: 'Waaah! 💩', text: n => `🧷 Change ${n}'s nappy (house)`, done: 'All clean! ✨😊' },
    { key: 'sleep', emoji: '🎵', cry: 'Waaah! 😫', text: n => `🎵 Rock ${n} to sleep (house)`, done: 'Zzz… 😴💤' }
];
function updateBabyCare(scene, t) {
    const B = baby, name = babyName(), watching = currentRoomKey === 'keeperHome';
    const asleep = keeperNight();
    const bday = today().getMonth() === 3 && today().getDate() === 10;       // 10 April (calendar.js)
    B.face.setText(B.need ? '😭' : asleep ? '😴' : bday ? '🥳' : kidFace());
    if (B.outfit) B.outfit.setPosition(B.face.x, B.face.y + 12);
    if (B.mobile) B.mobile.setAngle(Math.sin(scene.time.now / 700) * 8);
    // Asleep at night; no needs while they're away on holiday
    if (asleep || (typeof holidayActive === 'function' && holidayActive())) return;
    if (!B.need) {
        if (--B.nextNeed > 0) return;
        const N = pick(BABY_NEEDS);
        B.need = N; B.waited = 0;
        addTask(scene, { key: 'baby_' + N.key, baby: true, room: 'keeperHome', x: BABY_COT.x + 0.4, y: BABY_COT.y + 1.1, text: N.text(name), emoji: N.emoji, frame: 'stand', time: 150, reward: 3,
            valid: () => baby.need === N, done: () => babyHappy(scene, N) });
        return;
    }
    B.waited++;
    if (watching && --B.bubbleT <= 0) { B.bubbleT = 260; babySay(scene, B.need.cry); if (CatSounds.squeak) CatSounds.squeak(1.3, 3, 0.2); }
    // Nobody came: the partner does it (if they're about)
    const pHome = typeof partnerWhere === 'function' ? partnerWhere() === 'home' : true;
    if (B.waited > 2400 && pHome) {
        const tk = tasks.find(o => o.key === 'baby_' + B.need.key); if (tk) removeTask(tk);
        const N = B.need;
        babyHappy(scene, N, true);
        if (watching && typeof partnerSay === 'function') partnerSay(`I've got ${name}! ${N.emoji}💕`, 140);
    }
}
function babyHappy(scene, N, byPartner) {
    const B = baby;
    B.need = null; B.waited = 0; B.nextNeed = 2400 + Math.floor(Math.random() * 2400);
    if (currentRoomKey === 'keeperHome') {
        babySay(scene, N.done);
        const s = bunnyScreen(BABY_COT.x, BABY_COT.y);
        babyPop(scene, '💕', s.x, s.y - 30);
        if (!byPartner) scene.time.delayedCall(600, () => keeperSay(pick([`There you go, ${babyName()}! 💕`, 'Who\'s a happy baby? 🥰', 'All better now! 😊']), 120));
    }
}
