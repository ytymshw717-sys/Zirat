# anime upscaler (realesr-animevideov3, compact net) : clip.mp4 -> 1080x1920
import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,subprocess,sys,time,os
torch.set_grad_enabled(False); torch.set_num_threads(int(os.environ.get('T','4')))
class Net(nn.Module):
    def __init__(s,nf=64,n=16,up=4):
        super().__init__(); L=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(n): L+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        L+=[nn.Conv2d(nf,3*up*up,3,1,1)]; s.body=nn.ModuleList(L); s.up=up
    def forward(s,x):
        o=x
        for m in s.body: o=m(o)
        return F.pixel_shuffle(o,s.up)+F.interpolate(x,scale_factor=s.up,mode='nearest')
net=Net(); sd=torch.load('../wan/m/anime_up.pth',map_location='cpu',weights_only=True); net.load_state_dict(sd.get('params',sd.get('params_ema',sd))); net=net.to(torch.bfloat16).eval().to(memory_format=torch.channels_last)
for a in sys.argv[1:]:
    o='up/'+os.path.basename(a)
    if os.path.exists(o): continue
    W,H=map(int,subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',a],text=True).strip().split(','))
    raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',a,'-f','rawvideo','-pix_fmt','rgb24','-']); v=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3); t=time.time()
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','24','-i','-','-crf','9','-preset','fast','-pix_fmt','yuv420p','up/tmp_'+os.path.basename(a)],stdin=subprocess.PIPE)
    for f in v:
        x=torch.from_numpy(f.copy()).permute(2,0,1)[None].float()/255; y=net(x.to(torch.bfloat16).to(memory_format=torch.channels_last)).float()
        s=max(1080/y.shape[3],1920/y.shape[2]); y=F.interpolate(y,size=(round(y.shape[2]*s),round(y.shape[3]*s)),mode='area' if s<1 else 'bicubic'); a0=(y.shape[2]-1920)//2; b0=(y.shape[3]-1080)//2; y=y[:,:,a0:a0+1920,b0:b0+1080].clamp(0,1)
        p.stdin.write((y[0]*255).round().byte().permute(1,2,0).contiguous().numpy().tobytes())
    p.stdin.close(); p.wait(); os.replace('up/tmp_'+os.path.basename(a),o); print(o,len(v),round(time.time()-t),flush=True)
