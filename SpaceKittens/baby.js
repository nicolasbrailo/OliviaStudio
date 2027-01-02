// ===========================
// 🥚 THE BABY MUNCHER
// ===========================
// An egg lies at the bottom of the cyber city. Touch it: it rolls along with
// you and hatches after HATCH frames of playing. The baby follows you
// everywhere, also in the next game (store 'baby' { hatch, fed }). Click it:
// chips and hearts; it grows a little each time. Owner: "make the baby muncher
// grow up": every GROW_EVERY snacks it is the next of BABY_AGES (child, tween,
// teenager, adult: as big as the others, and it chases hungry munchers away from you,
// babyHelps). Hold it and
// you can DRAG it (owner: the baby muncher only, no other creature); it stays
// where you put it for BABY_STAY frames, then it comes back to you.

const EGG_AT = { room: 'cyberDown', x: 10.8, y: 5.2 }, HATCH = 60 * 12, GROW_EVERY = 6, BABY_BIG = GROW_EVERY * 4, BABY_STAY = 60 * 3, BABY_WALKS = [[-1, 1], [-1.7, 0.5], [-0.5, 1.7], [-1.5, 1.5]];
const BABY_AGES = [
    { name: 'baby', lines: ['Nom! 🍟💕', 'Yum yum! 💕', 'Hee hee! 💕', 'Burp! Oops!', 'Munch munch!'], idle: ['Goo goo!', 'Ba ba ba!', 'Up! Up!'] },
    { name: 'child', lines: ['More chips please! 🍟', 'Look how tall I am!', 'Play with me! 💕', 'Watch me jump!', 'I ate a sock! 🧦'], idle: ['Are we there yet?', 'Why are robots square?', 'Why? Why? Why?', 'Tag! You are it!'], hi: 'I am a big kid now! 🎉', say: 'Aww! My baby muncher is a child now!' },
    { name: 'tween', lines: ['I am NOT a little kid!', 'Can I have a phone? 📱', 'These chips are OK.', 'I made up a dance! 💃', 'My best friend ate a bike!'], idle: ['I can do it myself!', 'Do not look at my diary! 📔', 'All my friends stay up late!', 'I am nearly a teenager!'], hi: 'I am a tween! Not little any more! ✨', say: 'My muncher is a tween! Time goes so fast!' },
    { name: 'teenager', lines: ['Cool chips. 😎', 'Fine. Thanks.', 'I am SO hungry.', 'Did you knock? 🚪', 'You are OK, I guess. 💕'], idle: ['Ugh! So boring! 🙄', 'Whatever.', 'Five more minutes...', 'You are so embarrassing!', 'Nobody understands me! 😩', 'I need loud music! 🎵', 'It is not a phase! 🖤', 'Get out of my room!'], hi: 'I am a teenager. Whatever. 😎', say: 'Oh no! My muncher is a teenager!' },
    { name: 'adult', lines: ['Thank you for all the chips! 🍟', 'What a fine day!', 'Do you like my hat? 🎩', 'Mmm, crunchy!'], idle: ['I will look after you now! 💪', 'Remember when I was an egg? 🥚', 'Nobody eats you. I promise!', 'My poor back!'], hi: 'I am all grown up! 🎩', say: 'My baby is all grown up! I am so proud!' }];
// How old it really is, and how old it is NOW: shrunk (baby.as) it is younger and acts like it
const TEEN = 3, ADULT = 4;
// Owner: "when you are a teen and tween you wouldnt like to get picked up": they wriggle free (HUFF frames)
const HUFF = 45, NO_LIFT = { 2: ['Put me down! I am not a baby!', 'Hey! I can walk!', 'Not in front of my friends!'], 3: ['UGH! Put me DOWN! 😡', 'So embarrassing! 😤', 'Do NOT pick me up!'], 4: ['Oh my! Careful with my hat! 🎩', 'My back!'] };
const babyReal = () => Math.min(ADULT, Math.floor(baby.fed / GROW_EVERY)), babyAge = () => (baby.as === null ? babyReal() : Math.max(0, baby.as));
const babyFed = () => (baby.as === null ? baby.fed : Math.max(0, baby.as) * GROW_EVERY);
let baby = null, egg = null;

