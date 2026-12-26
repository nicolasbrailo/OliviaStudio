#!/usr/bin/env python3
"""Generate pixel-art bunny sprites (side view, facing right) for the bunny room.

The asset pack only has cats, so bunnies are built from simple shapes
(rotated ellipses) on a 32x32 pixel grid, then given a 1px dark outline like
the cat art (#2e2b27). Each coat gets assets/Bunnies/<Coat>/Bunny.png, a strip
of 32x32 frames:

  0 sit            1 sit, ears twitched back    2 sit, nose twitch
  3 crouch (about to hop)   4 stretch (taking off)   5 in the air
  6 eat (head down)         7 eat, chewing
  8 flop (lying on its side, asleep)   9 flop, breathing in
  10 loaf asleep (tucked up, ears back, eyes shut)   11 loaf, breathing in
  12 sprawl asleep (belly down, back legs stretched out behind)   13 breathing in
  14 being petted (head pressed down, ears flat, eyes shut)   15 tooth purr
  16 loaf, dozing (eyes still open)
  17 asleep on its back (front paws on its tummy, back legs stretched out,
     eyes closed)   18 the same, breathing in

Run from the repo root:  python3 tools/make_bunny_sprites.py
"""
import math
from pathlib import Path
from PIL import Image

OUT = Path('assets/Bunnies')
OUTLINE = (0x2e, 0x2b, 0x27)

# Roles: B body, S shade, L light (belly, tail), F front (Dutch white band),
# I inner ear, E eye, N nose
COATS = {
    'White':  dict(B='f3efe6', S='d6cfc2', L='ffffff', F=None, I='f2b3be', E='3b1f25', N='e98a9b'),
    'Brown':  dict(B='8b6a4a', S='6a4e34', L='e6d6bd', F=None, I='d99aa3', E='1e1a17', N='c47f86'),
    'Dutch':  dict(B='34302e', S='221f1e', L='ffffff', F='f5f2ec', I='d99aa3', E='1e1a17', N='d98f9a'),
    'Grey':   dict(B='8f8e93', S='6d6c71', L='dcdbe0', F=None, I='dba3ad', E='1e1a17', N='d08e99'),
    'Ginger': dict(B='d58c4b', S='ad6a31', L='f4dfc4', F=None, I='eaa7a8', E='1e1a17', N='d27e86'),
}


def ell(cx, cy, rx, ry, angle=0.0):
    """Rotated filled ellipse as a pixel test"""
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    def inside(x, y):
        dx, dy = x + 0.5 - cx, y + 0.5 - cy
        u = dx * ca + dy * sa
        v = -dx * sa + dy * ca
        return (u / rx) ** 2 + (v / ry) ** 2 <= 1.0
    return inside


# Each pose is a list of (role, shape) painted in order; 'eye'/'nose' are points
def pose_sit(ears=0, nose=0):
    return [
        ('S', ell(17.5, 10 + ears * 0.5, 1.7, 5.2, -22 - ears * 14)),  # back ear
        ('L', ell(5.2, 22.5, 2.8, 2.8)),                     # tail
        ('B', ell(12.5, 24, 8.3, 6.3)),                       # body
        ('S', lambda x, y: ell(12.5, 24, 8.3, 6.3)(x, y) and y >= 27),  # underside shade
        ('F', ell(18, 24.5, 3.2, 5.5)),                       # Dutch front band
        ('B', ell(21, 17.5, 5.2, 4.6)),                       # head
        ('F', ell(23.5, 18.5, 1.6, 3.2)),                     # Dutch blaze
        ('B', ell(12.5 + 7.5, 9.5 + ears * 0.5, 1.8, 5.5, -10 - ears * 16)),  # front ear
        ('I', ell(12.5 + 7.6, 10 + ears * 0.5, 0.6, 3.6, -10 - ears * 16)),   # inner ear
        ('L', ell(18, 27.5, 3.2, 2.2)),                       # belly / chest
        ('B', ell(21.5, 29.5, 2.7, 1.5)),                     # front paws
        ('S', ell(9, 29.5, 4.2, 1.6)),                        # hind foot
        ('E', (23, 16)), ('N', (26, 18 + nose)),
    ]


def pose_crouch():
    p = pose_sit()
    # Lower and squashed: everything 1px down, body wider
    return [(r, (lambda s: (lambda x, y: s(x, y - 1)))(s)) if callable(s) else (r, (s[0], s[1] + 1)) for r, s in p]


