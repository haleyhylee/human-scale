/* ---- Pilates equipment, foam rollers, towels, Christmas trees, a tower of gift boxes ---- */
const pRB = (own) => (w, h, d, x, y, z, m, r = 0.02) => own(new RoundedBoxGeometry(w, h, d, 3, Math.max(0.0005, Math.min(r, w / 2, h / 2, d / 2) * 0.98)).translate(x, y, z), m);
const helixGeo = (a, b, r, coils, wire) => { // a coil spring from a to b
  const d = b.clone().sub(a), L = d.length(), u = d.clone().normalize(), t = Math.abs(u.y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0), e1 = new V3().crossVectors(u, t).normalize(), e2 = new V3().crossVectors(u, e1), pts = [];
  const n = Math.max(24, Math.round(coils * 12)); for (let i = 0; i <= n; i++) { const s = i / n, ang = s * coils * Math.PI * 2; pts.push(a.clone().addScaledVector(u, s * L).addScaledVector(e1, Math.cos(ang) * r).addScaledVector(e2, Math.sin(ang) * r)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 6, false); };

/* Pilates: a reformer (an aluminium frame, wooden end caps, the padded carriage with headrest and shoulder blocks on its springs, a raised
   footbar, the standing platform, risers with ropes at the head end), a cadillac (a wooden table under a steel trapeze frame: a trapeze bar,
   fuzzy loops, a push-through bar and a roll-down bar on springs), a ladder barrel (a padded barrel on plywood sides, a ladder of dowels,
   the two joined by a sliding base) */
function pilatesGeo(group, W, D, H) {
  const own = meshIn(group), rb = pRB(own), cz = -D / 2, st = S.style || 'reformer', pad = mats.foam;
  const wood = new THREE.MeshStandardMaterial({ color: 0xd8b585, roughness: 0.55 }), ply = new THREE.MeshStandardMaterial({ color: 0xe6cfa6, roughness: 0.6 }), al = new THREE.MeshStandardMaterial({ color: 0xc9cccf, metalness: 0.75, roughness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.6 }), steel = new THREE.MeshStandardMaterial({ color: 0xb9bdc1, metalness: 0.8, roughness: 0.25 }), strap = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.85 });
  const rod = (a, b, r, m) => own(cylAt(a, b, r, r, 12), m);
  if (st === 'cadillac') {
    const th = Math.min(0.66, H * 0.32), lg = 0.08, x1 = W / 2 - 0.05, z1 = D / 2 - 0.05;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb(lg, th - 0.08, lg, sx * x1, (th - 0.08) / 2, cz + sz * z1, wood, 0.01); // the table's legs
    for (const sz of [-1, 1]) rb(W - 0.02, 0.12, 0.04, 0, th - 0.14, cz + sz * (D / 2 - 0.03), wood, 0.01); for (const sx of [-1, 1]) rb(0.04, 0.12, D - 0.02, sx * (W / 2 - 0.03), th - 0.14, cz, wood, 0.01); // the apron
    rb(W - 0.02, 0.025, D - 0.02, 0, th - 0.0925, cz, wood, 0.006); for (const sx of [-1, 1]) rb(W / 2 - 0.03, 0.08, D - 0.03, sx * (W / 4 - 0.002), th - 0.04, cz, pad, 0.03); // the deck and its two mats
    const fx = W / 2 - 0.02, fz = D / 2 - 0.02, s = 0.045; // the trapeze frame: square steel posts at the corners, rails round the top, two cross bars
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb(s, H - th + 0.16, s, sx * fx, th - 0.16 + (H - th + 0.16) / 2, cz + sz * fz, steel, 0.006);
    for (const sz of [-1, 1]) rb(W, s, s, 0, H - s / 2, cz + sz * fz, steel, 0.006); for (const sx of [-1, 1]) rb(s, s, D, sx * fx, H - s / 2, cz, steel, 0.006);
    for (const x of [-0.4, 0.35]) rb(s, s, D, x, H - s / 2, cz, steel, 0.006);
    const tY = H - 0.8; for (const sz of [-1, 1]) { rod(new V3(0.35, H - s, cz + sz * 0.3), new V3(0.35, tY, cz + sz * 0.3), 0.008, strap); } own(new THREE.CylinderGeometry(0.018, 0.018, 0.66, 16).rotateX(Math.PI / 2).translate(0.35, tY, cz), wood); // the trapeze bar on its straps
    for (const sz of [-1, 1]) { const z = cz + sz * 0.14, y = H - 0.5; rod(new V3(-0.4, H - s, z), new V3(-0.4, y + 0.09, z), 0.007, strap); own(new THREE.TorusGeometry(0.075, 0.03, 10, 20).scale(1, 1.2, 0.6).translate(-0.4, y, z), new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 1 })); } // the fuzzy loops
    { const px = W / 2 - 0.12, py = th + 0.62; rb(0.05, 0.05, D - 0.05, px, py, cz, dark, 0.02); for (const sz of [-1, 1]) { rb(0.06, 0.08, 0.06, fx, py, cz + sz * fz, dark, 0.01); rod(new V3(px, py, cz + sz * fz), new V3(fx, py, cz + sz * fz), 0.012, steel); own(helixGeo(new V3(px, py + 0.03, cz + sz * (fz - 0.12)), new V3(px, H - 0.06, cz + sz * (fz - 0.12)), 0.016, 30, 0.003), steel); } } // the push-through bar on its springs
    { const rx = -W / 2 + 0.1, ry = th + 0.95; own(new THREE.CylinderGeometry(0.016, 0.016, D - 0.14, 16).rotateX(Math.PI / 2).translate(rx, ry, cz), wood); for (const sz of [-1, 1]) own(helixGeo(new V3(rx, H - 0.06, cz + sz * (fz - 0.1)), new V3(rx, ry + 0.02, cz + sz * (fz - 0.1)), 0.015, 26, 0.003), steel); } // the roll-down bar
    for (const sz of [-1, 1]) for (const x of [-W / 2 + 0.25, -W / 2 + 0.38]) { const z = cz + sz * (fz - 0.02); own(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 12).translate(x, H - 0.33, z), dark); own(new THREE.TorusGeometry(0.04, 0.007, 8, 16).translate(x, H - 0.62, z), strap); } // arm and leg springs hung in sleeves, their handles
    return;
  }
  if (st === 'barrel') {
    for (const sz of [-1, 1]) rb(W, 0.06, 0.05, 0, 0.03, cz + sz * (D / 2 - 0.025), wood, 0.01); // the base rails
    rb(W - 0.62, 0.02, D - 0.05, W * 0.12, 0.07, cz, ply, 0.005); rb(0.36, 0.03, D - 0.12, W / 2 - 0.36, 0.095, cz, pad, 0.012); // the board between, its foot pad
    const R = Math.min(0.3, D * 0.48), bx = -W / 2 + R + 0.02, yc = H * 0.9 - R; // the barrel
    const tomb = () => { const sh = new THREE.Shape(); sh.moveTo(-R, 0.06); sh.lineTo(R, 0.06); sh.lineTo(R, yc); sh.absarc(0, yc, R, 0, Math.PI, false); sh.lineTo(-R, 0.06); return sh; };
    for (const sz of [-1, 1]) own(new THREE.ExtrudeGeometry(tomb(), { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 32 }).translate(bx, 0, cz + sz * (D / 2 - 0.02) - 0.006), ply);
    for (const sz of [-1, 1]) for (const [dx, dy] of [[-0.6, 0.3], [0.6, 0.3], [-0.6, 0.85], [0.6, 0.85], [0, 1.3]]) own(new THREE.CylinderGeometry(0.004, 0.004, 0.004, 8).rotateX(Math.PI / 2).translate(bx + dx * R, Math.min(yc + R * 0.6, 0.06 + dy * yc * 0.75), cz + sz * (D / 2 - 0.009)), dark); // the bolt heads
    own(new THREE.CylinderGeometry(R + 0.03, R + 0.03, D - 0.05, 48, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(bx, yc, cz), pad); // the padded hump
    own(new THREE.BoxGeometry(2 * R, yc - 0.06, 0.012).translate(bx, 0.06 + (yc - 0.06) / 2, cz), ply); // a stiffening board inside
    own(new THREE.CylinderGeometry(0.016, 0.016, D - 0.04, 12).rotateX(Math.PI / 2).translate(bx + R * 0.4, 0.26, cz), wood); // the low hand bar inside
    for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 16).rotateX(Math.PI / 2).translate(-W / 2 + 0.04, 0.03, cz + sz * (D / 2 + 0.012)), dark); // castors to wheel it
    const lx = W / 2 - 0.1, lz = Math.min(0.25, D / 2 - 0.05); // the ladder
    for (const sz of [-1, 1]) { rb(0.05, H - 0.06, 0.045, lx, 0.06 + (H - 0.06) / 2, cz + sz * lz, wood, 0.008); own(new THREE.ExtrudeGeometry((() => { const t = new THREE.Shape(); t.moveTo(0, 0); t.lineTo(0.16, 0); t.lineTo(0, 0.2); t.lineTo(0, 0); return t; })(), { depth: 0.03, bevelEnabled: false }).rotateY(Math.PI).translate(lx - 0.025, 0.06, cz + sz * lz - 0.015 + 0.03), wood); } // its posts and their foot braces
    const n = 6; for (let i = 0; i < n; i++) { const y = 0.3 + (i / (n - 1)) * (H - 0.36), ext = i === n - 1 ? 0.09 : 0.02; own(new THREE.CylinderGeometry(0.016, 0.016, 2 * lz + 2 * ext, 14).rotateX(Math.PI / 2).translate(lx, y, cz), wood); } // the dowel rungs, the top one standing out
    return;
  }
  // the reformer
  const fh = Math.min(0.38, H * 0.62), x0 = -W / 2 + 0.32, cl = Math.min(0.9, W * 0.37), cx = x0 + cl / 2;
  for (const sz of [-1, 1]) { rb(W - 0.12, 0.09, 0.055, 0, fh - 0.045, cz + sz * (D / 2 - 0.0275), al, 0.012); own(new THREE.BoxGeometry(W - 0.3, 0.014, 0.004).translate(0, fh - 0.03, cz + sz * (D / 2 - 0.057)), dark); } // the side rails, their tracks
  for (const sx of [-1, 1]) rb(0.08, 0.14, D, sx * (W / 2 - 0.04), fh - 0.07, cz, wood, 0.025); // the wooden end caps
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb(0.06, fh - 0.13, 0.06, sx * (W / 2 - 0.22), (fh - 0.13) / 2, cz + sz * (D / 2 - 0.035), dark, 0.01); // the legs
  for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 20).rotateX(Math.PI / 2).translate(-W / 2 + 0.06, 0.035, cz + sz * (D / 2 + 0.005)), dark); // the transport wheels at the head end
  for (const x of [-W / 4, W / 4]) own(new THREE.CylinderGeometry(0.018, 0.018, D - 0.1, 12).rotateX(Math.PI / 2).translate(x, fh - 0.08, cz), al); // cross tubes
  rb(cl, 0.03, D - 0.16, cx, fh + 0.01, cz, wood, 0.008); rb(cl - 0.02, 0.075, D - 0.18, cx, fh + 0.0625, cz, pad, 0.03); // the carriage: its board and its pad
  for (const sz of [-1, 1]) for (const x of [x0 + 0.08, x0 + cl - 0.08]) own(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16).rotateX(Math.PI / 2).translate(x, fh - 0.01, cz + sz * (D / 2 - 0.075)), dark); // its wheels in the tracks
  own(new RoundedBoxGeometry(0.2, 0.05, 0.3, 3, 0.02).rotateZ(-0.22).translate(x0 + 0.1, fh + 0.125, cz), pad); own(new THREE.BoxGeometry(0.02, 0.05, 0.2).translate(x0 + 0.19, fh + 0.115, cz), dark); // the headrest raised on its hinge
  for (const sz of [-1, 1]) { rb(0.09, 0.16, 0.1, x0 + 0.33, fh + 0.18, cz + sz * 0.11, pad, 0.035); own(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8).translate(x0 + 0.33, fh + 0.13, cz + sz * 0.17), steel); } // the shoulder blocks on their pins
  const xs0 = x0 + cl, xs1 = xs0 + 0.34, ys = fh - 0.05; own(new THREE.CylinderGeometry(0.016, 0.016, D - 0.12, 12).rotateX(Math.PI / 2).translate(xs1, ys, cz), steel); // the spring bar
  ['#d8302c', '#f2c33a', '#2d5fbf', '#3bb54a', '#d8302c'].forEach((c, i) => { const z = cz - 0.16 + i * 0.08; own(helixGeo(new V3(xs0 + 0.02, ys, z), new V3(xs1 - 0.03, ys, z), 0.013, 14, 0.0028), steel); for (const x of [xs0 + 0.01, xs1 - 0.02]) own(new THREE.SphereGeometry(0.012, 10, 8).translate(x, ys, z), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 })); }); // the springs, their colour-coded ends
  rb(0.32, 0.075, D - 0.14, W / 2 - 0.24, fh + 0.0375, cz, pad, 0.025); // the standing platform at the foot end
  { const fx = W / 2 - 0.5, fy = fh + 0.42; for (const sz of [-1, 1]) { const z = cz + sz * (D / 2 - 0.06); rod(new V3(fx + 0.12, fh - 0.02, z), new V3(fx, fy, z), 0.02, dark); own(new THREE.SphereGeometry(0.024, 12, 8).translate(fx, fy, z), dark); } own(new THREE.CylinderGeometry(0.034, 0.034, D - 0.12, 20).rotateX(Math.PI / 2).translate(fx, fy, cz), dark); } // the footbar, padded
  for (const sz of [-1, 1]) { const px = -W / 2 + 0.06, pz = cz + sz * (D / 2 - 0.03), top = fh + 0.42; rb(0.04, top - fh + 0.02, 0.04, px, (top + fh) / 2, pz, al, 0.008); own(new THREE.TorusGeometry(0.03, 0.008, 8, 18).translate(px + 0.03, top - 0.02, pz), dark); // the risers with their pulleys
    rod(new V3(px + 0.04, top - 0.03, pz), new V3(x0 + 0.24, fh + 0.1, cz + sz * (D / 2 - 0.09)), 0.004, strap); own(new THREE.TorusGeometry(0.045, 0.01, 8, 18).scale(1, 1.4, 0.4).translate(px + 0.02, top - 0.12, pz + sz * 0.02), strap); } // the ropes to the carriage, the hand loops hung on the risers
}
DETAIL.reformer = [];
NEWGEO.reformer = pilatesGeo;

