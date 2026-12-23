import json,re,sys,difflib,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
SR=48000
exec(open('pick.cfg').read())   # P={'a':'a_1',...}
TXT={'a':"The moon just opened its eye. And the whole city went dark. Everybody ran. Except him.",
'b':"For ten years, he told them the moon was watching. And for ten years, they laughed. Yeah... nobody's laughing now.",
'c':"So he grabs his father's sword. The one they told him never to touch. And he jumps.",
'd':"Shadows. Hundreds of them. And he cuts through every single one. Until there's nobody left. Just him, and the eye.",
'e':"He lifts the sword. One hit, and it's over. And then, the moon starts to cry.",
'f':"Wait. What's behind him? Follow for part two. If you dare to look.",
'm1':"Please. Don't. I was never watching you.",'m2':"I was watching what's behind you."}
n=lambda s:re.sub(r'[^a-z0-9]','',s.lower().replace('10','ten').replace('2','two'))
def load(k):
    x,sr=sf.read(f'voice/{P[k]}.wav'); x=x if x.ndim==1 else x.mean(1); x=resample_poly(x,SR,sr)
    x=sosfilt(butter(2,75 if k[0]=='m' else 45,'hp',fs=SR,output='sos'),x)
    if k[0]!='m': x=x+.5*sosfilt(butter(1,[1800,6000],'bp',fs=SR,output='sos'),x)
    W=TXT[k].split(); A=json.load(open(f'voice/{P[k]}.json')); A=A['words'] if isinstance(A,dict) else A
    A=[(w[2],w[0],w[1]) for w in A]
    t=[None]*len(W); m=difflib.SequenceMatcher(None,[n(w) for w in W],[n(a[0]) for a in A],autojunk=False)
    for i,j,c in m.get_matching_blocks():
        for q in range(c): t[i+q]=[A[j+q][1],A[j+q][2]]
    miss=[W[i] for i in range(len(W)) if t[i] is None]
    if miss: print('unmatched',k,miss)
    for i in range(len(W)):
        if t[i] is None:
            a=t[i-1][1] if i else 0; j=next((j for j in range(i,len(W)) if t[j]),None); b=t[j][0] if j is not None else a+.3
            t[i]=[a,max(b,a+.05)]
    return x,W,t
V={k:load(k) for k in TXT}
clips=[]; caps=[]; place={}
def put(k,i0,i1,at,**kw):
    """words i0..i1-1 of clip k start speaking at time `at`"""
    x,W,t=V[k]; s=max(0,t[i0][0]-.05); 
    if i0: s=max(s,(t[i0-1][1]+t[i0][0])/2)
    e=t[i1-1][1]+.22
    if i1<len(W): e=min(e,(t[i1-1][1]+t[i1][0])/2+.02)
    seg=x[int(s*SR):int(min(e*SR,len(x)))].copy(); f=int(.012*SR); seg[:f]*=np.linspace(0,1,f); g=int(.04*SR); seg[-g:]*=np.linspace(1,0,g)
    off=at-t[i0][0]; clips.append((k,s+off,seg,kw))
    for i in range(i0,i1): place[k,i]=(t[i][0]+off,t[i][1]+off)
    grp=[]
    for i in range(i0,i1):
        grp.append(i); w=W[i]
        if (len(grp)==3 and not (i+1<i1 and re.search(r'[.,?!]$',W[i+1]) and len(W[i+1])<7)) or re.search(r'[.,?!]$',w) or i==i1-1:
            c=dict(t0=place[k,grp[0]][0]-.04,t1=place[k,i][1]+.18,w=[[re.sub(r'[.,]+$','',W[j]).upper(),place[k,j][0],place[k,j][1]] for j in grp],**{q:kw[q] for q in('y','col') if q in kw}); caps.append(c); grp=[]
    return place[k,i1-1][1]
