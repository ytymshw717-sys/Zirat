import asyncio,json,os,sys,re,script,edge_tts
lg=sys.argv[1];L=script.S[lg];d=f"voice_{lg}";os.makedirs(d,exist_ok=True);px=os.environ.get("HTTPS_PROXY")
async def one(i,t,v,r,p):
    for k in range(4):
        try:
            c=edge_tts.Communicate(t,v,rate=r,pitch=p,boundary="WordBoundary",proxy=px);a=b"";w=[]
            async for m in c.stream():
                if m["type"]=="audio":a+=m["data"]
                elif m["type"]=="WordBoundary":w.append([m["offset"]/1e7,m["duration"]/1e7,m["text"]])
            open(f"{d}/{i}.mp3","wb").write(a);return i,w
        except Exception as e:err=e;await asyncio.sleep(3)
    raise err
async def voices():return dict(await asyncio.gather(*[one(*l) for l in L]))
if not os.path.exists(d+"/w.json") or "-v" in sys.argv: json.dump(asyncio.run(voices()),open(d+"/w.json","w"),ensure_ascii=False)
V=json.load(open(d+"/w.json"));C={l[0]:l[1] for l in L};n=lambda s:re.sub(r"[^\wא-ת]","",s).lower()
t=0;shots=[];ph=[];lines=[];W={};E={}
for k,ls,a,b in script.SH:
    t0=t;t+=a
    for i in ls:
        w=V[i];dur=w[-1][0]+w[-1][1];cap=C[i].split();st=[x[0] for x in w]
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
        t+=dur+(.45 if i!=ls[-1] else 0)
    t+=b;shots.append(dict(k=k,t0=round(t0,3),t1=round(t,3)))
q={k:W[i][j] for k,(i,j) in script.Q[lg].items()}
D=dict(lang=lg,END=round(t,2),shots=shots,ph=ph,lines=lines,W=W,q=q);s=json.dumps(D,ensure_ascii=False);open(f"tl_{lg}.json","w").write(s);open(f"tl_{lg}.js","w").write("export default "+s)
print(lg,D["END"]," ".join(f"{s['k']}:{s['t0']:.1f}" for s in shots),q)
