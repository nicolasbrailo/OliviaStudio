// ===========================
// 😱 WHAT IS A MONSTER AFRAID OF? (you play as IT)
// ===========================
// Owner: "it cant be scary if your a monster youself thats what bilbo or frodo would have said aswell", and then about six
// ideas: "all of them". Only in the 20 story chapters when you play as IT (itMe), the very scary ones only on 😱/💀:
//   hunt    Skitterbone counted with you a hundred years ago and still looks for you: it crawls after you, run or hide
//   ring    an old ring in your basement (🙂 too): 💍 nobody sees you, but a giant eye does, and it opens more and more
//   mirror  in the Hall mirror you are a little boy (🙂 too), and he does what you do not do
//   under   a trapdoor in your basement (🙂 too): it knocks, and later it is open
//   click   the lights die, her steps stop, and Suzy's flashlight clicks on right behind you (or nobody is there)
//   eleven  you count to ten and a voice goes on. It counts one more every time (store 'itCount')
// Secret: the voice is the one who hid under your floor a hundred years ago and was never found. Nothing is ever lost.
// iw.next = frames to the next of hunt / click / eleven, out of a shuffled bag, never the same wait.
const UNDER_VOICE = { name: 'Under', voice: { v: 'joe', rate: 0.75 } };
const ITW = [['itring', 8, 3], ['itdoor', 3, 6]], EYE_TIME = () => 60 * (ultra() ? 11 : 15);
let iw = { next: 1500, bag: [], hunt: null, met: false, ring: false, on: false, look: 0, rest: 0, under: 0, knock: 300, mirror: false, eleven: 0, seen: false }, iwG = null, iwTop = null, iwFloor = null, iwBtn = null, iwSpots = [];
Object.assign(STORY_LABELS, { itring: '💍 Take it', itdoor: '👂 Listen' });
const iwNew = () => { iw = { next: 60 * Phaser.Math.Between(20, 40), bag: [], hunt: null, met: false, ring: false, on: false, look: 0, rest: 0, under: 0, knock: 300, mirror: false, eleven: 0, seen: false }; if (crawler) crawler.sprite.setVisible(false); };
const iwTalk = (lines, then) => talk(lines.filter(l => l[0] !== partner || (partner.here && partner.room === player.room)), then);
const iwReset = resetStory; resetStory = scene => { iwNew(); iwReset(scene); };

function iwMake(scene) {
    iwG = scene.add.graphics().setDepth(1311); iwTop = scene.add.graphics().setScrollFactor(0).setDepth(1467); iwFloor = scene.add.graphics().setDepth(7);
    const R = ROOMS.basement;
    iwSpots = ITW.map(([kind, x, y]) => {
        const S = { name: kind === 'itring' ? 'old ring' : 'trapdoor', kind, room: 'basement', x, y, w: 1, d: 1, h: 6, gx: R.x0 + x, gy: R.y0 + y, searched: false, hasKey: false }, p = gridToWorld(S.gx + 0.5, S.gy + 0.5);
        S.zone = scene.add.zone(p.x, p.y, 60, 34).setInteractive({ cursor: 'pointer' }); S.zone.on('pointerdown', (q, lx, ly, ev) => { ev.stopPropagation(); if (canPlay()) playerUse(S); }); return S;
    });
    iwBtn = bigButton(scene, 110, 444, '', iwRing, { depth: 1500, w: 170, h: 48, fontSize: '17px', color: 0x8a6a1e });
    scene.input.keyboard.on('keydown', e => { if (e.code === 'KeyR' && !e.repeat && iwBtn.visible) iwRing(); });
}
// The ring and the trapdoor are only there when you are IT
function iwThings() {
    const me = itMe(), t = iwG.scene.time.now / 1000;
    for (const S of iwSpots) { const on = me && !(S.kind === 'itring' && iw.ring), i = spots.indexOf(S); if (on && i < 0) spots.push(S); else if (!on && i >= 0) spots.splice(i, 1); S.zone.setVisible(on); if (S.zone.input) S.zone.input.enabled = on && player.room === 'basement'; }
    iwFloor.clear(); if (!me || player.room !== 'basement') return;
    const [A, B] = iwSpots, q = (x, y) => gridToWorld(B.gx + x, B.gy + y), poly = (c, L) => iwFloor.fillStyle(c, 1).fillPoints(L.map(([x, y]) => q(x, y)), true);
    poly(0x1a120e, [[0.02, 0.02], [0.98, 0.02], [0.98, 0.98], [0.02, 0.98]]); for (let i = 0; i < 4; i++) poly(i % 2 ? 0x5a4028 : 0x6a4c30, [[0.08 + i * 0.21, 0.08], [0.27 + i * 0.21, 0.08], [0.27 + i * 0.21, iw.under > 1 ? 0.7 : 0.92], [0.08 + i * 0.21, iw.under > 1 ? 0.7 : 0.92]]);
    const c = q(0.5, 0.55); iwFloor.lineStyle(3, 0xa8a29a, 1).strokeEllipse(c.x, c.y, 13, 7);
    if (iw.under > 1 && veryScary && (t % 7) < 5) { const e = q(0.5, 0.86); for (const k of [-5, 5]) iwG.fillStyle(0xf0e6c0, 1).fillEllipse(e.x + k, e.y, 5, 3); }       // open a little: somebody looks out
    if (!iw.ring) { const p = gridToWorld(A.gx + 0.5, A.gy + 0.5), z = 0.7 + Math.sin(t * 2) * 0.3; iwG.fillStyle(0xffd23a, 0.14 * z).fillEllipse(p.x, p.y, 46, 24).lineStyle(4, 0xffd23a, 1).strokeEllipse(p.x, p.y - 2, 15, 10).lineStyle(1.5, 0xfff6c0, z).strokeEllipse(p.x, p.y - 3, 14, 8); }
}
const iwUse = storyUse; storyUse = S => { if (S.kind === 'itring') iwTake(); else if (S.kind === 'itdoor') iwDoor(); else iwUse(S); };

