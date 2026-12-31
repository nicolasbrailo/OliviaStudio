// ===========================
// UI HELPERS: big buttons, speech bubbles, floating text, coins
// ===========================
// The canvas is 800x600 and scaled to fit the window. UI uses
// setScrollFactor(0) so it stays put when the camera moves.
// Depths: floor 0, walls 10, furniture 50+x+y, people/pets 100+x+y,
// bubbles 1450, HUD 1500, menus/panels 3000+, title 5000+.
// The owner is a child: buttons are BIG, few words, emojis help.

// A big rounded button. Returns a Container (setVisible / destroy it).
function bigButton(scene, x, y, label, onClick, opts = {}) {
    const w = opts.w || 220, h = opts.h || 56; let paintCol = opts.color ?? 0x3a9a5a;
    const c = scene.add.container(x, y).setScrollFactor(0).setDepth(opts.depth || 3000);
    const bg = scene.add.graphics();
    const draw = hover => {
        bg.clear();
        bg.fillStyle(0x000000, 0.25).fillRoundedRect(-w / 2 + 3, -h / 2 + 4, w, h, 14);
        bg.fillStyle(hover ? Phaser.Display.Color.ValueToColor(paintCol).lighten(12).color : paintCol, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 14);
        bg.lineStyle(3, 0xffffff, 0.8).strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    };
    draw(false);
    const t = scene.add.text(0, 0, label, { fontSize: opts.fontSize || '22px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    c.add([bg, t]);
    c.label = t; c.paint = col => { if (col === opts.now) return; opts.now = col; paintCol = col; draw(false); };
    c.setSize(w, h).setInteractive({ useHandCursor: true });
    c.on('pointerover', () => draw(true));
    c.on('pointerout', () => draw(false));
    c.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); Sounds.click(); onClick(); });
    return c;
}

// A small corner button (emoji)
function iconButton(scene, x, y, emoji, onClick) {
    const b = scene.add.text(x, y, emoji, { fontSize: '28px', backgroundColor: '#2c3e50cc', padding: { x: 6, y: 4 } })
        .setOrigin(0.5).setScrollFactor(0).setDepth(1500).setInteractive({ useHandCursor: true });
    b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); onClick(b); });
    return b;
}

// A dimmed full-screen panel behind menus; returns the Graphics
function dimScreen(scene, depth, alpha = 0.7) {
    return scene.add.graphics().setScrollFactor(0).setDepth(depth)
        .fillStyle(0x020208, alpha).fillRect(0, 0, 800, 600)
        .setInteractive(new Phaser.Geom.Rectangle(0, 0, 800, 600), Phaser.Geom.Rectangle.Contains);
}

// Speech bubble that follows a person/pet (anything with a .sprite)
function showBubble(who, text, ms = 2600) {
    const scene = who.sprite.scene;
    if (who.bubble) who.bubble.destroy();
    who.bubble = scene.add.text(0, 0, text, {
        fontSize: '17px', color: '#2e2b27', backgroundColor: '#ffffffee', padding: { x: 6, y: 3 }, wordWrap: { width: 260 }
    }).setOrigin(0.5, 1).setDepth(1450);
    who.bubbleUntil = scene.time.now + ms;
}
function updateBubble(who) {
    if (!who.bubble) return;
    if (who.sprite.scene.time.now > who.bubbleUntil || !who.sprite.visible) { who.bubble.destroy(); who.bubble = null; return; }
    who.bubble.setPosition(who.sprite.x, who.sprite.y - who.sprite.displayHeight - 4);
}

// "+1 🪙" that floats up and fades
function floatText(scene, x, y, text, color = '#ffe066') {
    const t = scene.add.text(x, y, text, { fontSize: '18px', color, fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 4 })
        .setOrigin(0.5).setDepth(1460);
    scene.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 1100, onComplete: () => t.destroy() });
}

// Coins (saved)
let coins = 0, coinText = null;
function createCoins(scene) {
    coins = store.get('coins', 0);
    coinText = scene.add.text(14, 14, '', { fontSize: '20px', color: '#ffffff', backgroundColor: '#2c3e50cc', padding: { x: 8, y: 4 } })
        .setScrollFactor(0).setDepth(1500);
    addCoins(0);
}
function addCoins(n, x, y) {
    coins = Math.max(0, coins + n);
    store.set('coins', coins);
    if (coinText) coinText.setText(`🪙 ${coins}`);
    if (n > 0) { Sounds.coin(); if (x !== undefined) floatText(coinText.scene, x, y, `+${n} 🪙`); }
}
