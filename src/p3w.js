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
    const tY = H - 0.8, tz = Math.min(0.3, fz); for (const sz of [-1, 1]) { rod(new V3(0.35, H - s, cz + sz * tz), new V3(0.35, tY, cz + sz * tz), 0.008, strap); } own(new THREE.CylinderGeometry(0.018, 0.018, 2 * tz + 0.06, 16).rotateX(Math.PI / 2).translate(0.35, tY, cz), wood); // the trapeze bar on its straps
    for (const sz of [-1, 1]) { const z = cz + sz * 0.14, y = H - 0.5; rod(new V3(-0.4, H - s, z), new V3(-0.4, y + 0.09, z), 0.007, strap); own(new THREE.TorusGeometry(0.075, 0.03, 10, 20).scale(1, 1.2, 0.6).translate(-0.4, y, z), new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 1 })); } // the fuzzy loops
    { const px = W / 2 - 0.12, py = th + 0.62; rb(0.05, 0.05, D - 0.05, px, py, cz, dark, 0.02); for (const sz of [-1, 1]) { rb(0.06, 0.08, 0.06, fx, py, cz + sz * fz, dark, 0.01); rod(new V3(px, py, cz + sz * fz), new V3(fx, py, cz + sz * fz), 0.012, steel); own(helixGeo(new V3(px, py + 0.03, cz + sz * (fz - 0.12)), new V3(px, H - 0.06, cz + sz * (fz - 0.12)), 0.016, 30, 0.003), steel); rb(fx - px + 0.04, 0.02, 0.03, (px + fx) / 2 - 0.01, H - 0.055, cz + sz * (fz - 0.12), steel, 0.004); } } // the push-through bar on its springs, hooked to brackets off the top rail
    { const rx = -W / 2 + 0.1, ry = th + 0.95; own(new THREE.CylinderGeometry(0.016, 0.016, D - 0.14, 16).rotateX(Math.PI / 2).translate(rx, ry, cz), wood); for (const sz of [-1, 1]) { own(helixGeo(new V3(rx, H - 0.06, cz + sz * (fz - 0.1)), new V3(rx, ry + 0.02, cz + sz * (fz - 0.1)), 0.015, 26, 0.003), steel); rb(rx + fx + 0.04, 0.02, 0.03, (rx - fx) / 2 + 0.01, H - 0.055, cz + sz * (fz - 0.1), steel, 0.004); } } // the roll-down bar, its springs hooked to brackets off the top rail
    for (const sz of [-1, 1]) for (const x of [-W / 2 + 0.25, -W / 2 + 0.38]) { const z = cz + sz * (fz - 0.02); own(new THREE.CylinderGeometry(0.02, 0.02, 0.535, 12).translate(x, H - 0.3125, z), dark); own(new THREE.TorusGeometry(0.04, 0.007, 8, 16).translate(x, H - 0.62, z), strap); } // arm and leg springs hung in sleeves, their handles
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
  rb(cl, 0.03, D - 0.16, cx, fh + 0.01, cz, wood, 0.008); own(gymPadGeo(cl - 0.02, 0.075, D - 0.18, 1).translate(cx, fh + 0.0625, cz), pad); // the carriage: its board and its pad
  for (const sz of [-1, 1]) for (const x of [x0 + 0.08, x0 + cl - 0.08]) own(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16).rotateX(Math.PI / 2).translate(x, fh - 0.01, cz + sz * (D / 2 - 0.075)), dark); // its wheels in the tracks
  own(new RoundedBoxGeometry(0.2, 0.05, 0.3, 3, 0.02).rotateZ(-0.22).translate(x0 + 0.1, fh + 0.125, cz), pad); own(new THREE.BoxGeometry(0.02, 0.05, 0.2).translate(x0 + 0.19, fh + 0.115, cz), dark); // the headrest raised on its hinge
  for (const sz of [-1, 1]) { rb(0.09, 0.16, 0.1, x0 + 0.33, fh + 0.18, cz + sz * 0.11, pad, 0.035); own(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8).translate(x0 + 0.33, fh + 0.13, cz + sz * 0.17), steel); } // the shoulder blocks on their pins
  const xs0 = x0 + cl, xs1 = xs0 + 0.34, ys = fh - 0.05; own(new THREE.CylinderGeometry(0.016, 0.016, D - 0.12, 12).rotateX(Math.PI / 2).translate(xs1, ys, cz), steel); // the spring bar
  ['#d8302c', '#f2c33a', '#2d5fbf', '#3bb54a', '#d8302c'].forEach((c, i) => { const z = cz - 0.16 + i * 0.08; own(helixGeo(new V3(xs0 + 0.02, ys, z), new V3(xs1 - 0.03, ys, z), 0.013, 14, 0.0028), steel); for (const x of [xs0 + 0.01, xs1 - 0.02]) own(new THREE.SphereGeometry(0.012, 10, 8).translate(x, ys, z), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 })); }); // the springs, their colour-coded ends
  own(gymPadGeo(0.32, 0.075, D - 0.14, 1).translate(W / 2 - 0.24, fh + 0.0375, cz), pad); // the standing platform at the foot end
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
  const own = meshIn(group), cz = -D / 2, st = S.style || 'spread', pile = mats.foam.clone(), weave = mats.foam.clone(); // the pile's grain is in the cloth's own surface, soft enough that it blends away at a distance: nothing laid over it to flicker
  const tx = (key, draw, sx, sy) => { const t = texOnce(key, 512, 512, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(sx, sy); t.anisotropy = 8; return t; };
  pile.map = tx('terry2', (x, w, h) => { x.fillStyle = '#f3f3f3'; x.fillRect(0, 0, w, h); let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) { const v = 222 + Math.floor(rnd() * 33), X = rnd() * w, Y = rnd() * h; x.fillStyle = `rgb(${v},${v},${v})`; for (const ox of [0, w]) for (const oy of [0, h]) { x.beginPath(); x.arc(X - ox + 4, Y - oy + 4, 3.4, 0, 7); x.fill(); } } }, 7, 7);
  weave.map = tx('dobby', (x, w, h) => { x.fillStyle = '#ececec'; x.fillRect(0, 0, w, h); x.fillStyle = '#dcdcdc'; for (let i = 0; i < 8; i++) x.fillRect(0, i * h / 8, w, h / 16); }, 1, 14); pile.roughness = 1; weave.roughness = 0.75;
  const flatUV = (g) => { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i); u[i * 2 + 1] = p.getZ(i) + p.getY(i); } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; }; // the grain at true size, metres
  if (st === 'spread') { const t = Math.max(0.004, H), lie = (x, z) => { const ex = Math.max(0, Math.abs(x) / (W / 2) - 0.85) / 0.15, ez = Math.max(0, Math.abs(z) / (D / 2) - 0.9) / 0.1; return 0.006 * ex * ez + 0.0012 * (1 + Math.sin(x * 9 + z * 5)); };
    const piece = (x0, x1, z0, z1, h, m) => { const sx = Math.max(1, Math.ceil((x1 - x0) / 0.03)), sz = Math.max(1, Math.ceil((z1 - z0) / 0.03)), b = new THREE.BoxGeometry(x1 - x0, h, z1 - z0, sx, 3, sz), p = b.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2, v = p.getY(i) / h, r = h * 0.45, ix = (x1 - x0) / 2 - Math.abs(p.getX(i)), iz = (z1 - z0) / 2 - Math.abs(p.getZ(i)), tuck = Math.abs(v) > 0.45 ? r * 0.7 : 0; p.setXYZ(i, x - Math.sign(p.getX(i)) * (ix < 1e-6 ? tuck : 0), h / 2 + p.getY(i) + (v > -0.4 ? lie(x, z) : 0), z - Math.sign(p.getZ(i)) * (iz < 1e-6 ? tuck : 0)); } b.computeVertexNormals(); own(flatUV(b).translate(0, 0, cz), m); }; // a strip of the cloth, lying as the whole does, its rim rounded
    const bw = 0.05, zb = D / 2 - 0.09, hem = 0.014, xi = W / 2 - hem, zi = D / 2 - hem;
    piece(-xi, xi, -zb + bw / 2, zb - bw / 2, t, pile); for (const s of [-1, 1]) { const zz = (a, b) => (s > 0 ? [a, b] : [-b, -a]); piece(-xi, xi, ...zz(zb - bw / 2, zb + bw / 2), t * 0.72, weave); piece(-xi, xi, ...zz(zb + bw / 2, zi), t, pile); piece(-W / 2, W / 2, ...zz(zi, D / 2), t * 0.85, weave); piece(...(s > 0 ? [xi, W / 2] : [-W / 2, -xi]), -zi, zi, t * 0.85, weave); } // the pile, the flat woven bands, the pile past them, the hems: side by side, sharing their edges
    return; }
  const one = (h, y0, x, z, rot) => { const g = new THREE.Group(); g.position.set(x, y0, cz + z); g.rotation.y = rot; group.add(g); const o = meshIn(g), n = 4, lh = h / n;
    for (let k = 0; k < n; k++) { const w = W - (k % 2) * 0.006, d = D - 0.004 * (k % 2), q = new RoundedBoxGeometry(w, lh + 0.0015, d, 5, lh * 0.48), top = k === n - 1; o(flatUV(q.translate((k % 2) * 0.002, lh / 2 + k * lh - (top ? 0.00075 : 0), 0)), pile); }
    o(flatUV(new RoundedBoxGeometry(W - 0.004, 0.0022, 0.035, 2, 0.001).translate(0.001, h - 0.0004, D / 2 - 0.055)), weave); }; // the folded layers, a soft fold round each edge, the woven band across the top
  if (st === 'fold') { one(H, 0, 0, 0, 0); return; }
  const n = Math.max(2, Math.round(H / 0.1)), h = H / n; for (let i = 0; i < n; i++) one(h, i * h, ((i * 37) % 7 - 3) * 0.002, ((i * 53) % 5 - 2) * 0.002, ((i * 29) % 7 - 3) * 0.008); // a stack, each a little askew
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
  const sz = [8, 7, 6, 5, 4, 3].map((k) => [k / 8, k / 8, k / 33]), hb = H * 0.86; let y = 0;
  sz.forEach(([fw, fd, fh], i) => { const w = W * fw, d = D * fd, h = hb * fh, g = new THREE.Group(); g.position.set(0, y, -D / 2 + d / 2); g.rotation.y = [0, 0.14, -0.1, 0.16, -0.12, 0.1][i]; group.add(g); const p = new THREE.Group(); p.position.z = 0; g.add(p);
    giftboxGeo.noBow = i < 5; try { giftboxGeo(p, w, d, h); } finally { giftboxGeo.noBow = false; } p.position.z = d / 2; p.children.forEach(() => {}); g.position.z = -D / 2; y += h; });
}
DETAIL.gifttower = [{ k: 'rib', ko: '리본', en: 'Ribbon', opts: [['red', '빨강', 'Red'], ['gold', '골드', 'Gold'], ['white', '흰색', 'White']], def: 'red' }];

