// ===========================
// BONUS CHAPTERS 13-18: PART 3, RATTLEGRIM
// ===========================
// Owner: "do all of your ideas and choose a very scary name for the big
// sister" (Skitterbone's big sister = RATTLEGRIM):
//  13 Rattlegrim hunts you through the house while you save her 3 dolls
//  14 the dolls Rose, Daisy and Ivy tell their stories: copy their songs (simon)
//  15 the empty fair: stop the carousel at the unicorn     -> Rose's laugh
//  16 the night school: get under a desk before it is dark -> Daisy's voice
//  17 the ghost train: something strange? go back. Else on -> Ivy's dream
//  18 the other you takes your place, and the last lullaby for Rattlegrim
//     (owner, later: "make rattlegrim always bad": she only PRETENDS to sleep)
// Same engine as bonus.js / bonus2.js. Rooms (room.js): fair, school, train.

BONUS.push('Rattlegrim', 'The Three Dolls', 'The Empty Fair', 'The Night School', 'The Ghost Train', 'The Other Me');
BRIDGES.push('That night, something very big was rattling at the door...', 'The three dolls are safe. And now they want to tell you something.', 'First: the laugh of Rose. She lost it at the fair...', 'Next: the voice of Daisy. It is still in her old school...',
    'Last: the dream of Ivy. A train comes for it at midnight...', 'The dolls are happy again. But somebody is looking at you from the mirror...');
const dollSays = name => ({ ...DOLL_VOICE, name });
const ROSE = dollSays('Rose'), DAISY = dollSays('Daisy'), IVY = dollSays('Ivy');
const BIG_SISTER = 2.7;             // how much bigger than life

