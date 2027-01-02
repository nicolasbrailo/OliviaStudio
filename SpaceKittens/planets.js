// ===========================
// PLANETS: Earth, candy, ice, lava and underwater
// ===========================
// Owner asked for "all of them mixed" (ideas list). The same story, with the
// outside places (crash, forest, beach, town) in another style. Chosen when
// you press 💥 Crash again! or ✨ New Game; store 'planet'. The page reloads,
// so PLANET never changes while playing.

const PLANETS = {
    earth: { name: 'Earth', icon: '🌍', sky: 0x8fd3f7, sun: 0xffe066, ocean: 0x3d8fe0, land: 0x58b85c, button: 0x3a9a5a,
        sea: [0x4db5e6, 0x57bdec], bush: [0x2e7d3a, 0x46a552, 0xff6f8f], pile: [0xc99f5a, 0xe0b970], rooms: {} },
    candy: { name: 'the candy planet', icon: '🍭', sky: 0xffd3ec, sun: 0xffa6d2, ocean: 0xff8cc6, land: 0xfff0b8, button: 0xe0609f,
        sea: [0x7a4526, 0x86502f], bush: [0xe884c0, 0xffb0dc, 0xffffff], pile: [0xe8b8d8, 0xfff2fa],
        rooms: { crash: ['💥 Crash!', 0xffc4e1, 0xffb6d9, 0xa8623e], forest: ['🍭 Lollipop forest', 0xc9f2d0, 0xbcebc5, 0xa8623e], beach: ['🍫 Chocolate beach', 0xfbe3b8, 0xf6d9a6, 0xa8623e], town: ['🧁 Cake town', 0xf7e6ff, 0xeddaf8, 0xb58ad0] } },
    ice: { name: 'the ice planet', icon: '❄️', sky: 0xb9dcf2, sun: 0xfdfdff, ocean: 0xa9d8f5, land: 0xffffff, button: 0x3f9fd0,
        sea: [0xbfe9fb, 0xb0e0f6], bush: [0xa9cfe2, 0xeaf7ff, 0x5aa7d8], pile: [0xbcd9ea, 0xf6fcff],
        rooms: { crash: ['💥 Crash!', 0xf4fbff, 0xe6f4fc, 0x86b4d0], forest: ['🌨️ Snowy forest', 0xe3f2fa, 0xd6ebf6, 0x86b4d0], beach: ['🧊 Frozen beach', 0xeef6fa, 0xe2eff6, 0x8fb9d2], town: ['⛄ Snow town', 0xdde7f0, 0xd0dde9, 0x7f9cb5] } },
    lava: { name: 'the lava planet', icon: '🌋', sky: 0x4a1620, sun: 0xff8a3c, cloud: 0x7a4048, ocean: 0x5a2a2a, land: 0xff7a2e, button: 0xd0482a,
        sea: [0xff7a1e, 0xff9430], bush: [0x3a2c34, 0x5a4650, 0xff8a2e], pile: [0x4a3a40, 0x6e5960],
        rooms: { crash: ['💥 Crash!', 0x6a5058, 0x61484f, 0x3a262c], forest: ['🌋 Volcano forest', 0x5c454d, 0x533e45, 0x3a262c], beach: ['🔥 Lava beach', 0x7d6468, 0x745b60, 0x45302f], town: ['🏘️ Lava town', 0x8a7378, 0x80696e, 0x4a363a] } },
    sea: { name: 'the underwater planet', icon: '🐙', sky: 0x1f78b8, sun: 0xbfefff, bubbles: true, ocean: 0x1c5fa8, land: 0x49c9c0, button: 0x1c8fa8,
        sea: [0x14508a, 0x185a98], bush: [0xd6557f, 0xff86a8, 0xffe066], pile: [0xc9b27a, 0xf0dfa8],
        rooms: { crash: ['💥 Splash!', 0xe6d9a4, 0xddcf98, 0x9a8a58], forest: ['🪸 Seaweed forest', 0x8fd0b8, 0x84c6ad, 0x4a8a78], beach: ['🐚 Shell beach', 0xf2e6bc, 0xe9dcae, 0x9a8a58], town: ['🐙 Octopus town', 0xa9d3dc, 0x9ec9d3, 0x5a8f9c] } }
};
const planetKey = PLANETS[store.get('planet', 'earth')] ? store.get('planet', 'earth') : 'earth';
const PLANET = PLANETS[planetKey];
for (const [k, [name, a, b, edge]] of Object.entries(PLANET.rooms)) Object.assign(ROOMS[k], { name, floor: [a, b], edge });

