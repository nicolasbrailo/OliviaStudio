// ===========================
// MARS AND KITKAT: the keeper's own two kittens
// ===========================
// Owner asked: "make Stella own 2 kittens, a boy called Mars and a girl
// called KitKat". They live in the keeper's house (not the shelter, so they
// are never in `cats` and can't be adopted). Smaller cat sprites (same
// coats/animations as the cats), name tags with ♂/♀. They wander, chase and
// pounce on each other, follow the keeper about, nap together on the rug,
// sleep on the bed at night, meow (higher) and purr when you click them
// (hearts). Their bowl needs filling morning and evening ("🐟 Feed Mars and
// KitKat" on the to-do list); they come running to eat. Coats are saved in
// giveAHomeRehome.kittens (Mars an orange tabby, KitKat a calico by default).

const KITTEN_KEY = 'giveAHomeRehome.kittens';
const KITTEN_SCALE = 0.95;
const KITTEN_BOWL = { x: HOME_X0 + 1.5, y: 9.4 };
const KITTEN_NAP = { x: HOME_X0 + 4.6, y: 5.6 };              // the rug
let kittens = [];
let kittenBowl = { food: 0, g: null, fedMeal: null };
// Their litter tray in the house and a mini bath in the bathroom (owner asked)
const KITTEN_TRAY = { x: HOME_X0 + 9.6, y: 3.9 };
const KITTEN_TUB = { x: BATH_X0 + 4.6, y: 4.3 };
let kittenTray = { dirty: 0, g: null, stink: null };
let kittenMeter = null;

