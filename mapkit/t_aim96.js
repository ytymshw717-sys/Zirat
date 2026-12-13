const {chromium}=require('playwright');
const FILE=process.argv[2];
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.goto('file://'+FILE);await pg.waitForTimeout(4500);
 const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(700);};
 await clk('legal');await clk('menu');await clk('cat:md');await clk('sm:survive');await clk('play');
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
 await pg.waitForTimeout(800);
 const setup=(idx,list)=>pg.evaluate(([idx,list])=>{const a=window.__arena(),p=a.ps[0];p.ch=a.CH[idx];p.hp=p.mhp=500;p.am=3;p.cd=0;p._af=null;p._tg=null;p.aimO=0;a.shots.length=0;
   const base=a.enemies[0]||{};const keep=Object.assign({},base);a.enemies.length=0;
   list.forEach(q=>{const e=Object.assign({},keep);e.x=p.x+q[0];e.y=p.y+q[1];e.hp=q[2];e.maxhp=q[2];e.hid=false;e.ghost=false;e.cd=99;e.atk=0;e.stun=99;e.speed=0;a.enemies.push(e);});
   a.spawnOff&&a.spawnOff();},[idx,list]);
 const stat=()=>pg.evaluate(()=>{const a=window.__arena(),p=a.ps[0];return {am:+p.am.toFixed(2),shots:a.shots.length,hp:a.enemies.map(e=>Math.round(e.hp)),lock:window.__afDbg()};});
 const out={};
 // hero 6 = a ranged "shot" hero in this build; enemy ahead at +120 (hp 500 so it survives), another behind at -90
 await setup(6,[[120,0,500],[-90,40,500]]);
 await pg.evaluate(()=>window.__arena().sim(90,1/30)); out.idle=await stat();           // 3s idle: nothing may fire
 // tap on the attack button (touch)
 const bb=await pg.evaluate(()=>{const e=[...document.querySelectorAll('button,div')].filter(x=>/atk|attack/i.test(x.id+x.className))[0];if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,e.id||e.className];});
 out.btn=bb;
 if(bb){
  await setup(6,[[120,0,500],[-90,40,500]]);
  await pg.touchscreen.tap(bb[0],bb[1]);await pg.evaluate(()=>window.__arena().sim(8,1/30)); out.tap=await stat();
  // drag up with one enemy at +120 (on the x axis): it must NOT be hit; with an enemy straight up it must be
  for(const [nm,list] of [['dragUp_enemyRight',[[120,0,500]]],['dragUp_enemyUp',[[0,-120,500]]]]){
   await setup(6,list);
   await pg.mouse.move(bb[0],bb[1]);await pg.mouse.down();await pg.mouse.move(bb[0],bb[1]-70,{steps:5});await pg.waitForTimeout(100);
   await pg.evaluate(()=>{window.__arena().shots.length=0;});await pg.mouse.up();await pg.evaluate(()=>window.__arena().sim(1,1/30));out[nm+'_v']=await pg.evaluate(()=>window.__arena().shots.map(s=>[Math.round(s.vx),Math.round(s.vy),s.hom||0]));await pg.evaluate(()=>window.__arena().sim(10,1/30));
   out[nm]=await pg.evaluate(()=>{const a=window.__arena(),p=a.ps[0];return {fx:+p.fx.toFixed(2),fy:+p.fy.toFixed(2),am:+p.am.toFixed(2),hp:a.enemies.map(e=>+e.hp.toFixed(2))};});
  }
  // tap with nobody in range: fires forward, no crash
  await setup(6,[]);await pg.touchscreen.tap(bb[0],bb[1]);await pg.evaluate(()=>window.__arena().sim(6,1/30));out.tapEmpty=await stat();
 }
 out.errs=errs.slice(0,3);console.log(JSON.stringify(out,null,1));
 await b.close();})();