// ---- 💍 The ring ----
function iwTake() {
    iw.ring = true; Sounds.keyFound(); floatText(player.sprite.scene, player.sprite.x, player.sprite.y - 100, '💍');
    iwTalk([[player, 'A golden ring! It is so shiny. It was not here yesterday.'], [null, '(It is warm. There are tiny words inside: NOBODY SEES YOU. ONLY ME.)']], () => caption('💍 Put it on: nobody can see you. But do not wear it for too long!', 300));
}
function iwRing() { if (!canPlay() || iw.rest > 0) return; iw.on = !iw.on; if (iw.on) { Sounds.breath(); if (iw.look < 0.05) caption('You are gone. Nobody can see you now...', 170); iwLose(); } else Sounds.pop(); }
// Owner: "it doesnt make sence if you have the ring on but cody can see you": he looks for you, bumps into you, and only hears the doors. Pluto smells you.
// A talk takes the ring off, so nobody ever talks to somebody they cannot see; after it the ring goes back on by itself (owner: "make so that after the ring autimaticlly goes back on")
const iwTalk0 = talk; talk = (lines, then) => { if (iw.on && itMe()) { iw.on = false; iw.again = true; } iwTalk0(lines, then); };
function iwAgain() { if (!iw.again || !canPlay() || talkQueue.length) return; iw.again = false; if (iw.rest > 0) return; iw.on = true; iw.lost = 1; iw.bump = 90; partner.path = []; iwLose(); if (captionFrames <= 0) caption('💍 The ring slips back onto your finger.', 150); }
// Owner: "and suzy cant see you": she loses you at once, and she looks in the wrong places (startLooking would send her straight to your tile)
const iwLooking = startLooking; startLooking = () => { iwLooking(); if (!iw.on || !itMe()) return; const M = monster, R = ROOMS[M.room]; M.stops = [0, 1].map(() => randomFreeTile(M.room, 2)).filter(Boolean).map(t => [Math.floor(t.gx - R.x0), Math.floor(t.gy - R.y0)]); };
function iwLose() {
    const M = monster; if (!['notice', 'chase', 'look'].includes(M.state)) return; const saw = M.state !== 'look';
    if (M.room === player.room) { startLooking(); if (saw) { const s = 'Huh? I saw you right here, and now there is nobody!'; speak(IT_VOICE, s); caption(`"${s}"`, 200); } } else if (saw && !finale) stopLooking();
}
const iwBlind = () => iw.on && itMe() && partner.here && partner.room === player.room && !twoOn();
const iwPartner = updatePartner; updatePartner = () => {
    if (!iwBlind()) { iwPartner(); return; } const M = partner, P = player, R = ROOMS[M.room], s = M.sprite; s.setVisible(true); updateBubble(boss); updateBubble(M); updateBubble(monster); family.forEach(updateBubble); if (!canPlay()) return; M.walkT++;
    if (!iw.lost) { iw.lost = 1; M.path = []; iw.bump = 90; say(M, 'Hey! Where did you go? I can not see you any more!', 3500); if (pluto.room === P.room && pluto.sprite && pluto.sprite.visible && captionFrames <= 0) caption('Nobody sees you. But Pluto can smell you!', 220); }
    if (!M.path.length && M.walkT % 90 === 0) { const t = randomFreeTile(M.room, 1.5); if (t) M.path = findPath(M, (x, y) => R.x0 + x === Math.floor(t.gx) && R.y0 + y === Math.floor(t.gy)) || []; }
    if (M.walkT % 200 === 100) floatText(s.scene, s.x, s.y - 80, '❓');
    if (iw.bump > 0) iw.bump--; else if (Math.hypot(P.gx - M.gx, P.gy - M.gy) < 0.7) { iw.bump = 60 * 6; floatText(s.scene, s.x, s.y - 80, '😱'); say(M, 'Aaah! Something touched me, and there is nobody here!', 3500); }
    const m = stepPath(M, 0.035); if (m) faceTowards(s, m.dx, m.dy); else if (M.walkT % 45 === 0) s.setFlipX(!s.flipX); s.setFrame(m ? (Math.floor(M.walkT / 10) % 2 ? FRAME.WALK_A : FRAME.WALK_B) : FRAME.STAND); placeSprite(M);
};
function iwBack() { const M = partner; if (!iw.lost) return; iw.lost = 0; M.path = []; if (canPlay() && M.here && M.room === player.room) say(M, 'There you are! Please do not do that again.', 3000); }
// The eye: pale, with a golden ring for a pupil. k = how far it is open, it always looks at you
function iwEye(g, x, y, w, k, lx, ly) {
    const h = w * 0.62 * k, lid = (s, m) => { const L = []; for (let i = 0; i <= 24; i++) { const u = i / 24 * 2 - 1; L.push({ x: x + u * w / 2 * m, y: y + s * (1 - u * u) * h / 2 * m }); } return L; }, shape = (c, a, m) => g.fillStyle(c, a).fillPoints(lid(-1, m).concat(lid(1, m).reverse()), true);
    for (let i = 5; i > 0; i--) shape(0x9ab86a, 0.05, 1 + i * 0.07); shape(0x14080a, 1, 1.05); shape(0xd8d4b4, 1, 1); if (h < 8) return;
    const r = Math.min(h * 0.46, w * 0.2), ix = x + lx * w * 0.14, iy = y + ly * h * 0.1; g.lineStyle(Math.max(1, w / 260), 0xa83a3a, 0.6);
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, u = 0.94 - (i * 37 % 10) / 90, v = ((i * 53 % 20) / 10 - 1) * 0.5, X = x + s * w / 2 * u, Y = y + v * h * (1 - u * u); g.lineBetween(X, Y, X - s * w * 0.09, Y + ((i * 29) % 9 - 4) * h / 90).lineBetween(X - s * w * 0.09, Y + ((i * 29) % 9 - 4) * h / 90, X - s * w * 0.16, Y + ((i * 17) % 9 - 4) * h / 50); }
    g.fillStyle(0x35502a, 1).fillCircle(ix, iy, r); for (let i = 0; i < 30; i++) { const a = i * 0.2094; g.lineStyle(r / 22, i % 2 ? 0x8ab04a : 0x5a7a34, 1).lineBetween(ix + Math.cos(a) * r * 0.5, iy + Math.sin(a) * r * 0.5, ix + Math.cos(a) * r * 0.95, iy + Math.sin(a) * r * 0.95); }
    g.fillStyle(0x020103, 1).fillCircle(ix, iy, r * 0.55).lineStyle(r * 0.1, 0xffc83a, 1).strokeCircle(ix, iy, r * 0.42).fillStyle(0xffffff, 0.8).fillCircle(ix - r * 0.4, iy - r * 0.42, r * 0.11);
}
function iwRingStep(scene) {
    if (!iw.ring && phase === 'city') iw.ring = true;         // chapter 3 has no basement
    iwAgain(); const free = canPlay(); if (iw.rest > 0 && free) iw.rest--;
    if (free) iw.look = Phaser.Math.Clamp(iw.look + (iw.on ? 1 / EYE_TIME() : -1 / 260), 0, 1);
    if (iw.on) { powSet('unseen', 1); player.sprite.setAlpha(0.35); if (free && Math.floor(iw.look * EYE_TIME()) % Math.round(70 - 35 * iw.look) === 0) Sounds.heartbeat(0.12 + iw.look * 0.3); } else if (iw.was) { player.sprite.setAlpha(1); iwBack(); }
    iw.was = iw.on;
    if (iw.on && free && !iw.said && iw.look > 0.45) { iw.said = true; const s = 'There is somebody. Come a little closer.'; if (veryScary) speak(UNDER_VOICE, s); caption(veryScary ? `"${s}"` : 'The big eye is waking up!', 170); } if (!iw.look) iw.said = false;
    if (iw.look > 0.02 && !fright) {
        // Owner: "i cant see a thing since its so big": the eye stays small, in the corner under the buttons (not on the captions), and the screen stays bright
        const k = iw.look, s = player.sprite, cam = scene.cameras.main; if (veryScary) iwTop.fillStyle(0x0a1206, 0.1 * k).fillRect(0, 0, 800, 600);
        iwTop.setAlpha(0.35 + 0.6 * k); iwEye(iwTop, 715, 104, 70 + (veryScary ? 60 : 30) * k, 0.08 + 0.92 * k * (Math.floor(scene.time.now / 90) % 47 ? 1 : 0.1), Phaser.Math.Clamp((s.x - cam.scrollX - 715) / 300, -1, 1), 0.8);
    }
    if (iw.look >= 1 && iw.on) iwSees(scene);
}
function iwSees(scene) {
    iw.on = false; iw.look = 0; iw.rest = 60 * 15; player.sprite.setAlpha(1);
    const after = () => { caption('💍 The ring jumped off your finger! It is too hot to wear now.', 230); if (monster.state === 'away' && phase !== 'morning') monster.timer = Math.min(monster.timer, 90); };
    if (!veryScary) { Sounds.boo(); after(); return; }
    if (!jumpScaresOn) { Sounds.dread(); after(); return; }
    Sounds.jolt ? Sounds.jolt() : Sounds.boom();
    beginFright('iteye', t => { iwTop.clear().setAlpha(Phaser.Math.Clamp((120 - t) / 35, 0, 1)); iwTop.fillStyle(0x020302, 1).fillRect(0, 0, 800, 600); iwEye(iwTop, 400 + Math.sin(t * 0.9) * Math.max(0, 14 - t / 4), 290, 760 + t * 2, 1, 0, 0); if (t === 30) caption('"I SEE YOU."', 120); if (t > 120) { iwTop.clear().setAlpha(1); endFright(); after(); } });
}

