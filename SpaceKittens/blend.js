// ===========================
// 🙈 HIDE-N-BLEND
// ===========================
// Owner: "make a ultamite game of hide-n-blend were you have to disisese your
// character and hide and you have 1 min to find a place and 2 min to find the
// other person and make a wheel to choose a location out 30 location and a
// would you rather section were one person each round chooses what to pick".
// A round: wheel -> rather (one person picks, it changes the round: FX) ->
// hide (pick a thing to look like, the seeker sees nothing) -> seek -> end.
// Up to 4 friends; alone you play with 3 robots and take turns at seeking.
// One player leads (who pressed the button): G = the whole game, sent with
// every sync in extra.bl (online.js), the others copy it and send their own
// place, disguise, answer and who they found. No server change needed.
// A place is BW x BH points, far away from the rooms in the same scene; every
// thing in it is an emoji, and so is your disguise: it looks just the same.

const BLEND_T = { wheel: 7.5, rather: 20, hide: 60, seek: 120, end: 10 };       // seconds
const BW = 1600, BH = 1100, BX = -800, BY = 90000, BTINT = [0xffffff, 0xff7a7a, 0x76b4ff, 0x86f57a], BTINT_SAYS = ['🎨 Normal colour', '🔴 Red', '🔵 Blue', '🟢 Green', '🫥 Camouflage!'];
// 30 places: [icon, name, floor, floor 2, wall, things]
const PLACES = [
    ['🏖️', 'Beach', 0xf2dba0, 0xead08c, 0x6fc8f0, '🌴 🐚 🦀 ⛱️ 🥥 🏐 🐢 🍉'], ['🌲', 'Forest', 0x6aa84f, 0x5f9a46, 0x8fd0f0, '🌲 🍄 🌳 🌿 🦔 🍂 🐿️ 🌰'],
    ['🍳', 'Kitchen', 0xf3ead8, 0xd9c8ae, 0xf7b267, '🍳 🥄 🍞 🧀 🍎 🥕 🍪 🥛'], ['🚀', 'Space station', 0x8792b0, 0x77829f, 0x1b1f3f, '🚀 🛰️ 🔭 🔋 📡 💡 🧲 🔧'],
    ['🏫', 'School', 0xd9b98c, 0xcfad7e, 0x8fc7a0, '📚 ✏️ 🎒 📐 🌍 🖍️ 📎 🍎'], ['🎪', 'Circus', 0xf5d76e, 0xe86a6a, 0xc0392b, '🎪 🎈 🎩 🤹 🎺 🐘 🎯 🍿'],
    ['🏰', 'Castle', 0xa9a9b8, 0x9898a8, 0x6b6b80, '👑 🛡️ 🏹 🕯️ 🐉 🗝️ 🏆 ⚔️'], ['🧸', 'Toy shop', 0xffd9ec, 0xffc4df, 0x9a7bd8, '🧸 🎲 🧩 🪀 🚂 🎨 🤖 🏀'],
    ['🍬', 'Candy land', 0xffc9e6, 0xfff0b8, 0xff8fc8, '🍬 🍭 🍫 🍩 🧁 🍦 🍪 🎂'], ['❄️', 'Ice land', 0xe8f6ff, 0xd3ebfa, 0x8fc4ea, '⛄ ❄️ 🐧 🎿 ⛸️ 🧊 🧣 🎄'],
    ['🌋', 'Volcano', 0x6a4038, 0x5c3530, 0xd8501e, '🌋 🔥 🦎 💎 🌶️ 🪨 🦴 🥚'], ['🐟', 'Under the sea', 0x3f9ac0, 0x368cb0, 0x1e5f8a, '🐟 🐙 🐚 🦀 🐠 🦑 ⚓ 🐡'],
    ['🌙', 'Moon', 0xc4c6d0, 0xb4b6c2, 0x0d0f24, '🌙 ⭐ 🛸 🧀 👽 🔭 🚩 🌍'], ['🚜', 'Farm', 0x9ac25a, 0x8cb44e, 0x86cdf2, '🐄 🐖 🐓 🌽 🚜 🎃 🐑 🥕'],
    ['🦁', 'Zoo', 0xc9d68a, 0xbccb7a, 0x7ab86a, '🦁 🐘 🦒 🐒 🦓 🐼 🐯 🦩'], ['🎃', 'Spooky house', 0x54465e, 0x493c53, 0x2c2236, '🎃 👻 🕷️ 🦇 🕯️ 💀 🕸️ 🧙'],
    ['🏥', 'Hospital', 0xeaf4f4, 0xd6e8e8, 0x7cc4bc, '💊 🩺 🧸 🚑 💉 🧴 🩹 🛏️'], ['📚', 'Library', 0xa87b52, 0x9b7049, 0x5c3b26, '📚 📖 📕 📗 📘 🕯️ 🌍 🖋️'],
    ['🎵', 'Music room', 0xc79a6b, 0xb98c5e, 0x7a4fa0, '🎹 🥁 🎺 🎻 🎷 🎤 🎧 🎵'], ['🛒', 'Supermarket', 0xf0f0ea, 0xe0e0d8, 0x58b368, '🛒 🍌 🥦 🍞 🥫 🧃 🍕 🍇'],
    ['🏝️', 'Pirate island', 0xecd28e, 0xe0c47c, 0x3fa9d6, '🏴‍☠️ 🦜 💰 🗺️ 🥥 ⚓ 💣 🌴'], ['🎡', 'Fun fair', 0xffe3a3, 0xf7c9d8, 0x4a78d0, '🎡 🎠 🍿 🎈 🎟️ 🍭 🎯 🧸'],
    ['🌵', 'Desert', 0xe8b86a, 0xdcab5c, 0xf08c4a, '🌵 🐪 🦂 🪨 🦴 🐍 🏺 🌞'], ['🦕', 'Dino park', 0x86a85a, 0x7a9c50, 0xb0d8a0, '🦕 🦖 🥚 🦴 🌋 🌿 🌴 🪨'],
    ['🏟️', 'Sports hall', 0xd98f4e, 0xcf8444, 0x3c6fb0, '⚽ 🏀 🎾 🏈 🏓 🥊 🏆 👟'], ['🛁', 'Bathroom', 0xbfe6ee, 0xffffff, 0x56b0c4, '🛁 🧼 🧻 🚽 🧴 🦆 🧽 🚿'],
    ['🌸', 'Flower garden', 0x8ccf6a, 0x7fc25e, 0xa8dcff, '🌸 🌻 🌷 🌹 🐝 🦋 🐞 🌼'], ['🚂', 'Train station', 0xa8a29a, 0x99938b, 0x7a3f3f, '🚂 🧳 🎫 🕰️ 🚦 ☕ 📰 🛤️'],
    ['🤖', 'Robot factory', 0x8a94a6, 0x7c8698, 0x3a4252, '🤖 ⚙️ 🔩 🔧 🔋 💡 🦾 🧰'], ['🎂', 'Birthday party', 0xffd1e8, 0xcfe6ff, 0xffb347, '🎂 🎁 🎈 🎉 🍰 🥤 🍕 🎊']];
