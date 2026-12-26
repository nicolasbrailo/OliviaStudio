#!/usr/bin/env python3
"""Finds gibberish: asks the running game server (port 8000) to say each line
of a JSON list [[voice, text], ...] (stdin) and flags the ones that take much
too long for their length. Get the list from the page with allLines()."""
import concurrent.futures as cf, io, json, statistics, sys, urllib.parse, urllib.request, wave
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000'
def go(x):
    b = urllib.request.urlopen(BASE + '/tts?' + urllib.parse.urlencode({'v': x[0], 't': x[1]})).read()
    w = wave.open(io.BytesIO(b))
    return x[0], x[1], w.getnframes() / w.getframerate()
with cf.ThreadPoolExecutor(3) as p:
    got = list(p.map(go, json.load(sys.stdin)))
ms = lambda r: 1000 * r[2] / (len(r[1]) + 8)
mid = {v: statistics.median(ms(r) for r in got if r[0] == v) for v in {r[0] for r in got}}
print(len(got), 'lines; normal ms per letter:', {k: round(v) for k, v in mid.items()})
bad = [r for r in got if ms(r) > 1.4 * mid[r[0]] or ms(r) > 100]
for r in bad: print('TOO LONG', r[0], round(r[2], 1), 's:', r[1])
print('OK' if not bad else f'{len(bad)} to fix')