// ---- 🪞 The boy in the mirror ----
const iwMirror = useMirror; useMirror = () => {
    if (!itMe()) { iwMirror(); return; } if (iw.mirror) { caption(veryScary ? 'The mirror is empty. He is not in there any more.' : 'The little boy waves at me. Hello, me!', 170); return; }
    if (!canPlay() || monster.room === player.room) { caption('Not now! IT is here!', 120); return; } iw.mirror = true; const scene = player.sprite.scene, V = veryScary, tex = scene.textures.get('boyTex');
    let top = 0; while (top < 24 && ![12, 16, 20].some(x => scene.textures.getPixelAlpha(x, top, 'boyTex', 0) > 60)) top++;
    const SAY = V ? { 1: 'A little boy? Is that... me?', 130: 'I am not waving.', 260: 'He knocks on the glass.', 370: '"It is my turn now. Let me out."', 480: '' } : { 1: 'A little boy? Is that me?', 130: 'He waves at me!' };
    beginFright('itmirror', t => {
        const g = closeUp.clear(), near = V ? Phaser.Math.Clamp((t - 240) / 190, 0, 1) : 0, gone = V && t > 480; g.fillStyle(0x020208, 0.86).fillRect(-400, -290, 800, 600).fillStyle(0x8a6a30, 1).fillEllipse(0, -12, 330, 420).fillStyle(gone ? 0x1c242c : 0x5d7284, 1).fillEllipse(0, -12, 298, 388);
        if (!gone) { const s = youImage(g, 'boyTex'), z = 8.6 * (1 + near * 0.32); s.setFrame(t > 130 && t < 250 ? 3 : 0).setOrigin(0, 0).setCrop(4, top, 25, 27).setScale(z).setPosition(400 - 16.5 * z, 290 - 12 - (top + 13.5) * z); const q = Math.round(255 - 130 * near); s.setTint(Phaser.Display.Color.GetColor(q, q, 255)); }
        if (gone) for (let i = 0; i < 5; i++) g.fillStyle(0xc8d8e0, 0.3).fillEllipse(-26 + i * 13, -30 - [0, 12, 16, 12, -8][i], 9, 28);        // only a hand print is left
        closeUp.setVisible(true); if (SAY[t] !== undefined) closeText.setText(SAY[t]); if (V && [262, 300, 338].includes(t)) Sounds.knock(1); if (V && t === 130) Sounds.dread(); if (V && t > 370 && t % 45 === 0) Sounds.heartbeat(0.4);
        if (t < (V ? 640 : 280)) return; endFright();
        if (V) jumpThen(scene, null, 50, () => iwTalk([[player, 'That was me, a hundred years ago. And now he is gone!'], [partner, 'If he is not in the mirror... then where is he?']])); else iwTalk([[player, 'I remember now. I was a little boy, a long time ago.']]);
    });
};

