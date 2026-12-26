// ---------------------------------------------------------------------------
// Phone calls (owner asked "make it so that you can call people").
// 📞 Phone app on the home screen (pick who to call) and a 📞 button in every
// chat. It rings, they answer (not at night: asleep) and talk out loud in
// their own voice (Piper voices via devserver.py: `CALL_VOICES`); you pick
// what to say (ready-made lines, or ✏️ your own → chatReply), 🔴 hangs up.
// Contacts also call you now and then (✅ Answer / ❌ Decline; missed → a
// text). Real players in your online game (visit.js `mp` contacts) can be
// called too: the ring, answer and every line go through the text relay
// with a hidden marker, and each side hears the other in a girl/boy voice.
// ---------------------------------------------------------------------------

const CALL_MARK = '\u2063📞';
const CALL_VOICES = { mum: ['amy', 'k'], dad: ['alan', 'p'], gran: ['kathleen', 'k'], mia: ['cori', 'k'], jay: ['ryan', 'p'], elly: ['alba', 'k', 1.15] };
const CALL_HELLO = {
    mum: ['Hello sweetheart! Lovely to hear your voice! 😊', 'Hello darling! Is everything okay?'],
    dad: ['Hey kiddo! What\'s up?', 'Hello! Dad here!'],
    gran: ['Hello my darling! Is that you? 👵', 'Oh, what a lovely surprise!'],
    mia: ['Heyyy! OMG hi! 😆', 'Hiii! I was just thinking about you!'],
    jay: ['Yo! What\'s up? 😎', 'Hey! Long time no speak!'],
    elly: ['Elly speaking! Hello darling! 💗', 'Hello! How are my animals today?'],
    partner: ['Hey you! ❤️ Miss me already?', 'Hello gorgeous! 😘']
};
const CALL_BYE = ['Bye! Love you! ❤️', 'Bye bye! Talk soon! 👋', 'Okay, bye! 😊'];
const CALL_THEM_CALLING = {
    mum: 'Hello darling! I just wanted to hear your voice ❤️', dad: 'Hey kiddo! Just calling to say hi! 😄',
    gran: 'Hello my darling, it\'s Grandma! Are you eating well?', mia: 'Hiii! I\'m SO bored, talk to me! 😆',
    jay: 'Yo! Guess what, I got a new game! 🎮', elly: 'Hello darling! Just checking on my favourite worker! 💗',
    partner: 'Hey! Just wanted to hear your voice ❤️'
};
// Video calls: what's behind each person (wall colour, things in their room)
const VIDEO_ROOMS = {
    mum: [0xf4d8a8, '🪴', '🍳'], dad: [0xa8c8e8, '📺', '🔧'], gran: [0xe8d0e8, '🖼️', '🧶'], mia: [0xf8c8d8, '💡', '🎀'],
    jay: [0x9ab8a0, '🎮', '⚽'], elly: [0xffd0e8, '💗', '🏆'], partner: [0xf4e4c8, '🏡', '❤️']
};
const FRIEND_LINES = ['Hi! 👋', 'What are you doing?', 'Come to the house! 🏡', 'Let\'s do a job together! 🙋', 'You\'re the best! ⭐'];

let call = null;          // { c, state: 'ringing'|'talking'|'ended', log: [{me, text}], t, mp, start }
let callPopup = null, callIncomingT = 9000 + Math.floor(Math.random() * 6000), ringT = 0;