// Would you rather A or B (each has an effect on this round)
const RATHER = [
    ['be tiny 🐭', 'tiny', 'have 30 more things around 🧸', 'more'], ['have the lights off 🌙', 'dark', 'have a very fast seeker 🏃', 'fast'],
    ['hiccup when you hide 🫢', 'noisy', 'be a giant 🦒', 'big'], ['give the seeker 3 clues 💡', 'hints', 'have fewer things around 🧹', 'few'],
    ['make everything dance 💃', 'dance', 'make it snow ❄️', 'snow'], ['have a sleepy, slow seeker 🐌', 'slow', 'get double points ✨', 'double'],
    ['freeze the seeker longer when wrong 🧊', 'ice', 'have 30 seconds less to seek ⏱️', 'short'], ['be tiny in the dark 🔦', 'tinydark', 'dance in the snow ⛄', 'dancesnow'],
    ['get double points ✨', 'double', 'have the lights off 🌙', 'dark'], ['let the seeker guess for free 🎟️', 'free', 'have a very fast seeker 🏃', 'fast'],
    ['eat a slug 🐌 (the seeker goes slow)', 'slow', 'sit in cold beans 🥫 (you wobble)', 'dance'], ['sneeze glitter ✨ (hiccups)', 'noisy', 'sleep in a fridge 🧊 (it snows)', 'snow'],
    ['shrink 🐭', 'tiny', 'grow 🦒', 'big'], ['have 30 more things around 🧸', 'more', 'have a sleepy, slow seeker 🐌', 'slow']];
const FX_SAYS = { tiny: 'Hiders are tiny!', big: 'Hiders are giant!', more: '30 more things!', few: 'Fewer things!', dark: 'Lights off!', fast: 'The seeker is fast!', slow: 'The seeker is slow!', noisy: 'Hiders hiccup!', hints: 'The seeker gets 3 clues!', dance: 'Everything dances!', snow: 'It is snowing!', double: 'Double points!', ice: 'Wrong guess: long freeze!', short: 'Only 90 seconds!', free: 'Free guesses!', tinydark: 'Tiny, in the dark!', dancesnow: 'Dancing in the snow!' };
// Alone with the robots everybody takes turns (owner: "i am always chooseing ... and always couting when with robots")
const ROBOT_TURNS = { seek: ['bot0', 'me', 'bot1', 'bot2'], pick: ['bot1', 'bot2', 'me', 'bot0'] };
const BOTS = ['Glitch', 'Gizmo', 'Beep'];

let blend = null, blendBtn = null, blendJoin = null;
const isBot = id => /^bot\d$/.test(id), bIn = (...p) => !!blend && p.includes(blend.G.ph), bLead = () => blend.lead === online.id, bFx = k => String(blend.fx).includes(k);
const bSeeker = () => blend.G.seek === online.id, bName = id => id === online.id ? player.name : isBot(id) ? BOTS[+id[3]] : (online.others.get(id) || {}).name || 'A friend';

function createBlend(scene) {
    blendBtn = iconButton(scene, 768, 312, '🙈', () => { if (!frozen() && !eaten) startBlend(scene, online.id); });
    blendBtn.setVisible(false);
}
function startBlend(scene, lead) {
    player.path = [];
    blend = { lead, t: Date.now(), key: '', bits: [], pad: [], world: [], things: [], folk: new Map(), gone: 0, recent: [], asked: [], old: null, claims: [], answer: null, teases: 0,
        me: { x: BW / 2, y: BH / 2, p: -1, c: 0, f: 0, r: false }, G: { n: 0, ph: 'lobby', left: 0, loc: 0, seed: 1, ids: [lead], seek: '', pick: '', q: 0, ans: -1, found: [], pts: {} } };
    blend.keys = scene.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D');
    Sounds.cheer();
}
function quitBlend(scene, why = '') {
    if (!blend) return;
    bClear(scene, 'bits'); bClear(scene, 'pad'); bClear(scene, 'world'); for (const F of blend.folk.values()) bDrop(F);
    blend = null;
    lookAtRoom(scene, player.room);
    if (why) onlineNews(scene, why);
}
function bClear(scene, k) { for (const b of blend[k]) { scene.tweens.killTweensOf(b); b.destroy(); } blend[k] = []; }
function bDrop(F) { F.cat.destroy(); if (F.txt) F.txt.destroy(); F.tag.destroy(); }

// --- the network (online.js puts blendNews() in extra.bl, cleanBlend reads it) ---

