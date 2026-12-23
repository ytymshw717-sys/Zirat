A,K,H,G="en-US-AndrewMultilingualNeural","en-US-AnaNeural","he-IL-AvriNeural","he-IL-HilaNeural"
S=dict(
en=[("h1","In this town, every wish comes true.",A,"+4%","+0Hz"),("h2","Except mine.",A,"-6%","-6Hz"),("a1","Because I'm the guy who makes them.",A,"+4%","-2Hz"),
("b1","A kid wished for a dog.",A,"+6%","+0Hz"),("b2","So his sister wished for a bigger dog.",A,"+4%","+0Hz"),
("c1","The mayor wished for hair.",A,"+6%","+0Hz"),("c2","He got hair. All of it.",A,"-2%","-2Hz"),
("d1","Someone wished for no more Mondays.",A,"+6%","+0Hz"),("d2","Now we have two Tuesdays.",A,"-2%","-4Hz"),
("e1","And the cat wished to be mayor.",A,"+4%","+0Hz"),("e2","He's doing great.",A,"-8%","-4Hz"),
("f1","I don't eat. I don't sleep.",A,"+0%","-6Hz"),("f2","I blinked once.",A,"-8%","-6Hz"),("f3","Four hundred new wishes.",A,"-4%","-6Hz"),
("g1","Then, one last wish came in.",A,"-8%","-4Hz"),("g2","I wish the wish guy could take a day off.",K,"-6%","+0Hz"),("i1","Nobody ever wished for me before.",A,"-14%","-4Hz"),
("j1","So I finally went to sleep.",A,"-10%","-4Hz"),("k1","And in the morning...",A,"-4%","+0Hz"),("k2","A million new wishes.",A,"+2%","+4Hz"),
("z1","What's your wish? Write it in the comments!",A,"+4%","+0Hz"),("z2","I'll get to it. Eventually.",A,"-4%","-4Hz")],
he=[("h1","בעיר הזאת, כל משאלה מתגשמת.",H,"+24%","+0Hz"),("h2","חוץ משלי.",H,"+12%","-6Hz"),("a1","כי אני זה שמגשים אותן.",H,"+22%","-2Hz"),
("b1","ילד אחד ביקש כלב.",H,"+24%","+0Hz"),("b2","אז אחותו ביקשה כלב יותר גדול.",H,"+22%","+0Hz"),
("c1","ראש העיר ביקש שיער.",H,"+24%","+0Hz"),("c2","אז הוא קיבל שיער. הרבה שיער.",H,"+18%","-2Hz"),
("d1","מישהו ביקש שלא יהיה יום ראשון.",H,"+24%","+0Hz"),("d2","עכשיו יש פעמיים יום שני.",H,"+18%","-4Hz"),
("e1","והחתול ביקש להיות ראש העיר.",H,"+22%","+0Hz"),("e2","הוא דווקא בסדר.",H,"+12%","-4Hz"),
("f1","אני לא אוכל. אני לא ישן.",H,"+20%","-6Hz"),("f2","פעם אחת מצמצתי.",H,"+12%","-6Hz"),("f3","ארבע מאות משאלות חדשות.",H,"+16%","-6Hz"),
("g1","ואז הגיעה משאלה אחת אחרונה.",H,"+12%","-4Hz"),("g2","אני מבקשת שהאיש של המשאלות ינוח קצת.",G,"+14%","+38Hz"),("i1","אף פעם לא ביקשו משהו בשבילי.",H,"+6%","-4Hz"),
("j1","אז סוף סוף הלכתי לישון.",H,"+10%","-4Hz"),("k1","ובבוקר...",H,"+12%","+0Hz"),("k2","מיליון משאלות חדשות.",H,"+20%","+4Hz"),
("z1","מה המשאלה שלך? תכתבו בתגובות!",H,"+22%","+0Hz"),("z2","אני אגיע לזה. מתישהו.",H,"+14%","-4Hz")])
# picture cues: name -> (line, word)
Q=dict(en=dict(dog=("b1",5),big=("b2",7),hair=("c1",4),all=("c2",3),mon=("d1",5),two=("d2",3),cat=("e1",6),blink=("f2",1),com=("z1",7),eat=("f1",3)),
he=dict(dog=("b1",3),big=("b2",5),hair=("c1",3),all=("c2",4),mon=("d1",4),two=("d2",2),cat=("e1",3),blink=("f2",2),com=("z1",4),eat=("f1",3)))
# shot, lines, pad before, pad after
SH=[("hook",["h1"],.05,.12),("me",["h2"],.12,.55),("work",["a1"],.05,.3),("dog",["b1"],.05,.55),("big",["b2"],.05,1.0),("hair",["c1"],.05,.35),("hair2",["c2"],.05,.6),("days",["d1","d2"],.05,.75),("cat",["e1"],.05,.3),("cat2",["e2"],.35,1.0),("tired",["f1"],.05,.2),("blink",["f2"],.1,.12),("bury",["f3"],.15,.7),("last",["g1"],.5,.6),("note",["g2"],.3,.6),("soft",["i1"],.4,.9),("sleep",["j1"],.3,1.3),("morn",["k1"],.3,.35),("flood",["k2"],.35,.9),("end",["z1","z2"],.1,.75)]
