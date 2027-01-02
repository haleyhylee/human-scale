#!/bin/bash
# Join src/ into the published index.html (the same way build.ps1 does), then syntax-check the module script.
# The <head> (title, description, link-preview tags, icon, fonts) is kept from the current index.html.
# Usage: tools/build.sh            (run from anywhere; paths are relative to the repository)
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CHECK="$(mktemp --suffix=.mjs)"
trap 'rm -f "$CHECK"' EXIT
python3 - "$ROOT" "$CHECK" <<'PY'
import os, sys
root, check = sys.argv[1], sys.argv[2]
src = os.path.join(root, 'src')
read = lambda p: open(p, encoding='utf-8', newline='').read()
parts = ['p2.js', 'p2b.js', 'p2c.js', 'p8n.js', 'p3.js', 'p3b.js', 'p3c.js', 'p3k.js','p3n.js', 'p3p.js', 'p3q.js', 'p3r.js', 'p3s.js', 'p3an.js', 'p3t.js', 'p3u.js', 'p3v.js', 'p3w.js', 'p3x.js', 'p3y.js', 'p3z.js', 'p3aa.js', 'p3ab.js', 'p3ac.js', 'p3ad.js', 'p3ae.js', 'p3af.js', 'p3car.js', 'p3cs.js', 'p3bv.js', 'p3bt.js', 'p3tl.js', 'p3sd.js', 'p3bg.js', 'p3hm.js', 'p3hg.js', 'p3ap.js', 'p3aq.js', 'p3ch.js', 'p3st.js', 'p4.js', 'p4b.js', 'p5.js', 'p6.js', 'p7n.js', 'p7.js', 'p8.js', 'p8b.js', 'p9.js', 'p9u.js']
js = ''.join(read(os.path.join(src, p)) for p in parts if os.path.exists(os.path.join(src, p)))
imp = '<script type="importmap">\n{ "imports": {\n  "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",\n  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"\n} }\n</script>\n<script type="module">\n'
out = os.path.join(root, 'index.html')
cur = read(out)
mark = '</head><body>\n'
head = cur[:cur.index(mark) + len(mark)]
body = read(os.path.join(src, 'p1.html'))
# the title, link-preview tags and font links at the top of p1.html already sit in the published <head>
body = body[body.index('<link rel="stylesheet" crossorigin'):]
html = head + body + imp + js + '</script>\n</body></html>\n'
open(out, 'w', encoding='utf-8', newline='').write(html)
open(check, 'w', encoding='utf-8').write(js)
print('built', out, len(html.encode('utf-8')), 'bytes')
# each product's first size source, for the small source link in the product pane (tools/ is not deployed)
import json
srcs = json.load(open(os.path.join(root, 'tools', 'market-sizes-sources.json'), encoding='utf-8'))
import re
from urllib.parse import quote
def ok(u):  # a whole address: a few were saved cut short ('… (path trimmed)'), and those are left out
    return isinstance(u, str) and '(path trimmed)' not in u and re.match(r'^https?://[A-Za-z0-9.-]+\.[A-Za-z]{2,}(:\d+)?(/|$)', u)
first = {}
for k, v in srcs.items():
    u = next((x for x in (v if isinstance(v, list) else []) if ok(x)), None)
    if u: first[k] = quote(u, safe=":/?#[]@!$&'()*+,;=%~")
open(os.path.join(root, 'sources.json'), 'w', encoding='utf-8', newline='\n').write(json.dumps(first, ensure_ascii=False, separators=(',', ':'), sort_keys=True) + '\n')
PY
node --check "$CHECK" && echo "syntax ok"
"$ROOT/tools/secretscan.sh"
