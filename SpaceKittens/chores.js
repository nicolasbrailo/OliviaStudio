// ===========================
// 🏠 THE HOUSE: two floors with real furniture, and the chores are in it
// ===========================
// Owner: "make the house with 2 floors with actual stuff and make the chores in
// the house". Downstairs: kitchen, table, washing machine. Upstairs: beds,
// wardrobe, toy box, bathroom. Six messes (MESS) come back REMESS after they
// were cleaned (store 'clean'); your muncher cleans them (care.js), or you do.
// In the middle of an adventure 🧹 -> 🏠 beams you there and 🚀 Back beams you
// back to where you were (away, store 'away'; the front door stays shut then,
// because the home planet is the END of the adventure).
// Online the messes are the host's (homes.js homeNews .m, edit `clean`).

const REMESS = 4 * 60000, INSIDE = ['house', 'upstairs'];
const MESS = {
    wash: { room: 'house', at: R => [2.2, 1.6], bits: R => [['🍽️', 1.6, 0.6, 36], ['🥣', 2.5, 0.7, 36]] },
    sweep: { room: 'house', roam: true, at: R => [5, 4], bits: R => [['🍂', 3, 3, 0], ['🕸️', 5.2, 4.2, 0], ['🍂', R.w - 2.4, 6.2, 0], ['💨', 2.6, R.h - 2.3, 0]] },
    bins: { room: 'house', at: R => [4.7, 1.7], bits: R => [['🍌', 4.3, 1.3, 0], ['📰', 5.1, 1.2, 0], ['🥫', 4.6, 0.6, 30]] },
    laundry: { room: 'house', at: R => [1.6, R.h - 1.7], bits: R => [['🧦', 1.5, R.h - 2.4, 0], ['👕', 1.2, R.h - 1.2, 0], ['🧣', 2, R.h - 1, 0]] },
    beds: { room: 'upstairs', at: R => [2, 3.2], bits: R => [['🧦', 0.8, 1, 26], ['🍪', 1.3, 2.2, 26], ['🛌', 1, 1.8, 30]] },
    toys: { room: 'upstairs', at: R => [3, R.h - 2.4], bits: R => [['🧩', 2.4, R.h - 2.9, 0], ['🪀', 3.4, R.h - 1.8, 0], ['🎲', 4.3, R.h - 3, 0], ['🚂', 2, R.h - 1, 0]] } };
const MESS_KEYS = Object.keys(MESS);
let cleaned = store.get('clean', {}), messNet = null, messG = [], messShown = '', messMine = null, away = store.get('away', null), backBtn = null;

const inHouse = () => INSIDE.includes(player.room);
const dirty = k => (isGuest() && messNet ? messNet.includes(k) : Date.now() - (cleaned[k] || 0) > REMESS);
const messNews = () => MESS_KEYS.filter(dirty);
function cleanMess(k) {
    if (!MESS[k]) return;
    if (isGuest()) { if (messNet) messNet = messNet.filter(m => m !== k); homeEdit({ clean: k }); } else { cleaned[k] = Date.now(); store.set('clean', cleaned); }
}

// --- visiting in the middle of an adventure ---

function goVisiting() { if (!atHome(player.room)) { const R = ROOMS[player.room]; away = { room: player.room, x: player.gx - R.x0, y: player.gy - R.y0 }; store.set('away', away); } }
function visitHouse(scene) {
    goVisiting();
    placeInRoom('house', 5, 4.5); Sounds.beam(); lookAtRoom(scene, 'house'); showGoal(); scene.cameras.main.fadeIn(300);
    say(player, 'Time to tidy up!', 2200);
}
function visitOver(scene) {
    const A = away, R = A && ROOMS[A.room]; if (!R) return;
    away = null; store.remove('away');
    placeInRoom(A.room, Phaser.Math.Clamp(fin(A.x, 3), 0.5, R.w - 0.5), Phaser.Math.Clamp(fin(A.y, 3), 0.5, R.h - 0.5));
    if (CITY.includes(A.room)) calmFloor(A.room);
    safeT = Math.max(safeT, 200); Sounds.beam(); lookAtRoom(scene, A.room); showGoal(); scene.cameras.main.fadeIn(300);
}

