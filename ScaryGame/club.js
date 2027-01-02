// ===========================
// 🌐 PLAY WITH FRIENDS (up to 4, with a code): a team game in the house and the city
// ===========================
// Owner: "in beyond the limit can also be 4 players with the tunnel", "in beyond if you are with other players
// then there is no cody and suzy and you can choose your character even if you havent unlocked them", "type what to say".
// Not the story (that is made of talks for two detectives) but one big game for everybody: find CLUES clues in the
// house, the key in the basement, go outside, find the fuse, switch on the light tower. IT hunts all of you.
// It runs as a `bonus` (bonus.js) with bonus.club = true, so the story and its saves are never touched.
// The game's own server (devserver.py /mp/*) is the meeting place; friends in other houses: a grown-up runs `make tunnel`.
// - club.team = what everybody did together (the server adds it up, it only grows); club.seed = where things are hidden.
// - ONE game moves IT (clubBoss: the first player who is not paused); the others follow M.net. Each game looks itself
//   whether IT got YOU. Caught = back to the start after the BOO, nothing is lost.
// - safeWords hides phone numbers, e-mail and web addresses (again in devserver.py: keep both the same).

const CLUB_SYNC = 300, CLUES = 5, CLUB_MAX = 4, SAY_MAX = 80, CLUB_HOUSE = ['bedroom', 'hall', 'kitchen', 'library', 'nursery'];
const CLUB_QUICK = ['Come here!', 'Follow me!', 'Help!', 'Hide!', 'IT is here!', 'Well done!', 'Ha ha ha!', 'Run!', 'Bye bye!'];
const club = { on: false, session: null, id: 'p' + Math.random().toString(36).slice(2, 11), others: new Map(), order: [], busy: false, said: '', saidAt: 0, team: null, seed: 0, safe: 0, fails: 0, problem: '', panel: false, hide: null, ui: null };
const clubKey = SAVE_PREFIX + 'club';
try { club.session = JSON.parse(sessionStorage.getItem(clubKey)); } catch (e) { /* ignore */ }

const clubOn = () => !!(bonus && bonus.club);
const clubNum = (v, d = 0) => Number.isFinite(Number(v)) ? Number(v) : d;
const clubChars = () => PLAY_AS.map(([n]) => n).filter(n => n !== PLAYER_NAME && n !== PARTNER_NAME);
const clubAway = () => !clubOn() || titleOpen || gamePaused || runOver || document.hidden;
const clubHidden = () => !!player.hidden && !player.sawHide;
function safeWords(t) {
    return String(t).replace(/\S+@\S+/g, '***').replace(/(https?:\/\/|www\.)\S+/gi, '***').replace(/\b\S+\.(com|net|org|co|uk|io|tv|gg|me|app)\b\S*/gi, '***').replace(/\d(?:[\s().+-]*\d){5,}/g, '***').trim().slice(0, 140);
}
function clubSave(s) { club.session = s; try { if (s) sessionStorage.setItem(clubKey, JSON.stringify(s)); else sessionStorage.removeItem(clubKey); } catch (e) { /* ignore */ } }
function clubApi(what, body) {
    return fetch('mp/' + what, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(8000) })
        .then(r => r.json().catch(() => ({})).then(d => { if (!r.ok) { const e = new Error(d.error || 'No game server'); e.code = d.error ? r.status : 0; throw e; } return d; }));
}

// ---- Start, join, leave ----
function clubHost() {
    const S = club.session && club.session.host ? club.session : null, key = S ? S.key : Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
    return clubApi('host', { id: club.id, key, code: S ? S.code : '' }).then(d => { clubSave({ ...S, code: d.code, key, host: true, round: d.round }); club.on = true; club.seed = d.seed; club.fails = 0; club.problem = ''; });
}
function clubJoin(code) { return clubApi('peek', { code }).then(d => { clubSave({ code, host: false, round: d.round, me: club.session && club.session.me }); club.on = true; club.seed = d.seed; club.fails = 0; club.problem = ''; }); }
function clubLeave() { if (club.session) clubApi('leave', { id: club.id, code: club.session.code }).catch(() => {}); clubSave(null); club.on = false; setTimeout(() => { location.href = location.pathname; }, 200); }

