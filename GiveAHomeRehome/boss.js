// ===========================
// ELLY, THE BOSS (dressed head to toe in pink)
// ===========================
// Owner asked: "make Stella have a boss called Elly who dresses up in full
// pink who comes time to time". Now and then (10:00-17:00, not on holiday)
// Elly texts that she's popping in, then walks into the room the keeper is in
// (if you're watching it), says hello, inspects the place with her pink
// clipboard: few messes → praise and a bonus, lots → "this place needs a
// clean!" (to-do items flash). Then she leaves by the door. If you're
// looking elsewhere she just texts how the visit went. She's in the phone too.

const ELLY_DESIGN = { name: 'Elly', sex: 'Female', age: 44, personality: 'Cheerful', skin: 0, hair: 3, hairColour: 7,
    shirt: 5, outfit: 3, bottoms: 6, glasses: 1, beard: 0, look: 0, hat: 2, top: 0 };
const ELLY_LINES = ['Pink is not a colour, darling, it\'s a lifestyle 💗', 'Lovely to see the animals so happy! 🐾', 'Mmm, smells clean in here! ✨',
    'Have you seen my new shoes? 💖 Pink, of course!', 'Keep up the good work, darling! 💕', '*writes on pink clipboard* 📋'];
let elly = null;          // { walker, tag, state, t, room }
let ellyTimer = 4000;     // frames until the next visit

function createBoss(scene) {
    if (!scene.textures.exists('ellyTex')) makeKeeperTexture(scene, ELLY_DESIGN, 'ellyTex');   // places.js may have made it (remaking it breaks her office sprite)
    ellyTimer = 3000 + Math.floor(Math.random() * 4000);
}

// The places she checks on: the adoption centre (not the house or the town)
function ellyCanVisit(room) {
    const a = areaOf(room);
    if (room === 'ellyOffice') return false;      // she's already there at her desk (owner saw two Ellys)
    return a && !['home', 'town', 'shop', 'services', 'holiday', 'aquarium', 'world'].includes(a);   // never abroad (she once thought Argentina was the adoption centre)
}

function ellyMesses() {
    return typeof tasks === 'undefined' ? 0 : tasks.filter(t => /🤮|🧽|💩|🧹|Scoop|sick|litter/i.test(t.text)).length;
}