function blendNews() {
    if (!blend) return null;
    const B = blend, M = B.me;
    return { lead: B.lead, n: B.G.n, x: Math.round(M.x), y: Math.round(M.y), p: M.p, d: M.p === 8 ? M.d : '', c: M.c, f: M.f, r: M.r, a: B.answer, cl: B.claims, tz: B.teases, g: bLead() ? { ...B.G, left: +B.G.left.toFixed(1) } : null };
}
const bInt = (v, lo, hi) => Phaser.Math.Clamp(Math.floor(fin(v)), lo, hi), bId = v => String(v).replace(/[^a-z0-9]/gi, '').slice(0, 20);
function cleanBlend(b) {
    if (!b || typeof b !== 'object') return null;
    const g = b.g && typeof b.g === 'object' ? b.g : null, ids = a => (Array.isArray(a) ? a : []).slice(0, 4).map(bId), pts = {};
    if (g && g.pts && typeof g.pts === 'object') for (const [k, v] of Object.entries(g.pts).slice(0, 8)) pts[bId(k)] = bInt(v, 0, 9999);
    return { lead: bId(b.lead), n: bInt(b.n, 0, 9999), x: bInt(b.x, 0, BW), y: bInt(b.y, 0, BH), p: fin(b.p) === 8 && !isDrawing(b.d) ? -1 : bInt(b.p, -1, 8), d: isDrawing(b.d) ? b.d : '', c: bInt(b.c, 0, 4), f: b.f ? 1 : 0, r: !!b.r, a: b.a === 0 || b.a === 1 ? b.a : null, cl: ids(b.cl), tz: bInt(b.tz, 0, 9999),
        g: g && { n: bInt(g.n, 0, 9999), ph: ['lobby', 'wheel', 'rather', 'hide', 'seek', 'end'].includes(g.ph) ? g.ph : 'lobby', left: Phaser.Math.Clamp(fin(g.left), 0, 200), loc: bInt(g.loc, 0, 29), seed: bInt(g.seed, 0, 1e9), ids: ids(g.ids), seek: bId(g.seek), pick: bId(g.pick), q: bInt(g.q, 0, RATHER.length - 1), ans: bInt(g.ans, -1, 1), found: ids(g.found), pts } };
}

// --- every frame (also when nobody plays: the button and the invitation) ---

function updateBlend(scene) {
    if (!blend) {
        const ok = !frozen() && !eaten;
        blendBtn.setVisible(!photoing);
        const host = ok && [...online.others.values()].find(o => o.blend && o.blend.lead === o.id);
        if (host && !blendJoin) {
            Sounds.cheer();
            blendJoin = bigButton(scene, 400, 400, `🙈 Play Hide-n-Blend with ${host.name}!`, () => { const o = [...online.others.values()].find(q => q.blend && q.blend.lead === q.id); if (o && !frozen() && !eaten) startBlend(scene, o.id); }, { depth: 1502, w: 480, h: 70, color: 0x8a6ad6 });
        } else if (!host && blendJoin) { blendJoin.destroy(); blendJoin = null; }
        return;
    }
    if (blendJoin) { blendJoin.destroy(); blendJoin = null; }
    const now = Date.now(), dt = Math.min(1, (now - blend.t) / 1000); blend.t = now;
    blend.G.left = Math.max(0, blend.G.left - dt);
    if (bLead()) bReferee(scene); else if (!bFollow(scene, dt)) return;
    const key = `${blend.G.n}:${blend.G.ph}`;
    if (key !== blend.key) { blend.key = key; bPhase(scene); }
    if (!blend) return;
    if (bIn('hide', 'seek')) bPlay(scene, dt);
    bFolk(scene);
    if (blend.tick) blend.tick();
    if (blend.pad.length) blend.padTime();
}
function bFollow(scene, dt) {
    const o = online.others.get(blend.lead), g = o && o.blend && o.blend.g;
    if (!g) { blend.gone += dt; if (blend.gone > 4) { quitBlend(scene, '🙈 The game is over!'); return false; } return true; }
    blend.gone = 0;
    if (g !== blend.old) { blend.old = g; const G = blend.G, same = G.n === g.n && G.ph === g.ph; blend.G = { ...g, left: same && Math.abs(G.left - g.left) < 1.2 ? G.left : g.left }; }
    return true;
}

// --- the referee (only in the leader's game) ---

