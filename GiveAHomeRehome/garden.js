// ===========================
// BACK GARDEN: decorations and toys
// ===========================
// The garden is ROOMS.garden (game.js), reached from the playroom through a
// cat flap. Cats wander out, bat balls and a toy mouse around the lawn and
// run through a crinkle tunnel (Cat.startGardenPlay in classes.js).

let gardenToys = [];

// Screen position of a fractional grid point (ISO.toScreen floors nothing, but
// keep it explicit here since toys roll to in-between spots)
function gardenScreen(gx, gy) {
    return { x: (gx - gy) * (ISO.TILE_WIDTH / 2), y: (gx + gy) * (ISO.TILE_HEIGHT / 2) };
}

class GardenToy {
    // kind: 'ball' | 'mouse' | 'tunnel'; roomKey: the garden it is in
    constructor(scene, kind, gx, gy, color = 0xe8414f, roomKey = 'garden') {
        this.scene = scene;
        this.kind = kind;
        this.roomKey = roomKey;
        this.gx = gx;
        this.gy = gy;
        this.color = color;
        this.reserved = null; // the cat playing with it
        this.rolling = false;
        this.hop = 0;

        if (kind === 'tunnel') {
            this.length = 3; // tiles, along grid x
            this.entry = { x: gx - 0.7, y: gy };          // back end (hidden side)
            this.exit = { x: gx + this.length + 0.3, y: gy }; // front opening
            this.drawTunnel();
            return;
        }

        this.shadow = scene.add.graphics();
        this.shadow.fillStyle(0x000000, 0.22);
        this.shadow.fillEllipse(0, 0, kind === 'ball' ? 13 : 16, 6);
        this.body = scene.add.graphics();
        if (kind === 'ball') this.drawBall(); else this.drawMouse();
        this.place();
    }

    drawBall() {
        const g = this.body;
        g.fillStyle(this.color, 1);
        g.fillCircle(0, 0, 6.5);
        // A stripe and a little bell-hole pattern, so you can see it roll
        g.lineStyle(2, 0xffffff, 0.9);
        g.beginPath();
        g.arc(0, 0, 6.5, Math.PI * 0.15, Math.PI * 0.85);
        g.strokePath();
        g.fillStyle(0xffffff, 0.75);
        g.fillCircle(-2.2, -2.5, 1.6);
        g.lineStyle(1, 0x2e2b27, 1);
        g.strokeCircle(0, 0, 6.5);
    }

    drawMouse() {
        const g = this.body;
        // Tail
        g.lineStyle(1.5, 0xd88a9a, 1);
        g.beginPath();
        g.moveTo(-7, 1);
        g.lineTo(-11, -1);
        g.lineTo(-14, 2);
        g.lineTo(-17, 0);
        g.strokePath();
        // Body
        g.fillStyle(0x9a9a9e, 1);
        g.fillEllipse(0, 0, 15, 9);
        g.fillStyle(0xb8b8bc, 1);
        g.fillEllipse(1, -1.5, 10, 4);
        g.lineStyle(1, 0x2e2b27, 1);
        g.strokeEllipse(0, 0, 15, 9);
        // Ear, eye, nose
        g.fillStyle(0xf0a8b8, 1);
        g.fillCircle(3, -4, 2.5);
        g.lineStyle(1, 0x2e2b27, 1);
        g.strokeCircle(3, -4, 2.5);
        g.fillStyle(0x2e2b27, 1);
        g.fillCircle(5, -1, 1);
        g.fillStyle(0xe86a8a, 1);
        g.fillCircle(7.5, 0.5, 1.2);
    }

    place() {
        const p = gardenScreen(this.gx, this.gy);
        this.shadow.setPosition(p.x, p.y);
        this.body.setPosition(p.x, p.y - (this.kind === 'ball' ? 6 : 4) - this.hop);
        const depth = 50 + this.gx + this.gy;
        this.shadow.setDepth(depth);
        this.body.setDepth(depth + 0.01);
    }