NEWK.add('froll'); NEWK.add('towel'); NEWK.add('xtree'); NEWK.add('gifttower');
Object.assign(NEWGEO, { froll: frollGeo, towel: towelGeo, xtree: xtreeGeo, gifttower: gifttowerGeo });

/* a commercial power tower (gym): square 80 mm uprights on a wide base with rubber feet, a multi-grip pull-up head (straight bar, angled ends, neutral handles),
   padded forearm rests with grips for knee raises, a tall back pad, dip handles below, a step for getting up */
function pullup2Geo(group, W, D, H) {
  const own = meshIn(group), rb = pRB(own), cz = -D * 0.62, px = W / 2 - 0.06, t = 0.08, steel = frameMat(new THREE.MeshStandardMaterial({ color: 0x1e1f21, roughness: 0.4, metalness: 0.55 })), grip = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.9 }), rub = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.95 }), chrome = new THREE.MeshStandardMaterial({ color: 0xd6d8da, metalness: 0.9, roughness: 0.2 });
  const rod = (a, b, r, m = steel) => own(cylAt(a, b, r, r, 14), m);
  for (const s of [-1, 1]) { const x = s * px;
    rb(t, 0.06, D, x, 0.04, -D / 2, steel, 0.01); for (const z of [-0.06, -D + 0.06]) rb(t + 0.03, 0.02, 0.12, x, 0.01, z, rub, 0.005); // the base rails, rubber feet
    rb(t, H - 0.07, t, x, 0.07 + (H - 0.07) / 2, cz, steel, 0.008); rod(new V3(x, 0.07, -0.12), new V3(x, H * 0.42, cz + 0.04), 0.03); rod(new V3(x, 0.07, -D + 0.12), new V3(x, H * 0.36, cz - 0.04), 0.03); // the upright, braces front and back
    rb(t * 0.9, t * 0.9, 0.5, x, H - 0.04, cz + 0.21, steel, 0.008); // the top arms reaching forward
    rod(new V3(x, H - 0.04, cz + 0.42), new V3(s * (px + 0.06), H + 0.02, cz + 0.6), 0.016); own(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 16).rotateX(Math.PI / 2 - 0.3).translate(s * (px + 0.05), H + 0.01, cz + 0.56), grip); // the angled wide grips
    rod(new V3(s * 0.22, H - 0.04, cz + 0.4), new V3(s * 0.22, H - 0.18, cz + 0.4), 0.016); own(new THREE.CylinderGeometry(0.018, 0.018, 0.13, 16).rotateX(Math.PI / 2).translate(s * 0.22, H - 0.2, cz + 0.4), grip); // the neutral handles hanging under
    const ay = 1.25; rb(0.1, 0.06, 0.42, s * (px - 0.08), ay, cz + 0.24, mats.foam, 0.025); rb(0.06, 0.08, 0.42, s * (px - 0.02), ay - 0.06, cz + 0.24, steel, 0.008); // the forearm rests on their arms
    rod(new V3(s * (px - 0.08), ay - 0.02, cz + 0.45), new V3(s * (px - 0.08), ay + 0.1, cz + 0.5), 0.018, grip); // their grips
    rod(new V3(x, 1.0, cz + 0.03), new V3(s * (px - 0.06), 1.0, cz + 0.4), 0.02); own(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 16).rotateX(Math.PI / 2).translate(s * (px - 0.06), 1.0, cz + 0.36), grip); // the dip handles
    for (const y of [0.55, 0.85]) own(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 10).rotateZ(Math.PI / 2).translate(x + s * 0.06, y, cz), chrome); } // pegs
  rb(2 * px, t * 0.9, t * 0.9, 0, H - 0.04, cz + 0.42, steel, 0.008); rb(2 * px, t * 0.8, t * 0.8, 0, H - 0.04, cz, steel, 0.008); // the front and back top rails
  own(new THREE.CylinderGeometry(0.016, 0.016, 2 * px, 20).rotateZ(Math.PI / 2).translate(0, H + 0.04, cz + 0.42), chrome); for (const s of [-1, 1]) { rod(new V3(s * px * 0.9, H, cz + 0.42), new V3(s * px * 0.9, H + 0.04, cz + 0.42), 0.014); own(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 16).rotateZ(Math.PI / 2).translate(s * (px - 0.32), H + 0.04, cz + 0.42), grip); } // the straight bar over the front, its grips
  rb(2 * px - t, 0.05, 0.05, 0, 0.6, cz, steel, 0.006); own(gymPadGeo(0.36, 0.95, 0.08, 1).translate(0, 1.05, cz + 0.06), mats.foam); rb(0.3, 0.9, 0.03, 0, 1.05, cz + 0.005, steel, 0.008); // the back pad on its plate
  rb(0.5, 0.04, 0.28, 0, 0.22, cz + 0.22, steel, 0.008); for (let i = 0; i < 6; i++) own(new THREE.BoxGeometry(0.46, 0.003, 0.012).translate(0, 0.241, cz + 0.11 + i * 0.044), grip); rod(new V3(0, 0.07, cz + 0.1), new V3(0, 0.2, cz + 0.18), 0.022); rb(2 * px, 0.05, 0.06, 0, 0.045, cz + 0.1, steel, 0.006); // the step, its tread, its post off a cross bar between the base rails
  group.userData.ctrlPt = new V3(0, H + 0.04, cz + 0.42);
}
NEWGEO.pullup = pullup2Geo;

/* a multi-gym (home gym): a weight stack in a tall guarded tower, a top boom with the lat-pulldown bar on its cable, a padded seat and back,
   the chest-press / pec-deck arms either side swinging from above the back, the leg-extension rollers at the seat's front, a foot plate and the base */
