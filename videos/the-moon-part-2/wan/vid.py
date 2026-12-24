import torch,sys,time,json,os,gc
import numpy as np
from PIL import Image
from diffusers import WanTransformer3DModel,AutoencoderKLWan
torch.set_num_threads(4); torch.set_grad_enabled(False); dt=torch.bfloat16
# jobs: {n,img,emb,frames(4k+1),w,h,s}
jobs=json.load(open(sys.argv[1])); out=sys.argv[2]; os.makedirs(out,exist_ok=True)
E=torch.load(os.environ.get('EMB','emb.pt')); jobs=[j for j in jobs if not os.path.exists(f"{out}/{j['n']}.lat.pt")]
def norm(vae):
    m=torch.tensor(vae.config.latents_mean).view(1,-1,1,1,1); s=torch.tensor(vae.config.latents_std).view(1,-1,1,1,1); return m,s
vae=AutoencoderKLWan.from_pretrained('m/vae',torch_dtype=dt); m,s=norm(vae)
cond={}
for j in jobs:
    im=Image.open(j['img']).convert('RGB'); im=im.crop(j['crop']) if 'crop' in j else im; W,H=j.get('w',480),j.get('h',832)
    r=max(W/im.width,H/im.height); im=im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS); x=(im.width-W)//2; y=(im.height-H)//2; im=im.crop((x,y,x+W,y+H))
    t=torch.from_numpy(np.array(im)).float().permute(2,0,1)[None,:,None]/127.5-1
    cond[j['n']]=((vae.encode(t.to(dt)).latent_dist.mode().float()-m)/s)
del vae; gc.collect(); print('encoded',flush=True)
tr=WanTransformer3DModel.from_single_file('m/Wan22-Turbo/Wan2_2-TI2V-5B-Turbo_fp16.safetensors',config='m/transformer',torch_dtype=dt).eval(); print('model',flush=True)
SIG=[1.,.9375,.8333,.625]
for j in jobs:
    t0=time.time(); c=cond[j['n']]; T=(j.get('frames',61)-1)//4+1; g=torch.Generator().manual_seed(j.get('s',1))
    shp=(1,c.shape[1],T,c.shape[3],c.shape[4]); x=torch.randn(shp,generator=g); mask=torch.ones(1,1,T,c.shape[3],c.shape[4]); mask[:,:,0]=0
    x=c*(1-mask)+x*mask; e=E[j['emb']][None].to(dt)
    for i,sg in enumerate(SIG):
        ts=(mask[0,0][:,::2,::2]*sg*1000).flatten()[None]
        v=tr(hidden_states=x.to(dt),timestep=ts.to(dt) if 0 else ts,encoder_hidden_states=e,return_dict=False)[0].float()
        x0=x-sg*v; x0=c*(1-mask)+x0*mask
        if i<3: n=SIG[i+1]; x=(1-n)*x0+n*torch.randn(shp,generator=g); x=c*(1-mask)+x*mask
        print(j['n'],i,round(time.time()-t0),flush=True)
    torch.save(x0,f"{out}/{j['n']}.lat.pt")
print('LATENTS',flush=True)
