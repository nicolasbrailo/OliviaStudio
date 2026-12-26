// ===========================
// CLICK LEO: KISS, HUG, HELP, PICK UP STELLA, COOK
// ===========================
// Owner asked: "make a button that when you click Leo it says kiss, hug, help,
// pick up Stella, cook". Clicking the partner opens a little menu (shares
// catMenu from catmenu.js, so a click elsewhere closes it).
// - 💋 Kiss / 🤗 Hug: she walks over to him (same room), they lean in,
//   kiss + hearts / a big squeeze.
// - 🙋 Help: he takes the first job on the to-do list in his room and does
//   it, or makes her a cup of tea if there's nothing to do.
// - 💪 Pick up Stella: he scoops her up in his arms, spins round, she giggles,
//   puts her down.
// - 🍳 Cook: at home he cooks (startHomeCooking: fridge → hob → plates).
// The scenes are drawn over the normal updates (updateLeoAct runs after them).

let leoAct = null;      // { kind, t }

function openLeoMenu(scene) {
    const p = partner;
    if (!p || !p.sprite.visible || p.asleep) return;
    if (typeof closeCatMenu === 'function') closeCatMenu();
    const s = p.sprite, n = keeperDesign ? keeperDesign.name : 'Stella';
    // Owner asked: playing a boy → Pick up <her name>, Cook, Shop, Help; playing a girl → Pick up <her name>, Cook, Hug, Kiss, Help
    const boy = typeof playsBoy === 'function' && playsBoy();
    const opts = boy ? [[`💪 Pick up ${partnerDesign.name}`, 'carry'], ['🍳 Cook', 'cook'], ['🛒 Shop', 'shop'], ['🙋 Help', 'help']]
        : [[`💪 Pick up ${keeperDesign.name}`, 'lift'], ['🍳 Cook', 'cook'], ['🤗 Hug', 'hug'], ['💋 Kiss', 'kiss'], ['🙋 Help', 'help']];   // owner asked for Pick up <her name> back
    // Playing a boy: you decide when to propose and when to get married (wedding.js)
    if (typeof playsBoy === 'function' && playsBoy() && story && story.moved && !story.married) {
        if (!story.engaged) opts.push(['💍 Propose', 'askHer']);
        else if (!story.weddingDate || story.weddingDate > ymd(today())) opts.push(['💒 Get married today!', 'wed']);
    }
    catMenu = { cat: { sprite: s }, objs: [] };
    const x = s.x + 22, y0 = s.y - 70;
    catMenu.objs.push(scene.add.text(x, y0 - 18, `💕 ${partnerDesign.name}`, { fontSize: '10px', color: '#ffffff', backgroundColor: '#c0507aee', padding: { x: 4, y: 2 } }).setOrigin(0, 0.5).setDepth(1962));
    opts.forEach(([label, kind], i) => {
        const b = scene.add.text(x, y0 + i * 19, label, { fontSize: '11px', color: '#2e2b27', backgroundColor: '#ffe6f0', padding: { x: 5, y: 2 } })
            .setOrigin(0, 0.5).setDepth(1962).setInteractive({ useHandCursor: true });
        b.on('pointerover', () => b.setBackgroundColor('#ffc8dc'));
        b.on('pointerout', () => b.setBackgroundColor('#ffe6f0'));
        b.on('pointerdown', (pp, lx, ly, e) => { if (e) e.stopPropagation(); closeCatMenu(); leoDo(scene, kind); });
        catMenu.objs.push(b);
    });
    catMenu.opened = scene.game.loop.frame;
}

function together() {
    const k = keeper, p = partner;
    return k && p && k.sprite.visible && !k.asleep && k.room === p.room && currentRoomKey === k.room && !k.bathAway && !(k.state === 'job');
}

