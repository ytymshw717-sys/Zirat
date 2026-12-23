import sys,json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
LG=sys.argv[1]; SR=48000; T=json.load(open(f'tl_{LG}.json')); N=int(T['END']*SR); rng=np.random.default_rng(4)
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
from scipy.signal import fftconvolve
def load(i): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'voice_{LG}/{i}.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).astype(float)
Z={s['k']:(s['t0'],s['t1']) for s in T['shots']};A=lambda k:Z[k][0];q=T['q'];LN={l[0]:l[1] for l in T['lines']};LE={l[0]:l[1]+l[2] for l in T['lines']}
rms=lambda x:np.sqrt((x[np.abs(x)>.02*np.abs(x).max()*2]**2).mean())+1e-9
MR=np.median([rms(load(l[0])) for l in T['lines']])
for i,t,d in T['lines']:
    x=filt(load(i),70,'high');x*=.155/(rms(x)**.65*MR**.35);n=min(len(x),N-int(t*SR));vo[int(t*SR):int(t*SR)+n]+=x[:n]
def felt(m,d,g,t,p=0):
    x=tt(d);f=hz(m);add(mus,env((np.sin(2*np.pi*f*x)+.3*np.sin(4*np.pi*f*x)*np.exp(-x*3)+.1*np.sin(6*np.pi*f*x)*np.exp(-x*6))*np.exp(-x*1.6),.006,.25),t,g,p)
def boom(g,t,f=44): x=tt(1.6);add(fx,np.tanh(2*np.sin(2*np.pi*(f*x+6*(1-np.exp(-x*20)))))*np.exp(-x*3)*np.minimum(1,x/.003),t,g)
def pop(t,g=.3,a=400,b=1200): x=tt(.16);add(fx,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,.08],[a,b]))/SR)*np.exp(-x*20),t,g)
def poof(t,g=.5):
    x=tt(.55);add(fx,filt(noise(.55),[250,3800],'band')*np.exp(-x*8)*np.minimum(1,x/.008),t,g);pop(t,.3*g/.5,300,1500)
    for i in range(7):add(fx,bell([84,88,91,96,93,98,100][i],.9),t+.04+i*.045,.07*g/.5,(-1)**i*.5)
def wh(t,g=.35):add(fx,whoosh(.32,500,5000),t-.17,g)
def boing(t,g=.22):x=tt(.5);add(fx,np.sin(2*np.pi*np.cumsum(170+260*x+60*np.sin(2*np.pi*13*x)*np.exp(-x*4))/SR)*np.exp(-x*6),t,g)
def bark(t,f=430,g=.3,d=.13):
    x=tt(d);ph=np.cumsum(np.interp(x,[0,d*.3,d],[f*.8,f*1.25,f*.6]))/SR;y=(2*(ph%1)-1)+.35*rng.standard_normal(len(x));add(fx,env(filt(y,[f*1.1,f*5.5],'band')*np.exp(-x*(1.2/d)),.006,.03),t,g)
def meow(t,g=.22,d=.75):
    x=tt(d);f=np.interp(x,[0,.12,.4*d,d],[430,640,700,390])*(1+.012*np.sin(2*np.pi*6*x));ph=np.cumsum(f)/SR;s=2*(ph%1)-1;k=np.interp(x,[0,.45*d,d],[0,1,.1]);y=filt(s,[500,1300],'band')*(1-k)+filt(s,[1100,3000],'band')*k*1.3;add(fx,env(y,.06,.2),t,g)
def stamp(t,g=.35):x=tt(.13);add(fx,np.sin(2*np.pi*(105*x+3*(1-np.exp(-x*70))))*np.exp(-x*30)+filt(noise(.13),[500,3000],'band')*np.exp(-x*75)*.7,t,g)
def stamps(a,b,sp,g):
    n=int(a*2.6*sp);
    while (n+.75)/(2.6*sp)<b:
        t=(n+.75)/(2.6*sp);n+=1
        if t>a:stamp(t,g)
