/* ---------- NURBS: the product's parts as true surfaces, for Rhino ----------
   Each mesh is drawn from a shape whose measurements are known (a rounded box, a cylinder, a turned profile, a pipe, an extruded outline). The shape
   is built again here as exact surfaces, laid where the mesh is by the affine map between the shape's own vertices and the mesh's, and joined into
   one closed solid where it closes. Skins laid out as a grid are fitted with cubic surfaces through their points. What is none of these stays a mesh.
   Surfaces: { du, dv degrees, nu, nv control points, ku, kv knots (openNURBS: degree + n - 1 of them), P [x, y, z, w] by u then v }. */
/* NURBS-CORE-BEGIN */
const nbV = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: (a) => Math.hypot(a[0], a[1], a[2]), dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
/* curves: { d, k, P } */
const nbLine = (a, b) => ({ d: 1, k: [0, 1], P: [[...a, 1], [...b, 1]] });
function nbArc(c, X, Y, a0, a1) { // c + X cos + Y sin, from a0 to a1: quarter turns at most, each a rational quadratic
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 2) - 1e-9)), h = (a1 - a0) / n / 2, w = Math.cos(h), P = [], k = [0, 0], at = (t, r, q) => [c[0] + r * (X[0] * Math.cos(t) + Y[0] * Math.sin(t)), c[1] + r * (X[1] * Math.cos(t) + Y[1] * Math.sin(t)), c[2] + r * (X[2] * Math.cos(t) + Y[2] * Math.sin(t)), q];
  for (let i = 0; i < n; i++) { P.push(at(a0 + 2 * h * i, 1, 1), at(a0 + 2 * h * i + h, 1 / w, w)); if (i) k.push(i, i); } P.push(at(a1, 1, 1)); k.push(n, n);
  if (Math.abs(Math.abs(a1 - a0) - 2 * Math.PI) < 1e-9) P[P.length - 1] = [...P[0]];
  return { d: 2, k, P };
}
function nbEval(c, t) { // de Boor
  const { d, k, P } = c; let i = d - 1; while (i < k.length - d - 0 && k[i + 1] <= t && i + 1 < k.length - d) i++;
  const Q = []; for (let j = 0; j <= d; j++) { const p = P[i - d + 1 + j]; Q.push([p[0] * p[3], p[1] * p[3], p[2] * p[3], p[3]]); }
  for (let r = 1; r <= d; r++) for (let j = d; j >= r; j--) { const lo = k[i - d + j], hi = k[i + 1 + j - r], a = hi > lo ? (t - lo) / (hi - lo) : 0; for (let q = 0; q < 4; q++) Q[j][q] = Q[j - 1][q] * (1 - a) + Q[j][q] * a; }
  const w = Q[d][3]; return [Q[d][0] / w, Q[d][1] / w, Q[d][2] / w];
}
const nbDom = (k) => [k[0], k[k.length - 1]], nbAt = (c, s) => { const [a, b] = nbDom(c.k); return nbEval(c, a + (b - a) * s); };
const nbRev = (c) => { const [a, b] = nbDom(c.k); return { d: c.d, k: c.k.map((x) => a + b - x).reverse(), P: [...c.P].reverse() }; };
/* a C2 cubic through rows of numbers X[i] at the parameters t[i]; closed: the last row repeats the first and the join is smooth too. Returns the knots and the rows of control values */
function nbSpline(t, X, closed) {
  const n = t.length, D = X[0].length;
  if (n === 2) return { d: 1, k: [t[0], t[1]], C: [X[0], X[1]] };
  const h = [], s = []; for (let i = 0; i < n - 1; i++) { h.push(t[i + 1] - t[i]); s.push(X[i].map((x, q) => (X[i + 1][q] - x) / h[i])); }
  const M = Array.from({ length: n }, () => new Float64Array(D));
  const tri = (a, b, c, R) => { const m = b.length, cp = [], dp = []; for (let i = 0; i < m; i++) { const w = b[i] - (i ? a[i] * cp[i - 1] : 0); cp.push(c[i] / w); dp.push(R[i].map((x, q) => (x - (i ? a[i] * dp[i - 1][q] : 0)) / w)); } for (let i = m - 2; i >= 0; i--) for (let q = 0; q < dp[i].length; q++) dp[i][q] -= cp[i] * dp[i + 1][q]; return dp; };
  if (closed && n > 3) { // the slopes of a closed spline: a cyclic system (Sherman-Morrison)
    const m = n - 1, a = [], b = [], c = [], R = []; for (let i = 0; i < m; i++) { const p = (i + m - 1) % m; a.push(h[i]); b.push(2 * (h[i] + h[p])); c.push(h[p]); R.push(Array.from({ length: D + 1 }, (_, q) => (q < D ? 3 * (h[i] * s[p][q] + h[p] * s[i][q]) : 0))); }
    const g = -b[0], al = c[m - 1], be = a[0]; b[0] -= g; b[m - 1] -= (al * be) / g; R[0][D] = g; R[m - 1][D] = al; a[0] = 0; c[m - 1] = 0;
    const y = tri(a, b, c, R), f = be / g, den = 1 + y[0][D] + f * y[m - 1][D];
    for (let q = 0; q < D; q++) { const k = (y[0][q] + f * y[m - 1][q]) / den; for (let i = 0; i < m; i++) M[i][q] = y[i][q] - k * y[i][D]; M[m][q] = M[0][q]; }
  } else {
    const e0 = s[0].map((x, q) => x + (x - s[1][q]) * h[0] / (h[0] + h[1])), e1 = s[n - 2].map((x, q) => x + (x - s[n - 3][q]) * h[n - 2] / (h[n - 2] + h[n - 3])); // the ends leave as the parabola through their three points does
    const a = [0], b = [1], c = [0], R = [e0]; for (let i = 1; i < n - 1; i++) { a.push(h[i]); b.push(2 * (h[i] + h[i - 1])); c.push(h[i - 1]); R.push(s[i].map((x, q) => 3 * (h[i] * s[i - 1][q] + h[i - 1] * x))); } a.push(0); b.push(1); c.push(0); R.push(e1);
    tri(a, b, c, R).forEach((r, i) => M[i].set(r));
  }
  const k = [t[0], t[0], ...t, t[n - 1], t[n - 1]], C = [], N = n + 2; // the control values: the blossom of a piece at three knots in a row
  for (let i = 0; i < N; i++) {
    const u = [k[i], k[i + 1], k[i + 2]], j = Math.min(n - 2, Math.max(0, i - 1)), a = t[j], w = h[j], row = [];
    for (let q = 0; q < D; q++) { const B = [X[j][q], X[j][q] + M[j][q] * w / 3, X[j + 1][q] - M[j + 1][q] * w / 3, X[j + 1][q]]; for (let r = 0; r < 3; r++) { const z = (u[r] - a) / w; for (let e = 0; e < 3 - r; e++) B[e] = B[e] * (1 - z) + B[e + 1] * z; } row.push(B[0]); }
    C.push(row);
  }
  return { d: 3, k, C };
}
/* a line of points cut where it turns sharply, and where long straight steps meet fine ones; points along a straight run dropped. Gives runs of indices */
const NB_TURN = Math.cos(33 * Math.PI / 180);
function nbRuns(P, closed) { // closed: P without its first point repeated
  const n = P.length, at = (i) => P[(i + n) % n], cut = new Set(); let keep = [];
  const line = []; for (let i = 0; i < n; i++) { if (!closed && (i === 0 || i === n - 1)) { cut.add(i); continue; } const a = nbV.sub(at(i), at(i - 1)), b = nbV.sub(at(i + 1), at(i)), c = nbV.dot(a, b) / (nbV.len(a) * nbV.len(b) || 1); line[i] = c > 1 - 2e-8; if (c < NB_TURN) cut.add(i); }
  const L = (i) => (closed ? line[(i + n) % n] : line[i]); for (let i = 0; i < n; i++) { if (!L(i) || !(L(i - 1) || L(i + 1))) { keep.push(i); if (!L(i) && ((L(i + 1) && L(i + 2)) || (L(i - 1) && L(i - 2)))) cut.add(i); } } // a straight stretch: its ends alone, and a piece of its own
  const m = keep.length; if (m < 2) return null;
  for (let q = 0; q < m; q++) { const i = keep[q], p = keep[(q + m - 1) % m], x = keep[(q + 1) % m]; if (!closed && (q === 0 || q === m - 1)) continue; const la = nbV.dist(P[p], P[i]), lb = nbV.dist(P[i], P[x]); if (la > 4 * lb || lb > 4 * la) cut.add(i); }
  const runs = []; if (!closed) { let r = [keep[0]]; for (let q = 1; q < m; q++) { r.push(keep[q]); if (cut.has(keep[q])) { runs.push(r); r = [keep[q]]; } } return { runs, loop: false }; }
  const s = keep.findIndex((i) => cut.has(i)); if (s < 0) return { runs: [[...keep, keep[0]]], loop: true };
  let r = [keep[s]]; for (let q = 1; q <= m; q++) { const i = keep[(s + q) % m]; r.push(i); if (cut.has(i)) { runs.push(r); r = [i]; } } return { runs, loop: false };
}
const nbChord = (P) => { const t = [0]; for (let i = 1; i < P.length; i++) t.push(t[i - 1] + Math.max(1e-12, nbV.dist(P[i], P[i - 1]))); return t; };
function nbThrough(P, loop, t = nbChord(P)) { const s = nbSpline(t, P.map((p) => p.slice(0, 3)), loop); return { d: s.d, k: s.k, P: s.C.map((c) => [c[0], c[1], c[2], 1]) }; }
/* a smooth outline of points as curves end to end */
const nbFit = (P, closed) => { const r = nbRuns(P, closed); return r ? r.runs.map((q) => nbThrough(q.map((i) => P[i]), r.loop)) : []; };
/* surfaces */
const nbSurf = (cu, cv, f) => { const P = []; cu.P.forEach((a) => cv.P.forEach((b) => P.push(f(a, b)))); return { du: cu.d, dv: cv.d, nu: cu.P.length, nv: cv.P.length, ku: cu.k, kv: cv.k, P }; };
const nbRuled = (a, b) => ({ du: a.d, dv: 1, nu: a.P.length, nv: 2, ku: a.k, kv: [0, 1], P: a.P.flatMap((p, i) => [p, b.P[i]]) }); // two curves of one make
const nbQuad = (a, b, c, d) => nbRuled(nbLine(a, b), nbLine(d, c)); // a b c d round the face
/* turned round the y axis: a profile (x the radius, y) through the angles a0 to a1; three's lathe puts the angle 0 on +z and turns to +x */
const nbTurn = (c, a0, a1) => { const A = nbArc([0, 0, 0], [0, 0, 1], [1, 0, 0], a0, a1); return nbSurf(A, c, (a, p) => [a[0] * p[0], p[1], a[2] * p[0], a[3] * p[3]]); };
function nbSide(s, w) { // a side of the surface as a curve: 0 v low, 1 u high, 2 v high, 3 u low
  const P = []; if (w === 0 || w === 2) { for (let i = 0; i < s.nu; i++) P.push(s.P[i * s.nv + (w ? s.nv - 1 : 0)]); return { d: s.du, k: s.ku, P }; }
  for (let j = 0; j < s.nv; j++) P.push(s.P[(w === 1 ? s.nu - 1 : 0) * s.nv + j]); return { d: s.dv, k: s.kv, P };
}
const nbSEval = (s, u, v) => { const Q = []; for (let i = 0; i < s.nu; i++) { const H = { d: s.dv, k: s.kv, P: s.P.slice(i * s.nv, (i + 1) * s.nv) }, [a, b] = nbDom(s.kv); Q.push(nbEvalH(H, a + (b - a) * v)); } const [a, b] = nbDom(s.ku), h = nbEvalH({ d: s.du, k: s.ku, P: Q, hom: true }, a + (b - a) * u); return [h[0] / h[3], h[1] / h[3], h[2] / h[3]]; };
function nbEvalH(c, t) { const { d, k, P } = c; let i = d - 1; while (i + 1 < k.length - d && k[i + 1] <= t) i++; const Q = []; for (let j = 0; j <= d; j++) { const p = P[i - d + 1 + j]; Q.push(c.hom ? [...p] : [p[0] * p[3], p[1] * p[3], p[2] * p[3], p[3]]); } for (let r = 1; r <= d; r++) for (let j = d; j >= r; j--) { const lo = k[i - d + j], hi = k[i + 1 + j - r], a = hi > lo ? (t - lo) / (hi - lo) : 0; for (let q = 0; q < 4; q++) Q[j][q] = Q[j - 1][q] * (1 - a) + Q[j][q] * a; } return Q[d]; }
const nbMapP = (p, M) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + M[3], M[4] * p[0] + M[5] * p[1] + M[6] * p[2] + M[7], M[8] * p[0] + M[9] * p[1] + M[10] * p[2] + M[11], p[3]];
/* faces, before they are joined: { s } a whole surface, or { loops } a flat face inside closed chains of curves (the first the outline, the rest holes) */
const nbMove = (F, M) => F.map((f) => (f.s ? { s: { ...f.s, P: f.s.P.map((p) => nbMapP(p, M)) } } : { loops: f.loops.map((l) => l.map((c) => ({ ...c, P: c.P.map((p) => nbMapP(p, M)) }))) }));
const nbSmall = (c, e) => c.P.every((p) => nbV.dist(p, c.P[0]) < e);

