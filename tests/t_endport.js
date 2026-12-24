// v131: win/lose screens. Portrait: big readable text and buttons, nothing overlapping. Landscape: no regression.
// Usage: node tests/t_endport.js [outDir]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const out=process.argv[2]||'force';fs.mkdirSync(out,{recursive:true});
const V={p390:[390,844],p320:[320,568],p430:[430,932],tab:[768,1024],land:[844,390]};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let bad=0;
 const run=async(v,win)=>{
  const c=await b.newContext({viewport:{width:V[v][0],height:V[v][1]},hasTouch:true,isMobile:true}),pg=await c.newPage(),errs=[];
  pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await pg.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,gold:100,owned:[0],lv:{},stars:{},tr:{},xp:0,g1:1,ui:{s:[0],m:'team',mp:0,d:1}})));
  await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
  const click=async a=>{const ok=await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();return !!e;},a);await pg.waitForTimeout(500);return ok;};
  for(const a of ['legal','menu','cat:md','sm:team','play'])await click(a);
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:60000});
  const st=await pg.evaluate(win=>{const A=window.__arena();A.tko[win?0:1]=99;for(let k=0;k<300&&A.sim(1,1/30)==='play';k++);return window.__arena().state;},win);
  await pg.waitForTimeout(3500);
  const name=v+(win?'_win':'_lose');await pg.screenshot({path:path.join(out,'end_'+name+'.png')});
  const r=await pg.evaluate(()=>{const R=[],W=innerWidth,H=innerHeight,port=H>W;const els=[...document.querySelectorAll('#ov .vsA button,#ov .lsP,#ov .vsP')].map(e=>({n:e.dataset.a||e.className,b:e.getBoundingClientRect(),btn:e.tagName==='BUTTON',e}));
   for(const x of els){const b=x.b;if(b.left<0||b.top<0||b.right>W||b.bottom>H)R.push('off screen '+x.n);
    if(port){if(x.btn&&(b.height<44||b.width<96))R.push('small '+x.n+' '+b.width+'x'+b.height);
     x.e.querySelectorAll('b,small').forEach(t=>{if(parseFloat(getComputedStyle(t).fontSize)<14)R.push('tiny text '+t.textContent);});}
    if(x.btn&&port){const t=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);if(!t||!x.e.contains(t))R.push('covered '+x.n+' by '+(t&&t.className));}}
   if(port)for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=els[i].b,b=els[j].b;if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)R.push('overlap '+els[i].n+'/'+els[j].n);}
   if(!els.length)R.push('no end screen');return R;});
  const again=await click('go');await pg.waitForTimeout(1200);const s2=await pg.evaluate(()=>window.__arena().state);
  if(!again||s2!=='play')r.push('play again failed: '+s2);if(errs.length)r.push(...errs);if(st!=='over')r.push('state '+st);
  if(r.length)bad++;console.log(r.length?'FAIL':'PASS',name,r.join('; '));await c.close();};
 const jobs=[];for(const v in V)for(const w of [false,true])jobs.push([v,w]);
 await Promise.all([0,1].map(async()=>{let j;while((j=jobs.shift()))try{await run(...j);}catch(e){bad++;console.log('FAIL',j,String(e).slice(0,200));}}));
 await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
})();
