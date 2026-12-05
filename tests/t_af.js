const {chromium}=require('playwright');
const OUT='/tmp/claude-0/s/933532899280/scratchpad/';
const FILE=process.argv[2]||'/home/user/zirat/index.html';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:+(process.argv[3]||844),height:+(process.argv[4]||390)},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file://'+FILE);await pg.waitForTimeout(5000);
 await pg.evaluate(()=>{const e=document.querySelector('[data-a="menu"]');e&&e.click();});await pg.waitForTimeout(1200);
 await pg.evaluate(()=>{const e=document.querySelector('[data-a="play"]');e&&e.click();});
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:60000});
 await pg.waitForTimeout(800);
 // helper in page: set hero idx, enemies list [dx,dy,hp], run one tiny step, return locked target offset
 await pg.evaluate(()=>{
  window.__setup=(idx,list)=>{const a=window.__arena(),p=a.ps[0];a.sv.cfg.af=true;p.ch=a.CH[idx];p.hp=p.mhp=500;p.am=3;p.cd=0;p._af=null;p._tg=null;
   const base=a.enemies[0];const keep=Object.assign({},base);a.enemies.length=0;
   list.forEach(q=>{const e=Object.assign({},keep);e.x=p.x+q[0];e.y=p.y+q[1];e.hp=q[2];e.mhp=Math.max(q[2],50);e.hid=false;e.ghost=false;e.cd=99;e.atk=0;a.enemies.push(e);});
  };
  window.__step=()=>{const a=window.__arena();const p=a.ps[0];p.am=3;p.cd=0;a.sim(1,.0001);const d=window.__afDbg();const q=window.__arena().ps[0];return d?[Math.round(d.x-q.x),Math.round(d.y-q.y),Math.round(d.hp)]:null;};
 });
 const out={};
 await pg.evaluate(()=>window.__setup(0,[[80,0,50],[120,0,10]]));out.twin_near=await pg.evaluate(()=>window.__step());
 await pg.evaluate(()=>window.__setup(6,[[80,0,50],[120,0,10]]));out.shot_weak=await pg.evaluate(()=>window.__step());
 await pg.evaluate(()=>window.__setup(8,[[60,0,50],[150,0,50],[160,12,50],[155,-12,50]]));out.bomb_crowd=await pg.evaluate(()=>window.__step());
 await pg.evaluate(()=>window.__setup(4,[[60,40,50],[100,-60,50],[150,0,50],[200,0,50],[250,0,50]]));out.pierce_line=await pg.evaluate(()=>window.__step());
 await pg.evaluate(()=>window.__setup(0,[[80,0,50],[120,0,10]]));out.lock1=await pg.evaluate(()=>window.__step());
 out.lock2=await pg.evaluate(()=>{const a=window.__arena(),p=a.ps[0];const e=Object.assign({},a.enemies[0]);e.x=p.x+30;e.y=p.y;e.hp=50;a.enemies.push(e);return window.__step();});
 out.lock3=await pg.evaluate(()=>{const a=window.__arena();const t=window.__afDbg();const i=a.enemies.findIndex(e=>Math.abs(e.x-t.x)<1&&Math.abs(e.y-t.y)<1);a.enemies[i].hp=0;a.enemies.splice(i,1);return window.__step();});
 // visual: hero 0 with a couple of enemies in 2D range
 await pg.evaluate(()=>{window.__setup(6,[[110,30,50],[150,-20,20]]);window.__step();});
 await pg.waitForTimeout(400);await pg.screenshot({path:OUT+'af_mark_'+(process.argv[3]||844)+'.png'});
 out.errs=errs.slice(0,3);console.log(JSON.stringify(out));
 await b.close();})();
