/* hinges: what joins a door or a lid to its body. A door turns about its hinge's own axis, so its group stands on that axis and
   its parts go in an inner group set back to where they were drawn (hung) */
const hingeM = () => new THREE.MeshStandardMaterial({ color: 0xb9bdc1, roughness: 0.34, metalness: 0.7 });
function hung(g, x, y, z) { const q = new THREE.Group(); q.position.set(x, y, z); g.add(q); return q; } // the inner group, offset from the axis
/* a butt hinge's barrel along 'x' or 'y' through P: n knuckles in turn on the body (own) and the door (ld, its group at Q), a pin through them with a head at each end */
function knuckles(own, ld, Q, P, ax, len, r, m, n = 5) {
  const put = (g, s) => { if (ax === 'x') g.rotateZ(Math.PI / 2).translate(s, 0, 0); else g.translate(0, s, 0); return g; }, k = len / n;
  for (let i = 0; i < n; i++) { const g = put(new THREE.CylinderGeometry(r, r, k - Math.min(0.0008, k * 0.08), 18), -len / 2 + k * (i + 0.5)).translate(P.x, P.y, P.z); if (i % 2) ld(g.translate(-Q.x, -Q.y, -Q.z), m); else own(g, m); }
  own(put(new THREE.CylinderGeometry(r * 0.5, r * 0.5, len + r * 0.5, 12), 0).translate(P.x, P.y, P.z), m);
}
/* hinges along the back of a lid that lifts: at each x a barrel on the axis (y, z), a leaf down the body's back (its face at zb) and one up the lid's back (zl).
   in: how far the leaves reach into the wall, for a curved one */
function backHinges(own, ld, Q, o) {
  const m = o.m || hingeM(), th = o.th ?? 0.0025, dp = o.in ?? 0.001, r = o.r;
  for (const x of o.xs) { knuckles(own, ld, Q, new V3(x, o.y, o.z), 'x', o.len, r, m, o.n || 5);
    const lf = (h, up, zf) => { const d = th + dp; return new RoundedBoxGeometry(o.len, h, d, 1, Math.min(0.0008, d / 4)).translate(x, o.y + up * (h / 2 + r * 0.35), zf - th + d / 2); };
    own(lf(o.hb, -1, o.zb), m); ld(lf(o.hl, 1, o.zl).translate(-Q.x, -Q.y, -Q.z), m);
    if (o.screws) for (const k of [-1, 1]) { const s = (y, zf) => new THREE.CylinderGeometry(r * 0.45, r * 0.45, 0.001, 14).rotateX(Math.PI / 2).translate(x + k * o.len * 0.3, y, zf - th - 0.0003); own(s(o.y - o.hb * 0.62 - r * 0.35, o.zb), m); ld(s(o.y + o.hl * 0.6 + r * 0.35, o.zl).translate(-Q.x, -Q.y, -Q.z), m); } }
}
/* the arm of a door that drops open: a flat steel arc about its foot hinge, from the door's inner side back into the body; its tail is still in the slot with the door down */
function dropArm(ld, x, r, w, t, m) {
  const s = new THREE.Shape(), a0 = deg(88), a1 = deg(181); s.absarc(0, 0, r + w / 2, a0, a1, false); s.absarc(0, 0, r - w / 2, a1, a0, true); s.closePath();
  ld(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 20 }).rotateY(-Math.PI / 2).translate(x + t / 2, 0, 0), m); // drawn in (z, y)
  ld(new RoundedBoxGeometry(t * 4, w * 2.2, 0.003, 1, 0.0008).translate(x, r, 0.0012), m); // its foot, screwed to the door
}
/* concealed cup hinges on an overlay door (wardrobes, cabinets): a plate and arm on the inside of the side panel, a cup let into the door's back, and a link between
   them that follows the door. s: +1 hinged at the left (the door runs to +x), -1 at the right; hx the axis, t the side panel, th the door. Returns set(angle) */
function cupHinges(group, door, hx, s, t, th, zc, ys, m = hingeM(), face = t) {
  const own = meshIn(group), ld = meshIn(door), links = [], A = new V3(), B = new V3(), d = new V3(), X = new V3(1, 0, 0), q = new THREE.Quaternion();
  for (const y of ys) { const xi = hx + s * face;
    own(new RoundedBoxGeometry(0.003, 0.05, 0.034, 1, 0.0008).translate(xi + s * 0.0015, y, zc - 0.05), m); // the plate on the panel
    own(new RoundedBoxGeometry(0.011, 0.014, 0.066, 2, 0.002).translate(xi + s * 0.0085, y, zc - 0.04), m); // the arm on it
    ld(new THREE.CylinderGeometry(0.0175, 0.0175, 0.0012, 32).rotateX(Math.PI / 2).translate(s * 0.0225, y, -th - 0.0004), m); // the cup's rim on the door's back
    ld(new RoundedBoxGeometry(0.018, 0.052, 0.0014, 1, 0.0005).translate(s * 0.032, y, -th - 0.0005), m); // its flange, two screws
    for (const k of [-1, 1]) ld(new THREE.CylinderGeometry(0.0032, 0.0032, 0.001, 12).rotateX(Math.PI / 2).translate(s * 0.032, y + k * 0.0215, -th - 0.0014), m);
    for (const k of [-1, 1]) { const g = new THREE.Group(); group.add(g); meshIn(g)(new RoundedBoxGeometry(1, 0.0036, 0.0028, 1, 0.0008), m); links.push({ g, y: y + k * 0.0034 }); } }
  const set = (a) => { for (const L of links) { A.set(hx + s * (face + 0.0085), L.y, zc - 0.012); B.set(s * 0.0225, 0, -th + 0.004).applyAxisAngle(UP, a); B.x += hx; B.y = L.y; d.subVectors(B, A); L.g.position.copy(A).addScaledVector(d, 0.5); L.g.quaternion.copy(q.setFromUnitVectors(X, d.clone().normalize())); L.g.scale.x = d.length(); } };
  set(door.rotation.y); return set;
}