// --- the furniture (drawn with the rooms, so it fits every size of house) ---

function drawIndoors(scene, R, key) {
    const box = (x, y, w, d, h, c) => isoBox(scene, R.x0 + x, R.y0 + y, w, d, h, c);
    const flat = (x, y, w, d, h, c, a = 1) => { const g = scene.add.graphics().setDepth(h ? boxDepth(R.x0 + x, y, w, d) + 0.02 : 6), P = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]].map(([a1, b1]) => { const q = gridToWorld(R.x0 + a1, R.y0 + b1); return { x: q.x, y: q.y - h }; }); g.fillStyle(c, a).fillPoints(P, true); return g; };
    const put = (e, x, y, h, size = 30) => { const q = gridToWorld(R.x0 + x, R.y0 + y); return scene.add.text(q.x, q.y - h, e, { fontSize: size + 'px', padding: { x: 2, y: 4 } }).setOrigin(0.5, 0.85).setDepth(100 + x + y + (h ? 0.6 : 0)); };
    if (key === 'house') {
        box(0.1, 0.1, 0.9, 0.9, 80, 0xe4eef5); flat(0.2, 1.0, 0.1, 0.02, 50, 0x7a8a95); put('🧲', 0.75, 1, 46, 13);          // fridge
        box(1.05, 0.1, 2.1, 0.9, 34, 0xf2dfc0); flat(1.3, 0.25, 0.9, 0.55, 34, 0xaab8c2); put('🚰', 1.75, 0.3, 36, 20);       // sink
        box(3.2, 0.1, 0.9, 0.9, 36, 0x565866); put('🍳', 3.65, 0.6, 38, 26);                                                 // cooker
        box(4.3, 0.25, 0.6, 0.6, 28, 0x5f9a6a);                                                                            // bin
        for (let i = 0; i < 5; i++) box(R.w - 3.4 + i * 0.6, 0.1, 0.6, 1, 14 + i * 16, i % 2 ? 0xb9854f : 0xc9955c);        // stairs
        box(0.1, 1.7, 0.6, 1.7, 72, 0x9a6b3f); put('📚', 0.4, 2.1, 74, 26); put('🪴', 0.4, 3, 74, 26);
        box(0.1, R.h - 2.7, 0.9, 0.9, 42, 0xf4f6fa); { const q = gridToWorld(R.x0 + 1, R.y0 + R.h - 2.25); scene.add.graphics().setDepth(boxDepth(R.x0, R.h - 2.7, 1, 1) + 0.03).fillStyle(0x8a98a5, 1).fillEllipse(q.x, q.y - 20, 17, 24).fillStyle(0x7fd0f0, 1).fillEllipse(q.x, q.y - 20, 11, 17); } put('🧺', 0.5, R.h - 1.4, 0, 30);          // washing machine
        flat(3.3, 5.1, 3.5, 2.3, 0, 0xffffff, 0.45); box(4.1, 5.6, 1.8, 1.2, 28, 0xb9854f); put('🍎', 4.7, 6.1, 30, 20); put('🌼', 5.4, 6.1, 30, 24);          // table
        for (const [x, y] of [[3.5, 5.95], [6.15, 5.95], [4.8, 7]]) box(x, y, 0.45, 0.45, 17, 0xe0a060);
    } else {
        box(0.2, 0.4, 1.7, 2.5, 24, 0x8a6ad6); flat(0.3, 0.5, 1.5, 0.6, 24, 0xffffff); flat(0.3, 1.2, 1.5, 1.6, 24, 0xb79cf5);          // your bed
        box(2.5, 0.3, 1.2, 1.9, 18, 0xff8fc8); flat(2.6, 0.4, 1, 0.5, 18, 0xffffff); flat(2.6, 1, 1, 1.1, 18, 0xffd0e6); put('🧸', 3.1, 0.7, 20, 22);          // the muncher's
        flat(1.9, 3.4, 3, 2, 0, 0xffe066, 0.5); flat(2.3, 3.8, 2.2, 1.2, 0, 0xffffff, 0.5);
        box(0.1, 3.5, 0.8, 1.6, 82, 0x9a6b3f); put('🎩', 0.5, 4.3, 84, 24);                                                     // wardrobe
        box(0.2, R.h - 1.9, 1.2, 0.9, 26, 0x4a90d9); put('🪁', 0.8, R.h - 1.5, 28, 26);                                          // toy box
        flat(R.w - 4, R.h - 3.8, 3.8, 3.6, 0, 0xd4eef6); for (let i = 1; i < 4; i++) { flat(R.w - 4 + i * 0.95, R.h - 3.8, 0.04, 3.6, 0, 0x9cc8d8); flat(R.w - 4, R.h - 3.8 + i * 0.9, 3.8, 0.04, 0, 0x9cc8d8); }          // bathroom
        box(R.w - 3.3, R.h - 3.5, 2.3, 1.1, 26, 0xffffff); flat(R.w - 3.15, R.h - 3.35, 2, 0.8, 26, 0x8fdcf5); put('🦆', R.w - 1.6, R.h - 2.9, 27, 20); put('🚽', R.w - 0.8, R.h - 1, 0, 34); put('🪥', R.w - 3.4, R.h - 0.7, 0, 24);
        for (let i = 0; i < 4; i++) box(R.w - 4.3, 0.1 + i * 0.28, 0.1, 0.1, 30, 0xc9955c); box(R.w - 3.4, 0.1, 2.6, 0.9, 34, 0xc9955c); put('🪞', R.w - 2.1, 0.6, 36, 30);          // a mirror on a low cupboard
    }
}

