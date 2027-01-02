// ===========================
// 🚀 FLY THE SHIP YOURSELF: dodge space rocks on the way home
// ===========================
// Part of portalFilm (crash.js): film.fly exists while you steer. Mouse /
// finger up and down, or arrows / W S. A rock only bonks you back a bit;
// you can't lose. ⭐ you catch are yours to spend in the star shop (house.js).

const FLY_FRAMES = 60 * 22;

function startFlight(scene, ship, onDone) {
    const bar = filmAdd(scene.add.graphics());
    film.fly = { rnd: new Phaser.Math.RandomDataGenerator([String(online.ship ? online.ship.seed : Math.random())]), ship, bar, things: [], dist: 0, t: 0, stars: 0, dizzy: 0, py: scene.input.activePointer.y, aim: 300, onDone };
    film.starT = filmAdd(scene.add.text(60, 560, '⭐ 0', { fontSize: '26px', color: '#fff', fontStyle: 'bold' }).setOrigin(0.5));
    filmSay(shipMates().length ? 'Dodge the rocks! Steer together!' : 'Dodge the rocks! Move up and down!');
    ship.setAngle(0);
    filmTween(scene, { targets: ship, x: 150, scale: 1.1, duration: 800 });
}

function updateFlight(scene) {
    const F = film.fly, S = F.ship, p = scene.input.activePointer;
    F.t++; F.dist++;
    if (F.t === 240) film.caption.setText('');
    if (Math.abs(p.y - F.py) > 2 || p.isDown) { F.aim = p.y; F.py = p.y; }
    if (keys.UP.isDown || keys.W.isDown) F.aim = S.y - 40; else if (keys.DOWN.isDown || keys.S.isDown) F.aim = S.y + 40;
    F.aim = Phaser.Math.Clamp(F.aim, 110, 510);
    const to = steerTogether(F.aim), v = Phaser.Math.Clamp(to - S.y, -6, 6);
    S.y += v;
    S.setAngle(F.dizzy > 0 ? Math.sin(F.dizzy * 0.5) * 25 : v * 1.5);
    if (F.dizzy > 0) F.dizzy--;

    if (F.t > 60 && F.t % 42 === 0 && F.dist < FLY_FRAMES - 120) {
        const R = F.rnd, star = R.frac() < 0.35, y = 110 + R.frac() * 400, r = 18 + R.frac() * 16;       // friends in the ship get the same rocks
        const o = star ? scene.add.star(850, y, 5, 9, 19, 0xffe066).setStrokeStyle(2, 0x2e2b27) : scene.add.graphics().setPosition(850, y);
        if (!star) { o.fillStyle(0x8a7a70, 1).fillCircle(0, 0, r).fillCircle(r * 0.5, r * 0.4, r * 0.7); o.fillStyle(0x6c5e55, 1).fillCircle(-r * 0.3, -r * 0.2, r * 0.28).fillCircle(r * 0.5, r * 0.4, r * 0.24); }
        F.things.push({ o: filmAdd(o), star, r: star ? 20 : r, v: 4.5 + R.frac() * 2.5 });
    }
    for (let i = F.things.length - 1; i >= 0; i--) {
        const T = F.things[i];
        T.o.x -= T.v; T.o.angle += T.star ? 3 : -2;
        const dx = (T.o.x - S.x) / (T.r + 50), dy = (T.o.y - S.y) / (T.r + 26), hit = dx * dx + dy * dy < 1;
        if (hit && T.star) { F.stars++; addStars(1); film.starT.setText(`⭐ ${F.stars}`); }
        else if (hit && F.dizzy <= 0) { F.dizzy = 50; F.dist = Math.max(0, F.dist - 100); Sounds.bonk(); scene.cameras.main.shake(180, 0.008); }
        if ((hit && (T.star || F.dizzy === 50)) || T.o.x < -60) { T.o.setVisible(false); F.things.splice(i, 1); }
    }
    const k = Math.min(1, F.dist / FLY_FRAMES);
    F.bar.clear().fillStyle(0x2c3e50, 1).fillRoundedRect(130, 548, 470, 22, 11).fillStyle(0x7dffb0, 1).fillRoundedRect(130, 548, Math.max(22, 470 * k), 22, 11);
    if (k >= 1) { F.things.forEach(T => T.o.setVisible(false)); F.bar.clear(); const done = F.onDone; film.fly = null; done(); }
}
