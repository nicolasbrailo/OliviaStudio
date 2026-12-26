// ===========================
// CLICK A CAT: PLAY / PICK UP / PUT ON LAP / PUT ON BED / STROKE
// ===========================
// Owner asked: "if you click on a cat a selection of buttons appear saying
// play, pick up, put on lap, put on bed, stroke". Works for the shelter cats
// (Cat, classes.js) and the keeper's kittens (Kitten, kittens.js).
// The keeper walks over (if she's in that room) and does it:
// - Play: waves a feather wand, the cat leaps and bats at it.
// - Pick up: carries the cat in her arms wherever she walks in that room
//   (click it again → "Put down"; leaving the room puts it down).
// - Put on lap: she sits down, the cat curls up on her lap and purrs.
// - Put on bed: carries it to the nearest free cat bed in the room (the
//   kittens: her own bed) and it goes to sleep.
// - Stroke: crouches and strokes it (purr, hearts).
// While held, a cat's own update is paused (`cat.held`, checked at the top
// of Cat.update / Kitten.update; `updateHeldCat` places it).

let catMenu = null;      // { cat, objs }

function catOf(o) { return o instanceof Kitten ? { kind: 'kitten', room: o.room || 'keeperHome', gx: o.gx, gy: o.gy } : { kind: 'cat', room: o.room, gx: o.gridX, gy: o.gridY }; }
function catName(o) { return o instanceof Kitten ? o.name : o.label; }

function openCatMenu(scene, cat) {
    closeCatMenu();
    if (!cat.sprite.visible && !cat.held) return;
    const s = cat.sprite;
    const opts = cat.held && cat.held.kind === 'carry'
        ? [['⬇️ Put down', () => putCatDown(cat)], ['🛏️ Put on bed', () => catToBed(scene, cat)], ['🛋️ Put on lap', () => catOnLap(scene, cat)]]
        : [['🪶 Play', () => catPlay(scene, cat)], ['🤲 Pick up', () => catPickUp(scene, cat)], ['🛋️ Put on lap', () => catOnLap(scene, cat)],
            ['🛏️ Put on bed', () => catToBed(scene, cat)], ['✋ Stroke', () => catStroke(scene, cat)]];
    catMenu = { cat, objs: [] };
    const x = s.x + 46, y0 = s.y - 70;
    const title = scene.add.text(x, y0 - 18, catName(cat), { fontSize: '10px', color: '#ffffff', backgroundColor: '#2c3e50ee', padding: { x: 4, y: 2 } }).setOrigin(0, 0.5).setDepth(1962);
    catMenu.objs.push(title);
    opts.forEach(([label, fn], i) => {
        const b = scene.add.text(x, y0 + i * 19, label, { fontSize: '11px', color: '#2e2b27', backgroundColor: '#fff6e0', padding: { x: 5, y: 2 } })
            .setOrigin(0, 0.5).setDepth(1962).setInteractive({ useHandCursor: true });
        b.on('pointerover', () => b.setBackgroundColor('#ffe08a'));
        b.on('pointerout', () => b.setBackgroundColor('#fff6e0'));
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); closeCatMenu(); fn(); });
        catMenu.objs.push(b);
    });
    catMenu.opened = scene.game.loop.frame;
}

function closeCatMenu() {
    if (!catMenu) return;
    catMenu.objs.forEach(o => o.destroy());
    catMenu = null;
}

// Can the keeper do it herself (is she here)?
function keeperHere(cat) {
    const k = keeper, c = catOf(cat);
    return k && k.sprite.visible && !k.asleep && k.room === c.room && currentRoomKey === c.room && !k.bathAway;
}
function catBusy(cat) {
    if (cat instanceof Kitten) return cat.state === 'eat' || cat.state === 'litter' ? 'eating' : null;
    if (cat.isUsingLitterBox || !cat.sprite.visible) return 'busy';
    if (cat.isEating) return 'eating';
    if (cat.isSick) return 'sick';
    return null;
}
// Stop whatever the cat was doing so it can be held
function freeCat(cat) {
    if (cat instanceof Kitten) { cat.state = 'idle'; cat.timer = 60; cat.target = null; cat.then = null; cat.lift = 0; cat.anim('idle'); return; }
    if (cat.isSleeping) cat.wakeUp();
    if (cat.currentBed) cat.leaveBed();
    cat.cancelTreePlan && cat.cancelTreePlan();
    cat.treeActivity = null; cat.toyMode = false; cat.gardenPlay = null; cat.isPlaying = false;
    cat.isMoving = false; cat.route = null; cat.targetBed = null;
    cat.sprite.play(`${cat.catType}_idle_anim`);
}

