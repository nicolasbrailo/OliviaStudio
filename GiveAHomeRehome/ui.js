// ===========================
// UI AND INTERACTION FUNCTIONS
// ===========================

// The top menu has a cat set (food bowls, beds, mop, scoop, bell toy) and a
// bunny set (carrot, lettuce, hay); the petting hand is in both. setMenuArea
// shows the set for the rooms you are looking at (called from setArea).
let catMenuItems = [];
let bunnyMenuItems = [];
let dogMenuItems = [];
let smallMenuItems = [];
let aquaMenuItems = [];
let farmMenuItems = [];
let reptileMenuItems = [];
let menuHand = null;
let menuDividers = null;
// Top bar groups: toys on the left (with the hand), tools on the right
const MENU_TOYS = ['bell', 'hayTube', 'tennisBall', 'exBall'];
const MENU_TOOLS = ['mop', 'scoop', 'brush', 'torch', 'mister'];
let menuInstructions = null;
const MENU_TEXT = {
    cats: 'Food: dining room cabinet. Toys in the basket, broom + scoop on the wall. ✋ pets!',
    bunnies: 'Food: dining room cabinet. The hay tube toy is in the basket. ✋ pets!',
    dogs: 'Food: dining room cabinet. Tennis ball in the basket: throw it for fetch! ✋ pets!',
    small: 'Food: dining room cabinet. Exercise ball in the basket for a ride. ✋ strokes!',
    aquarium: 'Fish food in the cabinet. Torch on the wall: shine it at the sea monkeys!',
    reptiles: 'Crickets + pellets in the cabinet. Spray bottle on the wall: mist the frogs!',
    farm: 'Feed in the cabinet, brush on the wall. ✋ pets. Click eggs to collect!',
    home: 'Your keeper lives up here. They sleep here at night (22:00-06:30).',
    shop: 'Shops: click anything on the shelves or rails to see it, its price, and buy it! 🛍️',
    town: 'Click the ground or use the arrow keys to walk around town!',
    holiday: 'On holiday! ✈️ The staff look after the animals. Fly home by the door, or wait till evening.',
    world: 'Abroad! 🌍 Try the local food stall, take photos 📷, ✈️ Fly home by the door.',
    services: 'Click "Be a …" to start a shift, then walk to people who need help!',
    centre: 'Adopters wait at the desk: walk behind it to fill in the adoption form. Café counter: treats!'
};

function setMenuArea(area) {
    catMenuItems.forEach(item => item.setVisible(area === 'cats'));
    bunnyMenuItems.forEach(item => item.setVisible(area === 'bunnies'));
    dogMenuItems.forEach(item => item.setVisible(area === 'dogs'));
    smallMenuItems.forEach(item => item.setVisible(area === 'small'));
    aquaMenuItems.forEach(item => item.setVisible(area === 'aquarium'));
    farmMenuItems.forEach(item => item.setVisible(area === 'farm'));
    reptileMenuItems.forEach(item => item.setVisible(area === 'reptiles'));
    // Layout (owner asked): toys + the hand on the left, then beds; the broom
    // and other tools on the right. The foods live in the food cabinets
    // (cabinet.js). Thin lines separate the groups.
    const list = { cats: catMenuItems, bunnies: bunnyMenuItems, dogs: dogMenuItems, small: smallMenuItems,
        aquarium: aquaMenuItems, farm: farmMenuItems, reptiles: reptileMenuItems, home: [], shop: [], services: [], town: [], centre: [], holiday: [] }[area] || [];
    const type = item => item.getData('itemType');
    const toys = list.filter(item => MENU_TOYS.includes(type(item)));
    const tools = list.filter(item => MENU_TOOLS.includes(type(item)));
    const middle = list.filter(item => !toys.includes(item) && !tools.includes(item));
    const left = menuHand ? [...toys, menuHand] : toys;
    left.forEach((item, i) => item.setX(70 + i * 52));
    middle.forEach((item, i) => item.setX(70 + (left.length + i) * 52 + 14));
    tools.forEach((item, i) => item.setX(770 - (tools.length - 1 - i) * 52));
    if (menuDividers) {
        menuDividers.clear();
        menuDividers.lineStyle(2, 0x5d7186, 1);
        if (middle.length) {
            const x = 70 + left.length * 52 - 19;
            menuDividers.lineBetween(x, 10, x, 44);
        }
        if (tools.length) {
            const x = 770 - (tools.length - 1) * 52 - 30;
            menuDividers.lineBetween(x, 10, x, 44);
        }
    }
    if (menuInstructions) menuInstructions.setText(MENU_TEXT[area]);
}

