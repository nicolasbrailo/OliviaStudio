// ===========================
// ✨ WHAT YOU TYPE HAPPENS (Would You Rather)
// ===========================
// Owner: "make it in would you rather whatever you type it actualy happens
// anything". wishOf(text) turns words into an effect: what you are (WORDS has
// the emoji of a few hundred things), have, eat, ride, what falls from the
// sky, and how you look and move (WISHES). A word it doesn't know falls from
// the sky in letters, so something always happens. Everybody on a side gets
// that side's effect (rather.js), and your own stays with you in the game for
// SPELL_TIME afterwards (spell; friends see it: extra.sp).

const SPELL_TIME = 60000;
const WORDS = {};
`cat kitten kitty|🐱 dog puppy|🐶 mouse|🐭 rat|🐀 hamster|🐹 rabbit bunny|🐰 fox|🦊 bear|🐻 panda|🐼 koala|🐨 tiger|🐯 lion|🦁 cow|🐮 pig piggy|🐷 frog toad|🐸 monkey|🐵 gorilla ape|🦍 chicken hen|🐔 chick|🐤 penguin|🐧 bird|🐦 duck|🦆 eagle|🦅 owl|🦉 bat|🦇 wolf|🐺 horse|🐴 pony|🐎 unicorn|🦄 bee|🐝 bug insect caterpillar worm|🐛 butterfly|🦋 snail|🐌 slug|🐌 ladybird ladybug|🐞 ant|🐜 spider|🕷️ scorpion|🦂 turtle tortoise|🐢 snake|🐍 lizard gecko|🦎 dinosaur dino trex|🦖 dragon|🐉 octopus|🐙 squid|🦑 shrimp|🦐 crab|🦀 lobster|🦞 fish|🐠 shark|🦈 whale|🐳 dolphin|🐬 seal|🦭 crocodile alligator croc|🐊 zebra|🦓 elephant|🐘 hippo|🦛 rhino|🦏 camel|🐪 giraffe|🦒 kangaroo|🦘 sheep lamb|🐑 goat|🐐 deer reindeer|🦌 turkey|🦃 peacock|🦚 parrot|🦜 swan|🦢 flamingo|🦩 hedgehog|🦔 otter|🦦 sloth|🦥 skunk|🦨 raccoon|🦝 squirrel|🐿️ animal|🦊
pizza|🍕 burger hamburger|🍔 chip fries|🍟 hotdog sausage|🌭 taco|🌮 spaghetti pasta noodle|🍝 sushi|🍣 egg|🥚 cheese|🧀 bread toast|🍞 pancake|🥞 bacon|🥓 meat steak|🥩 soup|🍲 salad lettuce|🥗 rice|🍚 popcorn|🍿 ice-cream|🍦 cake|🎂 cupcake muffin|🧁 cookie biscuit|🍪 chocolate|🍫 sweet candy sweets|🍬 lollipop lolly|🍭 doughnut donut|🍩 honey|🍯 custard pudding|🍮 pie|🥧 apple|🍎 banana|🍌 orange|🍊 lemon|🍋 lemonade juice|🧃 grape|🍇 strawberry|🍓 cherry|🍒 watermelon melon|🍉 pineapple|🍍 mango|🥭 peach|🍑 kiwi|🥝 coconut|🥥 avocado|🥑 potato|🥔 carrot|🥕 broccoli|🥦 corn|🌽 chilli chili pepper|🌶️ cucumber pickle|🥒 onion|🧅 garlic|🧄 mushroom|🍄 peanut nut|🥜 sprout cabbage|🥬 tomato|🍅 bean beans|🫘 milk|🥛 tea coffee|☕ cola soda drink|🥤 water|💧 slime goo snot bogey|🟢 food|🍱
car|🚗 taxi|🚕 bus|🚌 truck lorry|🚚 tractor|🚜 police|🚓 ambulance|🚑 racecar|🏎️ motorbike motorcycle|🏍️ bike bicycle|🚲 scooter|🛴 skateboard|🛹 train|🚂 plane aeroplane airplane|✈️ helicopter|🚁 rocket|🚀 spaceship ufo|🛸 boat|⛵ ship|🚢 submarine|🤿 balloon|🎈 trampoline|🤸
robot|🤖 alien|👽 ghost|👻 zombie|🧟 vampire|🧛 witch|🧙 wizard magician|🧙 monster muncher|👾 clown|🤡 skeleton|💀 pirate|🏴‍☠️ ninja|🥷 superhero hero|🦸 villain|🦹 king|🤴 queen princess|👸 prince|🤴 fairy|🧚 mermaid|🧜 elf|🧝 genie|🧞 santa|🎅 snowman|⛄ astronaut captain|🧑‍🚀 teacher|🧑‍🏫 doctor dentist|🧑‍⚕️ chef cook|🧑‍🍳 baby|👶 cowboy|🤠 detective spy|🕵️ angel|😇 devil|😈 giant|🗿
crown|👑 hat|🎩 cap|🧢 dress|👗 costume|🥸 pyjama pajama|🛌 shoe trainer|👟 boot|🥾 sock|🧦 glasses sunglasses|😎 bag|👜 ring diamond jewel gem|💎 gold treasure|💰 money cash rich millionaire pound dollar|💵 star|⭐ moon|🌙 sun sunny|🌞 planet|🪐 earth world|🌍 flower|🌸 rose|🌹 tulip|🌷 sunflower|🌻 tree treehouse|🌳 cactus|🌵 leaf|🍃 jungle forest|🌴 island beach|🏝️ mountain|⛰️ volcano lava|🌋 castle|🏰 house home|🏠 school homework|🏫 tent|⛺ rainbow|🌈 cloud|☁️ rain|🌧️ snow snowflake|❄️ ice|🧊 fire flame|🔥 lightning thunder storm|⚡ tornado|🌪️ wave sea ocean|🌊 bubble|🫧
ball football soccer|⚽ basketball|🏀 tennis|🎾 teddy|🧸 doll|🪆 toy|🪀 game videogame|🎮 phone|📱 computer laptop|💻 tv telly television|📺 camera|📷 book|📚 pencil pen|✏️ map|🗺️ key|🔑 door|🚪 bed|🛏️ chair|🪑 sofa|🛋️ bath|🛁 toilet|🚽 soap|🧼 toothbrush|🪥 hair|💇 clock time|⏰ bomb|💣 sword|🗡️ shield|🛡️ magnet|🧲 telescope|🔭 umbrella|☂️ present gift|🎁 party|🎉 firework|🎆 glitter|✨ music song|🎵 guitar|🎸 drum|🥁 piano|🎹 trumpet|🎺 violin|🎻 poo poop|💩 fart|💨 bin rubbish trash|🗑️ bucket|🪣 spoon|🥄 bone|🦴 egg|🥚 brain mind|🧠 eye|👁️ hand arm finger|🖐️ foot feet leg|🦶 wing|🪽 tail|🐾 heart love|💖 tooth teeth|🦷 nose|👃 ear|👂 tongue|👅 friend|🧑‍🤝‍🧑 swimming-pool pool|🏊 machine|⚙️ jelly|🍮 cold|🥶 hot|🥵`
    .trim().split(/\s+(?=\S)/).join(' ').replace(/([^\s|]+(?: [^\s|]+)*)\|(\S+)/g, (m, names, e) => { names.split(' ').forEach(n => { if (!WORDS[n]) WORDS[n] = e; }); return ''; });