    // A cat swiped it: it rolls/skids off in direction (dx, dy)
    knock(dx, dy, strength = 1) {
        const room = ROOMS[this.roomKey];
        const len = Math.hypot(dx, dy) || 1;
        const dist = (this.kind === 'ball' ? 1.6 + Math.random() * 1.8 : 0.9 + Math.random() * 1.1) * strength;
        const tx = Phaser.Math.Clamp(this.gx + dx / len * dist, room.x0 + 1.3, room.x0 + room.w - 2);
        const ty = Phaser.Math.Clamp(this.gy + dy / len * dist, room.y0 + 1.3, room.y0 + room.h - 2);
        const travelled = Math.hypot(tx - this.gx, ty - this.gy);
        const duration = 350 + travelled * 260;
        this.rolling = true;
        this.scene.tweens.killTweensOf(this);
        this.scene.tweens.killTweensOf(this.body);
        this.scene.tweens.add({
            targets: this,
            gx: tx,
            gy: ty,
            duration,
            ease: 'Quad.easeOut',
            onUpdate: () => this.place(),
            onComplete: () => { this.rolling = false; this.place(); }
        });
        // Little bounces
        this.scene.tweens.add({
            targets: this,
            hop: { from: 0, to: this.kind === 'ball' ? 9 : 5 },
            duration: 120,
            yoyo: true,
            repeat: this.kind === 'ball' ? 1 : 0,
            ease: 'Quad.easeOut'
        });
        if (this.kind === 'ball') {
            // Roll: spin in the direction of travel on screen
            const screenDx = (dx - dy);
            this.scene.tweens.add({
                targets: this.body,
                angle: this.body.angle + (screenDx >= 0 ? 1 : -1) * travelled * 260,
                duration,
                ease: 'Quad.easeOut'
            });
        } else {
            // The mouse skids and spins round a bit, facing where it goes
            this.body.setScale((dx - dy) >= 0 ? 1 : -1, 1);
            this.scene.tweens.add({ targets: this.body, angle: { from: -25, to: 0 }, duration, ease: 'Quad.easeOut' });
        }
    }

    // Crinkle tunnel lying on the lawn along grid x, open at the front end
    drawTunnel() {
        const scene = this.scene;
        const R = 13; // tube radius in pixels
        const S = gardenScreen(this.gx, this.gy);
        const E = gardenScreen(this.gx + this.length, this.gy);
        S.y -= R; E.y -= R; // axis is a tube-radius above the ground
        const g = scene.add.graphics();

        // Shadow
        g.fillStyle(0x000000, 0.18);
        g.beginPath();
        g.moveTo(S.x - 4, S.y + R + 4);
        g.lineTo(E.x + 4, E.y + R + 4);
        g.lineTo(E.x + 10, E.y + R - 2);
        g.lineTo(S.x + 2, S.y + R - 6);
        g.closePath();
        g.fillPath();

        // Back end cap
        g.fillStyle(0x5d4687, 1);
        g.fillEllipse(S.x, S.y, R * 1.1, R * 2);
        // Tube body
        g.fillStyle(0x7b5ea7, 1);
        g.beginPath();
        g.moveTo(S.x, S.y - R);
        g.lineTo(E.x, E.y - R);
        g.lineTo(E.x, E.y + R);
        g.lineTo(S.x, S.y + R);
        g.closePath();
        g.fillPath();
        // Light along the top, shade underneath
        g.fillStyle(0x9d84c8, 1);
        g.beginPath();
        g.moveTo(S.x, S.y - R);
        g.lineTo(E.x, E.y - R);
        g.lineTo(E.x, E.y - R * 0.45);
        g.lineTo(S.x, S.y - R * 0.45);
        g.closePath();
        g.fillPath();
        g.fillStyle(0x5d4687, 1);
        g.beginPath();
        g.moveTo(S.x, S.y + R * 0.55);
        g.lineTo(E.x, E.y + R * 0.55);
        g.lineTo(E.x, E.y + R);
        g.lineTo(S.x, S.y + R);
        g.closePath();
        g.fillPath();
        // Wire rings (the crinkly ridges)
        const rings = 9;
        g.lineStyle(1.5, 0x4a3570, 0.8);
        for (let i = 1; i < rings; i++) {
            const t = i / rings;
            const cx = S.x + (E.x - S.x) * t, cy = S.y + (E.y - S.y) * t;
            g.beginPath();
            g.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, false);
            g.strokePath();
        }
        // Outline
        g.lineStyle(1.5, 0x2e2b27, 1);
        g.lineBetween(S.x, S.y - R, E.x, E.y - R);
        g.lineBetween(S.x, S.y + R, E.x, E.y + R);
        g.strokeEllipse(S.x, S.y, R * 1.1, R * 2);
        // Front opening
        g.fillStyle(0x9d84c8, 1);
        g.fillEllipse(E.x, E.y, R * 1.3, R * 2.1);
        g.fillStyle(0x24183a, 1);
        g.fillEllipse(E.x + 1, E.y + 1, R * 0.95, R * 1.7);
        g.lineStyle(1.5, 0x2e2b27, 1);
        g.strokeEllipse(E.x, E.y, R * 1.3, R * 2.1);

        g.setDepth(50 + this.gx + this.length + this.gy);
        this.body = g;
        this.mouth = E;
    }

    // Something is moving inside the tunnel
    rustle(times = 6) {
        if (this.kind !== 'tunnel') return;
        this.scene.tweens.add({
            targets: this.body,
            y: { from: 0, to: -1.5 },
            duration: 70,
            yoyo: true,
            repeat: times
        });
    }
}

