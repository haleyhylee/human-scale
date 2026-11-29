# the artifact build -> a standalone page for any static host: a proper <head> (title, description, link-preview tags, icon, fonts)
import re, sys, zipfile, os
src = open('/home/claude/hs/human-scale.html', encoding='utf-8').read()
head_end = src.index('</head><body>\n') + len('</head><body>\n')
skeleton, body = src[:head_end], src[head_end:]
pulled = []
for pat in [r'<title>[^<]*</title>\n?', r'<meta name="claude:viewport-fit-sides"[^>]*>\n?', r'<link rel="preconnect"[^>]*>\n?', r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>\n?']:
    for m in re.findall(pat, body):
        if not m.startswith('<title') and not m.startswith('<meta name="claude'): pulled.append(m.strip())
    body = re.sub(pat, '', body, count=0)
desc = '제품 크기를 사람의 몸과 손에 대어 바로 확인하는 3D 스케일 도구 — 마네킹, 손에 쥐기, 책상·테이블 배치, 인체공학 점검.'
icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%231d1e1f'/%3E%3Cellipse cx='16' cy='12.5' rx='5.6' ry='7' fill='%23eeebe6'/%3E%3Cpath d='M8.5 30c0-5.2 3.2-8.4 7.5-8.4s7.5 3.2 7.5 8.4z' fill='%23eeebe6'/%3E%3C/svg%3E"
meta = ''.join([
    '<title>Human Scale</title>',
    f'<meta name="description" content="{desc}">',
    '<meta property="og:type" content="website"><meta property="og:title" content="Human Scale">',
    f'<meta property="og:description" content="{desc}"><meta property="og:locale" content="ko_KR">',
    '<meta name="theme-color" content="#e8e8e7">',
    f'<link rel="icon" href="{icon}">',
    *pulled,
])
skeleton = skeleton.replace('<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">', '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">' + meta, 1)
out = skeleton + body
assert out.count('<title>') == 1 and '</head><body>' in out
os.makedirs('/home/claude/work/site', exist_ok=True)
open('/home/claude/work/site/index.html', 'w', encoding='utf-8').write(out)
zp = '/home/claude/work/site/human-scale-site.zip'
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z: z.write('/home/claude/work/site/index.html', 'index.html')
print('index.html', len(out), 'bytes; zip', os.path.getsize(zp), 'bytes; head links moved:', len(pulled))
