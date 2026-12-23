#!/bin/bash
set -e
mkdir -p dist
unzip -o ../browser-download-*.zip -d dist
cp ../visitor-stats.js dist/
python3 - <<'PY'
from pathlib import Path
p = Path('dist/index.html')
s = p.read_text()
tag = '<script src="/visitor-stats.js" defer></script>'
if 'visitor-stats.js' not in s:
    s = s.replace('</body>', tag + '</body>')
    p.write_text(s)
Path('dist/_headers').write_text('/*\n  X-Robots-Tag: noindex\n')
PY
