// ===========================
// 📷 PHOTOS (take a picture, send it if you like)
// ===========================
// Owner asked: "make a button that takes photos and you can sometimes (if you
// decide) send it to someone". The 📷 button (bottom right) hides the screen
// buttons for one frame, snaps the game view (renderer.snapshot), flashes
// with a shutter click and shows it as a polaroid with the room and time.
// "📤 Send" lists the phone contacts: the photo goes into that chat
// ("📷 Photo: Cozy Cat Playroom") and they react to what's in it; "Keep"
// just closes it. The last 6 photos are kept (small JPEGs) in
// giveAHomeRehome.photos.

const PHOTO_KEY = 'giveAHomeRehome.photos';
let photoButton = null, photoPanel = null, photoCount = 0;

function createPhotoButton(scene) {
    photoButton = scene.add.text(644, 590, '📷', { fontSize: '26px', backgroundColor: '#2c3e50', padding: { x: 4, y: 2 } })
        .setOrigin(1, 1).setScrollFactor(0).setDepth(1001).setInteractive({ useHandCursor: true });
    photoButton.on('pointerdown', (p, x, y, e) => { if (e) e.stopPropagation(); takePhoto(scene); });
}

function takePhoto(scene) {
    if (photoPanel || roomTransitioning || keeperEditor) return;
    // Hide everything fixed to the screen (buttons, meters, lists) for the shot
    // (alpha, not visible: the update loop keeps switching those back on)
    const ui = scene.children.list.filter(o => o.visible && o.scrollFactorX === 0 && o.alpha > 0).map(o => [o, o.alpha]);
    ui.forEach(([o]) => o.setAlpha(0));
    const room = ROOMS[currentRoomKey], when = `${typeof dateLabel === 'function' ? dateLabel() + ' ' : ''}${formatTime(minuteOfDay())}`;
    shutterSound();
    if (keeper && keeper.sprite.visible && !keeper.asleep) keeperSay(pick(['Say cheese! 📸', '*click* 📷', 'Smile! 😁']), 90);
    scene.game.renderer.snapshot(img => {
        ui.forEach(([o, a]) => { if (o.active) o.setAlpha(a); });
        // White flash (after the shot, so it isn't in the picture)
        const f = scene.add.rectangle(400, 300, 800, 600, 0xffffff, 1).setScrollFactor(0).setDepth(2400);
        scene.tweens.add({ targets: f, alpha: 0, duration: 450, onComplete: () => f.destroy() });
        const show = () => showPhoto(scene, img, room, when);
        if (img.complete) show(); else img.onload = show;
    });
}

function shutterSound() {
    if (CatSounds.muted || !CatSounds.ctx) return;
    try {
        const ctx = CatSounds.ctx, t = ctx.currentTime;
        for (const [d, v] of [[0, 0.25], [0.07, 0.18]]) {
            const len = Math.floor(ctx.sampleRate * 0.03), buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
            for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
            const src = ctx.createBufferSource(), g = ctx.createGain(), hp = ctx.createBiquadFilter();
            hp.type = 'highpass'; hp.frequency.value = 1500;
            src.buffer = buf; g.gain.value = v;
            src.connect(hp).connect(g).connect(CatSounds.master || ctx.destination); src.start(t + d);
        }
    } catch (e) { /* no sound */ }
}

// Keep a small copy (the last 6)
function savePhotoSmall(img, caption) {
    try {
        const c = document.createElement('canvas'); c.width = 320; c.height = 240;
        c.getContext('2d').drawImage(img, 0, 0, 320, 240);
        const list = JSON.parse(localStorage.getItem(PHOTO_KEY) || '[]');
        list.push({ caption, src: c.toDataURL('image/jpeg', 0.7) });
        localStorage.setItem(PHOTO_KEY, JSON.stringify(list.slice(-6)));
    } catch (e) { /* storage full: never mind */ }
}

function showPhoto(scene, img, room, when) {
    const key = 'photo' + (++photoCount);
    scene.textures.addImage(key, img);
    const caption = `${room ? room.title : ''} · ${when}`;
    savePhotoSmall(img, caption);
    photoPanel = { objs: [], key, room, caption };
    const add = (o, d = 1976) => { o.setScrollFactor(0).setDepth(d); photoPanel.objs.push(o); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.45), 1975).setInteractive();
    // A polaroid, slightly tilted, dropping in
    const frame = add(scene.add.container(400, 285, []));
    const bg = scene.add.rectangle(0, 0, 400, 340, 0xfdfbf6).setStrokeStyle(2, 0xd8d0c4);
    const pic = scene.add.image(0, -22, key).setDisplaySize(376, 282);
    const cap = scene.add.text(0, 140, caption, { fontSize: '12px', color: '#5a4a3a', fontStyle: 'italic' }).setOrigin(0.5);
    frame.add([bg, pic, cap]);
    frame.setAngle(-2).setScale(0.6).setAlpha(0);
    scene.tweens.add({ targets: frame, scale: 1, alpha: 1, angle: -1.5, duration: 300, ease: 'Back.easeOut' });
    photoButtons(scene, 'main');
}

