const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 const go=async()=>{await pg.goto('file:///home/user/Zirat/index.html');await pg.waitForTimeout(4500);
  for(const a of ['legal','menu','cat:md','sm:survive','play'])await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a),await pg.waitForTimeout(500);
  await pg.waitForFunction(()=>window.__arena().state==='play');await pg.waitForTimeout(1500);};
 await pg.addInitScript(()=>{});
 await go();console.log('run1 start',JSON.stringify(await pg.evaluate(()=>window.__gq())),'saved',await pg.evaluate(()=>localStorage.getItem('zirat_gq')));
 await pg.evaluate(()=>window.__gqForce('low'));await pg.waitForTimeout(3000);console.log('run1 after 24s',JSON.stringify(await pg.evaluate(()=>window.__gq())),'saved',await pg.evaluate(()=>localStorage.getItem('zirat_gq')));
 await go();await pg.screenshot({path:'force/cold_low.png'});console.log('run2 start (reload)',JSON.stringify(await pg.evaluate(()=>window.__gq())));
 // settings quality pick clears it
 await pg.evaluate(()=>{const e=document.createElement('button');e.setAttribute('data-a','q:1');document.querySelector('#ov').appendChild(e);e.click();});await pg.waitForTimeout(300);
 console.log('after settings q:1 saved=',await pg.evaluate(()=>localStorage.getItem('zirat_gq')));
 console.log('errs',errs);await b.close();
})();
