// ===========================
// 👂 PLUTO'S EARS
// ===========================
// Owner: "i think that pluto should [naturally like real dogs] have very good hearing". Nobody has to press anything:
//  - you are Pluto: you always hear which door the steps come from, however far away they are (rings and 👣 at that door);
//  - Pluto comes along: his ears go up when somebody is one or two rooms away, he looks at the door and tells you the room;
//  - the same in the animal story for Gnarlthroat, when Pluto is there or when you are him.
// It only listens, nothing changes for the monsters. wonders.js calls dogEars() in every frame (it draws with emo and wT).
let earT = 0, earSaid = 0, earRoom = '';
function dogEars(free) {
    const story = !!(bonus && bonus.tale), me = story ? !!(bonus.team && bonus.team.kind === 'dog') : powerWho() === DOG_NAME, dog = me ? player : story ? cast.find(o => o.name === DOG_NAME && o.here && o.room === player.room) : plutoHere() && pluto.room === player.room && pluto.sprite.visible ? pluto : null;
    if (free) { earT++; if (earSaid > 0) earSaid--; } if (!dog || fright || talking.on || seeking) return;
    const foe = story ? cast.find(o => o.name === GNARL_NAME && o.here && !(o.wait > 0)) : itAwake() ? monster : null; if (!foe || !foe.room || foe.room === player.room) { if (!foe) earRoom = ''; return; }
    const way = roomRoute(player.room, foe.room), L = way && ROOMS[player.room].links[way[0]]; if (!L || (!me && way.length > 2)) return; const R = ROOMS[player.room], w = gridToWorld(R.x0 + L.x + 0.5, R.y0 + L.y + 0.5), near = Math.max(0.35, 1.15 - way.length * 0.25), s = dog.sprite;
    for (let i = 0; i < 3; i++) { const q = ((earT + i * 26) % 78) / 78; wT.lineStyle(3, 0x9ae8ff, (1 - q) * near).strokeEllipse(w.x, w.y, 20 + q * 90, 9 + q * 42); } emo('👣', w.x, w.y - 12, 20 + 8 * near, { a: 0.55 + 0.45 * Math.sin(earT / 14) }); emo('👂', s.x + (s.flipX ? -16 : 16), s.y - s.displayHeight - 8 - Math.abs(Math.sin(earT / 12)) * 5, 20);
    if (earRoom !== foe.room && earSaid <= 0) { earRoom = foe.room; earSaid = me ? 420 : 1100; if (!me) floatText(s.scene, s.x, s.y - 50, 'Grrr...'); caption(`👂 ${me ? 'You hear' : 'Pluto hears'} steps ${way.length === 1 ? 'right behind the door' : 'far away'}: ${ROOMS[foe.room].name}!`, 170); }
}
