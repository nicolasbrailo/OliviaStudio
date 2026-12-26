// ===========================
// A MORE 3D LOOK (shadows, shading, thick walls)
// ===========================
// Owner asked: "make everything look 3D". The game is 2D isometric (drawn
// with Phaser Graphics), so a real 3D engine would be a rewrite. Instead
// this adds depth cues everywhere:
// - Soft shadows under every person and animal (any world Sprite with its
//   origin at the feet: keeper, partner, staff, passers-by, cats, kittens,
//   dogs, bunnies, small pets, farm animals). A pool of ellipses, each just
//   above the furniture at that spot (depth 50 + x + y + 0.4), under the
//   character (100 + x + y). Lifted/rotated sprites (on a bed) are skipped.
// - Indoor rooms: thick wall tops (a lit cap along both walls), the left
//   wall in a little shade (light from the right), a darker corner, and
//   ambient-occlusion bands where walls meet the floor (on the wall and on
//   the floor, under rugs).
// Turn it off with LOOK_3D = false.

const LOOK_3D = true;
let shadowPool = [], shadowSources = [], shadowScan = 0;

function shade3dRoom(scene, room) {
    const X0 = room.x0, Y0 = room.y0, xs = X0 - 0.5, xe = X0 + room.w - 0.5, ys = Y0 - 0.5, ye = Y0 + room.h - 0.5;
    const H = 120 + 16;          // drawWalls: WALL_HEIGHT above floor level (+ its floor extension)
    const P = (x, y, z = 0) => { const p = bunnyScreen(x, y); return { x: p.x, y: p.y - z }; };
    const g = scene.add.graphics().setDepth(10.3);
    // Left wall a touch darker (the light comes from the right)
    g.fillStyle(0x000000, 0.08);
    g.fillPoints([P(xs, ys, 0), P(xs, ye, 0), P(xs, ye, H - 16), P(xs, ys, H - 16)], true);
    // Ambient occlusion at the bottom of both walls
    for (let i = 0; i < 6; i++) {
        const z0 = i * 5, z1 = z0 + 5, a = 0.16 * (1 - i / 6);
        g.fillStyle(0x000000, a);
        g.fillPoints([P(xs, ys, z0), P(xe, ys, z0), P(xe, ys, z1), P(xs, ys, z1)], true);
        g.fillPoints([P(xs, ys, z0), P(xs, ye, z0), P(xs, ye, z1), P(xs, ys, z1)], true);
    }
    // A shadowy back corner (where the two walls meet)
    for (let i = 0; i < 5; i++) {
        const d = (i + 1) * 0.18, a = 0.07 * (1 - i / 5);
        g.fillStyle(0x000000, a);
        g.fillPoints([P(xs, ys, 0), P(xs + d, ys, 0), P(xs + d, ys, H - 16), P(xs, ys, H - 16)], true);
        g.fillPoints([P(xs, ys, 0), P(xs, ys + d, 0), P(xs, ys + d, H - 16), P(xs, ys, H - 16)], true);
    }
    // Thick wall tops: a cap running back from the top edge
    const T = 0.28, capC = 0xf4efe6, capS = 0x8a7a6a;
    const cap = scene.add.graphics().setDepth(10.45);
    cap.fillStyle(capC, 1); cap.lineStyle(1.5, 0x2e2b27, 0.7);
    const back = [P(xs - T, ys, H - 16), P(xe, ys, H - 16), P(xe, ys - T, H - 16), P(xs - T, ys - T, H - 16)];
    const left = [P(xs, ye, H - 16), P(xs, ys - T, H - 16), P(xs - T, ys - T, H - 16), P(xs - T, ye, H - 16)];
    cap.fillPoints(back, true); cap.strokePoints(back, true);
    cap.fillPoints(left, true); cap.strokePoints(left, true);
    // End faces of the walls (the cut edge you'd see at the front)
    cap.fillStyle(capS, 1);
    const endB = [P(xe, ys, H - 16), P(xe, ys - T, H - 16), P(xe, ys - T, -16 + 16), P(xe, ys, 0)];
    const endL = [P(xs, ye, H - 16), P(xs - T, ye, H - 16), P(xs - T, ye, 0), P(xs, ye, 0)];
    cap.fillPoints(endB, true); cap.strokePoints(endB, true);
    cap.fillPoints(endL, true); cap.strokePoints(endL, true);
    // On the floor: darker along the walls (under rugs and mats)
    const f = scene.add.graphics().setDepth(0.4);
    for (let i = 0; i < 5; i++) {
        const d0 = i * 0.14, d1 = d0 + 0.14, a = 0.14 * (1 - i / 5);
        f.fillStyle(0x000000, a);
        f.fillPoints([P(xs + d0, ys + d0), P(xe, ys + d0), P(xe, ys + d1), P(xs + d1, ys + d1)], true);
        f.fillPoints([P(xs + d0, ys + d0), P(xs + d0, ye), P(xs + d1, ye), P(xs + d1, ys + d1)], true);
    }
    // And a soft light patch from the right, fading towards the left wall
    for (let i = 0; i < 4; i++) {
        f.fillStyle(0xffffff, 0.025);
        f.fillPoints([P(X0 + room.w * (0.35 + i * 0.15), ys), P(xe, ys), P(xe, ye), P(X0 + room.w * (0.35 + i * 0.15), ye)], true);
    }
}

