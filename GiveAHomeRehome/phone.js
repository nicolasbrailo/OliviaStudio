// ===========================
// STELLA'S PHONE (📱 button, bottom right)
// ===========================
// Owner asked: "a button where you click on it and it shows you her phone and
// you can buy stuff, text Leo, her family and friends".
// - 💬 Messages: pick a contact, tap one of the ready-made texts; they type
//   for a moment and reply. Some texts make things happen (Leo cooks, goes to
//   the shop, comes back upstairs). Contacts also text her now and then
//   (unread badge on the button). Chats are saved (giveAHomeRehome.phone).
// - 🛒 Shop: delivered to the house, paid with the to-do list coins.

const PHONE_KEY = 'giveAHomeRehome.phone';
const PHONE = { x: 640, y: 330, w: 230, h: 400 };       // centre and size (screen px)
let phone = null;              // { view, contact, objs } while open
let phoneButton = null, phoneBadge = null;
let phoneChats = {};           // contact id → [{ me, text }]
let phoneUnread = {};          // contact id → count
let phoneTyping = {};          // contact id → true while they type
let phoneIncomingT = 3000;

const pick = list => list[Math.floor(Math.random() * list.length)];
function partnerName() { return partnerDesign ? partnerDesign.name : 'Leo'; }

// Contacts: what you can send, and how they answer (a string, a list, or a
// function returning one: it can also make something happen in the game)
function phoneContacts() {
    const list = [];
    if (partnerActive() && partnerDesign) list.push({
        id: 'partner', name: `${partnerName()} 💕`, face: '🥰', colour: 0xe87ab8,
        options: [
            ['Love you! ❤️', () => pick(['Love you more! 💕', 'Love you too!! 😘', '❤️❤️❤️'])],
            ['Lunch date at the café? 💕', () => phoneMeetReply('partner', 'cafe')],
            ['Can you cook dinner? 🍳', () => phoneAskCook()],
            ['Can you go to the shop? 🛒', () => phoneAskShop()],
            ['Where are you? 🤔', () => ({ home: 'At home! 🏡', shop: 'At the shop! Want anything? 🛒', down: 'Downstairs with the animals! 🐾', bath: 'In the bathroom! 🛁', holiday: 'Right next to you, silly! 😄', meet: 'On my way to meet you! 💕' }[partnerWhere()] || 'Out and about! 😊')],
            ['Come back upstairs? 🏡', () => { if (partnerWhere() === 'down') { partnerVisit.t = 1; return 'On my way! 🏃'; } return "I'm already home, silly! 😄"; }],
            ['Sorry about earlier 😔', () => { if (partnerSulk > 0) { partnerSulk = 1; return "It's okay. Come here 🤗"; } return 'Sorry about what? 😄 We\'re fine!'; }]
        ],
        incoming: ['Thinking of you 😊', 'How are the animals today? 🐾', "What do you want for dinner? 🍔", 'Miss you! 💕', 'Did you see the cute dog at the park? 🐕']
    });
    list.push(
        { id: 'mum', name: 'Mum', face: '👩', colour: 0xf2a83a,
            options: [
                ['Hi Mum! 👋', ['Hello sweetheart! Are you eating properly? 🥦', 'Hi darling! 😘', "Hello love! Wear a coat, it's cold!"]],
                ['A kitten got adopted today! 🐱', ["That's wonderful! I'm so proud of you ❤️", 'Aww! Send me a photo! 📸']],
                ['Coffee at the café? ☕', () => phoneMeetReply('mum', 'cafe')],
                ['Love you Mum ❤️', ['Love you too, my darling ❤️', '😭❤️ Love you!']]
            ],
            incoming: ['Did you eat breakfast? 🍳', 'Call me when you can! 📞', 'Grandma says hi! 👵', 'Remember to drink water! 💧'] },
        { id: 'dad', name: 'Dad', face: '👨', colour: 0x3a7ad8,
            options: [
                ['Hi Dad! 👋', ['Hey kiddo! 😄', 'Hello! How is my favourite animal keeper?']],
                ['Coffee sometime? ☕', () => phoneMeetReply('dad', 'cafe')],
                ['Tell me a joke 😆', ['What do you call a sleeping cow? A bulldozer! 🐄😴', 'Why do fish live in salt water? Because pepper makes them sneeze! 🐟', "What's a cat's favourite colour? Purr-ple! 🐱"]],
                ['The car is making a funny noise 🚗', ['Turn the radio up! 😂 Only joking, I\'ll have a look on Sunday.', 'Is it going "vroom"? That\'s normal 😄']],
                ['Love you Dad ❤️', ['Love you too! Now go feed those cats 😄', '❤️ (Dad doesn\'t know how to do emojis)']]
            ],
            incoming: ['Did you watch the football? ⚽', 'Your mum made too much soup again 🍲', 'Need any help fixing anything? 🔧'] },
        { id: 'gran', name: 'Grandma', face: '👵', colour: 0xb8a0d0,
            options: [
                ['Hi Grandma! 👋', ['HELLO DEAR. IS THIS THING ON? 👵', 'Hello sweetie! I just learned to text! 😊']],
                ['Tea at the café? 🫖', () => phoneMeetReply('gran', 'cafe')],
                ["What are you baking? 🍪", ['Ginger biscuits! I\'ll save you some 🍪', 'A big chocolate cake! 🎂']],
                ['Love you Grandma ❤️', ['Love you to the moon and back ❤️🌙', 'Oh you are a sweetheart 🥰']]
            ],
            incoming: ['Are you warm enough dear? 🧣', 'I knitted you a scarf! 🧶', 'How is that lovely young man of yours? 😊'] },
        { id: 'mia', name: 'Mia (best friend)', face: '👯', colour: 0x3a9a6a,
            options: [
                ['Hiii 💖', ['HIIIII 💖💖', 'Heyyy bestie! 😘']],
                ['Park later? 🌳', () => phoneMeetReply('mia', 'park')],
                ['Want to adopt a cat? 🐱', ["OMG yes!! I'll come and see them! 😻", "My landlord says no pets 😭"]],
                ['Coffee? ☕', () => phoneMeetReply('mia', 'cafe')]
            ],
            incoming: ['Did you see that cute dog video?? 🐶', 'Movie night this weekend? 🍿', 'Bestie I need gossip 👀'] },
        { id: 'jay', name: 'Jay', face: '🧢', colour: 0x8a5ad8,
            options: [
                ['Hey Jay! 👋', ['Yo! 😎', "Hey! What's up?"]],
                ['Football at the park? ⚽', () => phoneMeetReply('jay', 'park')],
                ['Lend me your bike? 🚲', ['Sure, just bring it back in one piece 😅', "It's got a flat tyre 😬"]]
            ],
            incoming: ["I'm at the airport! Off on holiday ✈️", 'Saw the bus nearly miss the stop 😂', 'Pizza later? 🍕'] },
        // The boss (boss.js)
        { id: 'elly', name: 'Elly (boss) 👑', face: '💗', colour: 0xe8509a,
            options: [
                ['Hi Elly! 👋', ['Hello darling! 💗', 'Hi sweetie! Busy busy! 💅']],
                ['Can I have a raise? 💰', ['Hmm… keep the place spotless and we\'ll see 😉💗', 'Ask me again after the next inspection, darling 📋']],
                ['Can I have a day off? 🙏', ['A day off? Of course, darling, on your birthday 🎂😉', 'Only if the animals say yes! 🐾💗']],
                ['Love your outfit! 💖', ['Pink, darling. Always pink. 💗', 'Aww, you\'re a sweetheart! 💖']]
            ],
            incoming: ['Don\'t forget, the pink paperwork is due Friday! 📋💗', 'Great adoption numbers this week, darling! 🐾💖', 'Bought a new pink handbag 👜💗 obsessed!', 'How are the animals today? 🐱💗'] }
    );
    return list;
}

