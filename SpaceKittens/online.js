// ===========================
// 🌐 PLAY WITH FRIENDS (up to 4, with a code)
// ===========================
// Owner: "make it like in give a home rehome were you can have up to 4
// players and a code but what if they are at different houses". The game's own
// server (devserver.py /mp/*) is the meeting place:
// - same house / Wi-Fi: friends open this computer's address;
// - other houses: a grown-up also runs `make tunnel` (tools/tunnel.sh), and
//   the invite link becomes an internet address by itself.
// The host plays their own adventure; friends JOIN it. Joining = the page
// reloads with onlineSession set (store.js keeps the friend's own adventure
// safe meanwhile). Everybody's progress is added together (hunt: pieces,
// robots, quest...): applyTeam shows what the others did.
// Every SYNC_MS: my place, look and last words out; the others' back.
// Munchers: in each city floor ONE game moves them (amBoss: who came first);
// the others follow (followMuncher). Little events (chips thrown...) go
// through emitEvent. 💬 = ready-made lines, or type your own (owner asked, and
// their dad said yes, 2027-01-02): safeWords hides phone numbers, e-mail and
// web addresses, here and again in devserver.py. Anything from the network is checked before use.

const SYNC_MS = 300, MAX_FRIENDS = 4;
const online = { on: !!onlineSession, id: 'p' + Math.random().toString(36).slice(2, 11), others: new Map(), order: [], busy: false, said: '', saidAt: 0, ev: [], evN: 0, fails: 0, status: null, problem: '' };
const QUICK = ['Come here!', 'Follow me!', 'Help!', 'Well done!', 'Ha ha ha!', 'I love this game!', 'Watch out!', 'Let us go home!', 'Bye bye!'];
let chatBtn = null;
const SAY_MAX = 80;
function safeWords(t) {
    return String(t).replace(/\S+@\S+/g, '***').replace(/(https?:\/\/|www\.)\S+/gi, '***').replace(/\b\S+\.(com|net|org|co|uk|io|tv|gg|me|app)\b\S*/gi, '***').replace(/\d(?:[\s().+-]*\d){5,}/g, '***').trim().slice(0, 140);
}

function saveSession(s) {
    onlineSession = s;
    try { if (s) sessionStorage.setItem(SAVE_PREFIX + 'online', JSON.stringify(s)); else sessionStorage.removeItem(SAVE_PREFIX + 'online'); } catch (e) { /* ignore */ }
}
function api(what, body) {
    return fetch('mp/' + what, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(8000) })
        .then(r => r.json().catch(() => null).then(d => { if (!r.ok || !d) { d = d || {}; const e = new Error(d.error || 'No game server here'); e.code = d.error ? r.status : 0; throw e; } return d; }));
}

// --- who's who (also used by friends.js and cyber.js; works alone too) --------

function onlineSaid(text) { online.said = String(text); online.saidAt = Date.now(); }
function emitEvent(t, data) { if (!online.on) return; online.ev.push({ n: ++online.evN, t, room: player.room, ...data }); if (online.ev.length > 8) online.ev.shift(); }
function team() { return online.on && online.order.length ? online.order.map(id => (id === online.id ? player : online.others.get(id))) : [player]; }
function mySlot() { return online.on ? Math.max(0, online.order.indexOf(online.id)) : 0; }
function friendsIn(room) { return [...online.others.values()].filter(o => o.room === room && !o.hidden); }
function amBoss() {                                       // the host, if they are here; or who came first
    if (isGuest() && friendsIn(player.room).some(o => o.id === online.hostId)) return false;
    if (online.on && !isGuest()) return true;
    for (const o of friendsIn(player.room)) {
        const gap = o.roomSince - player.roomSince;          // negative: they came first
        if (gap < -1500 || (gap < 1500 && o.id < online.id)) return false;
    }
    return true;
}

// --- starting, joining, leaving -------------------------------------------------

