// ===========================
// 🍳 COOKING in the fish and chip shop, 🏎️ RACING your robot friend
// ===========================
// Cooking: hungry robots show an order of 3 foods; click them in that order.
// COOK_ORDERS robots, +1 ⭐ each. A wrong click costs nothing.
// Racing: a film (crash.js) with film.race: jump (click, Space, up) over the
// barriers. Win = 3 ⭐, lose = 1 ⭐. Needs a robot friend (friends.js).

const FOODS = ['🐟', '🍟', '🍋', '🥤', '🍅'], COOK_ORDERS = 4, RACE_LEN = 60 * 20, RACE_PX = 7;
let cook = null, cookBtn = null, raceBtn = null;

function createGames(scene) {
    cookBtn = bigButton(scene, 690, 560, '🍳 Cook!', () => { if (!frozen()) openCook(scene); }, { depth: 1500, w: 180, color: 0x3a9a5a });
    raceBtn = bigButton(scene, 643, 492, '🏎️', () => { if (!frozen() && !eaten && robotFriend()) startRace(scene); }, { depth: 1500, w: 86, fontSize: '30px', color: 0x4a90d9 });
}
function updateGames() {
    cookBtn.setVisible(player.room === 'shop' && !fingerAwake() && !photoing);
    raceBtn.setVisible(CITY.includes(player.room) && !!robotFriend() && !photoing);
}

function openCook(scene) {
    const P = openPanel(scene, '🍳 Hungry robots!');
    const robot = P.add(scene.add.graphics().setPosition(250, 330).setScale(2.4));
    const bubble = P.add(scene.add.graphics());
    bubble.fillStyle(0xffffff, 1).fillRoundedRect(360, 130, 330, 110, 20).fillTriangle(365, 200, 400, 215, 325, 245);
    const want = [0, 1, 2].map(i => P.text(435 + i * 90, 185, '', '52px'));
    const note = P.text(400, 390, '', '24px');
    cook = { n: 0, order: [], step: 0, wait: false };
    P.onClose = () => { cook = null; };
    const next = () => {
        cook.order = Phaser.Utils.Array.Shuffle([...FOODS]).slice(0, 3);
        cook.step = 0; cook.wait = false;
        robot.clear();
        drawRobot(robot, ROBOTS[cook.n % ROBOTS.length].c);
        want.forEach((w, i) => w.setText(cook.order[i]).setAlpha(1).setScale(1));
        note.setText(`Robot ${cook.n + 1} of ${COOK_ORDERS}: click the food in order!`);
    };
    FOODS.forEach((f, i) => P.button(160 + i * 120, 480, f, () => {
        if (!cook || cook.wait) return;
        if (f !== cook.order[cook.step]) { Sounds.bonk(); note.setText('Beep? Not that one! Look again!'); scene.tweens.add({ targets: robot, x: 262, duration: 60, yoyo: true, repeat: 3 }); return; }
        Sounds.pop();
        want[cook.step].setAlpha(0.25);
        if (++cook.step < 3) return;
        cook.wait = true;
        cook.n++;
        addStars(1);
        Sounds.munch();
        scene.tweens.add({ targets: robot, y: 305, duration: 130, yoyo: true, repeat: 2 });
        const last = cook.n >= COOK_ORDERS;
        note.setText(last ? `All the robots are full! +${COOK_ORDERS} ⭐` : 'Yum! Beep boop! +1 ⭐');
        if (last) Sounds.cheer();
        scene.time.delayedCall(last ? 2000 : 900, () => { if (!P.open) return; if (last) P.close(); else next(); });
    }, { w: 104, h: 90, fontSize: '46px', color: 0x3d4a78 }));
    next();
}