function mgymGeo(group, W, D, H) {
  const own = meshIn(group), rb = pRB(own), steel = frameMat(new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.45, metalness: 0.5 })), blk = new THREE.MeshStandardMaterial({ color: 0x121213, roughness: 0.6 }), chrome = new THREE.MeshStandardMaterial({ color: 0xd6d8da, metalness: 0.9, roughness: 0.2 }), cab = new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: 0.5 }), grip = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.9 });
  const rod = (a, b, r, m = steel) => own(cylAt(a, b, r, r, 14), m), t = 0.07;
  const sx = W / 2 - 0.27, sz = -D + 0.18, seatZ = -D * 0.5, seatY = 0.46, backZ = seatZ - 0.24;
  rb(0.08, 0.05, D - 0.1, -W / 2 + 0.25, 0.025, -D / 2, steel, 0.008); rb(W - 0.2, 0.05, 0.08, 0, 0.025, sz, steel, 0.008); rb(0.08, 0.05, 0.7, sx, 0.025, sz + 0.3, steel, 0.008); rb(0.08, 0.05, seatZ + 0.62 - sz, 0, 0.025, (sz + seatZ + 0.62) / 2, steel, 0.008); // the base, its spine under the seat to the foot plate
  { const y0 = 0.08, sh = 1.1; for (const d of [-0.12, 0.12]) rod(new V3(sx + d, y0, sz), new V3(sx + d, y0 + sh + 0.25, sz), 0.012, chrome); // the stack's guide rods
    for (let i = 0; i < 14; i++) rb(0.26, 0.05, 0.14, sx, y0 + 0.03 + i * 0.054, sz, blk, 0.004); rb(0.27, 0.06, 0.15, sx, y0 + 0.8, sz, steel, 0.005); own(new THREE.CylinderGeometry(0.008, 0.008, 0.85, 8).translate(sx, y0 + 0.42, sz + 0.075), chrome); // the plates, the top plate, the selector pin's rod
    for (const s of [-1, 1]) rb(t, H - 0.05, t, sx + s * 0.2, (H + 0.05) / 2, sz, steel, 0.008); rb(0.48, 0.9, 0.012, sx, 0.6, sz + 0.1, new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }), 0.004); // the tower posts, a smoked guard over the stack
    rb(t, t, 0.2, sx - 0.2, H - 0.035, sz, steel, 0.008); }
  const bz = seatZ - 0.05; rb(t, t, Math.abs(bz - sz) + 0.1, sx - 0.2, H - 0.1, (sz + bz) / 2, steel, 0.008); rb(sx - 0.2 + 0.05, t, t, (sx - 0.2) / 2 - 0.02, H - 0.1, bz, steel, 0.008); // the top boom, out over the seat
  own(new THREE.TorusGeometry(0.05, 0.012, 8, 20).rotateY(Math.PI / 2).translate(0, H - 0.17, bz), steel); rod(new V3(0, H - 0.2, bz), new V3(0, H - 0.42, bz), 0.003, cab); // the pulley, the cable
  { const by = H - 0.44, pts = [-0.62, -0.5, -0.2, 0.2, 0.5, 0.62].map((x) => new V3(x, by + (Math.abs(x) > 0.45 ? -0.08 * (Math.abs(x) - 0.45) / 0.17 + 0.04 : 0), bz)); for (let i = 0; i < pts.length - 1; i++) rod(pts[i], pts[i + 1], 0.013, chrome); for (const s of [-1, 1]) rod(new V3(s * 0.5, by + 0.04, bz), new V3(s * 0.62, by - 0.04, bz), 0.018, grip); } // the lat bar, bent down at its ends, its grips
  rb(0.08, seatY - 0.08, 0.08, 0, (seatY - 0.08) / 2 + 0.05, seatZ, steel, 0.008); rb(0.1, 0.06, D * 0.42, 0, 0.08, seatZ + 0.02, steel, 0.008); // the seat post, the front rail
  own(gymPadGeo(0.36, 0.08, 0.34, 1).translate(0, seatY, seatZ), mats.foam); own(gymPadGeo(0.32, 0.65, 0.08, 1).translate(0, seatY + 0.42, backZ), mats.foam); rb(0.06, 1.41, 0.06, 0, 0.755, backZ - 0.07, steel, 0.008); // the seat, the back pad, the back's upright
  { const py = seatY + 1.0; rb(0.7, t, t, 0, py, backZ - 0.07, steel, 0.008); for (const s of [-1, 1]) { const p0 = new V3(s * 0.32, py, backZ - 0.05), p1 = new V3(s * 0.4, py - 0.05, seatZ - 0.05), p2 = new V3(s * 0.34, seatY + 0.6, seatZ + 0.25); rod(p0, p1, 0.024); rod(p1, p2, 0.024); own(new THREE.CylinderGeometry(0.02, 0.02, 0.15, 16).translate(p2.x, p2.y - 0.07, p2.z), grip); rb(0.08, 0.3, 0.08, s * 0.38, py - 0.25, seatZ + 0.02, mats.foam, 0.03); } } // the press arms from their pivots, the vertical grips, the pec pads
  { const lz = seatZ + 0.22; rod(new V3(0, seatY - 0.04, seatZ + 0.16), new V3(0, 0.25, lz + 0.05), 0.022); for (const [y, z] of [[seatY + 0.02, seatZ + 0.22], [0.2, lz + 0.08]]) { own(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 12).rotateZ(Math.PI / 2).translate(0, y, z), chrome); for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 24).rotateZ(Math.PI / 2).translate(s * 0.13, y, z), mats.foam); } } // the leg-extension lever, its rollers
  rb(0.4, 0.02, 0.18, 0, 0.06, seatZ + 0.52, blk, 0.006); // the foot plate
  rod(new V3(sx - 0.2, 0.25, sz), new V3(0.05, 0.12, seatZ + 0.22), 0.003, cab); own(new THREE.TorusGeometry(0.04, 0.01, 8, 16).translate(sx - 0.2, 0.25, sz + 0.05), steel); // the low cable to the leg lever
  group.userData.ctrlPt = new V3(0, H - 0.44, bz);
}
DETAIL.mgym = [FRAME_ROW('same', 'def')];

/* a plate-loaded hack squat: a base frame, rails at 45° with the sled riding on them (a back pad, shoulder pads, handles), an angled foot plate at the foot,
   the rear A-frame with weight horns, the sled's plate horns, safety stops */
function hackGeo(group, W, D, H) {
  const own = meshIn(group), rb = pRB(own), steel = frameMat(new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.45, metalness: 0.5 })), chrome = new THREE.MeshStandardMaterial({ color: 0xd6d8da, metalness: 0.9, roughness: 0.2 }), grip = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.9 }), blk = new THREE.MeshStandardMaterial({ color: 0x141415, roughness: 0.7 });
  const rod = (a, b, r, m = steel) => own(cylAt(a, b, r, r, 16), m), t = 0.07, hx = W / 2 - 0.08, rx = 0.2;
  for (const s of [-1, 1]) rb(t, t, D - 0.05, s * hx, t / 2, -D / 2, steel, 0.008); for (const z of [-0.12, -D + 0.12, -D * 0.5]) rb(2 * hx + t, t, t, 0, t / 2, z, steel, 0.008); // the base
  const fz = -0.42, fy = 0.2; // the foot plate: tilted back, its face up and toward the rails
  { const g = new THREE.Group(); g.position.set(0, fy, fz); g.rotation.x = 0.35; group.add(g); const o = meshIn(g); o(new RoundedBoxGeometry(0.75, 0.04, 0.6, 2, 0.01), blk); for (let i = 0; i < 9; i++) o(new THREE.BoxGeometry(0.72, 0.004, 0.012).translate(0, 0.022, -0.26 + i * 0.065), steel); }
  for (const s of [-1, 1]) rod(new V3(s * 0.3, 0.06, fz + 0.15), new V3(s * 0.3, fy - 0.02, fz + 0.05), 0.025); rb(2 * hx + t, t, t, 0, t / 2, fz - 0.2, steel, 0.008); rod(new V3(0, 0.06, fz - 0.2), new V3(0, fy - 0.05, fz - 0.15), 0.025);
  const a0 = new V3(0, 0.22, fz - 0.42), a1 = new V3(0, H - 0.05, -D + 0.25), dir = a1.clone().sub(a0).normalize(), nrm = new V3(0, dir.z, -dir.y).multiplyScalar(-1); // the rails and the sled's face
  for (const s of [-1, 1]) { const o0 = a0.clone().setX(s * rx), o1 = a1.clone().setX(s * rx); rod(o0, o1, 0.025, chrome); for (const [p, q] of [[o0, new V3(s * rx, 0.06, o0.z)], [o1, new V3(s * hx, 0.06, o1.z + 0.15)], [o1, new V3(s * hx, 0.06, -D + 0.12)]]) rod(p, q, 0.035); } // the rails, their posts and the rear A-frame
  for (const s of [-1, 1]) for (const y of [0.55, 0.95]) rod(new V3(s * hx, y, -D + 0.18 + (0.95 - y) * 0.05), new V3(s * (hx + 0.2), y, -D + 0.18 + (0.95 - y) * 0.05), 0.025, chrome); // the plate horns on the back
  const sc = a0.clone().addScaledVector(dir, 0.6); // the sled, a little up the rails
  { const g = new THREE.Group(); g.position.copy(sc); g.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir); group.add(g); const o = meshIn(g), r2 = pRB(o);
    for (const s of [-1, 1]) r2(0.07, 0.6, 0.07, s * rx, 0, 0, steel, 0.008); r2(0.5, 0.6, 0.03, 0, 0, 0.05, steel, 0.008); // the carriages on the rails, the plate between
    o(gymPadGeo(0.42, 0.62, 0.08, 1).translate(0, 0, 0.11), mats.foam); // the back pad
    for (const s of [-1, 1]) { o(gymPadGeo(0.1, 0.12, 0.2).translate(s * 0.17, 0.34, 0.17), mats.foam); o(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 14).rotateX(Math.PI / 2).translate(s * 0.32, 0.2, 0.15), grip); o(cylAt(new V3(s * 0.21, 0.2, 0.05), new V3(s * 0.32, 0.2, 0.09), 0.016, 0.016, 12), steel); o(cylAt(new V3(s * 0.22, -0.2, 0.0), new V3(s * 0.45, -0.2, 0.0), 0.025, 0.025, 14), chrome); } } // shoulder pads, handles, the sled's plate horns
  for (const s of [-1, 1]) rb(0.06, 0.06, 0.06, s * rx, a0.y + dir.y * 0.25, a0.z + dir.z * 0.25, new THREE.MeshStandardMaterial({ color: 0xd8262c, roughness: 0.5 }), 0.01); // the low safety stops
  void nrm; group.userData.ctrlPt = sc.clone();
}
DETAIL.hack = [FRAME_ROW('same', 'def')];

/* a trampoline: a steel frame (round or square) on legs, the black jumping mat on springs under a padded cover; the large ones on W legs with a
   safety net on padded poles; the small fitness one on short legs with a hand bar */
function trampGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = S.style || 'SR', big = st[0] === 'L', sq = st[1] === 'S', steel = frameMat(new THREE.MeshStandardMaterial({ color: 0x9da1a5, metalness: 0.75, roughness: 0.3 })), mat = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.9 }), rub = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.95 });
  const ft = big ? Math.min(0.9, H * 0.35) : H, pw = big ? 0.26 : 0.14, R = Math.min(W, D) / 2, hw = W / 2, hd = D / 2, rod = (a, b, r) => own(cylAt(a, b, r, r, 12), steel);
  const edge = (u, inset) => { if (!sq) { const a = u * Math.PI * 2; return new V3(Math.cos(a) * (R - inset), 0, cz + Math.sin(a) * (R - inset)); } const p = (u * 4) % 4, k = Math.floor(p), f = p - k, w = hw - inset, d = hd - inset; return [new V3(-w + 2 * w * f, 0, cz - d), new V3(w, 0, cz - d + 2 * d * f), new V3(w - 2 * w * f, 0, cz + d), new V3(-w, 0, cz + d - 2 * d * f)][k]; };
  const N = 96, ring = Array.from({ length: N + 1 }, (_, i) => edge(i / N, 0.02).setY(ft - 0.03)); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true, 'catmullrom', sq ? 0.02 : 0.5), 200, big ? 0.024 : 0.016, 8, true), steel); // the frame ring
  if (sq) { own(new THREE.BoxGeometry(W - 2 * pw, 0.006, D - 2 * pw).translate(0, ft - 0.035, cz), mat); } else own(new THREE.CircleGeometry(R - pw, 64).rotateX(-Math.PI / 2).translate(0, ft - 0.035, cz), mat); // the mat
  { const sp = big ? 72 : 32; for (let i = 0; i < sp; i++) { const u = (i + 0.5) / sp, a = edge(u, 0.03).setY(ft - 0.035), b = edge(u, pw + 0.01).setY(ft - 0.035); own(helixGeo(a, b, big ? 0.009 : 0.006, big ? 14 : 9, 0.0018), steel); } } // the springs, seen from below
  { const sh = new THREE.Shape(), pts = Array.from({ length: 97 }, (_, i) => edge(i / 96, -0.03)); pts.forEach((p, i) => i ? sh.lineTo(p.x, -(p.z - cz)) : sh.moveTo(p.x, -(p.z - cz))); const hole = new THREE.Path(); Array.from({ length: 97 }, (_, i) => edge(i / 96, pw - 0.01)).forEach((p, i) => i ? hole.lineTo(p.x, -(p.z - cz)) : hole.moveTo(p.x, -(p.z - cz))); sh.holes.push(hole);
    own(new THREE.ExtrudeGeometry(sh, { depth: big ? 0.035 : 0.025, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 4 }).rotateX(-Math.PI / 2).translate(0, ft - 0.02, cz), mats.foam); } // the padded cover over the springs
  const nl = big ? (sq ? 8 : 6) : (sq ? 4 : 6);
  for (let i = 0; i < nl; i++) { const u = (i + 0.5) / nl, top = edge(u, 0.05).setY(ft - 0.04), foot = edge(u, big ? -0.04 : 0.0).setY(0.02);
    if (big) { const t = edge(u + 0.04, 0.0), q = edge(u - 0.04, 0.0); const L = t.setY(0.02), Rr = q.setY(0.02); rod(top.clone().setY(ft - 0.06), L, 0.022); rod(top.clone().setY(ft - 0.06), Rr, 0.022); rod(L, Rr, 0.022); } // the W legs' feet on the ground
    else { rod(top, foot, 0.014); own(new THREE.SphereGeometry(0.022, 12, 8).scale(1, 0.6, 1).translate(foot.x, 0.013, foot.z), rub); } }
  if (big) { const nt = H - 0.04, net = texOnce('trampNet', 128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(30,30,32,0.85)'; x.lineWidth = 1.2; for (let i = 0; i <= w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } });
    net.wrapS = net.wrapT = THREE.RepeatWrapping; const nm = new THREE.MeshStandardMaterial({ map: net, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.9 });
    const np = sq ? 8 : 8, pole = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.8 });
    for (let i = 0; i < np; i++) { const u = i / np, b = edge(u, 0.04).setY(ft - 0.06), t = edge(u, 0.06).setY(nt); rod(b, b.clone().setY(ft + 0.05), 0.02); own(cylAt(b.clone().setY(ft + 0.05), t, 0.032, 0.032, 12), pole); }
    const top = Array.from({ length: 65 }, (_, i) => edge(i / 64, 0.06).setY(nt)); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(top, true, 'catmullrom', sq ? 0.05 : 0.5), 160, 0.012, 6, true), pole);
    if (sq) { for (const [w, d, x, z, ry] of [[W - 0.12, 0, 0, cz - hd + 0.06, 0], [W - 0.12, 0, 0, cz + hd - 0.06, 0], [D - 0.12, 0, -hw + 0.06, cz, Math.PI / 2], [D - 0.12, 0, hw - 0.06, cz, Math.PI / 2]]) { const g = new THREE.PlaneGeometry(w, nt - ft); const tx = nm.clone(); tx.map = net.clone(); tx.map.needsUpdate = true; tx.map.repeat.set(w / 0.4, (nt - ft) / 0.4); own(g.rotateY(ry).translate(x, (nt + ft) / 2, z), tx); void d; } }
    else { const g = new THREE.CylinderGeometry(R - 0.06, R - 0.06, nt - ft, 64, 1, true, 0.35, Math.PI * 2 - 0.7); const tx = nm.clone(); tx.map = net.clone(); tx.map.needsUpdate = true; tx.map.repeat.set(2 * Math.PI * R / 0.4, (nt - ft) / 0.4); own(g.translate(0, (nt + ft) / 2, cz), tx); } } // the net, its zipped door open toward you
  else if (dv('tbar') !== 'off') { const b = edge(sq ? 0.125 : 0.75, 0.04).setY(ft - 0.04), hy = Math.min(1.2, ft + 0.9); const bz = b.z; for (const s of [-1, 1]) rod(new V3(s * 0.12, ft - 0.04, bz), new V3(s * 0.12, hy - 0.05, bz + 0.05), 0.014); rod(new V3(0, hy, bz + 0.06), new V3(0, hy, bz + 0.06), 0.001); own(new THREE.CylinderGeometry(0.016, 0.016, 0.5, 14).rotateZ(Math.PI / 2).translate(0, hy, bz + 0.06), new THREE.MeshStandardMaterial({ color: 0x151516, roughness: 0.9 })); for (const s of [-1, 1]) rod(new V3(s * 0.12, hy - 0.05, bz + 0.05), new V3(s * 0.2, hy, bz + 0.06), 0.014); } // the hand bar at the back
  group.userData.standOn = { y: ft - 0.03, z: cz + (big ? 0 : 0.05), x: 0 };
}
DETAIL.tramp = [{ k: 'tbar', ko: '손잡이 바 (소형)', en: 'Hand bar (small)', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', show: () => (S.style || 'SR')[0] === 'S' }];

/* an escalator: the lower and upper landings with floor plates and yellow combs, the steps (cleated treads, yellow edge lines, risers) on a
   stepped line that curves into the incline and out again, stainless skirts, glass balustrades under black handrails looping round the newels,
   the cladding on the sides and underneath, the upper floor's slab and its wall, an emergency stop by the lower comb */
function escalGeo(group, W, D, H) {
  const own = meshIn(group), Rz = Math.max(1, H - 1.05), Lb = 2.2, Li = Math.max(1.5, D - 2 * Lb), tA = Rz / Li, Ws = Math.min(1.0, W - 0.6), sx = Ws / 2;
  const alu = new THREE.MeshStandardMaterial({ color: 0x9fa3a7, metalness: 0.7, roughness: 0.35 }), ss = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.85, roughness: 0.25 }), yel = new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.5 }), rail = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.5 }), glass = new THREE.MeshStandardMaterial({ color: 0xdfeef0, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }), conc = new THREE.MeshStandardMaterial({ color: 0xbdbcb8, roughness: 0.9 });
  const h = 0.9, f = (t) => t < -h ? 0 : t > h ? t : (t + h) ** 2 / (4 * h), yS = (u) => tA * (f(u - Lb) - f(u - Lb - Li)); // the step line: level, curving into the incline, level again (u: along, from the lower end)
  const cleat = texOnce('escCleat', 64, 64, (x, w, hh) => { x.fillStyle = '#9fa3a7'; x.fillRect(0, 0, w, hh); x.fillStyle = '#5d6165'; for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 2, hh); }); cleat.wrapS = cleat.wrapT = THREE.RepeatWrapping; cleat.repeat.set(Ws / 0.06, 1);
  const tread = new THREE.MeshStandardMaterial({ map: cleat, metalness: 0.6, roughness: 0.4 });
  const s0 = 1.0, s1 = D - 1.0, sd = 0.4; let yp = 0;
  for (let u = s0; u < s1 - 0.01; u += sd) { const y = yS(u + sd / 2), z = -(u + sd / 2); own(new THREE.BoxGeometry(Ws, 0.03, sd - 0.006).translate(0, y - 0.015, z), tread); // the tread
    for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.04, 0.002, sd - 0.01).translate(s * (sx - 0.02), y + 0.001, z), yel); own(new THREE.BoxGeometry(Ws, 0.002, 0.04).translate(0, y + 0.001, z + sd / 2 - 0.025), yel); // the yellow lines at its sides and nose
    if (y - yp > 0.005) own(new THREE.BoxGeometry(Ws, y - yp, 0.008).translate(0, (y + yp) / 2, z + sd / 2), alu); yp = y; } // the riser up from the step before
  for (const [u, y, sg] of [[0, 0, 1], [D, Rz, -1]]) { const z0 = -u, len = 1.0; own(new THREE.BoxGeometry(Ws + 0.3, 0.02, len - 0.08).translate(0, y + 0.01, z0 - sg * (len - 0.08) / 2), new THREE.MeshStandardMaterial({ map: cleat, metalness: 0.6, roughness: 0.35 })); own(new THREE.BoxGeometry(Ws, 0.012, 0.08).translate(0, y + 0.006, z0 - sg * (len - 0.04)), yel); } // the floor plates and the combs
  const zz = (u) => -u, deck = 0.12, ow = W / 2;
  { const sh = new THREE.Shape(), n = 60, top = []; for (let i = 0; i <= n; i++) { const u = (i / n) * D; top.push([u, yS(u) + deck]); } sh.moveTo(0, 0); top.forEach(([u, y]) => sh.lineTo(u, y)); sh.lineTo(D, Rz - 1.1); const ub = Lb + Li + 0.3; sh.lineTo(ub, Rz - 1.1); const u0 = Lb + 1.1 / tA; sh.lineTo(Math.max(Lb, u0), 0); sh.lineTo(0, 0);
    for (const s of [-1, 1]) own(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false, curveSegments: 4 }).rotateY(Math.PI / 2).translate(s * ow - (s > 0 ? 0.03 : 0), 0, 0), mats.foam); } // the side cladding
  { const pts = [], n = 80; for (let i = 0; i <= n; i++) { const u = (i / n) * D; pts.push(new V3(0, yS(u) + deck, zz(u))); } for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], m = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b); const g = new THREE.BoxGeometry(ow - sx - 0.04, 0.02, L + 0.004); g.rotateX(Math.atan2(b.y - a.y, -(b.z - a.z))); own(g.translate(s * (sx + 0.04 + (ow - sx - 0.04) / 2), m.y, m.z), ss); } } // the decking
  { const n = 80; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u0 = s0 + (i / n) * (s1 - s0), u1 = s0 + ((i + 1) / n) * (s1 - s0), a = new V3(0, yS(u0), zz(u0)), b = new V3(0, yS(u1), zz(u1)), L = a.distanceTo(b), m = a.clone().add(b).multiplyScalar(0.5); const g = new THREE.BoxGeometry(0.01, deck + 0.04, L + 0.003); g.rotateX(Math.atan2(b.y - a.y, -(b.z - a.z))); own(g.translate(s * (sx + 0.015), m.y + deck / 2 - 0.03, m.z), ss); const br = new THREE.BoxGeometry(0.02, 0.01, L + 0.003); br.rotateX(Math.atan2(b.y - a.y, -(b.z - a.z))); own(br.translate(s * (sx + 0.005), m.y + 0.06, m.z), rail); } } // the skirts and their brushes
  const gx = sx + 0.07, ry = 0.95, ue = 0.45; // the balustrade: glass under the handrail, rounded at the newels
  { const sh = new THREE.Shape(), n = 70, A = [], B = []; for (let i = 0; i <= n; i++) { const u = ue + (i / n) * (D - 2 * ue); A.push([u, yS(u) + ry - 0.04]); B.push([u, yS(u) + deck + 0.02]); } sh.moveTo(B[0][0], B[0][1]); A.forEach(([u, y]) => sh.lineTo(u, y)); for (let i = B.length - 1; i >= 0; i--) sh.lineTo(B[i][0], B[i][1]);
    for (const s of [-1, 1]) own(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }).rotateY(Math.PI / 2).translate(s * gx - 0.006, 0, 0), glass); }
  for (const s of [-1, 1]) { const pts = [], n = 90, x = s * (gx + 0.0); const r0 = (ry - 0.35) / 2; for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + (i / 10) * Math.PI; pts.push(new V3(x, yS(ue) + 0.35 + r0 + Math.sin(a) * r0 * -1 + 0, zz(ue - Math.cos(a) * r0 * 0.9 - 0.0))); } pts.reverse();
    for (let i = 1; i < n; i++) { const u = ue + (i / n) * (D - 2 * ue); pts.push(new V3(x, yS(u) + ry, zz(u))); } for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 - (i / 10) * Math.PI; pts.push(new V3(x, yS(D - ue) + 0.35 + r0 + Math.sin(a) * r0, zz(D - ue + Math.cos(a) * r0 * 0.9))); }
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.03, 8, false).scale(1, 1, 1), rail); } // the handrails, round the newels at each end
  own(new THREE.BoxGeometry(W + 0.6, 0.25, 1.4).translate(0, Rz - 0.125, -D + 0.7), conc); own(new THREE.BoxGeometry(W + 0.6, Rz - 0.25, 0.35).translate(0, (Rz - 0.25) / 2, -D + 0.175), conc); // the upper floor's slab and the wall under it
  { const bx = sx + 0.2, by = 0.3, bz = -0.3; own(new RoundedBoxGeometry(0.03, 0.12, 0.08, 2, 0.008).translate(bx, by, bz), yel); own(new THREE.BoxGeometry(0.05, by - 0.06, 0.06).translate(bx + 0.035, (by - 0.06) / 2, bz), ss); own(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 20).rotateZ(Math.PI / 2).translate(bx - 0.02, by, bz), new THREE.MeshStandardMaterial({ color: 0xd8262c, roughness: 0.4 })); } // the emergency stop
  const up = Lb + 1.0, k = Math.floor((up - s0) / sd), uu = s0 + k * sd + sd / 2; group.userData.standOn = { y: yS(uu) + 0.002, z: zz(uu), x: 0 }; // riding, a few steps up
}
DETAIL.escal = [];