const bFriends = () => [...online.others.values()].filter(o => o.blend && o.blend.lead === online.id);
function bNewRound() {
    const B = blend, G = B.G, all = [online.id, ...bFriends().map(o => o.id)].slice(0, 4), ids = all.length > 1 ? all : [online.id, 'bot0', 'bot1', 'bot2'], n = G.n + 1;
    const fresh = (size, used, keep) => { let k; do k = Math.floor(Math.random() * size); while (used.includes(k)); used.push(k); if (used.length > keep) used.shift(); return k; };
    const turn = k => { const w = ROBOT_TURNS[k][(n - 1) % 4]; return w === 'me' ? online.id : w; };
    const seek = all.length > 1 ? ids[(n - 1) % ids.length] : turn('seek'), pick = all.length > 1 ? ids[n % ids.length] : turn('pick');
    B.G = { n, ph: 'wheel', left: BLEND_T.wheel, loc: fresh(30, B.recent, 20), seed: Math.floor(Math.random() * 1e9), ids, seek, pick, q: fresh(RATHER.length, B.asked, 9), ans: -1, found: [], pts: G.pts };
}
function bReferee(scene) {
    const B = blend, G = B.G, go = (ph, left) => { G.ph = ph; G.left = left; };
    if (G.ph === 'lobby') return;
    const here = id => id === online.id || isBot(id) || bFriends().some(o => o.id === id), gone = G.ids.filter(id => !here(id));
    if (gone.length && G.ph !== 'end') {
        if (!B.lost) B.lost = Date.now();
        if (Date.now() - B.lost > 3000) { B.lost = 0; G.ids = G.ids.filter(here); if (G.ids.length < 2 || !here(G.seek)) { go('end', BLEND_T.end); return; } if (!here(G.pick)) G.pick = online.id; }
    } else B.lost = 0;
    const hiders = G.ids.filter(id => id !== G.seek), of = id => (online.others.get(id) || {}).blend;
    if (G.ph === 'wheel' && G.left <= 0) go('rather', BLEND_T.rather);
    else if (G.ph === 'rather') {
        if (G.ans < 0) { const o = of(G.pick), a = G.pick === online.id ? B.answer : isBot(G.pick) ? (G.left < BLEND_T.rather - 4 ? Math.floor(Math.random() * 2) : null) : o && o.n === G.n ? o.a : null; if (a === 0 || a === 1) { G.ans = a; G.left = 3; } else if (G.left <= 0) { G.ans = Math.random() < 0.5 ? 0 : 1; G.left = 3; } }
        else if (G.left <= 0) go('hide', BLEND_T.hide);
    } else if (G.ph === 'hide') {
        if (G.left > 2 && hiders.every(id => isBot(id) || (id === online.id ? B.me.r : of(id) && of(id).n === G.n && of(id).r))) G.left = 2;
        if (G.left <= 0) go('seek', Math.max(5, BLEND_T.seek - (bFx('short') ? 30 : 0)));
    } else if (G.ph === 'seek') {
        const o = of(G.seek), claims = G.seek === online.id || isBot(G.seek) ? B.claims : o && o.n === G.n ? o.cl : [];
        for (const id of claims) if (hiders.includes(id) && !G.found.includes(id)) G.found.push(id);
        const all = hiders.every(id => G.found.includes(id));
        if (all && G.left > 2) G.left = 2;
        if (G.left <= 0) {
            const k = bFx('double') ? 2 : 1, add = (id, n) => { G.pts[id] = (G.pts[id] || 0) + n * k; };
            add(G.seek, G.found.length);
            for (const id of hiders) { if (!G.found.includes(id)) add(id, 3); add(id, Math.min(3, id === online.id ? B.teases : of(id) && of(id).n === G.n ? of(id).tz : 0)); }
            go('end', BLEND_T.end);
        }
    } else if (G.ph === 'end' && G.left <= 0) bNewRound();
}

// --- a new part begins ---

