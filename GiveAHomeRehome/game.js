// ===========================
// GAME CONFIGURATION
// ===========================

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    backgroundColor: '#8B9DC3',
    // Shrink/grow the 800x600 game to fit the browser window, so the top
    // bar (menu, clock, room buttons) is never cut off in a small window
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    // Load images via <img> tags instead of XHR+blob. Firefox blocks XHR on
    // file:// URLs, which left every sprite sheet missing when the game was
    // opened directly from disk.
    loader: {
        imageLoadType: 'HTMLImageElement'
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

const game = new Phaser.Game(config);

// ===========================
// GAME VARIABLES
// ===========================

let cats = [];
let foodItems = [];
let beds = [];
let carpets = [];
let litterBoxes = [];
let catTrees = []; // cat tree tower and scratching post (cattree.js)

// Wand toy with a bell (dragged from the menu, see ui.js). While it's waved
// in a room, one cat at a time comes over, bats it a few times and leaves.
const wandToy = {
    active: false,   // being held in the game
    x: 0, y: 0,      // world position of the bell
    sprite: null,    // the dragged toy picture (screen space)
    cat: null,       // cat currently playing with it
    nextPickAt: 0,   // time (ms) when another cat may come over

    // Floor point (fractional grid) under the bell, where a cat stands to bat it
    groundGrid() {
        const sx = this.x, sy = this.y + 10;
        return {
            x: (sx / (ISO.TILE_WIDTH / 2) + sy / (ISO.TILE_HEIGHT / 2)) / 2,
            y: (sy / (ISO.TILE_HEIGHT / 2) - sx / (ISO.TILE_WIDTH / 2)) / 2
        };
    },

    room() {
        const g = this.groundGrid();
        return roomAt(Math.floor(g.x), Math.floor(g.y));
    },

    // A cat batted the bell: it swings and jingles
    hit() {
        CatSounds.bell(1);
        if (this.sprite) {
            gameScene.tweens.killTweensOf(this.sprite);
            this.sprite.setAngle(0);
            gameScene.tweens.add({ targets: this.sprite, angle: { from: 35, to: 0 }, duration: 450, ease: 'Elastic.easeOut' });
        }
        const note = gameScene.add.text(this.x + 10, this.y - 6, '♪', {
            fontSize: '16px', color: '#ffd84d', stroke: '#6b4f00', strokeThickness: 2
        });
        note.setOrigin(0.5);
        note.setDepth(1450);
        gameScene.tweens.add({ targets: note, y: note.y - 26, x: note.x + 8, alpha: 0, duration: 700, onComplete: () => note.destroy() });
    },

    // Called every frame: send the nearest free cat over to play
    update() {
        if (!this.active || this.cat || gameScene.time.now < this.nextPickAt) return;
        const room = this.room();
        if (!room) return;
        const g = this.groundGrid();
        const candidates = cats.filter(c => c.room === room.key && c.toyCooldown === 0 && c.isFree());
        if (candidates.length === 0) return;
        candidates.sort((a, b) => Math.hypot(a.gridX - g.x, a.gridY - g.y) - Math.hypot(b.gridX - g.x, b.gridY - g.y));
        this.cat = candidates[0];
        this.cat.startToyPlay();
    }
};
let roomTiles = [];
let vomitSplatters = [];
let gameScene = null;
let foodMenu = [];
let bedMenu = [];
let draggedItemSprite = null;
let draggedItemType = null;
let draggedItemFrame = null;
let cursors = null;
let isCameraDragging = false;
let cameraDragStart = null;
let lastCameraPosition = null;
const ROOM_WIDTH = 16;  // playroom size
const ROOM_HEIGHT = 12;

// The rooms share one grid but are drawn far apart; cats move between them by
// walking onto the mat of a link (a door or a cat flap). `links` maps the room
// a link leads to onto the tile of its mat; `wall` is the wall it is in.
// The playroom is the hub: dining <-> playroom <-> garden.
// Food goes in the dining room, beds in the playroom, garden toys outside.
const ROOMS = {
    play: {
        key: 'play', title: 'Cozy Cat Playroom',
        x0: 0, y0: 0, w: ROOM_WIDTH, h: ROOM_HEIGHT,
        links: {
            dining: { x: 8, y: 1, kind: 'door', wall: 'back', label: '🍽️ Dining' },
            garden: { x: 0, y: 8, kind: 'flap', wall: 'left', label: '🌳 Garden' },
            bunny: { x: 11, y: 1, kind: 'door', wall: 'back', label: '🐰 Bunnies' },
            dogPlay: { x: 0, y: 4, kind: 'door', wall: 'left', label: '🐶 Dogs' },
            smallPlay: { x: 4, y: 1, kind: 'door', wall: 'back', label: '🐹 Small Pets' },
            keeperHome: { x: 1, y: 1, kind: 'door', wall: 'back', label: '🪜 Upstairs' },
            reception: { x: 0, y: 6, kind: 'door', wall: 'left', label: '🛎️ Reception' }
        },
        floorColors: [0xD4C4B0],
        wallColors: { back: 0x8B7355, left: 0xA0826D }
    },
    dining: {
        key: 'dining', title: 'Dining Room',
        x0: 36, y0: 0, w: 10, h: 8,
        links: {
            play: { x: 36 + 5, y: 1, kind: 'door', wall: 'back', label: '🏠 Playroom' },
            // Locked: opened with the keypad beside it (aquarium.js)
            aquarium: { x: 36, y: 4, kind: 'door', wall: 'left', label: '🐠 Aquarium' }
        },
        floorColors: [0xEDE6D6, 0xC9D6DF], // checkered kitchen tiles
        wallColors: { back: 0x7E9C8A, left: 0x93B09E }
    },
    garden: {
        key: 'garden', title: 'Back Garden', outdoor: true,
        x0: 60, y0: 0, w: 14, h: 10,
        links: {
            play: { x: 60, y: 5, kind: 'flap', wall: 'left', label: '🏠 Inside' },
            barn: { x: 60 + 9, y: 1, kind: 'door', wall: 'back', label: '🐄 Barn' }, // gate in the fence
            street: { x: 60 + 5, y: 1, kind: 'door', wall: 'back', label: '🏙️ Town' }  // gate to the street (town.js)
        },
        floorColors: [0x8cc063, 0x84b95c], // lawn
        wallColors: { back: 0xb5834f, left: 0xb0705a } // fence, house bricks
    },
    // ---- The bunnies' own rooms (bunny.js); cats never come in, bunnies
    // never leave them. Their playroom has a door to the cats' playroom.
    bunny: {
        key: 'bunny', title: 'Bunny Playroom', area: 'bunnies',
        x0: 100, y0: 0, w: 12, h: 9,
        links: {
            play: { x: 100 + 8, y: 1, kind: 'door', wall: 'back', label: '🐱 Cats' },
            bunnyDining: { x: 100 + 4, y: 1, kind: 'door', wall: 'back', label: '🥕 Dining' },
            bunnyGarden: { x: 100, y: 3, kind: 'flap', wall: 'left', label: '🌳 Garden' }
        },
        floorColors: [0xEADBB5, 0xE2D1A6], // straw-coloured boards
        wallColors: { back: 0xB9A5CF, left: 0xCDBDE0 } // soft lavender
    },
    bunnyDining: {
        key: 'bunnyDining', title: 'Bunny Dining Room', area: 'bunnies',
        x0: 132, y0: 0, w: 9, h: 7,
        links: {
            bunny: { x: 132 + 4, y: 1, kind: 'door', wall: 'back', label: '🏠 Playroom' }
        },
        floorColors: [0xF3E6D8, 0xDCEBD5], // pale peach / mint tiles
        wallColors: { back: 0xE8B98F, left: 0xF0CCA8 } // carrot-ish peach
    },
    bunnyGarden: {
        key: 'bunnyGarden', title: 'Bunny Garden', area: 'bunnies', outdoor: true,
        x0: 160, y0: 0, w: 12, h: 9,
        links: {
            bunny: { x: 160, y: 4, kind: 'flap', wall: 'left', label: '🏠 Inside' }
        },
        floorColors: [0x93c66a, 0x8abf62],
        wallColors: { back: 0xc9a06a, left: 0xb0705a }
    },
    // ---- The dogs' own rooms (dog.js), like the bunnies': only dogs live
    // here and dogs never leave them. A door in the cats' playroom leads in.
    dogPlay: {
        key: 'dogPlay', title: 'Dog Playroom', area: 'dogs',
        x0: 200, y0: 0, w: 13, h: 10,
        links: {
            play: { x: 200 + 9, y: 1, kind: 'door', wall: 'back', label: '🐱 Cats' },
            dogDining: { x: 200 + 4, y: 1, kind: 'door', wall: 'back', label: '🍖 Dining' },
            dogGarden: { x: 200, y: 5, kind: 'door', wall: 'left', label: '🌳 Garden' }
        },
        floorColors: [0xC9A27A, 0xC19870], // warm wooden boards
        wallColors: { back: 0x7F9BB3, left: 0x93AEC4 } // denim blue
    },
    dogDining: {
        key: 'dogDining', title: 'Dog Dining Room', area: 'dogs',
        x0: 236, y0: 0, w: 9, h: 7,
        links: {
            dogPlay: { x: 236 + 4, y: 1, kind: 'door', wall: 'back', label: '🏠 Playroom' }
        },
        floorColors: [0xE9E4DA, 0xD6DCE4],
        wallColors: { back: 0xC98B6B, left: 0xD9A285 } // terracotta
    },
    dogGarden: {
        key: 'dogGarden', title: 'Dog Garden', area: 'dogs', outdoor: true,
        x0: 266, y0: 0, w: 13, h: 10,
        links: {
            dogPlay: { x: 266, y: 5, kind: 'door', wall: 'left', label: '🏠 Inside' }
        },
        floorColors: [0x8cc063, 0x84b95c],
        wallColors: { back: 0xb5834f, left: 0xb0705a }
    },
    // ---- Hamster, gerbils and mice (smallpets.js), like the bunnies and dogs
    smallPlay: {
        key: 'smallPlay', title: 'Small Pets Playroom', area: 'small',
        x0: 300, y0: 0, w: 12, h: 9,
        links: {
            play: { x: 300 + 8, y: 1, kind: 'door', wall: 'back', label: '🐱 Cats' },
            smallDining: { x: 300 + 4, y: 1, kind: 'door', wall: 'back', label: '🍽️ Dining' },
            smallGarden: { x: 300, y: 4, kind: 'door', wall: 'left', label: '🌳 Garden' },
            reptiles: { x: 300, y: 7, kind: 'door', wall: 'left', label: '🐍 Reptiles' }
        },
        floorColors: [0xEFE3C2, 0xE8D9B2], // soft paper bedding
        wallColors: { back: 0xA9C98F, left: 0xBCD8A3 } // fresh green
    },
    smallDining: {
        key: 'smallDining', title: 'Small Pets Dining Room', area: 'small',
        x0: 332, y0: 0, w: 9, h: 7,
        links: {
            smallPlay: { x: 332 + 4, y: 1, kind: 'door', wall: 'back', label: '🏠 Playroom' }
        },
        floorColors: [0xF6EEDC, 0xEFE2C8],
        wallColors: { back: 0xE8C76A, left: 0xF0D68A } // sunny yellow
    },
    smallGarden: {
        key: 'smallGarden', title: 'Small Pets Garden', area: 'small', outdoor: true,
        x0: 361, y0: 0, w: 12, h: 9,
        links: {
            smallPlay: { x: 361, y: 4, kind: 'door', wall: 'left', label: '🏠 Inside' }
        },
        floorColors: [0x93c66a, 0x8abf62],
        wallColors: { back: 0xc9a06a, left: 0xb0705a }
    },
    // ---- The farm (farm.js): barn + paddock, through the gate in the cats' garden
    barn: {
        key: 'barn', title: 'Barn', area: 'farm',
        x0: 440, y0: 0, w: 14, h: 10,
        links: {
            garden: { x: 440 + 11, y: 1, kind: 'door', wall: 'back', label: '🐱 Cats' },
            paddock: { x: 440, y: 5, kind: 'door', wall: 'left', label: '🌾 Paddock' }
        },
        floorColors: [0xB08A5A, 0xA8824F], // old boards
        wallColors: { back: 0xA8392C, left: 0xB84A3C } // barn red
    },
    paddock: {
        key: 'paddock', title: 'Paddock', area: 'farm', outdoor: true,
        x0: 476, y0: 0, w: 14, h: 10,
        links: {
            barn: { x: 476, y: 5, kind: 'door', wall: 'left', label: '🐄 Barn' }
        },
        floorColors: [0x8cc063, 0x84b95c],
        wallColors: { back: 0xb5834f, left: 0xA8392C }
    },
    // ---- Snakes, turtles, frogs and a tarantula (reptiles.js), through a door
    // in the small pets' playroom
    reptiles: {
        key: 'reptiles', title: 'Reptile House', area: 'reptiles',
        x0: 520, y0: 0, w: 12, h: 9,
        links: {
            smallPlay: { x: 520, y: 4, kind: 'door', wall: 'left', label: '🐹 Small Pets' }
        },
        floorColors: [0x8a7a64, 0x80705a], // stone
        wallColors: { back: 0x7a5a3e, left: 0x8a6a4a } // warm sandstone
    },
    // ---- The corner shop (shop.js), through a gate in the cats' garden fence
    shop: {
        key: 'shop', title: 'Corner Shop', area: 'shop',
        x0: 600, y0: 0, w: 12, h: 9,
        links: {
            street: { x: 600, y: 2, kind: 'door', wall: 'left', label: '🏙️ Street' }
        },
        floorColors: [0xE8E4DC, 0xD8D4CC],
        wallColors: { back: 0x8AB8D8, left: 0xA0C8E0 } // fresh shop blue
    },
    // ---- Style & Co. clothes shop (shopping.js), off the High Street
    clothesShop: {
        key: 'clothesShop', title: 'Style & Co. Clothes', area: 'shop',
        x0: 1100, y0: 0, w: 12, h: 9,
        links: { street: { x: 1100, y: 4, kind: 'door', wall: 'left', label: '🏙️ Street' } },
        floorColors: [0xf4ece4, 0xece2d8], wallColors: { back: 0xf2c8d8, left: 0xf8d8e4 }
    },
    // ---- Wedding Garden (wedding.js), off the park; open once you're engaged
    wedding: {
        key: 'wedding', title: 'Wedding Garden', area: 'town', outdoor: true,
        x0: 1310, y0: 0, w: 14, h: 12,
        links: { park: { x: 1310, y: 6, kind: 'door', wall: 'left', label: '🌳 Park' } },
        floorColors: [0x8ac86a, 0x82c062], wallColors: { back: 0x4a8a3a, left: 0x4a8a3a }
    },
    // ---- Hospital (jobs.js), off the park
    hospital: {
        key: 'hospital', title: 'Town Hospital', area: 'services',
        x0: 1280, y0: 0, w: 13, h: 9,
        links: { park: { x: 1280, y: 4, kind: 'door', wall: 'left', label: '🌳 Park' } },
        floorColors: [0xeef4f6, 0xe2ecf0], wallColors: { back: 0xd8eef0, left: 0xe4f4f6 }
    },
    // ---- Fire station (jobs.js), off the park
    fireStation: {
        key: 'fireStation', title: 'Fire Station', area: 'services',
        x0: 1250, y0: 0, w: 12, h: 9,
        links: { park: { x: 1250, y: 4, kind: 'door', wall: 'left', label: '🌳 Park' } },
        floorColors: [0xc8c4bc, 0xb8b4ac], wallColors: { back: 0xe8dcd0, left: 0xf0e6dc }
    },
    // ---- Police station (jobs.js), off the High Street where the bakery was
    police: {
        key: 'police', title: 'Police Station', area: 'services',
        x0: 1220, y0: 0, w: 12, h: 9,
        links: { street: { x: 1220, y: 4, kind: 'door', wall: 'left', label: '🏙️ Street' } },
        floorColors: [0xd8dce4, 0xc8ccd8], wallColors: { back: 0xe8ecf4, left: 0xf0f2f8 }
    },
    // ---- Post office (places.js), off the High Street; Elly's office off the reception
    postOffice: {
        key: 'postOffice', title: 'Post Office', area: 'shop',
        x0: 1130, y0: 0, w: 10, h: 8,
        links: { street: { x: 1130, y: 3, kind: 'door', wall: 'left', label: '🏙️ Street' } },
        floorColors: [0xe8e4dc, 0xdcd8d0], wallColors: { back: 0xf2e6c8, left: 0xf8eed8 }
    },
    ellyOffice: {
        key: 'ellyOffice', title: "Elly's Office", area: 'centre',
        x0: 1160, y0: 0, w: 8, h: 7,
        links: { reception: { x: 1160, y: 3, kind: 'door', wall: 'left', label: '🛎️ Reception' } },
        floorColors: [0xfce8f0, 0xf4dce8], wallColors: { back: 0xf8c8dc, left: 0xfcd8e8 }
    },
    // ---- The town outside (town.js): street, park, airport
    street: {
        key: 'street', title: 'High Street', area: 'town', outdoor: true, town: true,
        x0: 640, y0: 0, w: 16, h: 10, floorAt: (x, y) => streetFloor(x, y),
        links: {
            garden: { x: 640, y: 1, kind: 'door', wall: 'left', label: '🌳 Garden gate' },
            reception: { x: 640 + 7, y: 1, kind: 'door', wall: 'back', label: '🐾 Adoption Centre' },
            shop: { x: 640 + 3, y: 1, kind: 'door', wall: 'back', label: '🛒 Shop' },
            park: { x: 640 + 12, y: 1, kind: 'door', wall: 'back', label: '🌳 Park' },
            airport: { x: 640, y: 8, kind: 'door', wall: 'left', label: '✈️ Airport' },
            clothesShop: { x: 640 + 9, y: 1, kind: 'door', wall: 'back', label: '👗 Clothes Shop' },
            postOffice: { x: 640 + 14, y: 1, kind: 'door', wall: 'back', label: '📮 Post Office' },
            police: { x: 640 + 1, y: 1, kind: 'door', wall: 'back', label: '🚓 Police' },
            cinema: { x: 640 + 11, y: 1, kind: 'door', wall: 'back', label: '🎬 Cinema' }
        },
        floorColors: [0xb8b3a9], wallColors: { back: 0xb0644a, left: 0xb0644a }
    },
    park: {
        key: 'park', title: 'The Park', area: 'town', outdoor: true, town: true,
        x0: 690, y0: 0, w: 16, h: 13, floorAt: (x, y) => parkFloor(x, y),
        links: { street: { x: 690, y: 6, kind: 'door', wall: 'left', label: '🏙️ Street' },
            beach: { x: 690 + 3, y: 1, kind: 'door', wall: 'back', label: '🏖️ Beach' },
            fireStation: { x: 690 + 10, y: 1, kind: 'door', wall: 'back', label: '🚒 Fire Station' },
            hospital: { x: 690 + 14, y: 1, kind: 'door', wall: 'back', label: '🏥 Hospital' },
            wedding: { x: 690, y: 10, kind: 'door', wall: 'left', label: '💒 Wedding Garden' },
            abroadSchool: { x: 690, y: 2.5, kind: 'door', wall: 'left', label: '🏫 School' } },
        floorColors: [0x7cb85a], wallColors: { back: 0x3e7a32, left: 0x3e7a32 }
    },
    airport: {
        key: 'airport', title: 'Airport', area: 'town', outdoor: true, town: true,
        x0: 740, y0: 0, w: 22, h: 14, floorAt: (x, y) => airportFloor(x, y),
        links: { street: { x: 740, y: 2, kind: 'door', wall: 'left', label: '🏙️ Street' },
            holiday: { x: 740, y: 9, kind: 'door', wall: 'left', label: '🧳 Holiday flights' },
            world: { x: 740, y: 5, kind: 'door', wall: 'left', label: '🌍 World flights' },
            hotel: { x: 740, y: 12, kind: 'door', wall: 'left', label: '🏨 Hotel' } },
        floorColors: [0x9a9aa0], wallColors: { back: 0xd8d8dc, left: 0x7cb85a }
    },
    // ---- The beach and abroad (world.js)
    beach: {
        key: 'beach', title: 'The Beach', area: 'town', outdoor: true, town: true,
        x0: 1000, y0: 0, w: 18, h: 13, floorAt: (x, y) => beachFloor(x, y),
        links: { park: { x: 1000, y: 6, kind: 'door', wall: 'left', label: '🌳 Park' },
            waterPark: { x: 1000, y: 10, kind: 'door', wall: 'left', label: '🌊 Water Park' } },
        floorColors: [0xf0dca0], wallColors: { back: 0xbfe3f5, left: 0xcfeaf8 }
    },
    world: {
        key: 'world', title: 'Abroad', area: 'world', outdoor: true, town: true,
        x0: 1050, y0: 0, w: 16, h: 12,
        links: { airport: { x: 1050, y: 6, kind: 'door', wall: 'left', label: '✈️ Fly home' },
            abroadSchool: { x: 1050, y: 2.5, kind: 'door', wall: 'left', label: '🏫 School' },
            abroadHospital: { x: 1050, y: 9.5, kind: 'door', wall: 'left', label: '🏥 Hospital' },
            waterPark: { x: 1054, y: 1, kind: 'door', wall: 'back', label: '🌊 Water Park' },
            hotel: { x: 1064, y: 1, kind: 'door', wall: 'back', label: '🏨 Hotel' } },
        floorColors: [0xb8b0a0, 0xaea696], wallColors: { back: 0xbfe3f5, left: 0xcfeaf8 }
    },
    // ---- The cinema (cinema.js), off the High Street
    cinema: {
        key: 'cinema', title: 'Cinema', area: 'shop',
        x0: 1470, y0: 0, w: 13, h: 12,
        links: { street: { x: 1470, y: 6, kind: 'door', wall: 'left', label: '🏙️ Street' } },
        floorColors: [0x6a2a3a, 0x622636], wallColors: { back: 0x3a1a2e, left: 0x4a2238 }
    },
    // ---- In every country (abroad.js): school, hospital, water park, hotel
    abroadSchool: {
        key: 'abroadSchool', title: 'School', get area() { return typeof worldTrip !== 'undefined' && worldTrip ? 'world' : 'town'; },   // also in your own town (abroad.js)
        x0: 1340, y0: 0, w: 12, h: 10,
        links: { world: { x: 1340, y: 5, kind: 'door', wall: 'left', label: '🏙️ Back to the city' },
            park: { x: 1340, y: 8, kind: 'door', wall: 'left', label: '🌳 Park' } },
        floorColors: [0xd8c8a8, 0xd0c0a0], wallColors: { back: 0xf2e8c8, left: 0xe8dcb8 }
    },
    abroadHospital: {
        key: 'abroadHospital', title: 'Hospital', area: 'world',
        x0: 1370, y0: 0, w: 12, h: 10,
        links: { world: { x: 1370, y: 5, kind: 'door', wall: 'left', label: '🏙️ Back to the city' } },
        floorColors: [0xf2f4f8, 0xe4e8f0], wallColors: { back: 0xe8f4fa, left: 0xdcecf4 }
    },
    waterPark: {
        key: 'waterPark', title: 'Water Park', outdoor: true, town: true, get area() { return typeof worldTrip !== 'undefined' && worldTrip ? 'world' : 'town'; },   // also in your own town (abroad.js)
        x0: 1400, y0: 0, w: 16, h: 12,
        links: { world: { x: 1400, y: 3, kind: 'door', wall: 'left', label: '🏙️ Back to the city' },
            beach: { x: 1400, y: 1.6, kind: 'door', wall: 'left', label: '🏖️ Beach' } },
        floorColors: [0xf4ecd8, 0xece2cc], wallColors: { back: 0x9ad8f8, left: 0xaee0fa }
    },
    hotel: {
        key: 'hotel', title: 'Hotel', get area() { return typeof worldTrip !== 'undefined' && worldTrip ? 'world' : 'town'; },   // also in your own town (abroad.js)
        x0: 1440, y0: 0, w: 12, h: 10,
        links: { world: { x: 1440, y: 5, kind: 'door', wall: 'left', label: '🏙️ Back to the city' },
            airport: { x: 1440, y: 8, kind: 'door', wall: 'left', label: '✈️ Airport' } },
        floorColors: [0xf4f0e8, 0xe8e0d0], wallColors: { back: 0xe8d8b0, left: 0xdcc8a0 }
    },
    // ---- The keeper's bathroom (bathroom.js), next to the house
    // The lounge you get by expanding the flat (expand.js, unlocks.js)
    lounge: {
        key: 'lounge', title: 'Lounge', area: 'home',
        x0: 1190, y0: 0, w: 9, h: 8,
        links: { keeperHome: { x: 1190, y: 4, kind: 'door', wall: 'left', label: '🏡 House' } },
        floorColors: [0xb88a5a, 0xa87a4a], wallColors: { back: 0xd8e4c8, left: 0xe4ecd4 }
    },
    bathroom: {
        key: 'bathroom', title: 'Bathroom', area: 'home',
        x0: 950, y0: 0, w: 7, h: 7,
        links: { keeperHome: { x: 950, y: 5, kind: 'door', wall: 'left', label: '🏡 House' } },
        floorColors: [0xeef6fa, 0xd4e8f0], wallColors: { back: 0xb8dce8, left: 0xc8e4ee }
    },
    // ---- Holiday destination: Snowy Mountains or Sunny Beach (calendar.js redraws it per trip)
    holiday: {
        key: 'holiday', title: 'Holiday', area: 'holiday', outdoor: true, town: true,
        x0: 870, y0: 0, w: 16, h: 12,
        links: { airport: { x: 870, y: 6, kind: 'door', wall: 'left', label: '✈️ Fly home' } },
        floorColors: [0xf0dca0, 0xe8d494], wallColors: { back: 0xbfe3f5, left: 0xcfeaf8 }
    },
    // ---- Front reception and café (reception.js)
    reception: {
        key: 'reception', title: 'Reception', area: 'centre',
        x0: 790, y0: 0, w: 12, h: 10,
        links: {
            street: { x: 790, y: 5, kind: 'door', wall: 'left', label: '🚪 Front door' },
            cafe: { x: 790 + 3, y: 1, kind: 'door', wall: 'back', label: '☕ Café' },
            play: { x: 790 + 9, y: 1, kind: 'door', wall: 'back', label: '🐾 Animals' },
            ellyOffice: { x: 790, y: 8, kind: 'door', wall: 'left', label: "💗 Elly's office" }
        },
        floorColors: [0xe8e0d0, 0xdcd4c4],
        wallColors: { back: 0x7ab89a, left: 0x8ac8aa }
    },
    cafe: {
        key: 'cafe', title: 'Paws Café', area: 'centre',
        x0: 820, y0: 0, w: 10, h: 9,
        links: { reception: { x: 820, y: 4, kind: 'door', wall: 'left', label: '🛎️ Reception' } },
        floorColors: [0xc8a878, 0xb8986a],
        wallColors: { back: 0xe8c8a0, left: 0xf2d8b0 }
    },
    // ---- The keeper's little house upstairs (home.js)
    keeperHome: {
        key: 'keeperHome', title: homeTitleText(), area: 'home',
        x0: 560, y0: 0, w: 11, h: 11,
        links: {
            play: { x: 560 + 8, y: 1, kind: 'door', wall: 'back', label: '🪜 Downstairs' },
            bathroom: { x: 560 + 10, y: 1, kind: 'door', wall: 'back', label: '🛁 Bathroom' },
            lounge: { x: 560 + 5.4, y: 1, kind: 'door', wall: 'back', label: '🛋️ Lounge' }
        },
        floorColors: [0xC8945E, 0xC08C56], // warm wooden floor
        wallColors: { back: 0xE8D8B8, left: 0xF0E2C4 } // cosy cream
    },
    // ---- Fish and sea monkeys (aquarium.js), behind the keypad door in the
    // cats' dining room
    aquarium: {
        key: 'aquarium', title: 'Aquarium', area: 'aquarium',
        x0: 400, y0: 0, w: 12, h: 9,
        links: {
            dining: { x: 400, y: 4, kind: 'door', wall: 'left', label: '🍽️ Cats\' Dining' }
        },
        floorColors: [0x3e4c5a, 0x384654],
        wallColors: { back: 0x24435e, left: 0x2c5070 } // deep sea blue
    }
};

// 'cats' or 'bunnies': which set of rooms a room belongs to
function areaOf(roomKey) {
    return ROOMS[roomKey].area || 'cats';
}

// Next room to walk into on the way from one room to another (breadth-first
// search over the links, so routes stay inside the cats' or bunnies' rooms)
function nextHop(fromKey, toKey) {
    if (fromKey === toKey) return toKey;
    const firstStep = {};
    const queue = [];
    for (const k of Object.keys(ROOMS[fromKey].links)) {
        firstStep[k] = k;
        queue.push(k);
    }
    while (queue.length) {
        const k = queue.shift();
        if (k === toKey) return firstStep[k];
        for (const n of Object.keys(ROOMS[k].links)) {
            if (!(n in firstStep) && n !== fromKey) {
                firstStep[n] = firstStep[k];
                queue.push(n);
            }
        }
    }
    return toKey; // unreachable (shouldn't happen)
}

// The link (door or flap) in room `fromKey` to walk through towards `toKey`
function exitTowards(fromKey, toKey) {
    return ROOMS[fromKey].links[nextHop(fromKey, toKey)];
}

// The room whose walkable interior (one tile in from the edges) holds this tile
function roomAt(gridX, gridY) {
    return Object.values(ROOMS).find(r =>
        gridX >= r.x0 + 1 && gridX <= r.x0 + r.w - 2 &&
        gridY >= r.y0 + 1 && gridY <= r.y0 + r.h - 2) || null;
}

// A random walkable tile inside a room
function randomSpotIn(room) {
    return {
        x: room.x0 + 1 + Math.floor(Math.random() * (room.w - 2)),
        y: room.y0 + 1 + Math.floor(Math.random() * (room.h - 2))
    };
}

// Point the camera at a room (same framing for every room)
function showRoom(scene, roomKey, animate = true) {
    const room = ROOMS[roomKey];
    const corner = ISO.toScreen(room.x0, room.y0); // back corner of the room
    if (animate) {
        scene.cameras.main.pan(corner.x, corner.y, 500, 'Sine.easeInOut');
    } else {
        scene.cameras.main.centerOn(corner.x, corner.y);
    }
}

// ---------------------------
// Room-to-room transition
// ---------------------------
let currentRoomKey = 'play';  // room the camera is showing
let roomTransitioning = false;
let aquariumButton = null;
let barnButton = null;
let homeButton = null;     // '🏡 <keeper>' button: the keeper's house
let reptileButton = null;  // '🐍 Reptiles' button     // '🐄 Barn' button beside it // '🔒 Aquarium' button (hidden while in the aquarium)
let transitionOverlay = null;

const DOOR_LIGHT = [255, 241, 196]; // warm light seen through an open door

function animateDoor(scene, link, from, to, duration) {
    const state = { open: from };
    scene.tweens.add({
        targets: state,
        open: to,
        duration,
        ease: 'Sine.easeInOut',
        onUpdate: () => drawDoorPanel(link, state.open)
    });
}

// A cat pushed through a cat flap: it swings open and flaps shut
function swingLink(scene, link) {
    if (link.kind !== 'flap' || roomTransitioning) return;
    scene.tweens.killTweensOf(link.obj.swing);
    link.obj.swing.open = 1;
    scene.tweens.add({
        targets: link.obj.swing,
        open: 0,
        duration: 700,
        ease: 'Bounce.easeOut',
        onUpdate: () => drawDoorPanel(link, link.obj.swing.open)
    });
}

// Black out the screen except the current room's door, swing it open, move
// through the light, and come out of the other room's door
// Speed of the door transition: all its timings are multiplied by this
// (1 = the original ~5 second version; 0.4 = about 2 seconds)
const TRANSITION_TIME_SCALE = 0.4;
const T = ms => ms * TRANSITION_TIME_SCALE;

function goToRoom(scene, toKey) {
    if (roomTransitioning || toKey === currentRoomKey) return;
    // Not bought yet (unlocks.js)
    if (typeof roomLocked === 'function') { const why = roomLocked(toKey); if (why) { lockedMessage(scene, why); return; } }
    roomTransitioning = true;
    isCameraDragging = false;

    // Leave through the door/flap towards the new room and come out of the
    // new room's door/flap that leads back
    const from = exitTowards(currentRoomKey, toKey);
    const to = exitTowards(toKey, currentRoomKey);
    const toRoom = ROOMS[toKey];
    const cam = scene.cameras.main;
    // A cat flap is tiny, so zoom in further to it
    const zoomIn = k => k.kind === 'flap' ? 6 : 2.5;
    const zoomThrough = k => k.kind === 'flap' ? 20 : 9;

    if (!transitionOverlay) {
        // Fixed to the screen and oversized so it still covers it when zoomed
        transitionOverlay = scene.add.rectangle(400, 300, 8000, 8000, 0x000000);
        transitionOverlay.setScrollFactor(0);
        transitionOverlay.setDepth(2500);
    }
    transitionOverlay.setVisible(true).setAlpha(0);

    // 1. Everything goes dark except the door; the camera moves up to it
    setDoorSpotlight(from, true);
    scene.tweens.add({ targets: transitionOverlay, alpha: 1, duration: T(500) });
    cam.pan(from.view.x, from.view.y, T(900), 'Sine.easeInOut');
    cam.zoomTo(zoomIn(from), T(900), 'Sine.easeInOut');

    // 2. The door swings open
    scene.time.delayedCall(T(950), () => {
        animateDoor(scene, from, 0, 1, T(500));

        // 3. Step through: rush into the doorway as its light fills the screen
        scene.time.delayedCall(T(550), () => {
            cam.zoomTo(zoomThrough(from), T(600), 'Quad.easeIn');
            cam.fadeOut(T(600), ...DOOR_LIGHT);
            cam.once('camerafadeoutcomplete', () => {
                // Swap rooms while the screen is filled with light
                drawDoorPanel(from, 0);
                setDoorSpotlight(from, false);
                if (areaOf(toKey) !== areaOf(currentRoomKey)) setArea(areaOf(toKey));
                currentRoomKey = toKey;
                setDoorSpotlight(to, true);
                drawDoorPanel(to, 1);
                cam.centerOn(to.view.x, to.view.y);
                cam.setZoom(zoomThrough(to));

                // 4. Come out of the other room's open door
                cam.fadeIn(T(500), ...DOOR_LIGHT);
                cam.zoomTo(zoomIn(to), T(700), 'Quad.easeOut');

                // 5. The door closes behind you, then the room appears
                scene.time.delayedCall(T(750), () => {
                    animateDoor(scene, to, 1, 0, T(400));
                    scene.time.delayedCall(T(450), () => {
                        const corner = ISO.toScreen(toRoom.x0, toRoom.y0);
                        const eyes = typeof eyesTarget === 'function' && eyesTarget();   // close up on the keeper
                        cam.pan(eyes ? eyes.x : corner.x, eyes ? eyes.y : corner.y, T(800), 'Sine.easeInOut');
                        cam.zoomTo(eyes ? eyes.zoom : 1, T(800), 'Sine.easeInOut');
                        scene.tweens.add({
                            targets: transitionOverlay,
                            alpha: 0,
                            duration: T(800),
                            onComplete: () => {
                                setDoorSpotlight(to, false);
                                transitionOverlay.setVisible(false);
                                roomTransitioning = false;
                            }
                        });
                    });
                });
            });
        });
    });
}

// The room buttons depend on whose rooms you are in: the cats' rooms have a
// button to the bunnies and the bunnies' rooms have a button back to the cats
const ROOM_BUTTONS = {
    cats: [['play', '🏠 Playroom'], ['dining', '🍽️ Dining'], ['garden', '🌳 Garden'], ['bunny', '🐰 Bunnies'], ['dogPlay', '🐶 Dogs'], ['smallPlay', '🐹 Small Pets']],
    bunnies: [['bunny', '🏠 Playroom'], ['bunnyDining', '🍽️ Dining'], ['bunnyGarden', '🌳 Garden'], ['play', '🐱 Cats'], ['dogPlay', '🐶 Dogs'], ['smallPlay', '🐹 Small Pets']],
    dogs: [['dogPlay', '🏠 Playroom'], ['dogDining', '🍽️ Dining'], ['dogGarden', '🌳 Garden'], ['play', '🐱 Cats'], ['bunny', '🐰 Bunnies'], ['smallPlay', '🐹 Small Pets']],
    aquarium: [['aquarium', '🐠 Aquarium'], ['play', '🐱 Cats'], ['bunny', '🐰 Bunnies'], ['dogPlay', '🐶 Dogs'], ['smallPlay', '🐹 Small Pets'], ['barn', '🐄 Barn']],
    home: [['keeperHome', '🏡 House'], ['bathroom', '🛁 Bathroom'], ['lounge', '🛋️ Lounge'], ['play', '🐱 Cats'], ['reception', '🛎️ Reception'], ['street', '🏙️ Town']],
    shop: [['shop', '🛒 Shop'], ['clothesShop', '👗 Clothes'], ['postOffice', '📮 Post'], ['cinema', '🎬 Cinema'], ['street', '🏙️ Street'], ['park', '🌳 Park']],
    services: [['police', '🚓 Police'], ['fireStation', '🚒 Fire'], ['hospital', '🏥 Hospital'], ['street', '🏙️ Street'], ['park', '🌳 Park'], ['keeperHome', '🏡 House']],
    centre: [['reception', '🛎️ Reception'], ['cafe', '☕ Café'], ['ellyOffice', '💗 Elly'], ['play', '🐱 Cats'], ['street', '🏙️ Town'], ['keeperHome', '🏡 House']],
    town: [['street', '🏙️ Street'], ['park', '🌳 Park'], ['airport', '✈️ Airport'], ['beach', '🏖️ Beach'], ['play', '🐱 Cats'], ['keeperHome', '🏡 House']],
    reptiles: [['reptiles', '🐍 Reptiles'], ['play', '🐱 Cats'], ['bunny', '🐰 Bunnies'], ['dogPlay', '🐶 Dogs'], ['smallPlay', '🐹 Small Pets'], ['barn', '🐄 Barn']],
    farm: [['barn', '🐄 Barn'], ['paddock', '🌾 Paddock'], ['play', '🐱 Cats'], ['bunny', '🐰 Bunnies'], ['dogPlay', '🐶 Dogs'], ['smallPlay', '🐹 Small Pets']],
    world: [['world', '🌍 City'], ['abroadSchool', '🏫 School'], ['abroadHospital', '🏥 Hospital'], ['waterPark', '🌊 Water Park'], ['hotel', '🏨 Hotel'], ['airport', '✈️ Airport']],
    holiday: [['holiday', '🧳 Holiday'], ['airport', '✈️ Airport'], ['street', '🏙️ Town'], ['play', '🐱 Cats'], ['reception', '🛎️ Reception'], ['keeperHome', '🏡 House']],
    small: [['smallPlay', '🏠 Playroom'], ['smallDining', '🍽️ Dining'], ['smallGarden', '🌳 Garden'], ['play', '🐱 Cats'], ['bunny', '🐰 Bunnies'], ['dogPlay', '🐶 Dogs']]
};
let roomButtons = [];

// Switch the room buttons and the top menu to the cats' or the bunnies' set
function setArea(area) {
    roomButtons.forEach((btn, i) => btn.setVisible(i < ROOM_BUTTONS[area].length));
    // Second row (right-aligned): reptiles, barn, the locked aquarium - each
    // only when it isn't already in the first row / you aren't there
    if (aquariumButton) {
        const inRow1 = key => ROOM_BUTTONS[area].some(([k]) => k === key);
        aquariumButton.setVisible(area !== 'aquarium');
        barnButton.setVisible(!inRow1('barn'));
        reptileButton.setVisible(!inRow1('reptiles'));
        let right2 = 792;
        if (receptionButton) receptionButton.setVisible(!inRow1('reception'));
        for (const b of [aquariumButton, barnButton, reptileButton, receptionButton]) {
            if (!b) continue;
            if (!b.visible) continue;
            b.setX(right2);
            right2 -= b.width + 4;
        }
    }
    ROOM_BUTTONS[area].forEach(([roomKey, label], i) => {
        roomButtons[i].setText(label);
        roomButtons[i].setData('room', roomKey);
    });
    // Laid out right to left from the right edge so they always fit
    let right = 792;
    for (let i = ROOM_BUTTONS[area].length - 1; i >= 0; i--) {
        roomButtons[i].setX(right);
        right -= roomButtons[i].width + 4;
    }
    if (typeof setMenuArea === 'function') setMenuArea(area);
}

function createRoomButtons(scene) {
    for (let i = 0; i < 6; i++) {
        const btn = scene.add.text(792, 78, '', {
            fontSize: '12px',
            color: '#ffffff',
            backgroundColor: '#2c3e50',
            padding: { x: 5, y: 5 }
        });
        btn.setDepth(1001);
        btn.setScrollFactor(0);
        btn.setInteractive({ useHandCursor: true });
        btn.on('pointerover', () => btn.setBackgroundColor('#46637f'));
        btn.on('pointerout', () => btn.setBackgroundColor('#2c3e50'));
        btn.on('pointerdown', () => goToRoom(scene, btn.getData('room')));
        btn.setOrigin(1, 0);
        roomButtons.push(btn);
    }
    // Under the room buttons: the locked aquarium, opened with the keypad code
    const aq = scene.add.text(792, 104, '🔒 Aquarium', {
        fontSize: '12px', color: '#ffffff', backgroundColor: '#1d4f6e', padding: { x: 5, y: 5 }
    });
    aq.setOrigin(1, 0);
    aq.setDepth(1001);
    aq.setScrollFactor(0);
    aq.setInteractive({ useHandCursor: true });
    aq.on('pointerover', () => aq.setBackgroundColor('#2f6f94'));
    aq.on('pointerout', () => aq.setBackgroundColor('#1d4f6e'));
    aq.on('pointerdown', () => {
        if (!roomTransitioning && !keypad && currentRoomKey !== 'aquarium') openKeypad(scene);
    });
    aquariumButton = aq;
    const barnBtn = scene.add.text(792, 104, '🐄 Barn', {
        fontSize: '12px', color: '#ffffff', backgroundColor: '#7a2a20', padding: { x: 5, y: 5 }
    });
    barnBtn.setOrigin(1, 0);
    barnBtn.setDepth(1001);
    barnBtn.setScrollFactor(0);
    barnBtn.setInteractive({ useHandCursor: true });
    barnBtn.on('pointerover', () => barnBtn.setBackgroundColor('#a03a2c'));
    barnBtn.on('pointerout', () => barnBtn.setBackgroundColor('#7a2a20'));
    barnBtn.on('pointerdown', () => goToRoom(scene, 'barn'));
    barnButton = barnBtn;
    const repBtn = scene.add.text(792, 104, '🐍 Reptiles', {
        fontSize: '12px', color: '#ffffff', backgroundColor: '#4a5a2a', padding: { x: 5, y: 5 }
    });
    repBtn.setOrigin(1, 0);
    repBtn.setDepth(1001);
    repBtn.setScrollFactor(0);
    repBtn.setInteractive({ useHandCursor: true });
    repBtn.on('pointerover', () => repBtn.setBackgroundColor('#6a7a3a'));
    repBtn.on('pointerout', () => repBtn.setBackgroundColor('#4a5a2a'));
    repBtn.on('pointerdown', () => goToRoom(scene, 'reptiles'));
    reptileButton = repBtn;
    // In the top bar, left of the Keeper button
    const homeBtn = scene.add.text(700, 30, '🏡 House', {
        fontSize: '13px', color: '#ffffff', backgroundColor: '#8a5a7a', padding: { x: 6, y: 6 }
    });
    homeBtn.setOrigin(1, 0.5);
    homeBtn.setDepth(1001);
    homeBtn.setScrollFactor(0);
    homeBtn.setInteractive({ useHandCursor: true });
    homeBtn.on('pointerover', () => homeBtn.setBackgroundColor('#aa7a9a'));
    homeBtn.on('pointerout', () => homeBtn.setBackgroundColor('#8a5a7a'));
    homeBtn.on('pointerdown', () => goToRoom(scene, 'keeperHome'));
    homeButton = homeBtn;
    // In the top bar's right end (the second row would cover the room title)
    const kBtn = scene.add.text(790, 30, '🧑 Keeper', {
        fontSize: '13px', color: '#ffffff', backgroundColor: '#6a4a7a', padding: { x: 6, y: 6 }
    });
    kBtn.setOrigin(1, 0.5);
    kBtn.setDepth(1001);
    kBtn.setScrollFactor(0);
    kBtn.setInteractive({ useHandCursor: true });
    kBtn.on('pointerover', () => kBtn.setBackgroundColor('#8a6a9a'));
    kBtn.on('pointerout', () => kBtn.setBackgroundColor('#6a4a7a'));
    kBtn.on('pointerdown', () => { if (!roomTransitioning) openKeeperEditor(scene); });
    keeperButton = kBtn;
    updateHomeTitle();
    setArea(areaOf(currentRoomKey));
}
const FOOD_TYPES = 6; // 255÷64 = 3 cols × 188÷64 = 2 rows = ~6 frames
const BED_TYPES = 4; // beds.png is a 2×2 grid of 118×90 beds
const CAMERA_SPEED = 5;

// ===========================
// GAME CLOCK AND MEAL TIMES
// ===========================

// One in-game hour lasts this many real seconds (a full day is 12 minutes)
const REAL_SECONDS_PER_GAME_HOUR = 30;
const GAME_START_MINUTES = 6 * 60 + 30; // first day starts at 06:30

// Cats only eat during these windows (minutes since midnight, end exclusive)
const MEALS = [
    { name: 'Breakfast',       start: 7 * 60,  end: 8 * 60 },
    { name: 'Lunch',           start: 12 * 60, end: 13 * 60 },
    { name: 'Afternoon snack', start: 15 * 60, end: 16 * 60 },
    { name: 'Dinner',          start: 18 * 60, end: 19 * 60 }
];

let gameMinutes = GAME_START_MINUTES; // total in-game minutes since day 1 00:00
let clockText = null;

function minuteOfDay() {
    return Math.floor(gameMinutes) % (24 * 60);
}

// The meal happening right now, or null between meals
function currentMeal() {
    const m = minuteOfDay();
    return MEALS.find(meal => m >= meal.start && m < meal.end) || null;
}

function isMealTime() {
    return currentMeal() !== null;
}

function nextMeal() {
    const m = minuteOfDay();
    return MEALS.find(meal => meal.start > m) || MEALS[0]; // after dinner: tomorrow's breakfast
}

function formatTime(minutes) {
    const h = Math.floor(minutes / 60) % 24;
    const mm = Math.floor(minutes % 60);
    return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function createClock(scene) {
    clockText = scene.add.text(10, 78, '', {
        fontSize: '14px',
        color: '#ffffff',
        backgroundColor: '#2c3e50cc',
        padding: { x: 8, y: 4 }
    });
    clockText.setDepth(1001);
    clockText.setScrollFactor(0);
    updateClock(0);
}

function updateClock(deltaMs) {
    const wasMealTime = isMealTime();
    if (typeof titleOpen !== 'undefined' && titleOpen) return;     // the title screen is up (title.js)
    gameMinutes += (deltaMs / 1000) * (60 / REAL_SECONDS_PER_GAME_HOUR) * (typeof nightSpeed === 'function' ? nightSpeed() : 1);   // the night flies by (bedtime.js)
    const meal = currentMeal();

    if (!wasMealTime && meal) {
        // Meal time! A few cats meow excitedly, one after another
        const callers = cats.filter(() => Math.random() < 0.6);
        callers.forEach((cat, i) => {
            gameScene.time.delayedCall(300 + i * 700, () => cat.speak('meow'));
        });
    }

    if (wasMealTime && !meal) {
        // Meal is over: cats stop heading for food until the next meal
        cats.forEach(cat => {
            if (cat.targetFood) {
                cat.targetFood.claimed = false;
                cat.targetFood = null;
                cat.pickNewTarget();
            }
        });
    }

    if (clockText) {
        const day = typeof calendar !== 'undefined' && calendar ? dateLabel() : 'Day ' + (Math.floor(gameMinutes / (24 * 60)) + 1);   // calendar.js
        const status = meal
            ? `${meal.name} time!`
            : `Next: ${nextMeal().name} at ${formatTime(nextMeal().start)}`;
        clockText.setText(`${day}  ${formatTime(minuteOfDay())}\n${status}`); // two lines: room buttons sit to the right
        clockText.setColor(meal ? '#ffe066' : '#ffffff');
    }
}

// Cat coat patterns: folder under assets/AllCatsDemo, sprite files, and the
// coat name shown in the cat's stats panel. Variants without original art
// (Tuxedo, Orange/Grey Tabby, Blue/Flame Point Siamese) are recoloured from
// other sheets by tools/make_fur_variants.py.
// The fantasy sprites (BatmanCatFree, DemonicFree, EgyptCatFree, Xmas) are
// still in assets/ but are not used.
const CAT_TYPES = {
    'Siamese':           { label: 'Seal Point Siamese',  idle: 'IdleCattt.png',  walk: 'JumpCatttt.png' },
    'BluePointSiamese':  { label: 'Blue Point Siamese',  idle: 'Idle.png',       walk: 'Walk.png' },
    'FlamePointSiamese': { label: 'Flame Point Siamese', idle: 'Idle.png',       walk: 'Walk.png' },
    'Tuxedo':            { label: 'Tuxedo',              idle: 'Idle.png',       walk: 'Walk.png' },
    'ThreeColorFree':    { label: 'Calico',              idle: 'IdleCatt.png',   walk: 'JumpCattt.png' },
    'TigerCatFree':      { label: 'Brown Tabby',         idle: 'IdleCatt.png',   walk: 'JumpCattt.png' },
    'OrangeTabby':       { label: 'Orange Tabby',        idle: 'Idle.png',       walk: 'Walk.png' },
    'GreyTabby':         { label: 'Grey Tabby',          idle: 'Idle.png',       walk: 'Walk.png' },
    'BlackCat':          { label: 'Solid Black',         idle: 'IdleCatb.png',   walk: 'JumpCabt.png' },
    'White':             { label: 'Solid White',         idle: 'IdleCatttt.png', walk: 'JumpCattttt.png' },
    'Brown':             { label: 'Grey & White',        idle: 'IdleCattt.png',  walk: 'JumpCatttt.png' },
    'Classical':         { label: 'Cream',               idle: 'IdleCat.png',    walk: 'JumpCat.png' }
};

let availableCatTypes = [];

// ===========================
// GAME FUNCTIONS
// ===========================

function preload() {
    console.log('Preloading cat sprites...');

    preloadBunnies(this);
    preloadDogs(this);
    preloadSmallPets(this);
    preloadFarm(this);

    // Report any asset that fails to load (otherwise it silently becomes a missing texture)
    this.load.on('loaderror', file => {
        console.error(`Failed to load asset "${file.key}" from ${file.src}`);
    });

    // Load all cat sprite sheets
    Object.keys(CAT_TYPES).forEach(catType => {
        const basePath = `assets/AllCatsDemo/${catType}/`;
        const files = CAT_TYPES[catType];

        // Load idle sprite sheet
        this.load.spritesheet(`${catType}_idle`, `${basePath}${files.idle}`, {
            frameWidth: 32,
            frameHeight: 32
        });

        // Load jump/walk sprite sheet
        this.load.spritesheet(`${catType}_walk`, `${basePath}${files.walk}`, {
            frameWidth: 32,
            frameHeight: 32
        });

        // Curled-up sleeping pose, eyes closed (made by tools/make_sleep_sprites.py)
        this.load.spritesheet(`${catType}_sleep`, `${basePath}Sleep.png`, {
            frameWidth: 32,
            frameHeight: 32
        });

    });

    // Load food sprites
    this.load.spritesheet('food', 'assets/CatInteraction/food.png', {
        frameWidth: 64,
        frameHeight: 64
    });

    // Load bed sprites
    this.load.spritesheet('beds', 'assets/CatInteraction/beds.png', {
        frameWidth: 118,
        frameHeight: 90
    });

    // Load wall textures
    this.load.spritesheet('walls', 'assets/Room/walls.png', {
        frameWidth: 140,
        frameHeight: 96
    });

    // Load carpet textures
    this.load.spritesheet('carpets', 'assets/Room/carpets.png', {
        frameWidth: 143,
        frameHeight: 96
    });

    console.log(`Queued ${Object.keys(CAT_TYPES).length} cat types, food sprites, bed sprites, wall textures, and carpet textures`);
}

function create() {
    console.log('Creating isometric playroom...');

    // Store scene reference
    gameScene = this;

    // Make vomit array accessible to scene
    this.vomitSplatters = vomitSplatters;

    // Create animations only for cat types whose sprite sheets actually loaded.
    // Playing an animation with no frames crashes Phaser
    // ("state.currentFrame is undefined"), so skip broken cat types entirely.
    Object.keys(CAT_TYPES).forEach(catType => {
        const idleFrames = this.anims.generateFrameNumbers(`${catType}_idle`, { start: 0, end: -1 });
        const walkFrames = this.anims.generateFrameNumbers(`${catType}_walk`, { start: 0, end: -1 });
        if (idleFrames.length === 0 || walkFrames.length === 0) {
            console.warn(`Skipping cat type ${catType}: sprite sheet missing or empty`);
            return;
        }
        availableCatTypes.push(catType);

        // Idle animation
        this.anims.create({
            key: `${catType}_idle_anim`,
            frames: idleFrames,
            frameRate: 10,
            repeat: -1
        });

        // Walk animation
        this.anims.create({
            key: `${catType}_walk_anim`,
            frames: walkFrames,
            frameRate: 12,
            repeat: -1
        });

        // Sleeping: slow breathing between the two curled-up frames
        const sleepFrames = this.anims.generateFrameNumbers(`${catType}_sleep`, { start: 0, end: -1 });
        if (sleepFrames.length > 0) {
            this.anims.create({
                key: `${catType}_sleep_anim`,
                frames: sleepFrames,
                frameRate: 1.2,
                repeat: -1
            });
        }
    });

    // Center the camera
    showRoom(this, 'play', false);

    // Create the room
    createRoom(this, ROOMS.play, roomTiles);
    createRoom(this, ROOMS.dining, roomTiles);
    createRoom(this, ROOMS.garden, roomTiles);
    createGarden(this); // lawn decorations and toys (garden.js)
    createRoom(this, ROOMS.bunny, roomTiles);
    createRoom(this, ROOMS.bunnyDining, roomTiles);
    createRoom(this, ROOMS.bunnyGarden, roomTiles);
    createBunnyRooms(this); // the bunnies' playroom, dining room, garden and the bunnies (bunny.js)
    createRoom(this, ROOMS.dogPlay, roomTiles);
    createRoom(this, ROOMS.dogDining, roomTiles);
    createRoom(this, ROOMS.dogGarden, roomTiles);
    createDogRooms(this); // the dogs' rooms and the dogs (dog.js)
    createRoom(this, ROOMS.smallPlay, roomTiles);
    createRoom(this, ROOMS.smallDining, roomTiles);
    createRoom(this, ROOMS.smallGarden, roomTiles);
    createSmallPetRooms(this); // hamster, gerbils and mice (smallpets.js)
    createRoom(this, ROOMS.barn, roomTiles);
    createRoom(this, ROOMS.paddock, roomTiles);
    createFarm(this); // barn animals (farm.js)
    createRoom(this, ROOMS.reptiles, roomTiles);
    createReptileHouse(this); // snakes, turtles, frogs, tarantula (reptiles.js)
    createRoom(this, ROOMS.shop, roomTiles);
    createShop(this);       // the corner shop (shop.js)
    createRoom(this, ROOMS.street, roomTiles);
    createRoom(this, ROOMS.park, roomTiles);
    createRoom(this, ROOMS.airport, roomTiles);
    createTown(this);       // the town outside (town.js)
    createRoom(this, ROOMS.clothesShop, roomTiles);
    createClothesShop(this); // Style & Co. (shopping.js)
    createRoom(this, ROOMS.postOffice, roomTiles);
    createRoom(this, ROOMS.ellyOffice, roomTiles);
    createPlaces(this);      // post office + Elly's office (places.js)
    makeShopShelvesClickable(this); // corner shop shelves → item cards (shopping.js)
    createRoom(this, ROOMS.reception, roomTiles);
    createRoom(this, ROOMS.cafe, roomTiles);
    createRoom(this, ROOMS.holiday, roomTiles);
    createRoom(this, ROOMS.beach, roomTiles);      // world.js
    createRoom(this, ROOMS.world, roomTiles);
    createRoom(this, ROOMS.lounge, roomTiles); createLounge(this);   // the flat's new lounge (expand.js)
    createRoom(this, ROOMS.police, roomTiles); createPoliceStation(this);   // police station (jobs.js)
    createRoom(this, ROOMS.fireStation, roomTiles); createFireStation(this);   // fire station (jobs.js)
    createRoom(this, ROOMS.hospital, roomTiles); createHospital(this);   // hospital (jobs.js)
    createRoom(this, ROOMS.wedding, roomTiles); createWeddingGarden(this);   // wedding garden (wedding.js)
    for (const key of ['abroadSchool', 'abroadHospital', 'waterPark', 'hotel']) createRoom(this, ROOMS[key], roomTiles);
    createAbroad(this);   // school, hospital, water park, hotel in every country (abroad.js)
    createRoom(this, ROOMS.cinema, roomTiles); createCinema(this);   // the cinema (cinema.js)
    createBaby(this);   // the baby's cot in the house (baby.js)
    createDutyPosts(this);  // 🛟 Be a lifeguard / 👮 Be a police officer (jobs.js)
    createRoom(this, ROOMS.bathroom, roomTiles);   // bathroom.js   // holiday destination (calendar.js)
    createReception(this);  // reception, café, adopters (reception.js)
    createPlayerControls(this);
    createRoom(this, ROOMS.keeperHome, roomTiles);
    createKeeperHome(this); // the keeper's little house upstairs (home.js)
    createDecor(this);      // seasonal decorations closet (decor.js)
    createWardrobe(this);   // the keeper's clothes wardrobe (wardrobe.js)
    createRoom(this, ROOMS.aquarium, roomTiles);
    createAquariumRoom(this); // fish tank, sea monkeys, keypad door (aquarium.js)

    // Track occupied positions to prevent overlaps
    // Keep carpets clear of the door mat and the litter box (placed below at 2,2)
    const CAT_TREE_SPOTS = [{ x: 6, y: 2, kind: 'tower' }, { x: 12, y: 6, kind: 'post' }];
    const occupiedPositions = [...Object.values(ROOMS.play.links).map(l => ({ x: l.x, y: l.y })), { x: 2, y: 2 },
        ...CAT_TREE_SPOTS.map(t => ({ x: t.x, y: t.y }))];

    // Helper function to check if position is too close to occupied positions
    function isPositionValid(x, y, minDistance = 2) {
        for (let pos of occupiedPositions) {
            const distance = Math.sqrt(Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2));
            if (distance < minDistance) {
                return false;
            }
        }
        return true;
    }

    // Helper function to find a valid random position
    function findValidPosition(minDistance = 2, maxAttempts = 50) {
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const x = 3 + Math.floor(Math.random() * (ROOM_WIDTH - 6));
            const y = 3 + Math.floor(Math.random() * (ROOM_HEIGHT - 6));
            if (isPositionValid(x, y, minDistance)) {
                return { x, y };
            }
        }
        // If no valid position found after max attempts, return null
        return null;
    }

    // Spawn carpets randomly (before furniture to maintain depth order)
    const numCarpets = 2;
    const carpetFrameCount = this.textures.get('carpets').frameTotal - 1; // frameTotal includes Phaser's __BASE frame
    for (let i = 0; i < numCarpets; i++) {
        const frameIndex = Math.floor(Math.random() * carpetFrameCount);
        const pos = findValidPosition(3); // Carpets need 3 tile minimum spacing
        if (pos) {
            carpets.push(new Carpet(this, pos.x, pos.y, frameIndex));
            occupiedPositions.push(pos);
        }
    }

    // Create furniture (pass occupied positions to avoid overlaps)
    // Disabled placeholder furniture - users will place their own items
    // createFurnitureWithSpacing(this, occupiedPositions);

    // Create litter box in a visible corner
    const litterBoxX = 2; // Near left side
    const litterBoxY = 2; // Near top - more visible
    litterBoxes.push(new LitterBox(this, litterBoxX, litterBoxY));

    // Cat tree tower and a scratching post with dangling pompoms
    CAT_TREE_SPOTS.forEach(t => catTrees.push(new CatTree(this, t.x, t.y, t.kind)));
    occupiedPositions.push({ x: litterBoxX, y: litterBoxY });
    console.log('Created litter box at:', litterBoxX, litterBoxY);

    // Create cats. Their fur (cat type) is saved in localStorage so the same
    // cats come back each time the game is opened. Cats start unnamed: they
    // get a name when adopted, so any name saved by older versions is ignored.
    const savedCats = loadSavedCats();
    if (savedCats.length > 0) {
        console.log('Restoring saved cats:', savedCats.map(c => c.catType).join(', '));
    } else {
        console.log('No saved cats found, creating new ones');
    }
    const numCats = availableCatTypes.length > 0 ? Math.max(4, Math.min(GIVE_MAX.cat, savedCats.length)) : 0;   // extra cats people brought in stay (reception.js)

    for (let i = 0; i < numCats; i++) {
        const saved = savedCats[i];
        const catType = saved && availableCatTypes.includes(saved.catType)
            ? saved.catType
            : availableCatTypes[Math.floor(Math.random() * availableCatTypes.length)];
        const randomX = 2 + Math.floor(Math.random() * (ROOM_WIDTH - 4));
        const randomY = 2 + Math.floor(Math.random() * (ROOM_HEIGHT - 4));
        cats.push(new Cat(this, randomX, randomY, catType));
    }
    saveCats(cats);

    // Give cats initial targets
    cats.forEach(cat => cat.pickNewTarget());

    // Create food and bed menu UI (beds are now placeable by user)
    createFoodMenu(this);
    createCabinets(this); // food cupboards in the dining rooms (cabinet.js)
    createRoomTools(this); // broom/brush racks and toy baskets in the rooms (roomtools.js)
    createKeeper(this); // the adoption centre worker you design (keeper.js)
    createPartner(this); // the keeper's boyfriend/girlfriend (partner.js)
    createStory(this);   // you meet Leo later in the game (story.js)
    createStella(this);     // eyes, to-do list, coins (stella.js)
    createPhone(this);      // her phone: texts + shop (phone.js)
    createTalk(this);       // type what she says (talk.js)
    createStaff(this);      // receptionist, café staff, care workers (staff.js)
    createCalendar(this);   // 📅 dates, celebrations, holidays (calendar.js)
    createBoss(this);       // Elly the boss, all in pink (boss.js)
    createKittens(this);    // Mars and KitKat, the keeper's kittens (kittens.js)
    createBathroom(this);   // bathroom + needs meters (bathroom.js)
    createCleaner(this);    // Dot the cleaner (cleaner.js)
    createCarer(this);      // Priya feeds and bathes the animals (carer.js)
    createPhotoButton(this); // 📷 photos (photo.js)
    createDepthLook(this);   // shadows, shading, thick walls (depth3d.js)
    createDrive(this);       // Stella & Leo's car (drive.js)
    createWorld(this);       // the beach + world travel (world.js)

    // Setup drag and drop
    setupDragAndDrop(this);

    // Setup keyboard controls for camera
    cursors = this.input.keyboard.createCursorKeys();

    // Setup touch/mouse controls for camera panning
    setupCameraControls(this);

    // Setup cat interaction (hover and click for stats)
    setupCatInteraction(this);

    // In-game clock showing the time and the next meal
    createClock(this);

    // Buttons to move the camera between the playroom and the dining room
    createRoomButtons(this);

    // Sound on/off button; audio starts on the first click
    createSoundButton(this);

    // Continue / New Game / Friends and Servers / Options (title.js)
    createTitle(this);
    createPause(this);      // Esc: pause menu (pause.js)
}