function leoDo(scene, kind) {
    const k = keeper, p = partner, n = keeperDesign.name;
    if (leoAct) return;
    if (kind === 'cook') {
        if (partnerWhere() !== 'home') { partnerSay('I\'ll cook when we\'re back home! 🍳', 140); return; }
        if (homeMeal) { partnerSay('Already on it! 🍳', 110); return; }
        if (typeof fridgeHasFood === 'function' && !fridgeHasFood()) { partnerSay('The fridge is empty… shopping first! 🛒', 150); return; }
        partner.job = null; partnerHold(null);
        startHomeCooking();
        return;
    }
    if (kind === 'help') { leoHelp(scene); return; }
    if (kind === 'shop') {
        if (partnerWhere() !== 'home') { partnerSay('I\'ll go when I\'m back home! 🛒', 140); return; }
        if (typeof shopTrip !== 'undefined' && shopTrip) { partnerSay('Someone\'s already at the shop! 🛒', 130); return; }
        if (keeperNight()) { partnerSay('The shops are shut now! 🌙', 120); return; }
        partner.job = null; partnerHold(null);
        partnerSay(pick(['I\'ll pop to the shop! 🛒', 'Shopping time! Need anything? 🛍️']), 140);
        startShopTrip('p');
        return;
    }
    if (kind === 'wed') {
        const t = minuteOfDay(), soon = t < 18 * 60;
        story.weddingDate = ymd(soon ? today() : addDays(today(), 1)); saveStory();
        partnerSay(soon ? 'Today?! Yes!! Let\'s go to the Wedding Garden! 💒😍' : 'It\'s late… let\'s get married tomorrow morning! 💒💕', 200);
        return;
    }
    if (!together()) { partnerSay(`${n} isn't here! 😊`, 110); return; }
    // She walks over to him, then the scene plays
    if (argue) { partnerSay('Hmph! Not now… 💢', 110); return; }
    p.state = 'idle'; p.timer = 9999; p.onArrive = null;
    const R = ROOMS[k.room], B = playerBounds(R);
    const spot = { x: Phaser.Math.Clamp(p.gx - 0.7, B.x1, B.x2), y: p.gy };
    if (spot.x > p.gx - 0.3) spot.x = p.gx + 0.7, spot.flip = true;
    k.player = Math.max(k.player || 0, 600);
    k.state = 'walk'; k.target = spot; k.axis = Math.abs(spot.x - k.gx) > Math.abs(spot.y - k.gy) ? 'x' : 'y'; k.onArrive = null;
    leoAct = { kind, t: 0, phase: 'walk', spot };
}

function leoHelp(scene) {
    const p = partner;
    if (p.job || homeMeal) { partnerSay('Just finishing this first! 😊', 110); return; }
    const t = typeof tasks !== 'undefined' && tasks.find(o => !o.noJob && o.room === p.room && !o.helper);
    if (!t) {
        partnerSay(pick(['Nothing to do? I\'ll make you a cup of tea! ☕', 'All done here! Here, have a tea ☕']), 150);
        if (together()) scene.time.delayedCall(1800, () => { if (keeper && !keeper.food) { keeperHold({ emoji: '☕' }); keeperSay('Aww, thanks! ☕💕', 120); scene.time.delayedCall(8000, () => { if (keeper.food && keeper.food.emoji === '☕') keeperHold(null); }); } });
        return;
    }
    removeTask(t);
    partnerSay(pick([`I'll do that! ${t.emoji || '💪'}`, 'Leave it to me! 💪', 'Happy to help! 😊']), 130);
    p.state = 'walk'; p.target = { x: t.x, y: t.y }; p.axis = 'x';
    p.onArrive = () => {
        p.state = 'job'; p.timer = t.time || 200;
        p.job = { emoji: t.emoji || '🧹', frame: t.frame || 'stand', puff: t.puff, doneLine: 'There, done! ✨', done: () => { if (t.done) t.done(); } };
        partnerHold(t.emoji || '🧹');
    };
}

