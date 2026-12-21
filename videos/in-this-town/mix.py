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
    else: add(voL,x,t,1)
# --- wind bed + drone
w=filt(noise(N/SR+.1)[:N],[180,900],'band'); lfo=.5+.5*np.sin(2*np.pi*.09*np.arange(N)/SR+1); 
def gate(a,b,f=.4):
    t=np.arange(N)/SR; return np.clip((t-a)/f+.5,0,1)*np.clip((b-t)/f+.5,0,1)
out=sum(gate(S[a]['t0'],S[b]['t1']) for a,b in[('title','street'),('board','rule1'),('rule3','rule3'),('lean','become')])+.5*gate(S['peep']['t0'],S['older']['t1'])+.35*gate(S['bed']['t0'],S['hall']['t1'])+gate(S['end']['t0'],99)
for c,s in((0,1),(1,-1)): fx[:,c]+=w*.035*out*(.6+.4*s*np.sin(2*np.pi*.13*np.arange(N)/SR))*(.5+lfo)
t=np.arange(N)/SR
rise=np.interp(t,[0,3,10,14,24,28,44,48,55,58.2,59.4,63,70,75,78,78.6,82.8],[.5,.35,.6,.4,.45,.8,.45,.6,.9,1.1,1.3,1.1,1.2,1.5,1.7,1.0,.2])
for f,a in((36.7,1),(55.0,.55),(73.6,.4),(77.9,.16)):
    for c in(0,1): mus[:,c]+=.055*a*rise*np.sin(2*np.pi*f*t*(1+(c-.5)*.0016)+.8*np.sin(2*np.pi*.07*t+a*5))
hi=np.interp(t,[0,46,48,55,59.4,62,63,75,77.9,78,83],[0,0,.1,.5,1,.3,.35,.5,1.2,0,0])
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
mbox(.4,9.8,.42,.055); mbox(13.9,23,.46,.045); mbox(44,46.9,.5,.035,.25); mbox(78.9,82,.55,.05,.35)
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
toll(.35,.17); boom(.3,.35)
# car
a,b=3.4,7.2; x=tt(b-a); e=np.interp(x,[0,2.4,2.9,3.8],[.15,1,.8,0]); eng=filt(2*((np.cumsum(np.interp(x,[0,2.4,2.9,3.8],[62,66,56,50]))/SR)%1)-1,420,'low')+filt(noise(b-a),[200,1500],'band')*.5; add(fx,eng*e,a,.11,-.3)
for i in range(4): add(fx,filt(noise(.05),[700,3500],'band')*np.exp(-tt(.05)*60),8.55+i*.27,.4); knock(8.55+i*.27,.05)
boom(.3,11.5); suck(11.5,.6,.10)
for q in(14.95,15.62,17.05):
    x=tt(.5); add(fx,filt(noise(.5),[1500,9000],'band')*np.exp(-x*13),q,.2); boom(.16,q,52)
boom(.28,18.18); 
x=tt(.6); add(fx,filt(noise(.6),[1200,5000],'band')*np.sin(np.pi*x/.6)**2,20.3,.05)
for k,q in enumerate((27.88,32.44,37.57)): boom(.42,q,46-3*k); toll(q,.13)
for i in range(6): 
    x=tt(.09); add(fx,np.sign(np.sin(2*np.pi*120*x))*np.exp(-x*50),29.94+i*.13,.06,(-1)**i*.4)
boom(.3,30.62,40)
for q in(34.98,35.25,35.33): x=tt(.12); add(fx,filt(np.sign(np.sin(2*np.pi*100*x)),[600,5000],'band')*np.exp(-x*22),q,.10)
boom(.34,35.35,40); suck(35.3,.7,.10)
creak(40.7,1.3,.16); x=tt(1.4); add(fx,filt(noise(1.4),[90,400],'band')*np.sin(np.pi*x/1.4)**2,40.7,.2); boom(.55,42.05,38); knock(42.05,.6); suck(42.05,.35,.12)
for i,q in enumerate(np.arange(43.9,55.2,.5)): tick(q,.055 if q<48 or q<51.6 or q>53 else .0,(-1)**i*.3)
boom(.2,46.0,42); suck(46.1,.5,.08)
for q in(51.84,52.12,52.40): knock(q,.52)
for q in(53.55,53.8): knock(q,.42)
suck(51.9,.12,.08)
for i,q in enumerate(np.arange(54.95,56.9,.45)): knock(q,.07)
creak(56.2,.4,.05)
q=55.2
while q<78: heart(q,.20+.13*min(1,(q-55)/18)); q+=np.interp(q,[55,59,70,78],[.98,.82,.86,.6])
boom(.36,59.4,40); suck(59.4,1.0,.14)
def sting(tm,g):
    x=tt(2.8); y=sum(np.sin(2*np.pi*hz(m)*x*(1+.002*np.sin(2*np.pi*5*x))+m) for m in(62,63,68,74,75,80))/6; add(mus,y*np.exp(-x*1.5)*np.minimum(1,x/.01),tm,g)
sting(65.12,.24); boom(.4,65.12,40); sting(59.5,.12)
x=tt(1.0); 
for i in range(9): 
    y=filt(noise(.11),[1500+i*120,4200],'band')*np.sin(np.pi*tt(.11)/.11); add(fx,y,71.75+i*.11,.07)
x=tt(.5); add(fx,np.sin(2*np.pi*np.cumsum(1300+500*np.sin(2*np.pi*3*x))/SR)*np.sin(np.pi*x/.5)**2,72.2,.012)
for q in(75.42,75.62,75.76,75.98,76.12): x=tt(.14); add(fx,filt(np.sign(np.sin(2*np.pi*100*x))+noise(.14)*.6,[500,6000],'band')*np.exp(-x*18),q-.03,.14); boom(.14,q,50)
sting(76.2,.2); suck(77.95,1.6,.2); boom(.5,77.95,36)
toll(78.75,.24); toll(80.7,.2); boom(.35,79.65,40)
mus[int(77.95*SR):int(78.6*SR)]*=.35
R1=ir(2.6,2.1,180,5200); R0=ir(.9,6.5,250,6000)
vr=voL+rev(voL,R0,.17); wr=wh+rev(wh,R1,.42)
mus=mus+rev(mus,R1,.45); fx=fx+rev(fx,R1,.35)
v=voL[:,0]+wh[:,0]; e=np.sqrt(np.maximum(0,filt(v**2,5,'low'))); duck=1/(1+7*e)
m=(mus*.95+fx*.85)*duck[:,None]+vr*1.25+wr*1.35
fo=np.interp(t,[0,.05,82.1,82.75],[0,1,1,0]); m*=fo[:,None]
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
