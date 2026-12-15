const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const m of process.argv.slice(4)){const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));pg.on('console',x=>{if(x.type()==='error')errs.push(x.text().slice(0,160));});
await pg.goto('file://'+process.argv[2]);await pg.waitForTimeout(3500);
const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(600);};
await clk('legal');await clk('menu');await clk('maps');await clk('mp:'+m);await clk('cat:md');await clk('sm:survive');await clk('play');
await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
await pg.evaluate(()=>{const a=window.__arena(),p=a.ps[0];const o=a.obs.find(q=>q.br);p.x=o.x-40;p.y=o.y+55;p.hp=p.mhp=1e9;a.enemies.length=0;});await pg.waitForTimeout(3500);
await pg.screenshot({path:process.argv[3]+'_m'+m+'.png'});console.log(m,JSON.stringify(errs.slice(0,2)));await c.close();}
await b.close();})();
