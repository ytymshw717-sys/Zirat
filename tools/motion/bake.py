#!/usr/bin/env python3
"""Bake CC0 KayKit animation clips onto Zirat's 13 game joints -> motion block for index.html.

Source: KayKit Adventurers 1.0 by Kay Lousberg (CC0), any character .glb of the pack (they share one rig).
Only joint rotations are used. No model, texture or character from the pack enters the game.
Usage: python3 -I tools/motion/bake.py path/to/Knight.glb [--write index.html]
Joint order: body torso head legL kneeL footL legR kneeR footR armL foreL armR foreR   (L = game index 0 = x<0)
Clips are mirrored in x because Zirat heroes hold the weapon at x>0.
"""
import sys, json, struct, base64, re
import numpy as np

SRC = sys.argv[1]
b = open(SRC, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]
J = json.loads(b[20:20 + n]); BIN = b[20 + n + 8:]
NC = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; assert a['componentType'] == 5126
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); c = NC[a['type']]
    return np.frombuffer(BIN, '<f4', a['count'] * c, o).reshape(a['count'], c).astype(float)
N = J['nodes']; idx = {x.get('name'): i for i, x in enumerate(N)}
par = {c: i for i, x in enumerate(N) for c in x.get('children', [])}
AN = {a['name']: a for a in J['animations']}

def qmul(a, b):
    x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
    return np.array([w1*x2+x1*w2+y1*z2-z1*y2, w1*y2-x1*z2+y1*w2+z1*x2, w1*z2+x1*y2-y1*x2+z1*w2, w1*w2-x1*x2-y1*y2-z1*z2])
def qinv(q): return np.array([-q[0], -q[1], -q[2], q[3]])
def qrot(q, v): return qmul(qmul(q, np.array([*v, 0.])), qinv(q))[:3]
def slerp(a, b, t):
    d = a @ b
    if d < 0: b, d = -b, -d
    if d > .9995: q = a + (b - a) * t
    else:
        th = np.arccos(d); q = (np.sin((1 - t) * th) * a + np.sin(t * th) * b) / np.sin(th)
    return q / np.linalg.norm(q)
def arc(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); q = np.array([*np.cross(a, b), 1 + a @ b]); return q / np.linalg.norm(q)

CH = {}
def chan(name):
    if name not in CH:
        a = AN[name]; CH[name] = {(c['target']['node'], c['target']['path']): (acc(a['samplers'][c['sampler']]['input'])[:, 0], acc(a['samplers'][c['sampler']]['output'])) for c in a['channels']}
    return CH[name]
def dur(name): return max(t[-1] for t, _ in chan(name).values())
def world(name, t):
    ch = chan(name); W = {}
    def loc(i):
        T = np.array(N[i].get('translation', [0, 0, 0.])); R = np.array(N[i].get('rotation', [0, 0, 0, 1.]))
        for p in ('translation', 'rotation'):
            if (i, p) not in ch: continue
            ts, v = ch[i, p]; k = int(np.clip(np.searchsorted(ts, t, 'right') - 1, 0, len(ts) - 1)); k2 = min(k + 1, len(ts) - 1)
            f = 0 if k2 == k else float(np.clip((t - ts[k]) / (ts[k2] - ts[k]), 0, 1))
            if p == 'rotation': R = slerp(v[k], v[k2], f)
            else: T = v[k] + (v[k2] - v[k]) * f
        return T, R
    def g(i):
        if i in W: return W[i]
        T, R = loc(i)
        if i in par: PT, PR = g(par[i]); T = PT + qrot(PR, T); R = qmul(PR, R)
        W[i] = (T, R); return W[i]
    return lambda nm: g(idx[nm])

ref = world('T-Pose', 0)
HIPH = ref('upperleg.l')[0][1]
SB = ['hips', 'chest', 'head', 'upperleg.l', 'lowerleg.l', 'foot.l', 'upperleg.r', 'lowerleg.r', 'foot.r', 'upperarm.l', 'lowerarm.l', 'upperarm.r', 'lowerarm.r']
PJ = [-1, 0, 1, 0, 3, 4, 0, 6, 7, 1, 9, 1, 11]
out = .30   # sideways direction of a hanging arm in the hero sculpts (tan of ~17 degrees)
TIP = {'upperleg': ('lowerleg', (0, -1, 0)), 'lowerleg': ('foot', (0, -1, 0)), 'upperarm': ('lowerarm', (out, -1, 0)), 'lowerarm': ('wrist', (out, -1, 0))}
AL = {}
for s in SB:
    k, _, sd = s.partition('.')
    if k in TIP:
        tip, d = TIP[k]; d = np.array(d, float); d[0] *= (1 if sd == 'l' else -1)
        AL[s] = qinv(arc(ref(tip + '.' + sd)[0] - ref(s)[0], d))

def frame(name, t):
    w = world(name, t); G = []
    for s in SB:
        D = qmul(w(s)[1], qinv(ref(s)[1]))
        if s in AL: D = qmul(D, AL[s])
        G.append(D * np.array([1, -1, -1, 1]))              # mirror x
    L = [G[i] if PJ[i] < 0 else qmul(qinv(G[PJ[i]]), G[i]) for i in range(13)]
    off = (w('hips')[0] - ref('hips')[0]) / HIPH; off[0] *= -1
    feet = np.array([w('foot.l')[0], w('foot.r')[0]]) / HIPH; feet[:, 0] *= -1
    return np.array(L), off, feet

