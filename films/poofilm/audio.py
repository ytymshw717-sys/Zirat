import json, re, subprocess, numpy as np
SR=44100; L=json.load(open('audio/words.json')); PRE=.75
GAP={1:1.0,8:.35,9:1.0,11:1.5}
t=PRE; S=[];WW=[];E=[];parts=[];caps=[]
for i,l in enumerate(L):
    a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'audio/{i}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-']),np.float32).copy()
    ws=[list(w) for w in l['w']]; out=[]; pos=max(0,ws[0][0]-.05); shift=pos; f=int(.012*SR); new=[]
    def seg(x,y):
        s=a[int(x*SR):int(y*SR)].copy(); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); out.append(s)
    for k,w in enumerate(ws):
        new.append([w[0]-shift,w[1]]); e=w[0]+w[1]
        if k+1<len(ws):
            g=ws[k+1][0]-e
            if g>.42: seg(pos,e+.16); pos=ws[k+1][0]-.14; shift+=g-.30
        else: seg(pos,e+.14)
    b=np.concatenate(out); b*=.17/np.sqrt((b[np.abs(b)>.02]**2).mean()); S.append(round(t,3)); parts.append((t,b,l['who'])); WW.append([round(t+w[0],2) for w in new]); E.append(round(t+len(b)/SR,2))
    toks=l['t'].split(); g=[]
    for k,(tok,w) in enumerate(zip(toks,new)):
        if not g: g0=w[0]
        g.append(tok); nxt=len(' '.join(g+[toks[k+1]])) if k+1<len(toks) else 99
        if re.search(r'[,.!?:]$',tok) or len(g)>=3 or nxt>14: caps.append([round(t+g0-.04,2),' '.join(g).rstrip('.,:'),round(t+w[0]+w[1]+.14,2),l['who']]); g=[]
    t+=len(b)/SR+GAP.get(i,.22)
DUR=round(t,2); N=int(DUR*SR)
for a,b in zip(caps,caps[1:]):
    if b[0]-a[2]<.35: a[2]=b[0]
tr=np.zeros((2,N),np.float32)
for s,a,w in parts: k=int(s*SR); tr[w][k:k+len(a)]+=a
hop=SR//50
def env(v):
    e=np.array([np.sqrt((v[k:k+hop]**2).mean()) for k in range(0,N-hop,hop)]); return [round(float(x),2) for x in np.convolve(np.clip(e/np.percentile(e[e>.01],90),0,1),[.25,.5,.25],'same')]
json.dump({'S':S,'DUR':DUR,'W':WW,'E':E},open('audio/times.json','w'))
open('src/timeline.js','w').write('export const DURATION=%s;\nexport const S=%s;\nexport const E=%s;\nexport const W=%s;\nexport const CAPTIONS=%s;\nexport const ENV=%s;\nexport const ENVN=%s;\n'%(DUR,S,E,WW,json.dumps(caps,ensure_ascii=False),env(tr[0]),env(tr[1])))
v=tr.sum(0); np.save('audio/vo.npy',v*.8/np.abs(v).max()); print(DUR,S,E); print(' | '.join(c[1] for c in caps))
