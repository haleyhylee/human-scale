/* storage additions: moving boxes (cardboard with hand holes; folding plastic crate with interlocking lid flaps) and the ISO shipping container */
function moveboxGeo(group, W, D, H) {
  const own = meshIn(group), plastic = S.style === 'plastic';
  if (!plastic) { // a double-wall cardboard moving box: hand holes in its ends, taped shut, printed this-way-up arrows
    const mk = dv('mat') || 'kraft', kr = mk === 'white' ? new THREE.MeshStandardMaterial({ color: 0xf1eee6, roughness: 0.92 }) : mk === 'solid' ? Object.assign(mats.kraft.clone(), { color: mats.foam.color.clone() }) : mats.kraft, /* brown kraft, white-faced board, or printed in the product colour */ ink = new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 0.9 }), hole = new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 1 });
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
  const pk = dv('bmat') || 'matte', m = pk === 'matte' ? mats.foam : Object.assign(mats.foam.clone(), pk === 'gloss' ? { roughness: 0.18 } : { roughness: 0.35, transparent: true, opacity: 0.6, depthWrite: false }), t = 0.006, tp = 0.03, base = new THREE.Group(); group.add(base); const ob = meshIn(base);
  ob(new THREE.BoxGeometry(W - 2 * tp, 0.008, D - 2 * tp).translate(0, 0.004, -D / 2), m); // the floor
  const wall = (len, x, z, ry, inset) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; base.add(g); const o = meshIn(g), hh = H - 0.004; // up to the lid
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
NEWK.add('movebox'); NEWGEO.movebox = moveboxGeo; DETAIL.movebox = [{ k: 'mat', ko: '재질', en: 'Material', opts: [['kraft', '크라프트 골판지', 'Kraft board'], ['white', '흰 골판지', 'White board'], ['solid', '제품색 인쇄', 'Printed in colour']], def: 'kraft', show: () => S.style !== 'plastic' }, { k: 'bmat', ko: '재질', en: 'Material', opts: [['matte', '무광 PP', 'Matte PP'], ['gloss', '유광 PP', 'Gloss PP'], ['clear', '반투명 PP', 'Translucent PP']], def: 'matte', show: () => S.style === 'plastic' }]; DETAIL.parcel = [{ k: 'mat', ko: '재질', en: 'Material', opts: [['kraft', '크라프트 골판지', 'Kraft board'], ['white', '흰 골판지', 'White board'], ['solid', '제품색 인쇄', 'Printed in colour']], def: 'kraft' }]; // a folding crate is polypropylene: matte, gloss or see-through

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
  const pitch = 0.278, n = Math.floor((D - 2 * cp) / pitch), ph = H - 2 * rh;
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
  const d0 = dv('cdoor') === 'open' ? 1 : 0; doors.forEach(([g, s]) => { g.rotation.y = s * d0 * Math.PI * 0.62; });
  group.userData.canopy = { set: (e) => doors.forEach(([g, s]) => { g.rotation.y = s * Math.abs(d0 - e) * Math.PI * 0.62; }), dur: 2.4 }; // the doors swing open on Play (or shut, if set open)
}
NEWK.add('cont'); NEWGEO.cont = contGeo; DETAIL.cont = [{ k: 'cdoor', ko: '문', en: 'Doors', opts: [['shut', '닫힘', 'Shut'], ['open', '열림', 'Open']], def: 'open', apply: true }];

