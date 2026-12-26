#!/usr/bin/env python3
"""Generate pixel-art farm animal sprites for the barn and paddock.

Same approach as the bunny/dog/small-pet generators: rotated ellipses, side
view facing right, auto outline (#2e2b27), role suffix '!' = own outline.
Frames are 48x40 (big animals need the room); ground is y = 38.
Writes assets/Farm/<Species>_<Coat>/Farm.png with 14 frames:

  quadrupeds (horse, cow, pig, sheep, goat):
    0 stand  1 stand, tail swished  2-4 walk  5 graze (head down)  6 graze, chewing
    7 lying down  8 lying, chewing the cud  9 asleep lying (eyes closed)  10 asleep, breathing
    11 calling (head up, mouth open)  12 happy (eyes closed)  13 dozing standing up (head low)
  chickens:
    0 stand  1 looking round  2-4 walk  5 peck  6 peck (ground)  7 sitting  8 sitting, fluffed
    9 asleep (head tucked)  10 asleep, breathing  11 calling / crowing  12 happy  13 flapping

Run from the repo root:  python3 tools/make_farm_sprites.py
"""
import math
from pathlib import Path
from PIL import Image

W, H, GROUND = 48, 40, 38
OUT = Path('assets/Farm')
OUTLINE = (0x2e, 0x2b, 0x27)


def ell(cx, cy, rx, ry, angle=0.0):
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    def inside(x, y):
        dx, dy = x + 0.5 - cx, y + 0.5 - cy
        u = dx * ca + dy * sa
        v = -dx * sa + dy * ca
        return (u / rx) ** 2 + (v / ry) ** 2 <= 1.0
    return inside


def union(*shapes):
    return lambda x, y: any(s(x, y) for s in shapes)


# ---------------------------------------------------------------- quadrupeds
SPECIES = {
    'Horse': dict(rx=11.5, ry=6, leg=15, legw=1.8, head=(15, -11), hr=(5.6, 2.6), ha=52, neck=3.4,
                  ears='pointy', tail='long', mane=True),
    'Cow':   dict(rx=13, ry=7.2, leg=10, legw=2.4, head=(15, -5), hr=(4.6, 3.5), ha=32, neck=4.2,
                  ears='side', tail='tuft', udder=True, horns='small'),
    'Pig':   dict(rx=10.5, ry=6.2, leg=7.5, legw=2.1, head=(11, -1), hr=(4.6, 4.2), ha=8, neck=4.5,
                  ears='floppy', tail='curly', snout=True),
    'Sheep': dict(rx=10, ry=7, leg=8, legw=1.4, head=(11.5, -5), hr=(3.6, 2.6), ha=35, neck=2.6,
                  ears='side', tail='stub', wool=True),
    'Goat':  dict(rx=9.5, ry=5.2, leg=10, legw=1.5, head=(12, -9), hr=(3.8, 2.4), ha=40, neck=2.6,
                  ears='side', tail='up', horns='goat', beard=True),
}
COATS = {
    'Horse': {'Bay': dict(B='8a4f2a', H='8a4f2a', M='1e1a17', D='1e1a17', L='9c6038', K='3a3430'),
              'Chestnut': dict(B='b8622e', H='b8622e', M='c97a3e', D='b8622e', L='f4efe6', K='5a4a40', blaze=True),
              'Grey': dict(B='c8c8c4', H='b4b4b0', M='8a8a86', D='9a9a96', L='dcdcd8', K='4a4a48', dapple=True)},
    'Cow':   {'Holstein': dict(B='f4f1ea', H='f4f1ea', M='2f2c2b', D='f4f1ea', L='f0c8c0', K='3a3430', patches='2f2c2b'),
              'Jersey': dict(B='b9824a', H='9a6a3c', M='3a2a20', D='9a6a3c', L='e8d0b0', K='2f2c2b')},
    'Pig':   {'Pink': dict(B='f2b8b0', H='f2b8b0', M='e8a098', D='f2b8b0', L='e89890', K='a86a60'),
              'Spotted': dict(B='f2c4b8', H='f2c4b8', M='e8a098', D='f2c4b8', L='e89890', K='a86a60', patches='3a3430'),
              'Berkshire': dict(B='34302e', H='34302e', M='34302e', D='f4f1ea', L='c8a0a0', K='5a4a40')},
    'Sheep': {'Suffolk': dict(B='f1ece0', H='2f2c2b', M='f1ece0', D='2f2c2b', L='f8f4ea', K='1e1a17'),
              'White': dict(B='f1ece0', H='f0e4d4', M='f1ece0', D='e0d4c4', L='f8f4ea', K='6a5a4a'),
              'Black': dict(B='4a4542', H='2f2c2b', M='4a4542', D='2f2c2b', L='5a5552', K='1e1a17')},
    'Goat':  {'White': dict(B='f1ede4', H='f1ede4', M='e0dcd2', D='f1ede4', L='f8f4ea', K='6a5a4a'),
              'Toggenburg': dict(B='8a6a4a', H='8a6a4a', M='6a5038', D='f1ede4', L='f1ede4', K='4a3a2a', stripes=True),
              'Black': dict(B='34302e', H='34302e', M='2a2624', D='34302e', L='4a4542', K='1e1a17')},
}
COMMON = dict(E='1e1a17', N='3a2a2a', P='f0a8a8', O='e8dcc0', Z='2e2b27', I='5a2a2a', S=None)


