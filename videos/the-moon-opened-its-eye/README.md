# The Moon Opened Its Eye

סרטון אנכי באנגלית, 62 שניות. הכול מצויר בקוד, בלי שירותים בתשלום.

- **Anime AMV Maker** (MIT): מנוע העריכה, הקרבות והמוזיקה. `app/moonfilm.js` הוא הסצנות שנכתבו לסרטון.
- **Explainer Video** (MIT): במת ה־Three.js שעליה בנויה העיר, `app/city3d.js`.
- הקריינות: VoxCPM2, קול שתוכנן מתיאור ולא של אדם אמיתי. ההקלטות ב־`voice/`; הקריין העמוק (גרסה 2) נוצר עם `voice/deep/`.

## הפקה מחדש
1. `git clone https://github.com/doorlessai/explainer-video` ואז `npm install` בתוכו; לעדכן את הנתיב `X` ב־`r.sh` ואת הנתיב ב־`full.sh`.
2. `node tools/sfx_out.mjs` ואז `node tools/track.mjs --bpm=132 --seed=3 --out=audio/m3`.
3. `python arrange.py` (דורש numpy, scipy, soundfile): מתזמן תמונות, כתוביות וסאונד לפי הקריינות.
4. `bash full.sh`.

הבהובים: נמדדו לכל היותר 2.5 בשנייה. בסצנת הברק הוסר ההבהוב המקורי של המנוע.
