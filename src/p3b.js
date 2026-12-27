
/* ---------- the person: a display mannequin sculpted after the supplied base mesh ---------- */
const human = new THREE.Group();
scene.add(human);
const sphereGeo = new THREE.SphereGeometry(1, 24, 16);
/* arms and legs: one continuous tube each through root, middle joint and end, rebuilt with every pose */
const LIMB_N = 24, LIMB_M = 20;
function limbGeo() {
  const n = LIMB_N, m = LIMB_M, g = new THREE.BufferGeometry(), idx = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n * m + 2) * 3), 3));
  for (let k = 0; k < m - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + ((i + 1) % n), c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
  for (let i = 0; i < n; i++) { idx.push(n * m, (i + 1) % n, i); idx.push(n * m + 1, (m - 1) * n + i, (m - 1) * n + ((i + 1) % n)); }
  g.setIndex(idx);
  return g;
}
const profAt = (pr, t) => { if (t <= pr[0][0]) return pr[0][1]; for (let i = 1; i < pr.length; i++) if (t <= pr[i][0]) { const [a, ra] = pr[i - 1], [b, rb] = pr[i]; return ra + ((t - a) / (b - a)) * (rb - ra); } return pr[pr.length - 1][1]; };
/* torso: cross-section shapes sliced from the base mesh (hips to armpits), each scaled to this person's width and depth at that height.
   Men get a flatter chest with pecs; children and teens in between. */
const TORSO_N = 64;
function resampleRing(pts, n) { // periodic Catmull-Rom, so the outline stays smooth
  const m = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const u = (i / n) * m, k = Math.floor(u), t = u - k, P = (j) => pts[(j + m) % m];
    const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    out.push([cr(P(k - 1)[0], P(k)[0], P(k + 1)[0], P(k + 2)[0]), cr(P(k - 1)[1], P(k)[1], P(k + 1)[1], P(k + 2)[1])]);
  }
  return out;
}
/* a display mannequin's seat has no cleft: across the back centre each slice keeps to the curve of the buttocks either side of it */
function fillCleft(pts) {
  const c = pts.length / 2, b = pts[c - 2][1]; // the back centre and, two points out, the fullest part of the buttocks
  return pts.map(([x, z], i) => (Math.abs(i - c) <= 1 ? [x, Math.min(z, b * (i === c ? 0.985 : 0.99))] : [x, z]));
}
/* the front of the lower torso (crotch to past the hips) and of the chest filled out to its convex hull: a mannequin's plain front with
   no groin hollows and no cleavage; each front point (within 80 degrees of straight ahead) goes out along its own ray to the hull */
function fillFront(pts, f) {
  if (f >= 0.3 && f < 0.66) return pts;
  const P = pts.slice().sort((u, v) => u[0] - v[0] || u[1] - v[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  const H = lo.slice(0, -1).concat(up.slice(0, -1));
  const hullR = (dx, dz) => { let best = 0; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], ex = b[0] - a[0], ez = b[1] - a[1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-12) continue; const t = (a[0] * ez - a[1] * ex) / den, s = (a[0] * dz - a[1] * dx) / den; if (t > 0 && s >= -1e-9 && s <= 1 + 1e-9) best = Math.max(best, t); } return best; };
  return pts.map(([x, z]) => { const r = Math.hypot(x, z); if (r < 1e-9 || Math.abs(Math.atan2(x, z)) > deg(80)) return [x, z]; const h = hullR(x / r, z / r); return h > r ? [(x / r) * h, (z / r) * h] : [x, z]; });
}
const TORSO_RINGS = TORSO_PROFILE.map((L) => ({ f: L.f, p: resampleRing(fillFront(fillCleft(Array.from({ length: L.p.length / 2 }, (_, i) => [L.p[2 * i], L.p[2 * i + 1]])), L.f), TORSO_N) }));
const ELLIPSE = Array.from({ length: TORSO_N }, (_, i) => { const t = (i / TORSO_N) * Math.PI * 2; return [Math.sin(t), Math.cos(t)]; });
const smooth01 = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
const WAIST_BAND = [[0.335, 1.004], [0.345, 1.032], [0.415, 1.032], [0.425, 1.004]]; // [height in torso lengths, how far it stands off the body]
function torsoGeo(key, tl, p, band = null, bend = 0) { // bend: the arc in degrees of a rounded (slumped) spine, the trunk bowing back between its ends
  const keyAt = (f) => { // width, depth and forward shift at this height, between the key heights
    if (f <= key[0][0]) return key[0].slice(1);
    for (let i = 1; i < key.length; i++) if (f <= key[i][0]) { const t = (f - key[i - 1][0]) / (key[i][0] - key[i - 1][0]); return [1, 2, 3].map((j) => key[i - 1][j] + (key[i][j] - key[i - 1][j]) * t); }
    return key[key.length - 1].slice(1);
  };
  const flat = p.sex === 'M' ? 0.92 : p.sex === 'N' ? 0.6 : 0.4, first = TORSO_RINGS[0].p, last = TORSO_RINGS[TORSO_RINGS.length - 1].p; // a woman's bust kept soft, as on a display mannequin
  const ringAt = (f) => { // the measured section at any height, between the sliced ones
    const k = TORSO_RINGS.findIndex((r) => r.f >= f);
    if (k <= 0) return k === 0 ? first : last;
    const a = TORSO_RINGS[k - 1], b = TORSO_RINGS[k], t = (f - a.f) / (b.f - a.f);
    return a.p.map((q, i) => [q[0] + (b.p[i][0] - q[0]) * t, q[1] + (b.p[i][1] - q[1]) * t]);
  };
  const levels = band ? band.map(([f, grow]) => [f, ringAt(f), 0, grow]) : [[-0.2, first, 0.5], [-0.12, first, 0.2], [-0.06, first, 0], [-0.02, first, 0], ...TORSO_RINGS.map((r) => [r.f, r.p, 0]), [0.99, last, 0.45], [1.06, last, 0.8], [1.1, last, 1], [1.135, last, 1]];
  const pos = [], idx = [], n = TORSO_N;
  for (const [f, shape, toEllipse, grow = 1] of levels) {
    const [a, b, z0] = keyAt(f), chest = smooth01((f - 0.5) / 0.15) * (1 - smooth01((f - 0.86) / 0.1)), pec = Math.exp(-(((f - 0.76) / 0.09) ** 2));
    for (let i = 0; i < n; i++) {
      const th = (i / n) * Math.PI * 2, front = Math.max(0, Math.cos(th)), e = ELLIPSE[i];
      let [x, z] = shape[i];
      x += (e[0] - x) * toEllipse; z += (e[1] - z) * toEllipse; // shoulders blend into a plain oval toward the neck
      const w = flat * chest * front ** 1.2; // a flatter chest for men (and partly for children)
      x += (e[0] - x) * w; z += (e[1] - z) * w;
      if (p.sex === 'M') { const d = Math.atan2(Math.sin(th), Math.cos(th)), g = (u) => Math.exp(-((u / 0.32) ** 2)), k = 1 + 0.06 * pec * (g(d - 0.55) + g(d + 0.55)) * front; x *= k; z *= k; }
      pos.push(x * a * grow, f * tl, z0 + z * b * grow);
    }
  }
  const L = levels.length, bot = pos.length / 3, lastF = levels[L - 1][0], firstF = levels[0][0];
  pos.push(0, (firstF - 0.03) * tl, keyAt(firstF)[2]);
  const top = pos.length / 3;
  pos.push(0, (lastF + 0.005) * tl, keyAt(lastF)[2]);
  if (bend) { // bow the trunk back along a circular arc through its two ends (pelvis and neck stay put): each section turns with the arc
    const ph = deg(bend), sag = (tl / ph) * (1 - Math.cos(ph / 2)), zc = (t) => -4 * sag * t * (1 - t), dz = (t) => (-4 * sag * (1 - 2 * t)) / tl;
    for (let i = 0; i < pos.length; i += 3) {
      const y = pos[i + 1], z = pos[i + 2], t = clamp(y / tl, 0, 1), sl = dz(t), c = zc(t) + (y - t * tl) * sl, a = Math.atan(sl);
      pos[i + 1] = y - z * Math.sin(a); pos[i + 2] = c + z * Math.cos(a);
    }
  }
  const at = (r, i) => r * n + (i % n);
  for (let r = 0; r < L - 1; r++) for (let i = 0; i < n; i++) { const a0 = at(r, i), b0 = at(r, i + 1), c0 = at(r + 1, i), d0 = at(r + 1, i + 1); idx.push(a0, b0, d0, a0, d0, c0); }
  if (!band) for (let i = 0; i < n; i++) { idx.push(bot, at(0, i + 1), at(0, i)); idx.push(top, at(L - 1, i), at(L - 1, i + 1)); } // a band is an open ring
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/* limb thickness measured on the base mesh (a 2 m woman), scaled to this person's height and build; men a little more muscular */
function limbProfiles(A, p) {
  const k = A.H / 2, arm = p.sex === 'M' ? 1.1 : 1, leg = p.sex === 'M' ? 1.04 : 1, up = Math.min(Math.pow(A.g, 1.6), 1.62 + 0.6 * Math.max(0, A.g - 1.35)), lo = Math.min(Math.pow(A.g, 1.25), 1.45 + 0.45 * Math.max(0, A.g - 1.35)); // build shows most on the upper arm and thigh, less on the forearm and calf
  const sc = (pr, f, end) => pr.map(([t, r], i) => [t, (i === pr.length - 1 && end ? Math.min(r, pr[i - 1][1]) : r) * k * f]);
  return { arm: [sc(LIMB_PROFILE.upArm, arm * up), sc(LIMB_PROFILE.loArm, arm * lo)], leg: [sc(LIMB_PROFILE.upLeg, leg * up), sc(LIMB_PROFILE.loLeg, leg * lo, true)] };
}
/* an articulated mannequin's limb piece: straight between two joint centres, thickness from the measured profile,
   its ends stopping short of the centres so the joint balls show between the pieces */
function segLimb(mesh, A0, B0, prof, ref, ra, rb, dome, own = 0) { // own: what else it depends on
  const n = LIMB_N, m = LIMB_M, g = mesh.geometry, pa = g.attributes.position;
  { const k = [A0.x, A0.y, A0.z, B0.x, B0.y, B0.z, ref.x, ref.y, ref.z, ra, rb, dome ? 1 : 0, own, prof].join(); if (g.userData.k === k) return false; g.userData.k = k; } // the same limb in the same place: left as it is (it used to be made again, and sent to the graphics chip, in every frame)
  const u = B0.clone().sub(A0), L = Math.max(u.length(), 1e-4); u.multiplyScalar(1 / L);
  const s0 = Math.min(0.62 * ra, 0.3 * L), s1 = L - Math.min(0.62 * rb, 0.3 * L);
  let N = ref.clone().addScaledVector(u, -ref.dot(u));
  if (N.lengthSq() < 1e-6) N = new V3(0, 1, 0).addScaledVector(u, -u.y);
  N.normalize();
  const Bv = new V3().crossVectors(u, N);
  for (let k = 0; k < m; k++) {
    const s = s0 + ((s1 - s0) * k) / (m - 1), p = A0.clone().addScaledVector(u, s); let r = profAt(prof, s / L);
    if (dome) { const r0 = profAt(prof, s0 / L), dl = 0.75 * r0, t = (s - s0) / dl; if (t < 1) r *= 0.35 + 0.65 * Math.sqrt(1 - (1 - t) * (1 - t)); } // the thigh's top end rounds off like the flesh over the hip joint, not cut flat: seen when the knee comes up high (a bike, a step)
    for (let i = 0; i < n; i++) { const th = (i / n) * Math.PI * 2, c = Math.cos(th) * r, sn = Math.sin(th) * r; pa.setXYZ(k * n + i, p.x + N.x * c + Bv.x * sn, p.y + N.y * c + Bv.y * sn, p.z + N.z * c + Bv.z * sn); }
  }
  const e0 = A0.clone().addScaledVector(u, s0 - 0.25 * profAt(prof, s0 / L)), e1 = A0.clone().addScaledVector(u, s1 + 0.25 * profAt(prof, s1 / L)); // softly domed ends
  pa.setXYZ(n * m, e0.x, e0.y, e0.z); pa.setXYZ(n * m + 1, e1.x, e1.y, e1.z);
  pa.needsUpdate = true;
  g.computeVertexNormals();
  g.computeBoundingSphere(); return true;
}
/* joint ball sizes from the limb thickness at each joint: shoulder, elbow, wrist, hip, knee, ankle */
function jointSizes(pr) {
  const end = (p) => p[p.length - 1][1];
  return {
    sh: 0.84 * pr.arm[0][0][1], el: 1.12 * Math.max(end(pr.arm[0]), pr.arm[1][0][1]), wr: 1.22 * end(pr.arm[1]),
    hip: 0.9 * pr.leg[0][0][1], kn: 1.12 * Math.max(end(pr.leg[0]), pr.leg[1][0][1]), an: 1.25 * end(pr.leg[1]),
  };
}
/* mannequin head: the head of the supplied female base mesh (see HEAD_MESH), unpacked once */
function headGeo() {
  const bytes = (b64) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
  const q = new Int16Array(bytes(HEAD_MESH.p)), idx = new Uint16Array(bytes(HEAD_MESH.i)), { lo, hi } = HEAD_MESH;
  const pos = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) { const k = i % 3; pos[i] = lo[k] + ((q[i] + 32767) / 65534) * (hi[k] - lo[k]); }
  for (let i = 0; i < pos.length; i += 3) { const v = earGrow(pos[i], pos[i + 1], pos[i + 2]); pos[i] = v[0]; pos[i + 1] = v[1]; pos[i + 2] = v[2]; }
  EAR_CANAL.fromArray(earGrow(...EAR_CANAL.toArray()));
  eggHead(pos, idx);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  // the sculpt's only open edge is the ring at the neck: walk it in order, give it sideways normals, keep it for the neck
  const edges = new Map(), nb = new Map(), key = (a, b) => (a < b ? a * 65536 + b : b * 65536 + a);
  for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) { const k = key(idx[t + e], idx[t + ((e + 1) % 3)]); edges.set(k, (edges.get(k) || 0) + 1); }
  for (const [k, c] of edges) if (c === 1) { const a = Math.floor(k / 65536), b = k % 65536; for (const [u, v] of [[a, b], [b, a]]) { if (!nb.has(u)) nb.set(u, []); nb.get(u).push(v); } }
  const start = nb.keys().next().value, loop = [start];
  for (let prev = -1, cur = start; loop.length < 1000;) { const nx = nb.get(cur).find((v) => v !== prev); if (nx === undefined || nx === start) break; loop.push(nx); prev = cur; cur = nx; }
  const nrm = g.attributes.normal, P3 = (i) => new V3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  let area = 0;
  loop.forEach((i, j) => { const a = P3(i), b = P3(loop[(j + 1) % loop.length]); area += a.x * b.z - b.x * a.z; });
  if (area < 0) loop.reverse(); // counterclockwise in x-z, so the neck's faces point outward
  for (const i of loop) { const x = pos[i * 3], z = pos[i * 3 + 2], l = Math.hypot(x, z) || 1; nrm.setXYZ(i, x / l, 0, z / l); }
  NECK_RING = loop.map(P3);
  for (let i = 0; i < pos.length; i += 3) { HEAD_BOX.x = Math.max(HEAD_BOX.x, Math.abs(pos[i])); HEAD_BOX.y = Math.max(HEAD_BOX.y, pos[i + 1]); } // the finished head's half-width (ears included) and crown
  let n = 0; // the ears: where headphones and earbuds go (head units, mirrored for the other side)
  for (let i = 0; i < pos.length / 3; i++) if (Math.abs(pos[i * 3]) > 0.36) { EAR.x += Math.abs(pos[i * 3]); EAR.y += pos[i * 3 + 1]; EAR.z += pos[i * 3 + 2]; n++; }
  if (n) EAR.multiplyScalar(1 / n); else EAR.set(0.38, -0.05, -0.04);
  penEyes(g, pos, idx);
  return g;
}
/* for the line drawing: the same head with the upper lids smoothed away (their normals averaged out over the skin round them), so only
   the lower lid's line is drawn and the eyes read as closed. Kept as a second normal attribute, swapped in for the line pass only */
