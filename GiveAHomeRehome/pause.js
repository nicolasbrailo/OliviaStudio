// ===========================
// ESC: PAUSE MENU
// ===========================
// Owner asked: "when you press Esc it pauses the game and shows buttons:
// Leave, Options (languages: everyone talks like that) and Servers to play
// online with other people". Esc (when no other panel is open: they still
// close with Esc first) freezes the game (`gamePaused`: game.js update
// returns early; timers, tweens and animations pause) and shows ▶ Resume,
// ⚙️ Options (sound, camera, 🌍 language), 🌐 Servers (online.js), 🚪 Leave
// (back to the title screen). Esc again resumes.

let gamePaused = false, pauseObjs = [], pauseScene = null;

function pauseBlocked() {
    const open = v => typeof v !== 'undefined' && v;
    return open(keeperEditor) || open(typeBox) || open(keypad) || open(calPanel) || open(kittenNaming) || open(titleOpen) || open(wardrobePanel) ||
        open(phone) || open(placePanel) || open(drivePanel) || open(itemCardObjs) || open(fridgePanel) || open(decorPanel) || open(packPanel) ||
        open(catMenu) || open(adoptPanel) || open(cabinetPanel) || open(cafePanel) || open(buyPanel) || open(givePanel) || open(typeof babyNaming !== 'undefined' && babyNaming) || open(roomTransitioning);
}

function createPause(scene) {
    pauseScene = scene;
    window.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || e.repeat) return;
        if (keeperEditor) return;              // the designer (story.js may have frozen the game for it)
        if (gamePaused) { e.preventDefault(); e.stopImmediatePropagation(); resumeGame(); return; }
        if (pauseBlocked()) return;            // let that panel close itself
        e.preventDefault();
        pauseGame();
    }, true);
    // A ⏸ button too (bottom right, left of the camera)
    const b = scene.add.text(300, 590, '⏸', { fontSize: '22px', backgroundColor: '#2c3e50cc', padding: { x: 6, y: 4 } })
        .setOrigin(1, 1).setScrollFactor(0).setDepth(1001).setInteractive({ useHandCursor: true });
    b.on('pointerdown', () => { if (!gamePaused && !pauseBlocked()) pauseGame(); });
    pauseScene.pauseButton = b;
}

// Freeze everything without the menu (story.js: while you design who she bumped into)
function freezeGame(on) {
    const scene = pauseScene;
    gamePaused = on;
    scene.time.paused = on;
    if (on) { scene.tweens.pauseAll(); scene.anims.pauseAll(); } else { scene.tweens.resumeAll(); scene.anims.resumeAll(); }
}

function pauseGame() {
    const scene = pauseScene;
    gamePaused = true;
    scene.time.paused = true;
    scene.tweens.pauseAll();
    scene.anims.pauseAll();
    showPauseMenu();
}

function resumeGame() {
    const scene = pauseScene;
    pauseClear();
    gamePaused = false;
    scene.time.paused = false;
    scene.tweens.resumeAll();
    scene.anims.resumeAll();
}

function pauseClear() { pauseObjs.forEach(o => o.destroy()); pauseObjs = []; }
function pAdd(o, d = 5101) { pauseObjs.push(o.setScrollFactor(0).setDepth(d)); return o; }
function pauseBackdrop() {
    const scene = pauseScene;
    const bg = pAdd(scene.add.rectangle(400, 300, 800, 600, 0x10182a, 0.78).setInteractive(), 5100);
    bg.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); });
}
function pButton(x, y, label, colour, onClick, w = 260) {
    const scene = pauseScene;
    const b = pAdd(scene.add.text(x, y, label, { fontSize: '17px', color: '#ffffff', backgroundColor: colour, padding: { x: 10, y: 8 }, fixedWidth: w, align: 'center', fontStyle: 'bold' })
        .setOrigin(0.5).setInteractive({ useHandCursor: true }), 5103);
    b.on('pointerover', () => b.setScale(1.05));
    b.on('pointerout', () => b.setScale(1));
    b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); onClick(); });
    return b;
}