function createFoodMenu(scene) {
    const menuY = 30;
    const startX = 70;
    const spacing = 52; // 6 foods + 4 beds + mop + scoop + hand + toy must fit in the 800px menu

    // Create background for menu
    const menuBg = scene.add.graphics();
    menuBg.fillStyle(0x2c3e50, 0.9);
    menuBg.fillRect(0, 0, 800, 70);
    menuBg.setDepth(1000);
    menuBg.setScrollFactor(0); // Fixed to camera
    menuDividers = scene.add.graphics();
    menuDividers.setDepth(1000.5);
    menuDividers.setScrollFactor(0);

    // Create food menu items
    const numFoodItems = Math.min(FOOD_TYPES, 6);
    for (let i = 0; i < numFoodItems; i++) {
        const frameIndex = i;
        const foodIcon = scene.add.sprite(startX + i * spacing, menuY, 'food', frameIndex);
        foodIcon.setScale(0.6);
        foodIcon.setInteractive({ draggable: true });
        foodIcon.setDepth(1001);
        foodIcon.setScrollFactor(0);
        foodIcon.setData('itemType', 'food');
        foodIcon.setData('frameIndex', frameIndex);

        // Add hover effect
        foodIcon.on('pointerover', function() {
            this.setScale(0.7);
        });
        foodIcon.on('pointerout', function() {
            this.setScale(0.6);
        });

        foodMenu.push(foodIcon);
        catMenuItems.push(foodIcon);
    }

    // Create bed menu items
    const bedStartX = startX + numFoodItems * spacing;
    for (let i = 0; i < BED_TYPES; i++) {
        const bedIcon = scene.add.sprite(bedStartX + i * spacing, menuY, 'beds', i);
        bedIcon.setScale(0.4);
        bedIcon.setInteractive({ draggable: true });
        bedIcon.setDepth(1001);
        bedIcon.setScrollFactor(0);
        bedIcon.setData('itemType', 'bed');
        bedIcon.setData('frameIndex', i);

        // Add hover effect
        bedIcon.on('pointerover', function() {
            this.setScale(0.45);
        });
        bedIcon.on('pointerout', function() {
            this.setScale(0.4);
        });

        bedMenu.push(bedIcon);
        catMenuItems.push(bedIcon);
    }

    // Add mop icon for cleaning vomit
    const mopX = bedStartX + BED_TYPES * spacing;
    console.log(`Mop icon position: x=${mopX}, y=${menuY}`);
    const mopIcon = scene.add.text(mopX, menuY, '🧹', {
        fontSize: '40px'
    });
    mopIcon.setOrigin(0.5);
    mopIcon.setInteractive({ draggable: true });
    mopIcon.setDepth(1001);
    mopIcon.setScrollFactor(0);
    mopIcon.setData('itemType', 'mop');
    catMenuItems.push(mopIcon);
    console.log('Mop icon created successfully');

    // Add hover effect
    mopIcon.on('pointerover', function() {
        this.setScale(1.2);
    });
    mopIcon.on('pointerout', function() {
        this.setScale(1.0);
    });

    // Scoop icon for cleaning the litter box
    makeScoopTexture(scene);
    const scoopIcon = scene.add.image(mopX + spacing, menuY, 'scoopIcon');
    scoopIcon.setInteractive({ draggable: true });
    scoopIcon.setDepth(1001);
    scoopIcon.setScrollFactor(0);
    scoopIcon.setData('itemType', 'scoop');
    catMenuItems.push(scoopIcon);
    scoopIcon.on('pointerover', function() {
        this.setScale(1.2);
    });
    scoopIcon.on('pointerout', function() {
        this.setScale(1.0);
    });

    // Hand for petting cats: drag it over a cat and stroke back and forth
    const handIcon = scene.add.text(mopX + 2 * spacing, menuY, '✋', { fontSize: '34px' });
    handIcon.setOrigin(0.5);
    handIcon.setInteractive({ draggable: true });
    handIcon.setDepth(1001);
    handIcon.setScrollFactor(0);
    handIcon.setData('itemType', 'hand');
    menuHand = handIcon;
    handIcon.on('pointerover', function() {
        this.setScale(1.2);
    });
    handIcon.on('pointerout', function() {
        this.setScale(1.0);
    });

    // Wand toy with a bell: wave it in a room and a cat comes to bat it
    makeBellToyTexture(scene);
    const toyIcon = scene.add.image(mopX + 3 * spacing, menuY, 'bellToy');
    toyIcon.setInteractive({ draggable: true });
    toyIcon.setDepth(1001);
    toyIcon.setScrollFactor(0);
    toyIcon.setData('itemType', 'bell');
    catMenuItems.push(toyIcon);
    toyIcon.on('pointerover', function() {
        this.setScale(1.2);
    });
    toyIcon.on('pointerout', function() {
        this.setScale(1.0);
    });

    // Bunny set: carrot, lettuce and hay to drop in the bunny dining room
    makeBunnyFoodTextures(scene);
    BUNNY_FOOD_KINDS.forEach((kind, i) => {
        const icon = scene.add.image(startX + i * spacing, menuY, `bf_${kind}`);
        icon.setInteractive({ draggable: true });
        icon.setDepth(1001);
        icon.setScrollFactor(0);
        icon.setData('itemType', 'bunnyFood');
        icon.setData('frameIndex', kind);
        icon.on('pointerover', function() { this.setScale(1.2); });
        icon.on('pointerout', function() { this.setScale(1.0); });
        icon.setVisible(false);
        bunnyMenuItems.push(icon);
    });
    // Bunny toy: a cardboard tube stuffed with hay
    makeHayTubeTexture(scene);
    const tubeIcon = scene.add.image(startX + BUNNY_FOOD_KINDS.length * spacing, menuY, 'hayTubeIcon');
    tubeIcon.setInteractive({ draggable: true });
    tubeIcon.setDepth(1001);
    tubeIcon.setScrollFactor(0);
    tubeIcon.setData('itemType', 'hayTube');
    tubeIcon.on('pointerover', function() { this.setScale(1.2); });
    tubeIcon.on('pointerout', function() { this.setScale(1.0); });
    tubeIcon.setVisible(false);
    bunnyMenuItems.push(tubeIcon);

    // Dog set: kibble, a bone, a sausage, and the tennis ball for fetch
    makeDogTextures(scene);
    DOG_FOOD_KINDS.forEach((kind, i) => {
        const icon = scene.add.image(startX + i * spacing, menuY, `df_${kind}`);
        icon.setInteractive({ draggable: true });
        icon.setDepth(1001);
        icon.setScrollFactor(0);
        icon.setData('itemType', 'dogFood');
        icon.setData('frameIndex', kind);
        icon.on('pointerover', function() { this.setScale(1.2); });
        icon.on('pointerout', function() { this.setScale(1.0); });
        icon.setVisible(false);
        dogMenuItems.push(icon);
    });
    const ballIcon = scene.add.image(startX + DOG_FOOD_KINDS.length * spacing, menuY, 'tennisBallIcon');
    ballIcon.setInteractive({ draggable: true });
    ballIcon.setDepth(1001);
    ballIcon.setScrollFactor(0);
    ballIcon.setData('itemType', 'tennisBall');
    ballIcon.on('pointerover', function() { this.setScale(1.2); });
    ballIcon.on('pointerout', function() { this.setScale(1.0); });
    ballIcon.setVisible(false);
    dogMenuItems.push(ballIcon);

    // Small pets set: seed mix, sunflower seeds, cucumber, and the exercise ball
    makeSmallPetTextures(scene);
    SMALL_FOOD_KINDS.forEach((kind, i) => {
        const icon = scene.add.image(startX + i * spacing, menuY, `sf_${kind}`);
        icon.setInteractive({ draggable: true });
        icon.setDepth(1001);
        icon.setScrollFactor(0);
        icon.setData('itemType', 'smallFood');
        icon.setData('frameIndex', kind);
        icon.on('pointerover', function() { this.setScale(1.2); });
        icon.on('pointerout', function() { this.setScale(1.0); });
        icon.setVisible(false);
        smallMenuItems.push(icon);
    });
    const exIcon = scene.add.image(startX + SMALL_FOOD_KINDS.length * spacing, menuY, 'exBallIcon');
    exIcon.setInteractive({ draggable: true });
    exIcon.setDepth(1001);
    exIcon.setScrollFactor(0);
    exIcon.setData('itemType', 'exBall');
    exIcon.on('pointerover', function() { this.setScale(1.2); });
    exIcon.on('pointerout', function() { this.setScale(1.0); });
    exIcon.setVisible(false);
    smallMenuItems.push(exIcon);

    // Aquarium set: fish flakes, sea monkey food, a torch
    makeAquariumTextures(scene);
    [['aq_flakes', 'aquaFood', 'flakes'], ['aq_smfood', 'aquaFood', 'smfood'], ['aq_torch', 'torch', null]].forEach(([tex, type, kind], i) => {
        const icon = scene.add.image(startX + i * spacing, menuY, tex);
        icon.setInteractive({ draggable: true });
        icon.setDepth(1001);
        icon.setScrollFactor(0);
        icon.setData('itemType', type);
        icon.setData('frameIndex', kind);
        icon.on('pointerover', function() { this.setScale(1.2); });
        icon.on('pointerout', function() { this.setScale(1.0); });
        icon.setVisible(false);
        aquaMenuItems.push(icon);
    });

    // Farm set: hay, apple, chicken corn, grooming brush
    makeFarmTextures(scene);
    [['fm_hay', 'farmFood', 'hay'], ['fm_apple', 'farmFood', 'apple'], ['fm_corn', 'farmFood', 'corn'], ['fm_brush', 'brush', null]].forEach(([tex, type, kind], i) => {
        const icon = scene.add.image(startX + i * spacing, menuY, tex);
        icon.setInteractive({ draggable: true });
        icon.setDepth(1001);
        icon.setScrollFactor(0);
        icon.setData('itemType', type);
        icon.setData('frameIndex', kind);
        icon.on('pointerover', function() { this.setScale(1.2); });
        icon.on('pointerout', function() { this.setScale(1.0); });
        icon.setVisible(false);
        farmMenuItems.push(icon);
    });

    // Reptile house set: crickets, turtle pellets, the mister
    makeReptileTextures(scene);
    [['re_crickets', 'reptFood', 'crickets'], ['re_pellets', 'reptFood', 'pellets'], ['re_mister', 'mister', null]].forEach(([tex, type, kind], i) => {
        const icon = scene.add.image(startX + i * spacing, menuY, tex);
        icon.setInteractive({ draggable: true });
        icon.setDepth(1001);
        icon.setScrollFactor(0);
        icon.setData('itemType', type);
        icon.setData('frameIndex', kind);
        icon.on('pointerover', function() { this.setScale(1.2); });
        icon.on('pointerout', function() { this.setScale(1.0); });
        icon.setVisible(false);
        reptileMenuItems.push(icon);
    });


    // Add instruction text
    const instructions = scene.add.text(400, 55, MENU_TEXT.cats, {
        fontSize: '14px',
        color: '#ecf0f1'
    });
    instructions.setOrigin(0.5);
    instructions.setDepth(1001);
    instructions.setScrollFactor(0);
    menuInstructions = instructions;
    moveFoodsToCabinets();
    moveToolsIntoRooms();
    setMenuArea('cats');
}

