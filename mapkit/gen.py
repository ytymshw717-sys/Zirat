# -*- coding: utf-8 -*-
"""Expand quadrant designs into LY / BUSH / BRK rows, validate, and render a preview PNG.
usage: python3 gen.py [world ...]   -> prints JS rows, writes preview_<w>.png, exits 1 on validation error"""
import sys, math, json
from collections import deque
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from maps import MAPS
W, H, T = 960, 540, 32
COLS, ROWS = 30, 17
WALL_R, DECOR_R, BRK_R, BUSH_R = 17, 18, 17, 26

def cx(c): return 16 + T * c
def cy(r): return 270 + T * (r - 8)

def expand(d):
    q = d['q']
    assert len(q) == 9 and all(len(s) == 15 for s in q), 'quadrant must be 9 rows x 15 cols'
    g = [['.'] * COLS for _ in range(ROWS)]
    for r in range(9):
        for c in range(15):
            ch = q[r][c]
            g[r][c] = ch
            if d['sym'] == 'q':
                g[r][COLS - 1 - c] = ch
                g[ROWS - 1 - r][c] = ch
                g[ROWS - 1 - r][COLS - 1 - c] = ch
            else:  # rot180
                g[ROWS - 1 - r][COLS - 1 - c] = ch
    if d['sym'] == 'r':
        # rot180 designs author the full left half; here quadrant + rot gives only 2 of 4 quadrants -> also fill the
        # other two from the 'q2' half if given
        q2 = d.get('q2')
        assert q2 and len(q2) == 9 and all(len(s) == 15 for s in q2), "'r' needs q2 (top-right quadrant, cols 15..29)"
        for r in range(9):
            for c in range(15):
                ch = q2[r][c]
                g[r][15 + c] = ch
                g[ROWS - 1 - r][COLS - 1 - (15 + c)] = ch
    return g

def rows_from(g):
    LY, BUSH, BRK = [], [], []
    for r in range(ROWS):
        for c in range(COLS):
            ch = g[r][c]
            x, y = cx(c), cy(r)
            if ch == '#': LY.append([x, y, WALL_R, 'blk'])
            elif ch == 'o': LY.append([x, y, DECOR_R])
            elif ch == 'b': BUSH.append([x, y, BUSH_R])
            elif ch == 'x': BRK.append([x, y])
    return LY, BUSH, BRK

def circles(LY, BRK):
    cs = [(a[0], a[1], a[2]) for a in LY] + [(a[0], a[1], BRK_R) for a in BRK]
    return cs

def clear(cs, x, y, rad):
    return all(math.hypot(x - a, y - b) >= rad + r for a, b, r in cs)

def flood(cs, rad, start):
    """grid flood fill on a 8px lattice with agent radius rad; returns set of reachable lattice cells"""
    S = 8
    nx, ny = W // S, H // S
    free = [[clear(cs, i * S + S / 2, j * S + S / 2, rad) and rad <= i * S + S / 2 <= W - rad and rad <= j * S + S / 2 <= H - rad
             for j in range(ny)] for i in range(nx)]
    si, sj = int(start[0] // S), int(start[1] // S)
    if not free[si][sj]: return None, free, S
    seen = {(si, sj)}; dq = deque([(si, sj)])
    while dq:
        i, j = dq.popleft()
        for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = i + di, j + dj
            if 0 <= a < nx and 0 <= b < ny and free[a][b] and (a, b) not in seen:
                seen.add((a, b)); dq.append((a, b))
    return seen, free, S

def validate(name, g, LY, BUSH, BRK):
    errs = []
    cs = circles(LY, BRK)
    # symmetry is by construction; check mode-reserved points
    reserved = [('centre', 480, 270, 70), ('heist safe', 480, 478, 46), ('pvp top', 480, 110, 26), ('pvp bot', 480, 430, 26)]
    for i, dx in enumerate((-86, 0, 86)):
        reserved.append(('team A%d' % i, 480 + dx, 462, 24)); reserved.append(('team B%d' % i, 480 + dx, 78, 24))
    for n, x, y, rr in reserved:
        if not clear(cs, x, y, rr): errs.append('reserved point blocked: %s (%d,%d)' % (n, x, y))
    # connectivity: hero (r*.8=11) from the centre must reach every reserved point; boss (21.6) must reach the spawn rows
    for who, rad in (('hero', 11.5), ('boss', 22)):
        seen, free, S = flood(cs, rad, (480, 270))
        if seen is None: errs.append('%s: centre not free' % who); continue
        for n, x, y, rr in reserved:
            if (int(x // S), int(y // S)) not in seen: errs.append('%s cannot reach %s' % (who, n))
        total = sum(1 for col in free for v in col if v)
        if who == 'hero' and len(seen) < total * 0.995:
            errs.append('hero: %d free cells unreachable (sealed pockets)' % (total - len(seen)))
        if who == 'boss' and len(seen) < total * 0.6:
            errs.append('boss: only %d%% of the hero area is reachable' % (100 * len(seen) // max(1, total)))
    # density
    nw = len(LY); area = sum(1 for col in range(COLS) for r in range(ROWS) if g[r][col] in '#o') / (COLS * ROWS)
    return errs, dict(walls=len(LY), bush=len(BUSH), brk=len(BRK), wall_frac=round(area, 3))

def preview(name, g, path):
    from PIL import Image, ImageDraw
    S = 2
    im = Image.new('RGB', (W * S, H * S), (30, 34, 52)); d = ImageDraw.Draw(im)
    col = {'#': (150, 130, 110), 'b': (60, 160, 70), 'x': (190, 130, 60), 'o': (110, 170, 90)}
    for r in range(ROWS):
        for c in range(COLS):
            ch = g[r][c]
            if ch in col:
                x0, y0 = (cx(c) - 16) * S, (cy(r) - 16) * S
                d.rectangle([x0, y0, x0 + T * S - 1, y0 + T * S - 1], fill=col[ch])
    for (x, y, rr, c2) in [(480, 270, 70, (255, 255, 0)), (480, 478, 46, (255, 120, 0)), (480, 110, 26, (0, 200, 255)), (480, 430, 26, (0, 200, 255))]:
        d.ellipse([(x - rr) * S, (y - rr) * S, (x + rr) * S, (y + rr) * S], outline=c2)
    for dx in (-86, 0, 86):
        for y in (78, 462):
            d.ellipse([(480 + dx - 24) * S, (y - 24) * S, (480 + dx + 24) * S, (y + 24) * S], outline=(255, 0, 255))
    d.rectangle([0, 0, W * S - 1, H * S - 1], outline=(255, 255, 255))
    im.save(path)

def build(w):
    d = MAPS[w]
    g = expand(d)
    LY, BUSH, BRK = rows_from(g)
    errs, st = validate(d['name'], g, LY, BUSH, BRK)
    return g, LY, BUSH, BRK, errs, st

if __name__ == '__main__':
    ws = [int(a) for a in sys.argv[1:]] or sorted(MAPS)
    bad = 0
    for w in ws:
        g, LY, BUSH, BRK, errs, st = build(w)
        preview(MAPS[w]['name'], g, '/home/user/main_work/mapkit/preview_%d.png' % w)
        print('world', w, MAPS[w]['name'], st, 'OK' if not errs else 'ERRORS')
        for e in errs: print('   -', e)
        bad += bool(errs)
    sys.exit(1 if bad else 0)
