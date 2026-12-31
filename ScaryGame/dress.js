// ===========================
// 👗 DRESS UP: hats, coats and shoes for Suzy and Cody
// ===========================
// Owner: "do all of them even the extra 3": "Dressing room: pick hats, coats and shoes for Suzy and Cody!"
// Button on the title screen. Store 'dress' = { suzy: [hat, coat, shoes], cody: [...] } (0 = their own; New
// Game keeps it). The textures playerTex / partnerTex are painted again in place, so every copy, twin and
// sleeping Suzy wears it too. The big painted close-ups keep the brown coat (kitGirl takes the new colour).
// A new hat = one row in HATS: [name, draw(R, c, f), needs?]. The head is a circle at 16.5, 13 with radius 7,
// and there are only 4 pixels free above it. R(x, y, w, h, colour).

const HATS = [
    ['No hat', () => {}],
    ['🧢 Cap', R => { R(10, 4, 13, 5, '#d8483a'); R(20, 8, 8, 2, '#a83020'); }],
    ['🕵️ Detective', R => { R(8, 8, 18, 3, '#6a4a2a'); R(11, 2, 12, 6, '#8a6a42'); R(11, 6, 12, 2, '#3a2a1a'); }],
    ['🧶 Woolly hat', R => { R(9, 4, 15, 6, '#4a8ad0'); R(9, 8, 15, 3, '#f0f0f0'); R(14, 0, 5, 4, '#f0f0f0'); }],
    ['🎀 Bow', R => { R(8, 2, 6, 6, '#ff6aa8'); R(18, 2, 6, 6, '#ff6aa8'); R(14, 4, 4, 3, '#d83a7a'); }],
    ['🌸 Flowers', R => { ['#ff8ac0', '#ffe06a', '#8ad0ff', '#ff9a6a', '#c89aff'].forEach((q, i) => R(8 + i * 3.5, 5 + Math.abs(i - 2), 4, 4, q)); }],
    ['🐰 Bunny ears', R => { R(11, 0, 4, 8, '#f4f0f0'); R(18, 0, 4, 8, '#f4f0f0'); R(12, 1, 2, 6, '#ffa8c0'); R(19, 1, 2, 6, '#ffa8c0'); }],
    ['🐱 Cat ears', (R, c) => { c.fillStyle = '#2a2632'; for (const x of [10, 19]) { c.beginPath(); c.moveTo(x - 1, 8); c.lineTo(x + 2, 0); c.lineTo(x + 6, 7); c.fill(); } }],
    ['🎩 Top hat', R => { R(8, 7, 18, 2, '#14121a'); R(11, 0, 12, 7, '#221e2a'); R(11, 5, 12, 2, '#c8303a'); }],
    ['🧙 Witch hat', (R, c) => { c.fillStyle = '#3a2468'; c.beginPath(); c.moveTo(10, 8); c.lineTo(20, 0); c.lineTo(23, 8); c.fill(); R(7, 7, 20, 2, '#2a1a50'); R(11, 5, 11, 2, '#ffd04a'); }],
    ['🎉 Party hat', (R, c) => { c.fillStyle = '#ff5a8a'; c.beginPath(); c.moveTo(11, 8); c.lineTo(17, 0); c.lineTo(22, 8); c.fill(); R(13, 5, 7, 1, '#ffe06a'); R(16, 0, 2, 2, '#fff'); }],
    ['👑 Crown', R => { R(10, 5, 13, 4, '#ffd23a'); for (const x of [10, 15, 20]) R(x, 1, 3, 4, '#ffd23a'); R(12, 6, 2, 2, '#e0304a'); R(16, 6, 2, 2, '#3a8ae0'); R(20, 6, 2, 2, '#3ac06a'); }, () => moonsFound().length >= MOON_ROOMS.length, 'Find all 8 golden moons!']
];
const stripes = q => R => { for (let y = 22; y < 35; y += 4) R(10, y, 13, 2, q); }, dots = q => R => { for (const [x, y] of [[11, 22], [16, 24], [20, 22], [12, 28], [18, 29], [14, 32], [21, 33]]) R(x, y, 2, 2, q); };
// [name, colour or null = their own, what is painted on it, needs, how]
const COATS = [
    ['My own coat', null], ['❤️ Red', '#c8384a'], ['💙 Blue', '#3a6ac8'], ['💚 Green', '#3a9a5a'], ['💜 Purple', '#7a4ac0'], ['💛 Yellow raincoat', '#f0c83a', R => { R(16, 21, 1, 13, '#b08a1a'); for (const y of [23, 27, 31]) R(18, y, 2, 2, '#b08a1a'); }], ['🖤 Black', '#23222c', R => R(16, 20, 1, 15, '#4a4858')],
    ['🌈 Rainbow', '#e84a4a', R => ['#f09a3a', '#f0e04a', '#4ac06a', '#4a8ae0', '#8a5ad0'].forEach((q, i) => R(10, 22 + i * 2.6, 13, 2.6, q))], ['🐝 Bee', '#f0c02a', stripes('#221c18')], ['⚓ Sailor', '#f0f0f4', stripes('#3a5ab0')], ['🐞 Ladybird', '#d8303a', dots('#1c1418')], ['🌟 Stars', '#26306a', dots('#ffe48a')],
    ['🦸 Super hero', '#3a5ad8', (R, c) => { R(8, 21, 3, 17, '#d8303a'); c.fillStyle = '#ffd83a'; c.beginPath(); c.moveTo(12, 23); c.lineTo(21, 23); c.lineTo(16.5, 30); c.fill(); }], ['💀 Bones', '#1a1a22', R => { R(16, 21, 1.6, 12, '#ece6d6'); for (const y of [23, 26, 29]) R(12, y, 9, 1.4, '#ece6d6'); }],
    ['✨ Gold', '#e8b830', R => { R(12, 22, 2, 10, '#fff0a0'); R(18, 24, 1, 8, '#fff0a0'); }, () => trophies().length >= 20, 'Win 20 trophies!']
];
const SHOES = [['My own shoes', null], ['👟 Red', '#d8303a'], ['👟 Blue', '#3a7ae0'], ['👟 White', '#f4f4f4'], ['🥾 Yellow boots', '#f0c83a', 1], ['👢 Pink boots', '#ff7ab0', 1], ['🐸 Frog boots', '#4ab84a', 1], ['✨ Gold', '#ffd23a']];
const DRESS_ROWS = [['Hat', HATS], ['Coat', COATS], ['Shoes', SHOES]];

