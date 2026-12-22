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
  const panel = (x, y, z, w, tilt) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = -tilt; group.add(g); const o = meshIn(g); o(new RoundedBoxGeometry(w, 0.012, 0.06, 2, 0.004), dk); o(new THREE.PlaneGeometry(w * 0.42, 0.034).rotateX(-Math.PI / 2).translate(-w * 0.22, 0.0062, 0), scr); keyRow(o, 3, w * 0.08, 0.016, 0.0072, 0.0, lg); o(new THREE.CircleGeometry(0.006, 20).rotateX(-Math.PI / 2).translate(w * 0.4, 0.0064, 0), glowM(0x58d68d, 0.8)); return g.localToWorld(new V3(w * 0.08, 0.009, 0)); };
  const paperOut = (y, z, w, d, tilt = 0) => own(new THREE.BoxGeometry(w, 0.0015, d).rotateX(tilt).translate(0, y, z), sheetM());
  if (st === 'inkjet') {
    const bh = H * 0.62; kit(group, mats.foam).box(W, bh, D * 0.86, 0, bh / 2, -D * 0.43 - D * 0.07, 0, 0.012);
    own(new RoundedBoxGeometry(W * 0.62, 0.012, 0.004, 2, 0.002).translate(0, bh * 0.4, -D * 0.07 + 0.001), dk); // the output slot
    kit(group, lg).box(W * 0.56, 0.006, D * 0.2, 0, bh * 0.28, -D * 0.07 + D * 0.08, 0, 0.002); paperOut(bh * 0.28 + 0.004, -D * 0.07 + D * 0.05, W * 0.48, D * 0.22); // the pulled-out tray, a page on it
    const fy = bh - 0.01, g = new THREE.Group(); g.position.set(0, fy, -D + 0.02); g.rotation.x = -0.5; group.add(g); const o = meshIn(g); o(new RoundedBoxGeometry(W * 0.62, H * 0.62, 0.006, 2, 0.002).translate(0, H * 0.3, 0), lg); o(new THREE.BoxGeometry(W * 0.52, H * 0.5, 0.0015).translate(0, H * 0.27, 0.004), sheetM()); // the feed tray at the back, paper in it
    group.userData.ctrlPt = panel(W * 0.28, bh + 0.002, -D * 0.2, W * 0.36, 0);
    return;
  }
  if (st === 'laser') {
    kit(group, mats.foam).box(W, H, D, 0, H / 2, cz, 0, 0.014);
    own(new RoundedBoxGeometry(W * 0.62, 0.02, D * 0.5, 2, 0.004).rotateX(0.12).translate(-W * 0.08, H - 0.008, cz + D * 0.05), dk); paperOut(H - 0.006, cz + D * 0.08, W * 0.5, D * 0.34, 0.12); // the output bin sunk in the top, a page in it
    own(new RoundedBoxGeometry(W - 0.02, H * 0.22, 0.006, 2, 0.002).translate(0, H * 0.13, 0.001), mats.trim); own(new RoundedBoxGeometry(W * 0.3, 0.012, 0.01, 2, 0.004).translate(0, H * 0.2, 0.006), dk); // the paper cassette, its grip
    own(new THREE.BoxGeometry(W - 0.03, 0.002, 0.002).translate(0, H * 0.62, 0.0005), dk); // the front door's seam
    group.userData.ctrlPt = panel(W * 0.33, H + 0.003, cz + D * 0.3, W * 0.26, 0.15);
    return;
  }
  if (st === 'mfp') {
    const bh = H * 0.66, sh = H - bh - 0.035; kit(group, mats.foam).box(W, bh, D, 0, bh / 2, cz, 0, 0.014);
    own(new RoundedBoxGeometry(W * 0.12, 0.035, D * 0.9, 2, 0.006).translate(W / 2 - W * 0.06, bh + 0.0175, cz), mats.foam); // the pillar the scanner sits on, the output gap beside it
    paperOut(bh + 0.004, cz + D * 0.06, W * 0.6, D * 0.6); own(new RoundedBoxGeometry(W - 0.02, H * 0.2, 0.006, 2, 0.002).translate(0, H * 0.12, 0.001), mats.trim);
    kit(group, mats.foam).box(W, sh * 0.6, D, 0, bh + 0.035 + sh * 0.3, cz, 0, 0.01); // the scanner bed
    own(new THREE.PlaneGeometry(W * 0.8, D * 0.72).rotateX(-Math.PI / 2).translate(0, bh + 0.035 + sh * 0.6 + 0.0006, cz), new THREE.MeshPhysicalMaterial({ color: 0x9fb4bb, roughness: 0.05, metalness: 0.3 })); // its glass
    const lid = new THREE.Group(); lid.position.set(0, bh + 0.035 + sh * 0.6, -D); group.add(lid); meshIn(lid)(new RoundedBoxGeometry(W, sh * 0.4, D, 2, 0.008).translate(0, sh * 0.2, D / 2), mats.foam);
    group.userData.canopy = { set: (e) => { lid.rotation.x = -e * 1.1; }, dur: 1.2 }; // Play lifts the lid
    group.userData.ctrlPt = panel(-W * 0.08, bh + 0.004, -0.02, W * 0.56, 0.55);
    return;
  }
  // the office copier
  const cab = H * 0.42, eng = H * 0.36, top = cab + eng, cm = mats.foam;
  kit(group, cm).box(W, cab, D, 0, cab / 2, cz, 0, 0.01);
  for (let i = 0; i < 3; i++) { const y = cab * (0.18 + i * 0.3); own(new THREE.BoxGeometry(W - 0.02, 0.003, 0.003).translate(0, y + cab * 0.14, 0.0005), dk); own(new RoundedBoxGeometry(W * 0.3, 0.018, 0.012, 2, 0.005).translate(0, y + cab * 0.07, 0.006), dk); } // the paper drawers, their grips
  kit(group, cm).box(W, eng, D, 0, cab + eng / 2, cz, 0, 0.01);
  own(new THREE.BoxGeometry(W * 0.5, eng * 0.18, 0.003).translate(-W * 0.1, cab + eng * 0.72, 0.0012), dk); // the front door's dark band
  kit(group, lg).box(W * 0.3, 0.008, D * 0.55, -W / 2 - W * 0.13, cab + eng * 0.5, cz, 0, 0.003); paperOut(cab + eng * 0.5 + 0.006, cz, W * 0.26, D * 0.4); // the side output tray, copies on it
  own(new THREE.BoxGeometry(W * 0.03, eng * 0.4, D * 0.4).translate(-W / 2 - W * 0.01, cab + eng * 0.5, cz), lg);
  const sb = H - top, bed = sb * 0.45; kit(group, cm).box(W, bed, D, 0, top + bed / 2, cz, 0, 0.008);
  const adf = new THREE.Group(); adf.position.set(0, top + bed, -D); group.add(adf); const ao = meshIn(adf);
  ao(new RoundedBoxGeometry(W * 0.92, sb - bed, D * 0.92, 2, 0.01).translate(0, (sb - bed) / 2, D / 2), cm); ao(new THREE.BoxGeometry(W * 0.6, 0.002, D * 0.5).translate(-W * 0.08, sb - bed + 0.001, D * 0.45), sheetM()); // the document feeder, originals on it
  group.userData.canopy = { set: (e) => { adf.rotation.x = -e * 1.0; }, dur: 1.4 };
  const arm = new THREE.Group(); arm.position.set(W * 0.3, top + bed * 0.5, 0.02); group.add(arm); meshIn(arm)(new RoundedBoxGeometry(0.06, 0.03, 0.08, 2, 0.008).translate(0, 0, -0.03), dk);
  const tp = new THREE.Group(); tp.position.set(W * 0.3, top + bed * 0.6, 0.08); tp.rotation.x = -0.7; group.add(tp); const to = meshIn(tp); to(new RoundedBoxGeometry(0.26, 0.016, 0.17, 2, 0.006), dk); to(new THREE.PlaneGeometry(0.2, 0.12).rotateX(-Math.PI / 2).translate(0, 0.0082, 0), scr);
  group.userData.ctrlPt = tp.localToWorld(new V3(0, 0.01, 0));
}
DETAIL.printer = [];

