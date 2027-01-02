# Space Crash: notes for agents

Owner asked: "its about space alien kittens" (2027-01-02), then "make the
game called space crash", then "no guitar music and its where you crash from
space in to earth and you are the only kitten and you have to find your way
home", then "make it so that you end up in a cyber world".

Then: "make it that you go through a vent ventalation a abandonded fish and
chip shop and that after the fish and chip shop you go in the cyber city with
robots who are trapped in there and there are these creatures that trie to eat
anything and there are buckets that transport you down and up".

The story: crash film -> Earth (3 ship pieces in forest, beach, town) -> old
fish and chip shop in town (take the old chips) -> vent -> cyber city, 3 floors
joined by buckets: free 6 robots, throw 🍟 to the munchers -> robots give the 💎
crystal and turn on the portal (top floor), King Muncher wants 6 chips -> fly
the ship home yourself -> robot dance party -> 💥 Crash again! on any planet.

From a list of ideas the owner said "all of them mixed": design your kitten,
robot friend, King Muncher, ghost fish, flying the ship, hats, more planets
(the dance party was our extra). Then "all of them yes" to the next list: star
shop, decorating the house, cooking, racing the robot, lava and underwater
planets, photos, baby muncher. They like being offered ideas.

Then "all and make it like in give a home rehome were you can have up to 4
players and a code but what if they are at different houses" (moon planet,
robot disguise, Giant Fish Finger, magnet paws, bucket roller coaster, the
Glitch, messages from home, online play) and "it is kinnda boring if the same
stoire happens again in a different world dont ya think": **every planet has
its own story** (`quests.js` STORIES); a new planet needs a new one. Then:
drag the baby muncher ("and THE BABY MUNCHER ONLY"), type what to say ("my dad
said yes"), "go in the same space ship", "the map is super big when other
players are there".

Don't re-add: **guitar music** (no music at all now) or **other kittens** (the
player is the only one). The folder (`SpaceKittens`) and `SAVE_PREFIX` keep the
first name so saves are not lost. The owner plays this folder live: build and
test in a copy, then copy over.

**Read `GAME.md` first.** It has everything learned on the previous game,
Give A Home, Rehome (`~/src/GiveAHomeRehome`): who the owner is (a
nine-year-old: short, simple replies, big buttons, a grown-up OKs
anything online), how they like to work, and the technical lessons.
This file describes **this** game's code. Keep it current after every
feature: one row per file, with the owner's words.

A browser game in plain HTML + vanilla JavaScript on **Phaser 3.80.1**
(jsDelivr CDN). There is no build step, no package manager and no test
framework (`make test` drives headless Firefox).

## Running it

- `make localserve` → `python3 devserver.py 8000` → http://127.0.0.1:8000/
  (the owner moved it to 8000 themselves). **Never stop or restart it**; ask
  them to (Ctrl+C, `make localserve`) when `devserver.py` changes.
- Scripts load with `?v=<timestamp>`; still, when the owner says "it
  didn't work", check they did a hard reload (Ctrl+Shift+R) first.
- `make tunnel` (`tools/tunnel.sh`): friends in OTHER HOUSES. Puts the server
  on the internet while it runs: only a grown-up starts it. Not tried yet.
- `make voices`: real-person voices (Piper), already installed if
  `~/.local/share/gahr-voices` exists. It downloads ~1.4 GB, so ask a
  grown-up first.
- `make test` (`tools/test/all.sh`): runs 22 parts of `smoke.sh`, 7 at once (~1m35; more at
  once makes every browser slow and checks time out), each in its own silent headless Firefox on a
  copy under `~/snap/firefox/common/` (ports 8807+, geckodriver
  4499+). `friends`, `blend2`, `live` and `same` use two browsers in one game. Prints PASS/FAIL, saves `test-shots/*.png` (look at them).
  For your own checks:
  `. tools/test/lib.sh; up; q 'player.room'; tap 400 260; shot x; errs; down`
  (`waitfor 'expr'` polls: use it instead of long sleeps).

## Files and load order

