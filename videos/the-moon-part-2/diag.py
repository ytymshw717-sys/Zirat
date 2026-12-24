import cv2,json,numpy as np,colorsys
E=json.load(open('edit.json'));print('clip dur speed motion(px/frame,480w) hue sat val')
for s in E['shots']:
    c=cv2.VideoCapture(f"../wan/clips3/{s['clip']}.mp4"); F=[]
    while 1:
        o,f=c.read()
        if not o: break
        F.append(cv2.resize(f,(240,416)))
    d=s['t1']-s['t0']; n=len(F)-1-s.get('from',0); sp=min(s.get('speed',1),n/24/d); G=[cv2.cvtColor(f,6) for f in F]; m=[np.linalg.norm(cv2.calcOpticalFlowFarneback(G[i],G[i+4],None,.5,3,21,3,5,1.1,0),axis=2) for i in range(0,len(G)-4,8)]
    h=cv2.cvtColor(F[len(F)//2],cv2.COLOR_BGR2HSV).reshape(-1,3).astype(float); w=h[:,1]*h[:,2]; a=np.angle((w*np.exp(1j*h[:,0]*np.pi/90)).sum())*180/np.pi%360
    print(f"{s['clip']:8s}{d:5.1f}{sp:6.2f}{np.mean(m)/2:7.2f}{a:6.0f}{h[:,1].mean():6.0f}{h[:,2].mean():6.0f}")
