/* ---- desk controllers and tied rubbish bags ---- */
/* a one-hand editing controller (the kind set beside a pen tablet): a soft wedge, low at the front and rising to the back, a knurled knob, a flat dial, a scroll wheel and keys round them; drawn at (x, z) on the desk, s its scale */
function ctlboxDraw(own, x, z, s = 1, body = mats.foam) {
  const W = 0.116 * s, D = 0.101 * s, hf = 0.022 * s, hb = 0.044 * s, dk = new THREE.MeshStandardMaterial({ color: 0x26272a, roughness: 0.55 }), knurl = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.4, metalness: 0.35 });
  const top = (d) => hf + (hb - hf) * Math.sin((d / D) * Math.PI / 2); // the top surface: back from the front edge, rising in a soft curve
  { const sh = new THREE.Shape(), r = 0.008 * s, n = 16; sh.moveTo(r, 0); sh.lineTo(D - r, 0); sh.quadraticCurveTo(D, 0, D, r);
    sh.lineTo(D, hb - r); sh.quadraticCurveTo(D, hb, D - r, hb); for (let i = n; i >= 0; i--) { const d = r + (D - 2 * r) * (i / n); sh.lineTo(d, top(d)); } sh.quadraticCurveTo(0, hf, 0, hf - r); sh.lineTo(0, r); sh.quadraticCurveTo(0, 0, r, 0);
    const b = 0.007 * s, g = new THREE.ExtrudeGeometry(sh, { depth: W - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.9, bevelSegments: 5, curveSegments: 8 }).rotateY(Math.PI / 2).translate(x - W / 2 + b, 0, z); own(g, body); } // the body, run across its width (front at z, back toward -z)
  const on = (fx, fd, lift = 0) => new V3(x + fx * W, top(fd * D) + 0.0063 * s + lift, z - fd * D), tilt = (fd) => Math.atan2((hb - hf) * Math.cos((fd) * Math.PI / 2) * Math.PI / 2, D);
  const put = (geo, p, fd) => own(geo.rotateX(tilt(fd)).translate(p.x, p.y, p.z), dk);
  { const p = on(0.12, 0.68), k = new THREE.CylinderGeometry(0.0115 * s, 0.012 * s, 0.017 * s, 32).translate(0, 0.0085 * s, 0); own(k.rotateX(tilt(0.68)).translate(p.x, p.y, p.z), knurl); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; put(new THREE.BoxGeometry(0.0012 * s, 0.014 * s, 0.0012 * s).translate(Math.cos(a) * 0.012 * s, 0.009 * s, Math.sin(a) * 0.012 * s), p, 0.68); } } // the knurled knob
  { const p = on(-0.18, 0.42); put(new THREE.CylinderGeometry(0.017 * s, 0.017 * s, 0.004 * s, 40).translate(0, 0.002 * s, 0), p, 0.42); put(new THREE.TorusGeometry(0.0165 * s, 0.0012 * s, 6, 40).rotateX(Math.PI / 2).translate(0, 0.004 * s, 0), p, 0.42); } // the flat dial with its ridged rim
  { const p = on(-0.3, 0.8, 0.004 * s); own(new THREE.CylinderGeometry(0.012 * s, 0.012 * s, 0.008 * s, 28).rotateZ(Math.PI / 2).rotateX(tilt(0.8)).translate(p.x, p.y, p.z), knurl); } // the scroll wheel, standing up in its slot
  for (const fx of [-0.07, 0.07]) put(new RoundedBoxGeometry(0.018 * s, 0.005 * s, 0.011 * s, 2, 0.0025 * s).translate(0, 0.002 * s, 0), on(fx + 0.12, 0.2), 0.2); // the two long keys at the front
  put(new RoundedBoxGeometry(0.024 * s, 0.006 * s, 0.016 * s, 2, 0.004 * s).translate(0, 0.002 * s, 0), on(0.36, 0.3), 0.3); // the big side key under the thumb
  for (const [fx, fd] of [[0.36, 0.62], [0.42, 0.75], [0.3, 0.75], [0.36, 0.88]]) put(new THREE.CylinderGeometry(0.004 * s, 0.004 * s, 0.004 * s, 16).translate(0, 0.002 * s, 0), on(fx, fd), fd); // the four small round keys
  put(new THREE.CylinderGeometry(0.006 * s, 0.006 * s, 0.006 * s, 20).translate(0, 0.003 * s, 0), on(-0.36, 0.55), 0.55); // the tall key
  return on(0.12, 0.68, 0.017 * s); // the knob's top: where the fingers turn it
}
function ctlboxGeo(group, W, D, H) {
  const own = meshIn(group), s = W / 0.116, kp = ctlboxDraw(own, 0, -D / 2 + 0.0505 * s, s);
  group.userData.ctrlPt = kp;
}
/* a dial knob: a heavy round base with a coloured light ring round its foot, a knurled aluminium cap that turns on it */
function knobGeo(group, W, D, H) {
  const own = meshIn(group), R = W / 2, cz = -D / 2, hb = H * 0.38, rh = 0.004, cap = new THREE.MeshStandardMaterial({ color: 0x1d1e21, roughness: 0.35, metalness: 0.6 });
  own(new THREE.CylinderGeometry(R, R, rh, 48).translate(0, rh / 2, cz), new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.8 })); // the rubber foot
  const cols = [0xff3b6b, 0xffa62b, 0xffee55, 0x41e08a, 0x3ac8ff, 0x7b5cff]; for (let i = 0; i < 48; i++) { const a0 = (i / 48) * Math.PI * 2, c = new THREE.Color(cols[Math.floor((i / 48) * cols.length)]).lerp(new THREE.Color(cols[(Math.floor((i / 48) * cols.length) + 1) % cols.length]), ((i / 48) * cols.length) % 1);
    own(new THREE.CylinderGeometry(R - 0.0005, R - 0.0005, 0.005, 2, 1, true, a0, (Math.PI * 2) / 48 + 0.01).translate(0, rh + 0.0025, cz), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.4 })); } // the light ring, in colours running round it
  own(new THREE.CylinderGeometry(R * 0.97, R, hb - rh - 0.005, 48).translate(0, rh + 0.005 + (hb - rh - 0.005) / 2, cz), mats.foam); // the base
  const ch = H - hb - 0.002, cr = R * 0.86; own(new THREE.CylinderGeometry(cr, cr, ch, 64).translate(0, hb + 0.002 + ch / 2, cz), cap); // the cap
  const g = []; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; g.push([new THREE.BoxGeometry(0.0012, ch * 0.7, 0.0012), new THREE.Matrix4().makeTranslation(Math.cos(a) * cr, hb + 0.002 + ch * 0.45, cz + Math.sin(a) * cr)]); } own(mergeGeo(g), cap); // its knurling
  own(new THREE.CylinderGeometry(cr * 0.8, cr * 0.8, 0.0008, 48).translate(0, H + 0.0004, cz), new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.25, metalness: 0.7 })); // the brushed top face
  group.userData.ctrlPt = new V3(0, H, cz);
}
/* a rubbish bag, full and tied, as one sheet of thin film: a soft sack settled flat at the bottom and bulging with what is in it, its film drawn up into pleats that tighten into a
   twisted neck, the knot, and the four ears of the mouth coming out of it (gathered together in the hand for the small bags, flopped open on the big ones). What is in it shows
   dimly through the film as one crumpled mass */
function trashbagGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, film = mats.foam.clone(); film.roughness = 0.3; film.metalness = 0; film.transparent = true; film.opacity = 0.8; film.depthWrite = false; film.side = THREE.DoubleSide; film.userData = { ...(film.userData || {}), film: true };
  const V2 = THREE.Vector2, sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, held = H < 0.5;
  const yN = 0.79, prof = new THREE.SplineCurve([new V2(0, 0), new V2(0.3, 0), new V2(0.44, 0.012), new V2(0.5, 0.09), new V2(0.505, 0.3), new V2(0.48, 0.47), new V2(0.4, 0.6), new V2(0.24, 0.7), new V2(0.09, 0.755), new V2(0.045, yN - 0.015), new V2(0.04, yN)]); // radius (of the half-width) against height, both as fractions
  const NI = 70, NJ = 96, pos = [], idx = [], pleat = (a, y) => { const n = y > 0.72 ? 9 : 13, ph = 2.6 * sm(0.66, yN, y) + 0.7 * Math.sin(5 * y); return Math.pow(Math.abs(Math.sin((n * a) / 2 + ph)), 0.6); }; // sharp-crested folds, twisting a little up the neck
  for (let i = 0; i <= NI; i++) { const q = prof.getPointAt(i / NI), y = q.y, r = q.x;
    for (let j = 0; j <= NJ; j++) { const a = (j / NJ) * Math.PI * 2, gather = 0.22 * sm(0.5, 0.74, y) * (1 - 0.35 * sm(0.74, yN, y)), lump = 1 + (0.045 * Math.sin(2 * a + 1.3) + 0.03 * Math.sin(3 * a - 0.4 + 4 * y) + 0.018 * Math.sin(7 * a + 9 * y)) * Math.sin(Math.PI * Math.min(1, y / 0.62)) * (1 - sm(0.6, 0.72, y)), fold = 1 - gather * pleat(a, y) - 0.012 * Math.sin(23 * a + 31 * y) * sm(0.05, 0.3, y), sag = 1 + 0.05 * (1 - sm(0, 0.25, y)), rr = r * lump * fold * sag;
      pos.push(Math.cos(a) * rr * W, y * H, cz + Math.sin(a) * rr * D); } }
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { const k = i * (NJ + 1) + j; idx.push(k, k + NJ + 1, k + 1, k + 1, k + NJ + 1, k + NJ + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, film);
  { const mp = [new V2(0, 0.012), new V2(0.36, 0.016), new V2(0.4, 0.1), new V2(0.4, 0.32), new V2(0.35, 0.48), new V2(0.2, 0.57), new V2(0, 0.6)], mg = new THREE.LatheGeometry(mp.map((v) => v.clone()), 40, 0, Math.PI * 2), p = mg.attributes.position; // the contents: one crumpled mass just inside the film
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), n = 1 + 0.06 * Math.sin(4 * a + 7 * y) * Math.sin(5 * y + 1) + 0.04 * Math.sin(9 * a - 13 * y) + 0.02 * Math.sin(17 * a + 23 * y); p.setXYZ(i, Math.cos(a) * r * n * W, y * H, cz + Math.sin(a) * r * n * D); }
    mg.computeVertexNormals(); own(mg, new THREE.MeshStandardMaterial({ color: 0xcfc6b4, roughness: 1, flatShading: false })); }
  const yk = (yN + 0.025) * H, kr = Math.max(0.011, Math.min(W, D) * 0.062), top = H - yk; // the knot: the film twisted to a rope, passed over and through itself and pulled tight; its turns are ridged lengthwise where the film is bunched up
  { const cv = new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2; return new V3((Math.sin(a) + 1.7 * Math.sin(2 * a)) * kr * 0.36, -Math.sin(3 * a) * kr * 0.5, (Math.cos(a) - 1.7 * Math.cos(2 * a)) * kr * 0.36); }), true), kg = new THREE.TubeGeometry(cv, 150, kr * 0.46, 26, true), p = kg.attributes.position, uv = kg.attributes.uv, q = new V3(), c0 = new V3();
    for (let i = 0; i < p.count; i++) { const t = uv.getX(i) % 1, a = uv.getY(i) * Math.PI * 2; cv.getPointAt(t, c0); q.fromBufferAttribute(p, i).sub(c0).multiplyScalar(1 + 0.13 * Math.sin(6 * a + 16 * t) + 0.05 * Math.sin(12 * Math.PI * t)); p.setXYZ(i, c0.x + q.x, c0.y + q.y, c0.z + q.z); } kg.computeVertexNormals(); own(kg.translate(0, yk, cz), film); }
  // the ears: the four corners of the mouth left over from the knot. Each comes out of it bunched, opens into a thin wide leaf with its pleats fading toward a rounded tip, and flops over under its own weight
  const EAR = held ? [[0.1, 1, 0.3], [3.3, 0.97, 0.34], [1.75, 0.66, 0.5], [4.8, 0.6, 0.55]] : [[0.25, 1, 0.75], [3.35, 0.95, 0.85], [1.8, 0.7, 1.25], [4.9, 0.64, 1.35]];
  EAR.forEach(([az, len, lean], e) => { const out = new V3(Math.cos(az), 0, Math.sin(az)), side = new V3(-Math.sin(az), 0, Math.cos(az)), L = top * len * (held ? 1 : 1.12), c = new THREE.CatmullRomCurve3([new V3(0, yk, cz).addScaledVector(out, kr * 0.25), new V3(0, yk + L * 0.3, cz).addScaledVector(out, kr * 0.6 + L * 0.12 * lean), new V3(0, yk + L * (0.78 - (held ? 0 : 0.06 * lean)), cz).addScaledVector(out, kr * 0.7 + L * 0.42 * lean), new V3(0, yk + L * (held ? 1 : 1.0 - 0.32 * lean), cz).addScaledVector(out, kr * 0.7 + L * 0.8 * lean)]);
    const N = 44, M = 40, ep = [], ei = [], wm = Math.max(0.034, W * 0.27) * (0.55 + 0.45 * len) * (held ? 0.72 : 1), th = 0.0007;
    for (const s of [1, -1]) for (let i = 0; i <= N; i++) { const t = i / N, cp = c.getPointAt(t), T = c.getTangentAt(t), B = side.clone().applyAxisAngle(T, 0.35 * Math.sin(2.4 * t + e)), Nn = T.clone().cross(B).normalize(), w = (kr * 0.7 + (wm - kr * 0.7) * sm(0, 0.62, t)) * (t > 0.72 ? Math.sqrt(Math.max(0, 1 - ((t - 0.72) / 0.28) ** 2)) : 1), pl = (kr * 0.34 * (1 - sm(0.05, 0.6, t)) + wm * 0.03 * (1 - 0.4 * t)) * (t > 0.9 ? (1 - t) / 0.1 : 1);
      for (let k = 0; k <= M; k++) { const u = k / M * 2 - 1, y = pl * Math.sin(u * 9.5 + e * 1.7 + 1.3 * t) + wm * 0.22 * (u * u) * sm(0.1, 0.7, t) * (1 - t) + wm * 0.02 * Math.sin(13 * t + 5 * u + e); ep.push(...cp.clone().addScaledVector(B, u * w / 2).addScaledVector(Nn, y + s * th * (Math.abs(u) > 0.999 || i === N ? 0 : 1)).toArray()); } }
    const Q = (N + 1) * (M + 1); for (let i = 0; i < N; i++) for (let k = 0; k < M; k++) { const a = i * (M + 1) + k, b = a + 1, d = a + M + 1, f = d + 1; ei.push(a, b, d, b, f, d, Q + a, Q + d, Q + b, Q + b, Q + d, Q + f); }
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(ep, 3)); eg.setIndex(ei); eg.computeVertexNormals(); eg.computeBoundingBox(); if (e === 0) { const over = eg.boundingBox.max.y - H; if (over > 0) eg.translate(0, -over, 0); } own(eg, film); });
}
NEWK.add('ctlbox'); NEWK.add('knob'); NEWK.add('trashbag'); Object.assign(NEWGEO, { ctlbox: ctlboxGeo, knob: knobGeo, trashbag: trashbagGeo });
/* a mic on a floor stand: a tripod stand with a chrome tube and a dynamic mic in its clip, or a round cast base with a vintage-style mic on a yoke; the mic at the top, angled to the mouth */
function micstandGeo(group, W, D, H) {
  const own = meshIn(group), cz = (S.style === 'vintage' ? -0.02 : 0.0) - (dv('pop') === 'on' ? 0.06 : 0), chrome = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.15, metalness: 0.95 }), blk = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.55, metalness: 0.2 }), rub = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.9 }), grille = new THREE.MeshStandardMaterial({ color: 0xc5c9ce, roughness: 0.35, metalness: 0.85, wireframe: false });
  const vin = S.style === 'vintage', tube = frameMat(vin ? blk : chrome), body = mats.foam, top = H - (vin ? 0.21 : 0.13), mid = vin ? 0.92 : 0.98;
  if (!vin) { // three legs from a hub, splayed out to rubber feet
    const hub = 0.16, R = Math.min(W, D) / 2 - 0.02; /* the hub well forward: one leg back, two out either side of the singer's feet */ own(new THREE.CylinderGeometry(0.03, 0.036, 0.07, 20).translate(0, hub, cz), blk);
    for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k * Math.PI * 2) / 3, f = new V3(Math.cos(a) * R, 0.016, cz - Math.sin(a) * R); own(cylAt(new V3(Math.cos(a) * 0.03, hub - 0.02, cz - Math.sin(a) * 0.03), f, 0.009), tube); own(new THREE.SphereGeometry(0.016, 14, 10).scale(1.3, 0.9, 1.3).translate(f.x, 0.014, f.z), rub); own(cylAt(new V3(Math.cos(a) * 0.028, hub - 0.03, cz - Math.sin(a) * 0.028), new V3(Math.cos(a) * 0.16, 0.012 + (hub - 0.03) * 0.45, cz - Math.sin(a) * 0.16).lerp(f, 0.0), 0.005), tube); } // the legs, their braces, the feet
  } else { const R = 0.115; own(new THREE.CylinderGeometry(R, R + 0.003, 0.008, 48).translate(0, 0.004, cz), rub); own(new THREE.SphereGeometry(R, 48, 10, 0, Math.PI * 2, 0, Math.PI * 0.2).scale(1, 0.32, 1).translate(0, 0.008 - R * 0.32 * Math.cos(Math.PI * 0.2), cz), tube); own(new THREE.CylinderGeometry(0.02, 0.024, 0.03, 20).translate(0, 0.03, cz), tube); } // the round cast base, low and heavy (about 23 cm across), a rubber ring under it
  { const b0 = vin ? 0.04 : 0.12; own(new THREE.CylinderGeometry(0.0125, 0.0125, mid - b0, 20).translate(0, b0 + (mid - b0) / 2, cz), tube); } // the lower tube
  own(new THREE.CylinderGeometry(0.017, 0.017, 0.05, 20).translate(0, mid, cz), blk); own(new THREE.CylinderGeometry(0.008, 0.008, 0.04, 10).rotateZ(Math.PI / 2).translate(0.03, mid, cz), blk); own(new THREE.SphereGeometry(0.012, 12, 10).translate(0.052, mid, cz), blk); // the height clutch and its knob
  own(new THREE.CylinderGeometry(0.0085, 0.0085, top - mid, 16).translate(0, mid + (top - mid) / 2, cz), tube); // the upper tube
  const m = new THREE.Group(); m.position.set(0, top + (vin ? 0 : 0.04), cz); m.rotation.x = deg(vin ? 16 : 50); group.add(m); const mo = meshIn(m); // the mic, tilted toward the mouth
  if (!vin) { // the C-shaped clip on a swivel at the top of the tube, the mic pushed into it at the middle of its handle
    own(new THREE.CylinderGeometry(0.009, 0.011, 0.025, 14).translate(0, top + 0.0125, cz), blk); own(new THREE.SphereGeometry(0.013, 14, 10).translate(0, top + 0.026, cz), blk); for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.005, 0.03, 0.022, 2, 0.002).translate(sx * 0.012, top + 0.03, cz), blk); // the threaded stem, the swivel knuckle and its cheeks
    const cm = blk.clone(); cm.side = THREE.DoubleSide; mo(new THREE.CylinderGeometry(0.021, 0.021, 0.042, 28, 1, true, Math.PI * 0.32, Math.PI * 1.36).translate(0, 0.005, 0), cm); mo(new THREE.CylinderGeometry(0.0175, 0.0175, 0.042, 28, 1, true, Math.PI * 0.32, Math.PI * 1.36).translate(0, 0.005, 0), cm); // the C: open toward the singer's side so the mic snaps in
    for (const y of [-0.016, 0.026]) mo(new THREE.TorusGeometry(0.0193, 0.0019, 6, 28, Math.PI * 1.36).rotateX(Math.PI / 2).rotateY(-Math.PI * 0.32 - Math.PI * 1.36 + Math.PI / 2 - Math.PI / 2).translate(0, y, 0), blk); mo(new RoundedBoxGeometry(0.022, 0.03, 0.012, 2, 0.003).translate(0, 0.004, -0.026), blk); // its rolled edges, the block on its back
    mo(new THREE.CylinderGeometry(0.02, 0.0135, 0.15, 24).translate(0, 0.005, 0), body); mo(new THREE.CylinderGeometry(0.009, 0.0125, 0.02, 16).translate(0, -0.078, 0), chrome); mo(new THREE.CylinderGeometry(0.023, 0.021, 0.02, 24).translate(0, 0.09, 0), chrome); // the handle through the clip, its connector at the tail, the ring under the head
    mo(new THREE.SphereGeometry(0.027, 28, 18).scale(1, 1.05, 1).translate(0, 0.119, 0), grille); for (let k = 0; k < 6; k++) mo(new THREE.TorusGeometry(0.0272 * Math.cos(((k - 2.5) / 6) * 1.3), 0.0007, 4, 32).rotateX(Math.PI / 2).translate(0, 0.119 + 0.027 * Math.sin(((k - 2.5) / 6) * 1.3), 0), chrome); } // the ball grille and its mesh lines
  else { const yk = tube, sl = new THREE.MeshStandardMaterial({ color: 0x0e0e10, roughness: 0.7 }); // the classic broadcast mic: one rounded box head with slots across it, all in the product colour, swinging in a yoke on the stand
    mo(new THREE.CylinderGeometry(0.0085, 0.0085, 0.03, 14).translate(0, 0.015, 0), yk); mo(new RoundedBoxGeometry(0.09, 0.008, 0.014, 2, 0.003).translate(0, 0.03, 0), yk); for (const sx of [-1, 1]) { mo(new RoundedBoxGeometry(0.007, 0.06, 0.014, 2, 0.003).translate(sx * 0.0415, 0.06, 0), yk); mo(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 16).rotateZ(Math.PI / 2).translate(sx * 0.047, 0.085, 0), yk); } // the stud, the yoke and its two pivot knobs
    const hw = 0.074, hh = 0.11, hd = 0.054, hy = 0.03 + 0.008 + 0.012 + hh / 2; mo(new RoundedBoxGeometry(hw, hh, hd, 6, 0.024).translate(0, hy, 0), body); // the head: a rounded box, a little narrower at the base below
    mo(new RoundedBoxGeometry(hw * 0.6, 0.02, hd * 0.75, 4, 0.008).translate(0, hy - hh / 2 - 0.006, 0), body); // its foot, between the yoke arms
    for (let q = 0; q < 11; q++) { const y = hy - hh / 2 + 0.016 + q * ((hh - 0.032) / 10); for (const sz of [-1, 1]) for (const sx of [-1, 1]) mo(new RoundedBoxGeometry(hw * 0.32, 0.0042, 0.003, 1, 0.0012).translate(sx * hw * 0.22, y, sz * (hd / 2 - 0.0006)), sl); } // the slots across front and back, either side of the centre bar
    mo(new RoundedBoxGeometry(0.011, hh - 0.02, hd + 0.003, 3, 0.004).translate(0, hy, 0), body); for (const sx of [-1, 1]) mo(new RoundedBoxGeometry(0.0016, hh - 0.04, 0.0024, 1, 0.0007).translate(sx * (hw / 2 + 0.0002), hy, 0), sl); } // the raised centre bar over the top, the seam down each side
  if (dv('pop') === 'on') micPopGeo(own, cz, top, vin);
  group.userData.grip = { p: new V3(0, top - (vin ? 0.06 : 0.1), cz), ax: new V3(0, 1, 0), r: 0.0095 }; // Play: the singer's hand round the upper tube, just under the mic
}
function micPopGeo(own, cz, top, vin) { // a pop filter: a round hoop of black mesh on a gooseneck clamped to the tube, held a few centimetres in front of the mic
  const blk = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.6 }), mesh = new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.9, transparent: true, opacity: 0.72, side: THREE.DoubleSide }), R = 0.075, cy = top + (vin ? 0.1 : 0.115), fz = cz + (vin ? 0.085 : 0.14), y0 = top - 0.17;
  own(new THREE.CylinderGeometry(0.016, 0.016, 0.035, 18).translate(0, y0, cz), blk); own(new THREE.CylinderGeometry(0.005, 0.005, 0.03, 10).rotateZ(Math.PI / 2).translate(-0.028, y0, cz), blk); own(new THREE.SphereGeometry(0.009, 12, 10).translate(-0.046, y0, cz), blk); // the clamp round the tube and its thumb screw
  const g = [new V3(0.016, y0, cz), new V3(0.07, y0 + 0.03, cz + 0.02), new V3(0.09, cy - R - 0.08, fz - 0.03), new V3(0.04, cy - R - 0.03, fz), new V3(0, cy - R - 0.004, fz)]; own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(g), 40, 0.0045, 8), blk); // the gooseneck
  own(new THREE.TorusGeometry(R, 0.006, 10, 64).translate(0, cy, fz), blk); own(new THREE.TorusGeometry(R - 0.004, 0.0015, 6, 64).translate(0, cy, fz + 0.004), new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.25 })); own(new THREE.CircleGeometry(R - 0.002, 48).translate(0, cy, fz), mesh); own(new RoundedBoxGeometry(0.02, 0.016, 0.014, 2, 0.004).translate(0, cy - R - 0.004, fz), blk); // the hoop, its trim, the mesh, the swivel at its foot
}
NEWK.add('micstand'); NEWGEO.micstand = micstandGeo;
DETAIL.micstand = [{ ...FRAME_ROW('chrome'), ko: '스탠드 재질', en: 'Stand material' }, { k: 'mauto', ko: '높이', en: 'Height', opts: [['on', '입 높이 자동', 'Auto to the mouth'], ['off', '직접', 'Manual']], def: 'on' }, { k: 'pop', ko: '팝필터', en: 'Pop filter', opts: [['off', '없음', 'Off'], ['on', '있음', 'On']], def: 'off', apply: true }]; // the body (the handle, or the vintage mic's neck and yoke) takes the product colour and material; the stand its own; the grille stays metal
/* a moulded or padded face over a flat side outline (a car seat's wing): a fine grid inside the outline, pushed out along x by up to B, rising over ramp from the edge, so the face swells instead of sitting flat */
function puffPanel(shape, x0, dir, B, ramp, quilt = null) {
  const pts = shape.getPoints(24), n = pts.length; let z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { z0 = Math.min(z0, p.x); z1 = Math.max(z1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const st = 0.006, nz = Math.ceil((z1 - z0) / st), ny = Math.ceil((y1 - y0) / st), inside = (x, y) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j]; if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
  const edge = (x, y) => { let d = 1e9; for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[j], b = pts[i], ex = b.x - a.x, ey = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1))); d = Math.min(d, Math.hypot(x - a.x - t * ex, y - a.y - t * ey)); } return d; };
  const pos = [], idx = [], id = new Int32Array((nz + 1) * (ny + 1)).fill(-1), inn = new Uint8Array((nz + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nz; i++) { const z = z0 + i * st, y = y0 + j * st, k = j * (nz + 1) + i; if (!inside(z, y)) continue; inn[k] = 1; const e = Math.min(1, edge(z, y) / ramp), h = B * Math.sin((e * Math.PI) / 2) * (quilt ? quilt(z, y) : 1); id[k] = pos.length / 3; pos.push(x0 + dir * (0.0006 + h), y, z); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nz; i++) { const a = j * (nz + 1) + i, b = a + 1, c = a + nz + 1, d = c + 1; if (inn[a] && inn[b] && inn[d]) idx.push(id[a], id[b], id[d]); if (inn[a] && inn[d] && inn[c]) idx.push(id[a], id[d], id[c]); }
  if (dir < 0) for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* a grand piano: the case's outline in plan (the straight bass side on the left, the treble side bending in to the rounded tail), the rim about 30 cm deep, three tapered legs on castors, the pedal lyre under the middle,
   the keyboard standing out in front between its cheeks, the music desk behind it, the lid propped open on the treble side over the soundboard, the iron frame and the strings */
function grandGeo(group, W, D, H) {
  const own = meshIn(group), body = mats.foam, white = new THREE.MeshStandardMaterial({ color: 0xf6f5f1, roughness: 0.35 }), black = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.3 }), wood = new THREE.MeshStandardMaterial({ color: 0xd8b685, roughness: 0.6 }), gold = new THREE.MeshStandardMaterial({ color: 0xb8964f, roughness: 0.35, metalness: 0.7 }), brass = new THREE.MeshStandardMaterial({ color: 0xc9a54c, roughness: 0.25, metalness: 0.9 }), felt = new THREE.MeshStandardMaterial({ color: 0x6e1f24, roughness: 0.95 });
  const k = H / 1.01, KH = 0.725 * k, rimB = KH - 0.075 * k, rimT = H - 0.012, kd = 0.15, kz0 = -0.01, zc = kz0 - kd - 0.02, L = D + zc; // the key tops, the rim's bottom and top, the keys' front and depth, where the case proper starts and how long it runs back
  const P = [[0.5, 0], [0.5, 0.16], [0.4, 0.36], [0.16, 0.58], [-0.04, 0.77], [-0.15, 0.9], [-0.28, 0.985], [-0.42, 0.99], [-0.5, 0.9], [-0.5, 0]]; // the outline (x in widths, back in lengths)
  const outline = (inset) => { const sh = new THREE.Shape(), pts = P.map(([x, d]) => new THREE.Vector2(x * (W - 2 * inset), d * (L - 2 * inset) + inset)); sh.moveTo(pts[0].x, pts[0].y); sh.splineThru(pts.slice(1, -1)); sh.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y); sh.lineTo(pts[0].x, pts[0].y); return sh; };
  const slab = (sh, y0, t, m, bev = 0) => { const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.001, t - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 24 }); g.rotateX(-Math.PI / 2).translate(0, y0 + bev, zc); return own(g, m); }; // a flat piece cut to the outline, laid level (its y up from y0)
  { const rim = outline(0); rim.holes.push(new THREE.Path(outline(0.045).getPoints(48).reverse())); slab(rim, rimB, rimT - rimB, body, 0.006); } // the rim: the case's curved wall
  slab(outline(0.03), rimB + 0.02, 0.012, body); slab(outline(0.045), rimT - 0.12 * k, 0.008, wood); // the bottom, the soundboard inside
  { const pl = outline(0.075); pl.holes.push(new THREE.Path(new THREE.Path().absellipse(0.12 * W, 0.45 * L, 0.08 * W, 0.06 * L, 0, Math.PI * 2).getPoints(24).reverse()), new THREE.Path(new THREE.Path().absellipse(-0.1 * W, 0.62 * L, 0.07 * W, 0.08 * L, 0, Math.PI * 2).getPoints(24).reverse())); slab(pl, rimT - 0.105 * k, 0.014, gold); } // the iron frame over it, with its round openings
  for (let i = 0; i < 46; i++) { const u = i / 45, x = (-0.44 + 0.86 * u) * W, d0 = 0.06 * L, d1 = (0.96 - 0.6 * u ** 0.8) * L; own(new THREE.BoxGeometry(0.0016, 0.0016, d1 - d0).translate(x, rimT - 0.088 * k, zc - (d0 + d1) / 2), i < 14 ? brass : steel); } // the strings: long in the bass on the left, short in the treble, wound bass strings in copper
  own(new RoundedBoxGeometry(W - 0.02, 0.05, kd + 0.06, 3, 0.008).translate(0, KH - 0.045, kz0 - kd / 2 - 0.02), body); // the key bed
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.065, 0.075, kd + 0.04, 3, 0.012).translate(sx * (W / 2 - 0.0325), KH - 0.002, kz0 - kd / 2 - 0.01), body); // the cheeks at each end of the keys
  const n = 52, kw = (W - 0.15) / n, kx0 = -W / 2 + 0.075;
  for (let i = 0; i < n; i++) own(new THREE.BoxGeometry(kw - 0.0012, 0.02, kd).translate(kx0 + kw * (i + 0.5), KH - 0.01, kz0 - kd / 2), white);
  for (let i = 0; i < n - 1; i++) { const m = (i + 5) % 7; if (m === 2 || m === 6) continue; own(new THREE.BoxGeometry(kw * 0.58, 0.012, kd * 0.62).translate(kx0 + kw * (i + 1), KH + 0.006, kz0 - kd * 0.31 - 0.04), black); } // the black keys in twos and threes
  own(new THREE.BoxGeometry(W - 0.13, 0.03, 0.012).translate(0, KH - 0.015, kz0 + 0.006), body); own(new THREE.BoxGeometry(W - 0.13, 0.008, 0.012).translate(0, KH - 0.004, kz0 + 0.013), felt); // the key slip in front, its felt strip
  own(new RoundedBoxGeometry(W - 0.13, 0.08, 0.025, 2, 0.006).translate(0, KH + 0.04, kz0 - kd - 0.012), body); // the fallboard, folded back behind the keys
  { const g = new THREE.Group(); g.position.set(0, rimT + 0.005, zc - 0.13); g.rotation.x = -deg(14); group.add(g); const go = meshIn(g); go(new RoundedBoxGeometry(0.78, 0.3, 0.014, 2, 0.006).translate(0, 0.15, 0), body); go(new RoundedBoxGeometry(0.78, 0.016, 0.04, 2, 0.004).translate(0, 0.008, 0.02), body); } // the music desk leaning back, its ledge
  { const lg = new THREE.Group(), a = deg(38); lg.position.set(-W / 2, rimT + 0.002, zc); lg.rotation.z = a; group.add(lg); const lo = meshIn(lg); const lid = outline(0); const g = new THREE.ExtrudeGeometry(lid, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 24 }); g.rotateX(-Math.PI / 2).translate(W / 2, 0.004, 0); lo(g, body); // the lid, hinged along the straight side, raised over the treble side
    const pz = zc - 0.5 * L, px = 0.24 * W, base = new V3(px, rimT, pz), xl = px + W / 2, top = new V3(-W / 2 + xl * Math.cos(a), rimT + 0.002 + xl * Math.sin(a), pz); own(rodGeo(base, top, 0.009), black); } // its prop stick, from the rim up to the lid's underside
  const legH = rimB - 0.05; for (const [x, d] of [[-0.43, 0.08], [0.42, 0.1], [-0.36, 0.86]]) { const lx = x * W, lz = zc - d * L; own(new THREE.CylinderGeometry(0.05, 0.035, legH, 8).translate(lx, 0.05 + legH / 2, lz), body); own(new RoundedBoxGeometry(0.12, 0.05, 0.12, 2, 0.01).translate(lx, rimB - 0.025, lz), body); own(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 16).translate(lx, 0.045, lz), brass); own(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 16).rotateZ(Math.PI / 2).translate(lx, 0.025, lz), black); } // the three tapered legs, their brass castors
  { const lz = zc - 0.12; for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.03, rimB - 0.12, 0.04, 2, 0.008).translate(sx * 0.08, 0.06 + (rimB - 0.12) / 2, lz), body); own(new RoundedBoxGeometry(0.24, 0.06, 0.08, 2, 0.012).translate(0, 0.07, lz + 0.01), body); for (const x of [-0.05, 0, 0.05]) own(new RoundedBoxGeometry(0.022, 0.008, 0.12, 2, 0.003).translate(x, 0.08, lz + 0.09), brass); own(rodGeo(new V3(0, rimB, lz), new V3(0, 0.1, lz + 0.02), 0.006), black); } // the pedal lyre: two posts, the box, three brass pedals, the rod up to the action
  group.userData.keyboard = { home: new V3(0, KH + 0.002, kz0 - 0.05), spread: 0.2 };
}
/* guitars on a strap, played standing: an electric (solid double-cutaway body, two humbuckers, six tuners in line), a bass (longer 34" neck, four strings) and an acoustic (deep dreadnought body, sound hole, three tuners a side);
   the back against the belly, the neck rising to the player's left; userData.inst gives the left hand its place on the neck and the right hand its place over the strings */
