src=open('index102.html',encoding='utf-8').read()
def rep(a,b):
    global src
    assert src.count(a)==1,(src.count(a),a[:80]); src=src.replace(a,b)

# theme flag for the valley slice
rep("top:'#8a5a2b',kit:'valley',bv:","top:'#8a5a2b',kit:'valley',real:1,bv:")

# rocks: optional detail level
rep("function r3rocks(){var out=[];for(var v=0;v<3;v++){var g=new THREE.IcosahedronGeometry(1,2)","function r3rocks(dt){var out=[];for(var v=0;v<3;v++){var g=new THREE.IcosahedronGeometry(1,dt==null?2:dt)")

REAL=r'''
/* v103: the "real" valley. hand-built floor (noise, grass blades, worn dirt, damp wall bases, clover), dry-stone wall blocks, scattered decor, cloud shadows */
function r3realFloor(x,cw,ch,g){
 var k=cw/960,sd=4242;function rnd(){sd=(sd*16807)%2147483647;return sd/2147483647;}
 var NW=64,NH=36,A=[];for(var q=0;q<3;q++){var a=new Float32Array((NW+2)*(NH+2));for(var i=0;i<a.length;i++)a[i]=rnd();A.push(a);}
 function vn(a,u,v){var X=u*NW,Y=v*NH,xi=Math.floor(X),yi=Math.floor(Y),fx=X-xi,fy=Y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);var W=NW+2;function p(ix,iy){return a[iy*W+ix];}return (p(xi,yi)*(1-fx)+p(xi+1,yi)*fx)*(1-fy)+(p(xi,yi+1)*(1-fx)+p(xi+1,yi+1)*fx)*fy;}
 function fbm(u,v,o){return vn(A[o],u,v)*.55+vn(A[o],(u*2.3)%1,(v*2.3)%1)*.3+vn(A[o],(u*5.1)%1,(v*5.1)%1)*.15;}
 var IW=480,IH=270,im=x.createImageData(IW,IH),d=im.data,dirtM=new Float32Array(IW*IH),obs=(g.obs||[]).filter(function(o){return o.k!=='void'&&!o.br&&o.k!=='brk';});
 var paths=[[480,78,470,270],[480,462,492,270],[96,270,470,270],[864,270,492,270],[470,270,300,170],[492,270,660,380]];
 function sm(a,b,t){t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t);}
 for(var py=0;py<IH;py++)for(var px=0;px<IW;px++){var u=px/IW,v=py/IH,wx=u*960,wy=v*540,n=fbm(u,v,0),m=fbm((u+.31)%1,(v+.17)%1,1),n2=fbm((u*3.7)%1,(v*3.7)%1,2);
  var r=58+(104-58)*n,gg=108+(150-108)*n,b=48+(58-48)*n;
  var dry=sm(.58,.78,m),wet=sm(.4,.2,m);r+= (140-r)*dry*.55;gg+=(152-gg)*dry*.45;b+=(70-b)*dry*.4;r+=(40-r)*wet*.5;gg+=(98-gg)*wet*.4;b+=(66-b)*wet*.5;
  var dm=1e9;for(var pi=0;pi<paths.length;pi++){var P=paths[pi],ax=P[0],ay=P[1],bx=P[2],by=P[3],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((wx-ax)*dx+(wy-ay)*dy)/(dx*dx+dy*dy))),dd=Math.hypot(ax+dx*t-wx,ay+dy*t-wy);if(dd<dm)dm=dd;}
  var wob=(n2-.5)*34,dirt=sm(30,8,dm+wob)*(.55+.45*n2)+sm(.74,.9,m)*.35*(1-dry);dirt=Math.min(1,dirt);
  var dO=1e9;for(var oi=0;oi<obs.length;oi++){var o=obs[oi],dd2=Math.hypot(wx-o.x,wy-o.y)-o.r;if(dd2<dO)dO=dd2;}
  var damp=sm(30,2,dO);
  var dr=148+(n2-.5)*26,dg=116+(n2-.5)*22,db=78+(n2-.5)*16;r+=(dr-r)*dirt;gg+=(dg-gg)*dirt;b+=(db-b)*dirt;
  var sh=1-.34*damp+(n2-.5)*.1;var nn=(Math.random()-.5)*7;var o4=(py*IW+px)*4;d[o4]=Math.max(0,Math.min(255,r*sh+nn));d[o4+1]=Math.max(0,Math.min(255,gg*sh+nn));d[o4+2]=Math.max(0,Math.min(255,b*sh*(1+.06*damp)+nn));d[o4+3]=255;dirtM[py*IW+px]=dirt;}
 var tc=document.createElement('canvas');tc.width=IW;tc.height=IH;tc.getContext('2d').putImageData(im,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(tc,0,0,cw,ch);
 // grass blades: thousands of short strokes, lighter and darker greens, skipped on dirt
 x.lineCap='round';var cols=['#2f6a2c','#3f7d34','#56963c','#6aa844','#86b84e','#a3c45a','#2a5c2a'];
 for(i=0;i<(cw>1500?15000:8000);i++){var bx2=rnd()*960,by2=rnd()*540;if(dirtM[((by2/2)|0)*IW+((bx2/2)|0)]>.5)continue;var L=(4+rnd()*8)*k,lean=(rnd()-.5)*5*k;x.strokeStyle=cols[(rnd()*cols.length)|0];x.globalAlpha=.35+rnd()*.4;x.lineWidth=(1+rnd()*1.2)*k;x.beginPath();x.moveTo(bx2*k,by2*k);x.lineTo(bx2*k+lean,by2*k-L);x.stroke();}
 x.globalAlpha=1;
 // clover / wild flowers in a few loose clusters (not mirrored)
 var fc=['#ffffff','#fde68a','#f9a8d4','#c4b5fd','#fef3c7'];
 for(var c=0;c<22;c++){var cx=60+rnd()*840,cy=40+rnd()*460,ok=true;for(oi=0;oi<obs.length;oi++){if(Math.hypot(cx-obs[oi].x,cy-obs[oi].y)<obs[oi].r+14){ok=false;break;}}if(!ok)continue;var col=fc[(rnd()*fc.length)|0],nn2=5+((rnd()*12)|0);
  for(var j=0;j<nn2;j++){var fx=(cx+(rnd()-.5)*34)*k,fy=(cy+(rnd()-.5)*22)*k;x.fillStyle='rgba(40,70,30,.5)';x.beginPath();x.arc(fx,fy+1.2*k,2.4*k,0,6.3);x.fill();x.fillStyle=col;x.beginPath();x.arc(fx,fy,1.7*k,0,6.3);x.fill();x.fillStyle='#fbbf24';x.beginPath();x.arc(fx,fy,.6*k,0,6.3);x.fill();}}
 // fallen leaves and twigs
 for(i=0;i<70;i++){var lx=rnd()*960*k,ly=rnd()*540*k;x.strokeStyle=['#8a5a2b','#a0723a','#6b4a22','#b08850'][i%4];x.globalAlpha=.55;x.lineWidth=(1.1+rnd())*k;x.beginPath();x.moveTo(lx,ly);x.lineTo(lx+(rnd()-.5)*12*k,ly+(rnd()-.5)*6*k);x.stroke();}
 x.globalAlpha=1;}
function r3realStones(T,LM,i,C){
 var rs=T.rk3||(T.rk3=r3rocks(1));
 function cg(v,ci){var key=v*16+ci,cache=T.rkc||(T.rkc={});if(cache[key])return cache[key];var g=rs[v].clone(),p=g.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color(C.pal[ci]);for(var q=0;q<p.count;q++){var sh=.82+.28*((p.getY(q)+1)/2)+.06*Math.sin(q*12.9);col[q*3]=c.r*sh;col[q*3+1]=c.g*sh;col[q*3+2]=c.b*sh;}g.setAttribute('color',new THREE.BufferAttribute(col,3));return cache[key]=g;}
 return cg;}
'''
rep("function obMesh(K,i,wi,LM,BM,T){",REAL+"function obMesh(K,i,wi,LM,BM,T){")

