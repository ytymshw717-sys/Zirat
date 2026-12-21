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
    else: add(voL,x,t,1.5 if i=='c1' else 1)
# --- wind bed + drone
w=filt(noise(N/SR+.1)[:N],[180,900],'band'); lfo=.5+.5*np.sin(2*np.pi*.09*np.arange(N)/SR+1); 
def gate(a,b,f=.4):
    t=np.arange(N)/SR; return np.clip((t-a)/f+.5,0,1)*np.clip((b-t)/f+.5,0,1)
Z={k:(v['t0'],v['t1']) for k,v in S.items()}; W=T['W']
out=sum(gate(*Z[k])*q for k,q in dict(title=1,morning=.8,enter=1,future=.5,same=.6,faces=.4,run=.2,ring=1,knock=1,behind=1,whisper=.7,door=.6,outro=.3).items())
for c,s in((0,1),(1,-1)): fx[:,c]+=w*.035*out*(.6+.4*s*np.sin(2*np.pi*.13*np.arange(N)/SR))*(.5+lfo)
t=np.arange(N)/SR
kx=[(0,.5),(Z['enter'][0],.6),(Z['machine'][0],.8),(Z['dial'][1],1.3),(Z['travel'][1],.8),(Z['same'][0],.9),(Z['faces'][1],1.2),(Z['family'][0],.7),(W['mom'][0],1.3),(Z['run'][0],1.0),(Z['frames'][1],1.3),(Z['ring'][1],1.5),(Z['mirror'][1],1.3),(Z['back'][1],1.2),(Z['knock'][1],1.1),(Z['whisper'][1],1.6),(Z['door'][1]-.3,1.6),(Z['outro'][0]+.2,.12),(T['END'],.05)]
rise=np.interp(t,*zip(*kx))
for f,a in((36.7,1),(55.0,.55),(73.6,.4),(77.9,.16)):
    for c in(0,1): mus[:,c]+=.055*a*rise*np.sin(2*np.pi*f*t*(1+(c-.5)*.0016)+.8*np.sin(2*np.pi*.07*t+a*5))
hx=[(0,0),(Z['same'][0],0),(Z['faces'][1],.8),(Z['family'][0],.2),(W['mom'][0],1.1),(Z['mother'][1],0),(Z['frames'][0],.2),(Z['ring'][1],1.1),(Z['mirror'][0],.3),(W['j1'][6],1),(Z['mirror'][1],0),(Z['behind'][0],.3),(Z['whisper'][1],1.2),(Z['door'][1],0)]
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
toll(.3,.18); boom(.35,.25); mbox(.4,W['a1'][-1],.5,.045,.1)
step(A('morning')+.1,Z['morning'][1],.48,.09)
boom(.4,A('enter'),42); creak(W['a2'][6]-.7,1.3,.17); boom(.5,W['a2'][6]+.4,38); step(W['a2'][6]+.3,Z['enter'][1]-.4,.48,.09)
# machine: clockwork + hum
for k,g in(('machine',1),('dial',1.1),('back',1.1)):
    a,b=Z[k]; x=tt(b-a); hum=np.sin(2*np.pi*98*x+1.5*np.sin(2*np.pi*4*x))*.5+np.sin(2*np.pi*147*x+np.sin(2*np.pi*3.1*x))*.35+filt(noise(b-a),[900,2600],'band')*(.5+.5*np.sin(2*np.pi*4*x))*.25
    add(fx,env(hum,.4,.3),a,.075*g)
    for i,q in enumerate(np.arange(a+.1,b,.25)): tick(q,.06 if i%2 else .1,(-1)**i*.4); 
    for i,q in enumerate(np.arange(a+.1,b,.5)): x=tt(.1); add(fx,filt(noise(.1),[250,1500],'band')*np.exp(-x*60),q,.1)
