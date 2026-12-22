import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
SR=48000; T=json.load(open('tl.json')); N=int(T['END']*SR); rng=np.random.default_rng(4)
mus=np.zeros((N,2)); fx=np.zeros((N,2)); vo=np.zeros(N)
def add(b,x,t,g=1,p=0):
    i=int(t*SR)
    if i<0 or i>=N: return
    x=x[:N-i]*g; b[i:i+len(x),0]+=x*min(1,1-p); b[i:i+len(x),1]+=x*min(1,1+p)
tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
def sweep(f0,f1,d,sh=1,wave='sin'):
    t=tt(d); f=f0*(f1/f0)**((t/d)**sh); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph) if wave=='sin' else 2*((ph/2/np.pi)%1)-1
def env(x,a=.005,r=.05):
    n=len(x); e=np.minimum(1,np.arange(n)/(a*SR))*np.minimum(1,(n-np.arange(n))/(r*SR)); return x*e
hz=lambda m:440*2**((m-69)/12)
def pluck(m,d=.5,b=1):
    t=tt(d); f=hz(m); return env(sum(np.sin(2*np.pi*f*k*t)*a*np.exp(-t*(5+k*4)) for k,a in[(1,1),(2,.45*b),(3,.25*b),(4,.12*b)]),.003)
def bell(m,d=1.6):
    t=tt(d); f=hz(m); return env(np.sin(2*np.pi*f*t)*np.exp(-t*2.6)+.35*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*6)+.15*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*12),.003)
def pad(ms,d):
    t=tt(d); x=sum(np.sin(2*np.pi*hz(m)*(1+q)*t+m)+.3*np.sin(4*np.pi*hz(m)*(1+q)*t) for m in ms for q in(-.002,.002)); return env(x/len(ms)/2,.5,.7)
def bass(m,d=.3):
    t=tt(d); return env(np.tanh(1.6*np.sin(2*np.pi*hz(m)*t))*np.exp(-t*4),.004)
def kick(): t=tt(.22); return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*32))))*np.exp(-t*15)
def noise(d): return rng.standard_normal(int(d*SR))
def clap(): x=filt(noise(.16),[900,4500],'band'); return x*np.exp(-tt(.16)*28)
def hat(): x=filt(noise(.05),7000,'high'); return x*np.exp(-tt(.05)*70)
def whoosh(d=.35,lo=400,hi=3000): x=filt(noise(d),[lo,hi],'band'); return x*np.sin(np.pi*np.linspace(0,1,len(x)))**2
import subprocess
def load(i):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'voice/{i}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout; return np.frombuffer(r,np.float32).astype(float)
from scipy.signal import fftconvolve
def ir(d,dk,lo,hi):
    t=tt(d); return np.stack([filt(noise(d),[lo,hi],'band')*np.exp(-t*dk) for _ in 'ab'],1)
def rev(b,i,w):
    o=np.stack([fftconvolve(b[:,c],i[:,c])[:N] for c in(0,1)],1); return o*(w*np.sqrt((b**2).mean())/(np.sqrt((o**2).mean())+1e-9))
S={s['k']:s for s in T['shots']}
voL=np.zeros((N,2)); wh=np.zeros((N,2))
for i,t in T['lines']:
    x=load(i); x=filt(x,70,'high'); x/=np.sqrt((x[np.abs(x)>.02]**2).mean())+1e-9; x=np.tanh(x*.16*1.3)/1.3
    if i[0]=='w':
        e=np.sqrt(np.maximum(0,filt(x**2,28,'low'))); n=len(x)
        br=filt(noise(n/SR+.01)[:n],[900,7500],'band')*e*1.5+filt(noise(n/SR+.01)[:n],[250,900],'band')*e*.7
        hiss=filt(x,1800,'high')*1.8
        y=.55*x+br*.55+hiss*.5; add(wh,y,t,1.05,0); add(wh,y,t+.021,.45,-.8); add(wh,y,t+.033,.45,.8)
    else: add(voL,x,t,{'b1':1.4,'f1':1.35,'k1':1.25,'hk2':1.1,'ki1':1.15,'mm1':1.1}.get(i,1))
