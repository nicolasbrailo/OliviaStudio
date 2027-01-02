// ===========================
// SPACE ALIEN KITTENS (drawn in code into a sprite sheet texture)
// ===========================
// makeKittenTexture(scene, key, look): 5 frames of 32x32 pixel art, used by
// the player AND the babies. Feet at the bottom (origin 0.5, 0.95). Art
// faces right; flipX to face left.
// look: { fur, light, glow, spots, eyes: 1|2 } (glow = antennas and nose).
// Shapes are painted on a pixel grid, then get a 1px dark outline.
// NEVER remake a texture while a sprite uses it unless you re-set its frame.

const KIT = 32;
const FRAME = { STAND: 0, WALK_A: 1, WALK_B: 2, WAVE: 3, HAPPY: 4 };
const KIT_OUTLINE = '#2e2b27';

function makeKittenTexture(scene, key, look) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const n = 5, tex = scene.textures.createCanvas(key, KIT * n, KIT), ctx = tex.getContext();
    for (let f = 0; f < n; f++) {
        paintKitten(ctx, f * KIT, look, f);
        tex.add(f, 0, f * KIT, 0, KIT, KIT);
    }
    tex.refresh();
    return key;
}

function paintKitten(ctx, ox, L, f) {
    const px = Array.from({ length: KIT }, () => Array(KIT).fill(null));
    const dot = (x, y, c) => { if (x >= 0 && y >= 0 && x < KIT && y < KIT) px[y][x] = c; };
    const ell = (cx, cy, rx, ry, c, edge) => {
        const inside = (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
        for (let y = 0; y < KIT; y++) for (let x = 0; x < KIT; x++) if (inside(x, y)) {
            const rim = edge && x < 17 && y > 17 && px[y][x] && !(inside(x + 1, y) && inside(x - 1, y) && inside(x, y + 1) && inside(x, y - 1));
            dot(x, y, rim ? KIT_OUTLINE : c);
        }
    };
    const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c); };

    const step = f === FRAME.WALK_A ? 1 : f === FRAME.WALK_B ? -1 : 0;
    const up = f === FRAME.HAPPY ? 1 : 0;
    // tail, curling up, with a glowing tip
    box(3, 19 - up, 2, 6, L.fur); box(4, 23, 3, 2, L.fur);
    box(2 + (step > 0 ? 1 : 0), 17 - up, 3, 2, L.glow);
    // legs (the far ones darker)
    box(8 - step, 26, 2, 4, L.spots); box(16 + step, 26, 2, 4, L.spots);
    box(6 + step * 2, 26, 3, 4, L.fur); box(6 + step * 2, 29, 3, 1, L.light);
    if (f !== FRAME.WAVE) { box(18 - step * 2, 26, 3, 4, L.fur); box(18 - step * 2, 29, 3, 1, L.light); }
    // body, tummy, spots
    ell(12.5, 24, 7.5, 4, L.fur);
    ell(13, 27, 5, 1.4, L.light);
    box(8, 21, 2, 2, L.spots); box(11, 23, 2, 2, L.spots); box(6, 24, 1, 1, L.spots);
    // antennas
    for (const [x, lean] of [[16, -1], [22, 1]]) {
        for (let y = 4; y < 9; y++) dot(x + (y < 6 ? lean : 0), y, KIT_OUTLINE);
        box(x + lean - 1 + (up ? lean : 0), 1, 3, 3, L.glow);
    }
    // ears
    for (const x0 of [11, 23]) for (let j = 0; j < 6; j++) {
        const w = 1 + j, x = x0 + (x0 < 15 ? 0 : 5 - j);
        box(x, 6 + j, w, 1, L.fur);
        if (j > 2) box(x + 1, 6 + j, w - 2, 1, '#ff9ecb');
    }
    // head
    ell(20, 15.5, 8.5, 6.6, L.fur, true);
    ell(21.5, 19, 4, 2, L.light);
    // big shiny alien eyes (or one huge one)
    const shut = f === FRAME.HAPPY;
    const eye = (x, w) => {
        if (shut) { box(x + 1, 14, w - 2, 1, KIT_OUTLINE); dot(x, 15, KIT_OUTLINE); dot(x + w - 1, 15, KIT_OUTLINE); return; }
        box(x + 1, 12, w - 2, 6, '#17132e'); box(x, 13, w, 4, '#17132e');
        box(x + 1, 13, 2, 2, '#ffffff'); dot(x + w - 2, 16, L.glow);
    };
    if (L.eyes === 1) eye(18, 6); else { eye(15, 4); eye(22, 4); }
    dot(20, 18, '#ff6fa5'); dot(21, 18, '#ff6fa5');          // nose
    dot(19, 20, KIT_OUTLINE); dot(20, 20, KIT_OUTLINE); dot(21, 20, KIT_OUTLINE); dot(22, 20, KIT_OUTLINE);
    dot(18, 19, KIT_OUTLINE); dot(23, 19, KIT_OUTLINE);      // smile
    if (f === FRAME.WAVE) { box(26, 20, 3, 5, L.fur); box(26, 19, 3, 2, L.light); box(20, 24, 7, 2, L.fur); }

    if (L.robot) {                                           // the cardboard robot disguise (sneak.js)
        box(6, 19, 13, 9, '#9aa6b8'); box(8, 21, 4, 3, '#ff5d7a'); box(13, 21, 4, 1, '#25e6ff'); box(13, 23, 4, 1, '#ffe066');
        box(12, 8, 17, 4, '#c3ccd9'); box(12, 12, 3, 9, '#c3ccd9'); box(27, 12, 2, 9, '#c3ccd9'); box(12, 20, 17, 2, '#9aa6b8');
        box(19, 3, 2, 5, '#9aa6b8'); box(18, 1, 4, 3, '#ff5d7a');
    } else if (L.hat) paintHat(L.hat, box);                         // design.js

    // outline: empty pixels touching the kitten
    for (let y = 0; y < KIT; y++) for (let x = 0; x < KIT; x++) {
        let c = px[y][x];
        if (!c && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => (px[y + j] || [])[x + i])) c = KIT_OUTLINE;
        if (c) { ctx.fillStyle = c; ctx.fillRect(ox + x, y, 1, 1); }
    }
}

// Turn a walker to face where it's going on screen (grid dx - dy)
function faceTowards(sprite, dx, dy) {
    const sx = dx - dy;
    if (Math.abs(sx) > 0.001) sprite.setFlipX(sx < 0);
}