def leg(x, y_top, length, w, angle=0.0, far=False):
    a = math.radians(angle)
    cx = x + math.sin(a) * length / 2
    cy = y_top + math.cos(a) * length / 2
    return ('S!' if far else 'G!', ell(cx, cy, w, length / 2 + 0.5, -angle))


def quad(sp, pose='stand', phase=None, wag=0, chew=0, breathe=0):
    p = SPECIES[sp]
    rx, ry = p['rx'], p['ry']
    cx = 21
    lying = pose in ('lie', 'cud', 'sleep')
    cy = GROUND - p['leg'] - ry * 0.4
    if lying:
        cy = GROUND - ry + 1.2 - breathe * 0.3
    parts = []
    # ---- head placement for the pose
    hx, hy = cx + p['head'][0], cy + p['head'][1]
    ha = p['ha']
    hrx, hry = p['hr']
    eyes = 'open'
    mouth = False
    if pose == 'graze':
        hx, hy, ha = cx + rx + 3.5, GROUND - hry - 0.6 + chew * 0.6, 75 if sp != 'Pig' else 30
    elif pose == 'call':
        hx, hy, ha = hx + 1, hy - 3, ha - 45
        mouth = True
    elif pose == 'sleep':
        hx, hy, ha = cx + rx + 3, GROUND - hry - 0.4, 15
        eyes = 'closed'
    elif pose == 'doze':
        hx, hy, ha = hx - 1, hy + 6, ha + 20
        eyes = 'closed'
    elif pose == 'happy':
        eyes = 'closed'
        hy -= 1
    if pose in ('lie', 'cud'):
        hy = hy - 2
    ca, sa = math.cos(math.radians(ha)), math.sin(math.radians(ha))
    hp = lambda lx, ly: (hx + lx * ca - ly * sa, hy + lx * sa + ly * ca)

    # ---- tail
    tx, ty = cx - rx + 1, cy - ry * 0.45
    swing = wag * 18
    if p['tail'] == 'long':
        parts.append(('M!', ell(tx - 2.5, ty + 7, 2.2, 8, 15 + swing)))
    elif p['tail'] == 'tuft':
        parts.append(('B', ell(tx - 1, ty + 6, 0.8, 6.5, 8 + swing)))
        parts.append(('M!', ell(tx - 2 - swing / 10, ty + 12.5, 1.4, 2)))
    elif p['tail'] == 'curly':
        ring = lambda x, y: ell(tx - 1.5, ty + 1, 2, 2)(x, y) and not ell(tx - 1.5, ty + 1, 0.9, 0.9)(x, y)
        parts.append(('B', ring))
    elif p['tail'] == 'up':
        parts.append(('B!', ell(tx - 0.5, ty - 2, 1.2, 2.6, -25 + swing)))
    else:
        parts.append(('B!', ell(tx - 0.8, ty + 2, 1.8, 2.2)))
    # ---- legs
    sw = [0, 16, -16][phase] if phase is not None else 0
    lt = cy + ry * 0.4
    length = GROUND - lt
    bx, fx = cx - rx * 0.62, cx + rx * 0.62
    if not lying:
        parts.append(leg(bx + 2, lt, length, p['legw'], sw * 0.8, far=True))
        parts.append(leg(fx - 2, lt, length, p['legw'], -sw * 0.8, far=True))
    # ---- body
    if p.get('wool'):
        bumps = [ell(cx, cy, rx, ry)]
        for i in range(12):
            t = i / 12 * 2 * math.pi
            bumps.append(ell(cx + math.cos(t) * rx * 0.88, cy + math.sin(t) * ry * 0.85, 2.6, 2.4))
        parts.append(('B', union(*bumps)))
    else:
        parts.append(('B', ell(cx, cy, rx, ry)))
        parts.append(('L', ell(cx + 1, cy + ry * 0.6, rx * 0.7, ry * 0.3)))
    if p.get('udder') and not lying:
        parts.append(('P!', ell(cx - 4, cy + ry - 0.2, 3, 2)))
    if not lying:
        cock = 22 if pose == 'doze' else 0  # resting a hind hoof
        parts.append(leg(bx, lt, length - (2 if cock else 0), p['legw'], -sw + cock))
        parts.append(leg(fx, lt, length, p['legw'], sw))
    else:
        parts.append(('G!', ell(cx + rx * 0.55, GROUND - 0.8, 4, 1.4)))     # front legs folded
        parts.append(('G!', ell(cx - rx * 0.45, GROUND - 0.8, 3.2, 1.3)))
    # ---- neck
    nb = (cx + rx * 0.7, cy - ry * 0.45)
    hb = hp(-hrx * 0.55, 0)
    dx, dy = hb[0] - nb[0], hb[1] - nb[1]
    dist = math.hypot(dx, dy)
    nang = math.degrees(math.atan2(dy, dx))
    if dist > 1.5:
        parts.append(('B', ell((nb[0] + hb[0]) / 2, (nb[1] + hb[1]) / 2, dist / 2 + 1.8, p['neck'], nang)))
    if p.get('mane'):
        ox, oy = math.sin(math.radians(nang)) * 2.2, -math.cos(math.radians(nang)) * 2.2
        parts.append(('M', ell((nb[0] + hb[0]) / 2 + ox, (nb[1] + hb[1]) / 2 + oy, dist / 2 + 1, 1.4, nang)))
    # ---- ears / horns behind the head
    if p.get('horns') == 'goat':
        h = hp(-hrx * 0.5, -hry * 1.2)
        parts.append(('O!', ell(h[0] - 1.5, h[1] - 0.5, 1.1, 3.2, -55)))
    if p['ears'] == 'pointy':
        e = hp(-hrx * 0.75, -hry * 1.1)
        parts.append(('H!', ell(e[0], e[1] - 1.2, 1, 2.2, ha - 70)))
    # ---- head
    parts.append(('H!', ell(hx, hy, hrx, hry, ha)))
    if sp == 'Horse':
        m = hp(hrx * 0.62, 0.4)
        parts.append(('H', ell(m[0], m[1], 2.6, 2.2, ha)))
    if sp == 'Cow':
        m = hp(hrx * 0.75, 0.3)
        parts.append(('L!', ell(m[0], m[1], 2.2, 2.6, ha)))
    if sp == 'Pig':
        m = hp(hrx * 0.95, 0.6)
        parts.append(('L!', ell(m[0], m[1], 1.5, 2.3, ha)))
        parts.append(('N', (round(m[0]), round(m[1]))))
    if p.get('beard'):
        b = hp(hrx * 0.5, hry * 1.25)
        parts.append(('M!', ell(b[0], b[1] + 0.8, 0.9, 1.8, ha - 40)))
    if p['ears'] == 'side':
        e = hp(-hrx * 0.55, -hry * 0.6)
        parts.append(('H!', ell(e[0] - 1, e[1], 2.4, 1.1, -15)))
    if p['ears'] == 'floppy':
        e = hp(-hrx * 0.2, -hry * 0.75)
        parts.append(('B!', ell(e[0] + 0.5, e[1] + 0.5, 1.5, 2.6, -40)))
    if p.get('horns') == 'small':
        h = hp(-hrx * 0.45, -hry * 1.05)
        parts.append(('O!', ell(h[0], h[1] - 1, 0.9, 1.8, -20)))
    # ---- face
    eye = hp(-hrx * 0.1, -hry * 0.35)
    if eyes == 'open':
        parts.append(('E', (round(eye[0]), round(eye[1]))))
    else:
        parts += [('Z', (round(eye[0]), round(eye[1]))), ('Z', (round(eye[0]) - 1, round(eye[1])))]
    if sp in ('Horse', 'Cow', 'Goat', 'Sheep'):
        n = hp(hrx * 0.85, -0.2)
        parts.append(('N', (round(n[0]), round(n[1]))))
    if mouth:
        mo = hp(hrx * 0.8, hry * 0.7)
        parts += [('I', (round(mo[0]), round(mo[1]))), ('I', (round(mo[0]) - 1, round(mo[1])))]
    if chew and pose == 'cud':
        mo = hp(hrx * 0.75, hry * 0.8)
        parts.append(('I', (round(mo[0]), round(mo[1]))))
    return parts


