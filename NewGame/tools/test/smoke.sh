#!/bin/bash
# make test: load the game headless, press Play, walk, click a pet, report errors
cd "$(dirname "$0")/../.." || exit 1
. tools/test/lib.sh
trap down EXIT
up
sleep 3
tap 400 260; sleep 1                                   # ▶ Play
echo "title closed: $(q 'titleOpen')"
q "(()=>{walkTo(player.gx+3, player.gy+2); return 1})()" >/dev/null; sleep 3
echo "player: $(q '[player.room, +player.gx.toFixed(1), +player.gy.toFixed(1)]')"
shot home
q "(()=>{goToRoom(game.scene.scenes[0],'garden'); return 1})()" >/dev/null; sleep 2
shot garden
E=$(errs)
echo "errors: $E"
case "$E" in *'"value":[]'*) echo "PASS"; exit 0;; *) echo "FAIL"; exit 1;; esac