// ---- Sounds and voices
function ringTone(ctx = CatSounds.ctx, out = CatSounds.master) {
    if (!ctx || !out || CatSounds.muted) return;
    const t = ctx.currentTime + 0.02;
    for (const [at, f] of [[0, 440], [0, 480], [0.45, 440], [0.45, 480]]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(0.06, t + at + 0.03);
        g.gain.setValueAtTime(0.06, t + at + 0.35); g.gain.linearRampToValueAtTime(0, t + at + 0.4);
        o.connect(g).connect(out); o.start(t + at); o.stop(t + at + 0.42);
    }
}
function callVoiceOf(c) {
    if (c.id === 'partner') return null;                     // Leo's own voice
    if (c.mp) { const o = online && online.others.get(c.mp); return o && o.sex === 'Male' ? ['ryan', 'p', 1.12] : ['amy', 'k', 1.15]; }
    return CALL_VOICES[c.id] || ['lessac', 'k'];
}
// Say it out loud on the phone, in their voice
function callSpeak(c, text) {
    const t = typeof speakable === 'function' ? speakable(text) : text;
    if (!t || typeof queueSpeech !== 'function') return;
    const V = callVoiceOf(c);
    if (!V) { speakAs('p', text, true); return; }
    const [v, g, rate] = V, ctx = CatSounds.ctx;
    if (!/^https?:/.test(location.protocol) || !ctx || ctx.state !== 'running') return;
    fetch(`tts?who=${g}&real=1&t=${encodeURIComponent(t.slice(0, 160))}&v=${v}`)
        .then(r => { if (!r.ok) throw new Error('no tts'); return r.arrayBuffer(); })
        .then(b => ctx.decodeAudioData(b))
        .then(buf => { if (call && call.c.id === c.id) queueSpeech({ who: 'c' + c.id, buf, rate: rate || 1, force: true }); })
        .catch(() => { /* no real voice: quiet, never a robot */ });
}
function meSpeak(text) {
    if (keeper && keeper.sprite.visible && typeof canHear === 'function' && canHear('k')) keeperSay(text, 120);
    else if (typeof speakAs === 'function') speakAs('k', text, true);
}

// ---- Starting, talking, ending
function phoneUsable() { return phoneBattery > 0 && !phoneCharging; }
function startCall(scene, c, video) {
    if (!phoneUsable() || call) return;
    call = { c, state: 'ringing', log: [], t: 0, mp: !!c.mp, start: 0, video: !!video };
    phoneBattery = Math.max(0, phoneBattery - 2); savePhone();
    if (!phone) openPhone(scene);
    phone.view = 'call'; drawPhone(scene);
    ringTone();
    if (keeper && keeper.sprite.visible) keeperSay(`*calls ${c.name.replace(/ ?💕|🌐 /g, '')}* 📞`, 80);
    if (c.mp) { sendCallMsg(c.mp, video ? 'ringv' : 'ring'); return; }
    const asleep = keeperNight() && c.id !== 'partner';
    scene.time.delayedCall(2600 + Math.random() * 1800, () => {
        if (!call || call.c !== c || call.state !== 'ringing') return;
        if (asleep) { callEnded(scene, '📵 No answer… they must be asleep 🌙'); return; }
        callAnswered(scene, pick(CALL_HELLO[c.id] || ['Hello! 😊']));
    });
}
function callAnswered(scene, hello) {
    call.state = 'talking'; call.start = Date.now();
    if (hello) { call.log.push({ me: false, text: hello }); callSpeak(call.c, hello); call.talkUntil = Date.now() + 2600; }
    if (phone) drawPhone(scene);
}
function callSay(scene, text, answer) {
    if (!call || call.state !== 'talking') return;
    call.log.push({ me: true, text });
    meSpeak(text);
    drawPhone(scene);
    const c = call.c, bye = /^(bye|goodbye|good night)/i.test(text.replace(/[^\w ]/g, '').trim());
    if (call.mp) { sendCallMsg(c.mp, 'line:' + text); return; }
    call.busy = true;
    scene.time.delayedCall(1300 + Math.random() * 900, () => {
        if (!call || call.c !== c) return;
        call.busy = false;
        let reply = bye ? pick(CALL_BYE) : typeof answer === 'function' ? answer() : Array.isArray(answer) ? pick(answer) : answer;
        if (!reply) reply = typeof chatReply === 'function' ? chatReply(c.id, text, true) : 'Oh really? 😊';
        call.log.push({ me: false, text: reply });
        callSpeak(c, reply); call.talkUntil = Date.now() + 2600;
        drawPhone(scene);
        if (bye) scene.time.delayedCall(2200, () => hangUp(scene, true));
    });
}
function hangUp(scene, quiet) {
    if (!call) return;
    if (call.mp && call.state !== 'ended') sendCallMsg(call.c.mp, 'end');
    callEnded(scene, quiet ? null : '📞 Call ended');
}
function callEnded(scene, why) {
    if (!call) return;
    const c = call.c, secs = call.start ? Math.round((Date.now() - call.start) / 1000) : 0;
    call.state = 'ended'; call.why = why || '📞 Call ended';
    // the call goes into the chat as a little note
    (phoneChats[c.id] = phoneChats[c.id] || []).push({ me: true, text: secs ? `📞 Call (${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')})` : '📞 Missed call' });
    savePhone();
    if (phone) drawPhone(scene);
    scene.time.delayedCall(1600, () => {
        if (!call || call.state !== 'ended') return;
        call = null;
        if (phone && phone.view === 'call') { phone.view = 'chat'; phone.contact = c.id; drawPhone(scene); }
    });
}

