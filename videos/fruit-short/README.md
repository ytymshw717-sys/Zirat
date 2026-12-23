# סרטון פירות תלת־ממדי לטיקטוק ולשורטס

הכול חינמי ורץ על המחשב, בלי מנוי ובלי מפתחות. האינטרנט נחוץ רק להתקנה ולהורדת מודל הקול בפעם הראשונה.

| שלב | כלי | רישיון |
|---|---|---|
| דמויות וסצנות | Blender (`bpy`) | GPL (הסרטון שלכם) |
| קולות בעברית | Chatterbox Multilingual | MIT |
| בדיקת הקולות וזמני המילים | faster-whisper | MIT |
| עריכה, כתוביות, בדיקה ו־MP4 | GiveMotion | MIT |
| מוזיקה ואפקטים | נוצרים בקוד (`audio/build.py`) | שלכם |

## התקנה (פעם אחת)
```bash
npm install
uv venv --python 3.11 venv-voice   && uv pip install --python venv-voice/bin/python chatterbox-tts faster-whisper "setuptools<81"
uv venv --python 3.13 venv-blender && uv pip install --python venv-blender/bin/python bpy numpy
```
צריך גם ffmpeg ו־Chrome. בדיקה: `npx givemotion doctor`.

## סרטון חדש
1. משנים את הדיאלוג ב־`voice/lines.json` (`text` לכתוביות, `say` עם ניקוד לקול).
2. מוחקים את `voice/takes` ומריצים `PY=venv-voice/bin/python bash voice/all.sh`, ואז `venv-voice/bin/python audio/build.py`.
3. משנים את הסצנות ב־`blender/scenes.py`. תמונות בדיקה: `venv-blender/bin/python blender/scenes.py stills 1,5,9 st 324 8`.
4. רינדור מלא: `venv-blender/bin/python blender/scenes.py run 0 99999`. אפשר לעצור ולהמשיך. אם משנים סצנה, מוחקים קודם את התמונות שלה מ־`frames/`.
5. `bash finish.sh`, והסרטון ב־`out/fruit-short.mp4`.

שבירת הכתוביות (`BR`), הכותרת ומסך הסיום נמצאים ב־`index.html`. אורך הסרטון (`data-duration`) צריך להתאים ל־`DUR` ש־`audio/build.py` מדפיס.
