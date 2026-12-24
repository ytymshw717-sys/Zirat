# long prompts (chunks of 75), character reference (IP-Adapter), img2img
import torch,sys,time,json,os
from PIL import Image
from diffusers import StableDiffusionXLPipeline,StableDiffusionXLImg2ImgPipeline,EulerDiscreteScheduler,AutoencoderKL
torch.set_num_threads(4); torch.set_grad_enabled(False); dt=torch.bfloat16
jobs=json.load(open(sys.argv[1])); out=sys.argv[2]; os.makedirs(out,exist_ok=True); jobs=[j for j in jobs if not os.path.exists(f"{out}/{j['n']}_{j.get('s',1)}.png")]
ip=any(j.get('ref') for j in jobs); kw={}
if ip:
    from transformers import CLIPVisionModelWithProjection
    kw=dict(image_encoder=CLIPVisionModelWithProjection.from_pretrained('ip/models/image_encoder',torch_dtype=dt))
p=StableDiffusionXLPipeline.from_pretrained('anim',vae=AutoencoderKL.from_pretrained('vae',torch_dtype=dt),torch_dtype=dt,use_safetensors=True,add_watermarker=False,**kw)
p.load_lora_weights('lora',weight_name='sdxl_lightning_8step_lora.safetensors'); p.fuse_lora(); p.unload_lora_weights()
p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing'); p.vae.enable_slicing(); p.set_progress_bar_config(disable=True)
if ip:
    from transformers import CLIPImageProcessor
    p.load_ip_adapter('ip',subfolder='sdxl_models',weight_name='ip-adapter-plus_sdxl_vit-h.safetensors',image_encoder_folder=None); p.register_modules(feature_extractor=CLIPImageProcessor(size=224,crop_size=224))
i2=StableDiffusionXLImg2ImgPipeline(**p.components,add_watermarker=False); i2.set_progress_bar_config(disable=True)
def enc(a,n):
    H=[]
    for tk,te in((p.tokenizer,p.text_encoder),(p.tokenizer_2,p.text_encoder_2)):
        i=tk(a,add_special_tokens=False,truncation=False,verbose=False).input_ids; c=[]; pool=None
        for k in range(n):
            q=[tk.bos_token_id]+i[k*75:k*75+75]+[tk.eos_token_id]; q+=[tk.pad_token_id]*(77-len(q)); o=te(torch.tensor([q]),output_hidden_states=True); c.append(o.hidden_states[-2]); pool=o[0] if pool is None else pool
        H.append(torch.cat(c,1))
    return torch.cat(H,-1),pool
NEG='lowres, bad anatomy, bad hands, text, error, missing finger, extra digits, fewer digits, cropped, worst quality, low quality, low score, bad score, average score, signature, watermark, username, blurry, 3d, realistic'
print('loaded',flush=True)
for j in jobs:
    f=f"{out}/{j['n']}_{j.get('s',1)}.png"; t=time.time(); a=j['p']+', masterpiece, high score, great score, absurdres'; b=NEG+(', '+j['neg'] if j.get('neg') else '')
    n=max((len(p.tokenizer(x,add_special_tokens=False,verbose=False).input_ids)+74)//75 for x in(a,b)); e,ep=enc(a,n); u,up=enc(b,n)
    k=dict(prompt_embeds=e,pooled_prompt_embeds=ep,negative_prompt_embeds=u,negative_pooled_prompt_embeds=up,guidance_scale=j.get('cfg',2.0),generator=torch.Generator().manual_seed(j.get('s',1)))
    if ip:
        r=Image.open(j['ref']).convert('RGB') if j.get('ref') else Image.new('RGB',(224,224)); p.set_ip_adapter_scale(j.get('rs',.45) if j.get('ref') else 0.); k['ip_adapter_image']=r
    if 'i' in j: im=i2(image=Image.open(j['i']).convert('RGB').resize((768,1344)),strength=j.get('st',.5),num_inference_steps=j.get('steps',13),**k)
    else: im=p(width=j.get('w',768),height=j.get('h',1344),num_inference_steps=j.get('steps',8),**k)
    im.images[0].save(f); print(f,round(time.time()-t),flush=True)
print('END',flush=True)
