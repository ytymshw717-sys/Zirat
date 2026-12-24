#!/bin/sh
# One command: soundtrack -> frames -> finished vertical video. LIB = the lemo-opuscar library folder.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}
cd "$HERE"; mkdir -p out; [ -n "$SKIP_AUDIO" ] || python3 audio.py
cd "$LIB"; node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
ffmpeg -v error -y -i "$HERE/out/video.mp4" -i "$HERE/out/mix.wav" -map 0:v -map 1:a -c:v libx264 -crf 19 -preset fast -pix_fmt yuv420p \
 -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$HERE/barry-levi.mp4"