/* a teapot: round-bellied (for an English breakfast pot of black tea), or a small side-handled pot for green tea; a lid with a knob, a spout, the handle */
function teapotGeo(group, W, D, H) {
  if (S.style === 'set') { const own = meshIn(group), cz = -D / 2, wood = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.7 }), cm = mats.foam, V2 = THREE.Vector2; // a green tea set (다기): the side-handled pot, the cooling bowl (숙우) and two small cups on a wooden tray
    own(new RoundedBoxGeometry(W, 0.016, D, 3, 0.006).translate(0, 0.008, cz), wood); const pot = new THREE.Group(); pot.position.set(-W * 0.24, 0.016, 0); group.add(pot); S.style = 'side'; teapotGeo(pot, 0.15, 0.15, H - 0.016); S.style = 'set'; pot.position.z = cz + 0.075 - 0.01;
    { const bw = 0.095, bh2 = 0.06, b = new THREE.LatheGeometry([new V2(0.001, 0), new V2(bw * 0.32, 0), new V2(bw * 0.36, 0.004), new V2(bw * 0.5, bh2 * 0.7), new V2(bw * 0.52, bh2), new V2(bw * 0.49, bh2)], 40); b.translate(W * 0.1, 0.016, cz); own(b, Object.assign(cm.clone(), { side: THREE.DoubleSide })); own(new THREE.ConeGeometry(0.008, 0.016, 12).rotateZ(-Math.PI / 2).translate(W * 0.1 + bw * 0.52 + 0.004, 0.016 + bh2 - 0.004, cz), cm); } // the cooling bowl with its lip
    for (const [x, z] of [[W * 0.33, cz - D * 0.18], [W * 0.33, cz + D * 0.2]]) { own(new THREE.LatheGeometry([new V2(0.001, 0), new V2(0.017, 0), new V2(0.019, 0.004), new V2(0.03, 0.04), new V2(0.029, 0.04)], 32).translate(x, 0.016, z), Object.assign(cm.clone(), { side: THREE.DoubleSide })); own(new THREE.CircleGeometry(0.026, 28).rotateX(-Math.PI / 2).translate(x, 0.016 + 0.03, z), new THREE.MeshStandardMaterial({ color: 0xb9b24a, roughness: 0.2 })); } // the cups, the green tea in them
    return; }
  if (S.style === 'inf') { // a glass teapot with a steel mesh infuser down its middle, the tea steeping amber
    const own = meshIn(group), cz = -D / 2, V2 = THREE.Vector2, R = Math.min(D / 2, W * 0.3), bh = H * 0.78, gm = glassM(); const pts = []; for (let i = 0; i <= 18; i++) { const a = -Math.PI / 2 + (i / 18) * Math.PI * 0.84; pts.push(new V2(Math.max(0.001, R * Math.cos(a)), bh * 0.5 + bh * 0.5 * Math.sin(a))); } pts[0] = new V2(R * 0.6, 0);
    own(new THREE.LatheGeometry(pts, 48).translate(0, 0, cz), gm); const lr = pts[pts.length - 1].x;
    own(new THREE.LatheGeometry(pts.filter((p) => p.y < bh * 0.62).map((p) => new V2(Math.max(0.001, p.x - 0.003), p.y + 0.002)), 40).translate(0, 0, cz), new THREE.MeshStandardMaterial({ color: 0xa8521c, roughness: 0.1, transparent: true, opacity: 0.6, depthWrite: false })); own(new THREE.CircleGeometry(R * 0.92, 40).rotateX(-Math.PI / 2).translate(0, bh * 0.62, cz), new THREE.MeshStandardMaterial({ color: 0xa8521c, roughness: 0.1, transparent: true, opacity: 0.7 })); // the tea
    const mr = lr * 0.62, mesh = new THREE.MeshStandardMaterial({ color: 0xb8bdc2, metalness: 0.7, roughness: 0.4, transparent: true, opacity: 0.55, side: THREE.DoubleSide }); own(new THREE.CylinderGeometry(mr, mr * 0.9, bh * 0.7, 32, 1, true).translate(0, bh - bh * 0.35, cz), mesh); own(new THREE.CircleGeometry(mr * 0.9, 32).rotateX(-Math.PI / 2).translate(0, bh * 0.3, cz), mesh); // the mesh infuser
    own(new THREE.TorusGeometry(lr * 1.0, 0.003, 8, 40).rotateX(Math.PI / 2).translate(0, bh, cz), new THREE.MeshStandardMaterial({ color: 0xc4c9ce, metalness: 0.8, roughness: 0.3 })); // its rim on the pot's mouth
    for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, r = Math.random() * mr * 0.8; own(new THREE.BoxGeometry(0.006, 0.002, 0.003).rotateY(a).translate(Math.cos(a) * r, bh * 0.31 + Math.random() * 0.02, cz + Math.sin(a) * r), new THREE.MeshStandardMaterial({ color: 0x3a2a12, roughness: 0.9 })); } // the leaves in it
    own(new THREE.LatheGeometry([new V2(lr * 1.04, bh), new V2(lr * 0.8, bh + (H - bh) * 0.4), new V2(0.001, bh + (H - bh) * 0.5)], 40).translate(0, 0, cz), mats.foam); own(new THREE.SphereGeometry(0.011, 16, 10).translate(0, H - 0.011, cz), mats.foam); // the lid and knob in the product colour
    const sp = new THREE.CatmullRomCurve3([new V3(R * 0.8, bh * 0.3, cz), new V3(R * 1.1, bh * 0.45, cz), new V3(W / 2 - 0.01, bh * 0.78, cz), new V3(W / 2, bh * 0.86, cz)]); own(new THREE.TubeGeometry(sp, 24, 0.008, 12), gm); // the glass spout
    const hc = new THREE.CatmullRomCurve3([new V3(-R * 0.82, bh * 0.78, cz), new V3(-W / 2 + 0.012, bh * 0.82, cz), new V3(-W / 2, bh * 0.55, cz), new V3(-W / 2 + 0.018, bh * 0.25, cz), new V3(-R * 0.88, bh * 0.22, cz)]); own(new THREE.TubeGeometry(hc, 32, 0.008, 12), gm); return; } // the glass handle
  const own = meshIn(group), side = S.style === 'side', V2 = THREE.Vector2, cz = -D / 2, gl = mats.foam;
  const R = Math.min(D / 2, side ? W * 0.32 : W * 0.3), bh = H * (side ? 0.78 : 0.8);
  const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, a = -Math.PI / 2 + t * Math.PI * 0.86; pts.push(new V2(Math.max(0.001, R * Math.cos(a) * (side ? 1 : 1.0)), bh * 0.5 + (bh * 0.5) * Math.sin(a))); }
  pts[0] = new V2(R * 0.55, 0); pts.splice(1, 0, new V2(R * 0.6, 0.004)); // the foot ring
  const lr = pts[pts.length - 1].x; own(new THREE.LatheGeometry(pts, 48).translate(0, 0, cz), gl); // the belly up to the lid's seat
  own(new THREE.LatheGeometry([new V2(lr * 1.02, bh - 0.004), new V2(lr * 1.04, bh), new V2(lr * 0.8, bh + (H - bh) * 0.35), new V2(lr * 0.25, bh + (H - bh) * 0.5), new V2(0.001, bh + (H - bh) * 0.5)], 40).translate(0, 0, cz), gl); // the lid
  own(new THREE.SphereGeometry(Math.min(0.012, (H - bh) * 0.35), 20, 12).scale(1, 0.9, 1).translate(0, H - Math.min(0.012, (H - bh) * 0.35), cz), gl); own(new THREE.CylinderGeometry(0.004, 0.006, (H - bh) * 0.25, 12).translate(0, bh + (H - bh) * 0.55, cz), gl); // the knob
  const sx = side ? 1 : -1; /* the round pot: spout to the left, handle to the right, as a right hand pours */
  const sp = new THREE.CatmullRomCurve3([new V3(sx * R * 0.8, bh * 0.35, cz), new V3(sx * R * 1.1, bh * 0.45, cz), new V3(sx * (W / 2 - 0.012), bh * 0.75, cz), new V3(sx * W / 2, bh * 0.85, cz)]);
  own(new THREE.TubeGeometry(sp, 24, side ? 0.007 : 0.009, 14).scale(1, 1, 1), gl); own(new THREE.CylinderGeometry(side ? 0.009 : 0.012, side ? 0.0085 : 0.011, 0.004, 16).rotateZ(-0.6 * sx).translate(sx * (W / 2 - 0.001), bh * 0.86, cz), gl); // the spout tapering up, its lip
  if (side) { // a straight hollow handle out to the side, at right angles to the spout
    own(new THREE.CylinderGeometry(0.011, 0.014, D / 2 - R * 0.6, 20).rotateX(Math.PI / 2).translate(0, bh * 0.5, cz + R * 0.3 + (D / 2 - R * 0.6) / 2 + R * 0.2), gl);
    group.userData.handle = new V3(0, bh * 0.5, cz + D / 2 - 0.02);
  } else {
    const hc = new THREE.CatmullRomCurve3([new V3(R * 0.82, bh * 0.78, cz), new V3(W / 2 - 0.012, bh * 0.82, cz), new V3(W / 2, bh * 0.55, cz), new V3(W / 2 - 0.018, bh * 0.25, cz), new V3(R * 0.88, bh * 0.22, cz)]);
    own(new THREE.TubeGeometry(hc, 32, 0.0075, 12).scale(1, 1, 1.4), gl); // the loop handle, flat-sided
    group.userData.handle = new V3(W / 2 - 0.002, bh * 0.52, cz); group.userData.handleAxis = 'y'; group.userData.handleR = 0.0085; group.userData.handleGap = Math.max(0.02, W / 2 - 0.0075 - R); // its upright back, in the fist
  }
}
DETAIL.teapot = [];