// What it wears at each age (the same size as muncherFace)
function drawBabyHat(g, age) {
    g.clear();
    if (age === 1) {                                         // a cap with a propeller
        g.fillStyle(0x3fa7ff, 1).slice(0, -46, 17, Math.PI, 0).fillPath().fillStyle(0xffe066, 1).fillRect(-17, -48, 34, 4);
        g.fillStyle(0x2e2b27, 1).fillRect(-1, -69, 2, 7).fillStyle(0xff4a4a, 1).fillEllipse(-8, -69, 15, 5).fillStyle(0x7dffb0, 1).fillEllipse(8, -69, 15, 5);
    } else if (age === 2) {                                  // a woolly hat
        g.fillStyle(0x9a5ae0, 1).slice(0, -44, 21, Math.PI, 0).fillPath().fillStyle(0xffe066, 1).fillRoundedRect(-23, -47, 46, 8, 4).fillStyle(0xffffff, 1).fillCircle(0, -67, 7);
    } else if (age === TEEN) {                                // headphones
        g.lineStyle(5, 0x22263a, 1).beginPath().arc(0, -30, 31, Math.PI * 1.08, Math.PI * 1.92).strokePath();
        g.fillStyle(0x25e6ff, 1).fillRoundedRect(-37, -39, 11, 20, 5).fillRoundedRect(26, -39, 11, 20, 5);
    } else if (age === ADULT) {                                  // a top hat and a bow tie
        g.fillStyle(0x3a2a5a, 1).fillRoundedRect(-22, -52, 44, 6, 3).fillRect(-14, -76, 28, 25).fillStyle(0xffd76a, 1).fillRect(-14, -58, 28, 5);
        g.fillStyle(0xffd76a, 1).fillTriangle(0, -3, -13, -10, -13, 4).fillTriangle(0, -3, 13, -10, 13, 4).fillStyle(0xff8a2a, 1).fillCircle(0, -3, 3.5);
    }
}
function babyGrows(scene, age) {
    const A = BABY_AGES[age], s = baby.sprite;
    drawBabyHat(baby.hat, age); babyArea(); baby.glow = 90;
    Sounds.cheer(); showBubble(baby, A.hi, 4000); scene.time.delayedCall(4200, () => { if (!frozen() && !eaten) say(player, A.say, 3500); });
    for (let i = 0; i < 10; i++) scene.time.delayedCall(i * 90, () => floatText(scene, s.x + Phaser.Math.Between(-45, 45), s.y - Phaser.Math.Between(5, 70), ['✨', '💕', '🎉'][i % 3]));
    addStars(age, s.x, s.y - 90);
}
// 🤏 Owner: "when your baby muncher shrinks its a baby then a child then a tween
// then a teenager then a adult and if you shrink it cant act like a adult": one
// press = a baby, every next press one age older, up to how old it really is.
// A real baby can only be teeny (as -1).
const SHRINK = [1, 0.6], babySize = () => (0.45 + babyFed() * 0.03) * SHRINK[baby.as === -1 ? 1 : 0];
let shrinkBtn = null;
function shrinkBaby(scene) {
    if (!baby || baby.hatch > 0 || baby.held || baby.job) return;
    const real = babyReal(), was = baby.as;
    baby.as = was === null ? (real ? 0 : -1) : was + 1 >= real ? null : was + 1;
    baby.glow = 40; saveBaby(); babyLook();
    const down = was === null;
    Sounds.tone(down ? 900 : 300, 0.4, 'sine', 0.3, 0, down ? 250 : 950);
    showBubble(baby, baby.as === -1 ? 'Eep! I am teeny tiny! 🐭' : ['Goo goo! I am a baby! 👶', 'I am a child! Play with me!', 'I am a tween!', 'I am a teenager. Whatever. 😎', 'I am an adult again! 🎩'][babyAge()], 2200);
    floatText(scene, baby.sprite.x, baby.sprite.y - 40, down ? '🤏' : '✨');
}
function babyLook() { drawBabyHat(baby.hat, babyAge()); babyArea(); }
// The part you can press grows too
function babyArea() { const k = Math.max(0.7, babySize()); baby.sprite.input.hitArea.setTo(22 - 29 * k, 22 - 56 * k, 58 * k, 60 * k); }
// Your muncher behind a cage or a bucket (cyber.js clickToWalk): the click is still for the muncher
function babyUnder(p) { return !!baby && baby.hatch <= 0 && !baby.held && baby.sprite.visible && baby.sprite.input.hitArea.contains(p.worldX - baby.sprite.x + 22, p.worldY - baby.sprite.y + 22); }
// Grown up: no muncher eats you while it is near (friends.js friendHelps)
function babyHelps(M) {
    if (!baby || baby.hatch > 0 || babyAge() < ADULT || baby.held || baby.help > 0 || baby.room !== player.room) return false;
    baby.help = 60 * 10; M.full = 260;
    emitEvent('full', { i: M.i, len: 260 });
    const R = ROOMS[M.room];
    M.path = [{ gx: Phaser.Math.Clamp(M.gx + Math.sign(M.gx - player.gx || 1) * 3, R.x0 + 1.5, R.x0 + R.w - 1.5), gy: M.gy }];
    showBubble(baby, 'Hey! Leave my friend alone! 💪', 2500); showBubble(M, 'Eek! Sorry! 😱', 1600); Sounds.munch();
    return true;
}

