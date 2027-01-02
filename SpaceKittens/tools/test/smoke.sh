#!/bin/bash
# One part of the story: smoke.sh start | earth | shop | city | king | extras | fun | games | planets1 | planets2 | newcity | friends (make test runs them all, all.sh)
cd "$(dirname "$0")/../.." || exit 1
. tools/test/lib.sh
trap down EXIT
OK=1
check() { echo "$1: $2"; case "$2" in *'"value":true'*) ;; *) OK=0; echo "  ^ FAIL";; esac; }
js() { local r; r=$(q "(()=>{const S=game.scene.scenes[0];$1;return 1})()"); case "$r" in *'"value":1'*) ;; *) OK=0; echo "js FAIL: $r";; esac; }
tap_at() {  # a real click on a game object (JS expression), dy pixels above its middle
    local xy
    xy=$(q "(()=>{const o=$1,v=game.scene.scenes[0].cameras.main.worldView;return Math.round(o.x-v.x)+' '+Math.round(o.y-${2:-0}-v.y)})()" | python3 -c "import sys,json;print(json.load(sys.stdin)['value'])")
    tap $xy
}
reload() { js "window.__old=1;location.reload()"; waitfor '!window.__old && !!player && !!portal && titleOpen' 20 >/dev/null; }
play() { tap 400 260; waitfor '!titleOpen' >/dev/null; }
ready() { tap 585 535; }                               # the ✔ Ready! button on the design screen
no_errs() { local e; e=$(errs); echo "errors: $e"; case "$e" in *'"value":[]'*) ;; *) OK=0;; esac; }
up; sleep 0.5
case "$(q '!!player && !!portal')" in *true*) ;; *) echo "the game did not load: $(errs)"; echo FAIL; exit 1;; esac

start_part() {
    shot title
    check "no guitar music" "$(q "typeof setMusic === 'undefined' && !document.querySelector('script[src*=music]')")"
    tap 400 260; sleep 0.5; shot design
    tap 458 125; tap 490 450; sleep 0.2
    check "design: green fur, one eye" "$(q "player.look.fur === '#8fe07a' && player.look.eyes === 1")"
    for k in '\uE003' '\uE003' '\uE003' W a s p; do curl -s -XPOST "$U/actions" -H Content-Type:application/json -d "{\"actions\":[{\"type\":\"key\",\"id\":\"k\",\"actions\":[{\"type\":\"keyDown\",\"value\":\"$k\"},{\"type\":\"keyUp\",\"value\":\"$k\"}]}]}" >/dev/null; done
    check "typed a name" "$(q "player.name === 'Wasp' || player.name")"
    ready
    check "crash film starts" "$(waitfor cutscene)"
    sleep 2; shot film1; sleep 3.2; shot film2
    check "film ends on Earth" "$(waitfor "!cutscene && player.room === 'crash' && store.get('crashed')" 15)"
    sleep 0.7; shot crash
    tap_at earthShip
    check "ship is still broken" "$(waitfor "!!player.bubble && player.bubble.text.includes('3 more')")"
    js "store.wipeGame()"; reload; tap 400 260; sleep 0.4
    check "a new game keeps your kitten" "$(q "player.look.fur === '#8fe07a' && !cutscene")"
    ready; waitfor cutscene >/dev/null; sleep 0.4; tap 710 560
    check "skip works" "$(waitfor '!cutscene && !film')"
    tap 770 30; check "pause" "$(waitfor gamePaused)"
    tap 400 305; sleep 0.3; shot options
}

earth_part() {
    js "store.set('crashed',true)"; play
    js "player.gx=10;player.gy=4.5;steerTo(11.5,4.5)"
    check "walks to the forest" "$(waitfor "player.room === 'forest'")"
    sleep 0.6
    js "hunt.where.forest=1"                           # spot 0 is empty, spot 1 has the battery
    tap_at "spots[0].g" 20
    check "empty bush" "$(waitfor 'spots[0].done && hunt.found.length === 0')"
    tap_at "spots[1].g" 20
    check "found the battery" "$(waitfor "hunt.found.join() === 'forest'")"
    sleep 0.5; shot forest
    for r in beach town; do
        js "goToRoom(S,'crash');goToRoom(S,'$r')"; sleep 0.6
        shot $r
        js "const s=spots.find(s=>s.room==='$r'&&s.i===hunt.where['$r']);steerTo(s.gx+0.5,s.gy+0.5)"
        check "found the $r piece" "$(waitfor "hunt.found.includes('$r')" 15)"
    done
    js "goToRoom(S,'crash');steerTo(player.gx-0.2,player.gy+0.2)"; sleep 0.8
    check "back at the crash, not bounced" "$(q "player.room === 'crash'")"
    reload; play
    check "pieces are saved" "$(q 'piecesLeft() === 0 && !cutscene')"
}

shop_part() {
    js "store.set('crashed',true)"; play
    js "goToRoom(S,'town')"; sleep 0.6; shot town2
    js "player.gx=ROOMS.town.x0+5.5;player.gy=5.5;steerTo(ROOMS.town.x0+5.5,3.5)"
    check "walks into the shop" "$(waitfor "player.room === 'shop'")"
    sleep 0.7; shot shop
    js "player.gx=247.5;player.gy=1.6;steerTo(247.5,0.4)"
    check "vent: pieces first" "$(waitfor "!!player.bubble && player.bubble.text.includes('pieces first') && player.room === 'shop'")"
    js "hunt.found=['forest','beach','town'];saveHunt();showGoal();player.gy=3;player.path=[];blockedAt=-9999;steerTo(247.5,0.4)"
    check "vent: chips first" "$(waitfor "!!player.bubble && player.bubble.text.includes('chips first') && player.room === 'shop'")"
    tap_at chipBag 10
    check "took the chips" "$(waitfor "hunt.chips === true && !chipBag")"
    js "steerTo(247.5,0.4)"
    check "into the vent" "$(waitfor "player.room === 'vent'")"
    sleep 0.7; shot vent
    js "steerTo(293.5,1.5)"
    check "out in the cyber city" "$(waitfor "player.room === 'cyber'")"
    sleep 0.7; shot cyber
    check "nobody near the start eats you" "$(q "!eaten && safeT > 0")"
    js "munchers.forEach(m=>{m.full=99999})"; tap_at "robots[0].sprite" 40
    check "robot is free" "$(waitfor "robots[0].free && hunt.robots.join() === '0'")"
    sleep 0.3; shot robot
    js "const M=munchers[0];M.full=0;M.chew=0;M.path=[];M.gx=207;M.gy=5;player.gx=204;player.gy=5;player.path=[];player.idle=0"
    tap 690 560
    check "muncher eats the chips, not you" "$(waitfor "munchers[0].chew > 0 && !eaten && chips.length === 0")"
    shot chips
    reload; play
    check "robot and chips are saved" "$(q "player.room === 'cyber' && robots[0].free && hunt.chips && !chipBag")"
}

city_part() {
    js "store.set('crashed',true);hunt.found=['forest','beach','town'];hunt.chips=true;hunt.glitch=true;saveHunt();savePlayerAs('cyber')"; reload; play
    js "safeT=0;player.idle=0;const M=munchers[0];M.gx=player.gx+1.5;M.gy=player.gy;M.path=[];M.full=0;M.chew=0;steerTo(player.gx+1,player.gy)"
    check "a muncher gulps you" "$(waitfor '!!eaten && !player.sprite.visible')"
    shot gulp
    check "and spits you out" "$(waitfor '!eaten && player.sprite.visible && safeT > 0')"
    js "munchers.forEach(m=>{m.full=99999})"
    js "player.gx=208;player.gy=7;player.path=[]"; sleep 0.2
    tap_at "buckets[1].sprite" 15
    sleep 1.4; waitfor cutscene 1 >/dev/null; shot bucket
    check "bucket goes down" "$(waitfor "!cutscene && player.room === 'cyberDown'")"
    sleep 0.5; shot down
    js "steerTo(player.gx+0.2,player.gy+0.2)"; sleep 0.4
    check "does not ride again by itself" "$(q "!cutscene && player.room === 'cyberDown'")"
    tap_at "buckets[3].sprite" 15
    check "and up again" "$(waitfor "!cutscene && player.room === 'cyber'")"
    sleep 0.4
    check "used buckets are still there" "$(q "buckets.every(b=>{const p=gridToWorld(b.gx,b.gy);return Math.abs(b.sprite.y-p.y)<1&&Math.abs(b.sprite.x-p.x)<1&&b.sprite.visible})")"
    js "player.gx=208;player.gy=3;player.path=[]"; sleep 0.2
    tap_at "buckets[0].sprite" 15
    check "up to the top" "$(waitfor "!cutscene && player.room === 'cyberUp'")"
    sleep 0.5; shot up
    js "player.gx=365;player.gy=5;player.path=[];player.idle=0"; sleep 0.2
    tap_at portal.sprite 48
    check "portal is off" "$(waitfor "!!player.bubble && player.bubble.text.includes('portal is off')")"
    js "player.gx=364.4;player.gy=4;player.path=[];safeT=0;player.idle=0"
    check "the king gulps too" "$(waitfor '!!eaten && eaten.by === king')"
    check "back to the start" "$(waitfor '!eaten && safeT > 0')"
}

