// ===========================
// DOT, THE CLEANER (house and bathroom chores, paid $50 a month)
// ===========================
// Owner asked: "make a cleaner do Stella's and Leo's chores and at the end of
// the month Stella or Leo pay the cleaner 50 dollars". Dot comes Monday to
// Saturday 10:00-14:00 and takes the house and bathroom jobs from the to-do
// list (make the bed, laundry, scooping the kittens' tray…; not the kitten
// baths or anything personal), shown "🧽 Dot". With nothing on the list she
// vacuums and dusts. Watched, you see her do it; otherwise it takes a while.
// On the last day of the month, as she leaves, the keeper pays her $50
// (coins, if she has 50) or else the partner does.

const CLEANER_DESIGN = { name: 'Dot', sex: 'Female', age: 58, personality: 'Cheerful', skin: 1, hair: 3, hairColour: 4,
    shirt: 0, outfit: 0, bottoms: 1, glasses: 0, beard: 0, look: 0, hat: 0, top: 3 };
const CLEANER_DOOR = { x: HOME_X0 + 8, y: 1.8 };          // in by the Downstairs door
let cleaner = null;      // { here, task, walker, tag, t, rest }

function createCleaner(scene) {
    makeKeeperTexture(scene, CLEANER_DESIGN, 'cleanerTex');
    cleaner = { scene, here: false, task: null, walker: null, tag: null, t: 0, rest: 60 };
}

function cleanerDay() {
    const d = typeof today === 'function' ? today() : null;
    return !d || d.getDay() !== 0;                   // not on Sundays
}
function cleanerCanTake(t) {
    return !t.noJob && !t.taken && (t.room === 'keeperHome' || t.room === 'bathroom') && !String(t.key).startsWith('kitBath') && !t.baby;
}

