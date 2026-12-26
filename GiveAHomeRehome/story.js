// ===========================
// MEETING LEO (later in the game)
// ===========================
// Owner asked: "make it so that you don't meet Leo till later in the game".
// A new player starts single: no boyfriend, the 💕 button is hidden. Days
// played are counted (`story.days`: +1 for every new date, while playing or
// on a later visit). From the 3rd day, 10:00-17:00, a "☕ Pop into Paws Café"
// job appears; when Stella is in the café (or the reception) and you're
// watching, Leo walks in, nearly spills his coffee on her, they get talking
// and swap numbers (hearts). The next morning he's her boyfriend and moves
// into the house (`partnerDesign` saved, `spawnPartner`) and texts her.
// Players who already have a partner are not affected.
// Saved in giveAHomeRehome.story: { days, lastDate, met, metDate, leo }.

const STORY_KEY = 'giveAHomeRehome.story';
const MEET_LEO_DAY = 0;    // days already played before he turns up: owner asked for the first day, in the park
const PROPOSE_AFTER = 7;   // days after meeting, he proposes (owner asked: "after a week")
let story = null, leoMeet = null, meetDesignDone = null;

function loadStory() {
    try { story = JSON.parse(localStorage.getItem(STORY_KEY) || 'null'); } catch (e) { story = null; }
    if (!story || typeof story !== 'object') story = { days: 0, lastDate: null, met: false, metDate: null, leo: null };
}
function saveStory() { try { localStorage.setItem(STORY_KEY, JSON.stringify(story)); } catch (e) { /* ignore */ } }

function createStory(scene) {
    loadStory();
    if (partnerDesign) { story.met = true; story.moved = true; if (!story.metDate) { story.metDate = ymd(today()); saveStory(); } }      // already together (older games)
}

function leoDesignForStory() {
    if (!story.leo) { story.leo = Object.assign(randomPartnerDesign(), { name: 'Leo', sex: keeperDesign && keeperDesign.sex === 'Male' ? 'Female' : 'Male' }); saveStory(); }
    return story.leo;
}

function storyBusy() {
    return (typeof holidayActive === 'function' && holidayActive()) || (typeof worldTrip !== 'undefined' && worldTrip) ||
        (typeof shopTrip !== 'undefined' && shopTrip) || (typeof stellaDrive !== 'undefined' && stellaDrive) ||
        (typeof welcome !== 'undefined' && welcome) || keeperNight();
}

function updateStory(scene) {
    if (!story || !keeperDesign || !keeper) return;
    if (typeof titleOpen !== 'undefined' && titleOpen) return;
    // Count the days played
    const day = ymd(today());
    if (story.lastDate !== day) { if (story.lastDate) story.days++; story.lastDate = day; saveStory(); }
    // No boyfriend button until they've met
    if (partnerButton) partnerButton.setVisible(!!partnerDesign || story.moved);
    updateKittenGift(scene);
    updateProposal(scene);
    if (partnerDesign) return;
    if (keeperDesign.age < 18) return;
    const t = minuteOfDay();
    // Owner: he moves in on the first day: two game hours after the meeting (or the next morning if it was late)
    if (story.met && !story.moved && !keeperNight() && (story.metDate !== day ? t >= 7 * 60 : t >= (story.metAt || 0) + 120) && !leoMeet) { leoMovesIn(scene); return; }
    if (leoMeet) { updateLeoMeet(scene); return; }
    if (story.met || story.days < MEET_LEO_DAY) return;
    if (t < 10 * 60 || t > 17 * 60 || storyBusy()) return;
    // In the café if you own it, else in the park (always open)
    const cafeOpen = false;      // owner asked: you bump into him in the park (on the first day)
    if (typeof addTask === 'function' && !tasks.find(o => o.key === 'leoMeet'))
        addTask(scene, cafeOpen ? { key: 'leoMeet', room: 'cafe', x: CAFE_COUNTER.x, y: CAFE_COUNTER.y + 1, noJob: true, text: '☕ Pop into Paws Café for a coffee', valid: () => !story.met }
            : { key: 'leoMeet', room: 'park', x: PARK_X0 + 6, y: 6, noJob: true, text: '🌳 Go for a walk in the park', valid: () => !story.met });
    const k = keeper, here = k.room === currentRoomKey && currentRoomKey === 'park';     // only in the park (owner saw it happen in the office)
    if (here && !roomTransitioning && k.sprite.visible && !k.asleep) startLeoMeet(scene, currentRoomKey);
}

