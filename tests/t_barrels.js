// v119: explosive barrels — placed on every map, explode on hit, hurt enemies, chain, render
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2]||'.';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},ui:{s:[0],m:'survive',mp:0,d:1}})));
 await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
 const click=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(450);};
 let fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
 const nW=await pg.evaluate(()=>window.A3.worlds());
 for(let wi=0;wi<nW;wi++){
  await pg.evaluate(i=>window.__setMap(i),wi);
  for(const a of ['legal','menu','cat:md','sm:survive','play'])await click(a);
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
  await pg.evaluate(()=>{window.__bot0=p=>({x:0,y:0,a:false,s:false,u:false,g:false});});
  await pg.waitForTimeout(700);
  const r=await pg.evaluate(()=>{const A=window.__arena();A.sim(20,1/30);const bs=window.__obs().filter(o=>o.bar);const p=A.ps[0];
   if(!bs.length)return {n:0};const B=bs[0];
   // put an enemy next to the barrel, the hero far
   const e=A.enemies[0];let ehp=null;if(e){e.x=B.x+30;e.y=B.y;ehp=e.hp;}p.x=B.x+300>900?B.x-300:B.x+300;p.y=B.y;
   const bb0=JSON.parse(localStorage.getItem('heroes_arena_save')).st;window.__hit(B,5,{x:1,y:0});A.sim(1,1/30);
   const left=window.__obs().filter(o=>o.bar).length;return {n:bs.length,left,ehp,ehp1:e?e.hp:null,php:p.hp,pmhp:p.mhp,pos:bs.map(o=>[Math.round(o.x),Math.round(o.y)])};});
  console.log('map',wi,JSON.stringify(r));ok(r.n>=2,'map '+wi+' has <2 barrels');ok(r.left<r.n,'map '+wi+' barrel did not break');if(r.ehp!=null)ok(r.ehp1<r.ehp,'map '+wi+' enemy not hurt');ok(r.php===r.pmhp,'map '+wi+' far hero hurt');
  if(wi===0||wi===4){await pg.waitForTimeout(250);await pg.screenshot({path:path.join(OUT,'barrel_boom_'+wi+'.png')});}
  await pg.evaluate(()=>{window.__arena().ps[0].hp=0;});await pg.evaluate(()=>window.__arena().sim(200,1/30));await pg.waitForTimeout(600);
  await click('menu');await pg.waitForTimeout(400);
 }
 const ch=await pg.evaluate(()=>{const A=window.__arena();const bs=window.__obs().filter(o=>o.bar);if(bs.length<2)return {skip:1};bs[1].x=bs[0].x+50;bs[1].y=bs[0].y;const n0=bs.length;window.__brkNear(bs[0].x,bs[0].y,40,null,null,9);A.sim(2,1/30);return {n0,n1:window.__obs().filter(o=>o.bar).length};});
 console.log('chain',JSON.stringify(ch));ok(ch.skip||ch.n1<=ch.n0-2,'no chain reaction');
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
