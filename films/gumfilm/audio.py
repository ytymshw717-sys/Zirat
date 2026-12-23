import json, re, subprocess, numpy as np, wave
SR=44100; W=json.load(open('audio/words.json')); PRE=1.7; GAP=.3
def load(i):
    r=subprocess.check_output(['ffmpeg','-v','error','-i',f'audio/{i}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'])
    return np.frombuffer(r,np.float32).copy()
t=PRE; starts=[]; parts=[]; caps=[]
for i,l in enumerate(W):
    a=load(i); ws=l['w']; off=max(0,ws[0][0]-.05); end=ws[-1][0]+ws[-1][1]+.12
    a=a[int(off*SR):int(end*SR)]; f=int(.03*SR); a[-f:]*=np.linspace(1,0,f)
    starts.append(round(t,3)); parts.append((t,a))
    toks=l['t'].split(); assert len(toks)==len(ws),(i,len(toks),len(ws))
    g=[]
    for k,(tok,w) in enumerate(zip(toks,ws)):
        if not g: g0=w[0]
        g.append(tok); e=w[0]+w[1]
        nxt=len(' '.join(g+[toks[k+1]])) if k+1<len(toks) else 99
        if re.search(r'[,.!?]$',tok) or len(g)>=3 or nxt>15:
            caps.append([round(t+g0-off-.04,2),' '.join(g).rstrip('.,'),round(t+e-off+.12,2)]); g=[]
    t+=len(a)/SR+GAP
DUR=round(t+.7,2); N=int(DUR*SR)
for a,b in zip(caps,caps[1:]):
    if b[0]-a[2]<.35: a[2]=b[0]
vo=np.zeros(N,np.float32)
for s,a in parts: k=int(s*SR); vo[k:k+len(a)]+=a
vo*=.8/np.abs(vo).max()
hop=SR//50; env=[float(np.sqrt((vo[k:k+hop]**2).mean())) for k in range(0,N-hop,hop)]
env=np.array(env); env=np.clip(env/np.percentile(env[env>.01],90),0,1)
env=np.convolve(env,[.25,.5,.25],'same')
json.dump({'S':starts,'DUR':DUR,'W':[[round(starts[i]+w[0]-max(0,l['w'][0][0]-.05),2) for w in l['w']] for i,l in enumerate(W)]},open('audio/times.json','w'))
open('src/timeline.js','w').write('export const DURATION=%s;\nexport const S=%s;\nexport const W=%s;\nexport const CAPTIONS=%s;\nexport const ENV=%s;\n'%(DUR,starts,json.load(open('audio/times.json'))['W'],json.dumps(caps,ensure_ascii=False),[round(float(x),2) for x in env]))
np.save('audio/vo.npy',vo); print(DUR,starts); print(caps)
