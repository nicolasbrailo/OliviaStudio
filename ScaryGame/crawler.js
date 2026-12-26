// ===========================
// SKITTERBONE, the crawler: the one who was counting
// (owner: "you name it something ultra scary")
// ===========================
// Owner: "make a monster that crawls on the floor that was counting with the
// boss and the family that died was the bosses family". It is the voice in the
// dark (DARK_VOICE), it shows
// itself when you solve the boss's mystery (secrets.js solveBoss), and it is
// who the family hid from. IT, the smiling one, was only ever a lost boy.
// crawlerVisit(kind, line, then): it crawls to you, looks, and is gone.
// Never touches you there. No blood: long limbs, long hair, red eyes.

// Owner: "make it so that the crawler is playing the music aswell": it carries a
// music box. The music is louder when it is near (music.near), and stops when
// it runs away. musicKnown = you have worked that out.

let crawler = null, musicKnown = false;
function musicReveal() {
    if (musicKnown) return [];
    musicKnown = true;
    return [[partner, 'Did you see the music box on its back? IT plays the music!'], [player, 'So that is why the music follows us. It is always close to us.']];
}

function createCrawler(scene) {
    const W = 84, H = 46, tex = scene.textures.createCanvas('crawlTex', W * 3, H), c = tex.getContext();
    const limb = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    for (let f = 0; f < 3; f++) {
        c.save(); c.translate(f * W, 0);
        const s = f === 1 ? 5 : f === 2 ? -5 : 0, skin = '#a5a2b0', back = '#75727f';
        limb([[22, 22], [16 + s, 5], [8 + s, 43]], 4, back); limb([[52, 20], [60 - s, 4], [70 - s, 43]], 4, back);          // far arm and leg, elbows up high
        c.fillStyle = '#35313f'; c.beginPath(); c.moveTo(16, 24); c.quadraticCurveTo(34, 8, 56, 17); c.lineTo(55, 28); c.quadraticCurveTo(36, 24, 18, 32); c.fill();
        for (let i = 0; i < 6; i++) { c.fillStyle = '#4d4859'; c.beginPath(); c.arc(23 + i * 6, 18 - Math.sin(i / 5 * 3.14) * 4, 1.6, 0, 7); c.fill(); }       // bony back
        // the music box on its back: a gold box with a crank and an open lid
        c.fillStyle = '#7a5a20'; c.fillRect(29, 4, 17, 12); c.fillStyle = '#e0b64e'; c.fillRect(30, 5, 15, 10); c.fillStyle = '#9c2f3a'; c.fillRect(30, 9, 15, 2);
        limb([[29, 3], [44, -1]], 2, '#e0b64e'); limb([[45, 10], [49, 10], [49, 6 + Math.abs(s) * 0.9]], 1.6, '#e8dfc4');
        limb([[20, 26], [10 - s, 10], [3 - s, 44]], 4, skin); limb([[54, 24], [58 + s, 9], [62 + s, 44]], 4, skin);
        for (const q of [-3, 0, 3]) limb([[62 + s, 43], [66 + s + q, 45]], 1.3, skin);
        c.fillStyle = '#c9c5cf'; c.beginPath(); c.ellipse(66, 22, 8, 10, 0.35, 0, 7); c.fill();
        c.fillStyle = '#060509'; for (const [x, y] of [[65, 20], [71, 22]]) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
        c.beginPath(); c.ellipse(67, 28.5, 3.4, 1.8, 0.4, 0, 7); c.fill();
        c.fillStyle = '#17141d'; c.beginPath(); c.moveTo(56, 20); c.quadraticCurveTo(62, 7, 73, 13); c.quadraticCurveTo(64, 14, 62, 22); c.lineTo(61, 40); c.lineTo(56, 34); c.lineTo(54, 42); c.fill();        // hair to the floor
        c.restore();
        tex.add(f, 0, f * W, 0, W, H);
    }
    tex.refresh();
    crawler = { room: null, gx: 0, gy: 0, path: [], walkT: 0, sprite: scene.add.sprite(0, 0, 'crawlTex', 0).setOrigin(0.5, 0.95).setScale(1.6).setVisible(false) };
}
function crawlerEyes(g, s, r = 2.6) {
    const k = s.flipX ? -1 : 1, z = s.scaleX;
    for (const [x, y] of [[65, 20], [71, 22]]) { const ex = s.x + k * (x - 42) * z, ey = s.y - (43.7 - y) * z; g.fillStyle(0xff2a2a, 0.3).fillCircle(ex, ey, r * 2.4).fillStyle(0xff4a3a, 1).fillCircle(ex, ey, r); }
}

function crawlerVisit(kind, line, then) {
    const C = crawler, s = C.sprite, R = ROOMS[player.room], tile = o => [Math.floor(o.gx - R.x0), Math.floor(o.gy - R.y0)];
    const a = randomFreeTile(player.room, 3.2) || randomFreeTile(player.room, 2), T = tilesNear().filter(o => Math.hypot(o.gx - partner.gx, o.gy - partner.gy) > 1.4),
        near = T.filter(o => o.d > 1.6 && o.d < 3).sort((p, q) => q.gx + q.gy - p.gx - p.gy)[0] || T[0] || tilesNear()[0],        // in front, where you see it
        b = randomFreeTile(player.room, 3) || a;
    const go = to => { const [x, y] = tile(to); C.path = findPath(C, (p, q) => p === x && q === y) || []; };
    let step = 0, t0 = 0;
    beginFright(kind, t => {
        frightEyes.clear();
        if (t === 1) { blackWant = 0.62; Sounds.scrape(); caption('Shhh. Something is moving on the floor...', 170); }
        if (step === 0 && t > 70) { step = 1; Object.assign(C, { room: player.room, gx: a.gx, gy: a.gy, walkT: 0 }); go(near); s.setAlpha(1).setVisible(true); }
        if (step === 0) return;
        const m = stepPath(C, step === 1 ? 0.055 : step === 3 ? 0.11 : 0);
        C.walkT++;
        if (m) { faceTowards(s, m.dx, m.dy); if (C.walkT % 26 === 0) Sounds.scrape(); }
        s.setFrame(m ? 1 + Math.floor(C.walkT / 9) % 2 : 0);
        placeSprite(C);
        if (step === 1 && (!C.path.length || t > 520)) {
            step = 2; t0 = t; C.path = [];
            const dx = player.sprite.x - s.x; if (Math.abs(dx) > 1) s.setFlipX(dx < 0);          // it looks at you
            Sounds.breath(); speak(DARK_VOICE, line); caption(`"${line}"`, 150);
        }
        if (step === 2) { blackWant = 0.15; dark.want = Math.atan2(s.y - 30 - player.sprite.y + 34, s.x - player.sprite.x); }        // your light finds it
        if (step === 2 && t - t0 > 190) { step = 3; t0 = t; blackWant = 0.6; go(b); if (veryScary) Sounds.dread(); }
        if (step === 3) {
            s.setAlpha(Math.max(0, 1 - (t - t0) / 70));
            if (t - t0 > 85) { endFright(); then(); return; }
        }
        music.near = 1.9;
        if (C.walkT % 26 === 5) floatText(s.scene, s.x + (C.walkT % 52 === 5 ? 14 : -14), s.y - 70, C.walkT % 52 === 5 ? '♪' : '♫', '#d9b8ff');
        if (step === 3 && Sounds.ctx) music.hush = Sounds.ctx.currentTime + 7;          // gone, and the music with it
        if (s.alpha > 0.3) crawlerEyes(frightEyes, s);
    });
}
