#!/usr/bin/env bash
# Exports an HTML document to PDF with headless Edge/Chrome (Mermaid diagrams need internet).
# Usage: ./scripts/export-pdf.sh rapport/rapport.html rapport/rapport.pdf
set -euo pipefail
src="$1"; out="$2"
browser="${BROWSER_BIN:-}"
for candidate in "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" "/c/Program Files/Google/Chrome/Application/chrome.exe" "$(command -v google-chrome chromium 2>/dev/null | head -1)"; do
  [ -z "$browser" ] && [ -n "$candidate" ] && [ -x "$candidate" ] && browser="$candidate"
done
[ -n "$browser" ] || { echo "Edge/Chrome not found; set BROWSER_BIN" >&2; exit 1; }
to_url() { command -v cygpath >/dev/null && echo "file:///$(cygpath -m "$(realpath "$1")")" || echo "file://$(realpath "$1")"; }
to_path() { command -v cygpath >/dev/null && cygpath -w "$1" || echo "$1"; }
"$browser" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=10000 \
  --print-to-pdf="$(to_path "$(realpath -m "$out")")" "$(to_url "$src")" 2>/dev/null
echo "Wrote $out"
