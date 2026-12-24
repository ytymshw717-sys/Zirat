# bloom, grain, vignette on rendered frames -> mp4.  post.py framesdir out.mp4 fps
import cv2,numpy as np,sys,glob,subprocess
F=sorted(glob.glob(sys.argv[1]+'/*.jpg')); h,w=cv2.imread(F[0]).shape[:2]; fps=sys.argv[3]
p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {w}x{h} -r {fps} -i - -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -movflags +faststart {sys.argv[2]}'.split(),stdin=subprocess.PIPE)
yy,xx=np.mgrid[0:h,0:w]; vg=(1-.30*np.clip(np.hypot((xx/w-.5)*1.15,yy/h-.5)*1.55-.35,0,1)**1.4)[...,None].astype(np.float32); rng=np.random.default_rng(3); G=[cv2.GaussianBlur(rng.normal(0,1,(h,w,1)).astype(np.float32),(0,0),.8)[...,None]*4.2 for _ in range(6)]
for i,f in enumerate(F):
    a=cv2.imread(f).astype(np.float32); s=cv2.resize(a,(w//4,h//4),interpolation=cv2.INTER_AREA); m=np.clip((s.max(2,keepdims=True)-165)/70,0,1); b=s*m; b=cv2.GaussianBlur(b,(0,0),6*w/1080)*.40+cv2.GaussianBlur(b,(0,0),22*w/1080)*.38
    b=cv2.resize(b,(w,h))*np.float32([1.12,.95,.72]); a=255-(255-a)*(255-np.clip(b,0,255))/255; a=a*vg; a=128+(a-128)*1.05; a+=G[(i//3)%6]*(1-a.mean(2,keepdims=True)/330)
    p.stdin.write(np.clip(a,0,255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
