// ===========================
// THE CINEMA
// ===========================
// Owner asked: "make a cinema". `ROOMS.cinema` (x0 1470, area 'shop'), door
// in the High Street's back wall (x 651, the front between the clothes shop
// and the park gate, now a red CINEMA front). Foyer on the left: ticket +
// popcorn counter with Sam the usher, film posters. Walk to the counter →
// pick a film (🪙): 🐱 "The Cat Who Could Fly", 🐰 "Bunny Space
// Adventure", 🦖 "Dino Disco"; 🍿 popcorn 2 🪙. Then sit on a red seat (sit.js
// SEATS.cinema): the lights go down, the film plays on the big screen
// (emoji actors + captions, ~30 s), THE END, everyone claps. Others watch too.

const CINEMA_X0 = 1470;
const CINEMA_COUNTER = { x: CINEMA_X0 + 2.2, y: 4.0 };   // in front of the counter (the box ends at y 3.5)
const SCREEN = { t0: CINEMA_X0 + 4.3, t1: CINEMA_X0 + 11.3, z0: 40, z1: 126 };
const FILMS = [
    { key: 'cat', emoji: '🐱', name: 'The Cat Who Could Fly', colour: 0x7ab8e8, scenes: [
        { cap: 'Once upon a time, a little cat dreamed of flying… 🐱', actors: [['🐱', 0.2, 0.25, 0.4, 0.25], ['☁️', 0.7, 0.75, 0.6, 0.7]] },
        { cap: '"Meow! I will touch the clouds!" 🐱', actors: [['🐱', 0.3, 0.25, 0.5, 0.45], ['🪁', 0.8, 0.7, 0.6, 0.8]] },
        { cap: 'With a magic balloon… WHOOSH! 🎈', actors: [['🎈', 0.4, 0.5, 0.5, 0.85], ['🐱', 0.4, 0.3, 0.5, 0.65]] },
        { cap: 'Flying over the town! 🏘️✨', actors: [['🐱', 0.1, 0.7, 0.9, 0.7], ['🏠', 0.3, 0.15, 0.3, 0.15], ['🏠', 0.6, 0.15, 0.6, 0.15], ['⭐', 0.85, 0.85, 0.85, 0.85]] },
        { cap: 'And home in time for tea. 🍵💕', actors: [['🐱', 0.5, 0.6, 0.5, 0.25], ['🍵', 0.65, 0.25, 0.65, 0.25]] }] },
    { key: 'bunny', emoji: '🐰', name: 'Bunny Space Adventure', colour: 0x2a2a5a, scenes: [
        { cap: 'Captain Bunny was ready for space! 🐰🚀', actors: [['🐰', 0.3, 0.25, 0.3, 0.25], ['🚀', 0.6, 0.3, 0.6, 0.3]] },
        { cap: '3… 2… 1… BLAST OFF! 🔥', actors: [['🚀', 0.6, 0.2, 0.6, 0.9]] },
        { cap: 'Past the moon and the stars… 🌙⭐', actors: [['🚀', 0.1, 0.5, 0.9, 0.6], ['🌙', 0.7, 0.8, 0.7, 0.8], ['⭐', 0.3, 0.85, 0.3, 0.85]] },
        { cap: 'A planet made of… CARROTS! 🥕🪐', actors: [['🪐', 0.5, 0.55, 0.5, 0.55], ['🥕', 0.3, 0.3, 0.4, 0.4], ['🐰', 0.65, 0.3, 0.55, 0.3]] },
        { cap: 'Best. Mission. Ever! 🐰💕', actors: [['🐰', 0.5, 0.3, 0.5, 0.45], ['🥕', 0.6, 0.35, 0.6, 0.5]] }] },
    { key: 'dino', emoji: '🦖', name: 'Dino Disco', colour: 0x8a3ad8, scenes: [
        { cap: 'Rex loved to dance, but he was a bit… big 🦖', actors: [['🦖', 0.3, 0.25, 0.35, 0.25], ['🪩', 0.7, 0.85, 0.7, 0.85]] },
        { cap: 'Everyone was dancing at the disco! 🎶', actors: [['💃', 0.3, 0.25, 0.35, 0.3], ['🕺', 0.6, 0.25, 0.55, 0.3], ['🪩', 0.5, 0.85, 0.5, 0.85]] },
        { cap: 'STOMP! STOMP! Oops… 😬', actors: [['🦖', 0.1, 0.25, 0.5, 0.25], ['💥', 0.55, 0.3, 0.55, 0.3]] },
        { cap: 'Then he did the Dino Wiggle! 🦖🎶', actors: [['🦖', 0.45, 0.25, 0.55, 0.3], ['✨', 0.3, 0.6, 0.7, 0.6]] },
        { cap: 'Now everyone does the Dino Wiggle! 🥳', actors: [['🦖', 0.5, 0.25, 0.5, 0.3], ['💃', 0.25, 0.25, 0.3, 0.3], ['🕺', 0.75, 0.25, 0.7, 0.3]] }] },
    // Owner asked for a witch-school cartoon: an original one (own story and characters, not a real show)
    { key: 'witch', emoji: '🧙‍♀️', name: 'Pip and the Moonbeam Academy', colour: 0x3a2a6a, scenes: [
        { cap: 'Pip had one dream: to go to Moonbeam Academy! 🏰🌙', actors: [['🧙‍♀️', 0.2, 0.25, 0.35, 0.25], ['🏰', 0.7, 0.4, 0.7, 0.4], ['🌙', 0.88, 0.85, 0.88, 0.85]] },
        { cap: 'But on her first day… her broom would NOT fly! 🧹😣', actors: [['🧙‍♀️', 0.4, 0.25, 0.45, 0.3], ['🧹', 0.55, 0.2, 0.6, 0.15], ['💨', 0.7, 0.25, 0.75, 0.3]] },
        { cap: 'The other witches laughed. "Hee hee!" 😆', actors: [['🧙', 0.25, 0.3, 0.25, 0.35], ['🧙‍♀️', 0.75, 0.3, 0.75, 0.35], ['😢', 0.5, 0.25, 0.5, 0.25]] },
        { cap: 'Pip practised all night… "Believe, believe!" ✨', actors: [['🧙‍♀️', 0.3, 0.25, 0.5, 0.45], ['⭐', 0.2, 0.8, 0.2, 0.8], ['✨', 0.45, 0.6, 0.65, 0.75], ['🌙', 0.8, 0.85, 0.8, 0.85]] },
        { cap: 'WHOOSH! She flew over the whole academy! 🧹🌟', actors: [['🧙‍♀️', 0.05, 0.5, 0.95, 0.8], ['🏰', 0.5, 0.2, 0.5, 0.2], ['🌟', 0.8, 0.9, 0.8, 0.9]] },
        { cap: 'Never give up on your magic! 💜✨', actors: [['🧙‍♀️', 0.5, 0.35, 0.5, 0.45], ['💜', 0.3, 0.6, 0.3, 0.7], ['✨', 0.7, 0.6, 0.7, 0.7]] }] },
    // Owner asked for more films (all original stories)
    { key: 'pup', emoji: '🐶', name: 'Super Pup Saves the Day', colour: 0x4a8ad8, scenes: [
        { cap: 'Biscuit was a little puppy with a big red cape 🐶🦸', actors: [['🐶', 0.3, 0.25, 0.4, 0.25], ['🏙️', 0.75, 0.3, 0.75, 0.3]] },
        { cap: 'Oh no! A kitten is stuck up a tree! 🌳🐱', actors: [['🌳', 0.65, 0.35, 0.65, 0.35], ['🐱', 0.65, 0.65, 0.65, 0.7], ['😱', 0.3, 0.3, 0.3, 0.3]] },
        { cap: 'Super Pup to the rescue! WOOF! 💨', actors: [['🐶', 0.05, 0.3, 0.55, 0.65], ['💨', 0.0, 0.3, 0.4, 0.6]] },
        { cap: 'He carried the kitten safely down 🐶🐱', actors: [['🐶', 0.6, 0.6, 0.45, 0.25], ['🐱', 0.65, 0.65, 0.5, 0.3]] },
        { cap: 'Everyone cheered! Good boy, Biscuit! 🏅', actors: [['🐶', 0.5, 0.3, 0.5, 0.35], ['🏅', 0.5, 0.55, 0.5, 0.6], ['🎉', 0.2, 0.7, 0.25, 0.8], ['🎉', 0.8, 0.7, 0.75, 0.8]] }] },
    { key: 'fish', emoji: '🐠', name: 'Bubbles Under the Sea', colour: 0x2a8ab8, scenes: [
        { cap: 'Bubbles was the smallest fish in the reef 🐠🪸', actors: [['🐠', 0.2, 0.4, 0.4, 0.45], ['🪸', 0.75, 0.15, 0.75, 0.15], ['🫧', 0.3, 0.6, 0.3, 0.9]] },
        { cap: 'One day she swam too far… "Hello? 😟"', actors: [['🐠', 0.3, 0.5, 0.8, 0.5], ['🫧', 0.5, 0.5, 0.5, 0.9]] },
        { cap: 'A big friendly whale said "Hop on!" 🐋', actors: [['🐋', 0.2, 0.35, 0.45, 0.35], ['🐠', 0.7, 0.5, 0.55, 0.55]] },
        { cap: 'They raced past turtles and jellyfish! 🐢🪼', actors: [['🐋', 0.1, 0.4, 0.8, 0.45], ['🐢', 0.8, 0.2, 0.6, 0.2], ['🪼', 0.4, 0.8, 0.4, 0.7]] },
        { cap: 'Home again, with a brand new friend! 💙', actors: [['🐠', 0.4, 0.45, 0.45, 0.5], ['🐋', 0.7, 0.35, 0.7, 0.4], ['💙', 0.55, 0.75, 0.55, 0.85]] }] },
    { key: 'unicorn', emoji: '🦄', name: 'The Rainbow Unicorn Race', colour: 0xe87ab8, scenes: [
        { cap: 'Every year the unicorns had a rainbow race! 🦄🌈', actors: [['🦄', 0.2, 0.25, 0.25, 0.25], ['🌈', 0.65, 0.6, 0.65, 0.6]] },
        { cap: 'Sparkle was the slowest… but the kindest 💖', actors: [['🦄', 0.15, 0.25, 0.3, 0.25], ['🐎', 0.4, 0.25, 0.85, 0.25]] },
        { cap: 'She stopped to help a little bird 🐦', actors: [['🦄', 0.4, 0.25, 0.4, 0.25], ['🐦', 0.5, 0.45, 0.55, 0.7]] },
        { cap: 'The bird gave her magic wings! ✨🪽', actors: [['🦄', 0.3, 0.3, 0.8, 0.7], ['✨', 0.2, 0.35, 0.7, 0.75]] },
        { cap: 'She flew over the finish line! 🏆🌈', actors: [['🦄', 0.4, 0.5, 0.5, 0.35], ['🏆', 0.7, 0.3, 0.7, 0.3], ['🌈', 0.5, 0.8, 0.5, 0.8]] }] },
    { key: 'robot', emoji: '🤖', name: 'Robo-Kitty', colour: 0x5a6a7a, scenes: [
        { cap: 'In a busy lab, Professor Sprocket built a robot cat 🤖🔧', actors: [['🧑‍🔬', 0.3, 0.25, 0.3, 0.25], ['🔧', 0.45, 0.4, 0.5, 0.45], ['🤖', 0.7, 0.25, 0.7, 0.25]] },
        { cap: '"Beep boop… MEOW?" 🤖🐱', actors: [['🤖', 0.5, 0.25, 0.5, 0.35], ['❓', 0.6, 0.6, 0.6, 0.65]] },
        { cap: 'Robo-Kitty tried to chase a mouse… CRASH! 🐭💥', actors: [['🐭', 0.3, 0.2, 0.9, 0.2], ['🤖', 0.1, 0.25, 0.7, 0.25], ['💥', 0.85, 0.35, 0.85, 0.35]] },
        { cap: 'But the mouse said: "Let\'s be friends!" 🐭💕', actors: [['🐭', 0.45, 0.2, 0.45, 0.25], ['🤖', 0.6, 0.25, 0.6, 0.3], ['💕', 0.52, 0.55, 0.52, 0.65]] },
        { cap: 'Best friends forever! Beep beep! 🤖🐭✨', actors: [['🤖', 0.4, 0.3, 0.45, 0.35], ['🐭', 0.6, 0.25, 0.55, 0.3], ['✨', 0.5, 0.7, 0.5, 0.8]] }] }
];
// The popcorn machine (owner asked): a red cart with a glass box of popping corn in the foyer
const POPCORN_MACHINE = { x: CINEMA_X0 + 1.4, y: 9.2 };
const POPCORN_SPOT = { x: CINEMA_X0 + 2.6, y: 9.2 };
const TICKET_PRICE = 5;   // owner asked: a ticket costs 5 coins
let cinema = null;    // { ticket, film, objs, people, panel, at }