class Kitten {
    constructor(scene, name, sex, catType, spot) {
        this.scene = scene; this.name = name; this.sex = sex; this.catType = catType;
        this.gx = spot.x; this.gy = spot.y;
        this.state = 'idle'; this.timer = 60 + Math.floor(Math.random() * 120); this.target = null; this.axis = 'x';
        this.speed = 0.022; this.hunger = 40 + Math.random() * 20; this.lift = 0;
        this.room = 'keeperHome'; this.dirt = 10 + Math.random() * 25; this.potty = Math.random() * 40;
        this.sprite = scene.add.sprite(0, 0, `${catType}_idle`).setOrigin(0.5, 0.85).setScale(KITTEN_SCALE).setInteractive({ useHandCursor: true });
        this.sprite.play(`${catType}_idle_anim`);
        this.sprite.on('pointerdown', () => openCatMenu(scene, this));    // play / pick up / lap / bed / stroke (catmenu.js)
        this.tag = scene.add.text(0, 0, `${name} ${sex === 'boy' ? '♂' : '♀'}`, { fontSize: '9px', color: '#ffffff', backgroundColor: sex === 'boy' ? '#3a7ad8cc' : '#e87ab8cc', padding: { x: 2, y: 1 } })
            .setOrigin(0.5, 1).setDepth(1440);
        this.bubble = null; this.voice = 600 + Math.floor(Math.random() * 1200);
    }
    get other() { return kittens.find(k => k !== this); }
    anim(kind) {
        const key = `${this.catType}_${kind}_anim`;
        if (this.sprite.anims.currentAnim && this.sprite.anims.currentAnim.key === key) return;
        if (this.scene.anims.exists(key)) this.sprite.play(key);
    }
    say(text, time = 100) {
        if (this.bubble) this.bubble.destroy();
        this.bubble = this.scene.add.text(0, 0, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1450);
        this.bubbleT = time;
    }
    meow() {
        this.say(pick(['mew!', 'mew mew', 'mrrp?', '*tiny meow*']));
        if (currentRoomKey === 'keeperHome') CatSounds.meow(1.6 + Math.random() * 0.3);
    }
    walkTo(x, y, speed = 0.022, then = null) {
        this.target = { x, y }; this.state = 'walk'; this.speed = speed; this.then = then;
        this.axis = Math.random() < 0.5 ? 'x' : 'y'; this.lift = 0; this.sprite.setAngle(0);
        this.anim('walk');
    }
    pet() {
        if (this.state === 'sleep' && keeperNight()) { this.say('z z z', 80); return; }
        this.state = 'petted'; this.timer = 200; this.target = null;
        this.anim('idle');
        this.say(pick(['*purr purr*', '*purrrr* 💕', '*kneads paws*']), 140);
        if (currentRoomKey === 'keeperHome' && CatSounds.purr) CatSounds.purr(2);
        for (let n = 0; n < 3; n++) {
            const h = this.scene.add.text(this.sprite.x + (n - 1) * 8, this.sprite.y - 26, '💗', { fontSize: '10px' }).setOrigin(0.5).setDepth(1449);
            this.scene.tweens.add({ targets: h, y: h.y - 22, alpha: 0, duration: 1100, delay: n * 200, onComplete: () => h.destroy() });
        }
    }
    // What next?
    decide() {
        const k = keeper, r = Math.random(), o = this.other;
        if (keeperNight()) {
            // Bedtime: curl up on the bed (Mars by the pillow side, KitKat at the feet)
            const spot = this.sex === 'boy' ? { x: HOME_BED.x + 0.35, y: HOME_BED.y + 0.3 } : { x: HOME_BED.x + 0.35, y: HOME_BED.y + 0.95 };
            this.gx = spot.x; this.gy = spot.y; this.lift = HOME_BED.top + 2;
            this.state = 'sleep'; this.timer = 999999; this.anim('sleep');
            return;
        }
        if (this.potty > 70) {
            // To the litter tray
            this.walkTo(KITTEN_TRAY.x + (Math.random() - 0.5) * 0.2, KITTEN_TRAY.y, 0.03, () => { this.state = 'litter'; this.timer = 260; this.lift = 4; this.anim('idle'); });
            return;
        }
        if (kittenBowl.food > 0 && this.hunger > 30) { this.walkTo(KITTEN_BOWL.x + (this.sex === 'boy' ? -0.3 : 0.3), KITTEN_BOWL.y - 0.4, 0.045, () => { this.state = 'eat'; this.timer = 360; this.anim('idle'); }); return; }
        if (this.hunger > 75 && r < 0.3) { this.meow(); this.walkTo(KITTEN_BOWL.x, KITTEN_BOWL.y - 0.5, 0.03); return; }
        // Play: chase the other kitten (it runs off, then a pounce)
        if (o && o.state === 'idle' && r < 0.25) {
            const s = pick(HOME_FREE_SPOTS);
            o.walkTo(s[0], s[1], 0.06, () => { o.state = 'idle'; o.timer = 60; });
            this.walkTo(s[0] - 0.6, s[1], 0.055, () => this.pounce());
            return;
        }
        // Follow the keeper about the house
        if (k && k.room === 'keeperHome' && k.sprite.visible && !k.asleep && r < 0.45) {
            this.walkTo(k.gx + (this.sex === 'boy' ? 0.6 : -0.5), k.gy + 0.5, 0.03, () => {
                this.state = 'idle'; this.timer = 120;
                if (Math.random() < 0.4) this.meow();
            });
            return;
        }
        // Nap together on the rug (more around midday)
        const t = minuteOfDay();
        if (r < (t > 12 * 60 && t < 16 * 60 ? 0.75 : 0.58)) {
            this.walkTo(KITTEN_NAP.x + (this.sex === 'boy' ? 0 : 0.45), KITTEN_NAP.y, 0.02, () => { this.state = 'sleep'; this.timer = 900 + Math.floor(Math.random() * 900); this.anim('sleep'); });
            return;
        }
        const s = pick(HOME_FREE_SPOTS);
        this.walkTo(s[0] + Math.random() * 0.4, s[1], 0.022, () => { this.state = 'idle'; this.timer = 100 + Math.floor(Math.random() * 200); });
    }
    // In the mini bath (the keeper is washing it, kittenBath in updateKittens)
    updateBath() {
        const on = currentRoomKey === 'bathroom';
        this.sprite.setVisible(on); this.tag.setVisible(on);
        if (this.bubble) { this.bubble.setVisible(on); if (--this.bubbleT <= 0) { this.bubble.destroy(); this.bubble = null; } }
        const p = bunnyScreen(KITTEN_TUB.x, KITTEN_TUB.y), f = this.scene.game.loop.frame;
        this.sprite.setPosition(p.x + Math.sin(f / 6) * 1.5, p.y - 8).setDepth(51 + KITTEN_TUB.x + KITTEN_TUB.y + 0.5).setFlipX(false);
        this.tag.setPosition(p.x, p.y - 36);
        if (this.bubble) this.bubble.setPosition(p.x, p.y - 48);
        if (on && f % 20 === 0) {
            const b = this.scene.add.text(p.x + (Math.random() - 0.5) * 30, p.y - 14, pick(['🫧', '·', '🫧']), { fontSize: '10px' }).setOrigin(0.5).setDepth(1300);
            this.scene.tweens.add({ targets: b, y: b.y - 22, alpha: 0, duration: 900, onComplete: () => b.destroy() });
        }
        if (on && f % 150 === 0) this.say(pick(['mew?!', '*splish*', '*not impressed*', 'mrrrp…']), 80);
    }
    pounce() {
        const o = this.other;
        this.state = 'pounce'; this.timer = 50; this.anim('walk');
        this.dirt = Math.min(100, this.dirt + 3); o.dirt = Math.min(100, o.dirt + 2);
        this.scene.tweens.add({ targets: this, lift: 14, duration: 180, yoyo: true, ease: 'Quad.easeOut' });
        this.scene.tweens.add({ targets: this, gx: o.gx - 0.2, duration: 360 });
        if (Math.random() < 0.5) o.say(pick(['mew!', '*squeak*', '!!']), 60);
        // Then a little tussle and both sit
        this.scene.time.delayedCall(420, () => {
            if (this.state !== 'pounce') return;
            this.say(pick(['*wrestle*', '*bat bat*', '*tumble*']), 70);
            this.state = 'idle'; this.timer = 90; o.state = 'idle'; o.timer = 120;
        });
    }
    update() {
        this.hunger = Math.min(100, this.hunger + 0.004);
        this.potty = Math.min(100, this.potty + 0.006);
        this.dirt = Math.min(100, this.dirt + 0.0012);
        if (this.held && updateHeldCat(this)) return;          // in the keeper's arms / on her lap (catmenu.js)
        if (this.state === 'bath') { this.updateBath(); return; }
        const on = currentRoomKey === this.room;
        this.sprite.setVisible(on); this.tag.setVisible(on);
        if (this.bubble) { this.bubble.setVisible(on); if (--this.bubbleT <= 0) { this.bubble.destroy(); this.bubble = null; } }
        // Bedtime while napping on the rug: off to the bed
        if (keeperNight() && this.lift === 0 && this.state !== 'walk') this.decide();
        if (this.state === 'sleep' && !keeperNight() && this.lift > 5) { this.lift = 0; this.gy += 1.2; this.state = 'idle'; this.timer = 30; this.anim('idle'); this.say('*stretch*', 80); }
        if (this.state === 'walk') {
            const dx = this.target.x - this.gx, dy = this.target.y - this.gy, sp = this.speed;
            if (Math.abs(dx) < sp && Math.abs(dy) < sp) {
                this.gx = this.target.x; this.gy = this.target.y;
                this.state = 'idle'; this.timer = 90; this.anim('idle');
                this.sprite.anims.timeScale = 1;
                const f = this.then; this.then = null; if (f) f();
            } else {
                if (this.axis === 'x' && Math.abs(dx) < sp) this.axis = 'y';
                if (this.axis === 'y' && Math.abs(dy) < sp) this.axis = 'x';
                const mx = this.axis === 'x' ? Math.sign(dx) * sp : 0, my = this.axis === 'y' ? Math.sign(dy) * sp : 0;
                this.gx += mx; this.gy += my;
                const sdx = mx - my;
                if (Math.abs(sdx) > 0.0001) this.sprite.setFlipX(sdx < 0);
                this.sprite.anims.timeScale = Phaser.Math.Clamp(sp / 0.022, 0.8, 2.2);
            }
        } else if (this.state === 'eat') {
            if (this.timer % 50 === 0) this.say('*nom nom*', 40);
            this.hunger = Math.max(0, this.hunger - 0.25);
            if (--this.timer <= 0) {
                this.state = 'idle'; this.timer = 60;
                kittenBowl.food = Math.max(0, kittenBowl.food - 1); drawKittenBowl();
                this.say('*licks lips*', 80);
            }
        } else if (this.state === 'litter') {
            // Dig, squat, cover it up
            if (this.timer % 45 === 0 && on) {
                const p = bunnyScreen(this.gx, this.gy);
                const s = this.scene.add.text(p.x + (Math.random() - 0.5) * 16, p.y - 4, '·', { fontSize: '14px', color: '#c8a868' }).setOrigin(0.5).setDepth(1300);
                this.scene.tweens.add({ targets: s, y: s.y - 10, x: s.x + (Math.random() - 0.5) * 14, alpha: 0, duration: 500, onComplete: () => s.destroy() });
            }
            if (this.timer === 200 && on) this.say('*dig dig*', 60);
            if (this.timer === 60 && on) this.say('*scratch scratch*', 60);
            if (--this.timer <= 0) {
                this.potty = 0; this.lift = 0; this.dirt = Math.min(100, this.dirt + 8);
                kittenTray.dirty++; drawKittenTray();
                this.walkTo(KITTEN_TRAY.x - 1.2, KITTEN_TRAY.y - 0.6, 0.04, () => { this.state = 'idle'; this.timer = 60; });
            }
        } else if (this.state !== 'pounce' && --this.timer <= 0) {
            if (this.state === 'sleep' && !keeperNight()) this.anim('idle');
            this.decide();
        }
        if (this.state !== 'sleep' && this.state !== 'walk' && --this.voice <= 0) {
            this.voice = 900 + Math.floor(Math.random() * 1500);
            if (on) this.meow();
        }
        if (this.state === 'sleep' && on && this.scene.game.loop.frame % 240 === 0 && Math.random() < 0.5) this.say('z z', 90);
        // Draw
        const p = bunnyScreen(this.gx, this.gy);
        this.sprite.setPosition(p.x, p.y - this.lift).setDepth(100 + this.gx + this.gy + (this.lift ? 2 : 0));
        this.tag.setPosition(p.x, p.y - this.lift - 30);
        if (this.bubble) this.bubble.setPosition(p.x, p.y - this.lift - 42);
    }
}

