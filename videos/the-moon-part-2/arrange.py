import json,re,sys,difflib,subprocess,os,numpy as np,soundfile as sf
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
from lines import TXT,M as MV
SR=48000; P={k:k for k in TXT}; VOX='voice'
n=lambda s:re.sub(r'[^a-z0-9]','',s.lower().replace('10','ten').replace('2','two'))
def load(k):
    x,sr=sf.read(f'voice/{P[k]}.wav'); x=x if x.ndim==1 else x.mean(1); x=resample_poly(x,SR,sr)
    x=sosfilt(butter(2,75 if k[0]=='m' else 45,'hp',fs=SR,output='sos'),x)
    if k[0] not in 'mp': x=x+.5*sosfilt(butter(1,[1800,6000],'bp',fs=SR,output='sos'),x)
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

end=0; S=[]
def sh(t,clip,**k): S.append(dict(t0=round(float(t),3),clip=clip,**k))
L=lambda k:len(V[k][1])
mc=dict(col='#bfe6ff'); rd=dict(col='#ff6a78'); gd=dict(col='#ffd27a')
BEAT=60/132; BAR=4*BEAT
exec(open('tl.py').read())
DUR=float(DUR)
for a,b in zip(S,S[1:]): a['t1']=b['t0']
S[-1]['t1']=DUR
for c in caps:
    for a,b2 in zip(c['w'],c['w'][1:]): a[2]=b2[1]-.02
for a,b2 in zip(caps,caps[1:]): a['t1']=min(a['t1'],b2['t0'])
MUS=None; N=int(DUR*SR)+1; M=np.zeros((N+SR*3,2)); hits=[]
def seg(t,s0,s1,g=1,fi=.006,fo=.03):
    a=mu[int(s0*SR):int(min(s1+fo,len(mu)/SR)*SR)].copy()*g; f=int(fi*SR); a[:f]*=np.linspace(0,1,f)[:,None]; h=int(fo*SR); a[-h:]*=np.linspace(1,0,h)[:,None]; i=int(t*SR)
    if i<0: a=a[-i:]; i=0
    a=a[:len(M)-i]; M[i:i+len(a)]+=a
    for x in mk['hits']:
        if s0-.001<=x['t']<s1-.001 and t+x['t']-s0>=0: hits.append(dict(x,t=round(t+x['t']-s0,3)))
FX=np.zeros((N+SR*14,2))
def fx(name,t,db=0,pan=0,ln=None):
    a,_=sf.read(f'../moon/sfx/{name}.wav'); a=a.copy(); 
    if ln: a=a[:int(ln*SR)]; h=min(len(a),int(.4*SR)); a[-h:]*=np.linspace(1,0,h)
    g=10**(db/20); i=int(max(t,0)*SR); a=a[:len(FX)-i]; FX[i:i+len(a),0]+=a*g*min(1,1-pan); FX[i:i+len(a),1]+=a*g*min(1,1+pan)

exec(open('snd.py').read())
# ---- voice bus
def rmsn(x,db): 
    e=np.sqrt(np.maximum(0,uniform_filter1d(x**2,2400))); a=e>e.max()*.12; return x*10**(db/20)/np.sqrt((x[a]**2).mean())
VO=np.zeros((N+SR*3,2)); WET=np.zeros(N+SR*3)
gain={k:10**(-19/20)/np.sqrt((lambda x:(x[np.abs(x)>np.abs(x).max()*.06]**2).mean())(V[k][0])) for k in V}
for k,t,s,kw in clips:
    s=s*gain[k]*(.95 if k[0] in 'mp' else 1); i=int(t*SR); s=s[:len(VO)-i]; VO[i:i+len(s)]+=s[:,None]
    if k[0] in 'mp': WET[i:i+len(s)]+=s
rg=np.random.default_rng(2); tt=np.arange(int(2.6*SR))/SR; ir=rg.standard_normal((len(tt),2))*np.exp(-tt*2.3)[:,None]*np.minimum(1,tt/.03)[:,None]; ir=sosfilt(butter(2,[250,4200],'bp',fs=SR,output='sos'),ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
for c in(0,1): VO[:,c]+=.42*fftconvolve(WET,ir[:,c])[:len(VO)]
env=np.sqrt(np.maximum(0,uniform_filter1d((VO.mean(1))**2,4800))); a=np.clip(env/.05,0,1); k=int(.12*SR); a=uniform_filter1d(a,k)
duck=1-a*.6
mix=VO[:N]*1.0+M[:N]*.62*duck[:N,None]+FX[:N]*.55*(1-.35*a[:N,None])
f=int(.5*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
sf.write('out/pre.wav',mix/max(1,np.abs(mix).max())*.9,SR,subtype='FLOAT')
m=subprocess.run(['ffmpeg','-hide_banner','-i','out/pre.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',m)[-1])
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','out/pre.wav','-af',f'volume={-13.6-I}dB,alimiter=limit=0.8:attack=3:release=60:level=0,aresample=48000','out/final.wav'],check=True)

json.dump(dict(dur=DUR,shots=S,hits=HITS,caps=[dict(c,w=[[w[0],float(w[1]),float(w[2])] for w in c['w']],t0=float(c['t0']),t1=float(c['t1'])) for c in caps],titles=TT),open('edit.json','w'),indent=1)
print('DUR',round(DUR,2),'I',I); print(' '.join(f"{s['t0']:.1f}:{s['clip']}({s['t1']-s['t0']:.1f})" for s in S))
