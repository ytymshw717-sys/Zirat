exec(open('recol.py').read().split("rec('art/bound_3")[0])
import json
BL=[(16,8,5),(70,38,20),(160,98,58),(230,185,140),(255,245,232)]
for a,b,p in(('leap_3','leap',BL),('slash_77','slashb',BL),('dash_5','run',BL),('dash_31','dash',BL),('father_3','father',GO),('clash_3','clash',BL)): rec(f'art/{a}.png',f'refs/w_{b}.png',p)
exec(open('board.py').read().split("H='refs")[0])
Q=", limited palette, cel shading, bold lineart, ink, high contrast, dramatic shadows, theatrical anime key visual"; N=", blue theme, dark blue night, moonlight"+Q
J=[dict(n='leapb',s=3,i='refs/w_leap.png',st=.58,p=B+"lunging toward viewer, swinging glowing katana, foreshortening, dynamic action, long white scarf flying, city far below"+N,ref='refs/hero.png',rs=.35),
dict(n='slashb',s=3,i='refs/w_slashb.png',st=.55,p=B+"leaping, glowing katana raised behind head, sword slash, long white scarf flying, debris, dynamic action"+N,ref='refs/hero.png',rs=.35),
dict(n='runb',s=3,i='refs/w_run.png',st=.58,p=B+"running toward viewer on rooftop, sprinting, leaning forward, long white scarf streaming behind, night city below"+N,ref='refs/hero.png',rs=.35),
dict(n='dashb',s=3,i='refs/w_dash.png',st=.58,p=B+"jumping over city from above, midair, glowing katana light trail, long white scarf flying"+N,ref='refs/hero.png',rs=.35),
dict(n='fatherb',s=3,i='refs/w_father.png',st=.52,p=F+"reaching out open hand towards viewer, foreshortened hand, glowing blue eyes, backlighting, pale golden light behind, emotional, upper body, dark blue theme, pale golden light"+Q,ref='art3/father_3.png',rs=.4)]
for j in J: j['neg']='red scarf, colorful, pink, purple'
json.dump(J,open('b3.json','w'))
