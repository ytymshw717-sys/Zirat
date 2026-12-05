const {chromium}=require('playwright');
const FILE=process.argv[2]||'/home/user/zirat/index.html';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file://'+FILE);await pg.waitForTimeout(5000);
 await pg.evaluate(()=>{const e=document.querySelector('[data-a="menu"]');e&&e.click();});await pg.waitForTimeout(1200);
 await pg.evaluate(()=>{const e=document.querySelector('[data-a="play"]');e&&e.click();});
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:60000});
 await pg.waitForTimeout(800);
 const r=await pg.evaluate(()=>{
  const out={};
  [0,6,8,12,19].forEach(idx=>{
   const a=window.__arena();let p=a.ps[0];p.ch=a.CH[idx];p.hp=p.mhp=9999;p.inv=99;p.x=300;p.y=200;p.mvx=0;p.mvy=0;p.fx=1;p.fy=0;a.enemies.length=0;
   let cur={x:1,y:0,a:false,s:false,u:false,g:false};window.__bot0=()=>cur;
   const dt=1/60;let t=0,tFull=null;const sp=p.ch.sp;
   for(let i=0;i<60;i++){window.__arena().sim(1,dt);t+=dt;p=window.__arena().ps[0];if(tFull==null&&p.mvx>=.9)tFull=t;}
   const xRun=p.x;cur={x:0,y:0,a:false,s:false,u:false,g:false};
   for(let i=0;i<60;i++){window.__arena().sim(1,dt);}
   p=window.__arena().ps[0];const slide=p.x-xRun;
   // turn: run right then press left, time until facing x<-0.9
   cur={x:1,y:0,a:false,s:false,u:false,g:false};for(let i=0;i<30;i++)window.__arena().sim(1,dt);
   cur={x:-1,y:0,a:false,s:false,u:false,g:false};let tt=0,tTurn=null;
   for(let i=0;i<60;i++){window.__arena().sim(1,dt);tt+=dt;p=window.__arena().ps[0];if(tTurn==null&&p.fx<-.9)tTurn=tt;}
   out[p.ch.nk]={full:tFull&&+tFull.toFixed(2),slide:+slide.toFixed(1),turn:tTurn&&+tTurn.toFixed(2)};
  });
  window.__bot0=null;return out;});
 console.log(JSON.stringify(r),errs.slice(0,2));
 await b.close();})();
