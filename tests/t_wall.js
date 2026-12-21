// v129: enemies must route around a wall to reach a hero hiding behind it (regression: v123 flank/ring goal parked them at the wall)
const {chromium}=require('playwright');const path=require('path');const FILE=process.argv[2]||path.resolve(__dirname,'..','index.html');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.addInitScript(()=>{if(sessionStorage.getItem('seed'))return;sessionStorage.setItem('seed','1');localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},g1:1,ui:{s:[0],m:'survive',mp:3,d:1}}));});
 await pg.goto('file://'+FILE);await pg.waitForTimeout(3500);
 const click=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(450);};
 for(const a of ['legal','menu','cat:md','sm:survive','play'])await click(a);
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
 const fails=[];
 // three layouts: straight wall, L-shaped corner, wall with the hero right against it
 const L=[{n:'wall',w:[[600,120,600,420]],h:[660,270],e:[[420,200],[400,300],[440,380]]},
          {n:'corner',w:[[560,140,560,400],[560,140,760,140]],h:[640,220],e:[[380,250],[420,330],[500,60]]},
          {n:'hug',w:[[600,150,600,390]],h:[628,270],e:[[480,240],[470,300],[500,330]]}];
 for(const lay of L){
  const r=await pg.evaluate(lay=>{const A=window.__arena(),p=A.ps[0];window.__bot0=q=>({x:0,y:0,a:false,s:false,u:false,g:false});window.__aiWave(6);
   const O=window.__obs();O.length=0;for(const w of lay.w){const n=Math.ceil(Math.hypot(w[2]-w[0],w[3]-w[1])/30);for(let i=0;i<=n;i++)O.push({k:'blk',x:w[0]+(w[2]-w[0])*i/n,y:w[1]+(w[3]-w[1])*i/n,r:17});}
   const Q=window.__arena();Q.enemies.length=0;
   for(const q of lay.e)Q.enemies.push({t:'grunt',x:q[0],y:q[1],r:13,hp:50,maxhp:50,state:'chase',wind:0,cd:.5,stun:0,kx:0,ky:0,flash:0,dir:1,walk:0,speed:58,noted:1});
   p.mhp=p.hp=99999;let hit=0,best=[];
   for(let f=0;f<300;f++){p.x=lay.h[0];p.y=lay.h[1];p.inv=0;const h0=p.hp;Q.sim(1,1/30);if(p.hp<h0)hit++;}
   const dd=Q.enemies.map(e=>Math.round(Math.hypot(e.x-p.x,e.y-p.y)));return {hit,dd};},lay);
  const near=r.dd.filter(d=>d<70).length;console.log(lay.n,JSON.stringify(r),'near',near);
  if(near<2||r.hit<1)fails.push(lay.n+': enemies did not get round the wall');
 }
 console.log('errs',errs);if(errs.length)fails.push('page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
