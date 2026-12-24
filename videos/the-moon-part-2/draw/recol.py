import cv2,numpy as np,math,random
def lut(L,st):
    x=np.linspace(0,1,len(st)); return np.stack([np.interp(L,x,[s[c] for s in st]) for c in range(3)],-1)
NI=[(14,6,3),(62,30,14),(135,78,38),(215,160,110),(255,240,225)]; GO=[(14,6,3),(66,34,18),(130,92,60),(150,200,235),(205,240,255)]
def rec(src,dst,pal,keep=0,crop=None,gam=1.0):
    im=cv2.imread(src); 
    if crop: x0,y0,x1,y1=crop; im=im[y0:y1,x0:x1]
    im=cv2.resize(im,(768,1344),interpolation=cv2.INTER_LANCZOS4).astype(np.float32); L=(im@np.float32([.2,.5,.3]))/255; L=np.clip((L-np.percentile(L,1))/(np.percentile(L,99.3)-np.percentile(L,1)),0,1)**gam; o=lut(L,pal)
    if keep:
        r=np.clip((im[...,2]-im[...,0]*1.25-keep)/60,0,1); r=cv2.GaussianBlur(r,(0,0),2)[...,None]; o=o*(1-r)+np.stack([L*70,L*50,90+L*175],-1)*r
    cv2.imwrite(dst,np.clip(o,0,255))
rec('art/bound_3.png','refs/q_bound.png',NI,60); rec('art/claw_17.png','refs/q_claw.png',NI,185); rec('art/claw2_13.png','refs/q_claw2.png',NI,200)
rec('art/snap_3.png','refs/q_snap.png',NI); rec('art/shatter_3.png','refs/q_shatter.png',GO); rec('art/crowd_3.png','refs/q_crowd.png',GO); rec('art/crack_8.png','refs/q_crack.png',GO); rec('art/blade_3.png','refs/q_blade.png',NI); rec('art/face_3.png','refs/q_face.png',NI,150,(80,0,688,1052)); rec('art3/red_3.png','refs/q_red.png',NI,40)
R=random.Random(5); f=cv2.imread('refs/q_red.png').astype(np.float32); s=cv2.warpAffine(f,np.float32([[1,0,34],[0,1,-40]]),(768,1344),borderMode=cv2.BORDER_REFLECT); yy,xx=np.mgrid[0:1344,0:768]; yl=930-xx*1.0; f[yy<yl]=s[yy<yl]
L=np.zeros((1344,768),np.float32); cv2.line(L,(-20,950),(800,130),1,16,cv2.LINE_AA)
for _ in range(45): x=R.random()*768; cv2.line(L,(int(x),int(930-x)),(int(x+R.uniform(-170,170)),int(930-x+R.uniform(-170,170))),.8,R.choice([1,2,3]),cv2.LINE_AA)
b=sum(cv2.GaussianBlur(L,(0,0),q)*w for q,w in((3,.8),(14,.9),(40,.9)))[...,None]*np.array((1,.8,.5)); cv2.imwrite('refs/q_cut.png',np.clip(f*.85+b*330+L[...,None]*255,0,255))
def redspot(f,x,y,r,a=1.0,hole=0):
    im=cv2.imread(f).astype(np.float32); yy,xx=np.mgrid[0:1344,0:768]; d=np.hypot(xx-x,yy-y)/r; m=(np.clip(1.15-d,0,.25)*4*a)[...,None]; L=(im@np.float32([.2,.5,.3]))/255; red=np.stack([L*60,L*40,60+L*215],-1); g=np.exp(-(d/1.3)**2)[...,None]*np.array((10,5,90))*a; cv2.imwrite(f,np.clip(im*(1-m)+red*m+g,0,255))
rec('art/face_3.png','refs/q_face.png',NI,0,(80,0,688,1052)); redspot('refs/q_face.png',384,667,335); redspot('refs/q_claw.png',556,212,52)
