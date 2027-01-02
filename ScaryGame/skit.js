// ===========================
// 🕷️ YOU ARE SKITTERBONE: YOUR OWN BEGINNING
// ===========================
// Owner: "you know how we changed how it started for IT well do that with skitterbone". Like itme.js, in the 20 story chapters:
// - Nothing is a dream: no alarm clock, no office (parts 2-4 do not exist, the doll sends you home to look for clues).
// - The game begins in YOUR home, the secret room behind the bookshelf. You count to ten, for the hundredth year. Behind the basement
//   door IT giggles and only comes out for a real team, so you go out of the front door and find Cody in the city.
// - There is only ONE Skitterbone: no second one crawls around (crawlerVisit), and you know who plays the music, who counted
//   with the boss, whom the family hid from, and who hangs on the chandelier (SKIT below, lines as in MY_STORY in me.js).
// - IT is still IT: later IT wakes up and wants to be the seeker. In the secret end you have found IT at last.
// skHome: 1 = in the secret room, 2 = on the way to the front door, 3 = at home again (chapter 2 from the menu), 0 = the story goes on
const skIs = () => !bonus && skinNow() === 'Skitterbone';
const skMe = () => skIs() && !titleOpen && !!player && !!player.sprite;
const SK_IT = { name: 'It', get voice() { return IT_VOICE.voice; } };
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
    'And it is following us! It is shy of bright light.': 'And now IT wants to be the seeker, so WE have to hide! But IT is shy of bright light.',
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
    talk([[null, '(Somebody is giggling behind the basement door.)'], [player, 'Found you! Now open the door and come out.'], [SK_IT, 'No! You are all alone. Hide and seek is only fun with a real team!'], [player, 'A team? But everybody always runs away from me...'], [player, 'Then I will go outside, and I will find a friend!']], () => goal('🚪 Go out of the front door'));
}
const skUpdate = updateMonster; updateMonster = scene => { skHall(); skUpdate(scene); };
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
const skEnd = endScreen; endScreen = (scene, title, color, line, ...a) => skEnd(scene, title, color, skMe() && title === 'THE SECRET END' ? line.replace('Somebody finally found him.', 'You finally found IT, after a hundred years.') : line, ...a);