function bPhase(scene) {
    const B = blend, G = B.G, D = 3300;
    bClear(scene, 'bits'); bClear(scene, 'pad'); B.tick = null; B.goal = null; B.timer = null;
    const put = (o, d = 2) => { o.setScrollFactor(0).setDepth(D + d); B.bits.push(o); return o; };
    const T = B.text = (x, y, s, size = '22px', col = '#ffffff') => put(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#1a1430', strokeThickness: 5, wordWrap: { width: 740 } }).setOrigin(0.5));
    const btn = B.button = (x, y, s, f, o = {}) => put(bigButton(scene, x, y, s, f, o), 3);
    const cover = (a = 1, col = 0x1d1638) => { const g = put(scene.add.graphics(), 0); g.fillStyle(col, a).fillRect(0, 0, 800, 600).setInteractive(new Phaser.Geom.Rectangle(0, 0, 800, 600), Phaser.Geom.Rectangle.Contains); return g; };
    const leave = () => btn(735, 32, '🚪', () => quitBlend(scene), { w: 64, h: 46, color: 0xc0566a });
    const names = () => G.ids.map(id => `${bName(id)}: ${G.pts[id] || 0}`).join('    ');
    if (G.ph === 'lobby') {
        cover(); leave(); T(400, 80, '🙈 Hide-n-Blend', '46px', '#ffe066'); T(400, 175, 'Look like a thing and hide! 1 minute to hide, 2 minutes to seek.', '20px');
        const who = T(400, 280, '', '24px');
        if (bLead()) { btn(400, 420, '🎡 Start!', () => bNewRound(), { w: 340, h: 84, fontSize: '32px' }); T(400, 510, 'Friends in your game get a button to join. Alone? You play with robots!', '16px'); } else T(400, 420, 'Wait for the start...', '24px');
        B.tick = () => who.setText(bLead() ? `Players: ${[player.name, ...bFriends().map(o => o.name)].join(', ')}` : `You play with ${bName(B.lead)}!`);
        return;
    }
    if (G.ph === 'wheel') { bClear(scene, 'world'); B.things = []; Object.assign(B.me, { x: BW / 2, y: BH / 2, p: -1, c: 4, f: 0, r: false, tx: null }); B.claims = []; B.answer = null; B.teases = 0; B.fx = ''; B.built = 0; cover(); leave(); bWheel(scene, T, put); return; }
    if (G.ph === 'rather') {
        cover(); leave(); const Q = RATHER[G.q], mine = G.pick === online.id;
        T(400, 70, '🤔 Would you rather...', '38px', '#ffe066'); T(400, 125, mine ? 'YOU choose this round!' : `${bName(G.pick)} chooses this round!`, '22px');
        const opts = [0, 1].map(i => { const b = btn(400, 235 + i * 150, Q[i * 2], () => { if (mine && B.G.ans < 0) { B.answer = i; Sounds.coin(); } }, { w: 640, h: 110, fontSize: '23px', color: i ? 0x4a90d9 : 0xe0609f }); b.label.setWordWrapWidth(600).setAlign('center'); return b; });
        T(400, 309, 'or', '26px'); const say = T(400, 485, '', '28px', '#7dffb0');
        B.tick = () => { const a = B.G.ans; say.setText(a < 0 ? `⏱️ ${Math.ceil(B.G.left)}` : `👉 ${FX_SAYS[Q[a * 2 + 1]]}`); if (a >= 0) opts.forEach((b, i) => b.setAlpha(i === a ? 1 : 0.25)); else if (!mine) opts.forEach(b => b.setAlpha(0.8)); };
        return;
    }
    if (B.built !== G.n) bBuild(scene);
    const P = PLACES[G.loc], seeker = bSeeker();
    if (G.ph === 'hide' && seeker) {
        cover(); leave(); T(400, 150, '🙈', '110px'); T(400, 280, 'Close your eyes! No peeking!', '32px', '#ffe066'); T(400, 335, `They are hiding in: ${P[0]} ${P[1]}`); const c = T(400, 430, '', '64px');
        B.tick = () => c.setText(String(Math.ceil(B.G.left))); return;
    }
    if (G.ph === 'end') {
        cover(0.82); leave(); const safe = G.ids.filter(id => id !== G.seek && !G.found.includes(id)), me = G.seek === online.id ? G.found.length > 0 : safe.includes(online.id);
        T(400, 90, me ? '🎉 Well done!' : 'Good game!', '44px', '#ffe066'); T(400, 175, `${bName(G.seek)} found ${G.found.length} of ${G.ids.length - 1}`, '26px');
        T(400, 230, safe.length ? `Never found: ${safe.map(bName).join(', ')}` : 'Everybody was found!', '22px', '#7dffb0'); T(400, 320, names(), '24px'); const c = T(400, 420, '', '20px');
        if (bLead()) btn(400, 490, '▶ Next round', () => { B.G.left = 0; }, { w: 300, h: 66 });
        B.tick = () => c.setText(`Next round in ${Math.ceil(B.G.left)}`); if (me) { addStars(1); Sounds.cheer(); } return;
    }
    // hide (you hide) and seek: the place itself, with a bar on top
    const bar = put(scene.add.graphics(), 0); bar.fillStyle(0x1d1638, 0.85).fillRoundedRect(150, 6, 500, 62, 14); leave();
    const top = T(400, 24, '', '18px'), timer = T(400, 51, '', '22px', '#ffe066');
    B.tick = () => {
        const g = B.G; timer.setText(`⏱️ ${Math.floor(Math.ceil(g.left) / 60)}:${String(Math.ceil(g.left) % 60).padStart(2, '0')}`);
        top.setText(g.ph === 'hide' ? `${P[0]} ${P[1]}: hide!` : seeker ? `Find them! ${g.found.length}/${g.ids.length - 1}   Click a thing` : g.found.includes(online.id) ? 'You were found! Walk about and watch' : `${bName(g.seek)} is looking! You can sneak...`);
    };
    if (G.ph === 'hide') {
        const some = () => { if (B.me.p < 0) { B.me.p = Math.floor(Math.random() * 8); bPuff(scene); } };       // still a kitten: 🎨 and 🔁 did nothing you could see (owner)
        const things = P[5].split(' '), row = things.map((e, i) => btn(42 + i * 55, 552, e, () => { B.me.p = i; bPuff(scene); }, { w: 51, h: 60, fontSize: '26px', color: 0x3d4a78 }));
        btn(484, 552, '✏️', () => openPad(scene), { w: 54, h: 60, fontSize: '26px', color: 0xe0609f });
        btn(543, 552, '🎨', () => { some(); B.me.c = (B.me.c + 1) % 5; Sounds.pop(); if (B.hue && B.hue.active) B.hue.setVisible(false); B.hue = bFloat(scene, B.me.x, B.me.y - 70, BTINT_SAYS[B.me.c], 1400); }, { w: 56, h: 60, fontSize: '26px', color: 0x8a6ad6 }); btn(601, 552, '🔁', () => { some(); B.me.f = B.me.f ? 0 : 1; Sounds.pop(); }, { w: 56, h: 60, fontSize: '26px', color: 0x8a6ad6 });
        const ok = btn(715, 552, '✔ Hidden!', () => { some(); B.me.r = !B.me.r; ok.label.setText(B.me.r ? '↩ Not yet' : '✔ Hidden!'); }, { w: 130, h: 60, fontSize: '18px' });
        T(400, 474, '🎨 = camouflage or another colour    🔁 = turn round', '16px', '#ffe066');
        T(400, 498, 'Click the thing you want to be, or ✏️ draw it! Then walk and hide.', '16px'); void row;
    } else if (seeker) {
        if (bFx('hints')) { let n = 3; const h = btn(690, 552, '💡 Clue: 3', () => { if (n <= 0) return; const t = B.things.filter(q => q.hider && !B.G.found.includes(q.hider)).sort((a, b) => bFar(a) - bFar(b))[0]; if (!t) return; h.label.setText(`💡 Clue: ${--n}`); const dx = t.x - B.me.x, dy = t.y - B.me.y; bFloat(scene, B.me.x, B.me.y - 80, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '➡️' : '⬅️') : dy > 0 ? '⬇️' : '⬆️', 3000); }, { w: 190, color: 0xe08a2a }); }
        Sounds.cheer(); bFloat(scene, B.me.x, B.me.y - 100, 'Ready or not, here I come!', 2500);
    } else {
        const b = btn(690, 552, '😜 Taunt!', () => { if (B.G.found.includes(online.id) || Date.now() - (B.teasedAt || 0) < 600) return; B.teasedAt = Date.now(); B.teases++; }, { w: 190, color: 0xe08a2a }); void b; T(690, 500, 'As often as you like!\nThe first 3 give a point', '14px');
    }
}
function bPuff(scene) { Sounds.pop(); bFloat(scene, blend.me.x, blend.me.y - 50, '💨', 600); }
// Owner: "make the hider/s small and camaflouge": small, a bit see-through (more
// with colour 4, the floor's own; less while you move). Some things are like that too.
const bHideSize = () => bFx('tiny') ? 0.42 : bFx('big') ? 1 : 0.6, bHideAlpha = (T, go) => go ? 0.9 : T.c === 4 ? 0.45 : 0.7;
const bFar = t => Math.hypot(t.x - blend.me.x, t.y - blend.me.y);
function bFloat(scene, x, y, s, ms = 1100) { const t = scene.add.text(BX + x, BY + y, s, { fontSize: '26px', color: '#ffe066', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 5 }).setOrigin(0.5).setDepth(3250); blend.world.push(t); scene.tweens.add({ targets: t, y: t.y - 40, alpha: 0, duration: ms, ease: 'Cubic.in' }); return t; }

