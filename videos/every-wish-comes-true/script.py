# one narrator, read in a single take; the child's note is read apart: (voice, rate, pitch)
A,K,H,G=("en-US-BrianNeural","-14%","+12Hz"),("en-US-AnaNeural","-4%","+0Hz"),("en-US-BrianMultilingualNeural","-4%","+4Hz"),("en-US-EmmaMultilingualNeural","+2%","+22Hz")
S=dict(
en=[("h1","In this town, every wish comes true.",A),("h2","Except mine.",A),("a1","Because I'm the guy who makes them.",A),
("b1","A kid wished for a dog.",A),("b2","So his sister wished for a bigger dog.",A),
("c1","The mayor wished for hair.",A),("c2","He got hair. All of it.",A),
("d1","Someone wished for no more Mondays.",A),("d2","Now we have two Tuesdays.",A),
("e1","And the cat wished to be mayor.",A),("e2","He's doing great.",A),
("f1","I don't eat. I don't sleep.",A),("f2","I blinked once.",A),("f3","Four hundred new wishes.",A),
("g1","Then, one last wish came in.",A),("g2","I wish the wish guy could take a day off.",K),("i1","Nobody ever wished for me before.",A),
("j1","So I finally went to sleep.",A),("k1","And in the morning...",A),("k2","A million new wishes.",A),
("z1","What's your wish? Write it in the comments!",A),("z2","I'll get to it. Eventually.",A)],
he=[("h1","בעיר הזאת, כל משאלה מתגשמת.",H),("h2","חוץ משלי.",H),("a1","כי אני זה שמגשים אותן.",H),
("b1","ילד אחד ביקש כלב.",H),("b2","אז אחותו ביקשה כלב יותר גדול.",H),
("c1","ראש העיר ביקש שיער.",H),("c2","אז הוא קיבל שיער. הרבה שיער.",H),
("d1","מישהו ביקש שלא יהיה יום ראשון.",H),("d2","עכשיו יש פעמיים יום שני.",H),
("e1","והחתול ביקש להיות ראש העיר.",H),("e2","הוא דווקא בסדר.",H),
("f1","אני לא אוכל. אני לא ישן.",H),("f2","פעם אחת מצמצתי.",H),("f3","ארבע מאות משאלות חדשות.",H),
("g1","ואז הגיעה משאלה אחת אחרונה.",H),("g2","אני מבקשת שהאיש של המשאלות ינוח קצת.",G),("i1","אף פעם לא ביקשו משהו בשבילי.",H),
("j1","אז סוף סוף הלכתי לישון.",H),("k1","ובבוקר...",H),("k2","מיליון משאלות חדשות.",H),
("z1","מה המשאלה שלך? תכתבו בתגובות!",H),("z2","אני אגיע לזה. מתישהו.",H)])
# picture cues: name -> (line, word)
Q=dict(en=dict(dog=("b1",5),big=("b2",7),hair=("c1",4),all=("c2",3),mon=("d1",5),two=("d2",3),cat=("e1",6),blink=("f2",1),com=("z1",7),eat=("f1",3)),
he=dict(dog=("b1",3),big=("b2",5),hair=("c1",3),all=("c2",4),mon=("d1",4),two=("d2",2),cat=("e1",3),blink=("f2",2),com=("z1",4),eat=("f1",3)))
# shot, lines, pad before, pad after, shortest length
SH=[("hook",["h1"],.05,.14,0),("me",["h2"],.1,.42,1.3),("work",["a1"],.04,.22,1.7),("dog",["b1"],.04,.42,0),("big",["b2"],.04,.85,0),("hair",["c1"],.04,.3,0),("hair2",["c2"],.05,.6,0),("days",["d1","d2"],.04,.75,0),("cat",["e1"],.04,.26,0),("cat2",["e2"],.3,.8,2.15),("tired",["f1"],.05,.2,0),("blink",["f2"],.1,.1,0),("bury",["f3"],.12,.5,2.0),("last",["g1"],.4,.5,2.6),("note",["g2"],.25,.5,3.2),("soft",["i1"],.35,.75,0),("sleep",["j1"],.3,1.1,0),("morn",["k1"],.25,.3,1.35),("flood",["k2"],.32,.75,2.2),("end",["z1","z2"],.1,.75,0)]

# the narrator: one designed voice, whole script in one take; the child's note and one retake come from their own files
APART=dict(en=["g2","c2"],he=["g2"])
TAKES=dict(en=[("en_c",None),("en_hair2",["c2"]),("note_en2",["g2"])],he=[(f,i.split()) for f,i in(("he_q1","h1 h2 a1"),("he_q2b","b1 b2"),("he_q3","c1 c2"),("he_q4","d1 d2"),("he_q5b","e1 e2"),("he_p3","f1 f2 f3 g1 i1"),("he_p4","j1 k1 k2"),("he_q6","z1 z2"),("note_he1","g2"))])