/* a car seen from behind, for loading the boot: the body as a side profile extruded across, the boot a real tub under a lid hinged at its front edge; sedan or SUV tailgate */
function trunkGeo(group, W, D, H) {
  const own = meshIn(group), suv = S.style === 'suv', m = mats.foam, L = D, k = H / (suv ? 1.7 : 1.45);
  const dark = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.6 }), glass = new THREE.MeshStandardMaterial({ color: 0x27323a, roughness: 0.08, metalness: 0.4 }), tl = new THREE.MeshStandardMaterial({ color: 0xb3121a, emissive: 0x6a0408, roughness: 0.3 }), carpet = new THREE.MeshStandardMaterial({ color: 0x2c2d30, roughness: 0.95 }), tyre = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.85 }), rim = new THREE.MeshStandardMaterial({ color: 0xb4b8bc, metalness: 0.7, roughness: 0.3 });
  const sill = (suv ? 0.76 : 0.72) * k, floor = sill - (suv ? 0.08 : 0.24) * k, tubL = (suv ? 1.0 : 0.95) * k, wall = 0.06;
  const P = suv ? [[0, 0.3], [0, 0.76], [0.06, 1.05], [0.22, 1.62], [0.35, 1.68], [2.9, 1.7], [3.55, 1.12], [L / k - 0.15, 1.0], [L / k, 0.62], [L / k, 0.3]] : [[0, 0.3], [0, 0.72], [0.03, 0.95], [0.95, 1.0], [1.55, 1.42], [2.85, 1.45], [3.55, 1.0], [L / k - 0.15, 0.86], [L / k, 0.6], [L / k, 0.3]];
  const pts = P.map(([u, y]) => [u * k, y * k]), hinge = suv ? pts[4] : pts[3];
  const body = new THREE.Shape(); body.moveTo(pts[0][0], pts[0][1]); body.lineTo(0, sill); body.lineTo(wall, sill); body.lineTo(wall, floor); body.lineTo(tubL, floor); body.lineTo(hinge[0], hinge[1]); for (let i = suv ? 5 : 4; i < pts.length; i++) body.lineTo(pts[i][0], pts[i][1]); body.closePath(); // the body with the boot cut out of its top
  const ext = (sh, w, x0) => new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 2 }).rotateY(Math.PI / 2).translate(x0, 0, 0);
  const toZ = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i)); return g; };
  // ExtrudeGeometry after rotateY(PI/2): shape x -> world -z, extrude z -> world x
  own(toZ(ext(body, W - 0.08, -W / 2 + 0.04)), m);
  const side = new THREE.Shape(); side.moveTo(0, sill - 0.02); side.lineTo(0, pts[1][1]); for (let i = 2; i <= (suv ? 4 : 3); i++) side.lineTo(pts[i][0], pts[i][1]); side.lineTo(tubL + 0.02, floor); side.lineTo(0, floor); side.closePath();
  for (const s of [-1, 1]) own(ext(side, 0.03, s > 0 ? W / 2 - 0.07 : -W / 2 + 0.04), m); // the boot's side walls up to the body line
  own(new THREE.BoxGeometry(W - 0.2, 0.012, tubL - wall - 0.02).translate(0, floor + 0.006, -(wall + tubL) / 2), carpet); // the boot floor carpet
  own(new THREE.BoxGeometry(W - 0.2, 0.04, 0.05).translate(0, sill + 0.005, -wall / 2 - 0.01), new THREE.MeshStandardMaterial({ color: 0x55585c, metalness: 0.5, roughness: 0.4 })); // the sill scuff plate
  // the glass: side windows along the cabin, windscreen, and (sedan) the rear window
  const wy = (suv ? 1.12 : 1.02) * k;
  for (const s of [-1, 1]) { const ws = new THREE.Shape(), a = suv ? [0.4 * k, wy] : [1.62 * k, wy]; ws.moveTo(a[0], a[1]); ws.lineTo(suv ? 0.42 * k : pts[4][0] + 0.08, (suv ? 1.6 : 1.38) * k); ws.lineTo(pts[5][0] - 0.06, (suv ? 1.62 : 1.4) * k); ws.lineTo(pts[6][0] - 0.12, wy + 0.02); ws.closePath();
    own(new THREE.ShapeGeometry(ws).rotateY(Math.PI / 2).translate(s * (W / 2 - 0.008), 0, 0), Object.assign(glass.clone(), { side: THREE.DoubleSide })); } // the same run of windows on both sides (turned the same way, so the left one is not mirrored to the front of the car)
  { const a = pts[5], b = pts[6], mz = -(a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, len = Math.hypot(b[0] - a[0], b[1] - a[1]); own(new THREE.PlaneGeometry(W - 0.3, len * 0.9).rotateX(-Math.atan2(a[1] - b[1], b[0] - a[0]) - Math.PI / 2 + Math.PI).translate(0, my + 0.03, mz), glass); } // the windscreen
  for (const u of [suv ? 0.85 : 0.95, L / k - 1.0]) for (const s of [-1, 1]) { const z = -u * k; own(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 32).rotateZ(Math.PI / 2).translate(s * (W / 2 - 0.1), 0.33, z), tyre); own(new THREE.CylinderGeometry(0.2, 0.2, 0.01, 24).rotateZ(Math.PI / 2).translate(s * (W / 2 + 0.012), 0.33, z), rim); } // the wheels
  own(new RoundedBoxGeometry(W - 0.02, 0.2, 0.08, 3, 0.03).translate(0, 0.42, 0.0), m); own(new THREE.BoxGeometry(W - 0.4, 0.05, 0.03).translate(0, 0.33, 0.03), dark); // the rear bumper and its diffuser strip
  const lid = new THREE.Group(); lid.position.set(0, hinge[1], -hinge[0]); group.add(lid); const lo = meshIn(lid);
  const lp = [[0, sill + 0.01], ...pts.slice(1, (suv ? 4 : 3) + 1)], t = 0.035, ls = new THREE.Shape(); ls.moveTo(lp[0][0], lp[0][1]); lp.forEach(([u, y]) => ls.lineTo(u, y)); for (let i = lp.length - 1; i >= 0; i--) ls.lineTo(lp[i][0] + t, lp[i][1] - (i === 0 ? 0 : t)); ls.closePath(); // the lid: a shell following the body line
  const lg = new THREE.ExtrudeGeometry(ls, { depth: W - 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }).rotateY(Math.PI / 2).translate(-W / 2 + 0.05, -hinge[1], hinge[0]); lo(lg, m);
  if (suv) { const a = pts[2], b = pts[3]; lo(new THREE.PlaneGeometry(W - 0.3, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.85).rotateX(-Math.atan2(b[0] - a[0], b[1] - a[1])).translate(0, (a[1] + b[1]) / 2 - hinge[1], -(a[0] + b[0]) / 2 + hinge[0] + 0.012), glass); } // the tailgate window
  else { const a = pts[3], b = pts[4]; own(new THREE.PlaneGeometry(W - 0.3, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.9).rotateX(-Math.PI / 2 + Math.atan2(b[1] - a[1], b[0] - a[0])).translate(0, (a[1] + b[1]) / 2 + 0.035, -(a[0] + b[0]) / 2), glass); } // the sedan's rear window, fixed
  for (const s of [-1, 1]) { lo(new RoundedBoxGeometry(0.32, suv ? 0.2 : 0.11, 0.05, 2, 0.015).translate(s * (W / 2 - 0.2), (suv ? 1.05 : 0.86) * k - hinge[1], hinge[0] + 0.03 * k + 0.015), tl); own(new RoundedBoxGeometry(0.16, suv ? 0.2 : 0.11, 0.05, 2, 0.015).translate(s * (W / 2 - 0.06), (suv ? 1.05 : 0.86) * k, 0.02 * k), tl); } // tail lights, split across the lid
  lo(new THREE.BoxGeometry(0.52, 0.11, 0.008).translate(0, sill + 0.11 - hinge[1], hinge[0] + 0.015), new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.6 })); // the number plate, blank
  lo(new THREE.BoxGeometry(0.12, 0.02, 0.03).translate(0, sill + 0.2 - hinge[1], hinge[0] + 0.025), dark); // the release handle above it
  group.userData.ctrlPt = new V3(0, sill + 0.2, 0.03); group.userData.handle = new V3(0, sill + 0.2, hinge[0] + 0.025 - hinge[0] + 0.0); group.userData.handleAxis = 'x'; group.userData.handleR = 0.01; // the fingers under the lid's lip, round its handle
  group.userData.canopy = { set: (e) => { lid.rotation.x = -e * (suv ? 1.45 : 1.25); }, dur: 1.8 }; // Play opens the boot
}
NEWK.add('trunk'); NEWGEO.trunk = trunkGeo; DETAIL.trunk = [];