function bWheel(scene, T, put) {
    const B = blend, G = B.G, c = put(scene.add.container(400, 335)), g = scene.add.graphics(), cols = [0xff6b8a, 0xffb347, 0xffe066, 0x7dd87d, 0x4ab8f0, 0x9a7bd8]; c.add(g);
    PLACES.forEach((P, i) => { const a = (i * 12 - 96) * Math.PI / 180; g.fillStyle(cols[i % 6], 1).slice(0, 0, 225, a, a + 12 * Math.PI / 180).fillPath(); const m = a + 6 * Math.PI / 180; c.add(scene.add.text(Math.cos(m) * 195, Math.sin(m) * 195, P[0], { fontSize: '27px' }).setOrigin(0.5).setAngle(i * 12)); });
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 34).fillStyle(0x1d1638, 1).fillCircle(0, 0, 26).lineStyle(6, 0xffffff, 1).strokeCircle(0, 0, 225);
    T(400, 32, `Round ${G.n}: where do we hide?`, '28px', '#ffe066'); put(scene.add.graphics(), 3).fillStyle(0xff3355, 1).fillTriangle(380, 84, 420, 84, 400, 126);
    const name = T(400, 335, '', '38px'), ms = Math.max(400, (G.left - 2.2) * 1000); let last = 0;
    scene.tweens.add({ targets: c, angle: { from: 0, to: 1800 - G.loc * 12 }, duration: ms, ease: 'Cubic.out', onUpdate: (tw, tg, k, v) => { const s = Math.floor((v === undefined ? 0 : v) / 12); if (s !== last) { last = s; Sounds.click(); } }, onComplete: () => { if (blend === B && B.G.ph === 'wheel') { B.stop = G.loc; name.setText(`${PLACES[G.loc][0]} ${PLACES[G.loc][1]}!`); Sounds.cheer(); } } });
}

// The place: the same for everybody, from the seed
function bBuild(scene) {
    const B = blend, G = B.G, P = PLACES[G.loc], rnd = new Phaser.Math.RandomDataGenerator([String(G.seed)]), emo = P[5].split(' '), W = o => { B.world.push(o); return o; };
    bClear(scene, 'world'); B.things = []; B.built = G.n; B.fx = RATHER[G.q][Math.max(0, G.ans) * 2 + 1];
    const g = W(scene.add.graphics({ x: BX, y: BY }).setDepth(3000)); g.fillStyle(0x1d1638, 1).fillRect(-900, -900, BW + 1800, BH + 1800);
    for (let x = 0; x < BW; x += 100) for (let y = 0; y < BH; y += 100) g.fillStyle((x + y) % 200 ? P[2] : P[3], 1).fillRect(x, y, 100, 100);
    for (let i = 0; i < 14; i++) g.fillStyle(i % 2 ? P[2] : P[4], 0.25).fillEllipse(rnd.between(100, BW - 100), rnd.between(100, BH - 100), rnd.between(120, 300), rnd.between(60, 140));
    g.fillStyle(P[4], 1).fillRect(0, -150, BW, 150).fillStyle(0x000000, 0.18).fillRect(0, -12, BW, 12).lineStyle(8, P[4], 1).strokeRect(-4, -4, BW + 8, BH + 8);
    for (let x = 130; x < BW; x += 270) W(scene.add.text(BX + x, BY - 75, P[0], { fontSize: '80px' }).setOrigin(0.5).setAlpha(0.8).setDepth(3001));
    g.setInteractive(new Phaser.Geom.Rectangle(-900, -900, BW + 1800, BH + 1800), Phaser.Geom.Rectangle.Contains).on('pointerdown', p => { const w = scene.cameras.main.getWorldPoint(p.x, p.y); B.goal = null; B.me.tx = w.x - BX; B.me.ty = w.y - BY; });
    const place = drawRoomy(g, G.loc, rnd), many = bFx('more') ? 110 : bFx('few') ? 50 : 80, free = fillRoomy(scene, place, rnd, many, emo);       // places.js
    B.bots = {};
    G.ids.filter(isBot).forEach(id => { const s = free.length && rnd.frac() < 0.8 ? free.splice(rnd.between(0, free.length - 1), 1)[0] : { x: rnd.between(80, BW - 80), y: rnd.between(80, BH - 60), p: rnd.between(0, 7) }; B.bots[id] = { ...s, c: rnd.frac() < 0.5 ? 4 : rnd.between(0, 3), f: rnd.between(0, 1), r: true, wait: 2 }; });
    if (bFx('snow')) { const C = B.flakes = []; for (let i = 0; i < 70; i++) { const f = W(scene.add.text(Math.random() * 800, Math.random() * 600, '❄️', { fontSize: `${16 + i % 4 * 9}px` }).setScrollFactor(0).setDepth(3240).setAlpha(0.85)); f.v = 1 + (i % 5) * 0.5; C.push(f); } } else B.flakes = [];
    B.shade = null;
    if (bFx('dark')) {
        if (!scene.textures.exists('blendDark')) { const t = scene.textures.createCanvas('blendDark', 1700, 1300), c = t.getContext(), r = c.createRadialGradient(850, 650, 60, 850, 650, 190); c.fillStyle = 'rgba(8,6,24,0.97)'; c.fillRect(0, 0, 1700, 1300); c.globalCompositeOperation = 'destination-out'; r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(0, 0, 1700, 1300); t.refresh(); }
        B.shade = W(scene.add.image(0, 0, 'blendDark').setDepth(3245));
    }
}
function bEmoji(scene, e, T) { if (T.p === 8) return scene.add.image(0, 0, drawingTexture(scene, T.d)).setOrigin(0.5, 0.95).setTint(T.c === 4 ? 0xffffff : BTINT[T.c]).setFlipX(!!T.f); return scene.add.text(0, 0, e, { fontSize: '46px', padding: { x: 4, y: 6 } }).setOrigin(0.5, 0.85).setTint(T.c === 4 ? PLACES[blend.G.loc][2] : BTINT[T.c]).setFlipX(!!T.f); }
function bThing(scene, T, emo) { T.txt = bEmoji(scene, emo[T.p], T).setPosition(BX + T.x, BY + T.y).setDepth(3010 + T.y / 10); if (T.small) { T.c = [4, 0, 4, 1, 4, 2, 4, 3][Math.floor(T.x) % 8]; T.txt.setTint(T.c === 4 ? PLACES[blend.G.loc][2] : BTINT[T.c]).setScale(bHideSize()).setAlpha(bHideAlpha(T)); } blend.world.push(T.txt); bClickable(scene, T, T.txt); blend.things.push(T); return T; }
function bClickable(scene, T, txt) { txt.setInteractive({ useHandCursor: true }).on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); if (!blend) return; if (bIn('hide') && T.p !== undefined && !T.hider) { Object.assign(blend.me, { p: T.p, c: T.c, f: T.f }); bPuff(scene); return; }       // be that thing
    if (bIn('seek') && bSeeker() && !T.hider) {              // a small hider right behind a big thing: you clicked on both, so you found them
        const h = blend.things.find(q => q.hider && !blend.G.found.includes(q.hider) && Math.hypot(BX + q.x - p.worldX, BY + q.y - 12 - p.worldY) < 24); if (h) T = h;
    }
    blend.goal = bIn('seek') && bSeeker() ? T : null; blend.me.tx = T.x; blend.me.ty = T.y + 20; }); }