NEWK.add('mgym'); NEWK.add('hack'); NEWK.add('tramp'); NEWK.add('escal');
Object.assign(NEWGEO, { mgym: mgymGeo, hack: hackGeo, tramp: trampGeo, escal: escalGeo });

/* an apartment's wall-mounted bin chute: a stainless panel set in the wall, the hopper door with its pull bar that tips out, a card reader and its
   screen above, the label plate, a drip lip */
/* a bin chute inlet built into the apartment corridor wall: only a stainless bezel stands proud of the wall, the hopper door sits flush in it,
   hinged at the bottom; on Play it tips forward and shows the dark chute behind */
function binwallGeo(group, W, D, H) {
  const own = meshIn(group), rb = pRB(own), ss = new THREE.MeshStandardMaterial({ color: 0xc8cbcf, metalness: 0.85, roughness: 0.28 }), dk = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.5 }), hole = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 1 }), scr = glowM(0x2a7de1, 0.6);
  const zw = -D, dh = H * 0.6, dy = H * 0.34, dw = W - 0.14, bt = 0.025; /* a 450×450 hopper opening in a 590×750 stainless faceplate (ProTenders, Multicomponents) */ // the wall's face, the door
  // the bezel: a frame flush round the outside, its face panel in the product colour, the hopper opening left as a hole in it
  rb(W, bt, D, 0, H - bt / 2, -D / 2, ss, 0.006); rb(W, bt, D, 0, bt / 2, -D / 2, ss, 0.006); for (const sx of [-1, 1]) rb(bt, H, D, sx * (W - bt) / 2, H / 2, -D / 2, ss, 0.006);
  const pz = zw + 0.012, top = H - bt, oT = dy + dh / 2, oB = dy - dh / 2; rb(W - 2 * bt, top - oT, 0.02, 0, (top + oT) / 2, pz, mats.foam, 0.004); rb(W - 2 * bt, oB - bt, 0.02, 0, (oB + bt) / 2, pz, mats.foam, 0.004); for (const sx of [-1, 1]) rb((W - 2 * bt - dw) / 2, dh, 0.02, sx * (dw + (W - 2 * bt - dw) / 2) / 2, dy, pz, mats.foam, 0.004); // the panel round the opening
  own(new THREE.PlaneGeometry(dw, dh).translate(0, dy, zw + 0.001), hole); rb(dw, 0.01, 0.03, 0, oB + 0.005, zw + 0.015, dk, 0.002); rb(dw, 0.01, 0.03, 0, oT - 0.005, zw + 0.015, dk, 0.002); for (const sx of [-1, 1]) rb(0.01, dh, 0.03, sx * (dw / 2 - 0.005), dy, zw + 0.015, dk, 0.002); // the chute behind: black, with the opening's dark lining
  const door = new THREE.Group(); door.position.set(0, oB, zw + 0.028); group.add(door); const dOwn = meshIn(door), drb = pRB(dOwn); // hinged on its bottom edge
  drb(dw - 0.008, dh - 0.008, 0.022, 0, dh / 2, 0, ss, 0.008); for (const sx of [-1, 1]) dOwn(new THREE.BoxGeometry(0.006, dh * 0.75, 0.18).translate(0, 0, -0.09).applyMatrix4(new THREE.Matrix4().makeRotationX(0)).translate(sx * (dw / 2 - 0.02), dh * 0.375 + 0.01, -0.012), ss); // the door and its side cheeks, which carry the rubbish down when it tips
  dOwn(cylAt(new V3(-(dw - 0.14) / 2, dh - 0.06, 0.045), new V3((dw - 0.14) / 2, dh - 0.06, 0.045), 0.012, 0.012, 16), dk); for (const sx of [-1, 1]) dOwn(cylAt(new V3(sx * (dw - 0.14) / 2, dh - 0.06, 0.01), new V3(sx * (dw - 0.14) / 2, dh - 0.06, 0.045), 0.01, 0.01, 12), ss); // the pull bar on its posts
  own(cylAt(new V3(-dw / 2 + 0.02, oB, zw + 0.028), new V3(dw / 2 - 0.02, oB, zw + 0.028), 0.008, 0.008, 12), ss); // the hinge
  const ry = H * 0.82; rb(0.18, 0.22, 0.012, 0, ry, pz + 0.014, dk, 0.01); own(new THREE.PlaneGeometry(0.12, 0.07).translate(0, ry + 0.05, pz + 0.021), scr); own(new THREE.CircleGeometry(0.03, 24).translate(0, ry - 0.055, pz + 0.021), new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 0.4 })); // the card reader, set flush in the panel
  const lbl = texOnce('binwallLbl', 256, 64, (x, w, h) => { x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c1d1f'; x.font = '700 28px Pretendard, Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('일반쓰레기', w / 2, h / 2 + 2); });
  own(new THREE.PlaneGeometry(W * 0.5, W * 0.125).translate(0, H * 0.92, pz + 0.011), new THREE.MeshBasicMaterial({ map: lbl }));
  group.userData.canopy = { set: (e) => { door.rotation.x = 0.75 * e; }, dur: 0.9 }; // tips forward on Play
  group.userData.ctrlPt = new V3(0, oB + dh - 0.06, zw + 0.075);
}
DETAIL.binwall = [];

/* a toolbox: a moulded plastic box with a lid, its long carry handle folded on top, two latches, an organiser tray inset in the lid; or a
   metal cantilever box, its two trays folded shut over the well, the handle bar across */
