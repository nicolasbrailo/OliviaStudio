# Headless Firefox test helpers (source me: . tools/test/lib.sh).
# Firefox here is a snap and cannot read /tmp, so the game is copied under
# ~/snap/firefox/common/ and served from there on its own port.
# Never touches the owner's server on port 8000.
# The test browser is silent (media.volume_scale 0): the owner could hear the
# tests over their own game. Keep it that way.
#
#   up            copy the game, start devserver (8807) + geckodriver (4499), open the game
#   q 'js expr'   run a JavaScript expression in the page and print the JSON result
#                 (emoji-safe; runs as a page <script>, so it sees the game's
#                 top-level let/const like player, ROOMS, coins)
#   waitfor 'js' [s] poll until the expression is true (default 25 s: a busy computer walks slowly); prints the last result
#   tap X Y       real mouse click at game coordinates (800x600 canvas)
#   shot NAME     screenshot -> test-shots/NAME.png
#   errs          JS errors seen so far
#   down          stop everything this started (by saved pid) and delete the copy

T_ROOT=$(cd "$(dirname "${BASH_SOURCE:-$0}")/../.." 2>/dev/null && pwd || pwd)
T_NAME=$(basename "$T_ROOT")
T_ID=${T_ID:-}                 # give each test running side by side its own T_ID, T_PORT and T_GD
T_COPY="$HOME/snap/firefox/common/${T_NAME}-test$T_ID"
T_RUN="$T_ROOT/test-shots/.run$T_ID"
T_PORT=${T_PORT:-8807}
T_GD=${T_GD:-4499}
U=""

