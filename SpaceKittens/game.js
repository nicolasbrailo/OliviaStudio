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
    growWorld();                                             // big.js
    sizeRooms();                                             // homes.js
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
    createQuests(scene);
    createMoon(scene);
    createSneak(scene);
    createFinger(scene);
    createGlitch(scene);
    createRadios(scene);
    createOnline(scene);
    createBlend(scene);
    createCare(scene);
    createHomes(scene);
    createChores(scene);
    createSame(scene);
    createRather(scene);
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
    if (cutscene && film && film.coast) updateCoaster(this);
    updateOnline(this);
    updateShip(this);
    updateBlend(this);
    updateWish(this);
    updateSame(this);
    updateRather(this);
    if (frozen()) { glitchStops(); return; }
    if (!eaten) updatePlayer(this);
    updateSpell();
    updateGobbled(this);
    updateHunt(this);
    if (!frozen()) updateShop(this);
    if (!frozen()) updateCyber(this);
    if (frozen()) return;
    updateFriend();
    updateQuests(this);
    if (frozen()) return;
    updateMoon(this);
    updateSneak(this);
    updateFinger(this);
    updateGlitch(this);
    updateRadios(this);
    updateKing(this);
    updateGhost(this);
    updateHats(this);
    updateParty(this);
    updateBaby(this);
    updateBirthday(this);
    updateHouse(this);
    updateHomes();
    updateChores(this);
    updateGames();
    followCamera(this);
    updateMiniMap(this);
}

const game = new Phaser.Game(config);