const GUIT = { yaw: 18, raiseE: 26, raiseB: 24, raiseA: 20, wrap: 0.05 };
function guitarGeo(group, W, D, H) {
  const st = S.style || 'elec', bass = st === 'bass', ac = st === 'acou', body = mats.foam, maple = new THREE.MeshStandardMaterial({ color: 0xd9b382, roughness: 0.55 }), rose = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.7 }), blk = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.4 }), cream = new THREE.MeshStandardMaterial({ color: 0xefe8d6, roughness: 0.5 }), chrome = new THREE.MeshStandardMaterial({ color: 0xd8dadd, metalness: 1, roughness: 0.15, envMap: mats.metal.envMap || null }), wire = new THREE.MeshStandardMaterial({ color: 0xcfd2d6, metalness: 0.9, roughness: 0.3 });
  const T = ac ? 0.105 : 0.045, A = S.A || {}, Hh = A.H || 1.72, yc = A.seated ? guitarLap(A) : (A.hipY || 0.9 * Hh / 1.72) + 0.09 * Hh / 1.72, kz = Hh / 1.72, gg = new THREE.Group(); gg.position.set(0.05 * kz, yc, -T / 2 - 0.001); /* its back on z = 0: the player stood with the belly just behind it (guitarHZ) */ const yaw = deg(GUIT.yaw); gg.rotation.set(0, -yaw, -deg(ac ? GUIT.raiseA : bass ? GUIT.raiseB : GUIT.raiseE), 'YXZ'); gg.position.z -= GUIT.wrap * kz * Math.sin(yaw); /* the neck up and turned a little forward, the body swung back round the right hip so the right forearm lies over it at ease; brought forward so the part across the belly still clears it */ group.add(gg); const own = meshIn(gg), zt = -T / 2;
  const sc = bass ? 0.864 : ac ? 0.645 : 0.648, xb = bass ? 0.15 : ac ? 0.11 : 0.12, xn = xb - sc, ns = bass ? 4 : 6, wn = bass ? 0.04 : ac ? 0.044 : 0.043, wj = bass ? 0.062 : 0.056, xj = ac ? -0.25 : bass ? -0.17 : -0.15, xh = xn - (bass ? 0.21 : ac ? 0.19 : 0.19);
  const shp = (P, close = true) => { const s = new THREE.Shape(); s.moveTo(P[0][0], P[0][1]); s.splineThru(P.slice(1).map(([x, y]) => new THREE.Vector2(x, y))); if (close) s.closePath(); return s; };
  const ext = (s, z0, t, m, bev = 0.004) => own(new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, t - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, z0 + bev), m);
  const BODY = ac ? [[0.27, 0], [0.25, 0.14], [0.17, 0.2], [0.06, 0.19], [-0.04, 0.14], [-0.12, 0.15], [-0.21, 0.145], [-0.26, 0.08], [-0.265, 0], [-0.26, -0.08], [-0.21, -0.145], [-0.12, -0.15], [-0.04, -0.14], [0.06, -0.19], [0.17, -0.2], [0.25, -0.14]]
    : bass ? [[0.27, 0], [0.25, 0.11], [0.18, 0.17], [0.07, 0.15], [-0.03, 0.12], [-0.12, 0.15], [-0.22, 0.165], [-0.27, 0.13], [-0.23, 0.09], [-0.17, 0.06], [-0.17, -0.06], [-0.2, -0.1], [-0.215, -0.145], [-0.15, -0.165], [-0.04, -0.135], [0.07, -0.16], [0.18, -0.17], [0.25, -0.11]]
    : [[0.25, 0], [0.235, 0.1], [0.17, 0.16], [0.07, 0.15], [-0.02, 0.12], [-0.08, 0.13], [-0.16, 0.155], [-0.215, 0.14], [-0.2, 0.09], [-0.15, 0.06], [-0.15, -0.06], [-0.18, -0.1], [-0.2, -0.14], [-0.15, -0.16], [-0.05, -0.13], [0.05, -0.155], [0.17, -0.16], [0.235, -0.1]];
  ext(shp(BODY), zt, T, body, ac ? 0.006 : 0.009); // the body, its edges rounded over
  const nw = (x) => wn + (wj - wn) * clamp((x - xn) / (xj - xn), 0, 1), fbEnd = ac ? -0.2 : xj + 0.09, fz = zt - 0.012; // the neck's width along it, where the fingerboard ends, the fingerboard's underside
  { const L = xj + 0.03 - xn, g = new THREE.CylinderGeometry(wn / 2, wj / 2, L, 20).scale(1, 1, 0.5).rotateZ(Math.PI / 2).translate(xn + L / 2, 0, fz + 0.0005); own(g, maple); } // the back of the neck, rounded
  if (ac) own(new RoundedBoxGeometry(0.05, wj, T * 0.7, 3, 0.012).translate(xj - 0.01, 0, zt + T * 0.3), maple); // the heel where it meets the deep body
  { const s = new THREE.Shape(); s.moveTo(xn, -wn / 2); s.lineTo(fbEnd, -nw(fbEnd) / 2 - (fbEnd > xj ? 0.002 : 0)); s.lineTo(fbEnd, nw(fbEnd) / 2 + (fbEnd > xj ? 0.002 : 0)); s.lineTo(xn, wn / 2); s.closePath(); ext(s, fz - 0.006, 0.006, rose, 0.0008); } // the rosewood fingerboard
  const nf = ac ? 20 : bass ? 20 : 22, fx = (n) => xn + sc * (1 - 2 ** (-n / 12)); // the frets, closing up toward the body
  for (let n = 1; n <= nf; n++) { const x = fx(n); if (x > fbEnd) break; own(new THREE.BoxGeometry(0.0022, nw(x) - 0.001, 0.0014).translate(x, 0, fz - 0.0066), wire); }
  for (const n of [3, 5, 7, 9, 12, 15, 17, 19, 21]) { const x = (fx(n) + fx(n - 1)) / 2; if (x > fbEnd) continue; for (const y of n === 12 ? [-0.012, 0.012] : [0]) own(new THREE.CylinderGeometry(0.0032, 0.0032, 0.0008, 14).rotateX(Math.PI / 2).translate(x, y, fz - 0.0062), cream); } // the dot inlays, two at the 12th
  own(new THREE.BoxGeometry(0.004, wn, 0.004).translate(xn, 0, fz - 0.008), cream); // the nut
  { const P = ac ? [[xn, -0.024], [xn - 0.06, -0.038], [xh + 0.01, -0.04], [xh, -0.03], [xh, 0.03], [xh + 0.01, 0.04], [xn - 0.06, 0.038], [xn, 0.024]] : bass ? [[xn, -0.02], [xn - 0.05, -0.022], [xh + 0.02, -0.03], [xh, -0.008], [xh + 0.02, 0.06], [xn - 0.1, 0.07], [xn - 0.04, 0.035], [xn, 0.02]] : [[xn, -0.021], [xn - 0.05, -0.02], [xh + 0.015, -0.025], [xh, 0.005], [xh + 0.02, 0.045], [xn - 0.12, 0.048], [xn - 0.035, 0.03], [xn, 0.021]];
    const s = new THREE.Shape(); s.moveTo(P[0][0], P[0][1]); for (const [x, y] of P.slice(1)) s.lineTo(x, y); s.closePath(); ext(s, fz - 0.003, 0.016, ac ? body : maple, 0.003); // the headstock
    const tun = []; if (ac) for (let i = 0; i < 3; i++) for (const sy of [-1, 1]) tun.push([xn - 0.04 - i * 0.04, sy * 0.032, sy]); else for (let i = 0; i < ns; i++) tun.push([xn - 0.03 - i * (bass ? 0.045 : 0.024), bass ? 0.05 : 0.036, 1]);
    for (const [x, y, sy] of tun) { own(new THREE.CylinderGeometry(bass ? 0.005 : 0.0035, bass ? 0.006 : 0.0045, 0.012, 12).rotateX(Math.PI / 2).translate(x, y, fz - 0.008), chrome); own(new THREE.CylinderGeometry(0.004, 0.004, 0.018, 10).translate(x, y + sy * 0.012, fz + 0.01), chrome); own(new RoundedBoxGeometry(bass ? 0.026 : 0.016, bass ? 0.012 : 0.008, 0.016, 2, 0.004).translate(x, y + sy * (bass ? 0.03 : 0.024), fz + 0.01), ac || bass ? chrome : cream); } } // the tuners: posts on the face, the gear behind, the buttons out to the side
  const sy = (i, x) => { const sp = (bass ? 0.0085 : 0.0072) + ((bass ? 0.019 : 0.0105) - (bass ? 0.0085 : 0.0072)) * (x - xn) / sc; return (i - (ns - 1) / 2) * sp; }, szN = fz - 0.0085, szB = zt - (ac ? 0.011 : 0.013); // the strings fan out a little from the nut to the bridge, rising off the board
  for (let i = 0; i < ns; i++) { const r = bass ? 0.0011 - i * 0.0001 : 0.00075 - i * 0.00008; own(cylAt(new V3(xn, sy(i, xn), szN), new V3(xb, sy(i, xb), szB), Math.max(0.00025, r)), wire); own(cylAt(new V3(xn, sy(i, xn), szN), new V3(xn - 0.015 - (ac ? 0.025 * ((i % 3) + 1) : bass ? 0.045 * i : 0.024 * i), ac ? (i < 3 ? -0.032 : 0.032) : (bass ? 0.05 : 0.036), fz - 0.012), 0.00035), wire); } // the strings, and on past the nut to their tuners
  if (ac) { own(new THREE.CylinderGeometry(0.044, 0.044, 0.002, 40).rotateX(Math.PI / 2).translate(-0.1, 0, zt - 0.0002), blk); own(new THREE.TorusGeometry(0.052, 0.003, 6, 48).translate(-0.1, 0, zt - 0.001), cream); own(new THREE.TorusGeometry(0.058, 0.0015, 6, 48).translate(-0.1, 0, zt - 0.001), rose); // the sound hole and its rosette
    { const s = shp([[-0.02, -0.055], [0.03, -0.09], [0.06, -0.13], [0.0, -0.15], [-0.07, -0.1], [-0.04, -0.06]]); ext(s, zt - 0.0012, 0.0012, blk, 0); } // the pickguard below the hole
    own(new RoundedBoxGeometry(0.03, 0.16, 0.009, 3, 0.004).translate(xb + 0.005, 0, zt - 0.0045), rose); own(new THREE.BoxGeometry(0.003, 0.075, 0.004).translate(xb, 0, zt - 0.01), cream); for (let i = 0; i < 6; i++) own(new THREE.CylinderGeometry(0.0028, 0.0028, 0.004, 10).rotateX(Math.PI / 2).translate(xb + 0.014, sy(i, xb), zt - 0.01), cream); // the bridge, its saddle and pins
  } else { const pu = bass ? [[xb - 0.13, 0.07]] : [[xb - 0.045, 0.072], [xb - 0.16, 0.072]];
    for (const [x, w] of pu) { own(new RoundedBoxGeometry(bass ? 0.022 : 0.038, w, 0.009, 2, 0.004).translate(x, 0, zt - 0.003), blk); for (let i = 0; i < ns; i++) own(new THREE.CylinderGeometry(0.0022, 0.0022, 0.001, 8).rotateX(Math.PI / 2).translate(x, sy(i, x), zt - 0.0078), chrome); } // the pickups and their pole pieces
    own(new RoundedBoxGeometry(0.03, bass ? 0.08 : 0.07, 0.01, 2, 0.003).translate(xb + 0.006, 0, zt - 0.004), chrome); for (let i = 0; i < ns; i++) own(new RoundedBoxGeometry(0.009, 0.006, 0.006, 1, 0.002).translate(xb, sy(i, xb), zt - 0.011), chrome); // the bridge and its saddles
    if (!bass) own(new RoundedBoxGeometry(0.014, 0.08, 0.01, 2, 0.004).translate(xb + 0.045, 0, zt - 0.004), chrome); // the stop tailpiece
    for (const [x, y] of bass ? [[xb + 0.05, -0.09], [xb + 0.085, -0.075]] : [[xb + 0.05, -0.085], [xb + 0.085, -0.07], [xb + 0.03, -0.12], [xb + 0.065, -0.11]]) { own(new THREE.CylinderGeometry(0.0095, 0.0105, 0.016, 20).rotateX(Math.PI / 2).translate(x, y, zt - 0.008), blk); own(new THREE.CylinderGeometry(0.0095, 0.0095, 0.001, 20).rotateX(Math.PI / 2).translate(x, y, zt - 0.0165), chrome); } // the volume and tone knobs
    if (!bass) { own(new THREE.CylinderGeometry(0.006, 0.007, 0.006, 14).rotateX(Math.PI / 2).translate(-0.12, 0.12, zt - 0.003), chrome); own(new THREE.CylinderGeometry(0.0015, 0.0015, 0.02, 8).rotateX(Math.PI / 2).translate(-0.12, 0.12, zt - 0.012), chrome); } // the pickup selector
    { const s = shp([[xj + 0.02, 0.045], [xj + 0.12, 0.1], [xb - 0.01, 0.12], [xb + 0.03, 0.08], [xb - 0.03, 0.045]]); if (bass) ext(s, zt - 0.0015, 0.0015, cream, 0); } } // a bass's pickguard
  for (const p of ac ? [[0.27, 0], [xj - 0.02, 0]] : [[BODY[0][0], 0], [bass ? -0.265 : -0.21, bass ? 0.135 : 0.14]]) own(new THREE.CylinderGeometry(0.005, 0.006, 0.012, 12).rotateZ(Math.PI / 2).translate(p[0] + Math.sign(p[0]) * 0.004, p[1], 0), chrome); // the strap buttons
  gg.updateMatrix(); if (S.A && typeof drapeOnSkin === 'function' && R && R.torso && R.arms && R.arms[1]) { const hb = (ac ? [xj - 0.02, 0, 0] : [bass ? -0.265 : -0.21, bass ? 0.135 : 0.14, 0]), tb = [ac ? 0.27 : BODY[0][0], 0, 0];
    const kk = S.scale || 1, hzW = guitarHZ(), toB = (v) => new V3(-v.x * kk, v.y * kk, hzW - v.z * kk), toP = (v) => new V3(-v.x / kk, v.y / kk, (hzW - v.z) / kk); // the strap worked out on the body as it stands (+x its left, +z forward), then brought into the guitar's frame
    const P0 = crossBody(), a = toB(new V3(...hb).applyMatrix4(gg.matrix).add(new V3(0, 0, -T / 2 - 0.004))), b = toB(new V3(...tb).applyMatrix4(gg.matrix)), sh = P0.shL, chestZ = A.chestD / 2, backZ = -A.chestD / 2, zc = trunkZ(A, P0, sh);
    const guide = [a, new V3(a.x * 0.45 + sh.x * 0.55, (a.y + sh.y) / 2 + 0.05, chestZ + 0.01), new V3(sh.x * 0.45, sh.y + 0.05, 0.035), new V3(sh.x * 0.45, sh.y + 0.055, -0.025), new V3(sh.x * 0.1 + b.x * 0.35, sh.y * 0.62 + b.y * 0.38, backZ - 0.02), new V3(b.x * 1.1, b.y + 0.08, backZ * 0.3), b]; /* up the chest from the horn, over the left shoulder by the neck, across the back to the right hip and round to the tail */
    if (A.seated) guide.forEach((p, i) => { if (i && i < 6) p.z += zc(p.y); });
    const C = (p) => new V3(0, Math.min(p.y, sh.y - 0.06), zc(Math.min(p.y, sh.y - 0.06))), gn = guide.map((p) => p.clone().sub(C(p)).normalize());
    const dr = drapeOnSkin(guide, gn, 0.05, 0.004, [R.torso, R.neck, R.band, R.arms[1].sh, R.arms[1].up], 80, { fixEnds: true, caps: [{ a: sh.clone(), b: sh.clone().add(new V3(0.02, -0.25, 0)), prof: limbProfiles(A, PERSONAS[S.persona]).arm[1] }] });
    const Q = dr.P, NN = dr.N, n0 = Q.length; for (let pass = 0; pass < 10; pass++) for (let q = 1; q < n0 - 1; q++) { const mid = Q[q - 1].clone().add(Q[q + 1]).multiplyScalar(0.5); const d = mid.clone().sub(Q[q]); const off = d.dot(NN[q]); Q[q].addScaledVector(d, 0.5).addScaledVector(NN[q], Math.max(0, -off) * 0.5); } // smoothed, never pulled into the body
    const P = Q.map(toP), N = NN.map((v) => new V3(-v.x, v.y, -v.z).normalize()), wd = 0.05 / kk / 2, th = 0.003 / kk, pos = [], idx = [], n = P.length; // a flat woven strap, lying on the body
    for (let q = 0; q < n; q++) { const t = P[Math.min(n - 1, q + 1)].clone().sub(P[Math.max(0, q - 1)]).normalize(), nn = N[q], bb = new V3().crossVectors(t, nn).normalize(); for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const w = P[q].clone().addScaledVector(bb, u * wd).addScaledVector(nn, v * th); pos.push(w.x, w.y, w.z); } }
    for (let q = 0; q < n - 1; q++) for (let j = 0; j < 4; j++) { const a0 = q * 4 + j, a1 = q * 4 + (j + 1) % 4; idx.push(a0, a0 + 4, a1, a1, a0 + 4, a1 + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.9, side: THREE.DoubleSide })); m.castShadow = true; m.userData.own = true; m.userData.onBody = true; group.add(m); }
  gg.updateMatrix(); const G = (x, y, z) => new V3(x, y, z).applyMatrix4(gg.matrix), axis = new V3(1, 0, 0).transformDirection(gg.matrix);
  const xl = (fx(2) + fx(3)) / 2; const Dg = (x, y, z) => new V3(x, y, z).transformDirection(gg.matrix); group.userData.inst = { L: { p: G(xl, 0, fz + 0.0005), ax: axis, r: (nw(xl) / 2 + 0.012) / 2, n: Dg(0, 1, -0.15), fy: Dg(0, 0, -1), cx: 0.004, cy: 0.97, curl: [40, 82, 55], tp: G(xl + 0.012, 0.01, fz + 0.031), away: new V3(0.55, 0.45, -0.7) }, /* fretting: the palm under the neck, the fingers up round its edge onto the fingerboard, the thumb on the back */ R: { p: G(ac ? -0.04 : xb - 0.1, 0.01, zt - 0.05) }, up: new V3(0, 1, 0).transformDirection(gg.matrix), rPole: ac ? new V3(-0.75, Hh < 1.45 ? 0.3 : -0.15, Hh < 1.45 ? -0.5 : -0.35) : new V3(-0.45, -0.85, -0.25) }; /* an acoustic's deep body: the elbow over its edge, the forearm laid across it */
}
NEWK.add('guitar'); NEWGEO.guitar = guitarGeo; DETAIL.guitar = [];
/* both hands on an instrument: the left hand's fist round the neck from behind and under it, the thumb behind; the right hand loosely curled over the strings, palm toward them, as holding a pick */
/* where a guitar's player stands: the belly just behind the guitar's back (z = 0), whatever the build */
const guitarLap = (A) => (A.seatTop || 0.45) + 2.3 * A.thighR + 0.2 * (S.scale || 1); // sitting: the body's waist on the thigh
function guitarHZ() { const A = S.A; if (!A || !A.H) return 0.25; const P0 = basePose(A, PP(), 0), y0 = A.seated ? guitarLap(A) - 0.1 : (A.hipY || 0.9 * A.H / 1.72); let f = 0; for (let y = y0 - 0.05; y <= y0 + 0.25; y += 0.03) for (const u of [-0.12, -0.06, 0, 0.06, 0.12]) f = Math.max(f, torsoFrontAt(A, P0, y, u) || 0); return f + (0.006 + (PP().stoop ? 0.026 * Math.min(1, PP().stoop / 10) : 0)) * (S.scale || 1); }
function instHold(HD) {
  product.updateMatrixWorld(true); const u = holder.userData.inst, toH = (v) => human.worldToLocal(holder.localToWorld(v.clone())), o = toH(new V3()), dirH = (v) => toH(v).sub(o).normalize(), k = S.scale;
  const grip = (g, n0, away, curl) => { // a hand round a bar (a neck, a stick): the palm on it facing n0 (as near as the bar allows), the fingers round it, the thumb laid along or across
    const axH = dirH(g.ax), rr = g.r * k; let n = (n0 ? dirH(n0) : new V3(0, 0.45, 0.9)); n.addScaledVector(axH, -n.dot(axH)).normalize(); let y = new V3().crossVectors(axH, n); if (g.fy) { if (y.dot(dirH(g.fy)) < 0) y.negate(); } else { if (y.y < 0 && !g.n) y.negate(); if (g.n && y.dot(new V3(0, 0, 1)) < 0) y.negate(); }
    const F = handFrame(n, y), Z = new V3().crossVectors(F.x, F.y).normalize(), to0 = (v) => new V3(v.dot(F.x), v.dot(F.y), v.dot(Z)), axh = to0(axH).normalize(), c = new V3(HD.palmT / 2 + rr + 0.0015 + (g.cx || 0), (g.cy || 0.6) * HD.palmLen, 0); /* cx: the palm held off the bar (a flute's keys under arched fingers) */
    const sdfP = (x, yy, z) => { const q = new V3(x, yy, z).sub(c); q.addScaledVector(axh, -q.dot(axh)); return q.length() - rr; };
    const f = HD.fingers.map((h) => solveClear({ sdf3: sdfP }, new V3(0, h.y, h.z), UP, FAX, h.L, h.r, curl || [95, 105, 85]));
    const W = toH(g.p).sub(inHand(F, c)), spot = g.tp ? to0(toH(g.tp).sub(W)) : c.clone().add(new V3(0, -0.01, -0.03)); /* tp: where the thumb goes (a flute's thumb key) */
    return { F, W, hp: { f, ...thumbRest(HD, sdfP, f, away, spot) } };
  };
  if (u.bow) { const L = grip(u.L, u.L.n, u.L.away, u.L.curl), R = grip(u.R, u.R.n, u.R.away, u.R.curl); S.plan = { kind: 'inst', side: (s) => (s > 0 ? { ...L, pole: u.L.pole } : { ...R, pole: u.R.pole }) }; return; } // a violin: the left hand round the neck in first position, the right on the bow at the frog, its elbow out
  if (u.sticks) { const L = grip(u.L, u.L.n, new V3(0.4, 0.6, -0.7)), R = grip(u.R, u.R.n, new V3(0.4, 0.6, -0.7)); S.plan = { kind: 'inst', side: (s) => (s > 0 ? { ...L, pole: new V3(0.9, -1, -0.2) } : { ...R, pole: new V3(-0.9, -1, -0.2) }) }; return; } // matched grip on both sticks, the elbows out a little
  const GL = grip(u.L, u.L.n || null, u.L.away || new V3(0.55, 0.45, -0.7)), FL = GL.F, WL = GL.W, hpL = GL.hp;
  const up = dirH(u.up), FR = handFrame(new V3(0, 0, -1), up.clone().negate().add(new V3(0, 0, -0.25))), cR = new V3(HD.palmT / 2 + 0.012, 0.75 * HD.palmLen, 0);
  const hpR = { f: [0, 1, 2, 3].map((i) => [deg(38 + 8 * i), deg(52 + 6 * i), deg(30)]), tm: new V3(0.25, 0.75, -0.6).normalize(), tq: new V3(0.4, 0.2, 0.9).normalize(), t: [deg(18), deg(10)] };
  const WR = toH(u.R.p).sub(inHand(FR, cR));
  S.plan = { kind: 'inst', side: (s) => (s > 0 ? { F: FL, W: WL, hp: hpL, pole: new V3(0.5, -1, -0.15) } : { F: FR, W: WR, hp: hpR, pole: u.rPole || new V3(-0.45, -0.85, -0.25) }) };
}

