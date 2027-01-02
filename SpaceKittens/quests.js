// ===========================
// 📖 EVERY PLANET HAS ITS OWN STORY
// ===========================
// Owner: "it is kinnda boring if the same stoire happens again in a different
// world dont ya think". Earth keeps the ship pieces, fish shop and cyber city.
//   🍭 candy: naughty jelly beans ran off: CHASE them (they run away from you)
//   ❄️ ice:   frozen penguins: CARRY fire from the camp fire before it goes out
//   🌋 lava:  lost baby dragons: LEAD them to Mum, dodging falling lava
//   🐙 sea:   singing clams: REMEMBER their songs
//   🌙 moon:  floating cheese: JUMP (moon.js), and find the secret cave
// Same frame for all: do STORY.things, then see the helper in town (gives the
// gift), then go to the ship -> portalFilm (crash.js) -> home.
// Saved in store 'hunt': quest [things done], gift. Shared with friends.

const STORIES = {
    candy: {
        icon: '🫘', things: [['crash', 8.5, 5], ['forest', 6, 5], ['forest', 10, 4], ['beach', 7, 3], ['beach', 4.5, 8], ['town', 6, 8]],
        start: 'Who is giggling?', goal: n => `Catch ${n} jelly bean${n > 1 ? 's' : ''}! 🫘`, voice: 'cori',
        hello: 'I am the Jelly Bean Queen! My naughty beans ran away! Catch them, and I will bake you a new engine!',
        gift: ['🎂', 'You caught them all! Here is a cake engine! It runs on sugar!'], broken: 'My engine is squashed! I need a new one. Maybe the Queen in town can help!',
        fly: 'The cake engine works! Bye bye, jelly beans!', party: ['Hee hee, catch me!', 'Sugar party!', 'Wobble wobble!']
    },
    ice: {
        icon: '🐧', things: [['crash', 9, 6.5], ['forest', 5.5, 5], ['forest', 10, 8.4], ['beach', 7, 6.8], ['beach', 4.5, 3.5]],
        start: 'Brrr! It is so cold!', goal: n => torchT > 0 ? `Quick, melt the ice! 🔥 ${Math.ceil(torchT / 60)}` : `${n} frozen penguin${n > 1 ? 's' : ''}! Get fire in town! 🔥`, voice: 'alan',
        hello: 'Brrr! My penguins are frozen in ice! Take fire from my camp fire, and run before it goes out!',
        gift: ['🧣', 'You saved everybody! We knitted a warm scarf for your engine!'], broken: 'My engine is frozen solid! Somebody in town might help!',
        fly: 'The engine is nice and warm! Bye bye, penguins!', party: ['Waddle waddle!', 'Dance party!', 'So warm here!']
    },
    lava: {
        icon: '🐲', things: [['crash', 9.5, 2.5], ['forest', 6, 6], ['forest', 10, 3.8], ['beach', 6.5, 7.5], ['beach', 4.5, 3]],
        start: 'Hot, hot, hot!', goal: n => pals.length ? `Take ${pals.length > 1 ? 'them' : 'it'} to Mum in town! Mind the lava! 🔥` : `Find ${n} baby dragon${n > 1 ? 's' : ''}! 🐲`, voice: 'jenny_dioco',
        hello: 'Oh dear! My baby dragons are lost! Will you lead them back to me? Watch out for falling lava!',
        gift: ['🔥', 'My babies! Thank you! I will light your engine with my best dragon fire!'], broken: 'My engine has no fire! Who has lots of fire? Maybe somebody in town!',
        fly: 'Dragon fire is so fast! Bye bye, dragons!', party: ['Roar! I mean, hooray!', 'Fire dance!', 'Puff puff!']
    },
    sea: {
        icon: '🐚', things: [['crash', 8.5, 6], ['forest', 6, 5.5], ['beach', 7.5, 2]],
        start: 'I am underwater! Is somebody singing?', goal: n => `Sing with ${n} giant clam${n > 1 ? 's' : ''}! 🎵`, voice: 'hfc_female',
        hello: 'Hello! I am Octavia Octopus! Giant clams love music. Sing their songs, and they will give you pearls!',
        gift: ['🫧', 'Three pearls! Now I can blow you a super bubble. It will lift your ship right up!'], broken: 'My ship is too heavy to float! Maybe somebody in town can help!',
        fly: 'The super bubble works! Bye bye, Octavia!', party: ['Eight legs, lots of dancing!', 'Bubble party!', 'La la la!']
    },
    moon: {
        icon: '🧀', things: [['crash', 8.5, 5.5], ['forest', 9.8, 4.6], ['beach', 6.5, 2.8], ['cave', 3, 2.5], ['cave', 7.5, 5]],
        start: 'Wheee, I am so light here!', goal: n => hunt.quest.includes(3) || hunt.quest.includes(4) || n > 2 ? `Jump for ${n} cheese${n > 1 ? 's' : ''}! 🧀` : 'Jump into the big crater! 🌑', voice: 'danny',
        hello: 'Squeak! We moon mice make rocket fuel out of cheese! Jump up and get it! Some is in our secret cave, under the big crater!',
        gift: ['⛽', 'Squeak! Cheese fuel, extra stinky! Your ship will love it!'], broken: 'My ship has no fuel! I smell cheese... Maybe somebody in town knows more!',
        fly: 'Cheese power! Bye bye, moon mice!', party: ['Squeak squeak!', 'Cheese party!', 'Boing!']
    }
};
const STORY = STORIES[planetKey] || null, HELPER_AT = { x: 5.5, y: 3.8 }, FIRE_AT = { x: 6, y: 8 }, TORCH = 60 * (BIG ? 55 : 28);
const questThings = [], blobs = [];
let helper = null, torchT = 0, torch = null, fireG = null, pals = [], questBuddies = null, lastGoal = '';

