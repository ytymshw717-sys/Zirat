#!/bin/bash
# r.sh <edit> <render args...>
X=/tmp/claude-0/s/756413530612/scratchpad/anime_dl/expl; e=$1; shift
export VIDEO_CODEC=libx264
exec node render/render.mjs --page="app/amv.html?edit=$e" --flip=0 --w=1080 --h=1920 --fps=30 --mount=/audio=audio --mount=/core=$X/core --mount=/node_modules=$X/node_modules --chrome=/usr/bin/google-chrome "$@"