/* the faces joined: shared edges found by where they run, each face turned the same way as its neighbours. Returns the tables openNURBS keeps for a polysurface, or null */
function nbBrep(faces, tol = 1e-3) {
  const B = { C2: [], C3: [], S: [], V: [], E: [], T: [], L: [], F: [] }, cell = new Map(), ck = (p, e) => p.map((x) => Math.round(x / e)).join();
  const near = (map, p, e, test) => { const q = p.map((x) => Math.floor(x / e)); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const i of map.get(`${q[0] + a},${q[1] + b},${q[2] + c}`) || []) if (test(i)) return i; return -1; };
  const put = (map, p, e, i) => { const k = p.map((x) => Math.floor(x / e)).join(); map.has(k) ? map.get(k).push(i) : map.set(k, [i]); };
  const vert = (p) => { let i = near(cell, p, tol, (j) => nbV.dist(B.V[j].p, p) < tol); if (i < 0) { i = B.V.length; B.V.push({ p, e: [] }); put(cell, p, tol, i); } return i; }, mids = new Map(), me = tol * 4; let own = -1; // own: the flat face being made, which never meets itself along an edge
  const edge = (c) => { // the edge this curve runs along, and whether it runs the other way
    const a = vert(nbAt(c, 0)), b = vert(nbAt(c, 1)), m = nbAt(c, 0.5), q = nbAt(c, 0.25), r = nbAt(c, 0.75); let rev = false;
    const i = near(mids, m, me, (j) => { const e = B.E[j]; if (e.t.length > 1 || nbV.dist(e.m, m) > me || (own >= 0 && e.t.length && B.L[B.T[e.t[0]].l].f === own)) return false; if (e.v[0] === a && e.v[1] === b && nbV.dist(e.q, q) < me && nbV.dist(e.r, r) < me) { rev = false; return true; } if (e.v[0] === b && e.v[1] === a && nbV.dist(e.q, r) < me && nbV.dist(e.r, q) < me) { rev = true; return true; } return false; });
    if (i >= 0) return [i, rev];
    const k = B.E.length; B.E.push({ c: B.C3.length, v: [a, b], t: [], m, q, r, tol: 0 }); B.C3.push(c); B.V[a].e.push(k); B.V[b].e.push(k); put(mids, m, me, k); return [k, false];
  };
  const trim = (L, c2, c3, iso, back, off = 0) => { // back: the trim runs against the curve c3
    const ti = B.T.length, t = { c: B.C2.length, l: L, iso, e: -1, rev: 0, v: null }; B.C2.push(c2);
    if (!c3) { const v = vert(back); t.v = [v, v]; } else { const [e, r] = edge(c3); t.e = e; t.rev = r !== back ? 1 : 0; const v = B.E[e].v; t.v = t.rev ? [v[1], v[0]] : [...v]; B.E[e].t.push(ti); if (off > B.E[e].tol) B.E[e].tol = off; }
    B.T.push(t); B.L[L].t.push(ti);
  };
  const l2 = (a, b) => ({ d: 1, k: [0, nbV.dist([...a, 0], [...b, 0]) || 1], P: [[a[0], a[1], 0, 1], [b[0], b[1], 0, 1]] });
  for (const f of faces) {
    const fi = B.F.length, F = { s: B.S.length, l: [], rev: 0 };
    if (f.s) {
      const s = f.s, [u0, u1] = nbDom(s.ku), [v0, v1] = nbDom(s.kv), L = B.L.length, side = [0, 1, 2, 3].map((w) => nbSide(s, w)), flat = side.map((c) => nbSmall(c, tol)); if (flat.filter(Boolean).length > 2 || (flat[0] && flat[1]) || (flat[1] && flat[2]) || (flat[2] && flat[3]) || (flat[3] && flat[0]) || !(u1 - u0 > 1e-9) || !(v1 - v0 > 1e-9)) continue; // a face come to nothing
      own = -1;
      B.S.push(s); B.F.push(F); F.l.push(L); B.L.push({ t: [], f: fi, type: 1 });
      const C = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
      for (let w = 0; w < 4; w++) trim(L, l2(C[w], C[(w + 1) % 4]), flat[w] ? null : side[w], [4, 5, 6, 3][w], flat[w] ? side[w].P[0].slice(0, 3) : w > 1);
    } else {
      const loops = f.loops.map((l) => l.filter((c) => !nbSmall(c, tol) || vert(nbAt(c, 0)) !== vert(nbAt(c, 1)))).filter((l) => l.length); if (!loops.length) continue;
      const pts = loops[0].flatMap((c) => [0, 0.25, 0.5, 0.75].map((t) => nbAt(c, t))), o = pts[0]; let N = [0, 0, 0]; for (let i = 0; i < pts.length; i++) N = nbV.add(N, nbV.cross(nbV.sub(pts[i], o), nbV.sub(pts[(i + 1) % pts.length], o))); if (!(nbV.len(N) > tol * tol)) continue; N = nbV.unit(N);
      let X = null; for (let i = 1; i < pts.length && !X; i++) if (nbV.dist(pts[i], pts[i - 1]) > tol) X = nbV.unit(nbV.sub(pts[i], pts[i - 1])); if (!X) continue; X = nbV.unit(nbV.add(X, N, -nbV.dot(X, N))); const Y = nbV.cross(N, X), to2 = (p) => { const d = nbV.sub(p, o); return [nbV.dot(d, X), nbV.dot(d, Y)]; };
      let off = 0; for (const l of loops) for (const c of l) for (const p of c.P) off = Math.max(off, Math.abs(nbV.dot(nbV.sub(p, o), N))); if (off > tol * 20) return null; off = off > tol ? off * 1.5 + tol : 0; own = fi;
      const ax = [[], []], snap = (q) => q.map((x, i) => { let b = x, d = tol; for (const y of ax[i]) if (Math.abs(y - x) < d) { d = Math.abs(y - x); b = y; } return b; }), ends = loops.flatMap((l) => l.flatMap((c) => [0, 1].map((t) => to2(B.V[vert(nbAt(c, t))].p)))); // points in the plane, lined up where they all but are (openNURBS asks which trims run along the plane's own lines)
      for (const q of ends) for (let i = 0; i < 2; i++) if (snap(q)[i] === q[i] && !ax[i].includes(q[i])) ax[i].push(q[i]);
      const flat2 = (c) => ({ d: c.d, k: c.k, P: c.P.map((p, i) => { const e = i === 0 || i === c.P.length - 1, a = snap(to2(e ? B.V[vert(p.slice(0, 3))].p : p)); return [a[0], a[1], 0, p[3]]; }) });
      let lo = [1e99, 1e99], hi = [-1e99, -1e99]; for (const c of loops[0]) for (const p of flat2(c).P) for (let i = 0; i < 2; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
      if (!(hi[0] - lo[0] > tol && hi[1] - lo[1] > tol)) continue;
      for (let i = 0; i < 2; i++) { const d = (hi[i] - lo[i]) * 0.01; if (!ax[i].includes(lo[i])) lo[i] -= d; if (!ax[i].includes(hi[i])) hi[i] += d; } // a rounded side: the plane goes on a little past it
      const at3 = (x, y) => [...nbV.add(nbV.add(o, X, x), Y, y), 1]; B.S.push({ du: 1, dv: 1, nu: 2, nv: 2, ku: [lo[0], hi[0]], kv: [lo[1], hi[1]], P: [at3(lo[0], lo[1]), at3(lo[0], hi[1]), at3(hi[0], lo[1]), at3(hi[0], hi[1])] }); B.F.push(F);
      loops.forEach((l, li) => {
        let A = 0; const q = l.flatMap((c) => [0, 0.25, 0.5, 0.75].map((t) => to2(nbAt(c, t)))); for (let i = 0; i < q.length; i++) { const b = q[(i + 1) % q.length]; A += q[i][0] * b[1] - q[i][1] * b[0]; }
        const ch = (A < 0) === (li === 0) ? [...l].reverse().map((c) => nbRev(c)) : l, L = B.L.length; B.L.push({ t: [], f: fi, type: li ? 2 : 1 }); F.l.push(L);
        for (const c of ch) { const c2 = flat2(c); let iso = 0; for (const [x, v, W, E] of [[0, 1, 3, 5], [1, 2, 4, 6]]) if (!iso && c2.P.every((p) => p[x] === c2.P[0][x])) iso = c2.P[0][x] === lo[x] ? W : c2.P[0][x] === hi[x] ? E : v; trim(L, c2, c, iso, false, off); }
      });
    }
  }
  if (!B.F.length) return null;
  for (const t of B.T) { const e = t.e < 0 ? null : B.E[t.e]; t.type = !e ? 4 : e.t.length === 1 ? 1 : B.T[e.t[0]].l === B.T[e.t[1]].l ? 3 : 2; }
  B.solid = B.E.every((e) => e.t.length === 2);
  const seen = B.F.map(() => false), fo = (t) => B.L[B.T[t].l].f; B.shells = []; // neighbours face the same way: a shared edge runs one way in each
  for (let i = 0; i < B.F.length; i++) { if (seen[i]) continue; const q = [i]; seen[i] = true; for (let h = 0; h < q.length; h++) for (const l of B.F[q[h]].l) for (const t of B.L[l].t) { const e = B.T[t].e; if (e < 0) continue; for (const o of B.E[e].t) { const g = fo(o); if (o === t || seen[g]) continue; seen[g] = true; B.F[g].rev = (B.T[o].rev ^ B.T[t].rev) ? B.F[q[h]].rev : 1 - B.F[q[h]].rev; q.push(g); } } B.shells.push(q); }
  return B;
}
/* little triangles over the faces (a flat face: a fan from its first point), to tell inside from outside and to measure */
function nbTris(B, fi, cb) {
  const f = B.F[fi], s = B.S[f.s], emit = (a, b, c) => (f.rev ? cb(a, c, b) : cb(a, b, c));
  if (f.l.length === 1 && B.L[f.l[0]].t.length === 4 && B.L[f.l[0]].t.every((t) => B.T[t].iso > 2)) { const spans = (k) => new Set(k).size - 1, nu = Math.min(24, s.du === 1 ? spans(s.ku) : spans(s.ku) * 3), nv = Math.min(24, s.dv === 1 ? spans(s.kv) : spans(s.kv) * 3), G = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) G.push(nbSEval(s, i / nu, j / nv)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; emit(G[a], G[b], G[b + 1]); emit(G[a], G[b + 1], G[a + 1]); } return; }
  for (const l of f.l) { const p = B.L[l].t.flatMap((ti) => { const t = B.T[ti], c = B.C3[B.E[t.e].c], q = []; for (let i = 0; i < 12; i++) q.push(nbAt(c, t.rev ? 1 - i / 12 : i / 12)); return c.d === 1 && c.P.length === 2 ? [q[0]] : q; }); for (let i = 1; i < p.length - 1; i++) emit(p[0], p[i], p[i + 1]); }
}
/* NURBS-CORE-END */

