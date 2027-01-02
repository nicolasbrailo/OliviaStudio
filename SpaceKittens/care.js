// ===========================
// 🧹 LOOKING AFTER YOUR MUNCHER: scold, chores, bath, play... and naughty babies
// ===========================
// Owner: "make a button were you can scold make them do chores and so on so forth
// to your muncher and sometimes as a baby your muncher eats other people like
// your friend". The 🧹 button opens the menu (CARE). A chore takes JOB frames
// and gives a star, then it is tired (REST). Until it is an adult it sometimes
// GULPS somebody near: a friend (online: event 'eat', the friend's own game
// hides them: gobbled), your robot friend, or a silly thing. It spits them out
// again. Scold it then: baby.good goes up (saved), and it does it less often.

const JOB = 60 * 5, REST = 60 * 12, TIME_OUT = 60 * 12, TUMMY = 60 * 3, NAUGHTY_EVERY = [60 * 30, 60 * 60];
const CARE = [
    ['scold', '😠', 'Scold'], ['praise', '⭐', 'Well done!'], ['out', '🪑', 'Time out'],
    ['sweep', '🧹', 'Sweep'], ['wash', '🍽️', 'Wash up'], ['bins', '🗑️', 'Bins'],
    ['laundry', '🧺', 'Washing'], ['beds', '🛏️', 'Make beds'], ['toys', '🧩', 'Tidy toys'],
    ['bath', '🛁', 'Bath'], ['play', '⚽', 'Play'], ['nap', '💤', 'Nap']];
const CHORES = { sweep: ['🧹', 'Swish, swish!', 'All clean!'], wash: ['🫧', 'Splash! Bubbles!', 'The plates are shiny!'], bins: ['🗑️', 'Pooh, stinky!', 'The bins are empty!'],
    laundry: ['🧦', 'Whose sock is this?', 'Everything smells nice!'], beds: ['🛏️', 'Flap, flap!', 'The bed looks lovely!'], toys: ['🧩', 'This goes in the box...', 'All the toys are away!'] };
const SILLY = ['my shoe 👟', 'a whole bush 🌿', 'my homework 📄', 'a spoon 🥄', 'my sandwich 🥪'];
let careBtn = null, naughtyT = 60 * 30, gobbled = null;

function createCare(scene) { careBtn = iconButton(scene, 768, 416, '🧹', () => { if (!frozen() && !eaten && !gobbled) openCare(scene); }).setVisible(false); }
const naughtyNow = () => !!baby.sin && Date.now() - baby.sin < 40000;
const mood = () => naughtyNow() ? '😈 Naughty! Scold it!' : baby.tired > 0 ? '😴 Tired' : (baby.good || 0) >= 6 ? '😇 Very good' : (baby.good || 0) >= 3 ? '🙂 Quite good' : '😜 Cheeky';

