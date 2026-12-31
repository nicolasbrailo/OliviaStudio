// ===========================
// 🌙 GALAXY'S NINE LIVES: six nights, you ARE Galaxy, and every night has its own monster
// ===========================
// Owner: "make bonuses for galaxy to play as and with diferent monsters and stuff like that". Title screen > 🐾 Animal
// story > 🌙. All six are open from the start, played in the real rooms (cat / girl button). Story: somebody has stolen
// Galaxy's nine lives while she slept, and five monsters have got them.
//  1 DUST_NAME, the dust under the bookshelf: rolls at you in a straight line. Step aside, he crashes and gets smaller
//  2 VAC_NAME, the vacuum cleaner: follows through the rooms and pulls you in. Take his 3 batteries
//  3 DOT_NAME, the red dot: catch it while it is red, stay away when it opens its eye
//  4 MICE_NAME, the king of the mice: walk only while he nibbles, stand still while he looks
//  5 FISH_NAME, the fish that fishes for cats: eat the fish WITHOUT a string
//  6 ECLIPSE, a black cat: walks exactly where you walked. Find 9 stars and never stand still
// The secret: she is Galaxy's TENTH life. Everybody stops counting at nine. 3 hearts each, nothing bad ever happens to
// Galaxy (she lands on her feet). Runs as a `bonus` with tale: true (so no big faces, cat eyes on) and cats: true.
// Store 'nights' = the nights you have won. The names were picked for the owner.

const DUST_NAME = 'Dustmaw', VAC_NAME = 'Vroomfang', DOT_NAME = 'Redwink', MICE_NAME = 'Nibblecrown', FISH_NAME = 'Gillgrin', ECLIPSE = 'Eclipse';
const NIGHTS = [['🧶', 'The Dust Under the Shelf', 2], ['🔌', 'The Thing in the Cupboard', 2], ['🔴', 'Do Not Follow the Dot', 1], ['🐭', 'A Crown of Tails', 2], ['🎣', 'The Fish Goes Fishing', 1], ['🌑', 'Number Ten', 1]];
const nightsWon = () => store.get('nights', []), livesBack = () => nightsWon().reduce((a, n) => a + NIGHTS[n - 1][2], 0);

Object.assign(ANIMAL_POSE, {
    dustmaw: f => { const C = (x, y) => (x * 7 + y * 5 + x * y) % 6 < 1 ? '#a8a2b0' : (x * 3 + y * 11) % 7 < 2 ? '#57525e' : '#77717f', b = f === 3 ? 1 : 0; return [...[[5, 12], [27, 11], [4, 23], [28, 22], [10, 5], [22, 4]].map(([x, y]) => [C, aEll(x, y + b, 3, 2.6)]), [C, aEll(16, 17 + b, 12, 12 - b), 1], ['#120e14', aEll(17, 23 + b, 6.4, f === 1 ? 4 : 2.6)], ['#ffe9a8', aEll(12.5, 14 + b, 2.6, 2.8)], ['#ffe9a8', aEll(21, 13 + b, 3.2, 3.4)], ['#0a0608', aEll(13.2, 14.4 + b, 1, 1.4)], ['#0a0608', aEll(21.8, 13.4 + b, 1.1, 1.6)], ['#d86a8a', aEll(17, 25 + b, 3, 1)]]; },
    vroom: f => { const w = f > 1 ? (f % 2 ? 1 : 0) : 0, R = '#a8283a'; return [['#1a1a22', aEll(7, 28, 3, 3), 1], ['#1a1a22', aEll(17, 28, 3, 3), 1], [R, aEll(12, 21, 10, 7.4), 1], ['#d84a5a', aEll(9.5, 17.6, 5, 2)], ['#3a3a48', aEll(20, 11 + w, 2, 7, 26), 1], ['#3a3a48', aEll(24.4, 7 + w, 4, 2.2, 14), 1], ['#3a3a48', aEll(28, 15 + w, 1.8, 8, -8), 1], ['#5a5a6a', aEll(27.5, 25.5 + w, 4.4, 3.2), 1], ['#0a0608', aEll(28, 27 + w, 3.2, 1.5)], ['#f0ece4', [26, 26 + w]], ['#f0ece4', [28, 26 + w]], ['#f0ece4', [30, 26 + w]], ['#c8ff6a', aEll(10, 21, 2, 1.8)], ['#c8ff6a', aEll(16.4, 20.6, 2, 1.8)], ['#0a0608', [10, 21]], ['#0a0608', [16, 20]]]; },
    mouseking: f => { const w = f > 1 ? (f % 2 ? 2 : -2) : 0, G = '#7a7080', D = '#544c5c', look = f === 1; return [...[-26, -8, 14].map((a, i) => ['#d89a9a', aEll(4.4 + i, 21 + i * 3, 1, 6, 50 + a), 1]), [D, aLeg(11, 25, 6, w * 8), 1], [D, aLeg(19, 25, 6, -w * 8), 1], [G, aEll(15, 21, 7.6, 7.4), 1], ['#8a2a4a', aEll(12, 21, 5, 7), 1], ['#a89aa8', aEll(18.6, 22, 3.4, 4.6)], [G, aEll(12.4, 9, 3.4, 3.4), 1], ['#e0a0a8', aEll(12.4, 9, 1.8, 1.8)], [G, aEll(23, 9, 3.4, 3.4), 1], ['#e0a0a8', aEll(23, 9, 1.8, 1.8)], [G, aEll(19, 13, 5.4, 4.6), 1], [G, aEll(24.6, 14.6, 3, 2)], ['#e88a90', [27, 14]], [look ? '#ff5a4a' : '#1a1016', aEll(17.4, 12.4, 1.3, 1.3)], [look ? '#ff5a4a' : '#1a1016', aEll(22, 12.4, 1.3, 1.3)], ['#ffd23a', aEll(18, 6.6, 4.4, 1.3), 1], ...[14.4, 18, 21.6].map(x => ['#ffd23a', aTri([x - 1.6, 6], [x, 1.6], [x + 1.6, 6])])]; },
    gillgrin: f => { const w = f > 1 ? (f % 2 ? 16 : -16) : 0, C = (x, y) => (x + y) % 4 < 1 ? '#5ab0a8' : '#2f7f86'; return [['#d8983a', aLeg(13, 23, 8, w), 1], ['#d8983a', aLeg(19, 23, 8, -w), 1], ['#e07a4a', aTri([7, 16], [0, 9], [1, 24])], [C, aEll(16, 16, 10.4, 8.6), 1], ['#e07a4a', aTri([10, 9], [16, 1], [20, 8])], ['#c8e8d8', aEll(18, 20.6, 7, 3)], ['#120e14', aEll(22.6, 19, 3.6, f === 1 ? 2.6 : 1.4)], ['#f4f0e0', aEll(21, 12.6, 3, 3), 1], ['#0a0608', aEll(22, 12.6, 1.1, 1.9)], ['#6a4426', aEll(27, 9, 0.9, 9, 18), 1]]; }
});

