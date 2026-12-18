// v114: crates react to hits and break into planks on every map. Usage: node tests/t_crates.js [index.html] [outdir]
const {chromium}=require('playwright');
const FILE=process.argv[2]||'/home/user/Zirat/index.html',OUT=process.argv[3]||'/tmp/';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto('file://'+FILE);await pg.waitForTimeout(4500);
 let fail=0;
 for(let mp=0;mp<11;mp++){
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="menu"]');e&&e.click();});await pg.waitForTimeout(600);
  await pg.evaluate(m=>window.__setMap(m),mp);
  await pg.waitForSelector('[data-a="play"]',{state:'attached',timeout:60000});await pg.evaluate(()=>document.querySelector('[data-a="play"]').click());
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:90000});await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const a=window.__arena();a.enemies.forEach(e=>{e.stun=99;e.speed=0});const cr=a.obs.filter(o=>o.br);const n0=cr.length,e0=(window.__cr.ce()||[]).length;
   if(!cr.length)return{n0,e0};const o=cr[0];window.__hit(o,1,{x:1,y:.2});await new Promise(r=>setTimeout(r,120));const rot=Math.abs(window.__cr.ce().find(e=>e.b===o).g.rotation.x)+Math.abs(window.__cr.ce().find(e=>e.b===o).g.rotation.z);
   window.__hit(o,1,{x:1,y:.2});window.__hit(o,1,{x:1,y:.2});await new Promise(r=>setTimeout(r,300));const st=window.__cr.ce().find(e=>e.b===o).st;window.__hit(o,9,{x:1,y:.2});await new Promise(r=>setTimeout(r,500));
   return{n0,e0,rot:+rot.toFixed(3),st,e1:window.__cr.ce().length,dbr:window.__cr.db().L.length,info:window.__cr.db()&&1};});
  const ok=r.n0===0||(r.e0===r.n0&&r.e1===r.n0-1&&r.dbr>3&&r.st>=1);
  if(!ok)fail++;console.log('map',mp,JSON.stringify(r),ok?'OK':'FAIL');
  await pg.screenshot({path:OUT+'crate_map'+mp+'.png'});
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="pause"],#pause');});await pg.evaluate(()=>{try{window.__arena().state='over'}catch(e){}});
  await pg.reload();await pg.waitForTimeout(4000);
 }
 console.log(fail?'FAIL':'PASS','errs',JSON.stringify(errs.slice(0,5)));process.exitCode=fail?1:0;await b.close();})();