function openCare(scene) {
    const P = openPanel(scene, `🧹 Look after ${baby.name || 'your muncher'}`);
    P.text(245, 104, mood(), '22px').setColor('#7dffb0');
    P.button(595, 104, baby.name ? birthdayWords() : '🎂 Name and birthday', () => { P.close(); if (baby && !(baby.hatch > 0)) openBirthday(scene); }, { w: 340, h: 48, fontSize: '19px', color: 0xe0609f });
    const inside = inHouse(), rows = inside ? CARE : CARE.filter(([k]) => !CHORES[k]), h = sameHost();          // the chores are in the house (chores.js)
    rows.forEach(([k, icon, name], i) => P.button(150 + (i % 3) * 250, 180 + Math.floor(i / 3) * 94, `${icon} ${name}${CHORES[k] ? (dirty(k) ? ' ❗' : ' ✨') : ''}`, () => { P.close(); doCare(scene, k); }, { w: 234, h: 80, fontSize: '20px', color: CHORES[k] ? 0x3a9a5a : ['bath', 'play', 'nap'].includes(k) ? 0x4a90d9 : 0xc0566a }));
    if (inside) P.text(400, 548, '❗ = needs doing    A chore gives you 2 ⭐', '20px');
    else if (h) P.text(400, 420, `The chores are in the house.\nGo there with ${h.name}!`, '22px');
    else { P.button(400, 410, '🏠 Go to the house and do chores', () => { P.close(); visitHouse(scene); }, { w: 560, h: 90, fontSize: '25px' }); P.text(400, 490, 'You can come back here after!', '18px'); }
}
function doCare(scene, k) {
    if (!baby || baby.hatch > 0 || baby.held || baby.job) return;
    const age = babyAge(), say2 = (t, ms = 2600) => showBubble(baby, t, ms), job = (icon, n = JOB, then = () => {}, still = false) => { baby.job = { icon, t: n, then, still }; baby.stay = 0; };
    if (k === 'scold') {
        say(player, naughtyNow() ? 'No! We do NOT eat people!' : 'Hey! Be good!', 2600); player.waveT = 30;
        if (naughtyNow()) { baby.sin = 0; baby.good = Math.min(10, (baby.good || 0) + 2); saveBaby(); scene.time.delayedCall(900, () => { if (baby) say2(['Sorry... 🥺', 'Sorry. It looked yummy.', 'OK, OK, sorry!', 'Ugh, FINE. Sorry. 🙄', 'How rude of me. Sorry!'][age]); }); }
        else scene.time.delayedCall(900, () => { if (baby) say2(['But I did nothing! 😢', 'That is not fair! 😤', 'I am telling everybody! 😤', 'Whatever! You are not the boss of me! 🙄', 'Excuse me? 🎩'][age]); });
        if (age < 2 && Math.random() < 0.5) for (let i = 0; i < 5; i++) scene.time.delayedCall(1000 + i * 350, () => baby && babyTear(scene));
        Sounds.tone(260, 0.3, 'triangle', 0.3, 0, 160);
    } else if (k === 'praise') { say(player, 'You are the best muncher!', 2400); if (!naughtyNow()) { baby.good = Math.min(10, (baby.good || 0) + 1); saveBaby(); } scene.time.delayedCall(900, () => { if (baby) say2('Hee hee! 😊'); }); Sounds.coin(); }
    else if (k === 'out') {                                   // the chair: owner: "time out on a chare no moving and they sometimes cry if child or baby"
        say(player, 'Time out! Sit on the chair!', 2400);
        const cry = age < 2 && Math.random() < 0.6;
        job('💭', TIME_OUT, () => { baby.good = Math.min(10, (baby.good || 0) + (naughtyNow() ? 2 : 0)); baby.sin = 0; saveBaby(); say2(cry ? '*sniff* Sorry... Hug? 🥺' : ['I am good now! 😇', 'Can I play now? 😇', 'FINE. Sorry.', 'Are you done? 🙄', 'I thought about it. 😇'][age]); }, true);
        Object.assign(baby.job, { sit: true, cry, says: cry ? ['Waaah! 😭', 'I want to get DOWN! 😭', 'Boo hoo hoo! 😢', 'It is not FAIR! 😭'] : age < 2 ? ['...', 'Is it over yet?', 'I am bored!'] : age === 2 ? ['This is SO unfair!', 'I did nothing!', 'How long now?'] : age === TEEN ? ['Whatever. 🙄', 'I do not even care.', 'Ugh! So boring!'] : ['Hmm. Yes. I see.', 'A very hard chair.', 'I shall think about it.'] });
        if (inHouse()) { const R = R0(); baby.job.at = [5, R.h - 1.4]; }
    }
    else if (CHORES[k]) {
        const M = MESS[k];
        if (!inHouse()) { say2('The chores are in the house! 🏠'); return; }
        if (M.room !== player.room) { say2(M.room === 'upstairs' ? 'That is upstairs! Come with me! ⬆️' : 'That is downstairs! Come with me! ⬇️'); return; }
        if (!dirty(k)) { say2('That is clean already! ✨'); return; }
        if (baby.tired > 0) { say2(`I am tired! 😴 (${Math.ceil(baby.tired / 60)})`); return; }
        const C = CHORES[k];
        if (age === TEEN && !baby.asked && Math.random() < 0.5) { baby.asked = true; say2(Phaser.Utils.Array.GetRandom(['In a minute... 🙄', 'Later! I am busy!', 'Why ME?'])); return; }          // ask a teenager twice
        baby.asked = false; say2(age === TEEN ? 'Do I HAVE to? 🙄' : C[1]); baby.tired = REST;
        job(C[0], JOB, () => { cleanMess(k); say2(C[2]); addStars(2, baby.sprite.x, baby.sprite.y - 60); }, !M.roam); if (!M.roam) baby.job.at = M.at(ROOMS[M.room]);
    } else if (k === 'bath') { say2('Nooo, water! ... Oh, bubbles! 🫧'); job('🫧', JOB, () => { say2('I smell like flowers! 🌸'); }, true); if (player.room === 'upstairs') baby.job.at = [ROOMS.upstairs.w - 2.2, ROOMS.upstairs.h - 2.1]; Sounds.pop(); }
    else if (k === 'play') { say2('Yay! Catch! ⚽'); player.waveT = 60; job('⚽', JOB, () => say2('Again! Again! 💕')); }
    else if (k === 'nap') { say2('Zzz... 💤'); job('💤', JOB, () => { baby.tired = 0; say2('I am awake! ☀️'); }, true); if (player.room === 'upstairs') baby.job.at = [3.2, 2.5]; }
}

