// ===========================
// LITTLE FILMS: the crash (start) and flying home (end)
// ===========================
// Owner asked: "its where you crash from space in to earth and you are the
// only kitten and you have to find your way home".
// While `cutscene` is true the game is frozen (frozen()) and Esc does
// nothing. ⏭ Skip jumps to the end. Everything made for a film goes in
// film.bits / film.timers, so endFilm can clear it all.
// Saved: store 'crashed' = the first film has been seen.

let cutscene = false, film = null, againBtn = null;

function frozen() { return titleOpen || gamePaused || cutscene || menuOpen || !!blend; }

// The kitten's flying saucer (a container; centre = the middle of the disc)
function makeSaucer(scene, withKitten = true) {
    const c = scene.add.container(0, 0), back = scene.add.graphics(), front = scene.add.graphics();
    back.fillStyle(0xa8ecff, 0.35).fillEllipse(0, -16, 52, 50);
    c.front = front;
    paintShip(c);
    c.add(back);
    if (withKitten) {                                        // you, and the friends who fly with you (ship.js)
        const crew = ['playerTex', ...shipMates().map(o => o.key)], n = crew.length;
        crew.reverse().forEach((k, i) => c.add(scene.add.sprite((i - (n - 1) / 2) * 15, 4, k, FRAME.STAND).setOrigin(0.55, 0.95).setScale(n > 1 ? 1 : 1.25)));
    }
    c.add(front);
    return c;
}

// The ship's colour comes from the star shop (house.js)
function paintShip(c) {
    const g = c.front.clear(), [dark, light] = shipColours();
    g.fillStyle(0xd8f8ff, 0.3).fillEllipse(0, -16, 52, 50);
    g.fillStyle(dark, 1).fillEllipse(0, 4, 110, 30);
    g.fillStyle(light, 1).fillEllipse(0, 0, 98, 18);
    [-38, -19, 0, 19, 38].forEach((x, i) => g.fillStyle(i % 2 ? 0xffe066 : 0x7dffb0, 1).fillCircle(x, 8, 4));
}

function startFilm(scene, onEnd) {
    cutscene = true;
    player.path = [];
    glitchStops();
    film = { bits: [], timers: [], onEnd };
    const bg = dimScreen(scene, 3500, 1);
    bg.fillStyle(0x0b0a1f, 1).fillRect(0, 0, 800, 600);
    drawStarDots(bg, 'film');
    filmAdd(bg);
    film.caption = filmAdd(scene.add.text(400, 60, '', { fontSize: '30px', color: '#ffe066', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 7 }).setOrigin(0.5));
    film.caption.setDepth(3520);
    film.bits.push(bigButton(scene, 710, 560, '⏭ Skip', () => endFilm(scene), { depth: 3530, w: 140, h: 48, color: 0x6a6a78 }));
}
function filmAdd(o) { o.setScrollFactor(0); if (o.depth < 3500) o.setDepth(3510); film.bits.push(o); return o; }
function filmAt(scene, ms, fn) { film.timers.push(scene.time.delayedCall(ms, fn)); }
function filmSay(text) { film.caption.setText(text); speak(player, text); }
function filmTween(scene, o) { scene.tweens.add(o); }

function endFilm(scene) {
    if (!film) return;
    const f = film;
    film = null;
    f.timers.forEach(t => t.remove());
    f.bits.forEach(b => { scene.tweens.killTweensOf(b); b.destroy(); });
    cutscene = false;
    f.onEnd();
    scene.cameras.main.fadeIn(400, 255, 255, 255);
}

function drawEarth(g) {
    g.fillStyle(0x9fd8ff, 0.25).fillCircle(0, 0, 212);
    g.fillStyle(PLANET.ocean, 1).fillCircle(0, 0, 195);
    g.fillStyle(PLANET.land, 1).fillEllipse(-70, -75, 130, 85).fillEllipse(-95, -35, 70, 70).fillEllipse(65, -35, 100, 120)
        .fillEllipse(80, 30, 70, 90).fillEllipse(-40, 70, 90, 110);
    g.fillStyle(0xffffff, 0.75).fillEllipse(-10, -120, 120, 20).fillEllipse(95, -85, 90, 16).fillEllipse(-110, 20, 90, 16).fillEllipse(30, 90, 110, 18);
}

