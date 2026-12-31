// ===========================
// THE DARK: flashlight, candles, lightning
// ===========================
// A half-size canvas painted black every frame, with holes rubbed out for
// the flashlight cone, a glow round the player and the candles. It sits
// above the rooms (depth 1300) and below glowing eyes (1310) and labels.
// The flashlight points at the mouse, or where you walk with the keys.
// Flicker and lightning are slow fades on purpose: no fast flashing.

let dark = null;

function createDark(scene) {
    const tex = scene.textures.createCanvas('darkTex', 400, 300);
    tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    dark = {
        tex, ctx: tex.getContext(), angle: 0, night: 0.87, want: 0, power: 1, powerWant: 1, flickT: 0, flash: 0, stormT: 60 * 12, thunderT: 0, t: 0,
        image: scene.add.image(400, 300, 'darkTex').setScale(2).setScrollFactor(0).setDepth(1300)
    };
    scene.input.on('pointermove', p => {
        const cam = scene.cameras.main, s = player.sprite;
        dark.want = Math.atan2(p.y - (s.y - 34 - cam.scrollY), p.x - (s.x - cam.scrollX));
    });
}
function lightTowards(dx, dy) { dark.want = Math.atan2(dy, dx); }
function dimLight(frames) { dark.powerWant = 0.45; dark.flickT = frames; }

// Owner: "galaxy has to always be able to see in the dark": when you ARE Galaxy (animal story or 🎭 Play as)
const catEyes = () => !!(bonus && bonus.tale) || !!player.skinned && skinNow() === CAT_NAME;

function updateDark(scene) {
    const D = dark, c = D.ctx, cam = scene.cameras.main;
    D.t++;
    D.angle = Phaser.Math.Angle.RotateTo(D.angle, D.want, 0.14);
    // the light goes weak when IT is close
    if (--D.flickT <= 0) {
        const near = monsterDistance();
        D.powerWant = near === 0 ? 0.85 + Math.random() * 0.15 : 1;
        D.flickT = 25 + Math.floor(Math.random() * 40);
    }
    D.power += (D.powerWant - D.power) * 0.12;
    // lightning, then thunder a moment later
    if (['house', 'city'].includes(phase) && !winT && --D.stormT <= 0) { D.flash = 1; D.stormT = 60 * 40 + Math.floor(Math.random() * 60 * 40); D.thunderT = 35; }
    if (D.thunderT > 0 && --D.thunderT === 0) Sounds.thunder();
    D.flash *= 0.955;

    const hiding = !!player.hidden;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, 400, 300);
    // the dream is purple and half light; when the tower wins, the sun comes up
    const dream = phase === 'dream' || !!(bonus && bonus.purple), day = phase === 'morning';
    D.night += ((bonus ? (veryScary && bonus.night > 0.1 ? Math.max(bonus.night, Math.min(0.9, bonus.night + (ultra() ? 0.2 : 0.13))) : bonus.night) : winT ? 0.05 : ending ? 0.55 : dream ? (ultra() ? 0.84 : veryScary ? 0.76 : 0.62) : day ? 0.06 : hiding ? 0.8 : ultra() ? 0.95 : 0.87) - D.night) * (winT ? 0.02 : 0.08);
    c.fillStyle = `rgba(${dream ? '34,16,58' : '3,4,12'},${Math.max(0, D.night - D.flash * 0.25) * (1 - powerLight()) * (catEyes() ? 0.25 : 1)})`;
    c.fillRect(0, 0, 400, 300);
    c.globalCompositeOperation = 'destination-out';
    const glow = (x, y, r, a) => {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.65})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; return g;
    };
    const R = ROOMS[currentRoomKey];
    R.candles.forEach((k, i) => {
        if ((k.tower && !towerLit) || k.out) return;
        const p = gridToWorld(R.x0 + k.x, R.y0 + k.y), x = (p.x - cam.scrollX) / 2, y = (p.y - (k.h || 0) - 14 - cam.scrollY) / 2;
        const r = (k.tower ? 120 : k.lamp ? 58 : 40) + Math.sin(D.t * 0.11 + i) * 2 + Math.sin(D.t * 0.047) * 3;
        glow(x, y, r, 0.6); c.fillRect(0, 0, 400, 300);
    });
    const px = (player.sprite.x - cam.scrollX) / 2, py = (player.sprite.y - 34 - cam.scrollY) / 2;
    glow(px, py, hiding ? 24 : bonus ? 70 : 38, hiding ? 0.35 : 0.6 * D.power + 0.15); c.fillRect(0, 0, 400, 300);
    if (petLight()) { glow((mate.sprite.x - cam.scrollX) / 2, (mate.sprite.y - 20 - cam.scrollY) / 2, 125, 0.8); c.fillRect(0, 0, 400, 300); }      // Galaxy is your pet: her green eyes light the way (galaxy.js)
    if (twoReady()) { glow((partner.sprite.x - cam.scrollX) / 2, (partner.sprite.y - 34 - cam.scrollY) / 2, 62, 0.7); c.fillRect(0, 0, 400, 300); }      // player 2 has a lamp (two.js)
    if (!hiding && !dream && !day && !bonus) {          // no flashlight in the dream
        for (const [half, a] of [[0.62, 0.25], [0.57, 0.28], [0.52, 0.32], [0.47, 0.36], [0.42, 0.42], [0.36, 0.5], [0.3, 0.5]]) {
            const reach = 190;
            glow(px, py, reach, a * D.power);
            c.beginPath(); c.moveTo(px, py); c.arc(px, py, reach, D.angle - half, D.angle + half); c.closePath(); c.fill();
        }
    }
    if (blackout > 0.01) {        // the light dies (frights.js)
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = `rgba(2,2,8,${catEyes() ? Math.min(blackout * 0.97, 0.35) : blackout * 0.97})`; c.fillRect(0, 0, 400, 300);
    }
    D.tex.refresh();
}
