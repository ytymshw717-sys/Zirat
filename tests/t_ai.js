// v120: smarter enemies — attack tokens, flanking, dodging shots, barrel fear
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2]||'.';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.addInitScript(()=>{if(sessionStorage.getItem('seed'))return;sessionStorage.setItem('seed','1');localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},ui:{s:[0],m:'survive',mp:3,d:1}}));});
 await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
 const click=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(450);};
 for(const a of ['legal','menu','cat:md','sm:survive','play'])await click(a);
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
 let fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
 const setup=`const A=window.__arena(),p=A.ps[0];window.__bot0=q=>({x:0,y:0,a:false,s:false,u:false,g:false});p.mhp=p.hp=999999;p.x=480;p.y=270;
  const mk=(t,x,y)=>({t:t,x:x,y:y,r:{grunt:13,fast:10,tank:18}[t],hp:50,maxhp:50,state:'chase',wind:0,cd:0,stun:0,kx:0,ky:0,flash:0,dir:1,walk:0,speed:{grunt:50,fast:90,tank:31}[t]});
  window.__obs().forEach(o=>{});`;
 // 1) tokens
 const r1=await pg.evaluate("(()=>{"+setup+`;window.__aiWave(1);A.enemies.length=0;for(let k=0;k<10;k++){const a=k/10*6.283;A.enemies.push(mk('grunt',480+Math.cos(a)*40,270+Math.sin(a)*40));}
  let mx=0,mh=0,cap=window.__ai().cap,hits=0;const h0=p.hp;for(let f=0;f<240;f++){p.x=480;p.y=270;p.inv=0;A.sim(1,1/30);mx=Math.max(mx,window.__ai().wind);mh=Math.max(mh,window.__ai().hold);}return {mx,cap,hold:mh,dmg:h0-p.hp};})()`);
 console.log('tokens',JSON.stringify(r1));ok(r1.mx<=r1.cap&&r1.mx>=1,'token cap broken');ok(r1.dmg>0,'nobody attacked');ok(r1.hold>=3,'nobody waited');
 await pg.screenshot({path:path.join(OUT,'ai_ring.png')});
 // 2) flanking: 6 grunts start from one spot, measure angle spread when they arrive
 const r2=await pg.evaluate("(()=>{"+setup+`;window.__aiWave(3);A.enemies.length=0;for(let k=0;k<6;k++)A.enemies.push(mk('grunt',880+k*3,270+k*3));
  const ang={};for(let f=0;f<600;f++){p.x=480;p.y=270;p.inv=5;A.sim(1,1/30);A.enemies.forEach((e,i)=>{const d=Math.hypot(e.x-480,e.y-270);if(d<100&&ang[i]==null)ang[i]=Math.atan2(e.y-270,e.x-480);});}
  const v=Object.values(ang);const mn=Math.min(...v),mx=Math.max(...v);return {n:v.length,spread:+(mx-mn).toFixed(2)};})()`);
 console.log('flank',JSON.stringify(r2));ok(r2.n>=4&&r2.spread>0.7,'no flanking spread');
 // 3) dodging: shots fired straight at a fast enemy, wave 10
 const r3=await pg.evaluate("(()=>{"+setup+`;window.__aiWave(10);let dodged=0,tries=0,tankD=0;
  for(const t of ['fast','tank'])for(let k=0;k<30;k++){const Q=window.__arena();Q.enemies.length=0;const e=mk(t,700,270);e.speed=0;Q.enemies.push(e);Q.shots.length=0;
   Q.shots.push({x:560,y:270,vx:420,vy:0,life:1,dmg:.01,r:4,boom:0,o:p});const y0=e.y;for(let f=0;f<10;f++){p.x=200;p.y=100;A.sim(1,1/30);}
   if(Math.abs(e.y-y0)>12){if(t==='fast')dodged++;else tankD++;}if(t==='fast')tries++;}
  return {dodged,tries,tankD};})()`);
 console.log('dodge',JSON.stringify(r3));ok(r3.dodged>=5&&r3.dodged<=27,'fast dodge rate off');ok(r3.tankD===0,'tank dodged');
 // 4) barrel fear
 const r4=await pg.evaluate("(()=>{"+setup+`;const B=window.__obs().filter(o=>o.bar)[0];if(!B)return {skip:1};A.enemies.length=0;const e=mk('grunt',B.x+20,B.y);e.speed=0;A.enemies.push(e);for(let f=0;f<30;f++){p.x=50;p.y=50;A.sim(1,1/30);}return {d:Math.round(Math.hypot(e.x-B.x,e.y-B.y))};})()`);
 console.log('barrel',JSON.stringify(r4));ok(r4.skip||r4.d>=40,'no barrel avoidance');
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