# real wall blocks
rep("function blkMesh(i,wi,LM,BM,T){\n var th=TH[wi]||TH[0],C=T.blkC;",
"""function blkMesh(i,wi,LM,BM,T){
 var th=TH[wi]||TH[0],C=T.blkC;
 if(th.real&&window.__REAL!==0){
  if(!C||!C.real){var rmM=LM('#ffffff');rmM.vertexColors=true;rmM.flatShading=true;C=T.blkC={real:1,m:rmM,pal:['#8d8b85','#7b7973','#9c978b','#6f6e6b','#a79f8d','#8a8478','#5f8a3c','#78a247']};}
  var cg=r3realStones(T,LM,i,C),g2=new THREE.Group(),h0=((i+1)*2654435761)>>>0;function rr(k){return (((h0>>>(k*3))&1023)/1023);}
  function st(v,ci,sx,sy,sz,px,py,pz,ry){var o=new THREE.Mesh(cg(v,ci),C.m);o.scale.set(sx,sy,sz);o.position.set(px,py,pz);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;g2.add(o);}
  st(0,3,.78,.74,.78,0,.78,0,0);
  [[-.5,.3,.2],[.02,.3,-.15],[.52,.3,.18]].forEach(function(q,j){st((j+i)%3,(j*2+i)%5,.46+rr(j)*.12,.32+rr(j+1)*.08,.52+rr(j+2)*.12,q[0]+(rr(j+3)-.5)*.12,q[1],q[2]+(rr(j+4)-.5)*.14,rr(j+5)*3);});
  [[-.3,.86,-.1],[.34,.82,.14]].forEach(function(q,j){st((j+i+1)%3,(j+i*3)%5,.54+rr(j+6)*.14,.36+rr(j+7)*.1,.6+rr(j+8)*.1,q[0],q[1],q[2],rr(j+9)*3);});
  [[-.5,1.34,.1],[.05,1.38,-.14],[.55,1.32,.1]].forEach(function(q,j){st((j+i+2)%3,(j*3+i)%5,.44+rr(j+10)*.12,.32+rr(j+11)*.08,.5+rr(j+12)*.1,q[0],q[1],q[2],rr(j+13)*3);});
  st(i%3,(i*2+1)%5,.96,.2+rr(14)*.06,.9,(rr(15)-.5)*.08,1.82,(rr(16)-.5)*.08,rr(17)*.6);
  if(rr(18)<.55)st((i+1)%3,6+(i&1),.5+rr(19)*.2,.1,.4+rr(20)*.15,(rr(21)-.5)*.6,1.98,(rr(22)-.5)*.5,rr(23)*3);
  if(rr(24)<.4)st((i+2)%3,7,.3,.07,.28,(rr(25)-.5)*1.2,.55,.84,rr(26)*3);
  return g2;}
""")

