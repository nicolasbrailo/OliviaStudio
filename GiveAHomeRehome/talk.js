// ===========================
// WRITE WHAT STELLA SAYS (💬 Talk / Enter)
// ===========================
// Owner asked: "if someone talks to you, you can write what she says".
// Press Enter (or the 💬 button) and type; Enter says it in her speech bubble
// and whoever is near answers: the partner, a passer-by in town or Mo in the
// shop. Answers come from keywords (chatReply); some do things (ask the
// partner to cook or go shopping, say sorry, a kiss). The phone uses the same
// typing box for "✏️ Write your own" texts.

let typeBox = null;            // { objs, text, onSubmit, prompt } while typing
let talkButton = null, talkHint = null;
let lastTalk = null;           // { who: 'partner'|'cashier'|TownPerson, text, at }

// Somebody spoke near the keeper (hooked into partnerSay / cashierSay / town people)
function noteTalk(who, text) {
    lastTalk = { who, text, at: Date.now() };
}

function createTalk(scene) {
    talkButton = scene.add.text(740, 590, '💬', { fontSize: '30px', backgroundColor: '#2c3e50cc', padding: { x: 6, y: 4 } })
        .setOrigin(1, 1).setScrollFactor(0).setDepth(1001).setInteractive({ useHandCursor: true });
    talkButton.on('pointerdown', () => openSayBox(scene));
    talkHint = scene.add.text(690, 572, '', { fontSize: '11px', color: '#2e2b27', backgroundColor: '#fff6a8ee', padding: { x: 5, y: 3 }, wordWrap: { width: 280 } })
        .setOrigin(1, 0.5).setScrollFactor(0).setDepth(1001).setVisible(false);
    // The browser's own key events (Phaser's keyboard events can arrive twice
    // for one key press, which typed every letter double)
    window.addEventListener('keydown', e => {
        if (typeBox) { e.preventDefault(); if (!e.repeat || e.key === 'Backspace') typeKey(scene, e); return; }
        if (e.key === 'Enter' && !e.repeat && !titleOpen && !kittenNaming && !keeperEditor && !keypad && !roomTransitioning && Date.now() - keeperEditorClosedAt > 400) { e.preventDefault(); openSayBox(scene); }
    });
}

function updateTalk() {
    if (!talkButton) return;
    talkButton.setVisible(!keeperEditor);
    const fresh = lastTalk && Date.now() - lastTalk.at < 9000 && !typeBox && talkPartnerNear(lastTalk.who);
    if (fresh) talkHint.setText(`${talkName(lastTalk.who)} said: “${lastTalk.text}”  Press Enter to answer ✏️`);
    talkHint.setVisible(!!fresh && !keeperEditor);
}

function talkName(who) {
    if (who === 'partner') return partnerDesign ? partnerDesign.name : 'Partner';
    if (who === 'cashier') return 'Mo';
    if (who && who.name) return who.name;
    return 'Someone';
}

// Is that person in the keeper's room and close enough to hear her?
function talkPartnerNear(who) {
    const k = keeper;
    if (!k || !k.sprite.visible || k.room !== currentRoomKey) return false;
    if (who === 'partner') return partnerActive() && partner.sprite.visible && Math.abs(partner.gx - k.gx) + Math.abs(partner.gy - k.gy) < 7;
    if (who === 'cashier') return currentRoomKey === 'shop';
    if (who && who.room) return who.room === currentRoomKey && who.sprite.visible && Math.abs(who.gx - k.gx) + Math.abs(who.gy - k.gy) < 6;
    return false;
}

// Who hears her now: whoever spoke last if still near, else the partner,
// Mo, or the nearest passer-by
function talkListener() {
    if (lastTalk && Date.now() - lastTalk.at < 20000 && talkPartnerNear(lastTalk.who)) return lastTalk.who;
    if (talkPartnerNear('partner')) return 'partner';
    if (talkPartnerNear('cashier')) return 'cashier';
    if (typeof town !== 'undefined' && town) {
        let best = null, bd = 6;
        for (const p of town.people) {
            if (p.room !== currentRoomKey) continue;
            const d = Math.abs(p.gx - keeper.gx) + Math.abs(p.gy - keeper.gy);
            if (d < bd) { bd = d; best = p; }
        }
        if (best) return best;
    }
    return null;
}

