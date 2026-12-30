// ===========================
// 👫 TWO PLAYERS on one computer
// ===========================
// Owner: "do all of them even the extra 3": two players, you are Suzy and a friend is Cody.
// Suzy: arrow keys (or the mouse), Space. Cody: W A S D, and E to search. Cody really searches the
// furniture. IT cannot catch Cody, but when it runs into Cody during a chase, Cody is too scared to move
// until Suzy comes (or for 8 seconds). Cody goes through a door together with Suzy. When the partner is not
// there (or in a picture game) both sets of keys belong to the one who is on the screen.
// Store 'twoPlayers' (New Game keeps it). Wraps updatePlayer (no W A S D for Suzy) and updatePartner.

const twoOn = () => store.two ?? (store.two = store.get('twoPlayers', false));
const twoReady = () => twoOn() && !!partner && partner.here && partner.room === player.room && partner.sprite.texture.key !== '' && !player.hidden;
const twoWho = () => partner.swapped ? PLAYER_NAME : PARTNER_NAME;
let twoBar = null, twoTold = false;

const onePlayer = updatePlayer;
updatePlayer = scene => {
    if (!twoReady()) { onePlayer(scene); return; }
    const all = keys, off = { isDown: false }; keys = { ...all, W: off, A: off, S: off, D: off };
    try { onePlayer(scene); } finally { keys = all; }
};
const twoSpot = () => { let best = null, bd = REACH; if (!bonus) for (const S of spots) { if (S.room !== partner.room || S.kind !== 'search' || S.searched) continue; const d = spotDistance(S, partner); if (d < bd) { bd = d; best = S; } } return best; };
function twoUse() {
    const C = partner; if (!canPlay() || C.scared > 0 || C.looking) return; const S = twoSpot();
    if (S) { C.looking = { spot: S, t: 0 }; C.path = []; Sounds.creak(0.12); } else if (!speechBusy) say(C, bonus ? 'I am right here with you!' : 'There is nothing to search here.', 1500);
}
const alonePartner = updatePartner;
updatePartner = () => {
    const C = partner, P = player, scene = P.sprite.scene; if (!twoBar) { twoBar = scene.add.graphics().setDepth(1450); scene.input.keyboard.on('keydown', e => { if (e.code === 'KeyE' && !e.repeat && twoReady()) twoUse(); }); } twoBar.clear();
    if (!twoReady()) { C.looking = null; C.scared = 0; alonePartner(); return; }
    C.sprite.setVisible(true); updateBubble(boss); updateBubble(C); updateBubble(monster); family.forEach(updateBubble);
    if (!canPlay()) { C.path = []; C.sprite.setFrame(FRAME.STAND); placeSprite(C); return; }
    if (!twoTold) { twoTold = true; caption(`👫 ${skinNow()}: arrow keys + Space     ${twoWho()}: W A S D + E`, 420); }
    let moved = null; const kx = keys.D.isDown ? 1 : keys.A.isDown ? -1 : 0, ky = keys.S.isDown ? 1 : keys.W.isDown ? -1 : 0, R = ROOMS[C.room]; C.walkT++;
    if (C.scared > 0) {
        C.scared--; if (C.walkT % 60 === 0) floatText(scene, C.sprite.x, C.sprite.y - 84, '😱'); if (Math.hypot(P.gx - C.gx, P.gy - C.gy) < 1.1) { C.scared = 0; C.brave = 60 * 5; trophyWin('save'); Sounds.coin(); floatText(scene, C.sprite.x, C.sprite.y - 84, '💛'); }
    } else {
        if (C.brave > 0) C.brave--; else if (itAwake() && itHere() && monster.state === 'chase' && Math.hypot(monster.gx - C.gx, monster.gy - C.gy) < 0.8) { C.scared = 60 * 8; C.looking = null; Sounds.boo(); caption(`${twoWho()} is too scared to move! Quick, go and help!`, 200); }
        if (kx || ky) { C.looking = null; C.path = []; player = C; try { moved = walkKeys(kx, ky, PLAYER_SPEED); } finally { player = P; } }
        if (moved) for (const L of Object.values(R.links)) if (Math.floor(C.gx) === R.x0 + L.x && Math.floor(C.gy) === R.y0 + L.y) { const back = arrivalSpot2(C.room, L); C.gx = back.gx; C.gy = back.gy; caption(`${skinNow()} has to go through the door first.`, 140); break; }
        const Q = C.looking; if (Q) { const f = Math.min(1, ++Q.t / SEARCH_FRAMES), x = C.sprite.x, y = C.sprite.y - 74; twoBar.fillStyle(0x000000, 0.8).fillRect(x - 26, y, 52, 9).fillStyle(0x8ac8ff, 1).fillRect(x - 24, y + 2, 48 * f, 5); if (f >= 1) { C.looking = null; if (Q.spot.searched) caption('Somebody has already looked in there.'); else { if (Q.spot.hasKey || Q.spot.hasFrontKey || Q.spot.hasExit || Q.spot.hasFuse) trophyWin('two'); finishSearch(scene, Q.spot); } } }
        else if (twoSpot() && C.walkT % 90 === 0) floatText(scene, C.sprite.x, C.sprite.y - 84, 'E 🔍');
    }
    if (moved) { faceTowards(C.sprite, moved.dx, moved.dy); if (C.walkT % 18 === 9) Sounds.step(0.05); }
    C.sprite.setFrame(C.looking ? FRAME.WAVE : moved ? (Math.floor(C.walkT / 8) % 2 ? FRAME.WALK_A : FRAME.WALK_B) : FRAME.STAND); placeSprite(C);
};

// ---- 👫 on the title screen ----
const twoLabel = () => twoOn() ? '👫 2 players' : '🧍 1 player';
function twoButton(scene) {
    const b = bigButton(scene, 132, 384, twoLabel(), () => { store.two = !twoOn(); store.set('twoPlayers', store.two); b.label.setText(twoLabel()); help.setText(helpText()); twoTold = false; }, { depth: 5001, w: 200, h: 84, color: 0x2a5a8a }), helpText = () => twoOn() ? `${skinNow()}: arrows + Space\n${skinNow() === PARTNER_NAME ? PLAYER_NAME : PARTNER_NAME}: W A S D + E` : '';
    const help = scene.add.text(132, 456, helpText(), { fontSize: '14px', color: '#9ad8ff', align: 'center', fontStyle: 'bold', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setScrollFactor(0).setDepth(5001); return [b, help];
}
