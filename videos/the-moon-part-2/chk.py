import librosa,sys
from faster_whisper import WhisperModel
M=WhisperModel('../tts/tts/fwt' if 0 else sys.argv[2],device='cpu',compute_type='int8',cpu_threads=2); x=librosa.load(sys.argv[1],sr=16000)[0]
for a in map(int,sys.argv[3].split(',')): print(a,' '.join(s.text for s in M.transcribe(x[a*16000:(a+12)*16000],language='en',condition_on_previous_text=False)[0]),flush=True)
