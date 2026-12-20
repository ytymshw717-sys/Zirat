// v118: adaptive music engine — runs, follows state/boss, levels sane (offline render)
const {chromium}=require('playwright');const path=require('path');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},ui:{s:[0],m:'boss',mp:0,d:1}})));
 await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
 const click=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(450);};
 let fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
 await pg.mouse.click(400,200);await click('legal');await click('menu');await pg.waitForTimeout(1500);
 const m0=await pg.evaluate(()=>window.__mus());console.log('menu',JSON.stringify(m0));ok(m0.th==='menu'&&m0.st>0&&!m0.err,'menu music not running');
 for(const a of ['cat:md','sm:boss','play'])await click(a);
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
 await pg.evaluate(()=>{window.__bot0=p=>({x:0,y:0,a:false,s:false,u:false,g:false});});
 await pg.waitForTimeout(5000);
 const m1=await pg.evaluate(()=>window.__mus());console.log('boss mode',JSON.stringify(m1));ok(m1.th==='boss'&&m1.int>.6&&!m1.err,'boss theme not playing');
 // offline render of every theme at full intensity: peak + rms
 const lv=await pg.evaluate(async()=>{const out={};const ks=['valley','dune','ice','lava','jungle','bay','candy','shadow','neon','boss','menu'];
  for(const k of ks){const oc=new OfflineAudioContext(2,44100*4,44100);const o=window.__sfxT.use(oc);try{window.__musRender(k,oc,1);}finally{}const buf=await oc.startRendering();window.__sfxT.back(o);window.__musRestore();
   const d=buf.getChannelData(0);let pk=0,ss=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a;ss+=d[i]*d[i];}out[k]=[+pk.toFixed(2),+Math.sqrt(ss/d.length).toFixed(3)];}
  return out;});
 console.log('levels [peak,rms]',JSON.stringify(lv));
 for(const k in lv){ok(lv[k][0]<.95,'clipping '+k);ok(lv[k][1]>.01,'too quiet '+k);}
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
