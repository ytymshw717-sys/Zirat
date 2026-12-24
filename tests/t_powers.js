// v134 run powers: the pick opens after a wave, pausing cannot skip it, every power does what its card says, roots give their bonus, no picks in team mode, everything resets on a new run.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,x===undefined?'':JSON.stringify(x));};
const open=async()=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),pg=await c.newPage();pg.on('pageerror',e=>ok('no js error',false,String(e)));
await pg.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,gold:100,owned:[0,1,3],lv:{},stars:{},tr:{},xp:0,g1:1,lt1:1,ck:1,ui:{s:[0],m:'survive',mp:0,d:1}})));
await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
pg.cl=a=>pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();return !!e;},a);await pg.cl('legal');await pg.cl('menu');await pg.waitForTimeout(400);
pg.st=()=>pg.evaluate(()=>window.__arena().state);return pg;};
await Promise.all([(async()=>{const pg=await open();await pg.cl('play');await pg.waitForTimeout(600);
 const clear=()=>pg.evaluate(()=>{for(let k=0;k<120&&__arena().state==='play';k++){const Q=__arena();Q.ps0().inv=5;Q.enemies.forEach(e=>e.hp=0);Q.sim(4,1/30);}return __arena().state;});
 await clear();let k=await pg.evaluate(()=>__pk());ok('pick opens after wave 1',k.open&&k.L.length===3&&new Set(k.L.map(x=>x[0])).size===3,k.L);
 await pg.keyboard.press('Escape');await pg.waitForTimeout(150);ok('escape does not skip the pick',(await pg.evaluate(()=>__pk().open))&&await pg.st()==='pause');
 const sz=await pg.evaluate(()=>[...document.querySelectorAll('.pkC')].map(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.width>140;}));ok('3 cards fully on screen',sz.length===3&&sz.every(Boolean));
 await pg.cl('pk3:1');k=await pg.evaluate(()=>__pk());ok('pick taken, game goes on',k.n===1&&!k.open&&await pg.st()==='play');
 await pg.evaluate(()=>{for(let i=0;i<11;i++){}});for(let w=0;w<13;w++){if(await clear()!=='pause')break;await pg.cl('pk3:0');}k=await pg.evaluate(()=>__pk());ok('14 waves: all 12 powers taken, then extras',Object.keys(k.o).length===12&&k.n===14,k.n);
 await pg.evaluate(()=>{const e=document.createElement('button');e.dataset.a='go';document.getElementById('ov').appendChild(e);__arena().ps0().hp=1;});await pg.context().close();})(),
(async()=>{const pg=await open();await pg.cl('play');await pg.waitForTimeout(600);
 const R=await pg.evaluate(()=>{Math.random=()=>.5;/* no lucky heals or crits */const Q=()=>__arena(),o={};Q().obs.length=0;Q().bushes.length=0;window.__bot0=()=>({x:0,y:0,a:false});window.__pkHold=1;const p=Q().ps0();
  const mk=(dx,hp)=>{const e={t:'grunt',x:p.x+dx,y:p.y,r:13,hp:hp,maxhp:hp,state:'chase',wind:0,cd:99,stun:99,kx:0,ky:0,flash:0,dir:1,walk:0,speed:50};Q().enemies.push(e);return e;};
  const reset=()=>{Q().enemies.length=0;const d=mk(0,9999);d.x=p.x>480?60:900;d.y=60;d.stun=1e9;};/* a far sleeping enemy keeps the wave open */const atk=n=>{window.__bot0=()=>({x:0,y:0,a:true});Q().sim(n,1/30);window.__bot0=()=>({x:0,y:0,a:false});};
  __pkGive('f1');reset();let a=mk(60,.1),c=mk(95,50);atk(20);o.f1=a.hp<=0&&c.hp<50;
  __pkGive('f3');reset();a=mk(60,500);atk(12);o.f3=a.poi>0;Q().sim(150,1/30);o.f3end=!(a.poi>0);
  p.hp=p.mhp;const m0=p.mhp;__pkGive('g1');o.g1=p.mhp===m0+30;
  __pkGive('b1');reset();a=mk(60,5000);c=mk(60,5000);c.y+=150;const h=c.hp;atk(200);o.b1=c.hp<h;
  __pkGive('g3');reset();p.hp=20;a=mk(60,.1);atk(20);o.g3=p.hp===23;
  __pkGive('g2');o.root=__pk().o.g1&&__pk().o.g2&&__pk().o.g3&&true;o.saved=__arena().sv.st.pr===1&&!!__arena().sv.pf.g;
  reset();p.hp=1;p.inv=0;const f=Object.assign(mk(20,900),{stun:0,cd:0,speed:80});for(let i=0;i<300&&!__pk().rev&&Q().state==='play';i++)Q().sim(1,1/30);o.revive=__pk().rev===1&&p.hp>1&&Q().state==='play';
  p.hp=1;p.inv=0;for(let i=0;i<900&&Q().state==='play';i++){p.hp=Math.min(1,p.hp);Q().sim(1,1/30);}o.once=Q().state==='over';return o;});
 for(const k in R)ok('power '+k,R[k]);await pg.waitForTimeout(600);await pg.cl('go');await pg.waitForTimeout(400);const k=await pg.evaluate(()=>__pk());ok('new run starts without powers',k.n===0&&!Object.keys(k.o).length);await pg.context().close();})(),
(async()=>{const pg=await open();await pg.cl('cat:md');await pg.waitForTimeout(400);await pg.cl('sm:team');await pg.waitForTimeout(300);await pg.cl('play');await pg.waitForTimeout(900);await pg.evaluate(()=>{__arena().sim(600,1/30);});ok('no picks in team mode',!(await pg.evaluate(()=>__pk().open||__pk().n)));await pg.context().close();})()]);
await b.close();process.exit(bad?1:0);})();
