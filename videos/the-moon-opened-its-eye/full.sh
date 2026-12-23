cd /tmp/claude-0/s/756413530612/scratchpad/moon
N=$(python3 -c "import json;print(int(json.load(open('audio/film.json'))['duration']*30))"); K=$(( (N+3)/4 )); rm -f out/c?.mp4
for i in 0 1 2 3; do F=$K; [ $i = 3 ] && F=$((N-3*K)); ./r.sh film --mode=video --start=$((i*K)) --frames=$F --cq=15 --out=out/c$i.mp4 > out/c$i.log 2>&1 & done; wait
for i in 0 1 2 3; do echo "file 'c$i.mp4'"; done > out/l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/l.txt -i audio/final.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 22 -maxrate 3000k -bufsize 6000k -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest out/The-Moon-Opened-Its-Eye-EN-v2.mp4
tail -qn1 out/c?.log; ls -la out/*EN-v2.mp4; ffprobe -v error -show_entries format=duration out/*EN-v2.mp4
