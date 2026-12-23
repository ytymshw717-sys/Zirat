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
spark=lambda t,b=0,g=.2:[put(fx,t+i*.06,tone(f*2**(b/12),f*2**(b/12),.5,5),g) for i,f in enumerate([1047,1319,1568,2093])]
whoosh=lambda t,d=.45,g=.35:put(fx,t,noise(d,500,4000,bell),g)
thud=lambda t,g=.7:put(fx,t,tone(150,65,.18,4),g)
put(fx,.1,noise(.35,300,2600,bell),.5); put(fx,.42,boing(),.7); thud(.72,.5); spark(.8,0,.14); [pop(1+i*.23,700+R.random()*600,.14) for i in range(9)]
for k in (5,6,7): spark(W[0][k]+.02,(k-5)*3,.13)
whoosh(S[1]-.2,.35,.2)
put(fx,S[2]-.05,tone(900,180,.5,3),.35); thud(S[2],.8); put(fx,W[2][1]-.05,tone(200,900,.2,2),.35)
whoosh(S[3]-.3,.6,.4); blub(S[3],S[4],30,.14); flow(S[3],S[4],.05,120,900)
for i in range(26): pop(W[3][3]+(W[3][11]+.4-W[3][3])*i/26,350+R.random()*300,.2)
f=W[4][3]-.25; blub(S[4],f,8,.14); put(fx,f,noise(E[4]-f+.4,250,4200,lambda u:np.minimum(1,u*4)*np.minimum(1,(1-u)*5)),1.0); put(fx,f,tone(700,160,1.0,1),.15); blub(f,E[4]+.2,14,.2)
flow(S[5]-.2,S[6]-.25,.15,900,6000); 
for i in range(int((S[6]-S[5]-.3)*3.02*2)): put(fx,S[5]-.05+i*.1655*1,squish(.16),.2) if i*.1655<S[6]-S[5]-.4 else None
for i in range(12): pop(S[5]+.2+i*.4,900+R.random()*700,.12)
for i,k in enumerate((4,5,6)): put(fx,W[6][k],tone(900-160*i,300-50*i,.3,3),.45); pop(W[6][k]+.16,500,.3)
put(fx,S[7]-.25,tone(300,150,.8,2),.2)
for i in (0,1): put(fx,S[7]-.25+1.72+i*1.0,tone(1200,700,.12,4),.25)
for i in range(5): put(fx,S[8]-.1+i*.11,tone(190,110,.08,4),.35)
put(fx,S[8]+.35,boing(),.3); j=W[8][4]-.12; put(fx,j,tone(300,900,.4,1.5),.35); put(fx,j+.48,squish(.25),.8); thud(j+.48,.5); spark(j+.52,0,.22); spark(j+.8,5,.16)
[pop(S[9]+i*.4,800+R.random()*700,.1) for i in range(9)]; put(fx,W[9][4]-.05,tone(520,390,.18,3),.25)
whoosh(S[10]-.1,.25,.2); pop(S[10]+.02,380,.6); put(fx,S[10]+.1,boing(),.5)
pop(W[11][1]-.12,600,.5); thud(W[11][2]+.05,.6); spark(W[11][2]+.05,0,.24); pop(W[11][2]+.35,500,.45); thud(W[11][3]+.05,.6); spark(W[11][3]+.05,4,.24); [pop(W[11][3]+.3+i*.17,700+R.random()*800,.13) for i in range(14)]
# music: happy / sad / happy
def pluck(m,d=.5,k=9): f=261.63*2**(m/12); t=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(8*np.pi*f*t))*np.exp(-k*t)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.03)
def happy(t,end):
    bt=60/112; ch=[[0,4,7],[9,12,16],[5,9,12],[7,11,14]]; pat=[0,2,1,2,0,2,1,None]; mel=[16,None,14,12,None,7,9,None,12,None,12,14,None,16,14,None]; k=0
    while t<end-.1:
        c=ch[(k//8)%4]; p=pat[k%8]
        if k%4==0: put(mu,t,pluck(c[0]-12,.6),.9)
        if k%4==2: put(mu,t,noise(.05,3000,9000,lambda u:np.exp(-7*u)),.16)
        if p is not None: put(mu,t,pluck(c[p]),.4)
        q=mel[k%16]
        if q is not None and (k//16)%2: put(mu,t,pluck(q+12,.4),.22)
        t+=bt/2; k+=1
happy(.45,S[2]-.1); happy(S[3]-.05,W[6][4]-.1)
t=W[6][4]-.1; i=0
while t<S[8]-.4:
    for m,g in zip([(-3,0,4),(-7,-3,0),(-5,-1,2),(-3,0,4)][(i//4)%4][:],(1,1,1)): put(mu,t,pluck(m,2.4,1.9),.28) if i%4==0 else None
    put(mu,t,pluck([12,16,19,16,9,12,16,12,11,14,19,14,12,9,4,0][i%16],1.6,2.6),.34); t+=.36; i+=1
happy(S[8]-.02,N/SR-.7); [put(mu,N/SR-.75,pluck(m,.7,4),.5) for m in (0,4,7,12)]
e=np.convolve(np.abs(vo),np.ones(8820)/8820,'same'); duck=1-.45*np.clip(e/.06,0,1)
fx*=.42; mu*=.11*duck
mix=vo+fx+mu; mix[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR)); print('peaks',np.abs(vo).max(),np.abs(fx).max(),np.abs(mu).max(),'rms',*(round(float(np.sqrt((x**2).mean())),4) for x in (vo,fx,mu))); mix/=max(1,np.abs(mix).max()/.97)
w=wave.open('audio/mix.wav','wb'); w.setparams((1,2,SR,0,'NONE','')); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close()
