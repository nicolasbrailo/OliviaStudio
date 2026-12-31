// ===========================
// BONUS CHAPTER 50: NOBODY SAYS CUT (8 ideas, one story, no animals)
// ===========================
// Owner, after "anymore ideas not animal related": "do all of them plus 3x" (the extra 3 are in extras.js).
//  1 the wet paint (paint over the door before it opens; not on the fingers)
//  2 the moving boxes (remember the scales: which box is the heaviest?)
//  3 the ice rink (somebody skates exactly where you skated: never cross them)
//  4 the karaoke machine (take the word it does NOT expect; it follows your mouse)
//  5 the escalator that only goes down (left, right, left)
//  6 the cinema (the film shows your NEXT move, so always do the one before)
//  7 the jumper with three arms (which jumper fits?)   8 the last lamp in the street (switch at the last moment)
// The secret: it is all a film set. REEL_NAME is the director; he films your fear and never says "Cut", so nobody
// may go home. TILDA_NAME knits the costumes and has three arms herself: she is good. Suzy says CUT.
// 🙂: everybody goes home. 😱 / 💀: the names at the end of the film. He stays bad. Nobody is hurt.
// No real camera is ever used. Slow fades only.

const REEL_NAME = 'Flickerjaw', TILDA_NAME = 'Tilda';       // picked for the owner, who may change them
BONUS.push('Nobody Says Cut');
BRIDGES.push('The animals are home. You make tea. Then you smell something. Fresh paint. In your own hall, in the middle of the night.');