// ---------------------------
// The typing box
// ---------------------------
function openTypeBox(scene, prompt, onSubmit) {
    closeTypeBox();
    const objs = [];
    const add = (o, d) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add(scene.add.rectangle(400, 548, 560, 62, 0xfaf6ee).setStrokeStyle(3, 0x2e2b27).setInteractive(), 1970);
    add(scene.add.text(130, 524, prompt, { fontSize: '11px', color: '#6a5a4a' }), 1971);
    const line = add(scene.add.text(130, 542, '', { fontSize: '15px', color: '#2e2b27', backgroundColor: '#ffffff', padding: { x: 6, y: 4 }, fixedWidth: 470 }), 1971);
    line.noTr = true;     // what you type stays as typed (lang.js)
    add(scene.add.text(130, 568, 'Enter = say it   Esc = cancel', { fontSize: '9px', color: '#9a8a7a' }), 1971);
    typeBox = { objs, line, text: '', onSubmit, blink: 0 };
    typeBox.timer = scene.time.addEvent({ delay: 450, loop: true, callback: () => { if (typeBox) { typeBox.blink ^= 1; drawTypeLine(); } } });
    drawTypeLine();
}
function drawTypeLine() { typeBox.line.setText(typeBox.text + (typeBox.blink ? '' : '|')); }
function closeTypeBox() {
    if (!typeBox) return;
    typeBox.timer.remove();
    typeBox.objs.forEach(o => o.destroy());
    typeBox = null;
}
function typeKey(scene, e) {
    const B = typeBox;
    if (e.key === 'Escape') { closeTypeBox(); return; }
    if (e.key === 'Enter') {
        const text = B.text.trim(), f = B.onSubmit;
        closeTypeBox();
        if (text) f(text);
        return;
    }
    if (e.key === 'Backspace') B.text = B.text.slice(0, -1);
    else if (e.key.length === 1 && B.text.length < 60) B.text += e.key;
    drawTypeLine();
}

// What Stella says out loud
function openSayBox(scene) {
    const k = keeper;
    if (!k || keeperEditor || typeBox) return;
    if (k.asleep || !k.sprite.visible || k.room !== currentRoomKey) { showFloatingText(scene, scene.cameras.main.midPoint.x, scene.cameras.main.midPoint.y, `${keeperDesign.name} isn't here right now`); return; }
    const who = talkListener();
    openTypeBox(scene, who ? `What does ${keeperDesign.name} say to ${talkName(who) === 'Someone' ? 'them' : talkName(who)}?` : `What does ${keeperDesign.name} say?`, text => {
        keeperSay(text, 160);
        k.talkTimer = Math.max(k.talkTimer, 600);
        const listener = talkListener();
        if (!listener) return;
        scene.time.delayedCall(1400, () => {
            const reply = chatReply(listener === 'partner' ? 'partner' : listener === 'cashier' ? 'cashier' : listener.talkAs || 'stranger', text, true);
            if (listener === 'partner') { partnerSay(reply, 170); partner.talkTimer = Math.max(partner.talkTimer, 600); }
            else if (listener === 'cashier') cashierSay(reply, 150);
            else townSay(listener, reply);
        });
    });
}

