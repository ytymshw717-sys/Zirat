// v139: the privacy notice and the side buttons never touch PLAY; end screens show every line; monsters have eyes + outline, eyes widen before a hit.
const {chromium}=require('playwright'),path=require('path');const F='file://'+path.resolve(__dirname,'..','index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const ok=(c,n,x)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',n,x===undefined?'':JSON.stringify(x));};
const click=(pg,a)=>pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);
for(const [w,h] of [[667,375],[915,412],[390,844],[844,390]]){await (async()=>{const pg=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),er=[];pg.on('pageerror',e=>er.push(''+e));
 await pg.addInitScript(()=>{window.__ckTest=1;const st=window.setTimeout;window.setTimeout=(f,t,...a)=>st(f,t===9000?600000:t,...a);});await pg.goto(F);await pg.waitForTimeout(3000);for(const a of ['legal','menu']){await click(pg,a);await pg.waitForTimeout(600);}
 await pg.waitForSelector('#ckN',{timeout:45000});await pg.waitForTimeout(700);
 const r=await pg.evaluate(()=>{const R=e=>e.getBoundingClientRect(),X=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;const p=R([...document.querySelectorAll('#ov [data-a="play"]')].filter(e=>e.offsetWidth)[0]);return {note:X(R(document.getElementById('ckN')),p),side:[...document.querySelectorAll('#ov .mside button')].filter(e=>X(R(e),p)).map(e=>e.className)};});
 ok(!r.note&&!r.side.length&&!er.length,'menu '+w+'x'+h,[r,er]);
 if(w!==844)return pg.close();
 await click(pg,'play');await pg.waitForFunction(()=>window.__arena().state==='play'&&G3.r3dbg()&&G3.r3dbg().sc,null,{timeout:60000});await pg.waitForTimeout(1500);
 const e=await pg.evaluate(async()=>{const Q=window.__arena(),p=Q.ps0();p.inv=3;Q.enemies.length=0;const T=['grunt','tank','fast','archer','shaman','bomber'];T.forEach((t,i)=>Q.enemies.push({t,x:p.x-140+i*55,y:p.y-90,r:13,hp:5,maxhp:5,state:'chase',wind:0,cd:99,stun:99,kx:0,ky:0,flash:0,dir:1,walk:0,speed:0}));const L=Q.enemies.slice();await new Promise(r=>setTimeout(r,900));const G=G3.r3dbg().ents;return L.map(x=>{const v=G.get(x);return v&&v.fc?[+v.fc.E.position.z.toFixed(2),v.mesh.children.length]:null;});});
 ok(e.length===6&&e.every(x=>x&&x[0]>0&&x[1]>=1),'monster faces',e);
 await pg.evaluate(()=>{window.__arena().enemies.length=0;for(let k=0;k<6000&&window.__arena().state==='play';k++){const Q=window.__arena();Q.ps0().hp=1;Q.sim(1,1/30);}});await pg.waitForFunction(()=>document.querySelector('#ov .lsP'),null,{timeout:30000}).catch(()=>{});await pg.waitForTimeout(1200);
 const l=await pg.evaluate(()=>{const p=document.querySelector('#ov .lsP');if(!p)return null;const s=document.createElement('i');const G=document.querySelector('.lsG').getBoundingClientRect(),k=[...p.children],z=k[k.length-1].getBoundingClientRect(),w=document.querySelector('.wkEnd');return {t:p.innerText,n:k.length,last:z.bottom,btn:G.top,wk:w&&w.getBoundingClientRect().top};});
 ok(l&&l.last<=l.btn+2&&(!l.wk||l.wk>l.btn),'defeat screen lines above the button',l);await pg.close();})();}
await b.close();process.exit(bad?1:0);})();
