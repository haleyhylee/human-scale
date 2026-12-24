// Shared pieces for the stylized animal heads: lofted forms, set-in eyes with lid shells, beveled ears, tapered tubes,
// the final Box3 fit, and disposal. Local space: +Z forward (the face), +Y up, +X the animal's left.
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* matte fur / ceramic look: soft roughness, no metal; eyes get a wetter finish */
export function furMat(color, extra = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...extra }); }
export function wetMat(color, extra = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.22, metalness: 0, ...extra }); }

/* an ellipsoid built from a unit sphere, so its UVs keep the sphere's layout (u = 0.25 is straight ahead, v = 0.5 the equator) */
export function ellipsoid(rx, ry, rz, mat, seg = 64) { const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)); g.scale(rx, ry, rz); return new THREE.Mesh(g, mat); }

/* where a direction on the unit sphere lands on a canvas wrapped round SphereGeometry (three's own UV layout, flipY on) */
export function dirToCanvas(d, W, H) { const n = d.clone().normalize(), theta = Math.acos(clamp(n.y, -1, 1)); let phi = Math.atan2(n.z, -n.x); if (phi < 0) phi += Math.PI * 2; return { x: (phi / (Math.PI * 2)) * W, y: (theta / Math.PI) * H }; }

/* a point on an ellipsoid surface from yaw (around Y, 0 = straight ahead, + toward +X) and pitch (up), and its outward normal */
export function onEllipsoid(rx, ry, rz, yaw, pitch, center = V()) {
  const d = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  const p = V(d.x * rx, d.y * ry, d.z * rz).add(center), n = V(d.x / rx, d.y / ry, d.z / rz).normalize();
  return { p, n, d };
}

/* a loft along Z: rounded-rectangle (superellipse) sections whose half width, half height, centre height and squareness follow
   functions of t in [0,1]; the front end closes in a rounded nose (sections shrink on a quarter circle), the back end with a flat cap */
export function loft({ z0, z1, w, h, y = () => 0, ex = () => 2.4, rows = 48, cols = 40, round = 0.18 }) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows, z = z0 + (z1 - z0) * t, k = t > 1 - round ? Math.sqrt(Math.max(0, 1 - ((t - (1 - round)) / round) ** 2)) : 1;
    const hw = Math.max(1e-4, w(t) * k), hh = Math.max(1e-4, h(t) * k), cy = y(t), e = ex(t);
    for (let j = 0; j <= cols; j++) {
      const a = (j / cols) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const px = hw * Math.sign(c) * Math.abs(c) ** (2 / e), py = hh * Math.sign(s) * Math.abs(s) ** (2 / e);
      pos.push(px, cy + py, z); uv.push(j / cols, t);
    }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + cols + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const back = pos.length / 3; pos.push(0, y(0), z0); uv.push(0.5, 0); for (let j = 0; j < cols; j++) idx.push(back, j + 1, j); // back cap (hidden inside the skull)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* a tube along a curve whose radius follows r(t), its far end rounded off */
export function taperedTube(curve, r, segs = 64, radial = 16) {
  const frames = curve.computeFrenetFrames(segs, false), pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) { const t = i / segs, P = curve.getPointAt(t), N = frames.normals[i], B = frames.binormals[i], rr = r(t);
    for (let j = 0; j <= radial; j++) { const a = (j / radial) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(P.x + rr * (c * N.x + s * B.x), P.y + rr * (c * N.y + s * B.y), P.z + rr * (c * N.z + s * B.z)); uv.push(t, j / radial); } }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* a thin hair or line: a CatmullRom curve through the points, a constant-radius tube */
export function strand(points, radius, mat, segs = 24) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segs, radius, 6, false), mat); }

/* ---- ears ----
   A rounded triangle (tip radius tipR) extruded with a bevel, so the rim is a solid rounded edge (nothing paper-thin to tear),
   then cupped: the sides bend forward of the middle. The inner ear is a smaller copy laid on the front face with the same bend,
   lifted a fixed gap off it (and drawn with polygon offset) so the two never fight. Built standing on its base at the origin, front face +Z. */
