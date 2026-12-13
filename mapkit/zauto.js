const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await pg.goto('file:///home/user/main_work/index97.html');await pg.waitForTimeout(4000);
 const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(600);};
 await clk('legal');await clk('menu');await clk('maps');await clk('mp:0');await clk('cat:md');await clk('sm:survive');await clk('play');
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
 await pg.waitForTimeout(1500);
 await pg.evaluate(()=>{window.__tpl=Object.assign({},window.__arena().enemies[0]);});
 const out={};
 const put=(n,list)=>pg.evaluate(([n,list])=>{const a=window.__arena(),p=a.ps[0];p.x=480;p.y=270;p.hp=p.mhp;const keep=Object.assign({},window.__tpl);a.enemies.length=0;list.forEach((q,i)=>{const e=Object.assign({},keep);e.t=q[2]||'grunt';e.x=480+q[0];e.y=270+q[1];e.hp=50;e.maxhp=50;e.stun=99;e.speed=0;e.cd=99;e.wind=0;e.state='idle';a.enemies.push(e);});},[n,list]);
 const rd=()=>pg.evaluate(()=>{const d=window.__camDbg();return {target:+d.target.toFixed(3),zm:+d.zm.toFixed(3)};});
 await put('idle',[]);await pg.waitForTimeout(2500);out.idle=await rd();
 await put('six',[[100,0],[-100,20],[80,80],[-60,-90],[150,40],[-140,-60]]);await pg.waitForTimeout(3500);out.six_near=await rd();
 await put('boss',[[200,0,'boss']]);await pg.waitForTimeout(3500);out.boss=await rd();
 await put('duel',[[60,0]]);await pg.waitForTimeout(3500);out.duel=await rd();
 // the camera button cycles auto -> close -> far
 for(const n of ['close','far','auto']){await pg.evaluate(()=>document.getElementById('zCzB').click());await pg.waitForTimeout(3500);out['btn_'+n]=await rd();}
 out.errs=errs.slice(0,3);console.log(JSON.stringify(out));
 await b.close();})();
