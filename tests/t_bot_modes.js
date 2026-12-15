const {chromium}=require('playwright');
const MODES=(process.argv[2]||'survive,team,siege,boss,heist,gems,hot,ball,show').split(',');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 for(const m of MODES){
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const pg=await c.newPage();const errs=[];
  pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  pg.on('console',x=>{if(x.type()==='error')errs.push('C:'+x.text().slice(0,150));});
  await pg.goto('file:///home/user/Zirat/index.html');await pg.waitForTimeout(4000);
  for(const a of ['legal','menu','cat:md']){await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(600);}
  await pg.evaluate(m=>{const e=document.querySelector('[data-a="sm:'+m+'"]');e&&e.click();},m);await pg.waitForTimeout(400);
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="play"]');e&&e.click();});
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
  await pg.evaluate(()=>{window.__bot0=function(p){const A=window.__arena();let best=null,bd=1e9;
    for(const e of A.enemies){if(e.dead||e.hp<=0)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd){bd=d;best=e;}}
    if(!best)return {x:0,y:0,a:false,s:false,u:false,g:false};
    const dx=best.x-p.x,dy=best.y-p.y,l=Math.hypot(dx,dy)||1;const k=bd>120?1:(bd<60?-.6:0);
    return {x:dx/l*k,y:dy/l*k,a:true,s:Math.random()<.1,u:Math.random()<.02,g:false};};});
  const out={mode:m};let nan=false,stuckN=0,last=null;
  for(let k=0;k<12;k++){
   const r=await pg.evaluate(()=>{const st=window.__arena().sim(600,1/30);const q=window.__arena();const p=q.ps[0];
     return {st,hp:Math.round(p.hp),x:Math.round(p.x),y:Math.round(p.y),en:q.enemies.length,wave:q.wave,score:q.score,coins:q.coins,bad:[p.x,p.y,p.hp].some(v=>!isFinite(v))||q.enemies.some(e=>!isFinite(e.x)||!isFinite(e.y)),why:JSON.stringify([p.x,p.y,p.hp,q.enemies.filter(e=>!isFinite(e.x)||!isFinite(e.y)).map(e=>Object.keys(e).slice(0,10).join(",")+"|"+e.x+","+e.y)])};});
   if(r.bad)nan=true;out['t'+k]=r;if(r.st!=='play')break;
  }
  await pg.waitForTimeout(1200);
  out.ov=await pg.evaluate(()=>{const o=document.getElementById('ov');return o&&!o.classList.contains('hide')?o.innerText.slice(0,120).replace(/\n/g,' | '):null;});
  out.nan=nan;out.errs=errs.slice(0,4);
  const keys=Object.keys(out).filter(k=>/^t\d/.test(k));const lastk=out[keys[keys.length-1]];
  console.log(m,JSON.stringify({steps:keys.length,last:lastk,why:lastk.why,ov:out.ov,nan,errs:out.errs}));
  await c.close();
 }
 await b.close();
})();
