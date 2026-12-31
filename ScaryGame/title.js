// ===========================
// TITLE SCREEN: ▶ Play / ✨ New Game / ⚙️ Options
// ===========================
// While titleOpen the game world is frozen and keys don't move the player.
// New Game asks first ("Sure?"), wipes the save (store.wipeGame keeps the
// settings) and reloads.

let titleOpen = true, titleBits = [];

function openTitle(scene) {
    titleOpen = true;
    closeTitleBits();
    const bg = dimScreen(scene, 5000, 0.9);
    const face = makeFace(scene, 5000).setPosition(400, 330).setAlpha(0.22);
    const t = scene.add.text(400, 110, GAME_TITLE, { fontSize: '48px', color: '#ffd76a', fontStyle: 'bold', stroke: '#000000', strokeThickness: 8 })
        .setOrigin(0.5).setScrollFactor(0).setDepth(5001);
    scene.tweens.add({ targets: t, y: 120, yoyo: true, repeat: -1, duration: 1200, ease: 'Sine.inOut' });
    const credit = scene.add.text(400, 572, 'Music: "Evening of Chaos", "The House of Leaves", "Night Break"\nKevin MacLeod (incompetech.com), licensed under CC BY 4.0: creativecommons.org/licenses/by/4.0', { fontSize: '12px', color: '#a9a2bd', align: 'center' })
        .setOrigin(0.5).setScrollFactor(0).setDepth(5001);           // must stay: the songs are free only with this credit
    const sc = bigButton(scene, 400, 502, scaryLabel(), () => { nextScary(); sc.label.setText(scaryLabel()); }, { w: 300, h: 50, depth: 5001, color: 0x5a2a7a });
    titleBits.push(bg, face, t, credit, sc, skinButton(scene), trophyButton(scene), ...twoButton(scene), dressButton(scene), bossButton(scene),
        bigButton(scene, 400, 225, `▶ Play: Chapter ${bigOf(store.get('chapter', 1))}`, () => { closeTitle(); startChapter(scene, store.get('chapter', 1)); }, { depth: 5001, w: 300, color: 0x7a2432 }),
        bigButton(scene, 400, 292, '📖 Chapters', () => openChapters(scene), { depth: 5001, w: 300, color: 0x2f6a5a }),
        bigButton(scene, 400, 359, '✨ New Game', () => confirmNewGame(scene), { w: 300, depth: 5001, color: 0x3a4a6a }),
        bigButton(scene, 400, 426, '⚙️ Options', () => openOptions(scene, 5100, () => sc.label.setText(scaryLabel())), { w: 300, depth: 5001, color: 0x4a3a66 }));
}

function closeTitleBits() { titleBits.forEach(b => b.destroy()); titleBits = []; }
function closeTitle() { claimSound(); closeTitleBits(); titleOpen = false; }

function confirmNewGame(scene) {
    const bits = [];
    const close = () => bits.forEach(b => b.destroy());
    bits.push(dimScreen(scene, 5200, 0.6),
        scene.add.text(400, 230, 'Start again from the beginning?', { fontSize: '26px', color: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(5201),
        bigButton(scene, 300, 320, '✔ Yes', () => { store.wipeGame(); location.reload(); }, { depth: 5201, w: 160 }),
        bigButton(scene, 500, 320, '✖ No', close, { depth: 5201, w: 160, color: 0xc0566a }));
}

// Options (used by the title and the pause menu): sound, music, full screen, jump scares
function openOptions(scene, depth, closed = () => {}) {
    const bits = [];
    const close = () => { bits.forEach(b => b.destroy()); closed(); };
    const soundLabel = () => Sounds.muted ? '🔇 Sound: Off' : '🔊 Sound: On';
    const musicLabel = () => music.on ? '🎵 Music: On' : '🎵 Music: Off';
    bits.push(dimScreen(scene, depth, 0.75));
    const s = bigButton(scene, 400, 125, soundLabel(), () => { Sounds.setMuted(!Sounds.muted); s.label.setText(soundLabel()); }, { depth: depth + 1, w: 280 });
    const m = bigButton(scene, 400, 197, musicLabel(), () => { setMusic(!music.on); m.label.setText(musicLabel()); }, { depth: depth + 1, w: 280 });
    const f = bigButton(scene, 400, 269, '⛶ Full screen', () => scene.scale.toggleFullscreen(), { depth: depth + 1, w: 280, color: 0x4a90d9 });
    const jumpLabel = () => jumpScaresOn ? '👻 Jump scares: On' : '🙂 Jump scares: Off';
    const j = bigButton(scene, 400, 341, jumpLabel(), () => { jumpScaresOn = !jumpScaresOn; store.set('jumpScares', jumpScaresOn); j.label.setText(jumpLabel()); }, { depth: depth + 1, w: 280, color: 0x7a2432 });
    const v = bigButton(scene, 400, 413, scaryLabel(), () => { nextScary(); v.label.setText(scaryLabel()); }, { depth: depth + 1, w: 280, color: 0x5a2a7a });
    bits.push(s, m, f, j, v, bigButton(scene, 400, 500, '⬅ Back', close, { depth: depth + 1, w: 280, color: 0x6a6a78 }));
}
