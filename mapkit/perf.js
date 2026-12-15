const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const [f,m] of [[process.argv[2],+(process.env.M||0)],[process.argv[3],+(process.env.M||0)]]){
const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();
await pg.goto('file://'+f);await pg.waitForTimeout(3500);
const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(500);};
await clk('legal');await clk('menu');await clk('maps');await clk('mp:'+m);await clk('cat:md');await clk('sm:survive');await clk('play');
await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});await pg.waitForTimeout(2500);
const t0=Date.now();const info=await pg.evaluate(()=>window.__camDbg());console.log(f.split('/').pop(),JSON.stringify({calls:info.calls,tri:info.tri,geo:info.geo}));await c.close();}
await b.close();})();
