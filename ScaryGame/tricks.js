// ===========================
// 🐶 PLUTO'S TRICKS: sit, dig and fetch
// ===========================
// Owner: "do all of them even the extra 3": "Pluto's tricks: teach him sit, dig and fetch. He finds secret
// things!" Where Pluto follows you (pluto.js: the story chapters, once bonus 22 is finished) there is a 🐶
// button. Practise a trick 3 times (LEARN) and he can do it; before that he does something silly.
//   sit    he stays there and keeps watch: he barks when IT is in the next room
//   dig    once per room he digs out a treasure (TREASURE, 11 rooms, store 'dug')
//   fetch  he brings the ball back. IT likes the ball too: when IT is in the room it looks at it for 4 seconds
// Store 'tricks' = { sit, dig, fetch: how often you practised }. New Game keeps both. Nothing stops while the
// little menu is open, and it closes by itself.

const LEARN = 3, TREASURE = {
    bedroom: ['🧦', 'A very old sock. It still smells. Pluto is so proud!'], hall: ['🎩', 'A tiny top hat. Whose head is as small as that?'], kitchen: ['🥄', 'A spoon with teeth marks on it. BIG teeth marks.'], library: ['📜', 'A page: "The dog knows more than the detectives."'],
    nursery: ['🧸', 'A little bear without a face. He looks happy anyway.'], basement: ['🔔', 'A small bell. It rings before you touch it.'], street: ['🥾', 'One yellow boot. Is somebody looking for it?'], square: ['🪙', 'A coin with a dog on it. The dog looks like Pluto!'],
    alley: ['👓', 'Glasses. You see somebody behind you in them. No, only Cody.'], hospital: ['🩺', 'A stethoscope. You can hear a heart. It is not yours.'], ward: ['🎼', 'The last line of the lullaby. Nobody has ever sung it.']
};
const SILLY = { sit: ['Pluto lies on his back. That is not sitting!', 'Pluto sits... on your foot.'], dig: ['Pluto digs in the air. Good try!', 'Pluto sneezes. There is dust in his nose.'], fetch: ['Pluto looks at the ball. The ball looks at Pluto.', 'Pluto brings you a shoe. It is your own shoe.'] };
const trickOf = k => store.get('tricks', {})[k] || 0, dugUp = () => store.get('dug', []), ballCool = { t: 0 };
let trickBtn = null, trickBits = [], trickT = 0, trickG = null, trickBall = null;

function trickMenu(scene) {
    const was = trickBits.length; closeTricks(); if (was) return; trickT = 60 * 9;
    [['sit', '🪑 Sit'], ['dig', '🕳️ Dig'], ['fetch', '🎾 Fetch']].forEach(([k, n], i) => trickBits.push(bigButton(scene, 110, 326 + i * 58, trickOf(k) < LEARN ? `${n} ${'⭐'.repeat(trickOf(k))}${'☆'.repeat(LEARN - trickOf(k))}` : n, () => { closeTricks(); doTrick(scene, k); }, { depth: 1501, w: 190, h: 50, fontSize: '17px', color: 0x8a5a1e })));
    trickBits.push(bigButton(scene, 110, 268, `🎁 ${dugUp().length}/${Object.keys(TREASURE).length}`, () => { const D = dugUp(); caption(D.length ? `Pluto has found: ${D.map(r => TREASURE[r][0]).join(' ')}` : 'Pluto has not found a treasure yet. Teach him to dig!', 300); }, { depth: 1501, w: 190, h: 50, fontSize: '17px', color: 0x4a3a66 }));
}
function closeTricks() { trickBits.forEach(b => b.destroy()); trickBits = []; }

function doTrick(scene, k) {
    const D = pluto; if (!canPlay() || !plutoHere() || D.room !== player.room) return; const n = trickOf(k); D.path = []; D.happy = 0; Sounds.click();
    if (n < LEARN) store.set('tricks', { ...store.get('tricks', {}), [k]: n + 1 });
    if (n < LEARN - 1) { D.trick = { k: 'silly', w: k, t: 0 }; caption(SILLY[k][n], 220); return; }
    if (n === LEARN - 1) { Sounds.cheer(); caption(`🐶 Pluto has learned it: ${k}! Good boy!`, 240); floatText(scene, D.sprite.x, D.sprite.y - 46, '⭐'); }
    const R = ROOMS[D.room], T = freeTiles(D.room);
    if (k === 'sit') D.trick = { k, t: 0, bark: 0 };
    else if (k === 'dig') { if (!TREASURE[D.room] || dugUp().includes(D.room)) { D.trick = { k: 'silly', w: 'dig', t: 0 }; if (n >= LEARN) caption('Pluto sniffs. There is nothing more in this room.', 200); return; } const p = T[(D.room.length * 7) % T.length]; D.path = findPath(D, (x, y) => R.x0 + x + 0.5 === p.gx && R.y0 + y + 0.5 === p.gy) || []; D.trick = { k, t: 0, at: 0 }; }
    else { const L = T.map(p => ({ ...p, d: Math.hypot(p.gx - player.gx, p.gy - player.gy) })).sort((a, b) => b.d - a.d), p = L[Math.floor(Math.random() * Math.min(5, L.length))]; D.trick = { k, t: 0, p, from: { gx: player.gx, gy: player.gy }, got: 0 }; Sounds.pop(); if (itAwake() && itHere() && ballCool.t <= 0) { ballCool.t = 60 * 45; holdIt(4); itSays('🎾'); caption('IT looks at the ball! Quick!', 170); } }
}

