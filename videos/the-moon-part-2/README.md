# The Moon Opened Its Eye, חלק 2

אנימה באנגלית, 66 שניות, 1080x1920, 60fps (גרסה 2). הכול נוצר מקומית בכלים חינמיים; המודלים והסרטון עצמו לא שמורים כאן.

1. `draw/`: איורים. Animagine XL 4.0 עם SDXL-Lightning (8 צעדים, cfg 2). `gen.py s1.json lightning art`, ואז `pre.py`, `s3.json`, `s4.json`.
2. `wan/`: הנפשה. Wan2.2-TI2V-5B-Turbo, 4 צעדים. `vid.py all.json clips`, ואז `tae.py clips taew2_2.safetensors`. להריץ לבד, כי הזיכרון מתמלא.
3. `up.py`: חידוד ל-1080x1920 עם realesr-animevideov3.
4. `gen.py`, `tidy.py`: הקריינות (VoxCPM2). המילים ב-`lines.py`.
5. `music/`: פסקול מקורי (ACE-Step 1.5 turbo). `dl.sh` מוריד, `music.py j.json` מלחין.
6. `arrange.py`: תזמון ומיקס (`tl.py` שוטים וכתוביות, `snd.py` מוזיקה ואפקטים), יוצא `edit.json` ו-`out/final.wav`.
7. `full.sh`: הרכבה סופית עם `comp.py`.

הנתיבים יחסיים לתיקיית עבודה עם `moon2/`, `draw/`, `wan/`, `ace/`, `tts/` ו-`moon/` (חלק 1) זו לצד זו.

## מה השתנה בגרסה 2

- `draw/gen2.py`: אותו גיבור בכל שוט (IP-Adapter Plus עם תמונת ייחוס), פרומפט ארוך שלא נחתך, ולוח צבעים אחד. המשימות ב-`b1`-`b6`, צביעה מחדש ב-`recol.py`, הצללית מול העין ב-`sil.py`.
- `wan/enc2.py`, `wan/motion2.py`: תיאורי תנועה חדשים. `vid.py all3.json clips3` ב-576x1024, וכל קליפ באורך האמיתי של השוט, בלי האטה. התיקונים ב-`redo1.json` וב-`redo2.json`.
- `interp.py`: השלמת תנועה ל-60fps עם RIFE. להריץ אחרי `up.py`.
- `comp.py`: צבע אחיד לכל הסרטון (`grade`), `gm` מבהיר שוטים חשוכים, `imp` פריים דיו ברגע מכה.
- `diag.py`: מודד תנועה וצבע לכל שוט.
- תיקיית העבודה של הגרסה הזאת היא `moon3/`, והקריינות והמוזיקה נשארו מ-`moon2/`.

## מה השתנה בגרסה 3

הגיבור הוא עכשיו דמות תלת-ממד אחת בכל השוטים (שוטי הפעולה והפנים), על רקעים מצוירים. הירח, המפלצת, אבא וסצנות הזיכרון נשארו ציורים. הקול והמוזיקה זהים לגרסה 2 (אותו `final.wav`).

- `act3d/act.js`: כל השוטים (three.js + three-vrm). `rs.sh <shot> <frames>` מרנדר 60fps בגודל מלא, `t.sh run:61` עושה גיליון תצוגה, `fl.py` בודק צפיפות הבזקים.
- שמות השוטים: `run` (פריימים 21-213), `leap`, `dash`, `slash`, `clash`, `slash2`, `turnh`, `fearh`, `griph`, `powerh`, `kneelh`, `tearh`.
- `enc.sh` הופך פריימים לקליפ, `mk.py` בונה את `edit.json` מתוך העריכה של גרסה 2 (`moon3/`), ו-`full.sh` מרכיב. התוצאה שמורה ב-`edit3.json`. תיקיית העבודה היא `moon4/`.
- לא שמורים כאן, צריך להוריד: `hero.vrm`, תנועות אל `mo/`, `nm/` (three 0.170, @pixiv/three-vrm 3, three-vrm-animation 3), והמרת `tex/city.webp` ל-`city.png`.

### קרדיטים

- דמות: AvatarSample_C של VRoid Project (חבילת npm `@v-idol/vidol-agent-sample-c`; שימוש מסחרי ושינויים מותרים לפי הרישיון שבקובץ). הז'קט, הפס בשיער, העיניים, הצעיף והחרב נוספו בקוד.
- תנועות: Quaternius Universal Animation Library (CC0), דרך HF `Sanami/open-vrma`.
- קפיצה (`49_04`): The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## מה השתנה בגרסה 4

כל שוט שיש בו דמות הוא עכשיו מונפש. נשארו כציורים רק תקריבי העיניים, השרשראות מול הירח, השמיים המתנפצים והסיום.

- `act3d/act9.js` (כולל את כל `act.js`): אבא (`dadh`, `hideh`), המפלצת על שלד אנושי (`beast1`, `beastf`, `beasts`, `beastc`, `beast2`, `faceh`), הזיכרון (`field`), הקהל (`crowdh`), היציאה מהאור (`inlight`). להריץ עם `JS=act9`. `SUB=3` מקצר את טשטוש התנועה בשוטים כבדים.
- `act3d/lip.json`: עוצמת הקול לכל פריים, לתנועת הפה.
- `mk4.py` בונה את העריכה; התוצאה ב-`edit4.json`.
- דמויות הקהל: AvatarSample_A של VRoid Project (npm `@v-idol/vidol-agent-sample-a`), לשמור כ-`a.vrm`. אותו רישיון חופשי.
