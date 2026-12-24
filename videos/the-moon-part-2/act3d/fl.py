import cv2,numpy as np,sys
c=cv2.VideoCapture(sys.argv[1]);L=[]
while 1:
    o,f=c.read()
    if not o:break
    L.append(cv2.resize(f,(27,48),interpolation=cv2.INTER_AREA).mean(2)/255)
L=np.array(L)**2.2
# local test: per cell count opposing swings >=10%, then ask whether a quarter of the picture swings together
def ev(m):
    e=[];ref=m[0];d=0
    for i,v in enumerate(m):
        if d>=0 and v<ref-.10:e.append(i);d=-1;ref=v
        elif d<=0 and v>ref+.10:e.append(i);d=1;ref=v
        elif (d>0 and v>ref)or(d<0 and v<ref):ref=v
    return e
m=ev(L.mean((1,2))); w=[(sum(1 for y in m if x<=y<x+60),round(x/60,2)) for x in m]; print(sys.argv[1],'global top',sorted(w)[-4:],[round(x/60,2) for x in m])