/* what drums are built from: the shells with their hoops, lugs and rods, cymbals, tripods, poles and clutches */
function drumParts(group) {
  const own = meshIn(group), chrome = new THREE.MeshStandardMaterial({ color: 0xd7dbe0, roughness: 0.16, metalness: 0.95 }), blk = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.5, metalness: 0.3 }), rub = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
  const stand = frameMat(chrome), shell = mats.foam, head = new THREE.MeshStandardMaterial({ color: 0xefeadf, roughness: 0.55 }), headC = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.35 }), bronze = new THREE.MeshStandardMaterial({ color: 0xd8b25a, roughness: 0.32, metalness: 0.45, side: THREE.DoubleSide }), felt = new THREE.MeshStandardMaterial({ color: 0xece6d8, roughness: 0.95 }), wood = new THREE.MeshStandardMaterial({ color: 0xd8b27c, roughness: 0.55 });
  const V = (x, y, z) => new V3(x, y, z);
  const drum = (c, ax, r, d, opt = {}) => { // a shell along ax (the batter head toward +ax), hoops, lugs and rods at both ends
    const g = new THREE.Group(); g.position.copy(c); g.quaternion.setFromUnitVectors(UP, ax.clone().normalize()); group.add(g); const o = meshIn(g);
    o(new THREE.CylinderGeometry(r, r, d - 0.01, 56, 1, true), shell).material.side = THREE.DoubleSide; // the wrapped shell
    o(new THREE.TorusGeometry(r - 0.001, 0.0035, 6, 56).rotateX(Math.PI / 2).translate(0, d / 2 - 0.006, 0), chrome); o(new THREE.TorusGeometry(r - 0.001, 0.0035, 6, 56).rotateX(Math.PI / 2).translate(0, -d / 2 + 0.006, 0), chrome); // the bearing-edge collars
    for (const sy of [1, -1]) { const hy = sy * (d / 2 - 0.002), hd = sy > 0 || !opt.reso ? (sy > 0 && opt.coated !== false ? headC : head) : opt.reso; o(new THREE.CylinderGeometry(r - 0.002, r - 0.002, 0.002, 56).translate(0, hy, 0), hd); // the heads
      if (opt.wood) { o(new THREE.CylinderGeometry(r + 0.012, r + 0.012, 0.024, 56, 1, true).translate(0, hy - sy * 0.004, 0), shell).material.side = THREE.DoubleSide; o(new THREE.TorusGeometry(r + 0.012, 0.003, 6, 56).rotateX(Math.PI / 2).translate(0, hy + sy * 0.008, 0), shell); }
      else { o(new THREE.CylinderGeometry(r + 0.006, r + 0.006, 0.018, 56, 1, true).translate(0, hy - sy * 0.002, 0), chrome).material.side = THREE.DoubleSide; o(new THREE.TorusGeometry(r + 0.006, 0.0038, 8, 56).rotateX(Math.PI / 2).translate(0, hy + sy * 0.007, 0), chrome); } } // the hoops: steel, or wooden on the kick
    const n = opt.lugs || 8; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      if (opt.tube) o(new THREE.CylinderGeometry(0.0055, 0.0055, d - 0.05, 8).translate(ca * (r + 0.012), 0, sa * (r + 0.012)), chrome); // tube lugs, end to end
      else for (const sy of opt.single ? [0] : [1, -1]) o(new RoundedBoxGeometry(0.016, opt.single ? Math.min(0.06, d * 0.4) : 0.034, 0.016, 2, 0.006).translate(ca * (r + 0.008), sy * (d / 2 - 0.045), sa * (r + 0.008)), chrome);
      for (const sy of [1, -1]) if (!(opt.wood && sy < 0 && opt.noRear)) o(new THREE.CylinderGeometry(0.0028, 0.0028, 0.05, 6).translate(ca * (r + 0.012), sy * (d / 2 - 0.022), sa * (r + 0.012)), chrome); } // the tension rods
    return { g, o };
  };
  const cym = (c, r, tilt = [0, 0], thick = 1) => { // a cymbal: bell, bow, edge; on a felt and a wing nut
    const p = [V(0.004, 0.022, 0), V(0.028, 0.02, 0), V(0.036, 0.013, 0), V(0.046, 0.007, 0), V(r * 0.6, 0.0, 0), V(r, -0.012 * r / 0.2, 0)].map((v) => new THREE.Vector2(v.x, v.y)), q = p.map((v) => new THREE.Vector2(v.x, v.y - 0.0016 * thick)).reverse();
    const g = new THREE.Group(); g.position.copy(c); g.rotation.set(tilt[0], 0, tilt[1]); group.add(g); const o = meshIn(g); o(new THREE.LatheGeometry([...p, ...q, p[0]], 64), bronze);
    o(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16).translate(0, 0.028, 0), felt); o(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 8).translate(0, 0.02, 0), chrome); o(new RoundedBoxGeometry(0.03, 0.01, 0.008, 2, 0.003).translate(0, 0.04, 0), blk); return g; };
  const tripod = (x, z, y0, R, a0 = 0) => { own(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 14).translate(x, y0, z), blk); for (let i = 0; i < 3; i++) { const a = a0 + (i * Math.PI * 2) / 3, f = V(x + Math.cos(a) * R, 0.012, z + Math.sin(a) * R); own(cylAt(V(x, y0 - 0.02, z), f, 0.0085), stand); own(new THREE.SphereGeometry(0.014, 12, 8).scale(1.2, 0.8, 1.2).translate(f.x, 0.01, f.z), rub); own(cylAt(V(x, y0 * 0.45, z), V(x + Math.cos(a) * R * 0.55, 0.012 + y0 * 0.0, z + Math.sin(a) * R * 0.55), 0.005), stand); } };
  const pole = (x, z, y0, y1, r = 0.0125) => own(new THREE.CylinderGeometry(r, r, y1 - y0, 14).translate(x, (y0 + y1) / 2, z), stand);
  const clutch = (x, y, z) => { own(new THREE.CylinderGeometry(0.018, 0.018, 0.035, 14).translate(x, y, z), blk); own(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 8).rotateZ(Math.PI / 2).translate(x + 0.028, y, z), blk); own(new THREE.SphereGeometry(0.009, 10, 8).translate(x + 0.045, y, z), blk); };
  return { own, chrome, blk, rub, stand, shell, head, headC, bronze, felt, wood, V, drum, cym, tripod, pole, clutch };
}
/* a five-piece drum kit with its own throne: 22" kick, 14" snare, 10" and 12" toms on the kick, a 16" floor tom, hi-hat, crash and ride on stands; the drummer sits on the throne at the back (z = DRUM.zs), facing -z, sticks in both hands, the right foot on the kick pedal, the left on the hi-hat's */
const DRUM = { zs: -0.25, seat: 0.53, hip: 0.03, fx: { L: 0.27, R: 0.17 }, fz: 0.47, fy: 0.034 };
const drumSit = () => S.source === 'box' && S.look === 'drums' && S.mode === 'use' && S.place === 'floor';
function drumsGeo(group, W, D, H) {
  const { own, chrome, blk, rub, stand, felt, wood, V, drum, cym, tripod, pole, clutch } = drumParts(group), zs = DRUM.zs;
  const pedal = (x, z, rot, beater) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; group.add(g); const o = meshIn(g), fy = DRUM.fy; // a footboard flat under the sole, a heel plate, a base plate, posts and (on the kick) a beater
    o(new RoundedBoxGeometry(0.085, 0.006, 0.31, 2, 0.002).translate(0, 0.003, -0.07), blk); o(new RoundedBoxGeometry(0.075, 0.01, 0.07, 2, 0.003).translate(0, fy - 0.01, 0.04), blk); o(new RoundedBoxGeometry(0.074, 0.008, 0.22, 2, 0.003).translate(0, fy - 0.004, -0.1), stand);
    for (let i = 0; i < 6; i++) o(new THREE.BoxGeometry(0.06, 0.0012, 0.006).translate(0, fy + 0.0006, -0.18 + i * 0.03), blk); o(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 8).translate(0, fy - 0.012, 0.04), stand);
    if (beater) { for (const sx of [-1, 1]) o(new RoundedBoxGeometry(0.014, 0.17, 0.02, 2, 0.004).translate(sx * 0.055, 0.09, -0.235), stand); o(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 12).rotateZ(Math.PI / 2).translate(0, 0.165, -0.235), stand); o(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 20).rotateZ(Math.PI / 2).translate(0.075, 0.165, -0.235), blk); o(cylAt(V(0, 0.165, -0.235), V(0, 0.36, -0.2), 0.0035), chrome); o(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 20).rotateX(Math.PI / 2).rotateX(deg(10)).translate(0, 0.37, -0.205), felt); o(cylAt(V(0, 0.08, -0.215), V(0, 0.2, -0.235), 0.004), blk); }
    else o(cylAt(V(0, fy, -0.2), V(0, 0.11, -0.235), 0.004), blk); return g; };
  // the kick: 22" x 18", lying on its spurs and the front of its hoop, the batter head to the drummer
  const kr = 0.279, kd = 0.457, kz = zs - 0.6 - kd / 2, kx = DRUM.fx.R; drum(V(kx, kr + 0.006, kz), V(0, 0, 1), kr, kd, { wood: true, lugs: 10, reso: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.5 }) });
  own(new THREE.TorusGeometry(0.065, 0.006, 8, 32).translate(kx - 0.12, kr - 0.09, kz - kd / 2 - 0.004), chrome); // the port in the front head
  for (const sx of [-1, 1]) { own(cylAt(V(kx + sx * (kr - 0.02), 0.11, kz - kd / 2 + 0.09), V(kx + sx * (kr + 0.13), 0.012, kz - kd / 2 + 0.14), 0.007), chrome); own(new THREE.SphereGeometry(0.012, 10, 8).translate(kx + sx * (kr + 0.13), 0.01, kz - kd / 2 + 0.14), rub); own(new RoundedBoxGeometry(0.03, 0.045, 0.03, 2, 0.008).translate(kx + sx * (kr + 0.005), 0.11, kz - kd / 2 + 0.09), chrome); } // the spurs
  pedal(kx, zs - 0.6 + 0.22, 0, true); // the kick pedal clamped to the batter hoop
  // the snare: 14" x 5.5", between the knees on its basket stand, tipped a little to the drummer
  const sc = V(-0.05, 0.685, zs - 0.5); { const { o } = drum(sc, V(0, 1, 0.12), 0.178, 0.14, { lugs: 10, single: true }); o(new RoundedBoxGeometry(0.04, 0.05, 0.022, 2, 0.006).translate(0.188, 0, 0), chrome); }
  tripod(sc.x, sc.z + 0.02, 0.26, 0.17, deg(90)); pole(sc.x, sc.z + 0.02, 0.26, sc.y - 0.11, 0.011); clutch(sc.x, 0.42, sc.z + 0.02); for (let i = 0; i < 3; i++) { const a = deg(30) + (i * Math.PI * 2) / 3, e = V(sc.x + Math.cos(a) * 0.15, sc.y - 0.085, sc.z + 0.02 + Math.sin(a) * 0.15); own(cylAt(V(sc.x, sc.y - 0.11, sc.z + 0.02), e, 0.006), stand); own(new THREE.SphereGeometry(0.01, 8, 6).translate(e.x, e.y, e.z), rub); } // the basket's three arms under the bottom hoop
  // the rack toms: 10" and 12" on a post out of the kick, angled in to the drummer
  const post = V(kx, kr * 2 + 0.006, kz + 0.06); own(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 14).translate(post.x, post.y, post.z), chrome); pole(post.x, post.z, post.y, post.y + 0.22, 0.011);
  for (const [r, d, x, ry] of [[0.127, 0.2, -0.16, deg(14)], [0.152, 0.22, 0.17, -deg(14)]]) { const c = V(kx + x, 0.95 + (r - 0.127) * 0.4, kz + 0.02), ax = V(-Math.sin(ry) * 0.2, 1, 0.42).normalize(); drum(c, ax, r, d, { lugs: 6, single: true }); const m = c.clone().addScaledVector(V(Math.sign(x), 0, 0), -(r + 0.01)); own(cylAt(V(post.x, post.y + 0.22, post.z), m, 0.009), stand); own(new THREE.SphereGeometry(0.018, 12, 10).translate(m.x, m.y, m.z), chrome); }
  own(new RoundedBoxGeometry(0.06, 0.04, 0.04, 2, 0.01).translate(post.x, post.y + 0.23, post.z), chrome);
  // the floor tom: 16" x 16" on three legs, by the right knee
  const ft = V(0.52, 0.47, zs - 0.38), fr = 0.203; drum(ft, V(-0.08, 1, 0.12), fr, 0.4, { lugs: 8 }); for (let i = 0; i < 3; i++) { const a = deg(90) + (i * Math.PI * 2) / 3, b = V(ft.x + Math.cos(a) * (fr + 0.02), ft.y + 0.05, ft.z + Math.sin(a) * (fr + 0.02)), f = V(ft.x + Math.cos(a) * (fr + 0.07), 0.012, ft.z + Math.sin(a) * (fr + 0.07)); own(new RoundedBoxGeometry(0.03, 0.045, 0.03, 2, 0.008).translate(b.x, b.y, b.z), chrome); own(cylAt(b, f, 0.0065), chrome); own(new THREE.SphereGeometry(0.012, 10, 8).translate(f.x, 0.01, f.z), rub); }
  // the hi-hat: its pedal under the left foot, the pair of 14" cymbals on the rod over the left of the snare
  const hz = zs - DRUM.fz - 0.2, hx = -DRUM.fx.L - 0.07, hy = 0.94; pedal(-DRUM.fx.L, zs - DRUM.fz + 0.06, deg(8), false); tripod(hx, hz, 0.22, 0.2, deg(90)); pole(hx, hz, 0.12, hy - 0.08, 0.014); clutch(hx, 0.6, hz); own(new THREE.CylinderGeometry(0.0045, 0.0045, hy - 0.5 + 0.09, 8).translate(hx, hy - 0.04, hz), chrome);
  cym(V(hx, hy - 0.06, hz), 0.178, [0, 0], 1.4); cym(V(hx, hy - 0.04, hz), 0.178, [0, 0], 1.2).rotation.x = Math.PI; { const c = V(hx, hy - 0.035, hz); own(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 12).translate(c.x, c.y + 0.03, c.z), blk); } // the bottom cymbal bell up, the top bell down
  // the crash on a boom stand front left, the ride front right
  const cx = -0.52, cz2 = zs - 0.92; tripod(cx, cz2, 0.24, 0.25, deg(-90)); pole(cx, cz2, 0.24, 1.0); clutch(cx, 0.6, cz2); own(new THREE.CylinderGeometry(0.02, 0.02, 0.045, 14).translate(cx, 1.0, cz2), blk); const cc = V(-0.36, 1.26, zs - 0.78); own(cylAt(V(cx, 1.0, cz2), cc.clone().add(V(0, -0.04, 0)), 0.009), stand); cym(cc, 0.203, [deg(16), -deg(10)]);
  const rx = 0.8, rz = zs - 0.72; tripod(rx, rz, 0.24, 0.22, deg(-90)); pole(rx, rz, 0.24, 1.07); clutch(rx, 0.6, rz); own(new THREE.CylinderGeometry(0.02, 0.02, 0.045, 14).translate(rx, 1.07, rz), blk); const rc = V(0.66, 1.16, zs - 0.62); own(cylAt(V(rx, 1.07, rz), rc.clone().add(V(0, -0.04, 0)), 0.009), stand); cym(rc, 0.254, [deg(12), deg(12)], 1.3);
  // the throne: a padded round seat on a tripod with a threaded column
  { const s = DRUM.seat, z = zs; tripod(0, z, 0.2, 0.27, deg(90)); pole(0, z, 0.18, s - 0.09, 0.016); own(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 16).translate(0, s - 0.11, z), blk); own(new THREE.CylinderGeometry(0.15, 0.13, 0.02, 32).translate(0, s - 0.08, z), blk);
    const pad = new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.62 }); own(new THREE.CylinderGeometry(0.17, 0.165, 0.05, 48).translate(0, s - 0.045, z), pad); own(new THREE.SphereGeometry(0.17, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.12, 1).translate(0, s - 0.02, z), pad); own(new THREE.TorusGeometry(0.168, 0.004, 6, 48).rotateX(Math.PI / 2).translate(0, s - 0.02, z), blk); }
  // the sticks, in the hands: tips on the snare head
  const stk = (g, t) => { const ax = t.clone().sub(g).normalize(), b = g.clone().addScaledVector(ax, -0.14), tip = t.clone().addScaledVector(ax, -0.01), own = (geo, m) => { const r = meshIn(group)(geo, m); r.userData.onBody = true; return r; }; own(cylAt(b, tip.clone().addScaledVector(ax, -0.06), 0.0072, 0.0068), wood); own(cylAt(tip.clone().addScaledVector(ax, -0.06), tip, 0.0068, 0.0035), wood); own(new THREE.SphereGeometry(0.0055, 10, 8).scale(1, 1, 1.4).lookAt(ax).translate(tip.x, tip.y, tip.z), wood); return ax; };
  const top = sc.y + 0.075, gR = V(0.11, 0.8, zs - 0.29), tR = V(0.0, top + 0.004, sc.z + 0.02), gL = V(-0.2, 0.8, zs - 0.29), tL = V(-0.1, top + 0.004, sc.z + 0.04);
  const aR = stk(gR, tR), aL = stk(gL, tL);
  group.userData.inst = { sticks: true, L: { p: gL, ax: aL, r: 0.0072, n: V(-0.35, -1, 0.1) }, R: { p: gR, ax: aR, r: 0.0072, n: V(0.35, -1, 0.1) } };
}
NEWK.add('drums'); NEWGEO.drums = drumsGeo; DETAIL.drums = [{ ...FRAME_ROW('chrome'), ko: '스탠드 재질', en: 'Hardware' }];
/* timpani: a pedal drum of 26" (or a pair, 29" and 26") - a bowl with a rolled lip hung in a ring on four struts, the head under a steel hoop with six square-headed rods, a tuning gauge at the rim, the pedal toward the player, wheels under the base. Played standing with a pair of felt mallets a hand's breadth in from the rim */
function timpGeo(group, W, D, H) {
  const { chrome, blk, rub, stand, felt, wood, V } = drumParts(group), head = new THREE.MeshStandardMaterial({ color: 0xddd3bd, roughness: 0.6 }), pair = S.look === 'timpp', mo = (m, o) => Object.assign(m.clone(), o), bowlM = mats.foam;
  const one = (cx, w, d, rot) => { const g = new THREE.Group(); group.add(g); const r = (w - 0.14) / 2, cz = -d + w / 2, own = meshIn(g), A = (n, off = 0) => Array.from({ length: n }, (_, i) => off + (i * Math.PI * 2) / n), P = (a, q, y) => V(Math.sin(a) * q, y, Math.cos(a) * q);
    g.position.set(cx, 0, cz); g.rotation.y = rot; const yr = H - 0.022, dep = Math.min(r * 1.12, H - 0.42), y0 = yr - dep, zf = d - w / 2; // the rim, the bowl's foot, the pedal's front
    { const o = [], t = 0.0025; for (let i = 0; i <= 34; i++) { const a = (i / 34) * Math.PI / 2, q = Math.pow(Math.sin(a), 0.86) * (r - 0.004), y = y0 + dep * (1 - Math.pow(Math.cos(a), 0.94)); o.push([q, y]); } const inn = o.map(([q, y]) => [Math.max(0, q - t), y + t * (1 - q / r)]).reverse(); own(new THREE.LatheGeometry([...o, [r + 0.007, yr - 0.001], [r + 0.009, yr + 0.002], [r + 0.007, yr + 0.004], [r - 0.004, yr + 0.004], ...inn.slice(1)].map((p) => new THREE.Vector2(p[0], p[1])), 96), bowlM); } // the bowl, its lip turned out
    own(new THREE.CylinderGeometry(r + 0.008, r + 0.008, 0.0016, 96).translate(0, yr + 0.0052, 0), head); own(new THREE.TorusGeometry(r + 0.013, 0.0055, 10, 96).rotateX(Math.PI / 2).translate(0, yr + 0.004, 0), head); // the head, on its flesh hoop
    own(new THREE.LatheGeometry([[r + 0.008, yr + 0.009], [r + 0.03, yr + 0.009], [r + 0.03, yr - 0.016], [r + 0.0225, yr - 0.016], [r + 0.0225, yr + 0.002], [r + 0.008, yr + 0.002], [r + 0.008, yr + 0.009]].map((p) => new THREE.Vector2(...p)), 96), stand); // the counterhoop, an angle in section
    const yR = yr - 0.115, rR = r + 0.041; own(new THREE.TorusGeometry(rR, 0.011, 14, 96).rotateX(Math.PI / 2).translate(0, yR, 0), stand); // the ring the bowl hangs in
    for (const a of A(6, Math.PI / 6)) { const e = P(a, r + 0.041, 0), G = (geo, y, m) => own(geo.rotateY(a).translate(e.x, y, e.z), m); // six rods, a lug on the hoop and a claw at the ring
      G(new RoundedBoxGeometry(0.026, 0.014, 0.034, 3, 0.005), yr - 0.004, stand); own(cylAt(V(e.x, yR - 0.03, e.z), V(e.x, yr + 0.012, e.z), 0.0045), chrome); G(new RoundedBoxGeometry(0.0105, 0.016, 0.0105, 2, 0.002), yr + 0.018, chrome); own(new THREE.CylinderGeometry(0.0095, 0.0095, 0.004, 24).translate(e.x, yr + 0.009, e.z), chrome); G(new RoundedBoxGeometry(0.03, 0.04, 0.03, 3, 0.007), yR, stand); own(cylAt(P(a, r - 0.014, yR + 0.01), P(a, rR, yR), 0.008), stand); }
    const yB = 0.155, rB = 0.185, legs = [deg(48), deg(132), deg(228), deg(312)];
    for (const a of legs) { const c = new THREE.CatmullRomCurve3([P(a, rR + 0.012, yR), P(a, rR + 0.006, yR - 0.1), P(a, r * 0.84, y0 + dep * 0.18), P(a, rB + 0.035, yB + 0.075), P(a, rB, yB)]); const pts = c.getPoints(48), N = pts.map((p, i) => { const t = c.getTangentAt(i / 48), o = P(a, 1, 0); return o.addScaledVector(t, -o.dot(t)).normalize(); }); own(stripAlong(pts, N, 0.034, 0.013), stand); own(new RoundedBoxGeometry(0.042, 0.038, 0.034, 4, 0.01).rotateY(a).translate(...P(a, rR + 0.008, yR).toArray()), stand); } // the four struts, flat bars swept in under the bowl
    own(turnG([[0, yB - 0.03], [rB + 0.012, yB - 0.03, 0.008], [rB + 0.016, yB + 0.006, 0.01], [rB - 0.04, yB + 0.018, 0.01], [0.05, yB + 0.024, 0.006], [0.046, yB + 0.06, 0.006], [0, yB + 0.06]], 0, 64), stand); own(cylAt(V(0, yB + 0.05, 0), V(0, y0 + 0.01, 0), 0.0125), chrome); own(turnG([[0, y0 - 0.034], [0.034, y0 - 0.034, 0.004], [0.04, y0 - 0.006, 0.006], [0, y0 + 0.004]], 0, 40), blk); // the base casting, the pull rod up to the spider inside the bowl
    const wh = [[-0.24, -0.24], [0.24, -0.24], [0, 0.17]].map(([x, z]) => [x * (w / 0.8), z * (w / 0.8)]); for (const [x, z] of wh) { const n = Math.hypot(x, z), u = V(x / n, 0, z / n), at = (q, y) => V(u.x * q, y, u.z * q); own(cylAt(at(0.12, yB - 0.012), at(n, 0.112), 0.0155), stand); own(new THREE.SphereGeometry(0.0157, 18, 12).translate(x, 0.112, z), stand); own(cylAt(V(x, 0.112, z), V(x, 0.08, z), 0.009), chrome); own(new RoundedBoxGeometry(0.03, 0.026, 0.046, 3, 0.008).translate(x, 0.074, z), blk); for (const k of [-1, 1]) own(new THREE.CylinderGeometry(0.0375, 0.0375, 0.015, 36).rotateZ(Math.PI / 2).translate(x + k * 0.0155, 0.0375, z), rub); own(cylAt(V(x - 0.024, 0.0375, z), V(x + 0.024, 0.0375, z), 0.007), chrome); } // three swivel wheels on arms
    const pz = zf - 0.012, py = 0.085, pl = 0.27, tilt = deg(17); for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.016, 0.03, pz - 0.05, 3, 0.006).translate(s * 0.066, 0.115, 0.05 + (pz - 0.05) / 2 - 0.03), stand); own(cylAt(V(-0.074, 0.104, pz - pl * 0.6), V(0.074, 0.104, pz - pl * 0.6), 0.008), chrome); // the pedal's two side rails and its pivot
    { const q = new THREE.Group(); q.position.set(0, 0.112, pz - pl * 0.6); q.rotation.x = tilt; g.add(q); const o = meshIn(q); o(new RoundedBoxGeometry(0.1, 0.014, pl, 4, 0.006).translate(0, 0.006, pl * 0.1), stand); o(new RoundedBoxGeometry(0.086, 0.004, pl - 0.03, 3, 0.002).translate(0, 0.0145, pl * 0.1), rub); for (let i = 0; i < 7; i++) o(new RoundedBoxGeometry(0.074, 0.003, 0.006, 2, 0.001).translate(0, 0.0172, pl * 0.1 - 0.1 + i * 0.033), rub); } own(cylAt(V(0, 0.112, pz - pl * 0.6), V(0, yB - 0.03, 0.14), 0.009), stand); /* the link back to the base, whatever the size */ own(new RoundedBoxGeometry(0.05, 0.05, 0.07, 4, 0.012).translate(0, yB - 0.03, pz - pl - 0.05 > 0.08 ? 0.17 : 0.12), stand);
    { const a = deg(-20), c = P(a, r + 0.066, yr + 0.045), G = new THREE.Group(); G.position.copy(c); G.rotation.set(0, a, 0); g.add(G); const o = meshIn(G), arc = (r0, r1, t) => { const sh = new THREE.Shape(); sh.absarc(0, 0, r1, deg(35), deg(145), false); sh.absarc(0, 0, r0, deg(145), deg(35), true); return new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 32 }); }; const tl = new THREE.Group(); tl.rotation.x = -deg(48); G.add(tl); const p = meshIn(tl); p(arc(0.1, 0.128, 0.003).translate(0, -0.1, 0), blk); for (let i = 0; i < 8; i++) { const t = deg(48 + i * 12), x = Math.cos(t) * 0.114, y = Math.sin(t) * 0.114 - 0.1; p(new RoundedBoxGeometry(0.008, 0.013, 0.003, 2, 0.001).rotateZ(t - Math.PI / 2).translate(x, y, 0.0045), chrome); } p(cylAt(V(0, -0.045, 0.006), V(0.028, 0.018, 0.006), 0.0018), mo(blk, { color: new THREE.Color(0xc33a22) })); p(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 20).rotateX(Math.PI / 2).translate(0, -0.045, 0.004), chrome); p(new RoundedBoxGeometry(0.012, 0.075, 0.003, 2, 0.001).translate(0, -0.02, -0.001), stand); own(cylAt(P(a, r + 0.026, yr - 0.012), P(a, r + 0.066, yr - 0.004), 0.006), stand); own(cylAt(P(a, r + 0.066, yr - 0.008), P(a, r + 0.066 + 0.02, yr + 0.012), 0.006), stand); } // the tuning gauge: an arc of note marks and a pointer
    g.updateMatrix(); return { r, top: yr + 0.006, at: (x, z) => V(x, yr + 0.006, z) }; };
  let tL, tR;
  if (pair) { const k = W / 1.72, w2 = 0.88 * k, w1 = 0.8 * k, a = deg(12), x2 = -W / 2 + w2 / 2, x1 = W / 2 - w1 / 2; one(x2, w2, D - 0.05, a); one(x1, w1, D - 0.05, -a); const hit = (cx, w, sx) => { const r = (w - 0.14) / 2 - 0.085, u = V(sx * 0.62, 0, 0.78).normalize(); return V(cx + u.x * r, H - 0.012, -(D - 0.05) + w / 2 + u.z * r); }; tL = hit(x2, w2, 1); tR = hit(x1, w1, -1); }
  else { const o = one(0, W, D, 0), z = -D + W / 2 + o.r - 0.1; tL = V(-0.075, o.top, z); tR = V(0.075, o.top, z); }
  const mal = (t, s) => { const c = t.clone().add(V(0, 0.022, 0)), dir = V(pair ? s * -0.1 : s * 0.3, 0.3, 1).normalize(), gp = c.clone().addScaledVector(dir, 0.27), b = c.clone().addScaledVector(dir, 0.355), ax = dir.clone().negate(), O = (geo, m) => { const q = meshIn(group)(geo, m); q.userData.onBody = true; return q; }; O(cylAt(b, c, 0.0072, 0.0058), wood); O(new THREE.SphereGeometry(0.008, 16, 10).translate(b.x, b.y, b.z), wood); O(turnG([[0, -0.018], [0.012, -0.018, 0.003], [0.0205, -0.008, 0.009], [0.0205, 0.008, 0.009], [0.012, 0.018, 0.003], [0, 0.018]], 0, 32).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, ax)).translate(c.x, c.y, c.z), felt); return { p: gp, ax, r: 0.0072, n: V(s * 0.35, -1, 0.1) }; };
  group.userData.inst = { sticks: true, L: mal(tL, -1), R: mal(tR, 1) };
}
for (const k of ['timp', 'timpp']) { NEWK.add(k); NEWGEO[k] = timpGeo; DETAIL[k] = [{ ...FRAME_ROW('chrome'), ko: '스탠드 재질', en: 'Hardware' }]; }

