const {chromium}=require('playwright');
const FILE=process.argv[2], OUT=process.argv[3], LIST=(process.argv[4]||'0,1,2,3,4,5,6,7,8,9,10').split(',').map(Number);
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 for(const i of LIST){
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  try{
   await pg.goto('file://'+FILE);await pg.waitForTimeout(4000);
   const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(700);};
   await clk('legal');await clk('menu');await clk('maps');await clk('mp:'+i);await clk('cat:md');
   await clk('sm:survive');await clk('play');
   await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
   await pg.waitForTimeout(1500);
   await pg.screenshot({path:OUT+'/map'+i+'.png'});
   console.log(i,'ok',errs.join('|'));
  }catch(e){console.log(i,'ERR',String(e).slice(0,150));}
  await c.close();
 }
 await b.close();
})();
