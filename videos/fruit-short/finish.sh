#!/bin/bash
# frames/*.png (Blender) -> assets/scene.mp4 -> GiveMotion check + render -> out/fruit-short.mp4
cd "$(dirname "$0")"; set -e
ffmpeg -v error -y -framerate 24 -i frames/%05d.png -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.5" -c:v libx264 -preset medium -crf 14 -pix_fmt yuv420p assets/scene.mp4
npx givemotion check index.html; mkdir -p out
npx givemotion render index.html -o out/fruit-short.mp4 --quality high
