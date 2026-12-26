#!/usr/bin/env python3
"""Generate pixel-art sprites for the small pets (hamster, gerbil, mouse).

Same approach as make_bunny_sprites.py / make_dog_sprites.py: side view facing
right, rotated ellipses on a 32x32 grid, auto outline (#2e2b27); a role ending
in '!' gets its own outline. The animals are small and sit at the bottom of the
frame. Writes assets/SmallPets/<Species>_<Coat>/Pet.png, frames:

  0 sit (hunched on all fours)    1 sit, nose twitch
  2 run, stretched                3 run, bunched
  4 stand up on hind legs (look-out)
  5 grooming (sitting up, paws to face, eyes shut)
  6 eating (sitting up, seed in its paws)   7 chewing
  8 asleep curled up (eyes closed)          9 asleep, breathing in
  10 sitting with cheek pouches stuffed (hamster)
  11 digging (rump up, head down)
  12 being petted (flattened, eyes closed)

Run from the repo root:  python3 tools/make_smallpet_sprites.py
"""
import math
from pathlib import Path
from PIL import Image

OUT = Path('assets/SmallPets')
OUTLINE = (0x2e, 0x2b, 0x27)

# B fur, L belly/cheeks, R inner ear (pink), N nose, P paws, T tail, E eye,
# D dark tail tuft / stripe, F food (seed)
COATS = {
    'Hamster': {
        'Golden':  dict(B='d9984a', L='f4e3c8', T='d9984a'),
        'Cream':   dict(B='eed3a6', L='fbf3e4', T='eed3a6'),
        'Panda':   dict(B='2f2c2b', L='f4f1ea', T='2f2c2b', band=True),
    },
    'Gerbil': {
        'Agouti':  dict(B='a8784a', L='efe3cc', T='a8784a', D='4a3a2a'),
        'Black':   dict(B='34302e', L='4a4542', T='34302e', D='1f1d1c'),
        'Argente': dict(B='e2a56a', L='fff8ee', T='e2a56a', D='c07a40'),
    },
    'Mouse': {
        'White':   dict(B='f4f1ea', L='ffffff', T='f0b8b8', E='d8344a'),
        'Brown':   dict(B='8a6a52', L='c9b39e', T='e6b0a8'),
        'Pied':    dict(B='f4f1ea', L='ffffff', T='f0b8b8', patches='6b4a34'),
    },
}
COMMON = dict(R='f0a0a8', N='e86a8a', P='f3b8b8', E='1e1a17', D='4a3a2a', F='8a6a3a')


def ell(cx, cy, rx, ry, angle=0.0):
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    def inside(x, y):
        dx, dy = x + 0.5 - cx, y + 0.5 - cy
        u = dx * ca + dy * sa
        v = -dx * sa + dy * ca
        return (u / rx) ** 2 + (v / ry) ** 2 <= 1.0
    return inside


def curve(points, thick=0.6):
    """A thin line through the points (for tails)"""
    def inside(x, y):
        px, py = x + 0.5, y + 0.5
        for (x1, y1), (x2, y2) in zip(points, points[1:]):
            dx, dy = x2 - x1, y2 - y1
            L = dx * dx + dy * dy or 1
            t = max(0, min(1, ((px - x1) * dx + (py - y1) * dy) / L))
            if math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)) <= thick:
                return True
        return False
    return inside


