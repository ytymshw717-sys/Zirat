# 24fps -> 60fps : motion from RIFE on the small clip, applied to the sharp 1080x1920 clip.  python interp.py name...
import sys,types,torch,numpy as np,cv2,subprocess,os,time
sys.path.insert(0,'../rife'); import interpolation_model as R
R.dtype=torch.float32; from safetensors.torch import load_file
torch.set_grad_enabled(False); T=int(os.environ.get('T','1')); torch.set_num_threads(T); cv2.setNumThreads(T)
n=R.IFNet(); n.load_state_dict(load_file('../rife/flownet.safetensors')); n.eval()
def flow(a,b):
    x=torch.cat([torch.from_numpy(v[...,::-1].copy()).permute(2,0,1)[None].float()/255 for v in(a,b)],1); h,w=x.shape[2:]; p=(0,-w%32,0,-h%32); x=torch.nn.functional.pad(x,p,mode='replicate')
    i0,i1=x[:,:3],x[:,3:]; w0,w1=i0,i1; f=x[:,:4]*0; m=x[:,:1]*0
    for blk,s in((n.block0,4),(n.block1,2),(n.block2,1)):
        f0,m0=blk(torch.cat((w0,w1,m),1),f,scale=s); f1,m1=blk(torch.cat((w1,w0,-m),1),torch.cat((f[:,2:4],f[:,:2]),1),scale=s)
        f=f+(f0+torch.cat((f1[:,2:4],f1[:,:2]),1))/2; m=m+(m0-m1)/2; w0=R.warp(i0,f[:,:2]); w1=R.warp(i1,f[:,2:4])
    return f[0,:,:h,:w].permute(1,2,0).numpy(),torch.sigmoid(m)[0,0,:h,:w].numpy()
def rd(f):
    c=cv2.VideoCapture(f)
    while 1:
        o,x=c.read()
        if not o: return
        yield x
W,H=1080,1920; gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
def mid(A,B,f,m,t):
    k=np.array([W/f.shape[1],H/f.shape[0]]*2,np.float32); F=cv2.resize(f,(W,H))*k; M=cv2.resize(m,(W,H)); q0=2*t; q1=2*(1-t)
    a=cv2.remap(A,gx+F[...,0]*q0,gy+F[...,1]*q0,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); b=cv2.remap(B,gx+F[...,2]*q1,gy+F[...,3]*q1,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    w=M*(1-t); w=(w/(w+(1-M)*t+1e-4))[...,None]; return np.clip(a*w+b*(1-w),0,255).astype(np.uint8)
for nm in sys.argv[1:]:
    o=f'hi/{nm}.mp4'
    if os.path.exists(o): continue
    t0=time.time(); lo=list(rd(f'../wan/clips3/{nm}.mp4')); N=len(lo); up=rd(f'up/{nm}.mp4'); A=next(up); B=next(up); i=0; f=None; K=int((N-1)*60/24)+1
    P=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','veryfast','-crf','11','-pix_fmt','yuv420p',f'hi/tmp_{nm}.mp4'],stdin=subprocess.PIPE)
    for j in range(K):
        s=j*24/60; a=min(int(s+1e-6),N-2); t=s-a
        while i<a: A=B; B=next(up); i+=1; f=None
        if t<.02: x=A
        elif t>.98: x=B
        else:
            if f is None: f=flow(lo[a],lo[a+1]); d=np.abs(cv2.resize(lo[a],(54,96)).astype(float)-cv2.resize(lo[a+1],(54,96))).mean()
            x=mid(A,B,*f,t)
        P.stdin.write(x.tobytes())
    P.stdin.close(); P.wait(); os.replace(f'hi/tmp_{nm}.mp4',o); print(o,N,'->',K,round(time.time()-t0),flush=True)
