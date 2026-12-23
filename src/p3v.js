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
