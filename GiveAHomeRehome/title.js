// ===========================
// TITLE SCREEN
// ===========================
// Owner asked: "when you enter the game it says Continue, New Game, Friends
// and Servers, Options". Shown over the (frozen) game on every load:
// - ▶ Continue: carries on with the saved game (first time: design Stella).
// - ✨ New Game: asks first, then wipes every giveAHomeRehome.* save (not the
//   sound setting) and reloads straight into the game (sessionStorage flag
//   skips the title once), where the keeper designer opens.
// - 👥 Friends and Servers: friends = the phone contacts with what they're
//   doing now (replies.js activityOf); click one → into the game with their
//   chat open. Servers: this computer's town (Join = Continue); online
//   servers need a real internet server, so they're shown as "coming soon".
// - ⚙️ Options: sound, Stella's eyes / room view, full screen, redesign
//   Stella, how to play.
// While it's open the clock doesn't run (game.js updateClock) and the
// keys don't walk her (player.js).

let titleOpen = true, titleObjs = [], titleNeedsKeeper = false, soundButton = null;
try { if (sessionStorage.getItem('gahrSkipTitle')) { sessionStorage.removeItem('gahrSkipTitle'); titleOpen = false; } } catch (e) { /* ignore */ }

function titleClear() { titleObjs.forEach(o => o.destroy()); titleObjs = []; }
function tAdd(o, depth = 5001) { titleObjs.push(o.setScrollFactor(0).setDepth(depth)); return o; }

function titleButton(scene, x, y, label, colour, onClick, w = 260) {
    const b = tAdd(scene.add.text(x, y, label, { fontSize: '17px', color: '#ffffff', backgroundColor: colour, padding: { x: 10, y: 8 }, fixedWidth: w, align: 'center', fontStyle: 'bold' })
        .setOrigin(0.5).setInteractive({ useHandCursor: true }), 5003);
    b.on('pointerover', () => b.setScale(1.06));
    b.on('pointerout', () => b.setScale(1));
    b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); if (typeof CatSounds !== 'undefined') { CatSounds.unlock(); if (CatSounds.bell) CatSounds.bell(0.25); } onClick(); });
    return b;
}

function titleBackdrop(scene) {
    const bg = tAdd(scene.add.rectangle(400, 300, 800, 600, 0x1e2a3a, 0.82).setInteractive(), 5000);
    bg.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); });
    return bg;
}

function createTitle(scene) {
    if (!titleOpen) return;
    showTitleMenu(scene);
}

