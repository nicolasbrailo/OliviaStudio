#!/usr/bin/env python3
"""Generate pixel-art dog sprites (side view, facing right) for the dog rooms.

Like tools/make_bunny_sprites.py: dogs are built from rotated ellipses on a
32x32 grid with a 1px dark outline (#2e2b27); shapes whose role ends in '!'
get their own outline so legs, head and ears read separately. Each breed gets
assets/Dogs/<Breed>/Dog.png, a strip of 32x32 frames:

  0 stand           1 stand, tail wagged      2-4 walk cycle
  5 sit             6 sit, panting (tongue out)
  7 eat (head down) 8 eat, chewing
  9 lying down (sphinx, awake)
  10 asleep curled up (eyes closed)   11 asleep, breathing in
  12 belly up (rolled over for a belly rub)   13 belly up, wiggling
  14 play bow (front down, tail up)   15 digging   16 barking
  17 running (stretched out)

Run from the repo root:  python3 tools/make_dog_sprites.py
"""
import math
from pathlib import Path
from PIL import Image

OUT = Path('assets/Dogs')
OUTLINE = (0x2e, 0x2b, 0x27)

# Roles: B body, S far legs/shade, H head, R ear, M muzzle, L light (chest,
# paws, belly), T tail, E eye, N nose, I tongue, K mouth (dark)
BREEDS = {
    'Golden':    dict(B='d9a24e', S='b5823a', H='d9a24e', R='c08a3e', M='e8bb6c', L='f0cf8e', T='d9a24e'),
    'BlackLab':  dict(B='2f2c2b', S='1f1d1c', H='2f2c2b', R='262321', M='3a3634', L='3a3634', T='2f2c2b'),
    'Beagle':    dict(B='3a2f26', S='6b4524', H='a8642c', R='7a4620', M='f4efe6', L='f4efe6', T='3a2f26',
                      saddle=True),
    'Dalmatian': dict(B='f4f1ea', S='d6d0c4', H='f4f1ea', R='2f2c2b', M='f4f1ea', L='ffffff', T='f4f1ea',
                      spots='2f2c2b'),
    'Collie':    dict(B='2f2c2b', S='1f1d1c', H='2f2c2b', R='2f2c2b', M='f4f1ea', L='f4f1ea', T='2f2c2b',
                      blaze=True),
}
COMMON = dict(E='1e1a17', N='1e1a17', I='e86a8a', K='5a2a2a')


def ell(cx, cy, rx, ry, angle=0.0):
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    def inside(x, y):
        dx, dy = x + 0.5 - cx, y + 0.5 - cy
        u = dx * ca + dy * sa
        v = -dx * sa + dy * ca
        return (u / rx) ** 2 + (v / ry) ** 2 <= 1.0
    return inside


def leg(x, y_top, length, angle=0.0, far=False):
    """A leg hanging from (x, y_top); 'G' role so paws can be painted light"""
    a = math.radians(angle)
    cx = x + math.sin(a) * length / 2
    cy = y_top + math.cos(a) * length / 2
    return ('S!' if far else 'G!', ell(cx, cy, 2.0, length / 2 + 0.5, -angle))


def head_parts(hx, hy, mouth=None, eyes='open', tongue=False, ear_angle=12):
    parts = [
        ('H!', ell(hx, hy, 4.3, 3.8)),
        ('M!', ell(hx + 4.0, hy + 1.6, 2.9, 2.0)),
        ('R!', ell(hx - 1.6, hy + 1.2, 1.9, 3.8, ear_angle)),   # floppy ear
    ]
    if eyes == 'open':
        parts.append(('E', (round(hx + 1), round(hy - 1))))
    else:
        parts += [('Z', (round(hx + 1), round(hy - 0.5))), ('Z', (round(hx + 2), round(hy - 0.5)))]
    parts.append(('N', (round(hx + 6.5), round(hy + 0.8))))
    if mouth == 'open':
        parts += [('K', (round(hx + 4), round(hy + 3))), ('K', (round(hx + 5), round(hy + 3))),
                  ('K', (round(hx + 6), round(hy + 3)))]
    if tongue:
        parts.append(('I!', ell(hx + 4.6, hy + 4.6, 1.2, 1.7)))
    return parts


