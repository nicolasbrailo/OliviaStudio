// ===========================
// JOBS: LIFEGUARD AT THE BEACH, POLICE OFFICER IN TOWN
// ===========================
// Owner asked (a nine-year-old, so keep it simple): "a beach server where you
// work as a lifeguard, a police station where you work as a police officer,
// and invite friends to help you".
// - Start a shift: click '🛟 Be a lifeguard' at the beach's lifeguard tower or
//   '👮 Be a police officer' at the lockers in the 🚓 Police Station
//   (ROOMS.police, x0 1220, door where the bakery was on the High Street,
//   x 641), or host a 🏖️ / 🚓 game in 🌐 Servers (online.js).
// - On duty she wears a uniform (bedtime.js outfit 'lifeguard' / 'police')
//   and things happen (`incidents`): a swimmer shouting 🆘, a lost child, a
//   jellyfish sting… or a robber 🦹 running away (chase him!), a lost dog, a
//   cat stuck up a tree, a lost tourist, someone at the police desk. Walk
//   up to it (or click it) to help: +4 🪙. The HUD top left shows what needs
//   doing and where. 🛑 End shift stops.
// - Playing online, the host's game makes the incidents and everyone sees
//   the same ones (`dutyWorld` / `applyDutyWorld`); a friend who helps sends
//   it to the host (`onlineAction`), everyone sees "🌐 Bob caught the robber!".

const POLICE_X0 = 1220, FIRE_X0 = 1250, HOSPITAL_X0 = 1280;
const HOSPITAL_SPOTS = [[2.2, 7.2], [3.4, 7.2], [4.6, 7.2], [8.2, 2.6], [10.2, 2.6], [12.0, 2.6], [6.5, 5.5]];   // waiting chairs, beds, the middle
const DUTY = {
    lifeguard: { name: 'Lifeguard', emoji: '🛟', rooms: ['beach'],
        hud: '#d8443a', uniform: { shirt: 0xd8443a, bottoms: 0xd8443a, top: 2, outfit: 1, hat: 1 } },
    police: { name: 'Police officer', emoji: '👮', rooms: ['street', 'park', 'police'],
        hud: '#2a4a8a', uniform: { shirt: 0x2a3a6a, bottoms: 0x1e2440, top: 4, outfit: 0, hat: 1 } },
    firefighter: { name: 'Firefighter', emoji: '🧑‍🚒', rooms: ['street', 'park', 'fireStation'],
        hud: '#c8401a', uniform: { shirt: 0xe8c030, bottoms: 0x2e2e34, top: 9, outfit: 0, hat: 1 } },
    doctor: { name: 'Doctor', emoji: '🩺', rooms: ['hospital', 'park'],
        hud: '#2a8a9a', uniform: { shirt: 0xf8f8f8, bottoms: 0x4a9ac8, top: 8, outfit: 0, hat: 0 } }
};
const DUTY_HOME = { lifeguard: ['beach', 'park'], police: ['police', 'street'], firefighter: ['fireStation', 'park'], doctor: ['hospital', 'park'] };
// kind: [emoji, what it says, where, what she says when she helps, done message]
const INCIDENTS = {
    swimmer: { job: 'lifeguard', emoji: '🏊', say: '🆘 Help! I can\'t swim back!', where: 'water', fix: 'Grab the float! I\'ve got you! 🛟', done: 'rescued a swimmer' },
    lostKid: { job: 'lifeguard', emoji: '🧒', say: '😢 I can\'t find my mum!', where: 'sand', fix: 'Don\'t worry, we\'ll find her! 🤗', done: 'found a lost child\'s mum' },
    sting: { job: 'lifeguard', emoji: '🤕', say: 'Ouch! A jellyfish stung me!', where: 'sand', fix: 'Here\'s a plaster and some cold water 🩹', done: 'helped a jellyfish sting' },
    sunburn: { job: 'lifeguard', emoji: '🥵', say: 'I\'m so sunburnt!', where: 'sand', fix: 'Sun cream and some shade! 🧴⛱️', done: 'helped someone with sunburn' },
    litter: { job: 'lifeguard', emoji: '🥤', say: 'Litter on the beach!', where: 'sand', fix: 'In the bin it goes! 🗑️', done: 'cleaned up the beach' },
    robber: { job: 'police', emoji: '🦹', say: '💰 Stop, thief!', where: 'town', fix: 'Got you! You\'re under arrest! 🚓', done: 'caught a robber', runs: true },
    lostDog: { job: 'police', emoji: '🐕', say: 'Woof? (I\'m lost!)', where: 'park', fix: 'Good boy! Let\'s find your owner 🐕', done: 'found a lost dog' },
    catTree: { job: 'police', emoji: '🐈', say: 'Meow! I\'m stuck up a tree!', where: 'park', fix: 'Come here, kitty! Down you come 🐈', done: 'rescued a cat from a tree', high: true },
    tourist: { job: 'police', emoji: '🧳', say: 'Excuse me, where is the park?', where: 'street', fix: 'The park is just up there! 🌳', done: 'helped a lost tourist' },
    report: { job: 'police', emoji: '🙋', say: 'Someone took my bike! 🚲', where: 'police', fix: 'I\'ll write it down and find it! 📝', done: 'took a report' },
    traffic: { job: 'police', emoji: '🚦', say: 'The traffic lights are broken!', where: 'street', fix: 'I\'ll direct the traffic! ✋🚗', done: 'fixed a traffic jam' },
    binFire: { job: 'firefighter', emoji: '🔥', say: 'Fire! Fire! The bin is on fire!', where: 'street', fix: 'Hose on! Psssshhh! 💦', done: 'put out a fire', hose: true },
    bbqFire: { job: 'firefighter', emoji: '🔥', say: 'Help! My barbecue is on fire!', where: 'park', fix: 'Stand back! Psssshhh! 💦', done: 'put out a barbecue fire', hose: true },
    leafFire: { job: 'firefighter', emoji: '🔥', say: 'The leaves are on fire!', where: 'park', fix: 'Splash! All out! 💦', done: 'put out a leaf fire', hose: true },
    smoke: { job: 'firefighter', emoji: '💨', say: 'I can smell smoke! 😟', where: 'street', fix: 'Just burnt toast! Open a window 🍞🪟', done: 'checked some smoke' },
    kittenUp: { job: 'firefighter', emoji: '🐈', say: 'Meow! Too high! Get the ladder!', where: 'park', fix: 'Up the ladder… got you, kitty! 🪜🐈', done: 'rescued a kitten', high: true },
    duckling: { job: 'firefighter', emoji: '🐥', say: 'Peep! I\'m stuck in a drain!', where: 'street', fix: 'Out you come, little duckling! 🐥', done: 'saved a duckling' },
    brokenArm: { job: 'doctor', emoji: '🤕', say: 'Ouch! I hurt my arm!', where: 'hosp', fix: 'Here\'s a nice cast. It\'ll get better! 🩹', done: 'fixed a poorly arm' },
    fever: { job: 'doctor', emoji: '🤒', say: 'I feel hot and poorly…', where: 'hosp', fix: 'Some medicine and lots of rest 💊🛏️', done: 'helped someone with a fever' },
    cough: { job: 'doctor', emoji: '😷', say: 'Cough! Cough cough!', where: 'hosp', fix: 'A spoon of honey syrup 🍯', done: 'helped a cough' },
    checkup: { job: 'doctor', emoji: '🧒', say: 'Can I have a check-up?', where: 'hosp', fix: 'Your heart sounds great! ❤️🩺', done: 'did a check-up' },
    baby: { job: 'doctor', emoji: '👶', say: 'Is my baby healthy?', where: 'hosp', fix: 'Perfectly healthy and very cute! 👶💕', done: 'checked a baby' },
    splinter: { job: 'doctor', emoji: '😣', say: 'I\'ve got a splinter!', where: 'hosp', fix: 'Got it! All out 🔍', done: 'took out a splinter' },
    swingFall: { job: 'doctor', emoji: '🤕', say: '🚑 I fell off the swing!', where: 'park', fix: 'Let me look… just a bump! 🩹', done: 'helped someone in the park' },
    alarm: { job: 'firefighter', emoji: '🧯', say: 'Check the fire extinguishers!', where: 'fire', fix: 'All full and ready! ✅', done: 'checked the extinguishers' }
};

