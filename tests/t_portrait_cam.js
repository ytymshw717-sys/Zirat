// v120: portrait battle camera — arena floor must fill the width, hero must be clearly bigger; landscape camera unchanged
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2]||'.';
// landscape reference recorded on v119 (before the portrait change): camera position at 844x390, survive, hero 0, no intro, no input
const LAND_REF={port:{cam:[0,6.3,9.822]},port8:{cam:[0,6.3,9.822]},port10:{cam:[0,6.3,9.822]}};
const BASE_HERO={port:68.4,port8:67.7,port10:67.7};   // v119 portrait hero height in px (canvas 390x~675);
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 let fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};const errs=[];const res={};
 for(const [nm,vp,mp] of [['land',{width:844,height:390},0],['port',{width:390,height:844},0],['port8',{width:390,height:844},8],['land8',{width:844,height:390},8],['port10',{width:390,height:844},10],['land10',{width:844,height:390},10]]){
  const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true});const pg=await c.newPage();
  pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await pg.addInitScript(MP=>{window.__noIntro=true;localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},st:{k:500,c:0,w:0,s:0},ui:{s:[0],m:'survive',mp:MP,d:1}}));},mp);
  await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
  const click=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');if(e)e.click();},a);await pg.waitForTimeout(450);};
  for(const a of ['legal','menu','cat:md','sm:survive','play'])await click(a);
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
  await pg.waitForTimeout(2500);
  const measure=()=>pg.evaluate(()=>{const R=window.G3.r3dbg(),cam=R.cam,A=window.__arena(),p=A.ps0(),V=cam.position.constructor;
   const pr=(x,y,h)=>{const v=new V(x/40-12,h,y/40-6.75);v.project(cam);return [(v.x+1)/2*R.w,(1-v.y)/2*R.h];};
   const W=R.g.W,H=R.g.H;const cs=[pr(0,0,0),pr(W,0,0),pr(0,H,0),pr(W,H,0)];
   const xs=cs.map(q=>q[0]),ys=cs.map(q=>q[1]);const f=pr(p.x,p.y,0),hd=pr(p.x,p.y,1.6);
   const ray=(sx,sy)=>{const v=new V(sx*2-1,1-sy*2,.5).unproject(cam);const o=cam.position,d=v.sub(o);const t=-o.y/d.y;return d.y<0?[(o.x+d.x*t+12)*40,(o.z+d.z*t+6.75)*40]:null;};
   const cc=[[0,0],[1,0],[0,1],[1,1]].map(q=>ray(q[0],q[1])),inside=cc.filter(q=>q&&q[0]>=0&&q[0]<=W&&q[1]>=0&&q[1]<=H).length;
   return {floorCornersInside:inside,cam:[cam.position.x,cam.position.y,cam.position.z].map(v=>+v.toFixed(3)),fov:+cam.fov.toFixed(2),aspect:+cam.aspect.toFixed(3),
    arenaW:(Math.max(...xs)-Math.min(...xs))/R.w,arenaH:(Math.max(...ys)-Math.min(...ys))/R.h,heroH:Math.abs(f[1]-hd[1]),heroFootY:f[1]/R.h,heroX:f[0]/R.w,hx:p.x,hy:p.y,W,H};});
  const m=await measure();res[nm]=m;console.log(nm,JSON.stringify(m));
  await pg.screenshot({path:path.join(OUT,'pcam_'+nm+'.png')});
  if(nm==='port'){const m0=m; // orientation/resize: switch to landscape and back, camera must follow
   await pg.setViewportSize({width:844,height:390});await pg.waitForTimeout(1500);const m2=await measure();
   await pg.setViewportSize({width:390,height:844});await pg.waitForTimeout(1500);const m3=await measure();
   console.log('resize->land',JSON.stringify(m2.cam),'back->port',JSON.stringify(m3.cam));
   ok(m2.aspect>1,'aspect not updated on resize');ok(Math.abs(m3.heroH-m0.heroH)<m0.heroH*.08,'portrait hero size changed after resize roundtrip');}
  await c.close();
 }
 for(const k of ['port','port8','port10']){const P=res[k],L=res[k.replace('port','land')];const T=k;
 ok(P.arenaW>=0.85,T+' portrait arena spans only '+(P.arenaW*100).toFixed(0)+'% of width (need >=85%)');
 ok(P.heroH>=BASE_HERO[T]*1.25,T+' portrait hero height '+P.heroH.toFixed(1)+'px not >=1.25x before ('+BASE_HERO[T]+'px)');
 ok(P.floorCornersInside===4,T+' canvas corners not all on arena floor ('+P.floorCornersInside+'/4: sky/outside visible)');
 ok(P.heroFootY<=0.72&&P.heroFootY>=0.2,T+' hero foot at '+(P.heroFootY*100).toFixed(0)+'% of height (hidden behind controls or off top)');
 if(LAND_REF&&LAND_REF[T])ok(JSON.stringify(L.cam)===JSON.stringify(LAND_REF[T].cam),T+' landscape camera changed: '+JSON.stringify(L.cam)+' vs '+JSON.stringify(LAND_REF[T].cam));}
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();