function questLeft() { return STORY.things.length - hunt.quest.length; }
function questGoal() {
    return player.room === 'home' ? 'You are home! 💜' : player.room === 'upstairs' ? 'Upstairs! 🛏️' : player.room === 'house' ? 'Your house! Drag things! 🏠'
        : hunt.gift ? 'Fly home! Go to your ship! 🚀' : questLeft() === 0 ? 'Go to town for your present! 🎁' : STORY.goal(questLeft());
}

// --- drawing (0,0 = the feet) ------------------------------------------------

function drawBuddy(g, kind, n = 0) {
    g.fillStyle(0x000000, 0.25).fillEllipse(0, 0, 40, 14);
    const eyes = (y, dx = 7, r = 5) => g.fillStyle(0xffffff, 1).fillCircle(-dx, y, r).fillCircle(dx, y, r).fillStyle(0x17132e, 1).fillCircle(-dx + 1, y, r * 0.55).fillCircle(dx + 1, y, r * 0.55);
    if (kind === 'candy') {
        const c = [0xff5d7a, 0x6fd66a, 0xffd23f, 0x7cc4ff, 0xc79bff, 0xff9a4a][n % 6];
        g.lineStyle(4, 0x5a3a3a, 1).lineBetween(-7, -8, -9, 0).lineBetween(7, -8, 9, 0);
        g.fillStyle(c, 1).fillEllipse(0, -26, 34, 42).fillStyle(0xffffff, 0.55).fillEllipse(-8, -37, 8, 12);
        eyes(-28); g.lineStyle(2, 0x5a2a3a, 1).beginPath().arc(0, -20, 6, 0.2, Math.PI - 0.2).strokePath();
    } else if (kind === 'ice') {
        g.fillStyle(0xff9a3a, 1).fillEllipse(-8, -2, 13, 7).fillEllipse(8, -2, 13, 7);
        g.fillStyle(0x2a3350, 1).fillEllipse(0, -27, 36, 48).fillEllipse(-19, -24, 9, 24).fillEllipse(19, -24, 9, 24);
        g.fillStyle(0xffffff, 1).fillEllipse(0, -20, 24, 34).fillEllipse(0, -38, 25, 16);
        eyes(-39, 6, 4); g.fillStyle(0xff9a3a, 1).fillTriangle(-5, -35, 5, -35, 0, -28);
    } else if (kind === 'lava') {
        g.fillStyle(0xffb13a, 1).fillTriangle(-14, -24, -36, -46, -30, -18).fillTriangle(14, -24, 36, -46, 30, -18);
        g.fillStyle(0xe2503a, 1).fillEllipse(0, -18, 34, 34).fillEllipse(0, -40, 32, 27).fillEllipse(-9, -3, 12, 8).fillEllipse(9, -3, 12, 8);
        g.fillStyle(0xffd88a, 1).fillEllipse(0, -14, 20, 23).fillTriangle(-13, -50, -6, -52, -13, -63).fillTriangle(13, -50, 6, -52, 13, -63);
        eyes(-43); g.fillStyle(0x7a1f1f, 1).fillCircle(-3, -33, 1.5).fillCircle(3, -33, 1.5);
    } else if (kind === 'sea') {
        for (let i = -3; i <= 3; i++) g.fillStyle(i % 2 ? 0xb55ad6 : 0xc97ae6, 1).fillEllipse(i * 8, -7 - Math.abs(i % 2) * 2, 10, 22);
        g.fillStyle(0xc97ae6, 1).fillEllipse(0, -33, 42, 46).fillStyle(0xe6b0f7, 1).fillCircle(-12, -48, 4).fillCircle(9, -52, 3);
        eyes(-33, 8, 6); g.lineStyle(2, 0x5a2a7a, 1).beginPath().arc(0, -24, 7, 0.2, Math.PI - 0.2).strokePath();
    } else {
        g.lineStyle(3, 0xff9ecb, 1).beginPath().arc(20, -10, 9, Math.PI, 0.4, true).strokePath();
        g.fillStyle(0xd5d9e6, 1).fillEllipse(0, -15, 30, 30).fillCircle(-14, -42, 11).fillCircle(14, -42, 11).fillEllipse(0, -32, 30, 25);
        g.fillStyle(0xffb8d6, 1).fillCircle(-14, -42, 6).fillCircle(14, -42, 6).fillCircle(0, -26, 3);
        eyes(-34, 6, 4);
    }
}
function drawClam(g, open) {
    g.fillStyle(0x000000, 0.25).fillEllipse(0, 0, 84, 26);
    g.fillStyle(0xe58fb0, 1).fillEllipse(0, -12, 78, 30);
    g.fillStyle(0x7a3a5a, 1).fillEllipse(0, -18, 66, open ? 26 : 10);
    if (open) g.fillStyle(0xfdf6ff, 1).fillCircle(0, -22, 11).fillStyle(0xffffff, 1).fillCircle(-4, -26, 3);
    const y = open ? -44 : -24;
    for (let i = -3; i <= 3; i++) g.fillStyle(i % 2 ? 0xffc0d6 : 0xf7a5c3, 1).fillEllipse(i * 10.5, y - 3 + Math.abs(i) * 2, 15, 30 - Math.abs(i) * 4);
}
function drawIceCube(g) {
    g.fillStyle(0xbfeaff, 0.55).fillPoints([{ x: -28, y: -8 }, { x: 0, y: 6 }, { x: 28, y: -8 }, { x: 28, y: -60 }, { x: 0, y: -72 }, { x: -28, y: -60 }], true);
    g.lineStyle(3, 0xffffff, 0.9).lineBetween(-28, -60, 0, -48).lineBetween(28, -60, 0, -48).lineBetween(0, -48, 0, 6).lineBetween(-20, -42, -20, -22);
}