# --- wind bed + drone
w=filt(noise(N/SR+.1)[:N],[180,900],'band'); lfo=.5+.5*np.sin(2*np.pi*.09*np.arange(N)/SR+1); 
def gate(a,b,f=.4):
    t=np.arange(N)/SR; return np.clip((t-a)/f+.5,0,1)*np.clip((b-t)/f+.5,0,1)
Z={k:(v['t0'],v['t1']) for k,v in S.items()}; W=T['W']
out=sum(gate(*Z[k])*q for k,q in dict(title=1,wing=.6,brave=.5,jump=.6,leap=.5,inside=.8,candle=.4).items())
for c,s in((0,1),(1,-1)): fx[:,c]+=w*.035*out*(.6+.4*s*np.sin(2*np.pi*.13*np.arange(N)/SR))*(.5+lfo)
t=np.arange(N)/SR
kx=[(0,1.1),(Z['title'][1],.9),(Z['legs'][0],0),(Z['legs'][1],0),(Z['house'][0],.7),(Z['house'][1],.9),(Z['door'][0],.1),(Z['door'][1],0),(Z['rival'][0],.8),(Z['monster'][1],1.4),(Z['eat'][1],1.6),(Z['wing'][0],.6),(Z['brave'][0],.5),(Z['jump'][0],.8),(Z['leap'][1],.2),(Z['real'][0],0),(Z['page'][0],.1),(Z['page'][1],1.1),(Z['inside'][1],1.6),(Z['candle'][1],1.7),(Z['outro'][0]+.2,0),(T['END'],0)]
rise=np.interp(t,*zip(*kx))
for f,a in((36.7,1),(55.0,.55),(73.6,.4),(77.9,.16)):
    for c in(0,1): mus[:,c]+=.055*a*rise*np.sin(2*np.pi*f*t*(1+(c-.5)*.0016)+.8*np.sin(2*np.pi*.07*t+a*5))
hx=[(0,.8),(Z['save'][1],.7),(Z['title'][0],0),(Z['rival'][0],0),(Z['monster'][1],1.2),(Z['eat'][1],1.5),(Z['wing'][0],.3),(Z['jump'][0],.3),(Z['leap'][0],0),(Z['page'][0],0),(Z['page'][1],1.0),(Z['inside'][0],.3),(Z['inside'][1],1.5),(Z['candle'][0],.6),(Z['candle'][1],1.4),(Z['outro'][0],0)]
hi=np.interp(t,*zip(*hx))
for k,f in enumerate((587,622,880,932)):
    mus[:,k%2]+=.006*hi*np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*5.1*t+k))*(.7+.3*np.sin(2*np.pi*.31*t+k))
# --- music box (minor, slightly detuned) 
mel=[74,77,81,80,77,74,73,69,74,77,82,81,77,76,73,74]; 
def mbox(a,b,st,g,sl=0):
    k=0;x=a
    while x<b:
        m=mel[k%16]+rng.normal(0,.06)-sl*(x-a); add(mus,bell(m,2.2),x,g*(1 if k%2==0 else .7),(-.35 if k%2 else .35)); 
        if k%4==0: add(mus,bell(m-24+(0 if k%8 else 0),2.4),x,g*.6)
        x+=st*(1+rng.normal(0,.012)); k+=1
def boom(g,t,f=44): 
    x=tt(2.6); add(mus,np.tanh(1.8*np.sin(2*np.pi*(f*x+7*(1-np.exp(-x*18)))))*np.exp(-x*1.9)*np.minimum(1,x/.003),t,g)
def toll(tm,g):
    x=tt(5); y=sum(a*np.sin(2*np.pi*98*r*x+r)*np.exp(-x*d) for r,a,d in((.5,.6,.6),(1,1,.8),(1.19,.6,1.1),(1.5,.4,1.4),(2,.5,1.7),(2.74,.25,2.5),(4.1,.12,4))); add(fx,y*np.minimum(1,x/.002)*np.minimum(1,(5-x)/.5),tm,g)
def knock(tm,g):
    x=tt(.28); y=np.sin(2*np.pi*(92*x+3*(1-np.exp(-x*60))))*np.exp(-x*26)+.5*np.sin(2*np.pi*231*x)*np.exp(-x*48)+filt(noise(.28),[300,2200],'band')*np.exp(-x*90)*.8; add(fx,y,tm,g,.2)
