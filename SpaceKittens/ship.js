// ===========================
// 🚀 FLY HOME TOGETHER, in the same ship
// ===========================
// Owner: "go in the same space ship". With friends in the game, whoever goes
// to the ship / portal first is the pilot: everybody else gets a 🚀 Get in!
// button for BOARD frames. Then all of them see the same flight (same seed =
// same rocks) and steer together: the ship goes to the middle of what
// everybody wants (steerTogether).
// online.ship = { pilot, seed, left (frames until lift-off), go, aim }, sent
// with every sync (shipNews); friends' ships are in o.ship.

const BOARD = 60 * 10;
let getInBtn = null, boardText = null;

function shipNews() { const s = online.ship; return s ? { pilot: s.pilot, seed: s.seed, left: s.left, go: s.go, aim: Math.round(s.aim || 300) } : null; }
function cleanShip(s) { return s && typeof s === 'object' ? { pilot: String(s.pilot), seed: fin(s.seed), left: fin(s.left), go: !!s.go, aim: Phaser.Math.Clamp(fin(s.aim, 300), 110, 510) } : null; }
function shipMates() { return online.ship ? [...online.others.values()].filter(o => o.ship && o.ship.pilot === online.ship.pilot) : []; }

// From portalFilm. true = first wait for the others
function waitForFriends(scene) {
    if (!online.on || !online.others.size) { online.ship = null; return false; }
    online.ship = { pilot: online.id, seed: Math.floor(Math.random() * 1e6), left: BOARD, go: false };
    board(scene);
    return true;
}
function board(scene) {
    startFilm(scene, () => { const s = online.ship; if (s) { s.go = true; flyHome(scene); } });       // ⏭ = lift off now
    film.board = true;
    filmAdd(makeSaucer(scene)).setPosition(400, 330).setScale(2.6);
    boardText = filmAdd(scene.add.text(400, 460, '', { fontSize: '24px', color: '#fff', fontStyle: 'bold', align: 'center' }).setOrigin(0.5));
    film.seats = 0;
    filmSay(online.ship.pilot === online.id ? 'All aboard! Who is coming with me?' : 'I am in! Let us fly!');
    Sounds.beam();
}

function updateShip(scene) {
    if (!online.on) return;
    const S = online.ship;
    if (S && !cutscene) online.ship = null;                    // landed
    if (cutscene && film && film.board) {
        const pilot = S.pilot === online.id ? null : online.others.get(S.pilot), mates = shipMates();
        if (mates.length !== film.seats) {                     // somebody got in: draw the ship again
            film.seats = mates.length;
            const old = film.bits.find(b => b.front); film.bits.splice(film.bits.indexOf(old), 1); old.destroy();
            filmAdd(makeSaucer(scene)).setPosition(400, 330).setScale(2.6);
            Sounds.pop();
        }
        if (!pilot) S.left--; else if (pilot.ship) S.left = pilot.ship.left;
        boardText.setText([`In the ship: ${[player.name, ...mates.map(o => o.name)].join(', ')}`, S.left > 0 ? `Lift-off in ${Math.ceil(S.left / 60)}` : ''].join('\n'));
        const all = !pilot && mates.length === online.others.size && S.left < BOARD - 120;
        if (S.pilot !== online.id && !pilot) { endFilm(scene); return; }                 // the pilot is gone: fly yourselves
        if (pilot ? pilot.ship && pilot.ship.go : S.left <= 0 || all) endFilm(scene);
        return;
    }
    // a friend is waiting for you
    const P = !cutscene && [...online.others.values()].find(o => o.ship && o.ship.pilot === o.id && !o.ship.go && o.ship.left > 30);
    if (P && !getInBtn) {
        Sounds.cheer();
        getInBtn = bigButton(scene, 400, 470, `🚀 Get in! ${P.name} flies home!`, () => {
            const o = [...online.others.values()].find(q => q.ship && q.ship.pilot === q.id && !q.ship.go);
            if (!o || frozen() || eaten) return;
            getIn(scene, o);
        }, { depth: 1502, w: 440, h: 70, color: 0xe0609f });
        scene.tweens.add({ targets: getInBtn, scale: 1.06, yoyo: true, repeat: -1, duration: 400 });
    } else if (!P && getInBtn) { scene.tweens.killTweensOf(getInBtn); getInBtn.destroy(); getInBtn = null; }
}

function getIn(scene, o) { online.ship = { pilot: o.id, seed: o.ship.seed, left: o.ship.left, go: false }; board(scene); }

function steerTogether(aim) {
    if (!online.ship) return aim;
    online.ship.aim = aim;
    const all = [aim, ...shipMates().filter(o => o.ship.go).map(o => o.ship.aim)];
    return all.reduce((a, b) => a + b, 0) / all.length;
}
