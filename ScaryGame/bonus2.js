// ===========================
// BONUS CHAPTERS 6-12 and THE BIG CHAPTER
// ===========================
// Owner: "make more to the stories", then "do all of them in the order and
// connect all of the chapters together into one big chapter":
//   6 who wrote the invitations? (you did, in your sleep)
//   7 where Skitterbone came from: the toymaker; it becomes your friend
//   8 the lost boy's name (BOY_NAME), the toymaker was his grandpa
//   9 your partner's secret: follow him, freeze when he looks back
//  10 the King of Toilet Paper in his secret base
//  11 under the city: the other you does everything mirrored
//  12 the phone call: another house, 3 more dolls, "to be continued"
// Each one ends with something that starts the next. THE BIG CHAPTER
// (startBig) plays all of them (also bonus3.js) in a row with BRIDGES between them and no end
// screens; store 'bigPart' = where it goes on. Chapter 20 leads into it.
// Same engine as bonus.js. New rooms (room.js, extra: true): toyshop, base,
// under, other, upstairs.

const BOY_NAME = 'Max';              // the owner: "the name max suits him so max it is"
BONUS.push('Who Wrote the Letters?', 'The Toymaker', 'The Lost Boy\'s Name', `${PARTNER_NAME}'s Secret`, 'The Toilet Paper King', 'Under the City', 'The Phone Call');
const TOYMAKER = { name: 'Toymaker', voice: { v: 'norman', rate: 0.95 } }, SISTER = { name: 'Sister', voice: { v: 'kathleen', rate: 0.75 } };
const BRIDGES = ['', 'Skitterbone remembers a little girl who lived here...', 'But the story began long before Kate...', 'And then, one night, everybody got an invitation.', 'After the party you were so tired. You closed your eyes...',
    'You woke up. But the invitations were still on the table!', 'Somebody whispered to you in your sleep. It had a music box...', 'Now Skitterbone is on your team. And one boy still has no name.', `${BOY_NAME} has his name back. But where does ${PARTNER_NAME} go at night?`,
    'Toilet paper in the house? There is only one place it can come from!', 'The King was scared of something under the city...', 'You climbed back up, and you went home. Then...'];
let bigChapter = false;

function startBig(scene, n = store.get('bigPart', 1)) { bigChapter = true; startBonus(scene, n); }
// Black screen with one line of story, then the next part
function bridgeTo(scene, n) {
    crawler.room = null; goal('');
    if (bigChapter) store.set('bigPart', n); else setBonusAt(bonusBigOf(n), n);
    beginFright('bridge', t => {
        blackWant = 1;
        if (t === 30) caption(BRIDGES[n - 1], 230);
        if (t > 250) startBonus(scene, n, true);
    });
}

