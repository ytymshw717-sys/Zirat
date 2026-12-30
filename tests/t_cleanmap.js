// v141 clean lotus map: same layout as the old look, not heavier, other maps untouched. node tests/t_cleanmap.js
const {chromium}=require('playwright'),path=require('path');const FILE='file://'+path.resolve(__dirname,'..','index.html');
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const run=async(map,clean)=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(m.text().slice(0,200));});
 await p.addInitScript(cl=>{window.__noIntro=1;if(!cl)window.__CLEAN=0;localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},g1:1,st:{g:3},ui:{s:[0],m:'team',mp:0,d:1}}));},clean);
 await p.goto(FILE);await p.waitForTimeout(3000);const k=a=>p.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');if(e)e.click();},a);
 for(const a of ['legal','menu','cat:md','sm:team']){await k(a);await p.waitForTimeout(300);}
 await p.evaluate(i=>window.__setMap(i),map);await k('play');await p.waitForFunction(()=>window.__arena().state==='play');await p.waitForTimeout(3500);
 const r=await p.evaluate(()=>{const R=G3.r3dbg(),A=window.__arena();let v=0,m=0,col='';R.og.traverse(o=>{if(o.isMesh){m++;v+=o.geometry.attributes.position.count/3;const a=o.geometry.attributes.color;if(a)for(let i=0;i<a.array.length;i+=997)col+=a.array[i].toFixed(2);}});
  const sig=R.sun.position.toArray().map(x=>x.toFixed(2)).join()+'|'+R.hemi.intensity+'|'+R.sun.intensity;
  return {wi:R.cwi,bush:JSON.stringify(A.bushes||0),obs:JSON.stringify((A.obs||[]).filter(o=>!o.br).map(o=>[o.x,o.y,o.r,o.k])),tri:Math.round(v),mesh:m,sig:sig,col:col.length+':'+col.slice(0,400)};});
 r.errs=errs;await c.close();return r;};
const [n,o]=await Promise.all([run(9,1),run(9,0)]),[a,z]=await Promise.all([run(8,1),run(8,0)]);
ok(n.wi===9,'the match is on the lotus arena');ok(n.obs===o.obs&&n.obs.length>500,'walls, sizes and places are identical to the old look');
ok(n.bush===o.bush,'hiding places are identical');ok(n.sig!==o.sig,'new light is on');console.log('     static map: old '+o.mesh+' meshes / '+o.tri+' triangles, new '+n.mesh+' / '+n.tri);ok(n.mesh<=o.mesh&&n.tri<o.tri*1.5,'not heavier');
ok(a.obs===z.obs&&a.sig===z.sig&&a.tri===z.tri&&a.mesh===z.mesh&&a.col===z.col,'temple garden (another map) is unchanged');
for(const [q,m] of [[n,'lotus new'],[o,'lotus old'],[a,'temple']])ok(!q.errs.length,'no errors: '+m+' '+q.errs.join('|'));
await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);})();