/* a foam roller lying on the floor: a smooth EPE cylinder, or a grid roller: a hollow core under a firm shell of raised blocks and ridges */
function frollGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, R = Math.min(D, H) / 2, L = W;
  if ((S.style || 'smooth') === 'smooth') { own(lathe([[0, -L / 2], [R - 0.008, -L / 2], [R - 0.002, -L / 2 + 0.003], [R, -L / 2 + 0.008], [R, L / 2 - 0.008], [R - 0.002, L / 2 - 0.003], [R - 0.008, L / 2], [0, L / 2]], 64).rotateZ(Math.PI / 2).translate(0, R, cz), mats.foam); return; }
  const core = new THREE.MeshStandardMaterial({ color: 0xe9e9e6, roughness: 0.6, side: THREE.DoubleSide }), rs = R - 0.014, ri = R * 0.72;
  own(lathe([[ri, -L / 2], [rs, -L / 2], [rs, L / 2], [ri, L / 2]], 64).rotateZ(Math.PI / 2).translate(0, R, cz), mats.foam); // the shell's body and its end rings
  own(new THREE.CylinderGeometry(ri, ri, L - 0.004, 48, 1, true).rotateZ(Math.PI / 2).translate(0, R, cz), core); own(new THREE.CylinderGeometry(ri - 0.006, ri - 0.006, L + 0.004, 48, 1, true).rotateZ(Math.PI / 2).translate(0, R, cz), core); // the hollow core
  const rows = Math.max(4, Math.round((L - 0.03) / 0.045)), N = 14, parts = [];
  for (let i = 0; i < rows; i++) { const x = -L / 2 + 0.02 + (i + 0.5) * ((L - 0.04) / rows), kind = i % 3; for (let j = 0; j < N; j++) { const a = (j / N) * Math.PI * 2 + (i % 2 ? Math.PI / N : 0), h = kind === 0 ? 0.014 : kind === 1 ? 0.009 : 0.012, wA = kind === 1 ? 0.018 : 0.042;
    parts.push(new RoundedBoxGeometry((L - 0.04) / rows - 0.006, h, wA, 2, 0.003).translate(0, rs + h / 2 - 0.002, 0).rotateX(a).translate(x, R, cz).toNonIndexed()); } } // the raised blocks: wide flats, thin finger ridges, mid-sized squares, row by row offset
  own(mergeGeos(parts), mats.foam);
}
DETAIL.froll = [];

