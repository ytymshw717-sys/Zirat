import numpy as np,cv2,math,random
R=random.Random(5)
def glow(im,L,col,g=1.0):
    b=sum(cv2.GaussianBlur(L,(0,0),s)*w for s,w in((3,.8),(14,.9),(40,.9)))[...,None]*np.array(col)*g; return np.clip(im+b*255+L[...,None]*255,0,255)
m=cv2.imread('art/moon_3.png')[0:1052,80:688]; m=cv2.resize(m,(768,1344)).astype(np.float32)
L=np.zeros((1344,768),np.float32)
for (x0,y0,x1,y1) in((-60,60,860,1180),(840,20,-80,1220),(-60,820,840,360),(380,-60,560,1400)):
    n=int(math.hypot(x1-x0,y1-y0)/46); a=math.degrees(math.atan2(y1-y0,x1-x0))
    for i in range(n+1):
        x=x0+(x1-x0)*i/n; y=y0+(y1-y0)*i/n+30*math.sin(i/n*math.pi)
        cv2.ellipse(L,(int(x),int(y)),(32,15 if i%2 else 5),a,0,360,1,7,cv2.LINE_AA)
cv2.imwrite('refs/p_chains.png',glow(m*.75,L,(1,.65,.25)))
f=cv2.imread('art/face_3.png')[0:1052,80:688]; f=cv2.resize(f,(768,1344)).astype(np.float32)
h=f.copy(); a=np.float32([[1,0,26],[0,1,-34]]); s=cv2.warpAffine(f,a,(768,1344),borderMode=cv2.BORDER_REFLECT); yy,xx=np.mgrid[0:1344,0:768]; up=(yy<1050-xx*1.05); h[up]=s[up]
L=np.zeros((1344,768),np.float32); cv2.line(L,(-20,1071),(800,210),1,20,cv2.LINE_AA)
for _ in range(60):
    t=R.random(); x=t*768; y=1050-x*1.05; q=R.uniform(-1,1); cv2.line(L,(int(x),int(y)),(int(x+q*150+R.uniform(-60,60)),int(y+q*170+R.uniform(-60,60))),.8,R.choice([1,2,3]),cv2.LINE_AA)
cv2.imwrite('refs/p_cut.png',glow(h*.8,L,(1,.7,.3),1.3))