/* a drip coffee maker, a compact one: the base and column in the product colour, the smoked water tank on the column with its level marks (1, 2, max),
   the dark hood over the swing-out filter cone, the glass carafe on the warming plate with its dark collar, lid and handle, the rocker switch with its lamp */
function dripmakerGeo(group, W, D, H) {
  const own = meshIn(group), dk = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 0.35 }), cz = -D / 2, bm = mats.foam, bh = 0.04, tk = D * 0.38, V2 = THREE.Vector2;
  const zc = -(D - tk) / 2, cr = Math.min(W * 0.33, (D - tk) * 0.42), ch = H * 0.46, cy = bh + 0.004;
  own(new RoundedBoxGeometry(W, bh, D, 4, 0.012).translate(0, bh / 2, cz), bm); // the base
  const colH = H * 0.42; own(new RoundedBoxGeometry(W, colH, tk, 4, 0.014).translate(0, bh + colH / 2 - 0.01, -D + tk / 2), bm); // the column
  const ty0 = bh + colH - 0.015, th = H - 0.035 - ty0; // the smoked tank above it
  own(new RoundedBoxGeometry(W * 0.94, th, tk * 0.92, 4, 0.012).translate(0, ty0 + th / 2, -D + tk / 2), new THREE.MeshPhysicalMaterial({ color: 0x5a3a2a, roughness: 0.15, transparent: true, opacity: 0.55, depthWrite: false }));
  own(new THREE.BoxGeometry(W * 0.86, th * 0.42, tk * 0.84).translate(0, ty0 + th * 0.23, -D + tk / 2), new THREE.MeshStandardMaterial({ color: 0x6b4a36, roughness: 0.2, transparent: true, opacity: 0.45, depthWrite: false })); // the water in it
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
  const own = meshIn(group), al = new THREE.MeshStandardMaterial({ color: 0xd3d6d9, roughness: 0.38, metalness: 0.45 }), dk = darkM(), V2 = THREE.Vector2, cz = -D / 2;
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
  const own = meshIn(group), cz = -D / 2;
  const tx = labelTex('dripbag', 256, 320, (x, w, h) => { x.fillStyle = '#f3ede2'; x.fillRect(0, 0, w, h); x.fillStyle = '#6b4226'; x.fillRect(0, h * 0.62, w, h * 0.38); x.fillStyle = '#2a1a10'; x.font = '700 34px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('DRIP BAG', w / 2, h * 0.22); x.font = '500 22px system-ui, sans-serif'; x.fillText('COFFEE', w / 2, h * 0.32); x.fillStyle = '#f3ede2'; x.font = '600 26px system-ui, sans-serif'; x.fillText('10 bags · 10 g', w / 2, h * 0.8); x.strokeStyle = '#6b4226'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h * 0.47, 26, 0, Math.PI * 2); x.stroke(); });
  /* a stand-up pouch: kraft paper, full and round at the gusseted bottom, pressed flat to the heat-sealed top with its zip and tear notches; the printed label on its front */
  const kraft = new THREE.MeshStandardMaterial({ color: dv('print') === 'none' ? mats.foam.color : 0xb68b5b, roughness: 0.92, side: THREE.DoubleSide }), seal = H * 0.14, nu = 48, nv = 40;
  const dep = (t) => (D / 2) * Math.pow(Math.max(0, 1 - t), 0.55) * (t < 0.06 ? 0.75 + 0.25 * (t / 0.06) : 1), wid = (t) => (W / 2) * (t < 0.06 ? 0.92 + 0.08 * (t / 0.06) : 1); // depth of the bulge from the gusset (t = 0) to the seal (t = 1)
  const bodyH = H - seal, pos = [], idx = [], uv = [];
  for (let j = 0; j <= nv; j++) { const t = j / nv, y = t * bodyH, rx = wid(t), rz = Math.max(0.0012, dep(t)); for (let i = 0; i <= nu; i++) { const a = (i / nu) * Math.PI * 2, cx = Math.cos(a), sz = Math.sin(a), sq = Math.sign(cx) * Math.pow(Math.abs(cx), 0.35); pos.push(sq * rx, y, sz * rz + cz); uv.push(i / nu, t); } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); own(g, kraft); // the pouch
  own(new THREE.CircleGeometry(1, 40).scale(W / 2 * 0.92, D / 2 * 0.75, 1).rotateX(Math.PI / 2).translate(0, 0.0005, cz), kraft); // the gusset underneath
  own(new THREE.BoxGeometry(W, seal, 0.0024).translate(0, bodyH + seal / 2, cz), kraft); // the flat sealed top
  const dk = new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.9 });
  for (const z of [1, -1]) { own(new THREE.BoxGeometry(W * 0.98, 0.003, 0.0006).translate(0, bodyH + seal * 0.35, cz + z * 0.0015), dk); for (let k = 0; k < 18; k++) own(new THREE.BoxGeometry(W / 40, seal * 0.32, 0.0005).translate(-W / 2 + (k + 0.5) * (W / 18), bodyH + seal * 0.78, cz + z * 0.0015), dk); } // the zip line and the crimped seal ridges
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.004, 0.0025, 0.003).translate(sx * (W / 2 - 0.001), bodyH + seal * 0.55, cz), new THREE.MeshBasicMaterial({ color: 0xffffff })); // the tear notches
  if (dv('print') !== 'none') { const lw = W * 0.72, lh = bodyH * 0.5, y0 = bodyH * 0.28, lp = [], li = [], lu = [], nx = 16, ny = 12; // the label, laid on the front of the bulge
    for (let j = 0; j <= ny; j++) { const y = y0 + (j / ny) * lh, t = y / bodyH, rx = wid(t), rz = dep(t); for (let i = 0; i <= nx; i++) { const x = -lw / 2 + (i / nx) * lw, cx = clamp(Math.abs(x) / rx, 0, 1), a = Math.acos(Math.pow(cx, 1 / 0.35)); lp.push(x, y, cz + Math.sin(a) * rz + 0.0007); lu.push(i / nx, j / ny); } }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; li.push(a, a + 1, b, a + 1, b + 1, b); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('uv', new THREE.Float32BufferAttribute(lu, 2)); lg.setIndex(li); lg.computeVertexNormals(); own(lg, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 })); }
}
DETAIL.dripbag = [{ k: 'print', ko: '인쇄', en: 'Print', opts: [['print', '있음', 'On'], ['none', '없음', 'Off']], def: 'print' }];