/* three's shapes as faces, each in the shape's own frame */
const NB_Z = 1e-5;
const nbDisc = (r, y, a0, a1) => { const full = Math.abs(Math.abs(a1 - a0) - 2 * Math.PI) < 1e-6, A = nbArc([0, y, 0], [0, 0, r], [r, 0, 0], a0, a1); return { loops: [full ? [A] : [nbLine([0, y, 0], A.P[0].slice(0, 3)), A, nbLine(A.P[A.P.length - 1].slice(0, 3), [0, y, 0])]] }; };
const nbPoly = (P) => ({ loops: [P.map((p, i) => nbLine(p, P[(i + 1) % P.length]))] });
function nbBox(w, h, d, r) {
  const a = [w / 2, h / 2, d / 2]; r = Math.min(r || 0, ...a);
  if (r < NB_Z) { const c = (x, y, z) => [x * a[0], y * a[1], z * a[2]], F = []; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const p = [0, 0, 0]; p[i] = s; p[(i + 1) % 3] = u; p[(i + 2) % 3] = v; return c(...p); }); F.push({ s: nbQuad(...q) }); } return F; }
  const k = a.map((x) => (x - r < NB_Z ? 0 : x - r)), F = [], R = k.map((x, i) => a[i] - x), ax = (i, v) => { const p = [0, 0, 0]; p[i] = v; return p; }; // the flats, the rounded edges, the corners; a side all taken by its rounds has no flat
  for (let i = 0; i < 3; i++) { const u = (i + 1) % 3, v = (i + 2) % 3;
    if (k[u] && k[v]) for (const s of [-1, 1]) F.push({ s: nbQuad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const p = [0, 0, 0]; p[i] = s * a[i]; p[u] = x * k[u]; p[v] = y * k[v]; return p; })) });
    if (k[i]) for (const x of [-1, 1]) for (const y of [-1, 1]) { const arc = (z) => { const c = [0, 0, 0]; c[i] = z * k[i]; c[u] = x * k[u]; c[v] = y * k[v]; return nbArc(c, ax(u, x * R[u]), ax(v, y * R[v]), 0, Math.PI / 2); }; F.push({ s: nbRuled(arc(-1), arc(1)) }); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const A = nbArc([0, 0, 0], [1, 0, 0], [0, 0, 1], 0, Math.PI / 2), C = nbArc([0, 0, 0], [1, 0, 0], [0, 1, 0], 0, Math.PI / 2); F.push({ s: nbSurf(A, C, (p, q) => [x * (k[0] + R[0] * p[0] * q[0]), y * (k[1] + R[1] * q[1]), z * (k[2] + R[2] * p[2] * q[0]), p[3] * q[3]]) }); }
  return F;
}
function nbCyl(rt, rb, h, n, open, t0, tl) {
  const top = h / 2, F = [], rod = h > 16 * Math.max(rt, rb), full = Math.abs(tl - 2 * Math.PI) < 1e-6; rt = rt < NB_Z ? 0 : rt; rb = rb < NB_Z ? 0 : rb;
  if (n <= 6 && !rod) { const at = (i, r, y) => { const a = t0 + (i % (full ? n : n + 1)) / n * tl; return [r * Math.sin(a), y, r * Math.cos(a)]; }; for (let i = 0; i < n; i++) F.push(rt && rb ? { s: nbQuad(at(i, rb, -top), at(i + 1, rb, -top), at(i + 1, rt, top), at(i, rt, top)) } : nbPoly(rt ? [[0, -top, 0], at(i + 1, rt, top), at(i, rt, top)] : [at(i, rb, -top), at(i + 1, rb, -top), [0, top, 0]])); if (!open) for (const [r, y] of [[rt, top], [rb, -top]]) if (r) F.push(nbPoly([...(full ? [] : [[0, y, 0]]), ...Array.from({ length: full ? n : n + 1 }, (_, i) => at(i, r, y))])); return F; }
  F.push({ s: nbTurn(nbLine([rb, -top, 0], [rt, top, 0]), t0, t0 + tl) }); if (!open) for (const [r, y] of [[rt, top], [rb, -top]]) if (r) F.push(nbDisc(r, y, t0, t0 + tl)); return F;
}
const nbBall = (r, p0, pl, a0, al) => [{ s: nbTurn(nbArc([0, 0, 0], [0, r, 0], [r, 0, 0], a0, a0 + al), p0 - Math.PI / 2, p0 - Math.PI / 2 + pl) }]; // three's sphere: -x at the angle 0, turning to +z
function nbLathe(pts, p0, pl) {
  const P = []; for (const q of pts) { const p = [q.x < 1.6e-4 ? 0 : q.x, q.y, 0]; if (!P.length || nbV.dist(p, P[P.length - 1]) > 2e-6) P.push(p); } if (P.length < 2) return null;
  const ring = nbV.dist(P[0], P[P.length - 1]) < 2e-6 && P.length > 3; if (ring) P.pop(); // a closed section
  return nbFit(P, ring).filter((c) => c.P.some((p) => p[0] > NB_Z)).map((c) => ({ s: nbTurn(c, p0, p0 + pl) }));
}
function nbPipe(C, N, Bn, r, closed) { // a round pipe through its rings; cut at the corners, its ends closed
  const R = nbRuns(closed ? C.slice(0, -1) : C, closed); if (!R) return null; const F = [], A = nbArc([0, 0, 0], [1, 0, 0], [0, 1, 0], 0, 2 * Math.PI), ends = [];
  for (const run of R.runs) { const t = nbChord(run.map((i) => C[i])), X = run.map((i) => A.P.flatMap((a) => [0, 1, 2].map((q) => C[i][q] + r * (a[0] * N[i][q] + a[1] * Bn[i][q])))), s = nbSpline(t, X, R.loop); F.push({ s: { du: s.d, dv: 2, nu: s.C.length, nv: A.P.length, ku: s.k, kv: A.k, P: s.C.flatMap((c) => A.P.map((a, j) => [c[j * 3], c[j * 3 + 1], c[j * 3 + 2], a[3]])) } }); }
  if (!closed) { ends.push(nbSide(F[0].s, 3), nbSide(F[F.length - 1].s, 1)); for (const e of ends) F.push({ loops: [[e]] }); } return F;
}
/* a shape's outline as curves, straight and round ones exact, points close together taken as one smooth line. Each with the way it moves when the outline grows (V: the same make of curve) */
function nbOutline(path) {
  const C = [], pts = []; let run = [];
  const flush = (close) => { if (run.length > 1) { const P = run.map((p) => [p.x, p.y, 0]).filter((p, i, a) => !i || nbV.dist(p, a[i - 1]) > 1e-7), ring = close && P.length > 3 && nbV.dist(P[0], P[P.length - 1]) < 1e-6; if (ring) P.pop(); if (P.length > 1) C.push(...nbFit(P, ring)); } run = []; };
  for (const c of path.curves) { const a = c.getPoint(0), b = c.getPoint(1); if (run.length && Math.hypot(run[run.length - 1].x - a.x, run[run.length - 1].y - a.y) > 1e-6) run.push(a);
    if (c.isLineCurve) { if (!run.length) run.push(a); run.push(b); continue; }
    if (c.isEllipseCurve) { flush(); let d = c.aEndAngle - c.aStartAngle; const T = 2 * Math.PI, same = Math.abs(d) < 1e-12; while (d < 0) d += T; while (d > T + 1e-12) d -= T; if (d < 1e-12) d = same ? 0 : T; if (c.aClockwise && !same) d = d === T ? -T : d - T; if (!d) continue; const q = Math.cos(c.aRotation || 0), s = Math.sin(c.aRotation || 0); C.push(Object.assign(nbArc([c.aX, c.aY, 0], [c.xRadius * q, c.xRadius * s, 0], [-c.yRadius * s, c.yRadius * q, 0], c.aStartAngle, c.aStartAngle + d), Math.abs(c.xRadius - c.yRadius) < 1e-9 ? { cen: [c.aX, c.aY, 0] } : {})); run = [b]; continue; }
    if (c.isQuadraticBezierCurve || c.isCubicBezierCurve) { flush(); const v = c.isCubicBezierCurve ? [c.v0, c.v1, c.v2, c.v3] : [c.v0, c.v1, c.v2], d = v.length - 1; C.push({ d, k: [...Array(d).fill(0), ...Array(d).fill(1)], P: v.map((p) => [p.x, p.y, 0, 1]) }); run = [b]; continue; }
    if (c.isSplineCurve) { if (!run.length) run.push(a); const n = c.points.length * 6; for (let i = 1; i <= n; i++) run.push(c.getPoint(i / n)); continue; }
    return null; }
  const only = !C.length, first = only ? run[0] : { x: C[0].P[0][0], y: C[0].P[0][1] }; if (run.length && Math.hypot(run[run.length - 1].x - first.x, run[run.length - 1].y - first.y) > 1e-6) run.push(first); flush(only);
  return C.length ? C.filter((c) => !nbSmall(c, 1e-7)) : null;
}
function nbArea2(C) { let A = 0; const q = C.flatMap((c) => [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].map((t) => nbAt(c, t))); q.forEach((p, i) => { const b = q[(i + 1) % q.length]; A += p[0] * b[1] - p[1] * b[0]; }); return A / 2; }
function nbGrow(C, out) { // out: +1 the outline grows outward, -1 a hole closes in
  const sg = (nbArea2(C) > 0 ? 1 : -1) * out, nor = (c, s) => { const e = 1e-4, a = nbAt(c, Math.max(0, s - e)), b = nbAt(c, Math.min(1, s + e)), t = nbV.unit(nbV.sub(b, a)); return [t[1] * sg, -t[0] * sg, 0]; }, n = C.length, J = C.map((c, i) => { const a = nor(C[(i + n - 1) % n], 1), b = nor(c, 0), k = 1 + nbV.dot(a, b); return k < 0.05 ? b : [(a[0] + b[0]) / k, (a[1] + b[1]) / k, 0]; }); // at a corner: both sides' way at once
  return C.map((c, i) => { const v0 = J[i], v1 = J[(i + 1) % n]; if (c.d === 1 && c.P.length === 2) return { c, V: [v0, v1] };
    if (c.cen && nbV.dist(v0, nor(c, 0)) < 0.02 && nbV.dist(v1, nor(c, 1)) < 0.02) { const R = nbV.dist(nbAt(c, 0), c.cen), o = nbV.dot(nbV.sub(nbAt(c, 0), c.cen), nor(c, 0)) > 0 ? 1 : -1; return { c, V: c.P.map((p) => [o * (p[0] - c.cen[0]) / R, o * (p[1] - c.cen[1]) / R, 0]) }; }
    const m = 24, t = [], X = []; for (let q = 0; q <= m; q++) { const s = q / m, p = nbAt(c, s), v = q === 0 ? v0 : q === m ? v1 : nor(c, s); t.push(s); X.push([p[0], p[1], v[0], v[1]]); } const z = nbSpline(t, X, n === 1); return { c: { d: z.d, k: z.k, P: z.C.map((r) => [r[0], r[1], 0, 1]) }, V: z.C.map((r) => [r[2], r[3], 0]) }; });
}
function nbExtrude(shapes, o) {
  const F = [], dep = o.depth !== undefined ? o.depth : 1, bev = o.bevelEnabled !== undefined ? o.bevelEnabled : true, T = bev ? o.bevelThickness ?? 0.2 : 0, Z = bev ? o.bevelSize ?? T - 0.1 : 0, off = bev ? o.bevelOffset ?? 0 : 0, sg = o.bevelSegments ?? 3; if (o.extrudePath) return null;
  for (const sh of [].concat(shapes)) { const all = [sh, ...sh.holes].map(nbOutline); if (all.some((x) => !x)) return null;
    const G = all.map((c, i) => nbGrow(c, i ? -1 : 1)); for (const g of G) g.forEach((a, i) => { const b = g[(i + 1) % g.length], x = a.V[a.V.length - 1], y = b.V[0]; if (b !== a && nbV.dist(x, y) < 0.05) { const m = nbV.add(x, y).map((q) => q / 2); a.V[a.V.length - 1] = m; b.V[0] = [...m]; } }); // the same way out where two curves meet
    const at = (g, b, z) => g.map(({ c, V }) => ({ d: c.d, k: c.k, P: c.P.map((p, i) => [p[0] + V[i][0] * b, p[1] + V[i][1] * b, z, p[3]]) })), has = bev && (T > NB_Z || Math.abs(Z) > NB_Z), lo = -T, hi = dep + T;
    F.push({ loops: G.map((g) => at(g, off, lo)) }, { loops: G.map((g) => at(g, off, hi)) });
    for (const g of G) { const a = at(g, Z + off, 0), b = at(g, Z + off, dep); if (dep > NB_Z / 2) a.forEach((c, i) => F.push({ s: nbRuled(c, b[i]) }));
      if (has && sg > 0) for (const [z0, s] of [[0, -1], [dep, 1]]) { const pr = sg === 1 ? nbLine([off, z0 + s * T, 0], [Z + off, z0, 0]) : nbArc([off, z0, 0], [0, s * T, 0], [Z, 0, 0], 0, Math.PI / 2); for (const { c, V } of g) { const P = []; c.P.forEach((p, i) => pr.P.forEach((q) => P.push([p[0] + V[i][0] * q[0], p[1] + V[i][1] * q[0], q[1], p[3] * q[3]]))); F.push({ s: { du: c.d, dv: pr.d, nu: c.P.length, nv: pr.P.length, ku: c.k, kv: pr.k, P } }); } } } }
  return F;
}
function nbFaces(type, p) {
  const T2 = 2 * Math.PI;
  switch (type) {
    case 'RBox': return nbBox(p.width, p.height, p.depth, p.radius);
    case 'BoxGeometry': return nbBox(p.width, p.height, p.depth, 0);
    case 'CylinderGeometry': return nbCyl(p.radiusTop, p.radiusBottom, p.height, p.radialSegments, p.openEnded, p.thetaStart, p.thetaLength);
    case 'ConeGeometry': return nbCyl(0, p.radius, p.height, p.radialSegments, p.openEnded, p.thetaStart, p.thetaLength);
    case 'SphereGeometry': return nbBall(p.radius, p.phiStart, p.phiLength, p.thetaStart, Math.min(p.thetaLength, Math.PI - p.thetaStart));
    case 'IcosahedronGeometry': case 'OctahedronGeometry': case 'DodecahedronGeometry': return p.detail > 0 ? nbBall(p.radius, 0, T2, 0, Math.PI) : null;
    case 'TorusGeometry': { const R = p.radius, r = p.tube, c = nbArc([R, 0, 0], [r, 0, 0], [0, 0, r], 0, T2), A = nbArc([0, 0, 0], [1, 0, 0], [0, 1, 0], 0, p.arc), s = nbSurf(A, c, (a, q) => [a[0] * q[0], a[1] * q[0], q[2], a[3] * q[3]]), F = [{ s }]; if (p.arc < T2 - 1e-6) F.push({ loops: [[nbSide(s, 3)]] }, { loops: [[nbSide(s, 1)]] }); return F; }
    case 'CapsuleGeometry': { const r = p.radius, h = p.length / 2, F = [{ s: nbTurn(nbArc([0, -h, 0], [0, -r, 0], [r, 0, 0], 0, Math.PI / 2), 0, T2) }, { s: nbTurn(nbArc([0, h, 0], [r, 0, 0], [0, r, 0], 0, Math.PI / 2), 0, T2) }]; if (h > NB_Z) F.push({ s: nbTurn(nbLine([r, -h, 0], [r, h, 0]), 0, T2) }); return F; }
    case 'LatheGeometry': return p.segments > 6 ? nbLathe(p.points, p.phiStart, p.phiLength) : null;
    case 'PlaneGeometry': { const x = p.width / 2, y = p.height / 2; return [{ s: nbQuad([-x, -y, 0], [x, -y, 0], [x, y, 0], [-x, y, 0]) }]; }
    case 'CircleGeometry': { if (p.segments <= 6) { const P = [], full = p.thetaLength > T2 - 1e-6, n = p.segments; if (!full) P.push([0, 0, 0]); for (let i = 0; i < n + (full ? 0 : 1); i++) { const a = p.thetaStart + i / n * p.thetaLength; P.push([p.radius * Math.cos(a), p.radius * Math.sin(a), 0]); } return [nbPoly(P)]; } const A = nbArc([0, 0, 0], [p.radius, 0, 0], [0, p.radius, 0], p.thetaStart, p.thetaStart + p.thetaLength); return [{ loops: [p.thetaLength > T2 - 1e-6 ? [A] : [nbLine([0, 0, 0], A.P[0].slice(0, 3)), A, nbLine(A.P[A.P.length - 1].slice(0, 3), [0, 0, 0])]] }]; }
    case 'RingGeometry': { const A = (r) => nbArc([0, 0, 0], [r, 0, 0], [0, r, 0], p.thetaStart, p.thetaStart + p.thetaLength), o = A(p.outerRadius), i = A(Math.max(p.innerRadius, NB_Z)); return p.thetaSegments <= 6 ? null : p.thetaLength > T2 - 1e-6 ? [{ loops: [[o], [i]] }] : [{ s: nbRuled(i, o) }]; }
    case 'ShapeGeometry': { const F = []; for (const s of [].concat(p.shapes)) { const l = [s, ...s.holes].map(nbOutline); if (l.some((x) => !x)) return null; F.push({ loops: l }); } return F; }
    case 'ExtrudeGeometry': return nbExtrude(p.shapes, p.options);
    case 'TubeGeometry': { const g = new THREE.TubeGeometry(p.path, p.tubularSegments, p.radius, p.radialSegments, p.closed), C = [], n = p.tubularSegments, A = (v) => v.map((q) => [q.x, q.y, q.z]); for (let i = 0; i <= n; i++) { const q = p.path.getPointAt(i / n); C.push([q.x, q.y, q.z]); } return nbPipe(C, A(g.normals), A(g.binormals), p.radius, p.closed); }
  }
  return null;
}
const nbAgain = { RBox: (p) => new RBG0(p.width, p.height, p.depth, p.seg, p.radius), BoxGeometry: (p) => new THREE.BoxGeometry(p.width, p.height, p.depth, p.widthSegments, p.heightSegments, p.depthSegments), CylinderGeometry: (p) => new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, p.radialSegments, p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength), ConeGeometry: (p) => new THREE.ConeGeometry(p.radius, p.height, p.radialSegments, p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength), SphereGeometry: (p) => new THREE.SphereGeometry(p.radius, p.widthSegments, p.heightSegments, p.phiStart, p.phiLength, p.thetaStart, p.thetaLength), TorusGeometry: (p) => new THREE.TorusGeometry(p.radius, p.tube, p.radialSegments, p.tubularSegments, p.arc), CapsuleGeometry: (p) => new THREE.CapsuleGeometry(p.radius, p.length, p.capSegments, p.radialSegments), LatheGeometry: (p) => new THREE.LatheGeometry(p.points, p.segments, p.phiStart, p.phiLength), PlaneGeometry: (p) => new THREE.PlaneGeometry(p.width, p.height, p.widthSegments, p.heightSegments), CircleGeometry: (p) => new THREE.CircleGeometry(p.radius, p.segments, p.thetaStart, p.thetaLength), RingGeometry: (p) => new THREE.RingGeometry(p.innerRadius, p.outerRadius, p.thetaSegments, p.phiSegments, p.thetaStart, p.thetaLength), ShapeGeometry: (p) => new THREE.ShapeGeometry(p.shapes, p.curveSegments), ExtrudeGeometry: (p) => new THREE.ExtrudeGeometry(p.shapes, p.options), TubeGeometry: (p) => new THREE.TubeGeometry(p.path, p.tubularSegments, p.radius, p.radialSegments, p.closed), IcosahedronGeometry: (p) => new THREE.IcosahedronGeometry(p.radius, p.detail), OctahedronGeometry: (p) => new THREE.OctahedronGeometry(p.radius, p.detail), DodecahedronGeometry: (p) => new THREE.DodecahedronGeometry(p.radius, p.detail) };
/* the affine map taking the points A onto B (flat lists of x, y, z), or null where none does: then the mesh was bent after it was made */
function nbAffine(A, B) {
  const n = A.length / 3; if (n < 3 || A.length !== B.length) return null; const c = [0, 0, 0], e = [0, 0, 0]; for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) { c[q] += A[i * 3 + q] / n; e[q] += B[i * 3 + q] / n; }
  const H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], G = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let size = 0; for (let i = 0; i < n; i++) { const a = [0, 1, 2].map((q) => A[i * 3 + q] - c[q]), b = [0, 1, 2].map((q) => B[i * 3 + q] - e[q]); size = Math.max(size, nbV.len(b)); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { H[r][q] += a[r] * a[q]; G[r][q] += b[r] * a[q]; } }
  const tr = H[0][0] + H[1][1] + H[2][2]; if (!(tr > 0)) return null; let fl = -1; for (let q = 0; q < 3; q++) if (H[q][q] < tr * 1e-12) fl = q; if (fl >= 0) { for (let q = 0; q < 3; q++) H[fl][q] = H[q][fl] = 0; H[fl][fl] = 1; } // a flat shape: the missing way is square to the other two
  const X = [nbV.cross(H[1], H[2]), nbV.cross(H[2], H[0]), nbV.cross(H[0], H[1])], det = nbV.dot(H[0], X[0]); if (!(Math.abs(det) > 0)) return null; const M = G.map((g) => [0, 1, 2].map((q) => (g[0] * X[q][0] + g[1] * X[q][1] + g[2] * X[q][2]) / det));
  if (fl >= 0) { const u = (fl + 1) % 3, v = (fl + 2) % 3, z = nbV.unit(nbV.cross([M[0][u], M[1][u], M[2][u]], [M[0][v], M[1][v], M[2][v]])); for (let r = 0; r < 3; r++) M[r][fl] = z[r]; }
  const R = M.flatMap((m, r) => [...m, e[r] - nbV.dot(m, c)]), lim = Math.max(2e-6, size * 2e-5); for (let i = 0; i < n; i++) { const p = nbMapP([A[i * 3], A[i * 3 + 1], A[i * 3 + 2], 1], R); if (Math.hypot(p[0] - B[i * 3], p[1] - B[i * 3 + 1], p[2] - B[i * 3 + 2]) > lim) return null; }
  return R;
}
/* a skin made of points, as surfaces: its triangles paired into the four-sided cells they were laid out as, the cells gathered into rectangles of rows and columns
   (cut along creases, along the lines that leave an odd corner, and where the spacing jumps), and a cubic surface put through each. Flat areas become one trimmed plane.
   q: { pos, nrm, idx } in mm, all joined up. Null where the triangles follow no such layout (a cloth draped, a body carved): that stays a mesh */