q=lambda k,i:place[k,i][0]
# ---- timeline
end=put('a',0,len(V['a'][1]),.22)
end=put('b',0,len(V['b'][1]),end+.28)
end=put('c',0,len(V['c'][1]),end+.28)
BEAT=60/132; BAR=4*BEAT
D=end+.02
sh=lambda t,s,**k:shots.append(dict(at=f'{t:.3f}s',scene=s,**k))
shots=[]
sh(0,'wake',smooth=True,t0open=q('a',3)-.02,cam=dict(z=[1.12,1.0]))
sh(q('a',6)-.05,'blackout',smooth=True,cam=dict(z=[1.02,1.02]),**{'in':'cut'})
sh(q('a',12)-.05,'crowd',smooth=True,cam=dict(z=[1.03,1.03]))
sh(q('a',14)-.05,'rooftop',smooth=True,cam=dict(z=[1.03,1.12],y=[0,30]))
sh(q('b',0)-.08,'kid',smooth=True,cam=dict(z=[1.03,1.12],x=[0,60]),**{'in':'glow'})
sh(q('b',10)-.04,'laugh',cam=dict(z=[1.02,1.14]))
sh(q('b',16)-.06,'face',pal='moon',down=True,cam=dict(z=[1.03,1.08]),smooth=True)
sh(q('b',17)-.05,'eye',pal='moon',ignite=True,angry=True,wide=True,shrink=True,cam=dict(z=[1.02,1.2]),smooth=True)
sh(q('c',0)-.05,'rooftop',pose='ready',sc=1.2,lx=-.2,smooth=True,cam=dict(z=[1.03,1.08]))
sh(q('c',3)-.05,'blade',pal='moon',cam=dict(z=[1.05,1.15]),smooth=True)
sh(q('c',6)-.05,'blade',pal='ember',cam=dict(z=[1.2,1.4]),smooth=True,**{'in':'flash'})
sh(q('c',10)-.03,'eye',pal='ember',ignite=True,angry=True,shrink=True,flip=True,cam=dict(z=[1.02,1.25]),smooth=True)
sh(q('c',14)-.06,'rooftop',pose='ready',R=700,sc=1.3,smooth=True,cam=dict(z=[1.05,1.25],y=[0,80]))
B=lambda b:D+b*BEAT
sh(B(0),'jump',smooth=True,cam=dict(z=[1.05,1.02]),**{'in':'flash'})
top=dict(y=300)
sw=B(4); e1=put('d',0,4,sw+.12,**top); cutb=max(8,int(np.ceil((e1+.1-D)/BEAT))); 
clips[-1]=(clips[-1][0],clips[-1][1],clips[-1][2]*1.4,clips[-1][3]); sh(sw,'swarm',smooth=True,cam=dict(z=[1.03,1.16]))
sh(B(cutb),'cutdown',pal='moon',cam=dict(z=[1.04,1.12]),smooth=True)
e2=put('d',4,11,B(cutb)-.05,**top); b=cutb+2
seq=[('slash',dict(pal='blood',n=4,fig=False)),('cutdown',dict(pal='ember',angle=.5,smooth=True)),('run',dict(pal='moon')),('water',dict(shape='spiral')),('lightning',dict(pal='storm')),('cutdown',dict(pal='storm',angle=-.8,smooth=True)),('flame',dict(shape='ring',w=80,pose='high')),('clash',dict(pal='blood')),('eye',dict(pal='moon',glow=.7,angry=True,shrink=True,wide=True)),('slash',dict(pal='moon',n=3)),('cutdown',dict(pal='blood',angle=-.3,smooth=True))]
NB=24; i=0
while b<NB:
    s,k=seq[i]; ln=2 if NB-b>1 else 1; k=dict(k); k['in']=['flash','cut','impact','flash','cut'][i%5] if s!='run' else 'flash'; sh(B(b),s,cam=dict(z=[1.03,1.13]),**k); b+=ln; i+=1
O=B(NB)
sh(O,'rooftop',R=800,sc=.95,ly=.5,pupil=.3,smooth=True,cam=dict(z=[1.12,1.02]),**{'in':'flash'})
end=put('d',11,20,O+.75); sh(q('d',15)-.06,'face',pal='moon',lit='both',smooth=True,cam=dict(z=[1.03,1.1])); sh(q('d',17)-.06,'rooftop',R=900,sc=.8,ly=.45,pupil=.28,smooth=True,cam=dict(z=[1.02,1.12]))
end=put('e',0,4,end+.4); sh(q('e',0)-.06,'strike',smooth=True,cam=dict(z=[1.02,1.1]))
end=put('e',4,9,end+.22)
sh(q('e',4)-.05,'eye',pal='moon',glow=.5,angry=True,cam=dict(z=[1.05,1.22]),smooth=True)
end=put('e',9,16,end+.4); sh(q('e',9)-.08,'weep',smooth=True,cam=dict(z=[1.02,1.04]))
mc=dict(col='#ffd9a8')
end=put('m1',0,len(V['m1'][1]),end+.75,**mc); sh(q('m1',0)-.25,'weep',R=700,wet=1,smooth=True,cam=dict(z=[1.02,1.1]))
s2=end+.45; end=put('m2',0,len(V['m2'][1]),s2,**mc); mS=s2-.12
Rv=end+.42; sh(mS,'mirror',smooth=True,cam=dict(z=[1,1]),when=round((q('m2',4)-mS)/(Rv-mS),3))
sh(Rv,'behind',smooth=True,cam=dict(z=[1.02,1.08]),punch=1,shake=1.2)
Ec=Rv+2.7; sh(Ec,'endcard',smooth=True,cam=dict(z=[1.0,1.05]),**{'in':'cut'})
F0=len(caps); end=put('f',4,8,Ec+.15); end=put('f',8,13,end+.16); caps=caps[:F0]+[dict(c,y=1720,col='#ff6a78') for c in caps[F0:]]
DUR=end+.9
for c in caps:
    for a,b2 in zip(c['w'],c['w'][1:]): a[2]=b2[1]-.02
