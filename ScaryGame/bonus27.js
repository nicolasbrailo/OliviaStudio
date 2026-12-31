// ===========================
// BONUS CHAPTER 42: DON'T TURN AROUND (8 ideas, one story)
// ===========================
// Owner: "not scary enough and more scary ideas", then "all of them and you decide" (the names).
// So this one does not warn you: on 😱 / 💀 the words tell you as little as possible, and a hint
// comes only after you lost once (tell()). The big faces come when you think you have WON (jumpThen).
//  1 something walks behind you (the buttons change places!)   2 the dying flashlight (what moved?)
//  3 the attic ladder (the dry side)   4 the face at the window (curtains, 5th floor)
//  5 the wardrobe (push; owner: 5 seconds)   6 the breathing (when the third one stops, it listens)
//  7 the cameras (shut the door where it stands), then your own chair   8 the long crawl (kick)
//  9 both of them: step BACK
// The secret: the one behind you, BEHIND_NAME, is good. It hides you from the one in FRONT of you,
// FRONT_NAME, who wears a friendly face and stays bad. 😱 / 💀: and what is in front of the player?
// No fast flashing (the flashlight goes out for a second, not a flicker). Big face: HFACE.front.

const BEHIND_NAME = 'Afterstep', FRONT_NAME = 'Facewell';
BONUS.push('Don\'t Turn Around');
BRIDGES.push('Suzy walks home from the hospital, all alone. Step, step, step. And then one step too many.');

Object.assign(ART, {
    // The way home at night (580 x 330)
    nightWay: s => paintArt(s, 'artNightWay', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#07090f'], [0.5, '#1a2230'], [0.52, '#0c1016'], [1, '#07080b']]); artGlow(c, 290, 165, 150, '150,170,200', 0.35); artPoly(c, [[278, 168], [302, 168], [520, 330], [60, 330]], '#2c3038'); for (let i = 0; i < 9; i++) { const k = (i / 9) ** 2; artLine(c, [[278 - 218 * k, 168 + 162 * k], [302 + 218 * k, 168 + 162 * k]], 1 + k * 2, 'rgba(0,0,0,.4)'); }
        for (const m of [-1, 1]) for (let i = 0; i < 5; i++) { const k = ((i + 1) / 5) ** 1.7, x = 290 + m * (34 + 270 * k), y = 172 + 120 * k, z = 0.15 + k; artLine(c, [[x, y], [x + m * 4 * z, y - 90 * z], [x - m * 8 * z, y - 200 * z]], 11 * z, '#05060a'); for (let b = 0; b < 6; b++) { const q = y - (70 + b * 22) * z; artLine(c, [[x, q], [x + (b % 2 ? 1 : -1) * artR(24, 54) * z, q - artR(14, 44) * z], [x + (b % 2 ? 1 : -1) * artR(50, 90) * z, q - artR(10, 70) * z]], 3 * z, '#05060a'); } } artGlow(c, 290, 176, 60, '210,215,225', 0.25); artOld(c, w, h, 34);
    }),
    // Your room at night (580 x 330)
    nightRoom: s => paintArt(s, 'artNightRoom', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#1c1a26'], [0.7, '#2c2836'], [0.71, '#0c0a10'], [0.73, '#1e1814'], [1, '#0c0908']]); for (let x = 0; x < w; x += 24) artBox(c, x, 0, 10, 232, 'rgba(0,0,0,.14)'); for (let x = -200; x < 800; x += 62) artLine(c, [[290 + (x - 290) * 0.6, 241], [x, 330]], 1.4, 'rgba(0,0,0,.5)'); artGlow(c, 290, 130, 230, '120,130,170', 0.16); for (const x of [0, 580]) artGlow(c, x, 165, 210, '0,0,0', 0.8); artOld(c, w, h, 40); }),
    // Afterstep, at last (580 x 330): far too tall for the room, huge kind eyes, a shy little smile, your shoe
    afterstep: s => paintArt(s, 'artAfterstep', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#1a1410'], [1, '#080605']]); artGlow(c, 290, 150, 280, '200,140,80', 0.35); for (let x = 0; x < w; x += 26) artBox(c, x, 0, 10, h, 'rgba(0,0,0,.14)');
        artPoly(c, [[120, 330], [172, 214], [236, 176], [344, 176], [408, 214], [460, 330]], '#07070a'); for (let i = 0; i < 46; i++) { const x = artR(140, 440); artLine(c, [[x, artR(200, 250)], [x + artR(-12, 12), 330]], 1.4, 'rgba(70,64,76,.35)'); }
        for (let i = 0; i < 70; i++) { const m = i % 2 ? 1 : -1; artLine(c, [[290 + m * artR(0, 40), artR(0, 14)], [290 + m * artR(70, 92), artR(60, 120)], [290 + m * artR(70, 116), artR(170, 236)]], artR(1, 3.4), '#0b090c'); }
        const g = c.createRadialGradient(276, 90, 8, 290, 110, 130); g.addColorStop(0, '#d6cec4'); g.addColorStop(0.6, '#8d857e'); g.addColorStop(1, '#1b1716'); c.fillStyle = g; c.beginPath(); c.ellipse(290, 104, 70, 116, 0, 0, 7); c.fill();
        for (const k of [-1, 1]) { const x = 290 + k * 31; artGlow(c, x, 96, 46, '30,20,22', 0.9); artOval(c, x, 96, 24, 29, '#0a0708'); artGlow(c, x, 100, 22, '255,196,110', 0.75); artOval(c, x, 100, 10, 12, '#ffd690'); artOval(c, x, 101, 5, 7, '#1a0c06'); artOval(c, x - 6, 88, 4, 5, '#ffffff'); artLine(c, [[x - k * 18, 54], [x, 58], [x + k * 22, 68]], 3, '#3a302c'); }
        artLine(c, [[262, 166], [276, 174], [290, 176], [304, 174], [318, 166]], 3.4, '#2a1a18'); artLine(c, [[258, 162], [263, 168]], 2, '#2a1a18'); artLine(c, [[322, 162], [317, 168]], 2, '#2a1a18');
        for (const m of [-1, 1]) { artLine(c, [[290 + m * 128, 330], [290 + m * 112, 290], [290 + m * 58, 280]], 24, '#0b0a0e'); for (let f = 0; f < 5; f++) artLine(c, [[290 + m * 62, 270 + f * 7], [290 + m * (30 - f * 2), 262 + f * 11], [290 + m * (8 + f * 2), 270 + f * 11]], 6, f % 2 ? '#8d857e' : '#a39a92'); }
        artPoly(c, [[244, 268], [266, 246], [284, 250], [300, 266], [334, 272], [340, 288], [246, 288]], '#a8443c'); artPoly(c, [[244, 286], [341, 286], [341, 295], [244, 295]], '#efe6d6'); for (let i = 0; i < 3; i++) artLine(c, [[280 + i * 10, 256 + i * 6], [290 + i * 10, 250 + i * 7]], 2.6, '#efe6d6'); artOld(c, w, h, 26);
    }),
    // The tunnel (580 x 330)
    tunnel: s => paintArt(s, 'artTunnel', 580, 330, (c, w, h) => { artBox(c, 0, 0, w, h, '#0a0806'); for (let i = 0; i < 9; i++) { const k = 1 - i / 9, z = k * k; artOval(c, 290 + Math.sin(i * 1.7) * 7, 172 + i, 340 * z + 14, 214 * z + 10, `rgb(${Math.round(50 * z + 5)},${Math.round(39 * z + 4)},${Math.round(31 * z + 4)})`); for (let r = 0; r < 14; r++) { const a = artR(0, 6.28), X = 290 + Math.cos(a) * (320 * z + 10), Y = 172 + Math.sin(a) * (200 * z + 8); artLine(c, [[X, Y], [X + artR(-26, 26) * z, Y + artR(8, 46) * z]], 2.6 * z + 0.4, '#0b0705'); } } artOval(c, 290, 180, 14, 10, '#020101'); artOld(c, w, h, 30); })
});

