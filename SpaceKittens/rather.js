// ===========================
// 🤔 WOULD YOU RATHER: write the two things, then walk to the blue or the red side
// ===========================
// Owner: "make it so that you can move and there is another game of would you
// rather separete to hide and blend and you take turns in writing the thing for
// both sides and one side is blue the other is red".
// 🤔 button. Who presses it leads (W.G goes along in extra.wr, online.js); the
// others send their place and, when it's their turn, their two things. A round:
// write (one person, or 🎲 an idea from WYR) -> walk -> show. Alone you take
// turns with two robots. Typed words go through safeWords, going out and coming
// in. Everybody on the same side: +1 star.

const WYR_T = { write: 75, walk: 14, show: 10 }, WYR_MAX = 50;
const WYR = [
    ['have a tail', 'have wings'], ['eat only pizza', 'eat only ice cream'], ['live under the sea', 'live on the Moon'], ['talk to animals', 'talk to robots'],
    ['be as tiny as an ant', 'be as big as a house'], ['have a pet dragon', 'have a pet unicorn'], ['sneeze glitter', 'burp bubbles'], ['fly very slowly', 'run super fast'],
    ['have spaghetti hair', 'have jelly legs'], ['only whisper', 'only shout'], ['swim in custard', 'swim in lemonade'], ['be invisible', 'read minds'],
    ['ride a giant snail', 'ride a tiny rocket'], ['have a muncher as your teacher', 'have a muncher as your dentist'], ['always hop', 'always walk backwards'], ['have a house of sweets', 'have a house of trampolines'],
    ['it snows every day', 'it is sunny every day'], ['have six arms', 'have three eyes'], ['find a treasure map', 'find a time machine'], ['meet a dinosaur', 'meet an alien'],
    ['smell like cheese', 'smell like fish and chips'], ['wear pyjamas every day', 'wear a costume every day'], ['have a robot do your homework', 'have a robot tidy your room'], ['sleep in a treehouse', 'sleep in a submarine'],
    ['meow after every word', 'dance every time you hear music'], ['eat a hot chilli', 'eat a whole lemon'], ['be a kitten for a day', 'be a muncher for a day'], ['have feet for hands', 'have hands for feet'],
    ['never brush your hair again', 'never have a bath again'], ['rain is made of juice', 'snow is made of ice cream'], ['be the king of a planet', 'be the captain of a spaceship'], ['have a magic pencil', 'have a magic door'],
    ['hug a cactus', 'kiss a frog'], ['have a pet whale', 'have a pet elephant'], ['only eat with your feet', 'only drink from a bucket'], ['stop time', 'go back in time']];
const WY = { x0: 40, x1: 760, y0: 250, y1: 500, mid: 18 };       // where you can walk, on the screen
let W = null, ratherBtn = null, ratherJoin = null, ratherNo = false;

function createRather(scene) { ratherBtn = iconButton(scene, 716, 312, '🤔', () => { if (!frozen() && !eaten && !gobbled) startRather(scene); }); ratherBtn.setVisible(false); }
const ratherHost = () => [...online.others.values()].find(o => o.rather && o.rather.lead === o.id);
const ratherFolk = () => [...online.others.values()].filter(o => o.rather && o.rather.lead === online.id);
const ratherName = id => id === online.id ? player.name : isBot(id) ? BOTS[+id[3]] : (online.others.get(id) || {}).name || 'A friend';
const ratherSide = x => x < 400 - WY.mid ? 0 : x > 400 + WY.mid ? 1 : null;
const ratherText = v => { const t = safeWords(typeof v === 'string' ? v : '').slice(0, WYR_MAX); return t || null; };
const ratherPair = t => (Array.isArray(t) && ratherText(t[0]) && ratherText(t[1]) ? [ratherText(t[0]), ratherText(t[1])] : null);
const myTurn = () => !!W && W.G.ph === 'write' && W.G.w === online.id && !W.sent;
function ratherIdea() { let q; do q = Math.floor(Math.random() * WYR.length); while (W.used.includes(q)); W.used.push(q); if (W.used.length > 30) W.used.shift(); return [...WYR[q]]; }

