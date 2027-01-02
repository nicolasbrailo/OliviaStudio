// ===========================
// 🕷️ YOU ARE SKITTERBONE: YOUR OWN BEGINNING
// ===========================
// Owner: "you know how we changed how it started for IT well do that with skitterbone". Like itme.js, in the 20 story chapters:
// - Nothing is a dream: no alarm clock, no office (parts 2-4 do not exist, the doll sends you home to look for clues).
// - The game begins in YOUR home, the secret room behind the bookshelf. You count to ten, for the hundredth year. Behind the basement
//   door IT giggles and only comes out for a real team, so you go out of the front door and find Cody in the city.
// - There is only ONE Skitterbone: no second one crawls around (crawlerVisit), and you know who plays the music, who counted
//   with the boss, whom the family hid from, and who hangs on the chandelier (SKIT below, lines as in MY_STORY in me.js).
// - Owner: "if you are skitterbone why would IT want to get you": IT does not. The one who chases you is your big sister RATTLEGRIM, who wants to
//   lock you in the toy box (she stays bad). IT is afraid of her, and that is why IT does not come out. She is the monster object whenever it is
//   awake (skGrim); IT is only the one who sleeps ('locked') and who asks you to play ('ask'). In the secret end you have found IT at last.
// - Owner: "if you are on the ceiling then nobody can get you": skUp(), 🌟 Ceiling.
// skHome: 1 = in the secret room, 2 = on the way to the front door, 3 = at home again (chapter 2 from the menu), 0 = the story goes on
const skIs = () => !bonus && skinNow() === 'Skitterbone';
const skMe = () => skIs() && !titleOpen && !!player && !!player.sprite;
const SK_IT = { name: 'It', voice: { v: 'joe', rate: 0.92 } };
let skHome = 0, skKeys = [], skDoor = false, skJump = false;

// Lines that are the same as when you are IT (the house is your home, nothing is a dream)
const SK_SAME = ['Wait... this is just like MY dream!', 'Yes! All of it!', 'Then it was not just a dream...', 'It was telling us our future!', 'And look, weeds in the house. Just like the dream city!', 'The wall broke! I can see the city from our dream!', 'I dreamed one more thing. But I do not want to tell you.',
    'The empty city from our dream... It is real!', 'The toilet paper monsters! Just like the dream!', 'Right! But now I have to tell you about my dream.', 'In my dream, only one of us got out of here.', 'My dream was wrong. We all got out.', 'Look at this photo. Our boss is in it, with all of them!', 'Yes. Your boss is in our family too.', 'Let us investigate!', 'A monster? In a locked house?',
    'I will take a closer look...', 'Do not touch them. Just keep walking.', 'Hello? This is the detective speaking.', 'They are helping us. Behind the books? That is the Library!', 'A hidden door? We have to find it.', 'This bookshelf is moving! There is a door behind it!', 'Then who lit the candle?', 'It is a letter. And our boss wrote it!', `That is ${PARTNER_NAME}, shouting from another room...`];
