import asyncio,json,os,ssl,script,edge_tts
os.makedirs("voice",exist_ok=True)
px=os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
async def one(i,t,cap,r,p):
    for k in range(3):
        try:
            c=edge_tts.Communicate(t,script.V.get(i,"en-US-ChristopherNeural"),rate=r,pitch=p,boundary="WordBoundary",proxy=px); a=b"";w=[]
            async for m in c.stream():
                if m["type"]=="audio": a+=m["data"]
                elif m["type"]=="WordBoundary": w.append([m["offset"]/1e7,m["duration"]/1e7,m["text"]])
            open(f"voice/{i}.mp3","wb").write(a); return i,w
        except Exception as e: err=e; await asyncio.sleep(4)
    raise err
async def main():
    W=dict([await one(*l) for l in script.L]); json.dump(W,open("voice/words.json","w"),ensure_ascii=False)
    for i,w in W.items(): print(i,round(w[-1][0]+w[-1][1],2),len(w),[x[2] for x in w])
asyncio.run(main())
