/* ---------- batch I: printers, tea and coffee, radio, lights and signals, signs, cups, boxes, tablets, baths, booth ---------- */
const greyM = (c = 0xd9dadc, r = 0.55) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const glassM = () => new THREE.MeshPhysicalMaterial({ color: 0xeef5f7, roughness: 0.05, transmission: 0.85, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
const glowM = (c, i = 1.2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 });
const labelTex = (key, w, h, draw) => texOnce(key, w, h, draw);
const sheetM = () => new THREE.MeshStandardMaterial({ color: 0xfbfbf8, roughness: 0.9 });
const keyRow = (own, n, x0, dx, y, z, m, w = 0.009, d = 0.009) => { for (let i = 0; i < n; i++) own(new RoundedBoxGeometry(w, 0.003, d, 2, 0.0012).translate(x0 + i * dx, y, z), m); };

/* a printer: an inkjet (low, a feed tray standing up at the back), a laser (a taller block, the output bin sunk in its top, a paper cassette at the foot),
   a desktop multifunction (a printer with a flatbed scanner on top: its lid lifts on Play), an office copier (a cabinet of paper drawers, the engine, a
   document feeder on top that lifts on Play, a touch panel on an arm at the front) */
function printerGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'laser', cz = -D / 2, dk = darkM(), lg = greyM(0xc9cacc), scr = glowM(0x7fd0ff, 0.6);
  const panel = (x, y, z, w, tilt) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = -tilt; group.add(g); const o = meshIn(g); o(new RoundedBoxGeometry(w, 0.012, 0.06, 2, 0.004), dk); o(new THREE.PlaneGeometry(w * 0.42, 0.034).rotateX(-Math.PI / 2).translate(-w * 0.22, 0.0062, 0), scr); keyRow(o, 3, w * 0.08, 0.016, 0.0072, 0.0, lg); o(new THREE.CircleGeometry(0.006, 20).rotateX(-Math.PI / 2).translate(w * 0.4, 0.0064, 0), glowM(0x58d68d, 0.8)); g.updateMatrix(); return new V3(w * 0.08, 0.009, 0).applyMatrix4(g.matrix); }; /* in the product's own frame: the group may already stand on the table */
  const paperOut = (y, z, w, d, tilt = 0, x = 0) => own(new BoxG(w, 0.0015, d).rotateX(tilt).translate(x, y, z), sheetM());
  if (st === 'inkjet') {
    const bh = H * 0.62; kit(group, mats.foam).box(W, bh, D * 0.86, 0, bh / 2, -D * 0.43 - D * 0.07, 0, 0.012);
    own(new RoundedBoxGeometry(W * 0.62, 0.012, 0.004, 2, 0.002).translate(0, bh * 0.4, -D * 0.07 + 0.001), dk); // the output slot
    kit(group, lg).box(W * 0.56, 0.006, D * 0.2, 0, bh * 0.28, -D * 0.07 + D * 0.08, 0, 0.002); paperOut(bh * 0.28 + 0.004, -D * 0.07 + D * 0.05, W * 0.48, D * 0.22); // the pulled-out tray, a page on it
    const fy = bh - 0.01, g = new THREE.Group(); g.position.set(0, fy, -D * 0.93 + 0.012); g.rotation.x = -0.5; group.add(g); const o = meshIn(g); o(new RoundedBoxGeometry(W * 0.62, H * 0.62, 0.006, 2, 0.002).translate(0, H * 0.3, 0), lg); o(new BoxG(W * 0.52, H * 0.5, 0.0015).translate(0, H * 0.27, 0.004), sheetM()); // the feed tray at the back, paper in it
    inkjetTrim(own, W, D, bh, -D * 0.07);
    group.userData.ctrlPt = panel(W * 0.28, bh + 0.002, -D * 0.2, W * 0.36, 0);
    return;
  }
  if (st === 'laser') {
    kit(group, mats.foam).box(W, H, D, 0, H / 2, cz, 0, 0.014);
    own(new RoundedBoxGeometry(W * 0.62, 0.02, D * 0.5, 2, 0.004).rotateX(0.12).translate(-W * 0.08, H - 0.008, cz + D * 0.05), dk); paperOut(H - 0.006, cz + D * 0.08, W * 0.5, D * 0.34, 0.12); // the output bin sunk in the top, a page in it
    own(new RoundedBoxGeometry(W - 0.02, H * 0.22, 0.006, 2, 0.002).translate(0, H * 0.13, 0.001), mats.trim); own(new RoundedBoxGeometry(W * 0.3, 0.012, 0.01, 2, 0.004).translate(0, H * 0.2, 0.006), dk); // the paper cassette, its grip
    own(new BoxG(W - 0.03, 0.002, 0.002).translate(0, H * 0.62, 0.0005), dk); // the front door's seam
    group.userData.ctrlPt = panel(W * 0.33, H + 0.003, cz + D * 0.3, W * 0.26, 0.15);
    return;
  }
  if (st === 'mfp') {
    const bh = H * 0.66, sh = H - bh - 0.035; kit(group, mats.foam).box(W, bh, D, 0, bh / 2, cz, 0, 0.014);
    own(new RoundedBoxGeometry(W * 0.12, 0.035, D * 0.9, 2, 0.006).translate(W / 2 - W * 0.06, bh + 0.0175, cz), mats.foam); // the pillar the scanner sits on, the output gap beside it
    paperOut(bh + 0.0009, cz + D * 0.06, W * 0.6, D * 0.6); own(new RoundedBoxGeometry(W - 0.02, H * 0.2, 0.006, 2, 0.002).translate(0, H * 0.12, 0.001), mats.trim);
    kit(group, mats.foam).box(W, sh * 0.6, D, 0, bh + 0.035 + sh * 0.3, cz, 0, 0.01); // the scanner bed
    own(new THREE.PlaneGeometry(W * 0.8, D * 0.72).rotateX(-Math.PI / 2).translate(0, bh + 0.035 + sh * 0.6 + 0.0006, cz), new THREE.MeshPhysicalMaterial({ color: 0x9fb4bb, roughness: 0.05, metalness: 0.3 })); // its glass
    const lid = new THREE.Group(); lid.position.set(0, bh + 0.035 + sh * 0.6, -D - 0.005); group.add(lid); backHinges(own, meshIn(lid), lid.position, { xs: [-W * 0.32, W * 0.32], len: 0.045, r: 0.007, y: lid.position.y, z: -D - 0.005, zb: -D, zl: -D, hb: sh * 0.4, hl: sh * 0.28, in: 0.004, m: dk }); meshIn(hung(lid, 0, 0, 0.005))(new RoundedBoxGeometry(W, sh * 0.4, D, 2, 0.008).translate(0, sh * 0.2, D / 2), mats.foam);
    group.userData.canopy = { set: (e) => { lid.rotation.x = -e * 1.1; }, dur: 1.2 }; // Play lifts the lid
    group.userData.ctrlPt = panel(-W * 0.08, bh + 0.004, -0.02, W * 0.56, 0.55);
    return;
  }
  // the office copier
  const cab = H * 0.42, eng = H * 0.36, top = cab + eng, cm = mats.foam;
  kit(group, cm).box(W, cab, D, 0, cab / 2, cz, 0, 0.01);
  for (let i = 0; i < 3; i++) { const y = cab * (0.18 + i * 0.3); own(new BoxG(W - 0.02, 0.003, 0.003).translate(0, y + cab * 0.14, 0.0005), dk); own(new RoundedBoxGeometry(W * 0.3, 0.018, 0.012, 2, 0.005).translate(0, y + cab * 0.07, 0.006), dk); } // the paper drawers, their grips
  kit(group, cm).box(W, eng, D, 0, cab + eng / 2, cz, 0, 0.01);
  own(new BoxG(W * 0.5, eng * 0.18, 0.003).translate(-W * 0.1, cab + eng * 0.72, 0.0012), dk); // the front door's dark band
  kit(group, lg).box(W * 0.3, 0.008, D * 0.55, -W / 2 - W * 0.13, cab + eng * 0.5, cz, 0, 0.003); paperOut(cab + eng * 0.5 + 0.00475, cz, W * 0.26, D * 0.4, 0, -W / 2 - W * 0.13); // the side output tray, copies lying on it
  own(new BoxG(W * 0.03, eng * 0.4, D * 0.4).translate(-W / 2 - W * 0.01, cab + eng * 0.5, cz), lg);
  const sb = H - top, bed = sb * 0.45; kit(group, cm).box(W, bed, D, 0, top + bed / 2, cz, 0, 0.008);
  const ab = D * 0.04, adf = new THREE.Group(); adf.position.set(0, top + bed + 0.006, -D + ab - 0.006); group.add(adf); const ao = meshIn(hung(adf, 0, -0.006, 0.006 - ab)); for (const s of [-1, 1]) { const P = adf.position.clone().setX(s * W * 0.3), am = meshIn(adf); knuckles(own, am, adf.position, P, 'x', 0.07, 0.0085, dk, 3); for (const q of [-1, 1]) own(new BoxG(0.022, 0.012, 0.014).translate(P.x + q * 0.0233, top + bed + 0.001, P.z), dk); am(new RoundedBoxGeometry(0.022, 0.026, 0.02, 2, 0.003).translate(P.x, 0.015, 0.008), dk); } // two hinges on the back edge of the bed
  ao(new RoundedBoxGeometry(W * 0.92, sb - bed, D * 0.92, 2, 0.01).translate(0, (sb - bed) / 2, D / 2), cm); ao(new BoxG(W * 0.6, 0.002, D * 0.5).translate(-W * 0.08, sb - bed + 0.001, D * 0.45), sheetM()); // the document feeder, originals on it
  group.userData.canopy = { set: (e) => { adf.rotation.x = -e * 1.0; }, dur: 1.4 };
  const arm = new THREE.Group(); arm.position.set(W * 0.3, top + bed * 0.5, 0.02); group.add(arm); meshIn(arm)(new RoundedBoxGeometry(0.06, 0.03, 0.08, 2, 0.008).translate(0, 0, -0.03), dk);
  const tp = new THREE.Group(); tp.position.set(W * 0.3, top + bed * 0.6, 0.08); tp.rotation.x = -0.7; group.add(tp); const to = meshIn(tp); to(new RoundedBoxGeometry(0.26, 0.016, 0.17, 2, 0.006), dk); to(new THREE.PlaneGeometry(0.2, 0.12).rotateX(-Math.PI / 2).translate(0, 0.0082, 0), scr);
  tp.updateMatrix(); group.userData.ctrlPt = new V3(0, 0.01, 0).applyMatrix4(tp.matrix);
}
DETAIL.printer = [];

/* a teapot: round-bellied (for an English breakfast pot of black tea), or a small side-handled pot for green tea; a lid with a knob, a spout, the handle */
/* a tube along a curve whose radius changes along it (a spout tapering to its tip, a handle thicker at its roots), optionally oval in section (ex: the width across the curve's binormal) */
function taperTube(curve, n, rf, ex = 1, radial = 16) {
  const fr = curve.computeFrenetFrames(n, false), pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = curve.getPointAt(t), N = fr.normals[i], B = fr.binormals[i], r = rf(t); for (let j = 0; j <= radial; j++) { const a = (j / radial) * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r * ex; pos.push(p.x + N.x * c + B.x * s, p.y + N.y * c + B.y * s, p.z + N.z * c + B.z * s); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return outward(g);
}
/* a smooth lathe profile through control points (r, y), sampled along a centripetal spline */
const smoothProfile = (pts, n = 48) => { const c = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new V3(r, y, 0)), false, 'centripetal'); return c.getSpacedPoints(n).map((p) => new THREE.Vector2(Math.max(0.0005, p.x), p.y)); };

/* a teacup on its saucer: a flared cup with a foot ring and a loop handle, the tea in it; the saucer with its well */
function teacupOn(own, x, z, col, tea, s = 1) {
  const cm = Object.assign(col.clone(), { side: THREE.DoubleSide }), y0 = 0.0006;
  own(new THREE.LatheGeometry(smoothProfile([[0.001, 0], [0.034 * s, 0], [0.036 * s, 0.002], [0.03 * s, 0.004], [0.042 * s, 0.007], [0.066 * s, 0.013], [0.07 * s, 0.016], [0.068 * s, 0.0165]], 28), 56).translate(x, y0, z), cm); // the saucer, its foot and well
  const cy = y0 + 0.0004, ch = 0.056 * s, /* its foot down in the saucer's well */ prof = smoothProfile([[0.001, 0], [0.022 * s, 0], [0.024 * s, 0.003], [0.022 * s, 0.006], [0.028 * s, 0.012], [0.036 * s, ch * 0.45], [0.042 * s, ch * 0.85], [0.045 * s, ch], [0.0435 * s, ch], [0.04 * s, ch * 0.84], [0.034 * s, ch * 0.44], [0.026 * s, 0.014], [0.001, 0.012]], 40);
  own(new THREE.LatheGeometry(prof, 56).translate(x, cy, z), cm); // the cup, thin-walled, flaring to its rim
  own(new THREE.CircleGeometry(0.0395 * s, 48).rotateX(-Math.PI / 2).translate(x, cy + ch * 0.78, z), tea); // the tea
  const hc = new THREE.CatmullRomCurve3([new V3(0.033 * s, ch * 0.78, 0), new V3(0.052 * s, ch * 0.82, 0), new V3(0.06 * s, ch * 0.58, 0), new V3(0.05 * s, ch * 0.34, 0), new V3(0.031 * s, ch * 0.3, 0)]);
  own(taperTube(hc, 24, (t) => 0.0042 * s * (1 + 0.35 * Math.abs(t - 0.5) * 2), 1.5, 12).translate(x, cy, z), col); // its handle, out to the right
}

function teapotGeo(group, W, D, H) {
  const V2 = THREE.Vector2;
  if (S.style === 'set') { const own = meshIn(group), cz = -D / 2, wood = new THREE.MeshStandardMaterial({ color: 0x7a4e2e, roughness: 0.65 }), cm = mats.foam, th = 0.018, top = th + 0.0008; // a green tea set (다기): the side-handled pot, the cooling bowl (숙우) and two small cups on a wooden tray (다반), each resting just on its top
    own(new RoundedBoxGeometry(W, th - 0.004, D, 3, 0.005).translate(0, (th - 0.004) / 2, cz), wood); // the tray
    for (const s of [-1, 1]) { own(new RoundedBoxGeometry(W, 0.008, 0.012, 2, 0.004).translate(0, th - 0.004 + 0.004, cz + s * (D / 2 - 0.006)), wood); own(new RoundedBoxGeometry(0.012, 0.008, D - 0.024, 2, 0.004).translate(s * (W / 2 - 0.006), th - 0.004 + 0.004, cz), wood); } // its raised rim
    for (let i = 1; i < 9; i++) own(new BoxG(0.0015, 0.0008, D - 0.03).translate(-W / 2 + 0.012 + i * (W - 0.024) / 9, th - 0.004 + 0.0004, cz), new THREE.MeshStandardMaterial({ color: 0x5e3a20, roughness: 0.8 })); // the drain grooves across it
    const pot = new THREE.Group(); pot.position.set(-W * 0.24, top - 0.004 + 0.0008, cz + 0.065); group.add(pot); S.style = 'side'; teapotGeo(pot, 0.15, 0.15, H - top); S.style = 'set';
    { const bw = 0.1, bh2 = 0.062, b = new THREE.LatheGeometry(smoothProfile([[0.001, 0], [bw * 0.3, 0], [bw * 0.32, 0.004], [bw * 0.3, 0.006], [bw * 0.4, 0.012], [bw * 0.48, bh2 * 0.55], [bw * 0.5, bh2], [bw * 0.48, bh2], [bw * 0.46, bh2 * 0.55], [bw * 0.38, 0.014], [0.001, 0.01]], 40), 56); b.translate(W * 0.1, top - 0.004 + 0.0008, cz); own(b, Object.assign(cm.clone(), { side: THREE.DoubleSide }));
      own(new THREE.CircleGeometry(bw * 0.465, 40).rotateX(-Math.PI / 2).translate(W * 0.1, top - 0.004 + bh2 * 0.6, cz), new THREE.MeshStandardMaterial({ color: 0xb4b048, roughness: 0.15 })); // the tea cooling in it
      const lp = new THREE.CatmullRomCurve3([new V3(bw * 0.46, bh2 * 0.8, 0), new V3(bw * 0.56, bh2 * 0.98, 0), new V3(bw * 0.6, bh2 * 1.04, 0)]); own(taperTube(lp, 10, (t) => 0.009 * (1 - 0.6 * t), 1.6, 12).translate(W * 0.1, top - 0.004, cz), cm); } // its pouring lip
    for (const [x, z] of [[W * 0.33, cz - D * 0.18], [W * 0.33, cz + D * 0.2]]) { const y = top - 0.004 + 0.0008, ch = 0.042;
      own(new THREE.LatheGeometry(smoothProfile([[0.001, 0], [0.014, 0], [0.015, 0.004], [0.013, 0.006], [0.02, 0.012], [0.028, ch * 0.7], [0.031, ch], [0.029, ch], [0.026, ch * 0.7], [0.018, 0.013], [0.001, 0.011]], 36), 48).translate(x, y, z), Object.assign(cm.clone(), { side: THREE.DoubleSide }));
      own(new THREE.CircleGeometry(0.0255, 32).rotateX(-Math.PI / 2).translate(x, y + ch * 0.68, z), new THREE.MeshStandardMaterial({ color: 0xb4b048, roughness: 0.15 })); } // the cups, the green tea in them
    return; }
  if (S.style === 'inf') { // a glass teapot with a steel mesh infuser down its middle, the tea steeping amber: a straight-sided cylinder rounded at the bottom, not a globe
    const own = meshIn(group), cz = -D / 2, R = Math.min(D / 2, W * 0.3), bh = H * 0.78, gm = glassM();
    const pts = smoothProfile([[R * 0.78, 0], [R * 0.9, 0.003], [R * 0.98, 0.016], [R, bh * 0.16], [R, bh * 0.82], [R * 0.97, bh * 0.94], [R * 0.9, bh]], 40);
    own(new THREE.LatheGeometry(pts, 56).translate(0, 0, cz), gm); const lr = R * 0.9;
    own(new THREE.CircleGeometry(R * 0.78, 40).rotateX(-Math.PI / 2).translate(0, 0.0006, cz), gm); // its flat bottom
    const tea = new THREE.MeshStandardMaterial({ color: 0xa8521c, roughness: 0.1, transparent: true, opacity: 0.6, depthWrite: false });
    own(new THREE.CylinderGeometry(R - 0.003, R * 0.86, bh * 0.6, 48, 1, true).translate(0, 0.004 + bh * 0.3, cz), tea); own(new THREE.CircleGeometry(R - 0.003, 48).rotateX(-Math.PI / 2).translate(0, 0.004 + bh * 0.6, cz), new THREE.MeshStandardMaterial({ color: 0xa8521c, roughness: 0.1, transparent: true, opacity: 0.7 })); // the tea
    const mr = lr * 0.62, mesh = new THREE.MeshStandardMaterial({ color: 0xb8bdc2, metalness: 0.7, roughness: 0.4, transparent: true, opacity: 0.55, side: THREE.DoubleSide }); own(new THREE.CylinderGeometry(mr, mr * 0.9, bh * 0.7, 32, 1, true).translate(0, bh - bh * 0.35, cz), mesh); own(new THREE.CircleGeometry(mr * 0.9, 32).rotateX(-Math.PI / 2).translate(0, bh * 0.3, cz), mesh); // the mesh infuser
    own(new THREE.TorusGeometry(lr, 0.003, 8, 40).rotateX(Math.PI / 2).translate(0, bh, cz), new THREE.MeshStandardMaterial({ color: 0xc4c9ce, metalness: 0.8, roughness: 0.3 })); // its rim on the pot's mouth
    for (let i = 0; i < 40; i++) { const a = (i * 2.399) % 6.28, r = ((i * 37) % 10) / 10 * mr * 0.8; own(new BoxG(0.006, 0.002, 0.003).rotateY(a).translate(Math.cos(a) * r, bh * 0.31 + ((i * 13) % 10) / 10 * 0.02, cz + Math.sin(a) * r), new THREE.MeshStandardMaterial({ color: 0x3a2a12, roughness: 0.9 })); } // the leaves in it
    own(new THREE.LatheGeometry(smoothProfile([[lr * 1.04, bh], [lr * 1.04, bh + 0.004], [lr * 0.8, bh + (H - bh) * 0.35], [0.001, bh + (H - bh) * 0.45]], 20), 48).translate(0, 0, cz), mats.foam); own(new THREE.SphereGeometry(0.011, 16, 10).scale(1, 0.8, 1).translate(0, H - 0.009, cz), mats.foam); own(new THREE.CylinderGeometry(0.004, 0.006, (H - bh) * 0.2, 12).translate(0, bh + (H - bh) * 0.52, cz), mats.foam); // the lid and knob in the product color
    const sp = new THREE.CatmullRomCurve3([new V3(R * 0.85, bh * 0.22, cz), new V3(R * 1.12, bh * 0.36, cz), new V3(W / 2 - 0.014, bh * 0.72, cz), new V3(W / 2, bh * 0.9, cz)]); own(taperTube(sp, 30, (t) => 0.014 - 0.0075 * t), gm); // the glass spout tapering
    const hc = new THREE.CatmullRomCurve3([new V3(-R * 0.95, bh * 0.82, cz), new V3(-W / 2 + 0.014, bh * 0.84, cz), new V3(-W / 2, bh * 0.55, cz), new V3(-W / 2 + 0.016, bh * 0.24, cz), new V3(-R * 0.98, bh * 0.2, cz)]); own(taperTube(hc, 36, (t) => 0.0075 * (1 + 0.4 * Math.abs(t - 0.5) * 2), 1.4), gm); return; } // the glass handle
  const own = meshIn(group), side = S.style === 'side', D0 = D, gl = mats.foam;
  let ox = 0, cz = -D / 2;
  if (!side && W > 0.33) { ox = W / 2 - 0.135; teacupOn(own, -W / 2 + 0.072, cz + 0.02, gl, new THREE.MeshStandardMaterial({ color: 0x8a3a12, roughness: 0.1 })); W = 0.27; } // the round teapot with a cup and saucer by its spout
  const R = side ? Math.min(D0 / 2, W * 0.34) * 0.92 : Math.min(D0 / 2, W * 0.31), bh = H * (side ? 0.72 : 0.66);
  /* the body: a flat foot ring, the widest girth low down (side) or a third of the way up, a long shoulder to a gallery the lid sits in: a pot, not a globe */
  const prof = side ? [[R * 0.7, 0], [R * 0.74, 0.003], [R * 0.72, 0.006], [R * 0.84, 0.02], [R * 0.97, bh * 0.22], [R, bh * 0.38], [R * 0.96, bh * 0.58], [R * 0.84, bh * 0.8], [R * 0.72, bh * 0.94], [R * 0.68, bh]]
    : [[R * 0.6, 0], [R * 0.64, 0.003], [R * 0.62, 0.007], [R * 0.76, bh * 0.08], [R * 0.93, bh * 0.2], [R, bh * 0.36], [R * 0.97, bh * 0.52], [R * 0.86, bh * 0.7], [R * 0.7, bh * 0.86], [R * 0.6, bh * 0.96], [R * 0.58, bh]];
  const g = new THREE.Group(); g.position.x = ox; group.add(g); const o = meshIn(g), lr = prof[prof.length - 1][0];
  o(new THREE.LatheGeometry(smoothProfile(prof, 56), 64).translate(0, 0, cz), gl); o(new THREE.CircleGeometry(prof[0][0], 48).rotateX(-Math.PI / 2).translate(0, 0.0006, cz), gl); // the belly and its base
  o(new THREE.LatheGeometry([new V2(lr, bh), new V2(lr + 0.003, bh + 0.001), new V2(lr + 0.003, bh + 0.006), new V2(lr - 0.001, bh + 0.007), new V2(lr - 0.002, bh - 0.006)], 64).translate(0, 0, cz), Object.assign(gl.clone(), { side: THREE.DoubleSide })); // the gallery rim round the mouth
  const lt = H - bh, lid = side ? [[lr - 0.003, bh + 0.002], [lr + 0.001, bh + 0.008], [lr * 0.82, bh + lt * 0.42], [lr * 0.45, bh + lt * 0.56], [0.001, bh + lt * 0.6]] : [[lr - 0.003, bh + 0.002], [lr + 0.001, bh + 0.008], [lr * 0.9, bh + lt * 0.3], [lr * 0.62, bh + lt * 0.46], [lr * 0.3, bh + lt * 0.54], [0.001, bh + lt * 0.56]];
  o(new THREE.LatheGeometry(smoothProfile(lid, 28), 56).translate(0, 0, cz), gl); // the domed lid
  const ky = lid[lid.length - 1][1], kr = side ? 0.008 : Math.min(0.012, lt * 0.2);
  o(new THREE.LatheGeometry(smoothProfile([[kr * 0.45, ky - 0.002], [kr * 0.4, ky + kr * 0.5], [kr * 0.9, ky + kr * 1.1], [kr, ky + kr * 1.6], [kr * 0.6, ky + kr * 2.1], [0.001, ky + kr * 2.2]], 20), 32).translate(0, 0, cz), gl); // the knob, a turned finial
  o(new THREE.CircleGeometry(0.0018, 12).rotateX(-0.5 * Math.PI + 0.5).translate(lr * 0.55, bh + lt * 0.46 + 0.0012, cz + 0.002), darkM()); // the steam hole in the lid
  const sx = side ? 1 : -1; /* the spout: rooted low on the belly where it is widest, swelling into it, rising in an S to a tip level with the lid so the full pot does not spill */
  const tipY = bh * 1.02, tipX = sx * (W / 2 - 0.004), rootX = sx * R * 0.86;
  const sp = new THREE.CatmullRomCurve3(side ? [new V3(rootX, bh * 0.36, cz), new V3(sx * (R + 0.012), bh * 0.5, cz), new V3(sx * (W / 2 - 0.016), bh * 0.8, cz), new V3(tipX, tipY, cz)]
    : [new V3(rootX, bh * 0.26, cz), new V3(sx * (R + 0.014), bh * 0.36, cz), new V3(sx * (R + (W / 2 - R) * 0.55), bh * 0.6, cz), new V3(sx * (W / 2 - 0.018), bh * 0.86, cz), new V3(tipX, tipY, cz)]);
  const r0 = side ? 0.016 : 0.022, r1 = side ? 0.0055 : 0.0068;
  o(taperTube(sp, 40, (t) => r1 + (r0 - r1) * Math.pow(1 - t, 1.8), 1, 18), gl); // tapering from a broad root to a fine tip
  o(new THREE.TorusGeometry(r1 + 0.0004, 0.0012, 8, 20).rotateX(Math.PI / 2).rotateZ(-sx * 0.55).translate(tipX, tipY, cz), gl); // its rolled lip
  if (side) { // a straight hollow handle out to the side, at right angles to the spout, angled up a little, flaring at its end
    const L = Math.max(0.05, D0 / 2 - R * 0.55), hy = bh * 0.46, hz = cz + R * 0.75, a = 0.22;
    const hcv = new THREE.LineCurve3(new V3(0, hy, hz), new V3(0, hy + Math.sin(a) * L, hz + Math.cos(a) * L)); o(taperTube(hcv, 12, (t) => 0.0125 + 0.003 * t - 0.004 * Math.sin(t * Math.PI), 1, 20), gl);
    o(new THREE.CircleGeometry(0.0155, 20).rotateX(-a).translate(0, hy + Math.sin(a) * L, hz + Math.cos(a) * L), Object.assign(gl.clone(), { side: THREE.DoubleSide })); // its open end, capped
    group.userData.handle = new V3(ox, hy + Math.sin(a) * L * 0.7, hz + Math.cos(a) * L * 0.7);
  } else { // the loop handle: off the shoulder, round and down to the lower belly, oval in section, a thumb rest on its top
    const x2 = W / 2 - 0.006, hc = new THREE.CatmullRomCurve3([new V3(R * 0.74, bh * 0.8, cz), new V3(R + 0.02, bh * 0.88, cz), new V3(x2 - 0.006, bh * 0.78, cz), new V3(x2, bh * 0.52, cz), new V3(x2 - 0.012, bh * 0.28, cz), new V3(R * 0.9, bh * 0.2, cz)]);
    o(taperTube(hc, 48, (t) => 0.0068 * (1 + 0.5 * Math.pow(Math.abs(t - 0.5) * 2, 2)), 1.55, 14), gl);
    o(new THREE.SphereGeometry(0.0065, 14, 10).scale(1.4, 0.7, 1.2).translate(R + 0.022, bh * 0.89 + 0.005, cz), gl); // the thumb rest
    group.userData.handle = new V3(ox + x2, bh * 0.52, cz); group.userData.handleAxis = 'y'; group.userData.handleR = 0.0085; group.userData.handleGap = Math.max(0.02, x2 - 0.0068 - R);
  }
}
DETAIL.teapot = [];