// ---- Real players: ring / answer / lines through the text relay (visit.js)
function sendCallMsg(to, what) {
    if (online && online.on && online.code) postJSON('/mp/action', { id: online.id, code: online.code, action: { t: 'text', to, text: CALL_MARK + what } }).catch(() => {});
}
function onCallMsg(scene, m) {
    const what = m.text.slice(CALL_MARK.length), c = phoneContacts().find(o => o.mp === m.from);
    if (!c) return;
    if (what === 'ring' || what === 'ringv') {
        if (call || !phoneUsable()) { sendCallMsg(m.from, 'busy'); return; }
        showIncoming(scene, c, what === 'ringv');
    } else if (!call || call.c.mp !== m.from) {
        if (what === 'end' && callPopup && callPopup.c.mp === m.from) { closeIncoming(); phoneReceive(scene, c, '📞 Missed call'); }
    } else if (what === 'answer' && call.state === 'ringing') callAnswered(scene, null);
    else if (what === 'busy' || what === 'decline') callEnded(scene, `📵 ${c.name.replace('🌐 ', '')} can't talk right now`);
    else if (what === 'end') callEnded(scene, '📞 They hung up');
    else if (what.startsWith('line:') && call.state === 'talking') {
        const text = what.slice(5);
        call.log.push({ me: false, text }); callSpeak(c, text); call.talkUntil = Date.now() + 2600; drawPhone(scene);
    }
}