const SKIT = MY_STORY.Skitterbone = {
    ...Object.fromEntries(SK_SAME.map(k => [k, MY_STORY.IT[k]])),
    // the doll, and your house
    'Please listen, detectives.': [['doll', 'You are the one that crawls! Please do not come any closer.'], ['me', 'Do not be scared. I only want to play. Why are you so sad?']],
    'There is a monster in the locked house.': [['doll', 'I was a real person once. Now I am a soul, trapped in this doll.'], ['doll', 'The Hill family is missing. They lived in your house, with you behind the bookshelf.']],
    'It is down in the basement. Be careful!': 'If you are really kind, then go home and look for clues. Find out what happened to them!',
    'The door shut by itself! And the pictures have red eyes!': 'Welcome to my house! The door does that all the time. And the pictures are scared of ME.',
    'This is just like my dream.': 'The Hill family lived here. I listened to their footsteps every night.',
    [`${PARTNER_NAME}, you had the same dream? The city, the doll, the locked house?`]: 'Will you really help me? A detective and somebody who crawls?',
    'So there really is a monster in the basement.': [['pal', 'And who is giggling down there in the basement?'], ['me', 'That is IT. I have been looking for IT for a hundred years.']],
    'There it is! Just like the doll said!': 'There is IT! Is that who you have been looking for?',
    'Shhh. It is asleep. Find the key quietly.': 'Yes! But IT is asleep, and that would be cheating. Let us find the key, quietly.',
    'And it is following us! It is shy of bright light.': 'And my big sister Rattlegrim is following us! But she is shy of bright light.',
    'Uh oh. It is waking up!': [['pal', 'Uh oh. What is that rattling noise? And IT has run away!'], ['me', 'That is my big sister Rattlegrim! She wants to lock me in the toy box. RUN!']],
    'The sun is coming up! It ran away!': 'The sun is coming up! Rattlegrim ran away!',
    'There you are! Will you play hide and seek with me?': 'There you are! And you have got a real team now. Will you play hide and seek with me?',
    'No! We are tired. We want to go home.': 'Not now! Listen, something is rattling. My big sister is coming!',
    'You will not play?!': 'Oh no, not Rattlegrim! Then I will hide, and you have to run!',
    'Then I will CHASE you!': [['sis', 'There you are, little brother! You are coming home with me!']],
    'It is gone! We lost it! We are safe now.': 'She is gone! We lost her! We are safe now.',
    // the music is yours
    'Yes. But the whole city is empty. Who is playing it?': 'That is only me. My music box never stops playing.',
    'The music stopped. Did it hear us?': 'It stopped! Did you switch it off?',
    'I looked in every room, but nobody is playing.': 'I have looked in every room, but nobody is playing.',
    'Listen. There is music in this house.': [['pal', 'Listen. There is music in this house.']],
    'Then where is it coming from?': 'It is on my back! You have to look at me, not in the rooms.',
    'It stopped, right when you asked!': 'It stopped, right when you said that!',
    'And that is not the doll. So who is playing it?': 'The doll has her song, and I have mine. I try to be quiet in here.',
    'Now it is quiet. Somebody is listening to us.': 'You can play it a little bit louder. I like it.',
    'The music follows us everywhere we go.': 'Now you have heard all three of my songs.',
    'So the one who plays it must be following us too.': 'I like them. And I always know where you are!',
    'Did you see the music box on its back? IT plays the music!': 'And it is YOU who plays the music all the time!',
    'So that is why the music follows us. It is always close to us.': 'Somebody made me, and then forgot to switch me off.',
    // the one that crawls is you
    'What was THAT? It was crawling on the floor!': 'Was that you? You crawl so quietly. You really scared me!',
    'Is there more than one monster in here?': 'Yes, that was me. I always crawl around when I have to think.',
    'Then who is singing?': 'Oh. That was me. I have heard her song for so many years.',
    'Somebody who is still looking for us.': 'Oh. That was me. I always count when I am nervous.',
    'I do not want to know. Keep walking!': 'Yes. But it was not me! I was right here the whole time.',
    'So who is standing next to me?': 'So who are you? I am the only one who plays tricks in this house!',
    'Somebody is watching us in this house.': 'I did not hang it there. So somebody else is living in here, too.',
    'I did not like that tape. Not one bit.': [['pal', 'Somebody was on the floor, right behind him!'], ['me', 'That was me. I only wanted to say good evening.']],
    'It did not just fall. Look, somebody cut the chain.': 'I am sorry! I always hang on that chandelier. I think I did it too often.',
    'Oops. I missed you. I will try again.': null,
    // the boss
    'The missing family is the family of our BOSS!': 'The missing family is the family of my BOSS!',
    'So he does not want to hurt us. He wants somebody to find him.': 'I was there, too. I heard them count, and I wanted to play with them.',
    'We are detectives. We will look for clues!': 'I am afraid that I know why. But let us look for clues first.',
    'I know that face. One of them is our boss!': 'I know that face. One of them is my boss!',
    'And the boy... I think he is the one who is still hiding.': 'And I know the boy. I have been looking for him for a hundred years.',
    'And the writing is different. TWO people were counting.': 'The second one is my writing. It is hard to write when you are crawling.',
    'It is a torn page, from the diary of our boss.': 'It is a torn page, from the diary of your boss.',
    'It whispered its name to me. It said: I am Skitterbone.': [['same', 'It whispered its name to me. It said: I am Skitterbone.'], ['me', 'I only wanted to be polite. You have to say your name first.']],
    'No. He was hiding. And nobody else was in the house.': 'No. He was hiding. But somebody else was in the house.',
    'Then... who was counting?': [['me', 'It was me. I only wanted to help with the counting.']],
    'Skitterbone! THAT was counting with the boss!': 'So the boss was scared of you! But you are not scary at all.',
    'And it is still here. No wonder the boss ran home.': 'Then it is all my fault. I have to say sorry to both of them.',
    'Maybe it was the boy?': 'Another voice? Maybe it was the boy?',
    // the family
    'So the boss sent us to find their own family...': 'So that is why my boss always looks so sad.',
    'We hid from the one that crawls, and we never woke up.': [['same', 'We hid from the one that crawls, and we never woke up.'], ['me', 'That was me. I only wanted to play with you. I am so sorry.'], ['same', 'I know that now. You came back, and you helped me.']],
    // the secret end: you have looked for IT for a hundred years
    'Okay. We will play hide and seek with you.': 'Yes! I have waited for that question for a hundred years.',
    'I will count. Ready?': 'And I will count. I am very good at counting!',
    'Found you! There you are!': 'Found you! After a hundred years, I have found you!',
    'We know why. Somebody was counting with you.': 'That was me. I am Skitterbone. I only wanted to count with you.',
    'Yes! It was Skitterbone. I never told anybody.': 'It was you? And I was scared of you, for all these years!'
};

