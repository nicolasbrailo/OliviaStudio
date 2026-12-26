// ===========================
// FOOD CLASS
// ===========================

class Food {
    constructor(scene, gridX, gridY, frameIndex, isFresh = false) {
        this.scene = scene;
        this.gridX = gridX;
        this.gridY = gridY;
        this.eaten = false;
        this.isFresh = isFresh; // Newly placed food attracts cats
        this.claimed = false; // A cat is heading to this food

        // Create food sprite
        const pos = ISO.toScreen(gridX, gridY);
        this.sprite = scene.add.sprite(pos.x, pos.y, 'food', frameIndex);
        this.sprite.setOrigin(0.5, 0.8);
        this.sprite.setScale(0.6); // Adjusted for 64x64 sprites
        this.sprite.setDepth(50 + gridX + gridY);
    }

    checkCollision(cat) {
        if (this.eaten) return false;

        const distance = Math.sqrt(
            Math.pow(cat.gridX - this.gridX, 2) +
            Math.pow(cat.gridY - this.gridY, 2)
        );

        return distance < 0.5;
    }

    eat() {
        if (!this.eaten) {
            this.eaten = true;
            this.sprite.destroy();
        }
    }
}

// ===========================
// BED CLASS
// ===========================

class Bed {
    constructor(scene, gridX, gridY, frameIndex) {
        this.scene = scene;
        this.gridX = gridX;
        this.gridY = gridY;
        this.occupied = false; // Is a cat sleeping in this bed
        this.frameIndex = frameIndex;

        // Create bed sprite
        const pos = ISO.toScreen(gridX, gridY);
        this.sprite = scene.add.sprite(pos.x, pos.y, 'beds', frameIndex);
        this.sprite.setOrigin(0.5, 0.8);
        this.sprite.setScale(0.5); // Adjusted for 120x92 sprites
        this.sprite.setDepth(50 + gridX + gridY);

        // Make bed interactive and draggable
        this.sprite.setInteractive({ draggable: true });
        this.sprite.setData('itemType', 'placedBed');
        this.sprite.setData('bedInstance', this);

        // Add hover effect
        this.sprite.on('pointerover', function() {
            if (!this.getData('bedInstance').occupied) {
                this.setTint(0xcccccc);
            }
        });
        this.sprite.on('pointerout', function() {
            this.clearTint();
        });
    }

    checkNearby(cat) {
        const distance = Math.sqrt(
            Math.pow(cat.gridX - this.gridX, 2) +
            Math.pow(cat.gridY - this.gridY, 2)
        );

        return distance < 1.0; // Slightly larger range than food
    }

    // Screen point in the middle of the cushion, where a sleeping cat lies.
    // The cushion sits ~27px above the sprite's anchor in the 118x90 frame (x0.5 scale).
    cushionPoint() {
        return { x: this.sprite.x, y: this.sprite.y - 13 };
    }
}

// ===========================
// CARPET CLASS
// ===========================

class Carpet {
    constructor(scene, gridX, gridY, frameIndex) {
        this.scene = scene;
        this.gridX = gridX;
        this.gridY = gridY;

        // Create carpet sprite
        const pos = ISO.toScreen(gridX, gridY);
        this.sprite = scene.add.sprite(pos.x, pos.y, 'carpets', frameIndex);
        this.sprite.setOrigin(0.5, 0.8);
        this.sprite.setScale(0.5); // Adjusted for 143x96 sprites
        this.sprite.setAngle(-45); // Rotate to match isometric direction
        this.sprite.setDepth(5 + gridX + gridY); // Above floor (0) but below furniture (50+)
    }
}

// ===========================
// LITTERBOX CLASS
// ===========================

// A hooded litter box on a mat: tray, hood with an arched entrance showing
// the litter pebbles inside, a carry handle, vents, a few spilled pebbles and
// a scoop. Cats walk to the entrance and disappear inside while using it.
// Waste is hidden inside; once it builds up, stink lines float above the hood.
class LitterBox {
    constructor(scene, gridX, gridY) {
        this.scene = scene;
        this.gridX = gridX;
        this.gridY = gridY;
        this.occupied = false; // Is a cat using this litter box
        this.waste = []; // 'poop' / 'pee' entries, hidden under the hood
        this.stink = null;

        // Where cats stand to go in: just in front of the arched entrance
        this.entrance = { x: gridX, y: gridY + 0.75 };

        this.graphics = scene.add.graphics();
        this.graphics.setDepth(50 + gridX + gridY);
        this.sprite = this.graphics;
        this.draw();

        // Cat flap hanging in the entrance; drawn separately so it can swing
        this.flap = scene.add.graphics();
        this.flap.setDepth(50.2 + gridX + gridY);
        this.flapTween = null;
        this.drawFlap(0);
        console.log(`Created litter box at grid (${gridX}, ${gridY})`);
    }

    // Screen point for a grid position, raised `h` pixels above the floor
    point(gx, gy, h = 0) {
        const p = ISO.toScreen(gx, gy);
        return { x: p.x, y: p.y - h };
    }

    fillPoly(g, color, points, alpha = 1) {
        g.fillStyle(color, alpha);
        g.fillPoints(points, true);
    }

