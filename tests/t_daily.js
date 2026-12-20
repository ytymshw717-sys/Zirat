// v118: daily missions — pick 3 distinct, progress from today's stat change, claim, persist across reload, roll over next day
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2]||'.';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 let fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};const errs=[];
 for(const vp of [{width:844,height:390},{width:390,height:844}]){
 const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true});const pg=await c.newPage();
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.addInitScript(()=>{if(sessionStorage.getItem('seed'))return;sessionStorage.setItem('seed','1');if(!localStorage.getItem('heroes_arena_save'))localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},st:{k:500,c:0,w:0,s:0},ui:{s:[0],m:'survive',mp:0,d:1}}));});
 await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
 const click=async a=>{await pg.evaluate(a=>{let e=document.querySelector('[data-a="'+a+'"]');if(!e){e=document.createElement('button');e.setAttribute('data-a',a);document.getElementById('ov').appendChild(e);}e.click();},a);await pg.waitForTimeout(450);};
 await click('legal');await click('menu');await click('qs');
 const d0=await pg.evaluate(()=>{const t=document.querySelectorAll('#ov .qsR').length;return {rows:t,txt:document.querySelector('#ov .qsL').innerText.slice(0,300)};});
 console.log('daily tab',JSON.stringify(d0));ok(d0.rows===4,'expected 3 daily + bonus row');
 await pg.screenshot({path:path.join(OUT,'daily_'+vp.width+'.png')});
 // grant progress on every daily type and claim all
 const r=await pg.evaluate(()=>{const S=JSON.parse(localStorage.getItem('heroes_arena_save'));return 1;});
 const g0=await pg.evaluate(()=>{const btn=[...document.querySelectorAll('[data-a^="dqd:"]')];return btn.length;});ok(g0===0,'claimable before progress');
 await pg.evaluate(()=>{window.__dqBump&&window.__dqBump();});
 await click('qs');
 let n=0;for(let k=0;k<4;k++){const has=await pg.evaluate(()=>{const e=document.querySelector('[data-a^="dqd:"]:not([data-a="dqd:all"])');if(e){e.click();return 1;}return 0;});if(has){n++;await pg.waitForTimeout(400);}}
 console.log('claimed',n);ok(n===3,'could not claim 3 dailies');
 const allb=await pg.evaluate(()=>!!document.querySelector('[data-a="dqd:all"]'));ok(allb,'bonus box not offered');
 await click('dqd:all');await pg.waitForTimeout(1500);
 const sv1=await pg.evaluate(()=>JSON.parse(localStorage.getItem('heroes_arena_save')).dq);console.log('saved dq',JSON.stringify(sv1));ok(sv1&&sv1.all===1&&Object.keys(sv1.c).length===3,'not persisted');
 // same day after reload: still claimed
 await pg.reload();await pg.waitForTimeout(3500);await click('legal');await click('menu');await click('qs');
 const kept=await pg.evaluate(()=>document.querySelectorAll('#ov .qsR.got').length);console.log('after reload got rows',kept);ok(kept===4,'daily progress lost on reload');
 // tomorrow: new set
 await pg.evaluate(()=>{window.__dqSetDay('1999-1-1');});await click('menu');await click('qs');
 const sv2=await pg.evaluate(()=>{const t=document.querySelectorAll('#ov .qsR.got').length;return t;});console.log('after rollover got rows',sv2);ok(sv2===0,'rollover did not reset');
 await c.close();
 }
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