def paper(a,b,g,r=22):
    for t in np.arange(a,b,1/r):x=tt(.07);add(fx,filt(noise(.07),[1800,9000],'band')*np.sin(np.pi*x/.07)**2,t+rng.uniform(0,.04),g*rng.uniform(.4,1),rng.uniform(-.6,.6))
def crowd(a,b,g):
    n=int((b-a)*SR);x=np.arange(n)/SR;y=sum(filt(noise(b-a+.01)[:n],[f,f*1.5],'band')*(.6+.4*np.sin(2*np.pi*r*x+f)) for f,r in((420,3.1),(800,4.3),(1500,5.2),(2500,6.1)));add(fx,env(y,.04,.15),a,g)
def crash(t,g=.4):
    x=tt(.6);add(fx,filt(noise(.6),[2200,11000],'band')*np.exp(-x*11),t,g*.8)
    for i in range(9):add(fx,np.sin(2*np.pi*rng.uniform(2200,6500)*x)*np.exp(-x*rng.uniform(14,30)),t+rng.uniform(0,.13),g*.22,rng.uniform(-.5,.5))
def scratch(t,g=.3):x=tt(.28);f=np.interp(x,[0,.1,.18,.28],[500,2600,900,200]);add(fx,filt((2*((np.cumsum(f)/SR)%1)-1)+noise(.28)*.5,[600,6000],'band')*np.sin(np.pi*x/.28)**.5,t,g)
def tick(t,g,p=0):x=tt(.04);add(fx,(np.sin(2*np.pi*2300*x)+.6*np.sin(2*np.pi*3700*x))*np.exp(-x*170),t,g,p)
B=60/124
CHR=[(48,[60,64,67]),(43,[59,62,67]),(45,[60,64,69]),(41,[60,65,69])];MEL=[79,None,76,79,84,None,83,81, 79,None,74,79,83,None,81,79, 81,None,76,81,84,None,86,84, 81,79,77,None,76,77,79,None]
def groove(a,b,g=1,tr=0,lead=1,n0=0):
    n=n0
    for t in np.arange(a,b-.06,B/2):
        r,c=CHR[(n//8)%4];k=n%8;s=n%32
        if k in(0,3,4,6):add(mus,bass(r+tr-(0 if k!=6 else -7),.3),t,.24*g)
        if k%2:[add(mus,pluck(m+tr,.22,1.2),t+i*.008,.05*g,.35) for i,m in enumerate(c)]
        if lead and MEL[s]:add(mus,pluck(MEL[s]+tr,.4,1.3),t,.095*g,-.2);add(mus,bell(MEL[s]+tr,.6),t,.028*g,-.2)
        if k in(0,4):add(fx,kick(),t,.33*g)
        if k in(2,6):add(fx,clap(),t,.14*g)
        add(fx,hat(),t,.035*g,.3);add(fx,hat(),t+B/4,.018*g,.3);n+=1
def tuba(a,b,g=1):
    for n,t in enumerate(np.arange(a,b-.05,B)):add(mus,bass([36,43,36,42][n%4],.34),t,.27*g);add(mus,pluck([60,63,60,66][n%4],.16,1.5),t+B/2,.06*g,.3);tick(t+B/2,.05*g,-.3)
S2={k:v for k,v in Z.items()}
# 1 hook: cold open with everything on
crowd(0,Z['hook'][1]-.05,.10);groove(0,Z['hook'][1]-.06,1);add(fx,whoosh(.5,800,7000),0,.2)
for i in range(4):boing(.35+i*.55,.05)
a=A('me');wh(a);scratch(a-.05,.32);boom(.35,a+.02,52);stamps(a+.1,Z['me'][1],1,.36)
a,b=Z['work'];tuba(a,b);stamps(a,b,1.25,.3);paper(a,b,.06)
# dogs
a,b=Z['dog'];wh(a);groove(a,b,.8,0,1);poof(q['dog'],.5);bark(q['dog']+.38,520,.3);bark(q['dog']+.6,560,.3)
a,b=Z['big'];groove(a,q['big']-.05,.8,0,1,8);k=q['big']+.1;poof(k-.1,.8);boom(.85,k,34);boom(.5,k+.45,38);bark(k+.95,125,.62,.42);crowd(k+.15,b,.07)
# mayor
a,b=Z['hair'];wh(a);groove(a,b,.8,2,1);k=q['hair']+.07;poof(k,.5);boing(k+.05,.24)
a,b=Z['hair2'];groove(a,q['all']-.1,.55,2,0);k=q['all']-.15;x=tt(1.1);add(fx,env(np.sin(2*np.pi*np.cumsum(np.interp(x,[0,1.1],[110,520])+25*np.sin(2*np.pi*11*x))/SR),.02,.2),k,.17);add(fx,whoosh(1.1,200,2500),k,.4);boom(.55,k+.1,40);groove(k+.35,b,.9,2,1,8);crowd(k+.3,b,.06)
# mondays
a,b=Z['days'];wh(a);groove(a,q['two']-.5,.8,0,1);k=q['mon']+.1;pop(k,.35,300,1600);add(fx,whoosh(.5,500,5000),k,.4);crowd(k+.15,q['two']-.3,.07)
x=tt(.4);add(fx,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,.4],[1500,300]))/SR)*np.minimum(1,x/.05),q['two']-.4,.13);boom(.9,q['two'],38);stamp(q['two'],.6)
for i,m in enumerate((63,62,61,60)):add(mus,pluck(m-5,.5 if i<3 else .9,1.8),q['two']+.55+i*.21,.17);add(mus,bass(m-24,.4),q['two']+.55+i*.21,.15)
# cat
a,b=Z['cat'];wh(a);groove(a,b,.8,5,1);k=q['cat']-.15;poof(k,.45);meow(k+.35,.2);crowd(k+.3,b,.05)
a,b=Z['cat2'];e=b-.95
for i,t in enumerate(np.arange(a+.05,e-.1,B)):add(mus,pluck([48,55,51,54][i%4],.3,1.4),t,.12);tick(t+B/2,.06)
x=tt(max(.3,e-a-.4));add(fx,filt(noise(len(x)/SR+.01)[:len(x)],[500,1600],'band')*np.sin(np.pi*x/x[-1])*(np.sin(2*np.pi*9*x)>-.3),a+.35,.05);crash(e+.42,.5);meow(e+.62,.13,.34)
# tired, blink, buried
a,b=Z['tired'];wh(a);
for n,t in enumerate(np.arange(a,b-.05,B*1.25)):add(mus,bass([36,34,33,31][n%4],.6),t,.26);add(mus,pluck([60,58,57,55][n%4],.4),t,.06);tick(t,.08,-.3);tick(t+B*.62,.05,.3)
stamps(q['eat']-.1,b,.9,.3)
a,b=Z['blink'];k=q['blink']+.22;add(mus,pad([59,60,66],max(.4,k-a)),a,.14);x=tt(.12);add(fx,filt(noise(.12),[200,1200],'band')*np.sin(np.pi*x/.12)**2,k-.1,.3);stamp(k,.3)
a,b=Z['bury'];add(fx,whoosh(.3,400,5000),a-.1,.5);boom(.55,a+.02,40);paper(a,a+.7,.14,40)
for i in range(4):stamp(a+1.0+i*.22,.16)
# the last wish
a,b=Z['last'];
for i,m in enumerate((88,86,83,81,79,76,74,72)):add(mus,bell(m,1.8),a+.2+i*.26,.05,(-1)**i*.4)
add(mus,pad([60,64,67,71],b-a+.6),a,.12);paper(a+2.0,a+2.2,.1)
LUL=[(76,2),(79,1),(84,3),(83,1),(81,1),(79,1),(76,3),(77,2),(81,1),(79,2),(76,1),(74,1),(76,1),(77,1),(79,3)];LC=[[48,55,64],[48,55,64],[53,57,65],[48,55,64],[53,57,65],[48,55,64],[43,55,62],[48,55,64]]
a=A('note');b=Z['sleep'][1];bt=.44;t=a;i=0
while t<b-.4:
    m,n=LUL[i%len(LUL)];felt(m,2.6,.12,t,.1);add(mus,bell(m+12,1.6),t,.018,.3);t+=n*bt;i+=1
