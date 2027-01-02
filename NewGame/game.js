// ===========================
// GAME: Phaser config, the scene, the main update loop
// ===========================
// Loaded last (index.html). Top-level let/const here are visible to the
// other files because they only use them inside functions called later.

const GAME_TITLE = 'New Game';          // the game's name (also change <title> in index.html)
let currentRoomKey = 'home';

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 800,
    height: 600,
    backgroundColor: '#2c3e50',
    pixelArt: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: { preload, create, update }
};

function preload() {
    preloadPets(this);
}

function create() {
    const scene = this;
    for (const key of Object.keys(ROOMS)) drawRoom(scene, key);
    createPlayer(scene);
    currentRoomKey = player.room;
    createPets(scene);
    createCoins(scene);
    createPause(scene);
    iconButton(scene, 720, 30, Sounds.muted ? '🔇' : '🔊', b => { Sounds.setMuted(!Sounds.muted); b.setText(Sounds.muted ? '🔇' : '🔊'); });
    scene.add.text(400, 14, 'Click the floor or use the arrow keys to walk. Click the pets!', { fontSize: '13px', color: '#fff', backgroundColor: '#2c3e50aa', padding: { x: 6, y: 3 } })
        .setOrigin(0.5, 0).setScrollFactor(0).setDepth(1500);
    lookAtRoom(scene, currentRoomKey);
    openTitle(scene);
}

function update() {
    if (gamePaused || titleOpen) return;
    updatePlayer(this);
    updatePets();
}

const game = new Phaser.Game(config);
