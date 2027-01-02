/* animals built the way the retriever is: the side-view outline of the trunk, neck and head (a top line and a bottom line along
   the body), each upright slice through it an oval whose half widths follow the body; legs, paws or hooves, tail, ears and the
   rest added on that body and blended into one smooth skin; eyes set into sockets; then fitted to W x H x D. Every outline is a
   smooth monotone curve through a few anatomical points (no wobble between them), in metres at life size, head to +x */
const pchip = (P) => { const n = P.length, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), h = [], d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } }
  return (x) => { if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1]; let i = 0; while (x > xs[i + 1]) i++; const t = (x - xs[i]) / h[i], t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1]; }; };
const sdTri2 = (px, py, a, b, c) => { // signed distance to a triangle in 2D (negative inside)
  const e0x = b[0] - a[0], e0y = b[1] - a[1], e1x = c[0] - b[0], e1y = c[1] - b[1], e2x = a[0] - c[0], e2y = a[1] - c[1], v0x = px - a[0], v0y = py - a[1], v1x = px - b[0], v1y = py - b[1], v2x = px - c[0], v2y = py - c[1];
  const cl = (v) => Math.max(0, Math.min(1, v)), t0 = cl((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y)), t1 = cl((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y)), t2 = cl((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y));
  const q0x = v0x - e0x * t0, q0y = v0y - e0y * t0, q1x = v1x - e1x * t1, q1y = v1y - e1y * t1, q2x = v2x - e2x * t2, q2y = v2y - e2y * t2, s = Math.sign(e0x * e2y - e0y * e2x);
  const d = Math.min(q0x * q0x + q0y * q0y, q1x * q1x + q1y * q1y, q2x * q2x + q2y * q2y), k = Math.min(s * (v0x * e0y - v0y * e0x), s * (v1x * e1y - v1y * e1x), s * (v2x * e2y - v2y * e2x));
  return -Math.sqrt(d) * Math.sign(k); };
/* a face: the muzzle a rounded box from the stop to the nose (tapering, its front rounded off), the upper lips (flews) along its lower
   sides, a narrower lower jaw with the chin under them, the brows over the eyes and the cheekbones behind them; the lip line dark */
const sdRR = (px, py, w, h, r) => { const qx = Math.abs(px) - w + r, qy = Math.abs(py) - h + r; return Math.min(Math.max(qx, qy), 0) + hyp3(Math.max(qx, 0), Math.max(qy, 0)) - r; };
function faceParts(F) { const out = [], S = F.stop, N = F.tip, ax = N[0] - S[0], ay = N[1] - S[1], L = hyp3(ax, ay), ux = ax / L, uy = ay / L, V = (a, b, c = 0) => new V3(a, b, c);
  out.push({ d: (x, y, z) => { const px = x - S[0], py = y - S[1], sl = px * ux + py * uy, t = Math.min(1, Math.max(0, sl / L)), pr = -px * uy + py * ux, f = t > 0.78 ? Math.sqrt(Math.max(0.12, 1 - ((t - 0.78) / 0.22) ** 2)) : 1, w = F.mw * (1 - (F.tw || 0.2) * t) * f, h = F.mh * (1 - (F.th || 0.25) * t) * f, d2 = sdRR(z, pr, w, h, Math.min(w, h) * (F.rr || 0.7)), e = sl < 0 ? -sl : sl > L ? sl - L : 0; return e ? hyp3(Math.max(d2, 0), e) : d2; }, k: F.k || F.mh * 0.6 });
  if (F.flew) { const [a, b, r] = F.flew; out.push({ d: (x, y, z) => sdCone(x, y, Math.abs(z), V(a[0], a[1], a[2]), V(b[0], b[1], b[2]), r, r * 1.1), k: r * 0.5 }); }
  if (F.jaw) { const [a, b, r, zs] = F.jaw; out.push({ d: (x, y, z) => sdCone(x, y, z / (zs || 1.5), V(a[0], a[1]), V(b[0], b[1]), r * 0.9, r) * Math.min(1, zs || 1.5), k: r * 0.45 }); }
  if (F.brow) { const [c, r] = F.brow; out.push({ d: (x, y, z) => sdEll(x, y, Math.abs(z), V(c[0], c[1], c[2]), V(r[0], r[1], r[2])), k: Math.min(...r) * 0.9 }); }
  if (F.cheek) { const [c, r] = F.cheek; out.push({ d: (x, y, z) => sdEll(x, y, Math.abs(z), V(c[0], c[1], c[2]), V(r[0], r[1], r[2])), k: Math.min(...r) * 1.1 }); }
  if (F.pads) { const [c, r] = F.pads; out.push({ d: (x, y, z) => sdEll(x, y, Math.abs(z), V(c[0], c[1], c[2]), V(r[0], r[1], r[2])), k: Math.min(...r) * 0.6 }); } // a cat's whisker pads
  if (F.chin) { const [c, r] = F.chin; out.push({ d: (x, y, z) => sdEll(x, y, z, V(c[0], c[1]), V(r[0], r[1], r[2])), k: Math.min(...r) * 0.7 }); }
  if (F.lip) { const [a, b, zm, c, bw] = F.lip; out.push({ d: (x, y, z) => { if (x < a[0] || x > b[0] || Math.abs(z) < zm) return 1; const yl = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); return Math.abs(y - yl) - bw; }, colOnly: true, c, tol: bw * 0.8 }); }
  return out; }
