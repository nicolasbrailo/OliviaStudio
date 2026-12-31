// ===========================
// SEARCHING, HIDING, KEYS and THE NIGHT (start / caught / escaped)
// ===========================
// 3 clues (hasKey / keysFound) are hidden in searchable furniture in 3
// different rooms, the front door key (hasFrontKey) in the basement. The
// story itself is in dream.js and chapters.js. Finishing it (store 'night')
// makes the monster a little faster next time.
// Caught = try again from the front door (or the Street); you lose nothing. runOver freezes the game
// while an end screen shows.

const KEYS_NEEDED = 3 /* clues */, SEARCH_FRAMES = 65, REACH = 0.95;
let keysFound = 0, night = store.get('night', 1), runOver = false;
let hud = null, useBtn = null, captionText = null, captionFrames = 0, searchBar = null, endBits = [];

function createSpotsUI(scene) {
    hud = scene.add.text(14, 14, '', { fontSize: '20px', color: '#ffffff', backgroundColor: '#15121ecc', padding: { x: 10, y: 6 } }).setScrollFactor(0).setDepth(1500);
    captionText = scene.add.text(400, 98, '', { fontSize: '20px', color: '#e6dff2', fontStyle: 'italic', align: 'center', stroke: '#000', strokeThickness: 5, wordWrap: { width: 600 } })
        .setOrigin(0.5, 0).setScrollFactor(0).setDepth(1500);
    useBtn = bigButton(scene, 400, 556, '', () => { if (canPlay()) useNearest(); }, { depth: 1500, w: 320, color: 0x4a3a66 });
    useBtn.setVisible(false);
    searchBar = scene.add.graphics().setDepth(1450);
}
function updateHud() { if (bonus) { hud.setText(`${bigChapter ? `🎬 ${bonus.n}/${BONUS.length}` : `⭐ ${bonusBigOf(bonus.n)}/${BONUS_BIG.length}`}   ${bonus.hud()}`); return; } hud.setText(`${phase === 'dream' ? (dreamy() ? '💤 Dream' : '🌃 Outside') : phase === 'morning' ? '☀️ Morning' : finale ? (finale === 2 ? '🗝️ 0/1' : '🏃') : phase === 'city' ? `🔌 ${hasFuse ? 1 : 0}/1` : `🔎 ${keysFound}/${KEYS_NEEDED}${frontKey ? ' 🗝️' : ''}`}   📖 ${Math.max(1, bigOf(chapter))}/${BIG_CHAPTERS.length}`); }
function caption(text, frames = 170) { captionText.setText(text).setAlpha(1); captionFrames = frames; }

function spotDistance(S, who) {
    const cx = Phaser.Math.Clamp(who.gx, S.gx, S.gx + S.w), cy = Phaser.Math.Clamp(who.gy, S.gy, S.gy + S.d);
    return Math.hypot(who.gx - cx, who.gy - cy);
}
function nearestSpot() {
    let best = null, bd = REACH;
    for (const S of spots) {
        if (S.room !== player.room || (S.kind === 'search' && S.searched) || (S.kind === 'alarm' && !alarmOn) || (bonus && !bonus.label(S))) continue;
        const d = spotDistance(S, player) - (S.kind === 'blanket' && !nameKnown() ? 0.8 : 0);          // Kate's blanket wins from the cot, until you know her name
        if (d < bd) { bd = d; best = S; }
    }
    return best;
}
function useNearest() {
    if (player.hidden) { stopHiding(); return; }
    const S = nearestSpot();
    if (S) { player.path = []; useSpot(S); }
}
function useSpot(S) {
    if (player.search) return;
    if (bonus) { if (bonus.label(S)) bonus.use(S); return; }          // bonus.js
    if (seeking && S.kind === 'hide') seekIn(S);          // secrets.js
    else if (finale === 5 && S.name === 'broken van') storyEnd(player.sprite.scene);
    else if (S.kind === 'hide') hideIn(S);
    else if (S.kind !== 'search') storyUse(S);
    else if (S.searched) caption('I already looked in there.');
    else { player.search = { spot: S, t: 0 }; Sounds.creak(0.12); }
}

function hideIn(S) {
    player.hidden = S; player.path = []; player.keysFree = false;
    player.sawHide = monster.room === player.room && (monster.state === 'chase' || monster.state === 'notice');
    Sounds.creak(0.1);
    caption(player.sawHide ? 'Uh oh, it saw you hide!' : 'Shhh... good hiding!');
}
function stopHiding() { player.hidden = null; player.sawHide = false; Sounds.creak(0.08); }

