const {chromium}=require('playwright');
const FILE=process.argv[2],OUT=process.argv[3];
const WORLDS=(process.argv[4]||'0,1,10').split(',').map(Number);
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const res=[];
 for(const [vn,vp] of (process.env.VP==='port'?[['port',{width:390,height:844}]]:[['land',{width:844,height:390}],['port',{width:390,height:844}]])){
 for(const wi of WORLDS){
  const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await pg.goto('file://'+FILE);await pg.waitForTimeout(4000);
  const clk=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(600);};
  await clk('legal');await clk('menu');await clk('maps');await clk('mp:'+wi);await clk('cat:md');await clk('sm:survive');await clk('play');
  await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
  await pg.waitForTimeout(1000);
  for(const zm of [0.86,1,1.4]){
   const rows=[];
   for(const [x,y,nm] of [[40,40,'TL'],[920,40,'TR'],[40,500,'BL'],[920,500,'BR'],[480,270,'C']]){
    await pg.evaluate(([zm,x,y])=>{window.__TN=window.__TN||{};window.__TN.zm=zm;window.__TN.zmI=1;const a=window.__arena();a.ps[0].x=x;a.ps[0].y=y;a.enemies.length=0;},[zm,x,y]);
    await pg.waitForTimeout(1500);
    const r=await pg.evaluate(()=>{const p=window.__arena().ps[0];const q=window.G3.r3proj(p.x,p.y,0);const cv=document.getElementById('cv');return {sx:Math.round(q[0]),sy:Math.round(q[1]),vis:q[2],w:cv.clientWidth,h:cv.clientHeight,z:window.__camDbg().zm};});
    const inside=r.sx>20&&r.sx<r.w-20&&r.sy>20&&r.sy<r.h-20;
    rows.push(nm+':'+(inside?'ok':'OFF')+'('+r.sx+','+r.sy+')');
    if(nm==='C'||nm==='TL')await pg.screenshot({path:OUT+'/z_'+vn+'_w'+wi+'_'+zm+'_'+nm+'.png'});
   }
   res.push(vn+' w'+wi+' zoom '+zm+' -> '+rows.join(' '));
  }
  res.push(vn+' w'+wi+' errs '+(errs.join('|')||'none'));
  await c.close();
 }}
 console.log(res.join('\n'));
 await b.close();})();
