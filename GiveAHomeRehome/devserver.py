#!/usr/bin/env python3
"""Static dev server that disables browser caching, so edits to the game's
JS files are always picked up on reload.

It is also the game's online server (online.js). Only the game itself is
served (index.html, the root *.js files and assets/), never the rest of the
folder, because with `make tunnel` it can be reached from the internet.

Games are private: the host gets an invite code (e.g. PAWS-42) and only
players with that code see each other.

  POST /mp/host   {"id", "kind"}             -> {"code"}
  POST /mp/sync   my state (+ "code"; the host also sends "world")
                  -> {"players": [...], "world": host's world, "actions": [...] (host only), "kind"}
  POST /mp/action {"code", "id", "action"}    (a friend did a job: the host's game handles it)
  POST /mp/leave  {"code", "id"}
  GET  /mp/info   -> {"ips", "port", "tunnel", "games"}

Also GET /tts?who=k|p&t=<text> -> a WAV of Stella (k) or Leo (p) saying it
(espeak-ng through ctypes; Firefox here has no speech voices; voice.js).
Players not heard from for 8 seconds are dropped; an empty game goes away.
"""
import http.server
import json
import os
import random
import socket
import sys
import threading
import time
import urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
TUNNEL_FILE = os.path.join(HERE, '.tunnel-url')
GAMES = {}            # code -> {'kind', 'host', 'players': {id: state}, 'world', 'actions': [], 't'}
LOCK = threading.Lock()
TIMEOUT = 8.0
MAX_BODY = 24 * 1024
MAX_GAMES = 60
MAX_PLAYERS = 4       # owner asked: four people in a game (you + 3 friends)
WORDS = ['PAWS', 'PURR', 'WOOF', 'MEOW', 'HOP', 'TAIL', 'BARK', 'FLUFF', 'BUNNY', 'KITTY']


def lan_ips():
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('10.255.255.255', 1))       # no packet is sent; just picks the LAN interface
        ips.add(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    return sorted(i for i in ips if not i.startswith('127.'))


def tunnel_url():
    try:
        with open(TUNNEL_FILE) as f:
            u = f.read().strip()
        return u if u.startswith('https://') else None
    except OSError:
        return None


def clean_state(d):
    """Keep only the fields the game uses, with sane sizes."""
    out = {'id': str(d.get('id', ''))[:40], 'name': str(d.get('name', '?'))[:20], 'room': str(d.get('room', ''))[:30],
           'say': str(d.get('say', ''))[:140], 'duty': str(d.get('duty', ''))[:12]}
    for k in ('gx', 'gy', 'sayAt'):
        try:
            out[k] = float(d.get(k, 0))
        except (TypeError, ValueError):
            out[k] = 0.0
    for k in ('frame', 'face', 'lie'):
        try:
            out[k] = int(d.get(k, 0))
        except (TypeError, ValueError):
            out[k] = 0
    design = d.get('design')
    out['design'] = design if isinstance(design, dict) and len(json.dumps(design)) < 2000 else None
    return out


def tidy(now):
    for code in list(GAMES):
        g = GAMES[code]
        for pid in [p for p, s in g['players'].items() if now - s['t'] > TIMEOUT]:
            del g['players'][pid]
        if not g['players'] and now - g['t'] > TIMEOUT:
            del GAMES[code]


def new_code():
    for _ in range(200):
        code = f"{random.choice(WORDS)}-{random.randint(10, 99)}"
        if code not in GAMES:
            return code
    return None


def game_file(path):
    """The only files served: the game itself."""
    p = urllib.parse.unquote(urllib.parse.urlparse(path).path)
    if p in ('/', '/index.html', '/voices.html'):     # voices.html: hear and pick the voices
        return True
    if '..' in p or '\\' in p:
        return False
    if p.count('/') == 1 and p.endswith('.js'):
        return True
    return p.startswith('/assets/') and p.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.json', '.mp3', '.ogg', '.wav'))


# ---- Speech for Stella and Leo (voice.js): espeak-ng straight from its library
TTS_LOCK = threading.Lock()
TTS = {'lib': None, 'rate': 22050, 'buf': [], 'cb': None, 'failed': False}
TTS_VOICES = {   # voice, words a minute, pitch 0-100, pitch range 0-100
    'k': ('en-gb+f5', 170, 99, 95),    # Stella: a cute high voice (owner asked; voice.js plays it a bit faster/higher too)
    'p': ('en-gb+m3', 150, 42, 45),    # Leo: calm and polite
}


# Real-person voices (owner asked "no computer"; their dad agreed to install it):
# Piper (neural speech, runs offline) in ~/.local/share/gahr-voices with one
# voice each. voice.js plays them a little faster/higher so they sound younger.
PIPER_DIR = os.path.expanduser('~/.local/share/gahr-voices')
PIPER_VOICES = {'k': ('en_GB-jenny_dioco-medium.onnx', 1.15), 'p': ('en_US-joe-medium.onnx', 1.1)}   # model, length scale (slower: voice.js speeds it up)


# Every voice you can pick on voices.html (name -> engine + settings)
VOICE_OPTIONS = {
    'jenny': ('piper', ('en_GB-jenny_dioco-medium.onnx', 1.15)),
    'joe': ('piper', ('en_US-joe-medium.onnx', 1.1)),
    'robot-girl': ('espeak', ('en-gb+f5', 170, 99, 95)),
    'robot-girl-2': ('espeak', ('en-us+f2', 165, 80, 80)),
    'robot-boy': ('espeak', ('en-gb+m3', 150, 42, 45)),
    'robot-boy-2': ('espeak', ('en-us+m1', 160, 65, 60)),
}


def piper_wav(who, text, pick=None):
    import subprocess, tempfile
    exe = os.path.join(PIPER_DIR, 'piper', 'piper')
    model, length = pick or PIPER_VOICES[who]
    model = os.path.join(PIPER_DIR, model)
    if not (os.path.exists(exe) and os.path.exists(model)):
        return None
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, 'say.wav')
        try:
            subprocess.run([exe, '-m', model, '-f', out, '--length_scale', str(length), '-q'], input=text.encode('utf-8'),
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=20, check=True)
            with open(out, 'rb') as f:
                return f.read()
        except (subprocess.SubprocessError, OSError):
            return None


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


