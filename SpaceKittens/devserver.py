#!/usr/bin/env python3
"""Dev server for the game: `make localserve` -> http://127.0.0.1:8000/

- Sends Cache-Control: no-store so edits always show up on reload.
- Serves ONLY the game (index.html, root *.js, assets/ media), never the
  rest of the folder (it binds all interfaces, and may one day be tunnelled
  to the internet).
- GET /tts?v=<voice>&t=<text>  -> WAV of a real-person Piper voice saying it
  (voice.js). Voices live in ~/.local/share/gahr-voices (`make voices`;
  shared with Give A Home, Rehome). No robot fallback: 404 if Piper or the
  voice is missing, and the game stays quiet.
- GET /tts/options -> the voices that are installed.

Playing with friends (online.js), up to 4 players, private by invite code:
  POST /mp/host  {id, key, code?, planet, hunt} -> {code}   (same key again = a new round)
  POST /mp/peek  {code}                         -> {planet, round, hunt}
  POST /mp/sync  my state + {code, round, hunt} -> {players, hunt, order, host, round}
  POST /mp/leave {code, id}
  GET  /mp/info  -> {ips, port, tunnel}
The server adds everybody's progress together (merge_hunt); it only ever
grows within a round. Players not heard from for 8 s are dropped; an empty
game goes away after 2 minutes. Everything from the network is cut to known
fields and sizes: with `make tunnel` this can be reached from the internet.
"""
import http.server
import json
import os
import random
import re
import socket
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
PIPER_DIR = os.path.expanduser('~/.local/share/gahr-voices')
MAX_BODY = 24 * 1024
LOCK = threading.Lock()
TTS_CACHE = {}          # (voice, text) -> wav bytes; the same lines come up again and again
TTS_CACHE_MAX = 300
TTS_BUSY = threading.Semaphore(3)      # Piper processes at once

# --- playing with friends ---------------------------------------------------
TUNNEL_FILE = os.path.join(HERE, '.tunnel-url')
GAMES = {}              # code -> {key, host, planet, round, hunt, players: {id: state}, t}
BAD_CODES = {}          # address -> [times of wrong codes] (nobody gets to guess codes)
PLAYER_TIMEOUT, GAME_TIMEOUT, MAX_GAMES, MAX_PLAYERS = 8.0, 120.0, 60, 4
WORDS = ['MEOW', 'STAR', 'MOON', 'PURR', 'ROCKET', 'PAWS', 'COMET', 'ROBOT', 'CHIPS', 'ALIEN']
PLANETS = ('earth', 'candy', 'ice', 'lava', 'sea', 'moon')
HUNT_LISTS = {'found': ('forest', 'beach', 'town'), 'robots': range(6), 'radios': range(6), 'quest': range(6), 'bolts': range(9)}
HUNT_FLAGS = ('chips', 'clue', 'glitch', 'gift')
HUNT_COUNTS = {'king': 6, 'finger': 5}


def num(v, lo=-10000.0, hi=10000.0):
    try:
        v = float(v)
    except (TypeError, ValueError, OverflowError):
        return 0.0
    return max(lo, min(hi, v)) if v == v else 0.0


def merge_hunt(old, new):
    """The team's progress: what was there plus what's new, known fields only."""
    new = new if isinstance(new, dict) else {}
    out = {'where': old.get('where') or {}}
    if not out['where']:
        w = new.get('where') if isinstance(new.get('where'), dict) else {}
        out['where'] = {k: int(num(w.get(k), 0, 3)) for k in HUNT_LISTS['found']}
    for k, allowed in HUNT_LISTS.items():
        have = list(old.get(k, []))
        add = new.get(k) if isinstance(new.get(k), list) else []
        for x in add[:12]:
            if isinstance(x, (int, str)) and not isinstance(x, bool) and x in allowed and x not in have:
                have.append(x)
        out[k] = have
    for k in HUNT_FLAGS:
        out[k] = bool(old.get(k)) or new.get(k) is True
    for k, top in HUNT_COUNTS.items():
        out[k] = max(old.get(k, 0), int(num(new.get(k), 0, top)))
    return out


