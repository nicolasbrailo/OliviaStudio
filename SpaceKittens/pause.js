// ===========================
// PAUSE: Esc or the ⏸ button → ▶ Resume / ⚙️ Options / 🌐 Friends / 🏠 Title
// ===========================
// gamePaused stops game.js update (the scene keeps rendering so menus work).
// Esc closes other open things first (keep that rule as menus get added).

let gamePaused = false, pauseBits = [];

function createPause(scene) {
    iconButton(scene, 770, 30, '⏸', () => togglePause(scene));
    window.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || titleOpen) return;
        togglePause(scene);
    }, true);
}

function togglePause(scene) {
    if (titleOpen || cutscene || menuOpen || blend) return;
    if (gamePaused) { pauseBits.forEach(b => b.destroy()); pauseBits = []; gamePaused = false; scene.tweens.resumeAll(); return; }
    gamePaused = true;
    scene.tweens.pauseAll();
    pauseBits.push(dimScreen(scene, 4000, 0.7),
        scene.add.text(400, 130, '⏸ Paused', { fontSize: '40px', color: '#fff', fontStyle: 'bold' }).setOrigin(0.5).setScrollFactor(0).setDepth(4001),
        bigButton(scene, 400, 230, '▶ Resume', () => togglePause(scene), { depth: 4001 }),
        bigButton(scene, 400, 305, '⚙️ Options', () => openOptions(scene, 4100), { depth: 4001, color: 0x8a6ad6 }),
        bigButton(scene, 400, 380, '🌐 Friends', () => openFriends(scene, 4100), { depth: 4001, color: 0x2f7fd0 }),
        bigButton(scene, 400, 455, '🏠 Title', () => location.reload(), { depth: 4001, color: 0x6a6a78 }));
}
