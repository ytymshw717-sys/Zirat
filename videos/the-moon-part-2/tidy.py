import soundfile as sf,numpy as np
from scipy.signal import resample_poly
from lines import *
for k in TXT:
    x,sr=sf.read(f"raw/{'p1_1' if k=='p1' else k}.wav"); CAP=.9 if k=='p1' else .5
    if k in N: x=resample_poly(x,107,100)
    h=480; e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]); idx=np.flatnonzero(e>.02*np.percentile(e,97)); o=[]; last=max(idx[0]-6,0)
    for a,b in zip(idx,idx[1:]):
        if (b-a)*h/sr>CAP: hf=int(CAP/2*sr/h); o.append(x[last*h:(a+hf)*h]); last=b-hf
    o.append(x[last*h:(idx[-1]+15)*h]); f=240; out=o[0]
    for s in o[1:]: w=np.linspace(0,1,f); out=np.concatenate([out[:-f],out[-f:]*(1-w)+s[:f]*w,s[f:]])
    sf.write(f'voice/{k}.wav',out,sr); print(k,round(len(x)/sr,1),'->',round(len(out)/sr,1))