function nbQuilt(q, strict) { // strict: cells only where the triangles are numbered even, odd
  const P = q.V.slice(), nt = q.T.length, K = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a), nor = (v) => { let n = [0, 0, 0]; for (let i = 1; i < v.length - 1; i++) n = nbV.add(n, nbV.cross(nbV.sub(P[v[i]], P[v[0]]), nbV.sub(P[v[i + 1]], P[v[0]]))); return n; };
  /* pairs of triangles drawn one after the other */
  let F = []; const good = (t) => t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2];
  { const by = new Map(); q.T.forEach((t, i) => t.v.forEach((v, z) => (by.has(v) ? by.get(v).push([i, z]) : by.set(v, [[i, z]])))); for (const l of by.values()) if (l.length > 8) { const n = q.T[l[0][0]].n[l[0][1]]; if (l.every(([i, z]) => nbV.dot(q.T[i].n[z], n) > 0.9)) for (const [i] of l) q.T[i].fan = true; } } // so many round one point, smoothly: its tip
  for (const z of [0, 1, 2]) for (let i = 0; i < nt; i++) { const v = q.T[i].v[z]; let j = i + 1; while (j < nt && q.T[j].v.includes(v)) j++; if (j - i > 3) for (let k = i; k < j; k++) q.T[k].fan = true; } // four or more in a row round one point: a fan
  for (let i = 0; i < nt; i++) { const a = q.T[i], b = q.T[i + 1]; if (a.fan) { if (good(a.v)) F.push({ v: [...a.v], n: [...a.n], t: 1 }); continue; } if (!good(a.v)) { if (b && good(b.v) && !a.end) { F.push({ v: [...b.v], n: [...b.n], t: 1 }); i++; } continue; } if (b && !good(b.v) && !a.end) { F.push({ v: [...a.v], n: [...a.n], t: 1 }); i++; continue; }
    const pv = q.T[i - 1]; let done = false; if (b && !a.end && !b.fan && (a.no === undefined || (b.no === a.no + 1 && !(a.no % 2 && (strict || !pv || pv.no !== a.no - 1))))) for (let e = 0; e < 3 && !done; e++) for (let f = 0; f < 3 && !done; f++) if (a.v[e] === b.v[(f + 1) % 3] && a.v[(e + 1) % 3] === b.v[f]) { const o = b.v[(f + 2) % 3]; if (o !== a.v[(e + 2) % 3] && nbV.dot(nbV.unit(nor(a.v)), nbV.unit(nor(b.v))) > 0.3) { const v = [], n = []; for (let z = 0; z < 3; z++) { v.push(a.v[z]); n.push(a.n[z]); if (z === e) { v.push(o); n.push(b.n[(f + 2) % 3]); } } F.push({ v, n, d: [a.v[e], a.v[(e + 1) % 3]], two: [a, b] }); i++; done = true; } }
    if (!done) F.push({ v: [...a.v], n: [...a.n], t: 1 }); }
  const around = () => { const m = new Map(); F.forEach((f, i) => f.v.forEach((v) => (m.has(v) ? m.get(v).push(i) : m.set(v, [i])))); return m; };
  { const at = around(), un = new Set(); for (const [v, l] of at) if (l.length > 2 && l.every((i) => F[i].t || F[i].d.includes(v))) for (const i of l) if (!F[i].t) un.add(i); F = F.flatMap((f, i) => (un.has(i) ? f.two.map((t) => ({ v: [...t.v], n: [...t.n], t: 1 })) : [f])); } // a fan is triangles round a point, not cells
  F.forEach((f) => { f.N = nbV.unit(nor(f.v)); });
  /* flat areas with a triangle in them, or with an edge all round */
  const edges = () => { const m = new Map(); F.forEach((f, i) => f.v.forEach((a, e) => { const k = K(a, f.v[(e + 1) % f.v.length]); m.has(k) ? m.get(k).push([i, e]) : m.set(k, [[i, e]]); })); return m; };
  const sharp = (x, y) => { const f = F[x[0]], g = F[y[0]], c = nbV.dot(f.N, g.N); if (c < 0.64) return true; if (c > 0.906) return false; const n = f.v.length, m = g.v.length, a = f.n[x[1]], b = g.n[(y[1] + 1) % m], d = f.n[(x[1] + 1) % n], e = g.n[y[1]]; return nbV.dot(a, b) < 0.96 && nbV.dot(d, e) < 0.96; };
  let E = edges();
  { const at = around(); for (const [v, l] of at) { if (l.length < 6 || !l.every((i) => F[i].t)) continue; if (l.every((i) => Math.abs(nbV.dot(F[i].N, F[l[0]].N)) > 1 - 1e-6)) continue; // a point drawn up from a ring: cells whose far side is the point itself
      const own = new Map(), id = (b) => { if (!own.has(b)) { own.set(b, P.length); P.push([...P[v]]); } return own.get(b); }; for (const i of l) { const f = F[i], z = f.v.indexOf(v), b = f.v[(z + 1) % 3], c = f.v[(z + 2) % 3]; f.v = [b, c, id(c), id(b)]; f.n = [f.n[(z + 1) % 3], f.n[(z + 2) % 3], f.n[z], f.n[z]]; f.t = 0; f.pt = true; } } E = edges(); }
  const flat = F.map(() => -1), G = []; for (let i = 0; i < F.length; i++) { if (flat[i] >= 0 || F[i].pt) continue; const g = G.length, l = [i], n = F[i].N, o = P[F[i].v[0]]; flat[i] = g; for (let h = 0; h < l.length; h++) { const f = F[l[h]]; f.v.forEach((a, e) => { const x = E.get(K(a, f.v[(e + 1) % f.v.length])); if (x.length === 2) for (const [j] of x) if (flat[j] < 0 && !F[j].pt && nbV.dot(F[j].N, n) > 1 - 2e-6 && F[j].v.every((y) => Math.abs(nbV.dot(nbV.sub(P[y], o), n)) < 3e-3)) { flat[j] = g; l.push(j); } }); } G.push(l); }
  let lone = 0; G.forEach((l, g) => { const tri = l.some((i) => F[i].t), rim = tri || l.every((i) => F[i].v.every((a, e) => { const x = E.get(K(a, F[i].v[(e + 1) % F[i].v.length])); return x.length !== 2 || (flat[x[0][0]] === g && flat[x[1][0]] === g) || sharp(...x); })); if (!rim) { for (const i of l) flat[i] = -1; G[g] = null; } else if (tri && l.length === 1) lone++; }); if (lone > 60 && lone > F.length * 0.1) return null;
  /* the cells: edges, and which of them lie across from each other */
  const key = (i, e) => K(F[i].v[e], F[i].v[(e + 1) % 4]), isQ = (i) => flat[i] < 0, cells = F.map((_, i) => i).filter(isQ), up = new Map(), find = (k) => { let r = k; while (up.has(r) && up.get(r) !== r) r = up.get(r); while (up.has(k) && up.get(k) !== r && k !== r) { const n = up.get(k); up.set(k, r); k = n; } return r; };
  for (const i of cells) for (const e of [0, 1]) { const a = find(key(i, e)), b = find(key(i, e + 2)); if (a !== b) up.set(a, b); }
  const sum = new Map(), seen = new Set(); for (const i of cells) for (let e = 0; e < 4; e++) { const k = key(i, e); if (seen.has(k)) continue; seen.add(k); const d = nbV.dist(P[F[i].v[e]], P[F[i].v[(e + 1) % 4]]); if (d < 1e-3) continue; const r = find(k), s = sum.get(r) || [0, 0]; s[0] += d; s[1]++; sum.set(r, s); } const wide = (k) => { const s = sum.get(find(k)); return s ? s[0] / s[1] : 1e-3; };
  const qe = (k) => (E.get(k) || []).filter(([i]) => isQ(i)), at = new Map(); for (const i of cells) F[i].v.forEach((v) => (at.has(v) ? at.get(v).add(i) : at.set(v, new Set([i])))); const spokes = (v) => { const s = new Map(); for (const i of at.get(v)) { const e = F[i].v.indexOf(v); s.set(key(i, e), F[i].v[(e + 1) % 4]); s.set(key(i, (e + 3) % 4), F[i].v[(e + 3) % 4]); } return s; };
  const cutE = new Set(), todo = [], slit = (k) => { if (!cutE.has(k)) { cutE.add(k); todo.push(k); } }, inner = (k) => qe(k).length === 2 && E.get(k).length === 2;
  for (const k of seen) { const l = qe(k); if (l.length !== 2) { cutE.add(k); continue; } const [x, y] = l; if (F[x[0]].v[x[1]] !== F[y[0]].v[(y[1] + 1) % 4] || E.get(k).length !== 2) { cutE.add(k); E.set(k, []); continue; } const a = wide(key(x[0], (x[1] + 1) % 4)), b = wide(key(y[0], (y[1] + 1) % 4)); if (sharp(x, y) || a > 5 * b || b > 5 * a) slit(k); }
  const ring = new Map(); for (const [v, l] of at) { const s = spokes(v), rim = [...s.keys()].filter((k) => !inner(k)); ring.set(v, { s, rim: rim.length, n: l.size });
    if (!rim.length) { if (l.size !== 4) for (const k of s.keys()) slit(k); continue; } if (l.size === 1) continue; let odd = l.size > 2 || rim.length !== 2; if (!odd) { const [a, b] = rim.map((k) => nbV.sub(P[s.get(k)], P[v])), la = nbV.len(a), lb = nbV.len(b), fl = rim.map((k) => { const o = E.get(k).find(([i]) => !isQ(i)); return o ? flat[o[0]] : -1; }); odd = fl[0] !== fl[1] || (la > 1e-3 && lb > 1e-3 && nbV.dot(a, b) > -0.77 * la * lb); } if (odd) for (const k of s.keys()) if (inner(k)) slit(k); }
  const spread = () => { while (todo.length) { const k = todo.pop(), l = qe(k); if (!l.length) continue; const f = F[l[0][0]], e = l[0][1]; for (const v of [f.v[e], f.v[(e + 1) % 4]]) { const r = ring.get(v); if (r.rim || r.n !== 4) continue; const mine = new Set(l.map(([i]) => i)); for (const o of r.s.keys()) if (o !== k && qe(o).every(([i]) => !mine.has(i))) slit(o); } } };
  spread(); const step = (i, e) => { const k = key(i, e); if (cutE.has(k)) return null; const o = qe(k).find(([j]) => j !== i); return o || null; }; // over the edge e of the cell i: the next cell and the edge entered by
  const patches = []; for (let tries = 0; tries < 200; tries++) { let again = false; const used = new Set(); patches.length = 0;
    for (const s of cells) { if (used.has(s)) continue; let i = s, e = 0, hit = false; // to the first column, then the first row: e is the edge facing back along the row
      for (const turn of [0, 1]) { const from = i, fe = e; for (;;) { const n = step(i, (e + turn) % 4); if (!n) break; i = n[0]; e = (n[1] + 2 - turn + 4) % 4; if (i === from) { slit(key(from, (fe + turn) % 4)); hit = true; break; } } if (hit) break; }
      if (hit) { spread(); again = true; break; }
      const rows = []; let a = i, ae = e; for (;;) { const row = []; let b = a, be = ae; for (;;) { if (used.has(b)) return null; used.add(b); row.push([b, be]); const n = step(b, (be + 2) % 4); if (!n) break; b = n[0]; be = n[1]; } rows.push(row); if (row.length !== rows[0].length) return null; const n = step(a, (ae + 3) % 4); if (!n) break; a = n[0]; ae = (n[1] + 2 + 1) % 4; if (rows.length > 20000) return null; }
      patches.push(rows); } if (!again) break; if (tries === 199) return null; }
  if (patches.length > 700 || patches.length > 40 + cells.length * 0.5) return null;
  /* a surface through each */
  const out = [], line = new Map(); for (const rows of patches) { const nu = rows[0].length, nv = rows.length, V = []; // the cell's corners: with e its back edge, v[e+1] is its first corner and v[e] the one a row on… the edge e+1 runs along the row
    const c = (r, i, w) => { const [f, e] = rows[r][i]; return F[f].v[(e + w) % 4]; }; for (let r = 0; r <= nv; r++) { const L = []; for (let i = 0; i <= nu; i++) { const rr = Math.min(r, nv - 1), ii = Math.min(i, nu - 1); L.push(c(rr, ii, r < nv ? (i < nu ? 1 : 2) : (i < nu ? 0 : 3))); } V.push(L); }
    const tu = [0], tv = [0]; for (let i = 0; i < nu; i++) tu.push(tu[i] + wide(key(rows[0][i][0], (rows[0][i][1] + 1) % 4))); for (let r = 0; r < nv; r++) tv.push(tv[r] + wide(key(rows[r][0][0], rows[r][0][1])));
    const same = (k0, k1) => k0.every((v, i) => v === k1[i]), cu = nu > 3 && same(V.map((L) => L[0]), V.map((L) => L[nu])) && !rows.some((R) => sharp2(R[0], R[nu - 1])), cv = nv > 3 && same(V[0], V[nv]) && !rows[0].some((x, i) => sharp3(x, rows[nv - 1][i]));
    const A = nbSpline(tu, V[0].map((_, i) => V.flatMap((L) => P[L[i]])), cu), Z = A.C.map((x) => { const X = []; for (let r = 0; r <= nv; r++) X.push([x[r * 3], x[r * 3 + 1], x[r * 3 + 2]]); return nbSpline(tv, X, cv); }), S = { du: A.d, dv: Z[0].d, nu: A.C.length, nv: Z[0].C.length, ku: A.k, kv: Z[0].k, P: Z.flatMap((z) => z.C.map((p) => [p[0], p[1], p[2], 1])) };
    out.push({ s: S }); [[V[0], 0], [V.map((L) => L[nu]), 1], [V[nv], 2], [V.map((L) => L[0]), 3]].forEach(([l, w]) => { const o = { c: nbSide(S, w), l }; for (let i = 0; i + 1 < l.length; i++) line.set(K(l[i], l[i + 1]), o); }); }
  function sharp2([a, e], [b, g]) { return sharp([a, e], [b, (g + 2) % 4]); } function sharp3([a, e], [b, g]) { return sharp([a, (e + 1) % 4], [b, (g + 3) % 4]); }
  /* the flat areas, inside the same curves as the surfaces beside them */
  for (const l of G) { if (!l) continue; const me = flat[l[0]], next = new Map(); for (const i of l) { const f = F[i], m = f.v.length; f.v.forEach((a, e) => { const b = f.v[(e + 1) % m], x = E.get(K(a, b)), o = x.length === 2 && x.find(([j]) => j !== i); if (o && flat[o[0]] === me) return; next.has(a) ? next.get(a).push([b, o ? flat[o[0]] : -2]) : next.set(a, [[b, o ? flat[o[0]] : -2]]); }); } const loops = [];
    while (next.size) { const s = next.keys().next().value, L = []; let a = s; do { const x = next.get(a); if (!x) return null; const [b, o] = x.pop(); if (!x.length) next.delete(a); L.push({ a, b, o, c: line.get(K(a, b)) }); a = b; } while (a !== s);
      const n = L.length, tag = (x) => x.c || x.o; let z = L.findIndex((x, i) => tag(x) !== tag(L[(i + n - 1) % n]) || (x.c && (x.a === x.c.l[0] || x.a === x.c.l[x.c.l.length - 1]))); const ringed = z < 0; if (z < 0) z = 0; const R = [...L.slice(z), ...L.slice(0, z)], C = [];
      for (let i = 0; i < n;) { const t = tag(R[i]); if (R[i].c) { const c = R[i].c, m = c.l.length - 1, fw = c.l[0] === R[i].a && c.l[1] === R[i].b; C.push(fw ? c.c : nbRev(c.c)); i += m; continue; } let j = i; while (j < n && tag(R[j]) === t) j++; C.push(...nbFit(R.slice(i, j).map((x) => P[x.a]).concat(ringed ? [] : [P[R[j - 1].b]]), ringed)); i = j; }
      loops.push(C); }
    const area = (C) => { let A = [0, 0, 0]; const p = C.flatMap((c) => [0, 0.25, 0.5, 0.75].map((t) => nbAt(c, t))), o = p[0]; p.forEach((a, i) => { A = nbV.add(A, nbV.cross(nbV.sub(a, o), nbV.sub(p[(i + 1) % p.length], o))); }); return nbV.len(A); }; loops.sort((a, b) => area(b) - area(a)); out.push({ loops }); }
  return out;
}
/* a mesh as its joined-up pieces, points at the same place taken as one: [{ V points, T triangles { v, n }, tri: their numbers }] */
function nbPieces(pos, nrm, idx, nos) { // nos: the triangles' numbers in the geometry, some being left out
  const W = 2e-3, map = new Map(), V = [], id = new Int32Array(pos.length / 3).fill(-1), at = (i) => { if (id[i] >= 0) return id[i]; const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], c = p.map((x) => Math.floor(x / W / 2)); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const j of map.get(`${c[0] + a},${c[1] + b},${c[2] + d}`) || []) if (nbV.dist(V[j], p) < W) return (id[i] = j); const k = c.join(); map.has(k) ? map.get(k).push(V.length) : map.set(k, [V.length]); V.push(p); return (id[i] = V.length - 1); };
  const nt = idx.length / 3, T = [], up = []; const find = (x) => { while (up[x] !== x) { up[x] = up[up[x]]; x = up[x]; } return x; }; for (let t = 0; t < nt; t++) { const i = [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]], v = i.map(at); while (up.length < V.length) up.push(up.length); T.push({ v, no: nos ? nos[t] : undefined, n: i.map((j) => (nrm ? [nrm[j * 3], nrm[j * 3 + 1], nrm[j * 3 + 2]] : [0, 0, 0])) }); const r = find(v[0]); up[find(v[1])] = r; up[find(v[2])] = r; }
  const by = new Map(); T.forEach((t, i) => { const r = find(t.v[0]); if (!by.has(r)) by.set(r, { T: [], tri: [] }); const b = by.get(r); if (b.tri.length && b.tri[b.tri.length - 1] !== i - 1) b.T[b.T.length - 1].end = true; b.T.push(t); b.tri.push(i); });
  return [...by.values()].map((b) => { const m = new Map(), P = []; for (const t of b.T) t.v = t.v.map((v) => { if (!m.has(v)) { m.set(v, P.length); P.push(V[v]); } return m.get(v); }); return { V: P, T: b.T, tri: b.tri }; });
}
/* one mesh as polysurfaces (mm, in the frame given): [{ brep }, … { raw, a mesh left as it is }]. geo its geometry, M the 4 x 4 (three's) to metres in that frame, mesh its triangles in mm */
function nbSolids(geo, M, mesh) {
  const E = M.elements, W = [E[0], E[4], E[8], E[12], E[1], E[5], E[9], E[13], E[2], E[6], E[10], E[14]].map((x) => x * 1000), u = geo.userData, own = u.nb || (geo.parameters && nbAgain[geo.type] ? { type: geo.type, p: geo.parameters } : null), P = geo.attributes.position, n = P.count, list = u.nbs && u.nbs.reduce((t, x) => t + x.n, 0) === n ? u.nbs : [{ ...(own || {}), n }], out = [], left = new Uint8Array(n); let at = 0;
  for (const s of list) { const a = at; at += s.n; if (!s.type) { left.fill(1, a, at); continue; }
    const L = Float64Array.from({ length: s.n * 3 }, (_, i) => P.getComponent(a + ((i / 3) | 0), i % 3)); let B = null;
    try { let g = nbAgain[s.type](s.p); if (s.flat && g.index) g = g.toNonIndexed(); const A = g.attributes.position.count === s.n && nbAffine(g.attributes.position.array, L); g.dispose(); if (A) { const C = [0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => W[r * 4] * A[c] + W[r * 4 + 1] * A[4 + c] + W[r * 4 + 2] * A[8 + c] + (c === 3 ? W[r * 4 + 3] : 0))), F = nbFaces(s.type, s.p); if (F) { const pos = new Float32Array(s.n * 3); for (let i = 0; i < s.n; i++) { const p = nbMapP([L[i * 3], L[i * 3 + 1], L[i * 3 + 2], 1], W); pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2]; } B = nbDone(nbMove(F, C), list.length === 1 ? mesh : nbSub(mesh, a, at) || { pos, idx: [] }, 0.12); } } } catch (e) { console.warn('nurbs', s.type, e); }
    if (B) { out.push({ brep: B }); } else left.fill(1, a, at); }
  const raw = []; at = 0; for (const s of list) { const a = at; at += s.n; if (!left[a]) continue; const rest = list.length === 1 ? mesh : nbSub(mesh, a, at); if (!rest) continue;
    const R = rest.idx.length > 720000 ? null : nbPieces(rest.pos, rest.nrm, rest.idx, rest.no); if (!R || R.length > 1500) { raw.push(rest); continue; } const keep = [];
    for (const q of R) { const idx = []; for (const t of q.tri) idx.push(rest.idx[t * 3], rest.idx[t * 3 + 1], rest.idx[t * 3 + 2]); let B = null; for (const strict of [false, true]) if (!B) try { const F = nbQuilt(q, strict); B = F && nbDone(F, { pos: rest.pos, nrm: rest.nrm, idx }, 0.04); } catch (e) { console.warn('nurbs quilt', e); } if (B) out.push({ brep: B }); else for (const i of idx) keep.push(i); }
    if (keep.length) raw.push(keep.length === rest.idx.length ? rest : nbPack(rest, keep)); }
  if (raw.length) out.push({ raw: raw.length === 1 ? raw[0] : mergeParts(raw) }); return out;
}
const nbPack = (m, idx) => { const to = new Map(), pos = [], nrm = []; const ix = Uint32Array.from(idx, (i) => { if (!to.has(i)) { to.set(i, to.size); for (let q = 0; q < 3; q++) { pos.push(m.pos[i * 3 + q]); if (m.nrm) nrm.push(m.nrm[i * 3 + q]); } } return to.get(i); }); return { pos: Float32Array.from(pos), nrm: m.nrm && Float32Array.from(nrm), idx: ix }; }; // only the points these triangles use
const nbSub = (m, a, b) => { const keep = [], no = []; for (let t = 0; t < m.idx.length; t += 3) { const i = m.src ? m.src[m.idx[t]] : m.idx[t]; if (i >= a && i < b) { keep.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]); if (m.no) no.push(m.no[t / 3]); } } return keep.length ? { ...nbPack(m, keep), no: m.no && no } : null; }; // the triangles on the geometry's points a to b (m.src: which point of the geometry each is)
/* faces joined and turned outward, and checked against the mesh they stand for: null where they stray from it */
const nbSound = (B) => { // what Rhino asks of a polysurface: knots that grow, loops that close, every trim ending where its edge does
  const up = (k, d, n) => { if (k.length !== n + d - 1 || !(k[d] > k[d - 1]) || !(k[n - 1] > k[n - 2])) return false; for (let i = 1; i < k.length; i++) if (!(k[i] >= k[i - 1]) || !Number.isFinite(k[i])) return false; return true; }, ok = (P) => P.every((p) => p.every(Number.isFinite) && p[3] > 0);
  if (!B.S.every((s) => up(s.ku, s.du, s.nu) && up(s.kv, s.dv, s.nv) && ok(s.P)) || ![...B.C2, ...B.C3].every((c) => up(c.k, c.d, c.P.length) && ok(c.P))) return false;
  return B.L.every((l) => { const S = B.S[B.F[l.f].s], [u0, u1] = nbDom(S.ku), [v0, v1] = nbDom(S.kv); return l.t.every((t, i) => { const a = B.T[t], n = B.T[l.t[(i + 1) % l.t.length]], p = B.C2[a.c].P, x = p[p.length - 1], y = B.C2[n.c].P[0], e = a.e < 0 ? 0 : B.E[a.e].tol; return a.v[1] === n.v[0] && Math.hypot(x[0] - y[0], x[1] - y[1]) < 1e-6 * (1 + Math.hypot(x[0], x[1])) && nbV.dist(nbSEval(S, (x[0] - u0) / (u1 - u0), (x[1] - v0) / (v1 - v0)), B.V[a.v[1]].p) < 0.006 + e; }); });
};
function nbDone(F, mesh, slack) {
  if (!F || !F.length) return null; const lo = [1e99, 1e99, 1e99], hi = [-1e99, -1e99, -1e99], see = (i) => { for (let q = 0; q < 3; q++) { const x = mesh.pos[i * 3 + q]; lo[q] = Math.min(lo[q], x); hi[q] = Math.max(hi[q], x); } }; if (mesh.idx.length) for (const i of mesh.idx) see(i); else for (let i = 0; i < mesh.pos.length / 3; i++) see(i); const size = nbV.dist(lo, hi), B = nbBrep(F); if (!B || !B.F.length) return null;
  const a = [1e99, 1e99, 1e99], b = [-1e99, -1e99, -1e99]; for (const q of B.shells) { let v = 0, dot = 0; const o = B.V[0].p, closed = q.every((f) => B.F[f].l.every((l) => B.L[l].t.every((t) => B.T[t].e < 0 || B.E[B.T[t].e].t.length === 2)));
    const probe = []; for (const f of q) nbTris(B, f, (x, y, z) => { v += nbV.dot(nbV.sub(x, o), nbV.cross(nbV.sub(y, o), nbV.sub(z, o))); if (!closed && probe.length < 400) probe.push([x, y, z]); for (const p of [x, y, z]) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); } });
    if (!closed && mesh.idx.length) { const c = [], nt = mesh.idx.length / 3, st = Math.max(1, Math.floor(nt / 300)); for (let t = 0; t < nt; t += st) { const P = [0, 1, 2].map((z) => { const i = mesh.idx[t * 3 + z] * 3; return [mesh.pos[i], mesh.pos[i + 1], mesh.pos[i + 2]]; }); c.push([nbV.add(nbV.add(P[0], P[1]), P[2]).map((x) => x / 3), nbV.unit(nbV.cross(nbV.sub(P[1], P[0]), nbV.sub(P[2], P[0])))]); } for (let i = 0; i < probe.length; i += Math.ceil(probe.length / 40)) { const [x, y, z] = probe[i], m = nbV.add(nbV.add(x, y), z).map((u) => u / 3), n = nbV.cross(nbV.sub(y, x), nbV.sub(z, x)); let best = null, bd = 1e99; for (const k of c) { const d = nbV.dist(k[0], m); if (d < bd) { bd = d; best = k; } } if (best) dot += nbV.dot(n, best[1]); } } // an open skin faces the way its mesh does
    if (closed ? v < 0 : dot < 0) for (const f of q) B.F[f].rev ^= 1; }
  if (!nbSound(B)) return null; const lim = Math.max(0.3, size * slack); for (let i = 0; i < 3; i++) if (!(Math.abs(a[i] - lo[i]) < lim && Math.abs(b[i] - hi[i]) < lim)) return null; return B;
}
/* the polysurface moved: k times each point, then o added; z: to Rhino's axes, as zUp has the meshes */
const nbShift = (B, o) => { const f = (p) => { const x = p[0] - o[0], y = p[1] - o[1], z = p[2] - o[2]; return p.length > 3 ? [x, -z, y, p[3]] : [x, -z, y]; }; return { ...B, C3: B.C3.map((c) => ({ ...c, P: c.P.map(f) })), S: B.S.map((s) => ({ ...s, P: s.P.map(f) })), V: B.V.map((v) => ({ ...v, p: f(v.p) })) }; };

