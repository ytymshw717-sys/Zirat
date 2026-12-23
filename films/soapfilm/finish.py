import json,subprocess,sys
J=json.load(open('audio/film.json')); f=lambda t:'%d:%02d:%05.2f'%(t//3600,t//60%60,t%60)
H='''[Script Info]
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
'''
for i,c in enumerate(('FFFFFF','7FE4FF','D8FFB4')): H+=f'Style: s{i},HeeboCap,104,&H00{c},&H00{c},&H00201018,&H64000000,0,0,0,0,100,100,0,0,1,9,4,5,40,40,0,-1\n'
H+='[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n'
for a,t,b,w in J['caps']: H+=f"Dialogue: 0,{f(a)},{f(min(b,J['DUR']))},s{w},,0,0,0,,{{\\pos(540,{1690 if 43<a<47.3 else 1500})\\fscx78\\fscy78\\t(0,80,\\fscx108\\fscy108)\\t(80,150,\\fscx100\\fscy100)}}{t}\n"
open('cap.ass','w').write(H)