// ---- 🚪 The door under your basement ----
function iwDoor() {
    const V = veryScary, scene = player.sprite.scene;
    if (!iw.under) { iw.under = 1; Sounds.knock(3); iwTalk([[player, 'A door in my floor? I have lived here for a hundred years, and I never saw it.'], [null, '(You knock three times.)'], [null, '(Something knocks back. FOUR times.)']], () => { Sounds.knock(4); caption('It is locked from the other side. Come back later...', 220); }); return; }
    if (iw.under === 1 && iw.doorT > 0) { Sounds.knock(2); caption('Knock, knock. It is still locked, from below.', 170); return; }
    if (iw.under > 1) { Sounds.scrape(); caption(V ? 'Somebody is holding the door from below.' : 'Shhh! Somebody is hiding down there.', 170); return; }
    iw.under = 2; Sounds.creak(0.4);
    const SAY = V ? [[1, 'The door is open now.'], [150, 'Ten steps down. No... eleven.'], [330, 'There is a little bed. It is still warm.'], [520, 'Somebody counted on the wall. For a hundred years.'], [720, 'And the newest line is still wet.']] : [[1, 'The door is open now!'], [150, 'Somebody lives down here, too. How cosy!'], [330, 'There is a little bed, and a cup of tea.']], end = V ? 900 : 480;
    beginFright('itunder', t => {
        const g = closeUp.clear(), a = t < 330; g.fillStyle(0x030204, 1).fillRect(-400, -290, 800, 600);
        if (a) for (let i = 10; i >= 0; i--) { const z = (i + 1 - (t % 34) / 34) / 11, w = 620 * (1 - z * 0.82), y = 200 - z * 330 + 60, c = Math.round(74 * (1 - z)); g.fillStyle(Phaser.Display.Color.GetColor(c + 8, c * 0.8 + 5, c * 0.6 + 4), 1).fillRect(-w / 2, y, w, 26 * (1.2 - z)).fillStyle(0x060405, 1).fillRect(-w / 2, y + 20 * (1.2 - z), w, 16 * (1.2 - z)); }
        else {
            g.fillStyle(0x17120f, 1).fillRect(-400, -290, 800, 420).fillStyle(0x0e0a09, 1).fillRect(-400, 130, 800, 180); for (let i = 0; i < 6; i++) g.fillStyle(0xffc46a, 0.035).fillCircle(-230, 40, 60 + i * 55);
            if (V && t > 520) for (let i = 0; i < Math.min(96, (t - 520) / 1.8); i++) { const x = -330 + i % 24 * 28, y = -240 + Math.floor(i / 24) * 52; g.lineStyle(3, i === 95 ? 0xe8dcc0 : 0x8a7c68, 1); if (i % 6 === 5) g.lineBetween(x - 140, y + 30, x - 8, y + 8); else g.lineBetween(x, y, x + (i * 7 % 5) - 2, y + 38); }
            g.fillStyle(0x4a3222, 1).fillRect(20, 70, 270, 20).fillRect(20, 20, 14, 130).fillRect(278, 50, 14, 100).fillStyle(0xb8ac94, 1).fillEllipse(75, 58, 80, 32).fillStyle(0x5a6a86, 1).fillRoundedRect(98, 44, 184, 38, 12); if (!V) g.fillStyle(0xd8d0c0, 1).fillRect(-150, 70, 26, 22).fillStyle(0xffffff, 0.3).fillCircle(-137, 56 - t % 30, 6);
            g.fillStyle(0xe8dcc0, 1).fillRect(-236, 50, 12, 40).fillStyle(0xffd07a, 1).fillEllipse(-230, 40 + Math.sin(t / 5) * 2, 8, 18); if (V && t > 780) for (const k of [-9, 9]) g.fillStyle(0xf4ecd0, Math.min(1, (t - 780) / 60)).fillEllipse(155 + k, 118, 9, 6);        // under the bed
        }
        closeUp.setVisible(true); const L = SAY.find(l => l[0] === t); if (L) closeText.setText(L[1]).setFontSize(24); if (a && t % 34 === 0) Sounds.step(0.3); if (V && t === 520) Sounds.dread(); if (V && t > 520 && t < 690 && t % 30 === 0) Sounds.scrape(); if (V && t > 720 && t % 50 === 0) Sounds.breath();
        if (t < end) return; closeText.setFontSize(26); endFright();
        if (V) jumpThen(scene, null, 60, () => iwTalk([[UNDER_VOICE, 'You counted to ten, and I went to hide. You never found me.'], [player, 'Was there somebody else in our game? For a hundred years?'], [UNDER_VOICE, 'I am still hiding. So it is still your turn to look.']])); else iwTalk([[player, 'So I was never all alone down here! I will bring some biscuits.']]);
    });
}

