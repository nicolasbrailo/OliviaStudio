// ===========================
// 🏆 TROPHIES, and 8 golden moons to find
// ===========================
// Owner: "do all of them even the extra 3": trophies for finding secrets. 🏆 on the title screen. A trophy
// is one row in TROPHIES: [id, icon, name, how, is it won?]. Most look at the save; `trophyWin(id)` is for
// things that happen while you play. Store 'trophies' = the won ones, 'moons' = rooms where you found the
// golden moon (MOON_ROOMS: only in the story, in the darkest corner; it twinkles now and then).
// Old saves get what they have already done, without a parade. New Game keeps both.

const MOON_ROOMS = ['alley', 'street', 'ward', 'kitchen', 'library', 'nursery', 'basement', 'bedroom'];
const moonsFound = () => store.get('moons', []), flagged = {};
const TROPHIES = [
    ['wake', '⏰', 'Wake Up!', 'Finish the dream.', () => partWon(1)], ['run', '🏃', 'Out of There', 'Get out of the locked house.', () => partWon(11)], ['end', '🏁', 'The End?', 'Finish the story.', () => storyDone()], ['secret', '🤫', 'You Said Yes', 'Find the secret ending. What do you say when IT asks you to play?', () => !!store.get('endSecret', false)], ['doll', '🪆', 'Her Real Name', 'Find out what the doll is called. Look in the Nursery.', () => !!store.get('dollName', false)],
    ['boss', '✨', 'What the Boss Did', 'Find the 4 clues about why the boss ran away.', () => bossSolved()], ['b1', '🕷️', 'Still Counting', 'Finish bonus chapter 1.', () => bonusWon(12)], ['b2', '🔔', 'She Rattled', 'Finish bonus chapter 2.', () => bonusWon(24)], ['b46', '🌅', 'Good Morning', 'Finish The Night With No Morning.', () => bonusWon(46)], ['b47', '🪑', 'Boss Beater', 'Win against all four bad ones.', () => bonusWon(47)], ['b48', '☂️', 'Home at Last', 'Finish One Too Many.', () => bonusWon(48)],
    ['mask8', '🎭', 'Eight Faces', 'Wear 8 masks in Everybody Is You.', () => store.get('masks', []).length >= 8], ['maskall', '👑', 'Everybody', 'Wear ALL the masks.', () => store.get('masks', []).length >= MASKS.length], ['skin10', '👕', 'Dressing Up', 'Open 10 characters to play as.', () => skinsOpen().length >= 10], ['skinall', '🧥', 'The Whole Wardrobe', 'Open ALL the characters.', () => skinsOpen().length >= PLAY_AS.length], ['power', '⚡', 'Super Suzy', 'Use the powers of 5 different characters.', () => store.get('powersUsed', []).length >= 5],
    ['boo', '👻', 'Boo!', 'Get caught by IT. It happens to everybody!', () => flagged.boo], ['hide', '🙈', 'Shhh!', 'Hide while IT is in the same room, and do not get caught.', () => flagged.hide], ['ultra', '💀', 'Not Scared', 'Finish a bonus part on ULTRA SCARY.', () => flagged.ultra], ['dog', '🐶', 'Good Boy', 'Pluto comes to live with you.', () => !!store.get('pluto', false)], ['again', '🔁', 'One More Time', 'Play the same chapter 5 times.', () => Object.values(store.get('times', {})).some(n => n >= 5)],
    ['two', '👫', 'Better Together', 'Play with 2 players. Cody has to find something!', () => flagged.two], ['save', '🫂', 'I Have Got You', '2 players: help the other one, after IT was scary.', () => flagged.save], ['dress', '👗', 'Very Pretty', 'Put a hat, a coat and shoes on Suzy or Cody.', () => Object.values(store.get('dress', {})).some(d => d[0] && d[1] && d[2])], ['tricks', '🎾', 'Clever Dog', 'Teach Pluto all 3 tricks.', () => ['sit', 'dig', 'fetch'].every(k => trickOf(k) >= LEARN)], ['dug', '🎁', 'Treasure Dog', 'Let Pluto dig up a treasure in all 11 rooms.', () => dugUp().length >= Object.keys(TREASURE).length], ['rush', '👹', 'All at Once', 'Win all the boss fights in a row.', () => flagged.rush || ['all0', 'all1', 'all2'].some(k => store.get('bossTimes', {})[k])],
    ['moon1', '🌙', 'A Golden Moon', 'Find a tiny golden moon. Look in the corners of the story rooms!', () => moonsFound().length >= 1], ['moon4', '🌛', 'Moon Hunter', 'Find 4 golden moons.', () => moonsFound().length >= 4], ['moon8', '🌝', 'All the Moons', 'Find all 8 golden moons.', () => moonsFound().length >= 8]
];
const trophies = () => store.get('trophies', []), trophyWin = id => { flagged[id] = true; };
let trophyBits = [], trophyLine = [], moonText = null, moonT = 0, shhT = 0;

