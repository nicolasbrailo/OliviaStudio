// ===========================
// AGAIN: the game remembers you (😱 / 💀 only)
// ===========================
// Owner: "make it so scary thatwhen i play it a second time i am still scared".
// The second time you know what comes, so from then on other things come too,
// at random times, and they KNOW that you were here before. Every chapter
// counts how often you played it (store 'times': 's7' = story 7, 'b25' = bonus
// 25). 9 scares in a shuffled bag (store 'againBag'): none comes back before you
// saw all of them. 'copy' walks where YOU walked last time (store 'oldSteps').
// New Game keeps all three stores. New ones: add to AGAIN. Slow fades only.

let visit = null, copy = null, falseGoal = null, againBits = [];
const againKey = () => phase === 'bonus' ? (bonus && !bonus.tale && !bonus.club ? `b${bonus.n}` : null) : `s${chapterNow()}`;
// Chapters finished before this file existed count as played once
const timesOf = key => { const n = +key.slice(1); return store.get('times', {})[key] || (key[0] === 'b' ? n < store.get('bonusMax', 1) : storyDone()) * 1; };

function startVisit(key) {
    againStop();
    visit = { key, t: 0, times: timesOf(key), old: store.get('oldSteps', {})[key] || {}, steps: {}, wait: 0 };
    visit.wait = againWait(true);
}
const againWait = first => Math.round(Phaser.Math.Between(first ? 25 : 45, first ? 70 : 130) * 60 * (ultra() ? 0.6 : 1) / (1 + 0.15 * Math.min(4, visit.times)));
function againStop() { if (copy) copy.sprite.setVisible(false); copy = null; falseGoal = null; dropAgain(); }
function dropAgain() { againBits.forEach(b => b.destroy()); againBits = []; }

const againCalm = () => veryScary && visit && visit.times > 0 && canPlay() && !fright && !talking.on && !talkQueue.length && !runOver && !finale && !winT && !bomb && !player.hidden && !player.search && !copy
    && (phase === 'bonus' || (['locked', 'away', 'idle', 'walk'].includes(monster.state) && monsterDistance() > 0 && !mummies.some(m => m.room === player.room)));

function updateAgain(scene) {
    const key = againKey();
    if (!key) return;
    if (!visit || visit.key !== key) startVisit(key);
    updateCopy();
    if (falseGoal && --falseGoal.t <= 0) { if (goalText.text === falseGoal.lie) goalText.setText(falseGoal.text); falseGoal = null; }
    if (!canPlay()) return;
    const V = visit;
    V.t++;
    if (V.t % 12 === 0 && player.walkT > 0) { const R = ROOMS[player.room], L = V.steps[player.room] = V.steps[player.room] || []; L.push([+(player.gx - R.x0).toFixed(1), +(player.gy - R.y0).toFixed(1)]); if (L.length > 60) L.shift(); }
    if (V.t === 60 * 40) { const all = store.get('times', {}); all[key] = V.times + 1; store.set('times', all); }
    if (V.t > 60 * 40 && V.t % 600 === 0) { const all = store.get('oldSteps', {}); all[key] = V.steps; store.set('oldSteps', all); }
    if (--V.wait > 0 || !againCalm()) return;
    V.wait = againWait(false);
    playAgain(scene);
}
function playAgain(scene, want = null) {
    let bag = store.get('againBag', []).filter(k => AGAIN[k]);
    if (!bag.length) bag = Phaser.Utils.Array.Shuffle(Object.keys(AGAIN));
    const name = want || bag.find(k => AGAIN[k].ok());
    if (!name) return;
    store.set('againBag', bag.filter(k => k !== name));
    visit.last = name;
    AGAIN[name].run(scene);
}