const PEN_EYE = { x: 0.15, y: 0.0, rx: 0.13, ry: 0.1, cut: -0.008 };
function penEyes(g, pos, idx) {
  const n = pos.length / 3, nb = Array.from({ length: n }, () => new Set());
  for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) { const a = idx[t + e], b = idx[t + ((e + 1) % 3)]; nb[a].add(b); nb[b].add(a); }
  const w = new Float32Array(n), area = [];
  for (let i = 0; i < n; i++) { const ax = Math.abs(pos[i * 3]), y = pos[i * 3 + 1], z = pos[i * 3 + 2]; const r = ((ax - PEN_EYE.x) / PEN_EYE.rx) ** 2 + ((y - PEN_EYE.y) / PEN_EYE.ry) ** 2; w[i] = smooth01((1.15 - r) / 0.35) * smooth01((y - PEN_EYE.cut) / 0.012) * smooth01((z - 0.25) / 0.06); if (w[i] > 0) area.push(i); }
  const P = Float32Array.from(g.attributes.position.array), tp = new Float32Array(3); // the lid overhangs the eye, and that step in depth is the line: relax it flat
  for (let it = 0; it < 30; it++) for (const i of area) { tp.fill(0); for (const j of nb[i]) for (let k = 0; k < 3; k++) tp[k] += P[j * 3 + k]; const c = nb[i].size || 1; for (let k = 0; k < 3; k++) P[i * 3 + k] += w[i] * 0.6 * (tp[k] / c - P[i * 3 + k]); }
  g.userData.baseP = g.attributes.position; g.userData.penP = new THREE.BufferAttribute(P, 3);
  const base = g.attributes.normal, N = Float32Array.from(base.array), tmp = new Float32Array(3);
  for (let it = 0; it < 40; it++) for (const i of area) { tmp.fill(0); for (const j of nb[i]) { tmp[0] += N[j * 3]; tmp[1] += N[j * 3 + 1]; tmp[2] += N[j * 3 + 2]; } const l = Math.hypot(tmp[0], tmp[1], tmp[2]) || 1; for (let k = 0; k < 3; k++) N[i * 3 + k] += w[i] * (tmp[k] / l - N[i * 3 + k]); }
  for (let i = 0; i < n; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; N[i * 3] /= l; N[i * 3 + 1] /= l; N[i * 3 + 2] /= l; }
  g.userData.baseN = base; g.userData.penN = new THREE.BufferAttribute(N, 3);
}
/* a display mannequin's head (head units: height 1, face toward +z): a smooth egg on a plain round neck, carrying the sculpt's own eyes,
   nose, mouth and ears. Every other vertex slides along its ray from the egg's centre onto the egg, or onto the neck where that is
   further out, with a soft fillet between the two; the features ride along with the skin around them (a membrane solved over each
   feature on the mesh), so their sculpted relief is kept as it is */
const HEAD_EGG = { cy: 0.001, cz: 0.098, rx: 0.347, rt: 0.498, rdf: 0.587, rdb: 0.444, rf: 0.467, rb: 0.443, n: 2.3, m: 2.4, tau: 0.15, q: 0.111, e: 0.12 }; // fitted to an egghead's outline, the sculpt's crown and the edges of its face
const EGG_TILT = [Math.cos(HEAD_EGG.tau), Math.sin(HEAD_EGG.tau)];
const NECK_COL = { rx: 0.222, rz: 0.226, z0: -0.004, y1: -0.4, h: 0.26, k: 0.1 }; // the sculpt's neck as an upright column, its domed top hidden inside the egg
function eggF(x, y, z) { // < 0 inside: a superquadric tilted forward, fuller at the back of the skull, narrowing to the chin
  const { cy, cz, rx, rt, rdf, rdb, rf, rb, n, m, q, e } = HEAD_EGG, [ca, sa] = EGG_TILT;
  const py = y - cy, pz = z - cz, U = py * ca - pz * sa, W = py * sa + pz * ca;
  const ru = U > 0 ? rt : rdb + (rdf - rdb) * smooth01(W / 0.3 + 0.5);
  const g = (W > 0 ? 1 - q * smooth01(W / rf) : 1) * (1 + e * clamp(U / ru, -1, 0)); // narrower toward the face, and toward the chin
  return (Math.abs(x / (rx * g)) ** n + Math.abs(W / (W > 0 ? rf : rb)) ** n) ** (m / n) + Math.abs(U / ru) ** m - 1;
}
function eggRay(dx, dy, dz) { // distance from the egg's centre to its surface along a unit direction
  const { cy, cz } = HEAD_EGG;
  let lo = 0, hi = 0.8; // the egg reaches about 0.6 from its centre; 18 halvings leave 3 µm in head units
  for (let i = 0; i < 18; i++) { const t = (lo + hi) / 2; if (eggF(dx * t, cy + dy * t, cz + dz * t) > 0) hi = t; else lo = t; }
  return lo;
}
function neckRay(dx, dy, dz) { // where the same ray leaves the neck column (0 when it misses it)
  const { rx, rz, z0, y1, h } = NECK_COL, oy = HEAD_EGG.cy, oz = HEAD_EGG.cz - z0;
  const a = (dx / rx) ** 2 + (dz / rz) ** 2, b = (2 * oz * dz) / rz ** 2, c = (oz / rz) ** 2 - 1;
  const t = a > 1e-9 ? Math.min(2, (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a)) : 2;
  if (oy + t * dy <= y1) return t; // out through the side of the column
  const q = oy - y1, a2 = a + (dy / h) ** 2, b2 = b + (2 * q * dy) / h ** 2, c2 = c + (q / h) ** 2, disc = b2 * b2 - 4 * a2 * c2; // or out through its dome
  if (disc < 0) return 0;
  const t2 = (-b2 + Math.sqrt(disc)) / (2 * a2);
  return t2 > 0 && oy + t2 * dy > y1 ? t2 : 0;
}
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
const headRay = (ux, uy, uz) => smax(eggRay(ux, uy, uz), neckRay(ux, uy, uz), NECK_COL.k * (1 + smooth01((uz + 0.05) / 0.25))); // egg or neck, with a softer curve from under the chin into the throat
function featureMask(x, y, z) { // 1 over the face (brows to below the mouth, cheek to cheek) and the ears, easing to 0 onto the egg
  const ax = Math.abs(x), front = smooth01((z - 0.3) / 0.08);
  const eye = smooth01((1.3 - (((ax - 0.15) / 0.115) ** 2 + ((y + 0.02) / 0.08) ** 2)) / 0.7);
  const face = smooth01((1.3 - ((x / 0.24) ** 2 + ((y + 0.17) / 0.21) ** 2)) / 0.7);
  const ear = smooth01((1.6 - (((y + 0.083) / 0.15) ** 2 + ((z - 0.022) / 0.105) ** 2)) / 0.6) * smooth01((ax - 0.2) / 0.04);
  return Math.max(front * Math.max(eye, face), ear);
}
/* the chin, from below the lower lip round to the throat: the egg alone would leave it receding, so it stays the sculpt's own (its front
   upright, its underside running back level to the neck) and drops a touch lower */
