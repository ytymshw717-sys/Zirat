export NODE_PATH=$(npm root -g); l=""; for a in "$@"; do s=${a%%:*}; n=${a##*:}; rm -rf o/$s; ( STEP=$(( (n-1)/${K:-6} )) timeout 112 node r.js $s 24 $n ${W:-288} ${H:-512} o/$s; ffmpeg -v error -y -i o/$s/%04d.jpg -vf "tile=${T:-7x1}" -frames:v 1 o/$s.jpg ) & l="$l o/$s.jpg"; done; wait
../../draw/e/bin/python -c "
import cv2,numpy as np,sys; cv2.imwrite('o/a.jpg',np.vstack([cv2.imread(f) for f in sys.argv[1:]]))" $l
