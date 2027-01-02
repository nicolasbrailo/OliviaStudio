# Making a new game: handoff for the next agent

This is everything learned while building **Give A Home, Rehome**
(`~/src/GiveAHomeRehome`: an isometric pet-shelter life game, about 75
script files and 40k+ lines, built over many sessions). It is meant for
an agent starting a **new** game on the same tech stack.

A ready-to-run starting point is in **`~/src/NewGame`**. Copy that folder,
rename it, and iterate. Its `CLAUDE.md` describes the template itself.
This file holds the lessons.

---

## 1. Who you are working for (read this first)

- **The game's owner is a nine-year-old child.** The git account
  belongs to a grown-up (their dad).
  - Keep every reply **short and plain**: a few lines, simple words,
    emojis are fine. Show **screenshots** rather than describing.
  - Keep features **simple**, with **big buttons** and few words on
    screen.
  - Anything that **downloads or installs from the internet**, or puts
    the game online (tunnels), needs **a grown-up's OK first**. Ask in
    plain words and wait.
  - The dad already agreed to Piper and the 22 voices; they are
    installed in `~/.local/share/gahr-voices`.
- **Requests are short, informal and misspelled.** Work out what they
  mean and keep momentum.
  - "do what I said quickly" meant "make the transition faster".
  - "heiiiiii" meant "the voice reads stretched words letter by letter".
  - If the meaning is truly unclear, ask **one** plain question at the
    end of your message, in its own paragraph. Don't use multiple-choice
    question popups.
- **They often send a new message while you are still working**, e.g.
  "save on main and push to git hub". Finish the current change, then do
  both.
- **Git:**
  - Commit and push **only when asked**. The usual phrase is "save on
    main and push to git hub".
  - After each finished feature, ask: "Do you want me to save it on main
    and push it to GitHub?"
  - End commit messages with the `Co-Authored-By:` line the harness
    gives you.
- **Their own server runs on port 8000.** Never stop or restart it.
  When the server code changes, tell them to do it: "Ctrl+C, then
  `make localserve`". Then they press **Ctrl+Shift+R** in Firefox.
- They play in **Firefox** on Linux.
- **Privacy:** never put the family's names or email in anything sent to
  an outside service.
- **Copyright:** no copies of real games, shows, characters or actors'
  voices. When they ask for one, make an original look-alike in spirit
  and say so simply. For example, they asked for "Little Witch Academia"
  and got an original witch-school film with a bouncy girl voice.
- **Keep it kind.** Quarrels were silly (socks, cake), kisses were a
  quick peck, babies came from "the hospital". Nothing scary or grown-up.
- **Don't re-add things they removed.** For example, animals were asked
  (twice) to have no names until adopted. Write such decisions into
  `CLAUDE.md` so they survive.

## 2. Tech stack (all kept on purpose)

- **Phaser 3.80.1** from the jsDelivr CDN, in `index.html`. There is no
  build step, no npm, no bundler and no framework beyond Phaser.
- **Plain classic `<script>` files sharing one global scope.**
  - `index.html` loads them in order with `document.write` and a
    `?v=<Date.now()>` query, so a reload always fetches fresh code.
    **Caching bit us repeatedly** before that was added.
  - If the owner says "it didn't work", first make sure they did a hard
    reload (**Ctrl+Shift+R**).
  - `game.js` loads last. Top-level `let`/`const` in any file are visible
    to all the others, as long as they are only used inside functions
    called after load.
  - Two files declaring the same global name crash the game with a
    SyntaxError. Check with `grep -n "^let NAME\|^const NAME\|^function NAME" *.js`.
- **Extending without editing:** wrap a global function from a later
  file. This is how most features were added without touching big files:
  ```js
  const old = keeperSay;
  keeperSay = function (text, t) { speak(...); return old.apply(this, arguments); };
  ```
  Only `function` declarations and `let` can be reassigned, not `const`.
- **Everything is drawn in code** with Phaser Graphics: rooms,
  furniture, doors, people, icons, UI. There are only a few sprite
  sheets, for animals.
  - Animal sheets are made by Python + PIL scripts in `tools/`
    (`make_dog_sprites.py` etc.). They write pixel-art strips of 32×32
    frames, scaled 1.5× in game, outline `#2e2b27`.
- **People are drawn in code onto canvas textures.** The template's
  `makePersonTexture` makes one frame per pose. Never remake a texture
  that live sprites use without re-setting their frame: it crashed the
  game.
- **Sound, music and voices are all made in code (Web Audio)**, with no
  audio files.
  - Sound only starts after the first click or key. The audio context is
    unlocked on `pointerdown`/`keydown`/`touchstart`.
  - Everything goes through one master gain, so **mute = total silence**,
    including music and voices. The owner insisted on that.
- **Saving:** `localStorage`, one prefix per game.
  - Storage is per address, so `127.0.0.1:8000` and `localhost:8000`
    have different saves.
  - Settings (mute, music) survive a ✨ New Game. Everything else is
    wiped.