// ---- Helpers ----
function chooseMany(question, options) {
    const scene = player.sprite.scene;
    beginFright('bonusChoice', () => {});
    const own = [scene.add.text(400, 352, question, { fontSize: '26px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0).setDepth(1500),
        ...options.map(([label, f], i) => bigButton(scene, i % 2 ? 570 : 230, 420 + Math.floor(i / 2) * 82, label, () => { dropBits(own); endFright(); f(); }, { depth: 1500, w: 300, h: 66, color: 0x4a3a66 }))];
    bonusBits.push(...own);
}
// Things to pick up in different rooms: [room, emoji, lines to say, [x, y]]
function collect(list, after) {
    const B = bonus, show = () => goal('🔎 ' + B.items.filter(o => o.t.visible).map(o => `${o.t.text} ${ROOMS[o.room].name}`).join('  '));
    B.total = list.length; B.have = 0;
    for (const [room, emoji, lines, at] of list) addItem(room, emoji, () => {
        B.have++; updateHud();
        floatText(player.sprite.scene, player.sprite.x, player.sprite.y - 80, emoji);
        talk(lines, () => { if (B.have < B.total) show(); else after(); });
    }, at);
    show();
}
function addSkitter() {
    const s = addCast('Skitterbone', 'crawlTex', DARK_VOICE.voice, player.room, 1.5, 1.5, { crawls: true, follow: true, speed: 0.05, delay: 0, walkT: 0 });
    s.sprite.setScale(1.6); standNear(s, 3);
    return s;
}
function followStep(o) {                // bonus.js updateBonus, for cast with follow: true
    if (o.room !== player.room) { if (--o.delay <= 0) { standNear(o, 2); o.delay = 35; } return; }
    o.delay = 35;
    if (o.walkT % 20 === 0 && Math.hypot(o.gx - player.gx, o.gy - player.gy) > 2.4) { walkTo(o, player.gx, player.gy); o.path = o.path.slice(0, -1); }
}
const spotIs = (S, name, room) => S.name === name && (!room || S.room === room);

// ---- 6. Who wrote the letters? ----
function bonusLetters(scene) {
    const B = bonus;
    B.night = 0.5; partner.here = true;
    appearIn(scene, 'hall', 7.5, 2.5);
    B.hud = () => `💌 ${B.have || 0}/4`;
    B.shut = to => to === 'basement' ? 'There are no letters down there.' : null;
    B.run = () => { if (B.step === 1 && player.room === 'hall') { B.step = 2; goal(''); quiz(true); } };
    const quiz = first => {
        if (first) {
            B.kate = addCast('Kate', 'kin2', KATE_VOICE, 'hall', 3.5, 3.5); B.chief = addCast('Boss', 'bossTex', { v: 'lessac', rate: 1 }, 'hall', 6.5, 6.5);
            talk([[player, 'I called everybody here. Please write your name for me.'], [B.chief, 'All right, detective. But it was not me.'], [player, 'Now I can look at the handwriting...']], () => quiz(false));
            return;
        }
        const wrong = lines => () => talk(lines, () => quiz(false));
        chooseMany('💌 Who wrote the letters?', [['👧 Kate', wrong([[B.kate, 'Me? I always write with a pink pencil!'], [player, 'That is true. And these letters are blue.']])],
            ['💼 The boss', wrong([[B.chief, 'Nobody can read my writing. Not even me!'], [player, 'That is true. These letters are very neat.']])],
            [`🕵️ ${PARTNER_NAME}`, wrong([[partner, 'I cannot even spell invitation!'], [player, 'That is true. It cannot be you.']])],
            ['😨 ...ME?', itWasMe]]);
    };
    const itWasMe = () => talk([[player, 'The blue pen is mine. And this is my own handwriting!'], [partner, 'But when did you write them?']], () => {
        partner.here = false;
        beginFright('bonusWalk', t => {
            blackWant = t < 100 || t > 400 ? 1 : 0;
            if (t === 1) closeText.setText('That night...');
            if (t === 90) {
                closeText.setText(''); cast.forEach(o => { o.here = false; });
                appearIn(scene, 'flat', 6.5, 4.5, 900); B.night = 0.7; player.sprite.setAlpha(0);
                const me = B.me = addCast('Me', 'playerTex', MY_VOICE, 'flat', 1.5, 3.5, { speed: 0.02, always: true }); walkTo(me, ROOMS.flat.x0 + 3.5, 1.5);
            }
            if (t === 130) caption('You get out of bed. But your eyes are closed.', 150);
            if (t === 280) { caption('And something is whispering the words to you...', 160); Sounds.scrape(); }
            if (t > 460) { player.sprite.setAlpha(1); endFright(); talk([[player, 'I wrote them in my sleep!'], [player, 'And somebody told me what to write. I remember the music...']], () => bonusEnd(scene, 'IT WAS YOU!', 'You wrote every letter in your sleep.\nBut who was whispering? 🎵')); }
        });
    });
    talk([[partner, 'Somebody invited us all to that party. But who?'], [player, 'Look, the other letters are torn into pieces.'], [partner, 'Then let us find the pieces!']], () => collect([
        ['hall', '💌', [[player, 'It says: Dear detective, please come.'], [partner, 'It is written with a blue pen.']], [2.5, 7.5]], ['kitchen', '💌', [[player, 'This one says: Bring your music box.'], [partner, 'So Skitterbone was invited too!']]],
        ['library', '💌', [[player, 'It smells like soap. I know that smell from somewhere.']]], ['nursery', '💌', [[player, 'It says: Do not tell the detective who I am.'], [partner, 'Tell the detective? But that is you!']]]],
    () => { B.step = 1; goal('🕵️ Go to the Hall. Who did it?'); }));
}

// ---- 7. The toymaker ----
function bonusToymaker(scene) {
    const B = bonus, read = {};
    B.night = 0.55; partner.here = true;
    appearIn(scene, 'street', 9.5, 4.5);
    B.hud = () => B.step === 3 ? `⚙️ ${B.have || 0}/3` : `🧸 ${Object.keys(read).length}/3`;
    const NOTES = {
        workbench: [[player, 'These are plans for a toy. It has long arms and a music box.'], [TOYMAKER, 'I will build a friend for lonely children.'], [TOYMAKER, 'It can count to ten, so they can play hide and seek.']],
        'old till': [[player, 'Here is his diary.'], [TOYMAKER, 'I gave the toy to my grandson. He loves it so much!'], [TOYMAKER, 'Today they went to play in the old house.']],
        'toy shelf': [[player, 'This is the last page.'], [TOYMAKER, 'My grandson never came home from the old house.'], [TOYMAKER, 'And the toy is still in there, counting and counting.']]
    };
    B.label = S => B.step === 0 && S.kind === 'toyshop' || B.step === 4 && S.kind === 'toyshop' ? '🧸 Go in' : B.step === 1 && NOTES[S.name] && !read[S.name] ? '📖 Read' : B.step === 3 && S.kind === 'toyout' ? '🚪 Go out' : null;
    B.use = S => {
        if (S.kind === 'toyshop') {
            Sounds.creak(0.3); appearIn(scene, 'toyshop', 5.5, 4.5);
            if (B.step === 4) { B.step = 5; fixed(); return; }
            B.step = 1; talk([[partner, 'Nobody has been in here for a hundred years.'], [player, 'Look at all the old toys. Let us read everything!']], () => goal('📖 Read 3 things in the toy shop'));
        } else if (S.kind === 'toyout') { Sounds.creak(0.2); appearIn(scene, 'street', 7.5, 2.5); } else { read[S.name] = true; updateHud(); talk(NOTES[S.name], () => { if (Object.keys(read).length === 3) skitterComes(); }); }
    };
    const skitterComes = () => {
        B.step = 2; goal(''); Sounds.scrape();
        const S = B.skit = addSkitter(); S.follow = false;
        talk([[partner, 'Skitterbone! It is right behind you!'], [player, 'Wait. You are not a monster. You are a toy!'], [S, 'He told me to count until I find the boy.'], [S, 'I looked for such a long time. I only wanted to help.'],
            [player, 'Nobody ever told you that the game is over.'], [S, 'My box is broken too. It can only play the sad song.'], [player, 'Then we will fix it for you!']], () => {
            B.step = 3; updateHud();
            collect([['street', '⚙️', [[partner, 'One little wheel for a music box!']]], ['alley', '⚙️', [[player, 'Here is another wheel.']]], ['square', '⚙️', [[partner, 'This one is all shiny. It must be the last one.']]]], () => { B.step = 4; goal('🧸 Back to the toy shop in the Street!'); });
        });
    };
    const fixed = () => {
        const S = B.skit; standNear(S); goal('');
        talk([[player, 'We found all the wheels. Now hold still, please.'], [null, '*click, click, click*']], () => {
            S.dance = true; B.quiet = true; B.tune = 300; Sounds.cheer();
        });
    };
    B.run = () => { if (B.tune > 0) { partyTune(B.tune); if (--B.tune === 0) { B.skit.dance = false; talk([[B.skit, 'A happy song! I had forgotten that I knew one.'], [B.skit, 'But what do I do now, when I do not have to count?'], [player, 'You can be a detective, like us!'], [B.skit, 'Then I will help you. There is a boy, and he has no name.']], () => bonusEnd(scene, 'A NEW DETECTIVE!', 'Skitterbone is not a monster any more.\nIt is on your team! 🕷️🔍')); } } };
    talk([[player, 'The music in my dream came from this street.'], [partner, 'Look at that door. It is an old toy shop!']], () => goal('🧸 Go into the old toy shop'));
}
function partyTune(t) {
    const TUNE = [72, 76, 79, 76, 77, 81, 79, 0, 74, 77, 81, 77, 79, 76, 72, 0], n = t % 15 === 0 && TUNE[(t / 15) % 16];
    if (n && Sounds.ready('party', 50)) Sounds.tone(440 * 2 ** ((n - 69) / 12), 0.22, 'triangle', 0.18);
}

// ---- 8. The lost boy's name ----
function bonusName(scene) {
    const B = bonus, L = BOY_NAME.toUpperCase().split('');
    B.night = 0.5; partner.here = true; B.wait = 0;
    appearIn(scene, 'hall', 7.5, 3.5);
    const skit = addSkitter();
    B.hud = () => `🔤 ${L.slice(0, B.have || 0).join(' ') || '?'}`;
    B.shut = to => to === 'basement' && B.step < 1 ? 'He is down there. First we find out his name!' : null;
    B.run = () => {
        if (B.step !== 1) return;
        if (monster.state !== 'ask') Object.assign(monster, { room: 'basement', gx: ROOMS.basement.x0 + 4.5, gy: 5.5, path: [], state: 'ask', name: 'It', voice: IT_VOICE.voice });
        if (player.room === 'basement' && ++B.wait > 40) { B.step = 2; goal(''); talk([[monster, 'Hello again. Did you come to play?'], [player, 'We came to give you something. It is your name!'], [monster, 'My name? I forgot it so long ago...']], ask); }
    };
    const wrong = () => talk([[monster, 'No... That is not me.'], [skit, 'Look at the letters again, detective.']], ask);
    const ask = () => chooseMany(`What is his name?   ${L.join(' ')}`, Phaser.Utils.Array.Shuffle([['Sam', wrong], [BOY_NAME, right], ['Tom', wrong], ['Leo', wrong]].map(([n, f]) => [n, f])));
    const right = () => {
        const gx = monster.gx, gy = monster.gy;
        sendMonsterAway(1e9); Sounds.keyFound();
        const boy = addCast('Boy', 'boyTex', BOY_VOICE, 'basement', gx - ROOMS.basement.x0, gy);
        for (const k of [-16, 0, 16]) floatText(scene, boy.sprite.x + k, boy.sprite.y - 90, '✨', '#ffd76a');
        talk([[boy, `That is it! My name is ${BOY_NAME}!`], [boy, 'And now I remember everything. My grandpa made toys!'], [skit, `I found you, ${BOY_NAME}. I counted, and I found you.`], [boy, 'You looked for me all this time? You are my best friend.'],
            [partner, 'I am not crying. I have dust in my eyes.'], [player, PARTNER_NAME + ', where are you going? It is the middle of the night!']], () => bonusEnd(scene, `HIS NAME IS ${BOY_NAME.toUpperCase()}`, `He is not lost any more.\nBut ${PARTNER_NAME} ran off into the night... 🌙`));
    };
    talk([[skit, 'The lost boy lives in the basement. He forgot his own name.'], [player, 'Then we will find it. Look for his old things!']], () => collect([
        ['bedroom', '🎒', [[player, 'His old school bag! There is one letter left on it.'], [null, `🔤 "${L[0]}"`]]], ['library', '📷', [[partner, 'A photo of a boy with a very strange toy.'], [skit, 'That is me! I look so young in that picture.'], [null, `🔤 "${L[1]}"`]]],
        ['kitchen', '🎂', [[player, 'A birthday card with a cake on it.'], [null, `🔤 "${L[2]}"`]]]], () => { B.step = 1; goal(`🔤 ${L.join(' ')}   Tell him his name! Basement`); }));
}

// ---- 9. My partner's secret ----
// Red light, green light: he walks, stops, "?", then looks back. Stand still!
function bonusSecret(scene) {
    const B = bonus, ROUTE = [['square', 7.5, 6.5, 9.5, 7.5, 'alley'], ['alley', 4.5, 5.5, 7.5, 5.5, 'street'], ['street', 9.5, 3.5, 5.5, 6.5, null]];
    B.night = 0.5; B.leg = 0;
    const pal = B.pal = addCast('Partner', 'partnerTex', { v: 'ryan', rate: 1.05 }, 'square', 7.5, 6.5, { speed: 0.022 });
    const begin = leg => {
        const [room, x, y, px, py] = ROUTE[leg];
        B.leg = leg; B.look = 0; B.next = 150;
        appearIn(scene, room, px, py, 500);
        Object.assign(pal, { room, gx: ROOMS[room].x0 + x, gy: y, path: [], here: true });
    };
    B.hud = () => B.step === 0 ? '👣 Follow him' : '🤫';
    B.shut = to => B.step === 0 && to !== ROUTE[B.leg][5] ? 'He did not go that way.' : B.step === 0 && pal.here ? 'Wait until he has gone through.' : null;
    B.label = S => B.step === 1 && S.kind === 'house' ? '🔑 Go in, very quietly' : null;
    begin(0);
    B.run = () => {
        if (B.step !== 0) return;
        const [room, , , , , to] = ROUTE[B.leg];
        if (player.room !== room) { begin(B.leg + 1); return; }
        if (!pal.here) return;
        const still = player.gx === B.px && player.gy === B.py; B.px = player.gx; B.py = player.gy;
        if (B.look > 0) {
            B.look--; pal.path = [];
            if (B.look === 119) { floatText(scene, pal.sprite.x, pal.sprite.y - 80, '❓', '#ffd76a'); caption('FREEZE! Do not move!', 110); }
            if (B.look === 75) pal.sprite.setFlipX(player.sprite.x < pal.sprite.x);
            if (B.look < 75 && !still) { seen('He saw you move!'); return; }
            return;
        }
        if (nearTo(pal, 1.1)) { seen('Too close!'); return; }
        if (--B.next <= 0) { B.look = 120; B.next = 130 + Math.floor(Math.random() * 110); return; }
        const L = to ? ROOMS[room].links[to] : { x: 4, y: 1 }, R = ROOMS[room];
        if (!pal.path.length) walkTo(pal, R.x0 + L.x, L.y);
        if (Math.floor(pal.gx - R.x0) === L.x && Math.floor(pal.gy) === L.y) {
            pal.here = false; Sounds.creak(0.2);
            if (to) goal(`👣 He is gone! Quick, to the ${ROOMS[to].name}`); else { B.step = 1; updateHud(); goal('🔑 He went into the locked house! Go in'); }
        }
    };
    const seen = words => { say(pal, 'Huh? Is somebody there?'); tryAgain(scene, words, () => { begin(B.leg); goal('👣 Follow him. FREEZE when you see ❓'); }); };
    B.use = () => {
        B.step = 2; goal(''); Sounds.creak(0.2); B.night = 0.35;
        appearIn(scene, 'hall', 7.5, 2.5);
        const kate = addCast('Kate', 'kin2', KATE_VOICE, 'hall', 3.5, 3.5), boy = addCast('Boy', 'boyTex', BOY_VOICE, 'hall', 2.5, 4.5);
        Object.assign(pal, { room: 'hall', gx: ROOMS.hall.x0 + 4.5, gy: 3.5, path: [], here: true });
        talk([[pal, 'And they all lived happily ever after. The end.'], [kate, 'Again! Read it again, please!'], [player, 'You come here every night to read them a story?'], [pal, 'Oh! You followed me. Yes, that is my secret.'],
            [pal, 'I did not want them to be alone in the dark.'], [player, `${PARTNER_NAME}, that is the nicest secret in the whole world.`], [boy, 'But something else was here tonight. Look at the floor!'], [pal, 'Toilet paper. It is all over the house!']],
        () => bonusEnd(scene, 'A KIND SECRET', `${PARTNER_NAME} reads bedtime stories to ghosts. 📖\nBut who left the toilet paper? 🧻`));
    };
    talk([[player, `${PARTNER_NAME} sneaks out every night. I will follow him.`], [player, 'When he looks back, I have to stand very still.']], () => goal('👣 Follow him. FREEZE when you see ❓'));
}

// ---- 10. The Toilet Paper King ----
function bonusKing(scene) {
    const B = bonus;
    B.night = 0.5; partner.here = true;
    appearIn(scene, 'alley', 4.5, 4.5);
    const skit = addSkitter();
    let king = null;
    B.hud = () => `💧 ${B.have || 0}/3`;
    B.shut = () => 'The paper goes to the van. Look there first!';
    B.label = S => B.step === 1 && spotIs(S, 'broken van') ? '🧻 Climb in' : null;
    const enter = () => {
        appearIn(scene, 'base', 1.5, 5.5);
        Object.assign(king, { room: 'base', gx: ROOMS.base.x0 + 9.5, gy: 5.5, path: [], wait: 160 });
    };
    B.use = () => {
        B.step = 2; Sounds.creak(0.3); goal(''); partner.here = false; skit.here = false; skit.follow = false; B.night = 0.35;
        king = addCast('King', 'mummyTex', { v: 'hfc_male', rate: 0.85 }, 'base', 9.5, 5.5, { speed: 0.02 }); king.sprite.setScale(3.1);
        enter(); spawnMummies(['base', 'base']);
        talk([[player, 'A secret base! It is made of toilet paper!'], [king, 'WHO is walking on my royal paper?'], [player, 'He is enormous! But paper does not like water...']], () => {
            B.step = 3;
            const wet = [[player, 'Got one! Two more buckets.']];
            collect([['base', '💧', wet, [4.5, 1.5]], ['base', '💧', [[player, 'One more bucket!']], [5.5, 8.5]], ['base', '💧', [[player, 'That is all of them. Now, SPLASH!']], [9.5, 2.5]]], splash);
            goal('💧 Get 3 buckets of water. Run from the King!');
        });
    };
    B.run = () => {
        if (B.step !== 3) return;
        if (king.wait > 0) { king.wait--; return; }
        if (king.walkT % 25 === 0) walkTo(king, player.gx, player.gy);
        if (king.walkT % 40 === 0 && king.path.length) Sounds.step(0.4);
        if (nearTo(king, 0.95)) tryAgain(scene, 'All wrapped up!', enter);
    };
    const splash = () => {
        B.step = 4; goal(''); clearMummies(); king.path = [];
        beginFright('bonusSplash', t => {
            if (t === 1) Sounds.sand();
            if (t % 8 === 0 && t < 120) floatText(scene, king.sprite.x + Math.random() * 90 - 45, king.sprite.y - 40 - Math.random() * 80, '💧', '#ffffff');
            king.sprite.setScale(Math.max(0.8, 3.1 - t / 45));
            if (t < 130) return;
            endFright(); standNear(king);
            talk([[player, 'The King is tiny! He was only wrapped in lots of paper.'], [king, 'Please do not tell anybody that I am so small.'], [player, 'Why did you drop that bomb on our city?'], [king, 'It was our home, falling down. We ran away from below.'],
                [king, 'Under the city there is another city. And there is another YOU.'], [player, 'Another me? Now I have to see that.']], () => bonusEnd(scene, 'THE TINY KING', 'You can stay in our city, little King. 👑🧻\nBut what is UNDER the city?'));
        });
    };
    talk([[partner, 'All the toilet paper goes into that old van.'], [skit, 'I can smell paper. A lot of paper.']], () => { B.step = 1; goal('🧻 Climb into the broken van'); });
}

// ---- 11. Under the city ----
// The other you is always on the opposite side: walk so that IT reaches the stars
function bonusUnder(scene) {
    const B = bonus, U = ROOMS.under;
    B.night = 0.5; partner.here = true;
    appearIn(scene, 'square', 8.5, 7.5);
    B.hud = () => `⭐ ${B.stars || 0}/3`;
    B.shut = () => 'First I want to look at the fountain.';
    const down = () => {
        partner.here = false; B.purple = true; goal('');
        appearIn(scene, 'under', 2.5, 4.5, 1500);
        const you = B.you = addCast('Other', 'playerTex', { v: 'amy', rate: 0.88 }, 'under', 8.5, 4.5, { mirror: true });
        you.sprite.setTint(0x9ab0ff).setFlipY(true).setOrigin(0.5, 0.05);
        talk([[player, 'It is the same city. But it is upside down!'], [player, 'And who is that? She does everything that I do!'], [FAR_PARTNER, 'Are you okay down there? There are three stars!'], [player, 'I cannot take them. But maybe SHE can...']], () => {
            B.step = 1; B.stars = 0; goal('⭐ Walk so that the OTHER you gets the stars');
            for (const at of [[1.5, 1.5], [9.5, 2.5], [6.5, 7.5]]) addItem('under', '⭐', () => { B.stars++; updateHud(); if (B.stars === 3) meet(); else caption(`She has ${B.stars}! She goes left when you go right.`, 200); }, at, you);
        });
    };
    const meet = () => {
        B.step = 2; goal(''); const you = B.you; you.mirror = false; standNear(you); you.sprite.setFlipY(false).setOrigin(0.5, 0.95);
        talk([[you, 'Thank you. I could never reach them without you.'], [player, 'Who are you?'], [you, 'I am you. I am the one who stayed in the dream.'], [you, 'You woke up, so somebody had to stay here.']], () =>
            choose('What do you do?', '🤝 Hold her hand', () => talk([[player, 'You do not have to be alone. We are friends now.'], [you, 'Then I will help you. Listen to me very carefully.']], warn), '🏃 Go home', () => talk([[player, 'I want to go back up now, please.'], [you, 'You can go. But listen to me first.']], warn)));
    };
    const warn = () => talk([[B.you, 'Soon your phone will ring. You have to answer it.'], [B.you, 'There is another house. And somebody in there is counting.']], () => bonusEnd(scene, 'THE OTHER YOU', 'She waved goodbye. So did you.\nAt exactly the same time. 👋'));
    talk([[partner, 'The King said that there is a city under this one.'], [player, 'Look! There is a hole next to the dry fountain!']], () => { addItem('square', '🕳️', () => { Sounds.whistle(); talk([[player, 'I am going down. Wait for me here!']], down); }, [5.5, 5.5]); goal('🕳️ Jump into the hole by the fountain'); });
}

// ---- 12. The phone call ----
function bonusPhone(scene) {
    const B = bonus, PHONE_KATE = { name: 'KatePhone', voice: KATE_VOICE };
    B.night = 0.05; B.quiet = true; B.ring = 0; B.got = 0;
    appearIn(scene, 'flat', 2.5, 3.5, 1200);
    B.hud = () => B.step < 2 ? '🏠 Home' : `🪆 ${B.got}/3`;
    let skit = null;
    const LINES = [[[{ ...DOLL_VOICE, name: 'D1' }, 'Thank you! It was so dark in there.']], [[{ ...DOLL_VOICE, name: 'D2' }, 'Did the toymaker send you to get us?']], [[{ ...DOLL_VOICE, name: 'D3' }, 'Be quiet, she can hear us. She is still counting.']]];
    B.label = S => B.step === 2 && S.kind === 'hide' && !S.looked && ['other', 'upstairs'].includes(S.room) ? '🔍 Look inside' : B.step === 4 && S.kind === 'otherout' ? '🚪 GET OUT!' : null;
    B.shut = () => null;
    B.use = S => {
        if (S.kind === 'otherout') { finale12(); return; }
        Sounds.creak(0.25); S.looked = true;
        if (!B.hidden.includes(S)) { caption('Empty. But I can hear singing...', 150); return; }
        B.hidden = B.hidden.filter(x => x !== S); B.got++; B.hintT = 0; updateHud(); Sounds.keyFound();
        floatText(scene, player.sprite.x, player.sprite.y - 80, '🪆');
        talk(LINES[B.got - 1], () => { if (B.got < 3) goal(`🪆 Find ${3 - B.got} more dolls`); else counting(); });
    };
    const answer = () => talk([[PHONE_KATE, `${PLAYER_NAME}? It is me, Kate!`], [player, 'Kate! How can you call me? You went home to your family.'], [PHONE_KATE, 'Listen. There is another house, just like mine.'], [PHONE_KATE, 'Three more dolls are in there. Please help them!'], [player, 'We are on our way!']], () => {
        B.step = 2; B.night = 0.62; B.quiet = false; partner.here = true; updateHud();
        appearIn(scene, 'other', 5.5, 5.5, 1500); Sounds.slam();
        spots.forEach(S => { S.looked = false; });
        B.hidden = Phaser.Utils.Array.Shuffle(spots.filter(S => S.kind === 'hide' && ['other', 'upstairs'].includes(S.room))).slice(0, 3);
        skit = addSkitter();
        talk([[partner, 'The door closed behind us. This is just like last time.'], [skit, 'I know this smell. The toymaker was here too.']], () => goal('🪆 Find 3 dolls. Look in the hiding places!'));
    });
    const counting = () => {
        goal(''); B.night = 0.75; Sounds.dread();
        talk([[SISTER, 'Ten. Nine. Eight. Who is taking my dolls?'], [partner, 'Skitterbone, stop that. It is not funny.'], [skit, 'That is not me. That is my big sister.']], () => { B.step = 4; goal('🏃 GET OUT! Front door, downstairs'); });
    };
    const finale12 = () => {
        B.step = 5; goal(''); Sounds.slam();
        appearIn(scene, 'street', 4.5, 2.5, 900); B.night = 0.4; Sounds.cheer();
        talk([[player, 'We got out! And we have all three dolls.'], [partner, 'Did you see how big she was?'], [skit, 'She will come and look for us. She always finds everybody.'], [SISTER, 'Ready or not, here I come.']], () => bonusEnd(scene, 'TO BE CONTINUED...', 'You are a great detective team! ⭐\nBut Skitterbone\'s big sister is awake now... 🕷️'));
    };
    B.run = () => {
        if (B.step === 1 && B.t % 170 === 0) { Sounds.ring(); caption('📞 Ring ring!', 90); }
        if (B.step === 2 && B.hidden) hidingHints(B.hidden, ['♪', '♫'], room => `Somebody is singing in the ${room}...`);
    };
    talk([[player, 'Home at last. No monsters, no dolls and no crawling.'], [player, 'Now I am going to have a nice, quiet day.']], () => { B.step = 1; Sounds.ring(); goal('📞 Answer the phone'); addItem('flat', '📞', answer, [5.5, 3.5]); });
}