function finishSearch(scene, S) {
    S.searched = true;
    if (S.hasKey) {
        S.hasKey = false; keysFound++; updateHud(); Sounds.keyFound();
        floatText(scene, player.sprite.x, player.sprite.y - 80, '+1 🔎');
        foundClue(keysFound);
    } else if (S.hasFrontKey) { S.hasFrontKey = false; Sounds.keyFound(); foundFrontKey();
    } else if (S.hasExit) {
        S.hasExit = false; Sounds.keyFound();
        floatText(scene, player.sprite.x, player.sprite.y - 80, '+1 🗝️');
        caption('The hospital key! Let us get out!', 200);
        startFinale(3);
    } else if (S.hasFuse) {
        S.hasFuse = false; hasFuse = true; updateHud(); Sounds.keyFound();
        floatText(scene, player.sprite.x, player.sprite.y - 80, '+1 🔌');
        talk([[null, 'You found a fuse!'], [IT_VOICE, 'Hey! This is MY town!'], [player, 'Quick, to the light tower!']], () => { goal('💡 Switch on the light tower in the Square'); wakeMonster(); });
    } else if (phase !== 'dream' && Math.random() < 0.22) {
        Sounds.sting();
        caption(['🕷️ Oh! A tiny spider. Hello!', '🐭 A little mouse! Cute.', '🧦 Just a smelly old sock.'][Math.floor(Math.random() * 3)]);
    } else caption(['Nothing here...', 'Only dust.', 'Empty.'][Math.floor(Math.random() * 3)], 100);
}

function updateSpots(scene) {
    searchBar.clear();
    const Q = player.search;
    if (Q) {
        const f = Math.min(1, ++Q.t / SEARCH_FRAMES), x = player.sprite.x, y = player.sprite.y - 74;
        searchBar.fillStyle(0x000000, 0.8).fillRect(x - 26, y, 52, 9).fillStyle(0xffd76a, 1).fillRect(x - 24, y + 2, 48 * f, 5);
        if (f >= 1) { player.search = null; finishSearch(scene, Q.spot); }
    }
    const S = player.hidden || nearestSpot();
    useBtn.setVisible(!!S && !Q && !talking.on && !dreamEndT && !bomb && !fright);
    if (S) useBtn.label.setText(bonus ? bonus.label(S) || '' : player.hidden ? '👣 Come out' : S.kind === 'hide' ? (seeking ? '🔍 Look inside' : '🙈 Hide') : finale === 5 && S.name === 'broken van' ? '🚐 Drive away!' : STORY_LABELS[S.kind] || SECRET_LABELS[S.kind] || '🔍 Search');
    if (captionFrames > 0 && --captionFrames < 30) captionText.setAlpha(captionFrames / 30);
}

// Put n keys in different rooms (never the bedroom: too easy)
function hideKeys(n) {
    const pool = Phaser.Utils.Array.Shuffle(spots.filter(S => S.kind === 'search' && !['bedroom', 'basement'].includes(S.room) && zoneOf(S.room) === 'house' && !S.hasKey)), used = spots.filter(S => S.hasKey).map(S => S.room);
    for (const S of pool) {
        if (n <= 0) break;
        if (used.includes(S.room)) continue;
        S.hasKey = true; used.push(S.room); n--;
    }
}

function endScreen(scene, title, color, line, button, onClick) {
    const T = (y, s, size, col) => scene.add.text(400, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0).setDepth(4501);
    endBits.push(dimScreen(scene, 4500, 0.96), T(190, title, '54px', color), T(290, line, '22px', '#d6cfe4'),
        bigButton(scene, 400, 410, button, onClick, { depth: 4501, w: 280, color: 0x7a2432 }));
}

function caught(scene) {
    if (runOver) return;
    runOver = true; stopSpeech();
    player.search = null; useBtn.setVisible(false);
    jumpScare(scene, () => endScreen(scene, veryScary ? 'IT FOUND YOU' : 'BOO! FOUND YOU!', veryScary ? '#ff5a4a' : '#ffb35c', phase === 'city' ? (veryScary ? 'Run faster. Back to the Street.' : 'Good try! Back to the Street.') : veryScary ? 'It is still in the house. And so are you.' : 'Good try! Back to the front door.', '👻 Try again',
        () => finale === 5 ? startChapter(scene, 20) : phase === 'city' ? startCity(scene) : backToHall(scene)));
}