// The kittens' names: Mars and KitKat in older games; new games choose them
const KITTEN_NAMES_KEY = 'giveAHomeRehome.kittenNames';
function kittenNames() {
    let n = null;
    try { n = JSON.parse(localStorage.getItem(KITTEN_NAMES_KEY) || 'null'); } catch (e) { n = null; }
    return { boy: (n && n.boy) || 'Mars', girl: (n && n.girl) || 'KitKat' };
}
// Leo's present (story.js): two kittens with the names you chose
function giveKittens(scene, boy, girl, near) {
    try { localStorage.setItem(KITTEN_NAMES_KEY, JSON.stringify({ boy, girl })); } catch (e) { /* ignore */ }
    if (typeof unlocks !== 'undefined') { unlocks.kittens = true; saveUnlocks(); }
    const coats = loadKittenCoats();
    kittens.forEach(k => { k.sprite.destroy(); k.tag.destroy(); });
    kittens = [new Kitten(scene, boy, 'boy', coats.Mars, { x: near.x - 0.3, y: near.y + 0.4 }), new Kitten(scene, girl, 'girl', coats.KitKat, { x: near.x + 0.3, y: near.y + 0.5 })];
    showKittenThings(true);      // their bowl, tray and bath appear now
}

function loadKittenCoats() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KITTEN_KEY)); } catch (e) { /* ignore */ }
    const ok = t => availableCatTypes.includes(t);
    const coats = {
        Mars: d && ok(d.Mars) ? d.Mars : ok('OrangeTabby') ? 'OrangeTabby' : availableCatTypes[0],
        KitKat: d && ok(d.KitKat) ? d.KitKat : ok('ThreeColorFree') ? 'ThreeColorFree' : availableCatTypes[availableCatTypes.length - 1]
    };
    try { localStorage.setItem(KITTEN_KEY, JSON.stringify(coats)); } catch (e) { /* ignore */ }
    return coats;
}

