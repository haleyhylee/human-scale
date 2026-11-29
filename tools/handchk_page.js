window.__handchk = (k, place, flags, extra) => {
  applyPreset(k);
  if (place) S.place = place;
  for (const e of extra || []) { const [a, v] = e.split('='); if (a.startsWith('det.')) { S.det = S.det || {}; S.det[a.slice(4)] = v; } else S[a] = isNaN(+v) ? v : +v; }
  if ((extra || []).some((e) => e.startsWith('det.'))) detApply();
  refresh({ rebuild: true, refit: true });
  const bt = document.getElementById('btnPlay'), play = flags.includes('--play');
  if (play) { if (bt.getAttribute('aria-pressed') !== 'true') bt.click(); Object.assign(anim, { phase: 'idle', reach: 1, open: 1 }); refresh({}); }
  else if (bt.getAttribute('aria-pressed') === 'true') bt.click();
  if (flags.includes('--mid')) { Object.assign(anim, { phase: 'reach', reach: 0.5 }); refresh({}); }
  const fo = flags.find((f) => f.startsWith('--open=')); if (fo) { Object.assign(anim, { phase: 'idle', reach: 1, open: +fo.slice(7) }); refresh({}); }
  human.updateMatrixWorld(true); product.updateMatrixWorld(true);
  const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const meshesOf = (root) => { const out = []; root.traverse((o) => { if (o.isMesh && vis(o) && o.geometry && o.geometry.attributes.position) out.push(o); }); return out; };
  const rc = new THREE.Raycaster();
  const dirs = [new V3(1, 0.013, 0.007).normalize(), new V3(-0.011, 1, 0.017).normalize(), new V3(0.009, -0.014, -1).normalize()];
  const boxes = new Map();
  const bbox = (m) => { if (!boxes.has(m)) { m.geometry.computeBoundingBox(); boxes.set(m, m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } return boxes.get(m); };
  const sides = [];
  const dbl = (ms) => { for (const m of ms) for (const mt of [].concat(m.material)) { sides.push([mt, mt.side]); mt.side = THREE.DoubleSide; } };
  const inside = (m, pt) => {
    if (!bbox(m).containsPoint(pt)) return false;
    let v = 0;
    for (const d of dirs) { rc.set(pt, d); rc.far = Infinity; if (m.raycast) { const hits = []; m.raycast(rc, hits); if (hits.length % 2) v++; } }
    return v >= 2;
  };
  const name = (m) => { const mt = [].concat(m.material)[0], c = bbox(m).getCenter(new V3()).sub(product.getWorldPosition(new V3())); return `${m.geometry.type.replace('Geometry', '')}${m.name ? ':' + m.name : ''}#${mt && mt.color ? mt.color.getHexString() : ''}[c ${c.toArray().map((v) => Math.round(v * 1000)).join(',')}${m.parent && m.parent.rotation && Math.abs(m.parent.rotation.y) > 1e-3 ? ' rot' : ''}]`; };
  // body parts by name
  const body = [['torso', R.torso], ['band', R.band], ['neck', R.neck], ['head', R.head]];
  R.legs.forEach((l, i) => ['up', 'lo', 'hip', 'kn', 'an', 'foot'].forEach((n) => body.push([`leg${i}.${n}`, l[n]])));
  R.arms.forEach((a, i) => ['up', 'lo', 'sh', 'el', 'wr'].forEach((n) => body.push([`arm${i}.${n}`, a[n]])));
  const bodyM = body.filter(([, m]) => m && vis(m));
  const open = (m) => { const g = m.geometry, t = g.type; return t === 'ShapeGeometry' || t === 'PlaneGeometry' || t === 'CircleGeometry' || t === 'RingGeometry' || (t === 'CylinderGeometry' && g.parameters && g.parameters.openEnded); }; // no inside to be in
  const prodM = meshesOf(product).filter((m) => { const mt = [].concat(m.material)[0]; return !(mt && mt.transparent && mt.opacity < 0.25) && m !== marker && !open(m); });
  dbl(bodyM.map((x) => x[1])); dbl(prodM);
  const U = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) U.push(new V3(x, y, z).normalize());
  const names = ['index', 'middle', 'ring', 'little', 'thumb'], rep = [];
  hands.forEach((h, hi) => {
    if (!vis(h.g)) return;
    const side = hi ? 'L' : 'R', own = new Set([R.arms[hi].lo, R.arms[hi].wr]);
    const parts = [];
    h.digits.forEach((d, i) => {
      const js = d.jt.map((j) => ({ p: j.getWorldPosition(new V3()), r: j.getWorldScale(new V3()).x }));
      const pts = [];
      for (let a = 0; a + 1 < js.length; a++) for (let t = 0; t <= 6; t++) pts.push({ c: js[a].p.clone().lerp(js[a + 1].p, t / 6), r: Math.abs(js[a].r + (js[a + 1].r - js[a].r) * t / 6) });
      parts.push([names[i], pts]);
    });
    // the palm and the pad at the thumb's root: vertices pulled 2 mm inward
    for (const [nm, m, k] of [['palm', h.palm, 0.002], ['thenar', h.thenar, 0.15]]) {
      const pa = m.geometry.attributes.position, pts = [];
      for (let i = 0; i < pa.count; i += 2) { const v = new V3(pa.getX(i), pa.getY(i), pa.getZ(i)); const c = m === h.thenar ? v.clone().multiplyScalar(1 - k) : v.clone().addScaledVector(v.clone().setX(0).normalize().setY(0), -k); pts.push({ c: m.localToWorld(c), r: 0 }); }
      parts.push([nm, pts]);
    }
    for (const [nm, pts] of parts) {
      let worstP = null, worstB = null;
      for (const { c, r } of pts) {
        const probes = r > 0 ? [c, ...U.map((u) => c.clone().addScaledVector(u, 0.7 * r))] : [c];
        for (const q of probes) {
          if (!worstP) for (const m of prodM) if (inside(m, q)) { worstP = name(m) + '@' + q.clone().sub(product.getWorldPosition(new V3())).toArray().map((v) => (v * 1000).toFixed(0)).join(','); break; }
          if (!worstB) for (const [bn, m] of bodyM) if (!own.has(m) && !(nm !== 'palm' && false) && inside(m, q)) { worstB = bn; break; }
        }
      }
      if (worstP) rep.push(`${side}-${nm}→prod(${worstP})`);
      if (worstB) rep.push(`${side}-${nm}→BODY(${worstB})`);
    }
  });
  if (flags.includes('--prod')) {
    const hitB = {};
    for (const m of prodM) {
      const pa = m.geometry.attributes.position, step = Math.max(1, Math.floor(pa.count / 1500));
      for (let i = 0; i < pa.count; i += step) {
        const q = m.localToWorld(new V3(pa.getX(i), pa.getY(i), pa.getZ(i)));
        for (const [bn, bm] of bodyM) if (bn !== 'head' || S.place !== 'head') if (inside(bm, q)) { const key = name(m) + '→' + bn; hitB[key] = (hitB[key] || 0) + 1; break; }
      }
    }
    for (const [kk, n] of Object.entries(hitB)) rep.push(`PROD ${kk} ×${n}`);
  }
  for (const [mt, s] of sides) mt.side = s;
  return `${k}${place ? ':' + place : ''} [${S.place}${play ? ' play' : ''}] kind:${S.plan && S.plan.kind} | ` + (rep.length ? rep.join(' | ') : 'clear');
};
'ok'
