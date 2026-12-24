# rs.sh shot frames : full-quality render (one process) + check
export NODE_PATH=$(npm root -g); rm -rf f/$1; JS=${JS:-act} node r.js $1 60 $2 1080 1920 f/$1 > f_$1.log 2>&1; tail -n1 f_$1.log