// The keeper walks to the cat, then `then()` (or straight away without her)
function keeperGoTo(cat, then) {
    const k = keeper, c = catOf(cat);
    if (!keeperHere(cat)) { then(false); return; }
    if (k.state === 'job') { keeperHold(null); k.job = null; }
    const room = ROOMS[c.room];
    k.state = 'walk'; k.axis = 'x'; k.animal = null;
    k.target = { x: Phaser.Math.Clamp(c.gx - 0.7, room.x0 + 1, room.x0 + room.w - 2), y: Phaser.Math.Clamp(c.gy, room.y0 + 1, room.y0 + room.h - 2) };
    k.timer = 400;
    k.onArrive = () => { k.state = 'idle'; k.timer = 400; k.face = 1; then(true); };
}

function warnBusy(cat) {
    const why = catBusy(cat);
    if (!why) return false;
    const t = { busy: `${catName(cat)} is busy right now!`, eating: `Let ${catName(cat)} finish eating! 🍽️`, sick: `${catName(cat)} isn't feeling well 🤒` }[why];
    if (keeper && keeper.sprite.visible) keeperSay(t, 110);
    return true;
}

function catPlay(scene, cat) {
    if (warnBusy(cat)) return;
    freeCat(cat);
    keeperGoTo(cat, withKeeper => {
        cat.held = { kind: 'play', t: 360, base: catOf(cat) };
        if (withKeeper) {
            const k = keeper;
            k.state = 'job'; k.timer = 360; k.job = { emoji: '🪶', frame: 'wave', doneLine: pick(['That was fun! 😄', 'Good hunter! 🐾']), done: () => {} };
            keeperHold({ emoji: '🪶' });
            keeperSay(pick(['Get the feather! 🪶', 'Who wants to play? 😄']), 100);
        }
    });
}

function catPickUp(scene, cat) {
    if (warnBusy(cat)) return;
    if (!keeperHere(cat)) { floatNote(scene, cat, `${keeperDesign ? keeperDesign.name : 'Stella'} isn't here`); return; }
    freeCat(cat);
    keeperGoTo(cat, () => {
        cat.held = { kind: 'carry' };
        keeperSay(pick([`Up you come, ${catName(cat)}! 🤗`, 'Cuddles! 🥰', 'Gotcha! 😺']), 110);
        keeper.state = 'idle'; keeper.timer = 600;
    });
}

function catOnLap(scene, cat) {
    if (warnBusy(cat)) return;
    if (!keeperHere(cat)) { floatNote(scene, cat, `${keeperDesign ? keeperDesign.name : 'Stella'} isn't here`); return; }
    if (!cat.held) freeCat(cat);
    const sit = () => {
        const k = keeper;
        cat.held = { kind: 'lap', t: 720 };
        k.state = 'job'; k.timer = 720; k.job = { frame: 'crouch', puff: '💕', doneLine: pick(['Time to get up, sleepy! 😊', 'That was lovely 🥰']), done: () => releaseCat(cat) };
        keeperHold(null);
        keeperSay(pick([`Come sit with me, ${catName(cat)} 🥰`, 'Lap time! 😊']), 110);
    };
    if (cat.held && cat.held.kind === 'carry') sit(); else keeperGoTo(cat, sit);
}

function catStroke(scene, cat) {
    if (cat instanceof Kitten && cat.state === 'sleep') { cat.pet(); return; }
    if (warnBusy(cat)) return;
    keeperGoTo(cat, withKeeper => {
        cat.stroking = 220;
        if (withKeeper) {
            const k = keeper;
            k.state = 'job'; k.timer = 220; k.job = { emoji: '✋', frame: 'crouch', puff: '♥', doneLine: pick(['Such a soft kitty 🥰', 'Good cat! 😊']), done: () => {} };
            keeperHold({ emoji: '✋' });
        }
        if (cat instanceof Kitten) cat.pet();
    });
}