function startNight(scene, n) {
    if (titleOpen) closeTitle(); resetStory(scene); phase = 'bonus'; bigChapter = false; partner.here = false; partner.sprite.setVisible(false); doll.g.setVisible(false); monster.timer = 1e9;
    bonus = { n: 49, tale: true, cats: true, noHaunt: true, t: 0, no: n, step: 0, night: 0.55, torch: false, quiet: true, items: [], hintT: 0, hud: () => '', shut: () => null, label: () => null, use: () => {}, run: () => {} };
    if (card) { card.destroy(); card = null; } nightStory(scene, n); updateHud();
    const T = (y, s, size, col) => scene.add.text(0, y, s, { fontSize: size, color: col, fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0), c = card = scene.add.container(400, 450, [T(-20, `🌙 Galaxy's nine lives: night ${n}`, '22px', '#d6cfe4'), T(16, NIGHTS[n - 1][1], '30px', '#ffd76a')]).setScrollFactor(0).setDepth(1490).setAlpha(0);
    scene.tweens.add({ targets: c, alpha: 1, duration: 350, hold: 2300, yoyo: true, onComplete: () => { if (card === c) card = null; c.destroy(); } });
}

// The tools for a night in the real rooms, for nights.js and pack.js. O = { hero (a key of HERO), hud() when no game is on,
// won() = save it, end() = what comes after the last words }. G = the state of the game that is on now
function nightKit(scene, n, O) {
    const kit = chapterKit(scene, 'gnarl'), { B, rnd } = kit, me = player, H = HERO[O.hero], G = { miss: 0, safe: 0, icon: '', got: 0, need: 0, live: false };
    B.hud = () => G.need ? `${G.icon} ${G.got}/${G.need}   ${'💛'.repeat(Math.max(0, 3 - G.miss))}` : O.hud();
    const shape = man => { B.girl = man; bePlayer(man ? H.man(scene) : H.tex(scene), H.voice(), man ? H.manZ || 1.5 : H.z); if (H.tint) me.sprite.setTint(H.tint); btn.label.setText(man ? H.back : H.be || '🧑 Be human'); };
    const btn = bigButton(scene, 690, 552, '🧑 Be human', () => { if (!canPlay()) return; shape(!B.girl); plutoPuff(me.sprite); H.sound(); }, { depth: 1500, w: 190, h: 60, fontSize: '20px', color: 0x2a6a7a }); bonusBits.push(btn); shape(false); const starB = starButton(scene, 690, 484, () => bonus.team && bonus.team.pow.visible ? bonus.team.kind : O.hero, () => btn.visible || !!(bonus.team && bonus.team.pow.visible));
    const foe = (name, kind, v, room, z) => { const o = addCast(name, kind === 'cat' ? 'skin_cat' : animalSkin(scene, kind), v, room, 1.5, 1.5); o.sprite.setScale(z); o.z = z; o.here = false; return o; };
    const put = (o, t) => { Object.assign(o, { gx: t.gx, gy: t.gy, path: [], here: true }); placeSprite(o); }, far = (d = 4) => randomFreeTile(me.room, d) || randomFreeTile(me.room, 2) || randomFreeTile(me.room, 0), dist = o => Math.hypot(o.gx - me.gx, o.gy - me.gy);
    const free = (room, gx, gy) => { const R = ROOMS[room], x = gx - R.x0, y = gy - R.y0; return x > 0.2 && y > 0.2 && x < R.w - 0.2 && y < R.h - 0.2 && !blocked(room, x, y); };
    const at = (x, y) => gridToWorld(x, y);
    // One heart less; after three you begin this night's game again (never the talk)
    const hit = (say, lost, again) => { if (G.safe > 0) return false; G.miss++; G.safe = 110; updateHud(); Sounds.boo(); floatText(scene, me.sprite.x, me.sprite.y - 60, '💛 -1', '#ff9a8a'); if (G.miss > 2) { G.live = false; tryAgain(scene, lost, again); } else caption(say, 190); return true; };
    const plus = () => { G.got++; updateHud(); Sounds.coin(); floatText(scene, me.sprite.x, me.sprite.y - 70, `${G.icon} ${G.got}/${G.need}`); return G.got >= G.need; };
    const game = (ic, count, words2) => { G.miss = G.got = 0; G.safe = 60; G.icon = ic; G.need = count; G.live = true; B.items.forEach(o => o.t.destroy()); B.items = []; goal(words2); updateHud(); };
    B.draw = () => { if (!talking.on && !fright) kit.again(); btn.setVisible(!talking.on && !fright && !runOver); starB.draw(); me.sprite.setAlpha(G.safe > 0 && G.live && Math.floor(G.safe / 12) % 2 ? 0.55 : 1); if (B.paint) B.paint(); };
    const stop = () => { G.live = false; G.safe = 0; G.need = 0; B.run = () => {}; B.paint = null; goal(''); me.path = []; me.sprite.setAlpha(1); };
    const win = (lines, then) => { stop(); Sounds.keyFound(); talk(lines, () => { O.won(); updateHud(); (then || O.end)(); }); };
    const only = say => { B.shut = () => say; }, tick = f => { B.run = () => { if (!G.live) return; if (G.safe > 0) G.safe--; f(); }; };
    return { ...kit, G, H, me, humanBtn: btn, shape, foe, put, far, dist, free, at, hit, plus, game, stop, win, only, tick };
}

function nightStory(scene, n) {
    const end = () => { const L = NIGHTS[n - 1][2]; runOver = true; useBtn.setVisible(false); Sounds.cheer(); endScreen(scene, `❤️ ${livesBack()} OF 9`, '#ffd76a', `${L > 1 ? `Two of your lives are` : 'One of your lives is'} back! 🐈\nSomebody else still has the others.${eggNews()}`, `▶ Night ${n + 1}`, () => startNight(scene, n + 1)); endBits.push(bigButton(scene, 400, 490, '🏠 Title', () => location.reload(), { depth: 4501, w: 280, color: 0x6a6a78 })); };
    const { B, K, G, soft, dread, back, words, rnd, one, hard, hush, me, shape, foe, put, far, dist, free, at, hit, plus, game, stop, win, only, tick } = nightKit(scene, n, { hero: 'cat', hud: () => `❤️ ${livesBack()}/9`, won: () => { if (!nightsWon().includes(n)) eggFind(); store.set('nights', [...new Set([...nightsWon(), n])]); }, end });
    const voice = { dust: { v: 'norman', rate: 0.72 }, vac: { v: 'bryce', rate: 0.8 }, dot: { v: 'kathleen', rate: 0.86 }, mice: { v: 'ryan', rate: 1.45 }, fish: { v: 'john', rate: 0.74 }, ecl: { v: GIRL.voice.v, rate: GIRL.voice.rate * 0.8 } };

    // ---- 1. Dustmaw: rolls in a straight line ----
    const dust = () => {
        only('Not yet! It is under every door.'); const D = foe(DUST_NAME, 'dustmaw', voice.dust, 'library', 3.2); appearIn(scene, 'library', 4.5, 5.5, 1200); put(D, { gx: ROOMS.library.x0 + 2.5, gy: 1.5 });
        const play = () => {
            game('💥', hard(4, 5, 6), '💥 He rolls straight at you: step aside!'); put(D, far(3)); let st = 'aim', u = 0, dx = 1, dy = 0, spin = 0; const AIM = hard(80, 58, 46), LOCK = hard(34, 24, 18), V = hard(0.1, 0.14, 0.165);
            tick(() => { u++; if (st === 'aim') { if (u < AIM - LOCK) { const d = dist(D) || 1; dx = (me.gx - D.gx) / d; dy = (me.gy - D.gy) / d; } if (u === AIM - LOCK) Sounds.breath(); if (u >= AIM) { st = 'roll'; u = 0; Sounds.scrape(); } }
                else if (st === 'roll') { spin += 14; if (free('library', D.gx + dx * (V + 0.3), D.gy + dy * (V + 0.3))) { D.gx += dx * V; D.gy += dy * V; } else if (u < 14) { st = 'aim'; u = 0; put(D, far(2)); } else { st = 'dizzy'; u = 0; Sounds.crash(); const w = at(D.gx, D.gy); floatText(scene, w.x, w.y - 80, '💥'); if (plus()) { D.here = false; for (let i = 0; i < 9; i++) floatText(scene, w.x + rnd(-60, 60), w.y - rnd(0, 70), '☁️'); win([[D, 'Please stop it now! I am falling apart. Look how small I am.'], [me, 'You have something of mine. It is warm, and it beats.'], [D, 'Two little lives. A black cat gave them to me. She said nobody would look here.'], [me, 'A black cat? I am the only cat in this house.'], [D, 'That is what she said, too.']]); return; } D.sprite.setScale(D.z * (1 - G.got * 0.1)); } }
                else if (u > hard(95, 62, 50)) { st = 'aim'; u = 0; }
                if (st === 'roll' && dist(D) < 0.75) hit('ACHOO! Dust, right up your nose.', 'Now you are a dust ball, too. You sneeze, and begin again.', play); });
            B.st1 = () => [st, dx, dy]; B.paint = () => { D.sprite.setAngle(st === 'roll' ? spin * (dx - dy < 0 ? -1 : 1) : st === 'dizzy' ? Math.sin(u / 5) * 12 : 0); if (st === 'aim' && G.live) for (let i = 1; i < 12; i++) { const x = D.gx + dx * i * 0.6, y = D.gy + dy * i * 0.6; if (!free('library', x, y)) break; const w = at(x, y); bonusG.fillStyle(u >= AIM - LOCK ? 0xff6a4a : 0xffd76a, 0.55).fillEllipse(w.x, w.y, 16, 8); } if (st === 'dizzy') for (let i = 0; i < 3; i++) bonusG.fillStyle(0xffe066, 1).fillCircle(D.sprite.x + Math.cos(u / 9 + i * 2.1) * 34, D.sprite.y - 92 + Math.sin(u / 9 + i * 2.1) * 9, 4); };
        };
        talk([[null, '(Night. You wake up, and you feel very light. You count your lives, as cats do. None. Not one of the nine!)'], [me, 'Somebody has stolen my nine lives while I was asleep. How rude.'], [null, '(Under the bookshelf something breathes in. All the dust of a hundred years stands up.)'], [D, 'Nobody ever cleans under here, little cat. So I have grown.'], [me, 'You are a very big ball of fluff. I like to chase those.']], play);
    };

    // ---- 2. Vroomfang: through the rooms, and he pulls ----
    const vac = () => {
        B.shut = to => to === 'basement' ? 'The basement door is stuck.' : null; const V = foe(VAC_NAME, 'vroom', voice.vac, 'hall', 3); appearIn(scene, 'hall', 7.5, 6.5, 1200); put(V, { gx: ROOMS.hall.x0 + 1.5, gy: 1.5 }); V.speed = hard(0.02, 0.029, 0.035);
        const play = () => {
            if (me.room !== 'hall') appearIn(scene, 'hall', 7.5, 6.5, 500); game('🔋', 3, '🔋 Take his 3 batteries! Kitchen, Library, Bedroom'); V.room = 'hall'; put(V, { gx: ROOMS.hall.x0 + 1.5, gy: 1.5 }); let wait = hard(200, 130, 90), u = 0, pull = 0;
            for (const r of ['kitchen', 'library', 'bedroom']) addItem(r, '🔋', () => { wait = Math.max(wait, hard(260, 170, 120)); if (plus()) { V.here = false; win([[null, '(Vrooo... oom. The green eyes go out. A long, long tube falls on the floor.)'], [me, 'All cats have waited for this day. All of them.'], [null, '(You open the dust bag. Two lives fly out, and nineteen socks.)'], [V, 'The black cat switched me on. She walks without a sound. I could not even hear her in the dark.']]); } else caption('He coughs, and he stands still for a moment.', 180); });
            tick(() => { u++; pull = 0; if (wait > 0) { wait--; V.path = []; return; } const same = V.room === me.room, R = ROOMS[V.room], door = same ? null : roomRoute(V.room, me.room)[0], L = door && R.links[door], x0 = L ? L.x : Math.floor(me.gx - R.x0), y0 = L ? L.y : Math.floor(me.gy - R.y0); if (u % 14 === 0 || !V.path.length) V.path = findPath(V, (x, y) => x === x0 && y === y0) || []; if (u % 26 === 0) Sounds.noise(0.45, same ? 0.12 : 0.04, 'lowpass', 300, 380);
                if (L && Math.floor(V.gx) === R.x0 + L.x && Math.floor(V.gy) === R.y0 + L.y) { Object.assign(V, arrivalSpot(V.room, door), { room: door, path: [] }); wait = hard(60, 34, 20); placeSprite(V); Sounds.scrape(); return; }
                if (!same) return; const d = dist(V); if (d < 3.4 && d > 0.3) { pull = 1; const q = hard(0.01, 0.017, 0.022), nx = me.gx + (V.gx - me.gx) / d * q, ny = me.gy + (V.gy - me.gy) / d * q; if (!blockedFor(me, me.room, nx - ROOMS[me.room].x0, ny - ROOMS[me.room].y0)) { me.gx = nx; me.gy = ny; } }
                if (d < 0.8 && hit('SLURP! He has got your tail. You pull it out again.', 'Slurp. It is dark in here, and full of socks. You climb out.', play)) wait = hard(240, 160, 120); });
            B.paint = () => { if (pull && G.live) for (let i = 0; i < 7; i++) { const k = 1 - ((B.t / 26 + i / 7) % 1), x = V.sprite.x + (me.sprite.x - V.sprite.x) * k + Math.sin(i * 9) * 26 * k, y = V.sprite.y - 24 + (me.sprite.y - V.sprite.y + 6) * k + Math.cos(i * 7) * 16 * k; bonusG.lineStyle(2, 0xd8e8ff, 0.7).lineBetween(x, y, x + (V.sprite.x - x) * 0.12, y + (V.sprite.y - 24 - y) * 0.12); } };
        };
        talk([[null, '(The next night. The cupboard in the hall opens by itself. Click. Something in there has switched itself on.)'], [V, 'Vrooom. I eat hair. And you are made of hair.'], [me, 'Oh no. Not HIM. Of all the monsters in the world, not the vacuum cleaner!'], [null, '(His batteries are in the Kitchen, the Library and the Bedroom. When he is near, he pulls you in. Run!)']], play);
    };

    // ---- 3. Redwink: red = catch it, open eye = stay away ----
    const dot = () => {
        only('The dot is in here. You cannot stop looking at it.'); const E = { name: DOT_NAME, voice: voice.dot }; appearIn(scene, 'hall', 5.5, 7.5, 1200);
        const play = () => {
            game('🔴', hard(6, 8, 10), '🔴 Catch the dot! 👁️ Open eye: keep away!'); const T = far(3); let x = T.gx, y = T.gy, tx = x, ty = y, st = 'red', u = 0, len = hard(230, 170, 140);
            const hop = () => { const t = far(2.5); tx = t.gx; ty = t.gy; st = 'fly'; u = 0; Sounds.pop(); };
            tick(() => { u++; const d = Math.hypot(x - me.gx, y - me.gy); if (st === 'fly') { x += (tx - x) * 0.12; y += (ty - y) * 0.12; if (u > 34) { x = tx; y = ty; st = 'red'; u = 0; len = rnd(...hard([170, 260], [120, 200], [95, 170])); } } else if (st === 'red') { if (d < 0.85) { if (plus()) { win([[E, 'Ow! You have really caught me. Nobody has ever caught me before.'], [me, 'Of course not. Everybody runs behind you. I waited in front of you.'], [E, 'Take your life back. I only wanted to play. SHE wanted to see how you move.'], [me, 'Why does she want to know how I move?'], [E, 'So that she can do it, too.']]); return; } hop(); } else if (u > len) { st = 'wink'; u = 0; } } else if (st === 'wink') { if (u > hard(60, 40, 30)) { st = 'eye'; u = 0; Sounds.breath(); } } else { if (d < 1.5) { if (hit('It looked at you, and you could not move your paws.', 'You have followed the dot into the wall. Bump!', play)) hop(); } else if (u > hard(80, 100, 120)) hop(); } });
            B.st3 = () => ({ x, y, st }); B.paint = () => { const w = at(x, y), g = bonusG; if (st === 'eye' || st === 'wink') { const o = st === 'eye' ? Math.min(1, u / 12) : Math.abs(Math.sin(u / 9)) * 0.3; g.fillStyle(0xff2a2a, 0.13).fillEllipse(w.x, w.y, 190, 95).fillStyle(0xffe2a0, 1).fillEllipse(w.x, w.y, 62, 34 * o + 3).fillStyle(0xd81a1a, 1).fillEllipse(w.x, w.y, 24 * Math.max(0.4, o), 30 * o + 2).fillStyle(0x0a0406, 1).fillEllipse(w.x, w.y, 7, 26 * o); } else { const r = 7 + Math.sin(B.t / 7) * 1.5; g.fillStyle(0xff2a2a, 0.22).fillCircle(w.x, w.y, r * 2.6).fillStyle(0xff3a3a, 1).fillCircle(w.x, w.y, r).fillStyle(0xffd0c0, 1).fillCircle(w.x - 2, w.y - 2, 2.4); } };
        };
        talk([[null, '(The third night. A small red dot dances over the floor of the hall. Nobody is holding a lamp.)'], [me, 'I know that this is a trap. I know it very well.'], [me, '...But it is so red. And it is so small.'], [E, 'Come and catch me, kitty! Everybody wants to catch me.']], play);
    };

    // ---- 4. Nibblecrown: stand still while he looks ----
    const mice = () => {
        only('A thousand small feet are standing behind that door.'); const M = foe(MICE_NAME, 'mouseking', voice.mice, 'kitchen', 2.6); appearIn(scene, 'kitchen', 1.5, 6.5, 1200); put(M, { gx: ROOMS.kitchen.x0 + 7.5, gy: 2.5 }); M.speed = 0.1;
        const play = () => {
            game('👑', hard(3, 4, 5), '👑 Sneak up on him! Stand still when he looks!'); put(M, far(4)); let st = 'eat', u = 0, len = 110, px = me.gx, py = me.gy, move = 0;
            const flee = () => { const t = far(4); walkTo(M, t.gx, t.gy); st = 'run'; u = 0; };
            tick(() => { u++; const moved = Math.hypot(me.gx - px, me.gy - py) > 0.004; px = me.gx; py = me.gy; if (st === 'run') { if (!M.path.length || u > 160) { st = 'eat'; u = 0; len = rnd(...hard([100, 170], [70, 140], [50, 120])); } return; }
                if (st !== 'look' && dist(M) < 1.15) { if (plus()) { win([[M, 'My crown! My beautiful crown! We give up, all one thousand of us.'], [me, 'You have got two of my lives in your cheeks. Spit them out, please.'], [M, 'Here, here! The black cat paid us with them. We do not like her. She has got no smell.'], [me, 'Every cat smells of something.'], [M, 'She smells of nothing. As if she was not born yet.']]); return; } M.sprite.setScale(M.z); Sounds.yip(); caption(one(['You take a jewel from his crown!', 'He holds his crown tight and runs.', 'Squeak! He did not hear you coming.']), 150); flee(); return; }
                if (st === 'eat' && u > len) { st = 'warn'; u = 0; Sounds.pop(); } else if (st === 'warn' && u > hard(48, 34, 26)) { st = 'look'; u = 0; move = 0; Sounds.breath(); me.path = []; } else if (st === 'look') { move = u > 12 && moved ? move + 1 : move; if (move > 3) { if (hit('"A CAT!" A thousand mice throw cheese at you.', 'A thousand mice carry you out of the kitchen. Very politely.', play)) flee(); } else if (u > hard(80, 100, 120)) { st = 'eat'; u = 0; len = rnd(...hard([100, 170], [70, 140], [50, 120])); } } });
            B.st4 = () => st; B.paint = () => { const s = M.sprite; if (st === 'look') s.setFrame(3); if (!G.live) return; const e = st === 'warn' ? '❗' : st === 'look' ? '👀' : st === 'eat' ? '🧀' : ''; if (B.tag !== e) { B.tag = e; tagT.setText(e); } tagT.setPosition(s.x, s.y - 96).setVisible(!!e && s.visible); if (st === 'look') bonusG.fillStyle(0xff5a4a, 0.1).fillEllipse(s.x, s.y, 420, 210); };
        }, tagT = scene.add.text(0, 0, '', { fontSize: '28px', padding: { x: 6, y: 6 } }).setOrigin(0.5).setDepth(1311).setVisible(false); bonusBits.push(tagT); const plain = B.draw; B.draw = () => { if (!G.live) tagT.setVisible(false); plain(); };
        talk([[null, '(The fourth night. The kitchen floor is grey. Then it moves. It is not a floor. It is mice.)'], [M, 'Bow down, cat! I am the King of the Mice. We are one thousand, and you are one.'], [me, 'I have never seen so much breakfast in one room.'], [null, '(He nibbles his cheese: walk. He looks up: do not move a paw!)']], play);
    };

    // ---- 5. Gillgrin: no strings, please ----
    const fish = () => {
        only('Not that way! It smells of fish only here.'); const F = foe(FISH_NAME, 'gillgrin', voice.fish, 'square', 3.2); appearIn(scene, 'square', 5.5, 7.5, 1200); put(F, { gx: ROOMS.square.x0 + 2.5, gy: 2.5 });
        const pics = Array.from({ length: 6 }, () => { const t = scene.add.text(0, 0, '🐟', { fontSize: '26px', padding: { x: 6, y: 6 } }).setOrigin(0.5).setDepth(1309).setVisible(false).setInteractive({ useHandCursor: true }); bonusBits.push(t); return t; });
        const play = () => {
            game('🐟', 5, '🐟 Eat 5 fish. But NOT the ones on a string!'); const L = pics.map(() => null); let next2 = 0, up = 0; B.fish5 = () => L.filter(q => q && !q.hook && q.t > 20); pics.forEach((t, i) => { t.removeAllListeners('pointerdown'); t.on('pointerdown', (p, x, y, e) => { e.stopPropagation(); if (canPlay() && L[i]) playerGoTo(Math.floor(L[i].gx - ROOMS.square.x0), Math.floor(L[i].gy)); }); });
            tick(() => { if (--next2 <= 0) { const i = L.findIndex(q => !q); next2 = rnd(...hard([40, 80], [30, 60], [22, 48])); if (i >= 0) { const t = far(1.6), good = L.some(q => q && !q.hook), hook = good && Math.random() < hard(0.45, 0.6, 0.66); if (!L.some(q => q && Math.hypot(q.gx - t.gx, q.gy - t.gy) < 1.2)) L[i] = { gx: t.gx, gy: t.gy, t: 0, hook, late: hard(0, 26, 46), life: rnd(...hard([420, 600], [300, 460], [240, 380])) }; } }
                for (let i = 0; i < 6; i++) { const q = L[i]; if (!q) continue; q.t++; if (q.t > q.life) { L[i] = null; continue; } if (q.t > 20 && Math.hypot(q.gx - me.gx, q.gy - me.gy) < 0.6) { if (q.hook) { if (q.t < q.late + 24 || G.safe > 0) continue; L[i] = null; up = 34; if (hit('ZING! There was a string on it. You land on your feet.', 'He pulls you up to the roof. "Too small," he says, and throws you back.', () => { L.fill(null); play(); })) dread(); } else { L[i] = null; Sounds.purr(); if (plus()) { L.fill(null); pics.forEach(t => t.setVisible(false)); win([[F, 'My best fish, all of them gone! What kind of a cat does not take the string?'], [me, 'One that has been a cat for a long time. My life, please.'], [F, 'Only one. The black one kept the last life for herself. She is waiting in the street.'], [me, 'What does she look like?'], [F, 'Like you. Like you with the light off.']]); return; } } } }
                if (up > 0) up--; if (!F.path.length && B.t % 200 === 0) { const t = far(3); walkTo(F, t.gx, t.gy); } });
            B.paint = () => { me.sprite.y -= Math.sin(up / 34 * 3.14) * 60; pics.forEach((t, i) => { const q = L[i]; t.setVisible(!!q && G.live); if (!q || !G.live) return; const w = at(q.gx, q.gy), y = w.y - 14 + Math.sin(q.t / 16 + i) * 4 - Math.max(0, 20 - q.t) * 12; t.setPosition(w.x, y).setAlpha(q.life - q.t < 60 ? 0.5 : 1).setAngle(q.hook ? Math.sin(q.t / 13) * 12 : 0); if (q.hook && q.t > q.late) bonusG.lineStyle(2, 0xe8f0ff, soft ? 0.95 : 0.6).lineBetween(w.x, y - 10, w.x + Math.sin(q.t / 30) * 5, y - 420); }); };
        };
        talk([[null, '(The fifth night. It rains fish on the square. That does not happen often.)'], [me, 'This is either the best night of my life, or a trap.'], [null, '(On the edge of the fountain sits a fish. He has got legs, and a fishing rod.)'], [F, 'Good evening. All my life cats have eaten fish. Tonight I am fishing for cats.']], play);
    };

    // ---- 6. Eclipse: she walks where you walked ----
    const ecl = () => {
        only('The street has no end tonight. She is standing at every corner.'); const X = foe(ECLIPSE, 'cat', voice.ecl, 'street', 1.8); appearIn(scene, 'street', 3.5, 5.5, 1200); put(X, { gx: ROOMS.street.x0 + 8.5, gy: 5.5 }); X.sprite.setTint(0x2c2046);
        const eyes = () => { const s = X.sprite; if (!s.visible) return; const z = Math.abs(s.scaleX), girl = s.texture.key === 'galaxyGirl', k = s.flipX ? -1 : 1; for (const q of girl ? [18, 22] : [22.4, 26.6]) bonusG.fillStyle(0xd8b0ff, 1).fillCircle(s.x + k * (q - 16) * z, s.y - (girl ? 32.6 : 17) * z, girl ? 2 : 2.6); }; B.paint = eyes;
        const play = () => {
            game('⭐', 9, '⭐ Find 9 stars. She walks where YOU walked: do not stand still!'); let trail = [], LAG = hard(210, 150, 115); X.here = false; const star = () => addItem('street', '⭐', () => { LAG -= hard(3, 5, 5); if (!plus()) { star(); return; } last(); }, (t => [t.gx - ROOMS.street.x0, t.gy])(far(3))); star();
            tick(() => { trail.push([me.gx, me.gy, B.girl, me.sprite.flipX]); while (trail.length > LAG) { const [x, y, girl, flip] = trail.shift(); if (!X.here) { X.here = true; Sounds.breath(); } const go = Math.hypot(x - X.gx, y - X.gy) > 0.004; X.gx = x; X.gy = y; X.f = go ? 1 + Math.floor(B.t / 8) % 2 : 0; X.sprite.setTexture(girl ? 'galaxyGirl' : 'skin_cat', X.f).setScale(girl ? 1.5 : 1.8).setFlipX(flip); } placeSprite(X); if (X.here && trail.length >= LAG - 8 && dist(X) < 0.5 && hit('She puts her paw exactly where your paw is. Cold!', 'For a moment nobody knows which one of you is the shadow.', play)) { trail = []; X.here = false; } });
            B.paint = () => { if (X.here && X.f) X.sprite.setFrame(X.f); if (G.live) for (let i = 0; i < trail.length; i += 14) { const w = at(trail[i][0], trail[i][1]); bonusG.fillStyle(0xb48aff, 0.3).fillEllipse(w.x, w.y, 9, 5); } eyes(); };
        };
        const last = () => { X.here = true; X.sprite.setTexture('skin_cat', 0).setScale(1.8); stop(); B.paint = eyes; standNear(X); shape(false); win([[me, 'Nine stars, nine lives. Now tell me who you are.'], [X, 'Then count them once more, Galaxy. Count all the way up to nine.'], [X, 'And then everybody stops. Nobody ever says ten.'], [me, 'You are my TENTH life!'], [X, 'I have waited behind the other nine for so long. I only wanted you to look for me, too.'], [me, 'You could have just said meow. Come home. There is room on the blanket.'], [X, 'Then I will walk behind you. Where the light does not go.']], finale); };
        const finale = () => {
            const over = () => { stop(); runOver = true; useBtn.setVisible(false); Sounds.cheer(); const all = livesBack() >= 9; endScreen(scene, soft ? 'TEN LIVES' : 'NUMBER TEN', '#ffd76a', soft ? 'A cat has nine lives. Galaxy has one more. 🐈🐈‍⬛' : 'Look at the shadow of your cat tonight.\nDoes it blink when she blinks? 🐈‍⬛', all ? '🏠 Title' : '🌙 The other nights', () => { if (all) location.reload(); else startNight(scene, NIGHTS.findIndex((q, i) => !nightsWon().includes(i + 1)) + 1); }); if (!all) endBits.push(bigButton(scene, 400, 490, '🏠 Title', () => location.reload(), { depth: 4501, w: 280, color: 0x6a6a78 })); };
            if (soft) { over(); return; } back(ART.nightRoom(scene)); const w = words(404, '24px'), cat = K.who(400, 330, animalTex(scene, 'cat'), 5, 1485).setOrigin(0.5, 0.95).setFrame(5), sh = K.who(470, 330, animalTex(scene, 'cat'), 6, 1484).setOrigin(0.5, 0.95).setFrame(5).setTintFill(0x07050a).setAlpha(0.85), g = K.add(scene.add.graphics(), 1486), SAY = { 20: 'Suzy\'s bed, that night. Galaxy sleeps on the blanket.', 220: 'Her shadow sits behind her on the wall.', 420: 'Galaxy lies down.', 600: 'The shadow does not.' };
            K.wait(840, () => { K.wipe(); hush(0); over(); }, t => { if (SAY[t]) w.setText(SAY[t]); cat.setScale(5, t > 420 ? 5 - Math.min(1.6, (t - 420) / 40) : 5); if (t > 640) sh.setScale(6 + (t - 640) / 90); g.clear(); if (t > 690) { const o = Math.min(1, (t - 690) / 24), z = sh.scaleX; for (const q of [18.4, 22.6]) g.fillStyle(0xd8b0ff, 1).fillEllipse(470 + (q - 16) * z, 330 - 18.6 * z, 9, 11 * o); if (t === 700) dread(); } });
        };
        talk([[null, '(The sixth night. The street is empty. A cat sits under the lamp. She has no shadow. She IS one.)'], [X, 'There you are. I have learned how you walk, how you jump, and how you purr.'], [me, 'You have got my last life. Give it back.'], [X, 'I have waited for it for so long. Come and find it, if you can keep away from me.']], play);
    };
    B.play6 = [dust, vac, dot, mice, fish, ecl]; B.play6[n - 1]();
}

// ---- The menu ----
function openNights(scene) {
    const D = 5250, bits = [dimScreen(scene, D, 0.97)], text = (y, s, size, col = '#ffd76a') => bits.push(scene.add.text(400, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center' }).setOrigin(0.5).setScrollFactor(0).setDepth(D + 1)), close = () => bits.forEach(b => b.destroy()), won = nightsWon();
    text(46, "🌙 Galaxy's Nine Lives", '32px'); text(90, `You are Galaxy. Six nights, six monsters!   ❤️ ${livesBack()}/9`, '18px', '#d6cfe4');
    NIGHTS.forEach(([icon, name], i) => { const b = bigButton(scene, 212 + (i % 2) * 376, 172 + Math.floor(i / 2) * 112, `${icon} Night ${i + 1} ${won.includes(i + 1) ? '✅' : ''}\n${name}`, () => { close(); startNight(scene, i + 1); }, { depth: D + 1, w: 360, h: 96, fontSize: '20px', color: won.includes(i + 1) ? 0x2a6a4a : 0x4a3a7a }); b.label.setAlign('center'); bits.push(b); });
    bits.push(bigButton(scene, 400, 530, '⬅ Back', close, { depth: D + 1, w: 240, h: 60, color: 0x6a6a78 }));
}
const nightHud = updateHud; updateHud = () => { if (bonus && bonus.cats) hud.setText(`🌙 ${bonus.no}/6   ${bonus.hud()}`); else nightHud(); };
