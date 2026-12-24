"""Voices (free Edge neural Hebrew TTS), original music and foley -> out/mix.wav + timeline.json"""
import asyncio,ssl,edge_tts,os,json,subprocess,numpy as np,wave
import edge_tts.communicate as c
CA='/root/.ccr/ca-bundle.crt'
if os.path.exists(CA): c._SSL_CTX=ssl.create_default_context(cafile=CA)
SR=44100; A="he-IL-AvriNeural"; N_="en-US-BrianMultilingualNeural"
# id, voice, pitch, rate, spoken text, caption chunks (| separated)
L=[("town",N_,"+28Hz","+15%","בעיר הזאת, כולם אוהבים את בארי לוי.","בעיר הזאת,|כולם אוהבים|את בארי לוי."),
("me",N_,"+28Hz","+15%","חוץ ממני. איתי דהן.","חוץ ממני.|איתי דהן."),
("love",N_,"+28Hz","+15%","הסבתות אוהבות אותו. ראש העיר אוהב אותו.","הסבתות|אוהבות אותו.|ראש העיר|אוהב אותו."),
("cat",N_,"+28Hz","+15%","אפילו החתול שלי אוהב אותו!","אפילו|החתול שלי|אוהב אותו!"),
("me2",N_,"+28Hz","+15%","חוץ ממני.","חוץ ממני."),
("barry",A,"+48Hz","+16%","אִיתַי, אחי! אני דווקא אוהב אותךָ!","איתי, אחי!|אני דווקא|אוהב אותך!"),
("hass",A,"+28Hz","+10%","האס!","")]
async def al():
  out={}
  for l in L:
    k=f'aud/{l[0]}.json'; key=list(l[1:5])
    if os.path.exists(k) and json.load(open(k))['key']==key: out[l[0]]=json.load(open(k))['w']; continue
    for n in range(4):
      try:
        w=[];b=b''
        async for x in edge_tts.Communicate(l[4],l[1],pitch=l[2],rate=l[3],proxy=os.environ.get('HTTPS_PROXY'),boundary="WordBoundary").stream():
          if x['type']=='audio': b+=x['data']
          else: w.append([x['offset']/1e7,(x['offset']+x['duration'])/1e7])
        break
      except Exception as e: print(l[0],n,type(e).__name__,flush=True); await asyncio.sleep(3)
    else: raise SystemExit('tts failed '+l[0])
    open(f'aud/{l[0]}.mp3','wb').write(b); json.dump(dict(key=key,w=w),open(k,'w')); out[l[0]]=w
  return out