function addRattlegrim(room, x, y) {
    const r = addCast('Rattlegrim', 'crawlTex', SISTER.voice, room, x, y, { crawls: true, speed: 0.03 });
    r.sprite.setScale(BIG_SISTER).setTint(0xffa8b8);
    return r;
}
// Copy the song: n notes light up, then you press them
function simon(n, title, then) {
    const scene = player.sprite.scene, NOTES = [60, 64, 67, 72], seq = Array.from({ length: n }, () => Math.floor(Math.random() * 4));
    let at = 0, showing = true, t0 = 0;
    const play = i => { if (!Sounds.muted && Sounds.ctx && Sounds.ctx.state === 'running') Sounds.tone(440 * 2 ** ((NOTES[i] - 69) / 12), 0.4, 'triangle', 0.25); pads[i].lit = 20; };
    const pads = ['🔴', '🟡', '🟢', '🔵'].map((e, i) => bigButton(scene, 175 + i * 150, 440, e, () => {
        if (showing || gamePaused) return;
        play(i);
        if (seq[at] !== i) { head.setText('Oops! Listen again...'); showing = true; at = 0; t0 = fright.t + 50; return; }
        if (++at < seq.length) return;
        showing = true; at = -1; t0 = fright.t;
    }, { depth: 1500, w: 130, h: 96, fontSize: '40px', color: [0x7a2432, 0x7a6420, 0x2a6a3a, 0x2a4a8a][i] }));
    const head = scene.add.text(400, 352, title, { fontSize: '26px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0).setDepth(1500);
    beginFright('bonusSimon', t => {
        for (const p of pads) p.setScale(p.lit > 0 ? 1.18 : 1).setAlpha(p.lit > 0 ? (p.lit--, 1) : 0.6);
        if (at === -1) { if (t - t0 > 35) { dropBits([head, ...pads]); endFright(); then(); } return; }
        if (!showing) return;
        const k = t - t0 - 40;
        if (k >= 0 && k % 36 === 0) { const i = k / 36; if (i < seq.length) play(seq[i]); else { showing = false; at = 0; head.setText('Now you! Play it back.'); } }
    });
    bonusBits.push(head, ...pads);
    simon.seq = seq;                    // for the tests
}

// ---- 13. Rattlegrim ----
function bonusRattle(scene) {
    const B = bonus, s = crawler.sprite;
    B.night = 0.55; B.got = 0;
    appearIn(scene, 'hall', 5.5, 7.5);
    const skit = addSkitter(), pal = addCast('Partner', 'partnerTex', { v: 'ryan', rate: 1.05 }, 'hall', 6.5, 6.5);
    s.setScale(BIG_SISTER).setTint(0xffa8b8);
    B.hud = () => `🪆 ${B.got}/3`;
    B.shut = to => to === 'basement' ? 'Not down there! We would be trapped.' : null;
    const hunt = wait => crawlerHunts('kitchen', wait);
    const caughtMe = () => tryAgain(scene, 'RATTLE RATTLE!', () => { appearIn(scene, 'hall', 5.5, 3.5); hunt(260); });
    B.run = () => { if (B.step === 1) { crawlerStep(caughtMe); if (crawler.room && crawler.walkT % 50 === 0) floatText(scene, s.visible ? s.x : player.sprite.x, (s.visible ? s.y : player.sprite.y) - 110, s.visible ? 'RATTLE' : '...rattle...', '#ff8a9a'); } };
    const saved = [[[ROSE, 'Take me with you! She never lets us sleep.']], [[DAISY, 'Quick, I can hear her bones. She is coming!']], [[IVY, 'Run back to the others! Do not look behind you!']]];
    const start = () => {
        B.step = 1; hunt(200); goal('🪆 Bedroom  🪆 Library  🪆 Nursery');
        ['bedroom', 'library', 'nursery'].forEach(room => addItem(room, '🪆', () => {
            B.got++; updateHud(); crawler.wait = 150;
            talk(saved[B.got - 1], () => { if (B.got < 3) goal(B.items.filter(o => o.t.visible).map(o => `🪆 ${ROOMS[o.room].name}`).join('  ')); else done(); });
        }));
    };
    const done = () => {
        B.step = 2; crawler.room = null; s.setVisible(false); goal('');
        skit.follow = false; standNear(skit); standNear(pal, 2);
        const R = ROOMS[player.room], big = addRattlegrim(player.room, 0.5, 0.5), t = randomFreeTile(player.room, 2.5) || randomFreeTile(player.room, 1.5);
        Object.assign(big, { gx: t.gx, gy: t.gy }); placeSprite(big); Sounds.dread();
        talk([[big, 'Give me back my dolls. They are MINE.'], [skit, 'Stop it, Rattlegrim! They are not toys. They are scared of you!'], [big, 'My little brother, helping the detectives? How sad.'],
            [big, 'Keep them, then. I took the best part of them long ago.'], [big, 'One laugh, one voice, and one dream. You will never find them.']], () => {
            Sounds.shriek(); big.here = false;
            talk([[pal, 'She is gone. What did she mean by that?'], [skit, 'I think we have to ask the dolls.']], () => bonusEnd(scene, 'RATTLEGRIM', 'You saved the three dolls!\nBut she stole something from each of them. 💔'));
        });
    };
    talk([[SISTER, 'Ten. Nine. Eight. Where are my dolls?'], [pal, 'What is that? It is as big as the room!'], [skit, 'That is Rattlegrim. She is my big sister.'], [skit, 'She put the dolls back in this house. We have to get them first!'], [pal, 'We will keep the door shut. You run!']], () => { skit.follow = false; start(); });
}

// ---- 14. The three dolls ----
function bonusDolls(scene) {
    const B = bonus, told = [];
    B.night = 0.35; B.quiet = true; partner.here = true;
    appearIn(scene, 'nursery', 5.5, 5.5);
    B.hud = () => `🎵 ${told.length}/3`;
    B.shut = () => 'The dolls want to talk to us first.';
    const DOLLS = [[ROSE, '🌹', [2.5, 2.5], [[ROSE, 'I am Rose. I was lost at the fair, a long time ago.'], [ROSE, 'A carousel was turning, all by itself. I got on...'], [ROSE, 'And then I could not laugh any more.']]],
        [DAISY, '🌼', [5.5, 2.5], [[DAISY, 'I am Daisy. I had to stay at school after dark.'], [DAISY, 'The lights went out, and the teacher came in.'], [DAISY, 'I called for help, but my voice was gone.']]],
        [IVY, '🌿', [2.5, 6.5], [[IVY, 'I am Ivy. I got on a train at midnight.'], [IVY, 'Every carriage was the same. I could not find the way out.'], [IVY, 'I have not had one single dream since then.']]]];
    const add = () => DOLLS.forEach(([who, e, at, story], i) => addItem('nursery', '🪆' + e, () => {
        talk([[who, 'If you can play my song, I will tell you my story.']], () => simon(3 + told.length, `🎵 The song of ${who.name}`, () => {
            told.push(who); updateHud(); Sounds.keyFound();
            talk(story, () => {
                if (told.length < 3) { goal(`🪆 Listen to ${3 - told.length} more`); return; }
                goal('');
                talk([[partner, 'A laugh, a voice and a dream. Rattlegrim stole them all.'], [player, 'Then we will steal them back!']], () => bonusEnd(scene, 'THREE STORIES', '🌹 The fair.  🌼 The school.  🌿 The train.\nYou will go to all of them.'));
            });
        }));
    }, at));
    talk([[player, 'Do not be scared. She cannot get in here.'], [partner, 'Look, they each have a little song.']], () => { add(); goal('🪆 Listen to the 3 dolls'); });
}

// ---- 15. The empty fair ----
function bonusFair(scene) {
    const B = bonus, F = ROOMS.fair, mid = gridToWorld(F.x0 + 5.5, 4.5), SPEED = [0.017, 0.022, 0.028];
    B.night = 0.5; B.hits = 0; B.turn = 0; B.stop = 0; partner.here = true;
    appearIn(scene, 'fair', 8.5, 7.5);
    const ride = ['🦄', '🐎', '🐎', '🐎', '🐎', '🐎'].map(e => { const t = scene.add.text(0, 0, e, { fontSize: e === '🦄' ? '34px' : '27px' }).setOrigin(0.5).setDepth(1309); bonusBits.push(t); return t; });
    B.hud = () => `🦄 ${B.hits}/3`;
    B.label = S => B.step === 1 && B.stop <= 0 && S.kind === 'ride' ? '✋ STOP!' : null;
    B.draw = () => {
        const speed = B.step > 1 ? 0 : SPEED[Math.min(2, B.hits)];
        if (B.stop > 0) B.stop--; else B.turn += speed;
        const g = bonusG, cols = [0xff6b8a, 0xffd76a, 0x6ad0ff, 0x8be07a];
        g.fillStyle(0xe0b64e, 1).fillRect(mid.x - 4, mid.y - 120, 8, 112);
        for (let i = 0; i < 8; i++) { const a = B.turn + i * Math.PI / 4; g.fillStyle(cols[i % 4], 0.9).fillTriangle(mid.x, mid.y - 158, mid.x + Math.cos(a) * 104, mid.y - 108 + Math.sin(a) * 30, mid.x + Math.cos(a + 0.79) * 104, mid.y - 108 + Math.sin(a + 0.79) * 30); }
        ride.forEach((t, i) => {
            const a = B.turn + i * Math.PI / 3, x = mid.x + Math.cos(a) * 92, y = mid.y - 22 + Math.sin(a) * 40 + Math.sin(B.turn * 4 + i * 2) * 6;
            t.setPosition(x, y).setScale(1 + Math.sin(a) * 0.2).setAlpha(0.75 + Math.sin(a) * 0.25);
            g.lineStyle(2, 0xffe9a8, 0.8).lineBetween(x, mid.y - 104 + Math.sin(a) * 28, x, y);
        });
        g.lineStyle(4, 0xffd76a, 1).strokeEllipse(mid.x, mid.y + 24, 62, 26);         // the unicorn has to be here
    };
    const off = () => Math.abs(Phaser.Math.Angle.Wrap(B.turn - Math.PI / 2));
    B.use = () => {
        if (off() > 0.42) { Sounds.pop(); caption('Missed! Wait until the unicorn 🦄 is in the gold ring.', 140); return; }
        B.hits++; B.stop = 70; updateHud(); Sounds.keyFound(); floatText(scene, mid.x, mid.y - 60, '⭐', '#ffd76a');
        if (B.hits < 3) { caption(['', 'You got it! But now it turns faster...', 'Again! One more, and it is really fast now!'][B.hits], 170); return; }
        B.step = 2; goal('');
        talk([[player, 'It stopped! The carousel is not moving any more.'], [ROSE, 'Hee hee hee! Oh! That was me! I can laugh again!'], [partner, 'What a lovely laugh. But who was turning the carousel?'], [SISTER, 'That is one, detective. You will not get the others.']],
            () => bonusEnd(scene, 'THE LAUGH OF ROSE 🌹', 'She laughed all the way home.\nNext stop: the night school. 🏫'));
    };
    B.run = () => { if (B.step === 1 && B.t % 24 === 0 && B.stop <= 0) partyTune(B.t / 24 % 16 * 15); };
    talk([[partner, 'The fair has been empty for years. So why are the lights on?'], [player, 'Look! The carousel is turning all by itself.'], [ROSE, 'My laugh is on the unicorn. Please stop it in the gold ring!']], () => { B.step = 1; goal('🦄 Go close. Press STOP when the unicorn is in the gold ring'); });
}

// ---- 16. The night school ----
// Owner: "make the ghost teach lock like a actual teacher": grey bun, glasses,
// cardigan, long skirt, a book and a ruler; the skirt fades into mist.
// Frames 40x64: 0 stand, 1-2 glide, 3 ruler up.
const TEACHER_NAME = 'Miss Mia';          // the owner's choice: "mia"
function makeTeacherTexture(scene) {
    if (scene.textures.exists('teacherTex')) return;
    const W = 40, H = 64, tex = scene.textures.createCanvas('teacherTex', W * 4, H), c = tex.getContext(), INK = '#2b3140';
    for (let f = 0; f < 4; f++) {
        const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(f * W + x, y, w, h); }, sway = f === 1 ? 1 : f === 2 ? -1 : 0;
        const ball = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(f * W + x, y, r, 0, Math.PI * 2); c.fill(); };
        for (let y = 38; y < 62; y++) { const w = 7 + (y - 38) * 0.22, m = Math.round(sway * (y - 38) / 12); c.globalAlpha = y < 52 ? 1 : Math.max(0, 1 - (y - 52) / 10); R(Math.round(19 - w) + m, y, Math.round(w * 2), 1, y % 8 === 0 ? '#5d667e' : '#4c556c'); }     // long skirt, then mist
        c.globalAlpha = 1;
        R(13, 22, 13, 17, '#5a4a7a'); R(17, 22, 6, 12, '#f2f2ee'); R(19, 23, 2, 2, '#d0463f'); R(13, 37, 13, 2, INK);          // cardigan, blouse, brooch, belt
        for (const y of [27, 31]) R(20, y, 1, 1, '#b9b9c6');
        R(10, 23, 3, 12, '#5a4a7a'); R(8, 28, 9, 9, '#a03038'); R(9, 29, 7, 7, '#f2eee0'); R(9, 29, 6, 7, '#a03038'); R(10, 34, 3, 3, '#cfdcea');       // a book under one arm
        if (f === 3) { R(26, 12, 3, 12, '#5a4a7a'); R(26, 9, 3, 3, '#cfdcea'); R(27, 0, 2, 10, '#d8b45a'); } else { R(26, 23, 3, 11, '#5a4a7a'); R(26, 34, 3, 3, '#cfdcea'); for (let i = 0; i < 9; i++) R(28 + i, 35 - i, 2, 2, '#d8b45a'); }      // the ruler
        ball(12, 8, 4.5, '#8f95a6'); ball(19.5, 14, 7.5, '#cfdcea'); c.fillStyle = '#a4aabb'; c.beginPath(); c.arc(f * W + 19, 12.5, 8, Math.PI * 0.95, Math.PI * 1.93); c.fill(); R(11, 12, 3, 5, '#a4aabb');       // bun, face, hair
        for (const x of [18, 23]) { R(x, 12, 5, 5, INK); R(x + 1, 13, 3, 3, '#eef6ff'); R(x + 2, 14, 1, 2, INK); } R(14, 13, 4, 1, INK);           // glasses
        R(20, 19, 4, 1, '#8a4a50');
        tex.add(f, 0, f * W, 0, W, H);
    }
    tex.refresh();
}
function bonusSchool(scene) {
    const B = bonus;
    B.night = 0.25; B.clock = 0; B.dark = false; B.have = 0;
    appearIn(scene, 'school', 1.5, 6.5);
    makeTeacherTexture(scene);
    const T = addCast('Teacher', 'teacherTex', { v: 'southern_english_female', rate: 0.9 }, 'school', 8.5, 1.5, { here: false, speed: 0.045 });
    T.sprite.setScale(1.75).setAlpha(0.93);
    const board = scene.add.graphics().setDepth(12.9), S0 = ROOMS.school;           // the blackboard
    wallQuad(board, S0, 'back', 1.2, 4.4, 38, 100, 0x8a6238); const mid = wallQuad(board, S0, 'back', 1.3, 4.3, 42, 96, 0x24463a);
    bonusBits.push(board, scene.add.text(mid.x, mid.y, `${TEACHER_NAME}\nSIT DOWN!`, { fontSize: '15px', color: '#e8f0e4', fontStyle: 'bold', align: 'center' }).setOrigin(0.5).setAngle(26.6).setDepth(12.95));
    B.hud = () => `📕 ${B.have}/4`;
    B.label = S => player.hidden ? '👣 Come out' : B.step === 1 && S.room === 'school' && S.kind === 'hide' ? '🙈 Under the desk' : null;
    B.use = S => hideIn(S);
    const again = () => { T.here = false; B.dark = false; B.clock = 0; B.night = 0.25; tryAgain(scene, 'DETENTION!', () => appearIn(scene, 'school', 1.5, 6.5)); };
    B.run = () => {
        if (B.step !== 1) return;
        const c = ++B.clock;
        if (c === 380) { Sounds.ring(); caption('🔔 The lights are going out! Get under a desk!', 200); }
        if (c > 380 && c < 580) B.night = 0.25 + (c - 380) / 200 * 0.6;
        if (c === 580) {
            B.dark = true; Sounds.creak(0.3);
            Object.assign(T, { here: true, gx: ROOMS.school.x0 + 8.5, gy: 1.5, path: [] }); walkTo(T, ROOMS.school.x0 + 1.5, 3.5);
            caption('"Who is out of their seat?"', 170); speak(T, 'Who is still out of their seat?');
        }
        if (B.dark && !player.hidden && c > 600) { again(); return; }
        if (B.dark) { const s = T.sprite, k = s.flipX ? -1 : 1; if (!T.path.length) s.setFrame(3); for (const x of [0.5, 5.5]) bonusG.fillStyle(0xd8ffe8, 0.95).fillCircle(s.x + k * x * 1.75, s.y - 46 * 1.75, 3); if (c % 60 === 0) Sounds.step(0.3); }
        if (c === 820) { B.dark = false; T.here = false; B.clock = 0; B.night = 0.25; Sounds.click(); caption('The lights are back on. Quick!', 140); }
    };
    const done = () => {
        B.step = 2; B.night = 0.25; B.dark = false; goal(''); player.hidden = null; standNear(T);
        talk([[T, 'Stop right there. What have you got in your hands?'], [player, 'All four school books. I tidied them up for you.'], [T, 'In a hundred years, nobody ever tidied up my classroom.'], [T, `Good work! ${TEACHER_NAME} is very proud of you. Here is a gold star, and a little voice I found.`], [DAISY, 'La la la! That is my voice! I can sing again!'], [T, 'Class is over. Everybody can go home now.']],
            () => bonusEnd(scene, 'THE VOICE OF DAISY 🌼', 'She sang the whole way home.\nHurry! The train leaves at midnight. 🚂'));
    };
    talk([[player, `${PARTNER_NAME} is waiting outside. Somebody has to be brave.`], [DAISY, `My teacher, ${TEACHER_NAME}, has my voice. She only comes in the dark.`], [DAISY, 'Find the four school books, and she will be nice.']], () => {
        B.step = 1;
        for (const at of [[4.5, 1.5], [8.5, 3.5], [4.5, 6.5], [8.5, 6.5]]) addItem('school', '📕', () => { B.have++; updateHud(); if (B.have === 4) done(); else caption(`A school book! ${4 - B.have} more.`, 120); }, at);
        goal('📕 Find 4 books. When the bell rings, hide under a desk!');
    });
}

