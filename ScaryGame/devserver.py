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

Add game endpoints (e.g. online play) as more do_GET/do_POST branches;
cap request sizes (MAX_BODY) and keep shared state behind LOCK.
"""
import http.server
import json
import os
import subprocess
import sys
import tempfile
import threading
import urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
PIPER_DIR = os.path.expanduser('~/.local/share/gahr-voices')
MAX_BODY = 24 * 1024
LOCK = threading.Lock()
TTS_CACHE = {}          # (voice, text) -> wav bytes; the same lines come up again and again
TTS_CACHE_MAX = 300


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
    with tempfile.TemporaryDirectory() as d:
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

    def do_GET(self):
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
        if '/tts' not in (self.path or ''):
            super().log_message(fmt, *args)


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f'Game at http://127.0.0.1:{port}/')
    http.server.ThreadingHTTPServer(('', port), GameHandler).serve_forever()
