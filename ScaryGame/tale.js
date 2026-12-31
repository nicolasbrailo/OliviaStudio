// ===========================
// 🐾 ANIMAL STORY: the animals have a story of their own
// ===========================
// Owner: "make a storie of there own with animals and zack is pluto and galaxy is suzy i think you know what i
// mean": the story of the game once more, played by animals. Galaxy is the detective (Suzy's part), Pluto is the
// partner (Cody's part), Juno the owl is the boss, a toy mouse is the doll, the rabbits are the lost family and
// Gnarlthroat (bonus 49) sits in the locked house. Button on the title screen, open for everybody.
//  1 the dream: an empty city, and a toy mouse sings   2 Suzy's home at night, then Juno's job
//  3 the locked house: SLAM, 3 things to find, he wakes up and walks about (he never does anything to you)
//  4 he sleeps with the key round his neck (pull while he snores)   5 knocks in the wall (press the numbers)
//  6 two Plutos (only the real one remembers what happened)   7 run: door, street, light tower
//  8 the secret: this was the night BEFORE chapter 1. Galaxy purrs her dream into Suzy's ear: that is where
//    Suzy's dream comes from. 😱 / 💀: and somebody else is counting in that basement.
// 🧑 / 🐈 button: a girl has HANDS (doors, switches), a cat can hide. The others change when THEY want.
// Zack the hedgehog comes along from part 2 and rolls under Gnarlthroat's feet once (B.prick).
// It runs as a `bonus` with tale: true and n: 49 (so haunt.js knows Gnarlthroat's face). Store 'tale' = the part
// you are in, 'taleWon'. Nothing ever happens to the animals. He stays bad.

const TALE_NAME = 'The Cat Who Dreamed It First', TALE_PARTS = 8, RABBITS = 'the Peter Rabbits';      // the lost family; the name is the owner's choice
const taleOn = () => !!(bonus && bonus.tale);

// Gnarlthroat on his feet: put together from all the animals he has stolen from
ANIMAL_POSE.gnarl = f => {
    const w = f > 1 && f < 5 ? [0, 22, -22][f - 2] : 0, up = f === 1 ? 1 : 0, D = '#1c1620', hx = 23.5, hy = 12 - up;
    return [['#b8601e', aEll(3.6, 13, 1.8, 6.4, -20), 1], ['#f0e6da', aEll(2, 8.6, 1.5, 2, -20)], [D, aLeg(8, 21, 9, w * 0.8), 1], ['#c8c0b8', aLeg(19, 21, 9, -w * 0.8), 1], [D, aEll(13, 18, 10, 5.4), 1], ['#4a3a30', aEll(10, 14.6, 5, 2.4, -12)], ['#b8601e', aLeg(10.5, 21, 9, -w), 1], [D, aLeg(21.5, 21, 9, w), 1], [D, aEll(20.6, 16, 4, 4.6, 24)],
        ['#d8d0c8', aEll(hx - 3, hy - 6.6, 1.6, 5.2, -14), 1], ['#b8601e', aTri([hx + 0.4, hy - 3], [hx + 3.6, hy - 9], [hx + 4.6, hy - 1])], [D, aEll(hx, hy, 5.2, 4.6), 1], ['#d8983a', aTri([hx + 3, hy], [hx + 8, hy + 2], [hx + 3, hy + 4])], ['#ffe9a8', aEll(hx - 1.4, hy - 1, 1.7, 1.7)], ['#c8e85a', aEll(hx + 2.8, hy - 1.4, 1.2, 1.2)], ['#0a0608', [Math.round(hx - 1.6), Math.round(hy - 1.4)]], ['#0a0608', [Math.round(hx + 2.6), Math.round(hy - 1.8)]]];
};

