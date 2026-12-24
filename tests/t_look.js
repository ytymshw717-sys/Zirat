const {chromium}=require('playwright');
const OUT=require('path').resolve(__dirname,'..','qa-after')+'/';
const FILE=process.argv[2]||require('path').resolve(__dirname,'..','index.html'),TAG=process.argv[3]||'new';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const res={};
 for(const [w,h,n] of [[844,390,'land'],[390,844,'port']]){
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+FILE);await pg.waitForTimeout(5000);
  await pg.evaluate(()=>{const e=document.querySelector('[data-a="menu"]');e&&e.click();});await pg.waitForTimeout(1200);
  await pg.waitForSelector('[data-a="play"]',{state:'attached',timeout:60000});await pg.evaluate(()=>document.querySelector('[data-a="play"]').click());
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:60000});
  await pg.waitForTimeout(1500);
  await pg.evaluate(()=>{const a=window.__arena(),p=a.ps[0],base=a.enemies[0];const keep=Object.assign({},base);a.enemies.length=0;
   const R={grunt:20,tank:26,fast:16,archer:18};let i=0;
   for(const t of ['grunt','tank','fast','archer']){const e=Object.assign({},keep);e.t=t;e.r=R[t];e.x=p.x+(i-1.5)*70;e.y=p.y+60;e.hp=e.maxhp=9;e.state='chase';e.speed=0;e.stun=99;e.hid=false;e.vs=null;a.enemies.push(e);i++;}});
  await pg.waitForTimeout(1200);
  await pg.evaluate(()=>{const a=window.__arena();a.enemies.forEach(e=>{e.x=e.x;});});
  await pg.screenshot({path:OUT+'look_'+TAG+'_'+n+'.png',clip:n==='land'?{x:150,y:150,width:560,height:240}:{x:20,y:330,width:350,height:300}});
  res[n]=errs.slice(0,3);await c.close();}
 console.log(JSON.stringify(res));await b.close();})();
