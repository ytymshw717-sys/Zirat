// v144: every hero has its own entrance + tap reactions in the menu; all end exactly at rest; five quick taps = special. node tests/t_entrance.js
const {chromium}=require('playwright'),path=require('path');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:844,height:390}}),errs=[];p.on('pageerror',e=>errs.push(String(e.stack).slice(0,300)));
await p.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,gold:100,owned:[...Array(20).keys()],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},g1:1,st:{g:3},ui:{s:[0],m:'team',mp:0,d:1}})));
await p.goto('file://'+path.resolve(__dirname,'..','index.html'));await p.waitForTimeout(3000);
const k=a=>p.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');if(e)e.click();},a);
await k('legal');await p.waitForTimeout(200);await k('menu');await p.waitForTimeout(600);
const T=await p.evaluate(()=>{const N=G3.hiN,o={n:Object.keys(N).length,lines:new Set(),paths:new Set(),bad:[]};for(const i in N){const H=N[i];H.l.concat(H.x).forEach(l=>o.lines.add(l));o.paths.add(String(H.i[1]));
 [H.i,H.t[0],H.t[1]].forEach((A,j)=>{for(const p of [0,.25,.5,.75,.9999]){const q={x:0,y:0,z:0,rx:0,ry:0,rz:0,s:1,k:0};A[1](p,q);if(Object.values(q).some(v=>!isFinite(v)))o.bad.push(i+'/'+j+' NaN');if(p>.99){const m=v=>Math.abs(v-6.28318*Math.round(v/6.28318));if(Math.hypot(q.x,q.y,q.z)>.03||m(q.rx)>.03||m(q.ry)>.03||m(q.rz)>.03||Math.abs(q.s-1)>.02||Math.abs(q.k)>.02)o.bad.push(i+'/'+j+' end '+JSON.stringify(q));}}});}
 return {n:o.n,lines:o.lines.size,paths:o.paths.size,bad:o.bad};});
console.log('     '+JSON.stringify(T));ok(T.n===20&&T.paths===20,'20 different entrances');ok(T.lines===80,'80 different lines');ok(!T.bad.length,'every move ends at rest');
const st=()=>p.evaluate(()=>G3.hi());
const play=async()=>{await p.evaluate(async()=>{for(let i=0;i<60&&G3.hi().on;i++){window.__shQ=.08;await new Promise(r=>requestAnimationFrame(r));}});return st();};
let nb=0;for(const h of [5,8,11,14,19,0]){await p.evaluate(h=>{G3.show(document.getElementById('mStage'),h,0,{menu:true,bgImg:true});},h);const s0=await st();if(s0.on!=='in')nb++;
 for(const kd of ['in','tap','pest']){if(kd!=='in')await p.evaluate(k=>G3.hi(k,1),kd);const s=await play();if(s.on||s.p.some(v=>v)||s.s.some(v=>v!==1)){nb++;console.log(h,kd,JSON.stringify(s));}}}
ok(!nb,'picking a hero plays the entrance, and hero stands in place after each move');
await p.evaluate(async()=>{for(let i=0;i<30;i++){window.__shQ=.1;await new Promise(r=>requestAnimationFrame(r));}});ok((await st()).n===0,'effects are cleaned');
await p.evaluate(()=>{window.__shQ=null;window.__arena().selHero(0,7);});await k('cat:hr');await p.waitForTimeout(500);await k('menu');await p.waitForTimeout(500);ok((await st()).id===7,'lobby shows the picked hero');await play();await p.evaluate(()=>{window.__shQ=null;});
await k('menu');await p.waitForTimeout(150);ok((await st()).on===null,'opening the menu again does not replay the entrance');
const bx=await p.evaluate(()=>{const r=document.querySelector('.mstageB').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*.6];});
await p.mouse.click(...bx);await p.waitForTimeout(120);let s=await st(),say=await p.evaluate(()=>(document.querySelector('.mSay.now')||{}).textContent);ok(s.on==='tap'&&!!say,'real tap: '+s.on+' "'+say+'"');
for(let i=0;i<6;i++){await p.waitForTimeout(240);await p.mouse.click(...bx);s=await st();if(s.on==='pest')break;}say=await p.evaluate(()=>(document.querySelector('.mSay.now')||{}).textContent);ok(s.on==='pest'&&say===await p.evaluate(()=>G3.hiN[7].x),'five quick taps: "'+say+'"');
await p.evaluate(()=>G3.show(document.getElementById('mStage'),7,0,{menu:true,acts:['victory']}));ok((await st()).on===null,'victory screen keeps its own moves');
await p.evaluate(()=>{window.__HI=0;G3.show(document.getElementById('mStage'),3,0,{menu:true});});ok((await st()).on===null,'kill switch');
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);})();