const QUAD_SKIN = new Map(); // each animal's skin is worked out once, before its size: a new size only stretches it
function quadGeo(group, W, D, H, Q) {
  const own = meshIn(group), V = V3, cz = -D / 2 - 0.18;
  const xa = Math.max(Q.top[0][0], Q.bot[0][0]), xb = Math.min(Q.top[Q.top.length - 1][0], Q.bot[Q.bot.length - 1][0]), NS = 700, dx = (xb - xa) / (NS - 1);
  const tab = (f) => { const a = new Float32Array(NS); for (let i = 0; i < NS; i++) a[i] = f(xa + i * dx); return a; };
  const TOP = tab(pchip(Q.top)), BOT = tab(pchip(Q.bot)), WB = tab(pchip(Q.wid.map((w) => [w[0], w[1]]))), WT = tab(pchip(Q.wid.map((w) => [w[0], w[2]])));
  const prof = (A, x) => { const f = Math.min(NS - 1, Math.max(0, (x - xa) / dx)), i = Math.min(NS - 2, Math.floor(f)), t = f - i; return A[i] + (A[i + 1] - A[i]) * t; };
  const trunk = (x, y, z) => { const xc = Math.min(xb, Math.max(xa, x)), yt = prof(TOP, xc), yb = prof(BOT, xc), h = Math.max(0.002, (yt - yb) / 2), yc = (yt + yb) / 2, t = Math.min(1, Math.max(0, (y - yb) / (yt - yb))), s3 = t * t * (3 - 2 * t), w = prof(WB, xc) + (prof(WT, xc) - prof(WB, xc)) * s3, u = (y - yc) / h, d = (hyp3(u, z / w) - 1) * Math.min(h, w); const ox = x < xa ? xa - x : x > xb ? x - xb : 0; return ox ? hyp3(Math.max(d, 0), ox) : d; };
  const sideZ = (x, y) => { let z = 0; if (trunk(x, y, 0) >= 0) return 0; while (z < 1 && trunk(x, y, z) < 0) z += 0.0005; return z; };
  const P3 = (p, z = 0) => new V(p[0], p[1], z);
  /* the legs: each a chain of tapered segments meeting end to end at the same radius (a plain union, so no rings at the joints), the top blended into the body through a shoulder or thigh mass */
  const legs = []; for (const L of Q.legs) for (const s of [-1, 1]) { const pts = L.pts.map((p) => P3(p, s * (p[2] !== undefined ? p[2] : L.z))); legs.push({ pts, r: L.r, s, foot: L.foot || Q.foot || 'paw', mass: L.mass ? [P3(L.mass, s * (L.mass[5] !== undefined ? L.mass[5] : L.z)), new V(L.mass[2], L.mass[3], L.mass[4])] : null, k: L.k || Q.legK || 0.03, end: pts[pts.length - 1], re: L.r[L.r.length - 1] }); }
  const tail = [], tailR = []; if (Q.tail) { const cv = new THREE.CatmullRomCurve3(Q.tail.pts.map((p) => P3(p, p[2] || 0)), false, 'centripetal'), n = Q.tail.n || 24; for (let i = 0; i <= n; i++) { const u = i / n, f = u * (Q.tail.r.length - 1), j = Math.min(Q.tail.r.length - 2, Math.floor(f)); tail.push(cv.getPoint(u)); tailR.push(Q.tail.r[j] + (Q.tail.r[j + 1] - Q.tail.r[j]) * (f - j)); } }
  /* plate ears (pricked, a cat's, a horse's, a cow's, a pig's): a rounded triangle of tapering thickness, cupped, rooted on the skull */
  const plates = []; for (const E of Q.ears || []) if (E.type === 'plate') for (const s of [-1, 1]) { const zs = sideZ(E.base[0], E.base[1]) * (E.zf !== undefined ? E.zf : 0.7), B = new V(E.base[0], E.base[1] + (E.dy || 0), s * zs), U = new V(E.up[0], E.up[1], s * E.up[2]).normalize(), F = new V(E.face[0], E.face[1], s * E.face[2]).normalize(), N = F.clone().addScaledVector(U, -F.dot(U)).normalize(), Vv = new V().crossVectors(U, N); if (Vv.x < 0) Vv.negate(); plates.push({ B, U, N, Vv, E, s }); }
  const plateD = (x, y, z, P) => { // an ear: an ogive outline (convex sides, a rounded tip), cupped so the rims stand forward of the hollow, thick and furred at the root and along the rims, thin in the bowl
    const qx = x - P.B.x, qy = y - P.B.y, qz = z - P.B.z, u = qx * P.U.x + qy * P.U.y + qz * P.U.z, v0 = qx * P.Vv.x + qy * P.Vv.y + qz * P.Vv.z, E = P.E, hb = E.b / 2, uc = Math.min(1, Math.max(0, u / E.h));
    const v = v0 - (E.lean || 0) * E.h * uc * uc, hw = Math.max(0.0005, hb * Math.pow(Math.max(0, 1 - Math.pow(uc, E.og || 1.7)), 0.85)), vr = Math.min(1, Math.abs(v) / hw);
    const n0 = (E.cup || 0) * hb * (vr * vr - 0.35) * (1 - 0.5 * uc), n = qx * P.N.x + qy * P.N.y + qz * P.N.z - n0, t = E.t * Math.max(0.55, (0.55 + 0.75 * vr * vr) * (1 - 0.45 * uc)) + E.t * 0.9 * Math.max(0, 1 - u / (E.h * 0.25));
    const d2 = Math.max(Math.abs(v) - hw, -u - E.t * 2, u - E.h), dz = Math.abs(n + t * 0.25) - t, d = Math.min(Math.max(d2, dz), 0) + hyp3(Math.max(d2, 0), Math.max(dz, 0)) - (E.r || 0) * 0.4;
    return { d, n, d2, u, inner: n > 0 && vr < 0.72 && uc > 0.08 && uc < 0.9 }; };
  const ADD = [...(Q.add || []), ...(Q.face ? faceParts(Q.face) : [])];
  const headD = (x, y, z) => { let d = trunk(x, y, z); for (const A of ADD) if (!A.cut && !A.colOnly) d = Math.min(d, A.d(x, y, z)); return d; }, eyeZ = (x, y) => { let z = 0; while (z < 1 && headD(x, y, z) < 0) z += 0.0003; return z; }; // the eyes sit on the face as built, brows and cheeks included
  const EYES = Q.eye ? [-1, 1].map((s) => { const z = eyeZ(Q.eye.x, Q.eye.y); return new V(Q.eye.x, Q.eye.y, s * (z + (Q.eye.out || 0.001))); }) : [], EYER = Q.eye ? new V(...Q.eye.r) : null;
  /* almond eyes (Q.eye.al = [half width, height, tilt, corner round]): an eye-shaped opening cut into the face round each eye's axis n, the eyeball set behind it
     so only a low dome of iris shows, a dark lid line round the opening, the upper lid edge sitting on the ball as real lids do */
  const AL = Q.eye && Q.eye.al, EF = EYES.map((E) => { const sg = Math.sign(E.z), e = 0.0008, gn = new V(headD(E.x + e, E.y, E.z) - headD(E.x - e, E.y, E.z), headD(E.x, E.y + e, E.z) - headD(E.x, E.y - e, E.z), headD(E.x, E.y, E.z + e) - headD(E.x, E.y, E.z - e)).normalize(), n = new V(Q.eye.fwd || 0.25, Q.eye.up || 0.1, sg).normalize().multiplyScalar(1 - (Q.eye.sn ?? 0.6)).addScaledVector(gn, Q.eye.sn ?? 0.6).normalize(), /* the opening faces between the gaze and the face's own surface */ u = new V(-n.z, 0, n.x).multiplyScalar(sg).normalize(), v = new V().crossVectors(n, u).normalize(); if (v.y < 0) v.negate(); return { E, n, u, v }; });
  const lens = (x, y, z, F) => { const px = x - F.E.x, py = y - F.E.y, pz = z - F.E.z, a = px * F.u.x + py * F.u.y + pz * F.u.z, b0 = px * F.v.x + py * F.v.y + pz * F.v.z, w = px * F.n.x + py * F.n.y + pz * F.n.z, rr = AL[3] || 0, hw = AL[0] - rr, eh = AL[1] - 2 * rr, b = b0 - a * Math.tan(AL[2] || 0), R = (hw * hw + eh * eh / 4) / eh, o = R - eh / 2;
    return { d2: Math.max(hyp3(a, b + o) - R, hyp3(a, b - o) - R) - rr, w }; };
  const parts = (x, y, z) => {
    let b = trunk(x, y, z);
    for (const L of legs) { let d = 1e9; for (let i = 0; i + 1 < L.pts.length; i++) d = Math.min(d, sdCone(x, y, z, L.pts[i], L.pts[i + 1], L.r[i], L.r[i + 1]));
      if (L.mass) d = sdSmin(d, sdEll(x, y, z, L.mass[0], L.mass[1]), L.k * 1.2);
      if (L.foot === 'paw') { const Q2 = L.end, r = L.re, pz = Q2.z; let pw = sdEll(x, y, z, new V(Q2.x + r * 0.35, r * 0.85, pz), new V(r * 1.6, r * 0.85, r * 1.3)); for (const t of [-0.75, -0.25, 0.25, 0.75]) pw = sdSmin(pw, sdEll(x, y, z, new V(Q2.x + r * (1.35 - 0.35 * Math.abs(t)), r * 0.62, pz + t * r * 1.1), new V(r * 0.62, r * 0.62, r * 0.52)), r * 0.28); d = sdSmin(d, pw, r * 0.6); }
      else if (L.foot === 'hoof') { const e = L.end, r = L.re; d = sdSmin(d, sdCone(x, y, z, new V(e.x + r * 0.15, 0.0, e.z), new V(e.x, r * 2.2, e.z), r * 1.22, r * 0.95), r * 0.25); }
      else if (L.foot === 'bird') { const e = L.end, r = L.re; let f = 1e9; for (const a of [-0.55, 0, 0.55]) f = Math.min(f, sdCone(x, y, z, new V(e.x, r, e.z), new V(e.x + Math.cos(a) * r * 9, r * 0.9, e.z + Math.sin(a) * r * 9), r * 1.1, r * 0.6)); f = Math.min(f, sdCone(x, y, z, new V(e.x, r, e.z), new V(e.x - r * 4, r * 0.9, e.z), r, r * 0.6)); if (Q.web) f = Math.min(f, Math.max(Math.abs(y - r * 0.8) - r * 0.35, sdTri2(x - e.x, (z - e.z), [0, 0], [Math.cos(0.55) * r * 9, Math.sin(0.55) * r * 9], [Math.cos(-0.55) * r * 9, Math.sin(-0.55) * r * 9]))); d = Math.min(d, f); }
      b = L.foot === 'bird' ? Math.min(b, d) : sdSmin(b, d, L.k); }
    if (AL) for (const F of EF) { const L = lens(x, y, z, F); b = -sdSmin(-b, Math.max(L.d2, -L.w - AL[0] * 0.9, L.w - AL[0] * 2), Q.eye.k || 0.0015); } // almond eye openings
    else for (const E of EYES) b = -sdSmin(-b, sdEll(x, y, z, E, EYER), Q.eye.k || EYER.x * 0.9); // the eye sockets
    if (tail.length) { let t = 1e9; for (let i = 0; i + 1 < tail.length; i++) t = Math.min(t, sdCone(x, y, z * (Q.tail.flat || 1), tail[i], tail[i + 1], tailR[i], tailR[i + 1])); b = sdSmin(b, t, Q.tail.k || 0.02); }
    let e = 1e9; for (const P of plates) e = Math.min(e, plateD(x, y, z, P).d); if (plates.length) b = sdSmin(b, e, Q.earK || 0.01);
    for (const A of ADD) { if (A.colOnly) continue; const d = A.d(x, y, z); b = A.cut ? -sdSmin(-b, d, A.k || 0.004) : sdSmin(b, d, A.k || 0.01); }
    return { b, e }; };
  const sdf = (x, y, z) => parts(x, y, z).b;
  const out = new THREE.Color(), tmp = new THREE.Color();
  const ctx = { trunk, prof: (x) => ({ top: prof(TOP, x), bot: prof(BOT, x) }), plates, plateD, legs, tail, xa, xb, sdf };
  const col = (x, y, z) => { const q = parts(x, y, z); out.set(Q.c); Q.col && Q.col(out, x, y, z, q, ctx, tmp); if (q.e < (Q.earIn || 0.004) && Q.earC !== undefined) for (const P of plates) { const r = plateD(x, y, z, P); if (r.d < (Q.earIn || 0.004) && r.inner) { out.lerp(tmp.set(Q.earC), 0.85); break; } } /* the inside of the ear */ if (AL && Q.eye.rim !== undefined) for (const F of EF) { const L = lens(x, y, z, F), lw = Q.eye.lw || AL[1] * 0.16; if (L.d2 < lw * 2.2 && Math.abs(L.w) < AL[0] * 1.2) out.lerp(tmp.set(Q.eye.rim), (1 - ssA(lw * 0.6, lw * 2.2, L.d2)) * 0.95) /* the lid skin: dark round the opening and down the socket walls, so no fur shows as an eye white */; } if (!AL && Q.eye && Q.eye.rim !== undefined) for (const E of EYES) { const e = hyp3((x - E.x) / EYER.x, (y - E.y) / EYER.y, (z - E.z) / (EYER.z * 1.4)); if (e < 1.3) out.lerp(tmp.set(Q.eye.rim), (1 - ssA(1.04, 1.28, e)) * 0.9); } for (const A of ADD) if (A.c !== undefined) { const d = A.d(x, y, z), w = 1 - ssA(-(A.tol || 0.004) * 0.3, A.tol || 0.004, d); if (w > 0) out.lerp(tmp.set(A.c), w); } // parts with their own color (a beak, a comb, a mane, horns)
    { const e = Q.aoE || 0.003, a = sdf(x + e, y - e, z - e), b2 = sdf(x - e, y - e, z + e), c = sdf(x - e, y + e, z - e), f2 = sdf(x + e, y + e, z + e), n = new V(a - b2 - c + f2, -a - b2 + c + f2, -a + b2 - c + f2).normalize(); let ao = 0; // dark in the creases
      for (const hh of Q.ao || [0.012, 0.035]) ao += Math.min(1, Math.max(0, (hh - sdf(x + n.x * hh, y + n.y * hh, z + n.z * hh)) / hh)); out.multiplyScalar(Math.min(1, Math.max(0.6, 1 - ao * 0.25))); }
    return out.getHex(); };
  let lo = new V(1e9, -0.004, 1e9), hi = new V(-1e9, -1e9, -1e9); const grow = (p, r) => { lo.min(new V(p.x - r, Math.max(-0.004, p.y - r), p.z - r)); hi.max(new V(p.x + r, p.y + r, p.z + r)); };
  for (let i = 0; i < NS; i += 10) { const x = xa + i * dx, w = Math.max(prof(WB, x), prof(WT, x)); grow(new V(x, prof(TOP, x), 0), w); grow(new V(x, prof(BOT, x), 0), w); }
  for (const L of legs) for (let i = 0; i < L.pts.length; i++) grow(L.pts[i], L.r[i] * (L.foot === 'bird' ? 10 : 2.2)); for (let i = 0; i < tail.length; i++) grow(tail[i], tailR[i] * 1.6);
  for (const P of plates) { grow(P.B, P.E.b); grow(P.B.clone().addScaledVector(P.U, P.E.h), P.E.b * 0.6); } if (Q.face) { grow(P3(Q.face.tip), Q.face.mw * 2); grow(P3(Q.face.stop), Q.face.mw * 2.5); } if (Q.nose) grow(P3(Q.nose.at), Q.nose.r * 2); if (Q.bounds) for (const p of Q.bounds) grow(P3(p, p[2] || 0), p[3] || 0.02);
  const span = Math.max(hi.x - lo.x, hi.y), cs = Q.cs || span / 230, pad = cs * 3; lo.subScalar(pad); hi.addScalar(pad); lo.y = Math.max(lo.y, -cs);
  const g = (QUAD_SKIN.get(Q) || QUAD_SKIN.set(Q, sdfMesh(sdf, col, lo, hi, cs)).get(Q)).clone(); g.computeBoundingBox(); const bb = g.boundingBox, X0 = (bb.min.x + bb.max.x) / 2, L0 = bb.max.x - bb.min.x, H0 = bb.max.y, D0 = bb.max.z - bb.min.z;
  const fit = (geo) => geo.translate(-X0, 0, 0).scale(W / L0, H / H0, D / D0).translate(0, 0, cz);
  const skin = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: Q.rough || 0.8, sheen: Q.sheen !== undefined ? Q.sheen : 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color(Q.sheenC || 0xf0e0c0).multiplyScalar(0.35), side: THREE.DoubleSide });
  own(fit(g), skin);
  const nrm = (p) => { const e = 0.001; return new V(sdf(p.x + e, p.y, p.z) - sdf(p.x - e, p.y, p.z), sdf(p.x, p.y + e, p.z) - sdf(p.x, p.y - e, p.z), sdf(p.x, p.y, p.z + e) - sdf(p.x, p.y, p.z - e)).normalize(); };
  const proj = (p) => { const q = p.clone(); for (let it = 0; it < 14; it++) { const d = sdf(q.x, q.y, q.z); q.addScaledVector(nrm(q), -d); } return q; };
  const black = new THREE.MeshPhysicalMaterial({ color: Q.noseC || 0x17110e, roughness: 0.35, clearcoat: 0.5 });
  if (AL) for (const F of EF) { /* the eye: a wet surface filling only the almond opening, domed like a cornea but always kept just under the surrounding skin so it reads as set
       into the face (never a ball standing out of it); iris color, an optional darker outer ring and the pupil (round, or a cat's upright oval) painted across it */
    const hw = AL[0], eh = AL[1], R = (hw * hw + eh * eh / 4) / eh, o = R - eh / 2, tt = Math.tan(AL[2] || 0), ER = hw * (Q.eye.ball || 1.35), wc = eh * (Q.eye.dome || 0.12) - ER;
    const pr = eh * (Q.eye.pr || 0.32), sq = Q.eye.slit || 1, ir = hw * (Q.eye.iris || 1.3), NA = 56, NB = 40, pos = [], colr = [], idx = [], P = new V(), cI = new THREE.Color(Q.eye.c || 0x2b1709), cR = new THREE.Color(Q.eye.ring !== undefined ? Q.eye.ring : Q.eye.c || 0x2b1709), cP = new THREE.Color(0x070605), cc = new THREE.Color();
    const skinW = (a, b) => { const B = F.E.clone().addScaledVector(F.u, a).addScaledVector(F.v, b); let lo = -hw * 1.6, hi = hw * 1.6; if (headD(...B.clone().addScaledVector(F.n, hi).toArray()) < 0 || headD(...B.clone().addScaledVector(F.n, lo).toArray()) > 0) return 1; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (headD(...B.clone().addScaledVector(F.n, m).toArray()) < 0) lo = m; else hi = m; } return lo; };
    for (let ia = 0; ia <= NA; ia++) { const a = (-1 + 2 * ia / NA) * hw * 1.03, bb = Math.max(0, Math.sqrt(Math.max(0, R * R - a * a)) - o) * 1.06 + hw * 0.02;
      for (let ib = 0; ib <= NB; ib++) { const b = a * tt + (-1 + 2 * ib / NB) * bb, r2 = a * a + b * b, sw = wc + Math.sqrt(Math.max(0, ER * ER - r2)), w = Math.min(sw, skinW(a, b) - hw * 0.035);
        P.copy(F.E).addScaledVector(F.u, a).addScaledVector(F.v, b).addScaledVector(F.n, w); pos.push(P.x, P.y, P.z);
        const rp = hyp3(a / sq, b) / pr, rr = hyp3(a, b) / ir; cc.copy(cI).lerp(cR, ssA(0.6, 1, rr)).lerp(cP, 1 - ssA(0.88, 1.06, rp)); colr.push(cc.r, cc.g, cc.b); } }
    for (let ia = 0; ia < NA; ia++) for (let ib = 0; ib < NB; ib++) { const k = ia * (NB + 1) + ib; idx.push(k, k + NB + 1, k + 1, k + 1, k + NB + 1, k + NB + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx); g.computeVertexNormals();
    const fg = fit(g); fg.computeVertexNormals(); // normals after the fit, so the highlight sits right
    own(fg, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide }));
    if (Q.eye.rim !== undefined) { const pts = [], N = 28; // the lid line: a dark rim traced round the opening on the skin
      for (let i = 0; i <= 2 * N; i++) { const top = i <= N, t = top ? i / N : (i - N) / N, a = top ? -hw + 2 * hw * t : hw - 2 * hw * t, bb = Math.sqrt(Math.max(0, R * R - a * a)) - o, b = (top ? bb : -bb) + a * tt; pts.push(proj(F.E.clone().addScaledVector(F.u, a * 1.04).addScaledVector(F.v, b * 1.04).addScaledVector(F.n, 0.002)).addScaledVector(F.n, 0.0002)); }
      pts.pop(); own(fit(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, Q.eye.lw || eh * 0.085, 8, true)), new THREE.MeshPhysicalMaterial({ color: Q.eye.rim, roughness: 0.4 })); } }
  if (Q.eye && !AL) for (const E of EYES) { const sg = Math.sign(E.z), n = new V(Q.eye.fwd || 0.25, 0.1, sg).normalize(), r = EYER; // the eyes: almonds set in their sockets, only a low dome showing
    const eg = new THREE.SphereGeometry(r.x * 0.75, 24, 16).scale(1.15, (r.y / r.x) * 0.95, 0.55).lookAt(n).translate(...E.clone().addScaledVector(n, -r.z * 0.35).toArray());
    own(fit(eg), new THREE.MeshPhysicalMaterial({ color: Q.eye.c || 0x2b1709, roughness: 0.12, clearcoat: 1 }));
    if (Q.eye.pupil) own(fit(new THREE.SphereGeometry(r.x * 0.75, 16, 12).scale(Q.eye.pupil === 'round' ? 0.7 : 0.28, (r.y / r.x) * (Q.eye.pupil === 'round' ? 0.7 : 0.85), 0.56).lookAt(n).translate(...E.clone().addScaledVector(n, -r.z * 0.35 + r.x * 0.01 + (Q.eye.pupil === 'round' ? r.z * 0.25 : 0)).toArray())), new THREE.MeshPhysicalMaterial({ color: 0x0c0a08, roughness: 0.1, clearcoat: 1 })); }
  if (Q.nose && Q.nose.type === 'ball') { const t = Q.nose, ng = new THREE.SphereGeometry(t.r, 28, 20).scale(0.8, 0.72, 1), np = ng.attributes.position; // a dog's nose with its nostrils pressed in
    for (let k = 0; k < np.count; k++) { let x = np.getX(k), y = np.getY(k), z = np.getZ(k); const r = t.r; // a real dog's nose leather: a flat-fronted pad, wider across the top, a groove (philtrum) down the lower middle, comma nostrils curling out to the sides
      if (x > r * 0.3) x = r * 0.3 + (x - r * 0.3) * 0.45; z *= 1 + 0.22 * Math.max(-1, Math.min(1, y / (r * 0.7)));
      if (y < r * 0.05 && x > 0) x -= r * 0.1 * Math.max(0, 1 - Math.abs(z) / (r * 0.1)) * Math.min(1, (r * 0.05 - y) / (r * 0.3));
      for (const s of [-1, 1]) { const zz = z - s * r * 0.4, yy = y + r * 0.04 + zz * s * 0.5, d = hyp3(yy / (r * 0.17), zz / (r * 0.2)); if (x > r * 0.15 && d < 1) x -= r * 0.22 * (1 - d * d); }
      np.setXYZ(k, x, y, z); }
    ng.computeVertexNormals(); own(fit(ng.translate(t.at[0] - t.r * 0.32, t.at[1], 0)), new THREE.MeshPhysicalMaterial({ color: Q.noseC || 0x17110e, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.35 })); }
  if (Q.nose && Q.nose.type === 'cat') { const t = Q.nose, sh = new THREE.Shape([new THREE.Vector2(-t.r, t.r * 0.55), new THREE.Vector2(t.r, t.r * 0.55), new THREE.Vector2(0, -t.r * 0.6)]); // a cat's nose: a small rounded triangle on the tip of the muzzle
    const ng = new THREE.ExtrudeGeometry(sh, { depth: t.r * 0.4, bevelEnabled: true, bevelThickness: t.r * 0.25, bevelSize: t.r * 0.3, bevelSegments: 3, curveSegments: 4 }).rotateY(Math.PI / 2).rotateZ(-0.35); own(fit(ng.translate(t.at[0] - t.r * 0.3, t.at[1], 0)), new THREE.MeshPhysicalMaterial({ color: t.c || 0xc98a86, roughness: 0.45 })); }
  if (Q.claws) for (const L of legs) if (L.foot === 'paw') for (const t of [-0.75, -0.25, 0.25, 0.75]) { const r = L.re, q = new V(L.end.x + r * (1.85 - 0.35 * Math.abs(t)), r * 0.25, L.end.z + t * r * 1.1); own(fit(new THREE.ConeGeometry(r * 0.17, r * 0.5, 6).rotateZ(-1.9).translate(...q.toArray())), black); }
  if (Q.whiskers) { const w = Q.whiskers; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const w0 = proj(new V(w.at[0], w.at[1], s * 0.05)), w1 = w0.clone().add(new V(-w.len * 0.15, k * w.len * 0.18 + w.len * 0.04, s * w.len)); own(fit(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(w0, w0.clone().lerp(w1, 0.5).add(new V(0, w.len * 0.06, 0)), w1), 8, w.len * 0.006, 4)), new THREE.MeshStandardMaterial({ color: w.c || 0xf6f3ee, roughness: 0.5 })); } }
  for (const E of Q.ears || []) if (E.type === 'drop') { const OL = new THREE.CatmullRomCurve3(E.outline.map((p) => new V(p[0], p[1], 0)), true, 'centripetal').getSpacedPoints(64).slice(0, 64), yT = Math.max(...E.outline.map((p) => p[1])), yB = Math.min(...E.outline.map((p) => p[1])), hz = hangZ(sideZ, yT);
    for (const s of [-1, 1]) { const fg = flapGeo(OL, new V(E.O[0], E.O[1], 0), hz, yT, yB, E.g0, E.g1, E.t, s), cp = fg.attributes.position, cc = []; for (let k = 0; k < cp.count; k++) { out.set(E.c || Q.c); if (E.col) E.col(out, cp.getX(k), cp.getY(k)); out.multiplyScalar(0.9); cc.push(out.r, out.g, out.b); } fg.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); own(fit(fg), skin); } }
  if (Q.extra) Q.extra({ own, fit, proj, nrm, sdf, V, black, ctx, sideZ });
  if (Q.harness && dv('harness') === 'on') { const hs = Q.harness, rr = hs.r || 0.0065; /* a harness: a strap round the ribcage behind the elbows, one round the neck, joined along the back, the leash ring on top */
    const ring = (c, u, v) => { const pts = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, d = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)); let r = 0.005; while (r < 0.5 && sdf(c.x + d.x * r, c.y + d.y * r, c.z + d.z * r) < 0) r += 0.001; pts.push(c.clone().addScaledVector(d, r + rr * 0.8)); } return pts; };
    const strap = (pts, closed) => own(fit(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), closed ? 80 : 30, rr, 6, closed)), mats.foam);
    const chest = ring(P3(hs.chest), new V(0, 1, 0), new V(0, 0, 1)); strap(chest, true);
    const ax = new V(hs.ax[0], hs.ax[1], 0).normalize(), neck = ring(P3(hs.neck), new V(-ax.y, ax.x, 0), new V(0, 0, 1)); strap(neck, true);
    const top = (x0, y0) => { const q = new V(x0, y0, 0); while (q.y < 3 && sdf(q.x, q.y, 0) < 0) q.y += 0.001; return q.add(new V(0, rr * 0.8, 0)); };
    const t0 = chest[0], t1 = neck[0]; strap([t0, top((t0.x * 2 + t1.x) / 3, t0.y), top((t0.x + t1.x * 2) / 3, (t0.y + t1.y) / 2), t1], false);
    own(fit(new THREE.TorusGeometry(rr * 2.2, rr * 0.4, 6, 18).translate(t0.x, t0.y + rr * 2.2, 0)), steelM()); }
}
/* shared coloring helpers */
const ssA = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const belly = (ctx, x, y) => { const p = ctx.prof(x); return Math.min(1, Math.max(0, (y - p.bot) / Math.max(0.01, p.top - p.bot))); }; // 0 under the body, 1 along the top line
const QUADS = {};
/* a Jindo: a medium spitz, withers about 50 cm, deep chest, tucked belly, wedge head with a clear stop, small pricked ears tipped
   forward, the tail curled over the back; red fawn with cream underneath, on the muzzle, the throat and the legs */
