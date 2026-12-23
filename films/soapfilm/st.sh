cd "$(dirname "$0")"; rm -rf stills; for r in $1; do timeout 220 ${PY:-python} film.py stills $r stills ${3:-324} 8 2>&1 | grep -E '^F|Error|error|line ' & done; wait
montage stills/*.png -tile ${2:-7x} -geometry +3+3 -quality 92 sheet.jpg