function hostGame() {
    const key = onlineSession && onlineSession.host ? onlineSession.key : Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
    return api('host', { id: online.id, key, code: onlineSession ? onlineSession.code : '', planet: planetKey, hunt }).then(d => {
        saveSession({ code: d.code, key, host: true, round: d.round });
        online.on = true; online.problem = ''; online.fails = 0;
        if (!BIG) { try { sessionStorage.setItem(SAVE_PREFIX + 'hosted', '1'); } catch (e) { /* ignore */ } location.href = location.pathname; }        // the map gets super big (big.js)
    });
}
function joinGame(code) {
    return api('peek', { code }).then(d => {
        if (online.on && onlineSession) api('leave', { id: online.id, code: onlineSession.code }).catch(() => {});
        saveSession({ code, host: false, round: d.round });
        ['player', 'crashed'].forEach(k => store.remove(k));
        store.set('planet', d.planet);
        store.set('hunt', d.hunt);
        store.locked = true; online.on = false;                // or one more sync takes the OLD pieces into the new round
        try { sessionStorage.setItem(SAVE_PREFIX + 'joined', '1'); } catch (e) { /* ignore */ }
        location.href = location.pathname;                     // (without ?join=)
    });
}
function leaveOnline() {
    if (!onlineSession) return;
    const guest = isGuest();
    api('leave', { id: online.id, code: onlineSession.code }).catch(() => {});
    if (guest) FRIEND_KEYS.forEach(k => store.remove(k));
    saveSession(null);
    online.on = false; online.order = [];
    for (const o of online.others.values()) removeFriend(o);
    online.others.clear();
    setTimeout(() => location.reload(), 200);                  // back to your own adventure, and the small map
}
// The host starts a new adventure (planets.js, just before the page reloads)
function onlineNewRound() { if (onlineSession && onlineSession.host) saveSession({ ...onlineSession, again: true }); }

