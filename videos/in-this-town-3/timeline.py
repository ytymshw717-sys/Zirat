import json,script,subprocess
W=json.load(open("voice/words.json")); C={i:(c or t) for i,t,c,_,_ in script.L}
S=[("title",[],3.2,0),("door",["a1"],.5,.5),("hat",["a2"],.2,1.1),("child",["b1"],.2,.6),("whisper",["w1"],.3,.7),("dial",["c1"],.2,1.1),("travel",["d1"],.4,.9),("meadow",["e1"],.6,.4),("porch",["e2"],.3,.6),("him",["f1"],.3,1.1),("kids",["kid"],.7,1.5),("kite",["h1"],.2,.8),("stars",["h2"],.2,.8),("laugh",["h3"],.15,1.0),("watch",["i1"],.3,.6),("give",["i2"],.3,1.3),("speak",["j1","gp"],.2,1.0),("turn",["k1"],.3,.4),("fade",["k2"],.3,1.2),("found",["l1"],.6,2.6),("outro",["z1","z2"],.35,1.3)]
import re
def align(cap,w):
    st=[];k=0;num={"30":"thirty","2028":"twenty","1998":"nineteen","2":"two","2058":"twenty","60":"sixty"}
    for c in cap:
        z=re.sub(r"[^a-z0-9]","",num.get(c,c).lower())
        while k<len(w) and re.sub(r"[^a-z0-9]","",num.get(w[k][2],w[k][2]).lower())[:3]!=z[:3]: k+=1
        st.append(w[min(k,len(w)-1)][0]); k+=1
    return st
t=0;T=[];Ph=[];L=[];WW={}
for k,ls,a,b in S:
    t0=t;t+=a;ln=[]
    for i in ls:
        w=W[i];dur=w[-1][0]+w[-1][1];ln.append(round(t-t0,3));L.append([i,round(t,3)])
        cap=C[i].split(); times=[x[0] for x in w]
        n=len(cap); st=times
        if len(st)!=n: st=align(cap,w)
        assert len(st)==n,(i,n,len(st),cap,[x[2] for x in w])
        ends=st[1:]+[dur]; WW[i]=[round(t+x,3) for x in st]
        # phrases of up to 3 words / 15 chars, breaking after punctuation
        cur=[]
        for q,(c,x,y) in enumerate(zip(cap,st,ends)):
            cur.append([c.strip(",.:").replace("_"," "),round(t+x,3),round(t+y,3)])
            if len(cur)==3 or c.endswith((",",".",":")) or q==n-1 or sum(len(z[0]) for z in cur)+len(cap[q+1])>15: Ph.append(cur);cur=[]
        t+=dur
        if i!=ls[-1]: t+=.3
    t+=b;T.append(dict(k=k,t0=round(t0,3),t1=round(t,3),ln=ln))
END=round(t,2);json.dump(dict(END=END,shots=T,ph=Ph,lines=L,W=WW),open("tl.json","w"),ensure_ascii=False);open("tl.js","w").write("export default "+open("tl.json").read())
print(END," ".join(f"{s['k']}:{s['t0']:.1f}+{s['t1']-s['t0']:.1f}" for s in T))