// ===========================
// PERSISTENCE (cat names and fur)
// ===========================

const SAVED_CATS_KEY = 'giveAHomeRehome.cats';

function loadSavedCats() {
    try {
        const data = JSON.parse(localStorage.getItem(SAVED_CATS_KEY));
        return Array.isArray(data) ? data : [];
    } catch (e) {
        // localStorage unavailable or corrupt data: start with new cats
        console.warn('Could not load saved cats:', e);
        return [];
    }
}

function saveCats(catList) {
    try {
        const data = catList.map(cat => ({ name: cat.name, catType: cat.catType }));
        localStorage.setItem(SAVED_CATS_KEY, JSON.stringify(data));
    } catch (e) {
        console.warn('Could not save cats:', e);
    }
}

function setupCameraControls(scene) {
    let pointerDownTime = 0;

    // Track pointer down on empty space (not on draggable items)
    scene.input.on('pointerdown', function(pointer) {
        pointerDownTime = Date.now();

        // Check if pointer is over a draggable object
        const objectsUnderPointer = scene.input.hitTestPointer(pointer);
        const isDraggableObject = objectsUnderPointer.some(obj => obj.input && obj.input.draggable);

        // Only start camera drag if not clicking on a draggable item and below menu
        // (not while a tool/food is being dragged or the food cabinet is open)
        if (pointer.y > 70 && !isDraggableObject && !cabinetPanel && !draggedItemSprite) {
            // Add small delay to distinguish tap from drag
            setTimeout(() => {
                if (Date.now() - pointerDownTime > 100 && pointer.isDown && !draggedItemSprite) {
                    isCameraDragging = true;
                    cameraDragStart = { x: pointer.x, y: pointer.y };
                    lastCameraPosition = {
                        x: scene.cameras.main.scrollX,
                        y: scene.cameras.main.scrollY
                    };
                }
            }, 100);
        }
    });

    scene.input.on('pointermove', function(pointer) {
        if (isCameraDragging && cameraDragStart && lastCameraPosition && !roomTransitioning) {
            // Calculate delta from drag start
            const deltaX = cameraDragStart.x - pointer.x;
            const deltaY = cameraDragStart.y - pointer.y;

            // Move camera based on drag (inverted for natural feel)
            scene.cameras.main.scrollX = lastCameraPosition.x + deltaX / scene.cameras.main.zoom;
            scene.cameras.main.scrollY = lastCameraPosition.y + deltaY / scene.cameras.main.zoom;
        }
    });

    scene.input.on('pointerup', function(pointer) {
        isCameraDragging = false;
        cameraDragStart = null;
        lastCameraPosition = null;
    });
}