// ---- 🙈 Eleven ----
function iwEleven() {
    const n = store.get('itCount', 11); store.set('itCount', n + 1); iw.eleven++; const s = n === 11 ? 'Eight. Nine. Ten. And now comes eleven.' : `I am still counting. This is number ${n}.`, first = iw.eleven === 1, p = wPick(tilesNear().slice(0, 8)), w = p && gridToWorld(p.gx, p.gy), turn = Phaser.Math.Between(90, 200);
    beginFright('iteleven', t => {
        if (t === 1) { blackWant = 0.9; Sounds.breath(); } if (t < turn) { if (t % 45 === 0) Sounds.heartbeat(0.3); return; }
        if (t === turn) { speak(UNDER_VOICE, s); caption(`"${s}"`, 200); } frightEyes.clear(); if (w && t > turn + 70 && t < turn + 200 && t % 90 > 6) for (const k of [-6, 6]) frightEyes.fillStyle(0xf4ecd0, 1).fillEllipse(w.x + k, w.y - 12, 7, 5);
        if (t > turn + 210) { endFright(); if (first) iwTalk([[partner, 'You stopped at ten. So who said that?'], [player, 'It came from under the floor.']]); }
    });
}
const iwTurn = POWERS.IT.go; POWERS.IT.go = function (...a) { const r = iwTurn.apply(this, a); if (r !== false && itMe() && veryScary && (!iw.eleven || Math.random() < 0.4)) iw.soon = 200; return r; };

