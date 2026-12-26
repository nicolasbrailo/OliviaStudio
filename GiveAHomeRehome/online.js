// ===========================
// ONLINE: PLAY WITH FRIENDS
// ===========================
// Owner asked for "servers to play online with other people", then a
// lifeguard beach and a police station where you "invite friends to help
// you" (the owner is nine: keep it simple). The game's own server
// (devserver.py, `make localserve`) is the server.
// - 🌐 Servers (pause menu or title screen): start a game (🏖️ Lifeguard
//   Beach, 🚓 Police Station or 🏡 Just hang out) → you get an invite code
//   like PAWS-42 and a link (…/?join=PAWS-42). Friends open the link, or
//   press 🔑 Join and type the code. Only people with the code see you.
// - The address in the link: the internet tunnel's if `make tunnel` is
//   running (tools/tunnel.sh writes .tunnel-url; friends anywhere), else this
//   computer's Wi-Fi address (friends in the same house/Wi-Fi).
// - Every ~0.4 s each game sends its keeper (name, looks, room, position,
//   frame, last line said) to /mp/sync and gets the others back; they're
//   drawn in the room you're watching ('mp_<id>' textures, 🌐 name tags,
//   bubbles). The host also sends its lifeguard/police world (jobs.js
//   `dutyWorld`): friends see the same swimmers and robbers; when a friend
//   helps, /mp/action tells the host's game (`dutyAction`).

let online = null;   // { on, code, host, kind, id, others: Map, busy, last, said, saidAt, error, count, wantDuty }
(function initOnline() {
    // A new player id on every load: a duplicated tab copied sessionStorage, so two
    // tabs had the same id and never saw each other (owner: "typed the code, didn't work").
    // A reload leaves the game anyway.
    const id = 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
    online = { on: false, code: null, host: false, kind: null, id, others: new Map(), busy: false, last: 0, said: '', saidAt: 0, error: null, count: 0, scene: null };
    // Opened from an invite link: join that game
    // (straight into the game, no title screen; kept through a ✨ New Game reload)
    const m = /[?&]join=([A-Za-z]+-\d+)/.exec(location.search);
    let code = m ? m[1].toUpperCase() : null;
    try { code = code || sessionStorage.getItem('gahrJoin'); sessionStorage.removeItem('gahrJoin'); } catch (e) { /* ignore */ }
    if (code) {
        online.on = true; online.code = code;
        if (m) history.replaceState(null, '', location.pathname);
        if (typeof titleOpen !== 'undefined') titleOpen = false;
    }
})();

const ONLINE_KINDS = {
    lifeguard: ['🏖️', 'Lifeguard Beach', '#d8443a'],
    police: ['🚓', 'Police Station', '#2a4a8a'],
    firefighter: ['🚒', 'Fire Station', '#c8401a'],
    doctor: ['🏥', 'Hospital', '#2a8a9a'],
    free: ['🏡', 'Just hang out', '#3a9a5a']
};

function onlineSaid(text) { if (online) { online.said = String(text || ''); online.saidAt = Date.now(); } }
function postJSON(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(r => r.json().catch(() => ({ error: 'no game server here' })).then(d => { if (!r.ok) throw new Error(d.error || 'no game server here'); return d; }));
}

function hostGame(kind, then) {
    postJSON('/mp/host', { id: online.id, kind }).then(d => {
        leaveOnline(true);
        Object.assign(online, { on: true, code: d.code, host: true, kind, error: null, wantDuty: kind !== 'free' ? kind : null, myCode: d.code });
        if (then) then();
    }).catch(e => { online.error = e.message; if (then) then(); });
}
function joinGame(code) {
    leaveOnline(true);
    Object.assign(online, { on: true, code: code.toUpperCase(), host: false, kind: null, error: null });
}
function leaveOnline(quiet) {
    if (online.on && online.code) postJSON('/mp/leave', { id: online.id, code: online.code }).catch(() => {});
    for (const o of online.others.values()) removeOnlinePlayer(o);
    online.others.clear();
    const was = online.on;
    Object.assign(online, { on: false, code: null, host: false, kind: null, count: 0, wantDuty: null });
    if (was && !quiet && typeof duty !== 'undefined' && duty && online.scene) endDuty(online.scene);
}
// (pause.js / title.js call this one)
function setOnline(on) { if (!on) leaveOnline(); }
function onlineAction(a) { if (online.on && online.code) postJSON('/mp/action', { id: online.id, code: online.code, action: a }).catch(() => {}); }
function fetchServerInfo() {
    return fetch('/mp/info', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('no server'); return r.json(); });
}
function inviteLink(info) {
    const base = info && info.tunnel ? info.tunnel : info && info.ips && info.ips.length ? `http://${info.ips[0]}:${info.port}` : location.origin;
    return `${base}/?join=${online.code}`;
}