function createOnline(scene) {
    online.scene = scene;
    player.roomSince = Date.now();
    online.status = scene.add.text(400, 592, '', { fontSize: '14px', color: '#fff', fontStyle: 'bold', backgroundColor: '#2f7fd0dd', padding: { x: 8, y: 4 } }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(1500).setVisible(false);
    chatBtn = iconButton(scene, 768, 260, '💬', () => { if (!frozen() && !eaten) openChat(scene); });
    chatBtn.setVisible(false);
    setInterval(() => syncOnline(scene), SYNC_MS);             // not in update(): that stops when the tab is hidden
    const m = /[?&]join=([A-Za-z]{4,6}-\d{4})\b/.exec(location.search);
    if (m) setTimeout(() => openFriends(scene, 5100, m[1].toUpperCase()), 0);
    else if (onlineSession && onlineSession.host && onlineSession.again) hostGame().catch(() => { online.problem = 'No game server'; });
    try { if (sessionStorage.getItem(SAVE_PREFIX + 'hosted')) { sessionStorage.removeItem(SAVE_PREFIX + 'hosted'); setTimeout(() => openFriends(scene, 5100), 0); } } catch (e) { /* ignore */ }
    try { if (sessionStorage.getItem(SAVE_PREFIX + 'joined')) { sessionStorage.removeItem(SAVE_PREFIX + 'joined'); setTimeout(() => { if (titleOpen && !menuOpen) closeTitle(); }, 100); } } catch (e) { /* ignore */ }
}

// --- talking to the server --------------------------------------------------------

function syncOnline(scene) {
    if (!online.on || online.busy || !onlineSession || onlineSession.again) return;
    const S = onlineSession, P = player, extra = { ev: online.ev, ship: shipNews(), bl: blendNews(), baby: babyNews(), home: homeNews(), wr: ratherNews(), sp: spellNews() };
    if (CITY.includes(P.room) && amBoss()) extra.mun = munchers.filter(M => M.room === P.room).map(M => [M.i, +M.gx.toFixed(2), +M.gy.toFixed(2), M.chew, M.open.visible ? 1 : 0]);
    online.busy = true;
    api('sync', {
        id: online.id, code: S.code, key: S.key, round: S.round, name: P.name, look: P.look, hunt, extra,
        room: P.room, gx: P.gx, gy: P.gy, z: P.z, up: P.up, dis: !!P.dis, hidden: !!gobbled || !!blend || titleOpen || !!eaten || cutscene, safe: !tasty() || frozen(),
        frame: Number(P.sprite.frame.name) || 0, face: P.sprite.flipX ? -1 : 1, roomT: Date.now() - P.roomSince, say: online.said, sayAt: online.saidAt
    }).then(d => {
        if (onlineSession !== S || !online.on) return;
        online.fails = 0; online.problem = '';
        if (d.round !== S.round) {
            if (S.host) { saveSession({ ...S, round: d.round }); return; }
            joinGame(S.code).catch(() => {});                  // the host started a new adventure: come along
            return;
        }
        online.order = d.order; online.hostId = d.host;
        syncFriends(scene, d.players || []);
        applyTeam(scene, d.hunt);
    }).catch(e => {
        if (onlineSession !== S || !online.on) return;
        online.fails++;
        if (e.code === 404 && S.host) { hostGame().catch(() => {}); return; }        // the server was started again: same code
        online.problem = e.code === 403 ? 'That game is full!' : e.code === 404 ? 'That game is over!' : 'Looking for the game server...';
        if (!S.host && (e.code === 403 || e.code === 404) && online.fails > 40) leaveOnline();        // ~12 s
    }).finally(() => { online.busy = false; });
}

const fin = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
function cleanLook(L) {
    const c = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
    L = L || {};
    return { fur: c(L.fur, '#b58cf0'), light: c(L.light, '#eadcff'), glow: c(L.glow, '#7dffb0'), spots: c(L.spots, '#8f63d6'), eyes: L.eyes === 1 ? 1 : 2, hat: HATS[L.hat] ? L.hat : 'none' };
}

function syncFriends(scene, list) {
    const seen = new Set();
    for (const p of list.slice(0, MAX_FRIENDS - 1)) {
        const id = String(p.id).replace(/[^a-z0-9]/gi, '');
        if (!id || id !== p.id) continue;
        seen.add(id);
        let o = online.others.get(id);
        if (!o) {
            o = { id, key: 'mp_' + id, gx: fin(p.gx), gy: fin(p.gy), z: 0, sayAt: p.sayAt, evN: Math.max(0, ...((p.extra || {}).ev || []).map(e => fin(e.n))), lookJson: '', voice: { v: GIRL_VOICES[hashOf(id) % GIRL_VOICES.length], rate: 1.3 } };
            o.sprite = scene.add.sprite(0, 0, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(2).setVisible(false);
            o.tag = scene.add.text(0, 0, '', { fontSize: '13px', color: '#fff', fontStyle: 'bold', backgroundColor: '#2f7fd0cc', padding: { x: 5, y: 2 } }).setOrigin(0.5, 1).setDepth(1440).setVisible(false);
            online.others.set(id, o);
            onlineNews(scene, `🌐 ${p.name} is here!`);
            Sounds.cheer();
        }
        const look = cleanLook(p.look), json = JSON.stringify(look);
        if (json !== o.lookJson) {
            o.lookJson = json;
            o.sprite.setTexture('playerTex', 0);
            makeKittenTexture(scene, o.key, look); makeKittenTexture(scene, o.key + 'r', { ...look, robot: true });
        }
        const room = ROOMS[p.room] ? p.room : 'crash';
        if (o.room !== room) { o.gx = fin(p.gx); o.gy = fin(p.gy); }
        Object.assign(o, { name: String(p.name), room, tx: fin(p.gx), ty: fin(p.gy), tz: fin(p.z), up: !!p.up, dis: !!p.dis, safe: !!p.safe, hidden: !!p.hidden, frame: fin(p.frame), face: p.face < 0 ? -1 : 1, roomSince: Date.now() - fin(p.roomT) });
        o.ship = cleanShip((p.extra || {}).ship); o.blend = cleanBlend((p.extra || {}).bl); friendBaby(scene, o, (p.extra || {}).baby); friendHome(scene, o, (p.extra || {}).home); o.rather = cleanRather((p.extra || {}).wr); o.spell = ratherText((p.extra || {}).sp);
        if (p.sayAt !== o.sayAt) { o.sayAt = p.sayAt; if (p.say && room === player.room && !frozen()) say(o, safeWords(p.say), 4000 + 60 * String(p.say).length); }
        const X = p.extra || {};
        if (Array.isArray(X.mun) && room === player.room) for (const m of X.mun) { const M = Array.isArray(m) && munchers[m[0]]; if (M && M.room === room) M.net = { gx: fin(m[1], M.gx), gy: fin(m[2], M.gy), chew: fin(m[3]), open: !!m[4] }; }
        if (Array.isArray(X.ev)) for (const e of X.ev) if (e && fin(e.n) > o.evN) { o.evN = fin(e.n); friendEvent(scene, o, e); }
    }
    for (const [id, o] of online.others) if (!seen.has(id)) { onlineNews(scene, `🌐 ${o.name} left`); removeFriend(o); online.others.delete(id); }
}
function removeFriend(o) {
    if (o.bubble) o.bubble.destroy();
    if (o.spellDraw) fxClear(o.spellDraw);
    o.sprite.destroy(); o.tag.destroy(); if (o.baby) o.baby.sprite.destroy();
    for (const k of [o.key, o.key + 'r']) if (online.scene.textures.exists(k)) online.scene.textures.remove(k);
}
function friendEvent(scene, o, e) {
    if (e.t === 'eat') { if (e.id === online.id) getGobbled(scene, o); return; }
    if (e.room !== player.room || !CITY.includes(player.room)) return;
    const R = ROOMS[player.room];
    if (e.t === 'chip' && chips.length < 12) flyChip(scene, o, Phaser.Math.Clamp(fin(e.gx), R.x0, R.x0 + R.w), Phaser.Math.Clamp(fin(e.gy), R.y0, R.y0 + R.h), !!e.k, false);
    if (e.t === 'full' && munchers[e.i]) munchers[e.i].full = Phaser.Math.Clamp(fin(e.len, 240), 0, 300);
}

// What the others have done: make it so here too
function applyTeam(scene, T) {
    if (!T) return;
    let news = false;
    const fresh = k => (Array.isArray(T[k]) ? T[k] : []).filter(x => !hunt[k].includes(x));
    for (const k of fresh('found')) { hunt.found.push(k); spots.filter(s => s.room === k).forEach(dropClue); news = true; if (PIECES[k]) onlineNews(scene, `A friend found the ${PIECES[k].name}! ${PIECES[k].icon}`); }
    for (const i of fresh('robots')) { hunt.robots.push(i); if (robots[i]) openCage(scene, robots[i]); news = true; onlineNews(scene, 'A friend freed a robot! 🤖'); if (robotsLeft() === 0) drawPortal(portal.ring, true); }
    hunt.robots = [...T.robots, ...hunt.robots.filter(i => !T.robots.includes(i))];        // the same order for everybody
    for (const i of fresh('quest')) if (STORY && STORY.things[i]) { questDone(scene, i, false); news = true; onlineNews(scene, `A friend did one! ${STORY.icon}`); }
    for (const i of fresh('bolts')) { hunt.bolts.push(i); const B = takeBolt(i); if (B) B.sprite.destroy(); news = true; }
    for (const i of fresh('radios')) { hunt.radios.push(i); if (radios[i]) radios[i].waves.setVisible(false); news = true; }
    if (T.chips && !hunt.chips) { hunt.chips = true; dropChipBag(scene); news = true; }
    if (T.clue && !hunt.clue) { hunt.clue = true; showClues(scene); news = true; }
    if (T.glitch && !hunt.glitch) { hunt.glitch = true; news = true; }
    if (T.gift && !hunt.gift) { hunt.gift = true; news = true; }
    if (T.finger > (hunt.finger || 0)) { hunt.finger = T.finger; fingerHit(scene, false); news = true; }
    if (T.king > (hunt.king || 0)) { const was = kingHungry(); hunt.king = T.king; if (was) kingGrows(scene); news = true; }
    if (news) { saveHunt(); showGoal(); }
}

function onlineNews(scene, text) {
    const t = scene.add.text(400, 84, text, { fontSize: '18px', color: '#fff', fontStyle: 'bold', backgroundColor: '#2f7fd0ee', padding: { x: 12, y: 7 } }).setOrigin(0.5).setScrollFactor(0).setDepth(1501);
    if (online.news && online.news.active) online.news.destroy();
    online.news = t;
    scene.tweens.add({ targets: t, alpha: 0, delay: 2600, duration: 500, onComplete: () => t.destroy() });
}

// --- every frame: draw the friends ---------------------------------------------------

function updateOnline(scene) {
    online.status.setVisible(online.on && !photoing);
    chatBtn.setVisible(online.on && !photoing);
    if (!online.on) return;
    online.status.setText(online.problem ? `🌐 ${online.problem}` : `🌐 ${onlineSession.code}   ${online.others.size + 1} player${online.others.size ? 's' : ''}`);
    for (const o of online.others.values()) {
        const here = o.room === player.room && !o.hidden;
        o.sprite.setVisible(here); o.tag.setVisible(here);
        const dx = o.tx - o.gx, dy = o.ty - o.gy, go = Math.hypot(dx, dy);
        o.gx += dx * 0.13; o.gy += dy * 0.13; o.z += (o.tz - o.z) * 0.2;
        updateBubble(o);
        drawFriendBaby(scene, o, here);
        if (!here) { friendSpell(scene, o, false); continue; }
        const w = gridToWorld(o.gx, o.gy), R = ROOMS[o.room], key = o.dis ? o.key + 'r' : o.key;
        const frame = go > 0.06 ? (Math.floor(scene.time.now / 130) % 2 ? FRAME.WALK_A : FRAME.WALK_B) : o.frame === FRAME.WAVE || o.frame === FRAME.HAPPY ? o.frame : FRAME.STAND;
        if (!scene.textures.exists(key)) continue;
        o.sprite.setTexture(key, frame).setFlipX(o.face < 0).setFlipY(o.up).setPosition(w.x, w.y - o.z).setDepth(o.up ? 1394 : 100 + o.gx - R.x0 + o.gy - R.y0);
        o.tag.setText(o.name).setPosition(w.x, w.y - o.z - 66);
        friendSpell(scene, o, true);
        if (o.bubble) o.bubble.y -= 20;
    }
}

// A muncher moved by a friend's game: glide along, but it can still gulp YOU
function followMuncher(scene, M) {
    const N = M.net, R = ROOMS[M.room];
    if (N) { M.gx += (N.gx - M.gx) * 0.15; M.gy += (N.gy - M.gy) * 0.15; M.chew = N.chew; }
    const open = N ? N.open || (N.chew > 0 && M.t % 16 < 8) : false;
    if (M.full > 0) M.full--;
    for (const c of [...chips]) if (c.room !== player.room || (c.landed && !c.king && Math.hypot(c.gx - M.gx, c.gy - M.gy) < 0.6)) { dropChip(c); Sounds.munch(); }
    M.open.setVisible(open); M.shut.setVisible(!open);
    const w = gridToWorld(M.gx, M.gy);
    M.sprite.setPosition(w.x, w.y - Math.abs(Math.sin(M.t * 0.18)) * 5).setDepth(100 + M.gx - R.x0 + M.gy - R.y0);
    const d = Math.hypot(player.gx - M.gx, player.gy - M.gy);
    if (!tasty() || M.chew > 0 || M.full > 0) return;
    if (d < 1.1 && friendHelps(M)) return;
    if (d < 0.6) gulp(M);
}

// --- the 💬 and 🌐 menus --------------------------------------------------------------

function openChat(scene) {
    const P = openPanel(scene, '💬 Say something!');
    let words = '';
    const box = P.text(340, 125, '', '20px').setOrigin(0.5).setColor('#2e2b27').setBackgroundColor('#ffffff').setPadding(12, 12, 12, 12).setFixedSize(540, 48).setAlign('left').setInteractive({ useHandCursor: true });
    const show = () => box.setText(words ? words.slice(-40) + '_' : 'Type here...').setColor(words ? '#2e2b27' : '#8a8490');
    const send = () => { const t = safeWords(words); if (!t) return; P.close(); player.waveT = 50; say(player, t, 4000 + 60 * t.length); };
    box.on('pointerdown', (p, lx, ly, e) => {
        e.stopPropagation();
        if (!scene.sys.game.device.input.touch) return;
        const t = window.prompt('What do you want to say?', words);
        if (t !== null) { words = t.slice(0, SAY_MAX); show(); }
    });
    P.button(700, 125, 'Say it!', send, { w: 150, h: 50 });
    const typing = e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Enter') send();
        else if (e.key === 'Backspace') words = [...words].slice(0, -1).join('');
        else if (e.key === 'Escape') P.close();
        else if ([...e.key].length === 1) { if (words.length < SAY_MAX) words += e.key; }
        else return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (P.open) show();
    };
    window.addEventListener('keydown', typing, true);
    P.onClose = () => window.removeEventListener('keydown', typing, true);
    show();
    QUICK.forEach((q, i) => P.button(150 + (i % 3) * 250, 215 + Math.floor(i / 3) * 74, q, () => { P.close(); player.waveT = 50; say(player, q, 3000); }, { w: 236, h: 64, fontSize: '19px', color: [0x3a9a5a, 0x4a90d9, 0x8a6ad6][Math.floor(i / 3)] }));
    const near = [...online.others.values()].filter(o => o.room !== player.room && !atHome(o.room) && !o.hidden);
    P.text(400, 440, near.length ? 'Jump to a friend:' : online.others.size ? '' : 'No friends here yet. Press ⏸ then 🌐 Friends!', '20px');
    near.forEach((o, i) => P.button(400 + (i - (near.length - 1) / 2) * 250, 495, `🌀 ${o.name}`, () => {
        P.close();
        if (sameHost() && o.id !== online.hostId) setSame(false);
        const room = ROOMS[o.room] && !atHome(o.room) ? o.room : 'crash', R = ROOMS[room];
        placeInRoom(room, Phaser.Math.Clamp(o.tx - R.x0 - 0.8, 0.6, R.w - 1), Phaser.Math.Clamp(o.ty - R.y0 + 0.5, 0.6, R.h - 1));
        safeT = 150; Sounds.beam(); lookAtRoom(scene, room); showGoal(); scene.cameras.main.fadeIn(300);
    }, { w: 236, color: 0xe0609f }));
}

// 🌐 Friends: start a game (a code and a link), or type a friend's code
function openFriends(scene, depth, code = '') {
    const P = openPanel(scene, '🌐 Play with friends', depth);
    let timer = null, typing = null;
    const bye = () => { if (timer) clearInterval(timer); if (typing) window.removeEventListener('keydown', typing, true); };
    P.onClose = bye;
    const again = c => { P.close(); openFriends(scene, depth, c); };
    P.text(400, 575, '💛 Only give your code to friends you know in real life', '16px').setColor('#ffd9ec');

    if (online.on && onlineSession) {
        P.text(400, 105, onlineSession.host ? 'Your code:' : "You are in your friend's game:", '20px');
        P.text(400, 160, onlineSession.code, '52px').setColor('#2e2b27').setBackgroundColor('#ffe066').setPadding(20, 6, 20, 6);
        const who = P.text(400, 225, '', '20px'), where = P.text(400, 285, '', '18px');
        where.setWordWrapWidth(700);
        let url = '';
        const copy = P.button(400, 365, '📋 Copy the link', () => {
            const done = ok => { if (P.open) copy.label.setText(ok ? '✅ Copied! Send it!' : 'Type the link above'); };
            if (url && navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(() => done(true), () => done(false)); else done(false);
        }, { w: 340, color: 0x4a90d9 });
        P.button(400, 440, '⬅ Back to the game', P.close, { w: 340 });
        P.button(400, 515, '🚪 Leave', () => leaveOnline(), { w: 340, color: 0xc0566a });
        const show = () => {
            if (!P.open) return;
            const names = [...online.others.values()].map(o => o.name);
            who.setText(online.problem || (names.length ? `With you: ${names.join(', ')}` : `Waiting for friends... (up to ${MAX_FRIENDS} players)`));
            api('info').then(d => {
                if (!P.open || !onlineSession) return;
                const base = d.tunnel || (/^(127\.|localhost)/.test(location.hostname) && d.ips.length ? `http://${d.ips[0]}:${d.port}` : location.origin), number = (/\/\/([\d.]+):8000$/.exec(base) || [])[1];
                url = `${base}/?join=${onlineSession.code}`;
                where.setText(`Friends open this link:\n${url}\n` + (number ? `🔢 This computer's number: ${number}\n` : '') + (d.tunnel ? '🌍 Friends in other houses can join!' : '🏠 Only for your house (grown-ups: make tunnel)'));
            }).catch(() => {});
        };
        show(); timer = setInterval(show, 2000);
        return;
    }
    const note = P.text(400, 515, '', '20px');
    const oops = e => { if (!P.open) return; if (e.code) note.setText('🔴 ' + e.message); else { const c = code; P.close(); openNumber(scene, depth, c); } };
    P.text(400, 105, 'Play your adventure together:', '20px');
    P.button(400, 165, '🚀 Start a game', () => { note.setText('Starting...'); hostGame().then(() => again(), oops); }, { w: 360, h: 72, fontSize: '26px' });
    P.text(400, 255, "Or type your friend's code:", '20px');
    const box = P.text(400, 315, '', '40px').setColor('#2e2b27').setBackgroundColor('#ffffff').setPadding(16, 8, 16, 8);
    const show = () => box.setText((code || '') + '_');
    const go = () => {
        const m = /^([A-Z]{4,6})-?(\d{4})$/.exec(code);
        if (!m) { note.setText('A code looks like MEOW-1234'); return; }
        note.setText('Joining...');
        joinGame(`${m[1]}-${m[2]}`).catch(oops);
    };
    box.setInteractive({ useHandCursor: true }).on('pointerdown', (p, lx, ly, e) => {        // tablets have no keys
        e.stopPropagation();
        if (!scene.sys.game.device.input.touch) return;
        const t = window.prompt('Code?', code);
        if (t !== null) { code = t.trim().toUpperCase().slice(0, 11); show(); }
    });
    P.text(400, 365, 'like MEOW-1234', '15px');
    P.button(400, 430, '🔑 Join!', go, { w: 360, h: 66, fontSize: '26px', color: 0x8a6ad6 });
    typing = e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Enter') go();
        else if (e.key === 'Backspace') code = code.slice(0, -1);
        else if (/^[a-z0-9-]$/i.test(e.key) && code.length < 11) code += e.key.toUpperCase();
        else return;
        e.preventDefault(); e.stopImmediatePropagation(); show();
    };
    window.addEventListener('keydown', typing, true);
    show();
}

// This page has no game server (the website, or an old copy on another computer;
// owner: "no game server for my sister"): go to the friend's computer instead.
// Only numbers of a home network, so a typed address never leads to the internet.
const homeNumber = t => { const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(t), n = m && m.slice(1).map(Number); return !!n && n.every(x => x < 256) && (n[0] === 10 || (n[0] === 192 && n[1] === 168) || (n[0] === 172 && n[1] > 15 && n[1] < 32)); };
const numberLink = (t, code) => `http://${t}:8000/${/^[A-Z]{4,6}-\d{4}$/.test(code) ? '?join=' + code : ''}`;
function openNumber(scene, depth, code) {
    const P = openPanel(scene, "🏠 Go to your friend's computer", depth);
    let num = store.get('friendNumber', '');
    P.text(400, 130, 'This page cannot play with friends by itself.\nYour friend presses ⏸ and 🌐 Friends, and starts a game.\nThen they tell you the computer number 🔢', '19px');
    const box = P.text(400, 245, '', '38px').setColor('#2e2b27').setBackgroundColor('#ffffff').setPadding(16, 8, 16, 8).setInteractive({ useHandCursor: true }), note = P.text(400, 300, 'Type it here, like 192.168.1.20', '17px');
    const show = () => box.setText(num + '_'), go = () => { if (!homeNumber(num)) { note.setText('🔴 That is not a computer number. It has 3 dots!'); return; } store.set('friendNumber', num); note.setText('Off we go!'); location.href = numberLink(num, code); };
    box.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); if (!scene.sys.game.device.input.touch) return; const t = window.prompt('Computer number?', num); if (t !== null) { num = t.replace(/[^\d.]/g, '').slice(0, 15); show(); } });
    P.button(400, 375, '🚀 Go there!', go, { w: 360, h: 70, fontSize: '26px' });
    P.button(400, 455, '⬅ Back', P.close, { w: 200, h: 48, color: 0x6a6a78 });
    P.text(400, 530, 'You both need the same Wi-Fi.\nYour friend keeps their computer on.', '17px');
    const typing = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Enter') go(); else if (e.key === 'Backspace') num = num.slice(0, -1); else if (/^[\d.]$/.test(e.key)) { if (num.length < 15) num += e.key; } else return; e.preventDefault(); e.stopImmediatePropagation(); show(); };
    window.addEventListener('keydown', typing, true); P.onClose = () => window.removeEventListener('keydown', typing, true); show();
}