function setupCatInteraction(scene) {
    let clickedCat = null;

    // Hover to show stats temporarily
    // Clicking anywhere else closes the click-a-cat buttons (catmenu.js)
    scene.input.on('pointerdown', function(pointer, over) {
        if (typeof catMenu === 'undefined' || !catMenu || catMenu.opened === scene.game.loop.frame) return;
        if (!over.some(o => catMenu.objs.includes(o))) closeCatMenu();
    });
    scene.input.on('gameobjectover', function(pointer, gameObject) {
        if (draggedItemSprite) return; // dragging a tool (e.g. petting): don't cover the cat with stats
        const catInstance = gameObject.getData('catInstance');
        if (catInstance && catInstance !== clickedCat) {
            catInstance.showStats();
        }
    });

    // Hover out to hide stats (unless clicked)
    scene.input.on('gameobjectout', function(pointer, gameObject) {
        const catInstance = gameObject.getData('catInstance');
        if (catInstance && catInstance !== clickedCat) {
            catInstance.hideStats();
        }
    });

    // Click/tap to toggle stats (persistent)
    scene.input.on('gameobjectdown', function(pointer, gameObject) {
        const catInstance = gameObject.getData('catInstance');
        if (catInstance && typeof openCatMenu === 'function') openCatMenu(scene, catInstance);   // play / pick up / ... (catmenu.js)
        if (catInstance) {
            // If there was a previously clicked cat, hide its stats
            if (clickedCat && clickedCat !== catInstance) {
                clickedCat.hideStats();
            }

            // Toggle stats for this cat
            if (clickedCat === catInstance) {
                catInstance.hideStats();
                clickedCat = null;
            } else {
                catInstance.showStats();
                clickedCat = catInstance;
                catInstance.speak('purr'); // purrs when you pet it
            }
        }
    });

    // Hide stats when clicking on empty space
    scene.input.on('pointerdown', function(pointer) {
        const objectsUnderPointer = scene.input.hitTestPointer(pointer);
        const clickedOnCat = objectsUnderPointer.some(obj => obj.getData('catInstance'));

        if (!clickedOnCat && clickedCat) {
            clickedCat.hideStats();
            clickedCat = null;
        }
    });
}