def safe_words(t):
    """What somebody said, without e-mail and web addresses or phone numbers."""
    t = str(t)[:300]
    for bad in (r'\S+@\S+', r'(?i)(https?://|www\.)\S+', r'(?i)\b\S+\.(com|net|org|co|uk|io|tv|gg|me|app)\b\S*', r'\d(?:[\s().+-]*\d){5,}'):
        t = re.sub(bad, '***', t)
    return ''.join(ch for ch in t if ch.isprintable())[:140]


def clean_state(d):
    out = {'id': str(d.get('id', ''))[:40], 'name': str(d.get('name', '?'))[:12], 'room': str(d.get('room', ''))[:12],
           'say': safe_words(d.get('say', ''))}
    for k in ('gx', 'gy', 'z', 'sayAt', 'roomT'):
        out[k] = num(d.get(k), -1e15, 1e15)
    for k in ('frame', 'face'):
        out[k] = int(num(d.get(k), -9, 9))
    for k in ('up', 'dis', 'safe', 'hidden'):
        out[k] = d.get(k) is True
    look, extra = d.get('look'), d.get('extra')
    out['look'] = look if isinstance(look, dict) and len(json.dumps(look)) < 400 else None
    out['extra'] = extra if isinstance(extra, dict) and len(json.dumps(extra)) < 2500 else {}
    return out


def tidy(now):
    for code in list(GAMES):
        g = GAMES[code]
        for pid in [p for p, s in g['players'].items() if now - s['t'] > PLAYER_TIMEOUT]:
            del g['players'][pid]
        if not g['players'] and now - g['t'] > GAME_TIMEOUT:
            del GAMES[code]
    for who in [w for w, ts in BAD_CODES.items() if now - ts[-1] > 60]:
        del BAD_CODES[who]


def new_code(wish):
    if re.fullmatch(r'[A-Z]{4,6}-\d{4}', wish) and wish not in GAMES:
        return wish                     # the same code again after a server restart
    while True:
        code = f'{random.choice(WORDS)}-{random.randint(1000, 9999)}'
        if code not in GAMES:
            return code


def lan_ips():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(('10.255.255.255', 1))       # no packet is sent; just picks the LAN interface
            ip = s.getsockname()[0]
        return [] if ip.startswith('127.') else [ip]
    except OSError:
        return []


def tunnel_url():
    try:
        with open(TUNNEL_FILE) as f:
            u = f.read().strip()
        return u if u.startswith('https://') else None
    except OSError:
        return None


def multiplayer(path, d, who):
    """One /mp/ request -> (answer, http code). Call with LOCK held."""
    now = time.time()
    tidy(now)
    pid, key = str(d.get('id', ''))[:40], str(d.get('key', ''))[:40]
    code = str(d.get('code', '')).strip().upper()[:12]
    g = GAMES.get(code)
    if path == '/mp/host':
        if not pid or len(key) < 8:
            return {'error': 'bad request'}, 400
        if not g or g['key'] != key:
            if len(GAMES) >= MAX_GAMES:
                return {'error': 'The server is full'}, 503
            code = new_code(code)
            g = GAMES[code] = {'key': key, 'round': random.randint(1, 10 ** 6), 'players': {}}
        g.update(host=pid, planet=d.get('planet') if d.get('planet') in PLANETS else 'earth',
                 round=g['round'] + 1, hunt=merge_hunt({}, d.get('hunt')), t=now)
        return {'code': code, 'round': g['round']}, 200
    if path == '/mp/leave':
        if g:
            g['players'].pop(pid, None)
        return {'ok': True}, 200
    if not g:
        tries = BAD_CODES.setdefault(who, [])
        tries[:] = [t for t in tries if now - t < 60][-40:] + [now]
        if len(tries) > 30:
            return {'error': 'Too many tries. Wait a minute!'}, 429
        return {'error': 'No game with that code'}, 404
    if path == '/mp/peek':
        if len(BAD_CODES.get(who, [])) > 30:
            return {'error': 'Too many tries. Wait a minute!'}, 429
        if len(g['players']) >= MAX_PLAYERS:
            return {'error': 'That game is full'}, 403
        return {'planet': g['planet'], 'round': g['round'], 'hunt': g['hunt']}, 200
    if path == '/mp/sync' and pid:
        if pid not in g['players'] and len(g['players']) >= MAX_PLAYERS:
            return {'error': 'That game is full'}, 403
        me = clean_state(d)
        me['t'] = now
        g['players'][pid] = me
        g['t'] = now
        if key and key == g['key']:
            g['host'] = pid             # the host's page was loaded again
        if d.get('round') == g['round']:
            g['hunt'] = merge_hunt(g['hunt'], d.get('hunt'))
        return {'players': [{k: v for k, v in p.items() if k != 't'} for p in g['players'].values() if p['id'] != pid],
                'hunt': g['hunt'], 'order': list(g['players']), 'host': g['host'], 'round': g['round']}, 200
    return {'error': 'bad request'}, 400