Object.assign(ART, {
    rink: s => paintArt(s, 'artRink', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#0c1824'], [0.5, '#223a4c'], [1, '#101e2a']]); artGlow(c, 290, 165, 260, '170,220,255', 0.32); for (let i = 0; i < 60; i++) { const x = artR(0, 580), y = artR(0, 330), a = artR(0, 6.3), r = artR(16, 70); artLine(c, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5]], 1, 'rgba(230,245,255,.16)'); } for (const y of [0, 320]) artBox(c, 0, y, 580, 10, '#5a6a74'); for (const x of [0, 570]) artBox(c, x, 0, 10, 330, '#5a6a74'); artOld(c, w, h, 0); }),
    karaoke: s => paintArt(s, 'artKaraoke', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#14060e'], [0.75, '#2c1024'], [0.76, '#1a0c10'], [1, '#2a1618']]); for (let i = 0; i < 15; i++) artBox(c, i * 40, 0, 20, 250, 'rgba(120,20,50,.28)'); artGlow(c, 290, 130, 210, '255,120,200', 0.25); artBox(c, 130, 34, 320, 190, '#0a0a10'); artBox(c, 140, 44, 300, 170, '#101838'); for (const x of [40, 480]) { artBox(c, x, 130, 60, 120, '#0a080c'); artOval(c, x + 30, 165, 20, 20, '#24202a'); artOval(c, x + 30, 215, 24, 24, '#24202a'); } artOld(c, w, h, 14); }),
    escal: s => paintArt(s, 'artEscal', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#cfd4d0'], [0.1, '#4a5254'], [0.6, '#1c2226'], [1, '#020304']]); artGlow(c, 290, 0, 240, '255,250,220', 0.55); for (const k of [-1, 1]) artPoly(c, [[290 + k * 70, 20], [290 + k * 96, 20], [290 + k * 250, 330], [290 + k * 170, 330]], '#14181a'); artOld(c, w, h, 20); }),
    cinema: s => paintArt(s, 'artCinema', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#0a0408'], [1, '#12060a']]); artBox(c, 110, 14, 360, 186, '#b8b2a0'); artGlow(c, 290, 107, 230, '255,250,220', 0.25); for (const x of [0, 480]) for (let i = 0; i < 5; i++) artBox(c, x + i * 20, 0, 12, 260, '#4a0e1a'); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) artBox(c, -20 + i * 70 + r * 30, 262 + r * 34, 58, 70, r ? '#3a0c16' : '#2a0810'); artOld(c, w, h, 12); }),
    wardrobe: s => paintArt(s, 'artWardrobe', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#1c1410'], [0.78, '#3a2a20'], [0.79, '#160e0a'], [1, '#241810']]); artBox(c, 0, 36, 580, 6, '#8a7a5a'); const Q = ['#5a2a3a', '#2a4a5a', '#5a5a2a', '#3a2a5a', '#6a3a20', '#2a5a40']; for (let i = 0; i < 19; i++) { const x = i * 31; if (i > 5 && i < 13) continue; artPoly(c, [[x + 4, 56], [x + 26, 56], [x + 32, artR(170, 220)], [x - 2, artR(170, 220)]], Q[i % 6]); artLine(c, [[x + 15, 42], [x + 15, 56]], 2, '#8a7a5a'); } artGlow(c, 290, 130, 160, '255,210,140', 0.4); artOld(c, w, h, 24); }),
    lampStreet: s => paintArt(s, 'artLampStreet', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#04060e'], [0.72, '#141a2c'], [0.73, '#0c0c10'], [1, '#1a1a20']]); for (let i = 0; i < 7; i++) { const x = i * 84 - 6, t = artR(60, 110); artBox(c, x, t, 82, 240 - t, i % 2 ? '#10131e' : '#0c0f18'); artPoly(c, [[x - 3, t], [x + 41, t - 34], [x + 85, t]], '#07080e'); for (const [a, b] of [[14, 24], [50, 24], [14, 70], [50, 70]]) artBox(c, x + a, t + b, 17, 24, i === 6 ? '#6a5428' : '#05060a'); } artOld(c, w, h, 12); }),
    filmSet: s => paintArt(s, 'artFilmSet', 580, 330, (c, w, h) => { artFill(c, w, h, [[0, '#050506'], [0.75, '#141416'], [1, '#0a0a0c']]); for (let i = 0; i < 5; i++) { const x = 30 + i * 108; artBox(c, x, 110, 84, 160, '#4a4a5a'); for (const [a, b] of [[14, 24], [50, 24], [14, 74], [50, 74]]) artBox(c, x + a, 110 + b, 17, 24, '#22222c'); artLine(c, [[x + 84, 130], [x + 106, 270]], 5, '#8a6a40'); artLine(c, [[x + 84, 200], [x + 100, 270]], 4, '#8a6a40'); } for (const x of [90, 290, 490]) { artGlow(c, x, 40, 130, '255,240,200', 0.4); artOval(c, x, 30, 22, 16, '#fff2c8'); artLine(c, [[x, 0], [x, 20]], 5, '#2a2a30'); } artOld(c, w, h, 18); })
});
// Tilda: a kind old lady with knitting needles in her hair and three arms
function tildaTex(scene) {
    if (scene.textures.exists('tildaTex')) return 'tildaTex'; makePersonTexture(scene, 'tildaTex', { skin: '#e8c4a8', hair: '#d8d4de', shirt: '#b8485a', pants: '#4a3a5a', sex: 'girl', age: 60 }); const t = scene.textures.get('tildaTex'), c = t.getContext();
    for (let f = 0; f < 4; f++) { const R = (a, b, w, h, q) => { c.fillStyle = q; c.fillRect(f * PERSON_W + a, b, w, h); }, up = f === 3 ? 6 : f % 2; R(4, 22 - up, 6, 3, '#b8485a'); R(2, 16 - up, 3, 9, '#b8485a'); R(2, 13 - up, 3, 3, '#e8c4a8'); R(9, 2, 1.4, 9, '#c8a050'); R(22, 1, 1.4, 9, '#c8a050'); for (const x of [12, 16, 20]) R(x, 24, 1.6, 10, '#f0d8a0'); R(13, 4, 7, 3, '#eceaf2'); }
    t.refresh(); return 'tildaTex';
}
// The director: a thin man in black with a film camera for a head
function reelTex(scene) {
    if (scene.textures.exists('reelTex')) return 'reelTex'; makePersonTexture(scene, 'reelTex', { skin: '#3a3630', hair: '#1a1614', shirt: '#1c1a20', pants: '#121016', sex: 'boy', age: 50 }); const t = scene.textures.get('reelTex'), c = t.getContext();
    for (let f = 0; f < 4; f++) { const R = (a, b, w, h, q) => { c.fillStyle = q; c.fillRect(f * PERSON_W + a, b, w, h); }, O = (x, y, r, q) => { c.fillStyle = q; c.beginPath(); c.arc(f * PERSON_W + x, y, r, 0, 7); c.fill(); }; R(8, 5, 17, 13, '#26221e'); O(11, 4, 4, '#4a443a'); O(20, 4, 4, '#4a443a'); O(11, 4, 1.6, '#0a0808'); O(20, 4, 1.6, '#0a0808'); O(19, 11, 4.6, '#0a0808'); O(19, 11, 3, '#fff2c0'); R(18.4, 9.6, 1.4, 3, '#1a0c08'); for (let i = 0; i < 5; i++) R(10 + i * 3, 16, 1.6, 2, '#d8ccac'); R(13, 20, 7, 2, '#c8a838'); }
    t.refresh(); return 'reelTex';
}
Object.assign(ANIMAL_SKIN, { [REEL_NAME]: { tex: reelTex, v: ['hfc_male', 0.74] }, [TILDA_NAME]: { tex: tildaTex, v: ['alba', 0.95] } });      // for skins.js

function bonusFilm(scene) {
    const { B, K, soft, FR, CREAM, dread, next, hush, back, top, words, btn, tap, oops, chat, tell, jump, rnd, one, shuffle, hard, hearts, ease, tale, again } = chapterKit(scene, 'reel');
    const REEL = { name: REEL_NAME, voice: { v: 'hfc_male', rate: 0.74 } }, TILDA = { name: TILDA_NAME, voice: { v: 'alba', rate: 0.95 } }, SING = { name: 'Machine', voice: { v: 'kathleen', rate: 0.9 } }, P = scene.input.activePointer, bar = (g, k, col = 0xffd76a) => g.fillStyle(0x0a080a, 0.9).fillRect(300, 50, 200, 10).fillStyle(col, 1).fillRect(302, 52, 196 * Phaser.Math.Clamp(k, 0, 1), 6);
    Object.assign(B, { no: 1, night: 0.35, quiet: true }); partner.here = true; B.hud = () => `🎬 ${B.no}/8`; const wall = (x, y, s, size, col) => K.text(x, y, s, size, col);
    const start = () => { appearIn(scene, 'flat', 4.5, 4.5, 1200); talk([[partner, 'Suzy, did you paint a door on our wall? It is still wet.'], [player, 'I did not paint anything. And yesterday that door was closed!'], [null, '(It is only paint. But it is open now, just a little. And the paint is moving.)'], [partner, 'Here is the bucket with the wall colour. Paint over it, quickly!']], () => paint(0)); };

    // ---- 1. The wet paint ----
    const paint = r => {
        next(1); if (!r) B.miss1 = 0; back(ART.nightRoom(scene)); const g = top(), w = words(), W = 10, H = 13, X0 = 300, Y0 = 82, C = Array(W * H).fill(0), T = 60 * [hard(24, 17, 15), hard(22, 15, 13), hard(20, 14, 12)][r], DRIP = hard(44, 24, 17); let hand = null, handIn = rnd(80, 150), done = 0, hurt = 0;
        w.setText(tell(`${r + 1}/3   Paint over it. Not over the fingers.`, `${r + 1}/3   Hold the mouse and PAINT over the door! Stop when fingers come out! ${hearts(B.miss1)}`)); B.left1 = () => C.map((v, i) => v ? -1 : i).filter(i => i >= 0); B.hand1 = () => hand; B.at1 = i => [X0 + (i % W) * 20 + 10, Y0 + Math.floor(i / W) * 20 + 10];
        B.brush1 = (x, y) => { if (done) return; if (hand && hand.t > 26 && Math.hypot(x - hand.x, y - hand.y) < 44 && !hurt) { hurt = 60; B.miss1++; Sounds.boo(); w.setText(`It holds your brush. ${hearts(B.miss1)}`); return; } if (hurt) return; for (let i = 0; i < W * H; i++) { const [a, b] = B.at1(i); if (Math.hypot(a - x, b - y) < 31) { if (!C[i] && Sounds.ready('brush', 160)) Sounds.pop(); C[i] = 1; } } };
        beginFright('bonusPaint', t => {
            const k = t / T; if (P.isDown && t > 12) B.brush1(P.x, P.y); if (hurt) hurt--; if (!done && t % DRIP === 0) { const L = C.map((v, i) => v ? i : -1).filter(i => i >= 0); if (L.length) C[one(L)] = 0; }
            if (hand) { if (++hand.t > 110 || done) { hand = null; handIn = rnd(...hard([170, 260], [90, 170], [60, 130])); } } else if (--handIn <= 0 && !done) { hand = { x: rnd(330, 470), y: rnd(130, 300), t: 0 }; Sounds.creak(0.2); }
            const n = C.reduce((a, b) => a + b, 0); if (n >= W * H * 0.95 && !done) { done = 1; C.fill(1); Sounds.keyFound(); w.setText('Only a wall. Good.'); }
            g.clear().fillStyle(0x3a1410, 1).fillRect(X0 - 10, Y0 - 10, 220, 280); const o = Math.min(1, k) * 74; g.fillStyle(0x050304, 1).fillRect(X0, Y0, 200, 260).fillStyle(0x8a2c22, 1).fillPoints([{ x: X0 + o, y: Y0 }, { x: X0 + 200, y: Y0 }, { x: X0 + 200, y: Y0 + 260 }, { x: X0 + o, y: Y0 + 260 }], true).fillStyle(0x6a1e18, 1).fillRect(X0 + o + 18, Y0 + 20, 150 - o, 90).fillRect(X0 + o + 18, Y0 + 140, 150 - o, 96).fillStyle(0xe8c05a, 1).fillCircle(X0 + o + 12, Y0 + 132, 7);
            for (let i = 0; i < 9; i++) g.fillRect(0, 0, 0, 0).fillStyle(0x8a2c22, 0.9).fillRoundedRect(X0 + 8 + i * 22, Y0 + 256, 6, 12 + (i * 37 % 40) * Math.min(1, k + 0.3), 3); if (!soft && k > 0.4) for (const q of [-1, 1]) g.fillStyle(0xffe9a8, ease(k, 0.4, 0.7)).fillCircle(X0 + o / 2 + q * 9, Y0 + 90, 4);
            C.forEach((v, i) => { if (v) { const [x, y] = B.at1(i); g.fillStyle(i % 3 ? 0x34304a : 0x38344e, 1).fillRect(x - 10, y - 10, 21, 21); } });
            if (hand) { const a = Math.min(1, hand.t / 26); for (let q = 0; q < 4; q++) g.lineStyle(11, 0xb8a890, a).lineBetween(hand.x - 24 + q * 15, hand.y + 22, hand.x - 24 + q * 15, hand.y + 22 - a * (36 + (q % 2) * 12)).fillStyle(0xb8a890, a).fillCircle(hand.x - 24 + q * 15, hand.y + 22 - a * (36 + (q % 2) * 12), 5.5); }
            g.fillStyle(0xd8d0c0, 0.9).fillRoundedRect(P.x - 16, P.y - 8, 32, 16, 5).fillStyle(0x8a5a2c, 1).fillRect(P.x - 3, P.y + 8, 6, 26); bar(g, 1 - k);
            if (B.miss1 > 2 || (t > T && !done)) { oops('The door is open. Somebody says: "Come in, Suzy."', () => paint(0)); return; }
            if (done && ++done > 70) { if (r < 2) { endFright(); paint(r + 1); return; } chat([[partner, 'It is gone! But look at the floor. Wet footprints. They go from the wall to the front door.'], [player, 'So something came out before we painted it over.'], [null, '(In front of the house stands a van. Two men carry boxes into it. YOUR boxes. All of them say SUZY.)'], [partner, 'Are we moving? Nobody told me that we are moving!']], () => boxes(0)); }
        });
    };

    // ---- 2. The moving boxes ----
    const boxes = r => {
        next(2); if (!r) B.miss2 = 0; back(ART.nightRoom(scene)); const g = top(1483.5), w = words(), n = hard([3, 3, 4], [3, 4, 5], [4, 5, 6])[r], NAMES = shuffle(['Books', 'Toys', 'Plates', 'Shoes', 'Lamps', 'Socks']).slice(0, n), order = shuffle(NAMES.slice()), PAIRS = shuffle(order.slice(1).map((h, i) => [order[i], h])).map(p => shuffle(p.slice())), SEE = hard(150, 110, 88), L = K.text(300, 250, '', '18px', CREAM), R = K.text(500, 250, '', '18px', CREAM), bl = K.text(300, 210, '📦', '54px'), br = K.text(500, 210, '📦', '54px'); let open = 0, end = 0, ok = false;
        w.setText(tell(`${r + 1}/3   One is much too heavy. Remember.`, `${r + 1}/3   Look at the scales! Which box is the HEAVIEST of all?`)); B.best2 = () => open && !end ? order[n - 1] : null; B.pick2 = s => { if (!open || end) return; end = 1; ok = s === order[n - 1]; if (ok) { Sounds.knock(3); w.setText(soft ? `${s}! Something giggles in there.` : `${s}. Something in there knocks back.`); } else { B.miss2++; Sounds.boo(); w.setText(`No, that one is light. ${hearts(B.miss2)}`); } };
        beginFright('bonusBoxes', t => {
            const u = t - 50, i = Math.floor(u / SEE), v = u % SEE, on = u >= 0 && i < PAIRS.length; if (i >= PAIRS.length && !open && u > 0) { open = 1; for (const o of [L, R, bl, br]) o.setVisible(false); w.setText('Which one is the heaviest?'); NAMES.forEach((s, k) => btn(`📦 ${s}`, n < 4 ? 190 + k * 210 : 190 + (k % 3) * 210, 470 + Math.floor(k / 3) * 70, () => B.pick2(s), 196, 60, 0x7a5a34)); }
            g.clear(); const heavy = on ? order.indexOf(PAIRS[i][1]) > order.indexOf(PAIRS[i][0]) ? 1 : -1 : 0, a = on ? heavy * 0.2 * Math.min(1, v / 30) : 0; for (const o of [L, R, bl, br]) o.setAlpha(on ? Math.min(1, v / 10, (SEE - v) / 10) : 0); if (on && v === 0) { L.setText(PAIRS[i][0]); R.setText(PAIRS[i][1]); Sounds.creak(0.15); }
            const dy = Math.sin(a) * 210; g.fillStyle(0x4a3a2c, 1).fillTriangle(400, 236, 356, 344, 444, 344).lineStyle(10, 0x8a7a5a, 1).lineBetween(400 - 170, 240 - dy, 400 + 170, 240 + dy).fillStyle(0xd8b04a, 1).fillCircle(400, 240, 10); bl.setPosition(270, 204 - dy * 0.8); L.setPosition(270, 156 - dy * 0.8); br.setPosition(530, 204 + dy * 0.8); R.setPosition(530, 156 + dy * 0.8);
            if (open) { for (let k = 0; k < 5; k++) g.fillStyle(0x7a5a34, 1).fillRect(230 + k * 72, 270 + (k % 2) * 10, 62, 60).fillStyle(0x5a4024, 1).fillRect(230 + k * 72, 294 + (k % 2) * 10, 62, 8); if (end && ok) { const q = 230 + 2 * 72 + Math.sin(t) * 2; g.fillStyle(0x050304, 1).fillRect(q + 4, 266, 54, 10); if (end > 20) for (const z of [-1, 1]) g.fillStyle(0xffe9a8, 1).fillCircle(q + 31 + z * 9, 271, 3.4); } }
            if (B.miss2 > 2 && end > 50) { oops('They put the wrong box into the van. Now you are in the right one.', () => boxes(0)); return; }
            if (end && ++end > 85) { endFright(); if (!ok) { boxes(r); return; } if (r < 2) { boxes(r + 1); return; } chat([[player, 'Every day it is a bit heavier. So something is eating in there. Or growing.'], [null, '(On the lid somebody has written: PROPS. SCENE 2. DO NOT OPEN BEFORE THE ICE.)'], [partner, 'Props? That is what they call the things in a film. Before the ICE?'], [null, '(The van stops at the old ice rink. The lights are on, and the door is open.)']], rink); }
        });
    };

    // ---- 3. The ice rink ----
    const rink = () => {
        next(3); back(ART.rink(scene)); const g = top(), w = words(), NEED = hard(7, 10, 13), LAGS = hard([110], [80, 170], [66, 130, 200]); let me = { x: 400, y: 260, vx: 0, vy: 0 }, H = [], n = 0, miss = 0, safe = 90, star = { x: 560, y: 120 }; const show = s => w.setText(`${s ? s + '   ' : ''}⭐ ${n}/${NEED}   ${hearts(miss)}`);
        w.setText(tell('You skate alone. So why are there two tracks?', 'The mouse pulls you. Get the stars! Do not touch the one who skates in your tracks!')); B.me3 = () => me; B.star3 = () => star; B.who3 = () => LAGS.map(l => H[H.length - l]).filter(Boolean); B.aim3 = null;
        beginFright('bonusRink', t => {
            const A = B.aim3 || { x: P.x, y: P.y }, kx = keys.RIGHT.isDown || keys.D.isDown ? 1 : keys.LEFT.isDown || keys.A.isDown ? -1 : 0, ky = keys.DOWN.isDown || keys.S.isDown ? 1 : keys.UP.isDown || keys.W.isDown ? -1 : 0, d = kx || ky ? [kx, ky] : [A.x - me.x, A.y - me.y], q = Math.hypot(...d) || 1, f = kx || ky ? 0.11 : Math.min(0.11, q * 0.002); me.vx = (me.vx + d[0] / q * f) * 0.977; me.vy = (me.vy + d[1] / q * f) * 0.977; me.x += me.vx; me.y += me.vy; if (me.x < 136 || me.x > 664) { me.x = Phaser.Math.Clamp(me.x, 136, 664); me.vx *= -0.6; } if (me.y < 78 || me.y > 344) { me.y = Phaser.Math.Clamp(me.y, 78, 344); me.vy *= -0.6; }
            H.push({ x: me.x, y: me.y, v: me.vx }); if (H.length > 320) H.shift(); if (safe) safe--;
            if (Math.hypot(me.x - star.x, me.y - star.y) < 28) { n++; Sounds.coin(); show(); let k = 0; do star = { x: rnd(150, 650), y: rnd(100, 320) }; while (Math.hypot(star.x - me.x, star.y - me.y) < 150 && ++k < 30); }
            const F = B.who3(); if (!safe && F.some(o => Math.hypot(o.x - me.x, o.y - me.y) < 21)) { miss++; safe = 130; H = []; Sounds.boo(); show('Ice-cold hands on your back.'); }
            g.clear(); for (let i = 1; i < H.length; i += 2) for (const o of [-5, 5]) g.lineStyle(1.6, 0xe8f6ff, 0.12 + i / H.length * 0.4).lineBetween(H[i - 1].x + o, H[i - 1].y + 6, H[i].x + o, H[i].y + 6);
            g.fillStyle(0xffd76a, 0.25).fillCircle(star.x, star.y, 20 + Math.sin(t / 9) * 4).fillStyle(0xffe48a, 1); g.fillPoints(Array.from({ length: 10 }, (_, i) => ({ x: star.x + Math.sin(i * 0.628) * (i % 2 ? 6 : 14), y: star.y - Math.cos(i * 0.628) * (i % 2 ? 6 : 14) })), true);
            F.forEach((o, i) => { const a = safe ? 0.35 : 0.92; g.fillStyle(soft ? 0x5a78b0 : 0x06070c, a).fillEllipse(o.x, o.y - 14, 24, 44).fillCircle(o.x, o.y - 42, 12); if (soft) g.lineStyle(2, 0xffffff, a).lineBetween(o.x - 4, o.y - 37, o.x + 4, o.y - 37); for (const z of [-1, 1]) g.fillStyle(0xf4f0e0, a).fillCircle(o.x + z * 4.5 + (me.x > o.x ? 2 : -2), o.y - 43, i ? 1.8 : 2.6); });
            if (safe % 16 < 10) { kitGirl(g, me.x, me.y + 4, 0.44, true); g.lineStyle(3, 0xd8e8f0, 1).lineBetween(me.x - 10, me.y + 8, me.x + 10, me.y + 8); }
            if (miss > 2) { oops('Now there is only one track. And it is not yours.', rink); return; }
            if (n >= NEED) chat([[player, 'It did everything that I did, only a little later. As if it was practising to be me!'], [partner, 'In a film there is somebody like that. A double. They do the dangerous parts.'], [null, '(From the bar next door comes music. A machine sings, and it sings your name.)']], karaoke);
        });
    };

    // ---- 4. The karaoke machine ----
    const WORDS4 = [['moon', 'night', 'light'], ['door', 'floor', 'more'], ['hand', 'sand', 'land'], ['cold', 'old', 'gold'], ['rain', 'train', 'again'], ['bed', 'head', 'red'], ['key', 'see', 'me'], ['stair', 'hair', 'there'], ['sleep', 'deep', 'keep'], ['house', 'mouse', 'blouse'], ['wall', 'fall', 'tall'], ['eyes', 'lies', 'skies']], LINES4 = ['♪ I walk alone, I see the ...', '♪ And no one hears the ...', '♪ Oh Suzy, do you know the ...', '♪ It waits for you, behind the ...', '♪ Tonight I dream about the ...'];
    const karaoke = () => {
        next(4); back(ART.karaoke(scene)); const g = top(1483.5), line = wall(400, 130, '', '20px', '#9ad8ff').setWordWrapWidth(280), think = wall(400, 205, '', '26px', '#ff9ad8'), w = words(), NEED = 4, LAG = hard(52, 34, 25), T = hard(420, 270, 210), X = i => 190 + i * 210, B4 = [0, 1, 2].map(i => btn('', X(i), 500, () => B.sing4(i), 196, 84, 0x7a2a5a)); let W4 = [], guess = 0, over = -1, stay = 0, u = -20, n = 0, miss = 0, hit = 0; const show = s => w.setText(`${s ? s + '   ' : ''}🎤 ${n}/${NEED}   ${hearts(miss)}`), hoverAt = () => [0, 1, 2].find(i => Math.abs(P.x - X(i)) < 98 && Math.abs(P.y - 500) < 42) ?? -1;
        w.setText(tell('It knows what you will sing.', 'The machine says a word. Take ANOTHER one, quickly! It watches your mouse!')); B.guess4 = () => hit || u < 15 ? -1 : guess; B.sing4 = i => { if (hit || u < 0) return; if (i === guess) { hit = -1; miss++; Sounds.boo(); show('It sang that word before you did.'); } else { hit = 1; n++; Sounds.coin(); show(); } };
        beginFright('bonusKaraoke', t => {
            if (++u === 0) { W4 = shuffle(one(WORDS4).slice()); B4.forEach((b, i) => b.label.setText(W4[i])); line.setText(one(LINES4)); const h = hoverAt(); guess = h >= 0 ? h : rnd(0, 2); stay = 0; over = h; Sounds.tone(520, 0.12, 'square', 0.05); }
            if (u > 0 && !hit) { const h = hoverAt(); if (h !== over) { over = h; stay = 0; } else stay++; if (h >= 0 && h !== guess && stay > LAG) { guess = h; Sounds.pop(); } else if (h < 0 && u % (LAG * 2) === 0) guess = (guess + rnd(1, 2)) % 3; if (u > T) { hit = -1; miss++; Sounds.breath(); show('You said nothing. It sang on, with your voice.'); } }
            think.setText(u >= 0 && W4.length ? `"${W4[guess]}"` : ''); g.clear(); if (u >= 0) g.fillStyle(0xff9ad8, 0.9).fillRect(270, 228, 260 * Math.max(0, 1 - u / T), 5); for (let i = 0; i < 22; i++) g.fillStyle(0xff5aa0, 0.6).fillRect(262 + i * 13, 88 - Math.abs(Math.sin(t / 9 + i * 1.7)) * 13 + 14, 8, Math.abs(Math.sin(t / 9 + i * 1.7)) * 13); if (!soft && miss) for (const k of [-1, 1]) g.fillStyle(0xf4f0e0, 0.16 * miss).fillCircle(400 + k * 60, 160, 17);
            if (hit) { hit += Math.sign(hit); if (Math.abs(hit) > 36) { hit = 0; u = -12; } }
            if (miss > 2) { oops('It does not need you any more. It has got your whole song.', karaoke); return; }
            if (n >= NEED) chat([[SING, 'That is not the text. Please say the text. It is written on the page.'], [player, 'A page? Who writes down what I am going to say?'], [null, '(Paper comes out of the machine. SCENE 5. SUZY GOES DOWN THE ESCALATOR. SHE DOES NOT COME UP.)'], [player, 'Oh yes? Then I will do exactly the opposite!']], escalator);
        });
    };

    // ---- 5. The escalator that only goes down ----
    const escalator = () => {
        next(5); back(ART.escal(scene)); const g = top(), w = words(); let h = 0.36, foot = 0, n = 0, trip = 0, fast = 0, fastIn = 200, was = [0, 0], scroll = 0; const PULL = hard(0.0005, 0.00078, 0.00086), UP = 0.031;
        w.setText(tell('It only goes down. Nobody has ever come back up.', 'Run UP! Left foot, right foot, left, right! (Or the keys ⬅ ➡)')); B.foot5 = () => foot; B.step5 = k => { if (trip) return; if (k !== foot) { trip = 24; Sounds.boo(); w.setText('Not the same foot twice!'); return; } h += UP; foot = 1 - foot; n++; Sounds.step(0.2); }; const BL = btn('🦶 Left', 290, 500, () => B.step5(0), 200, 90, 0x3a6a8a), BR = btn('Right 🦶', 510, 500, () => B.step5(1), 200, 90, 0x3a6a8a);
        beginFright('bonusEscalator', t => {
            const now = [keys.LEFT.isDown || keys.A.isDown, keys.RIGHT.isDown || keys.D.isDown]; now.forEach((d, i) => { if (d && !was[i] && t > 8) B.step5(i); }); was = now; if (trip) trip--; if (fast) { fast--; if (!fast) { fastIn = rnd(200, 330); w.setText(''); } } else if (--fastIn <= 0) { fast = hard(60, 85, 95); w.setText(one(['Faster!', 'It wants you down there.', 'Do not look down.'])); Sounds.dread && !soft && Sounds.heartbeat(0.5); }
            const v = t > 60 ? PULL * (fast ? 2 : 1) : 0; h -= v; scroll += 0.5 + v * 1500; BL.setAlpha(foot ? 0.5 : 1); BR.setAlpha(foot ? 1 : 0.5); g.clear();
            for (let i = 0; i < 15; i++) { const k = ((i * 24 + scroll) % 360) / 360, y = 44 + k * k * 330, W = 74 + k * k * 110; g.fillStyle(0x6a7478, 0.35 + k * 0.4).fillRect(400 - W, y, W * 2, 4 + k * 13).fillStyle(0x0a0c0e, 0.8).fillRect(400 - W, y + 4 + k * 13, W * 2, 3 + k * 5); }
            const k = 1 - h, y = 56 + k * 270, z = 0.4 + k * 0.62; if (!soft) { const a = ease(k, 0.55, 0.95); for (let i = 0; i < 7; i++) g.lineStyle(9, 0x0a0608, a).lineBetween(250 + i * 50, 380, 262 + i * 46 + Math.sin(t / 14 + i) * 8, 372 - a * (56 + (i % 3) * 18)); } g.fillStyle(0x000000, 0.35).fillEllipse(400, y, 60 * z, 14 * z); kitGirl(g, 400 + (trip ? Math.sin(t) * 5 : 0), y - (n % 2) * 5, z, false);
            g.fillStyle(0x0a080a, 0.9).fillRect(660, 70, 14, 270).fillStyle(0x8af0a8, 1).fillRect(662, 72 + 266 * (1 - h), 10, 266 * h);
            if (h <= 0) { oops('Down. And down. And down. There is no last step.', escalator); return; }
            if (h >= 1) chat([[player, 'I am at the top! And there is a poster. TONIGHT: SUZY. A film in black and white.'], [partner, 'You are the star of a film? Why did you not tell me?'], [player, 'Because I did not know it. Come on, we will sit in the last row.'], [null, '(You sit in the last row. Behind you is only the wall. Then somebody behind you coughs.)']], () => jump(cinema));
        });
    };

    // ---- 6. The cinema (owner: "make the cinema easiear": slower, shorter, the hint is always there, 🙂 or a mistake = it tells you the move) ----
    const cinema = () => {
        next(6); back(ART.cinema(scene)); const g = top(), w = words(), NEED = hard(4, 6, 8), BEAT = hard(270, 215, 170), SIDE = ['⬅ Left', '⬇ Duck', 'Right ➡'], next6 = p => { let k = rnd(0, 2); if (k === p && Math.random() < 0.6) k = (k + rnd(1, 2)) % 3; return k; }; let S = [next6(-1)], n = 0, miss = 0, i = -1, u = 0, lean = -1, sweep = 0, from = 0, bad = false; S.push(next6(S[0])); const show = s => w.setText(`${s ? s + '   ' : ''}🍿 ${n}/${NEED}   ${hearts(miss)}`);
        w.setText('Remember the move in the film. 🔔 Do it AFTER the bell!'); B.move6 = () => i >= 0 && lean < 0 ? S[i] : -1; B.lean6 = k => { if (i < 0 || lean >= 0) return; lean = k; Sounds.click(); }; SIDE.forEach((s, k) => btn(s, 190 + k * 210, 500, () => B.lean6(k), 196, 84, 0x5a3a2a));
        const girl = (x, y, z, k) => { const c = z * 60; if (k === 1) kitGirl(g, x, y + c * 0.75, z, true); else kitGirl(g, x + (k < 0 ? 0 : (k - 1) * c), y, z, true); };
        beginFright('bonusCinema', t => {
            u++; if (sweep) sweep--; if (u > BEAT) { if (i >= 0) { bad = lean !== S[i]; from = S[i]; sweep = 34; if (bad) { miss++; Sounds.boo(); } else { n++; Sounds.pop(); } } i++; S.push(next6(S[S.length - 1])); lean = -1; u = 0; Sounds.tone(880, 0.25, 'sine', 0.12); }
            const k = S[i + 1], on = u < BEAT * 0.85; if (u === 2 && i >= 0) show(soft || miss ? `NOW: ${SIDE[S[i]]}` : 'NOW do the move from before!'); g.clear(); g.fillStyle(0xd8d2be, 1).fillRect(226, 58, 348, 176); if (on) { const a = ease(u, 14, 30); girl(400, 222, 0.98, u > 14 ? k : -1); g.lineStyle(13, 0x14100e, a); const hx = k === 0 ? 1 : k === 2 ? -1 : 0; if (hx) { g.lineBetween(400 + hx * 170, 130, 400 + hx * 40, 140); for (let q = -1; q < 2; q++) g.lineStyle(6, 0x14100e, a).lineBetween(400 + hx * 40, 140, 400 + hx * 16, 140 + q * 14); } else { g.lineBetween(400, 58, 400, 108); for (let q = -1; q < 2; q++) g.lineStyle(6, 0x14100e, a).lineBetween(400, 104, 400 + q * 15, 126); } } else g.fillStyle(0x14100e, 1).fillRect(226, 58, 348, 176);
            for (let q = 0; q < 5; q++) g.fillStyle(0x2a2420, 0.35).fillRect(240 + (t * 7 + q * 97) % 330, 58, 1, 176); g.fillStyle(0xfff6d8, 0.05).fillTriangle(400, 380, 226, 58, 574, 58); girl(400, 366, 0.92, lean); bar(g, 1 - u / BEAT);
            if (sweep) { const a = Math.sin(sweep / 34 * Math.PI), hx = from === 0 ? 1 : from === 2 ? -1 : 0; g.lineStyle(20, 0x0a0608, a); if (hx) g.lineBetween(400 + hx * 290, 330, 400 + hx * (290 - 280 * a), 316); else g.lineBetween(400, 210, 400, 210 + 90 * a); }
            if (miss > 2) { oops('The film goes on. In the film, your seat is empty.', cinema); return; }
            if (n >= NEED) chat([[player, 'Who sits behind us? There is only a wall back there!'], [null, '(No wall. A curtain. And behind the curtain hang a thousand clothes, and all of them are YOUR clothes.)'], [TILDA, 'Oh dear, you should not be here! You are not in this scene, my love.'], [partner, 'Madam, excuse me, but you have got three arms!'], [TILDA, 'And I need every one of them. Quick, help me! They all want their jumpers, and he hates waiting.']], jumpers);
        });
    };

    // ---- 7. The jumper with three arms ----
    const jumpers = () => {
        next(7); back(ART.wardrobe(scene)); const g = top(), o = K.add(scene.add.graphics(), 1486), w = words(396), NEED = hard(7, 10, 13), X = i => 175 + i * 150; let who = null, opts = [], good = 0, u = 0, n = 0, miss = 0, hit = 0; const T = () => hard(620, 400, 310) - n * hard(8, 9, 8), show = s => w.setText(`${s ? s + '   ' : ''}🧶 ${n}/${NEED}   ${hearts(miss)}`);
        const deal = () => { const m = n > 2 ? 2 : 1, a = rnd(1, hard(4, 5, 6)), h = rnd(1, m + (soft ? 0 : 1)), all = []; for (let q = 1; q < 8; q++) for (let z = 1; z < 4; z++) if (q !== a || z !== h) all.push([Math.abs(q - a) + Math.abs(z - h) + Math.random(), q, z]); all.sort((x, y) => x[0] - y[0]); opts = shuffle([[a, h], ...all.slice(0, 3).map(q => [q[1], q[2]])]); good = opts.findIndex(q => q[0] === a && q[1] === h); who = { a, h, s: Math.random() * 9 }; u = 0; };
        // arms go round the body: left, right, left...   thick = a jumper, thin = a shadow
        const shape = (G, x, y, z, a, h, col, wool, t = 0) => { G.fillStyle(col, 1).fillRoundedRect(x - 22 * z, y - 30 * z, 44 * z, 66 * z, 9 * z); for (let i = 0; i < a; i++) { const k = i % 2 ? 1 : -1, r = Math.floor(i / 2), b = (wool ? 0 : Math.sin(t / 22 + i) * 0.12) + 0.55 - r * 0.55, X1 = x + k * 18 * z, Y1 = y - 20 * z + r * 17 * z, X2 = X1 + k * Math.cos(b) * 46 * z, Y2 = Y1 + Math.sin(b) * 46 * z; G.lineStyle(wool ? 14 * z : 10 * z, col, 1).lineBetween(X1, Y1, X2, Y2); if (wool) G.lineStyle(14 * z, 0xf0d8a0, 1).lineBetween(X2 - k * Math.cos(b) * 7 * z, Y2 - Math.sin(b) * 7 * z, X2, Y2); else G.fillStyle(col, 1).fillCircle(X2, Y2, 8 * z); } for (let i = 0; i < h; i++) { const q = x + (i - (h - 1) / 2) * 25 * z; if (wool) G.fillStyle(0xf0d8a0, 1).fillEllipse(q, y - 32 * z, 20 * z, 12 * z).fillStyle(0x1a1014, 1).fillEllipse(q, y - 33 * z, 13 * z, 7 * z); else G.fillStyle(col, 1).fillCircle(q, y - 48 * z, 14 * z); } };
        w.setText(tell('They have more arms than you. Look closely.', 'Count the ARMS and the HEADS! Which jumper fits?')); B.good7 = () => hit || u < 15 ? -1 : good; B.pick7 = i => { if (hit || !who || u < 6) return; if (i === good) { hit = 1; n++; Sounds.coin(); show(); } else { hit = -1; miss++; Sounds.boo(); show('That one scratches. It is angry now.'); } }; for (let i = 0; i < 4; i++) tap(X(i), 498, 138, 160, () => B.pick7(i)); deal();
        beginFright('bonusJumpers', t => {
            u++; if (!hit && u > T()) { hit = -1; miss++; Sounds.breath(); show('Too slow. It is cold.'); } if (hit) { hit += Math.sign(hit); if (Math.abs(hit) > 44) { hit = 0; if (miss < 3 && n < NEED) deal(); } } const x = 400 + (u < 20 ? (20 - u) * 16 : 0) - (hit > 14 ? (hit - 14) * 14 : 0); g.clear(); shape(g, x, 236, 1.75, who.a, who.h, hit > 0 ? 0xb8485a : 0x08060a, hit > 0, t); if (hit <= 0 || !soft) for (let i = 0; i < who.h; i++) for (const k of [-1, 1]) g.fillStyle(soft ? 0xffffff : 0xffe9a8, 1).fillCircle(x + (i - (who.h - 1) / 2) * 44 + k * 8, 152, 3.6); bar(g, 1 - u / T());
            o.clear(); opts.forEach(([a, h], i) => { o.fillStyle(hit > 0 && i === good ? 0x2a5a3a : 0x241c26, 1).fillRoundedRect(X(i) - 68, 422, 136, 154, 12).lineStyle(3, 0x8a6a7a, 1).strokeRoundedRect(X(i) - 68, 422, 136, 154, 12); shape(o, X(i), 494, 0.95, a, h, [0xb8485a, 0x4a7ab8, 0x5a9a5a, 0xb88a3a][i], true); });
            if (miss > 2) { oops('It puts YOU on instead. You are quite warm.', jumpers); return; }
            if (n >= NEED) chat([[TILDA, 'Thank you, my love. Now listen, before he comes back. Nothing here is real.'], [TILDA, `The street, the door, the ice. It is all a film. ${REEL_NAME} is the director, and he films your fear.`], [player, 'Then he must have enough of it by now! When is the film over?'], [TILDA, 'It is over when somebody says the word. He never says it. None of us remember which word it is.'], [TILDA, 'Go home along the street. But careful: he switches the lamps off, one after the other. Yours is the last.']], lamps);
        });
    };

    // ---- 8. The last lamp in the street ----
    const lamps = () => {
        next(8); back(ART.lampStreet(scene)); const g = top(), w = words(), N = 7, X = i => 152 + i * 82, NEED = hard(5, 7, 9), WIN = hard(66, 42, 33); let k = 0, gap = 60, left = 0, n = 0, miss = 0, hit = 0, trick = 0; const show = s => w.setText(`${s ? s + '   ' : ''}💡 ${n}/${NEED}   ${hearts(miss)}`), deal = () => { k = 0; gap = rnd(40, 100); trick = soft ? 0 : rnd(0, 2); left = 0; };
        w.setText(tell('It comes nearer. Yours is the last one.', 'Only YOUR lamp is still on? Hold it! Not too early, not too late!')); B.now8 = () => !hit && k === N - 1; B.hold8 = () => { if (hit) return; if (k === N - 1) { hit = 1; n++; Sounds.keyFound(); show(); } else { hit = -1; miss++; Sounds.boo(); show('Too early. Now it knows where you are.'); } }; btn('💡 Hold the light!', 400, 500, () => B.hold8(), 380, 86, 0x8a6a1e);
        beginFright('bonusLamps', t => {
            if (hit) { hit += Math.sign(hit); if (Math.abs(hit) > 50) { hit = 0; deal(); } }
            else if (k === N - 1) { if (++left > WIN) { hit = -1; miss++; k = N; Sounds.breath(); show('Dark. Somebody stands next to you.'); } }
            else if (--gap <= 0) { if (trick && k > 2 && Math.random() < 0.4) { trick--; k -= rnd(1, 2); } else k++; Sounds.tone(190 - k * 14, 0.12, 'square', 0.08); gap = Math.random() < 0.25 ? rnd(60, 110) : rnd(...hard([28, 50], [14, 40], [10, 34])); }
            g.clear(); for (let i = 0; i < N; i++) { const lit = hit > 0 || i >= k, me = i === N - 1, x = X(i); g.fillStyle(0x08090e, 1).fillRect(x - 3, 180, 6, 160).fillEllipse(x, 342, 26, 8); if (lit) { g.fillStyle(me ? 0xffd27a : 0xfff0c0, 0.13).fillTriangle(x, 172, x - 46, 344, x + 46, 344).fillStyle(0xffe9a8, 0.28).fillCircle(x, 172, 21); } g.fillStyle(lit ? 0xfff4d0 : 0x20222a, 1).fillCircle(x, 172, 9); }
            kitGirl(g, X(6), 352, 0.5, true); if (k > 0 && hit <= 0) { const x = X(Math.min(k, N) - 1) + 6; g.fillStyle(0x030204, 1).fillEllipse(x, 298, 28, 92).fillRoundedRect(x - 15, 226, 30, 26, 4).fillCircle(x - 9, 222, 8).fillCircle(x + 9, 222, 8); g.fillStyle(soft ? 0x9ad8ff : 0xfff2c0, 1).fillCircle(x + 7, 239, 4.5); }
            if (miss > 2) { oops('Your lamp goes out. In the dark something turns, tick, tick, tick, like a film.', lamps); return; }
            if (n >= NEED) { endFright(); K.wipe(); jump(setScene); }
        });
    };
    // The lamp is a film lamp, and the houses are cardboard
    const setScene = () => {
        back(ART.filmSet(scene)); const g = top(), w = words(404, '22px'), him = K.who(400, 330, reelTex(scene), 3.4), me = K.who(250, 344, 'playerTex', 2.6), cody = K.who(190, 344, 'partnerTex', 2.6); hush(1);
        const go = () => { K.wipe(); hush(0); talk([[REEL, 'NO! No, no! Now I have to look at you, and I have not got a single line for myself!'], [null, '(The big lamps go out. The houses fall over. They are made of cardboard. Behind them the sun is coming up.)'], [TILDA, 'CUT! That was the word! Sixty years, and it is such a small word!'], [REEL, 'You have not seen the last of me. There is always a second film. And it is always worse.']], fin); };
        tale({ 10: 'You look up. This is no street lamp. It is a film lamp.', 170: `"More fear, please," says ${REEL_NAME}. "Once again from the beginning."`, 370: '"Scream, Suzy. It is in your text."' }, 520, () => { w.setText('What do you say?'); B.cut8 = i => { if (i === 1) { Sounds.jolt && Sounds.keyFound(); Sounds.cheer(); go(); } else { Sounds.boo(); w.setText('"Beautiful! Once again!" The camera goes on.'); } }; ['Aaaah!', '✂️ CUT!', 'Help me!'].forEach((s, i) => btn(s, 190 + i * 210, 500, () => B.cut8(i), 196, 84, 0x7a2432)); beginFright('bonusCut', () => { if (!him.active) endFright(); }); }, t => { him.setFrame(Math.floor(t / 26) % 2 ? 3 : 0); g.clear().fillStyle(0xfff2c0, 0.1 + Math.sin(t / 16) * 0.02).fillTriangle(424, 200, 140, 370, 330, 370); }, w);
    };

    // ---- The end ----
    const fin = () => {
        if (fright && fright.kind === 'bonusCut') endFright(); B.night = 0.1; appearIn(scene, 'flat', 4.5, 4.5, 1500); const til = addCast(TILDA_NAME, tildaTex(scene), TILDA.voice, 'flat', 6.5, 4.5), end = () => bonusEnd(scene, soft ? 'CUT!' : 'THE FILM GOES ON', soft ? 'Everybody goes home.\nTilda has knitted you a jumper. Two arms! 🧶' : 'Tonight, look for a small red light. 🔴\nIf you see it, you are doing very well.');
        talk([[til, 'I have not been home for sixty years. It smells of toast here. Real toast!'], [partner, 'Stay for breakfast! You can butter three slices at the same time.'], [til, `And here is a jumper for you, ${PLAYER_NAME}. I have measured you often enough.`], ...(soft ? [[player, 'It fits! Two arms, and one head. Thank you, Tilda!']] : [[player, 'It fits. But Tilda, why has it got a little microphone in the collar?']])], () => { if (soft) end(); else after(end); });
    };
    const after = end => {
        back(null); const w = words(150, '24px'), w2 = K.text(400, 250, '', '30px'), g = K.add(scene.add.graphics(), 1486), C = [[20, 'NOBODY SAYS CUT', 'a film'], [210, 'Suzy', PLAYER_NAME], [390, 'The partner', PARTNER_NAME], [570, 'Costumes', TILDA_NAME], [750, 'The scream', 'we used yours'], [960, 'Every step, every door, every click', 'YOU'], [1220, 'You sat very still. You were wonderful.', ''], [1430, 'Do not get up. We are still filming.', '']];
        K.wait(1660, () => { K.wipe(); jumpThen(scene, 'reel', 40, () => { hush(0); end(); }); }, t => { const i = C.findLastIndex(q => t >= q[0]); if (i >= 0) { const [a, s, v] = C[i], b = (C[i + 1] || [1640])[0], k = Math.min(1, (t - a) / 30, Math.max(0, (b - t) / 24)); if (t === a) { w.setText(s); w2.setText(v); if (i > 4) dread(); } w.setAlpha(k); w2.setAlpha(k); } if (t % 11 === 0) Sounds.tone(2100, 0.012, 'square', 0.02); if (t > 1220 && t % 34 === 0) Sounds.heartbeat(0.45); g.clear(); for (let q = 0; q < 12; q++) for (const x of [40, 744]) g.fillStyle(0x2a2620, 1).fillRoundedRect(x, (q * 54 + t * 1.2) % 648 - 40, 18, 28, 4); g.fillStyle(0xff3a2a, (0.55 + Math.sin(t / 20) * 0.35) * ease(t, 960, 1040)).fillCircle(700, 90, 9); });
    };

    B.label = () => null; B.use = () => {}; B.shut = () => 'Not now!'; B.start = { start, paint, boxes, rink, karaoke, escalator, cinema, jumpers, lamps, setScene, fin, after };       // for the tests
    B.run = again; start();
}