// Everybody gets the same game from the same seed
function clubPlay(scene) {
    if (titleOpen) closeTitle();
    if (gamePaused) togglePause(scene);
    if (!friendSkin) friendSkin = clubChars()[Math.floor(Math.random() * clubChars().length)];
    resetStory(scene);
    phase = 'bonus'; partner.here = false; partner.sprite.setVisible(false); doll.g.setVisible(false);
    spots.forEach(S => { S.searched = S.hasKey = S.hasFrontKey = S.hasFuse = S.hasExit = false; });
    const rnd = new Phaser.Math.RandomDataGenerator([String(club.seed)]), search = rooms => spots.filter(S => S.kind === 'search' && rooms.includes(S.room));
    club.clueAt = CLUB_HOUSE.map(r => rnd.pick(search([r]))); club.keyAt = rnd.pick(search(['basement'])); club.fuseAt = rnd.pick(search(['street', 'square', 'alley', 'hospital']));
    club.team = { looked: [], key: false, fuse: false, light: false }; club.safe = 60 * 5; club.won = false;
    Object.assign(monster, { room: null, state: 'away', timer: 60 * 20, path: [], net: null, lost: 0, shy: 0 });
    bonus = { n: 0, club: true, noHaunt: true, t: 0, step: 0, night: 0.5, torch: false, quiet: false, items: [], hintT: 0, hud: clubHud, shut: clubShut, label: clubLabel, use: S => clubUse(scene, S), run: () => {} };
    clubStart(scene); clubGoal();
    caption(`You are ${skinNow()}! Find the clues together. And watch out for IT!`, 300);
}
function clubStart(scene, city = false) {
    const i = Math.max(0, club.order.indexOf(club.id)) % CLUB_MAX;
    appearIn(scene, city ? 'street' : 'hall', ...(city ? [[3.5, 1.5], [4.5, 2.5], [5.5, 2.5], [6.5, 1.5]] : [[7.5, 1.5], [6.5, 2.5], [7.5, 2.5], [6.5, 1.5]])[i], 500);
    club.safe = Math.max(club.safe, 60 * 4); clubGoal();
}
const clubClues = () => club.clueAt.filter(S => club.team.looked.includes(spots.indexOf(S))).length;
const clubHud = () => club.team.fuse ? '🔌 1/1' : club.team.key ? '🗝️' : `🔎 ${clubClues()}/${CLUES}`;
const clubHudOld = updateHud; updateHud = () => { if (clubOn()) hud.setText(`👥 ${club.others.size + 1}   ${clubHud()}`); else clubHudOld(); };
function clubGoal() { const T = club.team, n = CLUES - clubClues(); goal(T.light ? '' : n ? `🔎 Find ${n} more clue${n > 1 ? 's' : ''} in the house` : !T.key ? '🗝️ Find the front door key in the Basement' : !T.fuse ? '🔌 Go outside and find a fuse for the light tower' : '💡 Switch on the light tower in the Square'); updateHud(); }
const clubShut = to => to === 'basement' && clubClues() < CLUES ? 'The basement is locked. Find all the clues first!' : null;
function clubLabel(S) {
    if (player.hidden) return '👣 Come out';
    return { hide: '🙈 Hide', search: '🔍 Search', exit: '🚪 Go outside', house: '🚪 Go inside', power: '💡 Light tower' }[S.kind] || null;
}
function clubUse(scene, S) {
    const T = club.team;
    if (S.kind === 'hide') hideIn(S);
    else if (S.kind === 'search') { if (S.searched) caption('Somebody has already looked in there.'); else { player.search = { spot: S, t: 0 }; Sounds.creak(0.12); } }
    else if (S.kind === 'exit') { if (!T.key) { Sounds.knock(1); caption('The front door is locked. The key must be in the Basement.'); } else { Sounds.creak(0.3); clubStart(scene, true); } }
    else if (S.kind === 'house') { Sounds.creak(0.3); clubStart(scene); }
    else if (S.kind === 'power') { if (!T.fuse) { Sounds.knock(1); caption('The big light is broken. It needs a fuse!'); } else { clubMerge(scene, { light: true }); clubSync(scene); } }
}
const clubFinish = finishSearch; finishSearch = (scene, S) => { if (!clubOn()) { clubFinish(scene, S); return; } clubMerge(scene, { looked: [spots.indexOf(S)] }, null, true); if (![...club.clueAt, club.keyAt, club.fuseAt].includes(S)) caption(['Nothing here...', 'Only dust.', 'Empty.'][Math.floor(Math.random() * 3)], 100); };

