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
S={s['k']:s for s in T['shots']}; END=T['END']; ks=[s['k'] for s in T['shots']]
def at(k,i=None,d=0): return S[k]['t0']+(S[k]['ln'][i] if i is not None else 0)+d
def end(k): return S[k]['t1']
prog=[(48,[60,64,67]),(45,[57,60,64]),(53,[57,60,65]),(55,[59,62,67])]
funk=[(50,[62,65,69]),(55,[59,62,65]),(48,[60,64,67]),(45,[57,61,64])]
def groove(t0,t1,bpm=124,pr=prog,g=1,drums=1,tr=0):
    b=60/bpm;i=0;t=t0
    while t<t1-.02:
        r,c=pr[(i//8)%4]; r+=tr; c=[x+tr for x in c]; last=t>t1-b*2.1
        if drums and i%2==0: add(mus,kick(),t,.5*g) if i%4==0 else add(mus,clap(),t,.28*g)
        if drums: add(mus,hat(),t,.12*g,.3)
        if last and drums and i%2: add(mus,clap(),t,.16*g)
        if i%4 in(0,3): add(mus,bass(r-12),t,.38*g)
        if i%2==1:
            for q,m in enumerate(c): add(mus,pluck(m+12,.3),t+q*.006,.13*g,-.25+q*.25)
        if (i//32)%2 and i%8 in(1,2,5,7): add(mus,bell(c[(i*3)%3]+24,.6),t,.09*g,-.35)
        elif i%8 in(0,3,6): add(mus,pluck(c[(i*5)%3]+24,.4),t,.13*g,.35)
        t+=b/2;i+=1
def sneak(t0,t1,bpm=104):   # tiptoe plucks
    b=60/bpm;i=0;t=t0; seq=[45,48,52,51,45,48,50,47]
    while t<t1-.02:
        add(mus,pluck(seq[i%8]+12,.25),t,.3); add(mus,bass(seq[i%8],.18),t,.2)
        if i%2: add(mus,hat(),t,.1,.3); add(mus,pluck(seq[i%8]+27,.2),t,.09,-.3)
        t+=b/2;i+=1
def dream(t0,t1,chords,bpm=84,g=1):
    b=60/bpm;i=0;t=t0
    while t<t1-.05:
        c=chords[(i//8)%len(chords)]
        if i%8==0: L=min(b*4+.6,t1-t+.4); add(mus,pad([x for x in c]+[c[0]-12],L),t,.24*g)
        add(mus,bell(c[[0,1,2,1,2,1,0,2][i%8]]+12),t,.13*g,.4*np.sin(i)); t+=b/2;i+=1
sad=[[57,60,64],[53,57,60],[60,64,67],[55,59,62]]; warm=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]]
groove(.05,at('alarm'),128)
groove(at('hate'),at('find'),104,g=.75); sneak(at('find'),at('cookie')); groove(at('cookie'),at('lean',0,.3),120)
add(mus,pad([45,51,57],3.6),at('ding'),.3)
groove(at('meet',1),at('lazy',0),124); sneak(at('lazy'),at('chain'),96)
groove(at('chain'),at('wrong'),138,funk); sneak(at('wrong'),at('wed'),112)
groove(at('wed'),at('bed'),134,funk,1.05,1,2)
dream(at('bed'),at('run'),sad); groove(at('run'),at('undo'),140,[(45,[57,60,64]),(44,[56,59,64])],.8)
sneak(at('undo'),at('nod'),88); dream(at('nod'),at('press'),sad[:2],84)
for i in range(3): add(mus,kick(),at('press',i),.9); add(mus,bass(33,.6),at('press',i),.5)
dream(at('pops')+.3,at('only'),[[57,60,64],[53,57,60]],84,.8); groove(at('only'),at('sticker'),100,g=.6)
add(mus,pad([45,51,56],3.4),at('sticker')+.2,.34)
sneak(at('remember'),at('wake'),80); groove(at('wake')+.35,at('home'),116,g=.8); dream(at('home'),at('never'),warm,92,1.1); groove(at('home',2),at('never'),92,g=.45)
add(mus,pad([45,52,57,60],3.2),at('never'),.26)
B=at('almost',1,.75); groove(B+.65,END-.1,132)
for x in(60,64,67,72,84): add(mus,pluck(x+12,.5),END-.35,.12)
# ---- effects
saw=lambda f,d:2*((f*tt(d))%1)-1
def bark():
    t=tt(.13); x=sweep(620,300,.13,1,'saw'); return env(filt(x+.3*noise(.13),[350,2600],'band'),.004,.05)
def moo(d=.9):
    t=tt(d); f=150+35*np.sin(np.pi*t/d); x=2*((np.cumsum(f)/SR)%1)-1; return env(filt(x,[180,800],'band'),.12,.25)
def ding(): return bell(88,1.6)+.6*bell(95,1.6)
def popn(f=420): return env(sweep(f,f*2.4,.09),.003,.03)
def zap(): return env(sweep(300,2400,.28),.01,.1)*.5+.3*filt(noise(.28),2500,'high')*np.exp(-tt(.28)*9)
def thump(): return kick()+.4*filt(noise(.22),500,'low')
for a,b in zip(T['shots'],T['shots'][1:]):
    if b['k'] not in('oh','pops','press','ding'): add(fx,whoosh(.26),b['t0']-.12,.13)
    if a['day']!=b['day']: add(fx,bell(79),b['t0'],.3); add(fx,bell(84),b['t0']+.12,.3)
add(fx,popn(),at('h2')+.12,.6)
for i in range(26): add(fx,popn(300+rng.random()*700),at('h3')+.05+i*.04,.22,rng.uniform(-.8,.8))
for i in range(26): add(fx,env(np.sin(2*np.pi*(2100 if i%2 else 1700)*tt(.05))),at('alarm')+.25+i*.057,.16)
add(fx,thump(),at('hate',1,.75),.5); add(fx,thump(),at('homework')+.55,1); add(fx,env(sweep(500,160,.7),.02,.1),at('broccoli',0,.1),.18)
add(fx,whoosh(.6,200,2500),at('find')+2.1,.5); add(fx,bell(91),at('find')+2.6,.2); add(fx,thump(),at('sign')+1.35,.15)
for i in(1,2): add(fx,zap(),at('cookie',i,-.12),.5); add(fx,popn(600),at('cookie',i),.4)
for i in range(44): add(fx,popn(260+rng.random()*380),at('pile')+i*.055,.16,rng.uniform(-.7,.2))
z=at('lean',0,.25); add(fx,env(sweep(900,300,.9)*(1+.4*np.sin(2*np.pi*9*tt(.9))),.02,.1),z,.2)
z=at('lean',1,.15); add(fx,zap(),z,.9); add(fx,thump(),z+.74,1); 
for i in range(18): add(fx,popn(240+rng.random()*300),z+.75+rng.random()*.7,.18,-.4)
x=filt(noise(1.2),[80,700],'band'); add(fx,env(x,.1,.5),at('ding'),.5); add(fx,ding(),at('ding',0,1.0),.7); add(fx,ding(),at('ding',1,.1),.7)
for i,x0 in enumerate([.7,1.15,1.6,2.05]): add(fx,ding(),at('more')+x0,.3); add(fx,popn(400+i*90),at('more')+x0+.05,.5)
for i in range(22): add(fx,filt(noise(.04),3000,'high')*np.exp(-tt(.04)*60),at('j1')+i*.085,.25)
for d in(.3,.55,1.3): add(fx,bark(),at('j2')+d,.4,.2)
for i in range(6): add(fx,filt(noise(.09),[700,3000],'band')*np.exp(-tt(.09)*30),at('j3')+.15+i*.3,.35)
for i in range(3): add(fx,env(np.sin(2*np.pi*(95+8*i)*tt(.7))*np.abs(np.sin(2*np.pi*11*tt(.7))),.2,.3),at('lazy',2,.2+i*.85),.2)
for i in range(14): add(fx,ding(),at('chain')+i*.3125,.1); add(fx,popn(350+rng.random()*500),at('chain')+i*.3125+.04,.35,rng.uniform(-.5,.5))
add(fx,env(filt(noise(1.6),[80,900],'band'),.2,.6),at('wrong'),.35)
add(fx,env(sweep(200,900,1.1),.05,.2),at('tall')+.25,.2); add(fx,env(sweep(1500,1900,.4)*(1+.5*np.sin(2*np.pi*14*tt(.4)))),at('tiny')+1.2,.12); add(fx,env(sweep(700,350,.5),.02,.1),at('flip')+.7,.2)
add(fx,moo(),at('moo',1,1.3),.7,.2)
def steps(a,b,g=.35,f=.45):
    t=a
    while t<b: add(fx,thump()[:SR//8],t,g); t+=f
steps(at('wed'),end('wed'))
add(fx,splash(),at('swim')+.35+1.05,.5)
for i in range(5): add(fx,kick(),at('ball')+.1+i*.42,.35)
for i in range(4): add(fx,env(np.sin(2*np.pi*(700 if i%2 else 560)*tt(.33))),at('police')+i*.4,.08)
for d in(.1,.34): add(fx,bark(),at('dog',1,.6+d),.5)
for i in range(8): add(fx,bell(84+[0,4,7,11,12][i%5]),at('space')+i*.3,.05,rng.uniform(-.7,.7))
for i in(1,2,3): add(fx,popn(300+i*80),at('bed',i),.45)
for i in range(13): add(fx,whoosh(.12,800,4000),at('hands')+.25+rng.random()*.8,.12)
steps(at('run'),end('run'),.3,.285)
add(fx,env(filt(noise(1.5),[60,400],'band'),.1,.2),at('undo')+.35,.8); add(fx,bell(64,1.5),at('undo',1,.4),.35)
c=at('press',2,.62); add(fx,thump(),c,1.1); add(fx,env(sweep(1800,120,.6),.005,.2),c,.3)
for i,q in enumerate([at('pops',0,.05),at('pops',1,.05)]): add(fx,popn(420),q,.9)
q=at('pops',2,.05)
for i in range(46): add(fx,popn(300+rng.random()*800),q+(i/46)**.9*1.9,.32,rng.uniform(-.8,.8))
add(fx,env(sweep(500,240,.9),.05,.2),at('sticker')+.3,.13); add(fx,bass(33,1.2),at('sticker')+1.4,.6)
add(fx,popn(420),end('oh')-.72,1); add(fx,env(sweep(900,500,.5)*(1+.4*np.sin(2*np.pi*7*tt(.5))),.05,.1),end('oh')-.55,.08)
for i in range(5): add(fx,popn(200+i*30),at('remember')+1.3+i*.09,.25)
add(fx,thump(),at('wake')+.35,.7)
for i in range(20): add(fx,popn(240+rng.random()*300),at('wake')+.38+rng.random()*.8,.2)
add(fx,bark(),at('home',2,1.0),.35,.4); add(fx,bell(88),at('home',1,1.35),.25)
for i in range(4): add(fx,filt(noise(.09),[700,3000],'band')*np.exp(-tt(.09)*30),at('eat')+1.05+i*.21,.4)
x=filt(noise(2.8),[200,700],'band'); add(fx,env(x,.6,.6),at('never'),.14)
J=at('almost',1,-.35)
for i in range(6): add(fx,filt(noise(.03),1500,'high')*np.exp(-tt(.03)*90),at('almost')+.1+i*(J-at('almost')-.1)/6,.3)
add(fx,env(sweep(260,620,.3)),J,.2); add(fx,thump(),J+.45,.5); add(fx,ding(),B,.8); add(fx,popn(),B+.02,.5); add(fx,ding(),B+.65,.8); add(fx,popn(520),B+.67,.5)
for i,d in enumerate((.95,1.12,1.3)): add(fx,bark(),B+d,.4,(-.4,.4,0)[i])
for i,t in T['lines']:
    x,r=sf.read(f'voice/{i}.wav'); n=int(len(x)*SR/r); x=np.interp(np.arange(n)*r/SR,np.arange(len(x)),x); k=int(t*SR); x=x[:N-k]; vo[k:k+len(x)]+=x
vo/=np.abs(vo).max(); e=sosfilt(butter(1,5,'low',fs=SR,output='sos'),np.abs(vo)); duck=1-.55*np.clip(e/.09,0,1)
mix=mus*.6*duck[:,None]+fx*.75*(.4+.6*duck[:,None])+vo[:,None]*.95
f=int(.15*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]; mix=np.tanh(mix*1.05); assert np.isfinite(mix).all()
sf.write('mix.wav',mix/np.abs(mix).max()*.95,SR); r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); print('rms voice',r(vo),'music',r(mus*.6),'fx',r(fx*.75))