/* an electric blanket: a quilted pad with the heating wire's channels, bound edges, a cord to a hand controller with a dial and a lamp */
function eblGeo(group, W, D, H) {
  const own = meshIn(group), m = mats.foam, t = Math.max(0.006, H);
  own(new RoundedBoxGeometry(W, t, D, 2, t * 0.45).translate(0, t / 2, -D / 2), m);
  const seam = new THREE.MeshStandardMaterial({ color: new THREE.Color(S.color || 0xe8622a).multiplyScalar(0.72), roughness: 0.9 });
  for (let x = -W / 2 + 0.09; x < W / 2 - 0.05; x += 0.09) own(new THREE.BoxGeometry(0.003, 0.0008, D - 0.08).translate(x, t + 0.0003, -D / 2), seam); // the stitched channels the wire runs in
  for (const z of [-0.025, -D + 0.025]) own(new THREE.BoxGeometry(W - 0.01, t * 1.15, 0.02).translate(0, t * 0.55, z), seam); for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.02, t * 1.15, D - 0.01).translate(s * (W / 2 - 0.01), t * 0.55, -D / 2), seam); // the binding round the edge
  if (S.style !== 'water') own(new RoundedBoxGeometry(0.05, 0.016, 0.03, 2, 0.006).translate(W / 2 - 0.12, t + 0.007, -0.04), new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.5 })); // the connector on the pad
  const pts = [[W / 2 - 0.12, t + 0.008, -0.025], [W / 2 - 0.05, 0.01, 0.12], [W / 2 + 0.05, 0.008, 0.28], [W / 2 + 0.12, 0.008, 0.32]].map(([x, y, z]) => new V3(x, y, z));
  if (S.style !== 'water') own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.003, 6), new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.6 }));
  if (S.style === 'water') { // hot-water mat: a small boiler at the foot of the bed, two hoses into the pad
    const bw = 0.193, bd = 0.218, bh = 0.17, bx = W / 2 + 0.06 + bw / 2, bz = 0.18, /* boiler 193 x 218 x 170 mm, as a single mat's listed spec */ wht = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.4 }), dk = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.4 });
    own(new RoundedBoxGeometry(bw, bh, bd, 4, 0.03).translate(bx, bh / 2 + 0.006, bz), wht); own(new RoundedBoxGeometry(bw * 0.86, 0.006, bd * 0.86, 2, 0.002).translate(bx, 0.003, bz), dk); // the boiler on its foot
    own(new RoundedBoxGeometry(bw * 0.7, 0.012, 0.08, 2, 0.005).translate(bx, bh + 0.006, bz + 0.05), new THREE.MeshStandardMaterial({ color: 0x8fb8d0, roughness: 0.15, transparent: true, opacity: 0.7 })); // the water tank lid
    own(new RoundedBoxGeometry(bw * 0.62, 0.004, 0.07, 2, 0.002).translate(bx, bh + 0.007, bz - 0.055), dk); // the display panel
    own(new THREE.BoxGeometry(0.03, 0.001, 0.014).translate(bx, bh + 0.0095, bz - 0.055), glowM(0xff6a2a, 1.2));
    for (const [k, dz] of [[0, -0.012], [1, 0.012]]) { const p0 = new V3(W / 2 - 0.06, t * 0.5, -0.02 + dz), p1 = new V3(W / 2 + 0.03, 0.012, 0.06 + dz), p2 = new V3(bx - bw / 2 + 0.01, 0.05, bz - 0.06 + dz * 2); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p1, p2]), 24, 0.0055, 8), new THREE.MeshStandardMaterial({ color: k ? 0xe8e8e4 : 0xd8dde2, roughness: 0.5 })); } // the supply and return hoses
    own(new RoundedBoxGeometry(0.06, t * 1.1, 0.05, 2, 0.006).translate(W / 2 - 0.06, t * 0.55, -0.02), wht); // the hose port on the pad
    group.userData.ctrlPt = new V3(bx, bh + 0.01, bz - 0.055); return;
  }
  const c = new V3(W / 2 + 0.16, 0.014, 0.34); own(new RoundedBoxGeometry(0.075, 0.028, 0.12, 3, 0.01).translate(c.x, c.y, c.z), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.45 })); // the controller
  own(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 24).translate(c.x, c.y + 0.016, c.z - 0.015), new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.4 })); // its dial
  own(new THREE.CylinderGeometry(0.004, 0.004, 0.002, 10).translate(c.x, c.y + 0.015, c.z + 0.035), glowM(0xff5a2a, 1.4)); // the lamp
  group.userData.ctrlPt = new V3(c.x, c.y + 0.02, c.z - 0.015);
}
NEWK.add('ebl'); NEWGEO.ebl = eblGeo; DETAIL.ebl = [];