function createCinema(scene) {
    const R = ROOMS.cinema, X = R.x0, P = (x, y) => bunnyScreen(x, y);
    cinema = { scene, ticket: null, film: null, people: [], panel: null, at: false };
    const w = scene.add.graphics().setDepth(10.5);
    // The big screen with red curtains and a gold frame
    wallQuad(w, R, 'back', SCREEN.t0 - 0.5, SCREEN.t1 + 0.5, SCREEN.z0 - 6, SCREEN.z1 + 8, 0x5a1a2a);
    wallQuad(w, R, 'back', SCREEN.t0 - 0.12, SCREEN.t1 + 0.12, SCREEN.z0 - 3, SCREEN.z1 + 3, 0xd8b048);
    wallQuad(w, R, 'back', SCREEN.t0, SCREEN.t1, SCREEN.z0, SCREEN.z1, 0xeceae4);
    for (let i = 0; i < 6; i++) {
        wallQuad(w, R, 'back', SCREEN.t0 - 0.9 + i * 0.15, SCREEN.t0 - 0.78 + i * 0.15, 0, SCREEN.z1 + 14, i % 2 ? 0xa8243a : 0xc8344a);
        wallQuad(w, R, 'back', SCREEN.t1 + 0.18 + i * 0.15, SCREEN.t1 + 0.3 + i * 0.15, 0, SCREEN.z1 + 14, i % 2 ? 0xa8243a : 0xc8344a);
    }
    cinema.screenG = scene.add.graphics().setDepth(1406);
    // Foyer: posters on the left wall, the counter with popcorn
    FILMS.slice(0, 4).forEach((f, i) => {      // posters (room for 4)
        const a = wallPt(R, 'left', 2 + i * 2.6, 90);
        wallQuad(w, R, 'left', 1.4 + i * 2.6, 2.6 + i * 2.6, 30, 100, f.colour);
        wallQuad(w, R, 'left', 1.45 + i * 2.6, 2.55 + i * 2.6, 32, 40, 0xf2c83a);
        scene.add.text(a.x, a.y + 26, f.emoji, { fontSize: '24px' }).setOrigin(0.5).setDepth(10.7);
    });
    const g = scene.add.graphics().setDepth(50 + X + 2.2 + 2.2);
    drawIsoBox(g, X + 2.2, 2.2, 0.55, 1.3, 20, { top: 0xd8443a, left: 0xa8243a, right: 0x98142a });
    drawIsoBox(g, X + 2.2, 1.4, 0.3, 0.3, 36, { top: 0xf2e27a, left: 0xd8c050, right: 0xc8b040 }, 20);
    // A big clickable sign over the counter (owner couldn't buy a ticket): she walks there and the panel opens
    const tp = P(CINEMA_COUNTER.x, CINEMA_COUNTER.y);
    cinema.tag = scene.add.text(tp.x, tp.y - 70, '🎟️ Buy a ticket', { fontSize: '13px', color: '#ffffff', backgroundColor: '#a8243a', padding: { x: 6, y: 3 }, fontStyle: 'bold' }).setOrigin(0.5, 1).setDepth(1439).setInteractive({ useHandCursor: true });
    cinema.tag.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); goToCounter(scene); });
    scene.tweens.add({ targets: cinema.tag, y: cinema.tag.y - 5, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    g.setInteractive(new Phaser.Geom.Rectangle(tp.x - 50, tp.y - 90, 100, 90), Phaser.Geom.Rectangle.Contains);
    g.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); goToCounter(scene); });
    const pc = P(X + 2.2, 1.4); scene.add.text(pc.x, pc.y - 62, '🍿', { fontSize: '16px' }).setOrigin(0.5, 1).setDepth(51 + X + 4);
    const sign = wallPt(R, 'back', X + 2.5, 108);
    scene.add.text(sign.x, sign.y, '🎟️ TICKETS · 🍿 POPCORN', { fontSize: '10px', color: '#f2d878', backgroundColor: '#3a1a2a', padding: { x: 4, y: 2 }, fontStyle: 'bold' }).setOrigin(0.5).setDepth(10.7);
    for (const y of [4.6, 6.4, 8.2, 10]) { const a = P(X + 3.9, y); g.fillStyle(0xd8b048, 1); g.fillRect(a.x - 2, a.y - 24, 4, 24); g.fillCircle(a.x, a.y - 25, 3); }   // rope posts
    // Rows of red seats facing the screen
    SEATS.cinema = [];
    const fans = [[X + 7.2, 6], [X + 9.4, 6], [X + 8.3, 9.2], [X + 10.5, 7.6], [X + 6.1, 4.4]];
    for (const y of [4.4, 6, 7.6, 9.2, 10.8]) for (let x = X + 5; x < X + 11.6; x += 1.1) {
        const s = scene.add.graphics().setDepth(50 + x + y);
        drawIsoBox(s, x, y, 0.36, 0.3, 9, { top: 0xc8344a, left: 0xa8243a, right: 0x98142a });
        drawIsoBox(s, x, y + 0.28, 0.36, 0.06, 24, { top: 0xc8344a, left: 0xb82c42, right: 0xa8243a });
        if (!fans.some(([fx, fy]) => Math.abs(fx - x) < 0.1 && fy === y)) SEATS.cinema.push([x, y, 9, 'cinema seat']);   // film fans sit on the others
    }
    // Lights down: a dark layer over the room while the film plays
    const c0 = P(X - 1, -1), c1 = P(X + R.w + 1, -1), c2 = P(X + R.w + 1, R.h + 1), c3 = P(X - 1, R.h + 1);
    cinema.dark = scene.add.graphics().setDepth(1400);
    cinema.dark.fillStyle(0x0a0614, 1); cinema.dark.fillPoints([{ x: c0.x, y: c0.y - 400 }, { x: c1.x, y: c1.y - 400 }, c2, c3], true);
    cinema.dark.setAlpha(0).setVisible(false);
    // The popcorn machine: cart, wheels, glass box with a pile of popcorn, red roof, sign
    const M = POPCORN_MACHINE, mg = scene.add.graphics().setDepth(50 + M.x + M.y);
    drawIsoBox(mg, M.x, M.y, 0.42, 0.42, 26, { top: 0xd8443a, left: 0xb8243a, right: 0xa8142a });
    for (const [dx, dy] of [[-0.35, 0.42], [0.42, -0.35]]) { const w = P(M.x + dx, M.y + dy); mg.fillStyle(0x2e2b27, 1); mg.fillCircle(w.x, w.y - 2, 4); mg.fillStyle(0xd8b048, 1); mg.fillCircle(w.x, w.y - 2, 1.5); }
    drawIsoBox(mg, M.x, M.y, 0.38, 0.38, 34, { top: 0xbfe0f4, left: 0x9ad0ee, right: 0x8ac4e8 }, 26);
    const mc = P(M.x, M.y);
    mg.fillStyle(0xf8e8a0, 1);
    for (let i = 0; i < 16; i++) mg.fillCircle(mc.x - 14 + (i * 7) % 28, mc.y - 30 - Math.floor(i / 4) * 3 - (i % 3), 3.2);    // pile of popcorn
    mg.fillStyle(0xffffff, 0.35); mg.fillRect(mc.x - 16, mc.y - 56, 4, 22);    // glass shine
    drawIsoBox(mg, M.x, M.y, 0.46, 0.46, 8, { top: 0xd8443a, left: 0xc8344a, right: 0xb8243a }, 60);
    mg.fillStyle(0xf2c83a, 1); mg.fillCircle(mc.x, mc.y - 74, 4);
    cinema.kernels = scene.add.graphics().setDepth(50.2 + M.x + M.y);
    cinema.machineTag = scene.add.text(mc.x, mc.y - 82, '🍿 Popcorn machine', { fontSize: '11px', color: '#2e2b27', backgroundColor: '#f2e27a', padding: { x: 5, y: 2 }, fontStyle: 'bold' }).setOrigin(0.5, 1).setDepth(1439).setInteractive({ useHandCursor: true });
    cinema.machineTag.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); goToPopcorn(scene); });
    mg.setInteractive(new Phaser.Geom.Rectangle(mc.x - 22, mc.y - 80, 44, 80), Phaser.Geom.Rectangle.Contains);
    mg.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); goToPopcorn(scene); });
    // People: the usher and some film fans
    cinema.usher = new TownPerson(scene, 'cinema', [{ x: X + 2.2, y: 1.0, wait: 99999 }, { x: X + 2.2, y: 1.01 }], { speed: 0.001, lines: ['Tickets for the film? 🎟️', 'Popcorn, salty or sweet? 🍿', 'Enjoy the film! 🎬'] });
    cinema.people.push(cinema.usher);
    for (const [x, y] of fans) {
        const p = new TownPerson(scene, 'cinema', [{ x, y, wait: 99999 }, { x, y: y + 0.01 }], { speed: 0.001, lines: ['🍿 *munch munch*', 'Shhh! The film is starting! 🤫', 'I love this one! 😍', '*giggles* 😂'] });
        p.face = 1; p.seat = [x, y]; cinema.people.push(p);
    }
}

