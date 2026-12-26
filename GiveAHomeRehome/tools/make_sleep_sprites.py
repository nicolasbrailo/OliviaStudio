#!/usr/bin/env python3
"""Generate curled-up sleeping cat sprites (eyes closed) for every coat.

The original art has no sleeping pose, so this draws one from a pixel
template in the same 32x32 style and recolours it per coat. Each coat gets
assets/AllCatsDemo/<Coat>/Sleep.png with 2 frames (breathing in and out).

Run from the repo root:  python3 tools/make_sleep_sprites.py
"""
from pathlib import Path
from PIL import Image

CATS = Path('assets/AllCatsDemo')

# Cat curled up in a ball: round back on the left, head tucked down on the
# right with eyes closed, tail wrapped around the front up to its chin. Legend:
#   .  transparent        O  outline
#   B  body               S  body shadow
#   H  head               M  muzzle
#   P  inner ear (pink)   N  nose
#   E  closed eye line    T  tail
TEMPLATE = [
    "................................",
    "................................",
    ".........OOOOOOO................",
    ".......OOBBBBBBBOO..............",
    "......OBBBBBBBBBBBOO..OO...OO...",
    ".....OBBBBBBBBBBBBBBOOPO..OPO...",
    "....OBBBBBBBBBBBBBBBOHHHOOOHHO..",
    "....OBBBBBBBBBBBBBBOHHHHHHHHHHO.",
    "...OSBBBBBBBBBBBBBBOHEEHHHHEEHO.",
    "...OSBBBBBBBBBBBBBBOHHHHMNMHHHO.",
    "...OSSBBBBBBBBBBBBBOOHHMMMMHHO..",
    "...OSSBBBBBBBBBBBBOTTOOHHHHOO...",
    "...OSSSBBBBBBBBBOOTTTTTOOOTTO...",
    "....OSSSSBBBBBOOTTTTTTTTTTTO....",
    ".....OOSSSSSOOTTTTTTTTTTTOO.....",
    ".......OOOOOOOOOOOOOOOOOO.......",
]

OUTLINE = '2e2b27'
PINK = 'cfaca0'
NOSE = 'd95763'


def shade(hex_color, f):
    r, g, b = (int(hex_color[i:i + 2], 16) for i in (0, 2, 4))
    return '%02x%02x%02x' % tuple(max(0, min(255, int(c * f))) for c in (r, g, b))


# Per coat: body colour, plus optional markings
#   muzzle/chest/tail colours, 'stripes' (tabby), 'points' (siamese mask,
#   ears and tail), 'patches' (calico)
COATS = {
    'Siamese':           dict(body='d6c4ac', points='463218'),
    'BluePointSiamese':  dict(body='e7e4df', points='6b7686'),
    'FlamePointSiamese': dict(body='f1e6d6', points='d07a3a'),
    'Tuxedo':            dict(body='262424', muzzle='eeeeee', eye='8a8a8a'),
    'ThreeColorFree':    dict(body='e1d4c5', patches=('985b02', '3b342a')),
    'TigerCatFree':      dict(body='a67d50', stripes='3f3a33'),
    'OrangeTabby':       dict(body='e3913f', stripes='a8541a', muzzle='fbeedd'),
    'GreyTabby':         dict(body='9b9b9b', stripes='4c4c4c', muzzle='e8e8e8'),
    'BlackCat':          dict(body='2e2e2e', eye='7a7a7a'),
    'White':             dict(body='e8e8e8', shadow='c8beb3'),
    'Brown':             dict(body='5d5852', muzzle='d8cec3', tail_tip='d8cec3'),
    'Classical':         dict(body='ae9982', muzzle='c8beb3'),
}


def colour_for(ch, x, y, coat):
    body = coat['body']
    if ch == 'O':
        return OUTLINE
    if ch == 'E':
        return coat.get('eye', OUTLINE)
    if ch == 'P':
        return coat.get('points', PINK) if 'points' in coat else PINK
    if ch == 'N':
        return NOSE
    if ch == 'S':
        return coat.get('shadow', shade(body, 0.82))
    if ch == 'M':
        if 'points' in coat:
            return coat['points']
        return coat.get('muzzle', shade(body, 1.12))
    if ch == 'T':
        if 'points' in coat:
            return coat['points']
        if 'tail_tip' in coat and x >= 25:
            return coat['tail_tip']
        if 'stripes' in coat and x % 3 == 0:
            return coat['stripes']
        return shade(body, 0.92)
    if ch in 'BH':
        # Siamese: darker mask around the face
        if 'points' in coat and ch == 'H' and y >= 8:
            return shade(coat['points'], 1.35)
        # Tabby: stripes across the back and forehead
        if 'stripes' in coat:
            if ch == 'B' and (x + y // 2) % 4 == 0 and y <= 13:
                return coat['stripes']
            if ch == 'H' and y in (6, 7) and x in (22, 24, 26):
                return coat['stripes']
        # Calico: orange and black patches
        if 'patches' in coat:
            orange, dark = coat['patches']
            if 7 <= x <= 11 and 3 <= y <= 7:
                return orange
            if 12 <= x <= 16 and 8 <= y <= 11:
                return dark
            if ch == 'H' and x >= 26 and y <= 7:
                return orange
            if ch == 'H' and x <= 23 and y <= 7:
                return dark
        return body
    return None


def render(coat, breathe):
    # Template row used for each output row. Breathing in: the back rises a
    # pixel (a body row is repeated and the empty top row dropped)
    rows = list(range(len(TEMPLATE)))
    if breathe:
        rows = rows[1:10] + [9] + rows[10:]
    frame = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    px = frame.load()
    top = 32 - len(rows)
    for y, ty in enumerate(rows):
        for x, ch in enumerate(TEMPLATE[ty]):
            if ch == '.':
                continue
            c = colour_for(ch, x, ty, coat)
            px[x, top + y] = (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255)
    return frame


for name, coat in COATS.items():
    sheet = Image.new('RGBA', (64, 32), (0, 0, 0, 0))
    sheet.paste(render(coat, False), (0, 0))
    sheet.paste(render(coat, True), (32, 0))
    out = CATS / name / 'Sleep.png'
    sheet.save(out)
    print('wrote', out)
