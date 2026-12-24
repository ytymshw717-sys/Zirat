# version 3 edit: same sound and timing as version 2, new 3D hero shots
import json
E=json.load(open('../moon3/edit.json')); O=[]
M=dict(turn='turnh',fear='fearh',grip='griph',power='powerh',kneel='kneelh',tear='tearh',leap='leap3',dash='dash3',slash='slash3',clash='clash3',slash2='slash23')
for s in E['shots']:
    c=s['clip']
    if c in('blade','run'): O[-1]['t1']=s['t1']; continue
    if c=='grip2': s=dict(t0=s['t0'],t1=s['t1'],clip='run3',pt='blue',pn=20,z=[1,1.0],**{'in':'cut'})
    elif c in M:
        s=dict(s,clip=M[c],z=[1.0,1.03],speed=1); s.pop('gm',None); s.pop('from',None); s.pop('imp',None)
        s['shake']=.10 if M[c][-1]=='3' else 0; s['pn']=22; s['bloom']=.34; 
        if M[c][-1]=='3': s['pt']='blue'
    if s['clip'] in list(M.values())+['run3']: s['gk']=.5; s['d3']=1; s.setdefault('bloom',.34)
    if s['clip']=='cut': s.pop('imp',None)  # no inverted frames right after the bright sword
    if s['clip']=='tearh': s['gain']=.80
    O.append(s)
E['shots']=O; json.dump(E,open('edit.json','w'))
for s in O: print(s['clip'],s['t0'],round(s['t1']-s['t0'],2),end=' | ')