king_part() {
    js "store.set('crashed',true);hunt.found=['forest','beach','town'];hunt.chips=true;hunt.robots=[3];hunt.glitch=true;saveHunt();savePlayerAs('cyber')"; reload; play
    check "robot friend comes along" "$(waitfor "robotFriend() === robots[3] && robots[3].room === 'cyber'")"
    js "safeT=0;player.idle=0;const M=munchers[0];M.gx=player.gx+1.5;M.gy=player.gy;M.path=[];M.full=0;M.chew=0"
    check "robot friend scares a muncher" "$(waitfor "robots[3].rest > 0 && munchers[0].full > 0 && !eaten")"
    shot friend
    js "munchers.forEach(m=>{m.full=99999})"
    for i in 0 1 2 4 5; do
        js "const B=robots[$i];if(player.room!==B.room)placeInRoom(B.room,5,5);lookAtRoom(S,B.room);player.gx=B.gx+1.3;player.gy=B.gy+0.5;steerTo(B.gx+0.5,B.gy+0.5)"
        check "robot $i free" "$(waitfor "robots[$i].free")"
    done
    js "player.gx=367;player.gy=6;player.path=[];player.idle=0"; sleep 0.3; shot king
    for i in 1 2 3 4 5 6; do tap 690 560; waitfor "hunt.king >= $i" 5 >/dev/null; done
    check "king is full, you get the crown" "$(waitfor "!kingHungry() && player.look.hat === 'crown' && hatsFound.includes('crown')")"
    sleep 3; shot portal
    js "player.gx=365;player.gy=5;player.path=[]"; sleep 0.2
    tap_at portal.sprite 48
    check "flying home" "$(waitfor cutscene)"
    check "you steer" "$(waitfor '!!film.fly')"
    sleep 1; js "film.fly.y0=film.fly.ship.y"; tap 400 450
    check "ship follows the mouse" "$(waitfor 'Math.abs(film.fly.ship.y - 450) < 15')"
    sleep 2; shot flight
    js "film.fly.dist=FLY_FRAMES-5"
    check "home" "$(waitfor "!cutscene && player.room === 'home'" 15)"
    sleep 0.7; shot home
    reload
    check "still home after reload" "$(q "player.room === 'home' && player.look.hat === 'crown'")"
    play; sleep 0.3
    tap 400 555; sleep 0.4; shot planets
    js "window.__old=1"; tap 575 210                       # candy planet
    check "new game on the candy planet" "$(waitfor "!window.__old && !!portal && titleOpen && planetKey === 'candy' && hunt.found.length === 0 && hunt.robots.length === 0 && !hunt.king && player.room === 'crash' && hatsFound.includes('crown')" 20)"
}

extras_part() {
    js "store.set('crashed',true)"; play
    js "placeInRoom('shop',8,6);lookAtRoom(S,'shop');player.idle=0;steerTo(244,6.3)"
    check "ghost fish gives a clue" "$(waitfor "hunt.clue && ghost.told && spots.filter(s=>s.clue).length === 3")"
    sleep 1; shot ghost
    js "const H=hatThings.find(h=>h.id==='chips');placeInRoom('shop',4,1.2);steerTo(H.gx,H.gy)"
    check "found the chip hat" "$(waitfor "player.look.hat === 'chips'")"
    sleep 0.3; shot hat
    for P in candy ice lava sea moon; do
        js "store.set('planet','$P')"; reload; play
        for r in crash forest beach town; do js "placeInRoom('$r',6,6);lookAtRoom(S,'$r')"; sleep 0.3; shot $P-$r; done
        check "$P planet, hat still on" "$(q "planetKey === '$P' && player.look.hat === 'chips'")"
    done
}

fun_part() {
    js "store.set('crashed',true);stars=20;addStars(0);savePlayerAs('home')"; reload; play; sleep 0.2
    tap 768 92; sleep 0.3
    check "shop opens" "$(q menuOpen)"
    tap 145 369; tap 485 369; tap 315 257; tap 315 145; sleep 0.3; shot starshop         # plant, sofa, yarn, red ship
    check "bought 4 things" "$(q "stars === 11 && ['plant','sofa','yarn','ship:red'].every(i=>owned.includes(i)) && store.get('ship') === 'red'")"
    tap 745 42; check "shop closes" "$(waitfor '!menuOpen && !frozen()')"
    js "player.gx=164.5;player.gy=6;steerTo(164.5,4.5)"
    check "into the house" "$(waitfor "player.room === 'house'")"
    sleep 0.5; tap 690 560; sleep 0.2; shot house
    check "walls change" "$(q "store.get('wall') === 1")"
    q "(()=>{const s=decorThings.sofa,v=game.scene.scenes[0].cameras.main.worldView;window.__d={...decor.sofa};return [s.x-v.x,s.y-20-v.y].map(Math.round).join(' ')})()" > "$T_RUN/xy"
    drag $(python3 -c "import json;print(json.load(open('$T_RUN/xy'))['value'])") -60 90
    check "sofa moved and is saved" "$(waitfor "store.get('decor').sofa.y > __d.y + 1")"
    js "window.__s=stars"; tap 768 148; check "photo taken" "$(waitfor "store.get('album',[]).length === 1 && !photoing")"
    sleep 0.5; tap 768 204; sleep 0.8; shot album; tap 130 165; sleep 0.3; shot photo
    tap 290 545; tap 745 42; check "album closes" "$(waitfor '!frozen()')"
    reload; play
    check "house is saved" "$(q "player.room === 'house' && Object.keys(decorThings).length === 3 && owned.length === 5")"
    js "goToRoom(S,'home')"; sleep 0.5; check "home again" "$(q "player.room === 'home' && !!againBtn && againBtn.visible")"
}

games_part() {
    js "store.set('crashed',true);hunt.found=['forest','beach','town'];hunt.chips=true;hunt.robots=[1];hunt.finger=5;saveHunt();savePlayerAs('shop')"; reload; play; js "mischiefT=1e9";      # no Glitch: an upside-down screen and the taps miss sleep 0.2
    js "window.__s=stars"; tap 690 560; sleep 0.3; shot cook
    js "window.__bad=FOODS.findIndex(f=>f!==cook.order[0])"; tap $(q '160+__bad*120' | tr -dc 0-9) 480
    check "wrong food is fine" "$(q 'cook.step === 0 && menuOpen')"
    for n in 1 2 3 4; do
        for k in 0 1 2; do tap $(q "160+FOODS.indexOf(cook.order[$k])*120" | tr -dc 0-9) 480; done
        waitfor "!cook || (cook.n === $n && !cook.wait)" 5 >/dev/null
    done
    check "cooked for 4 robots" "$(waitfor 'stars === __s + 4 && !menuOpen')"
    js "placeInRoom('cyberDown',8.5,5.2);lookAtRoom(S,'cyberDown');munchers.forEach(m=>{m.full=99999});player.idle=0"; sleep 0.3; shot egg
    tap_at egg.sprite 15
    check "found the egg" "$(waitfor "!egg && baby && baby.hatch > 0")"
    js "baby.hatch=61;player.idle=0"
    check "it hatches" "$(waitfor "baby.hatch === 0")"
    sleep 1; tap_at baby.sprite 12
    check "baby eats" "$(waitfor 'baby.fed === 1')"; sleep 0.3; shot baby
    q "(()=>{const v=game.scene.scenes[0].cameras.main.worldView;return [baby.sprite.x-v.x,baby.sprite.y-12-v.y].map(Math.round).join(' ')})()" > "$T_RUN/xy"
    js "player.idle=0;window.__g=[baby.gx,baby.gy]"; drag $(python3 -c "import json;print(json.load(open('$T_RUN/xy'))['value'])") -150 -20
    check "you can drag the baby" "$(waitfor "baby.stay > 0 && !baby.held && Math.hypot(baby.gx-__g[0],baby.gy-__g[1]) > 1.5 && baby.fed === 1")"
    js "baby.stay=0"
    js "naughtyT=1e9;const C=robots[3],R=baby.rest;baby.rest=0;baby.fed=2;babyLook();window.__p=[baby.gx,baby.gy];baby.stay=9999;window.__c=[C.sprite.x,C.sprite.y,C.sprite.depth];C.sprite.setPosition(baby.sprite.x,baby.sprite.y).setDepth(999)"; sleep 0.3; tap_at baby.sprite 12; check "a click on the muncher behind a cage" "$(waitfor "baby.fed === 3")"; js "robots[3].sprite.setPosition(__c[0],__c[1]).setDepth(__c[2]);baby.stay=0"
    js "naughtyT=1e9"          # it must not eat the robot just when we click it
    for n in 5 11 17 23; do
        js "munchers.forEach(m=>{m.full=99999});player.idle=0;baby.fed=$n;baby.rest=0;babyArea()"; sleep 2; tap_at baby.sprite 12
        check "grows up: $((n + 1)) snacks" "$(waitfor "baby.fed === $((n + 1)) && babyAge() === $(((n + 1) / 6)) && baby.glow >= 0")"; sleep 2.2; shot grow$n
    done
    js "safeT=0;robots.forEach(r=>{r.rest=9999});const M=munchers.find(m=>m.room===player.room);player.idle=0;baby.help=0;window.__M=M;M.full=0;M.chew=0;M.gx=player.gx+0.7;M.gy=player.gy"
    check "grown-up muncher protects you" "$(waitfor "baby.help > 0 && !eaten && __M.full > 0")"; shot protect
    js "safeT=99999;munchers.forEach(m=>{m.full=99999});baby.fed=1;saveBaby();drawBabyHat(baby.hat,0);babyArea()"
    js "window.__s=stars"; tap 643 492
    check "race starts" "$(waitfor '!!film && !!film.race')"
    waitfor 'film.race.wait === 0' >/dev/null; sleep 0.4; tap 400 300
    check "jump" "$(waitfor 'film.race.h > 0')"; sleep 1.2; shot race
    js "film.race.walls.length=0;film.race.pp=RACE_LEN-20;film.race.rp=RACE_LEN-400"
    check "won 3 stars" "$(waitfor 'stars === __s + 3')"; sleep 0.3; shot won
    check "back in the city" "$(waitfor "!cutscene && player.room === 'cyberDown'")"
    js "window.__t=stars;store.wipeGame()"; reload
    check "baby and stars stay in a new game" "$(q "!!baby && baby.fed === 1 && stars > 0 && player.room === 'crash'")"
}