W=asyncio.run(al())
def load(n):
  r=subprocess.run(['ffmpeg','-v','error','-i',f'aud/{n}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
  x=np.frombuffer(r,np.float32).copy(); on=np.where(abs(x)>.015)[0]; a=max(0,on[0]-500); x=x[a:on[-1]+1800]; return x/abs(x).max(),a/SR
def pit(x,r): n=int(len(x)/r); return np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x)
hs,_=load('hass'); print('hass',len(hs)/SR)
caps=[];secs={};hits=[];place=[]
t=.1
def line(i,gap):
  global t
  l=next(z for z in L if z[0]==i); x,off=load(i); w=W[i]; ch=l[5].split('|'); n=0; st=[]
  for c_ in ch: st.append(n); n+=len(c_.split())
  if n!=len(w): print('word mismatch',i,n,len(w)); w=[[off+len(x)/SR*k/n,0] for k in range(n)]
  ts=[t+max(0,w[k][0]-off) for k in st]+[t+len(x)/SR+gap*.8]
  for k,c_ in enumerate(ch): ww=[t+max(0,w[st[k]+j][0]-off) for j in range(len(c_.split()))]; caps.append([ts[k],ts[k+1],c_,[round(float(q),3) for q in ww]])
  secs[i]=[t,t+len(x)/SR]; secs[i+'_w']=ts[:-1]; place.append((t,x,.9)); t+=len(x)/SR+gap
def hass(n,sp,g):
  global t
  for k in range(n):
    r=[1.08,1.16,1.04,1.2,1.12,1.24][k%6]; x=pit(hs,r)*1; m=int(min(len(x),(sp+.09)*SR)); x=x[:m].copy(); f=min(900,m); x[-f:]*=np.linspace(1,0,f)
    place.append((t,x,.95)); hits.append(dict(t=t,g=g,k=k)); caps.append([t,t+sp-.03,'האס!',[t]]); t+=sp
line('town',.12); line('me',.08); hass(6,.43,0); t+=.05
line('love',.1); line('cat',.1); line('me2',.05); hass(6,.39,1); t+=.12
line('barry',.75)
secs['final']=[t,t+.6]; x=pit(hs,.95); place.append((t,x,1)); hits.append(dict(t=t,g=2,k=0)); caps.append([t,t+.9,'האס!',[t]]); t+=1.15
T=t; N=int(T*SR); Z=lambda:np.zeros(N+SR); voice,mus,fx=Z(),Z(),Z(); rng=np.random.default_rng(3)
def add(B,s,x,v):
  i=int(s*SR); x=x[:max(0,len(B)-i)]; B[i:i+len(x)]+=x*v
for s,x,v in place: add(voice,s,np.tanh(x*1.6)/.92,v)
tt=lambda d:np.arange(int(d*SR))/SR
def kick(): z=tt(.22); return np.sin(2*np.pi*(52*z+7*(1-np.exp(-z*30))))*np.exp(-z*14)
def clap(): z=tt(.14); return rng.normal(size=len(z))*np.exp(-z*34)*.6
def hat(): z=tt(.04); return np.diff(rng.normal(size=len(z)),prepend=0)*np.exp(-z*100)*.35
def pluck(m,d=.24): z=tt(d); f=440*2**((m-69)/12); return (np.sin(2*np.pi*f*z)+.5*np.sin(4*np.pi*f*z)+.25*np.sin(6*np.pi*f*z))*np.exp(-z*13)*.4
def tuba(m,d=.2): z=tt(d); f=440*2**((m-69)/12); return np.tanh(2*np.sin(2*np.pi*f*z)+.7*np.sin(4*np.pi*f*z))*np.minimum(1,(d-z)*25)*np.minimum(1,z*80)*.45
def thud(): z=tt(.32); return np.tanh(3*np.sin(2*np.pi*(58*z+6*(1-np.exp(-z*25)))))*np.exp(-z*12)+rng.normal(size=len(z))*np.exp(-z*45)*.5
def card(): z=tt(.12); n=rng.normal(size=len(z)); return (n-np.convolve(n,np.ones(9)/9,'same'))*np.exp(-z*30)*(1+np.sin(2*np.pi*55*z))*.35
def whoosh(): z=tt(.25); return np.convolve(rng.normal(size=len(z)),np.ones(14)/14,'same')*np.sin(np.pi*z/.25)**2*2
def scratch(): z=tt(.35); f=900+700*np.sin(2*np.pi*6*z); return (np.sin(2*np.pi*np.cumsum(f)/SR)*.4+rng.normal(size=len(z))*.3)*np.exp(-z*5)
def cheer(d):
  n=rng.normal(size=int(d*SR)); F=np.fft.rfft(n); f=np.fft.rfftfreq(len(n),1/SR); F*=np.exp(-((np.log(f+1)-np.log(1100))/.5)**2); y=np.fft.irfft(F,len(n)); y/=abs(y).max(); z=np.arange(len(n))/SR; return y*np.minimum(1,z*6)*np.minimum(1,(d-z)*4)*(.8+.2*np.sin(2*np.pi*7*z))
b8=60/150/2; mel=[76,79,84,79,77,81,84,81,74,77,83,77,76,79,84,88]; bs=[48,55,53,60,55,50,48,55]
def party(s,e):
  p=s;k=0
  while p<e-.04:
    if k%4==0: add(mus,p,kick(),.7)
    if k%4==2: add(mus,p,clap(),.45)
    add(mus,p,hat(),.3); add(mus,p,pluck(mel[k%16]),.5)
    if k%2==0: add(mus,p,tuba(bs[(k//2)%8]-12),.6)
    p+=b8;k+=1
def sneaky(s,e):
  p=s;k=0
  while p<e-.04:
    if k%2==0: add(mus,p,tuba([36,39,36,42][(k//2)%4]),.7)
    add(mus,p,hat(),.25); p+=b8;k+=1
g=secs
party(0,g['me'][0]-.05); add(fx,0,cheer(g['me'][0]),.35); add(fx,g['me'][0]-.12,scratch(),.4)
sneaky(g['me'][0]+.3,g['love'][0]-.05)
party(g['love'][0]-.02,g['me2'][0]-.05); add(fx,g['love'][0],cheer(g['me2'][0]-g['love'][0]),.25); add(fx,g['me2'][0]-.1,scratch(),.35)
sneaky(g['me2'][0]+.3,g['barry'][0]-.1); party(g['barry'][0],g['barry'][1]+.05)
for s in (g['love'][0],g['love_w'][2],g['cat'][0],g['barry'][0]): add(fx,s-.12,whoosh(),.4)
for h in hits: add(fx,h['t']+.03,thud(),.9 if h['g']<2 else 1.5); add(fx,h['t']+.02,card(),.9)
env=np.convolve(abs(voice),np.ones(3000)/3000,'same'); duck=1-.55*np.clip(env*5,0,1)
from scipy.signal import butter,sosfilt
lo=sosfilt(butter(2,220,'low',fs=SR,output='sos'),voice); hi=sosfilt(butter(2,4200,'high',fs=SR,output='sos'),voice)
v=voice+lo*.35+hi*.3; g_=np.sqrt(np.convolve(v**2,np.ones(1500)/1500,'same')); v=v*np.minimum(2.2,(.2/np.maximum(g_,.02))**.45)
ir=rng.normal(size=int(.35*SR))*np.exp(-np.arange(int(.35*SR))/SR*16); ir/=np.sqrt((ir**2).sum())
from scipy.signal import fftconvolve
wet=fftconvolve(v*.10+fx*.14,ir)[:len(v)]
D=int(.011*SR); left=v+wet+fx*.62+mus*.46*duck; right=v+np.roll(wet,D)+fx*.62+(mus*.6+np.roll(mus,D)*.4)*.46*duck
mix=np.tanh(np.stack([left,right],1)*1.05)[:N]; mix/=abs(mix).max()/.93
f=wave.open('out/mix.wav','wb');f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((mix*32767).astype('<i2').tobytes());f.close()
h=SR//30; e=np.array([np.sqrt((voice[i*h:(i+1)*h]**2).mean()) for i in range(int(T*30)+1)]); e=np.clip(e/np.percentile(e[e>.02],85),0,1)
json.dump(dict(T=T,secs=secs,hits=hits,caps=caps,env=[round(float(v),3) for v in e]),open('timeline.json','w'),ensure_ascii=False,indent=0)
print('T',round(T,2),{k:[round(x,2) for x in v] for k,v in secs.items()})
