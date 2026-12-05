const {chromium}=require('playwright');
const OUT='/tmp/claude-0/s/933532899280/scratchpad/';
const FILE=process.argv[2]||'/home/user/zirat/index.html';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 for(const [name,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}],['w320',{width:320,height:640}]]){
  const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+FILE);await pg.waitForTimeout(5000);
  const click=a=>pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');if(e){e.click();return true;}return false;},a);
  await pg.evaluate(()=>{const e=document.querySelector('[data-ck="ok"]');e&&e.click();});
  await click('legal');await pg.waitForTimeout(500);await click('menu');await pg.waitForTimeout(1000);
  const out={};
  await click('tr');await pg.waitForTimeout(1000);
  out.rows=await pg.evaluate(()=>document.querySelectorAll('.trR').length);
  await pg.screenshot({path:OUT+'tr_'+name+'_0.png'});
  out.scroll=await pg.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
  // 30 trophies: 5,12,25 claimable (rewards), next at 40
  await pg.evaluate(()=>{const a=window.__arena();a.sv.tr={x:30};});
  await click('menu');await pg.waitForTimeout(800);await click('tr');await pg.waitForTimeout(1000);
  out.cl=await pg.evaluate(()=>document.querySelectorAll('.trR.cl').length);out.nx=await pg.evaluate(()=>document.querySelectorAll('.trR.nx').length);
  await pg.screenshot({path:OUT+'tr_'+name+'_30.png'});
  // claim first
  const got=await click('tc:0');await pg.waitForTimeout(1200);
  out.afterClaim=await pg.evaluate(()=>document.querySelectorAll('.trR.gt').length);
  out.errs=errs.slice(0,3);console.log(name,JSON.stringify(out));await c.close();
 }
 await b.close();})();
