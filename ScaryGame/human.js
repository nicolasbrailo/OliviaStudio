// ===========================
// 🧑 EVERYBODY CAN BE HUMAN, and Zack is a hedgehog
// ===========================
// Owner: "make zack a hedoge and make everyone turn into a human when they want".
// - Pets (galaxy.js): every pet turns into a human when IT wants, for half a minute, and talks (PET_MAN).
// - Play as: who is not a human gets a 🧑 button (or H) above 🌟: a human picture and back, no waiting (HUMAN in
//   wonders.js: [picture, what the button says then, size]). Only the look: Rattlegrim & co. stay bad. Pluto and
//   Galaxy have had it on their 🌟 button already. Zack is a boy, so his button makes him a HEDGEHOG.
// - The animals' own story (tale.js): Pluto, Zack, Juno and the rabbits change when THEY want.
// A new character who is no human gets a row in HUMAN_LOOK.

ANIMAL_POSE.hedgehog = f => {
    const w = f > 1 && f < 5 ? [0, 24, -24][f - 2] : 0, up = f === 1 ? 1 : 0, S = (x, y) => (x * 2 + y * 3) % 7 < 2 ? '#c8a888' : (x + y) % 3 ? '#5a4030' : '#3e2c22', F = '#ecd2b0', hy = 23 - up;
    return [[F, aLeg(9, 26, 4.6, w), 1], [F, aLeg(17, 26, 4.6, -w), 1], ...[[4, 17], [7, 13.4], [11.4, 11.4], [16, 12], [19.6, 14.6]].map(([x, y]) => [S, aTri([x - 2.4, y + 5], [x - 1.6, y - 2.4 - up], [x + 2.6, y + 4]), 1]), [S, aEll(12.4, 21 - up, 9.6, 7.4), 1], [F, aEll(21.6, hy, 5, 3.9), 1], [F, aTri([24, hy - 2.6], [30.4, hy + 0.8], [24, hy + 3])], ['#c89a78', aEll(18.6, hy - 3.6, 1.7, 1.7), 1], ['#1a1012', [29, Math.round(hy)]], ['#1a1012', [30, Math.round(hy)]], ['#1a1012', [23, Math.round(hy - 2)]], ['#1a1012', [23, Math.round(hy - 1)]], [f === 6 ? '#1a1012' : '#ffffff', [24, Math.round(hy - 2)]]];
};

