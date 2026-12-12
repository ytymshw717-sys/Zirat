# -*- coding: utf-8 -*-
"""Apply the map-system patch to index.html (idempotent on a pristine file; every anchor must occur exactly once).
usage: python3 patch.py <in.html> <out.html> <worlds,comma> """
import sys, json
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import gen
from maps import MAPS

src_path, out_path = sys.argv[1], sys.argv[2]
worlds = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else sorted(MAPS)
s = open(src_path, encoding='utf-8').read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, 'anchor occurs %d times (want %d): %s' % (n, count, old[:70])
    s = s.replace(old, new)

# ---- theme extras per world (colours of wall blocks + tall-grass palette) -------------------------------------
SKY = {0:'#7cc6f5',1:'#e8b878',2:'#cdeaff',3:'#2a0c0c',4:'#ffd6ec',5:'#8fd8ff',6:'#141a33',7:'#06141f',8:'#a6d8ff',9:'#2a2f55',10:'#0c0b26'}
# bw/bt = wall block body/top, gr0/gr1 = tall-grass base/tip colour (rgb 0..1), shd = shadow tint, em = emissive tint
THEME = {
 0: dict(hedge=1, bw='#8d7a58', bt='#d8c28e', gr0=[.05,.38,.16], gr1=[.42,.92,.30], shd='#0b3a14', em='#1a3a10'),
 1: dict(bw='#a9743c', bt='#ecc27c'),
 2: dict(hedge=1, bw='#7fb6d9', bt='#e9f8ff', gr0=[.20,.50,.72], gr1=[.82,.96,1.0], shd='#5f9cc4', em='#1c3a55'),
 3: dict(hedge=1, bw='#4a2c33', bt='#ff7a1a', gr0=[.22,.06,.05], gr1=[.80,.28,.08], shd='#200808', em='#3a1400'),
 4: dict(hedge=1, bw='#f472b6', bt='#ffffff', gr0=[.50,.30,.82], gr1=[.98,.84,1.0], shd='#a855f7', em='#3a1a55'),
 5: dict(hedge=1, bw='#b4730e', bt='#fde68a', gr0=[.03,.38,.24], gr1=[.38,.92,.50], shd='#06503a', em='#0e3a20'),
 6: dict(hedge=1, bw='#3b4a63', bt='#8da2c0', gr0=[.16,.10,.38], gr1=[.56,.42,.96], shd='#0a0820', em='#1a1240'),
 7: dict(hedge=1, bw='#0f766e', bt='#22d3ee', gr0=[.55,.08,.38], gr1=[1.0,.55,.82], shd='#2a0620', em='#401030'),
 8: dict(hedge=1, bw='#8d8780', bt='#cfc7b8', gr0=[.08,.36,.14], gr1=[.46,.86,.30], shd='#0b3a14', em='#183a10'),
 9: dict(hedge=1, bw='#6b7186', bt='#aab0c8', gr0=[.08,.32,.38], gr1=[.42,.88,.82], shd='#06202a', em='#103a40'),
 10: dict(hedge=1, bw='#2e2c6e', bt='#38e1ff', gr0=[.45,.08,.48], gr1=[1.0,.42,.90], shd='#1a0620', em='#401040'),
}
for w in worlds:
    t = THEME[w]
    f = ''
    if t.get('hedge'): f += "hedge:1,"
    f += "bw:'%s',bt:'%s'," % (t['bw'], t['bt'])
    if t.get('hedge'): f += "gr0:%s,gr1:%s,shd:'%s',em:'%s'," % (json.dumps(t['gr0']), json.dumps(t['gr1']), t['shd'], t['em'])
    rep("{sky:'%s'," % SKY[w], "{sky:'%s',%s" % (SKY[w], f))
rep("th._gm.emissive=new THREE.Color('#4a3510')", "th._gm.emissive=new THREE.Color(th.em||'#4a3510')")

# ---- 3D: wall block mesh + generalised hedge ------------------------------------------------------------------
rep("function obMesh(K,i,wi,LM,BM,T){\n if(K==='void')return new THREE.Group();",
"""/* v95 wall block: one themed tile of a contiguous wall (materials cached per arena build so the blocks merge into one mesh) */
function blkMesh(i,wi,LM,BM,T){
 var th=TH[wi]||TH[0],C=T.blkC;
 if(!C){C=T.blkC={b:[LM(th.bw||th.wall),LM(th.bw||th.wall)],d:LM(th.wall),t:th.topGlow?BM(th.bt||th.top):LM(th.bt||th.top)};C.b[1].color.multiplyScalar(.93);}
 var g=new THREE.Group();
 function pb(geo,m,sx,sy,sz,px,py,pz){var o=new THREE.Mesh(geo,m);o.scale.set(sx,sy,sz);o.position.set(px,py,pz);o.castShadow=o.receiveShadow=true;g.add(o);}
 pb(T.box,C.d,1.64,.34,1.64,0,.17,0);
 pb(T.box,C.b[i%2],1.6,1.55,1.6,0,.34+.775,0);
 pb(T.box,C.t,1.72,.24,1.72,0,.34+1.55+.12,0);
 return g;
}
function obMesh(K,i,wi,LM,BM,T){
 if(K==='void')return new THREE.Group();
 if(K==='blk')return blkMesh(i,wi,LM,BM,T);""")
