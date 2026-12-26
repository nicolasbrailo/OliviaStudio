// ===========================
// CLICK STELLA: COOK, SHOP, HELP, PLAY WITH HER HAIR
// ===========================
// Owner asked: "make a button where if you click on Stella it says cook,
// shop, help, play with Stella's hair". Clicking the keeper opens a menu like
// Leo's (leomenu.js, shares catMenu so a click elsewhere closes it).
// - 🍳 Cook: at home she cooks for both of them (one of HOME_DISHES): fridge →
//   hob (or the oven for pizza, which glows) → two plates on the table →
//   Leo comes and sits and they eat together (homeMeal with by: 'k'); with
//   no Leo at home she eats it herself.
// - 🛒 Shop: she goes shopping now (startShopTrip('k'), only from the house).
// - 🙋 Help: walks to the first to-do job in her room (updateTasks then does
//   it); else helps Leo finish his job; else does a chore in the room.
// - 💇 Play with her hair: Leo comes over and plays with it (hand stroking,
//   sparkles, giggles) and gives her a new hairdo (saved); without Leo she
//   twirls and restyles it herself.

function openStellaMenu(scene) {
    const k = keeper;
    if (!k || !k.sprite.visible || k.asleep) return;
    if (typeof closeCatMenu === 'function') closeCatMenu();
    const s = k.sprite, n = keeperDesign.name;
    const opts = [['🍳 Cook', 'cook'], ['🛒 Shop', 'shop'], ['🙋 Help', 'help'], [`💇 Play with ${n}'s hair`, 'hair']];
    catMenu = { cat: { sprite: s }, objs: [] };
    const x = s.x + 22, y0 = s.y - 64;
    catMenu.objs.push(scene.add.text(x, y0 - 18, `🧑 ${n}`, { fontSize: '10px', color: '#ffffff', backgroundColor: '#2c3e50ee', padding: { x: 4, y: 2 } }).setOrigin(0, 0.5).setDepth(1962));
    opts.forEach(([label, kind], i) => {
        const b = scene.add.text(x, y0 + i * 19, label, { fontSize: '11px', color: '#2e2b27', backgroundColor: '#e6f0ff', padding: { x: 5, y: 2 } })
            .setOrigin(0, 0.5).setDepth(1962).setInteractive({ useHandCursor: true });
        b.on('pointerover', () => b.setBackgroundColor('#c8dcff'));
        b.on('pointerout', () => b.setBackgroundColor('#e6f0ff'));
        b.on('pointerdown', (pp, lx, ly, e) => { if (e) e.stopPropagation(); closeCatMenu(); stellaDo(scene, kind); });
        catMenu.objs.push(b);
    });
    catMenu.opened = scene.game.loop.frame;
}

function stellaBusy() {
    const k = keeper;
    return k.state === 'job' || k.state === 'pizza' || k.state === 'fridge' || k.state === 'eat' || k.bathAway || (typeof leoAct !== 'undefined' && leoAct);
}

function stellaDo(scene, kind) {
    const k = keeper;
    if (kind === 'cook') return stellaCook(scene);
    if (kind === 'shop') {
        if (shopTrip) { keeperSay(shopTrip.who === 'k' ? "I'm going! 🛍️" : `${partnerDesign.name} is already at the shop! 🛍️`, 120); return; }
        if (k.room !== 'keeperHome') { keeperSay("I'll go shopping from home! 🏡", 120); return; }
        if (keeperNight()) { keeperSay('The shops are shut! 🌙', 110); return; }
        if (stellaBusy()) { keeperSay('Just a moment! 😊', 90); return; }
        k.player = 0; k.animal = null;
        startShopTrip('k');
        return;
    }
    if (kind === 'help') return stellaHelp(scene);
    if (kind === 'hair') {
        if (stellaBusy()) { keeperSay('Just a moment! 😊', 90); return; }
        if (typeof together === 'function' && partnerActive() && together() && !homeMeal && !partner.job) { leoDo(scene, 'hair'); return; }
        // On her own: twirls it and tries a new style
        keeperSay(pick(['*twirls her hair* 💇', 'Hmm, a new hairstyle? 💇', 'Let me play with my hair… ✨']), 110);
        k.state = 'dance'; k.timer = 70;
        scene.time.delayedCall(1400, () => newHairdo(scene, false));
    }
}