function catToBed(scene, cat) {
    if (warnBusy(cat)) return;
    const c = catOf(cat);
    // Where? A free cat bed in the room (kittens: the keeper's bed)
    let spot = null, bed = null;
    if (cat instanceof Kitten) spot = { x: HOME_BED.x + 0.35, y: HOME_BED.y + 0.3 + (cat.sex === 'boy' ? 0 : 0.65) };
    else {
        const room = ROOMS[c.room];
        bed = beds.filter(b => !b.occupied && roomAt(Math.round(b.gridX), Math.round(b.gridY)) === room)
            .sort((a, b) => Math.hypot(a.gridX - c.gx, a.gridY - c.gy) - Math.hypot(b.gridX - c.gx, b.gridY - c.gy))[0];
        if (!bed) { floatNote(scene, cat, c.room === 'play' ? 'No free bed! Drag one in from the top bar 🛏️' : 'No cat beds in this room 🛏️'); return; }
        spot = { x: bed.gridX, y: bed.gridY };
    }
    const tuck = () => {
        releaseCat(cat, true);
        if (cat instanceof Kitten) {
            cat.gx = spot.x; cat.gy = spot.y; cat.lift = HOME_BED.top + 2;
            cat.state = 'sleep'; cat.timer = 1200; cat.anim('sleep');
        } else {
            cat.isSleeping = true; cat.sleepTimer = 600; cat.isMoving = false;
            cat.lieInBed(bed); cat.playSleep(); cat.showSleepIndicator();
            cat.tiredness = Math.max(0, cat.tiredness - 10);
        }
        if (keeper && keeper.sprite.visible) keeperSay(pick(['Night night 😴', 'Sweet dreams, little one 💤', 'Nap time! 🛏️']), 110);
    };
    if (!keeperHere(cat)) { freeCat(cat); tuck(); return; }
    const carryTo = () => {
        cat.held = { kind: 'carry' };
        const k = keeper, room = ROOMS[c.room];
        k.state = 'walk'; k.axis = 'y';
        k.target = { x: Phaser.Math.Clamp(spot.x + 0.8, room.x0 + 1, room.x0 + room.w - 2), y: Phaser.Math.Clamp(spot.y + 0.4, room.y0 + 1, room.y0 + room.h - 2) };
        k.onArrive = () => { k.state = 'idle'; k.timer = 120; tuck(); };
    };
    if (cat.held && cat.held.kind === 'carry') carryTo();
    else { freeCat(cat); keeperGoTo(cat, carryTo); }
}

function putCatDown(cat) {
    releaseCat(cat);
    if (keeper && keeper.sprite.visible) keeperSay(pick(['Off you go! 🐾', 'There you go 😊']), 90);
}

// Back on the floor in front of the keeper (or where it is)
function releaseCat(cat, noPlace) {
    const was = cat.held;
    cat.held = null;
    if (!was || noPlace) return;
    if (was.kind === 'carry' || was.kind === 'lap') {
        const k = keeper, room = ROOMS[catOf(cat).room];
        const x = Phaser.Math.Clamp(k.gx + 0.6, room.x0 + 1, room.x0 + room.w - 2), y = Phaser.Math.Clamp(k.gy + 0.3, room.y0 + 1, room.y0 + room.h - 2);
        if (cat instanceof Kitten) { cat.gx = x; cat.gy = y; cat.lift = 0; cat.state = 'idle'; cat.timer = 90; cat.anim('idle'); }
        else { cat.gridX = cat.targetX = x; cat.gridY = cat.targetY = y; cat.waitTimer = 60; cat.sprite.play(`${cat.catType}_idle_anim`); }
    }
    if (!(cat instanceof Kitten)) { const p = ISO.toScreen(cat.gridX, cat.gridY); cat.sprite.setPosition(p.x, p.y).setAngle(0); }
    else cat.sprite.setAngle(0);
}