function toolboxGeo(group, W, D, H) {
  const own = meshIn(group), rb = pRB(own), cz = -D / 2, st = S.style || 'plastic', dk = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.55 }), ss = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.85, roughness: 0.3 });
  if (st === 'metal') { const b = H * 0.55; rb(W, b, D, 0, b / 2, cz, mats.foam, 0.01); for (const s of [-1, 1]) rb(W - 0.01, (H - b) * 0.42, D / 2 - 0.006, 0, b + (H - b) * 0.21, cz + s * D / 4, mats.foam, 0.008); // the well, the two trays folded shut
    for (const s of [-1, 1]) { own(cylAt(new V3(s * (W / 2 - 0.02), b - 0.02, cz), new V3(s * (W / 2 - 0.02), H - 0.02, cz), 0.007, 0.007, 10), ss); } own(cylAt(new V3(-(W / 2 - 0.02), H - 0.02, cz), new V3(W / 2 - 0.02, H - 0.02, cz), 0.011, 0.011, 14), dk); Object.assign(group.userData, { handle: new V3(0, H - 0.02, cz), handleAxis: 'x', handleR: 0.011 }); // the handle bar across on its arms
    for (const s of [-1, 1]) rb(0.03, 0.03, 0.012, s * W * 0.3, b - 0.02, 0.004, ss, 0.004); own(new THREE.BoxGeometry(W - 0.02, 0.003, 0.004).translate(0, b, 0.001), dk); return; } // the latches, the seam
  const b = H * 0.62; rb(W, b, D, 0, b / 2, cz, mats.foam, 0.02); rb(W + 0.006, H - b, D + 0.006, 0, b + (H - b) / 2 - 0.002, cz, dk, 0.02); // the box and its lid
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) rb(0.012, b * 0.7, 0.006, s * (W / 2 - 0.08 - i * 0.03), b * 0.5, 0.001, mats.foam, 0.003); // ribs on the front
  for (const s of [-1, 1]) { rb(0.05, 0.06, 0.016, s * W * 0.32, b, 0.008, new THREE.MeshStandardMaterial({ color: 0xe9e9e6, roughness: 0.45 }), 0.006); } // the latches over the seam
  for (const s of [-1, 1]) { rb(W * 0.7, 0.02, D * 0.24, 0, H + 0.008, cz + s * D * 0.32, new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.25, roughness: 0.1 }), 0.006); for (let i = 1; i < 4; i++) own(new THREE.BoxGeometry(0.003, 0.018, D * 0.22).translate(-W * 0.35 + i * W * 0.175, H + 0.008, cz + s * D * 0.32), dk); } // the clear organiser in the lid, its dividers
  { const hy = H + 0.05, hz = cz; Object.assign(group.userData, { handle: new V3(0, hy, hz), handleAxis: 'x', handleR: 0.012 }); own(cylAt(new V3(-W * 0.36, hy, hz), new V3(W * 0.36, hy, hz), 0.012, 0.012, 14), dk); for (const s of [-1, 1]) rb(0.022, 0.066, 0.034, s * W * 0.37, hy - 0.02, hz, dk, 0.006); } // the carry handle stood up along the middle, between the two organisers
  group.userData.ctrlPt = new V3(0, H + 0.016, cz + D * 0.32);
}
DETAIL.toolbox = [];

/* a first aid kit: a moulded hard case standing on its edge, a hinged lid facing you (a raised rim round a recessed panel, a raised white cross),
   two snap latches up top, a folding carry handle, hinge knuckles along the foot, rubber feet, keyhole slots on the back for a wall.
   Play lays the lid down flat: inside, a tray of dividers with bandage rolls, gauze pads, plasters, tape, scissors, gloves; elastic straps on the lid */
function firstaidHardGeo(group, W, D, H) {
  const own = meshIn(group), rb = pRB(own), wh = new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.4 }), dk = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.55 }), inn = new THREE.MeshStandardMaterial({ color: 0xe4e6e8, roughness: 0.7 }), stl = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.8, roughness: 0.3 });
  const ld = Math.min(D * 0.36, 0.04), bd = D - ld, t = 0.0035, r = Math.min(0.022, bd * 0.25);
  { const zc = -D + bd / 2; rb(W, H, t, 0, H / 2, -D + t / 2, mats.foam, 0.002); rb(W, t, bd, 0, t / 2, zc, mats.foam, 0.002); rb(W, t, bd, 0, H - t / 2, zc, mats.foam, 0.002); for (const sx of [-1, 1]) rb(t, H, bd, sx * (W / 2 - t / 2), H / 2, zc, mats.foam, 0.002); // the base shell: back, floor, roof, sides
    rb(W - 0.006, H - 0.006, 0.002, 0, H / 2, -D + t + 0.001, inn, 0.002); // its pale inside
    { const fw = 0.012, zr = -ld - 0.003; rb(W + 0.002, fw, 0.006, 0, H - fw / 2, zr, mats.foam, 0.003); rb(W + 0.002, fw, 0.006, 0, fw / 2, zr, mats.foam, 0.003); for (const sx of [-1, 1]) rb(fw, H - 2 * fw + 0.002, 0.006, sx * (W / 2 - fw / 2 + 0.001), H / 2, zr, mats.foam, 0.003); } } // the rim the lid closes on: a frame, open in the middle
  // the tray inside: dividers, then the supplies standing in their bays
  { const fz = -ld - 0.004, z0 = -D + t + 0.002, dep = fz - z0, zc = (fz + z0) / 2, ix = W / 2 - t, iy0 = t, iy1 = H - t;
    rb(0.003, iy1 - iy0, dep, -W * 0.12, (iy0 + iy1) / 2, zc, inn, 0.001); rb(0.003, iy1 - iy0, dep, W * 0.18, (iy0 + iy1) / 2, zc, inn, 0.001); rb(W * 0.3 - 0.006, 0.003, dep, W * 0.03, H * 0.5, zc, inn, 0.001); // two upright dividers, a shelf in the middle bay
    const bayL = (-ix + -W * 0.12) / 2, bayR = (W * 0.18 + ix) / 2, bwL = -W * 0.12 + ix - 0.006, bwR = ix - W * 0.18 - 0.006;
    for (let k = 0; k < 3; k++) { const rr = Math.min(0.022, bwL * 0.42, dep * 0.45), y = iy0 + rr + k * (rr * 2 - 0.0005); if (y + rr > iy1) break; own(new THREE.CylinderGeometry(rr, rr, Math.min(dep - 0.004, 0.06), 28).rotateX(Math.PI / 2).translate(bayL, y, zc), wh); own(new THREE.CylinderGeometry(rr * 0.35, rr * 0.35, Math.min(dep - 0.004, 0.06) + 0.001, 16).rotateX(Math.PI / 2).translate(bayL, y, zc), inn); } // bandage rolls, stacked
    for (let k = 0; k < 4; k++) rb(Math.min(0.07, W * 0.3 - 0.012), 0.008, Math.min(dep - 0.006, 0.075), W * 0.03, H * 0.5 + 0.006 + k * 0.009, zc, k % 2 ? wh : new THREE.MeshStandardMaterial({ color: 0xdfe9f2, roughness: 0.5 }), 0.002); // gauze pads in their sleeves, on the shelf
    rb(Math.min(0.06, W * 0.28), H * 0.2, Math.min(dep - 0.006, 0.05), W * 0.03, t + H * 0.1 + 0.001, zc, new THREE.MeshStandardMaterial({ color: 0xf1e0c8, roughness: 0.6 }), 0.003); // a box of plasters below it
    own(new THREE.TorusGeometry(Math.min(0.02, bwR * 0.25), 0.007, 10, 28).rotateY(Math.PI / 2).translate(bayR, iy0 + 0.024, zc), wh); // a roll of tape
    { const sg = new THREE.Group(); sg.position.set(bayR, iy0 + 0.05, zc); sg.rotation.x = Math.PI / 2; group.add(sg); const so = meshIn(sg); for (const sx of [-1, 1]) { so(new THREE.TorusGeometry(0.009, 0.0028, 8, 20).translate(sx * 0.008, 0, 0), dk); so(new THREE.BoxGeometry(0.004, 0.0015, 0.05).rotateY(sx * 0.12).translate(sx * 0.003, 0, 0.032), stl); } } // bandage scissors lying in the bay
    rb(Math.min(0.06, bwR - 0.004), H * 0.28, Math.min(dep - 0.006, 0.02), bayR, iy0 + H * 0.14 + 0.001, z0 + Math.min(dep - 0.006, 0.02) / 2 + 0.001, new THREE.MeshStandardMaterial({ color: 0x6fa8dc, roughness: 0.45 }), 0.004); // a pack of nitrile gloves, stood on the floor of the bay against the back
  }
  // the lid, hinged at its foot along the front edge: Play swings it down flat onto the table
  const lid = new THREE.Group(); lid.position.set(0, 0, 0); group.add(lid); const lo = meshIn(lid), lb = pRB(lo);
  lb(W, H, ld, 0, H / 2, -ld / 2, mats.foam, r); // the lid shell
  { const pw = W - 0.03, ph = H - 0.03, rim = new THREE.Shape(), rr0 = Math.min(0.02, pw * 0.1), rp = (sh, w, h, q) => { sh.moveTo(-w / 2 + q, -h / 2); sh.lineTo(w / 2 - q, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + q); sh.lineTo(w / 2, h / 2 - q); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - q, h / 2); sh.lineTo(-w / 2 + q, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - q); sh.lineTo(-w / 2, -h / 2 + q); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + q, -h / 2); };
    rp(rim, pw + 0.01, ph + 0.01, rr0 + 0.004); const hp = new THREE.Path(); rp(hp, pw, ph, rr0); rim.holes.push(hp); lo(new THREE.ExtrudeGeometry(rim, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 10 }).translate(0, H / 2, 0), mats.foam); // the raised rim round the panel
    const c = Math.min(pw, ph) * 0.5, tk = c * 0.34, cs = new THREE.Shape(), a = c / 2, b = tk / 2; [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]].forEach(([x, y], k) => (k ? cs.lineTo(x, y) : cs.moveTo(x, y))); lo(new THREE.ExtrudeGeometry(cs, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 2 }).translate(0, H * 0.53, 0), wh); // the raised white cross
    for (let k = 0; k < 2; k++) lb(pw * 0.5, 0.004, 0.002, 0, H * 0.53 - c / 2 - 0.016 - k * 0.008, 0.0012, wh, 0.001); } // a label band under it
  for (const sx of [-1, 1]) { lb(0.034, 0.03, 0.012, sx * W * 0.3, H - 0.012, 0.004, dk, 0.004); lb(0.024, 0.006, 0.006, sx * W * 0.3, H - 0.024, 0.009, dk, 0.002); } // the snap latches, their thumb lips
  { const ins = -ld + 0.001; lb(W - 0.02, H - 0.02, 0.002, 0, H / 2, ins - 0.001, inn, 0.008); for (const yy of [0.32, 0.68]) lb(W - 0.03, 0.012, 0.004, 0, H * yy, ins - 0.003, new THREE.MeshStandardMaterial({ color: 0x3c3f44, roughness: 0.9 }), 0.002); // the lid's inside, two elastic straps
    for (let k = 0; k < 3; k++) lb(0.028, 0.06, 0.006, -W * 0.25 + k * W * 0.25, H * 0.68, ins - 0.007, k === 1 ? new THREE.MeshStandardMaterial({ color: 0xf1e0c8, roughness: 0.6 }) : wh, 0.002); // sachets and a dressing tucked under the top strap
    lb(W * 0.5, 0.05, 0.004, 0, H * 0.32, ins - 0.006, new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.5 }), 0.002); } // a folded foil blanket under the lower
  // the outside fittings on the base
  { const kr = 0.0034, kl = W * 0.17, xs = [-0.4, -0.2, 0, 0.2, 0.4].map((f) => f * W), hm = new THREE.MeshStandardMaterial({ color: 0xbfc3c7, metalness: 0.75, roughness: 0.3 });
    own(new THREE.CylinderGeometry(0.0015, 0.0015, W * 0.98, 10).rotateZ(Math.PI / 2).translate(0, 0, 0), hm); // the hinge pin along the front foot, the lid turning about it
    xs.forEach((x, i) => { const kg = new THREE.CylinderGeometry(kr, kr, kl - 0.002, 18).rotateZ(Math.PI / 2).translate(x, 0, 0); if (i % 2) lo(kg, mats.foam); else { own(kg, mats.foam); own(new THREE.BoxGeometry(kl - 0.002, 0.0025, ld + 0.012).translate(x, -0.0028 + 0.0025 / 2, -(ld + 0.012) / 2), mats.foam); } }); } // knuckles alternating: the base's on leaves running back under the seam into the base, the lid's moulded into its foot
  for (const sx of [-1, 1]) for (const z of [-D + 0.012, -0.012]) own(new THREE.CylinderGeometry(0.006, 0.007, 0.004, 16).translate(sx * (W / 2 - 0.02), -0.0015, z), dk); // rubber feet
  { const hw = Math.min(0.07, W * 0.22), hz = -D + bd * 0.5, hy = H + 0.036; for (const sx of [-1, 1]) rb(0.014, 0.042, 0.02, sx * hw, H + 0.02, hz, dk, 0.004); Object.assign(group.userData, { handle: new V3(0, hy, hz), handleAxis: 'x', handleR: 0.008 }); own(cylAt(new V3(-hw, hy, hz), new V3(hw, hy, hz), 0.007, 0.007, 16), dk); own(new THREE.CylinderGeometry(0.008, 0.008, hw * 1.4, 16).rotateZ(Math.PI / 2).translate(0, hy, hz), new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.9 })); } // the carry handle stood up, its rubber grip
  for (const sx of [-1, 1]) { own(new THREE.CircleGeometry(0.006, 16).rotateY(Math.PI).translate(sx * W * 0.3, H * 0.78, -D - 0.0003), dk); own(new THREE.PlaneGeometry(0.004, 0.01).rotateY(Math.PI).translate(sx * W * 0.3, H * 0.78 - 0.008, -D - 0.0003), dk); } // keyhole slots for a wall
  group.userData.canopy = { set: (e) => { lid.rotation.x = e * Math.PI / 2; }, dur: 1.1 };
  group.userData.ctrlPt = new V3(0, H - 0.012, 0.01);
}
DETAIL.firstaid = [];

