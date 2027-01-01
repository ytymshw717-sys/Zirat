// v153: smooth motion. Every hero with the new body plays start / turn / shots / shots while running / aiming / hit / knock-out at 60 fps:
// no knee, elbow, hand or hip may jump in one frame; a held weapon stays above the ground; the camera follows the frame clock; a hit never makes the run stumble. node tests/t_smooth.js   (HB=0,1 = only these)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),os=require('os');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;};
const HS=(process.env.HB||'0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19').split(',').map(Number),SRC=process.env.SRC||path.resolve(__dirname,'..','index.html');
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'zsm-')),'i.html');fs.writeFileSync(tmp,fs.readFileSync(SRC,'utf8').replace('r3dbg:function(){return R3;}','r3dbg:function(){return R3;},_h:r3hero,_p:r3pose').replace('if(HSTOP>0){','if(window.__hs){HSTOP=window.__hs;window.__hs=0;}if(HSTOP>0){'));
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const open=async clock=>{const p=await b.newPage({viewport:{width:480,height:270}});p.errs=[];p.on('pageerror',e=>p.errs.push(String(e.stack).slice(0,300)));
 await p.addInitScript(clock=>{window.__noIntro=1;localStorage.setItem('heroes_arena_save',JSON.stringify({best:9,gold:100,owned:[...Array(20).keys()],lv:{},stars:{},tr:{},cl:{},dm:30,sk:{},so:{},ui:{s:[0],m:'survive',mp:0,d:1}}));
  if(clock){const C=window.__C={t:0,q:[],late:0,on:false},real=requestAnimationFrame.bind(window),pn=performance.now.bind(performance);window.requestAnimationFrame=f=>C.on?C.q.push(f):real(f);performance.now=()=>C.on?C.t+C.late:pn();}},clock);
 await p.goto('file://'+tmp);await p.waitForTimeout(2500);for(const a of ['legal','menu','cat:md','sm:survive','play']){await p.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await p.waitForTimeout(350);}
 await p.waitForFunction(()=>window.__arena().state==='play'&&G3.r3dbg()&&G3.r3dbg().sc,null,{timeout:60000});return p;};
