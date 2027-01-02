// ===========================
// 🧸 THE STORY KNOWS WHO YOU ARE
// ===========================
// Owner: "on the blanket part were you find kates blanket with her name on it i was playing as kate ... kate acted like it
// wasnt her name". Some lines of the 20 story chapters are ABOUT somebody you can play as. MY_STORY[who][old line] = the new
// line, or [[me / doll / pal, line], ...], or null (nobody says it). The old line must be exactly as it is in dream.js or
// secrets.js: if you change a line there, change it here, too. (IT's side is in itme.js.)
// Kate's secret: the doll is the half of her that got lost, the family is her own family, and in the end she is whole again.
// (Skitterbone's side is in skit.js. 'same' = whoever said the old line)
const MY_STORY = {
    [DOLL_NAME]: {
        [`There is a name sewn on this little blanket. It says ${DOLL_NAME}.`]: `Wait. This is MY blanket! Look, my name is sewn on it: ${DOLL_NAME}.`,
        [`${DOLL_NAME}! That is my name! I had forgotten it.`]: [['doll', `You are ${DOLL_NAME}? But that is my name, too! I had forgotten it.`], ['me', 'We have got the same name, and the same face. Who are you?']],
        'Nobody has said my name for so long. Thank you.': 'I am the half of you that got lost in this house.',
        'I think it is the name of the doll.': [['pal', `Your blanket? ${DOLL_NAME}, have you been in this house before?`], ['me', 'I think I have. It feels like a dream that I forgot.']],
        'Do not be scared. I was a real person once.': `Do not be scared, ${DOLL_NAME}. Look at my face. Do you not know me?`,
        'Now I am a soul, trapped in this doll.': 'I am a lost half of a soul, trapped in this doll.',
        'Oh no! Can we help you?': 'You look just like me! How can I help you?',
        'It is the family. None of them are moving.': 'It is the family. Wait. I know their faces!',
        'No... They are dead. We came too late.': 'No... They are dead. They are my mum and my dad.',
        'They were my mum and my dad.': `Yes, ${DOLL_NAME}. They are our mum and our dad.`,
        'Your family? Then the little girl in that bed is...': 'Then the little girl in that bed is me!',
        'Yes. That is me. My soul went into this doll.': 'Yes. One half of you went into this doll. The other half dreamed on, and it grew up.',
        'We are so sorry. What happened to you all?': `Oh, ${DOLL_NAME}. I am so sorry. What happened to you all?`,
        'Look at this photo. Our boss is in it, with all of them!': 'Look at this photo. The boss is in it, and we are holding hands!',
        'We will tell everyone your story. We promise.': 'Now I remember it all. I will tell everyone our story.',
        'You kept your promise. Now I can leave this doll.': `You came back for me, ${DOLL_NAME}. Now we can be one again.`,
        'Look! Mum and Dad came to get me!': 'Look! Mum and Dad came to see us!',
        [`Goodbye, ${DOLL_NAME}. We will never forget you.`]: 'Goodbye, Mum. Goodbye, Dad. I will never forget you.', 'Goodbye, little one. We will never forget you.': 'Goodbye, Mum. Goodbye, Dad. I will never forget you.', 'I wish that somebody had found my name.': null
    },
    IT: {          // here IT = Suzy, who looks for you (itme.js)
        [`${PLAYER_NAME}, where are we? The whole city is empty.`]: [['pal', 'Aaah! A monster! Oh... you only want to play hide and seek?'], ['me', 'Yes! Will you play with me? Nobody ever does.'], ['pal', `Okay! I am ${PARTNER_NAME}. But where are we? The whole city is empty.`]],
        'The door shut by itself! And the pictures have red eyes!': 'Welcome to my house! The door does that all the time. And do not be scared of the pictures.',
        'And it is following us! It is shy of bright light.': 'And IT is following us with her flashlight! She never gives up.',
        'We can switch on the light tower in the Square!': 'If we switch on the light tower, she will not need her flashlight. Then she goes home!',
        'Hey! This is MY town!': 'Hey! I can see you over there!',
        'Please listen, detectives.': 'Please listen, you two.',
        'There is a monster in the locked house.': [['doll', 'I was a real person once. Now I am a soul, trapped in this doll.'], ['doll', 'The Hill family is missing. They lived in the house above your basement.']],
        'It is down in the basement. Be careful!': 'Go home and look for clues. Please find out what happened to them!',
        'A monster? In a locked house?': 'A real case! We will help you.',
        'Let us investigate!': 'Then come to my house! It is the locked one, in the Street.',
        'This is just like my dream.': 'The Hill family lived up here. I miss their footsteps.',
        'Wait... this is just like MY dream!': 'Then let us find out what happened to them!',
        [`${PARTNER_NAME}, you had the same dream? The city, the doll, the locked house?`]: 'Will you really help me? A detective and a monster?',
        'Yes! All of it!': 'Yes! We are a team now!',
        'Then it was not just a dream...': null, 'It was telling us our future!': null,
        'And look, weeds in the house. Just like the dream city!': 'And look, weeds in the house. Just like outside in the city!',
        'The wall broke! I can see the city from our dream!': 'My wall broke! I can see the whole city!',
        'I dreamed one more thing. But I do not want to tell you.': 'I have got a bad feeling. But I do not want to tell you why.',
        'The empty city from our dream... It is real!': 'The city is still empty. Where did everybody go?',
        'The toilet paper monsters! Just like the dream!': 'More toilet paper monsters! They are out here, too!',
        'Right! But now I have to tell you about my dream.': 'Right! But now I have to tell you about my bad feeling.',
        'In my dream, only one of us got out of here.': 'I feel that only one of us will get out of here.',
        'My dream was wrong. We all got out.': 'My bad feeling was wrong. We all got out.',
        'Look at this photo. Our boss is in it, with all of them!': `Look at this photo. Who is that, with all of them?`,
        'Yes. Your boss is in our family too.': [['pal', 'That is my boss!'], ['doll', 'Yes. The boss is in our family too.']],
        'So there really is a monster in the basement.': [['pal', 'So the monster from the basement is... you?!'], ['me', 'Shhh! I do not live down there any more. And now IT is looking for me.']],
        'I hope they got there... And this is the basement key.': 'I hope they got there... And this is the old key of your basement.',
        // Owner: "how would IT not know were the music is coming from": IT has known Skitterbone and its music box for a hundred years
        'Yes. But the whole city is empty. Who is playing it?': 'Yes. That is the music box of Skitterbone. It never stops playing.',
        'Listen. There is music in this house.': 'Listen. There is that music again. I have heard it for a hundred years.',
        'Then where is it coming from?': 'It is Skitterbone. It crawls around, with a music box on its back.',
        'It stopped, right when you asked!': 'It stopped, right when you said that name!',
        'And that is not the doll. So who is playing it?': 'Skitterbone knows more than one song. It must be very close to us.',
        'The music follows us everywhere we go.': 'Skitterbone follows me everywhere I go.',
        'So the one who plays it must be following us too.': 'Then it is following me too, because I am with you!',
        'Did you see the music box on its back? IT plays the music!': 'I saw the music box on its back. So that is where the music comes from!',
        'So that is why the music follows us. It is always close to us.': 'Yes. When the music gets loud, Skitterbone is close to us.',
        'Is there more than one monster in here?': 'That was Skitterbone. It is still angry that it never found me.',
        'And the boy... I think he is the one who is still hiding.': 'And the boy... I remember him. He is still hiding.',
        'Wait. Now I know why the boss got so scared!': 'Wait. Now I know why my friend never came to find me!',
        'Maybe it was the boy?': 'Was that other voice your voice?',
        'No. He was hiding. And nobody else was in the house.': 'No. I was hiding. But I know that voice very well.',
        // Owner: "why would scitterbones drop a chandleir on IT if he knows its a monster": it knows you, and wants to win the old game
        'It did not just fall. Look, somebody cut the chain.': 'Skitterbone cut the chain! It knows me. It wants to trap me, because I always win at hide and seek.',
        'Oops. I missed you. I will try again.': 'I know who you are, old friend. A hundred years, and I never caught you. Next time I will win.',
        // Owner: "it wont really make sence if you are playing as IT and you know the ways of the house so you wondering were cody is if he is
        // standing next to you": IT knows its house and all the tricks of Skitterbone, so IT never wonders (the frights in frights.js, the secret room)
        [`That is ${PARTNER_NAME}, shouting from another room...`]: `That is the real ${PARTNER_NAME}, over in another room.`,
        'So who is standing next to me?': 'So you are not him. I know this trick. Hello, Skitterbone!',
        'I am right here. I was always right here.': 'You know me too well, old friend. But one day I will trick you.',
        'Then that was not you, standing next to me...': 'Skitterbone was here, and it looked just like you. But it can not trick me!',
        'I will take a closer look...': 'You are right. I know all the pictures in my house, and this one is new.',
        'Somebody is watching us in this house.': 'Skitterbone put it there. It wants me to know that it is close.',
        'Do not touch them. Just keep walking.': 'They go for a walk every night. They always come back.',
        'Then who is singing?': 'Then it is Skitterbone. It has heard your song for so many years.',
        'Somebody who is still looking for us.': 'That was Skitterbone. It is still looking for me.',
        'Hello? This is the detective speaking.': 'Hello? Nobody has called this house for a hundred years.',
        'They are helping us. Behind the books? That is the Library!': 'Behind the books? They mean my secret room, in the Library!',
        'A hidden door? We have to find it.': 'I know that hidden door! It is behind a bookshelf in the Library.',
        'This bookshelf is moving! There is a door behind it!': 'Here it is! My secret door is behind this bookshelf.',
        'Then who lit the candle?': 'I have! I light this candle every night.',
        'The missing family is the family of our BOSS!': 'The missing family is the family of my BOSS!', 'I know that face. One of them is our boss!': 'I know that face. One of them is my boss!',
        'It is a torn page, from the diary of our boss.': 'It is a torn page, from the diary of your boss.', 'So the boss sent us to find their own family...': 'So that is why my boss always looks so sad.',
        'It is a letter. And our boss wrote it!': 'It is a letter. And your boss wrote it!',
        'So he does not want to hurt us. He wants somebody to find him.': 'And the letter is about me. I am still waiting for somebody to find me.',
        'There it is! Just like the doll said!': 'So this is your room? How cosy!', 'Shhh. It is asleep. Find the key quietly.': 'Yes! Now let us find the key, quietly.',
        'Uh oh. It is waking up!': 'Uh oh. I can see a flashlight up there!'
    },
    'The Boss': {
        'It is the family. None of them are moving.': 'It is my family. None of them are moving.',
        'Your family? Then the little girl in that bed is...': 'I know. They are my family, too. And the little girl in that bed is...',
        'Look at this photo. Our boss is in it, with all of them!': 'Look at this photo. That is me, with all of them!',
        'Yes. Your boss is in our family too.': 'Yes. You are in our family. We waited for you.',
        'Then the letter was true. Poor boss...': 'Then your letter was true. I am so sorry, Boss.',
        'So the boss sent us to find their own family...': 'So we were looking for your own family, Boss.'
    }
};
const meTalk = talk; talk = (lines, then) => {
    let my = null; if (!bonus && player && player.sprite && lines.length) { wearSkin(player.sprite.scene); my = player.skinned && MY_STORY[skinNow()]; } if (!my) { meTalk(lines, then); return; }
    const who = { me: player, doll, pal: partner, sis: SISTER }; meTalk(lines.flatMap(l => { const t = my[l[1]]; return t === undefined ? [l] : t === null ? [] : typeof t === 'string' ? [[l[0], t, ...l.slice(2)]] : t.map(([w, s]) => [w === 'same' ? l[0] : who[w], s]); }), then);
};