function drawKittenBowl() {
    const g = kittenBowl.g; if (!g) return;
    g.clear();
    const p = bunnyScreen(KITTEN_BOWL.x, KITTEN_BOWL.y);
    // a little mat, the food bowl and the water bowl
    g.fillStyle(0xe87ab8, 0.8); g.fillEllipse(p.x, p.y, 54, 20);
    for (const [dx, fill] of [[-11, kittenBowl.food > 0 ? 0xa86a3a : null], [11, 0x7ac8f0]]) {
        g.fillStyle(0xf4f1ea, 1); g.fillEllipse(p.x + dx, p.y - 2, 18, 9);
        g.lineStyle(1, 0x2e2b27, 0.8); g.strokeEllipse(p.x + dx, p.y - 2, 18, 9);
        if (fill) { g.fillStyle(fill, 1); g.fillEllipse(p.x + dx, p.y - 3, 12, 5); }
    }
}

function drawKittenTray() {
    const g = kittenTray.g; if (!g) return;
    g.clear();
    drawIsoBox(g, KITTEN_TRAY.x, KITTEN_TRAY.y, 0.42, 0.34, 7, { top: 0xe8dcb8, left: 0x5a9ad8, right: 0x4a8ac8 });
    const p = bunnyScreen(KITTEN_TRAY.x, KITTEN_TRAY.y);
    g.fillStyle(0xe8d8a8, 1); g.fillEllipse(p.x, p.y - 7, 34, 12);
    for (let i = 0; i < Math.min(5, kittenTray.dirty * 2); i++) { g.fillStyle(0x8a6a42, 1); g.fillCircle(p.x - 10 + (i * 37 % 20), p.y - 8 + (i * 13 % 5) - 2, 2.5); }
    kittenTray.stink.setVisible(kittens.length > 0 && kittenTray.dirty >= 2);
}

