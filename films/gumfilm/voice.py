import asyncio, edge_tts, os, json, subprocess
L=["אוי לא! הוא בלע אותי! עכשיו אני תקוע פה שבע שנים?",
"ככה כולם אומרים. אבל בוא, תחליק איתי ותראה לבד.",
"זאת הקיבה. היא מועכת הכול, והלחם שלידי כבר הפך לדייסה.",
"אבל אותי? את הגומי שלי הגוף לא מצליח לעכל!",
"אז אני נתקע? לא! הקיבה פשוט דוחפת אותי הלאה.",
"במעיים, גל אחרי גל, השרירים מסיעים אותי יחד עם כל השאר.",
"ובסוף? פלופ! יצאתי בשירותים. ממש לא שבע שנים.",
"רק אל תבלעו הרבה כמוני, כי לעיתים נדירות זה חוסם. עדיף לפח!"]
async def one(i,t):
    c=edge_tts.Communicate(t,"he-IL-AvriNeural",pitch="+35Hz",rate="+12%",proxy=os.environ["HTTPS_PROXY"],boundary="WordBoundary")
    ws=[]
    with open(f"audio/{i}.mp3","wb") as f:
        async for ch in c.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": ws.append([ch["offset"]/1e7,ch["duration"]/1e7,ch["text"]])
    return ws
async def main():
    W=await asyncio.gather(*[one(i,t) for i,t in enumerate(L)])
    json.dump([{"t":t,"w":w} for t,w in zip(L,W)],open("audio/words.json","w"),ensure_ascii=False)
    for i,w in enumerate(W):
        d=subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"audio/{i}.mp3"],text=True).strip()
        print(i,d,round(w[-1][0]+w[-1][1],2) if w else None," ".join(f"{x[2]}@{x[0]:.2f}" for x in w))
asyncio.run(main())
