/* ---------- batch G: a cooler, a safe, barbecue grills, fish tanks, calendars ---------- */
const V2r = THREE.Vector2;
/* a solid of a side profile (points as [z, y], in order round it) run across the product's width */
function profX(pts, w) {
  const sh = new THREE.Shape(pts.map(([z, y]) => new V2r(-z, y)));
  return new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false, curveSegments: 24 }).rotateY(Math.PI / 2).translate(-w / 2, 0, 0);
}
const darkM = () => new THREE.MeshStandardMaterial({ color: 0x1f2022, roughness: 0.55 });
const steelM = () => new THREE.MeshStandardMaterial({ color: 0xc3c6ca, roughness: 0.3, metalness: 0.85 });

/* a cooler (ice box): a thick-walled insulated body, white inside; a deep lid hinged at the back with two cup holders on its top,
   two latches at the front, a moulded handle along each end and a drain plug low at the front. The lid lifts on Play */
function coolerGeo(group, W, D, H) {
  const own = meshIn(group), lh = clamp(H * 0.18, 0.05, 0.085), bh = H - lh, t = clamp(W * 0.06, 0.03, 0.045), r = 0.02, inner = mats.cup, dk = darkM(), BM = propMat();
  own(new RoundedBoxGeometry(W, 0.03, D, 3, 0.012).translate(0, 0.015, -D / 2), BM); // the floor
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(W, bh - 0.02, t, 3, Math.min(r, t / 2.1)).translate(0, 0.01 + (bh - 0.02) / 2, -D / 2 + s * (D / 2 - t / 2)), BM); own(new RoundedBoxGeometry(t, bh - 0.02, D - 2 * t + 0.004, 3, Math.min(r, t / 2.1)).translate(s * (W / 2 - t / 2), 0.01 + (bh - 0.02) / 2, -D / 2), BM); } // the walls
  own(new THREE.BoxGeometry(W - 2 * t, 0.004, D - 2 * t).translate(0, 0.032, -D / 2), inner); // the white liner floor
  for (const s of [-1, 1]) { own(new THREE.BoxGeometry(W - 2 * t, bh - 0.05, 0.003).translate(0, 0.03 + (bh - 0.05) / 2, -D / 2 + s * (D / 2 - t - 0.0015)), inner); own(new THREE.BoxGeometry(0.003, bh - 0.05, D - 2 * t - 0.006).translate(s * (W / 2 - t - 0.0015), 0.03 + (bh - 0.05) / 2, -D / 2), inner); } // and its walls
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new RoundedBoxGeometry(0.05, 0.008, 0.05, 2, 0.003).translate(sx * (W / 2 - 0.05), 0.004 - 0.004, -D / 2 + sz * (D / 2 - 0.05)), dk); // rubber feet, under the floor
  const hl = Math.min(0.2, D * 0.5), hy = bh * 0.72, X = kit(group, mats.trim); // a moulded handle along each end: a bar off the wall on two posts
  for (const s of [-1, 1]) { const x0 = s * (W / 2 + 0.028); X.rod(new V3(x0, hy, -D / 2 - hl / 2), new V3(x0, hy, -D / 2 + hl / 2), 0.011); for (const z of [-D / 2 - hl / 2, -D / 2 + hl / 2]) X.rod(new V3(s * (W / 2 - 0.004), hy, z), new V3(x0, hy, z), 0.012); }
  own(new THREE.CylinderGeometry(0.014, 0.016, 0.014, 20).rotateX(Math.PI / 2).translate(W / 2 - 0.07, 0.05, 0.006), dk); // the drain plug
  const lid = new THREE.Group(); lid.position.set(0, bh, -D); group.add(lid); const ld = meshIn(lid);
  ld(new RoundedBoxGeometry(W + 0.004, lh, D + 0.004, 4, Math.min(0.022, lh / 2.2)).translate(0, lh / 2, D / 2), BM); // the lid
  ld(new THREE.BoxGeometry(W - 2 * t, 0.003, D - 2 * t).translate(0, -0.0015, D / 2), inner); // its white underside
  if (W > 0.42) for (const s of [-1, 1]) ld(new THREE.CylinderGeometry(0.038, 0.034, 0.004, 28).translate(s * (W / 2 - 0.08), lh + 0.0005, D - 0.085), dk); // cup holders moulded in its top
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(0.05, 0.05, 0.012, 2, 0.004).translate(s * W * 0.3, bh - 0.02, 0.006), dk); ld(new RoundedBoxGeometry(0.05, 0.03, 0.01, 2, 0.004).translate(s * W * 0.3, lh * 0.5, D + 0.007), dk); } // the latches: a catch on the body, its keeper on the lid
  { const hw = Math.min(0.11, W * 0.2), kr = 0.008, kz = -D - kr * 0.6, steel = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.4, metalness: 0.5 }); // two hinges along the back: a leaf screwed to the wall and one to the lid, their knuckles turning on a pin at the lid's pivot
    for (const s of [-1, 1]) { const cx = s * (W / 2 - hw / 2 - 0.06), k = hw / 5;
      own(new RoundedBoxGeometry(hw, 0.04, 0.004, 2, 0.0015).translate(cx, bh - 0.022, -D - 0.002), steel); ld(new RoundedBoxGeometry(hw, Math.min(0.04, lh * 0.8), 0.004, 2, 0.0015).translate(cx, Math.min(0.02, lh * 0.4) + 0.002, -0.002), steel); // the leaves on the wall and the lid's back
      for (let n = 0; n < 5; n++) { const g = new THREE.CylinderGeometry(kr, kr, k - 0.0008, 16).rotateZ(Math.PI / 2); if (n % 2 === 0) own(g.translate(cx - hw / 2 + k * (n + 0.5), bh, kz), steel); else ld(g.translate(cx - hw / 2 + k * (n + 0.5), 0, kz + D), steel); } // the knuckles, body and lid in turn round one pin
      own(new THREE.CylinderGeometry(kr * 0.35, kr * 0.35, hw + 0.004, 8).rotateZ(Math.PI / 2).translate(cx, bh, kz), dk); } } // the pin ends
  group.userData.canopy = { set: (e) => { lid.rotation.x = -deg(85) * e; }, dur: 0.9 };
  group.userData.ctrlPt = new V3(0, bh + lh * 0.5, 0.004);
}
DETAIL.cooler = [MAT_ROW];

