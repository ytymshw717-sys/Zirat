#!/bin/bash
# all voices, start to finish. PY = python with chatterbox-tts and faster-whisper
cd "$(dirname "$0")/.."; PY=${PY:-python3}; set -e
[ -f voice/ref-limi.wav ] || THREADS=4 $PY voice/make.py refs
THREADS=2 $PY voice/make.py say 0,1,2,3 ${TAKES:-3} & A=$!
THREADS=2 $PY voice/make.py say 6,5,4 ${TAKES:-3} & B=$!
wait $A; wait $B; $PY voice/make.py pick; echo VOICES_DONE
