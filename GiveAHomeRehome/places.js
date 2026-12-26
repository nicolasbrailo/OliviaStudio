// ===========================
// THE POST OFFICE AND ELLY'S OFFICE
// ===========================
// Owner asked: "make a post office, Elly's office".
//
// 📮 Post Office (ROOMS.postOffice, x0 1130, area 'shop'): on the High Street
// where the flower shop front was (door x 654). Counter with glass screens and
// Pat the clerk, scales, posters, parcel shelves, a postbox, a queue rope,
// a card rack and customers with parcels. Walk Stella to the counter → the
// post office panel: send a postcard (1 🪙) or a present (5 🪙) to Mum, Dad,
// Grandma, Mia or Jay (they text back when it arrives), buy stamps, and
// collect a parcel when one is waiting (sometimes a contact sends one:
// a text + "📦 Collect a parcel" job; it holds a surprise).
//
// 💗 Elly's Office (ROOMS.ellyOffice, x0 1160, area 'centre'): through a door
// in the reception's left wall. Pink everything: desk with a laptop, her
// chair, a visitor chair, filing cabinet, sofa, trophies, coffee machine,
// award on the wall. Elly sits at her desk 09:00-17:30 unless she's out
// visiting (boss.js); otherwise a "Back soon 💗" sign. Walk up to her desk →
// say hello, hand in the daily report (≤ 1 mess: +10 🪙), ask for a pay rise
// (once a day, sometimes +20 🪙), take a biscuit.

const POST_X0 = 1130, OFFICE_X0 = 1160;
const POST_COUNTER = { x: POST_X0 + 4.5, y: 2.4 };
const ELLY_SEAT = { x: OFFICE_X0 + 4, y: 1.05 };
const ELLY_DESK_SPOT = { x: OFFICE_X0 + 4, y: 3.4 };
const POST_KEY = 'giveAHomeRehome.post';
let post = null;          // { clerk, parcel: {from, gift} | null, panelUsed, lastDay }
let office = null;        // { elly, sign, panelUsed, day: { report, raise } }
let placePanel = null;

function placeWallText(scene, gx, z, text, style) {
    const p = bunnyScreen(gx, -0.5);
    return scene.add.text(p.x, p.y - z, text, style).setOrigin(0.5).setDepth(12.5).setAngle(26.5);
}

