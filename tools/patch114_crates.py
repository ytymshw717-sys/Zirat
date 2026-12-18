#!/usr/bin/env python3
"""v114: crates react to hits (shake/squash/flash/cracks/loose plank), break into real wooden planks flying along the shot.
Usage: python3 tools/patch114_crates.py index.html   (idempotent guard: refuses if already applied)"""
import sys,re
fn=sys.argv[1] if len(sys.argv)>1 else 'index.html'
s=open(fn,encoding='utf-8').read()
assert 'r3crStep' not in s,'already applied'
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80])
    s=s.replace(old,new)

# ---- 1. replace r3crates with per-crate animated meshes
a=s.index('function r3crates(g,ckey){')
b=s.index('function r3obs(g,okey){')
NEW=r'''/* v114: every crate is its own small mesh (one vertex-coloured draw call), so it can shake, flash, crack and lean when hit. Breaking spawns solid planks that fly along the shot. */
WC[1]=['#d8b36a','#c19a52','#e6c98a','#8a5a2b'];WC[10]=['#2dd4ff','#a78bfa','#f472b6','#ffffff'];
function r3rmo(){if(R3.rmo==null){try{R3.rmo=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);}catch(e){R3.rmo=false;}}return R3.rmo;}
function r3crMerge(o,VC,own){
 o.updateMatrixWorld(true);var bk={},out=[];
 o.traverse(function(q){if(!q.isMesh)return;var m=q.material,lam=m.type==='MeshLambertMaterial'&&!m.map&&!m.transparent&&m.emissive.getHex()===0,k=lam?(q.castShadow?'Ls':'L'):m.uuid+(q.castShadow?'s':'');var e=bk[k]||(bk[k]={m:lam?VC:m,s:q.castShadow,l:[],c:[],lam:lam});var gg=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();gg.applyMatrix4(q.matrixWorld);e.l.push(gg);e.c.push(m.color);});
 for(var k in bk){var e=bk[k],n=0;e.l.forEach(function(x){n+=x.attributes.position.count;});var P=new Float32Array(n*3),N=new Float32Array(n*3),C=e.lam?new Float32Array(n*3):null,of=0;
  e.l.forEach(function(x,j){var c=x.attributes.position.count;P.set(x.attributes.position.array,of*3);if(x.attributes.normal)N.set(x.attributes.normal.array,of*3);if(C){var col=e.c[j];for(var v=0;v<c;v++){C[(of+v)*3]=col.r;C[(of+v)*3+1]=col.g;C[(of+v)*3+2]=col.b;}}of+=c;x.dispose();});
  var G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));if(C)G.setAttribute('color',new THREE.BufferAttribute(C,3));G.computeBoundingSphere();own.push(G);
  var me=new THREE.Mesh(G,e.m);me.castShadow=e.s;me.receiveShadow=true;out.push(me);}
 return out;}
/* solid wooden debris (pooled, real physics: gravity, bounce, spin, rest, shrink away) */
function r3dbr(){if(R3.db)return R3.db;var db=R3.db={L:[],pool:[],mats:{},grp:new THREE.Group()};R3.sc.add(db.grp);return db;}
function r3dbrAdd(x,y,z,sx,sy,sz,col,vx,vy,vz,life){var db=r3dbr();if(db.L.length>=(R3.low?26:44))return;var m=db.pool.pop();if(!m){m=new THREE.Mesh(R3.T.box,null);m.castShadow=true;m.receiveShadow=true;db.grp.add(m);}
 m.material=db.mats[col]||(db.mats[col]=new THREE.MeshLambertMaterial({color:col}));m.visible=true;m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);
 db.L.push({m:m,vx:vx,vy:vy,vz:vz,wx:(Math.random()-.5)*18,wy:(Math.random()-.5)*18,wz:(Math.random()-.5)*18,t:0,life:life||2.2,fy:Math.min(sx,sy,sz)*.5});}
function r3dbrStep(dt){var db=R3.db;if(!db)return;for(var i=db.L.length-1;i>=0;i--){var p=db.L[i],m=p.m;p.t+=dt;if(p.t>=p.life){m.visible=false;db.pool.push(m);db.L[i]=db.L[db.L.length-1];db.L.pop();continue;}
  p.vy-=16*dt;m.position.x+=p.vx*dt;m.position.y+=p.vy*dt;m.position.z+=p.vz*dt;m.rotation.x+=p.wx*dt;m.rotation.y+=p.wy*dt;m.rotation.z+=p.wz*dt;
  if(m.position.y<p.fy){m.position.y=p.fy;if(p.vy<-.5){p.vy*=-.34;p.vx*=.55;p.vz*=.55;p.wx*=.6;p.wy*=.6;p.wz*=.6;}else{p.vy=0;p.vx*=.82;p.vz*=.82;p.wx*=.7;p.wy*=.7;p.wz*=.7;}}
  var k=p.life-p.t;if(k<.45){var q=Math.max(.01,k/.45);m.scale.set(p.m.scale.x,p.m.scale.y,p.m.scale.z);m.scale.multiplyScalar(q>=1?1:(1-(1-q)*.12));if(k<.2)m.visible=(Math.floor(p.t*30)%2)===0||k>.1;}}}
function r3crPal(wi){return WC[wi]||WC[0];}
/* a crate was hit: dir = unit vector of the shot in world (x,z) */
function r3crHit(ob,dx,dy,pw){if(!R3||!R3.ce)return;var h=ob._h||(ob._h={});h.t=performance.now()/1000;h.dx=dx;h.dz=dy;h.p=Math.min(1.2,.55+(pw||1)*.18);
 var e=null;for(var i=0;i<R3.ce.length;i++)if(R3.ce[i].b===ob){e=R3.ce[i];break;}if(!e)return;var s=e.s,P=r3crPal(R3.cwi),x=e.g.position.x-dx*.3*s*2,z=e.g.position.z-dy*.3*s*2;
 var n=R3.low?2:3;for(var q=0;q<n;q++){var a=Math.atan2(-dy,-dx)+(Math.random()-.5)*2.2,sp=.9+Math.random()*1.6;r3dbrAdd(x,.45*s*2+Math.random()*.3*s,z,s*(.14+Math.random()*.16),s*.06,s*(.05+Math.random()*.05),P[(q+1)%3],Math.cos(a)*sp,1.6+Math.random()*1.6,Math.sin(a)*sp,1.3);}
 r3gl(x,.35,z,{c:'#e8d9bd',life:.5,vx:-dx*.3+(Math.random()-.5)*.3,vy:.5,vz:-dy*.3+(Math.random()-.5)*.3,s0:.12,s1:.45,op:.3,fi:.05},true);}
function r3crDmg(e,st){var P=r3crPal(R3.cwi),s=e.s,h=e.b._h||{dx:0,dz:1};
 if(!e.cr&&e.rich){var cr=new THREE.Group(),dm=new THREE.MeshBasicMaterial({color:'#25140a'});R3.cown.push(dm);var T=R3.T;
  for(var f=0;f<4;f++){var fg=new THREE.Group();fg.rotation.y=f*Math.PI/2;fg.userData.f=f;
   var segs=[[.55,.05,-.12,.74,.6,1],[.4,.05,.16,.5,-.55,1],[.22,.05,-.28,.4,.9,2],[.34,.14,.1,.95,0,2]];
   segs.forEach(function(sg){var m=new THREE.Mesh(T.box,dm);m.scale.set(sg[0],sg[1],.03);m.position.set(sg[2],sg[3],.725);m.rotation.z=sg[4];m.userData.lv=sg[5];fg.add(m);});cr.add(fg);}
  var lid=new THREE.Mesh(R3.T.box,new THREE.MeshLambertMaterial({color:P[0]}));R3.cown.push(lid.material);lid.scale.set(.46,.09,1.15);lid.position.set(.25,1.47,.05);lid.rotation.set(.05,.5,.32);lid.castShadow=true;cr.add(lid);e.g.add(cr);e.cr=cr;e.lid=lid;}
 if(e.cr){e.cr.children.forEach(function(fg){if(fg.userData.f==null)return;var on=(fg.userData.f%2===0)||st>=2;fg.children.forEach(function(m){m.visible=on&&m.userData.lv<=st;});});e.lid.visible=st>=1;e.lid.rotation.z=st>=2?.55:.32;}
 e.lx=(st>=2?.07:.035)*(e.sg||1);e.lz=-(st>=2?.06:.03)*(e.sg||1);
 for(var q=0;q<(R3.low?1:2);q++){var a=Math.atan2(h.dz,h.dx)+(Math.random()-.5)*1.4,sp=1.4+Math.random()*1.6;r3dbrAdd(e.g.position.x,(1.3*s),e.g.position.z,s*(.7+Math.random()*.4),s*.1,s*.2,P[q%3],Math.cos(a)*sp,2.6+Math.random()*1.4,Math.sin(a)*sp,2);}
 r3gl(e.g.position.x,1.1*s,e.g.position.z,{c:'#e8d9bd',life:.6,vy:.6,s0:.2,s1:.7,op:.35,fi:.05},true);}
function r3crStep(t,dt){var ce=R3.ce;if(ce){var A=r3rmo()?.3:1;for(var i=0;i<ce.length;i++){var e=ce[i],b=e.b,h=b._h,g=e.g,s=e.s;
   var st=b.hp<=b.mh*.34?2:b.hp<=b.mh*.67?1:0;if(st>e.st){e.st=st;r3crDmg(e,st);}
   var k=0,age=9;if(h&&h.t){age=t-h.t;if(age<.55)k=Math.exp(-age*8)*h.p;}
   if(k>.004||e.act){e.act=k>.004;var ph=Math.sin(age*36),c=Math.cos(age*30),dx=h?h.dx:0,dz=h?h.dz:0;
    g.rotation.x=e.lx+dz*k*.17*ph*A;g.rotation.z=e.lz-dx*k*.17*ph*A;g.position.x=e.px+dx*k*.045*c*A;g.position.z=e.pz+dz*k*.045*c*A;
    var sq=k*.1*(.55+.45*Math.cos(age*28))*A;g.scale.set(s*(1+sq*.5),s*(1-sq),s*(1+sq*.5));
    if(age<.075){if(!e.fl){var fm=R3.cfl||(R3.cfl=new THREE.Mesh(R3.T.box,new THREE.MeshBasicMaterial({color:'#fff4d6',transparent:true,opacity:.62,depthWrite:false,blending:THREE.AdditiveBlending})));e.fl=fm.clone();e.fl.scale.set(1.5,1.52,1.5);e.fl.position.y=.72;g.add(e.fl);}e.fl.visible=true;}else if(e.fl)e.fl.visible=false;}
  }}
 r3dbrStep(dt);}
function r3crates(g,ckey){
 R3.ckey=ckey;var T=R3.T,wi=g.WI,cg=R3.cg;if(!cg){cg=R3.cg=new THREE.Group();R3.sc.add(cg);}
 var fresh=!R3.cdone||R3.cwi!==wi||!R3.ce;R3.cwi=wi;
 if(fresh){while(cg.children.length)cg.remove(cg.children[0]);(R3.cown||[]).forEach(function(m){m.dispose();});R3.cown=[];R3.ce=[];R3.cfl=null;}
 var own=R3.cown;function LM(c){var m=new THREE.MeshLambertMaterial({color:c});own.push(m);return m;}function BM(c,op){var o={color:c};if(op){o.transparent=true;o.opacity=op;}var m=new THREE.MeshBasicMaterial(o);own.push(m);return m;}
 var VC=R3.cvc;if(!VC||fresh){VC=R3.cvc=new THREE.MeshLambertMaterial({color:'#ffffff'});VC.vertexColors=true;own.push(VC);}
 var now=[],old=R3.ce,keep=[],P0=r3crPal(wi);
 g.obs.forEach(function(b,i){if(!b.br)return;now.push(b);var ex=null;for(var j=0;j<old.length;j++)if(old[j].b===b){ex=old[j];break;}if(ex){keep.push(ex);return;}
  var rich=!(wi===1||wi===10),o=rich?r3crateMesh(i,wi,T):obMesh('brk',i,wi,LM,BM,T),gr=new THREE.Group(),sc=Math.max(.3,b.r*R3U*1.15);
  r3crMerge(o,VC,own).forEach(function(m){gr.add(m);});gr.position.set(r3x(b.x),0,r3z(b.y));gr.scale.setScalar(sc);cg.add(gr);
  keep.push({b:b,g:gr,s:sc,px:gr.position.x,pz:gr.position.z,st:b.hp<=b.mh*.34?2:b.hp<=b.mh*.67?1:0,lx:0,lz:0,sg:(i%2?1:-1),rich:rich});});
 /* crates that are gone: break into planks along the last shot */
 if(!fresh)old.forEach(function(e){if(now.indexOf(e.b)>=0)return;cg.remove(e.g);e.g.traverse(function(q){if(q.isMesh&&q.geometry&&q.geometry.attributes.color)q.geometry.dispose();});
  var b=e.b;if(b.hp>0)return;var h=b._h||{dx:0,dz:0,p:1},x=e.px,z=e.pz,s=e.s,dl=Math.hypot(h.dx||0,h.dz||0)||0,ux=dl?h.dx/dl:0,uz=dl?h.dz/dl:0,nPl=R3.low?6:10;
  for(var q=0;q<nPl;q++){var a=Math.atan2(uz,ux)+(dl?(Math.random()-.5)*1.3:Math.random()*6.283),sp=(dl?2.2:1.6)+Math.random()*2.6;r3dbrAdd(x+(Math.random()-.5)*.3*s,(.4+Math.random()*.9)*s,z+(Math.random()-.5)*.3*s,s*(.55+Math.random()*.7),s*(.08+Math.random()*.05),s*(.14+Math.random()*.14),P0[q%3],Math.cos(a)*sp,2.4+Math.random()*3,Math.sin(a)*sp,2.4+Math.random()*.8);}
  for(q=0;q<(R3.low?3:6);q++){a=Math.random()*6.283;sp=1+Math.random()*2.2;r3dbrAdd(x,.6*s,z,s*.1,s*.1,s*.1,P0[3],Math.cos(a)*sp,2+Math.random()*2.5,Math.sin(a)*sp,1.6);}
  for(q=0;q<14;q++){a=Math.random()*6.283;sp=1+Math.random()*2.6;r3sp(x,.3+Math.random()*.5,z,{c:P0[q%3],life:.4+Math.random()*.3,vx:Math.cos(a)*sp,vy:1.5+Math.random()*2.5,vz:Math.sin(a)*sp,g:9,dr:1,s0:.1,s1:.03,st:2});}
  for(q=0;q<5;q++){a=Math.random()*6.283;r3gl(x+Math.cos(a)*.15*s,.25*s,z+Math.sin(a)*.15*s,{c:'#d8c7a8',life:.7+Math.random()*.3,vx:Math.cos(a)*.9,vy:.45,vz:Math.sin(a)*.9,dr:1.6,s0:.25,s1:.95,op:.5,fi:.05},true);}
  r3sp(x,.6*s,z,{c:P0[3],life:.3,s0:.2,s1:1,op:.7,st:1});});
 R3.ce=keep;R3.cdone=now;}
'''
s=s[:a]+NEW+s[b:]

