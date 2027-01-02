// ===========================
// 🗺️ THE SUPER BIG MAP (only when you play with friends)
// ===========================
// Owner: "the map is super big when other players are there". BIG (store.js)
// is true in an online game, from loading on: starting, joining or leaving a
// game loads the page again. growWorld() runs before anything is drawn: the
// places in BIG_ROOMS become 30 x 25 tiles, and everything in the tables
// (spots, robots, buckets, quest things...) moves apart by GROW. Buildings
// stay where they were; moreScenery fills the rest (the same for everybody).
// The camera follows you there, and a small map shows who and what is where.

const GROW = 2.5, BIG_ROOMS = ['crash', 'forest', 'beach', 'town', 'cyber', 'cyberUp', 'cyberDown'];
const WALK = BIG ? 1.4 : 1;                 // everybody who walks with you is faster too
let miniMap = null;

function growWorld() {
    if (!BIG) return;
    const g = v => Math.round(v * GROW * 10) / 10, big = r => BIG_ROOMS.includes(r);
    for (const k of BIG_ROOMS) {
        const R = ROOMS[k];
        for (const L of Object.values(R.links)) { if (L.x === R.w - 1) L.x = 29; if (L.y === R.h - 1) L.y = 24; }
        Object.assign(R, { w: 30, h: 25, big: true });
    }
    for (const T of [ROBOTS, BUCKETS, MUNCHERS]) for (const D of T) { D.x = g(D.x); D.y = g(D.y); }
    for (const S of Object.values(SPOTS)) S.at = S.at.map(([x, y]) => [g(x), g(y)]);
    for (const H of Object.values(HATS)) if (H.at && big(H.at[0])) H.at = [H.at[0], g(H.at[1]), g(H.at[2])];
    for (const T of [BOLTS, RADIO_AT, ...Object.values(STORIES).map(s => s.things)]) for (const D of T) if (big(D[0])) { D[1] = g(D[1]); D[2] = g(D[2]); }
    for (const P of [PORTAL_AT, EGG_AT, HELPER_AT, FIRE_AT, CRATER]) { P.x = g(P.x); P.y = g(P.y); }
    Object.assign(KING_AT, { x: PORTAL_AT.x + 1.1, y: PORTAL_AT.y + 1.1 }); Object.assign(KING_BED, { x: PORTAL_AT.x - 1.4, y: PORTAL_AT.y + 2 });
    for (const b of BUCKETS) if (b.room !== 'cyber') CITY_START[b.room] = besideBucket(b);
    for (const r of ['cyberUp', 'cyberDown']) ROOMS[r].spawn = { x: CITY_START[r][0], y: CITY_START[r][1] };
    if (ROOMS.forest.links.cave) Object.assign(ROOMS.forest.links.cave, { x: Math.floor(CRATER.x), y: Math.floor(CRATER.y) });
    for (const k of Object.keys(CITY_BLOCKS)) for (let i = 4; i < 30; i += 3) CITY_BLOCKS[k].push([i, 0.2, 50 + (i * 37) % 70, [0x8a3ffc, 0x0f8fd6, 0xd63fb8][i % 3]], ...(i < 24 && i > 7 ? [[0.2, i, 50 + (i * 53) % 60, [0x0f8fd6, 0x8a3ffc, 0xd63fb8][i % 3]]] : []));
}

// Next to a bucket, so the kitten never covers it
function besideBucket(b) { return b.x > ROOMS[b.room].w / 2 ? [b.x - 1.9, b.y + 0.3] : [b.x + 1.9, b.y - 0.3]; }