t=a;i=0
while t<b-.4:
    c=LC[i%8];[felt(c[k],2.2,.07,t+k*bt,-.3+.2*k) for k in range(3) if t+k*bt<b-.3];add(mus,pad(c,min(3*bt+.6,b-t+.3)),t,.1);t+=3*bt;i+=1
a,b=Z['sleep']
for t in np.arange(a+1.0,b-.7,1.5):x=tt(.8);add(fx,filt(noise(.8),[180,700],'band')*np.sin(np.pi*x/.8)**2*(.7+.3*np.sin(2*np.pi*24*x)),t,.12)
# morning & the flood
a,b=Z['morn'];groove(a,b-.15,.75,0,1)
for i in range(6):x=tt(.1);add(fx,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,.05,.1],[2900,4100,3300]))/SR)*np.sin(np.pi*x/.1),a+.1+i*.19+(i%2)*.05,.05,(-1)**i*.5)
a,b=Z['flood'];k=a+.32;x=tt(.5);add(fx,filt(noise(.5),[60,300],'band')*np.linspace(0,1,len(x))**2,k-.5,.6);boom(1.0,k,32);stamp(k,.6);paper(k,b+.1,.2,60);x=tt(b-k);add(fx,filt(noise(b-k+.01)[:len(x)],[150,3500],'band')*np.exp(-x*1.1),k,.42)
for n in range(3):[add(mus,pluck(m,.5,1.8),k+.02+n*.3,.1) for m in(60,63,66,69)];
# end
a,b=Z['end'];groove(a,b-.2,.85,0,1);paper(a,b-.3,.035);
for i,t in enumerate((q['com']-.05,q['com']+.35)):pop(t,.32,420+90*i,1300+150*i);add(mus,bell(91+5*i,1),t,.07)
meow(LE['z2']+.12,.12,.4);stamp(b-.12,.7);boom(.5,b-.12,48)
def ir(d,dk,lo,hi):
    x=tt(d);return np.stack([filt(noise(d),[lo,hi],'band')*np.exp(-x*dk) for _ in 'ab'],1)
