src=open('index105.html',encoding='utf-8').read()
def rep(a,b):
    global src
    assert src.count(a)==1,(src.count(a),a[:80]); src=src.replace(a,b)
CR=r'''
/* v106: crates. their own bake (so breaking one no longer rebuilds walls, grass and trees), real plank design per world, splinters when they break */
var WC={0:['#b8814a','#a06f3c','#c89560','#d0a23a'],2:['#c9d6dc','#b4c4cc','#dde7ea','#6f8fa8'],3:['#4a2f2a','#3b2420','#573a33','#e8590c'],4:['#f9a8d4','#fcd9a8','#c4b5fd','#ffffff'],5:['#a98a5a','#957a4c','#bf9f6e','#8aa0a8'],6:['#3a3a5a','#2f2f4c','#4a4a70','#7c6cf0'],7:['#6b5a34','#5a4a2a','#7d6a40','#a3a36a'],8:['#b8814a','#a06f3c','#c89560','#d0a23a'],9:['#b8814a','#a06f3c','#c89560','#d0a23a']};
function r3crateMesh(i,wi,T){
 var P=WC[wi]||WC[0],cm=T.cm||(T.cm={});function M(k,c){return cm[k]||(cm[k]=new THREE.MeshLambertMaterial({color:c}));}
 var w=[M('w0',P[0]),M('w1',P[1]),M('w2',P[2])],dk=M('dk','#3a2412'),me=M('me',P[3]);
 var g=new THREE.Group(),h0=((i+1)*2654435761)>>>0;function rr(k){return (((h0>>>(k*3))&1023)/1023);}
 function bx(m,sx,sy,sz,px,py,pz,ry){var o=new THREE.Mesh(T.box,m);o.scale.set(sx,sy,sz);o.position.set(px,py,pz);o.rotation.y=ry||0;o.castShadow=o.receiveShadow=true;g.add(o);}
 bx(dk,1.3,1.18,1.3,0,.64,0);
 var ys=[.26,.66,1.06];
 [[0,1],[0,-1],[1,0],[-1,0]].forEach(function(d,s){ys.forEach(function(y,j){var m=w[(s+j+i)%3],j2=rr(s*3+j),off=(j2-.5)*.05;
   if(d[0]===0)bx(m,1.34-j2*.08,.34,.07,off,y+.04,d[1]*.68,0);else bx(m,.07,.34,1.34-j2*.08,d[0]*.68,y+.04,off,0);});});
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(c){bx(w[1],.17,1.3,.17,c[0]*.66,.67,c[1]*.66);});
 for(var q=0;q<3;q++)bx(w[(q+i)%3],.46,.1,1.4,-.46+q*.46,1.3+(rr(q)-.5)*.03,0,(rr(q+4)-.5)*.04);
 bx(me,.14,.07,1.5,0,1.37,0);bx(me,1.5,.07,.14,0,1.38,0);
 [[0,1],[0,-1],[1,0],[-1,0]].forEach(function(d){if(d[0]===0)bx(me,.14,1.08,.05,0,.66,d[1]*.72);else bx(me,.05,1.08,.14,d[0]*.72,.66,0);});
 [[-.55,.55],[.55,.55],[-.55,-.55],[.55,-.55]].forEach(function(c){bx(me,.09,.05,.09,c[0],1.4,c[1]);});
 g.rotation.y=(rr(9)-.5)*.5;return g;}
function r3crates(g,ckey){
 R3.ckey=ckey;var T=R3.T,wi=g.WI,cg=R3.cg;if(!cg){cg=R3.cg=new THREE.Group();R3.sc.add(cg);}
 while(cg.children.length)cg.remove(cg.children[0]);(R3.cown||[]).forEach(function(m){m.dispose();});R3.cown=[];var own=R3.cown;
 function LM(c){var m=new THREE.MeshLambertMaterial({color:c});own.push(m);return m;}function BM(c,op){var o={color:c};if(op){o.transparent=true;o.opacity=op;}var m=new THREE.MeshBasicMaterial(o);own.push(m);return m;}
 var now=[],old=R3.cdone||[],Bk={};
 g.obs.forEach(function(b,i){if(!b.br)return;now.push(b);var o=(wi===1||wi===10)?obMesh('brk',i,wi,LM,BM,T):r3crateMesh(i,wi,T);o.position.set(r3x(b.x),0,r3z(b.y));o.scale.setScalar(Math.max(.3,b.r*R3U*1.15));o.updateMatrixWorld(true);
  o.traverse(function(q){if(!q.isMesh)return;var k=q.material.uuid+(q.castShadow?'s':'');var e=Bk[k]||(Bk[k]={m:q.material,s:q.castShadow,l:[]});var gg=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();gg.applyMatrix4(q.matrixWorld);e.l.push(gg);});});
 for(var k in Bk){var e=Bk[k],n=0;e.l.forEach(function(x){n+=x.attributes.position.count;});var P=new Float32Array(n*3),N=new Float32Array(n*3),of=0;
  e.l.forEach(function(x){P.set(x.attributes.position.array,of*3);if(x.attributes.normal)N.set(x.attributes.normal.array,of*3);of+=x.attributes.position.count;x.dispose();});
  var G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.computeBoundingSphere();own.push(G);
  var me=new THREE.Mesh(G,e.m);me.castShadow=e.s;me.receiveShadow=true;cg.add(me);}
 /* splinters for every crate that just disappeared */
 var P0=WC[wi]||WC[0];old.forEach(function(b){if(now.indexOf(b)>=0)return;var x=r3x(b.x),z=r3z(b.y);for(var q=0;q<14;q++){var a=Math.random()*6.283,sp=1.2+Math.random()*3;r3sp(x,.5+Math.random()*.5,z,{c:P0[q%3],life:.7+Math.random()*.5,vx:Math.cos(a)*sp,vy:2.5+Math.random()*3,vz:Math.sin(a)*sp,g:9,dr:1,s0:.17,s1:.06,st:2});}r3sp(x,.6,z,{c:P0[3],life:.35,vx:0,vy:.5,vz:0,g:0,s0:.2,s1:.9,op:.7,st:1});});
 R3.cdone=now;}
'''
rep("function r3obs(g,okey){",CR+"function r3obs(g,okey){")
# okey ignores crates; crates have their own key
rep("var fkey=g.WI+'|'+g.bg.width+'|'+g.paint,okey=g.WI+'|'+g.obs.length+'|'+(g.obs[0]?g.obs[0].x+','+g.obs[0].y:0)+'|'",
"var nbo=g.obs.filter(function(o){return !o.br;}),ckey=g.obs.length-nbo.length,fkey=g.WI+'|'+g.bg.width+'|'+g.paint,okey=g.WI+'|'+nbo.length+'|'+(nbo[0]?nbo[0].x+','+nbo[0].y:0)+'|'")
rep("if(R3.world===fkey){if(R3.okey!==okey)r3obs(g,okey);return;}","if(R3.world===fkey){if(R3.okey!==okey)r3obs(g,okey);if(R3.ckey!==ckey)r3crates(g,ckey);return;}")
rep("R3.okey=null;r3obs(g,okey);","R3.okey=null;r3obs(g,okey);R3.cdone=null;r3crates(g,ckey);")
# crates are not baked into the obstacle bake any more
rep("g.obs.forEach(function(b,i){if(b.k==='void')return;var o=obMesh(b.k,i,wi,LM,BM,T);","g.obs.forEach(function(b,i){if(b.k==='void'||b.br)return;var o=obMesh(b.k,i,wi,LM,BM,T);")
rep("R3.okey=okey;R3.T.blkC=null;R3.T.tm=null;","R3.okey=okey;R3.T.blkC=null;R3.T.tm=null;R3.T.cm=null;")
# loot: something comes out
rep("burst(ob.x,ob.y,'#a16207',14);burst(ob.x,ob.y,'#fde68a',6);",
"burst(ob.x,ob.y,'#a16207',14);burst(ob.x,ob.y,'#fde68a',6);if(!(typeof NG!=='undefined'&&NG.cli)){var lr=Math.random(),lx=ob.x+(Math.random()-.5)*10,ly=ob.y+(Math.random()-.5)*10;if(mode==='gems'){if(lr<.5)drops.push({x:lx,y:ly,k:'gem',t:0});}else if(lr<.3)drops.push({x:lx,y:ly,k:'heart',t:0});else if(lr<.52)drops.push({x:lx,y:ly,k:'cube',t:0});}")
src=src.replace("NETVER='105'","NETVER='106'")
open('index106.html','w',encoding='utf-8').write(src);print('ok106')
