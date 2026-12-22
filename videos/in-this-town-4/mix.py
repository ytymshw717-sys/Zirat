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
    else: add(voL,x,t,{'c1':1.25,'c2':1.1,'f2':1.2,'g1':1.15}.get(i,1))
# --- wind bed + drone
w=filt(noise(N/SR+.1)[:N],[180,900],'band'); lfo=.5+.5*np.sin(2*np.pi*.09*np.arange(N)/SR+1); 
def gate(a,b,f=.4):
    t=np.arange(N)/SR; return np.clip((t-a)/f+.5,0,1)*np.clip((b-t)/f+.5,0,1)
Z={k:(v['t0'],v['t1']) for k,v in S.items()}; W=T['W']
out=sum(gate(*Z[k])*q for k,q in dict(hook=.2,title=1,corner=1,crack=1.1,portal=.9,miss=.4,home=.8,mom=.5,photo=.3,erased=.5,gone=.8).items())
for c,s in((0,1),(1,-1)): fx[:,c]+=w*.035*out*(.6+.4*s*np.sin(2*np.pi*.13*np.arange(N)/SR))*(.5+lfo)
t=np.arange(N)/SR
kx=[(0,1.1),(Z['title'][0],1.0),(Z['corner'][0],1.3),(Z['crack'][0],1.0),(Z['jump'][0],.7),(Z['world'][0],0),(Z['miss'][0],0),(Z['miss'][1],.5),(Z['home'][1],.9),(Z['photo'][1],1.3),(Z['mine'][1],1.7),(Z['gone'][1],1.5),(Z['outro'][0]+.2,0),(T['END'],0)]
rise=np.interp(t,*zip(*kx))
for f,a in((36.7,1),(55.0,.55),(73.6,.4),(77.9,.16)):
    for c in(0,1): mus[:,c]+=.055*a*rise*np.sin(2*np.pi*f*t*(1+(c-.5)*.0016)+.8*np.sin(2*np.pi*.07*t+a*5))
