cd "$(dirname "$0")"; export GL=swiftshader; rm -f parts/*
i=0; for r in "0 11.5" "11.5 23" "23 33.8" "33.8 99"; do set -- $r; node render.mjs video parts/$i.mp4 30 $1 $2 > parts/$i.log 2>&1 & i=$((i+1)); done; wait
for i in 0 1 2 3; do echo "file '$i.mp4'"; done > parts/l.txt
ffmpeg -v error -y -f concat -safe 0 -i parts/l.txt -c copy silent.mp4
ffmpeg -v error -y -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -vf scale=1080:1920:flags=lanczos,unsharp=5:5:0.4 -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5" -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest talking-gum.mp4
grep -h pageerror parts/*.log; ls -la *.mp4