/* a drip coffee maker, a compact one: the base and column in the product color, the smoked water tank on the column with its level marks (1, 2, max),
   the dark hood over the swing-out filter cone, the glass carafe on the warming plate with its dark collar, lid and handle, the rocker switch with its lamp */
function dripmakerGeo(group, W, D, H) {
  const own = meshIn(group), dk = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 0.35 }), cz = -D / 2, bm = mats.foam, bh = 0.04, tk = D * 0.38, V2 = THREE.Vector2;
  const zc = -(D - tk) / 2, cr = Math.min(W * 0.33, (D - tk) * 0.42), ch = H * 0.46, cy = bh + 0.004;
  own(new RoundedBoxGeometry(W, bh, D, 4, 0.012).translate(0, bh / 2, cz), bm); // the base
  const colH = H * 0.42; own(new RoundedBoxGeometry(W, colH, tk, 4, 0.014).translate(0, bh + colH / 2 - 0.01, -D + tk / 2), bm); // the column
  const ty0 = bh + colH - 0.015, th = H - 0.035 - ty0; // the smoked tank above it
  own(new RoundedBoxGeometry(W * 0.94, th, tk * 0.92, 4, 0.012).translate(0, ty0 + th / 2, -D + tk / 2), new THREE.MeshPhysicalMaterial({ color: 0x5a3a2a, roughness: 0.15, transparent: true, opacity: 0.55, depthWrite: false }));
  own(new BoxG(W * 0.86, th * 0.42, tk * 0.84).translate(0, ty0 + th * 0.23, -D + tk / 2), new THREE.MeshStandardMaterial({ color: 0x6b4a36, roughness: 0.2, transparent: true, opacity: 0.45, depthWrite: false })); // the water in it
  { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.strokeStyle = g.fillStyle = '#f2ece4'; g.lineWidth = 4; g.font = '600 26px Inter, sans-serif'; g.textAlign = 'center'; for (const [y, t] of [[40, 'max'], [120, '2'], [200, '1']]) { g.beginPath(); g.moveTo(14, y); g.lineTo(46, y); g.moveTo(82, y); g.lineTo(114, y); g.stroke(); g.fillText(t, 64, y + 9); } const t = new THREE.CanvasTexture(c);
    own(new THREE.PlaneGeometry(W * 0.4, th * 0.8).translate(0, ty0 + th * 0.5, -D + tk * 0.96 + 0.0015), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); } // the level marks on its front
  own(new RoundedBoxGeometry(W * 0.98, 0.035, D - 0.01, 4, 0.012).translate(0, H - 0.0175, -D / 2 - 0.005), dk); // the hood over the tank and the cone
  { const top = H - 0.035, bot = cy + ch + 0.012, rc = Math.min(cr * 1.15, W * 0.42); own(new THREE.LatheGeometry([new V2(cr * 0.28, bot), new V2(cr * 0.36, bot + 0.008), new V2(rc * 0.92, top - 0.01), new V2(rc, top - 0.004), new V2(rc, top)], 40).translate(0, 0, zc), Object.assign(dk.clone(), { side: THREE.DoubleSide })); // the filter cone
    own(new RoundedBoxGeometry(0.03, 0.012, 0.024, 2, 0.005).translate(rc + 0.01, top - 0.008, zc), dk); } // its handle
  own(new THREE.CylinderGeometry(cr * 1.05, cr * 1.05, 0.004, 40).translate(0, bh + 0.002, zc), new THREE.MeshStandardMaterial({ color: 0x8a8d90, roughness: 0.3, metalness: 0.7 })); // the warming plate
  own(new THREE.LatheGeometry([new V2(0.001, 0), new V2(cr * 0.86, 0), new V2(cr, 0.012), new V2(cr * 1.02, ch * 0.32), new V2(cr * 0.9, ch * 0.62), new V2(cr * 0.72, ch * 0.8), new V2(cr * 0.74, ch)], 48).translate(0, cy, zc), glassM()); // the glass carafe
  own(new THREE.LatheGeometry([new V2(0.001, 0), new V2(cr * 0.84, 0.002), new V2(cr * 0.96, 0.014), new V2(cr * 0.99, ch * 0.3)], 40).translate(0, cy + 0.002, zc), new THREE.MeshStandardMaterial({ color: 0x2a160c, roughness: 0.15, transparent: true, opacity: 0.9 })); own(new THREE.CircleGeometry(cr * 0.99, 40).rotateX(-Math.PI / 2).translate(0, cy + 0.002 + ch * 0.3, zc), new THREE.MeshStandardMaterial({ color: 0x5a3018, roughness: 0.4 })); // the coffee in it, its crema-brown top
  own(new THREE.CylinderGeometry(cr * 0.8, cr * 0.9, ch * 0.16, 40, 1, true).translate(0, cy + ch * 0.64, zc), Object.assign(dk.clone(), { side: THREE.DoubleSide })); // the dark collar round its shoulder
  own(new THREE.CylinderGeometry(cr * 0.78, cr * 0.76, 0.014, 40).translate(0, cy + ch + 0.003, zc), dk); // its lid, the cone resting in it
  { const hc = new THREE.CatmullRomCurve3([new V3(cr * 0.82, cy + ch * 0.66, zc), new V3(cr + 0.04, cy + ch * 0.68, zc), new V3(cr + 0.055, cy + ch * 0.45, zc), new V3(cr + 0.048, cy + ch * 0.2, zc), new V3(cr * 0.98, cy + ch * 0.14, zc)]); own(new THREE.TubeGeometry(hc, 28, 0.008, 10).scale(1, 1, 1), dk); } // its loop handle out to +x
  const sx = -W * 0.28; own(new RoundedBoxGeometry(0.026, 0.026, 0.006, 2, 0.003).translate(sx, bh * 0.55, 0.002), dk); own(new RoundedBoxGeometry(0.014, 0.012, 0.006, 2, 0.002).translate(sx, bh * 0.45, 0.005), glowM(0xe23a2a, 0.8)); // the rocker switch, its red lamp
  group.userData.ctrlPt = new V3(sx, bh * 0.5, 0.008);
}
DETAIL.dripmaker = [];

/* a stovetop moka pot: an eight-sided waist, the water boiler below, the jug above with its spout, a hinged lid with a knob, a black handle */
function mokaGeo(group, W, D, H) {
  const own = meshIn(group), al = finM(new THREE.MeshStandardMaterial({ color: 0xd3d6d9, roughness: 0.38, metalness: 0.45 })), dk = darkM(), V2 = THREE.Vector2, cz = -D / 2; /* the cast body takes the finish picked: bare aluminium, polished steel, a colored enamel */
  const R = Math.min(D / 2, W * 0.36), wy = H * 0.42, bot = [new V2(R * 0.92, 0), new V2(R, 0.004), new V2(R * 0.72, wy - 0.004), new V2(R * 0.74, wy)], top = [new V2(R * 0.74, wy + 0.006), new V2(R * 0.68, wy + 0.012), new V2(R * 0.98, H * 0.92), new V2(R * 0.9, H * 0.93)];
  own(new THREE.LatheGeometry(bot, 8).translate(0, 0, cz), al); own(new THREE.LatheGeometry(top, 8).translate(0, 0, cz), al); // eight flat faces each
  own(new THREE.CylinderGeometry(R * 0.76, R * 0.76, 0.008, 8).translate(0, wy + 0.003, cz), al); // the screw joint
  own(new THREE.CylinderGeometry(R * 0.9, R * 0.92, 0.008, 8).translate(0, H * 0.935, cz), al); own(new THREE.SphereGeometry(0.009, 16, 10).translate(0, H * 0.96, cz), dk); // the lid, its knob
  own(new THREE.ConeGeometry(0.014, 0.03, 4).rotateZ(Math.PI / 2 + 0.3).translate(-R * 0.98, H * 0.86, cz), al); // the spout, to the left
  { const L = 0.062, dx = 0.26, dy = -0.966, mx = W / 2 - 0.02, tx = mx - dx * L / 2, ty = H * 0.72 - dy * L / 2 * 0, my = ty + dy * L / 2; // the handle on the right: a short bracket off the top chamber, then the grip angled out and down
    own(new RoundedBoxGeometry(tx - R * 0.6 + 0.008, 0.012, 0.012, 2, 0.004).translate((tx + R * 0.6) / 2, ty, cz), dk);
    own(new RoundedBoxGeometry(L, 0.017, 0.013, 2, 0.006).rotateZ(Math.atan2(dy, dx)).translate(mx, my, cz), dk);
    group.userData.handle = new V3(mx, my, cz); group.userData.handleAxis = 'y'; group.userData.handleR = 0.0085; group.userData.handleGap = Math.max(0.015, mx - 0.0085 - R * 0.8); }
  own(new THREE.CylinderGeometry(0.004, 0.004, 0.006, 10).rotateZ(Math.PI / 2).translate(-R * 0.74, wy * 0.6, cz), al); // the safety valve
}
DETAIL.moka = [];

/* a box of drip bags: a printed carton, one bag leaning against it */
function dripbagGeo(group, W, D, H) {
  /* packaging pouches, plain film with no print (the product color): a flat sachet with crimped seals on four sides; a stick sachet
     with zigzag-cut crimped ends; a stand-up pouch, round at its gusseted bottom, flat to the zip and the sealed top; the same with a
     spout and cap; and a side-gusset bag, square in plan with folded sides, pressed flat to its top seal */
  const own = meshIn(group), cz = -D / 2, st = S.style || 'stand';
  const film = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.36, metalness: 0, side: THREE.DoubleSide }), crimp = new THREE.MeshStandardMaterial({ color: mats.foam.color.clone().multiplyScalar(0.86), userData: { fin: true }, roughness: 0.5 });
  const mk = (pos, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const ridges = (x0, x1, y0, y1, n, vertical, z) => { for (let k = 0; k < n; k++) { const f = (k + 0.5) / n; if (vertical) own(new BoxG(0.0007, y1 - y0, 0.0004).translate(x0 + (x1 - x0) * f, (y0 + y1) / 2, cz + z), crimp); else own(new BoxG(x1 - x0, 0.0007, 0.0004).translate((x0 + x1) / 2, y0 + (y1 - y0) * f, cz + z), crimp); } };
  if (st === 'flat' || st === 'stick') { // two film sheets sealed at the edges, puffed between the seals
    const T = D, stick = st === 'stick', sx = stick ? 0.0015 : Math.min(0.01, W * 0.08), sy = Math.min(stick ? 0.014 : 0.012, H * 0.09), tooth = stick ? 0.0022 : 0;
    const edge = (x, top) => { if (!tooth) return top ? H : 0; const k = Math.abs(((x / (tooth * 1.6)) % 1 + 1) % 1 - 0.5) * 2; return top ? H - tooth * k : tooth * k; }; // the zigzag cut
    const nu = 60, nv = 70;
    for (const sd of [1, -1]) { const pos = [], idx = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const x = -W / 2 + (W * i) / nu, yb = edge(x, false), yt = edge(x, true), y = yb + (yt - yb) * (j / nv);
        const fx = Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(x) / (W / 2 - sx)), stick ? 2.2 : 4)), fy = Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(y - H / 2) / (H / 2 - sy)), 6)), b = (T / 2) * Math.sqrt(fx) * Math.sqrt(fy);
        pos.push(x, y, cz + sd * Math.max(0.0002, b)); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; if (sd > 0) idx.push(a, a + 1, c, a + 1, c + 1, c); else idx.push(a, c, a + 1, a + 1, c, c + 1); }
      own(mk(pos, idx), film); }
    for (const z of [0.0006, -0.0006]) { ridges(-W / 2 + 0.001, W / 2 - 0.001, tooth + 0.001, sy - 0.001, stick ? 5 : 6, false, z); ridges(-W / 2 + 0.001, W / 2 - 0.001, H - sy + 0.001, H - tooth - 0.001, stick ? 5 : 6, false, z); if (!stick) for (const s2 of [-1, 1]) ridges(s2 * (W / 2 - sx), s2 * (W / 2 - 0.0008), sy, H - sy, 4, true, z); }
    if (stick) own(new BoxG(0.008, H - 2 * sy, 0.0012).translate(0, H / 2, cz - T / 2 + 0.0008), film); // the fin seal down the back
    return; }
  /* lofted pouches: sections are rounded rectangles of half width a(t), half depth b(t) and squareness e(t), up the body to the seal */
  const seal = st === 'gusset' ? Math.min(0.03, H * 0.1) : Math.min(0.03, H * 0.13), bodyH = H - seal;
  const prof = st === 'gusset' ? { a: () => W / 2, b: (t) => (D / 2) * (t < 0.8 ? 1 : Math.max(0.004, Math.cos(((t - 0.8) / 0.2) * Math.PI / 2))), e: (t) => (t < 0.8 ? 7 : 7 - 4 * ((t - 0.8) / 0.2)) }
    : { a: (t) => (W / 2) * (t < 0.08 ? 0.9 + 0.1 * Math.sin((t / 0.08) * Math.PI / 2) : 1), b: (t) => (D / 2) * Math.pow(Math.max(0.004, 1 - t), 0.55) * (t < 0.05 ? 0.8 + 0.2 * (t / 0.05) : 1), e: () => 5 };
  { const nu = 64, nv = 48, pos = [], idx = [];
    for (let j = 0; j <= nv; j++) { const t = j / nv, y = t * bodyH, a = prof.a(t), b = Math.max(0.0012, prof.b(t)), e = prof.e(t);
      for (let i = 0; i <= nu; i++) { const ang = (i / nu) * Math.PI * 2, c = Math.cos(ang), sn = Math.sin(ang); pos.push(a * Math.sign(c) * Math.pow(Math.abs(c), 2 / e), y, cz + b * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / e)); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    own(mk(pos, idx), film); }
  if (st === 'gusset') own(new BoxG(W * 0.99, 0.001, D * 0.98).translate(0, 0.0005, cz), film); // the flat square bottom
  else own(new THREE.CircleGeometry(1, 48).scale((W / 2) * 0.88, (D / 2) * 0.78, 1).rotateX(Math.PI / 2).translate(0, 0.0006, cz), film); // the gusset underneath
  own(new BoxG(W, seal, 0.0024).translate(0, bodyH + seal / 2, cz), film); // the flat sealed top
  for (const z of [0.0016, -0.0016]) ridges(-W / 2 + 0.002, W / 2 - 0.002, bodyH + seal * 0.55, H - 0.002, 5, false, z); // crimped top seal
  if (st === 'gusset') { for (const s2 of [-1, 1]) for (const z of [-1, 1]) own(new BoxG(0.0008, bodyH * 0.8, 0.0008).translate(s2 * (W / 2 - 0.0006), bodyH * 0.4, cz + z * (D / 2 - 0.0006)), crimp); // the folded corner edges
    for (const s2 of [-1, 1]) own(new BoxG(0.0008, bodyH * 0.2, 0.0008).translate(s2 * W / 2, bodyH * 0.9, cz), crimp); return; } // and the side gusset folds in at the top
  for (const z of [1, -1]) own(new BoxG(W * 0.97, 0.0028, 0.0012).translate(0, bodyH + seal * 0.2, cz + z * 0.0016), crimp); // the zip track
  for (const sx of [-1, 1]) own(new BoxG(0.0035, 0.0025, 0.004).translate(sx * (W / 2 - 0.0012), bodyH + seal * 0.42, cz), new THREE.MeshBasicMaterial({ color: 0xffffff })); // tear notches
  if (st === 'spout') { const r = Math.min(0.011, W * 0.08), y0 = H; // a spout welded into the top seal, its ribbed neck and screw cap
    own(new THREE.CylinderGeometry(r * 1.05, r * 1.3, 0.008, 32).translate(0, y0 - 0.006, cz), film);
    own(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.012, 32).translate(0, y0 + 0.004, cz), new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.35 }));
    for (let k = 0; k < 2; k++) own(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.0015, 32).translate(0, y0 + 0.001 + k * 0.003, cz), new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.35 }));
    own(new THREE.CylinderGeometry(r * 1.05, r * 1.05, 0.014, 24).translate(0, y0 + 0.017, cz), new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.4 }));
    for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2; own(new BoxG(0.0012, 0.012, 0.0012).translate(Math.cos(a) * r * 1.07, y0 + 0.017, cz + Math.sin(a) * r * 1.07), new THREE.MeshStandardMaterial({ color: 0xe8e8e6, roughness: 0.4 })); } }
}

