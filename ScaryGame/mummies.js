// ===========================
// THE BOMB and THE TOILET PAPER MONSTERS
// ===========================
// Owner asked: "a bomb comes down and made some monsters wrapped in toilet
// paper and covered in red and if you go close to them they spray sand".
// A cartoon bomb (nobody gets hurt) falls in the dream city, and again in
// the real one. The red is PAINT, never blood. They only wander; within
// SAND_NEAR tiles they puff sand at you: step back in time and it misses,
// otherwise the screen goes sandy and you walk slowly for a moment.
// dropBomb(scene, x, y, line, then) - clearMummies() - sandT > 0 = sandy.

const SAND_NEAR = 2.1, SAND_REACH = 2.6;
let mummies = [], bomb = null, sandT = 0, sandBits = [], sandG = null, sandScreen = null, crater = null;

function createMummies(scene) {
    const W = 36, H = 50, tex = scene.textures.createCanvas('mummyTex', W * 3, H), c = tex.getContext();
    for (let f = 0; f < 3; f++) {          // walk A, walk B, arms out
        c.save(); c.translate(f * W, 0);
        const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
        const paper = '#f3efe6', fold = '#c9c2b4', red = '#d8323c', leg = f === 0 ? 2 : f === 1 ? -2 : 0;
        R(12 + leg, 35, 5, 14, paper); R(19 - leg, 35, 5, 14, paper);
        R(10, 19, 16, 18, paper);
        c.fillStyle = paper; c.beginPath(); c.arc(18, 11, 9, 0, 7); c.fill();
        if (f === 2) { R(25, 20, 10, 5, paper); R(25, 27, 10, 5, paper); } else { R(6, 20, 4, 14, paper); R(26, 20, 4, 14, paper); }
        for (const y of [6, 16, 22, 27, 32]) R(y < 18 ? 10 : 10, y, 16, 1, fold);            // the wrapping
        for (const y of [39, 44]) { R(12 + leg, y, 5, 1, fold); R(19 - leg, y, 5, 1, fold); }
        R(11, 9, 14, 4, '#2a2630'); R(15, 10, 2, 2, '#fff'); R(21, 10, 2, 2, '#fff');         // peeking eyes
        R(6 - leg / 2, 33, 3, 12, paper); R(6 - leg / 2, 37, 3, 1, fold);                      // a loose end trailing
        for (const [x, y, r] of [[13, 24, 3], [22, 30, 2.6], [23, 5, 2.4], [14, 40, 2], [20, 20, 1.6]]) { c.fillStyle = red; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
        R(12, 25, 1.5, 6, red); R(22, 31, 1.5, 5, red);                                       // paint drips
        c.restore();
        tex.add(f, 0, f * W, 0, W, H);
    }
    tex.refresh();
    crater = scene.add.graphics().setDepth(6);
    sandG = scene.add.graphics().setDepth(1306);
    sandScreen = scene.add.graphics().setScrollFactor(0).setDepth(1440).setAlpha(0);
    sandScreen.fillStyle(0xd9b46c, 0.75).fillRect(0, 0, 800, 600);
    for (let i = 0; i < 260; i++) sandScreen.fillStyle(i % 2 ? 0xb58c46 : 0xf0d596, 1).fillCircle((i * 137) % 800, (i * 211) % 600, 1.5 + i % 3);
}

function clearMummies() {
    mummies.forEach(m => m.sprite.destroy()); mummies = [];
    if (bomb) { bomb.g.destroy(); bomb = null; }
    sandT = 0; sandBits = []; crater.clear(); sandG.clear(); sandScreen.setAlpha(0);
}

// Falls onto room tile x, y of the player's room
function dropBomb(scene, x, y, lines, then) {
    clearMummies();
    const R = ROOMS[player.room], w = gridToWorld(R.x0 + x + 0.5, R.y0 + y + 0.5), g = scene.add.graphics().setDepth(1307);
    g.fillStyle(0x3c4250, 1).fillEllipse(0, -24, 34, 46).fillTriangle(-15, -58, 15, -58, 0, -36);
    g.fillStyle(0xd8323c, 1).fillRect(-16, -28, 32, 7);
    g.fillStyle(0xffffff, 1).fillCircle(-6, -14, 4).fillCircle(6, -14, 4).fillStyle(0x000000, 1).fillCircle(-5, -13, 2).fillCircle(7, -13, 2);
    bomb = { g, room: player.room, w, t: 0, lines, then };
    Sounds.whistle();
    talk([[partner, 'Look up! Something is falling!']]);
}
function bombLands(scene) {
    const B = bomb;
    B.g.destroy(); bomb = null;
    Sounds.boom(); dark.flash = 1;
    crater.fillStyle(0x17141c, 0.9).fillEllipse(B.w.x, B.w.y, 78, 38).fillStyle(0x2c2733, 1).fillEllipse(B.w.x, B.w.y + 2, 54, 24);
    for (let i = 0; i < 26; i++) {          // puffs of dust, then toilet paper everywhere
        const p = scene.add.circle(B.w.x, B.w.y - 10, 7 + i % 9, i % 3 ? 0xb9b0a4 : 0xf3efe6, 0.85).setDepth(1307), a = i * 0.7;
        scene.tweens.add({ targets: p, x: p.x + Math.cos(a) * (50 + i * 4), y: p.y - 20 + Math.sin(a) * (24 + i * 2), alpha: 0, scale: 2, duration: 900 + i * 25, onComplete: () => p.destroy() });
    }
    spawnMummies();
    talk(B.lines, B.then);
}
function spawnMummies(where) {
    const scene = player.sprite.scene, places = where || ['street', 'square', 'square', 'alley'].concat(phase === 'city' ? ['hospital'] : []);
    for (const room of places) {
        const t = randomFreeTile(room, 3.2) || randomFreeTile(room, 2);
        mummies.push({ room, gx: t.gx, gy: t.gy, path: [], wait: 60, cool: 0, sprayT: 0, walkT: 0, sprite: scene.add.sprite(0, 0, 'mummyTex', 0).setOrigin(0.5, 0.97).setScale(1.6) });
    }
}

function updateMummies(scene) {
    if (bomb) {
        if (bomb.t < 65 || !talking.on) bomb.t++;           // lands after "Look up!" has been said
        const f = Math.min(1, bomb.t / 100);
        bomb.g.setPosition(bomb.w.x - (1 - f) * 60, bomb.w.y - (1 - f * f) * 520).setAngle(-8 + Math.sin(bomb.t / 6) * 5).setVisible(player.room === bomb.room);
        if (f >= 1) bombLands(scene);
    }
    crater.setVisible(true);
    const free = canPlay() && !winT;
    for (const M of mummies) {
        const s = M.sprite, here = M.room === player.room, R = ROOMS[M.room], d = here ? Math.hypot(M.gx - player.gx, M.gy - player.gy) : 99;
        s.setVisible(here);
        if (!here) continue;
        M.walkT++;
        if (M.cool > 0) M.cool--;
        let moved = null;
        if (M.sprayT > 0) sprayStep(M, d);
        else if (free && d < SAND_NEAR && M.cool <= 0 && !player.hidden) { M.sprayT = 50; M.path = []; Sounds.sand(); }
        else if (free) {
            if (M.path.length) moved = stepPath(M, 0.018);
            else if (--M.wait <= 0) {
                const x = Math.floor(Math.random() * R.w), y = Math.floor(Math.random() * R.h);
                M.path = blocked(M.room, x, y) ? [] : findPath(M, (a, b) => a === x && b === y) || [];
                M.path = M.path.slice(0, 4); M.wait = 80 + Math.floor(Math.random() * 120);
            }
        }
        if (moved) faceTowards(s, moved.dx, moved.dy);
        s.setFrame(M.sprayT > 0 ? 2 : moved ? Math.floor(M.walkT / 14) % 2 : 0);
        placeSprite(M);
    }
    // flying sand
    sandG.clear();
    sandBits = sandBits.filter(b => --b.life > 0);
    for (const b of sandBits) { b.x += b.vx; b.y += b.vy; b.vy += 0.06; sandG.fillStyle(b.col, Math.min(1, b.life / 12)).fillRect(b.x, b.y, b.r, b.r); }
    if (sandT > 0) sandT--;
    sandScreen.setAlpha(Math.min(0.6, sandT / 70));
}
function sprayStep(M, d) {
    const s = M.sprite, px = player.sprite.x, py = player.sprite.y - 36;
    s.setFlipX(px < s.x);
    M.sprayT--;
    if (M.sprayT > 12) {
        const x = s.x + (s.flipX ? -26 : 26), y = s.y - 40, a = Math.atan2(py - y, px - x);
        for (let i = 0; i < 4; i++) {
            const k = a + (Math.random() - 0.5) * 0.7, v = 2.5 + Math.random() * 2.5;
            sandBits.push({ x, y, vx: Math.cos(k) * v, vy: Math.sin(k) * v - 0.6, life: 24 + Math.random() * 16, r: 2 + Math.random() * 3, col: i % 2 ? 0xe3bf78 : 0xc49a52 });
        }
    }
    if (M.sprayT === 22 && d < SAND_REACH && !player.hidden) {
        sandT = 130; player.search = null;
        caption('Ptoo! Sand in my eyes!', 120);
        if (!M.sneezed) { M.sneezed = true; say(partner, 'Achoo! So much sand!'); }        // once for each monster
    }
    if (M.sprayT <= 0) M.cool = 210;
}