const INKWORDS = { red: 0xff5a5a, orange: 0xff9a3d, yellow: 0xffe14a, green: 0x6fe06a, blue: 0x5a9cff, purple: 0xb56cff, violet: 0xb56cff, pink: 0xff8fd0, black: 0x444450, white: 0xffffff, brown: 0xa9744a, grey: 0x9a9aa8, gray: 0x9a9aa8, gold: 0xffc93a, golden: 0xffc93a, silver: 0xc8d0dc };
// words -> how you look and move
const WISHES = [
    [/\b(tiny|small|little|mini|short|shrink|micro\w*|teeny)\b/, { size: 0.45 }], [/\b(big|giant|huge|massive|enormous|tall|grow|gigantic|fat)\b/, { size: 1.9 }],
    [/\b(fly|flying|flies|float\w*|wings?|levitate|hover)\b/, { fly: 1 }], [/\b(danc\w*|party|disco|wiggle|floss)\b/, { dance: 1, notes: ['🎵', '🎶'] }], [/\b(sing\w*|songs?|music|karaoke)\b/, { notes: ['🎵', '🎤', '🎶'], noise: 'sing' }],
    [/\b(spin\w*|dizzy|twirl\w*|roll\w*|die|dead|faint)\b/, { spin: 1, notes: ['💫'] }], [/\b(jump\w*|hop\w*|bounc\w*|trampolines?|kangaroo)\b/, { hop: 1 }], [/\b(upside|backwards?|handstand)\b/, { flip: 1 }],
    [/\b(fast|speedy?|quick|run|racing|race)\b/, { speed: 1.7, notes: ['💨'] }], [/\b(slow\w*|snail|sloth|lazy|tired)\b/, { speed: 0.5 }], [/\b(invisible|see-through|ghost|vanish|disappear)\b/, { alpha: 0.25 }], [/\b(rainbow|colou?rful|glitter|sparkl\w*)\b/, { rainbow: 1, notes: ['✨', '🌟'] }],
    [/\b(fart\w*|stink\w*|smell\w*|burp\w*)\b/, { notes: ['💨', '🤢', '🦨'], noise: 'fart' }], [/\b(sneez\w*|snot|bogeys?)\b/, { notes: ['🤧', '💦'], noise: 'pop', shake: 1 }], [/\b(shout\w*|scream\w*|loud|yell\w*|roar\w*)\b/, { notes: ['📢', '❗', '🗯️'], noise: 'loud', shake: 1 }], [/\b(whisper\w*|quiet|silent)\b/, { notes: ['🤫'] }], [/\b(meow\w*|purr\w*)\b/, { notes: ['🐱', '🎵'], noise: 'meow' }],
    [/\b(sleep\w*|nap|bed|pyjamas)\b/, { notes: ['💤'], speed: 0.6 }], [/\b(cry\w*|sad|tears?)\b/, { notes: ['💧', '😭'] }], [/\b(laugh\w*|funny|jokes?|tickl\w*)\b/, { notes: ['😂', '🤣'], shake: 1 }], [/\b(angry|mad|cross)\b/, { tint: 0xff6a5a, notes: ['💢', '😡'], shake: 1 }], [/\b(kiss\w*|hug\w*|love|marry)\b/, { notes: ['💖', '😘'] }],
    [/\b(fire|hot|burn\w*|lava|chill?i|volcano)\b/, { tint: 0xff8a5a, notes: ['🔥'] }], [/\b(cold|ice|freez\w*|frozen|snow\w*|fridge)\b/, { tint: 0x9fd8ff, notes: ['❄️'] }], [/\b(electric|lightning|thunder)\b/, { notes: ['⚡'], shake: 1 }], [/\b(magic\w*|wizard|witch|spells?|powers?)\b/, { notes: ['✨', '🪄'] }], [/\b(swim\w*|sea|underwater|ocean|bath|pool)\b/, { notes: ['🫧', '🐟'], dance: 1 }], [/\b(smart|clever|genius|minds?|brain)\b/, { notes: ['🧠', '💡'] }],
    [/\b(explode|explosion|bombs?|boom)\b/, { notes: ['💥'], noise: 'loud', shake: 1 }], [/\b(strong|muscles?|super)\b/, { notes: ['💪'], size: 1.3 }], [/\b(moon|space|stars?|planet)\b/, { notes: ['⭐', '🌙'], fly: 1 }], [/\b(custard|slime|slimy|goo|jelly)\b/, { dance: 1 }], [/\b(back in time|stop time|time machine)\b/, { notes: ['⏰', '⌛'], spin: 1 }], [/\b(hair|haircut)\b/, { on: '💇' }], [/\b(nothing)\b/, { alpha: 0.5 }] ];