/* a traffic cone: a square black rubber base, the orange cone with reflective white collars, a hollow top */
function tconeGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, bh = Math.max(0.02, H * 0.045), rb0 = Math.min(W, D) * 0.33, rt = Math.min(W, D) * 0.06, refl = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.25, metalness: 0.2 });
  own(new RoundedBoxGeometry(W, bh, D, 2, Math.min(0.02, bh * 0.4)).translate(0, bh / 2, cz), new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.9 })); // the base
  const r = (y) => rb0 + (rt - rb0) * ((y - bh) / (H - bh)); own(lathe([[rb0 + 0.01, bh], [rb0, bh + 0.01], [rt, H], [rt - 0.008, H], [rb0 - 0.01, bh + 0.01]], 48).translate(0, 0, cz), mats.foam); // the cone, a hollow at the top
  const bands = H > 0.6 ? [[0.42, 0.13], [0.65, 0.08]] : [[0.5, 0.15]]; for (const [u, w] of bands) { const y0 = bh + (H - bh) * u, y1 = y0 + H * w; own(lathe([[r(y0) + 0.002, y0], [r(y1) + 0.002, y1]], 48).translate(0, 0, cz), refl); } // the reflective collars
}
DETAIL.tcone = [];

/* a first aid box as sold for homes: a moulded tub, a clear lid hinged at the back with its carry handle, a latch tab in front with a cross on it,
   a cantilever pair of trays inside. Play: the latch drops, the lid swings back, the trays rise on their arms, the back one higher, opening in steps */
