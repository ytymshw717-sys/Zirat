// v118: boss phases (3 stages), telegraphed volleys, boss music follows the stage
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2]||'.';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 const VP=process.env.VP==='port'?{width:390,height:844}:{width:844,height:390};const c=await b.newContext({viewport:VP,hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},ui:{s:[0],m:'boss',mp:0,d:1}})));
 await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
 const click=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(450);};
 await pg.mouse.click(400,200);
 for(const a of ['legal','menu','cat:md','sm:boss','play'])await click(a);
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
 await pg.evaluate(()=>{window.__bot0=p=>({x:0,y:0,a:false,s:false,u:false,g:false});const p=window.__arena().ps[0];p.mhp=p.hp=99999;});
 let fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
 const r0=await pg.evaluate(()=>{window.__arena().sim(30,1/30);return window.__bossPh();});console.log('start',JSON.stringify(r0));ok(r0&&r0.ph===1,'boss not phase 1');
 // telegraph: watch the boss go tlw=1 before an eshots volley
 const tel=await pg.evaluate(()=>{let saw=0,fired=0,prev=window.__arena().eshots.length;for(let k=0;k<200;k++){window.__arena().sim(1,1/30);const b=window.__bossPh();if(!b)break;if(b.tlw)saw=1;const n=window.__arena().eshots.length;if(n>prev+3&&saw){fired=1;break;}prev=n;}return {saw,fired};});
 console.log('telegraph',JSON.stringify(tel));ok(tel.saw&&tel.fired,'no telegraph before volley');
 const r2=await pg.evaluate(()=>{const A=window.__arena();const n0=A.enemies.length;const bo=A.enemies.find(e=>e.t==='boss');bo.hp=bo.maxhp*.6;A.sim(2,1/30);return Object.assign({n0,n1:A.enemies.length},window.__bossPh());});
 console.log('phase2',JSON.stringify(r2));ok(r2.ph===2&&r2.n1>r2.n0,'phase 2 failed');
 await pg.waitForTimeout(600);await pg.screenshot({path:path.join(OUT,'boss_ph2.png')});
 await pg.waitForTimeout(2500);const mu2=await pg.evaluate(()=>window.__mus());console.log('music',JSON.stringify(mu2));ok(mu2.th==='boss2','music not boss2');
 const r3=await pg.evaluate(()=>{const A=window.__arena();const bo=A.enemies.find(e=>e.t==='boss');bo.hp=bo.maxhp*.3;A.sim(2,1/30);A.sim(300,1/30);return Object.assign({es:A.eshots.length,st:A.state},window.__bossPh());});
 console.log('phase3',JSON.stringify(r3));ok(r3.ph===3,'phase 3 failed');
 await pg.screenshot({path:path.join(OUT,'boss_ph3.png')});
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
