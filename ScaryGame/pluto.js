// ===========================
// PLUTO, the dog
// ===========================
// Owner named him "pluto" and said "you decide" about him coming along: he
// joins you in the 20 story chapters once you have finished bonus 22 (store
// 'pluto', kept by New Game). He follows you, and when something you need is
// hidden in this room he sniffs it out after SNIFF frames and barks at it.
// Click him: a happy woof. The monsters ignore him. Owner: "pluto is in the 1
// and 2 chapter", so he is in the dream too (a bit blue, a dream dog). Not in
// the bonus chapters (22 has its own Pluto in bonus7.js).

const SNIFF = 60 * 8;
let pluto = null;

function createPluto(scene) {
    pluto = { name: 'Pluto', room: null, gx: 0, gy: 0, path: [], t: 0, delay: 20, nose: 0, happy: 0, sprite: scene.add.sprite(0, 0, 'dogGolden', 0).setOrigin(0.5, 0.9).setScale(1.5).setVisible(false).setInteractive({ useHandCursor: true }) };
    pluto.sprite.on('pointerdown', (p, lx, ly, e) => {
        if (!canPlay()) return;
        e.stopPropagation(); pluto.happy = 90; pluto.path = []; Sounds.woof(1.2); floatText(scene, pluto.sprite.x, pluto.sprite.y - 40, '💛');
    });
}
const plutoHere = () => store.get('pluto', false) && (!bonus || !!bonus.den);      // also in your own room (extras.js)

function updatePluto(scene) {
    const D = pluto, P = player, s = D.sprite;
    if (!plutoHere()) { s.setVisible(false); D.room = null; return; }
    if (D.room !== P.room) {                 // trots in just after you
        s.setVisible(false);
        if (--D.delay <= 0) Object.assign(D, { room: P.room, gx: P.gx, gy: P.gy, path: [], delay: 45, nose: 0 });
        return;
    }
    D.delay = 45; D.t++;
    const busy = talking.on || !!fright, R = ROOMS[D.room], S = hintTarget(), found = S && S.room === D.room && !busy && !P.hidden && ++D.nose > SNIFF ? S : null;
    if (D.happy > 0) D.happy--;
    else if (!busy && D.t % 20 === 0) {
        const near = found ? (x, y) => spotDistance(found, { gx: R.x0 + x + 0.5, gy: R.y0 + y + 0.5 }) < 0.8 : (x, y) => Math.abs(x + 0.5 - (P.gx - R.x0)) + Math.abs(y + 0.5 - (P.gy - R.y0)) < 1.7;
        if (found ? spotDistance(found, D) >= 0.8 : Math.hypot(P.gx - D.gx, P.gy - D.gy) > 2.2) D.path = findPath(D, near) || [];
    }
    if (!busy && !D.path.length && !P.path.length && Math.hypot(P.gx - D.gx, P.gy - D.gy) < 0.7) D.path = findPath(D, (x, y) => Math.hypot(x + 0.5 - (P.gx - R.x0), y + 0.5 - (P.gy - R.y0)) >= 1) || [];       // never under your feet
    const m = busy ? null : stepPath(D, 0.06), bark = found && !D.path.length && D.t % 150 < 14;
    if (m) faceTowards(s, m.dx, m.dy);
    if (bark && D.t % 150 === 0) { Sounds.woof(1); floatText(scene, s.x, s.y - 40, 'WOOF!', '#ffd76a'); }
    s.setVisible(!P.hidden).setFrame(m ? 2 + Math.floor(D.t / 7) % 3 : D.happy > 0 ? (D.t % 20 < 10 ? 1 : 6) : bark ? 16 : 5);
    if (phase === 'dream') s.setTint(0xb4c4ff).setAlpha(0.85); else s.clearTint().setAlpha(1);
    placeSprite(D);
}