// ---- Incoming calls
function showIncoming(scene, c, video) {
    closeIncoming();
    const objs = [], add = o => { objs.push(o.setScrollFactor(0).setDepth(1965)); return o; };
    add(scene.add.rectangle(640, 470, 250, 96, 0x1e1e24, 0.96).setStrokeStyle(3, 0x3ac85a).setInteractive());
    add(scene.add.text(640, 440, `${c.face} ${c.name}\n${video ? 'wants to video call! 📹' : 'is calling you! 📞'}`, { fontSize: '14px', color: '#ffffff', align: 'center', fontStyle: 'bold' }).setOrigin(0.5));
    const btn = (x, label, colour, fn) => {
        const b = add(scene.add.text(x, 494, label, { fontSize: '14px', color: '#ffffff', backgroundColor: colour, padding: { x: 10, y: 6 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); fn(); });
    };
    btn(580, '✅ Answer', '#3ac85a', () => answerIncoming(scene));
    btn(700, '❌ Decline', '#d8443a', () => { closeIncoming(); if (c.mp) sendCallMsg(c.mp, 'decline'); });
    callPopup = { c, objs, t: c.mp ? 1500 : 720, video };
    ringT = 0;
}
function closeIncoming() { if (callPopup) { callPopup.objs.forEach(o => o.destroy()); callPopup = null; } }
function answerIncoming(scene) {
    const c = callPopup.c, video = callPopup.video;
    closeIncoming();
    call = { c, state: 'ringing', log: [], t: 0, mp: !!c.mp, start: 0, video };
    if (!phone) openPhone(scene);
    phone.view = 'call';
    if (c.mp) { sendCallMsg(c.mp, 'answer'); callAnswered(scene, null); }
    else callAnswered(scene, CALL_THEM_CALLING[c.id] || 'Hello! 😊');
}
function updateCalls(scene) {
    if (callPopup) {
        if (--ringT <= 0) { ringT = 130; ringTone(); }
        if (--callPopup.t <= 0) {              // missed
            const c = callPopup.c;
            closeIncoming();
            if (!c.mp) phoneReceive(scene, c, 'Missed call 📞 Call me back when you can! 😊');
        }
    }
    if (call && call.state === 'talking' && phone && phone.view === 'call' && ++call.t % 60 === 0) drawPhone(scene);   // the call timer
    if (call && call.state === 'ringing' && phone && ++call.t % 130 === 0) ringTone();
    animateVideo();
    if (call && call.state === 'ringing' && call.mp && call.t > 1500) callEnded(scene, '📵 No answer');
    // Now and then someone calls you
    const havePhone = typeof hasUnlock !== 'function' || hasUnlock('phone');
    if (--callIncomingT > 0 || call || callPopup || !havePhone || !phoneUsable() || keeperNight() || keeperEditor) return;
    if ((typeof titleOpen !== 'undefined' && titleOpen) || (typeof gamePaused !== 'undefined' && gamePaused)) return;
    callIncomingT = 9000 + Math.floor(Math.random() * 9000);     // every 2.5-5 minutes
    const list = phoneContacts().filter(o => !o.mp && CALL_THEM_CALLING[o.id]);
    if (list.length) showIncoming(scene, pick(list), Math.random() < 0.4);   // sometimes a video call
}

// ---- The phone screens (wrapped around phone.js drawPhone)
(function wrapPhoneForCalls() {
    const dp = drawPhone;
    drawPhone = function (scene) {
        if (!phone) return;
        if (phone.view === 'call' && call) return drawCallScreen(scene);
        if (phone.view === 'call') phone.view = 'home';
        // Picked from the 📞 Phone app: call them straight away
        if (phone.view === 'chat' && phone.callPick) {
            phone.callPick = false;
            const c = phoneContacts().find(o => o.id === phone.contact);
            if (c) return startCall(scene, c);
        }
        if (phone.view !== 'contacts') phone.callPick = false;
        dp.apply(this, arguments);
        const P = PHONE, L = P.x - P.w / 2, T = P.y - P.h / 2;
        const add = (o, d) => { phone.objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
        if (phone.view === 'home') {
            add(scene.add.rectangle(P.x - 75, T + 250, 46, 46, 0x2ac8a8).setStrokeStyle(2, 0xffffff, 0.6), 1953);
            const b = add(scene.add.text(P.x - 75, T + 250, '📞', { fontSize: '24px' }).setOrigin(0.5).setInteractive({ useHandCursor: true }), 1954);
            b.on('pointerdown', () => { phone.view = 'contacts'; phone.callPick = true; drawPhone(scene); });
            add(scene.add.text(P.x - 75, T + 284, 'Phone', { fontSize: '11px', color: '#ffffff' }).setOrigin(0.5), 1953);
        }
        if (phone.view === 'contacts' && phone.callPick) {
            add(scene.add.rectangle(P.x, T + 34, P.w, 34, 0x2ac8a8), 1953);
            add(scene.add.text(P.x, T + 34, '📞 Who do you want to call?', { fontSize: '12px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5), 1954);
            const back = add(scene.add.text(L + 14, T + 34, '‹', { fontSize: '22px', color: '#ffffff' }).setOrigin(0.5).setInteractive({ useHandCursor: true }), 1955);
            back.on('pointerdown', () => { phone.view = 'home'; phone.callPick = false; drawPhone(scene); });
        }
        if (phone.view === 'chat') {
            const c = phoneContacts().find(o => o.id === phone.contact);
            if (c) {
                const b = add(scene.add.text(L + P.w - 10, T + 34, '📞', { fontSize: '16px', backgroundColor: '#3ac85a', padding: { x: 4, y: 2 } }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true }), 1955);
                b.on('pointerdown', () => startCall(scene, c));
                const v = add(scene.add.text(L + P.w - 44, T + 34, '📹', { fontSize: '16px', backgroundColor: '#2ac8a8', padding: { x: 4, y: 2 } }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true }), 1955);
                v.on('pointerdown', () => startCall(scene, c, true));
            }
        }
    };
    // Calls between real players travel as hidden texts
    if (typeof visitInbox === 'function') {
        const vi = visitInbox;
        visitInbox = function (scene, list) {
            const calls = list.filter(m => String(m.text).startsWith(CALL_MARK));
            calls.forEach(m => onCallMsg(scene, m));
            return vi.call(this, scene, list.filter(m => !String(m.text).startsWith(CALL_MARK)));
        };
    }
    const cp = closePhone;
    closePhone = function () { if (call && call.state !== 'ended') hangUp(game.scene.scenes[0], true); call = null; return cp.apply(this, arguments); };   // closing the phone hangs up
})();

function drawCallScreen(scene) {
    phone.objs.forEach(o => o.destroy());
    phone.objs = [];
    const P = PHONE, L = P.x - P.w / 2, T = P.y - P.h / 2, c = call.c;
    const add = (o, d = 1952) => { phone.objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const button = (x, y, label, style, fn) => {
        const b = add(scene.add.text(x, y, label, style).setOrigin(0.5).setInteractive({ useHandCursor: true }), 1955);
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); fn(); });
        return b;
    };
    add(scene.add.rectangle(P.x, P.y, P.w + 16, P.h + 16, 0x1e1e24).setStrokeStyle(2, 0x5a5a64).setInteractive(), 1950);
    add(scene.add.rectangle(P.x, P.y, P.w, P.h, 0x1a3a3a), 1951);
    const secs = call.start ? Math.round((Date.now() - call.start) / 1000) : 0;
    const status = call.state === 'ringing' ? (call.video ? 'Video calling… 📹' : 'Ringing… 📞') : call.state === 'ended' ? call.why : `${call.video ? '📹 Video call' : 'On the phone'} · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    call.vid = null;
    let y = T + 150;
    if (call.video) {
        drawVideo(scene, add, c, status);
        y = T + 226;
    } else {
        add(scene.add.circle(P.x, T + 62, 30, c.colour || 0x3a7ad8), 1952);
        add(scene.add.text(P.x, T + 62, c.face, { fontSize: '30px' }).setOrigin(0.5), 1953);
        add(scene.add.text(P.x, T + 104, c.name, { fontSize: '15px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5), 1953);
        add(scene.add.text(P.x, T + 124, status, { fontSize: '11px', color: '#a8e8d8' }).setOrigin(0.5), 1953);
    }
    // What was said (last few lines; on video only what I said last, theirs is the subtitle)
    for (const m of call.video ? call.log.filter(m => m.me).slice(-1) : call.log.slice(-4)) {
        const t = add(scene.add.text(m.me ? L + P.w - 10 : L + 10, y, m.text, { fontSize: '10px', color: '#2e2b27', backgroundColor: m.me ? '#c8f0d8' : '#ffffff', padding: { x: 5, y: 3 }, wordWrap: { width: 160 } }).setOrigin(m.me ? 1 : 0, 0), 1953);
        y += t.height + 4;
    }
    if (call.state === 'talking') {
        // Things to say: their ready-made texts, or the friend lines for real players
        const lines = c.mp ? FRIEND_LINES.map(t => [t, null]) : (c.options || []).slice(0, 3);
        let by = T + P.h - 150;
        for (const o of lines.slice(0, 3)) {
            button(P.x, by, o[0], { fontSize: '11px', color: '#ffffff', backgroundColor: call.busy ? '#5a6a6a' : '#3a7ad8', padding: { x: 6, y: 4 }, wordWrap: { width: 200 } }, () => { if (!call.busy) callSay(scene, o[0], o[1]); });
            by += 26;
        }
        button(P.x - 52, by, '✏️ Say…', { fontSize: '11px', color: '#3a7ad8', backgroundColor: '#ffffff', padding: { x: 6, y: 4 } },
            () => openTypeBox(scene, `Say to ${c.name}:`, text => callSay(scene, text, null)));
        button(P.x + 52, by, '👋 Bye!', { fontSize: '11px', color: '#ffffff', backgroundColor: '#8a5ad8', padding: { x: 6, y: 4 } }, () => callSay(scene, 'Bye! 👋', null));
    }
    if (call.state !== 'ended') button(P.x + 46, T + 22 + (call.video ? 0 : 6), call.video ? '📞 Voice only' : '📹 Video', { fontSize: '10px', color: '#ffffff', backgroundColor: '#2ac8a8', padding: { x: 4, y: 2 } }, () => { call.video = !call.video; drawPhone(scene); });
    if (call.state !== 'ended') button(P.x, T + P.h - 40, '🔴 Hang up', { fontSize: '14px', color: '#ffffff', backgroundColor: '#d8443a', padding: { x: 14, y: 6 } }, () => hangUp(scene));
}

// The video picture: their room, them (head and shoulders, big), a subtitle,
// and you in a little window in the corner
function videoTexture(scene, c) {
    if (c.mp) { const o = online && online.others.get(c.mp); return o && scene.textures.exists(o.key) ? o.key : 'keeperTex'; }
    if (c.id === 'partner') return scene.textures.exists('partnerTex') ? 'partnerTex' : 'keeperTex';
    try { return friendTexture(scene, c.id); } catch (e) { return 'keeperTex'; }
}
function drawVideo(scene, add, c, status) {
    const P = PHONE, L = P.x - P.w / 2, T = P.y - P.h / 2, top = T + 40, h = 178, w = P.w - 12;
    const [wall, a, b] = VIDEO_ROOMS[c.id] || [0xc8d8e8, '🖼️', '🪴'];
    add(scene.add.rectangle(P.x, top + h / 2, w, h, wall), 1952);                     // their wall
    add(scene.add.rectangle(P.x, top + h - 18, w, 36, 0x000000, 0.12), 1952);        // furniture shadow
    add(scene.add.text(L + 26, top + 26, a, { fontSize: '26px' }).setOrigin(0.5), 1953);
    add(scene.add.text(L + P.w - 30, top + 34, b, { fontSize: '22px' }).setOrigin(0.5), 1953);
    if (call.state === 'ringing') {
        add(scene.add.rectangle(P.x, top + h / 2, w, h, 0x000000, 0.55), 1954);
        add(scene.add.text(P.x, top + h / 2 - 10, c.face, { fontSize: '40px' }).setOrigin(0.5), 1955);
    } else {
        // head and shoulders, big: the top of the 32×72 frame, 4.5× bigger
        const sp = add(scene.add.sprite(P.x, top + 14, videoTexture(scene, c), KEEPER_FRAMES.stand).setOrigin(0.5, 0).setCrop(0, 0, KEEPER_W, 36).setScale(4.4), 1953);
        call.vid = { sp, y0: top + 14 };
    }
    // name + status bar
    add(scene.add.rectangle(P.x, top + 10, w, 20, 0x000000, 0.45), 1956);
    add(scene.add.text(L + 12, top + 10, `${c.face} ${c.name.replace(/ ?💕/, '')}`, { fontSize: '11px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0, 0.5), 1957);
    add(scene.add.text(L + P.w - 12, top + 10, status.replace(/^📹 Video call · /, '🔴 '), { fontSize: '10px', color: '#ffd0d0' }).setOrigin(1, 0.5), 1957);
    // subtitle: the last thing they said
    const last = call.log.filter(m => !m.me).slice(-1)[0];
    if (last && call.state !== 'ringing') add(scene.add.text(P.x, top + h - 8, last.text, { fontSize: '10px', color: '#ffffff', backgroundColor: '#000000aa', padding: { x: 5, y: 3 }, wordWrap: { width: w - 70 }, align: 'center' }).setOrigin(0.5, 1), 1957);
    // me, in the corner
    const pw = 46, ph = 60, px = L + P.w - 6 - pw / 2 - 4, py = top + h - ph / 2 - 4;
    add(scene.add.rectangle(px, py, pw, ph, 0xd8e8f8).setStrokeStyle(2, 0xffffff), 1958);
    add(scene.add.sprite(px, py - ph / 2 + 3, 'keeperTex', KEEPER_FRAMES.stand).setOrigin(0.5, 0).setCrop(0, 0, KEEPER_W, 38).setScale(1.45), 1959);
    add(scene.add.text(px, py + ph / 2 - 7, 'You', { fontSize: '8px', color: '#ffffff', backgroundColor: '#00000088', padding: { x: 2, y: 0 } }).setOrigin(0.5), 1960);
}
// Every frame: they move a little, and bob and wave while they talk
function animateVideo() {
    const V = call && call.video && call.vid;
    if (!V || !V.sp.active) return;
    const now = Date.now(), talking = call.talkUntil && now < call.talkUntil;
    V.sp.y = V.y0 + Math.sin(now / 700) * 1.5 + (talking ? Math.abs(Math.sin(now / 110)) * -3 : 0);
    V.sp.setFrame(talking && call.log.length <= 1 && now % 900 < 450 ? KEEPER_FRAMES.wave : KEEPER_FRAMES.stand);   // waves hello
}