function floatNote(scene, cat, text) {
    const t = scene.add.text(cat.sprite.x, cat.sprite.y - 40, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setDepth(1455);
    scene.tweens.add({ targets: t, y: t.y - 14, alpha: 0, delay: 1400, duration: 600, onComplete: () => t.destroy() });
}

// Called from Cat.update / Kitten.update while held: place it, return true
function updateHeldCat(cat) {
    const H = cat.held, k = keeper, s = cat.sprite, kit = cat instanceof Kitten;
    const room = catOf(cat).room;
    const on = currentRoomKey === room;
    s.setVisible(on);
    if (kit) { cat.tag.setVisible(on); }
    // The keeper left (another room, asleep, away): it jumps down
    const keeperGone = !k || k.room !== room || !k.sprite.visible || k.asleep;
    if ((H.kind === 'carry' || H.kind === 'lap') && keeperGone) { releaseCat(cat); return true; }
    if (H.kind === 'lap' && k.state !== 'job') { releaseCat(cat); return true; }
    const kp = { x: k ? k.sprite.x : s.x, y: k ? k.sprite.y : s.y }, face = k ? k.face : 1, ks = k ? k.sprite.scaleY : 1;
    let x, y, depth;
    if (H.kind === 'carry') {
        x = kp.x + 6 * face; y = kp.y - 36 * ks; depth = k.sprite.depth + 1;
        s.setFlipX(face < 0);
        if (cat.scene.game.loop.frame % 200 === 0 && on) { if (kit) cat.say('*purr*', 70); else cat.speak('purr'); }
    } else if (H.kind === 'lap') {
        x = kp.x + 4 * face; y = kp.y - 22 * ks; depth = k.sprite.depth + 1;
        const key = `${cat.catType}_sleep_anim`;
        if (cat.scene.anims.exists(key) && (!s.anims.currentAnim || s.anims.currentAnim.key !== key)) s.play(key);
        if (cat.scene.game.loop.frame % 90 === 0 && on) heartAt(cat.scene, x, y - 14);
        if (cat.scene.game.loop.frame % 240 === 0 && on) { if (kit) cat.say('*purrrr*', 80); else cat.speak('purr'); }
    } else if (H.kind === 'play') {
        // Leaps and bats at the wand
        const b = H.base, p = bunnyScreen(b.gx, b.gy);
        const ph = (360 - H.t) % 60, hop = ph < 24 ? Math.sin(ph / 24 * Math.PI) * 18 : 0;
        x = p.x; y = p.y - hop - (kit ? cat.lift : 0); depth = 100 + b.gx + b.gy;
        s.setFlipX(false);
        if (ph === 10 && on) floatSwipe(cat.scene, x + 14, y - 26);
        if (--H.t <= 0) { cat.held = null; if (kit) { cat.state = 'idle'; cat.timer = 60; } else { cat.waitTimer = 60; cat.tiredness = Math.min(100, cat.tiredness + 6); } heartAt(cat.scene, x, y - 30); }
    }
    s.setPosition(x, y).setDepth(depth);
    if (kit) {
        cat.tag.setPosition(x, y - 26);
        if (cat.bubble) cat.bubble.setPosition(x, y - 38);
        const g = screenToGrid(x, y + (H.kind === 'carry' ? 36 : 0));
        if (H.kind !== 'play') { cat.gx = g.x; cat.gy = g.y; }
    } else if (H.kind !== 'play') {
        const g = screenToGrid(kp.x, kp.y);
        cat.gridX = cat.targetX = g.x; cat.gridY = cat.targetY = g.y;
    }
    return true;
}

function heartAt(scene, x, y) {
    const h = scene.add.text(x, y, '♥', { fontSize: '13px', color: '#ff5d8f', stroke: '#ffffff', strokeThickness: 2 }).setOrigin(0.5).setDepth(1450);
    scene.tweens.add({ targets: h, y: y - 24, alpha: 0, duration: 900, onComplete: () => h.destroy() });
}
function floatSwipe(scene, x, y) {
    const t = scene.add.text(x, y, pick(['*bat*', '*swipe*', '🪶']), { fontSize: '9px', color: '#2e2b27', backgroundColor: '#ffffffcc', padding: { x: 2, y: 1 } }).setOrigin(0.5).setDepth(1450);
    scene.tweens.add({ targets: t, y: y - 12, alpha: 0, duration: 600, onComplete: () => t.destroy() });
}

// Stroking (no hold): keeps it still and purring
function updateStroking(cat) {
    if (!cat.stroking) return;
    cat.stroking--;
    if (!(cat instanceof Kitten) && cat.stroking % 20 === 0) cat.pet();
}

function updateCatMenu(scene) {
    if (!catMenu) return;
    const c = catMenu.cat;
    if (!c.sprite.visible || roomTransitioning) closeCatMenu();
}