function showPauseMenu() {
    const scene = pauseScene;
    pauseClear();
    pauseBackdrop();
    pAdd(scene.add.text(400, 130, '⏸ Paused', { fontSize: '38px', color: '#ffe8a8', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 6 }).setOrigin(0.5), 5102);
    pAdd(scene.add.text(400, 172, 'Press Esc to carry on', { fontSize: '12px', color: '#c8d4e4' }).setOrigin(0.5), 5102);
    pButton(400, 235, '▶  Resume', '#3a9a5acc', () => resumeGame());
    pButton(400, 290, '⚙️  Options', '#3a5a8acc', () => showPauseOptions());
    pButton(400, 345, '🌐  Servers', '#3a7ad8cc', () => showPauseServers());
    pButton(400, 400, '🚪  Leave', '#d8443acc', () => {
        try { if (typeof savePhone === 'function') savePhone(); if (typeof saveCalendar === 'function') saveCalendar(); if (typeof saveStory === 'function') saveStory(); } catch (e) { /* ignore */ }
        if (online && online.on) leaveOnline(true);
        location.reload();          // back to the title screen
    });
}

function showPauseOptions() {
    const scene = pauseScene, kn = keeperDesign ? keeperDesign.name : 'Stella';
    pauseClear();
    pauseBackdrop();
    pAdd(scene.add.text(400, 70, '⚙️ Options', { fontSize: '28px', color: '#ffe8a8', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 5 }).setOrigin(0.5), 5102);
    pButton(400, 125, `🔊 Sound: ${CatSounds.muted ? 'Off' : 'On'}`, '#3a5a8acc', () => {
        CatSounds.unlock(); CatSounds.setMuted(!CatSounds.muted);
        if (soundButton) soundButton.setText(CatSounds.muted ? '🔇' : '🔊');
        showPauseOptions();
    }, 300);
    pButton(400, 170, `🎸 Music: ${music.on ? 'On' : 'Off'}`, '#3a5a8acc', () => { setMusic(!music.on); showPauseOptions(); }, 300);
    pButton(400, 215, `🎥 Camera: ${eyesOn ? kn + '\'s eyes' : 'Room view'}`, '#3a5a8acc', () => { if (eyesButton) setEyes(scene, !eyesOn, true); showPauseOptions(); }, 300);
    drawLanguagePicker(scene, pAdd, 400, 260, () => showPauseOptions());
    pButton(400, 545, '⬅  Back', '#6a6a78', () => showPauseMenu(), 160);
}

// 🌍 Language buttons (also used by the title screen's options)
function drawLanguagePicker(scene, add, x, y, after) {
    add(scene.add.text(x, y, '🌍 Language: everyone talks in it', { fontSize: '14px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5), 5103);
    const cur = LANGS.find(l => l[0] === lang) || LANGS[0];
    add(scene.add.text(x, y + 22, `${cur[1]} ${cur[2]} — Hello! How are you? I love the animals!`, { fontSize: '11px', color: '#c8f0d8' }).setOrigin(0.5), 5103);
    LANGS.forEach(([code, flag, name], i) => {
        const bx = x - 160 + (i % 3) * 160, by = y + 64 + Math.floor(i / 3) * 52;
        const on = code === lang;
        const b = add(scene.add.text(bx, by, `${flag} ${name}`, { fontSize: '15px', color: on ? '#2e2b27' : '#ffffff', backgroundColor: on ? '#ffe8a8' : '#5a3a8acc', padding: { x: 8, y: 7 }, fixedWidth: 140, align: 'center', fontStyle: 'bold' })
            .setOrigin(0.5).setInteractive({ useHandCursor: true }), 5103);
        b.on('pointerdown', (p, lx, ly, e) => {
            if (e) e.stopPropagation();
            setLang(code);
            if (keeper && keeper.sprite.visible && !keeper.asleep) keeperSay('Hello! I love this language! 😊', 140);
            if (after) after();
        });
    });
}

function showPauseServers() {
    const scene = pauseScene;
    pauseClear();
    pauseBackdrop();
    drawServersPanel(scene, o => pAdd(o, 5103), 400, 120, 440, () => showPauseServers());
    pButton(400, 545, '⬅  Back', '#6a6a78', () => showPauseMenu(), 160);
}
