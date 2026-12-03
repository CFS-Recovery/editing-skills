# Shared setup for build.sh, build_variant.sh, remux_audio.sh and setup.sh. Sourced, never run on its own.
#
# Miguel's Mac: set nothing. work/ and out/ sit next to engine/, exactly as before.
# Team computer (cfs-editing plugin): the engine stays in the plugin folder and is never edited.
#   JV_ROOT = the editor's own journey-videos folder, where sources/, work/, out/ and node_modules/ live.
E="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
JV="${JV_ROOT:-$(cd "$E/.." && pwd)}"

# Windows (Git Bash): use C:/... paths, which bash, node, python and ffmpeg all read the same way.
case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) WIN=1 ;; *) WIN=0 ;; esac
if [ "$WIN" = 1 ] && command -v cygpath >/dev/null 2>&1; then E="$(cygpath -m "$E")"; JV="$(cygpath -m "$JV")"; fi

# Python: python3 on a Mac. On Windows python3 is often a Microsoft Store stub, so test that it runs.
if [ -z "${PY:-}" ]; then
  for c in python3 python; do if "$c" -c 'import sys' >/dev/null 2>&1; then PY="$c"; break; fi; done
fi
[ -n "${PY:-}" ] || { echo "Python not found. Mac: install Python 3. Windows: winget install -e --id Python.Python.3.12"; exit 1; }

# puppeteer-core: engine/node_modules on Miguel's Mac; $JV/node_modules on a team computer (setup.sh installs it).
[ -d "$E/node_modules/puppeteer-core" ] || export NODE_PATH="$JV/node_modules"

# ffprobe: $FFPROBE if set, then the copy Miguel's Mac has always used, then whatever is on PATH.
if [ -z "${FFPROBE:-}" ]; then
  FFPROBE="$JV/../CFS-RECOVERY/marketing/hyperframes-promos/node_modules/@ffprobe-installer/darwin-arm64/ffprobe"
  [ -x "$FFPROBE" ] || FFPROBE="$(command -v ffprobe || echo ffprobe)"
fi

# The page loads fonts, grain and logo from <client>/assets. Mac: a symlink. Windows: a copy (Git Bash can't make symlinks by default).
link_assets() {
  if [ "$WIN" = 1 ]; then rm -rf "$1/assets"; cp -R "$E/assets" "$1/assets"
  else ln -sfn "$E/assets" "$1/assets"; fi
}
