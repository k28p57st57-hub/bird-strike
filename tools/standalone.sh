#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [ $# -ne 1 ]; then echo 'Usage: ESBUILD=/path/to/esbuild tools/standalone.sh /path/to/output.html' >&2; exit 2; fi
tmp="$(mktemp)"; trap 'rm -f "$tmp"' EXIT
"${ESBUILD:-esbuild}" dist/main.js --bundle --format=iife --minify --legal-comments=inline --target=safari16.4 --outfile="$tmp"
python3 - "$tmp" "$1" <<'PY'
from pathlib import Path
from sys import argv
p=Path('dist')
html=(p/'index.html').read_text()
css=(p/'style.css').read_text()
src=Path(argv[1]).read_text().replace('</script','<\\/script')
html=html.replace('<link rel="stylesheet" href="./style.css?v=16">','<style>'+css+'</style>')
html=html.replace('<script type="module" src="./main.js?v=16"></script>','<script>'+src+'</script>')
Path(argv[2]).write_text(html)
PY