function bonusBehind(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, FR = [110, 40, 580, 330], CREAM = '#eae4d8';
    const BEHIND = { name: BEHIND_NAME, voice: { v: 'joe', rate: 0.78 } }, FRONT = { name: FRONT_NAME, voice: { v: 'ryan', rate: 0.84 } };
    const dread = () => { if (!soft) Sounds.dread(); }, next = n => { B.no = n; updateHud(); goal(''); }, hush = on => { music.hush = on && Sounds.ctx ? Sounds.ctx.currentTime + 120 : 0; };
    const back = key => { const g = K.open(); const i = key && K.add(scene.add.image(400, 205, key), 1483); return i || g; }, top = (d = 1485) => K.add(scene.add.graphics(), d), words = (y = 404, size = '22px') => K.text(400, y, '', size, CREAM);
    const cut = o => { const m = scene.make.graphics().setScrollFactor(0); m.fillStyle(0xffffff, 1).fillRect(...FR); bonusBits.push(m); return o.setMask(m.createGeometryMask()); };
    const btn = (label, x, y, f, w = 260, h = 80) => K.add(bigButton(scene, x, y, label, () => { if (!gamePaused) f(); }, { depth: 1500, w, h }), 1500), tap = (x, y, w, h, f) => { const z = K.add(scene.add.rectangle(x, y, w, h, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 1488); z.on('pointerdown', () => { if (!gamePaused) f(); }); return z; };
    const oops = (words, again) => { K.wipe(); hush(0); B.lost[B.no] = 1; tryAgain(scene, words, () => {}); B.again = again; }, rnd = (a, b) => Phaser.Math.Between(a, b), one = a => Phaser.Utils.Array.GetRandom(a), hard = (a, b, c) => soft ? a : ultra() ? c : b, ease = K.ramp;
    const chat = (lines, then) => { K.wipe(); hush(0); talk(lines, then); }, tell = (little, hint) => soft || B.lost[B.no] ? hint : little, jump = (then, quiet = 70) => { K.wipe(); jumpThen(scene, 'front', quiet, then); };
    Object.assign(B, { no: 1, night: 0.6, quiet: true, lost: {} }); partner.here = false; partner.sprite.setVisible(false); B.hud = () => `👣 ${B.no}/9`;
    // Very tall, very thin, arms down to the floor, and no face
    const tall = (g, x, y, z, a = 1, eyes = 0) => { g.fillStyle(0x020203, a).fillPoints([{ x: x - 25 * z, y }, { x: x + 25 * z, y }, { x: x + 21 * z, y: y - 182 * z }, { x: x + 9 * z, y: y - 198 * z }, { x: x - 9 * z, y: y - 198 * z }, { x: x - 21 * z, y: y - 182 * z }], true).fillEllipse(x, y - 218 * z, 28 * z, 46 * z); for (const m of [-1, 1]) { g.lineStyle(8 * z, 0x020203, a).lineBetween(x + m * 19 * z, y - 180 * z, x + m * 38 * z, y - 96 * z).lineBetween(x + m * 38 * z, y - 96 * z, x + m * 31 * z, y - 16 * z).lineStyle(2.6 * z, 0x020203, a); for (const f of [-7, 0, 7]) g.lineBetween(x + m * 31 * z, y - 18 * z, x + (m * 31 + f) * z, y + 12 * z); if (eyes) g.fillStyle(0xffe2a0, eyes).fillCircle(x + m * 6 * z, y - 222 * z, 2.8 * z); } };
    const fingers = (g, x, y, z, m, a = 1) => { for (let i = 0; i < 4; i++) { const Y = y + i * 17 * z, L = (34 - Math.abs(i - 1.3) * 6) * z; g.fillStyle(0x8f8a86, a).fillRoundedRect(m > 0 ? x : x - L, Y, L, 10 * z, 5 * z).fillStyle(0x2a2220, a).fillEllipse(x + m * (L - 4 * z), Y + 5 * z, 9 * z, 7 * z); } };
    const suzyBack = (g, x, y, z) => asYou(g, x, y + 80 * z, 216 * z) ? g : g.fillStyle(0xb08a50, 1).fillRoundedRect(x - 58 * z, y - 62 * z, 116 * z, 90 * z, 24 * z).fillStyle(0x6a4426, 1).fillRoundedRect(x - 38 * z, y - 136 * z, 76 * z, 100 * z, 32 * z);

    // ---- Alone in the street ----
    const start = () => { appearIn(scene, 'street', 5.5, 5.5, 1200); talk([[player, 'Cody has gone ahead to make tea. It is not far. I can walk home on my own.'], [null, '(Step. Step. Step. You stop. ...Step.)'], [player, 'That last one was not me.']], home); };

    // ---- 1. Something walks behind you ----
    const home = () => {
        next(1); hush(1); const bg = cut(back(ART.nightWay(scene))), g = cut(top()), w = words(), NEED = hard(14, 18, 22), SW = hard([6, 11], [5, 9, 12, 15], [4, 7, 9, 12, 14, 17, 20]); let st = 0, sw = 0, guard = 0, idle = 0, bob = 0, echo = 0, end = 0; w.setText(tell('Walk home.', 'Walk home. And NEVER look back! (Read the buttons!)'));
        const W = [btn('👣 Walk', 240, 500, () => B.go1(0)), btn('👣 Walk', 560, 500, () => B.go1(1))], L = [btn('👀 Look back', 560, 500, () => B.go1(1)), btn('👀 Look back', 240, 500, () => B.go1(0))], show = () => [0, 1].forEach(i => { W[i].setVisible(sw === i); L[i].setVisible(sw === i); }); show(); B.walkAt = () => sw;
        B.go1 = side => { if (guard || end) return; if (side !== sw) { end = -1; return; } st++; idle = 0; bob = 14; echo = Math.max(6, 24 - st); Sounds.step(0.4); if (SW.includes(st)) { sw = 1 - sw; guard = 20; show(); } if (!soft && st === Math.floor(NEED / 2)) w.setText('It walks faster now.'); if (!soft && st === NEED - 3) w.setText('Something breathes on your neck.'); };
        beginFright('bonusHome', t => {
            if (guard) guard--; if (bob) bob--; if (echo && --echo === 0) { Sounds.step(0.18 + st * 0.02); if (st > NEED - 5) Sounds.breath(); } if (++idle > 230 && idle % 46 === 0) { Sounds.step(0.5); } const k = Math.min(1, st / NEED + Math.max(0, idle - 200) / 260); bg.setScale(1 + st * 0.012).setY(205 + Math.sin(bob / 14 * Math.PI) * 5); g.clear();
            // two shadows on the road in front of you: yours, and a longer one
            const by = 372 + Math.sin(bob / 14 * Math.PI) * 5, sh = (x, len, hw, a) => g.fillStyle(0x000000, a).fillPoints([{ x: x - hw, y: by }, { x: x + hw, y: by }, { x: x + hw * 0.6, y: by - len }, { x: x - hw * 0.6, y: by - len }], true).fillEllipse(x, by - len - 6, hw * 1.1, hw * 1.4); sh(370, 62, 28, 0.55); if (k > 0.12) { const o = Math.min(0.75, k); sh(446 - k * 46, 40 + k * 150, 20 + k * 18, o); g.lineStyle(7, 0x000000, o); for (const m of [-1, 1]) g.lineBetween(446 - k * 46 + m * 20, by - 20 - k * 120, 446 - k * 46 + m * (34 + k * 60), by - 30 - k * 40); }
            if (end < 0) { endFright(); oops('You looked back. It was much closer than you thought.', home); return; } if (idle > 460) { endFright(); oops('You stood still. It did not.', home); return; } if (st >= NEED && ++end > 50) { endFright(); Sounds.slam(); chat([[null, '(You slam the front door. The steps stop, right behind it.)'], [player, 'Cody? Cody, are you here? Why is it so dark?'], [null, '(No answer. Only a flashlight on the floor. It is still warm.)']], () => torch(0)); }
        });
    };

    // ---- 2. The dying flashlight: what has moved? ----
    const THINGS = ['chair', 'teddy', 'plant', 'clock', 'vase', 'box', 'coat'];
    const thing = (g, k, x, y, z = 1) => ({
        chair: () => g.fillStyle(0x7a4a2a, 1).fillRect(x - 20, y - 78, 6, 78).fillRect(x + 14, y - 34, 6, 34).fillRect(x - 20, y - 40, 40, 8).fillRect(x - 20, y - 76, 26, 6).fillRect(x - 20, y - 60, 26, 6),
        teddy: () => g.fillStyle(0x9a6a3a, 1).fillCircle(x - 11, y - 52, 7).fillCircle(x + 11, y - 52, 7).fillCircle(x, y - 40, 17).fillEllipse(x, y - 14, 32, 32).fillStyle(0x0c0806, 1).fillCircle(x - 6, y - 43, 2.6).fillCircle(x + 6, y - 43, 2.6),
        plant: () => { g.fillStyle(0x8a4a32, 1).fillRect(x - 15, y - 26, 30, 26).lineStyle(6, 0x3a6a42, 1); for (const q of [-24, -10, 6, 22]) g.lineBetween(x, y - 26, x + q, y - 78 + Math.abs(q)); },
        clock: () => g.fillStyle(0x5a3418, 1).fillRect(x - 17, y - 118, 34, 118).fillStyle(0xe6dcc4, 1).fillCircle(x, y - 98, 12).lineStyle(2, 0x1a1210, 1).lineBetween(x, y - 98, x, y - 107).lineBetween(x, y - 98, x + 5, y - 94).fillStyle(0xc8a040, 1).fillCircle(x, y - 46, 6),
        vase: () => g.fillStyle(0x4a7a9a, 1).fillEllipse(x, y - 20, 32, 40).fillRect(x - 6, y - 52, 12, 20).fillEllipse(x, y - 52, 20, 7),
        box: () => g.fillStyle(0x8a7a5a, 1).fillRect(x - 24, y - 34, 48, 34).fillStyle(0x6a5c42, 1).fillRect(x - 24, y - 34, 48, 6).fillRect(x - 4, y - 34, 8, 34),
        coat: () => g.fillStyle(0x3a2a20, 1).fillRect(x - 3 * z, y - 138 * z, 6 * z, 138 * z).fillStyle(0x15151c, 1).fillPoints([{ x: x - 10 * z, y: y - 128 * z }, { x: x + 10 * z, y: y - 128 * z }, { x: x + 24 * z, y: y - 30 * z }, { x: x - 24 * z, y: y - 30 * z }], true).fillEllipse(x, y - 140 * z, 24 * z, 26 * z)
    }[k])();
    const torch = r => {
        if (!r) { next(2); B.at2 = THINGS.map((_, i) => 168 + i * 77); } hush(1); back(ART.nightRoom(scene)); const g = cut(top()), dk = cut(top(1486)), w = words(), X = B.at2, last = r === 2, good = last ? 6 : one([0, 1, 2, 3, 4, 5].filter(i => i !== B.was2)), was = X.slice(), dir = X[good] > 560 ? -1 : X[good] < 220 ? 1 : one([-1, 1]), ON = hard(230, 170, 130), OFF = ON + 75; let miss = 0, near = 0, done = 0; B.was2 = good; B.moved = good; w.setText(r ? 'Look again.' : tell('Look around the room.', 'Remember where everything is!')); B.see2 = () => fright && fright.t > OFF + 10;
        B.pick2 = i => { if (!B.see2() || done) return; if (i !== good) { Sounds.pop(); w.setText('No. That one was there before.'); if (++miss > 2) { endFright(); oops('Something else moved. It moved right next to you.', () => torch(r)); } return; } Sounds.coin(); if (!last) { endFright(); torch(r + 1); return; } done = 1; w.setText('Suzy does not HAVE a coat stand.'); dread(); }; THINGS.forEach((_, i) => tap(X[i], 270, 74, 200, () => B.pick2(i)));
        beginFright('bonusTorch2', t => {
            const off = t > ON && t < OFF || done > 150; if (t === ON || done === 150) Sounds.click(); if (t === ON + 30) { Sounds.scrape(); w.setText(''); } if (t === ON + 60) { X[good] += dir * hard(38, 32, 28); near = last ? 1 : 0; } if (t === OFF) { Sounds.click(); w.setText('What has MOVED?'); }
            g.clear(); THINGS.forEach((k, i) => thing(g, k, X[i], 330 + (near && i === 6 ? 16 : 0), near && i === 6 ? 1.14 : 1)); if (near && !soft) for (const m of [-1, 1]) g.fillStyle(0xffe2a0, done ? ease(done, 60, 100) : 0).fillCircle(X[6] + m * 5, 346 - 160, 2.6); const p = scene.input.activePointer; dk.clear(); if (off) dk.fillStyle(0x010102, 0.985).fillRect(...FR); else { const px = Phaser.Math.Clamp(p.x || 400, 200, 600), py = 230; for (let i = 0; i < 6; i++) dk.lineStyle(60, 0x010102, 0.16 + i * 0.12).strokeEllipse(px, py, 480 + i * 110, 330 + i * 110); }
            if (done && ++done > 215) { endFright(); chat([[null, '(The light comes back. The place where it stood is empty.)'], [player, 'It was in here with me. The whole time.'], [null, '(Drip... drip... Water falls from the ceiling. The attic ladder is down.)'], [player, 'Wet footprints. They go UP. And none of them come down again.'], [PARTNER_VOICE(), 'Suzy! I am up here! Come quickly!']], ladder); }
        });
    };
    const PARTNER_VOICE = () => ({ name: PARTNER_NAME, voice: { v: 'ryan', rate: 0.86 } });      // it is NOT him

    // ---- 3. The attic ladder ----
    const ladder = () => {
        next(3); hush(1); back(); const g = cut(top()), w = words(), NEED = hard(9, 12, 15), wet = Array.from({ length: NEED + 6 }, () => rnd(0, 1)), T = hard(130, 82, 60); let n = 0, left = T + 90, off = 0, done = 0; w.setText('Do not touch the WET side!'); B.dry = () => 1 - wet[n];
        B.grab = s => { if (done || off > 6) return; if (s === wet[n]) { done = -1; return; } n++; off = 16; left = T; Sounds.creak(0.22); if (n === NEED) done = 1; }; btn('✋ Left', 240, 500, () => B.grab(0)); btn('Right ✋', 560, 500, () => B.grab(1));
        beginFright('bonusLadder', t => {
            if (off) off--; g.clear(); const far = 1 - n / NEED; g.fillStyle(0x14121a, 1).fillRect(...FR).fillStyle(0x000000, 1).fillRect(300 - (1 - far) * 90, 40, 200 + (1 - far) * 180, 46 + (1 - far) * 96); for (const x of [312, 474]) g.fillStyle(0x5a3a20, 1).fillRect(x, 40, 14, 330);
            for (let i = -2; i < 6; i++) { const y = 290 - i * 62 + off / 16 * -62 + 0, q = n + i; if (q < 0 || y < 92 - far * 20) continue; g.fillStyle(0x7a5230, 1).fillRect(312, y, 176, 13); const m = wet[q] ? 1 : -1, x = 400 + m * 46; if (i >= 0) { g.fillStyle(0x7ab0c8, i ? 0.35 : 0.85).fillEllipse(x, y + 7, 40, 17); for (let f = 0; f < 4; f++) g.fillRoundedRect(x - 20 + f * 11, y - 13, 7, 18, 3); const d = (t * 1.6 + q * 40) % 90; g.fillEllipse(x + 6, y + 14 + d, 4, 8); } }
            if (!soft && n > NEED * 0.45) { const o = ease(n, NEED * 0.45, NEED); g.fillStyle(0x9a948c, o * 0.8).fillEllipse(400, 66 + o * 26, 30 + o * 34, 34 + o * 34).fillStyle(0x000000, o).fillCircle(400 - 8 - o * 6, 62 + o * 26, 2 + o * 2).fillCircle(400 + 8 + o * 6, 62 + o * 26, 2 + o * 2); fingers(g, 330, 80, 0.7 * o + 0.1, 1, o); }
            if (t === 200) Sounds.breath(); if (--left < 0) done = done || -1; if (left < 30 && left % 15 === 0) Sounds.heartbeat(0.5); if (done < 0) { endFright(); oops(left < 0 ? 'Too slow. Something comes up the ladder behind you.' : 'Wet, cold fingers close around your hand.', ladder); return; } if (done && ++done > 30) { endFright(); chat([[player, 'Cody? There is nobody up here. Only a big puddle.'], [null, '(The puddle has a smile in it. Then it is only water.)'], [player, 'That was NOT Cody who called me. I am going to my room. And I lock the door!']], windows); }
        });
    };

    // ---- 4. The face at the window ----
    const windows = () => {
        next(4); hush(1); const LEN = hard(600, 600, 720), X = [215, 400, 585], open = [1, 1, 1], f = [0, 0, 0], re = [0, 0, 0]; back(ART.nightRoom(scene)); const g = cut(top()), im = X.map(x => K.add(scene.add.image(x, 180, monsterPic(scene, 'front')).setScale(0.2).setAlpha(0), 1484)), w = words(), cnt = K.text(400, 24, '', '22px'); let go = 50, end = 0; w.setText(tell('Who is that?', 'Tap a window to close the curtain!')); B.faces = () => f;
        // the images lie under the frames and curtains
        B.shutW = i => { if (end || !open[i]) return; open[i] = 0; f[i] = 0; re[i] = rnd(...hard([170, 240], [110, 180], [80, 140])); Sounds.scrape(); }; X.forEach((x, i) => tap(x, 176, 170, 250, () => B.shutW(i)));
        beginFright('bonusWindow', t => {
            cnt.setText(end ? '' : `🪟 ${Math.max(0, Math.ceil((LEN - t) / 60))}`); g.clear(); if (!end) { if (--go <= 0) { const c = [0, 1, 2].filter(i => open[i] && !f[i]); if (c.length) f[one(c)] = 0.02; go = hard(100, 62, 44); } X.forEach((x, i) => { if (f[i]) f[i] += hard(0.0052, 0.0088, 0.0112); if (!open[i] && --re[i] <= 0) { open[i] = 1; } }); if (f.some(v => v > 0.7) && t % 26 === 0) { Sounds.heartbeat(0.5); } if (t === 150) w.setText(''); }
            X.forEach((x, i) => { const s = open[i] ? 1 : 0; im[i].setVisible(!!s && f[i] > 0).setAlpha(Math.min(0.9, f[i] * 2.2)).setScale(0.1 + f[i] * 0.16).setY(196 - f[i] * 14); if (s) g.lineStyle(10, 0x0c0a10, 1).strokeRect(x - 66, 96, 132, 168).lineStyle(5, 0x0c0a10, 1).lineBetween(x, 96, x, 264).lineBetween(x - 66, 180, x + 66, 180).fillStyle(0x4a2430, 1).fillRect(x - 82, 84, 22, 196).fillRect(x + 60, 84, 22, 196); else { g.fillStyle(0x4a2430, 1).fillRect(x - 82, 84, 164, 220); for (let q = 0; q < 8; q++) g.fillStyle(0x33161f, 1).fillRect(x - 78 + q * 21, 84, 7, 220); } if (s && f[i] > 0.5) { fingers(g, x - 60, 200, 0.6, 1, (f[i] - 0.5) * 2); fingers(g, x + 60, 200, 0.6, -1, (f[i] - 0.5) * 2); } });
            const c = f.findIndex(v => v >= 1); if (c >= 0) { endFright(); oops('The window was not locked.', windows); return; } if (!end && t >= LEN) { end = 1; open.fill(0); f.fill(0); Sounds.keyFound(); w.setText('All closed. It is gone!'); } if (end && ++end) { if (end === 170) w.setText('But wait. This is the FIFTH floor.'); if (end > 330) { const o = ease(end, 330, 370); g.fillStyle(0x0a0808, o).fillEllipse(384, 312, 24, 13).fillEllipse(416, 312, 24, 13); if (end === 331) { w.setText(''); dread(); } if (end === 400) w.setText('And those are feet. INSIDE.'); } if (end > 500) { endFright(); jump(() => chat([[player, 'It was behind the curtain! It has a face like, like everybody!'], [null, '(In the corner, the wardrobe opens a tiny bit. All by itself.)']], wardrobe)); } }
        });
        im.forEach(o => { o.setDepth(1484); });
    };

    // ---- 5. The wardrobe ----
    const wardrobe = () => {
        next(5); hush(1); back(ART.nightRoom(scene)); const g = cut(top()), w = words(), cnt = K.text(400, 24, '', '22px'), LEN = 300; let gap = 0.08, sur = 0, end = 0, sh = 0; w.setText(tell('Close it.', 'Push the door shut! Tap, tap, tap!')); B.gap = () => gap; B.push5 = () => { if (end) return; gap = Math.max(0.03, gap - 0.075); sh = 5; Sounds.creak(0.12); }; btn('🚪 PUSH', 400, 500, () => B.push5(), 300); tap(400, 205, 580, 330, () => B.push5());
        beginFright('bonusWardrobe', t => {
            if (sh) sh--; cnt.setText(end ? '' : `🚪 ${Math.max(0, Math.ceil((LEN - t) / 60))}`); if (!end) { if (sur > 0) sur--; else if (sur > -1 && Math.random() < 0.014) sur = 60; gap += hard(0.0036, 0.0052, 0.0064) * (sur ? 2.3 : 1) * (0.7 + t / LEN * 0.6); if (sur === 59) Sounds.slam(); if (t % 24 === 0 && gap > 0.55) Sounds.heartbeat(0.55); }
            g.clear(); const x = 292 + (sur ? Math.sin(t * 1.3) * 2 : 0) - sh * 0.4, W = 216, G = gap * 122; g.fillStyle(0x2c1a10, 1).fillRect(x - 10, 62, W + 20, 290).fillStyle(0x3c2416, 1).fillRect(x, 74, W / 2, 268).fillStyle(0x000000, 1).fillRect(x + W / 2, 74, W / 2, 268); if (gap > 0.45) { const o = ease(gap, 0.45, 0.95), q = x + W / 2 + G * 0.5; g.fillStyle(0xffe2a0, o).fillCircle(q - 6, 132, 3.4).fillCircle(q + 7, 132, 3.4); } g.fillStyle(0x4a2e1c, 1).fillPoints([{ x: x + W / 2 + G, y: 74 + G * 0.1 }, { x: x + W, y: 74 }, { x: x + W, y: 342 }, { x: x + W / 2 + G, y: 342 + G * 0.1 }], true).fillStyle(0xc8a040, 1).fillCircle(x + W / 2 - 12, 212, 5).fillCircle(x + W / 2 + G + 12, 212, 5); if (gap > 0.16) fingers(g, x + W / 2 + G, 168, 0.9, 1, ease(gap, 0.16, 0.3)); if (gap > 0.6) fingers(g, x + W / 2 + G, 262, 0.9, 1, ease(gap, 0.6, 0.72));
            if (gap >= 1) { endFright(); oops('The door opens. It is very deep in there.', wardrobe); return; } if (!end && t >= LEN) { end = 1; gap = 0.03; Sounds.slam(); w.setText('Click. Shut!'); } if (end && ++end) { if (end === 130) { Sounds.knock(3); w.setText('Knock. Knock. Knock.'); } if (end === 260) { w.setText('"Is it gone?" asks a voice from inside.'); speak(BEHIND, 'Is it gone?'); } if (end > 440) { endFright(); chat([[player, 'Is WHAT gone?'], [null, '(No answer. But now you hear somebody breathe, in the dark.)']], breathe); } }
        });
    };

    // ---- 6. The breathing ----
    const breathe = () => {
        next(6); hush(1); back(ART.nightRoom(scene)); const g = cut(top()), w = words(), LEN = hard(600, 720, 840); let hold = 0, air = 1, state = 0, sw = 170, since = 0, blow = 0; w.setText(tell('You. Cody. And who is the third one?', 'When the third one goes QUIET, hold your breath!')); B.listens = () => state; B.holding = () => hold;
        const a = btn('🤐 Hold my breath', 400, 500, () => B.hold(1), 330), b = btn('😮‍💨 Breathe', 400, 500, () => B.hold(0), 330); b.setVisible(false); B.hold = v => { hold = v; a.setVisible(!v); b.setVisible(!!v); };
        beginFright('bonusBreath', t => {
            if (--sw <= 0) { state = 1 - state; since = 0; sw = state ? rnd(85, 140) : rnd(...hard([150, 230], [90, 170], [60, 140])); } since++; air = Phaser.Math.Clamp(air + (hold ? -1 / hard(330, 250, 210) : 0.011), 0, 1); if (air <= 0) B.hold(0); g.clear().fillStyle(0x010102, 0.6).fillRect(...FR); if (!state && t % 110 === 20) Sounds.breath();
            [[220, !hold, 'Suzy'], [360, !hold, 'Cody'], [560, !state, '']].forEach(([x, on, name], i) => { const P = 110, q = ((t + i * 30) % P) / P, o = Math.sin(q * Math.PI); if (i < 2) { if (!asYou(g, x, 372, 128, i ? 'partnerTex' : 'playerTex')) g.fillStyle(i ? 0xb08a6a : 0xe8b996, 0.7).fillEllipse(x, 290, 52, 64).fillStyle(i ? 0x1c1410 : 0x6a4426, 0.9).fillEllipse(x, 264, 58, 34); if (!youFor(scene, i ? 'partnerTex' : 'playerTex')) for (const m of [-1, 1]) g.fillStyle(0x120c0a, 1).fillCircle(x + m * 10, 288, 3); } else { const z = 1 + ease(t, 0, LEN) * 0.35; tall(g, x, 372, z, 0.96); if (state && !soft) for (const m of [-1, 1]) g.fillStyle(0xffe2a0, ease(since, 6, 26) * 0.9).fillCircle(x + m * 6, 372 - 222 * z, 3); } if (on) g.fillStyle(0xc8d4e2, o * 0.35).fillEllipse(x + (i === 2 ? -26 : 30) - (i === 2 ? 1 : -1) * q * 26, (i === 2 ? 372 - 206 * (1 + ease(t, 0, LEN) * 0.35) : 302) - q * 20, 26 + q * 44, 14 + q * 24); });
            g.fillStyle(0x0c1016, 0.9).fillRect(300, 48, 200, 12).fillStyle(air < 0.3 ? 0xd84a3a : 0x7ab0e8, 1).fillRect(302, 50, 196 * air, 8); if (state && !hold && since > hard(62, 40, 32)) { if (++blow > 6) { endFright(); oops('It heard you breathe.', breathe); return; } } else blow = 0; if (state && t % 26 === 0) Sounds.heartbeat(0.42);
            if (t >= LEN && !state) { endFright(); chat([[player, 'Cody? Say something. Cody?'], [null, '(You turn on the lamp. Cody is not here. You held your breath with a hat on a chair.)'], [null, '(Your phone buzzes. It is the real Cody. "Suzy, look at the cameras. Do NOT turn around.")']], () => cams()); }
        });
    };

    // ---- 7. The cameras ----
    const cams = () => {
        next(7); hush(1); back(); const g = cut(top()), w = words(), P = [[255, 122], [545, 122], [255, 288], [545, 288]], N = ['GARDEN', 'STAIRS', 'KITCHEN', 'HALL'], NEED = hard(7, 9, 12); let at = 3, was = -1, n = 0, wait = 60, left = 0, end = 0; w.setText(tell('Shut the doors.', 'Tap the camera where it stands!')); N.forEach((s, i) => K.text(P[i][0] - 128, P[i][1] - 70, s, '14px', '#9affb0').setOrigin(0, 0.5)); B.where7 = () => wait ? -1 : at;
        B.lock7 = i => { if (wait || end) return; if (i !== at) { Sounds.pop(); left -= 12; return; } Sounds.slam(); was = at; n++; wait = rnd(20, 60); at = one([0, 1, 2, 3].filter(q => q !== at)); if (n >= NEED) end = 1; }; P.forEach(([x, y], i) => tap(x, y, 276, 156, () => B.lock7(i)));
        beginFright('bonusCams', t => {
            if (wait && !end && --wait === 0) left = hard(150, 100, 74) - n * 3; g.clear().fillStyle(0x050706, 1).fillRect(...FR); P.forEach(([x, y], i) => {
                g.fillStyle([0x121c18, 0x161c1a, 0x182220, 0x141a18][i], 1).fillRect(x - 136, y - 76, 272, 152); if (i === 0) { g.fillStyle(0x0a100d, 1).fillRect(x - 136, y + 26, 272, 50); for (const q of [-90, -30, 70]) g.fillRect(x + q, y - 60, 9, 90).fillEllipse(x + q + 4, y - 56, 54, 40); } if (i === 1) for (let q = 0; q < 6; q++) g.fillStyle(0x26322d, 1).fillRect(x - 110 + q * 22, y + 60 - q * 20, 160 - q * 6, 6); if (i === 2) g.fillStyle(0x26322d, 1).fillRect(x - 120, y + 10, 100, 60).fillRect(x - 110, y - 56, 60, 34).fillRect(x + 80, y - 40, 40, 110); if (i === 3) g.fillStyle(0x0b100e, 1).fillPoints([{ x: x - 40, y: y - 40 }, { x: x + 40, y: y - 40 }, { x: x + 40, y: y + 34 }, { x: x - 40, y: y + 34 }], true).lineStyle(3, 0x26322d, 1).lineBetween(x - 136, y - 76, x - 40, y - 40).lineBetween(x + 136, y - 76, x + 40, y - 40).lineBetween(x - 136, y + 76, x - 40, y + 34).lineBetween(x + 136, y + 76, x + 40, y + 34);
                if (!wait && !end && at === i) { const k = 1 - left / hard(150, 100, 74); tall(g, x + [40, -20, 30, 0][i], y + 62 + k * 14, 0.42 + k * 0.24, 0.95, soft ? 0 : 0.8); } for (let q = 0; q < 19; q++) g.fillStyle(0x9affb0, 0.025).fillRect(x - 136, y - 76 + q * 8 + (t >> 3) % 8, 272, 2); if (was === i && wait > 12) g.lineStyle(5, 0x6ad08a, 1).strokeRect(x - 134, y - 74, 268, 148); });
            if (!wait && !end && --left < 0) { endFright(); oops('It was in the hall. Now it is not in the hall any more.', cams); return; } if (!wait && t % 30 === 0) Sounds.heartbeat(0.35); if (end) { if (++end === 60) w.setText('All the doors are shut!'); if (end > 200) { endFright(); chair5(); } }
        });
    };
    const chair5 = () => {
        hush(1); back(); const g = cut(top()), w = words(); K.text(130, 60, 'CAMERA 5', '16px', '#9affb0').setOrigin(0, 0.5); let pick = 0, T0 = 0; const a = btn('👀 Turn around', 240, 500, () => B.sit(0)), b = btn('🪑 Sit still', 560, 500, () => B.sit(1)); a.setVisible(false); b.setVisible(false); w.setText('There is one more camera.'); B.sit = v => { if (pick || !fright || fright.t < 420) return; pick = v ? 1 : -1; };
        beginFright('bonusChairCam', t => {
            g.clear().fillStyle(0x131b18, 1).fillRect(...FR).fillStyle(0x0b100e, 1).fillRect(110, 290, 580, 80).fillStyle(0x9affb0, 0.16).fillRect(330, 150, 140, 86); const o = ease(t, 210, 330); tall(g, 400, 366 - o * 4, 1.28, o * 0.97); g.fillStyle(0x26322d, 1).fillRoundedRect(340, 300, 120, 80, 14); suzyBack(g, 400, 330, 0.8); for (let q = 0; q < 42; q++) g.fillStyle(0x9affb0, 0.03).fillRect(110, 40 + q * 8 + (t >> 3) % 8, 580, 2);
            if (t === 130) w.setText('That is your chair. That is YOU.'); if (t === 330) { dread(); w.setText('And who is that?'); } if (t === 420) { a.setVisible(true); b.setVisible(true); } if (t > 330 && t % 30 === 0) Sounds.heartbeat(0.5);
            if (pick < 0) { endFright(); oops('You turned around.', chair5); return; } if (pick > 0) { if (++T0 === 2) { a.setVisible(false); b.setVisible(false); w.setText('You do not move. A long arm comes over your shoulder...'); Sounds.breath(); } const k = ease(T0, 30, 170); g.lineStyle(13, 0x020203, 1).lineBetween(425, 150, 470, 150 + 70 * k).lineBetween(470, 150 + 70 * k, 470 - 36 * k, 160 + 122 * k); if (T0 === 190) w.setText('...and puts a blanket around you.'); if (T0 > 180) g.fillStyle(0x7a3a4a, ease(T0, 180, 220)).fillRoundedRect(348, 276, 104, 76, 24); if (T0 > 380) { endFright(); chat([[BEHIND, 'You are cold. And you must go. It has found the door.'], [player, 'You can talk! What are you? No. I will not turn around.'], [BEHIND, 'Good. Crawl through the little tunnel. I will hold the door shut.']], crawl); } }
        });
    };

    // ---- 8. The long crawl ----
    const crawl = () => {
        next(8); hush(1); const bg = cut(back(ART.tunnel(scene))), im = cut(K.add(scene.add.image(400, 215, monsterPic(scene, 'front')).setScale(0.02).setAlpha(0), 1484)), g = cut(top()), w = words(), NEED = hard(20, 28, 34), GR = [Math.floor(NEED * 0.3), Math.floor(NEED * 0.62), Math.floor(NEED * 0.84)]; let n = 0, side = 0, kick = 0, left = 0, bob = 0, slow = 0; w.setText(tell('Crawl.', 'Left, right, left, right! KICK when it holds you!')); B.crawlDo = () => kick ? 2 : side;
        const a = btn('✋ Left', 240, 500, () => B.crawl8(0)), b = btn('Right ✋', 560, 500, () => B.crawl8(1)), c = btn('🦶 KICK!', 400, 500, () => B.crawl8(2), 320); c.setVisible(false); const mode = v => { a.setVisible(!v); b.setVisible(!v); c.setVisible(!!v); };
        B.crawl8 = s => { if (kick) { if (s === 2 && --kick === 0) { Sounds.slam(); mode(0); slow = 0; w.setText(n >= GR[2] ? 'It has your shoe. Go, go!' : 'Go!'); } return; } if (s !== side) return; side = 1 - side; n++; bob = 12; slow = 0; Sounds.scrape(); if (GR.includes(n)) { kick = hard(5, 7, 9); left = hard(190, 130, 105); mode(1); w.setText('Something holds your SHOE!'); Sounds.jolt2 ? 0 : Sounds.boom(); } };
        beginFright('bonusCrawl8', t => {
            if (bob) bob--; slow++; a.setAlpha(side ? 0.5 : 1); b.setAlpha(side ? 1 : 0.5); bg.setScale(1.06 + (n % 6) * 0.03 + (12 - bob) / 12 * 0.03).setX(400 + (side ? 6 : -6)); const k = n / NEED; im.setAlpha(soft ? 0 : ease(k, 0.45, 1) * 0.55).setScale(0.02 + k * 0.05); g.clear(); if (soft || k < 0.5) g.fillStyle(0xe8e2c8, 0.12 + k * 0.4).fillEllipse(400, 215, 10 + k * 30, 8 + k * 24); for (const m of [0, 1]) { const f = side === m ? 18 : -12, x = 400 + (m ? 1 : -1) * 120; if (!youNow(scene)) g.fillStyle(0xb08a50, 1).fillRoundedRect(x - 20, 330 - f, 40, 80, 12).fillStyle(0xe8b996, 1).fillEllipse(x, 326 - f, 44, 32); }
            if (kick) { left--; const o = 0.75; fingers(g, 110, 250, 2.2, 1, o); fingers(g, 690, 250, 2.2, -1, o); if (t % 20 === 0) Sounds.heartbeat(0.6); if (left < 0) { endFright(); oops('It pulls. You slide back into the dark.', crawl); return; } } else if (slow > hard(400, 260, 200)) { endFright(); oops('You stopped. It did not stop.', crawl); return; }
            if (n >= NEED && !kick) { endFright(); w.setText(''); jump(() => chat([[null, '(You fall out of the tunnel, into the street. The light was not a lamp. It was a SMILE.)'], [FRONT, 'There you are, Suzy. Look, I have a friendly face. I have all the friendly faces.'], [player, 'It was never behind me. It was always in FRONT of me!'], [BEHIND, 'Yes, Suzy. I walk behind you, so that it cannot reach your back. Do not turn around. Trust me.']], () => both(0)), 24); }
        });
    };

    // ---- 9. In front, and behind ----
    const LIES = ['"Suzy, it is me, Cody! Run to me!"', '"There is a monster behind you! LOOK!"', '"Please, Suzy. I am so alone. Come here."', '"I have your face now. Come and get it."'], LIE_SAY = ['Suzy, it is me, Cody! Run to me!', 'There is a monster right behind you! Look!', 'Please, Suzy. I am so alone. Come here.', 'I have your face now. Come and get it.'];
    const both = r => {
        if (!r) next(9); hush(1); back(ART.nightWay(scene)); const N = hard(3, 4, 4), Z = [0.14, 0.24, 0.36, 0.5], im = cut(K.add(scene.add.image(400, 205, monsterPic(scene, 'front')).setScale(Z[r]), 1484)), g = cut(top()), w = words(), T = hard(700, 400, 300), O = Phaser.Utils.Array.Shuffle([['🏃 Run to it', 0], ['👀 Turn around', 1], ['👣 Step back', 2]]); let pick = -1, go = 0; w.setText(LIES[r]); if (!B.saidLies) speak(FRONT, LIE_SAY[r]); B.do9 = v => { if (pick < 0) pick = v; }; O.forEach(([l, v], i) => btn(l, 190 + i * 210, 500, () => B.do9(v), 200)); if (B.lost[9] || soft) K.text(400, 436, 'Trust the one BEHIND you.', '17px');
        beginFright('bonusBoth', t => {
            const k = t / T; im.setScale(Z[r] * (1 + k * 0.32)).setAngle(Math.sin(t / 60) * 4 * (r + 1) * 0.4); g.clear(); const o = 0.25 + r * 0.2 + go * 0.01; for (const m of [-1, 1]) { const x = 400 + m * (300 - r * 38 - go * 2.6); g.lineStyle(30, 0x020203, Math.min(1, o + 0.2)).lineBetween(400 + m * 300, 380, x, 230).lineBetween(x, 230, x - m * 30, 330); } if (t % Math.max(18, 50 - r * 9) === 0) Sounds.heartbeat(0.5);
            if (pick === 0 || t > T) { endFright(); oops('It has such a friendly face. And so many teeth.', () => both(0)); return; } if (pick === 1) { endFright(); oops(`You turned around. Now ${FRONT_NAME} is behind you.`, () => both(0)); return; } if (pick === 2 && ++go > 34) { Sounds.step(0.4); endFright(); if (r + 1 < N) both(r + 1); else hug(); }
        });
    };
    const hug = () => {
        hush(1); back(ART.nightWay(scene)); const im = cut(K.add(scene.add.image(400, 205, monsterPic(scene, 'front')).setScale(0.6), 1484)), dk = cut(top(1486)), w = words(), L = { 20: 'Two long arms fold around you, like a coat.', 260: `${FRONT_NAME} looks. It looks right at you.`, 520: '"Nobody here," it says. And it goes away.' }; K.wait(780, () => { K.wipe(); hush(0); fin(); }, t => { if (L[t]) w.setText(L[t]); if (t === 520) speak(FRONT, 'Nobody here. What a pity.'); im.setScale(0.6 + ease(t, 200, 480) * 0.35 - ease(t, 560, 760) * 0.9 > 0 ? 0.6 + ease(t, 200, 480) * 0.35 - ease(t, 560, 760) * 0.9 : 0.01).setAlpha(1 - ease(t, 640, 750)); dk.clear(); const k = ease(t, 10, 150); for (const m of [-1, 1]) { const X = 400 + m * (330 - k * 185), P = [{ x: 400 + m * 340, y: 30 }, { x: 400 + m * 340, y: 380 }]; for (let i = 0; i <= 8; i++) P.push({ x: X + m * Math.abs(i - 4) * 9 + Math.sin(t / 50 + i) * 2, y: 380 - i * 44 }); dk.fillStyle(0x020203, 0.97).fillPoints(P, true); for (let f = 0; f < 5; f++) dk.fillStyle(0x020203, 1).fillPoints([{ x: X + m * 8, y: 176 + f * 21 }, { x: X + m * 8, y: 192 + f * 21 }, { x: X - m * (62 - Math.abs(f - 2) * 9) * k, y: 192 + f * 21 }], true); } if (t > 200 && t < 560 && t % 30 === 0) Sounds.heartbeat(0.6); });
    };

    // ---- Home ----
    const fin = () => {
        B.night = 0.25; partner.here = true; appearIn(scene, 'flat', 4.5, 4.5, 1200); const end = () => bonusEnd(scene, soft ? 'SAFE AND WARM' : 'DON\'T TURN AROUND', soft ? `${BEHIND_NAME} walks behind you. For ever.\nAnd that is a good thing! 👣` : 'Can you still hear the steps behind you?\nGood. 👣');
        talk([[partner, 'Suzy! There you are! Tea is ready. Why do you walk backwards?'], [player, `I met ${BEHIND_NAME}. It walks behind me, and it is very kind. And very tall.`], [null, '(Step, step, step. And one step more. It sounds nice now.)'], [player, 'Good night, whoever you are. And thank you for the blanket.']], () => ask(() => { if (soft) end(); else after(end); }));
    };
    // Owner: "why cant you look at afterstep any time of the chapter": because Facewell would then be
    // behind you. Now it is gone, so here, once, you may ("you decide": super creepy but nice)
    const ask = then => talk([[null, `(${FRONT_NAME} is gone. It is safe now. Somebody stands behind you, very quietly.)`], [BEHIND, 'If you want, you may turn around now. Only once.']], () => choose('Turn around?', '👀 Yes', () => look(then), '👣 No', () => talk([[BEHIND, 'That is all right. I am a bit shy, too.'], [null, '(In the morning, your lost shoe stands next to your bed. It is very clean.)']], then)));
    const look = then => {
        hush(1); back(); const im = cut(K.add(scene.add.image(400, 205, ART.afterstep(scene)).setAlpha(0), 1484)), w = words(), L = { 20: 'You turn around. Very slowly.', 250: 'It is so tall that it has to bend down.', 480: soft ? 'Hello!' : '...', 640: 'It has your shoe.' };
        K.wait(860, () => chat([[BEHIND, 'I am sorry that I pulled your foot. The light in the tunnel was its smile. I wanted to pull you BACK.'], [player, 'You were saving me! The whole time! You have very nice eyes.'], [player, 'And in the dark, when you went so quiet?'], [BEHIND, `I was listening for ${FRONT_NAME}. You were very good at holding your breath.`], [BEHIND, 'Nobody has ever looked at me before. Everybody runs away. Good night, Suzy.']], then), t => { if (L[t]) w.setText(L[t]); if (t < 420 && t % Math.max(24, 56 - (t >> 4)) === 0) Sounds.heartbeat(0.5); if (t === 200) Sounds.breath(); im.setAlpha(ease(t, 200, 520)).setScale(1.5 - ease(t, 200, 700) * 0.46).setY(205 + (1 - ease(t, 200, 700)) * 60); if (t === 640) Sounds.keyFound(); });
    };
    const after = end => {
        hush(1); back(); const w = K.text(400, 280, '', '26px', CREAM), g = top(), L = { 30: 'So do not worry about the steps behind you.', 260: 'Worry when they STOP.', 470: '...', 640: 'Because then you should ask yourself:', 850: 'what is in FRONT of you?', 1080: '' };
        K.wait(1230, () => jump(() => { hush(0); end(); }, 14), t => { if (L[t] !== undefined) w.setText(L[t]); if (t < 440 && t % 46 === 0) Sounds.step(0.32); if (t > 640 && t % Math.max(16, 46 - Math.floor((t - 640) / 18)) === 0) Sounds.heartbeat(0.55); g.clear(); const o = ease(t, 900, 1060) * 0.35; if (o) for (const m of [-1, 1]) g.fillStyle(0xe8dccb, o).fillCircle(400 + m * 118, 210, 5); });
    };

    B.label = () => null; B.use = () => {}; B.shut = () => 'Not now!'; B.start = { start, home, torch, ladder, windows, wardrobe, breathe, cams, chair5, crawl, both, hug, fin, look, after };       // for the tests
    B.run = () => { if (B.again) { const f = B.again; B.again = null; f(); } };
    start();
}