def tick(tm,g,p): x=tt(.04); add(fx,(np.sin(2*np.pi*2300*x)+.6*np.sin(2*np.pi*3700*x))*np.exp(-x*170),tm,g,p)
def heart(tm,g):
    for o,k in((0,1),(.24,.7)):
        x=tt(.3); add(fx,np.sin(2*np.pi*(46*x+2.2*(1-np.exp(-x*30))))*np.exp(-x*15)*np.minimum(1,x/.004),tm+o,g*k)
def suck(tm,d,g): x=filt(noise(d),[300,4000],'band')*np.linspace(0,1,int(d*SR))**3; add(fx,env(x,.01,.02),tm-d,g)
def creak(tm,d,g):
    x=tt(d); f=170+60*np.sin(2*np.pi*.9*x)+rng.standard_normal(1)[0]*8; y=2*((np.cumsum(f)/SR)%1)-1; am=(np.sin(2*np.pi*np.cumsum(17+9*np.sin(2*np.pi*.7*x))/SR)>.1)*1.; y=filt(y*filt(am,120,'low'),[500,2400],'band'); add(fx,env(y,.1,.2),tm,g)

def sting(tm,g):
    x=tt(2.8); y=sum(np.sin(2*np.pi*hz(m)*x*(1+.002*np.sin(2*np.pi*5*x))+m) for m in(62,63,68,74,75,80))/6; add(mus,y*np.exp(-x*1.5)*np.minimum(1,x/.01),tm,g)
def zap(q,g): x=tt(.14); add(fx,filt(np.sign(np.sin(2*np.pi*100*x))+noise(.14)*.6,[500,6000],'band')*np.exp(-x*18),q-.03,g)
def step(a,b,st,g):
    for i,q in enumerate(np.arange(a,b,st)): x=tt(.12); add(fx,(np.sin(2*np.pi*(80*x+1.5*(1-np.exp(-x*50))))+filt(noise(.12),[300,1800],'band')*.5)*np.exp(-x*36),q,g,(-1)**i*.2)
def rush(tm,d,g,up=True): x=tt(d); e=(x/d)**2 if up else (1-x/d)**2; add(fx,filt(noise(d),[250,3500],'band')*e+.5*np.sin(2*np.pi*np.cumsum(np.interp(x,[0,d],[90,900] if up else [900,90]))/SR)*e,tm,g)
A=lambda k:Z[k][0]
def fizz(q,d,g):
    x=tt(d); y=filt(noise(d),[1800,9000],'band')*(np.sin(2*np.pi*23*x)>0)*(.5+.5*np.sin(2*np.pi*3.3*x)); add(fx,env(y,.03,.12),q,g,rng.uniform(-.4,.4))
def felt(m,d,g,q,p=0):
    x=tt(d); f=hz(m); y=(np.sin(2*np.pi*f*x)+.32*np.sin(4*np.pi*f*x)*np.exp(-x*3)+.1*np.sin(6*np.pi*f*x)*np.exp(-x*6))*np.exp(-x*1.7); add(mus,env(y,.006,.2),q,g,p)
def bub(q,g,p): x=tt(.09); add(fx,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,.09],[420,1300]))/SR)*np.sin(np.pi*x/.09)**2,q,g,p)
def shim(q,n,g,lo=0):
    for i in range(n): add(mus,bell([74,78,81,85,88,90,93,97][(i+lo)%8],1.5),q+i*.07,g,(-1)**i*.6)