def pose_stand(step=None, wag=0, mouth=None, run=False):
    # step: None (standing) or 0..2 walk phase
    swing = [0, 18, -18][step] if step is not None else 0
    if run:
        swing = 30
    parts = [
        ('T!', ell(5.5, 13.5, 1.4, 4.2, -40 + wag * 30)),        # tail up
        leg(8, 22, 8, swing * 0.8, far=True),                     # back far
        leg(19, 22, 8, -swing * 0.8, far=True),                   # front far
        ('B', ell(13.5, 19.5, 8.5, 4.6)),                         # torso
        ('L', ell(20, 21, 2.6, 3.4)),                             # chest
        leg(10, 21, 9, -swing),                                   # back near
        leg(21, 21, 9, swing),                                    # front near
        ('B', ell(21.5, 16, 2.8, 3.6, 20)),                       # neck
    ]
    parts += head_parts(24, 12.5, mouth=mouth, tongue=(mouth == 'open'))
    return parts


def pose_sit(pant=False):
    parts = [
        ('T!', ell(5.5, 29.5, 4.2, 1.2, -5)),                     # tail on the floor
        ('B', ell(12, 26, 5.5, 4.6)),                             # haunch
        ('B', ell(15, 21, 4.6, 6.2, -25)),                        # upright torso
        ('L', ell(18, 21, 2.4, 4.0, -15)),                        # chest
        leg(16.5, 22, 9, 0, far=True),
        leg(18.5, 22, 9, 0),                                      # straight front legs
        ('G!', ell(11, 30, 3.2, 1.2)),                            # back paw
    ]
    parts += head_parts(20, 11.5, mouth='open' if pant else None, tongue=pant)
    return parts


def pose_eat(chew=0):
    parts = [
        ('T!', ell(5.5, 13.5, 1.4, 4.2, -30)),
        leg(8, 22, 8, 0, far=True),
        leg(20, 22, 8, 0, far=True),
        ('B', ell(13.5, 19.5, 8.5, 4.6, 8)),
        leg(10, 21, 9, 0),
        leg(22, 22, 8, 0),
        ('B', ell(22.5, 21.5, 3, 3.8, 50)),                       # neck reaching down
    ]
    parts += head_parts(25, 25 + chew * 0.5, ear_angle=30)
    return parts


def pose_lie(eyes='open'):
    parts = [
        ('T!', ell(3.5, 29, 3.8, 1.2, 8)),
        ('B', ell(13.5, 26, 9.5, 4.4)),
        ('L', ell(19.5, 27.5, 3, 2.5)),
        ('G!', ell(25, 29.8, 4.2, 1.3)),                          # front legs along the floor
        ('G!', ell(10, 29.8, 3.5, 1.3)),                          # back leg tucked
    ]
    parts += head_parts(24, 20.5, eyes=eyes)
    return parts


def pose_sleep(breathe=0):
    ry = 5.6 + breathe * 0.5
    return [
        ('B', ell(14.5, 26 - breathe * 0.3, 10.5, ry)),           # curled up body
        ('S', lambda x, y: ell(14.5, 26, 10.5, ry)(x, y) and y >= 29),
        ('T!', ell(16, 30, 8, 1.4)),                              # tail wrapped round the front
        ('H!', ell(23.5, 25.5, 4.4, 3.6)),                        # head resting on its paws
        ('M!', ell(27, 27.2, 2.6, 1.8)),
        ('R!', ell(21.5, 26.5, 2, 3.6, 25)),
        ('Z', (24, 24)), ('Z', (25, 24)),                         # eyes closed
        ('N', (29, 27)),
    ]


