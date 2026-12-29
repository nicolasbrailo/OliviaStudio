// ===========================
// THE 3 CHAPTERS (made of 20 parts)
// ===========================
// Owner asked: "make it so that it is in chapters and there are 20 chapters".
// Later: "make all of the chapters not bonus ones all bunched up into 3
// chapters and you think of scary names" = BIG_CHAPTERS. The player only sees
// those 3; the old 20 are the parts inside them (all code and saves count
// parts), and their names show small on the screen when a part begins.
// chapterNow() works out the chapter from where the story is (dream.js), so
// nothing has to announce it. A new chapter shows a card and is saved
// (store 'chapter' = where Play continues, 'chapterMax' = unlocked in the
// 📖 Chapters menu). startChapter(scene, n) sets the whole story up to
// begin at part n: add a case there when adding a part.

// The names are the owner's own, in their order:
const CHAPTERS = ['The Abandoned City', 'Then Reality', 'The Dolly\'s Song', 'The Case', 'The House', 'Run!', 'More and More',
    'The New Beginning', 'The Family', 'Hide or Die', 'It\'s Not the End', 'When Will It End?', 'Hide or Freak', 'This Is My Town',
    'EEK! He...', 'More Monsters', 'We\'re Trapped', 'It\'s Done, Right?', 'Escape', 'The End'];
const BIG_CHAPTERS = [
    { from: 1, icon: '🌃', name: 'The City That Dreams of You', color: 0x2f3a6a },      // dream, home, work
    { from: 5, icon: '🏚️', name: 'It Is Already Inside', color: 0x6a2432 },             // the house
    { from: 12, icon: '🚪', name: 'Nobody Gets Out', color: 0x4a2a66 }];                 // the real city, the end
const bigOf = part => BIG_CHAPTERS.filter(C => part >= C.from).length;      // part 1-20 -> chapter 1-3 (0 -> 0)
const TALK_CHAPTERS = [1, 12, 17, 20];      // these begin with a conversation; others wait until the talking stops
let chapter = 0, card = null;

