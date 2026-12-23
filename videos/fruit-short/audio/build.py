"""Voice timing, lip-sync envelopes, sound effects and music. Writes audio/film.json (used by Blender and index.html) and audio/mix.wav"""
import json,os,re,subprocess,wave,numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); SR=44100; L=json.load(open('audio/words.json')); WHO=['limi','berry','peach']
PRE=.35; GAP=[.45,.5,.7,1.85,.7,.45,3.8]; SPEED=[1.0]*7
ltr=lambda x:re.sub('[^א-ת]','',x)
def merge(tok,h):
    out=[]; h=[list(x) for x in h]
    for w in tok:   # the recogniser sometimes splits a word in two
        if not h: break
        x=h.pop(0)
        while h and len(ltr(x[0]))<len(ltr(w)) and ltr(w).startswith(ltr(x[0]+h[0][0])): y=h.pop(0); x=[x[0]+y[0],x[1],y[2]]
        out.append(x)
    return out if not h else out+h
t=PRE; S=[];E=[];W=[];parts=[]
for i,l in enumerate(L):
    a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'audio/lines/{i}.wav','-ac','1','-ar',str(SR),'-af',f'highpass=70,atempo={SPEED[i]}','-f','f32le','-']),np.float32).copy()
    e=np.array([np.sqrt((a[k:k+441]**2).mean()) for k in range(0,len(a)-441,441)]); on=np.nonzero(e>.045*e.max())[0]; h=l['heard']; on=on[(on*.01>h[0][1]-.25)&(on*.01<h[-1][2]+.18)]; k0=max(0,on[0]*441-int(.03*SR)); k1=min(len(a),on[-1]*441+int(.1*SR)); a=a[k0:k1]; f=int(.012*SR); a[:f]*=np.linspace(0,1,f); a[-3*f:]*=np.linspace(1,0,3*f)
    a*=.16/np.sqrt((a[np.abs(a)>.02]**2).mean()); tok=l['text'].split(); h=merge(tok,l['heard']); d=len(a)/SR
    if len(h)==len(tok): ws=[(max(0,x[1]/SPEED[i]-k0/SR),min(d,x[2]/SPEED[i]-k0/SR)) for x in h]
    else:
        n=np.cumsum([0]+[len(x)+1 for x in tok])/sum(len(x)+1 for x in tok); ws=[(n[k]*d,n[k+1]*d) for k in range(len(tok))]
    S.append(round(t,3)); E.append(round(t+d,3)); W.append([[k,round(t+x,2),round(t+y,2)] for k,(x,y) in zip(tok,ws)]); parts.append((t,a,WHO.index(l['who']))); t+=d+GAP[i]
DUR=round(t*24)/24; N=int(DUR*SR); vo=np.zeros((3,N),np.float32)
for s,a,w in parts: k=int(s*SR); vo[w][k:k+len(a)]+=a[:N-k]
def env(v):
    h=SR//50; e=np.array([np.sqrt((v[k:k+h]**2).mean()) for k in range(0,N-h,h)]); return [round(float(x),2) for x in np.convolve(np.clip(e/np.percentile(e[e>.01],90),0,1),[.25,.5,.25],'same')]
json.dump({'DUR':DUR,'S':S,'E':E,'W':W,'who':[l['who'] for l in L],'env':[env(v) for v in vo]},open('audio/film.json','w'),ensure_ascii=False)
R=np.random.default_rng(1); fx=np.zeros(N); mu=np.zeros(N)
def put(b,t,a,g=1):
    k=int(t*SR); 
    if k<0 or k>=N: return
    a=a[:N-k]; b[k:k+len(a)]+=a*g
def tone(f0,f1,d,dec=6): t=np.arange(int(d*SR))/SR; f=f0*(f1/f0)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-dec*t/d)*np.minimum(1,t/.004)
def noise(d,lo,hi,envf):
    n=int(d*SR); X=np.fft.rfft(R.normal(size=n)); f=np.fft.rfftfreq(n,1/SR); X*=np.exp(-((np.log(np.maximum(f,1)/np.sqrt(lo*hi))/(.5*np.log(hi/lo)))**2)); x=np.fft.irfft(X,n); return x/np.abs(x).max()*envf(np.linspace(0,1,n))
