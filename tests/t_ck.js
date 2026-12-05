const {chromium}=require('playwright');
const OUT='/tmp/claude-0/s/933532899280/scratchpad/';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 for(const [name,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}]]){
  const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file:///home/user/zirat/index.html');await pg.waitForTimeout(5000);
  const vis=()=>pg.evaluate(()=>{const n=document.getElementById('ckN');return n?getComputedStyle(n).display:'none-missing';});
  const out={};
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="menu"]');e&&e.click();});await pg.waitForTimeout(1500);
  out.menu=await vis();
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="play"]');e&&e.click();});
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:60000});
  await pg.waitForTimeout(1200);
  out.play=await vis();
  await pg.screenshot({path:OUT+'ck_'+name+'_play.png'});
  await pg.evaluate(()=>{window.__arena().sim(900,1/30);});await pg.waitForTimeout(1200);
  out.end=await pg.evaluate(()=>window.__arena().state);
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="menu"]');e&&e.click();});await pg.waitForTimeout(1200);
  out.back=await vis();
  out.errs=errs.slice(0,3);console.log(name,JSON.stringify(out));await c.close();
 }
 await b.close();})();
