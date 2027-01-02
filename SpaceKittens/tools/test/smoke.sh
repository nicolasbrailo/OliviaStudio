#!/bin/bash
# One part of the story: smoke.sh start | earth | shop | city | king | extras | fun | games (make test runs them all, all.sh)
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
    js "store.set('crashed',true);hunt.found=['forest','beach','town'];hunt.chips=true;saveHunt();savePlayerAs('cyber')"; reload; play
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
    js "store.set('crashed',true);hunt.found=['forest','beach','town'];hunt.chips=true;hunt.robots=[3];saveHunt();savePlayerAs('cyber')"; reload; play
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
    js "window.__old=1"; tap 400 250                       # candy planet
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
    for P in candy ice lava sea; do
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
    js "store.set('crashed',true);hunt.found=['forest','beach','town'];hunt.chips=true;hunt.robots=[1];saveHunt();savePlayerAs('shop')"; reload; play; sleep 0.2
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
    js "window.__s=stars"; tap 690 492
    check "race starts" "$(waitfor '!!film && !!film.race')"
    waitfor 'film.race.wait === 0' >/dev/null; sleep 0.4; tap 400 300
    check "jump" "$(waitfor 'film.race.h > 0')"; sleep 1.2; shot race
    js "film.race.walls.length=0;film.race.pp=RACE_LEN-20;film.race.rp=RACE_LEN-400"
    check "won 3 stars" "$(waitfor 'stars === __s + 3')"; sleep 0.3; shot won
    check "back in the city" "$(waitfor "!cutscene && player.room === 'cyberDown'")"
    js "window.__t=stars;store.wipeGame()"; reload
    check "baby and stars stay in a new game" "$(q "!!baby && baby.fed === 1 && stars > 0 && player.room === 'crash'")"
}

${1}_part
no_errs
[ $OK = 1 ] && echo PASS || { echo FAIL; exit 1; }
