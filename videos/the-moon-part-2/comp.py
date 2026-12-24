# compositor: python comp.py edit.json out.mp4 [part/parts] | --still t1,t2 sheet
import json,sys,numpy as np,cv2,subprocess,random,math,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
cv2.setNumThreads(1); W,H,FPS=1080,1920,60
E=json.load(open(sys.argv[1])); S=E['shots']; HITS=E['hits']; CAPS=E['caps']; DUR=E['dur']
ff=lambda s:ImageFont.truetype('../fonts/Anton.ttf',s)
_c={}
class Clip:
    def __init__(s,n): s.f=f'hi/{n}.mp4'; s.n=int(cv2.VideoCapture(s.f).get(7)); s.open()
    def __len__(s): return s.n
    def open(s): s.c=cv2.VideoCapture(s.f); s.i=-1; s.b={}
    def __getitem__(s,k):
        if k in s.b: return s.b[k]
        if k<s.i: s.open()
        while s.i<k:
            ok,x=s.c.read()
            if not ok: break
            s.i+=1; s.b[s.i]=x
            while len(s.b)>3: s.b.pop(min(s.b))
        return s.b.get(k,s.b[max(s.b)])
def clip(n):
    if n not in _c: _c.clear(); _c[n]=Clip(n)
    return _c[n]
def ramp(st): x=np.linspace(0,1,len(st)); return np.stack([np.interp(np.linspace(0,1,256),x,[q[c] for q in st]) for c in range(3)],-1).astype(np.float32)
RAMP=dict(N=ramp([(16,7,4),(66,33,16),(142,84,44),(222,170,118),(255,243,230)]),G=ramp([(16,7,4),(68,36,19),(128,94,64),(158,204,234),(212,242,255)]))
def grade(im,g,k):  # pull every shot to one palette; crimson and electric blue glows survive
    L=im@np.float32([.2,.5,.3]); t=cv2.LUT(np.clip(L,0,255).astype(np.uint8)[...,None].repeat(3,2),RAMP[g][None]) if 0 else RAMP[g][np.clip(L,0,255).astype(np.uint8)]
    b,gg,r=im[...,0],im[...,1],im[...,2]; red=np.clip((r-1.35*np.maximum(b,gg)-18)/50,0,1); el=np.clip((b-1.7*r-70)/90,0,1)*.75; w=(k*(1-np.maximum(red,el)))[...,None]
    o=im*(1-w)+t*w; o[...,0]-=red*np.maximum(0,o[...,0]-.32*r)*.7; q=np.clip((o[...,2]-o[...,0])/22,0,1)*np.maximum(0,o[...,0]-o[...,1])*.85; o[...,0]-=q; return o