QUADS.jindo = { c: 0xcf9455, claws: true, legK: 0.03,
  top: [[0, 0.462], [0.05, 0.482], [0.16, 0.478], [0.29, 0.486], [0.39, 0.512], [0.45, 0.555], [0.5, 0.612], [0.54, 0.648], [0.575, 0.668], [0.61, 0.672], [0.64, 0.666], [0.662, 0.65], [0.68, 0.636], [0.7, 0.62]],
  bot: [[0, 0.392], [0.05, 0.352], [0.14, 0.33], [0.24, 0.31], [0.33, 0.282], [0.4, 0.272], [0.45, 0.292], [0.49, 0.37], [0.52, 0.462], [0.56, 0.528], [0.6, 0.55], [0.65, 0.562], [0.68, 0.575], [0.7, 0.59]],
  wid: [[0, 0.055, 0.05], [0.05, 0.085, 0.075], [0.17, 0.072, 0.066], [0.3, 0.092, 0.085], [0.4, 0.088, 0.074], [0.47, 0.06, 0.055], [0.53, 0.052, 0.05], [0.585, 0.056, 0.064], [0.63, 0.05, 0.056], [0.67, 0.04, 0.044], [0.7, 0.026, 0.026]],
  legs: [{ z: 0.058, pts: [[0.42, 0.44], [0.395, 0.3], [0.402, 0.1], [0.416, 0.035]], r: [0.042, 0.029, 0.021, 0.019], mass: [0.415, 0.39, 0.05, 0.085, 0.04] },
    { z: 0.062, pts: [[0.05, 0.43], [0.1, 0.26], [0.028, 0.125], [0.042, 0.035]], r: [0.055, 0.035, 0.021, 0.019], mass: [0.06, 0.34, 0.075, 0.09, 0.05], k: 0.04 }],
  tail: { pts: [[0.012, 0.462], [-0.03, 0.51], [-0.025, 0.585], [0.03, 0.62], [0.085, 0.6], [0.09, 0.56]], r: [0.03, 0.03, 0.028, 0.025, 0.02, 0.012], k: 0.025 },
  ears: [{ type: 'plate', base: [0.592, 0.66], zf: 0.6, up: [0.12, 1, 0.38], face: [1, 0.1, 0.3], b: 0.05, h: 0.062, t: 0.0065, cup: 0.55, og: 1.6, lean: 0.07, r: 0.006 }], earK: 0.012, earC: 0xf2dcc2,
  face: { stop: [0.668, 0.613], tip: [0.752, 0.6], mw: 0.027, mh: 0.023, tw: 0.22, th: 0.2, flew: [[0.742, 0.591, 0.015], [0.675, 0.592, 0.022], 0.011], jaw: [[0.735, 0.583], [0.655, 0.578], 0.013, 1.6],
    cheek: [[0.645, 0.605, 0.038], [0.028, 0.024, 0.016]], lip: [[0.704, 0.588], [0.744, 0.589], 0.005, 0x3a2a20, 0.0012] },
  eye: { x: 0.664, y: 0.635, r: [0.0135, 0.009, 0.007], fwd: 2.2, up: 0.08, sn: 0.15, al: [0.0115, 0.0104, 0.18, 0.0018], c: 0x3a1f0c, pr: 0.42, dome: 0.12, ball: 1.15, rim: 0x1c120c }, nose: { type: 'ball', at: [0.754, 0.607], r: 0.016 },
  harness: { chest: [0.33, 0.39], neck: [0.5, 0.52], ax: [0.5, 0.86] },
  col: (o, x, y, z, q, ctx, t) => { const b = belly(ctx, x, y), cream = t.set(0xf1e2c8); let k = (1 - ssA(0.25, 0.55, b)) * (x > 0.04 ? 1 : 0.4); // cream underneath, up the throat, on the muzzle and cheeks, down the legs
    if (x > 0.66) k = Math.max(k, ssA(0.66, 0.7, x) * (1 - ssA(0.55, 0.85, b)) * 0.9); if (y < 0.27) k = Math.max(k, ssA(0.27, 0.15, y)); if (x > 0.45 && x < 0.6) k = Math.max(k, (1 - ssA(0.35, 0.6, b)) * 0.8);
    o.lerp(cream, Math.min(1, k)); o.lerp(t.set(0xb07438), ssA(0.75, 1, b) * 0.25); } };