function firstaidGeo(group, W, D, H) {
  if (S.style === 'hard') return firstaidHardGeo(group, W, D, H);
  const own = meshIn(group), rb = pRB(own), cz = -D / 2, t = 0.003, bh = H * 0.56, lh = H - bh;
  const clear = new THREE.MeshPhysicalMaterial({ color: 0xf2f6f8, roughness: 0.2, transparent: true, opacity: 0.42, transmission: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const tray = new THREE.MeshPhysicalMaterial({ color: 0xf6f8fa, roughness: 0.3, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
  const wh = new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.45 }), grn = new THREE.MeshStandardMaterial({ color: 0x1f9d4a, roughness: 0.4 }), M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 });
  const shell = (o, w, h, d, x, y, z, m, open) => { const b = pRB(o); b(w, t, d, x, y + t / 2, z, m, 0.002); for (const sx of [-1, 1]) b(t, h, d, x + sx * (w / 2 - t / 2), y + h / 2, z, m, 0.002); for (const sz of [-1, 1]) b(w, h, t, x, y + h / 2, z + sz * (d / 2 - t / 2), m, 0.002); }; // an open box: floor and four walls
  // the tub
  { rb(W, t * 2, D, 0, t, cz, mats.foam, 0.004); for (const sx of [-1, 1]) rb(t * 2, bh, D, sx * (W / 2 - t), bh / 2, cz, mats.foam, 0.003); for (const sz of [-1, 1]) rb(W, bh, t * 2, 0, bh / 2, cz + sz * (D / 2 - t), mats.foam, 0.003); rb(W + 0.006, 0.008, D + 0.006, 0, bh - 0.004, cz, mats.foam, 0.004); // floor, walls, the rolled rim
    for (const sx of [-1, 1]) rb(0.004, bh * 0.5, D * 0.6, sx * (W / 2 + 0.001), bh * 0.42, cz, mats.foam, 0.002); for (const sz of [-1, 1]) rb(W * 0.8, 0.004, 0.003, 0, bh * 0.32, cz + sz * (D / 2 + 0.0005), mats.foam, 0.001); // moulded side bosses, a rib round the waist
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.008, 0.009, 0.003, 16).translate(sx * (W / 2 - 0.03), -0.0012, cz + sz * (D / 2 - 0.025)), M(0x2a2b2e)); } // feet
  // supplies in the tub
  { const y0 = t * 2; rb(W * 0.42, 0.03, D * 0.6, -W * 0.22, y0 + 0.015, cz + D * 0.1, wh, 0.004); rb(W * 0.4, 0.004, D * 0.5, -W * 0.22, y0 + 0.032, cz + D * 0.1, M(0x2f7d5a), 0.001); // a large dressing in its sleeve
    for (let k = 0; k < 2; k++) own(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 24).rotateZ(Math.PI / 2).translate(W * 0.12 + k * 0.055, y0 + 0.022, cz - D * 0.15), wh); // bandage rolls
    rb(0.03, 0.08, 0.03, W * 0.32, y0 + 0.04, cz + D * 0.12, M(0x3f78c4), 0.006); own(new THREE.CylinderGeometry(0.009, 0.012, 0.02, 16).translate(W * 0.32, y0 + 0.09, cz + D * 0.12), wh); // a bottle of antiseptic
    rb(0.07, 0.022, 0.05, W * 0.18, y0 + 0.011, cz + D * 0.2, M(0xd8483a), 0.004); } // a pack of plasters
  // the trays, each on its arms
  const tw = W - 0.03, td = D * 0.46, th = 0.032, y0 = bh - th - 0.004, trays = [], Lk = [];
  for (const [k, zc] of [[0, cz + D * 0.24], [1, cz - D * 0.24]]) { const g = new THREE.Group(); g.position.set(0, y0, zc); group.add(g); const o = meshIn(g), b = pRB(o); shell(o, tw, th, td, 0, 0, 0, tray); b(0.002, th, td - 0.006, -tw * 0.18, th / 2, 0, tray, 0.001); b(0.002, th, td - 0.006, tw * 0.2, th / 2, 0, tray, 0.001); // the tray, two dividers
    if (k === 0) { b(tw * 0.28, 0.018, td * 0.7, -tw * 0.33, 0.012, 0, M(0xf1e0c8), 0.003); for (let i = 0; i < 3; i++) b(0.03, 0.004, td * 0.6, tw * 0.01 + i * 0.0, 0.006 + i * 0.005, 0, i % 2 ? wh : M(0xdfe9f2), 0.001); o(new THREE.CylinderGeometry(0.02, 0.02, 0.022, 28).translate(tw * 0.34, 0.014, 0), M(0xff8a3c)); o(new THREE.CylinderGeometry(0.0205, 0.0205, 0.006, 28).translate(tw * 0.34, 0.027, 0), wh); } // plasters, swabs, an ointment pot
    else { for (let i = 0; i < 3; i++) b(0.045, 0.026, td * 0.62, -tw * 0.36 + i * 0.05, 0.016, 0, i === 1 ? M(0x8fc0e8) : wh, 0.003); b(0.05, 0.008, td * 0.5, tw * 0.33, 0.007, 0, wh, 0.002); { const sg = new THREE.Group(); sg.position.set(tw * 0.02, 0.006, 0); g.add(sg); const so = meshIn(sg); for (const sx of [-1, 1]) { so(new THREE.TorusGeometry(0.008, 0.0025, 8, 18).rotateX(Math.PI / 2).translate(sx * 0.007, 0, td * 0.22), M(0x9aa0a6)); so(new THREE.BoxGeometry(0.0035, 0.0015, td * 0.42).translate(sx * 0.002, 0, -td * 0.02), new THREE.MeshStandardMaterial({ color: 0xcfd3d6, metalness: 0.8, roughness: 0.3 })); } } } // boxes of medicine, a sachet strip, scissors
    trays.push([g, zc, k]); }
  const arm = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.4 }); const link = () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.005, 1, 0.01), arm); m.castShadow = true; group.add(m); return m; };
  const LL = [0.085, 0.12], P0 = 0.25, P1 = 1.85, att = trays.map(([g, zc, k]) => ({ A: new V3(0, y0 + th * 0.5 - LL[k] * Math.sin(P0), zc + (k ? 0.3 : -0.3) * td - LL[k] * Math.cos(P0)), off: (k ? 0.3 : -0.3) * td })); // each tray rides on parallel links: their foot fixed on the tub's wall, their head on the tray's side
  for (let n = 0; n < 8; n++) Lk.push(link());
  // the lid: hinged along the back of the rim
  const lid = new THREE.Group(); lid.position.set(0, bh, -D); group.add(lid); const lo = meshIn(lid), lb = pRB(lo);
  lb(W + 0.004, t * 1.4, D + 0.004, 0, lh - t * 0.7, D / 2, clear, 0.008); for (const sx of [-1, 1]) lb(t * 1.4, lh, D + 0.004, sx * (W / 2 + 0.002 - t * 0.7), lh / 2, D / 2, clear, 0.004); for (const sz of [0, 1]) lb(W + 0.004, lh, t * 1.4, 0, lh / 2, sz ? D + 0.002 - t * 0.7 : t * 0.7 - 0.002, clear, 0.004); // the clear lid
  lb(W + 0.008, 0.006, D + 0.008, 0, 0.003, D / 2, clear, 0.003); // its lip over the rim
  { const hw = Math.min(0.11, W * 0.34), hy = lh + 0.022; for (const sx of [-1, 1]) lb(0.016, 0.026, 0.026, sx * hw / 2, lh + 0.011, D / 2, mats.foam, 0.004); lb(hw + 0.016, 0.014, 0.028, 0, hy, D / 2, mats.foam, 0.006); lb(hw * 0.6, 0.003, 0.012, 0, hy + 0.0075, D / 2, M(0xd8483a), 0.001); } // the carry handle on top, a red label inlay
  for (const sx of [-1, 1]) lo(new THREE.CylinderGeometry(0.005, 0.005, W * 0.16, 14).rotateZ(Math.PI / 2).translate(sx * W * 0.3, 0, -0.002), mats.foam); // hinge knuckles
  // the latch tab on the front, a cross on it
  const lat = new THREE.Group(); lat.position.set(0, bh - 0.022, -0.001); group.add(lat); const ao = meshIn(lat), ab = pRB(ao);
  ab(0.05, 0.05, 0.007, 0, 0.022, 0.0035, wh, 0.006); ab(0.03, 0.009, 0.0025, 0, 0.022, 0.0075, grn, 0.001); ab(0.009, 0.03, 0.0025, 0, 0.022, 0.0075, grn, 0.001); // the tab, its green cross
  own(new THREE.CylinderGeometry(0.004, 0.004, 0.056, 12).rotateZ(Math.PI / 2).translate(0, bh - 0.022, 0.002), wh); // its pivot
  const st = (e) => { const eL = Math.min(1, e / 0.2), eD = Math.min(1, Math.max(0, (e - 0.15) / 0.45)), eT = Math.max(0, (e - 0.5) / 0.5), sm = (x) => x * x * (3 - 2 * x);
    lat.rotation.x = sm(eL) * 1.9; lid.rotation.x = -sm(eD) * 1.95;
    let li = 0; trays.forEach(([g, zc, k]) => { const ph = P0 + (P1 - P0) * sm(eT), L = LL[k], A = att[k].A, B = new V3(0, A.y + L * Math.sin(ph), A.z + L * Math.cos(ph)); g.position.set(0, B.y - th * 0.5, B.z - att[k].off);
      for (const sx of [-1, 1]) for (const dz of [-1, 1]) { const m = Lk[li++], a = new V3(sx * (W / 2 - 0.007), A.y, A.z + dz * 0.022), b = new V3(sx * (tw / 2 + 0.003), B.y, B.z + dz * 0.022), d = b.clone().sub(a), len = Math.max(0.001, d.length()); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, len + 0.008, 1); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); } }); };
  st(0); group.userData.canopy = { set: st, dur: 2.2 };
  group.userData.ctrlPt = new V3(0, bh, 0.006);
}
NEWK.add('binwall'); NEWK.add('toolbox'); NEWK.add('firstaid'); NEWK.add('tcone');
Object.assign(NEWGEO, { binwall: binwallGeo, toolbox: toolboxGeo, firstaid: firstaidGeo, tcone: tconeGeo });
/* an open wastebasket for a room: no lid, no pedal; a slightly tapered round or square body with a rolled rim, a grip slot each side,
   the bin bag folded down over the rim, a crumpled sheet or two inside */
function openBinGeo(group, W, D, H) {
  const own = meshIn(group), sq = dv('form') === 'cube', cz = -D / 2, V2 = THREE.Vector2, tp = 0.86, bag = new THREE.MeshStandardMaterial({ color: 0xe9eaec, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }), dk = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.9, side: THREE.DoubleSide });
  const ring = (w, d, y, r) => { const n = 64, pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); if (sq) { const e = 0.18, x = Math.sign(c) * Math.pow(Math.abs(c), e), z = Math.sign(s) * Math.pow(Math.abs(s), e); pts.push(new V3(x * w / 2, y, cz + z * d / 2)); } else pts.push(new V3(c * w / 2, y, cz + s * d / 2)); } return pts; };
  const skin = (rings, m, side) => { const n = rings[0].length, pos = [], idx = []; for (const r of rings) for (const p of r) pos.push(p.x, p.y, p.z); for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const mm = m.clone ? m.clone() : m; mm.side = side || THREE.DoubleSide; return own(g, mm); };
  const lvl = []; for (let k = 0; k <= 12; k++) { const y = 0.001 + (H - 0.013) * k / 12, f = tp + (1 - tp) * k / 12; lvl.push(ring(W * f - 0.006, D * f - 0.006, y, 0)); } skin(lvl, mats.foam); // the walls, tapering in to the foot
  { const fp = ring(W * tp - 0.008, D * tp - 0.008, 0, 0), sh = new THREE.Shape(fp.map((p) => new V2(p.x, -(p.z - cz)))); own(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2).translate(0, 0.001, cz), mats.foam); } // the floor
  skin([ring(W - 0.002, D - 0.002, H - 0.01, 0), ring(W + 0.008, D + 0.008, H - 0.004, 0), ring(W + 0.008, D + 0.008, H - 0.022, 0), ring(W - 0.006, D - 0.006, H - 0.03, 0)], mats.foam); // the rolled rim
  const bl = []; for (let k = 0; k <= 8; k++) { const y = 0.03 + (H - 0.04) * k / 8, f = tp + (1 - tp) * (y / H); bl.push(ring(W * f - 0.02, D * f - 0.02, y, 0)); } skin(bl, bag); // the bag lining the inside
  { const fold = [ring(W - 0.012, D - 0.012, H - 0.006, 0), ring(W + 0.012, D + 0.012, H + 0.002, 0), ring(W + 0.016, D + 0.016, H - 0.05, 0), ring(W + 0.014, D + 0.014, H - 0.075, 0)]; for (let j = 0; j < fold[3].length; j++) fold[3][j].y += Math.sin(j * 0.39) * 0.006 + Math.sin(j * 0.98) * 0.003; skin(fold, bag); } // folded down over the rim, its hem uneven
  own(new THREE.CylinderGeometry(W * tp / 2 - 0.022, W * tp / 2 - 0.022, 0.004, 40).scale(1, 1, D / W).translate(0, 0.034, cz), dk); // the dark bottom
  for (const [x, z, r] of [[-0.04, -0.03, 0.05], [0.05, 0.04, 0.042]]) { const g = new THREE.IcosahedronGeometry(Math.min(r, W * 0.18), 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(i * 12.9898) * 0.22; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.85, p.getZ(i) * k); } g.computeVertexNormals(); own(g.translate(x * W / 0.3, 0.07, cz + z * D / 0.3), new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.9, flatShading: true })); } // crumpled paper
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.006, 0.026, D * 0.3, 2, 0.003).translate(sx * (W / 2 - 0.004), H - 0.06, cz), dk); // the grip slots
  group.userData.ctrlPt = new V3(0, H, cz);
}
BIN_STYLE.openbin = openBinGeo;