// --- hiding and seeking, every frame ---

const bPerson = id => id === online.id ? blend.me : isBot(id) ? blend.bots && blend.bots[id] : (online.others.get(id) || {}).blend;
function bPlay(scene, dt) {
    const B = blend, G = B.G, M = B.me, K = B.keys, seeker = bSeeker(), found = G.found.includes(online.id), may = G.ph === 'hide' ? !seeker : !seeker || !(B.stun > 0);       // who hides may sneak about, slowly (owner: "make it so that you can move")
    if (B.stun > 0) B.stun -= dt;
    let dx = (K.RIGHT.isDown || K.D.isDown ? 1 : 0) - (K.LEFT.isDown || K.A.isDown ? 1 : 0), dy = (K.DOWN.isDown || K.S.isDown ? 1 : 0) - (K.UP.isDown || K.W.isDown ? 1 : 0);
    if (B.pad.length) dx = dy = 0;
    const sp = 260 * (seeker ? (bFx('fast') ? 1.6 : bFx('slow') ? 0.6 : 1) : G.ph === 'seek' && !found ? 0.4 : 1) * dt;
    if (dx || dy) { M.tx = null; B.goal = null; } else if (M.tx != null) { const d = Math.hypot(M.tx - M.x, M.ty - M.y); if (d <= sp) M.tx = null; else { dx = (M.tx - M.x) / d; dy = (M.ty - M.y) / d; } }
    M.go = may && (dx || dy);
    if (M.go) { const l = Math.hypot(dx, dy); M.x = Phaser.Math.Clamp(M.x + dx / l * sp, 30, BW - 30); M.y = Phaser.Math.Clamp(M.y + dy / l * sp, 30, BH - 10); if (Math.abs(dx) > 0.2) M.left = dx < 0; }
    if (G.ph !== 'seek') return;
    // everybody who hides is a thing you can click
    for (const id of G.ids) if (id !== G.seek && !B.things.some(t => t.hider === id)) { const H = bPerson(id); if (H) B.things.push({ hider: id, x: H.x, y: H.y, p: H.p }); }
    if (seeker && may && B.goal && bFar(B.goal) < 85) { const t = B.goal; B.goal = null; M.tx = null; bCheck(scene, t); }
    if (isBot(G.seek)) bBotSeeks(scene, dt);
    for (const t of B.things) if (t.hider && !G.found.includes(t.hider)) {
        const H = bPerson(t.hider); t.x = H ? H.x : t.x; t.y = H ? H.y : t.y; const n = isBot(t.hider) ? Math.floor((BLEND_T.seek - G.left) / (34 + +t.hider[3] * 7)) : t.hider === online.id ? B.teases : H ? H.tz : 0;
        if (n > (t.tz || 0)) { t.tz = n; bFloat(scene, t.x + Phaser.Math.Between(-60, 60), t.y - 40, TAUNTS[(n * 7 + G.ids.indexOf(t.hider) * 5) % TAUNTS.length], 1800); tauntNoise(n); }
        if (bFx('noisy')) { const k = Math.floor((G.left + G.ids.indexOf(t.hider) * 4) / 15); if (t.hic !== undefined && t.hic !== k) { bFloat(scene, t.x, t.y - 45, '*hic!*', 1300); Sounds.pop(); } t.hic = k; }
    }
}
function bCheck(scene, t) {
    const B = blend, G = B.G;
    if (t.hider) { if (!B.claims.includes(t.hider) && !G.found.includes(t.hider)) B.claims.push(t.hider); return; }
    B.stun = bFx('free') ? 0.2 : bFx('ice') ? 4 : 2; Sounds.bonk(); bFloat(scene, t.x, t.y - 50, bFx('ice') ? '🧊 Brrr! Not me!' : '❌ Just a thing!', 1400);
    scene.tweens.add({ targets: t.txt, angle: { from: -14, to: 14 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => t.txt.setAngle(0) });
}
function bBotSeeks(scene, dt) {
    const B = blend, S = B.bots[B.G.seek], sp = 200 * (bFx('fast') ? 1.5 : bFx('slow') ? 0.6 : 1) * dt; if (!S) return;
    if (S.wait > 0) { S.wait -= dt; S.go = false; if (S.wait <= 0 && S.at) { const t = S.at; S.at = null; S.seen = [...(S.seen || []), t]; if (t.hider) { B.claims.push(t.hider); } else bFloat(scene, t.x, t.y - 50, '❌'); } return; }
    if (!S.to) { const left = B.things.filter(t => !(S.seen || []).includes(t) && !(t.hider && B.G.found.includes(t.hider))), d = t => Math.hypot(t.x - S.x, t.y - S.y); S.to = left.sort((a, b) => d(a) - d(b))[Math.floor(Math.random() * Math.min(8, left.length))]; if (!S.to) return; }
    const dx = S.to.x - S.x, dy = S.to.y + 15 - S.y, d = Math.hypot(dx, dy); S.go = true; S.left = dx < 0;
    if (d < 40) { S.at = S.to; S.to = null; S.wait = (bFx('ice') ? 3.4 : 2) * (bFx('free') ? 0.5 : 1); } else { S.x += dx / d * sp; S.y += dy / d * sp; }
}

// Draw everybody, and the camera
function bFolk(scene) {
    const B = blend, G = B.G, on = bIn('hide', 'seek', 'end') && B.built === G.n, cam = scene.cameras.main;
    for (const [id, F] of B.folk) if (!on || !G.ids.includes(id)) { bDrop(F); B.folk.delete(id); }
    if (!on) return;
    for (const id of G.ids) {
        const H = bPerson(id); if (!H) continue;
        let F = B.folk.get(id);
        if (!F) { F = { x: H.x, y: H.y, look: '', cat: isBot(id) ? scene.add.text(0, 0, id === 'bot0' ? '👾' : '🤖', { fontSize: '48px' }).setOrigin(0.5, 0.9) : scene.add.sprite(0, 0, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(2), txt: null, tag: scene.add.text(0, 0, '', { fontSize: '14px', color: '#fff', fontStyle: 'bold', backgroundColor: '#1d1638cc', padding: { x: 5, y: 2 } }).setOrigin(0.5, 1).setDepth(3235) }; B.folk.set(id, F); }
        const me = id === online.id, seek = id === G.seek, found = G.found.includes(id), k = me || isBot(id) ? 1 : 0.2; F.x += (H.x - F.x) * k; F.y += (H.y - F.y) * k;
        const size = seek || found || G.ph === 'end' ? 1 : bHideSize(), hid = !seek && !found && G.ph !== 'end' && H.p >= 0, x = BX + F.x, y = BY + F.y, look = `${H.p},${H.c},${H.f},${H.p === 8 ? H.d : ''}`, secret = bSeeker() && !seek && !found && G.ph !== 'end';
        if (found && !F.seen) { F.seen = true; bFloat(scene, F.x, F.y - 70, `👀 Found ${bName(id)}!`, 2200); Sounds.cheer(); }
        if (!found) F.seen = false;
        if (F.look !== look) { F.look = look; if (F.txt) F.txt.destroy(); F.txt = H.p >= 0 ? bEmoji(scene, PLACES[G.loc][5].split(' ')[H.p], H) : null; if (F.txt) bClickable(scene, { get x() { return F.x; }, get y() { return F.y; }, hider: id }, F.txt); }
        if (F.txt) F.txt.setVisible(hid).setPosition(x, y).setScale(size).setAlpha(bHideAlpha(H, me || isBot(id) ? H.go : Math.hypot(H.x - F.x, H.y - F.y) > 4)).setDepth(3010 + F.y / 10);
        const cat = F.cat; cat.setVisible(!hid && !(G.ph === 'hide' && seek)).setPosition(x, y).setScale(isBot(id) ? size : 2 * size).setDepth(3010 + F.y / 10);
        if (!isBot(id)) { const o = online.others.get(id), key = me ? 'playerTex' : o && o.key; if (key && scene.textures.exists(key)) cat.setTexture(key, (me ? H.go : Math.hypot(H.x - F.x, H.y - F.y) > 4) ? (Math.floor(scene.time.now / 130) % 2 ? FRAME.WALK_A : FRAME.WALK_B) : found ? FRAME.HAPPY : FRAME.STAND); const dx = H.x - F.x; if (me) cat.setFlipX(!!H.left); else if (Math.abs(dx) > 3) cat.setFlipX(dx < 0); cat.setScale(2 * size); }
        F.tag.setVisible(!secret && !(G.ph === 'hide' && seek)).setText(me ? '👇 YOU' : bName(id)).setPosition(x, y - 62 * size);
    }
    if (bFx('dance')) { const s = scene.time.now / 160; for (const t of B.things) if (t.txt) t.txt.setAngle(Math.sin(s + t.x) * 10); for (const [id, F] of B.folk) if (F.txt) F.txt.setAngle(Math.sin(s + F.x) * 10); }
    for (const f of B.flakes) { f.y += f.v; f.x += Math.sin((f.y + f.v * 90) / 40); if (f.y > 610) { f.y = -30; f.x = Math.random() * 800; } }
    const E = B.folk.get(online.id) || { x: BW / 2, y: BH / 2 };
    cam.setScroll(Phaser.Math.Clamp(BX + E.x - 400, BX - 60, BX + BW - 740), Phaser.Math.Clamp(BY + E.y - 310, BY - 150, BY + BH - 480));
    if (B.shade) { const S = B.folk.get(bSeeker() ? G.seek : online.id); if (S) B.shade.setPosition(BX + S.x, BY + S.y - 20).setVisible(G.ph === 'seek'); }
}