/* an orchestra music stand: a tilting desk with a lip on a two-part pole and three flat legs, an open score on it whose page turns on Play */
let SCORE_T = null;
const scoreTex = () => { if (SCORE_T) return SCORE_T; const c = document.createElement('canvas'); c.width = 840; c.height = 1188; const x = c.getContext('2d'); x.fillStyle = '#fbf9f3'; x.fillRect(0, 0, 840, 1188); x.strokeStyle = x.fillStyle = '#26262a'; const dy = [4, 5, 6, 5, 3, 2, 4, 1, 3, 5, 7, 6, 4, 2, 3, 4];
  for (let s = 0; s < 9; s++) { const y = 130 + s * 112; x.lineWidth = 1.6; for (let l = 0; l < 5; l++) { x.beginPath(); x.moveTo(70, y + l * 11); x.lineTo(770, y + l * 11); x.stroke(); } for (let b = 0; b <= 4; b++) { x.beginPath(); x.moveTo(70 + b * 175, y); x.lineTo(70 + b * 175, y + 44); x.stroke(); }
    for (let b = 0; b < 4; b++) for (let n = 0; n < 4; n++) { const k = dy[(s * 5 + b * 4 + n * 3) % 16], nx = 70 + b * 175 + 34 + n * 38, ny = y + 44 - k * 5.5; x.save(); x.translate(nx, ny); x.rotate(-0.35); x.beginPath(); x.ellipse(0, 0, 7, 5, 0, 0, 7); x.fill(); x.restore(); x.lineWidth = 2; x.beginPath(); const up = k < 5 ? 1 : -1; x.moveTo(nx + up * 6.4, ny); x.lineTo(nx + up * 6.4, ny - up * 34); x.stroke(); if (n % 2 && (s + b) % 2) { x.lineWidth = 5; x.beginPath(); x.moveTo(nx + up * 6.4, ny - up * 33); x.lineTo(nx + 12, ny - up * 24); x.stroke(); } } }
  SCORE_T = new THREE.CanvasTexture(c); SCORE_T.colorSpace = THREE.SRGBColorSpace; SCORE_T.anisotropy = 8; return SCORE_T; };
function mstandGeo(group, W, D, H) {
  const own = meshIn(group), st = frameMat(mats.foam), blk = darkM(), V = (x, y, z) => new V3(x, y, z), cz = -D / 2, dh = Math.min(0.34, W * 0.66), a = deg(90 - dv('mtilt')), py = H - dh * 0.5 * Math.cos(a), R = Math.min(W, D) / 2 - 0.015;
  const y0 = 0.19, y1 = Math.min(py - 0.1, 0.66); // the hub over the legs, the top of the outer pole
  for (let i = 0; i < 3; i++) { const t = deg(90) + (i * Math.PI * 2) / 3, c = Math.cos(t), s = Math.sin(t), C = new THREE.CatmullRomCurve3([V(c * 0.012, y0, cz + s * 0.012), V(c * 0.05, y0 - 0.03, cz + s * 0.05), V(c * R * 0.62, 0.052, cz + s * R * 0.62), V(c * R, 0.012, cz + s * R)]), P = C.getPoints(40), N = P.map((p, k) => { const q = C.getTangentAt(k / 40); return V(-q.y * c, Math.hypot(q.x, q.z), -q.y * s).normalize(); }); own(stripAlong(P, N, 0.026, 0.005), st); own(new RoundedBoxGeometry(0.036, 0.014, 0.034, 3, 0.005).rotateY(-t).translate(c * (R - 0.004), 0.007, cz + s * (R - 0.004)), blk); }
  own(turnG([[0, y0 - 0.075], [0.017, y0 - 0.075, 0.003], [0.02, y0 + 0.02, 0.004], [0, y0 + 0.02]], cz, 36), st); own(cylAt(V(0, y0, cz), V(0, y1, cz), 0.0127), st); // the hub, the outer pole
  own(turnG([[0, y1 - 0.03], [0.0165, y1 - 0.03, 0.003], [0.0185, y1 + 0.02, 0.005], [0, y1 + 0.02]], cz, 36), blk); own(cylAt(V(0, y1, cz), V(0, py - 0.012, cz), 0.0085), satinM()); // the friction clutch, the inner pole
  own(new THREE.CylinderGeometry(0.0125, 0.0125, 0.075, 28).rotateZ(Math.PI / 2).translate(0, py - 0.012, cz), blk); own(new RoundedBoxGeometry(0.026, 0.05, 0.026, 3, 0.006).translate(0, py - 0.03, cz), blk); // the tilt joint at the top of the pole
  const g = new THREE.Group(); g.position.set(0, py - 0.012, cz); g.rotation.x = -a; group.add(g); const o = meshIn(g), z0 = 0.0145, lip = 0.05, rs = 0.018;
  { const s = new THREE.Shape(rrOut(W - 0.001, dh - 0.001, rs).map((p) => new THREE.Vector2(p[0], p[1]))); o(new THREE.ExtrudeGeometry(s, { depth: 0.0012, bevelEnabled: true, bevelSize: 0.0005, bevelThickness: 0.0005, bevelSegments: 3 }).translate(0, 0, z0), mats.foam); } // the desk
  o(new RoundedBoxGeometry(W - 0.03, 0.0022, lip, 2, 0.001).translate(0, -dh / 2 + 0.004, z0 + lip / 2), mats.foam); o(new RoundedBoxGeometry(W - 0.03, 0.012, 0.0022, 2, 0.001).translate(0, -dh / 2 + 0.009, z0 + lip - 0.001), mats.foam); // the lip and its turned-up edge
  for (const s of [-1, 1]) o(new RoundedBoxGeometry(0.014, 0.12, 0.016, 2, 0.004).translate(s * 0.045, 0, z0 - 0.0075), blk); o(new RoundedBoxGeometry(0.1, 0.018, 0.012, 2, 0.004).translate(0, 0, z0 - 0.0055), blk); // the bracket behind it
  const pw = Math.min(0.21, W * 0.47), ph = Math.min(0.297, dh - 0.02), zc = z0 + 0.0022, yc = -dh / 2 + 0.0055 + ph / 2, ui = userImgMat('sign', pw * 2, ph), sm = ui || new THREE.MeshStandardMaterial({ map: scoreTex(), roughness: 0.9 }), edge = new THREE.MeshStandardMaterial({ color: 0xefece2, roughness: 0.95 });
  const sheet = (sx, k0, k1, lift) => { const n = 14, pos = [], uv = [], ix = []; for (let j = 0; j <= 1; j++) for (let i = 0; i <= n; i++) { const t = i / n, bow = lift * Math.max(0, Math.sin(Math.min(1, t * 1.05) * Math.PI)) ** 0.8; pos.push(sx * t * pw, yc + (j - 0.5) * ph, zc + 0.0015 + bow); uv.push(k0 + (k1 - k0) * t, j); } for (let i = 0; i < n; i++) { const p = i, q = i + n + 1; sx > 0 ? ix.push(p, p + 1, q + 1, p, q + 1, q) : ix.push(p, q + 1, p + 1, p, q, q + 1); } const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.setIndex(ix); m.computeVertexNormals(); return m; };
  o(new THREE.BoxGeometry(pw * 2, ph, 0.0022).translate(0, yc, zc + 0.0002), edge); for (const s of [-1, 1]) { o(ui ? sheet(s, 0.5, s < 0 ? 0 : 1, 0.005) : sheet(s, s < 0 ? 1 : 0, s < 0 ? 0 : 1, 0.005), sm); } // the block of pages, the open pages bowed off the fold
  const pg = new THREE.Group(); pg.position.set(0, 0, zc + 0.0016); g.add(pg); const back = new THREE.MeshStandardMaterial({ map: scoreTex(), roughness: 0.9 }), pm = meshIn(pg), f = sheet(1, 0, 1, 0.005).translate(0, 0, -zc - 0.0012), b = sheet(-1, 1, 0, 0.005).rotateY(Math.PI).translate(0, 0, zc + 0.0012); const m1 = pm(f, back), m2 = pm(b, back); m1.visible = m2.visible = false;
  group.userData.canopy = { dur: 1.6, set: (e) => { m1.visible = m2.visible = e > 0.001 && e < 0.999; pg.rotation.y = -Math.PI * e; pg.position.z = zc + 0.0016 + 0.004 * Math.sin(Math.PI * e); } }; // Play: the right-hand page turns over
}
NEWK.add('mstand'); NEWGEO.mstand = mstandGeo; DETAIL.mstand = [FRAME_ROW('black'), DR('mtilt', '보면대 기울기', 'Desk angle', 30, 90, 65, 1, '°')];

/* the bowed strings: a full-size (4/4) violin played at the left shoulder (body 356 mm, 595 mm overall, 328 mm from nut to bridge), and a full-size cello played seated (body 755 mm, about 1.23 m without the endpin, 695 mm string length).
   Both built from one pattern in their own frame (x from the end button toward the scroll, y toward the bass-string side, z out of the top), then set on the body as it stands or sits */
