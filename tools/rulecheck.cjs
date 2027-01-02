// The product rules of CLAUDE.md, tried on every product of the built index.html:
//   material   - the product has a material row (mat, fin, bmat, or another …mat row labelled 재질 that is not the frame's), and picking another material changes how it is drawn
//   frame      - where there is a frame row, the frame changes on its own, and the product's material on its own
//   float      - at 0.7, 1 and 1.4 times its size: no part hangs apart from the rest, it stands on what is under it, and it stays in the hand holding it
//   body       - someone sitting or lying on it touches it: the seat under them, the back (lying, or a reclined seat) behind them
//   size       - real models of it are listed (OV_EXS), or its size has a source in tools/market-sizes-sources.json (or in tools/rule-exceptions.json, with the reason)
// Known leftovers sit in tools/rule-baseline.json: they are reported, but only NEW ones fail. Fix some, then run with --update to shrink it.
// Usage: node tools/rulecheck.cjs [key ...] [--update] [--json out.json]
// Needs Playwright and three@0.160.0 (npm pack three@0.160.0, unpacked in $THREE_DIR, default /home/claude/work/dbg/three).
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), THREE_DIR = process.env.THREE_DIR || '/home/claude/work/dbg/three';
const args = process.argv.slice(2), update = args.includes('--update'), ji = args.indexOf('--json'), only = args.filter((a, i) => !a.startsWith('--') && (ji < 0 || i !== ji + 1));
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw e; } };
const sources = readJ('market-sizes-sources.json', {}), exc = readJ('rule-exceptions.json', {}), base = readJ('rule-baseline.json', {});

let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
  .replaceAll('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js', '/three/build/three.module.js')
  .replaceAll('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/', '/three/examples/jsm/');
const at = html.lastIndexOf('</script>');
html = html.slice(0, at) + "\ndocument.getElementById('welcome').hidden = true; window.__ev = (s) => eval(s);\n" + html.slice(at);