hx=[(0,.5),(Z['title'][0],0),(Z['corner'][0],.3),(Z['corner'][1],1.0),(Z['crack'][1],0),(Z['home'][1],0),(Z['mom'][1],.6),(Z['photo'][1],1.0),(Z['seat'][0],0),(Z['mine'][0],.5),(Z['mine'][1],1.4),(Z['gone'][1],.7),(Z['outro'][0],0)]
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
# hook
boom(.5,0,36); sting(.02,.16); mbox(.1,Z['title'][0],.42,.05,.35); fizz(W['hk1'][6]-.1,1.1,.09); boom(.4,W['hk1'][6],40); zap(W['hk2'][0]-.12,.09); fizz(W['hk2'][0],Z['title'][0]-W['hk2'][0],.05); boom(.4,W['hk2'][4],38); suck(Z['title'][0],.45,.12)
a=A('title'); boom(.6,a,34); toll(a+.05,.26); toll(a+1.25,.2)
# cornered
a,b=Z['corner']; q=a
while q<W['a2'][3]: heart(q,.24); q+=.62
step(a,b,.42,.13); step(a+.21,b,.42,.10); boom(.4,W['a1'][8],36); sting(W['a1'][10],.13)
c=W['a2'][3]-.05; suck(c,.6,.15); boom(.7,c,32); x=tt(.5); add(fx,filt(noise(.5),[900,9000],'band')*np.exp(-x*9),c,.24); fizz(c,.8,.08); rush(c+.65,.9,.2); boom(.6,c+1.4,36); shim(c+1.1,10,.05)
a,b=c+1.2,Z['jump'][1]; x=tt(b-a); hum=sum(np.sin(2*np.pi*f*x+np.sin(2*np.pi*r*x)) for f,r in((146.8,3.1),(220,2.3),(293.7,4.2),(370,1.7)))/4; add(mus,env(hum,.5,.2),a,.07); fizz(a,b-a,.022)
for i,q in enumerate(np.arange(A('portal'),Z['jump'][1]-.1,.17)): add(mus,bell([74,78,81,85,86,85,81,78][i%8],1),q,.03,(-1)**i*.5)
a=A('jump'); step(a,a+.4,.16,.2); rush(a+.1,.8,.2); boom(.6,a+.88,34); rush(a+.9,.7,.16)
# the other dimension: bouncy, sweet, a little too perfect
a,b=A('world'),Z['ride'][1]-.1; boom(.45,a,40); shim(a,12,.05); CH=[(50,[62,66,69,73]),(55,[62,67,71,74]),(52,[64,67,71,74]),(45,[61,64,69,73])]; TN=[78,81,85,81,83,None,81,78,79,83,86,83,85,None,83,79,76,79,83,79,81,None,79,76,73,76,81,85,83,81,78,76]
u=.25;n=0;q=a+.05
while q<b:
    r,c=CH[(n//8)%4]; k=n%8; v=TN[n%32]; dn=.55 if A('chair')<q<A('stay') else 1
    if k in(0,3,6): add(mus,bass(r-12+12*(k==3),.32),q,.17*dn)
    if k%2: add(mus,pluck(c[(n//2)%4],.4),q,.026,-.35); add(mus,pluck(c[(n//2+2)%4],.4),q,.024,.35)
    if v and q>a+.4: add(mus,bell(v,1.1),q,.045*dn,.15); add(mus,pluck(v,.5),q,.024*dn,-.15)
    if dn==1:
        if k in(0,4): add(fx,kick(),q,.17)
        if k in(2,6): add(fx,clap(),q,.055)
        add(fx,hat(),q,.022,(-1)**n*.4)
    q+=u;n+=1
for i in range(int((b-a)/2)+1):
    q=a+i*2.; d=min(2.5,b-q+.4)
    if d>1.3: add(mus,pad(CH[i%4][1],d),q,.05)
for q in np.arange(a+.3,b,.47): bub(q+rng.uniform(0,.3),.045,rng.uniform(-.8,.8))
rush(W['c2'][7]-.15,1.3,.08); shim(W['d1'][7]-.2,6,.05); shim(W['e1'][6],5,.035,2); boom(.25,W['e1'][7],44)
sting(W['mm1'][5]+.55,.07); rush(A('ride'),1.6,.09)
# missing home
a,b=Z['miss']; 
for i,(m,q) in enumerate(zip([74,73,69,66,67,66,62,61],np.arange(a+.05,b,.52))): felt(m,2.4,.11,q); felt(m-24 if i%2==0 else m-12,2.4,.05,q,.3)
add(mus,pad([50,57,62,66],b-a),a,.07); fizz(a,W['g1'][5]-a,.015)
a=A('home'); rush(a,.9,.18,False); boom(.4,a,38); step(a+.1,W['h1'][5]-.25,.46,.15); step(a+.33,W['h1'][5]-.25,.46,.11); suck(a+2.0,.6,.09); mbox(a+.6,Z['mom'][0],.6,.04,.2)
for i in range(3): knock(W['h1'][6]+.05+i*.286,.42)
a=A('mom'); creak(a-.35,.8,.05); boom(.45,W['mm2'][2],36); sting(W['mm2'][5]+.55,.2); boom(.5,W['mm2'][5]+.55,38)
a=A('photo'); mbox(a,Z['erased'][1],.5,.05,.7); fizz(W['i1'][2]-.15,.9,.09); boom(.45,W['i1'][2],38)
a,b=Z['erased']; fizz(a,b-a,.03); suck(W['j1'][6],.7,.12); boom(.55,W['j1'][6],34); fizz(W['j1'][6]-.1,1.1,.09)
for i,q in enumerate(np.arange(a,Z['mine'][1],.5)): tick(q,.08,(-1)**i*.4)
a=A('seat'); boom(.3,a,42); mbox(a+.1,Z['mine'][0],.66,.04); sting(W['k1'][4],.2); boom(.5,W['k1'][5],36)
q=A('mine')
while q<Z['mine'][1]: heart(q,.24); q+=.8
boom(.4,W['w1'][4]-.1,36); boom(.55,W['w1'][7],32); sting(W['w1'][7]+.3,.2); suck(Z['mine'][1],.4,.12)
a=A('gone'); fizz(a,1.5,.08); suck(a+1.38,.9,.12); boom(.75,a+1.4,30); toll(a+1.42,.26); toll(a+2.5,.18)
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
for i,q in enumerate((W['z1'][3],W['z2'][0],W['z2'][1],W['z2'][3])): x=tt(.16); add(fx,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,.08],[380+60*i,1050+120*i]))/SR)*np.exp(-x*20),q-.05,.28); add(mus,bell([86,90,93,98][i],1),q,.06)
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
