import soundfile as sf,numpy as np,glob
o=np.zeros(int(48000*2.6))
for i,f in enumerate(sorted(glob.glob('voice/L?.wav'))):
    x,sr=sf.read(f); e=np.where(np.abs(x)>.05*np.abs(x).max())[0][0]; x=x[e:]
    for r,d in((1,0),(1.17,.13),(.86,.27)):
        y=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x); s=int((d+i*.09)*sr); y=y[:len(o)-s]; o[s:s+len(y)]+=y/np.abs(x).max()
o*=np.minimum(1,np.linspace(1,0,len(o))*6)*np.minimum(1,np.linspace(0,1,len(o))*12); sf.write('sfx/laugh.wav',o/np.abs(o).max()*.9,48000)
