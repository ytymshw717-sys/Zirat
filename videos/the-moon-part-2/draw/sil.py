import cv2,numpy as np,math
f=cv2.imread('art4/face_3.png'); m=np.zeros(f.shape[:2],np.uint8); cv2.fillPoly(m,[np.array([(296,1156),(312,1156),(330,1195),(352,1195),(372,1165),(392,1165),(400,1270),(390,1344),(236,1344),(246,1250)])],255); f=cv2.inpaint(f,cv2.dilate(m,np.ones((9,9))),5,cv2.INPAINT_TELEA)
S=4; H,W=1344,768; cx=330; big=cv2.resize(f,(W*S,H*S),interpolation=cv2.INTER_CUBIC); p=lambda a:[np.int32([(x*S,y*S) for x,y in a])]
D=(20,8,6); RIM=(60,50,235)
def ribbon(a,w0,w1):
    a=np.array(a,float); t=np.linspace(0,1,60); q=np.stack([np.interp(t,np.linspace(0,1,len(a)),cv2.GaussianBlur(a[:,k:k+1],(1,1),0)[:,0]) for k in(0,1)],1); q=np.stack([np.convolve(np.pad(q[:,k],8,mode='edge'),np.ones(17)/17,'valid') for k in(0,1)],1); d=np.gradient(q,axis=0); n=np.stack([-d[:,1],d[:,0]],1)/np.linalg.norm(d,axis=1)[:,None]; w=(w0+(w1-w0)*t+5*np.sin(t*9))[:,None]; return list(q+n*w/2)+list((q-n*w/2)[::-1])
coat=[(cx-26,1196),(cx-52,1212),(cx-62,1250),(cx-70,1300),(cx-92,1352),(cx+84,1352),(cx+66,1300),(cx+58,1250),(cx+50,1212),(cx+26,1196)]
hair=[(cx-31,1190),(cx-42,1176),(cx-33,1172),(cx-44,1152),(cx-30,1152),(cx-34,1130),(cx-17,1137),(cx-10,1116),(cx+2,1131),(cx+17,1118),(cx+20,1135),(cx+37,1133),(cx+31,1150),(cx+45,1157),(cx+34,1169),(cx+41,1182),(cx+28,1194),(cx,1200)]
def draw(im,pts,c): cv2.fillPoly(im,p(pts),c,cv2.LINE_AA)
edge=big.copy(); 
for q in(coat,hair): cv2.polylines(edge,p(q),True,RIM,4*S,cv2.LINE_AA)
big=cv2.addWeighted(big,.25,cv2.addWeighted(edge,.8,cv2.GaussianBlur(edge,(0,0),S*4),.2,0),.75,0)
draw(big,coat,D); draw(big,hair,D)
r1=ribbon([(cx-14,1200),(cx+60,1190),(cx+130,1215),(cx+200,1172),(cx+290,1190),(cx+370,1140)],24,34); r2=ribbon([(cx-10,1212),(cx+70,1225),(cx+130,1262),(cx+210,1240),(cx+290,1275)],20,26)
for r,c in((r2,(190,160,150)),(r1,(240,226,220))): draw(big,r,c); cv2.polylines(big,p(r),True,D,S*2,cv2.LINE_AA)
draw(big,[(cx-34,1190),(cx+34,1190),(cx+40,1212),(cx-40,1212)],(235,220,212)); cv2.polylines(big,p([(cx-34,1190),(cx+34,1190),(cx+40,1212),(cx-40,1212)]),True,D,S*2,cv2.LINE_AA)
cv2.imwrite('art4/facec_3.png',cv2.resize(big,(W,H),interpolation=cv2.INTER_AREA))