const CHIN_DROP = 0.015;
function chinMask(x, y, z) {
  return smooth01((0.17 - Math.abs(x)) / 0.07) * smooth01((-0.355 - y) / 0.05) * smooth01((y + 0.6) / 0.04) * smooth01((z - 0.22) / 0.07);
}
function eggHead(pos, idx) {
  const n = pos.length / 3, { cy, cz } = HEAD_EGG, D = new Float32Array(n * 3), M = new Float32Array(n), K = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], dy = y - cy, dz = z - cz, r = Math.hypot(x, dy, dz) || 1;
    const ux = x / r, uy = dy / r, uz = dz / r, t = headRay(ux, uy, uz) - r;
    D[i * 3] = ux * t; D[i * 3 + 1] = uy * t; D[i * 3 + 2] = uz * t;
    M[i] = featureMask(x, y, z);
    const C = chinMask(x, y, z); // the chin keeps the sculpt's own shape, a little longer
    D[i * 3] *= 1 - C; D[i * 3 + 1] = D[i * 3 + 1] * (1 - C) - CHIN_DROP * C * smooth01((-0.38 - y) / 0.1); D[i * 3 + 2] *= 1 - C;
    K[i] = C;
  }
  // the mesh's edges as neighbour lists (and its open edge, the ring at the neck)
  const ek = new Map();
  for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) { const a = idx[t + e], b = idx[t + ((e + 1) % 3)], k = a < b ? a * 65536 + b : b * 65536 + a; ek.set(k, (ek.get(k) || 0) + 1); }
  const off = new Int32Array(n + 1), open = new Uint8Array(n);
  for (const [k, c] of ek) { const a = Math.floor(k / 65536), b = k % 65536; off[a + 1]++; off[b + 1]++; if (c === 1) open[a] = open[b] = 1; }
  for (let i = 0; i < n; i++) off[i + 1] += off[i];
  const adj = new Int32Array(off[n]), fill = off.slice(0, n);
  for (const k of ek.keys()) { const a = Math.floor(k / 65536), b = k % 65536; adj[fill[a]++] = b; adj[fill[b]++] = a; }
  const avg = (P, i, out) => { let sx = 0, sy = 0, sz = 0; for (let q = off[i]; q < off[i + 1]; q++) { const v = adj[q] * 3; sx += P[v]; sy += P[v + 1]; sz += P[v + 2]; } const c = off[i + 1] - off[i]; out[0] = sx / c; out[1] = sy / c; out[2] = sz / c; };
  // the membrane: inside the features, the skin's displacement is carried smoothly in from all round (over-relaxed Gauss-Seidel)
  const inner = []; for (let i = 0; i < n; i++) if (M[i] > 0.01) inner.push(i);
  const Dm = Float32Array.from(D), m = [0, 0, 0];
  for (let it = 0; it < 200; it++) for (const i of inner) { avg(Dm, i, m); for (let k = 0; k < 3; k++) Dm[i * 3 + k] += 1.7 * (m[k] - Dm[i * 3 + k]); }
  let best = 0, bd = Infinity; // the ear canal moves with its nearest vertex
  for (let i = 0; i < n; i++) { const d = (pos[i * 3] - EAR_CANAL.x) ** 2 + (pos[i * 3 + 1] - EAR_CANAL.y) ** 2 + (pos[i * 3 + 2] - EAR_CANAL.z) ** 2; if (d < bd) { bd = d; best = i; } }
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] += D[i * 3 + k] + M[i] * (Dm[i * 3 + k] - D[i * 3 + k]);
  EAR_CANAL.x = pos[best * 3] + (EAR_CANAL.x - (pos[best * 3] - D[best * 3] - M[best] * (Dm[best * 3] - D[best * 3])));
  EAR_CANAL.y = pos[best * 3 + 1] + (EAR_CANAL.y - (pos[best * 3 + 1] - D[best * 3 + 1] - M[best] * (Dm[best * 3 + 1] - D[best * 3 + 1])));
  EAR_CANAL.z = pos[best * 3 + 2] + (EAR_CANAL.z - (pos[best * 3 + 2] - D[best * 3 + 2] - M[best] * (Dm[best * 3 + 2] - D[best * 3 + 2])));
  // even out the skin below the jaw, where the sculpt's neck folds were packed onto the fillet: each vertex slides toward its neighbours'
  // average and back onto the surface along its ray, so the shape stays exactly the egg and neck and only the spacing changes
  const slide = []; for (let i = 0; i < n; i++) if (M[i] < 0.01 && K[i] < 0.01 && !open[i] && pos[i * 3 + 1] < -0.28) slide.push(i);
  for (let it = 0; it < 6; it++) for (const i of slide) {
    avg(pos, i, m);
    const qx = pos[i * 3] + 0.5 * (m[0] - pos[i * 3]), qy = pos[i * 3 + 1] + 0.5 * (m[1] - pos[i * 3 + 1]) - cy, qz = pos[i * 3 + 2] + 0.5 * (m[2] - pos[i * 3 + 2]) - cz;
    const r = Math.hypot(qx, qy, qz) || 1, ux = qx / r, uy = qy / r, uz = qz / r, R = headRay(ux, uy, uz);
    pos[i * 3] = ux * R; pos[i * 3 + 1] = cy + uy * R; pos[i * 3 + 2] = cz + uz * R;
  }
}
/* the sculpt's ears are a little small for its head (23% of head height; people average about 26%): each ear grows 13% about the ear canal,
   fading out smoothly into the side of the head so nothing tears */
const EAR_C = [0.31, -0.09, 0.055], EAR_CANAL = new V3(0.312, -0.088, 0.062); // head units, +x ear; the canal is the concha's deepest point
function earGrow(x, y, z) {
  const ax = Math.abs(x), e = ((y + 0.09) / 0.15) ** 2 + ((z - 0.015) / 0.105) ** 2;
  const w = smooth01((1 - e) / 0.45) * smooth01((ax - 0.27) / 0.04), f = 1 + 0.13 * w;
  return w > 0 ? [Math.sign(x) * (EAR_C[0] + (ax - EAR_C[0]) * f), EAR_C[1] + (y - EAR_C[1]) * f, EAR_C[2] + (z - EAR_C[2]) * f] : [x, y, z];
}
/* neck: lofted down from the head sculpt's own bottom ring into the chest, so the two always meet exactly */
let NECK_RING = null;
const EAR = new V3(), HEAD_BOX = { x: 0, y: 0 };
const NECK_K = 6;
function neckGeo() {
  const n = NECK_RING.length, g = new THREE.BufferGeometry(), idx = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * (NECK_K + 1) * 3), 3));
  for (let k = 0; k < NECK_K; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + ((i + 1) % n), c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
  g.setIndex(idx);
  return g;
}
function updateNeck(P, A) {
  const g = R.neck.geometry, pa = g.attributes.position, n = NECK_RING.length;
  { const k = [...P.neckDir.toArray(), ...P.headCenter.toArray(), ...P.spine.toArray(), ...P.neckBase.toArray(), A.headH, A.H].join(); if (g.userData.k === k) return; g.userData.k = k; } // as it was
  const q = new THREE.Quaternion().setFromUnitVectors(UP, P.neckDir);
  const top = NECK_RING.map((v) => v.clone().multiplyScalar(A.headH).applyQuaternion(q).add(P.headCenter));
  const raw = NECK_RING.map((v) => v.clone().multiplyScalar(A.headH)), rc = raw.reduce((a, v) => a.add(v), new V3()).multiplyScalar(1 / n), q1 = new THREE.Quaternion().setFromUnitVectors(UP, P.spine.clone().normalize());
  const c0 = top.reduce((a, v) => a.add(v), new V3()).multiplyScalar(1 / n), bow = Math.min(1, P.neckDir.angleTo(P.spine) / 0.6), c1 = P.neckBase.clone().addScaledVector(P.spine, (0.02 - 0.05 * bow) * A.H); // a little under the collar (the base point sits well down in the chest): enough to meet the chest when the head nods, not a long sleeve inside it
  for (let k = 0; k <= NECK_K; k++) {
    const t = k / NECK_K, f = 1, c = c0.clone().lerp(c1, t); // straight: it ends just inside the collar, so no flare to show
    const qk = q.clone().slerp(q1, t * t * (1 - bow)); // the rings turn from the head's tilt to the chest's, so the end stays flat inside the collar when the head bows
    for (let i = 0; i < n; i++) { const r = raw[i].clone().sub(rc).applyQuaternion(qk).multiplyScalar(f); pa.setXYZ(k * n + i, c.x + r.x, c.y + r.y, c.z + r.z); }
  }
  pa.needsUpdate = true;
  g.computeVertexNormals();
  g.computeBoundingSphere();
}
const GEO = {
  head: headGeo(),
  phal: new THREE.CylinderGeometry(0.86, 1, 1, 14),
  // unit foot: heel at the origin, toes toward +z, sole on y = 0
  foot: loftGeo([[0, 0.1, 0.15], [0.08, 0.13, 0.23], [0.3, 0.15, 0.27], [0.55, 0.17, 0.2], [0.75, 0.2, 0.12], [0.9, 0.17, 0.09], [1, 0.09, 0.05]]
    .map(([y, a, h]) => ({ y, a, b: h / 2, z: -h / 2 })), 28).rotateX(Math.PI / 2),
};
const mk = (geo, mat, parent = human) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
const torso = new THREE.Group();
human.add(torso);
const R = {
  torso: mk(new THREE.BufferGeometry(), mats.body, torso),
  neck: mk(neckGeo(), mats.body), head: mk(GEO.head, mats.body),
  arms: [0, 1].map(() => ({ up: mk(limbGeo(), mats.body), lo: mk(limbGeo(), mats.body), sh: mk(sphereGeo, mats.joint), el: mk(sphereGeo, mats.joint), wr: mk(sphereGeo, mats.joint) })),
  legs: [0, 1].map(() => ({ up: mk(limbGeo(), mats.body), lo: mk(limbGeo(), mats.body), hip: mk(sphereGeo, mats.joint), kn: mk(sphereGeo, mats.joint), an: mk(sphereGeo, mats.joint), foot: mk(GEO.foot, mats.body) })),
  band: mk(new THREE.BufferGeometry(), mats.band, torso), // the ring over the waist joint
};
function makeHand() {
  const g = new THREE.Group();
  human.add(g);
  return { g, palm: mk(new THREE.BufferGeometry(), mats.body, g), thenar: mk(sphereGeo, mats.body, g), digits: [3, 3, 3, 3, 2].map((n) => ({ ph: Array.from({ length: n }, () => mk(GEO.phal, mats.body, g)), jt: Array.from({ length: n + 1 }, () => mk(sphereGeo, mats.body, g)) })) }; // fingers 3 segments, thumb 2
}
const hands = [makeHand(), makeHand()];
hands[1].g.scale.set(1, 1, -1); // the left hand is the mirror image of the right
const chair = new THREE.Group();
human.add(chair);

