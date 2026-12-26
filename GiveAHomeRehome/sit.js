// ===========================
// SIT DOWN WITH A COFFEE
// ===========================
// Owner asked: "if you click on a chair or a couch you sit down drinking
// coffee". Clicking a seat in the room you're viewing (player.js asks
// `seatAt` before walking) walks Stella to it; there she sits (crouch frame,
// lifted onto the seat) with a ☕ that she sips now and then (steam, a sip
// lifts the cup to her mouth). Walking her anywhere (click / keys) or her
// own AI starting something else gets her up again. Runs on 'postupdate' so
// it can pose her after keeper.js has placed her.

// room → [[x, y, seat height px, name]]
const SEATS = {
    keeperHome: [[HOME_X0 + 0.5, 5.5, 13, 'sofa'], [HOME_X0 + 0.5, 6.7, 13, 'sofa'], [HOME_X0 + 7.5, 7.6, 14, 'stool'], [HOME_X0 + 8.6, 6.5, 14, 'stool']],
    reception: [[RECEPTION_X0 + 2.2, 8.3, 12, 'chair'], [RECEPTION_X0 + 3.2, 8.3, 12, 'chair'], [RECEPTION_X0 + 4.2, 8.3, 12, 'chair']],
    cafe: [[CAFE_X0 + 2.5, 5.75, 10, 'chair'], [CAFE_X0 + 6.75, 4.6, 10, 'chair'], [CAFE_X0 + 6, 5.35, 10, 'chair'], [CAFE_X0 + 5.25, 7.3, 10, 'chair']],
    ellyOffice: [[OFFICE_X0 + 0.55, 4.1, 12, 'sofa'], [OFFICE_X0 + 0.55, 5.1, 12, 'sofa'], [OFFICE_X0 + 4.6, 3.6, 12, 'chair']],
    park: [[PARK_X0 + 4.5, 5.2, 12, 'bench'], [PARK_X0 + 11, 5.2, 12, 'bench']],
    street: [[STREET_X0 + 12.6, 8.2, 12, 'bench']]
};
let sitGoing = null, sitting = null, sitHooked = false;

// The seat under a click (world point), in the room being viewed
function seatAt(wx, wy) {
    let best = null, bd = 24;
    for (const s of SEATS[currentRoomKey] || []) {
        const p = bunnyScreen(s[0], s[1]);
        const d = Math.hypot(wx - p.x, (wy - (p.y - s[2])) * 1.3);
        if (d < bd) { bd = d; best = s; }
    }
    return best;
}

function goSit(scene, seat) {
    const k = keeper;
    if (!k || k.room !== currentRoomKey) return false;
    if (!sitHooked) { sitHooked = true; scene.events.on('postupdate', () => updateSitting(scene)); }
    standUp(false);
    playerWalkTo(scene, seat[0], seat[1]);
    if (k.state !== 'walk') return false;
    sitGoing = { seat, room: k.room };
    return true;
}

function startSitting(scene, seat) {
    const k = keeper;
    sitGoing = null;
    k.state = 'idle'; k.timer = 999999; k.onArrive = null; k.job = null;
    k.gx = seat[0]; k.gy = seat[1];
    keeperHold(null);
    const film = k.room === 'cinema';     // popcorn at the cinema (cinema.js)
    const cup = scene.add.text(0, 0, film ? '🍿' : '☕', { fontSize: '12px' }).setOrigin(0.5);
    sitting = { seat, room: k.room, t: 0, sips: 0, cup, sip: 0 };
    if (film) keeperSay(pick(['Comfy seat! 🍿', 'Best seat in the house! 💺']), 100);
    else keeperSay(pick([`Ahh, a nice sit down and a coffee ☕`, 'Coffee break! ☕😊', `This ${seat[3]} is so comfy! ☕`, 'Time for a cuppa ☕']), 130);
}

function standUp(talk) {
    const k = keeper;
    sitGoing = null;
    if (!sitting) return;
    if (sitting.cup) sitting.cup.destroy();
    if (k && sitting.room === 'cinema' && k.sprite.isCropped) k.sprite.setCrop();
    if (k) { k.sprite.setAngle(0); if (talk && k.state === 'idle') keeperSay(pick(['That was lovely! ☕', 'Right, back to it! 💪']), 90); }
    sitting = null;
}

function updateSitting(scene) {
    const k = keeper;
    if (!k) return;
    // On the way: sit when she gets there; cancelled if you send her elsewhere
    if (sitGoing) {
        const [x, y] = sitGoing.seat;
        if (k.room !== sitGoing.room || !k.target || Math.abs(k.target.x - x) > 0.05 || Math.abs(k.target.y - y) > 0.05) { if (k.state === 'walk' || k.room !== sitGoing.room) sitGoing = null; }
        if (sitGoing && k.state !== 'walk' && Math.abs(k.gx - x) < 0.35 && Math.abs(k.gy - y) < 0.35) startSitting(scene, sitGoing.seat);
        else if (sitGoing && k.state !== 'walk') sitGoing = null;
    }
    const S = sitting;
    if (!S) return;
    // Got up: walking, a job, the night, another room…
    if (k.state !== 'idle' || k.room !== S.room || k.asleep || keeperNight() || !k.sprite.visible) { standUp(false); return; }
    S.t++;
    k.timer = 999999;
    if (k.player > 0) k.player = Math.max(k.player, 600);     // she stays seated while you watch
    const p = bunnyScreen(S.seat[0], S.seat[1]), lift = S.seat[2];
    if (S.room === 'cinema' && typeof seatPerson === 'function') seatPerson(k.sprite, S.seat);   // in the seat, legs hidden (cinema.js)
    else k.sprite.setPosition(p.x, p.y - lift + 6).setFrame(KEEPER_FRAMES.crouch).setDepth(100 + S.seat[0] + S.seat[1]);
    const sc = k.sprite.scaleY;
    k.tag.setPosition(p.x, p.y - lift + 6 - KEEPER_H * sc * 0.82 - 2);
    if (k.bubble) k.bubble.setPosition(p.x, p.y - lift - KEEPER_H * sc * 0.82 - 8);
    // Sip every few seconds: the cup goes up to her mouth
    if (S.cup) {
        if (S.t % 200 === 0 && S.sips < 8) { S.sip = 50; S.sips++; if (S.sips === 8) scene.time.delayedCall(900, () => { if (sitting === S) { keeperSay(pick(['All gone! Mmm ☕', 'Best coffee ever ☕😋']), 100); S.cup.setText('🫙').setVisible(false); } }); }
        const up = S.sip > 0 ? Math.sin(Math.min(1, (50 - S.sip) / 12) * Math.PI / 2) : 0;
        if (S.sip > 0) S.sip--;
        const hx = 7 * (k.face || 1);
        S.cup.setPosition(p.x + hx - up * hx * 0.5, p.y - lift + 6 - 30 * sc - up * 14 * sc).setDepth(k.sprite.depth + 0.5);
        if (S.sips < 8 && S.t % 45 === 0 && S.cup.visible) {
            const st = scene.add.text(S.cup.x, S.cup.y - 8, '~', { fontSize: '10px', color: '#ffffff' }).setOrigin(0.5).setDepth(S.cup.depth).setAlpha(0.8);
            scene.tweens.add({ targets: st, y: st.y - 14, alpha: 0, duration: 1100, onComplete: () => st.destroy() });
        }
        if (S.sip === 25) { S.cup.setScale(1); }
    }
}