/* a home safe: a steel box with thick walls and a heavy door hinged at the left: a keypad up on it, a lever handle under that, two hinge
   barrels, locking bolts in its edge; felt inside, a shelf in a taller one. The hand turns the lever and pulls the door open on Play */
function safeGeo(group, W, D, H) {
  const own = meshIn(group), t = 0.035, dt = 0.05, felt = new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 0.95 }), dk = darkM(), st = steelM();
  own(new RoundedBoxGeometry(W, H, t, 3, 0.008).translate(0, H / 2, -D + t / 2), mats.foam); // the back
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(t, H, D - t - dt, 3, 0.008).translate(s * (W / 2 - t / 2), H / 2, -D + t + (D - t - dt) / 2), mats.foam); own(new RoundedBoxGeometry(W - 2 * t, t, D - t - dt, 3, 0.006).translate(0, s > 0 ? H - t / 2 : t / 2, -D + t + (D - t - dt) / 2), mats.foam); } // the sides, top and bottom
  own(new THREE.BoxGeometry(W - 2 * t, H - 2 * t, 0.003).translate(0, H / 2, -D + t + 0.0015), felt); own(new THREE.BoxGeometry(W - 2 * t, 0.003, D - t - dt).translate(0, t + 0.0015, -D + t + (D - t - dt) / 2), felt); // felt lining
  if (H > 0.45) { const sy = H > 0.8 ? [H * 0.36, H * 0.66] : [H * 0.5]; for (const y of sy) own(new THREE.BoxGeometry(W - 2 * t - 0.004, 0.012, D - t - dt - 0.02).translate(0, y, -D + t + (D - t - dt) / 2 - 0.008), mats.foam); } // shelves
  const hx = -W / 2 + 0.002, door = new THREE.Group(); door.position.set(hx, 0, 0); group.add(door); const dm = meshIn(door), dw = W - 0.006;
  dm(new RoundedBoxGeometry(dw, H - 0.006, dt, 3, 0.01).translate(dw / 2 + 0.001, H / 2, -dt / 2), mats.foam); // the door
  dm(new THREE.BoxGeometry(dw - 0.04, H - 0.05, 0.003).translate(dw / 2, H / 2, -dt - 0.0015), dk); // its inner plate
  const by = H > 0.5 ? [H * 0.25, H * 0.75] : [H * 0.5]; for (const y of by) dm(new THREE.CylinderGeometry(0.011, 0.011, 0.03, 16).rotateZ(Math.PI / 2).translate(dw - 0.015 + 0.012, y, -dt / 2), st); // bolts in its free edge, out into the frame
  for (const y of [0.06, H - 0.06]) own(new THREE.CylinderGeometry(0.009, 0.009, Math.min(0.08, H * 0.2), 16).translate(-W / 2 - 0.004, y, -0.008), st); // the hinge barrels
  const kx = dw * 0.68, ky = clamp(H > 0.8 ? H * 0.88 : H > 0.4 ? H * 0.55 : H * 0.62, 0.17, 1.25), kw = 0.075, kh = 0.1; // the keypad
  dm(new RoundedBoxGeometry(kw, kh, 0.01, 2, 0.004).translate(kx, ky, 0.005), dk);
  dm(new THREE.BoxGeometry(kw * 0.7, 0.016, 0.002).translate(kx, ky + kh * 0.32, 0.011), new THREE.MeshStandardMaterial({ color: 0x9fe0c8, emissive: 0x3aa58a, emissiveIntensity: 0.5 })); // its display
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) dm(new RoundedBoxGeometry(0.015, 0.011, 0.004, 1, 0.0015).translate(kx + (c - 1) * 0.02, ky + 0.012 - r * 0.016, 0.011), st);
  const ly = Math.max(0.07, ky - (H > 0.4 ? 0.13 : 0.1)), lx0 = kx - 0.035, lL = 0.1, lz = 0.044, lr = 0.009; // the lever handle under it: a hub, the lever off it toward the free edge, out from the door
  dm(new THREE.CylinderGeometry(0.024, 0.026, 0.016, 28).rotateX(Math.PI / 2).translate(lx0, ly, 0.008), st);
  dm(new THREE.CylinderGeometry(0.012, 0.012, lz, 18).rotateX(Math.PI / 2).translate(lx0, ly, lz / 2), st);
  dm(new THREE.CapsuleGeometry(lr, lL, 4, 14).rotateZ(Math.PI / 2).translate(lx0 + lL / 2, ly, lz), st);
  if (H > 0.8) group.userData.door = { g: door, max: deg(95), sign: -1, hinge: new V3(hx, 0, 0), hold: true, edge: new V3(hx + dw, H / 2, 0) };
  group.userData.handle = new V3(hx + lx0 + lL * 0.62, ly, lz); group.userData.handleAxis = 'x'; group.userData.handleR = lr;
  group.userData.ctrlPt = group.userData.handle.clone();
}
DETAIL.safe = [MAT_ROW];
/* a home dehumidifier: an upright box on four casters, the water tank drawn out of its lower front (a clear strip shows the level), the air out through a louvred grille on top, the controls at the top's front edge, a grip sunk in the top at the back, the intake grille behind */
function dehumGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, wy = 0.032, bh = H - wy, dk = darkM(), st = steelM(), cl = Object.assign(new THREE.MeshPhysicalMaterial({ roughness: 0.1, transmission: 0.7, thickness: 0.01 }), { color: 0x9fc6dd });
  own(new RoundedBoxGeometry(W, bh, D, 4, 0.03).translate(0, wy + bh / 2, cz), mats.foam); // the body
  const th = bh * 0.42; // the tank, its front face proud of the body by a seam's width
  own(new RoundedBoxGeometry(W - 0.03, th, 0.012, 3, 0.005).translate(0, wy + 0.02 + th / 2, 0.004), mats.foam);
  own(new THREE.BoxGeometry(W - 0.05, 0.004, 0.003).translate(0, wy + 0.02 + th + 0.004, 0.0015), dk); // the seam over it
  own(new RoundedBoxGeometry(0.03, th * 0.62, 0.003, 2, 0.001).translate(W * 0.33, wy + 0.02 + th * 0.48, 0.0115), cl); // the level window
  own(new RoundedBoxGeometry(W * 0.36, 0.022, 0.006, 2, 0.003).translate(0, wy + 0.02 + th - 0.03, 0.011), dk); // the finger pull
  const gw = W - 0.08, gd = D * 0.42, gz = cz - D * 0.02; // top: the louvres
  own(new RoundedBoxGeometry(gw, 0.004, gd, 2, 0.002).translate(0, H + 0.001, gz), dk);
  for (let i = 0; i < 9; i++) own(new THREE.BoxGeometry(gw - 0.01, 0.003, 0.004).translate(0, H + 0.004, gz - gd / 2 + 0.01 + (i * (gd - 0.02)) / 8), st);
  own(new RoundedBoxGeometry(W * 0.5, 0.004, D * 0.14, 2, 0.002).translate(0, H + 0.001, -0.022 - D * 0.07 + 0.012), dk); // the control strip at the front edge
  own(new THREE.PlaneGeometry(0.05, 0.02).rotateX(-Math.PI / 2).translate(-W * 0.12, H + 0.0035, -0.03), lcdTex('50%'));
  for (const x of [0.02, 0.05, 0.08]) own(new THREE.CylinderGeometry(0.006, 0.006, 0.003, 16).translate(x * (W / 0.36), H + 0.004, -0.03), st);
  own(new RoundedBoxGeometry(W * 0.4, 0.004, 0.035, 2, 0.002).translate(0, H + 0.001, -D + 0.04), dk); // the grip, sunk in the top at the back
  own(new RoundedBoxGeometry(W - 0.08, bh * 0.5, 0.003, 2, 0.001).translate(0, wy + bh * 0.55, -D - 0.0012), dk); // the intake grille, behind
  for (let i = 0; i < 14; i++) own(new THREE.BoxGeometry(W - 0.09, 0.004, 0.003).translate(0, wy + bh * 0.3 + 0.008 + (i * (bh * 0.5 - 0.016)) / 13, -D - 0.0027), st); // its bars
  for (const sx of [-1, 1]) for (const z of [-0.03, -D + 0.03]) { own(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 12).translate(sx * (W / 2 - 0.035), wy - 0.004, z), dk); own(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 16).rotateZ(Math.PI / 2).translate(sx * (W / 2 - 0.035), 0.014, z), dk); } // the casters
  group.userData.ctrlPt = new V3(0.05 * (W / 0.36), H + 0.004, -0.03);
}
DETAIL.dehum = [MAT_ROW];
/* room heaters (style): an oil-filled radiator on casters, a column radiator stood by the wall, a round kerosene stove */
function heaterGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, dk = darkM(), st = steelM(), M = gMats(), sty = S.style || 'oil', wh = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.4 });
  if (sty === 'oil') { // fins hung between two manifolds, the control box at the right end, a T-foot with casters under each end
    const cw = 0.11, fw = W - cw, N = Math.max(5, Math.round(fw / 0.052)), p = fw / N, y0 = 0.1, fh = H - y0 - 0.01, x0 = -W / 2;
    for (let i = 0; i < N; i++) own(new RoundedBoxGeometry(p * 0.62, fh, D * 0.62, 3, Math.min(p * 0.3, 0.012)).translate(x0 + p * (i + 0.5), y0 + fh / 2, cz), mats.foam);
    for (const y of [y0 + 0.05, y0 + fh - 0.05]) own(new THREE.CylinderGeometry(0.018, 0.018, fw, 16).rotateZ(Math.PI / 2).translate(x0 + fw / 2, y, cz), mats.foam); // the manifolds through them
    const bx = x0 + fw + cw / 2; own(new RoundedBoxGeometry(cw, fh * 0.42, D * 0.55, 3, 0.012).translate(bx, y0 + fh - fh * 0.21, cz), mats.foam); // the control box
    own(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 20).translate(bx, H + 0.006 - 0.01, cz + D * 0.1), dk); own(new THREE.CylinderGeometry(0.013, 0.013, 0.012, 20).translate(bx, H + 0.006 - 0.01, cz - D * 0.12), dk); // its dials, on top
    own(new THREE.CircleGeometry(0.004, 12).translate(bx, y0 + fh * 0.7, cz + D * 0.275 + 0.001), M.lit); // the on light
    for (const fx of [x0 + p * 1.5, x0 + fw - p * 1.5]) { own(new RoundedBoxGeometry(0.03, 0.03, D, 2, 0.01).translate(fx, y0 - 0.015, cz), dk); for (const z of [-0.025, -D + 0.025]) { own(new THREE.CylinderGeometry(0.006, 0.006, 0.04, 10).translate(fx, y0 - 0.05, z), dk); own(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 16).rotateZ(Math.PI / 2).translate(fx, 0.02, z), dk); } } // feet and casters
    group.userData.ctrlPt = new V3(bx, H + 0.002, cz + D * 0.1);
  } else if (sty === 'column') { // twin tubes in sections between a top and a bottom header, a foot at each end, the thermostat valve at the left
    const y0 = 0.12, ch = H - y0 - 0.01, N = Math.max(3, Math.round((W - 0.02) / 0.05)), p = (W - 0.02) / N, x0 = -W / 2 + 0.01;
    for (let i = 0; i < N; i++) for (const dz of [-1, 1]) own(new THREE.CylinderGeometry(0.013, 0.013, ch - 0.06, 12).translate(x0 + p * (i + 0.5), y0 + ch / 2, cz + dz * D * 0.22), mats.foam);
    for (let i = 0; i < N; i++) for (const y of [y0 + 0.025, y0 + ch - 0.025]) own(new RoundedBoxGeometry(p * 0.86, 0.05, D * 0.85, 3, 0.012).translate(x0 + p * (i + 0.5), y, cz), mats.foam); // the knuckles joining them
    for (const y of [y0 + 0.025, y0 + ch - 0.025]) own(new THREE.CylinderGeometry(0.014, 0.014, W - 0.02, 12).rotateZ(Math.PI / 2).translate(0, y, cz), mats.foam);
    for (const sx of [-1, 1]) { const fx = sx * (W / 2 - p * 1.2); own(new RoundedBoxGeometry(0.03, y0 + 0.02, 0.03, 2, 0.008).translate(fx, (y0 + 0.02) / 2, cz), mats.foam); own(new RoundedBoxGeometry(0.05, 0.01, D * 0.9, 2, 0.004).translate(fx, 0.005, cz), mats.foam); } // the feet
    const vx = -W / 2 - 0.035, vy = y0 + 0.025; own(new THREE.CylinderGeometry(0.008, 0.008, 0.04, 12).rotateZ(Math.PI / 2).translate(-W / 2 - 0.012, vy, cz), st); own(new THREE.CylinderGeometry(0.009, 0.009, vy, 12).translate(vx, vy / 2, cz), st); // the pipe in and down to the floor
    own(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 16).translate(vx, vy + 0.02, cz), st); own(new THREE.CylinderGeometry(0.022, 0.024, 0.055, 24).translate(vx, vy + 0.06, cz), wh); // the valve, its thermostat head
  } else { // the round kerosene stove: a base with the tank, the wire guard round the glowing burner, a lid with a grille, a carry handle
    const R = Math.min(W, D) / 2, bh = H * 0.22, gh = H * 0.56, lid = H - bh - gh;
    own(new THREE.CylinderGeometry(R, R * 1.02, bh, 48).translate(0, bh / 2, cz), mats.foam); // the base (the tank in it)
    own(new THREE.CylinderGeometry(R * 0.55, R * 0.55, gh, 32).translate(0, bh + gh / 2, cz), new THREE.MeshStandardMaterial({ color: 0xffc070, emissive: 0xff6a10, emissiveIntensity: 1.6, roughness: 0.6 })); // the burner, glowing
    own(new THREE.CylinderGeometry(R * 0.85, R * 0.85, gh, 48, 1, true).translate(0, bh + gh / 2, cz), new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5, metalness: 0.4, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); // the guard
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; own(new THREE.CylinderGeometry(0.003, 0.003, gh, 6).translate(Math.cos(a) * R * 0.85, bh + gh / 2, cz + Math.sin(a) * R * 0.85), st); } // the guard's wires
    own(new THREE.CylinderGeometry(R * 0.9, R * 0.9, lid, 48).translate(0, bh + gh + lid / 2, cz), mats.foam); // the lid
    for (const rr of [0.25, 0.45, 0.65]) own(new THREE.TorusGeometry(R * rr, 0.004, 6, 40).rotateX(Math.PI / 2).translate(0, H + 0.001, cz), dk); // its grille
    const hk = kit(group, st); hk.rod(new V3(-R * 0.5, H, cz), new V3(-R * 0.4, H + 0.06, cz), 0.005); hk.rod(new V3(-R * 0.4, H + 0.06, cz), new V3(R * 0.4, H + 0.06, cz), 0.005); hk.rod(new V3(R * 0.4, H + 0.06, cz), new V3(R * 0.5, H, cz), 0.005); // the carry handle
    own(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 20).rotateX(Math.PI / 2).translate(R * 0.45, bh * 0.55, cz + R * 0.88), dk); // the wick knob, on the base's front
    own(new RoundedBoxGeometry(0.04, 0.02, 0.006, 2, 0.002).translate(-R * 0.4, bh * 0.55, cz + R * 0.92), dk); // the fuel gauge
  }
}
DETAIL.heater = [MAT_ROW];