// ---------------------------
// Post office
// ---------------------------
function createPostOffice(scene) {
    const X = POST_X0;
    const piece = d => scene.add.graphics().setDepth(d);
    placeWallText(scene, X + 5, 106, '📮 POST OFFICE 📮', { fontSize: '13px', color: '#ffffff', backgroundColor: '#d8443a', padding: { x: 6, y: 3 }, fontStyle: 'bold' });
    placeWallText(scene, X + 8.6, 80, 'Stamps\n1st class 🪙1\nParcels 🪙5', { fontSize: '8px', color: '#2e2b27', backgroundColor: '#fff6a8', padding: { x: 4, y: 3 } });
    placeWallText(scene, X + 1.6, 78, '✉️ Send a\npostcard!', { fontSize: '8px', color: '#ffffff', backgroundColor: '#3a7ad8', padding: { x: 4, y: 3 }, align: 'center' });
    // Counter with glass screens
    const c = piece(50 + X + 4.5 + 1.4);
    drawIsoBox(c, X + 4.5, 1.4, 2.6, 0.35, 28, { left: 0xd8443a, right: 0xb8342a, top: 0xf4f1ea });
    for (let k = 0; k < 3; k++) {
        const x = X + 2.6 + k * 1.9;
        drawIsoBox(c, x, 1.4, 0.75, 0.03, 34, { left: 0xd8f0ff, right: 0xb8d8e8, top: 0xe8f6ff }, 28);
    }
    c.fillStyle(0xd8f0ff, 0.35);
    const sc = bunnyScreen(X + 5.2, 1.4);
    drawIsoBox(c, X + 6.3, 1.25, 0.25, 0.2, 6, { left: 0x9a9aa0, right: 0x7a7a80, top: 0xc8c8cc }, 28);              // scales
    scene.add.text(bunnyScreen(X + 3.4, 1.6).x, bunnyScreen(X + 3.4, 1.6).y - 34, '✉️📦', { fontSize: '10px' }).setOrigin(0.5).setDepth(51 + X + 3.4 + 1.6);
    // Parcel shelves on the left wall
    const sh = piece(50 + X + 0.4 + 4.5);
    drawIsoBox(sh, X + 0.35, 4.5, 0.3, 1.2, 70, { left: 0xb08a5a, right: 0x8f6a42, top: 0xc8a070 });
    for (let row = 0; row < 3; row++) for (let k = 0; k < 3; k++) {
        const bx = X + 0.4, by = 3.65 + k * 0.6;
        drawIsoBox(sh, bx, by, 0.2, 0.22, 10 + (k + row) % 2 * 4, { left: 0xc89a5a, right: 0xa87a3a, top: 0xd8b07a }, 6 + row * 22);
    }
    // Postbox by the door, queue rope, card rack
    const pb = piece(50 + X + 1.2 + 6.8);
    drawIsoBox(pb, X + 1.2, 6.8, 0.22, 0.22, 36, { left: 0xd8443a, right: 0xb8342a, top: 0xe8544a });
    drawIsoBox(pb, X + 1.2, 6.8, 0.25, 0.25, 4, { left: 0x2e2e34, right: 0x1e1e24, top: 0x3a3a40 }, 36);
    const rope = piece(50 + X + 5 + 4.2);
    const posts = [[X + 3, 4.2], [X + 5, 4.2], [X + 7, 4.2]];
    for (const [x, y] of posts) drawIsoBox(rope, x, y, 0.07, 0.07, 24, { left: 0xc8a84a, right: 0xa8883a, top: 0xd8b85a });
    rope.lineStyle(2, 0xc0303a, 1);
    for (let i = 0; i < posts.length - 1; i++) { const a = bunnyScreen(...posts[i]), b = bunnyScreen(...posts[i + 1]); rope.beginPath(); rope.moveTo(a.x, a.y - 20); rope.lineTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 13); rope.lineTo(b.x, b.y - 20); rope.strokePath(); }
    const cr = piece(50 + X + 8.6 + 5.8);
    drawIsoBox(cr, X + 8.6, 5.8, 0.35, 0.35, 48, { left: 0xf4f1ea, right: 0xd8d4cc, top: 0xffffff });
    const crp = bunnyScreen(X + 8.6, 5.8);
    scene.add.text(crp.x, crp.y - 34, '💌🎂\n🎄💐', { fontSize: '9px', align: 'center' }).setOrigin(0.5).setDepth(51 + X + 8.6 + 5.8);
    // Pat the clerk and customers
    const PAT = { name: 'Pat', sex: 'Male', age: 58, personality: 'Calm', skin: 1, hair: 6, hairColour: 4, shirt: 2, outfit: 0, bottoms: 0, glasses: 1, beard: 2, look: 0, hat: 0, top: 3 };
    makeKeeperTexture(scene, PAT, 'patTex');
    const clerk = new TownPerson(scene, 'postOffice', [{ x: X + 4.5, y: 0.55 }, { x: X + 4.5, y: 0.57, wait: 700 }, { x: X + 6.2, y: 0.55, wait: 300 }],
        { texture: 'patTex', speed: 0.008, lines: ['Next please! 📮', 'First or second class?', 'Lovely day for posting things ✉️', 'Mind the queue, please!'] });
    clerk.name = 'Pat'; clerk.talkAs = 'clerk';
    clerk.tagText = scene.add.text(0, 0, 'Pat (post office)', { fontSize: '9px', color: '#ffffff', backgroundColor: '#d8443acc', padding: { x: 2, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    town.people.push(clerk,
        new TownPerson(scene, 'postOffice', [{ x: X + 6.4, y: 3.4 }, { x: X + 6.4, y: 3.42, wait: 900 }, { x: X + 6.4, y: 2.6, wait: 300 }], { extra: '📦', speed: 0.006, lines: ['This queue is so slow…', 'Sending this to my sister!'] }),
        new TownPerson(scene, 'postOffice', [{ x: X + 7.6, y: 6.4 }, { x: X + 8.2, y: 5.2, wait: 600 }, { x: X + 7.6, y: 6.4, wait: 400 }], { lines: ['Which card shall I get? 💌', 'Happy birthday cards… 🎂'] }));
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(POST_KEY)) || {}; } catch (e) { /* ignore */ }
    post = { scene, clerk, parcel: saved.parcel || null, lastDay: saved.lastDay || '', panelUsed: false };
}
function savePost() { try { localStorage.setItem(POST_KEY, JSON.stringify({ parcel: post.parcel, lastDay: post.lastDay })); } catch (e) { /* ignore */ } }