- **`devserver.py`** (`make localserve`, port 8000):
  - It is a no-cache static server.
  - It **serves only the game's files** (whitelist), because it binds all
    interfaces and may be tunnelled.
  - It also hosts speech (`/tts`). The old game also hosted online play
    (`/mp/*`).
- **Canvas:** 800×600, `Phaser.Scale.FIT`, `pixelArt: true`.
  - UI uses `setScrollFactor(0)`.
  - Use `scene.cameras.main.getWorldPoint(p.x, p.y)` for clicks. If you
    add a second camera, `pointer.worldX` is wrong.
- **Licence:** GPL-3.0 (copied into the template).

## 3. Isometric rules that saved hours

- `ISO.toScreen(gx, gy)`: tiles are 64×32. Grid x runs down-right and
  grid y runs down-left. `ISO.toGrid` floors; for fractional grid
  coordinates use the inline formula (`worldToGrid` in the template).
- **Rooms are far apart on one big grid** (x0 = 0, 40, 80…; leave 20+
  tiles between them) so a neighbour's walls never show. Don't place
  rooms side by side.
- **Doors** are `links[otherRoom] = { x, y }`, a mat tile. Walking onto
  it changes room. Routing between rooms is a breadth-first search over
  the links.
- **Walk along one grid axis at a time** (all of x, then all of y).
  Moving straight at a target slides characters up and down the screen;
  the owner called that "walking sideways".
- **Facing:** the art faces right. Flip by the **on-screen** direction
  `dx - dy`, never by grid `dx` alone, which made animals walk backwards.
  Scale the walk-cycle speed with movement speed so feet don't slide.
- **Depth:** floor 0, mats 4, rugs 5, walls 10, furniture 50+x+y,
  characters 100+x+y, bubbles 1450, HUD 1500, panels 3000+, title 5000+.
- **Draw static things once, not every frame.** Phaser redraws every
  Graphics object every frame, even off camera. With about 2300 objects
  the game ran at about 18 fps.
  - The fix (`cull.js` in the old game) sets `cameraFilter` on
    off-screen Graphics and brought it back to about 56 fps.
  - Plan for this early in a big world.
- **Timers count frames** (about 60 per second). Use whole numbers and
  `<= 0` checks. A fractional timer compared with `=== 0` left cats
  asleep forever.

## 4. Features the owner loved (likely to be asked for again)

What worked, and how. All of these are in `~/src/GiveAHomeRehome` to
copy from.

| Feature | How it was done | Old file |
|---|---|---|
| **Design your character** | Name, girl/boy, age, skin, hair, clothes, 🎲 random; drawn in code | keeper.js, wardrobe.js |
| **You walk her**, and she acts alone when idle | Click/arrows; **🤖 Autopilot On/Off button** (Off = never moves by herself) | player.js (in the template) |
| **Title screen** | ▶ Continue / ✨ New Game (asks "Sure?") / ⚙️ Options / 💾 saved games | title.js (in the template) |
| **Esc pause menu** | Resume / Options / Leave | pause.js (in the template) |
| **Real-person voices, everyone talks** | Piper, below | voice.js (in the template) |
| **Lively guitar music** | Karplus-Strong strings, G–D–Em–C at 128 bpm, 🎸 On/Off | music.js (in the template) |
| **A phone** | Texts with ready-made replies + type your own; 📞 calls and 📹 video calls with voices; a shop app; battery | phone.js, call.js |
| **Talk to people** | 💬 type anything; keyword-based natural replies per person, with moods and time of day | talk.js, replies.js |
| **Coins + shops** | Item card "Do you want to buy it?" ✔/✖ | stella.js, shopping.js |
| **Start small, unlock more** | An upgrades app; rooms locked until bought or until a story point | unlocks.js |
| **A story over days** | Meet someone, move in, gifts, proposal after 7 *days played*, wedding, honeymoon, baby | story.js, wedding.js, baby.js |
| **Real calendar** | Today's real date; Christmas, birthdays, holidays with events | calendar.js |
| **Town, travel, jobs** | Park, shops, cinema, hospital, police/fire/lifeguard shifts; fly to any country | town.js, world.js, jobs.js |
| **Play with friends online** | Invite code like PAWS-42, max 4 players, the host's world is shared | online.js, visit.js, devserver.py `/mp/*` |
| **Languages** | A rough phrase table; every Phaser Text goes through `tr()` | lang.js |
| **📷 Photos** | Snapshot with UI hidden; send to contacts | photo.js |

## 5. Voices (the hard-won part)

- The **Firefox snap here has no speech voices**, and Linux browser
  voices are robotic espeak. **The owner hates robot voices and beeps.**
  Don't use `speechSynthesis`.
- The server runs **Piper** (offline neural text-to-speech):
  - `GET /tts?v=amy&t=Hello` returns a WAV.
  - The voices are in `~/.local/share/gahr-voices`, shared between games;
    `make voices` installs them once.
  - If a voice is missing the server returns **404** and the game stays
    silent. Never fall back to a robot voice.
