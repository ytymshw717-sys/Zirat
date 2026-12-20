// v120/v123: strong hits + hit marker - feedback tiers (game-feel skill): s normal, m heavy, l kill; 3D impact event; hit-stop ends; numbers fan out; hurt flash <=3/s
const {chromium}=require('playwright');const path=require('path');
const OUT=process.argv[2]||'.';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},ui:{s:[0],m:'survive',mp:0,d:1}})));
 await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
 const click=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(450);};
 for(const a of ['legal','menu','cat:md','sm:survive','play'])await click(a);
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
 await pg.evaluate(()=>{window.__bot0=p=>({x:0,y:0,a:false,s:false,u:false,g:false});});
 await pg.evaluate(()=>window.__arena().sim(40,1/30));
 let fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
 const r=await pg.evaluate(()=>{const A=window.__arena(),e=A.enemies[0];if(!e)return {none:1};e.hp=100;const o={};
  window.__fbkN=0;window.__hitE(0,.5);o.s=window.__fbkL;
  window.__hitE(0,3);o.m=window.__fbkL;window.__hitE(0,3);o.n2=window.__fbkN;
  const e2=window.__arena().enemies[0];e2.hp=.1;window.__hitE(0,.5);o.l=window.__fbkL;o.n=window.__fbkN;
  const F=window.__fl();o.vx=F.filter(f=>f.d&&f.vx).length;o.fl=F.filter(f=>f.d).length;return o;});
 console.log('tiers',JSON.stringify(r));
 ok(!r.none,'no enemy');ok(r.s==='s','normal hit tier');ok(r.m==='m','heavy hit tier');ok(r.l==='l','kill tier');ok(r.n===4,'one feedback per hit');
 await pg.waitForTimeout(120);await pg.screenshot({path:path.join(OUT,'feel_hit_land.png')});
 // hit-stop: two heavy hits 30ms apart, game must be back to normal speed soon after
 const h=await pg.evaluate(async()=>{window.__hitE(0,3);await new Promise(r=>setTimeout(r,30));window.__hitE(0,3);const t0=window.__arena().tTime||0;await new Promise(r=>setTimeout(r,700));const p=window.__arena().ps[0];return {state:window.__arena().state,hp:p.hp};});
 ok(h.state==='play','game stuck after hit-stop');
 const sp=await pg.evaluate(()=>window.__arena().hstop);console.log('hit-stop left after 0.7s',sp);ok(sp<=0,'hit-stop did not end');
 // hurt flash limit
 const z=await pg.evaluate(()=>{let n=0;const v=document.getElementById('zVig');for(let i=0;i<5;i++){v.classList.remove('hit');window.__zHurt(1);if(v.classList.contains('hit'))n++;}return n;});
 console.log('hurt flashes in a burst of 5',z);ok(z===1,'hurt flash not limited');
 const hm=await pg.evaluate(()=>{for(let k=0;k<40&&!window.__arena().enemies.length;k++)window.__arena().sim(15,1/30);const A=window.__arena(),e=A.enemies[0];if(!e)return null;const p=A.ps[0];e.x=p.x+70;e.y=p.y;e.hp=50;window.__hitE(0,.5);window.__hitE(0,3);const e2=window.__arena().enemies[0];e2.hp=.1;window.__hitE(0,.5);return window.__hmk();});
 console.log('hit markers',JSON.stringify(hm));ok(hm&&hm.slice(-3).join()==='s,m,l','hit markers s,m,l missing');
 await pg.waitForTimeout(40);await pg.screenshot({path:path.join(OUT,'hitmark_land.png')});
 await pg.waitForTimeout(900);const hm2=await pg.evaluate(()=>window.__hmk().length);ok(hm2===0,'hit markers did not fade');
 await pg.evaluate(()=>{try{window.__sfx&&window.__sfx('kc',1,1);}catch(e){throw e;}});
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