let duty = null;          // { kind, helped, team, hud, endBtn, nextAt, log }
let incidents = [];       // { id, kind, room, x, y, obj, tag, by }
let incidentId = 0, dutyLog = [], dutyLogSeen = 0, police = null, dutySolved = new Set();

function dutyFloorSpot(kind) {
    const I = INCIDENTS[kind], r = (a, b) => a + Math.random() * (b - a), pickOne = a => a[Math.floor(Math.random() * a.length)];
    if (I.where === 'water') return { room: 'beach', x: r(1002, 1015), y: r(0.6, 1.4) };
    if (I.where === 'sand') return { room: 'beach', x: r(1001.5, 1013), y: r(3.6, 11) };
    if (I.where === 'park') return { room: 'park', x: r(692, 704), y: r(2.5, 11) };
    if (I.where === 'police') return { room: 'police', x: POLICE_X0 + 4 + Math.random(), y: 4.2 };
    if (I.where === 'hosp') { const free = HOSPITAL_SPOTS.filter(s => !incidents.some(i => i.room === 'hospital' && Math.abs(i.x - HOSPITAL_X0 - s[0]) < 0.6 && Math.abs(i.y - s[1]) < 0.6)); const s = pickOne(free.length ? free : HOSPITAL_SPOTS); return { room: 'hospital', x: HOSPITAL_X0 + s[0] + r(-0.2, 0.2), y: s[1] + r(-0.2, 0.2) }; }
    if (I.where === 'fire') return { room: 'fireStation', x: FIRE_X0 + 1 + Math.random() * 1.5, y: r(5.5, 7.5) };
    if (I.where === 'street') return { room: 'street', x: r(641, 654), y: r(1.8, 3.6) };
    const room = Math.random() < 0.5 ? 'street' : 'park';
    return room === 'street' ? { room, x: r(642, 653), y: r(1.8, 3.6) } : { room, x: r(693, 703), y: r(3, 10) };
}

