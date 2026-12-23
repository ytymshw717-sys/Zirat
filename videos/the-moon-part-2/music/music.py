import torch,sys,json,time,gc,soundfile as sf,os
from transformers import AutoTokenizer,AutoModel
from diffusers import AutoencoderOobleck
torch.set_grad_enabled(False); torch.set_num_threads(4); dt=torch.bfloat16
J=json.load(open(sys.argv[1])); os.makedirs('out',exist_ok=True)
tk=AutoTokenizer.from_pretrained('m/Qwen3-Embedding-0.6B'); te=AutoModel.from_pretrained('m/Qwen3-Embedding-0.6B',torch_dtype=dt).eval()
for j in J:
    p=f"# Instruction\nFill the audio semantic mask based on the given conditions:\n\n# Caption\n{j['cap']}\n\n# Metas\n- bpm: {j['bpm']}\n- timesignature: 4\n- keyscale: {j['key']}\n- duration: {j['dur']} seconds\n<|endoftext|>\n"
    l=f"# Languages\nunknown\n\n# Lyric\n{j['lyr']}<|endoftext|>"
    a=tk(p,return_tensors='pt',truncation=True,max_length=256); b=tk(l,return_tensors='pt',truncation=True,max_length=2048)
    j['t']=te(**a).last_hidden_state; j['tm']=a.attention_mask; j['l']=te.get_input_embeddings()(b.input_ids); j['lm']=b.attention_mask
del te; gc.collect()
m=AutoModel.from_pretrained('m/acestep-v15-turbo',trust_remote_code=True,torch_dtype=dt,attn_implementation='sdpa').eval()
sl=torch.load('m/acestep-v15-turbo/silence_latent.pt',weights_only=True).to(dt); sl=sl.transpose(1,2) if sl.shape[1]==64 else sl; print('loaded',sl.shape,flush=True)
for j in J:
    t=time.time(); T=int(j['dur']*25); s=sl[:,:T]
    o=m.generate_audio(text_hidden_states=j['t'],text_attention_mask=j['tm'].to(dt),lyric_hidden_states=j['l'],lyric_attention_mask=j['lm'].to(dt),refer_audio_acoustic_hidden_states_packed=sl[:,:750],refer_audio_order_mask=torch.zeros(1,dtype=torch.long),src_latents=s,chunk_masks=torch.ones_like(s),is_covers=torch.zeros(1,dtype=torch.long),silence_latent=sl,precomputed_lm_hints_25Hz=s,seed=j['s'],shift=3.0)['target_latents']
    j['o']=o.float(); print(j['n'],'latents',round(time.time()-t),o.float().std().item(),flush=True)
del m; gc.collect(); v=AutoencoderOobleck.from_pretrained('m/vae',torch_dtype=torch.float32).eval()
for j in J:
    t=time.time(); z=j['o'].transpose(1,2); C=250; P=16; w=[]
    for i in range(0,z.shape[2],C):
        a=max(0,i-P); b=min(z.shape[2],i+C+P); y=v.decode(z[:,:,a:b]).sample[0]; w.append(y[:,(i-a)*1920:(i-a)*1920+min(C,z.shape[2]-i)*1920])
    w=torch.cat(w,1); w=w/w.abs().max()*.9; sf.write(f"out/{j['n']}.wav",w.T.numpy(),48000); print(j['n'],'wav',w.shape,round(time.time()-t),flush=True)
print('END',flush=True)