function showTitleMenu(scene) {
    titleClear();
    titleBackdrop(scene);
    // Paw prints drifting about
    for (let i = 0; i < 14; i++) {
        const p = tAdd(scene.add.text(Math.random() * 800, Math.random() * 600, '🐾', { fontSize: (14 + Math.random() * 16) + 'px' }).setAlpha(0.18).setAngle(Math.random() * 60 - 30), 5001);
        scene.tweens.add({ targets: p, y: p.y - 40, duration: 4000 + Math.random() * 3000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    const title = tAdd(scene.add.text(400, 112, 'Give A Home, Rehome', { fontSize: '42px', color: '#ffe8a8', fontStyle: 'bold', stroke: '#5a3a22', strokeThickness: 8 }).setOrigin(0.5), 5002);
    scene.tweens.add({ targets: title, scale: 1.04, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    tAdd(scene.add.text(400, 160, '🐱 🐶 🐰 🐹 🐠 🐴 🐍', { fontSize: '22px' }).setOrigin(0.5), 5002);
    const name = loadKeeper();
    tAdd(scene.add.text(400, 192, name ? `Welcome back, ${name.name}! 💕` : 'An adoption centre full of animals waiting for a home', { fontSize: '13px', color: '#f4f1ea' }).setOrigin(0.5), 5002);
    titleButton(scene, 400, 255, '▶  Continue', '#3a9a5acc', () => closeTitle(scene));
    titleButton(scene, 400, 310, '✨  New Game', '#3a7ad8cc', () => showNewGameConfirm(scene));
    titleButton(scene, 400, 365, `💾  Saved games (${loadSlots().length})`, '#c8862acc', () => showSlots(scene));
    titleButton(scene, 400, 420, '👥  Friends and Servers', '#8a5ad8cc', () => showFriends(scene));
    titleButton(scene, 400, 475, '⚙️  Options', '#6a6a78cc', () => showOptions(scene));
    tAdd(scene.add.text(400, 575, 'Made with love for every cat, dog and bunny 🐾', { fontSize: '10px', color: '#aab4c4' }).setOrigin(0.5), 5002);
}

function closeTitle(scene) {
    titleClear();
    titleOpen = false;
    if (!keeperDesign && !keeperEditor) openKeeperEditor(scene, true);   // first time: design her
}

function showNewGameConfirm(scene) {
    titleClear();
    titleBackdrop(scene);
    tAdd(scene.add.rectangle(400, 290, 480, 250, 0xf4f1ea, 1).setStrokeStyle(4, 0xd8443a), 5002);
    tAdd(scene.add.text(400, 205, '✨ Start a new game?', { fontSize: '22px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0.5), 5003);
    const full = loadSlots().length >= MAX_SLOTS;
    tAdd(scene.add.text(400, 262, (loadKeeper() ? '💾 Your game now is kept safe in a save slot,\nso you can go back to it from 💾 Saved games.' : 'A brand new adoption centre!') + (full && loadKeeper() ? `\n(All ${MAX_SLOTS} slots are full: the oldest one goes.)` : ''), { fontSize: '13px', color: '#5a3a22', align: 'center', lineSpacing: 4 }).setOrigin(0.5), 5003);
    titleButton(scene, 290, 350, '✔ Yes, start again', '#3a9a5a', () => {
        if (!saveToSlot()) { showSlotProblem(scene); return; }
        wipeGame();
        try { sessionStorage.setItem('gahrSkipTitle', '1'); if (online && online.on && online.code) sessionStorage.setItem('gahrJoin', online.code); } catch (e) { /* ignore */ }   // stay in the friend's game
        location.reload();
    }, 215);
    titleButton(scene, 515, 350, '✖ No, go back', '#6a6a78', () => showTitleMenu(scene), 170);
}

function showFriends(scene) {
    titleClear();
    titleBackdrop(scene);
    tAdd(scene.add.text(400, 60, '👥 Friends and Servers', { fontSize: '26px', color: '#ffe8a8', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 5 }).setOrigin(0.5), 5002);
    // Friends
    tAdd(scene.add.rectangle(215, 310, 360, 420, 0xf4f1ea, 0.96).setStrokeStyle(3, 0x8a5ad8), 5002);
    // Pretend people from the phone, not real players (owner thought their real dad was playing)
    tAdd(scene.add.text(215, 115, `📱 ${keeperDesign ? keeperDesign.name + '\'s' : 'Your'} phone (pretend people)`, { fontSize: '15px', color: '#5a3a8a', fontStyle: 'bold' }).setOrigin(0.5), 5003);
    tAdd(scene.add.text(215, 133, 'Real friends play with you in 🌐 Servers →', { fontSize: '10px', color: '#6a6a78' }).setOrigin(0.5), 5003);
    let friends = [];
    try { friends = phoneContacts(); } catch (e) { friends = []; }
    friends.slice(0, 8).forEach((c, i) => {
        const y = 158 + i * 43;
        let doing = '';
        try { doing = typeof activityOf === 'function' ? activityOf(c.id) : ''; } catch (e) { doing = ''; }
        const asleep = typeof keeperNight === 'function' && keeperNight() && c.id !== 'partner';
        const row = tAdd(scene.add.text(50, y, `${c.face || '🙂'} ${c.name}`, { fontSize: '14px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0, 0.5), 5003);
        tAdd(scene.add.text(72, y + 16, asleep ? '🌙 Asleep' : (doing || 'At home'), { fontSize: '10px', color: '#6a6a78', fixedWidth: 210 }).setOrigin(0, 0.5), 5003);
        const msg = tAdd(scene.add.text(370, y + 4, '💬 Message', { fontSize: '11px', color: '#ffffff', backgroundColor: '#8a5ad8', padding: { x: 5, y: 3 } }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true }), 5003);
        msg.on('pointerdown', (p, lx, ly, e) => {
            if (e) e.stopPropagation();
            closeTitle(scene);
            if (keeperDesign && typeof openPhone === 'function') scene.time.delayedCall(200, () => { openPhone(scene); if (phone && phone.view === 'home') { phone.view = 'chat'; phone.contact = c.id; phoneUnread[c.id] = 0; drawPhone(scene); } });
        });
        void row;
    });
    // Servers: the game's own online server (online.js)
    drawServersPanel(scene, o => tAdd(o, 5003), 590, 100, 370, () => showFriends(scene));
    titleButton(scene, 400, 555, '⬅  Back', '#6a6a78', () => showTitleMenu(scene), 160);
}

function showOptions(scene) {
    titleClear();
    titleBackdrop(scene);
    tAdd(scene.add.text(400, 80, '⚙️ Options', { fontSize: '28px', color: '#ffe8a8', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 5 }).setOrigin(0.5), 5002);
    const kn = keeperDesign ? keeperDesign.name : 'Stella';
    const items = [
        () => [`🔊 Sound: ${CatSounds.muted ? 'Off' : 'On'}`, () => {
            CatSounds.unlock(); CatSounds.setMuted(!CatSounds.muted);
            if (soundButton) soundButton.setText(CatSounds.muted ? '🔇' : '🔊');
            if (!CatSounds.muted) CatSounds.meow(1);
        }],
        () => [`🎸 Music: ${music.on ? 'On' : 'Off'}`, () => setMusic(!music.on)],
        () => [`🎥 Camera: ${eyesOn ? kn + '\'s eyes' : 'Room view'}`, () => { if (typeof setEyes === 'function' && eyesButton) setEyes(scene, !eyesOn); }],
        () => ['⛶ Full screen', () => { if (scene.scale.isFullscreen) scene.scale.stopFullscreen(); else scene.scale.startFullscreen(); }],
        () => [`🎨 Change how ${kn} looks`, () => { closeTitle(scene); if (keeperDesign) openKeeperEditor(scene, false); }],
        () => ['❓ How to play', () => showHowTo(scene)],
        () => ['🌍 Language', () => showTitleLanguage(scene)]
    ];
    const draw = () => {
        items.forEach((f, i) => {
            const [label, act] = f();
            titleButton(scene, 400, 140 + i * 56, label, '#3a5a8acc', () => { act(); if (titleOpen && i < 3) showOptions(scene); }, 320);
        });
    };
    draw();
    titleButton(scene, 400, 520, '⬅  Back', '#6a6a78', () => showTitleMenu(scene), 160);
}

function showHowTo(scene) {
    titleClear();
    titleBackdrop(scene);
    tAdd(scene.add.rectangle(400, 290, 600, 420, 0xf4f1ea, 0.97).setStrokeStyle(3, 0x3a7ad8), 5002);
    tAdd(scene.add.text(400, 110, '❓ How to play', { fontSize: '20px', color: '#2a5aa8', fontStyle: 'bold' }).setOrigin(0.5), 5003);
    tAdd(scene.add.text(120, 140, [
        '🚶 Click the floor or use the arrow keys / WASD to walk Stella.',
        '🚪 Walk onto a door mat to go into the next room.',
        '📋 Do the jobs on the to-do list to earn coins 🪙.',
        '🍽️ Open the cupboards for food, feed the animals at meal times.',
        '✋ Drag the hand onto an animal to stroke it.',
        '🛎️ Help adopters at the reception desk find a pet.',
        '💬 Press Enter to talk, 📱 for the phone, 📷 for photos.',
        '🪑 Click a chair or sofa to sit down with a coffee.',
        '🐱 Click a cat, Leo or Stella to see what they can do.'
    ].join('\n'), { fontSize: '13px', color: '#2e2b27', lineSpacing: 9 }), 5003);
    titleButton(scene, 400, 540, '⬅  Back', '#6a6a78', () => showOptions(scene), 160);
}

function showTitleLanguage(scene) {
    titleClear();
    titleBackdrop(scene);
    drawLanguagePicker(scene, (o, d) => tAdd(o, d || 5003), 400, 200, () => showTitleLanguage(scene));
    titleButton(scene, 400, 520, '⬅  Back', '#6a6a78', () => showOptions(scene), 160);
}

// ---------------------------
// Save slots (owner asked: "if you click on New Game it saves your previous
// game in a slot"). Every giveAHomeRehome.* key except the settings is copied
// into `gahrSaveSlots` (not wiped by New Game). 💾 Saved games lists them:
// ▶ Play swaps (the game you have now goes into a slot first, so nothing is
// ever lost), 🗑️ Delete asks "Sure?" first.
// ---------------------------
const SLOT_KEY = 'gahrSaveSlots', MAX_SLOTS = 6;
const SLOT_SETTINGS = ['giveAHomeRehome.muted', 'giveAHomeRehome.lang', 'giveAHomeRehome.eyes'];
function loadSlots() { try { return JSON.parse(localStorage.getItem(SLOT_KEY)) || []; } catch (e) { return []; } }
function gameKeys() { return Object.keys(localStorage).filter(k => k.startsWith('giveAHomeRehome.') && !SLOT_SETTINGS.includes(k)); }
function wipeGame() { try { gameKeys().forEach(k => localStorage.removeItem(k)); } catch (e) { /* ignore */ } }
// The game you have now → a new slot (nothing to keep → fine). False if it didn't fit.
function saveToSlot() {
    const k = loadKeeper();
    if (!k) return true;
    const data = {};
    gameKeys().forEach(key => { data[key] = localStorage.getItem(key); });
    let coinsNow = 0, story = {};
    try { coinsNow = parseInt(data['giveAHomeRehome.coins'], 10) || 0; story = JSON.parse(data['giveAHomeRehome.story'] || '{}') || {}; } catch (e) { /* ignore */ }
    const slots = loadSlots();
    slots.unshift({ name: k.name, sex: k.sex, coins: coinsNow, days: story.days || 0, married: !!story.married, baby: story.baby ? story.baby.name : null, saved: new Date().toDateString().slice(4, 15), data });
    while (slots.length > MAX_SLOTS) slots.pop();
    try { localStorage.setItem(SLOT_KEY, JSON.stringify(slots)); return true; } catch (e) { return false; }
}
function showSlotProblem(scene) {
    titleClear(); titleBackdrop(scene);
    tAdd(scene.add.rectangle(400, 290, 460, 200, 0xf4f1ea, 1).setStrokeStyle(4, 0xd8443a), 5002);
    tAdd(scene.add.text(400, 260, '😟 There isn\'t enough room to keep\nyour game. Delete an old saved game first!', { fontSize: '14px', color: '#5a3a22', align: 'center' }).setOrigin(0.5), 5003);
    titleButton(scene, 400, 340, '◀ Back', '#6a6a78', () => showTitleMenu(scene), 160);
}
function showSlots(scene) {
    titleClear(); titleBackdrop(scene);
    tAdd(scene.add.text(400, 70, '💾 Saved games', { fontSize: '28px', color: '#ffe8a8', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 5 }).setOrigin(0.5), 5002);
    const slots = loadSlots();
    if (!slots.length) tAdd(scene.add.text(400, 250, 'No saved games yet!\nWhen you start a ✨ New Game,\nthe game you had is kept here.', { fontSize: '15px', color: '#f4f1ea', align: 'center', lineSpacing: 6 }).setOrigin(0.5), 5003);
    slots.forEach((S, i) => {
        const y = 130 + i * 62;
        tAdd(scene.add.rectangle(400, y, 600, 54, 0xf4f1ea, 0.95).setStrokeStyle(2, 0xc8862a), 5002);
        const extra = [S.married ? '💍 married' : '', S.baby ? `👶 ${S.baby}` : ''].filter(Boolean).join('  ');
        const nameT = tAdd(scene.add.text(120, y - 11, `${S.sex === 'Male' ? '👦' : '👧'} ${S.name}`, { fontSize: '16px', color: '#2e2b27', fontStyle: 'bold' }).setOrigin(0, 0.5), 5003); nameT.noTr = true;
        tAdd(scene.add.text(120, y + 12, `🪙 ${S.coins}   📅 ${S.days} days   ${extra}   (saved ${S.saved})`, { fontSize: '11px', color: '#6a6a78' }).setOrigin(0, 0.5), 5003);
        titleButton(scene, 580, y, '▶ Play', '#3a9a5a', () => playSlot(scene, i), 90);
        const del = titleButton(scene, 668, y, '🗑️', '#d8443a', () => {
            if (!del.sure) { del.sure = true; del.setText('Sure?'); return; }
            const all = loadSlots(); all.splice(i, 1);
            try { localStorage.setItem(SLOT_KEY, JSON.stringify(all)); } catch (e) { /* ignore */ }
            showSlots(scene);
        }, 70);
    });
    titleButton(scene, 400, 540, '◀ Back', '#6a6a78', () => showTitleMenu(scene), 160);
}
function playSlot(scene, i) {
    const S = loadSlots()[i];
    if (!S) return;
    // Take it out of the list, keep the game you have now in a slot, then load it
    const rest = loadSlots(); rest.splice(i, 1);
    try { localStorage.setItem(SLOT_KEY, JSON.stringify(rest)); } catch (e) { /* ignore */ }
    if (!saveToSlot()) { try { localStorage.setItem(SLOT_KEY, JSON.stringify(loadSlots().concat([S]))); } catch (e) { /* ignore */ } showSlotProblem(scene); return; }
    wipeGame();
    try { Object.entries(S.data).forEach(([k, v]) => localStorage.setItem(k, v)); sessionStorage.setItem('gahrSkipTitle', '1'); } catch (e) { /* ignore */ }
    location.reload();
}