# Every other planet's own story, start to ship
planets1_part() { planets candy ice lava; }
planets2_part() { planets sea moon; }
planets() {
    for P in $*; do
        js "store.wipeGame();store.set('crashed',true);store.set('planet','$P')"; reload; play
        check "$P: own story, no fish shop" "$(q "!!STORY && !ROOMS.town.links.shop && goalText.text === questGoal() && questLeft() === STORY.things.length")"
        js "placeInRoom('town',6.2,4.7);lookAtRoom(S,'town');player.idle=0"
        check "$P: helper talks" "$(waitfor "helper.told && !!helper.bubble")"; sleep 0.4; shot story-$P
        case $P in
        candy) js "const T=questThings[0];placeInRoom(T.room,5,5);lookAtRoom(S,T.room);window.__x=T.gx;player.gx=T.gx-2;player.gy=T.gy;player.idle=0"
            check "bean runs away" "$(waitfor "Math.hypot(questThings[0].gx-__x,0)>0.6||questThings[0].gy!==5")"; shot quest-$P
            js "const T=questThings[0];T.tired=600;steerTo(T.gx,T.gy)"; check "caught a bean" "$(waitfor "hunt.quest.length === 1")";;
        ice) js "steerTo(fireG.gx+0.5,fireG.gy+0.5)"; check "took fire" "$(waitfor "torchT > 0 && torch.visible")"
            js "const T=questThings[0];placeInRoom(T.room,5,5);lookAtRoom(S,T.room);player.idle=0;steerTo(T.gx-0.5,T.gy)"; sleep 0.5; shot quest-$P
            check "penguin is free" "$(waitfor "hunt.quest.length === 1")"
            js "torchT=2"; check "fire goes out" "$(waitfor "torchT === 0 && !torch.visible")";;
        lava) js "const T=questThings[0];placeInRoom(T.room,5,5);lookAtRoom(S,T.room);player.idle=0;player.gx=T.gx-1.5;player.gy=T.gy;steerTo(T.gx,T.gy)"
            check "baby dragon follows" "$(waitfor "pals.length === 1")"
            js "updateDragons.t=189;player.path=[]"; sleep 0.8; shot quest-$P; check "lava hits: it runs home" "$(waitfor "pals.length === 0 && hunt.quest.length === 0")"
            js "pals.push(questThings[0]);updateDragons.t=0;placeInRoom('town',7,4.5);player.idle=0;steerTo(HELPER_AT.x+ROOMS.town.x0+1,4.5)"; check "back to Mum" "$(waitfor "hunt.quest.length === 1")";;
        sea) js "const T=questThings[0];placeInRoom(T.room,5,5);lookAtRoom(S,T.room);player.idle=0;steerTo(T.gx-0.5,T.gy)"
            check "song starts" "$(waitfor "menuOpen && questThings[0].song && !questThings[0].song.listen" 15)"; shot quest-$P
            js "window.__bad=(questThings[0].song.song[0]+1)%4"; tap $(q "145+__bad*170" | tr -dc 0-9) 450; check "wrong note: again" "$(q "questThings[0].song.listen")"
            waitfor "!questThings[0].song.listen" 15 >/dev/null
            for k in 0 1 2; do tap $(q "145+questThings[0].song.song[$k]*170" | tr -dc 0-9) 450; sleep 0.25; done
            check "pearl" "$(waitfor "hunt.quest.length === 1 && !menuOpen")";;
        moon) js "placeInRoom('forest',6.5,8.2);lookAtRoom(S,'forest');player.idle=0;steerTo(46.5,6.3)"; sleep 1; tap 690 560; sleep 0.6; shot quest-$P
            check "jumped into the secret cave" "$(waitfor "player.room === 'cave'")"; sleep 2; shot cave
            js "player.gx=443;player.gy=2.5;player.path=[]"; waitfor "player.z < 1" >/dev/null; tap 690 560
            check "jumped for the cheese" "$(waitfor "hunt.quest.join() === '3'")"
            js "placeInRoom('cave',1.5,4.5);steerTo(440.3,4.5)"; check "back out" "$(waitfor "player.room === 'forest'")";;
        esac
        js "STORY.things.forEach((t,i)=>{if(!hunt.quest.includes(i))questDone(S,i,true)});placeInRoom('town',9,6);lookAtRoom(S,'town');player.idle=0;steerTo(126.6,4.9)"
        check "$P: the present" "$(waitfor "hunt.gift === true")"
        js "placeInRoom('crash',6.5,6.5);lookAtRoom(S,'crash');player.idle=0;steerTo(4.3,4.3)"
        check "$P: flying home" "$(waitfor "cutscene && !!film")"; sleep 0.2; tap 710 560
        check "$P: home" "$(waitfor "player.room === 'home' && !cutscene && !!questBuddies")"; sleep 0.6; shot party-$P
    done
}

# New things in the shop and the cyber city
newcity_part() {
    js "store.set('crashed',true);hunt.found=['forest','beach','town'];hunt.chips=true;saveHunt();savePlayerAs('shop')"; reload; play
    check "fish finger wakes up" "$(waitfor "finger.wait === 0 && finger.sprite.visible")"; sleep 0.3; shot finger
    js "finger.gx=player.gx-1.5;finger.gy=player.gy"
    check "crumby hug, nothing lost" "$(waitfor "finger.wait > 100 && player.gx > 247")"
    for i in 1 2 3 4 5; do js "finger.cool=0;finger.slow=600;finger.gx=242"; tap 690 560; waitfor "hunt.finger >= $i" 4 >/dev/null; done
    check "ketchup makes a sandwich" "$(q "hunt.finger === 5 && !fingerAwake()")"; sleep 0.4; shot sandwich
    js "const r=radios[5];placeInRoom('cyber',4,7);lookAtRoom(S,'cyber');munchers.forEach(m=>{m.full=99999});player.idle=0;steerTo(r.gx+0.5,r.gy)"
    check "message from home" "$(waitfor "hunt.radios.includes(5) && !!radios[5].bubble")"; sleep 0.3; shot radio
    tap 92 490; check "magnet: on the ceiling" "$(waitfor "player.up && player.z === CEILING")"; sleep 0.3; shot ceiling
    js "munchers.forEach(m=>{m.full=0;m.gx=player.gx;m.gy=player.gy});safeT=0"; sleep 0.6
    check "munchers can't reach" "$(q "!eaten && player.up")"
    js "munchers.forEach(m=>{m.full=99999});steerTo(207.5,2)"; check "bolt flies to the magnet" "$(waitfor "hunt.bolts.includes(0)")"
    tap 92 490; check "let go" "$(waitfor "!player.up && player.z === 0 && !player.sprite.flipY")"
    tap 92 434; check "disguise on" "$(waitfor "!!player.dis && player.sprite.texture.key === 'playerRobot'")"; sleep 0.3; shot disguise
    js "safeT=0;player.path=[];player.idle=0;munchers[0].full=0;munchers[0].gx=player.gx+0.3;munchers[0].gy=player.gy"; sleep 0.6
    check "munchers are fooled" "$(q "!eaten")"
    js "player.dis.t=2"; check "achoo" "$(waitfor "!player.dis && alarmT > 0")"; check "and gulp" "$(waitfor "!!eaten")"; waitfor "!eaten" >/dev/null
    js "munchers.forEach(m=>{m.full=99999});mischiefT=99999;Math.__r=Math.random;Math.random=()=>0.1;startMischief(S);Math.random=Math.__r"; sleep 0.9; shot upsidedown
    check "upside down" "$(q "Math.abs(game.scene.scenes[0].cameras.main.rotation-Math.PI)<0.01")"
    js "mischief.t=1"; check "and back" "$(waitfor "!mischief && game.scene.scenes[0].cameras.main.rotation === 0")"
    js "player.gx=208;player.gy=3;player.path=[];player.idle=0;steerTo(buckets[0].gx,buckets[0].gy)"
    check "the Glitch steals the bucket" "$(waitfor "!!film && !!film.coast")"; sleep 5; shot coaster
    tap 700 400; check "you lean" "$(waitfor "film.coast.lean > 0.5")"; sleep 1; shot coaster2
    js "film.coast.d=COAST_LEN-10"
    check "caught: friend, one floor up" "$(waitfor "!cutscene && hunt.glitch && player.room === 'cyberUp'")"; sleep 0.8; shot glitch
    tap 737 492; check "ride again" "$(waitfor "!!film && !!film.coast && !film.coast.chase")"; tap 710 40
    check "back" "$(waitfor "!cutscene && player.room === 'cyberUp'")"
}