/* the body's width and depth at key heights (this person): [height in torso lengths from the pelvis, half-width, half-depth, forward shift];
   the shape of each cross-section comes from the base mesh */
function torsoKeys(A, p) {
  const F = p.sex === 'F', M = p.sex === 'M';
  const hw = A.hipW / 2, hd = A.hipD / 2, ww = A.waistW / 2, wd = A.waistD / 2, cw = A.chestW / 2, cd = A.chestD / 2, sw = A.shoulderHalf;
  const nx = 0.985 * HEAD_MESH.nr[0] * A.headH, nz = 0.985 * HEAD_MESH.nr[1] * A.headH; // neck half-width and half-depth
  const bx = Math.max(0, (22 * A.g * A.g - 25) / 10), bl = Math.min(bx, 1.4 + 0.15 * Math.max(0, bx - 1.4), 1.8); // over BMI 25 the belly comes forward (not back)
  const base = [
    // below the hip line the pelvis turns in sharply, so the thighs come out of it along a clean line
    [-0.2, 0.22 * hw, 0.3 * hd, -0.04 * hd], [-0.12, 0.6 * hw, 0.76 * hd, -0.08 * hd], [-0.06, 0.9 * hw, 0.96 * hd, -0.09 * hd], [-0.02, hw, hd, -0.08 * hd], [0.14, 0.9 * hw, 0.93 * hd, -0.03 * hd],
    [0.38, ww, wd, 0], [0.56, 0.4 * ww + 0.6 * cw, (wd + cd) / 2, 0.03 * cd], [0.72, cw, cd * (F ? 1.08 : 1), (F ? 0.12 : 0.05) * cd],
    [0.87, cw * (M ? 1.06 : 1.02), 0.92 * cd, 0.03 * cd], [0.99, 0.97 * sw, 0.74 * cd, -0.02 * cd], [1.06, 0.9 * sw, 0.6 * cd, -0.04 * cd],
    [1.1, 0.55 * sw, Math.max(0.5 * cd, 1.02 * nz), -0.02 * cd], [1.135, 0.9 * nx, 0.9 * nz, 0], // ends just inside the neck
  ];
  if (!bl) return base;
  /* the belly as one smooth swell over the keys from the hips to under the chest (sampled finely, so a big one has no ridge), lower as it grows */
  const pk = 0.34 - 0.05 * Math.max(0, bl - 1.4), bump = (f) => Math.exp(-(((f - pk) / (f < pk ? 0.25 + 0.06 * Math.max(0, bl - 1.4) : 0.22 + 0.06 * Math.max(0, bl - 1.4))) ** 2)), at = (f) => { for (let i = 1; i < base.length; i++) if (f <= base[i][0]) { const t = (f - base[i - 1][0]) / (base[i][0] - base[i - 1][0]); return [1, 2, 3].map((j) => base[i - 1][j] + (base[i][j] - base[i - 1][j]) * t); } };
  const out = base.filter((k) => k[0] < 0 || k[0] > 0.7);
  for (let f = 0.02; f < 0.705; f += 0.04) { const [w, d, z0] = at(f), u = bump(f) * (f < 0.02 ? 0 : 1), m = 0.3 * bl * wd * u; out.push([f, w * (1 + 0.16 * bl * u), d + m, z0 + m]); }
  return out.sort((p, q) => p[0] - q[0]);
}
/* how far out from the middle the torso reaches at height y and depth z (body frame, standing upright), its sections taken as rounded boxes; 0 off it */
function torsoHalfAt(A, P, y, z) {
  const kr = torsoKeys(A, PERSONAS[S.persona]), f = (y - P.pelvis.y) / A.torso, zz = z - P.pelvis.z;
  if (f < kr[0][0] || f > kr[kr.length - 1][0]) return 0;
  for (let j = 1; j < kr.length; j++) if (f <= kr[j][0]) { const t = (f - kr[j - 1][0]) / (kr[j][0] - kr[j - 1][0]), [w, d, z0] = [1, 2, 3].map((i) => kr[j - 1][i] + t * (kr[j][i] - kr[j - 1][i])), e = (zz - z0) / d; return Math.abs(e) < 1 ? w * Math.cbrt(1 - Math.abs(e) ** 3) : 0; } // the sections are boxier than ovals
  return 0;
}
/* how far forward the torso reaches at height y and across at x (body frame, standing upright): the front of its rounded-box section; 0 off it */
function torsoFrontAt(A, P, y, x) {
  const kr = torsoKeys(A, PERSONAS[S.persona]), f = (y - P.pelvis.y) / A.torso, xx = Math.abs(x - P.pelvis.x);
  if (f < kr[0][0] || f > kr[kr.length - 1][0]) return 0;
  for (let j = 1; j < kr.length; j++) if (f <= kr[j][0]) { const t = (f - kr[j - 1][0]) / (kr[j][0] - kr[j - 1][0]), [w, d, z0] = [1, 2, 3].map((i) => kr[j - 1][i] + t * (kr[j][i] - kr[j - 1][i])), e = xx / w; return e < 1 ? P.pelvis.z + z0 + d * Math.cbrt(1 - e ** 3) : 0; }
  return 0;
}
let bodyKey = '';
function buildBody(A, p) {
  const bend = A.seated && A.chair === 'wheel' && A.slump ? A.slump.bend : 0, key = [p.sex, A.H.toFixed(4), A.g.toFixed(4), A.headH.toFixed(4), bend].join('|');
  if (key === bodyKey) return;
  bodyKey = key;
  const tl = A.torso, kr = torsoKeys(A, p);
  R.torso.geometry.dispose();
  R.torso.geometry = torsoGeo(kr, tl, p, null, bend);
  R.band.geometry.dispose();
  R.band.geometry = torsoGeo(kr, tl, p, WAIST_BAND, bend);
  const HD = A.hd;
  const pg = new RoundedBoxGeometry(HD.palmT, HD.palmLen * 1.04, HD.palmW, 3, HD.palmT * 0.42).translate(0, HD.palmLen * 0.5, 0);
  const pa = pg.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setZ(i, pa.getZ(i) * (0.8 + 0.2 * clamp(pa.getY(i) / HD.palmLen, 0, 1))); // narrower at the wrist
  pg.computeVertexNormals();
  hands[0].palm.geometry.dispose();
  for (const h of hands) h.palm.geometry = pg;
  for (const h of hands) { h.thenar.position.set(0.24 * HD.palmT, 0.3 * HD.palmLen, -0.3 * HD.palmW); h.thenar.scale.set(0.44 * HD.palmT, 0.28 * HD.palmLen, 0.18 * HD.palmW); } // soft pad at the thumb's root, kept slim with the thumb
}

function setFingers(h, hp, HD) {
  fingerPts(HD, hp).forEach((p, i) => {
    const r = i < 4 ? HD.fingers[i].r : HD.thumb.r, d = h.digits[i], n = p.length - 1;
    for (let j = 0; j < n; j++) { seg(d.ph[j], p[j], p[j + 1], r[j]); ball(d.jt[j], p[j], r[j]); }
    ball(d.jt[n], p[n], r[n - 1] * 0.9);
  });
}

function applyPose({ P, arms }) {
  const A = S.A;
  torso.position.copy(P.pelvis);
  torso.quaternion.setFromUnitVectors(UP, P.spine);
  updateNeck(P, A);
  R.head.position.copy(P.headCenter);
  R.head.quaternion.setFromUnitVectors(UP, P.neckDir);
  R.head.scale.setScalar(A.headH);
  const pr = limbProfiles(A, PERSONAS[S.persona]), J = jointSizes(pr);
  arms.forEach((a, i) => {
    const h = hands[i], r = R.arms[i];
    segLimb(r.up, a.sh, a.el, pr.arm[0], FWD, J.sh, J.el);
    segLimb(r.lo, a.el, a.wr, pr.arm[1], FWD, J.el, J.wr);
    ball(r.sh, a.sh.clone().addScaledVector(P.spine, -0.25 * J.sh), J.sh); ball(r.el, a.el, J.el); ball(r.wr, a.wr, J.wr); // the shoulder ball sits a little low, in its socket
    h.g.position.copy(a.wr);
    h.g.quaternion.copy(a.q);
    setFingers(h, a.hp, A.hd);
  });
  const sq = [PEN.ver, P.pelvis.x, P.pelvis.y, P.pelvis.z, P.spine.x, P.spine.y, P.spine.z].join('/'); // the seat pressing the body flat: worked out again when either moves
  if (R.torso.userData.sq !== sq || R.torso.userData.sg !== R.torso.geometry) { R.torso.userData.sq = sq; R.torso.userData.sg = R.torso.geometry; seatSquash(A, P, -1); }
  P.legs.forEach((l, i) => {
    const r = R.legs[i];
    if (segLimb(r.up, l.hip, l.knee, pr.leg[0], XAX, J.hip, J.kn, true, sq)) seatSquash(A, P, i);
    segLimb(r.lo, l.knee, l.ankle, pr.leg[1], XAX, J.kn, J.an);
    ball(r.hip, l.hip, J.hip); ball(r.kn, l.knee, J.kn); ball(r.an, l.ankle, J.an);
    const th = l.footA ?? (A.recliner && A.seated ? -deg(62) : (l.toe || 0) * deg(38)); // on a recliner's footrest the feet rest on the heels, toes up and falling a little forward // toes point down when the feet hang or rest on a footrest
    const yw = l.footYaw || 0; r.foot.position.copy(l.ankle).sub(new V3(0, A.ankleY, 0.25 * A.footL).applyAxisAngle(XAX, th).applyAxisAngle(new V3(0, 1, 0), yw));
    r.foot.rotation.set(th, yw, 0, 'YXZ'); // turned too, when the legs are crossed
    r.foot.scale.setScalar(A.footL);
  });
}

