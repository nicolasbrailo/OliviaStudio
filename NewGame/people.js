// ===========================
// PEOPLE (drawn in code into a sprite sheet texture)
// ===========================
// makePersonTexture(scene, key, look) draws frames 32x48 onto a canvas
// texture: 0 stand, 1 walk A, 2 walk B, 3 wave. Feet at the bottom centre,
// so sprites use setOrigin(0.5, 1). Art faces right; flipX to face left,
// decided by the ON-SCREEN direction (grid dx - dy), never grid dx alone.
// look: { skin, hair, shirt, pants, sex: 'girl'|'boy', age }.
// Change the look -> call makePersonTexture again with the same key, but
// NEVER remake a texture while a sprite uses it unless you re-set its
// frame afterwards (Phaser crashes on a missing frame).

const PERSON_W = 32, PERSON_H = 48;
const FRAME = { STAND: 0, WALK_A: 1, WALK_B: 2, WAVE: 3 };

function makePersonTexture(scene, key, look) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const n = 4, tex = scene.textures.createCanvas(key, PERSON_W * n, PERSON_H), ctx = tex.getContext();
    for (let f = 0; f < n; f++) {
        ctx.save();
        ctx.translate(f * PERSON_W, 0);
        drawPerson(ctx, look, f);
        ctx.restore();
        tex.add(f, 0, f * PERSON_W, 0, PERSON_W, PERSON_H);
    }
    tex.refresh();
    return key;
}

function drawPerson(c, L, f) {
    const small = (L.age || 30) < 13;
    const k = small ? 0.8 : 1;                    // children are drawn smaller (feet stay on the ground)
    c.translate(16, 48); c.scale(k, k); c.translate(-16, -48);
    const legA = f === FRAME.WALK_A ? 3 : f === FRAME.WALK_B ? -3 : 0;
    const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    // legs + shoes
    R(12 + legA, 34, 4, 11, L.pants); R(17 - legA, 34, 4, 11, L.pants);
    R(11 + legA, 44, 6, 3, '#2e2b27'); R(16 - legA, 44, 6, 3, '#2e2b27');
    // body
    R(10, 20, 13, 15, L.shirt);
    if (L.sex === 'girl') { c.fillStyle = L.shirt; c.beginPath(); c.moveTo(9, 35); c.lineTo(24, 35); c.lineTo(21, 28); c.lineTo(12, 28); c.fill(); }
    // arms (one up when waving)
    R(7, 21, 3, 11, L.shirt);
    if (f === FRAME.WAVE) { R(23, 10, 3, 11, L.shirt); R(23, 8, 3, 3, L.skin); }
    else { R(23, 21, 3, 11, L.shirt); R(23, 31, 3, 3, L.skin); }
    R(7, 31, 3, 3, L.skin);
    // head
    c.fillStyle = L.skin; c.beginPath(); c.arc(16.5, 13, 7, 0, Math.PI * 2); c.fill();
    // hair
    c.fillStyle = L.hair; c.beginPath(); c.arc(16.5, 11, 7.5, Math.PI, 0); c.fill();
    if (L.sex === 'girl') { R(9, 11, 3, 12, L.hair); R(21, 11, 3, 12, L.hair); }
    // eyes + smile (facing right a little)
    R(17, 12, 2, 3, '#2e2b27'); R(21, 12, 2, 3, '#2e2b27');
    c.strokeStyle = '#a0503c'; c.lineWidth = 1; c.beginPath(); c.arc(20, 16, 2.2, 0.2, Math.PI - 0.2); c.stroke();
}

// Random look (for passers-by etc.)
const SKINS = ['#f5d0b5', '#e8b996', '#c98e66', '#9a6440', '#6b4428'];
const HAIRS = ['#2e2b27', '#6b4a2b', '#c9873e', '#e8d27a', '#a33b2a', '#d1d1d1'];
const SHIRTS = ['#e25d6a', '#4a90d9', '#5ab06a', '#f2b33d', '#9b6ad6', '#ff8fb8'];
const PANTS = ['#34495e', '#2d5a8a', '#6b5b45', '#222', '#7a3b5a'];
function randomLook(sex) {
    const p = a => a[Math.floor(Math.random() * a.length)];
    return { skin: p(SKINS), hair: p(HAIRS), shirt: p(SHIRTS), pants: p(PANTS), sex: sex || p(['girl', 'boy']), age: 10 + Math.floor(Math.random() * 60) };
}

// Turn a walker to face where it's going on screen
function faceTowards(sprite, dx, dy) {
    const sx = dx - dy;             // on-screen x direction
    if (Math.abs(sx) > 0.001) sprite.setFlipX(sx < 0);
}