function earShape(halfBase, height, tipR, inset = 0) {
  const hb = halfBase - inset, h = height - inset * 1.6, y0 = inset * 0.9, s = new THREE.Shape();
  const tipY = y0 + h, ang = Math.atan2(h, hb), tr = Math.min(tipR, hb * 0.8), dx = tr * Math.cos(ang), dy = tr * Math.sin(ang);
  s.moveTo(-hb, y0); s.lineTo(hb, y0);
  s.quadraticCurveTo(hb * 0.62, y0 + h * 0.45, dx, tipY - dy * 1.4); // the outer edge bows out a little, as fur does
  s.quadraticCurveTo(0, tipY + tr * 0.15, -dx, tipY - dy * 1.4); // the rounded tip
  s.quadraticCurveTo(-hb * 0.62, y0 + h * 0.45, -hb, y0);
  return s;
}
function bendEar(g, halfBase, height, cup, zLift = 0) {
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = clamp(y / height, 0, 1);
    p.setZ(i, p.getZ(i) + zLift + cup * (x / halfBase) ** 2 * (1 - 0.6 * u) - cup * 0.15 * u * u); }
  g.computeVertexNormals();
}
export function buildEar({ halfBase, height, tipR, thick, cup, outerMat, innerMat, innerInset }) {
  const outer = new THREE.ExtrudeGeometry(earShape(halfBase, height, tipR), { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.45, bevelSize: thick * 0.55, bevelSegments: 4, curveSegments: 24 });
  outer.translate(0, 0, -thick / 2); bendEar(outer, halfBase, height, cup);
  const front = thick / 2 + thick * 0.45; // where the beveled front face sits
  const inner = new THREE.ShapeGeometry(earShape(halfBase, height, tipR * 0.7, innerInset), 24);
  bendEar(inner, halfBase, height, cup, front + thick * 0.12);
  const earOuter = new THREE.Mesh(outer, outerMat), earInner = new THREE.Mesh(inner, innerMat);
  earOuter.name = 'earOuter'; earInner.name = 'earInner'; return { earOuter, earInner };
}

/* ---- eyes ----
   Everything is built in the eye's own frame: g = gaze, r = toward the outer corner, u = up. A point at azimuth a (toward the outer
   corner) and elevation e on a sphere of radius R round the eye centre: R (cos e (cos a g + sin a r) + sin e u).
   - socket: a dark, flattened cup sunk into the face round the eyeball, so the eye reads as recessed
   - eyeball: a sclera sphere, sitting deep enough that only a low dome is in front of the skin
   - iris and pupil: shells a hair outside the sclera (polygon offset too, so no z-fighting), the pupil round or an upright slit
   - lids: shells a clear 4% outside the eyeball that cover everything but the almond opening, so no eyeball ever shows outside it;
     the upper lid hangs lower by lidCoverage (a hooded lid); a dark tube traces each lid edge */
