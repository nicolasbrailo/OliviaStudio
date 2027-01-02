// ===========================
// 🎨 DESIGN YOUR KITTEN, and HATS
// ===========================
// Opens before the crash in a new game, and from the title (🎨 My kitten).
// Saved in store 'kitten' { name, look } and 'hats' [found]; both survive a
// new game (store.wipeGame keep list).
// Hats are hidden around the places: walk over one to keep and wear it. The
// crown comes from King Muncher (king.js).

const FURS = [['#b58cf0', '#eadcff'], ['#8fe07a', '#e6ffd6'], ['#7cc4ff', '#e0f3ff'], ['#ff9fcb', '#ffe6f2'], ['#ffb35c', '#fff0d6'], ['#ffe066', '#fffbd6'], ['#f4f0ea', '#ffffff'], ['#5a5470', '#a8a0c0']];
const GLOWS = ['#7dffb0', '#ff8fe0', '#ffe066', '#7df0ff', '#ff7a5c', '#c79bff', '#ffffff', '#a8ff7d'];
const SPOTS_C = ['#8f63d6', '#57b552', '#4592dd', '#e66ba6', '#e5853a', '#c9a227', '#9a948a', '#332e44'];
const KITTEN_NAMES = ['Pip', 'Ziggy', 'Comet', 'Nova', 'Pixel', 'Bloop', 'Mochi', 'Zoom', 'Twinkle', 'Cosmo'];
const HATS = {
    flower: { icon: '🌸', name: 'flower', at: ['crash', 7.1, 0.35] },
    leaf: { icon: '🍄', name: 'mushroom hat', at: ['forest', 5.6, 3.1] },
    bow: { icon: '🎀', name: 'bow', at: ['beach', 10.2, 0.6] },
    party: { icon: '🥳', name: 'party hat', at: ['town', 10.1, 8.3] },
    chips: { icon: '🍟', name: 'chip box hat', at: ['shop', 2.5, 1.1] },
    top: { icon: '🎩', name: 'top hat', at: ['cyberDown', 9.5, 0.6] },
    crown: { icon: '👑', name: 'crown' }
};
let hatsFound = store.get('hats', []);
const hatThings = [];

// Painted by paintKitten (kitten.js) on top of the head; box(x, y, w, h, colour)
function paintHat(hat, box) {
    if (hat === 'flower') { for (const [x, y] of [[17, 5], [21, 5], [19, 3], [19, 7]]) box(x, y, 2, 2, '#ff8fc8'); box(19, 5, 2, 2, '#ffe066'); }
    if (hat === 'leaf') { box(18, 6, 4, 4, '#fff0d6'); box(15, 4, 10, 3, '#e0453a'); box(17, 2, 6, 2, '#e0453a'); box(17, 4, 2, 1, '#ffffff'); box(21, 3, 2, 2, '#ffffff'); }
    if (hat === 'bow') { box(15, 5, 4, 5, '#ff5d9a'); box(21, 5, 4, 5, '#ff5d9a'); box(19, 6, 2, 3, '#c93a74'); }
    if (hat === 'party') for (let j = 0; j < 8; j++) box(20 - Math.floor(j / 2), 2 + j, 1 + 2 * Math.floor(j / 2), 1, j % 3 ? '#4aa8ff' : '#ffe066');
    if (hat === 'chips') { for (const [x, y] of [[16, 2], [18, 1], [20, 2], [22, 1]]) box(x, y, 1, 5, '#ffd84d'); box(15, 5, 10, 5, '#e0453a'); box(18, 6, 4, 2, '#ffffff'); }
    if (hat === 'top') { box(14, 8, 12, 2, '#2a2540'); box(16, 2, 8, 6, '#2a2540'); box(16, 6, 8, 1, '#ff5d7a'); }
    if (hat === 'crown') { box(15, 6, 10, 4, '#ffd23f'); for (const x of [15, 19, 23]) box(x, 3, 2, 3, '#ffd23f'); box(17, 7, 1, 2, '#ff5d7a'); box(22, 7, 1, 2, '#4aa8ff'); }
}

// Put the kitten's look on (the cyber city has a neon version)
function applyLook(scene) {
    const L = player.look;
    player.sprite.setVisible(false);
    for (const [key, look] of [['playerTex', L], ['playerCyber', neonLook(L)], ['playerRobot', { ...L, robot: true }]]) makeKittenTexture(scene, key, look);
    player.sprite.setVisible(true);
    wearRoomLook();
    store.set('kitten', { name: player.name, look: L });
}
function neonLook(L) { return { ...L, fur: '#25c8ff', light: '#c8fbff', spots: '#8a3ffc' }; }