function cleanerWalker(room, path, once) {
    const C = cleaner;
    cleanerDropWalker();
    C.walker = new TownPerson(C.scene, room, path, { texture: 'cleanerTex', speed: 0.028, once });
    C.tag = C.scene.add.text(0, 0, '🧽 Dot (cleaner)', { fontSize: '10px', color: '#ffffff', backgroundColor: '#3a9a8acc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
}
function cleanerDropWalker() {
    const C = cleaner;
    if (C.walker) { C.walker.sprite.destroy(); if (C.walker.extra) C.walker.extra.destroy(); if (C.walker.bubble) C.walker.bubble.destroy(); C.walker = null; }
    if (C.tag) { C.tag.destroy(); C.tag = null; }
}
function cleanerSay(text) {
    const w = cleaner.walker;
    if (!w || w.room !== currentRoomKey) return;
    if (w.bubble) w.bubble.destroy();
    w.bubble = cleaner.scene.add.text(0, 0, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setDepth(1450);
    if (typeof noteTalk === 'function') noteTalk(w, text);
    const b = w.bubble;
    cleaner.scene.time.delayedCall(2600, () => { if (w.bubble === b) { b.destroy(); w.bubble = null; } });
}

function entryOf(room) {
    if (room === 'bathroom') return { x: BATH_X0 + 0.8, y: 5 };
    return { ...CLEANER_DOOR };
}

function cleanerStartTask(t) {
    const C = cleaner;
    t.taken = 'Dot'; t.text = t.text.replace(/ (🧽|👷) .*$/, '') + ' 🧽 Dot';
    C.task = t; C.t = 700 + Math.floor(Math.random() * 500);
    const spot = { x: t.x + 0.05, y: t.y + 0.05 };
    const pose = t.frame === 'crouch' ? KEEPER_FRAMES.crouch : KEEPER_FRAMES.eat;
    cleanerWalker(t.room, [entryOf(t.room), spot, { x: spot.x, y: spot.y + 0.01, wait: 240, pose }, { x: spot.x, y: spot.y + 0.02 }], () => cleanerFinish(true));
    C.walker.extra = C.scene.add.text(0, 0, t.emoji || '🧽', { fontSize: '12px' }).setOrigin(0.5, 1);
    cleanerSay(pick(["I'll do that, dear! 🧽", 'Leave it to me! ✨', 'On it! 🧹']));
}

function cleanerFinish(done) {
    const C = cleaner, t = C.task;
    if (t) {
        if (done && tasks.includes(t)) { if (!t.valid || t.valid()) { if (t.done) t.done(); } removeTask(t); cleanerSay(pick(['Spotless! ✨', 'All done, dear! 😊', 'Lovely and clean! 🧽'])); }
        else if (!done) { t.taken = null; t.text = t.text.replace(/ 🧽 Dot$/, ''); }
    }
    C.task = null; C.rest = 120 + Math.floor(Math.random() * 200);
    // Back to tidying about the house
    C.scene.time.delayedCall(900, () => { if (!C.task && C.here) cleanerTidy(); });
}

// Nothing on the list: vacuum and dust about the house
function cleanerTidy() {
    const C = cleaner;
    const spots = HOME_FREE_SPOTS.slice().sort(() => Math.random() - 0.5).slice(0, 3).map(([x, y]) => ({ x, y }));
    const path = [C.walker && C.walker.room === 'keeperHome' ? { x: C.walker.gx, y: C.walker.gy } : { ...CLEANER_DOOR }];
    spots.forEach(s => path.push(s, { x: s.x, y: s.y + 0.01, wait: 200, pose: KEEPER_FRAMES.walkA }));
    cleanerWalker('keeperHome', path, null);
    C.walker.extra = C.scene.add.text(0, 0, pick(['🧹', '🪣', '🧽', '🪶']), { fontSize: '12px' }).setOrigin(0.5, 1);
    C.walker.lines = ['♪ Whistle while you work ♪', 'Dust, dust, dust…', 'Who left socks here? 🧦', 'Mind the wet floor!'];
}

function cleanerArrive() {
    const C = cleaner;
    C.here = true; C.rest = 60;
    cleanerTidy();
    cleanerSay(pick(['Morning, dears! 🧽', 'Cleaner\'s here! ✨', 'Hello! Let\'s get this place sparkling!']));
    if (keeper && keeper.room === 'keeperHome' && keeper.sprite.visible && currentRoomKey === 'keeperHome')
        keeper.scene.time.delayedCall(1300, () => keeperSay(pick(['Hi Dot! 👋', 'Morning, Dot! 😊']), 100));
}

function cleanerLeave(scene) {
    const C = cleaner;
    if (C.task) cleanerFinish(false);
    C.here = false;
    cleanerDropWalker();
    // Last day of the month: pay day
    const d = today(), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const key = `cleaner:${d.getFullYear()}-${d.getMonth() + 1}`;
    if (d.getDate() === last && !calendar.done[key]) {
        calendar.done[key] = true; saveCalendar();
        payCleaner(scene);
    }
}

function payCleaner(scene) {
    const pOn = typeof partnerActive === 'function' && partnerActive();
    const kName = keeperDesign ? keeperDesign.name : 'Stella', pNm = pOn ? partnerDesign.name : null;
    const keeperPays = coins >= 50 && (!pOn || Math.random() < 0.5);
    const who = keeperPays ? kName : (pNm || kName);
    if (keeperPays) addCoins(scene, -50, 400, 230);
    const b = scene.add.text(400, 190, `💵 End of the month: ${who} paid Dot the cleaner $50`, { fontSize: '14px', color: '#ffffff', backgroundColor: '#3a9a8a', padding: { x: 8, y: 5 } })
        .setOrigin(0.5).setScrollFactor(0).setDepth(1965);
    scene.tweens.add({ targets: b, alpha: 0, delay: 4000, duration: 800, onComplete: () => b.destroy() });
    if (!keeperPays && pOn && coins < 50) {
        const c = typeof contactById === 'function' && contactById('partner');
        if (c) phoneReceive(scene, c, 'I paid Dot this month 💵 you can get the next one 😉');
    }
}

function updateCleaner(scene) {
    if (!cleaner || !calendar) return;
    const C = cleaner, t = minuteOfDay();
    const shouldBeHere = cleanerDay() && t >= 10 * 60 && t < 14 * 60 && !keeperNight() && (typeof hasUnlock !== 'function' || hasUnlock('cleaner'));
    if (shouldBeHere && !C.here) cleanerArrive();
    if (!shouldBeHere && C.here) { cleanerLeave(scene); return; }
    if (!C.here) return;
    // Take a chore from the list
    if (!C.task && --C.rest <= 0) {
        const task = tasks.find(cleanerCanTake);
        if (task) cleanerStartTask(task); else C.rest = 300;
    }
    if (C.task && (!tasks.includes(C.task) || (C.task.valid && !C.task.valid()))) cleanerFinish(false);
    const w = C.walker;
    if (!w) return;
    const on = w.room === currentRoomKey;
    w.sprite.setVisible(on); C.tag.setVisible(on); if (w.extra) w.extra.setVisible(on); if (w.bubble) w.bubble.setVisible(on);
    if (on) { w.update(); if (!C.walker) return; }
    else if (C.task && --C.t <= 0) { cleanerFinish(true); return; }
    if (C.tag) C.tag.setPosition(w.sprite.x, w.sprite.y - KEEPER_H * w.sprite.scaleY - 2);
}