CH=[(50,[62,66,69,73]),(55,[62,67,71,74]),(52,[64,67,71,74]),(45,[61,64,69,73])]; TN=[78,81,85,81,83,None,81,78,79,83,86,83,85,None,83,79,76,79,83,79,81,None,79,76,73,76,81,85,83,81,78,76]
# the lullaby, 3/4: note, beats
LU=[(76,2),(79,1),(84,3),(83,1),(81,1),(79,1),(76,3),(77,2),(81,1),(79,2),(76,1),(74,1),(76,1),(77,1),(74,3)]; LC=[[48,55,64],[48,55,64],[53,57,65],[48,55,64],[53,57,65],[48,55,64],[43,55,62],[43,59,65]]
def lull(a,b,bt,g,mode='box',det=0):
    q=a
    for m,n in LU*3:
        if q>b-.15: break
        m=m+det*(q-a)*-1; add(mus,bell(m,2.4),q,g,.2)
        if mode=='full': felt(m-12,2.4,g*.9,q,-.2); add(mus,pad([m-12,m],n*bt+.5),q,g*.5)
        q+=n*bt
    q=a;i=0
    while q<b-.3:
        c=LC[i%8]
        for k in range(3):
            if q+k*bt<b-.1: add(mus,(bell(c[k]+12,1.6) if mode=='box' else pluck(c[k],1.0)),q+k*bt,g*.42,-.3+.3*k)
        if mode=='full' and b-q>1: add(mus,pad(c,min(3*bt+.6,b-q+.3)),q,g*1.1); add(mus,bass(c[0]-12,1.0),q,g*1.3)
        q+=3*bt;i+=1
# hook: chase from the very first frame
def rub(a,b,g,st=.18):
    for i,q in enumerate(np.arange(a,b,st)): x=tt(st*1.05); add(fx,filt(noise(st*1.05),[450,2800],'band')*np.sin(np.pi*x/x[-1])**2,q,g,(-1)**i*.35)
def scrib(a,b,g):
    q=a
    while q<b: x=tt(.13); add(fx,filt(noise(.13),[1500,6000],'band')*np.sin(np.pi*x/.13)**2,q,g,rng.uniform(-.3,.3)); q+=.15+rng.uniform(0,.05)
def chase(a,b,g,root=38,st=.17):
    for n,q in enumerate(np.arange(a,b-.05,st)):
        m=root+[0,0,12,0,0,10,0,7][n%8]; add(mus,bass(m,.24),q,.17*g); add(mus,pluck(m+24+[0,3,7,3][n%4],.25,1.6),q,.035*g,(-1)**n*.4)
        if n%4==0: add(fx,kick(),q,.24*g)
        if n%8==4: add(fx,clap(),q,.09*g)
        add(fx,hat(),q,.025*g,(-1)**n*.4)
def growl(q,d,g):
    x=tt(d); f=np.interp(x,[0,d*.3,d],[60,88,44])*(1+.05*np.sin(2*np.pi*27*x)); y=np.tanh(3*(2*((np.cumsum(f)/SR)%1)-1)*(.6+.4*np.sin(2*np.pi*31*x)))+filt(noise(d),[120,900],'band')*1.4; add(fx,env(filt(y,[60,1700],'band'),.05,d*.4),q,g)
def chomp(q,g): boom(g,q,38); x=tt(.16); add(fx,filt(noise(.16),[400,5000],'band')*np.exp(-x*32),q,g*.6); x=tt(.1); add(fx,filt(noise(.1),[900,6000],'band')*np.exp(-x*50),q+.09,g*.4)
def pop(q,g=.25,f=420): x=tt(.16); add(fx,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,.08],[f,f*2.6]))/SR)*np.exp(-x*20),q,g)
LU=[(76,2),(79,1),(84,3),(83,1),(81,1),(79,1),(76,3),(77,2),(81,1),(79,2),(76,1),(74,1),(76,1),(77,1),(74,3)]; LC=[[48,55,64],[48,55,64],[53,57,65],[48,55,64],[53,57,65],[48,55,64],[43,55,62],[43,59,65]]
def lull(a,b,bt,g,mode='box',det=0):
    q=a
    for m,n in LU*3:
        if q>b-.15: break
        add(mus,bell(m-det*(q-a),2.4),q,g,.2)
        if mode=='full': felt(m-12,2.4,g*.9,q,-.2); add(mus,pad([m-12,m],n*bt+.5),q,g*.5)
        q+=n*bt
    q=a;i=0
    while q<b-.3:
        c=LC[i%8]
        for k in range(3):
            if q+k*bt<b-.1: add(mus,(bell(c[k]+12,1.6) if mode=='box' else pluck(c[k],1.0)),q+k*bt,g*.42,-.3+.3*k)
        if mode=='full' and b-q>1: add(mus,pad(c,min(3*bt+.6,b-q+.3)),q,g*1.1); add(mus,bass(c[0]-12,1.0),q,g*1.3)
        q+=3*bt;i+=1
