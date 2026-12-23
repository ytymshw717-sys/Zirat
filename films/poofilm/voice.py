import asyncio, edge_tts, os, json
P=("he-IL-AvriNeural","+30Hz","+14%"); N=("he-IL-HilaNeural","+45Hz","+16%")
L=[(P,"היי! אני קקי. רוצים לראות לאן אני הולך אחרי שמורידים את המים?"),
(N,"חכה לי! אני נייר טואלט, ואני בא איתך!"),
(P,"יאללה, גלישה! במים שנשארים פה בסיבוב נחסם הריח."),
(P,"עכשיו אנחנו בביוב, מתחת לרחוב, עם המים מהמקלחת ומהכיור."),
(N,"זהירות, מגבון! הוא לא מתפרק כמוני, והוא סותם הכול!"),
(P,"הגענו למכון הטיהור! המסננת תופסת את הזבל הגדול."),
(P,"ופה המים רגועים, אז אני שוקע לאט לאט לתחתית."),
(P,"ועכשיו הגיבורים האמיתיים: חיידקים טובים! הם אוכלים את הלכלוך שנשאר במים."),
(P,"אחרי עוד ניקוי, המים משקים שדות! ואני? אחרי טיפול, אני הופך לדשן."),
(N,"אז לאסלה זורקים רק פיפי, קקי ונייר. ועכשיו, לשטוף ידיים!"),
(P,"אהבתם את התוכן? שימו לייק!"),
(N,"ותעקבו לעוד תוכן כזה!")]
async def one(i,v,t):
    c=edge_tts.Communicate(t,v[0],pitch=v[1],rate=v[2],proxy=os.environ["HTTPS_PROXY"],boundary="WordBoundary"); ws=[]
    with open(f"audio/{i}.mp3","wb") as f:
        async for ch in c.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": ws.append([ch["offset"]/1e7,ch["duration"]/1e7,ch["text"]])
    return ws
async def main():
    W=await asyncio.gather(*[one(i,v,t) for i,(v,t) in enumerate(L) if i>9])
    old=json.load(open('audio/words.json'))[:10]; W=[o['w'] for o in old]+list(W)
    json.dump([{"t":t,"w":w,"who":0 if v is P else 1} for (v,t),w in zip(L,W)],open("audio/words.json","w"),ensure_ascii=False)
    for i,w in enumerate(W): print(i,round(w[-1][0]+w[-1][1],2),len(L[i][1].split())==len(w)," ".join(f"{x[2]}@{x[0]:.2f}" for x in w))
asyncio.run(main())