// Trees, houses and flowers in the new part of a big place (from drawRoom)
function moreScenery(scene, R, key) {
    if (!R.big || R.cyber) return;
    const rnd = new Phaser.Math.RandomDataGenerator(['big' + key]), busy = [[CRATER.x, CRATER.y, key === 'forest' && planetKey === 'moon' ? 3 : 0]];
    for (const S of SPOTS[key] ? SPOTS[key].at : []) busy.push([...S, 1.6]);
    for (const D of [...RADIO_AT, ...(STORY ? STORY.things : [])]) if (D[0] === key) busy.push([D[1], D[2], 1.8]);
    for (const L of Object.values(R.links)) busy.push([L.x, L.y, 2]);
    if (key === 'town') {
        busy.push([HELPER_AT.x, HELPER_AT.y, 3], [FIRE_AT.x, FIRE_AT.y, 3]);
        const roofs = [0xd9534f, 0x8a6ad6, 0x3f8fd0, 0x4a9a5a], walls = [0xffd9a0, 0xffc9dd, 0xcfe6f5, 0xf5ecc0];
        for (let i = 0; i < 4; i++) house(scene, R, 12.5 + i * 4, 0.4, 2.4, 2, walls[i], roofs[i]);
        for (const [x, y] of [[2, 12], [17.5, 12], [24, 14], [11, 21.5], [25, 20.5]]) { house(scene, R, x, y, 2.4, 2, walls[(x | 0) % 4], roofs[(y | 0) % 4]); busy.push([x + 1.2, y + 1, 2.6]); }
    }
    for (let i = 0, n = { forest: 60, crash: 26, beach: 18, town: 9 }[key]; i < n; i++) {
        const x = rnd.realInRange(1, R.w - 1), y = rnd.realInRange(1, R.h - 1);
        if ((x < 12.5 && y < 10.5) || busy.some(([a, b, r]) => Math.hypot(a - x, b - y) < r)) continue;
        busy.push([x, y, 1.5]);
        standing(scene, R, x, y, key === 'beach' ? planetPalm : planetTree);
    }
}

// Each frame: the camera stays with you (from update)
function followCamera(scene, now) {
    const R = ROOMS[player.room], cam = scene.cameras.main;
    if (!R.big || shownRoom !== player.room) return;
    const who = sameHost(), T = who && who.room === player.room ? who : player;       // same.js: the host's camera
    const p = gridToWorld(T.gx, T.gy), x = p.x - 400, y = p.y - 330, k = now ? 1 : 0.09;
    cam.setScroll(cam.scrollX + (x - cam.scrollX) * k, cam.scrollY + (y - cam.scrollY) * k);
}

function updateMiniMap(scene) {
    if (!BIG) return;
    if (!miniMap) miniMap = scene.add.graphics().setScrollFactor(0).setDepth(1500);
    const R = ROOMS[player.room], g = miniMap.clear().setVisible(!!R.big && !photoing);
    if (!R.big) return;
    const at = (x, y) => ({ x: 92 + (x - y - (R.w - R.h) / 2) * 2.75, y: 106 + (x + y) * 1.4 });
    const dot = (T, c, r) => { const p = at(T.gx - R.x0, T.gy - R.y0); g.fillStyle(0x10141c, 1).fillCircle(p.x, p.y, r + 1.5).fillStyle(c, 1).fillCircle(p.x, p.y, r); };
    g.fillStyle(0x10141c, 0.75).fillRoundedRect(8, 98, 170, 94, 10);
    g.fillStyle(R.floor[0], 0.9).fillPoints([at(0, 0), at(R.w, 0), at(R.w, R.h), at(0, R.h)], true);
    for (const L of Object.values(R.links)) if (!L.hidden) dot({ gx: R.x0 + L.x + 0.5, gy: R.y0 + L.y + 0.5 }, 0x7dffb0, 2.5);
    const here = T => T.room === player.room;
    for (const T of [...questThings, ...robots.filter(b => !b.free), ...spots.filter(s => !s.done && s.room !== (hunt.found.includes(s.room) && s.room))].filter(here)) dot(T, 0xffe066, 2);
    for (const T of [...buckets, ...(helper ? [helper] : []), ...(fireG ? [fireG] : []), portal].filter(here)) dot(T, 0xff8fe0, 2.5);
    for (const M of munchers.filter(here)) dot(M, 0xff4a4a, 2);
    for (const o of friendsIn(player.room)) dot(o, 0x4aa8ff, 3.5);
    dot(player, 0xffffff, 3.5);
}
