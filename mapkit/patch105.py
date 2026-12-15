src=open('index105a.html',encoding='utf-8').read()
def rep(a,b):
    global src
    assert src.count(a)==1,(src.count(a),a[:80]); src=src.replace(a,b)
WIND=r'''var W3={value:0};
/* v105: one wind for everything leafy. mode 'g' = grass blades (sway grows with height squared), 't' = tree crowns / bushes (moves as one body above y0) */
var WGL={g:'float gu=.6+.4*sin(uWT*.33+position.x*.11+position.z*.07); float sw=sin(uWT*2.0+position.x*.8+position.z*.55)+.5*sin(uWT*3.3+position.z*1.3+position.x*.4); float hy=transformed.y*transformed.y; transformed.x+=sw*.05*gu*hy*uAmp; transformed.z+=cos(uWT*1.7+position.x*.5)*.03*gu*hy*uAmp;',
 t:'float gu=.55+.45*sin(uWT*.33+position.x*.11+position.z*.07); float hh=clamp(transformed.y-uY0,0.,2.6)*step(-20.,position.z); float sw=sin(uWT*1.25+position.x*.32+position.z*.2)+.3*sin(uWT*3.4+position.x*1.9+position.z*1.3+transformed.y*2.2); transformed.x+=sw*uAmp*gu*hh; transformed.z+=cos(uWT*1.05+position.x*.28)*uAmp*.6*gu*hh;'};
function r3wind(m,mode,amp,y0){if(m.userData.wnd2)return m;m.userData.wnd2={mode:mode,amp:amp,y0:y0||0};m.onBeforeCompile=function(sh){sh.uniforms.uWT=W3;sh.uniforms.uAmp={value:amp};sh.uniforms.uY0={value:y0||0};sh.vertexShader='uniform float uWT;uniform float uAmp;uniform float uY0;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n '+WGL[mode]);};return m;}
function r3wdepth(T,m){var w=m.userData.wnd2;if(!w)return null;var key='wd_'+w.mode+w.amp+'_'+w.y0,c=T[key];if(c)return c;c=T[key]=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});c.onBeforeCompile=function(sh){sh.uniforms.uWT=W3;sh.uniforms.uAmp={value:w.amp};sh.uniforms.uY0={value:w.y0};sh.vertexShader='uniform float uWT;uniform float uAmp;uniform float uY0;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n '+WGL[w.mode]);};return c;}
function r3isLeaf(col){if(!/^#[0-9a-f]{6}$/i.test(col))return false;var r=parseInt(col.substr(1,2),16),g=parseInt(col.substr(3,2),16),b=parseInt(col.substr(5,2),16);return g>r+12&&g>b+8&&g>70;}
'''
rep("var W3={value:0};\n",WIND)
# grass: reuse the shared helper (and get shadow sway)
i0=src.index("if(!th._gm.userData.wnd){");i1=src.index("var gm=th._gm,c0=",i0)
src=src[:i0]+"r3wind(th._gm,'g',1,0);\n   "+src[i1:]
# merged obstacle meshes: swaying depth material for shadows
rep("var me=new THREE.Mesh(G,e.m);me.castShadow=e.s;me.receiveShadow=true;og.add(me);}",
"var me=new THREE.Mesh(G,e.m);me.castShadow=e.s;me.receiveShadow=true;if(e.m.userData&&e.m.userData.wnd2)me.customDepthMaterial=r3wdepth(T,e.m);og.add(me);}")
# tree materials are shared per map (merges to a few draw calls) and reset with the obstacles
rep("R3.okey=okey;R3.T.blkC=null;","R3.okey=okey;R3.T.blkC=null;R3.T.tm=null;")
TREE=r'''if(K==='tree'){var tm=T.tm||(T.tm={tr:LM('#6b4423'),l:[LM(neon?'#2dd4bf':wi===0?'#14803a':'#15803d'),LM(neon?'#f472b6':wi===0?'#1f9a48':'#1c8f45'),LM(neon?'#2dd4bf':wi===0?'#0e6a30':'#106b36')],lt:LM(neon?'#f472b6':wi===0?'#4fb85c':'#3fae55')});if(!tm.w){tm.w=1;tm.l.concat([tm.lt]).forEach(function(m){m.flatShading=true;r3wind(m,'t',.05,.5);});}
  var rk=T.rk3||(T.rk3=r3rocks(1)),hz=((i*2654435761)>>>0),hr=function(k){return ((hz>>>(k*3))&1023)/1023;},lean=(hr(0)-.5)*.12,sc=.88+hr(1)*.3;
  put(T.cyl,tm.tr,r*.2*sc,1.0*sc,r*.2*sc,x,.5*sc,z,lean,0,lean);put(T.cyl,tm.tr,r*.28*sc,.4*sc,r*.28*sc,x,.18*sc,z);
  var lumps=[[0,1.35,0,.95,0],[.5,1.55,.15,.7,1],[-.48,1.5,-.1,.72,1],[.1,1.95,.1,.68,2],[0,2.25,0,.5,3],[-.2,1.25,.5,.55,2]];
  lumps.forEach(function(q,j){var s=q[3]*r*(.9+hr(j+2)*.25);put(rk[(j+i)%3],tm.l[q[4]===3?0:q[4]],s*1.05,s*.82,s,x+q[0]*r+lean*q[1]*r,q[1]*sc,z+q[2]*r,0,hr(j+8)*6,0);});
  put(rk[i%3],tm.lt,r*.5,r*.26,r*.46,x+lean*2.2*r,2.12*sc,z,0,hr(9)*6,0);}'''