// ---- Helpers ----
const oldTimes = () => visit.times + 1;
const isSuzy = () => player.sprite.texture.key === 'playerTex';
const againEyes = (x, y, r, open = 1) => { for (const k of [-1, 1]) frightEyes.fillStyle(ultra() ? 0xff4a3a : 0xf4e9c0, 0.22 * open).fillCircle(x + k * r * 2, y, r * 1.9).fillStyle(ultra() ? 0xff4a3a : 0xf4e9c0, 1).fillEllipse(x + k * r * 2, y, r * 2, r * 2 * open).fillStyle(0x07060a, 1).fillEllipse(x + k * r * 2, y, r * 0.6, r * 1.4 * open); };
const againText = (scene, x, y, s, size, col) => { const t = scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setScrollFactor(0).setDepth(1492); againBits.push(t); return t; };
const againDark = (scene, a) => { const r = scene.add.rectangle(400, 300, 800, 600, 0x030206, a).setScrollFactor(0).setDepth(1491); againBits.push(r); return r; };
const againOver = () => { dropAgain(); endFright(); };

const always = () => true;
const AGAIN = {
    // It writes to you in the dark, and it can count
    remember: { ok: always, run(scene) {
        const lines = Phaser.Utils.Array.GetRandom([['YOU CAME BACK', 'I KNEW YOU WOULD'], ['YOU KNOW WHAT COMES NEXT', 'NO, YOU DO NOT'], ['LAST TIME YOU GOT AWAY', 'I LEARNED FROM IT']]).concat(`THIS IS TIME NUMBER ${oldTimes()}`), w = againText(scene, 400, 290, '', '34px', '#eae4d8');
        beginFright('again', t => {
            blackWant = 1;
            if (t === 1) Sounds.breath();
            const n = Math.floor((t - 90) / 190), u = (t - 90) % 190;
            if (t >= 90 && n < 3) { w.setText(lines[n].slice(0, Math.floor(u / 6))).setAlpha(Math.min(1, (190 - u) / 30)); if (u % 30 === 6 && u / 6 < lines[n].length) Sounds.scrape(); if (n === 2 && u === 20) Sounds.dread(); }
            if (t > 670) againOver();
        });
    } },
    // One pair of eyes for every time you played
    eyes: { ok: always, run() {
        const p = gridToWorld(player.gx, player.gy), n = Math.min(12, 2 + oldTimes()), at = Array.from({ length: n }, (_, i) => { const a = i * 2.4 + Math.random(), d = 110 + Math.random() * 130; return { x: p.x + Math.cos(a) * d * 1.3, y: p.y - 40 + Math.sin(a) * d * 0.8, r: 3 + Math.random() * 4 }; });
        beginFright('again', t => {
            blackWant = t < 640 ? 1 : 0; frightEyes.clear();
            if (t === 1) { Sounds.click(); caption('Not the flashlight again...', 120); }
            if (t > 120 && t < 640) at.forEach((e, i) => { const o = Math.min(1, (t - 120 - i * 30) / 16, (640 - t) / 12), near = 1 - 0.35 * Phaser.Math.Clamp((t - 480) / 150, 0, 1); if (o > 0) againEyes(p.x + (e.x - p.x) * near, p.y - 40 + (e.y - p.y + 40) * near, e.r * (2 - near), o); });
            if (t > 120 && t % 60 === 0 && t < 640) Sounds.heartbeat(0.3);
            if (t === 480) { Sounds.dread(); speak(DARK_VOICE, 'We were waiting for you to play again.'); caption('"We were waiting for you to play again."', 150); }
            if (t > 700) againOver();
        });
    } },
    // Somebody tall. Each time the light goes, it is nearer
    nearer: { ok: () => !!randomFreeTile(player.room, 3.5), run() {
        const f = randomFreeTile(player.room, 3.5), a = gridToWorld(f.gx, f.gy), b = gridToWorld(player.gx, player.gy), N = 4, S = 130;
        beginFright('again', t => {
            const n = Math.floor(t / S), u = t % S; frightEyes.clear();
            if (n < N) {
                blackWant = u < 45 ? 1 : 0.35;
                const k = [1, 0.72, 0.46, 0.2][n], x = b.x + (a.x - b.x) * k + (n === 3 ? 30 : 0), y = b.y + (a.y - b.y) * k;
                shadowSprite.setPosition(x, y).setDepth(1305).setAlpha(Phaser.Math.Clamp((u - 40) / 25, 0, 1) * Math.min(1, (S - u) / 12)).setVisible(true);
                if (u > 60) againEyes(x, y - shadowSprite.displayHeight * 0.8, 2.2, Math.min(1, (u - 60) / 12, (S - u) / 10));
                if (u === 1) Sounds.click(); if (u === 46) Sounds.step(0.3 + n * 0.12); if (n === 3 && u === 60) Sounds.dread();
            } else { blackWant = t < N * S + 100 ? 1 : 0; shadowSprite.setVisible(false); if (t === N * S + 30) Sounds.breath(); if (t === N * S + 110) caption('Nobody there. It was not there last time either...', 190); if (t > N * S + 150) againOver(); }
        });
    } },
    // You, from last time, walking where you walked
    copy: { ok: () => isSuzy() && ((visit.old[player.room] || visit.steps[player.room] || []).length > 14), run(scene) {
        const R = ROOMS[player.room], path = (visit.old[player.room] || []).length > 14 ? visit.old[player.room] : visit.steps[player.room].slice();
        copy = { room: player.room, path: path.map(([x, y]) => [R.x0 + x, R.y0 + y]), t: 0, stop: 0, sprite: copySprite(scene) };
        Sounds.breath(); caption('Somebody is walking here. That is YOU, from last time...', 230);
    } },
    // Your partner remembers too
    partner: { ok: () => partner.here && partner.room === player.room && partner.sprite.visible, run() {
        const words = Phaser.Utils.Array.GetRandom(['We did all of this before. Why did you bring me back here?', `This is time number ${oldTimes()}. I counted all of them.`, 'Last time I was real. Do you see the difference?']);
        beginFright('again', () => {}); blackWant = 0.6; Sounds.dread(); partner.voice.rate = 0.82;
        const s = partner.sprite, k = s.flipX ? -1 : 1; for (const x of [3.5, 9.5]) frightEyes.fillStyle(0xff4a3a, 0.3).fillCircle(s.x + k * x, s.y - 47, 6).fillStyle(0xff4a3a, 1).fillCircle(s.x + k * x, s.y - 47, 2.6);
        talk([[partner, words]], () => { fright.t = 0; fright.run = t => { blackWant = t < 90 ? 1 : 0; if (t === 40) frightEyes.clear(); if (t > 130) { againOver(); talk([[player, 'What did you just say?'], [partner, 'Me? I did not say anything.']]); } }; });
    } },
    // The game stops, but you did not press pause
    pause: { ok: always, run(scene) {
        againDark(scene, 0.8); const a = againText(scene, 400, 200, '⏸ Paused', '44px', '#ffd76a'), b = againText(scene, 400, 320, '▶ Resume', '30px', '#ffffff');
        beginFright('again', t => {
            if (t === 130) { b.setText('▶ No'); Sounds.click(); }
            if (t === 230) { a.setText('You did not press pause.'); Sounds.breath(); }
            if (t === 350) { a.setText('I did.').setColor('#ff8a7a'); b.setText(''); Sounds.dread(); }
            if (t === 350) againBits[0].setAlpha(1);
            if (t > 490) againOver();
        });
    } },
    // The end, much too soon
    end: { ok: always, run(scene) {
        const w = againText(scene, 400, 260, 'THE END', '56px', '#ffd76a').setAlpha(0), v = againText(scene, 400, 350, '', '26px', '#eae4d8');
        beginFright('again', t => {
            blackWant = t < 560 ? 1 : 0; w.setAlpha(Phaser.Math.Clamp((t - 60) / 60, 0, 1) * Phaser.Math.Clamp((560 - t) / 30, 0, 1));
            if (t === 200) v.setText('That is what you thought last time.');
            if (t === 370) { w.setText('THE AND').setColor('#ff8a7a'); v.setText('And then? And then? And then?'); Sounds.dread(); }
            if (t === 540) v.setText('');
            if (t > 610) againOver();
        });
    } },
    // Wet footprints come to you, and stop. Nobody is in them
    prints: { ok: () => !!randomFreeTile(player.room, 3), run() {
        const f = randomFreeTile(player.room, 3), a = gridToWorld(f.gx, f.gy), b = gridToWorld(player.gx, player.gy), N = 9, an = Math.atan2(b.y - a.y, b.x - a.x);
        beginFright('again', t => {
            blackWant = t < 560 ? 0.45 : 0; frightEyes.clear();
            if (t === 1) caption('Drip. Drip. Look at the floor!', 170);
            const n = Math.min(N, Math.floor((t - 50) / 38)), fade = Phaser.Math.Clamp((620 - t) / 50, 0, 1);
            for (let i = 0; i < n; i++) { const k = i / N * 0.9, s = i % 2 ? 1 : -1, x = a.x + (b.x - a.x) * k - Math.sin(an) * 6 * s, y = a.y + (b.y - a.y) * k + Math.cos(an) * 6 * s; frightEyes.fillStyle(0xa8c4e0, 0.75 * fade).fillEllipse(x, y, 13, 7).fillCircle(x + Math.cos(an) * 8, y + Math.sin(an) * 5, 2.6); }
            if (t > 50 && t <= 50 + N * 38 && (t - 50) % 38 === 0) Sounds.step(0.15 + n * 0.05);
            if (t === 450) { Sounds.breath(); caption('They stop right in front of you...', 150); }
            if (t > 640) againOver();
        });
    } },
    // The line that tells you what to do starts to lie. Nothing else happens
    lie: { ok: () => !!goalText.text, run() {
        const lie = Phaser.Utils.Array.GetRandom(['👁️ Turn around', '👁️ Do not turn around', '👁️ Hide. It remembers you', `👁️ Lose. Like time number ${visit.times}`]);
        falseGoal = { text: goalText.text, lie, t: 420 }; goalText.setText(lie); Sounds.scrape();
    } }
};

