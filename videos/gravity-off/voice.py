import json,script
json.dump([dict(id=f"{s}{i}",text=x,voice="am_puck",speed=1.0) for s,l in script.S for i,x in enumerate(l)],open("lines.json","w"))