def game_file(path):
    """The only files served: the game itself."""
    p = urllib.parse.unquote(urllib.parse.urlparse(path).path)
    if p in ('/', '/index.html'):
        return True
    if '..' in p or '\\' in p:
        return False
    if p.count('/') == 1 and p.endswith('.js'):
        return True
    return p.startswith('/assets/') and p.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.json', '.mp3', '.ogg', '.wav'))


def piper_models():
    """Every downloaded Piper voice: short name (alan, amy…) -> model file."""
    try:
        files = os.listdir(PIPER_DIR)
    except OSError:
        return {}
    out = {}
    for f in sorted(files):
        if f.endswith('.onnx'):
            parts = f[:-5].split('-')          # en_GB-alan-medium
            if len(parts) == 3:
                out[parts[1]] = f
    return out


def piper_wav(voice, text):
    exe = os.path.join(PIPER_DIR, 'piper', 'piper')
    model = piper_models().get(voice)
    if not model or not os.path.exists(exe):
        return None
    key = (voice, text)
    with LOCK:
        if key in TTS_CACHE:
            return TTS_CACHE[key]
    with TTS_BUSY, tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, 'say.wav')
        try:
            # length_scale > 1 = a bit slower; voice.js plays it faster/higher as wanted
            subprocess.run([exe, '-m', os.path.join(PIPER_DIR, model), '-f', out, '--length_scale', '1.1', '-q'],
                           input=text.encode('utf-8'), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                           timeout=20, check=True)
            with open(out, 'rb') as f:
                wav = f.read()
        except (subprocess.SubprocessError, OSError):
            return None
    with LOCK:
        if len(TTS_CACHE) >= TTS_CACHE_MAX:
            TTS_CACHE.pop(next(iter(TTS_CACHE)))
        TTS_CACHE[key] = wav
    return wav


class GameHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=HERE, **kw)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_json(self, obj, code=200):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        n = int(self.headers.get('Content-Length') or 0)
        if n <= 0 or n > MAX_BODY:
            return None
        try:
            d = json.loads(self.rfile.read(n))
            return d if isinstance(d, dict) else None
        except (ValueError, UnicodeDecodeError):
            return None

    def do_HEAD(self):
        if not game_file(self.path):
            return self.send_error(404)
        return super().do_HEAD()

    def do_POST(self):
        d = self.read_json()
        if d is None:
            return self.send_json({'error': 'bad request'}, 400)
        who = self.headers.get('CF-Connecting-IP') or self.client_address[0]
        with LOCK:
            out, code = multiplayer(urllib.parse.urlparse(self.path).path, d, who)
        self.send_json(out, code)

    def do_GET(self):
        if self.path.startswith('/mp/info'):
            return self.send_json({'ips': lan_ips(), 'port': self.server.server_address[1], 'tunnel': tunnel_url()})
        if self.path.startswith('/tts/options'):
            return self.send_json({'voices': sorted(piper_models())})
        if self.path.startswith('/tts?'):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            text = ''.join(ch for ch in (q.get('t') or [''])[0] if ch.isprintable())[:160]   # short lines only
            voice = (q.get('v') or [''])[0]
            wav = piper_wav(voice, text) if text.strip() else None
            if not wav:
                return self.send_error(404)
            self.send_response(200)
            self.send_header('Content-Type', 'audio/wav')
            self.send_header('Content-Length', str(len(wav)))
            self.end_headers()
            self.wfile.write(wav)
            return
        if not game_file(self.path):
            return self.send_error(404)
        return super().do_GET()

    def log_message(self, fmt, *args):
        if not (getattr(self, 'path', None) or '').startswith(('/tts', '/mp/')):
            super().log_message(fmt, *args)


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f'Game at http://127.0.0.1:{port}/')
    http.server.ThreadingHTTPServer(('', port), GameHandler).serve_forever()