// ---- The copy of you ----
let copyS = null;
const copySprite = scene => copyS = copyS || scene.add.sprite(0, 0, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(1.5).setDepth(1304).setTint(0x7a90c8).setVisible(false);
function updateCopy() {
    if (!copy) return;
    const C = copy, s = C.sprite;
    if (talking.on || fright) return;
    if (player.room !== C.room || runOver) { s.setVisible(false); copy = null; return; }
    C.t++;
    const i = Math.min(C.path.length - 1, C.t / 12), a = C.path[Math.floor(i)], b = C.path[Math.min(C.path.length - 1, Math.floor(i) + 1)], u = i % 1, far = Math.hypot(b[0] - a[0], b[1] - a[1]) > 2;
    if (!C.stop) {
        const gx = far ? a[0] : a[0] + (b[0] - a[0]) * u, gy = far ? a[1] : a[1] + (b[1] - a[1]) * u, p = gridToWorld(gx, gy);
        if (Math.abs(p.x - s.x) > 0.05) s.setFlipX(p.x < s.x);
        s.setPosition(p.x, p.y).setFrame(1 + Math.floor(C.t / 9) % 2).setVisible(true).setAlpha(Math.min(0.8, C.t / 60));
        if (C.t % 24 === 0) Sounds.step(0.16);
        if (C.t > 60 && Math.hypot(gx - player.gx, gy - player.gy) < 1.4 || i >= C.path.length - 1 || C.t > 60 * 12) { C.stop = 1; s.setFrame(0).setFlipX(player.sprite.x < s.x); Sounds.dread(); caption('It stopped. It can see you too.', 170); }
        return;
    }
    C.stop++;                                   // it looks at you, its eyes light up, and it fades
    s.setAlpha(0.8 * Phaser.Math.Clamp((190 - C.stop) / 60, 0, 1));
    frightEyes.clear();
    if (C.stop > 40 && C.stop < 180) { const k = s.flipX ? -1 : 1; for (const x of [3, 9]) frightEyes.fillStyle(0xff4a3a, Math.min(1, (180 - C.stop) / 40)).fillCircle(s.x + k * x, s.y - 47, 2.8); }
    if (C.stop > 195) { frightEyes.clear(); s.setVisible(false); copy = null; }
}

// ---- Hooks ----
const againFrights = updateFrights, againReset = resetStory, againEnd = endFright;
updateFrights = scene => { againFrights(scene); updateAgain(scene); };
resetStory = scene => { againStop(); visit = null; againReset(scene); };
// The old frights lose their rhythm as well: you cannot count the seconds
endFright = () => { againEnd(); if (veryScary && visit && visit.times > 0) frightGap = Math.round(frightGap * (0.4 + Math.random() * 2)); };