# Two browsers in one game: big map, typing, one ship
friends_part() {
    local A=$U B
    js "store.set('crashed',true);hunt.found=['forest','beach'];saveHunt();player.name='Ann';store.set('kitten',{name:'Ann',look:player.look});store.set('planet','earth')"
    second; B=$U
    js "store.set('crashed',true);hunt.found=['town'];saveHunt();player.name='Bob';player.look.fur='#8fe07a';store.set('kitten',{name:'Bob',look:player.look});store.set('sameScreen',false);savePlayerAs('beach')"
    U=$A; shot title2; tap 400 464; sleep 0.3; shot friends1; js "window.__old=1"; tap 400 165
    check "host gets a code and a big map" "$(waitfor "!window.__old && !!portal && menuOpen && ROOMS.crash.w === 30 && online.on && /^[A-Z]+-[0-9]{4}\$/.test(onlineSession.code)" 20)"; sleep 0.6; shot friends2
    CODE=$(q "onlineSession.code" | python3 -c "import sys,json;print(json.load(sys.stdin)['value'])")
    tap 400 440; play
    U=$B; tap 400 464; sleep 0.3
    for k in $(echo NOPE-0000 | fold -w1); do key $k; done; tap 400 430; check "wrong code" "$(waitfor "menuOpen && game.scene.scenes[0].children.list.some(o=>o.text&&o.text.includes('No game with that code'))")"
    for k in 1 2 3 4 5 6 7 8 9; do key '\uE003'; done
    for k in $(echo $CODE | fold -w1); do key $k; done; sleep 0.2; shot friends3; js "window.__old=1"; tap 400 430
    check "joined: host's adventure" "$(waitfor "!window.__old && !!portal && isGuest() && hunt.found.slice(0,2).join() === 'forest,beach' && cutscene" 20)"
    sleep 0.5; tap 710 560
    check "sees the host" "$(waitfor "!cutscene && online.others.size === 1 && [...online.others.values()][0].name === 'Ann'")"
    js "player.gx=7;player.gy=6;steerTo(8,6)"
    U=$A; check "host sees Bob, in green" "$(waitfor "[...online.others.values()].some(o=>o.name==='Bob'&&o.sprite.visible&&o.lookJson.includes('8fe07a')&&Math.abs(o.gx-8)<0.5)")"; shot together
    tap 768 260; sleep 0.3; shot chat; tap 150 215
    U=$B; check "hears 'Come here!'" "$(waitfor "[...online.others.values()][0].bubble && [...online.others.values()][0].bubble.text === 'Come here!'")"
    U=$A; tap 768 260; sleep 0.3; for k in H i ' ' 0 7 7 0 0 9 0 0 1 2 3; do key "$k"; done; key '\uE007'
    U=$B; check "typed words, but no phone number" "$(waitfor "[...online.others.values()][0].bubble && [...online.others.values()][0].bubble.text === 'Hi ***'")"
    js "const s=spots.find(s=>s.room==='town'&&s.i===hunt.where.town);placeInRoom('town',6,6);lookAtRoom(S,'town');player.idle=0;steerTo(s.gx+0.5,s.gy+0.5)"
    check "Bob finds the star map" "$(waitfor "hunt.found.includes('town')" 15)"
    U=$A; check "the host has it too" "$(waitfor "hunt.found.length === 3 && piecesLeft() === 0")"
    js "hunt.chips=true;hunt.glitch=true;saveHunt();munchers.forEach(m=>{m.full=99999});placeInRoom('cyber',2,5.5);lookAtRoom(S,'cyber');player.idle=0;const B=robots[0];player.gx=B.gx+1.2;player.gy=B.gy;steerTo(B.gx+0.6,B.gy)"
    check "host frees a robot" "$(waitfor "robots[0].free")"
    U=$B; check "free for Bob too, and it follows Ann" "$(waitfor "robots[0].free && hunt.chips && robotFriend() === null && robots[0].friend")"
    js "player.idle=0"; tap 768 260; sleep 0.4; tap 400 495
    check "jump to a friend" "$(waitfor "player.room === 'cyber' && !menuOpen")"; sleep 1.5; shot city2
    check "one boss for the munchers" "$(q "!amBoss()")"; U=$A; check "and it is the host" "$(q "amBoss()")"
    js "munchers[0].gx=207;munchers[0].gy=7;munchers[0].full=99999;munchers[0].path=[];munchers[0].wait=9999"
    U=$B; check "same muncher place" "$(waitfor "Math.hypot(munchers[0].gx-207,munchers[0].gy-7)<0.3")"
    shot bigcity
    U=$A; js "hunt.robots=[0,1,2,3,4,5];hunt.king=6;saveHunt();portalFilm(S)"; check "pilot waits" "$(waitfor "!!film && film.board")"
    U=$B; check "Bob can get in" "$(waitfor "!!getInBtn")"; sleep 0.3; shot getin; tap 400 470
    U=$A; check "Bob is in the ship" "$(waitfor "shipMates().length === 1")"; shot aboard
    check "flying" "$(waitfor "!!film && !!film.fly" 20)"; tap 400 480
    U=$B; check "Bob flies too" "$(waitfor "!!film && !!film.fly" 20)"; tap 400 480; check "steering together" "$(waitfor "Math.abs(film.fly.ship.y-480)<25")"; shot flytogether
    js "film.fly.dist=FLY_FRAMES-5"; U=$A; js "film.fly.dist=FLY_FRAMES-5"; check "Ann is home" "$(waitfor "player.room === 'home' && !cutscene" 15)"
    U=$B; check "Bob is home too" "$(waitfor "player.room === 'home' && !cutscene && [...online.others.values()][0].room === 'home'" 15)"; sleep 0.5; shot homeboth
    js "window.__old=1;location.reload()"
    check "reload: still in the game" "$(waitfor "!window.__old && !!portal && isGuest() && online.others.size === 1 && robots[0].free" 20)"
    U=$A; js "window.__old=1;store.wipeGame();store.set('planet','ice');onlineNewRound();location.reload()"
    check "host starts again on ice" "$(waitfor "!window.__old && !!portal && planetKey === 'ice' && online.on && !onlineSession.again" 20)"
    U=$B; check "Bob comes along" "$(waitfor "!!portal && planetKey === 'ice' && hunt.found.length === 0 && online.others.size === 1" 20)"
    waitfor "!titleOpen" >/dev/null; waitfor cutscene 3 >/dev/null; tap 710 560; waitfor "!cutscene" >/dev/null
    js "window.__old=1;leaveOnline()"
    check "Bob leaves: own adventure is safe" "$(waitfor "!window.__old && !!portal && !online.on && planetKey === 'earth' && hunt.found.join() === 'town' && player.room === 'beach'" 20)"
    no_errs
    U=$A; check "host sees Bob go" "$(waitfor "online.others.size === 0")"
}

key() { curl -s -XPOST "$U/actions" -H Content-Type:application/json -d "{\"actions\":[{\"type\":\"key\",\"id\":\"k\",\"actions\":[{\"type\":\"keyDown\",\"value\":\"$1\"},{\"type\":\"keyUp\",\"value\":\"$1\"}]}]}" >/dev/null; }

