const {chromium}=require('playwright');
const OUT='/tmp/claude-0/s/933532899280/scratchpad/';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 for(const [name,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}],['w320',{width:320,height:640}]]){
  const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file:///home/user/zirat/index.html');await pg.waitForTimeout(6000);
  const out={};
  try{
   await pg.evaluate(()=>{const e=document.querySelector('[data-a="sm:survive"]');e&&e.click();});await pg.waitForTimeout(500);
   await pg.evaluate(()=>{const e=document.querySelector('[data-a="play"]');e&&e.click();});
   await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:60000});
   await pg.waitForTimeout(1500);
   out.btn=await pg.evaluate(()=>window.__emState());
   const bb=await pg.$('#zEmB');const box=await bb.boundingBox();out.box=box;
   await pg.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);await pg.waitForTimeout(300);
   out.open=await pg.evaluate(()=>window.__emState());
   await pg.screenshot({path:OUT+'em_'+name+'_tray.png'});
   const t=await pg.$$('#zEmT button');const tb=await t[0].boundingBox();
   await pg.touchscreen.tap(tb.x+tb.width/2,tb.y+tb.height/2);await pg.waitForTimeout(500);
   out.said=await pg.evaluate(()=>window.__emState());
   await pg.screenshot({path:OUT+'em_'+name+'_bubble.png'});
   await pg.waitForTimeout(2600);out.after=await pg.evaluate(()=>window.__emState());
   out.scroll=await pg.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
  }catch(e){out.err=String(e).slice(0,200);}
  out.errs=errs.slice(0,3);console.log(name,JSON.stringify(out));await c.close();
 }
 await b.close();})();
