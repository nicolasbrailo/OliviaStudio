// ===========================
// 🪞 AS YOU: every picture of "you" is the character you play as
// ===========================
// Owner: "whenever i start something like the ice rink suzy appears even in mirrors". wearSkin() (skins.js) only dresses the
// player who walks about. The games, mirrors, twins, photos and shadows drew Suzy: as a sprite ('playerTex', 'youZ' = you
// asleep) or with shapes (kitGirl and friends). Now:
//  - every sprite that is made with 'playerTex' / 'youZ' gets your character's picture (and its size) by itself. As Cody,
//    'partnerTex' is Suzy. Nothing to do in a new chapter: write 'playerTex' and it works;
//  - for shapes: asYou(g, x, y, h) draws your character on the graphics g (feet at x, y, a person h pixels tall) and says
//    true; it says false when you are Suzy, then draw her: if (!asYou(g, x, y, h)) { ...shapes... }. g.clear() takes it away.
// Not in the animal stories, on the title screen, in bonus 44 and where the story makes you somebody else: youNow() = null.

let youBusy = false;
function youNow(scene) {
    if (youBusy || titleOpen || !player || !player.sprite || !scene || scene !== player.sprite.scene || (bonus && (bonus.tale || bonus.n === 44))) return null;
    youBusy = true; try { wearSkin(scene); } finally { youBusy = false; } const n = skinNow(); return !player.skinned ? (player.turned && won.man ? [player.turned, 1.8] : null) : won.man && HUMAN[n] ? [HUMAN[n][0](scene), HUMAN[n][2] || 1.5] : skinGot;
}
// What stands for this picture now: [texture, size] or null = as it is
const youFor = (scene, key) => { const Y = youNow(scene); if (!Y) return null; return key === 'partnerTex' ? skinNow() === PARTNER_NAME ? ['playerTex', 1.5] : null : Y; };
const plainMakeSprite = Phaser.GameObjects.GameObjectFactory.prototype.sprite, SpriteP = Phaser.GameObjects.Sprite.prototype;
Phaser.GameObjects.GameObjectFactory.prototype.sprite = function (x, y, key, frame) {
    const s = plainMakeSprite.call(this, x, y, key, frame); if (key !== 'playerTex' && key !== 'youZ' && key !== 'partnerTex') return s; const Y = youFor(this.scene, key); if (!Y) return s;
    let F = Y[1] / 1.5, a = 1, b = 1; s.asYou = true; s.setScale = (u = 1, v = u) => { a = u; b = v; return SpriteP.setScale.call(s, a * F, b * F); };
    s.setTexture = (k, f) => { const same = k === key; F = same ? Y[1] / 1.5 : 1; SpriteP.setTexture.call(s, same ? Y[0] : k, f); return s.setScale(a, b); };
    return s.setTexture(key, typeof frame === 'number' ? frame : 0);
};
const youCast = addCast; addCast = (name, tex, voice, ...rest) => { const o = youCast(name, tex, voice, ...rest); if (o.sprite.asYou && voice === MY_VOICE) o.voice = player.voice; else if (o.sprite.asYou && tex === 'partnerTex') o.voice = { ...MY_VOICE }; return o; };

function asYou(g, x, y, h, who = 'playerTex') {
    const Y = youFor(g.scene, who); if (!Y) return false;
    if (!g.youL) { g.youL = []; g.youI = 0; const clear = g.clear; g.clear = () => { g.youL.forEach(s => s.setVisible(false)); g.youI = 0; return clear.call(g); }; g.once('destroy', () => g.youL.forEach(s => s.destroy())); }
    const s = g.youL[g.youI++] || g.youL[g.youL.push(plainMakeSprite.call(g.scene.add, 0, 0, Y[0], 0).setOrigin(0.5, 0.95).setScrollFactor(0)) - 1]; if (s.texture.key !== Y[0]) s.setTexture(Y[0], 0);
    if (g.mask) s.setMask(g.mask); else if (y > 372 && !s.mask) { const m = g.scene.make.graphics().setScrollFactor(0); m.fillStyle(0xffffff, 1).fillRect(110, 40, 580, 330); s.once('destroy', () => m.destroy()); s.setMask(m.createGeometryMask()); }
    s.setPosition(x, y).setScale(h / 46 * Y[1] / 1.5).setDepth(g.depth + 0.01).setAlpha(g.alpha).setVisible(true); return true;
}
// The four that are made once, before the game begins
function youSync(scene) {
    const old = (o, key, z) => { if (!o) return; const Y = youFor(scene, key), k = Y ? Y[0] : key; if (o.texture.key === k) return; SpriteP.setTexture.call(o, k, 0); SpriteP.setScale.call(o, z * (Y ? Y[1] / 1.5 : 1)); if (o === pictureYou) { const w = o.frame.realWidth, h = o.frame.realHeight; if (w === 32 && h === 48) o.setCrop(6, 3, 20, 19); else o.setCrop(w * 0.15, 0, w * 0.7, h * 0.6); } };
    old(mirrorYou, 'playerTex', 1.05); old(pictureYou, 'playerTex', 1.05); old(sleeper, 'youZ', 1.35); old(copyS, 'playerTex', 1.5);
}