// key: [look, extra(R, up, T)]   R(x, y, w, h, colour), T([[x, y] x 3], colour); up = 1 in every second frame
const EXTRA = {
    owl: (R, up, T) => { T([[9, 8], [8, 0], [14, 6]], '#8a6a48'); T([[19, 6], [25, 0], [24, 8]], '#8a6a48'); for (const x of [16, 21]) { R(x, 11, 4, 4, '#f0dcb4'); R(x + 1, 12, 2, 2, '#e08a1a'); } R(20, 12, 1, 1, '#5a4230'); R(6, 21, 4, 12 - up, '#5a4230'); R(5, 25, 2, 7 - up, '#8a6a48'); },
    fox: (R, up, T) => { T([[9, 8], [9, 0], [15, 5]], '#d8662a'); T([[18, 5], [23, 0], [24, 8]], '#d8662a'); T([[20, 5], [22.4, 2], [23, 6]], '#f6ead8'); R(4, 30 - up * 2, 6, 4, '#d8662a'); R(2, 25 - up * 2, 4, 7, '#d8662a'); R(2, 22 - up * 2, 3, 4, '#f6ead8'); R(12, 19, 10, 2, '#f6ead8'); R(16, 21, 2, 3, '#a8302a'); },
    bunny: R => { R(11, 0, 4, 9, '#f2ece6'); R(18, 0, 4, 9, '#f2ece6'); R(12, 1, 2, 7, '#f0a8b0'); R(19, 1, 2, 7, '#f0a8b0'); R(7, 29, 4, 4, '#ffffff'); },
    hedgehog: (R, up, T) => { for (const [x, y] of [[8, 9], [10, 5], [14, 3], [18, 3], [22, 5]]) T([[x - 2, y + 5], [x - 2, y - 4], [x + 4, y + 4]], '#5a4030'); for (const x of [10, 15, 20]) R(x, 3, 1, 3, '#c8a888'); for (const y of [22, 26, 30]) R(8, y, 2, 2, '#c8a888'); },
    crown: R => { R(10, 4, 13, 4, '#ffd23a'); for (const x of [10, 15, 20]) R(x, 0, 3, 4, '#ffd23a'); }, hat: R => { R(7, 6, 19, 2, '#1c1a22'); R(11, 0, 12, 7, '#2a2632'); }, roof: (R, up, T) => { T([[6, 9], [16.5, -2], [27, 9]], '#8a3a2a'); R(20, 0, 3, 5, '#5a3a2a'); }, apron: R => { R(12, 24, 10, 10, '#f4f4f0'); R(16, 5, 2, 4, '#d8303a'); R(15, 6, 4, 2, '#d8303a'); }, stars: R => { for (const [x, y] of [[11, 22], [16, 25], [20, 22], [12, 29], [19, 30]]) R(x, y, 2, 2, '#ffe48a'); }, scarf: R => { R(11, 19, 12, 3, '#c8482a'); R(12, 21, 3, 9, '#a83a20'); }, tie: R => R(16, 21, 2, 9, '#d8303a'), notes: R => { for (const y of [22, 26, 30]) R(12, y, 9, 1, '#d8b04a'); }
};
const L4 = (skin, hair, shirt, pants, sex, age) => ({ skin, hair, shirt, pants, sex, age });
const HUMAN_LOOK = {
    owl: [L4('#e0b898', '#6a4a30', '#7a5a3a', '#4a3a2a', 'girl', 45), EXTRA.owl], fox: [L4('#f0c8a0', '#d8662a', '#2f5a3a', '#3a2a20', 'boy', 40), EXTRA.fox], bunny: [L4('#f4d8c4', '#f2ece6', '#6ab0d8', '#5a6a8a', 'boy', 8), EXTRA.bunny], hedgehog: [L4('#e8d0b8', '#5a4030', '#6a8a4a', '#4a3a2a', 'boy', 9), EXTRA.hedgehog],
    [DOLL_NAME]: [L4('#f0d0b8', '#2a1a16', '#a83a4a', '#7a2a36', 'girl', 7)], Skitterbone: [L4('#d8c8b0', '#4a4038', '#6a5a4a', '#3a3028', 'boy', 14), EXTRA.notes], 'Paper King': [L4('#e8c0a0', '#e8e4dc', '#a83030', '#f0ece4', 'boy', 50), EXTRA.crown], Rattlegrim: [L4('#e8d0c0', '#1a1216', '#8a1a2a', '#3a1018', 'girl', 13)], 'THE END': [L4('#f0c8a0', '#ffd76a', '#c89a2a', '#8a6a1a', 'boy', 60), EXTRA.tie], 'The Lady': [L4('#ecd4c4', '#1c1414', '#1f5a3a', '#163f2a', 'girl', 35)],
    [NINE_NAME]: [L4('#d8c0b0', '#141222', '#1e2048', '#12122a', 'boy', 40), EXTRA.stars], [TAILOR_NAME]: [L4('#e8c0a0', '#1c1618', '#7a2a2a', '#2a2020', 'boy', 40), EXTRA.tie], [THIEF_NAME]: [L4('#d8b090', '#4a3828', '#6a5a3a', '#3a3224', 'boy', 45)], [ICEMAN_NAME]: [L4('#f0c8b0', '#c86a3a', '#f0f0f4', '#7aa0c8', 'boy', 40), EXTRA.tie], [PUPPET_NAME]: [L4('#e0b088', '#5a2a1a', '#b0282a', '#1c1a22', 'boy', 45), EXTRA.hat], [HOUR_NAME]: [L4('#e0c8b8', '#8a8a92', '#23222c', '#1a1a20', 'boy', 60), EXTRA.hat],
    [HOUSE_NAME]: [L4('#d8a880', '#5a3a2a', '#8a5a3a', '#4a3226', 'boy', 50), EXTRA.roof], [BEAST_NAME]: [L4('#c8d0b0', '#2a5a4a', '#1f5a5a', '#143a3a', 'boy', 60), EXTRA.scarf], [NURSE_NAME]: [L4('#ecd0c0', '#2a2024', '#a8c8d8', '#f0f0f0', 'girl', 40), EXTRA.apron], [BEHIND_NAME]: [L4('#d8b8a0', '#6a5a4a', '#6a5a3a', '#4a4030', 'boy', 50), EXTRA.scarf], [FRONT_NAME]: [L4('#f4d0b0', '#c8a04a', '#c8a8a8', '#7a5a5a', 'boy', 40), EXTRA.tie], [FEAR_NAME]: [L4('#d0b0a0', '#201418', '#a8842a', '#4a3a1a', 'boy', 12)],
    [LODGER_NAME]: [L4('#e8dccc', '#8a8074', '#9ab09a', '#7a8a7a', 'boy', 15)], [NIGHT_NAME]: [L4('#c8b8c8', '#1a1a3a', '#1c2456', '#12183a', 'boy', 50), EXTRA.stars], [RAIN_NAME]: [L4('#d8c8c0', '#2a3040', '#26304a', '#1a2030', 'boy', 55), EXTRA.hat], [REEL_NAME]: [L4('#e0b898', '#2a2020', '#3a3a42', '#1c1c22', 'boy', 45), EXTRA.scarf]
};
function humanTex(scene, k) {
    const key = 'human_' + k; if (scene.textures.exists(key)) return key; const [look, extra] = HUMAN_LOOK[k]; makePersonTexture(scene, key, look); if (!extra) return key; const t = scene.textures.get(key), c = t.getContext();
    for (let f = 0; f < 4; f++) { c.save(); c.translate(f * PERSON_W, 0); extra((x, y, w, h, q) => { c.fillStyle = q; c.fillRect(x, y, w, h); }, f % 2, (P, q) => { c.fillStyle = q; c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.fill(); }); c.restore(); } t.refresh(); return key;
}

