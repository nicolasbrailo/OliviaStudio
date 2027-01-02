# New Game: notes for agents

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
  The owner usually has this running. **Never stop or restart it**; ask
  them to (Ctrl+C, `make localserve`) when `devserver.py` changes.
- Scripts load with `?v=<timestamp>`; still, when the owner says "it
  didn't work", check they did a hard reload (Ctrl+Shift+R) first.
- `make voices`: real-person voices (Piper), already installed if
  `~/.local/share/gahr-voices` exists. It downloads ~1.4 GB, so ask a
  grown-up first.
- `make sprites`: remakes the pet sprite strips from the Python tools.
- `make test`: copies the game under `~/snap/firefox/common/`, serves
  it on 8807, drives headless Firefox (geckodriver 4499), presses Play,
  walks, changes room. It prints errors and PASS/FAIL, and saves
  `test-shots/*.png` (look at them). For your own checks:
  `. tools/test/lib.sh; up; q 'player.room'; tap 400 260; shot x; errs; down`.

## Files and load order

Classic scripts sharing one global scope, loaded in this order by
`index.html`: `iso.js`, `store.js`, `sound.js`, `music.js`, `voice.js`,
`ui.js`, `room.js`, `people.js`, `player.js`, `pets.js`, `title.js`,
`pause.js`, `game.js`. Add new files before `game.js`. A file can wrap
an earlier file's global functions to extend them.

| File | What's in it |
|---|---|
| `iso.js` | `ISO.toScreen(gx, gy)` / `ISO.toGrid` (floors). Tiles 64×32; grid x goes down-right, y down-left. |
| `store.js` | `store.get/set/remove(key)` on localStorage with `SAVE_PREFIX` (`'newGame.'`: rename once for the real game). `store.wipeGame()` keeps `muted` + `music`. |
| `sound.js` | `Sounds`: Web Audio, started on first click/key (`unlock`). `master` gain (0 when muted = total silence, voices and music too), `ready(name, gap)` throttle, `tone()`, `click/pop/coin/cheer/woof`. Never reuse a method name in `Sounds`. |
| `music.js` | Lively guitar background music (from the old game): Karplus-Strong plucked strings, G-D-Em-C at `MUSIC_BPM` 128, strum pattern, bass, a pentatonic tune that changes. Look-ahead scheduler. `setMusic(on)`, store `'music'`. Ducks while `speechBusy`. |
| `voice.js` | `say(person, text)` = bubble + real voice. `speak()` fetches `tts?v=&t=` (Piper), and `queueSpeech`/`nextSpeech` make people take turns (8 s max wait). `canHear` = same room as the camera. `voiceFor(person)`: same voice every time from `GIRL_VOICES`/`BOY_VOICES` by `sex`; age sets the speed. Set `person.voice = {v, rate}` to choose. `speakable()` strips emojis and squashes "Heyyy". No robot voice, no beeps: missing voice = silent. |
| `ui.js` | `bigButton(scene, x, y, label, onClick, {w,h,color,depth})`, `iconButton`, `dimScreen`, speech bubbles (`showBubble`, `updateBubble` each frame), `floatText`, coins (`createCoins`, `addCoins(n, x, y)`, store `'coins'`). |
| `room.js` | `ROOMS` (home, garden): `x0/y0/w/h`, floor colours, wall colour, `outdoor` (fence instead of walls), `links` = door mats. `gridToWorld`/`worldToGrid` (fractional), `drawRoom` (once, at start), `isoBox` for furniture, `inRoom`, `lookAtRoom`. Rooms sit 40 tiles apart on one grid. |
| `people.js` | `makePersonTexture(scene, key, look)`: draws 4 frames (32×48: stand, walk A, walk B, wave) on a canvas texture. `look = {skin, hair, shirt, pants, sex: 'girl'/'boy', age}` (under 13 drawn smaller). `randomLook()`, `faceTowards(sprite, dx, dy)` (on-screen direction). |
| `player.js` | The player: click floor / arrows+WASD, one grid axis at a time; door mats → `goToRoom` (fade, saves room). Click her → waves and says hi. **🤖 Autopilot** button (bottom left, store `'autopilot'`): On = wanders and chats after ~20 s idle; Off = never moves by herself. Saved: store `'player'` (name, look, room). |
| `pets.js` | Example sprite-sheet animals: a Golden dog and a White bunny in the garden (`assets/Dogs/Golden/Dog.png`, `assets/Bunnies/White/Bunny.png`, 32×32 frames from `tools/make_*_sprites.py`). They wander x-then-y; click → woof/hearts, +1 🪙. Frame numbers at the top. |
| `title.js` | Title screen (`titleOpen` freezes the game): ▶ Play / ✨ New Game (asks Sure?, `store.wipeGame`, reload) / ⚙️ Options. `openOptions(scene, depth)`: 🔊 Sound, 🎸 Music, ⛶ Full screen. |
| `pause.js` | Esc or ⏸ → `gamePaused`: ▶ Resume / ⚙️ Options / 🏠 Title. |
| `game.js` | `GAME_TITLE`, `currentRoomKey`, Phaser config (800×600, FIT, pixelArt), `preload`/`create`/`update`. |
| `devserver.py` | No-cache server, **only serves game files** (index.html, root *.js, assets/ media). `GET /tts?v=<voice>&t=<text>` → Piper WAV (cached, 160 chars max, 404 if missing), `GET /tts/options`. |
| `tools/` | `get_voices.sh` (Piper + 22 voices, skips if installed), `make_dog_sprites.py` (5 breeds × 18 frames), `make_bunny_sprites.py` (5 coats), `test/lib.sh` + `test/smoke.sh`. |

## Conventions

- Depth: floor 0, rugs 5, walls 10, furniture 50+x+y, door labels 99,
  people/pets 100+x+y, bubbles 1450, HUD 1500, pause 4000, title 5000.
- Draw static scenery once. If the world gets big, cull off-screen
  Graphics: see `cull.js` in the old game.
- Timers in frames, whole numbers, `<= 0` checks.
- Big buttons, few words, emojis. Show results as screenshots.
- Ask before committing or pushing ("save on main and push to git hub"
  is the usual go-ahead).
