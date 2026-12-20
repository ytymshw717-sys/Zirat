// v119: secret areas — one per map, hint when near, opens after ~1s standing, reward once per map, saved
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2]||'.';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.addInitScript(()=>{if(sessionStorage.getItem('seed'))return;sessionStorage.setItem('seed','1');if(!localStorage.getItem('heroes_arena_save'))localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},ui:{s:[0],m:'survive',mp:0,d:1}}));});
 await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
 const click=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(450);};
 let fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
 const nW=await pg.evaluate(()=>window.A3.worlds());const NWX=+process.env.NW||nW;
 const play=async wi=>{await pg.evaluate(i=>window.__setMap(i),wi);for(const a of ['legal','menu','cat:md','sm:survive','play'])await click(a);
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
  await pg.evaluate(()=>{window.__bot0=p=>({x:0,y:0,a:false,s:false,u:false,g:false});const A=window.__arena();A.enemies.length=0;});await pg.waitForTimeout(500);};
 const end=async()=>{await pg.evaluate(()=>{window.__arena().ps[0].hp=0;window.__arena().sim(200,1/30);});await pg.waitForTimeout(500);await click('menu');};
 for(let wi=0;wi<(+process.env.NW||nW);wi++){
  await play(wi);
  const r=await pg.evaluate(()=>{const A=window.__arena(),p=A.ps[0],S=window.__sec();if(!S)return {none:1};p.mhp=p.hp=99999;
   const dm0=JSON.parse(localStorage.getItem('heroes_arena_save')).dm;
   p.x=S.x+90;p.y=S.y;p.kx=p.ky=0;A.sim(3,1/30);const hint=window.__sec().hint;
   p.x=S.x;p.y=S.y;A.sim(10,1/30);const early=window.__sec().open;
   for(let k=0;k<40;k++){p.x=S.x;p.y=S.y;p.kx=p.ky=0;A.sim(1,1/30);}
   const S2=window.__sec();const blk=window.__obs().filter(o=>o.k!=='void'&&Math.hypot(o.x-S.x,o.y-S.y)<o.r+10).length;return {x:Math.round(S.x),y:Math.round(S.y),hint,early,open:S2.open,sc:S2.sc,blk};});
  console.log('map',wi,JSON.stringify(r));ok(!r.none,'map '+wi+' has no secret');ok(!r.blk,'map '+wi+' secret inside obstacle');ok(r.hint,'map '+wi+' no hint');ok(!r.early,'map '+wi+' opened too fast');ok(r.open,'map '+wi+' did not open');ok(r.sc===wi+1,'map '+wi+' count '+r.sc);
  if(wi===0||wi===5){await pg.waitForTimeout(150);await pg.screenshot({path:path.join(OUT,'secret_open_'+wi+'.png')});}
  await end();
 }
 // second visit: no first-time reward, but opens
 await play(0);const r2=await pg.evaluate(()=>{const A=window.__arena(),p=A.ps[0],S=window.__sec();for(let k=0;k<40;k++){p.x=S.x;p.y=S.y;p.kx=p.ky=0;A.sim(1,1/30);}return window.__sec();});
 ok(r2.open&&r2.sc===NWX,"revisit wrong");await end();
 await pg.waitForTimeout(1500);await pg.reload();await pg.waitForTimeout(3000);const sv=await pg.evaluate(()=>JSON.parse(localStorage.getItem('heroes_arena_save')));console.log("saved sec",JSON.stringify(sv.sec),sv.st.sc);ok(sv.st.sc===NWX&&Object.keys(sv.sec||{}).length===NWX,"not saved");
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