const BOWED = {
  violin: { K: 1, L: 0.356, rib: 0.031, arch: 0.0155, archB: 0.014, br: 0.161, nut: 0.489, fbEnd: 0.219, fbW: [0.0235, 0.042], rise: 0.02, slope: 0.105, neckD: 0.0175, KH: 1, brW: 0.041, brH: 0.0305, sp: [0.0055, 0.0113], tail: [0.02, 0.128, 0.024, 0.041], sr: [0.00013, 0.0003, 0.00034, 0.0004], fine: [0] },
  cello: { K: 2.121, L: 0.755, rib: 0.118, arch: 0.024, archB: 0.02, br: 0.355, nut: 1.05, fbEnd: 0.47, fbW: [0.031, 0.07], rise: 0.02, slope: 0.1875, neckD: 0.028, KH: 1.7, brW: 0.09, brH: 0.081, sp: [0.0082, 0.0155], tail: [0.045, 0.27, 0.042, 0.078], sr: [0.0005, 0.00058, 0.0007, 0.00085], fine: [0, 1, 2, 3] },
};
const VIOL = { hz: 0.32, yaw: 44, pitch: 5, roll: 26, bowAt: 0.32 }; // where the player stands (from the instrument's frame origin), how the violin lies: out forward-left, the scroll a little up, the top rolled toward the bow
const CELLO = { zs: 0.05, seat: 0.46, hip: -0.06, fx: 0.3, fz: { L: 0.46, R: 0.4 }, back: 26, left: 12, turn: -10, kneeT: 0.3, bowAt: 0.3 }; // the chair's middle, its seat height, the hips forward on it, the feet apart either side of the cello; how it leans: back onto the chest, its neck out by the left of the head, the top turned a little toward the bow
const violHalf = (() => { // the outline's half-width along a violin's body (its corners as sharp points), from the classic pattern's proportions; a cello's is the same pattern grown
  const seg = (P) => new THREE.CatmullRomCurve3(P.map(([x, y]) => new V3(x, y, 0)), false, 'centripetal').getPoints(60).map((p) => [p.x, p.y]);
  const pts = [...seg([[0, 0], [0.006, 0.05], [0.025, 0.085], [0.06, 0.103], [0.1, 0.104], [0.135, 0.095], [0.156, 0.087]]), ...seg([[0.156, 0.087], [0.163, 0.07], [0.19, 0.057], [0.218, 0.065], [0.226, 0.081]]), ...seg([[0.226, 0.081], [0.236, 0.079], [0.26, 0.082], [0.29, 0.085], [0.325, 0.072], [0.348, 0.042], [0.356, 0]])];
  return (x) => { if (x <= 0 || x >= 0.356) return 0; for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return b > a ? ya + (yb - ya) * (x - a) / (b - a) : yb; } return 0; };
})();
const bwHalf = (P, x) => P.K * violHalf(x / P.K);
const bwTop = (P, x, y) => { const w = bwHalf(P, x), v = w > 1e-4 ? clamp(Math.abs(y) / w, 0, 1) : 1, g = Math.pow(Math.max(0, Math.sin(Math.PI * clamp(x / P.L, 0, 1))), 0.55), f = Math.pow(1 - v * v, 0.85); return P.rib / 2 + P.arch * g * f; }; // the top's arching: highest along the middle, easing out to the edge
const bwFb = (P, x) => P.rib / 2 + P.rise + (P.L - x) * P.slope; // the fingerboard's top along the neck, rising toward the bridge (the neck's projection)
/* the instrument itself (body, neck, fingerboard, pegbox and scroll, bridge, tailpiece, strings) into group vg; returns what the fittings and the bow are set from */
function bowedBody(vg, P) {
  const body = mats.foam, ebony = new THREE.MeshStandardMaterial({ color: 0x121012, roughness: 0.35 }), maple = new THREE.MeshStandardMaterial({ color: 0xe6cfa4, roughness: 0.6 }), wire = new THREE.MeshStandardMaterial({ color: 0xcfd2d6, metalness: 0.9, roughness: 0.3 }), silver = new THREE.MeshStandardMaterial({ color: 0xdfe2e6, metalness: 1, roughness: 0.18, envMap: mats.metal.envMap || null }), pearl = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.25 }), dark = new THREE.MeshStandardMaterial({ color: 0x0b0908, roughness: 0.8 });
  const own = meshIn(vg), L = P.L, rb = P.rib / 2, K = P.K, KH = P.KH, sK = Math.sqrt(K), top = (x, y) => bwTop(P, x, y), half = (x) => bwHalf(P, x), fb = (x) => bwFb(P, x);
  const grid = (fz, xs, nv, flip) => { const pos = [], idx = []; for (const x of xs) { const w = half(x); for (let j = 0; j <= nv; j++) { const y = w * (-1 + 2 * j / nv); pos.push(x, y, fz(x, y)); } } for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; if (flip) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const xs = [...new Set([...Array.from({ length: 81 }, (_, i) => +(L * (1 - Math.cos(Math.PI * i / 80)) / 2).toFixed(5)), +(0.156 * K).toFixed(5), +(0.226 * K).toFixed(5)])].sort((a, b) => a - b);
  const zB = (x, y) => -(rb + P.archB * (top(x, y) - rb) / P.arch);
  own(grid(top, xs, 28, false), body); own(grid(zB, xs, 28, true), body); // the arched top and back
  { const ring = [...xs.map((x) => [x, half(x)]), ...xs.slice().reverse().map((x) => [x, -half(x)])], pos = [], idx = [], n = ring.length; ring.forEach(([x, y]) => pos.push(x, y, -rb, x, y, rb)); for (let i = 0; i < n; i++) { const a = 2 * i, b = 2 * ((i + 1) % n); idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, body); // the ribs
    const edge = (z, inset, r, m) => { const P2 = [...xs.slice(1, -1).map((x) => new V3(x, Math.max(0, half(x) - inset), 0)), ...xs.slice(1, -1).reverse().map((x) => new V3(x, -Math.max(0, half(x) - inset), 0))].filter((p) => Math.abs(p.y) > 0.004 * K || p.x > inset && p.x < L - inset); P2.forEach((p) => (p.z = z(p.x, p.y))); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P2, true, 'centripetal'), 320, r, 6, true), m); };
    edge(() => rb, 0, 0.0022 * sK, body); edge(() => -rb, 0, 0.0022 * sK, body); // the plates' rounded edges, standing just proud of the ribs
    edge((x, y) => top(x, y) + 0.0002, 0.0045 * sK, 0.0006 * sK, dark); edge((x, y) => zB(x, y) - 0.0002, 0.0045 * sK, 0.0006 * sK, dark); } // the purfling inlaid round both plates
  for (const s of [-1, 1]) { const F = [[0.199, 0.026], [0.19, 0.03], [0.178, 0.035], [0.162, 0.039], [0.146, 0.041], [0.134, 0.044], [0.126, 0.047]].map(([x, y]) => new V3(x * K, s * y * K, top(x * K, s * y * K) - 0.0004)); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(F), 40, 0.0017 * sK, 6, false), dark); for (const p of [F[0], F[F.length - 1]]) own(new THREE.SphereGeometry(0.0032 * sK, 12, 8).scale(1, 1, 0.35).translate(p.x, p.y, p.z + 0.0003), dark); own(new THREE.BoxGeometry(0.0012 * sK, 0.006 * sK, 0.001).translate(0.162 * K, s * 0.039 * K, top(0.162 * K, s * 0.039 * K) + 0.0002), dark); } // the f-holes, their round eyes and the notches at the bridge
  const loft = (st, sec, m) => { const pos = [], idx = []; const S0 = st.map((x) => sec(x)), n = S0[0].length; st.forEach((x, i) => S0[i].forEach(([y, z]) => pos.push(x, y, z))); for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); } for (const [i, f] of [[0, 1], [st.length - 1, 0]]) { const c = pos.length / 3; const cy = S0[i].reduce((q, p) => q + p[0], 0) / n, cz = S0[i].reduce((q, p) => q + p[1], 0) / n; pos.push(st[i], cy, cz); for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; if (f) idx.push(c, b, a); else idx.push(c, a, b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return own(outward(g), m); };
  const fbLen = P.nut - P.fbEnd, fbW = (x) => P.fbW[0] + (P.fbW[1] - P.fbW[0]) * clamp((P.nut - x) / fbLen, 0, 1), tk = 0.0062 * sK, NE = Array.from({ length: 16 }, (_, i) => L - 0.012 * K + (P.nut + 0.002 - (L - 0.012 * K)) * i / 15);
  loft(NE, (x) => { const a = fbW(x) / 2 - 0.0004, zc = fb(x) - tk, b = P.neckD + (zc + rb - P.neckD) * smooth01(clamp((L + 0.016 * K - x) / (0.026 * K), 0, 1)); return Array.from({ length: 14 }, (_, j) => { const t = Math.PI * j / 13; return [a * Math.cos(t), zc - b * Math.sin(t)]; }); }, body); // the neck, its heel swelling down onto the back's button
  loft(Array.from({ length: 12 }, (_, i) => P.fbEnd + fbLen * i / 11), (x) => { const w = fbW(x) / 2, z0 = fb(x), rr = 0.042 * K; return [...Array.from({ length: 9 }, (_, j) => { const y = w * (1 - 2 * j / 8); return [y, z0 - y * y / (2 * rr)]; }), [-w, z0 - 0.011 * sK], [w, z0 - 0.011 * sK]]; }, ebony); // the ebony fingerboard, its top rounded across
  own(new THREE.BoxGeometry(0.0035 * sK, P.fbW[0], 0.004 * sK).translate(P.nut + 0.0018 * sK, 0, fb(P.nut) - 0.0012 * sK), ebony); // the nut
  const pegX = [0.01, 0.024, 0.038, 0.053].map((v) => P.nut + v * KH);
  { const x0 = P.nut + 0.003 * KH, x1 = P.nut + 0.073 * KH, zt0 = fb(P.nut) - 0.001 * KH, PB = Array.from({ length: 10 }, (_, i) => x0 + (x1 - x0) * i / 9), zt = (x) => zt0 - (x - x0) * 0.08, hb = (x) => (0.03 + (x - x0) / KH * 0.05) * KH, wb = (x) => (0.0118 - (x - x0) / KH * 0.025) * KH; // the pegbox, dropping away a little from the neck's line
    loft(PB, (x) => [[wb(x), zt(x)], [-wb(x), zt(x)], [-wb(x) - 0.0004 * KH, zt(x) - hb(x) * 0.5], [-wb(x) + 0.002 * KH, zt(x) - hb(x)], [wb(x) - 0.002 * KH, zt(x) - hb(x)], [wb(x) + 0.0004 * KH, zt(x) - hb(x) * 0.5]], body);
    own(new RoundedBoxGeometry(x1 - x0 - 0.01 * KH, 2 * wb((x0 + x1) / 2) - 0.006 * KH, 0.003 * KH, 1, 0.001 * KH).rotateY(0.08).translate((x0 + x1) / 2, 0, zt((x0 + x1) / 2) + 0.0006 * KH), dark); // its open well
    const sx = P.nut + 0.088 * KH, sz = zt(x1) - 0.012 * KH; own(new THREE.CylinderGeometry(0.0178 * KH, 0.0178 * KH, 0.0236 * KH, 32).translate(sx, 0, sz), body); own(new RoundedBoxGeometry(0.03 * KH, 0.019 * KH, 0.026 * KH, 2, 0.006 * KH).translate(x1 + 0.004 * KH, 0, sz + 0.002 * KH), body); // the scroll's volute, grown out of the pegbox
    for (const s of [-1, 1]) { const SP = Array.from({ length: 48 }, (_, i) => { const t = i / 47, r = 0.0165 * KH * (1 - 0.78 * t), th = 2.4 * Math.PI * t - Math.PI / 2; return new V3(sx + r * Math.cos(th), s * 0.0119 * KH, sz + r * Math.sin(th)); }); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(SP), 96, 0.0016 * KH, 6, false), body); own(new THREE.SphereGeometry(0.0034 * KH, 12, 8).translate(SP[47].x, s * 0.0118 * KH, SP[47].z), body); } // its spiral turns carved on each face, to the eye
    pegX.forEach((px, i) => { const s = i % 2 ? 1 : -1, pz = zt(px) - hb(px) * 0.45, w = wb(px); own(new THREE.CylinderGeometry(0.0034 * KH, 0.0028 * KH, 2 * w + 0.01 * KH, 12).rotateX(Math.PI / 2).translate(px, 0, pz), ebony); own(new THREE.CylinderGeometry(0.0045 * KH, 0.0045 * KH, 0.004 * KH, 14).rotateX(Math.PI / 2).translate(px, s * (w + 0.006 * KH), pz), ebony); own(new THREE.SphereGeometry(0.0105 * KH, 16, 10).scale(0.62, 0.42, 1).translate(px, s * (w + 0.019 * KH), pz), ebony); own(new THREE.SphereGeometry(0.0022 * KH, 8, 6).translate(px, s * (w + 0.008 * KH), pz), pearl); }); // the pegs, turned out to alternate sides, their collars and pearl dots
    var pegZ = (px) => zt(px) - hb(px) * 0.45; }
  const bz = top(P.br, 0.017 * K) - 0.0004, bx = P.brW / 0.041, by = P.brH / 0.0305, crown = 0.004 * by / (P.brW / 2) ** 2;
  { const s = new THREE.Shape(); s.moveTo(-0.0205, 0); s.lineTo(-0.012, 0); s.quadraticCurveTo(0, 0.009, 0.012, 0); s.lineTo(0.0205, 0); s.quadraticCurveTo(0.017, 0.006, 0.0165, 0.013); s.quadraticCurveTo(0.0215, 0.019, 0.0205, 0.0265); s.quadraticCurveTo(0, 0.0317, -0.0205, 0.0265); s.quadraticCurveTo(-0.0215, 0.019, -0.0165, 0.013); s.quadraticCurveTo(-0.017, 0.006, -0.0205, 0);
    const hole = new THREE.Path(); hole.absarc(0, 0.017, 0.0032, 0, Math.PI * 2, false); s.holes.push(hole); const dp = 0.0028 * sK; own(new THREE.ExtrudeGeometry(s, { depth: dp / Math.max(bx, by), bevelEnabled: true, bevelThickness: 0.0004, bevelSize: 0.0003, bevelSegments: 1, curveSegments: 16 }).scale(bx, by, Math.max(bx, by)).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(P.br - dp / 2, 0, bz), maple); } // the maple bridge, its heart cut out
  const zn = fb(P.nut) + 0.0011 * sK, strZ = (x, y) => { const zb = bz + P.brH - crown * y * y; return zb + (zn - zb) * (x - P.br) / (P.nut - P.br); }, sY = (i, x) => (i - 1.5) * (P.sp[0] + (P.sp[1] - P.sp[0]) * (P.nut - x) / (P.nut - P.br)); // the four strings, the bass one on the +y side
  const [t0x, t1x, w0, w1] = P.tail, tpk = Math.pow(K, 0.7);
  { const tp = new THREE.Shape(); tp.moveTo(t0x, -w0 / 2); tp.quadraticCurveTo(t0x - 0.003 * K, 0, t0x, w0 / 2); tp.lineTo(t1x, w1 / 2); tp.quadraticCurveTo(t1x + 0.006 * K, 0, t1x, -w1 / 2); tp.closePath(); const tb = 0.0015 * sK, tg = new THREE.ExtrudeGeometry(tp, { depth: 0.005 * sK, bevelEnabled: true, bevelThickness: tb, bevelSize: tb, bevelSegments: 3, curveSegments: 12 }); const t0 = top(t0x, 0) + 0.007 * tpk, t1 = top(t1x, 0) + 0.006 * tpk, ang = Math.atan2(t1 - t0, t1x - t0x); tg.translate(-t0x, 0, 0).rotateY(-ang).translate(t0x, 0, t0); own(tg, ebony); // the tailpiece, raised over the top
    var tz = (x) => t0 + (x - t0x) * Math.tan(ang) + 0.005 * sK + 2 * tb;
    for (const i of P.fine) { const fx = t1x - 0.011 * K, fy = (i - 1.5) * 0.0085 * Math.pow(K, 0.8); own(new THREE.BoxGeometry(0.008 * sK, 0.006 * sK, 0.006 * sK).translate(fx, fy, tz(fx) + 0.002 * sK), silver); own(new THREE.CylinderGeometry(0.0018 * sK, 0.0018 * sK, 0.009 * sK, 8).rotateX(Math.PI / 2).translate(fx - 0.004 * sK, fy, tz(fx) + 0.006 * sK), silver); } // the fine tuners
    own(cylAt(new V3(t0x, 0, t0 + 0.002 * sK), new V3(0.001, 0, rb + 0.003 * sK), 0.0013 * sK), dark); own(new RoundedBoxGeometry(0.004 * sK, 0.03 * K, 0.006 * sK, 1, 0.0015 * sK).translate(0.002 * sK, 0, rb + 0.0015 * sK), ebony); own(new THREE.CylinderGeometry(0.0035 * sK, 0.0045 * sK, 0.008 * sK, 12).rotateZ(Math.PI / 2).translate(-0.004 * sK, 0, 0), ebony); // the tail gut over the saddle to the end button
    for (let i = 0; i < 4; i++) { const r = P.sr[i], nP = new V3(P.nut, sY(i, P.nut), zn), bP = new V3(P.br, sY(i, P.br), strZ(P.br, sY(i, P.br))), tP = new V3(t1x - 0.002 * K, (i - 1.5) * 0.0085 * Math.pow(K, 0.8), tz(t1x)); const m = i === 0 && K === 1 ? silver : wire; own(cylAt(tP, bP, Math.max(0.00026, r)), m); own(cylAt(bP, nP, Math.max(0.00026, r)), m); const px = pegX[[1, 2, 0, 3][i]]; own(cylAt(nP, new V3(px, 0, pegZ(px)), Math.max(0.0003, r * 0.8)), wire); } } // the strings: tailpiece, over the bridge's crown, along the board to the nut and down into the pegbox
  return { own, top, zB, fb, strZ, sY, rb, mats: { ebony, silver, pearl, dark } };
}
/* a bow across the strings at x = cx, the frog toward -y (sg = 1) or +y (sg = -1), touching at `at` along the hair from the frog; T: the stick's length to the tip, its heft */
function bowedBow(own, cx, hz, sg, at, T, heft, M) {
  const hair = new THREE.MeshStandardMaterial({ color: 0xf3efe2, roughness: 0.9 }), stick = new THREE.MeshStandardMaterial({ color: 0x5a2a16, roughness: 0.4 }), fh = 0.0165 * heft, camb = (s) => fh - 0.0095 * heft * Math.sin(Math.PI * clamp(s / T, 0, 1)) - 0.0035 * heft * (s / T), Y = (s) => sg * (s - at);
  const bown = (g, m) => { const mm = own(g, m); mm.userData.onBody = true; return mm; };
  bown(new THREE.BoxGeometry(0.0012, T - 0.05, 0.0095 * heft).rotateY(Math.PI / 2).translate(cx, Y((T + 0.04) / 2), hz), hair); // the hair, a flat ribbon
  { const n = 90, PS = Array.from({ length: 30 }, (_, i) => { const s = -0.045 + (T + 0.05) * i / 29; return new V3(cx, Y(s), hz + camb(Math.max(0, s))); }); const cv = new THREE.CatmullRomCurve3(PS), g = new THREE.TubeGeometry(cv, n, 1, 8, false), p = g.attributes.position, c = cv.getPoints(n); for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / 9), q = c[Math.min(n, ring)], r = (0.0043 - 0.0016 * (ring / n)) * heft; p.setXYZ(i, q.x + (p.getX(i) - q.x) * r, q.y + (p.getY(i) - q.y) * r, q.z + (p.getZ(i) - q.z) * r); } g.computeVertexNormals(); bown(g, stick); } // the stick, tapering, its camber down toward the hair
  bown(new RoundedBoxGeometry(0.011 * heft, 0.045 * heft, fh, 2, 0.003).translate(cx, Y(0.0225 * heft), hz + fh / 2 + 0.0002), M.ebony); bown(new THREE.CylinderGeometry(0.0062 * heft, 0.0062 * heft, 0.004, 14).translate(cx, Y(0.046 * heft), hz + 0.003 * heft), M.silver); for (const s of [-1, 1]) bown(new THREE.CylinderGeometry(0.0032 * heft, 0.0032 * heft, 0.0008, 14).rotateZ(Math.PI / 2).translate(cx + s * 0.0058 * heft, Y(0.02 * heft), hz + fh * 0.55), M.pearl); // the frog, its ferrule and pearl eyes
  bown(new THREE.CylinderGeometry(0.0046 * heft, 0.0046 * heft, 0.016, 12).translate(cx, Y(-0.037), hz + camb(0)), M.silver); bown(new THREE.CylinderGeometry(0.0048 * heft, 0.0048 * heft, 0.018, 12).translate(cx, Y(0.058), hz + camb(0.058)), M.dark); bown(new THREE.CylinderGeometry(0.0046 * heft, 0.0046 * heft, 0.05, 12).translate(cx, Y(0.092), hz + camb(0.092)), M.silver); // the screw button, the leather thumb grip, the silver winding
  bown(new RoundedBoxGeometry(0.008 * heft, 0.016, camb(T) + 0.004, 1, 0.002).translate(cx, Y(T - 0.004), hz + camb(T) / 2), stick); bown(new THREE.BoxGeometry(0.0084 * heft, 0.003, camb(T) + 0.003).translate(cx, Y(T + 0.004), hz + camb(T) / 2), M.pearl); // the head and its ivory-white tip plate
  return { grip: new V3(cx, Y(0.07), hz + camb(0.07)), ax: new V3(0, sg, 0) };
}
/* how the violin lies on the player (body frame, +x the left, +z forward): its axes and the end button, the chinrest's dish just under the jaw */
function violFrame() {
  const A = S.A, P0 = crossBody(), k = S.scale || 1, a = deg(VIOL.yaw), e = deg(VIOL.pitch), d = new V3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a));
  let n = new V3(0, 1, 0).addScaledVector(d, -d.y).normalize(); n.applyAxisAngle(d, deg(VIOL.roll));
  const yv = new V3().crossVectors(n, d).normalize(); n = new V3().crossVectors(d, yv).normalize();
  const hH = A.headH, ms = []; R.head.traverse((o) => { if (o.isMesh) ms.push(o); }); human.updateMatrixWorld(true);
  const J0 = P0.headCenter.clone().addScaledVector(new V3(1, 0, 0), 0.3 * hH).addScaledVector(P0.headFwd, 0.12 * hH), from = J0.clone().addScaledVector(P0.neckDir, -0.75 * hH), rc = new THREE.Raycaster(); // the underside of the jaw, left of the chin: a ray up into it from below
  rc.set(human.localToWorld(from.clone()), P0.neckDir.clone().transformDirection(human.matrixWorld)); rc.far = 0.5; const h = rc.intersectObjects(ms, false)[0], J = h ? human.worldToLocal(h.point.clone()) : J0.addScaledVector(P0.neckDir, -0.5 * hH);
  const C = new V3(0.042, 0.05, BOWED.violin.rib / 2 + 0.03), O = J.clone().addScaledVector(n, -0.0015).sub(d.clone().multiplyScalar(C.x)).sub(yv.clone().multiplyScalar(C.y)).sub(n.clone().multiplyScalar(C.z));
  return { d, yv, n, O, k, hz: VIOL.hz * k };
}
/* how the cello stands for the seated player: the endpin out on the floor between the feet, the back's top edge on the chest, the neck out by the left of the head */
function celloFrame() {
  const A = S.A, k = S.scale || 1, P = BOWED.cello, th = deg(CELLO.back), ph = deg(CELLO.left), a = new V3(Math.sin(ph), Math.cos(ph) * Math.cos(th), -Math.cos(ph) * Math.sin(th)).normalize();
  let n = new V3(0, 0, 1).addScaledVector(a, -a.z).normalize(); n.applyAxisAngle(a, deg(CELLO.turn));
  const yv = new V3().crossVectors(n, a).normalize(); n = new V3().crossVectors(a, yv).normalize();
  const yk = CELLO.seat * k + 0.055 * A.H - 0.1 * A.H / 1.72, Cl = new V3(P.L - 0.04, 0, zBack(P, P.L - 0.04)), O = new V3(0, yk - CELLO.kneeT * a.y, 0); O.x = -CELLO.kneeT * a.x; // the knees at the lower bout's upper part, the cello between them
  O.z = Math.max(A.chestD, A.waistD || 0) / 2 + 0.012 - (a.z * Cl.x + n.z * Cl.z); // its back's top edge on the front of the body
  return { d: a, yv, n, O, k, hz: (CELLO.zs + CELLO.hip) * k };
}
const zBack = (P, x) => -(P.rib / 2 + P.archB * (bwTop(P, x, 0) - P.rib / 2) / P.arch) - 0.004;
/* the body frame put into the product's: the player stood (or sat) at hz, turned to face -z */
function bowedPlace(vg, F) { const kk = F.k, toP = (v) => new V3(-v.x / kk, v.y / kk, (F.hz - v.z) / kk), dP = (v) => new V3(-v.x, v.y, -v.z); vg.applyMatrix4(new THREE.Matrix4().makeBasis(dP(F.d), dP(F.yv), dP(F.n)).scale(new V3(1 / kk, 1 / kk, 1 / kk)).setPosition(toP(F.O))); vg.updateMatrix(); return { G: (x, y, z) => new V3(x, y, z).applyMatrix4(vg.matrix), Dv: (x, y, z) => new V3(x, y, z).transformDirection(vg.matrix) }; }
function violinGeo(group, W, D, H) {
  const P = BOWED.violin, vg = new THREE.Group(); group.add(vg); const B = bowedBody(vg, P), own = B.own, pad = new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.85 }), rb = B.rb;
  { const cr = new THREE.LatheGeometry([[0, 0.0045], [0.016, 0.0048], [0.026, 0.0068], [0.033, 0.0105], [0.0355, 0.0115], [0.037, 0.0095], [0.036, 0.004], [0.031, 0.0008], [0, 0]].map(([r, h]) => new THREE.Vector2(r, h)), 36).rotateX(Math.PI / 2).scale(0.9, 1.35, 1), cx = 0.038, cy = 0.05, cz = P.rib / 2 + 0.019; own(outward(cr.translate(cx, cy, cz)), B.mats.ebony); for (const y of [0.03, 0.072]) { own(cylAt(new V3(0.016, y, cz + 0.001), new V3(0.004, y, rb + 0.004), 0.004, 0.005), B.mats.ebony); own(new THREE.CylinderGeometry(0.0028, 0.0028, 0.034, 10).rotateX(Math.PI / 2).translate(-0.0035, y, 0), B.mats.silver); } } // the chinrest, cupped, left of the tailpiece and over the edge; its feet and the barrels clamping the rib
  const F = S.A && R && R.head && R.torso ? violFrame() : null; let zr = -0.05; // the shoulder rest's pad brought down onto the shoulder as it stands (its feet adjust)
  if (F) { const ms = []; for (const g of [R.torso, R.neck, R.arms && R.arms[1] && R.arms[1].sh, R.arms && R.arms[1] && R.arms[1].up]) if (g) g.traverse((o) => { if (o.isMesh) ms.push(o); }); const rc = new THREE.Raycaster(); let best = null; for (const [x, y] of [[0.06, 0.03], [0.075, 0], [0.09, -0.03]]) { const p = F.O.clone().addScaledVector(F.d, x).addScaledVector(F.yv, y).addScaledVector(F.n, -0.02); rc.set(human.localToWorld(p.clone()), F.n.clone().negate().transformDirection(human.matrixWorld)); rc.far = 0.2; const h = rc.intersectObjects(ms, false)[0]; if (h) best = best == null ? h.distance : Math.min(best, h.distance); } if (best != null) zr = clamp(-0.02 - best + 0.006, -0.085, -0.04); }
  { const SR = [new V3(0.035, 0.104, B.zB(0.035, 0.09) - 0.004), new V3(0.06, 0.04, zr + 0.003), new V3(0.09, -0.04, zr), new V3(0.122, -0.098, B.zB(0.122, -0.09) - 0.004)]; own(ribbonAlong(SR.slice().reverse(), 0.05, 0.012, new V3(0, 0, -1), new V3(0, 0, -1), 48), pad); for (const p of [SR[0], SR[3]]) { own(cylAt(p, p.clone().add(new V3(0, 0, 0.006)), 0.005), pad); own(new THREE.SphereGeometry(0.0055, 10, 8).scale(1, 1, 0.6).translate(p.x, p.y, p.z + 0.007), B.mats.dark); } } // the shoulder rest across the lower bout's back, its rubber feet on the edges
  const cx = 0.19, hz = B.strZ(cx, 0) + 0.0008, bw = bowedBow(own, cx, hz, 1, VIOL.bowAt, 0.66, 1, B.mats); // the bow (onBody: off in the thumbnail)
  if (F) { const { G, Dv } = bowedPlace(vg, F); const xl = 0.462;
    group.userData.inst = { bow: true, L: { p: G(xl, 0, B.fb(xl) - 0.0125), ax: Dv(1, 0, 0), r: 0.0135, n: Dv(0, 0.72, 0.7), fy: Dv(0, 0, 1), curl: [70, 85, 60], away: new V3(0.55, 0.45, -0.7), pole: new V3(-0.25, -1, 0.15) }, R: { p: G(bw.grip.x, bw.grip.y, bw.grip.z), ax: Dv(0, 1, 0), r: 0.0055, n: Dv(0, 0, -1), fy: Dv(1, 0, -0.4), curl: [60, 70, 50], cy: 1.02, away: new V3(0.3, 0.7, -0.6), pole: new V3(-1, -0.7, -0.25) } };
  }
}
NEWK.add('violin'); NEWGEO.violin = violinGeo; DETAIL.violin = [];
const celloSit = () => S.source === 'box' && S.look === 'cello' && S.mode === 'use' && S.place === 'floor';
function celloGeo(group, W, D, H) {
  const P = BOWED.cello, vg = new THREE.Group(); group.add(vg); const B = bowedBody(vg, P), own = B.own;
  const cx = 0.41, hz = B.strZ(cx, 0) + 0.001, bw = bowedBow(own, cx, hz, -1, CELLO.bowAt, 0.62, 1.12, B.mats); // the bow, its frog toward the player's right
  const F = S.A ? celloFrame() : null, pinT = F ? F.O.y / Math.max(0.3, F.d.y) : 0.3; // the endpin, run out from the end button to the floor
  own(new THREE.CylinderGeometry(0.009, 0.011, 0.03, 16).rotateZ(Math.PI / 2).translate(-0.012, 0, 0), B.mats.ebony); own(new THREE.CylinderGeometry(0.005, 0.005, 0.006, 12).rotateZ(Math.PI / 2).translate(-0.03, 0, 0), B.mats.silver); // its collet and screw
  own(cylAt(new V3(-0.025, 0, 0), new V3(-pinT + 0.012, 0, 0), 0.0045), B.mats.silver); own(new THREE.ConeGeometry(0.0045, 0.014, 10).rotateZ(Math.PI / 2).translate(-pinT + 0.006, 0, 0), B.mats.silver);
  const frame = frameMat(new THREE.MeshStandardMaterial({ color: 0x1d1d20, metalness: 0.4, roughness: 0.45 })), fab = new THREE.MeshStandardMaterial({ color: 0x232326, roughness: 0.95 }), cg0 = meshIn(group), cg = (g, m) => { const mm = cg0(g, m); mm.userData.onBody = true; return mm; }, /* the player's chair (off in the thumbnail) */ zs = CELLO.zs, st = CELLO.seat; // an orchestra chair: a flat padded seat, four steel legs, a low curved back
  cg(new RoundedBoxGeometry(0.44, 0.05, 0.42, 3, 0.02).translate(0, st - 0.025, zs), fab); cg(new THREE.BoxGeometry(0.42, 0.012, 0.4).translate(0, st - 0.055, zs), frame);
  for (const [x, z] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) { cg(cylAt(new V3(x * 1.08, 0.012, zs + z * 1.08), new V3(x, st - 0.06, zs + z), 0.011, 0.012), frame); cg(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 12).translate(x * 1.08, 0.006, zs + z * 1.08), fab); }
  for (const x of [-0.17, 0.17]) cg(cylAt(new V3(x, st - 0.06, zs + 0.19), new V3(x, st + 0.36, zs + 0.24), 0.011), frame); cg(new RoundedBoxGeometry(0.42, 0.2, 0.025, 3, 0.01).translate(0, st + 0.29, zs + 0.235), fab); // the back
  if (F) { const { G, Dv } = bowedPlace(vg, F); const xl = P.nut - 0.09;
    group.userData.inst = { bow: true, L: { p: G(xl, 0, B.fb(xl) - 0.019), ax: Dv(1, 0, 0), r: 0.02, n: Dv(0, 0.75, 0.66), fy: Dv(0, 0, 1), curl: [70, 85, 60], away: new V3(0.55, 0.45, -0.7), pole: new V3(1, -0.2, 0.05) }, R: { p: G(bw.grip.x, bw.grip.y, bw.grip.z), ax: Dv(0, -1, 0), r: 0.006, n: Dv(-1, 0, 0), fy: Dv(0, 0, 1), curl: [60, 70, 50], cy: 1.02, away: new V3(0.3, 0.7, -0.6), pole: new V3(-1, -0.8, 0.1) } };
    const tip = G(-pinT, 0, 0); cg(new THREE.CylinderGeometry(0.04, 0.045, 0.01, 28).translate(tip.x, 0.005, tip.z), B.mats.dark); // a rock stop on the floor under the endpin's point
  }
}
NEWK.add('cello'); NEWGEO.cello = celloGeo; DETAIL.cello = [{ ...FRAME_ROW('black'), ko: '의자 프레임', en: 'Chair frame' }];