/* a towel: laid out flat (the corners lifting a little, hems round it, a woven band across each end), folded in thirds, or a stack of folded ones */
function towelGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = S.style || 'spread', band = new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const terry = texOnce('terry', 256, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 100 + Math.floor(Math.random() * 60); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  const nap = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, alphaMap: terry, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); // the loops' speckle over the colour
  if (st === 'spread') { const t = Math.max(0.003, H), g = new THREE.BoxGeometry(W, t, D, 24, 1, 40), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), ex = Math.max(0, Math.abs(x) / (W / 2) - 0.85) / 0.15, ez = Math.max(0, Math.abs(z) / (D / 2) - 0.9) / 0.1; p.setY(i, p.getY(i) + t / 2 + 0.006 * (ex * ez) + 0.0015 * Math.sin(x * 9 + z * 5)); } g.computeVertexNormals(); g.translate(0, 0, cz);
    own(g, mats.foam); own(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2).translate(0, t + 0.0035, cz), nap);
    for (const sz of [-1, 1]) own(new THREE.PlaneGeometry(W - 0.02, 0.05).rotateX(-Math.PI / 2).translate(0, t + 0.004, cz + sz * (D / 2 - 0.09)), band); // the dobby bands
    for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.012, t + 0.002, D).translate(sx * (W / 2 - 0.006), (t + 0.002) / 2, cz), mats.foam); for (const sz of [-1, 1]) own(new THREE.BoxGeometry(W, t + 0.002, 0.012).translate(0, (t + 0.002) / 2, cz + sz * (D / 2 - 0.006)), mats.foam); // the hems
    return; }
  const one = (h, y0, x, z, rot) => { const g = new THREE.Group(); g.position.set(x, y0, cz + z); g.rotation.y = rot; group.add(g); const o = meshIn(g), r = pRB(o), n = 4, lh = h / n;
    for (let k = 0; k < n; k++) r(W - (k % 2) * 0.006, lh + 0.003, D - 0.004 * (k % 2), (k % 2) * 0.002, lh / 2 + k * lh, 0, mats.foam, lh * 0.5); // the folded layers, the soft fold round each edge
    o(new THREE.PlaneGeometry(W - 0.02, D - 0.02).rotateX(-Math.PI / 2).translate(0, h + 0.0035, 0), nap); o(new THREE.PlaneGeometry(W - 0.03, 0.035).rotateX(-Math.PI / 2).translate(0, h + 0.004, D / 2 - 0.06), band); }; // the nap, a band across the top
  if (st === 'fold') { one(H, 0, 0, 0, 0); return; }
  const n = Math.max(2, Math.round(H / 0.055)), h = H / n; for (let i = 0; i < n; i++) one(h, i * h, ((i * 37) % 7 - 3) * 0.002, ((i * 53) % 5 - 2) * 0.002, ((i * 29) % 7 - 3) * 0.008); // a stack, each a little askew
}
DETAIL.towel = [];