function trophyCheck(scene, quiet) {
    const have = trophies(), got = TROPHIES.filter(([id, , , , ok]) => !have.includes(id) && ok()); if (!got.length) return;
    store.set('trophies', have.concat(got.map(T => T[0]))); if (!quiet) { trophyLine.push(...got); if (trophyLine.length === got.length) trophyParade(scene); }
}
// "You won a trophy": one after the other, at the top, never in the way of a click
function trophyParade(scene) {
    const T = trophyLine[0]; if (!T) return; if ((fright && !runOver) || gamePaused) { scene.time.delayedCall(700, () => trophyParade(scene)); return; }      // not on top of a game or a scare
    const g = scene.add.graphics().setScrollFactor(0).setDepth(4600), t = scene.add.text(400, -40, `🏆 ${T[1]} ${T[2]}`, { fontSize: '22px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setScrollFactor(0).setDepth(4601), w = t.width / 2 + 22, o = { y: -40 };
    const draw = () => { t.setY(o.y); g.clear().fillStyle(0x2a1c36, 0.95).fillRoundedRect(400 - w, o.y - 25, w * 2, 50, 16).lineStyle(3, 0xffd76a, 1).strokeRoundedRect(400 - w, o.y - 25, w * 2, 50, 16); }; draw(); Sounds.coin();
    scene.tweens.add({ targets: o, y: 64, duration: 420, ease: 'Back.out', hold: 2300, yoyo: true, onUpdate: draw, onComplete: () => { g.destroy(); t.destroy(); trophyLine.shift(); trophyParade(scene); } });
}

// ---- The golden moons ----
// The free tile that is farthest from the middle of the room and from all doors
function moonTile(room) {
    const R = ROOMS[room], mats = Object.values(R.links); if (!R.moon) R.moon = freeTiles(room).map(p => ({ ...p, k: Math.hypot(p.gx - R.x0 - R.w / 2, p.gy - R.y0 - R.h / 2) + Math.min(4, ...mats.map(m => Math.hypot(p.gx - R.x0 - m.x, p.gy - R.y0 - m.y))) * 0.8 })).sort((a, b) => b.k - a.k)[0]; return R.moon;
}
function updateMoons(scene) {
    if (!moonText) moonText = scene.add.text(0, 0, '🌙', { fontSize: '17px', padding: { x: 4, y: 4 } }).setOrigin(0.5).setVisible(false);
    const r = player.room, on = !bonus && !titleOpen && MOON_ROOMS.includes(r) && !moonsFound().includes(r); moonText.setVisible(on); if (!on) return;
    const p = moonTile(r), w = gridToWorld(p.gx, p.gy), u = ++moonT % 420; moonText.setPosition(w.x, w.y - 6 + Math.sin(moonT / 24) * 2).setDepth(u < 50 ? 1309 : 100 + p.gx - ROOMS[r].x0 + p.gy - ROOMS[r].y0).setAlpha(u < 50 ? Math.max(0.25, Math.sin(u / 50 * 3.14) * 0.8) : 1);
    if (canPlay() && Math.hypot(player.gx - p.gx, player.gy - p.gy) < 0.8) { store.set('moons', [...moonsFound(), r]); Sounds.keyFound(); floatText(scene, w.x, w.y - 30, `🌙 ${moonsFound().length}/${MOON_ROOMS.length}`); caption('You found a tiny golden moon!', 180); trophyCheck(scene); }
}

// ---- Things that happen while you play ----
const trophyCaught = caught; caught = scene => { const was = runOver; trophyCaught(scene); if (runOver && !was) trophyWin('boo'); };
const trophyPower = usePower; usePower = scene => { const n = powerWho(), was = pow.cool; trophyPower(scene); if (n && (pow.cool > 0 || pow.run) && was <= 0) { const L = store.get('powersUsed', []); if (!L.includes(n)) store.set('powersUsed', [...L, n]); } };
const trophyEnd = bonusEnd; bonusEnd = (scene, ...a) => { if (ultra()) trophyWin('ultra'); trophyEnd(scene, ...a); trophyCheck(scene); };
function updateTrophies(scene) {
    updateMoons(scene); shhT = player.hidden && itAwake() && itHere() && canPlay() ? shhT + 1 : 0; if (shhT > 150) trophyWin('hide');
}
function createTrophies(scene) { trophyCheck(scene, store.get('trophies', null) === null); scene.time.addEvent({ delay: 1000, loop: true, callback: () => { if (!titleOpen && !gamePaused) trophyCheck(scene); } }); }

// ---- 🏆 on the title screen ----
const trophyLabel = () => `🏆 Trophies\n${trophies().length}/${TROPHIES.length}`;
function trophyButton(scene) { const b = bigButton(scene, 132, 282, trophyLabel(), () => openTrophies(scene), { depth: 5001, w: 200, h: 84, color: 0x8a6a1e }); b.label.setAlign('center'); return b; }
function openTrophies(scene) {
    const D = 5300, have = trophies(), bits = [dimScreen(scene, D, 0.96)], put = (o, d = 2) => { o.setScrollFactor(0).setDepth(D + d); bits.push(o); return o; }, text = (x, y, s, size, col, w = 146) => put(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 4, wordWrap: { width: w } }).setOrigin(0.5), 3), g = put(scene.add.graphics(), 1), note = text(270, 552, 'Tap a trophy!', '17px', '#eae4d8', 500);
    text(400, 28, `🏆 ${have.length}/${TROPHIES.length}      🌙 ${moonsFound().length}/${MOON_ROOMS.length}`, '22px', '#ffd76a', 700);
    TROPHIES.forEach(([id, icon, name, how], i) => { const x = 70 + (i % 6) * 132, y = 98 + Math.floor(i / 6) * 90, on = have.includes(id); g.fillStyle(on ? 0x3a2e14 : 0x15121a, 1).fillRoundedRect(x - 63, y - 41, 126, 82, 10).lineStyle(on ? 3 : 2, on ? 0xffd76a : 0x342c3e, 1).strokeRoundedRect(x - 63, y - 41, 126, 82, 10); const o = text(x, y - 14, icon, '30px', '#fff'); if (!on) o.setTint(0x000000).setAlpha(0.8); text(x, y + 24, on ? name : '???', '11px', on ? '#ffe9b0' : '#7a7484', 122); const z = put(scene.add.rectangle(x, y, 126, 82, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 4); z.on('pointerdown', () => { Sounds.pop(); note.setText(on ? `${icon} ${name}\n✅ ${how}` : `🔒 ${how}`); }); });
    bits.push(bigButton(scene, 660, 552, '⬅ Back', () => bits.forEach(b => b.destroy()), { depth: D + 5, w: 220, h: 62, color: 0x6a6a78 }));
}