// What somebody did: make it so here too. who = the friend, null = me
function clubMerge(scene, N) {
    const T = club.team; if (!T || !N) return;
    for (const i of Array.isArray(N.looked) ? N.looked : []) {
        const S = spots[i]; if (!S || S.kind !== 'search' || T.looked.includes(i)) continue;
        T.looked.push(i); S.searched = true;
        if (club.clueAt.includes(S)) { Sounds.keyFound(); clubNews(scene, clubClues() < CLUES ? `🔎 Clue ${clubClues()} of ${CLUES}! It was in the ${ROOMS[S.room].name}` : '🔎 All the clues! The Basement is open now!'); }
        if (S === club.keyAt) { T.key = true; Sounds.keyFound(); clubNews(scene, '🗝️ The front door key! Now everybody can go outside!'); }
        if (S === club.fuseAt) { T.fuse = true; Sounds.keyFound(); clubNews(scene, '🔌 The fuse! Quick, to the light tower in the Square!'); }
    }
    if (N.light && !T.light) { T.light = true; clubWin(scene); }
    clubGoal();
}
function clubWin(scene) {
    if (club.won) return; club.won = true;
    bonus.night = 0.05; towerLit = true; runOver = true; player.search = null; useBtn.setVisible(false); monster.room = null; monster.sprite.setVisible(false); monster.eyes.clear(); Sounds.cheer();
    endBits.forEach(b => b.destroy()); endBits = [];
    const host = club.session && club.session.host;
    endScreen(scene, 'YOU ALL DID IT!', '#ffd76a', `The big light is on, and IT ran home.\n${[skinNow(), ...[...club.others.values()].map(o => o.name)].join(', ')}`, host ? '🔁 Play again!' : '🚪 Leave', () => host ? clubHost().then(() => clubPlay(scene), () => {}) : clubLeave());
    endBits.push(host ? bigButton(scene, 400, 490, '🚪 Leave', clubLeave, { depth: 4501, w: 280, color: 0x6a6a78 }) : scene.add.text(400, 490, 'Stay here to play again with your friends', { fontSize: '17px', color: '#d6cfe4' }).setOrigin(0.5).setScrollFactor(0).setDepth(4501));
}
function clubNews(scene, text) {
    if (club.news && club.news.active) club.news.destroy();
    const t = club.news = scene.add.text(400, 84, text, { fontSize: '18px', color: '#fff', fontStyle: 'bold', backgroundColor: '#5a2a7aee', padding: { x: 12, y: 7 } }).setOrigin(0.5).setScrollFactor(0).setDepth(1501);
    scene.tweens.add({ targets: t, alpha: 0, delay: 3200, duration: 500, onComplete: () => t.destroy() });
}