# ---- 2. drive from the frame loop
rep("try{r3psStep(cdt);r3blastStep(cdt);r3dashStep(t);}catch(e2){}","try{r3psStep(cdt);r3blastStep(cdt);r3dashStep(t);}catch(e2){}try{r3crStep(t,cdt);}catch(e5){}")

# ---- 3. hitBrk: direction + hit reaction + louder break
rep("function hitBrk(ob,d,f){if(!ob.br||ob.hp<=0)return;ob.hp-=d;ob.fl=.15;",
    "function hitBrk(ob,d,f){if(!ob.br||ob.hp<=0)return;ob.hp-=d;ob.fl=.15;try{var hl=f?Math.hypot(f.x,f.y):0;if(hl>.01)r3crHit(ob,f.x/hl,f.y/hl,d);else r3crHit(ob,0,0,d);}catch(e){}")
rep("noise(.22,380,.1);beep(140,.18,'square',.05,60);shake=Math.max(shake,.12);HSTOP=Math.max(HSTOP,.05);}else noise(.06,900,.06);}",
    "noise(.22,380,.1);noise(.07,2400,.07);beep(140,.18,'square',.05,60);beep(88,.14,'triangle',.07,40);shake=Math.max(shake,.12);HSTOP=Math.max(HSTOP,.05);}else{noise(.06,900+Math.random()*500,.06);beep(210+Math.random()*60,.07,'triangle',.05,120);}}")