def rev(b,i,w):
    o=np.stack([fftconvolve(b[:,c],i[:,c])[:N] for c in(0,1)],1);return o*(w*np.sqrt((b**2).mean())/(np.sqrt((o**2).mean())+1e-9))
R1=ir(1.5,3.6,250,7000);R0=ir(.5,10,300,7000);v=np.stack([vo,vo],1);v=v+rev(v,R0,.035);mus=mus+rev(mus,R1,.22);fx=fx+rev(fx,R1,.16)
e=np.sqrt(np.maximum(0,filt(vo**2,6,'low')));du=1/(1+9*e);bed=(mus*.85+fx*.72)*du[:,None];m=v*1.55+bed;t=np.arange(N)/SR;m*=np.interp(t,[0,.004,T['END']-.08,T['END']-.005],[0,1,1,0])[:,None]
assert np.isfinite(m).all();pk=np.abs(m).max();sf.write(f'vo_{LG}.wav',v,SR);m=m/pk*.9;sf.write(f'mix_{LG}.wav',m,SR)
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print(LG,'peak %.2f'%pk)
print(' '.join('%s %.0f/%.0f'%(i,db(filt(v[int(a*SR):int((a+d)*SR),0]*1.55,[300,4000],'band')),db(filt(bed[int(a*SR):int((a+d)*SR),0],[300,4000],'band'))) for i,a,d in T['lines']))