def quad_poses(sp):
    return [quad(sp), quad(sp, wag=1), quad(sp, phase=1), quad(sp, phase=0), quad(sp, phase=2),
            quad(sp, 'graze'), quad(sp, 'graze', chew=1), quad(sp, 'lie'), quad(sp, 'cud', chew=1),
            quad(sp, 'sleep'), quad(sp, 'sleep', breathe=1), quad(sp, 'call'), quad(sp, 'happy'),
            quad(sp, 'doze')]


# ---------------------------------------------------------------- chickens
CHICKENS = {
    'Brown':   dict(B='b0642c', W='8a4a20', T='5a3a1a', H='c07a3a'),
    'White':   dict(B='f4f1ea', W='e0dcd2', T='e8e4da', H='f4f1ea'),
    'Black':   dict(B='2f2c2b', W='2a3a30', T='1f2a24', H='2f2c2b'),
    'Rooster': dict(B='c8632a', W='8a2a1a', T='1f3a2a', H='f0a040', rooster=True),
}
CHICK_COMMON = dict(R='d8343a', Y='e8b830', E='1e1a17', Z='2e2b27', I='5a2a2a')


def chicken(c, pose='stand', phase=None, breathe=0):
    roo = c.get('rooster')
    cx, cy = 24, 31.5
    sitting = pose in ('sit', 'fluff', 'sleep')
    if sitting:
        cy = 34 - breathe * 0.3
    hx, hy = 29.5, 25
    if pose == 'look':
        hx -= 0.5
    if pose == 'peck':
        hx, hy = 31.5, 30
    if pose == 'peck2':
        hx, hy = 32, 34.5
    if pose == 'call':
        hx, hy = 30.5, 22.5
    if sitting:
        hy += 2.5
    if pose == 'sleep':
        hx, hy = 27.5, 30.5
    parts = []
    if roo:
        parts += [('T!', ell(17.5, 24.5, 2.2, 6, -30)), ('T!', ell(16, 27.5, 1.8, 5.2, -60))]
    else:
        parts.append(('T!', ell(18.5, 27.5, 2.4, 3.8, -30)))
    if not sitting:
        st = [0, 1.5, -1.5][phase] if phase is not None else 0
        parts += [('Y', ell(22.5 + st, 36.2, 0.6, 2.2)), ('Y', ell(25.5 - st, 36.2, 0.6, 2.2)),
                  ('Y', ell(23.5 + st, 38, 1.4, 0.5)), ('Y', ell(26.5 - st, 38, 1.4, 0.5))]
    parts.append(('B', ell(cx, cy, 6 if not sitting else 6.6, 4.6 + (0.6 if pose == 'fluff' else 0), -8)))
    if pose == 'flap':
        parts.append(('W!', ell(21.5, 25, 2.4, 5.2, -25)))
    else:
        parts.append(('W!', ell(23, cy - 0.2, 3.8, 2.4, 8)))
    # neck + head
    parts.append(('H', ell((cx + 3 + hx) / 2, (cy - 2 + hy) / 2, 2.2, 3.2, 20)))
    parts.append(('H!', ell(hx, hy, 2.4, 2.3)))
    comb = (2.8, 1.6) if roo else (1.8, 1.0)
    parts.append(('R!', ell(hx, hy - 2.4, comb[0], comb[1])))
    parts.append(('R', ell(hx + 1.4, hy + 2.2, 0.9, 1.3 if not roo else 1.8)))
    if pose == 'call':
        parts += [('Y', (round(hx + 2.5), round(hy) - 1)), ('Y', (round(hx + 3.5), round(hy) - 1)),
                  ('Y', (round(hx + 2.5), round(hy) + 1)), ('Y', (round(hx + 3.5), round(hy) + 1))]
    else:
        parts += [('Y', (round(hx + 2.5), round(hy))), ('Y', (round(hx + 3.5), round(hy)))]
    if pose in ('sleep', 'happy'):
        parts.append(('Z', (round(hx + 0.5), round(hy - 0.5))))
    else:
        parts.append(('E', (round(hx + 0.5), round(hy - 0.8))))
    return parts