function openDesign(scene, onDone) {
    const D = 5300, L = player.look, bits = [], row = [];
    const add = o => { o.setScrollFactor(0); if (o.depth < D) o.setDepth(D + 1); bits.push(o); return o; };
    const bg = dimScreen(scene, D, 1);
    drawStarDots(bg, 'design');
    add(bg);
    const label = (x, y, t, size = '20px') => add(scene.add.text(x, y, t, { fontSize: size, color: '#fff', fontStyle: 'bold' }).setOrigin(0.5));
    label(400, 40, '🎨 Make your kitten!', '32px').setColor('#ffe066');
    let pv = null, n = 0;
    const nameT = label(190, 440, '', '24px');
    nameT.setBackgroundColor('#2c3e50').setPadding(12, 8, 12, 8);
    label(190, 480, 'Type a name!', '15px');
    const show = () => {
        const old = pv && pv.texture.key, key = 'preview' + (n++);
        makeKittenTexture(scene, key, L);
        if (!pv) pv = add(scene.add.sprite(190, 260, key, FRAME.STAND).setScale(8)); else pv.setTexture(key, FRAME.STAND);
        if (old) scene.textures.remove(old);
        nameT.setText('✏️ ' + player.name + '_');
        row.forEach(r => r.mark.setVisible(r.on()));
    };
    const pick = (x, y, make, on, act) => {
        const mark = add(scene.add.graphics().setDepth(D + 1));
        mark.lineStyle(4, 0xffffff, 1).strokeCircle(x, y, 23);
        const o = add(make(x, y)).setDepth(D + 2).setInteractive({ useHandCursor: true });
        o.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); Sounds.click(); act(); show(); });
        row.push({ mark, on });
    };
    const dots = (y, title, list, on, act) => {
        label(585, y - 36, title);
        list.forEach((c, i) => pick(408 + i * 50, y, (x, yy) => scene.add.circle(x, yy, 18, Phaser.Display.Color.HexStringToColor(Array.isArray(c) ? c[0] : c).color), () => on(c), () => act(c)));
    };
    dots(125, 'Fur', FURS, c => L.fur === c[0], c => { L.fur = c[0]; L.light = c[1]; });
    dots(210, 'Antennas', GLOWS, c => L.glow === c, c => { L.glow = c; });
    dots(295, 'Spots', SPOTS_C, c => L.spots === c, c => { L.spots = c; });
    label(585, 340, `Hats (found ${hatsFound.length} of ${Object.keys(HATS).length})`);
    ['none', ...Object.keys(HATS)].forEach((h, i) => {
        const got = h === 'none' || hatsFound.includes(h);
        pick(408 + i * 50, 378, (x, y) => scene.add.text(x, y, h === 'none' ? '🚫' : got ? HATS[h].icon : '❓', { fontSize: '26px' }).setOrigin(0.5).setAlpha(got ? 1 : 0.45), () => (L.hat || 'none') === h, () => { if (got) L.hat = h; });
    });
    const eyes = bigButton(scene, 490, 450, '', () => { L.eyes = L.eyes === 1 ? 2 : 1; eyes.label.setText(eyeLabel()); show(); }, { depth: D + 2, w: 180, color: 0x4a90d9 });
    const eyeLabel = () => (L.eyes === 1 ? '👁️ One eye' : '👀 Two eyes');
    eyes.label.setText(eyeLabel());
    const any = a => a[Math.floor(Math.random() * a.length)];
    bits.push(eyes,
        bigButton(scene, 685, 450, '🎲 Surprise!', () => {
            [L.fur, L.light] = any(FURS); L.glow = any(GLOWS); L.spots = any(SPOTS_C); L.eyes = any([1, 2, 2]);
            L.hat = any(['none', ...hatsFound]); player.name = any(KITTEN_NAMES);
            eyes.label.setText(eyeLabel()); show();
        }, { depth: D + 2, w: 180, color: 0x8a6ad6 }),
        bigButton(scene, 585, 535, '✔ Ready!', () => done(), { depth: D + 2, w: 300, h: 66, fontSize: '28px' }));
    const typing = e => {
        if (e.key === 'Enter') { done(); return; }
        if (e.key === 'Backspace') player.name = player.name.slice(0, -1);
        else if (/^[\p{L}\p{N} ]$/u.test(e.key) && player.name.length < 10) player.name += e.key;
        else return;
        e.preventDefault(); e.stopImmediatePropagation();
        show();
    };
    window.addEventListener('keydown', typing, true);
    const done = () => {
        window.removeEventListener('keydown', typing, true);
        player.name = player.name.trim() || 'Pip';
        bits.forEach(b => b.destroy());
        row.forEach(r => r.mark.destroy());
        applyLook(scene);
        savePlayer();
        if (onDone) onDone();
    };
    show();
}

// --- hats to find ------------------------------------------------------------

function createHats(scene) {
    for (const [id, H] of Object.entries(HATS)) {
        if (!H.at || hatsFound.includes(id)) continue;
        const [room, x, y] = H.at, R = ROOMS[room], p = gridToWorld(R.x0 + x, R.y0 + y);
        const s = scene.add.text(p.x, p.y, H.icon, { fontSize: '26px' }).setOrigin(0.5, 0.9).setDepth(100 + x + y);
        scene.tweens.add({ targets: s, y: p.y - 5, yoyo: true, repeat: -1, duration: 800, ease: 'Sine.inOut' });
        hatThings.push({ id, room, gx: R.x0 + x, gy: R.y0 + y, s });
    }
}
function updateHats(scene) {
    for (let i = hatThings.length - 1; i >= 0; i--) {
        const T = hatThings[i];
        if (T.room !== player.room || player.up || player.z > 20 || Math.hypot(T.gx - player.gx, T.gy - player.gy) > 0.75) continue;
        scene.tweens.killTweensOf(T.s);
        T.s.destroy();
        hatThings.splice(i, 1);
        getHat(scene, T.id, `I found a hat! A ${HATS[T.id].name}!`);
    }
}
function getHat(scene, id, words) {
    if (!hatsFound.includes(id)) hatsFound.push(id);
    store.set('hats', hatsFound);
    addStars(1);
    player.look.hat = id;
    applyLook(scene);
    savePlayer();
    Sounds.cheer();
    floatText(scene, player.sprite.x, player.sprite.y - 70, `${HATS[id].icon} ${hatsFound.length}/${Object.keys(HATS).length}`);
    if (words) say(player, words, 3000);
}