# baby muncher: a lost mouse-up, pottering about, shrinking; then Hide-n-Blend alone with the robots
blend_part() {
    js "localStorage.setItem(SAVE_PREFIX+'baby',JSON.stringify({hatch:0,fed:3}));store.set('crashed',true)"; reload; play
    js "autopilotOn=false;placeInRoom('crash',6,7);lookAtRoom(S,'crash');baby.held=true;baby.sprite.x+=90"
    check "a lost drag lets go" "$(waitfor "baby.held === false && baby.stay === 0")"; js "window.__g=[baby.gx,baby.gy]"
    check "it potters about" "$(waitfor "Math.hypot(baby.gx-__g[0],baby.gy-__g[1]) > 0.5")"
    check "knows when she is home" "$(q "(()=>{const R=Math.random,T=say;let t='';say=(w,x)=>{if(w===player)t+=x};Math.random=()=>0.1;autopilotOn=true;player.room='home';player.idle=99999;player.path=[];player.aiT=0;updatePlayer(game.scene.scenes[0]);Math.random=R;say=T;autopilotOn=false;placeInRoom('crash',6,7);return t==='Home sweet home!'})()")"
    js "baby.fed=24;baby.as=null;babyLook()"; for a in 0 1 2 3; do tap 768 364; check "shrunk: age $a" "$(waitfor "baby.as === $a && babyAge() === $a && store.get('baby').as === $a && babyHelps(munchers[0]) === false")"; sleep 0.9; shot age$a; done
    js "baby.t=199;baby.idle='';baby.t=699"; check "a teenager talks like one" "$(waitfor "BABY_AGES[3].idle.includes(baby.idle)")"; sleep 0.4; shot teen; tap 768 364; check "an adult again" "$(waitfor "baby.as === null && babyAge() === 4")"; sleep 0.8; shot age4
    js "baby.fed=3;babyLook()"; tap 768 364; check "shrinks" "$(waitfor "baby.as === -1 && baby.big.scale < 0.4")"; sleep 0.5; tap 768 364; check "big again" "$(waitfor "baby.as === null")"
    check "30 places with 8 things, good questions" "$(q "PLACES.length === 30 && new Set(PLACES.map(p=>p[1])).size === 30 && PLACES.every(p=>p[5].split(' ').length === 8 && new Set(p[5].split(' ')).size === 8) && RATHER.every(r=>FX_SAYS[r[1]] && FX_SAYS[r[3]])")"
    check "every place has furniture" "$(q "ROOMY.length === 30 && ROOMY.every(r=>/^[STCPGRKDBNHOLWQ.]{4}( [STCPGRKDBNHOLWQ.]{4}){2}\$/.test(r)) && new Set(ROOMY).size === 30")"
    check "1 minute and 2 minutes" "$(q "BLEND_T.hide === 60 && BLEND_T.seek === 120")"
    check "robots take turns too" "$(q "['seek','pick'].every(k=>ROBOT_TURNS[k].length===4&&new Set(ROBOT_TURNS[k]).size===4)")"; js "ROBOT_TURNS.seek=['me','bot0','bot1','bot2'];ROBOT_TURNS.pick=['me','me','me','me']"          # for this test: you first
    tap 768 312; check "lobby" "$(waitfor "!!blend && blend.key === '0:lobby'")"; sleep 0.3; shot bl-lobby; tap 400 420
    check "wheel" "$(waitfor "blend.G.ph === 'wheel' && blend.G.ids.length === 4 && bSeeker()")"; sleep 1.5; shot bl-wheel1
    check "wheel stops" "$(waitfor "blend.stop === blend.G.loc")"; sleep 0.2; shot bl-wheel2
    check "would you rather" "$(waitfor "blend.key === '1:rather'")"; js "blend.G.q=0"; sleep 0.3; shot bl-rather; tap 400 235; check "answer counts" "$(waitfor "blend.G.ans === 0")"
    check "seeker closes eyes" "$(waitfor "blend.key === '1:hide' && blend.fx === 'tiny'")"; sleep 0.3; shot bl-eyes
    check "then you seek" "$(waitfor "blend.key === '1:seek' && blend.things.filter(t=>t.hider).length === 3 && blend.things.length === 83")"; sleep 0.5; shot bl-seek
    js "blend.goal=blend.things[0];blend.me.x=blend.things[0].x;blend.me.y=blend.things[0].y"; check "wrong thing: frozen" "$(waitfor "blend.stun > 0 && blend.claims.length === 0")"
    check "then you can move" "$(waitfor "blend.stun <= 0")"
    js "const t=blend.things.find(t=>t.hider==='bot1');blend.me.x=t.x-60;blend.me.y=t.y;blend.G.left=60"; sleep 0.3; js "const F=blend.folk.get('bot1'),c=S.cameras.main;const T=blend.things.find(q=>!q.hider&&!q.small);T.x=F.x;T.y=F.y+4;T.txt.setPosition(BX+T.x,BY+T.y).setDepth(3200);window.__x=[F.txt.x-c.scrollX,F.txt.y-c.scrollY-12].map(Math.round)"; tap $(q "__x.join(' ')" | python3 -c "import json,sys;print(json.load(sys.stdin)['value'])")
    check "a click finds the robot, also behind a thing" "$(waitfor "blend.G.found.join() === 'bot1'")"; sleep 0.5; shot bl-found
    js "blend.claims.push('bot0','bot2')"; check "all found: points" "$(waitfor "blend.key === '1:end' && blend.G.pts[online.id] === 3")"; sleep 0.4; shot bl-end
    tap 400 490; check "round 2: you hide" "$(waitfor "blend.G.n === 2 && blend.G.seek === 'bot0'")"
    js "blend.G.left=0"; waitfor "blend.key === '2:rather'" >/dev/null; js "blend.G.q=4;blend.answer=1"; check "hide" "$(waitfor "blend.key === '2:hide' && blend.fx === 'snow'")"
    js "window.__p=blend.me.x"; key d; js "blend.things.forEach(t=>t.txt.input.enabled=false)"; tap 600 300; check "you walk" "$(waitfor "blend.me.x > __p + 60")"; js "blend.things.forEach(t=>t.txt.input.enabled=true);blend.me.p=-1;blend.me.c=4"; tap 543 552; check "the palette works for a kitten too" "$(waitfor "blend.me.p >= 0 && blend.me.c === 0 && blend.folk.get(online.id).txt.visible")"; tap 543 552; check "red" "$(waitfor "blend.me.c === 1 && blend.folk.get(online.id).txt.tintTopLeft === (((0xff7a7a&255)<<16)|(0xff7a7a&0xff00)|(0xff7a7a>>16)) || blend.folk.get(online.id).txt.tintTopLeft === 0xff7a7a")"; sleep 0.2; shot bl-red; js "blend.me.c=4"; tap 97 552; tap 543 552; check "you look like a thing" "$(waitfor "blend.me.p === 1 && blend.me.c === 0 && blend.folk.get(online.id).txt.visible && !blend.folk.get(online.id).cat.visible")"; shot bl-hide
    js "const c=S.cameras.main,v=c.worldView;window.__T=blend.things.find(t=>!t.small&&t.p!==1&&t.x+BX-v.x>120&&t.x+BX-v.x<680&&t.y+BY-v.y>130&&t.y+BY-v.y<440)||blend.things.find(t=>t.p!==1);blend.me.p=1;if(!v.contains(__T.x+BX,__T.y+BY)){blend.me.x=__T.x+100;blend.me.y=__T.y}"; sleep 0.3; tap_at "__T.txt" 15; check "click a thing: you are that" "$(waitfor "blend.me.p === blend.things.find(t=>t.txt.getBounds().contains(__T.x+BX,__T.y+BY-15)).p && blend.me.p !== 1")"; sleep 0.3; shot bl-click
    tap 484 552; check "drawing board" "$(waitfor "blend.pad.length > 10")"; drag 100 200 250 150; tap 586 212; drag 120 400 200 -100; js "window.__x=blend.me.x"; key d; sleep 0.3; shot bl-pad; tap 620 420; check "you are your drawing" "$(waitfor "blend.pad.length === 0 && blend.me.p === 8 && isDrawing(blend.me.d) && new Set(blend.me.d).size === 3 && blend.folk.get(online.id).txt.type === 'Image' && store.get('drawing') === blend.me.d && blend.me.x === __x")"
    check "friends get it, and it is small enough" "$(q "(()=>{const n=blendNews(),c=cleanBlend(JSON.parse(JSON.stringify(n)));return c.p===8&&c.d===blend.me.d&&cleanBlend({...n,d:'<x>'}).p===-1&&JSON.stringify(n).length<900})()")"
    sleep 0.4; shot bl-hide2; js "blend.me.c=4"; check "small and camouflaged, and so are some things" "$(waitfor "(F=>F.scale===0.6&&F.alpha<0.5)(blend.folk.get(online.id).txt) && blend.things.filter(t=>t.small&&t.txt.scale===0.6).length > 15 && blend.things.some(t=>!t.small&&t.txt.scale===1)")"; shot bl-camo
    tap 725 552; check "ready: seeking starts" "$(waitfor "blend.key === '2:seek'")"; js "window.__p=blend.me.x"; tap 690 552; check "taunt" "$(waitfor "blend.teases === 1")"; for k in 2 3 4 5 6; do sleep 0.7; tap 690 552; done; check "endless taunts" "$(waitfor "blend.teases >= 5")"; js "blend.teases=1;blend.things.forEach(t=>{t.tz=Math.max(t.tz||0,1)});window.__p=blend.me.x"; tap 600 300; sleep 4; shot bl-hidden
    check "you sneak while the robot looks" "$(q "Math.abs(blend.me.x - __p) > 40 && blend.G.ph === 'seek' && Math.abs(blend.folk.get(online.id).x - blend.me.x) < 5 && !!(blend.bots.bot0.to || blend.bots.bot0.at || blend.bots.bot0.seen)")"
    js "blend.G.left=0.1"; check "not found: points" "$(waitfor "blend.key === '2:end' && blend.G.pts[online.id] === 7")"
    tap 735 32; check "back in the game" "$(waitfor "!blend && !frozen() && player.room === 'crash'")"; sleep 0.5; shot bl-back
}
rounds_part() {
    js "store.set('crashed',true)"; reload; play
    js "BLEND_T.wheel=0.6;BLEND_T.rather=0;BLEND_T.hide=0.6;BLEND_T.seek=6;BLEND_T.end=0.3;startBlend(S,online.id);bNewRound()"
    check "a robot counts first, a robot chooses" "$(q "blend.G.seek === 'bot0' && blend.G.pick === 'bot1'")"; js "BLEND_T.rather=8"; check "the robot picks by itself" "$(waitfor "blend.G.n > 1 || (blend.G.ph === 'rather' && blend.G.ans >= 0 && blend.G.left < 3.1)")"; js "BLEND_T.rather=0"
    check "many rounds by themselves" "$(waitfor "blend.G.n > 4" 60)"; js "quitBlend(S)"
}
# pictures of all 30 places (not in make test)
tour_part() {
    reload; play; js "startBlend(S,online.id);bNewRound()"; sleep 0.4
    for n in $(seq 0 29); do js "Object.assign(blend.G,{n:$n+1,loc:$n,seed:$n,ph:'seek',left:99,ans:0,q:5,seek:online.id});S.cameras.main.setZoom(0.45)"; sleep 0.45; shot place$n; done
}
# the muncher's name and its real birthday; a page without a game server
bday_part() {
    js "localStorage.setItem(SAVE_PREFIX+'baby',JSON.stringify({hatch:0,fed:3}));store.set('crashed',true)"; reload; play; js "autopilotOn=false;naughtyT=1e9;placeInRoom('crash',6,7);lookAtRoom(S,'crash');nowDate=()=>new Date(2027,4,9,12);window.__s=stars"
    tap 768 416; sleep 0.4; shot bday-menu; tap 595 104; check "name panel" "$(waitfor "menuOpen")"; for k in M o m o; do key $k; done; tap 325 315; tap 675 315; sleep 0.3; shot bday-panel; tap 400 465
    check "name and day saved" "$(waitfor "!menuOpen && store.get('baby').name === 'Momo' && store.get('baby').born === '6-10' && daysToBirthday() === 32 && babyTag.visible && babyTag.text === 'Momo'")"
    js "nowDate=()=>new Date(2027,5,9,23,59)"; sleep 0.5; check "not a day early" "$(q "daysToBirthday() === 1 && stars === __s")"
    js "player.idle=0;nowDate=()=>new Date(2027,5,10,8)"; check "the party: 10 stars" "$(waitfor "stars === __s + 10 && baby.party === 2027 && baby.years === 1")"; sleep 1.5; shot bday-party; sleep 0.5; check "only once a year" "$(q "stars === __s + 10 && babyTag.text.includes('🎂')")"
    js "nowDate=()=>new Date(2027,5,11)"; sleep 0.4; check "over the next day" "$(q "daysToBirthday() === 365 && !babyParty.visible")"; js "player.idle=0;nowDate=()=>new Date(2028,5,10)"; check "and again next year" "$(waitfor "stars === __s + 20 && baby.years === 2")"
    check "29 February" "$(q "(()=>{const b=baby.born,n=nowDate;baby.born='2-29';nowDate=()=>new Date(2027,1,28);const a=daysToBirthday();nowDate=()=>new Date(2028,1,28);const c=daysToBirthday();baby.born=b;nowDate=n;return a===0&&c===1})()")"
    check "only numbers of a home network" "$(q "homeNumber('10.0.0.5')&&homeNumber('192.168.1.20')&&homeNumber('172.20.1.1')&&!homeNumber('8.8.8.8')&&!homeNumber('10.0.0')&&!homeNumber('10.0.0.999')&&numberLink('10.0.0.5','MEOW-1234')==='http://10.0.0.5:8000/?join=MEOW-1234'")"
    js "window.fetch=()=>Promise.resolve(new Response('<h1>404</h1>',{status:404}));openFriends(S,5100,'MEOW-1234')"; sleep 0.3; tap 400 430; check "no game server: a way to the friend" "$(waitfor "game.scene.scenes[0].children.list.some(o=>o.text&&o.text.includes('cannot play with friends'))")"; for k in 1 2 .; do key $k; done; sleep 0.3; shot nonumber
}
# what you type happens (wish.js)
wish_part() {
    js "store.set('crashed',true)"; reload; play; js "autopilotOn=false;placeInRoom('crash',6,7);lookAtRoom(S,'crash')"
    check "every idea does something" "$(q "WYR.flat().filter(t=>!wishOf(t).known).join() || true")"; q "'words: '+Object.keys(WORDS).length"
    check "a purple elephant that flies" "$(q "(f=>f.be==='🐘'&&f.tint===0xb56cff&&f.fly===1&&f.size<1)(wishOf('be a tiny purple elephant that can fly'))")"
    check "eat, ride, rain, have" "$(q "wishOf('eat 100 pizzas').eat.join()==='🍕' && wishOf('ride a dragon').ride==='🐉' && wishOf('it rains frogs').rain.join()==='🐸' && wishOf('have a puppy').items.join()==='🐶' && wishOf('I want babies').items.join()==='👶'")"
    check "any word at all" "$(q "(f=>f.rain[0]==='FLURBLEGORP'&&!f.known)(wishOf('a flurblegorp')) && ['','?!','constructor','__proto__','123','ça va','🦄'].every(t=>!!wishOf(t).notes) && wishOf('🦄').items[0]==='🦄'")"
    js "startRather(S)"; waitfor "myTurn()" >/dev/null; n=0
    for w in "be a tiny purple elephant that can fly|be a giant" "eat pizza|ride a dragon" "it rains frogs|have a flurblegorp" "be a rainbow unicorn and dance|walk upside down"; do n=$((n+1))
        js "W.words='$w'.split('|');W.sent=null;W.G.w=online.id;W.G.ph==='write'&&ratherDone()"; waitfor "W.G.ph === 'walk'" >/dev/null; js "W.bots.bot0.x=200;W.bots.bot0.tx=200;W.bots.bot1.x=620;W.bots.bot1.tx=620;W.me.x=$((n % 2 ? 300 : 520));W.G.left=0.3"
        check "it happens: $w" "$(waitfor "W.G.ph === 'show' && !!W.folk.get(online.id).S.fx && !!W.folk.get('bot0').S.fx")"; sleep 1.5; shot wish$n
        [ $n -lt 4 ] && { js "W.G.left=0;W.turns={bot0:99,bot1:99}"; waitfor "W.G.ph === 'write' && myTurn()" >/dev/null; }
    done
    js "W.G.ans[online.id]=0;W.P.close()"; check "it stays with you in the game" "$(waitfor "!W && !!spell && spellDraw.be.text === '🦄' && player.sprite.alpha === 0")"; sleep 0.6; shot wish-game; js "spell.until=0"; check "and then you are normal" "$(waitfor "!spell && player.sprite.alpha === 1 && player.sprite.scale === 2")"
}
# the muncher's 🧹 menu, a naughty baby, and a bigger home and house
care_part() {
    js "localStorage.setItem(SAVE_PREFIX+'baby',JSON.stringify({hatch:0,fed:3}));store.set('crashed',true);store.set('stars',100);store.set('owned',['ship:purple','teddy','sofa']);hunt.robots=[0];saveHunt()"; reload; play
    js "autopilotOn=false;placeInRoom('crash',6,7);lookAtRoom(S,'crash')"; sleep 1
    tap 768 416; check "care menu" "$(waitfor "menuOpen")"; sleep 0.3; shot care-menu; js "window.__s=stars;naughtyT=1e9"; tap 400 410; check "beamed to the house" "$(waitfor "player.room === 'house' && away.room === 'crash' && Math.abs(away.x-6) < 0.1")"; sleep 0.8; shot house-down
    js "steerTo(ROOMS.home.x0,0);player.gx=ROOMS.house.x0+9.5;player.gy=4.5"; check "the front door is shut" "$(q "!mayGo(game.scene.scenes[0],'home') && player.room === 'house'")"; js "player.path=[];player.gx=ROOMS.house.x0+5;player.gy=4"
    tap 768 416; sleep 0.4; shot care-house; tap 400 274; check "it washes up at the sink" "$(waitfor "!!baby.job && baby.job.icon === '🫧' && Math.hypot(baby.gx-ROOMS.house.x0-2.2,baby.gy-1.6) < 0.2")"; sleep 1; shot care-wash
    check "two stars for the chore" "$(waitfor "!baby.job && stars === __s+2 && baby.tired > 0 && !dirty('wash') && dirty('bins')")"; js "doCare(S,'bins')"; check "then it is tired" "$(q "!baby.job")"
    js "askMess(S,'bins')"; check "so you do it yourself" "$(waitfor "!dirty('bins') && stars === __s+3")"; js "doCare(S,'beds')"; check "beds are upstairs" "$(q "!baby.job")"
    for k in sweep laundry; do js "baby.tired=0;doCare(S,'$k');if(baby.job)baby.job.t=20"; check "$k" "$(waitfor "!baby.job && !dirty('$k')")"; done; js "stars=__s+3"
    js "player.gx=ROOMS.house.x0+6.5;player.gy=2.6;steerTo(ROOMS.house.x0+6.5,1.5)"; check "up the stairs" "$(waitfor "player.room === 'upstairs' && shownRoom === 'upstairs'")"; sleep 0.8; shot house-up
    for k in beds toys bath nap; do js "baby.tired=0;doCare(S,'$k');if(baby.job)baby.job.t=20"; check "$k upstairs" "$(waitfor "!baby.job && !(MESS['$k'] && dirty('$k'))")"; done; check "everything clean" "$(q "messNews().length === 0")"; js "cleaned.toys=0"; check "a mess comes back" "$(waitfor "messNews().join() === 'toys' && messG.length > 0")"
    js "player.gx=ROOMS.upstairs.x0+6.5;player.gy=2.6;steerTo(ROOMS.upstairs.x0+6.5,1.5)"; check "down again" "$(waitfor "player.room === 'house'")"; reload; play; check "a reload remembers the visit" "$(waitfor "player.room === 'house' && !!away && backBtn.visible")"; js "autopilotOn=false;naughtyT=1e9"
    tap 400 555; check "back to the adventure" "$(waitfor "player.room === 'crash' && !away && Math.abs(player.gx-6) < 0.6")"; js "stars=100;store.set('stars',100);window.__s=100"
    js "baby.fed=18;babyLook();baby.held=true;baby.heldT=0;S.input.manager.pointers[0].isDown=true;S.input.manager.pointers[0].buttons=1"; check "a teenager wriggles free" "$(waitfor "!baby.held && baby.stay > 0")"; js "S.input.manager.pointers[0].isDown=false;S.input.manager.pointers[0].buttons=0;baby.fed=3;babyLook()"
    js "naughtyT=1e9;updateFriend();babyEats(S)"; check "eats the robot friend" "$(waitfor "robots[0].sprite.alpha === 0 && naughtyNow()")"; sleep 0.5; shot care-eats; check "spits it out" "$(waitfor "robots[0].sprite.alpha === 1")"
    tap 768 416; sleep 0.4; shot care-naughty; tap 150 190; check "scolding helps" "$(waitfor "!naughtyNow() && baby.good === 2 && store.get('baby').good === 2")"; sleep 1.3; shot care-scold
    js "Math.__r=Math.random;Math.random=()=>0.1;doCare(S,'out');Math.random=Math.__r"; check "the baby cries on the chair" "$(waitfor "!!baby.job && baby.job.cry && baby.job.sit && !!baby.job.chair")"; sleep 1.2; shot chair-cry; js "window.__b=[baby.gx,baby.gy]"
    q "(()=>{const v=game.scene.scenes[0].cameras.main.worldView;return [baby.sprite.x-v.x,baby.sprite.y-12-v.y].map(Math.round).join(' ')})()" > "$T_RUN/xy"; drag $(python3 -c "import json;print(json.load(open('$T_RUN/xy'))['value'])") -120 20
    js "placeInRoom('forest',6,6);lookAtRoom(S,'forest')"; sleep 0.6; check "no moving, whatever you do" "$(q "!!baby.job && !baby.held && baby.room === 'crash' && baby.gx === __b[0] && baby.gy === __b[1]")"; js "placeInRoom('crash',6,7);lookAtRoom(S,'crash')"; js "baby.job.t=Math.min(baby.job.t,60)"; check "then it may go" "$(waitfor "!baby.job && baby.room === 'crash'")"
    js "baby.fed=18;babyLook();doCare(S,'out')"; check "a teenager never cries" "$(waitfor "!!baby.job && !baby.job.cry && !!baby.job.chair")"; sleep 0.8; shot chair-teen; js "baby.job.t=5;baby.fed=3;babyLook()"; waitfor "!baby.job" >/dev/null
    for k in out bath play nap praise; do js "doCare(S,'$k');if(baby.job)baby.job.t=20"; check "$k" "$(waitfor "!baby.job")"; done
    for f in 6 12 18; do js "baby.fed=$f;baby.sin=0;baby.good=0;naughtyT=1;player.idle=0"; check "with $f snacks it can eat somebody" "$(waitfor "naughtyNow()")"; waitfor "robots[0].sprite.alpha === 1" >/dev/null; done; js "baby.sin=0"
    js "baby.fed=24;naughtyT=1;player.idle=0"; sleep 0.5; check "a grown-up eats nobody" "$(q "naughtyT <= 1 && !naughtyNow()")"
}
wyr_part() {
    js "localStorage.setItem(SAVE_PREFIX+'baby',JSON.stringify({hatch:0,fed:3}));store.set('crashed',true);store.set('stars',100);store.set('owned',['ship:purple','teddy','sofa']);hunt.robots=[0];saveHunt()"; reload; play
    js "autopilotOn=false;placeInRoom('crash',6,7);lookAtRoom(S,'crash');naughtyT=1e9;window.__s=100"; sleep 0.5
    check "36 ideas" "$(q "WYR.length === 36 && new Set(WYR.flat()).size === 72 && WYR.flat().every(t=>t.length <= WYR_MAX)")"; tap 716 312; check "you write first" "$(waitfor "myTurn() && W.G.ids.length === 3")"
    for k in w a d; do key $k; done; key '\uE007'; for k in s e e; do key $k; done; sleep 0.3; shot wr-write; check "blue and red words" "$(q "W.words.join() === 'wad,see' && W.me.x === 400")"; tap 530 578
    check "then you walk" "$(waitfor "W.G.ph === 'walk' && W.G.t.join() === 'wad,see'")"; tap 650 400; check "to the red side" "$(waitfor "W.me.x > 600")"; sleep 0.6; shot wr-walk; js "W.G.left=Math.min(W.G.left,4)"
    check "red it is" "$(waitfor "W.G.ph === 'show' && W.G.ans[online.id] === 1 && Object.keys(W.G.ans).length >= 1")"; sleep 0.3; shot wr-show; js "W.G.left=0"; check "a robot writes next" "$(waitfor "W.G.n === 2 && W.G.w === 'bot0' && !myTurn()")"; check "and it did" "$(waitfor "W.G.ph === 'walk' && !!W.G.t")"
    js "window.__x=W.me.x;keys.LEFT.isDown=true"; check "the keys walk too" "$(waitfor "W.me.x < __x - 60")"; js "keys.LEFT.isDown=false;W.G.left=0"; waitfor "W.G.ph === 'show'" >/dev/null; js "W.G.left=0"; waitfor "W.G.w === 'bot1'" >/dev/null; js "W.G.left=0"; waitfor "W.G.ph === 'walk'" >/dev/null; js "W.G.left=0"; waitfor "W.G.ph === 'show'" >/dev/null; js "W.G.left=0"
    check "and you again" "$(waitfor "W.G.n === 4 && myTurn()")"; js "W.G.left=1"; check "too slow: an idea" "$(waitfor "W.G.ph === 'walk' && !!W.G.t")"; tap 745 42; check "closed" "$(waitfor "!W && !menuOpen")"
}
bigger_part() {
    js "localStorage.setItem(SAVE_PREFIX+'baby',JSON.stringify({hatch:0,fed:3}));store.set('crashed',true);store.set('stars',100);store.set('owned',['ship:purple','teddy','sofa']);hunt.robots=[0];saveHunt()"; reload; play
    js "autopilotOn=false;placeInRoom('crash',6,7);lookAtRoom(S,'crash');naughtyT=1e9;window.__s=100"; sleep 0.5
    js "placeInRoom('home',6,6);lookAtRoom(S,'home')"; sleep 1; shot home0; tap 690 496; check "bigger planet" "$(waitfor "ROOMS.home.w === 16 && stars === __s - 4 + 1 - 1 || ROOMS.home.w === 16")"; js "sizeHome(S,0,3)"; sleep 1; shot home3
    js "player.gx=ROOMS.home.x0+22;player.gy=18"; sleep 1.5; shot home3b; check "the camera comes along" "$(q "game.scene.scenes[0].cameras.main.worldView.contains(player.sprite.x,player.sprite.y)")"
    js "placeInRoom('house',5,5);lookAtRoom(S,'house')"; sleep 0.8; tap 690 496; check "bigger house" "$(waitfor "ROOMS.house.w === 13 && store.get('houseSize') === 1")"; sleep 0.5; shot house1; js "sizeHome(S,3,3)"; sleep 0.5; shot house3
    js "steerTo(ROOMS.house.x0+18.5,4.5)"; check "the door still works" "$(waitfor "player.room === 'home'")"; reload; check "sizes are saved" "$(q "houseLv === 3 && homeLv === 3 && ROOMS.house.w === 19")"
}
# A guest sees the same screen as the host
same_part() {
    js "store.set('crashed',true);store.set('planet','earth');store.set('baby',{hatch:0,fed:9});window.__old=1;hostGame()"; waitfor '!window.__old && !!portal && online.on' >/dev/null; sleep 0.6; A=$U
    tap 745 42; sleep 0.3; play; js "autopilotOn=false"; CODE=$(q "onlineSession.code" | python3 -c "import json,sys;print(json.load(sys.stdin)['value'])")
    second; B=$U; js "window.__old=1;joinGame('$CODE')"; waitfor '!window.__old && !!portal && online.on' >/dev/null; waitfor "!titleOpen" >/dev/null; waitfor cutscene 3 >/dev/null; tap 710 560; waitfor "!cutscene" >/dev/null; js "autopilotOn=false"
    U=$A; js "placeInRoom('town',20,18);lookAtRoom(S,'town')"; U=$B; check "Bob comes along to town" "$(waitfor "player.room === 'town' && shownRoom === 'town'")"; sleep 2.5; shot sameB
    CB=$(q "[Math.round(game.scene.scenes[0].cameras.main.scrollX/12),Math.round(game.scene.scenes[0].cameras.main.scrollY/12)].join()"); U=$A; shot sameA; echo "cameras: $CB $(q "[Math.round(game.scene.scenes[0].cameras.main.scrollX/12),Math.round(game.scene.scenes[0].cameras.main.scrollY/12)].join()")"
    XY=$(q "[game.scene.scenes[0].cameras.main.scrollX,game.scene.scenes[0].cameras.main.scrollY].join()" | python3 -c "import json,sys;print(json.load(sys.stdin)['value'])"); U=$B
    check "the same picture" "$(waitfor "Math.hypot(game.scene.scenes[0].cameras.main.scrollX-${XY%,*},game.scene.scenes[0].cameras.main.scrollY-${XY#*,}) < 25")"
    js "player.gx=ROOMS.town.x0+2;player.gy=2"; check "Bob is never off the screen" "$(waitfor "(()=>{const v=game.scene.scenes[0].cameras.main.worldView;return v.contains(player.sprite.x,player.sprite.y)})()")"
    js "const L=ROOMS.town.links.crash;player.gx=ROOMS.town.x0+L.x+0.5;player.gy=L.y+0.5;player.idle=0"; check "doors are for the host" "$(q "!mayGo(game.scene.scenes[0],'crash') && player.room === 'town'")"
    U=$A; js "munchers.forEach(m=>{m.full=99999});placeInRoom('cyber',12,12);lookAtRoom(S,'cyber')"; U=$B; check "and to the city" "$(waitfor "player.room === 'cyber'")"
    U=$A; js "startRather(S)"; U=$B; check "Would You Rather for both" "$(waitfor "!!W && W.G.n === 1 && W.G.ids.length === 2 && !myTurn()")"; U=$A; js "W.words=['hug a bear','ring 077 0090 0123'];ratherDone()"
    U=$B; check "Bob reads it, without the phone number" "$(waitfor "W.G.ph === 'walk' && W.G.t.join() === 'hug a bear,ring ***'")"; tap 150 400; U=$A; tap 250 330; check "Ann sees Bob walk to blue" "$(waitfor "[...W.folk.values()].length === 2 && [...W.folk].some(([id,F])=>id !== online.id && F.x < 200)")"; js "W.G.left=Math.min(W.G.left,1.5)"; check "both the same" "$(waitfor "W.G.ph === 'show' && W.same === 1")"
    U=$B; check "Bob sees it too" "$(waitfor "W.G.ph === 'show' && W.same === 1")"; sleep 0.3; shot wr-two; U=$A; js "W.G.left=0"; U=$B; check "now Bob writes" "$(waitfor "W.G.n === 2 && myTurn()")"; sleep 0.3; shot wr-bob; tap 290 578; sleep 0.2; tap 530 578; U=$A; check "Ann gets Bob's question" "$(waitfor "W.G.ph === 'walk' && !!W.G.t && W.G.w !== online.id")"; U=$B
    tap 745 42; sleep 1; check "Bob can leave it" "$(q "!W && !menuOpen")"; U=$A; js "W.P.close()"; U=$B; waitfor "!ratherHost()" >/dev/null
    U=$A; js "startBlend(S,online.id)"; U=$B; waitfor "!!blend" >/dev/null; js "quitBlend(S)"; sleep 1; check "Bob can leave Hide-n-Blend" "$(q "!blend")"; U=$A; js "quitBlend(S)"; U=$B; waitfor "!sameNo" >/dev/null
    U=$A; js "startBlend(S,online.id)"; U=$B; check "Hide-n-Blend starts for both" "$(waitfor "!!blend")"; U=$A; js "quitBlend(S)"; U=$B; check "and stops for both" "$(waitfor "!blend" 15)"
    U=$A; js "hunt.robots=[0,1,2,3,4,5];hunt.king=6;saveHunt();portalFilm(S)"; U=$B; check "Bob is in the ship by himself" "$(waitfor "!!film && film.board && online.ship.pilot !== online.id")"; check "both fly" "$(waitfor "!!film && !!film.fly" 25)"; js "film.fly.dist=FLY_FRAMES-5"; U=$A; waitfor "!!film && !!film.fly" >/dev/null; js "film.fly.dist=FLY_FRAMES-5"
    check "home" "$(waitfor "player.room === 'home' && !cutscene" 20)"; js "placeInRoom('house',5,5);lookAtRoom(S,'house')"; U=$B; check "into the house together" "$(waitfor "player.room === 'house' && !cutscene" 20)"; sleep 0.5; shot sameHouse
    tap 80 218; check "you can turn it off" "$(waitfor "!sameOn && !sameHost() && mayGo(game.scene.scenes[0],'home')")"; U=$A; js "placeInRoom('home',6,6);lookAtRoom(S,'home')"; sleep 1.5; U=$B; check "then Bob stays" "$(q "player.room === 'house'")"; no_errs; U=$A
}

# Two friends at home: one house, eating friends, the next planet together
live_part() {
    js "store.set('crashed',true);store.set('planet','earth');store.set('baby',{hatch:0,fed:2});store.set('owned',['ship:purple','teddy']);store.set('decor',{teddy:{x:3,y:3}});store.set('houseSize',1);window.__old=1;hostGame()"; waitfor '!window.__old && !!portal && online.on' >/dev/null; sleep 0.6; A=$U
    tap 745 42; sleep 0.3; play; CODE=$(q "onlineSession.code" | python3 -c "import json,sys;print(json.load(sys.stdin)['value'])")
    second; B=$U; js "store.set('kitten',{name:'Bob',look:player.look});store.set('sameScreen',false);store.set('owned',['ship:purple','sofa']);store.set('decor',{sofa:{x:2,y:2}});store.set('wall',4);window.__old=1;joinGame('$CODE')"; waitfor '!window.__old && !!portal && online.on' >/dev/null; waitfor "!titleOpen" >/dev/null; waitfor cutscene 3 >/dev/null; tap 710 560; waitfor "!cutscene" >/dev/null
    for u in $A $B; do U=$u; js "autopilotOn=false;naughtyT=1e9;placeInRoom('crash',7,8);lookAtRoom(S,'crash')"; done
    U=$A; waitfor "friendsIn('crash').length === 1" >/dev/null; js "babyEats(S)"; U=$B; check "Bob is eaten" "$(waitfor "!!gobbled && !player.sprite.visible")"; shot live-eaten; U=$A; check "Ann sees him gone" "$(waitfor "friendsIn('crash').length === 0")"; shot live-gulp; U=$B; check "Bob is out again" "$(waitfor "!gobbled && player.sprite.visible")"
    js "flyHome(S);film.fly||0"; check "Bob flies alone" "$(waitfor "!!film && !!film.fly" 20)"; js "film.fly.dist=FLY_FRAMES-5"; check "Bob lands at home" "$(waitfor "player.room === 'home' && !cutscene" 20)"
    U=$A; js "placeInRoom('home',7,7);lookAtRoom(S,'home')"; check "the same home planet" "$(waitfor "friendsIn('home').length === 1")"
    for u in $A $B; do U=$u; js "placeInRoom('house',5,5);lookAtRoom(S,'house')"; done; js "player.gx+=2"
    check "one house: everybody's things, Ann's size" "$(waitfor "houseLv === 1 && !!decorThings.teddy && !!decorThings.sofa && decor.teddy.x === 3 && friendsIn('house').length === 1")"; U=$A; check "Ann has Bob's sofa too" "$(waitfor "!!decorThings.sofa && [...online.others.values()][0].sprite.visible")"; sleep 0.6; shot live-house
    U=$B; js "moveDecor('teddy',6,4);homeEdit({id:'teddy',x:6,y:4})"; U=$A; check "Bob moves the teddy for both" "$(waitfor "decor.teddy.x === 6")"; U=$B; sleep 2; check "and it stays" "$(q "decor.teddy.x === 6")"
    check "everything fits in a message" "$(q "JSON.stringify({ev:online.ev,ship:shipNews(),bl:blendNews(),baby:babyNews(),home:homeNews()}).length < 1400")"
    js "placeInRoom('home',6,6);lookAtRoom(S,'home');choosePlanet(S,4200)"; sleep 0.4; shot live-choose; js "window.__old=1"; tap 575 210
    U=$A; check "Bob chose: Ann goes to the candy planet" "$(waitfor "planetKey === 'candy' && !!portal" 25)"; U=$B; check "Bob too" "$(waitfor "!window.__old && planetKey === 'candy' && !!portal && online.on" 25)"
    js "window.__old=1;leaveOnline()"; check "Bob's own house is safe" "$(waitfor "!window.__old && !!portal && houseLv === 0 && !!decorThings.sofa && !decorThings.teddy && decor.sofa.x === 2 && store.get('wall') === 4" 20)"; no_errs; U=$A
}

# Two friends: they see each other's muncher, and play Hide-n-Blend together
blend2_part() {
    js "store.set('crashed',true);store.set('baby',{hatch:0,fed:24});window.__old=1;hostGame()"; waitfor '!window.__old && !!portal && online.on' >/dev/null; sleep 0.6; A=$U
    js "document.title;if(menuOpen)0"; tap 745 42; sleep 0.3; play; CODE=$(q "onlineSession.code" | python3 -c "import json,sys;print(json.load(sys.stdin)['value'])")
    second; B=$U; js "store.set('kitten',{name:'Bob',look:player.look});store.set('sameScreen',false);store.set('baby',{hatch:0,fed:9,mini:1});window.__old=1;joinGame('$CODE')"; waitfor '!window.__old && !!portal && online.on' >/dev/null; waitfor "!titleOpen" >/dev/null; waitfor cutscene 3 >/dev/null; tap 710 560; waitfor "!cutscene" >/dev/null
    U=$A; for u in $A $B; do U=$u; js "autopilotOn=false;placeInRoom('crash',6,7);lookAtRoom(S,'crash')"; done; js "player.gx+=3"
    U=$A; check "Ann sees Bob's muncher" "$(waitfor "[...online.others.values()].some(o=>o.baby && o.baby.sprite.visible && Math.abs(o.baby.sprite.scale-0.45)<0.01)")"; sleep 1; shot babies
    U=$B; check "Bob sees Ann's big muncher" "$(waitfor "[...online.others.values()].some(o=>o.baby && o.baby.sprite.visible && o.baby.sprite.scale > 1.1)")"
    U=$A; tap 768 312; check "lobby" "$(waitfor "!!blend")"; U=$B; check "Bob is asked" "$(waitfor "!!blendJoin")"; sleep 0.3; shot bl2-ask; tap 400 400; check "Bob joins" "$(waitfor "!!blend && blend.key === '0:lobby'")"
    U=$A; check "Ann sees Bob in the lobby" "$(waitfor "bFriends().length === 1")"; js "BLEND_T.wheel=4"; tap 400 420
    U=$B; check "Bob sees the same wheel" "$(waitfor "blend.key === '1:wheel'")"; check "Bob chooses" "$(waitfor "blend.key === '1:rather' && blend.G.pick === online.id")"; sleep 0.3; tap 400 385
    U=$A; check "Ann gets his answer" "$(waitfor "blend.G.ans === 1")"; check "Ann is blind" "$(waitfor "blend.key === '1:hide' && bSeeker()")"
    U=$B; check "Bob hides" "$(waitfor "blend.key === '1:hide'")"; js "Object.assign(blend.me,{x:500,y:400,p:3,c:2,r:true})"; SB=$(q "blend.things.map(t=>t.p+','+t.x.toFixed()).join()")
    U=$A; check "Ann seeks, Bob looks like a thing" "$(waitfor "blend.key === '1:seek' && blend.things.some(t=>t.hider && t.x === 500 && t.y === 400) && [...blend.folk.values()].some(F=>F.txt && F.txt.visible && !F.cat.visible && !F.tag.visible)")"
    [ "$SB" = "$(q "blend.things.filter(t=>!t.hider).map(t=>t.p+','+t.x.toFixed()).join()")" ] && echo 'same place: {"value":true}' || { echo "  ^ FAIL same place"; OK=0; }
    js "blend.me.x=440;blend.me.y=420;blend.stun=0;bCheck(S,blend.things.find(t=>t.hider))"; check "found" "$(waitfor "blend.G.found.length === 1")"; U=$B; check "Bob knows" "$(waitfor "blend.G.found.includes(online.id)")"; check "points" "$(waitfor "blend.key === '1:end'")"
    sleep 0.4; shot bl2-end; U=$A; tap 400 490; U=$B; check "next round: Bob seeks" "$(waitfor "blend.G.n === 2 && blend.G.seek === online.id")"
    U=$A; js "quitBlend(S)"; U=$B; check "leader stops: Bob goes back" "$(waitfor "!blend && !frozen()")"; no_errs; U=$A
}

${1}_part
no_errs
[ $OK = 1 ] && echo PASS || { echo FAIL; exit 1; }