CH=[(50,[62,66,69,73]),(55,[62,67,71,74]),(52,[64,67,71,74]),(45,[61,64,69,73])]; TN=[78,81,85,81,83,None,81,78,79,83,86,83,85,None,83,79,76,79,83,79,81,None,79,76,73,76,81,85,83,81,78,76]
boom(.75,0,34); sting(0,.18); chase(0,A('save'),.75); rub(0,Z['hook'][1],.24); boom(.5,W['hk1'][4],36)
a,b=Z['save']; c=W['hk2'][5]-.1; boom(.5,a,36); rush(a,.8,.12); chase(a,c,.5); suck(c,.4,.1); lull(c+.05,b-.1,.36,.065); q=c+.2
while q<b: heart(q,.2); q+=.7
a=A('title'); boom(.7,a,34); toll(a+.05,.26); toll(a+1.2,.2)
# new legs
a,b=Z['legs']; scrib(W['a1'][2]-.1,W['a1'][5]+.5,.09); c=W['a1'][5]+.55; shim(c,8,.05); pop(c,.26)
for i,(m,q) in enumerate(zip([72,76,79,84,79,76,79,84,88,91],np.arange(a+.05,b,.31))): add(mus,pluck(m,.5),q,.08,(-1)**i*.3); add(mus,bass(48+[0,5,7,0][i//2%4]-12,.3),q,.1)
# the eraser takes everything
a,b=Z['house']; chase(a,b,.8); rub(W['b1'][2]-.1,W['b1'][7]+.3,.17,.24); boom(.5,W['b1'][7],36)
for i in range(3): rub(W['b1'][8]-.1+.45*i,W['b1'][8]+.3+.45*i,.2,.13); boom(.35,W['b1'][8]+.3+.45*i,40-2*i)
# the door
a,b=Z['door']; scrib(W['c1'][2]-.1,W['c1'][5]+.4,.09); lull(a+.05,W['c1'][10]-.1,.34,.05); c=W['c1'][10]-.1; boom(.45,c,42); pop(c,.24,300); creak(c+.45,.7,.04); shim(c+.4,12,.06); add(mus,pad([48,55,60,64,67],b-c),c,.13)
a,b=Z['rival']; boom(.55,a+.3,33); rush(a,1.0,.14); sting(W['e1'][3],.15); tick(W['e1'][6],.1,0)
a,b=Z['monster']; scrib(a+.1,W['f1'][4]+.15,.2); boom(.4,a,38); suck(W['f1'][4],.8,.13); growl(W['f1'][4]+.25,1.4,.28); boom(.75,W['f1'][4]+.1,30); sting(W['f1'][4]+.1,.18)
a,b=Z['eat']; step(a,W['g1'][3]-.2,.24,.3); chomp(W['g1'][3],.75); c=W['g1'][7]+.1; rush(W['g1'][4]-.1,c-W['g1'][4],.12); chomp(c,.85); x=tt(1.2); add(fx,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,1.2],[620,60]))/SR)*np.exp(-x*2.2),c,.13); boom(.6,c+.1,28)
sting(W['g1'][9],.16); growl(W['g1'][11],1.2,.26); boom(.7,W['g1'][11],30)
# one wing
a,b=Z['wing']; step(a,b,.8,.3)
for i,(m,q) in enumerate(zip([72,71,67,64,65,69,72,76,79,84],np.arange(a+.05,b,.58))): felt(m,2.4,.085,q); felt(m-12,2.4,.04,q,.3)
scrib(W['h1'][6]-.1,W['h1'][10]+.3,.08); shim(W['h1'][10],10,.05); boom(.3,W['h1'][10],44)
a,b=Z['brave']; growl(a+.2,1.3,.1); c=W['i1'][4]-.1; chase(c,b,.6,41,.19); add(mus,pad([53,60,65,69],b-c+.4),c,.09)
for q in np.arange(c,Z['leap'][1]-.3,.16): x=tt(.12); add(fx,filt(noise(.12),[250,1400],'band')*np.sin(np.pi*x/.12)**2,q,.1)
a,b=Z['jump']; chase(a,b,.75,43); add(mus,pad([55,62,67,71],b-a+.3),a,.11); boom(.4,W['ki1'][0],40)
a,b=Z['leap']; boom(.6,a+.56,38); rush(a+.4,1.4,.22); lull(a+.5,b,.3,.06,'full'); chomp(a+.5*(b-a),.65); growl(a+.55*(b-a),.9,.18); shim(a+1.9,12,.05); suck(b,.6,.16)
a,b=Z['real']; boom(.6,a,42); shim(a,14,.06); lull(a+.1,b,.42,.05,'full'); pop(a+.85,.12,200)
# not empty
a,b=Z['page']; lull(a,b,.5,.055,'box',.9); sting(W['l1'][5],.17); boom(.55,W['l1'][5],34); tick(W['l1'][3],.1,0)
a,b=Z['inside']; boom(.35,a,38); e=W['mm1'][3]+.35; suck(e,.6,.12); growl(e,1.4,.26); boom(.6,e,29); sting(e,.2)
a,b=Z['candle']; mbox(a,b-1.9,.6,.045,.2)
for q in np.arange(a,b,.09): x=tt(.03); add(fx,filt(noise(.03),[1800,8000],'band')*np.exp(-x*150),q+rng.uniform(0,.08),rng.uniform(.0,.05),rng.uniform(-.3,.3))
q=a
while q<b-1.9: heart(q,.24); q+=.8
boom(.5,W['w1'][2],34); boom(.6,W['w1'][5],32); c=b-1.8; boom(.8,c,30); sting(c,.2); toll(c+.05,.25); rush(c+.4,1.3,.12); suck(b,.4,.12)
# outro
a=A('outro'); boom(.3,a,44); shim(a,8,.04)
u=.25
for n,q in enumerate(np.arange(a+.05,T['END']-.5,u)):
    r,c=CH[(n//8)%4]; k=n%8; v=TN[n%32]
    if k in(0,3,6): add(mus,bass(r-12,.3),q,.16)
    if v: add(mus,bell(v,1),q,.06,.15); add(mus,pluck(v,.4),q,.04,-.15)
    if k in(0,4): add(fx,kick(),q,.18)
    if k in(2,6): add(fx,clap(),q,.055)
    add(fx,hat(),q,.02)
for i,q in enumerate((W['z1'][5],W['z2'][0],W['z2'][1],W['z2'][3])): x=tt(.16); add(fx,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,.08],[380+60*i,1050+120*i]))/SR)*np.exp(-x*20),q-.05,.28); add(mus,bell([86,90,93,98][i],1),q,.06)
R1=ir(2.6,2.1,180,5200); R0=ir(.9,6.5,250,6000)
vr=voL+rev(voL,R0,.17); wr=wh+rev(wh,R1,.42)
mus=mus+rev(mus,R1,.45); fx=fx+rev(fx,R1,.35)
v=voL[:,0]+wh[:,0]; e=np.sqrt(np.maximum(0,filt(v**2,5,'low'))); duck=1/(1+20*e)
m=(mus*.95+fx*.85)*duck[:,None]+vr*1.25+wr*1.35
fo=np.interp(t,[0,.05,T['END']-.6,T['END']-.05],[0,1,1,0]); m*=fo[:,None]
assert np.isfinite(m).all(); pk=np.abs(m).max(); m=np.tanh(m/pk*1.5)*.85/np.tanh(1.5)
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
print('peak',pk,'voice',db(vr*1.25+wr*1.35),'mus',db(mus*.95*duck[:,None]),'fx',db(fx*.85*duck[:,None]))
for k,s in S.items():
    a,b=int(s['t0']*SR),int(s['t1']*SR); print(k,'v %.0f bed %.0f'%(db((vr*1.25+wr*1.35)[a:b]),db(((mus*.95+fx*.85)*duck[:,None])[a:b])),end=' | ')
sf.write('mix.wav',m,SR)
V=vr*1.25+wr*1.35;B=(mus*.95+fx*.85)*duck[:,None]
print()
for i,q in T['lines']:
    a=int(q*SR);b=a+int(1.8*SR);f=lambda z:db(filt(z[a:b,0],[300,4000],'band')); print(i,'%.0f/%.0f'%(f(V),f(B)),end='  ')
