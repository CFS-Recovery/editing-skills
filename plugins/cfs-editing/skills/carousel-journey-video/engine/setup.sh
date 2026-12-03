#!/bin/bash
# Team computer setup for the journey video engine (cfs-editing plugin). Miguel's Mac never needs it.
#   JV_ROOT=<working folder>/journey-videos bash <engine>/setup.sh
# Makes the folders, installs puppeteer-core into $JV_ROOT/node_modules (the engine's pinned version),
# and checks node, python modules, ffmpeg, ffprobe and Chrome. Safe to re-run, for example after a plugin update.
set -e
[ -n "${JV_ROOT:-}" ] || { echo "Set JV_ROOT to your journey-videos working folder first."; exit 1; }
mkdir -p "$JV_ROOT"
. "$(dirname "$0")/env.sh"
mkdir -p "$JV/_incoming" "$JV/sources" "$JV/work" "$JV/out" "$JV/ftc/copy"
bad=0; ok() { echo "ok      $1"; }; miss() { echo "MISSING $1"; bad=1; }

if command -v node >/dev/null 2>&1; then
  v=$(node -p 'process.versions.node.split(".")[0]')
  [ "$v" -ge 18 ] && ok "node $(node -v)" || miss "node 18 or newer (you have $(node -v)). Install the LTS from https://nodejs.org"
else miss "node. Install the LTS from https://nodejs.org (Windows: winget install -e --id OpenJS.NodeJS.LTS)"; fi

if [ "$bad" = 0 ]; then
  cp "$E/package.json" "$E/package-lock.json" "$JV/"
  if [ -d "$JV/node_modules/puppeteer-core" ] && cmp -s "$E/package-lock.json" "$JV/node_modules/.package-lock-src" 2>/dev/null; then
    ok "puppeteer-core (already installed)"
  else
    (cd "$JV" && npm ci --no-audit --no-fund --loglevel=error) && cp "$E/package-lock.json" "$JV/node_modules/.package-lock-src" \
      && ok "puppeteer-core installed in $JV/node_modules" || miss "puppeteer-core (npm ci failed, see above)"
  fi
fi

if "$PY" -c 'import numpy, scipy, PIL' >/dev/null 2>&1; then ok "python modules ($PY: numpy, scipy, pillow)"
else miss "python modules. Run: $PY -m pip install numpy scipy pillow"; fi

for t in ffmpeg ffprobe; do
  command -v "$t" >/dev/null 2>&1 && ok "$t" || miss "$t. Mac: brew install ffmpeg. Windows: winget install -e --id Gyan.FFmpeg, then restart Claude Code"
done

c=$(node -e "process.stdout.write(require(process.argv[1])())" "$E/chrome.js" 2>/dev/null) && ok "browser: $c" || miss "Google Chrome. Install it, or set CHROME to its full path"

echo
[ "$bad" = 0 ] && echo "SETUP OK: $JV" || { echo "SETUP NOT DONE: install what's MISSING, then run this again."; exit 1; }
