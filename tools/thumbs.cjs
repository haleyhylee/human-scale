// renders a small picture of each example product (as it first appears), for the hover preview over the product list -> thumbs/<key>.webp, and its version in src/p8.js
// node thumbs.cjs            all products
// node thumbs.cjs card a4    only these, the rest kept as they are
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), P8 = path.join(ROOT, 'src/p8.js');
// the page's canvas puts a colour profile in each picture (plain sRGB, 456 bytes): left out
const bare = (b) => { const o = []; for (let i = 12; i < b.length;) { const t = b.toString('latin1', i, i + 4), n = b.readUInt32LE(i + 4), e = i + 8 + n + (n & 1), c = Buffer.from(b.subarray(i, e)); if (t === 'VP8X') c[8] &= ~0x20; if (t !== 'ICCP') o.push(c); i = e; } const d = Buffer.concat(o), h = Buffer.from('RIFF0000WEBP', 'latin1'); h.writeUInt32LE(d.length + 4, 4); return Buffer.concat([h, d]); };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1300, height: 800 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const T3 = process.env.THREE_DIR; if (T3) await p.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', (r) => r.fulfill({ path: path.join(T3, r.request().url().split('three@0.160.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } })); // no network: the local copy, as rulecheck.cjs uses
  await p.route('**/index.html', (r) => { const h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), i = h.lastIndexOf('</script>'); r.fulfill({ contentType: 'text/html; charset=utf-8', body: h.slice(0, i) + '\nwindow.__ev = (s) => eval(s);\n' + h.slice(i) }); });
  await p.goto('http://127.0.0.1:8766/index.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  const keys = await p.evaluate(() => [...document.querySelectorAll('#presetChips .chip')].map((b) => (b.dataset.family ? window.__ev(`FAMILIES['${b.dataset.family}'].sizes[0][0]`) : b.dataset.preset)));
  // node thumbs.cjs key@x,y,z ... : try a view (in the product's own frame) and save it as a picture in $THPNG, p8.js left alone
  const args = process.argv.slice(2), tries = args.filter((a) => a.includes('@')), only = args.filter((a) => !a.includes('@')), old = fs.readFileSync(P8, 'utf8');
  const out = JSON.parse(old.slice(old.indexOf('{'), old.lastIndexOf('}') + 1));
  // views in the product's own frame (+z its front, +y its top), so a thing tilted in the hand still shows its face: flat things face on (a slant turns a sheet into a grey rhombus), the rest as one would picture them
  const FACE = [0.32, 0.2, 1], PHONE = [0.5, -0.35, 1, 26], VIEW = { vhs: [0.4, 0.45, 1], cdDisc: FACE, cdMini: FACE, cdJewel: FACE, a4: FACE, card: FACE, photocard: FACE, brochure: FACE, dmirror: [0.45, 0.3, 1],
    bookA6: [0.6, -0.6, 1, 25], cushion: [0.3, 0.5, 1], phonemini: PHONE, foldxl: PHONE, ipadmini: PHONE, flip: [0.5, -0.3, 1, 18], // phones and tablets screen first, seen a little from the lower right and leaning, as one is held out; the flip a little less, its cameras at the lower right
    mug: [-0.75, 0.6, 1.35], // the handle to the right
    digicam: [-0.35, 0.2, -1], dslr: [-0.45, 0.25, -1], instphoto: [-0.3, 0.15, 1, 12], eshaver: [0.3, 0.25, 1], razor: [0.3, 0.25, 1], // cameras lens first (built with the lens to −z), a little from the left and above
    bike: [-1, 0.3, 0.25], stroller: [0.75, 0.35, -1], // a bicycle from its drive side; a stroller from the front, its seat seen
    remoteTV: [0.45, 0.35, 1], remoteAC: [0.45, 0.35, 1], walkie: [0.4, 0.25, 1], sbagO: [-0.9, 0.9, -1.2], // buttons first; the sleeping bag from its hood
    mouseG: [0.4, 1, 0.6], tailcomb: [0.45, 0.2, 1], hfan: [0.35, 0.4, 1], airpods: [0.35, 0.5, 1], hobo: [0.45, 0.15, 1], backpack: [0.45, 0.15, 1], ecobag: [0.45, 0.15, 1] };
  const PLAY = { hfan: 1500, cushion: 2600 }; // shown in use: the compact open (ms of Play before the picture)
  const jobs = tries.length ? tries.map((a) => { const [k, v] = a.split('@'); return [k, v.split(',').map(Number), a]; }) : (only.length ? only.filter((k) => keys.includes(k) || out[k]) : keys).map((k) => [k, VIEW[k], null]);
  for (const [k, view, tag] of jobs) {
    const own = !!view, dir = view || [0.75, 0.6, 1.35];
    await p.evaluate((k) => window.__ev(`applyPreset('${k}'); refresh({ rebuild: true, refit: true });`), k);
    if (PLAY[k]) { await p.evaluate(() => window.__ev('play()')); await p.waitForTimeout(PLAY[k]); }
    const url = await p.evaluate(([k, dir, own]) => window.__ev(`(() => {
      scene.updateMatrixWorld(true);
      const R = window.__thR || (window.__thR = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }));
      R.setSize(384, 288, false); R.setClearColor(0x000000, 0); R.outputColorSpace = renderer.outputColorSpace; R.toneMapping = renderer.toneMapping; R.toneMappingExposure = renderer.toneMappingExposure;
      const hid = [...new Set([human, surface, ...(typeof marker !== 'undefined' ? [marker] : []), ...scene.children.filter((o) => o !== product && !o.isLight && !o.isCamera && !(o.children.length && o.children.every((c) => c.isLight)))])].filter((o) => o && o.visible); /* only the product: no person, support, control ring or dimension marks */ hid.forEach((o) => (o.visible = false));
      const mir = []; product.traverse((o) => { if (o.userData && o.userData.mirror) { mir.push([o, o.material, o.onBeforeRender]); o.material = window.__thGlass || (window.__thGlass = new THREE.MeshPhysicalMaterial({ color: 0xc9d4d9, metalness: 0.55, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 })); o.onBeforeRender = () => {}; } }); /* a live reflection has nothing to show here: plain mirror glass instead */
      const bx = visBox(product), c = bx.getCenter(new V3()), r = Math.max(0.01, bx.getSize(new V3()).length() / 2), cm = new THREE.PerspectiveCamera(28, 4 / 3, Math.max(0.005, r * 0.01), Math.max(100, r * 12));
      const d = new V3(${dir.slice(0, 3).join(', ')}).normalize(); if (${own}) { const q = new THREE.Quaternion(); let t = product; while (t.children.length === 1 && !t.isMesh) t = t.children[0]; t.getWorldQuaternion(q); d.applyQuaternion(q); cm.up.set(0, 1, 0).applyQuaternion(q); } /* those seen in their own frame: a thing tilted in the hand still faces the camera */ cm.position.copy(c).addScaledVector(d, (r / Math.sin((14 * Math.PI) / 180)) * 1.02); cm.lookAt(c); cm.rotateZ(${(dir[3] || 0) * Math.PI / 180}); /* a 4th number: the picture tilted, in degrees */
      const bg = scene.background, fg = scene.fog, ev0 = scene.environment; if (!window.__thEnv) { const pm = new THREE.PMREMGenerator(R); window.__thEnv = pm.fromScene(softBoxRoom(1.5, new THREE.Color(0xffffff)), 0.02).texture; } /* the soft room belongs to the page's own renderer: this one needs its own, or the pictures come out dark */ scene.environment = window.__thEnv; scene.background = null; scene.fog = null; R.render(scene, cm); scene.background = bg; scene.fog = fg; scene.environment = ev0; hid.forEach((o) => (o.visible = true)); mir.forEach(([o, m, f]) => { o.material = m; o.onBeforeRender = f; });
      const W = 384, H = 288, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.drawImage(R.domElement, 0, 0, W, H); const px = x.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) if (px[(y * W + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const o = document.createElement('canvas'); o.width = 192; o.height = 144; const ox = o.getContext('2d'); if (x1 < 0) return o.toDataURL('image/webp', 0.82);
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = Math.min((192 - 16) / bw, (144 - 12) / bh, 1); ox.drawImage(cv, x0, y0, bw, bh, (192 - bw * k) / 2, (144 - bh * k) / 2, bw * k, bh * k); /* what was drawn, cropped to itself and centred */
      return o.toDataURL('image/webp', 0.85);
    })()`), [k, dir, own]);
    if (tag) fs.writeFileSync(`${process.env.THPNG || '.'}/${tag.replace(/[^\w@.,-]/g, '_')}.webp`, Buffer.from(url.split(',')[1], 'base64')); else { const b = bare(Buffer.from(url.split(',')[1], 'base64')); fs.writeFileSync(path.join(ROOT, 'thumbs', `${k}.webp`), b); out[k] = crypto.createHash('md5').update(b).digest('hex').slice(0, 6); }
  }
  if (!tries.length) fs.writeFileSync(P8, old.slice(0, old.indexOf('{')) + JSON.stringify(out) + ';\n');
  console.log(keys.length, 'thumbs', errs.join('|') || 'ok');
  await b.close();
})();