// ---- 17. The ghost train ----
// Every carriage looks the same. If something is strange you go back.
function bonusTrain(scene) {
    const B = bonus, R = ROOMS.train, PROPS = [['🧳', 2.5, 1.5], ['🕰️', 4.5, 0.6], ['🧸', 5.5, 3.5], ['🎩', 8.5, 3.5], ['☂️', 9.5, 1.5]];
    B.night = 0.45; B.right = 0; let bits = [], guest = null, last = null;
    const wipe = () => { bits.forEach(b => b.destroy()); bits = []; };
    const label = (x, y, s, size) => { const p = gridToWorld(R.x0 + x, y), t = scene.add.text(p.x, p.y - 16, s, { fontSize: size, color: '#ff8a9a', fontStyle: 'bold', stroke: '#0a080c', strokeThickness: 5 }).setOrigin(0.5).setDepth(1309); bits.push(t); bonusBits.push(t); return t; };
    const STRANGE = {
        upside: p => p.forEach(t => t.setAngle(180)), huge: p => p.forEach(t => t.setScale(2.4)), hats: p => p.forEach(t => t.setText('🎩')), eyes: p => p.forEach(t => t.setText('👁️')),
        gone: p => p.forEach(t => t.setVisible(false)), words: () => label(5.5, 2.5, 'GET OFF THE TRAIN', '24px'), guest: () => { guest.here = true; }
    };
    const carriage = strange => {
        wipe(); guest.here = false;
        const props = PROPS.map(([e, x, y]) => label(x, y, e, '26px'));
        B.strange = strange ? last = Phaser.Utils.Array.GetRandom(Object.keys(STRANGE).filter(k => k !== last)) : null;
        if (B.strange) STRANGE[B.strange](props);
        appearIn(scene, 'train', 5.5, 2.5, 600);
    };
    B.hud = () => `🚃 ${B.right}/5`;
    B.label = S => B.step === 0 && S.name === 'nothing' ? null : B.step === 2 && S.kind === 'trainon' ? '➡️ Go on' : B.step === 2 && S.kind === 'trainback' ? '⬅️ Go back' : null;
    B.use = S => {
        const ok = (S.kind === 'trainback') === !!B.strange;
        Sounds.creak(0.25);
        B.right = ok ? B.right + 1 : Math.max(0, B.right - 1); updateHud();
        if (B.right === 5) { arrive(); return; }
        carriage(B.right === 1 && ok && !B.seen ? (B.seen = true) : Math.random() < 0.6);
        caption(ok ? ['Yes! That was right.', 'Well spotted, detective!', 'Correct! Next carriage.'][B.t % 3] : S.kind === 'trainback' ? 'Hmm. Nothing was strange in there.' : 'Oh no! Something was strange in there.', 190);
        if (ok) Sounds.coin(); else Sounds.sting();
    };
    B.run = () => { if (player.room === 'train' && B.t % 34 < 2) Sounds.step(0.1); };
    const board = () => {
        appearIn(scene, 'train', 5.5, 2.5, 1200); Sounds.whistle();
        guest = addCast('Passenger', 'itTex', IT_VOICE.voice, 'train', 7.5, 1.5, { here: false }); guest.sprite.setTint(0x9aa8ff);
        carriage(false); goal('');
        talk([[player, 'The train is moving. And there is nobody else on it.'], [IVY, 'Look around, and remember what a carriage looks like.'], [IVY, 'If something is strange, go back. If it is all the same, go on.']], () => { B.step = 2; goal('Something strange? ⬅️ Go back.   All the same? ➡️ Go on.'); });
    };
    const arrive = () => {
        B.step = 3; wipe(); guest.here = false; goal('');
        appearIn(scene, 'train', 5.5, 2.5, 900); Sounds.whistle();
        talk([[null, '🚂 "Last stop! Everybody off the train!"'], [IVY, 'We found the way out! And look, there is my dream!'], [IVY, 'It is about a sunny garden, with all of my friends in it.'], [player, 'One laugh, one voice, one dream. We have them all!'], [SISTER, 'Then I will take something from YOU, detective.']],
            () => bonusEnd(scene, 'THE DREAM OF IVY 🌿', 'She fell asleep, and she was smiling.\nBut what does Rattlegrim want from you? 🪞'));
    };
    appearIn(scene, 'street', 9.5, 4.5);
    talk([[player, 'It is midnight. I can hear a train, but there are no rails here.'], [player, 'And there is a ticket on the ground. It has MY name on it!']], () => { addItem('street', '🚂', board, [3.5, 4.5]); goal('🚂 Get on the ghost train'); });
}