/* a portable radio: a body with a round speaker grille, a tuning window, two knobs on top, a carry handle, a telescopic aerial */
function radioGeo(group, W, D, H) {
  const own = meshIn(group), dk = darkM(), cz = -D / 2, bh = H * 0.82;
  kit(group, mats.foam).box(W, bh, D, 0, bh / 2, cz, 0, 0.012);
  const gr = Math.min(bh * 0.36, W * 0.22); own(new THREE.CylinderGeometry(gr, gr, 0.004, 48).rotateX(Math.PI / 2).translate(-W * 0.2, bh * 0.48, 0.001), new THREE.MeshStandardMaterial({ color: 0x8a8d90, roughness: 0.4, metalness: 0.6 }));
  for (let i = -4; i <= 4; i++) own(new BoxG(gr * 1.7 * Math.sqrt(1 - (i / 5) ** 2), 0.0015, 0.001).translate(-W * 0.2, bh * 0.48 + i * gr * 0.2, 0.0035), dk); // the grille's slots
  own(new RoundedBoxGeometry(W * 0.36, bh * 0.22, 0.004, 2, 0.002).translate(W * 0.22, bh * 0.62, 0.001), new THREE.MeshStandardMaterial({ color: 0xf2e7c8, roughness: 0.4, emissive: 0x403010, emissiveIntensity: 0.3 })); // the tuning window
  own(new BoxG(0.0012, bh * 0.18, 0.001).translate(W * 0.18, bh * 0.62, 0.0035), new THREE.MeshStandardMaterial({ color: 0xd0342c }));
  for (const x of [W * 0.12, W * 0.32]) own(new THREE.CylinderGeometry(0.012, 0.013, 0.014, 24).rotateX(Math.PI / 2).translate(x, bh * 0.3, 0.007), dk); // the knobs
  const hc = new THREE.CatmullRomCurve3([new V3(-W * 0.38, bh, cz), new V3(-W * 0.3, H, cz), new V3(W * 0.3, H, cz), new V3(W * 0.38, bh, cz)]); own(new THREE.TubeGeometry(hc, 30, 0.007, 10).scale(1, 1, 1.8).translate(0, 0, cz * -0.8), dk); // the handle
  own(new THREE.CylinderGeometry(0.0025, 0.0035, H * 1.1, 10).rotateZ(0.35).translate(W / 2 - 0.02 - H * 0.18, bh + H * 0.52, -D + 0.012), mats.metal); // the aerial, pulled out and leaning
  group.userData.ctrlPt = new V3(W * 0.12, bh * 0.3, 0.014);
}
DETAIL.radio = [];

/* a paper-cup dispenser: a clear-fronted tube on the wall, a stack of cups in it, the bottom cup pulled from the ring at its foot */
function cupdispGeo(group, W, D, H) {
  const own = meshIn(group), R = Math.min(W, D) / 2, cz = -D / 2, V2 = THREE.Vector2;
  own(new RoundedBoxGeometry(W * 0.7, H * 0.95, 0.008, 2, 0.003).translate(0, H / 2, -D + 0.004), mats.foam); // the back plate
  own(new THREE.CylinderGeometry(R, R, H * 0.86, 40, 1, true).translate(0, H * 0.5, cz), glassM()); // the clear tube
  for (const y of [H * 0.07, H * 0.93]) own(new THREE.TorusGeometry(R, 0.006, 10, 40).rotateX(Math.PI / 2).translate(0, y, cz), mats.foam); // its rings
  const cr = R - 0.006, n = Math.floor(H * 0.8 / 0.012); for (let i = 0; i < n; i++) own(new THREE.TorusGeometry(cr * 0.98, 0.0016, 6, 32).rotateX(Math.PI / 2).translate(0, H * 0.08 + i * 0.012, cz), new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.8 })); // the stacked rims
  own(new THREE.CylinderGeometry(cr * 0.97, cr * 0.7, H * 0.8, 32, 1, true).translate(0, H * 0.45, cz), new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.8, side: THREE.DoubleSide })); // the nested cups
  own(new THREE.LatheGeometry([new V2(0, -0.075), new V2(cr * 0.68, -0.075), new V2(cr * 0.97, 0.0)], 32).translate(0, H * 0.07, cz), new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.8, side: THREE.DoubleSide })); // the bottom cup, half out
  pinchAt(group, new V3(0, H * 0.07 - 0.05, cz), cr * 0.77); group.userData.pinch.front = true; // the bottom cup taken by its sides and drawn down
  if (S.place !== 'wall') { const lift = 0.085; // stood on a desk or a table: raised on a weighted foot so the cup pulled out under it clears the top, its back plate run down to the foot
    for (const m of group.children) if (m.isMesh) m.geometry.translate(0, lift, 0);
    own(new RoundedBoxGeometry(W * 1.5, 0.014, D * 1.4, 3, 0.006).translate(0, 0.007, cz - D * 0.1), mats.foam); own(new RoundedBoxGeometry(W * 0.7, lift + 0.01, 0.008, 2, 0.003).translate(0, (lift + 0.01) / 2, -D + 0.004), mats.foam);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.006, 0.006, 0.002, 12).translate(sx * W * 0.6, -0.001 + 0.001, cz - D * 0.1 + sz * D * 0.55), darkM()); // rubber feet
    group.userData.ctrlPt.y += lift; group.userData.handle.y += lift; group.userData.pinch.p.y += lift; }
}
DETAIL.cupdisp = [];

/* an umbrella stand: a round or square bin, umbrellas leaning in it, a drip tray inside */
function ustandGeo(group, W, D, H) {
  const own = meshIn(group), BM = propMat(), sq = S.style === 'square', cz = -D / 2, R = Math.min(W, D) / 2, V2 = THREE.Vector2, dk = darkM();
  if (sq) { for (const s of [-1, 1]) { own(new RoundedBoxGeometry(W, H, 0.006, 2, 0.002).translate(0, H / 2, cz + s * (D / 2 - 0.003)), BM); own(new RoundedBoxGeometry(0.006, H, D - 0.012, 2, 0.002).translate(s * (W / 2 - 0.003), H / 2, cz), BM); } own(new BoxG(W - 0.012, 0.01, D - 0.012).translate(0, 0.005, cz), BM); }
  else { own(new THREE.LatheGeometry([new V2(0, 0), new V2(R - 0.006, 0), new V2(R, 0.006), new V2(R, H), new V2(R - 0.004, H), new V2(R - 0.004, 0.01), new V2(0, 0.01)], 48).translate(0, 0, cz), BM); }
  const handM = [new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.45 }), new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.5 })], ucol = [0x1f2a44, 0x8a1c1c, 0x2f6b3a, 0x262626, 0x6a4b8a];
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3, r = R * 0.33, L = H * 2.1, tilt = Math.min(0.07, Math.asin(Math.max(0, R - 0.008 - 0.024 - r) / H)), g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0.012, cz + Math.sin(a) * r); g.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt); group.add(g); const gi = new THREE.Group(); gi.rotation.y = -a; g.add(gi); const o = meshIn(gi); // each leans a little outward, kept inside the wall at the rim
    o(new THREE.CylinderGeometry(0.026, 0.007, L * 0.72, 14).translate(0, L * 0.38, 0), new THREE.MeshStandardMaterial({ color: ucol[i], roughness: 0.7 })); o(new THREE.CylinderGeometry(0.004, 0.004, L * 0.2, 8).translate(0, L * 0.82, 0), dk); o(new THREE.CylinderGeometry(0.005, 0.0035, L * 0.025, 8).translate(0, L * 0.0125 - 0.001, 0), dk); // the furled canopy, the shaft, the ferrule tip it stands on
    { const hr = 0.028, y0 = L * 0.92, crook = new THREE.CatmullRomCurve3([new V3(0, y0 - 0.06, 0), new V3(0, y0 + 0.02, 0)].concat(Array.from({ length: 9 }, (_, k) => { const a = Math.PI - (k / 8) * Math.PI * 1.05; return new V3(hr + Math.cos(a) * hr, y0 + 0.02 + Math.sin(a) * hr * 1.05, 0); })));
      o(new THREE.TubeGeometry(crook, 40, 0.0115, 14), handM[i % 2]); o(new THREE.SphereGeometry(0.0115, 12, 8).translate(crook.getPoint(1).x, crook.getPoint(1).y, 0), handM[i % 2]); // the J crook, a round solid grip bent back down, its end capped
      o(new THREE.CylinderGeometry(0.0125, 0.0125, 0.006, 14).translate(0, y0 - 0.06, 0), dk); o(new THREE.CylinderGeometry(0.0075, 0.009, 0.012, 12).translate(0, L * 0.745, 0), dk); // the ferrule collar under the grip, the top notch over the furled canopy
      o(new THREE.TorusGeometry(0.02, 0.003, 6, 16).rotateX(Math.PI / 2).translate(0, L * 0.55, 0), new THREE.MeshStandardMaterial({ color: ucol[i], roughness: 0.7 })); } } // the crook handle, turned outward
}
DETAIL.ustand = [MAT_ROW];

function tvstandGeo(group, W, D, H) {
  /* a low TV stand: a long carcass on short tapered legs (or a plinth), a row of drop-down flap doors and a centre open bay for the set-top box,
     cable hole at the back; the TV standing on it on its pedestal foot, sized to the stand (an option) */
  const own = meshIn(group), cz = -D / 2, st = dv('tvsbase') || 'legs', B = mats.foam, K = kit(group, B), t = 0.018, blk = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.5, metalness: 0.2 });
  const lh = st === 'legs' ? Math.min(0.12, H * 0.28) : 0.05, y0 = lh, ch = H - lh; // the carcass from y0 up to H
  K.box(W, t, D, 0, H - t / 2, cz, 0, 0.003); K.box(W, t, D, 0, y0 + t / 2, cz); for (const sx of [-1, 1]) K.box(t, ch, D, sx * (W / 2 - t / 2), y0 + ch / 2, cz);
  K.box(W - 2 * t, ch - 2 * t, 0.006, 0, y0 + ch / 2, -D + 0.003); // the back panel
  const n = W > 1.6 ? 4 : 3, bay = Math.min(0.42, W * 0.26), dw = (W - 2 * t - bay - 0.004 * (n - 1)) / (n - 1), dh = ch - 2 * t - 0.006; // flap doors either side of the open bay in the middle
  let x = -W / 2 + t; const doors = [];
  for (let i = 0; i < n; i++) { const w = i === Math.floor(n / 2) ? bay : dw; if (i === Math.floor(n / 2)) { K.box(t * 0.8, ch - 2 * t, D - 0.01, x + t * 0.4, y0 + ch / 2, cz); K.box(t * 0.8, ch - 2 * t, D - 0.01, x + w - t * 0.4, y0 + ch / 2, cz); K.box(w - 2 * t, t * 0.8, D - 0.02, x + w / 2, y0 + ch / 2, cz - 0.005); }
    else { doors.push(x + w / 2); own(new RoundedBoxGeometry(w - 0.004, dh, 0.018, 2, 0.003).translate(x + w / 2, y0 + t + 0.003 + dh / 2, -0.009), B); own(new BoxG(Math.min(0.14, w * 0.35), 0.012, 0.006).translate(x + w / 2, y0 + t + 0.003 + dh - 0.012, 0.0015), blk); } // a finger pull along each flap's top edge
    x += w + 0.004; }
  own(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 24).rotateX(Math.PI / 2).translate(0, y0 + ch * 0.7, -D + 0.008), blk); // the cable hole
  if (st === 'legs') for (const sx of [-1, 1]) for (const sz of [0, 1]) { const top = new V3(sx * (W / 2 - 0.08), y0, -0.06 - sz * (D - 0.12)), foot = top.clone().add(new V3(sx * 0.02, -y0, (sz ? -1 : 1) * 0.015)), L = top.distanceTo(foot), m = own(new THREE.CylinderGeometry(0.016, 0.01, L, 16).translate(0, L / 2, 0), B); m.position.copy(foot); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), top.clone().sub(foot).normalize()); }
  else own(new BoxG(W - 0.06, y0, D - 0.06).translate(0, y0 / 2, cz - 0.01), blk); // a recessed plinth
  if (dv('tvon') !== 'off') { const tw = Math.min(1.45, W * 0.78), th = tw * 0.5625, tz = cz - D * 0.1; // a TV on its centre pedestal foot
    own(new BoxG(0.34, 0.012, 0.22).translate(0, H + 0.006, tz), blk); own(new BoxG(0.07, 0.07, 0.03).translate(0, H + 0.047, tz), blk);
    own(new RoundedBoxGeometry(tw, th, 0.03, 2, 0.004).translate(0, H + 0.075 + th / 2, tz), blk);
    own(new THREE.PlaneGeometry(tw - 0.012, th - 0.012).translate(0, H + 0.075 + th / 2, tz + 0.0155), new THREE.MeshStandardMaterial({ color: 0x0a0b0d, roughness: 0.15, metalness: 0.4 })); }
}
DETAIL.tvstand = [{ k: 'tvsbase', ko: '받침', en: 'Base', opts: [['legs', '다리', 'Legs'], ['plinth', '좌대', 'Plinth']], def: 'legs' }, { k: 'tvon', ko: 'TV 올리기', en: 'TV on top', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }];
NEWK.add('printer'); NEWK.add('tvstand'); NEWK.add('teapot'); NEWK.add('dripmaker'); NEWK.add('moka'); NEWK.add('dripbag'); NEWK.add('radio'); NEWK.add('cupdisp'); NEWK.add('ustand');
Object.assign(NEWGEO, { tvstand: tvstandGeo, printer: printerGeo, teapot: teapotGeo, dripmaker: dripmakerGeo, moka: mokaGeo, dripbag: dripbagGeo, radio: radioGeo, cupdisp: cupdispGeo, ustand: ustandGeo });

/* a streetlight: a footing, a tapered pole, an arm reaching out over the road, a flat LED head lit underneath */
function streetlightGeo(group, W, D, H) {
  const own = meshIn(group), pm = mats.foam, pz = -D + 0.15, top = H - 0.08;
  own(new THREE.CylinderGeometry(0.13, 0.15, 0.08, 24).translate(0, 0.04, pz), new THREE.MeshStandardMaterial({ color: 0x9a9a96, roughness: 0.9 })); // the concrete footing
  own(new THREE.CylinderGeometry(0.1, 0.11, 0.5, 24).translate(0, 0.33, pz), pm); own(new THREE.CylinderGeometry(0.045, 0.075, top - 0.58, 24).translate(0, 0.58 + (top - 0.58) / 2, pz), pm); // the base, the pole
  own(new RoundedBoxGeometry(0.06, 0.12, 0.01, 2, 0.003).translate(0, 0.42, pz + 0.105), darkM()); // the access hatch
  const arm = new THREE.CatmullRomCurve3([new V3(0, top - 0.25, pz), new V3(0, top - 0.05, pz + 0.08), new V3(0, top + 0.02, pz + 0.35), new V3(0, top, -0.35)]); own(new THREE.TubeGeometry(arm, 30, 0.035, 14), pm);
  own(new RoundedBoxGeometry(0.26, 0.06, 0.6, 3, 0.02).rotateX(0.08).translate(0, top - 0.01, -0.3), pm); own(new THREE.PlaneGeometry(0.2, 0.48).rotateX(Math.PI / 2 + 0.08).translate(0, top - 0.042, -0.3), glowM(0xfff4d6, 1.5)); // the head, lit underneath
}
DETAIL.streetlight = [];

/* an LED strip: an aluminium channel on the wall, its diffuser lit along the length, a feed cable at one end */
function ledstripGeo(group, W, D, H) {
  const own = meshIn(group), al = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.35, metalness: 0.6 }), col = { warm: 0xffd9a0, white: 0xf4f8ff, rgb: 0xff5fd2 }[dv('glow')] || 0xffd9a0;
  own(new BoxG(W, H, D * 0.85).translate(0, H / 2, -D * 0.575), al); // the channel
  own(new BoxG(W - 0.004, H * 0.7, 0.002).translate(0, H / 2, -0.002), glowM(col, 1.6)); // the lit diffuser
  for (const s of [-1, 1]) own(new BoxG(0.004, H + 0.002, D).translate(s * (W / 2 + 0.002), H / 2, -D / 2), new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.6 })); // the end caps
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-W / 2 - 0.004, H / 2, -D / 2), new V3(-W / 2 - 0.05, H / 2 - 0.02, -D * 0.6), new V3(-W / 2 - 0.08, -0.15, -D * 0.6)]), 16, 0.002, 6), darkM()); // the feed
}
DETAIL.ledstrip = [{ k: 'glow', ko: '빛 색', en: 'Light color', opts: [['warm', '전구색', 'Warm'], ['white', '주광색', 'Daylight'], ['rgb', 'RGB', 'RGB']], def: 'warm' }];

/* a stage light: a tripod stand with a T-bar, two par cans on yokes tilted forward, their beams shown faintly */
function stagelightGeo(group, W, D, H) {
  const own = meshIn(group), dk = darkM(), cz = -D / 2, ty = H - 0.25, col = { warm: 0xffc070, blue: 0x5aa0ff, red: 0xff4a4a }[dv('glow')] || 0xffc070;
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 2, f = new V3(Math.cos(a) * W * 0.32, 0, cz + Math.sin(a) * D * 0.42); own(new THREE.TubeGeometry(new THREE.LineCurve3(f, new V3(0, 0.55, cz)), 1, 0.012, 8), dk); } // the legs
  own(new THREE.CylinderGeometry(0.022, 0.022, ty - 0.45, 12).translate(0, 0.45 + (ty - 0.45) / 2, cz), dk); own(new THREE.CylinderGeometry(0.018, 0.018, W, 12).rotateZ(Math.PI / 2).translate(0, ty, cz), dk); // the mast, the T-bar
  const cans = []; for (const s of [-1, 1]) { const y = new THREE.Group(); y.position.set(s * W * 0.32, ty + 0.018 + 0.123, cz); group.add(y); const yo = meshIn(y); // the yoke stands on the bar; the can tilts inside it on its two side pivots
    yo(new THREE.TorusGeometry(0.115, 0.008, 8, 24, Math.PI).rotateZ(Math.PI), dk); for (const k of [-1, 1]) yo(new THREE.CylinderGeometry(0.013, 0.013, 0.032, 14).rotateZ(Math.PI / 2).translate(k * 0.104, 0, 0), dk); // the U yoke under the can, its pivot knobs into the can's sides
    yo(new THREE.CylinderGeometry(0.02, 0.02, 0.014, 14).translate(0, -0.12, 0), dk); // its clamp on the bar
    const g = new THREE.Group(); g.rotation.x = 0.7; y.add(g); const o = meshIn(g); cans.push([y, g, s]);
    o(new THREE.CylinderGeometry(0.1, 0.085, 0.26, 28).rotateX(Math.PI / 2).translate(0, 0.0, 0.0), mats.foam); o(new THREE.CircleGeometry(0.088, 28).translate(0, 0, 0.131), glowM(col, 2)); // the can, its lens
    { const bg = new THREE.CylinderGeometry(0.55, 0.09, 2.2, 32, 12, true).rotateX(Math.PI / 2).translate(0, 0, 0.131 + 1.1), bp = bg.attributes.position, ca = [], c3 = new THREE.Color(col); // the beam: a soft cone that fades out along its length, so it shows no hard rim where it ends
      for (let k = 0; k < bp.count; k++) { const u = (bp.getZ(k) - 0.131) / 2.2; ca.push(c3.r, c3.g, c3.b, 0.3 * Math.pow(1 - u, 1.6)); } bg.setAttribute('color', new THREE.Float32BufferAttribute(ca, 4));
      const bm = o(bg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); if (bm) bm.castShadow = bm.receiveShadow = false; } }
  group.userData.canopy = { dur: 4, set: (e) => { const w = Math.sin(e * Math.PI * 2); for (const [y, g, s] of cans) { y.rotation.y = s * w * 0.5; g.rotation.x = 0.7 + Math.sin(e * Math.PI * 4) * 0.15 * (e < 1 ? 1 : 0); } } }; // Play: the two cans sweep the stage, crossing and back
}
DETAIL.stagelight = [{ k: 'glow', ko: '빛 색', en: 'Light color', opts: [['warm', '웜', 'Warm'], ['blue', '블루', 'Blue'], ['red', '레드', 'Red']], def: 'warm' }];

/* a traffic light: a pole, a three-lamp head with visors up top (red lit), a pedestrian push button on the pole */
/* traffic lights, three kinds:
   - ped: the pedestrian signal on its own post: two square lamps stacked, a red standing figure over a green walking one, a countdown read-out beside the green, the push-button box low on the post
   - car: the signal drivers see: a tall steel pole and a mast arm reaching out over the road, two horizontal four-lamp heads on it (red, amber, green left arrow, green), the bottom of the heads 5 m up
   - digital: the same arm with an LED bar along its whole length lit in the signal's color, so it reads from far off
   a zebra crossing on the road beside it (an option): white bars 50 cm wide with 50 cm gaps across the carriageway, the stop line back from it */
