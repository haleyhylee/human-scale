#!/bin/bash
# concatenate the parts into the page, then syntax-check the module script
set -e
cd /home/claude/hs
python3 - <<'PY'
parts = ['p2.js', 'p2b.js', 'p2c.js', 'p3.js', 'p3b.js', 'p3c.js', 'p4.js', 'p4b.js', 'p5.js', 'p6.js', 'p7.js'] + (['p8.js'] if __import__('os').path.exists('p8.js') else []) + ['p9.js']
imp = '<script type="importmap">\n{ "imports": {\n  "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",\n  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"\n} }\n</script>\n<script type="module">\n'
js = ''.join(open(p, encoding='utf-8').read() for p in parts)
head = '<!DOCTYPE html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n'
html = head + open('p1.html', encoding='utf-8').read() + imp + js + '</script>\n</body></html>\n'
open('human-scale.html', 'w', encoding='utf-8').write(html)
open('/home/claude/work/check.mjs', 'w', encoding='utf-8').write(js)
print('built', len(html.encode('utf-8')), 'bytes')
PY
node --check /home/claude/work/check.mjs && echo "syntax ok"
