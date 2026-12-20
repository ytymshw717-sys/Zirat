// v125: spread (bloom) + recoil pattern. First shot exact, held fire drifts by a fixed +/- pattern, it settles after a pause, heavy weapons have none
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
 let fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
 const r=await pg.evaluate(()=>{const A=window.__arena(),p=A.ps[0];p.fx=1;p.fy=0;p.bl=0;const o=[];for(let i=0;i<6;i++)o.push(window.__fire0());return {kind:p.ch.kind,o};});
 console.log(JSON.stringify(r));
 ok(r.kind==='twin','hero 0 should be twin');ok(r.o[0].o===0,'first shot not exact');ok(r.o[1].o>0&&r.o[2].o<0,'pattern +,- not followed');
 ok(r.o.every(q=>Math.abs(q.o)<=.101),'drift too wide');ok(r.o[5].bl>.9,'bloom did not build');
 await pg.waitForTimeout(150);await pg.screenshot({path:path.join(OUT,'bloom_land.png')});
 const r2=await pg.evaluate(()=>{const A=window.__arena(),p=A.ps[0];p.cd=0;A.sim(20,1/30);const bl=window.__arena().ps[0].bl;const f=window.__fire0();return {bl,o:f.o};});
 console.log('after pause',JSON.stringify(r2));ok(r2.bl===0&&r2.o===0,'bloom did not settle');
 const r3=await pg.evaluate(()=>{const A=window.__arena(),p=A.ps[0],ch=p.ch;p.ch=A.CH[8];p.bl=0;const o=[];for(let i=0;i<4;i++)o.push(window.__fire0().o);p.ch=ch;return o;});
 console.log('bomb',JSON.stringify(r3));ok(r3.every(v=>v===0),'bomb should have no drift');
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