function phoneAskCook(dish) {
    const p = partner;
    if (partnerWhere() !== 'home') return "I'm not home right now, I'll cook later! 😊";
    if (typeof argue !== 'undefined' && argue) return "We're in the middle of arguing! 😤";
    if (keeperNight()) return "It's bedtime! 😴 Tomorrow!";
    if (homeMeal) return 'Already on it! 👨‍🍳';
    if (fridgeCount() < 2) return 'The fridge is empty! Can you buy some groceries? 🛒';
    p.state = 'idle'; p.onArrive = null; p.job = null; partnerHold(null);
    dinnerAsked = 0;
    p.scene.time.delayedCall(1200, () => { if (!homeMeal && partnerWhere() === 'home') startHomeCooking(dish); });
    if (dish) return pick([`${dish.name[0].toUpperCase() + dish.name.slice(1)} it is! 👨‍🍳 Coming right up!`, `Ooh, ${dish.name}! Good choice 😋 On it!`, `${dish.emoji} You got it! I'll make ${dish.name}!`]);
    return pick(['On it! 👨‍🍳 Burgers or omelette? Surprise! 😄', 'Yes chef! 🍳', 'Coming right up! 😋']);
}

function phoneAskShop() {
    const p = partner;
    if (typeof shopTrip !== 'undefined' && shopTrip) return shopTrip.who === 'p' ? "I'm already at the shop! 🛒" : "You're at the shop already! 😄";
    if (partnerWhere() !== 'home') return "I'm not home, I'll go later! 😊";
    if (keeperNight()) return "The shop's closed now! 🌙";
    if (homeMeal) return "I'm cooking right now! After 🍳";
    p.state = 'idle'; p.onArrive = null; p.job = null; partnerHold(null);
    p.scene.time.delayedCall(1200, () => { if (!shopTrip && partnerWhere() === 'home') startShopTrip('p'); });
    return pick(["Sure! Anything special? 🛒", 'Off I go! 🏃🛒']);
}

