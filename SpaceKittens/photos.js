// ===========================
// 📸 PHOTOS and the 📔 ALBUM
// ===========================
// 📸 hides the buttons, takes a picture of the game and keeps a small copy
// (320x240 JPEG) in store 'album' (newest first, ALBUM_MAX). Nothing leaves
// this computer. `photoing` tells the buttons to stay hidden for a moment.

const ALBUM_MAX = 12;
let photoing = false;

function createPhotos(scene) {
    iconButton(scene, 768, 148, '📸', () => { if (!frozen() && !photoing) takePhoto(scene); });
    iconButton(scene, 768, 204, '📔', () => { if (!frozen() && !eaten) openAlbum(scene); });
}

function takePhoto(scene) {
    photoing = true;
    const hud = scene.children.list.filter(o => o.visible && o.depth >= 1499 && o.depth <= 1500);
    hud.forEach(o => o.setVisible(false));
    scene.game.renderer.snapshot(img => {
        photoing = false;
        hud.forEach(o => o.setVisible(true));
        const c = document.createElement('canvas');
        c.width = 320; c.height = 240;
        c.getContext('2d').drawImage(img, 0, 0, 320, 240);
        const album = [c.toDataURL('image/jpeg', 0.8), ...store.get('album', [])].slice(0, ALBUM_MAX);
        store.set('album', album);
        Sounds.click();
        scene.cameras.main.flash(250);
        floatText(scene, player.sprite.x, player.sprite.y - 70, `📸 ${album.length}/${ALBUM_MAX}`);
    });
}

function openAlbum(scene) {
    const P = openPanel(scene, '📔 My photos'), album = store.get('album', []);
    if (!album.length) { P.text(400, 290, 'No photos yet!\nPress 📸 to take one.', '26px'); return; }
    album.forEach((data, i) => {
        const key = `photo${Date.now()}_${i}`;
        scene.textures.once('addtexture-' + key, () => {
            if (!P.open) { scene.textures.remove(key); return; }
            const x = 130 + (i % 4) * 180, y = 165 + Math.floor(i / 4) * 145;
            const im = P.add(scene.add.image(x, y, key).setDisplaySize(164, 123)).setInteractive({ useHandCursor: true });
            im.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); Sounds.click(); big(key, data); });
            const old = P.onClose; P.onClose = () => { if (old) old(); scene.textures.remove(key); };
        });
        scene.textures.addBase64(key, data);
    });
    const big = (key, data) => {
        const bits = [dimScreen(scene, 3650, 0.95), scene.add.image(400, 265, key).setDisplaySize(600, 450).setScrollFactor(0).setDepth(3651)];
        const shut = () => bits.forEach(b => b.destroy());
        bits.push(bigButton(scene, 290, 545, '⬅ Back', shut, { depth: 3652, color: 0x6a6a78 }),
            bigButton(scene, 520, 545, '🗑️ Throw away', () => { store.set('album', store.get('album', []).filter(d => d !== data)); shut(); P.close(); openAlbum(scene); }, { depth: 3652, color: 0xc0566a }));
    };
}
