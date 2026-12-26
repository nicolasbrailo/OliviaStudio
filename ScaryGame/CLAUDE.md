# Beyond: notes for agents

(The owner chose the name: "the game is called beyond". It was "The Dark House" before.)

**Read `GAME.md` first.** It has everything learned on the previous game,
Give A Home, Rehome (`../GiveAHomeRehome`): who the owner is (a
nine-year-old: short, simple replies, big buttons, a grown-up OKs
anything online), how they like to work, and the technical lessons.
This file describes **this** game's code. Keep it current after every
feature: one row per file, with the owner's words.

**The game** (owner's own story, keep it): you and your partner are
detectives. You dream of an empty city; in the hospital a doll sings and warns
you about a monster in a locked house; you investigate and the dream ends. The
alarm clock wakes you, the boss at work sends you both to find out what
happened to a family, and it is just like the dream: a monster locked in the
basement, pictures with glowing red eyes, the door closes behind you, both of
you say "just like my dream", and you realise the dream was telling your
future. Then: 3 clues, basement key, front door key, the real city, light
tower. First the owner said "make it
nightmare scary", but later **"make it less scary the whole game"**: that is
the rule now. Spooky-cosy: rooms you can see, IT is silly and smiles, soft
sounds, no screams, teeth, shaking, shrieks or creepy lines. (**That is only 🙂 now.** The latest wish wins: "make it super scary", friends did not find 😱 scary: see `haunt.js`.) Then the owner
asked for "very scary things" and picked "all of them": those 8 live only in
`frights.js`, behind the Options button 🙂 / 😱 / 💀 (three levels). Keep
new very scary things behind that button too. No blood or gore. The monster's name ("IT") is a
placeholder until the owner picks.

**People:** the owner once said "make it so that there is no person left until
i say so", then asked for the partner and work. So only the partner (`PARTNER_NAME` 'Cody', the owner's choice, in dream.js; you play as `PLAYER_NAME` 'Suzy', the owner's choice: Suzy with a z, not Susy, in player.js) and the
boss (and the missing family in the text). Don't add others unasked.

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
- Test browsers are silent (`media.volume_scale` in `lib.sh`): the owner heard
  the tests through the speakers and thought the pause was broken. Keep it.
- `make test`: copies the game under `~/snap/firefox/common/`, serves
  it on 8807 (`T_PORT=8817 make test` if that port is busy), drives headless Firefox (geckodriver 4499), presses Play,
  walks, visits every room. It prints errors and PASS/FAIL, and saves
  `test-shots/*.png` (look at them). For your own checks:
  `. tools/test/lib.sh; up; q 'player.room'; tap 400 260; shot x; errs; down`.

## Files and load order

Classic scripts sharing one global scope, loaded in this order by
`index.html`: `iso.js`, `store.js`, `sound.js`, `music.js`, `voice.js`,
`ui.js`, `room.js`, `people.js`, `player.js`, `spots.js`, `dark.js`,
`monster.js`, `scares.js`, `dream.js`, `song.js`, `mummies.js`, `chapters.js`, `frights.js`, `secrets.js`, `crawler.js`, `hints.js`, `bonus.js`, `bonus2.js`, `bonus3.js`, `bonus4.js`, `bonus5.js`, `bonus6.js`, `bonus7.js`, `bonus8.js`, `bonus9.js`, `bonus10.js`, `bonus11.js`, `bonus12.js`, `horrorart.js`, `bonus13.js`, `bonus14.js`, `bonus15.js`, `bonus16.js`, `again.js`, `pluto.js`, `title.js`, `pause.js`, `haunt.js`, `game.js`. (`pets.js` is
the template's example and is not loaded.) Add new files before `game.js`. A file can wrap
an earlier file's global functions to extend them.

| File | What's in it |
|---|---|
| `iso.js` | `ISO.toScreen(gx, gy)` / `ISO.toGrid` (floors). Tiles 64×32; grid x goes down-right, y down-left. |
| `store.js` | `store.get/set/remove(key)` on localStorage, `SAVE_PREFIX` `'scaryGame.'` (never change it). `store.wipeGame()` keeps `muted`, `music`, `jumpScares`, `veryScary`, `ultraScary`. |
| `sound.js` | `Sounds`: Web Audio, started on first click/key (`unlock`). `master` gain (0 when muted = total silence, voices and music too), `ready(name, gap)` throttle, `tone()`, `click/pop/coin/cheer/woof`. Never reuse a method name in `Sounds`. |
| `music.js` | Quiet hum (oscillators) + a gentle music box (Karplus-Strong `pluck`). `setMusic(on)`, store `'music'`. Ducks while `speechBusy`. The owner's songs per place (`SONGS`, Kevin MacLeod, CC BY 4.0, credit needed): hospital "Evening of Chaos", house "The House of Leaves", outside "Night Break", from `assets/music/<title>.mp3` (downloaded with their dad's OK; credit is on the title screen, keep it); if a file is missing that place keeps the hum. Flat and office: hum. |
| `voice.js` | Real voices (Piper via `tts?v=&t=`), only ONE at a time. `say(person, text)` = bubble + small talk (queued, dropped after 3.5 s, never during a story talk). `sayStory` = story lines from `talk()`: cuts everything else and reports when finished. `stopSpeech()` also kills voices still loading. Owner: "the talking is over laping and they are saying lines they are not meant to be saying yet", so `talk()` waits for each voice to finish. `voiceFor`, `speakable`, `canHear` as before. `speakable()` must keep sentences long: Piper babbles on tiny ones ("they are talking gibberish"), so avoid 1-2 word lines and check new lines with `python3 tools/check_voices.py` (flags lines that take too long). `claimSound()`: only one tab makes sound. No robot voice: missing = silent. |
| `ui.js` | `bigButton(scene, x, y, label, onClick, {w,h,color,depth})`, `iconButton`, `dimScreen`, speech bubbles (`showBubble`, `updateBubble` each frame), `floatText`, coins (`createCoins`, `addCoins(n, x, y)`, store `'coins'`). |
| `room.js` | `ROOMS` (bedroom, hall, kitchen, library, nursery, basement; `city: true`: street, square, alley, and `indoor`: hospital, ward; `day: true`: flat, office): links = door mats, `furn` (search / hide / decor), candles, windows, pictures. Draws them once. `blocked`, `findPath(who, isGoal)` (tile search), `roomRoute(a, b)`, `arrivalSpot(from, to)`, `stepPath`, `placeSprite`. |
| `people.js` | `makePersonTexture(scene, key, look)`: draws 4 frames (32×48: stand, walk A, walk B, wave) on a canvas texture. `look = {skin, hair, shirt, pants, sex: 'girl'/'boy', age}` (under 13 drawn smaller). `randomLook()`, `faceTowards(sprite, dx, dy)` (on-screen direction). |
| `player.js` | Owner: "i cant move easily": clicks on walls go to the nearest floor, hold the mouse to keep walking, `walkKeys` slides and helps round corners. Click floor / furniture / door labels, or arrows+WASD; E or Space uses the nearest thing. `canPlay()`, `playerGoTo(x, y)`, `playerUse(spot)`, `goToRoom`. No autopilot here. |
| `spots.js` | `spots`: searching (65 frames), hiding, clues (`keysFound`), HUD, `caption()`. `caught` (try again, nothing lost). `runOver` freezes the game on end screens. |
| `dark.js` | Darkness canvas (depth 1300) with flashlight cone (mouse or walking direction), candles, lightning + thunder. Owner: "make it darker" (night 0.87, dream 0.62; was 0.68 / 0.45). Light weakens near IT. Slow fades only, no fast flashing. |
| `monster.js` | IT: states locked (asleep in the basement)/away/idle/walk/notice/chase/look. Follows through doors; hiding works unless it saw you hide. Slightly slower than the player always. Soft heartbeat, steps and hide-and-seek lines (voice `joe`) when one room away. |
| `scares.js` | `jumpScare` = silly BOO face, Options switch 👻 Boo face (store `'jumpScares'`), a doll that moves when you leave (`moveDoll`), small noises every 35-65 s. |
| `dream.js` | The whole story (see its header). `phase` dream → morning → house → city. `talk([[who, text]], then)` conversations (one that starts during another waits in `talkQueue`: owner said "things are playing when they are not meant to yet"; `talking.on` freezes play, click/Space = next line), `goal(text)` line under the HUD, `partner` (follows you, `updatePartner`; IT ignores the partner), `boss`, `startDream`, `dollWarns`, `startMorning`, `enterHouse`, `foundClue`, `foundFrontKey`, `goOutside`, `useTower`, `findFamily` (Ward: the family is dead; the doll is their daughter's soul. The owner checked with their dad, who allowed the chapter names and dead people. Keep it sad and not gory), `doorShut(to)`, `storyUse(spot)`. `redEyes` on the house pictures. `setReal(0-3)`: the dream city leaks into the house with each clue. ⏭ Skip once seen (stores `'dreamSeen'`, `'workSeen'`). `zoneOf(room)`: city / day / house. |
| `song.js` | Owner: "make a hospital where you enter and you hear a song from the doll". In rooms with `song: true` (hospital, ward) the doll always waits and sings: original waltz `SONG_TUNE` on a music box, `SONG_WORDS` (the owner's own lyrics, keep them) spoken by `jenny_dioco`, ♪ over her head. Within 1.4 tiles she stops and vanishes (`song.hushed`, reset by `moveDoll`). Background music ducks. |
| `mummies.js` | Owner: "a bomb comes down and made some monsters wrapped in toilet paper and coverd in red and if you go close to them they spray sand". `dropBomb` (cartoon bomb, in the dream Square and the real Street), `mummies` wander the city, puff sand within 2.1 tiles: `sandT` = sandy screen + slow walking; stepping back dodges it. Red = paint, not blood. `clearMummies()` between phases. |
| `chapters.js` | 20 chapters; the **names are the owner's own** (`CHAPTERS`, keep them). `chapterNow()` works out the chapter from the story state, `startChapter(scene, n)` jumps anywhere, 📖 menu, stores `'chapter'` / `'chapterMax'`. 1 = whole dream, 2 alarm, 3 the doll sings in your home and tells her secret (`dollSecret`: "she was someones soul trapped in a doll"), 4 boss, 5 house + SLAM, 6 `startRun`, 7-9 clues, 10 basement, 11 front door, 12-14 city, 15 the family, 16-20 `finale` 1-5. Owner: "the end is when the monster chases you because you wont play hide and seek" (`wontPlay`, run to the van, `storyEnd`). The old teddy ending was replaced. |
| `frights.js` | Owner: "do you have any very scary things we can add", "all of them they are to good". 7 frights (the stone statues were removed: "make the stone statues gone they are to annoying", don't bring them back), once per story (`frightDone`), only when `veryScary` (store, on by default) and `calm()`: mirror (hall), wrong partner (after clue 1), lights out with eyes (after clue 2), phone with your own voice (kitchen, after clue 1), new picture of you (hall, after clue 2), under the bed (hide in a bed), the song without the doll (nursery); then also footsteps after yours, writing on the wall, empty pictures, counting down outside, and a ghost (`spook`) that only your flashlight shows, once per story for under a second. One button (title + Options) steps through 3 levels: 🙂 A bit / 😱 Very / 💀 ULTRA SCARY (owner: "make a button saying ultra scary wich means its super duper ultra"; `ultra()`, store `'ultraScary'`): darker, frights repeat, faster IT (still slower than you), shapes in corners, `faceInTheDark` (only if Boo face is on). `fright` freezes player and monsters; `beginFright(kind, run)` / `endFright()`; `blackWant` darkens (dark.js). Slow fades only, nothing is lost. |
| `secrets.js` | Owner: "do all and more ideas that are super duper scary" (8 story ideas). Doll's name (`DOLL_NAME` 'Kate', the owner's choice; Nursery blanket, store `'dollName'`), 3 tapes (Bedroom, Library, Kitchen), secret room behind the Library shelf (`ROOMS.secret`, no links, IT can't enter) with a 100-year-old drawing of you and the boss's letter (the boss was counting and never found him; IT was a little boy), `ourGhosts` in chapter 3 (owner: "in the 3 chapter they found out the thing writing on the walls was ghosts of themselves"; they warn you and also write in the house), partner's dream (clue 2, chapter 18), `goodbye()` sets the doll free in both endings, why the boss ran (owner: "you have to find clues to find out what happend and i liked it where someone was counting with the boss"): 4 ✨ clues, store `'bossClues'`, `solveBoss`; the other voice is the crawler; the chandelier (owner: "make a chanedelier drop", Hall, once after clue 1, lands on the table, nobody hurt); `wonderAboutMusic` (owner: they hear the music and "wander whos playing it"; once per place, the music stops when they ask); chapter 20 Yes/No (`askToPlay`): No = chase, `finish(scene, false)`; Yes = `playSeek`, `seeking`, `foundHim`, secret end. |
| `old/maze.js` | **Not loaded.** The battery maze of chapter 10. The owner had it made, then said "erase the maze". Don't bring it back unasked. (`isAlone` now lives in `secrets.js`.) |
| `crawler.js` | **Skitterbone** (name picked for the owner: "you name it something ultra scary"; first said in the boss's torn page). Owner: "make a monster that crawls on the floor that was counting with the boss and the family that died was the bosses family". It also plays the music ("make it so that the crawler is playing the music aswell"): music box on its back, `music.near` = louder when close, `musicReveal`. The voice in the dark, `crawlerVisit` (fright 'crawl' and `solveBoss`). The Hill family are the boss's own family (hint in the office, the letter, a photo in chapter 15, both endings); they hid from the crawler, not from IT. |
| `hints.js` | Owner: "make my partner do hints". 💡 Hint button while a clue, key or fuse is hidden: first the room, then the furniture; your partner also hints alone after a minute (`HINT_WAIT`). |
| `bonus.js` | Owner: "make a option when you press chapters once you completed the story there is a bonus chapter", then "make more chapters for all of them in the order you said them". ⭐ BONUS in the 📖 menu (locked until `storyDone()`; each one opens the next, store `'bonusMax'`; New Game keeps both). 1 you are Skitterbone (find 3, avoid the partner's flashlight), 2 Kate's story, 3 the boss as a kid, 4 the happy party, 5 one more dream (goals written backwards, "you never woke up"). `phase` = `'bonus'` and the `bonus` object (label/use/shut/run/hud/night) switch the normal story off; `cast` = its people; `clearBonus()` puts everything back. |
| `bonus2.js` | Owner: "do all of them in the order and connect all of the chapters together into one big chapter". Bonus 6-12: letters (you wrote them asleep), the toymaker (Skitterbone was his toy and joins your team), the boy's name (`BOY_NAME` 'Max', the owner's choice), partner's secret (freeze when he looks back), Toilet Paper King, under the city (mirrored other you), the phone call (3 dolls, Skitterbone's big sister, to be continued). 🎬 THE BIG CHAPTER (`startBig`, store `'bigPart'`) plays all of them (31 now) in a row with `BRIDGES`; the end of chapter 20 leads into it. Rooms with `extra: true` are only for these; the toy shop door in the Street is closed in the normal story. |
| `bonus3.js` | **Owner: "make rattlegrim always bad": never let her turn nice.** (She only pretends to sleep at the end of 18; in 20 the "HELP ME" door is her trap and she helps THE END.) Owner: "do all of your ideas and choose a very scary name for the big sister" = **Rattlegrim**. Bonus 13-18 (Part 3): she hunts you while you save her 3 dolls (Rose, Daisy, Ivy), their songs (`simon`: copy the notes), the empty fair (stop the carousel's unicorn), the night school (hide under a desk when the bell rings; owner: "make the ghost teach lock like a actual teacher" = `makeTeacherTexture`: bun, glasses, book, ruler; `TEACHER_NAME` 'Miss Mia', the owner's choice), the ghost train (something strange? go back, else go on; `STRANGE`), the other me (mirrors, quiz, last lullaby; Rattlegrim falls asleep). Rooms fair, school, train. New bonus chapters: push to `BONUS` and `BRIDGES`, add to the list in `startBonus`, and let `bonusOpen` open the first new one. |
| `bonus4.js` | Owner: "i like it add it to the extra chapter". Bonus 19, the hotel with no room 13: lobby (the hotel man has no reflection), the lift stops on floor 13, a clock from 12 to 1 (`HOTEL_TIME`; too late = half an hour back), upside-down room (3 riddles), rain room (3 taps, each also turns the next), your own room with the suitcase; the hotel man (`CLERK_NAME` 'Estaban', the owner's choice and spelling) is free when you say thank you (hint in the guest book). Ends with a lift button that says BEYOND (the start of a next idea). |
| `bonus5.js` | Owner: "make a chapter for when you press beyond". Bonus 20, BEYOND: where finished stories go. The monster is the words THE END (floats after you, always slower); 3 ✨ in each of 4 places wake up Kate, Skitterbone, Max and Rattlegrim; then the screen is a window and the PLAYER is the one behind it (they moved your feet and sent the letters; owner: "make it a scary secert" = `theSecret`: knocking, hands and writing on the inside of the glass, everybody's eyes on you, only on 😱/💀, 💀 adds giant eyes; then Kate says sorry); the THE END button runs away and turns into THE BEGINNING. No camera or microphone, only words. |
| `bonus6.js` | Owner: "more scary ideas", "do all of them in order". Bonus 21, the countdown doll: a doll in every room counts down 8 frights: doll, old TV, extra door, wrong shadow, birthday party, camera (3 photos = 3 numbers of the lock), voice in the fog (a second partner, avoid him), the last bed (you). On 🙂 the figure is Kate being silly. |
| `bonus7.js` | Owner: "do all of them in order". Bonus 22, the eleventh scarecrow: museum of masks, the radio, the lighthouse, puppet theatre, the lost dog, the scarecrow field (10, then 11, then the owner's own idea: "you count the scarecrows again and theres 9": two stand behind you). The tall dark figure of bonus 21 followed you to give back your shadow: kind, not bad. `DOG_NAME` 'Pluto', the owner's choice. Rooms with `open: true` have no walls. The bonus menu has pages of 12. |
| `bonus8.js` | Owner: "any more terrifying horror ideas", "do all of them in order". Bonus 23, the tiny house: lift game, copy of Cody, X-ray, the book about you, under the ice, baby monitor, model house (turn game `TINY`, `tinyChase`), the dark that eats lights. Secret: Kate was playing with the doll house in the Nursery; the dark is her blanket. |
| `bonus9.js` | Owner: "do all of them in order". Bonus 24, the fourth friend: music box, foggy mirror, old video, swap the toys, taxi, whispering forest (trees walk when you look away), campfire. Secret: Suzy's forgotten imaginary friend (`FRIEND_NAME` 'Lily', the owner's choice). Owner: "make a horror ending": on 😱/💀 the fire goes out, everybody you met opens their eyes ("you made us all up, and now we are awake"), and next morning Suzy's reflection stays in the mirror and waves at the player; 🙂 keeps the cosy ending. The bonus menu page 2 is full: number 25 starts page 3 by itself. |
| `bonus10.js` | Owner: "do all of them[exept number 10]in order" (number 10 was a monster book: not wanted now). Bonus 25, the wrong Suzy: you are the reflection, mirror town, two Suzys, the coat, knock back, the balloon, night supermarket, 13th step, class photo. 🙂 ends happy, 😱/💀 the wrong one comes home (badge "yzuS"). `picKit(scene)` = helper for close-up pictures, use it for new chapters. |
| `bonus11.js` | Owner: "all of them" (10 ideas). Bonus 26, Good Boy, Pluto: you play as Pluto (`B.dog`: dog sprite over the hidden player, WOOF button), follow the gold smell, what dogs see, bark Suzy out of the mirror; then as Suzy: lost and found box, steps upstairs, statues, empty pool, backwards clock, tomorrow's newspaper. Secret: the old lady without a smell is Suzy at 80, from the upstairs that is not built yet. 😱/💀: "I thought that was YOU", always one more floor. |
| `bonus12.js` | Owner: "in the wrong suzy chapter there are to boses actullaly dose this give you an idea" and Suzy finds out "at the door". Bonus 27, The Other Boss (the second boss in bonus 25 was a mistake and is now the start of this story: leave it in): two coffees, the door, whisper to Pluto, four days with one more double (blink, shadow, ruler hand, ball), the archive at night, the photo. Secret: the other boss is the brave part that stayed behind when the boss ran away as a child. 😱/💀: the same door again, and Suzy comes to work: you are the other one. |
| `horrorart.js` | Owner: "make it super scary even the art ghraphics". The look of the whole game on 😱/💀 (`horrorLook`, 🙂 stays cosy and it switches at once with the button): dark breathing edges, film grain, `drawGrime` (damp, cracks, cobwebs, scratches, soot hands: never blood) on all night rooms, hollow portraits, `itTex` and `crawlTex` repainted in place (IT is thin with a long hollow face; its eyes must stay at px 30 and 39, 13.5). `paintArt(scene, key, w, h, draw)` = smooth painted canvas picture, made on first use; `ART` has them. Use painted pictures for new chapters. |
| `bonus13.js` | Owner, after 8 ideas: "make it super scary even the art ghraphics". Bonus 28, The Lady in the Painting: the empty desk (4 children: Ben, Rosa, Finn, Ella; Miss Mia skips Suzy), red light green light, the package, the sleep recording, the painting, the last candle, knock knock, Pluto will not come in (5 differences). Secret: the thing in the box hid from HER; she paints people away because nobody painted a face for her, so you do. 😱/💀: Suzy is in the painting and comes nearer each time you look. |
| `bonus14.js` | Owner: "more horror stories more creepy", "do all of them in order". Bonus 29, Room Number Eight: under Suzy's bed (small Rattlegrim hides, click where), the babysitter (Suzy little, 8-legged shadow), Channel 0, the button shop (follow the thread), one more room (count the doors), the voicemail from tomorrow (a fake), the bus at midnight (eyelids close), the birthday nobody remembers. Secret: whoever Rattlegrim hides is forgotten by everybody; "Found you!" breaks it. She stays bad, locked in room 8. 😱/💀: a year later the cake says SUZY and Cody does not know her. The birthday girl is `BDAY_NAME` 'Stella', the owner's choice; she forgot her name and remembers it when you find everybody. |
| `bonus15.js` | Bonus 29 ends with a door number nine; what is behind it? Owner: "something scary". Bonus 30, Door Number Nine: you are Cody and forgot Suzy (Pluto remembers), the dark where the thing moves only when you move (6 things; it counts seven to one and opens more eyes), Suzy forgot who she is, ZERO: close your eyes and follow Pluto's woof, Rattlegrim at the door (say "SEVEN"). Secret: Rattlegrim always stops at "eight" because the nine-eyed thing counts the rest and she is afraid of it. 😱/💀: count the eyes in the new photo. The thing is `NINE_NAME` 'Nocturnine' (owner: "you think of a scary name"). |
| `bonus16.js` | Owner, after 8 ideas: "do all of them in order". Bonus 31, The Missing Eye: the doll moves, the smiling people (keep the smile bar up), the bath (tug the plug), the camera (you only see it in a photo), two barks (three = the danger is YOU), the new kid (staring game; a kind ghost, `KID_NAME` = no name yet), the corn maze (stand still when the corn shakes near you), the stone (your own handwriting). Secret: Nocturnine's ninth eye hides in Suzy. 😱/💀: it saw the player too. `bonus.noHaunt = true` keeps `haunt.js` away in a hard part. |
| `haunt.js` | Owner: "make it super scary because some friends played the game and didnt find it scary". Why it was not: the caught face was silly even on 💀, and nothing happened in the first chapters. Now on 😱/💀 in EVERY chapter: real jump scares (`bigJump`, `HFACE` painted faces, `Sounds.jolt`; also in `jumpScare` and `tryAgain` when a monster catches you), Nocturnine follows you (2, 5, 9 eyes, then it jumps), `CREEPS` (steps, fingers round the screen, whispers, lights die, a fake scare), darker rooms, creepier IT lines, scary title. 🙂 has none of it, and Options → 👻 Jump scares: Off stops the big faces. One picture, slow fade, never flashing; the jolt has a volume limit. Chapters can start a scare any time nobody talks and no fright runs. |
| `again.js` | Owner: "make it so scary thatwhen i play it a second time i am still scared". Only on 😱/💀 and only in chapters you played before (store `'times'`): 9 extra scares (`AGAIN`) at random times from a shuffled bag (`'againBag'`), which know that you came back: words that count your plays, eyes, somebody nearer, a copy of you that walks where you walked last time (`'oldSteps'`), your partner, a false pause, a false end, footprints, a lying goal line. Wraps `updateFrights`, `resetStory`, `endFright`. New Game keeps its stores. |
| `pluto.js` | The owner's dog Pluto ("you decide" if he comes along). After bonus 22 (store `'pluto'`) he follows you in the 20 story chapters (owner: "pluto is in the 1 and 2 chapter", so also in the dream, as a bluish dream dog; not in other bonus chapters) and barks at a hidden clue in the same room after 8 seconds (`SNIFF`, uses `hintTarget`). Click = woof. |
| `title.js` | Title screen (`titleOpen` freezes the game): ▶ Play (continues the saved chapter) / 📖 Chapters / ✨ New Game / ⚙️ Options. `openOptions(scene, depth)`: sound, music, full screen, boo face, very scary. |
| `pause.js` | Pausing stops ALL sound (owner asked; `Sounds.hold`): voices freeze mid-word and go on after Resume; `talkAgain()` asks again for one that was still loading. Esc or ⏸ → `gamePaused`: ▶ Resume / ⚙️ Options / 🏠 Title. |
| `game.js` | `GAME_TITLE`, `currentRoomKey`, Phaser config (800×600, FIT, pixelArt), `create`/`update`. |
| `devserver.py` | No-cache server, **only serves game files** (index.html, root *.js, assets/ media). `GET /tts?v=<voice>&t=<text>` → Piper WAV (cached, 160 chars max, 404 if missing), `GET /tts/options`. |
| `tools/` | `get_voices.sh` (Piper + 22 voices, skips if installed), `make_dog_sprites.py` (5 breeds × 18 frames), `make_bunny_sprites.py` (5 coats), `test/lib.sh` + `test/smoke.sh`, `test/bonus.sh` (helpers for robots that play a chapter), `test/sheet.py` (many screenshots on one picture).. |

## Conventions

- Depth: floor 0, rugs 5, walls 10, furniture and people 100+x+y,
  darkness 1300, glowing eyes 1310, door labels 1400, bubbles 1450, HUD 1500, pause 4000, title 5000.
- Draw static scenery once. If the world gets big, cull off-screen
  Graphics: see `cull.js` in the old game.
- Timers in frames, whole numbers, `<= 0` checks.
- Big buttons, few words, emojis. Show results as screenshots.

## Git: commit and push yourself

A grown-up moved the game here (2026-12-26): the parent folder is one git
repo (branch `main`, remote `origin` on GitHub) with `ScaryGame/` and
`GiveAHomeRehome/` in it. They asked for commit + push "as needed", so
**no need to ask first**:

- After each finished change (a feature, a fix, a new name): test it (`make test`
  prints PASS, plus a robot for the new part), then commit and push. Never push
  something half finished or broken: the repo's `index.html` links to the games
  as web pages, so a push may change what people play online.
- Only add this folder: `git add -A .` from `ScaryGame/`, look at
  `git status`, then `git commit` with a short plain message and `git push`.
  Leave `../GiveAHomeRehome` alone unless the task is about it.
- Push refused? `git pull --rebase`, test again, push. Never force-push, never
  rewrite history. If there is a conflict you cannot safely solve, stop and ask.
- Never commit names, email addresses, passwords or other private things
  about the family. `test-shots/` is ignored: keep it that way.
- Tell the owner in a few words ("Saved on GitHub! ✅").
