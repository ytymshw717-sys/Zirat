const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.goto('file:///home/user/Zirat/index.html');await pg.waitForTimeout(4000);
 const click=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(500);};
 for(const a of ['legal','menu','cat:md','sm:team','play'])await click(a);
 for(let r=0;r<10;r++){
  await pg.waitForFunction(()=>window.__arena().state==='play',null,{timeout:30000});
  const o=await pg.evaluate(()=>{window.__bot0=p=>({x:0,y:0,a:false,s:false,u:false,g:false});for(let k=0;k<9000;k++){if(window.__arena().sim(1,1/30)!=='play')break;}const q=window.__arena();return {st:q.state,sh:q.shots.length,es:q.eshots.length,en:q.enemies.length,tb:q.tb.length,parts:q.parts.length,mem:Math.round(performance.memory.usedJSHeapSize/1e6)};});
  console.log(r,JSON.stringify(o));
  await pg.waitForTimeout(800);await click('go');await pg.waitForTimeout(1500);
  const s=await pg.evaluate(()=>({st:window.__arena().state,obj:window.__objState().age}));if(s.st!=='play'){console.log('restart fail',s);break;}
 }
 console.log('errs',errs);await b.close();
})();