def head(sp, hx, hy, eyes='open', pouch=False):
    if sp == 'Hamster':
        parts = [('B!', ell(hx - 1.4, hy - 3.0, 1.4, 1.4)),           # small round ear
                 ('R', (round(hx - 1.4), round(hy - 3.2))),
                 ('B', ell(hx, hy, 3.8, 3.4)),
                 ('L', ell(hx + 0.8, hy + 1.6, 2.3, 1.6))]            # cheek
        if pouch:
            parts += [('B!', ell(hx - 0.2, hy + 1.6, 3.8, 3.0)), ('L', ell(hx + 0.2, hy + 2.2, 3.0, 2.0))]
        nose = (round(hx + 3.5), round(hy + 0.2))
        eye = (round(hx + 1), round(hy - 1))
    elif sp == 'Gerbil':
        parts = [('B!', ell(hx - 1.2, hy - 2.7, 1.1, 1.7, -15)),
                 ('B', ell(hx, hy, 3.2, 2.8)),
                 ('B', ell(hx + 2.6, hy + 0.8, 1.9, 1.4)),            # snout
                 ('L', ell(hx + 1.6, hy + 2.0, 1.8, 0.9))]
        nose = (round(hx + 4.2), round(hy + 0.6))
        eye = (round(hx + 1), round(hy - 0.8))
    else:  # Mouse: big round ears, pointed snout
        parts = [('B!', ell(hx - 1.4, hy - 2.6, 2.2, 2.3)),
                 ('R', ell(hx - 1.4, hy - 2.6, 1.1, 1.2)),
                 ('B', ell(hx, hy, 3.0, 2.5)),
                 ('B', ell(hx + 2.7, hy + 0.8, 2.0, 1.2))]
        nose = (round(hx + 4.4), round(hy + 0.8))
        eye = (round(hx + 1), round(hy - 0.4))
    if eyes == 'open':
        parts.append(('E', eye))
        if sp == 'Gerbil':
            parts.append(('E', (eye[0], eye[1] + 1)))                  # big dark gerbil eyes
    else:
        parts += [('Z', eye), ('Z', (eye[0] + 1, eye[1]))]
    parts.append(('N', nose))
    return parts


def tail(sp, x, y, style='trail'):
    """Tail starting at the rump (x, y), trailing out to the left"""
    if sp == 'Hamster':
        return [('T', (round(x), round(y)))]                         # tiny stub
    if style == 'wrap':                                              # curled round the front
        pts = [(x, y), (x + 2, y + 2), (x + 8, y + 2.8), (x + 13, y + 2.4)]
    elif style == 'up':
        pts = [(x, y), (x - 3, y + 1.5), (x - 7, y + 1.8), (x - 10, y + 0.5)]
    else:
        pts = [(x, y), (x - 3, y + 1.6), (x - 7, y + 2.6), (x - 11, y + 2.2)]
    parts = [('T', curve(pts, 0.55 if sp == 'Mouse' else 0.75))]
    if sp == 'Gerbil':                                               # furry tuft at the tip
        parts.append(('D', ell(pts[-1][0], pts[-1][1], 1.4, 0.9)))
    return parts


def feet(*xs, y=30):
    return [('P', (x, y)) for x in xs]


def pose_sit(sp, twitch=False, pouch=False):
    bx, by = 14, 26.2
    p = tail(sp, bx - 5.5, by + 2.2)
    p += [('B', ell(bx, by, 6.2, 4.2)), ('L', ell(bx + 2, by + 2.6, 3.6, 1.4))]
    p += feet(12, 17)
    p += head(sp, bx + 5.4, by - 1.8, pouch=pouch)
    if twitch:
        p.append(('N', (round(bx + 5.4 + (3.5 if sp == 'Hamster' else 4.3)), round(by - 2.4))))
    return p


def pose_run(sp, stretched=True):
    if stretched:
        bx, by = 14, 26.6
        p = tail(sp, bx - 6.5, by + 1, 'up')
        p += [('B', ell(bx, by, 7.2, 3.5)), ('L', ell(bx + 2, by + 2.2, 4, 1.0))]
        p += feet(7, 8, 20, 21)
        p += head(sp, bx + 6.4, by - 1.2)
    else:
        bx, by = 14, 26
        p = tail(sp, bx - 5, by + 2.4)
        p += [('B', ell(bx, by, 5.6, 4.4)), ('L', ell(bx + 2, by + 2.6, 3, 1.4))]
        p += feet(13, 14, 15, 16)
        p += head(sp, bx + 5, by - 1.6)
    return p


def pose_up(sp, mode='look', chew=0):
    # Sitting up on its hind legs
    bx, by = 15, 24.2
    p = tail(sp, bx - 2.5, by + 5.2)
    p += [('B', ell(bx, by, 3.8, 6.0, -12)), ('L', ell(bx + 1.6, by + 0.6, 1.8, 4.2, -12))]
    p += feet(13, 14, 16, 17)
    hx, hy = bx + 2.2, by - 6.8
    if mode == 'groom':
        p += head(sp, hx + 0.3, hy + 0.8, eyes='closed')
        p += [('P!', ell(hx + 2.8, hy + 1.8, 1.2, 1.6))]              # paws rubbing its face
    elif mode == 'eat':
        p += head(sp, hx, hy + chew * 0.6)
        p += [('F!', ell(hx + 2.2, hy + 4.4, 1.3, 1.8, 20)),         # seed held in its paws
              ('P', (round(hx + 1), round(hy + 4.6))), ('P', (round(hx + 2), round(hy + 5.6)))]
    else:
        p += head(sp, hx, hy)
        p += [('P', (round(bx + 3), round(by - 1))), ('P', (round(bx + 3), round(by)))]  # paws tucked
    return p


