// Zirat audit: for every mode, start it, screenshot, fast-forward, record state. Usage: node audit.js <html> <outdir> [modes comma list]
const {chromium}=require('playwright');
const fs=require('fs');
const FILE=process.argv[2]||'/home/user/zirat/index.html';
const OUT=process.argv[3]||'/tmp/claude-0/s/933532899280/scratchpad/audit/';
fs.mkdirSync(OUT,{recursive:true});
const MODES=(process.argv[4]||'survive,team,siege,boss,heist,gems,hot,ball,show').split(',');
const VPS=[['land',{width:844,height:390}],['port',{width:390,height:844}]];
const MAP=process.env.MAP;
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const res=[];
 for(const m of MODES){
  for(const [vn,vp] of VPS){
   const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true,deviceScaleFactor:1});
   const pg=await c.newPage();const errs=[];
   pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
   const r={mode:m,vp:vn};
   try{
    await pg.goto('file://'+FILE);await pg.waitForTimeout(5000);
    for(const a of (MAP!=null&&MAP!==''?['legal','menu','maps','mp:'+MAP,'cat:md']:['legal','menu','cat:md'])){await pg.evaluate((a)=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(800);}
    r.hasBtn=await pg.evaluate((m)=>!!document.querySelector('[data-a="sm:'+m+'"]'),m);
    await pg.evaluate((m)=>{const e=document.querySelector('[data-a="sm:'+m+'"]');e&&e.click();},m);
    await pg.waitForTimeout(500);
    r.hasPlay=await pg.evaluate(()=>!!document.querySelector('[data-a="play"]'));
    await pg.evaluate(()=>{const e=document.querySelector('[data-a="play"]');e&&e.click();});
    await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
    await pg.waitForTimeout(1200);
    r.start=await pg.evaluate(()=>{const a=window.__arena();return {wi:a.WI,st:a.state,mode:a.mode,hp:a.ps[0]&&a.ps[0].hp,en:a.enemies.length,bots:a.tb.length,wave:a.wave,goal:a.goal};});
    await pg.screenshot({path:OUT+(MAP||'r')+'_'+m+'_'+vn+'_start.png'});
    r.scroll=await pg.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
    if(vn==='land'){
     for(const n of [600,1800,3600]){
      r['sim'+n]=await pg.evaluate((n)=>{const a=window.__arena();const st=a.sim(n,1/30);const q=window.__arena();return {st,hp:q.ps[0]&&Math.round(q.ps[0].hp),en:q.enemies.length,bots:q.tb.length,wave:q.wave,score:q.score,coins:q.coins};},n);
      if(n===1800)await pg.screenshot({path:OUT+(MAP||'r')+'_'+m+'_'+vn+'_mid.png'});
      if(r['sim'+n].st!=='play')break;
     }
     await pg.waitForTimeout(800);
     r.endOv=await pg.evaluate(()=>{const o=document.getElementById('ov');return o&&!o.classList.contains('hide')?o.innerText.slice(0,80).replace(/\n/g,' | '):null;});
     await pg.screenshot({path:OUT+(MAP||'r')+'_'+m+'_'+vn+'_end.png'});
    }
   }catch(e){r.err=String(e).slice(0,160);}
   r.errs=errs.slice(0,3);
   console.log(JSON.stringify(r));res.push(r);
   await c.close();
  }
 }
 fs.writeFileSync(OUT+'result.json',JSON.stringify(res,null,1));
 await b.close();
})();
