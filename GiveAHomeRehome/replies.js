// ===========================
// NATURAL REPLIES
// ===========================
// Owner asked: "make it so that people respond with natural responses".
// chatReply (talk.js) still handles the things that *do* something (Leo
// cooking/shopping/kisses, meet-ups); everything else comes here. Each person
// has their own way of talking (Leo, Mum, Dad, Grandma, Mia, Jay, Elly, Mo,
// Lily, Pat, strangers). It works out what was said (greeting, "how are you",
// "what are you up to", feelings, questions about them, likes, invitations,
// compliments, thanks, time/weather, the animals, work…), answers in plain
// everyday words (few emojis), often asks something back, and remembers what
// it asked so "good thanks" or "yes" get a sensible answer. Never the same
// line twice in a row.

const CONVO = {};       // who → { expect, last }

const VOICES = {
    partner: { call: () => pick(['babe', keeperDesign.name, 'love']), mood: ['Good thanks! Better now you\'re here', 'Not bad at all. Bit sleepy, honestly', 'Really good, actually!'],
        likes: { food: 'burgers, obviously', colour: 'blue', animal: 'the dogs, especially the big fluffy one', film: 'anything with car chases', music: 'old rock songs', sport: 'football' } },
    mum: { call: () => pick(['sweetheart', 'love', 'darling']), mood: ['I\'m fine, love. Your dad\'s driving me mad as usual', 'Lovely, thank you! Just had a nice cup of tea', 'Bit tired, but all good here'],
        likes: { food: 'a good roast dinner', colour: 'lilac', animal: 'cats, you know that', film: 'a good romance', music: 'ABBA, always', sport: 'tennis' } },
    dad: { call: () => pick(['kiddo', 'champ']), mood: ['Can\'t complain! Well, I could, but nobody listens', 'Grand, thanks. The shed door\'s fixed at last', 'Not bad, not bad'],
        likes: { food: 'fish and chips', colour: 'green', animal: 'dogs. Big ones', film: 'old westerns', music: 'the Beatles', sport: 'football, obviously' } },
    gran: { call: () => pick(['dear', 'my darling', 'pet']), mood: ['Oh, I\'m doing well, dear. My knee\'s playing up but never mind', 'Very well, thank you for asking!', 'Not bad for an old girl'],
        likes: { food: 'a nice Victoria sponge', colour: 'pink', animal: 'the little bunnies', film: 'the old black and white ones', music: 'a bit of jazz', sport: 'the snooker' } },
    mia: { call: () => pick(['babe', 'girl', 'bestie']), mood: ['Honestly so good! Wait till I tell you about my weekend', 'Meh, work was long. Better now though', 'Amazing!! Missing you though'],
        likes: { food: 'sushi, forever', colour: 'lilac', animal: 'kittens, obviously', film: 'rom-coms', music: 'pop, don\'t judge me', sport: 'does dancing count?' } },
    jay: { call: () => pick(['mate', 'dude']), mood: ['All good, you?', 'Yeah, not bad. Bit tired', 'Pretty chill today'],
        likes: { food: 'pizza', colour: 'black', animal: 'the snakes, they\'re sick', film: 'sci-fi', music: 'hip hop', sport: 'basketball' } },
    elly: { call: () => pick(['darling', 'sweetie']), mood: ['Fabulous, darling, as always', 'Busy, busy! But wonderful', 'Divine, thank you. I got new pink folders'],
        likes: { food: 'macarons, the pink ones', colour: 'pink, darling. Obviously', animal: 'the fluffy white kitten', film: 'anything with a ball gown', music: 'disco!', sport: 'shopping' } },
    cashier: { call: () => keeperDesign.name, mood: ['Not bad, thanks! Busy morning', 'Very well, thank you!', 'Good, good. Can\'t complain'],
        likes: { food: 'the apples, they\'re lovely this week', colour: 'red', animal: 'cats', film: 'comedies', music: 'the radio, whatever\'s on', sport: 'cricket' } },
    shop: { call: () => '', mood: ['Really good thanks! Loving the new stock', 'Good! Bit of a quiet day', 'Great, thank you!'],
        likes: { food: 'cupcakes from the café', colour: 'pink', animal: 'bunnies', film: 'musicals', music: 'pop', sport: 'yoga' } },
    clerk: { call: () => '', mood: ['Can\'t grumble, thanks', 'Very well. Busy with the Christmas post', 'Fine, fine. My feet hurt, mind'],
        likes: { food: 'a bacon sandwich', colour: 'post box red, of course', animal: 'my old dog Biscuit', film: 'detective films', music: 'brass bands', sport: 'bowls' } },
    stranger: { call: () => '', mood: ['Fine, thanks! You?', 'Not bad thanks, bit of a busy day', 'Good, thank you!'],
        likes: { food: 'pasta', colour: 'blue', animal: 'dogs', film: 'action films', music: 'pop', sport: 'football' } }
};
const NAMES_OF = { partner: () => partnerDesign ? partnerDesign.name : 'Leo', mum: () => 'Mum', dad: () => 'Dad', gran: () => 'Grandma', mia: () => 'Mia', jay: () => 'Jay', elly: () => 'Elly', cashier: () => 'Mo', shop: () => 'Lily', clerk: () => 'Pat' };
const AGES = { mum: 'Old enough to know better! Fifty-something', dad: 'Fifty-eight, and I don\'t look a day over fifty-seven', gran: 'Eighty-two, dear. Can you believe it?', mia: 'Same as you, silly!', jay: 'Twenty-five', elly: 'A lady never tells, darling', cashier: 'Forty-one', shop: 'Twenty-three', clerk: 'Fifty-eight' };