function loadPhone() {
    try { const d = JSON.parse(localStorage.getItem(PHONE_KEY)); if (d) { phoneChats = d.chats || {}; phoneUnread = d.unread || {}; if (typeof d.battery === 'number') phoneBattery = d.battery; } } catch (e) { /* ignore */ }
}
function savePhone() {
    for (const id in phoneChats) if (phoneChats[id].length > 30) phoneChats[id] = phoneChats[id].slice(-30);
    try { localStorage.setItem(PHONE_KEY, JSON.stringify({ chats: phoneChats, unread: phoneUnread, battery: Math.round(phoneBattery) })); } catch (e) { /* ignore */ }
}

function createPhone(scene) {
    loadPhone();
    createCharger(scene);
    phoneButton = scene.add.text(788, 590, '📱', { fontSize: '30px', backgroundColor: '#2c3e50cc', padding: { x: 6, y: 4 } })
        .setOrigin(1, 1).setScrollFactor(0).setDepth(1001).setInteractive({ useHandCursor: true });
    phoneButton.on('pointerdown', () => { if (phone) closePhone(); else openPhone(scene); });
    phoneBadge = scene.add.text(790, 528, '', { fontSize: '11px', color: '#ffffff', backgroundColor: '#d8443a', padding: { x: 4, y: 1 } })
        .setOrigin(1, 0.5).setScrollFactor(0).setDepth(1002).setVisible(false);
}

function updatePhone(scene) {
    if (!phoneButton) return;
    const unread = Object.values(phoneUnread).reduce((a, b) => a + b, 0);
    phoneBadge.setText(String(unread)).setVisible(unread > 0);
    const havePhone = typeof hasUnlock !== 'function' || hasUnlock('phone');   // Elly gives it (unlocks.js)
    phoneButton.setVisible(!keeperEditor && havePhone);
    if (!havePhone) { phoneBadge.setVisible(false); if (batteryText) batteryText.setVisible(false); if (phone) closePhone(); return; }
    updateBattery(scene);
    if (scene.game.loop.frame % 300 === 0) savePhone();
    // Now and then somebody texts her (not at night: they're asleep too)
    if (--phoneIncomingT <= 0) {
        phoneIncomingT = 4000 + Math.floor(Math.random() * 4000);       // ~1-2 min
        if (!keeperNight()) {
            const c = pick(phoneContacts().filter(o => !o.mp));      // not the real players (visit.js)
            // Sometimes it's an invitation with a time (meetups.js)
            if (!(Math.random() < 0.4 && phoneInvite(scene, c))) phoneReceive(scene, c, pick(c.incoming));
        }
    }
}