function createDepthLook(scene) {
    if (!LOOK_3D) return;
    shade3dAnimals(scene);
    for (const room of Object.values(ROOMS)) {
        if (room.town || room.outdoor) continue;            // outdoors: just the shadows
        shade3dRoom(scene, room);
    }
}

// Characters and animals: world sprites standing on their feet
function isShadowSource(o) {
    if (o.type !== 'Sprite' || o.scrollFactorX !== 1 || !o.texture) return false;
    const k = o.texture.key;
    if (k === 'food' || k === 'beds' || k.startsWith('carpet') || k.startsWith('wall') || k.startsWith('photo')) return false;
    return o.originY >= 0.75;
}

function updateDepthLook(scene) {
    if (!LOOK_3D) return;
    if (--shadowScan <= 0) { shadowScan = 30; shadowSources = scene.children.list.filter(isShadowSource); }
    const cam = scene.cameras.main.worldView;
    let n = 0;
    for (const s of shadowSources) {
        if (!s.active || !s.visible || s.isCropped || s.noShadow || s.alpha < 0.3 || Math.abs(s.angle) > 5) continue;
        if (s.x < cam.x - 60 || s.x > cam.right + 60 || s.y < cam.y - 60 || s.y > cam.bottom + 120) continue;
        const w = Math.max(10, s.displayWidth * 0.55), feetY = s.y + (1 - s.originY) * s.displayHeight * 0.55;
        let e = shadowPool[n];
        if (!e) { e = shadowPool[n] = scene.add.ellipse(0, 0, 10, 4, 0x000000, 0.2); }
        e.setVisible(true).setPosition(s.x, feetY).setSize(w, w * 0.32).setDisplaySize(w, w * 0.32);
        // Just under the character (characters are 100 + x + y, furniture 50 + x + y)
        e.setDepth(Math.max(5, s.depth - 49.6));
        n++;
    }
    for (let i = n; i < shadowPool.length; i++) shadowPool[i].setVisible(false);
}

// ---------------------------
// Rounded people and animals (owner: "make everyone 3D")
// ---------------------------
// Every character sheet gets volume shading baked into its pixels: each
// horizontal run of a body part is shaded like a cylinder lit from the right
// (darker on the left edge, brightest just right of the middle), a light rim
// along top edges and a little shade along bottom edges. Dark outline pixels
// are left alone. Done once per texture (keeper-style textures as they are
// made, makeKeeperTexture; the loaded animal sheets in createDepthLook).
function shade3dTexture(scene, key) {
    if (!LOOK_3D || !scene.textures.exists(key)) return;
    const tex = scene.textures.get(key);
    if (tex.shaded3d) return;
    const src = tex.source[0], w = src.width, h = src.height;
    if (!w || !h) return;
    let canvas = src.image;
    if (!src.isCanvas) {
        canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(src.image, 0, 0);
    }
    const ctx = canvas.getContext('2d', { willReadFrequently: true }), id = ctx.getImageData(0, 0, w, h), d = id.data;
    const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : d[(y * w + x) * 4 + 3];
    for (let y = 0; y < h; y++) {
        let x = 0;
        while (x < w) {
            if (a(x, y) < 40) { x++; continue; }
            let e = x; while (e < w && a(e, y) >= 40) e++;
            const n = e - x;
            for (let i = x; i < e; i++) {
                const p = (y * w + i) * 4, r = d[p], g = d[p + 1], b = d[p + 2];
                if (r < 70 && g < 70 && b < 70) continue;                 // outline
                let f = n >= 3 ? 0.7 + 0.46 * Math.sin(Math.PI * 0.77 * (i - x + 0.5) / n) : 1;
                if (a(i, y - 1) < 40) f *= 1.14;                          // rim light on top
                else if (a(i, y - 1) >= 40 && a(i, y - 2) < 40) f *= 1.06;
                if (a(i, y + 1) < 40) f *= 0.86;                          // underside in shade
                d[p] = Math.min(255, r * f); d[p + 1] = Math.min(255, g * f); d[p + 2] = Math.min(255, b * f);
            }
            x = e;
        }
    }
    ctx.putImageData(id, 0, 0);
    if (!src.isCanvas) { src.image = canvas; src.isCanvas = true; }
    src.update();
    tex.shaded3d = true;
}

function shade3dAnimals(scene) {
    for (const key of scene.textures.getTextureKeys())
        if (/(_idle|_walk|_sleep)$|^bunny_|^dog_|^sp_|^farm_/.test(key)) shade3dTexture(scene, key);
}
