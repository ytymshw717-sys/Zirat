// v131: the speech bubble never covers the hero's name tag or body; your hero has a light pool; locked hints do not pile up.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const ck=(n,o,x)=>{if(!o)bad++;console.log(o?'PASS':'FAIL',n,x==null?'':JSON.stringify(x));};
await Promise.all([['land',844,390],['port',390,844]].map(async([n,w,h])=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await c.newPage(),errs=[];pg.on('pageerror',e=>errs.push(String(e)));
await pg.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,gold:100,owned:[0],lv:{},stars:{},tr:{},xp:0,g1:1,ck:1,ui:{s:[0],m:'survive',mp:0,d:1}})));
await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
for(const a of ['legal','menu','play']){await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click()},a);await pg.waitForTimeout(500);}
await pg.waitForFunction(()=>window.__arena().state==='play',null,{timeout:60000});await pg.waitForTimeout(3500);
for(const y of [40,300,560]){await pg.evaluate(y=>{const p=window.__arena().ps0();p.inv=9;p.hp=p.mhp;p.y=y;window.__vxSay('k',1);},y);await pg.waitForTimeout(1300);
 const r=await pg.evaluate(()=>{const p=window.__arena().ps0(),t=G3.r3proj(p.x,p.y,1.72*p.r/14),f=G3.r3proj(p.x,p.y,0),B=window.__vxR;return {t:t[1]-39,f:f[1],B,said:window.__vx().t};});
 ck(n+' y='+y,r.B&&r.said>0&&(r.B.dn?r.B.y>=r.f+16:r.B.y+r.B.h<=r.t+2),r);}
const pool=await pg.evaluate(()=>{const e=G3.r3dbg().ents.get(window.__arena().ps0());return !!(e&&e.pool&&e.pool.visible);});ck(n+' light pool',pool);
ck(n+' no errors',!errs.length,errs);await c.close();}));await b.close();process.exit(bad?1:0);})();
