// usage: node t_nav.js file.html [trialsPerMap] [type: grunt|boss|archer]
const {chromium}=require('playwright');
const FILE=process.argv[2],N=+(process.argv[3]||10),TYPE=process.argv[4]||'grunt';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const res=[];let tot=0,ok=0;
 for(let m=+(process.env.M0||0);m<+(process.env.M1||11);m++){
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await pg.goto('file://'+FILE);await pg.waitForTimeout(3500);
  const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(500);};
  await clk('legal');await clk('menu');await clk('maps');await clk('mp:'+m);await clk('cat:md');await clk('sm:'+(TYPE==='boss'?'boss':'survive'));await clk('play');
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
  await pg.waitForTimeout(500);
  const r=await pg.evaluate(([N,TYPE])=>{
   let a=window.__arena();const tpl=Object.assign({},(TYPE==='boss'&&a.enemies.find(q=>q.t==='boss'))||a.enemies[0]);const obs=a.obs.slice();
   let seed=12345+obs.length;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
   const segD=(ax,ay,bx,by,px,py)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,u=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;return Math.hypot(ax+dx*u-px,ay+dy*u-py);};
   const free=(x,y,pr)=>x>40&&x<920&&y>40&&y<500&&obs.every(o=>Math.hypot(x-o.x,y-o.y)>o.r+pr+6);
   const pr=tpl.r*.8;let out={m:0,n:0,ok:0,fails:[],tt:[]};
   let tries=0;
   while(out.n<N&&tries++<4000){
    const ax=40+rnd()*880,ay=40+rnd()*460,bx=40+rnd()*880,by=40+rnd()*460,d=Math.hypot(ax-bx,ay-by);
    if(d<250||d>450||!free(ax,ay,pr)||!free(bx,by,pr))continue;
    if(!obs.some(o=>segD(ax,ay,bx,by,o.x,o.y)<o.r+pr))continue;
    a=window.__arena();const p=a.ps[0];p.x=bx;p.y=by;p.hp=p.mhp=1e9;p.inv=1e9;
    const e=Object.assign({},tpl);e.x=ax;e.y=ay;e.hp=e.maxhp=1e9;e.cd=99;e.stun=0;e.state='chase';e.hid=false;e.ghost=false;e.ms=1;e.sv=1;e.wp=rnd()*6;e.avT=0;
    
    if(TYPE==='archer'){e.t='archer';e.r=13;}
    a.enemies.length=0;a.enemies.push(e);
    let best=1e9,t=0,hit=-1;
    for(let s=0;s<30&&hit<0;s++){a=window.__arena();a.sim(20,1/30);const q=a.enemies[0];if(!q)break;const dd=Math.hypot(q.x-bx,q.y-by);best=Math.min(best,dd);t+=20;if(dd<(TYPE==='archer'?190:tpl.r+30))hit=t;}
    out.n++;if(hit>=0){out.ok++;out.tt.push(hit);}else out.fails.push([Math.round(ax),Math.round(ay),Math.round(bx),Math.round(by),Math.round(best)]);
   }
   return out;},[N,TYPE]);
  r.m=m;r.errs=errs.slice(0,2);tot+=r.n;ok+=r.ok;
  const avg=r.tt.length?Math.round(r.tt.reduce((x,y)=>x+y,0)/r.tt.length):0;
  console.log('map',m,'ok',r.ok+'/'+r.n,'avg steps',avg,'fails',JSON.stringify(r.fails.slice(0,3)),r.errs.length?r.errs:'');
  await c.close();
 }
 console.log('TOTAL',ok+'/'+tot);await b.close();})();
