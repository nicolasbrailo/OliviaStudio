// ===========================
// HINTS from your partner
// ===========================
// Owner: "i cant find the 3 clue and the key to the basement", "make my
// partner do hints". While something is hidden (clues, front door key, fuse,
// hospital key) there is a 💡 Hint button. The first hint says the room, the
// next one the exact furniture (a 💡 floats up from it). Your partner also
// gives a hint alone after HINT_WAIT frames without finding anything.

const HINT_WAIT = 60 * 60;
let hintBtn = null, hintSpot = null, hintLevel = 0, hintT = 0;

function createHints(scene) {
    hintBtn = bigButton(scene, 110, 560, '💡 Hint', () => { if (canPlay() && hintSpot) giveHint(scene); }, { depth: 1500, w: 170, h: 48, fontSize: '18px', color: 0x8a6a1e });
    hintBtn.setVisible(false);
}

// What are you looking for now? (null = nothing hidden)
function hintTarget() {
    if (seeking || !partner.here || partner.room !== player.room) return null;
    const key = phase === 'house' && runDone && !frontKey ? (keysFound < KEYS_NEEDED ? 'hasKey' : 'hasFrontKey') : finale === 2 ? 'hasExit' : phase === 'city' && outsideReady && !finale && !hasFuse ? 'hasFuse' : null;
    if (!key) return null;
    const all = spots.filter(S => S[key] && !S.searched);
    return all.find(S => S === hintSpot) || all.find(S => S.room === player.room) || all[0] || null;
}

function giveHint(scene) {
    const S = hintSpot, here = S.room === player.room;
    hintLevel++; hintT = 0;
    const thing = S.hasKey ? (keysFound === KEYS_NEEDED - 1 ? 'the last clue and the basement key are' : 'the next clue is') : S.hasFuse ? 'the fuse is' : 'the key is';
    if (hintLevel === 1) say(partner, here ? `I think ${thing} right here in this room!` : `I think ${thing} in the ${ROOMS[S.room].name}.`, 5000);
    else say(partner, here ? `Let us search the ${S.name} in this room!` : `Let us go to the ${ROOMS[S.room].name} and search the ${S.name}.`, 5000);
    if (hintLevel > 1 && here) { const p = gridToWorld(S.gx + S.w / 2, S.gy + S.d / 2); floatText(scene, p.x, p.y - S.h - 6, '💡', '#ffe9a8'); }
}

function updateHints(scene) {
    const S = hintTarget(), free = !!S && !talking.on && !fright && !bomb && !dreamEndT && !player.hidden && !player.search;
    if (S && S !== hintSpot) { hintSpot = S; hintLevel = hintT = 0; }
    hintBtn.setVisible(free);
    if (free && ++hintT > HINT_WAIT && ['locked', 'away', 'idle', 'walk'].includes(monster.state)) giveHint(scene);
}
