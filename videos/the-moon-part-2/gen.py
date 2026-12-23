import torch,soundfile as sf,voxcpm,os
from lines import *
B='/tmp/claude-0/s/756413530612/scratchpad/'
m=voxcpm.VoxCPM.from_pretrained(B+'tts/VoxCPM2',load_denoiser=False,optimize=False); sr=m.tts_model.sample_rate
def save(k,w): sf.write(f'raw/{k}.wav',w,sr); print('OK',k,round(len(w)/sr,1),flush=True)
R=B+'moon/v2/a2.wav';RT="The moon just opened its eye. And the whole city... went dark. Everybody ran. Except him."
R2=B+'moon/voice/m1_1.wav';RT2="Please. Don't. I was never watching you."
for k,t in M.items(): torch.manual_seed(5); save(k,m.generate(text=t,prompt_wav_path=R2,prompt_text=RT2,reference_wav_path=R2,cfg_value=2.0,inference_timesteps=10))
for s in(1,2): torch.manual_seed(s); save(f'p1_{s}',m.generate(text="(An older man in his fifties, a tired and loving father, low warm hoarse voice, almost whispering, sorrowful, slow, close to the microphone)"+F['p1'],cfg_value=2.0,inference_timesteps=12))
for k,t in N.items(): torch.manual_seed(38); save(k,m.generate(text=t,prompt_wav_path=R,prompt_text=RT,reference_wav_path=R,cfg_value=2.0,inference_timesteps=10))
print('END',flush=True)