Classic scripts sharing one global scope, loaded in this order by
`index.html`: `iso.js`, `store.js`, `sound.js`, `voice.js`,
`ui.js`, `room.js`, `planets.js`, `kitten.js`, `design.js`, `player.js`, `crash.js`, `hunt.js`, `shop.js`, `cyber.js`, `king.js`, `friends.js`, `flight.js`, `house.js`, `games.js`, `photos.js`, `baby.js`, `quests.js`, `moon.js`, `sneak.js`, `finger.js`, `glitch.js`, `radio.js`, `online.js`, `big.js`, `ship.js`, `blend.js`, `places.js`, `care.js`, `chores.js`, `birthday.js`, `homes.js`, `same.js`, `wish.js`, `rather.js`, `title.js`,
`pause.js`, `game.js`. Add new files before `game.js`. A file can wrap
an earlier file's global functions to extend them.

| File | What's in it |
|---|---|
| `iso.js` | `ISO.toScreen(gx, gy)` / `ISO.toGrid` (floors). Tiles 64×32; grid x goes down-right, y down-left. |
| `store.js` | `store.get/set/remove(key)` on localStorage with `SAVE_PREFIX` (`'spaceKittens.'`: never change it). `store.wipeGame()` keeps the settings and everything you own (see its `keep` list). |
| `sound.js` | `Sounds`: Web Audio, started on first click/key (`unlock`). `master` gain (0 when muted = total silence, voices too), `ready(name, gap)` throttle, `tone()`, `click/pop/coin/cheer/meow/beam/fall/bonk/boom/rustle/clank/munch/pulley`, `noise()`. Never reuse a method name in `Sounds`. |
| `voice.js` | `say(person, text)` = bubble + real voice. `speak()` fetches `tts?v=&t=` (Piper), and `queueSpeech`/`nextSpeech` make people take turns (8 s max wait). `canHear` = same room as the camera. `voiceFor(person)`: same voice every time from `GIRL_VOICES`/`BOY_VOICES` by `sex`; age sets the speed. Set `person.voice = {v, rate}` to choose. `speakable()` strips emojis and squashes "Heyyy". No robot voice, no beeps: missing voice = silent. |
| `ui.js` | `bigButton(scene, x, y, label, onClick, {w,h,color,depth})`, `iconButton`, `dimScreen`, speech bubbles (`showBubble`, `updateBubble` each frame), `floatText`. |
| `room.js` | `ROOMS` (crash, forest, beach, town, shop, vent, cyber ×3, home; `space`/`cyber` pick the backdrop): `x0/y0/w/h`, floor colours, wall colour, `outdoor` (no walls), `links` = door mats (`out` = which way you step out, for mats not at an edge), `spawn`. `gridToWorld`/`worldToGrid` (fractional), `drawRoom` (once, at start), `drawBackdrops` (sky, space, cyber; fixed on screen), `DRAW_PLACE[key]` scenery, `isoBox` for furniture, `inRoom`, `lookAtRoom`. Rooms sit 40 tiles apart on one grid. |
| `kitten.js` | `makeKittenTexture(scene, key, look)`: 5 frames (32×32: stand, walk A, walk B, wave, happy) painted in code, for the player. `look = {fur, light, glow, spots, eyes: 1/2}`. `faceTowards(sprite, dx, dy)` (on-screen direction). |
| `player.js` | The player: click floor / arrows+WASD, one grid axis at a time; door mats → `goToRoom` (fade, saves room). Click the kitten → waves and meows. **🤖 Autopilot** button (bottom left, store `'autopilot'`): On = wanders and chats after ~20 s idle; Off = never moves by herself. Saved: store `'player'` (name, look, room). |
| `crash.js` | The films: `crashFilm`, `portalFilm` (crystal → home). `cutscene` is true while one plays; `frozen()` = title, pause or film. Each saves the next room first. ⏭ Skip → `endFilm`. `makeSaucer`, `showAgain` (💥 Crash again!). Store `'crashed'`. |
| `hunt.js` | `PIECES` (🔋 forest, ⚙️ beach, 🗺️ town), 4 hiding `SPOTS` per place, one random with the piece. Walking close searches it (only when the player steers, not autopilot). Top bar: pieces + `showGoal()`. Store `'hunt'` `{where, found, chips, robots}`. |
| `shop.js` | The shop and vent scenery, the old chips to pick up, `mayGo(scene, to)` (the vent needs the 3 pieces, then the chips). |
| `cyber.js` | Cyber city, rooms `CITY` (`cyberUp`, `cyber` = middle, `cyberDown`). `ROBOTS` in cages (walk up → `freeRobot`), `BUCKETS` (`rideBucket`), `MUNCHERS` (chase within `MUNCH_SEE`, slower than the kitten; `gulp` → spat out at `CITY_START`, nothing lost), `throwChips` (button / Space: chips always come first), `portal`. `safeT` = safe frames after arriving. The kitten wears `'playerCyber'` (`wearRoomLook` in player.js). |
| `planets.js` | `PLANETS` (earth, candy, ice, lava, sea): colours and names for the outside places, `planetTree`/`planetPalm`, `choosePlanet`. Store `'planet'`; changing it reloads the page. |
| `design.js` | `openDesign` (fur, antennas, spots, eyes, hat, typed name, 🎲), `applyLook`, `HATS` (6 hidden + the king's crown), `paintHat`, `getHat`. Stores `'kitten'`, `'hats'`: both survive a new game. |
| `king.js` | King Muncher in front of the portal: `KING_WANTS` chips, then gives the crown and sleeps. `hunt.king`. |
| `friends.js` | Robot friend (first robot freed follows you, `friendHelps` scares a muncher), ghost fish in the shop (`hunt.clue` = ✨ over the right spots), `updateParty` (robots dance at home). |
| `flight.js` | The flying game inside `portalFilm` (`film.fly`, `updateFlight`): mouse or arrows, rocks only push you back. |
| `house.js` | ⭐ `addStars`, `SHOP` (ship colours, toys, furniture), `openPanel(scene, title)` for full-screen menus (`menuOpen` → `frozen()`), the `house` room: drag `decorThings`, `WALLS`. |
| `games.js` | 🍳 `openCook` (click 3 foods in order, in the fish shop), 🏎️ `startRace`/`updateRace` (`film.race`, jump barriers; needs the robot friend). |
| `photos.js` | 📸 snapshot with the buttons hidden → store `'album'` (12 small JPEGs, this computer only), 📔 `openAlbum`. |
| `baby.js` | Egg in `cyberDown` → follows you, hatches → baby muncher beside you (always clickable), click to feed, drag it, and it grows up ("make the baby muncher grow up"): every 6 snacks the next of five ages (baby, child, tween, teenager, adult); 🤏 makes it a baby and then older again (`baby.as`; it acts that age, a teenager like a teenager); next of `BABY_AGES` (the adult, with a top hat, chases munchers away: `babyHelps`). A click on it wins from a cage in front of it (`babyUnder`). Friends see it (`babyNews`, `friendBaby`). `updateBaby` drops it when no button is down: a mouse let go outside the window gives no `dragend`. Store `'baby'`. |
| `quests.js` | The story of every planet but Earth (`STORIES`; `STORY` is null on Earth): candy = catch jelly beans, ice = carry fire to penguins, lava = lead baby dragons to Mum, sea = copy clam songs, moon = jump for cheese. Then the helper in town gives the gift and you fly home. Saved `hunt.quest`, `hunt.gift`. |
| `moon.js` | Giant jumps, the cheese cave (`ROOMS.cave`) and mice, only on the moon. |
| `sneak.js` | 🧲 magnet paws (walk on the ceiling, 🔩 bolts) and 🤖 robot disguise (slow, sometimes a sneeze). |
| `finger.js` | The Giant Fish Finger in the vent; 5 × ketchup makes a sandwich (`hunt.finger`). |
| `glitch.js` | The Glitch: does silly things until it is a friend (`hunt.glitch`; no clicks before that, it stole them from robots), then the bucket roller coaster (`coasterFilm`). |
| `radio.js` | 📻 Messages from home (`hunt.radios`). |
| `online.js` | 🌐 Friends: up to 4 with a code (`/mp/*` in devserver.py), shared progress (`applyTeam`; the server adds it up in `merge_hunt`), friends drawn, 💬 typed or ready-made words, jump to a friend. `amBoss()` = whose game moves the munchers. A guest's own adventure stays safe (store.js, sessionStorage). `safeWords` (here) and `safe_words` (server) hide phone numbers, e-mail and web addresses: keep both the same. |
| `big.js` | Super big places when online (`BIG`, `growWorld`, `moreScenery`, `followCamera`) and the small map. `BIG` is decided at loading, so host/join/leave reload the page. |
| `ship.js` | Fly home together: the pilot waits (`BOARD`), 🚀 Get in!, the same rocks (seed), steering = the middle of what everybody wants. |
| `blend.js` | 🙈 Hide-n-Blend ("ultamite game of hide-n-blend": disguise and hide, 1 min to hide, 2 min to seek, a wheel with 30 places, a would-you-rather one person picks each round). `PLACES` (30 × 8 emoji things), `RATHER` + `FX_SAYS` (each answer changes the round), `BLEND_T` times. The leader's `G` goes through `extra.bl` (`blendNews`/`cleanBlend`), no server change. Alone: 3 robots. `blend` set = `frozen()`. Hiders are small and see-through (`bHideSize`, `bHideAlpha`, colour 4 = camouflage), a third of the things too. |
| `places.js` | The 30 Hide-n-Blend places as real places (`ROOMY`: shelves with objects, stalls, beds...), ✏️ draw your own disguise (14 x 14 letters, `extra.bl.d`, store `drawing`), endless taunts. See all: `smoke.sh tour`. |
| `care.js` | 🧹 menu for the muncher ("make a button were you can scold make them do chores and so on"): `CARE`, chores give 1 ⭐ then it is tired, `baby.good` = behaviour. "sometimes as a baby your muncher eats other people like your friend": `babyEats`; online event `eat`, the friend's own game hides them (`gobbled`), always spat out again. Every age does it except adults. |
| `chores.js` | 🏠 The house has two floors with furniture (`drawIndoors`, room `upstairs`) and six messes (`MESS`): the chores happen there. In an adventure 🧹 beams you there and back (`away`; the door to the home planet is shut then). |
| `birthday.js` | 🎂 The muncher's name and real birthday ("actual 1 a year"): 🧹 -> 🎂; party and 10 ⭐ once a year on the day. |
| `homes.js` | 🔨 Bigger home planet and house (`HOUSE_SIZES`, `HOME_SIZES`, paid in stars, `sizeHome` draws the rooms again), one house for everybody online (the host's; `homeNews`/`friendHome`, the friend's own house stays safe through `FRIEND_KEYS`), and a friend may choose the next planet for all (`wishPlanet`). |
| `same.js` | 📺 "you see the same screen as the other person hosting the game": a guest follows the host's room, camera, ship and Hide-n-Blend; doors, buckets and the portal are the host's (`sameStops`). Button to turn it off (store `sameScreen`). |
| `wish.js` | ✨ "whatever you type it actualy happens": `wishOf(text)` makes an effect of the words (`WORDS` = emoji of things, `WISHES` = how you look and move; an unknown word falls from the sky). In Would You Rather and for a minute after (`spell`, `extra.sp`). |
| `rather.js` | 🤔 Would You Rather ("you take turns in writing the thing for both sides and one side is blue the other is red"): write -> walk to a side -> show; `extra.wr`; typed words through `safeWords`; alone with two robots. Not the one inside Hide-n-Blend. |
| `title.js` | Title screen (`titleOpen` freezes the game): ▶ Play / ✨ New Game (asks Sure?, `store.wipeGame`, reload) / ⚙️ Options. `openOptions(scene, depth)`: 🔊 Sound, ⛶ Full screen. |
| `pause.js` | Esc or ⏸ → `gamePaused`: ▶ Resume / ⚙️ Options / 🏠 Title. |
| `game.js` | `GAME_TITLE`, `currentRoomKey`, Phaser config (800×600, FIT, pixelArt), `preload`/`create`/`update`. |
| `devserver.py` | No-cache server, **only serves game files** (index.html, root *.js, assets/ media). `GET /tts?v=<voice>&t=<text>` → Piper WAV (cached, 160 chars max, 404 if missing), `GET /tts/options`. |
| `tools/` | `get_voices.sh` (Piper + 22 voices, skips if installed), `test/lib.sh`, `test/smoke.sh`, `test/all.sh`. |

## Conventions

- Depth: floor 0, rugs 5, walls 10, door labels 99, boxes/houses 100+middle (`boxDepth`),
  people/pets 100+x+y, bubbles 1450, HUD 1500, films 3500, pause 4000, title 5000.
- After a tween is cut short (a fade ends first), `killTweensOf` before putting
  things back: the buckets "disappeared" after one ride because of this.
- Draw static scenery once. If the world gets big, cull off-screen
  Graphics: see `cull.js` in the old game.
- Timers in frames, whole numbers, `<= 0` checks.
- Big buttons, few words, emojis. Show results as screenshots.
- Ask before committing or pushing ("save on main and push to git hub"
  is the usual go-ahead).