const TL_COL = { red: 0xff3b30, amber: 0xffb000, green: 0x22d36b };
function tlFigure(walk, col) { // a pedestrian figure made of LED dots on a dark lamp face, as on the real signals
  const m = document.createElement('canvas'); m.width = m.height = 128; const g = m.getContext('2d'); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 15;
  g.beginPath(); g.arc(64, 20, 12, 0, Math.PI * 2); g.fill();
  if (walk) { g.beginPath(); g.moveTo(63, 38); g.lineTo(58, 72); g.stroke(); g.beginPath(); g.moveTo(58, 72); g.lineTo(46, 92); g.lineTo(38, 116); g.moveTo(58, 72); g.lineTo(74, 92); g.lineTo(86, 114); g.stroke(); g.beginPath(); g.moveTo(62, 44); g.lineTo(46, 58); g.lineTo(40, 74); g.moveTo(62, 44); g.lineTo(78, 56); g.lineTo(86, 70); g.stroke(); }
  else { g.fillRect(50, 36, 28, 44); g.beginPath(); g.moveTo(57, 80); g.lineTo(56, 116); g.moveTo(71, 80); g.lineTo(72, 116); g.stroke(); g.beginPath(); g.moveTo(48, 42); g.lineTo(44, 82); g.moveTo(80, 42); g.lineTo(84, 82); g.stroke(); }
  const px = g.getImageData(0, 0, 128, 128).data, c = document.createElement('canvas'); c.width = c.height = 256; const o = c.getContext('2d'); o.fillStyle = '#121315'; o.fillRect(0, 0, 256, 256);
  for (let y = 4; y < 128; y += 5) for (let x = 4; x < 128; x += 5) { const on = px[(y * 128 + x) * 4] > 128; o.fillStyle = on ? col : '#26282c'; o.beginPath(); o.arc(x * 2, y * 2, on ? 3.6 : 1.6, 0, Math.PI * 2); o.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function tlDigits(n, col) { // the countdown read-out: big LED-dot digits, the unlit segments faintly visible
  const c = document.createElement('canvas'); c.width = 160; c.height = 200; const o = c.getContext('2d'); o.fillStyle = '#121315'; o.fillRect(0, 0, 160, 200);
  const m = document.createElement('canvas'); m.width = 160; m.height = 200; const g = m.getContext('2d'); g.fillStyle = '#fff'; g.font = 'bold 170px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (n != null) g.fillText(String(n), 80, 106);
  const gh = document.createElement('canvas'); gh.width = 160; gh.height = 200; const h = gh.getContext('2d'); h.fillStyle = '#fff'; h.font = 'bold 170px sans-serif'; h.textAlign = 'center'; h.textBaseline = 'middle'; h.fillText('88', 80, 106);
  const p = g.getImageData(0, 0, 160, 200).data, q = h.getImageData(0, 0, 160, 200).data;
  for (let y = 3; y < 200; y += 6) for (let x = 3; x < 160; x += 6) { const i = (y * 160 + x) * 4, on = p[i] > 128; if (!on && q[i] < 128) continue; o.fillStyle = on ? col : '#2a2c30'; o.beginPath(); o.arc(x, y, on ? 2.6 : 1.4, 0, Math.PI * 2); o.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function tlArrow(col) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#0d0e10'; g.fillRect(0, 0, 128, 128); g.fillStyle = col; g.beginPath(); [[18, 64], [62, 24], [62, 48], [110, 48], [110, 80], [62, 80], [62, 104]].forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function crosswalk(own, x0, x1, zc, wz) { // a road along z, kerb at x0 (the pole's side) with the pavement beyond, the zebra across it at zc, the stop line before it on the near half, a double centre line, lane lines
  const road = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.95 }), paint = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.7 }), yel = new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.7 }), pave = new THREE.MeshStandardMaterial({ color: 0xc9c7c1, roughness: 0.9 }), kerb = new THREE.MeshStandardMaterial({ color: 0xb0b0aa, roughness: 0.85 });
  const L = Math.abs(x1 - x0), xm = (x0 + x1) / 2, sg = Math.sign(x0 - x1), z0 = zc - wz / 2 - 9, z1 = zc + wz / 2 + 7, zl = z1 - z0, zmid = (z0 + z1) / 2;
  own(new BoxG(L, 0.01, zl).translate(xm, 0.005, zmid), road); own(new BoxG(3.2, 0.012, zl).translate(x0 + sg * 1.6, 0.006, zmid), pave); own(new BoxG(0.15, 0.025, zl).translate(x0 + sg * 0.075, 0.0125, zmid), kerb); // the carriageway, the pavement, the kerb
  const n = Math.floor((L - 0.4) / 1.0); for (let k = 0; k < n; k++) own(new BoxG(0.5, 0.004, wz).translate(xm - (n - 1) / 2 + k, 0.012, zc), paint); // the zebra
  own(new BoxG(L / 2 - 0.3, 0.004, 0.3).translate((xm + x0) / 2, 0.012, zc + wz / 2 + 1.5), paint); // the stop line, across the near (approaching) half
  for (const dx of [-0.1, 0.1]) for (const [za, zb] of [[z0, zc - wz / 2 - 0.5], [zc + wz / 2 + 0.5, z1]]) own(new BoxG(0.12, 0.004, zb - za).translate(xm + dx, 0.012, (za + zb) / 2), yel); // the double centre line, broken at the crossing
  for (const xl of [(xm + x0) / 2, (xm + x1) / 2]) for (let z = z0 + 0.5; z < z1 - 3; z += 8) { if (z + 3 > zc - wz / 2 - 0.5 && z < zc + wz / 2 + 2) continue; own(new BoxG(0.12, 0.004, 3).translate(xl, 0.012, z + 1.5), paint); } // dashed lane lines
}
function crossZ(own, xa, xb, z0, z1) { // a road along x between kerbs at z0 (near) and z1 (far), the zebra across it from xa to xb, stop lines before it each way, the centre line beyond
  const road = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.95 }), paint = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.7 }), yel = new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.7 }), kerb = new THREE.MeshStandardMaterial({ color: 0xb8b8b2, roughness: 0.85 });
  const zm = (z0 + z1) / 2, RW = Math.abs(z0 - z1), xm = (xa + xb) / 2, LL = 22;
  own(new BoxG(LL, 0.01, RW).translate(xm, 0.005, zm), road);
  own(new BoxG(LL, 0.025, 0.15).translate(xm, 0.0125, z0 + 0.075), kerb); own(new BoxG(LL, 0.025, 0.15).translate(xm, 0.0125, z1 - 0.075), kerb); // the kerb stones
  for (let x = xa + 0.25; x <= xb - 0.25 + 1e-6; x += 1.0) own(new BoxG(0.5, 0.004, RW - 0.6).translate(x, 0.012, zm), paint); // the zebra's bars, along the way people walk
  own(new BoxG(0.3, 0.004, RW / 2 - 0.3).translate(xa - 2, 0.012, zm + RW / 4), paint); own(new BoxG(0.3, 0.004, RW / 2 - 0.3).translate(xb + 2, 0.012, zm - RW / 4), paint); // stop lines: near lane from the left, far lane from the right
  for (const dz of [-0.1, 0.1]) { own(new BoxG(LL / 2 - (xb - xm) - 1.85, 0.004, 0.12).translate((xm - LL / 2 + xa - 1.85) / 2, 0.012, zm + dz), yel); own(new BoxG(LL / 2 - (xb - xm) - 1.85, 0.004, 0.12).translate((xm + LL / 2 + xb + 1.85) / 2, 0.012, zm + dz), yel); } // the double centre line, broken for the crossing
}
function trafficGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, pm = propMat(), dk = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.6 }), st = S.style || 'ped', off = (c) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(0.035), roughness: 0.25, metalness: 0.1 });
  const lamps = []; // [mesh, lit material, off material, which state lights it]
  const visor = (x, y, z, r) => own(new THREE.CylinderGeometry(r * 1.12, r * 1.12, r * 1.4, 24, 1, true, -Math.PI / 2 - 1.3, 2.6).rotateX(Math.PI / 2).translate(x, y + 0.004, z + r * 0.7), new THREE.MeshStandardMaterial({ color: 0x141517, roughness: 0.6, side: THREE.DoubleSide }));
  let cd = null; // the countdown face, when this signal has one
  if (st === 'ped' || st === 'pedcd') {
    // a pedestrian crossing as built in Korea: this pole at the near kerb with the push button, its lamps facing across the road to people
    // on the far side; a second pole on the far kerb facing back at the person waiting; a floor LED strip along each kerb lit with the
    // signal, yellow tactile paving and bollards at each end of the zebra
    const s = 0.34, nB = st === 'pedcd' ? 3 : 2, top = H - 0.12, yB = (k) => top - (k + 1) * (s + 0.012), cds = [];
    const pole = (g) => { const o = meshIn(g); // a post with its lamp boxes facing its +z
      o(new THREE.CylinderGeometry(0.06, 0.075, top - 0.1, 20).translate(0, (top - 0.1) / 2, 0), pm); o(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 20).translate(0, 0.04, 0), pm); o(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 20).translate(0, top - 0.085, 0), pm);
      o(new RoundedBoxGeometry(0.08, nB * (s + 0.012), 0.06, 2, 0.01).translate(0, top - nB * (s + 0.012) / 2, 0.09), pm); // the bracket
      for (const yy of [top - 0.1, yB(nB - 1) + 0.08]) o(new THREE.TorusGeometry(0.075, 0.008, 6, 24).rotateX(Math.PI / 2).translate(0, yy, 0), dk); // its two straps round the post
      const box = (y) => { o(new RoundedBoxGeometry(s, s, 0.24, 3, 0.025).translate(0, y + s / 2, 0.24), dk); o(new THREE.PlaneGeometry(s - 0.04, s - 0.04).translate(0, y + s / 2, 0.3605), new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.3 })); };
      [['red', false, 0], ['green', true, 1]].forEach(([k, walk, n]) => { const y = yB(n); box(y); const hx = '#' + new THREE.Color(TL_COL[k]).getHexString(), tl = tlFigure(walk, hx);
        const lit = new THREE.MeshStandardMaterial({ map: tl, emissive: 0xffffff, emissiveMap: tl, emissiveIntensity: 1.5, roughness: 0.35 }), dim = new THREE.MeshStandardMaterial({ map: tlFigure(walk, '#3a3c40'), roughness: 0.35 });
        const m = o(new THREE.PlaneGeometry(0.27, 0.27).translate(0, y + s / 2, 0.362), dim); lamps.push([m, lit, dim, k]);
        o(new BoxG(s + 0.01, 0.012, 0.16).translate(0, y + s - 0.004, 0.44), dk); o(new BoxG(0.012, s * 0.55, 0.16).translate(-s / 2, y + s * 0.72, 0.44), dk); o(new BoxG(0.012, s * 0.55, 0.16).translate(s / 2, y + s * 0.72, 0.44), dk); }); // the hood over each lamp
      if (st === 'pedcd') { const y = yB(2); box(y); const m = o(new THREE.PlaneGeometry(0.27, 0.27).translate(0, y + s / 2, 0.362), new THREE.MeshStandardMaterial({ map: tlDigits(null, '#000'), roughness: 0.35 }));
        cds.push((n) => { const t = tlDigits(n, '#22d36b'); m.material = n == null ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 }) : new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.4, roughness: 0.35 }); }); } };
    const near = new THREE.Group(); near.position.set(0, 0, cz); near.rotation.y = Math.PI; group.add(near); pole(near); // this pole's lamps face away, across the road
    const by = 1.1; own(new RoundedBoxGeometry(0.12, 0.2, 0.08, 2, 0.012).translate(0, by, cz + 0.1), new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.5 })); own(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 24).rotateX(Math.PI / 2).translate(0, by - 0.03, cz + 0.146), dk); // the push-button box, on the side toward the person
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) own(new THREE.SphereGeometry(0.0035, 8, 6).translate(-0.012 + i * 0.012, by + 0.05 + j * 0.012, cz + 0.141), dk); // braille on its face
    group.userData.ctrlPt = new V3(0, by - 0.03, cz + 0.153);
    if (dv('xwalk') !== 'off') {
      const zk = cz - 0.45, RW = 7, zf = zk - RW, xa = -4.1, xb = 0.1; crossZ(own, xa, xb, zk, zf);
      const far = new THREE.Group(); far.position.set(xb + 0.15, 0, zf - 0.45); group.add(far); pole(far); // the far pole, facing the person
      { const fo = meshIn(far), by = 1.1; fo(new RoundedBoxGeometry(0.12, 0.2, 0.08, 2, 0.012).translate(0, by, -0.1), new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.5 })); fo(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 24).rotateX(Math.PI / 2).translate(0, by - 0.03, -0.146), dk); } // its push button, on the side toward its own kerb
      const L = xb - xa + 0.6, xm = (xa + xb) / 2;
      const dotT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#e8b400'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ffd21a'; g.beginPath(); g.arc(32, 32, 13, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(L / 0.075, 0.3 / 0.075); return t; })();
      const tac = new THREE.MeshStandardMaterial({ map: dotT, roughness: 0.8 }), bolM = new THREE.MeshStandardMaterial({ color: 0x3c4148, roughness: 0.5, metalness: 0.3 }), refl = new THREE.MeshStandardMaterial({ color: 0xffc400, emissive: 0x3a2c00, roughness: 0.3 });
      for (const [zEdge, sg] of [[zk, 1], [zf, -1]]) { // each kerb: the LED strip at its edge, the tactile band behind it, bollards on the band's line
        own(new BoxG(L, 0.006, 0.13).translate(xm, 0.028, zEdge + sg * 0.075), dk);
        for (const k of ['red', 'green']) { const col = k === 'green' ? 0x2fe0c8 : TL_COL.red, m = own(new BoxG(L - 0.04, 0.004, 0.08).translate(xm, 0.032, zEdge + sg * 0.075), glowM(col, 2.4)); m.visible = false; lamps.push([m, glowM(col, 2.4), glowM(col, 2.4), k, true]); }
        own(new BoxG(L, 0.006, 0.3).translate(xm, 0.003, zEdge + sg * 0.33), tac);
        for (let x = xa + 0.1; x <= xb - 0.9; x += 1.3) { const z = zEdge + sg * 0.62; own(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 24).translate(x, 0.015, z), bolM); own(new THREE.CylinderGeometry(0.055, 0.065, 0.82, 24).translate(x, 0.44, z), bolM); own(new THREE.SphereGeometry(0.055, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, 0.85, z), bolM);
          for (const yy of [0.68, 0.75]) own(new THREE.CylinderGeometry(0.058, 0.058, 0.035, 24).translate(x, yy, z), refl); } } // bollards with two reflective bands
    }
    cd = (n) => cds.forEach((f) => f(n));
  } else {
    const px = W / 2 - 0.25, ay = H - 0.55, ax0 = px, ax1 = -W / 2 + 0.2; // the pole at the kerb (right), the arm out over the road to the left
    own(new THREE.CylinderGeometry(0.12, 0.17, H, 24).translate(px, H / 2, cz), pm); own(new THREE.CylinderGeometry(0.28, 0.3, 0.12, 24).translate(px, 0.06, cz), pm); own(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 24).translate(px, H + 0.02, cz), pm); // the pole, its base flange, its cap
    for (let k = 0; k < 8; k++) own(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 8).translate(px + Math.cos(k * 0.785) * 0.24, 0.135, cz + Math.sin(k * 0.785) * 0.24), dk); // the anchor nuts
    own(new THREE.CylinderGeometry(0.06, 0.09, ax0 - ax1, 20).rotateZ(Math.PI / 2).translate((ax0 + ax1) / 2, ay, cz), pm); // the mast arm
    own(rodGeo(new V3(px, ay - 1.2, cz), new V3(px - 2.2, ay - 0.02, cz), 0.035), pm); // its brace
    own(new RoundedBoxGeometry(0.36, 0.5, 0.36, 3, 0.03).translate(px, ay, cz), pm); // the clamp where it meets the pole
    if (st === 'digital') { // the digital signal: a tall LED bar along the arm's face in segments, lit in the signal's color, and a matching bar up the pole's face
      const bar = new THREE.MeshStandardMaterial({ color: 0x202124, roughness: 0.5 }), bl = ax0 - ax1 - 0.55, bx = (ax0 + ax1) / 2 - 0.08, bh = 0.2, by0 = ay, bz = cz + 0.11, nS = 5, gap = 0.05, sl = (bl - 0.06 - gap * (nS - 1)) / nS;
      own(new RoundedBoxGeometry(bl, bh, 0.1, 2, 0.02).translate(bx, by0, cz + 0.06), bar); // the housing over the arm's face
      const pl = Math.min(1.8, ay - 2.5), py = ay - 0.5 - pl / 2; own(new RoundedBoxGeometry(0.16, pl, 0.08, 2, 0.02).translate(px, py, cz + 0.17), bar); // the pole's bar housing
      const segs = (k) => { const col = TL_COL[k], ms = []; for (let i = 0; i < nS; i++) ms.push(new BoxG(sl, bh - 0.06, 0.008).translate(bx - bl / 2 + 0.03 + sl / 2 + i * (sl + gap), by0, bz + 0.002)); for (let i = 0; i < 2; i++) ms.push(new BoxG(0.1, (pl - 0.1) / 2 - 0.02, 0.008).translate(px, py - pl / 2 + 0.05 + ((pl - 0.1) / 2) * (i + 0.5), cz + 0.212)); return [mergeGeos(ms.map((g) => g.toNonIndexed())), col]; };
      for (const k of ['red', 'amber', 'green']) { const [g, col] = segs(k), m = own(g, glowM(col, 2.6)); m.visible = false; lamps.push([m, glowM(col, 2.6), glowM(col, 2.6), k, true]); }
      for (let i = 0; i < nS; i++) own(new BoxG(sl, bh - 0.06, 0.006).translate(bx - bl / 2 + 0.03 + sl / 2 + i * (sl + gap), by0, bz - 0.002), new THREE.MeshStandardMaterial({ color: 0x0e0f11, roughness: 0.4 })); } // the diffusers, dark when off
    const r = 0.15, hw = 1.34, hh = 0.42, hz = cz + 0.18;
    for (const hx of [ax1 + 1.1, (ax0 + ax1) / 2 - 0.2]) { const hy = ay - 0.12 - hh / 2 - 0.12; // two heads hung under the arm, one at its end, one midway
      own(new RoundedBoxGeometry(hw, hh, 0.26, 3, 0.04).translate(hx, hy, hz), dk); for (const s of [-0.4, 0.4]) own(new RoundedBoxGeometry(0.06, 0.22, 0.06, 2, 0.01).translate(hx + s, ay - 0.15, cz + 0.08), dk); // the housing, its hangers
      own(new RoundedBoxGeometry(hw + 0.08, hh + 0.08, 0.02, 2, 0.01).translate(hx, hy, hz - 0.14), dk); // the back plate
      [['red', 'red'], ['amber', 'amber'], ['left', 'green'], ['green', 'green']].forEach(([k, c], n) => { const x = hx - hw / 2 + 0.17 + n * 0.333, z = hz + 0.131;
        let lit, dim; if (k === 'left') { const tl = tlArrow('#22d36b'), td = tlArrow('#' + new THREE.Color(TL_COL.green).multiplyScalar(0.2).getHexString()); lit = new THREE.MeshStandardMaterial({ map: tl, emissive: 0xffffff, emissiveMap: tl, emissiveIntensity: 1.6 }); dim = new THREE.MeshStandardMaterial({ map: td, roughness: 0.3 }); } else { lit = glowM(TL_COL[c], 2); dim = off(TL_COL[c]); }
        const m = own(new THREE.CircleGeometry(r * 0.92, 32).translate(x, hy, z), dim); lamps.push([m, lit, dim, k]); visor(x, hy, z, r * 0.95); }); }
    if (dv('xwalk') !== 'off') crosswalk(own, px - 0.5, ax1 - 0.6, cz + 3.2, 4);
    { const by = 1.1; own(new RoundedBoxGeometry(0.12, 0.2, 0.08, 2, 0.012).translate(px + 0.16, by, cz + 0.06), new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.5 })); own(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 24).rotateX(Math.PI / 2).translate(px + 0.16, by - 0.03, cz + 0.106), dk); } // a pedestrian push button on the pole, facing the pavement
  }
  const ped = st === 'ped' || st === 'pedcd';
  const show = (state, n) => { for (const [m, lit, dim, k, bar] of lamps) { if (bar) { m.visible = k === (state === 'left' ? 'red' : ped && state === 'amber' ? 'red' : state); m.material = lit; continue; } const on = k === state || (state === 'left' && k === 'red'); m.material = on ? lit : dim; } if (cd) cd(state === 'green' ? (n == null ? 15 : n) : null); };
  const base = ped ? dv('lamp') || 'red' : dv('vlamp') || 'red', seq = ped ? null : ['green', 'amber', 'red', 'left'];
  show(base);
  group.userData.canopy = { set: (e) => { if (e <= 0.001) { show(base); return; }
    if (ped) { if (e < 0.08 || e > 0.95) show('red'); else show('green', Math.max(0, Math.ceil(15 * (0.92 - e) / 0.84))); return; } // Play: red, then the walking figure with the count running down to 0, then red again
    if (e >= 0.999) { show(base); return; } const i0 = seq.indexOf(base); show(seq[(i0 + 1 + Math.floor(e * 0.999 * (seq.length - 1))) % seq.length]); }, dur: ped ? 8 : 4 }; // cars: the signal steps through its cycle
}
DETAIL.traffic = [MAT_ROW, { k: 'lamp', ko: '신호', en: 'Signal', opts: [['red', '빨간불', 'Red'], ['green', '초록불', 'Green']], def: 'red', show: () => ['ped', 'pedcd'].includes(S.style || 'ped') }, { k: 'vlamp', ko: '신호', en: 'Signal', opts: [['red', '빨간불', 'Red'], ['amber', '황색불', 'Amber'], ['green', '초록불', 'Green'], ['left', '좌회전', 'Left turn']], def: 'red', show: () => !['ped', 'pedcd'].includes(S.style || 'ped') }, { k: 'xwalk', ko: '횡단보도', en: 'Zebra crossing', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }];

// the line under it never wider than the sign, nor bigger than the title
/* a shop sign: a lightbox fascia on the wall, or a round blade sign standing out from it on a bracket */
/* the Human Scale wordmark, as at the top of the page: "Human", the small orange square, "Scale", in the condensed heavy face; a line under it when there is room */
const logoTex = (key, w, h, bg, fg, sub) => labelTex(key, w, h, (x, cw, ch) => { x.fillStyle = bg; x.fillRect(0, 0, cw, ch);
  let fs = Math.round(ch * (sub ? 0.36 : 0.46)); const fam = '"Archivo", "Arial Narrow", "Helvetica Neue", Arial, sans-serif', set = () => { x.font = `800 ${fs}px ${fam}`; try { x.fontStretch = 'condensed'; } catch (e) {} };
  set(); const sq = () => fs * 0.27, gap = () => fs * 0.16, wid = () => x.measureText('Human').width + x.measureText('Scale').width + sq() + gap() * 2;
  if (wid() > cw * 0.84) { fs = Math.floor(fs * cw * 0.84 / wid()); set(); }
  const y = ch * (sub ? 0.42 : 0.52), x0 = (cw - wid()) / 2; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = fg; x.fillText('Human', x0, y);
  const xs = x0 + x.measureText('Human').width + gap(); x.fillStyle = '#e0561a'; x.fillRect(xs, y - sq() / 2 + fs * 0.02, sq(), sq());
  x.fillStyle = fg; x.fillText('Scale', xs + sq() + gap(), y);
  if (sub) { x.textAlign = 'center'; x.font = `600 ${Math.round(fs * 0.34)}px system-ui, sans-serif`; x.globalAlpha = 0.75; x.fillText(sub, cw / 2, Math.min(ch * 0.72, y + fs * 0.9)); x.globalAlpha = 1; } });
function signbGeo(group, W, D, H) {
  const own = meshIn(group);
  if (S.style === 'blade') { const R = Math.min(H, D) / 2 - 0.02, t = 0.06; own(new THREE.CylinderGeometry(0.012, 0.012, D, 10).rotateX(Math.PI / 2).translate(0, H - 0.015, -D / 2), darkM()); own(new RoundedBoxGeometry(0.06, 0.1, 0.02, 2, 0.005).translate(0, H - 0.04, -D + 0.01), darkM()); { const yb = H / 2 - 0.02 + R * 0.866 - 0.005, yt = H - 0.015; for (const k of [-1, 1]) own(new THREE.CylinderGeometry(0.004, 0.004, yt - yb, 8).translate(0, (yt + yb) / 2, -D / 2 + k * R * 0.5), darkM()); } // the bracket off the wall, two hangers down to the disc
    own(new THREE.CylinderGeometry(R, R, t, 48).rotateZ(Math.PI / 2).translate(0, H / 2 - 0.02, -D / 2), mats.foam); const um = typeof userImgMat === 'function' && userImgMat('sign', 1, 1), face = um ? Object.assign(um.clone(), { emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.25, emissiveMap: um.map }) : new THREE.MeshStandardMaterial({ map: logoTex('signP2', 512, 512, '#fbf7ee', '#1d1d1f'), emissive: 0xffffff, emissiveIntensity: 0.25, emissiveMap: logoTex('signP2', 512, 512, '#fbf7ee', '#1d1d1f') });
    for (const s of [-1, 1]) own(new THREE.CircleGeometry(R * 0.86, 48).rotateY(s * Math.PI / 2).translate(s * (t / 2 + 0.001), H / 2 - 0.02, -D / 2), face);
    return; }
  kit(group, mats.foam).box(W, H, D, 0, H / 2, -D / 2, 0, 0.01); const tx = logoTex('signB2', 1024, 256, '#ffffff', '#1d1d1f');
  { const um = typeof userImgMat === 'function' && userImgMat('sign', W - 0.06, H - 0.06); own(fitUV(new THREE.PlaneGeometry(W - 0.06, H - 0.06)).translate(0, H / 2, 0.001), um ? Object.assign(um.clone(), { emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.35, emissiveMap: um.map }) : new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveIntensity: 0.35, emissiveMap: tx })); } // the lit face: your own artwork, if you gave one
}
DETAIL.signb = [];

