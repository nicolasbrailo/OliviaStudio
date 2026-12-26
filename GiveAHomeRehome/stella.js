// ===========================
// PLAYING AS STELLA: her eyes, her to-do list, coins and shopping
// ===========================
// Owner asked: "you see through Stella's eyes, you do the tasks, add a shop".
// - "👀 Stella's eyes": the camera zooms in close on the keeper and stays with
//   her (a second camera draws the buttons unzoomed; cull.js sorts objects
//   between the two cameras each frame).
// - To-do list (left, under the clock): real messes (sick, litter boxes),
//   chores dotted around the rooms (❗ on the floor) and shopping when the
//   fridge is low. Walk her onto the ❗ and she does the job: coins.
// - The corner shop's counter (walk up to Mo, or click him) sells
//   groceries, flowers for the partner, ice cream and a balloon.

const EYES_ZOOM = 1.8;
const COINS_KEY = 'giveAHomeRehome.coins';
const EYES_KEY = 'giveAHomeRehome.eyes';
let eyesOn = true, eyesCam = null, eyesButton = null, townButton = null;
let coins = 20, coinText = null, taskTexts = [], tasks = [], taskTimer = 120, taskId = 0;
let buyPanel = null, buyPanelUsed = false;   // used: wait until she steps away from the counter

function saveCoins() { try { localStorage.setItem(COINS_KEY, String(coins)); } catch (e) { /* ignore */ } }
function addCoins(scene, n, x, y) {
    coins += n; saveCoins();
    if (x != null) {
        const t = scene.add.text(x, y, (n > 0 ? '+' : '') + n + ' 🪙', { fontSize: '13px', color: '#fff4a8', stroke: '#2e2b27', strokeThickness: 3 }).setOrigin(0.5).setDepth(1460);
        scene.tweens.add({ targets: t, y: y - 30, alpha: 0, duration: 1400, onComplete: () => t.destroy() });
    }
}

function topButton(scene, label, colour, hover, onClick) {
    const b = scene.add.text(0, 30, label, { fontSize: '13px', color: '#ffffff', backgroundColor: colour, padding: { x: 6, y: 6 } })
        .setOrigin(1, 0.5).setDepth(1001).setScrollFactor(0).setInteractive({ useHandCursor: true });
    b.on('pointerover', () => b.setBackgroundColor(hover));
    b.on('pointerout', () => b.setBackgroundColor(colour));
    b.on('pointerdown', onClick);
    return b;
}

function createStella(scene) {
    try { coins = parseInt(localStorage.getItem(COINS_KEY) || '20', 10) || 0; eyesOn = localStorage.getItem(EYES_KEY) !== 'off'; } catch (e) { /* ignore */ }
    const cam = scene.cameras.main;
    eyesCam = scene.cameras.add(0, 0, cam.width, cam.height);
    townButton = topButton(scene, '🏙️ Town', '#3a6a8a', '#5a8aaa', () => { if (!roomTransitioning && !keeperEditor) goToRoom(scene, 'street'); });
    eyesButton = topButton(scene, '', '#2e6a4a', '#4a8a6a', () => setEyes(scene, !eyesOn));
    setEyes(scene, eyesOn, true);
    // Coins and the to-do list under the clock
    coinText = scene.add.text(10, 118, '', { fontSize: '12px', color: '#ffffff', backgroundColor: '#2c3e50dd', padding: { x: 5, y: 3 } })
        .setScrollFactor(0).setDepth(1001);
    for (let i = 0; i < 4; i++) {
        const t = scene.add.text(10, 142 + i * 21, '', { fontSize: '11px', color: '#2e2b27', backgroundColor: '#fff6a8ee', padding: { x: 4, y: 3 } })
            .setScrollFactor(0).setDepth(1001).setInteractive({ useHandCursor: true }).setVisible(false);
        t.on('pointerdown', () => { const task = t.getData('task'); if (task && task.room !== currentRoomKey && !roomTransitioning) goToRoom(scene, task.room); });
        taskTexts.push(t);
    }
}