/* ON_Brep as openNURBS writes it (chunk 3.3, curves and surfaces as NURBS) */
const BREP_UUID = [0xc5, 0xdb, 0xb5, 0x60, 0x60, 0xe6, 0xd3, 0x11, 0xbf, 0xe4, 0x00, 0x10, 0x83, 0x01, 0x22, 0xf0], NCRV_UUID = [0xdd, 0xd4, 0xd7, 0x4e, 0x47, 0xe9, 0xd3, 0x11, 0xbf, 0xe5, 0x00, 0x10, 0x83, 0x01, 0x22, 0xf0], NSRF_UUID = [0xde, ...NCRV_UUID.slice(1)];
function brepData(B) {
  const no = new Uint8Array(0), ints = (b, a) => { b.i32(a.length); for (const x of a) b.i32(x); }, dbl = (b, a) => { for (const x of a) b.f64(x); }, unset = (b) => { b.f64(1).f64(0).f64(0).f64(-1).f64(0).f64(0); };
  const curve = (c, dim) => { const b = new Bytes(256), rat = c.P.some((p) => p[3] !== 1); b.u8(0x11).i32(dim).i32(rat ? 1 : 0).i32(c.d + 1).i32(c.P.length).i32(0).i32(0); unset(b); b.i32(c.k.length); dbl(b, c.k); b.i32(c.P.length); for (const p of c.P) { for (let q = 0; q < dim; q++) b.f64(p[q] * p[3]); if (rat) b.f64(p[3]); } return b.u8(0).out(); };
  const surf = (s) => { const b = new Bytes(1024), rat = s.P.some((p) => p[3] !== 1); b.u8(0x10).i32(3).i32(rat ? 1 : 0).i32(s.du + 1).i32(s.dv + 1).i32(s.nu).i32(s.nv).i32(0).i32(0); unset(b); b.i32(s.ku.length); dbl(b, s.ku); b.i32(s.kv.length); dbl(b, s.kv); b.i32(s.P.length); for (const p of s.P) { b.f64(p[0] * p[3]).f64(p[1] * p[3]).f64(p[2] * p[3]); if (rat) b.f64(p[3]); } return b.out(); };
  const obj = (b, id, body) => { const c = new Bytes(body.length + 64); chunk(c, 0x0002fffb, new Uint8Array(id)); chunk(c, 0x0002fffc, body); c.u32(0x80027fff).i64(0); chunk(b, 0x00027ffa, c.out()); };
  const objs = (o, list, id, f) => { const b = new Bytes(1 << 12), own = new Bytes(64), h = new Bytes(8).u8(0x10).i32(list.length).out(); b.raw(h); own.raw(h); for (const x of list) { b.i32(1); own.i32(1); obj(b, id, f(x)); } chunk(o, 0x40008000, b.out(), own.out()); };
  const table = (o, n, f, ver = 0x10, tail) => { const b = new Bytes(1 << 10).u8(ver).i32(n); for (let i = 0; i < n; i++) f(b, i); if (tail) tail(b); chunk(o, 0x40008000, b.out()); };
  const o = new Bytes(1 << 14), own = new Bytes(64).u8(0x33); o.u8(0x33); const dom = (c) => nbDom(c.k);
  objs(o, B.C2, NCRV_UUID, (c) => curve(c, 2)); objs(o, B.C3, NCRV_UUID, (c) => curve(c, 3)); objs(o, B.S, NSRF_UUID, surf);
  table(o, B.V.length, (b, i) => { const v = B.V[i]; b.i32(i); dbl(b, v.p); ints(b, v.e); b.f64(0); });
  table(o, B.E.length, (b, i) => { const e = B.E[i], d = dom(B.C3[e.c]); b.i32(i).i32(e.c).i32(0); dbl(b, d); b.i32(e.v[0]).i32(e.v[1]); ints(b, e.t); b.f64(e.tol || 0); dbl(b, d); });
  table(o, B.T.length, (b, i) => { const t = B.T[i], d = dom(B.C2[t.c]); b.i32(i).i32(t.c); dbl(b, d); b.i32(t.e).i32(t.v[0]).i32(t.v[1]).i32(t.rev).i32(t.type).i32(t.iso).i32(t.l).f64(0).f64(0); dbl(b, d); for (let q = 0; q < 32; q++) b.u8(0); b.f64(0).f64(0); });
  table(o, B.L.length, (b, i) => { const l = B.L[i]; b.i32(i); ints(b, l.t); b.i32(l.type).i32(l.f); });
  table(o, B.F.length, (b, i) => { const f = B.F[i]; b.i32(i); ints(b, f.l); b.i32(f.s).i32(f.rev).i32(0); }, 0x12, (b) => { for (let i = 0; i < B.F.length * 16; i++) b.u8(0); b.u8(0); });
  const box = new Bytes(64), a = [1e99, 1e99, 1e99], z = [-1e99, -1e99, -1e99]; for (const s of B.S) for (const p of s.P) for (let q = 0; q < 3; q++) { a[q] = Math.min(a[q], p[q]); z[q] = Math.max(z[q], p[q]); } dbl(box, a); dbl(box, z); const bx = box.out(); o.raw(bx); own.raw(bx);
  for (let i = 0; i < 2; i++) chunk(o, 0x40008000, new Uint8Array(B.F.length)); o.i32(0); own.i32(0); chunk(o, 0x40008000, new Bytes(16).i32(1).i32(1).u8(0).out()); // no render or analysis meshes: Rhino makes them; no region table
  void no; return { body: o.out(), own: own.out() };
}

