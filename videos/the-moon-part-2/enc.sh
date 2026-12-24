# enc.sh framesdir name [first]
ffmpeg -v error -y -framerate 60 -start_number ${3:-0} -i ../glb/v2/f/$1/%04d.jpg -c:v libx264 -crf 11 -preset veryfast -threads 2 -pix_fmt yuv420p hi/$2.mp4