// ---- IT hunts everybody ----
const clubBoss = () => { for (const id of club.order) { if (id === club.id) return true; const o = club.others.get(id); if (o && !o.away) return false; } return true; };
const clubIt0 = updateMonster; updateMonster = scene => { if (clubOn()) clubIt(scene); else clubIt0(scene); };
function clubPrey() { return [{ me: true, id: club.id, room: player.room, gx: player.gx, gy: player.gy, ok: !clubHidden() && club.safe <= 0 }, ...[...club.others.values()].filter(o => !o.away).map(o => ({ id: o.id, room: o.room, gx: o.tx, gy: o.ty, ok: !o.hidden && !o.safe }))]; }
function clubIt(scene) {
    const M = monster; let moved = null; if (club.safe > 0) club.safe--;
    if (club.team.light) { M.room = null; M.sprite.setVisible(false); M.eyes.clear(); return; }
    if (clubBoss()) moved = clubBrain(M);
    else if (M.net) {
        const N = M.net; if (N.room !== M.room) Object.assign(M, { room: N.room, gx: N.gx, gy: N.gy }); const dx = N.gx - M.gx, dy = N.gy - M.gy;
        if (N.state === 'notice' && M.state !== 'notice' && M.room === player.room) { Sounds.shriek(); caption('It saw you! Run!', 90); }
        M.state = N.state; M.gx += dx * 0.13; M.gy += dy * 0.13; M.path = []; if (Math.hypot(dx, dy) > 0.05) moved = { dx, dy };
    }
    M.walkT++; M.eyes.clear();
    const s = M.sprite, here = !!M.room && M.room === player.room; s.setVisible(here); if (!M.room) return;
    if (moved) faceTowards(s, moved.dx, moved.dy);
    s.setFrame(moved ? 1 + Math.floor(M.walkT / 11) % 2 : 0); placeSprite(M);
    const near = monsterDistance(); if (near <= 1 && --M.beat <= 0) { Sounds.heartbeat(near ? 0.12 : 0.25); M.beat = near ? 75 : 50; }
    if (!here) return; drawItEyes(M, M.state === 'chase');
    if (M.state === 'chase' && !clubHidden() && club.safe <= 0 && canPlay() && Math.hypot(M.gx - player.gx, M.gy - player.gy) < 0.65) caught(scene);
}
function clubBrain(M) {
    const all = clubPrey(), prey = all.filter(p => p.ok), zone = r => zoneOf(r), near = p => p.room === M.room ? Math.hypot(p.gx - M.gx, p.gy - M.gy) : 20 + roomRoute(M.room, p.room).length * 20;
    if (M.state === 'away' || !M.room) {
        if (--M.timer > 0) return null; const p = prey[Math.floor(Math.random() * prey.length)]; if (!p) { M.timer = 60; return null; }
        const far = Object.keys(ROOMS).filter(k => !isAlone(k) && zone(k) === zone(p.room)).sort((a, b) => roomRoute(b, p.room).length - roomRoute(a, p.room).length)[0];
        Object.assign(M, arrivalSpot(Object.keys(ROOMS[far].links)[0], far), { room: far, state: 'idle', timer: 90, path: [], empty: 0, shy: 0 }); Sounds.creak(0.2); caption('Someone is playing hide and seek...', 140); return null;
    }
    M.empty = all.some(p => zone(p.room) === zone(M.room)) ? 0 : (M.empty || 0) + 1;              // you are all outside: it comes after you
    if (M.empty > 60 * 8) { Object.assign(M, { room: null, state: 'away', timer: 60 * 6, path: [] }); return null; }
    const close = prey.filter(p => zone(p.room) === zone(M.room)).sort((a, b) => near(a) - near(b)), T = close[0], R = ROOMS[M.room];
    const through = next => { const L = R.links[next]; if (!L) return false; if (M.next !== next || !M.path.length) { M.next = next; M.path = findPath(M, (x, y) => x === L.x && y === L.y) || []; } return Math.floor(M.gx) === R.x0 + L.x && Math.floor(M.gy) === R.y0 + L.y; };
    const enter = next => { Object.assign(M, arrivalSpot(M.room, next), { room: next, path: [], next: null }); if (next === player.room) Sounds.creak(0.3); };
    if (M.shy > 0) M.shy--;
    if (M.state === 'notice') { if (--M.timer <= 0) { M.state = 'chase'; M.lost = 0; M.path = []; } return null; }
    if (M.state === 'chase') {
        M.lost = T && T.room === M.room ? 0 : M.lost + 1; if (!T || M.lost > 60 * 7) { Object.assign(M, { state: 'idle', timer: 90, path: [], next: null, shy: 60 * 6 }); return null; }
        if (T.room === M.room) { M.next = null; if (M.walkT % 10 === 0 || !M.path.length) M.path = findPath(M, (x, y) => x === Math.floor(T.gx - R.x0) && y === Math.floor(T.gy - R.y0)) || []; if (M.path.length <= 1) M.path = [{ x: T.gx, y: T.gy }]; return stepPath(M, ultra() ? 0.05 : 0.044); }
        const next = roomRoute(M.room, T.room)[0], there = through(next), m = stepPath(M, ultra() ? 0.05 : 0.044); if (there) enter(next); return m;
    }
    if (!M.shy && T && T.room === M.room) { Object.assign(M, { state: 'notice', timer: 80, path: [], next: null }); if (M.room === player.room) { Sounds.shriek(); caption('It saw you! Run!', 90); } return null; }
    if (M.state === 'idle') { if (--M.timer > 0) return null; const links = Object.keys(R.links).filter(k => !isAlone(k)), way = T && T.room !== M.room && !M.shy && Math.random() < 0.6 ? roomRoute(M.room, T.room)[0] : null; M.go = way || links[Math.floor(Math.random() * links.length)]; M.state = 'walk'; M.next = null; M.path = []; }
    const there = through(M.go), m = stepPath(M, 0.034); if (there) { enter(M.go); M.state = 'idle'; M.timer = 90 + Math.floor(Math.random() * 120); } return m;
}
const clubCaught = caught; caught = scene => {
    if (!clubOn()) { clubCaught(scene); return; } if (runOver) return;
    runOver = true; stopSpeech(); player.search = null; player.path = []; useBtn.setVisible(false); const city = zoneOf(player.room) === 'city';
    jumpScare(scene, () => { if (club.won || !clubOn()) return; runOver = false; clubStart(scene, city); caption('Boo! IT found you. Back to the start!', 200); });
};

