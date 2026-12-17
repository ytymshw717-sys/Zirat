const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file:///home/user/Zirat/index.html');await pg.waitForTimeout(4500);
 for(const a of ['legal','menu','cat:md','sm:survive'])await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a),await pg.waitForTimeout(500);
 const r=await pg.evaluate(()=>new Promise(res=>{const t0=performance.now(),L=[];const g3=()=>window.G3.r3dbg();
  document.querySelector('[data-a="play"]').click();
  let n=0;const f=()=>{const R=g3();L.push([Math.round(performance.now()-t0),R&&R.frameNo,JSON.stringify(window.__covState())]);if(++n<60)requestAnimationFrame(f);else res(L);};requestAnimationFrame(f);}));
 let last='';r.forEach(o=>{const k=o[1]+o[2];if(k!==last){console.log(o.join(' '));last=k;}});console.log('errs',errs);await b.close();
})();
