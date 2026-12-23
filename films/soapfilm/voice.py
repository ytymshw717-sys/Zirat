import asyncio, edge_tts, os, json
P=("he-IL-AvriNeural","+38Hz","+15%",0); G=("he-IL-AvriNeural","-24Hz","+7%",1); N=("he-IL-HilaNeural","+35Hz","+13%",2)
L=[(P,"היי, אני סבון! היום יצאתי מהקופסה. אני גדול, ורוד, ומושלם!"),
(G,"תיהנה מזה, ילד. בכל שטיפה, אנחנו נהיים קצת יותר קטנים."),
(P,"מה?! למה?!"),
(G,"כי זאת העבודה שלנו. צד אחד שלנו תופס שומן, והצד השני תופס מים."),
(G,"וככה הלכלוך והחיידקים נשטפים החוצה!"),
(P,"אז עבדתי קשה. אחרי השירותים, אחרי המשחק, לפני האוכל."),
(P,"ויום אחרי יום, נהייתי קטן, וקטן, וקטן."),
(P,"חשבתי שזה הסוף שלי."),
(N,"היי, קטנצ'יק! בוא, תידבק אליי!"),
(P,"וככה קיבלתי חיים חדשים! אז אל תזרקו סבון קטן."),
(G,"גם אני פה, ילד!"),
(P,"אהבתם? שימו לייק, תעקבו, ולכו לשטוף ידיים!")]
async def one(i,v,t):
    c=edge_tts.Communicate(t,v[0],pitch=v[1],rate=v[2],proxy=os.environ["HTTPS_PROXY"],boundary="WordBoundary"); ws=[]
    with open(f"audio/{i}.mp3","wb") as f:
        async for ch in c.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": ws.append([ch["offset"]/1e7,ch["duration"]/1e7,ch["text"]])
    return ws
async def tryone(i,v,t):
    for k in range(5):
        try: return await one(i,v,t)
        except Exception as e: print('retry',i,type(e).__name__); await asyncio.sleep(2+3*k)
    raise SystemExit('failed %d'%i)
async def main():
    W=[await tryone(i,v,t) for i,(v,t) in enumerate(L)]
    json.dump([{"t":t,"w":w,"who":v[3]} for (v,t),w in zip(L,W)],open("audio/words.json","w"),ensure_ascii=False)
    for i,w in enumerate(W): print(i,round(w[-1][0]+w[-1][1],2),len(L[i][1].split())==len(w)," ".join(f"{x[2]}@{x[0]:.2f}" for x in w))
asyncio.run(main())