// ---- 🔦 Click ----
function iwClick() {
    const M = monster, P = player, T = tilesNear().filter(o => o.d < 2.2), side = o => Math.abs((o.gx - P.gx) - (o.gy - P.gy)), at = T.sort((a, b) => side(b) - side(a))[0];       // beside you on the screen, so that you see her if (!at) return false;
    const quiet = 150 + Phaser.Math.Between(50, 190), real = !iw.seen || Math.random() < 0.65; iw.seen = true; sendMonsterAway(60 * 12);
    beginFright('itclick', t => {
        if (t === 1) blackWant = 1; if (t < 150) { if (t > 40 && t % 24 === 0) Sounds.step(0.1 + t / 400); return; } if (t < quiet) return;           // the steps stop. And then nothing, but for how long?
        if (t === quiet) {
            Sounds.click(); blackWant = blackout = 0;
            if (real) { Object.assign(M, { room: P.room, gx: at.gx, gy: at.gy, path: [], state: 'notice', timer: 95, shy: 0, lost: 0 }); M.sprite.setVisible(true).setFrame(0).setAlpha(1); placeSprite(M); M.sprite.setFlipX(P.sprite.x < M.sprite.x); drawItEyes(M, true); Sounds.jolt ? Sounds.jolt() : Sounds.sting(); const s = 'You were not listening, were you?'; speak(IT_VOICE, s); caption(`"${s}"`, 130); }
            else caption('Click. ...Nobody is there.', 140);
        }
        if (t > quiet + 70) { endFright(); if (real) caption('🔦 RUN!', 80); }
    });
    return true;
}
// On 😱/💀 she says other things while she looks for you
const HUNT_LINES = ['I can hear you breathing.', 'I am a detective. I always find the monster.', 'You can hide, but I have all night.', 'Monsters are afraid of the light. Are you?', 'I turned off my flashlight. Guess where I am.', 'Do not turn around.'];
const iwLines = hauntLines; hauntLines = () => { iwLines(); if (itOn && veryScary) IT_LINES.splice(0, IT_LINES.length, ...HUNT_LINES); };
let iwWas = '';