function setEyes(scene, on, quiet) {
    eyesOn = on;
    try { localStorage.setItem(EYES_KEY, on ? 'on' : 'off'); } catch (e) { /* ignore */ }
    eyesButton.setText(on ? '🗺️ Room view' : `👀 ${keeperDesign ? keeperDesign.name : 'Keeper'}'s eyes`);
    if (!on && !quiet && !roomTransitioning) {
        const cam = scene.cameras.main, r = ROOMS[currentRoomKey], c = ISO.toScreen(r.x0, r.y0);
        cam.zoomTo(1, 500, 'Sine.easeInOut'); cam.pan(c.x, c.y, 500, 'Sine.easeInOut');
    }
}

// Where the camera goes after a door: Stella, close up (used by goToRoom)
function eyesTarget() {
    const k = keeper;
    if (!eyesOn || !k || !k.sprite.visible) return null;
    return { x: k.sprite.x, y: k.sprite.y - 40, zoom: EYES_ZOOM };
}

function updateEyes(scene) {
    if (!eyesCam) return;
    eyesCam.setVisible(!roomTransitioning);        // the door transition uses one camera
    // Top bar: Town and eyes buttons left of the partner (or house) button
    const left = partnerButton && partnerButton.visible ? partnerButton : homeButton;
    if (left) { townButton.setX(left.x - left.width - 6); eyesButton.setX(townButton.x - townButton.width - 6); }
    if (roomTransitioning || isCameraDragging) return;
    const cam = scene.cameras.main, k = keeper;
    if (!eyesOn) return;
    const target = k && k.sprite.visible && (k.room === currentRoomKey || k.asleep) ? { x: k.sprite.x, y: k.sprite.y - 40 } : null;
    const z = target ? EYES_ZOOM : 1;
    if (Math.abs(cam.zoom - z) > 0.002) cam.setZoom(cam.zoom + (z - cam.zoom) * 0.08);
    if (target) {
        const cx = cam.scrollX + cam.width / 2, cy = cam.scrollY + cam.height / 2;
        cam.scrollX += (target.x - cx) * 0.12; cam.scrollY += (target.y - cy) * 0.12;
    }
}

// ---------------------------
// To-do list
// ---------------------------
const TASK_CHORES = {
    cats: [['🧹', 'sweep', 'Sweep up cat hair', '💨'], ['💧', 'crouch', 'Fill the water bowl', '💧'], ['🧸', 'crouch', 'Tidy the cat toys', null]],
    bunnies: [['🌾', 'crouch', 'Put out fresh hay', '🌾'], ['🧹', 'sweep', 'Sweep up the hay', '💨']],
    dogs: [['🧹', 'sweep', 'Clean muddy paw prints', '💨'], ['💧', 'crouch', 'Fill the dog bowls', '💧'], ['🦴', 'crouch', 'Pick up the chewed toys', null]],
    small: [['🥕', 'crouch', 'Chop fresh veggies', null], ['🧹', 'sweep', 'Sweep up seeds', '💨']],
    farm: [['🪣', 'crouch', 'Muck out the stalls', '💨'], ['🥚', 'crouch', 'Look for eggs', null], ['🌾', 'stand', 'Spread fresh straw', '🌾']],
    reptiles: [['🌡️', 'stand', 'Check the heat lamps', null], ['💦', 'stand', 'Mist the frog tank', '💦']],
    aquarium: [['🧽', 'stand', 'Clean the tank glass', '🫧']],
    home: [['🛏️', 'stand', 'Make the bed', null], ['🧺', 'stand', 'Fold the laundry', null]],
    centre: [['🧽', 'stand', 'Wipe the tables', '🫧'], ['📋', 'stand', 'File the adoption forms', null]]
};
const ROOM_NAMES = { play: 'cats\' playroom', dining: 'cats\' dining room', garden: 'garden', bunny: 'bunny room', bunnyDining: 'bunny dining', bunnyGarden: 'bunny garden',
    dogPlay: 'dog room', dogDining: 'dog dining', dogGarden: 'dog garden', smallPlay: 'small pets', smallDining: 'small pets dining', smallGarden: 'small pets garden',
    barn: 'barn', paddock: 'paddock', reptiles: 'reptile house', aquarium: 'aquarium', keeperHome: 'house', shop: 'shop', reception: 'reception', cafe: 'café' };

