cd "$(dirname "$0")"; export GL=swiftshader; rm -f parts/*; i=0
for r in "50.6 52.1" "52.1 53.6" "53.6 55.1" "55.1 99"; do set -- $r; node render.mjs video parts/$i.mp4 30 $1 $2 > parts/$i.log 2>&1 & i=$((i+1)); done; wait
for i in 0 1 2 3; do echo "file '$i.mp4'"; done > parts/l.txt; ffmpeg -v error -y -f concat -safe 0 -i parts/l.txt -c copy parts/tail.mp4
M=$(ffmpeg -hide_banner -i audio/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | python3 -c "import sys,json;s=sys.stdin.read();j=json.loads(s[s.rindex('{'):s.rindex('}')+1]);print(f\"measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}\")")
ffmpeg -v error -y -i silent_v1.mp4 -i parts/tail.mp4 -i audio/mix.wav -filter_complex "[0:v]trim=end_frame=1518,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[v]" -map "[v]" -map 2:a -r 30 -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5:LRA=11:$M" -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest talking-poop.mp4
ffmpeg -v error -y -i talking-poop.mp4 -vf scale=720:-2 -c:v libx264 -crf 25 -preset fast -c:a copy -movflags +faststart talking-poop-small.mp4
grep -h pageerror parts/*.log; ls -la *.mp4
