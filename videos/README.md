# סרטוני קוביות (lemo-opuscar)

- `gravity-off/`: "What if gravity switched off", דקה, 1080x1920.
- `copy-machine/`: "The Copy Machine", שלוש דקות, 1080x1920.
- `in-this-town/`: "In This Town… Chapter 1: The Rules of the Town", כ-83 שניות, 1080x1920, 24 פריימים בשנייה.
- `in-this-town-2/`: פרק 2, "The Machine in the Tower", כ-116 שניות, אותה הפקה כמו `in-this-town` (מחליפים את שם התיקייה ב-`P`).
- `in-this-town-3/`: פרק 3, "The Grandfather", כ-106 שניות, אותה הפקה.
- `in-this-town-4/`: פרק 4, "The Other Dimension", כ-90 שניות, אותה הפקה.
- `in-this-town-5/`: פרק 5, "The Forgotten Boy", כ-86 שניות, אותה הפקה.
- `in-this-town-6/`: פרק 6, "The Last Crayon", כ-84 שניות, אותה הפקה.
- `in-this-town-7/`: פרק 7, "The Final Chapter", כ-109 שניות, אותה הפקה.
- `every-wish-comes-true/`: "Every wish comes true. Except mine", קומדיה קצרה באנגלית (כ-51 שניות) ובעברית (כ-54 שניות), מאותן סצנות.
- `blocky-test/`: קליפ הבדיקה הקצר.

הפקה מחדש של `gravity-off` או `copy-machine` (מחליפים את שם התיקייה ב-`P`) (הקול והווידאו נוצרים מהקוד ולא נשמרים ב-git):

```sh
sh .claude/skills/lemo-opuscar/scripts/setup.sh deps voice
P=$PWD/videos/gravity-off; LIB=~/lemo-opuscar; PY=$LIB/.venv/bin/python
cd $P && python3 voice.py && $PY $LIB/core/tts/tts.py lines.json voice && python3 timeline.py && $PY mix.py
cd $LIB && LEMO_ANGLE=swiftshader PLAYWRIGHT_CHROME=/opt/pw-browsers/chromium \
  node core/render/video.mjs $P --fps 30 --workers 4 --size 1080x1920 --out $P/out/video.mp4
ffmpeg -i $P/out/video.mp4 -i $P/mix.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -pix_fmt yuv420p -crf 19 -c:a aac -b:a 192k -movflags +faststart $P/out/final.mp4
```

התסריט ב-`script.py`, הסצנות ב-`film.js`. הגופן: Rubik (OFL, ראו `RUBIK-LICENSE.txt`).

המונה שבראש המסך מוסתר ב-`index.html` (`#h{display:none}`).

## in-this-town

הקול כאן הוא edge-tts (צריך גישה ל-`speech.platform.bing.com`), וכל השלבים אחרת כמעט זהים:

```sh
P=$PWD/videos/in-this-town; LIB=~/lemo-opuscar; PY=$LIB/.venv/bin/python
export SSL_CERT_FILE=/root/.ccr/ca-bundle.crt  # רק בסביבת הענן
cd $P && $PY voice.py && $PY timeline.py && $PY mix.py
cd $LIB && LEMO_ANGLE=swiftshader PLAYWRIGHT_CHROME=/opt/pw-browsers/chromium \
  node core/render/video.mjs $P --fps 24 --workers 4 --size 1080x1920 --out $P/out/video.mp4
```

ואז אותה פקודת `ffmpeg` שלמעלה. `film.js`: הסצנות, `folk.js`: הדמויות, `world.js`: העיר, `cine.js`: עומק שדה, זוהר וצבע.
- `message-from-tomorrow/`: "Message From Tomorrow", תוכנית לאנימה קצרה באנגלית (32 שניות) למיומנות make-an-anime. עדיין לא הופקה.
- `the-moon-opened-its-eye/`: "The Moon Opened Its Eye", אנימה קצרה באנגלית (62 שניות), עם המיומנויות Anime AMV Maker ו־Explainer Video. הוראות ב־README שבתיקייה.
- `the-moon-part-2/`: "The Moon Opened Its Eye" חלק 2, אנימה באנגלית (66 שניות) עם הנפשה אמיתית לכל שוט ופסקול מקורי. הוראות ב־README שבתיקייה.