def pose_sleep(sp, breathe=0):
    bx, by = 15, 27
    ry = 3.8 + breathe * 0.35
    p = [('B', ell(bx, by - breathe * 0.2, 6.6, ry)),
         ('B', ell(bx + 4.2, by + 0.4, 3.2, 2.8))]                    # head tucked in
    if sp == 'Mouse':
        p += [('B!', ell(bx + 3, by - 3, 1.8, 1.8)), ('R', (bx + 3, by - 3))]
    else:
        p += [('B!', ell(bx + 2.8, by - 2.6, 1.2, 1.4))]
    p += [('Z', (bx + 5, by - 1)), ('Z', (bx + 6, by - 1)), ('N', (bx + 7, by + 1))]
    if sp != 'Hamster':
        p += tail(sp, bx - 6, by + 2, 'wrap')
    return p


def pose_dig(sp):
    bx, by = 14, 25.2
    p = tail(sp, bx - 5.5, by - 0.5, 'up')
    p += [('B', ell(bx, by, 6.0, 4.0, 22))]
    p += feet(10, 11)
    p += head(sp, bx + 5.6, by + 2.8)
    p += [('P', (21, 30)), ('P', (22, 30)), ('P', (23, 29))]
    return p


def pose_petted(sp):
    bx, by = 14, 27
    p = tail(sp, bx - 6, by + 1.6)
    p += [('B', ell(bx, by, 6.8, 3.6)), ('L', ell(bx + 2, by + 2.2, 4, 1.0))]
    p += head(sp, bx + 5.8, by - 0.6, eyes='closed')
    return p


def poses(sp):
    return [pose_sit(sp), pose_sit(sp, twitch=True), pose_run(sp, True), pose_run(sp, False),
            pose_up(sp), pose_up(sp, 'groom'), pose_up(sp, 'eat'), pose_up(sp, 'eat', chew=1),
            pose_sleep(sp), pose_sleep(sp, 1), pose_sit(sp, pouch=True), pose_dig(sp), pose_petted(sp)]


def hexc(h):
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def colour(role, x, y, coat):
    c = dict(COMMON, **coat)
    if coat.get('band') and role == 'B' and 11 <= x <= 15:
        return hexc('f4f1ea')                       # white band round a panda hamster
    if coat.get('patches') and role == 'B' and ((x // 3 + y // 3) % 3 == 0):
        return hexc(coat['patches'])
    return hexc(c[role])


def render(pose, coat):
    grid = [[None] * 32 for _ in range(32)]
    for role, shape in pose:
        outlined = role.endswith('!')
        role = role.rstrip('!')
        if not callable(shape):
            x, y = shape
            if 0 <= x < 32 and 0 <= y < 32:
                grid[y][x] = OUTLINE if role == 'Z' else colour(role, x, y, coat)
            continue
        for y in range(32):
            for x in range(32):
                if shape(x, y):
                    edge = outlined and any(not shape(x + dx, y + dy)
                                            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                    grid[y][x] = OUTLINE if edge else colour(role, x, y, coat)
    img = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    px = img.load()
    for y in range(32):
        for x in range(32):
            if grid[y][x] is not None:
                px[x, y] = grid[y][x] + (255,)
            elif any(0 <= x + dx < 32 and 0 <= y + dy < 32 and grid[y + dy][x + dx] is not None
                     for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                px[x, y] = OUTLINE + (255,)
    return img


for sp, coats in COATS.items():
    ps = poses(sp)
    for name, coat in coats.items():
        sheet = Image.new('RGBA', (32 * len(ps), 32), (0, 0, 0, 0))
        for i, pose in enumerate(ps):
            sheet.paste(render(pose, coat), (i * 32, 0))
        out = OUT / f'{sp}_{name}' / 'Pet.png'
        out.parent.mkdir(parents=True, exist_ok=True)
        sheet.save(out)
        print('wrote', out)