let kittenTubObjs = [];
function drawKittenTub(scene) {
    const g = scene.add.graphics().setDepth(50 + KITTEN_TUB.x + KITTEN_TUB.y);
    drawIsoBox(g, KITTEN_TUB.x, KITTEN_TUB.y, 0.48, 0.36, 10, { top: 0xffffff, left: 0xf2a8c8, right: 0xe890b8 });
    const p = bunnyScreen(KITTEN_TUB.x, KITTEN_TUB.y);
    g.fillStyle(0x8ad0ec, 1); g.fillEllipse(p.x, p.y - 10, 38, 13);
    g.fillStyle(0xffffff, 0.9); g.fillCircle(p.x - 8, p.y - 12, 3); g.fillCircle(p.x + 6, p.y - 11, 2.5); g.fillCircle(p.x + 12, p.y - 13, 2);
    const label = scene.add.text(p.x, p.y + 12, '🐾 Kitten bath', { fontSize: '8px', color: '#ffffff', backgroundColor: '#e87ab8cc', padding: { x: 2, y: 1 } }).setOrigin(0.5, 0).setDepth(5);
    kittenTubObjs = [g, label];
}

// Owner asked: no kitten bowl, litter tray or kitten bath until you have the kittens
function showKittenThings(on) {
    for (const o of [kittenBowl.g, kittenTray.g, ...kittenTubObjs]) if (o) o.setVisible(on);
    if (kittenTray.stink) kittenTray.stink.setVisible(on && kittenTray.dirty >= 2);
}

function createKittens(scene) {
    if (!availableCatTypes.length) return;
    const coats = loadKittenCoats();
    // New games: no kittens until Leo gives them and you name them (story.js)
    const names = kittenNames();
    kittens = (typeof hasUnlock !== 'function' || hasUnlock('kittens')) ? [new Kitten(scene, names.boy, 'boy', coats.Mars, { x: HOME_X0 + 4.5, y: 5.5 }), new Kitten(scene, names.girl, 'girl', coats.KitKat, { x: HOME_X0 + 5, y: 5.8 })] : [];
    kittenBowl.g = scene.add.graphics().setDepth(50 + KITTEN_BOWL.x + KITTEN_BOWL.y - 1);
    kittenBowl.food = 2;
    drawKittenBowl();
    kittenTray.g = scene.add.graphics().setDepth(50 + KITTEN_TRAY.x + KITTEN_TRAY.y - 0.5);
    const tp = bunnyScreen(KITTEN_TRAY.x, KITTEN_TRAY.y);
    kittenTray.stink = scene.add.text(tp.x, tp.y - 14, '〰️', { fontSize: '12px', color: '#7a9a3a' }).setOrigin(0.5, 1).setDepth(1300);
    scene.tweens.add({ targets: kittenTray.stink, y: tp.y - 22, alpha: 0.3, yoyo: true, repeat: -1, duration: 900 });
    drawKittenTray();
    if (ROOMS.bathroom) drawKittenTub(scene);
    showKittenThings(kittens.length > 0);
    // Dirtiness meter (above the needs meters)
    kittenMeter = { g: scene.add.graphics().setScrollFactor(0).setDepth(1001), texts: [] };
    for (let i = 0; i < 3; i++) kittenMeter.texts.push(scene.add.text(0, 0, '', { fontSize: '10px', color: '#ffffff' }).setScrollFactor(0).setDepth(1002));
}