// The cats' garden: lawn decorations and the toys
function createGarden(scene) {
    const room = ROOMS.garden;
    decorateLawn(scene, room, 'garden');

    // Toys
    gardenToys.push(new GardenToy(scene, 'ball', room.x0 + 5, room.y0 + 6, 0xe8414f));
    gardenToys.push(new GardenToy(scene, 'ball', room.x0 + 9, room.y0 + 4, 0x3f8fe0));
    gardenToys.push(new GardenToy(scene, 'mouse', room.x0 + 7, room.y0 + 7.5));
    gardenToys.push(new GardenToy(scene, 'tunnel', room.x0 + 5, room.y0 + 2.5));
}

// Lawn decorations for a garden room (drawn once): stepping stones from its
// flap, grass tufts and flowers, a flower bed along the fence, two bushes
function decorateLawn(scene, room, seed) {
    const deco = scene.add.graphics();
    deco.setDepth(3); // on the lawn, under everything that stands on it

    // Stepping stones from the flap into the garden
    const flap = Object.values(room.links)[0];
    deco.fillStyle(0xb9b4a6, 1);
    deco.lineStyle(1, 0x7d786c, 1);
    [[1.2, 0.2], [2.3, -0.3], [3.4, 0.25]].forEach(([dx, dy]) => {
        const p = gardenScreen(flap.x + dx, flap.y + dy);
        deco.fillEllipse(p.x, p.y, 26, 12);
        deco.strokeEllipse(p.x, p.y, 26, 12);
    });

    // Grass tufts and little flowers scattered over the lawn
    const rnd = new Phaser.Math.RandomDataGenerator([seed]); // same lawn every time
    for (let i = 0; i < 60; i++) {
        const gx = room.x0 + 1 + rnd.frac() * (room.w - 2);
        const gy = room.y0 + 1 + rnd.frac() * (room.h - 2);
        const p = gardenScreen(gx, gy);
        if (i % 3 === 0) {
            const c = [0xffffff, 0xffe066, 0xf49ac1, 0xc6a7ff][i % 4];
            deco.fillStyle(c, 1);
            for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) deco.fillCircle(p.x + ox, p.y + oy, 1.6);
            deco.fillStyle(0xf2b134, 1);
            deco.fillCircle(p.x, p.y, 1.2);
        } else {
            deco.lineStyle(1.5, 0x5e9a3f, 1);
            deco.lineBetween(p.x - 3, p.y, p.x - 4, p.y - 5);
            deco.lineBetween(p.x, p.y, p.x, p.y - 6);
            deco.lineBetween(p.x + 3, p.y, p.x + 4, p.y - 5);
        }
    }

    // Flower bed along the fence
    for (let x = room.x0 + 2; x < room.x0 + room.w - 1; x += 1) {
        const p = gardenScreen(x, room.y0 + 0.75);
        deco.fillStyle(0x6b4a2e, 1);
        deco.fillEllipse(p.x, p.y, 30, 10);
        const c = [0xe8414f, 0xffd84d, 0xf49ac1, 0xffffff, 0x9b7bff][x % 5];
        deco.fillStyle(0x4f8a35, 1);
        deco.fillEllipse(p.x - 6, p.y - 4, 8, 6);
        deco.fillEllipse(p.x + 6, p.y - 3, 8, 6);
        deco.fillStyle(c, 1);
        deco.fillCircle(p.x - 6, p.y - 7, 2.5);
        deco.fillCircle(p.x + 1, p.y - 9, 2.5);
        deco.fillCircle(p.x + 7, p.y - 6, 2.5);
    }

    // Round bushes in the back corner and by the house
    [[room.x0 + room.w - 2, room.y0 + 1.2, 22], [room.x0 + 1.2, room.y0 + room.h - 2, 18]].forEach(([gx, gy, r]) => {
        const p = gardenScreen(gx, gy);
        const b = scene.add.graphics();
        b.fillStyle(0x000000, 0.18);
        b.fillEllipse(0, 2, r * 2.2, r * 0.8);
        b.fillStyle(0x3f7a30, 1);
        b.fillCircle(-r * 0.5, -r * 0.6, r * 0.7);
        b.fillCircle(r * 0.5, -r * 0.6, r * 0.7);
        b.fillCircle(0, -r * 1.0, r * 0.8);
        b.fillStyle(0x58a142, 1);
        b.fillCircle(-r * 0.3, -r * 1.1, r * 0.4);
        b.fillCircle(r * 0.35, -r * 0.8, r * 0.35);
        b.setPosition(p.x, p.y);
        b.setDepth(50 + gx + gy);
    });
}