function update(time, delta) {
    updateOnline(this);              // other players (online.js) keep going while paused
    if (typeof updateVisit === 'function' && !gamePaused) updateVisit(this);   // playing together (visit.js)
    if (typeof updateCalls === 'function' && !gamePaused) updateCalls(this);   // phone calls (call.js)
    if (gamePaused) { cullOffscreen(this); return; }   // Esc pause menu (pause.js); keep sorting new panels onto the right camera
    updateClock(delta);
    wandToy.update();

    // (Arrow keys now walk the keeper: player.js. Drag to pan the camera.)

    // Clean up eaten food
    foodItems = foodItems.filter(food => !food.eaten);

    // Update all cats
    cats.forEach(cat => {
        cat.update(ROOM_WIDTH, ROOM_HEIGHT, foodItems, beds, cats, litterBoxes);
    });
    bunnies.forEach(bunny => bunny.update());
    dogs.forEach(dog => dog.update());
    dogToys.forEach(toy => toy.update());
    smallPets.forEach(pet => pet.update());
    updateSmallPetThings();
    updateAquarium();
    updateFarm();
    updateReptileHouse();
    updateKeeperHome();
    updateDecor();
    cullOffscreen(this); // skip drawing what's off camera (cull.js)
    updateKeeper();
    updatePartner();
    updateLounge(this);    // the flat's lounge (expand.js)
    updatePoliceStation(this); updateFireStation(this); updateHospital(this); updateWedding(this); updateBaby(this); updateAbroad(this); updateCinema(this); updateDuty(this);   // police station + lifeguard/police shifts (jobs.js)
    updateStory(this);     // meeting Leo (story.js)
    updatePhoneGift(this); // Elly gives you a phone after 10 coins (unlocks.js)
    updateShopTrip(this);  // shopping trips (shop.js)
    updateShopRoom();      // the shopkeeper
    updateTown();          // cars, ducks, planes, people (town.js)
    updatePlayer(this);    // you walk the keeper (player.js)
    updateTasks(this);     // to-do list, coins, shop till (stella.js)
    updateEyes(this);      // camera through the keeper's eyes (stella.js)
    updatePhone(this);     // texts arriving (phone.js)
    updateTalk();          // "press Enter to answer" hint (talk.js)
    updateReception(this); // adopters (reception.js)
    updateCafe(this);      // café counter (reception.js)
    updateMeetups(this);   // friends turning up where they said (meetups.js)
    updateStaff(this);     // staff at work (staff.js)
    updateCalendar(this);  // dates, celebrations, holidays (calendar.js)
    updateBoss(this);      // Elly's visits (boss.js)
    updateKittens(this);   // Mars and KitKat (kittens.js)
    updateBathroom(this);  // toilet / wash / teeth meters (bathroom.js)
    updateCatMenu(this);   // the click-a-cat buttons (catmenu.js)
    updateCleaner(this);   // Dot the cleaner (cleaner.js)
    updateCarer(this);     // Priya: feeding rounds and baths (carer.js)
    updatePhotoButton();   // 📷 (photo.js)
    updateDepthLook(this); // character shadows (depth3d.js)
    updateDrive(this);     // driving the car (drive.js)
    updateShopping(this);  // item cards, clothes shop (shopping.js)
    updatePlaces(this);    // post office + Elly's office (places.js)
    updateWorld(this);     // beach + abroad (world.js)
    updateBedtime(this);   // pyjamas, cuddles, fast night, beach day (bedtime.js)
    updateLeoAct(this);    // kiss / hug / pick up from Leo's menu (leomenu.js)
    updatePacking(this);   // holiday suitcases (packing.js)
    if (hayTube) hayTube.update();
}
