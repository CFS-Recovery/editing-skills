#!/bin/bash
# Team computer setup for the CFS Recovery Remotion project (cfs-editing plugin). Miguel's Mac never needs it:
# it works in marketing/remotion-motion-graphics directly.
#   bash <skill folder>/remotion/setup.sh <working folder>/cfs-remotion
# Copies the shipped code and brand files into the project folder. Your own src/shorts/<slug>*, src/ads/<slug>*,
# public/<slug>/, copy/ and out/ files are never touched. Runs npm ci when the dependencies changed, fetches
# Remotion's browser, and checks ffmpeg, Python modules and Whisper. Safe to re-run, for example after a plugin update.
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"; DEST="${1:?usage: setup.sh <working folder>/cfs-remotion}"
mkdir -p "$DEST"; DEST="$(cd "$DEST" && pwd)"
[ "$SRC" != "$DEST" ] || { echo "Give a project folder in your working folder, not the plugin folder."; exit 1; }
cp -R "$SRC/." "$DEST/"
mkdir -p "$DEST/public" "$DEST/out" "$DEST/copy"
cd "$DEST"
bad=0; ok() { echo "ok      $1"; }; miss() { echo "MISSING $1"; bad=1; }

if command -v node >/dev/null 2>&1 && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 18 ]; then
  ok "node $(node -v)"
  if [ -d node_modules/remotion ] && cmp -s package-lock.json node_modules/.package-lock-src 2>/dev/null; then
    ok "npm packages (already installed)"
  else
    npm ci --no-audit --no-fund --loglevel=error && cp package-lock.json node_modules/.package-lock-src \
      && ok "npm packages installed" || miss "npm packages (npm ci failed, see above)"
  fi
  [ "$bad" = 0 ] && { npx remotion browser ensure >/dev/null 2>&1 && ok "Remotion browser" || miss "Remotion browser (run: npx remotion browser ensure)"; }
else
  miss "node 18 or newer. Install the LTS from https://nodejs.org (Windows: winget install -e --id OpenJS.NodeJS.LTS)"
fi

PY=""; for c in python3 python; do if "$c" -c 'import sys' >/dev/null 2>&1; then PY="$c"; break; fi; done
if [ -z "$PY" ]; then miss "Python. Mac: install Python 3. Windows: winget install -e --id Python.Python.3.12"
else
  "$PY" -c 'import numpy, PIL' >/dev/null 2>&1 && ok "python modules ($PY: numpy, pillow)" || miss "python modules. Run: $PY -m pip install numpy pillow"
  if command -v mlx_whisper >/dev/null 2>&1 || [ -x "$HOME/Library/Python/3.9/bin/mlx_whisper" ]; then ok "whisper (mlx_whisper)"
  elif "$PY" -c 'import faster_whisper' >/dev/null 2>&1; then ok "whisper (faster-whisper)"
  else miss "whisper. Apple Silicon Mac: $PY -m pip install mlx-whisper. Windows or Intel Mac: $PY -m pip install faster-whisper"; fi
fi

for t in ffmpeg ffprobe; do
  command -v "$t" >/dev/null 2>&1 && ok "$t" || miss "$t. Mac: brew install ffmpeg. Windows: winget install -e --id Gyan.FFmpeg, then restart Claude Code"
done

echo
[ "$bad" = 0 ] && echo "SETUP OK: $DEST" || { echo "SETUP NOT DONE: install what's MISSING, then run this again."; exit 1; }
