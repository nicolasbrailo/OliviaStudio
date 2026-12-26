// ===========================
// STELLA AND LEO'S CAR (you can drive it)
// ===========================
// Owner asked: "make a car for Leo and Stella". The car in the bay on the
// High Street (town.js, Leo already drives it to the big supermarket) is now
// theirs ("🚗 Stella & Leo's car"). Walk the keeper up to it (or click its
// tag) → "Where to?": the park, the airport, the adoption centre, home, or the
// big supermarket (15 🪙: the fridge is filled). She gets in, the car pulls
// out and drives off through the tunnel (town.js car states), and you arrive
// there. The car is "parked round the corner" until she next comes back to
// the High Street on foot; from the supermarket she drives back and gets out
// with the bags.

const DRIVE_SPOT = { x: STREET_X0 + 6.2, y: 8.05 };       // pavement beside the bay
const DRIVE_PLACES = [['park', '🌳 The park'], ['airport', '✈️ The airport'], ['reception', '🛎️ Adoption centre'], ['keeperHome', '🏡 Home'], ['beach', '🏖️ The beach'], ['shopping', '🛒 Big supermarket (15 🪙)']];
let stellaDrive = null;      // { dest, phase: 'leaving'|'away'|'back', t }
let drivePanel = null, drivePanelUsed = false;

// ---- Petrol (owner asked: "make it so that you have to refuel the car").
// Every drive uses some (Stella 12%, the supermarket run 20%, Leo's car
// shopping 15%); under 15% the car won't go ("Out of petrol!"), under 25% a
// "⛽ Fill up the car" job. The pump stands beside the bay on the High Street:
// walk Stella to it → its card (litres + price) → she fills up (a job with ⛽).
const CAR_KEY = 'giveAHomeRehome.car';
const PUMP = { x: STREET_X0 + 7.75, y: 9.15 };
const PUMP_SPOT = { x: STREET_X0 + 7.6, y: 8.3 };
let carFuel = 60, pumpUsed = false;
function loadFuel() { try { const o = JSON.parse(localStorage.getItem(CAR_KEY)); if (o && typeof o.fuel === 'number') carFuel = o.fuel; } catch (e) { /* ignore */ } }
function saveFuel() { try { localStorage.setItem(CAR_KEY, JSON.stringify({ fuel: Math.round(carFuel) })); } catch (e) { /* ignore */ } }
function useFuel(n) { carFuel = Math.max(0, carFuel - n); saveFuel(); }
function fuelCost() { return Math.max(1, Math.ceil((100 - carFuel) / 10)); }

function drawPump(scene) {
    const g = scene.add.graphics().setDepth(50 + PUMP.x + PUMP.y);
    drawIsoBox(g, PUMP.x, PUMP.y, 0.42, 0.42, 3, { left: 0x8a8a90, right: 0x6a6a70, top: 0x9a9aa0 });             // island
    drawIsoBox(g, PUMP.x, PUMP.y, 0.22, 0.16, 44, { left: 0xd8443a, right: 0xb8342a, top: 0xe8544a }, 3);           // pump body
    drawIsoBox(g, PUMP.x, PUMP.y, 0.24, 0.18, 6, { left: 0xf4f4f4, right: 0xd8d8d8, top: 0xffffff }, 47);           // top
    const p = bunnyScreen(PUMP.x - 0.22, PUMP.y);
    g.fillStyle(0x1e2a1e, 1); g.fillRect(p.x - 6, p.y - 38, 9, 7);                                                // display
    g.fillStyle(0x8ad88a, 1); g.fillRect(p.x - 5, p.y - 37, 7, 2);
    g.lineStyle(2, 0x2e2e34, 1); g.beginPath(); g.moveTo(p.x + 2, p.y - 26); g.lineTo(p.x + 10, p.y - 18); g.lineTo(p.x + 9, p.y - 8); g.strokePath();   // hose
    g.fillStyle(0x2e2e34, 1); g.fillRect(p.x + 6, p.y - 12, 5, 6);                                                // nozzle
    scene.add.text(p.x + 6, p.y - 60, '⛽ Petrol', { fontSize: '9px', color: '#ffffff', backgroundColor: '#b8342acc', padding: { x: 2, y: 1 } }).setOrigin(0.5).setDepth(60);
}