const SMALL_WORDS = new Set('a an the of to in on at by for from with and or but is are be am was my your our their his her its it i you we they me us this that these those have has had get got very really so not no never always every day week year all only just ever one two three four five six ten hundred thousand million can could would will do does did go going make made when then than as up down out into turn become like want if who what where which while after before again whole own only'.split(' '));
const wordEmoji = w => (Object.prototype.hasOwnProperty.call(WORDS, w) ? WORDS[w] : null) || (w.length > 3 ? [w.replace(/ies$/, 'y'), w.replace(/s$/, ''), w.replace(/es$/, '')].map(x => x !== w && Object.prototype.hasOwnProperty.call(WORDS, x) ? WORDS[x] : null).find(Boolean) : null) || null;

const wishMemo = new Map();
function wishOf(text) {
    const s = String(text || '').toLowerCase().replace(/ice cream/g, 'ice-cream').replace(/swimming pool/g, 'swimming-pool').replace(/fish and chips/g, 'fish chips');
    if (wishMemo.has(s)) return wishMemo.get(s);
    const fx = { size: 1, notes: [], say: '' }, words = s.split(/[^\p{L}\p{N}-]+/u).filter(Boolean), things = [];
    let known = false;
    for (const [re, e] of WISHES) if (re.test(s)) { known = true; for (const [k, v] of Object.entries(e)) fx[k] = k === 'notes' ? [...fx.notes, ...v] : k === 'size' ? Phaser.Math.Clamp(fx.size * v, 0.35, 2.2) : v; }
    for (const w of words) if (INKWORDS[w] !== undefined && !(w === 'orange' && /\b(eat|drink|an)\b/.test(s))) { fx.tint = INKWORDS[w]; known = true; }
    words.forEach((w, i) => { const e = wordEmoji(w); if (e && INKWORDS[w] === undefined && !(w === 'rainbow' && words.some((v, j) => j > i && !SMALL_WORDS.has(v) && wordEmoji(v)))) things.push([e, i]); });
    for (const m of String(text || '').match(/\p{Extended_Pictographic}/gu) || []) things.push([m, 99]);          // somebody typed an emoji
    const like = s.search(/\b(as|like)\b/) >= 0, verb = re => { const m = re.exec(s); return m ? s.slice(0, m.index).split(/[^\p{L}\p{N}-]+/u).filter(Boolean).length : -1; }, after = n => things.filter(t => t[1] > n).map(t => t[0]);
    const all = things.map(t => t[0]), be = verb(/\b(be|become|am|into|being)\b/), ride = verb(/\b(rid(e|ing)|driv(e|ing))\b/), eat = verb(/\b(eat\w*|drink\w*|lick\w*|swallow\w*|bite|taste)\b/), pour = verb(/\b(rain(s|ing|ed|y)?|snow(s|ing|ed|y)?|swim\w*|live|sleep|shower|made of|fall\w*|everywhere|sit|drop)\b/);
    if (be >= 0 && !like && after(be).length) { [fx.be] = after(be); all.splice(all.indexOf(fx.be), 1); }
    if (ride >= 0 && after(ride).length) fx.ride = after(ride)[0];
    else if (eat >= 0 && after(eat).length) fx.eat = after(eat).slice(0, 3);
    else if (pour >= 0 && after(pour).length) fx.rain = after(pour).slice(0, 3);
    else if (!fx.be || all.length) fx.items = all.slice(0, 3);
    if (all.length || fx.be) known = true;
    if (!known) {                                           // a word nobody knows: it falls from the sky itself, and a little magic
        const odd = words.filter(w => !SMALL_WORDS.has(w)).sort((a, b) => b.length - a.length)[0] || words[0] || '?', k = hashOf(s) % 5;
        fx.rain = [odd.slice(0, 14).toUpperCase()]; fx.letters = true; Object.assign(fx, [{ size: 1.6 }, { spin: 1 }, { rainbow: 1 }, { hop: 1 }, { size: 0.5 }][k]); fx.notes.push('✨');
    }
    fx.known = known;
    if (wishMemo.size > 60) wishMemo.clear(); wishMemo.set(s, fx);
    return fx;
}

