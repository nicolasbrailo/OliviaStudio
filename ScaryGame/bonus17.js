// ===========================
// BONUS CHAPTER 32: DO NOT GO HOME (6 ideas, one story)
// ===========================
// Owner, after 6 ideas: "do all of them in order the name should be zack".
//  1 the lift (somebody gets in at a floor without a number and faces the wall; look
//  down when it turns round)   2 the phone call (find the ringing phone in the dark; it
//  is Suzy: "Do not go home")   3 the empty circus (stay out of the spotlight)   4 the
//  snowmen (one more every morning; which one breathes?)   5 the shadow tailor (catch
//  your shadow before the sun comes up)   6 the door under the bed (it knocks politely)
// The secret: the tailor cut off Suzy's shadow in the lift. The shadow she catches on the
// roofs is a FALSE one that he made; the real one is so polite that it knocks. 😱 / 💀:
// the voice on the phone was Suzy herself, who phones back to this morning.
// Zack (KID_NAME, bonus16.js) helps: a ghost has no shadow, so nobody can steal it.
// Rooms (room.js): ring, roofs. The tailor's big face: HFACE.tailor (haunt.js).

const TAILOR_NAME = 'Aiden';        // the owner picked it
BONUS.push('Do Not Go Home');
BRIDGES.push('The eye is back where it belongs. But this morning, somebody phoned the office. It was a girl, and she sounded just like Suzy.');

Object.assign(ART, {
    // Inside the lift; somebody faces the wall (580 x 330)
    lift: s => paintArt(s, 'artLift', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#4a4438'], [0.8, '#2c2822'], [0.81, '#1a1714'], [1, '#080706']]); for (let x = 40; x < w; x += 100) { artBox(c, x, 40, 84, 214, 'rgba(0,0,0,.22)'); artLine(c, [[x, 40], [x + 84, 40]], 2, 'rgba(210,190,140,.25)'); } artGlow(c, 290, 10, 210, '230,220,170', 0.35); artBox(c, 240, 0, 100, 9, '#e8e0b8'); artLine(c, [[0, 170], [580, 170]], 7, '#8a7648');
        artGlow(c, 290, 290, 110, '0,0,0', 0.9); const g = c.createLinearGradient(230, 0, 350, 0); g.addColorStop(0, '#0a090c'); g.addColorStop(0.5, '#1f1c24'); g.addColorStop(1, '#060508'); c.fillStyle = g; c.beginPath(); c.moveTo(262, 122); c.quadraticCurveTo(290, 108, 318, 122); c.lineTo(346, 296); c.lineTo(234, 296); c.fill(); for (const k of [-1, 1]) { artLine(c, [[290 + k * 32, 130], [290 + k * 46, 200], [290 + k * 43, 262]], 15, '#0d0b10'); for (let i = 0; i < 4; i++) artLine(c, [[290 + k * 43 - 6 + i * 4, 262], [290 + k * 43 - 8 + i * 5, 292]], 2, '#b0a898'); }
        artOval(c, 290, 84, 27, 33, '#1a1614'); for (let i = 0; i < 90; i++) artLine(c, [[290 + artR(-14, 14), 54], [290 + artR(-27, 27), 84], [290 + artR(-25, 25), artR(100, 124)]], artR(1, 3), ['#0a0808', '#241c18', '#141010'][i % 3]); artOld(c, w, h, 24);
    }),
    // The shadow tailor, thin as a needle (580 x 330)
    tailor: s => paintArt(s, 'artTailor', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#141a2a'], [1, '#2c2430']]); artGlow(c, 450, 80, 150, '210,215,235', 0.35); artOval(c, 450, 80, 34, 34, '#dfe2ea'); artPoly(c, [[0, 330], [0, 250], [90, 215], [170, 262], [580, 250], [580, 330]], '#08070b');
        artPoly(c, [[236, 330], [252, 190], [290, 172], [328, 190], [344, 330]], '#0c0a10'); artLine(c, [[290, 176], [290, 330]], 2, '#4a3a50'); artLine(c, [[258, 196], [282, 236], [300, 200], [322, 240]], 6, '#c8a94a'); for (let i = 0; i < 9; i++) artLine(c, [[262 + i * 7, 202], [262 + i * 7, 208]], 1, '#2a2010');
        artOval(c, 290, 118, 38, 58, '#000'); const g = c.createRadialGradient(280, 100, 4, 290, 118, 60); g.addColorStop(0, '#e2dccc'); g.addColorStop(0.7, '#a59c8c'); g.addColorStop(1, '#3a343a'); c.fillStyle = g; c.beginPath(); c.ellipse(290, 118, 36, 56, 0, 0, 7); c.fill(); artBox(c, 258, 18, 64, 52, '#09080c'); artBox(c, 238, 66, 104, 9, '#09080c'); artBox(c, 258, 56, 64, 8, '#5a2430');
        for (const k of [-1, 1]) { artOval(c, 290 + k * 15, 106, 11, 11, '#060406'); artOval(c, 290 + k * 15, 106, 7, 7, '#2e2830'); for (const [x, y] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) artOval(c, 290 + k * 15 + x, 106 + y, 1, 1, '#d8d0c0'); }
        artLine(c, [[264, 140], [290, 152], [316, 140]], 2.5, '#30181e'); for (let i = 0; i < 8; i++) artLine(c, [[268 + i * 6.3, 138 + Math.sin(i / 7 * 3.14) * 6], [268 + i * 6.3, 150 + Math.sin(i / 7 * 3.14) * 6]], 1.5, '#30181e');
        artLine(c, [[330, 200], [396, 226], [420, 170]], 13, '#0c0a10'); artLine(c, [[414, 180], [440, 84]], 7, '#b8bcc8'); artLine(c, [[420, 180], [396, 88]], 7, '#8c909c'); artOval(c, 408, 194, 13, 15, '#8c909c'); artOval(c, 408, 194, 7, 9, '#17141c'); artOval(c, 432, 192, 13, 15, '#b8bcc8'); artOval(c, 432, 192, 7, 9, '#17141c');
        artLine(c, [[250, 200], [188, 224], [152, 180]], 13, '#0c0a10'); for (let i = 0; i < 5; i++) artLine(c, [[152, 182], [118 + i * 14, 132 - Math.sin(i / 4 * 3.14) * 22]], 2, '#c8ccd6'); artOld(c, w, h, 24);
    }),
    // Under the bed there is a door (580 x 330)
    bedDoor: s => paintArt(s, 'artBedDoor', 580, 330, (c, w, h) => {
        artFill(c, w, h, [[0, '#1c2430'], [0.32, '#10141c'], [0.33, '#3a2c22'], [1, '#17100c']]); for (let i = 0; i < 9; i++) artLine(c, [[290 + (i - 4) * 46, 108], [290 + (i - 4) * 120, 330]], 2, 'rgba(0,0,0,.45)'); artBox(c, 40, 22, 500, 62, '#2f4a63'); for (let x = 46; x < 536; x += 13) artLine(c, [[x, 30], [x + artR(-3, 3), 108 + artR(-6, 8)]], artR(5, 9), ['#35536f', '#2a4258', '#223648'][Math.floor(artR(0, 3))]); artGlow(c, 290, 130, 260, '0,0,0', 0.75);
        artPoly(c, [[196, 158], [384, 158], [424, 292], [156, 292]], '#050304'); artPoly(c, [[204, 164], [376, 164], [412, 284], [168, 284]], '#4a3020'); for (let i = 1; i < 5; i++) artLine(c, [[204 + i * 34, 164], [168 + i * 49, 284]], 2, '#1c100a'); for (const y of [186, 256]) artBox(c, 190, y, 200, 9, '#6a665e'); artOval(c, 290, 226, 17, 13, '#8c8678'); artOval(c, 290, 227, 11, 8, '#2a1c14'); artLine(c, [[168, 287], [412, 287]], 3, 'rgba(255,214,140,.55)'); artGlow(c, 290, 292, 100, '255,206,130', 0.25); artOld(c, w, h, 26);
    })
});