// From updateBaby. true = it is busy and moves itself
function babyBusy(scene) {
    if (baby.tired > 0) baby.tired--;
    const J = baby.job; if (!J) { babyNaughty(scene); return false; }
    if (J.sit && baby.room !== player.room) { /* no moving: it stays on its chair */ } else if (J.at && baby.room !== player.room) { baby.job = null; baby.tired = 0; return false; }          // you left the floor
    const R = ROOMS[J.sit ? baby.room : player.room]; if (!J.sit && baby.room !== player.room) { baby.room = player.room; baby.gx = player.gx; baby.gy = player.gy; }
    const walk = (x, y) => { const dx = x - baby.gx, dy = y - baby.gy, d = Math.hypot(dx, dy); if (d < 0.1) return true; baby.gx += dx / d * Math.min(d, 0.07); baby.gy += dy / d * Math.min(d, 0.07); return false; };
    const going = J.at && !walk(R.x0 + J.at[0], R.y0 + J.at[1]);          // first to the sink, the bins...
    if (J.sit && !going) babyChair(scene, J);
    else if (!going && J.t % 34 === 0) floatText(scene, baby.sprite.x + Phaser.Math.Between(-22, 22), baby.sprite.y - 70 * babySize(), J.icon);
    if (!J.still) { if (!J.to || Math.hypot(J.to.x - baby.gx, J.to.y - baby.gy) < 0.15) J.to = { x: Phaser.Math.Clamp(player.gx + Phaser.Math.FloatBetween(-2.4, 2.4), R.x0 + 0.5, R.x0 + R.w - 0.5), y: Phaser.Math.Clamp(player.gy + Phaser.Math.FloatBetween(-2.4, 2.4), R.y0 + 0.5, R.y0 + R.h - 0.5) }; const dx = J.to.x - baby.gx, dy = J.to.y - baby.gy, d = Math.hypot(dx, dy); baby.gx += dx / d * 0.07; baby.gy += dy / d * 0.07; }
    const w = gridToWorld(baby.gx, baby.gy);
    baby.eggG.setVisible(false); baby.big.setVisible(true).setScale(babySize()); baby.open.setVisible(false); baby.shut.setVisible(true);
    baby.sprite.setAngle(J.cry && !going ? Math.sin(J.t * 0.5) * 3 : 0).setPosition(w.x, w.y - (J.sit && !going ? 17 : J.still && !going ? 0 : Math.abs(Math.sin((going ? scene.time.now / 16 : J.t) * 0.25)) * 8)).setDepth(100 + baby.gx - R.x0 + baby.gy - R.y0);
    if (going) return true;
    if (--J.t <= 0) { baby.job = null; if (J.chair) J.chair.forEach(c => c.destroy()); J.then(); Sounds.pop(); }
    return true;
}

