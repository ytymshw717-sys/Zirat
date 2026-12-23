"""Local Hebrew voices. Chatterbox (MIT) speaks, faster-whisper (MIT) checks each take and gives word times.
   make.py refs          build one synthetic reference voice per character (no real person's voice)
   make.py say 0,1 3     3 takes of lines 0 and 1
   make.py pick          choose the clearest take of every line -> audio/lines/N.wav + words.json"""
import sys,os,json,re,subprocess,glob,difflib
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); L=json.load(open('voice/lines.json')); T='voice/takes'; os.makedirs(T,exist_ok=True)
CH={'limi':(-1.5,.55,.45),'berry':(5,.75,.4),'peach':(2.5,.65,.4)}   # semitones for the reference voice, exaggeration, cfg
norm=lambda s:re.sub(r'[^א-ת ]','',re.sub(r'[\u0591-\u05c7]','',s))
def tts():
    import torch; torch.set_num_threads(int(os.environ.get('THREADS','2'))); from chatterbox.mtl_tts import ChatterboxMultilingualTTS as C
    return C.from_pretrained('cpu'),torch
def save(w,p,sr): import soundfile as sf; sf.write(p,w.squeeze().cpu().numpy(),sr)
a=sys.argv
if a[1]=='refs':
    m,torch=tts(); torch.manual_seed(3); save(m.generate('שָׁלוֹם לְכֻלָּם, אֵיזֶה יוֹם יָפֶה הַיּוֹם. בּוֹאוּ נֵצֵא הַחוּצָה וּנְסַפֵּר סִיפּוּר קָצָר וּמַצְחִיק.','he',exaggeration=.6),f'{T}/ref.wav',m.sr)
    for k,(st,_,_) in CH.items(): subprocess.run(['ffmpeg','-v','error','-y','-i',f'{T}/ref.wav','-af',f'rubberband=pitch={2**(st/12)}',f'voice/ref-{k}.wav'],check=True)
if a[1]=='say':
    m,torch=tts(); o=int(a[4]) if len(a)>4 else 0
    for i in map(int,a[2].split(',')):
        for s in range(o,o+int(a[3])):
            p=f'{T}/{i}-{s}.wav'
            if os.path.exists(p): continue
            _,ex,cf=CH[L[i]['who']]; torch.manual_seed(100*i+s); save(m.generate(L[i]['say'],'he',audio_prompt_path=f"voice/ref-{L[i]['who']}.wav",exaggeration=ex,cfg_weight=cf),p,m.sr); print('take',i,s,flush=True)
if a[1]=='pick':
    import shutil; from faster_whisper import WhisperModel; W=WhisperModel(os.environ.get('WHISPER','small'),device='cpu',compute_type='int8',cpu_threads=4); os.makedirs('audio/lines',exist_ok=True); out=[]
    for i,l in enumerate(L):
        best=None
        for p in sorted(glob.glob(f'{T}/{i}-*.wav')):
            sg,_=W.transcribe(p,language='he',word_timestamps=True,beam_size=5,condition_on_previous_text=False); ws=[w for s in sg for w in s.words]; h=' '.join(norm(w.word).strip() for w in ws); r=difflib.SequenceMatcher(None,h.replace(' ',''),norm(l['text']).replace(' ','')).ratio()-.02*max(0,(ws[-1].end-ws[0].start)-len(l['text'])*.11); print(i,p[-7:-4],round(r,2),h)
            if best is None or r>best[0]: best=(r,p,[[w.word.strip(),round(w.start,2),round(w.end,2)] for w in ws])
        shutil.copy(best[1],f'audio/lines/{i}.wav'); out.append({**l,'score':round(best[0],2),'take':best[1],'heard':best[2]})
    json.dump(out,open('audio/words.json','w'),ensure_ascii=False,indent=1)
