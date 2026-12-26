// ===========================
// MEET-UPS ("meet me at the park at 15:00" really happens)
// ===========================
// Owner asked: "if someone texts like 'meet me at the park' make it actually
// happen, and make them text at what time". A friend/family member (or the
// partner) texts an invite with a place and a time, or answers yes with a
// time when you suggest one (the "Park later?" texts, or typed words like
// park / café / coffee / meet / airport). It goes on the to-do list. At that
// time they turn up there (drawn like the keeper, own look per contact) and
// wait about two game hours; walk the keeper up to them and they hang out.
// If she doesn't come they text that they waited. Night cancels plans.

const MEET_PLACES = {
    park: { room: 'park', x: PARK_X0 + 9.3, y: 6.9, name: 'the park', emoji: '⛲' },
    cafe: { room: 'cafe', x: CAFE_X0 + 6.9, y: 5.4, name: 'the café', emoji: '☕' },
    airport: { room: 'airport', x: AIRPORT_X0 + 3, y: 2.4, name: 'the airport', emoji: '✈️' }
};
// Who looks like what (made once per contact)
const FRIEND_LOOKS = {
    mum: { sex: 'Female', age: 52, hair: 3, hairColour: 1 }, dad: { sex: 'Male', age: 55, hair: 0, hairColour: 4, beard: 2 },
    gran: { sex: 'Female', age: 78, hair: 3, hairColour: 5, glasses: 1 }, mia: { sex: 'Female', age: 25, hair: 2, hairColour: 7 },
    jay: { sex: 'Male', age: 26, hair: 5, hairColour: 0, hat: 1 }
};
const MEET_CHAT = {
    partner: [['k', 'Hi love! 💕'], ['p', 'There you are! 😘'], ['p', 'I got us a table 😊'], ['k', 'This is so nice ❤️']],
    mum: [['p', 'There\'s my girl! 🤗'], ['k', 'Hi Mum! ❤️'], ['p', 'You look thin, are you eating? 🥦'], ['k', 'Muuum! 😂']],
    dad: [['p', 'Hey kiddo! 🤗'], ['k', 'Hi Dad! 😄'], ['p', 'Want to hear a joke?'], ['k', 'Nooo 😂']],
    gran: [['p', 'HELLO DEAR! 👵'], ['k', 'Hi Grandma! 🤗'], ['p', 'I brought biscuits 🍪'], ['k', 'Yay! ❤️']],
    mia: [['p', 'BESTIEEE 💖'], ['k', 'Miaaa! 🤗'], ['p', 'I missed you!!'], ['k', 'Me too! Let\'s do this more 😄']],
    jay: [['p', 'Yo! 😎'], ['k', 'Hey Jay! 👋'], ['p', 'Ready to lose? ⚽😄'], ['k', 'In your dreams! 😂']],
    elly: [['p', 'Hello, darling! 💗'], ['k', 'Hi Elly! 😊'], ['p', 'Isn\'t this lovely? Everything in pink! 💅'], ['k', 'You always look so fabulous! 💖']]
};
let meetups = [];          // { id, who, place, at (gameMinutes), state, until, walker, tag, task }
let meetId = 0;

function friendTexture(scene, who) {
    if (who === 'partner') return 'partnerTex';
    if (who === 'elly') { if (!scene.textures.exists('ellyTex')) makeKeeperTexture(scene, ELLY_DESIGN, 'ellyTex'); return 'ellyTex'; }   // all in pink (boss.js), never a random look
    const key = 'friend_' + who;
    if (!scene.textures.exists(key)) {
        const d = Object.assign(randomKeeperDesign(), { glasses: 0, beard: 0, hat: 0, look: 0 }, FRIEND_LOOKS[who] || {});
        makeKeeperTexture(scene, d, key);
    }
    return key;
}

// Next half hour at least `delay` game minutes from now (null if past 21:00)
function meetTimeFrom(delay) {
    const at = Math.ceil((gameMinutes + delay) / 30) * 30;
    const dayStart = gameMinutes - minuteOfDay();
    if (at - dayStart > 21 * 60) return null;
    return at;
}

// Plan one; returns the text with the time, or null if it can't happen today
function planMeetup(scene, who, place, delay) {
    if (keeperNight()) return null;
    const old = meetups.find(m => m.who === who && (m.state === 'planned' || m.state === 'waiting'));
    if (old) return `We're already meeting at ${MEET_PLACES[old.place].name} at ${formatTime(old.at % 1440)}! 😄`;
    const at = meetTimeFrom(delay || 60 + Math.floor(Math.random() * 120));
    if (at == null) return null;
    const m = { id: ++meetId, who, place, at, state: 'planned' };
    meetups.push(m);
    addMeetTask(scene, m);
    savePhone();
    return formatTime(at % 1440);
}