/* a banner: printed cloth stretched flat on the wall, eyelets at its corners and along the top tied with cord to hooks */
function wbannerGeo(group, W, D, H) {
  const N = +(dv('bcount') || 1), col = dv('barr') === 'col', gap = 0.2, rope = new THREE.MeshStandardMaterial({ color: 0xf0ede4, roughness: 0.9 }), ring = new THREE.MeshStandardMaterial({ color: 0xbfc3c7, metalness: 0.7, roughness: 0.3 }), hookM = steelM();
  for (let b = 0; b < N; b++) { const g = new THREE.Group(); g.position.set(col ? 0 : (b - (N - 1) / 2) * (W + gap), col ? (N - 1 - b) * (H + gap) - ((N - 1) * (H + gap)) / 2 : 0, 0); if (col) g.position.y = Math.max(g.position.y, -9) ; group.add(g); const own = meshIn(g);
    const tx = logoTex('bannerL' + Math.round(W * 10) + Math.round(H * 10), Math.round(1024 * Math.min(1, W / H)), Math.round(1024 * Math.min(1, H / W)), '#ffffff', '#1d1d1f', 'Check product size against people');
    own(fitUV(new THREE.PlaneGeometry(W, H, 1, 1)).translate(0, H / 2, -D / 2), (typeof userImgMat === 'function' && userImgMat('sign', W, H)) || new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85, side: THREE.DoubleSide })); // your own print, if you gave one
    own(new BoxG(W, 0.004, 0.003).translate(0, H - 0.002, -D / 2), mats.foam); own(new BoxG(W, 0.004, 0.003).translate(0, 0.002, -D / 2), mats.foam); // the hemmed edges
    const n = Math.max(2, Math.round(W / 0.6)); for (let i = 0; i <= n; i++) for (const y of i === 0 || i === n ? [0.03, H - 0.03] : [H - 0.03]) { const x = -W / 2 + 0.03 + (i / n) * (W - 0.06); own(new THREE.TorusGeometry(0.008, 0.0025, 6, 16).translate(x, y, -D / 2 + 0.001), ring); } // the eyelets
    for (const sx of [-1, 1]) for (const y of [0.03, H - 0.03]) { const e = new V3(sx * (W / 2 - 0.03), y, -D / 2 + 0.002), hk = new V3(sx * (W / 2 + 0.16), y + (y > H / 2 ? 0.08 : -0.08), -D + 0.004); // a cord from each corner eyelet out to its hook on the wall, knotted through the eyelet
      const mid = e.clone().lerp(hk, 0.5).add(new V3(0, -0.01, 0.004)); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([e, mid, hk]), 10, 0.0028, 6), rope); own(new THREE.SphereGeometry(0.006, 8, 6).translate(e.x, e.y, e.z + 0.002), rope);
      own(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 10).rotateX(Math.PI / 2).translate(hk.x, hk.y, -D + 0.015), hookM); own(new THREE.TorusGeometry(0.01, 0.0025, 6, 14, Math.PI).rotateZ(Math.PI).translate(hk.x, hk.y + 0.004, -D + 0.028), hookM); } // the wall hooks
    for (let i = 1; i < n; i++) { const x = -W / 2 + 0.03 + (i / n) * (W - 0.06); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(x, H - 0.03, -D / 2 + 0.002), new V3(x, H + 0.03, -D * 0.75), new V3(x, H + 0.05, -D + 0.004)]), 6, 0.0025, 6), rope); own(new THREE.CylinderGeometry(0.005, 0.005, 0.02, 8).rotateX(Math.PI / 2).translate(x, H + 0.05, -D + 0.01), hookM); } } // ties along the top edge to their hooks
}
DETAIL.wbanner = [{ k: 'bcount', ko: '개수', en: 'How many', opts: [['1', '1장', '1'], ['2', '2장', '2'], ['3', '3장', '3'], ['4', '4장', '4']], def: '1' }, { k: 'barr', ko: '배치', en: 'Layout', opts: [['row', '좌우로', 'Side by side'], ['col', '위아래로', 'Stacked']], def: 'row', show: () => +(dv('bcount') || 1) > 1 }];


/* a gift box: a box and a deeper-fitting lid, a ribbon round both ways and a bow on top */
function giftboxGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, lh = Math.min(H * 0.3, 0.06), rb = new THREE.MeshStandardMaterial({ color: dv('rib') === 'gold' ? 0xd4af37 : dv('rib') === 'white' ? 0xf5f5f2 : 0xc0262d, roughness: 0.35, metalness: dv('rib') === 'gold' ? 0.6 : 0.05 }), rw = Math.min(W, D) * 0.12;
  kit(group, mats.foam).box(W - 0.004, H - 0.004, D - 0.004, 0, (H - 0.004) / 2, cz, 0, 0.002); kit(group, mats.foam).box(W + 0.004, lh, D + 0.004, 0, H - lh / 2 + 0.002, cz, 0, 0.003); // the box, the lid over its top
  own(new BoxG(rw, H + 0.004, D + 0.01).translate(0, H / 2 + 0.001, cz), rb); own(new BoxG(W + 0.01, H + 0.004, rw).translate(0, H / 2 + 0.001, cz), rb); // the ribbon both ways
  if (giftboxGeo.noBow) return; // stacked under another box: no bow
  const bs = Math.min(W, D) * 0.22; for (const s of [-1, 1]) own(new THREE.TorusGeometry(bs * 0.5, rw * 0.22, 8, 24).scale(1, 0.55, 0.35).rotateZ(s * 0.35).translate(s * bs * 0.45, H + bs * 0.22, cz), rb); // the loops of the bow
  own(new THREE.SphereGeometry(rw * 0.45, 14, 10).scale(1, 0.7, 1).translate(0, H + rw * 0.25, cz), rb); for (const s of [-1, 1]) own(new BoxG(rw * 0.7, 0.002, bs * 0.9).rotateY(s * 0.5).translate(s * bs * 0.2, H + 0.004, cz + bs * 0.4), rb); // the knot, two tails
}
DETAIL.giftbox = [{ k: 'rib', ko: '리본', en: 'Ribbon', opts: [['red', '빨강', 'Red'], ['gold', '골드', 'Gold'], ['white', '흰색', 'White']], def: 'red' }, MAT_ROW];

/* a retail product box: a sealed, printed carton, a product picture on its front, the name, a barcode on the side */
function rboxGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2;
  const fr = labelTex('rbox', 384, 512, (x, w, h) => { x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#e65a2a'; x.fillRect(0, h * 0.82, w, h * 0.18); x.strokeStyle = '#e65a2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.3, h * 0.17); x.lineTo(w * 0.7, h * 0.17); x.stroke(); x.fillStyle = '#1d1d1f'; x.font = '800 40px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('PRODUCT', w / 2, h * 0.12); x.fillStyle = '#fff'; x.font = '600 26px system-ui, sans-serif'; x.fillText('Model 01', w / 2, h * 0.92); });
  const sd = labelTex('rboxS', 128, 512, (x, w, h) => { x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#e65a2a'; x.fillRect(0, h * 0.82, w, h * 0.18); x.fillStyle = '#111'; for (let i = 0; i < 26; i++) x.fillRect(20 + i * 3.4, h * 0.6, (i % 3) + 1, 60); });
  const F = new THREE.MeshStandardMaterial({ map: fr, roughness: 0.55 }), Sd = new THREE.MeshStandardMaterial({ map: sd, roughness: 0.55 }), P = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.55 });
  own(new BoxG(W, H, D).translate(0, H / 2, cz), [Sd, Sd, P, P, F, P]);
  own(new BoxG(0.04, 0.0006, D * 0.3).translate(0, H + 0.0003, cz + D * 0.35), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 0.1 })); // the seal sticker
  frontDecal(group, 'cosm', W - 0.0004, H - 0.0004, H / 2, 0); // your image: the whole front, edge to edge
  const bk = userImgMat('cosm', W, H); if (bk) { const d = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.0004, H - 0.0004).rotateY(Math.PI).translate(0, H / 2, -D - 0.0004), bk); d.userData.own = true; d.userData.decal = true; group.add(d); } // and the back
}
DETAIL.rbox = [];

/* a sim-racing wheel on the desk: a clamp base with the motor, a quick-release hub, a round rim with grips and a centre with buttons */
function swheelGeo(group, W, D, H) {
  const own = meshIn(group), dk = darkM(), R = Math.min(W, H * 1.2) / 2 - 0.01, bz = -D + 0.11, cy = H - R - 0.005;
  kit(group, new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 })).box(0.16, 0.13, 0.2, 0, 0.065, bz, 0, 0.012); // the motor base
  own(new BoxG(0.12, 0.03, 0.06).translate(0, -0.015, bz - 0.05), dk); // the desk clamp under the edge
  own(new THREE.CylinderGeometry(0.03, 0.035, 0.1, 20).rotateX(Math.PI / 2).rotateX(-0.25).translate(0, cy - 0.01, bz + 0.13), dk); // the shaft and hub
  const g = new THREE.Group(); g.position.set(0, cy, bz + 0.19); g.rotation.x = -0.25; group.add(g); const o = meshIn(g);
  o(new THREE.TorusGeometry(R, 0.016, 14, 64), mats.foam); for (const a of [0.3, Math.PI - 0.3]) o(new THREE.TorusGeometry(R, 0.019, 14, 18, 0.7).rotateZ(a - 0.35), new THREE.MeshStandardMaterial({ color: 0x1e1f21, roughness: 0.95 })); // the rim, its grips at nine and three
  for (const a of [0, Math.PI, -Math.PI / 2]) o(new RoundedBoxGeometry(R * 0.9, 0.03, 0.012, 2, 0.006).translate(R * 0.45, 0, 0).rotateZ(a), dk); // three spokes
  o(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 32).rotateX(Math.PI / 2), dk); for (const x of [-0.035, 0.035]) o(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 14).rotateX(Math.PI / 2).translate(x, 0.02, 0.018), new THREE.MeshStandardMaterial({ color: x < 0 ? 0xe0402e : 0x3ddc84 }));
  g.updateMatrix(); group.userData.ctrlPt = new V3(0, 0, 0.02).applyMatrix4(g.matrix);
  group.userData.swGrip = { c: new V3(0, cy, bz + 0.19), R, tan: new V3(0, Math.cos(-0.25), Math.sin(-0.25)) }; // the rim's grips at nine and three, and the rim's run there (the wheel tilted back)
}
DETAIL.swheel = [];

/* a drawing tablet: a flat pad (small or medium) with an active area and side keys, or a pen display on a tilting stand; its pen beside it */
function pentabGeo(group, W, D, H) {
  const own = meshIn(group), dk = new THREE.MeshStandardMaterial({ color: 0x1f2023, roughness: 0.6 }), cz = -D / 2, disp = S.style === 'display';
  if (dv('remote') === 'on') ctlboxDraw(own, -W / 2 - 0.09, cz + D * 0.2, 1, dk); // the one-hand controller on the desk to the left, under the free hand
  const pen = (x, y, z, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, Math.PI / 2); group.add(g); const o = meshIn(g); o(new THREE.CylinderGeometry(0.0055, 0.006, 0.15, 16), dk); o(new THREE.ConeGeometry(0.0055, 0.016, 16).translate(0, -0.083, 0), dk); o(new RoundedBoxGeometry(0.004, 0.018, 0.003, 2, 0.001).translate(0, -0.02, 0.0062), mats.foam); };
  if (!disp) {
    kit(group, dk).box(W, H, D, 0, H / 2, cz, 0, 0.006); const aw = W * 0.72, ad = D * 0.8;
    own(new THREE.PlaneGeometry(aw, ad).rotateX(-Math.PI / 2).translate(W * 0.1, H + 0.0004, cz), new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.75 })); // the active area, a little smoother
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) own(new BoxG(0.008, 0.0005, 0.0012).translate(W * 0.1 + sx * aw / 2, H + 0.0006, cz + sy * ad / 2), mats.foam); // its corner marks
    for (let i = 0; i < 4; i++) own(new RoundedBoxGeometry(0.018, 0.002, 0.014, 2, 0.003).translate(-W / 2 + 0.022, H + 0.001, cz - D * 0.3 + i * 0.022), new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.5 })); // the express keys
    if (S.mode !== 'use') pen(W * 0.15, H + 0.007, cz + D * 0.32, 0.2); group.userData.ctrlPt = new V3(-W * 0.05, H + 0.001, cz + D * 0.2); // the near part of the drawing area: the forearm can rest on the desk
    return;
  }
  const sw = W, sd = D * 0.92, t = 0.02, ang = 0.35, g = new THREE.Group(); g.position.set(0, 0.014, -0.03); g.rotation.x = -(Math.PI / 2 - ang); group.add(g); const o = meshIn(g); // the screen hinged at its front edge, leaning back on its stand
  o(new RoundedBoxGeometry(sw, sd, t, 3, 0.008).translate(0, sd / 2, -t / 2), dk); o(new THREE.PlaneGeometry(sw - 0.05, sd - 0.05).translate(0, sd / 2, 0.0006), new THREE.MeshStandardMaterial({ color: 0xe9edf1, emissive: 0xb8c4d0, emissiveIntensity: 0.45, roughness: 0.4 })); // the drawing surface lit
  { const zs = -0.03 - sd * 0.7 * Math.cos(ang), hs = 0.014 + sd * 0.7 * Math.sin(ang) - t / Math.cos(ang) + 0.004; own(new RoundedBoxGeometry(sw * 0.7, hs, 0.05, 2, 0.008).translate(0, hs / 2, zs), mats.foam); own(new RoundedBoxGeometry(sw * 0.9, 0.014, 0.025, 2, 0.005).translate(0, 0.007, -0.03), dk); } // the stand under its back, the feet at the front lip
  if (S.mode !== 'use') pen(sw * 0.35, 0.007, -0.02, 0.1); g.updateMatrix(); group.userData.ctrlPt = new V3(sw * 0.1, sd * 0.25, 0.002).applyMatrix4(g.matrix);
}
DETAIL.pentab = [{ k: 'remote', ko: '보조 컨트롤러 (노브·다이얼)', en: 'Knob & dial controller', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: () => (S.style === 'display' ? 'on' : 'off') }];

/* a round whirlpool tub: a wide round shell with a broad rounded rim over a recessed plinth; inside, a bench seat all round above a deeper foot well, jets in the wall and the bench riser,
   the water bubbling over them; a deck-mounted chrome arc spout running into it at the back with its two cross handles and a hand shower in its cradle; two headrest pillows, the air buttons, a grab rail and a curved two-tread step at the front */
function rtubGeo(group, W, D, H) {
  const own = meshIn(group), R = Math.min(W, D) / 2, cz = -D / 2, V2 = THREE.Vector2, sm = mats.foam, chrome = mats.metal, dk = darkM();
  const wl = H - 0.13, rw = R - 0.156; // the water level, the inner wall's radius at it
  const shellP = smoothProfile([[R - 0.05, 0.07], [R - 0.005, 0.075], [R, 0.09], [R, H - 0.03], [R - 0.008, H - 0.006], [R - 0.03, H], [R - 0.12, H], [R - 0.145, H - 0.008], [R - 0.152, H - 0.03], [R - 0.158, 0.4], [R - 0.17, 0.365], [R - 0.2, 0.356], [R - 0.3, 0.352], [R - 0.322, 0.34], [R - 0.335, 0.3], [R - 0.36, 0.14], [R - 0.39, 0.105], [R - 0.43, 0.1], [0.001, 0.1]], 90), rimY = (r) => { let y = 0; for (let k = 1; k < shellP.length; k++) { const a = shellP[k - 1], b = shellP[k]; if ((a.x - r) * (b.x - r) <= 0 && a.x !== b.x) y = Math.max(y, a.y + (b.y - a.y) * (r - a.x) / (b.x - a.x)); } return y || H; }; // the rim's real top at radius r, after the smoothing
  own(new THREE.LatheGeometry(shellP, 96).translate(0, 0, cz), sm); // the shell: apron, rim, inner wall, bench, foot well
  own(new THREE.CylinderGeometry(R - 0.05, R - 0.05, 0.07, 96, 1, true).translate(0, 0.035, cz), new THREE.MeshStandardMaterial({ color: 0x5b5b5e, roughness: 0.8, side: THREE.DoubleSide })); // the recessed plinth
  own(new THREE.CylinderGeometry(0.035, 0.035, 0.004, 32).translate(0, 0.102, cz), chrome); own(new THREE.CylinderGeometry(0.022, 0.022, 0.005, 24).translate(0, 0.103, cz), dk); // the drain
  const water = new THREE.MeshPhysicalMaterial({ color: 0x8fd3e6, roughness: 0.04, transmission: 0.55, transparent: true, opacity: 0.5, depthWrite: false });
  own(new THREE.CircleGeometry(rw, 96).rotateX(-Math.PI / 2).translate(0, wl, cz), water); // the water's surface
  own(new THREE.LatheGeometry(smoothProfile([[rw, wl], [R - 0.158, 0.4], [R - 0.17, 0.365], [R - 0.3, 0.355], [R - 0.335, 0.3], [R - 0.36, 0.14], [R - 0.43, 0.103], [0.001, 0.103]], 40).map((p) => new V2(Math.max(0.001, p.x - 0.003), p.y + 0.002)), 64).translate(0, 0, cz), Object.assign(water.clone(), { opacity: 0.28, side: THREE.BackSide })); // the body of water, tinting the shell below
  const jet = (r, y, a, s) => { const g = new THREE.Group(); g.position.set(Math.cos(a) * r, y, cz + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; group.add(g); const o = meshIn(g); o(new THREE.TorusGeometry(0.02 * s, 0.005 * s, 8, 20).translate(0, 0, 0.001), chrome); o(new THREE.CircleGeometry(0.018 * s, 20).translate(0, 0, 0.002), dk); o(new THREE.SphereGeometry(0.008 * s, 12, 8).scale(1, 1, 0.5).translate(0, 0, 0.003), chrome); }; // a jet: chrome ring, dark throat, its swivel eyeball
  for (let i = 0; i < 8; i++) jet(R - 0.158, 0.46, (i + 0.5) * Math.PI / 4, 1); for (let i = 0; i < 6; i++) jet(R - 0.345, 0.22, i * Math.PI / 3, 0.85); // in the wall at the back, low in the bench riser at the calves
  const foam = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, transparent: true, opacity: 0.75 });
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; for (let k = 0; k < 9; k++) { const rr = rw - 0.02 - ((k * 37) % 11) / 11 * 0.16, aa = a + (((k * 53) % 9) / 9 - 0.5) * 0.25, sz = 0.006 + ((k * 29) % 7) / 7 * 0.01; own(new THREE.SphereGeometry(sz, 10, 6).scale(1, 0.35, 1).translate(Math.cos(aa) * rr, wl + 0.001, cz + Math.sin(aa) * rr), foam); } own(new THREE.RingGeometry(0.03, 0.04, 24).rotateX(-Math.PI / 2).translate(Math.cos(a) * (rw - 0.05), wl + 0.0012, cz + Math.sin(a) * (rw - 0.05)), foam); } // the bubbles boiling up over each jet
  /* the deck faucet at the back of the rim, its arc spout out over the water, a thin stream running in */
  { const fr = R - 0.075, a0 = -Math.PI / 2, fx = 0, fz = cz - fr, base = rimY(R - 0.075) - 0.001;
    own(new THREE.CylinderGeometry(0.028, 0.032, 0.012, 32).translate(fx, base + 0.006, fz), chrome); own(new THREE.CylinderGeometry(0.02, 0.022, 0.12, 24).translate(fx, base + 0.072, fz), chrome); // its escutcheon and column
    const tip = new V3(fx, base + 0.2, fz + 0.2), sp = new THREE.CatmullRomCurve3([new V3(fx, base + 0.12, fz), new V3(fx, base + 0.26, fz + 0.03), new V3(fx, base + 0.28, fz + 0.14), tip]); own(taperTube(sp, 32, (t) => 0.017 - 0.004 * t, 1, 20), chrome); // the arc spout
    own(new THREE.CylinderGeometry(0.0135, 0.0135, 0.006, 20).translate(tip.x, tip.y - 0.004, tip.z), chrome); own(new THREE.CircleGeometry(0.01, 16).rotateX(Math.PI / 2).translate(tip.x, tip.y - 0.0072, tip.z), dk); // its aerator
    own(new THREE.CylinderGeometry(0.006, 0.009, tip.y - 0.008 - wl, 14, 1, true).translate(tip.x, (tip.y - 0.008 + wl) / 2, tip.z), Object.assign(water.clone(), { opacity: 0.65 })); own(new THREE.RingGeometry(0.012, 0.03, 24).rotateX(-Math.PI / 2).translate(tip.x, wl + 0.0015, tip.z), foam); // the stream and its splash
    for (const s of [-1, 1]) { const a = a0 + s * 0.16, x = Math.cos(a) * fr, z = cz + Math.sin(a) * fr; own(new THREE.CylinderGeometry(0.022, 0.026, 0.05, 24).translate(x, base + 0.025, z), chrome); for (const r of [0, Math.PI / 2]) own(new RoundedBoxGeometry(0.075, 0.01, 0.012, 2, 0.004).rotateY(r + 0.3).translate(x, base + 0.056, z), chrome); own(new THREE.CylinderGeometry(0.008, 0.008, 0.003, 16).translate(x, base + 0.063, z), new THREE.MeshStandardMaterial({ color: s < 0 ? 0xd23a2a : 0x2a6ad2, roughness: 0.4 })); } // the hot and cold cross handles, their red and blue caps
    { const a = a0 + 0.36, x = Math.cos(a) * fr, z = cz + Math.sin(a) * fr; own(new THREE.CylinderGeometry(0.018, 0.02, 0.04, 20).translate(x, base + 0.02, z), chrome); own(new THREE.CylinderGeometry(0.0135, 0.012, 0.17, 20).translate(x, base + 0.025 + 0.085, z), chrome); { const ia = new V3(-Math.cos(a), 0, -Math.sin(a)), hc = new V3(x, base + 0.205, z).addScaledVector(ia, 0.012); own(new THREE.CylinderGeometry(0.016, 0.0135, 0.03, 20).translate(x, base + 0.19, z), chrome); own(new THREE.CylinderGeometry(0.032, 0.03, 0.018, 28).rotateX(Math.PI / 2).lookAt(ia).translate(hc.x, hc.y + 0.012, hc.z), chrome); own(new THREE.CircleGeometry(0.026, 24).translate(0, 0, 0.0095).lookAt(ia).translate(hc.x, hc.y + 0.012, hc.z), dk); } } } // the hand shower standing in its deck holder, its head turned to the water
  for (const a of [-Math.PI / 2 - 0.7, -Math.PI / 2 + 0.7]) { const r = R - 0.13, g = new THREE.Group(); g.position.set(Math.cos(a) * r, H + 0.03, cz + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.rotation.x = -0.35; group.add(g); meshIn(g)(new RoundedBoxGeometry(0.3, 0.06, 0.11, 4, 0.028), new THREE.MeshStandardMaterial({ color: 0x4a4a4e, roughness: 0.75 })); } // the two headrest pillows on the back of the rim
  for (let i = 0; i < 3; i++) { const a = Math.PI / 2 - 0.75 + i * 0.07, r = R - 0.075, ry = rimY(r) - 0.001; own(new THREE.CylinderGeometry(0.014, 0.016, 0.008, 24).translate(Math.cos(a) * r, ry + 0.004, cz + Math.sin(a) * r), chrome); own(new THREE.CylinderGeometry(0.009, 0.009, 0.003, 20).translate(Math.cos(a) * r, ry + 0.009, cz + Math.sin(a) * r), i === 0 ? glowM(0x7fd0ff, 0.6) : new THREE.MeshStandardMaterial({ color: 0xd9dcdf, roughness: 0.3 })); } // the air buttons: pump, lights, heat
  { const a = Math.PI / 2 + 0.75, r = R - 0.075, g = new THREE.Group(); g.position.set(Math.cos(a) * r, rimY(r) - 0.002, cz + Math.sin(a) * r); g.rotation.y = -a; group.add(g); const o = meshIn(g); for (const s of [-1, 1]) o(new THREE.CylinderGeometry(0.012, 0.014, 0.08, 16).translate(0, 0.04, s * 0.11), chrome); o(new THREE.TorusGeometry(0.11, 0.012, 10, 24, Math.PI).rotateY(Math.PI / 2).translate(0, 0.08, 0), chrome); } // the grab rail on the front rim, beside the step
  for (const [r1, h] of [[0.34, 0.215], [0.17, 0.43]]) { const sh = new THREE.Shape(), a0 = -Math.PI / 2 - 0.32, a1 = -Math.PI / 2 + 0.32, n = 20; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * (R - 0.01), Math.sin(a) * (R - 0.01)); } for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; sh.lineTo(Math.cos(a) * (R + r1), Math.sin(a) * (R + r1)); }
    own(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, 0.008).rotateX(-Math.PI / 2).translate(0, 0, cz), sm);
    own(new THREE.RingGeometry(R + r1 - 0.06, R + r1 - 0.02, 40, 1, -Math.PI / 2 - 0.28, 0.56).rotateX(-Math.PI / 2).translate(0, h + 0.0165, cz), new THREE.MeshStandardMaterial({ color: 0x9a9a9e, roughness: 1 })); } // the curved two-tread step, each tread with its non-slip strip
}
DETAIL.rtub = [];

