// ===========================
// 👹 BOSS FIGHTS: only the fights of bonus 47, with a clock
// ===========================
// Owner: "do all of them even the extra 3": "Boss fight again: play just the bosses, and try to beat your
// best time". Button on the title screen, open when bonus 47 is finished. All five in a row or one of them;
// no talking in between. The clock runs only while a fight runs (losing costs time, nothing else). Store
// 'bossTimes' = best times { 'all0': ms } (0 / 1 / 2 = 🙂 / 😱 / 💀, each has its own best).
// bossRush is on while you do this: bonusBosses (bonus32.js) then skips its talks and calls bossNext.

const BOSSES = [['🔔', 'Rattlegrim'], ['🤫', NURSE_NAME], ['🏠', HOUSE_NAME], ['⏰', HOUR_NAME], ['👹', 'All together']];
let bossRush = null, bossPending = null;
const bossLevel = () => !veryScary ? 0 : ultra() ? 2 : 1, bossKey = i => `${i < 0 ? 'all' : i}${bossLevel()}`, bossTime = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${Math.floor(ms / 100) % 10}`, bossBest = i => store.get('bossTimes', {})[bossKey(i)];

const plainStartBonus = startBonus;
startBonus = (scene, n, ...a) => { bossRush = bossPending; bossPending = null; plainStartBonus(scene, n, ...a); };
function startBoss(scene, i) {
    const at = store.get('bonusAt', {}); bigChapter = false; bossPending = { i, ms: 0, done: 0 }; startBonus(scene, 47); store.set('bonusAt', at);         // the saved place in the chapters stays
    if (card) card.setVisible(false); goal('');
}
// From bonusBosses: B.draw runs every frame, also in a fight
function bossClock(B) {
    B.hud = () => `👹 ${bossRush.i < 0 ? `${Math.min(5, bossRush.done + 1)}/5` : BOSSES[bossRush.i][0]}   ⏱️ ${bossTime(bossRush.ms)}`;
    B.draw = () => { if (!bossRush || !fright || fright.kind === 'bonusAgain') return; bossRush.ms += Math.min(100, player.sprite.scene.game.loop.delta); if (B.t % 6 === 0) updateHud(); };
}
function bossNext(scene, then) { bossRush.done++; if (bossRush.i < 0 && bossRush.done < 5) { Sounds.cheer(); then(); } else bossWon(scene); }
function bossWon(scene) {
    const { i, ms } = bossRush, best = bossBest(i), better = !best || ms < best; if (better) store.set('bossTimes', { ...store.get('bossTimes', {}), [bossKey(i)]: Math.round(ms) }); if (i < 0) trophyWin('rush');
    goal(''); runOver = true; useBtn.setVisible(false); Sounds.cheer(); music.hush = 0; endScreen(scene, better ? '⭐ NEW BEST TIME!' : 'YOU WIN!', '#ffd76a', `${i < 0 ? 'All the bosses' : BOSSES[i][1]}: ${bossTime(ms)}\n${best ? `${better ? 'Before' : 'Your best'}: ${bossTime(best)}` : 'That is your first time. Can you be faster?'}`, '🔁 Again', () => startBoss(scene, i));
    endBits.push(bigButton(scene, 400, 490, '🏠 Title', () => location.reload(), { depth: 4501, w: 280, color: 0x6a6a78 })); trophyCheck(scene);
}

// ---- 👹 on the title screen ----
function bossButton(scene) { const open = bonusWon(47), b = bigButton(scene, 668, 445, open ? '👹 Boss fights' : '🔒 Boss fights', () => openBosses(scene), { depth: 5001, w: 200, h: 84, fontSize: '19px', color: open ? 0x7a2432 : 0x2a2a32 }); return b; }
function openBosses(scene) {
    const D = 5300, open = bonusWon(47), bits = [dimScreen(scene, D, 0.96)], close = () => bits.forEach(b => b.destroy()), text = (x, y, s, size, col) => bits.push(scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 4 }).setOrigin(0.5).setScrollFactor(0).setDepth(D + 3));
    text(400, 40, '👹 Boss fights', '32px', '#ffd76a'); text(400, 80, open ? `How fast are you?   ${scaryLabel()}` : `🔒 Finish bonus part 47 first: ${BONUS[46]}`, '17px', '#d6cfe4');
    if (open) [[-1, '🔥 ALL OF THEM!'], ...BOSSES.map(([e, n], i) => [i, `${e} ${n}`])].forEach(([i, n], r) => { const y = 138 + r * 64, best = bossBest(i); bits.push(bigButton(scene, 290, y, n, () => { close(); closeTitle(); startBoss(scene, i); }, { depth: D + 2, w: 420, h: 54, color: i < 0 ? 0x7a2432 : 0x4a3a66 })); text(640, y, best ? `⏱️ ${bossTime(best)}` : '⏱️ --:--', '22px', best ? '#ffd76a' : '#7a7484'); });
    bits.push(bigButton(scene, 400, 550, '⬅ Back', close, { depth: D + 2, w: 220, h: 54, color: 0x6a6a78 }));
}