// Draw a litter scoop (slotted head + handle) into a reusable texture
function makeScoopTexture(scene) {
    if (scene.textures.exists('scoopIcon')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Handle
    g.fillStyle(0xc4603f, 1);
    g.fillRoundedRect(19, 2, 6, 18, 3);
    g.fillStyle(0x2c3e50, 1);
    g.fillCircle(22, 6, 1.5); // hanging hole
    // Head
    g.fillStyle(0xe07a5f, 1);
    g.fillRoundedRect(8, 18, 28, 22, 5);
    g.lineStyle(2, 0xb85a43, 1);
    g.strokeRoundedRect(8, 18, 28, 22, 5);
    // Slots for sifting the litter
    g.fillStyle(0x9c4a35, 1);
    for (let i = 0; i < 4; i++) {
        g.fillRect(12 + i * 6, 22, 3, 14);
    }
    g.generateTexture('scoopIcon', 44, 44);
    g.destroy();
}

// Bunny toy icon: the hay-stuffed cardboard tube, lying at an angle
function makeHayTubeTexture(scene) {
    if (scene.textures.exists('hayTubeIcon')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    drawHayTube(g, 22, 22, -0.45, TUBE_HAY_FULL);
    g.generateTexture('hayTubeIcon', 44, 44);
    g.destroy();
}

// Wand toy: a stick with a string, a little gold bell and a red ribbon
function makeBellToyTexture(scene) {
    if (scene.textures.exists('bellToy')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    // Stick
    g.lineStyle(3, 0x9b6b3d, 1);
    g.lineBetween(3, 3, 22, 12);
    // String
    g.lineStyle(1, 0xeeeeee, 1);
    g.lineBetween(22, 12, 30, 28);
    // Ribbon
    g.fillStyle(0xe8414f, 1);
    g.fillTriangle(30, 28, 23, 25, 24, 31);
    g.fillTriangle(30, 28, 37, 25, 36, 31);
    // Bell
    g.fillStyle(0xf2c230, 1);
    g.fillCircle(30, 35, 7);
    g.fillStyle(0xfff0a0, 1);
    g.fillCircle(28, 33, 2);
    g.lineStyle(1, 0x9c7400, 1);
    g.strokeCircle(30, 35, 7);
    g.lineBetween(30, 37, 30, 41); // slit
    g.fillStyle(0x6b4f00, 1);
    g.fillCircle(30, 37, 1.5);
    g.generateTexture('bellToy', 44, 44);
    g.destroy();
}

// Short message that floats up from a point in the world and fades away
function showFloatingText(scene, x, y, message, color = '#ffffff') {
    const text = scene.add.text(x, y, message, {
        fontSize: '16px',
        color,
        stroke: '#000000',
        strokeThickness: 3
    });
    text.setOrigin(0.5);
    text.setDepth(1400);
    scene.tweens.add({
        targets: text,
        y: y - 40,
        alpha: 0,
        duration: 1400,
        ease: 'Sine.easeOut',
        onComplete: () => text.destroy()
    });
}

function setupDragAndDrop(scene) {
    let draggedBedInstance = null; // Track if we're moving an existing bed

    scene.input.on('dragstart', function(pointer, gameObject) {
        // Prevent camera dragging when dragging items
        isCameraDragging = false;
        const itemType = gameObject.getData('itemType');
        const frameIndex = gameObject.getData('frameIndex');
        cabinetDragStart(scene, gameObject);

        if (itemType === 'food') {
            draggedItemSprite = scene.add.sprite(0, 0, 'food', frameIndex);
            draggedItemSprite.setScale(0.6);
            draggedItemType = 'food';
            draggedItemFrame = frameIndex;
            draggedBedInstance = null;
        } else if (itemType === 'bed') {
            draggedItemSprite = scene.add.sprite(0, 0, 'beds', frameIndex);
            draggedItemSprite.setScale(0.5);
            draggedItemType = 'bed';
            draggedItemFrame = frameIndex;
            draggedBedInstance = null;
        } else if (itemType === 'placedBed') {
            // Moving an existing bed
            const bedInstance = gameObject.getData('bedInstance');
            draggedBedInstance = bedInstance;
            draggedItemSprite = scene.add.sprite(0, 0, 'beds', bedInstance.frameIndex);
            draggedItemSprite.setScale(0.5);
            draggedItemType = 'placedBed';
            draggedItemFrame = bedInstance.frameIndex;

            // Hide the original bed sprite while dragging
            bedInstance.sprite.setVisible(false);

            // If a cat is sleeping in this bed, wake them up
            if (bedInstance.occupied) {
                // Find the cat using this bed and wake them up
                for (let cat of cats) {
                    if (cat.currentBed === bedInstance) {
                        cat.wakeUp();
                    }
                }
                bedInstance.occupied = false;
            }
        } else if (itemType === 'mop') {
            draggedItemSprite = scene.add.text(0, 0, '🧹', {
                fontSize: '40px'
            });
            draggedItemSprite.setOrigin(0.5);
            draggedItemType = 'mop';
            draggedItemFrame = null;
            draggedBedInstance = null;
        } else if (itemType === 'scoop') {
            draggedItemSprite = scene.add.image(0, 0, 'scoopIcon');
            draggedItemType = 'scoop';
            draggedItemFrame = null;
            draggedBedInstance = null;
        } else if (itemType === 'bell') {
            // Held by the bell, which hangs at the pointer
            draggedItemSprite = scene.add.image(0, 0, 'bellToy');
            draggedItemSprite.setOrigin(30 / 44, 35 / 44);
            draggedItemSprite.setScale(1.2);
            draggedItemType = 'bell';
            draggedItemFrame = null;
            draggedBedInstance = null;
            wandToy.active = true;
            wandToy.sprite = draggedItemSprite;
            wandToy.x = worldOf(pointer).x;
            wandToy.y = worldOf(pointer).y;
        } else if (itemType === 'hayTube') {
            draggedItemSprite = scene.add.image(0, 0, 'hayTubeIcon');
            draggedItemType = 'hayTube';
            draggedItemFrame = null;
            draggedBedInstance = null;
        } else if (itemType === 'tennisBall' || itemType === 'placedBall') {
            if (itemType === 'placedBall') {
                // Picking the ball up off the floor (or out of a dog's mouth)
                const ball = gameObject.getData('ballInstance');
                if (ball) {
                    if (ball.carrier) ball.carrier.dropToy();
                    dogs.forEach(d => { if (d.task && d.task.toy === ball) { d.task = null; d.sitFor(30); } });
                    ball.destroy();
                    if (fetchBall === ball) fetchBall = null;
                }
            }
            draggedItemSprite = scene.add.image(0, 0, 'tennisBallIcon');
            draggedItemSprite.setScale(0.6);
            draggedItemType = 'tennisBall';
            draggedItemFrame = null;
            draggedBedInstance = null;
        } else if (itemType === 'reptFood' || itemType === 'mister') {
            draggedItemSprite = scene.add.image(0, 0, itemType === 'mister' ? 're_mister' : `re_${frameIndex}`);
            draggedItemType = itemType;
            draggedItemFrame = frameIndex;
            draggedBedInstance = null;
        } else if (itemType === 'farmFood' || itemType === 'brush') {
            draggedItemSprite = scene.add.image(0, 0, itemType === 'brush' ? 'fm_brush' : `fm_${frameIndex}`);
            draggedItemType = itemType;
            draggedItemFrame = frameIndex;
            draggedBedInstance = null;
        } else if (itemType === 'aquaFood' || itemType === 'torch') {
            draggedItemSprite = scene.add.image(0, 0, itemType === 'torch' ? 'aq_torch' : `aq_${frameIndex}`);
            draggedItemType = itemType;
            draggedItemFrame = frameIndex;
            draggedBedInstance = null;
        } else if (itemType === 'smallFood') {
            draggedItemSprite = scene.add.image(0, 0, `sf_${frameIndex}`);
            draggedItemType = 'smallFood';
            draggedItemFrame = frameIndex;
            draggedBedInstance = null;
        } else if (itemType === 'exBall') {
            draggedItemSprite = scene.add.image(0, 0, 'exBallIcon');
            draggedItemType = 'exBall';
            draggedItemFrame = null;
            draggedBedInstance = null;
        } else if (itemType === 'dogFood') {
            draggedItemSprite = scene.add.image(0, 0, `df_${frameIndex}`);
            draggedItemType = 'dogFood';
            draggedItemFrame = frameIndex;
            draggedBedInstance = null;
        } else if (itemType === 'bunnyFood') {
            draggedItemSprite = scene.add.image(0, 0, `bf_${frameIndex}`);
            draggedItemType = 'bunnyFood';
            draggedItemFrame = frameIndex;
            draggedBedInstance = null;
        } else if (itemType === 'hand') {
            draggedItemSprite = scene.add.text(0, 0, '✋', { fontSize: '40px' });
            draggedItemSprite.setOrigin(0.5);
            draggedItemType = 'hand';
            draggedItemFrame = null;
            draggedBedInstance = null;
        }

        if (draggedItemSprite) {
            draggedItemSprite.setDepth(2000);
            draggedItemSprite.setAlpha(0.8);
            draggedItemSprite.setScrollFactor(0);
            draggedItemSprite.x = pointer.x;
            draggedItemSprite.y = pointer.y;
        }
    });

    scene.input.on('drag', function(pointer, gameObject, dragX, dragY) {
        if (draggedItemSprite) {
            draggedItemSprite.x = pointer.x;
            draggedItemSprite.y = pointer.y;
        }

        // Waving the wand toy: the cat logic follows wandToy; quick waves jingle
        if (draggedItemType === 'bell') {
            wandToy.x = worldOf(pointer).x;
            wandToy.y = worldOf(pointer).y;
            if (pointer.velocity.length() > 12) CatSounds.bell(0.4, 300); // soft jingle, not too often
        }

        if (draggedItemType === 'torch') setAquariumTorch(worldOf(pointer).x, worldOf(pointer).y);
        if (draggedItemType === 'mister') mistReptiles(scene, worldOf(pointer).x, worldOf(pointer).y);
        if (draggedItemType === 'brush' && draggedItemSprite) {
            // Grooming: brush strokes over a farm animal
            const animal = farmAnimals.find(a => a.sprite.visible && a.sprite.getBounds().contains(worldOf(pointer).x, worldOf(pointer).y));
            if (animal) animal.brush();
            draggedItemSprite.setAngle(animal ? Phaser.Math.Clamp(pointer.velocity.x * 0.8, -25, 25) : 0);
        }

        // Petting: stroking the hand over a cat makes it purr
        if (draggedItemType === 'hand' && draggedItemSprite && (currentRoomKey === 'aquarium' || currentRoomKey === 'reptiles')) {
            // In the aquarium / reptile house the hand taps the glass
            const tapping = currentRoomKey === 'aquarium' ? tapAquarium(scene, worldOf(pointer).x, worldOf(pointer).y)
                : touchReptiles(scene, worldOf(pointer).x, worldOf(pointer).y);
            draggedItemSprite.setAlpha(tapping ? 1 : 0.8);
        } else if (draggedItemType === 'hand' && draggedItemSprite) {
            const cat = cats.find(c => c.sprite.visible &&
                c.sprite.getBounds().contains(worldOf(pointer).x, worldOf(pointer).y));
            const bunny = !cat && bunnies.find(b => b.sprite.visible &&
                b.sprite.getBounds().contains(worldOf(pointer).x, worldOf(pointer).y));
            if (bunny) bunny.pet();
            const dog = !cat && !bunny && dogs.find(d => d.sprite.visible &&
                d.sprite.getBounds().contains(worldOf(pointer).x, worldOf(pointer).y));
            if (dog) dog.pet();
            const small = !cat && !bunny && !dog && smallPets.find(p => p.sprite.visible &&
                p.sprite.getBounds().contains(worldOf(pointer).x, worldOf(pointer).y));
            if (small) small.pet();
            const farmer = !cat && !bunny && !dog && !small && farmAnimals.find(a => a.sprite.visible &&
                a.sprite.getBounds().contains(worldOf(pointer).x, worldOf(pointer).y));
            if (farmer) farmer.pet();
            if (cat || bunny || dog || small || farmer) {
                if (cat) cat.pet();
                // Tilt the hand with the stroke direction
                draggedItemSprite.setAngle(Phaser.Math.Clamp(pointer.velocity.x * 0.8, -25, 25));
                draggedItemSprite.setAlpha(1);
            } else {
                draggedItemSprite.setAngle(0);
                draggedItemSprite.setAlpha(0.8);
            }
        }
    });

    scene.input.on('dragend', function(pointer, gameObject) {
        cabinetDragEnd(gameObject);
        if (draggedItemType === 'bell') {
            // Toy put away: whichever cat was playing wanders off
            wandToy.active = false;
            wandToy.sprite = null;
        }
        if (draggedItemType === 'torch') setAquariumTorch(null);
        if (draggedItemSprite && draggedItemType !== null) {
            // Check if dropped in valid area (below menu)
            if (pointer.y > 70) {
                const worldX = worldOf(pointer).x;
                const worldY = worldOf(pointer).y;
                const gridPos = ISO.toGrid(worldX, worldY);
                if (draggedItemType === 'aquaFood') feedAquarium(scene, draggedItemFrame, worldX, worldY);
                if (draggedItemType === 'reptFood') feedReptiles(scene, draggedItemFrame, worldX, worldY);

                console.log(`Dropped ${draggedItemType} at world: (${worldX.toFixed(2)}, ${worldY.toFixed(2)}), grid: (${gridPos.x}, ${gridPos.y})`);

                // Check the item was dropped inside a room that allows it:
                // food only in the dining room, beds only in the playroom,
                // the mop anywhere
                const room = roomAt(gridPos.x, gridPos.y);
                const allowedRoom = {
                    food: 'dining', bed: 'play', placedBed: 'play', bunnyFood: 'bunnyDining', dogFood: 'dogDining', smallFood: 'smallDining'
                }[draggedItemType];
                const toyOk = (draggedItemType !== 'hayTube' || (room && areaOf(room.key) === 'bunnies')) &&
                    (draggedItemType !== 'tennisBall' || (room && areaOf(room.key) === 'dogs')) &&
                    (draggedItemType !== 'exBall' || (room && areaOf(room.key) === 'small')) &&
                    draggedItemType !== 'aquaFood' && draggedItemType !== 'torch' && draggedItemType !== 'brush' &&
                    draggedItemType !== 'reptFood' && draggedItemType !== 'mister' &&
                    (draggedItemType !== 'farmFood' || (room && areaOf(room.key) === 'farm'));
                if (room && toyOk && (!allowedRoom || room.key === allowedRoom)) {

                    if (draggedItemType === 'farmFood') {
                        const sx = worldX, sy = worldY;
                        const gx = (sx / (ISO.TILE_WIDTH / 2) + sy / (ISO.TILE_HEIGHT / 2)) / 2;
                        const gy = (sy / (ISO.TILE_HEIGHT / 2) - sx / (ISO.TILE_WIDTH / 2)) / 2;
                        dropFarmFood(scene, room.key, gx, gy, draggedItemFrame);
                    } else if (draggedItemType === 'smallFood' || draggedItemType === 'exBall') {
                        const sx = worldX, sy = worldY;
                        const gx = (sx / (ISO.TILE_WIDTH / 2) + sy / (ISO.TILE_HEIGHT / 2)) / 2;
                        const gy = (sy / (ISO.TILE_HEIGHT / 2) - sx / (ISO.TILE_WIDTH / 2)) / 2;
                        if (draggedItemType === 'exBall') dropExerciseBall(scene, room.key, gx, gy);
                        else dropSmallFood(scene, gx, gy, draggedItemFrame);
                    } else if (draggedItemType === 'tennisBall' || draggedItemType === 'dogFood') {
                        const sx = worldX, sy = worldY;
                        const gx = (sx / (ISO.TILE_WIDTH / 2) + sy / (ISO.TILE_HEIGHT / 2)) / 2;
                        const gy = (sy / (ISO.TILE_HEIGHT / 2) - sx / (ISO.TILE_WIDTH / 2)) / 2;
                        if (draggedItemType === 'tennisBall') {
                            throwBall(scene, room.key, gx, gy);
                        } else {
                            dogFoods.push(new DogFood(scene, gx, gy, draggedItemFrame));
                            // Peckish dogs come running; one in the room barks with excitement
                            dogs.forEach(d => { if (d.hunger > 20 && d.isFree()) { d.hunger = Math.max(d.hunger, 61); d.timer = 0; } });
                            const fan = dogs.find(d => d.room === 'dogDining' && d.state !== 'sleep' && d.sprite.visible);
                            if (fan) fan.bark(1);
                        }
                    } else if (draggedItemType === 'hayTube') {
                        // Any bunny room; a new tube replaces the old one (freshly stuffed)
                        const sx = worldX, sy = worldY;
                        const gx = (sx / (ISO.TILE_WIDTH / 2) + sy / (ISO.TILE_HEIGHT / 2)) / 2;
                        const gy = (sy / (ISO.TILE_HEIGHT / 2) - sx / (ISO.TILE_WIDTH / 2)) / 2;
                        dropHayTube(scene, room.key, gx, gy);
                    } else if (draggedItemType === 'bunnyFood') {
                        // Drop exactly where released (fractional grid position)
                        const sx = worldX, sy = worldY;
                        const gx = (sx / (ISO.TILE_WIDTH / 2) + sy / (ISO.TILE_HEIGHT / 2)) / 2;
                        const gy = (sy / (ISO.TILE_HEIGHT / 2) - sx / (ISO.TILE_WIDTH / 2)) / 2;
                        bunnyFoods.push(new BunnyFood(scene, gx, gy, draggedItemFrame));
                        // Bunnies that fancy a snack come over; the ones in the room squeak with excitement
                        bunnies.forEach(b => { if (b.hunger > 25 && b.state === 'sit') b.hunger = Math.max(b.hunger, 61); });
                        const fan = bunnies.find(b => b.room === 'bunnyDining' && b.state !== 'rest' && b.sprite.visible);
                        if (fan) fan.squeak(2);
                    } else if (draggedItemType === 'food') {
                        const food = new Food(scene, gridPos.x, gridPos.y, draggedItemFrame, true);
                        foodItems.push(food);
                    } else if (draggedItemType === 'bed' || draggedItemType === 'placedBed') {
                        if (draggedBedInstance) {
                            // Moving existing bed - remove old one and create new one at new position
                            const index = beds.indexOf(draggedBedInstance);
                            if (index > -1) {
                                beds.splice(index, 1);
                            }
                            draggedBedInstance.sprite.destroy();
                        }
                        // Create new bed at dropped location
                        const bed = new Bed(scene, gridPos.x, gridPos.y, draggedItemFrame);
                        beds.push(bed);
                    } else if (draggedItemType === 'mop') {
                        // Check if mop is near any vomit splatters
                        let cleanedCount = 0;
                        vomitSplatters = vomitSplatters.filter(vomit => {
                            const vomitGridX = vomit.getData('gridX');
                            const vomitGridY = vomit.getData('gridY');
                            const distance = Math.sqrt(
                                Math.pow(gridPos.x - vomitGridX, 2) +
                                Math.pow(gridPos.y - vomitGridY, 2)
                            );

                            if (distance < 2.0) {
                                // Close enough to clean
                                console.log(`Cleaning vomit at (${vomitGridX}, ${vomitGridY})`);
                                vomit.destroy();
                                cleanedCount++;
                                return false; // Remove from array
                            }
                            return true; // Keep in array
                        });

                        // filter() made a new array: keep the scene's reference
                        // in sync, or vomit created later (Cat.throwUp pushes to
                        // scene.vomitSplatters) could never be cleaned up.
                        scene.vomitSplatters = vomitSplatters;

                        if (cleanedCount > 0) {
                            console.log(`Cleaned ${cleanedCount} vomit splatter(s)!`);
                        } else {
                            console.log('No vomit nearby to clean');
                        }
                    } else if (draggedItemType === 'scoop') {
                        // Drop the scoop on a litter box to scoop it clean
                        const box = litterBoxes.find(lb => lb.containsPoint(worldX, worldY));
                        if (box) {
                            const scooped = box.clean();
                            const top = box.point(box.gridX, box.gridY, 50);
                            if (scooped > 0) {
                                showFloatingText(scene, top.x, top.y, '✨ Scooped clean!', '#fff4a8');
                            } else {
                                showFloatingText(scene, top.x, top.y, 'Already clean');
                            }
                            console.log(`Scooped ${scooped} waste from the litter box`);
                        } else {
                            console.log('Scoop dropped away from the litter box');
                        }
                    }
                } else {
                    console.log(`${draggedItemType} placement out of bounds: grid (${gridPos.x}, ${gridPos.y})`);
                    // Say where food has to go
                    const where = { food: 'the cats\' dining room', bunnyFood: 'the bunnies\' dining room', dogFood: 'the dogs\' dining room',
                        smallFood: 'the small pets\' dining room', farmFood: 'the barn or the paddock' }[draggedItemType];
                    if (where) showFloatingText(scene, worldX, worldY - 20, `Food goes in ${where}`, '#ffe08a');
                    // If it was a placed bed that's out of bounds, restore it
                    if (draggedBedInstance) {
                        draggedBedInstance.sprite.setVisible(true);
                    }
                }
            } else {
                // Dropped in menu area - restore bed if it was a placed bed
                if (draggedBedInstance) {
                    draggedBedInstance.sprite.setVisible(true);
                }
            }

            // Clean up dragged sprite
            draggedItemSprite.destroy();
            draggedItemSprite = null;
            draggedItemType = null;
            draggedItemFrame = null;
            draggedBedInstance = null;
        }
    });
}

// World position under the pointer, always through the main (world) camera:
// with "Stella's eyes" a second camera draws the buttons, so pointer.worldX
// can belong to that camera instead
function worldOf(pointer) {
    return gameScene.cameras.main.getWorldPoint(pointer.x, pointer.y);
}
