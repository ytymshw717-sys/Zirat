// v132 (landscape): ink monsters keep their type glow in battle on dark maps, stay dark on snow; no tree stands between camera and arena.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let bad=0;
await Promise.all([0,2,3].map(async m=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),pg=await c.newPage(),errs=[];pg.on('pageerror',e=>errs.push(String(e)));
await pg.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,gold:100,owned:[0],lv:{},stars:{},tr:{},xp:0,g1:1,ck:1,ui:{s:[0],m:'survive',mp:0,d:1}})));
await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
for(const a of ['legal','menu']){await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click()},a);await pg.waitForTimeout(500);}
await pg.evaluate(m=>{window.__setMap(m);document.querySelector('[data-a="play"]').click();},m);
await pg.waitForFunction(()=>window.__arena().state==='play',null,{timeout:60000});await pg.waitForTimeout(3000);
await pg.evaluate(()=>{const Q=window.__arena(),p=Q.ps0();p.inv=9;Q.enemies.length=0;Q.enemies.push({t:'grunt',x:p.x+90,y:p.y,r:13,hp:5,maxhp:5,state:'chase',wind:0,cd:99,stun:99,kx:0,ky:0,flash:0,dir:1,walk:0,speed:0});});await pg.waitForTimeout(900);
const g=await pg.evaluate(()=>{let v=-1;const e=window.__arena().enemies.find(e=>e.t==='grunt'&&e.stun>50),x=e&&G3.r3dbg().ents.get(e);if(x)v=x.bm.emissive.r+x.bm.emissive.g+x.bm.emissive.b;return v;});
const ok=(m===2?g>=0&&g<.15:g>.25)&&!errs.length;if(!ok)bad++;console.log(ok?'PASS':'FAIL','map',m,'glow',g,errs.join());await c.close();}));
await b.close();process.exit(bad?1:0);})();