# floor: hand-built for the real valley
rep("try{r3floorLife(fc.getContext('2d'),fc.width,fc.height,wi,g);}catch(e){}",
"if(th.real&&window.__REAL!==0){try{r3realFloor(fc.getContext('2d'),fc.width,fc.height,g);}catch(e){console.error('realFloor',e);}}else{try{r3floorLife(fc.getContext('2d'),fc.width,fc.height,wi,g);}catch(e){}}")
# the stretched classic bg must not be drawn first for real (it is overwritten anyway)
# light + tone mapping + sun offset + clouds
rep("R3.sun.intensity=th.si*1.06;R3.hemi.groundColor.lerp(new THREE.Color('#2b4a6a'),.45);}}",
"""R3.sun.intensity=th.si*1.06;R3.hemi.groundColor.lerp(new THREE.Color('#2b4a6a'),.45);}}
 R3.real=!!(th.real&&window.__REAL!==0);R3.sunO=R3.real?[11,8.5,5.5]:[6,14,5];
 {var wantTM=R3.real?THREE.ACESFilmicToneMapping:THREE.NoToneMapping;if(R3.r.toneMapping!==wantTM){R3.r.toneMapping=wantTM;R3.sc.traverse(function(o){if(o.material)[].concat(o.material).forEach(function(m){m.needsUpdate=true;});});}R3.r.toneMappingExposure=window.__EXP||1.5;}
 if(R3.real){R3.sun.color.set('#ffd2a0');R3.sun.intensity=1.3;R3.hemi.color.set('#a9c8f0');R3.hemi.groundColor.set('#4a5030');R3.hemi.intensity=.6;}
 R3.cloud=null;""")