function updateKittens(scene) {
    if (!kittens.length) return;
    kittens.forEach(k => k.update());
    updateKittenCare(scene);
    // Breakfast and dinner: their bowl needs filling (a to-do item)
    const meal = currentMeal(), m = meal && (meal.name === 'Breakfast' || meal.name === 'Dinner') ? meal.name + Math.floor(gameMinutes / 1440) : null;
    const k = keeper;
    if (m && kittenBowl.fedMeal !== m && kittenBowl.food === 0 && typeof tasks !== 'undefined' && !tasks.some(t => t.key === 'kittens')) {
        addTask(scene, { key: 'kittens', room: 'keeperHome', x: KITTEN_BOWL.x + 0.6, y: KITTEN_BOWL.y - 0.2, noJob: true,
            text: `🐟 Feed ${kittens.map(c => c.name).join(' and ')} (house)`, valid: () => kittenBowl.food === 0 });
        if (currentRoomKey === 'keeperHome') kittens.forEach(c => { c.hunger = Math.max(c.hunger, 80); c.meow(); });
    }
    if (kittenBowl.food === 0 && k && k.room === 'keeperHome' && k.sprite.visible && !k.asleep && tasks.some(t => t.key === 'kittens')) {
        const near = Math.abs(k.gx - (KITTEN_BOWL.x + 0.6)) < 0.6 && Math.abs(k.gy - (KITTEN_BOWL.y - 0.2)) < 0.6;
        if (near && k.state !== 'walk') {
            kittenBowl.food = 2; kittenBowl.fedMeal = m; drawKittenBowl();
            const t = tasks.find(o => o.key === 'kittens'); if (t) removeTask(t);
            keeperSay(pick([`Dinner time, ${kittens[0].name} and ${kittens[1].name}! 🐟`, 'Here you go, my babies! 🐟', 'Who\'s hungry? 😻']), 130);
            if (typeof addCoins === 'function') addCoins(scene, 2, k.sprite.x, k.sprite.y - 80);
            kittens.forEach(c => { c.hunger = Math.max(c.hunger, 60); c.state = 'idle'; c.timer = 10 + Math.floor(Math.random() * 40); });
        } else if (!(k.player > 0) && k.state === 'idle' && !k.onArrive && currentRoomKey === 'keeperHome') {
            // On autopilot she does it herself
            k.state = 'walk'; k.axis = 'x'; k.target = { x: KITTEN_BOWL.x + 0.6, y: KITTEN_BOWL.y - 0.2 }; k.onArrive = () => { k.state = 'idle'; k.timer = 60; };
        }
    }
    // Not watching the house: the bowl gets filled anyway after a while
    if (kittenBowl.food === 0 && m && currentRoomKey !== 'keeperHome' && Math.random() < 0.0015) {
        kittenBowl.food = 2; kittenBowl.fedMeal = m; drawKittenBowl();
        const t = tasks.find(o => o.key === 'kittens'); if (t) removeTask(t);
    }
}

