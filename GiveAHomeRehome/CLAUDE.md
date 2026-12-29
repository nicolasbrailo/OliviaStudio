# Give A Home, Rehome — notes for agents

A browser game: an isometric cat shelter where you look after cats (feed them at
meal times, give them beds, clean up after them, pet and play with them).
Plain HTML + vanilla JavaScript on **Phaser 3.80.1** (loaded from the jsDelivr CDN).
No build step, no package manager, no tests.

`context.md` is an older design note and is **out of date** (it describes a
single `game.js`, random cat names, an emoji litter box). Trust this file and
the code instead.

## Where the game is going

The owner plans to turn this into an **adoption centre / vet**: made-up people
(NPCs) will come in, choose a pet and **name it**. Consequences already in the code:

- **Cats start without names.** Do not add random names back (this was asked
  for explicitly, twice). `Cat.name` is `null`; `Cat.label` shows the name if
  set, otherwise the coat ("Tuxedo"). The constructor still accepts a `name`.
- Coats (fur patterns) persist between visits; names saved by older versions
  are deliberately ignored. When adopters start naming cats, set `cat.name`,
  call `saveCats(cats)`, and pass `saved.name` back into `new Cat(...)` in
  `create()` (game.js) — it is currently not passed on purpose.

## Running it

- `make localserve` → `python3 devserver.py 8000` (a static server that sends
  `Cache-Control: no-store`). Open `http://127.0.0.1:8000/`.
- `index.html` also loads every script with a `?v=<timestamp>` query, so a
  normal reload always gets fresh code even from a server that allows caching.
- **Caching bit us repeatedly**: the owner kept seeing old behaviour (names,
  no dining room) because Firefox ran stale cached scripts. If the owner says a
  change "didn't work", first check they are running the current code
  (hard reload, Ctrl+Shift+R) before debugging the logic.
- All work so far is committed on `main` (2026-12-21) but **not pushed**:
  the GitHub copy is old. Ask before committing/pushing.

## Files and load order

Scripts are classic (non-module) scripts sharing one global scope, loaded in
this order (see `index.html`): `iso.js`, `classes.js`, `cattree.js`, `garden.js`, `bunny.js`, `dog.js`, `smallpets.js`, `aquarium.js`, `farm.js`, `reptiles.js`, `sound.js`,
`room.js`, `furniture.js`, `ui.js`, `cabinet.js`, `roomtools.js`, `keeper.js`, `people.js`, `home.js`, `decor.js`, `wardrobe.js`, `partner.js`, `shop.js`, `town.js`, `player.js`, `stella.js`, `phone.js`, `talk.js`, `reception.js`, `meetups.js`, `staff.js`, `calendar.js`, `boss.js`, `bathroom.js`, `kittens.js`, `catmenu.js`, `cleaner.js`, `carer.js`, `photo.js`, `depth3d.js`, `drive.js`, `countries.js`, `world.js`, `bedtime.js`, `leomenu.js`, `shopping.js`, `places.js`, `replies.js`, `snowfun.js`, `sit.js`, `title.js`, `story.js`, `unlocks.js`, `expand.js`, `stellamenu.js`, `packing.js`, `voice.js`, `lang.js`, `online.js`, `pause.js`, `jobs.js`, `wedding.js`, `baby.js`, `abroad.js`, `cinema.js`, `visit.js`, `call.js`, `music.js`, `pizza.js`, `cull.js`, `game.js`. Top-level `let`/`const` in
`game.js` (e.g. `cats`, `ROOMS`, `currentRoomKey`) are visible to the other
files at runtime because they are only used inside functions called after load.