// --- setting up --------------------------------------------------------------

function createQuests(scene) {
    if (!STORY) return;
    STORY.things.forEach(([room, x, y], i) => { if (!hunt.quest.includes(i)) makeQuestThing(scene, room, x, y, i); });
    helper = cityThing(scene, { room: 'town', ...HELPER_AT }, 90, 110, { name: 'helper', voice: { v: STORY.voice, rate: 1.08 }, told: false });
    const g = scene.add.graphics();
    drawBuddy(g, planetKey, 0);
    if (planetKey === 'candy') g.fillStyle(0xffd23f, 1).fillPoints([[-13, -44], [-15, -58], [-7, -51], [0, -61], [7, -51], [15, -58], [13, -44]].map(([x, y]) => ({ x, y })), true);
    if (planetKey === 'ice') g.fillStyle(0xe0453a, 1).fillEllipse(0, -51, 27, 11).fillTriangle(-11, -52, 11, -52, 3, -68).fillStyle(0xffffff, 1).fillCircle(3, -68, 5);
    if (planetKey === 'sea') g.fillStyle(0xff8fc8, 1).fillTriangle(8, -56, 24, -68, 24, -48).fillTriangle(8, -56, -8, -68, -8, -48).fillStyle(0xffe066, 1).fillCircle(8, -57, 4);
    if (planetKey === 'moon') g.fillStyle(0xbfeaff, 0.3).fillCircle(0, -36, 30).lineStyle(2, 0xffffff, 0.9).strokeCircle(0, -36, 30);
    helper.sprite.add(g.setScale(planetKey === 'lava' ? 2.3 : 1.7));
    clickToWalk(helper, 80, 110, 0.9, 0.9);
    scene.tweens.add({ targets: g, scaleY: g.scaleY * 0.95, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.inOut' });
    if (planetKey === 'ice') {
        fireG = cityThing(scene, { room: 'town', ...FIRE_AT }, 60, 60, {});
        const w = scene.add.graphics();
        w.lineStyle(9, 0x7a4a2c, 1).lineBetween(-22, 2, 18, -8).lineBetween(22, 2, -18, -8);
        const f = scene.add.text(0, -6, '🔥', { fontSize: '46px' }).setOrigin(0.5, 0.85);
        fireG.sprite.add([w, f]);
        clickToWalk(fireG, 60, 60, 0.5, 0.5);
        scene.tweens.add({ targets: f, scaleY: 1.15, yoyo: true, repeat: -1, duration: 260 });
        torch = scene.add.text(0, 0, '🔥', { fontSize: '34px' }).setOrigin(0.5, 1).setDepth(1440).setVisible(false);
    }
}

function makeQuestThing(scene, room, x, y, i) {
    const T = cityThing(scene, { room, x, y }, 64, 70, { i, name: 'quest' + i, voice: { v: ['amy', 'danny', 'lessac', 'sam', 'kristin', 'ryan'][i], rate: 1.35 }, home: { x, y }, t: i * 20, tired: 0, path: [] });
    const g = T.g = scene.add.graphics();
    if (planetKey === 'sea') drawClam(g, false);
    else if (planetKey === 'moon') {
        T.sprite.add(scene.add.ellipse(0, 0, 36, 13, 0x000000, 0.3));
        g.fillStyle(0xffd23f, 1).fillPoints([{ x: -24, y: 8 }, { x: 22, y: 14 }, { x: 22, y: -8 }, { x: -24, y: -2 }], true).fillStyle(0xffe98a, 1).fillTriangle(-24, -2, 22, -8, 10, -24);
        g.fillStyle(0xe0a81f, 1).fillCircle(-8, 3, 4).fillCircle(9, 5, 5).fillCircle(8, -14, 3);
        g.y = -CHEESE_UP;
        scene.tweens.add({ targets: g, y: -CHEESE_UP - 10, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.inOut' });
    } else drawBuddy(g, planetKey, i);
    T.sprite.add(g);
    if (planetKey === 'ice') { T.cube = scene.add.graphics(); drawIceCube(T.cube); T.sprite.add(T.cube); }
    clickToWalk(T, 64, 70);
    questThings.push(T);
}

// A thing is done. mine = by you (else a friend did it: online.js)
function questDone(scene, i, mine) {
    const T = questThings.find(q => q.i === i);
    if (!hunt.quest.includes(i)) hunt.quest.push(i);
    saveHunt();
    if (T) {
        questThings.splice(questThings.indexOf(T), 1);
        pals = pals.filter(p => p !== T);
        scene.tweens.killTweensOf(T.g);
        if (T.cube) scene.tweens.add({ targets: T.cube, alpha: 0, scaleY: 0.1, duration: 600 });
        if (planetKey === 'sea') { T.g.clear(); drawClam(T.g, true); }
        scene.tweens.add({ targets: T.sprite, scale: 1.35, duration: 250, yoyo: true });
        scene.tweens.add({ targets: T.sprite, alpha: 0, delay: 2400, duration: 500, onComplete: () => { if (T.bubble) T.bubble.destroy(); T.bubble = null; T.sprite.destroy(); } });
    }
    if (mine) {
        addStars(1, player.sprite.x, player.sprite.y - 70);
        Sounds.cheer();
        if (T && planetKey !== 'moon' && planetKey !== 'sea') say(T, { candy: ['You got me! Hee hee!', 'Oh, jellybeans!', 'You are fast!'], ice: ['Thank you! I was so cold!', 'Warm at last!', 'My feet are back!'], lava: ['Mummy!', 'I missed you!', 'Roar!'] }[planetKey][i % 3], 2200);
        else say(player, planetKey === 'moon' ? 'Got it! Yum, moon cheese!' : 'A shiny pearl!', 2200);
    }
    showGoal();
}

// --- every frame ---------------------------------------------------------------

function updateQuests(scene) {
    if (!STORY) return;
    updateBubble(helper);
    for (const T of questThings) updateBubble(T);
    const goal = questGoal();
    if (goal !== lastGoal) { lastGoal = goal; showGoal(); }
    const me = player.idle < AUTOPILOT_AFTER, far = T => Math.hypot(T.gx - player.gx, T.gy - player.gy);

    if (player.room === 'town' && me) {
        const near = far(helper) < 1.7;
        if (near && !helper.told) {
            if (questLeft() === 0 && !hunt.gift) {
                hunt.gift = true; saveHunt(); showGoal(); Sounds.cheer(); addStars(3, helper.sprite.x, helper.sprite.y - 130);
                const t = scene.add.text(helper.sprite.x, helper.sprite.y - 90, STORY.gift[0], { fontSize: '48px' }).setOrigin(0.5).setDepth(1455);
                scene.tweens.add({ targets: t, x: player.sprite.x, y: player.sprite.y - 30, scale: 0.5, delay: 900, duration: 900, onComplete: () => t.destroy() });
                say(helper, STORY.gift[1], 6000);
            } else say(helper, hunt.gift ? 'Go to your ship! Have a good trip!' : STORY.hello, 7000);
        }
        helper.told = near;
    }
    if (planetKey === 'ice') updateTorch(scene, me, far);
    if (planetKey === 'lava') updateDragons(scene, me, far);
    for (const T of [...questThings]) if (T.room === player.room) {
        T.t++;
        const d = far(T);
        if (planetKey === 'candy') runBean(scene, T, d, me);
        else if (planetKey === 'ice') { if (torchT > 0 && d < 1) questDone(scene, T.i, true); else if (d < 1 && me && T.t > 200) { T.t = 0; say(T, 'B-b-brrr! F-f-fire!', 2000); } }
        else if (planetKey === 'sea') { if (d < 1.1 && me && !T.near) { T.near = true; openSong(scene, T); return; } if (d > 1.6) T.near = false; }
        else if (planetKey === 'moon') { if (player.z > CHEESE_UP - 45 && d < 1.2) questDone(scene, T.i, true); else if (d < 1 && player.z < 20 && me && T.t > 400) { T.t = 0; say(player, 'It is up there! I must jump!', 2000); } }
    }
}

// 🍭 Jelly beans run off, then get out of breath
function runBean(scene, T, d, me) {
    const R = ROOMS[T.room];
    if (d < 0.75 && me) { questDone(scene, T.i, true); return; }
    let hop = false;
    if (T.tired > 0) T.tired--;
    else if (d < 3.2 && me) {
        if (!T.run) { T.run = 1; say(T, ['Hee hee! Catch me!', 'Too slow!', 'Wheee!'][T.i % 3], 1400); }
        if (++T.run > 170) { T.run = 0; T.tired = 130; showBubble(T, '*puff puff*', 1800); }
        const free = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => ({ x: T.gx + x * 0.05, y: T.gy + y * 0.05 }))
            .filter(p => p.x > R.x0 + 0.5 && p.x < R.x0 + R.w - 0.5 && p.y > R.y0 + 0.5 && p.y < R.y0 + R.h - 0.5)
            .sort((a, b) => Math.hypot(b.x - player.gx, b.y - player.gy) - Math.hypot(a.x - player.gx, a.y - player.gy))[0];
        T.gx = free.x; T.gy = free.y; hop = true;
    } else T.run = 0;
    const w = gridToWorld(T.gx, T.gy);
    T.sprite.setPosition(w.x, w.y - (hop ? Math.abs(Math.sin(T.t * 0.3)) * 14 : 0)).setDepth(100 + T.gx - R.x0 + T.gy - R.y0);
}

// ❄️ Fire from the camp fire, for a little while
function updateTorch(scene, me, far) {
    if (player.room === 'town' && me && far(fireG) < 1.1 && torchT < TORCH - 120 && questLeft() > 0) {
        if (torchT <= 0) say(player, 'Fire! Now I must be quick!', 2200);
        torchT = TORCH; Sounds.beam();
    }
    if (torchT > 0 && --torchT === 0) { Sounds.rustle(); say(player, 'Oh no, it went out! I need more fire!', 2600); }
    torch.setVisible(torchT > 0);
    if (torchT > 0) torch.setPosition(player.sprite.x + (player.sprite.flipX ? -30 : 30), player.sprite.y - 14).setScale(0.5 + 0.7 * torchT / TORCH, (0.5 + 0.7 * torchT / TORCH) * (1 + Math.sin(torchT * 0.4) * 0.1));
}

// 🌋 Baby dragons walk behind you in a line; lava falls where you are
function updateDragons(scene, me, far) {
    for (const T of questThings) if (T.room === player.room && !pals.includes(T) && me && !(T.scared > 0) && far(T) < 0.95) { pals.push(T); Sounds.meow(1.6); say(T, ['Are you my mummy?', 'I will come with you!', 'Wait for me!'][T.i % 3], 1800); }
    let lead = player;
    for (const T of pals) {
        const R = ROOMS[player.room];
        if (T.room !== player.room) { T.room = player.room; T.gx = player.gx; T.gy = player.gy; }
        const dx = lead.gx - T.gx, dy = lead.gy - T.gy;
        if (Math.hypot(dx, dy) > 0.9) { if (Math.abs(dx) > Math.abs(dy)) T.gx += Math.sign(dx) * 0.06 * WALK; else T.gy += Math.sign(dy) * 0.06 * WALK; }
        const w = gridToWorld(T.gx, T.gy);
        T.sprite.setPosition(w.x, w.y - Math.abs(Math.sin(T.t * 0.2)) * 6).setDepth(100 + T.gx - R.x0 + T.gy - R.y0);
        lead = T;
    }
    for (const T of questThings) if (T.scared > 0) T.scared--;
    if (pals.length && player.room === 'town' && far(helper) < 2) { for (const T of [...pals]) questDone(scene, T.i, true); return; }
    updateDragons.t = (updateDragons.t || 0) + 1;
    if (pals.length && updateDragons.t % 190 === 0) {
        const b = { room: player.room, gx: player.gx, gy: player.gy, t: 0, sh: scene.add.ellipse(0, 0, 70, 34, 0xff3a1a, 0.4).setDepth(98), ball: scene.add.text(0, 0, '☄️', { fontSize: '44px' }).setOrigin(0.5).setAngle(-45).setDepth(1445) };
        blobs.push(b);
    }
    for (const b of [...blobs]) {
        const p = gridToWorld(b.gx, b.gy), k = ++b.t / 95;
        b.sh.setPosition(p.x, p.y).setScale(0.4 + k * 0.8); b.ball.setPosition(p.x, p.y - 20 - (1 - k) * 520);
        if (k < 1 && b.room === player.room) continue;
        b.sh.destroy(); b.ball.destroy(); blobs.splice(blobs.indexOf(b), 1);
        if (b.room !== player.room) continue;
        Sounds.bonk(); floatText(scene, p.x, p.y - 20, '💥');
        if (Math.hypot(b.gx - player.gx, b.gy - player.gy) > 0.9 || !pals.length) continue;
        say(player, 'Ouch, hot! The baby dragons ran away!', 2600);
        for (const T of pals) {
            const [room, x, y] = STORY.things[T.i], R = ROOMS[room], w = gridToWorld(R.x0 + x, R.y0 + y);
            Object.assign(T, { room, gx: R.x0 + x, gy: R.y0 + y, scared: 120 });
            T.sprite.setPosition(w.x, w.y).setDepth(100 + x + y);
        }
        pals = [];
        showGoal();
    }
}

// 🐙 Copy the clam's song: 3, 4, then 5 notes
function openSong(scene, T) {
    const P = openPanel(scene, '🎵 Sing like the clam!'), len = 3 + Math.min(2, hunt.quest.length), song = Array.from({ length: len }, () => Math.floor(Math.random() * 4));
    const clam = P.add(scene.add.graphics().setPosition(400, 260).setScale(2.2)), note = P.text(400, 330, 'Listen...', '26px');
    drawClam(clam, false);
    const S = T.song = { song, step: 0, listen: true, P };
    const keysAt = ['⭐', '🌸', '🍀', '💧'].map((e, i) => P.button(145 + i * 170, 450, e, () => press(i), { w: 150, h: 130, fontSize: '54px', color: [0xd9a520, 0xd6457f, 0x2f9a5a, 0x2f7fd0][i] }));
    const sing = i => { if (Sounds.ready('note' + i, 60)) Sounds.tone([392, 494, 587, 784][i], 0.38, 'triangle', 0.35); scene.tweens.add({ targets: keysAt[i], scale: 1.18, duration: 150, yoyo: true }); };
    const play = () => {
        S.listen = true; S.step = 0; note.setText('Listen...');
        song.forEach((k, n) => scene.time.delayedCall(700 + n * 620, () => { if (P.open) sing(k); }));
        scene.time.delayedCall(800 + len * 620, () => { if (P.open) { S.listen = false; note.setText('Now you!'); } });
    };
    const press = i => {
        if (S.listen) return;
        sing(i);
        if (i !== song[S.step]) { S.listen = true; note.setText('Oops! Listen again!'); scene.time.delayedCall(900, () => { if (P.open) play(); }); return; }
        if (++S.step < len) return;
        S.listen = true; note.setText('Perfect! A pearl for you!'); clam.clear(); drawClam(clam, true); Sounds.cheer();
        scene.time.delayedCall(1500, () => { if (P.open) { P.close(); questDone(scene, T.i, true); } });
    };
    play();
}

// Home: this planet's friends came to your party
function storyParty(scene) {
    const R = ROOMS.home, t = scene.time.now;
    if (!questBuddies) {
        partyLights = scene.add.graphics().setDepth(7);
        questBuddies = [[7, 2], [9.3, 4.2], [8.5, 8.3], [5.6, 9], [2.6, 7.4], [2.2, 5]].map(([x, y], i) => {
            const B = cityThing(scene, { room: 'home', x, y }, 50, 60, { name: 'buddy' + i, voice: { v: ['amy', 'danny', 'lessac', 'sam', 'kristin', 'ryan'][i], rate: 1.35 } });
            B.g = scene.add.graphics(); drawBuddy(B.g, planetKey, i); B.sprite.add(B.g);
            return B;
        });
    }
    questBuddies.forEach((B, i) => { B.g.y = -Math.abs(Math.sin(t / 200 + i)) * 12; B.g.setAngle(Math.sin(t / 260 + i * 2) * 9); updateBubble(B); });
    partyLights.clear();
    for (let i = 0; i < 5; i++) floorSpot(partyLights, R.x0 + 6 + Math.cos(t / 900 + i * 1.26) * 3, R.y0 + 5.7 + Math.sin(t / 700 + i * 1.26) * 2.6, 1.3, [0xff5de0, 0x25e6ff, 0xffe066, 0x7dffb0, 0xff8f5a][i], 0.4);
    if (Math.floor(t / 7000) !== storyParty.last) { storyParty.last = Math.floor(t / 7000); say(questBuddies[storyParty.last % 6], STORY.party[storyParty.last % 3], 2500); }
}