/* a Siberian husky type: built on the spitz frame, a fuller coat (a ruff round the neck, a thick brush of a tail held in a sickle
   over the back), thicker ears set closer; grey saddle and cap, white underneath, on the legs and the face mask with white brows */
QUADS.husky = { ...QUADS.jindo, c: 0x62666d, sheenC: 0xe8eef4,
  wid: [[0, 0.06, 0.055], [0.05, 0.09, 0.082], [0.17, 0.078, 0.072], [0.3, 0.098, 0.092], [0.4, 0.096, 0.084], [0.47, 0.072, 0.07], [0.53, 0.064, 0.062], [0.585, 0.068, 0.078], [0.63, 0.068, 0.074], [0.67, 0.054, 0.056], [0.7, 0.032, 0.032]],
  legs: [{ z: 0.062, pts: [[0.42, 0.44], [0.395, 0.3], [0.402, 0.1], [0.416, 0.035]], r: [0.048, 0.034, 0.025, 0.022], mass: [0.415, 0.39, 0.055, 0.09, 0.045] },
    { z: 0.066, pts: [[0.05, 0.43], [0.1, 0.26], [0.028, 0.125], [0.042, 0.035]], r: [0.06, 0.04, 0.025, 0.022], mass: [0.06, 0.34, 0.08, 0.095, 0.055], k: 0.04 }],
  tail: { pts: [[0.012, 0.462], [-0.04, 0.5], [-0.052, 0.57], [-0.015, 0.625], [0.045, 0.632], [0.1, 0.6]], r: [0.034, 0.04, 0.04, 0.034, 0.025, 0.012], k: 0.03 },
  ears: [{ type: 'plate', base: [0.59, 0.662], zf: 0.66, up: [0.08, 1, 0.3], face: [1, 0.1, 0.25], b: 0.056, h: 0.07, t: 0.0075, cup: 0.5, og: 1.4, lean: 0.03, r: 0.006 }], earC: 0xeee4dc,
  face: { stop: [0.668, 0.613], tip: [0.752, 0.6], mw: 0.031, mh: 0.025, tw: 0.2, th: 0.2, flew: [[0.742, 0.59, 0.017], [0.675, 0.591, 0.025], 0.012], jaw: [[0.735, 0.582], [0.655, 0.577], 0.014, 1.7],
    cheek: [[0.645, 0.605, 0.042], [0.03, 0.026, 0.018]] },
  nose: { type: 'ball', at: [0.754, 0.607], r: 0.0135 },
  eye: { x: 0.664, y: 0.636, r: [0.0145, 0.009, 0.007], fwd: 2.2, up: 0.08, sn: 0.15, al: [0.0125, 0.0112, 0.2, 0.0018], c: 0x9cc8ec, pr: 0.36, dome: 0.12, ball: 1.15, rim: 0x16171a },
  col: (o, x, y, z, q, ctx, t) => { const b = belly(ctx, x, y), wh = 0xf3f2ee; let k = 1 - ssA(0.38, 0.6, b); // white underneath and up the legs
    if (y < 0.3) k = Math.max(k, ssA(0.3, 0.2, y)); if (x > 0.44 && x < 0.62) k = Math.max(k, 1 - ssA(0.45, 0.72, b)); // the chest and throat
    if (x > 0.6) { const az = Math.abs(z), cap = y > 0.648 && x < 0.716, blaze = x > 0.64 && az < 0.0035 + Math.max(0, x - 0.66) * 0.16, gog = y > 0.633 && y < 0.65 && x < 0.654 && az > 0.036; // the face mask: white round the eyes and down the muzzle, a dark cap over the head with a narrow white blaze up the forehead, a dark line back from each eye's outer corner
      k = Math.max(k, ssA(0.6, 0.625, x)); if ((cap && !blaze) || gog) k = Math.min(k, 0.04); }
    o.lerp(t.set(wh), Math.min(1, k)); if (k < 0.5) o.lerp(t.set(0x3b3e44), ssA(0.8, 1, b) * 0.5); } };
