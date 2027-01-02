// ===========================
// TITLE SCREEN: ▶ Play / ✨ New Game / 🎨 My kitten / 🌐 Friends / ⚙️ Options
// ===========================
// While titleOpen the game world is frozen and keys don't move the player.
// New Game asks first ("Sure?"), wipes the save (store.wipeGame keeps the
// settings) and reloads.

let titleOpen = true, titleBits = [];

function openTitle(scene) {
    titleOpen = true;
    closeTitleBits();
    const bg = dimScreen(scene, 5000, 0.85);
    const t = scene.add.text(400, 120, GAME_TITLE, { fontSize: '48px', color: '#ffe066', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 8 })
        .setOrigin(0.5).setScrollFactor(0).setDepth(5001);
    scene.tweens.add({ targets: t, y: 130, yoyo: true, repeat: -1, duration: 1200, ease: 'Sine.inOut' });
    titleBits.push(bg, t,
        bigButton(scene, 400, 260, '▶ Play', () => closeTitle(), { depth: 5001 }),
        bigButton(scene, 400, 328, '✨ New Game', () => confirmNewGame(scene), { depth: 5001, color: 0x4a90d9 }),
        bigButton(scene, 400, 396, '🎨 My kitten', () => openDesign(scene), { depth: 5001, color: 0xe0609f }),
        bigButton(scene, 400, 464, '🌐 Friends', () => openFriends(scene, 5100), { depth: 5001, color: 0x2f7fd0 }),
        bigButton(scene, 400, 532, '⚙️ Options', () => openOptions(scene, 5100), { depth: 5001, color: 0x8a6ad6 }));
}

function closeTitleBits() { titleBits.forEach(b => b.destroy()); titleBits = []; }
function closeTitle() {
    closeTitleBits();
    titleOpen = false;
    // a new game: make your kitten, then crash
    const scene = player.sprite.scene;
    if (!store.get('crashed', false)) {
        if (isGuest() && store.get('kitten', null)) { crashFilm(scene); return; }       // joining a friend: quickly
        titleOpen = true; openDesign(scene, () => { titleOpen = false; crashFilm(scene); });
    }
}

function confirmNewGame(scene) {
    const bits = [];
    const close = () => bits.forEach(b => b.destroy());
    bits.push(dimScreen(scene, 5200, 0.6),
        scene.add.text(400, 230, 'Start again from the beginning?', { fontSize: '26px', color: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(5201),
        bigButton(scene, 300, 320, '✔ Yes', () => choosePlanet(scene, 5400), { depth: 5201, w: 160 }),
        bigButton(scene, 500, 320, '✖ No', close, { depth: 5201, w: 160, color: 0xc0566a }));
}

// Options (used by the title and the pause menu): sound, full screen
function openOptions(scene, depth) {
    const bits = [];
    const close = () => bits.forEach(b => b.destroy());
    const soundLabel = () => Sounds.muted ? '🔇 Sound: Off' : '🔊 Sound: On';
    bits.push(dimScreen(scene, depth, 0.75));
    const s = bigButton(scene, 400, 200, soundLabel(), () => { Sounds.setMuted(!Sounds.muted); s.label.setText(soundLabel()); }, { depth: depth + 1, w: 280 });
    const f = bigButton(scene, 400, 290, '⛶ Full screen', () => scene.scale.toggleFullscreen(), { depth: depth + 1, w: 280, color: 0x4a90d9 });
    bits.push(s, f, bigButton(scene, 400, 400, '⬅ Back', close, { depth: depth + 1, w: 280, color: 0x6a6a78 }));
}
