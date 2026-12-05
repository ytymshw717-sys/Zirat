const {chromium}=require('playwright');
const OUT='/tmp/claude-0/s/933532899280/scratchpad/';
const FILE=process.argv[2]||'/home/user/zirat/index.html';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 for(const [name,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}]]){
  const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+FILE);await pg.waitForTimeout(5000);
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="menu"]');e&&e.click();});await pg.waitForTimeout(1200);
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="play"]');e&&e.click();});
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:60000});
  await pg.waitForTimeout(800);
  for(const idx of [0,12]){
   await pg.evaluate((idx)=>{const a=window.__arena();const p=a.ps[0];p.ch=a.CH[idx];p.hp=p.mhp=9999;p.inv=99;a.enemies.length=0;p.mvx=0;p.mvy=0;p.x=300;p.y=230;
    window.__bot0=()=>({x:.9,y:.2,a:false,s:false,u:false,g:false});},idx);
   await pg.waitForTimeout(450);
   await pg.screenshot({path:OUT+'dir_'+name+'_'+idx+'.png'});
  }
  await pg.evaluate(()=>{window.__bot0=null;});
  console.log(name,JSON.stringify(errs.slice(0,2)));await c.close();
 }
 await b.close();})();