ease=lambda x:x*x*(3-2*x)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); VIG=1-.42*np.clip((((xx-W/2)/(W*.78))**2+((yy-H*.47)/(H*.68))**2)-.32,0,1); VIG=VIG[...,None].astype(np.float32); del yy,xx
rg=np.random.default_rng(3); GR=[rg.normal(0,1,(H//2,W//2)).astype(np.float32) for _ in range(5)]
R=random.Random(4); PT=[(R.random(),R.random(),R.uniform(.4,1.6),R.uniform(1.2,5.5),R.uniform(0,6.28),R.uniform(.5,1.6)) for _ in range(70)]
COL=dict(blue=(255,200,110),red=(60,120,255),gold=(120,205,255))
def parts(im,t,c,n,wind):
    L=np.zeros((H//2,W//2,3),np.float32)
    for x,y,d,r,ph,sp in PT[:n]:
        px=((x+wind*t*.05*d+math.sin(t*sp+ph)*.015)%1.1-.05)*W/2; py=((y-t*.055*d*sp)%1.1-.05)*H/2; a=.55+.45*math.sin(t*3*sp+ph)
        cv2.circle(L,(int(px*8),int(py*8)),int(r*d*4+4),tuple(k/255*a for k in COL[c]),-1,cv2.LINE_AA,3)
    L=L+1.6*cv2.GaussianBlur(L,(0,0),7); return im+cv2.resize(L,(W,H))*215
_cap={}
def cap(i,k):
    if (i,k) in _cap: return _cap[i,k]
    c=CAPS[i]; ws=[w[0] for w in c['w']]; sz=124
    while True:
        f=ff(sz); sp=f.getlength(' '); wd=[f.getlength(w) for w in ws]; tot=sum(wd)+sp*(len(ws)-1)
        if tot<930 or sz<70: break
        sz-=6
    h=sz*2; a=Image.new('L',(W,h)); m=Image.new('RGBA',(W,h),(0,0,0,0)); d=ImageDraw.Draw(m); da=ImageDraw.Draw(a); x=(W-tot)/2
    for j,w in enumerate(ws):
        da.text((x,h/2),w,font=f,fill=255,anchor='lm',stroke_width=9); d.text((x,h/2),w,font=f,fill=(c.get('col','#6fd6ff') if j==k else '#ffffff'),anchor='lm',stroke_width=9,stroke_fill='#04060d'); x+=wd[j]+sp
    sh=Image.new('RGBA',(W,h),(0,0,0,0)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(16)).point(lambda v:int(v*.75))); o=np.array(Image.alpha_composite(sh,m)).astype(np.float32); _cap[i,k]=(o[...,2::-1],o[...,3:]/255); return _cap[i,k]
def frame(t):
    i=max(j for j,s in enumerate(S) if s['t0']<=t+1e-6 or j==0); s=S[i]; u=(t-s['t0'])/max(.01,s['t1']-s['t0']); lt=t-s['t0']
    if s['clip']=='black': im=np.zeros((H,W,3),np.float32)
    else:
        v=clip(s['clip']); n=len(v); sp=min(s.get('speed',1),(n-1-s.get('from',0)*2.5)/(60*max(.1,s['t1']-s['t0']))); f=s.get('from',0)*2.5+lt*60*sp; f=min(max(f,0),n-1); a=int(f); im=v[a]
        if abs(sp-1)>.02 and a+1<n and f-a>.02: w=f-a; im=cv2.addWeighted(im,1-w,v[a+1],w,0)
        z0,z1=s.get('z',[1.02,1.09]); z=z0+(z1-z0)*(ease(min(1,max(0,u))) if s.get('ease') else u); dx,dy=[a0+(b0-a0)*u for a0,b0 in(s.get('x',[0,0]),s.get('y',[0,0]))]; k=0; rot=0
        for h in HITS:
            q=t-h['t']
            if 0<=q<.6: k+=h['s']*math.exp(-q*7)
        k=min(k,1.2); sk=s.get('shake',0)+k; z*=1+.05*k
        if s.get('flip'): im=im[:,::-1]
        dx+=sk*16*math.sin(t*61+1); dy+=sk*20*math.sin(t*73+2); rot=sk*.7*math.sin(t*47); z=max(z,1+2*(abs(dx)+6)/W*.9,1+2*(abs(dy)+6)/H*.9)
        M=cv2.getRotationMatrix2D((W/2,H/2),rot,z); M[0,2]+=dx; M[1,2]+=dy; im=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC if z>1.01 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        if k>.25:
            o=int(9*k); im=im.copy(); im[:,o:,2]=im[:,:-o,2].copy(); im[:,:-o,0]=im[:,o:,0].copy()
        im=im.astype(np.float32)
        if s.get('gm'): im=255*np.power(np.clip(im,0,255)/255,s['gm'])
        if s.get('d3') and s.get('gr','N')=='N': g_=im[...,1]-im[...,2]; im=im*np.float32([1.06,1.17,.93]); im[...,1]+=np.clip(-g_,0,14)*(im[...,0]>im[...,2])*.6
        im=grade(im,s.get('gr','N'),s.get('gk',.5))
        if s.get('imp') and lt<.075:
            q=cv2.GaussianBlur(im@np.float32([.2,.5,.3]),(0,0),2.2); th=np.percentile(q[::16,::16],62); q=np.clip((q-th)/14+.5,0,1); q=q if lt<.0375 or s['imp']==1 else 1-q; im=RAMP['N'][(q*225+8).astype(np.uint8)]
        if s.get('pt'): im=parts(im,t,s['pt'],s.get('pn',40),s.get('wind',.5))
        sm=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA); b=np.clip(sm-140,0,None)*1.5; b=cv2.GaussianBlur(b,(0,0),9)+.7*cv2.GaussianBlur(b,(0,0),28); im+=cv2.resize(b,(W,H))*s.get('bloom',.42)
        im*=VIG
        g=s.get('gain',1); im*=g
    # transitions
    ty=s.get('in','cut')
    if ty=='flash' and lt<.22: im+= (1-lt/.22)**2*150*np.array(s.get('fc',[255,235,215]),np.float32)/255
    if ty=='white' and lt<.7: im+=(1-lt/.7)**1.6*300
    if ty=='dip' and lt<.25: im*=ease(lt/.25)
    if i+1<len(S) and S[i+1].get('in')=='dip' and s['t1']-t<.22: im*=max(0,(s['t1']-t)/.22)
    if i+1<len(S) and S[i+1].get('in')=='white' and s['t1']-t<.35: im+=(1-(s['t1']-t)/.35)**2*230
    im+=cv2.resize(GR[int(t*12)%5],(W,H))[...,None]*3.2
    if t>DUR-.4: im*=max(0,(DUR-t)/.4)
    for ci,c in enumerate(CAPS):
        if c['t0']<=t<c['t1']:
            k=max([j for j,w in enumerate(c['w']) if w[1]-.03<=t],default=0); o,a=cap(ci,k); p=min(1,(t-c['t0'])/.09); y=int(c.get('y',1330))-o.shape[0]//2
            if p<1:
                sc=.86+.14*p; M=cv2.getRotationMatrix2D((W/2,o.shape[0]/2),0,sc); o=cv2.warpAffine(o,M,(W,o.shape[0])); a=cv2.warpAffine(a,M,(W,a.shape[0]))[...,None]*p
            im[y:y+o.shape[0]]=im[y:y+o.shape[0]]*(1-a)+o*a
    for x in E.get('titles',[]):
        if x['t0']<=t<x['t1']:
            p=min(1,(t-x['t0'])/.25)*min(1,(x['t1']-t)/.2+(x['t1']>=DUR)); key=('T',x['s']); 
            if key not in _cap:
                f=ff(x['sz']); m=Image.new('RGBA',(W,x['sz']*2),(0,0,0,0)); d=ImageDraw.Draw(m); d.text((W/2,x['sz']),x['s'],font=f,fill=x['col'],anchor='mm',stroke_width=10,stroke_fill='#04060d'); g=Image.new('RGBA',m.size,(0,0,0,0)); ImageDraw.Draw(g).text((W/2,x['sz']),x['s'],font=f,fill='#5fb8ff',anchor='mm'); g=g.filter(ImageFilter.GaussianBlur(26)); g2=np.array(g).astype(np.float32); o=np.array(m).astype(np.float32); _cap[key]=(o[...,2::-1],o[...,3:]/255,g2[...,2::-1]*g2[...,3:]/255)
            o,a,g=_cap[key]; y=x['y']-o.shape[0]//2; a=a*p; im[y:y+o.shape[0]]=(im[y:y+o.shape[0]]+g*1.3*p)*(1-a)+o*a
    return np.clip(im,0,255).astype(np.uint8)
if sys.argv[2]=='--still':
    T=[float(x) for x in sys.argv[3].split(',')]; c=8; r=(len(T)+c-1)//c; Z=np.zeros((480*r,270*c,3),np.uint8)
    for j,t in enumerate(T): Z[480*(j//c):480*(j//c)+480,270*(j%c):270*(j%c)+270]=cv2.resize(frame(t),(270,480),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[4],Z)
else:
    p,q=map(int,sys.argv[3].split('/')); N=int(DUR*FPS); a,b=N*p//q,N*(p+1)//q
    P=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','medium','-crf','12','-threads','1','-pix_fmt','yuv420p',sys.argv[2]],stdin=subprocess.PIPE)
    for n in range(a,b): P.stdin.write(frame(n/FPS).tobytes())
    P.stdin.close(); P.wait(); print('done',p,b-a,flush=True)