// ---- Play as ----
for (const n in HUMAN_LOOK) if (!ANIMAL_POSE[n]) HUMAN[n] = [s => humanTex(s, n), `👹 Be ${n}`]; HUMAN[DOLL_NAME][1] = '🪆 Be a doll';
Object.assign(HUMAN, { IT: [() => 'boyTex', '👹 Be IT'], [OWL_NAME]: [s => humanTex(s, 'owl'), '🦉 Be an owl'], [FOX_NAME]: [s => humanTex(s, 'fox'), '🦊 Be a fox'], [KID_NAME]: [s => animalSkin(s, 'hedgehog'), '🧑 Be a boy', 1.8] });
let humanBtn = null, humanLabel = n => won.man ? HUMAN[n][1] : n === KID_NAME ? '🦔 Be a hedgehog' : '🧑 Be human'; const wonderIsHuman = n => n === DOG_NAME || n === CAT_NAME;
function turnHuman() { const n = powerWho(); if (!n || !HUMAN[n] || wonderIsHuman(n) || !canPlay() || player.hidden || bonus && bonus.dog) return; won.man = !won.man; plutoPuff(player.sprite); }
const humanWonders = updateWonders; updateWonders = scene => {
    humanWonders(scene); if (!humanBtn) { humanBtn = bigButton(scene, 686, 436, '', turnHuman, { depth: 1500, w: 214, h: 54, fontSize: '16px', color: 0x3a7a4a }); scene.input.keyboard.on('keydown', e => { if (e.code === 'KeyH' && !e.repeat) turnHuman(); }); }
    const n = powerWho(), on = !!n && !!HUMAN[n] && !wonderIsHuman(n) && canPlay() && !player.hidden && !(bonus && bonus.dog); humanBtn.setVisible(on); if (on && humanBtn.label.text !== humanLabel(n)) humanBtn.label.setText(humanLabel(n));
};
