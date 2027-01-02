// ===========================
// 📻 MESSAGES FROM HOME
// ===========================
// From the ideas list ("all"): little space radios with a message from your
// family: they miss you, and give a clue. Only voices: the player is still
// the only kitten in the game. Hear one = +1 ⭐, all of them = +3.
// Saved: hunt.radios.

const RADIO_AT = [['crash', 6, 1.6], ['forest', 2, 5.9], ['beach', 10.7, 5], ['town', 1.3, 7], ['shop', 8.4, 7.6], ['cyber', 3.3, 7.4]];
const RADIO_WHO = [['amy', 1.0], ['kathleen', 0.95], ['alan', 1.0], ['kristin', 1.25], ['norman', 0.95], ['danny', 1.3]];
const RADIO_SAY = {
    earth: ['Mum here! We miss you so much! Look in the bushes, the sand and the boxes!', 'Hello, my little star! Granny here! There is a secret vent in the old fish shop!', 'Dad here! Your dinner is still warm! A kind ghost fish can help you look!',
        'It is your big sister! If you take old chips, run! And find some ketchup!', 'Grandpa here! Dress up as a robot, and the munchers will not see you. But do not sneeze!', 'It is your little brother! The king of the munchers is always hungry! Come home and play!'],
    candy: ['Mum here! We miss you! Jelly beans get out of breath. Catch them then!', 'Granny here, my little star! Do not eat the whole planet, dear!', 'Dad here! Chase them into a corner! Your dinner is still warm!', 'It is your big sister! Bring me some chocolate sand, please!'],
    ice: ['Mum here! We miss you! Wrap up warm! Is there a fire in town?', 'Granny here, my little star! Fire goes out fast, so run!', 'Dad here! Two penguins are close together. Save them in one go!', 'It is your big sister! Build a snow kitten for me!'],
    lava: ['Mum here! We miss you! Be careful, it is hot!', 'Granny here, my little star! When you see a red shadow, run away from it!', 'Dad here! Do not take too many babies at once!', 'It is your big sister! Can I have a dragon? Please?'],
    sea: ['Mum here! We miss you! Did you take your swimming towel?', 'Granny here, my little star! Listen to the whole song first, then sing!', 'Dad here! Say the colours out loud. It helps!', 'It is your big sister! I can hear you singing from here!'],
    moon: ['Mum here! We miss you! We can see the Moon from our window!', 'Granny here, my little star! What is that light in the big crater?', 'Dad here! Run first, then jump. You fly much further!', 'It is your big sister! I knew the Moon was made of cheese!']
};
const radios = [];

function createRadios(scene) {
    RADIO_SAY[planetKey].forEach((words, i) => {
        const [room, x, y] = RADIO_AT[i], r = cityThing(scene, { room, x, y }, 44, 50, { i, words, name: 'radio' + i, voice: { v: RADIO_WHO[i][0], rate: RADIO_WHO[i][1] }, near: false });
        const g = scene.add.graphics();
        g.fillStyle(0x000000, 0.25).fillEllipse(0, 0, 46, 15);
        g.lineStyle(3, 0xdfe6ec, 1).lineBetween(12, -28, 22, -52).fillStyle(0xff5d7a, 1).fillCircle(22, -53, 4);
        g.fillStyle(0x8a3ffc, 1).fillRoundedRect(-22, -30, 44, 30, 7).fillStyle(0x2a1a50, 1).fillCircle(-9, -15, 9).fillStyle(0x7dffb0, 1).fillRect(5, -24, 13, 6).fillStyle(0xffe066, 1).fillCircle(8, -9, 3).fillCircle(16, -9, 3);
        r.sprite.add(g);
        r.waves = scene.add.text(0, -62, '〰️', { fontSize: '20px' }).setOrigin(0.5);
        r.sprite.add(r.waves);
        r.waves.setVisible(!hunt.radios.includes(i));
        scene.tweens.add({ targets: r.waves, y: -70, alpha: 0.3, yoyo: true, repeat: -1, duration: 500 });
        clickToWalk(r, 50, 56, 0.5, 0.5);
        radios.push(r);
    });
}

function updateRadios(scene) {
    for (const r of radios) {
        updateBubble(r);
        if (r.room !== player.room) { r.near = false; continue; }
        const near = Math.hypot(r.gx - player.gx, r.gy - player.gy) < 1 && player.idle < AUTOPILOT_AFTER && player.z < 20 && !player.up;
        if (near && !r.near) {
            Sounds.beam();
            say(r, r.words, 7000);
            if (!hunt.radios.includes(r.i)) {
                hunt.radios.push(r.i); saveHunt();
                r.waves.setVisible(false);
                const all = hunt.radios.length === radios.length;
                addStars(all ? 4 : 1, r.sprite.x, r.sprite.y - 90);
                if (all) Sounds.cheer();
            }
        }
        r.near = near;
    }
}
