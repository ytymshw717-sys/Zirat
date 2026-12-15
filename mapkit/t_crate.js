// breaks every crate on a map, asserts: crates exist, drops appear, no errors, other geometry not rebuilt (calls/triangles drop only by the crates)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const m of process.argv.slice(3).map(Number)){
const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));pg.on('console',x=>{if(x.type()==='error')errs.push(x.text().slice(0,160));});
await pg.goto('file://'+process.argv[2]);await pg.waitForTimeout(3500);
const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(600);};
await clk('legal');await clk('menu');await clk('maps');await clk('mp:'+m);await clk('cat:md');await clk('sm:survive');await clk('play');
await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});await pg.waitForTimeout(2000);
const r=await pg.evaluate(async()=>{const a=window.__arena();const crates=a.obs.filter(o=>o.br);const out={n:crates.length,t0:window.__camDbg().tri};
 const p=a.ps[0];p.hp=p.mhp=1e9;a.enemies.length=0;const dr0=window.__arena().drops.length;
 // shoot each crate: place a hero shot on it
 for(const o of crates){const a2=window.__arena();a2.shots.push({x:o.x,y:o.y,px:o.x-4,py:o.y,vx:300,vy:0,r:6,life:1,dmg:99,o:a2.ps[0],pierce:0});a2.sim(2,1/30);}
 await new Promise(r=>setTimeout(r,800));const a3=window.__arena();out.left=a3.obs.filter(o=>o.br).length;out.drops=a3.drops.length-dr0;out.t1=window.__camDbg().tri;return out;});
console.log('map',m,JSON.stringify(r),'errs',JSON.stringify(errs.slice(0,2)));await c.close();}
await b.close();})();
