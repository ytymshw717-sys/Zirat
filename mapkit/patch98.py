import sys
src=open('work98.html',encoding='utf-8').read()
def rep(a,b):
    global src
    assert src.count(a)==1,(src.count(a),a[:60])
    src=src.replace(a,b)
NAV=r'''/* v98: navigation. BFS flow field on a 16px grid built from the live obstacle circles; used only when the straight line is blocked */
var NV={sig:'',g:[null,null],fl:{},fo:[]};
function nvPr(c){return c?22:14.5;}
function nvGrid(c){var s=obs.length+'|',sx=0;for(var i=0;i<obs.length;i++)sx+=obs[i].x*1.3+obs[i].y;s+=Math.round(sx);if(s!==NV.sig){NV.sig=s;NV.g=[null,null];NV.fl={};NV.fo=[];}
 if(NV.g[c])return NV.g[c];var C=60,R=34,g=new Uint8Array(C*R),pr=nvPr(c),ur=pr/.8;
 for(var y=0;y<R;y++)for(var x=0;x<C;x++){var cx=x*16+8,cy=y*16+8,b=(cx<ur||cx>960-ur||cy<ur||cy>540-ur)?1:0;if(!b)for(var k=0;k<obs.length;k++){var o=obs[k];if(Math.hypot(cx-o.x,cy-o.y)<o.r+pr-4){b=1;break;}}g[y*C+x]=b;}
 return NV.g[c]=g;}
function nvFree(g,x,y,rad){var best=-1,bd=1e9,C=60,R=34;for(var dy=-rad;dy<=rad;dy++)for(var dx=-rad;dx<=rad;dx++){var xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=C||yy>=R||g[yy*C+xx])continue;var d=dx*dx+dy*dy;if(d<bd){bd=d;best=yy*C+xx;}}return best;}
var NVN=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
function nvField(c,tcell){var key=c*4096+tcell,f=NV.fl[key];if(f)return f;var g=nvGrid(c),C=60,R=34,d=new Int16Array(C*R).fill(-1),q=new Int16Array(C*R),h=0,t=0;d[tcell]=0;q[t++]=tcell;
 while(h<t){var cur=q[h++],cx=cur%C,cy=(cur/C)|0,cd=d[cur];for(var n=0;n<8;n++){var nx=cx+NVN[n][0],ny=cy+NVN[n][1];if(nx<0||ny<0||nx>=C||ny>=R)continue;var ni=ny*C+nx;if(g[ni]||d[ni]>=0)continue;if(NVN[n][0]&&NVN[n][1]&&(g[cy*C+nx]||g[ny*C+cx]))continue;d[ni]=cd+1;q[t++]=ni;}}
 NV.fl[key]=d;NV.fo.push(key);if(NV.fo.length>10){delete NV.fl[NV.fo.shift()];}return d;}
function nvClear(ax,ay,bx,by,pr){for(var k=0;k<obs.length;k++){var o=obs[k];if(segD(ax,ay,bx,by,o.x,o.y)<o.r+pr-1)return false;}return true;}
function navDir(e,tx,ty){var pr=(e.r||12)*.8;if(Math.hypot(tx-e.x,ty-e.y)<44||nvClear(e.x,e.y,tx,ty,pr))return null;
 var c=pr>16?1:0,g=nvGrid(c),C=60,R=34,tx0=Math.max(0,Math.min(C-1,(tx/16)|0)),ty0=Math.max(0,Math.min(R-1,(ty/16)|0)),tc=nvFree(g,tx0,ty0,5);if(tc<0)return null;
 var f=nvField(c,tc),ex=Math.max(0,Math.min(C-1,(e.x/16)|0)),ey=Math.max(0,Math.min(R-1,(e.y/16)|0)),cur=ey*C+ex;
 if(f[cur]<0){var fc=nvFree(g,ex,ey,2);if(fc<0||f[fc]<0)return null;cur=fc;}
 var pts=[],rot=((e.wp||0)*1.27|0)&7,guard=0;
 while(f[cur]>0&&pts.length<9&&guard++<12){var cx=cur%C,cy=(cur/C)|0,bi=-1,bd=f[cur];for(var m=0;m<8;m++){var n=(m+rot)&7,nx=cx+NVN[n][0],ny=cy+NVN[n][1];if(nx<0||ny<0||nx>=C||ny>=R)continue;var ni=ny*C+nx;if(f[ni]<0||f[ni]>=bd)continue;if(NVN[n][0]&&NVN[n][1]&&(g[cy*C+nx]||g[ny*C+cx]))continue;bd=f[ni];bi=ni;}if(bi<0)break;cur=bi;pts.push(cur);}
 if(!pts.length)return null;
 var pick=pts[0];for(var i=pts.length-1;i>=0;i--){var px=(pts[i]%C)*16+8,py=((pts[i]/C)|0)*16+8;if(nvClear(e.x,e.y,px,py,pr)){pick=pts[i];break;}}
 var wx=(pick%C)*16+8-e.x,wy=((pick/C)|0)*16+8-e.y,wl=Math.hypot(wx,wy);if(wl<1)return null;return {x:wx/wl,y:wy/wl};}
'''
rep("/* walk around rocks instead of pushing into them", NAV+"/* walk around rocks instead of pushing into them")
# chase
rep("var wa=d>150?Math.sin(e.walk*.3+e.wp)*.2:0,ca=Math.cos(wa),sa=Math.sin(wa),ux=dx/d,uy=dy/d;mvAround(e,ux*ca-uy*sa,ux*sa+uy*ca,e.speed*dt*e.sv*(.35+.65*e.ms));",
"var wa=d>150?Math.sin(e.walk*.3+e.wp)*.2:0,ca=Math.cos(wa),sa=Math.sin(wa),ux=dx/d,uy=dy/d,nv=navDir(e,tg.x,tg.y);if(nv){var nst=e.speed*dt*e.sv*(.35+.65*e.ms);e.x+=nv.x*nst;e.y+=nv.y*nst;}else mvAround(e,ux*ca-uy*sa,ux*sa+uy*ca,e.speed*dt*e.sv*(.35+.65*e.ms));")
# archer
rep("if(d>170){e.x+=dx/d*e.speed*dt;e.y+=dy/d*e.speed*dt;e.walk+=dt*10;}",
"if(d>170){var anv=navDir(e,tg.x,tg.y);if(anv){e.x+=anv.x*e.speed*dt;e.y+=anv.y*e.speed*dt;}else{e.x+=dx/d*e.speed*dt;e.y+=dy/d*e.speed*dt;}e.walk+=dt*10;}")
# tSteer
rep("var l=Math.hypot(vx,vy);if(l<.05)return false;vx/=l;vy/=l;\n for(var k=0;k<obs.length;k++){var o=obs[k];if(o.k==='void')continue;var ox=o.x-b.x,oy=o.y-b.y,ahead=",
"var l=Math.hypot(vx,vy);if(l<.05)return false;vx/=l;vy/=l;\n var tnv=null;if(!(b.dg&&b.dg.t>0)&&!(low&&td<190)){var tpt=b.goal||tg;if(tpt&&(b.goal||td>pref-28))tnv=navDir(b,tpt.x,tpt.y);}if(tnv){vx=tnv.x;vy=tnv.y;}else\n for(var k=0;k<obs.length;k++){var o=obs[k];if(o.k==='void')continue;var ox=o.x-b.x,oy=o.y-b.y,ahead=")
import re
src=re.sub(r"NETVER='97'","NETVER='98'",src)
open('index98.html','w',encoding='utf-8').write(src)
print('ok')