/* nail polish: a thick glass bottle (round or square) with the lacquer showing through, a tall cap, the brush inside; or a tiered acrylic display with a row of colours */
function nailBottle(o, x, z, sq, col, sc) {
  const bw = 0.03 * sc, bh = 0.042 * sc, nk = 0.009 * sc, ch = 0.032 * sc, cr = 0.0085 * sc;
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.85, transparent: true, opacity: 0.35, roughness: 0.04, thickness: 0.004, ior: 1.5 });
  const lac = new THREE.MeshStandardMaterial({ color: col, roughness: 0.18, metalness: 0.05 });
  if (sq) { o(new RoundedBoxGeometry(bw, bh, bw, 3, 0.004 * sc).translate(x, bh / 2, z), glass); o(new RoundedBoxGeometry(bw - 0.006 * sc, bh * 0.8, bw - 0.006 * sc, 2, 0.002 * sc).translate(x, 0.004 * sc + bh * 0.4, z), lac); } // a heavy square bottle: thick base, the colour inside
  else { o(new THREE.CylinderGeometry(bw / 2, bw / 2, bh, 32).translate(x, bh / 2, z), glass); o(new THREE.CylinderGeometry(bw / 2 - 0.003 * sc, bw / 2 - 0.003 * sc, bh * 0.8, 28).translate(x, 0.004 * sc + bh * 0.4, z), lac); }
  o(new THREE.CylinderGeometry(nk * 0.6, nk * 0.6, 0.006 * sc, 16).translate(x, bh + 0.003 * sc, z), glass); // the neck
  const cap = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.25 });
  if (sq) o(new RoundedBoxGeometry(cr * 1.9, ch, cr * 1.9, 2, 0.002 * sc).translate(x, bh + 0.004 * sc + ch / 2, z), cap); else o(new THREE.CylinderGeometry(cr, cr, ch, 24).translate(x, bh + 0.004 * sc + ch / 2, z), cap); // the tall cap the brush hangs from
  o(new THREE.CylinderGeometry(0.0012 * sc, 0.0012 * sc, bh * 0.75, 6).translate(x, bh * 0.55, z), new THREE.MeshStandardMaterial({ color: 0x222222 })); // the brush stem, seen through the glass
}
function nailGeo(group, W, D, H) {
  const own = meshIn(group), sq = S.style === 'sq';
  if (dv('nrow') !== 'row') { nailBottle(own, 0, -D / 2, sq, S.color || 0xd8323c, W / 0.03); return; }
  const acr = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, transparent: true, opacity: 0.3, roughness: 0.05, thickness: 0.004 }), tiers = 3, tz = D / tiers, ty = H * 0.28;
  const pal = [0xd8323c, 0xe8622a, 0xf2a7b8, 0xb5164f, 0x7a1f3d, 0xf4d6c6, 0xc9a0dc, 0x5b3e8c, 0x2f6bd8, 0x49a6a0, 0x2e7d4f, 0xe7c64a, 0x1a1a1c, 0xf4f4f0, 0xc0c4c8, 0x8a5a36];
  let ci = 0; const n = Math.max(3, Math.floor((W - 0.02) / 0.038));
  for (let t = 0; t < tiers; t++) { const y = t * ty;
    own(new THREE.BoxGeometry(W, 0.004, tz).translate(0, y + 0.002, -(t + 0.5) * tz), acr); // the step (the low one at the front, rising toward the back like the cheeks)
    if (t) own(new THREE.BoxGeometry(W, ty, 0.004).translate(0, y - ty / 2 + 0.002, -t * tz), acr); // its riser
    const g = new THREE.Group(); g.position.y = y + 0.004; group.add(g); const o = meshIn(g);
    for (let i = 0; i < n; i++) nailBottle(o, -W / 2 + 0.01 + (i + 0.5) * ((W - 0.02) / n), -D + (tiers - 1 - t + 0.5) * tz, sq, pal[(ci++) % pal.length], 1); }
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); for (let t = 0; t < tiers; t++) { sh.lineTo(t * tz, t * ty + 0.004); sh.lineTo((t + 1) * tz, t * ty + 0.004); } sh.lineTo(D, 0); sh.closePath();
    own(new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false }).rotateY(Math.PI / 2).translate(s * W / 2 - (s > 0 ? 0.004 : 0), 0, 0), acr); } // the stepped side cheeks
}
NEWK.add('nail'); NEWGEO.nail = nailGeo; DETAIL.nail = [{ k: 'nrow', ko: '구성', en: 'Set', opts: [['one', '1개', 'One'], ['row', '진열대', 'Display']], def: 'one', apply: true }];

