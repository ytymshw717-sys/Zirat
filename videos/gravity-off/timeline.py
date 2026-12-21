import json,re,script
D=json.load(open("voice/dur.json")); OFF_LEN=45; END=60.0; IG=.22
sh=[(s,[(f"{s}{i}",x,D[f"{s}{i}"]) for i,x in enumerate(l)]) for s,l in script.S]
ig={"dog":.3,"cow":.42,"fall":.32,"toilet":.75,"cereal":.3,"worry":.45,"end":.35,"dunk":.3}
core=lambda k:sum(d for _,_,d in dict(sh)[k])+ig.get(k,IG)*(len(dict(sh)[k])-1)
w={"feet":1,"cereal":1.2,"dog":1,"cars":1.1,"pool":1.2,"toilet":1.2,"dunk":1.3,"roof":1.3,"cow":1.5,"space":1.3,"worry":0,"fall":.8,"splash":1.3,"fine":1.1,"end":1.3}
OFF=.15+core("street")+.15; BACK=OFF+OFF_LEN; TL=[]; W=[]; L=[]
def wt(q):
    q=re.sub(r"[^a-z]","",q.lower()); return .45+max(1,len(re.findall(r"[aeiouy]+",re.sub(r"e$","",q) or q)))*.8+len(q)*.09
def put(k,t0,t1,lead):
    t=t0+lead; ln=[]
    for i,x,d in dict(sh)[k]:
        ln.append(round(t-t0,3)); L.append([i,round(t,3)]); ws=x.split(); v=[wt(q)+(.6 if q[-1] in ",?." and q is not ws[-1] else 0) for q in ws]; c=0
        for q,a in zip(ws,v): W.append([round(t+d*c/sum(v),3),q.strip(",."),round(t+d+.35,3)]); c+=a
        t+=d+ig.get(k,IG)
    TL.append(dict(k=k,t0=round(t0,3),t1=round(t1,3),ln=ln))
ks=[s for s,_ in sh]
put("street",0,OFF+.95,.15)
t=OFF+.95; A=ks[1:12]; TW=2.9  # worry: silence for 3-2-1
free=BACK-t-sum(core(k) for k in A)-TW; u=free/sum(w[k] for k in A); print("pad/shot",round(u,2))
for k in A:
    p=u*w[k]; e=t+core(k)+p
    if k=="worry": e=BACK+.45; p=.4
    put(k,t,e,.2 if k!="worry" else .15); t=e
B=ks[12:]; free=END-t-sum(core(k) for k in B); u=free/sum(w[k] for k in B); print("pad tail",round(u,2))
for k in B: e=t+core(k)+u*w[k]; put(k,t,e,.15 if k!="splash" else .12); t=e
json.dump(dict(OFF=round(OFF,3),BACK=round(BACK,3),END=END,shots=TL,words=W,lines=L),open("tl.json","w"))
open("tl.js","w").write("export default "+open("tl.json").read())
for s in TL: print(s["k"],s["t0"],round(s["t1"]-s["t0"],2),s["ln"])