function startEllyVisit(scene) {
    const k = keeper, c = contactById('elly');
    if (c) phoneReceive(scene, c, pick(['Popping in to see you, darling! 💗', 'On my way in for a little check! 💖', 'Coming by now, hope everything\'s spick and span! 💅']));
    // Watching the keeper in the centre: Elly walks in
    if (k && k.sprite.visible && k.room === currentRoomKey && ellyCanVisit(k.room) && !k.asleep) {
        const room = ROOMS[k.room], link = Object.values(room.links)[0];
        const door = { x: link.x + (link.wall === 'left' ? 0.8 : 0), y: link.y + (link.wall === 'back' ? 0.8 : 0) };
        const near = { x: Math.max(room.x0 + 1, Math.min(room.x0 + room.w - 2, k.gx + 1.1)), y: k.gy };
        const walker = new TownPerson(scene, k.room, [door, near, { x: near.x, y: near.y + 0.01, wait: 99999 }], { texture: 'ellyTex', speed: 0.026 });
        const tag = scene.add.text(0, 0, '👑 Elly (boss)', { fontSize: '10px', color: '#ffffff', backgroundColor: '#e8509acc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
        const clip = scene.add.text(0, 0, '📋', { fontSize: '12px' }).setOrigin(0.5, 1).setDepth(1441);
        elly = { walker, tag, clip, state: 'arrive', t: 0, room: k.room, door, scene };
        return;
    }
    // Not watching: how the visit went comes by text a little later
    scene.time.delayedCall(9000, () => {
        if (!c) return;
        const m = ellyMesses();
        if (m <= 1) { phoneReceive(scene, c, 'Popped in, everything looked fabulous! 💗 Little bonus for you 💰'); addCoins(scene, 10, 400, 220); }
        else phoneReceive(scene, c, `Popped in… ${m} messes, darling! 😬 Let's get them cleaned up 🧹💗`);
    });
}

function ellySay(text, time = 2600) {
    const w = elly.walker;
    if (w.bubble) w.bubble.destroy();
    w.bubble = elly.scene.add.text(0, 0, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffe4f0ee', padding: { x: 4, y: 2 }, wordWrap: { width: 180 } }).setOrigin(0.5, 1).setDepth(1450);
    if (typeof noteTalk === 'function') noteTalk(w, text);
    const b = w.bubble;
    elly.scene.time.delayedCall(time, () => { if (w.bubble === b) { b.destroy(); w.bubble = null; } });
}

function endElly() {
    if (!elly) return;
    const w = elly.walker;
    w.sprite.destroy(); if (w.bubble) w.bubble.destroy();
    elly.tag.destroy(); elly.clip.destroy();
    elly = null;
}

function updateBoss(scene) {
    if (!keeper || keeperEditor) return;
    if (!elly) {
        const t = minuteOfDay();
        const away = (typeof holidayActive === 'function' && holidayActive()) || (typeof shopTrip !== 'undefined' && shopTrip && shopTrip.who === 'k') ||
            (typeof worldTrip !== 'undefined' && worldTrip) || (typeof stellaDrive !== 'undefined' && stellaDrive && stellaDrive.phase !== 'arrived') ||
            !ellyCanVisit(keeper.room) && ['world', 'holiday'].includes(areaOf(keeper.room));   // abroad / on holiday / driving: no visit
        if (--ellyTimer <= 0) {
            ellyTimer = 6000 + Math.floor(Math.random() * 7000);       // every few game hours
            const busy = (typeof ellyGift !== 'undefined' && ellyGift) || (typeof wedding !== 'undefined' && wedding && wedding.people.length);   // only one Elly at a time
            if (t >= 10 * 60 && t < 17 * 60 && !away && !busy && !keeperNight()) startEllyVisit(scene);
        }
        return;
    }
    const E = elly, w = E.walker, k = keeper, on = currentRoomKey === E.room;
    w.sprite.setVisible(on); E.tag.setVisible(on); E.clip.setVisible(on); if (w.bubble) w.bubble.setVisible(on);
    if (!on || keeperNight() || k.asleep) { endElly(); return; }      // you looked away: she's gone
    w.update();
    if (!elly) return;
    E.tag.setPosition(w.sprite.x, w.sprite.y - KEEPER_H * w.sprite.scaleY - 2);
    E.clip.setPosition(w.sprite.x + 9 * w.face, w.sprite.y - 30);
    E.t++;
    if (E.state === 'arrive' && w.wait > 1000) {
        // Hello!
        E.state = 'talk'; E.t = 0;
        w.face = k.gx - w.gx - (k.gy - w.gy) >= 0 ? 1 : -1;
        k.face = -w.face; k.state = 'idle'; k.timer = 400;
        ellySay(`Hello ${keeperDesign.name}, darling! 💗 Just checking in!`);
        scene.time.delayedCall(1400, () => { if (elly && keeper) keeperSay(keeperDesign.personality === 'Grumpy' ? 'Oh. Hi, Elly.' : pick(['Hi Elly! 😅', 'Oh! Hello boss! 👋', 'Hi Elly! Love the outfit 💖']), 120); });
    } else if (E.state === 'talk' && E.t === 200) {
        w.place(KEEPER_FRAMES.eat);
        ellySay('*checks her pink clipboard* 📋');
    } else if (E.state === 'talk' && E.t === 360) {
        const m = ellyMesses();
        if (m <= 1) {
            ellySay(pick(['Fabulous work! 💖 Here\'s a little bonus!', 'Spotless! I could kiss you! 💗 Bonus for you!']), 3000);
            addCoins(scene, 10, k.sprite.x, k.sprite.y - 80);
            scene.time.delayedCall(1500, () => { if (keeper) { keeperSay('Thank you, Elly! 🥰', 110); keeper.state = 'jump'; keeper.timer = 60; keeper.jumpT = 0; } });
            for (let n = 0; n < 4; n++) {
                const h = scene.add.text(w.sprite.x + (n - 1.5) * 9, w.sprite.y - 80, '💗', { fontSize: '11px' }).setOrigin(0.5).setDepth(1449);
                scene.tweens.add({ targets: h, y: h.y - 26, alpha: 0, duration: 1300, delay: n * 200, onComplete: () => h.destroy() });
            }
        } else {
            ellySay(`Tut tut! ${m} messes, darling! 😬 Let's get this place sparkling! 🧹`, 3200);
            scene.time.delayedCall(1600, () => { if (keeper) keeperSay(pick(['On it, boss! 🧽', 'Sorry Elly! Right away! 😅']), 110); });
            if (typeof taskTexts !== 'undefined') taskTexts.forEach(t => { if (t.visible) scene.tweens.add({ targets: t, alpha: 0.3, yoyo: true, repeat: 3, duration: 200 }); });
        }
    } else if (E.state === 'talk' && E.t === 620) {
        ellySay(pick(ELLY_LINES), 3000);
    } else if (E.state === 'talk' && E.t === 860) {
        ellySay(pick(['Toodle-oo! 💗', 'Must dash, darling! 💅', 'Ciao! Keep it pink! 💖']));
        E.state = 'leave';
        // Out the way she came
        w.path = [{ x: w.gx, y: w.gy }, E.door];
        w.i = 1; w.wait = 0; w.once = endElly;
    }
}