function eyeFrame(gaze, outward) { const g = gaze.clone().normalize(), u0 = V(0, 1, 0), r = outward.clone().addScaledVector(g, -outward.dot(g)).normalize(), u = V().crossVectors(r, g).normalize(); if (u.dot(u0) < 0) u.negate(); return { g, r, u }; }
function spherePt(F, R, a, e) { return F.g.clone().multiplyScalar(Math.cos(e) * Math.cos(a)).addScaledVector(F.r, Math.cos(e) * Math.sin(a)).addScaledVector(F.u, Math.sin(e)).multiplyScalar(R); }
function patch(F, R, aRange, eFn, na, ne) { // a grid on the sphere: azimuth over aRange, elevation from eFn(a) -> [lo, hi]
  const pos = [], idx = [];
  for (let i = 0; i <= na; i++) { const a = aRange[0] + (aRange[1] - aRange[0]) * (i / na), [lo, hi] = eFn(a); for (let j = 0; j <= ne; j++) { const p = spherePt(F, R, a, lo + (hi - lo) * (j / ne)); pos.push(p.x, p.y, p.z); } }
  for (let i = 0; i < na; i++) for (let j = 0; j < ne; j++) { const k = i * (ne + 1) + j; idx.push(k, k + ne + 1, k + 1, k + 1, k + ne + 1, k + ne + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function diskOnSphere(F, R, aw, ah, n = 48) { // an ellipse of half angles aw (across) and ah (up) laid on the sphere round the gaze
  const pos = [0, 0, 0], idx = []; const c = spherePt(F, R, 0, 0); pos[0] = c.x; pos[1] = c.y; pos[2] = c.z;
  for (let ring = 1; ring <= 6; ring++) for (let j = 0; j < n; j++) { const t = (j / n) * Math.PI * 2, f = ring / 6, p = spherePt(F, R, aw * f * Math.cos(t), ah * f * Math.sin(t)); pos.push(p.x, p.y, p.z); }
  for (let j = 0; j < n; j++) idx.push(0, 1 + j, 1 + ((j + 1) % n));
  for (let ring = 1; ring < 6; ring++) for (let j = 0; j < n; j++) { const a = 1 + (ring - 1) * n + j, b = 1 + (ring - 1) * n + ((j + 1) % n), c2 = a + n, d = b + n; idx.push(a, c2, b, b, c2, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* build one eye. surf: point on the skin where the eye sits; normal: the skin normal there; gaze: where it looks; side: +1 / -1 */
export function buildEye({ surf, normal, gaze, side, R, recess, lidCoverage, almond, tilt, iris, pupil, lidMat, rimMat, socketMat, scleraColor, irisColor, irisRing }) {
  const F = eyeFrame(gaze, V(side, 0, 0)), depth = R * (0.45 + 0.4 * recess), C = surf.clone().addScaledVector(F.g, -depth);
  const parts = { socket: new THREE.Group(), ball: new THREE.Group(), lids: new THREE.Group() };
  // socket: a dark flattened sphere round the eyeball, its front just under the skin
  const sock = new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 40, 28), socketMat); sock.scale.set(1, 1, 0.62); // flattened along its local Z, which is turned onto the gaze
  sock.position.copy(C).addScaledVector(F.g, R * 0.1); sock.quaternion.setFromUnitVectors(V(0, 0, 1), F.g); parts.socket.add(sock);
  // eyeball
  const sclera = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), wetMat(scleraColor)); sclera.position.copy(C); parts.ball.add(sclera);
  const off = (n) => ({ polygonOffset: true, polygonOffsetFactor: -n, polygonOffsetUnits: -n });
  const ringM = new THREE.Mesh(diskOnSphere(F, R * 1.002, iris, iris), wetMat(irisRing ?? irisColor, off(1))); ringM.position.copy(C); parts.ball.add(ringM); // the iris, its darker outer ring
  const irisM = new THREE.Mesh(diskOnSphere(F, R * 1.004, iris * 0.82, iris * 0.82), wetMat(irisColor, off(2))); irisM.position.copy(C); parts.ball.add(irisM);
  const pupM = new THREE.Mesh(diskOnSphere(F, R * 1.006, pupil[0], pupil[1]), wetMat(0x050505, { roughness: 0.15, ...off(3) })); pupM.position.copy(C); parts.ball.add(pupM);
  // lids: the almond opening; outside |a| < aw the two lid edges meet at the corners' line, so the eye is closed beyond them
  const aw = almond[0], hu = almond[1] * (1 - lidCoverage), hl = almond[2], tt = Math.tan(tilt);
  const upperEdge = (a) => { const q = clamp(Math.abs(a) / aw, 0, 1); return a * tt * 0.6 + hu * (1 - q * q) * (1 - 0.25 * Math.sign(a) * (a / aw)); };
  const lowerEdge = (a) => { const q = clamp(Math.abs(a) / aw, 0, 1); return a * tt * 0.6 - hl * (1 - q * q); };
  const RL = R * 1.04, span = [-1.45, 1.45];
  const upper = new THREE.Mesh(patch(F, RL, span, (a) => [upperEdge(a), 1.35], 64, 24), lidMat); upper.position.copy(C);
  const lower = new THREE.Mesh(patch(F, RL, span, (a) => [-1.35, lowerEdge(a)], 64, 24), lidMat); lower.position.copy(C);
  upper.name = 'upperLid'; lower.name = 'lowerLid'; parts.lids.add(upper, lower);
  // lid rims: dark tubes along the two edges, just proud of the lid shell, giving the lid a rounded thickness
  const edgePts = (fn) => { const pts = []; for (let i = 0; i <= 40; i++) { const a = -aw + (2 * aw * i) / 40; pts.push(spherePt(F, RL * 1.004, a, fn(a)).add(C)); } return pts; };
  parts.lids.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edgePts(upperEdge)), 60, R * 0.07, 8, false), rimMat));
  parts.lids.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edgePts(lowerEdge)), 60, R * 0.05, 8, false), rimMat));
  return parts;
}

/* fit the head to exact target dimensions: the Box3 of `fitTarget` (the head without the tail) is scaled to width x height x depth
   and the root is moved so the head stands centred on the origin with its lowest point at y = 0.
   mode 'exact' scales each axis to its own target (what was asked); 'uniform' keeps the proportions and fits inside the box. */
export function fitToBox(root, fitTarget, { width, height, depth }, mode = 'exact') {
  root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(fitTarget), size = box.getSize(V());
  let sx = width / size.x, sy = height / size.y, sz = depth / size.z; if (mode === 'uniform') sx = sy = sz = Math.min(sx, sy, sz);
  root.scale.set(sx, sy, sz); root.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(fitTarget), c = b2.getCenter(V()); root.position.x -= c.x; root.position.z -= c.z; root.position.y -= b2.min.y;
  return root;
}

export function disposer(root) { return () => { root.traverse((o) => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) { for (const k of ['map', 'roughnessMap', 'normalMap', 'alphaMap']) if (m[k]) m[k].dispose(); m.dispose(); } }); root.removeFromParent(); }; }

export { smooth, clamp };