// Sitting in a cinema seat (owner asked "make people sit down"): only the top
// half shows above the seat, the legs are hidden in it
function seatPerson(sprite, seat) {
    const s = bunnyScreen(seat[0], seat[1]), h = sprite.frame.height;
    sprite.setFrame(KEEPER_FRAMES.stand).setCrop(0, 0, sprite.frame.width, h * 0.6);
    sprite.setPosition(s.x, s.y - 12 + h * 0.4 * sprite.scaleY).setDepth(100 + seat[0] + seat[1] + 0.3);
}
function goToPopcorn(scene) {
    const k = keeper;
    if (!k || k.room !== 'cinema' || currentRoomKey !== 'cinema' || cinema.popping) return;
    if (typeof standUp === 'function') standUp(false);
    k.player = Math.max(k.player || 0, 3600);
    cinema.wantPop = true;
    if (Math.abs(k.gx - POPCORN_SPOT.x) < 0.8 && Math.abs(k.gy - POPCORN_SPOT.y) < 0.8) return;
    playerWalkTo(scene, POPCORN_SPOT.x, POPCORN_SPOT.y);
}
function buyPopcorn(scene) {
    itemCard(scene, { emoji: '🍿', name: 'Fresh popcorn', price: 2, about: 'Hot and fresh from the machine! Pop pop pop! Salty and sweet 😋' }, () => {
        const k = keeper;
        cinema.popping = 150;                  // the machine pops for a bit, then she gets her bag
        k.state = 'idle'; k.timer = 400; k.face = -1;
        keeperSay('Ooh, listen to it pop! 🍿', 110);
    }, { colour: 0xfff4c0 });
}
function goToCounter(scene) {
    const k = keeper;
    if (!k || k.room !== 'cinema' || currentRoomKey !== 'cinema') return;
    if (typeof standUp === 'function') standUp(false);
    k.player = Math.max(k.player || 0, 3600);
    if (Math.abs(k.gx - CINEMA_COUNTER.x) < 1 && Math.abs(k.gy - CINEMA_COUNTER.y) < 1) { openCinemaPanel(scene); return; }
    cinema.want = true;
    playerWalkTo(scene, CINEMA_COUNTER.x, CINEMA_COUNTER.y);
}
function openCinemaPanel(scene) {
    if (cinema.panel) return;
    const objs = [], add = (o, d = 1952) => { objs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    add(scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.4).setInteractive(), 1950);
    add(scene.add.rectangle(400, 300, 540, 340, 0x2a1a2e).setStrokeStyle(4, 0xd8b048), 1951);
    add(scene.add.text(400, 160, '🎬 What would you like to watch?', { fontSize: '19px', color: '#f2d878', fontStyle: 'bold' }).setOrigin(0.5));
    add(scene.add.text(400, 186, `🎟️ Every film: ${TICKET_PRICE} 🪙   ·   You have 🪙 ${coins}`, { fontSize: '12px', color: '#d8c8e8' }).setOrigin(0.5));
    const close = () => { objs.forEach(o => o.destroy()); cinema.panel = null; };
    FILMS.forEach((f, i) => {
        const x = 262 + (i % 2) * 276, y = 222 + Math.floor(i / 2) * 44;     // two columns
        const b = add(scene.add.text(x, y, `${f.emoji} ${f.name}`, { fontSize: '12px', color: '#ffffff', backgroundColor: '#' + f.colour.toString(16).padStart(6, '0'), padding: { x: 6, y: 9 }, fixedWidth: 262, align: 'center', fontStyle: 'bold' }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
        b.on('pointerdown', (p, lx, ly, e) => {
            if (e) e.stopPropagation();
            if (cinema.ticket) { close(); keeperSay('I already have a ticket! Now find a seat 💺', 130); return; }
            if (coins < TICKET_PRICE) { close(); keeperSay(`I need ${TICKET_PRICE} coins for a ticket 😕`, 120); return; }
            addCoins(scene, -TICKET_PRICE, keeper.sprite.x, keeper.sprite.y - 80);
            cinema.ticket = f.key; close();
            townSay(cinema.usher, `One ticket for "${f.name}"! Sit on any red seat 💺🎬`);
            keeperSay('Yay, film time! 🎬', 110);
        });
    });
    const pop = add(scene.add.text(310, 410, '🍿 Popcorn · 2 🪙', { fontSize: '15px', color: '#2e2b27', backgroundColor: '#f2e27a', padding: { x: 12, y: 7 }, fontStyle: 'bold' }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    pop.on('pointerdown', (p, lx, ly, e) => {
        if (e) e.stopPropagation();
        close(); goToPopcorn(scene);         // made fresh at the popcorn machine
    });
    const x = add(scene.add.text(500, 410, '✖ No thanks', { fontSize: '15px', color: '#ffffff', backgroundColor: '#6a5a7a', padding: { x: 12, y: 7 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    x.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); close(); });
    cinema.panel = objs;
}

function updateCinema(scene) {
    const C = cinema;
    if (!C) return;
    const on = currentRoomKey === 'cinema';
    if (C.tag) C.tag.setVisible(on && !C.film);
    if (C.machineTag) C.machineTag.setVisible(on && !C.film);
    C.people.forEach(p => { p.sprite.setVisible(on); if (p.bubble) p.bubble.setVisible(on); if (on) { p.update(); if (p.seat) seatPerson(p.sprite, p.seat); } });
    if (C.panel && (!on || roomTransitioning)) { C.panel.forEach(o => o.destroy()); C.panel = null; }
    const k = keeper;
    if (C.film && (!on || !k || k.room !== 'cinema' || !sitting || sitting.room !== 'cinema')) stopFilm(scene, true);
    // Popping kernels in the glass box (faster while it makes yours)
    if (on && C.kernels) {
        const g = C.kernels, c = bunnyScreen(POPCORN_MACHINE.x, POPCORN_MACHINE.y), t = scene.time.now / 90, n = C.popping ? 10 : 3;
        g.clear(); g.fillStyle(0xfff8d8, 1);
        for (let i = 0; i < n; i++) { const ph = (t * (C.popping ? 1.6 : 0.6) + i * 1.7) % 6; g.fillCircle(c.x - 12 + (i * 9) % 24, c.y - 38 - Math.abs(Math.sin(ph)) * 18, 2.4); }
    }
    if (C.popping) {
        C.popping--;
        if (C.popping % 12 === 0 && on && CatSounds.thump) CatSounds.thump(0.15);
        if (C.popping === 0 && k) { keeperHold({ emoji: '🍿', keep: true }); C.popcorn = true; keeperSay('Mmm, fresh popcorn! 🍿😋', 110); }
    }
    if (!on || !k || k.room !== 'cinema') return;
    if (C.wantPop && k.state !== 'walk') {
        C.wantPop = false;
        if (Math.abs(k.gx - POPCORN_SPOT.x) < 0.8 && Math.abs(k.gy - POPCORN_SPOT.y) < 0.8) buyPopcorn(scene);
    }
    // At the counter: the ticket panel (once per visit to it)
    const at = k.state !== 'walk' && Math.abs(k.gx - CINEMA_COUNTER.x) < 1 && Math.abs(k.gy - CINEMA_COUNTER.y) < 1;
    if (at && (!C.at || C.want) && !C.panel) { C.want = false; openCinemaPanel(scene); }
    else if (C.want && k.state !== 'walk' && !at) C.want = false;     // she couldn't get there / went elsewhere
    C.at = at;
    // Sitting down with a ticket: the film starts
    if (!C.film && sitting && sitting.room === 'cinema') {
        if (C.ticket) startFilm(scene, FILMS.find(f => f.key === C.ticket));
        else if (!C.nagged) { C.nagged = true; keeperSay('I need a ticket first! 🎟️ (the counter by the door)', 150); }
    }
    if (!sitting) C.nagged = false;
    if (C.film) runFilm(scene);
}

function startFilm(scene, f) {
    const C = cinema;
    C.ticket = null;
    C.film = { f, t: 0, objs: [], scene: -1 };
    C.dark.setVisible(true);
    scene.tweens.add({ targets: C.dark, alpha: 0.72, duration: 1500 });
    keeperSay('Shhh… it\'s starting! 🤫🍿', 120);
    // Owner asked: the person playing can see the film → it fills your screen
    const F = C.film, ui = (o, d) => { F.big.push(o.setScrollFactor(0).setDepth(d)); return o; };
    F.big = [];
    ui(scene.add.rectangle(400, 300, 800, 600, 0x0a0614, 0.94).setInteractive(), 1955);
    ui(scene.add.rectangle(400, 290, 636, 336, 0xd8b048), 1956);
    F.screen = ui(scene.add.rectangle(400, 290, 620, 320, f.colour), 1957);
    F.floor = ui(scene.add.rectangle(400, 410, 620, 80, 0xffffff, 0.12), 1958);
    for (const x of [96, 704]) ui(scene.add.rectangle(x, 290, 26, 350, 0xa8243a), 1958);   // curtains
    for (let i = 0; i < 9; i++) ui(scene.add.ellipse(130 + i * 68 + (i % 2) * 10, 560 - (i % 2) * 6, 46, 54, 0x1a1024), 1959);   // heads in front of you
    ui(scene.add.text(400, 474, '🍿', { fontSize: '18px' }).setOrigin(0.5), 1960);
    const leave = ui(scene.add.text(720, 30, '🚪 Leave the film', { fontSize: '14px', color: '#ffffff', backgroundColor: '#6a5a7a', padding: { x: 10, y: 6 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }), 1961);
    leave.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); standUp(true); });
    C.people.forEach((p, i) => { if (i > 0) scene.time.delayedCall(800 + i * 300, () => townSay(p, pick(['🤫', '🍿', '*whispers* Here we go!']))); });
}
function stopFilm(scene, early) {
    const C = cinema, F = C.film;
    if (!F) return;
    F.objs.forEach(o => o.destroy());
    (F.big || []).forEach(o => o.destroy());
    C.screenG.clear();
    scene.tweens.add({ targets: C.dark, alpha: 0, duration: 1200, onComplete: () => C.dark.setVisible(false) });
    C.film = null;
    if (early) return;
    C.people.forEach((p, i) => { if (i > 0) townSay(p, pick(['👏👏👏', 'Bravo! 👏', 'Best film ever! 🤩', 'Again! Again! 😆'])); });
    keeperSay(pick([`I loved "${F.f.name}"! 🎬✨`, 'That was brilliant! 👏🍿', 'What a great film! 🤩']), 150);
    if (keeper.food && keeper.food.emoji === '🍿') keeperHold(null);
}
function runFilm(scene) {
    const C = cinema, F = C.film, R = ROOMS.cinema, f = F.f;
    F.t++;
    const per = 330, i = Math.floor(F.t / per), u = (F.t % per) / per;
    const W = (fx, fy) => wallPt(R, 'back', SCREEN.t0 + fx * (SCREEN.t1 - SCREEN.t0), SCREEN.z0 + fy * (SCREEN.z1 - SCREEN.z0));
    const S = (fx, fy) => ({ x: 90 + fx * 620, y: 450 - fy * 320 });    // on the big screen view (UI)
    const big = (o, d = 1960) => o.setScrollFactor(0).setDepth(d);
    // The screen glows with the film's colours
    const g = C.screenG; g.clear();
    const a = W(0, 0), b = W(1, 0), c = W(1, 1), d = W(0, 1);
    g.fillStyle(f.colour, 1); g.fillPoints([a, b, c, d], true);
    g.fillStyle(0xffffff, 0.12); g.fillPoints([W(0, 0.75), W(1, 0.75), c, d], true);
    if (F.t === 1 || i !== F.scene) {
        F.objs.forEach(o => o.destroy()); F.objs = [];
        F.scene = i;
        if (i >= f.scenes.length) {
            if (i === f.scenes.length) { const m = S(0.5, 0.5); F.objs.push(big(scene.add.text(m.x, m.y, '⭐ THE END ⭐', { fontSize: '44px', color: '#ffffff', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 6 }).setOrigin(0.5))); }
            else { stopFilm(scene, false); return; }
        } else {
            if (i === 0) { const m = S(0.5, 0.92); F.objs.push(big(scene.add.text(m.x, m.y, `${f.emoji} ${f.name}`, { fontSize: '24px', color: '#ffffff', fontStyle: 'bold', stroke: '#2e2b27', strokeThickness: 5 }).setOrigin(0.5))); }
            const sc = f.scenes[i];
            F.actors = sc.actors.map(([e]) => { const o = big(scene.add.text(0, 0, e, { fontSize: '64px' }).setOrigin(0.5)); F.objs.push(o); return o; });
            const cap = S(0.5, 0.08);
            F.objs.push(big(scene.add.text(cap.x, cap.y, sc.cap, { fontSize: '19px', color: '#ffffff', backgroundColor: '#000000bb', padding: { x: 10, y: 5 }, wordWrap: { width: 560 }, align: 'center' }).setOrigin(0.5, 1), 1961));
        }
    }
    if (i < f.scenes.length && F.actors) f.scenes[i].actors.forEach(([e, x0, y0, x1, y1], j) => {
        const p = S(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u);
        F.actors[j].setPosition(p.x, p.y + Math.sin((F.t + j * 20) / 8) * 6).setAngle(Math.sin((F.t + j * 30) / 14) * 8);
    });
}