/* barbecue grills. A kettle grill: a round enamelled bowl on three legs (wheels on two), an ash pan under it, a triangle shelf, a domed lid
   with a vent and a handle up its front, a grate inside. A gas grill: a cart (a cabinet, side shelves), the firebox, a round-topped hood
   hinged at the back with a long bar handle at its front, knobs on the control panel. The hand takes the lid's handle and lifts it on Play */
function bbqGeo(group, W, D, H) {
  const own = meshIn(group), st = steelM(), dk = darkM(), X = kit(group, st), Xd = kit(group, dk), gas = (S.style || 'kettle') === 'gas';
  if (!gas) {
    const R = Math.min(W, D) / 2 - 0.02, cz = -D / 2, lh = R * 0.75, by = H - lh - 0.04, bd = R * 0.82; // the bowl's rim at by, its depth bd
    const prof = []; for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI / 2; prof.push(new V2r(R * Math.sin(a) + 0.0001, by - bd * Math.cos(a))); }
    own(new THREE.LatheGeometry(prof, 56).translate(0, 0, cz), mats.foam); own(new THREE.LatheGeometry(prof.map((p) => new V2r(Math.max(0.0001, p.x - 0.004), p.y + 0.002)).reverse(), 56).translate(0, 0, cz), dk); // the bowl, black inside
    own(new THREE.TorusGeometry(R, 0.006, 8, 56).rotateX(Math.PI / 2).translate(0, by, cz), mats.foam); // its rolled rim
    const G = kit(group, st); for (let i = -6; i <= 6; i++) { const x = (i / 7) * R * 0.92, hw = Math.sqrt(Math.max(0, (R * 0.92) ** 2 - x * x)); if (hw > 0.02) G.rod(new V3(x, by - 0.08, cz - hw), new V3(x, by - 0.08, cz + hw), 0.003); } own(new THREE.TorusGeometry(R * 0.92, 0.004, 6, 48).rotateX(Math.PI / 2).translate(0, by - 0.08, cz), st); // the cooking grate
    for (const s of [-1, 1]) { const x = s * (R + 0.035); X.rod(new V3(x, by - 0.045, cz - 0.07), new V3(x, by - 0.045, cz + 0.07), 0.008); for (const z of [cz - 0.07, cz + 0.07]) X.rod(new V3(s * (R - 0.01), by - 0.045, z), new V3(x, by - 0.045, z), 0.006); } // side handles on the bowl
    const legs = [[0, 1], [deg(120), 0], [deg(240), 0]].map(([a, wheel]) => ({ a: a + Math.PI, wheel })); // one leg at the front, two at the back with wheels
    const ly = by - bd * 0.72, lr = R * 0.66, ty = 0.24;
    for (const L of legs) { const top = new V3(Math.sin(L.a) * lr, ly, cz - Math.cos(L.a) * lr), foot = new V3(Math.sin(L.a) * (lr + 0.1), L.wheel ? 0.075 : 0.02, cz - Math.cos(L.a) * (lr + 0.1)); Xd.rod(top, foot, 0.011); if (L.wheel) { own(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 24).rotateZ(Math.PI / 2).translate(foot.x + Math.sign(foot.x) * 0.03, 0.075, foot.z), dk); X.rod(new V3(foot.x, 0.075, foot.z), new V3(foot.x + Math.sign(foot.x) * 0.045, 0.075, foot.z), 0.006); } else own(new THREE.SphereGeometry(0.018, 14, 10).scale(1, 0.6, 1).translate(foot.x, 0.011, foot.z), dk); }
    const at = (L, y) => { const t = (ly - y) / (ly - (L.wheel ? 0.075 : 0.02)), r = lr + 0.1 * t; return new V3(Math.sin(L.a) * r, y, cz - Math.cos(L.a) * r); };
    const tri = legs.map((L) => at(L, ty)); for (let i = 0; i < 3; i++) Xd.rod(tri[i], tri[(i + 1) % 3], 0.007); // the triangle shelf between the legs
    const ap = R * 0.42; own(new THREE.LatheGeometry([new V2r(0.0001, ly - 0.1), new V2r(ap, ly - 0.09), new V2r(ap + 0.01, ly - 0.03)], 32).translate(0, 0, cz), st); Xd.rod(new V3(0, ly - 0.03, cz), new V3(0, prof[2].y, cz), 0.006); // the ash pan, hung from the bowl's bottom
    const lid = new THREE.Group(); lid.position.set(0, by, cz - R); group.add(lid); const ld = meshIn(lid); // hinged at the back of the rim
    const lp = []; for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI / 2; lp.push(new V2r(R * Math.cos(a) + 0.0001, lh * Math.sin(a))); }
    ld(new THREE.LatheGeometry(lp.slice().reverse(), 56).translate(0, 0, R), mats.foam); ld(new THREE.LatheGeometry(lp.map((p) => new V2r(Math.max(0.0001, p.x - 0.004), p.y - 0.003)), 56).translate(0, 0, R), dk); // the dome, black inside
    ld(new THREE.CylinderGeometry(0.045, 0.05, 0.012, 24).translate(0, lh + 0.004, R), st); // the vent on its top
    const ha = deg(52), hzp = R + R * Math.cos(ha), hyp = lh * Math.sin(ha), hl = 0.13, ho = 0.045, nx = Math.cos(ha) * lh, ny = Math.sin(ha) * R, nn = Math.hypot(nx, ny), n = new V3(0, nx / nn, ny / nn); // the handle: a bar across the dome's front, out from it on two posts
    const hb = new V3(0, hyp, hzp).addScaledVector(n, ho), Xl = kit(lid, dk); Xl.rod(hb.clone().add(new V3(-hl / 2, 0, 0)), hb.clone().add(new V3(hl / 2, 0, 0)), 0.013); for (const s of [-1, 1]) kit(lid, st).rod(new V3(s * hl * 0.42, hyp, hzp).addScaledVector(n, -0.004), new V3(s * hl * 0.42, hb.y, hb.z), 0.006);
    group.userData.door = { g: lid, max: deg(80), axis: 'x', sign: -1, hinge: new V3(0, by, cz - R), hold: true };
    group.userData.handle = hb.clone().add(lid.position); group.userData.handleAxis = 'x'; group.userData.handleR = 0.013;
    group.userData.ctrlPt = group.userData.handle.clone();
    return;
  }
  const sw = Math.min(0.28, W * 0.2), fw = W - 2 * sw, ch = clamp(H * 0.68, 0.6, 0.85), fd = D - 0.07, fz = -0.05, zb = fz - fd; // the cart up to ch, the firebox over it, front at fz
  Xd.box(fw - 0.02, ch - 0.12, fd - 0.04, 0, 0.12 + (ch - 0.12) / 2, fz - fd / 2 - 0.01, 0, 0.01); // the cabinet
  for (const s of [-1, 1]) { kit(group, mats.foam).box(fw / 2 - 0.016, ch - 0.16, 0.014, s * (fw / 4 - 0.002), 0.13 + (ch - 0.16) / 2, fz - 0.0225, 0, 0.004); X.rod(new V3(s * 0.04, ch - 0.12, fz + 0.012), new V3(s * 0.04, 0.24, fz + 0.012), 0.007); for (const y of [ch - 0.12, 0.24]) X.rod(new V3(s * 0.04, y, fz - 0.016), new V3(s * 0.04, y, fz + 0.012), 0.005); } // its two doors flush on the cabinet's front, an upright pull each
  for (const sx of [-1, 1]) for (const sz of [0, 1]) { const x = sx * (fw / 2 - 0.04), z = sz ? zb + 0.06 : fz - 0.04; Xd.box(0.04, 0.07, 0.04, x, 0.085, z, 0, 0.006); own(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 20).rotateZ(Math.PI / 2).translate(x, 0.045, z), dk); } // casters
  const fb = 0.16; kit(group, mats.foam).box(fw, fb, fd, 0, ch + fb / 2, fz - fd / 2, 0, 0.012); // the firebox
  kit(group, dk).box(fw - 0.04, 0.003, fd - 0.04, 0, ch + fb + 0.0015, fz - fd / 2); // dark inside, seen with the hood up
  const G = kit(group, st); for (let i = 0; i < 9; i++) { const x = -fw / 2 + 0.05 + i * (fw - 0.1) / 8; G.rod(new V3(x, ch + fb + 0.007, fz - 0.04), new V3(x, ch + fb + 0.007, zb + 0.04), 0.004); } // the grates, resting on the firebox floor
  for (const s of [-1, 1]) { const x = s * (fw / 2 + sw / 2); kit(group, st).box(sw, 0.025, fd - 0.04, x, ch + fb - 0.0125, fz - fd / 2, 0, 0.006); Xd.box(0.03, ch + fb - 0.03, 0.03, s * (fw / 2 + 0.015), (ch + fb - 0.03) / 2, zb + 0.08, 0, 0.004); } // the side shelves (a bracket under each)
  const pz = fz + 0.035; kit(group, st).box(fw, 0.09, 0.035, 0, ch + 0.045, fz + 0.0175 - 0.001, 0, 0.006); // the control panel
  for (let i = 0; i < 4; i++) { const x = -fw * 0.36 + i * fw * 0.24; own(new THREE.CylinderGeometry(0.022, 0.024, 0.03, 24).rotateX(Math.PI / 2).translate(x, ch + 0.045, pz + 0.015), dk); }
  const hood = new THREE.Group(); hood.position.set(0, ch + fb, zb); group.add(hood); const hm = meshIn(hood), hr = Math.min(0.24, (H - ch - fb) - 0.01); // hinged at the back of the firebox
  const pts = [[0, 0]]; for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI; pts.push([fd / 2 - Math.cos(a) * fd / 2, Math.sin(a) * hr]); } pts.push([fd, 0]);
  hm(profX(pts.map(([z, y]) => [z, y]), fw), mats.foam); // the hood
  hm(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 24).rotateX(Math.PI / 2 - deg(30)).translate(0, hr * 0.78, fd * 0.5 + fd * 0.34), st); // the thermometer
  const hzh = fd - 0.012, hyh = hr * 0.42, ho = 0.055, Xh = kit(hood, st); Xh.rod(new V3(-fw * 0.38, hyh, hzh + ho), new V3(fw * 0.38, hyh, hzh + ho), 0.013); for (const s of [-1, 1]) Xh.rod(new V3(s * fw * 0.36, hyh, hzh - 0.01), new V3(s * fw * 0.36, hyh, hzh + ho), 0.009); // the bar handle along its front
  group.userData.door = { g: hood, max: deg(80), axis: 'x', sign: -1, hinge: new V3(0, ch + fb, zb), hold: true };
  group.userData.handle = new V3(0.06, ch + fb + hyh, zb + hzh + ho); group.userData.handleAxis = 'x'; group.userData.handleR = 0.013;
  group.userData.ctrlPt = group.userData.handle.clone();
}
DETAIL.bbq = [MAT_ROW];