bell=lambda u:np.sin(np.pi*u)**1.5
whoosh=lambda t,d=.4,g=.22:put(fx,t,noise(d,500,4000,bell),g)
thud=lambda t,g=.4:put(fx,t,tone(150,65,.18,4),g)
pop=lambda t,f=600,g=.25:put(fx,t,tone(f,f*1.8,.09,3),g)
spark=lambda t,b=0,g=.13:[put(fx,t+i*.06,tone(f*2**(b/12),f*2**(b/12),.5,5),g) for i,f in enumerate([1047,1319,1568,2093])]
boing=lambda t,g=.4:put(fx,t,tone(180,420,.35,4)*(1+.5*np.sin(2*np.pi*22*np.arange(int(.35*SR))/SR))*.6,g)
[thud(.05+i*.16,.22) for i in range(3)]; whoosh(S[1]-.2,.3,.16); put(fx,E[1]-.2,tone(420,260,.5,2),.09)
whoosh(S[2]-.25,.35,.3); boing(S[2]-.12,.5); thud(S[2]-.02,.4); whoosh(S[3]-.35,.5,.24); spark(S[3]-.25,0,.07)
q=E[3]+.15; put(fx,q,noise(.75,300,1500,bell)*(1+.8*np.sin(np.arange(int(.75*SR))/SR*2*np.pi*17))*.5,.5); [pop(q+.1+i*.11,300+60*i,.1) for i in range(6)]
put(fx,q+.8,tone(900,240,.4,2.5),.22); boing(q+.85,.35); whoosh(S[4]-.2,.3,.25); spark(S[4]-.05,0,.2); spark(S[4]+.9,5,.14)
whoosh(S[5]-.2,.35,.18); spark(S[6]-.02,3,.12); whoosh(E[6]+.12,.4,.28); pop(E[6]+.45,500,.3)
[put(fx,E[6]+.5+i*.33,noise(.16,1500,6000,bell),.1) for i in range(8)]; [pop(E[6]+.4+i*.19,700+R.random()*700,.07) for i in range(13)]; spark(E[6]+1.0,0,.13)
def pluck(m,d=.5,k=8): f=261.63*2**(m/12); t=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(8*np.pi*f*t))*np.exp(-k*t)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.03)
def groove(t,end,ch,bpm,mel=None,hat=1):
    k=0; b=60/bpm
    while t<end-.05:
        c=ch[(k//8)%len(ch)]
        if k%4==0: put(mu,t,pluck(c[0]-12,.7,5),.9)
        if k%4==2 and hat: put(mu,t,noise(.05,3000,9000,lambda u:np.exp(-7*u)),.14)
        put(mu,t,pluck(c[(0,2,1,2,0,2,1,2)[k%8]]),.38)
        if mel and mel[k%16] is not None: put(mu,t,pluck(mel[k%16]+12,.45,7),.32)
        t+=b/2; k+=1
sneaky=[[0,3,7],[-2,2,5]]; sad=[[-3,0,4],[-7,-3,0]]; hap=[[0,4,7],[9,12,16],[5,9,12],[7,11,14]]; mel=[16,None,14,12,None,7,9,None,12,None,12,14,None,16,14,None]
groove(.0,S[1]-.15,sneaky,104); groove(S[1]-.1,S[2]-.3,sad,70,None,0); groove(S[2]-.1,E[3]+.1,sneaky,112); groove(S[4]-.1,S[5]-.15,hap,124,mel); groove(S[5]-.1,S[6]-.05,hap,92,None,0); groove(S[6],DUR-.9,hap,118,mel); [put(mu,DUR-.85,pluck(m,.85,4),.4) for m in(0,4,7,12)]
v=vo.sum(0); duck=np.convolve((np.abs(v)>.02).astype(float),np.ones(int(.25*SR))/int(.25*SR),'same'); m=v*1.0+fx*.55+mu*.15*(1-.5*np.clip(duck*1.5,0,1)); fd=int(.4*SR); m[-fd:]*=np.linspace(1,0,fd); m*=.85/np.abs(m).max()
o=wave.open('audio/mix.wav','wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m*32767).astype('<i2').tobytes()); print('DUR',DUR,'S',S,'E',E)
CUT=[0,S[1]-.14,S[2]-.22,S[3]-.32,S[4]-.12,S[5]-.14,E[6]+.18]   # same list as blender/scenes.py
CUT=[int(-(-c*24//1))/24 for c in CUT]
open('audio/film.js','w').write('const FILM='+json.dumps({'S':S,'E':E,'W':W,'who':[l['who'] for l in L],'CUT':CUT,'DUR':DUR},ensure_ascii=False)+';\n')
x=json.loads('{'+subprocess.run(['ffmpeg','-hide_banner','-i','audio/mix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr.rsplit('{',1)[1].split('}')[0]+'}')
subprocess.run(['ffmpeg','-v','error','-y','-i','audio/mix.wav','-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={x['input_i']}:measured_TP={x['input_tp']}:measured_LRA={x['input_lra']}:measured_thresh={x['input_thresh']}",'-ar','48000','-ac','2','audio/master.wav'],check=True)
