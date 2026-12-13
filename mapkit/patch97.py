# -*- coding: utf-8 -*-
import sys
src,out=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:90])
    s=s.replace(old,new)

# 1) zoom function (G3 module, right before r3frame)
rep("function r3frame(g){",
r'''/* v97 dynamic camera: ONE smoothed zoom scalar (1 = the old view) applied to camera distance AND height so the angle stays.
   Rule: base per mode and map, plus the hero (range, manual aim), plus nearby threats / boss / shrinking gas; clamped.
   Zooms out fast (to see what is coming), in slowly, with a dead band so single kills do not make the view pump. */
function r3zoom(g,t){
 var dt=Math.min(.05,Math.max(0,t-(R3.lt||t))),TN=window.__TN||{},p=g.ps&&g.ps[0],th=arenaTheme(g.WI),hi=!!(th.neon||th.fr);
 var base={survive:1,boss:1.04,siege:1.04,heist:1,gems:1.08,hot:1.08,ball:1.12,show:1.1,team:1.1,pvp:1.1,train:.96}[g.mode];if(base==null)base=1;
 var z=base*(hi||th.garden?1:1.08);   /* the nine low-camera maps show ~a third of the arena: start a little wider */
 if(p&&p.ch&&p.hp>0){
  var rg=p.ch.kind?p.ch.rng:80;z+=rg>=300?.1:rg>=230?.05:rg<=110?-.05:0;
  z+=.06*Math.max(0,Math.min(1,g.aim||0));   /* manual aim: see where the shot lands */
  var n=0,near=1e9,boss=0;(g.enemies||[]).forEach(function(e){if(e.hp<=0)return;var d=Math.hypot(e.x-p.x,e.y-p.y);if(d<300)n++;if(d<near)near=d;if(e.t==='boss'&&d<520)boss=1;});
  z+=n>=6?.1:n>=4?.06:n>=3?.03:0;if(boss)z+=.1;if(n<=2&&near<105)z-=.04;   /* a duel: lean in */
  if(g.mode==='show'&&g.gas)z+=Math.max(-.08,Math.min(.1,(g.gas.r-170)/1500));
 }
 if(g.st&&g.st!=='play'&&g.st!=='pause')z=.94;
 if(g.cz===1)z*=.88;else if(g.cz===2)z*=1.18;
 z=Math.max(.86,Math.min(R3.cam.aspect<1?1.18:1.4,z));
 if(typeof TN.zm==='number')z=TN.zm;
 if(R3.zm==null||R3.first||TN.zmI)R3.zm=z;
 else if(Math.abs(z-R3.zm)>.025)R3.zm+=(z-R3.zm)*(1-Math.exp(-dt/(z>R3.zm?.6:1.5)));
 R3.zt=z;window.__camZ=R3.zm;return R3.zm;}
window.__camDbg=function(){return R3?{zm:R3.zm,target:R3.zt,tx:R3.tx,tz:R3.tz,aspect:R3.cam.aspect}:null;};
function r3frame(g){''')

# 2) clamps follow the zoom (wider view => the target may roam less)
rep("var tx=Math.max(-6.5,Math.min(6.5,r3x(mx))),tz=Math.max(-3.6,Math.min(4.4,r3z(my)));if(arenaTheme(g.WI).neon||arenaTheme(g.WI).fr){tx=Math.max(-4.6,Math.min(4.6,tx));tz=Math.max(-2.2,Math.min(1.6,tz));}if(R3.cam.aspect<1)tz=Math.max(-1.6,Math.min(1.4,tz));",
    "var Zm=r3zoom(g,t),cs=Math.max(.3,Math.min(1.12,1-.6*(Zm-1)));var tx=Math.max(-6.5*cs,Math.min(6.5*cs,r3x(mx))),tz=Math.max(-3.6*cs,Math.min(4.4*cs,r3z(my)));if(arenaTheme(g.WI).neon||arenaTheme(g.WI).fr){tx=Math.max(-4.6*cs,Math.min(4.6*cs,tx));tz=Math.max(-2.2*cs,Math.min(1.6*cs,tz));}if(R3.cam.aspect<1){tz=Math.max(-1.6*cs,Math.min(1.4*cs,tz));tx=Math.max(-10,Math.min(10,r3x(mx)));}")
rep("D*=pk;H2*=pk;","D*=pk*Zm;H2*=pk*Zm;")

# 3) game passes the setting and manual-aim strength
rep("window.G3.r3frame({bushes:bushes,","window.G3.r3frame({cz:(sv.cfg&&sv.cfg.cz)|0,aim:aiming?aimP:0,bushes:bushes,")

# 4) enemies enter from outside the (zoomed) window
rep("x=Math.max(20,Math.min(W-20,camX+(s===0?-10:s===1?VW+10:Math.random()*VW)));y=Math.max(20,Math.min(H-20,camY+(s===2?-10:s===3?VHW()+10:Math.random()*VHW())));",
    "var zc=window.__camZ||1,zx=VW*(zc-1)/2,zy=VHW()*(zc-1)/2;x=Math.max(20,Math.min(W-20,camX-zx+(s===0?-10:s===1?VW*zc+10:Math.random()*VW*zc)));y=Math.max(20,Math.min(H-20,camY-zy+(s===2?-10:s===3?VHW()*zc+10:Math.random()*VHW()*zc)));")

# 5) camera button next to the emote button (auto / close / far)
rep("w.appendChild(b);w.appendChild(t);EM.btn=b;EM.tray=t;}",
r'''w.appendChild(b);w.appendChild(t);EM.btn=b;EM.tray=t;
 var cb=document.createElement('button');cb.id='zCzB';cb.type='button';cb.setAttribute('aria-label','מרחק מצלמה');
 var st2=document.createElement('style');st2.textContent='#zCzB{position:absolute;left:6px;top:calc(46% + 46px);width:40px;height:40px;border-radius:50%;display:none;align-items:center;justify-content:center;font-size:20px;padding:0;color:#fff;background:rgba(18,26,66,.78);border:2px solid rgba(159,208,255,.8);box-shadow:0 2px 0 rgba(0,0,0,.4);z-index:6;touch-action:manipulation;-webkit-tap-highlight-color:transparent}';document.head.appendChild(st2);
 function czLab(){var c=(sv.cfg&&sv.cfg.cz)|0;cb.textContent=['🔭','🔍','🗺️'][c];}
 czLab();cb.addEventListener('click',function(ev){ev.stopPropagation();sv.cfg.cz=(((sv.cfg.cz|0)+1)%3);save();czLab();bannerText='🎥 מצלמה: '+['אוטומטית','קרובה','רחוקה'][sv.cfg.cz];banner=1.4;});
 w.appendChild(cb);EM.cz=cb;}''')
rep(" var d=on?'flex':'none';if(EM.btn.style.display!==d)EM.btn.style.display=d;",
    " var d=on?'flex':'none';if(EM.btn.style.display!==d)EM.btn.style.display=d;if(EM.cz&&EM.cz.style.display!==d)EM.cz.style.display=d;")
rep("NETVER='96'","NETVER='97'")
open(out,'w',encoding='utf-8').write(s);print('ok')