// ---- The server ----
function clubSync(scene) {
    if (!club.on || club.busy || !club.session) return;
    const S = club.session, M = monster, playing = clubOn(), team = playing ? club.team : {}; club.busy = true;
    clubApi('sync', { id: club.id, code: S.code, key: S.key, round: playing ? S.round : 0, name: friendSkin || '?', room: player.room, gx: player.gx, gy: player.gy, frame: Number(player.sprite.frame.name) || 0, face: player.sprite.flipX ? -1 : 1,
        hidden: clubHidden(), gone: !!player.hidden, safe: club.safe > 0, away: clubAway(), say: club.said, sayAt: club.saidAt, team, it: playing && clubBoss() && !clubAway() ? { room: M.room, gx: M.gx, gy: M.gy, state: M.state } : null
    }).then(d => {
        if (club.session !== S || !club.on) return; club.fails = 0; club.problem = '';
        club.order = d.order; clubFriends(scene, d.players);
        if (d.round !== S.round) { clubSave({ ...S, round: d.round }); club.seed = d.seed; if (playing && !S.host) clubPlay(scene); return; }
        if (!playing || clubOn() !== playing) return; clubMerge(scene, d.team);
        if (!clubBoss()) { const I = d.players.find(p => p.id === club.order.find(id => club.others.get(id) && !club.others.get(id).away)), N = I && I.it; if (N) M.net = { room: ROOMS[N.room] ? N.room : null, gx: clubNum(N.gx), gy: clubNum(N.gy), state: ['away', 'idle', 'walk', 'notice', 'chase'].includes(N.state) ? N.state : 'idle' }; }
    }).catch(e => {
        if (club.session !== S || !club.on) return; club.fails++;
        if (e.code === 404 && S.host) { clubHost().catch(() => {}); return; }        // the server was started again: the same code
        club.problem = e.code === 403 ? 'That game is full!' : e.code === 404 ? 'That game is over!' : 'Looking for the game server...'; if (!S.host && (e.code === 403 || e.code === 404) && club.fails > 30) clubLeave();
    }).finally(() => { club.busy = false; });
}
function clubFriends(scene, list) {
    const seen = new Set();
    for (const p of (Array.isArray(list) ? list : []).slice(0, CLUB_MAX - 1)) {
        const id = String(p.id); if (!/^[a-z0-9]{1,40}$/i.test(id)) continue; seen.add(id);
        let o = club.others.get(id); const who = clubChars().includes(p.name) ? p.name : null, room = ROOMS[p.room] ? p.room : 'hall';
        if (!o) { o = { id, gx: clubNum(p.gx), gy: clubNum(p.gy), sayAt: p.sayAt, look: '' }; o.sprite = scene.add.sprite(0, 0, 'mummyTex', 0).setOrigin(0.5, 0.95).setVisible(false); o.tag = scene.add.text(0, 0, '', { fontSize: '13px', color: '#fff', fontStyle: 'bold', backgroundColor: '#5a2a7acc', padding: { x: 5, y: 2 } }).setOrigin(0.5, 1).setDepth(1440).setVisible(false); club.others.set(id, o); clubNews(scene, '🌐 A friend is here!'); Sounds.cheer(); }
        if (who && o.look !== who + veryScary) { o.look = who + veryScary; const [k, z] = skinTex(scene, who); o.sprite.setTexture(k, 0).setScale(z); const v = skinMask(who)[0].v; o.voice = { v: v[0], rate: v[1] }; }
        if (o.room !== room) { o.gx = clubNum(p.gx); o.gy = clubNum(p.gy); }
        Object.assign(o, { name: who || '...', room, tx: clubNum(p.gx), ty: clubNum(p.gy), frame: clubNum(p.frame), face: p.face < 0 ? -1 : 1, hidden: !!p.hidden, gone: !!p.gone, safe: !!p.safe, away: !!p.away || !who });
        if (p.sayAt !== o.sayAt) { o.sayAt = p.sayAt; const t = safeWords(p.say); if (t && clubOn()) { if (room === player.room && o.sprite.visible) say(o, t, 4000 + 60 * t.length); else clubNews(scene, `💬 ${o.name}: ${t}`); } }
    }
    for (const [id, o] of club.others) if (!seen.has(id)) { clubNews(scene, `🌐 ${o.name} left`); if (o.bubble) o.bubble.destroy(); o.sprite.destroy(); o.tag.destroy(); club.others.delete(id); }
    if (clubOn()) updateHud();
}

