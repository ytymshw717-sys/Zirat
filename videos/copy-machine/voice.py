import json,script
slow={"which","mom","hands","nod","only","sticker","oh","remember","home","bed"}
json.dump([dict(id=f"{s[0]}{i}",text=x,voice="am_puck",speed=.92 if s[0] in slow else 1.0) for s in script.S for i,x in enumerate(s[1])],open("lines.json","w"))