function contactById(id) { return phoneContacts().find(c => c.id === id); }
function contactShort(id) { const c = contactById(id); return c ? c.name.replace(' (best friend)', '').replace(' 💕', '') : id; }

function addMeetTask(scene, m) {
    const P = MEET_PLACES[m.place];
    if (typeof addTask !== 'function') return;
    addTask(scene, { key: 'meet' + m.id, room: P.room, x: P.x - 0.9, y: P.y, noJob: true,
        text: `${P.emoji} Meet ${contactShort(m.who)} at ${P.name} at ${formatTime(m.at % 1440)}`, valid: () => m.state === 'planned' || m.state === 'waiting' });
}

// Only places you can go: no café before you've bought it, no airport before
// you've met Leo (owner saw café invites with no café). Else: the park.
function openMeetPlace(place) {
    const P = place && MEET_PLACES[place];
    if (!P) return place;
    return typeof roomLocked === 'function' && roomLocked(P.room) ? 'park' : place;
}

// They text an invitation with a time
function phoneInvite(scene, c) {
    if (typeof holidayActive === 'function' && holidayActive()) return false;
    const place = openMeetPlace(c.id === 'jay' ? pick(['park', 'airport']) : c.id === 'mia' ? pick(['park', 'cafe']) : c.id === 'partner' ? pick(['cafe', 'park']) : 'cafe');
    if (meetups.some(m => m.who === c.id && (m.state === 'planned' || m.state === 'waiting'))) return false;
    const time = planMeetup(scene, c.id, place);
    if (!time) return false;
    const P = MEET_PLACES[place];
    const lines = {
        partner: [`Lunch date? Meet me at ${P.name} at ${time} 💕`, `Meet me at ${P.name} at ${time}? I miss you 😘`],
        mum: [`Dad and I are in town! Meet us at ${P.name} at ${time}? ☕`, `Coffee with your old mum? ${P.name}, ${time} ☕`],
        dad: [`Fancy a cuppa? I'll be at ${P.name} at ${time} ☕`],
        gran: [`I'm having tea at ${P.name} at ${time} dear, come and see me 👵`],
        mia: [`Meet me at ${P.name} at ${time}!! I have SO much to tell you 💖`, `${P.name} at ${time}? ${P.emoji} Don't be late!`],
        jay: place === 'airport' ? [`I'm flying back today! Pick me up at the airport at ${time}? ✈️`] : [`Football at the park at ${time}! ⚽ You in?`]
    }[c.id] || [`Meet me at ${P.name} at ${time}?`];
    phoneReceive(scene, c, pick(lines));
    return true;
}

// You suggest meeting (a ready-made text or your own words): they say when
function phoneMeetReply(who, place) {
    const wanted = place;
    place = openMeetPlace(place);
    const instead = place !== wanted ? `There's no ${MEET_PLACES[wanted].name.replace(/^the /, '')} yet, silly! Let's go to the park 🌳 ` : '';
    const time = planMeetup(gameScene, who, place);
    if (!time) return pick(["It's getting late, let's do it tomorrow! 🌙", "Can't today 😔 Another time!"]);
    if (time.startsWith('We\'re already')) return time;
    const P = MEET_PLACES[place];
    return instead + pick([`Yes!! See you at ${P.name} at ${time} ${P.emoji}`, `Okay! ${P.name}, ${time}. Don't be late! 😄`, `Perfect, ${time} at ${P.name} 👍`]);
}

// Which place do these words talk about?
function meetPlaceIn(text) { return openMeetPlace(meetPlaceWords(text)); }
function meetPlaceWords(text) {
    const t = text.toLowerCase();
    if (/airport|plane|flight/.test(t)) return 'airport';
    if (/caf|coffee|tea|cake|lunch/.test(t)) return 'cafe';
    if (/park|walk|football|swing|duck/.test(t)) return 'park';
    if (/meet|hang out|see you|come over/.test(t)) return 'cafe';
    return null;
}

