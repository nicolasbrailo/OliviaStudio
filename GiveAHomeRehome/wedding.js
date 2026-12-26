// ===========================
// THE WEDDING
// ===========================
// Owner asked: "make a wedding after you get engaged". Two days after the
// proposal (story.js `sayYes` sets `story.weddingDate`; older engaged games
// get one too) it's the wedding day: 09:00-19:00 a banner with
// "💒 Go to the wedding!" and a to-do job. The 💒 Wedding Garden
// (`ROOMS.wedding`, x0 1310, door in the park's left wall y 10, locked until
// you're engaged) has a flower arch, an aisle, chairs with the family
// (Mum, Dad, Grandma, Mia, Jay, Elly: `friendTexture`), a registrar and the
// cake. She wears a white dress / he a suit (bedtime.js outfit 'wedding',
// `weddingClothes`). Walk her down the aisle to him at the arch → the
// registrar asks, he says "I do!", you press 💍 I do!, they kiss, bells,
// confetti, pink hearts (story.js `loveMoment`), banner, +50 🪙 of presents,
// `story.married` (partnerWord(): Husband / Wife), congratulation texts.
// Miss the day and it moves to the next one.

const WEDDING_X0 = 1310;
const WEDDING_ALTAR = { x: WEDDING_X0 + 6.3, y: 2.3 };
let wedding = null;      // { people: [], groom, registrar, state, t, panel }

function weddingClothes(d) {
    return d.sex === 'Female' ? { shirt: 0xfcfaf6, bottoms: 0xfcfaf6, top: 2, outfit: 3, hat: 7 }
        : { shirt: 0x2a2a34, bottoms: 0x2a2a34, top: 8, outfit: 0, hat: 0 };
}
// She's in her wedding dress for the rest of the wedding day once she's arrived
function weddingDressOn(who) {
    return who === 'k' && typeof story !== 'undefined' && story && story.dressDay === ymd(today());
}
// Playing a boy (owner asked): you bump into a girl, and YOU decide when to
// propose (💍 Propose in her menu) and when to get married (💒 Get married today!)
function playsBoy() { return !!(keeperDesign && keeperDesign.sex === 'Male'); }

function isWeddingDay() {
    return story && story.engaged && !story.married && story.weddingDate && ymd(today()) >= story.weddingDate;
}

function createWeddingGarden(scene) {
    const R = ROOMS.wedding, X = R.x0;
    const piece = d => scene.add.graphics().setDepth(d);
    // The aisle: a white runner with petals
    const aisle = piece(1);
    const P = (x, y) => bunnyScreen(x, y);
    aisle.fillStyle(0xfaf6f0, 1); aisle.fillPoints([P(X + 5.9, 2.6), P(X + 6.8, 2.6), P(X + 6.8, R.h - 0.6), P(X + 5.9, R.h - 0.6)], true);
    for (let i = 0; i < 40; i++) { const p = P(X + 5.9 + Math.random() * 0.9, 2.8 + Math.random() * (R.h - 3.6)); aisle.fillStyle([0xf28ab8, 0xffffff, 0xf2c8d8][i % 3], 1); aisle.fillCircle(p.x, p.y, 1.6); }
    // Flower arch at the end of the aisle
    const a = piece(50 + X + 6.3 + 1.4), l = P(X + 5.6, 1.4), r = P(X + 7.0, 1.4);
    a.lineStyle(4, 0xfaf6f0, 1); a.lineBetween(l.x, l.y, l.x, l.y - 70); a.lineBetween(r.x, r.y, r.x, r.y - 70);
    a.beginPath(); a.arc((l.x + r.x) / 2, (l.y + r.y) / 2 - 70, Math.abs(r.x - l.x) / 2, Math.PI, 0); a.strokePath();
    for (let i = 0; i <= 14; i++) {
        const ang = Math.PI + Math.PI * i / 14, cx = (l.x + r.x) / 2 + Math.cos(ang) * Math.abs(r.x - l.x) / 2, cy = (l.y + r.y) / 2 - 70 + Math.sin(ang) * Math.abs(r.x - l.x) / 2;
        a.fillStyle([0xf28ab8, 0xffffff, 0xf2a0c8, 0x8ad08a][i % 4], 1); a.fillCircle(cx, cy, 5);
    }
    for (let z = 0; z < 70; z += 10) for (const s of [l, r]) { a.fillStyle(z % 20 ? 0xf28ab8 : 0x8ad08a, 1); a.fillCircle(s.x, s.y - z, 4); }
    // Chairs either side of the aisle (the guests sit on some)
    const chairs = [];
    for (let row = 0; row < 4; row++) for (const x of [X + 3.4, X + 4.5, X + 8.2, X + 9.3]) {
        const y = 4.4 + row * 1.6, g = piece(50 + x + y);
        drawIsoBox(g, x, y, 0.45, 0.4, 8, { left: 0xf4f0e8, right: 0xe0dcd4, top: 0xffffff });
        drawIsoBox(g, x, y + 0.25, 0.45, 0.08, 20, { left: 0xf4f0e8, right: 0xe0dcd4, top: 0xffffff });
        const b = P(x, y + 0.25); g.fillStyle(0xf28ab8, 1); g.fillCircle(b.x, b.y - 20, 3);
        chairs.push({ x, y });
    }
    // The cake table, flowers, trees
    const ct = piece(50 + X + 11.5 + 2.5);
    drawIsoBox(ct, X + 11.5, 2.5, 1.0, 0.6, 16, { left: 0xf4f0e8, right: 0xe0dcd4, top: 0xffffff });
    const cp = P(X + 11.5, 2.5); scene.add.text(cp.x, cp.y - 14, '🎂', { fontSize: '26px' }).setOrigin(0.5, 1).setDepth(51 + X + 11.5 + 2.6);
    scene.add.text(cp.x + 22, cp.y - 14, '🥂', { fontSize: '13px' }).setOrigin(0.5, 1).setDepth(51 + X + 11.5 + 2.6);
    for (const [x, y] of [[X + 4.8, 2], [X + 8, 2], [X + 1.5, 1.5], [X + 12.4, 6]]) { const p = P(x, y); scene.add.text(p.x, p.y, '💐', { fontSize: '18px' }).setOrigin(0.5, 1).setDepth(50 + x + y); }
    for (const [x, y, s] of [[X + 1, 3.5, 0.6], [X + 13, 9.5, 0.6], [X + 0.8, 9, 0.5], [X + 12.6, 0.8, 0.55]]) drawTree(scene, x, y, s);
    const sign = P(X + 2.4, -0.5);
    scene.add.text(sign.x, sign.y - 56, '💒 Wedding Garden', { fontSize: '12px', color: '#a02a6a', backgroundColor: '#fff0f6ee', padding: { x: 4, y: 2 }, fontStyle: 'bold' }).setOrigin(0.5).setDepth(12.5);
    wedding = { scene, chairs, people: [], state: 'idle', t: 0, bannerDay: null };
}