def pose_stretch():
    return [
        ('S', ell(14, 12.5, 1.6, 5.0, -55)),                  # back ear, swept back
        ('L', ell(4.5, 21.5, 2.6, 2.6)),
        ('B', ell(13, 23, 9.5, 5.2, -8)),
        ('S', lambda x, y: ell(13, 23, 9.5, 5.2, -8)(x, y) and y >= 26),
        ('F', ell(19, 22.5, 3.0, 5.0, -8)),
        ('B', ell(23, 18, 5.0, 4.2)),
        ('F', ell(25.5, 19, 1.5, 3.0)),
        ('B', ell(15.5, 12, 1.8, 5.4, -48)),                  # front ear, back
        ('I', ell(15.7, 12.3, 0.6, 3.5, -48)),
        ('S', ell(7.5, 26.5, 4.5, 1.8, 25)),                  # hind legs pushing off
        ('B', ell(23.5, 25, 2.8, 1.5, -25)),                  # front paws reaching
        ('E', (25, 17)), ('N', (28, 18)),
    ]


def pose_air():
    return [
        ('S', ell(14.5, 13.5, 1.5, 5.0, -70)),
        ('L', ell(3.8, 20.5, 2.6, 2.6)),
        ('B', ell(13.5, 21.5, 10.5, 4.6, -4)),
        ('S', lambda x, y: ell(13.5, 21.5, 10.5, 4.6, -4)(x, y) and y >= 24),
        ('F', ell(20, 21.5, 3.0, 4.5)),
        ('B', ell(24, 17.5, 4.8, 4.0)),
        ('F', ell(26.5, 18.5, 1.5, 2.8)),
        ('B', ell(16, 13, 1.7, 5.4, -64)),
        ('I', ell(16.2, 13.2, 0.6, 3.5, -64)),
        ('S', ell(4.5, 23.5, 4.5, 1.6, 15)),                  # hind legs stretched back
        ('B', ell(27, 23.5, 2.8, 1.3, -10)),                  # front paws forward
        ('E', (26, 16)), ('N', (29, 18)),
    ]


def pose_eat(chew=0):
    return [
        ('S', ell(15.5, 14, 1.7, 5.2, -45)),
        ('L', ell(5.2, 21.5, 2.8, 2.8)),
        ('B', ell(12.5, 23.5, 8.5, 6.5)),
        ('S', lambda x, y: ell(12.5, 23.5, 8.5, 6.5)(x, y) and y >= 27),
        ('F', ell(18.5, 24.5, 3.2, 5.5)),
        ('B', ell(22, 23 + chew * 0.4, 5.0, 4.4)),            # head down at the ground
        ('F', ell(24.5, 24, 1.5, 3.0)),
        ('B', ell(17.5, 14.5, 1.8, 5.5, -38)),
        ('I', ell(17.6, 14.8, 0.6, 3.6, -38)),
        ('B', ell(21, 29.5, 2.7, 1.5)),
        ('S', ell(9, 29.5, 4.2, 1.6)),
        ('E', (24, 21)), ('N', (27, 25 + chew)),
    ]


def pose_flop(breathe=0):
    ry = 4.0 + breathe * 0.5
    return [
        ('L', ell(4, 26, 2.5, 2.5)),
        ('B', ell(14, 27, 10, ry)),
        ('S', lambda x, y: ell(14, 27, 10, ry)(x, y) and y >= 29),
        ('L', ell(15, 29, 6, 1.6)),                           # belly showing
        ('B', ell(25, 26.5, 4.6, 3.6)),                       # head resting on the floor
        ('F', ell(27, 27, 1.5, 2.6)),
        ('B', ell(16, 22.5, 6, 1.6, -6)),                     # ears laid along the back
        ('I', ell(16, 22.5, 4, 0.5, -6)),
        ('Z', (25, 25)), ('Z', (26, 25)),                     # closed eye
        ('N', (29, 27)),
    ]


def pose_loaf(breathe=0, awake=False):
    ry = 5.0 + breathe * 0.5
    up = breathe * 0.4
    eye = [('E', (24, 23)), ('Z', (24, 22)), ('Z', (25, 22))] if awake else [('Z', (24, 23)), ('Z', (25, 23))]
    return [
        ('L', ell(4.8, 26, 2.4, 2.4)),                        # tail
        ('S!', ell(13, 19.6 - up, 6.0, 1.7, -12)),            # far ear, laid flat along the back
        ('B', ell(13.5, 26.5 - up, 9.5, ry)),                 # round tucked body, no legs showing
        ('S', lambda x, y: ell(13.5, 26.5, 9.5, ry)(x, y) and y >= 29),
        ('F', ell(18.5, 26.5, 3.0, 4.5)),
        ('B!', ell(22.5, 24.6, 4.8, 4.0)),                    # head low, chin on the floor
        ('F', ell(24.8, 25.6, 1.3, 2.4)),
        ('B!', ell(15.5, 20.6 - up, 6.4, 1.9, -10)),          # near ear, flat along the back
        ('I', ell(15.8, 20.7 - up, 4.4, 0.55, -10)),
        ('N', (27, 25)),
    ] + eye


