#!/bin/bash
# bash tools/test/club.sh: two browsers in one 🌐 game with friends, from the code to the light tower
cd "$(dirname "$0")/../.." || exit 1
export T_NAME=ScaryClub T_PORT=${T_PORT:-8827} T_GD=${T_GD:-4519}
. tools/test/lib.sh
BAD=0; GD2=$((T_GD + 50))
js() { q "(()=>{const S=game.scene.scenes[0];$1;return 1})()" >/dev/null; }
waitfor() { local r end=$(( $(date +%s) + ${2:-20} )); while :; do r=$(q "$1"); case "$r" in *'"value":true'*) break;; esac; [ "$(date +%s)" -ge "$end" ] && break; sleep 0.15; done; echo "$r"; }
check() { echo "$1: $2"; case "$2" in *'"value":true'*) ;; *) echo "  ^ FAIL"; BAD=1;; esac; }
key() { curl -s -XPOST "$U/actions" -H Content-Type:application/json -d "{\"actions\":[{\"type\":\"key\",\"id\":\"k\",\"actions\":[{\"type\":\"keyDown\",\"value\":\"$1\"},{\"type\":\"keyUp\",\"value\":\"$1\"}]}]}" >/dev/null; }
bye() { curl -s -XDELETE "$B" >/dev/null; kill "$P2" 2>/dev/null; U=$A; down; }
trap bye EXIT
up; A=$U; waitfor 'titleOpen && !!club.ui' >/dev/null
geckodriver --port $GD2 --websocket-port $((GD2 + 5000)) >/dev/null 2>&1 & P2=$!; sleep 1
B="localhost:$GD2/session/$(curl -s -XPOST "localhost:$GD2/session" -H Content-Type:application/json -d '{"capabilities":{"alwaysMatch":{"moz:firefoxOptions":{"args":["-headless","--width=1000","--height=760"],"prefs":{"media.autoplay.default":0,"media.volume_scale":"0.0"}}}}}' | python3 -c "import sys,json;print(json.load(sys.stdin)['value']['sessionId'])")"
shot club-title; tap 400 168; sleep 0.3; shot club-start; tap 400 170
check "host gets a code" "$(waitfor "club.on && /^[A-Z]{4,6}-\\d{4}\$/.test(club.session.code)")"; sleep 1.5; shot club-choose
check "no Suzy, no Cody, nobody locked" "$(q "clubChars().length === PLAY_AS.length-2 && !clubChars().includes('Suzy') && !clubChars().includes('Cody')")"
tap 112 104; check "host picks somebody" "$(waitfor "friendSkin === clubChars()[1]")"; tap 660 552; sleep 0.6; shot club-code
CODE=$(q "club.session.code" | python3 -c "import sys,json;print(json.load(sys.stdin)['value'])")
tap 400 415; check "host plays" "$(waitfor "clubOn() && !titleOpen && player.room === 'hall' && !partner.here")"
js "monster.timer=1e9"
U=$B; curl -s -XPOST "$U/url" -H Content-Type:application/json -d "{\"url\":\"http://127.0.0.1:$T_PORT/?join=$CODE\"}" >/dev/null
check "link opens the join page" "$(waitfor "typeof club !== 'undefined' && club.panel")"; sleep 0.3; shot club-join; tap 400 440
waitfor "club.on" >/dev/null; sleep 1; js "friendSkin='Galaxy';clubSave({...club.session,me:'Galaxy'})"; tap 660 552; sleep 0.5; tap 400 415
check "guest plays, same hiding places" "$(waitfor "clubOn() && player.skinned && club.others.size === 1")"
check "guest sees the host" "$(waitfor "[...club.others.values()].some(o=>o.sprite.visible && o.name === clubChars()[1])")"; SA=$(q "[club.seed,...club.clueAt.map(s=>s.name)].join()"); sleep 0.5; shot club-guest
U=$A; SB=$(q "[club.seed,...club.clueAt.map(s=>s.name)].join()"); [ "$SA" = "$SB" ] && echo "same places: ok" || { echo "  ^ FAIL places $SA $SB"; BAD=1; }
check "host sees the guest" "$(waitfor "[...club.others.values()].some(o=>o.sprite.visible && o.name === 'Galaxy')")"; shot club-host
U=$B; tap 770 84; sleep 0.3; shot club-chat; for k in H i ' ' w a s d ' ' 0 7 7 0 0 9 0 0 1 2; do key "$k"; done; key '\uE007'
U=$A; check "typed words, no phone number" "$(waitfor "[...club.others.values()].some(o=>o.bubble && o.bubble.text === 'Hi wasd ***')")"; shot club-words
js "const s=club.clueAt[0];appearIn(S,s.room,3.5,3.5,1);finishSearch(S,s)"; U=$B; check "clue counts for both" "$(waitfor "clubClues() === 1")"; check "basement still locked" "$(q "!!doorShut('basement')")"
# IT: the host's game moves it, the guest gets caught; then hiding works
js "player.hidden=null;club.safe=0"; U=$A; js "const R=ROOMS.hall;club.safe=1e6;Object.assign(monster,{room:'hall',gx:R.x0+2.5,gy:7.5,state:'idle',timer:600,shy:0})"
U=$B; check "guest sees IT come" "$(waitfor "monster.room === 'hall' && monster.sprite.visible && monster.state === 'chase'")"; shot club-it; check "IT catches the guest, nothing lost" "$(waitfor "runOver")"
check "guest is back at the start" "$(waitfor "!runOver && club.safe > 0 && clubClues() === 1 && clubOn()")"
U=$A; js "club.safe=0;sendMonsterAway(1e9);const s=spots.find(s=>s.room==='hall'&&s.kind==='hide');appearIn(S,'hall',1.5,1.5,1);useSpot(s)"; U=$B; js "club.safe=1e6"; U=$A
js "const R=ROOMS.hall;Object.assign(monster,{room:'hall',gx:R.x0+2.5,gy:7.5,state:'idle',timer:600})"; sleep 2; check "hiding works" "$(q "!!player.hidden && !runOver && monster.state !== 'chase'")"
js "sendMonsterAway(1e9);stopHiding();for(const s of club.clueAt) finishSearch(S,s)"; check "basement opens" "$(q "doorShut('basement') === null")"
js "finishSearch(S,club.keyAt);player.room='hall'"; U=$B; check "guest can go outside" "$(waitfor "club.team.key")"
js "appearIn(S,'hall',7.5,1.5,1);useSpot(spots.find(s=>s.kind==='exit'))"; check "in the street" "$(q "player.room === 'street'")"; sleep 0.8; shot club-street
js "finishSearch(S,club.fuseAt);appearIn(S,'square',6.5,5.5,1);useSpot(spots.find(s=>s.kind==='power'))"; check "guest wins" "$(q "club.won && runOver")"
U=$A; check "host wins too" "$(waitfor "club.won && runOver")"; sleep 0.5; shot club-win; tap 400 410; check "host plays again" "$(waitfor "clubOn() && !club.won && !runOver && club.team.looked.length === 0")"
U=$B; check "guest comes along" "$(waitfor "!club.won && !runOver && club.team.looked.length === 0")"; S1=$(q club.seed); U=$A; [ "$S1" = "$(q club.seed)" ] || { echo "  ^ FAIL new seed"; BAD=1; }
U=$B; js "localStorage.setItem('x',1);window.__old=1;location.reload()"; check "reload: still in the game" "$(waitfor "!window.__old && typeof club !== 'undefined' && club.on && club.panel && friendSkin === 'Galaxy'")"
js "window.__old=1;clubLeave()"; check "guest leaves, own game safe" "$(waitfor "!window.__old && typeof club !== 'undefined' && !club.on && titleOpen && !friendSkin && skinNow() === 'Suzy'")"; E2=$(errs)
U=$A; check "host alone again" "$(waitfor "club.others.size === 0")"; E1=$(errs); echo "errors: $E1 $E2"; [ "$E1$E2" = '{"value":[]}{"value":[]}' ] || BAD=1
[ $BAD = 0 ] && echo PASS || { echo FAIL; exit 1; }