function updateOnline(scene) {
    if (!online) return;
    online.scene = scene;
    if (!online.status) {
        online.status = scene.add.text(310, 590, '', { fontSize: '10px', color: '#ffffff', backgroundColor: '#3a7ad8cc', padding: { x: 4, y: 2 } })
            .setOrigin(0, 1).setScrollFactor(0).setDepth(1001).setVisible(false);
    }
    online.status.setVisible(online.on && !keeperEditor).setText(online.error ? '🌐 ' + online.error
        : `🌐 ${online.code || ''} · ${online.count + 1} player${online.count ? 's' : ''}`);
    const ready = keeper && keeperDesign && !(typeof titleOpen !== 'undefined' && titleOpen) && !keeperEditor && !(typeof gamePaused !== 'undefined' && gamePaused);
    if (online.wantDuty && ready && typeof startDuty === 'function') { startDuty(scene, online.wantDuty, true); online.wantDuty = null; }
    if (!online.on || !online.code) return;
    const now = Date.now();
    if (!online.busy && now - online.last > 400) {
        online.busy = true; online.last = now;
        // Sent even before you've designed your person (a new computer opening the
        // invite link): the others then see "A friend" joined straight away
        // (owner: stuck on "Waiting for friends…" with a friend on another computer)
        const k = keeper, here = !!(k && keeperDesign);
        const me = { id: online.id, code: online.code, name: (keeperDesign && keeperDesign.name) || 'A friend', design: keeperDesign || null,
            room: here && k.sprite.visible ? k.room : '',
            gx: here ? k.gx : 0, gy: here ? k.gy : 0, frame: here ? Number(k.sprite.frame && k.sprite.frame.name) || 0 : 0, face: here && k.sprite.flipX ? -1 : 1,
            say: online.said, sayAt: online.saidAt, lie: typeof guestBedOf === 'function' ? guestBedOf() + 1 : 0 };      // lie: 1-3 = asleep in a guest bed (visit.js)
        if (online.host) me.world = online.kind === 'free' ? (typeof homeWorld === 'function' ? homeWorld() : null) : (typeof dutyWorld === 'function' ? dutyWorld() : null);
        const code = online.code;
        postJSON('/mp/sync', me)
            .then(d => {
                if (online.code !== code) return;
                online.error = null; online.kind = d.kind; online.host = !!d.host; online.hostId = d.hostId || null;
                if (typeof visitInbox === 'function') visitInbox(scene, d.inbox || []);     // texts from the other players
                syncOthers(scene, d.players || []);
                if (online.namesText && online.namesText.active) {          // the open Servers panel: who's here, live
                    const names = [...online.others.values()].map(o => o.name);
                    if (names.length) online.namesText.setText(`👥 Here with you: ${names.join(', ')}` + (names.length >= 3 ? ' (full!)' : '')).setColor('#3a9a5a').setFontStyle('bold');
                }
                if (d.host) for (const a of d.actions || []) dutyAction(scene, a.name, a.action);
                else if (d.kind === 'free' && typeof applyHomeWorld === 'function') applyHomeWorld(scene, d.world && d.world.home);   // the host's house (visit.js)
                else if (ready && typeof DUTY !== 'undefined' && DUTY[d.kind]) {
                    if (d.world) applyDutyWorld(scene, d.world);
                    else if (!duty || duty.kind !== d.kind) startDuty(scene, d.kind, true);
                }
            })
            .catch(e => {
                if (online.code !== code) return;
                if (/code/.test(e.message)) { calBanner(scene, `🌐 No game called ${code}. Check the code! 🔑`, '#d8443a'); leaveOnline(); }
                else if (/full/.test(e.message)) { calBanner(scene, '🌐 That game is full!', '#d8443a'); leaveOnline(); }
                else online.error = 'no game server here';
            })
            .finally(() => { online.busy = false; });
    }
    // Draw the others in the room you're watching, gliding to where they are
    for (const o of online.others.values()) {
        const here = o.room === currentRoomKey && !roomTransitioning;
        o.sprite.setVisible(here); o.tag.setVisible(here); if (o.bubble) o.bubble.setVisible(here);
        if (!here) continue;
        o.x += (o.gx - o.x) * 0.2; o.y += (o.gy - o.y) * 0.2;
        const s = bunnyScreen(o.x, o.y);
        o.sprite.setPosition(s.x, s.y).setDepth(100 + o.x + o.y).setFlipX(o.face < 0).setAngle(0);
        if (o.sprite.texture.key === o.key && o.sprite.texture.has(o.frame)) o.sprite.setFrame(o.frame);
        o.tag.setPosition(s.x, s.y - KEEPER_H * o.sprite.scaleY - 2);
        if (o.lie && typeof placeGuestSleeper === 'function') placeGuestSleeper(o);      // asleep in a guest bed (visit.js)
        if (o.bubble) {
            o.bubble.setPosition(s.x, s.y - KEEPER_H * o.sprite.scaleY - 14);
            if (now - o.bubbleAt > 3500) { o.bubble.destroy(); o.bubble = null; }
        }
    }
}