// ---- 🦴 Skitterbone looks for you ----
function iwHunt() {
    const L = Object.keys(ROOMS[player.room].links).filter(k => zoneRooms().includes(k)), far = k => { const a = arrivalSpot(k, player.room); return Math.hypot(a.gx - player.gx, a.gy - player.gy); }, door = () => L.slice().sort((a, b) => far(b) - far(a))[0];
    if (!L.length || far(door()) < 3) return false;            // it never starts right next to you
    const go = () => { const from = door(); sendMonsterAway(60 * 34); Object.assign(crawler, arrivalSpot(from, player.room), { room: player.room, path: [], walkT: 0 }); iw.hunt = { t: 0, wait: 0, n: 10, hid: 0 }; Sounds.scrape(); caption('🦴 It is crawling after you! RUN, or HIDE!', 200); };
    if (iw.met) { go(); return true; } iw.met = true; Sounds.scrape();
    iwTalk([[partner, 'What is that noise? Something is crawling on the floor!'], [player, 'Oh no. Not that one. A hundred years ago, it counted with me.'], [player, 'And it never stopped looking for me. RUN!']], go); return true;
}
function iwHuntStep(scene) {
    const H = iw.hunt, C = crawler, P = player, s = C.sprite; if (!H) return;
    if (fright || talking.on || !itMe()) { s.setVisible(false); return; } if (!canPlay()) return;
    const stop = words => { iw.hunt = null; C.room = null; s.setVisible(false); music.near = 1; if (words) caption(words, 200); };
    H.t++; if (zoneOf(C.room) !== zoneOf(P.room) || isAlone(P.room) || finale || winT || H.t > 60 * 30) { stop('🦴 The scratching stops. It is gone, for now.'); return; }
    if (C.room !== P.room) { s.setVisible(false); if (H.t % 40 === 0) Sounds.scrape(); if (++H.wait > 75) { H.wait = 0; const via = roomRoute(C.room, P.room); if (!via.length) { stop(); return; } const last = via.length > 1 ? via[via.length - 2] : C.room; Object.assign(C, arrivalSpot(last, P.room), { room: P.room, path: [] }); H.grace = 55; Sounds.creak(0.3); } return; }
    H.wait = 0; if (H.grace > 0) { H.grace--; s.setAlpha(1).setVisible(true).setFrame(0); placeSprite(C); crawlerEyes(iwG, s); return; }       // it stands in the door for a moment: go!
    const blind = P.hidden || powOn('unseen'), d = Math.hypot(C.gx - P.gx, C.gy - P.gy), R = ROOMS[C.room];
    if (blind) { if (++H.hid > 60 * 6) { stop('🦴 It sniffs... and crawls away.'); return; } if (H.hid % 100 === 0) Sounds.breath(); if (!C.path.length && H.hid % 70 === 1) { const t = randomFreeTile(C.room, 1.5); if (t) C.path = findPath(C, (x, y) => R.x0 + x === Math.floor(t.gx) && R.y0 + y === Math.floor(t.gy)) || []; } }
    else { H.hid = 0; const tx = Math.floor(P.gx - R.x0), ty = Math.floor(P.gy - R.y0); if (C.walkT % 10 === 0 || !C.path.length) C.path = findPath(C, (x, y) => x === tx && y === ty) || []; if (C.path.length <= 1) C.path = [{ x: P.gx, y: P.gy }]; }
    const m = stepPath(C, blind ? 0.022 : ultra() ? 0.042 : 0.036); C.walkT++; if (m) { faceTowards(s, m.dx, m.dy); if (C.walkT % 24 === 0) Sounds.scrape(); }
    s.setAlpha(1).setVisible(true).setFrame(m ? 1 + Math.floor(C.walkT / 8) % 2 : 0); placeSprite(C); crawlerEyes(iwG, s); music.near = 1.9;
    if (H.t % 170 === 60 && H.n > 0) floatText(scene, s.x, s.y - 80, `${H.n--}...`, '#ff8a7a');
    if (!blind && d < 0.6) { stop(); jumpThen(scene, null, 0, () => iwTalk([[DARK_VOICE, 'I found you. Now you have to count again.'], [player, 'It let me go! It only wants to play. But for ever...']])); }
}

