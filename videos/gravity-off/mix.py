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
def splash(): t=tt(1.4); return filt(noise(1.4),[300,7000],'band')*np.exp(-t*3.6)*np.minimum(1,t/.02)
def plop(f=300): return env(sweep(f,f*2.6,.11),.004,.03)
OFF,BACK,END=T['OFF'],T['BACK'],T['END']; S={s['k']:s for s in T['shots']}
prog=[(48,[60,64,67]),(45,[57,60,64]),(53,[57,60,65]),(55,[59,62,67])]
def groove(t0,t1,bpm=124):
    b=60/bpm; i=0; t=t0
    while t<t1-.02:
        r,c=prog[(i//8)%4]
        if i%2==0: add(mus,kick(),t,.5) if i%4==0 else add(mus,clap(),t,.28)
        add(mus,hat(),t,.12,.3)
        if i%4 in(0,3): add(mus,bass(r-12),t,.38)
        if i%2==1:
            for q,m in enumerate(c): add(mus,pluck(m+12,.3),t+q*.006,.13,-.25+q*.25)
        if i%8 in(0,3,6): add(mus,pluck(c[(i*5)%3]+24,.4),t,.13,.35)
        t+=b/2; i+=1
groove(.05,OFF)
# floating section: music box + pad, building in the second half
b=60/112; t=OFF+.9; i=0
while t<BACK-.1:
    r,c=prog[(i//16)%4]
    if t>BACK-6.6: c=[57,60,63] if (i//8)%2 else [56,59,62]; r=c[0]-12
    if i%16==0: add(mus,pad([m for m in c]+[c[0]+12],b*8+.6),t,.2)
    a=[0,1,2,1,0,2,1,2][i%8]; add(mus,bell(c[a]+(24 if i%3 else 12)),t,.13,.4*np.sin(i))
    if i%8 in(0,5): add(mus,bass(r-12,.7),t,.3)
    if t>OFF+12 and t<BACK-6.6:
        if i%8==4: add(mus,clap(),t,.12)
        if i%4==0: add(mus,kick(),t,.26)
        if i%2: add(mus,hat(),t,.07,-.3)
    t+=b/2; i+=1
# fall: drum roll + rising plucks
t=S['fall']['t0']; i=0; e=S['splash']['t0']+.5
while t<e:
    add(mus,kick(),t,.36); add(mus,clap(),t+.055,.1); add(mus,pluck(60+[0,3,6,9][i%4]+i//4,.2),t,.16,.3*(-1)**i); t+=.13; i+=1
groove(S['fine']['t0'],END-.95)
add(mus,bell(84),END-.93,.25); add(mus,pad([60,64,67,72],.95),END-.95,.22)
# effects
for s in T['shots'][1:]:
    if s['k'] not in('splash','fall'): add(fx,whoosh(.3),s['t0']-.14,.16)
def off(t,g=1): add(fx,env(sweep(700,70,.7,.8),.005,.2),t,.32*g); add(fx,plop(500),t,.4*g); add(fx,whoosh(.9,200,1500),t,.2*g)
off(OFF); off(END-.95,.9)
def at(k,i=None,d=0): return S[k]['t0']+(S[k]['ln'][i] if i is not None else 0)+d
add(fx,env(sweep(180,520,.8),.1,.3),at('feet',1),.12)
for i in range(14): add(fx,plop(420+rng.random()*600),at('cereal')+.45+i*.075,.11,rng.uniform(-.6,.6))
def bark():
    t=tt(.13); x=sweep(620,300,.13,1,'saw'); return env(filt(x+.3*noise(.13),[350,2600],'band'),.004,.05)
for d in(.05,.27): add(fx,bark(),at('dog',0,.62+d),.55,.3)
add(fx,bark(),at('dog',2,.95),.4,.3)
def honk(f=392,d=.28): t=tt(d); return env(np.tanh(2*(np.sin(2*np.pi*f*t)+np.sin(2*np.pi*f*1.26*t))),.01,.05)
add(fx,honk(),at('cars')+.02,.1,-.4); add(fx,honk(330,.4),at('cars',1,-.3),.09,.4); add(fx,env(sweep(90,420,1.3),.2,.4),at('cars',1,-.4),.13)
for i in range(16): add(fx,plop(150+rng.random()*260),at('pool')+.1+i*.11,.17,rng.uniform(-.7,.7))
add(fx,env(sweep(200,640,1.4),.1,.2),at('toilet')+.35,.1)
tb=at('toilet',1,-.12); add(fx,kick(),tb,.7); add(fx,env(np.sin(2*np.pi*700*tt(.12))*np.exp(-tt(.12)*35)),tb,.4)
D=at('dunk')+1.45; add(fx,whoosh(.25,1500,7000),D,.4); add(fx,env(np.sin(2*np.pi*190*tt(.3))*np.exp(-tt(.3)*12)),D,.35)
for x in(.08,.3): add(fx,env(np.sin(2*np.pi*110*tt(.12))*np.exp(-tt(.12)*30)),at('dunk')+x,.4)
add(fx,env(sweep(300,1200,1.2),.05,.3),at('dunk',1,.2),.1)
for d in(0,.24): add(fx,env(sweep(430,360,.2)*(1+.5*np.sin(2*np.pi*28*tt(.2))),.03,.06),at('cow',0,.75+d),.2,.4)
def moo(d=.8):
    t=tt(d); f=150+35*np.sin(np.pi*t/d); x=2*((np.cumsum(f)/SR)%1)-1; return env(filt(filt(x,[180,700],'band'),900,'low'),.12,.25)
add(fx,moo(),at('cow',2,-.12)+.95+.2,.5,.4)
for i in range(9): add(fx,bell(84+[0,4,7,11,12][i%5]),at('space')+.1+i*.3,.05,rng.uniform(-.7,.7))
for i in(3,2,1): add(fx,env(np.sin(2*np.pi*880*tt(.12))),BACK-i,.3)
add(fx,env(np.sin(2*np.pi*1760*tt(.3))*np.exp(-tt(.3)*8)),BACK,.3); add(fx,env(sweep(1500,350,.6),.02,.1),BACK+.1,.22)
w=filt(noise(4.7),[250,1600],'band'); add(fx,env(w,.4,.1),BACK+.4,.2)
add(fx,moo(.6),at('fall',2,.42),.42,.4); add(fx,env(sweep(1300,260,.8),.02,.05),S['splash']['t0']-.25,.18)
add(fx,splash(),S['splash']['t0']+.5,.6); add(fx,kick(),S['splash']['t0']+.5,.8); add(fx,splash(),S['splash']['t0']+1.12,.45,.1); add(fx,plop(160),S['splash']['t0']+1.12,.5)
b0=at('fine')+.55; add(fx,env(sweep(240,520,.16),.004,.05),b0,.35); add(fx,bark(),b0+.22,.4)
add(fx,splash()[:SR//3],b0,.12); c=at('fine',1,.35); add(fx,bell(91,.4),c,.25)
for i in range(5): add(fx,plop(600+i*90),c+.35+i*.1,.16)
x0=None
for i,t in T['lines']:
    x,r=sf.read(f'voice/{i}.wav'); n=int(len(x)*SR/r); x=np.interp(np.arange(n)*r/SR,np.arange(len(x)),x); k=int(t*SR); x=x[:N-k]; vo[k:k+len(x)]+=x
vo/=np.abs(vo).max(); e=sosfilt(butter(1,5,'low',fs=SR,output='sos'),np.abs(vo)); duck=1-.5*np.clip(e/.09,0,1)
mix=mus*.62*duck[:,None]+fx*.8*(1-.3*(1-duck[:,None])*2)+vo[:,None]*.95
f=int(.12*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]; mix=np.tanh(mix*1.05); assert np.isfinite(mix).all()
sf.write('mix.wav',mix/np.abs(mix).max()*.95,SR); r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); print('rms voice',r(vo),'music',r(mus*.62),'fx',r(fx*.8))
