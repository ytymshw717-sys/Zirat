// Forces the graphics tier switch mid-fight (mid, then low) and asserts the screen never goes dark.
const {chromium}=require('playwright');
const FILE=process.argv[2]||'/home/user/Zirat/index.html';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:3});const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file://'+FILE);await pg.waitForTimeout(4500);
 for(const a of ['legal','menu','cat:md','sm:survive','play'])await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a),await pg.waitForTimeout(500);
 await pg.waitForFunction(()=>window.__arena().state==='play');await pg.waitForTimeout(2500);
 const cdp=await c.newCDPSession(pg);const frames=[];
 cdp.on('Page.screencastFrame',async e=>{frames.push({t:e.metadata.timestamp*1000,d:e.data});try{await cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId});}catch(x){}});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:40,everyNthFrame:1});
 await pg.waitForTimeout(1500);const g0=await pg.evaluate(()=>window.__gq());
 await pg.evaluate(()=>window.__gqForce('mid'));await pg.waitForTimeout(3000);const g1=await pg.evaluate(()=>window.__gq());
 await pg.evaluate(()=>window.__gqForce('low'));await pg.waitForTimeout(3500);const g2=await pg.evaluate(()=>window.__gq());
 await cdp.send('Page.stopScreencast');
 const br=await pg.evaluate(async(fr)=>{const out=[];for(const f of fr){const img=new Image();img.src='data:image/jpeg;base64,'+f;await img.decode();const c=document.createElement('canvas');c.width=40;c.height=20;const x=c.getContext('2d');x.drawImage(img,0,0,40,20);const d=x.getImageData(0,0,40,20).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];out.push(Math.round(s/(d.length/4)/3));}return out;},frames.map(f=>f.d));
 const fs=require('fs');fs.mkdirSync('force',{recursive:true});fs.writeFileSync('force/last.jpg',Buffer.from(frames[frames.length-1].d,'base64'));
 const mn=Math.min(...br),i=br.indexOf(mn);fs.writeFileSync('force/min.jpg',Buffer.from(frames[i].d,'base64'));
 console.log('tiers',g0&&g0.tier,g0&&g0.pr,'->',g1.tier,g1.pr,'->',g2.tier,g2.pr,g2.shadows);
 console.log('frames',frames.length,'brightness min',mn,'max',Math.max(...br),'first',br[0]);
 const ok=g1.tier==='mid'&&g2.tier==='low'&&mn>br[0]*0.6;console.log(ok?'PASS':'FAIL','errs',errs);process.exitCode=ok?0:1;await b.close();
})();