/* a half-length mirror fixed to the wall: framed (or frameless with a bevelled edge), in five shapes, its middle at eye height; it shows you */
function wmirrorGeo(group, W, D, H) {
  const own = meshIn(group), form = dv('form') || S.style || 'rect', frameless = dv('wmf') === 'none', fm = frameMatOf(dv('fmat'), mats.foam), ft = frameless ? 0 : Math.min(0.03, W * 0.06), fd = Math.max(0.018, D);
  if (!frameless) { own(new THREE.ExtrudeGeometry(fmirShape(form, W, H), { depth: fd - 0.006, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -fd), fm); // the frame's body against the wall
    const lip = fmirShape(form, W, H), hp = new THREE.Path(fmirShape(form, W - 2 * ft, H - 2 * ft).getPoints(64).map((p) => new THREE.Vector2(p.x, p.y + ft))); lip.holes.push(hp);
    own(new THREE.ExtrudeGeometry(lip, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -0.006), fm); }
  else { own(new THREE.ExtrudeGeometry(fmirShape(form, W, H), { depth: 0.005, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.004, bevelSegments: 1, curveSegments: 48 }).translate(0, 0, -fd + 0.005), new THREE.MeshStandardMaterial({ color: 0xbfd0d4, roughness: 0.1, metalness: 0.3 })); // the bevelled glass edge
    own(new THREE.ExtrudeGeometry(fmirShape(form, W * 0.6, H * 0.6), { depth: fd - 0.01, bevelEnabled: false, curveSegments: 24 }).translate(0, H * 0.2, -fd), new THREE.MeshStandardMaterial({ color: 0x55585c, roughness: 0.7 })); } // the mounting plate behind, standing it off the wall
  const glass = planarMirror(new THREE.ShapeGeometry(fmirShape(form, W - 2 * ft + (frameless ? 0 : 0.004), H - 2 * ft + (frameless ? 0 : 0.004)), 64).translate(0, ft - (frameless ? 0 : 0.002), frameless ? -fd + 0.0125 : -0.004)); glass.userData.own = true; group.add(glass); // you, in it
}
NEWK.add('wmirror'); NEWGEO.wmirror = wmirrorGeo;
DETAIL.wmirror = [{ k: 'form', ko: '거울 모양', en: 'Mirror shape', opts: [['rect', '사각', 'Rectangle'], ['round', '둥근 모서리', 'Rounded'], ['arch', '아치', 'Arch'], ['oval', '타원', 'Oval'], ['circle', '원형', 'Round']], def: 'rect', apply: true },
  { k: 'wmf', ko: '프레임', en: 'Frame', opts: [['frame', '있음', 'Framed'], ['none', '프레임리스', 'Frameless']], def: 'frame', apply: true }];

/* incense: a stick (a thin bamboo core, the coated part darker, the ember at its tip) laid in a long boat-shaped holder at an angle; one stick on its own; a slim boxed pack with a paper band */
function incStick(o, len, col) {
  const core = new THREE.MeshStandardMaterial({ color: 0xc89a5a, roughness: 0.7 }), coat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 });
  const bare = len * 0.18; o(new THREE.CylinderGeometry(0.0007, 0.0007, bare, 6).translate(0, bare / 2, 0), core); // the bare bamboo end it stands on
  o(new THREE.CylinderGeometry(0.0013, 0.0014, len - bare, 8).translate(0, bare + (len - bare) / 2, 0), coat); // the scented paste rolled on it
  o(new THREE.SphereGeometry(0.0015, 8, 6).translate(0, len, 0), glowM(0xff5a1e, 2.2)); // the ember
}
function incGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'holder', col = 0x2a2522;
  if (st === 'stick') { const g = new THREE.Group(); g.position.set(0, H / 2 - H * 0.09, -D / 2); // held by the bare bamboo end: that end at the hand's place, the lit tip up
    group.add(g); incStick(meshIn(g), H, col); return; }
  if (st === 'box') { // a slim tuck box, kraft or the colour picked, a printed paper band round its middle, the stick ends showing through a window at the top
    const kr = S.color ? Object.assign(mats.kraft.clone(), { color: new THREE.Color(S.color) }) : mats.kraft;
    own(new RoundedBoxGeometry(W, H, D, 2, 0.0015).translate(0, H / 2, -D / 2), kr);
    own(new THREE.BoxGeometry(W + 0.0008, H * 0.32, D + 0.0008).translate(0, H * 0.45, -D / 2), new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 0.9 })); // the band
    for (let i = 0; i < 3; i++) own(new THREE.BoxGeometry(W * (0.7 - i * 0.18), 0.003, 0.0006).translate(0, H * (0.52 - i * 0.05), 0.0009), new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 0.9 })); // its print
    own(new THREE.BoxGeometry(W * 0.6, 0.0006, D * 0.55).translate(0, H + 0.0003, -D / 2), new THREE.MeshStandardMaterial({ color: 0x2a2522, roughness: 0.9 })); // the sticks' ends seen through the top window
    return; }
  // the holder: a long shallow board, its ends swept up a little, a groove down the middle catching the ash, a hole at the low end holding the stick at an angle
  const L = W, bw = D, bt = Math.min(0.014, H * 0.12), sh = new THREE.Shape(), r = bw * 0.45;
  sh.moveTo(-L / 2 + r, -bw / 2); sh.lineTo(L / 2 - r, -bw / 2); sh.absarc(L / 2 - r, -bw / 2 + r, r, -Math.PI / 2, 0, false); sh.lineTo(L / 2, bw / 2 - r); sh.absarc(L / 2 - r, bw / 2 - r, r, 0, Math.PI / 2, false); sh.lineTo(-L / 2 + r, bw / 2); sh.absarc(-L / 2 + r, bw / 2 - r, r, Math.PI / 2, Math.PI, false); sh.lineTo(-L / 2, -bw / 2 + r); sh.absarc(-L / 2 + r, -bw / 2 + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(sh, { depth: bt, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, 0.0015, -D / 2);
  { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.abs(p.getX(i)) / (L / 2); p.setY(i, p.getY(i) + Math.pow(Math.max(0, u - 0.6) / 0.4, 2) * bt * 0.9); } g.computeVertexNormals(); } // the ends swept up
  own(g, mats.foam);
  own(new THREE.BoxGeometry(L * 0.72, 0.0012, bw * 0.28).translate(0, bt + 0.0025, -D / 2), new THREE.MeshStandardMaterial({ color: new THREE.Color(S.color || 0xe8622a).multiplyScalar(0.62), roughness: 0.8 })); // the groove
  const hx = -L / 2 + 0.018; own(new THREE.CylinderGeometry(0.0026, 0.0026, 0.0012, 16).translate(hx, bt + 0.0028, -D / 2), new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.8, roughness: 0.3 })); // the brass eyelet the stick stands in
  const sg = new THREE.Group(); sg.position.set(hx, bt + 0.002, -D / 2); sg.rotation.z = -(Math.PI / 2 - deg(22)); group.add(sg); incStick(meshIn(sg), Math.min(0.23, L * 0.9), col); // the stick, leaning along the holder
  const smoke = new THREE.MeshBasicMaterial({ color: 0xdadada, transparent: true, opacity: 0.35, depthWrite: false }), tip = new V3(hx + Math.cos(deg(22)) * Math.min(0.23, L * 0.9), bt + 0.002 + Math.sin(deg(22)) * Math.min(0.23, L * 0.9), -D / 2), pts = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new V3(tip.x + Math.sin(t * 7) * 0.006 * t, tip.y + t * 0.07, tip.z + Math.cos(t * 5) * 0.004 * t)); }
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0009, 5), smoke); // a thread of smoke
}
NEWK.add('inc'); NEWGEO.inc = incGeo; DETAIL.inc = [];
