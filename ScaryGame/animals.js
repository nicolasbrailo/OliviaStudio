// ===========================
// 🐾 ANIMALS: their pictures, and playing as them
// ===========================
// Owner: "make more ideas with animals in it", then "do all of them plus extra 3 and make a cat come along
// called galaxy who can also turn into human after also make her tortisshell". The chapter is bonus34.js; who
// comes along, the 🐾 page and the animal book are in galaxy.js.
// Pixel pictures of 32 x 32, drawn in code like tools/make_dog_sprites.py: rounded shapes with a dark outline.
// Frames: 0 stand, 1 happy, 2 3 4 walk, 5 sit, 6 sit and look. animalTex(scene, 'cat' | 'owl' | 'bunny' | 'fox').
// Galaxy is a TORTOISESHELL AND WHITE. Owner: "some tortisehells have a white backround and have pacths of brown
// and orange": white, with brown and orange patches (before that she was black with orange).

const CAT_NAME = 'Galaxy', OWL_NAME = 'Juno', FOX_NAME = 'Russet', BUNNY_NAME = 'Biscuit', GNARL_NAME = 'Gnarlthroat';      // Galaxy is the owner's name; the others were picked for the owner ("you decide")

const aEll = (cx, cy, rx, ry, deg = 0) => { const a = deg * Math.PI / 180, q = Math.cos(a), w = Math.sin(a); return (x, y) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy; return ((dx * q + dy * w) / rx) ** 2 + ((-dx * w + dy * q) / ry) ** 2 <= 1; }; };
const aTri = (...P) => (x, y) => { const s = ([ax, ay], [bx, by]) => (bx - ax) * (y + 0.5 - ay) - (by - ay) * (x + 0.5 - ax), d = [s(P[0], P[1]), s(P[1], P[2]), s(P[2], P[0])]; return d.every(v => v >= 0) || d.every(v => v <= 0); };
const aLeg = (x, y, len, swing) => { const a = swing * Math.PI / 180; return aEll(x + Math.sin(a) * len / 2, y + Math.cos(a) * len / 2, 1.5, len / 2 + 0.5, -swing); };
// parts = [colour or (x, y) => colour, shape or [x, y], own outline?]
function drawAnimal(c, ox, parts) {
    const G = {}, at = (x, y) => G[y * 32 + x], OUT = '#1a1518';
    for (const [col, shape, line] of parts) {
        if (Array.isArray(shape)) { G[shape[1] * 32 + shape[0]] = col; continue; } const S = [];
        for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (shape(x, y)) S.push([x, y]);
        if (line) for (const [x, y] of S) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(x + a, y + b) && !shape(x + a, y + b)) G[(y + b) * 32 + x + a] = OUT;
        for (const [x, y] of S) G[y * 32 + x] = typeof col === 'function' ? col(x, y) : col;
    }
    const full = { ...G }; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (!full[y * 32 + x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => x + a >= 0 && x + a < 32 && full[(y + b) * 32 + x + a])) G[y * 32 + x] = OUT;
    for (const k in G) { c.fillStyle = G[k]; c.fillRect(ox + k % 32, Math.floor(k / 32), 1, 1); }
}
// Brown and orange patches on white, always at the same places of the cat
const tortie = (x, y) => { const v = Math.sin(x * 0.75 + 1.2) + Math.sin(y * 0.9 + x * 0.35) + Math.sin((x - y) * 0.6 + 2); return v > 0.85 ? '#d8782c' : v < -0.75 ? '#6a4028' : '#f6f0e8'; };
const ANIMAL_POSE = {
    cat(f) {
        const sit = f > 4, w = f > 1 && !sit ? [0, 20, -20][f - 2] : 0, hx = sit ? 19.5 : 23.5, hy = sit ? 12 : 14 - (f === 1), T = tortie, D = '#d8cfc6', face = (x, y) => y > hy + 0.8 || Math.abs(x + 0.5 - hx - 0.6) < 1 ? '#f6f0e8' : x + 0.5 < hx + 0.6 ? '#6a4028' : '#d8782c';
        return [...(sit ? [[T, aEll(6, 28.5, 4.4, 1.3, -14), 1], [T, aEll(12.5, 25.5, 5.6, 5)], [T, aEll(16, 20.5, 4, 6.4, -18)], [D, aLeg(17, 22, 8, 0), 1], ['#f6f0e8', aLeg(19.4, 22, 8, 0), 1]]
            : [[T, aEll(4.6, 12.5 - (f === 1) * 1.5, 1.3, 6.2, f === 1 ? 4 : -14), 1], [D, aLeg(8, 22, 8, w * 0.8), 1], [D, aLeg(19, 22, 8, -w * 0.8), 1], [T, aEll(13.5, 19.6, 8.6, 4)], [T, aLeg(10, 21, 9, -w), 1], ['#f6f0e8', aLeg(21, 21, 9, w), 1], [T, aEll(21, 17, 2.8, 3, 20)]]),
            ['#6a4028', aTri([hx - 4.4, hy - 1], [hx - 3.4, hy - 7], [hx - 0.2, hy - 3])], ['#d8782c', aTri([hx + 0.6, hy - 3], [hx + 3.8, hy - 7], [hx + 4.4, hy - 1])], [face, aEll(hx, hy, 4.8, 4.2), 1], ...[-1.6, 2.6].flatMap(k => [['#c8e85a', [Math.round(hx + k - 0.5), Math.round(hy - 1)]], [f === 6 ? '#c8e85a' : '#0c0a0c', [Math.round(hx + k + 0.5), Math.round(hy - 1)]]]), ['#e88a90', [Math.round(hx + 1), Math.round(hy + 1)]]];
    },
    fox(f) {
        const sit = f > 4, w = f > 1 && !sit ? [0, 20, -20][f - 2] : 0, hx = sit ? 19 : 23, hy = sit ? 12 : 14 - (f === 1), O = '#d8662a', D = '#2a1a18', W = '#f6ead8';
        return [...(sit ? [[O, aEll(5.5, 26.5, 5, 3, -20), 1], [W, aEll(2.6, 27.6, 2, 1.8)], [O, aEll(12.5, 25.5, 5.4, 5)], [O, aEll(15.6, 20.5, 4, 6.4, -18)], [W, aEll(18, 20, 2, 4.4, -12)], [D, aLeg(17, 23, 7, 0), 1], [D, aLeg(19.4, 23, 7, 0), 1]]
            : [[O, aEll(4.6, 18 - (f === 1) * 2, 5, 2.8, 16), 1], [W, aEll(1.8, 17.2 - (f === 1) * 2, 1.9, 1.7)], [D, aLeg(8, 22, 8, w * 0.8), 1], [D, aLeg(19, 22, 8, -w * 0.8), 1], [O, aEll(13.5, 19.6, 8.2, 3.9)], [D, aLeg(10, 21, 9, -w), 1], [D, aLeg(21, 21, 9, w), 1], [W, aEll(20.6, 19, 2.2, 3)]]),
            [D, aTri([hx - 4.4, hy - 1], [hx - 3.8, hy - 8], [hx, hy - 3])], [O, aTri([hx + 0.4, hy - 3], [hx + 3.4, hy - 8], [hx + 4.2, hy - 1])], [O, aEll(hx, hy, 4.6, 3.8), 1], [W, aEll(hx + 3.4, hy + 1.8, 3.4, 1.7)], ['#140f10', [Math.round(hx + 0.6), Math.round(hy - 1)]], ['#140f10', [Math.min(31, Math.round(hx + 6)), Math.round(hy + 1)]]];
    },
    bunny(f) {
        const up = f === 3 ? 4 : f === 1 ? 2 : 0, W = '#f2ece6', S = '#cdc2ba', y = -up;
        return [[W, aEll(5.5, 23 + y, 2.4, 2.4), 1], [S, aEll(9, 29.4 + y * (f === 3 ? 1 : 0.3), 4, 1.6, f === 3 ? 25 : 0), 1], [W, aEll(12.5, 23.5 + y, 7, 5.6)], [W, aEll(19, 28.6 + y, 1.7, 3), 1], [W, aEll(18.6, 9 + y, 1.6, 5.4, -14), 1], [W, aEll(22, 9 + y, 1.6, 5.4, 6), 1], ['#f0a8b0', aEll(22, 9.5 + y, 0.7, 3.6, 6)], [W, aEll(20.5, 18 + y, 4.4, 4), 1], ['#2a1a20', [22, 17 + y]], ['#2a1a20', [22, 16 + y]], ['#e88a90', [25, 19 + y]]];
    },
    owl(f) {
        const fly = f > 1 && f < 5, flap = f === 3 ? -7 : f === 4 ? 5 : 0, B = '#8a6a48', D = '#5a4230', C = (x, y) => (x + y * 2) % 5 < 1 ? '#8a6a48' : '#e6d2ae';
        return [['#d8983a', [14, 30]], ['#d8983a', [18, 30]], [B, aEll(16, 20, 7.2, 9.6)], [C, aEll(16.6, 23, 4.6, 6)], ...(fly ? [[D, aEll(6.5, 18 + flap / 2, 6, 2.6, flap * 6), 1], [D, aEll(25.5, 18 + flap / 2, 6, 2.6, -flap * 6), 1]] : [[D, aEll(9.4, 21, 2, 6.4, 8), 1], [D, aEll(22.6, 21, 2, 6.4, -8), 1]]),
            [B, aTri([8.6, 11], [9, 3 + (f === 1)], [14, 8])], [B, aTri([18, 8], [23, 3 + (f === 1)], [23.4, 11])], [B, aEll(16, 12, 7.4, 5.4)], ['#f0dcb4', aEll(12.8, 12, 3.2, 3.2), 1], ['#f0dcb4', aEll(19.2, 12, 3.2, 3.2), 1], ...[13, 19].flatMap(x => [['#ffb02a', aEll(x, 12, 2, 2)], ['#0c0a0c', aEll(x + (f === 6), 12, 1.05, 1.05)]]), ['#d8983a', [16, 14]], ['#d8983a', [15, 14]], ['#b87a22', [16, 15]]];
    }
};
function animalTex(scene, kind) {
    const k = 'pet_' + kind; if (scene.textures.exists(k)) return k; const t = scene.textures.createCanvas(k, 32 * 7, 32), c = t.getContext();
    for (let f = 0; f < 7; f++) { drawAnimal(c, f * 32, ANIMAL_POSE[kind](f)); t.add(f, 0, f * 32, 0, 32, 32); } t.refresh(); return k;
}
// The same for walking around as one of them: the 4 frames of a person
function animalSkin(scene, kind) {
    const k = 'skin_' + kind; if (scene.textures.exists(k)) return k; const src = scene.textures.get(animalTex(scene, kind)).getSourceImage(), t = scene.textures.createCanvas(k, 128, 32), c = t.getContext();
    [0, 3, 4, 1].forEach((f, i) => { c.drawImage(src, f * 32, 0, 32, 32, i * 32, 0, 32, 32); t.add(i, 0, i * 32, 0, 32, 32); }); t.refresh(); return k;
}
// Galaxy as a girl: white hair with brown and orange in it, and she has kept her ears, her tail and her green eyes
const GALAXY_LOOK = { skin: '#e8b996', hair: '#f2ebe2', shirt: '#3a2a6a', pants: '#2a2030', sex: 'girl', age: 16 };
function galaxyTex(scene) {
    if (scene.textures.exists('galaxyGirl')) return 'galaxyGirl'; makePersonTexture(scene, 'galaxyGirl', GALAXY_LOOK); const t = scene.textures.get('galaxyGirl'), c = t.getContext();
    for (let f = 0; f < 4; f++) {
        const R = (a, b, w, h, q) => { c.fillStyle = q; c.fillRect(f * PERSON_W + a, b, w, h); }, T = (P, q) => { c.fillStyle = q; c.beginPath(); P.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](f * PERSON_W + a, b)); c.fill(); }, up = f % 2;
        T([[9, 8], [10, 0], [15, 5]], '#6a4028'); T([[18, 5], [23, 0], [24, 8]], '#d0762c'); T([[20, 5], [22.4, 2], [23, 6]], '#f0a890'); R(17, 4, 6, 3, '#d0762c'); R(21, 11, 3, 6, '#d0762c'); R(21, 19, 3, 4, '#d0762c'); R(9, 10, 3, 6, '#6a4028'); R(9, 20, 3, 3, '#d0762c');
        for (const x of [17, 21]) { R(x, 12, 2, 3, '#8ac83a'); R(x + 1, 13, 1, 2, '#0c0a0c'); } for (const [x, y, q] of [[12, 23, '#fff'], [18, 26, '#ffe48a'], [14, 30, '#9ad8ff'], [20, 32, '#fff'], [16, 21, '#ff9ad8']]) R(x, y, 1.4, 1.4, q);
        R(5, 32 - up * 2, 5, 3, '#f2ebe2'); R(3, 24 - up * 2, 3, 10, '#f2ebe2'); R(3, 27 - up * 2, 3, 3, '#d0762c'); R(4, 20 - up * 2, 3, 5, '#6a4028');
    }
    t.refresh(); return 'galaxyGirl';
}
// For skins.js: these are not in the box of masks (bonus 44 is full)
const ANIMAL_SKIN = { [CAT_NAME]: { kind: 'cat', v: ['ljspeech', 1] }, [OWL_NAME]: { kind: 'owl', v: ['cori', 0.85] }, [FOX_NAME]: { kind: 'fox', v: ['alan', 1.02] },
    [NORA_NAME]: { tex: noraSkin, v: ['jenny_dioco', 1.18] } };      // Nora of bonus 48 (owner: "nora isnt unlocked")
function noraSkin(scene) { if (!scene.textures.exists('noraSkin')) makePersonTexture(scene, 'noraSkin', NORA_LOOK); return 'noraSkin'; }
Object.assign(Sounds, {
    meow(up = 1) { if (this.ready('meow', 500)) { this.tone(520 * up, 0.16, 'triangle', 0.16, 0, 800 * up); this.tone(800 * up, 0.34, 'triangle', 0.16, 0.14, 430 * up); } },
    purr() { if (this.ready('purr', 1200)) for (let i = 0; i < 14; i++) this.tone(58, 0.05, 'sawtooth', 0.09, i * 0.075); },
    hoot() { if (this.ready('hoot', 700)) { this.tone(400, 0.2, 'sine', 0.22, 0, 370); this.tone(390, 0.55, 'sine', 0.24, 0.32, 330); } },
    yip() { if (this.ready('yip', 400)) { this.tone(760, 0.1, 'triangle', 0.2, 0, 1050); this.tone(820, 0.12, 'triangle', 0.18, 0.14, 560); } },
    caw() { if (this.ready('caw', 400)) for (const a of [0, 0.3]) this.noise(0.22, 0.2, 'bandpass', 1150, 780, 0.02, a); }
});
