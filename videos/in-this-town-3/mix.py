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
    else: add(voL,x,t,{'f1':1.4,'gp':1.35,'d1':1.25,'k2':1.1}.get(i,1))
# --- wind bed + drone
w=filt(noise(N/SR+.1)[:N],[180,900],'band'); lfo=.5+.5*np.sin(2*np.pi*.09*np.arange(N)/SR+1); 
def gate(a,b,f=.4):
    t=np.arange(N)/SR; return np.clip((t-a)/f+.5,0,1)*np.clip((b-t)/f+.5,0,1)
Z={k:(v['t0'],v['t1']) for k,v in S.items()}; W=T['W']
out=sum(gate(*Z[k])*q for k,q in dict(title=1,door=.6,hat=.6,child=.4,whisper=.6,meadow=.25,porch=.2,kite=.35,turn=.7,fade=.8,found=1,outro=.3).items())
for c,s in((0,1),(1,-1)): fx[:,c]+=w*.035*out*(.6+.4*s*np.sin(2*np.pi*.13*np.arange(N)/SR))*(.5+lfo)
t=np.arange(N)/SR
kx=[(0,.5),(Z['hat'][0],.9),(Z['child'][0],1.2),(Z['whisper'][1],1.4),(Z['dial'][0],.9),(Z['dial'][1],1.3),(Z['travel'][1]-.2,.8),(Z['meadow'][0]+.2,.0),(W['gp'][8]-.2,.0),(Z['speak'][1],.9),(Z['fade'][1],1.4),(Z['found'][1]-.3,1.7),(Z['outro'][0]+.2,.1),(T['END'],.05)]
rise=np.interp(t,*zip(*kx))
for f,a in((36.7,1),(55.0,.55),(73.6,.4),(77.9,.16)):
    for c in(0,1): mus[:,c]+=.055*a*rise*np.sin(2*np.pi*f*t*(1+(c-.5)*.0016)+.8*np.sin(2*np.pi*.07*t+a*5))