rep("R3.sun.position.set(R3.tx+6,14,R3.tz+5);","var so=R3.sunO||[6,14,5];R3.sun.position.set(R3.tx+so[0],so[1],R3.tz+so[2]);if(R3.cloud){var tn=performance.now()/1000;R3.cloud.offset.set(tn*.0045,tn*.0018);}")
# cloud-shadow plane, built right after the ground plane
rep("fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;wg.add(fl);",
"""fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;wg.add(fl);
 if(th.real&&window.__REAL!==0){try{var cc=document.createElement('canvas');cc.width=256;cc.height=256;var cx2=cc.getContext('2d'),s3=991;function r4(){s3=(s3*16807)%2147483647;return s3/2147483647;}
  for(var cb=0;cb<9;cb++){var bx3=r4()*256,by3=r4()*256,br=34+r4()*52;for(var ox=-256;ox<=256;ox+=256)for(var oy=-256;oy<=256;oy+=256){var gr3=cx2.createRadialGradient(bx3+ox,by3+oy,0,bx3+ox,by3+oy,br);gr3.addColorStop(0,'rgba(8,24,40,.30)');gr3.addColorStop(1,'rgba(8,24,40,0)');cx2.fillStyle=gr3;cx2.fillRect(bx3+ox-br,by3+oy-br,br*2,br*2);}}
  var ct=new THREE.CanvasTexture(cc);ct.wrapS=ct.wrapT=THREE.RepeatWrapping;ct.repeat.set(1.3,1.3);own.t.push(ct);var cm=new THREE.MeshBasicMaterial({map:ct,transparent:true,depthWrite:false});own.m.push(cm);var cp=new THREE.PlaneGeometry(24,13.5);own.g.push(cp);var cmesh=new THREE.Mesh(cp,cm);cmesh.rotation.x=-Math.PI/2;cmesh.position.y=.045;cmesh.renderOrder=1;wg.add(cmesh);R3.cloud=ct;}catch(e){console.error('cloud',e);}}""")
# asymmetric decor (non-colliding), baked with the obstacles
rep(" var BCs=null;if(arenaTheme(wi).neon",
""" if(arenaTheme(wi).real&&window.__REAL!==0)try{r3decor(g,Bk,LM,T);}catch(e){console.error('decor',e);}
 var BCs=null;if(arenaTheme(wi).neon""")