# out name: (source clip, frames, kind, direction)  kind: c = locomotion cycle, l = loop, o = one-shot [t0,t1]
CLIPS = {
 'runA': ('Running_A', 20, 'c', (0, 1)), 'runB': ('Running_B', 20, 'c', (0, 1)),
 'walkA': ('Walking_A', 20, 'c', (0, 1)), 'walkB': ('Walking_B', 20, 'c', (0, 1)), 'walkC': ('Walking_C', 20, 'c', (0, 1)),
 'back': ('Walking_Backwards', 20, 'c', (0, -1)),
 'sL': ('Running_Strafe_Left', 20, 'c', (-1, 0)), 'sR': ('Running_Strafe_Right', 20, 'c', (1, 0)),
 'idle': ('Idle', 14, 'l', None), 'idleU': ('Unarmed_Idle', 14, 'l', None), 'idle2': ('2H_Melee_Idle', 14, 'l', None),
 'aim': ('1H_Ranged_Aiming', 2, 'o', None), 'shoot': ('1H_Ranged_Shoot', 16, 'o', None),
 'cast': ('Spellcast_Shoot', 18, 'o', None), 'throw': ('Throw', 22, 'o', None),
 'slash': ('1H_Melee_Attack_Slice_Diagonal', 20, 'o', None), 'slashH': ('1H_Melee_Attack_Slice_Horizontal', 20, 'o', None),
 'chop': ('1H_Melee_Attack_Chop', 20, 'o', None), 'punch': ('Unarmed_Melee_Attack_Punch_A', 22, 'o', None),
 'hit': ('Hit_A', 12, 'o', None), 'death': ('Death_A', 18, 'o', None), 'cheer': ('Cheer', 24, 'l', None),
}
res = {}
def cyc(name, m): d = dur(name); return [frame(name, d * i / m) for i in range(m)]
def contact(fr, dr):   # foot-separation signal along the walking direction, for phase alignment
    sg = np.array([(f[2][0] - f[2][1])[[0, 2]] @ np.array(dr) for f in fr]); return sg - sg.mean()
for nm, (src, nf, kind, dr) in CLIPS.items():
    d = dur(src); extra = {}
    if kind == 'c':
        M = 120; fr = cyc(src, M); sg = contact(fr, dr)
        # first harmonic phase: 0 = left foot furthest ahead (touch-down of the left foot)
        ph = np.angle((sg * np.exp(-2j * np.pi * np.arange(M) / M)).sum()); sh = -ph / (2 * np.pi) * M
        # travel direction + ground speed (hip heights / s) seen by whichever foot has its toes on the floor
        v = []
        for f, sd in enumerate('lr'):
            toe = np.array([world(src, d * i / M)('toes.' + sd)[0] for i in range(M)]) / HIPH; toe[:, 0] *= -1
            vel = -(np.roll(toe, -1, 0) - np.roll(toe, 1, 0))[:, [0, 2]] / (2 * d / M); v += list(vel[toe[:, 1] < toe[:, 1].min() + .08])
        v = np.median(np.array(v), 0); extra['v'] = round(float(np.hypot(*v)), 3); extra['a'] = round(float(np.arctan2(v[0], v[1])), 3)
        F = [frame(src, (d * i / nf + sh / M * d) % d) for i in range(nf)]
    elif kind == 'l': F = [frame(src, d * i / nf) for i in range(nf)]
    else:
        F = [frame(src, d * i / (nf - 1)) for i in range(nf)]
        # strike moment: fastest point of the weapon hand, relative to the chest
        h = np.array([world(src, x)('hand.r')[0] - world(src, x)('chest')[0] for x in np.linspace(0, d, 61)]); sp = np.linalg.norm(np.diff(h, axis=0), axis=1)
        if nf > 2: extra['s'] = round(float((sp.argmax() + .5) / 60 * d), 3)
    Q = np.array([f[0] for f in F]); P = np.array([f[1] for f in F])
    for j in range(13):
        if Q[0, j, 3] < 0: Q[0, j] *= -1
        for i in range(1, nf):
            if Q[i, j] @ Q[i - 1, j] < 0: Q[i, j] *= -1
    data = np.concatenate([Q.reshape(nf, 52), P / 2], 1)     # offsets stored /2 so they fit in int16
    assert abs(data).max() <= 1.0001, (nm, abs(data).max())
    raw = np.round(np.clip(data, -1, 1) * 32767).astype('<i2').tobytes()
    res[nm] = dict(n=nf, d=round(float(d), 3), **({} if kind == 'o' else {'l': 1}), **extra, q=base64.b64encode(raw).decode())
    print(f"{nm:7s} {src:36s} n={nf:2d} dur={d:.2f} {extra}", file=sys.stderr)
js = '/*MOTD-START*/ /* CC0 motion clips by Kay Lousberg (kaylousberg.com), retargeted by tools/motion/bake.py */\nvar MOTD=' + json.dumps(res, separators=(',', ':')) + ';\n/*MOTD-END*/'
print(len(js), 'bytes', file=sys.stderr)
if '--write' in sys.argv:
    p = sys.argv[sys.argv.index('--write') + 1]; h = open(p, encoding='utf-8', newline='').read()
    h2, k = re.subn(r'/\*MOTD-START\*/.*?/\*MOTD-END\*/', lambda m: js, h, flags=re.S); assert k == 1, 'MOTD markers not found'
    open(p, 'w', encoding='utf-8', newline='').write(h2)
else: print(js)
