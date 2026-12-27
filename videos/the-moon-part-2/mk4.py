# version 4 edit: every shot with a character in it is animated
import json
exec(open('mk.py').read().split("E['shots']=O")[0])
N={'face':'faceh','bound':'beast1','boundb':'beastf','snap':'beasts','claw':'beastc','flash':'field','hide':'hideh','claw2':'beast2','crowd':'crowdh','crack':'inlight','father':'dadh'}
P=[]
for s in O:
    c=s['clip']
    if c in N:
        s=dict(s,clip=N[c],z=[1.0,1.02],speed=1,d3=1,gk=.5,bloom=.30,pn=20)
        for k in('gm','from','imp','gain'): s.pop(k,None)
        s['shake']=.10 if N[c] in('beasts','beastc','beast2') else 0
        if N[c] in('field','crowdh','inlight'): s['d3']=0;s['gk']=.35;s['bloom']=.26
        if N[c] in('hideh','dadh'): s.pop('gr',None)
        if N[c]=='hideh': s['pt']='blue'
        if N[c]=='crowdh': s['gain']=1.45
        if N[c]=='dadh': s['gain']=.86
    P.append(s)
E['shots']=P; json.dump(E,open('edit.json','w'))
for s in P: print(s['clip'],{k:v for k,v in s.items() if k!='clip'})