// Each frame, after the sprite has its place. S keeps the extra pictures; add(o) puts one on the screen
function fxDraw(scene, S, fx, spr, base, add, on) {
    const t = scene.time.now, depth = spr.depth, size = fx.size;
    const text = (e, px) => add(scene.add.text(0, 0, e, { fontSize: px + 'px', padding: { x: 3, y: 5 } }).setOrigin(0.5, 0.85));
    if (S.fx !== fx) { fxClear(S); S.fx = fx; S.spr = spr; S.base = base; S.things = []; S.n = 0; if (fx.be) S.be = text(fx.be, 54); if (fx.ride) S.ride = text(fx.ride, 60); if (fx.on) S.on = text(fx.on, 26); S.items = (fx.items || []).flatMap(e => [e, e]).slice(0, 4).map(e => text(e, 26)); }
    let y = spr.y, angle = 0;
    if (fx.fly) y -= 34 + Math.sin(t / 300) * 9;
    if (fx.ride) y -= 30;
    if (fx.hop) y -= Math.abs(Math.sin(t / 170)) * 34;
    if (fx.dance) angle = Math.sin(t / 130) * 16;
    if (fx.spin) angle = t / 3 % 360;
    if (fx.flip) { angle = 180; y -= 56 * size; }
    const x = spr.x + (fx.shake ? Math.sin(t / 22) * 3 : 0);
    const hue = fx.rainbow ? Phaser.Display.Color.HSVToRGB(t / 1500 % 1, 0.55, 1).color : fx.tint, main = S.be || spr;
    spr.setPosition(x, y).setScale(base * size).setAngle(angle).setAlpha(S.be ? 0 : fx.alpha || 1); if (hue !== undefined) spr.setTint(hue); else spr.clearTint();
    if (S.be) { S.be.setVisible(on).setPosition(x, y).setScale(size).setAngle(angle).setAlpha(fx.alpha || 1).setDepth(depth); if (hue !== undefined) S.be.setTint(hue); }
    void main;
    if (S.ride) S.ride.setVisible(on).setPosition(x, y + 32).setDepth(depth - 0.001);
    if (S.on) S.on.setVisible(on).setPosition(x, y - 46 * size).setDepth(depth + 0.001);
    S.items.forEach((o, i) => { const a = t / 700 + i * Math.PI * 2 / S.items.length; o.setVisible(on).setPosition(x + Math.cos(a) * (34 + 14 * size), y - 26 * size + Math.sin(a) * 15).setDepth(depth + Math.sin(a) * 0.002); });
    if (!on) return;
    if (t - (S.last || 0) < (fx.rain ? 190 : 420) || S.things.length > 26) return;
    S.last = t; S.n++;
    const fly = (e, px, x0, y0, x1, y1, ms, col) => { const o = text(e, px).setPosition(x0, y0).setDepth(depth + 0.01); if (col) o.setColor(col).setFontStyle('bold'); S.things.push(o); scene.tweens.add({ targets: o, x: x1, y: y1, alpha: { from: 1, to: 0.15 }, duration: ms, onComplete: () => { o.destroy(); S.things = S.things.filter(q => q !== o); } }); };
    if (fx.rain) { const dx = Phaser.Math.Between(-110, 110); fly(fx.rain[S.n % fx.rain.length], fx.letters ? 20 : 28, x + dx, y - 190, x + dx, y + 8, 1100, fx.letters ? Phaser.Utils.Array.GetRandom(['#ffe066', '#7dffb0', '#ff9ecb', '#9fd8ff']) : ''); }
    if (fx.eat && S.n % 2) { const side = S.n % 4 < 2 ? 1 : -1; fly(fx.eat[S.n % fx.eat.length], 30, x + side * 90, y - 40, x, y - 24, 650); if (S.n % 8 === 1) Sounds.munch(); }
    if (fx.notes.length && (!fx.rain || S.n % 3 === 0)) fly(fx.notes[S.n % fx.notes.length], 24, x + Phaser.Math.Between(-24, 24), y - 50 * size, x + Phaser.Math.Between(-50, 50), y - 110, 1000);
}
function fxClear(S) {
    if (!S.fx) return;
    for (const o of [S.be, S.ride, S.on, ...(S.items || []), ...(S.things || [])]) if (o && o.scene) { o.scene.tweens.killTweensOf(o); o.destroy(); }
    if (S.spr && S.spr.scene) S.spr.setScale(S.base).setAngle(0).setAlpha(1).clearTint();
    S.fx = S.be = S.ride = S.on = null; S.items = []; S.things = [];
}
function fxNoise(fx) { const n = fx.noise; if (n === 'meow') Sounds.meow(1.2); else if (n === 'fart') Sounds.tone(120, 0.6, 'sawtooth', 0.2, 0, 55); else if (n === 'loud') { Sounds.tone(300, 0.5, 'square', 0.15, 0, 700); } else if (n === 'sing') [523, 659, 784, 1046].forEach((f, i) => Sounds.tone(f, 0.2, 'triangle', 0.25, i * 0.18, f)); else if (fx.be) Sounds.beam(); else Sounds.coin(); }

// --- afterwards: it stays with you in the game for a while, and friends see it ---

let spell = null;
const spellDraw = {};
function startSpell(text) { spell = { text, fx: wishOf(text), until: Date.now() + SPELL_TIME }; }
const spellNews = () => (spell ? spell.text : undefined), spellSpeed = () => (spell && spell.fx.speed) || 1;
function updateSpell() {                                    // after the kitten and the friends have moved (game.js)
    if (spell && Date.now() > spell.until) { spell = null; say(player, 'I am normal again! Phew!', 2400); Sounds.pop(); }
    if (spell && !player.up) { player.sprite.setPosition(player.sprite.x, player.sprite.y); fxDraw(player.sprite.scene, spellDraw, spell.fx, player.sprite, 2, o => o, player.sprite.visible); } else fxClear(spellDraw);
}
function friendSpell(scene, o, here) {                      // online.js, when a friend has its place
    o.spellDraw = o.spellDraw || {};
    if (o.spell && !o.up && here) fxDraw(scene, o.spellDraw, wishOf(o.spell), o.sprite, 2, x => x, here); else fxClear(o.spellDraw);
}
