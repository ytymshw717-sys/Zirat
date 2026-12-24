( EMB=emb3.pt ../draw/e/bin/python vid.py redo2.json clips5; ../draw/e/bin/python tae.py clips5 m/taew2_2.safetensors && cp clips5/flash.mp4 clips3/flash.mp4; echo FLASHDONE ) > redo2.log 2>&1
cd ../moon3
N=$(../draw/e/bin/python -c "import json;print(' '.join(dict.fromkeys(s['clip'] for s in json.load(open('edit.json'))['shots'])))"); set -- $N
( T=2 ../draw/e/bin/python up.py $(for i in $(seq 1 2 $#); do echo ../wan/clips3/${!i}.mp4; done) > up1.log 2>&1 ) &
( T=2 ../draw/e/bin/python up.py $(for i in $(seq 2 2 $#); do echo ../wan/clips3/${!i}.mp4; done) > up2.log 2>&1 ) &
wait
for k in 0 1 2 3; do ( l=""; for i in $(seq $((k+1)) 4 $#); do l="$l ${!i}"; done; ../draw/e/bin/python interp.py $l > in$k.log 2>&1 ) & done; wait
echo FIN > fin.log
