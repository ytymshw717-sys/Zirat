import asyncio,json,os,sys,re,subprocess,script,edge_tts,numpy as np,soundfile as sf
lg=sys.argv[1];L=script.S[lg];d=f"voice_{lg}";os.makedirs(d,exist_ok=True);px=os.environ.get("HTTPS_PROXY");SR=24000
n=lambda s:re.sub(r"[^\wא-ת]","",s).lower()
async def take(v,ls):
    # every line of one speaker in one go, so the melody runs on from sentence to sentence; then cut at the pauses
    for k in range(4):
        try:
            c=edge_tts.Communicate(" ".join(l[1] for l in ls),v[0],rate=v[1],pitch=v[2],boundary="WordBoundary",proxy=px);a=b"";w=[]
            async for m in c.stream():
                if m["type"]=="audio":a+=m["data"]
                elif m["type"]=="WordBoundary":w.append([m["offset"]/1e7,m["duration"]/1e7,m["text"]])
            break
        except Exception as e:err=e;await asyncio.sleep(3)
    else:raise err
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","-","-f","f32le","-ac","1","-ar",str(SR),"-"],input=a,capture_output=True,check=True).stdout,np.float32)
    e=np.convolve(x**2,np.ones(480)/480,"same");o=[];q=0;g=[]
    for l in ls:
        k=q;got=""
        while len(got)<len(n(l[1])):got+=n(w[q][2]);q+=1
        assert got==n(l[1]),(l[1],got);g.append((l[0],w[k:q]))
    cuts=[0]
    for (i,u),(i2,u2) in zip(g,g[1:]):
        lo=int((u[-1][0]+u[-1][1]*.6)*SR);hi=int((u2[0][0]+.04)*SR);cuts.append(lo+int(np.argmin(e[lo:hi])))
    cuts.append(len(x));out={}
    for (i,u),p,r in zip(g,cuts,cuts[1:]):
        y=x[p:r];on=np.flatnonzero(e[p:r]>(.006*np.sqrt(e.max())/.25)**2);s=max(0,on[0]-int(.03*SR));f=min(len(y),on[-1]+int(.09*SR));y=y[s:f].copy();y[:240]*=np.linspace(0,1,240);y[-1200:]*=np.linspace(1,0,1200)
        sf.write(f"{d}/{i}.wav",y,SR);o0=(p+s)/SR;out[i]=dict(d=(on[-1]-s)/SR,w=[[max(0,a-o0),b,c] for a,b,c in u])
    return out
async def voices():
    V={};vs=list(dict.fromkeys(l[2] for l in L))
    for r in await asyncio.gather(*[take(v,[l for l in L if l[2]==v]) for v in vs]):V.update(r)
    return V
if not os.path.exists(d+"/w.json") or "-v" in sys.argv: json.dump(asyncio.run(voices()),open(d+"/w.json","w"),ensure_ascii=False)
V=json.load(open(d+"/w.json"));C={l[0]:l[1] for l in L}
t=0;shots=[];ph=[];lines=[];W={};E={}
for k,ls,a,b,mn in script.SH:
    t0=t;t+=a
    for i in ls:
        w=V[i]["w"];dur=V[i]["d"];cap=C[i].split();st=[x[0] for x in w]
        if len(st)!=len(cap):
            st=[];q=0
            for c in cap:
                while q<len(w)-1 and n(w[q][2])[:2]!=n(c)[:2]:q+=1
                st.append(w[q][0]);q=min(q+1,len(w)-1)
            print("align",i,cap,[x[2] for x in w],st)
        lines.append([i,round(t,3),round(dur,3)]);W[i]=[round(t+x,3) for x in st];en=st[1:]+[dur];cur=[]
        for q,(c,x,y) in enumerate(zip(cap,st,en)):
            cur.append([re.sub(r"[,.]+$","",c),round(t+x,3),round(t+y,3)])
            if len(cur)==4 or re.search(r"[,.?!]$",c) or q==len(cap)-1 or sum(len(z[0])+1 for z in cur)+len(cap[q+1])>15:ph.append(cur);cur=[]
        t+=dur+(.3 if i!=ls[-1] else 0)
    t=max(t+b,t0+mn);shots.append(dict(k=k,t0=round(t0,3),t1=round(t,3)))
q={k:W[i][j] for k,(i,j) in script.Q[lg].items()}
D=dict(lang=lg,END=round(t,2),shots=shots,ph=ph,lines=lines,W=W,q=q);s=json.dumps(D,ensure_ascii=False);open(f"tl_{lg}.json","w").write(s);open(f"tl_{lg}.js","w").write("export default "+s)
print(lg,D["END"]," ".join(f"{s['k']}:{s['t0']:.1f}" for s in shots),q)