function startRather(scene) {
    const h = ratherHost(), D = 3600, P = openPanel(scene, '🤔 Would you rather...', D);
    W = { lead: h ? h.id : online.id, P, scene, key: '', used: [], turns: {}, gone: 0, same: 0, t: Date.now(), words: ['', ''], at: 0, sent: null, folk: new Map(), bots: {},
        me: { x: 400, y: 380, tx: null, ty: 0, go: false, left: false }, G: { n: 0, ph: 'write', left: 0, w: '', t: null, ids: [], ans: {} } };
    const floor = P.add(scene.add.graphics());
    floor.fillStyle(0x2f6fe0, 1).fillRoundedRect(20, 180, 375, 335, 16).fillStyle(0xd9363e, 1).fillRoundedRect(405, 180, 375, 335, 16).fillStyle(0xffffff, 1).fillRect(400 - WY.mid, 180, WY.mid * 2, 335);
    floor.fillStyle(0xffffff, 0.08); for (let i = 0; i < 12; i++) floor.fillCircle(70 + (i % 6) * 60 + (i % 6 > 5 ? 40 : 0), 300 + (i * 67) % 190, 16).fillCircle(450 + (i % 6) * 60, 290 + (i * 71) % 190, 16);
    floor.setInteractive(new Phaser.Geom.Rectangle(20, 180, 760, 335), Phaser.Geom.Rectangle.Contains).on('pointerdown', p => { if (W) { W.me.tx = p.x; W.me.ty = p.y; } });
    W.box = [0, 1].map(i => { const b = P.button(i ? 592 : 208, 130, '', () => { if (!myTurn()) return; W.at = i; if (scene.sys.game.device.input.touch) { const t = window.prompt(i ? 'Write the RED side:' : 'Write the BLUE side:', W.words[i]); if (t !== null) W.words[i] = t.slice(0, WYR_MAX); } ratherShow(); }, { w: 372, h: 92, fontSize: '20px', color: i ? 0xb3202c : 0x1f52b8 }); b.label.setWordWrapWidth(345, true).setAlign('center'); return b; });
    W.names = [0, 1].map(i => P.text(i ? 592 : 208, 205, '', '20px').setColor('#ffe066').setDepth(D + 3));
    W.say = P.text(400, 540, '', '20px').setColor('#7dffb0'); W.time = P.text(70, 42, '', '24px');
    W.idea = P.button(290, 578, '🎲 Give me an idea', () => { if (myTurn()) { W.words = ratherIdea(); Sounds.pop(); ratherShow(); } }, { w: 250, h: 38, fontSize: '18px', color: 0x8a6ad6 });
    W.done = P.button(530, 578, '✔ Done!', () => ratherDone(), { w: 180, h: 38, fontSize: '18px' });
    const typing = e => {
        if (!myTurn() || e.ctrlKey || e.metaKey || e.altKey) return;
        const w = W.words, i = W.at;
        if (e.key === 'Tab' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') W.at = 1 - i;
        else if (e.key === 'Enter') { if (!w[1 - i].trim()) W.at = 1 - i; else ratherDone(); }
        else if (e.key === 'Backspace') w[i] = [...w[i]].slice(0, -1).join('');
        else if ([...e.key].length === 1) { if (w[i].length < WYR_MAX) w[i] += e.key; }
        else return;
        e.preventDefault(); e.stopImmediatePropagation(); if (W) ratherShow();
    };
    window.addEventListener('keydown', typing, true);
    P.onClose = () => { window.removeEventListener('keydown', typing, true); ratherNo = !!W && W.lead !== online.id; const D = W && W.did, my = D && D.ans[online.id]; if (D && D.t && my !== undefined) { startSpell(D.t[my]); say(player, 'It really happened! ✨', 2600); } W = null; };
    Sounds.cheer(); ratherShow();
}
function ratherDone() {
    if (!myTurn()) return;
    const t = ratherPair(W.words);
    if (!t) { W.at = W.words[0].trim() ? 1 : 0; ratherShow(); W.say.setText('Write something on both sides first!'); return; }
    W.sent = t; Sounds.coin(); ratherShow();
}

// --- the network ---

function ratherNews() { return W ? { lead: W.lead, n: W.G.n, x: Math.round(W.me.x), y: Math.round(W.me.y), t: W.sent, g: W.lead === online.id ? { ...W.G, left: +W.G.left.toFixed(1) } : null } : null; }
function cleanRather(r) {
    if (!r || typeof r !== 'object') return null;
    const g = r.g && typeof r.g === 'object' ? r.g : null, ans = {};
    if (g && g.ans && typeof g.ans === 'object') for (const [k, v] of Object.entries(g.ans).slice(0, 4)) if (v === 0 || v === 1) ans[bId(k)] = v;
    return { lead: bId(r.lead), n: bInt(r.n, 0, 9999), x: bInt(r.x, WY.x0, WY.x1), y: bInt(r.y, WY.y0, WY.y1), t: ratherPair(r.t),
        g: g && { n: bInt(g.n, 0, 9999), ph: ['write', 'walk', 'show'].includes(g.ph) ? g.ph : 'write', left: Phaser.Math.Clamp(fin(g.left), 0, 99), w: bId(g.w), t: ratherPair(g.t), ids: (Array.isArray(g.ids) ? g.ids : []).slice(0, 4).map(bId), ans } };
}

// --- every frame (also when nobody plays: the button and the invitation) ---

function updateRather(scene) {
    if (!W) {
        const h = ratherHost(), ok = !frozen() && !eaten && !gobbled; if (!h) ratherNo = false;
        ratherBtn.setVisible(!photoing && !blend);
        if (h && ok && !ratherNo && sameHost() === h) { startRather(scene); return; }
        if (h && ok && !ratherJoin) { Sounds.cheer(); ratherJoin = bigButton(scene, 400, 320, `🤔 Play Would You Rather with ${h.name}!`, () => { if (ratherHost() && !frozen() && !eaten && !gobbled) startRather(scene); }, { depth: 1502, w: 520, h: 70, color: 0xe0609f }); }
        else if (ratherJoin && (!h || !ok)) { ratherJoin.destroy(); ratherJoin = null; }
        return;
    }
    if (ratherJoin) { ratherJoin.destroy(); ratherJoin = null; }
    const now = Date.now(), dt = Math.min(1, (now - W.t) / 1000), G = W.G; W.t = now;
    G.left = Math.max(0, G.left - dt);
    if (W.lead === online.id) ratherReferee();
    else {
        const o = online.others.get(W.lead), g = o && o.rather && o.rather.g;
        if (!g) { W.gone += dt; if (W.gone > 4) { W.P.close(); onlineNews(scene, '🤔 The game is over!'); } return; }
        W.gone = 0;
        if (g !== W.old) { W.old = g; const same = g.n === G.n && g.ph === G.ph; W.G = { ...g, left: same && Math.abs(G.left - g.left) < 1.2 ? G.left : g.left }; }
    }
    const key = `${W.G.n}:${W.G.ph}`;
    if (key !== W.key) { W.key = key; ratherPhase(); }
    if (myTurn() && W.G.left < 2) { const I = ratherIdea(); W.sent = ratherPair(W.words.map((t, i) => t.trim() ? t : I[i])) || I; ratherShow(); }        // too slow: what you have, and an idea for the rest
    W.time.setText(W.G.n ? `⏱️ ${Math.ceil(W.G.left)}` : '');
    ratherWalk(dt); ratherDraw(scene);
}
function ratherPhase() {
    const G = W.G, i = Math.max(0, G.ids.indexOf(online.id));
    if (G.ph === 'write') { W.words = ['', '']; W.at = 0; W.sent = null; Sounds.pop(); }
    if (G.ph === 'walk') { for (const F of W.folk.values()) fxClear(F.S); W.did = null; Object.assign(W.me, { x: 400, y: 290 + i * 60, tx: null }); W.sent = null; Sounds.beam(); }
    if (G.ph === 'show') { W.did = { t: G.t, ans: G.ans }; const my = G.ans[online.id]; if (G.t) fxNoise(wishOf(G.t[my === undefined ? 0 : my])); const A = Object.values(G.ans); if (A.length > 1 && A.length === G.ids.length && A.every(a => a === A[0])) { W.same++; addStars(1); Sounds.cheer(); } else Sounds.coin(); }
    ratherShow();
}
function ratherReferee() {
    const G = W.G, folk = ratherFolk(), all = [online.id, ...folk.map(o => o.id)].slice(0, 4), of = id => folk.find(o => o.id === id);
    if (!G.n && online.others.size && !folk.length) {        // friends first: up to 12 seconds
        W.wait = W.wait || Date.now(); if (Date.now() - W.wait < 12000) { W.say.setText('Waiting for your friends...'); return; }
    }
    if (G.n && G.ph !== 'show') {                            // somebody came or went
        const ids = folk.length ? all : G.ids.some(isBot) ? G.ids : [online.id, 'bot0', 'bot1'];
        if (ids.join() !== G.ids.join()) { G.ids = ids; ratherBots(); ratherShow(); }
    }
    if (G.n && G.ph === 'write') {
        const o = of(G.w), t = G.w === online.id ? W.sent : isBot(G.w) ? (G.left < WYR_T.write - 2.5 ? ratherIdea() : null) : o ? (o.rather.n === G.n ? o.rather.t : null) : ratherIdea();
        if (!t && G.left > 0) return;
        Object.assign(G, { t: t || ratherIdea(), ph: 'walk', left: WYR_T.walk }); ratherBots(); return;
    }
    if (G.left > 0) return;
    if (G.ph === 'walk' && G.n) {
        const ans = {};
        for (const id of G.ids) { const H = ratherAt(id), s = H ? ratherSide(H.x) : null; if (s !== null) ans[id] = s; }
        Object.assign(G, { ans, ph: 'show', left: WYR_T.show }); return;
    }
    const ids = folk.length ? all : [online.id, 'bot0', 'bot1'], w = [...ids].sort((a, b) => (W.turns[a] || 0) - (W.turns[b] || 0))[0];        // whose turn was longest ago
    W.turns[w] = G.n + 1;
    W.G = { n: G.n + 1, ph: 'write', left: WYR_T.write, w, t: null, ids, ans: {} }; ratherBots();
}
function ratherBots() {
    W.G.ids.filter(isBot).forEach((id, i) => { const old = W.bots[id] || { x: 330 + i * 140, y: 330 + i * 70 }; W.bots[id] = { ...old, wait: 1 + Math.random() * 3, tx: Math.random() < 0.5 ? Phaser.Math.Between(80, 330) : Phaser.Math.Between(470, 720), ty: Phaser.Math.Between(WY.y0 + 20, WY.y1) }; });
}
const ratherAt = id => id === online.id ? W.me : isBot(id) ? W.bots[id] : (online.others.get(id) || {}).rather;

function ratherWalk(dt) {
    const M = W.me, K = keys;
    let dx = 0, dy = 0;
    if (!myTurn() && W.G.ph !== 'show') {
        dx = (K.RIGHT.isDown || K.D.isDown ? 1 : 0) - (K.LEFT.isDown || K.A.isDown ? 1 : 0); dy = (K.DOWN.isDown || K.S.isDown ? 1 : 0) - (K.UP.isDown || K.W.isDown ? 1 : 0);
        if (dx || dy) M.tx = null; else if (M.tx !== null) { dx = M.tx - M.x; dy = M.ty - M.y; if (Math.hypot(dx, dy) < 6) { M.tx = null; dx = dy = 0; } }
    }
    const step = (H, x, y) => { const d = Math.hypot(x, y); H.go = d > 0; if (!d) return; H.x = Phaser.Math.Clamp(H.x + x / d * 230 * dt, WY.x0, WY.x1); H.y = Phaser.Math.Clamp(H.y + y / d * 230 * dt, WY.y0, WY.y1); if (Math.abs(x / d) > 0.2) H.left = x < 0; };
    step(M, dx, dy);
    for (const id of W.G.ids) if (isBot(id)) { const B = W.bots[id]; B.go = false; if (W.G.ph !== 'walk') continue; if (B.wait > 0) { B.wait -= dt; continue; } const x = B.tx - B.x, y = B.ty - B.y; if (Math.hypot(x, y) > 6) step(B, x, y); }
}
function ratherDraw(scene) {
    const G = W.G, D = 3602, ids = G.n ? G.ids : [online.id];
    for (const [id, F] of W.folk) if (!ids.includes(id)) { fxClear(F.S); F.cat.setVisible(false); F.tag.setVisible(false); }
    for (const id of ids) {
        const H = ratherAt(id); if (!H) continue;
        let F = W.folk.get(id);
        if (!F) { F = { x: H.x, y: H.y, S: {}, cat: W.P.add(isBot(id) ? scene.add.text(0, 0, id === 'bot0' ? '👾' : '🤖', { fontSize: '48px' }).setOrigin(0.5, 0.9) : scene.add.sprite(0, 0, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(2)), tag: W.P.text(0, 0, ratherName(id), '14px').setBackgroundColor('#1a1430aa').setPadding(4, 2, 4, 2) }; W.folk.set(id, F); }
        const k = id === online.id || isBot(id) ? 1 : 0.2, mx = H.x - F.x; F.x += mx * k; F.y += (H.y - F.y) * k;
        const go = k === 1 ? H.go : Math.abs(mx) + Math.abs(H.y - F.y) > 5, hop = G.ph === 'show' && id in G.ans ? Math.abs(Math.sin(scene.time.now / 160 + F.x)) * 14 : isBot(id) && go ? Math.abs(Math.sin(scene.time.now / 110)) * 6 : 0;
        F.cat.setVisible(true).setPosition(F.x, F.y - hop).setDepth(D + F.y / 1000); F.tag.setVisible(true).setPosition(F.x, F.y + 11).setDepth(D + F.y / 1000);
        const wish = W.did && W.did.t && W.did.ans[id] !== undefined ? wishOf(W.did.t[W.did.ans[id]]) : null, magic = () => { if (wish) fxDraw(scene, F.S, wish, F.cat, isBot(id) ? 1 : 2, b => W.P.add(b), true); };          // wish.js: it really happens
        if (isBot(id)) { magic(); continue; }
        const o = online.others.get(id), key = id === online.id ? 'playerTex' : o && o.key;
        if (key && scene.textures.exists(key)) F.cat.setTexture(key, go ? (Math.floor(scene.time.now / 130) % 2 ? FRAME.WALK_A : FRAME.WALK_B) : G.ph === 'show' ? FRAME.HAPPY : FRAME.STAND);
        if (k === 1 ? go : Math.abs(mx) > 2) F.cat.setFlipX(k === 1 ? !!H.left : mx < 0);
        magic();
    }
}
function ratherShow() {
    const G = W.G, mine = myTurn(), show = G.ph === 'show', A = Object.values(G.ans), who = ratherName(G.w);
    W.idea.setVisible(mine); W.done.setVisible(mine);
    W.box.forEach((b, i) => {
        b.label.setText(mine ? (W.words[i] || W.at === i ? W.words[i] + (W.at === i ? '_' : '') : 'Click to write') : G.t ? G.t[i] : W.sent && G.w === online.id ? W.sent[i] : G.n ? '✏️ ...' : '');
        b.setAlpha(mine && W.at !== i ? 0.6 : 1);
        W.names[i].setText(show ? `${A.filter(a => a === i).length} 🐾` : i ? '🔴 RED' : '🔵 BLUE');
    });
    W.say.setText(!G.n ? 'Get ready...' : mine ? 'YOUR turn! Write one thing for blue and one for red' : G.ph === 'write' ? (G.w === online.id ? 'Here we go!' : `✏️ ${who} is writing... You can walk about!`)
        : !show ? '🏃 Walk to the side you want!' : A.length > 1 && A.length === G.ids.length && A.every(a => a === A[0]) ? '💕 All the same! +1 ⭐ And it really happens! ✨' : A.length ? '✨ It really happens! ✨' : 'Nobody picked! Too hard?');
}
