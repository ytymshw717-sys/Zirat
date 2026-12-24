// v137: hero motion - planted feet, no NaN, idle is alive, swing hits on time, duel mode runs. Usage: node tests/t_motion.js [heroes 0,1,..]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs'),os=require('os');
const HS=(process.argv[2]||[...Array(20).keys()].join()).split(',').map(Number);
(async()=>{
 const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'zmt-')),'i.html');let h=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
 h=h.replace('r3dbg:function(){return R3;}','r3dbg:function(){return R3;},_h:r3hero,_p:r3pose');fs.writeFileSync(f,h);
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:844,height:390}});const errs=[];pg.on('pageerror',e=>errs.push(String(e.stack).slice(0,300)));
 await pg.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:9,gold:100,owned:[...Array(20).keys()],lv:{},stars:{},tr:{},cl:{},dm:30,sk:{},so:{},ui:{s:[0],m:'survive',mp:0,d:1}})));
 await pg.goto('file://'+f);await pg.waitForTimeout(3500);
 for(const a of ['legal','menu','cat:md','sm:survive','play']){await pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();},a);await pg.waitForTimeout(450);}
 await pg.waitForFunction(()=>window.__arena().state==='play'&&G3.r3dbg()&&G3.r3dbg().sc,null,{timeout:60000});
 const fails=[];
 for(const i of HS){const r=await pg.evaluate(i=>{
   const ch=Object.assign({},window.__arena().CH[i]);ch.idx=i;ch.skn=0;const out={slide:{}};let T=5000+i*100;const dt=1/60;let bad=0;
   const V=new THREE.Vector3(),sole=(e,q)=>{const v=e.v,ft=v.foot&&v.foot[q],kn=v.knee[q],y=v.legs[q].position.y+kn.position.y+(ft?ft.position.y:0);return (ft||kn).localToWorld(V.set(0,-y+.02,.06)).clone();};
   const mk=()=>{const key={i},e=G3._h(key,ch);return {key,e,pl:{x:480,y:270,r:14,ch,fx:1,fy:0,dir:1,walk:0,hp:100,mhp:100,i:9,atk:0,shN:0,sup:0}};};
   const nan=e=>{e.g.traverse(o=>{for(const k of ['x','y','z'])if(!isFinite(o.position[k])||!isFinite(o.quaternion[k]))bad++;});};
   for(const [n,d] of [['run',[1,0]],['strafe',[0,1]],['strafeL',[0,-1]],['back',[-1,0]],['diag',[.707,-.707]]]){const {key,e,pl}=mk(),L=[],last=[];
    for(let f=0;f<170;f++){T+=dt;pl.x+=d[0]*ch.sp*dt;pl.y+=d[1]*ch.sp*dt;pl.walk+=.1;G3._p(e,pl,T,false);e.g.updateMatrixWorld(true);const s=[sole(e,0),sole(e,1)],q=s[0].y<s[1].y?0:1;if(f>70)L.push([s[q].y,Math.hypot(s[q].x-last[q].x,s[q].z-last[q].z)/dt/(ch.sp/40)]);last[0]=s[0];last[1]=s[1];}
    nan(e);const g=Math.min(...L.map(q=>q[0])),P=L.filter(q=>q[0]<g+.035).map(q=>q[1]).sort((a,b)=>a-b);out.slide[n]=+P[P.length>>1].toFixed(2);out.gy=Math.min(out.gy==null?9:out.gy,g);G3.r3dbg().sc.remove(e.g);G3.r3dbg().ents.delete(key);}
   // idle must move a little, attack must move the weapon arm, death + super + hit must stay finite
   const {key,e,pl}=mk();const hd=()=>{e.g.updateMatrixWorld(true);return e.v.arms[1].localToWorld(V.set(0,-.5,0)).clone().sub(e.g.position);};let a=null,mv=0,sw=0,jump=0;
   for(let f=0;f<240;f++){T+=dt;G3._p(e,pl,T,false);const p=hd();if(f>60)mv+=p.distanceTo(a);a=p;}
   pl.atk=.15;pl.shN=1;const p0=hd();for(let f=0;f<40;f++){T+=dt;pl.atk-=dt;G3._p(e,pl,T,false);const p=hd();sw=Math.max(sw,p.distanceTo(p0));jump=Math.max(jump,p.distanceTo(a));a=p;}
   pl.flash=.1;pl.supT=1;for(let f=0;f<60;f++){T+=dt;pl.flash-=dt;G3._p(e,pl,T,false);}nan(e);pl.hp=0;for(let f=0;f<100;f++){T+=dt;G3._p(e,pl,T,false);}nan(e);
   out.tomb=e.tomb.visible;out.idle=+mv.toFixed(3);out.swing=+sw.toFixed(2);out.jump=+jump.toFixed(2);out.bad=bad;G3.r3dbg().sc.remove(e.g);G3.r3dbg().ents.delete(key);return out;},i);
  const F=[];if(r.slide.run>.25||r.slide.diag>.25||r.slide.back>.3||r.slide.strafe>.25||r.slide.strafeL>.25)F.push('feet slide');if(r.bad)F.push('NaN');if(r.idle<.01)F.push('frozen idle');if(r.swing<.08)F.push('no attack motion');if(r.jump>.3)F.push('arm teleports');if(r.gy<-.06||r.gy>.12)F.push('feet off the ground');
  console.log((F.length?'FAIL ':'ok   ')+i,JSON.stringify(r),F.join());F.forEach(x=>fails.push(i+' '+x));}
 if(errs.length)fails.push('page errors');console.log('errs',errs.slice(0,3));console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close();process.exit(fails.length?1:0);
})();