/* a portable radio: a body with a round speaker grille, a tuning window, two knobs on top, a carry handle, a telescopic aerial */
function radioGeo(group, W, D, H) {
  const own = meshIn(group), dk = darkM(), cz = -D / 2, bh = H * 0.82;
  kit(group, mats.foam).box(W, bh, D, 0, bh / 2, cz, 0, 0.012);
  const gr = Math.min(bh * 0.36, W * 0.22); own(new THREE.CylinderGeometry(gr, gr, 0.004, 48).rotateX(Math.PI / 2).translate(-W * 0.2, bh * 0.48, 0.001), new THREE.MeshStandardMaterial({ color: 0x8a8d90, roughness: 0.4, metalness: 0.6 }));
  for (let i = -4; i <= 4; i++) own(new THREE.BoxGeometry(gr * 1.7 * Math.sqrt(1 - (i / 5) ** 2), 0.0015, 0.001).translate(-W * 0.2, bh * 0.48 + i * gr * 0.2, 0.0035), dk); // the grille's slots
  own(new RoundedBoxGeometry(W * 0.36, bh * 0.22, 0.004, 2, 0.002).translate(W * 0.22, bh * 0.62, 0.001), new THREE.MeshStandardMaterial({ color: 0xf2e7c8, roughness: 0.4, emissive: 0x403010, emissiveIntensity: 0.3 })); // the tuning window
  own(new THREE.BoxGeometry(0.0012, bh * 0.18, 0.001).translate(W * 0.18, bh * 0.62, 0.0035), new THREE.MeshStandardMaterial({ color: 0xd0342c }));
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
  group.userData.ctrlPt = new V3(0, H * 0.07 - 0.06, cz + cr * 0.8);
}
DETAIL.cupdisp = [];

/* an umbrella stand: a round or square bin, umbrellas leaning in it, a drip tray inside */
function ustandGeo(group, W, D, H) {
  const own = meshIn(group), sq = S.style === 'square', cz = -D / 2, R = Math.min(W, D) / 2, V2 = THREE.Vector2, dk = darkM();
  if (sq) { for (const s of [-1, 1]) { own(new RoundedBoxGeometry(W, H, 0.006, 2, 0.002).translate(0, H / 2, cz + s * (D / 2 - 0.003)), mats.foam); own(new RoundedBoxGeometry(0.006, H, D - 0.012, 2, 0.002).translate(s * (W / 2 - 0.003), H / 2, cz), mats.foam); } own(new THREE.BoxGeometry(W - 0.012, 0.01, D - 0.012).translate(0, 0.005, cz), mats.foam); }
  else { own(new THREE.LatheGeometry([new V2(0, 0), new V2(R - 0.006, 0), new V2(R, 0.006), new V2(R, H), new V2(R - 0.004, H), new V2(R - 0.004, 0.01), new V2(0, 0.01)], 48).translate(0, 0, cz), mats.foam); }
  const ucol = [0x1f2a44, 0x8a1c1c, 0x2f6b3a, 0x262626, 0x6a4b8a];
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3, r = R * 0.33, L = H * 2.1, tilt = Math.min(0.07, Math.asin(Math.max(0, R - 0.008 - 0.024 - r) / H)), g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0.012, cz + Math.sin(a) * r); g.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt); group.add(g); const gi = new THREE.Group(); gi.rotation.y = -a; g.add(gi); const o = meshIn(gi); // each leans a little outward, kept inside the wall at the rim
    o(new THREE.CylinderGeometry(0.026, 0.007, L * 0.72, 14).translate(0, L * 0.38, 0), new THREE.MeshStandardMaterial({ color: ucol[i], roughness: 0.7 })); o(new THREE.CylinderGeometry(0.004, 0.004, L * 0.2, 8).translate(0, L * 0.82, 0), dk); // the furled canopy, the shaft
    o(new THREE.TorusGeometry(0.03, 0.008, 8, 20, Math.PI * 1.25).rotateZ(-Math.PI * 0.25).translate(0.03, L * 0.92, 0), dk); } // the crook handle, turned outward
}
DETAIL.ustand = [MAT_ROW];

NEWK.add('printer'); NEWK.add('teapot'); NEWK.add('dripmaker'); NEWK.add('moka'); NEWK.add('dripbag'); NEWK.add('radio'); NEWK.add('cupdisp'); NEWK.add('ustand');
Object.assign(NEWGEO, { printer: printerGeo, teapot: teapotGeo, dripmaker: dripmakerGeo, moka: mokaGeo, dripbag: dripbagGeo, radio: radioGeo, cupdisp: cupdispGeo, ustand: ustandGeo });

/* a streetlight: a footing, a tapered pole, an arm reaching out over the road, a flat LED head lit underneath */
function streetlightGeo(group, W, D, H) {
  const own = meshIn(group), pm = mats.foam, pz = -D + 0.15, top = H - 0.08, V2 = THREE.Vector2;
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
  own(new THREE.BoxGeometry(W, H, D * 0.85).translate(0, H / 2, -D * 0.575), al); // the channel
  own(new THREE.BoxGeometry(W - 0.004, H * 0.7, 0.002).translate(0, H / 2, -0.002), glowM(col, 1.6)); // the lit diffuser
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.004, H + 0.002, D).translate(s * (W / 2 + 0.002), H / 2, -D / 2), new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.6 })); // the end caps
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-W / 2 - 0.004, H / 2, -D / 2), new V3(-W / 2 - 0.05, H / 2 - 0.02, -D * 0.6), new V3(-W / 2 - 0.08, -0.15, -D * 0.6)]), 16, 0.002, 6), darkM()); // the feed
}
DETAIL.ledstrip = [{ k: 'glow', ko: '빛 색', en: 'Light colour', opts: [['warm', '전구색', 'Warm'], ['white', '주광색', 'Daylight'], ['rgb', 'RGB', 'RGB']], def: 'warm' }];

/* a stage light: a tripod stand with a T-bar, two par cans on yokes tilted forward, their beams shown faintly */
function stagelightGeo(group, W, D, H) {
  const own = meshIn(group), dk = darkM(), cz = -D / 2, ty = H - 0.16, col = { warm: 0xffc070, blue: 0x5aa0ff, red: 0xff4a4a }[dv('glow')] || 0xffc070;
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 2, f = new V3(Math.cos(a) * W * 0.32, 0, cz + Math.sin(a) * D * 0.42); own(new THREE.TubeGeometry(new THREE.LineCurve3(f, new V3(0, 0.55, cz)), 1, 0.012, 8), dk); } // the legs
  own(new THREE.CylinderGeometry(0.022, 0.022, ty - 0.45, 12).translate(0, 0.45 + (ty - 0.45) / 2, cz), dk); own(new THREE.CylinderGeometry(0.018, 0.018, W, 12).rotateZ(Math.PI / 2).translate(0, ty, cz), dk); // the mast, the T-bar
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * W * 0.32, ty + 0.03, cz); g.rotation.x = 0.45; group.add(g); const o = meshIn(g);
    o(new THREE.TorusGeometry(0.11, 0.008, 6, 20, Math.PI).translate(0, 0.0, 0), dk); // the yoke
    o(new THREE.CylinderGeometry(0.1, 0.085, 0.26, 28).rotateX(Math.PI / 2).translate(0, 0.0, 0.0), mats.foam); o(new THREE.CircleGeometry(0.088, 28).translate(0, 0, 0.131), glowM(col, 2)); // the can, its lens
    o(new THREE.ConeGeometry(0.5, 1.8, 28, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 1.03), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); } // the beam
}
DETAIL.stagelight = [{ k: 'glow', ko: '빛 색', en: 'Light colour', opts: [['warm', '웜', 'Warm'], ['blue', '블루', 'Blue'], ['red', '레드', 'Red']], def: 'warm' }];