    draw() {
        const g = this.graphics;
        const { gridX: gx, gridY: gy } = this;
        const P = (x, y, h) => this.point(x, y, h);

        // Footprint corners: A back, B right, C front, D left
        const x0 = gx - 0.55, x1 = gx + 0.55, y0 = gy - 0.4, y1 = gy + 0.4;
        const TRAY_H = 10, HOOD_H = 44;

        // Repeatable "random" numbers so the pebbles look the same every time
        let seed = gx * 73 + gy * 151 + 7;
        const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

        // Mat under the box
        const m = 0.35;
        this.fillPoly(g, 0x5b6770, [P(x0 - m, y0 - m, 0), P(x1 + m, y0 - m, 0), P(x1 + m, y1 + m, 0), P(x0 - m, y1 + m, 0)]);
        g.lineStyle(1, 0x7d8a93, 1);
        g.strokePoints([P(x0 - m + 0.08, y0 - m + 0.08, 0), P(x1 + m - 0.08, y0 - m + 0.08, 0),
            P(x1 + m - 0.08, y1 + m - 0.08, 0), P(x0 - m + 0.08, y1 + m - 0.08, 0)], true);

        // Tray (bottom part): the two faces towards the viewer
        this.fillPoly(g, 0x3b8f8c, [P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, TRAY_H), P(x1, y0, TRAY_H)]); // right
        this.fillPoly(g, 0x46a3a0, [P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, TRAY_H), P(x0, y1, TRAY_H)]); // front

        // Hood (cover) on top of the tray
        this.fillPoly(g, 0x6fb7b4, [P(x1, y0, TRAY_H), P(x1, y1, TRAY_H), P(x1, y1, HOOD_H - 6), P(x1, y0, HOOD_H - 6)]); // right
        this.fillPoly(g, 0x86cbc8, [P(x0, y1, TRAY_H), P(x1, y1, TRAY_H), P(x1, y1, HOOD_H - 6), P(x0, y1, HOOD_H - 6)]); // front
        // Rounded-looking top: a bevel strip then the flat top
        this.fillPoly(g, 0x97d4d1, [P(x0, y1, HOOD_H - 6), P(x1, y1, HOOD_H - 6), P(x1 - 0.08, y1 - 0.08, HOOD_H), P(x0 + 0.04, y1 - 0.08, HOOD_H)]);
        this.fillPoly(g, 0x8ac6c3, [P(x1, y1, HOOD_H - 6), P(x1, y0, HOOD_H - 6), P(x1 - 0.08, y0 + 0.04, HOOD_H), P(x1 - 0.08, y1 - 0.08, HOOD_H)]);
        this.fillPoly(g, 0xa6deda, [P(x0 + 0.04, y0 + 0.04, HOOD_H), P(x1 - 0.08, y0 + 0.04, HOOD_H), P(x1 - 0.08, y1 - 0.08, HOOD_H), P(x0 + 0.04, y1 - 0.08, HOOD_H)]);

        // Seam where the hood clips onto the tray
        g.lineStyle(2, 0x2f7471, 1);
        g.strokePoints([P(x0, y1, TRAY_H), P(x1, y1, TRAY_H), P(x1, y0, TRAY_H)], false);

        // Arched entrance on the front face; litter pebbles visible at the bottom
        const F = (u, v) => { // point on the front face: u along it (0..1), v height
            const p = P(x0 + (x1 - x0) * u, y1, v);
            return p;
        };
        const arch = [F(0.28, TRAY_H + 2)];
        for (let i = 0; i <= 12; i++) {
            const t = Math.PI * i / 12;
            arch.push(F(0.5 - 0.22 * Math.cos(t), TRAY_H + 16 + 10 * Math.sin(t)));
        }
        arch.push(F(0.72, TRAY_H + 2));
        this.fillPoly(g, 0x22302f, arch); // dark inside
        this.fillPoly(g, 0xd9cfb8, [F(0.29, TRAY_H + 2), F(0.71, TRAY_H + 2), F(0.71, TRAY_H + 8), F(0.29, TRAY_H + 8)]); // litter
        const pebbleColors = [0xbfb39a, 0xeee6d2, 0xa8a08c, 0xcfc4ab];
        for (let i = 0; i < 22; i++) {
            const p = F(0.3 + rand() * 0.4, TRAY_H + 2.5 + rand() * 5);
            g.fillStyle(pebbleColors[i % pebbleColors.length], 1);
            g.fillCircle(p.x, p.y, 0.8 + rand() * 0.8);
        }
        g.lineStyle(2, 0x5aa5a2, 1);
        g.strokePoints(arch, false);
        this.frontFacePoint = F; // used by drawFlap()
        this.TRAY_H = TRAY_H;

        // Carry handle slot on top
        const top = P(gx - 0.02, gy - 0.02, HOOD_H);
        g.fillStyle(0x4e9592, 1);
        g.fillEllipse(top.x, top.y, 20, 6);
        g.fillStyle(0x2f6563, 1);
        g.fillEllipse(top.x, top.y + 1, 14, 3);

        // Air vents on the right face
        g.lineStyle(2, 0x4e9592, 1);
        for (let i = 0; i < 4; i++) {
            const yy = y0 + 0.2 + i * 0.13;
            const a = P(x1, yy, HOOD_H - 14), b = P(x1, yy, HOOD_H - 22);
            g.lineBetween(a.x, a.y, b.x, b.y);
        }

        // A few pebbles kicked out onto the mat in front of the entrance
        for (let i = 0; i < 9; i++) {
            const p = P(gx - 0.3 + rand() * 0.6, y1 + 0.08 + rand() * 0.25, 0);
            g.fillStyle(pebbleColors[i % pebbleColors.length], 1);
            g.fillCircle(p.x, p.y, 1 + rand() * 0.8);
        }

        // Scoop leaning beside the box
        const s0 = P(x1 + 0.12, gy + 0.05, 0), s1 = P(x1 + 0.3, gy + 0.05, 0), s2 = P(x1 + 0.3, gy + 0.3, 0), s3 = P(x1 + 0.12, gy + 0.3, 0);
        this.fillPoly(g, 0xe07a5f, [s0, s1, s2, s3]);
        g.lineStyle(1, 0xb85a43, 1);
        for (let i = 1; i <= 2; i++) {
            const a = P(x1 + 0.12 + i * 0.06, gy + 0.08, 0), b = P(x1 + 0.12 + i * 0.06, gy + 0.27, 0);
            g.lineBetween(a.x, a.y, b.x, b.y);
        }
        const h0 = P(x1 + 0.21, gy + 0.3, 0), h1 = P(x1 + 0.21, gy + 0.62, 0);
        g.lineStyle(3, 0xe07a5f, 1);
        g.lineBetween(h0.x, h0.y, h1.x, h1.y);
    }

    // Draw the cat flap swung by `open`: 0 = hanging closed, 1 = swung out
    // towards the viewer, negative = swung into the box
    drawFlap(open) {
        const F = this.frontFacePoint;
        const vHinge = this.TRAY_H + 22, vBottom = this.TRAY_H + 3;
        const L = vHinge - vBottom;
        const angle = open * Math.PI * 0.42;
        const hingeL = F(0.33, vHinge), hingeR = F(0.67, vHinge);
        // Bottom corner of the flap below a hinge point, rotated around the hinge
        const swing = (hinge, u) => {
            const rest = F(u, vBottom);
            const dx = rest.x - hinge.x, dy = rest.y - hinge.y;
            return {
                x: hinge.x + Math.cos(angle) * dx - Math.sin(angle) * 0.7 * L,
                y: hinge.y + Math.cos(angle) * dy + Math.sin(angle) * 0.35 * L
            };
        };
        const bottomR = swing(hingeR, 0.69), bottomL = swing(hingeL, 0.31);

        const g = this.flap;
        g.clear();
        g.fillStyle(0x4d7f7c, 0.85); // smoky plastic
        g.fillPoints([hingeL, hingeR, bottomR, bottomL], true);
        g.lineStyle(1.5, 0x9fd8d5, 1);
        g.strokePoints([hingeL, hingeR, bottomR, bottomL], true);
        // Shine across the plastic
        g.lineStyle(1, 0xd8f3f1, 0.6);
        g.lineBetween(hingeL.x + (bottomL.x - hingeL.x) * 0.25 + 3, hingeL.y + (bottomL.y - hingeL.y) * 0.25,
            hingeL.x + (bottomR.x - hingeL.x) * 0.6, hingeL.y + (bottomR.y - hingeL.y) * 0.6);
        // Hinge bar
        g.lineStyle(2, 0x2f6563, 1);
        g.lineBetween(hingeL.x - 1, hingeL.y, hingeR.x + 1, hingeR.y);
    }

    // Swing the flap as a cat goes through: out, back in, settling to rest
    swingFlap() {
        if (this.flapTween) this.flapTween.stop();
        const state = { t: 0 };
        this.flapTween = this.scene.tweens.add({
            targets: state,
            t: 1,
            duration: 1100,
            onUpdate: () => this.drawFlap(Math.sin(state.t * Math.PI * 3) * (1 - state.t)),
            onComplete: () => this.drawFlap(0)
        });
    }

    // True if a world point is on the litter box picture (used for the scoop)
    containsPoint(worldX, worldY) {
        const c = this.point(this.gridX, this.gridY, 22);
        return Math.abs(worldX - c.x) < 45 && Math.abs(worldY - c.y) < 40;
    }

    // Scoop out all the waste and stop the stink. Returns how much was removed.
    clean() {
        const removed = this.waste.length;
        this.waste = [];
        if (this.stink) {
            this.scene.tweens.killTweensOf(this.stink);
            this.stink.destroy();
            this.stink = null;
        }
        return removed;
    }

    checkNearby(cat) {
        const distance = Math.sqrt(
            Math.pow(cat.gridX - this.entrance.x, 2) +
            Math.pow(cat.gridY - this.entrance.y, 2)
        );

        return distance < 0.5;
    }

    addWaste(scene, type) {
        this.waste.push(type);
        if (this.waste.length >= 3) {
            this.showStink();
        }
    }

    // Wavy green lines rising from the hood when the box is dirty
    showStink() {
        if (this.stink) return;
        const top = this.point(this.gridX, this.gridY, 44);
        const g = this.scene.add.graphics();
        g.lineStyle(2, 0x8fbf4a, 0.9);
        for (const dx of [-12, 0, 12]) {
            g.beginPath();
            for (let i = 0; i <= 10; i++) {
                const y = -i * 2.4;
                const x = dx + Math.sin(i * 0.9 + dx) * 3;
                if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
            }
            g.strokePath();
        }
        g.setPosition(top.x, top.y - 6);
        g.setDepth(51 + this.gridX + this.gridY);
        this.scene.tweens.add({
            targets: g,
            y: top.y - 16,
            alpha: { from: 1, to: 0.2 },
            duration: 1400,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        this.stink = g;
    }
}

// ===========================
// CAT CLASS
// ===========================

class Cat {
    constructor(scene, gridX, gridY, catType, name = null) {
        this.scene = scene;
        this.gridX = gridX;
        this.gridY = gridY;
        this.catType = catType;
        this.speed = 0.02;
        this.runSpeed = 0.04; // Faster when running to fresh food
        this.targetX = gridX;
        this.targetY = gridY;
        this.waitTimer = 0;
        this.treeActivity = null; // 'scratch' | 'bat' | 'perch' | 'hide' while using a cat tree
        this.treeTimer = 0;
        this.currentTree = null;
        this.pendingTree = null;  // { tree, activity } while walking to a cat tree
        this.voicePitch = 0.8 + Math.random() * 0.5; // each cat sounds a bit different
        this.voiceTimer = 300 + Math.floor(Math.random() * 1500); // frames until it next meows/purrs
        this.room = 'play'; // key of ROOMS (game.js) the cat is in
        this.route = null;  // { room, x, y } when walking to another room
        this.isMoving = false;
        this.isEating = false;
        this.eatingTimer = 0;
        this.targetFood = null; // The food this cat is heading towards
        this.isSleeping = false;
        this.sleepTimer = 0;
        this.currentBed = null;
        this.targetBed = null; // free bed this tired cat is walking to
        this.isPlaying = false;
        this.playTimer = 0;
        this.playPartner = null; // Another cat to play with
        this.playCooldown = 0; // Cooldown period after playing
        this.playMode = null;  // 'chase' or 'fight' while isPlaying
        this.playRole = null;  // chase: 'leader' (runs) or 'chaser'
        this.chaseTarget = null;
        this.fightCloud = null;
        this.fleeTimer = 0;    // frames of running away after a fight
        this.toyMode = false;  // playing with the wand toy (game.js wandToy)
        this.toyHits = 0;
        this.toyHitsWanted = 0;
        this.toySwipeTimer = 0;
        this.toyCooldown = 0;  // frames before this cat will play with the toy again
        this.gardenPlay = null;   // { toy, phase, ... } while playing with a garden toy (garden.js)
        this.gardenCooldown = 0;
        this.sleepIndicator = null; // Text showing "Zzzz"
        this.playIndicator = null; // Text showing "!"
        this.sickIndicator = null; // Text showing sick status

        // Litter box system
        this.foodEatenCount = 0; // Tracks number of food items eaten
        this.needsLitterBox = false; // True when cat has eaten 5 food items
        this.isUsingLitterBox = false;
        this.litterBoxTimer = 0;
        this.currentLitterBox = null;

        // Stats
        // Shelter cats start without a name; an adopter names them later.
        this.name = name;
        this.hunger = 0; // 0 = full, 100 = starving
        this.tiredness = 0; // 0 = energetic, 100 = exhausted
        this.isSick = false;
        this.sickTimer = 0;
        this.statsUI = null; // UI container for stats display
        this.showingStats = false;

        // Create cat sprite with animation
        const pos = ISO.toScreen(gridX, gridY);
        this.sprite = scene.add.sprite(pos.x, pos.y, `${catType}_idle`);
        this.sprite.setOrigin(0.5, 0.8); // Anchor at bottom center
        this.sprite.setScale(1.5); // Make cats a bit bigger
        this.sprite.setDepth(100 + gridX + gridY); // Set depth above floor

        // Make sprite interactive for stats display
        this.sprite.setInteractive();
        this.sprite.setData('catInstance', this);

        // Play idle animation
        this.sprite.play(`${catType}_idle_anim`);
    }

    // Name to show/log: the cat's name once it has one, otherwise its coat
    get label() {
        return this.name || CAT_TYPES[this.catType]?.label || this.catType;
    }

    showSleepIndicator() {
        if (!this.sleepIndicator) {
            this.sleepIndicator = this.scene.add.text(this.sprite.x, this.sprite.y - 40, 'Zzzz', {
                fontSize: '16px',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 2
            });
            this.sleepIndicator.setOrigin(0.5);
            this.sleepIndicator.setDepth(200);
        }
    }

    hideSleepIndicator() {
        if (this.sleepIndicator) {
            this.sleepIndicator.destroy();
            this.sleepIndicator = null;
        }
    }

    showPlayIndicator(text = '!') {
        if (!this.playIndicator) {
            this.playIndicator = this.scene.add.text(this.sprite.x, this.sprite.y - 40, text, {
                fontSize: '20px',
                color: '#ffff00',
                stroke: '#ff0000',
                strokeThickness: 3
            });
            this.playIndicator.setOrigin(0.5);
            this.playIndicator.setDepth(200);
        }
    }

    hidePlayIndicator() {
        if (this.playIndicator) {
            this.playIndicator.destroy();
            this.playIndicator = null;
        }
    }

    showSickIndicator() {
        if (!this.sickIndicator) {
            this.sickIndicator = this.scene.add.text(this.sprite.x, this.sprite.y - 40, '🤢', {
                fontSize: '24px'
            });
            this.sickIndicator.setOrigin(0.5);
            this.sickIndicator.setDepth(200);
        }
    }

    hideSickIndicator() {
        if (this.sickIndicator) {
            this.sickIndicator.destroy();
            this.sickIndicator = null;
        }
    }

    throwUp() {
        // Create a throw-up visual effect that stays until cleaned
        const vomitGraphics = this.scene.add.graphics();
        vomitGraphics.fillStyle(0x8B7355, 1);

        // Draw several splatters
        for (let i = 0; i < 5; i++) {
            const offsetX = (Math.random() - 0.5) * 20;
            const offsetY = (Math.random() - 0.5) * 20;
            const size = 3 + Math.random() * 5;
            vomitGraphics.fillCircle(this.sprite.x + offsetX, this.sprite.y + offsetY, size);
        }

        vomitGraphics.setDepth(1);

        // Store position for cleaning
        vomitGraphics.setData('gridX', this.gridX);
        vomitGraphics.setData('gridY', this.gridY);
        vomitGraphics.setData('isVomit', true);

        // Make it interactive so we can detect mop drops on it
        vomitGraphics.setInteractive(new Phaser.Geom.Circle(this.sprite.x, this.sprite.y, 30), Phaser.Geom.Circle.Contains);

        // Add to global vomit array (will be created in game.js)
        if (this.scene.vomitSplatters) {
            this.scene.vomitSplatters.push(vomitGraphics);
        }

        console.log(`${this.label} created vomit splatter at (${this.gridX}, ${this.gridY})`);
    }

    showStats() {
        if (this.statsUI) return; // Already showing

        const x = this.sprite.x;
        const y = this.sprite.y - 60;

        // Create background
        const bg = this.scene.add.graphics();
        bg.fillStyle(0x000000, 0.8);
        bg.fillRoundedRect(x - 80, y - 52, 160, 87, 5);

        // Cat name
        // Title is the cat's name, or its coat while it has no name yet
        const nameText = this.scene.add.text(x, y - 37, this.label, {
            fontSize: '14px',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        nameText.setOrigin(0.5);

        // Coat pattern (e.g. "Tuxedo", "Seal Point Siamese")
        const coatText = this.scene.add.text(x, y - 21, this.name ? (CAT_TYPES[this.catType]?.label || '') : '', {
            fontSize: '10px',
            color: '#cccccc'
        });
        coatText.setOrigin(0.5);

        // Hunger bar
        const hungerLabel = this.scene.add.text(x - 50, y - 5, 'Hunger:', {
            fontSize: '10px',
            color: '#ffffff'
        });
        const hungerBg = this.scene.add.graphics();
        hungerBg.fillStyle(0x333333, 1);
        hungerBg.fillRect(x - 50, y + 5, 100, 8);
        const hungerBar = this.scene.add.graphics();
        const hungerColor = this.hunger < 50 ? 0x00ff00 : this.hunger < 75 ? 0xffaa00 : 0xff0000;
        hungerBar.fillStyle(hungerColor, 1);
        hungerBar.fillRect(x - 50, y + 5, this.hunger, 8);

        // Tiredness bar
        const tirednessLabel = this.scene.add.text(x - 50, y + 18, 'Energy:', {
            fontSize: '10px',
            color: '#ffffff'
        });
        const tirednessBg = this.scene.add.graphics();
        tirednessBg.fillStyle(0x333333, 1);
        tirednessBg.fillRect(x - 50, y + 28, 100, 8);
        const tirednessBar = this.scene.add.graphics();
        const energyValue = 100 - this.tiredness;
        const energyColor = energyValue > 50 ? 0x00aaff : energyValue > 25 ? 0xffaa00 : 0xff0000;
        tirednessBar.fillStyle(energyColor, 1);
        tirednessBar.fillRect(x - 50, y + 28, energyValue, 8);

        // Store all UI elements
        this.statsUI = {
            bg, nameText, coatText, hungerLabel, hungerBg, hungerBar,
            tirednessLabel, tirednessBg, tirednessBar
        };

        // Set depth above everything
        Object.values(this.statsUI).forEach(element => {
            element.setDepth(1500);
        });

        this.showingStats = true;
    }

    hideStats() {
        if (!this.statsUI) return;

        Object.values(this.statsUI).forEach(element => {
            element.destroy();
        });

        this.statsUI = null;
        this.showingStats = false;
    }

    updateStatsDisplay() {
        if (!this.statsUI) return;

        // Update position to follow cat
        const x = this.sprite.x;
        const y = this.sprite.y - 60;

        this.statsUI.bg.clear();
        this.statsUI.bg.fillStyle(0x000000, 0.8);
        this.statsUI.bg.fillRoundedRect(x - 80, y - 52, 160, 87, 5);

        this.statsUI.nameText.setPosition(x, y - 37);
        this.statsUI.coatText.setPosition(x, y - 21);

        this.statsUI.hungerLabel.setPosition(x - 50, y - 5);
        this.statsUI.hungerBg.clear();
        this.statsUI.hungerBg.fillStyle(0x333333, 1);
        this.statsUI.hungerBg.fillRect(x - 50, y + 5, 100, 8);

        this.statsUI.hungerBar.clear();
        const hungerColor = this.hunger < 50 ? 0x00ff00 : this.hunger < 75 ? 0xffaa00 : 0xff0000;
        this.statsUI.hungerBar.fillStyle(hungerColor, 1);
        this.statsUI.hungerBar.fillRect(x - 50, y + 5, this.hunger, 8);

        this.statsUI.tirednessLabel.setPosition(x - 50, y + 18);
        this.statsUI.tirednessBg.clear();
        this.statsUI.tirednessBg.fillStyle(0x333333, 1);
        this.statsUI.tirednessBg.fillRect(x - 50, y + 28, 100, 8);

        this.statsUI.tirednessBar.clear();
        const energyValue = 100 - this.tiredness;
        const energyColor = energyValue > 50 ? 0x00aaff : energyValue > 25 ? 0xffaa00 : 0xff0000;
        this.statsUI.tirednessBar.fillStyle(energyColor, 1);
        this.statsUI.tirednessBar.fillRect(x - 50, y + 28, energyValue, 8);
    }

    pickNewTarget() {
        // Pick a random spot in the cat's current room (1 tile in from the walls)
        const spot = randomSpotIn(ROOMS[this.room]);
        this.targetX = spot.x;
        this.targetY = spot.y;
        this.waitTimer = 0;
    }

    // ---------------------------
    // Cat tree activities (cattree.js)
    // ---------------------------

    // Maybe head for a cat tree to scratch, bat a pompom or nap on top.
    // Returns true if the cat is now walking to one.
    planTreeActivity() {
        if (this.room !== 'play' || typeof catTrees === 'undefined') return false;
        const options = [];
        for (const tree of catTrees) {
            for (const activity of Object.keys(tree.spots)) {
                if (tree.reserved[activity]) continue;
                // Tired cats prefer napping up top; perky ones scratch and play
                const weight = activity === 'perch' ? (this.tiredness > 30 ? 4 : 1) : 2;
                for (let i = 0; i < weight; i++) options.push({ tree, activity });
            }
        }
        if (options.length === 0) return false;
        const choice = options[Math.floor(Math.random() * options.length)];
        const spot = choice.tree.spots[choice.activity];
        choice.tree.reserved[choice.activity] = this;
        this.pendingTree = choice;
        this.targetX = spot.x;
        this.targetY = spot.y;
        return true;
    }

    // Give up a planned cat tree visit (something more important came up)
    cancelTreePlan() {
        if (this.pendingTree) {
            const { tree, activity } = this.pendingTree;
            if (tree.reserved[activity] === this) delete tree.reserved[activity];
            this.pendingTree = null;
        }
    }

    startTreeActivity() {
        const { tree, activity } = this.pendingTree;
        const spot = tree.spots[activity];
        this.pendingTree = null;
        this.treeActivity = activity;
        this.currentTree = tree;
        this.isMoving = false;

        if (activity === 'scratch') {
            this.treeTimer = 150; // 2.5 seconds
            this.sprite.setFlipX(false);
            this.sprite.play(`${this.catType}_walk_anim`); // stretching up and clawing
            tree.scratchFluff(spot.post.gx, spot.post.gy, spot.post.h);
        } else if (activity === 'bat') {
            this.treeTimer = 120; // 2 seconds
            this.sprite.play(`${this.catType}_walk_anim`); // pouncing at the pompom
            tree.batPompom(spot.pompom);
            this.scene.time.delayedCall(900, () => {
                if (this.treeActivity === 'bat') tree.batPompom(spot.pompom);
            });
        } else if (activity === 'hide') {
            // Crawl into the cube hideaway; only its eyes show in the hole
            this.treeTimer = 300 + Math.random() * 360; // 5-11 seconds
            this.sprite.setVisible(false);
            tree.showPeekingEyes();
        } else if (activity === 'perch') {
            // Jump up into the top bed and nap there
            this.treeTimer = 360 + Math.random() * 240; // 6-10 seconds
            this.isSleeping = true;
            this.sprite.play(`${this.catType}_walk_anim`);
            const top = tree.point(spot.top.gx, spot.top.gy, spot.top.h);
            this.scene.tweens.add({
                targets: this.sprite,
                x: top.x,
                y: top.y,
                duration: 350,
                ease: 'Back.easeOut',
                onComplete: () => {
                    if (this.treeActivity !== 'perch') return;
                    this.playSleep(); // curl up in the top bed
                    this.showSleepIndicator();
                }
            });
        }
    }

    endTreeActivity() {
        const tree = this.currentTree;
        const activity = this.treeActivity;
        if (tree && tree.reserved[activity] === this) delete tree.reserved[activity];
        this.treeActivity = null;
        this.currentTree = null;
        this.treeTimer = 0;

        if (activity === 'hide') {
            // Pop back out of the cube
            tree.hidePeekingEyes();
            this.sprite.setVisible(true);
        }
        if (activity === 'perch') {
            // Jump back down to the floor in front of the tree
            this.isSleeping = false;
            this.hideSleepIndicator();
            const spot = tree.spots.perch;
            this.gridX = spot.x;
            this.gridY = spot.y;
            const floor = ISO.toScreen(spot.x, spot.y);
            this.scene.tweens.add({ targets: this.sprite, x: floor.x, y: floor.y, duration: 300, ease: 'Quad.easeIn' });
        }
        this.sprite.play(`${this.catType}_idle_anim`);
        this.waitTimer = 30; // pause a moment (and let the jump down finish)
        this.pickNewTarget();
    }

    // Walk to (x, y) in the given room. If that is another room, the cat first
    // walks to its current room's door mat and steps through to the other one.
    // Returns true if this is a new destination.
    goTo(roomKey, x, y) {
        this.cancelTreePlan();
        const changed = !this.route
            ? !(this.room === roomKey && this.targetX === x && this.targetY === y)
            : !(this.route.room === roomKey && this.route.x === x && this.route.y === y);
        if (roomKey === this.room) {
            this.route = null;
            this.targetX = x;
            this.targetY = y;
        } else {
            this.route = { room: roomKey, x, y };
            const exit = exitTowards(this.room, roomKey);
            this.targetX = exit.x;
            this.targetY = exit.y;
        }
        this.waitTimer = 0;
        return changed;
    }

    // Called on reaching a door/flap mat while on a route: appear on the mat
    // on the other side and carry on (through the next door if the
    // destination is further on, e.g. dining room -> playroom -> garden)
    walkThroughDoor() {
        const fromKey = this.room;
        const via = nextHop(fromKey, this.route.room);
        const exit = ROOMS[fromKey].links[via];
        const entry = ROOMS[via].links[fromKey];
        swingLink(this.scene, exit);
        swingLink(this.scene, entry);
        this.room = via;
        this.gridX = entry.x;
        this.gridY = entry.y;
        if (via === this.route.room) {
            this.targetX = this.route.x;
            this.targetY = this.route.y;
            this.route = null;
        } else {
            const next = exitTowards(via, this.route.room);
            this.targetX = next.x;
            this.targetY = next.y;
        }

        const pos = ISO.toScreen(this.gridX, this.gridY);
        this.sprite.x = pos.x;
        this.sprite.y = pos.y;
        this.sprite.setDepth(100 + this.gridX + this.gridY);
    }

    // Being stroked with the hand tool (ui.js): the cat stops to enjoy it,
    // purrs and little hearts float up
    pet() {
        const now = this.scene.time.now;

        // Stay put while being petted (unless busy asleep, eating, etc.)
        if (!this.isSleeping && !this.isEating && !this.isPlaying && !this.treeActivity &&
            !this.isSick && !this.isUsingLitterBox) {
            this.waitTimer = Math.max(this.waitTimer, 45);
        }

        if (now - (this.lastHeartAt || 0) > 220) {
            this.lastHeartAt = now;
            const heart = this.scene.add.text(
                this.sprite.x + (Math.random() - 0.5) * 24, this.sprite.y - 30, '♥',
                { fontSize: `${12 + Math.floor(Math.random() * 6)}px`, color: '#ff5d8f', stroke: '#ffffff', strokeThickness: 2 }
            );
            heart.setOrigin(0.5);
            heart.setDepth(1450);
            this.scene.tweens.add({
                targets: heart,
                y: heart.y - 30,
                x: heart.x + (Math.random() - 0.5) * 16,
                alpha: 0,
                scale: 1.3,
                duration: 900,
                ease: 'Sine.easeOut',
                onComplete: () => heart.destroy()
            });
        }

        if (now - (this.lastPurrAt || 0) > 2600) {
            this.lastPurrAt = now;
            this.speak('purr');
        }
    }

    // ---------------------------
    // Playing and fighting with another cat
    // ---------------------------

    // Not busy with anything: may play, fight or come to the wand toy
    isFree() {
        return !this.isPlaying && !this.isSleeping && !this.treeActivity && !this.isEating &&
            !this.isUsingLitterBox && !this.isSick && !this.route && !this.targetFood &&
            !this.toyMode && !this.gardenPlay && this.sprite.visible;
    }

    // ---------------------------
    // Wand toy (game.js wandToy)
    // ---------------------------

    startToyPlay() {
        this.toyMode = true;
        this.toyHits = 0;
        this.toyHitsWanted = 3 + Math.floor(Math.random() * 3); // 3-5 swipes
        this.toySwipeTimer = 20;
        this.cancelTreePlan();
        this.isMoving = false;
        if (Math.random() < 0.5) this.speak('meow');
    }

    // bored: true when the cat has had enough (it won't come back for a while)
    stopToyPlay(bored) {
        this.toyMode = false;
        if (wandToy.cat === this) {
            wandToy.cat = null;
            wandToy.nextPickAt = this.scene.time.now + 1500; // pause before the next cat comes
        }
        if (bored) this.toyCooldown = 1200; // 20 seconds
        this.sprite.play(`${this.catType}_idle_anim`);
        this.isMoving = false;
        this.waitTimer = 40;
        this.pickNewTarget(); // wander off
    }

    updateToyPlay() {
        if (!wandToy.active || wandToy.cat !== this) {
            this.stopToyPlay(false);
            return;
        }
        const room = wandToy.room();
        if (!room || room.key !== this.room) {
            this.stopToyPlay(false);
            return;
        }
        const g = wandToy.groundGrid();
        const tx = Phaser.Math.Clamp(g.x, room.x0 + 1, room.x0 + room.w - 2);
        const ty = Phaser.Math.Clamp(g.y, room.y0 + 1, room.y0 + room.h - 2);
        const dx = tx - this.gridX, dy = ty - this.gridY;
        const dist = Math.hypot(dx, dy);

        if (dist > 0.45) {
            // Run over to the toy
            if (!this.isMoving) {
                this.isMoving = true;
                this.sprite.play(`${this.catType}_walk_anim`);
            }
            const step = this.axisStep(dx, dy, this.runSpeed);
            this.gridX += step.x;
            this.gridY += step.y;
            this.faceDirection(step.x, step.y, this.runSpeed);
            const pos = ISO.toScreen(this.gridX, this.gridY);
            this.sprite.x = pos.x;
            this.sprite.y = pos.y;
            this.sprite.setDepth(100 + this.gridX + this.gridY);
            this.toySwipeTimer = Math.max(this.toySwipeTimer, 12);
        } else {
            // Under the toy: crouch, then leap up and swipe at the bell
            if (this.isMoving) {
                this.isMoving = false;
                this.sprite.play(`${this.catType}_idle_anim`);
            }
            this.sprite.setFlipX(wandToy.x < this.sprite.x);
            if (--this.toySwipeTimer <= 0) {
                this.toyHits++;
                this.toySwipeTimer = 35 + Math.floor(Math.random() * 25);
                const groundY = ISO.toScreen(this.gridX, this.gridY).y;
                this.sprite.play(`${this.catType}_walk_anim`);
                this.scene.tweens.add({
                    targets: this.sprite,
                    y: groundY - 14,
                    duration: 130,
                    yoyo: true,
                    ease: 'Quad.easeOut',
                    onComplete: () => {
                        this.sprite.y = groundY;
                        if (this.toyMode) this.sprite.play(`${this.catType}_idle_anim`);
                    }
                });
                wandToy.hit();
                if (this.toyHits >= this.toyHitsWanted) {
                    // Had enough: one last look, then wander off
                    this.scene.time.delayedCall(400, () => {
                        if (this.toyMode) this.stopToyPlay(true);
                    });
                    this.toySwipeTimer = 999;
                }
            }
        }
        // Remember where the cat is so it carries on from here afterwards
        this.targetX = this.gridX;
        this.targetY = this.gridY;
    }

    // ---------------------------
    // Garden toys (garden.js)
    // ---------------------------

    // Turn to face the direction of travel (dx, dy in grid units). The cat
    // art faces right; what matters is left/right ON SCREEN, which in the
    // isometric view is grid (dx - dy), not grid dx. Nearly straight up/down
    // moves keep the current facing so the cat doesn't flicker back and forth.
    // Also speeds the walk cycle up when running so the paws don't slide.
    faceDirection(dx, dy, speed = this.speed) {
        const screenDx = (dx - dy) * (ISO.TILE_WIDTH / 2);
        const screenDy = (dx + dy) * (ISO.TILE_HEIGHT / 2);
        if (Math.abs(screenDx) > 0.35 * Math.abs(screenDy)) {
            this.sprite.setFlipX(screenDx < 0);
        }
        this.sprite.anims.timeScale = Phaser.Math.Clamp(speed / this.speed, 0.8, 2.2);
    }

    // One walking step of at most `speed` towards a point dx, dy away (grid
    // units), moving along ONE grid axis at a time: all of x, then all of y (or
    // the other way round). The cat art only has side views, and the grid axes
    // run diagonally across the screen, so the cat always moves the way its
    // body points. Walking straight at the target could move it straight up or
    // down the screen, which looked like the cat walking sideways.
    // The axis is sticky (this.walkAxis) so it doesn't zigzag.
    axisStep(dx, dy, speed) {
        const eps = 0.001;
        if (this.walkAxis !== 'x' && this.walkAxis !== 'y') this.walkAxis = Math.random() < 0.5 ? 'x' : 'y';
        if (this.walkAxis === 'x' && Math.abs(dx) <= eps) this.walkAxis = 'y';
        else if (this.walkAxis === 'y' && Math.abs(dy) <= eps) this.walkAxis = 'x';
        if (this.walkAxis === 'x') return { x: Math.sign(dx) * Math.min(Math.abs(dx), speed), y: 0 };
        return { x: 0, y: Math.sign(dy) * Math.min(Math.abs(dy), speed) };
    }

    // Walk a step towards (tx, ty) at `speed`; returns the distance left
    stepToward(tx, ty, speed) {
        const dx = tx - this.gridX, dy = ty - this.gridY;
        const dist = Math.hypot(dx, dy);
        if (dist > speed) {
            const step = this.axisStep(dx, dy, speed);
            this.gridX += step.x;
            this.gridY += step.y;
            if (!this.isMoving) {
                this.isMoving = true;
                this.sprite.play(`${this.catType}_walk_anim`);
            }
            this.faceDirection(step.x, step.y, speed);
        } else {
            this.gridX = tx;
            this.gridY = ty;
            if (this.isMoving) {
                this.isMoving = false;
                this.sprite.play(`${this.catType}_idle_anim`);
            }
        }
        const pos = ISO.toScreen(this.gridX, this.gridY);
        this.sprite.setPosition(pos.x, pos.y);
        this.sprite.setDepth(100 + this.gridX + this.gridY);
        this.targetX = this.gridX;
        this.targetY = this.gridY;
        return Math.max(0, dist - speed);
    }

    // Pick a free garden toy and go and play with it
    startGardenPlay() {
        if (this.room !== 'garden' || this.gardenCooldown > 0 || typeof gardenToys === 'undefined') return false;
        const free = gardenToys.filter(t => !t.reserved);
        if (free.length === 0) return false;
        const toy = free[Math.floor(Math.random() * free.length)];
        toy.reserved = this;
        this.cancelTreePlan();
        this.gardenPlay = {
            toy,
            phase: 'go',
            timer: 0,
            hits: 0,
            wanted: 2 + Math.floor(Math.random() * 3) // 2-4 swipes
        };
        return true;
    }

    stopGardenPlay() {
        const play = this.gardenPlay;
        if (!play) return;
        play.toy.reserved = null;
        this.gardenPlay = null;
        this.gardenCooldown = 600; // 10 s before the next garden game
        if (!this.sprite.visible) {
            // Was inside the tunnel: pop out of the front
            this.gridX = play.toy.exit.x;
            this.gridY = play.toy.exit.y;
            const pos = ISO.toScreen(this.gridX, this.gridY);
            this.sprite.setPosition(pos.x, pos.y);
            this.sprite.setVisible(true);
        }
        this.isMoving = false;
        this.sprite.play(`${this.catType}_idle_anim`);
        this.waitTimer = 40;
        this.pickNewTarget();
    }

    updateGardenPlay() {
        const play = this.gardenPlay;
        const toy = play.toy;
        // Meals and naps come first
        if (isMealTime() || this.tiredness > 85 || this.room !== 'garden') {
            this.stopGardenPlay();
            return;
        }
        if (this.tiredness < 100) this.tiredness += 0.03;

        if (toy.kind === 'tunnel') {
            if (play.phase === 'go') {
                // Trot round to the back end and dive in
                if (this.stepToward(toy.entry.x, toy.entry.y, this.speed * 1.4) === 0) {
                    this.sprite.setVisible(false);
                    play.phase = 'inside';
                    play.timer = 60 + Math.floor(Math.random() * 60);
                    toy.rustle(Math.floor(play.timer / 140 * 6) + 3);
                }
            } else if (play.phase === 'inside') {
                if (--play.timer <= 0) {
                    // Burst out of the front opening and dash a few steps
                    this.gridX = toy.exit.x;
                    this.gridY = toy.exit.y;
                    this.sprite.setVisible(true);
                    this.sprite.setFlipX(false);
                    play.phase = 'out';
                    const room = ROOMS.garden;
                    play.out = {
                        x: Phaser.Math.Clamp(toy.exit.x + 1.5, room.x0 + 1, room.x0 + room.w - 2),
                        y: Phaser.Math.Clamp(toy.exit.y + (Math.random() - 0.5) * 2, room.y0 + 1, room.y0 + room.h - 2)
                    };
                    if (Math.random() < 0.4) this.speak('meow');
                }
            } else if (this.stepToward(play.out.x, play.out.y, this.runSpeed) === 0) {
                this.stopGardenPlay();
            }
            return;
        }

        // Ball or toy mouse: stalk it, crouch, pounce and swipe it away, chase it...
        if (play.phase === 'go') {
            // Stand just short of the toy, on this cat's side of it
            let ax = this.gridX - toy.gx, ay = this.gridY - toy.gy;
            const len = Math.hypot(ax, ay) || 1;
            ax /= len; ay /= len;
            const left = this.stepToward(toy.gx + ax * 0.45, toy.gy + ay * 0.45,
                play.hits > 0 ? this.runSpeed : this.speed * 1.3);
            if (left === 0 && !toy.rolling) {
                play.phase = 'crouch';
                play.timer = 20 + Math.floor(Math.random() * 25);
                this.sprite.setFlipX(toy.gx - toy.gy < this.gridX - this.gridY);
            }
        } else if (play.phase === 'crouch') {
            // Wiggle... (a tiny squash while waiting to pounce)
            this.sprite.setScale(1.5 + Math.sin(play.timer * 0.9) * 0.03, 1.45);
            if (--play.timer <= 0) {
                this.sprite.setScale(1.5);
                play.phase = 'pounce';
                play.timer = 16;
                play.ground = ISO.toScreen(this.gridX, this.gridY);
            }
        } else if (play.phase === 'pounce') {
            play.timer--;
            const t = 1 - play.timer / 16;
            this.sprite.y = play.ground.y - Math.sin(t * Math.PI) * 12;
            if (play.timer === 8) {
                // Swipe at the top of the leap: knock it away (roughly straight ahead)
                const spread = (Math.random() - 0.5) * 1.2;
                const dx = toy.gx - this.gridX, dy = toy.gy - this.gridY;
                toy.knock(dx * Math.cos(spread) - dy * Math.sin(spread), dx * Math.sin(spread) + dy * Math.cos(spread));
                play.hits++;
            }
            if (play.timer <= 0) {
                this.sprite.y = play.ground.y;
                if (play.hits >= play.wanted) {
                    play.phase = 'done';
                    play.timer = 50; // watch it roll away
                } else {
                    play.phase = 'go';
                }
            }
        } else if (play.phase === 'done') {
            if (--play.timer <= 0) this.stopGardenPlay();
        }
    }

    // Wander over to where another cat is, to say hello (or pick a fight)
    approachAnotherCat() {
        const others = (typeof cats === 'undefined' ? [] : cats).filter(c =>
            c !== this && c.room === this.room && c.sprite.visible && !c.isSleeping && !c.treeActivity);
        if (others.length === 0) return false;
        const other = others[Math.floor(Math.random() * others.length)];
        this.targetX = other.gridX;
        this.targetY = other.gridY;
        return true;
    }

    // Both cats join in: common setup for a chase or a fight
    beginInteraction(partner, mode, frames) {
        this.isPlaying = true;
        this.playTimer = frames;
        this.playPartner = partner;
        this.playMode = mode;
        this.isMoving = false;
        this.hideSleepIndicator();
        this.cancelTreePlan();
    }

    // Play: chase each other around, swapping who chases every 1.5 seconds
    startChase(other) {
        this.beginInteraction(other, 'chase', 300);
        other.beginInteraction(this, 'chase', 300);
        this.playRole = 'leader';
        other.playRole = 'chaser';
        for (const cat of [this, other]) {
            cat.chaseTarget = null;
            cat.sprite.play(`${cat.catType}_walk_anim`);
            cat.showPlayIndicator('!');
        }
        if (Math.random() < 0.5) this.speak('meow');
    }

    updateChase() {
        const partner = this.playPartner;
        if (!partner) return;
        const elapsed = 300 - this.playTimer;
        const swapped = Math.floor(elapsed / 90) % 2 === 1;
        const role = swapped ? (this.playRole === 'leader' ? 'chaser' : 'leader') : this.playRole;
        const room = ROOMS[this.room];
        const clampX = x => Phaser.Math.Clamp(x, room.x0 + 1, room.x0 + room.w - 2);
        const clampY = y => Phaser.Math.Clamp(y, room.y0 + 1, room.y0 + room.h - 2);

        let tx, ty, speed, stopAt;
        if (role === 'chaser') {
            tx = partner.gridX; ty = partner.gridY; speed = 0.045; stopAt = 0.3;
            this.chaseTarget = null;
        } else {
            // Run off somewhere nearby, then somewhere else
            if (!this.chaseTarget ||
                Math.hypot(this.chaseTarget.x - this.gridX, this.chaseTarget.y - this.gridY) < 0.2) {
                this.chaseTarget = {
                    x: clampX(this.gridX + (Math.random() - 0.5) * 5),
                    y: clampY(this.gridY + (Math.random() - 0.5) * 5)
                };
            }
            tx = this.chaseTarget.x; ty = this.chaseTarget.y; speed = 0.04; stopAt = 0.05;
        }

        const dx = tx - this.gridX, dy = ty - this.gridY;
        const dist = Math.hypot(dx, dy);
        if (dist > stopAt) {
            const step = this.axisStep(dx, dy, speed);
            this.gridX = clampX(this.gridX + step.x);
            this.gridY = clampY(this.gridY + step.y);
            this.faceDirection(step.x, step.y, speed);
        }
        // Bouncy hops while playing
        const pos = ISO.toScreen(this.gridX, this.gridY);
        this.sprite.x = pos.x;
        this.sprite.y = pos.y - Math.abs(Math.sin(elapsed * 0.3)) * 5;
        this.sprite.setDepth(100 + this.gridX + this.gridY);
        // Keep the wander target here so the cat doesn't dash back afterwards
        this.targetX = this.gridX;
        this.targetY = this.gridY;
    }

    // Fight: face off and hiss (puffed up), scuffle in a dust cloud, then
    // both run off in opposite directions, still cross
    startFight(other) {
        this.beginInteraction(other, 'fight', 200);
        other.beginInteraction(this, 'fight', 200);
        this.fightLead = true;  // this cat runs the dust cloud
        other.fightLead = false;
        for (const cat of [this, other]) {
            cat.sprite.play(`${cat.catType}_idle_anim`);
            // face each other (left/right on screen)
            cat.sprite.setFlipX(cat.playPartner.gridX - cat.playPartner.gridY < cat.gridX - cat.gridY);
            cat.showPlayIndicator('💢');
            // Puff up
            this.scene.tweens.add({ targets: cat.sprite, scale: 1.75, duration: 180, yoyo: true, repeat: 1 });
        }
        this.speak('hiss');
        this.scene.time.delayedCall(300, () => other.speak('hiss'));
    }

    updateFight() {
        if (!this.fightLead) return;
        const elapsed = 200 - this.playTimer;
        const partner = this.playPartner;

        if (elapsed === 55) {
            // Scuffle: both cats vanish into a tumbling dust cloud
            for (const cat of [this, partner]) {
                this.scene.tweens.killTweensOf(cat.sprite);
                cat.sprite.setScale(1.5);
                cat.sprite.setVisible(false);
                cat.hidePlayIndicator();
            }
            const mx = (this.sprite.x + partner.sprite.x) / 2;
            const my = (this.sprite.y + partner.sprite.y) / 2 - 14;
            const cloud = this.scene.add.graphics();
            const puffs = [[0, 0, 16], [-14, 4, 11], [14, 3, 12], [-7, -10, 10], [8, -11, 11], [0, 10, 10]];
            cloud.fillStyle(0x8a8a8a, 1);
            puffs.forEach(([x, y, r]) => cloud.fillCircle(x, y, r + 2));
            cloud.fillStyle(0xe6e1d8, 1);
            puffs.forEach(([x, y, r]) => cloud.fillCircle(x, y, r));
            // A paw and a tail poking out
            cloud.fillStyle(0x5a4a3a, 1);
            cloud.fillCircle(-20, -2, 3);
            cloud.lineStyle(3, 0x5a4a3a, 1);
            cloud.lineBetween(16, -12, 24, -20);
            cloud.setPosition(mx, my);
            cloud.setDepth(150 + this.gridX + this.gridY);
            this.scene.tweens.add({ targets: cloud, angle: 360, duration: 900, repeat: -1 });
            this.scene.tweens.add({ targets: cloud, scale: 1.15, duration: 120, yoyo: true, repeat: -1 });
            this.fightCloud = cloud;
            this.speak('yowl');
        }

        if (this.fightCloud && elapsed % 7 === 0) {
            // Cartoon fight symbols flying out of the cloud
            const symbols = ['✦', '#', '@', '!', '⚡', '💥', '*'];
            const sym = this.scene.add.text(this.fightCloud.x, this.fightCloud.y,
                symbols[Math.floor(Math.random() * symbols.length)],
                { fontSize: '14px', color: '#333333', fontStyle: 'bold' });
            sym.setOrigin(0.5);
            sym.setDepth(151 + this.gridX + this.gridY);
            const angle = Math.random() * Math.PI * 2;
            this.scene.tweens.add({
                targets: sym,
                x: sym.x + Math.cos(angle) * 34,
                y: sym.y + Math.sin(angle) * 26,
                alpha: 0,
                duration: 500,
                onComplete: () => sym.destroy()
            });
        }
    }

    // Playing or fighting is over
    endInteraction() {
        const mode = this.playMode;
        const partner = this.playPartner;
        this.isPlaying = false;
        this.playPartner = null;
        this.playMode = null;
        this.chaseTarget = null;
        this.hidePlayIndicator();
        this.playCooldown = 300; // 5 seconds before playing again
        this.sprite.play(`${this.catType}_idle_anim`);

        if (this.fightCloud) {
            this.scene.tweens.killTweensOf(this.fightCloud);
            this.fightCloud.destroy();
            this.fightCloud = null;
        }

        if (mode === 'fight') {
            // Come out of the cloud and run away from the other cat, still cross
            this.sprite.setVisible(true);
            this.sprite.setScale(1.5);
            this.playCooldown = 900; // stay apart for a while (15 s)
            this.tiredness = Math.min(100, this.tiredness + 10);
            const room = ROOMS[this.room];
            let ax = this.gridX - (partner ? partner.gridX : this.gridX);
            let ay = this.gridY - (partner ? partner.gridY : this.gridY);
            const len = Math.hypot(ax, ay) || 1;
            if (len < 0.05) { ax = Math.random() - 0.5; ay = Math.random() - 0.5; }
            this.targetX = Phaser.Math.Clamp(this.gridX + ax / (Math.hypot(ax, ay) || 1) * 3.5, room.x0 + 1, room.x0 + room.w - 2);
            this.targetY = Phaser.Math.Clamp(this.gridY + ay / (Math.hypot(ax, ay) || 1) * 3.5, room.y0 + 1, room.y0 + room.h - 2);
            this.fleeTimer = 90;
            this.waitTimer = 0;
            const mark = this.scene.add.text(this.sprite.x + 10, this.sprite.y - 44, '💢', { fontSize: '16px' });
            mark.setOrigin(0.5);
            mark.setDepth(1450);
            this.scene.tweens.add({ targets: mark, y: mark.y - 16, alpha: 0, delay: 600, duration: 900, onComplete: () => mark.destroy() });
        } else {
            this.waitTimer = 30;
        }
    }

    // Meow or purr: a speech bubble above the cat, plus the sound if the
    // player is looking at the room the cat is in
    speak(kind) {
        const pick = list => list[Math.floor(Math.random() * list.length)];
        const text = {
            meow: () => pick(['Meow!', 'Mew!', 'Mrrow?', 'Meeow!']),
            purr: () => 'purrr~',
            hiss: () => pick(['Hsss!', 'Hssssss!', 'Ffft!']),
            yowl: () => pick(['Rrraow!', 'Mrrraaow!'])
        }[kind]();
        const angry = kind === 'hiss' || kind === 'yowl';
        const bubble = this.scene.add.text(this.sprite.x, this.sprite.y - 48, text, {
            fontSize: kind === 'purr' ? '11px' : '13px',
            color: angry ? '#b3261e' : '#3a2a20',
            backgroundColor: '#fffdf4',
            padding: { x: 5, y: 2 },
            fontStyle: kind === 'purr' ? 'italic' : 'bold'
        });
        bubble.setOrigin(0.5);
        bubble.setDepth(1450);
        this.scene.tweens.add({
            targets: bubble,
            y: bubble.y - 18,
            alpha: { from: 1, to: 0 },
            delay: 700,
            duration: 900,
            onComplete: () => bubble.destroy()
        });

        const listening = typeof currentRoomKey === 'undefined' ||
            (this.room === currentRoomKey && !roomTransitioning);
        if (listening) {
            if (kind === 'meow') {
                CatSounds.meow(this.voicePitch);
            } else if (kind === 'hiss') {
                CatSounds.hiss();
            } else if (kind === 'yowl') {
                CatSounds.meow(this.voicePitch * 0.65); // low, angry meow
            } else {
                CatSounds.purr(2 + Math.random());
            }
        }
    }

    // Curled-up sleeping animation (falls back to idle if a coat has none)
    playSleep() {
        const key = `${this.catType}_sleep_anim`;
        this.sprite.play(this.scene.anims.exists(key) ? key : `${this.catType}_idle_anim`);
    }

    wakeUp() {
        if (this.isSleeping) {
            this.isSleeping = false;
            this.sleepTimer = 0;
            this.hideSleepIndicator();
            this.sprite.play(`${this.catType}_idle_anim`); // uncurl
            this.leaveBed();
        }
    }

    // Curl up on the cushion of a bed
    lieInBed(bed) {
        this.currentBed = bed;
        bed.occupied = true;
        this.targetBed = null;
        this.gridX = this.targetX = bed.gridX;
        this.gridY = this.targetY = bed.gridY;
        const p = bed.cushionPoint();
        this.sprite.setPosition(p.x, p.y);
        this.sprite.setDepth(100 + bed.gridX + bed.gridY);
    }

    // Step off the bed onto the floor in front of it
    leaveBed() {
        const bed = this.currentBed;
        if (!bed) return;
        bed.occupied = false;
        this.currentBed = null;
        const room = ROOMS[this.room];
        this.gridX = this.targetX = Phaser.Math.Clamp(bed.gridX + 0.6, room.x0 + 1, room.x0 + room.w - 2);
        this.gridY = this.targetY = Phaser.Math.Clamp(bed.gridY + 0.6, room.y0 + 1, room.y0 + room.h - 2);
        const pos = ISO.toScreen(this.gridX, this.gridY);
        this.scene.tweens.add({ targets: this.sprite, x: pos.x, y: pos.y, duration: 250, ease: 'Quad.easeOut' });
        this.sprite.setDepth(100 + this.gridX + this.gridY);
    }

    update(roomWidth, roomHeight, foodItems, beds, otherCats, litterBoxes) {
        // Held by the keeper (picked up, on her lap, playing: catmenu.js)
        if (this.held && typeof updateHeldCat === 'function' && updateHeldCat(this)) return;
        if (this.stroking && typeof updateStroking === 'function') updateStroking(this);
        // Update stats display if visible
        if (this.showingStats) {
            this.updateStatsDisplay();
        }

        // Every so often: purr when sleeping or eating, otherwise meow
        // (hungry cats meow more often)
        if (--this.voiceTimer <= 0) {
            const content = this.isSleeping || this.isEating;
            this.speak(content ? 'purr' : (Math.random() < 0.8 ? 'meow' : 'purr'));
            this.voiceTimer = this.hunger > 60
                ? 360 + Math.floor(Math.random() * 600)    // 6-16 s
                : 900 + Math.floor(Math.random() * 1500);  // 15-40 s
        }

        // Increase hunger slowly over time (reaches 100 in ~5 minutes), unless sick
        if (this.hunger < 100 && !this.isSick) {
            this.hunger += 0.005;
        }

        // Handle sickness timer
        if (this.sickTimer > 0) {
            this.sickTimer--;
            if (this.sickTimer === 0) {
                this.isSick = false;
                this.hideSickIndicator();
            }
            // Update sick indicator position
            if (this.sickIndicator) {
                this.sickIndicator.x = this.sprite.x;
                this.sickIndicator.y = this.sprite.y - 40;
            }
            return; // Can't do anything else while sick
        }

        // Busy at a cat tree: scratching, batting a pompom or napping on top.
        // Meal time interrupts it so the cat can go and eat.
        if (this.treeActivity) {
            if (isMealTime() && this.room !== 'dining') {
                this.endTreeActivity();
            } else {
                this.treeTimer--;
                if (this.treeActivity === 'perch' && this.tiredness > 0) {
                    this.tiredness = Math.max(0, this.tiredness - 0.15);
                }
                if (this.treeTimer <= 0) {
                    this.endTreeActivity();
                }
                return;
            }
        }

        // Clean up indicators if state has changed (do this first, before any other logic)
        if (this.sleepIndicator && !this.isSleeping) {
            this.hideSleepIndicator();
        }
        if (this.playIndicator && !this.isPlaying) {
            this.hidePlayIndicator();
        }
        if (this.sickIndicator && !this.isSick) {
            this.hideSickIndicator();
        }

        // Hide sleep indicator if cat is moving, eating, or playing
        if (this.sleepIndicator && (this.isMoving || this.isEating || this.isPlaying)) {
            this.hideSleepIndicator();
        }

        // Update indicator positions to follow cat (only if in correct state)
        if (this.sleepIndicator && this.isSleeping && !this.isMoving) {
            this.sleepIndicator.x = this.sprite.x;
            this.sleepIndicator.y = this.sprite.y - 40;
        }
        if (this.playIndicator && this.isPlaying) {
            this.playIndicator.x = this.sprite.x;
            this.playIndicator.y = this.sprite.y - 40;
        }

        // Handle play cooldown timer (prevents immediate re-play)
        if (this.playCooldown > 0) {
            this.playCooldown--;
        }

        if (this.fleeTimer > 0) {
            this.fleeTimer--;
        }
        if (!this.isMoving && !this.isPlaying && this.sprite.anims.timeScale !== 1) {
            this.sprite.anims.timeScale = 1; // normal speed again when standing/sitting
        }
        if (this.toyCooldown > 0) {
            this.toyCooldown--;
        }
        if (this.gardenCooldown > 0) {
            this.gardenCooldown--;
        }

        // Playing with a ball, the toy mouse or the tunnel in the garden
        if (this.gardenPlay) {
            this.updateGardenPlay();
            return;
        }

        // Playing with the wand toy: run to it and bat the bell
        if (this.toyMode) {
            this.updateToyPlay();
            return;
        }

        // Playing (chasing each other) or fighting with another cat
        if (this.playTimer > 0) {
            this.playTimer--;
            // Increase tiredness while playing
            if (this.tiredness < 100) {
                this.tiredness += 0.1;
            }
            if (this.playMode === 'chase') {
                this.updateChase();
            } else if (this.playMode === 'fight') {
                this.updateFight();
            }
            if (this.playTimer === 0) {
                this.endInteraction();
            }
            return;
        }

        // Handle litter box timer
        if (this.litterBoxTimer > 0) {
            this.litterBoxTimer--;
            if (this.litterBoxTimer === 0) {
                this.isUsingLitterBox = false;
                this.needsLitterBox = false;
                console.log(`${this.label} finished using litter box. Count still: ${this.foodEatenCount}`);
                // DON'T reset foodEatenCount here - keep counting toward 7
                if (this.currentLitterBox) {
                    this.currentLitterBox.swingFlap(); // comes back out through the flap
                    this.currentLitterBox.occupied = false;
                    this.currentLitterBox = null;
                }
                this.sprite.setVisible(true); // come back out of the box
            }
            return;
        }

        // Cats wake up when a meal starts so they can go to the dining room
        if (this.sleepTimer > 0 && isMealTime() && this.room !== 'dining') {
            this.wakeUp();
        }

        // Handle sleeping timer
        if (this.sleepTimer > 0) {
            this.sleepTimer--;
            // Reduce tiredness while sleeping
            if (this.tiredness > 0) {
                this.tiredness -= 0.15;
                if (this.tiredness < 0) this.tiredness = 0;
            }
            if (this.sleepTimer <= 0) {
                this.isSleeping = false;
                this.hideSleepIndicator();
                this.sprite.play(`${this.catType}_idle_anim`); // wake up and uncurl
                this.leaveBed();
            }
            return;
        }

        // Handle eating timer
        if (this.eatingTimer > 0) {
            this.eatingTimer--;
            // Reduce hunger while eating
            if (this.hunger > 0) {
                this.hunger -= 1.2; // Eating reduces hunger quickly
                if (this.hunger < 0) this.hunger = 0;
            }
            if (this.eatingTimer === 0) {
                this.isEating = false;
                this.targetFood = null;
                // Eating a full meal resets hunger to 0
                this.hunger = 0;

                // Track food eaten for litter box system
                this.foodEatenCount++;
                console.log(`${this.label} ate food. Count: ${this.foodEatenCount}`);
                console.log(`Checking vomit condition: foodEatenCount >= 7? ${this.foodEatenCount >= 7}`);
                console.log(`Checking litter box condition: foodEatenCount >= 3 && foodEatenCount % 3 === 0? ${this.foodEatenCount >= 3 && this.foodEatenCount % 3 === 0}`);

                // Check if cat has eaten 7 pieces - time to vomit!
                if (this.foodEatenCount >= 7) {
                    console.log(`${this.label} ate too much (${this.foodEatenCount} pieces)! Getting sick...`);
                    this.isSick = true;
                    this.sickTimer = 180; // Sick for 3 seconds
                    this.isMoving = false;
                    this.sprite.play(`${this.catType}_idle_anim`);
                    this.showSickIndicator();
                    this.throwUp();
                    this.foodEatenCount = 0; // Reset counter after vomiting
                    this.hunger = Math.min(50, this.hunger + 20); // Increase hunger after vomiting
                    console.log(`${this.label} vomited and food count reset to 0`);
                } else if (this.foodEatenCount >= 3 && this.foodEatenCount % 3 === 0) {
                    // Every 3 pieces (3, 6), need litter box
                    this.needsLitterBox = true;
                    console.log(`${this.label} needs litter box!`);
                }
            }
            return;
        }

        // Cats only eat at meal times (see MEALS in game.js); food placed
        // between meals waits on the floor until the next meal.
        const mealTime = isMealTime();
        const canEat = mealTime && this.room === 'dining';

        // Check for nearby food (reached food, but not if they need litter box)
        if (canEat && !this.isEating && !this.needsLitterBox && foodItems) {
            for (let food of foodItems) {
                if (food.checkCollision(this)) {
                    // Found food nearby, start eating
                    console.log(`${this.label} starting to eat. Current count: ${this.foodEatenCount}`);
                    this.isEating = true;
                    this.eatingTimer = 90; // Eat for 1.5 seconds
                    this.isMoving = false;
                    this.sprite.play(`${this.catType}_idle_anim`);
                    this.hideSleepIndicator(); // Make sure sleep indicator is gone when eating
                    food.eat();
                    this.targetFood = null;
                    return;
                }
            }
        }

        // Check for fresh food to target (wakes up sleeping cats, unless they need litter box)
        if (canEat && !this.targetFood && !this.needsLitterBox && foodItems) {
            for (let food of foodItems) {
                if (food.isFresh && !food.claimed && !food.eaten) {
                    // Found fresh unclaimed food, wake up and run to it
                    this.wakeUp();
                    this.cancelTreePlan();
                    this.targetFood = food;
                    food.claimed = true;
                    this.targetX = food.gridX;
                    this.targetY = food.gridY;
                    this.waitTimer = 0;
                    break;
                }
            }
        }

        // If targeting food, check if it's still valid
        if (this.targetFood && this.targetFood.eaten) {
            this.targetFood = null;
        }

        // Meeting another cat: sometimes they ignore each other, sometimes they
        // play (chase each other around) and sometimes they fight (hiss,
        // scuffle in a dust cloud and run off). Grumpy cats - hungry or
        // tired ones - fight more. Cats on their way to eat are left alone.
        const free = c => c.isFree() && c.playCooldown === 0;
        if (free(this) && otherCats) {
            for (let otherCat of otherCats) {
                if (otherCat === this || otherCat.room !== this.room || !free(otherCat)) continue;

                const dx = otherCat.gridX - this.gridX;
                const dy = otherCat.gridY - this.gridY;
                if (Math.sqrt(dx * dx + dy * dy) >= 0.5) continue;

                if (Math.random() < 0.4) {
                    // Not in the mood: walk on by (and don't ask again for a bit)
                    this.playCooldown = otherCat.playCooldown = 180;
                    break;
                }
                let fightChance = 0.25;
                if (this.hunger > 60 || otherCat.hunger > 60) fightChance += 0.25;
                if (this.tiredness > 60 || otherCat.tiredness > 60) fightChance += 0.2;
                if (Math.random() < fightChance) {
                    this.startFight(otherCat);
                } else {
                    this.startChase(otherCat);
                }
                return;
            }
        }

        // Check for litter boxes (priority over beds and wandering)
        if (this.needsLitterBox && !this.isUsingLitterBox && litterBoxes) {
            // First check if already near a litter box
            for (let litterBox of litterBoxes) {
                if (!litterBox.occupied && litterBox.checkNearby(this)) {
                    // Found an empty litter box nearby, use it!
                    console.log(`${this.label} is using litter box!`);
                    this.isUsingLitterBox = true;
                    this.litterBoxTimer = 120; // Use litter box for 2 seconds
                    this.currentLitterBox = litterBox;
                    litterBox.occupied = true;
                    this.sprite.setVisible(false); // inside the hooded box
                    litterBox.swingFlap(); // pushed through the cat flap
                    this.isMoving = false;
                    this.sprite.play(`${this.catType}_idle_anim`);

                    // Add waste to litter box (randomly poop or pee)
                    const wasteType = Math.random() > 0.5 ? 'poop' : 'pee';
                    litterBox.addWaste(this.scene, wasteType);
                    return;
                }
            }

            // Not near a litter box, find closest one and walk to it
            let closestLitterBox = null;
            let closestDistance = Infinity;
            for (let litterBox of litterBoxes) {
                if (!litterBox.occupied) {
                    const distance = Math.sqrt(
                        Math.pow(this.gridX - litterBox.entrance.x, 2) +
                        Math.pow(this.gridY - litterBox.entrance.y, 2)
                    );
                    if (distance < closestDistance) {
                        closestDistance = distance;
                        closestLitterBox = litterBox;
                    }
                }
            }

            // Set target to closest litter box
            if (closestLitterBox) {
                // The litter box is in the playroom: cats in the dining room walk back first
                if (this.goTo('play', closestLitterBox.entrance.x, closestLitterBox.entrance.y)) {
                    console.log(`${this.label} walking to litter box at (${closestLitterBox.gridX}, ${closestLitterBox.gridY})`);
                }
            }
        }

        // Meal times: go to the dining room. After a meal, leave the dining
        // room for the playroom (cats in the garden may stay out)
        if (!this.needsLitterBox && !this.isEating) {
            const where = this.route ? this.route.room : this.room;
            const wantRoom = mealTime ? 'dining' : (where === 'dining' ? 'play' : null);
            if (wantRoom && where !== wantRoom) {
                const spot = randomSpotIn(ROOMS[wantRoom]);
                this.goTo(wantRoom, spot.x, spot.y);
            }
        }

        // Check for nearby beds (only if not targeting food, and if tired)
        if (!this.isSleeping && !this.targetFood && !this.route && this.tiredness > 50 && beds) {
            for (let bed of beds) {
                if (!bed.occupied && bed.sprite.visible && bed.checkNearby(this)) {
                    // Found an empty bed: hop in and go to sleep on the cushion
                    this.isSleeping = true;
                    this.sleepTimer = Math.floor(180 + Math.random() * 180); // Sleep for 3-6 seconds (whole frames, so the countdown reaches 0)
                    this.isMoving = false;
                    this.lieInBed(bed);
                    this.playSleep(); // curl up with eyes closed
                    this.showSleepIndicator();
                    return;
                }
            }
            // Tired: walk over to the nearest free bed (only one cat heads to each bed)
            if (this.room === 'play' && !this.pendingTree) {
                const bed = this.targetBed;
                if (!bed || bed.occupied || !bed.sprite.visible || !beds.includes(bed)) {
                    const taken = new Set((typeof cats === 'undefined' ? [] : cats)
                        .filter(c => c !== this && c.targetBed).map(c => c.targetBed));
                    let best = null, bestDist = Infinity;
                    for (const b of beds) {
                        if (b.occupied || taken.has(b) || !b.sprite.visible) continue;
                        const d = Math.hypot(b.gridX - this.gridX, b.gridY - this.gridY);
                        if (d < bestDist) { best = b; bestDist = d; }
                    }
                    this.targetBed = best;
                    if (best) this.waitTimer = Math.min(this.waitTimer, 20);
                }
                // Keep heading for it (even after being distracted, or if the bed was moved)
                if (this.targetBed) {
                    this.targetX = this.targetBed.gridX;
                    this.targetY = this.targetBed.gridY;
                }
            }
            // Tired in the garden: come in for a nap
            if (this.room === 'garden' && beds.length > 0) {
                const spot = randomSpotIn(ROOMS.play);
                this.goTo('play', spot.x, spot.y);
            }
        } else {
            this.targetBed = null; // not looking for a bed right now
        }

        // Wait at current position for a bit
        if (this.waitTimer > 0) {
            this.waitTimer--;

            // If just stopped moving, switch to idle animation
            if (this.isMoving) {
                this.isMoving = false;
                this.sprite.play(`${this.catType}_idle_anim`);
            }
            return;
        }

        // Check if reached target
        const dx = this.targetX - this.gridX;
        const dy = this.targetY - this.gridY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 0.05) {
            // Reached the door mat on the way to another room
            if (this.route) {
                this.walkThroughDoor();
                return;
            }

            // Reached target
            if (this.targetFood) {
                // At food location, will eat on next update
                this.targetFood = null;
            } else if (this.pendingTree) {
                // Arrived at a cat tree spot
                this.startTreeActivity();
                return;
            } else {
                // Reached random wander target: after waiting, sometimes visit
                // a cat tree, otherwise wander somewhere else
                this.waitTimer = 60 + Math.random() * 120; // Wait 1-3 seconds
                const choice = Math.random();
                if (this.room === 'garden') {
                    if (choice < 0.5 && this.startGardenPlay()) {
                        // off to play with a garden toy
                    } else if (choice < 0.62 && this.approachAnotherCat()) {
                        // going over to another cat
                    } else if (choice < 0.75) {
                        // back inside through the cat flap
                        const spot = randomSpotIn(ROOMS.play);
                        this.goTo('play', spot.x, spot.y);
                    } else {
                        this.pickNewTarget();
                    }
                } else if (choice < 0.35 && this.planTreeActivity()) {
                    // heading for a cat tree
                } else if (choice < 0.6 && this.approachAnotherCat()) {
                    // going over to another cat (they may play or fight)
                } else if (choice < 0.72 && this.room === 'play' && !isMealTime() && this.tiredness <= 50) {
                    // out through the cat flap into the garden
                    const spot = randomSpotIn(ROOMS.garden);
                    this.goTo('garden', spot.x, spot.y);
                } else {
                    this.pickNewTarget();
                }
            }
            this.isMoving = false;
            this.sprite.play(`${this.catType}_idle_anim`);
            return;
        }

        // Start walk animation if not already walking
        if (!this.isMoving) {
            this.isMoving = true;
            this.sprite.play(`${this.catType}_walk_anim`);
            // Make sure to hide sleep indicator when starting to move
            this.hideSleepIndicator();
        }

        // Move toward target (faster if running to food)
        const currentSpeed = (this.targetFood || this.fleeTimer > 0) ? this.runSpeed : this.speed;
        const step = this.axisStep(dx, dy, currentSpeed);
        this.gridX += step.x;
        this.gridY += step.y;

        // Face the way it is walking on screen
        this.faceDirection(step.x, step.y, currentSpeed);

        // Update screen position
        const pos = ISO.toScreen(this.gridX, this.gridY);
        this.sprite.x = pos.x;
        this.sprite.y = pos.y;

        // Update depth for proper sorting (add 100 to ensure cats are above floor)
        this.sprite.setDepth(100 + this.gridX + this.gridY);
    }
}