DECOR=r"""
function r3decor(g,Bk,LM,T){
 var sd=777;function rnd(){sd=(sd*16807)%2147483647;return sd/2147483647;}
 var rs=T.rk3||(T.rk3=r3rocks(1)),st=LM('#8a877f'),st2=LM('#6d6b66'),mo=LM('#5f8c3d'),lg=LM('#6b4423'),lg2=LM('#8a5a2b'),cap=LM('#c0392b'),cap2=LM('#f1f5f9'),fl=['#ffffff','#fde68a','#f9a8d4','#c4b5fd'].map(LM),stem=LM('#3a6f2f'),tuf=['#3f7d34','#56963c','#6aa844'].map(LM);
 st.flatShading=st2.flatShading=true;
 var obs=g.obs.filter(function(o){return o.k!=='void';});
 function free(px,py,r){for(var i=0;i<obs.length;i++)if(Math.hypot(px-obs[i].x,py-obs[i].y)<obs[i].r+r)return false;return px>50&&px<910&&py>46&&py<494;}
 var grp=new THREE.Group();
 function add(geo,m,sx,sy,sz,px,py,pz,rx,ry,rz){var o=new THREE.Mesh(geo,m);o.scale.set(sx,sy,sz);o.position.set(px,py,pz);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=false;grp.add(o);}
 var placed=0,tries=0;while(placed<20&&tries++<400){var px=60+rnd()*840,py=56+rnd()*430;if(!free(px,py,24))continue;var kind=rnd(),X=r3x(px),Z=r3z(py);placed++;
  if(kind<.3){for(var j=0;j<3+((rnd()*3)|0);j++){var s=.07+rnd()*.14;add(rs[(rnd()*3)|0],rnd()<.5?st:st2,s*1.3,s*.8,s,X+(rnd()-.5)*.6,s*.5,Z+(rnd()-.5)*.4,0,rnd()*6,0);}if(rnd()<.6)add(rs[0],mo,.12,.04,.1,X,.14,Z,0,rnd()*6,0);}
  else if(kind<.52){var ry=rnd()*3.1,L=.9+rnd()*.8;add(T.cyl,rnd()<.5?lg:lg2,.11,L,.11,X,.11,Z,0,ry,Math.PI/2);add(rs[1],mo,.14,.05,.1,X,.2,Z,0,ry,0);}
  else if(kind<.78){for(var j2=0;j2<8;j2++){var hh=.18+rnd()*.28;add(T.cone,tuf[j2%3],.05,hh,.05,X+(rnd()-.5)*.5,hh/2,Z+(rnd()-.5)*.4,(rnd()-.5)*.3,0,(rnd()-.5)*.3);}for(var j3=0;j3<3;j3++){var fx=X+(rnd()-.5)*.5,fz=Z+(rnd()-.5)*.4;add(T.cyl,stem,.012,.3,.012,fx,.15,fz);add(T.sph,fl[(rnd()*4)|0],.05,.04,.05,fx,.32,fz);}}
  else{for(var j4=0;j4<2+((rnd()*3)|0);j4++){var mx=X+(rnd()-.5)*.4,mz=Z+(rnd()-.5)*.3,ms=.7+rnd()*.5;add(T.cyl,cap2,.025*ms,.12*ms,.025*ms,mx,.06*ms,mz);add(T.sph,cap,.07*ms,.045*ms,.07*ms,mx,.13*ms,mz);}}
 }
 grp.updateMatrixWorld(true);
 grp.traverse(function(q){if(!q.isMesh)return;var k=q.material.uuid;var e=Bk[k]||(Bk[k]={m:q.material,s:false,l:[]});var gg=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();gg.applyMatrix4(q.matrixWorld);e.l.push(gg);});
}
"""
rep("function obMesh(K,i,wi,LM,BM,T){",DECOR+"function obMesh(K,i,wi,LM,BM,T){")
rep("gr0:[0.05, 0.38, 0.16],gr1:[0.42, 0.92, 0.3],shd:'#0b3a14',em:'#1a3a10'","gr0:[0.02,0.13,0.05],gr1:[0.2,0.4,0.09],shd:'#0b3a14',em:'#07140a'")
rep("aspect:R3.cam.aspect}","aspect:R3.cam.aspect,calls:R3.r.info.render.calls,tri:R3.r.info.render.triangles,geo:R3.r.info.memory.geometries}")
src=src.replace("NETVER='102'","NETVER='103'")
open('index103.html','w',encoding='utf-8').write(src);print('ok103')