// The guests, the registrar and the groom (only while it's the wedding day)
function setupCeremony(scene) {
    const W = wedding, X = WEDDING_X0;
    const sit = (tex, c, lines) => {
        const p = new TownPerson(scene, 'wedding', [{ x: c.x, y: c.y - 0.05, wait: 99999, pose: KEEPER_FRAMES.crouch }, { x: c.x, y: c.y - 0.04 }], { speed: 0.001, texture: tex, lines });
        p.face = c.x < X + 6 ? 1 : -1; W.people.push(p); return p;
    };
    const guests = [['mum', '🥹 My baby is getting married!'], ['dad', 'So proud! 😊'], ['gran', 'What a lovely couple! 👵💕'], ['mia', 'Best day ever!! 💖'], ['jay', 'Woo! 🎉'], ['elly', 'Congratulations! 💗']];
    const seats = [0, 1, 2, 3, 6, 7];
    guests.forEach(([id, line], i) => {
        const tex = friendTexture(scene, id);      // Elly: her pink look (meetups.js)
        sit(tex, W.chairs[seats[i]], [line, '💕', 'Aww! 🥰']);
    });
    W.registrar = new TownPerson(scene, 'wedding', [{ x: X + 6.3, y: 1.3, wait: 99999 }, { x: X + 6.3, y: 1.31 }], { speed: 0.001, kind: 1 });
    W.people.push(W.registrar);
    // The groom (or bride) waiting at the arch, dressed up
    const key = 'weddingPartner_' + Date.now();
    makeOutfitTexture(scene, partnerDesign, key, weddingClothes(partnerDesign));
    W.groom = new TownPerson(scene, 'wedding', [{ x: X + 7.1, y: 2.3, wait: 99999 }, { x: X + 7.1, y: 2.31 }], { speed: 0.001, texture: key });
    W.groom.sprite.setScale(keeperScale(partnerDesign));
    W.groom.face = -1; W.groom.name = partnerDesign.name; W.groom.talkAs = 'partner';
    W.people.push(W.groom);
    W.state = 'waiting'; W.t = 0;
}
function clearCeremony() {
    const W = wedding;
    for (const p of W.people) { p.sprite.destroy(); if (p.bubble) p.bubble.destroy(); if (p.extra) p.extra.destroy(); }
    W.people = []; W.groom = null; W.registrar = null; W.state = 'idle';
    if (W.panel) { W.panel.forEach(o => o.destroy()); W.panel = null; }
    const t = typeof tasks !== 'undefined' && tasks.find(o => o.key === 'wedding'); if (t) removeTask(t);
}

