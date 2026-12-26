// ===========================
// CAT TREES AND SCRATCHING POSTS
// ===========================

// Playroom furniture cats can use:
//  - 'tower': sisal posts, a cube hideaway, a middle platform, a bed on top
//    and dangling pompoms
//  - 'post': a tall sisal scratching post with a pompom hanging from its cap
// Each one offers "spots" for cat activities (see Cat.planTreeActivity):
//  scratch - stand in front of a post and scratch it
//  bat     - stand under a pompom and bat it
//  perch   - jump up into the top bed and nap (tower only)
//  hide    - crawl into the cube hideaway; eyes peek out of the hole (tower only)
class CatTree {
    constructor(scene, gridX, gridY, kind = 'tower') {
        this.scene = scene;
        this.gridX = gridX;
        this.gridY = gridY;
        this.kind = kind;
        this.pompoms = [];
        this.spots = {};    // activity -> { x, y, ... }
        this.reserved = {}; // activity -> cat using or walking to it

        this.graphics = scene.add.graphics();
        this.graphics.setDepth(50 + gridX + gridY);
        this.sprite = this.graphics;

        if (kind === 'tower') {
            this.drawTower();
        } else {
            this.drawPost();
        }
    }

    // Screen point for a grid position, raised `h` pixels above the floor
    point(gx, gy, h = 0) {
        const p = ISO.toScreen(gx, gy);
        return { x: p.x, y: p.y - h };
    }

    // Carpeted iso slab centred on (cx, cy), half-sizes w x d tiles, top at
    // height h, `thick` pixels thick
    slab(cx, cy, w, d, h, thick, colors) {
        const g = this.graphics;
        const P = (x, y, hh) => this.point(x, y, hh);
        const A = [cx - w, cy - d], B = [cx + w, cy - d], C = [cx + w, cy + d], D = [cx - w, cy + d];
        g.fillStyle(colors.right, 1);
        g.fillPoints([P(...B, h), P(...C, h), P(...C, h - thick), P(...B, h - thick)], true);
        g.fillStyle(colors.front, 1);
        g.fillPoints([P(...D, h), P(...C, h), P(...C, h - thick), P(...D, h - thick)], true);
        g.fillStyle(colors.top, 1);
        g.fillPoints([P(...A, h), P(...B, h), P(...C, h), P(...D, h)], true);
        g.lineStyle(1, colors.edge, 0.8);
        g.strokePoints([P(...D, h), P(...C, h), P(...B, h)], false);
    }

    // Sisal-rope wrapped post from height h0 up to h1
    post(gx, gy, h0, h1, radius = 6) {
        const g = this.graphics;
        const bottom = this.point(gx, gy, h0), top = this.point(gx, gy, h1);
        g.fillStyle(0xd9c08c, 1);
        g.fillRect(bottom.x - radius, top.y, radius * 2, bottom.y - top.y);
        g.fillStyle(0xbfa26e, 1); // shaded right side
        g.fillRect(bottom.x + radius * 0.3, top.y, radius * 0.7, bottom.y - top.y);
        // Rope windings
        g.lineStyle(1, 0xa88a55, 0.8);
        for (let y = top.y + 2; y < bottom.y; y += 3) {
            g.lineBetween(bottom.x - radius, y + 1, bottom.x + radius, y - 1);
        }
        // A few frayed bits where it's been scratched
        g.lineStyle(1, 0xf0dcae, 0.9);
        for (let i = 0; i < 4; i++) {
            const y = bottom.y - 8 - i * 5;
            g.lineBetween(bottom.x - radius - 1, y, bottom.x - radius - 3, y + 2);
        }
    }