function babyTear(scene) { const s = baby.sprite; floatText(scene, s.x + Phaser.Utils.Array.GetRandom([-16, 16]) * babySize(), s.y - 30 * babySize(), '💧'); }
function babyChair(scene, J) {
    if (!J.chair) {
        const d = 99.9 + baby.gx - ROOMS[baby.room].x0 + baby.gy - ROOMS[baby.room].y0, c = 0xd94f4f;
        J.chair = [isoBox(scene, baby.gx - 0.42, baby.gy - 0.42, 0.84, 0.84, 17, c).setDepth(d), isoBox(scene, baby.gx - 0.42, baby.gy - 0.42, 0.84, 0.14, 62, c).setDepth(d - 0.05)];
        J.talk = 0; Sounds.pop();
    }
    if (J.t % 170 === 60 || J.talk === 0) { showBubble(baby, J.says[J.talk++ % J.says.length], 2200); if (J.cry && baby.room === player.room) Sounds.meow(1.7); }
    if (J.cry && J.t % 16 === 0) babyTear(scene); else if (!J.cry && J.t % 60 === 0) floatText(scene, baby.sprite.x + 30, baby.sprite.y - 70 * babySize(), String(Math.ceil(J.t / 60)));
}

// --- a baby eats anything ---

function babyNaughty(scene) {
    if (baby.hatch > 0 || babyAge() === ADULT || player.idle > AUTOPILOT_AFTER || partying) return;
    if (--naughtyT > 0) return;
    naughtyT = Phaser.Math.Between(...NAUGHTY_EVERY);
    if (Math.random() * 12 < (baby.good || 0)) { showBubble(baby, 'I will NOT eat anybody. 😇', 2400); return; }
    babyEats(scene);
}
function babyEats(scene) {
    const near = T => T && T.room === player.room && Math.hypot(T.gx - player.gx, T.gy - player.gy) < 7, o = friendsIn(player.room).filter(f => near(f) && !f.safe)[0], F = robotFriend();
    baby.sin = Date.now(); Sounds.munch();
    const who = o || (F && F.friend && near(F) ? F : null), spit = name => scene.time.delayedCall(TUMMY * 1000 / 60, () => { if (!baby) return; showBubble(baby, 'Bleh! Burp! 🤢', 2400); Sounds.pop(); if (!who || who === F) say(player, `You ate ${name}! Naughty muncher!`, 3000); });
    if (who) { baby.gx = who.gx; baby.gy = who.gy; baby.stay = TUMMY; }
    baby.glow = TUMMY; showBubble(baby, ['GULP! 😋', 'GULP! I was hungry!', 'GULP! It was a dare!', 'GULP. Whatever. 😎'][babyAge()], 2200);
    if (o) { emitEvent('eat', { id: o.id }); onlineNews(scene, `🙀 Your muncher ate ${o.name}! Press 🧹 and scold it!`); spit(o.name); }
    else if (who) { F.sprite.setAlpha(0); scene.time.delayedCall(TUMMY * 1000 / 60, () => { F.sprite.setAlpha(1); say(F, 'Beep! It is dark in there!', 2400); }); spit('my robot'); }
    else spit(Phaser.Utils.Array.GetRandom(SILLY));
}
// Your friend's baby ate YOU (online.js friendEvent)
function getGobbled(scene, o) {
    if (gobbled || frozen() || eaten || !o.baby || o.room !== player.room) return;
    gobbled = { o, t: TUMMY }; player.path = []; player.sprite.setVisible(false); Sounds.munch();
    onlineNews(scene, `🙀 ${o.name}'s muncher ate you!`);
}
function updateGobbled(scene) {
    if (!gobbled) return;
    player.path = []; player.idle = 0; player.sprite.setVisible(false);
    if (--gobbled.t > 0) return;
    gobbled = null; player.sprite.setVisible(true); safeT = Math.max(safeT, 120); Sounds.pop(); player.waveT = 40;
    say(player, 'Eww! I was in a tummy!', 2600);
}