/* a traffic light: a pole, a three-lamp head with visors up top (red lit), a pedestrian push button on the pole */
function trafficGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, pm = mats.foam, dk = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.6 }), hh = 0.95, hw = 0.32, hy = H - hh;
  own(new THREE.CylinderGeometry(0.06, 0.075, H - 0.1, 20).translate(0, (H - 0.1) / 2, cz), pm); own(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 20).translate(0, 0.04, cz), pm);
  own(new RoundedBoxGeometry(hw, hh, 0.2, 3, 0.03).translate(0, hy + hh / 2, cz + 0.08), dk); // the head
  [0xff3b30, 0xffcc00, 0x34c759].forEach((c, i) => { const y = hy + hh * (0.8 - i * 0.3); own(new THREE.CircleGeometry(0.1, 28).translate(0, y, cz + 0.181), i === (dv('lamp') === 'green' ? 2 : 0) ? glowM(c, 2) : new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(0.25), roughness: 0.3 }));
    own(new THREE.CylinderGeometry(0.115, 0.115, 0.16, 24, 1, true, -Math.PI / 2 - 1.2, 2.4).rotateX(Math.PI / 2).translate(0, y, cz + 0.26), new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.6, side: THREE.DoubleSide })); }); // the lamps, their visors
  const by = 1.1; own(new RoundedBoxGeometry(0.12, 0.2, 0.08, 2, 0.012).translate(0, by, cz + 0.1), new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.5 })); own(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 24).rotateX(Math.PI / 2).translate(0, by - 0.03, cz + 0.146), dk); // the push-button box
  group.userData.ctrlPt = new V3(0, by - 0.03, cz + 0.153);
}
DETAIL.traffic = [{ k: 'lamp', ko: '신호', en: 'Signal', opts: [['red', '빨간불', 'Red'], ['green', '초록불', 'Green']], def: 'red' }];

const signTex = (key, w, h, txt, sub, bg, fg) => labelTex(key, w, h, (x, cw, ch) => { x.fillStyle = bg; x.fillRect(0, 0, cw, ch); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = Math.round(ch * (sub ? 0.42 : 0.55)); x.font = `800 ${fs}px system-ui, sans-serif`; const tw = x.measureText(txt).width; if (tw > cw * 0.86) { fs = Math.floor(fs * cw * 0.86 / tw); x.font = `800 ${fs}px system-ui, sans-serif`; } x.fillText(txt, cw / 2, ch * (sub ? 0.4 : 0.52)); if (sub) { let ss = Math.round(Math.min(ch * 0.16, fs * 0.42)); x.font = `500 ${ss}px system-ui, sans-serif`; const sw = x.measureText(sub).width; if (sw > cw * 0.86) { ss = Math.floor(ss * cw * 0.86 / sw); x.font = `500 ${ss}px system-ui, sans-serif`; } x.fillText(sub, cw / 2, ch * (ch > cw * 1.5 ? 0.47 : 0.76)); } }); // the line under it never wider than the sign, nor bigger than the title
/* a shop sign: a lightbox fascia on the wall, or a round blade sign standing out from it on a bracket */
function signbGeo(group, W, D, H) {
  const own = meshIn(group);
  if (S.style === 'blade') { const R = Math.min(H, D) / 2 - 0.02, t = 0.06; own(new THREE.CylinderGeometry(0.012, 0.012, D, 10).rotateX(Math.PI / 2).translate(0, H - 0.015, -D / 2), darkM()); own(new RoundedBoxGeometry(0.06, 0.1, 0.02, 2, 0.005).translate(0, H - 0.04, -D + 0.01), darkM()); // the bracket off the wall
    own(new THREE.CylinderGeometry(R, R, t, 48).rotateZ(Math.PI / 2).translate(0, H / 2 - 0.02, -D / 2), mats.foam); const um = typeof userImgMat === 'function' && userImgMat('sign', 1, 1), face = um ? Object.assign(um.clone(), { emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.25, emissiveMap: um.map }) : new THREE.MeshStandardMaterial({ map: signTex('signP', 256, 256, 'CAFE', 'OPEN', '#fbf7ee', '#1d1d1f'), emissive: 0xffffff, emissiveIntensity: 0.25, emissiveMap: signTex('signP', 256, 256, 'CAFE', 'OPEN', '#fbf7ee', '#1d1d1f') });
    for (const s of [-1, 1]) own(new THREE.CircleGeometry(R * 0.86, 48).rotateY(s * Math.PI / 2).translate(s * (t / 2 + 0.001), H / 2 - 0.02, -D / 2), face);
    return; }
  kit(group, mats.foam).box(W, H, D, 0, H / 2, -D / 2, 0, 0.01); const tx = signTex('signB', 1024, 256, 'SHOP NAME', '', '#ffffff', '#1d1d1f');
  { const um = typeof userImgMat === 'function' && userImgMat('sign', W - 0.06, H - 0.06); own(fitUV(new THREE.PlaneGeometry(W - 0.06, H - 0.06)).translate(0, H / 2, 0.001), um ? Object.assign(um.clone(), { emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.35, emissiveMap: um.map }) : new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveIntensity: 0.35, emissiveMap: tx })); } // the lit face: your own artwork, if you gave one
}
DETAIL.signb = [];

/* a banner: printed cloth stretched flat on the wall, eyelets at its corners and along the top tied with cord to hooks */
function wbannerGeo(group, W, D, H) {
  const N = +(dv('bcount') || 1), col = dv('barr') === 'col', gap = 0.2, rope = new THREE.MeshStandardMaterial({ color: 0xf0ede4, roughness: 0.9 }), ring = new THREE.MeshStandardMaterial({ color: 0xbfc3c7, metalness: 0.7, roughness: 0.3 }), hookM = steelM();
  for (let b = 0; b < N; b++) { const g = new THREE.Group(); g.position.set(col ? 0 : (b - (N - 1) / 2) * (W + gap), col ? (N - 1 - b) * (H + gap) - ((N - 1) * (H + gap)) / 2 : 0, 0); if (col) g.position.y = Math.max(g.position.y, -9) ; group.add(g); const own = meshIn(g);
    const tx = signTex('banner' + Math.round(W * 10) + Math.round(H * 10), Math.round(1024 * Math.min(1, W / H)), Math.round(1024 * Math.min(1, H / W)), '현수막 BANNER', 'your message here', '#ffffff', '#c2410c');
    own(fitUV(new THREE.PlaneGeometry(W, H, 1, 1)).translate(0, H / 2, -D / 2), (typeof userImgMat === 'function' && userImgMat('sign', W, H)) || new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85, side: THREE.DoubleSide })); // your own print, if you gave one
    own(new THREE.BoxGeometry(W, 0.004, 0.003).translate(0, H - 0.002, -D / 2), mats.foam); own(new THREE.BoxGeometry(W, 0.004, 0.003).translate(0, 0.002, -D / 2), mats.foam); // the hemmed edges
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
  own(new THREE.BoxGeometry(rw, H + 0.004, D + 0.01).translate(0, H / 2 + 0.001, cz), rb); own(new THREE.BoxGeometry(W + 0.01, H + 0.004, rw).translate(0, H / 2 + 0.001, cz), rb); // the ribbon both ways
  const bs = Math.min(W, D) * 0.22; for (const s of [-1, 1]) own(new THREE.TorusGeometry(bs * 0.5, rw * 0.22, 8, 24).scale(1, 0.55, 0.35).rotateZ(s * 0.35).translate(s * bs * 0.45, H + bs * 0.22, cz), rb); // the loops of the bow
  own(new THREE.SphereGeometry(rw * 0.45, 14, 10).scale(1, 0.7, 1).translate(0, H + rw * 0.25, cz), rb); for (const s of [-1, 1]) own(new THREE.BoxGeometry(rw * 0.7, 0.002, bs * 0.9).rotateY(s * 0.5).translate(s * bs * 0.2, H + 0.004, cz + bs * 0.4), rb); // the knot, two tails
}
DETAIL.giftbox = [{ k: 'rib', ko: '리본', en: 'Ribbon', opts: [['red', '빨강', 'Red'], ['gold', '골드', 'Gold'], ['white', '흰색', 'White']], def: 'red' }, MAT_ROW];

