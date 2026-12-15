const {chromium}=require('playwright');
const MODES=['survive','team','siege','boss','heist','gems','hot','ball','show'];
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 for(const [vn,vp] of [['port',{width:390,height:844}],['w320',{width:320,height:640}]]){
 for(const m of MODES){
  const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];
  pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await pg.goto('file:///home/user/Zirat/index.html');await pg.waitForTimeout(3500);
  for(const a of ['legal','menu','cat:md','sm:'+m,'play']){await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(500);}
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
  await pg.waitForTimeout(1500);
  const s1=await pg.evaluate(()=>window.__objState());await pg.screenshot({path:`obj/${vn}_${m}_a.png`});
  await pg.waitForTimeout(100);
  const s2=await pg.evaluate(()=>window.__objState());await pg.screenshot({path:`obj/${vn}_${m}_b.png`});
  const q=await pg.evaluate(()=>{return null});
  console.log(vn,m,JSON.stringify(s1),'->',s2.on,errs.length?errs:'');
  await c.close();
 }}
 await b.close();
})();
