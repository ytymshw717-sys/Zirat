// plays map A, returns to the menu through a reload-less path if possible, then map B in the SAME page and reports wall colour
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await pg.goto('file://'+process.argv[2]);await pg.waitForTimeout(3500);
const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(700);};
await clk('legal');
for(const m of [0,3]){await clk('menu');await clk('maps');await clk('mp:'+m);await clk('cat:md');await clk('sm:survive');await clk('play');
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});await pg.waitForTimeout(2500);
 await pg.screenshot({path:process.argv[3]+'_m'+m+'.png'});
 await pg.evaluate(()=>{const e=document.querySelector('[data-a="menu"],[data-a="home"],[data-a="quit"]');e&&e.click();});await pg.waitForTimeout(1500);
 await pg.evaluate(()=>{const a=window.__arena();a.ps[0].hp=0;});await pg.waitForTimeout(800);
 for(const t of ['home','menu','back']){await clk(t);}
}
console.log('errs',JSON.stringify(errs));await b.close();})();