- **Voices:**
  - Girls: amy, cori, kathleen, kristin, lessac, ljspeech, alba,
    jenny_dioco, hfc_female, southern_english_female.
  - Boys: alan, bryce, danny, hfc_male, john, joe, kusal, norman,
    reza_ibrahim, ryan, sam, northern_english_male.
  - Play them faster for younger and higher: `playbackRate` 1.15–1.3 for
    kids. "Make Elly talk like Alba higher" became alba at 1.15.
- **Everyone takes turns.** One queue; the next line starts 180 ms after
  the last ends. A newer line from the same person replaces their
  waiting one. Lines older than 8 s are dropped.
- **Only hear people you can see**, in the room the camera shows. The
  owner noticed someone talking from another room.
- Each person keeps **the same voice every time** (hash of their name),
  chosen by their look (girl or boy, age).
- **Clean text before speaking:**
  - Strip emojis and `*actions*`.
  - Squash stretched words ("Heyyy" → "Hey", "Miaaa" → "Mia").
  - Turn OMG/LOL into words, and SHOUTING into normal case.
  - Otherwise Piper spells them letter by letter.
- Music ducks to 45% while someone talks (`speechBusy`).
- A voice picker page (`voices.html` in the old game) let the owner hear
  all 22 and choose.

## 6. Online play (if asked again)

- The server keeps games by code, with `/mp/host`, `/mp/sync` (every
  0.4 s), `/mp/action` and `/mp/leave`.
  - The host sends its "world"; friends send actions to the host.
  - Text relay goes into an inbox.
- **Max 4 players** (the owner's choice).
- Things that went wrong:
  - **A duplicated tab shared one player id**: make the id random on
    every load.
  - **A brand-new computer got stuck on "Waiting for friends…"**: a join
    link must skip the title screen and sync straight away.
  - **The owner typed their own code** and thought joining was broken:
    show "That's your own game! A friend types this on THEIR computer".
  - **Pretend phone contacts with green "online" dots** made the owner
    think their real dad was playing. Label pretend people clearly.
- Friends at other homes need a tunnel (`make tunnel`, Cloudflare quick
  tunnel). **A grown-up must agree first.**

## 7. Testing: headless Firefox (no test framework)

The template has it ready: `make test`, or source `tools/test/lib.sh`.

- **Firefox is a snap and can't read `/tmp`.** Copy the game under
  `~/snap/firefox/common/<name>-test` and serve it on its own port
  (8807). geckodriver runs on 4499.
- **Drive it with `curl` against the WebDriver API.** POST needs
  `Content-Type: application/json`.
- `q 'expr'` runs JavaScript **as a page `<script>`**. A plain
  `execute/sync` `eval` can't see the game's top-level `let`/`const`.
  URL-encode the code; base64/atob garbles emojis.
- Use **real pointer actions** (`tap X Y` in game coordinates) for UI.
  Calling handlers directly can hide bugs. Pointer state persists
  between action calls.
- `shot NAME` saves a screenshot. **Look at it** (Read the PNG) and show
  the owner.
- An error spy is injected into the copied `index.html`; `errs` prints
  the errors. Aim for `[]`.
- **Stop only what you started, by saved pid.** `down` does this and
  deletes the copy.
- **Fast-forward instead of waiting:** set the game clock, call
  functions, teleport the player. Then check state with `q`.
- **Sound:** you can't hear it. Check that the right things were
  *scheduled* (wrap `fetch` or `AudioBufferSourceNode.prototype.start`
  and record calls). Or render to a WAV with `OfflineAudioContext` for
  the owner to listen to.
- **Two-browser tests** (online play): start a second geckodriver on
  4500 and a second session.
- **Before saying "done":** run it and take a screenshot. Also run a
  broader check now and then: visit every room at several times of day
  with 0 errors.

## 8. Documentation habit

- **Keep `CLAUDE.md` current after every feature.** Use a table row per
  file: what it does, the owner's words ("Owner asked: …"), key function
  names, saved keys, and gotchas.
  - The old game's notes are long but they let each new session pick up
    instantly.
  - Note things the owner rejected too, and why.
- Write `file.js:line` references in replies to grown-ups. Keep replies
  to the child free of code.

## 9. Starting the new game (checklist)

1. `cp -r ~/src/NewGame ~/src/<GameName>`, `cd` there, `git init`.
   Commit only when the owner asks; the remote is the grown-up's.
2. Rename:
   - `GAME_TITLE` in `game.js`
   - `<title>` in `index.html`
   - `SAVE_PREFIX` in `store.js` (once only)
   - the heading in `CLAUDE.md`
3. Make sure the owner's port-8000 server isn't running the old game,
   or use another port (`python3 devserver.py 8001`) and tell them the
   address.
4. `make test`, and look at `test-shots/*.png`.
5. Ask the owner, simply, what the game is about. Build the smallest
   playable version, screenshot it, and iterate one request at a time.