function townSay(person, text) {
    if (person.bubble) person.bubble.destroy();
    person.bubble = person.scene.add.text(0, 0, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffdd', padding: { x: 3, y: 2 }, wordWrap: { width: 160 } })
        .setOrigin(0.5, 1).setDepth(1450);
    person.wait = Math.max(person.wait, 200);              // stops to chat
    const sdx = (keeper.gx - person.gx) - (keeper.gy - person.gy);
    if (Math.abs(sdx) > 0.05) person.face = sdx > 0 ? 1 : -1;
    person.place(KEEPER_FRAMES.wave);
    person.scene.time.delayedCall(3500, () => { if (person.bubble) { person.bubble.destroy(); person.bubble = null; } });
}

// ---------------------------
// Answers from keywords
// ---------------------------
// who: 'partner' | 'mum' | 'dad' | 'gran' | 'mia' | 'jay' | 'cashier' | 'stranger'
// inPerson: said out loud (true) or texted (false)
function chatReply(who, text, inPerson) {
    const t = ' ' + text.toLowerCase().replace(/[^a-z0-9' ]/g, ' ') + ' ';
    const has = (...words) => words.some(w => t.includes(w));
    const name = keeperDesign ? keeperDesign.name : '';
    // Texting a contact about meeting somewhere: they say yes, with a time (meetups.js)
    if (!inPerson && who !== 'stranger' && who !== 'cashier' && has('meet', 'park', 'caf', 'coffee', 'airport', 'hang out', 'date', 'football')) {
        const place = meetPlaceIn(text);
        if (place) return phoneMeetReply(who, place);
    }
    if (who === 'partner') {
        // A dinner idea: he cooks it (partner.js DINNER_IDEAS)
        const dish = dishFromText(text);
        if (dish && (dinnerWasAsked() || has('cook', 'make', 'dinner', 'lunch', 'tea', 'how about', 'let s have', 'lets have', 'want', 'eat', 'fancy', 'hungry'))) return phoneAskCook(dish);
        if (dinnerWasAsked() && has('anything', 'don t mind', 'dont mind', 'surprise', 'you choose', 'whatever', 'up to you')) return phoneAskCook();
        if (has('cook', 'dinner', 'lunch', 'breakfast', 'hungry', 'burger', 'omelet', 'food', 'eat')) return phoneAskCook();
        if (has('shop', 'groceries', 'fridge', 'buy ')) return phoneAskShop();
        if (has('sorry', 'apolog')) { if (partnerSulk > 0) { partnerSulk = 1; return "It's okay. I'm sorry too 🤗"; } return "Sorry? What for? 😄 We're fine!"; }
        if (has('kiss', ' mwah', 'smooch')) {
            if (inPerson && partner.sprite.visible) partnerHearts();
            return pick(['😘', 'Mwah! 💋', 'Come here you! 😘❤️']);
        }
        if (has('love')) { if (inPerson && partner.sprite.visible) partnerHearts(); return pick(['I love you too! ❤️', 'Love you more! 💕', 'Aww ❤️ Love you!']); }
        if (has('where are you', 'where r u')) return { home: 'At home! 🏡', shop: 'At the shop! 🛒', down: 'Downstairs with the animals! 🐾' }[partnerWhere()] || activityOf('partner');
        if (has('come home', 'come back', 'upstairs')) { if (partnerWhere() === 'down') { partnerVisit.t = 1; return 'On my way! 🏃'; } return "I'm right here! 😄"; }
        if (has('movie', 'film', 'tv ')) return pick(['Movie night! I\'ll make popcorn 🍿', 'Only if it\'s a funny one! 😂']);
        if (has('dance')) { if (inPerson && partner.sprite.visible) { partner.state = 'wave'; partner.timer = 120; } return pick(['💃🕺 Let\'s dance!', 'Watch my moves! 🕺']); }
    }
    if (who === 'cashier') {
        if (has('apple', 'fruit', 'banana')) return 'Fresh apples today, lovely and crunchy! 🍎';
        if (has('price', 'how much', 'cost')) return 'Everything is a bargain today! 🪙';
        if (has('buy', 'want', 'groceries', 'please')) { if (typeof openBuyPanel === 'function') setTimeout(() => openBuyPanel(gameScene), 300); return "Here's what we've got! 😊"; }
    }
    // Everything else: natural, per-person replies (replies.js)
    return naturalReply(who, text, inPerson);
}

function partnerHearts() {
    const k = keeper, p = partner;
    const s = bunnyScreen((k.gx + p.gx) / 2, (k.gy + p.gy) / 2);
    for (let n = 0; n < 3; n++) {
        const h = p.scene.add.text(s.x + (n - 1) * 10, s.y - 70, '❤️', { fontSize: '12px' }).setOrigin(0.5).setDepth(1449).setAlpha(0);
        p.scene.tweens.add({ targets: h, y: h.y - 24, alpha: { from: 1, to: 0 }, duration: 1300, delay: 300 + n * 250, onComplete: () => h.destroy() });
    }
}
