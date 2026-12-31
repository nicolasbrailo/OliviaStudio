// ===========================
// 🧸 THE STORY KNOWS WHO YOU ARE
// ===========================
// Owner: "on the blanket part were you find kates blanket with her name on it i was playing as kate ... kate acted like it
// wasnt her name". Some lines of the 20 story chapters are ABOUT somebody you can play as. MY_STORY[who][old line] = the new
// line, or [[me / doll / pal, line], ...], or null (nobody says it). The old line must be exactly as it is in dream.js or
// secrets.js: if you change a line there, change it here, too. (IT's side is in itme.js.)
// Kate's secret: the doll is the half of her that got lost, the family is her own family, and in the end she is whole again.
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
        'There is a monster in the locked house.': 'IT will look for you all night long.',
        'It is down in the basement. Be careful!': 'Go home and hide in your own house. But be careful!',
        'A monster? In a locked house?': 'But the front door fell shut behind us!',
        'Let us investigate!': 'Then we have to knock. Come on, let us go home!',
        'It is locked. But something is knocking inside...': 'It is locked. But who is knocking in there? It is MY house!',
        'So there really is a monster in the basement.': [['pal', 'So the monster from the basement is... you?!'], ['me', 'Shhh! I do not live down there any more. And now IT is looking for me.']],
        'I hope they got there... And this is the basement key.': 'I hope they got there... And this is the old key of your basement.',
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
    const who = { me: player, doll, pal: partner }; meTalk(lines.flatMap(l => { const t = my[l[1]]; return t === undefined ? [l] : t === null ? [] : typeof t === 'string' ? [[l[0], t, ...l.slice(2)]] : t.map(([w, s]) => [who[w], s]); }), then);
};