function goToWedding(scene) {
    if (!keeper || roomTransitioning) return;
    if (keeper.room !== 'wedding') keeperEnter('wedding', 'park');
    if (currentRoomKey !== 'wedding') goToRoom(scene, 'wedding');
}

function updateWedding(scene) {
    const W = wedding;
    if (!W || !story || !keeper || !keeperDesign) return;
    if (typeof titleOpen !== 'undefined' && titleOpen) return;
    // Engaged in an older version: the wedding is two days later
    if (story.engaged && !story.weddingDate && !playsBoy()) { story.weddingDate = ymd(addDays(parseYmd(story.engaged), 2)); saveStory(); }
    const day = ymd(today()), t = minuteOfDay(), k = keeper;
    const on = (isWeddingDay() || story.married === day) && partnerDesign && t >= 9 * 60 && t < 19 * 60;   // the guests stay for the rest of the day
    // Missed it (late evening): tomorrow then
    if (isWeddingDay() && t >= 19 * 60 && W.state !== 'done' && story.weddingDate <= day) { story.weddingDate = ymd(addDays(today(), 1)); saveStory(); }
    if (!on && W.state !== 'idle' && W.state !== 'done') clearCeremony();
    if (on) {
        if (W.bannerDay !== day && !story.married) {
            W.bannerDay = day;
            const b = scene.add.text(400, 190, `💒 It's ${keeperDesign.name} and ${partnerDesign.name}'s wedding day! 💒\n👉 Click to go to the wedding!`, { fontSize: '16px', color: '#ffffff', backgroundColor: '#e8509aee', padding: { x: 12, y: 8 }, align: 'center', fontStyle: 'bold' })
                .setOrigin(0.5).setScrollFactor(0).setDepth(1965).setInteractive({ useHandCursor: true });
            b.on('pointerdown', () => { b.destroy(); goToWedding(scene); });
            scene.time.delayedCall(9000, () => { if (b.active) scene.tweens.add({ targets: b, alpha: 0, duration: 800, onComplete: () => b.destroy() }); });
        }
        if (!story.married && W.state !== 'ceremony' && W.state !== 'done' && !tasks.find(o => o.key === 'wedding'))
            addTask(scene, { key: 'wedding', room: 'wedding', x: WEDDING_ALTAR.x, y: WEDDING_ALTAR.y, noJob: true, text: '💒 Your wedding! Walk down the aisle (Wedding Garden, park)', valid: () => !story.married });
        if (W.state === 'idle' && !story.married) setupCeremony(scene);
    }
    const here = currentRoomKey === 'wedding';
    for (const p of W.people) {
        p.sprite.setVisible(here); if (p.bubble) p.bubble.setVisible(here);
        if (here) p.update();
    }
    if (!here || W.state === 'idle') return;
    // She arrives: into the dress
    if (k.room === 'wedding' && story.dressDay !== day && W.state === 'waiting') { story.dressDay = day; saveStory(); }
    W.t++;
    if (W.state === 'waiting') {
        if (W.t === 60 && W.groom) townSay(W.groom, `${keeperDesign.name}! You look amazing! 😍`);
        // On autopilot she walks down the aisle herself
        if (!(k.player > 0) && k.room === 'wedding' && k.state !== 'walk' && W.t > 200) { k.state = 'walk'; k.axis = 'x'; k.target = { ...WEDDING_ALTAR }; k.onArrive = null; }
        if (k.room === 'wedding' && k.state !== 'walk' && Math.abs(k.gx - WEDDING_ALTAR.x) < 0.8 && Math.abs(k.gy - WEDDING_ALTAR.y) < 0.8) {
            W.state = 'ceremony'; W.t = 0;
            const tk = tasks.find(o => o.key === 'wedding'); if (tk) removeTask(tk);
        }
        return;
    }
    if (W.state !== 'ceremony') return;
    // Stand still facing each other at the arch
    k.state = 'idle'; k.timer = Math.max(k.timer, 200); k.face = 1; k.sprite.setFlipX(false);
    k.talkTimer = Math.max(k.talkTimer || 0, 300);
    const n = keeperDesign.name, him = partnerDesign.name, G = W.groom, Rg = W.registrar;
    const mid = { x: (k.sprite.x + G.sprite.x) / 2, y: Math.min(k.sprite.y, G.sprite.y) - KEEPER_H * k.sprite.scaleY };
    const script = [
        [1, () => townSay(Rg, 'Welcome, everyone! We are here today for a very happy wedding 💒')],
        [200, () => townSay(Rg, `${him}, do you take ${n} to be your ${keeperDesign.sex === 'Female' ? 'wife' : 'husband'}? 💍`)],
        [380, () => { townSay(G, 'I do! 🥹💍'); storyHearts(scene, G.sprite); }],
        [560, () => townSay(Rg, `And ${n}, do you take ${him} to be your ${partnerDesign.sex === 'Female' ? 'wife' : 'husband'}? 💍`)],
        [640, () => openIDo(scene)],
        [641, () => { if (!W.said) W.t = 640; }],           // waits for you
        [660, () => { keeperSay('I do! 😭💕', 200); storyHearts(scene, k.sprite); }],
        [820, () => townSay(Rg, 'Then I say you are married! 🎉 You may kiss! 💋')],
        [900, () => {
            const pop = (e, x, y, s) => { const h = scene.add.text(x, y, e, { fontSize: s + 'px' }).setOrigin(0.5).setDepth(1449); scene.tweens.add({ targets: h, y: y - 40, alpha: 0, scale: 1.6, duration: 1500, onComplete: () => h.destroy() }); };
            pop('💋', mid.x, mid.y + 6, 16); pop('❤️', mid.x, mid.y - 8, 20);
            k.sprite.setAngle(8); G.sprite.setAngle(-8);
            scene.time.delayedCall(1300, () => { k.sprite.setAngle(0); if (G.sprite.active) G.sprite.setAngle(0); });
            loveMoment(scene, k.sprite, 6000);
            weddingConfetti(scene);
            if (CatSounds.bell) { CatSounds.bell(1, 0); scene.time.delayedCall(400, () => CatSounds.bell(1, 0)); scene.time.delayedCall(800, () => CatSounds.bell(1, 0)); }
        }],
        [960, () => {
            story.married = ymd(today()); saveStory();
            calBanner(scene, `💒 ${n} and ${him} are married! 🎉💕`, '#e8509a');
            addCoins(scene, 50, k.sprite.x, k.sprite.y - 90);
            for (const p of W.people) if (p !== G && p !== Rg) townSay(p, pick(['Hooray!! 🎉', 'Congratulations! 💕', 'Woohoo! 🥳', '*claps* 👏👏']));
            const texts = [['mum', 'What a beautiful wedding! I cried the whole time 😭💕'], ['gran', 'The happiest day! Love you both 👵💐'], ['mia', 'BEST. WEDDING. EVER!!! 💖🎉'], ['elly', `Congratulations ${n}! Have the day off tomorrow… just kidding 😜💗`]];
            texts.forEach(([id, text], i) => scene.time.delayedCall(6000 + i * 4000, () => { const c = typeof contactById === 'function' && contactById(id); if (c) phoneReceive(scene, c, text); }));
        }],
        [1100, () => { townSay(G, `I love you, ${n}! Let's eat cake! 🎂`); W.state = 'done'; }]
    ];
    for (const [at, fn] of script) if (W.t === at) fn();
}