/* a retail product box: a sealed, printed carton, a product picture on its front, the name, a barcode on the side */
function rboxGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2;
  const fr = labelTex('rbox', 384, 512, (x, w, h) => { x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#e65a2a'; x.fillRect(0, h * 0.82, w, h * 0.18); x.strokeStyle = '#e65a2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.3, h * 0.17); x.lineTo(w * 0.7, h * 0.17); x.stroke(); x.fillStyle = '#1d1d1f'; x.font = '800 40px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('PRODUCT', w / 2, h * 0.12); x.fillStyle = '#fff'; x.font = '600 26px system-ui, sans-serif'; x.fillText('Model 01', w / 2, h * 0.92); });
  const sd = labelTex('rboxS', 128, 512, (x, w, h) => { x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#e65a2a'; x.fillRect(0, h * 0.82, w, h * 0.18); x.fillStyle = '#111'; for (let i = 0; i < 26; i++) x.fillRect(20 + i * 3.4, h * 0.6, (i % 3) + 1, 60); });
  const F = new THREE.MeshStandardMaterial({ map: fr, roughness: 0.55 }), Sd = new THREE.MeshStandardMaterial({ map: sd, roughness: 0.55 }), P = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.55 });
  own(new THREE.BoxGeometry(W, H, D).translate(0, H / 2, cz), [Sd, Sd, P, P, F, P]);
  own(new THREE.BoxGeometry(0.04, 0.0006, D * 0.3).translate(0, H + 0.0003, cz + D * 0.35), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 0.1 })); // the seal sticker
  frontDecal(group, 'cosm', W - 0.0004, H - 0.0004, H / 2, 0); // your image: the whole front, edge to edge
  const bk = userImgMat('cosm', W, H); if (bk) { const d = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.0004, H - 0.0004).rotateY(Math.PI).translate(0, H / 2, -D - 0.0004), bk); d.userData.own = true; d.userData.decal = true; group.add(d); } // and the back
}
DETAIL.rbox = [];

/* a sim-racing wheel on the desk: a clamp base with the motor, a quick-release hub, a round rim with grips and a centre with buttons */
function swheelGeo(group, W, D, H) {
  const own = meshIn(group), dk = darkM(), R = Math.min(W, H * 1.2) / 2 - 0.01, bz = -D + 0.11, cy = H - R - 0.005;
  kit(group, new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 })).box(0.16, 0.13, 0.2, 0, 0.065, bz, 0, 0.012); // the motor base
  own(new THREE.BoxGeometry(0.12, 0.03, 0.06).translate(0, -0.015, bz - 0.05), dk); // the desk clamp under the edge
  own(new THREE.CylinderGeometry(0.03, 0.035, 0.1, 20).rotateX(Math.PI / 2).rotateX(-0.25).translate(0, cy - 0.01, bz + 0.13), dk); // the shaft and hub
  const g = new THREE.Group(); g.position.set(0, cy, bz + 0.19); g.rotation.x = -0.25; group.add(g); const o = meshIn(g);
  o(new THREE.TorusGeometry(R, 0.016, 14, 64), mats.foam); for (const a of [0.3, Math.PI - 0.3]) o(new THREE.TorusGeometry(R, 0.019, 14, 18, 0.7).rotateZ(a - 0.35), new THREE.MeshStandardMaterial({ color: 0x1e1f21, roughness: 0.95 })); // the rim, its grips at nine and three
  for (const a of [0, Math.PI, -Math.PI / 2]) o(new RoundedBoxGeometry(R * 0.9, 0.03, 0.012, 2, 0.006).translate(R * 0.45, 0, 0).rotateZ(a), dk); // three spokes
  o(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 32).rotateX(Math.PI / 2), dk); for (const x of [-0.035, 0.035]) o(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 14).rotateX(Math.PI / 2).translate(x, 0.02, 0.018), new THREE.MeshStandardMaterial({ color: x < 0 ? 0xe0402e : 0x3ddc84 }));
  group.userData.ctrlPt = g.localToWorld(new V3(0, 0, 0.02));
  group.userData.swGrip = { c: new V3(0, cy, bz + 0.19), R, tan: new V3(0, Math.cos(-0.25), Math.sin(-0.25)) }; // the rim's grips at nine and three, and the rim's run there (the wheel tilted back)
}
DETAIL.swheel = [];

/* a drawing tablet: a flat pad (small or medium) with an active area and side keys, or a pen display on a tilting stand; its pen beside it */
function pentabGeo(group, W, D, H) {
  const own = meshIn(group), dk = new THREE.MeshStandardMaterial({ color: 0x1f2023, roughness: 0.6 }), cz = -D / 2, disp = S.style === 'display';
  const pen = (x, y, z, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, Math.PI / 2); group.add(g); const o = meshIn(g); o(new THREE.CylinderGeometry(0.0055, 0.006, 0.15, 16), dk); o(new THREE.ConeGeometry(0.0055, 0.016, 16).translate(0, -0.083, 0), dk); o(new RoundedBoxGeometry(0.004, 0.018, 0.003, 2, 0.001).translate(0, -0.02, 0.0062), mats.foam); };
  if (!disp) {
    kit(group, dk).box(W, H, D, 0, H / 2, cz, 0, 0.006); const aw = W * 0.72, ad = D * 0.8;
    own(new THREE.PlaneGeometry(aw, ad).rotateX(-Math.PI / 2).translate(W * 0.1, H + 0.0004, cz), new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.75 })); // the active area, a little smoother
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) own(new THREE.BoxGeometry(0.008, 0.0005, 0.0012).translate(W * 0.1 + sx * aw / 2, H + 0.0006, cz + sy * ad / 2), mats.foam); // its corner marks
    for (let i = 0; i < 4; i++) own(new RoundedBoxGeometry(0.018, 0.002, 0.014, 2, 0.003).translate(-W / 2 + 0.022, H + 0.001, cz - D * 0.3 + i * 0.022), new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.5 })); // the express keys
    if (S.mode !== 'use') pen(W * 0.15, H + 0.007, cz + D * 0.32, 0.2); group.userData.ctrlPt = new V3(-W * 0.05, H + 0.001, cz + D * 0.2); // the near part of the drawing area: the forearm can rest on the desk
    return;
  }
  const sw = W, sd = D * 0.92, t = 0.02, ang = 0.35, g = new THREE.Group(); g.position.set(0, 0.014, -0.03); g.rotation.x = -(Math.PI / 2 - ang); group.add(g); const o = meshIn(g); // the screen hinged at its front edge, leaning back on its stand
  o(new RoundedBoxGeometry(sw, sd, t, 3, 0.008).translate(0, sd / 2, -t / 2), dk); o(new THREE.PlaneGeometry(sw - 0.05, sd - 0.05).translate(0, sd / 2, 0.0006), new THREE.MeshStandardMaterial({ color: 0xe9edf1, emissive: 0xb8c4d0, emissiveIntensity: 0.45, roughness: 0.4 })); // the drawing surface lit
  { const zs = -0.03 - sd * 0.7 * Math.cos(ang), hs = 0.014 + sd * 0.7 * Math.sin(ang) - t / Math.cos(ang) + 0.004; own(new RoundedBoxGeometry(sw * 0.7, hs, 0.05, 2, 0.008).translate(0, hs / 2, zs), mats.foam); own(new RoundedBoxGeometry(sw * 0.9, 0.014, 0.025, 2, 0.005).translate(0, 0.007, -0.03), dk); } // the stand under its back, the feet at the front lip
  if (S.mode !== 'use') pen(sw * 0.35, 0.007, -0.02, 0.1); g.updateMatrix(); group.userData.ctrlPt = new V3(sw * 0.1, sd * 0.25, 0.002).applyMatrix4(g.matrix);
}
DETAIL.pentab = [];