/* a Maltese in a puppy cut: small (withers about 22 cm), a round domed skull with a short muzzle, round dark eyes, long feathered
   folded ears set high and ending about the eye line, fluffy legs, the plumed tail laid over the back; white all over with a faint cream on the ears */
QUADS.maltese = { c: 0xf6f3ec, sheen: 0.8, sheenC: 0xffffff, claws: false, legK: 0.03, aoE: 0.002, ao: [0.008, 0.02],
  top: [[0, 0.17], [0.04, 0.2], [0.12, 0.205], [0.2, 0.213], [0.245, 0.235], [0.275, 0.265], [0.305, 0.292], [0.34, 0.302], [0.37, 0.293], [0.388, 0.275], [0.4, 0.26]],
  bot: [[0, 0.125], [0.04, 0.095], [0.12, 0.088], [0.2, 0.092], [0.24, 0.118], [0.27, 0.168], [0.3, 0.198], [0.34, 0.206], [0.38, 0.218], [0.4, 0.234]],
  wid: [[0, 0.05, 0.045], [0.04, 0.074, 0.07], [0.12, 0.074, 0.07], [0.2, 0.072, 0.068], [0.25, 0.06, 0.06], [0.3, 0.064, 0.068], [0.34, 0.066, 0.068], [0.375, 0.05, 0.05], [0.4, 0.028, 0.028]],
  legs: [{ z: 0.04, pts: [[0.215, 0.15], [0.21, 0.08], [0.215, 0.022]], r: [0.034, 0.026, 0.023] },
    { z: 0.046, pts: [[0.04, 0.14], [0.066, 0.08], [0.036, 0.022]], r: [0.04, 0.028, 0.023], mass: [0.045, 0.12, 0.045, 0.05, 0.036] }],
  tail: { pts: [[0.008, 0.18], [-0.02, 0.22], [0.002, 0.258], [0.05, 0.264], [0.09, 0.24]], r: [0.024, 0.031, 0.033, 0.029, 0.018], k: 0.02 },
  ears: [{ type: 'drop', outline: [[0.326, 0.298], [0.358, 0.3], [0.37, 0.28], [0.37, 0.25], [0.36, 0.228], [0.338, 0.224], [0.322, 0.245], [0.318, 0.276]], O: [0.345, 0.268], g0: -0.008, g1: -0.002, t: 0.013, c: 0xf6f1e8 }],
  face: { stop: [0.376, 0.25], tip: [0.416, 0.243], mw: 0.026, mh: 0.02, tw: -0.05, th: 0.05, rr: 1, k: 0.014, chin: [[0.405, 0.229], [0.016, 0.009, 0.016]],
    brow: [[0.38, 0.272, 0.021], [0.013, 0.008, 0.013]], cheek: [[0.37, 0.246, 0.03], [0.02, 0.02, 0.016]] },
  eye: { x: 0.384, y: 0.264, r: [0.0098, 0.0088, 0.0072], fwd: 0.9, c: 0x1a0f08 }, nose: { type: 'ball', at: [0.42, 0.249], r: 0.0095 },
  harness: { chest: [0.17, 0.15], neck: [0.272, 0.2], ax: [0.5, 0.86], r: 0.004 },
  col: (o, x, y) => { if (x > 0.405) o.lerp(new THREE.Color(0xe9dccb), 0.25); } };
/* a smooth-coated Dachshund: a long low body with the keel of the chest close to the ground, short sturdy front legs turned a little
   out, a long tapering head with a long muzzle, big rounded drop ears set high, the tail carried in line with the back; red */
QUADS.dachshund = { c: 0xa65d2e, claws: true, legK: 0.03, sheen: 0.35, rough: 0.6,
  top: [[0, 0.212], [0.05, 0.226], [0.2, 0.22], [0.33, 0.226], [0.38, 0.236], [0.42, 0.262], [0.45, 0.29], [0.48, 0.31], [0.51, 0.312], [0.535, 0.3], [0.552, 0.288]],
  bot: [[0, 0.152], [0.05, 0.112], [0.15, 0.1], [0.25, 0.086], [0.32, 0.076], [0.37, 0.086], [0.41, 0.13], [0.44, 0.198], [0.47, 0.232], [0.51, 0.24], [0.552, 0.258]],
  wid: [[0, 0.04, 0.036], [0.05, 0.06, 0.056], [0.2, 0.06, 0.058], [0.33, 0.068, 0.062], [0.4, 0.055, 0.05], [0.44, 0.04, 0.04], [0.49, 0.045, 0.047], [0.53, 0.035, 0.036], [0.552, 0.022, 0.022]],
  legs: [{ z: 0.044, pts: [[0.372, 0.17], [0.35, 0.1], [0.362, 0.042, 0.05], [0.374, 0.015, 0.054]], r: [0.034, 0.023, 0.017, 0.016], mass: [0.37, 0.155, 0.04, 0.06, 0.04] },
    { z: 0.045, pts: [[0.04, 0.17], [0.072, 0.1], [0.03, 0.05], [0.04, 0.015]], r: [0.04, 0.025, 0.017, 0.016], mass: [0.05, 0.15, 0.055, 0.06, 0.04] }],
  tail: { pts: [[0.006, 0.2], [-0.06, 0.218], [-0.12, 0.245], [-0.16, 0.282]], r: [0.02, 0.015, 0.01, 0.0045], k: 0.018 },
  ears: [{ type: 'drop', outline: [[0.478, 0.306], [0.514, 0.308], [0.526, 0.27], [0.522, 0.222], [0.502, 0.19], [0.476, 0.195], [0.465, 0.24], [0.468, 0.28]], O: [0.495, 0.25], g0: -0.003, g1: 0.008, t: 0.0045, c: 0x7e4220 }],
  face: { stop: [0.535, 0.282], tip: [0.603, 0.262], mw: 0.021, mh: 0.02, tw: 0.25, th: 0.25, flew: [[0.597, 0.253, 0.011], [0.545, 0.258, 0.016], 0.009], jaw: [[0.592, 0.247], [0.53, 0.245], 0.01, 1.5],
    brow: [[0.537, 0.298, 0.018], [0.01, 0.006, 0.009]], cheek: [[0.52, 0.27, 0.03], [0.022, 0.02, 0.014]], lip: [[0.55, 0.255], [0.598, 0.251], 0.007, 0x2a160c, 0.002] },
  eye: { x: 0.537, y: 0.292, r: [0.0095, 0.0068, 0.0055], fwd: 0.4, c: 0x2a1408, rim: 0x2a160c }, nose: { type: 'ball', at: [0.607, 0.267], r: 0.0105 },
  harness: { chest: [0.3, 0.15], neck: [0.44, 0.235], ax: [0.6, 0.8], r: 0.004 },
  col: (o, x, y, z, q, ctx, t) => { const b = belly(ctx, x, y); o.lerp(t.set(0x7a3f1d), ssA(0.7, 1, b) * 0.45); if (x > 0.58) o.lerp(t.set(0x5a2e16), ssA(0.58, 0.61, x) * 0.4); } };
/* cats: a small round head on a long supple body, the hips higher than the shoulders, slender legs on small round paws, big upright
   ears, large forward eyes with a slit pupil, a small nose, whiskers, a long tail curving up behind */