function photoButtons(scene, mode) {
    const P = photoPanel;
    (P.btns || []).forEach(o => o.destroy());
    P.btns = [];
    const btn = (x, y, label, colour, fn) => {
        const b = scene.add.text(x, y, label, { fontSize: '13px', color: '#ffffff', backgroundColor: colour, padding: { x: 8, y: 5 } })
            .setOrigin(0.5).setScrollFactor(0).setDepth(1978).setInteractive({ useHandCursor: true });
        b.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); fn(); });
        P.btns.push(b);
        return b;
    };
    if (mode === 'main') {
        btn(330, 480, '📤 Send to…', '#3a7ad8', () => photoButtons(scene, 'send'));
        btn(470, 480, '✔ Keep', '#3a9a6a', () => closePhoto(scene));
    } else {
        const cs = phoneContacts();
        const noPhone = phoneBattery <= 0 || phoneCharging;
        if (noPhone) btn(400, 470, phoneCharging ? '🔌 Your phone is charging by the bed' : '🪫 Your phone is dead', '#8a8a8a', () => photoButtons(scene, 'main'));
        else cs.forEach((c, i) => btn(190 + (i % 4) * 140, 462 + Math.floor(i / 4) * 32, `${c.face} ${c.name.replace(' (best friend)', '').slice(0, 14)}`, '#5a6a8a', () => sendPhoto(scene, c)));
        btn(400, 462 + Math.ceil(Math.max(1, cs.length) / 4) * 32 + 4, '↩ Back', '#8a6a42', () => photoButtons(scene, 'main'));
    }
}

// What they say about it
function photoReaction(contactId, room) {
    const area = room ? (room.key === 'beach' ? 'beach' : areaOf(room.key)) : '';
    const byArea = {
        cats: ['Aww the kitties!! 😻', 'Which one can I have?? 🐱', 'SO CUTE 😭'], bunnies: ['Bunnies!! 🐰💕', 'Look at those ears! 😍'],
        dogs: ['Puppies!! 🐶', 'Good boys and girls! 🐕❤️'], small: ['Tiny hamster hands 😭💕', 'So small!! 🐹'],
        farm: ['Is that a cow?! 🐄😂', 'Farm life! 🌾'], aquarium: ['Pretty fish! 🐠', 'So relaxing 🐟'], reptiles: ['Eek, a snake! 🐍😅', 'Cool frog! 🐸'],
        home: ['Cosy! 🏡', 'Love your place! 💕'], town: ['Nice view! 📸', 'Ooh, where is that?'], centre: ['Busy day? 🐾', 'Love the café! ☕'],
        beach: ['Beach day!! 🏖️😎', 'Is the water warm? 🌊'],
        world: worldTrip ? [`${worldTrip.c[1]}!!! ${worldTrip.c[0]} 😍`, `Bring me back a souvenir from ${worldTrip.c[2]}! 🎁`] : ['Where is that?! 😍'],
        holiday: ['JEALOUS 😍✈️', 'Have the best time!! 🏖️❄️'], shop: ['Buy me something! 😄🛒']
    }[area] || ['Lovely photo! 📸', 'Nice! 😊'];
    const who = { partner: ['Frame it! 😍', 'Love it, babe 💕'], mum: ['Beautiful, darling! ❤️ Sending to the family group'], gran: ['How do I make it bigger? 👵', 'Lovely dear! 💕'], elly: ['Gorgeous! 💗 For the website!'] }[contactId];
    return pick(who && Math.random() < 0.5 ? who : byArea);
}

function sendPhoto(scene, c) {
    const P = photoPanel, room = P.room;
    phoneSend(scene, c, [`📷 Photo: ${P.caption}`, () => photoReaction(c.id, room)]);
    closePhoto(scene);
    const t = scene.add.text(400, 200, `📤 Sent to ${c.name}!`, { fontSize: '13px', color: '#ffffff', backgroundColor: '#3a7ad8', padding: { x: 6, y: 4 } })
        .setOrigin(0.5).setScrollFactor(0).setDepth(1965);
    scene.tweens.add({ targets: t, alpha: 0, delay: 1600, duration: 600, onComplete: () => t.destroy() });
}

function closePhoto(scene) {
    if (!photoPanel) return;
    photoPanel.objs.forEach(o => o.destroy());
    (photoPanel.btns || []).forEach(o => o.destroy());
    const key = photoPanel.key;
    photoPanel = null;
    scene.time.delayedCall(100, () => { if (scene.textures.exists(key)) scene.textures.remove(key); });
}

function updatePhotoButton() {
    if (photoButton) photoButton.setVisible(!keeperEditor);
}
