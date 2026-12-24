# ---- picture + voice timeline
end=put('m1',0,L('m1'),.45,**mc); sh(0,'moon',z=[1.0,1.16],pt='blue',pn=25,**{'in':'cut'})
end=put('a',0,L('a'),end+.45); sh(q('a',0)-.12,'turn',z=[1.02,1.12],pt='blue',**{'in':'flash'})
R1=end+.1; sh(R1,'red',z=[1.14,1.02],pt='red',shake=.35,gain=1.05,**{'in':'flash','fc':[80,90,255]})
sh(R1+1.5,'face',gm=.72,z=[1.0,1.1],pt='red',shake=.15)
end=put('b',0,6,R1+2.9); end=put('b',6,L('b'),end+.35); sh(q('b',0)-.1,'moonb',z=[1.02,1.08],pt='blue',**{'in':'dip'}); sh(q('b',6)-.08,'chains',z=[1.02,1.12],pt='blue',**{'in':'flash'})
end=put('c',0,L('c'),end+.4); sh(q('c',0)-.1,'chains',z=[1.12,1.2],pt='blue',**{'from':24}) if 0 else None
sh(q('c',4)-.05,'bound',gm=0.6,z=[1.02,1.1],pt='blue',shake=.15); BB=q('c',4)+2.2; sh(BB,'boundb',gm=0.82,z=[1.1,1.02],pt='red',shake=.3); SN=q('c',L('c')-3)-.12; sh(SN,'snap',z=[1.05,1.2],pt='blue',shake=.4,**{'in':'flash'})
end=put('d',0,4,end+.55,**rd); sh(q('d',0)-.12,'claw',gm=0.72,z=[1.02,1.12],pt='red',shake=.2,**{'in':'dip'}); end=put('d',4,L('d'),end+.3,**rd); sh(q('d',4)-.1,'fear',z=[1.03,1.14],pt='red')
end=put('e',0,5,end+.5,**gd); sh(q('e',0)-.15,'flash',gr='G',z=[1.1,1.02],pt='gold',bloom=.6,**{'in':'white'}); end=put('e',5,13,end+.2,**gd); sh(q('e',5)-.1,'hide',gm=0.88,gr='G',z=[1.02,1.12],pt='gold'); end=put('e',13,L('e'),end+.3,**gd); sh(q('e',13)-.05,'grip',z=[1.02,1.12],pt='blue',**{'in':'flash'})
end=put('m2',0,L('m2'),end+.55,**mc); sh(q('m2',0)-.2,'light',z=[1.02,1.1],pt='blue',**{'in':'dip'}); sh(q('m2',3)-.1,'power',z=[1.12,1.02],pt='blue',pn=70,shake=.3,bloom=.55,**{'in':'flash'})
end=put('f',0,2,end+.5); sh(q('f',0)-.1,'grip2',z=[1.04,1.1],pt='blue'); end=put('f',2,4,end+.3); sh(q('f',2)-.1,'blade',gm=0.78,z=[1.05,1.15],pt='blue',**{'in':'flash'}); end=put('f',4,L('f'),end+.3); sh(q('f',4)-.1,'run',z=[1.02,1.12],pt='blue',**{'in':'cut'})
D=end+.25; B=lambda b:D+b*BEAT
A=[('leap',4),('claw2',3),('dash',3),('slash',3),('clash',3),('slash2',3),('cut',5)]; b=0
for i,(c,n_) in enumerate(A): sh(B(b),c,gm=.75 if c=='dash' else 1,z=[1.03,1.17],pt='red' if c in('claw2','clash') else 'blue',pn=70,shake=.35,speed=1,imp=2 if c in('leap','cut') else 0,**{'in':'flash' if i%2==0 else 'cut'}); b+=n_
O=B(b); sh(O,'shatter',gr='G',z=[1.15,1.02],pt='gold',pn=70,bloom=.5,**{'in':'white'})
end=put('g',0,4,O+.7,**gd); end=put('g',4,11,end+.45,**gd); sh(q('g',4)-.1,'kneel',gr='G',z=[1.02,1.12],pt='gold'); end=put('g',11,L('g'),end+.3,**gd); sh(q('g',11)-.1,'crowd',gm=0.72,gr='G',z=[1.02,1.12],pt='gold')
end=put('h',0,L('h'),end+.55); sh(q('h',0)-.15,'crack',gm=0.88,gr='G',z=[1.02,1.16],pt='gold',**{'in':'dip'})
FA=end+.45; end=put('p1',0,L('p1'),FA+.5,**gd); sh(FA,'father',gr='G',z=[1.02,1.14],pt='gold',bloom=.55,**{'in':'white'})
TE=end+.15; sh(TE,'tear',z=[1.03,1.12],pt='blue'); EC=TE+1.7
end=put('i',0,4,EC+.2,y=1500,**mc); end=put('i',4,L('i'),end+.25,y=1500,**mc); sh(EC,'moonend',z=[1.02,1.08],pt='blue',gain=.42,**{'in':'dip'})
DUR=end+.9; TT=[dict(s='PART 3',t0=EC+.15,t1=DUR+1,sz=250,y=760,col='#ffffff'),dict(s='LIKE  +  FOLLOW',t0=EC+.6,t1=DUR+1,sz=104,y=1010,col='#ffffff')]
HITS=[dict(t=float(t),s=s) for t,s in((R1,1),(SN,.9),(q('m2',3)-.1,.7),(D,1),(B(4),1),(B(10),.8),(B(13),1),(B(16),.7),(B(19),1.1),(O,.8),(FA,.35),(EC,.5))]
MUS='m3'