    // Round cushioned bed sitting at height h
    bed(gx, gy, h) {
        const g = this.graphics;
        const c = this.point(gx, gy, h);
        g.fillStyle(0x6e3f6b, 1);
        g.fillEllipse(c.x, c.y + 2, 46, 22); // outer side
        g.fillStyle(0x8e5a8a, 1);
        g.fillEllipse(c.x, c.y - 1, 46, 20); // rim
        g.fillStyle(0xe7c6e3, 1);
        g.fillEllipse(c.x, c.y - 1, 32, 12); // cushion
        g.fillStyle(0xf6e1f3, 1);
        g.fillEllipse(c.x - 4, c.y - 3, 14, 4); // highlight
    }

    // Cube hideaway with a round entrance on the front
    cube(cx, cy, size, h0, height) {
        const colors = { top: 0xc9b597, right: 0x9c8767, front: 0xb29d7d, edge: 0x7d6a4e };
        this.slab(cx, cy, size, size, h0 + height, height, colors);
        const hole = this.point(cx, cy + size, h0 + height / 2);
        const g = this.graphics;
        g.fillStyle(0x3a2d20, 1);
        g.fillEllipse(hole.x, hole.y, 18, 18);
        g.lineStyle(2, 0x8a7556, 1);
        g.strokeEllipse(hole.x, hole.y, 18, 18);
    }

    // A pompom on a string hanging from (gx, gy) at height h; it sways gently
    addPompom(gx, gy, h, length, color) {
        const p = this.point(gx, gy, h);
        const g = this.scene.add.graphics();
        g.lineStyle(1, 0xf2f2f2, 1);
        g.lineBetween(0, 0, 0, length);
        g.fillStyle(color, 1);
        g.fillCircle(0, length + 4, 5);
        g.fillStyle(0xffffff, 0.5);
        g.fillCircle(-2, length + 2, 1.8);
        g.setPosition(p.x, p.y);
        g.setDepth(50.4 + this.gridX + this.gridY);

        const pompom = { graphics: g, sway: null, gx, gy };
        this.pompoms.push(pompom);
        this.startSway(pompom);
        return this.pompoms.length - 1;
    }