function startRace(scene) {
    startFilm(scene, () => { addStars(0); });
    const bg = filmAdd(scene.add.graphics());
    bg.fillStyle(0x05060f, 1).fillRect(0, 0, 800, 600).fillStyle(0x14183a, 1).fillRect(0, 430, 800, 170);
    for (let i = 0; i < 9; i++) bg.fillStyle([0x3a1f78, 0x123f66, 0x5c1f55][i % 3], 1).fillRect(i * 95 - 10, 430 - 90 - (i * 67) % 150, 76, 90 + (i * 67) % 150);
    bg.lineStyle(4, 0x25e6ff, 1).lineBetween(0, 430, 800, 430);
    const F = robotFriend(), car = colour => { const g = scene.add.graphics(); g.fillStyle(colour, 1).fillRoundedRect(-44, -24, 88, 24, 12); g.fillStyle(0xffffff, 0.5).fillRect(-30, -20, 50, 4); g.fillStyle(0x25e6ff, 0.5).fillEllipse(0, 6, 76, 10); return g; };
    const bot = filmAdd(scene.add.container(200, 424)), me = filmAdd(scene.add.container(200, 480)), rg = scene.add.graphics().setPosition(0, -14);
    drawRobot(rg, ROBOTS[F.i].c);
    bot.add([rg, car(0xffe066)]);
    me.add([scene.add.sprite(0, -14, 'playerCyber', FRAME.STAND).setOrigin(0.5, 0.95).setScale(2), car(0xff5de0)]);
    me.setDepth(3512);
    const lines = filmAdd(scene.add.graphics()), bar = filmAdd(scene.add.graphics());
    const icons = [filmAdd(scene.add.text(0, 118, '🐱', { fontSize: '24px' }).setOrigin(0.5)), filmAdd(scene.add.text(0, 118, '🤖', { fontSize: '24px' }).setOrigin(0.5))];
    const walls = [];
    for (let x = 1000; x < RACE_LEN * RACE_PX - 400; x += 430 + Math.random() * 260) walls.push(x);
    film.race = { bot, me, lines, bar, icons, walls, pp: 0, rp: 0, h: 0, v: 0, bh: 0, bv: 0, slow: 0, hit: -1, wait: 130, over: false };
    filmSay('Ready? Click to jump!');
    filmAt(scene, 2100, () => film.caption.setText('GO!'));
    filmAt(scene, 3600, () => { if (!film.race.over) film.caption.setText(''); });
}

function updateRace(scene) {
    const r = film.race, jump = scene.input.activePointer.isDown || keys.UP.isDown || keys.W.isDown || keys.SPACE.isDown;
    if (r.wait > 0) { r.wait--; if (r.wait === 0) Sounds.beam(); }
    else if (!r.over) {
        r.pp += r.slow > 0 ? 0.35 : 1;
        r.rp += 0.93;
        if (r.slow > 0) r.slow--;
        if (jump && r.h <= 0) { r.v = 12.5; Sounds.pop(); }
        r.walls.forEach((x, i) => {
            const d = x - r.pp * RACE_PX, bd = x - r.rp * RACE_PX;
            if (Math.abs(d) < 38 && r.h < 34 && r.hit < i) { r.hit = i; r.slow = 40; Sounds.bonk(); scene.cameras.main.shake(150, 0.006); }
            if (bd > 40 && bd < 110 && r.bh <= 0) r.bv = 12;
        });
        if (r.pp >= RACE_LEN || r.rp >= RACE_LEN) {
            r.over = true;
            const won = r.pp >= r.rp;
            filmSay(won ? 'I won! Hooray!' : 'You won! Good race, robot!');
            film.caption.setText(won ? '🏆 You won! +3 ⭐' : '🤖 Good race! +1 ⭐');
            addStars(won ? 3 : 1);
            Sounds.cheer();
            filmAt(scene, 2600, () => endFilm(scene));
        }
    }
    r.v -= 0.62; r.h = Math.max(0, r.h + r.v); if (r.h <= 0) r.v = 0;
    r.bv -= 0.62; r.bh = Math.max(0, r.bh + r.bv); if (r.bh <= 0) r.bv = 0;
    r.me.setPosition(200, 520 - r.h).setAngle(r.slow > 0 ? Math.sin(r.slow) * 10 : -r.v);
    r.bot.setPosition(Phaser.Math.Clamp(200 + (r.rp - r.pp) * RACE_PX * 0.5, 50, 740), 462 - r.bh).setAngle(-r.bv);
    r.lines.clear();
    for (let i = 0; i < 9; i++) r.lines.fillStyle(0x25e6ff, 0.5).fillRect(((i * 110 - r.pp * RACE_PX) % 990 + 990) % 990 - 90, 488, 60, 5);
    for (const x of r.walls) { const sx = 200 + x - r.pp * RACE_PX; if (sx > -30 && sx < 830) r.lines.fillStyle(0xff3f6a, 1).fillRoundedRect(sx - 8, 484, 16, 40, 5).fillStyle(0xffe066, 1).fillRect(sx - 8, 496, 16, 7); }
    const at = k => 150 + Math.min(1, k / RACE_LEN) * 500;
    r.bar.clear().fillStyle(0x2c3e50, 1).fillRoundedRect(140, 112, 520, 12, 6);
    r.icons[0].x = at(r.pp); r.icons[1].x = at(r.rp);
}