function activityOf(who) {
    const t = typeof minuteOfDay === 'function' ? minuteOfDay() / 60 : 12;
    const slot = t < 11 ? 0 : t < 17 ? 1 : t < 21 ? 2 : 3;
    if (who === 'partner') {
        const w = typeof partnerWhere === 'function' ? partnerWhere() : 'home';
        if (w === 'shop') return 'I\'m at the shop, getting a few bits';
        if (w === 'down') return 'Downstairs with the animals. The dogs say hi';
        const job = partner && partner.job && partner.job.emoji;
        const jobs = { '🍳': 'Cooking', '🧽': 'Washing up', '📖': 'Reading my book', '🪴': 'Watering the plants', '🛏️': 'Making the bed', '🧹': 'Hoovering' };
        if (job && jobs[job]) return `${jobs[job]}. Very glamorous, I know`;
        return pick(['Not much, just chilling', 'Thinking about what to have for dinner', 'Nothing really. Bored without you']);
    }
    const A = {
        mum: ['Just having my breakfast', 'Doing a bit of gardening', 'Cooking dinner for your dad', 'Getting ready for bed'],
        dad: ['Reading the paper', 'Fixing the shed door, again', 'Watching the football', 'Falling asleep in front of the telly'],
        gran: ['Feeding the birds', 'Knitting you a scarf', 'Doing my crossword', 'Having my cocoa'],
        mia: ['Getting ready for work, ugh', 'At work, so bored', 'Watching a series in bed', 'Can\'t sleep, scrolling my phone'],
        jay: ['Just woke up haha', 'At the gym', 'Playing a game', 'Gaming, as usual'],
        elly: ['Doing the rota, darling', 'Signing adoption forms', 'Choosing new curtains for the office', 'Off home soon'],
        cashier: ['Stacking the shelves', 'Serving customers', 'Counting the till', 'Closing up soon'],
        shop: ['Folding jumpers', 'Unpacking the new stock', 'Tidying the rails', 'Nearly closing time'],
        clerk: ['Sorting the post', 'Weighing parcels', 'Selling stamps', 'Shutting up shop']
    }[who];
    return A ? A[slot] : pick(['Just doing a bit of shopping', 'On my way home', 'Out for a walk']);
}

// pick, but not the same as last time for this person
function pickFresh(who, list) {
    const c = CONVO[who] || (CONVO[who] = {});
    const opts = list.filter(x => x !== c.last);
    const r = (opts.length ? opts : list)[Math.floor(Math.random() * (opts.length || list.length))];
    c.last = r;
    return r;
}