const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/') { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end(html); }
  const f = path.normalize(path.join(THREE_DIR, u.replace(/^\/three\//, '')));
  if (!u.startsWith('/three/') || !f.startsWith(path.normalize(THREE_DIR)) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', 'text/javascript'); fs.createReadStream(f).pipe(r);
});

(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 500, height: 400 } });
  page.setDefaultTimeout(120000);
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__ev && window.__ev('typeof applyPreset') === 'function');
  await page.evaluate(() => window.__ev('renderer.render = () => {}')); // only what the scene holds is compared, nothing is drawn
  const all = await page.evaluate(() => { const fam = window.__ev('FAMILIES'), out = {}; for (const [, ks] of window.__ev('PRESET_GROUPS')) for (const k of ks) { if (k.startsWith('fam:')) { for (const s of fam[k.slice(4)].sizes) out[s[0]] = k.slice(4); } else out[k] = k; } return out; });
  const [sh, of] = (process.env.SHARD || '0/1').split('/').map(Number), keys = Object.keys(all).filter((k, i) => (only.length ? only.includes(k) : i % of === sh)); // SHARD=0/2 and 1/2: two runs side by side
  const models = new Set(await page.evaluate(() => Object.keys(window.__ev('OV_EXS'))));
  const found = {}, add = (k, r, t) => { (found[k] = found[k] || {})[r] = t; }, info = {};
  for (const k of keys) {
    const r = await page.evaluate((k) => {
      const ev = window.__ev, S = ev('S'), product = ev('product'), PR = ev('PRESETS')[k], MATK = ev('MAT_KEYS');
      const sig = () => { product.updateWorldMatrix(true, true); const m = []; product.traverse((o) => { if (!o.isMesh || !o.visible) return; for (const x of [].concat(o.material)) m.push([x.type, x.color && x.color.getHexString ? x.color.getHexString() : '', +(x.roughness || 0).toFixed(3), +(x.metalness || 0).toFixed(3), +(x.opacity || 0).toFixed(3), +(x.clearcoat || 0).toFixed(2), +(x.sheen || 0).toFixed(2), x.map ? x.map.uuid : '', x.alphaMap ? 1 : 0, x.userData && x.userData.k || ''].join()); }); return m; };
      const diff = (a, b) => a.length !== b.length ? -1 : a.filter((x, i) => x !== b[i]).length;
      ev('applyPreset')(k); const out = { name: PR.name, rows: {}, n: 0 };
      const isBody = (s) => ['mat', 'fin', 'bmat'].includes(s.k) || (s.k !== 'fmat' && /mat$/.test(s.k) && /재질/.test(s.ko || '') && !/프레임|다리|frame|leg/i.test((s.ko || '') + (s.en || ''))); // the product's own material, whatever its row is called (nmat, vmat …); the frame's apart
      const rows = (ev('detSpec')() || []).filter((s) => s.opts && (isBody(s) || s.k === 'fmat') && (!s.show || s.show())); out.bodyKeys = rows.filter(isBody).map((s) => s.k);
      const off = ev('noEff')(), set = ev('setDet'), apply = ev('applyPreset'); out.n = sig().length; // picked the way a click does it: setDet
      const tryAll = (s) => { const dead = []; let hit = 0, best = null; for (const [v] of s.opts) { if (v === 'img' || v === 'custom') continue; apply(k); if (String(v) === String(ev(`dv('${s.k}')`))) continue; const a = sig(); set(s.k, String(v)); const b = sig(), d = diff(a, b); if (!d) dead.push(String(v)); else { hit++; if (d > 0 && (!best || ['solid', 'same'].includes(best.v))) best = { v: String(v), at: a.map((x, i) => (x !== b[i] ? i : -1)).filter((i) => i >= 0) }; } } return { hit, dead, best }; };
      for (const s of rows) out.rows[s.k] = off.includes(s.k) ? 'greyed' : tryAll(s);
      const f = out.rows.fmat, bk = out.bodyKeys.find((x) => out.rows[x] && out.rows[x].best);
      if (f && f.best && !['solid', 'same'].includes(f.best.v) && bk) { apply(k); set('fmat', f.best.v); const a = sig(); set(bk, out.rows[bk].best.v); const b = sig(); out.linked = a.length === b.length && f.best.at.length > 0 && f.best.at.every((i) => a[i] !== b[i]); out.alone = a.length !== b.length || a.some((x, i) => x !== b[i]); } // a frame picked by hand must stay as picked when the product's material changes
      // --- physical: parts, rest, hand, body (metres)
      const V3 = ev('V3'), hands = ev('hands'), human = ev('human'), R = ev('R'), scene = ev('scene'); out.phys = [];
      const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
      const MK = ev('marker'), ghost = (o) => o === MK || [].concat(o.material).every((m) => m.visible === false || (m.transparent && m.opacity < 0.02));
      const tris = (o, out3) => { const g = o.geometry, p = g.attributes.position; if (!p) return; const n = (g.index ? g.index.count : p.count), v = new V3(), step = 3 * Math.max(1, Math.floor(n / 3 / 6000)); const at = (i) => { v.fromBufferAttribute(p, g.index ? g.index.getX(i) : i).applyMatrix4(o.matrixWorld); return [v.x, v.y, v.z]; }; for (let i = 0; i + 2 < Math.min(n, g.drawRange.start + g.drawRange.count); i += step) out3.push([...at(i), ...at(i + 1), ...at(i + 2)]); };
      const T = new (ev('THREE').Triangle)(), Q = new V3();
      const near = (pt, tr, best = Infinity) => { for (const t of tr) { const dx = Math.max(Math.min(t[0], t[3], t[6]) - pt.x, 0, pt.x - Math.max(t[0], t[3], t[6])), dy = Math.max(Math.min(t[1], t[4], t[7]) - pt.y, 0, pt.y - Math.max(t[1], t[4], t[7])), dz = Math.max(Math.min(t[2], t[5], t[8]) - pt.z, 0, pt.z - Math.max(t[2], t[5], t[8])); if (dx * dx + dy * dy + dz * dz >= best * best) continue; T.a.set(t[0], t[1], t[2]); T.b.set(t[3], t[4], t[5]); T.c.set(t[6], t[7], t[8]); T.closestPointToPoint(pt, Q); const d = Q.distanceTo(pt); if (d < best) best = d; } return best; };
      const mm = (x) => Math.round(x * 1000);
      for (const f of [1, 1.4, 0.7]) {
        apply(k); if (f !== 1) { for (const [key, id] of [['w', 'rW'], ['d', 'rD'], ['h', 'rH']]) { const el = document.getElementById(id); if (!el || el.disabled || el.closest('[hidden]')) continue; const want = Math.min(+el.max || 1e9, Math.max(+el.min || 1, Math.round(S[key] * f))); ev('setDimRaw')(key, want); } ev('refresh')({ rebuild: true }); }
        scene.updateMatrixWorld(true); const ms = []; product.traverse((o) => { if (o.isMesh && vis(o) && !ghost(o) && o.geometry.attributes.position && o.geometry.attributes.position.count) ms.push(o); });
        if (!ms.length) { out.phys.push(['float', f, 'nothing is drawn']); continue; }
        const bx = ms.map((o) => new (ev('THREE').Box3)().setFromObject(o, true)), all = bx.reduce((a, b) => a.union(b), new (ev('THREE').Box3)()), sz = all.getSize(new V3()).length(), tol = Math.max(0.003, sz * 0.004);
        const par = ms.map((_, i) => i), root = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, big = bx.map((b) => b.clone().expandByScalar(tol / 2));
        for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) if (root(i) !== root(j) && big[i].intersectsBox(big[j])) par[root(i)] = root(j);
        const grp = {}; ms.forEach((_, i) => { const r = root(i); (grp[r] = grp[r] || new (ev('THREE').Box3)()).union(bx[i]); });
        const gs = Object.values(grp).sort((a, b) => b.getSize(new V3()).length() - a.getSize(new V3()).length());
        const loose = gs.slice(1).filter((b) => b.min.y > all.min.y + tol && b.getSize(new V3()).length() > 0.004); // a second piece stood on the same ground is fine (a pair, a set)
        if (loose.length) out.phys.push(['float', f, `${loose.length} part(s) hang apart, the first ${mm(Math.min(...gs.filter((g) => g !== loose[0]).map((g) => g.clone().distanceToPoint ? Math.hypot(Math.max(g.min.x - loose[0].max.x, loose[0].min.x - g.max.x, 0), Math.max(g.min.y - loose[0].max.y, loose[0].min.y - g.max.y, 0), Math.max(g.min.z - loose[0].max.z, loose[0].min.z - g.max.z, 0)) : 9)))} mm away`]);
        const place = S.place, tr = []; for (const o of ms) tris(o, tr);
        if (['floor', 'plinth', 'table', 'counter', 'desk'].includes(place)) { // straight down from under it: the first thing that is not the product or the person (over 20 cm up it hangs or is held on purpose)
          const others = []; scene.traverse((o) => { if (!o.isMesh || !vis(o) || !o.geometry.attributes.position) return; for (let p = o; p; p = p.parent) if (p === product || p === human) return; others.push(o); });
          const rc = new (ev('THREE').Raycaster)(), c = all.getCenter(new V3()); let gap = Infinity;
          for (const [a, b] of [[0, 0], [0.4, 0.4], [-0.4, 0.4], [0.4, -0.4], [-0.4, -0.4]]) { rc.set(new V3(c.x + a * (all.max.x - all.min.x), all.min.y + 0.02, c.z + b * (all.max.z - all.min.z)), new V3(0, -1, 0)); const h = rc.intersectObjects(others, false)[0]; const y = h ? h.point.y : 0; gap = Math.min(gap, all.min.y - y); }
          let inHand = Infinity; if (human.visible) for (const h of hands) if (vis(h.g)) h.g.traverse((o) => { if (o.isMesh) inHand = near(new V3().setFromMatrixPosition(o.matrixWorld), tr, inHand); });
          if (gap > 0.006 && gap < 0.2 && inHand > 0.03) out.phys.push(['float', f, `${mm(gap)} mm above the ${place}`]);
        }
        if (place === 'hand' && human.visible && S.mode === 'use') { let g = Infinity; for (const h of hands) if (vis(h.g)) h.g.traverse((o) => { if (o.isMesh) { const p = new V3().setFromMatrixPosition(o.matrixWorld); g = near(p, tr, g); } }); if (g > 0.03 && g < 9) out.phys.push(['float', f, `${mm(g)} mm from the hand holding it`]); }
        if (f === 1 && S.mode !== 'use') { S.mode = 'use'; ev('refresh')({ rebuild: true }); scene.updateMatrixWorld(true); tr.length = 0; product.traverse((o) => { if (o.isMesh && vis(o) && !ghost(o)) tris(o, tr); }); }
        out.st = [S.mode, S.shape, !!(S.A && S.A.seated), human.visible];
        if (human.visible && S.mode === 'use' && f === 1) {
          const lie = (typeof ev('sunLie') === 'function' && ev('sunLie')()) || ev('lyingFlat')(), sit = S.shape === 'chair' && S.A && S.A.seated;
          if (lie || sit) { const pt = [], v = new V3(); R.torso.updateMatrixWorld(true); const p = R.torso.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 1500)); for (let i = 0; i < p.count; i += st) pt.push(v.fromBufferAttribute(p, i).applyMatrix4(R.torso.matrixWorld).clone()); pt.sort((a, b) => a.y - b.y); let g = Infinity; for (const q of pt.slice(0, 60)) g = near(q, tr, g); out.seat = mm(g); if (g > 0.012) out.phys.push(['body', f, `the body is ${mm(g)} mm off the ${lie ? 'surface it lies on' : 'seat'}`]);
            if (sit && !lie) { const e = new V3(0, 0, 1).applyQuaternion(human.getWorldQuaternion(new (ev('THREE').Quaternion)())), lo = pt[0].y, hi = pt[pt.length - 1].y; let d = Infinity; const up = pt.filter((q) => q.y > lo + (hi - lo) * 0.35 && q.y < lo + (hi - lo) * 0.95); // the back, from the waist to the shoulder blades, to whatever stands behind it
              const c = up.reduce((a, q) => a.add(q), new V3()).multiplyScalar(1 / Math.max(1, up.length)); const ray = new (ev('THREE').Raycaster)(); let best = Infinity; for (const dir of [[-e.x, -e.z]]) { ray.set(c, new V3(dir[0], 0, dir[1]).normalize()); /* only behind the back: a handlebar or console in front is not a backrest */ ray.far = 0.7; const h = ray.intersectObjects(ms, false)[0]; if (h) { for (const q of up) d = near(q, tr, d); best = Math.min(best, h.distance); } } out.up = d < 9 ? mm(d) : null; if (d < 9 && best < 0.45 && d > 0.05) out.phys.push(['body', f, `the back is ${mm(d)} mm off the backrest`]); }
            if (lie) { const ax = ['x', 'z'].map((a) => [a, Math.max(...pt.map((q) => q[a])) - Math.min(...pt.map((q) => q[a]))]).sort((a, b) => b[1] - a[1])[0][0], lo = Math.min(...pt.map((q) => q[ax])), hi = Math.max(...pt.map((q) => q[ax])); const part = (a, b) => { const l = pt.filter((q) => { const t = (q[ax] - lo) / (hi - lo); return t >= a && t < b; }).slice(0, 25); let d = Infinity; for (const q of l) d = near(q, tr, d); return d; }; const e = [part(0, 0.34), part(0.67, 1.01)]; out.back = e.map(mm); const w = Math.max(...e); if (w > 0.04) out.phys.push(['body', f, `one end of the back is ${mm(w)} mm off the surface`]); } }
        }
      }
      return out;
    }, k).catch((e) => ({ crash: String(e.message).split('\n')[0].slice(0, 160) }));
    info[k] = r;
    if (r.crash) { add(k, 'crash', r.crash); continue; }
    const body = (r.bodyKeys || []).filter((x) => r.rows[x]), live = (x) => r.rows[x] && r.rows[x] !== 'greyed' && r.rows[x].hit > 0;
    if (!body.length) add(k, 'material', 'no material row'); else if (!body.some(live)) add(k, 'material', 'picking a material changes nothing');
    if (r.rows.fmat && !live('fmat')) add(k, 'frame', 'the frame material changes nothing');
    else if (r.linked) add(k, 'frame', "the frame does not stay as picked when the product's material changes");
    else if (r.alone === false) add(k, 'frame', "with a frame picked, the product's own material changes nothing");
    for (const [r2, f, t] of r.phys || []) if (!(found[k] || {})[r2]) add(k, r2, t + (f === 1 ? '' : ` (at ${f}x size)`));
    if (![k, all[k], ...Object.keys(all).filter((x) => all[x] === all[k])].some((x) => sources[x] || models.has(x))) add(k, 'size', 'no source for the real size');
  }
  await browser.close(); server.close();
  for (const [k, rs] of Object.entries(exc)) for (const r of Object.keys(rs)) if (found[k]) delete found[k][r];
  const list = Object.entries(found).flatMap(([k, rs]) => Object.entries(rs).map(([r, t]) => ({ k, r, t, name: info[k].name || '' })));
  const fresh = list.filter((x) => !(base[x.k] || []).includes(x.r)), count = (l) => ['crash', 'material', 'frame', 'float', 'body', 'size'].map((r) => `${r} ${l.filter((x) => x.r === r).length}`).join(' · ');
  if (ji >= 0) fs.writeFileSync(args[ji + 1], JSON.stringify({ found, info, errs }, null, 1));
  console.log(`${keys.length} products checked | leftovers: ${count(list)} | new: ${fresh.length} | page errors: ${[...new Set(errs)].join('; ') || 'none'}`);
  for (const x of only.length ? list : fresh) console.log(`  ${x.r.padEnd(8)} ${x.k} (${x.name}): ${x.t}`);
  if (update && !only.length) { const b = {}; for (const x of list) (b[x.k] = b[x.k] || []).push(x.r); fs.writeFileSync(path.join(__dirname, 'rule-baseline.json'), JSON.stringify(b, null, 1) + '\n'); console.log('baseline written'); return; }
  process.exit(fresh.length || errs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
