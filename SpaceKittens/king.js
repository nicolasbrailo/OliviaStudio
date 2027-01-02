// ===========================
// 👑 KING MUNCHER guards the portal (top of the cyber city)
// ===========================
// Too close = gulp (like any muncher: spat out, nothing lost). Throw him
// KING_WANTS chips from further away: then he is full, gives you his crown
// (a hat, design.js), rolls aside and sleeps. Saved: hunt.king = chips eaten.

const KING_WANTS = 6, KING_AT = { x: 4.1, y: 3.7 }, KING_BED = { x: 1.6, y: 4.6 };
let king = null;

function kingHungry() { return (hunt.king || 0) < KING_WANTS; }

function createKing(scene) {
    const at = kingHungry() ? KING_AT : KING_BED;
    king = cityThing(scene, { room: 'cyberUp', ...at }, 120, 120, { name: 'king', voice: { v: 'norman', rate: 0.9 }, chew: 0, full: 0, t: 0 });
    king.big = scene.add.container(0, 0).setScale(1.9 + (hunt.king || 0) * 0.07);
    king.shut = muncherFace(scene, 0x5a3fd0, false); king.open = muncherFace(scene, 0x5a3fd0, true);
    king.crown = scene.add.graphics();
    king.crown.fillStyle(0xffd23f, 1).fillPoints([[-16, -50], [-18, -68], [-8, -59], [0, -72], [8, -59], [18, -68], [16, -50]].map(([x, y]) => ({ x, y })), true);
    king.crown.fillStyle(0xff5d7a, 1).fillCircle(0, -56, 3);
    king.big.add([king.shut, king.open, king.crown]);
    king.crown.setVisible(kingHungry());
    king.zzz = scene.add.text(40, -110, '💤', { fontSize: '30px' }).setOrigin(0.5).setVisible(!kingHungry());
    king.sprite.add([king.big, king.zzz]);
}

function updateKing(scene) {
    updateBubble(king);
    if (player.room !== 'cyberUp') { king.hello = false; return; }
    king.t++;
    let open = false;
    if (kingHungry()) {
        const d = Math.hypot(king.gx - player.gx, king.gy - player.gy);
        if (!king.hello && d < 6 && safeT <= 0) { king.hello = true; say(king, 'I am King Muncher! Bring me chips!', 3500); }
        for (const c of chips.filter(c => c.king && c.landed)) {
            if (++c.wait < 15) { open = true; continue; }
            dropChip(c);
            king.chew = 40;
            if (!c.mine) continue;                           // a friend's chip: their game counts it
            hunt.king = (hunt.king || 0) + 1;
            saveHunt();
            Sounds.munch();
            kingGrows(scene);
        }
        if (king.chew > 0) { king.chew--; open = king.chew % 14 < 7; }
        else if (d < 3 && king.t % 40 < 20) open = true;
        if (d < 1.25 && tasty()) gulp(king);
    }
    king.open.setVisible(open); king.shut.setVisible(!open);
    king.big.y = Math.sin(king.t * 0.05) * 2;
}

function kingGrows(scene) {
    scene.tweens.add({ targets: king.big, scale: 1.9 + hunt.king * 0.07, duration: 300, ease: 'Back.out' });
    if (kingHungry()) showBubble(king, `More! More! ${hunt.king}/${KING_WANTS} 🍟`, 2000); else kingFull(scene);
}

function kingFull(scene) {
    Sounds.boom();                                       // BURP
    say(king, 'BURP! I am so full! Take my crown, little kitten!', 4500);
    king.crown.setVisible(false);
    getHat(scene, 'crown', null);
    const R = ROOMS.cyberUp, p = gridToWorld(R.x0 + KING_BED.x, R.y0 + KING_BED.y);
    king.gx = R.x0 + KING_BED.x; king.gy = R.y0 + KING_BED.y;
    scene.tweens.add({ targets: king.sprite, x: p.x, y: p.y, delay: 1200, duration: 1400, onComplete: () => { king.zzz.setVisible(true); king.sprite.setDepth(100 + KING_BED.x + KING_BED.y); } });
    showGoal();
}