const catBase = { legK: 0.02, aoE: 0.002, ao: [0.008, 0.022], sheen: 0.6,
  top: [[0, 0.212], [0.06, 0.212], [0.15, 0.198], [0.24, 0.206], [0.28, 0.222], [0.31, 0.246], [0.335, 0.275], [0.36, 0.288], [0.385, 0.286], [0.405, 0.272], [0.418, 0.258]],
  bot: [[0, 0.14], [0.05, 0.112], [0.13, 0.1], [0.22, 0.11], [0.27, 0.126], [0.3, 0.155], [0.33, 0.19], [0.36, 0.212], [0.39, 0.222], [0.418, 0.236]],
  wid: [[0, 0.036, 0.032], [0.06, 0.05, 0.046], [0.15, 0.05, 0.046], [0.25, 0.046, 0.042], [0.3, 0.042, 0.04], [0.35, 0.046, 0.046], [0.385, 0.04, 0.036], [0.418, 0.022, 0.02]],
  legs: [{ z: 0.03, pts: [[0.268, 0.18], [0.252, 0.118], [0.262, 0.03], [0.266, 0.012]], r: [0.022, 0.015, 0.011, 0.0105], mass: [0.268, 0.165, 0.03, 0.048, 0.024] },
    { z: 0.032, pts: [[0.042, 0.18], [0.088, 0.112], [0.022, 0.062], [0.032, 0.012]], r: [0.03, 0.017, 0.011, 0.0105], mass: [0.05, 0.15, 0.05, 0.055, 0.03] }],
  tail: { pts: [[0.004, 0.2], [-0.035, 0.215], [-0.06, 0.25], [-0.065, 0.295], [-0.05, 0.322], [-0.028, 0.326]], r: [0.013, 0.012, 0.011, 0.01, 0.009, 0.007], k: 0.012 },
  ears: [{ type: 'plate', base: [0.362, 0.282], zf: 0.8, up: [0.06, 1, 0.38], face: [1, 0, 0.3], b: 0.036, h: 0.036, t: 0.0036, cup: 0.15, og: 1.5, lean: 0.0, r: 0.005 }], earK: 0.008, earC: 0xe9bdb4,
  face: { stop: [0.405, 0.252], tip: [0.43, 0.246], mw: 0.014, mh: 0.011, tw: 0.1, th: 0.1, rr: 0.9, pads: [[0.425, 0.238, 0.008], [0.011, 0.009, 0.01]], chin: [[0.42, 0.229], [0.009, 0.006, 0.009]],
    cheek: [[0.39, 0.248, 0.03], [0.022, 0.02, 0.014]] },
  eye: { x: 0.408, y: 0.266, r: [0.012, 0.0094, 0.005], fwd: 3.2, up: 0.06, sn: 0.12, al: [0.0082, 0.0094, 0.2, 0.0018], c: 0xd9a52a, pr: 0.42, slit: 0.5, dome: 0.1, ball: 1.15, rim: 0x2a1c12, lw: 0.0005 }, nose: { type: 'cat', at: [0.433, 0.247], r: 0.0055 },
  whiskers: { at: [0.429, 0.238], len: 0.06 } };
QUADS.catT = { ...catBase, c: 0xdf9a52, whiskers: { ...catBase.whiskers },
  col: (o, x, y, z, q, ctx, t) => { const b = belly(ctx, x, y); let s = 0; // mackerel bands round the body, rings on the legs and the tail, an M on the brow
    if (x < 0.33 && b > 0.35) s = ssA(0.55, 0.85, Math.sin(x * 95 + Math.abs(z) * 20)); if (y < 0.12 || x < -0.02) s = ssA(0.6, 0.9, Math.sin((y + Math.abs(x) * 0.3) * 160)); if (x > 0.36 && y > 0.274) s = ssA(0.75, 0.95, Math.sin(Math.abs(z) * 300)) * 0.45;
    o.lerp(t.set(0xa85c22), s * 0.75); o.lerp(t.set(0xf6e8d4), (1 - ssA(0.15, 0.4, b)) * (x > 0.02 ? 1 : 0)); if (x > 0.41 && y < 0.245) o.lerp(t.set(0xf6e8d4), 0.8); } };
QUADS.catB = { ...catBase, c: 0x1d1c1f, sheenC: 0x9aa0b8, rough: 0.55, eye: { ...catBase.eye, c: 0xd9b52a }, nose: { ...catBase.nose, c: 0x2a2224 }, whiskers: { ...catBase.whiskers, c: 0xd8d6d2 } };
QUADS.catL = { ...catBase, c: 0xf3eee4, sheen: 0.9, sheenC: 0xffffff, ao: [0.01, 0.025],
  wid: [[0, 0.046, 0.042], [0.06, 0.064, 0.06], [0.15, 0.064, 0.06], [0.25, 0.06, 0.058], [0.3, 0.054, 0.054], [0.35, 0.052, 0.052], [0.385, 0.044, 0.04], [0.418, 0.024, 0.022]],
  bot: [[0, 0.13], [0.05, 0.098], [0.13, 0.088], [0.22, 0.096], [0.27, 0.112], [0.305, 0.16], [0.33, 0.198], [0.36, 0.212], [0.39, 0.222], [0.418, 0.236]],
  legs: [{ z: 0.034, pts: [[0.268, 0.18], [0.252, 0.118], [0.262, 0.03], [0.266, 0.012]], r: [0.028, 0.02, 0.015, 0.0125], mass: [0.268, 0.16, 0.034, 0.052, 0.03] },
    { z: 0.036, pts: [[0.042, 0.18], [0.088, 0.112], [0.022, 0.062], [0.032, 0.012]], r: [0.036, 0.022, 0.015, 0.0125], mass: [0.05, 0.145, 0.056, 0.06, 0.036] }],
  tail: { pts: [[0.004, 0.2], [-0.04, 0.215], [-0.068, 0.25], [-0.072, 0.295], [-0.055, 0.322], [-0.03, 0.326]], r: [0.022, 0.026, 0.027, 0.025, 0.021, 0.013], k: 0.016 },
  ears: [{ ...catBase.ears[0], b: 0.04, h: 0.036 }], eye: { ...catBase.eye, c: 0x6f9fc4 }, nose: { ...catBase.nose, c: 0xd99a98 },
  col: (o, x, y, z, q, ctx, t) => { if (x < 0.02 && y > 0.21) o.lerp(t.set(0xd8c8b0), 0.5); if (x > 0.4) o.lerp(t.set(0xe8dccb), 0.3); } };
const V3a = (x, y, z = 0) => new V3(x, y, z), chainD = (pts, rs, zs = 1) => { const P = pts.map((p) => V3a(p[0], p[1], p[2] || 0)); return (x, y, z) => { let d = 1e9; for (let i = 0; i + 1 < P.length; i++) d = Math.min(d, sdCone(x, y, z * zs, P[i], P[i + 1], rs[i], rs[i + 1])); return d; }; };
const pairD = (f) => (x, y, z) => f(x, y, Math.abs(z)); // a part mirrored on both sides
/* a horse (a bay, about 16 hands: withers 1.6 m): a deep girth, sloping shoulder, short strong back, round quarters; a long arched
   neck with the mane along its crest, a long wedge head with big jowls and a soft muzzle, tall ears; lean legs with knees, hocks
   and fetlocks, hooves; the tail falling to the hocks; black points (mane, tail, lower legs) */
QUADS.horse = { c: 0x7b4526, foot: 'hoof', legK: 0.08, sheen: 0.4, rough: 0.5, aoE: 0.015, ao: [0.05, 0.14], sheenC: 0xffe0c0,
  top: [[0, 1.48], [0.15, 1.57], [0.4, 1.56], [0.7, 1.5], [0.95, 1.54], [1.1, 1.62], [1.3, 1.78], [1.45, 1.98], [1.56, 2.1], [1.64, 2.14], [1.72, 2.08], [1.85, 1.92], [2.0, 1.76], [2.1, 1.66], [2.16, 1.58]],
  bot: [[0, 1.24], [0.1, 1.06], [0.3, 0.99], [0.6, 0.96], [0.9, 0.92], [1.1, 0.96], [1.25, 1.12], [1.4, 1.42], [1.52, 1.62], [1.6, 1.66], [1.7, 1.62], [1.85, 1.56], [2.0, 1.5], [2.12, 1.48], [2.16, 1.52]],
  wid: [[0, 0.24, 0.2], [0.2, 0.33, 0.3], [0.5, 0.35, 0.31], [0.85, 0.34, 0.3], [1.05, 0.3, 0.24], [1.25, 0.2, 0.12], [1.45, 0.12, 0.075], [1.6, 0.135, 0.115], [1.7, 0.145, 0.135], [1.8, 0.11, 0.12], [1.95, 0.08, 0.075], [2.08, 0.075, 0.07], [2.16, 0.06, 0.06]],
  legs: [{ z: 0.19, pts: [[1.1, 1.1], [1.06, 0.88], [1.07, 0.5], [1.075, 0.22], [1.11, 0.08]], r: [0.12, 0.08, 0.055, 0.045, 0.05], mass: [1.1, 1.1, 0.15, 0.26, 0.12] },
    { z: 0.2, pts: [[0.15, 1.3], [0.3, 1.0], [0.08, 0.55], [0.1, 0.22], [0.14, 0.08]], r: [0.14, 0.1, 0.055, 0.045, 0.05], mass: [0.18, 1.15, 0.2, 0.3, 0.15], k: 0.1 }],
  tail: { pts: [[0.0, 1.46], [-0.12, 1.36], [-0.18, 1.1], [-0.2, 0.8], [-0.17, 0.62]], r: [0.065, 0.085, 0.095, 0.085, 0.05], flat: 1.5, k: 0.05 },
  ears: [{ type: 'plate', base: [1.63, 2.12], zf: 0.55, up: [0.2, 1, 0.15], face: [1, 0, 0.35], b: 0.075, h: 0.15, t: 0.012, cup: 0.55, og: 1.9, lean: 0.03, r: 0.01 }], earK: 0.03, earC: 0x4a2a1a,
  eye: { x: 1.775, y: 1.9, r: [0.036, 0.027, 0.018], fwd: 0.05, c: 0x1a0f0a, rim: 0x2a1a12, k: 0.03 },
  face: { stop: [1.97, 1.66], tip: [2.15, 1.555], mw: 0.08, mh: 0.075, tw: -0.12, th: 0.05, rr: 0.8, jaw: [[2.12, 1.49], [1.95, 1.53], 0.045, 1.3],
    cheek: [[1.69, 1.69, 0.09], [0.12, 0.1, 0.05]] },
  add: [{ d: chainD([[1.12, 1.66], [1.3, 1.83], [1.45, 2.02], [1.6, 2.15], [1.7, 2.12]], [0.05, 0.06, 0.06, 0.055, 0.04], 2.6), k: 0.03, c: 0x1b1310, tol: 0.03 }, // the mane on the crest and the forelock
    { cut: true, d: pairD((x, y, z) => sdEll(x, y, z, V3a(2.165, 1.56, 0.035), V3a(0.03, 0.022, 0.016))), k: 0.012 }], // the nostrils
  col: (o, x, y, z, q, ctx, t) => { const dk = t.set(0x1b1310); if (y < 0.5 && x > -0.1) o.lerp(dk, ssA(0.55, 0.38, y)); if (x < 0 && y > 0.55) o.lerp(dk, 1); if (x > 2.02) o.lerp(dk.set(0x3a2418), ssA(2.02, 2.12, x) * 0.7); if (z > -0.5 && hyp3((x - 1.8) * 0.8, Math.abs(z) * 1.3) < 0.04 && y > 1.85) o.lerp(dk.set(0xf4efe6), 1 - ssA(0.025, 0.04, hyp3((x - 1.8) * 0.8, Math.abs(z) * 1.3))); } }; // a white star between the eyes