// ---- Every frame ----
const iwFree = () => itMe() && veryScary && canPlay() && !player.hidden && !player.search && !finale && !winT && !seeking && !talkQueue.length && itStart !== 1 && !iw.hunt && !iw.on && iw.look < 0.05 && (phase === 'dream' || (phase === 'house' && runDone) || (phase === 'city' && outsideReady)) && ['away', 'idle', 'walk'].includes(monster.state) && monsterDistance() > 0 && !powOn('lure') && !mummies.some(m => m.room === player.room);
const iwPowers = updatePowers; updatePowers = scene => {
    iwPowers(scene); if (!iwG) iwMake(scene); iwG.clear(); if (!(fright && fright.kind === 'iteye')) iwTop.clear(); const me = itMe(); iwThings(); iwBtn.setVisible(me && (iw.ring || phase === 'city') && canPlay() && !player.hidden && !trickBits.length);
    if (!me) { if (iw.on) { iw.on = false; player.sprite.setAlpha(1); } return; }
    if (iwWas !== `${itOn}${veryScary}`) { iwWas = `${itOn}${veryScary}`; if (itOn) hauntLines(); }
    if (iw.doorT === undefined) iw.doorT = 60 * 40; if (iw.under === 1 && iw.doorT > 0 && canPlay()) iw.doorT--;
    iwRingStep(scene); if (iwBtn.visible) { const s = iw.on ? '⏹ Take it off' : iw.rest > 0 ? `💍 ${Math.ceil(iw.rest / 60)}` : '💍 Ring'; if (iwBtn.label.text !== s) iwBtn.label.setText(s); iwBtn.setAlpha(iw.rest > 0 ? 0.5 : 1); iwBtn.paint(iw.on ? 0xc83a3a : 0x8a6a1e); }
    iwHuntStep(scene);
    if (player.room === 'basement' && canPlay() && iw.under < 2 && --iw.knock <= 0) { iw.knock = 60 * Phaser.Math.Between(9, 22); Sounds.knock(iw.under ? 4 : 3); if (captionFrames <= 0) caption(iw.under && iw.doorT <= 0 ? 'Click. The door in the floor is open!' : 'Knock, knock, knock. It comes from the floor.', 170); }
    if (iw.soon > 0 && canPlay() && !player.hidden && --iw.soon === 0) { iwEleven(); return; }
    if (!iwFree() || --iw.next > 0) return;
    if (!iw.bag.length) iw.bag = Phaser.Utils.Array.Shuffle(['hunt', 'click', 'eleven']); const k = iw.bag.pop(); iw.next = 60 * Phaser.Math.Between(35, 100) * (ultra() ? 0.6 : 1); ({ hunt: iwHunt, click: iwClick, eleven: iwEleven })[k]();
};