// ---- Every frame: draw the friends ----
const clubBonus = updateBonus; updateBonus = scene => { clubBonus(scene); clubDraw(scene); };
function clubDraw(scene) {
    const U = club.ui, on = clubOn(); if (!U) return; U.chat.setVisible(on); U.status.setVisible(on);
    if (on) U.status.setText(`🌐 ${club.problem || `${club.session ? club.session.code : ''}   ${club.others.size + 1} player${club.others.size ? 's' : ''}`}`);
    for (const o of club.others.values()) {
        const here = on && o.room === player.room && !o.gone && !o.away, s = o.sprite; s.setVisible(here); o.tag.setVisible(here);
        const go = Math.hypot(o.tx - o.gx, o.ty - o.gy); o.gx += (o.tx - o.gx) * 0.13; o.gy += (o.ty - o.gy) * 0.13; updateBubble(o); if (!here) continue;
        s.setFrame(go > 0.06 ? (Math.floor(scene.time.now / 130) % 2 ? FRAME.WALK_A : FRAME.WALK_B) : FRAME.STAND).setFlipX(o.face < 0); placeSprite(o); o.tag.setText(o.name).setPosition(s.x, s.y - s.displayHeight - 2); if (o.bubble) o.bubble.y -= 20;
    }
}

// ---- Menus ----
function clubPanel(scene, title, D = 5400) {
    const bits = [], P = { open: true, onClose: null }, put = (o, d = 1) => { o.setScrollFactor(0).setDepth(D + d); bits.push(o); return o; };
    const dim = dimScreen(scene, D, 0.94); dim.on('pointerdown', (p, x, y, e) => e.stopPropagation()); bits.push(dim); club.panel = true; player.path = []; player.holding = 0;
    P.text = (x, y, s, size = '20px', col = '#eae4d8') => put(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center' }).setOrigin(0.5), 2);
    P.button = (x, y, s, f, o = {}) => { const b = bigButton(scene, x, y, s, f, { ...o, depth: D + 2 }); bits.push(b); return b; };
    P.close = () => { if (!P.open) return; P.open = false; club.panel = false; bits.forEach(b => b.destroy()); if (P.onClose) P.onClose(); };
    P.text(400, 42, title, '30px', '#ffd76a'); P.button(752, 42, '✖', P.close, { w: 60, h: 52, color: 0xc0566a }); return P;
}
// A line to type in (tablets have no keys: they get a question box)
function clubTyping(scene, P, box, O) {
    let words = O.start || ''; const show = () => { if (P.open) box.setText(words ? words.slice(-40) + '_' : O.empty); }, set = t => { words = O.fix(t); show(); };
    box.setColor('#2e2b27').setBackgroundColor('#ffffff').setInteractive({ useHandCursor: true }).on('pointerdown', (p, x, y, e) => { e.stopPropagation(); if (!scene.sys.game.device.input.touch) return; const t = window.prompt(O.ask, words); if (t !== null) set(t); });
    const keyDown = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Enter') O.done(words); else if (e.key === 'Escape') P.close(); else if (e.key === 'Backspace') set([...words].slice(0, -1).join('')); else if ([...e.key].length === 1) set(words + e.key); else return; e.preventDefault(); e.stopImmediatePropagation(); };
    window.addEventListener('keydown', keyDown, true); const was = P.onClose; P.onClose = () => { window.removeEventListener('keydown', keyDown, true); if (was) was(); }; show(); return () => O.done(words);
}
function clubSay(text) { const t = safeWords(text); if (!t) return; club.said = t; club.saidAt = Date.now(); say(player, t, 4000 + 60 * t.length); }
function clubChat(scene) {
    const P = clubPanel(scene, '💬 Say something!'), box = P.text(340, 120, '').setPadding(12, 12, 12, 12).setFixedSize(540, 48).setAlign('left');
    const send = clubTyping(scene, P, box, { empty: 'Type here...', ask: 'What do you want to say?', fix: t => t.slice(0, SAY_MAX), done: t => { if (!safeWords(t)) return; P.close(); clubSay(t); } });
    P.button(700, 120, 'Say it!', send, { w: 150, h: 50 });
    CLUB_QUICK.forEach((q, i) => P.button(150 + (i % 3) * 250, 210 + Math.floor(i / 3) * 74, q, () => { P.close(); clubSay(q); }, { w: 236, h: 62, fontSize: '19px', color: [0x2f6a5a, 0x3a4a6a, 0x5a2a7a][Math.floor(i / 3)] }));
    const list = [...club.others.values()]; P.text(400, 440, list.length ? 'Go to a friend:' : 'No friends here yet. Press ⏸ then 🌐 Friends!');
    list.forEach((o, i) => P.button(400 + (i - (list.length - 1) / 2) * 250, 505, `🌀 ${o.name}\n${ROOMS[o.room].name}`, () => { P.close(); if (!canPlay() || o.away || zoneOf(o.room) === 'city' && !club.team.key || o.room === 'basement' && clubClues() < CLUES) return; const R = ROOMS[o.room], L = Object.keys(R.links)[0]; if (!L) return; const a = arrivalSpot(L, o.room); appearIn(scene, o.room, a.gx - R.x0, a.gy - R.y0, 300); club.safe = Math.max(club.safe, 120); }, { w: 236, h: 72, fontSize: '18px', color: 0x7a2432 }));
}
function clubMenu(scene, code = '') {
    const P = clubPanel(scene, '🌐 Play with friends'); P.text(400, 578, '💛 Only give your code to friends you know in real life', '16px', '#ffd9ec');
    if (club.on && club.session) {
        const S = club.session; P.text(400, 90, S.host ? 'Your code:' : 'You are in this game:'); P.text(400, 142, S.code, '46px', '#2e2b27').setBackgroundColor('#ffe066').setPadding(20, 6, 20, 6);
        const who = P.text(400, 200, ''), where = P.text(400, 258, '', '17px').setWordWrapWidth(720); let url = '';
        const copy = P.button(220, 330, '📋 Copy the link', () => { const done = ok => { if (P.open) copy.label.setText(ok ? '✅ Copied!' : 'Type the link'); }; if (url && navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(() => done(true), () => done(false)); else done(false); }, { w: 330, color: 0x3a4a6a });
        const me = P.button(580, 330, `🎭 ${friendSkin || 'Choose'}`, () => { P.close(); skinGrid(scene, () => clubMenu(scene), n => { friendSkin = n; clubSave({ ...club.session, me: n }); }); }, { w: 330, color: 0x8a5a1e });
        P.button(400, 415, clubOn() ? '⬅ Back to the game' : '▶ Play!', () => { P.close(); if (clubOn()) { if (gamePaused) togglePause(scene); } else clubPlay(scene); }, { w: 420, h: 72, fontSize: '26px', color: 0x7a2432 });
        P.button(400, 505, '🚪 Leave', clubLeave, { w: 300, color: 0x6a6a78 });
        const show = () => { if (!P.open) return; const n = [...club.others.values()].map(o => o.name); who.setText(club.problem || (n.length ? `With you: ${n.join(', ')}` : `Waiting for friends... (up to ${CLUB_MAX} players)`)); clubApi('info').then(d => { if (!P.open || !club.session) return; const base = d.tunnel || (/^(127\.|localhost)/.test(location.hostname) && d.ips.length ? `http://${d.ips[0]}:${d.port}` : location.origin); url = `${base}/?join=${club.session.code}`; where.setText(`Friends open this link:\n${url}\n${d.tunnel ? '🌍 Friends in other houses can join!' : '🏠 Only for your house. Other houses: ask a grown-up (make tunnel)'}`); }).catch(() => {}); };
        show(); const timer = setInterval(show, 2000); P.onClose = () => clearInterval(timer); return;
    }
    const note = P.text(400, 525, ''), oops = e => { if (P.open) note.setText('🔴 ' + (e.code ? e.message : 'The game server is old or off. Ask a grown-up: make localserve')); }, ready = () => { if (!P.open) return; P.close(); skinGrid(scene, () => clubMenu(scene), n => { friendSkin = n; clubSave({ ...club.session, me: n }); }); };
    P.text(400, 105, 'Hide from IT together, up to 4 players:'); P.button(400, 170, '👻 Start a game', () => { note.setText('Starting...'); clubHost().then(ready, oops); }, { w: 360, h: 72, fontSize: '26px', color: 0x7a2432 });
    P.text(400, 260, "Or type your friend's code:"); const box = P.text(400, 320, '', '40px').setPadding(16, 8, 16, 8); P.text(400, 372, 'like MOON-1234', '15px');
    const go = clubTyping(scene, P, box, { start: code, empty: '_', ask: 'Code?', fix: t => t.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 11), done: t => { const m = /^([A-Z]{4,6})-?(\d{4})$/.exec(t); if (!m) { note.setText('A code looks like MOON-1234'); return; } note.setText('Joining...'); clubJoin(`${m[1]}-${m[2]}`).then(ready, oops); } });
    P.button(400, 440, '🔑 Join!', go, { w: 360, h: 66, fontSize: '26px', color: 0x5a2a7a });
}
const clubTitle = openTitle; openTitle = scene => { clubTitle(scene); titleBits.push(bigButton(scene, 400, 168, '🌐 Play with friends', () => clubMenu(scene), { depth: 5001, w: 300, h: 50, color: 0x2a5a8a })); };
const clubPause = togglePause; togglePause = scene => { if (club.panel) return; clubPause(scene); if (gamePaused && clubOn()) pauseBits.push(bigButton(scene, 400, 455, '🌐 Friends', () => clubMenu(scene), { depth: 4001, color: 0x2a5a8a })); };
const clubCreate = createPause; createPause = scene => {
    clubCreate(scene); club.ui = { chat: iconButton(scene, 770, 84, '💬', () => { if (canPlay() && clubOn()) clubChat(scene); }).setVisible(false), status: scene.add.text(400, 594, '', { fontSize: '14px', color: '#fff', fontStyle: 'bold', backgroundColor: '#5a2a7add', padding: { x: 8, y: 3 } }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(1500).setVisible(false) };
    setInterval(() => clubSync(scene), CLUB_SYNC);              // not in update(): that stops when the tab is hidden
    const S = club.session, m = /[?&]join=([A-Za-z]{4,6}-\d{4})\b/.exec(location.search);
    if (S && S.me && clubChars().includes(S.me)) friendSkin = S.me;
    if (S) (S.host ? clubHost() : clubJoin(S.code)).then(() => setTimeout(() => clubMenu(scene), 0), () => clubSave(null));          // the page was loaded again
    else if (m) setTimeout(() => clubMenu(scene, m[1].toUpperCase()), 0);
};