up() {
    rm -rf "$T_COPY"; mkdir -p "$T_COPY" "$T_RUN"
    cp -r "$T_ROOT"/index.html "$T_ROOT"/*.js "$T_ROOT"/devserver.py "$T_ROOT"/assets "$T_COPY"/
    # error spy, before anything else runs
    python3 - "$T_COPY/index.html" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
spy = ("<script>window.__errs=[];addEventListener('error',e=>__errs.push(String(e.message)));"
       "const __ce=console.error;console.error=(...a)=>{__errs.push(a.map(String).join(' '));__ce(...a)};</script>\n")
s = s.replace('<script src="https://cdn', spy + '    <script src="https://cdn', 1)
open(p, 'w').write(s)
PY
    (cd "$T_COPY" && exec python3 devserver.py "$T_PORT" >/dev/null 2>&1 & echo $! > "$T_RUN/srv.pid")
    browser "$T_GD" gd
    waitfor '(!!player && !!autopilotBtn) || __errs.length > 0' 20 >/dev/null
}

# A browser with the game open: browser <geckodriver port> <pid name>; U points at it
browser() {
    geckodriver --port "$1" --websocket-port $(($1 + 100)) >/dev/null 2>&1 & echo $! > "$T_RUN/$2.pid"
    for _ in $(seq 50); do curl -s "localhost:$1/status" >/dev/null && curl -s "localhost:$T_PORT/" >/dev/null && break; sleep 0.1; done
    curl -s -XPOST "localhost:$1/session" -H Content-Type:application/json \
        -d '{"capabilities":{"alwaysMatch":{"moz:firefoxOptions":{"args":["-headless","--width=1000","--height=760"],"prefs":{"media.autoplay.default":0,"media.volume_scale":"0.0"}}}}}' \
        | python3 -c "import sys,json;print(json.load(sys.stdin)['value']['sessionId'])" > "$T_RUN/$2.sid"
    U="localhost:$1/session/$(cat "$T_RUN/$2.sid")"
    curl -s -XPOST "$U/url" -H Content-Type:application/json -d "{\"url\":\"http://127.0.0.1:$T_PORT/\"}" >/dev/null
    waitfor '(!!player && !!autopilotBtn) || __errs.length > 0' 20 >/dev/null
}
# A second player (U = the new one; keep the old U to switch back)
second() { browser $((T_GD + 50)) gd2; waitfor '!!portal' >/dev/null; }

q() {
    local enc
    enc=$(python3 -c "import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=''))" "$1")
    curl -s -XPOST "$U/execute/sync" -H Content-Type:application/json \
        -d "{\"script\":\"const s=document.createElement('script');s.textContent='try{window.__r=('+decodeURIComponent('$enc')+')}catch(e){window.__r=String(e)}';document.body.appendChild(s);s.remove();return window.__r\",\"args\":[]}"
    echo
}

waitfor() {
    local r end=$(( $(date +%s) + ${2:-25} ))
    while :; do
        r=$(q "$1")
        case "$r" in *'"value":true'*) break;; esac
        [ "$(date +%s)" -ge "$end" ] && break
        sleep 0.15
    done
    echo "$r"
}

tap() {
    # game coordinates -> page coordinates via the canvas' on-screen box
    local xy
    xy=$(q "(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return Math.round(r.left+$1*r.width/800)+','+Math.round(r.top+$2*r.height/600)})()" \
        | python3 -c "import sys,json;print(json.load(sys.stdin)['value'])")
    curl -s -XPOST "$U/actions" -H Content-Type:application/json -d "{\"actions\":[{\"type\":\"pointer\",\"id\":\"m\",\"parameters\":{\"pointerType\":\"mouse\"},\"actions\":[{\"type\":\"pointerMove\",\"x\":${xy%,*},\"y\":${xy#*,}},{\"type\":\"pointerDown\",\"button\":0},{\"type\":\"pause\",\"duration\":60},{\"type\":\"pointerUp\",\"button\":0}]}]}" >/dev/null
}

# drag X Y DX DY   press at game coordinates, move by DX DY, let go (the canvas is scaled the same both ways)
drag() {
    local p
    p=$(q "(()=>{const r=document.querySelector('canvas').getBoundingClientRect(),k=r.width/800;return [r.left+$1*k,r.top+$2*k,r.left+($1+$3)*k,r.top+($2+$4)*k].map(Math.round).join(' ')})()" | python3 -c "import sys,json;print(json.load(sys.stdin)['value'])")
    set -- $p
    curl -s -XPOST "$U/actions" -H Content-Type:application/json -d "{\"actions\":[{\"type\":\"pointer\",\"id\":\"m\",\"parameters\":{\"pointerType\":\"mouse\"},\"actions\":[{\"type\":\"pointerMove\",\"x\":$1,\"y\":$2},{\"type\":\"pointerDown\",\"button\":0},{\"type\":\"pause\",\"duration\":80},{\"type\":\"pointerMove\",\"duration\":250,\"x\":$3,\"y\":$4},{\"type\":\"pause\",\"duration\":80},{\"type\":\"pointerUp\",\"button\":0}]}]}" >/dev/null
}

shot() {
    mkdir -p "$T_ROOT/test-shots"
    curl -s "$U/screenshot" | python3 -c "import sys,json,base64;open(sys.argv[1],'wb').write(base64.b64decode(json.load(sys.stdin)['value']))" "$T_ROOT/test-shots/$1.png"
    echo "$T_ROOT/test-shots/$1.png"
}

errs() { q "window.__errs"; }

down() {
    [ -f "$T_RUN/gd.sid" ] && curl -s -XDELETE "localhost:$T_GD/session/$(cat "$T_RUN/gd.sid")" >/dev/null
    [ -f "$T_RUN/gd2.sid" ] && curl -s -XDELETE "localhost:$((T_GD + 50))/session/$(cat "$T_RUN/gd2.sid")" >/dev/null
    rm -f "$T_RUN"/*.sid
    for f in srv gd gd2; do [ -f "$T_RUN/$f.pid" ] && kill "$(cat "$T_RUN/$f.pid")" 2>/dev/null; rm -f "$T_RUN/$f.pid"; done
    rm -rf "$T_COPY"
}