// --- the messes: shown, clicked ---

function createChores(scene) {
    backBtn = bigButton(scene, 400, 555, '🚀 Back to the adventure', () => { if (!frozen()) visitOver(scene); }, { depth: 1500, w: 350, color: 0x3a8ad0 }).setVisible(false);
}
function updateChores(scene) {
    if (away && !inHouse()) { away = null; store.remove('away'); }          // you got out another way
    backBtn.setVisible(!!away && inHouse() && !photoing && !sameHost());
    const list = inHouse() ? messNews().filter(k => MESS[k].room === player.room) : [], key = `${player.room},${houseLv},${list}`;
    if (key !== messShown) {
        messShown = key; messG.forEach(b => { scene.tweens.killTweensOf(b); b.destroy(); }); messG = [];
        const R = ROOMS[player.room];
        for (const k of list) MESS[k].bits(R).forEach(([e, x, y, h], i) => {
            const q = gridToWorld(R.x0 + x, R.y0 + y), t = scene.add.text(q.x, q.y - h, e, { fontSize: '26px', padding: { x: 3, y: 5 } }).setOrigin(0.5, 0.85).setDepth(100 + x + y + (h ? 1 : 0)).setInteractive({ useHandCursor: true });
            t.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); if (!frozen() && !eaten && !gobbled) askMess(scene, k); }); messG.push(t);
            if (i === 0) { const m = scene.add.text(q.x, q.y - h - 34, '❗', { fontSize: '20px' }).setOrigin(0.5).setDepth(1439); messG.push(m); scene.tweens.add({ targets: m, y: m.y - 8, duration: 500, yoyo: true, repeat: -1 }); }
        });
    }
    if (messMine) {                                          // you do it yourself
        const M = MESS[messMine], R = ROOMS[M.room], [x, y] = M.at(R);
        if (player.room !== M.room || !dirty(messMine)) messMine = null;
        else if (Math.hypot(player.gx - R.x0 - x, player.gy - R.y0 - y) < 0.5) { cleanMess(messMine); messMine = null; player.waveT = 40; Sounds.pop(); addStars(1, player.sprite.x, player.sprite.y - 70); say(player, 'All clean!', 2000); }
        else if (!player.path.length) messMine = null;
    }
}
function askMess(scene, k) {
    if (baby && baby.hatch <= 0 && !baby.held && !baby.job && !(baby.tired > 0)) { doCare(scene, k); return; }
    const M = MESS[k], R = ROOMS[M.room], [x, y] = M.at(R);
    messMine = k; steerTo(R.x0 + x, R.y0 + y); say(player, 'I will do it!', 1800);
}