| File | What's in it |
|---|---|
| `iso.js` | `ISO.toScreen(gx, gy)` / `ISO.toGrid(sx, sy)`. Tiles are 64×32. Grid x goes down-right, grid y goes down-left. `toGrid` floors; for fractional grid coordinates use the formula inline (see `wandToy.groundGrid`). |
| `game.js` | Phaser config, globals, `CAT_TYPES` (coats), `ROOMS`, game clock + `MEALS`, room-to-room door transition (`goToRoom`), cat save/load (`localStorage`), `wandToy`, scene `preload`/`create`/`update`, camera controls, cat hover/click. |
| `classes.js` | `Food`, `Bed`, `Carpet`, `LitterBox`, and `Cat` (all cat behaviour — by far the biggest file). |
| `cattree.js` | `CatTree`: the cat tree tower and the scratching post, their drawing, pompoms, peeking eyes. |
| `garden.js` | Back garden lawn decorations (`createGarden`) and `GardenToy` (balls, toy mouse, crinkle tunnel), in `gardenToys`. |
| `bunny.js` | The bunnies' three rooms (furniture, toys), `BunnyFood` (dropped carrot/lettuce/hay) and `Bunny` (routing between its rooms, hop / eat / flop / hide / binky / nudge / tunnel / dig, pettable), in `bunnies`. |
| `dog.js` | The dogs' three rooms (beds, rope/bone/tennis-ball `DogToy`s, bowls, kennel, dig patch), `DogFood`, fetch (`throwBall`, `fetchBall`) and `Dog` (walk/run, sit+pant, eat, sleep curled in a bed, carry/chew/shake toys, play bow + chase, zoomies, dig, sniff, bark, petting → belly-up), in `dogs`. |
| `smallpets.js` | Hamster/gerbil/mouse area: rooms (hamster house, shared nest box, wheel, tube, sand bath; bowls + water bottle; sandbox + log), `SmallFood`, `ExerciseBall` (`exBall`), `SmallPet` (dash-and-sniff walking, groom, look-out, gerbil thump, hamster cheek-pouch hoarding, wheel, tube, sand bath, dig, drink, sleep hidden at home, day/night sleepiness), in `smallPets`. |
| `aquarium.js` | Keypad door (code `AQUARIUM_CODE` = 8425) in the cats' dining room, the aquarium room: big community tank (tetras schooling, danios, guppies, platies, corydoras; plants, bubbles, flakes, night light-off) and a sea monkey tank (brine shrimp swim upside down, jerky leg strokes, babies grow, swim to the torch light, graze food clouds). Drawn in code every frame while viewed. |
| `farm.js` | Barn + paddock (`area: 'farm'`): stalls, troughs, hay bales, nest boxes, perch; mud wallow, dust patch, water trough, haystack, stump. `FarmAnimal` (horse, cow, pig, 2 sheep, goat, 3 hens, rooster) with a day/night routine, `FarmFood` (hay/apple/corn), eggs (click to collect), brush grooming. |
| `reptiles.js` | Reptile House (`area: 'reptiles'`): glass vivariums drawn in code like the aquarium (reuses `drawTankShell`, `meshLid` option): corn snake + ball python (one each, tongue flicks, coil under lamp, shed skin), frog terrarium (red-eyed tree frog at night, 2 dart frogs by day, catch crickets), red-eared slider tank (swim, breathe, bask/stack on dock), Mexican red-knee tarantula (ambush, threat pose). |
| `sound.js` | `CatSounds` (synthesised meow, purr, hiss, bell, bunny squeak) and the 🔊 mute button. |
| `room.js` | Draws a room (floor, back + left walls, title, its doors/cat flaps with mats); the garden gets a fence + brick house wall (`drawGardenWalls`). Door/flap helpers `drawDoorPanel`, `setDoorSpotlight`. |
| `ui.js` | Top menu (foods, beds, mop, scoop, hand, bell toy), generated icon textures, drag-and-drop for all tools, floating text helper. |
| `cabinet.js` | Food cabinets: a cupboard in each dining room + barn, paddock, aquarium, reptile house (`CABINET_SPOTS`); click its doors → close-up of the open cupboard with that area's foods on shelves, drag one out to feed. Foods are no longer in the top menu. |
| `roomtools.js` | Tools and toys inside the rooms (`ROOM_ITEM_SPOTS`): a wall rack (broom leaning beside it; scoop, brush, torch, spray hang on pegs) and a wicker toy basket (bell wand, hay tube, tennis ball, exercise ball). Drag them from there. |
| `keeper.js` | The adoption centre worker you design (name, sex, age, personality, looks) in a designer screen; drawn in code into `keeperTex`; walks about the room you're viewing, pets animals, talks/acts by personality. |
| `home.js` | The keeper's little house upstairs (`ROOMS.keeperHome`, x0 560, `area: 'home'`): bed, kitchen corner, fridge, bookshelf, sofa, rug, tables, day/night window, ticking clock. The keeper sleeps in the bed 22:00–06:30. |
| `decor.js` | Seasonal decorations: a wardrobe in the keeper's house opens a closet panel (Christmas / Halloween / Valentine's Day / Easter / pack away). Decorates the top of every room's walls + a centrepiece in the house and the cats' playroom; saved in `giveAHomeRehome.decor`. |
| `wardrobe.js` | The keeper's clothes wardrobe (front of the house's left wall): try on tops, bottoms, colours, hats, glasses with a preview; "Wear it!" saves to the keeper design. Leo has his own darker wardrobe (`LEO_WARDROBE`, left wall between the sofa and hers, '👔 Leo's clothes'): `openWardrobe(scene, 'p')`; `wearClothes(scene, who, clothes)` saves + rebuilds the texture. Owner asked for "more boy clothes" in it: `KEEPER_OPTIONS` got tops Shirt & tie, Football shirt, Checked shirt, Polo, Blazer, Puffer jacket, Vest (drawn in `drawKeeperAnime` only), hats Beanie + Bucket hat, colours navy/khaki/maroon/black/grey and khaki/grey/dark-denim bottoms (appended, so old saves keep their indexes). Leo's panel skips skirts, dresses, pink and the beret (`allowed`). **Costumes** (owner asked for Halloween, Christmas, Valentine's Day and Easter costumes): `COSTUMES` row in both wardrobes (🎃 witch / Leo wizard with cape, 🎅 Santa, 💘 hearts + heart headband, 🐰 pastel + bunny ears); 🤡 April Fools: jester (red top, yellow bottoms, 'Jester hat' with bells, zigzag collar, red clown nose; costume 'jester'). '👕 Normal' restores `before`. Design field `costume` draws the details in `drawKeeperAnime`; new hats Witch hat / Santa hat / Heart band / Bunny ears (`TALL_HATS`: `makeKeeperTexture` adds 14 px on top of each frame, feet stay at the bottom) and costume colours appended to `shirt`/`bottoms`. Shop clothes take the costume off; pyjamas ignore it. |
| `partner.js` | The keeper's boyfriend/girlfriend (designed in the keeper designer, `who = 'partner'`, '💕' top-bar button), lives in the house; nightly goodnight kiss, then sleeps beside the keeper. Adults only (partner 18+, hidden if the keeper is under 18). |
| `shop.js` | Shopping trips: the keeper or partner leaves by the house door ("Need anything?"), is away ~25–45 s (note by the door; the keeper is then in no room), comes back with bags and refills the fridge. |
| `town.js` | The town outside (`area: 'town'`): High Street (x0 640: road, cars + bus, traffic lights, zebra crossing, tunnel, shop fronts), Park (690: pond + ducks, fountain, swings, slide, ice cream cart), Airport (740: runway, terminal, a plane that boards, taxis, takes off, lands). Passers-by are `TownPerson`s drawn with `makeKeeperTexture`. Moving Graphics are drawn once and moved (`noCull`). |
| `player.js` | You walk the keeper: click the floor or arrow keys/WASD (one grid axis per key); a door mat takes her through (`goToRoom`); the aquarium door opens the keypad. `k.player` counts down 60 s after input; at 0 her own AI (jobs, shopping) takes over again. **🤖 Autopilot button** (owner asked; bottom bar left of 📷, `autopilotButton`): On = as before; Off = `k.player` never drops below 2, so she never moves by herself (`keeperDecide` never runs, every "you're steering her" check holds). `setAutopilot`, saved in `giveAHomeRehome.autopilot`. |
| `stella.js` | "👀 Stella's eyes": a 2nd camera (`eyesCam`) draws scroll-factor-0 UI unzoomed while the main camera zooms (1.8) on the keeper; cull.js assigns `cameraFilter` per object (split off during door transitions). Use `worldOf(pointer)` (ui.js), never `pointer.worldX`. To-do list + coins (`giveAHomeRehome.coins`), the shop till (`SHOP_ITEMS`), giving flowers to the partner. 🏙️ Town button. |
| `phone.js` | 📱 button (bottom right): the keeper's phone. 💬 Messages (partner, Mum, Dad, Grandma, Mia, Jay: ready-made texts or ✏️ your own; replies after "• • •"; texts to the partner can make him cook/shop/come upstairs; contacts text her now and then, unread badge; saved in `giveAHomeRehome.phone`) and 🛒 Shop (delivered: groceries, pizza for two, flowers, teddy, cake). |
| `talk.js` | 💬 button / Enter: type what the keeper says; whoever is near (partner, Mo, a passer-by) answers via keyword replies (`chatReply`, also used for typed phone texts). Uses the browser's own keydown events: Phaser's keydown arrived twice per key for typed text. |
| `reception.js` | Front reception (x0 790, `area: 'centre'`: desk, waiting chairs, "Adopted!" board) and Paws Café (x0 820: counter, tables, barista, customers; walk to the counter → buy a treat). Adopters: a made-up person comes in 09:00-18:00 wanting a cat/dog/bunny/small pet; walk behind the desk → adoption form, pick the animal, they name it and take it home (removed from its list + save; the game refills empty places with new rescues on the next load). +15 coins. On autopilot the keeper does it herself. Saved: `giveAHomeRehome.adoptions`. | **People bring pets in** (owner asked): 35% of visitors carry a pet (`spawnGiver`, `GIVE_LINES`: found a stray, moving house…) of an unlocked kind; behind the desk → '📥 A pet needs a home' (`openGivePanel`) → `acceptGivenPet` adds a new Cat/Dog/Bunny/SmallPet in its playroom and saves it (+5 🪙; Rosa or autopilot do it too). Loaders keep extra saved pets up to `GIVE_MAX` (cat 8, dog 7, bunny 6, small +2 per species).
| `meetups.js` | Elly meet-ups use her pink look (`friendTexture('elly')` → 'ellyTex') and her own chat; unknown contacts get a chat with their own name (owner saw Elly called Mia). Invites with a time ("Meet me at the park at 13:30!") by text, or yes-with-a-time when you suggest one (ready-made texts or typed words: park/café/coffee/airport/meet). At that time the person (own look per contact) waits there ~2 game hours; walk up to them → they chat and hug (+5 coins); missed → "I waited…" text. Partner meet-ups hide him at home (`partnerWhere() === 'meet'`). | Places you can't go yet (café not bought, airport before Leo) become the park (`openMeetPlace`; owner saw café invites with no café).
| `staff.js` | Staff in the keeper's uniform colour: Rosa (receptionist; does the adoption form herself if nobody helps for ~20 s, `completeAdoption(…, 'Rosa')`), Kim (barista) and Ben (waiter) in the café, and care workers Sam + Nadia who take plain chores/messes from the to-do list (`helperCanTake`, shown "👷 Sam") and do them in that room (timed when not watched). Only the keeper's own jobs give coins. |
| `calendar.js` | Real dates (every load starts on the real date, owner's wish; +1 per game day while playing; `giveAHomeRehome.calendar` keeps which celebrations were done; clock shows "Fri 25 Dec"), 📅 month panel. Special days (`calendarEvents`): Christmas Eve/Day, NYE (fireworks 21-22h outdoors), New Year, Valentine's, Easter (egg hunt in the cats' garden), Halloween, keeper's birthday **6 Aug**, partner's **1 Jan** (owner's dates), **April Fools' Day** 1 Apr (prank texts, banner suggests the 🤡 costume), the **baby's birthday 10 Apr** (owner's date; only once there's a baby: banner, texts, +15 🪙, the baby is 🥳 that day). 07:00: banner, family texts, gift coins. Decor follows the season (`seasonOf`, only when the season changes). Holidays away on 25 Dec + 1 Jan (Snowy Mountains) and 6 Aug (Sunny Beach): 08:00-19:30 the keeper (+ partner as a walker) are in `ROOMS.holiday` (x0 870, redrawn per trip, door from the airport only usable then); staff cover. |
| `boss.js` | Elly, the keeper's boss, dressed all in pink (`ELLY_DESIGN`; pink was added to `KEEPER_OPTIONS.bottoms`). Every few game hours (10:00-17:00, not on holiday) she texts, walks into the keeper's room if you're watching it (centre/animal areas), says hello, checks her clipboard: ≤1 mess → +10 coin bonus, more → "Tut tut!". Otherwise she texts how it went. Also a phone contact ('elly'). No visits while she's abroad, on holiday, at the shop or driving (owner saw Elly treat Argentina as the adoption centre). |
| `kittens.js` | The keeper's own kittens **Mars (boy)** and **KitKat (girl)** (owner's names), living in the house only; not in `cats`, never adoptable. Cat sprites at 0.95 scale, coats saved in `giveAHomeRehome.kittens`. Wander, chase + pounce, follow the keeper, nap on the rug, sleep on the bed at night, click to pet (purr). Bowl by the wardrobe: "🐟 Feed Mars and KitKat" at breakfast/dinner (walk to the bowl, or she does it on autopilot). Litter tray in the house (`KITTEN_TRAY`, scoop job when dirty ≥ 2), dirtiness `dirt` → "🛁 Give Mars a bath" at the mini bath in the bathroom (`KITTEN_TUB`; the kitten sits in it while she washes), meter above the needs meters. | Their bowl, litter tray and kitten bath are hidden until you have the kittens (`showKittenThings`, owner asked).
| `bathroom.js` | Toilet meter at 0 → `weeAccident` (owner asked): puddle, blush, clean meter drops, "🧽 Mop up the puddle" task; someone always mops it (`weeMopper`: Leo after Stella, Stella after Leo or her own on autopilot; if you steer her the job waits for you/staff/Dot; unwatched it gets done after a while); out of sight they found a loo. `ROOMS.bathroom` (x0 950, area 'home', door in the house's back wall x = 570): bath + shower + pink curtain, toilet + folding screen + "occupied" tag, sink + mirror. Needs meters bottom-left (keeper + partner: 🚽 toilet, 🛁 clean, 🪥 teeth; teeth drop at 21:00 so both brush before bed). Low → to-do item; walk her to the fixture (keeper job via `bathJob`); autopilot goes herself (`bathroomDecide`; from the house she pops through the door, `k.bathAway`). Partner trips: `bath.p`, `partnerWhere() === 'bath'`. Nobody is ever shown on the toilet or in the shower. |
| `catmenu.js` | Click a cat (shelter `Cat` or a `Kitten`) → buttons: 🪶 Play, 🤲 Pick up (carried in her arms; then Put down), 🛋️ Put on lap, 🛏️ Put on bed (nearest free cat bed in the room; kittens: her bed), ✋ Stroke. The keeper walks over when in that room. `cat.held` pauses the cat's own update (`updateHeldCat`). |
| `cleaner.js` | Dot the cleaner, Mon-Sat 10:00-14:00: takes house/bathroom jobs from the to-do list ("🧽 Dot"; not kitten baths), else vacuums/dusts; keeper and partner skip house chores while she's in. Last day of the month as she leaves: $50 paid (keeper's coins if ≥ 50, else the partner). |
| `carer.js` | Priya the animal carer (07:00-20:30): feeding rounds `CARER_FEEDS` (cats at each meal, dogs, bunnies, small pets, farm, fish + reptiles only while viewed) using the real food objects; between rounds she bathes the animal longest since `lastBath` (every 2 game days; walks to it, bubbles). Never Mars/KitKat. |
| `touchkeys.js` | Owner: the keyboard to write did not show up on their dad's touch screen, so a new game got stuck. Big letter buttons (HTML, under the game) on touch screens whenever something wants typing (`typingNow()`: add new typing places there). They send normal `keydown` events, so typing code needs no changes. A real key press hides them; ▼ hides, ⌨️ Type brings them back. |
| `photo.js` | 📷 button: hides scroll-factor-0 UI with alpha 0 (the update loop resets `visible`), `renderer.snapshot`, flash after the shot, polaroid with room + time; "Send to…" → `phoneSend` with a reaction per area/contact. Last 6 kept small in `giveAHomeRehome.photos`. |
| `depth3d.js` | Owner asked "make everything look 3D" (a real 3D engine would be a rewrite): soft shadows under every world Sprite standing on its feet (ellipse pool, depth just under the character), indoor rooms get thick wall caps, a shaded left wall/corner and ambient-occlusion bands at the wall/floor seam. "Make everyone 3D": `shade3dTexture` bakes cylinder shading (lit from the right, rim light on top) into every character sheet (keeper-style textures in `makeKeeperTexture`, animal sheets in `shade3dAnimals`; canvas → `TextureSource.update()`). `LOOK_3D = false` turns it off. |
| `drive.js` | The car in the High Street bay is "Stella & Leo's car": walk to it (or click its tag) → Where to? (park, airport, adoption centre, home, big supermarket 15 🪙 = fridge refilled). Uses town.js car states (`leoCarWanted` returns 'gone' while `stellaDrive`); the keeper is hidden in the car (`driveHide`). **Petrol** (owner asked "you have to refuel the car"): `carFuel` (saved `giveAHomeRehome.car`), Stella's drives use 12% (supermarket 20%), Leo's car shopping 15% (shop.js; no petrol → he walks); < 15% the car won't go; < 25% a "⛽ Fill up the car" job; the pump (`PUMP`, beside the bay) → item card → she fills up (job). Fuel shows on the car's tag and the Where-to panel. |
| `countries.js` | `COUNTRIES`: every country `[flag, name, capital, continent, language, landmark, food]`, `CONTINENTS` (7, Antarctica = research station), `GREETINGS` per language. |
| `world.js` | 🏖️ Beach (`ROOMS.beach` x0 1000, gate in the park's back wall, by car too; sea at the back, waist-deep wading via `setCrop`, swimmers, huts, lifeguard, crab, gulls, ice cream kiosk) and 🌍 world flights: the airport's `world` door opens a map (continents → countries), fly to the capital: `ROOMS.world` (x0 1050, area 'world') redrawn per trip (`drawCountry`: continent skyline, landmark from `drawLandmark`, props, locals greeting in their language, emoji animals, local food stall). `worldHide` keeps her abroad; trip ends via ✈️ Fly home, after 6 game h or 21:30. Visited saved in `giveAHomeRehome.world`. `worldStalls`: walk to a stall → buy + eat (2 🪙). |
| `bedtime.js` | Pyjamas at home 21:30-07:00 and a swimsuit at the beach (`makeOutfitTexture`: design copy with temporary colours pushed onto `KEEPER_OPTIONS`), in bed close together (`bedOffset`) with his arm over her (`updateCuddle`), night ×12 while they sleep (`nightSpeed`, used by `updateClock`), beach day (towel + bag, Leo comes in swim shorts: `partnerWhere() === 'beach'`), Leo watchdog (frozen 25 s → idle). |
| `leomenu.js` | Owner asked: the menu depends on who you play. **Boy** (`playsBoy()`): 💪 Pick up <her name> (`leoAct` 'carry': you lift her, roles of 'lift' swapped) / 🍳 Cook / 🛒 Shop (`startShopTrip('p')`) / 🙋 Help (+ 💍 Propose / 💒 Get married). **Girl**: 💪 Pick up <her name> (`leoAct` 'lift': he lifts her) / 🍳 Cook / 🤗 Hug / 💋 Kiss / 🙋 Help. Older notes: Click Leo → 💋 Kiss / 🤗 Hug / 🙋 Help (takes a to-do job in his room, or makes her tea) / 💪 Pick up Stella / 🍳 Cook (`startHomeCooking`). Uses `catMenu` for closing; `leoAct` scenes override both sprites after their updates. |
| `shopping.js` | Gifts for the partner (till flowers, phone flowers + pizza for two: `forPartner`; clothes 'For <name>') only once they live with you (`livesWithYou()`, partner.js; owner asked). Owner asked: in any shop, clicking an item shows a card (`itemCard`: item, name, price, a line about it, your coins, "Do you want to buy it?" ✔ Yes / ✖ No; clothes: "For Stella" / "For Leo"). Used by the corner shop's till list + clickable shelves/crates/drinks cooler (`makeShopShelvesClickable`, things go in the fridge or her hand), the café, the phone shop, food stalls abroad + the beach kiosk. **Style & Co. clothes shop** (`ROOMS.clothesShop` x0 1100, area 'shop', door x 649 on the High Street where the bookshop front was): rails of tops and bottoms/dresses, folded jumpers, hat + glasses table, two mannequins (whole outfits), changing room, mirror, Lily at the till; buying puts the clothes on (`wearClothes` in wardrobe.js). |
| `places.js` | Owner asked for a post office and Elly's office. **Post Office** (`ROOMS.postOffice` x0 1130, area 'shop', door x 654 on the High Street where the flower shop front was): counter + glass screens, Pat the clerk, scales, parcel shelves, postbox, queue rope, card rack, customers. Walk to `POST_COUNTER` → panel: postcard (1 🪙) / present (5 🪙) to Mum, Dad, Grandma, Mia, Jay (they text back later), stamps, and collect a parcel when one waits (`maybeParcel`: sometimes a morning text "I sent you a parcel" + "📦 Collect a parcel" job; surprise inside; saved in `giveAHomeRehome.post`). **Elly's Office** (`ROOMS.ellyOffice` x0 1160, area 'centre', door in the reception's left wall y 8): pink desk, laptop, chairs, filing cabinet, sofa, trophies, coffee machine, award. Elly sits there 09:00-17:30 unless visiting (boss.js), else "Back soon 💗". Walk to `ELLY_DESK_SPOT` → hello / daily report (≤ 1 mess: +10 🪙) / pay rise (once a day, 30%: +20 🪙) / biscuit. Note: 'ellyTex' must not be remade after her desk sprite exists (crashed the game). **First-time welcome** (owner asked): the designer's ✓ Done on a first visit calls `startWelcome`: Stella starts in Elly's office in front of the desk and Elly (there whatever the time: `welcome`/`welcomeStay`) tells her by her chosen name that the adoption centre is hers, hands over the keys 🔑, banner "Welcome to <name>'s Adoption Centre!". |
| `replies.js` | Owner asked for natural responses: `naturalReply(who, text)` (called at the end of `chatReply`, so typed talk and typed phone texts both use it). Per-person voices (`VOICES`: Leo, Mum, Dad, Grandma, Mia, Jay, Elly, Mo, Lily 'shop', Pat 'clerk', strangers) with moods, likes, what they're doing now (`activityOf`, by time of day; Leo by his real job/whereabouts). Intents: greetings (time-aware), how are you, what are you up to, feelings, love/miss, name/age/favourites/do you like, invitations, can I / do you have, good news, compliments/unkind words, thanks/sorry/bye, time/date/weather, Mars & KitKat, animals, work, food, laughs. Remembers what it asked (`CONVO[who].expect`) and never repeats the last line. TownPersons can set `talkAs` and `name`. |
| `stellamenu.js` | Click Stella → 🍳 Cook (at home: fridge → hob/oven → plates, Leo comes to eat; `homeMeal.by = 'k'`, alone she eats it herself) / 🛒 Shop (`startShopTrip('k')`, from the house) / 🙋 Help (walks onto the first to-do job in her room, else helps Leo's job, else a chore) / 💇 Play with her hair (`leoAct` 'hair': Leo strokes it, then `newHairdo` saves a new style; without Leo she does it herself). |
| `snowfun.js` | Owner asked: the Snowy Mountains get a ski lift and a snowman (`drawSnowFun`, called from `drawHolidayRoom`). Chairlift: base station at the front (x0+8.5), pylons, cable up to a top station on the mountain, 6 chairs going round (some with ⛷️/🏂). Walk Stella to the station (or click '🚡 Ski lift') → she rides up (crouch frame on a chair, no shadow: `sprite.noShadow`), then skis down the flagged piste with spray. Big snowman (top hat, scarf, carrot, stick arms; `drawSnowman`); '⛄ Build a snowman' patch → crouch job → a little snowman (up to 4 a trip). Runs on the scene's 'postupdate' so it can move her after her own update. |
| `sit.js` | Owner asked: click a chair/couch → Stella sits down drinking coffee. `SEATS` per room (house sofa + stools, reception chairs, café chairs, Elly's sofa + visitor chair, park + bus-stop benches); player.js asks `seatAt` before walking; `goSit` walks there, then she sits (crouch frame lifted onto the seat) sipping a ☕ with steam; walking her anywhere or her AI starting something gets her up (`standUp`). Runs on 'postupdate'. |
| `title.js` | **Save slots** (owner asked: New Game keeps the previous game): `saveToSlot` copies every `giveAHomeRehome.*` key except the settings (muted, lang, eyes) into `gahrSaveSlots` (max 6, oldest dropped); '💾 Saved games' lists them (▶ Play swaps: the current game goes into a slot first; 🗑️ asks Sure?). Owner asked: on entering the game, a title screen with ▶ Continue / ✨ New Game / 👥 Friends and Servers / ⚙️ Options (depth 5000+, scroll factor 0). While `titleOpen` the clock is frozen (`updateClock`), keys don't walk her, Enter doesn't open talk, and the first-visit designer waits until Continue. New Game asks, wipes every `giveAHomeRehome.*` key except `muted`, sets `sessionStorage.gahrSkipTitle` and reloads straight into the designer. Friends = `phoneContacts()` with `activityOf`, labelled "📱 <name>'s phone (pretend people)" with no green online dots (owner thought their real dad was playing), 💬 Message opens their chat; right side = the real 🌐 Servers panel (online.js). Options: sound (`soundButton`), camera (`setEyes`), full screen, redesign Stella, how to play. |
| `story.js` | Owner asked: you don't meet Leo until later. New players start single (💕 button hidden until he moves in). `story.days` counts days played (+1 per new date, in play or on a later visit; saved in `giveAHomeRehome.story`). From the **first day** (`MEET_LEO_DAY` = 0, owner asked; always in the park now), 10:00-17:00, a "☕ Pop into Paws Café" job; with Stella in the café or reception (watched) Leo (`story.leo`, a saved random design named Leo, texture 'leoMeetTex') walks in, nearly spills his coffee, they chat and swap numbers ("💕 <name> met Leo!"). Two game hours after the meeting he moves in the same day (owner asked; `story.metAt`; met late → next morning from 07:00) (`partnerDesign` saved, `spawnPartner`) and texts her. Existing games with a partner are unaffected. Meets in the park instead of the café when the café isn't bought. **Kittens** (owner asked: "your boyfriend gives you two cats and you name them"): new games have no kittens; after Leo moves in, '🎁 Leo has a surprise' → in the house he brings a box, two kittens pop out, `openKittenNaming` (type names, 🎲 ideas) → `giveKittens` (kittens.js; names in `giveAHomeRehome.kittenNames`, old games keep Mars/KitKat; kitten logic uses `sex`, never the name). No holidays until Leo lives with her (`tripOn` needs `partnerDesign`). | **Meeting = a bump** (owner asked; then "the person playing actually bumps into them": he strolls round the park paths with a ☕ and a bouncing 👇, a hint says walk into them; the bump happens when Stella gets within 0.6 tiles; on autopilot she wanders into him after ~15 s): he bumps into her (💥, camera shake), she blushes (`loveMoment`: rosy cheeks following her face, the screen turns pink and fills with floating hearts; again at "I'd love that!"), then the game freezes (`freezeGame` in pause.js) and the designer opens in `'meet'` mode (keeper.js: title "💥 … bumped into someone!", no Esc, empty name) so you design his look **and name**; `meetDesignDone` saves it in `story.leo` (`story.designed`), swaps his texture and the meeting goes on with that name; he moves in with that design. The designer ignores a key press that arrives twice; Enter that closes it doesn't open the talk box (`keeperEditorClosedAt`). **Proposal** (owner asked: "after a week he proposes"): `PROPOSE_AFTER` = 7 **days played** after meeting (`story.metDays` = `story.days` at the meeting; `daysSinceMet`; was calendar dates, which jump back to the real date on every load, so the owner saw the week go wrong), 10:00-21:30, both in the house and watched (`updateProposal`) → leomenu.js `leoAct` 'propose': he kneels with a 💍, pink hearts, "Will you marry me?" → 💍 Yes!! / 🙈 Not yet (asks again 3 days later, `story.askAgain`). Yes: `story.engaged`, banner, +20 🪙, texts from Mum/Gran/Mia/Dad; `partnerWord()` says Fiancé/Fiancée.
| `unlocks.js` | Owner asked: start small. New games have only the cats, reception, Elly's office, house, High Street, park and corner shop; 0 coins. `UNLOCK_ITEMS` are bought in the phone's 🏗️ Upgrades app (5 a page): bunnies, small pets, dogs, café, Rosa, Sam + Nadia, Dot, Priya, aquarium, farm, reptiles (needs small pets), the flat's lounge. `roomLocked(key)` is asked by `goToRoom`, `startDrive` and `addTask` (no chores from locked rooms); adopters only want unlocked kinds (`adoptKindUnlocked`); locked staff never appear. Airport/world/beach/clothes shop/post office are closed until you've met Leo (`CLOSED_TILL_LEO`, `metLeo`). **Elly's gifts** (`ELLY_GIFTS`): owner asked: every present is given **in her office**: she calls Stella down (📢 speaker banner without a phone, a text with one; '🏢 Elly wants to see you in her office' job) only while Stella is at home (area 'home') and not visiting anyone/away (meet-up, shop trip, holiday, abroad, driving), 09:00-17:00 while she's at her desk; over 10 coins the 📱 phone (button, battery, texts hidden before), over 40 coins a car (`leoCarWanted` 'gone' before, it then drives into the bay). Old saves (keeper already saved, no `giveAHomeRehome.unlocks`) get everything but the lounge. |
| `expand.js` | The lounge bought with 'Expand the flat' (`ROOMS.lounge` x0 1190, area 'home', door in the house's back wall x0 + 5.4): TV playing cartoons, console, L-shaped purple sofa, armchair, bean bags (all `SEATS` for sit.js), fireplace with flames, balcony door, bookcase, rug, floor lamp. |
| `packing.js` | From 3 days before a holiday (owner wanted to pack early; was 17:00 the day before): suitcases on the house floor + "🧳 Pack" job; packing panel (whose case, items per trip kind, must-have checklist), saved in `calendar.done['<date>:pack']`; `packedForTrip` (from `startHoliday`) → praise + 5 🪙 or "forgot the gloves". No shop trips on a flight morning. |
| `voice.js` | Owner asked for a cute girl voice for Stella and a cute boy voice for Leo: `keeperSay`/`partnerSay` are wrapped to speak the bubble (emojis/*actions* stripped) when you can see them. A natural `speechSynthesis` voice if one exists (pitch 1.75 / 1.3); espeak-ng voices (Linux) are skipped as robotic, so usually `babble()`: soft triangle blips per syllable (Stella ~560 Hz, Leo ~330 Hz), rising on ? and !. Muted by 🔊. Owner then asked for voices like two characters from a real cartoon: not copied (real actors' voices); instead `VOICE_STYLE` makes Stella bouncy and excited (base 600 Hz, quick, alternating up/down syllables, high ends) and Leo calm and polite (290 Hz, slower, steady, gently falling ends); speechSynthesis pitch/rate 1.9/1.18 and 1.1/0.94. Owner asked them to "actually say words": the snap Firefox here has **no speech voices**, so `serverSpeak` fetches `tts?who=k|p&t=…` from devserver.py (espeak-ng via ctypes from `libespeak-ng.so.1`: Stella `en-gb+f5` pitch 99 (owner asked for a cute high voice; also played at `playbackRate` 1.15), Leo `en-gb+m3` slower/lower; `TTS_VOICES`) and plays the WAV through `CatSounds.master` (muted by 🔊; a newer line stops the old one). Order: real browser voice (espeak ones allowed now too) → server speech → babble. **Real voices** (owner asked "no computer"; their dad said yes to installing): the server first tries **Piper** (offline neural speech) from `~/.local/share/gahr-voices` (`tools/get_voices.sh`, not in the repo): Stella `en_GB-jenny_dioco-medium`, Leo `en_US-joe-medium` (`PIPER_VOICES`, slightly slowed), and voice.js plays them at `playbackRate` 1.18 / 1.12 so they sound younger; espeak is the fallback. **voices.html** (owner asked for a page to hear all the voices; `http://127.0.0.1:8000/voices.html`): every voice the server has (`GET /tts/options`: Jenny, Joe, every other Piper `.onnx` in `~/.local/share/gahr-voices` found by `piper_models()` (22 English voices, ~1.4 GB, the dad agreed), and 4 espeak), grouped girl/boy/computer with names in `INFO`, at Normal/Higher/Highest speed (playbackRate 1 / 1.15 / 1.3), big buttons to pick one for Stella and one for Leo → `giveAHomeRehome.voices` `{k: {v, rate, label}, p: …}`, read by `voicePick` in `serverSpeak` (`&v=` + the rate). A picked voice (or only robotic browser voices) always goes to the server first in `speakAs`. localStorage is per address: open voices.html at the same address as the game. **Taking turns** (owner asked "nobody talks over each other"): every server/babble line goes through `queueSpeech` → `nextSpeech` (one at a time, 180 ms gap; a newer line from the same person replaces their waiting one; max 3 waiting; lines waiting over 8 s are dropped); browser speechSynthesis queues by itself (only cancelled when a backlog builds). Leo is only heard when he is in the room you watch and not away (`canHear`: shop/bath/meet/holiday excluded; owner heard Leo when he wasn't there); waiting lines are dropped if the speaker left. Away from the house Leo is a TownPerson walker (beach, holiday, meet-ups, wedding groom, hospital, street car): `townSay` is wrapped so a walker that `isLeoWalker` (texture `partnerTex*`/`weddingPartner*`/`leoMeetTex*` or `talkAs: 'partner'`) in the viewed room speaks with his voice (`speakAs('p', text, force)`); meetups.js `sayW` too (owner: Leo only talked in the house). **Elly talks** (owner: "make Elly talk like Alba higher"): `ELLY_VOICE` = Piper `alba` at playbackRate 1.15 via `voiceLine` (any named voice, queued); `ellySpeaks` fires from the `townSay` wrapper, a `noteTalk` wrapper (boss.js `ellySay` visits, her desk's idle lines) and meetups `sayW`, whenever she (`isElly`: `talkAs 'elly'` or texture 'ellyTex') is visible in the room you watch; call.js uses the same voice. **Everyone talks, no robot voices** (owner asked): `personSpeaks(person, text, direct)` gives every person a Piper voice from `GIRL_VOICES`/`BOY_VOICES` by their look (`TEX_LOOK`: sex/age recorded per texture by a `makeKeeperTexture` wrapper; same voice each time via `hashOf`; children rate 1.3, teens 1.18, over 65 0.95). Hooks: `townSay` (direct), `noteTalk` (rosaSay/carerSay/cleanerSay/adopterSay/cashierSay are wrapped to mark `directSpeech`; other noteTalk = chatter, only voiced when nobody is talking), meetups `sayW`, Lily's `say`; Mo the cashier = john. Every request is `tts?…&real=1`: devserver.py then never falls back to espeak (or a robot pick) and answers 404 instead; `queueSpeech` drops anything without a recording, so no babble beeps; robotic browser voices are ignored. `speakable` squashes stretched words ("Heyyy" → "Hey", owner heard "heiiiii"), OMG/LOL/BRB → words, SHOUTED words → normal case. |
| `lang.js` | Owner asked: languages in Options; "everyone talks like that", then "if you select a language then everything is in that language". `LANGS` (English, Español, Français, Deutsch, Italiano, Português; saved `giveAHomeRehome.lang`). `tr(text)`: phrase + word dictionary (`LANG_TABLE`, longest phrase first; names/emojis/unknown words stay) — rough, not a real translator. **Every Phaser Text** goes through it: `Text.prototype.setText` is hooked (cached; `rawText` keeps the English, `retranslateAll` on a change). Typing boxes set `noTr` (talk box, keeper name, kitten names, invite code). Code comparing a Text's text must use `rawText`. |
| `online.js` | Owner asked for servers to play online, then a lifeguard beach / police station where you "invite friends to help you" (**the owner is nine: keep it simple, big buttons**). 🌐 Servers panel (`drawServersPanel`, pause menu + title): start 🏖️ Lifeguard Beach / 🚓 Police Station / 🏡 Just hang out → invite code like PAWS-42 + link `…/?join=CODE` (opening it joins), or 🔑 Join and type a code. devserver.py keeps games per code (`/mp/host`, `/mp/sync`, `/mp/action`, `/mp/leave`, `/mp/info`; max **4 players**, owner asked; the 5th gets "That game is full!"). Every 0.4 s: name, design, room, gx/gy, frame, last line said; others drawn in the viewed room (`mp_<id>`, 🌐 tag, in uniform on duty games). The host also sends `dutyWorld()`; friends' solves go to the host as actions. Not saved: a reload leaves the game. Player id is new on every load (a duplicated tab copied sessionStorage, so two tabs shared one id and never saw each other). Typing the code you started yourself (`online.myCode`) shows "That's your own game! A friend types this code on THEIR computer" in the panel (owner typed their own code and thought joining was broken). Tested: two browsers, real Esc → Servers → Join, typed lower-case code, ✅ Join! → both see each other. **A brand-new computer** (owner got stuck on "Waiting for friends…"): a join link skips the title screen (`titleOpen = false`), syncs straight away as 'A friend' with no design/room until the designer is done, and the code survives a ✨ New Game reload (`sessionStorage.gahrJoin`); the open panel's 👥 line (`online.namesText`) updates on every sync. |
| `jobs.js` | Lifeguard + police shifts (`duty`, `DUTY`, `INCIDENTS`): '🛟 Be a lifeguard' tag at the beach tower, '👮 Be a police officer' at the lockers in the 🚓 Police Station (`ROOMS.police` x0 1220, area 'shop', door x 641 on the High Street where the bakery front was, now blue). Uniform via bedtime.js outfits ('lifeguard'/'police'). Incidents every ~9-18 s (swimmer 🆘 in the water, lost child, sting, sunburn, litter; robber 🦹 that runs away — catch him → jail cell, lost dog, cat up a tree, tourist, report at the desk, traffic lights): walk onto one (or click it) → +4 🪙. List bottom left + 🛑 End shift. A lifeguard shift opens the beach even before meeting Leo (`roomLocked`). | **Fire station** (owner asked): `ROOMS.fireStation` x0 1250 (area 'shop', door in the park's back wall x 700): fire engine with flashing lights while on shift, pole, helmets, hose reels; '🧑‍🚒 Be a firefighter' → yellow jacket; fires 🔥 (bin, barbecue, leaves: put out with the hose, 💧 spray), smoke, kitten up a tree, duckling in a drain, extinguisher check. Also an online game kind (🚒 Fire Station). `DUTY_HOME` = where each shift starts. **Hospital** (owner asked): `ROOMS.hospital` x0 1280 (door at the right end of the park's back wall, x 704): reception desk, waiting chairs, 3 beds with curtains, X-ray box, medicine cabinet, nurse + receptionist; '🩺 Be a doctor' → white coat + blue trousers; patients at `HOSPITAL_SPOTS` (broken arm, fever, cough, check-up, baby, splinter) + someone who fell off the swing in the park. Police, fire station and hospital share the area **'services'** (own room buttons + hint; boss/paperwork/place lines treat it like town).
| `wedding.js` | Owner asked: "make a wedding after you get engaged". 💒 Wedding Garden (`ROOMS.wedding` x0 1310, area 'town', door in the park's left wall y 10; locked until `story.engaged`): aisle, flower arch, chairs, cake. Wedding day = `story.weddingDate` (2 days after Yes; missed → next day), 09:00-19:00: banner (click → go) + to-do job; guests Mum, Dad, Gran, Mia, Jay, Elly sit, registrar, partner waits at the arch in wedding clothes (`weddingClothes`: white dress + veil / dark suit; the keeper too once there, bedtime.js outfit 'wedding', `story.dressDay`). Walk to `WEDDING_ALTAR` → script: vows, he says I do, 💍 I do! button (autopilot answers), kiss, bells, confetti, `loveMoment`, `story.married`, +50 🪙, texts; `partnerWord()` → Husband/Wife. **Playing a boy** (owner asked): the meeting designer and `leoDesignForStory` make a girl; no automatic proposal: her menu has 💍 Propose (`leoAct` 'askHer': he kneels) and then 💒 Get married today! (`leoDo` 'wed': today before 18:00, else tomorrow), `playsBoy()`. **Honeymoon** (owner asked): the day after `story.married`, calendar.js `tripOn` returns 'honeymoon' → a holiday trip to Honeymoon Island (beach scenery + pink sunset, hut, heart, drinks, "Just Married!" sign, floating hearts; packing as for the beach). |
| `baby.js` | Owner asked: "make a baby after the honeymoon" (kept sweet and simple). married + 3 days from 09:00: news banner + family texts, a cot appears in the house (`BABY_COT`, front right; `showBabyThings`). `story.babyDue` (3 days later) 09:00-20:00: '🏥 The baby is coming!' job → in the hospital a 👶 appears on a bed, the partner is there (TownPerson), hearts, then `openBabyNaming` (👦 Boy / 👧 Girl, type a name, 🎲) → `story.baby = {name, sex, born}`, +30 🪙, texts. At home the baby cries now and then (`BABY_NEEDS`: 🍼 feed / 🧷 nappy / 🎵 rock to sleep): a to-do at the cot (`baby: true`, Dot skips it), done like a chore (+3 🪙); left ~40 s the partner does it. Sleeps at night, no needs on holiday. Click the baby → giggles. Grows a year every 10 April (`story.baby.age`, calendar.js babyBday; 👶 → 👧/👦 from 2, age on the tag); **from 4 a birthday party** (`startBabyParty`: banner, balloons, cake with candles at `PARTY_CAKE`, family + 2 little friends, walk to the cake → everyone sings → 🕯️ Blow out the candles!, +20 🪙). Costume wardrobe beside the cot (`KID_WARDROBE`, `openKidWardrobe`: 🎃 🎅 💘 🤡 🐰 / normal, `story.baby.costume`, shown under the face). |
| `abroad.js` | Owner asked: "a school, a hospital, a water park and a hotel in every country". Rooms `abroadSchool` 1340, `abroadHospital` 1370, `waterPark` 1400 (outdoor), `hotel` 1440, area 'world', doors from `ROOMS.world` (left wall y 2.5 / 9.5, back wall x 1054 / 1064); locked unless `worldTrip`. `setupAbroad(scene, c)` (from drawCountry) sets titles, blackboard greeting, signs and people per country; `clearAbroad` at trip end. Spots (`SPOTS_ABROAD`): school lesson (+2 🪙 once a trip), hospital check-up (🍭), hotel check-in (5 🪙, key) then bed → nap (+3 h trip). Water park: `WP_LADDER` → climb + slide (postupdate) → splash into the pool (waist-deep, swimsuit via bedtime.js). `worldHide` keeps her in whichever world room is viewed. **Also in your own town** (owner didn't see them in town): school, water park and hotel have an `area` getter ('world' on a trip, else 'town'), doors from the park (left wall y 2.5), beach (left wall y 10) and airport (left wall y 12), and a second door back (`park`/`beach`/`airport` link); `updateAbroad` shows only the door that fits and calls `setupAbroad(scene, null)` for the home version (Town School, Splash Water Park, Grand Hotel; `abroad.home`). roomLocked keeps each door to its mode. |
| `cinema.js` | Owner asked "make a cinema". `ROOMS.cinema` (x0 1470, w 13, area 'shop', door x 651 on the High Street: red CINEMA front where the plain one was). Counter by the door (`CINEMA_COUNTER`, usher): walk there → panel: 3 films (🐱 The Cat Who Could Fly, 🐰 Bunny Space Adventure, 🦖 Dino Disco, 🧙‍♀️ Pip and the Moonbeam Academy, 🐶 Super Pup Saves the Day, 🐠 Bubbles Under the Sea, 🦄 The Rainbow Unicorn Race, 🤖 Robo-Kitty (all original; two columns in the panel, posters for the first 4); a ticket is `TICKET_PRICE` = 5 🪙; the owner asked for Little Witch Academia: not copied, this is an original witch-school film instead) + 🍿 popcorn (2 🪙). **Popcorn machine** (owner asked): red cart with a glass box of popping corn at `POPCORN_MACHINE` (front left of the foyer); its tag/body (or the panel's popcorn button) → `goToPopcorn` walks her to `POPCORN_SPOT` → `itemCard` (2 🪙) → the kernels pop faster (`cinema.popping`, thump sounds) → she holds 🍿. Red seats are `SEATS.cinema` (sit.js; popcorn instead of coffee; seats with film fans left out). Sitting with a ticket starts the film: room darkens, emoji actors move across the big screen with captions (`FILMS[].scenes`, ~5.5 s each), THE END, claps. Leaving the seat/room stops it. Owner couldn't buy a ticket: a bouncing '🎟️ Buy a ticket' sign over the counter (and the counter itself) is clickable → `goToCounter` walks her there and the panel opens on arrival. Owner asked to see the film: while it plays it fills your screen (UI overlay, `F.big`: gold frame, curtains, heads in front, big emoji actors + captions; '🚪 Leave the film' → `standUp`); the wall screen in the room only glows. Owner asked "make people sit down": `seatPerson(sprite, seat)` shows only the top 60% of the stand frame (`setCrop`) sunk into the seat, for the film fans and for Stella (sit.js; `standUp` removes the crop). Seat backrests are on the side away from the screen. |
| `pause.js` | Owner asked: Esc pauses (unless another panel is open: those close first; capture listener) and shows ▶ Resume / ⚙️ Options (sound, camera, 🌍 language via `drawLanguagePicker`) / 🌐 Servers / 🚪 Leave (reload → title). `gamePaused`: game.js `update` returns early (after `updateOnline`), scene time/tweens/anims paused. Also a ⏸ button bottom left. |
| `people.js` | Owner asked "make everyone look like a real live person": `drawKeeperLife` draws every person (keeper, Leo, staff, Elly, Priya, Dot, adopters, passers-by, locals) with smooth anti-aliased shapes in the same 32×72 frames: real proportions, oval face + chin, eyes with iris/pupil/catchlight, brows, nose, lips, ears, shaped hair, tapered limbs, hands, clothes details, sneakers. **Switched off** (`REAL_PEOPLE = false`): the owner asked to go back to the old look right after; set it true to bring it back. Beards are men only. |
| `visit.js` | Owner asked: playing together. **🏡 Just hang out**: the guest visits the HOST's game whatever their own progress: the host sends `homeWorld()` inside `world` (to-dos, partner sprite x/y/frame/angle/said/held emoji, `locked` room list, dinner, snack gifts); the guest (`visiting()`) gets the host's to-dos as `remoteId` tasks (doing one sends `{t:'task'}`, the host runs its `done` + banner, the guest keeps the coins), sees the host's partner (`drawVisitLeo`, own partner hidden: `partnerActive()` false), the host's `roomLocked` list, no own chores. House: 3 `GUEST_BEDS` front left (guest `guestIndex()` by id order sleeps there, synced as `lie` 1-3 → `placeGuestSleeper`) and 3 blue `GUEST_SEATS` stools at the table (added to `SEATS.keeperHome` only while on); Leo greets guests, makes snacks every ~1-1.6 min (`LEO_SNACKS`, `visit.gifts` → guest holds it), and when he serves dinner there are plates at the guest stools: sitting there eats (+2 🪙, `{t:'ate'}`). Every player is a 🌐 phone contact (`mp`), texts are relayed by devserver.py (`/mp/action` `{t:'text', to}` → `inbox` in the next sync), no made-up replies. **Job games** (`dutyGame()`: lifeguard/police/firefighter/doctor kinds): no adoption centre (`roomLocked` allows only the job's rooms + house + bathroom), no chores, adopters/Elly visits/Elly gifts paused, and **Mimi** the trainer (TownPerson in the job's uniform, follows you through doors, 👇 over the nearest incident, tips per job in `MIMI_TIPS`) praises each help; after `MIMI_GOAL` = 3 she says you can go solo (+10 🪙), saved per job in `giveAHomeRehome.mimi` (also her look). |
| `call.js` | Owner asked "make it so that you can call people". 📞 **Phone** app on the phone's home screen (contacts list titled "Who do you want to call?", `phone.callPick`) and a 📞 button in every chat header (`drawPhone` is wrapped; `phone.view === 'call'` → `drawCallScreen`). Rings (`ringTone`), answers after ~3-4 s (at night only the partner answers: "No answer… asleep"), then you pick lines (the contact's ready-made texts, ✏️ Say… → `chatReply(id, text, true)`, 👋 Bye! → they say bye and it hangs up) or 🔴 Hang up (closing the phone hangs up too). They talk out loud in their own Piper voice (`CALL_VOICES`: Mum amy, Dad alan, Grandma kathleen, Mia cori, Jay ryan, Elly alba; the partner uses Leo's voice) via `queueSpeech` (who `'c'+id`, `force`); Stella's lines through `keeperSay`/`speakAs('k')`. 2% battery per call, a "📞 Call (m:ss)" / "📞 Missed call" note in the chat. Contacts call you every ~2.5-5 min (`callIncomingT`): popup ✅ Answer / ❌ Decline above the phone, ~12 s, missed → a text. **Real players** (visit.js `mp` contacts): ring/answer/decline/busy/end/`line:` go as hidden texts (`CALL_MARK` prefix, `visitInbox` wrapped), each side hears the other in a girl (amy) or boy (ryan) voice from their design's sex (`o.sex`, online.js). The phone's contact list squeezes its rows when there are more than 6 contacts (friends online). **Video calls** (owner asked "so you can see them"): 📹 button beside 📞 in each chat, '📹 Video' / '📞 Voice only' switch on the call screen, 40% of incoming calls are video, real players ring with `ringv`. `drawVideo`: their wall + room emojis (`VIDEO_ROOMS`), their head and shoulders big (their sprite texture: `friendTexture`, `partnerTex`, a player's `mp_` texture; `setCrop` top 36 px ×4.4), name/time bar, the last thing they said as a subtitle, you in a corner window ('keeperTex'); `animateVideo` bobs them while they talk and waves on hello. |
| `music.js` | Owner asked: "when you join the game play lively guitar music". Background music made in code: Karplus-Strong plucked strings (`pluckBuffer`, cached per note), strumming G-D-Em-C at `MUSIC_BPM` 128 (`MUSIC_STRUM` down/up pattern, strings 12 ms apart, slight swing), bass on beats 1 and 3, a pentatonic tune (`newTune`, joins the 2nd time round, new one every 3 loops). Look-ahead scheduler (`scheduleMusic` every 90 ms, 0.3 s ahead). Starts on the first click/key; goes through `CatSounds.master` (🔊 mutes it); ducks to 45% while someone talks (`speechBusy`). '🎸 Music: On/Off' in the title and pause Options (`setMusic`), saved in `giveAHomeRehome.music`. |
| `pizza.js` | Owner asked: Stella cooks pizza when she eats it. Taking 🍕 from the fridge (`keeperGoEat`) → `startPizza`: to the hob, crouch, into the oven (glowing oven door under the hob, ♨️), ~8 s, ding, hot pizza → table → eat. Keeper state 'pizza' (`updatePizza` returns the frame); walking away switches the oven off. Leo sometimes bakes one for both of them (`HOME_DISHES` pizza, `oven: true`: he crouches at the oven, it glows, ding, plates on the table). |
| `cull.js` | Speed: each frame, world Graphics whose drawing is off camera are skipped (`cameraFilter`); bounds read from the command buffer. Took the game from ~18 to ~56 fps. |
| `furniture.js` | Old placeholder furniture drawing; **not used** (call is commented out). |
| `devserver.py` | No-cache server used by `make localserve`, the online game server (`/mp/*`, online.js) and speech for Stella/Leo (`GET /tts?who=&t=&v=`, `GET /tts/options`, voice.js; text capped at 160 chars). Also serves `voices.html`. Binds all interfaces (LAN friends). **Only serves the game** (index.html, root *.js, assets/ images) because the tunnel can put it on the internet. |
| `tools/get_voices.sh` | Downloads Piper (checksum checked) + the two game voices and 20 more English voices into `~/.local/share/gahr-voices` for real-person speech (devserver.py). |
| `tools/tunnel.sh` | `make tunnel` (with `make localserve` running): free Cloudflare quick tunnel (cloudflared, installed in `~/.local/bin`, v2026.12.2, checksum checked) → public https address written to `.tunnel-url` (gitignored), shown in the invite link. New address each time; takes a minute or two to work. **The owner is a child: a grown-up should agree before it's used.** |
| `tools/make_fur_variants.py` | Generates extra coats by palette-swapping existing sheets. |
| `tools/make_sleep_sprites.py` | Generates the curled-up sleeping sprite for every coat. |
| `tools/make_dog_sprites.py` | Generates the dog strips (5 breeds, 18 frames, `DOG_FRAME` in dog.js) in `assets/Dogs/<Breed>/Dog.png`. |
| `tools/make_smallpet_sprites.py` | Small pet strips (3 species × 3 coats, 13 frames, `SMALL_FRAME`) in `assets/SmallPets/<Species>_<Coat>/Pet.png`. |
| `tools/make_farm_sprites.py` | Farm strips, **48×40 frames** (14 frames, `FARM_FRAME`), quadruped builder + chicken builder, in `assets/Farm/<Species>_<Coat>/Farm.png`. |
| `tools/make_bunny_sprites.py` | Generates the bunny sprite strips (5 coats, 10 frames) from rotated-ellipse shapes + auto outline. |

## Rendering conventions

- **Everything is drawn in code** with Phaser Graphics in isometric space
  (litter box, cat trees, doors, rooms, icons). There are only sprite sheets for
  cats, food, beds, carpets and walls. Generated icons use
  `graphics.generateTexture(...)` (`scoopIcon`, `bellToy`).
- Depth layering: floor 0, door mat 4, carpets 5+x+y, walls 10, door 11,
  furniture 50+x+y, cats 100+x+y, indicators ~200, speech bubbles/hearts 1450,
  stats panel 1500, top menu 1000–1001, dragged item 2000, door-transition
  overlay 2500 (+ spotlighted door 2600).
- Cats always draw above furniture (depth 100+ vs 50+); accepted simplification.
- The canvas is 800×600 and scaled to fit the window (`Phaser.Scale.FIT`), so
  the top bar is never cut off. UI uses `setScrollFactor(0)`.
- Visual checks are done by screenshot (see Testing). Keep the pixel-art look:
  32×32 cat frames scaled 1.5×, outline colour `#2e2b27`.

## Cats

### Coats (`CAT_TYPES` in game.js)

12 realistic coats with display labels: Seal/Blue/Flame Point Siamese, Tuxedo,
Calico, Brown/Orange/Grey Tabby, Solid Black, Solid White, Grey & White, Cream.
Folder names under `assets/AllCatsDemo/` are the original pack names (e.g.
`ThreeColorFree` = Calico, `Brown` = Grey & White, `Classical` = Cream).

- The pack's fantasy cats (BatmanCatFree, DemonicFree, EgyptCatFree, Xmas) are
  still in `assets/` but **deliberately unused** — the owner wanted realistic
  coats.
- Tuxedo, Orange/Grey Tabby, Blue/Flame Point Siamese have no original art; they
  are recoloured by `tools/make_fur_variants.py` (writes `Idle.png`/`Walk.png`).
- Every coat has a `Sleep.png` (2 frames, breathing) from
  `tools/make_sleep_sprites.py` — a pixel template recoloured per coat.
  Re-run the scripts from the repo root after changing them.
- Cat types whose sheets fail to load are skipped (an animation with zero
  frames crashes Phaser with "state.currentFrame is undefined").

### Behaviour model (`Cat.update`)

`Cat.update` is one long, ordered chain of timers/states; each active state
`return`s early. Roughly, in order:

1. stats panel follow, random meow/purr timer (`voiceTimer`)
2. sickness (`sickTimer`, after eating 7 times → vomit)
3. cat tree activity (`treeActivity`: scratch / bat / perch / hide)
4. wand toy play (`toyMode`)
5. chase or fight with another cat (`playTimer`, `playMode`)
6. litter box use, sleeping in a bed, eating
7. food seeking (only during meals and only in the dining room)
8. meeting other cats → maybe chase/fight
9. litter box seeking, meal-time room routing, bed seeking
10. waiting, then walking to `targetX/targetY`; on arrival: start a planned tree
    activity, or plan the next thing (tree / approach another cat / wander)

Rules of thumb when adding behaviour:
- Timers count frames (~60/s). **Use whole numbers or `<= 0` checks**: a bed
  nap used a fractional timer with `=== 0` and cats never woke up.
- `Cat.isFree()` is the shared "not busy" check (used for meeting cats and the
  wand toy). Busy cats must not be pulled into new activities.
- Anything that redirects a cat should go through `goTo(room, x, y)` (which
  also cancels a planned cat tree visit) and handle the other room.
- Hidden cats (in the litter box or the cube) have `sprite.visible = false`;
  skip them for petting, meeting, etc.
- **Walking**: there is only side-view art, so cats move along one grid axis
  at a time (`cat.axisStep`: all of x, then all of y), i.e. along the floor's
  diagonals. Never move them straight at a target: that can slide them
  straight up/down the screen, which the owner saw as "walking sideways".
- **Facing**: the cat art faces right. Always turn cats with
  `cat.faceDirection(dx, dy, speed)`, which uses the on-screen direction
  (grid `dx - dy`), never grid `dx` alone (that made cats walk backwards), and
  scales the walk cycle with speed so running paws don't slide.
- Waking from sleep must play the idle animation (sleeping uses
  `${catType}_sleep_anim` via `playSleep()`).

### Rooms and meals

- All rooms share one grid but are drawn far apart (x0: play 0, dining 36,
  garden 60, bunny 100, bunnyDining 132, bunnyGarden 160; keep gaps of ~20+
  tiles so a neighbour's walls don't show). They were not placed
  side by side because a wall between adjacent iso rooms hides part of the
  playroom.
- Rooms are joined by **links** (`room.links[otherRoomKey] = {x, y, kind:
  'door'|'flap', wall: 'back'|'left', label}`); x, y is the mat tile. The
  playroom is the hub: dining ↔ playroom (door), playroom ↔ garden (cat flap
  in the left wall), playroom ↔ bunny room (door). Both playroom doors are in
  its back wall (x = 8 and 11) so they fit on screen in the default view. `nextHop()` / `exitTowards()` in game.js route through
  the hub, so dining → garden walks via the playroom.
- Cats change room by walking onto a link's mat; `walkThroughDoor()` moves
  them to the matching mat in the next room (swinging cat flaps via
  `swingLink`). `cat.route` holds the final destination.
- The room transition leaves through the link towards the target room and
  comes out of the target's link back (zooms in further for the tiny flap).
- Garden: rested cats sometimes go out through the flap; there they play with
  a toy (`Cat.startGardenPlay`: stalk, crouch, pounce, knock the ball/mouse
  away, 2–4 swipes; or run through the tunnel, hidden inside), meet other cats,
  or go back in. Tired cats come in to find a bed; at meal times they go to
  the dining room. After a meal cats leave the dining room for the playroom.
- Game clock: 1 in-game hour = 30 real seconds (`REAL_SECONDS_PER_GAME_HOUR`),
  day starts at 06:30, not saved. Meals: Breakfast 07–08, Lunch 12–13,
  Afternoon snack 15–16, Dinner 18–19 (`MEALS`).
- Cats only eat during meals and only in the dining room. At meal start they
  wake up and walk to the dining room; after the meal they go back.
- Food can only be dropped in the dining room, beds only in the playroom
  (nothing can be dropped in the garden; the wand toy and hand work there).
- Room buttons (cats: 🏠 Playroom, 🍽️ Dining, 🌳 Garden, 🐰 Bunnies; bunnies:
  see below) are laid out right-aligned from x = 792 (`setArea`); the clock
  beside them is two lines so they fit.
- The room buttons play a door transition (black out except the door, door
  swings open, rush through the light, come out of the other door). All its
  timings are scaled by `TRANSITION_TIME_SCALE` (0.4 ≈ 1.7 s; the owner asked
  for it to be quick).

### Bunnies (bunny.js)

- The bunnies have their **own area**: a playroom (`ROOMS.bunny`: hutch, rug,
  willow balls), a dining room (`bunnyDining`: hay rack, carrot/water bowls,
  lettuce plate, food dropped from the menu) and a garden (`bunnyGarden`:
  lawn, carrot patch, tunnel, willow balls, dig box). Rooms carry
  `area: 'bunnies'` (`areaOf()`); the bunny playroom has a door to the cats'
  playroom.
- **Cats never go into bunny rooms and bunnies never leave theirs**: routing
  (`nextHop`) is a breadth-first search over the links, so routes between two
  rooms of one area stay inside it.
- While a bunny room is shown, `setArea('bunnies')` swaps the room buttons to
  🏠 Playroom / 🍽️ Dining / 🌳 Garden / 🐱 Cats (all bunny rooms, Cats → the
  cats' playroom) and the top menu to the bunny set (carrot, lettuce, hay,
  hay tube toy + the hand; `setMenuArea` in ui.js). It switches during the door transition.
- 3 bunnies. No sprites existed, so `tools/make_bunny_sprites.py` generates
  `assets/Bunnies/<Coat>/Bunny.png` (White, Brown, Dutch, Grey, Ginger;
  frames listed at the top of bunny.js).
- Bunnies move in hops along one grid axis at a time (same reason as cats),
  frames set by hand from the hop phase, and route between their rooms like
  cats (`goToRoom`, `walkThroughDoor`). They get hungry (no meal times) and go
  to the dining room, preferring dropped `BunnyFood`. Other states: sit
  (twitching), eat, rest, petted, stretch, hide (hutch), binky, nudge (push a
  willow ball with the nose), tunnel, dig (sand flies).
- **Bunny toy (menu)**: a cardboard tube stuffed with hay (`HayTube`,
  `drawHayTube`, one at a time in `hayTube`; dropping a new one replaces it,
  fully stuffed). Owner wanted it realistic: one free bunny in that room at a
  time comes and does 3–5 of: sniff, pull hay out and chew (tube empties),
  nudge (rolls), toss (grab + head flick, tumbles through the air); then it's
  bored for 20 s and another bunny may come after 1.5 s. Can be dropped in any
  bunny room.
- **Sleeping on their back (owner's explicit choice, overriding realism)**:
  a resting bunny dozes in a loaf with eyes open (`DOZE_FRAMES`), then rolls
  onto its back (`rollOntoBack`): front paws on its tummy, back legs
  stretched out, eyes closed (frames 17-18, `SLEEP_POSE = 'back'`). Real
  rabbits on their back are usually "trancing" (fear); the owner was told and
  wants it anyway. Loaf/sprawl/flop frames still exist but aren't chosen.
- **Resting/petting otherwise realistic** (owner asked): slow breathing
  frames, no nose twitch, dream twitches, no "z" text. More rest around midday/night (`restChance`); they snuggle up to a
  resting friend (`planRest`). Petting: head pressed down, ears flat, eyes
  shut, tooth purr (jaw frame + "*tooth purr*"), small hearts; ~3 s → settles
  down and rolls onto its back asleep; petting a resting bunny doesn't wake it; eating
  bunnies keep eating. Wake-up is a stretch. Toys are `GardenToy`s in
  `bunnyToys` (separate from the cats' `gardenToys`). The ✋ hand pets them.
  Unnamed like the cats (`name: null`, `label`).

### Dogs (dog.js)

- Built like the bunny area: `ROOMS.dogPlay` (x0 200), `dogDining` (236),
  `dogGarden` (266, outdoor), all `area: 'dogs'`. The cats' playroom has a
  🐶 Dogs door in its **left** wall (doors can now be in either wall,
  `drawDoor` in room.js). Room buttons: 5 per area, each area links to the
  other two animals. Dog menu: kibble, bone, sausage (drop in the dog dining
  room) + 🎾 tennis ball (throw into any dog room → nearest keen dog fetches
  it, drops it in front of you and waits ~7 s; drag the ball again to
  re-throw) + the hand.
- 5 dogs, one of each breed, unnamed (`name: null`, `label` = breed), breeds saved in
  `giveAHomeRehome.dogs`. Bark: `CatSounds.bark(pitch, count, volume)`.
- Petting: sits panting with hearts; after ~2.5 s often rolls belly-up.

### Small pets (smallpets.js)

- `area: 'small'`: `smallPlay` (x0 300), `smallDining` (332), `smallGarden`
  (361, outdoor). Door 🐹 Small Pets in the cats' playroom back wall (x = 4).
  Every area now has 6 room buttons (3 rooms + the other 3 animals), 12px
  font so they clear the clock.
- 1 Syrian hamster (solitary, own house), 2 gerbils, 2 mice (social, share
  the nest box), coats saved in `giveAHomeRehome.smallPets`, unnamed.
- Menu: seed mix, sunflower seeds, cucumber (small dining room only), the
  exercise ball (any small-pet room; hamster/mouse ride it, never gerbils),
  hand (they keep still ~3 s then wriggle off). Sounds: quiet squeaks,
  `CatSounds.thump` for gerbil foot drumming.

### Aquarium (aquarium.js)

- `ROOMS.aquarium` (x0 400, `area: 'aquarium'`), linked only to the cats'
  dining room (left-wall door at y = 4). The owner chose the code
  **8-4-2-5**; it's asked for on every visit (click the door or the keypad
  beside it; digits by click or keyboard, C/Backspace, ✓/Enter, Esc closes;
  4 digits auto-check). Wrong code: ERROR + buzz + shake. The keypad also
  opens from the '🔒 Aquarium' button under the room buttons
  (`aquariumButton`, every room, hidden inside the aquarium; owner asked to
  keep it). The normal room buttons never lead in (`setArea` hides unused
  buttons); the aquarium's buttons lead out.
- Menu: fish flakes (drop on the big tank), sea monkey food (on the small
  tank), torch (drag near the sea monkey tank: they swim to the light) +
  the hand, which taps the glass: fish dart away, "don't tap" message.
- Fish/sea monkeys aren't saved and have no names.

### Farm (farm.js)

- `ROOMS.barn` (x0 440) and `ROOMS.paddock` (x0 476, outdoor). A gate in the
  cats' garden fence (`garden.links.barn`, back wall x = 69) leads to the
  barn. Second button row: '🐄 Barn' (jumps to the barn) left of
  '🔒 Aquarium'; inside the farm/aquarium the barn is in the first row.
- Day (07:00–19:30) out in the paddock, evening back to each animal's home
  spot in the barn to sleep (`farmSpots.home`; goat sleeps on the bales,
  chickens on the perch, lifted). Horse dozes standing (frame 13), cow chews
  cud lying, pig roots + wallows (mud tint, brushed off), sheep follow each
  other, goat climbs the stump, hens peck/scratch/dust-bathe and lay eggs in
  the nest boxes, rooster crows 06:00–07:00.
- Menu: hay, apple, corn (barn or paddock), grooming brush, hand. Sounds:
  `CatSounds.farm(kind)` (moo, neigh, oink, baa, goat, cluck, crow).
- Coats saved in `giveAHomeRehome.farm`, unnamed.

### Reptile House (reptiles.js)

- `ROOMS.reptiles` (x0 520), door in the small pets' playroom left wall
  (y = 7) and a '🐍 Reptiles' button in the second row (second-row buttons
  are laid out right to left; each hides when it's already in the first row).
- Menu: crickets (frog or tarantula tank), turtle pellets (turtle tank),
  spray bottle (drag over a tank: droplets; frogs perk up and call), hand
  (frogs hop off "delicate skin", turtles pull heads in, tarantula threat
  pose, ball python balls up, corn snake slips away). Sounds: `ribbit`,
  `chirp`, `spray`. Not saved, unnamed.

### Food cabinets (cabinet.js)

- Owner asked for it: food comes from a cupboard in the **dining rooms**
  (plus barn, paddock, aquarium, reptile house, which have no dining room; the
  playrooms and gardens have none), opened by
  clicking its doors (they swing open in the room, creak sound, overlay at
  depth 1900). The top bar now only has the hand (+ cat beds); see roomtools.js.
- `moveFoodsToCabinets()` moves the food icons built in `createFoodMenu` into
  `cabinetFoods[area]` (same draggable objects, so ui.js drag/drop is
  unchanged). Starting a drag closes the overlay; the camera never pans while
  dragging. Dropping food in the wrong room shows "Food goes in …".
- Cupboard positions are per room in `CABINET_SPOTS` (back or left wall,
  checked by screenshot to miss doors/furniture and stay in view).

### Tools and toys in the rooms (roomtools.js)

- Owner asked (after first misreading it as a top-bar layout): the broom,
  brushes and toys live **inside the rooms**: tools on a wall rack on one
  side, toys in a wicker basket on the other side. `moveToolsIntoRooms()`
  hides them from the top bar; the in-room images are world-space objects
  with the same `itemType` data, so ui.js drag/drop handles them unchanged.
- Broom in all 3 cat rooms, scoop only in the playroom (the litter box),
  bell wand basket in the 3 cat rooms, each animal's toy basket in all 3 of
  its rooms, torch/brush/spray on the wall of the aquarium/barn+paddock/
  reptile house. Positions per room in `ROOM_ITEM_SPOTS` (checked by screenshot).

### Keeper (keeper.js)

- The owner asked for "a character you can design: sex, name, age,
  personality"; it's **the person who works at the adoption centre**.
- Designer: opens by itself on the first visit (no saved keeper) and from
  the '🧑 Keeper' button (top bar, right end). Name typed on the keyboard
  (14 chars, Enter = done, Esc = close unless first time), Male/Female, age
  8–99 (under 17 is drawn smaller, 70+ walks slower), personality (Cheerful,
  Calm, Energetic, Shy, Funny, Grumpy: different talk, speed, actions and
  face), skin, hair style/colour, uniform colour, outfit, glasses, beard,
  🎲 Random. Saved in `giveAHomeRehome.keeper`.
- Two drawing styles (`look`): **Anime** (default, `drawKeeperAnime`; owner
  asked for a "Pokémon Legends Z-A" look, so it's an original anime-trainer
  style: big shiny eyes, bangs, cropped jacket, sneakers, shoulder bag,
  optional cap/beret; no Pokémon characters or logos copied) and
  **Realistic** (`drawKeeper`). Older saves get `look: 0, hat: 0`.
- In the game the keeper appears in whatever room you view (at the door you
  came through), walks one axis at a time, pets animals (calls `pet()`),
  says lines in a bubble, waves/jumps/dances/crosses arms. Click: says hi.

### The keeper's house (home.js)

- Owner asked for "a little house above the adoption centre for Stella".
  Reached by the '🪜 Upstairs' door in the cats' playroom back wall (x = 1)
  or the '🏡 <name>'s House' button in the top bar (left of '🧑 Keeper').
  The room title and button follow the keeper's name (`updateHomeTitle`).
- At night (`keeperNight()`, 22:00–06:30) the keeper is only in the house,
  lying in bed under the duvet (frame `sleep`, eyes closed, sprite rotated
  63.4° along the bed), "z z z" bubbles; in the morning they get up and say
  good morning. In the house they walk only between `HOME_FREE_SPOTS`.
- **Fridge** (owner asked "food for Stella to eat"): click it → close-up
  (`openFridge`, depth 1900) of 9 foods (emoji, 2 of each, restocked every
  morning, `fridgeStock`); click one → the keeper walks to the fridge, the
  door swings open, takes it, walks to the dining table and eats (frame
  `eat`: hand to mouth, food emoji in the hand, `keeperHold`). The keeper
  also gets hungry (`k.hunger` > `KEEPER_HUNGRY`, ~2 real min): at home they
  fetch a snack themselves, elsewhere they sometimes say their tummy rumbles.
  Walk callbacks use `k.onArrive`.

### Decorations (decor.js)

- Owner asked for a closet of Christmas, Halloween, Valentine and Easter
  decor that decorates the adoption centre and the keeper's house. The
  wardrobe (`DECOR_CLOSET`) is on the house's left wall (labelled
  '🎁 Decorations'); doors open while the panel is up. `setDecor(scene,
  theme)` redraws everything: a swagged string along both walls of every
  room in `ROOMS` (garland + baubles + twinkling lights; spooky bunting, bats,
  ghosts, cobweb + spider; hearts; pastel bunting + eggs) and centrepieces at
  `DECOR_CENTRES` (tree with presents, jack-o'-lanterns, heart balloons, egg
  basket). The keeper cheers and jumps when you pick one.

### Wardrobe (wardrobe.js)

- Owner asked for "a closet full of clothes for Stella". The house was made
  deeper (h 11) for it; the wardrobe (`WARDROBE`, mirror door, opens to show
  hanging clothes) is labelled '👗 Clothes'. Panel rows: Top (`top`:
  Jacket / Hoodie / T-shirt / Jumper, new design option drawn only in the
  Anime look), Top colour (`shirt`), Bottoms (`outfit`), its colour, Hat,
  Glasses, 🎲 Surprise me. "Wear it!" updates `keeperDesign`, saves, rebuilds
  `keeperTex` in place and the keeper shows off (dance + line).

### Partner (partner.js)

- Owner asked: "Stella has a boyfriend which you can design and Stella kisses
  him at night". Designed with `openKeeperEditor(scene, false, 'partner')`
  (age minimum 18), saved in `giveAHomeRehome.partner`, texture `partnerTex`
  (`makeKeeperTexture(scene, d, key)`). Only exists while the keeper is 18+
  (`partnerActive()`); the button says so otherwise. Kept innocent: a quick
  goodnight kiss (lean in, ❤️ + 💋 float up, "Goodnight" / "Sweet dreams")
  once per night (`nightId()`, `kissedNight`) when you are watching the house,
  then both lie in bed (keeper on the left, partner on the right).
- In the day the partner walks between `HOME_FREE_SPOTS`, chats, sometimes
  goes to stand by the keeper; only shown in the house.

### Jobs and quarrels (keeper.js, partner.js)

- Owner asked: "make Stella and Leo do jobs and sometimes fight".
- Keeper jobs (`keeperJobsHere`, `keeperStartJob`, state `job`): real messes
  first (urgent): mops up sick (removes it from `vomitSplatters`), scoops a
  dirty litter box (`box.clean()`); otherwise chores per area (sweep, water,
  hay, mucking out, glass cleaning, paperwork…), tool emoji in the hand
  (`keeperHold({emoji})`) and little puffs.
- Partner jobs in the house (`PARTNER_JOBS`): cooking at the hob, washing up,
  reading at the bookshelf, watering plants, making the bed, vacuuming.
- Quarrels (kept silly, no violence): when the partner walks over for a chat
  (`partnerDecide`), sometimes (more often with a Grumpy keeper) they argue
  (`ARGUMENTS`: cake, socks, remote, dishes…): 4 lines with 💢, arm-waving vs.
  folded arms, "Hmph!", both stomp off; after a sulk (`partnerSulk`) the partner
  comes back to say sorry; they make up with a kiss (lean in, 💋 + ❤️) and hearts.

### Shopping (shop.js)

- Owner asked: "make them sometimes have to go to the shop". `maybeShopTrip(who)`
  is checked when the keeper ('k', only while in the house) or partner ('p')
  decides what to do: 50% when the fridge has ≤ 6 things, else 5%; only
  08:00–20:00. Away: `shopAway(who)` hides them (keeper hidden in every room).
  Back while you watch the house: in at the door with 🛍️, to the fridge,
  `restockFridge()`; otherwise the fridge is just refilled and they reappear.
  Night ends a trip.

### Speed (cull.js)

- Phaser redraws every Graphics object every frame, even far off camera, and
  this game draws everything with Graphics (~2300 objects). `cullOffscreen`
  (end of `update`) sets `cameraFilter` on those outside the view. If
  something drawn with transforms (`translateCanvas` etc.) is added, its
  bounds are unknown and it is never culled (safe).

### Persistence

Only each cat's coat (and a `null` name) is saved, in `localStorage` key
`giveAHomeRehome.cats`. Storage is per address: `127.0.0.1:8000`,
`localhost:8000` and `file://` each have their own cats. The mute setting is
saved in `giveAHomeRehome.muted`. Bunny coats are saved in
`giveAHomeRehome.bunnies`.

## Furniture and tools

- **Litter box** (`LitterBox`): hooded box drawn in code, arched entrance with
  pebbles, swinging cat flap (`drawFlap`/`swingFlap`), mat, spilled pebbles,
  decorative scoop. Cats walk to `entrance`, become invisible while inside.
  Waste is hidden; after 3 uses stink lines appear. The **scoop** tool cleans it.
- **Beds** (`Bed`, playroom only): a tired cat (tiredness > 50) picks the
  nearest free bed (`targetBed`, one cat per bed) and walks to it; within 1 tile
  it snaps onto the cushion (`lieInBed`, `Bed.cushionPoint()`) and curls up.
  On waking it steps off to the front of the bed (`leaveBed`).
- **Cat trees** (`CatTree`, positions in `CAT_TREE_SPOTS` in game.js): a tower
  (sisal posts, cube hideaway, platform, top bed, 2 pompoms) and a scratching
  post (1 pompom). Activities have "spots" and a `reserved` map so only one cat
  uses each.
- **Menu tools** (all drag-and-drop, `ui.js`): foods, beds (4 frames of 118×90
  in `beds.png`), mop (cleans vomit), scoop (cleans litter box), hand (stroke a
  cat → it stops, purrs, hearts), bell wand toy (one free cat at a time comes
  over, bats it 3–5 times, gets bored for 20 s, then the next cat comes).
  The menu is full: items are spaced 52px from x=70; the 🔊 button sits at x=30.
  Hover stats are suppressed while dragging a tool.
- Cat meetings: ~40% ignore each other, otherwise chase (play) or fight. Fight
  chance rises if either cat is hungry or tired. Fight = face-off + hiss, dust
  cloud with symbols, both run off with 💢, then 15 s cooldown.

## Sound

No audio files: everything is synthesised with the Web Audio API in
`sound.js`. Audio starts on any click/key (`window` listeners in `createSoundButton`; browser autoplay rules). **Bug fixed**: the keypad's right-code sound was also named `unlock()` in the CatSounds object and replaced the real one, so no sound ever started; it is now `codeOK()`. Never reuse a method name in `CatSounds`. **Mute = total silence** (owner asked: "you can't hear anything, not even the person playing"): `setMuted` sets the master gain to 0 (stops what's already playing), cancels browser speech and empties `speechQ`; `speakAs` returns at once when muted, even forced lines (calls, Leo walkers).
Only cats in the room being viewed are heard; bubbles show either way.
Sounds are throttled so cats don't talk over each other (the bell has its own
throttle). The owner complained the first bell "sounded like an alien" (long
pure detuned sines); it is now a jingle-bell rattle of short clicks with
brief fixed-pitch rings. Prefer short, natural-sounding synthesis.
Bunnies squeak (`CatSounds.squeak(pitch, count, volume)`: a tiny soft "eep"
gliding up, sometimes doubled; own throttle; per-bunny `voicePitch`) every
15–45 s while awake, on binkies, at dropped food, softly when petted or
snuggling up. `Bunny.squeak()` shows a pink bubble and only plays the sound
in the room being viewed.

## Testing (how changes were verified)

No automated tests. Changes were checked in **headless Firefox via geckodriver**:

- Firefox here is a snap: it cannot read `/tmp`, so copy the game into a
  folder under `~/snap/firefox/common/` and serve it from there.
- Inject a small `<script>` into a copy of `index.html` that records
  `console.warn/error` and `window.onerror`, and exposes test helpers (globals
  like `cats`, `gameMinutes`, `catTrees` are reachable from an injected
  classic script; they are not on `window`).
- Drive it with plain `curl` to geckodriver's WebDriver API (POST needs
  `Content-Type: application/json`): navigate, `execute/sync`, real pointer
  `actions` for drags/clicks, `screenshot`. Pointer state persists between
  action calls, so you can press, query state, then release.
- Use `OfflineAudioContext` to render sounds to a WAV for the owner to listen
  to (you cannot hear them).
- Start servers with `cmd & echo $!` in the same shell (not a subshell) so the
  saved PID is the real process, and kill them afterwards; never touch the
  owner's own server on port 8000.

## Working with the owner

- Requests are short and informal; infer the intent and keep momentum
  ("do what I said quickly" meant: make the transition faster).
- Show results visually (screenshots) and keep explanations brief and concrete.
- They play in **Firefox**.

### Playing as the keeper (player.js, stella.js, town.js)

- Owner asked: "you are in the perspective of Stella so you move Stella",
  "you see through Stella's eyes and you do the tasks and add a shop", and
  "make outside with a park, cars, streets, airports". A true first-person 3D
  view was not built (everything is 2D isometric); instead the camera zooms in
  on her and follows (toggle '👀 … eyes' / '🗺️ Room view', saved).
- The cats' garden gate now leads to the High Street (`garden.links.street`);
  the corner shop's door opens onto the street.
- Tasks come from real messes (sick, litter boxes), random chores per area
  (`TASK_CHORES`), shopping when the fridge is low, and the partner's meals.
  Shop items are held with `keep: true` so going through doors doesn't drop them.
- Leo cooks (`startHomeCooking(dish)`, partner.js): fridge → hob → two plates on
  the dining table (burgers, omelette, pizza, or a suggested dish). Owner asked: when he asks what she wants for dinner (once a day 17:00-18:30, in person or by text; `dinnerAsked`), whatever she types/texts that names a food (`DINNER_IDEAS`, `dishFromText`) he cooks; "I don't mind" → his choice, calls the keeper, a to-do item
  appears; when she sits on her stool (`HOME_SEAT_K`) they eat together.
- No kisses or quarrels while the keeper is on a shopping trip (owner saw a
  kiss while she was at the shop; guarded in partner.js/shop.js).
- Leo's car (town.js): a bay on the High Street's front pavement. Half of
  the partner's shopping trips are by car (`shopTrip.car`: "the big
  supermarket", so he isn't in the corner shop); watching the street you see
  him walk out, drive off into the tunnel, and later come back and park.
- Phone battery (phone.js): drains 1%/10 s and 1 per text; under 20% a
  warning + "🔌 Charge your phone" job; at 0 the phone is dead. Walk her to
  the plug by the bedside table (`CHARGE_SPOT`): she leaves the phone on the
  table (owner asked) and it charges while she does other things (phone
  unusable meanwhile); walking back to the plug picks it up ("📱 Phone
  charged!" task at 100%). Overnight it charges; she takes it on getting up.
- Adopters want cats most often (weights cat 40 / dog 25 / bunny 20 / small 15).
- Away from the animals (town, shop, reception/café, home) the keeper uses
  `KEEPER_PLACE_LINES` instead of her animal-talk lines (owner noticed "Hello,
  my lovelies!" outside the shop).