def tts_wav(who, text, v=None, real=False):
    """real: real-person (Piper) voices only, never the robotic espeak ones
    (owner: "no robotic voice"); None if Piper can't say it."""
    models = piper_models()
    if v in VOICE_OPTIONS or v in models:
        kind, pick = VOICE_OPTIONS[v] if v in VOICE_OPTIONS else ('piper', (models[v], 1.1))
        if not (real and kind != 'piper'):
            wav = piper_wav(who, text, pick) if kind == 'piper' else espeak_wav(who, text, pick)
            if wav:
                return wav
    wav = piper_wav(who, text)
    if wav or real:
        return wav
    return espeak_wav(who, text)


def espeak_wav(who, text, pick=None):
    import ctypes, io, wave
    with TTS_LOCK:
        if TTS['failed']:
            return None
        if TTS['lib'] is None:
            try:
                lib = ctypes.CDLL('libespeak-ng.so.1')
                CB = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.c_void_p)
                def cb(wav, n, ev):
                    if wav and n > 0:
                        TTS['buf'].append(ctypes.string_at(wav, n * 2))
                    return 0
                TTS['cb'] = CB(cb)
                TTS['rate'] = lib.espeak_Initialize(2, 0, None, 0)    # synchronous: samples come to the callback
                lib.espeak_SetSynthCallback(TTS['cb'])
                TTS['lib'] = lib
            except OSError:
                TTS['failed'] = True
                return None
        lib = TTS['lib']
        voice, rate, pitch, rng = pick or TTS_VOICES[who]
        TTS['buf'] = []
        lib.espeak_SetVoiceByName(voice.encode())
        lib.espeak_SetParameter(1, rate, 0)
        lib.espeak_SetParameter(3, pitch, 0)
        lib.espeak_SetParameter(4, rng, 0)
        t = text.encode('utf-8') + b'\0'
        lib.espeak_Synth(t, len(t), 0, 0, 0, 1, None, None)
        lib.espeak_Synchronize()
        out = io.BytesIO()
        w = wave.open(out, 'wb')
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(TTS['rate'])
        w.writeframes(b''.join(TTS['buf']))
        w.close()
        return out.getvalue()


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

    def do_GET(self):
        if self.path.startswith('/mp/info'):
            with LOCK:
                tidy(time.time())
                games = len(GAMES)
            return self.send_json({'ips': lan_ips(), 'port': self.server.server_address[1], 'tunnel': tunnel_url(), 'games': games})
        if self.path.startswith('/tts/options'):
            people = [m for m in piper_models() if m not in ('jenny_dioco', 'joe')]
            return self.send_json({'options': ['jenny', 'joe'] + people + [k for k in VOICE_OPTIONS if k.startswith('robot')],
                                   'piper': os.path.exists(os.path.join(PIPER_DIR, 'piper', 'piper'))})
        if self.path.startswith('/tts?'):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            who = (q.get('who') or ['k'])[0]
            text = ''.join(ch for ch in (q.get('t') or [''])[0] if ch.isprintable())[:160]   # short lines only
            v = (q.get('v') or [''])[0]
            real = (q.get('real') or [''])[0] == '1'
            wav = tts_wav(who, text, v, real) if who in TTS_VOICES and text.strip() else None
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

    def do_POST(self):
        d = self.read_json()
        if d is None:
            return self.send_json({'error': 'bad request'}, 400)
        now = time.time()
        pid = str(d.get('id', ''))[:40]
        code = str(d.get('code', '')).strip().upper()[:12]
        with LOCK:
            tidy(now)
            if self.path.startswith('/mp/host'):
                if not pid:
                    return self.send_json({'error': 'bad request'}, 400)
                if len(GAMES) >= MAX_GAMES:
                    return self.send_json({'error': 'The server is full'}, 503)
                code = new_code()
                GAMES[code] = {'kind': str(d.get('kind', 'free'))[:12], 'host': pid, 'players': {}, 'world': None, 'actions': [], 't': now}
                return self.send_json({'code': code})
            g = GAMES.get(code)
            if self.path.startswith('/mp/leave'):
                if g:
                    g['players'].pop(pid, None)
                return self.send_json({'ok': True})
            if not g:
                return self.send_json({'error': 'No game with that code'}, 404)
            if self.path.startswith('/mp/action'):
                a = d.get('action')
                # A phone text to another player (visit.js): kept until they sync
                if pid in g['players'] and isinstance(a, dict) and a.get('t') == 'text':
                    to = str(a.get('to', ''))[:40]
                    box = g.setdefault('inbox', {}).setdefault(to, [])
                    if to in g['players'] and len(box) < 20:
                        box.append({'from': pid, 'name': g['players'][pid]['name'], 'text': str(a.get('text', ''))[:140]})
                    return self.send_json({'ok': True})
                if pid in g['players'] and len(g['actions']) < 100:
                    if isinstance(a, dict) and len(json.dumps(a)) < 500:
                        g['actions'].append({'from': pid, 'name': g['players'][pid]['name'], 'action': a})
                return self.send_json({'ok': True})
            if self.path.startswith('/mp/sync'):
                if not pid:
                    return self.send_json({'error': 'bad request'}, 400)
                if pid not in g['players'] and len(g['players']) >= MAX_PLAYERS:
                    return self.send_json({'error': 'That game is full'}, 403)
                me = clean_state(d)
                me['t'] = now
                g['players'][pid] = me
                g['t'] = now
                host = pid == g['host']
                if host and isinstance(d.get('world'), dict) and len(json.dumps(d['world'])) < 12000:
                    g['world'] = d['world']
                out = {'players': [{k: v for k, v in p.items() if k != 't'} for p in g['players'].values() if p['id'] != pid],
                       'kind': g['kind'], 'host': host, 'hostId': g['host'], 'world': None if host else g['world'],
                       'inbox': g.get('inbox', {}).pop(pid, [])}
                if host:
                    out['actions'], g['actions'] = g['actions'], []
                return self.send_json(out)
        self.send_error(404)

    def log_message(self, fmt, *args):
        if '/mp/' not in (self.path or ''):
            super().log_message(fmt, *args)


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    http.server.ThreadingHTTPServer(('', port), GameHandler).serve_forever()
