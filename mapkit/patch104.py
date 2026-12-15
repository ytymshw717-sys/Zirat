import re
src=open('index103.html',encoding='utf-8').read()
def rep(a,b):
    global src
    assert src.count(a)==1,(src.count(a),a[:80]); src=src.replace(a,b)

RP=r'''
/* v104: per-world "real" look. g0/g1 ground dark/light, dry/wet/dirt tints, bl blades, fl flowers (or 0), wall = 6 stones + 2 caps, lt light, dc decor set */
var RP={
 0:{g0:[58,108,48],g1:[104,150,58],dry:[140,152,70],wet:[40,98,66],dirt:[148,116,78],bl:['#2f6a2c','#3f7d34','#56963c','#6aa844','#86b84e','#a3c45a','#2a5c2a'],bn:1,fl:['#ffffff','#fde68a','#f9a8d4','#c4b5fd','#fef3c7'],lv:['#8a5a2b','#a0723a','#6b4a22','#b08850'],wall:['#8d8b85','#7b7973','#9c978b','#6f6e6b','#a79f8d','#8a8478','#5f8a3c','#78a247'],lt:{sc:'#ffd2a0',si:1.3,h:'#a9c8f0',g:'#4a5030',hi:.6,ex:1.5,sun:[11,8.5,5.5]},dc:['st','lg','tf','mu'],tuf:['#3f7d34','#56963c','#6aa844']},
 1:{g0:[176,128,78],g1:[226,180,116],dry:[240,202,138],wet:[150,104,64],dirt:[196,150,96],bl:['#8a6a2a','#a98838','#c4a24e','#d8bd6a'],bn:.35,fl:0,lv:['#7a5a2a','#9a7a3a','#c4a060'],wall:['#c9a06a','#b88f58','#d8b27c','#a8814e','#e0c08e','#c8a870','#9a9a4a','#b4b25a'],lt:{sc:'#ffd08a',si:1.35,h:'#ffe2b8',g:'#7a5030',hi:.6,ex:1.22,sun:[11,8,5.5]},dc:['st','tf'],tuf:['#9a8a3a','#b8a24e','#7a6a2a']},
 2:{g0:[196,218,236],g1:[246,251,255],dry:[255,255,255],wet:[140,184,216],dirt:[184,206,224],bl:['#d8ecf8','#ffffff','#b8d8ee'],bn:.3,fl:0,lv:['#9cc2de','#ffffff'],wall:['#9fc3dc','#8ab4d2','#b9d7ea','#7aa6c6','#cfe6f4','#a8cce2','#f4faff','#ffffff'],lt:{sc:'#eaf4ff',si:1.2,h:'#c8e0ff',g:'#6a86a8',hi:.7,ex:1.35,sun:[10,9,6]},dc:['st','tf'],tuf:['#cfe6f4','#ffffff','#a8cce2']},
 3:{g0:[38,24,26],g1:[84,52,44],dry:[116,72,52],wet:[22,14,16],dirt:[68,42,38],bl:['#4a2a24','#6a3a2a','#ff7a1a'],bn:.2,fl:0,lv:['#2a1a1a','#ff6a10','#4a2a20'],wall:['#3a2f2f','#2f2626','#4a3a38','#241d1d','#5a4642','#3e3030','#ff7a1a','#e85d0c'],lt:{sc:'#ff9a60',si:1.25,h:'#7a3a30',g:'#2a1010',hi:.55,ex:1.55,sun:[10,8,5.5]},dc:['st'],tuf:['#6a3a2a','#8a4a20','#ff7a1a']},
 4:{g0:[238,190,216],g1:[255,238,246],dry:[255,246,230],wet:[222,160,196],dirt:[236,176,204],bl:['#f472b6','#c4b5fd','#fcd9a8','#a7f3d0','#fde68a','#ffffff'],bn:.5,fl:['#ffffff','#fde68a','#a7f3d0'],lv:['#f9a8d4','#c4b5fd'],wall:['#f9a8d4','#c4b5fd','#fcd9a8','#a7f3d0','#fde68a','#f0abfc','#ffffff','#fff1f8'],lt:{sc:'#fff0f6',si:1.2,h:'#ffe4f1',g:'#b07aa0',hi:.6,ex:1.12,sun:[10,9,6]},dc:['st','tf'],tuf:['#f472b6','#c4b5fd','#a7f3d0']},
 5:{g0:[190,166,110],g1:[238,220,160],dry:[246,232,180],wet:[154,126,82],dirt:[214,190,130],bl:['#4a9a58','#6ab070','#8ac07c','#b8a860'],bn:.5,fl:['#ffffff','#fde68a'],lv:['#8a6a3a','#b08850'],wall:['#a89880','#8e806a','#c0b090','#76694f','#d0c4a4','#9a8c70','#4f9a5a','#6ab070'],lt:{sc:'#ffe2b0',si:1.3,h:'#bfe4ff',g:'#5a5030',hi:.55,ex:1.2,sun:[11,8.5,5.5]},dc:['st','lg','tf'],tuf:['#4a9a58','#6ab070','#8ac07c']},
 6:{g0:[28,32,58],g1:[62,66,104],dry:[84,84,134],wet:[16,18,38],dirt:[50,52,86],bl:['#3a3270','#4c3f94','#5b4fb0','#7c6cf0'],bn:.6,fl:['#a5b4fc','#c4b5fd','#7c6cf0'],lv:['#2a2450','#3a3270'],wall:['#4a5470','#3b4560','#5a6482','#2e364e','#6a7494','#44507a','#7c6cf0','#9a8cff'],lt:{sc:'#aab4ff',si:1.05,h:'#6a78d8',g:'#14183a',hi:.55,ex:1.65,sun:[10,9,5.5]},dc:['st','tf','mu'],tuf:['#3a3270','#4c3f94','#7c6cf0']},
 7:{g0:[12,56,50],g1:[30,108,88],dry:[60,138,98],wet:[6,34,34],dirt:[58,48,40],bl:['#0f766e','#14b8a6','#2dd4bf','#0b5a52','#22c55e'],bn:1,fl:['#f472b6','#22d3ee','#fde68a'],lv:['#0b5a52','#14b8a6','#6b4a22'],wall:['#4a5a50','#3a4a42','#5a6a5e','#2e3c36','#6a7a6c','#506058','#14b8a6','#2dd4bf'],lt:{sc:'#d4ffe8',si:1.2,h:'#9ae8d0',g:'#0a2a22',hi:.55,ex:1.5,sun:[11,8.5,5.5]},dc:['st','lg','tf','mu'],tuf:['#0f766e','#14b8a6','#22c55e']},
 8:{fl0:1,wall:['#8d8780','#9c968d','#7c766f','#a89f90','#6e6a64','#8a8478','#5f8a3c','#78a247'],lt:{sc:'#ffd9aa',si:1.2,h:'#bcd4ff',g:'#4a4a30',hi:.6,ex:1.4,sun:[11,8.5,5.5]},dc:['st','lg','tf','mu'],tuf:['#3f7d34','#56963c','#6aa844'],fl:['#ffffff','#fde68a','#f9a8d4']},
 9:{fl0:1,wall:['#6b7186','#7a8098','#5c6277','#858ba3','#4f5568','#6e7488','#5f8a3c','#78a247'],lt:{sc:'#ffd6ae',si:1.15,h:'#a8b8ff',g:'#2a2a46',hi:.6,ex:1.45,sun:[11,8.5,5.5]},dc:['st','tf'],tuf:['#3f7d34','#56963c','#6aa844'],fl:['#ffffff','#c4b5fd']}
};
(function(){var o={1:{gr0:[.35,.24,.08],gr1:[.85,.66,.28],em:'#2a1a06'},2:{gr0:[.25,.45,.6],gr1:[.78,.92,.98],em:'#10202c'},3:{gr0:[.16,.05,.04],gr1:[.62,.2,.06]},4:{gr0:[.55,.35,.62],gr1:[.9,.72,.92]},5:{gr0:[.03,.3,.2],gr1:[.3,.68,.4]},6:{gr0:[.1,.07,.28],gr1:[.4,.3,.7]},7:{gr0:[.02,.18,.12],gr1:[.18,.5,.28],em:'#06180f'},8:{gr0:[.05,.25,.1],gr1:[.3,.58,.18],em:'#07140a'},9:{gr0:[.05,.22,.28],gr1:[.3,.62,.6],em:'#07181a'}};for(var k in o){var t=TH[k];if(!t)continue;for(var f in o[k])t[f]=o[k][f];}})();
'''
rep("function blkMesh(i,wi,LM,BM,T){",RP+"function blkMesh(i,wi,LM,BM,T){")
rep(" if(th.real&&window.__REAL!==0){\n  if(!C||!C.real){"," if(RP[wi]&&window.__REAL!==0){\n  if(!C||!C.real){")
# stone palette from RP
src=re.sub(r"pal:\['#8d8b85','#7b7973','#9c978b','#6f6e6b','#a79f8d','#8a8478','#5f8a3c','#78a247'\]\}","pal:RP[wi].wall}",src,count=1)
assert "pal:RP[wi].wall}" in src