/* a round whirlpool tub: a wide round shell with a broad rim, water in it, jets round the wall, a grab rail and a step at the front */
function rtubGeo(group, W, D, H) {
  const own = meshIn(group), R = Math.min(W, D) / 2, cz = -D / 2, V2 = THREE.Vector2, sm = mats.foam;
  own(new THREE.LatheGeometry([new V2(0, 0), new V2(R, 0), new V2(R, H - 0.01), new V2(R - 0.01, H), new V2(R - 0.14, H), new V2(R - 0.16, H - 0.02), new V2(R - 0.22, 0.08), new V2(0, 0.08)], 64).translate(0, 0, cz), sm); // the shell, its rim and well
  own(new THREE.CylinderGeometry(R - 0.17, R - 0.21, 0.004, 64).translate(0, H - 0.12, cz), new THREE.MeshPhysicalMaterial({ color: 0x9fd8e8, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.55 })); // the water
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = R - 0.19; own(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16).rotateZ(Math.PI / 2).rotateY(-a).translate(Math.cos(a) * r, H * 0.45, cz + Math.sin(a) * r), mats.metal); } // the jets
  own(new THREE.TorusGeometry(0.12, 0.012, 8, 20, Math.PI).translate(R * 0.55, H + 0.0, cz - R * 0.55), mats.metal); // a grab rail on the rim
  kit(group, sm).box(0.6, 0.18, 0.28, 0, 0.09, 0.14 - 0.02, 0, 0.02); // the step
}
DETAIL.rtub = [];

/* a foot spa: a basin with water and massage rollers, a splash rim, a control panel on its front edge */
function fspaGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, w = new THREE.MeshPhysicalMaterial({ color: 0x9fd8e8, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.55 });
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(W, H, 0.03, 3, 0.012).translate(0, H / 2, cz + s * (D / 2 - 0.015)), mats.foam); own(new RoundedBoxGeometry(0.03, H, D - 0.03, 3, 0.012).translate(s * (W / 2 - 0.015), H / 2, cz), mats.foam); }
  own(new RoundedBoxGeometry(W - 0.03, 0.04, D - 0.03, 2, 0.01).translate(0, 0.02, cz), mats.foam);
  own(new THREE.BoxGeometry(W - 0.06, 0.004, D - 0.06).translate(0, H * 0.6, cz), w); // the water
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) own(new THREE.CylinderGeometry(0.018, 0.018, W * 0.18, 16).rotateZ(Math.PI / 2).translate(s * W * 0.18, 0.055, cz - D * 0.12 + i * D * 0.24), new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.6 })); // the rollers under each foot
  own(new RoundedBoxGeometry(W * 0.4, 0.012, 0.05, 2, 0.005).translate(0, H + 0.004, -0.03), darkM()); own(new THREE.PlaneGeometry(0.04, 0.016).rotateX(-Math.PI / 2).translate(-W * 0.08, H + 0.0105, -0.03), glowM(0x7fd0ff, 0.8));
  group.userData.ctrlPt = new V3(W * 0.08, H + 0.011, -0.03);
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
  own(new RoundedBoxGeometry(0.34, 0.3, 0.025, 2, 0.01).translate(0, HSAUNA.seat + 0.28, -D + t + 0.03), pad); // the backrest cushion on the back wall
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.004, H * 0.5, 0.18).translate(s * (W / 2 - t - 0.002), H * 0.35, -D * 0.55), darkM()); // heater panels inside the sides
  own(new RoundedBoxGeometry(0.12, 0.06, 0.015, 2, 0.005).translate(W * 0.26, H - 0.06, 0.008), darkM()); own(new THREE.PlaneGeometry(0.05, 0.022).translate(W * 0.26 - 0.02, H - 0.06, 0.0158), glowM(0xff7a3c, 0.9));
  own(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 10).rotateZ(Math.PI / 2).translate(-W * 0.3, H * 0.45, 0.02), mats.metal || darkM()); // the door's pull
  group.userData.ctrlPt = new V3(W * 0.26 + 0.02, H - 0.06, 0.016);
}
DETAIL.hsauna = [];

/* a steamer pot: a pot of water, two stacked steamer baskets with holes, a glass lid with a knob, loop handles */
function steamerGeo(group, W, D, H) {
  const own = meshIn(group), st = new THREE.MeshStandardMaterial({ color: 0xd3d6d9, roughness: 0.3, metalness: 0.5, side: THREE.DoubleSide }), potM = Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }), R = Math.min(W - 0.07, D) / 2, cz = -D / 2, V2 = THREE.Vector2, lv = [H * 0.42, H * 0.27, H * 0.21];
  let y = 0; lv.forEach((h, i) => { own(new THREE.LatheGeometry([new V2(R * (i ? 0.97 : 1), y), new V2(R * (i ? 0.97 : 1), y + h - 0.006), new V2(R + 0.004, y + h)], 48).translate(0, 0, cz), i ? st : potM); own(new THREE.CircleGeometry(R * (i ? 0.965 : 0.99), 48).rotateX(-Math.PI / 2).translate(0, y + (i ? 0.004 : 0.003), cz), i ? st : darkM()); /* walls seen from inside too, and each tier's floor (the pot's bottom inside), so it is not see-through */ if (i) for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9; own(new THREE.CircleGeometry(0.003, 8).rotateY(-a + Math.PI / 2).translate(Math.cos(a) * (R * 0.97 + 0.0004), y + h * 0.3, cz + Math.sin(a) * (R * 0.97 + 0.0004)), darkM()); } // the pot, the baskets' vent holes
    if (!i) for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.03, 0.014, 0.05, 2, 0.006).translate(s * (R + 0.012), y + h * 0.82, cz), darkM()); y += h - 0.004; }); // the pot's side grips
  own(new THREE.SphereGeometry(R * 1.02, 40, 12, 0, Math.PI * 2, 0, 0.5).scale(1, 0.45, 1).translate(0, y - R * 0.46, cz), glassM()); own(new THREE.TorusGeometry(R + 0.002, 0.003, 8, 48).rotateX(Math.PI / 2).translate(0, y + 0.002, cz), st); own(new THREE.CylinderGeometry(0.012, 0.016, 0.02, 16).translate(0, y + R * 0.06 + 0.01, cz), darkM()); // the glass lid, its rim and knob
}
DETAIL.steamer = [];

