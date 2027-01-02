#!/bin/sh
# Owner asked: friends at their own homes can join online games.
# Opens a free Cloudflare "quick tunnel" to the game server (no account
# needed) and writes its public https address to .tunnel-url, which the
# game shows in 🌐 Friends. The address changes every time. Ctrl+C stops it.
# Run `make localserve` first (in another terminal), then `make tunnel`.
PORT=${1:-8000}
cd "$(dirname "$0")/.." || exit 1
CF=$(command -v cloudflared || echo "$HOME/.local/bin/cloudflared")
if [ ! -x "$CF" ]; then echo "cloudflared is not installed (ask a grown-up)"; exit 1; fi
rm -f .tunnel-url
trap 'rm -f .tunnel-url' EXIT INT TERM
echo "Opening a tunnel to http://localhost:$PORT ..."
"$CF" tunnel --no-autoupdate --url "http://localhost:$PORT" 2>&1 | while IFS= read -r line; do
    u=$(printf '%s' "$line" | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | head -n1)
    if [ -n "$u" ] && [ ! -f .tunnel-url ]; then
        printf '%s\n' "$u" > .tunnel-url
        echo ""
        echo "  🌍 Friends anywhere can join at:  $u"
        echo "     (it can take a minute or two to start working)"
        echo "     (keep this window open; Ctrl+C closes the tunnel)"
        echo ""
    fi
done