# new floor function
i0=src.index("function r3realFloor(");i1=src.index("function r3realStones(")
FLOOR=r'''function r3realFloor(x,cw,ch,g,rp){
 var k=cw/960,sd=4242;function rnd(){sd=(sd*16807)%2147483647;return sd/2147483647;}
 var NW=64,NH=36,A=[];for(var q=0;q<3;q++){var a=new Float32Array((NW+2)*(NH+2));for(var i=0;i<a.length;i++)a[i]=rnd();A.push(a);}
 function vn(a,u,v){var X=u*NW,Y=v*NH,xi=Math.floor(X),yi=Math.floor(Y),fx=X-xi,fy=Y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);var W=NW+2;function p(ix,iy){return a[iy*W+ix];}return (p(xi,yi)*(1-fx)+p(xi+1,yi)*fx)*(1-fy)+(p(xi,yi+1)*(1-fx)+p(xi+1,yi+1)*fx)*fy;}
 function fbm(u,v,o){return vn(A[o],u,v)*.55+vn(A[o],(u*2.3)%1,(v*2.3)%1)*.3+vn(A[o],(u*5.1)%1,(v*5.1)%1)*.15;}
 var IW=480,IH=270,im=x.createImageData(IW,IH),d=im.data,dirtM=new Float32Array(IW*IH),obs=(g.obs||[]).filter(function(o){return o.k!=='void'&&!o.br&&o.k!=='brk';});
 var paths=[[480,78,470,270],[480,462,492,270],[96,270,470,270],[864,270,492,270],[470,270,300,170],[492,270,660,380]];
 function sm(a,b,t){t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t);}
 var g0=rp.g0,g1=rp.g1,dy0=rp.dry,we=rp.wet,di=rp.dirt;
 for(var py=0;py<IH;py++)for(var px=0;px<IW;px++){var u=px/IW,v=py/IH,wx=u*960,wy=v*540,n=fbm(u,v,0),m=fbm((u+.31)%1,(v+.17)%1,1),n2=fbm((u*3.7)%1,(v*3.7)%1,2);
  var r=g0[0]+(g1[0]-g0[0])*n,gg=g0[1]+(g1[1]-g0[1])*n,b=g0[2]+(g1[2]-g0[2])*n;
  var dry=sm(.58,.78,m),wet=sm(.4,.2,m);r+=(dy0[0]-r)*dry*.5;gg+=(dy0[1]-gg)*dry*.5;b+=(dy0[2]-b)*dry*.5;r+=(we[0]-r)*wet*.45;gg+=(we[1]-gg)*wet*.45;b+=(we[2]-b)*wet*.45;
  var dm=1e9;for(var pi=0;pi<paths.length;pi++){var P=paths[pi],ax=P[0],ay=P[1],bx=P[2],by=P[3],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((wx-ax)*dx+(wy-ay)*dy)/(dx*dx+dy*dy))),dd=Math.hypot(ax+dx*t-wx,ay+dy*t-wy);if(dd<dm)dm=dd;}
  var wob=(n2-.5)*34,dirt=sm(30,8,dm+wob)*(.55+.45*n2)+sm(.74,.9,m)*.35*(1-dry);dirt=Math.min(1,dirt);
  var dO=1e9;for(var oi=0;oi<obs.length;oi++){var o=obs[oi],dd2=Math.hypot(wx-o.x,wy-o.y)-o.r;if(dd2<dO)dO=dd2;}
  var damp=sm(30,2,dO);
  var dr=di[0]+(n2-.5)*26,dg=di[1]+(n2-.5)*22,db=di[2]+(n2-.5)*16;r+=(dr-r)*dirt;gg+=(dg-gg)*dirt;b+=(db-b)*dirt;
  var sh=1-.34*damp+(n2-.5)*.1;var nn=(Math.random()-.5)*7;var o4=(py*IW+px)*4;d[o4]=Math.max(0,Math.min(255,r*sh+nn));d[o4+1]=Math.max(0,Math.min(255,gg*sh+nn));d[o4+2]=Math.max(0,Math.min(255,b*sh*(1+.06*damp)+nn));d[o4+3]=255;dirtM[py*IW+px]=dirt;}
 var tc=document.createElement('canvas');tc.width=IW;tc.height=IH;tc.getContext('2d').putImageData(im,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(tc,0,0,cw,ch);
 x.lineCap='round';var cols=rp.bl,nb=Math.round((cw>1500?15000:8000)*rp.bn);
 for(i=0;i<nb;i++){var bx2=rnd()*960,by2=rnd()*540;if(dirtM[((by2/2)|0)*IW+((bx2/2)|0)]>.5)continue;var L=(4+rnd()*8)*k,lean=(rnd()-.5)*5*k;x.strokeStyle=cols[(rnd()*cols.length)|0];x.globalAlpha=.35+rnd()*.4;x.lineWidth=(1+rnd()*1.2)*k;x.beginPath();x.moveTo(bx2*k,by2*k);x.lineTo(bx2*k+lean,by2*k-L);x.stroke();}
 x.globalAlpha=1;
 if(rp.fl){var fc=rp.fl;for(var c=0;c<22;c++){var cx=60+rnd()*840,cy=40+rnd()*460,ok=true;for(oi=0;oi<obs.length;oi++){if(Math.hypot(cx-obs[oi].x,cy-obs[oi].y)<obs[oi].r+14){ok=false;break;}}if(!ok)continue;var col=fc[(rnd()*fc.length)|0],nn2=5+((rnd()*12)|0);
  for(var j=0;j<nn2;j++){var fx=(cx+(rnd()-.5)*34)*k,fy=(cy+(rnd()-.5)*22)*k;x.fillStyle='rgba(20,30,20,.4)';x.beginPath();x.arc(fx,fy+1.2*k,2.4*k,0,6.3);x.fill();x.fillStyle=col;x.beginPath();x.arc(fx,fy,1.7*k,0,6.3);x.fill();x.fillStyle='#fbbf24';x.beginPath();x.arc(fx,fy,.6*k,0,6.3);x.fill();}}}
 for(i=0;i<70;i++){var lx=rnd()*960*k,ly=rnd()*540*k;x.strokeStyle=rp.lv[i%rp.lv.length];x.globalAlpha=.55;x.lineWidth=(1.1+rnd())*k;x.beginPath();x.moveTo(lx,ly);x.lineTo(lx+(rnd()-.5)*12*k,ly+(rnd()-.5)*6*k);x.stroke();}
 x.globalAlpha=1;}
'''
src=src[:i0]+FLOOR+src[i1:]
# new decor
i0=src.index("function r3decor(");i1=src.index("function obMesh(")
DECOR=r'''function r3decor(g,Bk,LM,T,rp){
 var sd=777;function rnd(){sd=(sd*16807)%2147483647;return sd/2147483647;}
 var rs=T.rk3||(T.rk3=r3rocks(1)),st=LM(rp.wall[0]),st2=LM(rp.wall[3]),mo=LM(rp.wall[6]),lg=LM('#6b4423'),lg2=LM('#8a5a2b'),cap=LM('#c0392b'),cap2=LM('#f1f5f9'),fl=(rp.fl||['#ffffff']).map(LM),stem=LM(rp.tuf[0]),tuf=rp.tuf.map(LM),dc=rp.dc;
 st.flatShading=st2.flatShading=true;
 var obs=g.obs.filter(function(o){return o.k!=='void';});
 function free(px,py,r){for(var i=0;i<obs.length;i++)if(Math.hypot(px-obs[i].x,py-obs[i].y)<obs[i].r+r)return false;return px>50&&px<910&&py>46&&py<494;}
 var grp=new THREE.Group();
 function add(geo,m,sx,sy,sz,px,py,pz,rx,ry,rz){var o=new THREE.Mesh(geo,m);o.scale.set(sx,sy,sz);o.position.set(px,py,pz);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=false;grp.add(o);}
 var placed=0,tries=0;while(placed<20&&tries++<400){var px=60+rnd()*840,py=56+rnd()*430;if(!free(px,py,24))continue;var kind=dc[(rnd()*dc.length)|0],X=r3x(px),Z=r3z(py);placed++;
  if(kind==='st'){for(var j=0;j<3+((rnd()*3)|0);j++){var s=.07+rnd()*.14;add(rs[(rnd()*3)|0],rnd()<.5?st:st2,s*1.3,s*.8,s,X+(rnd()-.5)*.6,s*.5,Z+(rnd()-.5)*.4,0,rnd()*6,0);}if(rnd()<.6)add(rs[0],mo,.12,.04,.1,X,.14,Z,0,rnd()*6,0);}
  else if(kind==='lg'){var ry=rnd()*3.1,L=.9+rnd()*.8;add(T.cyl,rnd()<.5?lg:lg2,.11,L,.11,X,.11,Z,0,ry,Math.PI/2);add(rs[1],mo,.14,.05,.1,X,.2,Z,0,ry,0);}
  else if(kind==='tf'){for(var j2=0;j2<8;j2++){var hh=.18+rnd()*.28;add(T.cone,tuf[j2%tuf.length],.05,hh,.05,X+(rnd()-.5)*.5,hh/2,Z+(rnd()-.5)*.4,(rnd()-.5)*.3,0,(rnd()-.5)*.3);}if(rp.fl)for(var j3=0;j3<3;j3++){var fx=X+(rnd()-.5)*.5,fz=Z+(rnd()-.5)*.4;add(T.cyl,stem,.012,.3,.012,fx,.15,fz);add(T.sph,fl[(rnd()*fl.length)|0],.05,.04,.05,fx,.32,fz);}}
  else{for(var j4=0;j4<2+((rnd()*3)|0);j4++){var mx=X+(rnd()-.5)*.4,mz=Z+(rnd()-.5)*.3,ms=.7+rnd()*.5;add(T.cyl,cap2,.025*ms,.12*ms,.025*ms,mx,.06*ms,mz);add(T.sph,cap,.07*ms,.045*ms,.07*ms,mx,.13*ms,mz);}}
 }
 grp.updateMatrixWorld(true);
 grp.traverse(function(q){if(!q.isMesh)return;var k=q.material.uuid;var e=Bk[k]||(Bk[k]={m:q.material,s:false,l:[]});var gg=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();gg.applyMatrix4(q.matrixWorld);e.l.push(gg);});
}
'''
src=src[:i0]+DECOR+src[i1:]
# hooks
rep("R3.real=!!(th.real&&window.__REAL!==0);R3.sunO=R3.real?[11,8.5,5.5]:[6,14,5];","var RPw=RP[wi];R3.real=!!(RPw&&window.__REAL!==0);R3.sunO=R3.real?RPw.lt.sun:[6,14,5];")
rep("R3.r.toneMappingExposure=window.__EXP||1.5;}","R3.r.toneMappingExposure=window.__EXP||(R3.real?RPw.lt.ex:1);}")
rep("if(R3.real){R3.sun.color.set('#ffd2a0');R3.sun.intensity=1.3;R3.hemi.color.set('#a9c8f0');R3.hemi.groundColor.set('#4a5030');R3.hemi.intensity=.6;}","if(R3.real){var L8=RPw.lt;R3.sun.color.set(L8.sc);R3.sun.intensity=L8.si;R3.hemi.color.set(L8.h);R3.hemi.groundColor.set(L8.g);R3.hemi.intensity=L8.hi;}")
rep("if(th.real&&window.__REAL!==0){try{r3realFloor(fc.getContext('2d'),fc.width,fc.height,g);}","if(RP[wi]&&!RP[wi].fl0&&window.__REAL!==0){try{r3realFloor(fc.getContext('2d'),fc.width,fc.height,g,RP[wi]);}")
rep("if(th.real&&window.__REAL!==0){try{var cc=","if(RP[wi]&&window.__REAL!==0){try{var cc=")
rep("if(arenaTheme(wi).real&&window.__REAL!==0)try{r3decor(g,Bk,LM,T);}","if(RP[wi]&&window.__REAL!==0)try{r3decor(g,Bk,LM,T,RP[wi]);}")
# valley real flag no longer needed but keep; version
src=src.replace("NETVER='103'","NETVER='104'")
open('index104.html','w',encoding='utf-8').write(src);print('ok104')
