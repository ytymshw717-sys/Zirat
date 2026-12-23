rm -f out/p*.mp4; for i in 0 1 2 3; do ../draw/e/bin/python comp.py edit.json out/p$i.mp4 $i/4 & done; wait
for i in 0 1 2 3; do echo "file p$i.mp4"; done > out/l.txt
D=$(python3 -c "import json;print(json.load(open('edit.json'))['dur'])")
ffmpeg -v error -y -f concat -safe 0 -i out/l.txt -i out/final.wav -c:v libx264 -preset medium -crf 20 -maxrate 4200k -bufsize 8400k -pix_fmt yuv420p -profile:v high -c:a aac -b:a 192k -ar 48000 -t $D -movflags +faststart out/part2.mp4; ls -la out; echo FEND
