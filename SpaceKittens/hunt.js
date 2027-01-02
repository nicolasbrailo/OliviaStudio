// ===========================
// FIND YOUR WAY HOME: 3 ship pieces hidden on Earth, then fix the ship
// ===========================
// Each Earth place (forest, beach, town) has 4 hiding spots; one of them
// (random each new game) hides a ship piece. Walk up to a spot, or click it,
// to search it. With all 3, the ship still needs the 💎 power
// crystal: through the fish and chip shop (shop.js) to the cyber city.
// Saved: store 'hunt' { where: { forest: 0-3, ... }, found: ['forest', ...] }.
// Searching needs the PLAYER to be steering (autopilot never finds things).

const PIECES = {
    forest: { icon: '🔋', name: 'battery' },
    beach: { icon: '⚙️', name: 'engine' },
    town: { icon: '🗺️', name: 'star map' }
};
const SPOTS = {
    forest: { kind: 'bush', at: [[3, 2.5], [8.5, 2], [9, 7], [4, 7.5]], nope: ['Just a snail! 🐌', 'Just a mushroom! 🍄', 'Only leaves! 🍃'] },
    beach: { kind: 'sand', at: [[2, 4], [5, 6.5], [9, 3], [9.5, 7]], nope: ['Just a shell! 🐚', 'Hello, little crab! 🦀', 'Only sand!'] },
    town: { kind: 'box', at: [[2.5, 4], [5.5, 7.5], [8.5, 3.5], [3, 8]], nope: ['Just an old sock! 🧦', 'An empty box! 📦', 'Just a ball! 🎾'] }
};
const SHIP_AT = { x: 3.2, y: 3.2 };        // in the 'crash' room
let hunt = null, questText = null, hudPieces = [], goalText = null, earthShip = null, nearShip = false;
const spots = [];

function createHunt(scene) {
    hunt = store.get('hunt', null);
    if (!hunt || !hunt.where || !hunt.found) {
        hunt = { where: {}, found: [] };
        for (const k of Object.keys(PIECES)) hunt.where[k] = Math.floor(Math.random() * 4);
        saveHunt();
    }
    for (const k of ['robots', 'radios', 'bolts', 'quest']) if (!hunt[k]) hunt[k] = [];
    for (const [room, S] of Object.entries(SPOTS)) if (planetKey === 'earth' || room !== 'town') S.at.forEach(([x, y], i) => makeSpot(scene, room, S, x, y, i));

    // the broken ship in its crater
    const R = ROOMS.crash, p = gridToWorld(R.x0 + SHIP_AT.x, R.y0 + SHIP_AT.y);
    earthShip = makeSaucer(scene, false).setPosition(p.x, p.y - 22).setAngle(-16).setScale(1.5).setDepth(100 + SHIP_AT.x + SHIP_AT.y);
    earthShip.setSize(110, 60).setInteractive({ useHandCursor: true });
    earthShip.on('pointerdown', (q, lx, ly, e) => {
        e.stopPropagation();
        if (frozen()) return;
        nearShip = false;
        steerTo(R.x0 + SHIP_AT.x + 1.1, R.y0 + SHIP_AT.y + 1.1);
    });
    for (let i = 0; i < 3; i++) {
        const s = scene.add.circle(p.x + 20, p.y - 50, 9, 0x777788, 0.6).setDepth(107);
        scene.tweens.add({ targets: s, y: p.y - 120, x: p.x + 45, scale: 2.2, alpha: 0, duration: 2400, delay: i * 800, repeat: -1 });
    }

    // the pieces you have (top left) and what to do next (top middle)
    scene.add.graphics().setScrollFactor(0).setDepth(1499).fillStyle(0x2c3e50, 0.85).fillRoundedRect(12, 10, 178, 46, 10);
    if (STORY) questText = scene.add.text(100, 33, '', { fontSize: '24px', color: '#fff', fontStyle: 'bold' }).setOrigin(0.5).setScrollFactor(0).setDepth(1500);
    else hudPieces = [...Object.entries(PIECES), ['crystal', { icon: '💎' }]].map(([k, P], i) =>
        ({ k, t: scene.add.text(38 + i * 42, 33, P.icon, { fontSize: '26px' }).setOrigin(0.5).setScrollFactor(0).setDepth(1500) }));
    goalText = scene.add.text(430, 33, '', { fontSize: '17px', color: '#fff', fontStyle: 'bold', backgroundColor: '#2c3e50dd', padding: { x: 10, y: 6 } })
        .setOrigin(0.5).setScrollFactor(0).setDepth(1500);
}

function saveHunt() { store.set('hunt', hunt); }
function piecesLeft() { return Object.keys(PIECES).length - hunt.found.length; }

function showGoal() {
    for (const h of hudPieces) h.t.setAlpha((h.k === 'crystal' ? robotsLeft() === 0 : hunt.found.includes(h.k)) ? 1 : 0.25);
    if (STORY) { questText.setText(`${STORY.icon} ${hunt.quest.length}/${STORY.things.length}`); goalText.setText(questGoal()); return; }
    const n = piecesLeft(), r = robotsLeft(), at = player.room;
    goalText.setText(at === 'home' ? 'You are home! 💜' : at === 'upstairs' ? 'Upstairs! 🛏️' : at === 'house' ? 'Your house! Drag things! 🏠'
        : n ? `Find ${n} ship piece${n > 1 ? 's' : ''}! 🔎`
        : r === 0 && at === 'cyberUp' && kingHungry() ? 'Feed King Muncher! 👑🍟'
        : r === 0 ? (at === 'cyberUp' ? 'Go into the portal! 🌀' : 'Go to the portal at the top! 🌀')
        : CITY.includes(at) ? `Free ${r} robot${r > 1 ? 's' : ''}! 🤖`
        : at === 'vent' ? 'Crawl through the vent! 💨'
        : at === 'shop' ? (hunt.chips ? 'Go into the vent! 💨' : 'Take the old chips! 🍟')
        : 'Go to the fish shop in town! 🐟');
}

