# Windows build without Python: joins src/ into index.html the way build.sh + make_site.py do.
# The <head> (title, description, link-preview tags, icon, fonts) is taken from the current index.html.
param([string]$Root = (Split-Path $PSScriptRoot -Parent), [string]$Out = '')
$ErrorActionPreference = 'Stop'
$enc = New-Object System.Text.UTF8Encoding($false)
$src = Join-Path $Root 'src'
if (-not $Out) { $Out = Join-Path $Root 'index.html' }
$parts = 'p2.js','p2b.js','p2c.js','p8n.js','p3.js','p3b.js','p3c.js','p3k.js','p3n.js','p3p.js','p3q.js','p3r.js','p3s.js','p3an.js','p3t.js','p3u.js','p3v.js','p3w.js','p3x.js','p3y.js','p3z.js','p3aa.js','p3ab.js','p3ac.js','p3ad.js','p3ae.js','p3af.js','p3car.js','p3cs.js','p3bv.js','p3bt.js','p3tl.js','p3sd.js','p3bg.js','p3hm.js', 'p3hg.js', 'p3ap.js','p3aq.js', 'p3ch.js','p3st.js','p4.js','p4b.js','p5.js','p6.js','p7n.js','p7.js','p8.js','p8b.js','p9.js','p9u.js'
$js = ($parts | Where-Object { Test-Path (Join-Path $src $_) } | ForEach-Object { [IO.File]::ReadAllText((Join-Path $src $_), $enc) }) -join ''
$imp = "<script type=`"importmap`">`n{ `"imports`": {`n  `"three`": `"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js`",`n  `"three/addons/`": `"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/`"`n} }`n</script>`n<script type=`"module`">`n"
$cur = [IO.File]::ReadAllText((Join-Path $Root 'index.html'), $enc)
$mark = "</head><body>`n"
$head = $cur.Substring(0, $cur.IndexOf($mark) + $mark.Length)
$body = [IO.File]::ReadAllText((Join-Path $src 'p1.html'), $enc)
# the title, link-preview tags and Archivo font at the top of p1.html already sit in the published <head>: the page body starts at the first crossorigin stylesheet
$body = $body.Substring($body.IndexOf('<link rel="stylesheet" crossorigin'))
$html = $head + $body + $imp + $js + "</script>`n</body></html>`n"
[IO.File]::WriteAllText($Out, $html, $enc)
"built $Out  $($enc.GetByteCount($html)) bytes"
