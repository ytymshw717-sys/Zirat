# The Moon Opened Its Eye, חלק 2

אנימה באנגלית, 66 שניות, 1080x1920, 24fps. הכול נוצר מקומית בכלים חינמיים; המודלים והסרטון עצמו לא שמורים כאן.

1. `draw/`: איורים. Animagine XL 4.0 עם SDXL-Lightning (8 צעדים, cfg 2). `gen.py s1.json lightning art`, ואז `pre.py`, `s3.json`, `s4.json`.
2. `wan/`: הנפשה. Wan2.2-TI2V-5B-Turbo, 4 צעדים. `vid.py all.json clips`, ואז `tae.py clips taew2_2.safetensors`. להריץ לבד, כי הזיכרון מתמלא.
3. `up.py`: חידוד ל-1080x1920 עם realesr-animevideov3.
4. `gen.py`, `tidy.py`: הקריינות (VoxCPM2). המילים ב-`lines.py`.
5. `music/`: פסקול מקורי (ACE-Step 1.5 turbo). `dl.sh` מוריד, `music.py j.json` מלחין.
6. `arrange.py`: תזמון ומיקס (`tl.py` שוטים וכתוביות, `snd.py` מוזיקה ואפקטים), יוצא `edit.json` ו-`out/final.wav`.
7. `full.sh`: הרכבה סופית עם `comp.py`.

הנתיבים יחסיים לתיקיית עבודה עם `moon2/`, `draw/`, `wan/`, `ace/`, `tts/` ו-`moon/` (חלק 1) זו לצד זו.