function phoneReceive(scene, c, text) {
    (phoneChats[c.id] = phoneChats[c.id] || []).push({ me: false, text });
    if (c.id === 'partner' && typeof noteDinnerQuestion === 'function') noteDinnerQuestion(text);
    const reading = phone && phone.view === 'chat' && phone.contact === c.id;
    if (!reading) {
        phoneUnread[c.id] = (phoneUnread[c.id] || 0) + 1;
    }
    if (!reading && phoneBattery > 0 && !phoneCharging) {
        // A little notification above the button
        const t = scene.add.text(740, 520, `${c.face} ${c.name}: ${text}`, { fontSize: '11px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 5, y: 3 }, wordWrap: { width: 260 } })
            .setOrigin(1, 1).setScrollFactor(0).setDepth(1960);
        scene.tweens.add({ targets: t, alpha: 0, delay: 3200, duration: 600, onComplete: () => t.destroy() });
        if (CatSounds.bell) CatSounds.bell();
    }
    savePhone();
    if (phone) drawPhone(scene);
}

function phoneSend(scene, c, option) {
    const [text, answer] = option;
    if (phoneBattery <= 0 || phoneCharging) return;
    (phoneChats[c.id] = phoneChats[c.id] || []).push({ me: true, text });
    phoneBattery = Math.max(0, phoneBattery - 1);
    savePhone();
    phoneTyping[c.id] = true;
    drawPhone(scene);
    if (keeper && keeper.sprite.visible && !keeper.food) keeperSay('*typing* 📱', 60);
    scene.time.delayedCall(1300 + Math.random() * 1500, () => {
        phoneTyping[c.id] = false;
        const reply = typeof answer === 'function' ? answer() : Array.isArray(answer) ? pick(answer) : answer;
        phoneReceive(scene, c, reply);
    });
}

// ---------------------------
// Drawing the phone (rebuilt whenever something changes)
// ---------------------------
function openPhone(scene) {
    if (keeperEditor || roomTransitioning) return;
    phone = { view: phoneCharging ? 'charging' : phoneBattery <= 0 ? 'dead' : 'home', contact: null, objs: [] };
    drawPhone(scene);
}
function closePhone() {
    if (!phone) return;
    phone.objs.forEach(o => o.destroy());
    phone = null;
}

function drawPhone(scene) {
    if (!phone) return;
    phone.objs.forEach(o => o.destroy());
    phone.objs = [];
    const P = PHONE, L = P.x - P.w / 2, T = P.y - P.h / 2;
    const add = (o, d = 1952) => { phone.objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    const button = (x, y, label, style, onClick, origin = [0.5, 0.5]) => {
        const b = add(scene.add.text(x, y, label, style).setOrigin(...origin).setInteractive({ useHandCursor: true }), 1954);
        b.on('pointerdown', onClick);
        return b;
    };
    // Body, screen, notch, home bar
    add(scene.add.rectangle(P.x, P.y, P.w + 16, P.h + 16, 0x1e1e24).setStrokeStyle(2, 0x5a5a64).setInteractive(), 1950);
    add(scene.add.rectangle(P.x, P.y, P.w, P.h, phone.view === 'home' ? 0x5a7ad8 : 0xf4f4f8), 1951);
    add(scene.add.rectangle(P.x, T + 4, 60, 10, 0x1e1e24), 1953);
    add(scene.add.text(L + 10, T + 4, formatTime(minuteOfDay()), { fontSize: '10px', color: phone.view === 'home' ? '#ffffff' : '#2e2b27' }), 1953);
    add(scene.add.text(L + P.w - 10, T + 4, `${phoneCharging ? '⚡' : phoneBattery < 20 ? '🪫' : '🔋'}${Math.round(phoneBattery)}%`, { fontSize: '10px', color: phone.view === 'home' ? '#ffffff' : '#2e2b27' }).setOrigin(1, 0), 1953);
    button(P.x, T + P.h - 12, '━━━━', { fontSize: '10px', color: phone.view === 'home' ? '#ffffff' : '#5a5a64' }, () => { if (phone.view === 'home') closePhone(); else { phone.view = 'home'; drawPhone(scene); } });
    button(L + P.w + 4, T - 4, '✕', { fontSize: '14px', color: '#ffffff', backgroundColor: '#d8443a', padding: { x: 5, y: 1 } }, () => closePhone());
    const unread = Object.values(phoneUnread).reduce((a, b) => a + b, 0);

    if (phone.view === 'charging') {
        add(scene.add.rectangle(P.x, P.y, P.w, P.h, 0x0e0e12), 1952);
        add(scene.add.text(P.x, P.y - 20, '🔌', { fontSize: '40px' }).setOrigin(0.5), 1953);
        add(scene.add.text(P.x, P.y + 34, `Charging… ${Math.round(phoneBattery)}%\n\nThe phone is on the bedside\ntable in the house.\nWalk back to the plug\nto pick it up 📱`, { fontSize: '11px', color: '#d8d8dc', align: 'center' }).setOrigin(0.5), 1953);
        return;
    }
    if (phone.view === 'dead') {
        add(scene.add.rectangle(P.x, P.y, P.w, P.h, 0x0e0e12), 1952);
        add(scene.add.text(P.x, P.y - 20, '🪫', { fontSize: '40px' }).setOrigin(0.5), 1953);
        add(scene.add.text(P.x, P.y + 30, 'Battery dead!\nCharge it at the plug\nby the bed in the house 🔌', { fontSize: '11px', color: '#d8d8dc', align: 'center' }).setOrigin(0.5), 1953);
        return;
    }
    if (phone.view === 'home') {
        add(scene.add.text(P.x, T + 52, formatTime(minuteOfDay()), { fontSize: '34px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5));
        add(scene.add.text(P.x, T + 84, `${keeperDesign ? keeperDesign.name : ''}'s phone`, { fontSize: '11px', color: '#e8f0ff' }).setOrigin(0.5));
        const app = (x, y, icon, name, colour, onClick, badge) => {
            add(scene.add.rectangle(x, y, 56, 56, colour).setStrokeStyle(2, 0xffffff, 0.6), 1953);
            button(x, y, icon, { fontSize: '28px' }, onClick);
            add(scene.add.text(x, y + 38, name, { fontSize: '11px', color: '#ffffff' }).setOrigin(0.5), 1953);
            if (badge) add(scene.add.text(x + 26, y - 26, String(badge), { fontSize: '11px', color: '#ffffff', backgroundColor: '#d8443a', padding: { x: 4, y: 1 } }).setOrigin(0.5), 1955);
        };
        app(P.x - 45, T + 150, '💬', 'Messages', 0x3ac85a, () => { phone.view = 'contacts'; drawPhone(scene); }, unread);
        app(P.x + 45, T + 150, '🛒', 'Shop', 0xf2a83a, () => { phone.view = 'shop'; drawPhone(scene); });
        if (typeof drawUpgradesApp === 'function') app(P.x, T + 250, '🏗️', 'Upgrades', 0x8a5ad8, () => { phone.view = 'build'; phone.page = 0; drawPhone(scene); }, UNLOCK_ITEMS.filter(o => !hasUnlock(o.key) && coins >= o.price).length || null);
        add(scene.add.text(P.x, T + 335, `🪙 ${coins} coins`, { fontSize: '14px', color: '#ffffff', backgroundColor: '#00000044', padding: { x: 8, y: 4 } }).setOrigin(0.5));
        add(scene.add.text(P.x, T + 368, 'Earn coins by doing the jobs\non the to-do list ✨', { fontSize: '10px', color: '#e8f0ff', align: 'center' }).setOrigin(0.5));
        return;
    }

    const header = (title, back) => {
        add(scene.add.rectangle(P.x, T + 34, P.w, 34, 0xffffff), 1952);
        button(L + 14, T + 34, '‹', { fontSize: '22px', color: '#3a7ad8' }, back);
        add(scene.add.text(P.x, T + 34, title, { fontSize: '13px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5), 1953);
    };

    if (phone.view === 'contacts') {
        header('Messages', () => { phone.view = 'home'; drawPhone(scene); });
        const list = phoneContacts(), rowH = list.length > 6 ? Math.floor(300 / list.length) : 50;   // friends online make the list longer (visit.js)
        list.forEach((c, i) => {
            const y = T + 76 + i * rowH, chat = phoneChats[c.id] || [], last = chat[chat.length - 1];
            add(scene.add.rectangle(P.x, y, P.w - 10, rowH - 4, 0xffffff).setStrokeStyle(1, 0xe0e0e8), 1952);
            add(scene.add.circle(L + 26, y, Math.min(16, rowH / 2 - 4), c.colour), 1953);
            add(scene.add.text(L + 26, y, c.face, { fontSize: '16px' }).setOrigin(0.5), 1954);
            button(L + 48, rowH >= 40 ? y - 8 : y, c.name, { fontSize: '12px', color: '#2e2b27', fontStyle: 'bold' }, () => { phone.view = 'chat'; phone.contact = c.id; phoneUnread[c.id] = 0; savePhone(); drawPhone(scene); }, [0, 0.5]);
            if (rowH >= 40) add(scene.add.text(L + 48, y + 9, last ? (last.me ? 'You: ' : '') + last.text.slice(0, 26) + (last.text.length > 26 ? '…' : '') : 'Say hi! 👋', { fontSize: '10px', color: '#7a7a84' }).setOrigin(0, 0.5), 1953);
            if (phoneUnread[c.id]) add(scene.add.text(L + P.w - 14, y, String(phoneUnread[c.id]), { fontSize: '11px', color: '#ffffff', backgroundColor: '#3ac85a', padding: { x: 4, y: 1 } }).setOrigin(1, 0.5), 1954);
            // the whole row opens the chat
            const hit = add(scene.add.rectangle(P.x, y, P.w - 10, rowH - 4, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 1955);
            hit.on('pointerdown', () => { phone.view = 'chat'; phone.contact = c.id; phoneUnread[c.id] = 0; savePhone(); drawPhone(scene); });
        });
        return;
    }

    if (phone.view === 'chat') {
        const c = phoneContacts().find(o => o.id === phone.contact);
        if (!c) { phone.view = 'contacts'; drawPhone(scene); return; }
        header(`${c.face} ${c.name}`, () => { phone.view = 'contacts'; drawPhone(scene); });
        // Ready-made texts at the bottom (up to 4)
        const opts = c.options.slice(0, 3), optTop = T + P.h - 30 - (opts.length + 1) * 24;
        add(scene.add.rectangle(P.x, (optTop + T + P.h - 24) / 2, P.w, T + P.h - 24 - optTop + 8, 0xe8e8f0), 1952);
        opts.forEach((o, i) => button(P.x, optTop + 12 + i * 24, o[0], { fontSize: '11px', color: '#ffffff', backgroundColor: '#3a7ad8', padding: { x: 6, y: 3 } },
            () => { if (!phoneTyping[c.id]) phoneSend(scene, c, o); }));
        // …or type your own
        button(P.x, optTop + 12 + opts.length * 24, '✏️ Write your own…', { fontSize: '11px', color: '#3a7ad8', backgroundColor: '#ffffff', padding: { x: 6, y: 3 } },
            () => openTypeBox(scene, `Text to ${c.name}:`, text => phoneSend(scene, c, [text, () => chatReply(c.id, text, false)])));
        if (c.options.length > 3) {
            // shuffle in the other texts next time
            button(L + P.w - 12, optTop - 8, '🔄', { fontSize: '12px' }, () => { c.options.push(c.options.shift()); phoneOptionsTurn[c.id] = (phoneOptionsTurn[c.id] || 0) + 1; drawPhone(scene); });
        }
        // Bubbles from the bottom up
        let y = optTop - 10;
        const msgs = (phoneChats[c.id] || []).slice();
        if (phoneTyping[c.id]) msgs.push({ me: false, text: '• • •' });
        for (let i = msgs.length - 1; i >= 0 && y > T + 70; i--) {
            const m = msgs[i];
            const b = scene.add.text(m.me ? L + P.w - 10 : L + 10, y, m.text, { fontSize: '11px', color: m.me ? '#ffffff' : '#2e2b27',
                backgroundColor: m.me ? '#3a7ad8' : '#ffffff', padding: { x: 6, y: 4 }, wordWrap: { width: 150 } }).setOrigin(m.me ? 1 : 0, 1);
            add(b, 1953);
            y -= b.height + 6;
            if (y < T + 70) b.destroy();
        }
        return;
    }

    if (phone.view === 'build') { drawUpgradesApp(scene, add, button, header, P, L, T); return; }
    if (phone.view === 'shop') {
        header('🛒 Shop — delivered!', () => { phone.view = 'home'; drawPhone(scene); });
        add(scene.add.text(P.x, T + 64, `You have 🪙 ${coins}`, { fontSize: '11px', color: '#5a5a64' }).setOrigin(0.5));
        const msg = add(scene.add.text(P.x, T + P.h - 50, '', { fontSize: '11px', color: '#d8443a', align: 'center', wordWrap: { width: P.w - 20 } }).setOrigin(0.5));
        PHONE_SHOP.filter(it => !it.forPartner || livesWithYou()).forEach((it, i) => {
            const y = T + 100 + i * 52;
            add(scene.add.rectangle(P.x, y, P.w - 10, 46, 0xffffff).setStrokeStyle(1, 0xe0e0e8), 1952);
            add(scene.add.text(L + 14, y, it.emoji, { fontSize: '22px' }).setOrigin(0, 0.5), 1953);
            add(scene.add.text(L + 46, y, typeof it.name === 'function' ? it.name() : it.name, { fontSize: '11px', color: '#2e2b27', wordWrap: { width: 110 } }).setOrigin(0, 0.5), 1953);
            button(L + P.w - 12, y, `🪙${it.price}`, { fontSize: '11px', color: '#ffffff', backgroundColor: '#3a9a6a', padding: { x: 5, y: 3 } }, () => itemCard(scene, { ...it, about: it.about || 'Ordered on the phone, delivered to the house 🚚' }, () => {
                const said = it.buy(scene);
                if (msg.active) msg.setColor('#3a9a6a').setText(said);
                if (CatSounds.bell) CatSounds.bell();
                scene.time.delayedCall(1600, () => { if (phone && phone.view === 'shop') drawPhone(scene); });
            }, { why: it.can ? () => it.can() : null, colour: 0xe8eef8 }), [1, 0.5]);
        });
    }
}
const phoneOptionsTurn = {};

// Things to order on the phone (they arrive at the house)
const PHONE_SHOP = [
    { emoji: '🛍️', name: 'Groceries (fills the fridge)', price: 12, buy: () => { restockFridge(); return 'Delivered! The fridge is full 🥳'; } },
    { emoji: '🍕', name: 'Pizza for two', price: 9, forPartner: true,
        can: () => partnerWhere() !== 'home' ? `${partnerName()} isn't home to get the door!` : homeMeal ? 'There is already food on the table!' : null,
        buy: (scene) => {
            const p = partner;
            p.state = 'idle'; p.onArrive = null; p.job = null; partnerHold(null);
            homeMeal = { dish: { name: 'pizza', emoji: '🍕', call: 'The pizza is here! 🍕 Come and eat!' }, phase: 'serve', plates: [], t: 0 };
            partnerSay('Ding dong! Pizza delivery! 🍕', 120);
            serveHomeMeal();
            return `${partnerName()} got the pizza! Go home and eat 🍕`;
        } },
    { emoji: '💐', name: () => `Flowers for ${partnerName()}`, price: 10, forPartner: true,
        can: () => !partnerActive() ? 'No one to send them to!' : null,
        buy: (scene) => {
            if (partnerWhere() === 'home' && currentRoomKey === 'keeperHome') partnerSay('Flowers?! For me?! ❤️', 140);
            const c = phoneContacts().find(o => o.id === 'partner');
            scene.time.delayedCall(3000, () => phoneReceive(scene, c, pick(['Thank you for the flowers!! 💐❤️ You\'re the best!', 'Just got flowers!!! 😭💐 Love you!'])));
            return 'Sent with love 💐';
        } },
    { emoji: '🧸', name: 'A teddy for the animals', price: 6, buy: () => { keeperHold({ emoji: '🧸', keep: true }); return 'Delivered! She has it in her hand 🧸'; } },
    { emoji: '🎂', name: 'A cake for the family', price: 8, buy: (scene) => {
        const c = phoneContacts().find(o => o.id === 'mum');
        scene.time.delayedCall(3500, () => phoneReceive(scene, c, 'A CAKE!! Thank you sweetheart! Dad already ate half 😂🎂'));
        return 'Sent to Mum and Dad 🎂';
    } }
];

// ---------------------------
// Battery, plug and cable (owner asked: "a plug and cable for Stella to
// charge her phone when it's on low battery")
// ---------------------------
// The battery runs down (1% every ~10 s, and 1 per text sent). Under 20%: a
// warning and a "🔌 Charge your phone" job. At 0% the phone is dead (texts
// still arrive, but you only see them after charging). Walk her to the plug by
// the bedside table in the house: the phone goes on the table with its cable
// plugged into the wall socket and fills up (~20 s); she picks it up again
// when she walks off. It also charges there while she sleeps.
const CHARGE_SPOT = { x: HOME_X0 + 2.5, y: 1.25 };
let phoneBattery = 100, phoneCharging = false, phoneBatteryT = 0, phoneLowWarned = false;
// Owner asked: she puts the phone down on the bedside table to charge, goes off
// to do her stuff and comes back for it (phoneLeft: she has walked away since)
let phoneLeft = false;
let chargerG = null, batteryText = null;

function createCharger(scene) {
    // Wall socket behind the bedside table
    const s = bunnyScreen(HOME_X0 + 2.8, -0.5);
    const g = scene.add.graphics().setDepth(12.4);
    g.fillStyle(0xf4f1ea, 1); g.fillRect(s.x - 6, s.y - 34, 12, 12);
    g.lineStyle(1, 0x9a9488, 1); g.strokeRect(s.x - 6, s.y - 34, 12, 12);
    g.fillStyle(0x2e2b27, 1); g.fillRect(s.x - 3, s.y - 30, 2, 4); g.fillRect(s.x + 1, s.y - 30, 2, 4);
    // Cable + phone when charging (redrawn when that changes)
    chargerG = scene.add.graphics().setDepth(50 + HOME_X0 + 2.35 + 0.35 + 0.3);
    batteryText = scene.add.text(788, 548, '', { fontSize: '10px', color: '#ffffff', backgroundColor: '#2c3e50cc', padding: { x: 3, y: 1 } })
        .setOrigin(1, 1).setScrollFactor(0).setDepth(1001);
    drawCharger();
}

function drawCharger() {
    const g = chargerG;
    g.clear();
    const sock = bunnyScreen(HOME_X0 + 2.8, -0.5), ph = bunnyScreen(HOME_X0 + 2.55, 0.45);
    // The cable always hangs from the socket; the phone lies on the table when charging
    const end = phoneCharging ? { x: ph.x + 4, y: ph.y - 17 } : { x: sock.x + 2, y: sock.y - 6 };
    g.lineStyle(2, 0xf4f4f4, 1);
    g.beginPath(); g.moveTo(sock.x, sock.y - 28);
    for (let t = 0.1; t <= 1.001; t += 0.1) {
        const x = sock.x + (end.x - sock.x) * t, y = sock.y - 28 + (end.y - sock.y + 28) * t + Math.sin(t * Math.PI) * 10;
        g.lineTo(x, y);
    }
    g.strokePath();
    if (phoneCharging) {
        g.fillStyle(0x1e1e24, 1); g.fillRoundedRect(ph.x - 6, ph.y - 22, 11, 7, 2);
        g.fillStyle(0x3ac85a, 1); g.fillRect(ph.x - 4, ph.y - 21, Math.max(1, 7 * phoneBattery / 100), 5);
    } else {
        g.fillStyle(0xd8d8dc, 1); g.fillRect(end.x - 2, end.y - 1, 4, 5);             // plug end
    }
}

function setPhoneCharging(on) {
    if (on === phoneCharging) return;
    phoneCharging = on;
    drawCharger();
    phoneLeft = false;
    if (keeper && keeper.sprite.visible && !keeper.asleep) keeperSay(on ? `I'll leave it charging 🔌 (${Math.round(phoneBattery)}%)` : `Got my phone! ${Math.round(phoneBattery)}% 📱`, 120);
    if (on && phone) closePhone();
    if (!on && typeof tasks !== 'undefined') { const t = tasks.find(o => o.key === 'phoneReady'); if (t) removeTask(t); }
}

function updateBattery(scene) {
    const k = keeper;
    if (!k || !batteryText) return;
    // She puts it on the charger at the plug (or at bedtime) and it stays there
    // until she comes back for it; it charges while she's off doing things
    const atPlug = k.room === 'keeperHome' && currentRoomKey === 'keeperHome' && k.sprite.visible && !(typeof shopTrip !== 'undefined' && shopTrip && shopTrip.who === 'k')
        && Math.abs(k.gx - CHARGE_SPOT.x) < 0.55 && Math.abs(k.gy - CHARGE_SPOT.y) < 0.55 && k.state !== 'walk';
    if (k.asleep) { if (!phoneCharging) setPhoneCharging(true); phoneLeft = true; k.wokePhone = true; }
    else if (k.wokePhone) { k.wokePhone = false; setPhoneCharging(false); }          // grabs it on getting up
    else if (!phoneCharging && atPlug && phoneBattery < 95 && !k.justTookPhone) setPhoneCharging(true);
    else if (phoneCharging && atPlug && phoneLeft) { setPhoneCharging(false); k.justTookPhone = true; }
    if (phoneCharging && !atPlug) phoneLeft = true;
    if (!atPlug) k.justTookPhone = false;
    if (phoneCharging) {
        if (phoneBattery < 100) {
            phoneBattery = Math.min(100, phoneBattery + (k.asleep ? 0.04 : 0.05));
            if (Math.floor(phoneBattery) % 5 === 0) drawCharger();
            if (phoneBattery >= 100 && !k.asleep) {
                if (k.sprite.visible && k.room === currentRoomKey) keeperSay('My phone must be charged by now! 📱', 120);
                addTask(scene, { key: 'phoneReady', room: 'keeperHome', x: CHARGE_SPOT.x, y: CHARGE_SPOT.y, noJob: true,
                    text: '📱 Phone charged! Pick it up (by the bed)', valid: () => phoneCharging });
            }
        }
        // On autopilot she goes back for it when it's full
        if (phoneBattery >= 100 && !(k.player > 0) && !k.asleep && k.room === 'keeperHome' && currentRoomKey === 'keeperHome' && k.state === 'idle' && !atPlug) {
            k.state = 'walk'; k.axis = 'y'; k.target = { ...CHARGE_SPOT }; k.onArrive = () => { k.state = 'idle'; k.timer = 60; };
        }
        phoneLowWarned = false;
    } else if (++phoneBatteryT >= 600) {
        phoneBatteryT = 0;
        phoneBattery = Math.max(0, phoneBattery - 1);
    }
    const b = Math.round(phoneBattery);
    batteryText.setText(`${phoneCharging ? '⚡ by the bed ' : b < 20 ? '🪫 ' : '🔋 '}${b}%`).setBackgroundColor(b < 20 && !phoneCharging ? '#d8443acc' : '#2c3e50cc').setVisible(!keeperEditor);
    if (b < 20 && !phoneCharging) {
        if (!phoneLowWarned) {
            phoneLowWarned = true;
            const t = scene.add.text(400, 150, `🪫 ${keeperDesign.name}'s phone is low! Charge it at the plug by the bed 🔌`, { fontSize: '13px', color: '#ffffff', backgroundColor: '#d8443a', padding: { x: 6, y: 4 } })
                .setOrigin(0.5).setScrollFactor(0).setDepth(1960);
            scene.tweens.add({ targets: t, alpha: 0, delay: 3500, duration: 800, onComplete: () => t.destroy() });
        }
        if (typeof tasks !== 'undefined' && !tasks.some(t => t.key === 'charge')) addTask(scene, { key: 'charge', room: 'keeperHome', x: CHARGE_SPOT.x, y: CHARGE_SPOT.y, noJob: true,
            text: '🔌 Charge your phone (plug by the bed)', valid: () => phoneBattery < 60 && !phoneCharging });
        // On autopilot at home she goes and plugs it in
        if (!(k.player > 0) && k.room === 'keeperHome' && currentRoomKey === 'keeperHome' && k.state === 'idle' && !k.asleep && !atPlug) {
            k.state = 'walk'; k.axis = 'y'; k.target = { ...CHARGE_SPOT }; k.onArrive = () => { k.state = 'idle'; k.timer = 90; };
        }
    }
    if (phone && phoneBattery <= 0 && phone.view !== 'dead') { phone.view = 'dead'; drawPhone(scene); }
}
