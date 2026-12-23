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
/* a rubbish bag, full and tied: a lumpy round body of thin film, gathered into a neck, the knot, the two tied ears standing up */
function trashbagGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, hb = H * 0.8, film = mats.foam.clone(); film.roughness = 0.25; film.metalness = 0; film.transparent = true; film.opacity = 0.55; film.depthWrite = false; film.side = THREE.DoubleSide; film.userData = { ...(film.userData || {}), film: true };
  const prof = []; const N = 24; for (let i = 0; i <= N; i++) { const t = i / N, y = t * hb, r = t < 0.12 ? 0.5 * Math.sin((t / 0.12) * Math.PI / 2) * 0.86 + 0.06 : t < 0.7 ? 0.5 : 0.5 * Math.cos(((t - 0.7) / 0.3) * Math.PI / 2) * 0.96 + 0.02; prof.push(new THREE.Vector2(Math.max(0.004, r), y)); }
  const g = new THREE.LatheGeometry(prof, 48), p = g.attributes.position; // round, then squashed to its width and depth and pushed about into lumps, the film creased
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), zz = p.getZ(i), a = Math.atan2(zz, x), t = y / hb, rr = Math.hypot(x, zz), lump = 1 + 0.06 * Math.sin(3 * a + 5 * t) * Math.sin(Math.PI * t) + 0.025 * Math.sin(11 * a + 17 * t) + 0.012 * Math.sin(29 * a - 9 * t), sag = 1 + 0.08 * Math.max(0, 0.35 - t);
    p.setX(i, Math.cos(a) * rr * W * lump * sag); p.setZ(i, Math.sin(a) * rr * D * lump * sag); }
  g.computeVertexNormals(); own(g.translate(0, 0, cz), film);
  { let sd = 7; const rnd = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280), cols = [0xd9d4c7, 0x8a7f6b, 0xb9c2c9, 0xe8e2d0, 0x6b6f74, 0xc9b48f]; // what is in it, seen dimly through the film: crumpled paper, a carton, wrappers
    for (let k = 0; k < 14; k++) { const t = 0.12 + 0.55 * rnd(), a = rnd() * Math.PI * 2, rr = 0.25 * rnd(), sz = (0.18 + 0.14 * rnd()) * Math.min(W, D), m = new THREE.MeshStandardMaterial({ color: cols[k % cols.length], roughness: 0.9 }), x = Math.cos(a) * rr * W, z = cz + Math.sin(a) * rr * D, y = t * hb;
      own(k % 3 ? new THREE.IcosahedronGeometry(sz * 0.5, 0).scale(1, 0.8, 1.1).rotateY(a).translate(x, y, z) : new THREE.BoxGeometry(sz, sz * 0.7, sz * 0.9).rotateY(a).rotateX(rnd()).translate(x, y, z), m); } }
  const n0 = hb - 0.02 * H, n1 = H * 0.88, nr = Math.max(0.008, W * 0.035); own(new THREE.CylinderGeometry(nr, W * 0.1, n1 - n0, 20, 1, true).translate(0, (n0 + n1) / 2, cz), film); // the gathered neck
  own(new THREE.SphereGeometry(nr * 1.6, 16, 12).scale(1.2, 0.9, 1).translate(0, n1, cz), film); // the knot
  for (const s of [-1, 1]) { const ear = new THREE.ConeGeometry(nr * 2.2, H - n1, 3, 1, true).scale(1, 1, 0.25).rotateZ(-s * 0.35).translate(s * nr * 2.2, n1 + (H - n1) / 2 - nr * 0.4, cz); own(ear, film); } // the two tied ears
  for (let k = 0; k < 6; k++) { const y = hb * (0.2 + 0.1 * k), a = k * 1.7; own(new THREE.TorusGeometry(0.004, 0.0008, 4, 10, 1.2).rotateY(a).translate(Math.cos(a) * W * 0.49, y, cz + Math.sin(a) * D * 0.49), film); } // a few creases in the film
}
NEWK.add('ctlbox'); NEWK.add('knob'); NEWK.add('trashbag'); Object.assign(NEWGEO, { ctlbox: ctlboxGeo, knob: knobGeo, trashbag: trashbagGeo });
/* a mic on a floor stand: a tripod stand with a chrome tube and a dynamic mic in its clip, or a round cast base with a vintage-style mic on a yoke; the mic at the top, angled to the mouth */
function micstandGeo(group, W, D, H) {
  const own = meshIn(group), cz = S.style === 'vintage' ? -D / 2 : -0.09, chrome = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.15, metalness: 0.95 }), blk = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.55, metalness: 0.2 }), rub = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.9 }), grille = new THREE.MeshStandardMaterial({ color: 0xc5c9ce, roughness: 0.35, metalness: 0.85, wireframe: false });
  const vin = S.style === 'vintage', tube = frameMat(vin ? blk : chrome), body = mats.foam, top = H - (vin ? 0.21 : 0.13), mid = vin ? 0.92 : 0.98;
  if (!vin) { // three legs from a hub, splayed out to rubber feet
    const hub = 0.16, R = Math.min(W, D) / 2 - 0.02; /* the hub well forward: one leg back, two out either side of the singer's feet */ own(new THREE.CylinderGeometry(0.03, 0.036, 0.07, 20).translate(0, hub, cz), blk);
    for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + (k * Math.PI * 2) / 3, f = new V3(Math.cos(a) * R, 0.016, cz - Math.sin(a) * R); own(cylAt(new V3(Math.cos(a) * 0.03, hub - 0.02, cz - Math.sin(a) * 0.03), f, 0.009), tube); own(new THREE.SphereGeometry(0.016, 14, 10).scale(1.3, 0.9, 1.3).translate(f.x, 0.014, f.z), rub); own(cylAt(new V3(Math.cos(a) * 0.028, hub - 0.03, cz - Math.sin(a) * 0.028), new V3(Math.cos(a) * 0.16, 0.012 + (hub - 0.03) * 0.45, cz - Math.sin(a) * 0.16).lerp(f, 0.0), 0.005), tube); } // the legs, their braces, the feet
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
}
NEWK.add('micstand'); NEWGEO.micstand = micstandGeo;
DETAIL.micstand = [{ ...FRAME_ROW('chrome'), ko: '스탠드 재질', en: 'Stand material' }]; // the body (the handle, or the vintage mic's neck and yoke) takes the product colour and material; the stand its own; the grille stays metal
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
