// v124: new foes (+v128 sounds: heal chime, fuse lit + accelerating tick) — shaman heals allies and keeps distance; bomber fuses+explodes (hurts heroes and foes); killed early it only hurts foes; both render
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2]||'.';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const pg=await c.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await pg.addInitScript(()=>{if(sessionStorage.getItem('seed'))return;sessionStorage.setItem('seed','1');localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,quests:0,gold:100,owned:[0,1,2,3],lv:{},stars:{},tr:{},xp:0,cl:{},dm:30,sk:{},so:{},ui:{s:[0],m:'survive',mp:3,d:1}}));});
 await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
 const click=async a=>{await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(450);};
 for(const a of ['legal','menu','cat:md','sm:survive','play'])await click(a);
 await pg.waitForFunction(()=>window.__arena&&window.__arena().state==='play',null,{timeout:45000});
 let fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
 // v128: offline-render each new sound: audible and not clipping
 const snd=await pg.evaluate(async()=>{const r={};for(const k of ['heal','lit','fuse']){const oc=new OfflineAudioContext(2,44100,44100);const o=window.__sfxT.use(oc);let pk=0,rms=0;
   try{window.__sfxT.SFX[k](.01,.6,1,0);const b=await oc.startRendering();const a=b.getChannelData(0);for(let i=0;i<a.length;i++){pk=Math.max(pk,Math.abs(a[i]));rms+=a[i]*a[i];}rms=Math.sqrt(rms/a.length);}finally{window.__sfxT.back(o);}r[k]={pk:+pk.toFixed(3),rms:+rms.toFixed(4)};}
   window.__sndN={};for(const k of ['heal','lit','fuse']){const f=window.__sfxT.SFX[k];window.__sfxT.SFX[k]=function(){window.__sndN[k]=(window.__sndN[k]||0)+1;return f.apply(this,arguments);};}return r;});
 console.log('snd',JSON.stringify(snd));for(const k in snd)ok(snd[k].pk>.02&&snd[k].pk<.95,'sound '+k+' level '+snd[k].pk);
 const S=`const A=window.__arena(),p=A.ps[0];window.__bot0=q=>({x:0,y:0,a:false,s:false,u:false,g:false});p.x=480;p.y=270;
  const mk=(t,x,y,hp)=>({t:t,x:x,y:y,r:{grunt:13,shaman:12,bomber:11}[t],hp:hp,maxhp:hp,state:'chase',wind:0,cd:0,stun:0,kx:0,ky:0,flash:0,dir:1,walk:0,speed:{grunt:50,shaman:45,bomber:67}[t]});`;
 const ev=src=>pg.evaluate("(()=>{"+S+src+"})()");
 // shaman heals a hurt grunt, keeps distance
 const r1=await ev(`p.mhp=p.hp=99999;window.__aiWave(5);const Q=window.__arena();Q.enemies.length=0;const sh=mk('shaman',700,270,3),g=mk('grunt',740,300,6);g.hp=2;g.speed=0;Q.enemies.push(sh,g);
  for(let f=0;f<150;f++){p.x=480;p.y=270;Q.sim(1,1/30);}return {ghp:g.hp,d:Math.round(Math.hypot(sh.x-480,sh.y-270))};`);
 console.log('shaman',JSON.stringify(r1));ok(r1.ghp>2,'shaman did not heal');ok(r1.d>150,'shaman too close');
 await pg.screenshot({path:path.join(OUT,'foes_shaman.png')});
 // shaman flees when hero walks up
 const r2=await ev(`const Q=window.__arena();Q.enemies.length=0;const sh=mk('shaman',560,270,3);Q.enemies.push(sh);for(let f=0;f<45;f++){p.x=480;p.y=270;Q.sim(1,1/30);}return {d:Math.round(Math.hypot(sh.x-480,sh.y-270))};`);
 console.log('flee',JSON.stringify(r2));ok(r2.d>110,'shaman did not back off');
 // bomber reaches hero, fuses, explodes: hero hurt, nearby grunt hurt
 const r3=await ev(`p.mhp=p.hp=200;p.inv=0;const Q=window.__arena();Q.enemies.length=0;const bm=mk('bomber',640,270,1),g=mk('grunt',470,300,20);g.speed=0;Q.enemies.push(bm,g);let fused=0;
  for(let f=0;f<150;f++){p.x=480;p.y=270;p.inv=0;Q.sim(1,1/30);if(bm.fuse>0)fused=1;if(bm.hp<=0)break;}return {fused,dead:bm.hp<=0,php:p.hp,ghp:g.hp};`);
 console.log('bomber',JSON.stringify(r3));ok(r3.fused&&r3.dead,'bomber did not fuse/explode');ok(r3.php<200,'hero not hurt');ok(r3.ghp<20,'friendly fire missing');
 // killed early: only foes hurt
 const r4=await ev(`p.mhp=p.hp=200;p.inv=0;const Q=window.__arena();Q.enemies.length=0;const bm=mk('bomber',520,270,1),g=mk('grunt',540,290,20);g.speed=0;bm.speed=0;Q.enemies.push(bm,g);window.__hitE(0,5);Q.sim(2,1/30);return {php:p.hp,ghp:g.hp,dead:bm.hp<=0};`);
 console.log('early',JSON.stringify(r4));ok(r4.dead&&r4.php===200&&r4.ghp<20,'early kill wrong');
 // render both in 3D (no errors), spawn mix at wave 6
 const r5=await ev(`const Q=window.__arena();Q.enemies.length=0;Q.enemies.push(mk('shaman',560,220,3),mk('bomber',420,240,1));return 1;`);
 await pg.waitForTimeout(800);await pg.screenshot({path:path.join(OUT,'foes_both.png')});
 const sn=await pg.evaluate(()=>window.__sndN);console.log('played',JSON.stringify(sn));ok(sn.heal>=1&&sn.lit>=1&&sn.fuse>=1,'foe sounds not played');
 console.log('errs',errs);ok(!errs.length,'page errors');
 console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
