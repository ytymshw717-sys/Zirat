from scipy.ndimage import uniform_filter1d
# ---- original score: t1 (trailer) hits its climax at the leap, p1 (piano) after the sky breaks
def lay(f,at,s0,s1,g,fi=.02,fo=.2,agc=0,duck=None):
    a,_=sf.read(f'../ace/out/{f}.wav'); m=np.abs(a).mean(1)
    if agc:
        e=np.sqrt(np.maximum(0,uniform_filter1d(m**2,SR*2)))+.004; a=a*((.13/e)**agc)[:,None]
    a=a[int(s0*SR):int(s1*SR)].copy()*g; f1=int(fi*SR); a[:f1]*=np.linspace(0,1,f1)[:,None]; f2=int(fo*SR); a[-f2:]*=np.linspace(1,0,f2)[:,None]; i=int(at*SR)
    if i<0: a=a[-i:]; i=0
    a=a[:len(M)-i]; M[i:i+len(a)]+=a
C=30.02
lay('t1',D-C,0,C,1.0,fi=1.5,fo=.01,agc=.55); lay('t1',D,C,C+(O-D),1.25,fi=.005,fo=.25)
lay('p1',O+.35,0,EC-O+.2,1.5,fi=.5,fo=.8,agc=.4)
lay('t1',EC,C,C+DUR-EC+.3,.62,fi=.005,fo=1.2)
fx('open',.05,-6); fx('heart',.3,-8); fx('riser',R1-1.6,-15); fx('whoosh2',q('a',0)-.15,-12); fx('boom',R1,-3); fx('growl',R1+.1,-5); fx('drone',R1,-10,ln=3); fx('bell',q('b',0),-18); fx('power',q('b',6)-.1,-9)
fx('growl',q('c',6),-12); fx('riser',SN-1.55,-13); fx('slash',SN,-7); fx('boom',SN+.02,-4); fx('thunder',SN+.3,-10); fx('growl',q('d',0)-.1,-9); fx('heart',q('d',4),-6); fx('heart',q('d',4)+1,-6)
fx('bell',q('e',0),-16); fx('draw',q('e',13)-.05,-9); fx('open',q('m2',0)-.1,-12); fx('power',q('m2',3)-.1,-5); fx('heart',q('f',0),-6); fx('draw',q('f',2)-.05,-8); fx('heart',q('f',4),-5); fx('riser',D-1.6,-10)
fx('boom',D,-4); fx('whoosh2',D+.05,-7); fx('boom',B(4),-5); fx('growl',B(4),-10); fx('whoosh',B(7),-7); fx('slash',B(10)+.1,-6,.2); fx('slash',B(11.5),-8,-.3); fx('thunder',B(13),-7); fx('draw',B(13),-8); fx('slash',B(16),-6); fx('slash',B(19),-4); fx('boom',B(19)+.1,-4); fx('riser',O-1.5,-12)
fx('open',O,-5); fx('thunder',O+.1,-10); fx('boom',O,-6); fx('bell',O+.4,-13); fx('bell',q('g',11),-18); fx('drone',q('h',0)-.2,-12,ln=FA-q('h',0)+.2); fx('heart',q('h',3),-8); fx('open',FA,-8); fx('bell',FA+.1,-15); fx('steps',FA-1.1,-16,ln=1); fx('heart',TE+.1,-6); fx('drop',TE+1,-12); fx('boom',EC,-4); fx('growl',EC+.2,-12); fx('heart',DUR-1.4,-9)