rep("function r3hedge(list,Bk,LM,T,th,BM){", "function r3hedge(list,Bk,LM,T,th,BM){")  # sanity: exists
rep("  if(th&&th.fr){\n   /* one solid block of broad curved leaves", "  if(th&&(th.fr||th.hedge)){\n   /* one solid block of broad curved leaves")
rep("if(arenaTheme(wi).neon||arenaTheme(wi).fr)r3hedge(", "if(arenaTheme(wi).neon||arenaTheme(wi).fr||arenaTheme(wi).hedge)r3hedge(")
rep(" R3.okey=okey;var og=R3.og;", " R3.okey=okey;R3.T.blkC=null;var og=R3.og;")

# ---- 2D fallback (thumbnails / 2D view) -----------------------------------------------------------------------
rep("UPR(b.x,b.y);var k=b.k;ctx.fillStyle='rgba(0,0,0,.3)'",
    "if(b.k==='blk'){UPR(b.x,b.y);var wt=(WORLDS[WI]||WORLDS[0]).c;ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(b.x-16,b.y-12,34,34);ctx.fillStyle=wt;ctx.fillRect(b.x-16,b.y-20,32,36);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(b.x-16,b.y-20,32,11);UPRE();return;}UPR(b.x,b.y);var k=b.k;ctx.fillStyle='rgba(0,0,0,.3)'")

# ---- spawn safety: nothing spawns inside a wall --------------------------------------------------------------
rep("  }while(md<150&&tries<30);\n", "  }while(md<150&&tries<30);\n  var fq={x:x,y:y,r:(T[t]&&T[t].r)||14};pushOut(fq);x=fq.x;y=fq.y;\n")
rep(" ps.forEach(function(p,i){var a=a0+i/n*6.283;p.x=W/2+Math.cos(a)*R;p.y=H/2+Math.sin(a)*R;});",
    " ps.forEach(function(p,i){var a=a0+i/n*6.283;p.x=W/2+Math.cos(a)*R;p.y=H/2+Math.sin(a)*R;pushOut(p);});")
rep("e.x=Math.max(30,Math.min(W-30,W/2+Math.cos(a)*R));e.y=Math.max(30,Math.min(H-30,H/2+Math.sin(a)*R));e.ffa=1;",
    "e.x=Math.max(30,Math.min(W-30,W/2+Math.cos(a)*R));e.y=Math.max(30,Math.min(H-30,H/2+Math.sin(a)*R));pushOut(e);e.ffa=1;")

# ---- layouts -------------------------------------------------------------------------------------------------
add = []
for w in worlds:
    g, LY, BUSH, BRK, errs, st = gen.build(w)
    assert not errs, (w, errs)
    idx = 7 + sorted(MAPS).index(w)
    add.append("LY[%d]=%s;BUSH[%d]=%s;BRK[%d]=%s;" % (idx, json.dumps(LY, separators=(',', ':')), idx, json.dumps(BUSH, separators=(',', ':')), idx, json.dumps(BRK, separators=(',', ':'))))
    old = "ly:%d,em:" % 0  # placeholder, replaced per-world below
    # point the world at its new layout
    import re
    m = re.search(r"WORLDS=\[(.*?)\];", s, re.S)
    body = m.group(1)
    items = re.findall(r"\{n:'[^}]*\}", body)
    it = items[w]
    new_it = re.sub(r"ly:\d+", "ly:%d" % idx, it, count=1)
    rep(it, new_it)
bru = "var BRK=[[[340,130]"
assert s.count(bru) == 1
i0 = s.index(bru); i1 = s.index("\n", i0)
s = s[:i1] + "\n/* v95 map layouts (generated by mapkit/gen.py from ASCII quadrants) */\n" + "\n".join(add) + s[i1:]

rep("NETVER='94'", "NETVER='95'")
open(out_path, 'w', encoding='utf-8').write(s)
print('patched worlds', worlds, '->', out_path, len(s))