// A different hairstyle (long-hair styles for women, short ones for men), saved
function newHairdo(scene, byLeo) {
    const d = keeperDesign, H = KEEPER_OPTIONS.hair;
    const styles = (d.sex === 'Female' ? ['Long', 'Ponytail', 'Bun', 'Curly'] : ['Short', 'Curly', 'Spiky', 'Buzz']).map(h => H.indexOf(h)).filter(i => i >= 0 && i !== d.hair);
    d.hair = styles[Math.floor(Math.random() * styles.length)];
    saveKeeper(d);
    makeKeeperTexture(scene, d);
    if (typeof outfitNow !== 'undefined') outfitNow.k = null;      // pyjama/swimsuit textures get rebuilt (bedtime.js)
    if (keeper) {
        keeper.sprite.setTexture('keeperTex', 0);
        const s = keeper.sprite;
        for (let n = 0; n < 5; n++) {
            const t = scene.add.text(s.x + (Math.random() - 0.5) * 30, s.y - 70 * s.scaleY - Math.random() * 14, '✨', { fontSize: '11px' }).setOrigin(0.5).setDepth(1449).setAlpha(0);
            scene.tweens.add({ targets: t, alpha: { from: 1, to: 0 }, y: t.y - 14, duration: 900, delay: n * 120, onComplete: () => t.destroy() });
        }
        const name = H[d.hair].toLowerCase();
        if (byLeo) scene.time.delayedCall(600, () => keeperSay(pick([`A ${name}! I love it! 💕`, `Ooh, ${name}! You're so good at this! 😍`]), 130));
        else keeperSay(pick([`${H[d.hair]}! How do I look? ✨`, `I like this ${name}! 😊`]), 130);
    }
}

function stellaHelp(scene) {
    const k = keeper;
    if (stellaBusy()) { keeperSay('Just finishing this! 😊', 90); return; }
    const t = typeof tasks !== 'undefined' && tasks.find(o => !o.noJob && o.room === k.room && !o.helper);
    if (t) {
        keeperSay(pick([`On it! ${t.emoji || '💪'}`, "I'll do that! 💪", 'Happy to help! 😊']), 110);
        k.animal = null; k.onArrive = null; k.player = Math.max(k.player || 0, 900);   // she walks onto the task; updateTasks does it
        k.state = 'walk'; k.target = { x: t.x, y: t.y }; k.axis = 'x';
        return;
    }
    const p = partner;
    if (partnerActive() && p.sprite.visible && p.room === k.room && p.state === 'job' && p.job && p.timer > 60) {
        keeperSay(`Let me help you, ${partnerDesign.name}! 🤝`, 110);
        k.state = 'walk'; k.target = { x: p.gx - 0.8, y: p.gy }; k.axis = 'x';
        k.onArrive = () => { p.timer = Math.min(p.timer, 60); partnerSay('Thanks! Teamwork! 💕', 100); k.state = 'crouch'; k.timer = 60; };
        return;
    }
    const jobs = keeperJobsHere(k);
    if (jobs.length) { k.player = 0; keeperStartJob(jobs[0].urgent ? jobs[0] : pick(jobs)); return; }
    keeperSay('Everything is spotless here! ✨', 110);
}