/* a phone and study booth: a one-person pod, a glass door that opens on Play, a desk shelf, a stool, a fan and light in the roof */
function boothGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, t = 0.05, fm = mats.foam, felt = new THREE.MeshStandardMaterial({ color: 0x6f747a, roughness: 1 });
  kit(group, fm).box(W, 0.012, D, 0, 0.006, cz, 0, 0.004); kit(group, fm).box(W, 0.12, D, 0, H - 0.06, cz, 0, 0.01); // a thin floor (the feet stand on it, not in it) and the roof
  for (const s of [-1, 1]) kit(group, fm).box(t, H - 0.18, D, s * (W / 2 - t / 2), H / 2, cz, 0, 0.006); kit(group, fm).box(W - 2 * t, H - 0.18, t, 0, H / 2, -D + t / 2, 0, 0.006); // the side walls, the back
  for (const s of [-1, 1]) own(new THREE.PlaneGeometry(D - t, H - 0.2).rotateY(-s * Math.PI / 2).translate(s * (W / 2 - t - 0.001), H / 2, cz), felt); own(new THREE.PlaneGeometry(W - 2 * t, H - 0.2).translate(0, H / 2, -D + t + 0.001), felt); // acoustic felt inside
  kit(group, new THREE.MeshStandardMaterial({ color: 0xc8a57a, roughness: 0.6 })).box(W - 2 * t, 0.03, BOOTH_DESK, 0, 0.74, -D + t + BOOTH_DESK / 2, 0, 0.005); // the desk shelf
  { const sz = boothSeatZ(D), sy = BOOTH_SEAT, pad = new THREE.MeshStandardMaterial({ color: 0x3d4247, roughness: 0.9 }); // a padded study chair: seat, backrest on a spine, gas column, five-star base on castors
    own(new RoundedBoxGeometry(0.46, 0.07, 0.44, 3, 0.03).translate(0, sy - 0.035, sz), pad); own(new THREE.CylinderGeometry(0.025, 0.025, sy - 0.13, 14).translate(0, (sy - 0.07 + 0.06) / 2, sz), mats.metal);
    const bz = sz + 0.25; own(new RoundedBoxGeometry(0.44, 0.42, 0.07, 3, 0.03).rotateX(-0.12).translate(0, sy + 0.33, bz), pad); own(new THREE.BoxGeometry(0.05, 0.3, 0.03).rotateX(-0.06).translate(0, sy + 0.08, sz + 0.235), mats.metal); own(new THREE.BoxGeometry(0.05, 0.03, 0.2).translate(0, sy - 0.085, sz + 0.13), mats.metal); // backrest, spine, its arm under the seat
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, x = Math.sin(a) * 0.3, z = Math.cos(a) * 0.3; own(rodGeo(new V3(0, 0.08, sz), new V3(x, 0.05, sz + z), 0.016), mats.metal); own(new THREE.SphereGeometry(0.025, 12, 8).translate(x, 0.025, sz + z), darkM()); } }
  own(new THREE.PlaneGeometry(W * 0.5, 0.05).rotateX(Math.PI / 2).translate(0, H - 0.121, cz), glowM(0xfff3dd, 1.2)); // the roof light
  const door = new THREE.Group(); door.position.set(-W / 2 + t, 0, 0); group.add(door); const o = meshIn(door);
  o(new THREE.BoxGeometry(W - 2 * t, H - 0.2, 0.012).translate((W - 2 * t) / 2, H / 2, -0.006), glassM()); o(new THREE.BoxGeometry(0.02, H - 0.2, 0.02).translate(0.01, H / 2, -0.01), darkM()); o(new THREE.CylinderGeometry(0.012, 0.012, 0.35, 12).translate(W - 2 * t - 0.05, 1.05, 0.02), mats.metal); // the glass door, its hinge post and handle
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
  const own = meshIn(group), body = mats.foam, key = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.45 }), ink = new THREE.MeshStandardMaterial({ color: 0x55585c, roughness: 0.6 });
  own(new RoundedBoxGeometry(W, H, D * 0.7, 3, 0.006).translate(0, H / 2, -D * 0.35 - D * 0.3), body); // the back plate on the wall
  own(new RoundedBoxGeometry(W - 0.004, H - 0.004, D * 0.4, 3, 0.005).translate(0, H / 2, -D * 0.2), body); // the front shell
  const lw = W * 0.8, lh = H * 0.27, ly = H * 0.74;
  own(new RoundedBoxGeometry(lw + 0.006, lh + 0.006, 0.002, 2, 0.002).translate(0, ly, 0.0005), new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.3 })); // the display's bezel
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 200; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const draw = (set) => { const x = cv.getContext('2d'), w = 512, h = 200; x.fillStyle = '#e9eef0'; x.fillRect(0, 0, w, h); x.fillStyle = '#16191c'; x.font = 'bold 96px sans-serif'; x.textAlign = 'right'; x.fillText('20.0', 230, 120); x.fillStyle = set > 25 ? '#d2461b' : '#16191c'; x.fillText(set.toFixed(1), 470, 120); x.fillStyle = '#16191c'; x.font = '30px sans-serif'; x.textAlign = 'left'; x.fillText('°C', 232, 70); x.fillText('°C', 472, 70); x.font = '26px sans-serif'; x.textAlign = 'center'; x.fillText(L('현재온도  난방', 'Room  Heat'), 140, 172); x.fillText(L('설정온도  난방', 'Set  Heat'), 380, 172); x.fillStyle = '#e8641b'; x.beginPath(); x.arc(30, 34, 14, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#16191c'; x.lineWidth = 2; x.beginPath(); x.moveTo(256, 20); x.lineTo(256, 150); x.stroke(); tx.needsUpdate = true; };
  draw(25); // the display: the room now, and the temperature it is set to
  own(new THREE.PlaneGeometry(lw, lh).translate(0, ly, 0.0016), new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveIntensity: 0.25, emissiveMap: tx, roughness: 0.3 })); // the display, backlit
  const dy = H * 0.33, R = W * 0.17;
  own(new THREE.CylinderGeometry(R * 1.12, R * 1.12, 0.002, 48).rotateX(Math.PI / 2).translate(0, dy, 0.001), ink); // the ring round the dial
  const dial = new THREE.Group(); dial.position.set(0, dy, 0.006); group.add(dial); { const dm = meshIn(dial); dm(new THREE.CylinderGeometry(R, R * 1.02, 0.012, 48).rotateX(Math.PI / 2), key); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; dm(new THREE.BoxGeometry(0.0012, 0.0035, 0.011).translate(Math.cos(a) * R * 1.0, Math.sin(a) * R * 1.0, 0).rotateZ(0), ink); } dm(new THREE.BoxGeometry(0.0016, R * 0.3, 0.0008).translate(0, R * 0.72, 0.0062), ink); } // the turning dial, knurled, with its pointer
  group.userData.canopy = { a: 0, dur: 1.6, afterReach: true, last: 25, set(e) { dial.rotation.z = -e * Math.PI * 0.6; const t = 25 + Math.round(e * 6) * 0.5; if (t !== this.last) { this.last = t; draw(t); } } }; // Play: the finger turns the dial and the set temperature climbs, 25.0 to 28.0
  own(new THREE.CylinderGeometry(R * 0.55, R * 0.55, 0.001, 40).rotateX(Math.PI / 2).translate(0, dy, 0.0125), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })); // its press-to-confirm centre
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) own(new RoundedBoxGeometry(W * 0.22, H * 0.075, 0.004, 2, 0.0015).translate(sx * W * 0.34, H * 0.48 - i * H * 0.14, 0.002), key); // the buttons, three a side
  own(new THREE.BoxGeometry(0.008, 0.0012, 0.001).translate(-R * 1.5, dy + R * 1.05, 0.0012), ink); own(new THREE.BoxGeometry(0.008, 0.0012, 0.001).translate(R * 1.5, dy + R * 1.05, 0.0012), ink); own(new THREE.BoxGeometry(0.0012, 0.008, 0.001).translate(R * 1.5, dy + R * 1.05, 0.0012), ink); // the − and + either side of the dial
  group.userData.ctrlPt = new V3(0, dy, 0.012); // the finger on the dial
}
DETAIL.thermoW = [];
NEWK.add('thermoW'); NEWGEO.thermoW = thermoWGeo;
