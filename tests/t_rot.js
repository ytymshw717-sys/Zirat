const {chromium}=require('playwright');
const OUT='/tmp/claude-0/s/933532899280/scratchpad/';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 for(const [name,vp] of [['port',{width:390,height:844}],['land',{width:844,height:390}]]){
  const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file:///home/user/zirat/index.html');await pg.waitForTimeout(5000);
  const st=()=>pg.evaluate(()=>{const q=document.getElementById('rot');return q?getComputedStyle(q).display+'/'+getComputedStyle(q).opacity:'removed';});
  const out={};
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="menu"]');e&&e.click();});await pg.waitForTimeout(1200);
  out.menu=await st();
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="play"]');e&&e.click();});
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:60000});
  await pg.waitForTimeout(1000);out.t1=await st();
  await pg.screenshot({path:OUT+'rot_'+name+'_early.png'});
  await pg.waitForTimeout(5000);out.t6=await st();
  await pg.screenshot({path:OUT+'rot_'+name+'_late.png'});
  out.errs=errs.slice(0,3);console.log(name,JSON.stringify(out));await c.close();
 }
 await b.close();})();
