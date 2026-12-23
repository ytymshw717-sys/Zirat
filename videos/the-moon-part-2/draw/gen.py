import torch,sys,time,json,os
from diffusers import StableDiffusionXLPipeline,StableDiffusionXLImg2ImgPipeline,EulerDiscreteScheduler,EulerAncestralDiscreteScheduler,DPMSolverMultistepScheduler,AutoencoderKL
torch.set_num_threads(4)
# jobs: json list of {n,p,w,h,s,(steps,cfg,neg)}  mode: lightning | full
jobs=json.load(open(sys.argv[1])); mode=sys.argv[2]; out=sys.argv[3]; os.makedirs(out,exist_ok=True)
dt=torch.bfloat16
vae=AutoencoderKL.from_pretrained('vae',torch_dtype=dt)
p=StableDiffusionXLPipeline.from_pretrained('anim',vae=vae,torch_dtype=dt,use_safetensors=True,add_watermarker=False)
if mode=='lightning':
    p.load_lora_weights('lora',weight_name='sdxl_lightning_8step_lora.safetensors'); p.fuse_lora(); p.unload_lora_weights()
    p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing')
elif mode=='dpm': p.scheduler=DPMSolverMultistepScheduler.from_config(p.scheduler.config,use_karras_sigmas=True,algorithm_type='dpmsolver++')
else: p.scheduler=EulerAncestralDiscreteScheduler.from_config(p.scheduler.config)
p.unet.to(memory_format=torch.channels_last); p.set_progress_bar_config(disable=True); p.vae.enable_slicing()
NEG='lowres, bad anatomy, bad hands, text, error, missing finger, extra digits, fewer digits, cropped, worst quality, low quality, low score, bad score, average score, signature, watermark, username, blurry'
Q=', masterpiece, high score, great score, absurdres'
from PIL import Image
i2=StableDiffusionXLImg2ImgPipeline(**p.components,add_watermarker=False); i2.set_progress_bar_config(disable=True)
print('loaded',flush=True)
for j in jobs:
    f=f"{out}/{j['n']}_{j.get('s',1)}.png"
    if os.path.exists(f): continue
    t=time.time(); lt=mode=='lightning'
    kw=dict(width=j.get('w',768),height=j.get('h',1344)) if 'i' not in j else dict(image=Image.open(j['i']).convert('RGB').resize((768,1344)),strength=j.get('st',.6))
    if 'i' in j: j.setdefault('steps',13)
    im=(i2 if 'i' in j else p)(j['p']+Q,negative_prompt=NEG+(', '+j['neg'] if j.get('neg') else ''),**kw,num_inference_steps=j.get('steps',8 if lt else 26),guidance_scale=j.get('cfg',2.0 if lt else 5),generator=torch.Generator().manual_seed(j.get('s',1))).images[0]
    im.save(f); print(f,round(time.time()-t),flush=True)
print('END',flush=True)