function startTale(scene, part = 1) {
    if (titleOpen) closeTitle(); resetStory(scene); phase = 'bonus'; bigChapter = false; partner.here = false; partner.sprite.setVisible(false); doll.g.setVisible(false); monster.timer = 1e9;
    bonus = { n: 49, tale: true, t: 0, no: part, step: 0, night: 0.5, torch: false, quiet: true, items: [], hintT: 0, hud: () => '', shut: () => null, label: () => null, use: () => {}, run: () => {} };
    if (card) { card.destroy(); card = null; } taleStory(scene, part); updateHud();
    const T = (y, s, size, col) => scene.add.text(0, y, s, { fontSize: size, color: col, fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0), c = card = scene.add.container(400, 470, [T(-20, '🐾 The animals\' own story', '22px', '#d6cfe4'), T(16, TALE_NAME, '30px', '#ffd76a')]).setScrollFactor(0).setDepth(1490).setAlpha(0);
    scene.tweens.add({ targets: c, alpha: 1, duration: 350, hold: 2300, yoyo: true, onComplete: () => { if (card === c) card = null; c.destroy(); } });
}

function taleStory(scene, part) {
    const { B, K, soft, dread, next: nextNo, again, hush, back, top, words, btn, oops, chat, tell, jump, rnd, one, shuffle, hard, hearts } = chapterKit(scene, 'gnarl');
    const CAT = GIRL.voice, DOG = PLUTO_MAN.voice, MOUSE = { name: 'Toy mouse', voice: { v: 'kathleen', rate: 1.25 } }, OWL = { v: 'cori', rate: 0.85 }, GNARL = { v: 'reza_ibrahim', rate: 0.76 }, FAKE = { name: PLAYER_NAME, voice: { v: 'amy', rate: 0.8 } };
    skinTex(scene, DOG_NAME); plutoManTex(scene); galaxyTex(scene); animalSkin(scene, 'cat');
    const next = n => { nextNo(n); store.set('tale', n); }, me = player;
    B.hud = () => B.no === 3 ? `🔎 ${B.got || 0}/3` : ''; B.girl = false; B.got = 0; B.hunt = 0;

    // ---- Galaxy and Pluto, and their two shapes ----
    const pup = addCast(DOG_NAME, 'skinDog', DOG, 'flat', 4.5, 4.5, { follow: true, speed: 0.055, delay: 20 }); pup.sprite.setOrigin(0.5, 0.9).setScale(1.7); pup.here = false;
    // Owner: "make zack a hedoge and make everyone turn into a human when they want": Zack comes along, and they all change when THEY want
    const zack = addCast(KID_NAME, animalSkin(scene, 'hedgehog'), { v: 'lessac', rate: 1.2 }, 'flat', 5.5, 4.5, { follow: false, speed: 0.05, delay: 20 }); zack.sprite.setScale(1.5); zack.here = false;
    const wishers = [], canWish = (o, tex, z, man, wait = rnd(8, 20)) => { wishers.push({ o, tex, z, man, on: false, t: wait * 60 }); return o; }; canWish(pup, 'skinDog', 1.7, () => 'plutoMan'); canWish(zack, animalSkin(scene, 'hedgehog'), 1.5, () => humanTex(scene, 'hedgehog'));
    const wishes = () => { if (!canPlay() || me.hidden) return; for (const w of wishers) { if (!w.o.here || w.o.room !== me.room || --w.t > 0) continue; w.on = !w.on; w.t = 60 * rnd(12, 26); w.o.sprite.setTexture(w.on ? w.man() : w.tex, 0).setScale(w.on ? 1.5 : w.z); plutoPuff(w.o.sprite); } };
    const him = addCast(GNARL_NAME, animalSkin(scene, 'gnarl'), GNARL, 'hall', 1.5, 1.5); him.sprite.setScale(3); him.here = false; Object.assign(him, { wait: 0, hunted: 0, sniff: 0, speed: hard(0.022, 0.031, 0.037) });
    const shape = girl => { B.girl = girl; bePlayer(girl ? 'galaxyGirl' : 'skin_cat', CAT, girl ? 1.5 : 1.8); shapeBtn.label.setText(girl ? '🐈 Be a cat' : '🧑 Be a girl'); };
    const shapeBtn = bigButton(scene, 690, 552, '🧑 Be a girl', () => { if (!canPlay()) return; if (me.hidden) { caption('Not in here! A girl is much too big.', 160); return; } shape(!B.girl); plutoPuff(me.sprite); Sounds.meow(); }, { depth: 1500, w: 190, h: 60, fontSize: '20px', color: 0x2a6a7a }); bonusBits.push(shapeBtn); shape(false);
    const at = (room, x, y, fade = 1000) => { appearIn(scene, room, x, y, fade); if (pup.here) standNear(pup); if (zack.here) standNear(zack, 1); };
    const join = () => { zack.here = zack.follow = true; };
    const back2 = () => { if (team.kind !== 'cat') team.set('cat'); }, hands = f => { back2(); if (B.girl) f(); else { Sounds.knock(1); caption('A door needs HANDS. Press 🧑 Be a girl!', 220); } }, paws = f => { back2(); if (!B.girl) f(); else { Sounds.pop(); caption('A girl is too big for that. Press 🐈 Be a cat!', 220); } };

    // ---- The furniture and the doors ----
    B.label = S => me.hidden ? '👣 Come out' : S.kind === 'leave' && B.door ? '🚪 Open the door' : S.kind === 'house' && B.no === 3 && B.flap ? '🐈 Through the cat flap' : S.kind === 'exit' && B.no === 7 ? '🚪 Open the door' : S.kind === 'power' && B.no === 7 && B.tower ? '💡 Switch it on' : S.kind === 'hide' && B.hunt ? '🙈 Hide' : null;
    B.use = S => { if (S.kind === 'leave') hands(B.door); else if (S.kind === 'house') paws(B.flap); else if (S.kind === 'exit') hands(street); else if (S.kind === 'power') hands(B.tower); else if (S.kind === 'hide') paws(() => { hideIn(S); him.sniff = 0; }); };
    B.shut = to => B.no === 1 || B.no === 7 ? null : B.no === 3 && to === 'basement' ? 'The basement is locked. Something in there is breathing.' : null;
    // Two eyes in the dark. They are never quite the same
    // Owner: "pluto and zack wont hide with me": they run to you and squeeze in, and come out again with you
    let inside2 = 0; const friends = () => [pup, zack].filter(o => o.here && o.room === me.room);
    const squeeze = () => {
        if (!me.hidden) { if (inside2) { inside2 = 0; friends().forEach((o, i) => standNear(o, i)); } return; }
        if (!inside2++) { friends().forEach(o => walkTo(o, me.gx, me.gy)); caption(`${friends().map(o => o.name).join(' and ')} squeeze in next to you. Shhh!`, 200); }
        for (const o of friends()) if (inside2 > 90 || !o.path.length) o.sprite.setVisible(false);
    };
    // "you can swap between them any time": you become Pluto, Zack or Juno (team.js) and Galaxy follows; for a talk, a door or
    // a hiding place it is Galaxy again. Pluto points to the next thing, Zack rolls, Juno flies, Galaxy purrs
    const TW = (o, k) => { const w = wishers.find(q => q.o === o), H = HERO[k]; Object.assign(w, { tex: H.tex(scene), z: H.z, man: () => H.man(scene), on: false, t: 60 * rnd(12, 26) }); o.sprite.setTexture(w.tex, 0).setScale(w.z); };
    const team = teamBar(scene, { can: () => B.no > 1 && B.no < 8 && pup.here && zack.here && !me.hidden, swap: k => { B.girl = false; shapeBtn.label.setText('🧑 Be a girl'); TW(pup, k === 'dog' ? 'cat' : 'dog'); TW(zack, k === 'hedgehog' ? 'cat' : 'hedgehog'); }, power: {
        cat: t => { if (him.here && him.room === me.room) him.wait = Math.max(him.wait, 90); if (t % 150 === 0) Sounds.purr(); if (!t) caption('Purrrr... Everybody feels much better now.', 150); }, hedgehog: teamRoll, owl: teamFly,
        dog: t => { if (t % 260) return; const L = B.items.filter(o => !(B.have || []).includes(o.room) && o.t.active), o = L.find(q => q.room === me.room) || L[0]; Sounds.woof(); if (!o) { caption('Sniff, sniff. Nothing is hidden here.', 150); return; } if (o.room === me.room) { floatText(scene, o.t.x, o.t.y - 20, '🐾 Here!'); caption('Sniff, sniff! It is right here, in this room!', 180); } else caption(`Sniff, sniff! Something is in the ${ROOMS[o.room].name}!`, 220); } } });
    B.two = pup; B.draw = () => { if (!talking.on && !fright) again(); if (team.kind !== 'cat' && (talking.on || fright)) { team.kind = 'cat'; TW(pup, 'dog'); TW(zack, 'hedgehog'); shape(false); } team.draw(); if (team.kind === 'cat') petTwo(() => { Sounds.woof(); floatText(scene, pup.sprite.x, pup.sprite.y - 50, 'WOOF!'); if (him.here && him.room === me.room && B.no === 3) him.wait = Math.max(him.wait, 180); }); squeeze(); wishes(); shapeBtn.setVisible(!talking.on && !fright && !runOver && team.kind === 'cat'); if (me.room === 'office') boss.sprite.setVisible(false); const s = him.sprite; if (!s.visible) return; const z = Math.abs(s.scaleX), k = s.flipX ? -1 : 1, X = q => s.x + k * (q - 16) * z, y = s.y - 19.4 * z; bonusG.fillStyle(0xffe9a8, 0.95).fillCircle(X(22.1), y, 1.7 * z).fillStyle(0xc8e85a, 0.95).fillCircle(X(26.3), y - z * 0.4, 1.2 * z).fillStyle(0x0a0608, 1).fillCircle(X(22.1), y, 0.7 * z).fillCircle(X(26.3), y - z * 0.4, 0.5 * z); };

    // ---- He looks for you. Always slower than you, through doors too; a hidden cat he only smells ----
    const REST = () => hard(3600, 2700, 2100) + rnd(0, 900), DOWN = () => { const f = randomFreeTile('basement', 0); return { here: true, room: 'basement', gx: f.gx, gy: f.gy, path: [], hunted: 0, sniff: 0 }; };      // Owner: "make gnarlthroat like skitter bones so he doesnt come often": he lives in the locked basement and only comes up now and then
    const goAway = say => { Object.assign(him, DOWN(), { wait: REST() }); placeSprite(him); Sounds.creak(0.2); caption(say, 200); };
    // Owner: "make him not do anything to you": he never catches anybody. He comes close, looks, says something odd and goes
    const near = () => {
        him.path = []; Sounds.breath(); if (B.run7) { him.wait = hard(200, 150, 120); floatText(scene, him.sprite.x, him.sprite.y - 90, 'Quack!', '#ffd76a'); caption(one(['"Quack," he says, very angry. But he only looks at you.', 'He stops. He has forgotten what he wanted to say.']), 200); return; }
        if (B.prick && zack.here) { B.prick = 0; standNear(zack); Sounds.boo(); floatText(scene, him.sprite.x, him.sprite.y - 90, 'OUCH!', '#ffd76a'); goAway('Zack has rolled under his feet! He hops back down to the basement.'); return; }
        goAway(one(['He looks at you for a long time. "Meow?" he says, with your own voice. Then he goes away.', 'He sniffs at your ear. Then he goes back down to the basement.', 'He tries to purr. It sounds like a door. Then he goes away.']));
    };
    const step = () => {
        if (!him.here) return; if (him.wait > 0) { him.path = []; if (--him.wait === 0 && !B.run7) { Sounds.breath(); if (him.room !== me.room && !speechBusy) { const l = one(['Galaxy! Dinner is ready, come here!', 'Galaxy, where are you? I have got fish for you!', 'Here, kitty! It is only me, your Suzy!']); speak(FAKE, l); caption(`Somewhere in the house: "${l}"`, 260); } } return; }
        const same = him.room === me.room, R = ROOMS[him.room], door = same ? null : roomRoute(him.room, me.room)[0], L = door && R.links[door]; him.hunted++;
        if (same && me.hidden) { if (!him.sniff++) walkTo(him, me.hidden.gx + 0.5, me.hidden.gy + 1.5); if (him.sniff % 50 === 0) Sounds.breath(); if (him.sniff > hard(150, 210, 260)) goAway('He sniffs. He says "Meow?" with your own voice. Then he goes away.'); return; }
        him.sniff = 0; const x0 = L ? L.x : Math.floor(me.gx - R.x0), y0 = L ? L.y : Math.floor(me.gy - R.y0); if (him.hunted % 14 === 0 || !him.path.length) him.path = findPath(him, (x, y) => x === x0 && y === y0) || [];
        if (L && Math.floor(him.gx) === R.x0 + L.x && Math.floor(him.gy) === R.y0 + L.y) { Object.assign(him, arrivalSpot(him.room, door), { room: door, path: [], wait: 0 }); placeSprite(him); Sounds.creak(0.2); return; }
        if (same) { if (him.hunted % 50 === 0) Sounds.heartbeat(0.3); if (him.hunted % 32 === 0) Sounds.step(0.14); if (!B.run7 && him.hunted > hard(480, 660, 780)) { goAway('He has forgotten what he was looking for.'); return; } if (Math.hypot(him.gx - me.gx, him.gy - me.gy) < 1.3) near(); }
    };

    // ---- 1. The dream ----
    const dream = () => {
        next(1); B.night = 0.45; B.purple = true; pup.here = pup.follow = false; at('street', 4.5, 5.5, 1600); let shy = 0; Object.assign(him, { here: true, room: 'square', gx: ROOMS.square.x0 + 5.5, gy: 2.5, path: [] }); placeSprite(him);
        talk([[me, 'Where is everybody? No people, no birds. Not even one mouse.'], [null, '(You are a cat in an empty city. Far away, something small is singing.)'], [me, 'Somebody is singing. I will only have a look. Cats always only have a look.']], () => {
            goal('🎵 Follow the song to the hospital'); addItem('hospital', '🐭', mouse, [4.5, 3.5]);
            B.run = () => { if (!B.met1) musicTrail('hospital'); if (him.here && me.room === 'square' && ++shy > 50 && (shy > 420 || Math.hypot(him.gx - me.gx, him.gy - me.gy) < 4)) { him.here = false; Sounds.breath(); caption('Who was that? It had a tail. Or a wing. Or both of them.', 260); } };
        });
    };
    const mouse = () => { B.met1 = true; him.here = false; music.near = 1; goal(''); talk([[MOUSE, 'One little rabbit went out to play. Nobody heard what it wanted to say.'], [me, 'You are a toy mouse. I should bite you. But you sing very nicely.'], [MOUSE, 'Listen, little cat. There is a locked house. Somebody in there steals voices.'], [MOUSE, 'He will call you with a voice that you love. Do not believe it!'], [me, 'Who is he? And why are you whispering?'], [MOUSE, 'Because he is standing behind you.']], () => jump(home)); };

    // ---- 2. Suzy's home at night, and Juno's job ----
    const bed = () => { const p = gridToWorld(ROOMS.flat.x0 + 1.15, 1.75), s = scene.add.sprite(p.x, p.y - 20, 'youZ').setOrigin(0.5, 1).setScale(1.35).setAngle(63).setDepth(106.6); bonusBits.push(s); return s; };
    const home = () => {
        next(2); B.purple = false; B.night = 0.42; pup.here = pup.follow = true; B.run = () => {}; at('flat', 3.5, 3.5); B.sleep = bed();
        talk([[pup, 'Galaxy, wake up! You kicked me in your sleep. Six times!'], [me, 'I had a dream. An empty city, and a toy mouse who sang about rabbits.'], [pup, 'I slept next to the fridge, and I dreamed about sausages. That was better.'], [me, 'Shh, not so loud! Suzy is asleep. She does not even know that we come in at night.'], [pup, 'One day I will be her dog. I can smell it.'], [null, '(Outside an owl hoots three times. That is Juno. She has got a job for you.)']], () => { goal('🚪 Go to Juno. A door needs hands: 🧑'); B.door = office; });
    };
    const office = () => {
        B.door = null; B.sleep.destroy(); B.night = 0.35; join(); at('office', 7.5, 4.5); const boss2 = addCast(OWL_NAME, animalSkin(scene, 'owl'), OWL, 'office', 4.5, 4.5); boss2.sprite.setScale(2); canWish(boss2, animalSkin(scene, 'owl'), 2, () => humanTex(scene, 'owl'), 2);
        talk([[boss2, 'You are late. At night this office belongs to me, so please do not touch the biscuits.'], [boss2, `A whole family has disappeared: ${RABBITS}. ${BUNNY_NAME}, his mother and the two little ones. Four rabbits!`], [boss2, 'They were last seen at the locked house. Nobody has heard one single sound from them.'], [me, 'A locked house? Pluto, that is just like in my dream!'], [pup, 'Was there a sausage in it, too?'], [boss2, 'Take Zack with you. He is a hedgehog. He is not afraid of anything, but everything is afraid of him.'], [zack, 'Hello. I never blink. You will get used to it.'], [boss2, 'Go now, all three of you. And be back before the sun comes up.']], () => { goal('🚪 Go to the locked house'); B.door = () => { boss2.here = false; B.door = null; house(); }; });
    };

    // ---- 3. The locked house ----
    const FOUND = { kitchen: ['🥕', [2.5, 5.5], [['me', 'Half a carrot. Somebody stopped eating in the middle of a bite.'], ['pup', 'I would never do that. Something must have been very scary.']]], nursery: ['🎀', [5.5, 5.5], [['me', 'A pink ribbon. The littlest rabbit wears it on her left ear.'], ['pup', 'It smells of rabbit. And of cat, and fox, and owl. All in one!']]], library: ['📖', [4.5, 4.5], [['me', 'A diary! "Tonight Mum called us from the basement. But Mum was standing next to me."'], ['pup', 'Then who was it that called them?']]] };
    const house = () => { next(3); B.got = 0; B.have = []; B.night = 0.5; pup.here = true; join(); B.prick = 1; shape(false); at('street', 7.5, 3.5); goal('🏚️ The locked house has a cat flap!'); B.flap = () => { B.flap = null; inside(); }; };
    const inside = () => { goal(''); B.night = 0.55; at('hall', 6.5, 1.5, 1300); K.wait(50, () => { Sounds.slam(); scene.cameras.main.shake(soft ? 0 : 220, 0.004); talk([[null, '(SLAM! Behind you the cat flap shuts. It has no lock. But it does not open any more.)'], [pup, 'Galaxy? Why did you say "just like my dream" with such a deep voice?'], [me, 'I have not said anything at all.']], search); }); };
    const search = () => { goal(`🔎 Find 3 things of ${RABBITS}`); for (const [room, [e, p, L]] of Object.entries(FOUND)) if (!B.have.includes(room)) addItem(room, e, () => { B.have.push(room); B.got++; updateHud(); him.path = []; const more = B.got === 1 ? [[null, '(Down in the basement something wakes up. It meows, it barks and it hoots, all at the same time.)'], [pup, 'He is awake! But Juno says that he only steals voices. He never hurts anybody.'], [zack, 'If he comes too close, I will roll under his feet. But I can only do that once.']] : []; talk([...L.map(([w, t]) => [w === 'me' ? me : pup, t]), ...more], () => { if (B.got === 3) { him.here = false; B.hunt = 0; nap(); return; } if (B.got === 1) wake(); else if (him.room === me.room) him.wait = Math.max(him.wait, 60); }); }, p); };
    const wake = () => { B.hunt = 1; goal('🔎 Find all 3!'); Object.assign(him, DOWN(), { wait: hard(1800, 1300, 1000) }); placeSprite(him); B.run = () => step(); };

    // ---- 4. The key round his neck ----
    const nap = () => { goal(''); talk([[pup, 'Listen! He is snoring. He has lain down on the basement stairs.'], [me, 'And the key hangs round his neck. Of course it does. Stay here and do not wag.'], [zack, 'I will hold his tail. The dog, I mean. Not the other one.']], keyGame); };
    const keyGame = () => {
        next(4); back(ART.narrowStairs(scene)); const g = top(), z = K.who(400, 352, animalTex(scene, 'gnarl'), 8), paw = top(1486), w = words(); let got = 0, mode = 'snore', left = 150, end = 0, trick = 0; const P = scene.input.activePointer, over = () => P.isDown && Math.abs(P.x - 400) < 190 && Math.abs(P.y - 500) < 46;
        w.setText(tell('Pull. But only while he snores.', 'HOLD the button while he snores. Let go when his ear moves!')); btn('🐾 Hold to pull', 400, 500, () => {}, 380, 86, 0x8a6a1e); B.mode4 = () => mode; B.pull4 = over; const SPACE = scene.input.keyboard.addKey('SPACE');
        beginFright('taleKey', t => {
            const pull = !end && !gamePaused && (B.pull4() || SPACE.isDown); if (--left <= 0) { if (mode === 'snore') { mode = 'ear'; left = hard(62, 40, 30); trick = !soft && Math.random() < 0.3; Sounds.pop(); } else if (mode === 'ear') { mode = trick ? 'snore' : 'look'; left = trick ? rnd(60, 130) : rnd(50, 100); if (!trick) Sounds.breath(); } else { mode = 'snore'; left = rnd(90, 210); } }
            if (mode === 'snore' && t % 70 === 0) Sounds.snore(); if (pull && mode !== 'look') got = Math.min(1, got + hard(0.0042, 0.003, 0.0025)); if (pull && mode === 'look') { got = Math.max(0, got - 0.12); mode = 'snore'; left = rnd(110, 180); Sounds.boo(); w.setText('He opens one eye. "Meow?" The key slides back a bit.'); }
            z.setFrame(5).setY(352 + (mode === 'snore' ? Math.sin(t / 22) * 4 : 0)); const ez = 8, ey = z.y - 19.4 * ez; g.clear(); paw.clear(); for (const [q, r] of [[22.1, 14], [26.3, 10]]) { const x = 400 + (q - 16) * ez; if (mode === 'look') paw.fillStyle(0xffe9a8, 1).fillCircle(x, ey, r).fillStyle(0x0a0608, 1).fillEllipse(x + Math.sin(t / 8) * 3, ey, r * 0.5, r * 1.4); else paw.fillStyle(0x1c1620, 1).fillCircle(x, ey, r + 6).lineStyle(3, 0x6a5a6a, 1).lineBetween(x - r * 0.7, ey + 2, x + r * 0.7, ey + 2); }
            if (mode === 'ear') { const a = Math.sin(t / 3) * 7; paw.fillStyle(0xe07a2a, 1).fillTriangle(462, 250 - 72, 500, 250 - 72, 488 + a, 250 - 122); } const kx = 452 - got * 230, ky = 268 + got * 62; paw.lineStyle(3, 0xc8b890, 1).lineBetween(452, 238, kx, ky).fillStyle(0xffd23a, 1).fillCircle(kx, ky, 11).fillRect(kx - 3, ky, 6, 30).fillRect(kx, ky + 20, 11, 5).fillStyle(0x1c1620, 1).fillCircle(kx, ky, 5).fillStyle(0xd8782c, 1).fillEllipse(kx - 34, ky + 22, 62, 26).fillStyle(0xf6f0e8, 1).fillEllipse(kx - 8, ky + 20, 20, 22);
            if (mode === 'snore') K.zzz.setText('Z'.repeat(1 + Math.floor(t / 34) % 3)).setAlpha(0.8); else K.zzz.setText(mode === 'ear' ? '!' : '👁️'); paw.fillStyle(0x0a080a, 0.9).fillRect(300, 50, 200, 12).fillStyle(0xffd76a, 1).fillRect(302, 52, 196 * got, 8);
            if (got >= 1 && !end) { end = 1; Sounds.keyFound(); w.setText('You have got it!'); } if (end && ++end > 60) chat([[me, 'I have the key. He smells of every animal that I know.'], [pup, 'Then quickly, down into the basement, before he misses it!']], wall);
        });
    };
    { const o = K.open; K.open = () => { const g = o(); K.zzz = K.text(540, 110, '', '34px', '#9ad8ff'); return g; }; }

    // ---- 5. The knocks in the wall ----
    const wall = () => { next(5); B.hunt = 0; pup.here = true; B.run = () => {}; B.night = 0.5; at('basement', 2.5, 4.5); talk([[null, '(The basement is empty. But then something knocks. It comes from inside the wall.)'], [me, 'It is the Peter Rabbits! They cannot call. He has taken their voices. So they thump!'], [zack, 'I know this. When you have no voice, you must knock.'], [pup, 'They want to know that it is really us. We must knock back the same!']], () => knocks(0)); };
    const knocks = r => {
        next(5); back(ART.cellar(scene)); const g = top(), w = words(), LEN = hard([1, 2, 2], [2, 2, 3], [2, 3, 3])[r], MAX = hard(4, 5, 5), L = Array.from({ length: LEN }, () => rnd(1, MAX)), GAP = hard(34, 28, 24), dust = []; let t0 = 60, open = false, again = false, k = 0, miss = 0, end = 0, T = 0; const total = L.reduce((a, b) => a + b, 0) * GAP + LEN * 46;
        const when = []; { let u = 0; L.forEach(n => { for (let i = 0; i < n; i++) { when.push(u); u += GAP; } u += 46; }); } w.setText(tell(`${r + 1}/3   They are knocking.`, `${r + 1}/3   Count the knocks${LEN > 1 ? '. Wait for the pause, then count again' : ''}!`)); const N = Array.from({ length: MAX }, (_, i) => btn(`${i + 1}`, 400 + (i - (MAX - 1) / 2) * 92, 500, () => B.say5(i + 1), 80, 80, 0x5a4a3a)), more = btn('👂 Again', 700, 200, () => { if (open && !end) again = true; }, 140, 60, 0x3a5a4a);
        B.need5 = () => open && !end ? L[k] : 0; B.say5 = n => { if (!open || end) return; if (n === L[k]) { k++; Sounds.knock(1); w.setText(`Yes, ${L.slice(0, k).join(' and ')}!`); if (k === LEN) { end = 1; Sounds.coin(); } } else { miss++; Sounds.boo(); w.setText(`The wall is quiet. That was wrong. ${hearts(miss)}`); } };
        beginFright('taleKnock', t => {
            T = t; if (again) { again = open = false; k = 0; t0 = t + 24; w.setText('Listen again.'); } const u = t - t0; if (when.includes(u) && !open) { Sounds.knock(1); dust.push([rnd(330, 470), rnd(150, 230), t]); } if (u > total && !open && !end) { open = true; w.setText(LEN > 1 ? `How many? First the first ones! (${LEN} numbers)` : 'How many knocks were there?'); } N.forEach(b => b.setAlpha(open ? 1 : 0.35)); more.setAlpha(open && !end ? 1 : 0.35);
            g.clear().fillStyle(0x2a2420, 1).fillRect(290, 100, 220, 200); for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) g.fillStyle((x + y) % 3 ? 0x5a4a40 : 0x66564a, 1).fillRect(292 + x * 55 + (y % 2) * 8, 102 + y * 33, 50, 29); for (const [x, y, a] of dust) { const q = (t - a) / 30; if (q < 1) g.fillStyle(0xfff0d0, 0.9 * (1 - q)).fillCircle(x, y, 8 + q * 30).fillStyle(0xd8c8a8, 1 - q).fillCircle(x - 20 * q, y + 50 * q, 4).fillCircle(x + 24 * q, y + 40 * q, 3); }
            if (miss > 2) { oops('Something else knocks back. Eight times. It has eight feet.', () => knocks(r)); return; } if (end && ++end > 64) { endFright(); if (r < 2) { knocks(r + 1); return; } K.wipe(); jump(rabbits); }
        });
    };
    const rabbits = () => {
        const L = [['skin_bunny', 4.5, 3.5, 1.7], ['skin_bunny', 5.5, 3.5, 2.1], ['skin_bunny', 5.5, 2.5, 1.2], ['skin_bunny', 4.5, 2.5, 1.2]]; animalSkin(scene, 'bunny'); B.buns = L.map(([k, x, y, z]) => { const o = addCast(BUNNY_NAME, k, { v: 'ryan', rate: 1.3 }, 'basement', x, y); o.sprite.setScale(z); return canWish(o, k, z, () => humanTex(scene, 'bunny'), rnd(1, 6)); });
        talk([[null, `(A stone falls out of the wall. Two long ears. Four ears. Eight ears! It is ${RABBITS}, all four of them.)`], [pup, `${BUNNY_NAME}! We have found you! Why do you not say anything?`], [null, `(${BUNNY_NAME} opens his mouth, but nothing comes out. So he writes in the dust with his foot.)`], [me, 'It says: HE IS NOT ON THE STAIRS ANY MORE.'], [null, '(Then the light goes out.)']], () => plutos(0));
    };

    // ---- 6. Two Plutos ----
    const ASK = [['Pluto, what did we find in the kitchen?', 'Half a carrot. It was not even a sausage.', 'Half a cake. It was not even a sausage.'], ['Pluto, who has sent us to this house?', 'Juno! She does not share her biscuits.', 'Juno! She gave us all her biscuits.'], ['Where did you sleep last night?', 'Next to the fridge. It hums so nicely.', 'In the big bed. It is so nice and soft.'], ['How many Peter Rabbits are we looking for?', 'Four. And I have counted all the ears.', 'Five. And I have counted all the ears.'], ['What did the toy mouse say in my dream?', 'Do not believe a voice that you love.', 'Always believe a voice that you love.'], ['Who can roll up into a ball?', 'Zack! I sat on him once, and never again.', 'Juno! I sat on her once, and never again.'], ['Why did the cat flap scare us so much?', 'It has no lock, but it did not open any more.', 'It has a big lock, and you had lost the key.']];
    let Q6 = null;
    const plutos = r => {
        if (!r) Q6 = shuffle(ASK.slice()); next(6); back(ART.nightRoom(scene)); if (!r) B.miss6 = 0; const g = top(1483.5), w = words(74, '21px'), NEED = hard(3, 4, 5), [q, yes, no] = Q6[r], good = rnd(0, 1), X = i => 250 + i * 300; let pick = -1, end = 0; const D = [0, 1].map(i => K.who(X(i), 330, 'skinDog', 5.4).setFlipX(i === 1)); w.setText(tell(`${r + 1}/${NEED}   "${q}"`, `${r + 1}/${NEED}   Only the real one knows!   "${q}"`)); speak(me, q);
        const say = K.text(400, 412, '', '20px', '#9ad8ff'); [yes, no].forEach((s, k) => { const i = k ? 1 - good : good; btn(`"${s}"`, X(i) + (i ? 4 : -4), 490, () => B.pick6(i), 290, 104, 0x3a4a5a).label.setWordWrapWidth(270).setFontSize(18).setAlign('center'); }); B.good6 = () => end ? -1 : good; B.pick6 = i => { if (!end) pick = i; };
        beginFright('talePluto', t => {
            g.clear(); D.forEach((d, i) => d.setFrame(Math.floor(t / 24 + i) % 5 === 0 ? 3 : 0)); if (pick >= 0 && !end) { end = pick === good ? 1 : -1; if (end > 0) { Sounds.woof(1.1); say.setText('"Woof! Of course it is me!"'); } else { B.miss6++; Sounds.boo(); say.setText(`It smiles. Pluto never smiles like that. ${hearts(B.miss6)}`); } }
            if (end) { const o = D[1 - good]; end += Math.sign(end); o.setTint(0x6a5a7a); if (!soft) { const k = o.flipX ? -1 : 1, a = Math.min(1, Math.abs(end) / 30); g.fillStyle(0xffe9a8, a * 0.35).fillEllipse(o.x + k * 20, 250, 170, 120); } }
            if (B.miss6 > 2) { oops('You pat the wrong dog. It has feathers under its fur.', () => plutos(0)); return; } if (Math.abs(end) > 80) { const ok = end > 0; endFright(); if (!ok) { plutos(r); return; } if (r + 1 < NEED) { plutos(r + 1); return; } K.wipe(); jump(run); }
        });
    };

    // ---- 7. Run! ----
    const run = () => {
        next(7); dropBuns(); hush(0); B.night = 0.5; pup.here = true; join(); B.prick = 1; at('hall', 2.5, 7.5); talk([[pup, 'That was HIM! He even had my ears on! I want them back!'], [me, 'He keeps the voices in his throat. Juno says that he cannot stand bright light.'], [pup, 'The light tower in the square! It shines over the whole city!'], [zack, 'Then run. I will roll behind you. Downhill I am very fast.'], [me, 'Then he has to come with us. Hey, Gnarlthroat! You meow like a DUCK!']], () => { chase('hall', 0.5, 2.5, hard(100, 60, 40)); goal('🏃 To the front door! It needs hands: 🧑'); });
    };
    const dropBuns = () => { (B.buns || []).forEach(o => { o.here = false; }); };
    const chase = (room, x, y, wait) => { B.run7 = true; Object.assign(him, { here: true, room, gx: ROOMS[room].x0 + x, gy: y, path: [], wait, hunted: 0, sniff: 0 }); placeSprite(him); B.run = () => step(); };
    const street = () => { Sounds.creak(0.3); at('street', 4.5, 2.5, 800); chase('street', 4.5, 1.5, hard(170, 110, 80)); goal('🏃 To the light tower in the Square!'); B.tower = light; };
    const light = () => {
        B.tower = null; B.run = () => {}; B.run7 = false; goal(''); him.path = []; B.night = 0.02; Sounds.cheer(); const f = tilesNear()[2] || tilesNear()[0]; Object.assign(him, { here: true, room: 'square', gx: f.gx, gy: f.gy }); placeSprite(him);
        for (let i = 0; i < 14; i++) scene.time.delayedCall(i * 260, () => { if (taleOn() && him.sprite.active) { floatText(scene, him.sprite.x + rnd(-60, 60), him.sprite.y - 60, one(['Meow!', 'Hoo-hoo!', 'Yip!', 'Baa!', 'Quack!', 'Moo!', 'Tweet!']), one(['#ffd76a', '#9ae8ff', '#ff9ad0'])); Sounds.pop(); } });
        talk([[him, 'Not the light! Now everybody can see that I am only sewn together!'], [null, '(He opens his mouth to shout. A hundred voices fly out, all over the roofs. The last one is very small.)'], [{ name: BUNNY_NAME, voice: { v: 'ryan', rate: 1.3 } }, 'Hello? Hello! I can hear myself! I have got so much to tell you!'], [him, 'I will find other voices. There are so many of them. You talk in your sleep, little cat.'], [null, '(He creeps back to the locked house. The door opens for him. It has not opened for anybody else.)'], [pup, 'Galaxy, he did not close that door himself. So who was it?']], () => { him.here = false; last(); });
    };

    // ---- 8. The secret ----
    const last = () => {
        next(8); B.night = 0.35; join(); shape(false); at('flat', 3.5, 2.5, 1500); bed();
        talk([[pup, 'Home again! And Suzy is still asleep. She has not noticed a thing.'], [me, 'Something is still in that house. It has got no tail, and it was counting. I heard it in the wall.'], [me, 'That is no job for animals. Somebody has to go there who is very brave, and who has a friend.'], [zack, 'I will help her, too. One day I will be the new kid in her school. She must not know that I am a hedgehog.'], [pup, 'Suzy is brave! But we cannot tell her. She does not understand Woof.'], [me, 'Then I will tell her as cats do it. Be quiet now, and watch.'], [null, '(You lie down next to her ear. You purr the whole dream into it: an empty city, a song, a locked house.)'], [null, '(Suzy turns over. "Just like my dream," she says in her sleep.)'], [me, 'Now she will know what to do. Tomorrow she will think it was her own dream.']], () => {
            Sounds.purr(); const end = () => { store.set('tale', 1); store.set('taleWon', true); goal(''); runOver = true; useBtn.setVisible(false); Sounds.cheer(); endScreen(scene, soft ? 'THE FIRST DREAM' : 'EIGHT... NINE...', '#ffd76a', soft ? 'Now you know who dreamed it first. 🐈\nSuzy\'s story begins tomorrow morning.' : 'Now you know who dreamed it first. 🐈\nAnd it has nearly finished counting.', '🏠 Title', () => location.reload()); };
            if (soft) { end(); return; } back(ART.nightRoom(scene)); const w = words(210, '30px'), S = ['One.', 'Two.', 'Three.', 'Four.', 'Five.', 'Six.', 'Seven.', 'Eight.', 'Nine.'], GO = rnd(5, 8); K.wait(60 + GO * 62, () => { K.wipe(); jumpThen(scene, null, 30, () => { hush(0); end(); }); }, t => { if (t % 62 === 1 && t < GO * 62) { w.setText(`In the basement of the locked house:\n\n"${S[Math.floor(t / 62)]}"`); Sounds.heartbeat(0.35); } });
        });
    };

    B.start = { dream, home, house, keyGame, wall, knocks, plutos, run, last };      // for the tests
    const later = f => () => { pup.here = true; join(); B.prick = 1; B.night = 0.55; at('hall', 6.5, 2.5); f(); }; [dream, home, house, later(nap), wall, later(() => plutos(0)), run, last][part - 1]();
}

