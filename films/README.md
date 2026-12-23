# סרטונים שנבנו בקוד

| תיקייה | סרטון | מנוע |
|---|---|---|
| `gumfilm` | מה קורה אם בולעים מסטיק | three.js |
| `poofilm` | המסע של קקי (עם סיום לייק ועוקב) | three.js |
| `soapfilm` | החיים של הסבון | Blender Cycles (`bpy`) |

קובצי ה-mp4 לא שמורים כאן כי הם גדולים. אפשר ליצור אותם מחדש מהקוד. הקולות (mp3) שמורים.

## הכנה
- צריך ffmpeg, Node ו-Python 3.13.
- קול וסאונד: `pip install edge-tts numpy`.
- three.js: להריץ `.claude/kit/setup-cloud.sh`, ואז בתוך תיקיית הסרטון `ln -s ../../.claude/kit/node_modules node_modules`.
- Blender: `pip install bpy==5.3.1 numpy` (בערך 430MB).

## סדר העבודה (בתוך תיקיית הסרטון)
1. `python voice.py` יוצר קולות (צריך אינטרנט ומשתנה `HTTPS_PROXY`). אפשר לדלג, כי הקולות שמורים.
2. `python audio.py` יוצר תזמון וכתוביות.
3. `python sfx.py` יוצר אפקטים ומוזיקה (`audio/mix.wav`).
4. רינדור:
   - `gumfilm`, `poofilm`: `bash full.sh`.
   - `soapfilm`: `python film.py run 0 99999` (בערך שעתיים על 4 ליבות, ממשיך מאיפה שנעצר), אחר כך `mkdir -p fontd && cp cap.ttf fontd/`, `python finish.py`, `bash finish.sh`.

תמונת בדיקה מסרטון הסבון: `python film.py stills 1.5,20 stills 324 8`.

ב-`poofilm`, הקובץ `cta.sh` מרנדר רק את הסיום ומחבר לסרטון קיים. כדי ליצור הכול מאפס מספיק `full.sh`.

הגופן Heebo מופץ ברישיון SIL OFL 1.1, ראו `HEEBO-FONT-LICENSE.txt`.