/* a Hanwoo, the Korean brown cow (about 1.3-1.45 m at the withers): a long level back with the hip and pin bones showing, a deep barrel, the brisket
   and a little dewlap, a long head carried low with a broad pink muzzle, ears out sideways, short horns, a small udder between the
   hind legs, a thin tail with a switch; one even yellow-brown coat, a little paler under the belly and inside the legs, a pale flesh muzzle */
QUADS.cow = { c: 0xb7672f, sheenC: 0xffd2a0, foot: 'hoof', legK: 0.08, sheen: 0.3, rough: 0.6, aoE: 0.015, ao: [0.05, 0.14],
  top: [[0, 1.38], [0.1, 1.44], [0.4, 1.42], [0.9, 1.4], [1.3, 1.42], [1.5, 1.43], [1.68, 1.37], [1.84, 1.33], [1.95, 1.3], [2.1, 1.2], [2.25, 1.08], [2.33, 1.0]],
  bot: [[0, 1.0], [0.1, 0.84], [0.3, 0.74], [0.7, 0.66], [1.1, 0.68], [1.4, 0.75], [1.55, 0.86], [1.7, 1.0], [1.85, 1.07], [2.0, 1.0], [2.2, 0.89], [2.33, 0.88]],
  wid: [[0, 0.2, 0.24], [0.15, 0.3, 0.31], [0.6, 0.36, 0.3], [1.1, 0.34, 0.28], [1.45, 0.28, 0.22], [1.65, 0.16, 0.14], [1.85, 0.165, 0.18], [1.95, 0.15, 0.16], [2.08, 0.125, 0.13], [2.25, 0.115, 0.11], [2.33, 0.095, 0.09]],
  legs: [{ z: 0.2, pts: [[1.4, 0.82], [1.4, 0.5], [1.41, 0.18], [1.43, 0.06]], r: [0.1, 0.065, 0.05, 0.05], mass: [1.4, 0.86, 0.13, 0.22, 0.12] },
    { z: 0.21, pts: [[0.2, 1.0], [0.3, 0.75], [0.12, 0.45], [0.15, 0.18], [0.17, 0.06]], r: [0.13, 0.09, 0.055, 0.05, 0.05], mass: [0.18, 1.0, 0.2, 0.26, 0.18], k: 0.1 }],
  tail: { pts: [[0.04, 1.42], [-0.05, 1.32], [-0.07, 1.0], [-0.07, 0.7]], r: [0.04, 0.025, 0.02, 0.018], k: 0.03 },
  ears: [{ type: 'plate', base: [1.88, 1.235], zf: 0.82, up: [-0.12, 0.0, 1], face: [1, 0.25, 0], b: 0.13, h: 0.18, t: 0.014, cup: 0.5, og: 2.6, lean: 0, r: 0.022 }], earK: 0.03, earC: 0xe6b48c,
  eye: { x: 1.99, y: 1.195, r: [0.035, 0.026, 0.018], fwd: 0.15, c: 0x1a100a, rim: 0x2a1a10, k: 0.03 },
  face: { stop: [2.14, 0.975], tip: [2.335, 0.93], mw: 0.105, mh: 0.075, tw: -0.08, th: 0.1, rr: 0.8, jaw: [[2.3, 0.86], [2.05, 0.92], 0.04, 1.6], cheek: [[1.97, 1.08, 0.11], [0.1, 0.08, 0.05]] },
  add: [{ d: (x, y, z) => sdEll(x, y, z, V3a(0.36, 0.64, 0), V3a(0.15, 0.09, 0.13)), k: 0.08, c: 0xd9a07c, tol: 0.02 }, // the udder
    { d: (x, y, z) => { let d = 1e9; for (const a of [0.3, 0.42]) for (const s of [-1, 1]) d = Math.min(d, sdCone(x, y, z, V3a(a, 0.57, s * 0.06), V3a(a, 0.52, s * 0.062), 0.016, 0.011)); return d; }, k: 0.02, c: 0xd9a07c, tol: 0.02 }, // the teats
    { d: pairD((x, y, z) => Math.min(sdCone(x, y, z, V3a(1.875, 1.285, 0.07), V3a(1.885, 1.315, 0.2), 0.042, 0.03), sdCone(x, y, z, V3a(1.885, 1.315, 0.2), V3a(1.945, 1.385, 0.235), 0.03, 0.012))), k: 0.02, c: 0xe6dcc4, tol: 0.06 }, // short horns curving out, up and forward
    { d: (x, y, z) => sdEll(x, y, z, V3a(-0.07, 0.64, 0), V3a(0.04, 0.1, 0.04)), k: 0.02, c: 0x6a3818, tol: 0.02 }, // the switch
    { cut: true, d: pairD((x, y, z) => sdEll(x, y, z, V3a(2.335, 0.93, 0.04), V3a(0.022, 0.02, 0.014))), k: 0.012 }],
  col: (o, x, y, z, q, ctx, t) => { const b = belly(ctx, x, y); o.lerp(t.set(0xd49a64), (1 - ssA(0.15, 0.4, b)) * 0.55); // paler under the belly and inside the legs
    if (y < 0.5 && Math.abs(z) < 0.17) o.lerp(t.set(0xc98a52), 0.35); o.lerp(t.set(0x9a5222), ssA(0.75, 1, b) * 0.3); // the darker top line
    if (x > 2.22) o.lerp(t.set(0xe8bca6), ssA(2.22, 2.29, x)); if (y < 0.12 && Math.abs(z) > 0.1) o.lerp(t.set(0x3a2a20), ssA(0.12, 0.09, y)); } };
/* a sheep (a Suffolk type): the fleece one full, smooth rounded volume over the body and the tops of the legs, the black face and
   legs coming out of it, a Roman nose, long ears held out sideways, a short docked tail */
QUADS.sheep = { c: 0xf0eadc, foot: 'hoof', legK: 0.05, sheen: 0.9, sheenC: 0xfff8e8, rough: 0.95, aoE: 0.01, ao: [0.03, 0.09],
  top: [[0, 0.8], [0.1, 0.9], [0.4, 0.93], [0.7, 0.91], [0.82, 0.9], [0.9, 0.93], [0.96, 0.97], [1.02, 0.99], [1.1, 0.93], [1.18, 0.83], [1.22, 0.77]],
  bot: [[0, 0.6], [0.1, 0.48], [0.35, 0.42], [0.65, 0.42], [0.8, 0.47], [0.9, 0.62], [0.97, 0.74], [1.05, 0.765], [1.15, 0.71], [1.22, 0.71]],
  wid: [[0, 0.26, 0.23], [0.15, 0.34, 0.32], [0.5, 0.36, 0.33], [0.78, 0.31, 0.28], [0.9, 0.2, 0.19], [0.97, 0.095, 0.09], [1.05, 0.085, 0.08], [1.15, 0.06, 0.055], [1.22, 0.04, 0.04]],
  legs: [{ z: 0.13, pts: [[0.8, 0.5], [0.79, 0.3], [0.8, 0.12], [0.81, 0.04]], r: [0.08, 0.034, 0.028, 0.028] },
    { z: 0.14, pts: [[0.15, 0.55], [0.21, 0.36], [0.12, 0.2], [0.14, 0.04]], r: [0.1, 0.038, 0.028, 0.028] }],
  tail: { pts: [[0.0, 0.76], [-0.06, 0.7], [-0.08, 0.6]], r: [0.07, 0.06, 0.045], k: 0.05 },
  ears: [{ type: 'plate', base: [1.02, 0.93], zf: 0.8, up: [-0.2, -0.3, 1], face: [0.3, 1, 0], b: 0.06, h: 0.12, t: 0.008, cup: 0.55, og: 1.5, lean: 0, r: 0.018 }], earK: 0.015, earC: 0x4a3a34,
  eye: { x: 1.1, y: 0.885, r: [0.021, 0.014, 0.011], fwd: 0.3, c: 0x5a4418, pupil: true, rim: 0x15100e },
  add: [{ cut: true, d: pairD((x, y, z) => sdEll(x, y, z, V3a(1.225, 0.75, 0.018), V3a(0.012, 0.008, 0.007))), k: 0.006 }],
  col: (o, x, y, z, q, ctx, t) => { const dk = t.set(0x2b2522); let k = 0; if (x > 0.93) k = ssA(0.93, 0.98, x); if (y < 0.42 && Math.abs(z) > 0.05) k = Math.max(k, ssA(0.42, 0.36, y)); if (y < 0.5 && x < 0.2 && x > 0.05 && Math.abs(z) > 0.1) k = Math.max(k, ssA(0.42, 0.36, y)); if (q.e < 0.01) k = 1; o.lerp(dk, k); } };