/* the same file as a script: pasted into Rhino's Python editor and run, it puts the model in the open document, on its layers, at the document's own unit */
async function rhinoPy(data, title) {
  let z = data, packed = false; try { z = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); packed = true; } catch {}
  let s = ''; for (let i = 0; i < z.length; i += 24573) s += btoa(String.fromCharCode(...z.subarray(i, i + 24573))); const lines = s.match(/.{1,120}/g).join('\n'), t = String(title).replace(/["\\\r\n]/g, ' ');
  return `# -*- coding: utf-8 -*-
# Human Scale - ${t}
# Rhino 7: EditPythonScript / Rhino 8: ScriptEditor (Python 3). Paste all of this, then Run.
import base64, os, tempfile${packed ? ', zlib' : ''}
import Rhino

DATA = """
${lines}
"""


def main():
    raw = base64.b64decode("".join(DATA.split()).encode("ascii"))${packed ? '\n    raw = zlib.decompress(raw)' : ''}
    path = os.path.join(tempfile.gettempdir(), "human-scale-model.3dm")
    f = open(path, "wb")
    f.write(raw)
    f.close()
    model = Rhino.FileIO.File3dm.Read(path)
    if model is None:
        print("Human Scale: the model could not be read")
        return
    doc = Rhino.RhinoDoc.ActiveDoc
    scale = Rhino.RhinoMath.UnitScale(Rhino.UnitSystem.Millimeters, doc.ModelUnitSystem)
    grow = Rhino.Geometry.Transform.Scale(Rhino.Geometry.Point3d.Origin, scale)
    source = {}
    for layer in model.AllLayers:
        source[layer.Index] = layer
    byid = {}
    for layer in source.values():
        byid[str(layer.Id)] = layer
    made = {}

    def layer_for(layer):
        if layer.Index in made:
            return made[layer.Index]
        parent = byid.get(str(layer.ParentLayerId))
        full = layer.Name
        new = Rhino.DocObjects.Layer()
        if parent is not None:
            up = doc.Layers[layer_for(parent)]
            full = up.FullPath + "::" + layer.Name
            new.ParentLayerId = up.Id
        index = doc.Layers.FindByFullPath(full, -1)
        if index < 0:
            new.Name = layer.Name
            new.Color = layer.Color
            index = doc.Layers.Add(new)
        made[layer.Index] = index
        return index

    undo = doc.BeginUndoRecord("Human Scale")
    group = doc.Groups.Add()
    count = 0
    for item in model.Objects:
        shape = item.Geometry.Duplicate()
        if scale != 1.0:
            shape.Transform(grow)
        look = Rhino.DocObjects.ObjectAttributes()
        look.Name = item.Attributes.Name
        look.LayerIndex = layer_for(source[item.Attributes.LayerIndex])
        look.AddToGroup(group)
        doc.Objects.Add(shape, look)
        count += 1
    doc.EndUndoRecord(undo)
    model.Dispose()
    try:
        os.remove(path)
    except Exception:
        pass
    doc.Views.ActiveView.ActiveViewport.ZoomExtents()
    doc.Views.Redraw()
    print("Human Scale: %d parts" % count)


main()
`;
}
