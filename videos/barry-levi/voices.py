"""Record new takes with VoxCPM2 (pip install voxcpm soundfile "torch==2.8.0" "torchaudio==2.8.0"; CPU is enough).
The narrator is a voice designed from a text description, kept in aud/ref-narrator.mp3. Takes land in out/takes;
listen, copy the best to aud/<id>.mp3 and put its word times in aud/words.json, then run build.sh."""
import os, sys, torch, soundfile as sf
from voxcpm import VoxCPM
REF, REF_TEXT = "aud/ref-narrator.mp3", "בעיר הזאת, כולם אוהבים את בארי לוי. חוץ ממני. איתי דהן."
L = {"town": "בעיר הזאת, כולם אוהבים את בארי לוי.", "me": "חוץ ממני. איתי דהן.",
     "love": "הסבתות אוהבות אותו. ראש העיר אוהב אותו.", "cat": "אפילו החתול שלי אוהב אותו!", "me2": "חוץ ממני.",
     "hass": "האאס! האאס! האאס!",  # the doubled letter keeps the open "a"
     "barry": "(A cheerful, warm and friendly young man, native Israeli Hebrew speaker, smiling, natural conversational voice, high and bright)איתי, אחי! אני דווקא אוהב אותך!"}
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False); os.makedirs("out/takes", exist_ok=True)
for k in sys.argv[1:] or L:
    for seed in range(1, 5):
        torch.manual_seed(seed)
        ref = {} if k == "barry" else dict(reference_wav_path=REF) if k == "hass" else dict(reference_wav_path=REF, prompt_wav_path=REF, prompt_text=REF_TEXT)
        sf.write(f"out/takes/{k}{seed}.wav", m.generate(text=L[k], cfg_value=2.0, inference_timesteps=20, **ref), m.tts_model.sample_rate)
