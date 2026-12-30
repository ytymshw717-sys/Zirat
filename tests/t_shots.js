// v143: hit flash is short and never white-out, every hero's shot has a body/tail/shadow, star pops are cleaned up. node tests/t_shots.js
const {chromium}=require('playwright'),path=require('path');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:640,height:300},hasTouch:true,isMobile:true}),p=await c.newPage(),errs=[];
p.on('pageerror',e=>errs.push(String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(m.text().slice(0,200));});
await p.addInitScript(()=>{window.__noIntro=1;localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},g1:1,st:{g:3},ui:{s:[0],m:'team',mp:0,d:1}}));});
await p.goto('file://'+path.resolve(__dirname,'..','index.html'));await p.waitForTimeout(3000);
for(const a of ['legal','menu','cat:md','sm:team']){await p.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');if(e)e.click();},a);await p.waitForTimeout(300);}
await p.evaluate(()=>{window.__setMap(9);document.querySelector('[data-a="play"]').click();});await p.waitForFunction(()=>window.__arena().state==='play');await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__bot0=()=>({x:0,y:0,a:false,s:false,u:false,g:false});window.__mx=0;const IDS=[0,2,4,5,6,7,8,9,11,13,14,15,16,17,18,19],mk=IDS.map((h,i)=>({h,x:330+(i%4)*90,y:200+(i>>2)*52,s:null}));
 window.__iv=setInterval(()=>{const A=window.__arena(),q=A.ps[0];if(!q)return;q.x=480;q.y=300;q.hp=q.mhp;A.enemies.forEach((e,i)=>{e.x=900;e.y=60+i*100;});A.tb.forEach((t,i)=>{t.x=60;t.y=100+i*300;});if(!window.__noS)mk.forEach(m=>{if(!m.s||A.shots.indexOf(m.s)<0){m.s={vx:400,vy:0,life:1,dmg:0,r:5,boom:0,o:{ch:A.CH[m.h],x:0,y:0}};A.shots.push(m.s);}m.s.x=m.x;m.s.y=m.y;m.s.life=1;});},8);});
await p.waitForTimeout(3500);
const k=await p.evaluate(()=>{const R=G3.r3dbg(),o={};for(const n in R.pools)if(n.indexOf('s2_')===0){const m=R.pools[n].list[0];if(m)o[n.slice(3)]=[!!m.userData.gs,!!m.userData.tr];}return o;});
console.log('     '+JSON.stringify(k));const N=Object.keys(k);ok(N.length>=12,'shot models drawn: '+N.length);ok(N.every(n=>k[n][0]),'every shot has a ground shadow');ok(N.filter(n=>!/bomb|flask|note|wave/.test(n)).every(n=>k[n][1]),'every straight shot has a tail');
// flash: sample brightness of a hit hero every frame
const f=await p.evaluate(()=>new Promise(res=>{const R=G3.r3dbg(),A=window.__arena(),e=A.enemies[0];let en=R.ents.get(e),t0=performance.now(),mx=0,late=0,n=0;e.inv=0;e.flash=.15;
 (function s(){en=R.ents.get(window.__arena().enemies[0])||en;const v=Math.max(...en.v.mats.map(m=>m.emissive?m.emissive.r:0));mx=Math.max(mx,v);n++;if(en.flT>.1&&v>0)late++;if(performance.now()-t0<2500)requestAnimationFrame(s);else res({mx,late,n,end:v});})();}));
console.log('     '+JSON.stringify(f));ok(f.mx>.1&&f.mx<=.5,'hit flash visible but not white ('+f.mx.toFixed(2)+')');ok(!f.late&&f.end===0,'flash is over after a tenth of a second');
await p.evaluate(()=>{window.__noS=1;window.__arena().shots.length=0;});await p.waitForTimeout(3500);ok(await p.evaluate(()=>(G3.r3dbg().HP||[]).length<=12&&G3.r3dbg().pools.hpop!=null),'hit stars are limited');
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);})();
