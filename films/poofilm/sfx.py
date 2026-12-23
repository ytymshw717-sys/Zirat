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
nz=lambda k:(lambda u:np.exp(-k*u)); pl=lambda t,g=1:(put(fx,t,tone(420,110,.12,2),g),put(fx,t+.09,tone(180,620,.16,3),.7*g),put(fx,t,noise(.9,500,5000,nz(5)),.6*g))
pop=lambda t,f=600,g=.45:put(fx,t,tone(f,f*1.8,.09,3),g)
blub=lambda a,b,n,g=.16:[put(fx,a+(b-a)*(i+R.random()*.7)/n,tone(250+R.random()*300,600+R.random()*500,.07,3),g) for i in range(n)]
def flow(a,b,g=.12,lo=200,hi=1800): d=b-a; put(fx,a,noise(d,lo,hi,lambda u:np.minimum(1,np.minimum(u*d/.3,(1-u)*d/.3)))*1.3,g)
E=T['E']
pl(.22); put(fx,W[1][0]-.15,noise(.55,600,3500,bell),.3); pl(W[1][0]+.42,.8)
F=E[1]+.12; put(fx,F,tone(700,300,.06,3),.5); put(fx,F+.05,noise(S[2]-F+.2,250,3200,lambda u:np.minimum(1,u*6)*(1-.35*u)),.95); put(fx,F+.2,tone(500,120,S[2]-F,1),.18); blub(F+.3,S[2]+.2,9,.25)
put(fx,S[2],noise(.9,400,3000,bell),.5); pl(S[2]+.8,.7); blub(S[2]+1,S[3]-.6,14)
g=W[2][4]-.7
for i in range(3): put(fx,g+.75+i*.35,tone(170,120,.16,3),.45); put(fx,g+1.6+i*.3,tone(210,140,.14,3),.3)
put(fx,S[3]-.75,noise(.95,400,3000,bell),.5); put(fx,S[3]-.7,tone(800,220,.7,1),.14)
pl(S[3]+.32,.8); flow(S[3],S[5],.13); blub(S[3]+.6,S[5],18,.12); put(fx,W[3][7]-.1,noise(.7,1500,7000,bell),.15)
put(fx,S[4]+.35,tone(90,190,.6,2),.8); put(fx,S[4]+.35,noise(.8,150,1800,nz(4)),.6); put(fx,S[4]+.4,(tone(98,82,.7,3)+tone(104,87,.7,3))*.6,.6); put(fx,W[4][6]-.1,squish(.6),.5)
flow(S[5],S[6],.09,400,3000); put(fx,S[5]+.95,squish(.3),.4); put(fx,S[5]+1.3,tone(300,800,.12,3),.4); put(fx,S[5]+1.5,squish(.3),.35); put(fx,S[5]+1.8,tone(340,900,.12,3),.4)
wt=W[5][3]-.1; put(fx,wt,noise(.25,200,2500,nz(5)),.9); 
for f in (310,467,733,1108): put(fx,wt,tone(f,f*.995,1.1,5),.2)
blub(S[6]+.1,S[7]-.8,12,.2); put(fx,S[6]+.1,tone(620,170,S[7]-S[6]-.9,.6),.12); put(fx,S[7]-.75,tone(130,55,.3,3),.8); put(fx,S[7]-.75,noise(.5,120,900,nz(4)),.5)
I=W[7][3]-.25; [pop(I+.15+i*.09,480+70*i,.4) for i in range(6)]
for i,f in enumerate([523,659,784,1047]): put(fx,I+.1+i*.08,tone(f,f,.45,5),.2)
C=W[7][6]-.2
for i in range(26): put(fx,C+(S[8]-.75-C)*(i+R.random()*.6)/26,noise(.05,900,4200,nz(5)),.38); 
blub(C,S[8],10,.12)
pop(S[8]+.3,400,.5); flow(S[8],S[9],.08,2500,9000)
for i in range(34): put(fx,S[8]+.2+i*.19,noise(.045,3000,9000,nz(5)),.13)
A=W[8][6]-.1; put(fx,A,noise(.4,150,1500,nz(4)),.8); put(fx,A+.05,boing(),.7); put(fx,W[8][9]-.05,tone(300,1000,.35,2),.35)
for i,f in enumerate([784,988,1175,1568]): put(fx,W[8][11]+i*.08,tone(f,f,.6,5),.2)
pop(W[9][4]-.1,500,.6); pop(W[9][5]-.1,350,.6); pop(W[9][6]-.05,650,.5); w0=W[9][8]-.3; flow(w0,S[10],.16,900,6000)
for i in range(int((S[10]-w0-.4)*4.1)): put(fx,w0+.4+i*.242,squish(.17),.22)
for i in range(9): pop(w0+.7+i*.2+R.random()*.1,900+R.random()*700,.16)
HL=W[10][4]+.05; HF=W[11][0]+.2
put(fx,S[10]-.1,noise(.4,600,4000,bell),.35); [pop(S[10]+.1+i*.09,420+80*i,.35) for i in range(4)]
for h,b in ((HL,0),(HF,3)):
    put(fx,h-.3,tone(260,620,.25,2),.3); put(fx,h,tone(150,70,.18,4),.8)
    for i,f in enumerate([1047,1319,1568,2093]): put(fx,h+.02+i*.06,tone(f*2**(b/12),f*2**(b/12),.5,5),.2)
for i in range(8): pop(HF+.3+i*.12,700+R.random()*700,.16)
# light plucky music, 118 bpm, original
bt=60/118; ch=[[0,4,7],[5,9,12],[2,5,9],[7,11,14]]
def pluck(m,d=.5): f=261.63*2**(m/12); t=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(8*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t/.003)
t=.02; k=0; pat=[0,2,1,2,0,2,1,None]; mel=[7,None,12,None,16,14,12,None,14,None,17,16,None,14,12,None]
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
