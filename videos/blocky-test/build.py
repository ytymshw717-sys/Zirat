import re,json,sys
import numpy as np, soundfile as sf
P=sys.argv[1]; D=json.load(open(P+'/voice/dur.json')); st={'a':.1,'b':2.25}; W=[]
wt={'everyone':3.2,'and':.8,'city':1.7,'the':.6,'in':.7,'i':.8}
SR=24000; buf=np.zeros(int(4.7*SR)); rng=np.random.default_rng(1)
for l in json.load(open(P+'/lines.json')):
    x,_=sf.read(f"{P}/voice/{l['id']}.wav"); ws=l['text'].split(); w=[wt.get(re.sub(r'\W','',q).lower(),1.4)+(.5 if q.endswith(',') else 0) for q in ws]
    c=0
    for q,k in zip(ws,w): W.append([round(st[l['id']]+D[l['id']]*c/sum(w),3),q.strip('.,')]); c+=k
    i=int(st[l['id']]*SR); buf[i:i+len(x)]+=x*.9
n=int(.32*SR); u=np.linspace(0,1,n); wh=np.convolve(rng.standard_normal(n),np.ones(9)/9,'same')*np.sin(np.pi*u)**2
i=int(2.0*SR); buf[i:i+n]+=wh*.35
sf.write(P+'/mix.wav',buf/np.abs(buf).max()*.9,SR)
s=open(P+'/index.html').read()
s=re.sub(r'const words=.*?;\n','const words='+json.dumps(W)+';\n',s); s=s.replace('direction:rtl;','direction:ltr;').replace("'כולם')","'A')").replace('window.DUR=4;','window.DUR=4.7;').replace('A=t<2;','A=t<2.15;').replace('u=t-2,','u=t-2.15,')
open(P+'/index.html','w').write(s); print(W)