const p=await open(false);await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});
for(const h of HS){const r=await p.evaluate(h=>{let sd=77+h*131;Math.random=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;};
 const ch=Object.assign({},__arena().CH[h]);ch.idx=h;ch.skn=0;const pl={x:300,y:200,r:14,ch,fx:0,fy:1,dir:1,walk:0,hp:100,mhp:100,i:9,atk:0,shN:0,sup:0,flash:0,supT:0,aimT:0},sc=new THREE.Scene(),e=G3._h({t:h},ch);sc.add(e.g);const v=e.v,R=v.nr,V=new THREE.Vector3();
 const J={hips:v.body,elbowL:v.fore[0],elbowR:v.fore[1],handL:R.hnd[0],handR:R.hnd[1],kneeL:v.knee[0],kneeR:v.knee[1]},H={},W={knee:[0],hand:[0],hips:[0]};let T=50,vel=[0,0],an=1.5708,want=an,nan=0,low=9,lw='';
 /* phases: name, frames, run direction or null, frames between shots (0 none), aiming */
 const PH=[['wait',60,null,0],['run',90,0,0],['turn',50,1.57,0],['back',60,-1.57,0],['stop',40,null,0],['shoot',100,null,48],['quick',90,null,15],['run+shoot',120,.8,36],['aim',80,0,0,1],['hit',45,null,0],['ko',70,null,0]];
 for(const [n,len,dir,ev,aim] of PH)for(let k=0;k<len;k++){const d=dir==null?[0,0]:[Math.sin(dir),Math.cos(dir)];if(dir!=null&&!aim)want=dir;/* the stick turns fast, never in one frame */let df=Math.atan2(Math.sin(want-an),Math.cos(want-an));an+=Math.max(-.2,Math.min(.2,df));
  for(const i of [0,1])vel[i]+=(d[i]-vel[i])*(1-Math.exp(-14/60));pl.x+=vel[0]*ch.sp/60;pl.y+=vel[1]*ch.sp/60;if(dir!=null)pl.walk+=.16;pl.fx=Math.sin(an);pl.fy=Math.cos(an);pl.aimT=aim?.2:Math.max(0,pl.aimT-1/60);
  if(ev&&k%ev===4){pl.atk=.15;pl.shN++;}else pl.atk=Math.max(0,pl.atk-1/60);if(n==='hit'&&k===2)pl.flash=.12;pl.flash=Math.max(0,pl.flash-1/60);if(n==='ko')pl.hp=0;T+=1/60;G3._p(e,pl,T,false);e.g.updateMatrixWorld(true);const s=v.g.scale.y,g=e.g.position;
  for(const j in J){J[j].getWorldPosition(V);if(!isFinite(V.x))nan++;const q=[(V.x-g.x)/s*50,V.y/s*50,(V.z-g.z)/s*50],o=H[j]||(H[j]=[]);o.push(q);if(o.length>3)o.shift();if(o.length<3||n==='wait'&&k<5)continue;const x=Math.hypot(...[0,1,2].map(i=>o[2][i]-2*o[1][i]+o[0][i])),K=/knee/.test(j)?'knee':j==='hips'?'hips':'hand';if(x>W[K][0])W[K]=[x,n+'+'+k+' '+j];}
  if(R.tp&&n!=='ko')for(const i of [0,1])if(R.tp[i])for(const t of R.tp[i]){const y=R.hnd[i].localToWorld(V.copy(t)).y/s*50;if(y<low){low=y;lw=n+'+'+k;}}}
 return {n:ch.n,nan,W,low,lw};},h);
 const f=x=>x[0].toFixed(1)+' ('+x[1]+')';ok(!r.nan&&r.W.knee[0]<18&&r.W.hand[0]<21.5&&r.W.hips[0]<9,h+' '+r.n+': biggest one-frame jump knee '+f(r.W.knee)+' · arm '+f(r.W.hand)+' · hips '+f(r.W.hips));if(r.low<9)ok(r.low>-3,h+' weapon lowest point '+r.low.toFixed(1)+' cm '+r.lw);}
ok(!p.errs.length,'no errors '+p.errs.join('|'));await p.close();
if(!process.env.HB){const q=await open(true);await q.waitForTimeout(4500);
 for(const mode of ['uneven work','hits']){const r=await q.evaluate(async mode=>{const C=__C;if(!C.on){C.t=performance.now();C.on=true;await new Promise(r=>setTimeout(r,150));}let s=7;const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;},pl=__arena().ps[0],o=[];pl.x=130;pl.y=210;const key=t=>document.dispatchEvent(new KeyboardEvent(t,{key:'d',code:'KeyD',bubbles:true}));key('keydown');
  for(let i=0;i<120;i++){(__arena().enemies||[]).forEach(e=>{e.x=30;e.y=30;e.cd=9;});pl.hp=pl.mhp||100;if(mode==='hits'&&i>50&&i%30===0)window.__hs=.06;C.t+=16.7;C.late=1+rnd()*9;for(const f of C.q.splice(0))f(C.t);const D=G3.r3dbg(),e=D.ents.get(pl);if(i>50)o.push([D.tx,e.vx]);}key('keyup');
  const d=o.slice(1).map((x,i)=>(x[0]-o[i][0])/.0167),m=d.reduce((a,x)=>a+x,0)/d.length;return {cam:Math.sqrt(d.reduce((a,x)=>a+(x-m)*(x-m),0)/d.length),min:Math.min(...o.map(x=>x[1])),max:Math.max(...o.map(x=>x[1]))};},mode);
  if(mode==='hits')ok(r.max>2&&r.min>r.max*.93,'a hit does not break the run: slowest measured '+r.min.toFixed(2)+' of '+r.max.toFixed(2));else ok(r.cam<.25,'camera even when frames take uneven work: spread '+r.cam.toFixed(3));}
 ok(!q.errs.length,'no errors in the match '+q.errs.join('|'));}
console.log(bad?bad+' FAILED':'ALL OK');await b.close();process.exit(bad?1:0);})();
