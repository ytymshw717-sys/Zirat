// v114: shake really plays (sampled every frame), rematch keeps crates consistent, draw-call cost. Usage: node tests/t_crates2.js index.html
const {chromium}=require('playwright');
const FILE=process.argv[2]||require('path').resolve(__dirname,'..','index.html');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto('file://'+FILE);await pg.waitForTimeout(4500);
 const start=async()=>{await pg.evaluate(()=>{const e=document.querySelector('[data-a="menu"]');e&&e.click();});await pg.waitForTimeout(600);await pg.evaluate(()=>window.__setMap(0));
  await pg.waitForSelector('[data-a="play"]',{state:'attached'});await pg.evaluate(()=>document.querySelector('[data-a="play"]').click());
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:90000});await pg.waitForTimeout(1500);
  await pg.evaluate(()=>{window.__arena().enemies.forEach(e=>{e.stun=99;e.speed=0});});};
 await start();let fail=0;
 // 1. shake sampled per animation frame
 const sh=await pg.evaluate(()=>new Promise(res=>{const a=window.__arena();const o=a.obs.find(o=>o.br);const e=window.__cr.ce().find(e=>e.b===o);window.__hit(o,1,{x:1,y:.3});let maxR=0,minSy=9,fl=0,n=0;const t0=performance.now();(function f(){n++;maxR=Math.max(maxR,Math.abs(e.g.rotation.x)+Math.abs(e.g.rotation.z)-Math.abs(e.lx)-Math.abs(e.lz));minSy=Math.min(minSy,e.g.scale.y/e.s);if(e.fl&&e.fl.visible)fl++;if(performance.now()-t0<900)requestAnimationFrame(f);else res({maxR:+maxR.toFixed(3),minSy:+minSy.toFixed(3),fl,n});})();}));
 const ok1=sh.maxR>.012&&sh.minSy<.99&&sh.fl>=1;if(!ok1)fail++;console.log('shake',JSON.stringify(sh),ok1?'OK':'FAIL');
 // 2. draw calls with all crates stage 2 + a break
 const dc=await pg.evaluate(async()=>{const a=window.__arena();const cr=a.obs.filter(o=>o.br);cr.forEach((o,i)=>{if(i>0){window.__hit(o,4.2,{x:1,y:0});}});await new Promise(r=>setTimeout(r,700));const r=window.__cr.rr();const before=r.info.render.calls;window.__hit(cr[1],1,{x:1,y:0});window.__hit(cr[2],9,{x:1,y:0});await new Promise(r=>setTimeout(r,250));return{calls:r.info.render.calls,tris:r.info.render.triangles,crates:cr.length,dbr:window.__cr.db().L.length};});
 console.log('draw',JSON.stringify(dc));
 // 3. rematch with the same crate count but brand-new obstacle objects (what worldInit does)
 await pg.evaluate(()=>{const a=window.__arena();window.__old=a.obs.filter(o=>o.br);a.obs.forEach((o,i)=>{if(o.br)a.obs[i]=Object.assign({},o,{hp:o.mh,_h:null,_cid:0});});});
 await pg.waitForTimeout(900);
 const rm=await pg.evaluate(()=>{const a=window.__arena(),ce=window.__cr.ce(),ids=new Set(a.obs);return{fresh:window.__old.every(o=>!ids.has(o)),n:ce.length,nb:a.obs.filter(o=>o.br).length,stale:ce.filter(e=>!ids.has(e.b)).length,dmg:ce.filter(e=>e.st>0).length};});
 const ok3=rm.fresh&&rm.stale===0&&rm.dmg===0&&rm.n===rm.nb;if(!ok3)fail++;console.log('rematch',JSON.stringify(rm),ok3?'OK':'FAIL');
 // 4. explosion/melee break goes through brkNear: planks must fly AWAY from the blast
 const bn=await pg.evaluate(async()=>{const a=window.__arena();const o=a.obs.find(o=>o.br&&o.hp>0);const e=window.__cr.ce().find(e=>e.b===o);const x0=e.px;
  window.__brkNear(o.x-30,o.y,60,null,null,99);await new Promise(r=>setTimeout(r,350));const L=window.__cr.db().L;const mean=L.reduce((s,p)=>s+p.x,0)/Math.max(1,L.length);return{n:L.length,dx:+(mean-x0).toFixed(2)};});
 const ok4=bn.n>3&&bn.dx>0;if(!ok4)fail++;console.log('brkNear',JSON.stringify(bn),ok4?'OK':'FAIL');
 // 5. crates vanishing unbroken (new world without crates) must NOT burst into planks
 const vn=await pg.evaluate(async()=>{const a=window.__arena();window.__cr.db().L.length=0;for(let i=a.obs.length-1;i>=0;i--)if(a.obs[i].br)a.obs.splice(i,1);await new Promise(r=>setTimeout(r,500));return{dbr:window.__cr.db().L.length,ce:window.__cr.ce().length};});
 const ok5=vn.dbr===0&&vn.ce===0;if(!ok5)fail++;console.log('silent-vanish',JSON.stringify(vn),ok5?'OK':'FAIL');
 console.log(fail?'FAIL':'PASS','errs',JSON.stringify(errs.slice(0,5)));process.exitCode=fail?1:0;await b.close();})();