function openIDo(scene) {
    const W = wedding, objs = [], add = (o, d = 1903) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add(scene.add.rectangle(400, 440, 360, 90, 0xfff0f6, 0.97).setStrokeStyle(3, 0xe8509a), 1902);
    add(scene.add.text(400, 415, `What does ${keeperDesign.sex === 'Male' ? 'he' : 'she'} say?`, { fontSize: '13px', color: '#a02a6a', fontStyle: 'bold' }).setOrigin(0.5));
    const b = add(scene.add.text(400, 450, '💍 I do!', { fontSize: '20px', color: '#ffffff', backgroundColor: '#e8509a', padding: { x: 18, y: 8 }, fontStyle: 'bold' }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); objs.forEach(o => o.destroy()); W.panel = null; W.said = true; });
    W.panel = objs;
    // On autopilot she answers by herself
    if (!(keeper.player > 0)) scene.time.delayedCall(2500, () => { if (W.panel) { W.panel.forEach(o => o.destroy()); W.panel = null; W.said = true; } });
}

function weddingConfetti(scene) {
    for (let i = 0; i < 60; i++) {
        const c = scene.add.text(Math.random() * 800, -20 - Math.random() * 200, pick(['🎊', '🎉', '🌸', '💐', '✨', '💕']), { fontSize: (12 + Math.floor(Math.random() * 12)) + 'px' })
            .setOrigin(0.5).setScrollFactor(0).setDepth(1432);
        scene.tweens.add({ targets: c, y: 640, x: c.x + (Math.random() - 0.5) * 120, angle: (Math.random() - 0.5) * 360, delay: Math.random() * 2500, duration: 2600 + Math.random() * 1600, onComplete: () => c.destroy() });
    }
}