for a,b2 in zip(caps,caps[1:]): a['t1']=min(a['t1'],b2['t0'])
# ---- music
mk=json.load(open(f'audio/{MUS}.beats.json')); mu,_=sf.read(f'audio/{MUS}.wav'); N=int(DUR*SR)+1; M=np.zeros((N+SR*3,2)); hits=[]
def seg(t,s0,s1,g=1,fi=.006,fo=.03):
    a=mu[int(s0*SR):int(min(s1+fo,len(mu)/SR)*SR)].copy()*g; f=int(fi*SR); a[:f]*=np.linspace(0,1,f)[:,None]; h=int(fo*SR); a[-h:]*=np.linspace(1,0,h)[:,None]; i=int(t*SR)
    if i<0: a=a[-i:]; i=0
    a=a[:len(M)-i]; M[i:i+len(a)]+=a
    for x in mk['hits']:
        if s0-.001<=x['t']<s1-.001 and t+x['t']-s0>=0: hits.append(dict(x,t=round(t+x['t']-s0,3)))
seg(D-2*BAR,4*BAR,6*BAR,.95); t=D-2*BAR; b=4
while t>0: seg(t-BAR,(b-1)*BAR,b*BAR,1.5); t-=BAR; b=b-1 or 4
seg(D,6*BAR,10*BAR,.8); seg(D+4*BAR,12*BAR,14*BAR,.8); seg(O,14*BAR,16*BAR,1.3,fo=.2)
t=O+1.5*BAR; b=0
while t<mS-.2: seg(t,b*BAR,(b+1)*BAR,1.25,fi=.3 if b==0 else .006); t+=BAR; b=(b+1)%4
c0=int((mS+.0)*SR); fr=int(1.0*SR); M[c0:c0+fr]*=np.linspace(1,0,fr)[:,None]; M[c0+fr:]=0
hits=[h for h in hits if h['t']<mS]
FX=np.zeros((N+SR*14,2))
def fx(name,t,db=0,pan=0,ln=None):
    a,_=sf.read(f'sfx/{name}.wav'); a=a.copy(); 
    if ln: a=a[:int(ln*SR)]; h=min(len(a),int(.4*SR)); a[-h:]*=np.linspace(1,0,h)
    g=10**(db/20); i=int(max(t,0)*SR); a=a[:len(FX)-i]; FX[i:i+len(a),0]+=a*g*min(1,1-pan); FX[i:i+len(a),1]+=a*g*min(1,1+pan)