// Pick a planet, then start again there
function choosePlanet(scene, depth) {
    const bits = [dimScreen(scene, depth, 0.9),
        scene.add.text(400, 90, 'Where will you crash?', { fontSize: '36px', color: '#ffe066', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 7 }).setOrigin(0.5).setScrollFactor(0).setDepth(depth + 1)];
    [['earth', '🌍 Earth'], ['candy', '🍭 Candy planet'], ['ice', '❄️ Ice planet'], ['lava', '🌋 Lava planet'], ['sea', '🐙 Underwater planet']].forEach(([k, label], i) =>
        bits.push(bigButton(scene, 400, 180 + i * 70, label, () => { store.wipeGame(); store.set('planet', k); location.reload(); }, { depth: depth + 1, w: 340, h: 60, fontSize: '24px', color: PLANETS[k].button })));
    bits.push(bigButton(scene, 400, 545, '⬅ Back', () => bits.forEach(b => b.destroy()), { depth: depth + 1, color: 0x6a6a78 }));
}

// Trees of each planet (standing things: 0,0 = the foot)
function planetTree(g) {
    if (planetKey === 'candy') {
        g.fillStyle(0x000000, 0.15).fillEllipse(0, 0, 40, 15);
        g.fillStyle(0xffffff, 1).fillRect(-4, -62, 8, 62);
        const c = [0xff5d9a, 0x8fd0ff, 0xffd84d, 0x9be37a][Math.abs(Math.round(g.x)) % 4];
        [30, 23, 16, 9].forEach((r, i) => g.fillStyle(i % 2 ? 0xffffff : c, 1).fillCircle(0, -82, r));
        return;
    }
    if (planetKey === 'lava') {                               // a little volcano
        g.fillStyle(0x000000, 0.25).fillEllipse(0, 0, 76, 24);
        g.fillStyle(0x4a343a, 1).fillPoints([{ x: -38, y: 2 }, { x: -11, y: -66 }, { x: 11, y: -66 }, { x: 38, y: 2 }], true);
        g.fillStyle(0xff7a1e, 1).fillEllipse(0, -66, 24, 9).fillTriangle(-8, -64, 2, -64, -8, -28).fillTriangle(2, -64, 11, -64, 13, -38);
        g.fillStyle(0xffd84d, 1).fillCircle(-5, -78, 4).fillCircle(7, -86, 3).fillCircle(0, -97, 2.5);
        return;
    }
    if (planetKey === 'sea') {                                // wavy seaweed
        g.fillStyle(0x000000, 0.18).fillEllipse(0, 0, 46, 16);
        for (const [x0, h, c] of [[-14, 7, 0x1f8a5a], [13, 8, 0x1f8a5a], [0, 11, 0x35b374]]) for (let i = 0; i < h; i++) g.fillStyle(c, 1).fillEllipse(x0 + Math.sin(i * 0.9 + x0) * 6, -i * 9 - 5, 14, 15);
        return;
    }
    pineTree(g);
    if (planetKey === 'ice') for (const [y, w, h] of [[0, 34, 50], [-26, 28, 44], [-50, 21, 38]])
        g.fillStyle(0xffffff, 1).fillTriangle(-w * 0.5, y - 18 - h * 0.5, w * 0.5, y - 18 - h * 0.5, 0, y - 18 - h);
}
function planetPalm(g) {
    if (planetKey === 'earth') return palmTree(g);
    if (planetKey === 'lava') return planetTree(g);
    if (planetKey === 'sea') {                                // pink coral
        g.fillStyle(0x000000, 0.18).fillEllipse(0, 0, 44, 16);
        for (const [x, y, w] of [[0, -70, 12], [-24, -52, 10], [24, -58, 10]]) { g.lineStyle(w, 0xff7a8f, 1).lineBetween(0, -4, x, y); g.fillStyle(0xffa5b4, 1).fillCircle(x, y, w * 0.9); }
        return;
    }
    g.fillStyle(0x000000, 0.15).fillEllipse(0, 0, 40, 15);
    if (planetKey === 'candy') {                              // a candy cane
        g.lineStyle(12, 0xffffff, 1).beginPath().moveTo(0, 0).lineTo(0, -75).arc(16, -75, 16, Math.PI, 0).strokePath();
        for (let y = -6; y > -76; y -= 16) g.lineStyle(7, 0xff4d6d, 1).lineBetween(-6, y, 6, y - 7);
        g.fillStyle(0xff4d6d, 1).fillCircle(16, -91, 6).fillCircle(32, -75, 6);
    } else {                                                  // ice crystals
        g.fillStyle(0x8fd0f0, 1).fillTriangle(-24, 0, -2, 0, -18, -60).fillTriangle(4, 0, 26, 0, 20, -48);
        g.fillStyle(0xc8efff, 1).fillTriangle(-12, 4, 14, 4, 2, -96);
        g.fillStyle(0xffffff, 0.8).fillTriangle(-6, 0, 0, 0, 1, -80);
    }
}