function chapterNow() {
    if (phase === 'dream') return 1;
    if (phase === 'morning') return briefed ? 5 : dollMet ? 4 : dollHome ? 3 : 2;
    if (phase === 'house') return !introDone ? 5 : !runDone ? 6 : frontKey ? 11 : 7 + keysFound;
    if (finale) return 15 + finale;
    return winT > 170 ? 15 : hasFuse ? 14 : outsideReady ? 13 : 12;
}
function updateChapter(scene) {
    if (bonus) return;
    const n = chapterNow();
    if (n !== chapter && !dreamEndT && (!talking.on || TALK_CHAPTERS.includes(n))) setChapter(scene, n);
}
function setChapter(scene, n) {
    const big = bigOf(n), isNew = big !== bigOf(chapter);
    chapter = n;
    store.set('chapter', n);
    store.set('chapterMax', Math.max(n, store.get('chapterMax', 1)));
    store.set('partMax', Math.max(n, store.get('partMax', 1)));             // New Game keeps this one (skins.js)
    updateHud();
    if (card) card.destroy();
    const T = (y, s, size, col) => scene.add.text(0, y, s, { fontSize: size, color: col, fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5);
    const c = card = scene.add.container(400, 470, isNew
        ? [T(-24, `Chapter ${big}`, '22px', '#d6cfe4'), T(12, BIG_CHAPTERS[big - 1].name, '36px', '#ff6a5a'), T(46, CHAPTERS[n - 1], '18px', '#ffd76a')]
        : [T(14, CHAPTERS[n - 1], '22px', '#ffd76a')]).setDepth(1490).setAlpha(0);
    c.list.forEach(t => t.setScrollFactor(0)); c.setScrollFactor(0);
    scene.tweens.add({ targets: c, alpha: 1, duration: 350, hold: 2300, yoyo: true, onComplete: () => { if (card === c) card = null; c.destroy(); } });
}

// Everything back to the beginning of the story
function resetStory(scene) {
    clearBonus();
    talking.on = false; talking.then = null; talking.lines = []; talkQueue.length = 0; nextLine(); resetFrights(); resetSecrets();        // nextLine: takes the old speech bubble away
    clearMummies();
    keysFound = 0; night = store.get('night', 1);
    warned = alarmOn = briefed = frontKey = hasFuse = introDone = runDone = outsideReady = towerLit = dollHome = dollMet = false;
    dreamEndT = winT = finale = 0;
    partner.here = true;
    spots.forEach(S => { S.searched = S.hasKey = S.hasFrontKey = S.hasFuse = S.hasExit = false; });
    hideKeys(KEYS_NEEDED);
    Phaser.Utils.Array.GetRandom(spots.filter(S => S.room === 'basement' && S.kind === 'search')).hasFrontKey = true;
    layFamilyDown(); setReal(0);
    redEyes.setVisible(false); houseEyes.setVisible(false); skipBtn.setVisible(false);
    sendMonsterAway(99999);
    goal('');
}
const hushTalk = () => { talking.then = null; endTalk(); };

function startChapter(scene, n) {
    resetStory(scene);
    chapter = 0;
    if (n <= 1) startDream(scene);
    else if (n <= 5) {
        startMorning(scene);
        if (n > 2) alarmOn = false;
        if (n === 3) dollComesHome();
        if (n > 3) { dollMet = true; leaveDoor(scene); }
        if (n > 4) { briefed = true; leaveDoor(scene); }
    } else if (n <= 11) {
        enterHouse(scene);
        hushTalk(); introDone = true;
        if (n === 6) startRun();
        else {
            const have = Math.min(3, n - 7);
            runDone = true;
            spots.filter(S => S.hasKey).slice(0, have).forEach(S => { S.hasKey = false; S.searched = true; });
            keysFound = have; setReal(have);
            goal(have < 3 ? `🔎 Search the house: ${3 - have} more` : '🗝️ Find the front door key in the Basement');
        }
        if (n === 11) {
            frontKey = true; spots.forEach(S => { S.hasFrontKey = false; });
            appearIn(scene, 'basement', 7.5, 2.5); monster.seen = true;
            goal('🏃 Get out! Front door, in the Hall');
            monsterNotices();
        }
    } else if (n === 12) goOutside(scene);
    else {
        keysFound = 3; frontKey = introDone = runDone = outsideReady = true;
        hideFuse(); startCity(scene);
        if (n <= 14) { spawnMummies(); goal('🔌 Find a fuse for the light tower'); }
        if (n >= 14) { spots.forEach(S => { S.hasFuse = false; }); hasFuse = true; goal('💡 Switch on the light tower in the Square'); }
        if (n === 15) {
            winT = 171; towerLit = true; sendMonsterAway(99999);
            appearIn(scene, 'square', 4.5, 6.5);
            goal('🛏️ Look for the family in the Hospital Ward');
        }
        if (n >= 16) {
            familyFound = true; goal(''); hasFuse = false;
            const [room, x, y] = [['ward', 4.5, 5.5], ['hospital', 5.5, 2.5], ['hospital', 4.5, 6.5], ['square', 5.5, 7.5], ['street', 5.5, 6.5]][n - 16];
            appearIn(scene, room, x, y);
            if (n === 17) weAreTrapped(); else if (n === 20) wontPlay(); else startFinale(n - 15);
        }
    }
    setChapter(scene, Math.max(1, n));
}

// 📖 The chapter menu (title screen). Locked until you get there.
function openChapters(scene) {
    const bits = [dimScreen(scene, 5300, 0.94)], close = () => bits.forEach(b => b.destroy()), max = store.get('chapterMax', 1);
    bits.push(scene.add.text(400, 38, '📖 Chapters', { fontSize: '30px', color: '#ffd76a', fontStyle: 'bold' }).setOrigin(0.5).setScrollFactor(0).setDepth(5301));
    BIG_CHAPTERS.forEach((C, i) => {
        const open = max >= C.from;
        const b = bigButton(scene, 400, 140 + i * 130, open ? `${C.icon} Chapter ${i + 1}\n${C.name}` : `🔒 Chapter ${i + 1}\n???`,
            () => { if (open) { close(); closeTitle(); startChapter(scene, C.from); } },
            { depth: 5301, w: 600, h: 110, fontSize: '28px', color: open ? C.color : 0x2a2a32 });
        b.label.setAlign('center').setAlpha(open ? 1 : 0.5);
        bits.push(b);
    });
    const done = storyDone();         // bonus.js
    bits.push(bigButton(scene, 270, 555, '⬅ Back', close, { depth: 5301, w: 200, h: 50, color: 0x6a6a78 }),
        bigButton(scene, 530, 555, done ? '⭐ BONUS' : '🔒 BONUS', () => { if (done) close(); openBonus(scene); }, { depth: 5301, w: 240, h: 50, color: done ? 0x8a6a1e : 0x2a2a32 }));
}

// ---- Chapters 16-20 (finale 1-5) ----
// 16 the light breaks and more monsters come, 17 locked in the hospital,
// 18 out again, "it's done, right?", 19 escape through the Alley, 20 IT asks
// you to play hide and seek, you say no, and it chases you to the van.
let finale = 0, introDone = false, runDone = false, outsideReady = false, dollHome = false, dollMet = false;

function startFinale(step) {
    finale = step;
    if (step === 1) {
        winT = 0; towerLit = false; hasFuse = false;
        sendMonsterAway(99999);
        Sounds.boom();
    }
    if (!mummies.length) spawnMummies(['hospital', 'hospital', 'square', 'square', 'alley', 'alley', 'street']);
    if (step === 2) {
        const wards = spots.filter(S => S.kind === 'search' && ROOMS[S.room].song);
        spots.forEach(S => { S.hasExit = false; }); wards.forEach(S => { S.searched = false; });
        Phaser.Utils.Array.GetRandom(wards).hasExit = true;
    }
    if (step === 5) {
        spots.forEach(S => { if (S.name === 'broken van') S.searched = false; });
        clearMummies();
        monsterNotices();
    }
    goal(['🚪 Get out of the Ward', '🗝️ We\'re trapped! Search for the hospital key', '🚪 Go out to the Square', '🏃 Escape! Alley, then the Street', '🚐 RUN! Square, then the van in the Alley'][step - 1]);
    updateHud();
}
function weAreTrapped() {
    finale = 2;
    Sounds.slam();
    talk([[null, 'SLAM! All the hospital doors locked.'], [partner, 'We are trapped in here! With more monsters!'], [player, 'There must be a key. Search everywhere!']], () => startFinale(2));
}
function wontPlay() {
    finale = 5;
    const R = ROOMS.street;
    Object.assign(monster, { room: 'street', gx: R.x0 + 2.5, gy: R.y0 + 4.5, path: [], state: 'ask', name: 'It', voice: IT_VOICE.voice });
    const scene = player.sprite.scene;
    talk([[monster, 'There you are! Will you play hide and seek with me?']], () => askToPlay(scene, () =>          // secrets.js: yes or no
        talk([[player, 'No! We are tired. We want to go home.'], [monster, 'You will not play?!'],
            [monster, 'Then I will CHASE you!'], [partner, 'The van in the Alley! Run!']], () => startFinale(5))));
}
function updateFinale(scene) {
    if (phase === 'house' && introDone && !runDone && !talking.on && player.room !== 'hall') {      // end of chapter 6
        runDone = true; clearMummies();
        talk([[partner, 'Phew! They did not follow us.'], [player, 'Now we look for clues.']], () => goal('🔎 Search the house: find 3 clues'));
    }
    if (!finale || talking.on) return;
    if (finale === 1 && player.room === 'hospital') weAreTrapped();
    else if (finale === 3 && player.room === 'square') {
        talk([[player, 'We got out! So... it is done, right?'], [partner, 'Right! But now I have to tell you about my dream.'],
            [partner, 'In my dream, only one of us got out of here.'], [IT_VOICE, 'Ready or not, here I come!'], [player, 'It is NOT done! Escape!']], () => startFinale(4));
    } else if (finale === 4 && player.room === 'street') wontPlay();
}
function finaleShut(to) {
    const from = player.room;
    if (finale === 2 && from === 'hospital' && to !== 'ward') return 'Locked! We need the hospital key.';
    if (finale === 4 && from === 'square' && to === 'street') return 'Toilet paper all over the road! Go by the Alley.';
    if (finale === 5 && !seeking && from === 'street' && to === 'alley') return 'Blocked! Go round by the Square!';
    if (finale >= 4 && to === 'hospital') return 'Not back in there!';
    return null;
}
// Chapter 6: toilet paper monsters in the hall
function startRun() {
    introDone = true;
    spawnMummies(['hall', 'hall']);
    goal('🏃 Run! Get into another room!');
}
function storyEnd(scene) {          // you reached the van
    if (ending) return;
    if (seeking) { caption('Not yet! He is still hiding.', 140); return; }
    ending = true; goal('');
    sendMonsterAway(99999);
    talk([[partner, 'It is gone! We lost it! We are safe now.']], () => goodbye(scene, () => finish(scene, false)));
}