// ---- 18. The other me ----
function bonusMirror(scene) {
    const B = bonus, BLUE = 0x9ab0ff;
    B.night = 0.4; B.have = 0;
    appearIn(scene, 'flat', 2.5, 3.5, 1200);
    B.hud = () => B.step === 1 ? `🪞 ${B.have}/3` : '🪞';
    B.shut = to => to === 'basement' ? 'Not now!' : null;
    const swap = () => {
        const her = B.her = addCast('Other', 'playerTex', { v: 'amy', rate: 0.88 }, 'flat', 5.5, 2.5); her.sprite.setTint(BLUE); Sounds.breath();
        talk([[her, 'Hello. Rattlegrim opened the mirror for me.'], [player, 'You climbed out! What do you want?'], [her, 'I want to be the real one. Now it is your turn down there!']], () => beginFright('bonusSwap', t => {
            blackWant = 1;
            if (t === 1) Sounds.shriek();
            if (t === 60) { player.sprite.setTint(BLUE); her.here = false; B.purple = true; appearIn(scene, 'under', 2.5, 4.5, 900); }
            if (t < 100) return;
            endFright();
            talk([[player, 'No! She took my place, and I am in the mirror!'], [player, 'There must be another mirror that goes home.']], () => {
                B.step = 1; updateHud(); goal('🪞 Try the mirrors. One of them goes home');
                [[1.5, 1.5], [9.5, 2.5], [8.5, 7.5]].forEach(at => addItem('under', '🪞', () => {
                    B.have++; updateHud();
                    if (B.have === 3) talk([[player, 'I can see the house in this one. Here I go!']], home);
                    else { Sounds.crash(); caption(['', 'It only shows my own face. Next one!', 'It is broken. There is one more!'][B.have], 170); }
                }, at));
            });
        }));
    };
    const home = () => {
        const her = B.her;
        B.step = 2; B.purple = false; B.night = 0.35; goal(''); updateHud();
        appearIn(scene, 'hall', 6.5, 3.5, 900);
        Object.assign(her, { here: true, room: 'hall', gx: ROOMS.hall.x0 + 3.5, gy: 6.5 }); her.sprite.clearTint(); player.sprite.clearTint();
        B.pal = addCast('Partner', 'partnerTex', { v: 'ryan', rate: 1.05 }, 'hall', 3.5, 3.5);
        talk([[B.pal, 'Huh? There are two of you!'], [her, `I am the real ${PLAYER_NAME}!`], [player, `No, I am the real ${PLAYER_NAME}!`], [B.pal, 'Then I will ask three questions, or my name is not ' + PARTNER_NAME + '. Only my real partner knows the answers.']], () => ask(0));
    };
    const QUIZ = [['What do I do every night?', '📖 Read to the ghosts', ['🎣 Go fishing', '🎤 Sing karaoke', '🍕 Eat pizza']], ['What is the name of the lost boy?', BOY_NAME, ['Tom', 'Leo', 'Sam']], ['Who was the girl in the doll?', DOLL_NAME, ['Rose', 'Emma', 'Lucy']]];
    const ask = i => {
        const [q, yes, no] = QUIZ[i];
        chooseMany(q, Phaser.Utils.Array.Shuffle([[yes, () => { Sounds.coin(); if (i < 2) talk([[B.pal, ['That is right! But maybe you were lucky.', 'Right again! Just one more.'][i]]], () => ask(i + 1)); else proven(); }], ...no.map(n => [n, () => talk([[B.pal, 'Hmm, no. My real partner would know that.']], () => ask(i))])]));
    };
    const proven = () => {
        const her = B.her; her.sprite.setTint(BLUE);
        talk([[B.pal, 'It is you! You are my real partner!'], [her, 'I am sorry. I only wanted to see the sun, just once.'], [player, 'Then stay here with us. I always wanted a sister!']], () => {
            Sounds.dread(); B.night = 0.6;
            const big = B.big = addRattlegrim('hall', 8.5, 6.5), skit = B.skit = addSkitter(); skit.follow = false; walkTo(big, ROOMS.hall.x0 + 7.5, 5.5);
            talk([[big, 'How sweet. Now I will take ALL of you!'], [skit, 'Wait! I know what is wrong with her.'], [skit, 'Nobody ever sang a song for her. She has never, ever slept!'], [ROSE, 'We have our laugh, our voice and our dream back.'], [DAISY, 'So we can sing for her. Help us, detective!']],
                () => simon(5, '🎵 The last lullaby', lullaby));
        });
    };
    const lullaby = () => {
        const { big, skit, her, pal } = B;
        beginFright('bonusSleepy', t => {
            big.sprite.setScale(Math.max(1.2, BIG_SISTER - t / 110)).setAngle(Math.sin(t / 30) * 3);
            if (t % 40 === 5) floatText(scene, big.sprite.x + 20, big.sprite.y - 90, t % 80 < 40 ? '💤' : '♪', '#d9b8ff');
            if (t === 20) caption('Rattlegrim is getting smaller... and sleepier...', 180);
            if (t < 220) return;
            endFright(); B.night = 0.08; big.sprite.clearTint().setAngle(0);
            talk([[big, 'What a beautiful song... I am so tired... Good night, little brother.'], [skit, 'Good night, Rattlegrim. Sweet dreams.'], [IVY, 'Now we can go home too. Thank you, detectives!'], [pal, 'Two of you? Now I have to buy breakfast for three!']], pretends);
        });
    };
    // She is never nice. She only pretended
    const pretends = () => {
        const { big, skit } = B, x = big.sprite.x, soft = !veryScary; B.night = 0.5; music.hush = Sounds.ctx ? Sounds.ctx.currentTime + 8 : 0;
        beginFright('bonusPretend', t => {
            blackWant = t < 300 ? 0.75 : 0.3; frightEyes.clear();
            if (t === 1) caption('Rattlegrim is asleep. It is very quiet...', 170);
            const o = Phaser.Math.Clamp((t - 190) / 40, 0, 1), k = big.sprite.flipX ? -1 : 1, z = big.sprite.scaleX;       // one eye opens, then the other
            if (o) [[65, 20, o], [71, 22, Phaser.Math.Clamp((t - 260) / 30, 0, 1)]].forEach(([ex, ey, a]) => { if (a) frightEyes.fillStyle(0xff2a2a, 0.3 * a).fillCircle(x + k * (ex - 42) * z, big.sprite.y - (43.7 - ey) * z, 9).fillStyle(0xff4a3a, 1).fillEllipse(x + k * (ex - 42) * z, big.sprite.y - (43.7 - ey) * z, 7, 7 * a); });
            if (t === 190 && !soft) Sounds.dread(); if (t === 190) caption('One eye opens.', 120);
            if (t < 340) return;
            endFright(); blackWant = 0;
            talk([[big, 'Hee hee. Did you really think that I can sleep?'], [big, 'I never sleep. I only wanted to be SMALL. Now I fit into every hiding place.'], [skit, 'She tricked us! Quick, close the door!'], [big, 'Too late, little brother. Now you count, and I hide.']], () => {
                big.here = false; Sounds.scrape(); Sounds.click(); bonusEnd(scene, 'GOOD NIGHT?', soft ? 'Rattlegrim only pretended to sleep. What a cheater! 🕷️\nAnd who is this letter from? 💌🏨' : `Rattlegrim is small now. She is hiding somewhere. 🕷️\nDid ${PLAYER_NAME} look under the bed? 🛏️👁️`);
            });
        });
    };
    talk([[player, 'I am so tired. But my mirror looks strange tonight...'], [player, 'I am standing still. So why is she waving at me?']], () => { addItem('flat', '🪞', swap, [5.5, 2.5]); goal('🪞 Look in the mirror'); });
}
