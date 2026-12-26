// ===========================
// OFF-SCREEN CULLING (speed)
// ===========================
// All the rooms share one world and almost everything is drawn with Phaser
// Graphics, which Phaser redraws every frame even when off camera: ~2300
// objects / ~290k drawing steps, which made the game slow. Each frame,
// graphics whose drawing lies outside the camera view are skipped for the
// main camera (cameraFilter, so their own `visible` flag is left alone).
// Bounds come from the graphics' command buffer (cached until it changes).

const CULL_MARGIN = 160;
// Phaser 3.80 Graphics command codes and how many numbers follow each
const CULL_ARGS = { 0: 7, 1: 0, 2: 0, 3: 4, 4: 2, 5: 2, 6: 3, 7: 2, 8: 0, 9: 0, 10: 6, 11: 6, 14: 0, 15: 0 };

function graphicsBounds(g) {
    const buf = g.commandBuffer;
    if (g.__cullLen === buf.length && g.__cullB !== undefined) return g.__cullB;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const pt = (x, y, r = 0) => {
        if (x - r < minX) minX = x - r; if (x + r > maxX) maxX = x + r;
        if (y - r < minY) minY = y - r; if (y + r > maxY) maxY = y + r;
    };
    let ok = true;
    for (let i = 0; i < buf.length;) {
        const c = buf[i], n = CULL_ARGS[c];
        if (n === undefined) { ok = false; break; }          // transforms/textures: don't cull
        if (c === 0) pt(buf[i + 1], buf[i + 2], buf[i + 3]);
        else if (c === 3) { pt(buf[i + 1], buf[i + 2]); pt(buf[i + 1] + buf[i + 3], buf[i + 2] + buf[i + 4]); }
        else if (c === 4 || c === 5) pt(buf[i + 1], buf[i + 2]);
        else if (c === 10 || c === 11) { pt(buf[i + 1], buf[i + 2]); pt(buf[i + 3], buf[i + 4]); pt(buf[i + 5], buf[i + 6]); }
        i += n + 1;
    }
    g.__cullLen = buf.length;
    g.__cullB = ok && minX <= maxX ? { minX: minX + g.x, maxX: maxX + g.x, minY: minY + g.y, maxY: maxY + g.y } : null;
    return g.__cullB;
}

function cullOffscreen(scene) {
    const cam = scene.cameras.main, v = cam.worldView;
    const x1 = v.x - CULL_MARGIN, x2 = v.right + CULL_MARGIN, y1 = v.y - CULL_MARGIN, y2 = v.bottom + CULL_MARGIN;
    const list = scene.children.list;
    // With "Stella's eyes" (stella.js) the world is zoomed on the main camera
    // and the buttons/panels (scroll factor 0) are drawn by a second camera
    const ui = typeof eyesCam !== 'undefined' && eyesCam && eyesCam.visible ? eyesCam : null;
    for (let i = 0; i < list.length; i++) {
        const g = list[i];
        const isUI = g.scrollFactorX === 0;
        let f = ui ? (isUI ? cam.id : ui.id) : 0;
        if (g.type === 'Graphics' && !isUI && !g.noCull) {
            const b = graphicsBounds(g);
            if (b && (b.maxX < x1 || b.minX > x2 || b.maxY < y1 || b.minY > y2)) f |= cam.id;
        }
        g.cameraFilter = f;
    }
}
