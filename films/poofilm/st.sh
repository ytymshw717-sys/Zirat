# usage: st.sh "t1,t2 t3,t4" -> renders in parallel, makes sheet
cd "$(dirname "$0")"; rm -rf stills; mkdir stills; for r in $1; do GL=swiftshader timeout 170 node render.mjs stills $r stills 2>&1 | grep -vE 'GPU stall|^still' & done; wait
cd stills; for f in t_*.png; do mv $f $(printf '%07.2f' $(echo $f | sed 's/t_//;s/.png//')).png; done; montage *.png -tile ${2:-7x} -geometry 340x+3+3 -quality 92 ../sheet.jpg; ls | wc -l