function syncOthers(scene, list) {
    const seen = new Set();
    online.count = list.length;
    for (const p of list) {
        if (!p || !p.id) continue;
        seen.add(p.id);
        let o = online.others.get(p.id);
        const designJson = JSON.stringify(p.design || {}) + online.kind;
        if (!o) {
            o = { id: p.id, name: p.name, key: 'mp_' + p.id.replace(/[^a-z0-9]/gi, ''), x: p.gx, y: p.gy, designJson: null, bubble: null, bubbleAt: 0, sayAt: p.sayAt };
            o.sprite = scene.add.sprite(0, 0, 'keeperTex', 0).setOrigin(0.5, 1);
            o.tag = scene.add.text(0, 0, '', { fontSize: '10px', color: '#ffffff', backgroundColor: '#3a7ad8cc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
            online.others.set(p.id, o);
            calBanner(scene, `🌐 ${p.name} joined the game!`, '#3a7ad8');
        }
        if (designJson !== o.designJson && p.design && p.design.name) {
            o.designJson = designJson;
            try {
                const d = Object.assign(randomKeeperDesign(), p.design);
                o.sprite.setTexture('keeperTex', 0);
                if (online.kind && typeof DUTY !== 'undefined' && DUTY[online.kind]) makeOutfitTexture(scene, d, o.key, DUTY[online.kind].uniform);   // in uniform too
                else makeKeeperTexture(scene, d, o.key);
                o.sprite.setTexture(o.key, 0).setScale(keeperScale(d));
            } catch (e) { /* a broken design: keep the default look */ }
        }
        o.room = p.room; o.gx = p.gx; o.gy = p.gy; o.frame = p.frame || 0; o.face = p.face || 1; o.name = p.name; o.lie = p.lie || 0; o.sex = p.design && p.design.sex;
        o.tag.setText('🌐 ' + p.name);
        if (p.say && p.sayAt && p.sayAt !== o.sayAt) {
            o.sayAt = p.sayAt;
            if (o.bubble) o.bubble.destroy();
            o.bubble = scene.add.text(0, 0, p.say, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#e8f0ffee', padding: { x: 4, y: 2 }, wordWrap: { width: 170 } }).setOrigin(0.5, 1).setDepth(1450);
            o.bubbleAt = Date.now();
        }
    }
    for (const [id, o] of online.others) if (!seen.has(id)) {
        calBanner(scene, `🌐 ${o.name} left the game`, '#6a6a78');
        removeOnlinePlayer(o); online.others.delete(id);
    }
}

function removeOnlinePlayer(o) {
    o.sprite.destroy(); o.tag.destroy(); if (o.bubble) o.bubble.destroy();
    const sc = online.scene;
    if (sc && sc.textures.exists(o.key)) sc.textures.remove(o.key);
}

// ---- The Servers panel (pause menu + title screen): draws with `add`, redraws via `again`
let codeEntry = null;     // { text, value, go }
window.addEventListener('keydown', e => {
    if (!codeEntry) return;
    if (!codeEntry.text.active) { codeEntry = null; return; }
    if (e.key === 'Escape') return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.key === 'Backspace') codeEntry.value = codeEntry.value.slice(0, -1);
    else if (e.key === 'Enter') { codeEntry.go(); return; }
    else if (/^[a-zA-Z0-9-]$/.test(e.key) && codeEntry.value.length < 10) codeEntry.value += e.key.toUpperCase();
    codeEntry.text.setText((codeEntry.value || '') + '▏');
}, true);

function drawServersPanel(scene, add, x, y, w, again) {
    const big = (bx, by, label, colour, fn, bw = w - 60) => {
        const b = add(scene.add.text(bx, by, label, { fontSize: '15px', color: '#ffffff', backgroundColor: colour, padding: { x: 8, y: 7 }, fixedWidth: bw, align: 'center', fontStyle: 'bold' })
            .setOrigin(0.5).setInteractive({ useHandCursor: true }));
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); fn(); });
        return b;
    };
    const redraw = v => { codeEntry = null; drawServersPanel.view = v; if (again) again(); };
    const view = drawServersPanel.view || 'menu';
    codeEntry = null;
    add(scene.add.rectangle(x, y + 160, w, 320, 0xf4f1ea, 0.97).setStrokeStyle(3, 0x3a7ad8));
    add(scene.add.text(x, y + 18, '🌐 Play with friends', { fontSize: '17px', color: '#2a5aa8', fontStyle: 'bold' }).setOrigin(0.5));
    const note = add(scene.add.text(x, y + 302, '💛 Only give your code to friends you know in real life', { fontSize: '10px', color: '#6a5a4a', align: 'center', wordWrap: { width: w - 20 } }).setOrigin(0.5));
    if (online.on && online.code) {
        // In a game: the invite code, the link, who's here
        const K = ONLINE_KINDS[online.kind] || ['🌐', 'Online game', '#3a7ad8'];
        add(scene.add.text(x, y + 46, `${K[0]} ${K[1]}`, { fontSize: '14px', color: K[2], fontStyle: 'bold' }).setOrigin(0.5));
        add(scene.add.text(x, y + 70, online.host ? 'Your invite code:' : 'You joined:', { fontSize: '11px', color: '#2e2b27' }).setOrigin(0.5));
        add(scene.add.text(x, y + 98, online.code, { fontSize: '30px', color: '#2e2b27', backgroundColor: '#fff4a8', padding: { x: 12, y: 2 }, fontStyle: 'bold' }).setOrigin(0.5));
        const link = add(scene.add.text(x, y + 140, '', { fontSize: '10px', color: '#2a5aa8', align: 'center', wordWrap: { width: w - 30 } }).setOrigin(0.5));
        const names = [...online.others.values()].map(o => o.name);
        const tip = !names.length && online.notice; online.notice = null;
        online.namesText = add(scene.add.text(x, y + 176, names.length ? `👥 Here with you: ${names.join(', ')}` : tip || '👥 Waiting for friends… (up to 4 players)', { fontSize: tip ? '12px' : '11px', color: tip ? '#d8443a' : '#2e2b27', fontStyle: tip ? 'bold' : 'normal', wordWrap: { width: w - 30 }, align: 'center' }).setOrigin(0.5));
        let url = null;
        const copy = big(x, y + 214, '📋 Copy the invite link', '#3a7ad8', () => {
            if (!url) return;
            const done = ok => { if (copy.active) copy.setText(ok ? '✅ Copied! Send it to your friend' : '✏️ Tell your friend the code'); };
            if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(() => done(true), () => done(false)); else done(false);
        });
        big(x, y + 258, '🚪 Leave the game', '#d8443a', () => { leaveOnline(); redraw('menu'); });
        fetchServerInfo().then(info => {
            if (!link.active) return;
            url = inviteLink(info);
            link.setText(`Friends open: ${url}\n` + (info.tunnel ? '🌍 Friends anywhere can join!' : '🏠 Friends on the same Wi-Fi can join'));
        }).catch(() => { if (link.active) link.setText('Friends press 🔑 Join and type the code'); });
        return;
    }
    if (view === 'join') {
        add(scene.add.text(x, y + 60, '🔑 Type your friend\'s code:', { fontSize: '13px', color: '#2e2b27' }).setOrigin(0.5));
        const t = add(scene.add.text(x, y + 100, '▏', { fontSize: '28px', color: '#2e2b27', backgroundColor: '#ffffff', padding: { x: 10, y: 4 }, fixedWidth: 220, align: 'center', fontStyle: 'bold' }).setOrigin(0.5));
        const go = () => {
            if (!codeEntry || codeEntry.value.length < 4) return;
            if (online.myCode === codeEntry.value) {        // the game you started here: a friend has to type it on their computer
                online.notice = '💡 That\'s your own game! A friend types this code on THEIR computer';
                if (!online.on) joinGame(codeEntry.value);         // back into it
                redraw('menu'); return;
            }
            joinGame(codeEntry.value); redraw('menu');
        };
        add(scene.add.text(x, y + 134, 'like PAWS-42', { fontSize: '10px', color: '#8a7a6a' }).setOrigin(0.5));
        big(x, y + 182, '✅ Join!', '#3a9a5a', go);
        big(x, y + 230, '⬅ Back', '#6a6a78', () => redraw('menu'));
        t.noTr = true;
        codeEntry = { text: t, value: '', go };
        return;
    }
    // Not in a game: start one or join one
    const info = add(scene.add.text(x, y + 44, 'Start a game and invite friends:', { fontSize: '12px', color: '#2e2b27' }).setOrigin(0.5));
    let by = y + 82;
    for (const [kind, [emoji, name, colour]] of Object.entries(ONLINE_KINDS)) {
        big(x, by, `${emoji} ${name}`, colour, () => { info.setText('Starting…'); hostGame(kind, () => { if (info.active) redraw('menu'); }); });
        by += 36;
    }
    big(x, by + 10, '🔑 Join a friend\'s game', '#8a5ad8', () => redraw('join'));
    if (online.error) note.setText('🔴 ' + online.error).setColor('#d8443a');
    fetchServerInfo().catch(() => {
        if (!note.active) return;
        note.setText('🔴 No game server. Ask a grown-up to start it: "make localserve"').setColor('#d8443a');
    });
}