function updateFuel(scene) {
    const k = keeper, c = town && town.leoCar;
    if (!k || !c) return;
    // Low: a job on the to-do list
    if (typeof tasks !== 'undefined' && carFuel < 25 && !tasks.some(t => t.key === 'fuel'))
        addTask(scene, { key: 'fuel', room: 'street', x: PUMP_SPOT.x, y: PUMP_SPOT.y, noJob: true, text: `⛽ Fill up the car (pump on the High Street, ${Math.round(carFuel)}%)`, valid: () => carFuel < 90 });
    // At the pump
    const at = k.room === 'street' && currentRoomKey === 'street' && k.sprite.visible && k.state !== 'walk' && k.state !== 'job' &&
        Math.abs(k.gx - PUMP_SPOT.x) < 0.6 && Math.abs(k.gy - PUMP_SPOT.y) < 0.6;
    if (!at) { pumpUsed = false; return; }
    if (pumpUsed || !(k.player > 0)) return;
    pumpUsed = true;
    if (c.state !== 'parked') { keeperSay('The car isn\'t here to fill up! 🚗', 110); return; }
    if (carFuel >= 99) { keeperSay('The tank is already full! ⛽', 110); return; }
    const litres = Math.round((100 - carFuel) * 0.5);
    itemCard(scene, { emoji: '⛽', name: `Fill up the car (${litres} litres)`, price: fuelCost(), about: `The tank is ${Math.round(carFuel)}% full.` }, () => {
        k.state = 'job'; k.timer = 240; k.face = 1;
        k.job = { emoji: '⛽', frame: 'stand', puff: '💨', doneLine: 'Full tank! 🚗💨', done: () => {
            carFuel = 100; saveFuel();
            const t = tasks.find(o => o.key === 'fuel'); if (t) removeTask(t);
        } };
        keeperHold({ emoji: '⛽' });
        keeperSay('Glug glug glug… ⛽', 110);
    }, { colour: 0xfde8e4 });
}

function carOwners() {
    const k = keeperDesign ? keeperDesign.name : 'Stella';
    return typeof partnerActive === 'function' && partnerActive() && partnerDesign ? `${k} & ${partnerDesign.name}'s car` : `${k}'s car`;
}

function createDrive(scene) {
    const c = town && town.leoCar;
    if (!c) return;
    loadFuel();
    drawPump(scene);
    c.tag.setInteractive({ useHandCursor: true });
    c.tag.on('pointerdown', (p, x, y, e) => {
        if (e) e.stopPropagation();
        const k = keeper;
        if (k && k.room === 'street' && k.sprite.visible) {
            k.player = Math.max(k.player || 0, 3600);
            playerWalkTo(scene, DRIVE_SPOT.x, DRIVE_SPOT.y);
            drivePanelUsed = false;
        } else floatCarNote(scene, 'Walk to the car on the High Street first 🚶');
    });
}