rep("hitBrk(ob,s.dmg||1);}}","hitBrk(ob,s.dmg||1,{x:s.vx,y:s.vy});}}")
# brkNear: direction away from blast centre
rep("if(fx!=null&&dd>ob.r+20&&(dx*fx+dy*fy)/(dd||1)<.3)continue;hitBrk(ob,d);}}","if(fx!=null&&dd>ob.r+20&&(dx*fx+dy*fy)/(dd||1)<.3)continue;hitBrk(ob,d,{x:-dx,y:-dy});}}")

# ---- 4. loot pops out of the crate in an arc
rep("m.position.set(r3x(d.x),.35+Math.sin(d.t*6)*.06,r3z(d.y));m.rotation.y=d.t*3;",
    "var pp=d.t<.55?Math.sin(d.t/.55*Math.PI)*.9*(1-d.t/.55*.4):0;m.position.set(r3x(d.x),.35+Math.sin(d.t*6)*.06+pp,r3z(d.y));m.rotation.y=d.t*3+(d.t<.55?d.t*9:0);")
rep("var NETVER='113'","var NETVER='114'")
# test hooks
rep("function r3crHit(","window.__cr={ce:function(){return R3&&R3.ce;},db:function(){return R3&&R3.db;}};\nfunction r3crHit(")
open(fn,'w',encoding='utf-8').write(s)
print('ok',len(s))
