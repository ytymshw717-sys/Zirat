import json,os,sys,re,difflib,script,numpy as np,soundfile as sf
lg=sys.argv[1];L=script.S[lg];d=f"voice_{lg}";os.makedirs(d,exist_ok=True)
n=lambda s:re.sub(r"[^\wא-ת]","",s).lower().replace("שיער","שער").replace("משאלה","משלה").replace("אותם","אותן")
def cut(f,ids,C):
    # one take of the narrator (takes/<f>.wav + word times <f>.json) -> one file per line, cut in the quiet between sentences
    x,r=sf.read(f"takes/{f}.wav",dtype="float32");x=x if x.ndim==1 else x.mean(1);SR=r;H=json.load(open(f"takes/{f}.json"))
    T=[(i,c) for i in ids for c in C[i].split()];m=difflib.SequenceMatcher(None,[n(c) for _,c in T],[n(h[2]) for h in H],autojunk=False)
    P=[None]*len(T);
    for a,b,k in m.get_matching_blocks():
        for q in range(k):P[a+q]=(H[b+q][0],H[b+q][1])
    for o,a,b,c,e in m.get_opcodes():
        if o=="replace":   # spelled another way (400, a missing letter): share the time out
            t0,t1=H[c][0],H[e-1][1];k=(t1-t0)/(b-a);[P.__setitem__(a+q,(t0+q*k,t0+q*k+k)) for q in range(b-a)];print("spelling",[t[1] for t in T[a:b]],[h[2] for h in H[c:e]])
        elif o!="equal":print("CHECK",o,T[a:b],H[c:e])
    assert all(P),[t for t,p in zip(T,P) if not p]
    N=int(.02*SR);e=np.convolve(x**2,np.ones(N)/N,"same");th=.0004*np.percentile(e,95);out={}
    for i in ids:
        u=[(p,c) for (k,c),p in zip(T,P) if k==i];z=[k for k,(q,_) in enumerate(T) if q==i];a,b=z[0],z[-1]
        lo=int(H_prev(H,u[0][0][0])*SR);s0=int((u[0][0][0]+.6*(u[0][0][1]-u[0][0][0]))*SR);s=lo+int(np.argmin(e[lo:s0])) if s0>lo else lo
        e0=int(u[-1][0][1]*SR-.12*SR);hi=min(len(x),int(H_next(H,u[-1][0][1],len(x)/SR)*SR));q=e0+int(np.argmin(e[e0:hi]))
        y=x[s:q];on=np.flatnonzero(e[s:q]>th);b0=max(0,on[0]-int(.04*SR));b1=min(len(y),on[-1]+int(.06*SR));y=y[b0:b1].copy();k=int(.008*SR);y[:k]*=np.linspace(0,1,k);k=int(.04*SR);y[-k:]*=np.linspace(1,0,k)
        t0=(s+b0)/SR;sf.write(f"{d}/{i}.wav",y,SR);out[i]=dict(d=len(y)/SR-.05,w=[[max(.03,p[0]-t0),p[1]-p[0],c] for p,c in u])
    return out
def H_prev(H,t):
    q=[h[0]+.6*(h[1]-h[0]) for h in H if h[0]<t-.01];return q[-1] if q else 0
def H_next(H,t,T):
    q=[h[0]+.55*(h[1]-h[0]) for h in H if h[0]>=t-.01];return q[0] if q else T
if "-v" in sys.argv or not os.path.exists(d+"/w.json"):
    V={}
    for f,ids in script.TAKES[lg]:V.update(cut(f,ids or [l[0] for l in L if l[0] not in script.APART[lg]],{l[0]:l[1] for l in L}))
    json.dump(V,open(d+"/w.json","w"),ensure_ascii=False)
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
