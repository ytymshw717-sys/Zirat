import torch,sys,time,glob,os,subprocess,torch.nn as nn,torch.nn.functional as Fn
from safetensors.torch import load_file
torch.set_grad_enabled(False); torch.set_num_threads(4)
c=lambda a,b,**k:nn.Conv2d(a,b,3,padding=1,**k)
class Clamp(nn.Module):
    def forward(s,x): return torch.tanh(x/3)*3
class Mem(nn.Module):
    def __init__(s,n): super().__init__(); s.conv=nn.Sequential(c(2*n,n),nn.ReLU(),c(n,n),nn.ReLU(),c(n,n)); s.skip=nn.Identity()
    def forward(s,x): p=torch.cat([torch.zeros_like(x[:1]),x[:-1]]); return torch.relu(s.conv(torch.cat([x,p],1))+x)
class TGrow(nn.Module):
    def __init__(s,n,k): super().__init__(); s.k=k; s.conv=nn.Conv2d(n,n*k,1,bias=False)
    def forward(s,x): N,C,H,W=x.shape; return s.conv(x).reshape(-1,C,H,W)
n=[256,128,64,64]
def build():
    L=[Clamp(),c(48,n[0]),nn.ReLU()]
    for i,k in enumerate((1,2,2)): L+=[Mem(n[i]),Mem(n[i]),Mem(n[i]),nn.Upsample(scale_factor=2),TGrow(n[i],k),c(n[i],n[i+1],bias=False)]
    return nn.Sequential(*L,nn.ReLU(),c(n[3],12))
def load(f):
    sd={k[8:]:v.float() for k,v in load_file(f).items() if k.startswith('decoder.')}; d=build(); print(d.load_state_dict(sd,strict=True)); return d.eval()
if __name__=='__main__':
    d=load(sys.argv[2])
    for f in sorted(glob.glob(sys.argv[1]+'/*.lat.pt')):
        o=f.replace('.lat.pt',(sys.argv[3] if len(sys.argv)>3 else '')+'.mp4')
        if os.path.exists(o): continue
        t=time.time(); z=torch.load(f)[0].permute(1,0,2,3).float(); v=Fn.pixel_shuffle(d(z),2)[3:].clamp(0,1); v=(v*255).round().byte().permute(0,2,3,1).contiguous().numpy()
        p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{v.shape[2]}x{v.shape[1]}','-r','24','-i','-','-crf','8','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE); p.communicate(v.tobytes()); print(o,v.shape,round(time.time()-t),flush=True)
