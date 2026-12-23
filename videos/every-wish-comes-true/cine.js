import * as T from 'three';import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const Q=(fs,u)=>{const m=new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false});const q=new FullScreenQuad(m);q.u=u;return q},U=x=>({value:x});
export function makeCine(r,s,cam,W,H){const RT=(w,h,o={})=>new T.WebGLRenderTarget(Math.round(w),Math.round(h),{type:T.HalfFloatType,...o});
 const A=RT(W,H,{samples:4,depthTexture:new T.DepthTexture(W,H,T.FloatType)}),h=[RT(W/2,H/2),RT(W/2,H/2),RT(W/2,H/2)],b4=[RT(W/4,H/4),RT(W/4,H/4)],b16=[RT(W/16,H/16),RT(W/16,H/16)];
 const Z='uniform sampler2D tD;uniform float n,f;float vz(vec2 p){float d=texture2D(tD,p).x;return n*f/(f-d*(f-n));}';
 const cz=()=>({tD:U(A.depthTexture),n:U(.1),f:U(300)});
 const ao=Q(Z+`uniform vec2 px,pr;uniform float R,t;vec3 P(vec2 p){float z=vz(p);return vec3((p*2.-1.)*pr*z,-z);}
 void main(){vec3 p=P(v);if(-p.z>120.){gl_FragColor=vec4(1.);return;}vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,d=p-P(v-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 N=normalize(cross(dx,dy));float o=0.,sr=clamp(R/(-p.z)/pr.y*.5,.004,.12);float an=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)*6.283;
 for(int i=0;i<14;i++){float k=(float(i)+.5)/14.;float th=an+float(i)*2.39996;vec2 q=v+vec2(cos(th)*pr.y/pr.x,sin(th))*sr*sqrt(k);vec3 w=P(q)-p;float l=length(w);o+=max(0.,dot(N,w)/(l+1e-4)-.12)*smoothstep(R*1.6,0.,l);}gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.6,0.,1.)),1.);}`,{...cz(),px:U(new T.Vector2(2/W,2/H)),pr:U(new T.Vector2),R:U(.55)});
 const aob=Q('uniform sampler2D a;uniform vec2 px;void main(){float s=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=texture2D(a,v+vec2(float(i),float(j))*px).r;gl_FragColor=vec4(vec3(s/25.),1.);}',{a:U(h[0].texture),px:U(new T.Vector2(2/W,2/H))});
 const COC='uniform float fo,ap,mx;float coc(vec2 p){return clamp(ap*(1./fo-1./vz(p)),-mx,mx);}';
 const dof=Q(Z+COC+`uniform sampler2D c;uniform vec2 px;void main(){float a0=abs(coc(v));vec3 s=min(texture2D(c,v).rgb,vec3(12.));float w=1.;float c0=coc(v);
 for(int i=0;i<44;i++){float r=mx*sqrt((float(i)+.5)/44.),th=float(i)*2.39996;vec2 q=v+vec2(cos(th),sin(th))*r*px;float k=coc(q),sa=abs(k);if(k>c0)sa=min(sa,a0);float g=smoothstep(r-2.,r+1.,sa);s+=min(texture2D(c,q).rgb,vec3(12.))*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`,{...cz(),c:U(A.texture),px:U(new T.Vector2(1/W,1/H)),fo:U(6),ap:U(40),mx:U(18)});
 const br=Q('uniform sampler2D c;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.);vec3 q=min(texture2D(c,v+o*px).rgb,vec3(14.));float l=max(q.r,max(q.g,q.b));s+=q*smoothstep(.75,2.,l);}gl_FragColor=vec4(s/4.,1.);}',{c:U(h[2].texture),px:U(new T.Vector2(1/W,1/H).multiplyScalar(1.5))});
 const bl=Q('uniform sampler2D c;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/34.);s+=texture2D(c,v+d*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}',{c:U(null),d:U(new T.Vector2)});
 const fin=Q(Z+COC+`uniform sampler2D c,d,a,b1,b2;uniform float t,ex,vig,sat,sep,peep,aoA,bm,flick,asp;uniform vec3 sh,hi;
 float N(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+t*91.7)*43758.5453);}
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 vec3 S(vec2 p){float k=abs(coc(p));vec3 q=mix(texture2D(c,p).rgb,texture2D(d,p).rgb,smoothstep(.8,3.,k));return q*mix(1.,texture2D(a,p).r,aoA*(1.-smoothstep(4.,14.,k)*.5));}
 void main(){vec2 p=v;float m=1.;vec2 e=(v-.5)*vec2(1.,asp);e.y-=.09*asp*0.+.12;if(peep>.5){float l=length(e)/.47;m=1.-smoothstep(.95,1.02,l);float k=l<1.?mix(.55,1.35,l*l):1.;vec2 g=e*k;g.y+=.12;p=.5+g/vec2(1.,asp);}
 vec2 q=(p-.5);vec2 ca=q*dot(q,q)*(peep>.5?.03:.006);vec3 x=vec3(S(p+ca).r,S(p).g,S(p-ca).b);x+=texture2D(b1,p).rgb*.5*bm+texture2D(b2,p).rgb*.65*bm;x*=ex*flick;
 float L=dot(x,vec3(.2126,.7152,.0722));x=max(mix(vec3(L),x,sat),vec3(0.));x*=mix(sh,hi,smoothstep(.02,.55,L));x=mix(x,vec3(L)*vec3(1.12,.92,.68),sep);
 float vg=1.-vig*smoothstep(.3,.95,length((v-.5)*vec2(1.15,1.25)));x*=vg;if(peep>.5){float l=length(e)/.47;x*=m*(1.-.55*smoothstep(.6,1.,l));x+=vec3(.05,.035,.02)*(smoothstep(1.0,1.03,l)-smoothstep(1.03,1.16,l))*(1.+.8*e.y/.47);}
 x=aces(x);x=mix(x*12.92,1.055*pow(max(x,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,x));x+=(N(gl_FragCoord.xy)-.5)*.045*(1.-.5*L);gl_FragColor=vec4(x,1.);}`,
 {...cz(),c:U(A.texture),d:U(h[2].texture),a:U(h[1].texture),b1:U(b4[0].texture),b2:U(b16[0].texture),fo:U(6),ap:U(40),mx:U(18),t:U(0),ex:U(1),vig:U(.6),sat:U(1),sep:U(0),peep:U(0),aoA:U(.9),bm:U(1),flick:U(1),asp:U(H/W),sh:U(new T.Vector3(.82,.98,1.18)),hi:U(new T.Vector3(1.08,1,.9))});
 const go=(q,rt)=>{r.setRenderTarget(rt);q.render(r)},blur=(p,w,hh)=>{for(let i=0;i<2;i++){bl.u.c.value=p[i].texture;bl.u.d.value.set(i?0:1/w,i?1/hh:0);go(bl,p[1-i])}};
 return{fin,render(o){for(const q of[ao,dof,fin])q.u.n.value=cam.near,q.u.f.value=cam.far;const th=Math.tan(cam.fov*Math.PI/360);ao.u.pr.value.set(th*cam.aspect,th);for(const q of[dof,fin]){q.u.fo.value=o.fo;q.u.ap.value=o.ap;q.u.mx.value=o.mx||20}
  r.setRenderTarget(A);r.clear();r.render(o.s||s,cam);go(ao,h[0]);go(aob,h[1]);go(dof,h[2]);go(br,b4[0]);blur(b4,W/4,H/4);bl.u.c.value=b4[0].texture;bl.u.d.value.set(0,0);go(bl,b16[0]);blur(b16,W/16,H/16);
  for(const k of['t','ex','vig','sat','sep','peep','bm','flick'])fin.u[k].value=o[k];fin.u.sh.value.set(...o.sh);fin.u.hi.value.set(...o.hi);r.setRenderTarget(null);fin.render(r)}}}