function floatCarNote(scene, text) {
    const c = town.leoCar, s = bunnyScreen(c.gx, c.gy);
    const t = scene.add.text(s.x, s.y - 60, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setDepth(1455);
    scene.tweens.add({ targets: t, y: t.y - 14, alpha: 0, delay: 1500, duration: 600, onComplete: () => t.destroy() });
}

function openDrivePanel(scene) {
    closeDrivePanel();
    drivePanel = { objs: [] };
    const add = (o, d = 1952) => { o.setScrollFactor(0).setDepth(d); drivePanel.objs.push(o); return o; };
    add(scene.add.rectangle(400, 300, 300, 250, 0xfffaf0).setStrokeStyle(3, 0x2e2b27), 1951);
    add(scene.add.text(400, 196, `🚗 ${carOwners()}  ⛽ ${Math.round(carFuel)}%\nWhere to?`, { fontSize: '14px', color: '#2e2b27', align: 'center', fontStyle: 'bold' }).setOrigin(0.5));
    DRIVE_PLACES.forEach(([dest, label], i) => {
        const b = add(scene.add.text(400, 240 + i * 30, label, { fontSize: '13px', color: '#ffffff', backgroundColor: '#3a7ad8', padding: { x: 8, y: 4 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        b.on('pointerdown', (p, x, y, e) => { if (e) e.stopPropagation(); closeDrivePanel(); startDrive(scene, dest); });
    });
    const x = add(scene.add.text(538, 186, '✖', { fontSize: '16px', color: '#2e2b27' }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    x.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); closeDrivePanel(); });
}
function closeDrivePanel() {
    if (!drivePanel) return;
    drivePanel.objs.forEach(o => o.destroy());
    drivePanel = null;
}

function startDrive(scene, dest) {
    const k = keeper, c = town.leoCar;
    if (dest !== 'shopping' && typeof roomLocked === 'function' && roomLocked(dest)) { lockedMessage(scene, roomLocked(dest)); return; }   // not open yet (unlocks.js)
    if (dest === 'shopping' && coins < 15) { keeperSay('Not enough coins for a big shop 🪙', 120); return; }
    const need = dest === 'shopping' ? 20 : 12;
    if (carFuel < 15 || carFuel < need) { keeperSay('Oh no, we\'re nearly out of petrol! ⛽ I need to fill up at the pump first.', 170); return; }
    useFuel(need);
    if (dest === 'shopping') addCoins(scene, -15, k.sprite.x, k.sprite.y - 80);
    stellaDrive = { dest, phase: 'leaving', t: 0 };
    keeperSay(pick(['Road trip! 🚗', 'Off we go! 🚗💨', 'Buckle up! 🚗']), 100);
    // In she gets; out into the road
    scene.time.delayedCall(700, () => {
        k.sprite.setVisible(false); k.tag.setVisible(false); if (k.bubble) { k.bubble.destroy(); k.bubble = null; }
        if (k.foodText) k.foodText.setVisible(false);
        c.state = 'pullout';
        if (CatSounds.thump) CatSounds.thump();
    });
}

// updateKeeper hook: out of sight while she's in the car
function driveHide(k) {
    if (!stellaDrive || stellaDrive.phase === 'arrived') return false;
    if (stellaDrive.t < 40 && stellaDrive.phase === 'leaving') return false;   // still getting in
    k.sprite.setVisible(false); k.tag.setVisible(false);
    if (k.bubble) { k.bubble.destroy(); k.bubble = null; }
    if (k.foodText) k.foodText.setVisible(false);
    return true;
}

function updateDrive(scene) {
    const c = town && town.leoCar, k = keeper;
    if (!c || !k) return;
    if (typeof hasUnlock === 'function' && !hasUnlock('car')) { if (drivePanel) closeDrivePanel(); return; }   // no car yet (unlocks.js)
    // Walked up to the car: the "Where to?" panel (once per visit to it)
    const atCar = k.room === 'street' && currentRoomKey === 'street' && k.sprite.visible && k.state !== 'walk' && !stellaDrive &&
        Math.abs(k.gx - DRIVE_SPOT.x) < 0.8 && Math.abs(k.gy - DRIVE_SPOT.y) < 0.6;
    if (!atCar) drivePanelUsed = false;
    else if (!drivePanel && !drivePanelUsed && c.state === 'parked' && k.player > 0) { drivePanelUsed = true; openDrivePanel(scene); }
    if (drivePanel && (currentRoomKey !== 'street' || roomTransitioning)) closeDrivePanel();
    c.tag.setText(`🚗 ${carOwners()}  ⛽${Math.round(carFuel)}%`);
    updateFuel(scene);
    const D = stellaDrive;
    if (!D) return;
    D.t++;
    if (D.phase === 'leaving' && c.state === 'gone') {
        // Through the tunnel: arrive (or the supermarket run)
        if (D.dest === 'shopping') { D.phase = 'away'; D.t = 0; }
        else {
            D.phase = 'arrived';
            k.sprite.setVisible(true); k.tag.setVisible(true);
            goToRoom(scene, D.dest);
            scene.time.delayedCall(2600, () => keeperSay(pick(['Parked round the corner! 🚗', 'Here we are! 😊', 'Nice drive! 🚗']), 120));
        }
    } else if (D.phase === 'away' && D.t > 1100) {
        // Back from the supermarket
        D.phase = 'back'; c.state = 'arriving'; c.lane = 1; c.gy = 5.35; c.gx = STREET_X0 + 17; c.speed = 0.05;
    } else if (D.phase === 'back' && c.state === 'parked') {
        stellaDrive = null;
        if (typeof dropLeoWalker === 'function') dropLeoWalker();     // (not Leo this time)
        k.room = 'street'; k.gx = DRIVE_SPOT.x; k.gy = DRIVE_SPOT.y; k.state = 'idle'; k.timer = 60;
        k.sprite.setVisible(true); k.tag.setVisible(true);
        if (typeof restockFridge === 'function') restockFridge();
        keeperHold({ emoji: '🛍️', keep: true });
        keeperSay('Fridge stuff for the week! 🛍️', 140);
    } else if (D.phase === 'arrived' && k.room === 'street' && currentRoomKey === 'street' && !roomTransitioning) {
        // Back on the High Street: the car's in its bay again
        stellaDrive = null;
        syncLeoCar();
    }
    // Not watching the street while she drives off: skip ahead
    if (D.phase === 'leaving' && currentRoomKey !== 'street' && c.state !== 'gone') { c.state = 'gone'; c.lane = 99; }
}