/* a foot spa: a basin with water and massage rollers, a splash rim, a control panel on its front edge */
function fspaGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, w = new THREE.MeshPhysicalMaterial({ color: 0x9fd8e8, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.55 });
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(W, H, 0.03, 3, 0.012).translate(0, H / 2, cz + s * (D / 2 - 0.015)), mats.foam); own(new RoundedBoxGeometry(0.03, H, D - 0.03, 3, 0.012).translate(s * (W / 2 - 0.015), H / 2, cz), mats.foam); }
  own(new RoundedBoxGeometry(W - 0.03, 0.04, D - 0.03, 2, 0.01).translate(0, 0.02, cz), mats.foam);
  own(new BoxG(W - 0.06, 0.004, D - 0.06).translate(0, H * 0.6, cz), w); // the water
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) own(new THREE.CylinderGeometry(0.018, 0.018, W * 0.18, 16).rotateZ(Math.PI / 2).translate(s * W * 0.18, 0.055, cz - D * 0.12 + i * D * 0.24), new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.6 })); // the rollers under each foot
  own(new RoundedBoxGeometry(W * 0.4, 0.012, 0.05, 2, 0.005).translate(0, H + 0.004, -0.03), darkM()); own(new THREE.PlaneGeometry(0.04, 0.016).rotateX(-Math.PI / 2).translate(-W * 0.08, H + 0.0105, -0.03), glowM(0x7fd0ff, 0.8));
  group.userData.ctrlPt = new V3(W * 0.08, H + 0.011, -0.03);
  if (typeof fspaSit === 'function' && fspaSit()) { const wood = new THREE.MeshStandardMaterial({ color: 0xa8774a, roughness: 0.6 }), ff = fspaFit(S.A), z = ff.hip - 0.03, h = ff.seat; // the low wooden stool it is used from, a towel by it
    own(new THREE.CylinderGeometry(0.15, 0.145, 0.032, 40).translate(0, h - 0.016, z), wood); own(new THREE.TorusGeometry(0.148, 0.006, 8, 40).rotateX(Math.PI / 2).translate(0, h - 0.004, z), wood);
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; own(rodGeo(new V3(Math.cos(a) * 0.1, h - 0.03, z + Math.sin(a) * 0.1), new V3(Math.cos(a) * 0.14, 0, z + Math.sin(a) * 0.14), 0.014), wood); }
    own(new THREE.TorusGeometry(0.115, 0.008, 8, 40).rotateX(Math.PI / 2).translate(0, h * 0.35, z), wood); // its rung ring
    own(new RoundedBoxGeometry(0.26, 0.04, 0.17, 3, 0.015).translate(W / 2 + 0.17, 0.02, cz + 0.02), new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 1 })); } // a folded towel on the floor beside the spa
}
DETAIL.fspa = [];

/* a half-body dry sauna: a wooden box you sit in on a stool, a backrest inside; the top behind is open round the chest, the top in front closes over the legs as a little table */
const HSAUNA = { seat: 0.4, back: 0.16 }; // the stool's height, how far the hips sit in front of the back wall (m)
function hsaunaGeo(group, W, D, H) {
  const own = meshIn(group), t = 0.022, kb = kit(group, mats.foam), op = Math.min(0.42, D * 0.48), zf = -D + t + op; // the open part of the top runs back from zf
  kb.box(W, H, t, 0, H / 2, -D + t / 2, 0, 0.004); for (const s of [-1, 1]) kb.box(t, H, D, s * (W / 2 - t / 2), H / 2, -D / 2, 0, 0.004); kb.box(W, 0.03, D, 0, 0.015, -D / 2, 0, 0.004); // back, sides, floor
  kb.box(W, H * 0.62, t, 0, H * 0.31, -t / 2, 0, 0.004); kb.box(W, H * 0.38, t, 0, H * 0.81, -t / 2, 0, 0.004); // the front in two: a door below, a panel above
  kb.box(W, t, -zf, 0, H - t / 2, zf / 2, 0, 0.006); // the table top over the legs
  const pad = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.95 });
  own(new RoundedBoxGeometry(W - 2 * t, 0.03, 0.05, 2, 0.012).translate(0, H + 0.003, zf - 0.025), pad); // a padded edge where the chest leans
  for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.03, 0.03, op, 2, 0.012).translate(s * (W / 2 - t - 0.015), H + 0.003, -D + t + op / 2), pad);
  own(new RoundedBoxGeometry(W - 2 * t, 0.03, 0.04, 2, 0.012).translate(0, H + 0.003, -D + t + 0.02), pad);
  kb.box(0.36, 0.03, 0.32, 0, HSAUNA.seat - 0.015, -D + t + HSAUNA.back, 0, 0.01); for (const sx of [-1, 1]) for (const sz of [-1, 1]) kb.box(0.03, HSAUNA.seat - 0.06, 0.03, sx * 0.15, (HSAUNA.seat - 0.03) / 2 + 0.03, -D + t + HSAUNA.back + sz * 0.13); // the stool
  own(new RoundedBoxGeometry(0.34, 0.3, 0.025, 2, 0.01).translate(0, HSAUNA.seat + 0.28, -D + t + 0.0125), pad); // the backrest cushion on the back wall
  for (const s of [-1, 1]) own(new BoxG(0.004, H * 0.5, 0.18).translate(s * (W / 2 - t - 0.002), H * 0.35, -D * 0.55), darkM()); // heater panels inside the sides
  own(new RoundedBoxGeometry(0.12, 0.06, 0.015, 2, 0.005).translate(W * 0.26, H - 0.06, 0.008), darkM()); own(new THREE.PlaneGeometry(0.05, 0.022).translate(W * 0.26 - 0.02, H - 0.06, 0.0158), glowM(0xff7a3c, 0.9));
  own(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 10).rotateZ(Math.PI / 2).translate(-W * 0.3, H * 0.45, 0.02), mats.metal || darkM()); for (const k of [-1, 1]) own(new THREE.CylinderGeometry(0.005, 0.005, 0.022, 8).rotateX(Math.PI / 2).translate(-W * 0.3 + k * 0.04, H * 0.45, 0.009), mats.metal || darkM()); // the door's pull on its two posts
  group.userData.ctrlPt = new V3(W * 0.26 + 0.02, H - 0.06, 0.016);
}
DETAIL.hsauna = [];

/* a steamer pot: a pot of water, two stacked steamer baskets with holes, a glass lid with a knob, loop handles */
function steamerGeo(group, W, D, H) {
  const own = meshIn(group), st = new THREE.MeshStandardMaterial({ color: 0xd3d6d9, roughness: 0.3, metalness: 0.5, side: THREE.DoubleSide }), potM = Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }), R = Math.min(W - 0.07, D) / 2, cz = -D / 2, V2 = THREE.Vector2, lv = [H * 0.42, H * 0.27, H * 0.21];
  let y = 0; lv.forEach((h, i) => { own(new THREE.LatheGeometry([new V2(R * (i ? 0.97 : 1), y), new V2(R * (i ? 0.97 : 1), y + h - 0.006), new V2(R + 0.004, y + h)], 48).translate(0, 0, cz), i ? st : potM); own(new THREE.CircleGeometry(R * (i ? 0.965 : 0.99), 48).rotateX(-Math.PI / 2).translate(0, y + (i ? 0.004 : 0.003), cz), i ? st : darkM()); /* walls seen from inside too, and each tier's floor (the pot's bottom inside), so it is not see-through */ if (i) for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9; own(new THREE.CircleGeometry(0.003, 8).rotateY(-a + Math.PI / 2).translate(Math.cos(a) * (R * 0.97 + 0.0004), y + h * 0.3, cz + Math.sin(a) * (R * 0.97 + 0.0004)), darkM()); } // the pot, the baskets' vent holes
    if (!i) for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.03, 0.014, 0.05, 2, 0.006).translate(s * (R + 0.012), y + h * 0.82, cz), darkM()); y += h - 0.004; }); // the pot's side grips
  const lid = new THREE.Group(), y1 = y + 0.001, kt = (R + 0.002) * 0.22; lid.position.set(0, y1, cz); group.add(lid); const ld = meshIn(lid);
  ld(new THREE.SphereGeometry(R + 0.002, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.22, 1), glassM()); /* a shallow dome, its edge on the rim */ ld(new THREE.TorusGeometry(R + 0.002, 0.003, 8, 48).rotateX(Math.PI / 2).translate(0, 0.001, 0), st);
  ld(new THREE.CylinderGeometry(0.008, 0.01, 0.014, 16).translate(0, kt + 0.005, 0), darkM()); ld(new THREE.CylinderGeometry(0.017, 0.014, 0.012, 24).translate(0, kt + 0.017, 0), darkM()); // the glass lid, its rim and knob
  group.userData.canopy = { set: (e) => { const k = Math.sin(Math.min(1, e) * Math.PI); lid.position.y = y1 + 0.12 * k; lid.position.x = 0.05 * k; lid.rotation.z = -0.3 * k; }, dur: 2.6 }; pinchAt(group, new V3(0, y1 + kt + 0.016, cz), 0.016, lid);
}
DETAIL.steamer = [];

/* a framed glass leaf from x0 to x1 and y0 to y1 round the plane z: two stiles, two rails, the glass let into them (fr: left, right, top, bottom widths) */
function glassLeaf(o, x0, x1, y0, y1, z, d, fr, fm, gl) {
  const [l, r, t, b] = fr, bx = (w, h, x, y) => o(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.003, w / 4)).translate(x, y, z), fm), iw = x1 - x0 - l - r, xm = x0 + l + iw / 2;
  bx(l, y1 - y0, x0 + l / 2, (y0 + y1) / 2); bx(r, y1 - y0, x1 - r / 2, (y0 + y1) / 2); bx(iw, t, xm, y1 - t / 2); bx(iw, b, xm, y0 + b / 2);
  o(new BoxG(iw, y1 - y0 - t - b, 0.006).translate(xm, (y0 + b + y1 - t) / 2, z), gl);
}
/* a phone and study booth: a one-person pod, a glass door that opens on Play, a desk shelf, a stool, a fan and light in the roof */
function boothGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, t = 0.05, fm = mats.foam, felt = new THREE.MeshStandardMaterial({ color: 0x6f747a, roughness: 1 });
  kit(group, fm).box(W, 0.012, D, 0, 0.006, cz, 0, 0.004); kit(group, fm).box(W, 0.12, D, 0, H - 0.06, cz, 0, 0.01); // a thin floor (the feet stand on it, not in it) and the roof
  const wh = H - 0.132, wy = 0.012 + wh / 2; for (const s of [-1, 1]) kit(group, fm).box(t, wh, D, s * (W / 2 - t / 2), wy, cz, 0, 0.004); kit(group, fm).box(W - 2 * t, wh, t, 0, wy, -D + t / 2); // the side walls, the back: from the floor to the underside of the roof
  { const F = kit(group, felt), f = 0.008, fh = wh - 0.06; for (const s of [-1, 1]) F.box(f, fh, D - t - 0.05, s * (W / 2 - t - f / 2), wy, (-D + t - 0.05) / 2, 0, 0.003); F.box(W - 2 * t - 2 * f, fh, f, 0, wy, -D + t + f / 2, 0, 0.003); // acoustic felt panels inside
    kit(group, new THREE.MeshStandardMaterial({ color: 0xc8a57a, roughness: 0.6 })).box(W - 2 * t - 2 * f, 0.03, BOOTH_DESK - f, 0, 0.74, -D + t + (BOOTH_DESK + f) / 2, 0, 0.005); } // the desk shelf between them
  { const sz = boothSeatZ(D), sy = BOOTH_SEAT, pad = new THREE.MeshStandardMaterial({ color: 0x3d4247, roughness: 0.9 }); // a padded study chair: seat, backrest on a spine, gas column, five-star base on castors
    own(new RoundedBoxGeometry(0.46, 0.07, 0.44, 3, 0.03).translate(0, sy - 0.035, sz), pad); own(new THREE.CylinderGeometry(0.025, 0.025, sy - 0.13, 14).translate(0, (sy - 0.07 + 0.06) / 2, sz), mats.metal);
    const bz = sz + 0.25; own(new RoundedBoxGeometry(0.44, 0.42, 0.07, 3, 0.03).rotateX(-0.12).translate(0, sy + 0.33, bz), pad); own(new BoxG(0.05, 0.3, 0.03).rotateX(-0.06).translate(0, sy + 0.08, sz + 0.235), mats.metal); own(new BoxG(0.05, 0.03, 0.2).translate(0, sy - 0.085, sz + 0.13), mats.metal); // backrest, spine, its arm under the seat
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, x = Math.sin(a) * 0.3, z = Math.cos(a) * 0.3; own(rodGeo(new V3(0, 0.08, sz), new V3(x, 0.05, sz + z), 0.016), mats.metal); own(new THREE.SphereGeometry(0.025, 12, 8).translate(x, 0.025, sz + z), darkM()); } }
  own(new RoundedBoxGeometry(W * 0.5, 0.012, 0.06, 2, 0.004).translate(0, H - 0.126, cz), glowM(0xfff3dd, 1.2)); // the roof light, a slim bar on the ceiling
  const door = new THREE.Group(); door.position.set(-W / 2 + t, 0, 0); group.add(door); const o = meshIn(door), x0 = 0.004, x1 = W - 2 * t - 0.004, y0 = 0.018, y1 = H - 0.126, dz = -0.02;
  glassLeaf(o, x0, x1, y0, y1, dz, 0.024, [0.03, 0.052, 0.034, 0.034], darkM(), glassM()); // the glass door in a slim frame, standing clear of the walls, the roof and the floor all round
  o(new THREE.CapsuleGeometry(0.011, 0.34, 6, 16).translate(x1 - 0.026, 1.05, 0.034), mats.metal); for (const k of [-1, 1]) o(new THREE.CylinderGeometry(0.007, 0.007, 0.042, 12).rotateX(Math.PI / 2).translate(x1 - 0.026, 1.05 + k * 0.13, 0.013), mats.metal); // the handle on two standoffs, on the stile
  for (const y of [0.25, H / 2, H - 0.36]) { const P = new V3(-W / 2 + t, y, 0), st = hingeM(); knuckles(own, o, door.position, P, 'y', 0.1, 0.0065, st, 3); own(new RoundedBoxGeometry(0.034, 0.1, 0.003, 1, 0.0008).translate(P.x - 0.017, y, 0.0012), st); o(new RoundedBoxGeometry(0.03, 0.1, 0.009, 1, 0.0008).translate(0.017, y, -0.0045), st); } // three hinges: a leaf on the wall's front, a leaf on the door's stile
  group.userData.canopy = { set: (e) => { door.rotation.y = -e * 1.4; }, dur: 1.4 };
  group.userData.ctrlPt = new V3(0.12, 0.756, -D + t + BOOTH_DESK - 0.06); // the hand on the desk shelf
  group.userData.deskHands = { x: 0.15, y: 0.755, z: -D + t + BOOTH_DESK - 0.1 };
}
DETAIL.booth = [];
const BOOTH_SEAT = 0.46, BOOTH_DESK = 0.32, boothSeatZ = (D) => Math.min(-D + 0.05 + BOOTH_DESK + 0.22, -0.36); // the chair's middle: room for the knees under the desk, and the whole chair (back, base) inside the door

NEWK.add('streetlight'); NEWK.add('ledstrip'); NEWK.add('stagelight'); NEWK.add('traffic'); NEWK.add('signb'); NEWK.add('wbanner'); NEWK.add('giftbox'); NEWK.add('rbox'); NEWK.add('swheel'); NEWK.add('pentab'); NEWK.add('rtub'); NEWK.add('fspa'); NEWK.add('hsauna'); NEWK.add('steamer'); NEWK.add('booth');
Object.assign(NEWGEO, { streetlight: streetlightGeo, ledstrip: ledstripGeo, stagelight: stagelightGeo, traffic: trafficGeo, signb: signbGeo, wbanner: wbannerGeo, giftbox: giftboxGeo, rbox: rboxGeo, swheel: swheelGeo, pentab: pentabGeo, rtub: rtubGeo, fspa: fspaGeo, hsauna: hsaunaGeo, steamer: steamerGeo, booth: boothGeo });

