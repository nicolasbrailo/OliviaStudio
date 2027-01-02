// ===========================
// 🎂 YOUR MUNCHER'S NAME AND BIRTHDAY
// ===========================
// Owner: "make the birthday actual 1 a year for your munchers birthday and
// name". The birthday is a real day (the day it hatched, or the one you pick
// under 🧹 -> 🎂). On that day, once a year (baby.party = the year of the last
// one): a party, a song and BIRTHDAY_STARS. It wears a party hat all day.
// Saved with the muncher: name, born 'M-D', party, years.

const BIRTHDAY_STARS = 10, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
let nowDate = () => new Date(), babyTag = null, babyParty = null;
const todayKey = () => { const d = nowDate(); return `${d.getMonth() + 1}-${d.getDate()}`; };
const babyName = () => (baby && baby.name) || 'Your muncher';
function bornOn(s) { const m = /^(\d{1,2})-(\d{1,2})$/.exec(s || ''); return m && m[1] >= 1 && m[1] <= 12 && m[2] >= 1 && m[2] <= MONTH_DAYS[m[1] - 1] ? [+m[1], +m[2]] : null; }
// The birthday in this year (29 February: on the 28th when there is no 29th)
function birthdayIn(year) { const b = bornOn(baby && baby.born); if (!b) return null; const leap = new Date(year, 1, 29).getMonth() === 1; return new Date(year, b[0] - 1, b[0] === 2 && b[1] === 29 && !leap ? 28 : b[1]); }
function daysToBirthday() {
    const n = nowDate(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate()); let b = birthdayIn(t.getFullYear()); if (!b) return null;
    if (b < t) b = birthdayIn(t.getFullYear() + 1);
    return Math.round((b - t) / 86400000);
}
const isBirthday = () => !!baby && !(baby.hatch > 0) && daysToBirthday() === 0;
const birthdayWords = () => { const d = daysToBirthday(); return d === null ? '🎂 Pick its birthday!' : d === 0 ? '🎂 Birthday TODAY!' : d === 1 ? '🎂 Birthday TOMORROW!' : `🎂 in ${d} days`; };

function openBirthday(scene) {
    const P = openPanel(scene, '🎂 Name and birthday'), b = bornOn(baby.born) || [nowDate().getMonth() + 1, nowDate().getDate()];
    let name = baby.name || '', [m, d] = b, chose = !!baby.born;
    P.text(400, 110, "What is your muncher's name?", '22px');
    const box = P.text(400, 165, '', '34px').setColor('#2e2b27').setBackgroundColor('#ffffff').setPadding(18, 8, 18, 8).setInteractive({ useHandCursor: true });
    box.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); if (!scene.sys.game.device.input.touch) return; const t = window.prompt('Name?', name); if (t !== null) { name = t.replace(/[^\p{L}\p{N} ]/gu, '').slice(0, 10); show(); } });
    P.text(400, 245, 'When is its birthday?', '22px');
    const day = P.text(250, 315, '', '34px').setColor('#ffe066'), month = P.text(550, 315, '', '30px').setColor('#ffe066'), soon = P.text(400, 385, '', '20px').setColor('#7dffb0');
    const turn = (dd, dm) => () => { chose = true; m = (m - 1 + dm + 12) % 12 + 1; const n = MONTH_DAYS[m - 1]; d = dd ? (d - 1 + dd + n) % n + 1 : Math.min(d, n); show(); };
    [[175, '◀', -1, 0], [325, '▶', 1, 0], [425, '◀', 0, -1], [675, '▶', 0, 1]].forEach(([x, s, a, c]) => P.button(x, 315, s, turn(a, c), { w: 54, h: 54, color: 0x4a90d9 }));
    const show = () => { box.setText(name + '_'); day.setText(String(d)); month.setText(MONTHS[m - 1]); soon.setText('A party and 10 ⭐, once a year, on the real day!'); };
    const typing = e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Enter') { done(); } else if (e.key === 'Backspace') name = [...name].slice(0, -1).join(''); else if (/^[\p{L}\p{N} ]$/u.test(e.key)) { if (name.length < 10) name += e.key; } else return;
        e.preventDefault(); e.stopImmediatePropagation(); if (P.open) show();
    };
    window.addEventListener('keydown', typing, true);
    P.onClose = () => window.removeEventListener('keydown', typing, true);
    const done = () => { baby.name = name.trim(); baby.born = `${m}-${d}`; saveBaby(); P.close(); Sounds.cheer(); showBubble(baby, baby.name ? `I am ${baby.name}! 💕` : 'A birthday! For me! 💕', 2600); };
    P.button(400, 465, '✔ Save', done, { w: 300, h: 70, fontSize: '28px' }); void chose; show();
}

// Every frame (game.js): the name under it, the party hat, and the party itself
function updateBirthday(scene) {
    if (!baby || baby.hatch > 0) return;
    if (!babyTag) { babyTag = scene.add.text(0, 0, '', { fontSize: '13px', color: '#fff', fontStyle: 'bold', backgroundColor: '#d6458fcc', padding: { x: 5, y: 1 } }).setOrigin(0.5, 0); babyParty = scene.add.text(0, 0, '🎈', { fontSize: '30px', padding: { x: 2, y: 4 } }).setOrigin(0.5, 1); }
    const s = baby.sprite, day = isBirthday();
    babyTag.setVisible(!!baby.name || day).setText((day ? '🎂 ' : '') + babyName()).setPosition(s.x, s.y + 8).setDepth(s.depth + 0.001);
    babyParty.setVisible(day).setPosition(s.x + 30 * babySize() + 8, s.y - 52 * babySize() + Math.sin(scene.time.now / 400) * 5).setDepth(s.depth + 0.002);
    const year = nowDate().getFullYear();
    if (day && baby.party !== year && !baby.held && !baby.job && player.idle < AUTOPILOT_AFTER) birthdayParty(scene, year);
}
function birthdayParty(scene, year) {
    baby.party = year; baby.years = (baby.years || 0) + 1; saveBaby();
    addStars(BIRTHDAY_STARS, baby.sprite.x, baby.sprite.y - 90); baby.glow = 200;
    onlineNews(scene, `🎂 Happy birthday, ${babyName()}! 🎉`);
    say(player, `Happy birthday, ${baby.name || 'little muncher'}!`, 3600); player.waveT = 120;
    [[392, 0], [392, 0.25], [440, 0.5], [392, 1], [523, 1.5], [494, 2], [392, 3], [392, 3.25], [440, 3.5], [392, 4], [587, 4.5], [523, 5]].forEach(([f, t]) => Sounds.tone(f, 0.4, 'triangle', 0.25, t * 0.62, f));
    for (let i = 0; i < 45; i++) scene.time.delayedCall(i * 90, () => { if (baby) floatText(scene, baby.sprite.x + Phaser.Math.Between(-130, 130), baby.sprite.y - Phaser.Math.Between(-10, 120), ['🎉', '🎂', '🎁', '🎈', '🎊'][i % 5]); });
    scene.time.delayedCall(3800, () => { if (baby) showBubble(baby, ['My birthday! Cake! 🎂', 'Is it my party? Yay! 🎉', 'Best. Birthday. EVER! 🎉', 'You remembered. Cool. 💕', 'Another year older! 🎩'][babyAge()], 3200); });
}