const dressOf = who => store.get('dress', {})[who] || [0, 0, 0];
// The row says what you have to do first (hats: place 2, coats: place 3)
const dressOpen = (i, X) => { const ok = X[i + 2]; return typeof ok !== 'function' || ok(); };
const dressLook = (base, [h, c, s]) => ({ ...base, shirt: (COATS[c] || COATS[0])[1] || base.shirt, dress: [h, c, s] });

// On top of the person that people.js has drawn (the size of a child is still set there)
const barePerson = drawPerson;
drawPerson = (c, L, f) => {
    barePerson(c, L, f); if (!L.dress) return; const [h, co, sh] = L.dress, R = (x, y, w, H, q) => { c.fillStyle = q; c.fillRect(x, y, w, H); }, legA = f === FRAME.WALK_A ? 3 : f === FRAME.WALK_B ? -3 : 0, C = COATS[co], S = SHOES[sh];
    if (C && typeof C[2] === 'function') C[2](R, c, f); if (S && S[1]) for (const x of [11 + legA, 16 - legA]) { if (S[2]) R(x + 1, 39, 4, 6, S[1]); R(x, 44, 6, 3, S[1]); } if (HATS[h]) HATS[h][1](R, c, f);
};
function repaintPerson(scene, key, look) {
    const t = scene.textures.get(key), c = t.getContext(); c.clearRect(0, 0, PERSON_W * 4, PERSON_H); for (let f = 0; f < 4; f++) { c.save(); c.translate(f * PERSON_W, 0); c.beginPath(); c.rect(0, 0, PERSON_W, PERSON_H); c.clip(); drawPerson(c, look, f); c.restore(); } t.refresh();
}
const CODY_LOOK = { skin: '#9a6440', hair: '#2e2b27', shirt: '#4a6f9a', pants: '#2f3646', sex: 'boy', age: 30 };       // as in dream.js
let suzyLook = null;
function wearDress(scene) {
    suzyLook = suzyLook || { ...player.look }; player.look = dressLook(suzyLook, dressOf('suzy')); repaintPerson(scene, 'playerTex', player.look); repaintPerson(scene, 'partnerTex', dressLook(CODY_LOOK, dressOf('cody')));
    const z = scene.textures.get('youZ'), c = z.getContext(); c.clearRect(0, 0, PERSON_W, PERSON_H); c.save(); drawPerson(c, player.look, FRAME.STAND); c.fillStyle = player.look.skin; c.fillRect(16, 11, 7.5, 4.5); c.fillStyle = '#2e2b27'; c.fillRect(16.5, 14, 3, 1); c.fillRect(20.5, 14, 3, 1); c.restore(); z.refresh();       // eyes shut, as in createBonus
}
// ---- 👗 on the title screen ----
function dressButton(scene) { return bigButton(scene, 668, 205, '👗 Dress up', () => openDress(scene), { depth: 5001, w: 200, h: 84, color: 0x9a3a7a }); }
function openDress(scene) {
    const D = 5300, bits = [dimScreen(scene, D, 0.97)], put = (o, d = 2) => { o.setScrollFactor(0).setDepth(D + d); bits.push(o); return o; }, text = (x, y, s, size, col = '#ffd76a') => put(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 4 }).setOrigin(0.5), 3); let who = 'suzy', t = 0;
    text(400, 34, '👗 Dressing room', '28px'); const g = put(scene.add.graphics(), 1); g.fillStyle(0x2a2236, 1).fillRoundedRect(40, 130, 250, 340, 18).lineStyle(4, 0x8a6ab0, 1).strokeRoundedRect(40, 130, 250, 340, 18).fillStyle(0x15101c, 1).fillEllipse(165, 440, 170, 30);
    const view = put(scene.add.sprite(165, 446, 'playerTex', 0).setOrigin(0.5, 0.95).setScale(6)), note = text(545, 440, '', '16px', '#ffb0a0'), rows = DRESS_ROWS.map(([n, L], i) => { const y = 170 + i * 96; text(545, y - 40, n, '17px', '#c8b8d8'); const l = text(545, y, '', '21px', '#fff'); [-1, 1].forEach(k => bits.push(bigButton(scene, 545 + k * 190, y, k < 0 ? '◀' : '▶', () => step(i, k), { depth: D + 4, w: 74, h: 66, color: 0x5a3a8a }))); return l; });
    const set = d => { store.set('dress', { ...store.get('dress', {}), [who]: d }); wearDress(scene); show(); }, show = () => { const d = dressOf(who); rows.forEach((l, i) => l.setText(DRESS_ROWS[i][1][d[i]][0])); view.setTexture(who === 'suzy' ? 'playerTex' : 'partnerTex', 0); tabs.forEach(([w, b]) => b.setAlpha(w === who ? 1 : 0.5)); };
    const step = (i, k) => { const L = DRESS_ROWS[i][1], d = dressOf(who).slice(); note.setText(''); for (let n = 0; n < L.length; n++) { d[i] = (d[i] + k + L.length) % L.length; if (dressOpen(i, L[d[i]])) break; const X = L[d[i]]; note.setText(`🔒 ${X[0]}: ${X[X.length - 1]}`); } Sounds.pop(); set(d); t = 1; };
    const tabs = [['suzy', PLAYER_NAME, 100], ['cody', PARTNER_NAME, 230]].map(([w, n, x]) => { const b = bigButton(scene, x, 94, n, () => { who = w; show(); }, { depth: D + 4, w: 122, h: 50, color: 0x9a3a7a }); bits.push(b); return [w, b]; });
    const walk = scene.time.addEvent({ delay: 150, loop: true, callback: () => { t++; view.setFrame(t % 28 < 16 ? [1, 0, 2, 0][t % 4] : t % 28 < 22 ? 3 : 0); } });
    bits.push(bigButton(scene, 130, 530, '🎲 Surprise!', () => { note.setText(''); Sounds.coin(); set(DRESS_ROWS.map(([, L], r) => { let i; do i = Phaser.Math.Between(0, L.length - 1); while (!dressOpen(r, L[i])); return i; })); }, { depth: D + 4, w: 210, h: 62, color: 0x2f6a5a }), bigButton(scene, 385, 530, '↩ Take it all off', () => set([0, 0, 0]), { depth: D + 4, w: 260, h: 62, color: 0x4a3a66 }),
        bigButton(scene, 655, 530, '⬅ Back', () => { walk.remove(); bits.forEach(b => b.destroy()); }, { depth: D + 4, w: 210, h: 62, color: 0x6a6a78 })); show();
}