/* a pig (a fattening pig, about 100 kg): a long barrel of a body, a short neck, a wedge head ending in the flat round snout disc with
   its two nostrils, big broad ears standing up and out, the tips leaning forward, short legs on cloven trotters, a curly tail; pink */
QUADS.pig = { c: 0xf2bcb0, foot: 'hoof', legK: 0.05, sheen: 0.4, sheenC: 0xffe0d8, rough: 0.55, aoE: 0.01, ao: [0.03, 0.09],
  top: [[0, 0.6], [0.1, 0.7], [0.4, 0.745], [0.7, 0.74], [0.9, 0.725], [0.98, 0.71], [1.04, 0.685], [1.12, 0.635], [1.2, 0.578], [1.25, 0.54], [1.27, 0.525]],
  bot: [[0, 0.4], [0.1, 0.3], [0.4, 0.26], [0.7, 0.27], [0.9, 0.3], [0.98, 0.35], [1.05, 0.39], [1.13, 0.415], [1.2, 0.428], [1.25, 0.435], [1.27, 0.44]],
  wid: [[0, 0.18, 0.15], [0.15, 0.26, 0.24], [0.5, 0.28, 0.25], [0.85, 0.25, 0.22], [0.98, 0.19, 0.16], [1.06, 0.14, 0.115], [1.14, 0.1, 0.08], [1.21, 0.065, 0.055], [1.27, 0.046, 0.044]],
  legs: [{ z: 0.12, pts: [[0.95, 0.42], [0.94, 0.2], [0.95, 0.04]], r: [0.075, 0.045, 0.04], mass: [0.95, 0.42, 0.1, 0.13, 0.08] },
    { z: 0.13, pts: [[0.15, 0.45], [0.2, 0.25], [0.13, 0.12], [0.15, 0.04]], r: [0.09, 0.055, 0.04, 0.04], mass: [0.15, 0.45, 0.14, 0.16, 0.1], k: 0.07 }],
  tail: { pts: [[0.005, 0.6], [-0.05, 0.62], [-0.075, 0.58], [-0.055, 0.545], [-0.03, 0.565], [-0.04, 0.6]], r: [0.016, 0.013, 0.012, 0.011, 0.01, 0.007], k: 0.012 },
  ears: [{ type: 'plate', base: [1.02, 0.655], zf: 0.85, up: [0.2, 0.72, 0.68], face: [1, 0, 0.15], b: 0.18, h: 0.18, t: 0.011, cup: 0.4, og: 2.6, lean: 0.05, r: 0.02 }], earK: 0.02, earC: 0xe9a89c,
  eye: { x: 1.11, y: 0.622, r: [0.016, 0.0105, 0.009], fwd: 0.9, c: 0x2a1a12, rim: 0x6a3e38, k: 0.012 },
  add: [{ d: (x, y, z) => { const qx = x - 1.27, r = hyp3((y - 0.482) / 1.05, z) - 0.046, h = Math.abs(qx) - 0.01; return Math.min(Math.max(r, h), 0) + hyp3(Math.max(r, 0), Math.max(h, 0)) - 0.006; }, k: 0.03, c: 0xe8a094, tol: 0.008 }, // the snout disc, barely proud of the muzzle
    { d: pairD((x, y, z) => sdEll(x, y, z, V3a(1.08, 0.47, 0.085), V3a(0.08, 0.06, 0.045))), k: 0.05 }, // the jowls
    { d: (x, y, z) => { if (x < 1.15 || x > 1.262 || Math.abs(z) < 0.025) return 1; const yl = 0.452 - (1.262 - x) * 0.08; return Math.abs(y - yl) - 0.002; }, colOnly: true, c: 0xa86a62, tol: 0.0016 }, // the mouth line
    { cut: true, d: pairD((x, y, z) => sdEll(x, y, z, V3a(1.282, 0.478, 0.019), V3a(0.01, 0.014, 0.008))), k: 0.005 }],
  col: (o, x, y, z, q, ctx, t) => { if (y < 0.06) o.lerp(t.set(0x8a6a5e), ssA(0.06, 0.03, y)); } };
/* birds: a hen (a brown laying hen, red comb and wattles, yellow beak and legs) and a white Pekin duck (orange bill and webbed feet) */
QUADS.chicken = { c: 0xae5a2c, foot: 'bird', sheen: 0.5, sheenC: 0xffd0a0, aoE: 0.002, ao: [0.008, 0.02], legK: 0.02,
  top: [[0, 0.395], [0.035, 0.37], [0.1, 0.305], [0.18, 0.305], [0.25, 0.322], [0.3, 0.355], [0.34, 0.392], [0.37, 0.413], [0.395, 0.403], [0.41, 0.385]],
  bot: [[0, 0.355], [0.035, 0.27], [0.1, 0.17], [0.2, 0.135], [0.28, 0.165], [0.32, 0.245], [0.35, 0.32], [0.375, 0.352], [0.4, 0.368], [0.41, 0.376]],
  wid: [[0, 0.024, 0.02], [0.035, 0.058, 0.048], [0.1, 0.092, 0.082], [0.18, 0.102, 0.092], [0.26, 0.09, 0.08], [0.31, 0.068, 0.066], [0.345, 0.046, 0.046], [0.375, 0.031, 0.031], [0.41, 0.012, 0.012]],
  legs: [{ z: 0.035, pts: [[0.19, 0.16], [0.198, 0.1], [0.2, 0.012]], r: [0.03, 0.0085, 0.0075], mass: [0.19, 0.165, 0.05, 0.05, 0.04] }],
  bounds: [[0.45, 0.375, 0, 0.02]], eye: { x: 0.38, y: 0.39, r: [0.0078, 0.0078, 0.005], fwd: 0.2, up: 0.05, al: [0.0064, 0.0126, 0, 0.001], c: 0xe08a1c, pr: 0.22, dome: 0.16, ball: 1.2, rim: 0xb8342a, lw: 0.0008 },
  add: [{ d: chainD([[0.356, 0.413], [0.37, 0.427], [0.384, 0.423], [0.398, 0.409]], [0.006, 0.012, 0.011, 0.006], 2.2), k: 0.006, c: 0xd02a22, tol: 0.012 }, // the comb
    { d: pairD((x, y, z) => sdEll(x, y, z, V3a(0.396, 0.351, 0.008), V3a(0.01, 0.016, 0.006))), k: 0.006, c: 0xd02a22, tol: 0.012 }, // the wattles
    { d: (x, y, z) => sdCone(x, y, z, V3a(0.403, 0.379, 0), V3a(0.436, 0.369, 0), 0.008, 0.0015), k: 0.004, c: 0xe8bc48, tol: 0.008 }, // the beak
    { d: pairD((x, y, z) => sdEll(x, y, z, V3a(0.17, 0.235, 0.078), V3a(0.1, 0.06, 0.03))), k: 0.02 }], // the wings folded on the sides
  col: (o, x, y, z, q, ctx, t) => { if (y < 0.135 && x > 0.15) o.lerp(t.set(0xe2b33c), ssA(0.135, 0.12, y)); if (x > 0.27 && y > 0.28) o.lerp(t.set(0xd9963e), ssA(0.27, 0.32, x) * 0.75); { const fz = hyp3((x - 0.384) / 1.4, y - 0.386); if (x > 0.365 && fz < 0.013) o.lerp(t.set(0xd2443a), (1 - ssA(0.008, 0.013, fz)) * 0.9); const lb = hyp3((x - 0.366) / 0.7, y - 0.369); if (lb < 0.007) o.lerp(t.set(0xd8473c), (1 - ssA(0.004, 0.007, lb)) * 0.85); } /* the bare red face round the eye, the ear lobe */ if (x < 0.06) o.lerp(t.set(0x3a2418), ssA(0.06, 0.02, x) * 0.8); if (Math.abs(z) > 0.07 && y < 0.28 && y > 0.18) o.lerp(t.set(0x8a3f1c), 0.4); } };
QUADS.duck = { c: 0xf7f5ee, foot: 'bird', web: true, sheen: 0.7, sheenC: 0xffffff, aoE: 0.002, ao: [0.008, 0.02], legK: 0.02,
  top: [[0, 0.215], [0.04, 0.25], [0.1, 0.24], [0.25, 0.25], [0.33, 0.272], [0.37, 0.31], [0.4, 0.36], [0.42, 0.39], [0.45, 0.405], [0.48, 0.392], [0.5, 0.372]],
  bot: [[0, 0.2], [0.05, 0.15], [0.15, 0.1], [0.27, 0.092], [0.34, 0.13], [0.38, 0.2], [0.41, 0.28], [0.43, 0.33], [0.46, 0.348], [0.5, 0.36]],
  wid: [[0, 0.02, 0.02], [0.05, 0.08, 0.07], [0.15, 0.12, 0.1], [0.27, 0.12, 0.1], [0.33, 0.085, 0.075], [0.38, 0.052, 0.046], [0.41, 0.042, 0.04], [0.45, 0.047, 0.047], [0.5, 0.026, 0.026]],
  legs: [{ z: 0.05, pts: [[0.22, 0.11], [0.228, 0.06], [0.23, 0.012]], r: [0.032, 0.0105, 0.009] }],
  bounds: [[0.6, 0.36, 0, 0.04]], eye: { x: 0.47, y: 0.385, r: [0.007, 0.007, 0.005], fwd: 0.2, c: 0x1a1a22 },
  add: [{ d: (x, y, z) => { const qx = Math.max(0, Math.min(1, (x - 0.492) / 0.07)), w = 0.022 + 0.006 * qx, yc = 0.365 - 0.015 * qx; return Math.max(sdEll(x, y, z, V3a(0.53, yc, 0), V3a(0.045, 0.011, w)), 0.488 - x); }, k: 0.008, c: 0xf4c13a, tol: 0.012 }, // the bill
    { d: pairD((x, y, z) => sdEll(x, y, z, V3a(0.19, 0.19, 0.095), V3a(0.13, 0.06, 0.035))), k: 0.025 }],
  col: (o, x, y, z, q, ctx, t) => { if (y < 0.095 && x > 0.17) o.lerp(t.set(0xf0a030), ssA(0.095, 0.08, y)); } };