// Litter tray to scoop, baths when they're dirty, the dirtiness meter
function updateKittenCare(scene) {
    const k = keeper;
    if (typeof tasks === 'undefined' || !k) return;
    // Scoop the tray (a keeper job: walk to the ❗)
    if (kittenTray.dirty >= 2 && !tasks.some(t => t.key === 'kitLitter'))
        addTask(scene, { key: 'kitLitter', room: 'keeperHome', x: KITTEN_TRAY.x - 0.8, y: KITTEN_TRAY.y, time: 150, emoji: '🧹', frame: 'crouch', puff: '✨', reward: 3,
            text: `🧹 Scoop ${kittens.map(c => c.name).join(' and ')}'s litter tray (house)`, valid: () => kittenTray.dirty > 0,
            done: () => { kittenTray.dirty = 0; drawKittenTray(); } });
    // A bath when they're dirty
    for (const c of kittens) {
        const key = 'kitBath_' + c.name;
        if (c.dirt > 70 && !c.bathPending && c.state !== 'bath') {
            c.bathPending = true;
            addTask(scene, { key, room: 'bathroom', x: KITTEN_TUB.x + 0.8, y: KITTEN_TUB.y, time: 420, emoji: '🧽', frame: 'crouch', puff: '🫧', reward: 3,
                text: `🛁 Give ${c.name} a bath (mini bath, bathroom)`, valid: () => c.dirt > 40,
                done: () => { c.dirt = 0; } });
        }
    }
    // The keeper started washing at the mini bath: the dirtiest kitten is in it
    const washing = k.room === 'bathroom' && k.state === 'job' && Math.abs(k.gx - (KITTEN_TUB.x + 0.8)) < 0.7 && Math.abs(k.gy - KITTEN_TUB.y) < 0.7;
    const inTub = kittens.find(c => c.state === 'bath');
    if (washing && !inTub) {
        const c = kittens.filter(o => o.bathPending && !tasks.some(t => t.key === 'kitBath_' + o.name)).sort((a, b) => b.dirt - a.dirt)[0];
        if (c) { if (c.held) c.held = null; c.state = 'bath'; c.room = 'bathroom'; c.lift = 0; c.anim('idle'); c.say('mew?!', 60); }
    }
    if (inTub && !washing) {
        const c = inTub;
        c.state = 'idle'; c.timer = 60; c.room = 'keeperHome'; c.bathPending = false;
        c.gx = HOUSE_BATH_DOOR.x - 0.8; c.gy = HOUSE_BATH_DOOR.y + 0.8;
        if (c.dirt < 10) {
            c.say('*shake shake* 💦', 120);
            if (currentRoomKey === 'bathroom') keeperSay(pick([`All clean, ${c.name}! ✨`, `So fluffy now, ${c.name}! 🥰`]), 120);
        }
    }
    // On autopilot in the house: scoop the tray
    const litter = tasks.find(t => t.key === 'kitLitter');
    if (litter && !(k.player > 0) && k.room === 'keeperHome' && currentRoomKey === 'keeperHome' && k.state === 'idle' && !k.onArrive && !k.asleep && Math.random() < 0.01) {
        k.state = 'walk'; k.axis = 'x'; k.target = { x: litter.x, y: litter.y }; k.onArrive = () => { k.state = 'idle'; k.timer = 30; };
    }
    // Not watching: it gets done after a while anyway (Leo helps)
    if (currentRoomKey !== 'keeperHome' && currentRoomKey !== 'bathroom') {
        if (kittenTray.dirty >= 2 && Math.random() < 0.0008) { kittenTray.dirty = 0; drawKittenTray(); if (litter) removeTask(litter); }
        for (const c of kittens) if (c.dirt > 90 && Math.random() < 0.0004) {
            c.dirt = 0; c.bathPending = false;
            const t = tasks.find(o => o.key === 'kitBath_' + c.name); if (t) removeTask(t);
            const leo = typeof contactById === 'function' && contactById('partner');
            if (leo) phoneReceive(scene, leo, `Gave ${c.name} a bath! 🛁😹 Not happy about it`);
        }
    }
    drawKittenMeter();
}

function drawKittenMeter() {
    const M = kittenMeter; if (!M) return;
    const g = M.g; g.clear();
    const show = !keeperEditor && keeper;
    M.texts.forEach(t => t.setVisible(!!show));
    if (!show) return;
    const rows = 1 + (typeof partnerActive === 'function' && partnerActive() ? 1 : 0);
    const y = 600 - 8 - rows * 20 - 26;
    g.fillStyle(0x5a3a5a, 0.85); g.fillRoundedRect(6, y - 4, 196, 22, 5);
    const bars = [[`${kittens[0].name}`, kittens[0].dirt], [`${kittens[1].name}`, kittens[1].dirt], ['📦', Math.min(100, kittenTray.dirty * 34)]];
    bars.forEach(([label, v], i) => {
        const x = 10 + i * 66;
        M.texts[i].setText(label).setPosition(x, y);
        const bw = i < 2 ? 22 : 40, bx = x + M.texts[i].width + 3;
        g.fillStyle(0x1e2a36, 1); g.fillRect(bx, y + 3, bw, 8);
        g.fillStyle(v < 40 ? 0x5ac85a : v < 70 ? 0xc8a03a : 0x8a5a2a, 1); g.fillRect(bx, y + 3, Math.max(1, bw * v / 100), 8);
    });
    if (!M.title) M.title = M.g.scene.add.text(198, y - 2, '🧼', { fontSize: '10px' }).setOrigin(1, 0).setScrollFactor(0).setDepth(1002);
    M.title.setPosition(198, y - 2).setVisible(!!show);
}
