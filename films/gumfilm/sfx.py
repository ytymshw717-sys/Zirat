import numpy as np, json, wave
SR=44100; T=json.load(open('audio/times.json')); vo=np.load('audio/vo.npy'); N=len(vo); fx=np.zeros(N); mu=np.zeros(N); R=np.random.default_rng(1); S,W=T['S'],T['W']
def put(b,t,a,g=1):
    k=int(t*SR); a=a[:max(0,N-k)]; b[k:k+len(a)]+=a*g
def tone(f0,f1,d,dec=6,curve=1): 
    t=np.arange(int(d*SR))/SR; f=f0*(f1/f0)**((t/d)**curve); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-dec*t/d)*np.minimum(1,t/.004)
def noise(d,lo,hi,env):
    n=int(d*SR); X=np.fft.rfft(R.normal(size=n)); f=np.fft.rfftfreq(n,1/SR); X*=np.exp(-((np.log(np.maximum(f,1)/np.sqrt(lo*hi))/(.5*np.log(hi/lo)))**2)); x=np.fft.irfft(X,n); x/=np.abs(x).max(); return x*env(np.linspace(0,1,n))
bell=lambda u:np.sin(np.pi*u)**1.5
boing=lambda:tone(180,420,.35,4)*(1+.5*np.sin(2*np.pi*22*np.arange(int(.35*SR))/SR))*.6
squish=lambda d=.3:noise(d,250,1600,bell)*(1+.8*np.sin(np.arange(int(d*SR))/SR*2*np.pi*28))*.5
put(fx,0,tone(180,520,.85,1.0)*np.linspace(.1,.5,int(.85*SR)),.22)
put(fx,.85,noise(.09,500,6000,lambda u:np.exp(-6*u)),.9); put(fx,.86,tone(900,200,.1),.5)
put(fx,1.1,tone(130,300,.16,2),.8); put(fx,1.27,tone(330,95,.22,3),.9)
put(fx,S[1]-.75,noise(1.0,300,2500,bell),.45); put(fx,S[1]-.05,tone(700,160,.8,2),.18)
for i in range(4): put(fx,S[1]+.8+i*1.05,squish(.35),.22)
L=S[2]+.4; put(fx,L-.4,tone(900,250,.4,1),.15); put(fx,L,tone(260,70,.3,4),.9); put(fx,L,noise(.6,600,5000,lambda u:np.exp(-5*u)),.45)
for i in range(16): put(fx,L+.5+i*.29+R.random()*.1,tone(250+R.random()*300,600+R.random()*500,.07,3),.16)
A=W[3][4]-.1; put(fx,A,squish(.7),.6); put(fx,A+1.5,boing(),.7)
op=W[4][3]; put(fx,op,tone(110,330,.7,2),.4); put(fx,op,squish(.7),.3); g=W[4][5]; put(fx,g+.5,squish(1.3),.45); put(fx,g+1.9,tone(300,900,.12,3),.5)
for i in range(6): put(fx,S[5]+.2+i*.75,noise(.5,120,900,bell),.35)
for i in range(3): put(fx,S[6]+.12+i*.55,tone(150,85,.09,4),.7); put(fx,S[6]+.12+i*.55,noise(.06,200,1500,lambda u:np.exp(-6*u)),.4)
F=33.96; put(fx,F,tone(420,110,.12,2),1); put(fx,F+.09,tone(180,620,.16,3),.7); put(fx,F,noise(1.0,500,5000,lambda u:np.exp(-5*u)),.6)
put(fx,F+.6,tone(400,800,.1),.3)
m=W[7][3]-.15
for i in range(5): put(fx,m+i*.13,tone(500+90*i,900+120*i,.09,3),.4)
J=W[7][10]; put(fx,J-.35,noise(.5,600,3500,bell),.35); put(fx,J-.6,noise(.35,2500,9000,lambda u:bell(u)*(R.random(u.size)>.6)),.2); put(fx,J+.42,tone(210,80,.2,4),.9); put(fx,J+.42,boing(),.35)
for i,f in enumerate([1319,1760,2093]): put(fx,J+.78+i*.07,tone(f,f,.5,6),.28)
# light plucky music, 112 bpm, original
bt=60/112; ch=[[0,4,7],[9,12,16],[5,9,12],[7,11,14]]
def pluck(m,d=.5): f=261.63*2**(m/12); t=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(8*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t/.003)
t=S[0]; k=0; pat=[0,2,1,2,0,2,1,None]; mel=[12,None,16,19,None,16,14,None,12,None,9,12,None,14,16,None]
while t<N/SR-.6:
    c=ch[(k//8)%4]; p=pat[k%8]
    if k%4==0: put(mu,t,pluck(c[0]-12,.6),.9)
    if k%4==2: put(mu,t,noise(.05,3000,9000,lambda u:np.exp(-7*u)),.18)
    if p is not None: put(mu,t,pluck(c[p]),.4)
    q=mel[k%16]
    if q is not None and (k//32)%2: put(mu,t,pluck(q+12,.35),.22)
    t+=bt/2; k+=1
e=np.convolve(np.abs(vo),np.ones(8820)/8820,'same'); duck=1-.45*np.clip(e/.06,0,1)
fx*=.42; mu*=.10*duck
mix=vo+fx+mu; mix[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR)); print('peaks',np.abs(vo).max(),np.abs(fx).max(),np.abs(mu).max(),'rms',*(round(float(np.sqrt((x**2).mean())),4) for x in (vo,fx,mu))); mix/=max(1,np.abs(mix).max()/.97)
w=wave.open('audio/mix.wav','wb'); w.setparams((1,2,SR,0,'NONE','')); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close()