/* fish tanks: a round glass bowl (coloured gravel in it), a small glass tank with a black rim and a lid light, a big tank on its cabinet
   with a hood. Water, gravel, a few plants and fish in each */
function fishM() { return { water: new THREE.MeshPhysicalMaterial({ color: 0x8fd0ee, roughness: 0.05, transparent: true, opacity: 0.26, depthWrite: false }), gravel: new THREE.MeshStandardMaterial({ color: 0xcdbd9c, roughness: 0.95 }), leaf: new THREE.MeshStandardMaterial({ color: 0x3f8f4a, roughness: 0.7, side: THREE.DoubleSide }), fish: new THREE.MeshStandardMaterial({ color: 0xff8a2a, roughness: 0.4 }), fish2: new THREE.MeshStandardMaterial({ color: 0x3a7bd5, roughness: 0.4 }) }; }
function fishIn(own, F, x, y, z, s, m) { own(new THREE.SphereGeometry(s, 14, 10).scale(1, 0.55, 0.34).translate(x, y, z), m); own(new THREE.ConeGeometry(s * 0.45, s * 0.6, 8).rotateZ(Math.PI / 2).scale(1, 1, 0.3).translate(x - s * 1.2, y, z), m); }
function weedIn(own, F, x, y, z, h, n = 4) { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, w = h * 0.12; own(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0).rotateY(a).rotateZ(Math.sin(a * 3) * 0.12).translate(x, y, z), F.leaf); } }
function fishtankGeo(group, W, D, H) {
  const own = meshIn(group), F = fishM(), st = S.style || 'rect', dk = darkM();
  if (st === 'bowl') {
    const R = W / 2, cz = -D / 2, cy = H * 0.5, ry = H * 0.5 / 0.92, mo = R * 0.62; // a sphere cut flat at the base and open at the top
    const pts = []; for (let i = 0; i <= 28; i++) { const y = i / 28 * H, dy = (y - cy) / ry, r = Math.max(R * Math.sqrt(Math.max(0, 1 - dy * dy)), 0); pts.push(new V2r(y >= H - 0.001 ? mo : Math.max(r, i === 0 ? R * 0.5 : 0.001), y)); }
    pts[0] = new V2r(0.0001, 0); pts.splice(1, 0, new V2r(R * 0.5, 0)); const top = pts[pts.length - 1]; top.x = mo; pts.push(new V2r(mo + 0.006, H)); // a lip at the mouth
    own(new THREE.LatheGeometry(pts, 64).translate(0, 0, cz), mats.glass);
    const wl = H * 0.78, wp = pts.filter((p) => p.y <= wl).map((p) => new V2r(Math.max(0.0001, p.x - 0.004), Math.max(0.003, p.y))); wp.push(new V2r(0.0001, wl));
    own(new THREE.LatheGeometry(wp, 64).translate(0, 0, cz), F.water);
    own(new THREE.CylinderGeometry(R * 0.6, R * 0.5, H * 0.1, 40).translate(0, 0.004 + H * 0.05, cz), mats.foam); // coloured gravel
    weedIn(own, F, -R * 0.25, H * 0.1, cz - R * 0.1, H * 0.42); fishIn(own, F, R * 0.15, H * 0.45, cz + R * 0.05, Math.max(0.012, R * 0.13), F.fish);
    return;
  }
  const big = st === 'big', sh = big ? clamp(H - 0.55, 0.55, 0.9) : 0, th = H - sh - (big ? 0.06 : 0.025), y0 = sh, cz = -D / 2, g = 0.006; // a stand under the big one; the glass box th tall; a hood or a lid light over it
  if (big) { // the cabinet stand
    kit(group, mats.foam).box(W, sh - 0.02, D, 0, (sh - 0.02) / 2 + 0.02, cz, 0, 0.006); kit(group, dk).box(W - 0.02, 0.02, D - 0.04, 0, 0.01, cz);
    for (const s of [-1, 1]) { kit(group, mats.trim).box(W / 2 - 0.012, sh - 0.07, 0.006, s * (W / 4 - 0.002), sh / 2 + 0.005, 0.003, 0, 0.002); kit(group, steelM()).rod(new V3(s * 0.04, sh * 0.55, 0.004), new V3(s * 0.04, sh * 0.55 + 0.1, 0.004), 0.005); }
  }
  const rim = big ? mats.foam : dk, rt = 0.016; // the black (or coloured) rim round its top and bottom
  kit(group, rim).box(W, rt, D, 0, y0 + rt / 2, cz, 0, 0.003); kit(group, rim).box(W, rt, D, 0, y0 + th - rt / 2, cz, 0, 0.003);
  for (const s of [-1, 1]) { own(new THREE.BoxGeometry(W - 0.004, th - 2 * rt, g).translate(0, y0 + th / 2, cz + s * (D / 2 - g / 2 - 0.002)), mats.glass); own(new THREE.BoxGeometry(g, th - 2 * rt, D - 0.004 - 2 * g).translate(s * (W / 2 - g / 2 - 0.002), y0 + th / 2, cz), mats.glass); } // the glass
  own(new THREE.BoxGeometry(W - 0.03, th * 0.84 - rt, D - 0.03).translate(0, y0 + rt + (th * 0.84 - rt) / 2, cz), F.water);
  own(new THREE.BoxGeometry(W - 0.03, th * 0.1, D - 0.03).translate(0, y0 + rt + th * 0.05, cz), F.gravel);
  const n = Math.max(2, Math.round(W / 0.25)); for (let i = 0; i < n; i++) weedIn(own, F, -W / 2 + (W * (i + 0.5)) / n + (i % 2 ? 0.02 : -0.02), y0 + rt + th * 0.1, cz - D * 0.22 + (i % 2) * D * 0.12, th * (0.4 + 0.25 * ((i * 7) % 3) / 2));
  const nf = big ? 5 : 2, fs = big ? 0.03 : 0.016; for (let i = 0; i < nf; i++) fishIn(own, F, -W * 0.3 + (W * 0.6 * i) / Math.max(1, nf - 1), y0 + th * (0.35 + 0.3 * ((i * 5) % 3) / 2), cz + D * (0.15 - 0.1 * (i % 2)), fs, i % 2 ? F.fish2 : F.fish);
  if (big) kit(group, mats.foam).box(W, 0.06 - 0.004, D, 0, H - 0.03, cz, 0, 0.006); // the hood

  else { kit(group, dk).box(W * 0.9, 0.012, D * 0.55, 0, y0 + th + 0.006, cz, 0, 0.003); for (const s of [-1, 1]) kit(group, dk).box(0.012, 0.012, D * 0.55, s * W * 0.43, y0 + th + 0.018, cz, 0, 0.003); own(new THREE.BoxGeometry(W * 0.86, 0.003, D * 0.3).translate(0, y0 + th + 0.0135, cz), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.6 })); } // the lid light on a low frame
}
DETAIL.fishtank = [];

