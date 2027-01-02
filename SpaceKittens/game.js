// ===========================
// GAME: Phaser config, the scene, the main update loop
// ===========================
// Loaded last (index.html). Top-level let/const here are visible to the
// other files because they only use them inside functions called later.

const GAME_TITLE = 'Space Crash';       // the game's name (also change <title> in index.html)
let currentRoomKey = 'crash';

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 800,
    height: 600,
    backgroundColor: '#0b0a1f',
    pixelArt: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: { preload, create, update }
};

function preload() {
    // everything is drawn in code: nothing to load yet
}

function create() {
    const scene = this;
    drawBackdrops(scene);
    for (const key of Object.keys(ROOMS)) drawRoom(scene, key);
    createPlayer(scene);
    currentRoomKey = player.room;
    createHunt(scene);
    createShop(scene);
    createCyber(scene);
    createKing(scene);
    createGhost(scene);
    createHats(scene);
    createHouse(scene);
    createGames(scene);
    createPhotos(scene);
    createBaby(scene);
    showGoal();
    createPause(scene);
    iconButton(scene, 720, 30, Sounds.muted ? '🔇' : '🔊', b => { Sounds.setMuted(!Sounds.muted); b.setText(Sounds.muted ? '🔇' : '🔊'); });
    lookAtRoom(scene, currentRoomKey);
    if (player.room === 'home') showAgain(scene);
    openTitle(scene);
}

function update() {
    if (cutscene && film && film.fly) updateFlight(this);
    if (cutscene && film && film.race) updateRace(this);
    if (frozen()) return;
    if (!eaten) updatePlayer(this);
    updateHunt(this);
    if (!frozen()) updateShop(this);
    if (!frozen()) updateCyber(this);
    if (frozen()) return;
    updateFriend();
    updateKing(this);
    updateGhost(this);
    updateHats(this);
    updateParty(this);
    updateBaby(this);
    updateHouse(this);
    updateGames();
}

const game = new Phaser.Game(config);