/* seated (not lounging): the buttocks (part -1, the torso) and the backs of the thighs (part 0 or 1) flatten on the seat's top instead of
   sinking into it; a thigh only over the seat, its front edge rounded off. Standing, the torso gets its own shape back */
function seatSquash(A, P, part) {
  const on = A.seated && !A.lounge && A.seatTop != null && !(S.shape === 'chair' && S.style === 'bike') && S.look !== 'bicycle', // a saddle is narrow: the body rides on it, nothing pressed flat across it
    y0 = (A.seatTop || 0) + 0.003, v = new V3(), sl = A.seatSlope || 0, yAt = (z) => y0 + sl * (z - P.pelvis.z); // a seat tilted back (a lounge chair's) rises toward its front
  if (part < 0) {
    const g = R.torso.geometry, pa = g.attributes.position; if (!pa) return;
    if (!g.userData.base) g.userData.base = pa.array.slice();
    if (!on && !g.userData.squashed) return;
    pa.array.set(g.userData.base); g.userData.squashed = false;
    if (on) { const q = torso.quaternion, qi = q.clone().invert(); for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyQuaternion(q).add(torso.position); const yz = yAt(v.z); if (v.y < yz) { v.y = yz; v.sub(torso.position).applyQuaternion(qi); pa.setXYZ(i, v.x, v.y, v.z); g.userData.squashed = true; } } }
    pa.needsUpdate = true; g.computeVertexNormals(); return;
  }
  if (!on) return;
  const g = R.legs[part].up.geometry, pa = g.attributes.position, hz = P.legs[part].hip.z, edge = hz + (A.seatEdge ?? A.thigh), rr = 0.06, rs = A.seatRound; let hit = false; // rr: a soft roll-off, wide enough that the thigh's rings either side of the edge stay over it
  for (let i = 0; i < pa.count; i++) { // over the seat: on its top; just past its edge (straight, or round on a stool): rolling off it
    v.fromBufferAttribute(pa, i); const out = rs ? Math.hypot(v.x - P.pelvis.x, v.z - hz - rs.zc) - rs.R : v.z - edge; if (out > rr) continue;
    const top = yAt(v.z) - (out > 0 ? rr - Math.sqrt(Math.max(0, rr * rr - out * out)) : 0); if (v.y < top) { pa.setY(i, top); hit = true; }
  }
  if (hit) { pa.needsUpdate = true; g.computeVertexNormals(); }
}
const XAX = new V3(1, 0, 0), FWD = new V3(0, 0, 1);
/* hand orientation: x = palm normal, y = toward the fingertips (body space) */
function kneelHand(A, P, s, sh) {
  // nothing of the product where the hand would go (a wide box on the floor right in front): else that hand hangs or rests elsewhere
  const D3 = dims(); product.updateMatrixWorld(true); human.updateMatrixWorld(true);
  const free = (W, F) => S.place !== 'floor' || [0, 0.5, 1, 1.7].every((t) => { const q = product.worldToLocal(human.localToWorld(W.clone().addScaledVector(F.y, t * A.hd.palmLen))); return Math.abs(q.x) > D3.W / 2 + 0.05 || q.z > 0.05 || q.z < -D3.D - 0.05 || q.y > D3.H + 0.05; });
  const F = handFrame(new V3(0, -1, 0), new V3(-s * 0.15, 0, 1)), up = A.hd.palmT / 2 + 0.004, lim = (A.upperArm + A.forearm) * 0.97;
  for (const dz of [0.08, 0.02, -0.04]) { const W = new V3(sh.x + s * 0.05, up, sh.z + dz - 0.5 * A.hd.palmLen); if (W.distanceTo(sh) <= lim && free(W, F)) return { W, F }; }
  const l = P.legs[s > 0 ? 1 : 0], kn = l.knee, La = A.upperArm + A.forearm;
  if (kn.y > l.ankle.y + 0.15) { const pr = limbProfiles(A, PERSONAS[S.persona]).leg[1]; let best = null; // the foot planted: the arm let down beside the raised knee, the palm resting on the outside of that shin
    for (let t = 0; t <= 0.9; t += 0.05) { const W = kn.clone().lerp(l.ankle, t).add(new V3(s * (profAt(pr, t) + up), 0, 0)), d = W.distanceTo(sh), v = Math.abs(d - 0.9 * La); if (d < 0.97 * La && (!best || v < best.v)) best = { W, v, t }; }
    if (best) { const y = l.ankle.clone().sub(kn).normalize().add(new V3().subVectors(best.W, sh).normalize()); return { W: best.W, F: handFrame(new V3(-s, 0, 0), y), pole: new V3(s * 0.7, 0, -1) }; } }
  { const hang = new V3(sh.x + s * 0.04, sh.y - La * 0.97, sh.z), Fd = { y: new V3(0, -1, 0) }; // up on both knees, the floor out of reach: the arm just hangs at the side
    if (S.place !== 'floor' || free(hang, Fd)) return null;
    const pr = limbProfiles(A, PERSONAS[S.persona]).leg[0], hp = l.hip, ax = kn.clone().sub(hp).normalize(), nF = new V3(0, 0, 1).addScaledVector(ax, -ax.z).normalize(); let best = null; // and where the product is in its way there: the palm rests on the front of the thigh
    for (let t = 0.35; t <= 0.75; t += 0.05) { const W = hp.clone().lerp(kn, t).addScaledVector(nF, profAt(pr, t) + up), v = Math.abs(W.distanceTo(sh) - 0.85 * La) + (free(W, { y: ax }) ? 0 : 1); if (!best || v < best.v) best = { W, v }; }
    return { W: best.W, F: handFrame(nF.clone().negate(), ax.clone().add(new V3(-s * 0.5, 0, 0))), pole: new V3(s, 0, -0.6) }; }
}
function handFrame(X, Y) {
  const y = Y.clone().normalize();
  let x = X.clone().addScaledVector(y, -X.dot(y));
  if (x.lengthSq() < 1e-6) x = new V3(0, 0, -1).addScaledVector(y, y.z);
  x.normalize();
  const z = new V3().crossVectors(x, y);
  return { x, y, z, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)) };
}
const inHand = (F, o) => F.x.clone().multiplyScalar(o.x).addScaledVector(F.y, o.y).addScaledVector(F.z, o.z);

/* under a loft bed (at its desk, sitting up in the lower bunk, or standing beneath): how far the top of the head is over the deck's underside
   less 2 cm (body pose P, the person laid out) */
const loftUnder = () => S.source === 'box' && S.look === 'loft' && S.mode === 'use' && !carried() && S.place === 'floor'; // whatever is below the deck, the person is under it
function loftOver(P) {
  const deck = (Math.min(+(dv('deckH') ?? 1400) / 1000, S.h / 1000 - 0.3) - 0.045) * S.scale; human.updateMatrixWorld(true);
  applyPose({ P, arms: [] }); human.updateMatrixWorld(true); holder.updateMatrixWorld(true); const hb = new THREE.Box3().setFromObject(R.head), c = holder.worldToLocal(hb.getCenter(new V3())), W = (S.w / 1000) * S.scale, D = (S.d / 1000) * S.scale, r = (hb.max.x - hb.min.x) / 2; // the head as posed: bowed, the crown and the back of the skull rise
  if (Math.abs(c.x) > W / 2 + r || c.z > r || c.z < -D - r) return -1; // not under the deck at all (sitting on the bunk's edge, or in front of it): nothing to clear
  return hb.max.y - (deck - 0.02);
}
/* bent over under a loft bed: does the head, neck or trunk (as just posed) go into any of it (the desk top, the shelf over it, its back panel,
   the frame)? A point is inside a part when rays from it cross that part an odd number of times both ways */