/* a room thermostat for the floor heating boiler: a square wall panel, a lit display with the room and set temperatures across its top, a big turning dial below, a column of buttons either side */
function thermoWGeo(group, W, D, H) {
  if (S.style === 'round') { // a round smart thermostat: a polished steel ring that turns, a domed black glass face with a round display behind it, on a slim wall disc
    const own = meshIn(group), R = Math.min(W, H) / 2, cy = H / 2, steel = new THREE.MeshStandardMaterial({ color: 0xe6e8ea, metalness: 1, roughness: 0.14 });
    own(new THREE.CylinderGeometry(R * 0.86, R * 0.9, D * 0.25, 64).rotateX(Math.PI / 2).translate(0, cy, -D + D * 0.125), mats.foam); // the wall disc behind
    const ring = new THREE.Group(); ring.position.set(0, cy, -D * 0.45); group.add(ring); const ro = meshIn(ring);
    { const pts = [new THREE.Vector2(R * 0.9, -D * 0.3), new THREE.Vector2(R * 0.98, -D * 0.28), new THREE.Vector2(R, -D * 0.1), new THREE.Vector2(R * 0.995, D * 0.22), new THREE.Vector2(R * 0.96, D * 0.3), new THREE.Vector2(R * 0.93, D * 0.31)]; ro(new THREE.LatheGeometry(pts, 96).rotateX(Math.PI / 2), steel); } // the steel ring, its side a gentle barrel
    for (let k = 0; k < 120; k++) ro(new BoxG(0.0006, 0.002, D * 0.3).translate(R * 1.0, 0, -D * 0.05).applyMatrix4(new THREE.Matrix4().makeRotationZ(k / 120 * Math.PI * 2)), new THREE.MeshStandardMaterial({ color: 0xd2d5d8, metalness: 1, roughness: 0.3 })); // fine knurling round it
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const draw = (t) => { const x = cv.getContext('2d'); x.fillStyle = '#050607'; x.fillRect(0, 0, 256, 256); const warm = t > 22, g = x.createRadialGradient(128, 128, 10, 128, 128, 120); g.addColorStop(0, warm ? 'rgba(255,120,40,0.85)' : 'rgba(70,140,230,0.75)'); g.addColorStop(0.6, warm ? 'rgba(200,70,20,0.35)' : 'rgba(30,70,140,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 120, 0, Math.PI * 2); x.fill(); x.strokeStyle = 'rgba(255,255,255,0.25)'; x.lineWidth = 2; x.beginPath(); x.arc(128, 128, 98, 0, Math.PI * 2); x.stroke(); x.fillStyle = '#fff'; x.font = '300 92px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(t), 128, 132); x.font = '18px sans-serif'; x.fillText(warm ? 'HEATING' : '', 128, 70); x.fillStyle = '#3ddc84'; x.beginPath(); x.ellipse(128, 206, 5, 8, 0.5, 0, Math.PI * 2); x.fill(); tx.needsUpdate = true; };
    own(new THREE.CylinderGeometry(R * 0.94, R * 0.94, D * 0.62, 96).rotateX(Math.PI / 2).translate(0, cy, -D * 0.43 - 0.0003), new THREE.MeshStandardMaterial({ color: 0x060607, roughness: 0.5, envMapIntensity: 0.3 })); // the black core that fills the ring behind the glass
    draw(20); own(new THREE.CircleGeometry(R * 0.88, 64).translate(0, cy, -D * 0.12), new THREE.MeshBasicMaterial({ map: tx })); // the round display
    own(new THREE.CircleGeometry(R * 0.93, 96).translate(0, cy, -D * 0.12 + 0.001), new THREE.MeshPhysicalMaterial({ color: 0x0a0b0c, roughness: 0.04, transparent: true, opacity: 0.22, clearcoat: 1, depthWrite: false })); // the glass over it
    group.userData.canopy = { a: 0, dur: 1.6, afterReach: true, last: 20, set(e) { ring.rotation.z = -e * Math.PI * 0.5; const t = 20 + Math.round(e * 5); if (t !== this.last) { this.last = t; draw(t); } } }; // Play: the ring turns, the set temperature climbs and the face warms
    group.userData.ctrlPt = new V3(R * 0.7, cy + R * 0.7, -D * 0.3); return;
  }
  const own = meshIn(group), body = mats.foam, key = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.45 }), ink = new THREE.MeshStandardMaterial({ color: 0x55585c, roughness: 0.6 });
  own(new RoundedBoxGeometry(W, H, D * 0.7, 3, 0.006).translate(0, H / 2, -D * 0.35 - D * 0.3), body); // the back plate on the wall
  own(new RoundedBoxGeometry(W - 0.004, H - 0.004, D * 0.4, 3, 0.005).translate(0, H / 2, -D * 0.2), body); // the front shell
  const lw = W * 0.8, lh = H * 0.27, ly = H * 0.74;
  own(new RoundedBoxGeometry(lw + 0.006, lh + 0.006, 0.002, 2, 0.002).translate(0, ly, 0.0005), new THREE.MeshStandardMaterial({ color: 0x060607, roughness: 0.55, envMapIntensity: 0.3 })); // the display's bezel
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 200; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const draw = (set) => { const x = cv.getContext('2d'), w = 512, h = 200; x.fillStyle = '#0a0b0d'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = 'bold 96px sans-serif'; x.textAlign = 'right'; x.fillText('20.0', 212, 120); x.fillStyle = set > 25 ? '#ff7a3c' : '#ffffff'; x.fillText(set.toFixed(1), 458, 120); x.fillStyle = '#ffffff'; x.font = '30px sans-serif'; x.textAlign = 'left'; x.fillText('°C', 214, 70); x.fillText('°C', 460, 70); x.font = '26px sans-serif'; x.textAlign = 'center'; x.fillText(L('현재온도  난방', 'Room  Heat'), 140, 172); x.fillText(L('설정온도  난방', 'Set  Heat'), 380, 172); x.fillStyle = '#e8641b'; x.beginPath(); x.arc(30, 34, 14, 0, Math.PI * 2); x.fill(); x.strokeStyle = 'rgba(255,255,255,0.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(256, 20); x.lineTo(256, 150); x.stroke(); tx.needsUpdate = true; };
  draw(25); // the display: the room now, and the temperature it is set to
  own(new THREE.PlaneGeometry(lw, lh).translate(0, ly, 0.0016), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); // the display: white figures lit on black
  const dy = H * 0.33, R = W * 0.17;
  own(new THREE.CylinderGeometry(R * 1.12, R * 1.12, 0.002, 48).rotateX(Math.PI / 2).translate(0, dy, 0.001), ink); // the ring round the dial
  const dial = new THREE.Group(); dial.position.set(0, dy, 0.006); group.add(dial); { const dm = meshIn(dial); dm(new THREE.CylinderGeometry(R, R * 1.02, 0.012, 48).rotateX(Math.PI / 2), key); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; dm(new BoxG(0.0012, 0.0035, 0.011).translate(Math.cos(a) * R * 1.0, Math.sin(a) * R * 1.0, 0).rotateZ(0), ink); } dm(new BoxG(0.0016, R * 0.3, 0.0008).translate(0, R * 0.72, 0.0062), ink); } // the turning dial, knurled, with its pointer
  group.userData.canopy = { a: 0, dur: 1.6, afterReach: true, last: 25, set(e) { dial.rotation.z = -e * Math.PI * 0.6; const t = 25 + Math.round(e * 6) * 0.5; if (t !== this.last) { this.last = t; draw(t); } } }; // Play: the finger turns the dial and the set temperature climbs, 25.0 to 28.0
  own(new THREE.CylinderGeometry(R * 0.55, R * 0.55, 0.001, 40).rotateX(Math.PI / 2).translate(0, dy, 0.0125), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })); // its press-to-confirm centre
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) own(new RoundedBoxGeometry(W * 0.18, H * 0.075, 0.004, 4, 0.0015).translate(sx * W * 0.325, H * 0.48 - i * H * 0.14, 0.002), key); // the buttons, three a side
  for (const [x, w, h] of [[-1, 0.007, 0.0011], [1, 0.007, 0.0011], [1, 0.0011, 0.007]]) own(new BoxG(w, h, 0.0004).translate(x * W * 0.325, H * 0.48, 0.0041), ink); // − and + on the top key either side
  group.userData.ctrlPt = new V3(0, dy, 0.012); // the finger on the dial
}
DETAIL.thermoW = [];
NEWK.add('thermoW'); NEWGEO.thermoW = thermoWGeo;
/* sticky notes: a square pad (76 mm, 100 sheets, the top sheet lifting a little at its free edge), or notes stuck on the wall in a loose grid,
   each glued along its top edge and curling off the wall toward the bottom, in mixed colors (the product's color among them) */
function postitGeo(group, W, D, H) {
  const own = meshIn(group), pm = propMat(), paper = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide });
  const sheet = (s, curl) => { const g = new THREE.PlaneGeometry(s, s, 1, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = (s / 2 - p.getY(i)) / s; p.setZ(i, curl * v * v); } g.computeVertexNormals(); return g; }; // glued along the top (+y), the free edge lifting by curl
  if (S.style === 'wall') {
    const cols = [pm, paper(0xfff176), paper(0xf8bbd0), paper(0xb3e5fc), paper(0xc5e1a5), paper(0xffcc80)], s = 0.076, nx = Math.max(1, Math.floor((W + 0.012) / 0.092)), ny = Math.max(1, Math.floor((H + 0.012) / 0.092));
    let k = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) { if ((i * 7 + j * 3) % 11 === 5) continue; // a gap here and there, as on a real board
      const x = -W / 2 + s / 2 + i * ((W - s) / Math.max(1, nx - 1)) + Math.sin(k * 2.3) * 0.006, y = H - s / 2 - j * ((H - s) / Math.max(1, ny - 1)) + Math.cos(k * 1.7) * 0.005;
      const m = own(sheet(s, 0.006 + 0.008 * ((k * 5) % 3) / 2).rotateZ(Math.sin(k * 3.1) * 0.06).translate(x, y, 0.0012 + (k % 3) * 0.0002), cols[(k * 5 + j) % cols.length]); m.castShadow = false; }
    return; }
  const s = Math.min(W, D), n = Math.max(2, Math.round(H / 0.00015)); // the pad: a block of sheets with fine layer lines, glued at the back edge
  own(new BoxG(s, H - 0.0006, s).translate(0, (H - 0.0006) / 2, -s / 2), pm);
  const line = new THREE.MeshStandardMaterial({ color: new THREE.Color(pm.color || 0xff8a3d).multiplyScalar(0.82), roughness: 0.9 });
  for (let i = 1; i < Math.min(n, 12); i++) for (const sx of [-1, 1]) own(new THREE.PlaneGeometry(s * 0.999, 0.00035).translate(0, (H * i) / 12, 0).rotateY(sx > 0 ? Math.PI / 2 : -Math.PI / 2).translate(sx * (s / 2 + 0.0002), 0, -s / 2), line); // the sheet edges down the sides
  own(new BoxG(s, 0.0012, 0.012).translate(0, H - 0.0006, -s + 0.006), new THREE.MeshStandardMaterial({ color: new THREE.Color(pm.color || 0xff8a3d).multiplyScalar(0.9), roughness: 0.6 })); // the glued strip at the back
  own(sheet(s, 0.012).rotateX(-Math.PI / 2).translate(0, H, -s / 2), pm); // the top sheet, its front edge lifting
}
DETAIL.postit = [MAT_ROW];
NEWK.add('postit'); NEWGEO.postit = postitGeo;
/* bells. A desk call bell (the kind slapped in a card game or on a shop counter): a heavy round base, a shiny steel dome on a post, the plunger poking up through its top; Play presses it.
   A handbell: a brass bell 8 cm across on a turned wooden handle, rung by shaking; Play swings the clapper inside */
function dbellGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, R = Math.min(W, D) / 2, base = propMat(), chrome = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.55, roughness: 0.16, side: THREE.DoubleSide }), V2 = THREE.Vector2, bh = H * 0.27;
  own(new THREE.LatheGeometry([new V2(0, 0), new V2(R - 0.006, 0), new V2(R - 0.001, 0.003), new V2(R, bh * 0.35), new V2(R * 0.96, bh * 0.75), new V2(R * 0.86, bh), new V2(0, bh)], 64).translate(0, 0, cz), base); // the glossy base, its side swelling out then rolling in to the top
  const dr = R * 0.8, by = bh - 0.002, band = H * 0.11, dh = H - by - band - 0.016; // the dome: a band of two beads at its foot, then nearly a half sphere
  own(new THREE.LatheGeometry([new V2(dr * 0.98, 0), new V2(dr, 0.002), new V2(dr * 1.015, band * 0.25), new V2(dr, band * 0.45), new V2(dr * 1.01, band * 0.7), new V2(dr * 0.985, band)], 64).translate(0, by, cz), chrome);
  const pts = []; for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI / 2; pts.push(new V2(Math.cos(a) * dr * 0.985, band + Math.sin(a) * dh)); } pts.push(new V2(0.004, band + dh)); own(new THREE.LatheGeometry(pts, 64).translate(0, by, cz), chrome);
  const pl = new THREE.Group(); group.add(pl); const po = meshIn(pl), py = by + band + dh - 0.002, ph = H - py; // the plunger: a ribbed stem and a flat cap
  po(new THREE.LatheGeometry([new V2(0.0065, 0), new V2(0.007, ph * 0.12), new V2(0.0058, ph * 0.2), new V2(0.007, ph * 0.3), new V2(0.0058, ph * 0.4), new V2(0.007, ph * 0.5), new V2(0.0058, ph * 0.6), new V2(0.0052, ph * 0.66), new V2(0.0028, ph * 0.72), new V2(0.0028, ph * 0.88), new V2(0.0062, ph * 0.9), new V2(0.0062, ph), new V2(0, ph)], 32).translate(0, py, cz), chrome);
  group.userData.ctrlPt = new V3(0, H + 0.004, cz); // the palm comes down flat on the plunger's cap, clear of the dome
  group.userData.canopy = { dur: 0.35, set: (e) => { pl.position.y = -0.004 * Math.sin(e * Math.PI); } }; // Play: one ding
}
function hbellGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, R = Math.min(W, D) / 2, brass = new THREE.MeshStandardMaterial({ color: 0xd4a640, metalness: 1, roughness: 0.22 }), wood = dv('mat') && dv('mat') !== 'solid' ? propMat() : mats.foam, V2 = THREE.Vector2;
  const bH = R * 1.15, pts = [new V2(R, 0), new V2(R * 1.02, 0.004), new V2(R * 0.92, bH * 0.18), new V2(R * 0.66, bH * 0.55), new V2(R * 0.58, bH * 0.85), new V2(R * 0.42, bH), new V2(0.008, bH + 0.004)];
  own(new THREE.LatheGeometry(pts, 64).translate(0, 0, cz), brass); own(new THREE.TorusGeometry(R * 1.005, 0.003, 8, 64).rotateX(Math.PI / 2).translate(0, 0.003, cz), brass); // the bell, its lip
  const hy = bH + 0.004, hL = H - hy, hp = [new V2(0.012, 0), new V2(0.016, 0.012), new V2(0.011, 0.03), new V2(0.013, hL * 0.45), new V2(0.015, hL * 0.75), new V2(0.013, hL - 0.018), new V2(0.017, hL - 0.008), new V2(0.001, hL)]; // the turned handle: a collar, a waist, the grip, a knob on top
  own(new THREE.LatheGeometry(hp, 32).translate(0, hy, cz), wood); own(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 24).translate(0, hy, cz), brass); // the handle and the brass ferrule
  const cl = new THREE.Group(); cl.position.set(0, bH * 0.92, cz); group.add(cl); const co = meshIn(cl); co(new THREE.CylinderGeometry(0.002, 0.002, bH * 0.7, 8).translate(0, -bH * 0.35, 0), brass); co(new THREE.SphereGeometry(0.011, 14, 10).translate(0, -bH * 0.78, 0), brass); // the clapper on its wire
  group.userData.canopy = { dur: 3.6, set: (e) => { cl.rotation.z = Math.sin(e * Math.PI * 18) * 0.45 * (1 - e * 0.4); } }; // Play: shaken, the clapper striking side to side
}
DETAIL.dbell = [MAT_ROW]; DETAIL.hbell = [MAT_ROW];
NEWK.add('dbell'); NEWK.add('hbell'); NEWGEO.dbell = dbellGeo; NEWGEO.hbell = hbellGeo;
/* the caregiver's bed beside a hospital bed. 'cot': a folding steel cot, its tube side rails on U legs, a three-part vinyl pad and a small pillow; 'bench': the sofa-bench kind, a long low cabinet with a door or two under a cushioned top that is slept on.
   It hands the lying pose the same figures a bed does (frame, mattress length, top), so a person lies on it head on the pillow */
function gbedGeo(group, W, D, H) {
  const own = meshIn(group), fm = frameMatOf(dv('fmat'), mats.foam), pad = mats.foam, cloth = new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.95 }), bench = S.style === 'bench', r = 0.0125;
  const low = S.style === 'low', chairB = S.style === 'chair', fr = 0.02, ml = D - 2 * fr, mt = bench ? 0.08 : low ? 0.075 : chairB ? 0.09 : 0.06, top = H, fy = top - mt, cz = -D / 2, rub = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.8 });
  if (low) { // the low folding kind that slides under the patient's bed: a rectangular steel tube frame on four short fold-down legs, one thick vinyl mattress with rounded edges
    const t = 0.025; for (const sx of [-1, 1]) own(new BoxG(t, t * 1.4, D - 0.01).translate(sx * (W / 2 - t / 2 - 0.005), fy - t * 0.7, cz), fm); for (const z of [-0.005 - t / 2, -D + 0.005 + t / 2]) own(new BoxG(W - 0.01, t * 1.4, t).translate(0, fy - t * 0.7, z), fm); // the frame
    for (let i = 1; i < 4; i++) own(new BoxG(W - 0.03, 0.012, 0.02).translate(0, fy - 0.008, -i * D / 4), fm); // its cross bars
    const lh = fy - t * 1.4; for (const sx of [-1, 1]) for (const z of [-0.12, -D + 0.12]) { own(new BoxG(0.022, lh, 0.022).translate(sx * (W / 2 - 0.035), lh / 2 + 0.008, z), fm); own(new THREE.CylinderGeometry(0.015, 0.013, 0.012, 14).translate(sx * (W / 2 - 0.035), 0.006, z), rub); own(new BoxG(0.03, 0.03, 0.03).translate(sx * (W / 2 - 0.035), fy - t * 1.4, z), fm); } // the fold-down legs, their hinges and rubber feet
    own(new RoundedBoxGeometry(W, mt, D, 4, 0.03).translate(0, fy + mt / 2, cz), pad); // the mattress
  } else if (chairB) { // a folding chair-bed, opened flat: a white tube frame on four castors, three cushions (back, seat, leg rest) hinged end to end, a carry handle on the head cushion
    const tr = 0.012; for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(tr, tr, D - 0.06, 14).rotateX(Math.PI / 2).translate(sx * (W / 2 - 0.03), fy - tr - 0.01, cz), fm);
    for (const z of [-0.2, -D * 0.38, -D * 0.62, -D + 0.2]) { for (const sx of [-1, 1]) { own(cylAt(new V3(sx * (W / 2 - 0.03), 0.07, z), new V3(sx * (W / 2 - 0.03), fy - 0.02, z), tr), fm); own(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 8).translate(sx * (W / 2 - 0.03), 0.055, z), fm); own(new THREE.CylinderGeometry(0.03, 0.03, 0.022, 16).rotateZ(Math.PI / 2).translate(sx * (W / 2 - 0.03), 0.03, z + 0.012), rub); } own(new THREE.CylinderGeometry(tr, tr, W - 0.06, 14).rotateZ(Math.PI / 2).translate(0, 0.12, z), fm); } // its legs, castors and low cross tubes
    const parts = [0.36, 0.3, 0.34], L0 = ml; let z0 = -fr; for (const f of parts) { const L = L0 * f - 0.008; own(new RoundedBoxGeometry(W - 0.01, mt, L, 4, 0.03).translate(0, fy + mt / 2, z0 - L / 2), pad); z0 -= L + 0.008; } // the cushions, foot to head
    own(new THREE.TorusGeometry(0.05, 0.009, 8, 20, Math.PI).rotateY(Math.PI / 2).rotateZ(0).translate(0, top - 0.02, -D + fr + 0.005).rotateX(0), pad); // the carry handle at the head end
  } else if (!bench) {
    for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(r, r, D - 0.02, 16).rotateX(Math.PI / 2).translate(sx * (W / 2 - r), fy - r, cz), fm); // the side rails
    for (const z of [-0.01 - r, -D + 0.01 + r]) own(new THREE.CylinderGeometry(r, r, W - 2 * r, 16).rotateZ(Math.PI / 2).translate(0, fy - r, z), fm); // the end rails
    for (let i = 0; i < 4; i++) { const z = -0.12 - i * (D - 0.24) / 3; // four U legs, each tube down both sides and a foot bar along the floor
      for (const sx of [-1, 1]) own(cylAt(new V3(sx * (W / 2 - r - 0.02), r, z), new V3(sx * (W / 2 - r), fy - r, z), r * 0.9), fm);
      own(new THREE.CylinderGeometry(r * 0.9, r * 0.9, W - 2 * r - 0.04, 16).rotateZ(Math.PI / 2).translate(0, r, z), fm);
      for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 16).translate(sx * (W / 2 - r - 0.02), 0.006, z), new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.8 })); } // rubber feet
    for (let i = 1; i < 6; i++) own(new BoxG(W - 2 * r - 0.01, 0.006, 0.03).translate(0, fy - r * 2 + 0.002, -0.03 - i * (D - 0.06) / 6), fm); // the slats under the pad
    for (let i = 0; i < 3; i++) { const L = ml / 3 - 0.006; own(new RoundedBoxGeometry(W - 0.01, mt, L, 3, 0.02).translate(0, fy + mt / 2, -fr - (i + 0.5) * ml / 3), pad); } // the pad, in three folding parts
  } else {
    const bh = fy - 0.02; own(new RoundedBoxGeometry(W, bh - 0.06, D, 2, 0.008).translate(0, 0.06 + (bh - 0.06) / 2, cz), fm); own(new BoxG(W - 0.04, 0.06, D - 0.04).translate(0, 0.03, cz), new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.8 })); // the cabinet on a recessed plinth
    own(new BoxG(W, 0.02, D).translate(0, bh + 0.01, cz), fm); // its top board
    const nd = 3; for (let i = 0; i < nd; i++) { const z = -0.04 - (i + 0.5) * (D - 0.08) / nd; own(new BoxG(0.004, bh - 0.12, (D - 0.08) / nd - 0.01).translate(W / 2 + 0.002, 0.06 + (bh - 0.06) / 2, z), fm); own(new BoxG(0.01, 0.014, 0.12).translate(W / 2 + 0.008, bh - 0.08, z), new THREE.MeshStandardMaterial({ color: 0x9a9da2, metalness: 0.7, roughness: 0.35 })); } // the doors along the front, a pull on each
    for (let i = 0; i < 2; i++) own(new RoundedBoxGeometry(W - 0.01, mt, ml / 2 - 0.006, 3, 0.025).translate(0, fy + mt / 2, -fr - (i + 0.5) * ml / 2), pad); // the cushions
  }
  own(new RoundedBoxGeometry(Math.min(0.5, W - 0.1), 0.09, 0.34, 4, 0.04).translate(0, top + 0.04, -fr - ml + 0.28), cloth); // the pillow at the head end
  if (dv('gbctx') !== 'off') { // the patient's bed it stands beside, in quiet grey: an electric care bed with rails and castors, 300 mm away on the left
    const g = new THREE.MeshStandardMaterial({ color: 0xd9dadc, roughness: 0.7 }), gd = new THREE.MeshStandardMaterial({ color: 0x8a8d92, roughness: 0.5, metalness: 0.4 }), bw = 0.92, bl = 2.12, bx = -W / 2 - 0.3 - bw / 2, bz = cz, my = 0.5;
    for (const sx of [-1, 1]) own(new BoxG(0.05, 0.05, bl - 0.3).translate(bx + sx * (bw / 2 - 0.1), 0.16, bz), gd); own(new BoxG(bw - 0.2, 0.04, 0.06).translate(bx, 0.16, bz), gd); // its base frame: two side bars and a cross bar (not a slab, which read as a second cot)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { own(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 12).translate(bx + sx * (bw / 2 - 0.1), 0.12, bz + sz * (bl / 2 - 0.2)), gd); own(new THREE.CylinderGeometry(0.05, 0.05, 0.035, 16).rotateZ(Math.PI / 2).translate(bx + sx * (bw / 2 - 0.1), 0.05, bz + sz * (bl / 2 - 0.2)), new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 0.8 })); } // the base frame on four castors
    own(new BoxG(0.1, my - 0.2, 0.16).translate(bx, 0.2 + (my - 0.2) / 2 - 0.02, bz), gd); own(new BoxG(bw, 0.06, bl - 0.12).translate(bx, my - 0.03, bz), gd); // the lift column and deck
    own(new RoundedBoxGeometry(bw - 0.04, 0.14, bl - 0.16, 3, 0.03).translate(bx, my + 0.07, bz), g); // the mattress
    for (const [z, h] of [[bz + bl / 2 - 0.03, 0.42], [bz - bl / 2 + 0.03, 0.34]]) own(new RoundedBoxGeometry(bw + 0.02, h, 0.04, 3, 0.015).translate(bx, my - 0.02 + h / 2, z), g); // head and foot boards
    for (const sx of [-1, 1]) for (const zz of [bz + bl * 0.22, bz - bl * 0.18]) { own(new RoundedBoxGeometry(0.03, 0.24, bl * 0.34, 2, 0.012).translate(bx + sx * (bw / 2 + 0.005), my + 0.2, zz), gd); for (const dz of [-1, 1]) own(new BoxG(0.025, 0.12, 0.03).translate(bx + sx * (bw / 2 + 0.005), my + 0.03, zz + dz * bl * 0.12), gd); } // the split side rails
    own(new RoundedBoxGeometry(0.6, 0.1, 0.36, 3, 0.04).translate(bx, my + 0.19, bz + bl / 2 - 0.3), new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.95 })); } // its pillow
  group.userData.bed = { fr, ml, top, mx: 0, mw: W - 0.01, mt };
}
DETAIL.gbed = [{ k: 'gbtype', ko: '종류', en: 'Type', opts: [['low', '낮은 접이식 (침대 밑 수납)', 'Low folding (under the bed)'], ['chair', '의자 겸용 (펼친 상태)', 'Chair-bed (unfolded)'], ['cot', '높은 철제', 'Tall steel cot'], ['bench', '수납 벤치형', 'Storage bench']], def: () => S.style || 'cot', apply: true }, { k: 'gbctx', ko: '옆 환자침대', en: 'Patient bed beside', opts: [['on', '보기', 'Show'], ['off', '숨기기', 'Hide']], def: 'on' }, MAT_ROW, FRAME_ROW('chrome')];
/* an IV pole: a five-legged castor base, a chromed pole that slides up in a lower tube and locks with a knob, four ram's-horn hooks on top; a litre bag hanging from one hook, its drip chamber and line coming down in a loose loop to a roller clamp */
function ivpoleGeo(group, W, D, H) {
  const own = meshIn(group), chrome = frameMatOf(dv('fmat'), mats.foam), cz = -D / 2, R = Math.min(W, D) / 2, dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.6 }), wheelY = 0.04;
  own(new THREE.CylinderGeometry(0.05, 0.06, 0.06, 24).translate(0, wheelY + 0.05, cz), mats.foam); // the hub
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + Math.PI / 2 + Math.PI / 5, ex = Math.cos(a) * (R - 0.03), ez = Math.sin(a) * (R - 0.03); own(cylAt(new V3(0, wheelY + 0.06, cz), new V3(ex, wheelY + 0.035, cz + ez), 0.012, 0.009), mats.foam); // the five legs
    own(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 10).translate(ex, wheelY + 0.02, cz + ez), dark); own(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 20).rotateZ(Math.PI / 2).translate(ex, 0.025, cz + ez + 0.01), dark); } // the castors
  const lo = 0.82; own(new THREE.CylinderGeometry(0.0145, 0.0145, lo - 0.08, 20).translate(0, 0.08 + (lo - 0.08) / 2, cz), chrome); own(new THREE.CylinderGeometry(0.019, 0.019, 0.04, 20).translate(0, lo, cz), dark); own(new THREE.CylinderGeometry(0.008, 0.01, 0.03, 12).rotateZ(Math.PI / 2).translate(0.03, lo, cz), dark); // the lower tube, its locking collar and knob
  const top = H - 0.06; own(new THREE.CylinderGeometry(0.0105, 0.0105, top - lo, 20).translate(0, lo + (top - lo) / 2, cz), chrome); own(new THREE.SphereGeometry(0.013, 14, 10).translate(0, top + 0.004, cz), chrome); // the upper pole and its cap
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), hk = new THREE.CatmullRomCurve3([new V3(0, top - 0.02, 0), new V3(c * 0.06, top - 0.005, s * 0.06), new V3(c * 0.12, top + 0.02, s * 0.12), new V3(c * 0.15, top + 0.05, s * 0.15), new V3(c * 0.135, top + 0.075, s * 0.135)]); own(new THREE.TubeGeometry(hk, 24, 0.004, 8).translate(0, 0, cz), chrome); own(new THREE.SphereGeometry(0.006, 10, 8).translate(c * 0.135, top + 0.075, cz + s * 0.135), chrome); } // the four hooks, turned up at the ends
  if (dv('ivbag') !== 'off') { const a = Math.PI / 4, hx = Math.cos(a) * 0.14, hz = cz + Math.sin(a) * 0.14, by = top + 0.015, bag = new THREE.MeshPhysicalMaterial({ color: 0xf4f8fb, roughness: 0.25, transmission: 0.55, transparent: true, opacity: 0.6, thickness: 0.01 }), fluid = new THREE.MeshStandardMaterial({ color: 0xe9f1f4, roughness: 0.2, transparent: true, opacity: 0.55 });
    own(new THREE.TorusGeometry(0.008, 0.002, 6, 16).translate(hx, by, hz), bag); const bl = 0.26, bw = 0.14; own(new RoundedBoxGeometry(bw, bl, 0.03, 3, 0.012).translate(hx, by - 0.02 - bl / 2, hz), bag); own(new RoundedBoxGeometry(bw - 0.02, bl * 0.8, 0.022, 3, 0.01).translate(hx, by - 0.02 - bl * 0.6, hz), fluid); // the bag, hung by its eyelet, mostly full
    const lbl = new THREE.PlaneGeometry(bw * 0.6, bl * 0.35); own(lbl.translate(hx, by - 0.02 - bl * 0.45, hz + 0.0165), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })); // its printed label
    const py = by - 0.02 - bl; own(new THREE.CylinderGeometry(0.006, 0.006, 0.025, 12).translate(hx, py - 0.012, hz), bag); own(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 16).translate(hx, py - 0.055, hz), bag); own(new THREE.CylinderGeometry(0.0075, 0.0075, 0.025, 16).translate(hx, py - 0.07, hz), fluid); // the spike port, the drip chamber half full
    const ty = py - 0.085, line = new THREE.CatmullRomCurve3([new V3(hx, ty, hz), new V3(hx + 0.01, ty - 0.35, hz + 0.02), new V3(hx + 0.03, 0.75, hz + 0.05), new V3(hx + 0.01, 0.55, hz + 0.06), new V3(0.03, 0.62, cz + 0.05), new V3(0.025, 0.8, cz + 0.03)]); own(new THREE.TubeGeometry(line, 80, 0.002, 6), bag); // the line, looped loose and clipped back up on the pole
    own(new RoundedBoxGeometry(0.018, 0.04, 0.014, 2, 0.004).translate(hx + 0.012, ty - 0.3, hz + 0.018), new THREE.MeshStandardMaterial({ color: 0x5d8fd6, roughness: 0.5 })); // the roller clamp
    own(new THREE.TorusGeometry(0.016, 0.004, 8, 16).rotateX(Math.PI / 2).translate(0.012, 0.8, cz + 0.012), new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.6 })); } // the clip on the pole
  const ry = Math.min(1.0, lo + 0.08), rr = 0.13; own(new THREE.TorusGeometry(rr, 0.012, 12, 64).rotateX(Math.PI / 2).translate(0, ry, cz), chrome); own(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 20).translate(0, ry, cz), dark); // the round push handle at hand height, on a clamp collar
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + Math.PI / 2; own(cylAt(new V3(Math.cos(a) * 0.018, ry, cz + Math.sin(a) * 0.018), new V3(Math.cos(a) * (rr - 0.006), ry, cz + Math.sin(a) * (rr - 0.006)), 0.005), chrome); } // its three spokes
  group.userData.ctrlPt = new V3(0, ry, cz + rr); // where the hand takes the ring, on its near side
}
DETAIL.ivpole = [{ k: 'ivbag', ko: '수액팩', en: 'IV bag', opts: [['on', '걸기', 'Hung'], ['off', '없음', 'None']], def: 'on' }, MAT_ROW, FRAME_ROW('chrome')];
/* stretchers, a person lying on them. 'pole': the folding kind carried by hand: two aluminium poles with grips out past each end, a canvas bed between them on spreader bars, four stirrup feet;
   'trolley': the wheeled kind: a padded mattress on a deck with low side rails, on a two-column base with four castors, a push bar at the head end */
function stretchGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, al = new THREE.MeshStandardMaterial({ color: 0xc9cdd2, roughness: 0.28, metalness: 0.8 }), rub = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.85 }), web = new THREE.MeshStandardMaterial({ color: 0x151617, roughness: 0.75 }), cloth = mats.foam;
  const box = (w, h, d, x, y, z, m) => own(new BoxG(w, h, d).translate(x, y, z), m), rbx = (w, h, d, x, y, z, m, r = 0.01) => own(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)).translate(x, y, z), m);
  const strap = (z, y, w) => { box(w, 0.003, 0.048, 0, y + 0.0015, z, web); rbx(0.055, 0.012, 0.062, 0.07, y + 0.007, z, web, 0.004); box(0.03, 0.003, 0.04, 0.07, y + 0.0135, z, al); for (const sx of [-1, 1]) box(0.006, 0.05, 0.05, sx * (w / 2 + 0.002), y - 0.022, z, web); }; // a black strap across with its buckle, wrapped round the side rails
  if (S.style !== 'trolley') {
    const fr = dv('skind') === 'frame', r = fr ? 0.013 : 0.016, py = fr ? 0.075 : H - r, px = W / 2 - r;
    if (!fr) { // the pole stretcher: two poles with rubber grips, the canvas laced between, a hinge at the middle of each, stirrup feet
      const hl = 0.24;
      for (const sx of [-1, 1]) { own(new THREE.CylinderGeometry(r, r, D - 0.02, 20).rotateX(Math.PI / 2).translate(sx * px, py, cz), al);
        for (const z of [-0.085, -D + 0.085]) { own(new THREE.CylinderGeometry(r + 0.006, r + 0.006, 0.15, 20).rotateX(Math.PI / 2).translate(sx * px, py, z), rub); for (let k = -3; k <= 3; k++) own(new THREE.TorusGeometry(r + 0.006, 0.0015, 4, 20).translate(sx * px, py, z + k * 0.02), rub); own(new THREE.SphereGeometry(r + 0.006, 16, 10).scale(1, 1, 0.5).translate(sx * px, py, z + (z > cz ? 0.075 : -0.075)), rub); } // the ribbed rubber grips at each end
        rbx(0.05, 0.048, 0.085, sx * px, py, cz, al, 0.008); for (const dz of [-0.025, 0.025]) own(new THREE.CylinderGeometry(0.005, 0.005, 0.054, 10).rotateZ(Math.PI / 2).translate(sx * px, py, cz + dz), al); } // the folding hinge with its pins
      for (const z of [-hl, -D + hl]) { own(new THREE.CylinderGeometry(0.009, 0.009, 2 * px, 12).rotateZ(Math.PI / 2).translate(0, py - 0.012, z), al); rbx(0.04, 0.026, 0.03, 0, py - 0.012, z, al, 0.006); for (const sx of [-1, 1]) rbx(0.03, 0.04, 0.03, sx * px, py - 0.008, z, al, 0.005); } // the spreader bars with their locking knuckle
      const cl = D - 2 * hl + 0.06, cv = new THREE.PlaneGeometry(2 * px - 0.03, cl, 10, 24).rotateX(-Math.PI / 2), ps = cv.attributes.position; for (let i = 0; i < ps.count; i++) { const x = ps.getX(i) / (px - 0.015), z = ps.getZ(i) / (cl / 2); ps.setY(i, -0.018 * (1 - x * x) * (1 - 0.4 * z * z)); } cv.computeVertexNormals();
      const cm = cloth.clone(); cm.side = THREE.DoubleSide; cm.roughness = 0.85; own(cv.translate(0, py + 0.004, cz), cm); for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(r + 0.004, r + 0.004, cl, 16, 1, true, sx > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(sx * px, py, cz), cm); // the canvas, its hems wrapped round the poles
      for (const z of [-hl - 0.25, cz, -D + hl + 0.25]) for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 20, 1, false, sx > 0 ? Math.PI : 0, Math.PI).rotateX(-Math.PI / 2).rotateY(Math.PI / 2).scale(1, 1, 1.3).translate(sx * (px - r - 0.004), py + 0.002, z), new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 0.9, side: THREE.DoubleSide })); // the half-moon cut-outs in the hem where the hinge and the bearers' hands get at the pole
      for (const z of [-0.5, -D + 0.5]) for (const sx of [-1, 1]) own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(sx * px, py - r, z - 0.07), new V3(sx * (px + 0.004), 0.018, z - 0.045), new V3(sx * (px + 0.004), 0.008, z), new V3(sx * (px + 0.004), 0.018, z + 0.045), new V3(sx * px, py - r, z + 0.07)], false, 'catmullrom', 0.3), 24, 0.0075, 8), al); // the folding stirrup feet
      for (const z of [-D + 0.75, -0.62]) strap(z, py + 0.004, 2 * px + 2 * r);
      group.userData.bed = { fr: hl, ml: cl, pil: 0.3, top: py + 0.006, mx: 0, mw: 2 * px - 0.04, mt: 0.006 }; return;
    }
    { // the folding frame stretcher: one aluminium tube round the outside, rounded at the corners, the fabric over it with hand-holes at the four corners, a fold in the middle
      const cr = 0.06, path = new THREE.CurvePath(), x0 = -px, x1 = px, z0 = -D + r, z1 = -r, L = (a, b) => path.add(new THREE.LineCurve3(a, b)), Q = (a, c, b) => path.add(new THREE.QuadraticBezierCurve3(a, c, b));
      L(new V3(x0 + cr, py, z1), new V3(x1 - cr, py, z1)); Q(new V3(x1 - cr, py, z1), new V3(x1, py, z1), new V3(x1, py, z1 - cr)); L(new V3(x1, py, z1 - cr), new V3(x1, py, z0 + cr)); Q(new V3(x1, py, z0 + cr), new V3(x1, py, z0), new V3(x1 - cr, py, z0)); L(new V3(x1 - cr, py, z0), new V3(x0 + cr, py, z0)); Q(new V3(x0 + cr, py, z0), new V3(x0, py, z0), new V3(x0, py, z0 + cr)); L(new V3(x0, py, z0 + cr), new V3(x0, py, z1 - cr)); Q(new V3(x0, py, z1 - cr), new V3(x0, py, z1), new V3(x0 + cr, py, z1));
      own(new THREE.TubeGeometry(path, 200, r, 12, true), al);
      const fw = 2 * px - 0.01, fl = D - 2 * r - 0.01, sh = new THREE.Shape(); sh.moveTo(-fw / 2, -fl / 2); sh.lineTo(fw / 2, -fl / 2); sh.lineTo(fw / 2, fl / 2); sh.lineTo(-fw / 2, fl / 2); sh.lineTo(-fw / 2, -fl / 2);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const h = new THREE.Path(), cx = sx * (fw / 2 - 0.1), cy = sz * (fl / 2 - 0.075), a = 0.075, b = 0.045; h.absellipse(cx, cy, a, b, 0, Math.PI * 2, true); sh.holes.push(h); } // the hand-holes at the corners, the tube showing through as the handle
      const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.003, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(0, py + r - 0.004, cz); const fm = cloth.clone(); fm.roughness = 0.8; own(fg, fm);
      for (const sx of [-1, 1]) { const zh = cz; rbx(0.03, 0.035, 0.11, sx * px, py, zh, al, 0.006); for (const dz of [-0.035, 0.035]) own(new THREE.CylinderGeometry(0.006, 0.006, 0.034, 10).rotateZ(Math.PI / 2).translate(sx * px, py, zh + dz), al); rbx(0.024, 0.02, 0.05, sx * (px - 0.03), py + r - 0.002, zh, al, 0.005); // the hinge on each side, its lock slide on top
        for (const z of [-0.32, -D + 0.32]) { own(new THREE.CylinderGeometry(0.009, 0.011, py - r, 12).translate(sx * px, (py - r) / 2, z), al); own(new THREE.CylinderGeometry(0.013, 0.013, 0.012, 14).translate(sx * px, 0.006, z), rub); } } // short feet with rubber caps
      for (const z of [-D + 0.75, -0.62]) strap(z, py + r - 0.001, fw + 2 * r);
      group.userData.bed = { fr: 0.16, ml: D - 0.32, pil: 0.3, top: py + r, mx: 0, mw: fw - 0.04, mt: 0.004 }; return;
    }
  }
  // the ambulance stretcher: an aluminium frame on folding scissor legs and castors, a two-part vinyl mattress, guard rails that fold, an IV pole, straps
  const mt = 0.075, deckY = H - mt, fy = deckY - 0.03, yel = new THREE.MeshStandardMaterial({ color: 0xe9b929, roughness: 0.45, metalness: 0.2 }), red = new THREE.MeshStandardMaterial({ color: 0xc8261e, roughness: 0.45 }), sx0 = W / 2 - 0.03, fz0 = -0.06, fz1 = -D + 0.06;
  for (const sx of [-1, 1]) { rbx(0.026, 0.05, fz0 - fz1, sx * sx0, fy, (fz0 + fz1) / 2, al, 0.004); box(0.002, 0.012, (fz0 - fz1) * 0.9, sx * (sx0 + 0.013), fy, (fz0 + fz1) / 2, new THREE.MeshStandardMaterial({ color: 0x8c9096, roughness: 0.4, metalness: 0.6 })); } // the two side members, a groove down each
  for (const z of [fz0 - 0.05, cz + 0.2, cz - 0.25, fz1 + 0.05]) rbx(2 * sx0, 0.025, 0.03, 0, fy - 0.01, z, al, 0.004); // the cross members
  { const hy = fy + 0.02; for (const [z0, z1] of [[fz0, 0.08], [fz1, -D - 0.08]]) { const pts = [new V3(-sx0, fy, z0), new V3(-sx0 + 0.02, hy, (z0 + z1) / 2), new V3(-sx0 + 0.06, hy, z1), new V3(sx0 - 0.06, hy, z1), new V3(sx0 - 0.02, hy, (z0 + z1) / 2), new V3(sx0, fy, z0)]; own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 40, 0.013, 10), al); } } // the pull-out handle loops at both ends
  rbx(0.05, 0.012, 0.08, 0.16, fy + 0.035, 0.07, red, 0.004); rbx(0.05, 0.012, 0.08, -0.16, fy + 0.035, 0.07, red, 0.004); // the red release levers at the foot handle
  { const g = new THREE.Group(); g.position.set(0, deckY, -D + 0.68); group.add(g); const go = meshIn(g); // the mattress: the back section, then the leg section
    go(new RoundedBoxGeometry(2 * sx0 - 0.03, mt, 0.62, 4, 0.03).translate(0, mt / 2, -0.31), cloth); go(new RoundedBoxGeometry(2 * sx0 - 0.03, mt, D - 0.12 - 0.62, 4, 0.03).translate(0, mt / 2, (D - 0.74) / 2 + 0.002), cloth);
    go(new BoxG(2 * sx0 - 0.06, 0.004, 0.008).translate(0, mt + 0.0005, 0.001), rub); } // the seam between
  { const g = new THREE.Group(); g.position.set(0, deckY, -D + 0.25); group.add(g); meshIn(g)(new RoundedBoxGeometry(0.4, 0.07, 0.26, 4, 0.03).translate(0, mt + 0.032, 0), new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.95 })); } // the pillow
  for (const z of [-D + 0.62, cz + 0.05, -0.45]) strap(z, H, 2 * sx0 + 0.03);
  for (const sx of [-1, 1]) { const zc = cz - 0.12, rl = 0.62, ry = deckY + mt + 0.17, pts = [new V3(sx * (sx0 + 0.015), fy, zc - rl / 2), new V3(sx * (sx0 + 0.015), ry, zc - rl / 2 + 0.04), new V3(sx * (sx0 + 0.015), ry, zc + rl / 2 - 0.04), new V3(sx * (sx0 + 0.015), fy, zc + rl / 2)];
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 40, 0.011, 10), al); for (const t of [-0.12, 0.12]) own(new THREE.CylinderGeometry(0.008, 0.008, ry - fy, 10).translate(sx * (sx0 + 0.015), (ry + fy) / 2, zc + t), al); } // the guard rails, raised
  { const x = sx0 + 0.04, z = -D + 0.55, y0 = fy - 0.02, y1 = deckY + 1.0; own(new THREE.CylinderGeometry(0.011, 0.011, (y1 - y0) * 0.55, 12).translate(x, y0 + (y1 - y0) * 0.275, z), al); own(new THREE.CylinderGeometry(0.008, 0.008, (y1 - y0) * 0.5, 12).translate(x, y1 - (y1 - y0) * 0.25, z), al); rbx(0.026, 0.03, 0.026, x, y0 + (y1 - y0) * 0.55, z, rub, 0.006); // the telescoping IV pole beside the head, its lock collar
    for (const s of [-1, 1]) own(new THREE.TorusGeometry(0.018, 0.003, 6, 16, Math.PI * 1.3).rotateY(s > 0 ? 0 : Math.PI).translate(x + s * 0.016, y1 - 0.01, z), al); rbx(0.03, 0.03, 0.03, x - 0.035, fy - 0.01, z, al, 0.005); }
  const wy = 0.065, legs = [[cz + 0.45, cz - 0.5], [cz - 0.45, cz + 0.5]]; // the scissor legs: from a castor at the foot up to the head end of the frame, and the other pair the other way, crossing at a pivot
  for (const sx of [-1, 1]) { const x = sx * (sx0 - 0.03); for (const [zb, zt] of legs) own(cylAt(new V3(x, wy + 0.06, zb + (zb > cz ? 0.12 : -0.12)), new V3(x, fy - 0.03, zt), 0.016), al); own(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 16).rotateZ(Math.PI / 2).translate(x, (wy + 0.06 + fy - 0.03) / 2, cz), al);
    for (const z of [cz + 0.57, cz - 0.62]) { own(new THREE.CylinderGeometry(0.05, 0.05, 0.028, 22).rotateZ(Math.PI / 2).translate(x, 0.05, z), rub); own(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 14).rotateZ(Math.PI / 2).translate(x, 0.05, z), al); rbx(0.034, 0.06, 0.05, x, 0.105, z - 0.012, al, 0.006); } // the castors in their forks
    own(new THREE.CylinderGeometry(0.014, 0.014, fy - 0.03 - 0.16, 12).translate(x, 0.16 + (fy - 0.03 - 0.16) / 2, cz - 0.28), yel); own(new THREE.CylinderGeometry(0.014, 0.014, fy - 0.03 - 0.16, 12).translate(x, 0.16 + (fy - 0.03 - 0.16) / 2, cz + 0.3), yel); } // the yellow loading legs that fold when it slides into the ambulance
  for (const z of [cz + 0.57, cz - 0.62]) own(new THREE.CylinderGeometry(0.012, 0.012, 2 * (sx0 - 0.03), 12).rotateZ(Math.PI / 2).translate(0, 0.14, z), al); // the bars joining the castor forks
  for (const sx of [-1, 1]) { own(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 18).rotateZ(Math.PI / 2).translate(sx * (sx0 - 0.08), fy - 0.06, -D + 0.02), rub); rbx(0.008, 0.075, 0.03, sx * (sx0 - 0.0635), fy - 0.03, -D + 0.02, al, 0.003); rbx(0.07, 0.016, 0.03, sx * (sx0 - 0.033), fy, -D + 0.02, al, 0.004); own(new THREE.CylinderGeometry(0.005, 0.005, 0.02, 10).rotateZ(Math.PI / 2).translate(sx * (sx0 - 0.07), fy - 0.06, -D + 0.02), al); } // the small loading wheels at the head, each on a fork off the frame
  group.userData.bed = { fr: 0.06, ml: D - 0.12, pil: 0.32, top: deckY + mt, mx: 0, mw: 2 * sx0 - 0.06, mt };
}
DETAIL.stretch = [{ k: 'skind', ko: '형태', en: 'Type', opts: [['pole', '봉형 (손잡이·받침발)', 'Pole (grips, stirrup feet)'], ['frame', '프레임 접이형', 'Folding frame']], def: 'pole', apply: true, show: () => S.style !== 'trolley' }];
NEWK.add('stretch'); NEWGEO.stretch = stretchGeo;
NEWK.add('gbed'); NEWK.add('ivpole'); NEWGEO.gbed = gbedGeo; NEWGEO.ivpole = ivpoleGeo;