function addTask(scene, t) {
    if (t.room && typeof roomLocked === 'function' && roomLocked(t.room)) return;   // not bought yet (unlocks.js)
    t.id = ++taskId;
    const s = bunnyScreen(t.x, t.y);
    t.marker = scene.add.text(s.x, s.y - 4, '❗', { fontSize: '16px' }).setOrigin(0.5, 1).setDepth(99 + t.x + t.y);
    t.ring = scene.add.ellipse(s.x, s.y, 40, 20).setStrokeStyle(2, 0xfff4a8, 0.9).setDepth(4.5);
    scene.tweens.add({ targets: t.marker, y: s.y - 14, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (['meal', 'shop', 'adopt', 'charge', 'kittens', 'pack'].includes(t.key) || String(t.key).startsWith('meet')) tasks.unshift(t); else tasks.push(t);   // the important ones first
}
function removeTask(t) {
    if (t.marker) t.marker.destroy();
    if (t.ring) t.ring.destroy();
    tasks = tasks.filter(o => o !== t);
}

function refreshTasks(scene) {
    // Drop tasks that sorted themselves out (e.g. the keeper did it on autopilot)
    for (const t of tasks.slice()) if (t.valid && !t.valid()) removeTask(t);
    if (tasks.length >= 4) return;
    // Real messes first
    const has = key => tasks.some(t => t.key === key);
    if (typeof vomitSplatters !== 'undefined') for (const v of vomitSplatters) {
        if (!v.active || has(v)) continue;
        const room = roomAt(Math.round(v.getData('gridX')), Math.round(v.getData('gridY')));
        if (!room) continue;
        addTask(scene, { key: v, room: room.key, x: v.getData('gridX') + 0.6, y: v.getData('gridY'), text: `🧽 Mop up the sick (${ROOM_NAMES[room.key] || room.title})`,
            emoji: '🧽', frame: 'crouch', puff: '🫧', time: 150, reward: 8, valid: () => v.active,
            done: () => { if (!v.active) return; vomitSplatters = vomitSplatters.filter(o => o !== v); scene.vomitSplatters = vomitSplatters; v.destroy(); } });
        if (tasks.length >= 4) return;
    }
    if (typeof litterBoxes !== 'undefined') for (const b of litterBoxes) {
        if (!b.waste.length || has(b)) continue;
        const room = roomAt(Math.round(b.entrance.x), Math.round(b.entrance.y));
        addTask(scene, { key: b, room: room.key, x: b.entrance.x + 0.6, y: b.entrance.y + 0.3, text: '🧻 Scoop the litter box',
            emoji: '🧻', frame: 'crouch', puff: '💨', time: 140, reward: 6, valid: () => b.waste.length > 0, done: () => b.clean() });
        if (tasks.length >= 4) return;
    }
    if (typeof fridgeCount === 'function' && fridgeCount() <= 6 && !has('shop')) {
        addTask(scene, { key: 'shop', room: 'shop', x: SHOP_COUNTER.x - 0.9, y: SHOP_COUNTER.y, text: '🛒 Buy groceries at the shop', noJob: true,
            valid: () => fridgeCount() <= 6 });
        return;
    }
    // A chore somewhere in the adoption centre or the house
    const keys = Object.keys(ROOMS).filter(k => TASK_CHORES[areaOf(k)] && k !== 'aquarium' && !tasks.some(t => t.room === k));
    if (!keys.length) return;
    let rk = keys[Math.floor(Math.random() * keys.length)], room = ROOMS[rk];
    const list = TASK_CHORES[areaOf(rk)], [emoji, frame, text, puff] = list[Math.floor(Math.random() * list.length)];
    // The bed is in the house: never "Make the bed (Bathroom)" (owner saw it)
    if (text === 'Make the bed') { if (tasks.some(t => t.room === 'keeperHome' && t.text.includes('Make the bed'))) return; rk = 'keeperHome'; room = ROOMS[rk]; }
    // Owner asked: the bed can only be made standing at the bed
    const s = text === 'Make the bed' ? { x: HOME_X0 + 2.5, y: 1.6 } : rk === 'keeperHome' ? homeFreeSpot() : randomSpotIn(room);
    addTask(scene, { key: rk + text, room: rk, x: s.x, y: s.y, text: `${emoji} ${text} (${ROOM_NAMES[rk] || room.title})`, emoji, frame, puff, time: frame === 'sweep' ? 220 : 170, reward: 5 });
}

function updateTasks(scene) {
    const k = keeper;
    if (!k || !coinText) return;
    if (--taskTimer <= 0) { taskTimer = 420; refreshTasks(scene); }
    coinText.setText(`🪙 ${coins}   📋 To do (walk to the ❗)`);
    taskTexts.forEach((t, i) => {
        const task = tasks[i];
        t.setVisible(!!task && !keeperEditor);
        if (task) t.setText((task.room === currentRoomKey ? '👉 ' : '') + task.text).setData('task', task);
    });
    // Walked onto a task: do it
    if (k.state === 'job' || k.asleep || k.room !== currentRoomKey || !k.sprite.visible) return;
    for (const t of tasks) {
        if (t.noJob || t.room !== k.room || Math.abs(k.gx - t.x) > 0.6 || Math.abs(k.gy - t.y) > 0.6) continue;
        if (t.valid && !t.valid()) { removeTask(t); return; }
        removeTask(t);
        k.onArrive = null; k.animal = null;
        k.state = 'job'; k.timer = t.time; k.job = { emoji: t.emoji, frame: t.frame, puff: t.puff, doneLine: 'Done! ✨',
            done: () => { if (t.done) t.done(); addCoins(scene, t.reward, k.sprite.x, k.sprite.y - 80); } };
        keeperHold({ emoji: t.emoji });
        return;
    }
    // At the shop counter: the till opens (once per visit to the counter)
    const atTill = k.room === 'shop' && Math.abs(k.gx - (SHOP_COUNTER.x - 0.9)) < 0.7 && Math.abs(k.gy - SHOP_COUNTER.y) < 0.9;
    if (buyPanel && (currentRoomKey !== 'shop' || roomTransitioning)) closeBuyPanel();
    if (!atTill) buyPanelUsed = false;
    else if (!buyPanel && !buyPanelUsed && k.state !== 'walk' && k.player > 0) openBuyPanel(scene);
    // Holding flowers near the partner: give them
    if (k.food && k.food.gift && partnerActive() && partner.sprite.visible && partner.room === k.room && Math.abs(k.gx - partner.gx) + Math.abs(k.gy - partner.gy) < 1.6) {
        keeperHold(null);
        keeperSay(`These are for you, ${partnerDesign.name}! 💐`, 120);
        scene.time.delayedCall(1200, () => {
            partnerSay('For me?! Aww, I love them! ❤️', 140);
            for (let n = 0; n < 4; n++) {
                const s = bunnyScreen((k.gx + partner.gx) / 2, (k.gy + partner.gy) / 2);
                const h = scene.add.text(s.x + (n - 1.5) * 10, s.y - 70, '❤️', { fontSize: '13px' }).setOrigin(0.5).setDepth(1449).setAlpha(0);
                scene.tweens.add({ targets: h, y: h.y - 26, alpha: { from: 1, to: 0 }, duration: 1300, delay: n * 220, onComplete: () => h.destroy() });
            }
        });
    }
}

// ---------------------------
// The shop till
// ---------------------------
const SHOP_ITEMS = [
    { emoji: '🛍️', name: 'Groceries for the fridge', price: 10, about: 'A big bag of everything: fills the fridge at home.', buy: () => { restockFridge(); const t = tasks.find(o => o.key === 'shop'); if (t) removeTask(t); keeperHold({ emoji: '🛍️', keep: true }); keeperSay('The fridge will be full! 🥳', 120); } },
    { emoji: '💐', forPartner: true, name: () => `Flowers for ${partnerDesign ? partnerDesign.name : 'someone special'}`, price: 8, about: 'A bunch of fresh flowers. Give them in person!', buy: () => { keeperHold({ emoji: '💐', gift: true, keep: true }); keeperSay(partnerDesign ? `${partnerDesign.name} will love these!` : 'Pretty! 💐', 120); } },
    { emoji: '🍦', name: 'Ice cream', price: 3, about: 'Vanilla with sprinkles.', buy: () => { keeperHold({ emoji: '🍦', keep: true }); keeper.hunger = 0; keeperSay('Yum! 🍦', 100); } },
    { emoji: '🎈', name: 'A balloon', price: 4, about: 'A bright red balloon on a string.', buy: () => { keeperHold({ emoji: '🎈', keep: true }); keeperSay('Wheee! 🎈', 100); } }
];

function openBuyPanel(scene) {
    if (buyPanel) return;
    const objs = [];
    const add = o => { objs.push(o.setScrollFactor(0)); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35).setDepth(1900).setInteractive());
    add(scene.add.rectangle(400, 300, 380, 290, 0xfaf6ee).setStrokeStyle(3, 0x2e2b27).setDepth(1901));
    add(scene.add.text(400, 178, '🛒 Corner Shop', { fontSize: '18px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5).setDepth(1902));
    const wallet = add(scene.add.text(400, 202, '', { fontSize: '12px', color: '#6a5a4a' }).setOrigin(0.5).setDepth(1902));
    const refresh = () => wallet.setText(`You have 🪙 ${coins} (do jobs on the to-do list to earn more)`);
    refresh();
    SHOP_ITEMS.filter(it => !it.forPartner || livesWithYou()).forEach((it, i) => {
        const y = 236 + i * 42;
        const ic = add(scene.add.text(232, y, it.emoji, { fontSize: '22px' }).setOrigin(0, 0.5).setDepth(1902));
        const nm = add(scene.add.text(266, y, typeof it.name === 'function' ? it.name() : it.name, { fontSize: '13px', color: '#2e2b27' }).setOrigin(0, 0.5).setDepth(1902));
        const b = add(scene.add.text(570, y, `Buy 🪙${it.price}`, { fontSize: '12px', color: '#ffffff', backgroundColor: '#3a9a6a', padding: { x: 6, y: 4 } })
            .setOrigin(1, 0.5).setDepth(1902).setInteractive({ useHandCursor: true }));
        // Click the item (or Buy): its card with the price, "Do you want to buy it?" (shopping.js)
        const show = () => itemCard(scene, it, () => {
            it.buy();
            if (shopRoom) cashierSay('Thank you! Come again! 😊', 110);
            closeBuyPanel();
        });
        b.on('pointerdown', show);
        for (const o of [ic, nm]) o.setInteractive({ useHandCursor: true }).on('pointerdown', show);
    });
    const close = add(scene.add.text(400, 410, 'No thanks', { fontSize: '13px', color: '#ffffff', backgroundColor: '#8a5a4a', padding: { x: 8, y: 4 } })
        .setOrigin(0.5).setDepth(1902).setInteractive({ useHandCursor: true }));
    close.on('pointerdown', () => closeBuyPanel());
    buyPanel = objs;
    if (shopRoom) cashierSay(`What can I get you, ${keeperDesign.name}?`, 120);
}
function closeBuyPanel() {
    buyPanelUsed = true;
    if (!buyPanel) return;
    buyPanel.forEach(o => o.destroy());
    buyPanel = null;
}
