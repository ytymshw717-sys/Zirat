# In this town, every wish comes true. Except mine.

A bright, fast comedy, about 51 seconds in English and 54 in Hebrew, built from one set of scenes.
Everyone in town gets what they wish for; the narrator is the tired man at the Wish Department who
has to make it happen. A dog, a much bigger dog, all of the hair, two Tuesdays (in Hebrew, two
Mondays) and a cat as mayor. Then one pink envelope: a child wishes the wish guy a day off. He sleeps.
In the morning a million wishes come through the door. The last stamp leads back into the first shot.

## Build
1. `python build.py en -v` (or `he`) cuts the recorded takes in `takes/` into lines and makes `tl_<lang>.json` / `.js`.
   The narrator is a designed voice (VoxCPM2, open weights, from a written description, not a real person);
   `takes/voice_seed.wav` is the voice, the `.json` files are word times. A text change needs a new take.
2. `python mix.py en` makes the soundtrack, `mix_en.wav`.
3. `bash mk.sh en <folder>` gathers a page to render; render it with lemo-opuscar's
   `core/render/video.mjs <folder> --fps 24 --size 1080x1920 --out video.mp4`, then add the soundtrack.
