import json,script,subprocess
W=json.load(open("voice/words.json")); C={i:(c or t) for i,t,c,_,_ in script.L}
S=[("title",[],3.4,0),("road",["a1"],.7,.25),("sign",["a2"],.15,1.0),("street",["b1"],.35,.7),("photo",["b2"],.25,1.0),("album",["c1"],.2,.45),("board",["c2"],.2,.8),
("rule1",["r1"],.45,1.5),("rule2",["r2"],.45,1.3),("rule3",["r3"],.45,1.6),("dinner",["d1"],.25,.6),("bed",["d2"],.4,1.9),("hall",["e1"],.6,1.2),("peep",["e2"],.5,1.0),("older",["f1"],.3,.9),("lean",["f2"],.2,.7),("seven",["w1"],.4,1.0),("become",["w2"],.4,2.0),("end",[],4.2,0)]
import re
def align(cap,w):
    st=[];k=0;num={"11":"eleven","30":"thirty"}
    for c in cap:
        z=re.sub(r"[^a-z0-9]","",num.get(c,c).lower())
        while k<len(w) and re.sub(r"[^a-z0-9]","",num.get(w[k][2],w[k][2]).lower())[:3]!=z[:3]: k+=1
        st.append(w[min(k,len(w)-1)][0]); k+=1
    return st
t=0;T=[];Ph=[];L=[]
for k,ls,a,b in S:
    t0=t;t+=a;ln=[]
    for i in ls:
        w=W[i];dur=w[-1][0]+w[-1][1];ln.append(round(t-t0,3));L.append([i,round(t,3)])
        cap=C[i].replace("...","").replace(".","").split(); times=[x[0] for x in w]
        spec={"a1":[(0,),(1,)],"r1":None}
        n=len(cap); st=times
        if len(st)!=n: st=[times[0]]+times[-(n-1):] if i=="a1" else align(cap,w)
        assert len(st)==n,(i,n,len(st),cap,[x[2] for x in w])
        ends=st[1:]+[dur]
        # phrases of up to 3 words / 15 chars, breaking after punctuation
        cur=[]
        for q,(c,x,y) in enumerate(zip(cap,st,ends)):
            cur.append([c.strip(","),round(t+x,3),round(t+y,3)])
            if len(cur)==3 or c.endswith((",","...",":")) or q==n-1 or sum(len(z[0]) for z in cur)+len(cap[q+1])>15: Ph.append(cur);cur=[]
        t+=dur
        if i!=ls[-1]: t+=.3
    t+=b;T.append(dict(k=k,t0=round(t0,3),t1=round(t,3),ln=ln))
END=round(t,2);json.dump(dict(END=END,shots=T,ph=Ph,lines=L),open("tl.json","w"),ensure_ascii=False);open("tl.js","w").write("export default "+open("tl.json").read())
print(END," ".join(f"{s['k']}:{s['t0']:.1f}+{s['t1']-s['t0']:.1f}" for s in T))
