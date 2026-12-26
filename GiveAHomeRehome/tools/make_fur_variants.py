#!/usr/bin/env python3
"""Generate extra, realistic cat coat patterns by palette-swapping existing
sprite sheets. Run from the repo root:  python3 tools/make_fur_variants.py

Each variant takes a base cat folder and maps exact pixel colours to new ones;
both the idle and walk sheets are recoloured with the same mapping."""
from pathlib import Path
from PIL import Image

CATS = Path('assets/AllCatsDemo')

# base folder -> (idle file, walk file)
BASES = {
    'Brown': ('IdleCattt.png', 'JumpCatttt.png'),        # grey with white paws/muzzle
    'TigerCatFree': ('IdleCatt.png', 'JumpCattt.png'),   # brown tabby
    'Siamese': ('IdleCattt.png', 'JumpCatttt.png'),      # seal point
}

VARIANTS = {
    # Black body, white muzzle/chest/paws
    'Tuxedo': ('Brown', {
        '5d5852': '262424',
        'c8beb3': 'eeeeee',
        'd8cec3': 'f8f8f8',
    }),
    'OrangeTabby': ('TigerCatFree', {
        'a67d50': 'e3913f',
        '3f3a33': 'a8541a',
        '1e1b17': '7e3f14',
        '161616': '7e3f14',
        'f8ead8': 'fbeedd',
    }),
    'GreyTabby': ('TigerCatFree', {
        'a67d50': '9b9b9b',
        '3f3a33': '4c4c4c',
        '1e1b17': '333333',
        '161616': '333333',
    }),
    'BluePointSiamese': ('Siamese', {
        'd6c4ac': 'e7e4df',
        '463218': '6b7686',
    }),
    'FlamePointSiamese': ('Siamese', {
        'd6c4ac': 'f1e6d6',
        '463218': 'd07a3a',
    }),
}


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def recolor(src, dst, mapping):
    im = Image.open(src).convert('RGBA')
    m = {rgb(k): rgb(v) for k, v in mapping.items()}
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and (r, g, b) in m:
                px[x, y] = (*m[(r, g, b)], a)
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst)


for name, (base, mapping) in VARIANTS.items():
    idle, walk = BASES[base]
    recolor(CATS / base / idle, CATS / name / 'Idle.png', mapping)
    recolor(CATS / base / walk, CATS / name / 'Walk.png', mapping)
    print('wrote', CATS / name)