function startLeoMeet(scene, room) {
    const d = leoDesignForStory();
    makeKeeperTexture(scene, d, 'leoMeetTex');
    const R = ROOMS[room], door = Object.values(R.links)[0];
    const k = keeper;
    const from = { x: door.x + (door.wall === 'left' ? 0.8 : 0), y: door.y + (door.wall === 'back' ? 0.8 : 0) };
    const meet = { x: Phaser.Math.Clamp(k.gx + 1.1, R.x0 + 0.5, R.x0 + R.w - 1), y: k.gy };
    // Owner asked: YOU bump into him. He strolls round the park paths with his
    // coffee (looking at his phone) until you walk Stella into him.
    const P = R.x0;
    const L = new TownPerson(scene, room, [from, { x: P + 3, y: 6 }, { x: P + 12, y: 6, wait: 90 }, { x: P + 8, y: 6 }, { x: P + 8, y: 10, wait: 90 }, { x: P + 8, y: 6 }, { x: P + 3, y: 6, wait: 60 }], { texture: 'leoMeetTex', speed: 0.02, extra: '☕' });
    L.sprite.setScale(keeperScale(d));
    L.name = d.name; L.talkAs = 'partner';
    const tag = scene.add.text(0, 0, '???', { fontSize: '10px', color: '#ffffff', backgroundColor: '#a0406acc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    leoMeet = { L, tag, room, t: 0, arrived: false, meet, wt: 0 };
    leoMeet.arrow = scene.add.text(0, 0, '👇', { fontSize: '18px' }).setOrigin(0.5, 1).setDepth(1441);
    const hint = scene.add.text(400, 190, '👀 Someone with a coffee is walking in the park…\n💥 Walk into them to bump into them!', { fontSize: '14px', color: '#ffffff', backgroundColor: '#e8509aee', padding: { x: 10, y: 6 }, align: 'center', fontStyle: 'bold' })
        .setOrigin(0.5).setScrollFactor(0).setDepth(1965);
    scene.time.delayedCall(6000, () => { if (hint.active) scene.tweens.add({ targets: hint, alpha: 0, duration: 700, onComplete: () => hint.destroy() }); });
    const tk = tasks && tasks.find(o => o.key === 'leoMeet'); if (tk) removeTask(tk);
}

function updateLeoMeet(scene) {
    const M = leoMeet, L = M.L, k = keeper, name = keeperDesign.name;
    const on = currentRoomKey === M.room;
    L.sprite.setVisible(on); M.tag.setVisible(on); if (L.extra) L.extra.setVisible(on); if (L.bubble) L.bubble.setVisible(on);
    // You walked off before it happened: he leaves, try again another time
    if (!on || k.room !== M.room) { if (!story.met) { endLeoMeet(false); return; } if (!on) { endLeoMeet(true); return; } }
    L.update();
    M.tag.setPosition(L.sprite.x, L.sprite.y - KEEPER_H * L.sprite.scaleY - 2);
    if (!M.arrived) {
        if (M.arrow) M.arrow.setVisible(on).setPosition(L.sprite.x, L.sprite.y - KEEPER_H * L.sprite.scaleY - 16 - Math.abs(Math.sin(scene.time.now / 250)) * 6);
        // You walked into him: BUMP! He stops right there
        if (Math.abs(L.gx - k.gx) < 0.6 && Math.abs(L.gy - k.gy) < 0.6 && k.sprite.visible) {
            M.arrived = true; M.t = 0;
            L.path = [{ x: L.gx, y: L.gy, wait: 99999 }, { x: L.gx, y: L.gy + 0.01 }]; L.i = 0; L.wait = 99999;
            k.state = 'idle'; k.target = null; k.onArrive = null;
            if (M.arrow) { M.arrow.destroy(); M.arrow = null; }
            return;
        }
        // Not steering her (autopilot) for a long while: she wanders into him herself
        M.wt++;
        if (!(k.player > 0) && M.wt > 900 && M.wt % 60 === 0) { k.state = 'walk'; k.axis = 'x'; k.target = { x: L.gx, y: L.gy }; k.onArrive = null; }
        return;
    }
    M.t++;
    // Stay facing each other while they chat
    L.face = (k.gx - L.gx) - (k.gy - L.gy) > 0 ? 1 : -1;
    if (k.state === 'idle') { k.timer = Math.max(k.timer, 300); k.face = -L.face; }
    k.talkTimer = Math.max(k.talkTimer || 0, 300);
    const his = () => story.leo.name;
    const script = [
        // He bumps into her! 💥
        [1, () => {
            townSay(L, 'Whoa! 😳 Oops, sorry! I nearly spilled my coffee on you!');
            if (CatSounds.squeak) CatSounds.squeak(1.2, 1, 0.3);
            scene.cameras.main.shake(250, 0.006);
            const mid = { x: (L.sprite.x + k.sprite.x) / 2, y: (L.sprite.y + k.sprite.y) / 2 - 50 };
            const boom = scene.add.text(mid.x, mid.y, '💥', { fontSize: '30px' }).setOrigin(0.5).setDepth(1460);
            scene.tweens.add({ targets: boom, scale: 1.6, alpha: 0, duration: 900, onComplete: () => boom.destroy() });
            k.state = 'jump'; k.timer = 30;
        }],
        [90, () => { keeperSay('Oops! Sorry, I wasn\'t looking! Oh… hello! 😳💗', 150); loveMoment(scene, k.sprite, 5200); }],
        // The game stops and you design him (look + name)
        [150, () => {
            if (story.designed) return;
            meetDesignDone = nd => {
                story.leo = nd; story.designed = true; saveStory();
                const key = 'leoMeetTex_' + Date.now();
                makeKeeperTexture(scene, nd, key);
                L.sprite.setTexture(key, 0).setScale(keeperScale(nd));
                L.name = nd.name;
                freezeGame(false);
            };
            freezeGame(true);
            openKeeperEditor(scene, false, 'meet');
        }],
        [320, () => { townSay(L, `I'm ${his()}, by the way 👋`); M.tag.setText(his()); }],
        [470, () => keeperSay(`Hi ${his()}! I'm ${name} 😊`, 130)],
        [620, () => townSay(L, 'You work at the adoption centre, right? With all the animals? 🐾')],
        [790, () => keeperSay('Yes! I love them all so much 🐱🐶🐰', 140)],
        [950, () => townSay(L, 'That\'s so cool… Would you like to have a coffee with me sometime? ☕😊')],
        [1120, () => { keeperSay('I\'d love that! 💕', 140); storyHearts(scene, k.sprite); loveMoment(scene, k.sprite, 3200); k.state = 'jump'; k.timer = 50; }],
        [1270, () => { townSay(L, 'Here\'s my number! 📱 See you soon, ' + name + '!'); storyHearts(scene, L.sprite); }],
        [1430, () => {
            if (typeof calBanner === 'function') calBanner(scene, `💕 ${name} met ${his()}!`, '#e8509a');
            story.met = true; story.metDate = ymd(today()); story.metAt = minuteOfDay(); story.metDays = story.days; saveStory();
            keeperSay(`${his()} is so nice… 😊💕`, 140);
            const R = ROOMS[M.room], door = Object.values(R.links)[0];
            L.path = [{ x: L.gx, y: L.gy }, { x: door.x + (door.wall === 'left' ? 0.8 : 0), y: door.y + (door.wall === 'back' ? 0.8 : 0) }];
            L.i = 1; L.wait = 0;
            L.once = () => endLeoMeet(true);
        }]
    ];
    for (const [at, fn] of script) if (M.t === at) fn();
}

// Owner asked: when they meet, Stella blushes and the screen turns pink and
// fills with love hearts (stays while the game is frozen for the designer)
function loveMoment(scene, sprite, ms) {
    const objs = [];
    const pink = scene.add.rectangle(400, 300, 800, 600, 0xff8ac8, 1).setScrollFactor(0).setDepth(1430).setAlpha(0);
    objs.push(pink);
    scene.tweens.add({ targets: pink, alpha: 0.32, duration: 500 });
    for (let i = 0; i < 34; i++) {
        const h = scene.add.text(Math.random() * 800, 200 + Math.random() * 520, pick(['💕', '❤️', '💗', '💖', '💓']), { fontSize: (14 + Math.floor(Math.random() * 22)) + 'px' })
            .setOrigin(0.5).setScrollFactor(0).setDepth(1431).setAlpha(0.9);
        objs.push(h);
        scene.tweens.add({ targets: h, y: -40, x: h.x + (Math.random() - 0.5) * 120, angle: (Math.random() - 0.5) * 60, delay: Math.random() * ms * 0.3, duration: 2400 + Math.random() * 2000 });
    }
    // Rosy cheeks that follow her face
    const blush = scene.add.graphics().setDepth(1449);
    objs.push(blush);
    const follow = () => {
        if (!blush.active || !sprite.active) return;
        // frames are 32×72 (+ headroom for tall hats); the cheeks are at x 10 and 22, y 15 (keeper.js)
        const sy = sprite.scaleY, fh = sprite.frame.height, top = sprite.y - fh * sy, x = sprite.x, y = top + (fh - 72 + 15) * sy;
        blush.clear().setVisible(sprite.visible);
        blush.fillStyle(0xff5a8a, 0.8);
        blush.fillEllipse(x - 6 * sy, y, 4.5 * sy, 2.2 * sy);
        blush.fillEllipse(x + 6 * sy, y, 4.5 * sy, 2.2 * sy);
    };
    scene.events.on('postupdate', follow);
    follow();
    scene.time.delayedCall(ms, () => {
        scene.tweens.add({ targets: objs, alpha: 0, duration: 700, onComplete: () => { scene.events.off('postupdate', follow); objs.forEach(o => o.destroy()); } });
    });
}

function storyHearts(scene, sprite) {
    for (let i = 0; i < 5; i++) {
        const h = scene.add.text(sprite.x + (Math.random() - 0.5) * 30, sprite.y - 70, pick(['💕', '❤️', '💗']), { fontSize: '13px' }).setOrigin(0.5).setDepth(1460);
        scene.tweens.add({ targets: h, y: h.y - 40 - Math.random() * 30, alpha: 0, duration: 1500 + i * 150, onComplete: () => h.destroy() });
    }
}

function endLeoMeet(met) {
    const M = leoMeet;
    if (!M) return;
    M.L.sprite.destroy(); if (M.L.extra) M.L.extra.destroy(); if (M.L.bubble) M.L.bubble.destroy(); M.tag.destroy(); if (M.arrow) M.arrow.destroy();
    leoMeet = null;
}

function leoMovesIn(scene) {
    story.moved = true; saveStory();
    partnerDesign = { ...leoDesignForStory() };
    savePartner(partnerDesign);
    spawnPartner(scene, false);
    const name = keeperDesign.name;
    if (typeof calBanner === 'function') calBanner(scene, `💕 ${partnerDesign.name} is ${name}'s ${partnerDesign.sex === 'Female' ? 'girlfriend' : 'boyfriend'} now! They've moved into the house 🏡`, '#e8509a');
    scene.time.delayedCall(2500, () => {
        const c = typeof contactById === 'function' ? contactById('partner') : null;
        if (c) phoneReceive(scene, c, `${minuteOfDay() < 12 * 60 ? 'Good morning' : 'Hi'} ${name}! 😊 I can't believe we live together now 💕 See you upstairs!`);
    });
}

// ---------------------------
// Leo's present: two kittens that you name (new games)
// ---------------------------
// Owner asked: "your boyfriend gives you two cats and you name them". Once
// he's moved in, a "🎁 Leo has a surprise for you (house)" job; when Stella
// is in the house with him (watched), he brings out a box, two kittens pop
// out and the naming panel opens (type a name for the boy and the girl,
// 🎲 for ideas). Saved names: kittens.js giveKittens.
let kittenGift = null, kittenNaming = null;
const KITTEN_NAME_IDEAS = { boy: ['Mars', 'Oreo', 'Milo', 'Leo Jr', 'Tiger', 'Biscuit', 'Pepper', 'Simba', 'Ziggy', 'Toffee'],
    girl: ['KitKat', 'Luna', 'Bella', 'Daisy', 'Cookie', 'Mittens', 'Coco', 'Willow', 'Peaches', 'Bubbles'] };

function updateKittenGift(scene) {
    if (!story || !story.moved || (typeof hasUnlock === 'function' && hasUnlock('kittens')) || !partnerDesign || !partner) return;
    if (kittenNaming) return;
    const k = keeper, name = keeperDesign.name;
    if (keeperNight()) return;
    if (!tasks.find(o => o.key === 'kittenGift')) addTask(scene, { key: 'kittenGift', room: 'keeperHome', x: HOME_X0 + 5, y: 5.2, noJob: true, text: `🎁 ${partnerDesign.name} has a surprise for you (house)`, valid: () => !hasUnlock('kittens') });
    const ready = currentRoomKey === 'keeperHome' && !roomTransitioning && k.room === 'keeperHome' && k.sprite.visible && !k.asleep && partnerWhere() === 'home' && partner.sprite.visible;
    if (!kittenGift) { if (ready) kittenGift = { t: 0 }; return; }
    if (!ready) { kittenGift = null; return; }
    const G = kittenGift, p = partner;
    G.t++;
    p.state = 'idle'; p.timer = Math.max(p.timer || 0, 200);
    if (k.state === 'idle') k.timer = Math.max(k.timer, 300);
    if (G.t === 1) { partnerSay(`${name}! I've got a surprise for you… 🎁`, 160); partnerHold('🎁'); }
    if (G.t === 180) keeperSay('A present?! For me?! 😍', 130);
    if (G.t === 330) {
        partnerHold(null);
        const s = bunnyScreen(p.gx + 0.5, p.gy + 0.4);
        G.box = scene.add.text(s.x, s.y, '🎁', { fontSize: '26px' }).setOrigin(0.5, 1).setDepth(100 + p.gx + p.gy + 1);
        scene.tweens.add({ targets: G.box, angle: { from: -8, to: 8 }, duration: 160, yoyo: true, repeat: 5 });
        partnerSay('Open it! 😄', 100);
    }
    if (G.t === 480) {
        if (G.box) G.box.destroy();
        const s = bunnyScreen(p.gx + 0.5, p.gy + 0.4);
        for (let i = 0; i < 8; i++) {
            const h = scene.add.text(s.x + (Math.random() - 0.5) * 40, s.y - 20, pick(['💕', '✨', '🐾', '💖']), { fontSize: '13px' }).setOrigin(0.5).setDepth(1460);
            scene.tweens.add({ targets: h, y: h.y - 50 - Math.random() * 30, alpha: 0, duration: 1600 + i * 100, onComplete: () => h.destroy() });
        }
        G.peek = scene.add.text(s.x, s.y, '🐱🐱', { fontSize: '20px' }).setOrigin(0.5, 1).setDepth(1300);
        keeperSay('KITTENS!!! 😭💕 Two of them!', 150);
        if (CatSounds.meow) CatSounds.meow(1.4);
    }
    if (G.t === 640) {
        partnerSay('A boy and a girl… they need names! 💕', 150);
        const spot = { x: p.gx + 0.5, y: p.gy + 0.4 };
        openKittenNaming(scene, (boy, girl) => {
            if (G.peek) G.peek.destroy();
            giveKittens(scene, boy, girl, spot);
            const tk = tasks.find(o => o.key === 'kittenGift'); if (tk) removeTask(tk);
            kittenGift = null;
            partnerSay(`${boy} and ${girl}! Perfect names! 💕`, 160);
            scene.time.delayedCall(1500, () => keeperSay(`Welcome home, ${boy} and ${girl}! 🐾`, 150));
            if (typeof calBanner === 'function') calBanner(scene, `🐱 Meet ${boy} and ${girl}, your very own kittens! 🐱`, '#e87ab8');
        });
    }
}

function openKittenNaming(scene, onDone) {
    const objs = [];
    const add = (o, d = 2950) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const names = { boy: '', girl: '' };
    let focus = 'boy';
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.55).setInteractive(), 2940);
    add(scene.add.rectangle(400, 300, 440, 300, 0xfaf4e6).setStrokeStyle(4, 0xe87ab8));
    add(scene.add.text(400, 180, '🐱 Name your kittens! 🐱', { fontSize: '20px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
    add(scene.add.text(400, 208, 'Click a box and type a name', { fontSize: '11px', color: '#6a6a78' }).setOrigin(0.5));
    const boxes = {};
    for (const [who, y, colour, icon] of [['boy', 255, 0x3a7ad8, '♂ Boy'], ['girl', 320, 0xe87ab8, '♀ Girl']]) {
        add(scene.add.text(215, y, `🐱 ${icon}`, { fontSize: '14px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0, 0.5));
        const r = add(scene.add.rectangle(400, y, 190, 34, 0xffffff).setStrokeStyle(2, colour).setInteractive({ useHandCursor: true }));
        const t = add(scene.add.text(400, y, '', { fontSize: '16px', color: '#2e2b27' }).setOrigin(0.5));
        t.noTr = true;
        r.on('pointerdown', () => { focus = who; draw(); });
        const dice = add(scene.add.text(530, y, '🎲', { fontSize: '20px' }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        dice.on('pointerdown', () => { names[who] = pick(KITTEN_NAME_IDEAS[who].filter(n => n !== names[who])); focus = who; draw(); });
        boxes[who] = { r, t, colour };
    }
    const warn = add(scene.add.text(400, 360, '', { fontSize: '11px', color: '#d8443a' }).setOrigin(0.5));
    const done = add(scene.add.text(400, 410, '✓ Done', { fontSize: '16px', color: '#ffffff', backgroundColor: '#3a9a5a', padding: { x: 14, y: 6 }, fontStyle: 'bold' }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    const finish = () => {
        const b = names.boy.trim(), g = names.girl.trim();
        if (!b || !g) { warn.setText('Both kittens need a name! 🐾'); return; }
        if (b.toLowerCase() === g.toLowerCase()) { warn.setText('Give them different names!'); return; }
        window.removeEventListener('keydown', onKey, true);
        objs.forEach(o => o.destroy());
        if (kittenNaming && kittenNaming.blink) kittenNaming.blink.remove();
        kittenNaming = null;
        onDone(b, g);
    };
    done.on('pointerdown', finish);
    const draw = () => {
        for (const who of ['boy', 'girl']) {
            const B = boxes[who], on = focus === who;
            B.r.setStrokeStyle(on ? 4 : 2, B.colour);
            B.t.setText(names[who] + (on && Math.floor(Date.now() / 500) % 2 ? '|' : ''));
        }
    };
    const onKey = e => {
        if (!kittenNaming) return;
        e.preventDefault(); e.stopPropagation();
        if (e.key === 'Enter') { if (focus === 'boy' && names.boy.trim()) { focus = 'girl'; draw(); } else finish(); return; }
        if (e.key === 'Tab') { focus = focus === 'boy' ? 'girl' : 'boy'; draw(); return; }
        if (e.key === 'Backspace') names[focus] = names[focus].slice(0, -1);
        else if (e.key.length === 1 && /[\p{L}\p{N} '\-]/u.test(e.key) && names[focus].length < 12) names[focus] += names[focus] ? e.key : e.key.toUpperCase();
        warn.setText('');
        draw();
    };
    window.addEventListener('keydown', onKey, true);
    kittenNaming = { objs, blink: scene.time.addEvent({ delay: 500, loop: true, callback: () => { if (kittenNaming) draw(); } }) };
    draw();
}

// ---------------------------
// A week after they met, he proposes (owner asked)
// ---------------------------
// From PROPOSE_AFTER days after `story.metDate`, 10:00-21:30, when they're
// both in the house and you're watching: he says he has something to ask,
// kneels with a ring 💍, the screen goes pink with hearts (loveMoment),
// "Will you marry me?" → 💍 Yes!! / 🙈 Not yet (he asks again 3 days
// later). Yes: banner, hearts, +20 🪙 from the family, congratulation texts,
// `story.engaged` (partnerWord() then says Fiancé/Fiancée).
let proposeOpen = null;
// Counted in days played (`story.days` only ever goes up), not calendar dates:
// the calendar jumps back to the real date on every load, which muddled the
// week before the proposal (owner: "proposed not after a week")
function daysSinceMet() {
    if (!story || !story.met) return 0;
    if (story.metDays === undefined) {          // older saves: from the date, at most a week
        const byDate = story.metDate ? Math.round((today() - parseYmd(story.metDate)) / 86400000) : 0;
        story.metDays = story.days - Math.max(0, Math.min(PROPOSE_AFTER, byDate));
        saveStory();
    }
    return story.days - story.metDays;
}
function updateProposal(scene) {
    if (!story.moved || story.engaged || !partnerDesign || typeof partner === 'undefined' || !partner) return;
    if (story.married) return;           // already married
    if (playsBoy()) return;              // a boy proposes himself, when he wants (leomenu.js 💍 Propose)
    if (daysSinceMet() < (story.askAgain || PROPOSE_AFTER)) return;
    const t = minuteOfDay();
    if (t < 10 * 60 || t > 21 * 60 + 30 || storyBusy()) return;
    if (leoAct || proposeOpen || keeperEditor || (typeof gamePaused !== 'undefined' && gamePaused)) return;
    if (currentRoomKey !== 'keeperHome' || typeof together !== 'function' || !together()) return;
    if (partner.state !== 'idle' || partner.job || (typeof homeMeal !== 'undefined' && homeMeal)) return;
    if (Math.random() > 0.01) return;        // not the very second you walk in
    partnerSay(`${keeperDesign.name}… can I ask you something? 💕`, 160);
    leoDo(scene, 'propose');
}

function openProposeChoice(scene, A) {
    const objs = [], add = (o, d = 1903) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const him = partnerDesign.name;
    add(scene.add.rectangle(400, 420, 420, 130, 0xfff0f6, 0.97).setStrokeStyle(3, 0xe8509a), 1902);
    add(scene.add.text(400, 380, `💍 ${him} asked you to marry ${partnerDesign.sex === 'Female' ? 'her' : 'him'}!`, { fontSize: '16px', color: '#a02a6a', fontStyle: 'bold' }).setOrigin(0.5));
    const btn = (x, label, colour, fn) => {
        const b = add(scene.add.text(x, 430, label, { fontSize: '17px', color: '#ffffff', backgroundColor: colour, padding: { x: 14, y: 8 }, fontStyle: 'bold' }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); objs.forEach(o => o.destroy()); proposeOpen = null; fn(); });
    };
    btn(320, '💍 Yes!!', '#e8509a', () => { A.answer = 'yes'; });
    btn(490, '🙈 Not yet', '#8a7a9a', () => { A.answer = 'no'; });
    proposeOpen = objs;
}

function sayYes(scene) {
    const n = keeperDesign.name, him = partnerDesign.name;
    story.engaged = ymd(today()); story.weddingDate = playsBoy() ? null : ymd(addDays(today(), 2)); saveStory();
    if (playsBoy()) scene.time.delayedCall(5000, () => calBanner(scene, `💒 Ready to get married? Click ${him} and choose 💒 Get married today!`, '#e8509a'));
    calBanner(scene, `💍 ${n} and ${him} are engaged! 💍`, '#e8509a');
    loveMoment(scene, keeper.sprite, 4500);
    addCoins(scene, 20, keeper.sprite.x, keeper.sprite.y - 80);
    const texts = [['mum', `${n}!!! Engaged?! I'm crying happy tears 😭💍❤️`], ['gran', `Congratulations my darling! I knew ${him} was the one 👵💕`], ['mia', `OMG OMG OMG!!! 💍😱 I'm SO happy for you!! Can I be your bridesmaid?!`], ['dad', `Congratulations love! Tell ${him} he's very lucky 😊💍`], ['partner', playsBoy() ? 'When shall we get married? You choose! 💒💕' : `Let's get married in two days! 💒 ${addDays(today(), 2).toDateString().slice(0, 10)} at the Wedding Garden by the park 💍💕`]];
    texts.forEach(([id, text], i) => scene.time.delayedCall(4000 + i * 3500, () => { const c = typeof contactById === 'function' && contactById(id); if (c) phoneReceive(scene, c, text); }));
}