def pose_belly(wiggle=0):
    w = wiggle * 12
    return [
        ('T!', ell(3.5, 28, 4, 1.2, -10 + w)),                    # tail wagging on the floor
        ('B', ell(15, 26.5, 9.5, 4.4)),                           # on its back
        ('L', ell(15, 23.6, 7.2, 2.4)),                           # tummy up
        ('G!', ell(10.5, 19.8, 1.4, 3.4, 25 + w)),                # paws in the air
        ('S!', ell(12.8, 20.2, 1.4, 3.2, -10)),
        ('G!', ell(18.5, 19.8, 1.4, 3.4, 20)),
        ('S!', ell(20.8, 20.4, 1.4, 3.2, -25 - w)),
        ('H!', ell(25, 26.5, 4.2, 3.6)),
        ('M!', ell(28.3, 25.3, 2.5, 1.8, -20)),
        ('R!', ell(25, 30.2, 4, 1.4, 5)),                         # ear flopped on the floor
        ('I!', ell(28.6, 28.2, 1.1, 1.6)),                        # happy tongue out
        ('Z', (25, 25)), ('Z', (26, 25)),                         # blissful eyes
        ('N', (30, 24)),
    ]


def pose_bow():
    parts = [
        ('T!', ell(4.5, 9, 1.4, 4.5, -15)),                       # tail high, wagging
        leg(7, 17, 11, 0, far=True),
        ('B', ell(14, 19.5, 8.8, 4.4, 28)),                       # rear up, chest down
        leg(9, 17, 11, 0),
        ('G!', ell(24, 29.8, 4.6, 1.3)),                          # front legs flat on the floor
        ('L', ell(19.5, 24, 2.6, 2.6)),
    ]
    parts += head_parts(24.5, 23, mouth='open', tongue=True)
    return parts


def pose_dig():
    parts = [
        ('T!', ell(5.5, 12.5, 1.4, 4.2, -25)),
        leg(8, 21, 9, 0, far=True),
        ('B', ell(13.5, 20, 8.5, 4.6, 15)),
        leg(10, 21, 9, 0),
        leg(20, 23, 7, -35, far=True),                            # front paws scraping
        leg(22, 23, 7, 25),
    ]
    parts += head_parts(25, 23.5, ear_angle=30)
    return parts


POSES = [pose_stand(), pose_stand(wag=1), pose_stand(step=1), pose_stand(step=0), pose_stand(step=2),
         pose_sit(), pose_sit(pant=True), pose_eat(), pose_eat(chew=1), pose_lie(),
         pose_sleep(), pose_sleep(breathe=1), pose_belly(), pose_belly(wiggle=1),
         pose_bow(), pose_dig(), pose_stand(mouth='open'), pose_stand(run=True)]


def hexc(h):
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def colour(role, x, y, breed):
    c = dict(COMMON, **breed)
    if role == 'G':  # legs: body colour with light paws
        return hexc(c['L'] if y >= 29 else c['B'])
    col = hexc(c[role])
    if breed.get('saddle') and role == 'B' and y <= 19 and 7 <= x <= 20:
        return hexc('1f1b18')                                  # black saddle on a tan dog
    if breed.get('saddle') and role == 'B':
        return hexc('a8642c')                                  # tan
    if breed.get('saddle') and role == 'T' and x <= 5 and y <= 11:
        return hexc('f4efe6')                                  # white tail tip
    if breed.get('blaze') and role == 'H' and x >= 25:
        return hexc('f4efe6')                                  # white blaze down the face
    if breed.get('spots') and role in ('B', 'H', 'G', 'T') and (x * 7 + y * 13) % 11 == 0:
        return hexc(breed['spots'])
    if breed.get('spots') and role in ('B',) and (x * 5 + y * 3) % 17 == 0:
        return hexc(breed['spots'])
    return col


def render(pose, breed):
    grid = [[None] * 32 for _ in range(32)]
    for role, shape in pose:
        outlined = role.endswith('!')
        role = role.rstrip('!')
        if not callable(shape):
            x, y = shape
            if 0 <= x < 32 and 0 <= y < 32:
                grid[y][x] = OUTLINE if role == 'Z' else colour(role, x, y, breed)
            continue
        for y in range(32):
            for x in range(32):
                if shape(x, y):
                    edge = outlined and any(not shape(x + dx, y + dy)
                                            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                    grid[y][x] = OUTLINE if edge else colour(role, x, y, breed)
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


for name, breed in BREEDS.items():
    sheet = Image.new('RGBA', (32 * len(POSES), 32), (0, 0, 0, 0))
    for i, pose in enumerate(POSES):
        sheet.paste(render(pose, breed), (i * 32, 0))
    out = OUT / name / 'Dog.png'
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    print('wrote', out)