i0=src.index("if(K==='tree'){put(T.cyl,trunk,");i1=src.index("}",src.index("put(T.sph,leaf2,r*.7,r*.65,r*.7,x+r*.35,2.05,z-r*.2);",i0))+1
src=src[:i0]+TREE+src[i1:]
# backdrop foliage sways too (kit part() flush with colour boxes)
rep("var mo={color:b.col};if(b.op){mo.transparent=true;mo.opacity=b.op;mo.depthWrite=false;}var m=b.basic?new THREE.MeshBasicMaterial(mo):new THREE.MeshLambertMaterial(mo);own.m.push(m);var me=new THREE.Mesh(G,m);me.castShadow=!!b.shadow;",
"var mo={color:b.col};if(b.op){mo.transparent=true;mo.opacity=b.op;mo.depthWrite=false;}var m=b.basic?new THREE.MeshBasicMaterial(mo):new THREE.MeshLambertMaterial(mo);if(!b.basic&&r3isLeaf(b.col))r3wind(m,'t',.05,1.2);own.m.push(m);var me=new THREE.Mesh(G,m);if(m.userData.wnd2&&b.shadow)me.customDepthMaterial=r3wdepth(T,m);me.castShadow=!!b.shadow;")
# tall grass outline: break the rectangle, vary heights
rep("var back=1-r/(rn-1||1),hh=1.0+back*.45+(((cI*7+r*3)%5)/5)*.25,","var edge=(cI===0||cI===cn-1||r===0||r===rn-1);if(edge&&((cI*13+r*7+bi*3)%4===0))continue;var back=1-r/(rn-1||1),hh=(1.0+back*.45+(((cI*7+r*3)%5)/5)*.4)*(edge?.82:1),")
rep("function r3decor(g,Bk,LM,T,rp){","function r3decor(g,Bk,LM,T,rp,wi,BM){")
rep(" grp.updateMatrixWorld(true);\n grp.traverse(function(q){if(!q.isMesh)return;var k=q.material.uuid;var e=Bk[k]||(Bk[k]={m:q.material,s:false,l:[]});var gg=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();gg.applyMatrix4(q.matrixWorld);e.l.push(gg);});\n}\nfunction obMesh(",
 " var tn=({0:24,5:14,7:26,8:16})[wi]||0;if(tn){var sd2=4141;function r5(){sd2=(sd2*16807)%2147483647;return sd2/2147483647;}for(var ti=0;ti<tn;ti++){var side=ti%4,tpx,tpy;if(side===0){tpx=-20-r5()*50;tpy=r5()*540;}else if(side===1){tpx=980+r5()*50;tpy=r5()*540;}else if(side===2){tpx=r5()*960;tpy=-20-r5()*60;}else{tpx=r5()*960;tpy=560+r5()*40;}var tg=obMesh('tree',600+ti,wi,LM,BM,T);tg.position.set(r3x(tpx),0,r3z(tpy));tg.scale.setScalar(1.15+r5()*.55);tg.rotation.y=r5()*6;grp.add(tg);}}\n grp.updateMatrixWorld(true);\n grp.traverse(function(q){if(!q.isMesh)return;var k=q.material.uuid;var e=Bk[k]||(Bk[k]={m:q.material,s:false,l:[]});var gg=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();gg.applyMatrix4(q.matrixWorld);e.l.push(gg);});\n}\nfunction obMesh(")
rep("r3decor(g,Bk,LM,T,RP[wi]);","r3decor(g,Bk,LM,T,RP[wi],wi,BM);")
src=src.replace("NETVER='105'","NETVER='105'")
open('index105.html','w',encoding='utf-8').write(src);print('ok105')