function drawEgg(g) {
    g.fillStyle(0x000000, 0.25).fillEllipse(0, 0, 30, 11);
    g.fillStyle(0xfff0c8, 1).fillEllipse(0, -19, 32, 40);
    g.fillStyle(0xff8fc8, 1).fillCircle(-7, -24, 5).fillCircle(8, -14, 4).fillCircle(4, -31, 3).fillCircle(-5, -9, 3);
}

function createBaby(scene) {
    shrinkBtn = iconButton(scene, 768, 364, '🤏', () => { if (!frozen() && !eaten) shrinkBaby(scene); }).setVisible(false);
    if (store.get('baby', null)) { makeBaby(scene); return; }
    egg = cityThing(scene, EGG_AT, 40, 44, {});
    const g = scene.add.graphics();
    drawEgg(g);
    egg.sprite.add(g);
    clickToWalk(egg, 44, 50);
    scene.tweens.add({ targets: g, angle: { from: -7, to: 7 }, yoyo: true, repeat: -1, duration: 420 });
}

function makeBaby(scene) {
    const D = store.get('baby'), R = ROOMS[player.room];
    baby = cityThing(scene, { room: player.room, x: player.gx - R.x0, y: player.gy - R.y0 }, 44, 44, { ...D, t: 0, rest: 0 });
    if (baby.as === undefined) baby.as = baby.mini ? (babyReal() ? 0 : -1) : null;          // (an older save)
    baby.eggG = scene.add.graphics();
    drawEgg(baby.eggG);
    baby.big = scene.add.container(0, 0);
    baby.shut = muncherFace(scene, 0xff8fc8, false); baby.open = muncherFace(scene, 0xff8fc8, true);
    baby.hat = scene.add.graphics();
    baby.big.add([baby.shut, baby.open, baby.hat]);
    baby.sprite.add([baby.eggG, baby.big]);
    baby.sprite.setInteractive({ hitArea: new Phaser.Geom.Rectangle(2, -16, 40, 42), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    babyLook();
    scene.input.setDraggable(baby.sprite);
    baby.sprite.on('pointerdown', (p, lx, ly, e) => e.stopPropagation());
    baby.sprite.on('drag', (p, x, y) => {
        if (baby.job && baby.job.sit && !frozen() && Date.now() - (baby.noT || 0) > 3000) { baby.noT = Date.now(); say(player, 'No picking up! It is on time out!', 2200); }          // owner: "you cant pick them up when on time out"
        if (frozen() || eaten || baby.huff || (baby.job && baby.job.sit) || Math.hypot(p.x - p.downX, p.y - p.downY) < 8) return;
        if (!baby.held) { baby.held = true; Sounds.pop(); baby.heldT = 0; const a = baby.hatch > 0 ? -1 : babyAge(); showBubble(baby, a < 0 ? '*wobble*' : a < 2 ? 'Wheee! 💕' : Phaser.Utils.Array.GetRandom(NO_LIFT[a]), 1800); }
        baby.sprite.setPosition(x, y).setDepth(1441);
    });
    baby.sprite.on('pointerup', () => { if (!baby.held && !frozen() && !eaten) careForBaby(scene); });
    baby.sprite.on('dragend', dropBaby);
}
// Let go. Also from updateBaby: a mouse let go outside the window gives no
// dragend, and then it hung in the air for ever ("my baby muncher doent move no more")
function dropBaby() {
    if (!baby.held) return;
    const R = ROOMS[player.room], g = worldToGrid(baby.sprite.x, baby.sprite.y);
    baby.held = false; baby.stay = BABY_STAY; baby.room = player.room;
    baby.gx = Phaser.Math.Clamp(g.x, R.x0 + 0.3, R.x0 + R.w - 0.3); baby.gy = Phaser.Math.Clamp(g.y, R.y0 + 0.3, R.y0 + R.h - 0.3);
    Sounds.pop();
}
function saveBaby() { store.set('baby', { hatch: baby.hatch, fed: baby.fed, as: baby.as, good: baby.good || 0, name: baby.name, born: baby.born, party: baby.party, years: baby.years }); }

function careForBaby(scene) {
    if (baby.hatch > 0) { Sounds.pop(); showBubble(baby, '*wobble wobble*', 1200); return; }
    if (baby.rest > 0 || baby.job) return;
    baby.rest = 100;
    baby.t = 0;
    Sounds.munch();
    const was = babyReal();
    if (baby.fed < BABY_BIG) { baby.fed++; saveBaby(); babyArea(); }
    const age = babyReal();
    if (age > was) { baby.as = null; saveBaby(); babyGrows(scene, age); return; }
    baby.line = Phaser.Utils.Array.GetRandom(BABY_AGES[babyAge()].lines.filter(l => l !== baby.line));      // never the same twice (owner: "not say mama all the time")
    showBubble(baby, baby.line, 1800);
    if (age < ADULT) { const n = GROW_EVERY - baby.fed % GROW_EVERY; floatText(scene, baby.sprite.x, baby.sprite.y - 70 * babySize() - 20, `🍟 ${n} more to grow!`); }
}

function updateBaby(scene) {
    shrinkBtn.setVisible(!!baby && !(baby.hatch > 0) && !photoing); careBtn.setVisible(shrinkBtn.visible);
    if (egg) {
        if (player.room === egg.room && player.idle < AUTOPILOT_AFTER && !eaten && !player.up && Math.hypot(egg.gx - player.gx, egg.gy - player.gy) < 0.85) {
            egg.sprite.destroy();
            egg = null;
            store.set('baby', { hatch: HATCH, fed: 0, born: todayKey(), party: nowDate().getFullYear() });          // its birthday (birthday.js): the first party is next year
            makeBaby(scene);
            Sounds.cheer();
            say(player, 'An egg! It is wobbling! I will look after it!', 3500);
        }
        return;
    }
    if (!baby) return;
    updateBubble(baby);
    if (baby.bubble && baby.hatch <= 0 && !baby.held) baby.bubble.y = Math.min(baby.bubble.y, baby.sprite.y - 84 * babySize());
    const R = ROOMS[player.room];
    if (baby.held && !scene.input.manager.pointers.some(p => p.isDown)) dropBaby();
    if (baby.huff && !scene.input.manager.pointers.some(p => p.isDown)) baby.huff = false;
    if (baby.held && baby.hatch <= 0 && [2, TEEN].includes(babyAge()) && ++baby.heldT > HUFF) { dropBaby(); baby.huff = true; showBubble(baby, babyAge() === TEEN ? 'Hmph! Leave me alone! 😤' : 'I am too big for that! 😠', 2200); }
    if (baby.held) { baby.sprite.setAngle(Math.sin(scene.time.now / 90) * 12); return; }
    baby.sprite.setAngle(0);
    if (baby.hatch <= 0 && babyBusy(scene)) return;          // care.js
    if (baby.stay > 0) baby.stay--;
    if (baby.room !== player.room) { baby.stay = 0; baby.room = player.room; baby.gx = player.gx; baby.gy = player.gy; }
    // it walks to a spot BESIDE the kitten (left on screen), so you can always click it
    if (--baby.walkIn > 0) { /* stay at this side */ } else { baby.walkIn = Phaser.Math.Between(150, 330); baby.side = Phaser.Utils.Array.GetRandom(BABY_WALKS); }       // it potters about when you stand still
    const teen = babyAge() === TEEN && baby.hatch <= 0, beside = 0.8 + babyFed() * 0.02 + (teen ? 0.7 : 0), [sx, sy] = player.path.length ? BABY_WALKS[0] : baby.side, tx = Phaser.Math.Clamp(player.gx + sx * beside, R.x0 + 0.3, R.x0 + R.w - 0.3), ty = Phaser.Math.Clamp(player.gy + sy * beside, R.y0 + 0.3, R.y0 + R.h - 0.3);
    const dx = tx - baby.gx, dy = ty - baby.gy, far = !(baby.stay > 0) && Math.hypot(dx, dy) > 0.12;
    if (far) { if (Math.abs(dx) > Math.abs(dy)) baby.gx += Math.sign(dx) * 0.057 * WALK; else baby.gy += Math.sign(dy) * 0.057 * WALK; }
    baby.t++;
    if (baby.rest > 0) baby.rest--;
    if (baby.help > 0) baby.help--;
    if (baby.glow > 0) baby.glow--;
    if (baby.hatch > 0 && --baby.hatch % 120 === 0) {
        saveBaby();
        if (baby.hatch === 0) { Sounds.cheer(); showBubble(baby, 'Mew... munch! 💕', 2500); say(player, 'It hatched! Press 🧹 and give it a name!', 4000); }
    }
    const isEgg = baby.hatch > 0, size = babySize() * (baby.glow > 0 ? 1 + Math.sin(baby.glow * 0.35) * 0.14 : 1), open = baby.rest > 40 ? baby.rest % 14 < 7 : baby.t > 1800 && baby.t % 60 < 20;
    if (!isEgg && baby.t % 1800 === 0) showBubble(baby, teen ? 'Is there any food? 🍟' : 'Hungry! 🍟?', 3000);
    else if (!isEgg && baby.t % (teen ? 700 : 1100) === 0) { baby.idle = Phaser.Utils.Array.GetRandom(BABY_AGES[babyAge()].idle.filter(l => l !== baby.idle)); showBubble(baby, baby.idle, 2600); }
    if (teen && baby.t % 260 < 100 && baby.t % 25 === 0) floatText(scene, baby.sprite.x + Phaser.Math.Between(-25, 25), baby.sprite.y - 80 * babySize(), '🎵');          // its loud music
    baby.eggG.setVisible(isEgg).setAngle(far ? Math.sin(baby.t * 0.2) * 20 : Math.sin(baby.t * 0.1) * 5);
    baby.big.setVisible(!isEgg).setScale(size).setAngle(teen && baby.t % 260 < 100 ? Math.sin(baby.t * 0.3) * 7 : 0);
    baby.open.setVisible(open); baby.shut.setVisible(!open);
    const w = gridToWorld(baby.gx, baby.gy);
    baby.sprite.setPosition(w.x, w.y - (far && !isEgg ? Math.abs(Math.sin(baby.t * 0.25)) * 7 : 0)).setDepth(100 + baby.gx - R.x0 + baby.gy - R.y0);
}

// --- your friends' munchers (owner: "make it so that you can see echothers munchers") ---

function babyNews() { return baby && baby.room === player.room ? { x: +baby.gx.toFixed(2), y: +baby.gy.toFixed(2), f: babyFed(), s: baby.as === -1 ? 1 : 0, e: baby.hatch > 0, h: !!baby.held, n: baby.name || undefined } : null; }
function friendBaby(scene, o, N) {
    if (!N || typeof N !== 'object') { if (o.baby) o.baby.sprite.setVisible(false); o.babyAt = null; return; }
    const fed = Phaser.Math.Clamp(Math.floor(fin(N.f)), 0, BABY_BIG), mini = SHRINK[fin(N.s)] || 1, look = `${!!N.e},${fed},${mini},${ratherText(N.n) || ''}`;
    o.babyAt = { x: fin(N.x), y: fin(N.y), h: !!N.h }; const nm = (ratherText(N.n) || '').slice(0, 10);
    if (!o.baby) o.baby = { sprite: scene.add.container(0, 0), gx: o.babyAt.x, gy: o.babyAt.y, look: '' };
    if (o.baby.look === look) return;
    o.baby.look = look;
    o.baby.sprite.removeAll(true);
    const g = scene.add.graphics();
    if (N.e) { drawEgg(g); o.baby.sprite.add(g).setScale(1); return; }
    drawBabyHat(g, Math.min(ADULT, Math.floor(fed / GROW_EVERY)));
    const k = (0.45 + fed * 0.03) * mini; o.baby.sprite.add([muncherFace(scene, 0xff8fc8, false), g]).setScale(k);
    if (nm) o.baby.sprite.add(scene.add.text(0, 8 / k, nm, { fontSize: '13px', color: '#fff', fontStyle: 'bold', backgroundColor: '#d6458fcc', padding: { x: 5, y: 1 } }).setOrigin(0.5, 0).setScale(1 / k));
}
function drawFriendBaby(scene, o, here) {
    const F = o.baby, N = o.babyAt;
    if (!F) return;
    F.sprite.setVisible(here && !!N);
    if (!here || !N) return;
    const far = Math.hypot(N.x - F.gx, N.y - F.gy), R = ROOMS[o.room];
    if (far > 6) { F.gx = N.x; F.gy = N.y; }
    F.gx += (N.x - F.gx) * 0.13; F.gy += (N.y - F.gy) * 0.13;
    const w = gridToWorld(F.gx, F.gy);
    F.sprite.setPosition(w.x, w.y - (N.h ? 24 : far > 0.06 ? Math.abs(Math.sin(scene.time.now / 70)) * 7 : 0)).setDepth(100 + F.gx - R.x0 + F.gy - R.y0);
}