// 💥 You fly along, a space rock bumps you, and down you go to Earth
function crashFilm(scene) {
    startFilm(scene, () => {
        store.set('crashed', true);
        Sounds.boom();
        scene.cameras.main.shake(400, 0.01);
        say(player, `Ouch! I crashed on ${PLANET.name}! ${STORY ? STORY.start : 'I want to go home!'}`, 5000);
    });
    const earth = filmAdd(scene.add.graphics().setPosition(600, 480));
    drawEarth(earth);
    const ship = filmAdd(makeSaucer(scene)).setPosition(-90, 200).setScale(1.5);
    const rock = filmAdd(scene.add.graphics().setPosition(900, 60));
    rock.fillStyle(0x8a7a70, 1).fillCircle(0, 0, 26).fillCircle(14, 10, 20);
    rock.fillStyle(0x6c5e55, 1).fillCircle(-8, -6, 7).fillCircle(12, 10, 6);

    filmSay('Wheee! I love flying in space!');
    filmTween(scene, { targets: ship, x: 300, duration: 2800, ease: 'Sine.out' });
    filmTween(scene, { targets: ship, y: 180, duration: 500, yoyo: true, repeat: 2, ease: 'Sine.inOut' });
    filmAt(scene, 2600, () => filmTween(scene, { targets: rock, x: 355, y: 175, angle: -300, duration: 900 }));
    filmAt(scene, 3500, () => {
        Sounds.bonk();
        scene.cameras.main.shake(300, 0.012);
        filmSay('Uh oh!');
        filmTween(scene, { targets: rock, x: 700, y: -80, angle: 300, duration: 900 });
        filmTween(scene, { targets: ship, angle: 25, duration: 120, yoyo: true, repeat: 4 });
    });
    filmAt(scene, 4700, () => {
        Sounds.fall();
        film.caption.setText('Aaaah! Down we go!');
        const fire = filmAdd(scene.add.text(ship.x, ship.y, '🔥', { fontSize: '44px' }).setOrigin(0.5));
        fire.setDepth(3509);
        filmTween(scene, { targets: fire, x: 560, y: 375, scale: 0.3, duration: 2000, ease: 'Quad.in' });
        filmTween(scene, { targets: ship, x: 570, y: 390, scale: 0.15, angle: 740, duration: 2000, ease: 'Quad.in' });
    });
    filmAt(scene, 6700, () => {
        Sounds.boom();
        scene.cameras.main.shake(500, 0.02);
        filmAdd(scene.add.text(570, 390, '💥', { fontSize: '90px' }).setOrigin(0.5));
        ship.setVisible(false);
    });
    filmAt(scene, 7600, () => endFilm(scene));
}

// 💎 Out of the cyber portal with the power crystal, into the fixed ship, and home
function portalFilm(scene) { if (!sameStops(scene) && !waitForFriends(scene)) flyHome(scene); }
function flyHome(scene) {
    startFilm(scene, () => {
        placeInRoom('home', 6, 6);
        lookAtRoom(scene, 'home');
        showGoal();
        showAgain(scene);
        Sounds.cheer();
        player.waveT = 120;
        say(player, 'Hooray! I found my way home!', 5000);
    });
    savePlayerAs('home');                 // closing the game mid-film loses nothing
    const earth = filmAdd(scene.add.graphics().setPosition(130, 560));
    drawEarth(earth);
    const home = filmAdd(scene.add.graphics().setPosition(590, 260).setScale(0));
    home.fillStyle(0xfff2b0, 1).fillTriangle(-118, -60, -50, -122, -112, -172).fillTriangle(118, -60, 50, -122, 112, -172);   // kitten ears!
    home.fillStyle(0x9b6ad6, 1).fillCircle(0, 0, 130);
    home.fillStyle(0xff9ecb, 1).fillEllipse(-40, -40, 90, 40).fillEllipse(50, 30, 80, 50).fillEllipse(-30, 70, 70, 26);
    const ship = filmAdd(makeSaucer(scene)).setPosition(190, 380).setScale(0.3);
    filmSay(STORY ? STORY.fly : `The crystal works! Bye bye, ${PLANET.name}!`);
    Sounds.beam();
    filmTween(scene, { targets: ship, x: 330, y: 330, scale: 1.4, duration: 2600, ease: 'Sine.inOut' });
    filmAt(scene, 2700, () => {
        filmTween(scene, { targets: earth, x: -260, duration: 1500 });
        startFlight(scene, ship, () => {                 // flight.js: you steer!
            filmSay('There it is! My home planet!');
            ship.setAngle(0);
            filmTween(scene, { targets: home, scale: 1, duration: 1800 });
            filmTween(scene, { targets: ship, x: 590, y: 250, scale: 0.15, duration: 2400, delay: 500, ease: 'Sine.in' });
            filmAt(scene, 3000, () => endFilm(scene));
        });
    });
}

// At home: a big button to play it all again
function showAgain(scene) {
    if (againBtn) return;
    againBtn = bigButton(scene, 400, 555, '💥 Crash again!', () => { if (!gamePaused) choosePlanet(scene, 4200); }, { depth: 1500, w: 260, color: 0xd9603a });
}
