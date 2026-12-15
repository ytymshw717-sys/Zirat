const {chromium}=require('playwright');
const [,,FILE,OUT,...maps]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const m of maps){const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];pg.on('console',m=>{if(m.type()==='error'||/THREE|shader/i.test(m.text()))errs.push(m.text().slice(0,200));});pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await pg.addInitScript((process.env.RE?'window.__REAL=0;':'')+'window.__LOOK="A"');await pg.goto('file://'+FILE);await pg.waitForTimeout(4000);
const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(600);};
await clk('legal');await clk('menu');await clk('maps');await clk('mp:'+m);await clk('cat:md');await clk('sm:survive');await clk('play');
await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});await pg.waitForTimeout(2500);
await pg.screenshot({path:OUT+'_m'+m+'.png'});console.log(m,errs.join('|')||'ok');await c.close();}
await b.close();})();