    startSway(pompom) {
        pompom.graphics.setAngle(-10);
        pompom.sway = this.scene.tweens.add({
            targets: pompom.graphics,
            angle: 10,
            duration: 900 + Math.random() * 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    // A cat bats the pompom: it swings hard, then goes back to swaying
    batPompom(index) {
        const pompom = this.pompoms[index];
        if (!pompom) return;
        if (pompom.sway) pompom.sway.stop();
        this.scene.tweens.chain({
            targets: pompom.graphics,
            tweens: [
                { angle: 55, duration: 180, ease: 'Quad.easeOut' },
                { angle: -45, duration: 320, ease: 'Sine.easeInOut' },
                { angle: 30, duration: 300, ease: 'Sine.easeInOut' },
                { angle: -15, duration: 280, ease: 'Sine.easeInOut' }
            ],
            onComplete: () => this.startSway(pompom)
        });
    }

    // Little bits of sisal falling from a post while a cat scratches it
    scratchFluff(gx, gy, h) {
        for (let i = 0; i < 5; i++) {
            const p = this.point(gx, gy, h - i * 4);
            const bit = this.scene.add.circle(p.x - 6, p.y, 1.5, 0xe8d3a3);
            bit.setDepth(150 + this.gridX + this.gridY);
            this.scene.tweens.add({
                targets: bit,
                x: p.x - 10 - Math.random() * 8,
                y: p.y + 14 + Math.random() * 10,
                alpha: 0,
                delay: i * 120,
                duration: 700,
                onComplete: () => bit.destroy()
            });
        }
    }

    // Two eyes glowing in the cube's hole while a cat hides inside; they blink
    // now and then and glance from side to side
    showPeekingEyes() {
        if (this.eyes || !this.cubeHole) return;
        const g = this.scene.add.graphics();
        g.fillStyle(0xd6f25c, 1);
        g.fillEllipse(-3.5, 0, 3.5, 4);
        g.fillEllipse(3.5, 0, 3.5, 4);
        g.fillStyle(0x1a1a1a, 1);
        g.fillEllipse(-3.5, 0, 1.2, 3.2);
        g.fillEllipse(3.5, 0, 1.2, 3.2);
        g.setPosition(this.cubeHole.x, this.cubeHole.y + 1);
        g.setDepth(50.5 + this.gridX + this.gridY);
        g.setAlpha(0);
        this.eyes = g;

        // Fade in once the cat has settled, then blink and look around
        this.scene.tweens.add({ targets: g, alpha: 1, delay: 500, duration: 300 });
        this.eyesBlink = this.scene.time.addEvent({
            delay: 1400,
            loop: true,
            callback: () => {
                if (!this.eyes) return;
                if (Math.random() < 0.5) {
                    this.scene.tweens.add({ targets: g, scaleY: 0.1, duration: 80, yoyo: true });
                } else {
                    const dx = (Math.random() - 0.5) * 6;
                    this.scene.tweens.add({ targets: g, x: this.cubeHole.x + dx, duration: 250, ease: 'Sine.easeInOut' });
                }
            }
        });
    }

    hidePeekingEyes() {
        if (this.eyesBlink) {
            this.eyesBlink.remove();
            this.eyesBlink = null;
        }
        if (this.eyes) {
            this.scene.tweens.killTweensOf(this.eyes);
            this.eyes.destroy();
            this.eyes = null;
        }
    }

    drawTower() {
        const { gridX: tx, gridY: ty } = this;
        const carpet = { top: 0xb8b0a2, right: 0x8f877a, front: 0xa39b8d, edge: 0x6f685d };

        // Base board
        this.slab(tx, ty, 0.75, 0.75, 8, 8, carpet);
        // Tall post at the back carrying the top bed
        this.post(tx - 0.35, ty - 0.35, 8, 78, 6);
        // Cube hideaway on the base, front left
        this.cube(tx - 0.3, ty + 0.25, 0.32, 8, 26);
        // Shorter post at the front right carrying the middle platform
        this.post(tx + 0.4, ty + 0.15, 8, 44, 5);
        // Middle platform
        this.slab(tx + 0.3, ty + 0.05, 0.42, 0.42, 48, 5, carpet);
        // Top bed
        this.slab(tx - 0.35, ty - 0.35, 0.38, 0.38, 82, 5, carpet);
        this.bed(tx - 0.35, ty - 0.35, 84);

        // Pompoms dangling from the platforms
        const p1 = this.addPompom(tx + 0.55, ty + 0.4, 44, 20, 0xff6f91);
        this.addPompom(tx - 0.1, ty - 0.05, 78, 26, 0x6fc3ff);

        this.spots.scratch = { x: tx - 0.35, y: ty + 0.85, post: { gx: tx - 0.35, gy: ty - 0.35, h: 40 } };
        this.spots.bat = { x: tx + 0.55, y: ty + 1.0, pompom: p1 };
        this.spots.perch = { x: tx + 0.2, y: ty + 1.0, top: { gx: tx - 0.35, gy: ty - 0.35, h: 86 } };
        this.spots.hide = { x: tx - 0.3, y: ty + 0.95 };
        this.cubeHole = this.point(tx - 0.3, ty + 0.25 + 0.32, 8 + 26 / 2); // centre of the cube's hole
        this.eyes = null;
    }

    drawPost() {
        const { gridX: tx, gridY: ty } = this;
        const carpet = { top: 0xa9c0b0, right: 0x7f9688, front: 0x93ab9b, edge: 0x617468 };

        this.slab(tx, ty, 0.45, 0.45, 7, 7, carpet);
        this.post(tx, ty, 7, 66, 7);
        this.slab(tx, ty, 0.32, 0.32, 70, 4, carpet); // cap
        const p = this.addPompom(tx + 0.3, ty + 0.3, 66, 22, 0xffd166);

        this.spots.scratch = { x: tx - 0.1, y: ty + 0.75, post: { gx: tx, gy: ty, h: 36 } };
        this.spots.bat = { x: tx + 0.35, y: ty + 0.9, pompom: p };
    }
}