function updateLeoAct(scene) {
    const A = leoAct, k = keeper, p = partner;
    if (!A) return;
    const stop = () => { if (A.hand) { A.hand.destroy(); A.hand = null; } leoAct = null; k.sprite.setAngle(0); p.sprite.setAngle(0); if (k.state === 'idle') k.timer = 60; if (p.state === 'idle') p.timer = 80; };
    if (!k || !p || !p.sprite.visible || k.room !== p.room || currentRoomKey !== k.room || k.asleep) { if (k && p) stop(); else leoAct = null; return; }
    if (A.phase === 'walk') {
        if (k.state === 'walk') { if (++A.t > 900) stop(); return; }
        if (Math.abs(k.gx - A.spot.x) > 0.3 || Math.abs(k.gy - A.spot.y) > 0.3) { stop(); return; }   // you walked her elsewhere
        A.phase = 'play'; A.t = 0;
        k.state = 'idle'; k.timer = 9999; p.state = 'idle'; p.timer = 9999;
    }
    A.t++;
    const left = !A.spot.flip;           // she stands to his left on screen
    const kFace = left ? 1 : -1;
    const ks = bunnyScreen(k.gx, k.gy), ps = bunnyScreen(p.gx, p.gy);
    k.sprite.setFlipX(kFace < 0); p.sprite.setFlipX(kFace > 0);
    k.face = kFace; p.face = -kFace;
    const pop = (emoji, x, y, size = 14) => { const h = scene.add.text(x, y, emoji, { fontSize: size + 'px' }).setOrigin(0.5).setDepth(1449); scene.tweens.add({ targets: h, y: y - 30, alpha: 0, scale: 1.5, duration: 1300, onComplete: () => h.destroy() }); };
    const mid = { x: (ks.x + ps.x) / 2, y: Math.min(ks.y, ps.y) - KEEPER_H * k.sprite.scaleY };
    if (A.kind === 'kiss') {
        const lean = A.t > 20 && A.t < 110 ? 8 : 0;
        k.sprite.setAngle(lean * kFace); p.sprite.setAngle(-lean * kFace);
        if (A.t === 5) keeperSay(pick([`Come here, ${partnerDesign.name} 💕`, 'Mwah? 😘']), 80);
        if (A.t === 50) { pop('💋', mid.x, mid.y + 8, 13); pop('❤️', mid.x, mid.y - 4, 16); }
        if (A.t === 70) pop('💕', mid.x + 8, mid.y - 10);
        if (A.t === 115) partnerSay(pick(['Love you! ❤️', 'Mwah! 😘', 'Best girlfriend ever 💕']), 120);
        if (A.t > 170) stop();
    } else if (A.kind === 'askHer') {
        // You (a boy) kneel with a ring and ask her
        const ks2 = bunnyScreen(k.gx, k.gy), ring = { x: ks2.x + 10 * kFace, y: ks2.y - KEEPER_H * k.sprite.scaleY * 0.45 };
        if (A.t > 40 && A.t < 160) k.sprite.setFrame(KEEPER_FRAMES.crouch);
        if (A.t === 1) keeperSay(`${partnerDesign.name}, I love you so much 💕`, 150);
        if (A.t === 40) { A.hand = scene.add.text(ring.x, ring.y, '💍', { fontSize: '16px' }).setOrigin(0.5).setDepth(1449); partnerSay('Oh! 😳', 100); }
        if (A.hand) A.hand.setPosition(ring.x, ring.y - Math.abs(Math.sin(A.t / 12)) * 3);
        if (A.t === 70) { keeperSay('Will you marry me? 💍', 300); loveMoment(scene, p.sprite, 6000); }
        if (A.t === 150) { if (A.hand) { A.hand.destroy(); A.hand = null; } partnerSay('YES!! Of course I will! 😭💕', 200); sayYes(scene); }
        if (A.t === 200) { pop('💍', mid.x, mid.y, 18); pop('❤️', mid.x - 10, mid.y); }
        if (A.t > 210 && A.t < 300) { const close = Math.min(1, (A.t - 210) / 15); k.sprite.x += kFace * 9 * close; p.sprite.x -= kFace * 9 * close; }
        if (A.t > 320) stop();
    } else if (A.kind === 'propose') {
        // He kneels with a ring, she's asked (story.js)
        const ring = { x: ps.x - 10 * p.face, y: ps.y - KEEPER_H * p.sprite.scaleY * 0.45 };
        if (A.t > 40 && !A.answered) p.sprite.setFrame(KEEPER_FRAMES.crouch);
        if (A.t === 1) partnerSay(`${keeperDesign.name}, I love you so much 💕`, 150);
        if (A.t === 40) { A.hand = scene.add.text(ring.x, ring.y, '💍', { fontSize: '16px' }).setOrigin(0.5).setDepth(1449); keeperSay('Oh! 😳', 100); }
        if (A.hand) A.hand.setPosition(ring.x, ring.y - Math.abs(Math.sin(A.t / 12)) * 3);
        if (A.t === 70) { partnerSay('Will you marry me? 💍', 400); loveMoment(scene, k.sprite, 7000); }
        if (A.t === 140) openProposeChoice(scene, A);
        if (A.t === 141 && !A.answer) A.t = 140;           // waits for your answer
        if (A.t === 142) {
            A.answered = true;
            if (A.hand) { A.hand.destroy(); A.hand = null; }
            if (A.answer === 'yes') { keeperSay('YES! Yes yes yes!! 😭💕', 200); p.sprite.setFrame(KEEPER_FRAMES.stand); sayYes(scene); }
            else { keeperSay('Can we wait a little bit? 🙈💕', 160); story.askAgain = daysSinceMet() + 3; saveStory(); }
        }
        if (A.t === 200) { if (A.answer === 'yes') { pop('💍', mid.x, mid.y, 18); pop('❤️', mid.x - 10, mid.y); partnerSay('I\'m the happiest person in the world! 🥹💍', 180); } else partnerSay('Of course! I\'ll always wait for you 💕', 160); }
        if (A.answer === 'yes' && A.t > 210 && A.t < 300) { const close = Math.min(1, (A.t - 210) / 15); k.sprite.x += kFace * 9 * close; p.sprite.x -= kFace * 9 * close; }
        if (A.t > 320) stop();
    } else if (A.kind === 'hug') {
        const close = Math.min(1, A.t / 25) * (A.t < 130 ? 1 : Math.max(0, 1 - (A.t - 130) / 20));
        k.sprite.x += kFace * 9 * close; p.sprite.x -= kFace * 9 * close;
        const sq = A.t > 25 && A.t < 130 ? Math.sin(A.t / 6) * 2 : 0;
        k.sprite.setAngle((5 + sq) * kFace * close); p.sprite.setAngle(-(5 + sq) * kFace * close);
        if (A.t === 10) partnerSay('Come here! 🤗', 80);
        if (A.t === 40) { pop('🤗', mid.x, mid.y, 16); pop('❤️', mid.x - 8, mid.y - 6); }
        if (A.t === 80) { keeperSay('*big squeeze* 🥰', 100); pop('💕', mid.x + 8, mid.y - 4); }
        if (A.t > 165) stop();
    } else if (A.kind === 'hair') {
        // He plays with her hair (stellamenu.js): his hand strokes and twists
        // it, sparkles, she giggles, then a new hairdo
        const lean = A.t > 10 && A.t < 170 ? 6 : 0;
        p.sprite.setAngle(-lean * kFace);
        if (p.state === 'idle') p.sprite.setFrame(A.t > 15 && A.t < 165 ? KEEPER_FRAMES.wave : KEEPER_FRAMES.stand);
        const head = { x: ks.x, y: ks.y - KEEPER_H * k.sprite.scaleY + 4 };
        if (A.t === 15) A.hand = scene.add.text(head.x, head.y, '🤚', { fontSize: '12px' }).setOrigin(0.5).setDepth(1449);
        if (A.hand) A.hand.setPosition(head.x + Math.sin(A.t / 8) * 7, head.y + 2 + Math.abs(Math.cos(A.t / 8)) * 4).setAngle(Math.sin(A.t / 8) * 25);
        if (A.t === 20) partnerSay(pick(['Your hair is so soft! 😊', 'Hold still, I\'m doing your hair! 💇', 'Let me try something… 🤔']), 110);
        if (A.t === 70) keeperSay(pick(['Hehe, that tickles! 😆', 'Ooh, that\'s nice… 😌', 'What are you doing?! 😂']), 100);
        if (A.t % 35 === 0 && A.t > 20 && A.t < 165) pop('✨', head.x + (Math.random() - 0.5) * 16, head.y, 11);
        if (A.t === 165) { if (A.hand) { A.hand.destroy(); A.hand = null; } newHairdo(scene, true); partnerSay('Ta-da! 💇✨', 90); }
        if (A.t > 230) stop();
    } else if (A.kind === 'lift' || A.kind === 'carry') {
        // One crouches, scoops the other up, spins round, puts them down
        // ('lift': he picks her up; 'carry': you, playing a boy, pick her up)
        const youLift = A.kind === 'carry';
        const Lf = youLift ? k : p, Cr = youLift ? p : k, ls = youLift ? ks : ps, lfFace = youLift ? kFace : -kFace;
        const crSay = youLift ? partnerSay : keeperSay, lfSay = youLift ? keeperSay : partnerSay;
        if (A.t < 25) Lf.sprite.setFrame(KEEPER_FRAMES.crouch);
        else if (A.t < 175) {
            const up = Math.min(1, (A.t - 25) / 20) * (A.t > 155 ? Math.max(0, 1 - (A.t - 155) / 20) : 1);
            const spin = A.t > 60 && A.t < 140 ? (Math.floor((A.t - 60) / 20) % 2 ? -1 : 1) : 1;
            Lf.sprite.setFlipX(lfFace * spin < 0);
            // Lying across the arms: the middle at chest height
            const th = 72 * lfFace * spin * up, r = th * Math.PI / 180, L = KEEPER_H * Cr.sprite.scaleY, Ll = KEEPER_H * Lf.sprite.scaleY;
            const cx = ls.x, cy = ls.y - (0.3 + 0.22 * up) * Ll;
            Cr.sprite.setPosition(cx - 0.5 * L * Math.sin(r), cy + 0.5 * L * Math.cos(r)).setAngle(th).setDepth(Lf.sprite.depth + 0.05).setFlipX(lfFace * spin > 0);
            if (Cr.tag) Cr.tag.setPosition(cx, cy - 34);
            Lf.sprite.setFrame(KEEPER_FRAMES.stand);
            if (A.t === 30) crSay(pick(['Eek! 😂 Put me down!', 'Whoa! 😆', 'Wheee! 😂']), 120);
            if (A.t === 70) lfSay(pick(['Up you go! 💪', 'Light as a feather! 😄']), 100);
            if (A.t % 30 === 0) pop('❤️', ls.x, ls.y - 90, 12);
        } else stop();
    }
}