def chicken_poses(c):
    return [chicken(c), chicken(c, 'look'), chicken(c, phase=1), chicken(c, phase=0), chicken(c, phase=2),
            chicken(c, 'peck'), chicken(c, 'peck2'), chicken(c, 'sit'), chicken(c, 'fluff'),
            chicken(c, 'sleep'), chicken(c, 'sleep', breathe=1), chicken(c, 'call'), chicken(c, 'happy'),
            chicken(c, 'flap')]


# ---------------------------------------------------------------- render
def hexc(h):
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def colour(role, x, y, c):
    if role == 'G':   # near legs: body colour, darker "points" low down, hooves at the bottom
        if y >= GROUND - 1:
            return hexc(c['K'])
        return hexc(c['D'] if y >= 30 else c['B'])
    if role == 'S':   # far legs, in shade
        if y >= GROUND - 1:
            return hexc(c['K'])
        base = hexc(c['D'] if y >= 30 else c['B'])
        return tuple(int(v * 0.78) for v in base)
    if c.get('patches') and role in ('B', 'H') and ((x // 5) * 7 + (y // 4) * 3) % 5 == 0:
        return hexc(c['patches'])
    if c.get('dapple') and role == 'B' and (x * 3 + y * 5) % 9 == 0:
        return hexc('e4e4e0')
    if c.get('blaze') and role == 'H' and (x + y) % 3 == 0 and x > 36:
        return hexc('f4efe6')
    if c.get('stripes') and role == 'H' and y % 3 == 0:
        return hexc('f1ede4')
    col = c.get(role)
    if col is None:
        col = c['B']
    return hexc(col)


def render(pose, c):
    grid = [[None] * W for _ in range(H)]
    for role, shape in pose:
        outlined = role.endswith('!')
        role = role.rstrip('!')
        if not callable(shape):
            x, y = shape
            if 0 <= x < W and 0 <= y < H:
                grid[y][x] = OUTLINE if role == 'Z' else colour(role, x, y, c)
            continue
        for y in range(H):
            for x in range(W):
                if shape(x, y):
                    edge = outlined and any(not shape(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                    grid[y][x] = OUTLINE if edge else colour(role, x, y, c)
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = img.load()
    for y in range(H):
        for x in range(W):
            if grid[y][x] is not None:
                px[x, y] = grid[y][x] + (255,)
            elif any(0 <= x + dx < W and 0 <= y + dy < H and grid[y + dy][x + dx] is not None
                     for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                px[x, y] = OUTLINE + (255,)
    return img


def write(name, poses, c):
    sheet = Image.new('RGBA', (W * len(poses), H), (0, 0, 0, 0))
    for i, pose in enumerate(poses):
        sheet.paste(render(pose, c), (i * W, 0))
    out = OUT / name / 'Farm.png'
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    print('wrote', out)


for sp, coats in COATS.items():
    poses = quad_poses(sp)
    for coat, c in coats.items():
        write(f'{sp}_{coat}', poses, dict(COMMON, **c))
for coat, c in CHICKENS.items():
    write(f'Chicken_{coat}', chicken_poses(c), dict(CHICK_COMMON, **c))
