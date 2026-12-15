const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const errs=[];const res=[];
 for(let i=0;i<20;i++){
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();
  pg.on('pageerror',e=>errs.push(i+':'+String(e).slice(0,200)));
  await pg.addInitScript(i=>{localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},ui:{s:[i],m:'survive',mp:0,d:1}}));},i);
  await pg.goto('file:///home/user/Zirat/index.html');await pg.waitForTimeout(3500);
  for(const a of ['legal','menu','cat:md','sm:survive','play']){await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(400);}
  try{await pg.waitForFunction(()=>window.__arena().state==='play',null,{timeout:30000});}catch(e){res.push(i+' noplay');await c.close();continue;}
  const r=await pg.evaluate(()=>{window.__bot0=function(p){const A=window.__arena();let best=null,bd=1e9;for(const e of A.enemies){if(e.hp<=0)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd){bd=d;best=e;}}if(!best)return {x:0,y:0,a:false,s:false,u:false,g:false};const dx=best.x-p.x,dy=best.y-p.y,l=Math.hypot(dx,dy)||1;const k=bd>110?1:(bd<50?-.6:0);return {x:dx/l*k,y:dy/l*k,a:true,s:Math.random()<.15,u:Math.random()<.05,g:Math.random()<.05};};
   const A=window.__arena();const ch=A.ps[0].ch;let bad=0,st;
   for(let k=0;k<1500;k++){st=window.__arena().sim(1,1/30);const q=window.__arena();const p=q.ps[0];if(![p.x,p.y,p.hp].every(isFinite)||q.enemies.some(e=>!isFinite(e.x)||!isFinite(e.y))||q.shots.some(s=>!isFinite(s.x)||!isFinite(s.y))||q.parts.some(s=>!isFinite(s.x)))bad++;if(st!=='play')break;}
   const q=window.__arena();return {nm:ch.nk,sup:ch.sup,gad:ch.gad,bad,st,score:q.score,wave:q.wave};});
  res.push(i+' '+JSON.stringify(r));await c.close();
 }
 console.log(res.join('\n'));console.log('errs',JSON.stringify(errs.slice(0,8)));await b.close();
})();