// A bush, a pile of sand or a box you can look in
function makeSpot(scene, room, S, x, y, i) {
    const R = ROOMS[room], p = gridToWorld(R.x0 + x, R.y0 + y);
    const g = scene.add.graphics().setPosition(p.x, p.y).setDepth(100 + x + y);
    if (S.kind === 'bush') {
        g.fillStyle(PLANET.bush[0], 1).fillCircle(-18, -12, 16).fillCircle(18, -12, 16).fillCircle(0, -20, 21);
        g.fillStyle(PLANET.bush[1], 1).fillCircle(-14, -17, 10).fillCircle(14, -18, 10).fillCircle(0, -28, 12);
        g.fillStyle(PLANET.bush[2], 1).fillCircle(-20, -12, 3).fillCircle(8, -22, 3).fillCircle(20, -9, 3).fillCircle(-5, -10, 3);
    } else if (S.kind === 'sand') {
        g.fillStyle(PLANET.pile[0], 1).fillEllipse(0, -2, 70, 26);
        g.fillStyle(PLANET.pile[1], 1).fillTriangle(-28, -4, 28, -4, 0, -36).fillEllipse(0, -5, 56, 16);
        g.lineStyle(3, 0x8a5a3a, 1).lineBetween(0, -34, 0, -54);
        g.fillStyle(0xff5d7a, 1).fillTriangle(1, -54, 1, -42, 18, -48);
    } else {
        g.fillStyle(0xa8743f, 1).fillPoints([{ x: -26, y: -32 }, { x: 0, y: -19 }, { x: 0, y: 8 }, { x: -26, y: -5 }], true);
        g.fillStyle(0xc08a50, 1).fillPoints([{ x: 26, y: -32 }, { x: 0, y: -19 }, { x: 0, y: 8 }, { x: 26, y: -5 }], true);
        g.fillStyle(0xdcae74, 1).fillPoints([{ x: -26, y: -32 }, { x: 0, y: -45 }, { x: 26, y: -32 }, { x: 0, y: -19 }], true);
        g.lineStyle(4, 0xf0d9a8, 1).lineBetween(-13, -38, 13, -25);
    }
    const spot = { room, i, gx: R.x0 + x, gy: R.y0 + y, g, done: false, nope: S.nope[i % S.nope.length] };
    g.setInteractive(new Phaser.Geom.Rectangle(-34, -54, 68, 64), Phaser.Geom.Rectangle.Contains);
    g.input.cursor = 'pointer';
    g.on('pointerdown', (q, lx, ly, e) => {
        e.stopPropagation();
        if (frozen()) return;
        spot.done = false;                          // you may look again
        steerTo(spot.gx + 0.5, spot.gy + 0.5);      // stand just in front
    });
    spots.push(spot);
}

function updateHunt(scene) {
    if (player.idle > AUTOPILOT_AFTER) return;
    if (player.z > 20) return;                               // jumping over it
    for (const S of spots) {
        if (S.done || S.room !== player.room || Math.hypot(S.gx - player.gx, S.gy - player.gy) > 0.85) continue;
        S.done = true;
        searchSpot(scene, S);
    }
    if (player.room === 'crash' && SHIP_AT) {
        const near = Math.hypot(ROOMS.crash.x0 + SHIP_AT.x - player.gx, ROOMS.crash.y0 + SHIP_AT.y - player.gy) < 1.9;
        if (near && !nearShip && STORY) {
            if (hunt.gift) { portalFilm(scene); return; }
            say(player, STORY.broken, 4500);
        } else if (near && !nearShip) {
            const n = piecesLeft();
            say(player, n ? `My ship is broken! I need ${n} more piece${n > 1 ? 's' : ''}!`
                : 'It only needs a power crystal now! Maybe under the old fish and chip shop?', 4500);
        }
        nearShip = near;
    }
}

function dropClue(S) { if (S.clue) { S.clue.scene.tweens.killTweensOf(S.clue); S.clue.destroy(); S.clue = null; } }

function searchSpot(scene, S) {
    Sounds.rustle();
    scene.tweens.add({ targets: S.g, angle: { from: -7, to: 7 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => S.g.setAngle(0) });
    const P = PIECES[S.room];
    if (STORY || hunt.where[S.room] !== S.i || hunt.found.includes(S.room)) { say(player, S.nope, 2200); return; }
    hunt.found.push(S.room);
    addStars(1, S.g.x + 40, S.g.y - 60);
    dropClue(S);
    saveHunt();
    Sounds.cheer();
    player.waveT = 90;
    const t = scene.add.text(S.g.x, S.g.y - 40, P.icon, { fontSize: '48px' }).setOrigin(0.5).setDepth(1455);
    scene.tweens.add({ targets: t, y: S.g.y - 130, scale: 1.5, duration: 900, ease: 'Back.out' });
    scene.tweens.add({ targets: t, alpha: 0, delay: 1700, duration: 500, onComplete: () => t.destroy() });
    say(player, piecesLeft() ? `I found the ${P.name}!` : `I found the ${P.name}! Now I only need a power crystal!`, 4000);
    showGoal();
}