/* calendars: a desk calendar (a card tent, the pages on its front on a spiral along the top) and a wall calendar (a picture page over the
   month, the spiral in the middle, hung by a loop at the top). Your picture shows on the picture part; Play turns a page */
let CAL_TEX = null;
function calTex() {
  if (CAL_TEX) return CAL_TEX;
  const c = document.createElement('canvas'); c.width = 560; c.height = 400; const x = c.getContext('2d');
  x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, 560, 400); x.fillStyle = '#2a2b2e'; x.font = '600 26px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  'SMTWTFS'.split('').forEach((d, i) => { x.fillStyle = i === 0 ? '#d8342c' : '#55575c'; x.fillText(d, 40 + i * 80, 34); });
  x.font = '500 30px sans-serif'; for (let d = 1, i = 2; d <= 31; d++, i++) { const col = i % 7, row = Math.floor(i / 7); x.fillStyle = col === 0 ? '#d8342c' : '#2a2b2e'; x.fillText(String(d), 40 + col * 80, 92 + row * 60); }
  x.strokeStyle = '#d9d9d4'; x.lineWidth = 2; for (let r = 0; r <= 5; r++) { x.beginPath(); x.moveTo(8, 62 + r * 60); x.lineTo(552, 62 + r * 60); x.stroke(); }
  CAL_TEX = new THREE.CanvasTexture(c); CAL_TEX.colorSpace = THREE.SRGBColorSpace; CAL_TEX.anisotropy = 4; return CAL_TEX;
}
let CAL_PIC = null;
function calPic() { // the month's picture till you put your own: a plain landscape (sky, sun, hills, a lake)
  if (CAL_PIC) return CAL_PIC;
  const c = document.createElement('canvas'); c.width = 512; c.height = 340; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, '#9cc9ea'); g.addColorStop(0.6, '#e8f1f6'); x.fillStyle = g; x.fillRect(0, 0, 512, 340);
  x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(380, 90, 34, 0, Math.PI * 2); x.fill();
  const hill = (col, y0, a, f) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, 340); for (let i = 0; i <= 512; i += 8) x.lineTo(i, y0 - a * Math.sin(i / f) - a * 0.5 * Math.sin(i / (f * 0.37))); x.lineTo(512, 340); x.fill(); };
  hill('#8fb39a', 210, 34, 70); hill('#5f8f6e', 250, 24, 52); x.fillStyle = '#7fb2cf'; x.fillRect(0, 285, 512, 55);
  CAL_PIC = new THREE.CanvasTexture(c); CAL_PIC.colorSpace = THREE.SRGBColorSpace; return CAL_PIC;
}
function calPicMat(w, h) { return (typeof userImgMat === 'function' && userImgMat('frame', w, h)) || new THREE.MeshStandardMaterial({ map: calPic(), roughness: 0.9 }); }
function calPage(g, w, h, picH, mat, z0 = 0) { // a page in the xy plane, its top edge at y = 0, hanging down: a picture over the month grid, a coloured band between
  const own = meshIn(g), pm = mats.paper, gm = new THREE.MeshStandardMaterial({ map: calTex(), roughness: 0.9 }), bh = Math.min(0.02, h * 0.07), gh = h - picH - bh;
  own(new THREE.BoxGeometry(w, h, 0.0012).translate(0, -h / 2, z0), pm);
  if (picH > 0) own(new THREE.PlaneGeometry(w - 0.01, picH - 0.008).translate(0, -0.004 - (picH - 0.008) / 2, z0 + 0.0007), mat);
  own(new THREE.BoxGeometry(w - 0.01, bh, 0.0008).translate(0, -picH - bh / 2, z0 + 0.0008), mats.foam); // the month's band, in the product colour
  own(new THREE.PlaneGeometry(w - 0.012, gh - 0.008).translate(0, -picH - bh - (gh - 0.008) / 2, z0 + 0.0007), gm);
}
function spiralIn(own, w, y, z, r = 0.004) { const n = Math.max(6, Math.round(w / 0.009)), m = mats.frame; for (let i = 0; i < n; i++) own(new THREE.TorusGeometry(r, 0.0008, 5, 12).rotateY(Math.PI / 2).translate(-w / 2 + (w * (i + 0.5)) / n, y, z), m); }
function calendarGeo(group, W, D, H) {
  const own = meshIn(group), wall = (S.style || 'desk') === 'wall';
  if (wall) {
    const ph = H * 0.5, cz = -D + 0.002; // the picture page above the spiral, the month below it
    const up = new THREE.Group(); up.position.set(0, H, 0); group.add(up); calPage(up, W, ph, ph - 0.004, calPicMat(W - 0.01, ph - 0.012), cz);
    const low = new THREE.Group(); low.position.set(0, ph, 0); group.add(low); calPage(low, W, ph, 0, null, cz + 0.002);
    spiralIn(own, W * 0.92, ph, cz + 0.002); own(new THREE.TorusGeometry(0.012, 0.0012, 6, 20).translate(0, H + 0.01, cz), mats.frame); own(new THREE.CylinderGeometry(0.0025, 0.0025, 0.02, 10).rotateX(Math.PI / 2).translate(0, H + 0.02, cz - 0.004), mats.frame); // the loop and the nail
    group.userData.canopy = { set: (e) => { low.rotation.x = -Math.PI * 0.96 * e; low.position.z = 0.004 * e; }, dur: 0.9 };
    return;
  }
  const h = H - 0.006, s = D / 2 - 0.004, a = Math.atan2(s, h), L = Math.hypot(s, h), bw = W, cz = -D / 2; // the tent: two boards from the ridge to the table
  const ridge = new THREE.Group(); ridge.position.set(0, H - 0.004, cz); group.add(ridge);
  for (const sd of [1, -1]) { const b = new THREE.Group(); b.rotation.x = -sd * a; ridge.add(b); meshIn(b)(new RoundedBoxGeometry(bw, L, 0.003, 2, 0.001).translate(0, -L / 2, sd * 0.0015), mats.foam); }
  const front = new THREE.Group(); front.rotation.x = -a; ridge.add(front); const pw = bw - 0.012, pl = L - 0.012;
  calPage(front, pw, pl, pl * 0.4, calPicMat(pw - 0.01, pl * 0.4 - 0.008), 0.0045); // the top page
  const turn = new THREE.Group(); turn.rotation.x = -a; ridge.add(turn); calPage(turn, pw, pl, pl * 0.4, calPicMat(pw - 0.01, pl * 0.4 - 0.008), 0.0062); // the page turned on Play
  spiralIn(meshIn(ridge), bw * 0.9, 0, 0, 0.005);
  group.userData.canopy = { set: (e) => { turn.rotation.x = -a - (2 * Math.PI - 2 * a) * e * 0.985; }, dur: 1 };
}
DETAIL.calendar = [];

NEWK.add('cooler'); NEWK.add('safe'); NEWK.add('dehum'); NEWK.add('heater'); NEWK.add('bbq'); NEWK.add('fishtank'); NEWK.add('calendar');
Object.assign(NEWGEO, { cooler: coolerGeo, safe: safeGeo, dehum: dehumGeo, heater: heaterGeo, bbq: bbqGeo, fishtank: fishtankGeo, calendar: calendarGeo });
