// ===========================
// 📺 THE SAME SCREEN AS THE HOST
// ===========================
// Owner: "make it so that you see the same screen as the other person hosting
// the game". A guest goes where the host goes: the same room, the same camera,
// the same ship, and Hide-n-Blend starts for both. They still walk about by
// themselves on that screen; doors, buckets and the portal are for the host.
// The 📺 button (guests only, store 'sameScreen', on at first) turns it off.

let sameBlend = false, sameNo = false;     // you left the host's Hide-n-Blend: don't pull you in again
let sameOn = store.get('sameScreen', true), sameBtn = null;

function sameHost() {                       // the host's kitten, when you follow it
    if (!sameOn || !isGuest() || !online.on) return null;
    return online.others.get(online.hostId) || null;
}
function createSame(scene) {
    const label = () => sameOn ? '📺 Same screen: On' : '📺 Same screen: Off';
    sameBtn = scene.add.text(14, 204, label(), { fontSize: '14px', color: '#fff', backgroundColor: '#2f7fd0dd', padding: { x: 8, y: 7 } }).setScrollFactor(0).setDepth(1500).setInteractive({ useHandCursor: true }).setVisible(false);
    sameBtn.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); if (frozen()) return; Sounds.click(); setSame(!sameOn); });
    sameBtn.show = () => sameBtn.setText(label());
}
function setSame(on) { sameOn = on; store.set('sameScreen', on); sameBtn.show(); }

// Only the host opens doors then. Says so now and then.
function sameStops(scene) {
    const h = sameHost();
    if (!h) return false;
    if (scene.time.now - blockedAt > 4000 && player.idle < AUTOPILOT_AFTER) { blockedAt = scene.time.now; say(player, `I stay with ${h.name}!`, 2200); }
    return true;
}

// Every frame, before the world moves (game.js)
function updateSame(scene) {
    sameBtn.setVisible(isGuest() && online.on && !photoing);
    const h = sameHost(), leads = !!h && !!h.blend && h.blend.lead === h.id;
    if (!leads) sameNo = false; else if (sameBlend && !blend) sameNo = true;
    sameBlend = !!blend;
    if (!h || titleOpen || gamePaused || cutscene || eaten || gobbled) return;
    if (!blend && leads && !sameNo) { if (!menuOpen) startBlend(scene, h.id); return; }
    if (blend) return;
    if (!menuOpen && h.ship && h.ship.pilot === h.id && !h.ship.go && h.ship.left > 30) { getIn(scene, h); return; }
    if (h.hidden || menuOpen) return;
    const R = ROOMS[h.room];
    if (h.room !== player.room) {
        if (INSIDE.includes(h.room)) goVisiting();
        placeInRoom(h.room, Phaser.Math.Clamp(h.tx - R.x0 - 0.8, 0.6, R.w - 1), Phaser.Math.Clamp(h.ty - R.y0 + 0.5, 0.6, R.h - 1));
        safeT = Math.max(safeT, 150); lookAtRoom(scene, h.room); showGoal(); scene.cameras.main.fadeIn(250);
        return;
    }
    // never off the screen: come back towards the host
    const a = gridToWorld(player.gx, player.gy), b = gridToWorld(h.gx, h.gy);
    if (Math.abs(a.x - b.x) > 370 || a.y - b.y > 250 || b.y - a.y > 270) { player.path = []; player.gx += (h.gx - player.gx) * 0.04; player.gy += (h.gy - player.gy) * 0.04; }
}
