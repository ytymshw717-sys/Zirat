import json,script,subprocess
W=json.load(open("voice/words.json")); C={i:(c or t) for i,t,c,_,_ in script.L}
S=[("hook",["hk1"],.1,.35),("in7",["hk2"],.15,.5),("title",[],2.2,0),("sky",["a1"],.3,.5),("stay",["mm1"],.2,.4),("run7",["b1"],.2,.9),("push7",["c1"],.5,.7),("smile7",["kb1"],.3,.8),("rem7",["d1"],.3,.9),("scream7",["mm2"],.15,.4),("froze7",["e1"],.4,.4),("nob7",["w1"],.4,.8),("jump7",["f1"],.2,.7),("smoke7",["g1"],.4,1.4),("hug7",["mm3"],.5,1.0),("draw7",["h1"],.3,1.2),("clock7",["i1"],.3,1.2),("fam7",["j1"],.4,.7),("exc7",["k1"],.5,.7),("eyes7",["l1"],.6,1.3),("pap7",["w2"],2.0,3.2),("outro",["z1","z2"],.25,1.0)]
import re
def align(cap,w):
    st=[];k=0;num={"30":"thirty","2028":"twenty","1998":"nineteen","2":"two","2058":"twenty","60":"sixty","5":"five"}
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