const plainPluto = updatePluto;
updatePluto = scene => {
    const D = pluto, s = D.sprite, free = canPlay(), here = plutoHere() && D.room === player.room;
    if (!trickBtn) { trickBtn = bigButton(scene, 110, 502, '🐶 Tricks', () => { if (canPlay()) trickMenu(scene); }, { depth: 1500, w: 170, h: 48, fontSize: '18px', color: 0x8a5a1e }); trickG = scene.add.graphics().setDepth(1308); trickBall = scene.add.text(0, 0, '🎾', { fontSize: '18px', padding: { x: 3, y: 4 } }).setOrigin(0.5); }
    trickBtn.setVisible(here && free && !player.hidden); if (trickBits.length && (!trickBtn.visible || --trickT <= 0)) closeTricks(); if (ballCool.t > 0 && free) ballCool.t--; trickG.clear(); trickBall.setVisible(false);
    if (D.trick && !here) D.trick = null; if (!D.trick) { plainPluto(scene); return; } if (!free) return;
    const T = D.trick, t = ++T.t, end = () => { D.trick = null; D.path = []; }, go = v => { const m = stepPath(D, v); if (m) { faceTowards(s, m.dx, m.dy); s.setFrame(2 + Math.floor(t / 5) % 3); } return !!m; };
    if (T.k === 'silly') { s.setFrame(T.w === 'sit' ? 13 : T.w === 'dig' ? (t % 20 < 10 ? 14 : 15) : (t % 40 < 20 ? 5 : 6)); if (t > 130) end(); }
    else if (T.k === 'sit') {
        s.setFrame(t % 90 < 60 ? 5 : 6); const near = itAwake() && (itHere() || Object.keys(ROOMS[D.room].links).includes(monster.room)); if (T.bark > 0) T.bark--; if (near && !T.bark) { T.bark = 60 * 9; Sounds.woof(0.9); floatText(scene, s.x, s.y - 46, itHere() ? 'WOOF! WOOF!' : 'Grrr...', '#ff9a6a'); if (!itHere()) caption(`Pluto growls at the door. IT is in the ${ROOMS[monster.room].name}!`, 200); }
        if (t > 60 && Math.hypot(player.gx - D.gx, player.gy - D.gy) > 5.5 && !near && t > 60 * 20) end();
    } else if (T.k === 'dig') {
        if (!T.at) { if (!go(0.075)) T.at = t; } else { const u = t - T.at; s.setFrame(u % 14 < 7 ? 14 : 15); if (u % 12 === 0) Sounds.sand(); for (let i = 0; i < 6; i++) { const k = (u * 3 + i * 17) % 40; trickG.fillStyle(0x8a6a4a, 1 - k / 40).fillCircle(s.x - 14 - k * 0.7, s.y - 6 - Math.sin(k / 40 * 3.14) * (14 + i * 3), 2.6); }
            if (u > 110) { const [icon, words] = TREASURE[D.room]; store.set('dug', [...dugUp(), D.room]); Sounds.keyFound(); floatText(scene, s.x, s.y - 50, `🎁 ${icon}`); caption(`${icon} ${words}`, 420); end(); D.happy = 120; } }
    } else {
        const a = gridToWorld(T.from.gx, T.from.gy), b = gridToWorld(T.p.gx, T.p.gy), k = Math.min(1, t / 34), R = ROOMS[D.room]; trickBall.setVisible(true).setDepth(1307);
        if (T.got) trickBall.setPosition(s.x + (s.flipX ? -20 : 20), s.y - 22); else trickBall.setPosition(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - Math.sin(k * 3.14) * 60 - 6 - (k === 1 ? Math.abs(Math.sin(t / 8)) * Math.max(0, 14 - (t - 34) / 3) : 0));
        if (t === 12) D.path = findPath(D, (x, y) => R.x0 + x + 0.5 === T.p.gx && R.y0 + y + 0.5 === T.p.gy) || []; if (t < 12) s.setFrame(16); else if (!T.got) { if (!go(0.085) && t > 36) { T.got = t; Sounds.pop(); } } else { if ((t - T.got) % 20 === 1) D.path = findPath(D, (x, y) => Math.hypot(R.x0 + x + 0.5 - player.gx, R.y0 + y + 0.5 - player.gy) < 1.5) || []; if (!go(0.07) && t - T.got > 3) { Sounds.woof(1.2); floatText(scene, s.x, s.y - 44, '💛'); end(); D.happy = 100; } } if (t > 60 * 15) end();
    }
    s.setVisible(!player.hidden); if (phase === 'dream') s.setTint(0xb4c4ff).setAlpha(0.85); else s.clearTint().setAlpha(1); placeSprite(D);
};