boom(.35,W['b1'][6],44); sting(W['b1'][9],.08)
for i in range(4): tick(W['b2'][-1]-.2+i*.05,.16,0)
add(mus,bell(86,1.8),W['b2'][-1],.09); 
P=W['c1'][1]; knock(P+.12,.2); boom(.4,P+.2,38); rush(P+.45,Z['dial'][1]-P-.45,.17)
# travel
a,b=Z['travel']; x=tt(b-a); boom(.6,a,34); y=filt(noise(b-a),[300,5000],'band')*(.5+.5*np.sin(2*np.pi*7*x)); add(fx,env(y,.05,.1),a,.075)
for i,q in enumerate(np.arange(a,b-.05,.125)): add(mus,pluck([62,69,74,77,81,77,74,69][i%8]+12*(i//16),.35),q,.09,(-1)**i*.4)
for i,q in enumerate(np.arange(a+.2,b-.6,.1)): tick(q,.12,(-1)**i*.6)
rush(b-.7,.7,.2)
# future: slow synth pulse
boom(.6,A('future'),36)
seq=[38,38,50,38,41,41,53,41,36,36,48,36,43,43,55,42]
for i,q in enumerate(np.arange(A('future'),Z['faces'][1]-.1,.24)):
    x=tt(.22); f=hz(seq[(i//2)%16]); y=filt(2*((f*x)%1)-1,700,'low')*np.exp(-x*9); add(mus,env(y,.004,.02),q,.13*(1 if q<A('same') else .55),(-1)**i*.25)
x=tt(Z['faces'][1]-A('future')); 
for m in(62,65,69,74): 
    for p in(-.4,.4): add(mus,env(filt(2*((hz(m)*(1+p*.006)*x)%1)-1,1100,'low'),1,1),A('future'),.013,p)
for q,p in((A('future')+.9,.7),(W['e1'][5]-.3,-.7),(W['e1'][5]+.9,.7),(A('same')+.5,-.6)):
    x=tt(1.5); y=(filt(2*((np.cumsum(np.interp(x,[0,.75,1.5],[210,170,120]))/SR)%1)-1,900,'low')+filt(noise(1.5),[600,3000],'band')*.4)*np.sin(np.pi*x/1.5)**3; add(fx,y,q,.10,p)
boom(.4,W['e2'][4],40); sting(W['e2'][4],.16); suck(W['e2'][4],.6,.12)
for q in(W['f1'][2],W['f1'][4]): boom(.25,q-.05,46); zap(q-.05,.06)
mbox(A('family'),W['g2'][0],.5,.045,.2)
boom(.3,W['g1'][6],42); suck(W['mom'][0]-.1,.7,.12); sting(W['mom'][-1]+.55,.22); boom(.4,W['mom'][-1]+.55,38)
step(A('run')+.05,W['h1'][7],.24,.22)
q=A('run')
while q<Z['whisper'][1]: heart(q,.16+.1*(q>A('ring'))); q+=.8 if q<A('back') else .72
T0=A('frames'); 
for q in(T0+.05,W['h2'][3]-.2,W['h2'][5]+.1,W['h2'][8]-.25):
    x=tt(.5); add(fx,filt(noise(.5),[700,5000],'band')*np.sin(np.pi*x/.5)**2,q,.14); boom(.25,q+.35,48)
sting(W['h2'][9],.2); boom(.45,W['h2'][9],38)
# ring: shimmering stolen years
a,b=W['i1'][5]-.2,Z['ring'][1]
for i,q in enumerate(np.arange(a,b-.2,.09)): add(mus,bell([74,77,81,86,89,93][int(rng.integers(6))],.9),q,.018+.012*(q-a)/(b-a),rng.uniform(-.8,.8))
boom(.35,a,40); boom(.5,W['i1'][13],36)
for q in(W['j1'][6]-.25,W['j1'][6]-.1,W['j1'][6]+.05): zap(q,.17); boom(.16,q,50)
sting(W['j1'][6]+.05,.24); boom(.45,W['j1'][6]+.05,38)
P=W['k1'][8]; knock(P+.12,.42); boom(.45,P+.2,38); step(P+.8,P+2.1,.4,.12); rush(Z['back'][1]-1.3,1.3,.2)
boom(.5,A('knock'),36); toll(A('knock')+.1,.13); rush(A('knock'),.8,.12,False)
step(A('knock')+.2,W['l1'][4]+1.8,.48,.13)
K=W['l1'][11]
for q in(K+.05,K+.33,K+.61): knock(q,.55)
a=W['m1'][3]
for q in(a-.1,a+.12,W['m1'][7]): zap(q,.14)
sting(a+.0,.22); boom(.45,a,38); suck(a,.5,.13); boom(.5,W['m1'][7],36); suck(W['w1'][0]-.05,.5,.12)
a=A('door'); boom(.4,a,38); knock(a+.55,.12); creak(a+.7,1.9,.2); boom(.65,a+2.5,34); sting(a+2.5,.26); toll(a+2.6,.2)
# outro: warm music box in major
a=A('outro'); 
for i,q in enumerate(np.arange(a+.05,T['END']-.7,.23)): add(mus,bell([74,78,81,86,85,81,78,81,71,74,78,83,81,78,74,73][i%16],1.4),q,.05,(-1)**i*.35)
for i,q in enumerate(np.arange(a+.05,T['END']-.7,.92)): add(mus,bell([50,47,43,45][i%4]+0,1.8),q,.09); add(fx,kick(),q,.2); add(fx,clap(),q+.46,.05)
for q in(W['z1'][6]-.05,W['z1'][8]-.05): x=tt(.16); add(fx,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,.08],[380,1050]))/SR)*np.exp(-x*20),q,.28); add(mus,bell(93,1),q+.05,.05)
R1=ir(2.6,2.1,180,5200); R0=ir(.9,6.5,250,6000)
vr=voL+rev(voL,R0,.17); wr=wh+rev(wh,R1,.42)
mus=mus+rev(mus,R1,.45); fx=fx+rev(fx,R1,.35)
v=voL[:,0]+wh[:,0]; e=np.sqrt(np.maximum(0,filt(v**2,5,'low'))); duck=1/(1+7*e)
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
