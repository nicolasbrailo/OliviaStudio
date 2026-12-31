// ===========================
// GAME: Phaser config, the scene, the main update loop
// ===========================
// Loaded last (index.html). Top-level let/const here are visible to the
// other files because they only use them inside functions called later.

const GAME_TITLE = 'BEYOND';    // the owner's choice: "the game is called beyond" (also change <title> in index.html)
let currentRoomKey = 'square';

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 800,
    height: 600,
    backgroundColor: '#000000',
    pixelArt: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: { preload() { this.load.spritesheet('dogGolden', 'assets/Dogs/Golden/Dog.png', { frameWidth: 32, frameHeight: 32 }); }, create, update }
};

function create() {
    const scene = this;
    for (const key of Object.keys(ROOMS)) drawRoom(scene, key);
    createPlayer(scene);
    createMonster(scene);
    createScares(scene);
    createDark(scene);
    createSpotsUI(scene);
    createMummies(scene);
    createDream(scene);
    createFrights(scene);
    createSecrets(scene);
    createCrawler(scene);
    createHints(scene);
    createBonus(scene);
    createPluto(scene);
    createHorror(scene);
    createHaunt(scene);
    createPause(scene);
    createTrophies(scene);
    wearDress(scene);
    iconButton(scene, 720, 30, Sounds.muted ? '🔇' : '🔊', b => { Sounds.setMuted(!Sounds.muted); b.setText(Sounds.muted ? '🔇' : '🔊'); });
    lookAtRoom(scene, currentRoomKey);
    updateHud();
    updatePlayer(scene); updateDark(scene);       // a first dark picture behind the title
    openTitle(scene);
}

function update() {
    if (titleOpen || gamePaused || runOver) return;
    if (!dreamEndT) updatePlayer(this);
    wearSkin(this);
    youSync(this);
    updatePowers(this);
    updateMonster(this);
    if (runOver) return;
    updateSpots(this);
    updateScares(this);
    updateFrights(this);
    updateSecrets();
    updateHints(this);
    updateBonus(this);
    updateHorror();
    updatePluto(this);
    updateTrophies(this);
    updateMummies(this);
    updateSong(this);
    updateDream(this);
    if (runOver) return;
    updateDark(this);
}

const game = new Phaser.Game(config);
