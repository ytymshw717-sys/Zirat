// v140 match opening: freeze, team-against-team screen, countdown, go. node tests/t_opening.js [outdir] [mode:view ...]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const FILE='file://'+path.resolve(__dirname,'..','index.html');
const V={land:{width:844,height:390},port:{width:390,height:844},w320:{width:320,height:640},ipad:{width:1180,height:820}};
const RUN=process.argv.slice(3).length?process.argv.slice(3):['team:land','team:port','show:land','survive:land'];
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const r of RUN){const [m,v]=r.split(':'),T=r+' ';
 const c=await b.newContext({viewport:V[v],hasTouch:true,isMobile:true}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.addInitScript(m=>{if(!localStorage.getItem('heroes_arena_save'))localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},g1:1,st:{g:3},ui:{s:[0],m,mp:0,d:1}}));},m);
 await p.goto(FILE);await p.waitForTimeout(3500);
 const k=a=>p.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');if(e)e.click();return !!e;},a),ms=()=>p.evaluate(()=>window.__ms());
 const shot=n=>OUT?p.screenshot({path:path.join(OUT,v+'_'+m+'_'+n+'.png')}):0;
 for(const a of ['legal','menu','cat:md','sm:'+m]){await k(a);await p.waitForTimeout(350);}
 await k('play');await p.waitForFunction(()=>window.__arena().state==='play');
 const pos=()=>p.evaluate(()=>{const A=window.__arena();return JSON.stringify([A.ps[0].x,A.ps[0].y,A.tt(),A.wave,A.shots.length,A.enemies.map(e=>[e.x|0,e.y|0]),A.tb.map(e=>[e.x|0,e.y|0])]);});
 ok(await p.evaluate(()=>{const A=window.__arena();return A.ps.concat(A.tb,A.enemies).every(q=>!(q.inv>0));}),T+'no hero is blinking (hidden) during the opening');
 const p0=await pos();let s=await ms();ok(s&&s.ph===0,T+'opening is on');await p.evaluate(()=>window.__msAt(.6));await p.waitForTimeout(300);await shot('1title');
 if(s.vs){ok((await p.evaluate(()=>window.__arena().enemies.length))===(m==='show'?9:3),T+'all rivals already on the field');
  await p.evaluate(()=>window.__msAt(1.72));await p.waitForFunction(()=>window.__ms().left===0||window.__ms().ph>1,null,{timeout:60000});await p.evaluate(()=>window.__msAt(2.6));await p.waitForTimeout(900);
  s=await ms();ok(s.ph===1,T+'team screen is on');await shot('2vs');
  const L=await p.evaluate(()=>[...document.querySelectorAll('#msO .msF')].map(f=>{const r=f.querySelector('b').getBoundingClientRect();return {ok:f.classList.contains('ok'),l:r.left,r:r.right,t:r.top,b:r.bottom,n:f.innerText};}));
  ok(L.every(f=>f.ok),T+'every hero has a picture ('+L.length+')');ok(L.every(f=>f.l>=-1&&f.r<=V[v].width+1&&f.t>=0&&f.b<=V[v].height+1),T+'every name is inside the screen');
  const ov=[];L.forEach((x,i)=>L.forEach((y,j)=>{if(j>i&&x.l<y.r-1&&y.l<x.r-1&&x.t<y.b-1&&y.t<x.b-1)ov.push(x.n+'/'+y.n);}));ok(!ov.length,T+'names do not overlap '+ov);}
 ok(await pos()===p0,T+'nothing moved during the opening');
 await p.touchscreen.tap(V[v].width/2,V[v].height*.3);await p.waitForFunction(()=>!window.__ms()||window.__ms().ph===2,null,{timeout:20000});ok(true,T+'tap skips to go');await p.evaluate(()=>{});await shot('3go');
 await p.waitForFunction(()=>!window.__ms(),null,{timeout:60000});ok(await p.evaluate(()=>!document.getElementById('msO')&&!document.body.classList.contains('msOn')),T+'screen removed');
 const t0=await p.evaluate(()=>window.__arena().tt());await p.waitForTimeout(1500);const e1=await pos();ok(e1!==p0,T+'the fight runs after go');await p.waitForTimeout(600);await shot('4play');
 ok(!errs.length,T+'no page errors '+errs.join('|'));
 // leaving in the middle of an opening must not leave the cover behind
 if(r===RUN[0]){await p.evaluate(()=>{window.__arena().sim(1);const A=window.__arena();for(const q of A.ps)q.hp=q.mhp;});await p.evaluate(()=>document.getElementById('pz')&&document.getElementById('pz').click());await p.waitForTimeout(300);await k('menu');await p.waitForTimeout(600);await k('play');await p.waitForTimeout(500);
  ok(!!(await ms()),T+'second match opens again');await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await p.waitForTimeout(900);ok(await p.evaluate(()=>getComputedStyle(document.getElementById('msO')).display==='none'),T+'pause hides the cover');
  await k('menu');await p.waitForTimeout(1200);ok(await p.evaluate(()=>!document.getElementById('msO')&&!document.body.classList.contains('msOn')),T+'menu clears the cover');}
 await c.close();}
await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);})();