/* a concert flute (Boehm system, C foot, open-hole "French" keys): 670 mm overall, a 19 mm tube in three joints (head, body, foot); the lip plate under the lower lip, the flute out to the player's right, a little forward and down, the keys turned up
   frame: x from the crown end along the axis to the foot, z up through the keys, y out away from the player */
const FLUTE = { hz: 0.3, yaw: 14, droop: 9, roll: 14, emb: 0.048, r: 0.0095, fz: 0.004, fy: 0.009 };
const fluteAt = (x, a, rad) => new V3(x, rad * Math.sin(deg(a)), rad * Math.cos(deg(a))); // a point on a ring round the axis: a from the top (the keys) toward the far side
function fluteFrame() {
  const P0 = crossBody(), k = S.scale || 1, a = deg(FLUTE.yaw), e = deg(FLUTE.droop), d = new V3(-Math.cos(e) * Math.cos(a), -Math.sin(e), Math.cos(e) * Math.sin(a));
  let n = new V3(0, 1, 0).addScaledVector(d, -d.y).normalize(); n.applyAxisAngle(d, -deg(FLUTE.roll)); // up, turned a little toward the player
  if (n.z > 0) n.applyAxisAngle(d, 2 * deg(FLUTE.roll));
  const yv = new V3().crossVectors(n, d).normalize(); n = new V3().crossVectors(d, yv).normalize();
  const fwd = P0.headFwd.clone(), lip = mouthPoint(P0), E = lip.addScaledVector(n, -(FLUTE.r + 0.0046)).addScaledVector(fwd, FLUTE.fz).addScaledVector(P0.neckDir, FLUTE.fy); // the embouchure hole's rim just under the lower lip, the plate on the chin
  return { d, yv, n, O: E.sub(d.clone().multiplyScalar(FLUTE.emb)), k, hz: FLUTE.hz * k };
}
function fluteGeo(group, W, D, H) {
  const fg = new THREE.Group(); group.add(fg); const own = meshIn(fg), r = FLUTE.r, body = mats.foam, X = (x0, x1, r0, r1 = r0, seg = 32) => cylAt(new V3(x0, 0, 0), new V3(x1, 0, 0), r0, r1, seg);
  const silver = new THREE.MeshStandardMaterial({ color: 0xdfe1e6, metalness: 1, roughness: 0.2, envMap: mats.metal.envMap || null }), steel = new THREE.MeshStandardMaterial({ color: 0xc4c7cc, metalness: 1, roughness: 0.32, envMap: mats.metal.envMap || null }), pad = new THREE.MeshStandardMaterial({ color: 0xece4cf, roughness: 0.9 }), hole = new THREE.MeshBasicMaterial({ color: 0x0b0b0c });
  const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([q, y]) => new THREE.Vector2(q, y)), seg);
  const alongX = (g) => g.rotateZ(-Math.PI / 2); // a lathe's y onto the flute's axis
  /* the tube: the head joint a little narrower at the crown (its parabolic bore shows outside as a slight taper), the body and the foot straight, a ferrule at each joint */
  own(X(0, 0.2, r - 0.0007, r - 0.0001), body); own(X(0.2, 0.535, r), body); own(X(0.535, 0.664, r), body);
  own(alongX(lathe([[0, -0.0145], [0.0035, -0.0143], [0.0068, -0.0134], [0.0088, -0.012], [0.0102, -0.0102], [0.0104, -0.0094], [0.0104, -0.002], [0.0098, -0.0012], [0.0093, 0]])), silver); // the crown, a domed cap
  own(new THREE.TorusGeometry(0.0103, 0.0006, 8, 32).rotateY(Math.PI / 2).translate(-0.0096, 0, 0), silver);
  for (const [x0, x1] of [[0.192, 0.214], [0.522, 0.544]]) { own(X(x0, x1, 0.0106), silver); for (const x of [x0 + 0.0015, x1 - 0.0015]) own(new THREE.TorusGeometry(0.0106, 0.0007, 8, 32).rotateY(Math.PI / 2).translate(x, 0, 0), silver); } // the sockets: the head's into the body, the body's into the foot
  own(X(0.656, 0.67, 0.0104), silver); own(new THREE.TorusGeometry(0.0104, 0.0007, 8, 32).rotateY(Math.PI / 2).translate(0.669, 0, 0), silver); // the foot's end ring
  /* the lip plate: an oval saddle over the embouchure hole, wider than the tube, curved across it; the riser (chimney) under it down into the tube */
  { const sh = new THREE.Shape(); sh.absellipse(0, -0.001, 0.0148, 0.0128, 0, Math.PI * 2, false, 0); const ho = new THREE.Path(); ho.absellipse(0, 0, 0.0049, 0.0059, 0, Math.PI * 2, true, 0); sh.holes.push(ho);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.0012, bevelEnabled: true, bevelThickness: 0.0004, bevelSize: 0.0005, bevelSegments: 2, curveSegments: 40 }), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) + r + 0.0034 - (y * y) / (2 * 0.026)); } g.computeVertexNormals(); own(g.translate(FLUTE.emb, 0, 0), silver);
    const rs = new THREE.CylinderGeometry(1, 1, 1, 32, 1, true).rotateX(Math.PI / 2).scale(0.0057, 0.0067, r * 0.5 + 0.0036).translate(FLUTE.emb, 0, r * 0.75 + 0.0018), mr = own(rs, silver); mr.material = silver.clone(); mr.material.side = THREE.DoubleSide;
    own(new THREE.CircleGeometry(1, 32).scale(0.0049, 0.0059, 1).translate(FLUTE.emb, 0, r + 0.0004), hole); }
  /* keys: cups (open-hole rings where the fingers stop the hole, closed elsewhere) on padded seats over their tone holes, each on an arm from the rod along the far side; the posts carry the rods */
  const cup = (x, a, R, open, h0 = 0.0016) => { const ri = open ? 0.0026 : 0, top = 0.003, pts = open ? [[ri, top - 0.0008], [ri + 0.0006, top], [R - 0.0013, top + 0.0002], [R - 0.0003, top - 0.0004], [R, top - 0.0016], [R - 0.0004, 0]] : [[0, top + 0.0005], [R * 0.5, top + 0.0003], [R - 0.0013, top], [R - 0.0003, top - 0.0005], [R, top - 0.0016], [R - 0.0004, 0]];
    const t = (g) => g.rotateX(-deg(a)).translate(x, 0, 0), base = r + h0;
    own(t(lathe(pts.map(([q, y]) => [q, y + base]), 28)), silver); own(t(new THREE.CylinderGeometry(R - 0.0006, R - 0.0006, h0 + 0.0006, 24).rotateX(Math.PI / 2).translate(0, 0, r + h0 / 2 - 0.0001)), pad);
    if (open) own(t(new THREE.CircleGeometry(ri + 0.0002, 20).translate(0, 0, r + 0.0004)), hole); };
  const rod = (x0, x1, a = 62, rad = r + 0.0058) => { own(cylAt(fluteAt(x0, a, rad), fluteAt(x1, a, rad), 0.0016, 0.0016, 12), steel); for (const x of [x0, x1]) own(new THREE.SphereGeometry(0.0021, 12, 8).translate(...fluteAt(x, a, rad).toArray()), steel); };
  const post = (x, a = 62) => { own(cylAt(fluteAt(x, a, r - 0.001), fluteAt(x, a, r + 0.006), 0.0019, 0.0016, 12), silver); own(new THREE.SphereGeometry(0.0026, 12, 8).translate(...fluteAt(x, a, r + 0.0064).toArray()), silver); own(cylAt(fluteAt(x - 0.003, a, r - 0.0004), fluteAt(x + 0.003, a, r - 0.0004), 0.0032, 0.0032, 16).scale(1, 0.6, 0.6), silver); };
  const arm = (x, a, xr = x, ar = 62) => own(ribbonAlong([fluteAt(xr, ar, r + 0.0058), fluteAt((x + xr) / 2, (a + ar) / 2 + 6, r + 0.0062), fluteAt(x, a + 30, r + 0.0048)], 0.0032, 0.0012, fluteAt(0, ar, 1), fluteAt(0, a, 1), 8), silver);
  const K = [ // [x, angle, cup radius, open-hole]: the trill and C# keys, L1-L3 (C, A, G), the G# (left little finger), F#, R1-R3 (F, E, D), the D# (right little finger), the foot's C# and C
    [0.252, 8, 0.0062, false], [0.274, 0, 0.0084, false], [0.305, 0, 0.0084, true], [0.336, 0, 0.0084, true], [0.354, 66, 0.0074, false], [0.373, 0, 0.0084, false],
    [0.408, 0, 0.0084, true], [0.44, 0, 0.0084, true], [0.472, 0, 0.0084, true], [0.505, -58, 0.0078, false], [0.583, -6, 0.0086, false], [0.621, -6, 0.0086, false]];
  K.forEach(([x, a, R, o]) => { cup(x, a, R, o); if (Math.abs(a) < 30) arm(x, a); });
  rod(0.246, 0.498); rod(0.548, 0.64); for (const x of [0.246, 0.36, 0.39, 0.498, 0.548, 0.64]) post(x);
  own(cylAt(fluteAt(0.354, 66, r + 0.006), fluteAt(0.346, 98, r + 0.007), 0.0015, 0.0015, 10), silver); own(new THREE.BoxGeometry(0.012, 0.0016, 0.007).translate(0, 0, r + 0.0075).rotateX(-deg(104)).translate(0.343, 0, 0), silver); // the G# touch for the left little finger, out on the far side
  own(cylAt(fluteAt(0.505, -58, r + 0.006), fluteAt(0.49, -36, r + 0.0075), 0.0015, 0.0015, 10), silver); own(new THREE.BoxGeometry(0.013, 0.0016, 0.0085).translate(0, 0, r + 0.0082).rotateX(deg(34)).translate(0.488, 0, 0), silver); // the D# touch for the right little finger, on the near side
  for (const [x, w] of [[0.552, 0.012], [0.566, 0.011]]) { own(cylAt(fluteAt(x - w / 2, -64, r + 0.0062), fluteAt(x + w / 2, -64, r + 0.0062), 0.0021, 0.0021, 14), silver); } // the foot's C# and C rollers by the little finger
  own(new THREE.BoxGeometry(0.014, 0.0016, 0.0075).translate(0, 0, r + 0.0034).rotateX(deg(-146)).translate(0.27, 0, 0), silver); own(new THREE.BoxGeometry(0.011, 0.0016, 0.0062).translate(0, 0, r + 0.0042).rotateX(deg(-128)).translate(0.284, 0, 0), silver); // the B and Bb thumb keys under the tube, for the left thumb
  own(new THREE.CylinderGeometry(0.0036, 0.0036, 0.0016, 18).translate(0, r + 0.0012, 0).rotateX(Math.PI).rotateX(deg(-12)).translate(0.42, 0, 0), silver); // a thumb rest, the right thumb under the body between R1 and R2
  const F = S.A && R && R.head && R.torso ? fluteFrame() : null;
  if (F) { const { G, Dv } = bowedPlace(fg, F);
    group.userData.inst = { bow: true, L: { p: G(0.302, 0, 0), ax: Dv(1, 0, 0), r: 0.0145, n: Dv(0, -1, -0.5), fy: Dv(0, 0, 1), curl: [40, 95, 60], cx: 0.024, cy: 1.0, tp: G(...fluteAt(0.276, -165, FLUTE.r + 0.017).toArray()), away: new V3(0.3, 0.6, -0.7), pole: new V3(0.3, -1, -0.1) }, R: { p: G(0.44, 0, 0), ax: Dv(1, 0, 0), r: 0.0145, n: Dv(0, 1, -0.5), fy: Dv(0, 0, 1), curl: [42, 100, 62], cx: 0.02, cy: 1.0, tp: G(...fluteAt(0.42, -160, FLUTE.r + 0.017).toArray()), away: new V3(0.3, 0.6, -0.7), pole: new V3(-1, -0.6, 0) } };
  } else { fg.rotation.set(0, 0, 0); fg.position.set(-0.335, 0.02, 0); } // no player: the flute laid along the product's width
}
NEWK.add('flute'); NEWGEO.flute = fluteGeo; DETAIL.flute = [];

/* a Bb trumpet played standing: the mouthpiece at the lips, the horn straight out in front, its bell a little down. Built along +x from the mouthpiece's rim (z up,
   +y the player's left): the leadpipe out to the main tuning slide's crook and back under to the three piston valves, the bell tube from the valves round its
   crook by the player and out beside the leadpipe to a 123 mm bell; first and third valve slides, finger buttons on top, a ring on the third slide.
   The left hand wraps the valve casings from the left, the right hand's fingertips are on the buttons, its thumb under the leadpipe */
const TRUMP = { hz: 0.32, droop: 8, len: 0.48, bell: 0.0615, vx: [0.165, 0.19, 0.215], vy: 0, vz: -0.03, vr: 0.0085 };
function trumpetFrame() {
  const P0 = crossBody(), k = S.scale || 1, e = deg(TRUMP.droop), fwd = P0.headFwd.clone().setY(0).normalize(), d = fwd.clone().multiplyScalar(Math.cos(e)).add(new V3(0, -Math.sin(e), 0)).normalize();
  let n = new V3(0, 1, 0).addScaledVector(d, -d.y).normalize(); const yv = new V3().crossVectors(n, d).normalize(); n = new V3().crossVectors(d, yv).normalize();
  const lip = mouthPoint(P0).addScaledVector(P0.headFwd, 0.004);
  return { d, yv, n, O: lip, k, hz: TRUMP.hz * k };
}
function trumpetGeo(group, W, D, H) {
  const tg = new THREE.Group(); group.add(tg); const own = meshIn(tg), T = TRUMP, rr = 0.0058;
  const shiny = new THREE.MeshStandardMaterial({ color: mats.foam.color, metalness: 0.75, roughness: 0.22, envMap: mats.metal.envMap || null }), pearl = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.25 }), silver = steel;
  const tube = (pts, r = rr, m = shiny) => own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), false, 'catmullrom', 0.2), Math.max(24, pts.length * 14), r, 14), m);
  { const lp = [[0.0035, 0], [0.0125, 0], [0.0135, -0.003], [0.0115, -0.01], [0.008, -0.018], [0.0042, -0.026], [0.0046, -0.06], [0.005, -0.088]].map(([r, x]) => new THREE.Vector2(r, -x)); own(new THREE.LatheGeometry(lp, 28).rotateZ(-Math.PI / 2), silver); } // the mouthpiece: its rim at the lips, the cup, the shank
  const ly = -0.012, lz = 0.004, by = 0.026, bz = -0.004, tz = -0.066;
  tube([[0.085, 0, 0], [0.16, ly * 0.6, lz], [0.3, ly, lz], [0.39, ly, lz]], 0.0052); // the leadpipe, out over the valves
  tube([[0.39, ly, lz], [0.415, ly, lz - 0.012], [0.422, ly, (lz + tz) / 2], [0.415, ly, tz + 0.012], [0.39, ly, tz]]); // the main tuning slide's crook, out front
  tube([[0.39, ly, tz], [0.3, ly, tz], [0.24, ly * 0.5, tz + 0.004], [T.vx[2] + 0.004, 0, T.vz - 0.03]]); // back under to the third valve
  for (const x of T.vx) { own(new THREE.CylinderGeometry(T.vr, T.vr, 0.1, 24).rotateX(Math.PI / 2).translate(x, T.vy, T.vz), shiny); // the valve casings, upright
    own(new THREE.CylinderGeometry(T.vr + 0.0012, T.vr + 0.0012, 0.008, 24).rotateX(Math.PI / 2).translate(x, T.vy, T.vz + 0.05), shiny); own(new THREE.CylinderGeometry(T.vr + 0.0012, T.vr + 0.0012, 0.01, 24).rotateX(Math.PI / 2).translate(x, T.vy, T.vz - 0.052), shiny); // their top and bottom caps
    own(new THREE.CylinderGeometry(0.0022, 0.0022, 0.026, 10).rotateX(Math.PI / 2).translate(x, T.vy, T.vz + 0.067), silver); own(new THREE.CylinderGeometry(0.0078, 0.0078, 0.004, 24).rotateX(Math.PI / 2).translate(x, T.vy, T.vz + 0.082), pearl); } // the stems and pearl finger buttons
  tube([[T.vx[0], 0, T.vz - 0.04], [T.vx[0] + 0.01, by * 0.6, T.vz - 0.05], [T.vx[0] + 0.06, by * 0.9, T.vz - 0.05], [T.vx[0] + 0.075, by * 0.9, T.vz - 0.03], [T.vx[0] + 0.06, by * 0.9, T.vz - 0.012], [T.vx[0] + 0.012, by * 0.6, T.vz - 0.015], [T.vx[0], 0, T.vz - 0.022]], 0.005); // the first valve slide, out to the left
  tube([[T.vx[2], 0, T.vz - 0.04], [T.vx[2] - 0.012, -0.022, T.vz - 0.055], [T.vx[2] - 0.06, -0.026, T.vz - 0.055], [T.vx[2] - 0.075, -0.026, T.vz - 0.035], [T.vx[2] - 0.06, -0.026, T.vz - 0.018], [T.vx[2] - 0.012, -0.022, T.vz - 0.02], [T.vx[2], 0, T.vz - 0.024]], 0.005); // the third valve slide, back toward the player
  own(new THREE.TorusGeometry(0.009, 0.0018, 8, 20).rotateY(Math.PI / 2).translate(T.vx[2] - 0.072, -0.034, T.vz - 0.036), shiny); // its finger ring
  tube([[T.vx[0] - 0.004, 0, T.vz + 0.03], [0.12, by * 0.4, T.vz + 0.03], [0.08, by, bz - 0.01], [0.075, by, bz + 0.004], [0.095, by, bz + 0.012], [0.16, by, bz + 0.012], [0.3, by, bz + 0.008]], 0.0058); // out of the first valve, round the bell's crook by the player, and forward
  { const bp = []; for (let i = 0; i <= 24; i++) { const t = i / 24, x = 0.3 + t * (T.len - 0.3), r = 0.0062 + (T.bell - 0.0062) * Math.pow(t, 3.2); bp.push(new THREE.Vector2(r, x)); } bp.push(new THREE.Vector2(T.bell + 0.002, T.len + 0.001)); bp.push(new THREE.Vector2(T.bell - 0.002, T.len - 0.002));
    own(new THREE.LatheGeometry(bp, 48).rotateZ(-Math.PI / 2).translate(0, by, bz + 0.008), new THREE.MeshStandardMaterial({ color: mats.foam.color, metalness: 0.75, roughness: 0.22, envMap: mats.metal.envMap || null, side: THREE.DoubleSide })); } // the bell
  for (const x of [0.26, 0.37]) own(new THREE.CylinderGeometry(0.0022, 0.0022, Math.hypot(by - ly, bz - lz) + 0.004, 8).rotateX(Math.atan2(bz - lz, by - ly) - Math.PI / 2 + Math.PI).translate(x, (ly + by) / 2, (lz + bz) / 2 + 0.004), silver); // braces between bell tube and leadpipe
  for (const x of [0.32, 0.4]) own(new THREE.CylinderGeometry(0.0018, 0.0018, Math.abs(tz - lz), 8).rotateX(Math.PI / 2).translate(x - 0.03, ly, (lz + tz) / 2), silver); // and down to the tuning slide
  const F = S.A && R && R.head && R.torso ? trumpetFrame() : null;
  if (F) { const { G, Dv } = bowedPlace(tg, F);
    group.userData.inst = { bow: true,
      L: { p: G(T.vx[1], 0.004, T.vz - 0.006), ax: Dv(0, 0, 1), r: 0.026, n: Dv(0, -1, 0), fy: Dv(1, 0, 0), curl: [70, 85, 60], cy: 0.55, away: new V3(0.4, 0.4, -0.8), pole: new V3(0.6, -1, -0.1) },
      R: { p: G(T.vx[1], -0.004, T.vz + 0.068), ax: Dv(1, 0, 0), r: 0.012, n: Dv(0, 1, 0.15), fy: Dv(0, 0, 1), curl: [50, 85, 55], cx: 0.008, cy: 1.0, tp: G(T.vx[0] - 0.008, ly, lz - 0.008), away: new V3(0.3, 0.6, -0.7), pole: new V3(-0.8, -1, 0) } };
  } else { tg.position.set(-0.24, 0.07, 0); } // no player: laid along the product's width
}
NEWK.add('trumpet'); NEWGEO.trumpet = trumpetGeo; DETAIL.trumpet = [];