function loftHit() {
  human.updateMatrixWorld(true); product.updateMatrixWorld(true); const body = [R.head, R.neck, torso].filter(Boolean), bb = new THREE.Box3(); body.forEach((g) => bb.expandByObject(g));
  const parts = []; product.traverse((o) => { if (o.isMesh && o.visible && !o.material.transparent && o.geometry.attributes.position && new THREE.Box3().setFromObject(o).intersectsBox(bb)) parts.push(o); }); if (!parts.length) return false;
  const side = parts.map((o) => o.material.side); parts.forEach((o) => (o.material.side = THREE.DoubleSide)); const rc = LOFT_RC, v = new V3(); let hit = false;
  try { for (const g of body) { g.traverse((o) => { if (hit || !o.isMesh || !o.geometry.attributes.position) return; const pa = o.geometry.attributes.position, st = Math.max(1, Math.floor(pa.count / 300));
    for (let i = 0; i < pa.count && !hit; i += st) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); let inn = true; for (const d of LOFT_DIRS) { rc.set(v, d); if (rc.intersectObjects(parts, false).length % 2 === 0) { inn = false; break; } } if (inn) hit = true; } }); if (hit) break; } }
  finally { parts.forEach((o, i) => (o.material.side = side[i])); }
  return hit;
}
const LOFT_RC = new THREE.Raycaster(), LOFT_DIRS = [new V3(1, 0.013, 0.007).normalize(), new V3(-0.011, 1, 0.017).normalize()];
function poseNow() {
  if (typeof HUG !== 'undefined' && HUG) return hugPose(); // hugging the desk mirror: a pose of its own
  const A = S.A, p = PP(), E = S.E, plan = S.plan, k = effReach(); // at rest until Play
  const using = S.mode === 'use' && !carried() && !lyingFlat() && E && E.targetLocal && !(typeof restSit === 'function' && restSit()); // sat in a chair that is the product: nothing to reach for, sitting back
  const fl0 = S.A && S.A.lounge && furn() === 'beanbag' && typeof beanLean === 'function' ? beanLean() : sunLie() ? sunFlex() : typeof planeSit === 'function' && planeSit() ? restLean(rowSeat().lean) : typeof campSit === 'function' && campSit() ? restLean(CAMP.lean) : typeof foldSit === 'function' && (foldSit() || busSit() || salonSit() || saunaSit()) ? restLean(0) : tentIn('sit') ? -6 : typeof btIn === 'function' && btIn() ? -14 : typeof fdIn === 'function' && (fdIn() || matIn()) ? 3 : S.mode === 'use' && officeLean() ? chairLean(-Math.min(40, (+dv('backT') || 0) + (+dv('lean') || 0)) * k) : using ? chairLean(E.flex * (['bike', 'carseat', 'lounge'].includes(furn()) ? 1 : k)) : 0, kk = S.mode === 'use' && !carried() ? k : 0;
  SQUAT.d = using && S.squatD ? S.squatD * k : 0; SQUAT.kn = using && S.kneel ? k : 0; SQUAT.kz = S.kneelZ || 0; SQUAT.kf = S.kneelF || null; // crouched for something low (the knees bend as the back does)
  let P = basePose(A, p, fl0, kk);
  S.duck = 0; if (loftUnder()) { // under a loft bed's deck: bent forward the least that lets the head clear it touching nothing; at its desk the chair pulled back a little if that's what it takes, or, if nothing will do, till the head is out from under the deck
    const desk = loftDeskSit(), ck = [S.persona, S.height, S.bmi, S.pkey, S.h, S.w, S.d, S.scale, JSON.stringify(S.det || {}), Math.round(fl0), S.loftBack || 0].join('|');
    if (S._duck && S._duck.k === ck) { if (S._duck.f !== fl0) P = basePose(A, p, S._duck.f, kk); S.duck = S._duck.f - fl0; }
    else {
      const z0 = human.position.z; let best = null;
      for (const b of desk ? [0, 0.04, 0.08, 0.12, 0.16, 0.2, 0.24, 0.28] : [0]) { human.position.z = z0 + b; let f = fl0;
        for (let i = 0; i <= 24; i++) { if (i) f += 3; const Q = i ? basePose(A, p, f, kk) : P, o = loftOver(Q); if (o <= 0 && !loftHit()) { best = { b, f }; break; } }
        if (best) break; }
      human.position.z = z0;
      if (best && best.b === 0) { S._duck = { k: ck, f: best.f }; if (best.f !== fl0) P = basePose(A, p, best.f, kk); S.duck = best.f - fl0; }
      else if (best) { S.loftBack = (S.loftBack || 0) + best.b; S._relayout = true; }
      else if (desk) { applyPose({ P, arms: [] }); human.updateMatrixWorld(true); holder.updateMatrixWorld(true); const hb = new THREE.Box3().setFromObject(R.head), c = holder.worldToLocal(hb.getCenter(new V3())), r = (hb.max.z - hb.min.z) / 2; S.loftBack = (S.loftBack || 0) + Math.max(0.02, r - c.z + 0.02); S._relayout = true; }
      else S._duck = { k: ck, f: fl0 }; // nothing clears it: upright, and the check says so
    }
  }

  if (typeof fdIn === 'function' && ((fdIn() && dv('fdsit') !== 'long') || matIn())) crossLegs(A, P); // at a floor desk: cross-legged
  const arms = [], k0 = k;
  for (const s of [-1, 1]) {
    const sh = s < 0 ? P.shR : P.shL, k = s > 0 && plan && plan.paint && S.mode === 'use' ? 1 : k0; // painting: the palette stays up on the left hand, not down in the wheel or the thigh
    const lie = typeof lyingFlat === 'function' && lyingFlat(), sd = Math.sign(sh.x - P.pelvis.x) || -s; // lying in bed: the arms straight down the sides, a little out, the hands palm-down on the mattress
    const opt = S.source === 'box' && S.look === 'optable' && typeof sunLie === 'function' && sunLie(); // on the operating table: each arm out on its arm board, a little toward the feet, palm up
    const optW = opt ? new V3(sh.x + sd * (A.upperArm + A.forearm) * 0.93, OPT_TOP * S.scale + 0.034 * A.H / 1.7, sh.z + 0.05 * (A.upperArm + A.forearm)) : null;
    const mb = !opt && S.source === 'box' && S.look === 'mbed' && typeof sunLie === 'function' && sunLie(); // on a motion bed: the elbows let down on the mattress at the sides, the hands resting on the belly, whatever the back's angle
    const mk = A.H / 1.7, mbA = mb ? P.neckBase.clone().sub(P.pelvis).setX(0).normalize() : null, mbN = mb ? new V3(0, -mbA.z, mbA.y) : null, mbW = mb ? P.pelvis.clone().add(new V3(sd * 0.085 * mk, 0, 0)).addScaledVector(mbA, 0.1 * mk).addScaledVector(mbN, 0.125 * mk + 0.02 * ((S.bmi || 22) - 22) / 8) : null;
    const stw = !opt && !mb && lie && S.source === 'box' && S.look === 'stretch', stW = stw ? new V3(P.pelvis.x + sd * 0.045 * A.H / 1.7, P.pelvis.y + 0.07 * A.H / 1.7, P.pelvis.z + 0.125 * A.H / 1.7 + 0.02 * ((S.bmi || 22) - 22) / 8) : null; // on a stretcher: the hands rest on the belly, inside the rails and the straps
    let restW = opt ? optW : mb ? mbW : stw ? stW : lie ? sh.clone().add(new V3(sd * (S.look === 'sbag' ? 0.03 : 0.1), -(A.upperArm + A.forearm) * 0.96, -0.035)) : restWrist(A, P, s);
    const er = !opt && !mb && !stw && !lie && !A.seated && !(SQUAT.kn > 0) && !(S.look === 'washer' && S.style === 'top') && !(typeof RIDE !== 'undefined' && RIDE.t != null) && S.place !== 'hand' && !carried() ? edgeRest(A, P, s, sh, restW, (() => { const r0 = armIK(sh, restW, A, new V3(s * 0.25, -0.3, -1)); return handFrame(new V3(-s, 0, 0), new V3().subVectors(r0.wr, r0.el)); })()) : null; if (er) restW = er.W;
    const rc = armIK(sh, restW, A, er ? er.pole : opt ? new V3(0, -1, 0) : A.chair === 'wheel' && A.slump && !lie ? new V3(s, 0, -0.25) /* hands on the push rims: the elbows out past the armrests */ : stw ? new V3(s * 0.85, -0.2, -0.5) : mb ? mbN.clone().multiplyScalar(-1).add(new V3(s * 0.75, 0, 0)) : new V3(s * 0.25, -0.3, -1));
    const Fr = er ? er.F : opt ? handFrame(new V3(0, 1, 0), new V3().subVectors(rc.wr, rc.el)) : stw ? handFrame(new V3(0, 0, -1), new V3().subVectors(rc.wr, rc.el).setZ(0)) : mb ? handFrame(mbN.clone().negate(), (() => { const d = new V3().subVectors(rc.wr, rc.el); return d.addScaledVector(mbN, -d.dot(mbN)); })()) : lie ? handFrame(new V3(0, 0, -1), new V3().subVectors(rc.wr, rc.el)) : A.seated ? (A.lounge && !loungeWide(A) ? handFrame(new V3(0, -1, 0), new V3(-s * 0.15, 0, 1)) : seatedRest(A, P, s).F) : handFrame(new V3(-s, 0, 0), new V3().subVectors(rc.wr, rc.el)); // seated: along the thigh
    const bbr = A.seated && ((A.chair === 'product' && (holder.userData.bikeBars || holder.userData.swGrip)) || (A.chair === 'wheel' && A.slump)) ? seatedRest(A, P, s) : null; let out = { ...rc, q: Fr.q, hp: er ? er.hp : bbr && bbr.hp ? bbr.hp : S.handRest };
    let g = plan && k > 0 && (S.mode === 'use' || carried()) && !(typeof restSit === 'function' && restSit()) && !(typeof lyingFlat === 'function' && lyingFlat()) ? handGoal(plan, s, P, sh) : null; if (g && anim.insp > 0 && inspecting()) g = inspectHold(g, P); // lying in bed: nothing to press, the arms rest at the sides on the mattress // side by side: the arms hang at rest // where this hand goes, if anywhere
    if (g && !(S.place === 'hand' || carried()) && S.handShort && g.W.distanceTo(sh) > (A.upperArm + A.forearm) * 0.997) g = null; if (!g && s < 0 && plan && !plan.far && k > 0 && A.chair === 'wheel' && (S.handShort || (S.E && plan.kind !== 'look' && S.E.targetLocal && S.E.checks.some((x) => x.level === 'bad' && x.k === L('손 닿기', 'Reach')))) && S.mode === 'use' && !lie) g = shortReach(A, P, sh, handGoal(plan, s, P, sh)); // stood back for the belly, the hand can no longer get there: it stays down (the checks say it is out of reach)
    if (!g && s > 0 && SQUAT.kn > 0 && !lie && !A.seated) { const fl = kneelHand(A, P, s, sh); if (fl) { // down on one knee: the free hand on the floor beside, propping the body up (or on the raised knee if the floor is too far)
      const c = armIK(sh, restW.clone().lerp(fl.W, SQUAT.kn), A, fl.pole || new V3(s * 0.4, 0, -1)); out = { ...c, q: Fr.q.clone().slerp(fl.F.q, SQUAT.kn), hp: blendPose(S.handRest, flatPose(), SQUAT.kn) }; } }
    if (!g && s > 0 && k > 0 && !lie && !A.seated && S.mode === 'use' && S.look === 'washer' && S.style === 'top' && dv('wact') === 'load') { // the free hand braced on the washer's front edge as the other reaches into the tub
      const up = A.hd.palmT / 2 + 0.004; product.updateMatrixWorld(true); human.updateMatrixWorld(true); const e = human.worldToLocal(product.localToWorld(new V3(0, dims().H - 0.12 + 0.012, 0)));
      const W = new V3(sh.x + s * 0.04, e.y + up + 0.012, e.z + 0.09 - 0.5 * A.hd.palmLen);
      if (W.distanceTo(sh) <= (A.upperArm + A.forearm) * 0.97) { const F = handFrame(new V3(0, -1, 0), new V3(-s * 0.15, 0, 1)), c = armIK(sh, restW.clone().lerp(W, k), A, new V3(s * 0.4, 0, -1)); out = { ...c, q: Fr.q.clone().slerp(F.q, k), hp: blendPose(S.handRest, flatPose(), k) }; } }
    if (!g && !er && s > 0 && k > 0 && !lie && !A.seated && !(SQUAT.kn > 0) && S.mode === 'use' && S.source === 'box' && S.place === 'floor' && !(S.look === 'washer') && typeof mainBox === 'function') { // bowed over something low and broad (a litter box): the free hand would hang down into it, so it braces flat on its top instead
      product.updateMatrixWorld(true); human.updateMatrixWorld(true); const b = mainBox().expandByScalar(0.005), d = new V3().subVectors(out.wr, out.el).normalize(), tip = out.wr.clone().addScaledVector(d, A.hd.palmLen + 0.07);
      if ([out.wr, tip, out.wr.clone().lerp(tip, 0.5)].some((q) => b.containsPoint(human.localToWorld(q.clone()))) || hangingHand(A, out.wr, Fr, s).some(([p, r]) => b.clone().expandByScalar(r).containsPoint(human.localToWorld(p.clone())))) {
        const wq = human.localToWorld(out.wr.clone()), x = clamp(wq.x, b.min.x + 0.05, b.max.x - 0.05), z = clamp(wq.z, b.min.z + 0.05, b.max.z - 0.05), ms = []; product.traverse((o) => { if (o.isMesh && o.visible) ms.push(o); });
        const loW = Math.min(...hangingHand(A, out.wr, Fr, s).map(([p, r]) => human.localToWorld(p.clone()).y - r)), hit = new THREE.Raycaster(new V3(x, wq.y + 0.15, z), new V3(0, -1, 0)).intersectObjects(ms, false)[0]; // the surface just over where the hand hangs: only if the hand has sunk below it
        if (hit && hit.point.y > loW) { const up = A.hd.palmT / 2 + 0.004, e = human.worldToLocal(hit.point.clone()), W = new V3(e.x, e.y + up, e.z + 0.5 * A.hd.palmLen);
          if (W.distanceTo(sh) <= (A.upperArm + A.forearm) * 0.99) { const F = handFrame(new V3(0, -1, 0), new V3(-s * 0.15, 0, 1)), c = armIK(sh, restW.clone().lerp(W, k), A, new V3(s * 0.4, 0, -1)); out = { ...c, q: Fr.q.clone().slerp(F.q, k), hp: blendPose(S.handRest, flatPose(), k) }; }
          else { const lo = Math.min(...hangingHand(A, out.wr, Fr, s).map(([p, r]) => p.y - r)), lift = e.y + 0.004 - lo; // too far down for the palm: the arm bends a little and the fingertips rest on it
            if (lift > 0) { const c = armIK(sh, restW.clone().add(new V3(0, lift * k, 0)), A, new V3(s * 0.25, -0.3, -1)); out = { ...out, ...c }; } } } } }
    if (g) {
      if (S.place === 'hand' || carried()) clearOfTorso(g, A, P); // held: the hand (and what it holds) comes forward; a fixed goal: the person stood back instead (torsoNeed)
      const ch = armClear(sh, restW.clone().lerp(g.W, k), A, g.pole, P, s, g.F);
      out = { ...ch, q: Fr.q.clone().slerp(g.F.q, k), hp: blendPose(er ? er.hp : S.handRest, tapPose(g.hp, s), k) };
    }
    arms.push(out);
  }
  SQUAT.d = 0; SQUAT.kn = 0; SQUAT.kz = 0; SQUAT.kf = null;
  return { P, arms };
}