/* a Christmas tree: tiers of jagged boughs round a trunk, baubles, a spiral of warm lights, a star on top; in a pot on a table, on a stand
   with a skirt at home, or on a raised round dais with presents round it in a store's atrium */
function xtreeGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = S.style || 'home', R = Math.min(W, D) / 2;
  const green = new THREE.MeshStandardMaterial({ color: 0x2e5b3a, roughness: 0.9, flatShading: true }), green2 = new THREE.MeshStandardMaterial({ color: 0x3b6e45, roughness: 0.9, flatShading: true }), trunk = new THREE.MeshStandardMaterial({ color: 0x5a3b24, roughness: 0.9 });
  let base = 0;
  if (st === 'small') { const ph = H * 0.22, pr = R * 0.55; own(lathe([[0, 0], [pr * 0.78, 0], [pr, ph], [pr * 1.06, ph], [pr * 1.06, ph + 0.012], [pr - 0.006, ph + 0.012], [pr - 0.006, ph - 0.01], [0, ph - 0.01]], 48).translate(0, 0, cz), mats.foam); base = ph; }
  else if (st === 'home') { own(new THREE.CylinderGeometry(R * 0.95, R * 0.95, 0.012, 48).translate(0, 0.006, cz), mats.foam); own(new THREE.TorusGeometry(R * 0.95, 0.012, 8, 48).rotateX(Math.PI / 2).translate(0, 0.012, cz), new THREE.MeshStandardMaterial({ color: 0xf5f3ee, roughness: 1 })); own(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 24).translate(0, 0.08, cz), new THREE.MeshStandardMaterial({ color: 0x8a1b1b, roughness: 0.5 })); base = 0.12; } // the skirt and the stand
  else { own(new THREE.CylinderGeometry(R, R * 1.02, 0.3, 64).translate(0, 0.15, cz), mats.foam); own(new THREE.TorusGeometry(R * 1.01, 0.03, 10, 64).rotateX(Math.PI / 2).translate(0, 0.3, cz), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.6, roughness: 0.3 })); base = 0.3; // the dais, a gold rim
    const gc = [0xc0262d, 0xf5f3ee, 0xd4af37, 0x1f5f3a]; for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = R * (0.88 + (i % 3) * 0.03), s = 0.26 + (i % 3) * 0.12; const x = Math.sin(a) * r, z = cz + Math.cos(a) * r; own(new THREE.BoxGeometry(s, s * 0.8, s).rotateY(a).translate(x, base + s * 0.4, z), new THREE.MeshStandardMaterial({ color: gc[i % 4], roughness: 0.5 })); own(new THREE.BoxGeometry(s * 0.16, s * 0.82, s * 1.01).rotateY(a).translate(x, base + s * 0.4, z), new THREE.MeshStandardMaterial({ color: gc[(i + 2) % 4], roughness: 0.4 })); } } // presents round it
  const top = H - Math.min(0.25, H * 0.07), fH = top - base, tiers = st === 'small' ? 4 : st === 'home' ? 6 : 13, bR = R * (st === 'large' ? 0.86 : 0.92), y0 = base + fH * 0.08;
  own(new THREE.CylinderGeometry(R * 0.04 + 0.01, R * 0.05 + 0.012, fH * 0.3, 12).translate(0, base + fH * 0.15, cz), trunk);
  const env = (y) => bR * Math.max(0, 1 - (y - y0) / (top - y0)) ** 0.95; // the tree's outline at a height
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < tiers; i++) { const u = i / tiers, yb = y0 + (top - y0) * u * 0.92, th = (top - y0) * (1.6 / tiers + 0.06), r = env(yb) + 0.02, seg = 18 + tiers;
    const g = new THREE.ConeGeometry(r, th, seg, 3, false), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); if (y < th / 2 - 0.001) { const a = Math.atan2(p.getZ(k), p.getX(k)), j = 1 + 0.16 * Math.sin(a * seg / 2 * 2) * (0.5 - y / th) + (rnd() - 0.5) * 0.08; p.setX(k, p.getX(k) * j); p.setZ(k, p.getZ(k) * j); if (y < -th / 2 + 0.001) p.setY(k, y - (rnd() * 0.08 + 0.02) * th); } }
    g.computeVertexNormals(); g.rotateY(i * 0.5).translate(0, yb + th / 2, cz); own(g, i % 2 ? green2 : green); }
  const baubles = st === 'small' ? 14 : st === 'home' ? 40 : 220, bc = [0xc0262d, 0xd4af37, 0xe8e8ea, 0xb2182b], bs = st === 'large' ? 0.07 : st === 'home' ? 0.035 : 0.016;
  for (let i = 0; i < baubles; i++) { const y = y0 + (top - y0) * (0.05 + 0.85 * rnd()), a = rnd() * Math.PI * 2, r = env(y) * 0.92 + 0.01; own(new THREE.SphereGeometry(bs * (0.8 + rnd() * 0.5), 14, 10).translate(Math.cos(a) * r, y, cz + Math.sin(a) * r), new THREE.MeshStandardMaterial({ color: bc[i % 4], metalness: 0.55, roughness: 0.25 })); }
  { const n = st === 'small' ? 50 : st === 'home' ? 140 : 600, turns = st === 'small' ? 5 : st === 'home' ? 8 : 18, lr = st === 'large' ? 0.025 : st === 'home' ? 0.012 : 0.006, parts = [];
    for (let i = 0; i < n; i++) { const t = i / n, y = y0 + (top - y0) * t * 0.95, a = t * turns * Math.PI * 2, r = env(y) * 0.96 + 0.01; parts.push(new THREE.SphereGeometry(lr, 6, 4).translate(Math.cos(a) * r, y, cz + Math.sin(a) * r).toNonIndexed()); }
    own(mergeGeos(parts), new THREE.MeshStandardMaterial({ color: 0xffe6a8, emissive: 0xffc860, emissiveIntensity: 1.6 })); } // the lights
  { const sr = Math.min(0.2, H * 0.045), sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? sr * 0.42 : sr; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    own(new THREE.ExtrudeGeometry(sh, { depth: sr * 0.2, bevelEnabled: true, bevelThickness: sr * 0.06, bevelSize: sr * 0.05, bevelSegments: 2 }).translate(0, top + sr * 0.85, cz - sr * 0.1), new THREE.MeshStandardMaterial({ color: 0xf2c94c, emissive: 0x6a4a00, metalness: 0.6, roughness: 0.25 })); } // the star
}
DETAIL.xtree = [];