const POST_PEOPLE = [['mum', 'Mum'], ['dad', 'Dad'], ['gran', 'Grandma'], ['mia', 'Mia'], ['jay', 'Jay']];
const PARCEL_GIFTS = {
    mum: [['🧦', 'cosy socks'], ['🍪', 'homemade cookies'], ['🧣', 'a scarf']],
    dad: [['📚', 'a book about dogs'], ['🔦', 'a torch "for emergencies"'], ['🪙', '10 coins', 10]],
    gran: [['🧶', 'a knitted jumper'], ['🍬', 'a bag of sweets'], ['🪙', '10 coins in a card', 10]],
    mia: [['💅', 'nail polish'], ['🕯️', 'a candle'], ['📸', 'a photo of you two']],
    jay: [['🎮', 'a video game'], ['🧢', 'a cap'], ['🍫', 'chocolate']]
};

function openPostPanel(scene) {
    closePlacePanel();
    post.panelUsed = true;
    const objs = [], D = 1900;
    const add = (o, d = D + 2) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35).setInteractive(), D);
    add(scene.add.rectangle(400, 300, 380, 300, 0xfffaf0).setStrokeStyle(3, 0xd8443a), D + 1);
    add(scene.add.text(400, 172, '📮 Post Office', { fontSize: '18px', color: '#d8443a', fontStyle: 'bold' }).setOrigin(0.5));
    add(scene.add.text(400, 196, `You have 🪙 ${coins}`, { fontSize: '11px', color: '#6a5a4a' }).setOrigin(0.5));
    const rows = [
        { emoji: '💌', name: 'Send a postcard', price: 1, about: 'A pretty postcard of the town. Who to?', go: () => pickPerson(scene, 'postcard') },
        { emoji: '🎁', name: 'Send a present', price: 5, about: 'A little parcel with a surprise inside. Who to?', go: () => pickPerson(scene, 'present') },
        { emoji: '🎫', name: 'Book of stamps', price: 2, about: 'Ten first class stamps.', go: () => { keeperHold({ emoji: '🎫', keep: true }); keeperSay('Stamps! For all my letters ✉️', 110); } }
    ];
    rows.forEach((it, i) => {
        const y = 232 + i * 40;
        const t = add(scene.add.text(232, y, `${it.emoji}  ${it.name}`, { fontSize: '13px', color: '#2e2b27' }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true }));
        const b = add(scene.add.text(568, y, `🪙${it.price}`, { fontSize: '12px', color: '#ffffff', backgroundColor: '#d8443a', padding: { x: 6, y: 4 } }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true }));
        const show = () => itemCard(scene, it, () => { closePlacePanel(); it.go(); }, { colour: 0xfde8e4 });
        t.on('pointerdown', show); b.on('pointerdown', show);
    });
    const y = 232 + rows.length * 40;
    if (post.parcel) {
        const from = POST_PEOPLE.find(([id]) => id === post.parcel.from);
        const b = add(scene.add.text(400, y + 4, `📬 Collect your parcel from ${from ? from[1] : 'someone'} (free)`, { fontSize: '12px', color: '#ffffff', backgroundColor: '#3a9a6a', padding: { x: 8, y: 5 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        b.on('pointerdown', () => { closePlacePanel(); collectParcel(scene); });
    } else add(scene.add.text(400, y + 4, 'No parcels waiting for you today 📭', { fontSize: '11px', color: '#8a7a6a' }).setOrigin(0.5));
    const close = add(scene.add.text(400, 422, 'Bye, Pat!', { fontSize: '12px', color: '#ffffff', backgroundColor: '#8a5a4a', padding: { x: 8, y: 4 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    close.on('pointerdown', () => closePlacePanel());
    placePanel = objs;
    townSay(post.clerk, pick([`Hello ${keeperDesign.name}! What can I do for you? 📮`, 'Next please! Oh, hello! 😊', 'Morning! Posting something?']));
}

function pickPerson(scene, kind) {
    closePlacePanel();
    const objs = [], D = 1900;
    const add = (o, d = D + 2) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35).setInteractive(), D);
    add(scene.add.rectangle(400, 300, 340, 130, 0xfffaf0).setStrokeStyle(3, 0xd8443a), D + 1);
    add(scene.add.text(400, 262, kind === 'postcard' ? '💌 Who is the postcard for?' : '🎁 Who is the present for?', { fontSize: '14px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5));
    POST_PEOPLE.forEach(([id, name], i) => {
        const b = add(scene.add.text(400 + (i - 2) * 64, 306, name, { fontSize: '12px', color: '#ffffff', backgroundColor: '#3a7ad8', padding: { x: 6, y: 5 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        b.on('pointerdown', () => { closePlacePanel(); sendPost(scene, kind, id, name); });
    });
    placePanel = objs;
}

function sendPost(scene, kind, id, name) {
    keeperSay(kind === 'postcard' ? `A postcard for ${name}! 💌` : `A little present for ${name} 🎁`, 120);
    townSay(post.clerk, pick(['Lovely! It\'ll get there tomorrow 📮', 'Into the sack it goes! ✉️', 'I\'m sure they\'ll love it! 😊']));
    const replies = {
        postcard: { mum: 'Got your postcard! It\'s on the fridge now ❤️', dad: 'Your postcard came, kiddo! Very fancy 😄', gran: 'Thank you for the lovely postcard dear, I\'ve put it on the mantelpiece 🥰', mia: 'OMG a real postcard?? Old school, I love it 😍', jay: 'Got your postcard haha, nice one 👍' },
        present: { mum: 'The parcel arrived!! You shouldn\'t have, sweetheart 🥰', dad: 'Present arrived! You\'re too good to us 😄', gran: 'Oh, a present! What a kind girl you are. Thank you dear 💕', mia: 'A PRESENT?! Bestie of the year 😭💖', jay: 'Yo, thanks for the parcel! Legend 😎' }
    };
    const c = typeof contactById === 'function' && contactById(id);
    if (c) scene.time.delayedCall(25000 + Math.random() * 20000, () => phoneReceive(scene, c, replies[kind][id]));
}

function collectParcel(scene) {
    const P = post.parcel;
    if (!P) return;
    post.parcel = null; savePost();
    const t = typeof tasks !== 'undefined' && tasks.find(o => o.key === 'parcel'); if (t) removeTask(t);
    townSay(post.clerk, 'Here you go, one parcel! 📦');
    keeperHold({ emoji: '📦', keep: true });
    keeperSay('A parcel! What could it be? 📦', 110);
    scene.time.delayedCall(2200, () => {
        const [emoji, what, money] = P.gift;
        keeperHold({ emoji, keep: true });
        keeperSay(`Ooh, ${what}! Thank you! ${emoji}`, 150);
        if (money) addCoins(scene, money, keeper.sprite.x, keeper.sprite.y - 80);
        const c = contactById(P.from);
        if (c) scene.time.delayedCall(4000, () => phoneReceive(scene, c, pick(['Did my parcel arrive? Hope you like it! 😊', 'Just a little something to say I love you ❤️'])));
        scene.time.delayedCall(12000, () => { if (keeper.food && keeper.food.emoji === emoji) keeperHold(null); });
    });
}

// Now and then someone sends Stella a parcel (once a day at most, mornings)
function maybeParcel(scene) {
    if (!post || post.parcel || typeof today !== 'function') return;
    const day = ymd(today()), t = minuteOfDay();
    if (post.lastDay === day || t < 9 * 60 || t > 12 * 60) return;
    post.lastDay = day;
    if (Math.random() < 0.6) { savePost(); return; }
    const [from] = POST_PEOPLE[Math.floor(Math.random() * POST_PEOPLE.length)];
    post.parcel = { from, gift: pick(PARCEL_GIFTS[from]) };
    savePost();
    const c = contactById(from);
    if (c) phoneReceive(scene, c, pick(['I\'ve sent you a little parcel! 📦 Pick it up at the post office 😊', 'Keep an eye out, there\'s a parcel waiting for you at the post office! 📦']));
}

function updatePost(scene) {
    if (!post) return;
    maybeParcel(scene);
    if (post.parcel && typeof tasks !== 'undefined' && !tasks.some(t => t.key === 'parcel'))
        addTask(scene, { key: 'parcel', room: 'postOffice', x: POST_COUNTER.x, y: POST_COUNTER.y, noJob: true, text: '📦 Collect a parcel (post office)', valid: () => !!post.parcel });
    const on = currentRoomKey === 'postOffice';
    if (on) for (const p of town.people) if (p.room === 'postOffice') p.update();
    const C = post.clerk, s = bunnyScreen(C.gx, C.gy);
    C.tagText.setPosition(s.x, s.y - KEEPER_H * C.sprite.scaleY - 2).setVisible(on);
    const k = keeper;
    if (!k || !on) return;
    const at = k.room === 'postOffice' && k.state !== 'walk' && Math.abs(k.gx - POST_COUNTER.x) < 0.9 && Math.abs(k.gy - POST_COUNTER.y) < 0.6;
    if (!at) post.panelUsed = false;
    else if (!post.panelUsed && !placePanel && k.player > 0) openPostPanel(scene);
}

function closePlacePanel() {
    if (!placePanel) return;
    placePanel.forEach(o => o.destroy());
    placePanel = null;
}

// ---------------------------
// Elly's office
// ---------------------------
function createEllyOffice(scene) {
    const X = OFFICE_X0;
    const piece = d => scene.add.graphics().setDepth(d);
    const pink = { left: 0xe8509a, right: 0xc8407a, top: 0xf8a8cc };
    placeWallText(scene, X + 4, 104, '👑 Elly — Manager 👑', { fontSize: '12px', color: '#ffffff', backgroundColor: '#e8509a', padding: { x: 6, y: 3 }, fontStyle: 'bold' });
    placeWallText(scene, X + 6.6, 74, '🏆 Best Adoption\nCentre 2026', { fontSize: '8px', color: '#2e2b27', backgroundColor: '#fff0c0', padding: { x: 4, y: 3 }, align: 'center' });
    placeWallText(scene, X + 1.6, 76, 'Pink is not a colour,\nit\'s a lifestyle 💗', { fontSize: '7px', color: '#ffffff', backgroundColor: '#c8407a', padding: { x: 3, y: 2 }, align: 'center' });
    // Window
    const w = piece(12.4);
    const wq = (t0, t1, z0, z1, c) => { const a = bunnyScreen(t0, -0.5), b = bunnyScreen(t1, -0.5); w.fillStyle(c, 1); w.fillPoints([{ x: a.x, y: a.y - z0 }, { x: b.x, y: b.y - z0 }, { x: b.x, y: b.y - z1 }, { x: a.x, y: a.y - z1 }], true); };
    wq(X + 2.6, X + 3.4, 40, 86, 0xf4f1ea); wq(X + 2.66, X + 3.34, 44, 82, 0xa8d8f0);
    // Desk with laptop, mug, papers, nameplate; her chair behind, a visitor chair
    const desk = piece(50 + X + 4 + 2.2);
    drawIsoBox(desk, X + 4, 2.2, 1.2, 0.45, 26, { left: 0xf4f1ea, right: 0xd8d4cc, top: 0xffffff });
    drawIsoBox(desk, X + 3.6, 2.05, 0.3, 0.22, 2, { left: 0xd8d8dc, right: 0xb8b8bc, top: 0xe8e8ec }, 26);         // laptop base
    drawIsoBox(desk, X + 3.6, 1.85, 0.3, 0.03, 14, { left: 0xe8509a, right: 0xc8407a, top: 0xf8a8cc }, 28);         // pink lid
    const dp = bunnyScreen(X + 4.6, 2.3);
    scene.add.text(dp.x, dp.y - 34, '☕📄', { fontSize: '10px' }).setOrigin(0.5).setDepth(51 + X + 4.6 + 2.4);
    scene.add.text(bunnyScreen(X + 4, 2.65).x, bunnyScreen(X + 4, 2.65).y - 24, 'ELLY', { fontSize: '7px', color: '#ffffff', backgroundColor: '#c8a84a', padding: { x: 2, y: 0 } }).setOrigin(0.5).setDepth(51 + X + 4 + 2.7);
    const ch = piece(50 + X + 4 + 0.6);
    drawIsoBox(ch, X + 4, 0.55, 0.35, 0.12, 40, pink);
    const vc = piece(50 + X + 4 + 3.9);
    drawIsoBox(vc, X + 4.6, 3.6, 0.28, 0.28, 12, pink); drawIsoBox(vc, X + 4.6, 3.85, 0.28, 0.04, 18, pink, 12);
    // Filing cabinet, sofa, trophy shelf, coffee machine, plant, rug, mirror
    const fc = piece(50 + X + 0.35 + 1.5);
    drawIsoBox(fc, X + 0.35, 1.5, 0.3, 0.45, 54, { left: 0xb8b8c0, right: 0x9a9aa0, top: 0xc8c8d0 });
    for (const z of [12, 30, 48]) { const p = bunnyScreen(X + 0.66, 1.5); fc.fillStyle(0xe8509a, 1); fc.fillRect(p.x - 3, p.y - z, 6, 2); }
    const so = piece(50 + X + 0.6 + 4.6);
    drawIsoBox(so, X + 0.15, 4.6, 0.12, 1.1, 28, pink);
    drawIsoBox(so, X + 0.6, 4.6, 0.42, 1.1, 12, pink);
    for (const y of [4.1, 5.1]) drawIsoBox(so, X + 0.55, y, 0.28, 0.4, 4, { left: 0xffffff, right: 0xf0e0e8, top: 0xfff4f8 }, 12);
    const tr = piece(50 + X + 7 + 0.5);
    drawIsoBox(tr, X + 7, 0.4, 0.7, 0.25, 50, { left: 0xf4f1ea, right: 0xd8d4cc, top: 0xffffff });
    scene.add.text(bunnyScreen(X + 7, 0.55).x, bunnyScreen(X + 7, 0.55).y - 58, '🏆🥇🏅', { fontSize: '10px' }).setOrigin(0.5).setDepth(51 + X + 7 + 0.6);
    const cm = piece(50 + X + 6.6 + 5.4);
    drawIsoBox(cm, X + 6.6, 5.4, 0.4, 0.3, 22, { left: 0xf4f1ea, right: 0xd8d4cc, top: 0xffffff });
    drawIsoBox(cm, X + 6.6, 5.35, 0.2, 0.18, 16, pink, 22);
    scene.add.text(bunnyScreen(X + 6.6, 5.4).x, bunnyScreen(X + 6.6, 5.4).y - 46, '☕🍪', { fontSize: '9px' }).setOrigin(0.5).setDepth(51 + X + 6.6 + 5.5);
    drawTree(scene, X + 6.9, 1.8, 0.4);
    const rug = piece(2);
    const rp = (x, y) => bunnyScreen(x, y);
    rug.fillStyle(0xf8c8dc, 1); rug.fillPoints([rp(X + 2.5, 2.9), rp(X + 5.8, 2.9), rp(X + 5.8, 5.2), rp(X + 2.5, 5.2)], true);
    rug.fillStyle(0xffe4f0, 1); rug.fillPoints([rp(X + 2.8, 3.2), rp(X + 5.5, 3.2), rp(X + 5.5, 4.9), rp(X + 2.8, 4.9)], true);
    // Elly at her desk (a TownPerson that stays put), or a sign when she's out
    if (!scene.textures.exists('ellyTex')) makeKeeperTexture(scene, ELLY_DESIGN, 'ellyTex');
    const ellyDesk = new TownPerson(scene, 'ellyOffice', [{ ...ELLY_SEAT }, { x: ELLY_SEAT.x, y: ELLY_SEAT.y + 0.01, wait: 99999 }],
        { texture: 'ellyTex', speed: 0.001, lines: ['*types on the pink laptop* 💻', 'Where did I put my pink pen? 🖊️', 'So many adoption forms, darling 📋', 'Mmm, this coffee is divine ☕', '*hums a little tune* 🎶'] });
    ellyDesk.name = 'Elly'; ellyDesk.talkAs = 'elly';
    ellyDesk.tagText = scene.add.text(0, 0, '👑 Elly (boss)', { fontSize: '9px', color: '#ffffff', backgroundColor: '#e8509acc', padding: { x: 2, y: 1 } }).setOrigin(0.5, 1).setDepth(1440);
    town.people.push(ellyDesk);
    const sp = bunnyScreen(X + 4.2, 2.2);
    const sign = scene.add.text(sp.x, sp.y - 40, 'Back soon 💗', { fontSize: '8px', color: '#2e2b27', backgroundColor: '#fff4f8', padding: { x: 3, y: 2 } }).setOrigin(0.5).setDepth(52 + X + 4.2 + 2.3);
    office = { scene, elly: ellyDesk, sign, panelUsed: false, day: { key: '', report: false, raise: false } };
}

function ellyInOffice() {
    if (welcome || welcomeStay) return true;          // the first-day welcome (below)
    const t = minuteOfDay();
    const atWedding = typeof wedding !== 'undefined' && wedding && wedding.people.length;   // she's a guest (wedding.js)
    return t >= 9 * 60 && t < 17 * 60 + 30 && !keeperNight() && !atWedding && !(typeof elly !== 'undefined' && elly);
}

function openOfficePanel(scene) {
    closePlacePanel();
    office.panelUsed = true;
    const dayKey = typeof today === 'function' ? ymd(today()) : '';
    if (office.day.key !== dayKey) office.day = { key: dayKey, report: false, raise: false };
    const objs = [], D = 1900;
    const add = (o, d = D + 2) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.35).setInteractive(), D);
    add(scene.add.rectangle(400, 300, 360, 270, 0xfff4f8).setStrokeStyle(3, 0xe8509a), D + 1);
    add(scene.add.text(400, 186, '💗 Elly\'s Office', { fontSize: '18px', color: '#c8407a', fontStyle: 'bold' }).setOrigin(0.5));
    const say = text => townSay(office.elly, text);
    const opts = [
        ['👋 Say hello', () => { keeperSay(`Hi Elly! 😊`, 90); scene.time.delayedCall(900, () => say(pick(['Hello darling! 💗 Everything fabulous downstairs?', 'Ah, my favourite keeper! Sit, sit 💕', 'Darling! Have you seen my new pink stapler? 💖']))); }],
        ['📋 Hand in my report', () => {
            if (office.day.report) { say('You already gave me today\'s report, sweetie 📋'); return; }
            office.day.report = true;
            keeperSay('Here\'s today\'s report! 📋', 100);
            const m = typeof ellyMesses === 'function' ? ellyMesses() : 0;
            scene.time.delayedCall(1300, () => {
                if (m <= 1) { say('Spotless! Fabulous work, darling. A little bonus 💰💗'); addCoins(scene, 10, keeper.sprite.x, keeper.sprite.y - 80); }
                else say(`Hmm, ${m} messes on the list, darling. Tut tut! Let's get those sorted 🧹`);
            });
        }],
        ['💰 Ask for a pay rise', () => {
            if (office.day.raise) { say('We talked about this today already, sweetie 💅'); return; }
            office.day.raise = true;
            keeperSay('Erm, Elly… could I have a pay rise? 🥺', 120);
            scene.time.delayedCall(1500, () => {
                if (Math.random() < 0.3) { say('Oh, go on then! You do work hard, darling 💰💗'); addCoins(scene, 20, keeper.sprite.x, keeper.sprite.y - 80); }
                else say(pick(['Not this month, sweetie. Ask me again another day 💅', 'Ooh, cheeky! Let me think about it, darling 😘', 'Budgets are tight, darling… maybe soon! 💗']));
            });
        }],
        ['🍪 Take a biscuit', () => { keeperHold({ emoji: '🍪', keep: true }); keeper.hunger = 0; say('Help yourself, darling! The pink wafers are the best 🍪'); }]
    ];
    opts.forEach(([label, f], i) => {
        const b = add(scene.add.text(400, 228 + i * 38, label, { fontSize: '13px', color: '#ffffff', backgroundColor: '#e8509a', padding: { x: 10, y: 5 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        b.on('pointerdown', () => { closePlacePanel(); f(); });
    });
    const close = add(scene.add.text(400, 410, 'Bye Elly!', { fontSize: '12px', color: '#ffffff', backgroundColor: '#8a5a4a', padding: { x: 8, y: 4 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    close.on('pointerdown', () => closePlacePanel());
    placePanel = objs;
}

function updateEllyOffice(scene) {
    if (!office) return;
    const E = office.elly, here = ellyInOffice();
    E.room = here ? 'ellyOffice' : 'nowhere';
    const on = currentRoomKey === 'ellyOffice';
    office.sign.setVisible(!here);
    // Not at her desk (visiting, at the wedding…): hide her, so there's only ever one Elly
    const gifting = typeof ellyGift !== 'undefined' && ellyGift && ellyGift.E === E;
    if (!gifting) { E.sprite.setVisible(here); if (E.bubble) E.bubble.setVisible(here); }
    if (on && here) E.update();
    E.face = 1;
    const s = bunnyScreen(E.gx, E.gy);
    E.tagText.setPosition(s.x, s.y - KEEPER_H * E.sprite.scaleY - 2).setVisible(on && here);
    if (placePanel && roomTransitioning) closePlacePanel();
    const k = keeper;
    if (!k || !on) return;
    const at = k.room === 'ellyOffice' && k.state !== 'walk' && Math.abs(k.gx - ELLY_DESK_SPOT.x) < 0.9 && Math.abs(k.gy - ELLY_DESK_SPOT.y) < 0.7;
    if (!at) office.panelUsed = false;
    else if (!office.panelUsed && !placePanel && k.player > 0) {
        if (here) openOfficePanel(scene);
        else { office.panelUsed = true; keeperSay('Elly\'s out. "Back soon 💗"', 120); }
    }
}

function createPlaces(scene) { createPostOffice(scene); createEllyOffice(scene); }
function updatePlaces(scene) { updatePost(scene); updateEllyOffice(scene); updateWelcome(scene); }

// ---------------------------
// First time playing: Elly hands over the adoption centre
// ---------------------------
// Owner asked: "if you haven't played before you start at Elly's office and
// she says the adoption centre is yours, and she says the name the person
// chooses". Started by the keeper designer's ✓ Done on the very first visit
// (keeper.js); Elly is at her desk whatever the time while it runs.
let welcome = null;    // { t, step, placed }
let welcomeStay = false;   // after the welcome Elly stays at her desk until you leave the office
function startWelcome(scene) {
    if (!keeper || !office) return;
    welcome = { t: 0, step: 0, placed: false };
    office.panelUsed = true;
    keeper.room = 'ellyOffice';
    if (currentRoomKey !== 'ellyOffice') goToRoom(scene, 'ellyOffice');
}
function updateWelcome(scene) {
    const W = welcome, k = keeper;
    if (welcomeStay && ((!roomTransitioning && currentRoomKey !== 'ellyOffice') || (k && k.room !== 'ellyOffice') || keeperNight())) welcomeStay = false;   // not at night (owner saw Elly talking to no one)
    if (!W || !k || !office) return;
    if (roomTransitioning || currentRoomKey !== 'ellyOffice') { if (!roomTransitioning && currentRoomKey !== 'ellyOffice' && W.placed) welcome = null; return; }
    const E = office.elly, name = keeperDesign.name;
    if (!W.placed) {
        W.placed = true;
        k.room = 'ellyOffice'; k.gx = ELLY_DESK_SPOT.x; k.gy = ELLY_DESK_SPOT.y; k.face = 1;
        k.state = 'idle'; k.timer = 99999; k.onArrive = null; k.job = null;
    }
    office.panelUsed = true;
    if (k.state === 'idle') k.timer = Math.max(k.timer, 600);
    k.talkTimer = Math.max(k.talkTimer || 0, 300);
    W.t++;
    const script = [
        [60, () => townSay(E, `Welcome, ${name}! 💗 I'm Elly, the boss here.`)],
        [230, () => townSay(E, 'I have some wonderful news, darling…')],
        [400, () => townSay(E, `From today, the adoption centre is YOURS, ${name}! 🏡🐾`)],
        [560, () => { keeperSay('Mine?! Really?! 😍', 150); k.state = 'jump'; k.timer = 60; }],
        [720, () => townSay(E, 'Really! Look after the animals and find them loving homes 🐱🐶🐰')],
        [900, () => {
            townSay(E, `Here are the keys! 🔑 Good luck, ${name}! 💖`);
            const s = bunnyScreen(ELLY_DESK_SPOT.x, ELLY_DESK_SPOT.y);
            for (let i = 0; i < 6; i++) {
                const h = scene.add.text(s.x + (Math.random() - 0.5) * 50, s.y - 70, pick(['💖', '🔑', '✨', '💗']), { fontSize: '14px' }).setOrigin(0.5).setDepth(1460);
                scene.tweens.add({ targets: h, y: h.y - 50 - Math.random() * 30, alpha: 0, duration: 1600 + i * 150, onComplete: () => h.destroy() });
            }
            keeperHold({ emoji: '🔑' });
        }],
        [1080, () => { keeperSay('Thank you, Elly! I won\'t let you down! 🐾', 160); k.state = 'wave'; k.timer = 90; }],
        [1260, () => townSay(E, `Off you go, ${name}! The reception is through that door 💗`)],
        [1380, () => {
            keeperHold(null);
            if (typeof calBanner === 'function') calBanner(scene, `🏡 Welcome to ${name}'s Adoption Centre! 🐾`, '#e8509a');
            k.state = 'idle'; k.timer = 60;
            office.panelUsed = true;
            welcome = null; welcomeStay = true;
        }]
    ];
    for (const [at, fn] of script) if (W.t === at) fn();
}