// ---- The button, and what the other files need to know ----
const taleTitle = openTitle; openTitle = scene => { taleTitle(scene); const b = bigButton(scene, 132, 518, '🐾 Animal stories\nand animal house', () => openAnimals(scene), { depth: 5001, w: 200, h: 58, fontSize: '17px', color: 0x2a7a5a }); b.label.setAlign('center'); titleBits.push(b); };
function openAnimals(scene) {
    const n = store.get('tale', 1), more = n > 1, bits = [], close = () => bits.forEach(q => q.destroy()), D = 5201, go = f => () => { close(); f(); }, B = (y, s, f, color, w = 520, x = 400, h = 66) => { const b = bigButton(scene, x, y, s, f, { depth: D, w, h, fontSize: '21px', color }); b.label.setAlign('center'); bits.push(b); return b; };
    bits.push(dimScreen(scene, 5200, 0.95), scene.add.text(400, 44, '🐾 The animals', { fontSize: '30px', color: '#ffd76a', fontStyle: 'bold' }).setOrigin(0.5).setScrollFactor(0).setDepth(D));
    B(100, more ? `▶ ${TALE_NAME}: part ${n}` : `▶ ${TALE_NAME}`, go(() => startTale(scene, n)), 0x2a6a4a, more ? 500 : 640, more ? 330 : 400, 56); if (more) B(100, '✨ Start', go(() => startTale(scene, 1)), 0x3a4a6a, 130, 655, 56);
    B(166, `🌙 Galaxy's Nine Lives   ❤️ ${livesBack()}/9`, go(() => openNights(scene)), 0x4a3a7a, 640, 400, 56); B(232, `🏷️ Eight Tags   ${packWon().length}/8`, go(() => openPack(scene)), 0x7a4a2a, 640, 400, 56); B(298, `📖 The Torn Page   📄 ${wildWon().length}/8`, go(() => openWild(scene)), 0x2a4a7a, 640, 400, 56);
    B(364, `🪞 The World Under the Water   🪞 ${underWon().length}/8`, go(() => openUnder(scene)), 0x1f5a7a, 640, 400, 56); B(430, '🏘️ Animal Town 🎪 🚂 🍲', go(() => startTown(scene)), 0xb8862a, 400, 280, 56); B(430, '🏡 Animal house', go(() => openZoo(scene)), 0x8a3a6a, 228, 606, 56);
    const two = () => twoOn() ? '👫 2 players: you are Galaxy, a friend is Pluto (W A S D + E)' : '🧍 1 player   (tap for 2: Galaxy and Pluto)', t = B(496, two(), () => { store.two = !twoOn(); store.set('twoPlayers', store.two); t.label.setText(two()); Sounds.pop(); }, 0x2a5a8a, 640, 400, 56); t.label.setFontSize('17px'); B(562, '⬅ Back', close, 0x6a6a78, 240, 400, 52);
}
const taleHud = updateHud; updateHud = () => { if (taleOn()) hud.setText(`🐾 ${bonus.no}/${TALE_PARTS}   ${bonus.hud()}`); else taleHud(); };