// ---- Start / end a shift
function startDuty(scene, kind, go) {
    if (!DUTY[kind]) return;
    if (duty && duty.kind === kind) return;
    endDuty(scene, true);
    const D = DUTY[kind];
    duty = { kind, helped: 0, team: 0, nextAt: Date.now() + 2500 };
    duty.hud = scene.add.text(10, 528, '', { fontSize: '11px', color: '#ffffff', backgroundColor: D.hud + 'ee', padding: { x: 6, y: 4 }, lineSpacing: 3 })
        .setOrigin(0, 1).setScrollFactor(0).setDepth(1002);
    duty.endBtn = scene.add.text(10, 528, '🛑 End shift', { fontSize: '11px', color: '#ffffff', backgroundColor: '#6a6a78ee', padding: { x: 5, y: 3 } })
        .setOrigin(0, 1).setScrollFactor(0).setDepth(1002).setInteractive({ useHandCursor: true });
    duty.endBtn.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); endDuty(scene); });
    calBanner(scene, `${D.emoji} ${keeperDesign ? keeperDesign.name : 'You'} is a ${D.name.toLowerCase()} now!`, D.hud);
    keeperSay({ lifeguard: 'Lifeguard on duty! Swim between the flags! 🛟', police: 'Police officer on duty! Let\'s keep the town safe! 👮', firefighter: 'Firefighter on duty! Ready with the hose! 🚒', doctor: 'Doctor on duty! Who\'s next? 🩺' }[kind], 160);
    if (go && keeper) {
        const [room, from] = DUTY_HOME[kind];
        if (keeper.room !== room) { keeperEnter(room, from); }
        if (currentRoomKey !== room) goToRoom(scene, room);
    }
}

function endDuty(scene, quiet) {
    if (!duty) return;
    duty.hud.destroy(); duty.endBtn.destroy();
    for (const i of incidents) dropIncident(i);
    incidents = [];
    if (!quiet) keeperSay(`Shift over! I helped ${duty.helped} time${duty.helped === 1 ? '' : 's'} today 😊`, 160);
    duty = null;
}

