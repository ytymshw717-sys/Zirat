src=open('index101.html',encoding='utf-8').read()
def rep(a,b):
    global src
    assert src.count(a)==1,(src.count(a),a[:70]); src=src.replace(a,b)
# 1. remove the flat stone ring from the valley floor
rep("b.fillStyle='#8a8f86';b.strokeStyle='#5f6660';b.lineWidth=3;for(i=0;i<12;i++){var a=i/12*6.283,sx=W/2+Math.cos(a)*74,sy=H/2+Math.sin(a)*52;b.beginPath();b.ellipse(sx,sy,13,9,a,0,6.283);b.fill();b.stroke();}\n","")
# 2. pebble decals become tiny soil specks, not fake stones
rep("if(t<.42){x.fillStyle='rgba(60,55,50,'+(.18+rnd()*.18)+')';x.beginPath();x.ellipse(qx,qy+k,(1.6+rnd()*2.6)*k,(1+rnd()*1.6)*k,0,0,6.3);x.fill();x.fillStyle='rgba(255,250,235,.28)';x.beginPath();x.ellipse(qx-.5*k,qy-.6*k,(1+rnd()*1.4)*k,.7*k,0,0,6.3);x.fill();}",
"if(t<.42){x.fillStyle='rgba(70,52,30,'+(.10+rnd()*.10)+')';x.beginPath();x.arc(qx,qy,(.8+rnd()*1.3)*k,0,6.3);x.fill();}")
# 3. real stone: faceted noisy rocks, wet dark base, lit top, moss cap
ROCK=r'''
/* v102: real rocks. noisy faceted lumps (3 shapes), flat shaded */
function r3rocks(){var out=[];for(var v=0;v<3;v++){var g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(var q=0;q<p.count;q++){var x=p.getX(q),y=p.getY(q),z=p.getZ(q),h=Math.sin(x*3.1+v*1.7)*Math.cos(z*2.7+v)+Math.sin(y*4.3+x*2.1+v*2.3)*.6,k=1+.17*h+.06*Math.sin((x+z)*9+v);if(y<-.25)y=-.25+(y+.25)*.35;p.setXYZ(q,x*k*(1+.12*v),y*k,z*k);}g.computeVertexNormals();out.push(g);}return out;}
'''
rep("function obMesh(K,i,wi,LM,BM,T){",ROCK+"function obMesh(K,i,wi,LM,BM,T){")
old_start="else if(K==='stone'){var ico=T.ico||(T.ico=new THREE.IcosahedronGeometry(1,1)),sm=LM('#686b72')"
i0=src.index(old_start)
old_end="Math.sin(a)*.4,0,-Math.cos(a)*.4,false);}}"
i1=src.index(old_end,i0)+len(old_end)
NEW=r'''else if(K==='stone'){var rk=T.rk||(T.rk=r3rocks()),hh=((i*2654435761)>>>0)%3,sm=LM(['#6f7076','#7b766e','#656a72'][hh]),sm2=LM(['#9b9da0','#a39e95','#8f959c'][hh]),dk=LM('#44464b'),mo=LM('#5a8838'),mo2=LM('#79a44a');sm.flatShading=sm2.flatShading=dk.flatShading=true;
  put(rk[hh],dk,r*1.14,r*.5,r*1.04,x,.2,z,0,i*.9,0);
  put(rk[(hh+1)%3],sm,r*1.0,r*.78,r*.92,x,.5,z,0,i*.7,0);
  put(rk[(hh+2)%3],sm2,r*.58,r*.44,r*.52,x-r*.28,.88,z+r*.2,0,i+1,0);
  put(rk[hh],sm,r*.42,r*.32,r*.4,x+r*.7,.2,z+r*.36,0,i*1.3,0);
  put(rk[(hh+1)%3],mo,r*.64,r*.15,r*.56,x+r*.08,1.02,z-r*.12,0,i*.5,0);put(rk[hh],mo2,r*.3,r*.1,r*.28,x+r*.3,1.08,z-r*.2,0,i,0);
  for(var q=0;q<7;q++){var a=q/7*6.283+i;put(T.cone,q%2?mo:mo2,.1,.22+.07*(q%3),.1,x+Math.cos(a)*r*1.05,.1,z+Math.sin(a)*r*.98,Math.sin(a)*.4,0,-Math.cos(a)*.4,false);}}'''
src=src[:i0]+NEW+src[i1:]
# 4. wind: grass leaves sway in the vertex shader
rep("var gm=th._gm,c0=th.gr0||[1,.74,.28]",
"if(!th._gm.userData.wnd){th._gm.userData.wnd=1;th._gm.onBeforeCompile=function(sh){sh.uniforms.uWT=W3;sh.vertexShader='uniform float uWT;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\n float gu=.6+.4*sin(uWT*.33+position.x*.11+position.z*.07); float sw=sin(uWT*2.0+position.x*.8+position.z*.55)+.5*sin(uWT*3.3+position.z*1.3+position.x*.4); float hy=transformed.y*transformed.y; transformed.x+=sw*.05*gu*hy; transformed.z+=cos(uWT*1.7+position.x*.5)*.03*gu*hy;');};}\n   var gm=th._gm,c0=th.gr0||[1,.74,.28]")
rep("function r3hedge(list,Bk,LM,T,th,BM){","var W3={value:0};\nfunction r3hedge(list,Bk,LM,T,th,BM){")
rep("function r3frame(g){","function r3frame(g){W3.value=performance.now()/1000;")
src=src.replace("NETVER='101'","NETVER='102'")
open('index102.html','w',encoding='utf-8').write(src);print('ok')