// ---- Only one Skitterbone ----
// Where the crawler would come, your own music box starts to play in the dark
const skVisit = crawlerVisit; crawlerVisit = (kind, line, then) => {
    if (!skMe()) { skVisit(kind, line, then); return; }
    beginFright(kind, t => {
        const s = player.sprite; if (t === 1) { blackWant = 0.45; Sounds.scrape(); caption('🎵 The music box on your back starts to play, all by itself...', 190); } music.near = 1.9;
        if (t % 26 === 5) floatText(s.scene, s.x + (t % 52 === 5 ? 14 : -14), s.y - 80, t % 52 === 5 ? '♪' : '♫', '#d9b8ff'); if (t === 110) Sounds.scrape(); if (t > 200) { endFright(); then(); }
    });
};

// ---- 🔔 Rattlegrim looks for her little brother ----
const SK_LINES = ['Ten. Nine. Eight. Where is my little brother?', 'I can hear your music box, little brother.', 'The toy box is open. It is waiting for you.', 'You can crawl, but I can crawl faster.', 'Rattle, rattle. Who is hiding in here?', 'Nobody leaves the toy box without asking me.'];
const SK_SAID = { 'It saw you! Run!': 'Rattlegrim saw you! Run!', '...it is leaving.': '...she is leaving.', 'Uh oh, it saw you hide!': 'Uh oh, she saw you hide!', 'Someone is playing hide and seek...': 'Rattle, rattle... Somebody is looking for her little brother.', 'The light is on! It is running home!': 'The light is on! Rattlegrim is running home!', 'It is still in the house. And so are you.': 'Rattlegrim is still in the house. And so are you.' };
const skGrim = () => skMe() && !['locked', 'ask'].includes(monster.state);
let skOn = false, skVoice = null;
// The crawler's picture, bigger and red, as large as IT's so that every power can still change its size
function skGrimTex(scene) {
    if (!skGrim()) return 'itTex'; const key = 'grimTex' + veryScary, T = scene.textures; if (T.exists(key)) return key; const Z = 1.8, W = Math.round(84 * Z), H = Math.round(46 * Z), t = T.createCanvas(key, W * 3, H), c = t.getContext(); c.imageSmoothingEnabled = false;
    c.drawImage(T.get('crawlTex').getSourceImage(), 0, 0, 252, 46, 0, 0, W * 3, H); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(190,20,50,.3)'; c.fillRect(0, 0, W * 3, H); for (let f = 0; f < 3; f++) t.add(f, 0, f * W, 0, W, H); t.refresh(); return key;
}
function skSwap(want = skGrim()) {
    if (want === skOn) return; skOn = want; const M = monster; if (want) { skVoice = IT_VOICE.voice; IT_VOICE.voice = { ...SISTER.voice }; if (M.room === player.room) plutoPuff(M.sprite); } else IT_VOICE.voice = skVoice; hauntLines(); if (['ask', 'locked'].includes(M.state)) M.voice = IT_VOICE.voice;
}
const skHauntLines = hauntLines; hauntLines = () => { skHauntLines(); if (!skOn) return; IT_LINES.splice(0, IT_LINES.length, ...SK_LINES); IT_VOICE.voice.rate = SISTER.voice.rate; };
const skEyes = drawItEyes; drawItEyes = (M, angry) => { if (!skGrim()) { skEyes(M, angry); return; } const s = M.sprite, k = s.flipX ? -1 : 1; M.eyes.clear(); for (const [x, y] of [[65, 20], [71, 22]]) { const ex = s.x + k * (x - 42) * 2.7, ey = s.y - (44.6 - y) * 2.7; M.eyes.fillStyle(0xff2a2a, 0.3).fillCircle(ex, ey, angry ? 11 : 8).fillStyle(0xff4a3a, 1).fillCircle(ex, ey, angry ? 4.6 : 3.6); } };
const skNames = realNames; realNames = text => skNames(typeof text === 'string' && SK_SAID[text] && skMe() ? SK_SAID[text] : text);
// IT asks, so IT needs its own voice at once
const skWontPlay = wontPlay; wontPlay = () => { if (skMe()) skSwap(false); skWontPlay(); };
const skFound = foundHim; foundHim = () => { if (skMe()) skSwap(false); skFound(); };
// Her face when she has caught you
const skFace = makeFace; makeFace = (scene, depth) => { if (!skMe() || veryScary) return skFace(scene, depth); const c = scene.add.container(0, 0).setScrollFactor(0).setDepth(depth); c.add([scene.add.image(0, 50, 'crawlTex', 0).setScale(7).setTint(0xffa8b8), scene.add.text(0, -190, '🔔 Found you, little brother!', { fontSize: '38px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 8 }).setOrigin(0.5)]); return c; };
const skShow = showFace; showFace = (scene, key, ...a) => skShow(scene, key === 'it' && skMe() ? 'rattle' : key, ...a);

// ---- 🕸️ On the ceiling nobody can get you ----
const skUp = () => !!won.now && won.now.n === 'Skitterbone';
function skClimb() { if (bonus || monster.room !== player.room || !['notice', 'chase', 'look'].includes(monster.state)) return; startLooking(); caption(skGrim() ? '🕸️ "Come down!" Rattlegrim is too heavy for the ceiling!' : '🕸️ Nobody can get you up here!', 220); }
const skCaught = caught; caught = scene => { if (!skUp()) skCaught(scene); };
const skMummies = updateMummies; updateMummies = scene => { const up = skUp() && !player.hidden; if (up) player.hidden = { room: player.room }; try { skMummies(scene); } finally { if (up) player.hidden = null; } };

// ---- From chapter 1 on ----
function skAtHome(scene, step, lines, words) {
    hushTalk(); skHome = step; skDoor = false; clearMummies(); appearIn(scene, 'secret', 4.5, 2.5, 1600); partner.here = false; partner.sprite.setVisible(false); doll.g.setVisible(false); skipBtn.setVisible(false); redEyes.setVisible(true);
    talk(lines, () => { goal(words); updateHud(); });
}
function skLeave() { skHome = 0; skKeys.forEach(S => { S.hasKey = true; }); skKeys = []; spots.forEach(S => { S.searched = false; }); partner.here = true; if (pow.run) powStop(); }
const skDream = startDream; startDream = scene => {
    skDream(scene); if (!skIs()) return; skKeys = spots.filter(S => S.hasKey); skKeys.forEach(S => { S.hasKey = false; });
    skAtHome(scene, 1, [[null, '(It is dark. It is quiet. This is your secret room, behind the bookshelf in the Library.)'], [player, 'Eight... nine... ten! Ready or not, here I come.'], [null, '(The music box on your back starts to play. You have counted like this for a hundred years.)'], [player, 'And I have never found anybody. Not one single time.'], [player, 'But listen! Somebody is giggling in my house. Today I will win!']], '📚 Crawl out, through the bookshelf');
};
// The front door: into the city, where you meet your partner. (The city of chapter 1, without the beginning of the dream)
function skOut(scene) {
    skLeave(); skDream(scene); hushTalk(); clearMummies(); goal(''); Sounds.creak(0.3); appearIn(scene, 'street', 7.5, 2.5, 900);
    talk([[player, 'So this is the city. It is very big, and very empty.'], [partner, 'Aaah! It has got so many arms! Wait... is that a music box?'], [player, 'Please do not run away! I only want to play, and I need a team.'], [partner, `A team? I can count to a hundred! I am ${PARTNER_NAME}.`], [player, `And I am ${PLAYER_NAME}. Let us look for more friends!`]], () => goal('🏥 Look for more friends in the Hospital'));
}
const skUse = storyUse; storyUse = S => {
    if (!skHome) { skUse(S); return; } const scene = player.sprite.scene;
    if (S.kind === 'back') { if (skHome === 3) { skLeave(); enterHouse(scene); return; } skUse(S); skHome = 2; shelfCover.setVisible(true); goal('🚪 Who is giggling? Go and look in the Hall'); updateHud(); return; }
    if (S.kind === 'exit') { if (skDoor) skOut(scene); return; }
    if (['drawing', 'letter', 'bossclue', 'tape', 'mirror', 'phone'].includes(S.kind)) { caption('Not now! Somebody is giggling in my house.', 140); return; } skUse(S);
};
const skShut = doorShut; doorShut = to => skHome && to === 'basement' ? 'Hee hee! IT holds the door shut, from the other side.' : skShut(to);
function skHall() {          // (each frame) behind the basement door
    if (!skHome) return; doll.g.setVisible(false); if (skHome !== 2 || skDoor || player.room !== 'hall' || !canPlay()) return; skDoor = true; Sounds.knock(2);
    talk([[null, '(Somebody is giggling behind the basement door.)'], [player, 'Found you! Now open the door and come out.'], [SK_IT, 'No! Your big sister Rattlegrim is looking for you, and I am scared of her!'], [player, 'Oh no. She wants to lock me in the toy box again.'], [SK_IT, 'Then find a real team! I will only come out if you are not alone.'], [player, 'A team? But everybody always runs away from me...'], [player, 'Then I will go outside, and I will find a friend!']], () => goal('🚪 Go out of the front door'));
}
const skUpdate = updateMonster; updateMonster = scene => { skSwap(); skHall(); skUpdate(scene); };
// Chapter 2: your own house again, with your partner
const skHouseDoor = dreamHouseDoor; dreamHouseDoor = () => {
    if (!skIs() || !warned) { skHouseDoor(); return; } const scene = player.sprite.scene; Sounds.knock(3); houseEyes.setVisible(true); goal('');
    talk([[partner, 'Look! Red eyes in the window!'], [player, 'Those are only my pictures. They want to see who is coming.'], [player, 'I never use a key. But I know which window is open!']], () => { houseEyes.setVisible(false); enterHouse(scene); });
};
const skMorning = startMorning; startMorning = scene => { if (skHome) skLeave(); if (skIs() && !skJump) { enterHouse(scene); return; } skMorning(scene); };
const skLeaveDoor = leaveDoor; leaveDoor = scene => {
    skLeaveDoor(scene); if (!skIs() || phase !== 'morning' || player.room !== 'street') return; clearGhosts(); phase = 'house';
    skAtHome(scene, 3, [[null, '(You are at home, in your secret room. Somebody is knocking at the front door.)'], [player, `That must be ${PARTNER_NAME}, my new friend! I will crawl out and say hello.`]], '📚 Crawl out, through the bookshelf');
};
const skChapter = startChapter; startChapter = (scene, n) => { if (skIs() && n > 1 && n < 5) n = 5; skJump = true; try { skChapter(scene, n); } finally { skJump = false; } };
const skHud = updateHud; updateHud = () => { skHud(); if (skHome) hud.setText('🏚️ My house'); };
const skReset = resetStory; resetStory = scene => { skHome = 0; skKeys = []; skDoor = false; skReset(scene); };
const skEnd = endScreen; endScreen = (scene, title, color, line, ...a) => {
    if (skMe()) { if (title === 'THE SECRET END') line = line.replace('Somebody finally found him.', 'You finally found IT, after a hundred years.'); if (title === 'IT FOUND YOU') title = 'RATTLEGRIM FOUND YOU'; line = line.replace('It is still in the house.', 'Rattlegrim is still in the house.').replace('if you say YES to him?', 'if you say YES to IT?'); }
    skEnd(scene, title, color, line, ...a);
};