function stellaCook(scene) {
    const k = keeper, n = partnerDesign ? partnerDesign.name : '';
    if (k.room !== 'keeperHome') { keeperSay("I'll cook when I'm home! 🍳", 120); return; }
    if (homeMeal) { keeperSay(homeMeal.by === 'k' ? "I'm already cooking! 🍳" : `${n} is cooking for us! 😋`, 120); return; }
    if (!fridgeHasFood()) { keeperSay('The fridge is empty… shopping first! 🛒', 140); return; }
    if (stellaBusy()) { keeperSay('Just a moment! 😊', 90); return; }
    const dish = pick(HOME_DISHES), leo = partnerActive() && partnerWhere() === 'home';
    homeMeal = { dish, phase: 'fridge', plates: [], t: 0, by: 'k', solo: !leo };
    k.player = Math.max(k.player || 0, 1200); k.animal = null; keeperHold(null);
    k.talkTimer = Math.max(k.talkTimer, 900);
    keeperSay(leo ? dish.line.replace('you', 'us').replace(' for two', '') : `Cooking ${dish.name} ${dish.emoji}`, 130);
    k.state = 'walk'; k.axis = 'x'; k.target = { ...HOME_FRIDGE_SPOT };
    k.onArrive = () => {
        if (!homeMeal) return;
        setFridgeOpen(true); if (CatSounds.creak) CatSounds.creak();
        let took = 0;
        for (const f of Phaser.Utils.Array.Shuffle(FRIDGE_FOODS.slice())) if (took < 2 && fridgeStock[f.key] > 0) { fridgeStock[f.key]--; took++; }
        k.face = 1; k.state = 'crouch'; k.timer = 80;
        keeperHold({ emoji: dish.takes[0] });
        scene.time.delayedCall(1300, () => {
            setFridgeOpen(false);
            if (!homeMeal || homeMeal.by !== 'k') return;
            homeMeal.phase = 'cook';
            k.state = 'walk'; k.axis = 'y'; k.target = { x: HOME_X0 + 3.45, y: 1.3 };
            k.onArrive = () => {
                if (!homeMeal) return;
                const oven = dish.oven;
                k.state = 'job'; k.timer = 420; k.face = 1;
                k.job = { emoji: oven ? '🍕' : '🍳', frame: oven ? 'crouch' : 'stand', puff: '♨️', doneLine: oven ? "Ding! 🍕 Pizza's ready!" : 'Smells yummy! 😋',
                    done: () => { if (oven && CatSounds.bell) CatSounds.bell(0.7); stellaServe(scene); } };
                keeperHold({ emoji: oven ? '🍕' : '🍳' });
                keeperSay(oven ? 'Into the oven! 🍕🔥' : 'Sizzle sizzle… ♨️', 110);
                if (oven && typeof ovenGlow === 'function') ovenGlow(false);
            };
        });
    };
}

function stellaServe(scene) {
    const k = keeper, M = homeMeal;
    if (!M || M.by !== 'k') return;
    M.phase = 'serve';
    scene.time.delayedCall(10, () => keeperHold({ emoji: M.dish.emoji }));
    if (M.solo || !(partnerActive() && partnerWhere() === 'home')) {
        // Nobody to share with: she eats it at the table
        homeMeal = null;
        k.state = 'walk'; k.target = { ...HOME_EAT_SPOT }; k.axis = 'y';
        k.onArrive = () => { k.state = 'eat'; k.timer = 300; k.face = -1; keeperSay(M.dish.eatLine || 'Nom nom nom… 😋', 120); };
        return;
    }
    k.state = 'walk'; k.axis = 'y'; k.target = { ...HOME_SEAT_K };
    k.onArrive = () => {
        if (!homeMeal) return;
        keeperHold(null);
        for (const [x, y] of [[HOME_X0 + 7.35, 6.75], [HOME_X0 + 7.75, 6.4]]) {
            const s = bunnyScreen(x, y);
            const plate = scene.add.ellipse(s.x, s.y - 22, 16, 7, 0xf4f1ea).setStrokeStyle(1, 0x2e2b27).setDepth(50 + HOME_X0 + 7.5 + 6.5 + 0.1);
            const food = scene.add.text(s.x, s.y - 22, M.dish.emoji, { fontSize: '11px' }).setOrigin(0.5, 0.8).setDepth(50 + HOME_X0 + 7.5 + 6.5 + 0.2);
            M.plates.push(plate, food);
        }
        M.phase = 'ready'; M.t = 0;
        k.state = 'idle'; k.timer = 9999; k.face = 1;
        keeperSay(`${partnerDesign.name}! ${M.dish.emoji} Dinner's ready! Come and eat!`, 150);
        // Leo comes to his stool
        const p = partner;
        p.job = null; partnerHold(null);
        p.state = 'walk'; p.axis = 'x'; p.target = { ...HOME_SEAT_P };
        p.onArrive = () => { p.state = 'idle'; p.timer = 60; p.face = -1; partnerSay(pick(['Coming! 😋', 'Yum, it smells amazing! 🤤', 'You cooked for me? ❤️']), 120); };
    };
}
