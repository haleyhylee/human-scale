/* storage additions: moving boxes (cardboard with hand holes; folding plastic crate with interlocking lid flaps) and the ISO shipping container */
function moveboxGeo(group, W, D, H) {
  const own = meshIn(group), plastic = S.style === 'plastic';
  if (!plastic) { // a double-wall cardboard moving box: hand holes in its ends, taped shut, printed this-way-up arrows
    const kr = S.color ? Object.assign(mats.kraft.clone(), { color: new THREE.Color(S.color) }) : mats.kraft, ink = new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 0.9 }), hole = new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 1 });
    own(new RoundedBoxGeometry(W, H, D, 2, 0.003).translate(0, H / 2, -D / 2), kr);
    own(new THREE.BoxGeometry(W - 0.004, 0.0008, 0.002).translate(0, H + 0.0002, -D / 2), mats.seam); // where the top flaps meet
    const tw = 0.048; own(new THREE.BoxGeometry(tw, 0.0006, D + 0.0012).translate(0, H + 0.0006, -D / 2), mats.tape);
    for (const z of [0.0006, -D - 0.0006]) own(new THREE.BoxGeometry(tw, 0.07, 0.0006).translate(0, H - 0.035, z), mats.tape);
    for (const s of [-1, 1]) { const hs = new THREE.Shape(), hw = 0.05, hh = 0.016; hs.absarc(-hw, 0, hh, Math.PI / 2, Math.PI * 1.5, false); hs.absarc(hw, 0, hh, -Math.PI / 2, Math.PI / 2, false);
      own(new THREE.ShapeGeometry(hs, 10).rotateY(s * Math.PI / 2).translate(s * (W / 2 + 0.0008), H - 0.07, -D / 2), hole); // the hand holes, near the top of each end
      for (const k of [-1, 1]) { const ar = new THREE.Shape(); ar.moveTo(0, 0.03); ar.lineTo(0.016, 0.008); ar.lineTo(0.006, 0.008); ar.lineTo(0.006, -0.02); ar.lineTo(-0.006, -0.02); ar.lineTo(-0.006, 0.008); ar.lineTo(-0.016, 0.008); ar.closePath();
        own(new THREE.ShapeGeometry(ar).rotateY(s * Math.PI / 2).translate(s * (W / 2 + 0.0008), H * 0.42, -D / 2 + k * 0.022), ink); } } // this way up
    for (let i = 0; i < 3; i++) own(new THREE.BoxGeometry(W * (0.34 - i * 0.07), 0.009, 0.0006).translate(-W * 0.18, H * (0.5 - i * 0.07), 0.0008), ink); // a printed label block on the front: contents, room
    own(new THREE.BoxGeometry(W * 0.4, H * 0.28, 0.0005).translate(-W * 0.18, H * 0.43, 0.0004), new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.9 }));
    return;
  }
  // a folding plastic moving crate: tapered ribbed walls, hand holes, two halves of the lid that interlock, opening on Play
  const m = mats.foam, t = 0.006, tp = 0.03, base = new THREE.Group(); group.add(base); const ob = meshIn(base);
  ob(new THREE.BoxGeometry(W - 2 * tp, 0.008, D - 2 * tp).translate(0, 0.004, -D / 2), m); // the floor
  const wall = (len, x, z, ry, inset) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; base.add(g); const o = meshIn(g), hh = H - 0.012;
    const sh = new THREE.Shape(); sh.moveTo(-len / 2 + inset, 0); sh.lineTo(len / 2 - inset, 0); sh.lineTo(len / 2, hh); sh.lineTo(-len / 2, hh); sh.closePath();
    const hw = 0.055, hy = hh - 0.05, hl = new THREE.Path(); hl.absarc(-hw, hy, 0.017, Math.PI / 2, Math.PI * 1.5, false); hl.absarc(hw, hy, 0.017, -Math.PI / 2, Math.PI / 2, false); sh.holes.push(hl); // the hand hole
    o(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }).translate(0, 0, -t), m);
    for (let y = 0.05; y < hh - 0.09; y += 0.045) o(new THREE.BoxGeometry(len - 2 * inset * (1 - y / hh) - 0.03, 0.008, 0.006).translate(0, y, 0.002), m); // ribs round the outside
    o(new THREE.BoxGeometry(len, 0.016, 0.014).translate(0, hh - 0.008, 0.004), m); }; // the rim
  wall(W, 0, -tp * 0.4, 0, tp); wall(W, 0, -D + tp * 0.4, Math.PI, tp); wall(D, -W / 2 + tp * 0.4, -D / 2, -Math.PI / 2, tp); wall(D, W / 2 - tp * 0.4, -D / 2, Math.PI / 2, tp);
  const lids = [];
  for (const s of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(s * W / 2, H - 0.004, -D / 2); group.add(lg); const lo = meshIn(lg), lw = W / 2;
    lo(new THREE.BoxGeometry(lw, 0.008, D).translate(-s * lw / 2, 0.004, 0), m); // one half of the lid, hinged at the long rim
    for (let i = 0; i < 4; i++) lo(new THREE.BoxGeometry(lw * 0.8, 0.004, 0.012).translate(-s * lw * 0.5, 0.009, -D * 0.35 + i * D * 0.233), m); // its ribs
    for (let i = 0; i < 3; i++) { const z = -D * 0.3 + i * D * 0.3 + (s > 0 ? D * 0.07 : -D * 0.07); lo(new THREE.BoxGeometry(0.04, 0.007, 0.06).translate(-s * (lw - 0.012), 0.0035, z), m); } // the interlocking teeth along the centre
    for (const z of [-D * 0.42, D * 0.42]) lo(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 12).rotateX(Math.PI / 2).translate(0, 0.002, z), new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.6, roughness: 0.4 })); // the hinge pins
    lids.push([lg, s]); }
  group.userData.canopy = { set: (e) => lids.forEach(([g, s]) => { g.rotation.z = -s * e * Math.PI * 0.95; }), dur: 1.2 }; // the two halves fold open onto the sides
}
NEWK.add('movebox'); NEWGEO.movebox = moveboxGeo; DETAIL.movebox = [];