function updateMeetups(scene) {
    const k = keeper, cur = currentRoomKey;
    for (const m of meetups) {
        const P = MEET_PLACES[m.place];
        if (m.state === 'planned') {
            if (keeperNight()) { m.state = 'cancelled'; continue; }
            if (gameMinutes >= m.at) {
                // They arrive and wait
                m.state = 'waiting'; m.until = gameMinutes + 120;
                m.walker = new TownPerson(scene, P.room, [{ x: P.x, y: P.y }, { x: P.x, y: P.y + 0.01, wait: 999999 }], { texture: friendTexture(scene, m.who), speed: 0.01 });
                m.walker.face = -1;
                m.tag = scene.add.text(0, 0, contactShort(m.who), { fontSize: '10px', color: '#ffffff', backgroundColor: '#e87ab8cc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
                const c = contactById(m.who);
                if (c) phoneReceive(scene, c, pick([`I'm at ${P.name}! ${P.emoji} Where are you?`, `Here! ${P.emoji}`, `I'm waiting at ${P.name} 😊`]));
            }
        }
        if (m.state !== 'waiting' && m.state !== 'met') continue;
        const w = m.walker, on = cur === P.room;
        w.sprite.setVisible(on); m.tag.setVisible(on); if (w.bubble) w.bubble.setVisible(on);
        if (on) w.update();
        m.tag.setPosition(w.sprite.x, w.sprite.y - KEEPER_H * w.sprite.scaleY - 2);
        if (m.state === 'waiting') {
            const near = k && k.room === P.room && on && k.sprite.visible && Math.abs(k.gx - w.gx) + Math.abs(k.gy - w.gy) < 1.8;
            if (near) startMeeting(scene, m);
            else if (gameMinutes > m.until || keeperNight()) {
                m.state = 'missed';
                endMeetWalker(m);
                const c = contactById(m.who);
                if (c) phoneReceive(scene, c, pick([`I waited at ${P.name} but you didn't come 😢`, 'Where were you?? 😔 Maybe next time…', 'I had to go home. Next time! 😊']));
            }
        }
    }
    meetups = meetups.filter(m => m.state === 'planned' || m.state === 'waiting' || m.state === 'met');
}

function startMeeting(scene, m) {
    m.state = 'met';
    const k = keeper, w = m.walker;
    const sdx = (w.gx - k.gx) - (w.gy - k.gy);
    k.face = sdx >= 0 ? 1 : -1; w.face = -k.face;
    k.state = 'idle'; k.timer = 600; k.onArrive = null;
    const nm = contactShort(m.who);
    const lines = MEET_CHAT[m.who] || [['p', 'Hello! 😊'], ['k', `Hi ${nm}! 🤗`], ['p', 'So nice to see you!'], ['k', 'You too! 😄']];   // never call someone else Mia
    const sayW = text => {
        if (w.bubble) w.bubble.destroy();
        w.bubble = scene.add.text(0, 0, text, { fontSize: '10px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setDepth(1450);
        w.place(KEEPER_FRAMES.wave);
        if (typeof isLeoWalker === 'function' && isLeoWalker(w) && w.room === currentRoomKey) speakAs('p', text, true);   // his voice at meet-ups (voice.js)
        else if (typeof personSpeaks === 'function') personSpeaks(w, text, true);                         // everyone else's own voice
    };
    lines.forEach(([who, text], i) => scene.time.delayedCall(i * 1700, () => { if (who === 'k') keeperSay(text, 100); else sayW(text); }));
    // A hug: hearts between them
    scene.time.delayedCall(lines.length * 1700, () => {
        const s = bunnyScreen((k.gx + w.gx) / 2, (k.gy + w.gy) / 2);
        for (let n = 0; n < 3; n++) {
            const h = scene.add.text(s.x + (n - 1) * 10, s.y - 70, m.who === 'partner' ? '❤️' : '💛', { fontSize: '12px' }).setOrigin(0.5).setDepth(1449).setAlpha(0);
            scene.tweens.add({ targets: h, y: h.y - 24, alpha: { from: 1, to: 0 }, duration: 1300, delay: n * 250, onComplete: () => h.destroy() });
        }
        if (typeof addCoins === 'function') addCoins(scene, 5, k.sprite.x, k.sprite.y - 80);
    });
    // Then they go home
    scene.time.delayedCall(lines.length * 1700 + 3500, () => {
        sayW(pick(['See you soon! 👋', 'That was fun! Bye! 😊', 'Love you, bye! ❤️']));
        scene.time.delayedCall(1500, () => { m.state = 'done'; endMeetWalker(m); });
    });
}

function endMeetWalker(m) {
    if (m.walker) { m.walker.sprite.destroy(); if (m.walker.bubble) m.walker.bubble.destroy(); m.walker = null; }
    if (m.tag) { m.tag.destroy(); m.tag = null; }
    const t = typeof tasks !== 'undefined' && tasks.find(o => o.key === 'meet' + m.id);
    if (t) removeTask(t);
}

// The partner is out at a meet-up (not at home) from the time until it ends
function partnerMeeting() {
    return meetups.some(m => m.who === 'partner' && (m.state === 'waiting' || m.state === 'met'));
}

// Meet-ups saved from last time get their to-do items back
function createMeetups(scene) {
    meetups.forEach(m => { m.id = ++meetId; addMeetTask(scene, m); });
}
