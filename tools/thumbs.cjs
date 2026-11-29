// renders a small picture of each example product (as it first appears), for the hover preview over the product list -> /home/claude/hs/p8.js
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1300, height: 800 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:8766/index.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  const keys = await p.evaluate(() => [...document.querySelectorAll('#presetChips .chip')].map((b) => (b.dataset.family ? window.__ev(`FAMILIES['${b.dataset.family}'].sizes[0][0]`) : b.dataset.preset)));
  const out = {};
  for (const k of keys) {
    out[k] = await p.evaluate((k) => window.__ev(`(() => {
      applyPreset('${k}'); refresh({ rebuild: true, refit: true }); scene.updateMatrixWorld(true);
      const R = window.__thR || (window.__thR = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }));
      R.setSize(384, 288, false); R.setClearColor(0x000000, 0); R.outputColorSpace = renderer.outputColorSpace; R.toneMapping = renderer.toneMapping; R.toneMappingExposure = renderer.toneMappingExposure;
      const hid = [human, surface, ...(typeof marker !== 'undefined' ? [marker] : [])].filter((o) => o && o.visible); hid.forEach((o) => (o.visible = false));
      const bx = visBox(product), c = bx.getCenter(new V3()), r = Math.max(0.01, bx.getSize(new V3()).length() / 2), cm = new THREE.PerspectiveCamera(28, 4 / 3, 0.005, 100);
      const d = new V3(0.75, 0.6, 1.35).normalize(); cm.position.copy(c).addScaledVector(d, (r / Math.sin((14 * Math.PI) / 180)) * 1.02); cm.lookAt(c);
      const bg = scene.background; scene.background = null; R.render(scene, cm); scene.background = bg; hid.forEach((o) => (o.visible = true));
      const W = 384, H = 288, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.drawImage(R.domElement, 0, 0, W, H); const px = x.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) if (px[(y * W + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const o = document.createElement('canvas'); o.width = 192; o.height = 144; const ox = o.getContext('2d'); if (x1 < 0) return o.toDataURL('image/webp', 0.82);
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = Math.min((192 - 16) / bw, (144 - 12) / bh, 1); ox.drawImage(cv, x0, y0, bw, bh, (192 - bw * k) / 2, (144 - bh * k) / 2, bw * k, bh * k); /* what was drawn, cropped to itself and centred */
      return o.toDataURL('image/webp', 0.85);
    })()`), k);
  }
  fs.writeFileSync('/home/claude/hs/p8.js', '/* small pictures of the example products, for the preview over the list (made by tests/thumbs.cjs) */\nconst THUMBS = ' + JSON.stringify(out) + ';\n');
  console.log(keys.length, 'thumbs', Math.round(JSON.stringify(out).length / 1024) + 'KB', errs.join('|') || 'ok');
  await b.close();
})();