/* a wheelchair user whose hand falls short: the arm held out toward the thing as far as it goes, the hand open, over the knees and stopped short of whatever is in the way (the other hand stays on its push rim) */
function shortReach(A, P, sh, g0) {
  const t = g0 ? g0.W.clone() : S.E && S.E.targetLocal ? S.E.targetLocal.clone() : null; if (!t) return null;
  const kn = P.legs[0].knee; t.y = Math.max(t.y, kn.y + A.thighR * 1.5 + 0.1); const d = t.sub(sh), L = Math.min(d.length(), (A.upperArm + A.forearm) * 0.97), hl = A.hd.palmLen + A.hd.fingers[2].L.reduce((a, b) => a + b, 0); d.normalize();
  let far = L; const ms = []; for (const o of [product, surface]) if (o && o.visible) o.traverse((m) => { if (m.isMesh && m.visible) ms.push(m); });
  human.updateMatrixWorld(true); const o0 = human.localToWorld(sh.clone()), rc = new THREE.Raycaster();
  for (const u of [-0.04, 0, 0.04]) for (const v of [-0.05, 0]) { const dw = human.localToWorld(sh.clone().addScaledVector(d, 1).add(new V3(u, v, 0))).sub(o0).normalize(); rc.set(o0, dw); rc.far = L + hl + 0.02; const h = rc.intersectObjects(ms, false)[0]; if (h) far = Math.min(far, h.distance - hl - 0.02); }
  const W = sh.clone().addScaledVector(d, Math.max(0.3 * L, far)), x = new V3(0, -1, 0).addScaledVector(d, d.y).normalize();
  return { W, F: handFrame(x, d), pole: new V3(-0.5, -1, -0.3), hp: flatPose() };
}
/* a heavy build: a hand set where the belly now is (held in front of the body, pressing low, typing close in) comes forward till no part
   of it is inside the torso. Tested against the torso's measured sections, upright in its own frame (it leans forward with the spine) */
