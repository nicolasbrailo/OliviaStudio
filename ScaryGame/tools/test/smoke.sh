#!/bin/bash
# make test: load the game headless, press Play, walk, search, see IT, report errors
cd "$(dirname "$0")/../.." || exit 1
. tools/test/lib.sh
trap down EXIT
up
sleep 3
tap 400 225; sleep 1                                   # ▶ Play
echo "title closed: $(q 'titleOpen')"
q "(()=>{enterHouse(game.scene.scenes[0]); talking.then=null; endTalk(); appearIn(game.scene.scenes[0],'bedroom',3.5,3.5); playerGoTo(6,5); return 1})()" >/dev/null; sleep 2
echo "player: $(q '[player.room, +player.gx.toFixed(1), +player.gy.toFixed(1)]')"
shot bedroom
for r in hall kitchen library nursery basement street square alley hospital ward; do
    q "(()=>{const s=game.scene.scenes[0], n=Object.keys(ROOMS['$r'].links)[0]; player.room=n; goToRoom(s,'$r'); return 1})()" >/dev/null; sleep 1; shot $r
done
E=$(errs)
echo "errors: $E"
case "$E" in *'"value":[]'*) echo "PASS"; exit 0;; *) echo "FAIL"; exit 1;; esac