/* a tower of gift boxes: three wrapped boxes stacked, smaller up the stack and each turned a little, the bow on the top one */
function gifttowerGeo(group, W, D, H) {
  const sz = [[1, 1, 0.38], [0.74, 0.74, 0.32], [0.5, 0.52, 0.3]], hb = H * 0.86; let y = 0;
  sz.forEach(([fw, fd, fh], i) => { const w = W * fw, d = D * fd, h = hb * fh, g = new THREE.Group(); g.position.set(0, y, -D / 2 + d / 2); g.rotation.y = [0, 0.18, -0.12][i]; group.add(g); const p = new THREE.Group(); p.position.z = 0; g.add(p);
    giftboxGeo.noBow = i < 2; try { giftboxGeo(p, w, d, h); } finally { giftboxGeo.noBow = false; } p.position.z = d / 2; p.children.forEach(() => {}); g.position.z = -D / 2; y += h; });
}
DETAIL.gifttower = [{ k: 'rib', ko: '리본', en: 'Ribbon', opts: [['red', '빨강', 'Red'], ['gold', '골드', 'Gold'], ['white', '흰색', 'White']], def: 'red' }];

NEWK.add('froll'); NEWK.add('towel'); NEWK.add('xtree'); NEWK.add('gifttower');
Object.assign(NEWGEO, { froll: frollGeo, towel: towelGeo, xtree: xtreeGeo, gifttower: gifttowerGeo });