function naturalReply(who, text, inPerson) {
    const V = VOICES[who] || VOICES.stranger;
    const c = CONVO[who] || (CONVO[who] = {});
    const raw = text.trim();
    const t = ' ' + raw.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ') + ' ';
    const has = (...w) => w.some(x => t.includes(x));
    const word = (...w) => w.some(x => new RegExp(`\\b${x}\\b`).test(t));
    const isQ = /\?\s*$/.test(raw) || /^ (what|why|how|where|when|who|which|whats|do|does|did|are|is|can|could|will|would|should|have|has|r u|u) /.test(t);
    const call = V.call ? V.call() : '';
    const nm = call ? `, ${call}` : '';
    const name = keeperDesign ? keeperDesign.name : '';
    const say = (...lines) => pickFresh(who, lines);
    const positive = has(' good', 'great', 'fine', ' ok', 'okay', 'happy', 'amazing', 'brilliant', 'not bad', 'well ', 'fab', 'awesome', 'lovely');
    const negative = has(' sad', 'bad', 'tired', 'not good', 'not great', 'awful', 'terrible', 'sick', ' ill ', 'rubbish', 'stressed', 'upset', 'lonely', 'meh');
    const yes = word('yes', 'yeah', 'yep', 'yup', 'sure', 'ok', 'okay', 'definitely', 'of course', 'please');
    const no = word('no', 'nope', 'nah', 'not really');

    // ---- An answer to what they asked last time
    const expect = c.expect; c.expect = null;
    const feelingWords = has("i'm ", ' im ', 'i feel', 'i am ', 'tired', 'sad', 'bored', 'hungry', 'sick', 'stressed', 'excited', 'happy');
    if (expect === 'feeling' && (positive || negative)) {
        if (negative && !has('not bad')) return say(`Oh no, what's wrong${nm}?`, `Aw, sorry to hear that. Want to talk about it?`, `Oh dear. Anything I can do?`);
        return say(`Glad to hear it${nm}!`, 'Good! That\'s what I like to hear.', `Ah, that's good${nm}.`);
    }
    if (expect === 'activity' && raw.length > 2 && !isQ && !feelingWords) return say('Sounds nice!', 'Oh, fair enough!', `Ha, sounds like a busy day${nm}.`, 'Nice. Don\'t work too hard!');
    if (expect === 'yesno' && (yes || no)) return yes ? say('Yay!', 'Great, that\'s settled then!', 'Brilliant!') : say('Oh, okay. Never mind!', 'Fair enough!', 'No worries.');

    // ---- Greetings (time-aware)
    const hour = typeof minuteOfDay === 'function' ? minuteOfDay() / 60 : 12;
    const partOfDay = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    if (has('good morning', 'good afternoon', 'good evening') || word('hi', 'hello', 'hey', 'hiya', 'heya', 'yo', 'morning', 'howdy')) {
        if (has('good morning') && hour >= 12) return say(`Morning? It's the ${partOfDay} already, sleepyhead!`, `Ha, good ${partOfDay} more like!`);
        if (Math.random() < 0.5) { c.expect = 'feeling'; return say(`Hi${nm}! How are you?`, `Hey${nm}! How's your day going?`, `Oh hello! You alright?`); }
        return { partner: say(`Hey you!`, `Hi ${name}! Missed you`), mum: say('Hello sweetheart!', 'Hello love!'), dad: say('Hiya kiddo!', 'Ah, there she is!'), gran: say('Hello dear, how lovely to hear from you!'), mia: say('HEY! Finally!', 'Hiii babe!'), jay: say('Yo!', 'Alright?'), elly: say('Hello darling!', 'Darling, hello!'), cashier: say(`Morning ${name}! What can I get you?`, `Hello ${name}!`), shop: say('Hi! Welcome in!', 'Hello! Looking for anything in particular?'), clerk: say('Hello there!', 'Afternoon!') }[who] || say('Oh, hello!', 'Hi there!', `Good ${partOfDay}!`);
    }
    // ---- How are you
    if (has('how are you', 'how r u', 'how are u', 'hows it going', "how's it going", 'you ok', 'you alright', 'u ok', 'how you doing', 'how have you been', 'hows things')) {
        c.expect = 'feeling';
        const m = say(...V.mood);
        return `${m}${/[.!?]$/.test(m) ? '' : '.'} ${say('And you?', 'How about you?', 'You?')}`;
    }
    // ---- What are you doing
    if (has('what are you doing', 'what are u doing', 'wyd', 'what you up to', 'what are you up to', 'whatcha doing', 'what u up to', 'up to much')) {
        c.expect = 'activity';
        return `${activityOf(who)}. ${say('What about you?', 'You?', 'What are you up to?')}`;
    }
    if (has('how was your day', 'hows your day', "how's your day", 'how was work', 'good day')) {
        c.expect = 'feeling';
        return `${say('Not bad, thanks!', 'Long, but okay.', 'Pretty good, actually!')} ${activityOf(who)} most of it. ${say('How was yours?', 'And yours?')}`;
    }
    // ---- Feelings
    if (has("i'm sad", 'im sad', 'i feel sad', 'i am sad', 'upset', 'crying', 'lonely')) return say(`Oh no${nm}. Come here. What happened?`, 'Aw, I\'m sorry. Do you want to talk about it?', 'Hey, it\'ll be okay. I\'m here for you.');
    if (has("i'm tired", 'im tired', 'so tired', 'sleepy', 'exhausted')) return say('Have an early night tonight!', 'You work too hard. Put your feet up for a bit.', 'Same, honestly. Big cup of tea?');
    if (has("i'm bored", 'im bored', 'so bored')) return say('Bored? With all those animals? Go and play with the kittens!', 'Let\'s do something then! Park?', 'Ha, me too. Tell me something interesting.');
    if (has("i'm hungry", 'im hungry', 'starving')) return who === 'partner' ? say('Want me to make us something?', 'Shall I cook?') : say('Go and get something to eat then!', 'There\'s a lovely café at the centre, isn\'t there?', 'Me too! What are you having?');
    if (has("i'm happy", 'im happy', 'so happy', 'excited', 'best day')) return say('Aw, I love that for you!', 'That makes me happy too!', 'Ooh, what\'s happened?');
    if (has("i'm sick", 'im sick', 'feel ill', 'not well', 'headache', 'poorly')) return say('Oh no! Get some rest, okay?', 'Poor you. Drink lots of water!', who === 'mum' ? 'Have you taken something for it? Keep warm, sweetheart.' : 'Feel better soon!');
    if (has('stressed', 'so busy', 'too much work')) return say('Take a breath. One thing at a time.', 'Don\'t overdo it. The animals need you in one piece!', 'You\'ll get through it, you always do.');
    // ---- Love / miss
    if (has('i love you', 'love you', 'luv u', 'love u')) return { mum: 'Love you too, sweetheart. More than anything.', dad: 'Love you too, kiddo.', gran: 'I love you too, my darling. Always.', mia: 'Love you more, bestie!', jay: 'Haha, love you too, mate.', elly: 'Oh, stop it! You\'re a darling.' }[who] || say('Aw, that\'s sweet!', 'Ha! Thank you!');
    if (has('miss you', 'miss u')) return say('Miss you too! Come and see me soon?', 'Aw, I miss you too.', 'We need to catch up properly!');
    // ---- About them
    if (has("what's your name", 'whats your name', 'who are you', 'your name')) return NAMES_OF[who] ? `It's me, ${NAMES_OF[who]()}! Silly.` : say(`I'm ${pick(['Sam', 'Alex', 'Jo', 'Chris', 'Ruby', 'Ollie'])}. Nice to meet you!`);
    if (has('how old are you', 'your age')) return AGES[who] || say('Old enough!', 'Ha, that\'s a secret.');
    if (has('where are you', 'where r u', 'where do you live')) return who === 'partner' ? activityOf('partner') : say('Just at home.', 'Out and about!', 'Round the corner.');
    const fav = t.match(/favou?rite (food|colou?r|animal|film|movie|music|song|sport)/);
    if (fav) {
        const k = { food: 'food', color: 'colour', colour: 'colour', animal: 'animal', film: 'film', movie: 'film', music: 'music', song: 'music', sport: 'sport' }[fav[1]];
        c.expect = 'activity';
        return `Hmm, ${V.likes[k]}. ${say('What\'s yours?', 'You?')}`;
    }
    const likeQ = t.match(/do you (like|love|want) (a |an |the |some )?([a-z ]{2,20}?) ?$/);
    if (likeQ) {
        const thing = likeQ[3].trim();
        const fond = /pizza|cake|cat|dog|kitten|puppy|bunn|chocolate|ice cream|coffee|tea|you|music|holiday|beach|sun/.test(thing);
        return fond ? say(`I love ${thing}! Who doesn't?`, `Yes! ${thing[0].toUpperCase() + thing.slice(1)} is the best.`) : say(`${thing[0].toUpperCase() + thing.slice(1)}? Not really my thing, to be honest.`, `Hmm, it's okay I suppose. Do you?`, `I've never really thought about it!`);
    }
    // ---- Invitations / requests
    if (has('do you want to', 'want to come', 'wanna', 'shall we', "let's", 'lets go', 'fancy a', 'fancy going')) {
        if (who === 'stranger') return say('Oh, that\'s kind, but I\'d better get going!', 'Ha, maybe another time!');
        if (who === 'elly') return say('After work, darling, after work!', 'Ooh, only if it involves cake.');
        return say('Yes! Sounds fun.', 'Go on then!', 'I\'d love to! When?', 'Maybe! Let me check what I\'m doing.');
    }
    if (has('can i', 'may i', 'could i')) return who === 'elly' ? say('Only once the to-do list is done, darling!', 'Hmm, ask me nicely after lunch, sweetie.') : who === 'stranger' ? say('Erm, I suppose so!', 'Sure, go ahead!') : say('Of course you can!', 'Go for it!', 'I don\'t see why not!');
    if (has('do you have', 'have you got', 'got any')) return ['shop', 'cashier', 'clerk'].includes(who) ? say('Let me have a look… yes, there\'s one left!', 'I think so! Have a look over there.', 'Ooh, we\'ve just sold out, sorry! More on Monday.') : say('Hmm, I don\'t think so. Why?', 'I might! What do you need?');
    if (has('i got ', 'new job', 'i passed', 'i won', 'guess what', 'good news', 'engaged', 'promotion')) return say('No way! Congratulations!', 'That\'s amazing news! Tell me everything!', 'Wow! I\'m so proud of you!');
    if (has('can you', 'could you', 'will you', 'would you')) return say('Of course! Leave it with me.', 'Sure, no problem.', 'I\'ll try my best!');
    // ---- Compliments / unkind words
    if (has('you look', 'you are so', "you're so", 'youre so', 'pretty', 'beautiful', 'handsome', 'cute', 'nice hair', 'love your', 'you are the best', "you're the best", 'youre the best')) return say('Aw, stop it! You\'re making me blush.', 'That\'s so kind of you!', 'Ha, thank you! You\'re not so bad yourself.');
    if (has('stupid', 'hate you', 'shut up', 'ugly', 'idiot', 'annoying')) return say('Ouch. That\'s a bit mean.', 'Hey! What did I do?', 'Okay… someone\'s grumpy today.');
    // ---- Politeness
    if (word('thanks', 'thank', 'ty', 'cheers')) return say('You\'re welcome!', 'Any time.', 'No problem at all.', 'Don\'t mention it!');
    if (has('sorry')) return say('Don\'t worry about it!', 'It\'s fine, honestly.', 'No harm done!');
    if (has('good night', 'goodnight', 'nighty night', 'night night')) return say(`Night${nm}! Sleep well.`, 'Goodnight! Sweet dreams.', 'Night! Don\'t let the bed bugs bite.');
    if (word('bye', 'goodbye', 'cya', 'later', 'see you', 'see ya', 'gotta go', 'got to go')) return say(`Bye${nm}!`, 'See you soon!', 'Take care!', 'Bye! Speak soon.');
    // ---- Time, date, weather
    if (has('what time', 'the time')) { const m = minuteOfDay(); return `It's ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}. ${hour >= 21 ? 'Nearly bedtime!' : hour < 9 ? 'Early, isn\'t it?' : ''}`.trim(); }
    if (has('what day', 'the date', "what's the date", 'whats the date')) { const d = typeof today === 'function' ? today() : new Date(); return `It's ${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}.`; }
    if (has('weather', 'sunny', 'raining', 'rain', 'cold', 'hot', 'snow')) {
        const mo = (typeof today === 'function' ? today() : new Date()).getMonth();
        const winter = mo === 11 || mo <= 1, summer = mo >= 5 && mo <= 7;
        return winter ? say('Freezing, isn\'t it? Wrap up warm!', 'So cold today. I\'d love some snow though!') : summer ? say('Gorgeous out, isn\'t it?', 'Too hot for me, honestly!') : say('Bit grey, but not too bad.', 'Could be worse! Might rain later.');
    }
    // ---- Animals and work
    const kn = typeof kittens !== 'undefined' && kittens.length === 2 ? kittens.map(c => c.name) : null;
    if (kn && (has(kn[0].toLowerCase(), kn[1].toLowerCase()) || has('kitten'))) return say(`How are ${kn[0]} and ${kn[1]}? Give them a cuddle from me!`, 'Aw, those two kittens! Are they being good?', `I bet ${kn[1]} is causing trouble again!`);
    if (has('cat', 'kitten', 'dog', 'puppy', 'bunny', 'rabbit', 'hamster', 'animal', 'pet', 'adopt', 'fish', 'snake', 'horse')) {
        if (who === 'stranger' || who === 'shop' || who === 'clerk' || who === 'cashier') return say('Oh, you work at the adoption centre? I\'ve been thinking about adopting!', 'Aww, I love animals. I had a cat called Pickle when I was little.', 'Is it true you\'ve got bunnies there?');
        if (who === 'elly') return say('Our animals are the happiest in town, darling.', 'Every one of them deserves a lovely home.');
        c.expect = 'yesno';
        return say('Aw! Send me a photo?', 'How are all the animals doing? Any adopted today?', 'I love hearing about the animals. Any new ones?');
    }
    if (has('work', 'job', 'boss', 'elly')) return who === 'elly' ? say('Speaking of work, darling, don\'t forget the report!', 'Keep it up and there might be a bonus 💗') : say('How\'s work going?', 'Is Elly still wearing all pink?', 'You love that job really!');
    // ---- Food
    const food = t.match(/\b(pizza|burger|cake|chocolate|ice cream|coffee|tea|pasta|sushi|chips|sandwich|soup|cookies?|biscuits?)\b/);
    if (food) return say(`Ooh, ${food[1]}! Now I'm hungry.`, `${food[1][0].toUpperCase() + food[1].slice(1)} sounds perfect right now.`, `Did you say ${food[1]}? Save me some!`);
    // ---- Laughs, short answers
    if (has('haha', 'lol', 'lmao', 'hehe', 'funny')) return say('Haha, I know right!', 'Ha! You\'re funny.', 'Stop, I\'m laughing!');
    if (yes && raw.length < 12) return say('Great!', 'Okay, cool.', 'Nice!');
    if (no && raw.length < 12) return say('Oh. Okay then!', 'Fair enough.', 'No? Shame!');
    if (has('joke')) return pickFresh(who, ['Why did the cat sit on the computer? To keep an eye on the mouse!', 'What do you call a dog magician? A labracadabrador!', 'What do cows read? Cattle-logs!', 'Why are fish so smart? They live in schools!']);
    // ---- Anything else
    if (isQ) { c.expect = 'activity'; return say('Ooh, good question. What do you think?', 'Hmm, I\'m not sure, honestly!', 'I\'d have to think about that one.', 'Why do you ask?'); }
    if (/^ i /.test(t) || t.startsWith(" i'") || t.startsWith(' im ')) return say('Oh really? How come?', 'Ah, I see!', 'Really? Tell me more.', 'Fair enough!');
    return {
        partner: say('Ha, I love you, you know that?', 'Mm-hm, go on…', 'Really?', 'You\'re funny.'),
        mum: say('That\'s nice, love.', 'Oh, is it?', 'Make sure you\'re eating properly!'),
        dad: say('Ha! Right.', 'Is that so?', 'Ask your mum.'),
        gran: say('Oh, how lovely.', 'Is that right, dear?', 'Speak up a bit, dear!'),
        mia: say('Wait, what? Tell me everything', 'Omg haha', 'Stop it!'),
        jay: say('Ha, nice', 'Fair', 'Sounds good'),
        elly: say('Mm, fabulous, darling.', 'How interesting!', 'Write it in the report, sweetie.'),
        cashier: say('Ha! Lovely.', 'You don\'t say!'),
        shop: say('Oh nice!', 'Ha, I love that.'),
        clerk: say('Right you are.', 'Is that so?')
    }[who] || say('Oh, right!', 'Ha, okay!', 'Nice!', 'Sorry, I\'m in a bit of a rush!');
}