def pose_sprawl(breathe=0):
    ry = 3.6 + breathe * 0.4
    up = breathe * 0.3
    return [
        ('S!', ell(3.2, 29.3, 3.8, 1.4, -6)),                 # hind legs stretched out behind
        ('L', ell(5.5, 26, 2.1, 2.1)),
        ('S!', ell(15.5, 22.6 - up, 5.8, 1.5, -6)),           # far ear
        ('B', ell(14, 27.8 - up, 10, ry)),                    # long, flat body
        ('S', lambda x, y: ell(14, 27.8, 10, ry)(x, y) and y >= 30),
        ('F', ell(19.5, 27.8, 2.8, 3.4)),
        ('B!', ell(24.2, 27.3, 4.5, 3.4)),                    # head resting on the floor
        ('F', ell(26.3, 27.9, 1.3, 2.2)),
        ('B!', ell(28.3, 30.3, 2.5, 1.3)),                    # front paws forward
        ('B!', ell(17.5, 23.6 - up, 6.2, 1.7, -4)),           # near ear, back
        ('I', ell(17.8, 23.7 - up, 4.2, 0.5, -4)),
        ('Z', (26, 26)), ('Z', (27, 26)),
        ('N', (29, 27)),
    ]


def pose_petted(jaw=0):
    return [
        ('L', ell(5, 24.5, 2.6, 2.6)),
        ('S!', ell(12.5, 17.6, 6.0, 1.7, -22)),               # far ear, flat back
        ('B', ell(13, 25, 8.6, 5.8)),                         # body lowered, rump up a little
        ('S', lambda x, y: ell(13, 25, 8.6, 5.8)(x, y) and y >= 28),
        ('F', ell(18.5, 25.5, 3.0, 5.0)),
        ('B!', ell(16.5, 30, 2.6, 1.4)),                      # front paws
        ('B!', ell(22.3, 26, 4.8, 4.0)),                      # head pressed down to the floor
        ('F', ell(24.5, 27, 1.3, 2.4)),
        ('B!', ell(15, 19, 6.4, 1.9, -20)),                   # near ear, flat back
        ('I', ell(15.3, 19.1, 4.4, 0.55, -20)),
        ('Z', (23, 25)), ('Z', (24, 25)),                     # eyes shut, blissful
        ('N', (27, 27 + jaw)),                                # jaw moves: tooth purr
    ]


def pose_back(breathe=0):
    up = breathe * 0.5
    return [
        ('B!', ell(28.6, 29.2, 4.6, 1.5, 8)),                 # ears flopped back onto the floor
        ('I', ell(28.6, 29.0, 3.0, 0.5, 8)),
        ('L', ell(5.5, 28.6, 2.1, 2.1)),                      # tail
        ('B', ell(14, 26.4 - up / 2, 9.6, 4.4 + up)),         # body, lying on its back
        ('L', ell(14, 24.2 - up, 7.4, 2.4 + up / 2)),         # tummy facing up
        ('S!', ell(4.2, 22.8, 4.6, 1.5, 28)),                 # back legs stretched out
        ('S!', ell(5.6, 24.4, 4.4, 1.4, 22)),
        ('B!', ell(24, 25.6, 4.5, 3.7)),                      # head resting on the floor
        ('F', ell(25.8, 25.2, 1.4, 2.4)),
        ('B!', ell(17.2, 21.9 - up, 2.3, 1.3, -25)),          # front paws on its tummy
        ('B!', ell(19.6, 21.7 - up, 2.3, 1.3, -30)),
        ('Z', (24, 24)), ('Z', (25, 24)),                     # eyes closed
        ('N', (28, 24)),
    ]


POSES = [pose_sit(), pose_sit(ears=1), pose_sit(nose=1), pose_crouch(), pose_stretch(),
         pose_air(), pose_eat(), pose_eat(chew=1), pose_flop(), pose_flop(breathe=1),
         pose_loaf(), pose_loaf(breathe=1), pose_sprawl(), pose_sprawl(breathe=1),
         pose_petted(), pose_petted(jaw=1), pose_loaf(awake=True),
         pose_back(), pose_back(breathe=1)]


def hexc(h):
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def render(pose, coat):
    grid = [[None] * 32 for _ in range(32)]
    for role, shape in pose:
        outlined = role.endswith('!')  # e.g. 'B!': fill and outline this shape
        role = role.rstrip('!')
        if role == 'F' and not coat['F']:
            continue
        colour = OUTLINE if role == 'Z' else hexc(coat[role])
        if not callable(shape):
            x, y = shape
            grid[y][x] = colour
            continue
        for y in range(32):
            for x in range(32):
                if shape(x, y):
                    edge = outlined and any(not shape(x + dx, y + dy)
                                            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                    grid[y][x] = OUTLINE if edge else colour
    # Outline: empty pixels touching the bunny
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


for name, coat in COATS.items():
    sheet = Image.new('RGBA', (32 * len(POSES), 32), (0, 0, 0, 0))
    for i, pose in enumerate(POSES):
        sheet.paste(render(pose, coat), (i * 32, 0))
    out = OUT / name / 'Bunny.png'
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    print('wrote', out)