function clearOfTorso(g, A, P, any = false, dir = new V3(0, 0, 1)) {
  if (!any && A.g * A.g * 22 < 30) return 0; // only a big belly reaches the hands
  const HD = A.hd, th = Math.atan2(P.spine.z, P.spine.y), c = Math.cos(th), sn = Math.sin(th), q = g.F.q;
  const ax = g.F.x ? g.F : { x: new V3(1, 0, 0).applyQuaternion(q), y: new V3(0, 1, 0).applyQuaternion(q), z: new V3(0, 0, 1).applyQuaternion(q) };
  const pts = []; for (const x of [-0.5, 0.5]) for (const y of [0, 0.5, 1]) for (const z of [-0.45, 0, 0.45]) pts.push([new V3(x * HD.palmT, y * HD.palmLen, z * HD.palmW), HD.palmT / 2]);
  fingerPts(HD, g.hp).forEach((d, i) => d.forEach((p, j) => { if (j) pts.push([p, (i < 4 ? HD.fingers[i].r : HD.thumb.r)[Math.min(j - 1, 1)]]); }));
  const inside = (W) => pts.some(([p, r]) => { const v = W.clone().add(inHand(ax, p)).sub(P.pelvis), y = v.y * c + v.z * sn, z = -v.y * sn + v.z * c, hw = torsoHalfAt(A, P, P.pelvis.y + y, P.pelvis.z + z + (z > 0 ? -r : r)); return hw > 0 && Math.abs(v.x) < hw + r; });
  const W = g.W.clone(); let n = 0; while (n < 40 && inside(W)) { W.addScaledVector(dir, 0.006); n++; }
  if (n && n < 40) g.W = W;
  return n < 40 ? n * 0.006 : 0;
}
/* how deep an arm's elbow, and the arm either side of it, goes into the torso (m), 0 clear of it */
function armIn(rc, A, P) {
  const th = Math.atan2(P.spine.z, P.spine.y), c = Math.cos(th), sn = Math.sin(th), r = 0.026 * A.H / 1.7; let n = 0;
  for (const p of [rc.sh.clone().lerp(rc.el, 0.7), rc.sh.clone().lerp(rc.el, 0.85), rc.el, rc.el.clone().lerp(rc.wr, 0.2), rc.el.clone().lerp(rc.wr, 0.4), rc.el.clone().lerp(rc.wr, 0.6)]) {
    const v = p.clone().sub(P.pelvis), y = v.y * c + v.z * sn, z = -v.y * sn + v.z * c, hw = torsoHalfAt(A, P, P.pelvis.y + y, P.pelvis.z + z); if (hw > 0) n = Math.max(n, hw + r - Math.abs(v.x)); }
  return n;
}
/* the arm to a hand at W, its elbow kept outside the body: where the elbow asked for would lie in the torso (something worked close in), the arm swings out to the side about the line from shoulder to wrist, only as far as it must */
function armClear(sh, W, A, pole, P, s, F) {
  const hy = F ? (F.y ? F.y.clone() : new V3(0, 1, 0).applyQuaternion(F.q)) : null, bend = (q) => (hy ? Math.max(0, new V3().subVectors(q.wr, q.el).angleTo(hy) * 57.3 - 60) : 0); // degrees the wrist is bent past what is easy
  const r0 = armIK(sh, W, A, pole), n0 = armIn(r0, A, P), held = S.place === 'hand' || carried(), b0 = held ? bend(r0) : 0; if (n0 < 0.012 && b0 < 12) return r0;
  const ax = new V3().subVectors(r0.wr, sh); if (ax.length() < 1e-4) return r0; ax.normalize();
  const m = sh.clone().addScaledVector(ax, new V3().subVectors(r0.el, sh).dot(ax)), e = new V3().subVectors(r0.el, m); if (e.length() < 0.02) return r0;
  let best = r0, bs = Math.max(0, n0 - 0.006) * 10 + bend(r0) * 0.006; for (let a = 6; a <= 150; a += 6) for (const sg of [-1, 1]) { const el = m.clone().add(e.clone().applyAxisAngle(ax, deg(a * sg))), q = { sh: r0.sh, el, wr: r0.wr }, n = armIn(q, A, P), up = Math.max(0, el.y - sh.y + 0.1), c = Math.max(0, n - 0.006) * 10 + bend(q) * 0.006 + a * 0.0012 + up * 3 + Math.max(0, -(el.x - sh.x) * s) * 2; if (c < bs) { bs = c; best = q; } }
  return best;
}
/* how sharply the working arm is folded: the angle at the elbow (degrees) with the hand at a control, standing; 180 when it does not apply */
function foldAngle() {
  const A = S.A, plan = S.plan; if (!plan || !['press', 'pull', 'grip', 'bar'].includes(plan.kind) || (A.seated && (A.chair === 'product' || A.chair === 'wheel' || !['table', 'desk'].includes(S.place))) || S.squatD || S.kneel || S.handShort || carried() || ['hand', 'head', 'back'].includes(S.place) || isFurniture() || lyingFlat() || plan.paint || holder.userData.inst || ladderOn()) return 180;
  const P = basePose(A, PP(), S.E ? S.E.flex : 0, 1), g = handGoal(plan, -1, P, P.shR); if (!g) return 180; const d = Math.min(g.W.distanceTo(P.shR), A.upperArm + A.forearm);
  return Math.acos(clamp((A.upperArm ** 2 + A.forearm ** 2 - d * d) / (2 * A.upperArm * A.forearm), -1, 1)) * 57.296;
}
/* the least that elbow may be folded: more open when the hand works up at the shoulder, where a folded arm would lift the whole elbow out sideways */
function foldMin() { const A = S.A; if (!A || !S.plan) return 78; const P = basePose(A, PP(), S.E ? S.E.flex : 0, 1), g = handGoal(S.plan, -1, P, P.shR); return g && g.W.y > P.shR.y - 0.03 ? 108 : 78; }
/* no more of a bow than the hands need: with every hand at its goal, the back comes up as far as the arms, nearly straight, still get there (judged by where the hands really go, not by the control's middle) */
function leanLess(E) {
  const A = S.A, plan = S.plan; if (!E || !(E.flex > 3) || !A || !plan || S.mode !== 'use' || carried() || S.squatD || S.kneel || S.handShort || S.place === 'hand' || A.chair === 'product' || lyingFlat() || !['press', 'pull', 'grip', 'bar', 'type', 'flat'].includes(plan.kind)) return;
  const f0 = E.flex, lim = (A.upperArm + A.forearm) * 0.955;
  for (let f = 0; f < f0 - 1; f += 2) { const P = basePose(A, PP(), f, 1); let n = 0, ok = true; for (const s of [-1, 1]) { const sh = s < 0 ? P.shR : P.shL, g = handGoal(plan, s, P, sh); if (!g) continue; n++; if (g.W.distanceTo(sh) > lim) ok = false; }
    if (!n || !ok) continue;
    E.flex = f; const c = E.checks.find((x) => x.k === L('손 닿기', 'Reach')); if (c && (c.level === 'warn' || c.level === 'bad') && /°/.test(c.v)) { const old = c.v === E.summary, [t, lv] = reachText({ ok: true, f, r: 0.9, comfy: true }, A, PP().seated || PP().kind === 'elder'); c.v = t; c.level = lv; E.verdict = E.checks.reduce((v, x) => (RANK[x.level] > RANK[v] ? x.level : v), 'good'); if (old) E.summary = (E.checks.find((x) => x.level === E.verdict) || E.checks[0]).v; }
    return; }
}
/* how much nearer someone standing could still step (m) before the toes, knees, belly or chest meet the product, or the wall it hangs on */
function standRoom() {
  const A = S.A, k = A.H / 1.7, ms = [], rc = new THREE.Raycaster(), d = new V3(0, 0, -1), o = human.position; let room = 1;
  for (const g of [product, surface]) if (g && g.visible) g.traverse((m) => { if (m.isMesh && m.visible) ms.push(m); });
  if (S.place === 'wall') room = o.z - wallFace() - (0.2 * k + 0.05);
  for (const [y, need] of [[0.005, 0.2 * k + 0.02], [0.05, 0.2 * k + 0.02], [0.28 * A.H, 0.1 * k + 0.05], [0.5 * A.H, 0.13 * k + 0.05], [0.62 * A.H, 0.13 * k + 0.05], [0.74 * A.H, 0.13 * k + 0.05], [0.93 * A.H, 0.13 * k + 0.1]]) for (const x of [-0.13, 0, 0.13]) { rc.set(new V3(o.x + x * k, o.y + y, o.z), d); rc.far = need + 0.35; const h = rc.intersectObjects(ms, false)[0]; if (h) room = Math.min(room, h.distance - need); }
  return room;
}
/* does either hand really go out to the product in the pose to come (as poseNow decides it)? */
function handGoes() {
  const A = S.A, P = basePose(A, PP(), S.E.flex, 1), lim = (A.upperArm + A.forearm) * 0.997;
  for (const s of [-1, 1]) { const sh = s < 0 ? P.shR : P.shL, g = handGoal(S.plan, s, P, sh); if (g && !(S.handShort && g.W.distanceTo(sh) > lim)) return true; }
  return A.chair === 'wheel' && S.plan.kind !== 'look' && (S.handShort || !!(S.E.targetLocal && S.E.checks.some((x) => x.level === 'bad' && x.k === L('손 닿기', 'Reach')))); // from a wheelchair the arm goes out as far as it can
}
/* how far a heavy person must stand back so both hands reach their fixed goals (a control, the keys, a handle) clear of the belly */
function torsoNeed() {
  const A = S.A, plan = S.plan; if (!plan || S.mode !== 'use' || S.place === 'hand' || carried() || A.g * A.g * 22 < 30) return 0;
  const P = basePose(A, PP(), S.E ? S.E.flex : 0, 1); let need = 0;
  for (const s of [-1, 1]) { const g = handGoal(plan, s, P, s < 0 ? P.shR : P.shL); if (g) need = Math.max(need, clearOfTorso({ ...g, W: g.W.clone() }, A, P)); }
  return need;
}
/* how far a hand or forearm at its goal goes into the head (m), 0 when it passes clear: only for what is worked with the hands on or near a product, never for what is brought to the face */
function faceNeed(strict = false) { // strict: a hand that no longer reaches counts as not clear
  const A = S.A, plan = S.plan; if (!plan || !['press', 'pull', 'grip', 'bar'].includes(plan.kind) || carried() || S.place === 'hand' || S.place === 'head' || isFurniture() || lyingFlat() || plan.paint || holder.userData.inst) return 0;
  const P = basePose(A, PP(), S.E ? S.E.flex : 0, 1), c = P.headCenter.clone().add(new V3(0, -0.03, 0.06)) /* bowed to look at the hand */, r = 0.5 * (A.headD || A.headH * 0.95) + 0.05; let need = 0, got = 0;
  for (const s of [-1, 1]) { const sh = s < 0 ? P.shR : P.shL, g = handGoal(plan, s, P, sh); if (!g || g.W.distanceTo(sh) > (A.upperArm + A.forearm) * 1.02) continue; got++; const rc = armClear(sh, g.W, A, g.pole, P, s, g.F), tip = g.W.clone().addScaledVector(g.F.y, A.hd.palmLen);
    for (const [a, b] of [[rc.el, rc.wr], [rc.wr, tip]]) for (let i = 0; i <= 8; i++) need = Math.max(need, r - a.clone().lerp(b, i / 8).distanceTo(c));
    const th = Math.atan2(P.spine.z, P.spine.y), ct = Math.cos(th), st = Math.sin(th); for (let i = 3; i <= 8; i++) { const v = rc.el.clone().lerp(rc.wr, i / 8).sub(P.pelvis), y = v.y * ct + v.z * st, z = -v.y * st + v.z * ct, hw = torsoHalfAt(A, P, P.pelvis.y + y, P.pelvis.z + z); if (z > 0 && hw > 0) need = Math.max(need, hw - Math.abs(v.x)); } } // nor the forearm sunk into the belly of someone bowing over it
  return strict && !got ? 1 : need > 0.004 ? need : 0;
}
/* the person's own seat: a wheelchair, or the chair, stool or sofa that goes with the table (front edge at A.seatEdge) */
function buildChair(A) {
  disposeGroup(chair);
  if (!A.seated || (dinTable() && (S.dinLvl || 0) > 1)) return; // a dining table's support pressed twice: the chair goes too
  if (A.chair === 'product') { // the empty wheelchair waits beside the chair, angled for the transfer
    if (!A.parked) return;
    const P = dims(), g = new THREE.Group();
    g.position.set(P.W / 2 + 0.42, 0, 0.1); g.rotation.y = deg(-28);
    chair.add(g);
    wheelchairGeo(g, A, 0.48);
    return;
  }
  if (A.chair === 'prop') {
    const g = new THREE.Group();
    g.position.z = A.seatEdge;
    chair.add(g);
    seatGeo(g, A.prop, A.propW, A.propD, A.seatTop, mats.seat, A.ringY, mats.seatFrame);
    return;
  }
  wheelchairGeo(chair, A, A.seatTop);
}
function wheelchairGeo(grp, A, sy) {
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; m.userData.own = true;
    grp.add(m);
    return m;
  };
  const seatW = Math.max(0.42, A.hipW + 0.07), wx = seatW / 2 + 0.05;
  const SL = A.slump, footY = Math.max(0.06, sy + 0.055 * A.H - (SL ? SL.sink : 0) + 0.012 - A.shank - A.ankleY - 0.01);
  const fz = A.thigh + 0.07 + wheelSlide(A), bk = SL ? SL.back : 7; // slumped: the feet further out with the slid pelvis, the back set reclined
  add(new BoxG(seatW, 0.03, 0.44), mats.seat, 0, sy - 0.015, 0.08);
  add(new BoxG(seatW, 0.4, 0.025), mats.seat, 0, sy + 0.04 + 0.2 * Math.cos(deg(bk)), -0.16 + 0.2 * (Math.sin(deg(7)) - Math.sin(deg(bk))), deg(-bk)); // hinged at its foot
  add(new BoxG(seatW - 0.06, 0.012, 0.15), mats.seatFrame, 0, footY, fz);
  for (const s of [-1, 1]) {
    add(new THREE.TorusGeometry(0.29, 0.018, 12, 48), mats.seat, s * wx, 0.305, -0.06, 0, Math.PI / 2, 0);
    add(new THREE.TorusGeometry(0.265, 0.006, 8, 48), mats.seatFrame, s * (wx + 0.028), 0.305, -0.06, 0, Math.PI / 2, 0);
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 18), mats.seatFrame, s * wx, 0.305, -0.06, 0, 0, Math.PI / 2);
    { const N = 18, p = [], n = [], ix = [], q = new V3(), sr = 0.0014; // the spokes: laced from the hub's two flanges to the rim, one mesh a wheel
      for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, b = a + (i % 2 ? 0.32 : -0.32), fl = (i % 4 < 2 ? 1 : -1) * 0.012, A0 = new V3(fl, Math.cos(b) * 0.03, Math.sin(b) * 0.03), A1 = new V3(0, Math.cos(a) * 0.276, Math.sin(a) * 0.276), d = A1.clone().sub(A0).normalize(), e1 = new V3(1, 0, 0).addScaledVector(d, -d.x).normalize(), e2 = d.clone().cross(e1), k0 = p.length / 3;
        for (const P0 of [A0, A1]) for (let k = 0; k < 5; k++) { const t = (k / 5) * Math.PI * 2; q.copy(e1).multiplyScalar(Math.cos(t)).addScaledVector(e2, Math.sin(t)); n.push(q.x, q.y, q.z); p.push(P0.x + q.x * sr, P0.y + q.y * sr, P0.z + q.z * sr); }
        for (let k = 0; k < 5; k++) { const k1 = (k + 1) % 5; ix.push(k0 + k, k0 + k1, k0 + 5 + k, k0 + k1, k0 + 5 + k1, k0 + 5 + k); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); add(g, mats.seatFrame, s * wx, 0.305, -0.06); }
    tube(grp, new V3(s * (seatW / 2), sy - 0.03, -0.06), new V3(s * (seatW / 2), 0.29, -0.06)); add(new THREE.CylinderGeometry(0.009, 0.009, 0.075, 14), mats.seatFrame, s * (wx - 0.03), 0.305, -0.06, 0, 0, Math.PI / 2); // the axle plate down from the seat frame, the axle through it
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; add(new THREE.CylinderGeometry(0.004, 0.004, 0.034, 8), mats.seatFrame, s * (wx + 0.012), 0.305 + Math.cos(a) * 0.268, -0.06 + Math.sin(a) * 0.268, 0, 0, Math.PI / 2); } // the push rim's standoffs
    add(new THREE.CylinderGeometry(0.065, 0.065, 0.028, 20), mats.seat, s * (seatW / 2 - 0.02), 0.065, fz + 0.06, 0, 0, Math.PI / 2);
    const x = s * (seatW / 2);
    tube(grp, new V3(x, sy - 0.03, -0.17), new V3(x, sy - 0.03, 0.3));
    const bt = new V3(x, sy + 0.46, -0.21 - 0.49 * (Math.tan(deg(bk)) - Math.tan(deg(7)))); // the back cane leans with the back
    tube(grp, new V3(x, sy - 0.03, -0.17), bt);
    tube(grp, bt, bt.clone().setZ(bt.z - 0.12));
    tube(grp, new V3(x, sy - 0.03, 0.3), new V3(s * (seatW / 2 - 0.03), footY, fz));
    tube(grp, new V3(s * (seatW / 2 - 0.02), sy - 0.03, 0.26), new V3(s * (seatW / 2 - 0.02), 0.1, fz + 0.06));
    // armrest: a padded bar 22 cm over the seat on two posts, short at the front so it slides under a desk
    tube(grp, new V3(x + s * 0.012, sy - 0.03, -0.12), new V3(x + s * 0.012, sy + 0.21, -0.12));
    tube(grp, new V3(x + s * 0.012, sy - 0.03, 0.1), new V3(x + s * 0.012, sy + 0.21, 0.1));
    add(new BoxG(0.055, 0.03, 0.3), mats.seat, x + s * 0.012, sy + 0.225, -0.01);
  }
}