function bonusHome(scene) {
    const B = bonus, K = picKit(scene), soft = !veryScary, FR = [110, 40, 580, 330], CREAM = '#eae4d8', PHONE = { name: 'Phone', voice: { v: 'amy', rate: 0.78 } }, TAILOR = { name: TAILOR_NAME, voice: { v: 'norman', rate: 0.8 } }, POLITE = { name: 'Voice', voice: { v: 'amy', rate: 0.86 } };
    const dread = () => { if (!soft) Sounds.dread(); }, next = n => { B.no = n; B.step = 0; B.noHaunt = false; updateHud(); goal(''); }, hush = on => { music.hush = on && Sounds.ctx ? Sounds.ctx.currentTime + 90 : 0; };
    const art = (key, x, y, z = 1, d = 1483) => K.add(scene.add.image(x, y, key).setScale(z), d), back = key => { const g = K.open(); if (key) art(key, 400, 205); return g; }, top = (d = 1485) => K.add(scene.add.graphics(), d), words = (y = 430, size = '24px') => K.text(400, y, '', size, CREAM);
    const cut = o => { const m = scene.make.graphics().setScrollFactor(0); m.fillStyle(0xffffff, 1).fillRect(...FR); bonusBits.push(m); return o.setMask(m.createGeometryMask()); };
    const press = (label, y, f) => K.add(bigButton(scene, 400, y, label, () => { if (!gamePaused) f(); }, { depth: 1500, w: 340, h: 84 }), 1500), snip = v => { Sounds.noise(0.07, v, 'highpass', 3800, 2600, 0.004); Sounds.noise(0.06, v * 0.8, 'highpass', 5200, 3600, 0.004, 0.13); };
    const clap = v => Sounds.noise(0.05, v, 'bandpass', 1300, 800, 0.003), dark = (o, a = 1) => o.setTintFill(0x07060c).setAlpha(a);
    partner.here = false; B.no = 1; B.night = 0.5; B.quiet = true; B.got = 0; B.lit = 0; B.sun = 0;
    B.hud = () => `✂️ ${B.no}/6${B.step === 2 ? `   📞 ${B.got}/3` : B.step === 3 ? `   🎟️ ${B.got}/4` : B.step === 5 ? `   👤 ${B.got}/3` : ''}`;
    if (!scene.textures.exists('newKidTex')) makePersonTexture(scene, 'newKidTex', { skin: '#e4e6ea', hair: '#16161e', shirt: '#2e3440', pants: '#1a1c24', sex: 'boy', age: 9 });
    const zack = B.zack = addCast(KID_NAME, 'newKidTex', { v: 'lessac', rate: 1.2 }, 'ring', 2.5, 7.5, { here: false }); zack.sprite.setAlpha(0.85);

    // ---- 1. The lift ----
    const start = () => { appearIn(scene, 'office', 4.5, 4.5, 1200); talk([[player, 'It is so late! I worked all day, and now I am the last one here.'], [player, 'I will take the lift down, and then I go home.']], lift); };
    const lift = () => {
        B.again = null; hush(1); const g0 = back(ART.lift(scene)), g = top(), lid = top(1486), num = K.text(400, 24, '9', '26px', '#ff8a5a'), w = words(404, '22px'); let p = 0, turn = 0, turns = 0, down = 0; w.setText('The lift stops at a floor with no number. Somebody gets in.');
        const btn = B.btn = press('🙈 Look down!', 500, () => { down = soft ? 80 : 62; Sounds.click(); }), LIMIT = soft ? 105 : ultra() ? 58 : 72; B.turning = () => turn;
        beginFright('bonusLift', t => {
            if (down > 0) down--; else if (!turn) p++; const fl = 9 - Math.floor(p / 110); num.setText(fl > 0 ? `▼ ${fl}` : '▼ ?'); if (p % 110 === 1 && !turn && !down) Sounds.tone(520, 0.4, 'sine', 0.12, 0, 500);
            if (!turn && !down && p > 200 && p % 170 === 40 && turns < 5) { turn = 1; turns++; Sounds.creak(0.3); w.setText('It is turning round. LOOK DOWN!'); p++; }
            if (p === 120) w.setText('It does not look at you. It looks at the wall.'); g.clear();
            if (turn) { turn++; const k = Math.min(1, turn / LIMIT); g.fillStyle(0x000000, 0.25 + k * 0.35).fillRect(...FR); if (!soft) for (const s of [-1, 1]) if (k > (s > 0 ? 0.35 : 0.75)) paleEye(g, 400 + s * 10 + (1 - k) * 14, 122, 5, 1, 400, 500); if (turn > LIMIT) { if (down > 0) { turn = 0; w.setText(['Do not look up yet...', 'It hums a little song.', 'It smells like cold wool.', 'You hear scissors. Snip, snip.', 'One more floor...'][turns - 1]); snip(0.16); } else { endFright(); K.wipe(); B.again = lift; tryAgain(scene, 'You saw its face.', () => {}); return; } } }
            lid.clear(); if (down > 0) lid.fillStyle(0x030204, 0.96).fillRect(FR[0], FR[1], FR[2], 262);
            if (p > 990) { endFright(); K.wipe(); hush(0); Sounds.keyFound(); talk([[player, 'It is gone! And the lift brought me back up. Back to the office?'], [player, 'My feet feel cold. And something is ringing in the dark...']], phone); }
        });
    };

    // ---- 2. The phone call ----
    const phone = () => { next(2); B.night = 0.7; appearIn(scene, 'office', 4.5, 4.5, 900); B.got = 0; B.step = 2; B.noHaunt = true; updateHud(); ringing(); };
    const ringing = () => { const f = randomFreeTile('office', 3) || randomFreeTile('office', 0); B.ph = { gx: f.gx, gy: f.gy }; B.warm = -1; };
    const seekPhone = () => {
        const P = B.ph, d = Math.hypot(P.gx - player.gx, P.gy - player.gy), w = d < 1.7 ? 2 : d < 3.2 ? 1 : 0; if (B.t % 80 === 0) for (let i = 0; i < 8; i++) Sounds.tone(i % 2 ? 1050 : 840, 0.06, 'square', Math.min(0.12, 0.13 / Math.max(1, d)), i * 0.065); if (w !== B.warm) { B.warm = w; goal(['📞 Follow the ringing: cold...', '📞 Follow the ringing: warmer!', '📞 It is HERE somewhere!'][w]); }
        if (d < 0.75) { B.ph = null; const n = B.got++; updateHud(); Sounds.click(); call(n); }
    };
    const call = n => talk([[[player, 'Hello? Who is there?'], [PHONE, 'Hello. This is Suzy. Please listen to me.'], [player, 'That is not possible. I am Suzy!']],
        [[PHONE, 'Do not go home tonight. He is waiting there, with his scissors.'], [player, 'Who is waiting there? Hello? ...It hung up.']],
        [[PHONE, 'He was in the lift with you. Look at the floor. What is missing?']]][n], () => { if (n < 2) ringing(); else missing(); });
    const missing = () => {
        B.step = 0; goal(''); hush(1); const g = back(); g.fillStyle(0x2c2a30, 1).fillRect(...FR).fillStyle(0x3c3632, 1).fillRect(110, 270, 580, 100).fillStyle(0xffe2a0, 0.13).fillTriangle(210, 100, 110, 370, 420, 370); K.who(420, 330, 'playerTex', 4.6); const w = words(); g.fillStyle(0x07060c, 0.6).fillEllipse(262, 338, 130, 14).fillStyle(0x2a2630, 1).fillRect(206, 130, 7, 206).fillEllipse(210, 338, 56, 12).fillStyle(0xd8b468, 1).fillPoints([{ x: 188, y: 84 }, { x: 232, y: 84 }, { x: 250, y: 134 }, { x: 170, y: 134 }], true); g.fillStyle(0x6a4a2c, 1).fillRect(560, 250, 90, 90).fillStyle(0x07060c, 0.6).fillEllipse(640, 344, 120, 16);
        K.wait(430, () => { K.wipe(); hush(0); talk([[player, 'My shadow! Somebody cut it off, with scissors!'], [player, 'The number of the phone is on this old ticket. It says "CIRCUS".']], circus); }, t => { if (t === 20) w.setText('The table has a shadow.'); if (t === 140) w.setText('The lamp has a shadow.'); if (t === 260) { dread(); w.setText('You do not.'); } });
    };

    // ---- 3. The empty circus ----
    const RG = ROOMS.ring, START3 = () => { appearIn(scene, 'ring', 1.5, 8.5); B.sp = { x: RG.x0 + 9, y: 2.5, tx: RG.x0 + 5, ty: 3, w: 60 }; B.lit = 0; };
    const circus = () => {
        next(3); B.night = 0.72; appearIn(scene, 'ring', 1.5, 8.5, 1200); talk([[player, 'Hello? There is nobody here. All the seats are empty.'], [null, '(Somebody claps. Slowly. Then a lamp goes on, and it looks for you.)']], () => { START3(); B.got = 0; B.step = 3; B.noHaunt = true; updateHud(); goal('🎟️ Get 4 tickets. Stay OUT of the light!');
            for (const p of [[4.5, 2.5], [9.5, 3.5], [6.5, 6.5], [10.5, 8.5]]) addItem('ring', '🎟️', () => { B.got++; updateHud(); if (B.got < 4) { caption(['"ONE NIGHT ONLY!"', `"${TAILOR_NAME.toUpperCase()}, THE SHADOW TAILOR!"`, '"YOU PAY WITH YOUR SHADOW."'][B.got - 1], 170); return; } B.step = 0; B.noHaunt = false; goal(''); Object.assign(zack, { here: true, room: 'ring', gx: player.gx - 1, gy: player.gy }); placeSprite(zack);
                talk([[zack, `Hello, ${PLAYER_NAME}! It is me, ${KID_NAME}. Do not be scared.`], [player, `${KID_NAME}! Can he not steal YOUR shadow?`], [zack, 'I am a ghost. I have no shadow, so he cannot take it.'], [zack, 'He hides them in the snow, where it is cold. Look out of your window!']], snow); }, p); }); };
    const light = () => {
        const L = B.sp; if (L.w > 0) L.w--; else { const d = Math.hypot(L.tx - L.x, L.ty - L.y), v = soft ? 0.024 : ultra() ? 0.043 : 0.035; if (d < 0.1) { const me = Math.random() < 0.5; L.tx = me ? player.gx : RG.x0 + 1 + Math.random() * (RG.w - 2); L.ty = me ? player.gy : 1.5 + Math.random() * (RG.h - 2.5); L.w = 25; } else { L.x += (L.tx - L.x) / d * v; L.y += (L.ty - L.y) / d * v; } }
        const on = Math.hypot(L.x - player.gx, L.y - player.gy) < 1.35; B.lit = Phaser.Math.Clamp(B.lit + (on ? (soft ? 0.011 : ultra() ? 0.024 : 0.018) : -0.008), 0, 1); if (on && B.lit < 0.05) caption('They see you! Get out of the light!', 80); if (B.t % Math.round(70 - B.lit * 60) === 0) clap(0.12 + B.lit * 0.3); if (B.lit >= 1) { tryAgain(scene, 'Everybody claps. For YOU.', START3); }
    };

    // ---- 4. The snowmen ----
    const garden = (g, list, o = {}) => {
        g.clear(); g.fillStyle(0x1a2438, 1).fillRect(...FR).fillStyle(0xdfe4ee, 1).fillCircle(610, 86, 20).fillStyle(0x9fb0c8, 1).fillRect(110, 210, 580, 160).fillStyle(0xb8c6d8, 1).fillEllipse(250, 214, 330, 40).fillEllipse(560, 218, 300, 34);
        list.forEach((S, i) => { const { x, y, z } = S, T = o.t || 0; g.fillStyle(0x4a5a76, 0.6).fillEllipse(x, y, 80 * z, 14 * z); for (const [dy, r] of [[24, 32], [66, 24], [98, 18]]) g.fillStyle(0x8494ac, 1).fillCircle(x + 2 * z, y - dy * z, r * z).fillStyle(0xe4eaf2, 1).fillCircle(x - 2 * z, y - (dy + 2) * z, (r - 3) * z); g.lineStyle(3 * z, 0x2a1c14, 1).lineBetween(x - 20 * z, y - 70 * z, x - 48 * z, y - 92 * z).lineBetween(x + 20 * z, y - 70 * z, x + 48 * z, y - 88 * z); for (const s of [-1, 1]) { g.fillStyle(0x0a080c, 1).fillCircle(x + s * 7 * z, y - 102 * z, 3.6 * z); if (o.live === i && !soft && (T % 230) > 200) g.fillStyle(0xfff0d8, 1).fillCircle(x + s * 7 * z, y - 102 * z, 1.7 * z); if (o.angry) g.fillStyle(0xff5a3a, 1).fillCircle(x + s * 7 * z, y - 102 * z, 2 * z); } g.fillStyle(0xe07a2c, 1).fillTriangle(x - 3 * z, y - 98 * z, x + 3 * z, y - 98 * z, x, y - 82 * z); for (let k = 0; k < 5; k++) g.fillStyle(0x0a080c, 1).fillCircle(x + (k - 2) * 5 * z, y - (87 - Math.abs(k - 2) * 2 * (o.sad ? -1 : 1)) * z, 1.5 * z);
            if (o.live === i) { const u = T % 120; if (u < 60) for (let k = 0; k < 4; k++) g.fillStyle(0xffffff, 0.5 * (1 - u / 60)).fillCircle(x + (8 + k * 5 + u * 0.35) * z, y - (86 + u * 0.3 + (k % 2) * 5) * z, (3 + k + u * 0.06) * z); } });
        for (let i = 0; i < 40; i++) g.fillStyle(0xffffff, 0.7).fillCircle(110 + (i * 97 + (o.t || 0) * 0.3) % 580, 40 + (i * 61 + (o.t || 0) * (0.5 + i % 3 * 0.2)) % 330, 1.4); g.fillStyle(0x17110f, 1).fillRect(110, 106, 580, 7).fillRect(110, 40, 580, 8).fillRect(110, 362, 580, 10);
    };
    const line = (n, z) => Array.from({ length: n }, (_, i) => ({ x: 150 + (i + 0.5) * 500 / n, y: 270 + (i % 2) * 40 + (z - 0.6) * 60, z: z * (i % 2 ? 1.08 : 0.92) }));
    const snow = () => {
        next(4); zack.here = false; B.night = 0.45; appearIn(scene, 'flat', 4.5, 4.5, 1000); hush(1); K.open(); const g = cut(top(1482)), w = words(); const D = [['Monday. Five snowmen in the garden.', 5, 0.55], ['Tuesday. Six snowmen. Nobody made them.', 6, 0.65], ['Wednesday. Seven. They are closer.', 7, 0.78], ['They all look at your window.', 7, 0.95]]; K.wait(720, () => { K.wipe(); hush(0); talk([[player, 'The stolen shadows are inside the snowmen!'], [player, 'Snow does not breathe. So I look for the one that DOES.']], () => find(0)); }, t => { const i = Math.min(3, Math.floor(t / 180)); garden(g, line(D[i][1], D[i][2]), { t }); if (t % 180 === 1) { w.setText(D[i][0]); if (i === 3) dread(); else Sounds.wind(); } });
    };
    const find = r => {
        K.open(); const g = cut(top(1482)), n = 5 + r, L = line(n, 0.85), live = Math.floor(Math.random() * n), w = words(410, '22px'); B.live = live; B.men = []; let bad = 0, won = 0; w.setText('Which snowman breathes? Tap it!');
        L.forEach((S, i) => { const z = K.add(scene.add.rectangle(S.x, S.y - 55, 480 / n, 120, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 1486); z.on('pointerdown', () => { if (gamePaused || bad || won) return; if (i === live) { won = 1; Sounds.crash(); } else { bad = 90; dread(); Sounds.slam(); } }); B.men.push(z); });
        beginFright('bonusSnow', t => { if (bad && --bad === 0) { endFright(); K.wipe(); find(r); return; } garden(g, L, { t, live: won ? -1 : live, angry: bad && !soft }); if (bad) w.setText('Only snow. And now they are ALL awake.'); if (won) { won++; const S = L[live], k = won / 110; g.fillStyle(0x07060c, 0.9 * (1 - k)).fillEllipse(S.x + Math.sin(won / 8) * 14, S.y - 50 - won * 1.6, 36, 92); w.setText([`A shadow flies out! It was ${PARTNER_NAME}'s.`, `Another one! That was ${TEACHER_NAME}'s.`, 'The last one is... empty?'][r]); if (won > 120) { endFright(); K.wipe(); if (r < 2) find(r + 1); else talk([[player, 'Empty! My shadow is not here. But there are little black footprints.'], [player, 'They go up the wall, and over the roofs!']], roofs); } } });
    };

    // ---- 5. The shadow tailor ----
    const RF = ROOMS.roofs, sh = B.sh = { room: 'roofs', gx: 0, gy: 0, path: [], here: false, walkT: 0, rest: 0, sprite: dark(scene.add.sprite(0, 0, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(1.5)).setVisible(false) }, tl = B.tl = { room: 'roofs', gx: 0, gy: 0, path: [], here: false, wait: 0, sprite: scene.add.image(0, 0, ART.tailor(scene)).setCrop(236, 14, 108, 316).setOrigin(0.5, 1).setScale(soft ? 0.26 : 0.32).setVisible(false) }; bonusBits.push(sh.sprite, tl.sprite);
    const START5 = () => { appearIn(scene, 'roofs', 1.5, 8.5); Object.assign(sh, { gx: RF.x0 + 6.5, gy: 5.5, path: [], here: true, rest: 30 }); Object.assign(tl, { gx: RF.x0 + 10.5, gy: 1.5, path: [], here: true, wait: 200 }); B.sun = 0; B.got = 0; updateHud(); };
    const roofs = () => {
        next(5); hush(1); back(ART.tailor(scene)); const w = words(); K.wait(400, () => { K.wipe(); hush(0); B.night = 0.6; appearIn(scene, 'roofs', 1.5, 8.5, 900); talk([[player, 'There is my shadow! It is running away from me!'], [null, '(Catch it three times, before the sun comes up. And keep away from HIM.)']], () => { START5(); B.step = 5; B.noHaunt = true; updateHud(); goal('👤 Catch your shadow! Keep away from ' + TAILOR_NAME + '!'); }); }, t => { if (t === 10) { w.setText(`${TAILOR_NAME}, the shadow tailor.`); dread(); } if (t === 110) { w.setText(`"I am ${TAILOR_NAME}. What a lovely shadow you had."`); speak(TAILOR, `Good evening. I am ${TAILOR_NAME}. What a lovely shadow you had.`); } if (t === 270) { snip(0.3); w.setText('Snip. Snip.'); } if (t === 300) snip(0.3); });
    };
    const chase = () => {
        const d = Math.hypot(sh.gx - player.gx, sh.gy - player.gy), e = Math.hypot(tl.gx - player.gx, tl.gy - player.gy); B.sun += 1 / (60 * (soft ? 140 : 95)); B.night = 0.6 - B.sun * 0.35;
        if (sh.rest > 0) sh.rest--; else if (sh.path.length) { stepPath(sh, [0.045, 0.05, 0.054][B.got] * (soft ? 0.85 : 1)); if (!sh.path.length) sh.rest = soft ? 75 : 48; } else if (d < 4.5) { const f = randomFreeTile('roofs', 4.5) || randomFreeTile('roofs', 0); sh.path = findPath(sh, (a, b) => a === Math.floor(f.gx - RF.x0) && b === Math.floor(f.gy)) || []; }
        if (tl.wait > 0) tl.wait--; else { if (B.t % 26 === 0) tl.path = findPath(tl, (a, b) => a === Math.floor(player.gx - RF.x0) && b === Math.floor(player.gy)) || []; stepPath(tl, soft ? 0.014 : ultra() ? 0.026 : 0.021); } if (B.t % 95 === 0) snip(Math.min(0.35, 0.5 / Math.max(1, e)));
        if (e < 0.8) { tryAgain(scene, '"Hold still, please. Snip."', START5); return; } if (B.sun >= 1) { tryAgain(scene, 'The sun came up. No shadow!', START5); return; }
        if (d < 0.85) { B.got++; Sounds.coin(); updateHud(); if (B.got < 3) { caption(['It slips out of your hands!', 'Once more!'][B.got - 1], 120); sh.path = []; sh.rest = 0; const f = randomFreeTile('roofs', 5); if (f) Object.assign(sh, { gx: f.gx, gy: f.gy }); return; } B.step = 0; B.noHaunt = false; sh.here = tl.here = false; goal(''); Object.assign(zack, { here: true, room: 'roofs', gx: player.gx + (player.gx - RF.x0 > 6 ? -1 : 1), gy: player.gy }); placeSprite(zack); talk([[player, 'I have it! Come here, you silly shadow.'], [zack, 'I will sew it on again. Look, now it is stuck to your feet.'], [zack, `But that was very easy. ${TAILOR_NAME} did not even shout...`], [player, 'I do not care. I am tired, and I am going home!']], home); }
    };

    // ---- 6. The door under the bed ----
    const home = () => { next(6); zack.here = false; B.night = 0.6; appearIn(scene, 'flat', 3.5, 3.5, 1200); talk([[player, 'Home at last! Now I only want to sleep.'], [null, '(Knock, knock. It comes from under your bed.)']], () => knocks(0)); };
    const knocks = r => {
        const N = [2, 3, 5][r]; hush(1); back(ART.bedDoor(scene)); const g = top(), w = words(404, '22px'); let mine = 0, quiet = 0, phase6 = 0, t0 = 0; w.setText(['Under the bed, there is a door. Listen...', 'It knocks again. Very politely.', 'And one more time...'][r]);
        const btn = B.kn = press('✊ Knock back', 500, () => { if (phase6 !== 1) return; mine++; quiet = 0; Sounds.tone(150, 0.12, 'sine', 0.5, 0, 90); w.setText(`You knock. (${mine})`); }).setVisible(false); B.want = N;
        beginFright('bonusKnock', t => {
            g.clear(); if (!phase6) { const u = t - 80, i = Math.floor(u / 34); if (u >= 0 && i < N) { if (u % 34 === 0) Sounds.tone(130, 0.14, 'sine', 0.6, 0, 80); if (u % 34 < 9) { g.lineStyle(3, 0xffdca0, 0.7); for (const q of [0, 1]) g.strokeEllipse(400, 262, 70 + q * 34 + u % 34 * 4, 40 + q * 18 + u % 34 * 2); } } if (i >= N) { phase6 = 1; btn.setVisible(true); w.setText('Knock back, just as many times!'); } return; }
            if (phase6 === 1 && mine) { if (++quiet > 85) { btn.setVisible(false); phase6 = mine === N ? 2 : 3; t0 = t; if (phase6 === 2) { Sounds.coin(); w.setText(['It is happy. It waits a little.', '"Thank you. You are very kind."', '"May I come in now, please?"'][r]); } else { dread(); w.setText('No. That was not the same number. It waits...'); } } }
            if (phase6 > 1 && t - t0 > 130) { endFright(); K.wipe(); if (phase6 === 3) knocks(r); else if (r < 2) knocks(r + 1); else { hush(0); talk([[player, 'Who are you? And why are you so polite?'], [POLITE, 'Good evening. I am your shadow. I walked all the way home.'], [player, 'But my shadow is HERE. We sewed it to my feet!'], [POLITE, 'Then wave your hand, please. And look at the wall.']], wave); } }
        });
    };
    const wave = () => {
        hush(1); const g = back(); g.fillStyle(0x4a4238, 1).fillRect(...FR).fillStyle(0xffdca0, 0.14).fillCircle(400, 180, 210); const s = cut(dark(K.who(470, 420, 'playerTex', 9, 1484), 0.92)), me = cut(K.who(230, 390, 'playerTex', 5, 1486)), e = cut(top()), arm = cut(top(1484)), w = words();
        const A = (x, y, z, up, col) => arm.lineStyle(z * 3.4, col, 1).lineBetween(x + z * 5, y - z * 17, x + z * (10 + up * 1), y - z * (12 + up * 14));
        K.wait(640, () => { K.wipe(); hush(0); choose('Which one is your shadow?', '🚪 The one that knocks', () => open6(), '👣 The one on the wall', () => { dread(); caption('It smiles. Your own shadow never smiled before!', 150); K.wait(160, wave); }); }, t => {
            arm.clear(); e.clear(); const up = K.ramp(t, 60, 80) * (1 - K.ramp(t, 210, 230)) * (0.85 + Math.sin(t / 7) * 0.15), late = K.ramp(t, 330, 350); A(470, 420, 9, late * (0.85 + Math.sin(t / 7) * 0.15), 0x0b090d); A(230, 390, 5, up, 0xb08a4c);
            if (t === 40) w.setText('You wave your hand.'); if (t === 130) w.setText('The shadow on the wall does not.'); if (t === 230) w.setText('You stop.'); if (t === 335) { dread(); w.setText('NOW it waves.'); } if (t > 440) s.setScale(9 + K.ramp(t, 440, 640) * 2); if (t > 450 && !soft) { const o = K.ramp(t, 450, 466), z = s.scaleX; paleEye(e, 470 - z, 420 - z * 31, 9, o, 230, 300); paleEye(e, 470 + z * 2.6, 420 - z * 31, 9, o, 230, 300); } if (t === 455) w.setText('And it turns its head to you.');
        });
    };
    const open6 = () => {
        hush(1); back(ART.bedDoor(scene)); const g = cut(top()), w = words(), s = cut(dark(K.who(400, 380, 'playerTex', 5, 1486), 0)); Sounds.creak(0.4); w.setText('You open the door under the bed.');
        K.wait(560, () => { K.wipe(); hush(0); talk([[POLITE, 'Thank you for waiting. It was a very long way.'], [player, `You are MY shadow! And the other one was a trick from ${TAILOR_NAME}!`]], coda); }, t => { const k = K.ramp(t, 20, 120); g.clear().fillStyle(0xffd890, k).fillPoints([{ x: 314, y: 169 }, { x: 486, y: 169 }, { x: 522, y: 289 }, { x: 278, y: 289 }], true).fillStyle(0xffd890, k * 0.12).fillCircle(400, 230, 190); if (t === 170) { Sounds.shriek(); snip(0.3); w.setText('The false shadow falls down into the light!'); } if (t > 170 && t < 260) g.fillStyle(0x07060c, 1).fillEllipse(400 + Math.sin(t / 5) * 12, 90 + (t - 170) * 1.7, 60 * (1 - K.ramp(t, 200, 260)), 100 * (1 - K.ramp(t, 200, 260))); if (t === 330) { Sounds.keyFound(); w.setText('And another one climbs out. It bows.'); } s.setAlpha(K.ramp(t, 330, 400) * 0.95); });
    };
    const coda = () => {
        if (soft) { fin(); return; } hush(1); const g = back(); g.fillStyle(0x15131c, 1).fillRect(...FR).fillStyle(0x3a2a20, 1).fillRect(110, 280, 580, 90).fillStyle(0x0a080c, 1).fillRoundedRect(330, 226, 140, 60, 12).fillRoundedRect(310, 196, 180, 26, 13).fillStyle(0xb8a87c, 1).fillCircle(400, 254, 20).fillStyle(0x0a080c, 1).fillCircle(400, 254, 8); const w = words(), L = ['On the table, there is an old phone.', 'You know what you have to do.', 'You dial your own number. It rings this morning.', '"Hello? Who is there?" says your own voice.', '"Hello. This is Suzy. Please listen to me."'], N = 150;
        K.wait(L.length * N + (ultra() ? 520 : 60), fin, t => { const i = Math.floor(t / N); if (t % N === 1 && i < L.length) { w.setText(L[i]); if (i === 2) Sounds.ring(); if (i === 4) dread(); } const u = t - L.length * N; if (u === 40) w.setText('Then you hang up. It is over now.'); if (u === 200) { w.setText(''); Sounds.tone(130, 0.14, 'sine', 0.6, 0, 80); } if (u === 234) Sounds.tone(130, 0.14, 'sine', 0.6, 0, 80); if (u === 300) w.setText('Knock, knock.'); if (u === 400) { dread(); w.setText('But BOTH shadows are home already...'); } });
    };
    const fin = () => { B.night = 0.1; B.mine = true; Object.assign(zack, { here: true, room: 'office', gx: ROOMS.office.x0 + 6.5, gy: 4.5 }); appearIn(scene, 'office', 4.5, 4.5, 1200); placeSprite(zack); partner.here = true; standNear(partner); hush(0); talk([[partner, `Good morning! Everybody has a shadow again. Well, everybody but ${KID_NAME}.`], [zack, 'That is all right. Mine would only be scared of me.']], () => bonusEnd(scene, 'HOME AGAIN', soft ? 'Your shadow says good night. Very politely. 🌙' : 'If something knocks tonight, count the knocks. ✊\nAnd always be polite.')); };

    B.label = () => null; B.use = () => {}; B.shut = () => 'Not now!'; B.start = { start, lift, phone, missing, circus, snow, find, roofs, home, knocks, wave, open6, coda, fin };       // for the tests
    B.draw = () => {
        const on = B.step === 3 && player.room === 'ring'; if (on) { const p = gridToWorld(B.sp.x, B.sp.y); bonusG.fillStyle(0xfff0c0, 0.09).fillTriangle(p.x, p.y - 420, p.x - 60, p.y, p.x + 60, p.y).fillStyle(0xfff0c0, 0.24).fillEllipse(p.x, p.y, 122, 61); const x = player.sprite.x, y = player.sprite.y - 84; if (B.lit > 0) bonusG.fillStyle(0x100c14, 0.9).fillRect(x - 32, y, 64, 9).fillStyle(0xff5a4a, 1).fillRect(x - 30, y + 2, 60 * B.lit, 5); if (!soft) for (let i = 0; i < 11; i++) { const o = Phaser.Math.Clamp(B.lit * 14 - i, 0, 1); if (o) { const q = gridToWorld(RG.x0 + 0.8 + i, 0.4); paleEye(bonusG, q.x - 5, q.y - 34 - i % 3 * 9, 3.4, o, x, y); paleEye(bonusG, q.x + 5, q.y - 34 - i % 3 * 9, 3.4, o, x, y); } } }
        const r = player.room === 'roofs'; sh.sprite.setVisible(sh.here && r); tl.sprite.setVisible(tl.here && r); if (sh.here && r) { placeSprite(sh); const s = sh.sprite; s.setFrame(sh.path.length ? 1 + Math.floor(B.t / 7) % 2 : 0).setFlipX(player.gx - player.gy > sh.gx - sh.gy); bonusG.fillStyle(0xa8b8ff, 0.13).fillEllipse(s.x, s.y - 26, 46, 72); for (const k of [-3, 4]) bonusG.fillStyle(0xe8ecff, 1).fillCircle(s.x + k, s.y - 46, 1.7); } if (tl.here && r) placeSprite(tl);
        if (B.step === 5) { bonusG.fillStyle(0xffb35c, B.sun * 0.12).fillCircle(player.sprite.x, player.sprite.y - 40, 60); const x = player.sprite.x, y = player.sprite.y - 84; bonusG.fillStyle(0x100c14, 0.9).fillRect(x - 32, y, 64, 9).fillStyle(0xffb35c, 1).fillRect(x - 30, y + 2, 60 * B.sun, 5); }
        if (B.step === 2 && B.ph && B.warm === 2) { const p = gridToWorld(B.ph.gx, B.ph.gy), u = B.t % 80; bonusG.lineStyle(2, 0xffe9a8, 0.6 * Math.max(0, 1 - u / 45)).strokeCircle(p.x, p.y - 12, 6 + u * 0.7); }
    };
    B.run = () => { if (B.again) { const f = B.again; B.again = null; f(); return; } if (B.step === 2 && B.ph) seekPhone(); if (B.step === 3) light(); if (B.step === 5) chase(); };
    start();
}