// ---- Incidents
function spawnIncident(scene, kind, at) {
    const I = INCIDENTS[kind], spot = at || dutyFloorSpot(kind);
    const inc = { id: at && at.id || ++incidentId, kind, room: spot.room, x: spot.x, y: spot.y, t: 0, vx: 0, vy: 0 };
    inc.obj = scene.add.text(0, 0, I.emoji, { fontSize: '24px' }).setOrigin(0.5, 1).setInteractive({ useHandCursor: true });
    inc.tag = scene.add.text(0, 0, I.say, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#fff4a8ee', padding: { x: 3, y: 2 } }).setOrigin(0.5, 1).setDepth(1449);
    inc.obj.on('pointerdown', (p, lx, ly, e) => {
        if (e) e.stopPropagation();
        if (keeper && keeper.room === inc.room) playerWalkTo(scene, inc.x, inc.y);
    });
    if (I.high) {     // a little tree for the cat to be stuck in
        const s = bunnyScreen(inc.x, inc.y);
        inc.tree = scene.add.text(s.x, s.y + 4, '🌳', { fontSize: '58px' }).setOrigin(0.5, 1).setDepth(99 + inc.x + inc.y);
    }
    incidents.push(inc);
    placeIncident(inc);
    return inc;
}

function dropIncident(inc) {
    inc.obj.destroy(); inc.tag.destroy(); if (inc.tree) inc.tree.destroy();
}

function placeIncident(inc) {
    const s = bunnyScreen(inc.x, inc.y), I = INCIDENTS[inc.kind];
    const lift = I.high ? 46 : I.where === 'water' ? -6 : 0, bob = Math.sin(inc.t / 8) * (I.where === 'water' ? 3 : 1.5);
    inc.obj.setPosition(s.x, s.y - lift + bob).setDepth(100 + inc.x + inc.y);
    inc.tag.setPosition(s.x, s.y - lift - 28 + bob).setVisible(Math.floor(inc.t / 90) % 3 !== 2);
}

// She helped (or a friend did): a little scene, coins, gone
function solveIncident(scene, inc, byName) {
    const I = INCIDENTS[inc.kind];
    incidents = incidents.filter(o => o !== inc);
    inc.tag.setText(byName ? `🌐 ${byName}: ${I.fix}` : '🙏 Thank you! ❤️').setBackgroundColor('#c8f0d8ee').setVisible(true);
    const s = bunnyScreen(inc.x, inc.y);
    const heart = scene.add.text(s.x, s.y - 40, '❤️', { fontSize: '16px' }).setOrigin(0.5).setDepth(1450);
    scene.tweens.add({ targets: heart, y: s.y - 80, alpha: 0, duration: 1400, onComplete: () => heart.destroy() });
    if (I.hose) for (let n = 0; n < 8; n++) {
        const d = scene.add.text(s.x - 40 + Math.random() * 20, s.y - 30, '💧', { fontSize: '11px' }).setOrigin(0.5).setDepth(1449);
        scene.tweens.add({ targets: d, x: s.x - 6 + Math.random() * 12, y: s.y - 8, alpha: 0, delay: n * 90, duration: 500, onComplete: () => d.destroy() });
    }
    if (I.hose) inc.obj.setText('💨');
    if (inc.kind === 'robber' && police) police.jail = Math.min(3, police.jail + 1), drawJail();
    scene.tweens.add({ targets: [inc.obj, inc.tag], alpha: 0, delay: 1600, duration: 600, onComplete: () => dropIncident(inc) });
    if (inc.tree) scene.tweens.add({ targets: inc.tree, alpha: 0, delay: 1600, duration: 600 });
    if (duty) duty.team++;
    if (!byName) {
        keeperSay(I.fix, 150);
        if (duty) duty.helped++;
        addCoins(scene, 4, s.x, s.y - 30);
        if (typeof CatSounds !== 'undefined' && CatSounds.ding) CatSounds.ding();
    }
    const who = byName || (keeperDesign ? keeperDesign.name : 'You');
    if (online && online.on && online.host) dutyLog.push({ n: dutyLog.length + 1, who, text: I.done });
    if (byName) calBanner(scene, `🌐 ${byName} ${I.done}!`, '#3a7ad8');
}

function updateDuty(scene) {
    if (!duty || !keeper) return;
    const D = DUTY[duty.kind], k = keeper;
    const client = online && online.on && online.code && !online.host;
    // New things to do (solo or host; a friend's game copies the host's)
    if (!client && Date.now() > duty.nextAt) {
        duty.nextAt = Date.now() + 9000 + Math.random() * 9000;
        const max = 2 + Math.min(3, online && online.on ? online.count : 0);
        if (incidents.length < max) {
            const kinds = Object.keys(INCIDENTS).filter(n => INCIDENTS[n].job === duty.kind);
            spawnIncident(scene, kinds[Math.floor(Math.random() * kinds.length)]);
        }
    }
    for (const inc of incidents.slice()) {
        inc.t++;
        // The robber runs away when she gets close (but he's a bit slower)
        if (INCIDENTS[inc.kind].runs && !client) {
            const R = ROOMS[inc.room], d = k.room === inc.room ? Math.hypot(k.gx - inc.x, k.gy - inc.y) : 99;
            if (inc.t % 40 === 0 || d < 3) {
                if (d < 3) { inc.vx = Math.sign(inc.x - k.gx) * 0.03; inc.vy = Math.sign(inc.y - k.gy) * 0.03; if (Math.abs(inc.x - k.gx) > Math.abs(inc.y - k.gy)) inc.vy = 0; else inc.vx = 0; }
                else if (inc.t % 120 === 0) { inc.vx = (Math.random() - 0.5) * 0.03; inc.vy = 0; }
            }
            inc.x = Phaser.Math.Clamp(inc.x + inc.vx, R.x0 + 0.5, R.x0 + R.w - 1.5);
            inc.y = Phaser.Math.Clamp(inc.y + inc.vy, R.y0 + 1.5, R.y0 + (inc.room === 'street' ? 4 : R.h - 1.5));
            inc.obj.setScale(inc.vx < 0 || inc.vy > 0 ? -1 : 1, 1);
        }
        placeIncident(inc);
        // She's there: help!
        if (k.room === inc.room && k.sprite.visible && Math.abs(k.gx - inc.x) < 0.85 && Math.abs(k.gy - inc.y) < 0.85) {
            if (client) { onlineAction({ t: 'solve', id: inc.id }); inc.mine = true; dutySolved.add(inc.id); }
            solveIncident(scene, inc);
        }
    }
    // The HUD: what needs doing, and where
    const where = r => ({ beach: 'beach', street: 'High Street', park: 'park', police: 'police station', fireStation: 'fire station', hospital: 'hospital' }[r] || r);
    const lines = incidents.slice(0, 4).map(i => `${INCIDENTS[i.kind].emoji} ${INCIDENTS[i.kind].say.replace(/^\W+\s*/, '')} (${where(i.room)})`);
    duty.hud.setText(`${D.emoji} ${D.name} on duty · you helped ${duty.helped}` + (online && online.on && online.count ? ` · team ${duty.team}` : '') +
        '\n' + (lines.length ? lines.join('\n') : '✨ All quiet… keep watch!'));
    duty.endBtn.setPosition(14 + duty.hud.width, 528);
    duty.hud.setVisible(!keeperEditor); duty.endBtn.setVisible(!keeperEditor);
}

// ---- Online: the host's incidents go to everyone
function dutyWorld() {
    if (!duty) return null;
    return { kind: duty.kind, team: duty.team, log: dutyLog.slice(-8),
        inc: incidents.map(i => ({ id: i.id, kind: i.kind, room: i.room, x: Math.round(i.x * 100) / 100, y: Math.round(i.y * 100) / 100 })) };
}
function applyDutyWorld(scene, w) {
    if (!w || !w.kind || !DUTY[w.kind]) return;
    if (!duty || duty.kind !== w.kind) startDuty(scene, w.kind, true);
    duty.team = w.team || 0;
    const ids = new Set((w.inc || []).map(i => i.id));
    for (const inc of incidents.slice()) if (!ids.has(inc.id)) { incidents = incidents.filter(o => o !== inc); if (!inc.mine) dropIncident(inc); }
    for (const i of w.inc || []) {
        if (!INCIDENTS[i.kind] || dutySolved.has(i.id)) continue;
        const have = incidents.find(o => o.id === i.id);
        if (have) { have.x += (i.x - have.x) * 0.5; have.y += (i.y - have.y) * 0.5; }
        else spawnIncident(scene, i.kind, i);
    }
    for (const l of w.log || []) if (l.n > dutyLogSeen) {
        dutyLogSeen = l.n;
        if (l.who !== (keeperDesign && keeperDesign.name)) calBanner(scene, `🌐 ${l.who} ${l.text}!`, '#3a7ad8');
    }
}
// On the host: a friend helped with something
function dutyAction(scene, from, a) {
    if (!a || a.t !== 'solve') return;
    const inc = incidents.find(i => i.id === a.id);
    if (inc) solveIncident(scene, inc, from);
}

// ---- Where you start a shift
function createDutyPosts(scene) {
    const post = (room, x, y, label, kind) => {
        const s = bunnyScreen(x, y);
        const t = scene.add.text(s.x, s.y, label, { fontSize: '12px', color: '#ffffff', backgroundColor: DUTY[kind].hud + 'ee', padding: { x: 5, y: 3 }, fontStyle: 'bold' })
            .setOrigin(0.5, 1).setDepth(1400).setInteractive({ useHandCursor: true });
        t.on('pointerdown', (p, lx, ly, e) => {
            if (e) e.stopPropagation();
            if (duty && duty.kind === kind) { keeperSay('I\'m already on duty! 💪', 100); return; }
            startDuty(scene, kind, true);
        });
        return t;
    };
    post('beach', 1014, 3.2 - 0.01, '🛟 Be a lifeguard', 'lifeguard').setY(bunnyScreen(1014, 3.2).y - 92);
    post('police', POLICE_X0 + 1, 2.2, '👮 Be a police officer', 'police').setY(bunnyScreen(POLICE_X0 + 1, 2.2).y - 80);
    post('hospital', HOSPITAL_X0 + 1.4, 2.0, '🩺 Be a doctor', 'doctor').setY(bunnyScreen(HOSPITAL_X0 + 1.4, 2.0).y - 70);
    post('fireStation', FIRE_X0 + 3.2, 4.6, '🧑‍🚒 Be a firefighter', 'firefighter').setY(bunnyScreen(FIRE_X0 + 3.2, 4.6).y - 20);
}

// ---- The police station (ROOMS.police)
function createPoliceStation(scene) {
    const R = ROOMS.police, X = R.x0;
    const piece = d => scene.add.graphics().setDepth(d);
    const wallQ = (t0, t1, z0, z1, c) => { const a = bunnyScreen(t0, -0.5), b = bunnyScreen(t1, -0.5); const g = piece(12.4); g.fillStyle(c, 1); g.fillPoints([{ x: a.x, y: a.y - z0 }, { x: b.x, y: b.y - z0 }, { x: b.x, y: b.y - z1 }, { x: a.x, y: a.y - z1 }], true); return g; };
    const leftQ = (y0, y1, z0, z1, c) => { const a = bunnyScreen(X - 0.5, y0), b = bunnyScreen(X - 0.5, y1); const g = piece(12.4); g.fillStyle(c, 1); g.fillPoints([{ x: a.x, y: a.y - z0 }, { x: b.x, y: b.y - z0 }, { x: b.x, y: b.y - z1 }, { x: a.x, y: a.y - z1 }], true); return g; };
    // Blue stripe + sign on the back wall
    wallQ(X - 0.5, X + R.w - 0.5, 40, 48, 0x2a4a8a);
    wallQ(X + 4.2, X + 7.4, 56, 74, 0x2a4a8a);
    const sg = bunnyScreen(X + 5.8, -0.5);
    scene.add.text(sg.x, sg.y - 65, '🚓 POLICE', { fontSize: '13px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5).setDepth(12.5);
    // Wanted posters
    for (const [t, e] of [[X + 1.8, '🦹'], [X + 2.8, '🦝']]) { wallQ(t, t + 0.7, 52, 78, 0xf4ecd0); const p = bunnyScreen(t + 0.35, -0.5); scene.add.text(p.x, p.y - 70, 'WANTED\n' + e, { fontSize: '7px', color: '#6a2a1a', align: 'center' }).setOrigin(0.5, 0).setDepth(12.5); }
    // Lockers (left wall, back): where the shift starts
    const lk = piece(50 + X + 0.4 + 1.6);
    for (let i = 0; i < 3; i++) drawIsoBox(lk, X + 0.35, 1.0 + i * 0.6, 0.3, 0.28, 56, { left: 0x5a6a8a, right: 0x4a5a7a, top: 0x6a7a9a });
    // Front desk with a computer and a bell
    const desk = piece(50 + X + 5 + 4.5);
    drawIsoBox(desk, X + 5.2, 4.6, 2.2, 0.4, 22, { left: 0x3a5a9a, right: 0x2a4a8a, top: 0xd8dce4 });
    const dp = bunnyScreen(X + 5.2, 4.6);
    scene.add.text(dp.x - 10, dp.y - 24, '💻', { fontSize: '14px' }).setOrigin(0.5, 1).setDepth(51 + X + 5.2 + 4.7);
    scene.add.text(dp.x + 18, dp.y - 22, '🛎️', { fontSize: '10px' }).setOrigin(0.5, 1).setDepth(51 + X + 5.2 + 4.7);
    // Two cells with bars (right side)
    police = { jail: 0, jailObjs: [], scene };
    for (const cy of [1.2, 3.6]) {
        const g = piece(50 + X + 10 + cy);
        drawIsoBox(g, X + 10.4, cy + 0.8, 1.6, 1.5, 2, { left: 0x8a8a92, right: 0x7a7a82, top: 0x9a9aa2 });
        const a = bunnyScreen(X + 9.5, cy), b = bunnyScreen(X + 9.5, cy + 2);
        g.lineStyle(2, 0x3a3a44, 1);
        for (let i = 0; i <= 8; i++) { const px = a.x + (b.x - a.x) * i / 8, py = a.y + (b.y - a.y) * i / 8; g.lineBetween(px, py, px, py - 58); }
        g.lineBetween(a.x, a.y - 58, b.x, b.y - 58); g.lineBetween(a.x, a.y - 30, b.x, b.y - 30);
        police.cells = (police.cells || []).concat([{ x: X + 10.4, y: cy + 1 }]);
    }
    // Desks with chairs, a coffee machine, a plant
    for (const [x, y] of [[X + 2.6, 6.6], [X + 5.6, 7.2]]) {
        const g = piece(50 + x + y); drawIsoBox(g, x, y, 1.0, 0.5, 18, { left: 0x8a6a4a, right: 0x6a4a34, top: 0xb8946a });
        const p = bunnyScreen(x, y); scene.add.text(p.x, p.y - 20, '🖥️📂', { fontSize: '10px' }).setOrigin(0.5, 1).setDepth(51 + x + y);
    }
    const cm = bunnyScreen(X + 8.6, 0.6); scene.add.text(cm.x, cm.y, '☕', { fontSize: '20px' }).setOrigin(0.5, 1).setDepth(51 + X + 9.2);
    drawTree(scene, X + 0.6, 7.8, 0.45);
    // The sergeant at the desk + an officer
    const P = (path, o) => { const p = new TownPerson(scene, 'police', path, o); town.people.push(p); return p; };
    P([{ x: X + 5.6, y: 5.6 }, { x: X + 5.6, y: 5.62, wait: 900 }, { x: X + 4.6, y: 5.6, wait: 300 }], { speed: 0.008, kind: 7, lines: ['Police station, how can I help? 👮', 'Another busy day! 📋', 'Has anyone seen my donut? 🍩'] });
    P([{ x: X + 3, y: 3 }, { x: X + 8, y: 3, wait: 400 }, { x: X + 8, y: 6, wait: 300 }, { x: X + 3, y: 6, wait: 300 }], { kind: 3, lines: ['On patrol! 🚓', 'All quiet out there 👍'] });
    if (typeof SEATS !== 'undefined') SEATS.police = [[X + 2.6, 7.4, 8, 'chair'], [X + 5.6, 8.0, 8, 'chair']];
}

function drawJail() {
    if (!police) return;
    police.jailObjs.forEach(o => o.destroy()); police.jailObjs = [];
    for (let i = 0; i < police.jail; i++) {
        const c = police.cells[i % 2], s = bunnyScreen(c.x + (i > 1 ? 0.5 : 0), c.y);
        police.jailObjs.push(police.scene.add.text(s.x, s.y, '🦹', { fontSize: '22px' }).setOrigin(0.5, 1).setDepth(49 + c.x + c.y));
    }
}

function updatePoliceStation(scene) {
    if (currentRoomKey !== 'police') return;
    for (const p of town.people) if (p.room === 'police') p.update();
}

// ---- The fire station (ROOMS.fireStation, off the park)
function createFireStation(scene) {
    const R = ROOMS.fireStation, X = R.x0;
    const piece = d => scene.add.graphics().setDepth(d);
    const wallQ = (t0, t1, z0, z1, c) => { const a = bunnyScreen(t0, -0.5), b = bunnyScreen(t1, -0.5); const g = piece(12.4); g.fillStyle(c, 1); g.fillPoints([{ x: a.x, y: a.y - z0 }, { x: b.x, y: b.y - z0 }, { x: b.x, y: b.y - z1 }, { x: a.x, y: a.y - z1 }], true); return g; };
    const leftQ = (y0, y1, z0, z1, c) => { const a = bunnyScreen(X - 0.5, y0), b = bunnyScreen(X - 0.5, y1); const g = piece(12.4); g.fillStyle(c, 1); g.fillPoints([{ x: a.x, y: a.y - z0 }, { x: b.x, y: b.y - z0 }, { x: b.x, y: b.y - z1 }, { x: a.x, y: a.y - z1 }], true); return g; };
    // Red stripe, sign and two big garage doors on the back wall
    wallQ(X - 0.5, X + R.w - 0.5, 44, 52, 0xc8301a);
    for (const t of [X + 4.2, X + 7.6]) {
        wallQ(t, t + 3, 0, 66, 0xb8281a);
        for (let z = 8; z < 66; z += 9) wallQ(t, t + 3, z, z + 1.5, 0x8a1a10);
        wallQ(t + 0.3, t + 2.7, 50, 60, 0xbfe0f4);
    }
    const sg = bunnyScreen(X + 2.4, -0.5);
    scene.add.text(sg.x, sg.y - 70, '🚒 FIRE STATION', { fontSize: '13px', color: '#ffffff', backgroundColor: '#c8301a', padding: { x: 4, y: 1 }, fontStyle: 'bold' }).setOrigin(0.5).setDepth(12.5);
    // The fire engine (red, with a ladder and blue lights)
    const fe = piece(50 + X + 7.4 + 2.6);
    drawIsoBox(fe, X + 7.4, 2.4, 3.0, 1.0, 34, { left: 0xd83a2a, right: 0xb02a1a, top: 0xe85a4a });
    drawIsoBox(fe, X + 5.3, 2.4, 0.8, 1.0, 46, { left: 0xd83a2a, right: 0xb02a1a, top: 0xbfe0f4 });
    const a = bunnyScreen(X + 6.6, 2.4), b = bunnyScreen(X + 9.6, 2.4);
    fe.lineStyle(2, 0xd8d8dc, 1); fe.lineBetween(a.x, a.y - 40, b.x, b.y - 40); fe.lineBetween(a.x, a.y - 44, b.x, b.y - 44);
    for (let i = 0; i <= 10; i++) { const px = a.x + (b.x - a.x) * i / 10, py = a.y + (b.y - a.y) * i / 10; fe.lineBetween(px, py - 40, px, py - 44); }
    for (const [x, y] of [[X + 6.8, 2.2], [X + 9.2, 2.2], [X + 6.3, 3.4], [X + 8.4, 3.4]]) { const p = bunnyScreen(x, y); fe.fillStyle(0x1e1e24, 1); fe.fillEllipse(p.x, p.y + 1, 16, 10); }
    const lt = bunnyScreen(X + 5.3, 2.4);
    fireStation = { lights: [scene.add.circle(lt.x - 6, lt.y - 49, 3, 0x3a7ad8).setDepth(51 + X + 7.4 + 2.6), scene.add.circle(lt.x + 6, lt.y - 52, 3, 0xd83a2a).setDepth(51 + X + 7.4 + 2.6)], t: 0 };
    // Fireman's pole, helmets on hooks (left wall), hose reels, extinguishers
    const pole = bunnyScreen(X + 2.2, 1.4), pg = piece(50 + X + 2.2 + 1.4);
    pg.fillStyle(0xd8d8dc, 1); pg.fillRect(pole.x - 2, pole.y - 120, 4, 120); pg.fillStyle(0x8a8a92, 1); pg.fillEllipse(pole.x, pole.y, 22, 8);
    leftQ(1.0, 4.4, 40, 44, 0x8a6a4a);
    for (let i = 0; i < 4; i++) { const p = bunnyScreen(X - 0.4, 1.4 + i * 0.85); scene.add.text(p.x, p.y - 44, '⛑️', { fontSize: '14px' }).setOrigin(0.5, 0).setDepth(12.6); }
    for (const [x, y] of [[X + 0.6, 6.0], [X + 0.6, 7.0]]) { const p = bunnyScreen(x, y), g = piece(50 + x + y); g.fillStyle(0xc8301a, 1); g.fillEllipse(p.x, p.y - 12, 26, 26); g.fillStyle(0xe8c030, 1); g.fillEllipse(p.x, p.y - 12, 12, 12); }
    for (let i = 0; i < 3; i++) { const p = bunnyScreen(X + 2.4 + i * 0.35, 8.0); scene.add.text(p.x, p.y, '🧯', { fontSize: '16px' }).setOrigin(0.5, 1).setDepth(51 + X + 2.4 + 8); }
    // Kitchen table for the crew + an alarm bell
    const tb = piece(50 + X + 5.6 + 6.4);
    drawIsoBox(tb, X + 5.6, 6.4, 1.4, 0.7, 16, { left: 0x8a6a4a, right: 0x6a4a34, top: 0xb8946a });
    const tp = bunnyScreen(X + 5.6, 6.4); scene.add.text(tp.x, tp.y - 18, '☕🍩', { fontSize: '10px' }).setOrigin(0.5, 1).setDepth(51 + X + 5.6 + 6.5);
    const bell = bunnyScreen(X + 11, -0.5); scene.add.text(bell.x, bell.y - 60, '🔔', { fontSize: '16px' }).setOrigin(0.5).setDepth(12.6);
    // The crew
    const P = (path, o) => { const p = new TownPerson(scene, 'fireStation', path, o); town.people.push(p); return p; };
    P([{ x: X + 9.5, y: 4.4 }, { x: X + 9.5, y: 4.42, wait: 700 }, { x: X + 6.5, y: 4.4, wait: 500 }], { kind: 6, lines: ['Polishing the fire engine! ✨', 'Nee-naw nee-naw! 🚒', 'Safety first! ⛑️'] });
    P([{ x: X + 4.4, y: 7.2 }, { x: X + 4.4, y: 7.22, wait: 900 }, { x: X + 7, y: 7.2, wait: 300 }], { speed: 0.01, kind: 2, lines: ['Who wants a donut? 🍩', 'Ready when the bell rings! 🔔'] });
    if (typeof SEATS !== 'undefined') SEATS.fireStation = [[X + 4.6, 6.4, 8, 'chair'], [X + 6.6, 6.4, 8, 'chair']];
}

let fireStation = null;
function updateFireStation(scene) {
    if (currentRoomKey !== 'fireStation' || !fireStation) return;
    for (const p of town.people) if (p.room === 'fireStation') p.update();
    // The engine's lights flash while someone is on a firefighter shift
    const F = fireStation, on = duty && duty.kind === 'firefighter';
    F.t++;
    F.lights[0].setAlpha(on && Math.floor(F.t / 15) % 2 ? 1 : 0.35);
    F.lights[1].setAlpha(on && !(Math.floor(F.t / 15) % 2) ? 1 : 0.35);
}

// ---- The hospital (ROOMS.hospital, off the park)
let hospital = null;
function createHospital(scene) {
    const R = ROOMS.hospital, X = R.x0;
    const piece = d => scene.add.graphics().setDepth(d);
    const wallQ = (t0, t1, z0, z1, c) => { const a = bunnyScreen(t0, -0.5), b = bunnyScreen(t1, -0.5); const g = piece(12.4); g.fillStyle(c, 1); g.fillPoints([{ x: a.x, y: a.y - z0 }, { x: b.x, y: b.y - z0 }, { x: b.x, y: b.y - z1 }, { x: a.x, y: a.y - z1 }], true); return g; };
    const leftQ = (y0, y1, z0, z1, c) => { const a = bunnyScreen(X - 0.5, y0), b = bunnyScreen(X - 0.5, y1); const g = piece(12.4); g.fillStyle(c, 1); g.fillPoints([{ x: a.x, y: a.y - z0 }, { x: b.x, y: b.y - z0 }, { x: b.x, y: b.y - z1 }, { x: a.x, y: a.y - z1 }], true); return g; };
    // A green stripe, a red cross sign, an X-ray light box
    wallQ(X - 0.5, X + R.w - 0.5, 30, 36, 0x5ab89a);
    leftQ(-0.5, R.h - 0.5, 30, 36, 0x5ab89a);
    const sg = bunnyScreen(X + 4, -0.5);
    scene.add.text(sg.x, sg.y - 66, '🏥 TOWN HOSPITAL', { fontSize: '12px', color: '#ffffff', backgroundColor: '#d8443a', padding: { x: 4, y: 1 }, fontStyle: 'bold' }).setOrigin(0.5).setDepth(12.5);
    wallQ(X + 5.8, X + 6.8, 42, 66, 0xe8f4ff); wallQ(X + 5.9, X + 6.7, 44, 64, 0x2a3a4a);
    const xr = bunnyScreen(X + 6.3, -0.5); scene.add.text(xr.x, xr.y - 54, '🦴', { fontSize: '12px' }).setOrigin(0.5).setDepth(12.5);
    // Three beds with curtains (back right)
    for (const bx of [8.2, 10.2, 12.0]) {
        const g = piece(50 + X + bx + 1.6);
        drawIsoBox(g, X + bx, 1.4, 0.7, 1.1, 12, { left: 0xb8c4cc, right: 0xa0acb4, top: 0xffffff });
        drawIsoBox(g, X + bx, 1.0, 0.6, 0.35, 15, { left: 0xe8eef2, right: 0xd8e0e6, top: 0xffffff });
        drawIsoBox(g, X + bx, 1.7, 0.66, 0.7, 13, { left: 0x7ab8e8, right: 0x6aa8d8, top: 0x8ac8f4 });
        const c = bunnyScreen(X + bx - 0.75, 1.4); g.fillStyle(0xa8e0d0, 0.85); g.fillRect(c.x - 3, c.y - 64, 6, 60);
    }
    const sleepy = bunnyScreen(X + 10.2, 1.2); scene.add.text(sleepy.x, sleepy.y - 22, '😴', { fontSize: '13px' }).setOrigin(0.5, 1).setDepth(51 + X + 10.2 + 1.8);
    // Reception desk, waiting chairs, a medicine cabinet, a plant, a water cooler
    const desk = piece(50 + X + 3 + 3.6);
    drawIsoBox(desk, X + 3.2, 3.6, 2.0, 0.45, 20, { left: 0x5ab89a, right: 0x4aa88a, top: 0xf4f4f4 });
    const dp = bunnyScreen(X + 3.2, 3.6); scene.add.text(dp.x, dp.y - 22, '💻📋', { fontSize: '10px' }).setOrigin(0.5, 1).setDepth(51 + X + 3.2 + 3.7);
    for (const cx of [2.2, 3.4, 4.6]) { const g = piece(50 + X + cx + 7.6); drawIsoBox(g, X + cx, 7.6, 0.5, 0.45, 8, { left: 0x3a7ad8, right: 0x2a6ac8, top: 0x5a9ae8 }); drawIsoBox(g, X + cx, 7.9, 0.5, 0.1, 18, { left: 0x3a7ad8, right: 0x2a6ac8, top: 0x5a9ae8 }); }
    const cab = piece(50 + X + 0.4 + 6);
    drawIsoBox(cab, X + 0.35, 6.0, 0.3, 0.8, 44, { left: 0xf4f4f4, right: 0xe0e0e0, top: 0xffffff });
    const cp = bunnyScreen(X + 0.6, 6.0); scene.add.text(cp.x, cp.y - 40, '💊🩹\n🧴💉', { fontSize: '9px', align: 'center' }).setOrigin(0.5, 0).setDepth(51 + X + 0.6 + 6.1);
    const wc = bunnyScreen(X + 12, 7.6); scene.add.text(wc.x, wc.y, '🚰', { fontSize: '18px' }).setOrigin(0.5, 1).setDepth(51 + X + 12 + 7.6);
    drawTree(scene, X + 12.2, 5.8, 0.4);
    // Staff: a nurse doing her rounds, a receptionist
    const P = (path, o) => { const p = new TownPerson(scene, 'hospital', path, o); town.people.push(p); return p; };
    P([{ x: X + 9.2, y: 3.0 }, { x: X + 11.2, y: 3.0, wait: 500 }, { x: X + 9.2, y: 3.0, wait: 500 }], { speed: 0.012, kind: 4, lines: ['Time for your medicine! 💊', 'How are we feeling today? 😊', 'Rest up! 🛏️'] });
    P([{ x: X + 3.2, y: 2.9 }, { x: X + 3.2, y: 2.92, wait: 900 }, { x: X + 2.4, y: 2.9, wait: 300 }], { speed: 0.008, kind: 9, lines: ['The doctor will see you soon 📋', 'Please take a seat! 🪑'] });
    hospital = { scene };
    if (typeof SEATS !== 'undefined') SEATS.hospital = [[X + 2.2, 7.6, 8, 'chair'], [X + 3.4, 7.6, 8, 'chair'], [X + 4.6, 7.6, 8, 'chair']];
}
function updateHospital(scene) {
    if (currentRoomKey !== 'hospital' || !hospital) return;
    for (const p of town.people) if (p.room === 'hospital') p.update();
}
