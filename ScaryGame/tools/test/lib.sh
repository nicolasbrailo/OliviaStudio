# Headless Firefox test helpers (source me: . tools/test/lib.sh).
# Firefox here is a snap and cannot read /tmp, so the game is copied under
# ~/snap/firefox/common/ and served from there on its own port.
# Never touches the owner's server on port 8000. Its sound is off
# (media.volume_scale 0): headless Firefox really plays through the speakers,
# and the owner heard the tests while their own game was paused.
#
#   up            copy the game, start devserver (8807) + geckodriver (4499), open the game
#   q 'js expr'   run a JavaScript expression in the page and print the JSON result
#                 (emoji-safe; runs as a page <script>, so it sees the game's
#                 top-level let/const like player, ROOMS, coins)
#   tap X Y       real mouse click at game coordinates (800x600 canvas)
#   shot NAME     screenshot -> test-shots/NAME.png
#   errs          JS errors seen so far
#   down          stop everything this started (by saved pid) and delete the copy

T_ROOT=$(cd "$(dirname "${BASH_SOURCE:-$0}")/../.." 2>/dev/null && pwd || pwd)
T_NAME=${T_NAME:-$(basename "$T_ROOT")}      # set T_NAME, T_PORT and T_GD to run two at once
T_COPY="$HOME/snap/firefox/common/${T_NAME}-test"
T_RUN="$T_ROOT/test-shots/.run-$T_NAME"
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
    (cd "$T_COPY" && exec python3 devserver.py "$T_PORT" >/dev/null 2>&1) & echo $! > "$T_RUN/srv.pid"      # exec: so down() stops the server itself
    geckodriver --port "$T_GD" --websocket-port $((T_GD + 5000)) >/dev/null 2>&1 & echo $! > "$T_RUN/gd.pid"
    sleep 2
    curl -s -XPOST "localhost:$T_GD/session" -H Content-Type:application/json \
        -d '{"capabilities":{"alwaysMatch":{"moz:firefoxOptions":{"args":["-headless","--width=1000","--height=760"],"prefs":{"media.autoplay.default":0,"media.volume_scale":"0.0"}}}}}' \
        | python3 -c "import sys,json;print(json.load(sys.stdin)['value']['sessionId'])" > "$T_RUN/sid"
    U="localhost:$T_GD/session/$(cat "$T_RUN/sid")"
    curl -s -XPOST "$U/url" -H Content-Type:application/json -d "{\"url\":\"http://127.0.0.1:$T_PORT/\"}" >/dev/null
    sleep 4
}

q() {
    local enc
    enc=$(python3 -c "import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=''))" "$1")
    curl -s -XPOST "$U/execute/sync" -H Content-Type:application/json \
        -d "{\"script\":\"const s=document.createElement('script');s.textContent='try{window.__r=('+decodeURIComponent('$enc')+')}catch(e){window.__r=String(e)}';document.body.appendChild(s);s.remove();return window.__r\",\"args\":[]}"
    echo
}

tap() {
    # game coordinates -> page coordinates via the canvas' on-screen box
    local xy
    xy=$(q "(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return Math.round(r.left+$1*r.width/800)+','+Math.round(r.top+$2*r.height/600)})()" \
        | python3 -c "import sys,json;print(json.load(sys.stdin)['value'])")
    curl -s -XPOST "$U/actions" -H Content-Type:application/json -d "{\"actions\":[{\"type\":\"pointer\",\"id\":\"m\",\"parameters\":{\"pointerType\":\"mouse\"},\"actions\":[{\"type\":\"pointerMove\",\"x\":${xy%,*},\"y\":${xy#*,}},{\"type\":\"pointerDown\",\"button\":0},{\"type\":\"pause\",\"duration\":60},{\"type\":\"pointerUp\",\"button\":0}]}]}" >/dev/null
}

shot() {
    mkdir -p "$T_ROOT/test-shots"
    curl -s "$U/screenshot" | python3 -c "import sys,json,base64;open(sys.argv[1],'wb').write(base64.b64decode(json.load(sys.stdin)['value']))" "$T_ROOT/test-shots/$1.png"
    echo "$T_ROOT/test-shots/$1.png"
}

errs() { q "window.__errs"; }

down() {
    [ -n "$U" ] && curl -s -XDELETE "$U" >/dev/null
    for f in srv gd; do [ -f "$T_RUN/$f.pid" ] && kill "$(cat "$T_RUN/$f.pid")" 2>/dev/null; rm -f "$T_RUN/$f.pid"; done
    rm -rf "$T_COPY"
}