function contGeo(group, W, D, H) {
  const own = meshIn(group), m = mats.foam, dark = new THREE.MeshStandardMaterial({ color: 0x222426, roughness: 0.7 }), cast = new THREE.MeshStandardMaterial({ color: 0x3a3c3e, roughness: 0.6, metalness: 0.3 }), bar = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: 0.7, roughness: 0.35 }), wood = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.8 });
  const cp = 0.15, rh = 0.16, cd = 0.04; // corner posts, top and bottom rails, corrugation depth
  for (const x of [-1, 1]) for (const z of [0, -D]) { own(new THREE.BoxGeometry(cp, H, cp).translate(x * (W / 2 - cp / 2), H / 2, z + (z ? cp / 2 : -cp / 2)), m);
    for (const y of [0, H - 0.118]) { own(new THREE.BoxGeometry(0.178, 0.118, 0.162).translate(x * (W / 2 - 0.089), y + 0.059, z + (z ? 0.081 : -0.081)), cast); // the corner castings
      own(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 14).scale(1, 1, 0.55).rotateZ(Math.PI / 2).translate(x * (W / 2 + 0.001), y + 0.059, z + (z ? 0.081 : -0.081)), dark);
      own(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 14).scale(1, 1, 0.55).rotateX(Math.PI / 2).translate(x * (W / 2 - 0.089), y + 0.059, z + (z ? -0.001 : 0.001)), dark); } }
  for (const x of [-1, 1]) for (const y of [rh / 2, H - rh / 2]) own(new THREE.BoxGeometry(0.1, rh, D - 2 * cp).translate(x * (W / 2 - 0.05), y, -D / 2), m); // the side rails
  own(new THREE.BoxGeometry(W - 2 * cp, rh, 0.12).translate(0, rh / 2, -D + 0.06), m); own(new THREE.BoxGeometry(W - 2 * cp, rh * 1.2, 0.12).translate(0, H - rh * 0.6, -D + 0.06), m); // the far end's sill and header
  own(new THREE.BoxGeometry(W - 2 * cp, 0.24, 0.12).translate(0, 0.12, -0.06), m); own(new THREE.BoxGeometry(W - 2 * cp, 0.22, 0.12).translate(0, H - 0.11, -0.06), m); // the door sill and header
  const pitch = 0.278, n = Math.floor((D - 2 * cp) / pitch), z0 = -cp - ((D - 2 * cp) - n * pitch) / 2, ph = H - 2 * rh;
  const corr = (len, n2) => { const sh = new THREE.Shape(), p2 = len / n2, f = p2 * 0.26, sl = p2 * 0.24, th = 0.004, top = [];
    for (let i = 0; i < n2; i++) { const u = i * p2; top.push([u, 0], [u + f, 0], [u + f + sl, cd], [u + 2 * f + sl, cd], [u + p2, 0]); } // outer flat, slope, inner flat, slope
    sh.moveTo(0, 0); top.forEach(([u, v]) => sh.lineTo(u, v)); for (let i = top.length - 1; i >= 0; i--) sh.lineTo(top[i][0], top[i][1] + th); sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: ph, bevelEnabled: false, curveSegments: 1 }); }; // one corrugated sheet: u along it, v inward, extruded up
  const place = (g, f) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const r = f(P.getX(i), P.getY(i), P.getZ(i)); P.setXYZ(i, r[0], r[1], r[2]); } P.needsUpdate = true; g.computeVertexNormals(); return g; };
  const sl = D - 2 * cp; for (const x of [-1, 1]) own(place(corr(sl, n), (u, v, h) => [x * (W / 2 - 0.004 - v), rh + h, -cp - u]), Object.assign(m.clone(), { side: THREE.DoubleSide })); // the side walls
  const ew = W - 2 * cp; own(place(corr(ew, 9), (u, v, h) => [-ew / 2 + u, rh + h, -D + 0.12 + v]), Object.assign(m.clone(), { side: THREE.DoubleSide })); // the far end wall
  own(new THREE.BoxGeometry(W - 0.02, 0.006, D - 0.02).translate(0, H - 0.003, -D / 2), m); for (let z = -0.4; z > -D + 0.3; z -= 0.6) own(new THREE.BoxGeometry(W - 0.32, 0.012, 0.25).translate(0, H - 0.02, z), m); // the roof, dished between bows
  own(new THREE.BoxGeometry(W - 2 * cp, 0.028, D - 0.25).translate(0, 0.14, -D / 2), wood); // the plank floor inside
  for (let z = -0.6; z > -D + 0.5; z -= 1.2) own(new THREE.BoxGeometry(W - 0.12, 0.12, 0.08).translate(0, 0.06, z), dark); // cross members underneath
  const doors = [], dw = (W - 2 * cp) / 2, dh = H - 0.46, dy = 0.24;
  for (const s of [-1, 1]) { const dg = new THREE.Group(); dg.position.set(s * (W / 2 - cp), dy, 0.002); group.add(dg); const o = meshIn(dg);
    o(new THREE.BoxGeometry(dw, dh, 0.03).translate(-s * dw / 2, dh / 2, 0), m); // the door leaf
    for (let i = 0; i < 5; i++) o(new THREE.BoxGeometry(dw - 0.12, 0.13, 0.025).translate(-s * dw / 2, dh * (0.1 + i * 0.2), 0.025), m); // its horizontal corrugations
    for (const k of [0.3, 0.75]) { const x = -s * dw * k; o(new THREE.CylinderGeometry(0.014, 0.014, H - 0.1, 12).translate(x, dh / 2, 0.06), bar); // the locking bars, top to bottom
      for (const y of [-0.12, dh + 0.12]) o(new THREE.BoxGeometry(0.06, 0.05, 0.05).translate(x, y, 0.04), bar); // their cam keepers
      for (const y of [dh * 0.18, dh * 0.82]) o(new THREE.BoxGeometry(0.05, 0.03, 0.03).translate(x, y, 0.045), bar); // guides
      o(new THREE.BoxGeometry(0.03, 0.42, 0.02).translate(x - s * 0.06, dh * 0.42, 0.085), bar); o(new THREE.BoxGeometry(0.08, 0.025, 0.04).translate(x - s * 0.03, dh * 0.42 + 0.2, 0.07), bar); } // the handles
    for (const y of [dh * 0.1, dh * 0.37, dh * 0.63, dh * 0.9]) o(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 12).translate(0, y, 0.02), bar); // the hinges at the post
    doors.push([dg, s]); }
  group.userData.ctrlPt = new V3(dw * 0.25, dy + dh * 0.42, 0.1);
  group.userData.canopy = { set: (e) => doors.forEach(([g, s]) => { g.rotation.y = s * e * Math.PI * 0.62; }), dur: 2.4 }; // the doors swing open
}
NEWK.add('cont'); NEWGEO.cont = contGeo; DETAIL.cont = [];