T={}; 
for s in shots: T.setdefault(s['scene'],[]).append(float(s['at'][:-1]))
o=q('a',3)-.02; fx('open',o,-3); fx('riser',max(0,o-1.6),-20)
fx('power',T['blackout'][0]+.35,-9); fx('whoosh2',T['blackout'][0],-14); fx('steps',T['crowd'][0],-13,ln=.95); fx('heart',T['rooftop'][0],-6); fx('bell',T['kid'][0],-20)
if LAUGH: fx(LAUGH,T['laugh'][0]-.05,-9)
fx('heart',T['face'][0]+.05,-8); fx('open',T['eye'][0]+.35,-12); fx('draw',T['blade'][0]+.05,-10); fx('whoosh',T['blade'][1],-13); fx('open',T['eye'][1]+.3,-13); fx('riser',D-1.6,-13)
fx('boom',D,-7); fx('whoosh2',D+.1,-9); fx('swarm',sw+.5,-14,ln=min(3.4,B(cutb)-sw+.2))
for s in ('slash','cutdown'): [fx('slash',x+(.1 if s=='cutdown' else 0),-9,(-.3,.3)[j%2]) for j,x in enumerate(T[s])]
for s in ('run','water','flame'): [fx('whoosh',x,-9) for x in T.get(s,[])]
[fx('thunder',x,-10) for x in T.get('lightning',[])]; [fx('draw',x+.05,-10) for x in T.get('clash',[])]
fx('boom',O,-9); fx('whoosh2',T['strike'][0],-16); fx('heart',T['strike'][0]+.5,-10); fx('heart',T['eye'][-1]+.1,-7); fx('heart',T['eye'][-1]+1.0,-7)
w=T['weep'][0]; [fx('drop',w+x,-17,p) for x,p in((1.35,.1),(2.1,-.2),(2.85,.2),(3.7,-.1),(4.6,.1))]; fx('bell',w,-18)
fx('drone',mS,-11,ln=Rv-mS+.0); fx('open',q('m2',4),-15); fx('riser',Rv-1.55,-17)
gap=int(.10*SR); i=int(Rv*SR); FX[i-gap:i]*=np.linspace(1,.0,gap)[:,None]
fx('boom',Rv,-1); fx('growl',Rv+.08,-5); fx('thunder',Rv+.9,-12,.3); fx('thunder',Rv+1.8,-14,-.3); fx('drone',Rv,-10,ln=DUR-Rv); fx('boom',Ec,-10); fx('heart',Ec+1.6,-9); fx('heart',Ec+2.6,-9); fx('open',DUR-.75,-14)
hits+= [dict(t=round(x,3),s=s,kind='impact') for x,s in((o,.5),(Rv,1),(Rv+.9,.4),(Rv+1.8,.35))]; hits.sort(key=lambda h:h['t'])
# ---- voice bus
def rmsn(x,db): 
    e=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same')); a=e>e.max()*.12; return x*10**(db/20)/np.sqrt((x[a]**2).mean())
VO=np.zeros((N+SR*3,2)); WET=np.zeros(N+SR*3)
gain={k:10**(-19/20)/np.sqrt((lambda x:(x[np.abs(x)>np.abs(x).max()*.06]**2).mean())(V[k][0])) for k in V}
for k,t,s,kw in clips:
    s=s*gain[k]*(.95 if k[0]=='m' else 1); i=int(t*SR); s=s[:len(VO)-i]; VO[i:i+len(s)]+=s[:,None]
    if k[0]=='m': WET[i:i+len(s)]+=s
rg=np.random.default_rng(2); tt=np.arange(int(2.6*SR))/SR; ir=rg.standard_normal((len(tt),2))*np.exp(-tt*2.3)[:,None]*np.minimum(1,tt/.03)[:,None]; ir=sosfilt(butter(2,[250,4200],'bp',fs=SR,output='sos'),ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
for c in(0,1): VO[:,c]+=.42*fftconvolve(WET,ir[:,c])[:len(VO)]
env=np.sqrt(np.convolve((VO.mean(1))**2,np.ones(4800)/4800,'same')); a=np.clip(env/.05,0,1); k=int(.12*SR); a=np.convolve(a,np.ones(k)/k,'same')
duck=1-a*.6
mix=VO[:N]*1.0+M[:N]*.62*duck[:N,None]+FX[:N]*.55*(1-.35*a[:N,None])
f=int(.5*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
sf.write('audio/pre.wav',mix/max(1,np.abs(mix).max())*.9,SR,subtype='FLOAT')
m=subprocess.run(['ffmpeg','-hide_banner','-i','audio/pre.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',m)[-1])
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','audio/pre.wav','-af',f'volume={-13.6-I}dB,alimiter=limit=0.8:attack=3:release=60:level=0,aresample=48000','audio/final.wav'],check=True)
sf.write('audio/voice.wav',VO[:N],SR)
L=[round(D+(i)*BEAT,4) for i in range(-int(D/BEAT),int((DUR-D)/BEAT))]
json.dump(dict(bpm=132,duration=round(DUR,3),beats=L,hits=hits,sections=[dict(name='intro',t0=0,t1=D-2*BAR),dict(name='build',t0=D-2*BAR,t1=D),dict(name='drop',t0=D,t1=O),dict(name='outro',t0=O,t1=DUR+1)]),open('audio/film.json','w'))
json.dump(caps,open('app/edits/film.caps.json','w'))
json.dump(dict(title='The Moon Opened Its Eye',beats='film.json',captions='film.caps.json',twos=15,grain=.08,flash=.45,bloom=.45,fadeIn=.03,fadeOut=.35,punch=dict(intro=.25,build=.4,drop=.85,outro=.3),bars=dict(intro=0,build=0,drop=0,outro=0),shots=shots),open('app/edits/film.json','w'),indent=1)
print(f'DUR {DUR:.2f} drop {D:.2f} outro {O:.2f} reveal {Rv:.2f} end {Ec:.2f}  I0 {I}'); print(' '.join(f"{s['at']}:{s['scene']}" for s in shots))
