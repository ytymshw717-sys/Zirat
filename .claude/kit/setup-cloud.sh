#!/usr/bin/env bash
# Light setup for Claude Code cloud sessions: three.js + font only, and the Playwright
# that is already installed there (setup.sh would download another browser).
set -euo pipefail
KIT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PW=$(node -p "require('path').dirname(require.resolve('playwright/package.json'))")
mkdir -p "$KIT/node_modules"
npm install --prefix "$KIT/node_modules/.tmp" --silent --no-audit --no-fund three@0.169.0 @fontsource/montserrat@5.1.0
for p in three @fontsource; do rm -rf "${KIT:?}/node_modules/$p"; mv "$KIT/node_modules/.tmp/node_modules/$p" "$KIT/node_modules/$p"; done
rm -rf "$KIT/node_modules/.tmp"
ln -sfn "$PW" "$KIT/node_modules/playwright"
echo "ready: render with GL=swiftshader"