/* an alto saxophone played standing, hung on a neck strap: the mouthpiece in the mouth, the neck curving forward and down into the body, the body hanging a
   little to the player's right with its bottom back, the bow at the bottom and the bell tube rising in front to a bell that opens forward and up. Built with
   x down the body from the mouthpiece's tip, z forward (away from the player), y to the player's left. The left hand round the upper stack, the right round
   the lower, the right thumb under its hook; pearl key touches down the front, the octave key under the left thumb, big pads and guards on the bell side */
const SAX = { hz: 0.3, tilt: 16, lean: 10 };
function saxFrame() {
  const P0 = crossBody(), k = S.scale || 1, fwd = P0.headFwd.clone().setY(0).normalize(); // right: −x in the body frame
  const sat = S.A.seated; // sitting: swung out in front, its bow clear over the lap
  let d = new V3(0, -1, 0).addScaledVector(new V3(-1, 0, 0), Math.tan(deg(sat ? 6 : SAX.tilt))).addScaledVector(fwd, Math.tan(deg(sat ? 40 : -SAX.lean))).normalize();
  let n = fwd.clone().addScaledVector(d, -fwd.dot(d)).normalize(); const yv = new V3().crossVectors(n, d).normalize(); n = new V3().crossVectors(d, yv).normalize();
  const lip = mouthPoint(P0).addScaledVector(P0.headFwd, 0.006).addScaledVector(P0.neckDir, -0.004);
  return { d, yv, n, O: lip, k, hz: SAX.hz * k, P0 };
}
function saxGeo(group, W, D, H) {
  const sg = new THREE.Group(); group.add(sg); const own = meshIn(sg), shiny = new THREE.MeshStandardMaterial({ color: mats.foam.color, metalness: 0.75, roughness: 0.22, envMap: mats.metal.envMap || null, side: THREE.DoubleSide }), pearl = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.25 }), black = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.45 });
  const bz = 0.075, top = 0.13, bot = 0.56, r0 = 0.011, r1 = 0.034, fz = bz + 0.085; // the body's line (z), where it starts and ends, its radius; the bell tube's line
  { const mp = []; for (let i = 0; i <= 10; i++) { const t = i / 10; mp.push(new THREE.Vector2(0.006 + 0.004 * Math.sin(Math.PI * Math.min(1, t * 1.6) / 2), t * 0.07)); } own(new THREE.LatheGeometry(mp, 24).rotateZ(-Math.PI / 2).rotateY(-deg(52)), black); // the mouthpiece, its tip at the lips, angled down and forward
    own(new THREE.CylinderGeometry(0.0104, 0.0104, 0.012, 20).rotateZ(Math.PI / 2).translate(0.045, 0, 0).applyMatrix4(new THREE.Matrix4().makeRotationY(-deg(52))), steel); } // the ligature
  const mEnd = new V3(0.07 * Math.cos(deg(52)), 0, 0.07 * Math.sin(deg(52)));
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([mEnd, new V3(mEnd.x + 0.025, 0, mEnd.z + 0.02), new V3(0.09, 0, bz + 0.004), new V3(top, 0, bz)]), 30, 0.0085, 14), shiny); // the neck
  own(new THREE.TorusGeometry(0.004, 0.0012, 6, 14).rotateY(Math.PI / 2).translate(0.075, 0, bz + 0.012), shiny); // the octave key's ring on the neck
  { const bp = []; for (let i = 0; i <= 16; i++) { const t = i / 16; bp.push(new THREE.Vector2(r0 + (r1 - r0) * t, top + (bot - top) * t)); } own(new THREE.LatheGeometry(bp, 32).rotateZ(-Math.PI / 2).translate(0, 0, bz), shiny); } // the conical body
  { const c = new THREE.CatmullRomCurve3([new V3(bot - 0.002, 0, bz), new V3(bot + 0.04, 0, bz + 0.006), new V3(bot + 0.06, 0, (bz + fz) / 2), new V3(bot + 0.04, 0, fz - 0.006), new V3(bot - 0.002, 0, fz)]); own(new THREE.TubeGeometry(c, 30, r1 + 0.002, 24), shiny); own(new THREE.TorusGeometry(r1 + 0.004, 0.003, 8, 24).rotateY(Math.PI / 2).translate(bot - 0.002, 0, bz), shiny); } // the bow, its rings
  { const bp = []; for (let i = 0; i <= 24; i++) { const t = i / 24, r = r1 + 0.004 + (0.062 - r1 - 0.004) * Math.pow(t, 2.6); bp.push(new THREE.Vector2(r, -(bot - (bot - 0.36) * t))); } bp.push(new THREE.Vector2(0.066, -0.358)); bp.push(new THREE.Vector2(0.06, -0.362));
    const bell = new THREE.LatheGeometry(bp, 48).rotateZ(Math.PI / 2), q = bell.attributes.position; for (let i = 0; i < q.count; i++) { const u = clamp((bot - q.getX(i)) / (bot - 0.36), 0, 1.02); q.setZ(i, q.getZ(i) + 0.034 * u * u); q.setX(i, q.getX(i) + (q.getZ(i) - 0.034 * u * u) * 0.35 * u * u); } bell.translate(0, 0, fz); bell.computeVertexNormals(); own(bell, shiny); // rising straight out of the bow, bending forward only toward its flare
    for (const x of [0.43, 0.5]) { const gap = fz - bz; own(new THREE.CylinderGeometry(0.0028, 0.0028, gap, 10).rotateX(Math.PI / 2).translate(x, 0, bz + gap / 2), shiny); } } // the bell tube rising in front, flaring to the bell, tipped forward
  for (let i = 0; i < 7; i++) { const x = 0.19 + i * 0.045 + (i > 2 ? 0.02 : 0), r = r0 + (r1 - r0) * (x - top) / (bot - top); own(new THREE.CylinderGeometry(0.0062, 0.0062, 0.003, 20).rotateX(Math.PI / 2).translate(x, 0.004, bz + r + 0.009), pearl); own(new THREE.CylinderGeometry(0.0072, 0.0072, 0.006, 20).rotateX(Math.PI / 2).translate(x, 0.004, bz + r + 0.0055), shiny); own(new THREE.CylinderGeometry(0.0015, 0.0015, 0.008, 6).rotateX(Math.PI / 2).translate(x, 0.004, bz + r + 0.002), shiny); } // the pearl touches down the front (left hand top three, right hand lower three)
  for (let i = 0; i < 8; i++) { const x = 0.2 + i * 0.045, r = r0 + (r1 - r0) * (x - top) / (bot - top), cup = 0.008 + 0.004 * i / 7; own(new THREE.CylinderGeometry(cup, cup, 0.006, 22).rotateZ(Math.PI / 2).rotateZ(Math.PI / 2).translate(x, -(r + 0.004), bz), shiny); } // the pad cups down the right side
  own(new THREE.CylinderGeometry(0.0045, 0.0045, 0.006, 16).rotateZ(Math.PI / 2).translate(0.13, r0 + 0.006, bz - 0.006), black); // the left thumb rest
  own(new THREE.BoxGeometry(0.008, 0.006, 0.014).translate(0.39, 0, bz - r1 * 0.8 - 0.008), black); own(new THREE.TorusGeometry(0.0045, 0.0014, 6, 14).translate(0.17, 0, bz - r0 - 0.006), shiny); // the right thumb hook behind; the strap ring
  const F = S.A && R && R.head && R.torso ? saxFrame() : null;
  if (F) { const { G, Dv } = bowedPlace(sg, F);
    group.userData.inst = { bow: true,
      L: { p: G(0.25, 0.006, bz), ax: Dv(1, 0, 0), r: 0.026, n: Dv(0, -0.5, 1), fy: Dv(0, -1, 0), curl: [55, 80, 55], cx: 0.004, cy: 0.62, tp: G(0.13, 0.016, bz - 0.01), away: new V3(0.3, 0.6, -0.7), pole: new V3(0.7, -1, 0) },
      R: { p: G(0.41, 0.004, bz), ax: Dv(1, 0, 0), r: 0.036, n: Dv(0, 0.5, 1), fy: Dv(0, 1, 0), curl: [55, 80, 55], cx: 0.004, cy: 0.62, tp: G(0.39, 0, bz - r1 - 0.012), away: new V3(0.3, 0.6, -0.7), pole: new V3(-0.7, -1, 0) } };
    // the neck strap: from the ring up over the back of the neck (made in the body frame, put into the product's)
    {
    const ring = F.O.clone().addScaledVector(F.d, 0.17).addScaledVector(F.n, bz - r0 - 0.006), NB = (S.pose && S.pose.P && S.pose.P.neckBase) || F.P0.neckBase, A = S.A, kk = F.k, toP = (v) => new V3(-v.x / kk, v.y / kk, (F.hz - v.z) / kk);
    const topAt = (x, z) => { const p = torsoSkin(new V3(x, 0.3, z), new V3(x, -0.2, z)); return p ? p.y : null; }, frontAt = (x, y) => { const p = skinAt(x, y, 1); return p ? p.z : null; };
    const rx = (A.neckR || 0.055) + 0.02, rz = (A.neckR || 0.055) * 0.95 + 0.02, rel = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI * (0.4 + (1.2 * i) / 16), x = rx * Math.sin(a), z = rz * Math.cos(a), ty = topAt(x, z); rel.push(new V3(x, (ty ?? 0) + 0.008, z)); } // over the shoulders round the back of the neck
    const fr = (x, y) => { const f = frontAt(x, y); return new V3(x, y, (f ?? 0.1) + 0.007); };
    const pts = [ring, fr(-0.03, -0.09).add(NB), fr(-0.045, -0.05).add(NB), ...rel.reverse().map((p) => p.add(NB)), fr(0.045, -0.05).add(NB), fr(0.03, -0.09).add(NB), ring.clone().add(new V3(0.003, 0.004, 0))]; // down the chest on both sides to the hook at the ring
    const strap = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(toP)), 80, 0.004, 6), new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.8 })); strap.castShadow = true; strap.userData.onBody = true; group.add(strap); } // on the body: left out of the product-only thumbnail
  } else { sg.rotation.z = Math.PI / 2; sg.position.set(-0.1, 0.62, 0); } // no player: stood up, the mouthpiece at the top
}
NEWK.add('sax'); NEWGEO.sax = saxGeo; DETAIL.sax = [];

/* a concert pedal harp (about 1.85 m, 47 strings) played seated on a harp stool: tipped back off its front feet onto the soundbox's top against the player's right shoulder, the
   soundbox between the knees, the strings in a plane just to the right of the head; both hands pluck at chest height, the left from the left of the strings, the right from the
   right, palms toward them, the fingers curled down onto them and the thumbs up. Built standing upright with x forward (from the soundbox toward the column), y up, z to the player's right;
   its origin the base's back edge on the floor, the pivot it tips back on */
const HARP = { zs: 0.12, seat: 0.56, hip: -0.06, fx: { L: 0.22, R: 0.2 }, fz: 0.36, tc: 0.985, F0: [0.27, 0.1], T0: [-0.55, 1.47], col: 0.41, n: 47, hand: { L: [17, 0.4], R: [27, 0.45] } };
const harpSit = () => S.source === 'box' && S.look === 'harp' && S.mode === 'use' && S.place === 'floor';
const harpNeckLo = (() => { const c = new THREE.CatmullRomCurve3([[-0.64, 1.43], [-0.5, 1.5], [-0.3, 1.53], [-0.1, 1.5], [0.1, 1.47], [0.27, 1.53], [0.4, 1.66]].map(([x, y]) => new V3(x, y, 0))).getPoints(120); return (x) => { for (let i = 1; i < c.length; i++) if (c[i].x >= x) { const a = c[i - 1], b = c[i], t = (x - a.x) / Math.max(1e-6, b.x - a.x); return a.y + (b.y - a.y) * t; } return c[c.length - 1].y; }; })();
function harpAxes() { const F0 = new V3(HARP.F0[0], HARP.F0[1], 0), T0 = new V3(HARP.T0[0], HARP.T0[1], 0), L = T0.distanceTo(F0), a = T0.clone().sub(F0).normalize(), nf = new V3(a.y, -a.x, 0); return { F0, T0, L, a, nf, w: (t) => 0.42 - 0.3 * t, dp: (t) => 0.3 - 0.21 * t }; } // the soundbox's foot and top, its axis, the soundboard's facing; its width and depth behind the board along it
function harpFrame() {
  const P0 = crossBody(), k = S.scale || 1, H = harpAxes(), t = HARP.tc, C = H.F0.clone().addScaledVector(H.a, H.L * t).addScaledVector(H.nf, -H.dp(t)), sh = P0.shR;
  const Y = sh.y - 0.03 * k, R = Math.hypot(C.x, C.y), ph = Math.atan2(C.x, C.y), th = ph + Math.acos(clamp(Y / R, -1, 1)), s = Math.sin(th), c = Math.cos(th); // tipped back until that point of the soundbox's back is at the shoulder's height
  const d = new V3(0, s, c), yv = new V3(0, c, -s), n = new V3(-1, 0, 0), O = new V3(sh.x * 0.72, 0, 0); O.z = sh.z + 0.085 * k - (C.x * c - C.y * s); // and its back on the front of the shoulder
  return { d, yv, n, O, k, hz: (HARP.zs + HARP.hip) * k, th, P0 };
}
function harpGeo(group, W, D, H0) {
  const hg = new THREE.Group(); group.add(hg); const own = meshIn(hg), body = mats.foam, board = mats.foam.clone(); board.color = mats.foam.color.clone().lerp(new THREE.Color(0xffffff), 0.18); board.roughness = 0.5;
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.8, roughness: 0.28, envMap: mats.metal.envMap || null }), dark = new THREE.MeshStandardMaterial({ color: 0x1d1d20, roughness: 0.6 }), steelM = steel;
  const A = harpAxes(), { F0, L, a, nf } = A;
  { // the base: a rounded plinth on four feet, the pedal slots each side of the soundbox's foot, seven brass pedals out toward the player's feet (three left, four right)
    own(new RoundedBoxGeometry(0.5, 0.085, 0.34, 4, 0.03).translate(0.25, 0.058, 0), body); own(new RoundedBoxGeometry(0.46, 0.012, 0.3, 2, 0.005).translate(0.25, 0.106, 0), board);
    for (const [x, z] of [[0.03, -0.14], [0.03, 0.14], [0.47, -0.14], [0.47, 0.14]]) own(new THREE.CylinderGeometry(0.018, 0.022, 0.016, 14).translate(x, 0.008, z), dark);
    [-0.15, -0.11, -0.07, 0.04, 0.08, 0.12, 0.16].forEach((z) => { own(new THREE.BoxGeometry(0.11, 0.012, 0.016).translate(-0.035, 0.052, z), gold); own(new THREE.BoxGeometry(0.03, 0.018, 0.02).translate(-0.085, 0.052, z), gold); own(new THREE.BoxGeometry(0.02, 0.04, 0.006).translate(0.012, 0.062, z), dark); }); // the pedals and their notches
  }
  { // the soundbox: a flat soundboard facing the column over a round back, tapering from the foot to the top; a centre strip down the board that the strings come out of
    const M = 18, NS = 40, pos = [], idx = [], ring = (t) => { const c = F0.clone().addScaledVector(a, L * t), w = A.w(t) / 2, dd = A.dp(t), out = []; for (let j = 0; j <= M; j++) { const f = Math.PI * j / M; out.push(c.clone().add(new V3(0, 0, -w * Math.cos(f))).addScaledVector(nf, -dd * Math.sin(f))); } return out; };
    for (let i = 0; i <= NS; i++) for (const p of ring(i / NS)) pos.push(p.x, p.y, p.z);
    for (let i = 0; i < NS; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, body).material.side = THREE.DoubleSide;
    const bp = [], bi = []; for (let i = 0; i <= NS; i++) { const t = i / NS, c = F0.clone().addScaledVector(a, L * t), w = A.w(t) / 2; for (const z of [-w, w]) bp.push(c.x, c.y, z); } for (let i = 0; i < NS; i++) { const q = i * 2; bi.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals(); const bm = own(bg, board); bm.material = board.clone(); bm.material.side = THREE.DoubleSide; // the soundboard
    own(new THREE.BoxGeometry(L * 0.92, 0.008, 0.03).rotateZ(Math.atan2(a.y, a.x)).translate(...F0.clone().addScaledVector(a, L * 0.5).addScaledVector(nf, 0.004).toArray()), body); // the centre strip
    for (const t of [0, 1]) { const r = ring(t), c = F0.clone().addScaledVector(a, L * t); const cp = [c.x, c.y, c.z]; r.forEach((p) => cp.push(p.x, p.y, p.z)); const ci = []; for (let j = 1; j <= M; j++) ci.push(0, j, j + 1); const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setIndex(ci); cg.computeVertexNormals(); own(cg, body).material.side = THREE.DoubleSide; } // its ends closed
    for (const t of [0.25, 0.5, 0.75]) { const c = F0.clone().addScaledVector(a, L * t).addScaledVector(nf, -A.dp(t) * 0.6); own(new THREE.TorusGeometry(A.dp(t) * 0.2, 0.004, 6, 24).rotateY(Math.PI / 2).translate(0, 0, 0).translate(c.x, c.y, 0).applyMatrix4(new THREE.Matrix4()), dark).visible = false; } // (sound holes are on the back: left plain)
  }
  { // the column: fluted, from the base up to a carved crown, gilt bands at both ends
    const cx = HARP.col, y0 = 0.11, y1 = 1.62; const fl = new THREE.CylinderGeometry(0.042, 0.048, y1 - y0, 24, 1).translate(cx, (y0 + y1) / 2, 0); own(fl, body);
    for (let i = 0; i < 12; i++) { const f = (i / 12) * Math.PI * 2; own(new THREE.CylinderGeometry(0.004, 0.004, (y1 - y0) * 0.86, 5).translate(cx + 0.045 * Math.cos(f), (y0 + y1) / 2, 0.045 * Math.sin(f)), board); } // the flutes
    own(new THREE.CylinderGeometry(0.06, 0.07, 0.05, 24).translate(cx, y0 + 0.025, 0), body); own(new THREE.TorusGeometry(0.05, 0.006, 8, 24).rotateX(Math.PI / 2).translate(cx, y0 + 0.055, 0), gold);
    const cp = [[0.044, 0], [0.055, 0.02], [0.05, 0.04], [0.065, 0.07], [0.078, 0.12], [0.07, 0.17], [0.05, 0.2], [0.028, 0.215], [0, 0.22]].map(([r, h]) => new THREE.Vector2(r, h)); own(new THREE.LatheGeometry(cp, 28).translate(cx, y1, 0), body); // the crown
    own(new THREE.TorusGeometry(0.046, 0.006, 8, 24).rotateX(Math.PI / 2).translate(cx, y1 + 0.004, 0), gold); own(new THREE.TorusGeometry(0.074, 0.005, 8, 24).rotateX(Math.PI / 2).translate(cx, y1 + 0.12, 0), gold);
  }
  { // the neck: the harmonic curve from the soundbox's top to the crown, deeper at the ends, its underside following where the strings end
    const xs = []; for (let x = -0.66; x <= HARP.col + 0.001; x += 0.02) xs.push(x); const hgt = (x) => 0.1 + 0.05 * Math.exp(-Math.pow((x + 0.6) / 0.08, 2)) + 0.06 * Math.exp(-Math.pow((x - HARP.col) / 0.1, 2));
    const sh = new THREE.Shape(); xs.forEach((x, i) => { const y = harpNeckLo(x) - 0.012; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }); [...xs].reverse().forEach((x) => sh.lineTo(x, harpNeckLo(x) - 0.012 + hgt(x))); sh.closePath();
    own(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 4 }).translate(0, 0, -0.025), body);
  }
  { // the strings: 47, plumb from the board's strip to the neck; red Cs, dark Fs, the lowest wound in steel; on the neck a tuning pin on the left and a brass disc on the right of each
    const nylon = new THREE.MeshStandardMaterial({ color: 0xf1ebdc, roughness: 0.4 }), red = new THREE.MeshStandardMaterial({ color: 0xb02a25, roughness: 0.45 }), blue = new THREE.MeshStandardMaterial({ color: 0x23324a, roughness: 0.45 });
    for (let i = 0; i < HARP.n; i++) { const t = 0.05 + 0.9 * i / (HARP.n - 1), b = F0.clone().addScaledVector(a, L * t).addScaledVector(nf, 0.008), top = harpNeckLo(b.x) - 0.014, nn = HARP.n - 1 - i, wound = i < 12, mat = wound ? steelM : nn % 7 === 0 ? red : nn % 7 === 3 ? blue : nylon, r = wound ? 0.0011 + 0.0006 * (12 - i) / 12 : 0.0007 + 0.0004 * (1 - i / HARP.n);
      if (top - b.y < 0.03) continue; own(new THREE.CylinderGeometry(r, r, top - b.y, 5).translate(b.x, (b.y + top) / 2, 0), mat);
      own(new THREE.CylinderGeometry(0.0022, 0.0022, 0.024, 6).rotateX(Math.PI / 2).translate(b.x, top + 0.03, -0.045), steelM); own(new THREE.CylinderGeometry(0.0055, 0.0055, 0.003, 12).rotateX(Math.PI / 2).translate(b.x, top + 0.006, 0.034), gold); }
  }
  const F = S.A && R && R.head && R.torso && harpSit() ? harpFrame() : null;
  if (F) { const { G, Dv } = bowedPlace(hg, F);
    const onStr = (i, f) => { const t = 0.05 + 0.9 * i / (HARP.n - 1), b = F0.clone().addScaledVector(a, L * t).addScaledVector(nf, 0.008), top = harpNeckLo(b.x) - 0.014; return [b.x, b.y + (top - b.y) * f]; }; // a point on string i, f of the way up it
    const [xl, yl] = onStr(HARP.hand.L[0], HARP.hand.L[1]), [xr, yr] = onStr(HARP.hand.R[0], HARP.hand.R[1]);
    group.userData.inst = { bow: true,
      L: { p: G(xl, yl, 0), ax: Dv(1, 0.35, 0), r: 0.004, n: Dv(0, 0, 1), fy: Dv(0, 1, 0), curl: [45, 70, 45], cx: 0.016, cy: 0.62, tp: G(xl + 0.01, yl + 0.06, -0.012), away: new V3(0.2, 0.9, 0.2), pole: new V3(0.9, -0.6, 0.1) },
      R: { p: G(xr, yr, 0), ax: Dv(1, 0.35, 0), r: 0.004, n: Dv(0, 0, -1), fy: Dv(0, 1, 0), curl: [45, 70, 45], cx: 0.016, cy: 0.62, tp: G(xr + 0.01, yr + 0.06, 0.012), away: new V3(-0.2, 0.9, 0.2), pole: new V3(-0.9, -0.6, 0.1) } };
  } else { hg.position.set(0, 0, 0.25); hg.rotation.y = Math.PI / 2; } // no player: stood upright, the strings side-on
  { // the harp stool (off in the thumbnail): a round padded seat on a column and a cross base
    const zs = HARP.zs, st = HARP.seat, fab = new THREE.MeshStandardMaterial({ color: 0x232326, roughness: 0.95 }), fr = new THREE.MeshStandardMaterial({ color: 0x1d1d20, metalness: 0.4, roughness: 0.45 }), cg0 = meshIn(group), cg = (g, m) => { const mm = cg0(g, m); mm.userData.onBody = true; return mm; };
    cg(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 32).translate(0, st - 0.035, zs), fab); cg(new THREE.TorusGeometry(0.19, 0.012, 8, 32).rotateX(Math.PI / 2).translate(0, st - 0.035, zs), fab);
    cg(new THREE.CylinderGeometry(0.03, 0.03, st - 0.12, 16).translate(0, (st - 0.07 + 0.05) / 2, zs), fr); for (let i = 0; i < 4; i++) { const f = Math.PI / 4 + i * Math.PI / 2; cg(cylAt(new V3(0, 0.05, zs), new V3(0.24 * Math.cos(f), 0.02, zs + 0.24 * Math.sin(f)), 0.014), fr); cg(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 12).translate(0.24 * Math.cos(f), 0.01, zs + 0.24 * Math.sin(f)), fab); }
  }
}
NEWK.add('harp'); NEWGEO.harp = harpGeo; DETAIL.harp = [];
/* walk-behind lawn mowers, pushed by the bar at the top of the handle (z = 0, the person behind it at +z), the cutter at the far end:
   'gas' a rotary mower with a steel deck, a petrol engine on it (shroud, fuel cap, air filter, recoil pull-start), a grass bag behind;
   'elec' a cordless one, a smooth plastic hood over the motor and a battery bay; 'reel' a manual cylinder mower, spiral blades between two big wheels, a roller behind.
   The handle: two lower tubes from the deck up to star knobs where it folds, two upper ones to the bar; on the powered ones a safety bail held against the bar */
function mowerGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'gas', tube = new THREE.MeshStandardMaterial({ color: 0x2a2c2f, roughness: 0.45, metalness: 0.5 }), blk = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.7 }), fab = new THREE.MeshStandardMaterial({ color: 0x34383c, roughness: 0.95 });
  const hb = luggageHandle() / S.scale, hz = -0.02, hx = Math.min(0.24, W * 0.43), reel = st === 'reel';
  const Ld = reel ? 0.34 : Math.min(0.66, D * 0.46), z0 = -D, z1 = -D + Ld; // the cutter from the far end back Ld
  const rF = reel ? 0.125 : 0.09, rR = reel ? 0.125 : 0.1, ww = reel ? 0.035 : 0.045, wx = W / 2 - ww / 2;
  const wheel = (z, r, x) => { own(new THREE.CylinderGeometry(r, r, ww, 32).rotateZ(Math.PI / 2).translate(x, r, z), mats.tire); own(new THREE.CylinderGeometry(r * 0.62, r * 0.62, ww + 0.004, 24).rotateZ(Math.PI / 2).translate(x, r, z), reel ? mats.foam : blk); own(new THREE.CylinderGeometry(r * 0.2, r * 0.2, ww + 0.01, 16).rotateZ(Math.PI / 2).translate(x, r, z), steel); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; own(new THREE.BoxGeometry(ww + 0.002, 0.012, 0.008).translate(x, r + Math.cos(a) * (r - 0.003), z + Math.sin(a) * (r - 0.003)).rotateX(0), mats.tire); } }; // tyre, its tread blocks, the rim and the hub
  let bx, by, bz; // where the handle's lower tubes meet the cutter (each side)
  if (reel) {
    const zc = z0 + 0.16, cy = 0.125, rr = 0.085, iw = W - 2 * ww - 0.03;
    for (const s of [-1, 1]) { wheel(zc, rF, s * wx); own(new RoundedBoxGeometry(0.012, 0.16, 0.26, 2, 0.004).translate(s * (iw / 2 + 0.008), cy, zc + 0.02), mats.foam); } // the two wheels, the side plates inside them that carry the reel
    own(new THREE.CylinderGeometry(0.012, 0.012, iw, 12).rotateZ(Math.PI / 2).translate(0, cy, zc), steel); // the reel's shaft
    for (let b = 0; b < 5; b++) { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = (b / 5) * Math.PI * 2 + t * Math.PI * 0.7; pts.push(new V3(-iw / 2 + 0.01 + t * (iw - 0.02), cy + Math.cos(a) * rr, zc + Math.sin(a) * rr)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.005, 6), steel); } // five spiral blades
    for (const f of [0.08, 0.5, 0.92]) own(new THREE.TorusGeometry(rr, 0.004, 6, 32).rotateY(Math.PI / 2).translate(-iw / 2 + f * iw, cy, zc), steel); // the spiders that hold them
    own(new THREE.BoxGeometry(iw, 0.006, 0.05).translate(0, 0.04, zc + 0.01), steel); // the bed knife under the reel, the blades shear against it
    own(new THREE.CylinderGeometry(0.03, 0.03, iw * 0.9, 20).rotateZ(Math.PI / 2).translate(0, 0.03, zc + 0.2), mats.foam); for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.01, 0.1, 0.24).translate(s * (iw * 0.45 + 0.006), 0.07, zc + 0.1), mats.foam); // the rear roller on its arms
    bx = iw / 2 - 0.01; by = cy + 0.04; bz = zc + 0.03;
  } else {
    const dw = W - 2 * ww - 0.02, dy = 0.045, dh = 0.1, zm = (z0 + z1) / 2;
    own(new RoundedBoxGeometry(dw, dh, Ld, 5, 0.04).translate(0, dy + dh / 2, zm), mats.foam); // the deck's shell over the blade
    own(new RoundedBoxGeometry(dw * 0.92, 0.012, Ld * 0.9, 3, 0.005).translate(0, dy + dh + 0.004, zm), mats.foam); // its raised top
    own(new RoundedBoxGeometry(dw * 0.7, 0.03, 0.03, 2, 0.012).translate(0, dy + 0.035, z0 - 0.005), blk); // the front bumper
    for (const s of [-1, 1]) { wheel(z0 + 0.09, rF, s * wx); wheel(z1 - 0.06, rR, s * wx); own(new RoundedBoxGeometry(0.02, 0.06, 0.05, 2, 0.006).translate(s * (dw / 2 + 0.006), rF, z0 + 0.09), blk); own(new RoundedBoxGeometry(0.02, 0.06, 0.05, 2, 0.006).translate(s * (dw / 2 + 0.006), rR, z1 - 0.06), blk); } // the wheels on their height-adjust brackets
    own(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8).translate(wx - ww / 2 - 0.004, rR + 0.06, z1 - 0.06).rotateX(0), steel); own(new THREE.SphereGeometry(0.012, 12, 8).translate(wx - ww / 2 - 0.004, rR + 0.12, z1 - 0.06), blk); // the cutting-height lever by the back wheel
    const top = dy + dh + 0.01, ez = zm - 0.02;
    if (st === 'gas') {
      own(new THREE.CylinderGeometry(0.11, 0.12, 0.06, 32).translate(0, top + 0.03, ez), blk); // the engine's base and cooling fins
      for (let i = 0; i < 5; i++) own(new THREE.CylinderGeometry(0.1 - i * 0.004, 0.1 - i * 0.004, 0.006, 28).translate(0, top + 0.065 + i * 0.012, ez), blk);
      own(new RoundedBoxGeometry(0.27, 0.13, 0.27, 4, 0.04).translate(0, top + 0.17, ez), mats.foam); // the engine shroud
      own(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 20).translate(-0.06, top + 0.245, ez - 0.06), blk); for (let i = 0; i < 8; i++) own(new THREE.BoxGeometry(0.004, 0.022, 0.012).translate(-0.06 + Math.cos(i * 0.785) * 0.03, top + 0.245, ez - 0.06 + Math.sin(i * 0.785) * 0.03), blk); // the fuel cap, ribbed
      own(new RoundedBoxGeometry(0.1, 0.09, 0.07, 3, 0.02).translate(0.12, top + 0.12, ez - 0.13), blk); // the air filter box at the side
      own(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16).rotateX(Math.PI / 2).translate(-0.1, top + 0.13, ez + 0.14), blk); // the recoil starter
      const ry = top + 0.13; own(new THREE.CylinderGeometry(0.0015, 0.0015, 0.1, 4).rotateX(Math.PI / 2).translate(-0.1, ry, ez + 0.2), blk); own(new THREE.CapsuleGeometry(0.008, 0.05, 4, 10).rotateZ(Math.PI / 2).translate(-0.1, ry, ez + 0.255), blk); // its cord and T-handle
      own(new THREE.CylinderGeometry(0.018, 0.018, 0.07, 14).rotateZ(Math.PI / 2).translate(0.08, top + 0.115, ez + 0.15), blk); own(new THREE.BoxGeometry(0.08, 0.04, 0.012).translate(0.08, top + 0.115, ez + 0.172), steel); // the muffler on the shroud front, its guard over it
    } else {
      own(new RoundedBoxGeometry(0.34, 0.16, 0.36, 5, 0.06).translate(0, top + 0.08, ez), mats.foam); // the hood over the motor
      own(new RoundedBoxGeometry(0.16, 0.012, 0.14, 3, 0.005).translate(0, top + 0.162, ez + 0.05), blk); own(new RoundedBoxGeometry(0.03, 0.01, 0.012, 2, 0.003).translate(0, top + 0.168, ez + 0.125), blk); // the battery bay's lid and its latch
      for (let i = 0; i < 6; i++) own(new THREE.BoxGeometry(0.06, 0.006, 0.004).translate(0.12, top + 0.06 + i * 0.012, ez - 0.181), blk); // motor vents
      own(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 16).translate(-0.1, top + 0.162, ez + 0.11), new THREE.MeshStandardMaterial({ color: 0x55d06a, emissive: 0x2a8a3a, emissiveIntensity: 0.6 })); // the power key
    }
    const bagZ0 = z1 - 0.02, bagL = 0.36, bagH = 0.3, bagW = dw * 0.66; // the grass bag behind the deck, under the handle
    own(new RoundedBoxGeometry(bagW, bagH, bagL, 4, 0.05).translate(0, 0.07 + bagH / 2, bagZ0 + bagL / 2), fab);
    own(new RoundedBoxGeometry(bagW + 0.01, 0.025, bagL + 0.01, 2, 0.01).translate(0, 0.07 + bagH + 0.005, bagZ0 + bagL / 2), blk); // its rigid top frame
    own(new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI).translate(0, 0.07 + bagH + 0.018, bagZ0 + bagL * 0.55), blk); // the bag's carry handle
    bx = dw / 2 - 0.02; by = dy + dh * 0.7; bz = z1 - 0.03;
  }
  const kf = 0.42, knob = (p) => { own(new THREE.CylinderGeometry(0.02, 0.02, 0.022, 6).rotateZ(Math.PI / 2).translate(p.x + Math.sign(p.x) * 0.02, p.y, p.z), blk); }; // star knobs where the handle folds
  for (const s of [-1, 1]) {
    const a = new V3(s * bx, by, bz), m = new V3(s * hx, by + (hb - by) * kf, bz + (hz - bz) * kf), b = new V3(s * hx, hb - 0.05, hz - 0.012);
    own(new RoundedBoxGeometry(0.03, 0.05, 0.05, 2, 0.008).translate(a.x, a.y, a.z), blk); // the bracket on the cutter
    own(rodGeo(a, m, 0.0125, 12), tube); own(rodGeo(m, b, 0.0115, 12), tube); knob(m); // the lower and upper tubes, the knob between
  }
  const bar = new THREE.CatmullRomCurve3([new V3(-hx, hb - 0.05, hz - 0.012), new V3(-hx + 0.015, hb - 0.01, hz), new V3(-hx + 0.05, hb, hz), new V3(hx - 0.05, hb, hz), new V3(hx - 0.015, hb - 0.01, hz), new V3(hx, hb - 0.05, hz - 0.012)]);
  own(new THREE.TubeGeometry(bar, 40, 0.0125, 12), tube); own(new THREE.CylinderGeometry(0.016, 0.016, 2 * hx - 0.12, 16).rotateZ(Math.PI / 2).translate(0, hb, hz), blk); // the bar and its foam grip
  if (!reel) { // the safety bail: a U bar pivoting on the uppers, held against the grip while it runs; its cable down the right tube
    const by2 = hb - 0.012, bz2 = hz - 0.04, bail = new THREE.CatmullRomCurve3([new V3(-hx + 0.012, hb - 0.07, hz - 0.03), new V3(-hx + 0.03, by2 - 0.01, bz2), new V3(-hx + 0.07, by2, bz2), new V3(hx - 0.07, by2, bz2), new V3(hx - 0.03, by2 - 0.01, bz2), new V3(hx - 0.012, hb - 0.07, hz - 0.03)]);
    own(new THREE.TubeGeometry(bail, 40, 0.006, 8), steel);
    const c0 = new V3(hx - 0.02, hb - 0.08, hz - 0.03), c1 = new V3(hx * 0.6, by + 0.1, bz - 0.12); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([c0, new V3(hx + 0.006, (c0.y + c1.y) / 2, (c0.z + c1.z) / 2 + 0.03), c1]), 24, 0.003, 5), blk);
  }
}
DETAIL.mower = [];
NEWK.add('mower'); NEWGEO.mower = mowerGeo;
/* clothes drying racks: 'wing' a folding gull-wing rack, a centre frame on four legs, a wing hinged out each side (rails running front to back on all three),
   struts from the legs up under the wings, a lower shelf of rails, caps on the feet; 'line' a freestanding clothesline, a T post each end on its feet,
   three lines strung between the arms, a few pegs on them */
function dryrackGeo(group, W, D, H) {
  const own = meshIn(group), fr = frameMat(mats.foam), cz = -D / 2, cap = mats.foam, r = 0.008; // the plastic caps and feet in the product's material, the steel in the frame's
  if (S.style === 'line') {
    const px = W / 2 - 0.03, ty = H - 0.03, aL = D - 0.02;
    for (const s of [-1, 1]) {
      own(rodGeo(new V3(s * px, 0.03, cz), new V3(s * px, H, cz), 0.016, 14), fr); own(new THREE.SphereGeometry(0.018, 12, 8).translate(s * px, H, cz), cap); // the post, its cap
      own(rodGeo(new V3(s * px, ty, cz - aL / 2), new V3(s * px, ty, cz + aL / 2), 0.012, 12), fr); for (const e of [-1, 1]) own(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 12).rotateX(Math.PI / 2).translate(s * px, ty, cz + e * (aL / 2 + 0.008)), cap); // the T arm across the top, its end caps
      for (const e of [-1, 1]) own(rodGeo(new V3(s * px, 0.02, cz), new V3(s * px, 0.02, cz + e * (D / 2 - 0.02)), 0.014, 12), fr); own(rodGeo(new V3(s * px, 0.02, cz), new V3(s * (px - 0.18), 0.02, cz), 0.014, 12), fr); // the feet: front, back and in toward the line
      for (const e of [-1, 1]) own(new RoundedBoxGeometry(0.04, 0.025, 0.05, 2, 0.008).translate(s * px, 0.0125, cz + e * (D / 2 - 0.02)), cap);
      own(new RoundedBoxGeometry(0.05, 0.025, 0.04, 2, 0.008).translate(s * (px - 0.18), 0.0125, cz), cap);
      own(rodGeo(new V3(s * px, 0.32, cz), new V3(s * (px - 0.16), 0.03, cz), 0.009, 10), fr); // the brace from post to foot
    }
    const line = new THREE.MeshStandardMaterial({ color: 0xe8e6e0, roughness: 0.8 }), pegM = new THREE.MeshStandardMaterial({ color: 0x7fb7d9, roughness: 0.5 });
    for (const f of [-0.42, 0, 0.42]) { const z = cz + f * aL, sag = 0.035, pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, x = -px + t * 2 * px; pts.push(new V3(x, ty + 0.012 - sag * 4 * t * (1 - t), z)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0025, 6), line); // the line, sagging a little
      for (const t of [0.22, 0.27, 0.6, 0.66]) { const y = ty + 0.012 - sag * 4 * t * (1 - t); own(new RoundedBoxGeometry(0.009, 0.07, 0.012, 1, 0.003).translate(-px + t * 2 * px, y - 0.02, z), pegM); } } // pegs on it
    return;
  }
  const cw = Math.min(0.66, W * 0.38), hx = cw / 2, ty = H - 0.01, wl = (W - cw) / 2 - 0.01, up = deg(5), zF = -0.015, zB = -D + 0.015;
  const railSet = (x0, x1, y0, y1, n) => { for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; own(rodGeo(new V3(x, y, zF), new V3(x, y, zB), 0.0045, 8), fr); } }; // rails front to back
  for (const z of [zF, zB]) own(rodGeo(new V3(-hx, ty, z), new V3(hx, ty, z), r, 10), fr); // the centre frame's front and back bars
  railSet(-hx, hx, ty, ty, 8);
  for (const s of [-1, 1]) { // a wing each side, hinged at the centre's edge, tipped up a little
    const xo = s * (hx + wl * Math.cos(up)), yo = ty + wl * Math.sin(up);
    for (const z of [zF, zB]) { own(rodGeo(new V3(s * hx, ty, z), new V3(xo, yo, z), r, 10), fr); own(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 12).rotateX(Math.PI / 2).translate(s * hx, ty, z + (z === zF ? 0.012 : -0.012)), cap); } // its side bars, the hinge
    own(rodGeo(new V3(xo, yo, zF), new V3(xo, yo, zB), r, 10), fr); railSet(s * (hx + 0.06), xo - s * 0.005, ty + 0.06 * Math.sin(up), yo, 7); // the outer bar, the wing's rails
    for (const z of [zF, zB]) own(new THREE.CylinderGeometry(0.01, 0.01, 0.016, 10).rotateZ(Math.PI / 2).translate(xo + s * 0.006, yo, z), cap); // end caps
    const fx = s * (hx + 0.07); // the legs: from the centre's corners out to the feet
    for (const z of [zF, zB]) { own(rodGeo(new V3(s * hx, ty, z), new V3(fx, 0.02, z), 0.01, 10), fr); own(new RoundedBoxGeometry(0.045, 0.025, 0.03, 2, 0.008).translate(fx, 0.0125, z), cap); // leg and foot cap
      const ly = 0.55, lx = s * hx + (fx - s * hx) * (1 - ly / ty), wm = s * (hx + wl * 0.62); own(rodGeo(new V3(lx, ly, z), new V3(wm, ty + wl * 0.62 * Math.sin(up), z), 0.0055, 8), fr); } // the strut up under the wing
    own(rodGeo(new V3(fx, 0.02, zF), new V3(fx, 0.02, zB), 0.009, 10), fr); // the floor runner joining the feet
  }
  const sy = 0.32, sx = hx + 0.07 * (1 - sy / ty) - 0.012; // the lower shelf between the legs
  for (const z of [zF + 0.004, zB - 0.004]) own(rodGeo(new V3(-sx, sy, z), new V3(sx, sy, z), 0.006, 8), fr); railSet(-sx + 0.02, sx - 0.02, sy, sy, 6);
}
DETAIL.dryrack = [FRAME_ROW('solid')];
NEWK.add('dryrack'); NEWGEO.dryrack = dryrackGeo;
/* a jerry can (말통): a blow-moulded HDPE can, the body a rounded block with a recessed panel on each face and a ring round its foot, an arched handle
   moulded into the top (the fingers go through under it), the screw cap's neck at one end, a small vent cap at the other. Carried by the handle */
function jerryGeo(group, W, D, H) {
  const tl = dv('jmat') !== 'opaque', cz = -D / 2, rr = 0.012, gap = 0.036, Hb = H - 2 * rr - gap, rc = Math.min(0.03, D * 0.2);
  const body = tl ? Object.assign(mats.foam.clone(), { transparent: true, opacity: 0.62, roughness: 0.55, depthWrite: false }) : mats.foam; // blow-moulded HDPE, milky and see-through (the liquid's level shows) or opaque
  const own0 = meshIn(group), own = (g, m) => { const x = own0(g, m); if (m === body && tl) x.renderOrder = 2; return x; };
  own(new RoundedBoxGeometry(W, Hb, D, 5, rc).translate(0, Hb / 2, cz), body); // the body
  if (tl) { const lv = Hb * 0.68; own(new RoundedBoxGeometry(W - 0.01, lv, D - 0.01, 4, rc * 0.8).translate(0, 0.006 + lv / 2, cz), new THREE.MeshStandardMaterial({ color: 0xbfd7e6, transparent: true, opacity: 0.45, roughness: 0.2 })); } // the water inside, two thirds full
  own(new RoundedBoxGeometry(W + 0.002, 0.014, D + 0.002, 2, rc).translate(0, 0.012, cz), body); // the thickened foot ring
  for (const y of [Hb * 0.1, Hb * 0.135, Hb * 0.86, Hb * 0.895]) own(new RoundedBoxGeometry(W + 0.004, 0.005, D + 0.004, 2, rc + 0.002).translate(0, y, cz), body); // raised beads moulded round the body, a pair near the foot and a pair near the shoulder
  const pw = W * 0.68, ph = Hb * 0.56, py = Hb * 0.49, fr = 0.007; // the label panel on each long face, sunk in: only its moulded rim stands proud
  for (const s of [-1, 1]) { const z = cz + s * (D / 2 + 0.0015);
    for (const [x, y, w, h] of [[0, py + ph / 2, pw + fr, fr], [0, py - ph / 2, pw + fr, fr], [-pw / 2, py, fr, ph + fr], [pw / 2, py, fr, ph + fr]]) own(new RoundedBoxGeometry(w, h, 0.004, 2, 0.0018).translate(x, y, z), body);
    if (s > 0) for (let i = 0; i <= 10; i++) { const y = py - ph / 2 + 0.012 + (ph - 0.024) * (i / 10), long = i % 5 === 0; own(new THREE.BoxGeometry(long ? 0.022 : 0.011, 0.0022, 0.002).translate(pw / 2 - 0.014 - (long ? 0.0055 : 0), y, z), body); } } // the raised volume scale up the panel's edge
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) own(new RoundedBoxGeometry(0.003, 0.006, D * 0.62, 2, 0.0015).translate(s * (W / 2 + 0.001), Hb * (0.3 + 0.12 * i), cz), body); // grip ribs across each end
  const gl = Math.max(0.09, W * 0.34), gx = -W * 0.08, ty = H - rr; // the handle, off centre away from the neck (built here, then the whole can shifted so the handle is over the hand)
  own(new THREE.CapsuleGeometry(rr, gl, 6, 14).rotateZ(Math.PI / 2).translate(gx, ty, cz), body);
  for (const s of [-1, 1]) { const px = gx + s * (gl / 2 + rr * 0.4); own(new RoundedBoxGeometry(0.03, gap + rr + 0.012, Math.min(D * 0.5, 0.05), 2, 0.01).translate(px, Hb + (gap + rr) / 2 - 0.004, cz), body); } // its two posts up from the top
  own(new RoundedBoxGeometry(gl + 0.03, 0.012, Math.min(D * 0.45, 0.05), 2, 0.005).translate(gx, Hb + 0.002, cz), body); // the web along the top under it
  const nx = W / 2 - Math.max(0.04, W * 0.13), nr = W > 0.3 ? 0.026 : 0.02, capM = new THREE.MeshStandardMaterial({ color: 0x2f6fb4, roughness: 0.5 });
  own(new THREE.CylinderGeometry(nr * 0.85, nr, 0.016, 24).translate(nx, Hb + 0.008, cz), body); // the neck
  own(new THREE.CylinderGeometry(nr * 1.15, nr * 1.15, 0.026, 28).translate(nx, Hb + 0.016 + 0.013, cz), capM); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; own(new THREE.BoxGeometry(0.003, 0.022, 0.004).rotateY(-a).translate(nx + Math.cos(a) * nr * 1.16, Hb + 0.029, cz + Math.sin(a) * nr * 1.16), capM); } // the screw cap, ribbed
  if (W > 0.22) { own(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 16).translate(-W / 2 + 0.035, Hb + 0.006, cz), capM); } // the vent cap at the far end
  for (const c of group.children) if (c.userData.own && c.geometry) c.geometry.translate(-gx, 0, 0); // the handle's middle over x = 0, where the hand holds
}
DETAIL.jerry = [{ k: 'jmat', ko: '재질', en: 'Material', opts: [['clear', '반투명 (HDPE)', 'Translucent HDPE'], ['opaque', '불투명', 'Opaque']], def: 'clear', apply: true }];
NEWK.add('jerry'); NEWGEO.jerry = jerryGeo;
