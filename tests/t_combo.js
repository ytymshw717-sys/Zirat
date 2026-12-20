// v118: combo meter + perfect dodge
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
 // combo builds
 const r1=await pg.evaluate(()=>{const A=window.__arena();const n=A.enemies.length;for(let k=0;k<12;k++)window.__hitE(0,.01);return Object.assign({en:n},window.__cmb());});
 console.log('after 12 hits',JSON.stringify(r1));ok(r1.en>0,'no enemies');ok(r1.n>=12&&r1.on,'combo did not build/show');ok(r1.tier>=1,'tier 10 not reached');
 await pg.screenshot({path:path.join(OUT,'combo_land.png')});
 // decays after 2.4s
 const r2=await pg.evaluate(()=>{window.__arena().sim(90,1/30);return window.__cmb();});
 console.log('after 3s idle',JSON.stringify(r2));ok(r2.n===0&&!r2.on,'combo did not decay');ok(r2.mx>=12,'max combo lost');
 // perfect dodge: special then a hit within window
 const r3=await pg.evaluate(()=>{const p=window.__arena().ps[0];const hp=p.hp;window.__spP();window.__arena().sim(3,1/30);window.__hurtP(3);return Object.assign({hp0:hp,hp1:p.hp,sup:p.sup},window.__cmb());});
 console.log('perfect dodge',JSON.stringify(r3));ok(r3.pd===1&&r3.hp1===r3.hp0&&r3.slow>0,'perfect dodge not triggered');
 await pg.waitForTimeout(100);await pg.screenshot({path:path.join(OUT,'pdodge_land.png')});
 // slow ends
 const r4=await pg.evaluate(()=>{window.__arena().sim(30,1/30);return window.__cmb();});ok(r4.slow<=0,'slow-mo did not end');
 // late hit (no dodge) hurts and breaks combo
 const r5=await pg.evaluate(()=>{const p=window.__arena().ps[0];window.__arena().sim(60,1/30);for(let k=0;k<5;k++)window.__hitE(0,.01);const hp=p.hp;p.inv=0;window.__hurtP(1);return Object.assign({hp0:hp,hp1:p.hp},window.__cmb());});
 console.log('normal hit',JSON.stringify(r5));ok(r5.hp1<r5.hp0&&r5.n===0&&r5.pd===1,'normal hurt wrong');
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