hx=[(0,0),(Z['door'][1],.2),(Z['whisper'][1],1.0),(Z['dial'][0],0),(Z['turn'][0],0),(Z['found'][0],1.2),(Z['found'][1]-.4,.8),(Z['outro'][0],0)]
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
toll(.3,.18); boom(.35,.25); mbox(.4,Z['door'][0]+1,.5,.045,.1)
boom(.35,A('door'),40); sting(W['a1'][3]-.15,.13); q=A('door')
while q<Z['whisper'][1]: heart(q,.15); q+=.85
suck(W['a2'][3],.7,.1); x=tt(.9); add(fx,filt(noise(.9),[700,3500],'band')*np.sin(np.pi*x/.9)**2,W['a2'][5]+.1,.09)
sting(W['a2'][5]+.9,.22); boom(.45,W['a2'][5]+.9,38)
zap(W['b1'][4]-.15,.08); boom(.3,W['b1'][4]-.1,44); mbox(W['b1'][4],A('whisper'),.55,.04,.45); boom(.35,W['b1'][12],38)
zap(A('whisper'),.09); suck(W['w1'][0]-.05,.4,.1)
a=A('dial'); step(a+.05,W['c1'][6]-.1,.24,.2); step(a+.17,W['c1'][6]-.1,.24,.12)
a,b=Z['dial']; x=tt(b-a); hum=np.sin(2*np.pi*98*x+1.5*np.sin(2*np.pi*4*x))*.5+np.sin(2*np.pi*147*x+np.sin(2*np.pi*3.1*x))*.35+filt(noise(b-a),[900,2600],'band')*(.5+.5*np.sin(2*np.pi*4*x))*.2
add(fx,env(hum,.3,.2),a,.07)
for i,q in enumerate(np.arange(a+.1,b,.25)): tick(q,.06 if i%2 else .1,(-1)**i*.4)
add(mus,bell(86,1.8),W['c1'][-1],.09); P=W['c1'][-1]+.75; knock(P+.1,.35); boom(.45,P+.15,38); rush(P+.15,b-P-.15,.17)
# travel
a,b=Z['travel']; x=tt(b-a); boom(.6,a,34); y=filt(noise(b-a),[300,5000],'band')*(.5+.5*np.sin(2*np.pi*7*x)); add(fx,env(y,.05,.1),a,.075)
for i,q in enumerate(np.arange(a,b-.05,.125)): add(mus,pluck([62,69,74,77,81,77,74,69][i%8]+12*(i//16),.35),q,.09,(-1)**i*.4)
for i,q in enumerate(np.arange(a+.2,b-.6,.1)): tick(q,.12,(-1)**i*.6)
rush(b-.7,.7,.2)
# a warm life: soft felt piano, strings and birds
a,b=A('meadow'),W['gp'][8]-.15
CH=[(50,[62,66,69]),(47,[62,66,71]),(43,[62,67,71]),(45,[61,64,69])]
TN=[78,None,81,None,83,81,78,None,76,None,78,None,74,None,None,None,74,None,78,None,79,78,76,None,73,None,76,None,69,None,None,None]
def felt(m,d,g,q,p=0):
    x=tt(d); f=hz(m); y=(np.sin(2*np.pi*f*x)+.32*np.sin(4*np.pi*f*x)*np.exp(-x*3)+.1*np.sin(6*np.pi*f*x)*np.exp(-x*6))*np.exp(-x*1.7); add(mus,env(y,.006,.2),q,g,p)
u=.36;n=0;q=a+.15
while q<b-.3:
    bar=(n//8)%4; r,c=CH[bar]; k=n%8
    if k==0: felt(r,2.6,.10,q)
    felt([c[0],c[1],c[2],c[1]][k%4],1.4,.036,q,(-1)**k*.35)
    v=TN[n%32]
    if v and q>a+2.6: felt(v,2.0,.075,q,.1)
    q+=u*(1+rng.normal(0,.01)); n+=1
x0=a+.1
for i in range(int((b-a)/(8*u))+1):
    q=a+.15+i*8*u; d=min(8*u+.6,b-q+.3)
    if d<1: break
    x=tt(d)
    for m in CH[i%4][1]:
        for p in(-.5,.5): add(mus,env(filt(2*((hz(m)*(1+p*.005)*x+.0008*np.sin(2*np.pi*5*x)*hz(m)/100)%1)-1,1300,'low'),.7,.6),q,.011+.006*(q>A('watch')),p)
def bird(q,p,g=.03):
    for i in range(int(rng.integers(2,5))): d=.09; x=tt(d); f0=rng.uniform(2600,3900); add(fx,np.sin(2*np.pi*(f0*x+rng.uniform(-1,1)*4500*x*x))*np.sin(np.pi*x/d)**2,q+i*.13,g,p)
for q in np.arange(a+.4,A('stars')-.3,1.35): bird(q+rng.uniform(0,.5),rng.uniform(-.8,.8))
for q in np.arange(A('laugh'),W['gp'][0],1.9): bird(q+rng.uniform(0,.5),rng.uniform(-.8,.8),.02)
rush(a,.8,.16,False); add(mus,bell(86,2),a+.1,.08)
for i,q in enumerate(np.arange(A('porch')+.2,A('kids'),1.05)): creak(q,.35,.018)
q0=A('kids'); step(q0,q0+1.5,.13,.10)
def giggle(q,f0,g,p,n=6):
    for i in range(n): d=.1; x=tt(d); f=f0*(1.12-.035*i+rng.normal(0,.02)); y=filt(2*((np.cumsum(f*(1+.25*np.sin(np.pi*x/d)))/SR)%1)-1,[600,3200],'band'); add(fx,y*np.sin(np.pi*x/d)**2,q+i*.155,g*(1-.08*i),p)
giggle(W['kid'][-1]+1.0,430,.09,-.4); giggle(W['kid'][-1]+1.25,370,.08,.4)
x=tt(Z['kite'][1]-A('kite')); add(fx,env(filt(noise(len(x)/SR+.01)[:len(x)],[400,1800],'band')*(.6+.4*np.sin(2*np.pi*1.7*x)),.3,.4),A('kite'),.05); giggle(W['h1'][-1]+.45,420,.05,-.5,5)
for q in np.arange(A('stars')+.05,Z['stars'][1]-.1,.31): 
    x=tt(.16); add(fx,np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*31*x)>0)*np.sin(np.pi*x/.16),q,.012,rng.uniform(-.8,.8))
giggle(W['h3'][-1]+.45,400,.07,-.5,6); giggle(W['h3'][-1]+.6,190,.10,0,6)
aa,bb=W['i2'][5]-.2,Z['give'][1]
for i,q in enumerate(np.arange(aa,bb-.2,.12)): add(mus,bell([74,78,81,86,90,93][int(rng.integers(6))],.9),q,.018,rng.uniform(-.8,.8))
# the clock stops the music
q=W['gp'][8]; toll(q,.22); boom(.4,q,38)
for i,z in enumerate(np.arange(q+.5,Z['fade'][1],.5)): tick(z,.10,(-1)**i*.4)
q=A('turn')
while q<Z['found'][1]-1: heart(q,.22); q+=.74
boom(.35,W['k1'][1],40); mbox(A('turn')+.3,Z['fade'][1],.62,.045,1.3)
suck(W['k2'][3]+.5,.8,.12); sting(W['k2'][3]+.2,.18); zap(A('fade')+2.9,.08)
a=A('found'); boom(.65,a,34); sting(a,.26); toll(a+.05,.24); toll(a+1.7,.22); toll(Z['found'][1]-1.3,.2); boom(.5,W['l1'][3],36); suck(Z['found'][1]-2.4,.5,.1); boom(.6,Z['found'][1]-2.4,34)
# outro: warm music box in major
a=A('outro'); 
for i,q in enumerate(np.arange(a+.05,T['END']-.7,.23)): add(mus,bell([74,78,81,86,85,81,78,81,71,74,78,83,81,78,74,73][i%16],1.4),q,.05,(-1)**i*.35)
for i,q in enumerate(np.arange(a+.05,T['END']-.7,.92)): add(mus,bell([50,47,43,45][i%4]+0,1.8),q,.09); add(fx,kick(),q,.2); add(fx,clap(),q+.46,.05)
for q in(W['z1'][6]-.05,W['z1'][8]-.05): x=tt(.16); add(fx,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,.08],[380,1050]))/SR)*np.exp(-x*20),q,.28); add(mus,bell(93,1),q+.05,.05)
R1=ir(2.6,2.1,180,5200); R0=ir(.9,6.5,250,6000)
vr=voL+rev(voL,R0,.17); wr=wh+rev(wh,R1,.42)
mus=mus+rev(mus,R1,.45); fx=fx+rev(fx,R1,.35)
v=voL[:,0]+wh[:,0]; e=np.sqrt(np.maximum(0,filt(v**2,5,'low'))); duck=1/(1+13*e)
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
