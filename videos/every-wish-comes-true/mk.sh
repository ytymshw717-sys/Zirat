# mk.sh lang outdir
W=$(cd "$(dirname "$0")" && pwd); d=$2; mkdir -p $d; cp -r $W/{kit,folk,world,cine,film}.js $W/fonts $d/; cp $W/tl_$1.js $d/tl.js
[ $1 = he ] && sed 's/@COM/תגובה/;s/@FOL/לעקוב/;s/@DIR/rtl/' $W/index.tpl > $d/index.html || sed 's/@COM/COMMENT/;s/@FOL/FOLLOW/;s/@DIR/ltr/' $W/index.tpl > $d/index.html
