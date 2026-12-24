for i in ${P:-0 1 2 3}; do ../draw/e/bin/python comp.py edit.json out/p$i.mp4 $i/4 & done; wait
for i in 0 1 2 3; do echo "file p$i.mp4"; done > out/l.txt
D=$(python3 -c "import json;print(json.load(open('edit.json'))['dur'])")
X="-v error -y -f concat -safe 0 -i out/l.txt"; V="-c:v libx264 -preset slow -b:v 3050k -maxrate 7500k -bufsize 9000k -pix_fmt yuv420p -profile:v high"
ffmpeg $X $V -pass 1 -passlogfile out/pl -an -f null - && ffmpeg $X -i out/final.wav $V -pass 2 -passlogfile out/pl -c:a aac -b:a 160k -ar 48000 -t $D -movflags +faststart out/part2.mp4
ls -la out; echo FEND
