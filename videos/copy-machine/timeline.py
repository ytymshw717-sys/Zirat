import json,re,script
D=json.load(open("voice/dur.json")); END=180.0
IG={"cookie":.45,"lean":.35,"ding":.75,"moo":.5,"press":.55,"pops":.5,"bed":.4,"mom":.5,"line":.45,"dog":.45,"almost":.6,"home":.5,"lazy":.4,"hate":.4,"nod":.6,"quiet":.55,"meet":.3}
MIN={"h1":0}
core=lambda s:.15+sum(D[f"{s[0]}{i}"] for i in range(len(s[1])))+IG.get(s[0],.25)*(len(s[1])-1)
tot=sum(core(s) for s in script.S); u=(END-tot)/sum(s[2] for s in script.S); print("speech+gaps",round(tot,1),"pad unit",round(u,3))
def wt(q):
    q=re.sub(r"[^a-z]","",q.lower()); return .45+max(1,len(re.findall(r"[aeiouy]+",re.sub(r"e$","",q) or q)))*.8+len(q)*.09
t=0;TL=[];W=[];L=[]
for k,ls,w,day,a,b in script.S:
    e=t+core((k,ls))+u*w; x=t+.15; ln=[]
    for i,s in enumerate(ls):
        d=D[f"{k}{i}"]; ln.append(round(x-t,3)); L.append([f"{k}{i}",round(x,3)]); ws=s.split(); v=[wt(q)+(.6 if q[-1] in ",?." and n<len(ws)-1 else 0) for n,q in enumerate(ws)]; c=0
        for q,g in zip(ws,v): W.append([round(x+d*c/sum(v),3),q.strip(",."),round(x+d+.3,3)]); c+=g
        x+=d+IG.get(k,.25)
    TL.append(dict(k=k,t0=round(t,3),t1=round(e,3),ln=ln,day=day,a=a,b=b)); t=e
json.dump(dict(END=END,shots=TL,words=W,lines=L),open("tl.json","w")); open("tl.js","w").write("export default "+open("tl.json").read())
print(" ".join(f"{s['k']}:{s['t0']:.1f}+{s['t1']-s['t0']:.1f}" for s in TL))
