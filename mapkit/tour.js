const {chromium}=require('playwright');
const FILE=process.argv[2], OUT=process.argv[3], WI=+process.argv[4], MODE=process.argv[5]||'survive';
const SPOTS=(process.argv[6]||'200,150;760,150;480,270;200,400;760,400').split(';').map(s=>s.split(',').map(Number));
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.goto('file://'+FILE);await pg.waitForTimeout(4000);
 const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(700);};
 await clk('legal');await clk('menu');await clk('maps');await clk('mp:'+WI);await clk('cat:md');await clk('sm:'+MODE);await clk('play');
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
 await pg.waitForTimeout(1200);
 let k=0;
 for(const [x,y] of SPOTS){
  await pg.evaluate(([x,y])=>{const a=window.__arena();a.ps[0].x=x;a.ps[0].y=y;a.enemies.length=0;},[x,y]);
  await pg.waitForTimeout(900);
  await pg.screenshot({path:OUT+'/tour'+WI+'_'+(k++)+'.png'});
 }
 console.log('errors:',errs.join(' | ')||'none');
 await b.close();
})();
