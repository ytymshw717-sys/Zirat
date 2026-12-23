A,K,H,G="en-US-AndrewMultilingualNeural","en-US-AnaNeural","he-IL-AvriNeural","he-IL-HilaNeural"
S=dict(
en=[("h1","In this town, every wish comes true.",A,"-12%","+0Hz"),("h2","Except mine.",A,"-18%","-6Hz"),("a1","Because I'm the guy who makes them.",A,"-12%","-2Hz"),
("b1","A kid wished for a dog.",A,"-10%","+0Hz"),("b2","So his sister wished for a bigger dog.",A,"-12%","+0Hz"),
("c1","The mayor wished for hair.",A,"-10%","+0Hz"),("c2","He got hair. All of it.",A,"-18%","-2Hz"),
("d1","Someone wished for no more Mondays.",A,"-10%","+0Hz"),("d2","Now we have two Tuesdays.",A,"-18%","-4Hz"),
("e1","And the cat wished to be mayor.",A,"-12%","+0Hz"),("e2","He's doing great.",A,"-18%","-4Hz"),
("f1","I don't eat. I don't sleep.",A,"-16%","-6Hz"),("f2","I blinked once.",A,"-18%","-6Hz"),("f3","Four hundred new wishes.",A,"-18%","-6Hz"),
("g1","Then, one last wish came in.",A,"-18%","-4Hz"),("g2","I wish the wish guy could take a day off.",K,"-18%","+0Hz"),("i1","Nobody ever wished for me before.",A,"-18%","-4Hz"),
("j1","So I finally went to sleep.",A,"-18%","-4Hz"),("k1","And in the morning...",A,"-18%","+0Hz"),("k2","A million new wishes.",A,"-14%","+4Hz"),
("z1","What's your wish? Write it in the comments!",A,"-12%","+0Hz"),("z2","I'll get to it. Eventually.",A,"-18%","-4Hz")],
he=[("h1","בעיר הזאת, כל משאלה מתגשמת.",H,"+7%","+0Hz"),("h2","חוץ משלי.",H,"-5%","-6Hz"),("a1","כי אני זה שמגשים אותן.",H,"+5%","-2Hz"),
("b1","ילד אחד ביקש כלב.",H,"+7%","+0Hz"),("b2","אז אחותו ביקשה כלב יותר גדול.",H,"+5%","+0Hz"),
("c1","ראש העיר ביקש שיער.",H,"+7%","+0Hz"),("c2","אז הוא קיבל שיער. הרבה שיער.",H,"+1%","-2Hz"),
("d1","מישהו ביקש שלא יהיה יום ראשון.",H,"+7%","+0Hz"),("d2","עכשיו יש פעמיים יום שני.",H,"+1%","-4Hz"),
("e1","והחתול ביקש להיות ראש העיר.",H,"+5%","+0Hz"),("e2","הוא דווקא בסדר.",H,"-5%","-4Hz"),
("f1","אני לא אוכל. אני לא ישן.",H,"+3%","-6Hz"),("f2","פעם אחת מצמצתי.",H,"-5%","-6Hz"),("f3","ארבע מאות משאלות חדשות.",H,"-1%","-6Hz"),
("g1","ואז הגיעה משאלה אחת אחרונה.",H,"-5%","-4Hz"),("g2","אני מבקשת שהאיש של המשאלות ינוח קצת.",G,"-3%","+38Hz"),("i1","אף פעם לא ביקשו משהו בשבילי.",H,"-11%","-4Hz"),
("j1","אז סוף סוף הלכתי לישון.",H,"-7%","-4Hz"),("k1","ובבוקר...",H,"-5%","+0Hz"),("k2","מיליון משאלות חדשות.",H,"+3%","+4Hz"),
("z1","מה המשאלה שלך? תכתבו בתגובות!",H,"+5%","+0Hz"),("z2","אני אגיע לזה. מתישהו.",H,"-3%","-4Hz")])
# picture cues: name -> (line, word)
Q=dict(en=dict(dog=("b1",5),big=("b2",7),hair=("c1",4),all=("c2",3),mon=("d1",5),two=("d2",3),cat=("e1",6),blink=("f2",1),com=("z1",7),eat=("f1",3)),
he=dict(dog=("b1",3),big=("b2",5),hair=("c1",3),all=("c2",4),mon=("d1",4),two=("d2",2),cat=("e1",3),blink=("f2",2),com=("z1",4),eat=("f1",3)))
# shot, lines, pad before, pad after
SH=[("hook",["h1"],.05,0.30),("me",["h2"],.12,0.73),("work",["a1"],.05,0.48),("dog",["b1"],.05,0.73),("big",["b2"],.05,1.08),("hair",["c1"],.05,0.53),("hair2",["c2"],.05,0.78),("days",["d1","d2"],.05,0.83),("cat",["e1"],.05,0.48),("cat2",["e2"],.35,1.08),("tired",["f1"],.05,0.38),("blink",["f2"],.1,0.16),("bury",["f3"],.15,0.78),("last",["g1"],.5,0.78),("note",["g2"],.3,0.78),("soft",["i1"],.4,0.98),("sleep",["j1"],.3,1.38),("morn",["k1"],.3,0.53),("flood",["k2"],.35,0.98),("end",["z1","z2"],.1,0.83)]
