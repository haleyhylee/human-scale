/* batch J: medical (casts fitted to the person, a syringe, a dental chair, an operating table), an arched doorway, a folding hand fan */
const castM = () => mats.foam; // the cast takes the product colour (orange until picked)
const castEdge = () => new THREE.MeshStandardMaterial({ color: 0xdcdad2, roughness: 1 });

/* a cast on the right forearm (watch frame: y along the forearm toward the hand, z out of the back of the wrist, the origin WATCH_UP short of the wrist):
   a plaster tube from just below the elbow to the wrist, made to this person's forearm a few mm out, a soft cuff rolled over at each end */
function castArmGeo(group) {
  const own = meshIn(group), A = S.A, V2 = THREE.Vector2; if (!A) return;
  const pr = limbProfiles(A, PERSONAS[S.persona]).arm[1], L = A.forearm, pts = [], t0 = 0.16, t1 = 0.985, n = 24, th = 0.009;
  const yAt = (t) => WATCH_UP - (1 - t) * L;
  pts.push(new V2(profAt(pr, t0) + 0.003, yAt(t0) - 0.004));
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * (i / n); pts.push(new V2(profAt(pr, t) + 0.003 + th, yAt(t))); }
  pts.push(new V2(profAt(pr, t1) + 0.003, yAt(t1) + 0.004));
  own(new THREE.LatheGeometry(pts, 40), castM());
  for (const t of [t0 + 0.02, t1 - 0.012]) own(new THREE.TorusGeometry(profAt(pr, t) + 0.004 + th * 0.4, 0.005, 8, 40).rotateX(Math.PI / 2).translate(0, yAt(t), 0), castEdge()); // the cuffs
}

/* a cast on the right shin and foot (frame: origin at the ankle, y up the shin to the knee, z forward): the leg part made to this person's calf, a boot over the foot with a rocker sole */
function castLegGeo(group) {
  const own = meshIn(group), A = S.A; if (!A) return;
  const pr = limbProfiles(A, PERSONAS[S.persona]).leg[1], L = A.shank, th = 0.01, y1 = L * 0.82;
  const rAt = (y) => profAt(pr, 1 - Math.max(0, y) / L) + 0.004 + th;
  const ay = A.ankleY || 0.066, fl = A.footL || 0.26, k = fl / 0.26, fw = (A.footW || 0.096) + 0.034, heelZ = -0.068 * k, toeZ = heelZ + fl * 0.83;
  const bot = (z) => -(ay + 0.005) + 0.07 * (z - heelZ) - 0.015, top = (z) => THREE.MathUtils.lerp(0.024, -0.013, THREE.MathUtils.clamp((z - 0.03 * k) / (toeZ - 0.03 * k), 0, 1)); // under the sole and over the instep, a finger's width off the foot
  const mid = (z) => (bot(z) + top(z)) / 2, half = (z) => (top(z) - bot(z)) / 2;
  // one rigid shell in an L: down the shin, round the heel and ankle, along the foot to the base of the toes, its section blending from round to a flattened box
  const path = new THREE.CatmullRomCurve3([new V3(0, y1, 0), new V3(0, y1 * 0.5, 0), new V3(0, 0.1, 0), new V3(0, 0.03, -0.006 * k), new V3(0, -0.032, -0.018 * k), new V3(0, mid(0.035 * k), 0.035 * k), new V3(0, mid(0.09 * k), 0.09 * k), new V3(0, mid(toeZ), toeZ)], false, 'centripetal');
  const fh = half(toeZ) * 2, fc = mid(toeZ);
  const nU = 80, nV = 36, pos = [], idx = [], B = new V3(1, 0, 0);
  const len = path.getLength(), uFoot = (len - (toeZ - 0.035 * k)) / len;
  for (let i = 0; i <= nU; i++) { const u = i / nU, c = path.getPointAt(u), T = path.getTangentAt(u), N = new V3().crossVectors(T, B).normalize(), f = THREE.MathUtils.smoothstep(u, uFoot - 0.12, uFoot + 0.02), r = rAt(c.y);
    const a = r + (fw / 2 - r) * f, b = r + (Math.max(half(Math.max(c.z, 0.03 * k)), 0) - r) * f, pw = 1 - 0.3 * f; // half width, half depth, how boxy
    for (let j = 0; j <= nV; j++) { const t = (j / nV) * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t), x = Math.sign(cs) * Math.pow(Math.abs(cs), pw) * a, y = Math.sign(sn) * Math.pow(Math.abs(sn), pw) * b; const p = c.clone().addScaledVector(B, x).addScaledVector(N, y); pos.push(p.x, p.y, p.z); } }
  for (let i = 0; i < nU; i++) for (let j = 0; j < nV; j++) { const a = i * (nV + 1) + j, b = (i + 1) * (nV + 1) + j; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, castM());
  own(new THREE.TorusGeometry(rAt(y1) - th * 0.4, 0.006, 8, 40).rotateX(Math.PI / 2).translate(0, y1, 0), castEdge()); // the soft cuff under the knee
  own(new THREE.TorusGeometry(1, 0.006, 8, 36).scale(fw / 2 - 0.003, fh / 2 - 0.003, 1).translate(0, fc, toeZ), castEdge()); // and where the toes come out
}

/* a head bandage: gauze wound round the skull a few mm out, from the brow over the crown, in overlapping turns, a pad of gauze on the side (head frame as a cap's) */
function castHeadGeo(group) {
  const A = S.A; if (!A) return; const hh = A.headH, own = meshIn(group), c0 = new V3(0, HEAD_EGG.cy * hh, HEAD_EGG.cz * hh), gap = 0.0035;
  const yF = (HEAD_MESH.eye[0] + 0.2) * hh, yB = -0.05 * hh, yS = 0.09 * hh; // the lower edge: above the brows, over the ears, under the back of the skull
  const ra = ((yF + yB) / 2 + yS) / 2, rc = ((yF + yB) / 2 - yS) / 2, rb = (yF - yB) / 2, yRim = (ph) => ra + rb * Math.cos(ph) + rc * Math.cos(2 * ph);
  const dir = (ph, t) => new V3(Math.sin(t) * Math.sin(ph), Math.cos(t), Math.sin(t) * Math.cos(ph)).normalize();
  const skin = (ph, t, o) => { const d = dir(ph, t); return c0.clone().addScaledVector(d, eggRay(d.x, d.y, d.z) * hh + gap + o); };
  const tAt = (ph, y) => { let lo = 0.02, hi = 2.7; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (skin(ph, m, 0).y > y) lo = m; else hi = m; } return (lo + hi) / 2; };
  const nU = 96, nV = 30, pos = [], idx = [], ends = [];
  for (let j = 0; j <= nU; j++) { const ph = (j / nU) * Math.PI * 2; ends.push(tAt(ph, yRim(ph))); }
  for (let j = 0; j <= nU; j++) { const ph = (j / nU) * Math.PI * 2; for (let i = 0; i <= nV; i++) { const s = i / nV, wr = 0.0016 * Math.abs(Math.sin(s * Math.PI * 4.5 + ph * 0.5)); const p = skin(ph, s * ends[j], 0.002 + wr); pos.push(p.x, p.y, p.z); } } // the turns, each a little proud of the last
  for (let j = 0; j < nU; j++) for (let i = 0; i < nV; i++) { const a = j * (nV + 1) + i, b = (j + 1) * (nV + 1) + i; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  own(g, new THREE.MeshStandardMaterial({ color: 0xf6f5f0, roughness: 1, side: THREE.DoubleSide }));
}
function castGeo(group) { const st = S.style; if (st === 'leg') castLegGeo(group); else if (st === 'head') castHeadGeo(group); else castArmGeo(group); }
DETAIL.cast = [{ k: 'sling', ko: '팔걸이(목에 걸기)', en: 'Arm sling', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', show: () => S.style === 'arm' }, { k: 'slingC', ko: '슬링 색상', en: 'Sling colour', opts: [['sky', '하늘', 'Sky blue'], ['char', '차콜', 'Charcoal'], ['navy', '네이비', 'Navy'], ['beige', '베이지', 'Beige']], def: 'sky', show: () => S.style === 'arm' && dv('sling') !== 'off' }, MAT_ROW];

/* a syringe as a real one is made (KD Scientific datasheet: outside diameter, barrel length, assembled length): the thumb pad and the cross-ribbed plunger rod, the rubber stopper with its two ribs, the clear barrel with printed graduations and its finger flange, the shoulder and luer tip, the coloured needle hub and the bare needle with its bevel */
const SYR_KDS = { syringe1: [6.4, 84.7, 94.8], syringe3: [10.8, 65.1, 74.9], syringe5: [13.7, 73.8, 87], syringe: [17.3, 85.3, 98.5], syringe20: [21.55, 102.4, 115.1], syringe50: [30.9, 120.3, 150] }; // outside diameter, barrel length, assembled length (plunger in), mm
function syrDims(W, H) { // the parts' sizes at this size, in metres: the plunger drawn back 30 % of the barrel, an 8 mm shoulder and tip, a needle 30 % of the barrel long
  const sp = SYR_KDS[S.pkey] || SYR_KDS.syringe, [od, cyl, tot] = sp, Hmm = tot - cyl + 0.3 * cyl + cyl + 8 + 0.3 * cyl, u = (x) => (x / 1000) * (H / (Hmm / 1000)), R = W * 0.32;
  return { u, R, Ri: R - Math.min(u(0.9), R * 0.15), b0: u(tot - 0.7 * cyl), bL: u(cyl), ft: u(2.2), padT: u(2.5), fw: Math.max(R * 4.6, R * 2 + u(11)), fd: R * 2.3 };
}
const syringeLay = (W, D, H) => { const b = Math.max(0.008, Math.min(W, D) * 0.64 + 0.002); return { hw: b, hd: b, hc: H * 0.6 }; };
function syringeGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, d = syrDims(W, H), { u, R, Ri, b0, bL, ft, padT } = d, y1 = b0 + bL, ys = b0 + 0.7 * bL, sh = u(6);
  const clear = new THREE.MeshPhysicalMaterial({ color: 0xf4f8fb, roughness: 0.06, transmission: 0.85, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
  const clearF = new THREE.MeshPhysicalMaterial({ color: 0xeef4f7, roughness: 0.15, transparent: true, opacity: 0.55, depthWrite: false }), rub = new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.7 }), ink = darkM();
  own(new THREE.CylinderGeometry(R * 1.35, R * 1.35, padT, 28).translate(0, padT / 2, cz), mats.foam); // the thumb pad
  const rl = ys - sh - padT; own(new THREE.BoxGeometry(Ri * 1.8, rl, u(1.3)).translate(0, padT + rl / 2, cz), mats.foam); own(new THREE.BoxGeometry(u(1.3), rl, Ri * 1.8).translate(0, padT + rl / 2, cz), mats.foam); // the cross-ribbed rod
  own(new THREE.CylinderGeometry(Ri * 0.85, Ri * 0.85, u(1.2), 20).translate(0, ys - sh - u(0.6), cz), mats.foam); // its head under the stopper
  own(new THREE.CylinderGeometry(Ri * 0.97, Ri * 0.97, sh, 24).translate(0, ys - sh / 2, cz), rub); for (const k of [0.2, 0.8]) own(new THREE.CylinderGeometry(Ri, Ri, sh * 0.18, 24).translate(0, ys - sh * k, cz), rub); own(new THREE.ConeGeometry(Ri * 0.97, u(1.5), 24).translate(0, ys + u(0.75), cz), rub); // the rubber stopper, two ribs and a pointed face
  own(new THREE.CylinderGeometry(Ri * 0.96, Ri * 0.96, y1 - ys - u(1.5), 24).translate(0, (ys + u(1.5) + y1) / 2, cz), new THREE.MeshStandardMaterial({ color: 0xd6ecf5, roughness: 0.1, transparent: true, opacity: 0.45, depthWrite: false })); // the dose drawn up
  own(new THREE.CylinderGeometry(R, R, bL + ft, 32, 1, true).translate(0, b0 - ft + (bL + ft) / 2, cz), clear); own(new THREE.CylinderGeometry(Ri, Ri, bL, 32, 1, true).translate(0, b0 + bL / 2, cz), clear); // the barrel, its wall
  const fl = new RoundedBoxGeometry(d.fw, ft, d.fd, 3, Math.min(d.fd * 0.48, u(4))); own(fl.translate(0, b0 - ft / 2, cz), clearF); // the finger flange across the two fingers
  for (let i = 0; i <= 10; i++) { const y = y1 - u(1) - (bL - u(4)) * (i / 10), long = i % 5 === 0; own(new THREE.CylinderGeometry(R + 0.0002, R + 0.0002, u(0.35), 32, 1, true, -(long ? 0.55 : 0.32), long ? 1.1 : 0.64).translate(0, y, cz), ink); } // printed graduations, every fifth longer
  own(new THREE.CylinderGeometry(R * 0.36, R, u(2.5), 32, 1, true).translate(0, y1 + u(1.25), cz), clear); own(new THREE.CircleGeometry(R * 0.36, 24).rotateX(-Math.PI / 2).translate(0, y1 + u(2.5), cz), clearF); // the shoulder
  const tr = Math.max(u(1.9), R * 0.22); own(new THREE.CylinderGeometry(tr * 0.85, tr, u(5.5), 16).translate(0, y1 + u(2.5) + u(2.75), cz), clearF); // the luer tip
  const hub = new THREE.MeshStandardMaterial({ color: 0x3a8fd6, roughness: 0.35, transparent: true, opacity: 0.85 }), hb = y1 + u(3.5), hr = Math.max(u(3.4), tr * 1.6);
  own(new THREE.CylinderGeometry(hr * 0.8, hr, u(6), 8).translate(0, hb + u(3), cz), hub); own(new THREE.CylinderGeometry(u(0.9), hr * 0.8, u(2.5), 12).translate(0, hb + u(7.25), cz), hub); // the needle hub (its colour the gauge's), eight-sided for the fingers
  const n0 = hb + u(8.5), nl = H - n0, nr = Math.max(u(0.25), 0.00022); own(new THREE.CylinderGeometry(nr, nr, nl - u(1.6), 8).translate(0, n0 + (nl - u(1.6)) / 2, cz), mats.metal); own(new THREE.ConeGeometry(nr, u(1.6), 8).translate(0, H - u(0.8), cz), mats.metal); // the bare needle and its bevelled point
}
/* how a syringe is held to inject: the barrel between the index and middle fingers, the flange resting on them, the thumb under the plunger's pad to push it */
function syringePlan(HD, P) {
  const d = syrDims(P.W, P.H), F0 = HD.fingers[0], F1 = HD.fingers[1], a1 = deg(68), s = 0.55 * F0.L[0], xa = Math.max(s * Math.sin(a1), HD.palmT / 2 + d.R * 1.35 + 0.004), yc = (F0.y + F1.y) / 2 + s * Math.cos(a1), r0 = Math.max(F0.r[0], F1.r[0]);
  const need = 2 * (d.R + r0) + 0.0016, extra = Math.max(0, need - Math.abs(F1.z - F0.z)) / 2, sg = Math.asin(Math.min(0.55, extra / xa)), si = F0.z < F1.z ? 1 : -1, za = (F0.z + F1.z) / 2;
  const f = [[a1, deg(62), deg(30)], [a1, deg(66), deg(32)], [deg(84), deg(96), deg(60)], [deg(86), deg(98), deg(62)]], sp = [-si * sg, si * sg, si * sg * 0.9, si * sg * 0.8];
  const y0 = yc - r0 - 0.0005 - d.b0, T = HD.thumb, tip = new V3(xa, y0 - T.r[1] * 0.85, za), th = thumbIK(HD, tip, new V3(0.3, -0.4, -1).normalize());
  return { kind: 'grip', hp: { f, sp, tm: th.tm, tq: th.tq, t: th.t }, off: new V3(xa, y0 + P.H / 2, za), swap: false, syr: true };
}
DETAIL.syringe = [];

/* a dental chair: a pedestal on a base plate, the chair reclined (seat, back, a headrest), an arm with the operator's light over the head, an instrument tray on a swing arm, a cuspidor with a bowl and a cup filler */
function dentalGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, up = mats.foam, wh = new THREE.MeshStandardMaterial({ color: 0xf1f2f0, roughness: 0.5 }), dk = darkM(), sy = 0.5, bk = 0.62;
  kit(group, wh).box(W * 0.7, 0.04, D * 0.45, 0, 0.02, cz + D * 0.05, 0, 0.01); own(new THREE.CylinderGeometry(0.12, 0.16, sy - 0.085, 24).translate(0, 0.04 + (sy - 0.085) / 2, cz + D * 0.05), wh); // base plate, the lift column up into the seat's underside
  kit(group, up).box(W * 0.72, 0.1, D * 0.34, 0, sy, cz + D * 0.12, 0, 0.04); // the seat
  kit(group, up).box(W * 0.62, 0.09, D * 0.28, 0, sy + 0.02, cz + D * 0.36, 0, 0.035); // the leg rest, sloping down to the foot (front)
  const g = new THREE.Group(); g.position.set(0, sy + 0.03, cz - D * 0.04); g.rotation.x = -(Math.PI / 2 - bk); group.add(g); const o = meshIn(g); // the back, reclined
  o(new RoundedBoxGeometry(W * 0.66, D * 0.36, 0.1, 3, 0.04).translate(0, D * 0.18, -0.05), up); o(new RoundedBoxGeometry(W * 0.34, 0.2, 0.08, 3, 0.03).translate(0, D * 0.36 + 0.11, -0.03), up); for (const k of [-1, 1]) o(new THREE.BoxGeometry(0.02, 0.05, 0.02).translate(k * 0.06, D * 0.36 + 0.005, -0.06), wh); // backrest, headrest on its two sliding posts
  for (const s of [-1, 1]) kit(group, wh).box(0.06, 0.05, D * 0.22, s * (W * 0.36 + 0.02), sy + 0.17, cz + D * 0.1, 0, 0.02); // armrests
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.015, 0.015, 0.17, 10).translate(s * (W * 0.36 + 0.008), sy + 0.085, cz + D * 0.04), wh); // their posts, set into the seat's sides
  const px = W / 2 - 0.05, pz = cz - D * 0.2; const link = (x0, x1, z) => kit(group, wh).box(Math.abs(x1 - x0), 0.03, 0.12, (x0 + x1) / 2, 0.015, z, 0, 0.008); link(0, px, pz); link(-W / 2 - 0.12, 0, cz - D * 0.08); link(0, W / 2 + 0.25, cz + D * 0.12 - 0.25); // floor arms from the base plate out to the light post, the cuspidor and the tray table: one unit
  own(new THREE.CylinderGeometry(0.035, 0.04, H - 0.1, 16).translate(px, (H - 0.1) / 2, pz), wh); // the light pole behind
  const lz = cz - D * 0.12, ly = H - 0.08; own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(px, H - 0.1, pz), new V3(px * 0.5, H - 0.02, pz + 0.05), new V3(0, ly + 0.045, lz)]), 20, 0.018, 10), wh); own(new THREE.SphereGeometry(0.042, 16, 12).translate(px, H - 0.1, pz), wh); // its arm, from a swivel knuckle on the post's top to the light head's top
  own(new RoundedBoxGeometry(0.3, 0.07, 0.14, 3, 0.03).translate(0, ly, lz), wh); own(new THREE.PlaneGeometry(0.22, 0.08).rotateX(Math.PI / 2).translate(0, ly - 0.036, lz), glowM(0xfffbe8, 1.4)); // the light head
  const cx = -W / 2 - 0.12; kit(group, wh).box(0.22, 0.75, 0.3, cx, 0.375, cz - D * 0.08, 0, 0.03); own(new THREE.LatheGeometry([new THREE.Vector2(0.02, 0), new THREE.Vector2(0.09, 0.03), new THREE.Vector2(0.1, 0.06), new THREE.Vector2(0.095, 0.06), new THREE.Vector2(0.08, 0.03), new THREE.Vector2(0.015, 0.008)], 32).translate(cx, 0.75, cz - D * 0.08), new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.15 })); // the cuspidor and its bowl
  const tx = W / 2 + 0.25, tz = cz + D * 0.12; own(new THREE.CylinderGeometry(0.02, 0.02, 0.88, 12).translate(tx, 0.44, tz - 0.25), wh); kit(group, wh).box(0.42, 0.03, 0.3, tx, 0.9, tz, 0, 0.01); kit(group, wh).box(0.05, 0.03, 0.26, tx, 0.9, tz - 0.14, 0, 0.01); // the tray table
  for (let i = 0; i < 5; i++) own(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 10).rotateX(Math.PI / 2).translate(tx - 0.12 + i * 0.06, 0.921, tz), i % 2 ? mats.metal : dk); // handpieces on the tray
}
DETAIL.dental = [];

/* an operating table: a narrow padded top in sections on a column, a cross-shaped base on castors, arm boards out at the sides, a surgical light on a stand beside it */
const OPT_TOP = 0.88; // the operating table's padded top (m)
const OPT_ARMZ = (D) => -D + 0.07 + 0.255 * (S.A ? S.A.H / S.scale : 1.7); // the arm boards at the patient's shoulders
function optableGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.3, metalness: 0.6 }), pad = mats.foam, tw = Math.min(W, 0.56), th = OPT_TOP + 0.02;
  kit(group, st).box(0.4, 0.08, 0.9, 0, 0.06, cz, 0, 0.02); for (const z of [-0.4, 0.4]) for (const x of [-0.17, 0.17]) own(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 14).rotateZ(Math.PI / 2).translate(x, 0.025, cz + z), darkM()); // the base, its castors
  own(new THREE.BoxGeometry(0.22, th - 0.2, 0.3).translate(0, 0.1 + (th - 0.2) / 2, cz), st); kit(group, st).box(tw, 0.04, D - 0.02, 0, th - 0.1, cz, 0, 0.008); // the column up to the top's frame
  const secs = [0.36, 0.7, 0.55, 0.3]; let z = -D + 0.01; secs.forEach((L) => { const l = L * (D - 0.02) / 1.91; kit(group, pad).box(tw - 0.01, 0.06, l - 0.006, 0, th - 0.05, z + l / 2, 0, 0.02); z += l; }); // the padded sections on the frame, head to foot
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.01, 0.03, D - 0.1).translate(s * (tw / 2 + 0.005), th - 0.1, cz), st); // the side rails on the frame's edges
  const az = OPT_ARMZ(D), al = Math.min(0.6, W / 2 - tw / 2 + 0.05);
  for (const s of [-1, 1]) { // an arm board each side at the shoulders: a clamp on the side rail, a hinge, a steel plate out from it with its pad on top, a strut back under it
    const x0 = s * (tw / 2 + 0.01);
    own(new THREE.BoxGeometry(0.03, 0.06, 0.09).translate(x0 + s * 0.015, th - 0.1, az), st); // the rail clamp
    own(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 14).rotateX(Math.PI / 2).translate(x0 + s * 0.03, th - 0.065, az), st); // its hinge
    own(new THREE.BoxGeometry(al, 0.016, 0.12).translate(x0 + s * (0.03 + al / 2), th - 0.057, az), st); // the plate, resting on the hinge
    kit(group, pad).box(al, 0.04, 0.14, x0 + s * (0.03 + al / 2), th - 0.029, az, 0, 0.015); // the pad on it
    own(cylAt(new V3(x0 + s * 0.03, th - 0.125, az), new V3(x0 + s * (0.03 + al * 0.55), th - 0.065, az), 0.008), st); // the strut from the clamp up under the plate
  }
  const lx = W / 2 - 0.15, lz = -D + 0.25, hz = OPT_ARMZ(D) + 0.25, hy = H - 0.27; own(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 24).translate(lx, 0.015, lz), st); own(new THREE.CylinderGeometry(0.025, 0.025, H - 0.25, 12).translate(lx, (H - 0.25) / 2, lz), st); // the light's stand
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(lx, H - 0.26, lz), new V3(lx * 0.45, H - 0.1, (lz + hz) / 2), new V3(0, H - 0.14, hz), new V3(0, hy + 0.04, hz)]), 24, 0.02, 10), st); // its arm, curving over and down into the light head's top
  own(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16).translate(0, hy + 0.06, hz), st); // the swivel where they meet
  own(new THREE.CylinderGeometry(0.28, 0.32, 0.1, 32).translate(0, hy, hz), new THREE.MeshStandardMaterial({ color: 0xeef0f2, roughness: 0.4 })); own(new THREE.CircleGeometry(0.27, 32).rotateX(Math.PI / 2).translate(0, hy - 0.051, hz), glowM(0xffffff, 1.6)); // the light head over the chest, lit underneath
}
DETAIL.optable = [];

/* an arched doorway: a casing of two jambs and a half-round head round an opening; or a partition wall with the arch cut through it */
function archGeo(group, W, D, H) {
  const own = meshIn(group), wall = S.style === 'wall', ow = wall ? Math.min(W - 0.3, 0.9) : Math.max(0.3, W - 2 * (+dv('archF') || 70) / 1000), R = ow / 2, sh = H - (wall ? 0.25 : (+dv('archF') || 70) / 1000) - R; // the opening's width, its spring height
  const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.lineTo(-W / 2, 0);
  const hole = new THREE.Path(); hole.moveTo(-R, 0); hole.lineTo(-R, sh); hole.absarc(0, sh, R, Math.PI, 0, true); hole.lineTo(R, 0); hole.lineTo(-R, 0); s.holes.push(hole);
  if (wall) { own(new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -D), mats.foam); }
  else { const o = new THREE.Shape(); const fw = (+dv('archF') || 70) / 1000, Ro = R + fw; o.moveTo(-Ro, 0); o.lineTo(-Ro, sh); o.absarc(0, sh, Ro, Math.PI, 0, true); o.lineTo(Ro, 0); o.lineTo(R, 0); o.lineTo(R, sh); o.absarc(0, sh, R, 0, Math.PI, false); o.lineTo(-R, 0); o.lineTo(-Ro, 0);
    own(new THREE.ExtrudeGeometry(o, { depth: D, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -D + 0.004), mats.foam); }
}
DETAIL.arch = [{ ...DR('archF', '아치 두께 (mm)', 'Arch band width (mm)', 30, 250, 70), show: () => S.style !== 'wall' }, MAT_ROW];

/* a folding hand fan: bamboo ribs on a rivet at the foot, a pleated paper leaf over their upper part; Play spreads it open in a sweep */
const HFAN_PY = 0.095, hfanLay = (W, D, H) => ({ hw: 0.014, hd: Math.max(0.012, D), hc: 0.042 }); // the rivet sits clear above the fist // the hand round the stacked stick ends below the rivet: the leaf fans out above the fist, never through it
function hfanGeo(group, W, D, H) {
  const RIBC = { wood: [0xb48a5a, 0.6], bamboo: [0xd8bf86, 0.5], black: [0x1f1f22, 0.35], white: [0xf2efe8, 0.45], red: [0x9a2a22, 0.35] }, rc = RIBC[dv('ribc') || 'prod'] || [mats.foam.color.getHex(), 0.5];
  const N = 15, py = HFAN_PY, cz = -D / 2, rL = H - py, rib = new THREE.MeshStandardMaterial({ color: rc[0], roughness: rc[1] }), paper = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.85, side: THREE.DoubleSide }), own = meshIn(group);
  own(new THREE.CylinderGeometry(0.0045, 0.0045, D + 0.003, 16).rotateX(Math.PI / 2).translate(0, py, cz), mats.metal); // the rivet
  own(new RoundedBoxGeometry(0.013, py + 0.004, D, 2, 0.003).translate(0, (py + 0.004) / 2, cz), rib); // the stick ends stacked below the rivet: the part the hand holds
  const ribs = []; for (let i = 0; i < N; i++) { const g = new THREE.Group(); g.position.set(0, py, cz + (i - (N - 1) / 2) * (D / N)); group.add(g); const guard = i === 0 || i === N - 1; meshIn(g)(new THREE.BoxGeometry(guard ? 0.012 : 0.007, rL, guard ? 0.0022 : 0.0012).translate(0, rL / 2 - 0.006, 0), rib); ribs.push(g); }
  const leaf = new THREE.Mesh(new THREE.BufferGeometry(), paper); leaf.castShadow = true; leaf.position.set(0, py, cz); group.add(leaf);
  const r0 = rL * 0.4, r1 = rL - 0.004;
  group.userData.canopy = { dur: 0.9, set: (e) => {
    const sp = 0.04 + e * 2.5, pos = [], idx = []; // the spread, closed to about 145 degrees
    ribs.forEach((g, i) => { g.rotation.z = -sp / 2 + (sp * i) / (N - 1); });
    const M = (N - 1) * 2; for (let k = 0; k <= M; k++) { const a = -sp / 2 + (sp * k) / M, z = (k % 2 ? 1 : -1) * Math.min(0.006, sp * 0.004) + 0.0005; for (const r of [r0, r1]) pos.push(-Math.sin(a) * r, Math.cos(a) * r, z); } // the pleats: folds out and in between the ribs
    for (let k = 0; k < M; k++) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    leaf.geometry.dispose(); leaf.geometry = new THREE.BufferGeometry(); leaf.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); leaf.geometry.setIndex(idx); leaf.geometry.computeVertexNormals();
  } };
  group.userData.canopy.set(0);
}
DETAIL.hfan = [MAT_ROW, { k: 'ribc', ko: '살 색', en: 'Rib colour', opts: [['prod', '제품 색', 'Product colour'], ['wood', '나무', 'Wood'], ['bamboo', '대나무', 'Bamboo'], ['black', '검정', 'Black'], ['white', '흰색', 'White'], ['red', '빨강', 'Red']], def: 'prod', apply: true }];

NEWK.add('cast'); NEWK.add('syringe'); NEWK.add('dental'); NEWK.add('optable'); NEWK.add('arch'); NEWK.add('hfan'); NEWK.add('crutch'); NEWK.add('sauna'); NEWK.add('barre'); NEWK.add('vault'); NEWK.add('hjump'); NEWK.add('pullup'); NEWK.add('yacht'); NEWK.add('pslide'); NEWK.add('conveyor'); NEWK.add('bow'); NEWK.add('atarget'); NEWK.add('pistol'); NEWK.add('rifle'); NEWK.add('magnif'); NEWK.add('cutter'); NEWK.add('troll2'); NEWK.add('glue'); NEWK.add('ruler'); NEWK.add('tmeas');
Object.assign(NEWGEO, { cast: castGeo, syringe: syringeGeo, dental: dentalGeo, optable: optableGeo, arch: archGeo, hfan: hfanGeo, crutch: crutchGeo, sauna: saunaGeo, barre: barreGeo, vault: vaultGeo, hjump: hjumpGeo, pullup: pullupGeo, yacht: yachtGeo, pslide: pslideGeo, conveyor: conveyorGeo, bow: bowGeo, atarget: atargetGeo, pistol: pistolGeo, rifle: rifleGeo, magnif: magnifGeo, cutter: cutterGeo, troll2: troll2Geo, glue: glueGeo, ruler: rulerGeo, tmeas: tmeasGeo });

/* the arm sling: a fabric pouch cradling the cast, its strap up over the far shoulder, round the back of the neck and down to the elbow end; built each pose in world space (the person moves) */
function castSling(P, arms) {
  const old = product.getObjectByName('sling'), on = !!(P && S.source === 'box' && S.look === 'cast' && S.style === 'arm' && S.place === 'hand' && dv('sling') !== 'off' && arms && arms[0] && S.A);
  const drop = () => { if (old) { product.remove(old); old.traverse((o) => o.geometry && o.geometry.dispose()); } };
  if (!on) { drop(); return; }
  const key = [arms[0].el, arms[0].wr, product.position, P.neckBase].map((v) => v.toArray().map((x) => x.toFixed(4)).join()).join('|') + product.quaternion.toArray().map((x) => x.toFixed(4)).join() + S.persona + dv('slingC');
  if (old && old.userData.key === key) return; // unchanged since the last frame
  drop();
  // two padded half-moon cuffs, one by the elbow and one at the wrist, each hung from a strap that runs straight up to a shoulder and round the back of the neck
  const A = S.A, nb = P.neckBase, el = arms[0].el.clone(), wr = arms[0].wr.clone(), ax = wr.clone().sub(el), L = ax.length(); ax.normalize(); // human-local
  const up = new V3(0, 1, 0); up.addScaledVector(ax, -up.dot(ax)).normalize(); const sd = new V3().crossVectors(ax, up).normalize();
  const pr = limbProfiles(A, PERSONAS[S.persona]).arm[1], g = new THREE.Group(); g.name = 'sling'; g.userData.key = key;
  const SC = { sky: [0x9fd0e6, 0xf2f7fa], char: [0x33373f, 0x23262c], navy: [0x27324d, 0x1b2338], beige: [0xd8c9ae, 0xbfae90] }[dv('slingC')] || [0x9fd0e6, 0xf2f7fa];
  const cloth = new THREE.MeshStandardMaterial({ color: SC[0], roughness: 0.95, side: THREE.DoubleSide }), trim = new THREE.MeshStandardMaterial({ color: SC[1], roughness: 0.9 });
  human.updateMatrixWorld(true); product.updateMatrixWorld(true); const toP = new THREE.Matrix4().copy(product.matrixWorld).invert().multiply(human.matrixWorld);
  const add = (geo, m) => { geo.applyMatrix4(toP); const me = new THREE.Mesh(geo, m); me.castShadow = true; g.add(me); };
  const mesh = (pos, idx) => { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(idx); gg.computeVertexNormals(); return gg; };
  const cuff = (u0, u1) => { // a pouch like a dumpling: round underneath the arm, its two sides meeting in one seam above it, highest in the middle where the strap is sewn; open at both ends for the arm
    let r = 0; for (let k = 0; k <= 8; k++) r = Math.max(r, profAt(pr, Math.min(1, u0 + (u1 - u0) * k / 8))); r += 0.012; // over the cast
    const c = el.clone().addScaledVector(ax, L * (u0 + u1) / 2), a = L * (u1 - u0) / 2, R = r + 0.012, H0 = 0.055, nW = 24, K = 8, nC = 28;
    const at = (w, x, t) => c.clone().addScaledVector(ax, w).addScaledVector(sd, x).addScaledVector(up, t);
    const section = (w) => { const h = R + 0.004 + H0 * Math.pow(Math.max(0, 1 - (w / a) ** 2), 0.7), al = Math.acos(R / h), pts = [];
      for (let k = 0; k < K; k++) { const f = k / K; pts.push([R * Math.sin(al) * f, h + (R * Math.cos(al) - h) * f]); } // the seam down to where the side meets the round
      for (let k = 0; k <= nC; k++) { const g = al + (k / nC) * (2 * Math.PI - 2 * al); pts.push([R * Math.sin(g), R * Math.cos(g)]); } // round under the arm
      for (let k = K - 1; k >= 1; k--) { const f = k / K; pts.push([-R * Math.sin(al) * f, h + (R * Math.cos(al) - h) * f]); } return pts.map(([x, t]) => at(w, x, t)); };
    const rows = []; for (let i = 0; i <= nW; i++) rows.push(section(-a + (2 * a * i) / nW));
    const m = rows[0].length, pos = [], idx = []; rows.forEach((row) => row.forEach((p) => pos.push(p.x, p.y, p.z)));
    for (let i = 0; i < nW; i++) for (let j = 0; j < m; j++) { const p0 = i * m + j, p1 = i * m + (j + 1) % m, q0 = p0 + m, q1 = p1 + m; idx.push(p0, q0, p1, p1, q0, q1); }
    add(mesh(pos, idx), cloth);
    for (const row of [rows[0], rows[nW]]) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(row, true), 80, 0.003, 5, true), trim); // the bound edges round the two openings
    const seam = rows.map((row) => row[0]); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam), 40, 0.0025, 5, false), trim); // the seam along the top
    return seam[nW / 2].clone();
  };
  const tips = [cuff(0.1, 0.42), cuff(0.56, 0.9)];
  // the straps: straight up from each cuff to the shoulder top, over it and round the back of the neck, kept just off the skin
  const sgn = Math.sign(el.x - nb.x) || 1, C = (x) => new V3(nb.x + x, nb.y - 0.07, nb.z - 0.005);
  const lift = (q) => { const x = q.x - nb.x, cc = C(x), dir = q.clone().sub(cc); dir.x = 0; if (dir.lengthSq() < 1e-8) return q; dir.normalize(); const h = torsoSkin(cc.clone().sub(nb).addScaledVector(dir, 0.5), cc.clone().sub(nb)); if (!h) return q; const s = h.add(nb).addScaledVector(dir, 0.012); return q.clone().sub(cc).dot(dir) < s.clone().sub(cc).dot(dir) ? new V3(q.x, s.y, s.z) : q; };
  const sh = (x, y, z) => new V3(nb.x + x, nb.y + y, nb.z + z);
  // the front of each strap hangs taut: a straight run from the cuff up to where it meets the chest, then over the shoulder (the string's hull over the body, seen from the side)
  const front = (tip, s) => { const tx = tip.x - nb.x, x0 = (A.neckR || 0.05) + 0.032, x = s * Math.min(Math.max(0.11, x0), Math.max(x0, s * tx > 0 ? Math.abs(tx) : x0)), pts = [[tip.y - nb.y, tip.z - nb.z]];
    for (const xe of [x - 0.0135, x, x + 0.0135]) { // both edges of the webbing as well as its middle
      for (let y = tip.y - nb.y + 0.01; y < -0.07; y += 0.01) { const k = skinAt(xe, y, 1); if (k) pts.push([y, k.z + 0.008]); }
      for (let t = 0; t <= 90; t += 5) { const dir = new V3(0, Math.sin(t * Math.PI / 180), Math.cos(t * Math.PI / 180)), cc = new V3(xe, -0.07, -0.005), h = torsoSkin(cc.clone().addScaledVector(dir, 0.5), cc); if (h) { h.addScaledVector(dir, 0.012); pts.push([h.y, h.z]); } } } // round the chest and over the shoulder
    pts.sort((p, q) => p[0] - q[0]);
    const hull = []; for (const p of pts) { while (hull.length >= 2) { const [a1, b1] = hull[hull.length - 2], [a2, b2] = hull[hull.length - 1]; if ((a2 - a1) * (p[1] - b1) - (b2 - b1) * (p[0] - a1) >= 0) hull.pop(); else break; } hull.push(p); } // keep the outer (front) side only
    return { x, line: hull.map(([y, z], i) => i === 0 ? tip.clone() : sh(x, y, z)) }; };
  const resample = (line, step) => { const out = [line[0].clone()]; for (let i = 1; i < line.length; i++) { const a0 = line[i - 1], a1 = line[i], n = Math.max(1, Math.ceil(a0.distanceTo(a1) / step)); for (let k = 1; k <= n; k++) out.push(a0.clone().lerp(a1, k / n)); } return out; };
  const strap = (pts) => { const n = pts.length - 1, pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const p = pts[i], d = pts[Math.min(n, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), cc = C(p.x - nb.x), o = p.clone().sub(cc); o.x = 0; o.addScaledVector(d, -o.dot(d)); if (o.lengthSq() < 1e-8) o.set(0, 0, 1); o.normalize(); const w = new V3().crossVectors(d, o).normalize().multiplyScalar(0.0125);
      for (const [a, b] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const q = p.clone().addScaledVector(w, a).addScaledVector(o, b * 0.0015); pos.push(q.x, q.y, q.z); } }
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; idx.push(a, a + 4, b, b, a + 4, b + 4); }
    add(mesh(pos, idx), cloth); };
  [[tips[0], sgn], [tips[1], -sgn]].forEach(([tip, s]) => { const f = front(tip, s), x = f.x, top = f.line[f.line.length - 1];
    const back = new THREE.CatmullRomCurve3([top, sh(x * 0.9, 0.05, -0.055), sh(x * 0.5, 0.03, -0.092), sh(0, 0.02, -0.1)], false, 'centripetal').getSpacedPoints(24).map(lift);
    strap(resample(f.line, 0.01).concat(back.slice(1)));
    const a0 = f.line[0], a1 = f.line[1], bp = a0.clone().lerp(a1, 0.7), d = a1.clone().sub(a0).normalize(), o = bp.clone().sub(C(bp.x - nb.x)); o.x = 0; o.addScaledVector(d, -o.dot(d)).normalize(); const w = new V3().crossVectors(d, o).normalize();
    const geo = new THREE.BoxGeometry(0.032, 0.012, 0.005); geo.applyMatrix4(new THREE.Matrix4().makeBasis(w, d, o).setPosition(bp.addScaledVector(o, 0.003))); add(geo, darkM()); }); // the slide buckle half way up the straight run
  product.add(g);
}

/* crutches, a pair standing either side of the person, tips on the floor a little ahead of the toes: forearm (elbow) crutches with a grip forward of the
   shaft and an open cuff behind the forearm, or underarm crutches, two bowed rails from one leg up to a pad, the hand grip across between them */
const CRUTCH = { tipZ: -0.2, gripZ: -0.115 };
/* an underarm crutch leans in from its tip out by the foot to its pad tucked under the armpit, against the side of the chest: x at height y */
const crutchPad = (H) => { const A = S.A, k = S.scale || 1, cw = A ? A.chestW / k : 0.34, ay = A ? (A.shoulderY - 0.085 * A.H / 1.725) / k : 1.32; return { x: cw / 2 + 0.024, y: Math.min(H, ay - 0.05) }; }; // 4 cm under the armpit, as fitted
const crutchGripY = (H) => { const A = S.A, k = S.scale || 1, p = crutchPad(H); if (!A) return Math.min(H - 0.12, Math.max(0.5, (S.ctrl || 820) / 1000)); return clamp((A.shoulderY - 0.86 * (A.upperArm + A.forearm) - 0.03) / k, 0.45, p.y - 0.2); }; // fitted like the pad: the grip a little under the wrist crease, the elbow bent about 25 degrees
const ROPE_AX = (s) => (S.A && S.A.chair === 'wheel' ? new V3(s, 0.06, -0.15) : new V3(s, -0.1, 0.395)).normalize(); // a skipping rope's handle: out to the side, across the fist, square to the forearm; the rope out of its outer end
const ropeGripY = (H) => { const A = S.A, k = S.scale || 1; return A ? clamp((A.shoulderY - 0.8 * (A.upperArm + A.forearm)) / k, 0.35, H) : 0.8; }; // the fists by the hips, the elbows a little bent
const crutchUX = (W, H, y) => { const p = crutchPad(H), x0 = W / 2 - 0.025; return x0 + (p.x - x0) * clamp(y / p.y, 0, 1); }; // the tips' and the hand grips' depth (product frame)
function crutchGeo(group, W, D, H) {
  const own = meshIn(group), al = new THREE.MeshStandardMaterial({ color: 0xb9bec4, roughness: 0.35, metalness: 0.6 }), rub = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.85 }), body = mats.foam;
  if (S.style === 'rope') { // a skipping rope: a handle in each fist at the hips, the rope out of their bottoms in a loop that lies on the floor behind the heels, ready for the first turn
    const hY = ropeGripY(H), gx = W / 2 - 0.025, z = -0.2, cord = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.6 }); group.userData.ctrlPt = new V3(0, hY, z);
    const tip = (s) => new V3(s * gx, hY, z).addScaledVector(ROPE_AX(s), 0.105); // the handle's front end: the rope comes out here
    for (const s of [-1, 1]) { const A = ROPE_AX(s), q = new THREE.Quaternion().setFromUnitVectors(UP, A), c = new V3(s * gx, hY, z).addScaledVector(A, 0.035); // the handle's back end at the heel of the hand, most of it forward of the fist
      own(new THREE.CylinderGeometry(0.0135, 0.016, 0.14, 20).applyQuaternion(q).translate(c.x, c.y, c.z), body); const t = tip(s).addScaledVector(A, -0.002); own(new THREE.CylinderGeometry(0.0085, 0.0085, 0.012, 14).applyQuaternion(q).translate(t.x, t.y, t.z), rub); }
    const t0 = tip(-1), L = [t0.clone().addScaledVector(ROPE_AX(-1), 0.004), new V3(t0.x - 0.06, t0.y - 0.06, t0.z + 0.02), new V3(-gx * 1.2, hY * 0.55, z - 0.02), new V3(-gx * 1.08, hY * 0.2, z - 0.14), new V3(-gx * 0.7, 0.006, z - 0.25), new V3(0, 0.006, z - 0.29)];
    const R = L.slice(0, 5).reverse().map((v) => new V3(-v.x, v.y, v.z));
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...L, ...R]), 120, 0.0035, 8), cord); return; }
  const under = S.style === 'under', pdU = under ? crutchPad(H) : null, gx = W / 2 - 0.025, hY = under || S.style === 'fore' ? crutchGripY(H) : Math.min(H - 0.12, Math.max(0.5, (S.ctrl || 800) / 1000)), zG = CRUTCH.gripZ, slU = under ? (-0.035 - zG) / Math.max(0.1, pdU.y - 0.045 - hY) : 0, zT = S.style === 'trek' ? zG : under ? zG - slU * hY : CRUTCH.tipZ; // a trekking pole held upright: the tip straight under the grip, one straight line seen from the side if ((under || S.style === 'fore') && S.A) group.userData.ctrlPt = new V3(0, hY, 0); // the hand at the fitted grip
  for (const s of [-1, 1]) { const x = s * gx;
    own(new THREE.CylinderGeometry(0.017, 0.02, 0.045, 20).translate(x, 0.0225, zT), rub); // the rubber tip
    if (S.style === 'trek') { // a trekking pole: the shaft (two telescoping sections) straight up to a vertical foam grip, a wrist strap off its top, a small basket over the tip
      own(new THREE.CylinderGeometry(0.004, 0.006, 0.05, 12).translate(x, 0.025, zT), rub); own(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 20).translate(x, 0.07, zT), rub);
      own(rodGeo(new V3(x, 0.05, zT), new V3(x, 0.05 + (hY - 0.125) * 0.55, zT + (zG - zT) * 0.55), 0.007, 14), al); own(rodGeo(new V3(x, 0.05 + (hY - 0.125) * 0.55 - 0.03, zT + (zG - zT) * 0.55), new V3(x, hY - 0.06, zG), 0.009, 14), al); // the upper section, the lower one telescoped up inside it, running on up into the grip
      own(new THREE.CylinderGeometry(0.0105, 0.0105, 0.015, 16).translate(x, 0.05 + (hY - 0.125) * 0.55, zT + (zG - zT) * 0.55), rub); // the lock collar
      own(new THREE.CylinderGeometry(0.017, 0.015, 0.13, 20).translate(x, hY, zG), body); own(new THREE.SphereGeometry(0.019, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, hY + 0.065, zG), rub); // the grip, its cap
      { const sg = Math.sign(x), wc = new V3(x + sg * 0.028, hY + 0.009, zG + 0.072), rx = 0.032, ry = 0.037, web = (pts, w) => { // the wrist strap, flat webbing: out of the cap, over the top of the fist, round the wrist behind the hand
          const c = new THREE.CatmullRomCurve3(pts, pts[0].distanceTo(pts[pts.length - 1]) < 1e-6), n = 64, pos = [], idx = [];
          for (let i = 0; i <= n; i++) { const f = i / n, p = c.getPoint(f % 1), t = c.getTangent(f % 1), nr = p.clone().sub(wc); nr.z = 0; if (nr.lengthSq() < 1e-8) nr.set(0, 1, 0); nr.normalize(); const b = new V3().crossVectors(t, nr).normalize();
            for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = p.clone().addScaledVector(b, a * w / 2).addScaledVector(nr, d * 0.0011); pos.push(q.x, q.y, q.z); } }
          for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a0 = i * 4 + k, a1 = i * 4 + (k + 1) % 4; idx.push(a0, a1, a0 + 4, a1, a1 + 4, a0 + 4); }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, rub); };
        const ring = []; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; ring.push(new V3(wc.x + sg * Math.sin(a) * rx, wc.y + Math.cos(a) * ry, wc.z)); }
        web(ring.concat([ring[0].clone()]), 0.02); // the padded band round the wrist
        for (const dz of [-0.006, 0.006]) web([new V3(x, hY + 0.06, zG - 0.004 + dz * 0.5), new V3(x + sg * 0.006, hY + 0.066, zG + 0.02), new V3(x + sg * 0.016, hY + 0.058, zG + 0.048), new V3(wc.x + sg * 0.004, wc.y + ry + 0.001, wc.z + dz)], 0.012); // its two tails from the cap down to the band
        own(new RoundedBoxGeometry(0.014, 0.008, 0.018, 2, 0.003).translate(wc.x + sg * 0.004, wc.y + ry + 0.004, wc.z), al); } // the buckle where they meet the band
      continue; }
    if (!under) { // a forearm (elbow) crutch, as sold: a straight two-part shaft (the lower one telescoped into the upper, a push-button collar) up to a moulded junction behind the hand, the grip forward from it with a flared end, and above it a short arm angled back to an open-fronted cuff round the back of the forearm just below the elbow
      const J = new V3(x, hY - 0.004, zG + 0.058), T = new V3(x, 0.04, zT), at = (f) => T.clone().lerp(J, f), fc = 0.36;
      own(rodGeo(T, at(fc + 0.04), 0.0095, 16), al); own(rodGeo(at(fc), J, 0.0115, 16), al); own(rodGeo(at(fc - 0.012), at(fc + 0.012), 0.0138, 16), rub); // lower and upper shaft, the collar
      { const b = at(fc + 0.05); own(new THREE.SphereGeometry(0.0035, 10, 8).translate(b.x, b.y, b.z - 0.0112), rub); } // the adjusting push-button
      own(new RoundedBoxGeometry(0.034, 0.064, 0.042, 3, 0.012).translate(x, hY + 0.006, zG + 0.058), body); // the moulded junction the grip and the arm come out of
      own(new THREE.CylinderGeometry(0.0185, 0.0165, 0.112, 22).rotateX(Math.PI / 2).translate(x, hY, zG + 0.002), body); // the grip, swelling a little toward its front
      own(new THREE.CylinderGeometry(0.022, 0.0205, 0.012, 22).rotateX(Math.PI / 2).translate(x, hY, zG - 0.058), body); // its flared end
      const A = S.A, k = S.scale || 1, Lf = A ? A.forearm / k : 0.26, Wr = new V3(x - s * 0.038, hY + 0.044, zG - 0.007); let fd = new V3(0, 0.98, 0.2).normalize(); // the forearm: from the wrist over the grip up to the elbow, as the arm will be posed (the same reach and elbow direction)
      if (A) { const sh = new V3(s * (A.shJX || 0.17) / k, (A.shoulderY - 0.037 * A.H / 1.725) / k, 0), e = ik2(sh, Wr, A.upperArm / k, Lf, new V3(s * 0.5, -1, 0.4)).E; /* the person faces the other way round in this frame: the elbow back is +z */ fd = e.sub(Wr).normalize(); }
      const cc = Wr.clone().addScaledVector(fd, 0.62 * Lf), cx = cc.x, cy = cc.y, cz = cc.z, R0 = 0.054, R1 = 0.047; // the cuff 62% up the forearm, square to it
      const sh = new THREE.Shape(), a0 = -Math.PI / 6, a1 = Math.PI * 7 / 6; sh.absarc(0, 0, R0, a0, a1, false); sh.absarc(0, 0, R1, a1, a0, true); // a C, open to the front: it wraps the back two thirds of the forearm
      const cuff = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.0025, bevelSegments: 2, curveSegments: 28 }); cuff.translate(0, 0, -0.025); cuff.rotateX(Math.PI / 2); cuff.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, fd)); cuff.translate(cx, cy, cz); own(cuff, body);
      const bk = new V3(0, 0, 1).addScaledVector(fd, -fd.z).normalize(), back = cc.clone().addScaledVector(bk, R0); own(rodGeo(new V3(x, hY + 0.03, zG + 0.066), back.clone().add(new V3(0, -0.012, 0.004)), 0.0118, 16), body); // the arm, up and back from the junction to the cuff's back
    } else { // an underarm crutch, as sold: two straight rails from a padded top, a little apart fore and aft, the hand grip bolted across between them, the rails meeting below it in one leg with a row of adjusting holes, a narrower extension telescoped out of it to the rubber tip; the whole crutch one straight line leaning in from the tip to the armpit
      const yP = pdU.y - 0.045, zA = (y) => zG + slU * (y - hY), X = (y) => s * crutchUX(W, H, y), A = (y) => new V3(X(y), y, zA(y)), yJ = Math.max(0.3, hY - 0.3), sp = (y) => { const t = clamp((y - yJ) / 0.24, 0, 1); return 0.056 * t * t * (3 - 2 * t); };
      own(rodGeo(A(0.04), A(0.3), 0.0095, 14), al); own(rodGeo(A(0.27), A(yJ + 0.01), 0.0125, 16), al); own(rodGeo(A(0.262), A(0.285), 0.0145, 16), rub); // the extension, the leg, the clamp ring
      for (let y = 0.31; y < yJ - 0.03; y += 0.025) { const h = A(y); own(new THREE.SphereGeometry(0.003, 8, 6).translate(h.x, h.y, h.z - 0.0118), rub); } // the adjusting holes
      own(rodGeo(A(yJ - 0.015), A(yJ + 0.03), 0.0148, 16), al); // the joint where the rails meet the leg
      for (const f of [-1, 1]) { const pts = []; for (let i = 0; i <= 14; i++) { const y = yJ + (yP - yJ) * i / 14; pts.push(A(y).add(new V3(0, 0, f * sp(y)))); }
        own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0105, 12), al); // a rail, fore or aft
        const g = A(hY).add(new V3(0, 0, f * sp(hY))); own(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 6).rotateZ(Math.PI / 2).translate(g.x + s * 0.014, g.y, g.z), rub); } // the grip's wing-nut bolt through it
      { const g = A(hY); own(new THREE.CylinderGeometry(0.0165, 0.0165, 2 * sp(hY) - 0.004, 20).rotateX(Math.PI / 2).translate(g.x, g.y, g.z), body); } // the hand grip across between the rails
      { const t = A(yP); own(new RoundedBoxGeometry(0.05, 0.042, 2 * sp(yP) + 0.07, 3, 0.017).translate(t.x, t.y + 0.012, t.z), body); } // the underarm pad on the rails' tops
    }
  }
  group.userData.ctrlPt = new V3(0, hY, zG);
}
DETAIL.crutch = [MAT_ROW];

/* an infrared sauna cabin: wooden walls, roof and floor, a tinted glass front with its door, a bench along the back with a backrest, dark heater panels on the walls, a panel by the door */
const SAUNA = { seat: 0.45, back: 0.24 }; // the bench's height, the hips in front of the back wall (m)
function saunaGeo(group, W, D, H) {
  const own = meshIn(group), t = 0.04, kb = kit(group, mats.foam), wood = mats.foam;
  kb.box(W, H, t, 0, H / 2, -D + t / 2, 0, 0.006); for (const s of [-1, 1]) kb.box(t, H, D, s * (W / 2 - t / 2), H / 2, -D / 2, 0, 0.006); kb.box(W, t, D, 0, H - t / 2, -D / 2, 0, 0.006); kb.box(W, 0.05, D, 0, 0.025, -D / 2, 0, 0.006); // back, sides, roof, floor
  const fw = Math.min(0.6, W - 2 * t - 0.1); // the door's width
  for (const s of [-1, 1]) { const pw = (W - 2 * t - fw) / 2; if (pw > 0.03) own(new THREE.BoxGeometry(pw, H - t - 0.05, 0.008).translate(s * (fw / 2 + pw / 2), 0.05 + (H - t - 0.05) / 2, -t / 2), glassM()); }
  own(new THREE.BoxGeometry(fw, H - t - 0.08, 0.01).translate(0, 0.05 + (H - t - 0.08) / 2, -t / 2 + 0.006), glassM()); kb.box(fw + 0.02, 0.04, t, 0, H - t - 0.02, -t / 2); // the glass door and the head over it
  own(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 12).translate(fw / 2 - 0.06, 1.05, 0.02), wood); for (const dy of [-0.15, 0.15]) own(new THREE.BoxGeometry(0.012, 0.012, 0.04).translate(fw / 2 - 0.06, 1.05 + dy, 0.0), darkM()); // the wooden pull
  kb.box(W - 2 * t, 0.04, 0.42, 0, SAUNA.seat - 0.02, -D + t + 0.21, 0, 0.01); kb.box(W - 2 * t, SAUNA.seat - 0.09, 0.03, 0, (SAUNA.seat - 0.09) / 2 + 0.05, -D + t + 0.4); // the bench, its front apron
  for (let i = 0; i < 3; i++) kb.box(W - 2 * t - 0.02, 0.07, 0.02, 0, SAUNA.seat + 0.18 + i * 0.13, -D + t + 0.015, 0, 0.008); // backrest slats
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.004, 0.75, Math.min(0.5, D * 0.45)).translate(s * (W / 2 - t - 0.002), 0.95, -D * 0.5), darkM()); own(new THREE.BoxGeometry(Math.min(0.6, W * 0.5), 0.3, 0.004).translate(0, SAUNA.seat + 0.2, -D + t + 0.032), darkM()); // heater panels
  own(new THREE.BoxGeometry(Math.min(0.6, W * 0.5), 0.02, 0.15).translate(0, H - t - 0.0095, -D * 0.5), glowM(0xfff1d6, 0.8)); // the ceiling light, flush under the ceiling boards
  own(new RoundedBoxGeometry(0.1, 0.16, 0.012, 2, 0.004).translate(-(W / 2 - t - 0.002), 1.25, -0.2).rotateY(0), darkM());
  group.userData.ctrlPt = new V3(fw / 2 - 0.06, 1.05, 0.032);
}
DETAIL.sauna = [MAT_ROW];

/* a free-standing ballet barre: two T-footed posts carrying a double rail, the upper at the control height, the lower 20 cm under it */
function barreGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, top = Math.min(H - 0.02, Math.max(0.6, (S.ctrl || 1000) / 1000)), low = top - 0.2, steel = frameMat(new THREE.MeshStandardMaterial({ color: 0x2c2e31, roughness: 0.5, metalness: 0.5 })), px = W / 2 - 0.12;
  for (const s of [-1, 1]) { own(rodGeo(new V3(s * px, 0.03, cz), new V3(s * px, top + 0.03, cz), 0.022, 18), steel); own(new RoundedBoxGeometry(0.06, 0.03, D, 2, 0.01).translate(s * px, 0.015, cz), steel);
    for (const y of [top, low]) own(new RoundedBoxGeometry(0.05, 0.05, 0.07, 2, 0.012).translate(s * px, y, cz), steel); } // the posts, feet and rail brackets
  for (const y of [top, low]) own(new THREE.CylinderGeometry(0.0145, 0.0145, W, 24).rotateZ(Math.PI / 2).translate(0, y, cz), mats.foam); // the rails
  group.userData.ctrlPt = new V3(0, top, cz);
}
DETAIL.barre = [MAT_ROW, FRAME_ROW('same', 'def')];
/* a gym vaulting box: stacked wooden tiers narrowing upward, hand holes in their sides, a padded canvas top */
function vaultGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, top = new THREE.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.95 }), pad = 0.14, n = Math.max(2, Math.round((H - pad) / 0.11)), th = (H - pad) / n;
  for (let i = 0; i < n; i++) { const f = 1 - i / n, w = W * (0.86 + 0.14 * f), d = D * (0.62 + 0.38 * f); own(new RoundedBoxGeometry(w, th - 0.004, d, 2, 0.006).translate(0, i * th + th / 2, cz), mats.foam);
    for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.16, th * 0.36, 0.004, 1, 0.001).translate(0, i * th + th / 2, cz + s * (d / 2 + 0.0005)), darkM()); } // tiers with a hand hole each side
  const wt = W * 0.86, dt = D * 0.62; own(new RoundedBoxGeometry(wt, pad, dt, 4, 0.05).translate(0, H - pad / 2, cz), top); // the padded top
  group.userData.ctrlPt = new V3(0, H, cz);
}
DETAIL.vault = [MAT_ROW];
/* high-jump stands: two weighted uprights with pegs, the crossbar at the control height, the landing mat behind */
function hjumpGeo(group, W, D, H) {
  const own = meshIn(group), bar = Math.min(H - 0.05, Math.max(0.5, +(dv('hjBar') ?? 1500) / 1000)), steel = frameMat(new THREE.MeshStandardMaterial({ color: 0xd8dbde, roughness: 0.35, metalness: 0.5 })), mat = new THREE.MeshStandardMaterial({ color: 0x2b4a8c, roughness: 0.9 });
  const px = W / 2 - 0.1, zb = -0.25;
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(0.4, 0.04, 0.4, 2, 0.01).translate(s * px, 0.02, zb), darkM()); own(new THREE.BoxGeometry(0.04, H - 0.04, 0.04).translate(s * px, 0.04 + (H - 0.04) / 2, zb), steel);
    for (let y = 0.6; y < H - 0.05; y += 0.1) own(new THREE.BoxGeometry(0.004, 0.004, 0.044).translate(s * (px - 0.0205), y, zb), darkM()); // the height marks
    own(new THREE.BoxGeometry(0.05, 0.012, 0.04).translate(s * (px - 0.045), bar - 0.006, zb), darkM()); } // the pegs
  own(new THREE.CylinderGeometry(0.015, 0.015, 2 * px - 0.06, 20).rotateZ(Math.PI / 2).translate(0, bar + 0.015, zb), mats.foam); // the crossbar
  const mw = Math.min(W - 0.3, 5), md = Math.max(0.5, D - 0.65); own(new RoundedBoxGeometry(mw, 0.7, md, 3, 0.06).translate(0, 0.35, -0.6 - md / 2), mat); // the landing mat
  group.userData.ctrlPt = new V3(0, bar + 0.015, zb);
}
DETAIL.hjump = [DR('hjBar', '바 높이 (mm)', 'Bar height (mm)', 800, 2450, 1500), MAT_ROW, FRAME_ROW('same', 'def')];
/* a pull-up station: two posts on splayed feet, a bar across the top with angled end grips, dip handles and a back pad lower down */
function pullupGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D * 0.6, px = W / 2 - 0.04, steel = frameMat(new THREE.MeshStandardMaterial({ color: 0x232527, roughness: 0.45, metalness: 0.5 })), grip = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.85 });
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(0.06, 0.06, D, 2, 0.01).translate(s * px, 0.03, -D / 2), steel); own(new THREE.BoxGeometry(0.06, H - 0.06, 0.06).translate(s * px, 0.06 + (H - 0.06) / 2, cz), steel);
    own(rodGeo(new V3(s * px, 0.06, -0.06), new V3(s * px, H * 0.45, cz + 0.03), 0.02), steel); // the brace
    own(rodGeo(new V3(s * px, 1.15, cz), new V3(s * (px - 0.03), 1.15, cz + 0.32), 0.02), steel); own(new THREE.CylinderGeometry(0.019, 0.019, 0.14, 16).rotateX(Math.PI / 2).translate(s * (px - 0.03), 1.15, cz + 0.26), grip); // the dip handles
    own(rodGeo(new V3(s * px, H - 0.03, cz), new V3(s * (px + 0.0), H + 0.0, cz + 0.22), 0.016), steel); own(new THREE.CylinderGeometry(0.0175, 0.0175, 0.12, 16).rotateX(Math.PI / 2 - 0.14).translate(s * px, H - 0.005, cz + 0.17), grip); } // angled end grips
  own(new THREE.CylinderGeometry(0.016, 0.016, 2 * px, 20).rotateZ(Math.PI / 2).translate(0, H - 0.03, cz), steel); own(new THREE.CylinderGeometry(0.0175, 0.0175, 2 * px * 0.6, 16).rotateZ(Math.PI / 2).translate(0, H - 0.03, cz), grip); // the bar, its grip
  own(gymPadGeo(2 * px - 0.06, 0.32, 0.06, 1).translate(0, 1.0, cz - 0.04), mats.foam); own(gymPadGeo(2 * px - 0.06, 0.22, 0.06, 1).translate(0, 1.3, cz - 0.04), mats.foam); // back pads
  group.userData.ctrlPt = new V3(0, H - 0.03, cz);
}
DETAIL.pullup = [MAT_ROW, FRAME_ROW('same', 'def')];

/* a motor yacht: a white hull with a pointed bow, a swim platform at the stern, a cockpit sunk behind the cabin with the helm at its front, the cabin with a raked windscreen and a dark window band, rails along the foredeck. The person stands at the wheel in the cockpit */
const YACHT = { sole: 1.0, gun: 1.6, plat: 0.6, cock: 3.4 }; // the cockpit floor and the gunwale off the waterline floor, the swim platform's depth and where the cockpit ends (m from the stern)
function yachtGeo(group, W, D, H) {
  const own = meshIn(group), hw = W / 2, white = new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.3 }), teak = new THREE.MeshStandardMaterial({ color: 0xb58a5a, roughness: 0.7 }), glass = new THREE.MeshStandardMaterial({ color: 0x1e2a33, roughness: 0.1, metalness: 0.3 }), steel = mats.metal || darkM();
  const half = (u) => u >= D * 0.5 ? null : hw * (0.92 + 0.08 * u / (D * 0.5));
  const plan = (u0, k = 1) => { const w0 = hw * k * (0.92 + 0.08 * Math.min(1, u0 / (D * 0.5))), sh = new THREE.Shape(); sh.moveTo(-w0, u0); sh.lineTo(w0, u0); if (u0 < D * 0.5) sh.lineTo(hw * k, D * 0.5); sh.quadraticCurveTo(hw * k * 0.92, D * 0.9, 0, D); sh.quadraticCurveTo(-hw * k * 0.92, D * 0.9, -hw * k, D * 0.5); if (u0 < D * 0.5) sh.lineTo(-w0, u0); return sh; };
  const slab = (sh, y0, d, m, bev = 0.06) => own(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 28 }).rotateX(-Math.PI / 2).translate(0, y0, 0), m);
  slab(plan(YACHT.plat), 0.06, YACHT.sole - 0.06 - 0.06, white); // the lower hull, under the cockpit floor, down to the waterline (the floor here)
  own(new THREE.BoxGeometry(W * 0.86, 0.06, YACHT.plat).translate(0, 0.5, -YACHT.plat / 2), teak); own(new THREE.BoxGeometry(W * 0.86, 0.3, 0.06).translate(0, 0.35, -0.03), white); // the swim platform
  slab(plan(YACHT.cock), YACHT.sole, YACHT.gun - YACHT.sole - 0.04, white, 0.04); // the foredeck's hull sides above the cockpit floor
  own(new THREE.BoxGeometry(W * 0.84, 0.02, YACHT.cock - YACHT.plat).translate(0, YACHT.sole + 0.01, -(YACHT.plat + YACHT.cock) / 2), teak); // the cockpit floor
  const cw = half(YACHT.plat); for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.1, YACHT.gun - YACHT.sole, YACHT.cock - YACHT.plat).translate(s * (cw - 0.05), (YACHT.sole + YACHT.gun) / 2, -(YACHT.plat + YACHT.cock) / 2), white); // the cockpit's sides
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(cw - 0.45, YACHT.gun - YACHT.sole, 0.1).translate(s * (cw + 0.45) / 2, (YACHT.sole + YACHT.gun) / 2, -YACHT.plat - 0.05), white); // the transom, a gate in its middle
  for (let i = 0; i < 2; i++) own(new THREE.BoxGeometry(0.8, 0.04, 0.3).translate(0, 0.5 + 0.22 * (i + 1), -YACHT.plat + 0.2 - i * 0.12), teak); // steps up from the platform
  const c0 = YACHT.cock, c1 = Math.min(D * 0.68, c0 + 4.2), ch = Math.min(H - YACHT.gun - 0.1, 1.25), cwid = W * 0.68; // the cabin
  own(new RoundedBoxGeometry(cwid, ch, c1 - c0, 3, 0.08).translate(0, YACHT.gun + ch / 2, -(c0 + c1) / 2), white);
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.01, ch * 0.4, (c1 - c0) * 0.75).translate(s * (cwid / 2 + 0.003), YACHT.gun + ch * 0.62, -(c0 + c1) / 2 - 0.1), glass); // the window band
  own(new THREE.BoxGeometry(cwid * 0.86, ch * 0.5, 0.02).rotateX(-0.6).translate(0, YACHT.gun + ch * 0.6, -c1 + 0.18), glass); // the raked windscreen
  own(new RoundedBoxGeometry(cwid * 1.04, 0.08, (c1 - c0) + 0.6, 2, 0.03).translate(0, YACHT.gun + ch + 0.04, -(c0 + c1) / 2 + 0.3), white); // the hard top, over the helm
  for (const s of [-1, 1]) own(rodGeo(new V3(s * cwid * 0.5, YACHT.sole, -c0 + 0.35), new V3(s * cwid * 0.5, YACHT.gun + ch, -c0 + 0.35), 0.03), white); // its posts
  const hx = 0, hz = -c0 + 0.6, hy = YACHT.sole; own(new RoundedBoxGeometry(0.9, 1.0, 0.5, 3, 0.05).translate(hx, hy + 0.5, hz - 0.25), white); own(new THREE.BoxGeometry(0.6, 0.02, 0.3).rotateX(-0.5).translate(hx, hy + 1.02, hz - 0.12), glass); // the helm console and its screens
  const wc = new V3(hx, hy + 1.05, hz + 0.08); own(new THREE.TorusGeometry(0.22, 0.014, 10, 40).rotateX(-0.5).translate(wc.x, wc.y, wc.z), steel); own(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 12).rotateX(Math.PI / 2 - 0.5).translate(wc.x, wc.y - 0.02, wc.z - 0.05), steel); [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6].forEach(a => own(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 8).translate(0, 0.11, 0).rotateZ(a - Math.PI / 2).rotateX(-0.5).translate(wc.x, wc.y, wc.z), steel)); own(new THREE.SphereGeometry(0.035, 16, 10).translate(wc.x, wc.y, wc.z), steel); // the wheel on its hub
  for (const s of [-1, 1]) { for (let u = c1 + 0.2; u < D - 0.6; u += 0.9) { const w = (half(u) ?? hw * Math.max(0.15, 1 - (u - D * 0.5) / (D * 0.5)) * 0.95) - 0.1; own(rodGeo(new V3(s * w, YACHT.gun, -u), new V3(s * w, YACHT.gun + 0.6, -u), 0.012), steel); } } // stanchions
  group.userData.ctrlPt = new V3(wc.x, wc.y + 0.19, wc.z + 0.1); group.userData.handle = new V3(wc.x, wc.y + 0.22 * Math.cos(0.5), wc.z - 0.22 * Math.sin(0.5)); group.userData.handleAxis = 'x'; group.userData.handleR = 0.014; // the fist round the top of the wheel
  group.userData.standOn = { y: YACHT.sole + 0.02, z: hz + 0.45, x: 0 }; // close enough that both hands are on the wheel
}
DETAIL.yacht = [MAT_ROW];
/* a playground slide: a ladder up the back to a platform with side guards, the chute sweeping down to a flat run-out at the front */
function pslideGeo(group, W, D, H) {
  const own = meshIn(group), ph = Math.min(H - 0.6, Math.max(0.8, H - 0.65)), cw = Math.min(0.5, W - 0.1), steel = new THREE.MeshStandardMaterial({ color: 0x2f6fb5, roughness: 0.4, metalness: 0.3 }), lz = -D + 0.15, pz = lz + 0.55;
  for (const s of [-1, 1]) { own(rodGeo(new V3(s * (cw / 2 + 0.06), 0, lz - 0.1), new V3(s * (cw / 2 + 0.06), ph + 0.6, lz + 0.05), 0.022), steel); own(rodGeo(new V3(s * (cw / 2 + 0.06), 0, pz), new V3(s * (cw / 2 + 0.06), ph + 0.6, pz), 0.022), steel); } // ladder rails and the platform's front posts
  for (let y = 0.25; y < ph; y += 0.25) { const z = lz - 0.1 + 0.15 * (y / (ph + 0.6)); own(new RoundedBoxGeometry(cw + 0.12, 0.03, 0.08, 2, 0.01).translate(0, y, z), mats.foam); } // the rungs
  own(new RoundedBoxGeometry(cw + 0.16, 0.05, pz - lz + 0.1, 2, 0.015).translate(0, ph, (lz + pz) / 2), mats.foam); // the platform
  for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.03, 0.5, pz - lz + 0.1, 2, 0.01).translate(s * (cw / 2 + 0.08), ph + 0.3, (lz + pz) / 2), mats.foam); // its side guards
  const P = [new V3(0, ph + 0.02, pz), new V3(0, ph - 0.1, pz + 0.3), new V3(0, 0.45, -0.75), new V3(0, 0.3, -0.35), new V3(0, 0.28, -0.02)], cur = new THREE.CatmullRomCurve3(P), n = 48, pos = [], idx = []; // the chute's bed, a U section
  const sec = [[-cw / 2 - 0.02, 0.16], [-cw / 2, 0.0], [-cw / 2 + 0.06, -0.04], [cw / 2 - 0.06, -0.04], [cw / 2, 0.0], [cw / 2 + 0.02, 0.16]];
  for (let i = 0; i <= n; i++) { const p = cur.getPoint(i / n); for (const [x, y] of sec) pos.push(x, p.y + y + 0.04, p.z); }
  const m = sec.length; for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.4, side: THREE.DoubleSide }));
  const under = (t, r) => { const tg = cur.getTangent(t); return cur.getPoint(t).y - r * Math.abs(tg.y / (Math.abs(tg.z) || 1e-3)) - 0.004; }; // a leg's top just under the chute's floor, its cap clear of the slope
  for (const z of [-0.35, -0.02]) for (const s of [-1, 1]) own(rodGeo(new V3(s * (cw / 2 - 0.1), 0, z), new V3(s * (cw / 2 - 0.1), under(z > -0.1 ? 1 : 0.75, 0.02), z), 0.02), steel); // the run-out's legs, up to the chute's bed right above them
  const mid = cur.getPoint(0.5); for (const s of [-1, 1]) own(rodGeo(new V3(s * (cw / 2 - 0.1), 0, mid.z), new V3(s * (cw / 2 - 0.1), under(0.5, 0.022), mid.z), 0.022), steel); // under the chute's flat floor, stopping just beneath it
}
DETAIL.pslide = [MAT_ROW];

/* a factory belt conveyor: an aluminium frame on adjustable legs, a dark belt over end drums, side guide rails, a motor at one end, a control box with an emergency stop on the front; cartons ride along on Play */
function conveyorGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, bw = D - 0.1, al = new THREE.MeshStandardMaterial({ color: 0xc4c9ce, roughness: 0.35, metalness: 0.6 }), belt = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.85 }), r = 0.045, L = W - 2 * r - 0.02, ty = H - 0.004;
  own(new THREE.BoxGeometry(L, 0.008, bw).translate(0, ty, cz), belt); own(new THREE.BoxGeometry(L, 0.008, bw).translate(0, ty - 2 * r + 0.008, cz), belt); // the belt's top and return runs
  for (const s of [-1, 1]) { own(new THREE.CylinderGeometry(r, r, bw, 24).rotateX(Math.PI / 2).translate(s * L / 2, ty - r, cz), belt); // the end drums wrapped by the belt
    own(new THREE.BoxGeometry(W, 0.1, 0.03).translate(0, ty - r, cz + s * (bw / 2 + 0.02)), mats.foam); // the side frame members, in the product colour
    own(new THREE.BoxGeometry(W - 0.1, 0.03, 0.02).translate(0, ty + 0.05, cz + s * (bw / 2 + 0.03)), al); for (let x = -W / 2 + 0.2; x <= W / 2 - 0.2; x += 0.6) own(new THREE.BoxGeometry(0.02, 0.06, 0.02).translate(x, ty + 0.02, cz + s * (bw / 2 + 0.03)), al); } // guide rails on posts
  for (let x = -W / 2 + 0.15; x <= W / 2 - 0.1; x += Math.max(0.6, (W - 0.3) / Math.max(1, Math.round((W - 0.3) / 1.2)))) { for (const s of [-1, 1]) { own(new THREE.BoxGeometry(0.045, ty - r - 0.05, 0.045).translate(x, (ty - r - 0.05) / 2, cz + s * (bw / 2 - 0.02)), al); own(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16).translate(x, 0.01, cz + s * (bw / 2 - 0.02)), darkM()); }
    own(new THREE.BoxGeometry(0.03, 0.03, bw - 0.04).translate(x, 0.18, cz), al); } // legs on levelling feet, tied across
  own(new RoundedBoxGeometry(0.22, 0.16, 0.16, 2, 0.02).translate(W / 2 - 0.15, ty - r - 0.128, cz - bw / 2 - 0.1), new THREE.MeshStandardMaterial({ color: 0x4a5560, roughness: 0.5 })); // the drive motor
  const bx = -(W / 2 - 0.2), by = H + 0.16; own(new RoundedBoxGeometry(0.14, 0.18, 0.1, 2, 0.01).translate(bx, by, 0.05), new THREE.MeshStandardMaterial({ color: 0xe8c42a, roughness: 0.5 })); own(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 20).rotateX(Math.PI / 2).translate(bx, by + 0.03, 0.115), new THREE.MeshStandardMaterial({ color: 0xd2261c, roughness: 0.4 })); own(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 16).rotateX(Math.PI / 2).translate(bx, by - 0.045, 0.106), new THREE.MeshStandardMaterial({ color: 0x2ea84a, roughness: 0.4 })); // the control box: the red stop, the green start
  own(new THREE.BoxGeometry(0.03, by - 0.09 - (H - 0.08), 0.03).translate(bx, (by - 0.09 + H - 0.08) / 2, 0.05), al); own(new THREE.BoxGeometry(0.03, 0.03, 0.08).translate(bx, H - 0.08, 0.0), al); // its post, bolted to the frame
  const box = new THREE.MeshStandardMaterial({ color: 0xc89b62, roughness: 0.9 }), n = Math.max(2, Math.floor(L / 0.7)), cart = [];
  for (let i = 0; i < n; i++) { const g = new THREE.Group(), w = 0.3 + (i % 3) * 0.06, d = Math.min(bw - 0.1, 0.28 + (i % 2) * 0.08), h = 0.2 + (i % 3) * 0.05; meshIn(g)(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), box); meshIn(g)(new THREE.BoxGeometry(w + 0.002, 0.004, 0.05).translate(0, h, 0), new THREE.MeshStandardMaterial({ color: 0xe9e2cf, roughness: 0.6 })); group.add(g); cart.push([g, w]); }
  const set = (e) => cart.forEach(([g, w], i) => { const u = ((i / n + e * 0.2 * 10 / L) % 1 + 1) % 1; g.position.set(-L / 2 + w / 2 + 0.02 + u * (L - w - 0.04), ty + 0.004, cz); });
  set(0); group.userData.canopy = { dur: 10, set }; // a light belt at about 20 cm a second
  group.userData.ctrlPt = new V3(0, ty + 0.065, cz + bw / 2 + 0.03); // both hands resting on the front guide rail, over the belt
}
DETAIL.conveyor = [MAT_ROW];

/* things held by a grip: the fist's width across, its depth, the grip's middle off the bottom (m) */
const GRIP_LAYS = { chip: (W, D, H) => ({ hw: 0.03, hd: 0.014, hc: 0.035 }), bow: (W, D, H) => ({ hw: 0.036, hd: 0.09, hc: H / 2 }), pistol: (W, D, H) => ({ hw: 0.032, hd: 0.08, hc: H * 0.36 }), magnif: (W, D, H) => ({ hw: 0.022, hd: 0.018, hc: Math.max(0.03, (H - W) * 0.5) }), cutter: (W, D, H) => ({ hw: W, hd: D, hc: H * 0.4 }), glue: (W, D, H) => ({ hw: W, hd: D, hc: H * 0.45 }), tmeas: (W, D, H) => ({ hw: D, hd: W, hc: H * 0.45 }) };
/* an Olympic recurve bow, upright, the archer on its -z side: a machined riser (sight window, shelf, grip, lightening cuts) in the product colour,
   carbon limbs from its limb pockets sweeping back toward the archer and recurving forward at the tips, the string across the tips with its serving
   and nocking point, the arrow rest and plunger at the shelf, a sight on its extension bar forward, the long rod and the V-bar side rods with weights */
function bowGeo(group, W, D, H) {
  const n0 = group.children.length, own = meshIn(group), cz = -D / 2, gy = H / 2, k = (H / 2) / 0.86, M = mats.foam.clone(); M.metalness = 0.55; M.roughness = 0.3;
  const carbon = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.35, metalness: 0.2 }), alu = new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.35, metalness: 0.7 }), str = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.6 }), dark = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.8 });
  const P = (u, v) => new V3(0, gy + v * k, cz + u); // u forward (toward the target), v up from the grip
  { const sh = new THREE.Shape(), F = [[0.03, -0.32], [0.05, -0.2], [0.066, -0.09], [0.052, 0], [0.066, 0.09], [0.06, 0.2], [0.03, 0.32]], B = [[-0.012, 0.32], [-0.006, 0.2], [0.008, 0.11], [0.008, 0.045], [-0.03, 0.035], [-0.05, 0], [-0.046, -0.05], [-0.022, -0.1], [-0.012, -0.2], [-0.012, -0.32]];
    [...F, ...B].forEach(([u, v], i) => i ? sh.lineTo(u, v * k) : sh.moveTo(u, v * k));
    for (const sv of [-1, 1]) { const h = new THREE.Path(); h.absellipse(0.026, sv * 0.235 * k, 0.011, 0.05 * k, 0, Math.PI * 2, false, 0); sh.holes.push(h); } // the lightening cuts
    const t = 0.034; own(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 16 }).translate(0, 0, -t / 2).rotateY(-Math.PI / 2).translate(0, gy, cz), M); } // the riser
  own(new RoundedBoxGeometry(0.04, 0.11 * k, 0.05, 3, 0.016).translate(0, gy - 0.01 * k, cz - 0.026), dark); // the grip
  const tips = [];
  for (const s of [-1, 1]) {
    own(new RoundedBoxGeometry(0.046, 0.05, 0.05, 2, 0.008).translate(0, gy + s * 0.3 * k, cz + 0.01), alu); // the limb pocket
    const c = new THREE.CatmullRomCurve3([[0.012, 0.29], [-0.004, 0.43], [-0.06, 0.58], [-0.14, 0.71], [-0.198, 0.79], [-0.206, 0.822], [-0.185, 0.86]].map(([u, v]) => P(u, s * v)));
    const n = 40, pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const f = i / n, p = c.getPoint(f), tg = c.getTangent(f), nr = new V3(0, -tg.z, tg.y).normalize(), w = (0.044 - 0.028 * f) / 2, th = (0.011 - 0.006 * f) / 2;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = p.clone().add(new V3(a * w, 0, 0)).addScaledVector(nr, b * th); pos.push(q.x, q.y, q.z); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a0 = i * 4 + j, a1 = i * 4 + (j + 1) % 4; idx.push(a0, a1, a0 + 4, a1, a1 + 4, a0 + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const lm = carbon.clone(); lm.side = THREE.DoubleSide; own(g, lm); // the limb, flat and tapering
    const tip = c.getPoint(1); own(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 10).rotateZ(Math.PI / 2).translate(tip.x, tip.y, tip.z), dark); // the tip nock
    const lay = [c.getPoint(1), c.getPoint(0.93), P(-0.2085, s * 0.8)]; tips.push(lay);
  }
  for (const lay of tips) own(tubeAlong(lay, 0.0012, 8), str); // the string's loops lying on the recurves
  const sU = -0.2085, s0 = P(sU, -0.8), s1 = P(sU, 0.8); own(new THREE.CylinderGeometry(0.0012, 0.0012, s1.y - s0.y, 6).translate(0, (s0.y + s1.y) / 2, s0.z), str); // the string, 22 cm brace
  own(new THREE.CylinderGeometry(0.0019, 0.0019, 0.2 * k, 8).translate(0, gy + 0.02 * k, s0.z), dark); // its centre serving
  own(new THREE.CylinderGeometry(0.003, 0.003, 0.008, 10).translate(0, gy + 0.05 * k, s0.z), new THREE.MeshStandardMaterial({ color: 0xc9a43a, roughness: 0.3, metalness: 0.8 })); // the nocking point
  own(new RoundedBoxGeometry(0.02, 0.008, 0.03, 2, 0.002).translate(0.024, gy + 0.05 * k, cz - 0.004), alu); // the arrow rest, off the side at the shelf
  own(new THREE.CylinderGeometry(0.005, 0.005, 0.03, 12).rotateZ(Math.PI / 2).translate(0.03, gy + 0.055 * k, cz + 0.01), alu); // the plunger through the riser
  own(new THREE.BoxGeometry(0.003, 0.05, 0.004).translate(0.022, gy + 0.075 * k, cz + 0.05), alu); // the clicker blade
  { const my = gy + 0.17 * k, mz = cz + 0.04; own(new RoundedBoxGeometry(0.022, 0.05, 0.03, 2, 0.004).translate(0.026, my, mz), alu); // the sight mount on the riser's side
    own(new RoundedBoxGeometry(0.012, 0.02, 0.3, 2, 0.003).translate(0.03, my, mz + 0.15), alu); // its extension bar forward
    own(new RoundedBoxGeometry(0.014, 0.14, 0.022, 2, 0.003).translate(0.03, my - 0.02, mz + 0.3), alu); // the elevation block
    own(new THREE.BoxGeometry(0.03, 0.008, 0.008).translate(0.017, my - 0.03, mz + 0.3), alu); own(new THREE.TorusGeometry(0.009, 0.0018, 8, 20).translate(-0.003, my - 0.03, mz + 0.3), alu); own(new THREE.SphereGeometry(0.0022, 8, 6).translate(-0.003, my - 0.03, mz + 0.3), new THREE.MeshBasicMaterial({ color: 0xff3a1c })); } // the aperture and its pin
  { const by = gy - 0.075 * k, bz = cz + 0.055; own(new RoundedBoxGeometry(0.03, 0.035, 0.04, 2, 0.006).translate(0, by, bz + 0.012), alu); // the V-bar block on the bushing
    const rod = (a, dir, L, r) => { const b = a.clone().addScaledVector(dir, L); own(rodGeo(a, b, r), carbon); own(rodGeo(b.clone().addScaledVector(dir, -0.005), b.clone().addScaledVector(dir, 0.05), r * 1.6), alu); };
    rod(new V3(0, by, bz + 0.02), new V3(0, -0.04, 1).normalize(), 0.72, 0.011); // the long rod forward
    for (const sx of [-1, 1]) rod(new V3(sx * 0.012, by, bz + 0.012), (sx > 0 ? new V3(0.45, -0.45, -0.77) : new V3(-0.25, -0.75, -0.6)).normalize(), 0.22, 0.008); } // the side rods back and out
  for (const m of group.children.slice(n0)) { m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); m.geometry.translate(0, 0, -cz).translate(0, 0, cz); } /* the rod and the sight point where the archer looks, the string on the body side */ /* held at rest the bow's plane runs across the body: the rod points out to the side away from it, the string inside it, in front of the body, never through it (W is then its depth front to back, D its thickness) */
}
DETAIL.bow = [MAT_ROW];
/* an archery target at 70 m: a 122 cm ten-ring face (white, black, blue, red, gold, a thin line round each ring, the X in the middle) pinned on a
   square foam boss, its middle at 130 cm, leaning back about 10 deg on a wooden A-frame: two posts close behind the boss on a bottom ledge it stands
   on, a crossbar at the top, a rear leg propping it; the lane number on top */
function atargetGeo(group, W, D, H) {
  const own = meshIn(group), bs = Math.min(W, 1.3), bd = 0.3, tilt = 0.17, ty = 1.3, cz = -0.25, wood = new THREE.MeshStandardMaterial({ color: 0x9c7348, roughness: 0.8 }), c = Math.cos(tilt), sn = Math.sin(tilt);
  const g = new THREE.Group(); g.position.set(0, ty, cz); g.rotation.x = -tilt; group.add(g); const o = meshIn(g);
  o(new RoundedBoxGeometry(bs, bs, bd, 3, 0.02).translate(0, 0, -bd / 2), new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 1 })); // the foam boss
  const R = 0.61, cols = [0xf6f6f2, 0xf6f6f2, 0x1e1e1e, 0x1e1e1e, 0x2d8fd5, 0x2d8fd5, 0xe0352b, 0xe0352b, 0xf5d32a, 0xf5d32a];
  o(new THREE.CircleGeometry(R + 0.01, 96).translate(0, 0, 0.002), new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.9 })); // the paper face
  for (let i = 0; i < 10; i++) { const r1 = R * (10 - i) / 10, r0 = R * (9 - i) / 10; o(new THREE.RingGeometry(Math.max(0.0005, r0), r1, 96).translate(0, 0, 0.003 + i * 0.0002), new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.8 }));
    o(new THREE.RingGeometry(r1 - 0.0015, r1, 96).translate(0, 0, 0.0055), new THREE.MeshBasicMaterial({ color: i === 2 || i === 3 ? 0xf6f6f2 : 0x1a1a1a })); } // the dividing lines
  o(new THREE.RingGeometry(R * 0.05 - 0.001, R * 0.05, 32).translate(0, 0, 0.0058), new THREE.MeshBasicMaterial({ color: 0x1a1a1a })); // the X ring
  for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) o(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 10).rotateX(Math.PI / 2).translate(x * R * 0.82, y * R * 0.82, 0.005), new THREE.MeshStandardMaterial({ color: 0xe9e9e9, roughness: 0.4 })); // the face pins
  const pz = -bd - 0.03, yF = (pz * sn * -1 - ty) / c; // the posts close behind the boss, from the floor (local y where world y is 0) to over its top
  for (const x of [-bs * 0.38, bs * 0.38]) o(new THREE.BoxGeometry(0.05, bs / 2 + 0.08 - yF, 0.05).translate(x, (bs / 2 + 0.08 + yF) / 2, pz), wood);
  o(new THREE.BoxGeometry(bs * 0.9, 0.06, 0.05).translate(0, bs / 2 + 0.04, pz), wood); // the top crossbar
  o(new THREE.BoxGeometry(bs * 0.96, 0.05, bd + 0.1).translate(0, -bs / 2 - 0.025, -bd / 2 + 0.02), wood); // the ledge the boss stands on, across the posts
  g.updateMatrix(); const top = new V3(0, bs / 2 + 0.04, pz - 0.03).applyMatrix4(g.matrix);
  own(rodGeo(top, new V3(0, 0, Math.min(top.z - 0.9, -D + 0.05)), 0.025), wood); // the rear leg
  const lt = new THREE.CanvasTexture((() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const x = cv.getContext('2d'); x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, 128, 96); x.fillStyle = '#1a1a1a'; x.font = 'bold 72px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('7', 64, 52); return cv; })());
  o(new THREE.BoxGeometry(0.2, 0.15, 0.02).translate(0, bs / 2 + 0.145, pz), wood); o(new THREE.PlaneGeometry(0.18, 0.13).translate(0, bs / 2 + 0.145, pz + 0.011), new THREE.MeshBasicMaterial({ map: lt })); // the lane number board
}
DETAIL.atarget = [MAT_ROW];
/* a 10 m air pistol: a stippled walnut anatomical grip (finger grooves, thumb rest, palm shelf), an aluminium frame with the guard cut from it,
   the action and barrel shroud in the product colour with a sighting rib, a ported compensator, the air cylinder under the barrel with its
   gauge, a blade front sight, an adjustable notch rear sight with click screws, the cocking lever down the left */
function pistolGeo(group, W, D, H) {
  const n0 = group.children.length, own = meshIn(group), cz = -D / 2, Z = (u) => cz - u; // u: forward of the grip's middle
  const tex = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#7a4a28'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${40 + (i * 37) % 40},${20 + (i * 13) % 20},10,${0.25 + ((i * 7) % 10) / 30})`; x.lineWidth = 1 + (i % 3); x.beginPath(); const y0 = (i * 3.7) % 256; x.moveTo(0, y0); for (let k = 0; k <= 256; k += 16) x.lineTo(k, y0 + Math.sin(k / 40 + i) * 4); x.stroke(); } return new THREE.CanvasTexture(cv); })();
  const bump = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#303030'; for (let i = 0; i < 2600; i++) { const a = (i * 97.13) % 256, b = (i * 57.71 + (i * i) % 13) % 256; x.fillRect(a, b, 2, 2); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })();
  const wood = new THREE.MeshStandardMaterial({ map: tex, bumpMap: bump, bumpScale: 0.6, roughness: 0.62 }), alu = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.32, metalness: 0.75 }), steel = new THREE.MeshStandardMaterial({ color: 0x1e2023, roughness: 0.3, metalness: 0.7 }), silver = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.25, metalness: 0.9 }), blk = new THREE.MeshStandardMaterial({ color: 0x121314, roughness: 0.55 });
  const side = (pts, w, m, x0 = 0, holes = []) => { const sh = new THREE.Shape(); pts.forEach(([u, v], i) => (i ? sh.lineTo(u, v) : sh.moveTo(u, v))); sh.closePath(); for (const hp of holes) { const p = new THREE.Path(); hp.forEach(([u, v], i) => (i ? p.lineTo(u, v) : p.moveTo(u, v))); p.closePath(); sh.holes.push(p); } const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: Math.min(0.004, w * 0.2), bevelSize: Math.min(0.003, w * 0.15), bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -w / 2); g.rotateY(-Math.PI / 2); g.translate(x0, 0, cz); return own(g, m); }; // a side outline (u forward, v up) made solid w wide; after the turn +u runs to −z
  const smooth = (P, n = 6) => { const c = new THREE.CatmullRomCurve3(P.map(([u, v]) => new V3(u, v, 0)), true, 'centripetal'); return c.getPoints(P.length * n).map((p) => [p.x, p.y]); };
  const gt = H * 0.66, yb = H - 0.026, yc = yb - 0.025; // the grip's top, the bore, the air cylinder's axis
  // the grip: walnut, raked back, three finger grooves down its front, a swell for the palm at the back, stippled
  side(smooth([[-0.05, 0.004], [-0.056, gt * 0.3], [-0.052, gt * 0.62], [-0.044, gt * 0.9], [-0.036, gt + 0.004], [0.006, gt + 0.006], [0.03, gt * 0.97], [0.022, gt * 0.86], [0.03, gt * 0.74], [0.021, gt * 0.62], [0.029, gt * 0.5], [0.02, gt * 0.37], [0.026, gt * 0.24], [0.02, gt * 0.1], [0.018, 0.004]]), 0.03, wood);
  { const g = new RoundedBoxGeometry(0.016, 0.012, 0.06, 3, 0.005); g.translate(0.021, gt * 0.86, Z(-0.004)); own(g, wood); } // the thumb rest off the left side
  own(new RoundedBoxGeometry(0.05, 0.011, 0.074, 3, 0.005).translate(0.003, 0.0055, Z(-0.016)), wood); // the palm shelf under the hand
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.0022, 0.0022, 0.004, 10).rotateZ(Math.PI / 2).translate(0.003 + s * 0.016, 0.0055, Z(-0.03)), steel); // its two screws
  // the frame: one aluminium casting from over the grip to ahead of the trigger, the guard cut from it
  side([[-0.05, gt - 0.004], [0.08, gt - 0.004], [0.08, yc - 0.006], [0.074, gt - 0.03], [0.066, gt - 0.044], [0.05, gt - 0.05], [0.014, gt - 0.048], [0.008, gt - 0.012], [-0.05, gt - 0.004 - 0.012]], 0.024, alu, 0, [[[0.018, gt - 0.042], [0.054, gt - 0.043], [0.066, gt - 0.032], [0.07, gt - 0.012], [0.02, gt - 0.012]]]);
  side([[-0.058, gt - 0.004], [0.085, gt - 0.004], [0.085, yb - 0.004], [-0.052, yb - 0.004], [-0.06, yb - 0.016]], 0.026, mats.foam); // the action housing, in the product colour, the barrel's breech in it
  { const t = smooth([[0.034, gt - 0.012], [0.04, gt - 0.02], [0.039, gt - 0.03], [0.034, gt - 0.038], [0.031, gt - 0.037], [0.034, gt - 0.03], [0.034, gt - 0.02]], 4); side(t, 0.005, silver); side([[0.028, gt - 0.039], [0.042, gt - 0.039], [0.042, gt - 0.035], [0.028, gt - 0.035]], 0.009, silver); } // the trigger blade and its shoe
  own(new RoundedBoxGeometry(0.004, 0.006, 0.014, 2, 0.0015).translate(-0.0135, gt - 0.01, Z(0.06)), steel); // the dry-fire switch
  // the barrel shroud with its sighting rib, the compensator at the muzzle
  const bL = D * 0.62; own(new THREE.CylinderGeometry(0.0105, 0.0105, bL, 28).rotateX(Math.PI / 2).translate(0, yb, Z(0.08 + bL / 2 - 0.06)), mats.foam);
  own(new RoundedBoxGeometry(0.008, 0.004, bL - 0.02, 2, 0.0015).translate(0, yb + 0.0115, Z(0.08 + bL / 2 - 0.06)), steel);
  const um = 0.02 + bL; own(new THREE.CylinderGeometry(0.0135, 0.0135, 0.04, 28).rotateX(Math.PI / 2).translate(0, yb - 0.002, Z(um + 0.02)), blk); own(new THREE.CylinderGeometry(0.0028, 0.0028, 0.002, 12).rotateX(Math.PI / 2).translate(0, yb, Z(um + 0.0405)), steel);
  for (let i = 0; i < 4; i++) own(new THREE.BoxGeometry(0.012, 0.004, 0.003).translate(0, yb + 0.0105, Z(um + 0.008 + i * 0.008)), steel); // its ports
  // the compressed-air cylinder under the barrel: knurled cap, a pressure gauge in its front face
  const c0 = 0.085, c1 = um - 0.002; own(new THREE.CylinderGeometry(0.0115, 0.0115, c1 - c0, 28).rotateX(Math.PI / 2).translate(0, yc, Z((c0 + c1) / 2)), silver);
  for (let i = 0; i < 6; i++) own(new THREE.TorusGeometry(0.0118, 0.0008, 6, 28).translate(0, yc, Z(c1 - 0.004 - i * 0.003)), steel);
  own(new THREE.CylinderGeometry(0.0095, 0.0095, 0.002, 24).rotateX(Math.PI / 2).translate(0, yc, Z(c1 + 0.001)), new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.4 })); own(new THREE.BoxGeometry(0.0012, 0.007, 0.001).rotateZ(-0.7).translate(0.0015, yc + 0.0015, Z(c1 + 0.0022)), blk);
  own(new RoundedBoxGeometry(0.02, yb - yc, 0.012, 2, 0.003).translate(0, (yb + yc) / 2, Z(um - 0.01)), blk); // the band tying it to the barrel
  // sights: a blade on its dovetail block at the muzzle, an adjustable notch over the grip with its click screws
  own(new RoundedBoxGeometry(0.01, 0.007, 0.016, 2, 0.002).translate(0, yb + 0.014, Z(um - 0.012)), steel); own(new THREE.BoxGeometry(0.0032, 0.011, 0.008).translate(0, yb + 0.022, Z(um - 0.012)), blk);
  const rs = Z(-0.035); own(new RoundedBoxGeometry(0.024, 0.014, 0.03, 2, 0.003).translate(0, yb + 0.016, rs), steel); own(new RoundedBoxGeometry(0.016, 0.02, 0.026, 2, 0.003).translate(0, yb + 0.004, rs), steel); // its base down onto the action
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.009, 0.012, 0.003).translate(sx * 0.0065, yb + 0.027, rs - 0.012), blk); // the notch leaves
  own(new THREE.CylinderGeometry(0.0045, 0.0045, 0.006, 14).translate(0, yb + 0.026, rs + 0.006), silver); own(new THREE.CylinderGeometry(0.0045, 0.0045, 0.006, 14).rotateZ(Math.PI / 2).translate(-0.015, yb + 0.016, rs), silver); // elevation and windage screws
  // the cocking lever along the left of the action, its knob back over the grip
  own(new RoundedBoxGeometry(0.004, 0.008, 0.07, 2, 0.002).translate(0.0145, yb - 0.008, Z(0.02)), steel); own(new THREE.SphereGeometry(0.0055, 14, 10).translate(0.018, yb - 0.008, Z(-0.016)), blk);
  for (const u of [-0.03, 0.04]) own(new THREE.CylinderGeometry(0.0022, 0.0022, 0.002, 10).rotateZ(Math.PI / 2).translate(-0.0133, gt - 0.012, Z(u)), silver); // frame screws
  const back = 0.065; /* the grip's middle stays at cz (the fist's place); the pistol runs from 'back' behind it to the muzzle ahead */ void back;
  for (const m of group.children.slice(n0)) { m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); m.geometry.translate(0, 0, -cz).rotateY(Math.PI).translate(0, 0, cz); } /* turned half round about the grip: in the fist the muzzle points ahead, the way the person faces, never back at them */
}
DETAIL.pistol = [MAT_ROW];
/* a target rifle on a shooting bench, set up for shooting from a stool (bench rest): 50 m smallbore (diopter rear sight with its eyecup, front
   tunnel, hook butt plate, palm shelf) or a 300 m long-range rifle (scope with its turrets, bipod, muzzle brake). The butt hangs a little past
   the bench's front edge so it can come into the shoulder; it rests on a rear bag, the fore-end on a front rest. A stool behind the bench */
const RIFLE = { zb: 0.1, lift: 0.2, th: 24, bow: 6 }; // the butt's end past the bench's front edge (m), the bore above the table (m), the lean into the stock and the head bow (°)
const rifleSit = () => S.source === 'box' && S.look === 'rifle' && S.mode === 'use' && S.place === 'floor' && !carried();
const rifleSeat = (A) => { const k = S.scale, ry = (S.h / 1000 - 0.22 + RIFLE.lift) * k, a = deg(RIFLE.th); return clamp(ry - 0.03 - 0.03 * A.H - A.torso * Math.cos(a), 0.36 * k, 0.8 * k); }; // the seat where the shoulder comes up level with the butt
function rifleGeo(group, W, D, H) {
  const own = meshIn(group), far = S.style === '300', ty = H - 0.22, cz = -D / 2, steel = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.35, metalness: 0.6 }), blk = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.7 }), tbl = new THREE.MeshStandardMaterial({ color: 0x8c8f93, roughness: 0.6 }), bag = new THREE.MeshStandardMaterial({ color: 0x6b6a4c, roughness: 1 });
  own(new RoundedBoxGeometry(W, 0.05, D, 2, 0.01).translate(0, ty - 0.025, cz), tbl); for (const sx of [-1, 1]) for (const sz of [0, 1]) own(new THREE.BoxGeometry(0.05, ty - 0.05, 0.05).translate(sx * (W / 2 - 0.06), (ty - 0.05) / 2, -0.06 - sz * (D - 0.12)), tbl); // the bench
  const L = Math.min(D + RIFLE.zb - 0.06, far ? 1.25 : 1.12), zb = RIFLE.zb, ry = ty + RIFLE.lift, Z = (u) => zb - u, F = L * 0.42; // u: along the rifle from the butt's end
  const side = (pts, w, m, x0 = 0, holes = []) => { const sh = new THREE.Shape(); pts.forEach(([u, v], i) => (i ? sh.lineTo(u, v) : sh.moveTo(u, v))); sh.closePath(); for (const hp of holes) { const p = new THREE.Path(); hp.forEach(([u, v], i) => (i ? p.lineTo(u, v) : p.moveTo(u, v))); p.closePath(); sh.holes.push(p); } const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: Math.min(0.005, w * 0.18), bevelSize: Math.min(0.004, w * 0.14), bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); g.translate(x0, ry, zb); return own(g, m); }; // a side profile (u along from the butt, v up from the bore), made into a solid this wide
  const smooth = (P, closed = true, n = 5) => new THREE.CatmullRomCurve3(P.map(([u, v]) => new V3(u, v, 0)), closed, 'centripetal').getPoints(P.length * n).map((p) => [p.x, p.y]);
  const tube = (u0, u1, r0, r1, m, y = 0, x = 0, seg = 24) => own(new THREE.CylinderGeometry(r1, r0, Math.abs(u1 - u0), seg).rotateX(Math.PI / 2).translate(x, ry + y, Z((u0 + u1) / 2)), m); // a round part along the bore from u0 to u1
  const alu = new THREE.MeshStandardMaterial({ color: 0x34373c, roughness: 0.32, metalness: 0.75 }), silver = new THREE.MeshStandardMaterial({ color: 0xbfc3c8, roughness: 0.25, metalness: 0.9 }), rub = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.9 });
  const stip = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#333'; for (let i = 0; i < 1400; i++) x.fillRect((i * 97.13) % 128, (i * 57.71 + (i * i) % 11) % 128, 2, 2); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t; })();
  const stock = mats.foam.clone(); stock.roughness = 0.5; const gripM = mats.foam.clone(); gripM.bumpMap = stip; gripM.bumpScale = 0.8; gripM.roughness = 0.75;
  // the stock: butt, a deep wrist down to the grip, the long flat fore-end, in the product colour
  side(smooth([[0.06, -0.016], [0.18, -0.02], [0.26, -0.03], [0.3, -0.036], [0.42 + F, -0.032], [0.445 + F, -0.045], [0.43 + F, -0.07], [0.5, -0.074], [0.45, -0.066], [0.36, -0.064], [0.3, -0.08], [0.25, -0.1], [0.18, -0.12], [0.07, -0.13]]), 0.04, stock);
  // the cheek piece raised on two posts, adjustable up and down
  side(smooth([[0.07, 0.0], [0.15, 0.004], [0.22, 0.0], [0.235, -0.008], [0.22, -0.014], [0.07, -0.014]]), 0.034, stock);
  for (const u of [0.1, 0.19]) own(new THREE.CylinderGeometry(0.004, 0.004, 0.02, 12).translate(0, ry - 0.022, Z(u)), silver);
  own(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 16).rotateZ(Math.PI / 2).translate(0.023, ry - 0.03, Z(0.145)), alu); // its lock knob
  // the butt plate: an aluminium plate on a slide with a rubber pad, the hook under it (smallbore)
  own(new RoundedBoxGeometry(0.03, 0.02, 0.06, 2, 0.005).translate(0, ry - 0.075, Z(0.045)), alu); own(new RoundedBoxGeometry(0.048, 0.14, 0.012, 2, 0.005).translate(0, ry - 0.075, Z(0.012)), alu); own(new RoundedBoxGeometry(0.052, 0.13, 0.014, 2, 0.006).translate(0, ry - 0.075, zb + 0.002), rub);
  if (!far) { const hk = new THREE.TorusGeometry(0.032, 0.007, 10, 20, Math.PI * 0.95); hk.rotateZ(-Math.PI / 2); hk.rotateY(Math.PI / 2); hk.translate(0, ry - 0.172, Z(0.02)); own(hk, alu); own(new RoundedBoxGeometry(0.014, 0.03, 0.012, 2, 0.003).translate(0, ry - 0.15, Z(0.02)), alu); own(new THREE.SphereGeometry(0.008, 12, 10).translate(0, ry - 0.204, Z(0.02)), rub); }
  // the pistol grip: anatomical, raked back, finger grooves down its front, a thumb rest, stippled; the palm shelf under it for the smallbore
  { const gp = smooth([[0.32, -0.064], [0.37, -0.07], [0.372, -0.09], [0.36, -0.1], [0.368, -0.115], [0.356, -0.125], [0.362, -0.14], [0.345, -0.16], [0.31, -0.16], [0.3, -0.13], [0.296, -0.1], [0.3, -0.075]]); side(gp, 0.036, gripM); }
  { const g = new RoundedBoxGeometry(0.014, 0.01, 0.05, 2, 0.004); g.translate(0.021, ry - 0.072, Z(0.33)); own(g, gripM); } // the thumb rest
  if (!far) own(new RoundedBoxGeometry(0.058, 0.012, 0.08, 3, 0.005).translate(-0.006, ry - 0.166, Z(0.33)), alu);
  // the action: a round receiver bedded in the stock, the loading port on the right, the bolt and its handle, a dovetail rail on top
  tube(0.39, 0.63, 0.0175, 0.0175, steel);
  own(new RoundedBoxGeometry(0.028, 0.02, 0.24, 2, 0.006).translate(0, ry - 0.02, Z(0.51)), steel);
  own(new RoundedBoxGeometry(0.004, 0.014, 0.06, 2, 0.002).translate(0.0165, ry + 0.002, Z(0.52)), blk); // the loading port
  tube(0.36, 0.4, 0.012, 0.015, steel); own(new THREE.CylinderGeometry(0.0065, 0.0065, 0.012, 14).rotateX(Math.PI / 2).translate(0, ry, Z(0.355)), silver); // the bolt's shroud and cocking piece
  { const b = new V3(0.008, ry, Z(0.43)), t = new V3(0.062, ry - 0.026, Z(0.42)), d = t.clone().sub(b); own(new THREE.CylinderGeometry(0.0045, 0.006, d.length(), 12).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())).translate((b.x + t.x) / 2, (b.y + t.y) / 2, (b.z + t.z) / 2), steel); own(new THREE.SphereGeometry(far ? 0.012 : 0.0095, 14, 12).translate(t.x, t.y, t.z), far ? blk : silver); }
  own(new RoundedBoxGeometry(0.012, 0.005, 0.2, 2, 0.0015).translate(0, ry + 0.019, Z(0.5)), alu); for (let k = 0; k < 9; k++) own(new THREE.BoxGeometry(0.013, 0.0015, 0.004).translate(0, ry + 0.0215, Z(0.42 + k * 0.02)), steel); // the rail and its cross slots
  // the trigger guard cut as a loop under the action, the trigger blade with its shoe
  side([[0.36, -0.06], [0.44, -0.06], [0.445, -0.075], [0.43, -0.098], [0.37, -0.098], [0.355, -0.084]], 0.012, alu, 0, [[[0.37, -0.066], [0.432, -0.066], [0.43, -0.082], [0.418, -0.09], [0.378, -0.09], [0.368, -0.08]]]);
  side(smooth([[0.398, -0.066], [0.404, -0.074], [0.402, -0.083], [0.397, -0.086], [0.398, -0.078]]), 0.005, silver); side([[0.392, -0.087], [0.408, -0.087], [0.408, -0.083], [0.392, -0.083]], 0.01, silver);
  // the barrel: steel, in an aluminium sleeve out to the muzzle, a weight ring forward
  tube(0.63, 0.66, 0.0175, 0.013, steel); tube(0.66, L - 0.02, far ? 0.0115 : 0.0105, far ? 0.0115 : 0.0105, steel, 0, 0, 20);
  own(new RoundedBoxGeometry(0.032, 0.012, F * 0.72, 2, 0.004).translate(0, ry - 0.082, Z(0.52 + F * 0.36)), alu); for (let k = 0; k < Math.floor(F * 0.7 / 0.02); k++) own(new THREE.BoxGeometry(0.034, 0.003, 0.004).translate(0, ry - 0.0885, Z(0.53 + k * 0.02)), blk); // the accessory rail under the fore-end, its slots
  own(new RoundedBoxGeometry(0.04, 0.035, 0.03, 2, 0.008).translate(0, ry - 0.105, Z(0.52 + F * 0.55)), blk); // the hand stop on it
  if (far) {
    tube(L - 0.075, L, 0.017, 0.017, blk); for (let k = 0; k < 4; k++) own(new THREE.BoxGeometry(0.036, 0.006, 0.006).translate(0, ry, Z(L - 0.012 - k * 0.016)), steel); // the muzzle brake, its side ports through it
    own(new RoundedBoxGeometry(0.03, 0.07, 0.07, 2, 0.006).translate(0, ry - 0.06, Z(0.5)), blk); own(new RoundedBoxGeometry(0.032, 0.008, 0.074, 2, 0.003).translate(0, ry - 0.097, Z(0.5)), steel); // the magazine, its floor plate
    const sy = ry + 0.06; own(new RoundedBoxGeometry(0.014, 0.008, 0.3, 2, 0.002).translate(0, ry + 0.025, Z(0.46)), alu); // the scope's rail
    tube(0.3, 0.6, 0.015, 0.015, blk, sy - ry); tube(0.6, 0.66, 0.015, 0.028, blk, sy - ry); tube(0.66, 0.72, 0.028, 0.028, blk, sy - ry); own(new THREE.CylinderGeometry(0.024, 0.024, 0.002, 28).rotateX(Math.PI / 2).translate(0, sy, Z(0.721)), mats.glass); // tube, objective bell, the lens
    tube(0.2, 0.25, 0.019, 0.019, blk, sy - ry); tube(0.25, 0.3, 0.019, 0.015, blk, sy - ry); tube(0.255, 0.285, 0.02, 0.02, rub, sy - ry); own(new THREE.CylinderGeometry(0.016, 0.016, 0.002, 24).rotateX(Math.PI / 2).translate(0, sy, Z(0.199)), mats.glass); // the eyepiece, its magnification ring knurled
    own(new THREE.CylinderGeometry(0.019, 0.019, 0.016, 16).translate(0, sy + 0.022, Z(0.43)), blk); own(new THREE.CylinderGeometry(0.015, 0.015, 0.012, 20).translate(0, sy + 0.035, Z(0.43)), alu); // the elevation turret and its cap
    own(new THREE.CylinderGeometry(0.019, 0.019, 0.016, 16).rotateZ(Math.PI / 2).translate(0.022, sy, Z(0.43)), blk); own(new THREE.CylinderGeometry(0.015, 0.015, 0.012, 20).rotateZ(Math.PI / 2).translate(0.035, sy, Z(0.43)), alu); // windage
    own(new THREE.CylinderGeometry(0.02, 0.02, 0.01, 20).rotateZ(Math.PI / 2).translate(-0.024, sy, Z(0.43)), alu); // the parallax knob on the left
    for (const u of [0.36, 0.52]) { own(new THREE.TorusGeometry(0.0165, 0.004, 8, 24).translate(0, sy, Z(u)), steel); own(new RoundedBoxGeometry(0.02, sy - ry - 0.025, 0.016, 2, 0.003).translate(0, (sy + ry + 0.025) / 2 - 0.006, Z(u)), steel); own(new THREE.CylinderGeometry(0.003, 0.003, 0.03, 8).rotateZ(Math.PI / 2).translate(0, sy - 0.012, Z(u)), silver); } // the rings, bases and clamp bolts
    const bp = new V3(0, ry - 0.09, Z(0.4 + F)); own(new RoundedBoxGeometry(0.044, 0.02, 0.035, 2, 0.005).translate(bp.x, bp.y, bp.z), blk); for (const sx of [-1, 1]) { const ft = new V3(sx * 0.09, ty + 0.012, bp.z - 0.07), mid = bp.clone().lerp(ft, 0.55); own(rodGeo(bp, mid, 0.008), blk); own(rodGeo(mid, ft, 0.006), silver); own(new THREE.SphereGeometry(0.011, 12, 10).translate(ft.x, ft.y, ft.z), rub); } // the bipod: legs telescoped, rubber feet
  } else {
    tube(0.66, L - 0.06, 0.0135, 0.0135, silver); tube(L - 0.2, L - 0.16, 0.016, 0.016, alu); // the barrel sleeve, a weight ring on it
    const dz = Z(0.37); own(new RoundedBoxGeometry(0.03, 0.036, 0.05, 2, 0.006).translate(0, ry + 0.042, dz), alu); own(new RoundedBoxGeometry(0.014, 0.02, 0.05, 2, 0.003).translate(0, ry + 0.022, dz), alu); // the diopter sight on the rail
    tube(0.32, 0.345, 0.017, 0.017, rub, 0.046); tube(0.31, 0.32, 0.019, 0.022, rub, 0.046); own(new THREE.CylinderGeometry(0.003, 0.003, 0.002, 12).rotateX(Math.PI / 2).translate(0, ry + 0.046, Z(0.309)), blk); // its rubber eyecup and the iris
    own(new THREE.CylinderGeometry(0.006, 0.006, 0.01, 14).translate(0, ry + 0.065, dz), silver); own(new THREE.CylinderGeometry(0.006, 0.006, 0.01, 14).rotateZ(Math.PI / 2).translate(0.02, ry + 0.042, dz), silver); // its click knobs
    const fz = L - 0.05; tube(fz - 0.04, fz + 0.03, 0.0145, 0.0145, alu, 0.046); own(new THREE.CylinderGeometry(0.0145, 0.0145, 0.07, 24, 1, true).rotateX(Math.PI / 2).translate(0, ry + 0.046, Z(fz - 0.005)), alu); own(new RoundedBoxGeometry(0.012, 0.034, 0.03, 2, 0.003).translate(0, ry + 0.022, Z(fz)), alu); // the front tunnel on its block
    own(new THREE.CylinderGeometry(0.012, 0.012, 0.002, 24).rotateX(Math.PI / 2).translate(0, ry + 0.046, Z(fz - 0.03)), mats.glass); own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.01, 10).rotateZ(Math.PI / 2).translate(0, ry + 0.062, Z(fz - 0.01)), new THREE.MeshStandardMaterial({ color: 0x9fd86a, roughness: 0.2, transparent: true, opacity: 0.8 })); // the ring insert, the spirit level on top
  }
  const rb = ry - 0.122 - ty; own(new RoundedBoxGeometry(0.1, Math.max(0.03, rb), 0.12, 3, 0.02).translate(0, ty + Math.max(0.03, rb) / 2, Z(0.17)), bag); for (const s of [-1, 1]) own(new THREE.SphereGeometry(0.03, 12, 8).scale(1, 0.8, 1.6).translate(s * 0.04, ty + rb + 0.006, Z(0.17)), bag); // the rear bag, its two ears either side of the butt's toe
  if (!far) { const fy = ry - 0.072 - ty, ph = Math.max(0.02, fy - 0.05); own(new THREE.CylinderGeometry(0.05, 0.07, ph, 20).translate(0, ty + ph / 2, Z(0.4 + F * 0.8)), steel); own(new RoundedBoxGeometry(0.12, 0.05, 0.1, 3, 0.02).translate(0, ty + ph + 0.025, Z(0.4 + F * 0.8)), bag); } // the front rest: a pedestal with its sandbag
  if (rifleSit() && S.A) { const st = rifleSeat(S.A) / S.scale, z = rifleHipZ() / S.scale, x = rifleHipX() / S.scale, wood = new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 0.6 }), rubF = new THREE.MeshStandardMaterial({ color: 0x1a1a1b, roughness: 0.9 }), X = kit(group, steel);
    own(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 32).translate(x, st - 0.02, z), wood); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { X.rod(new V3(x + a * 0.13, 0.012, z + b * 0.13), new V3(x + a * 0.09, st - 0.04, z + b * 0.09), 0.012); own(new THREE.CylinderGeometry(0.014, 0.016, 0.012, 12).translate(x + a * 0.13, 0.006, z + b * 0.13), rubF); } // the stool, its rubber feet
    X.rod(new V3(x - 0.1, st * 0.35, z + 0.1), new V3(x + 0.1, st * 0.35, z + 0.1), 0.008); }
  group.userData.ctrlPt = new V3(0, ry - 0.09, Z(0.35)); group.userData.rGrip = new V3(0, ry - 0.095, Z(0.345)); group.userData.rBag = new V3(-0.095, ty + rb * 0.7 + 0.03, Z(0.17));
}
const rifleHipZ = () => (RIFLE.zb + 0.056) * S.scale + (S.A ? S.A.torso * Math.sin(deg(RIFLE.th)) : 0.13); // the hips back from the butt as far as the lean puts the shoulder over it
const rifleHipX = () => -(S.A ? 0.088 * S.A.H : 0.15); // the right shoulder behind the butt
DETAIL.rifle = [MAT_ROW];
/* a hand magnifier: a round glass lens in a rim on a handle */
function magnifGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, R = W / 2 - 0.006, cy = H - R - 0.006, rim = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.4, metalness: 0.4 });
  own(new THREE.TorusGeometry(R, 0.005, 10, 48).translate(0, cy, cz), rim); own(new THREE.CylinderGeometry(R, R, 0.006, 48).rotateX(Math.PI / 2).translate(0, cy, cz), mats.glass);
  const hl = cy - R - 0.016; own(new THREE.CylinderGeometry(0.011, 0.013, hl, 20).translate(0, hl / 2, cz), mats.foam); own(new THREE.CylinderGeometry(0.0085, 0.011, 0.02, 16).translate(0, hl + 0.008, cz), rim); // the handle, and a ferrule joining it to the rim
}
DETAIL.magnif = [MAT_ROW];
/* a pocket gimbal camera: a slim stick body (rounded, soft-touch), a 3-axis head on top - the pan motor, an L arm, the tilt and roll motors - holding
   a small camera block with its lens facing forward (+z); on the back, toward the holder, a small screen, a joystick and a record button in a
   coloured ring; an optional mini tripod screwed into its foot. Held upright in the fist round the lower body, the screen turned to the face */
const GIMBAL_HC = (H) => H * 0.22;
function gimbalGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, body = mats.foam, dark = new THREE.MeshStandardMaterial({ color: 0x232428, roughness: 0.45, metalness: 0.2 }), glass = new THREE.MeshPhysicalMaterial({ color: 0x0b0d12, roughness: 0.05, clearcoat: 1, metalness: 0.3 });
  const hH = H - 0.042, bw = W * 0.86, bd = D; own(new RoundedBoxGeometry(bw, hH, bd, 4, Math.min(bw, bd) * 0.42).translate(0, hH / 2, cz), body); // the body
  own(new RoundedBoxGeometry(bw * 0.96, 0.012, bd * 0.96, 2, 0.005).translate(0, 0.006, cz), dark); // its foot
  const sy = hH - 0.024; own(new RoundedBoxGeometry(bw * 0.8, 0.036, 0.003, 2, 0.0015).translate(0, sy, cz - bd / 2 - 0.0005), glass); // the screen on the back
  const scr = new THREE.MeshBasicMaterial({ color: 0x6aa5d8 }); own(new THREE.PlaneGeometry(bw * 0.7, 0.03).rotateY(Math.PI).translate(0, sy, cz - bd / 2 - 0.0022), scr); // the live view
  own(new THREE.CylinderGeometry(0.0055, 0.006, 0.004, 20).rotateX(Math.PI / 2).translate(0, sy - 0.03, cz - bd / 2 - 0.001), dark); own(new THREE.SphereGeometry(0.0038, 14, 10).scale(1, 1, 0.6).translate(0, sy - 0.03, cz - bd / 2 - 0.004), dark); // the joystick
  own(new THREE.TorusGeometry(0.0062, 0.0013, 8, 24).translate(0, sy - 0.046, cz - bd / 2 - 0.001), new THREE.MeshStandardMaterial({ color: 0xe8533a, roughness: 0.4 })); own(new THREE.CylinderGeometry(0.0052, 0.0052, 0.003, 20).rotateX(Math.PI / 2).translate(0, sy - 0.046, cz - bd / 2 - 0.0005), dark); // the record button in its red ring
  own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.003, 16).rotateX(Math.PI / 2).translate(0, sy - 0.06, cz - bd / 2 - 0.0005), dark); own(new RoundedBoxGeometry(0.004, 0.016, 0.004, 2, 0.0015).translate(bw / 2 + 0.0005, sy - 0.03, cz), dark); // the function button, the power key on the side
  const ty = hH; own(new THREE.CylinderGeometry(bd * 0.36, bd * 0.4, 0.012, 32).translate(0, ty + 0.006, cz), dark); // the pan motor on top
  own(new RoundedBoxGeometry(0.009, 0.036, bd * 0.5, 2, 0.003).translate(bw * 0.36, ty + 0.03, cz), dark); own(new RoundedBoxGeometry(bw * 0.4, 0.009, bd * 0.5, 2, 0.003).translate(bw * 0.18, ty + 0.0145, cz), dark); // the L arm up the right side
  own(new THREE.CylinderGeometry(0.01, 0.01, 0.01, 24).rotateZ(Math.PI / 2).translate(bw * 0.3, ty + 0.035, cz), dark); // the tilt motor
  const cam = new THREE.Group(); cam.position.set(0, ty + 0.035, cz); group.add(cam); const oc = meshIn(cam); oc(new RoundedBoxGeometry(bw * 0.5, 0.028, 0.026, 3, 0.008), dark); // the camera block
  oc(new THREE.CylinderGeometry(0.009, 0.0095, 0.004, 28).rotateX(Math.PI / 2).translate(0, 0, 0.014), steel); oc(new THREE.CylinderGeometry(0.0075, 0.0075, 0.002, 28).rotateX(Math.PI / 2).translate(0, 0, 0.0165), glass); // the lens, forward
  if (dv('gtri') === 'on') { const leg = (a) => own(rodGeo(new V3(0, -0.002, cz), new V3(Math.sin(a) * 0.06, -0.085, cz + Math.cos(a) * 0.06), 0.0035), dark); own(new THREE.CylinderGeometry(0.009, 0.007, 0.016, 20).translate(0, -0.006, cz), dark); [0, 2.09, 4.19].forEach(leg); } // the mini tripod, its legs splayed
  group.userData.tick = (on) => { cam.rotation.y = on ? Math.sin(performance.now() / 900) * 0.35 : 0; }; // on Play the head pans, tracking
}
DETAIL.gimbal = [{ k: 'gtri', ko: '미니 삼각대', en: 'Mini tripod', opts: [['off', '없음', 'Off'], ['on', '장착', 'On']], def: 'off' }];
Object.assign(NEWGEO, { gimbal: gimbalGeo });


/* a utility knife, upright in the fist: a ridged body, a snap-off blade out of its nose, the slider on the back (9 mm or 18 mm), or a metal-bodied premium one with a rubber grip */
function cutterGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, pre = S.style === 'pro', bl = Math.min(0.03, H * 0.18), bh = H - bl, blade = new THREE.MeshStandardMaterial({ color: 0xd9dde1, roughness: 0.2, metalness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.7 });
  if (pre) { own(new RoundedBoxGeometry(W, bh, D, 3, Math.min(W, D) * 0.3).translate(0, bh / 2, cz), new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: 0.3, metalness: 0.8 })); own(new RoundedBoxGeometry(W + 0.002, bh * 0.5, D + 0.002, 3, Math.min(W, D) * 0.3).translate(0, bh * 0.32, cz), mats.foam); } // aluminium body, rubber grip in the product colour
  else { own(new RoundedBoxGeometry(W, bh, D, 2, Math.min(W, D) * 0.25).translate(0, bh / 2, cz), mats.foam); for (let i = 0; i < 6; i++) own(new THREE.BoxGeometry(W + 0.001, 0.002, D * 0.6).translate(0, bh * 0.15 + i * 0.008, cz - D * 0.2), dark); } // plastic body with grip ridges
  own(new THREE.BoxGeometry(W * 0.62, bh * 0.65, 0.001).translate(0, bh * 0.6, cz + D / 2 + 0.0005), dark); own(new RoundedBoxGeometry(W * 0.8, 0.012, 0.005, 2, 0.002).translate(0, bh * 0.75, cz + D / 2 + 0.003), dark); // the slot and the slider
  const bw = W * 0.72, sh = new THREE.Shape(); sh.moveTo(-bw / 2, 0); sh.lineTo(bw / 2, 0); sh.lineTo(bw / 2, bl * 0.55); sh.lineTo(-bw / 2, bl); sh.closePath(); own(new THREE.ExtrudeGeometry(sh, { depth: 0.0006, bevelEnabled: false }).translate(0, bh, cz - 0.0003), blade); // the blade, cut at an angle
  for (let i = 1; i < 3; i++) own(new THREE.BoxGeometry(0.0004, bl * 0.3, 0.0008).rotateZ(-0.6).translate(-bw / 2 + i * bw / 3, bh + bl * 0.2, cz), dark); // snap lines
}
DETAIL.cutter = [MAT_ROW];
/* kitchen tools, held upright by the handle (the fist round its middle): knives (chef's, cleaver, paring), a ladle, a turner. The handle in the
   product colour, the working end steel */
const KTOOL_HL = { chef: 0.125, cleaver: 0.12, paring: 0.095, bread: 0.125, butter: 0.095, icing: 0.12, ladle: 0.13, turner: 0.13 }; // handle lengths
const ktoolLay = (W, D, H) => { const st = S.style || 'chef', hl = Math.min(KTOOL_HL[st] || 0.12, H * 0.5); return { hw: st === 'ladle' || st === 'turner' ? 0.026 : 0.024, hd: st === 'paring' || st === 'butter' ? 0.016 : 0.02, hc: hl * 0.5, hl }; };
GRIP_LAYS.ktool = ktoolLay;
GRIP_LAYS.whistle = (W, D, H) => ({ hw: W, hd: H, hc: H / 2 });
GRIP_LAYS.megaph = (W, D, H) => ({ hw: 0.03, hd: 0.036, hc: (H - W / 2 - (W / 2) * 0.42 * 0.6) * 0.5 });

function ktoolGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'chef', cz = -D / 2, L = ktoolLay(W, D, H), hl = L.hl, steelB = new THREE.MeshStandardMaterial({ color: 0xcfd4d8, roughness: 0.32, metalness: 0.45, side: THREE.DoubleSide });
  const rivet = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.3, metalness: 0.8 });
  if (st === 'chef' || st === 'cleaver' || st === 'paring' || st === 'bread' || st === 'butter' || st === 'icing') {
    const mid = st === 'butter' || st === 'icing'; // a spreader or an icing spatula: the blade on the handle's centre line, round-ended both sides
    const hw = L.hd, hx = 0; // the handle on the fist's axis
    own(new RoundedBoxGeometry(hw * 1.05, hl, L.hw * 0.9, 3, Math.min(hw, L.hw) * 0.4).translate(hx, hl / 2, cz), mats.foam); // the handle (its width across the fist = hw)
    for (const y of [hl * 0.3, hl * 0.7]) own(new THREE.CylinderGeometry(0.003, 0.003, L.hw * 0.92, 10).rotateX(Math.PI / 2).translate(hx, y, cz), rivet); // rivets through it
    if (st === 'cleaver' || mid) own(new RoundedBoxGeometry(hw * (mid ? 0.9 : 1.15), 0.01, L.hw * (mid ? 0.6 : 0.7), 2, 0.003).translate(hx, hl + 0.004, cz), rivet); else { const bx0 = -hw * 0.525, bx1 = bx0 + Math.min(W, hw * 1.6); own(new RoundedBoxGeometry(bx1 - bx0, 0.01, L.hw * 0.62, 2, 0.003).translate((bx0 + bx1) / 2, hl + 0.004, cz), rivet); } // the bolster: flush with the spine, stepping down into the heel
    const sh = new THREE.Shape(), y0 = hl + 0.008, bw = W;
    if (st === 'cleaver') { const x0 = -hw * 0.6, x1 = x0 + W; /* the handle runs straight off the spine edge, the broad blade out to one side */ sh.moveTo(x0, y0); sh.lineTo(x1, y0); sh.lineTo(x1, H - 0.012); sh.quadraticCurveTo(x1, H, x1 - 0.012, H); sh.lineTo(x0 + 0.006, H); sh.quadraticCurveTo(x0, H, x0, H - 0.006); sh.closePath(); const h = new THREE.Path(); h.absarc(x0 + 0.02, H - 0.02, 0.007, 0, Math.PI * 2, true); sh.holes.push(h); }
    else if (mid) { const bl = H - y0, nw = Math.min(W * 0.55, hw * 0.6), wR = W / 2; // a narrow neck out of the collar widening to the blade, a round end
      sh.moveTo(-nw / 2, y0); sh.lineTo(nw / 2, y0); sh.quadraticCurveTo(wR, y0 + Math.min(0.012, bl * 0.15), wR, y0 + Math.min(0.03, bl * 0.3)); sh.lineTo(wR, H - wR); sh.quadraticCurveTo(wR, H, 0, H); sh.quadraticCurveTo(-wR, H, -wR, H - wR); sh.lineTo(-wR, y0 + Math.min(0.03, bl * 0.3)); sh.quadraticCurveTo(-wR, y0 + Math.min(0.012, bl * 0.15), -nw / 2, y0); }
    else if (st === 'bread') { const xS = -hw * 0.525, xE = xS + bw, n = Math.floor((H - y0 - 0.04) / 0.0065); // a long straight blade, its edge scalloped (serrated) all the way, a round tip
      sh.moveTo(xS, y0); sh.lineTo(xE - 0.004, y0); sh.quadraticCurveTo(xE, y0, xE, y0 + 0.008); let y = y0 + 0.008; for (let i = 0; i < n; i++) { const y2 = y + 0.0065; sh.quadraticCurveTo(xE - 0.0024, (y + y2) / 2, xE, y2); y = y2; }
      sh.quadraticCurveTo(xE, H, xS + bw * 0.45, H); sh.quadraticCurveTo(xS, H, xS, H - 0.016); sh.closePath(); }
    else { const xS = -hw * 0.525, xE = xS + bw, bl = H - y0; /* the spine runs straight on from the handle's top line; the heel drops below the handle on the other side (room for the knuckles), the edge runs straight and then curves up in a belly to the point, which sits on the spine line */
      sh.moveTo(xS, y0); sh.lineTo(xE - 0.004, y0); sh.quadraticCurveTo(xE, y0, xE, y0 + 0.005); sh.lineTo(xE, y0 + bl * (st === 'paring' ? 0.3 : 0.42)); sh.bezierCurveTo(xE, y0 + bl * 0.78, xE - bw * 0.4, H - 0.003, xS + bw * 0.04, H); sh.quadraticCurveTo(xS, H - 0.006, xS, H - bl * 0.18); sh.closePath(); }
    own(new THREE.ExtrudeGeometry(sh, { depth: 0.0016, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0006, bevelSegments: 1 }).translate(st === 'cleaver' ? 0 : 0, 0, cz - 0.0008), steelB); // the blade
    return;
  }
  own(new RoundedBoxGeometry(L.hw * 0.85, hl, L.hd * 0.7, 3, 0.006).translate(0, hl / 2, cz), mats.foam); // the grip
  if (st === 'ladle') { const R = W / 2, top = H - 2 * R; // a long steel stem up to the bowl's rim, the bowl opening toward you
    own(new RoundedBoxGeometry(0.012, top - hl + 0.006, 0.004, 2, 0.0018).translate(0, hl + (top - hl) / 2, cz), steelB);
    own(new THREE.SphereGeometry(R, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2).translate(0, H - R, cz + 0.002), steelB); // the hemisphere, its open face toward +z
    own(new THREE.TorusGeometry(R, 0.0018, 8, 48).translate(0, H - R, cz + 0.002), steelB); return; }
  { const bl = Math.min(0.12, (H - hl) * 0.55), y1 = H - bl; // a turner: a steel neck, a slotted blade
    own(new RoundedBoxGeometry(0.012, y1 - hl + 0.004, 0.004, 2, 0.0018).translate(0, hl + (y1 - hl) / 2, cz), steelB);
    const sh = new THREE.Shape(), w0 = 0.03; sh.moveTo(-w0 / 2, y1); sh.lineTo(w0 / 2, y1); sh.lineTo(W / 2, y1 + bl * 0.3); sh.lineTo(W / 2, H - 0.008); sh.quadraticCurveTo(W / 2, H, W / 2 - 0.008, H); sh.lineTo(-W / 2 + 0.008, H); sh.quadraticCurveTo(-W / 2, H, -W / 2, H - 0.008); sh.lineTo(-W / 2, y1 + bl * 0.3); sh.closePath();
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * W * 0.18, h = new THREE.Path(); h.moveTo(x - 0.003, y1 + bl * 0.35); h.lineTo(x - 0.003, H - 0.02); h.lineTo(x + 0.003, H - 0.02); h.lineTo(x + 0.003, y1 + bl * 0.35); h.closePath(); sh.holes.push(h); } // the slots
    own(new THREE.ExtrudeGeometry(sh, { depth: 0.0015, bevelEnabled: false }).translate(0, 0, cz - 0.00075), steelB); }
}
DETAIL.ktool = [MAT_ROW];
/* drinking glasses (술잔): stemmed ones held by the stem (wine, martini, coupe), the rest round the body (whisky rocks, soju, beer). Clear glass, lathe-turned, the
   walls thin, a heavy base on the tumblers */
const DGLASS = { // stem: the stem's length (0: no stem); foot: the foot's radius; base: the solid base's thickness; bowl: the bowl's outline, r and y from the bowl's bottom (fractions of W/2 and of the bowl's height)
  wine: { stem: 0.09, foot: 0.038, bowl: [[0, 0], [0.5, 0.05], [0.84, 0.2], [0.99, 0.42], [0.97, 0.62], [0.88, 0.84], [0.8, 1]] }, // a tulip bowl, widest low, closing in to the rim
  martini: { stem: 0.095, foot: 0.04, bowl: [[0, 0], [0.12, 0.05], [1, 1]] },
  coupe: { stem: 0.095, foot: 0.038, bowl: [[0, 0], [0.42, 0.06], [0.72, 0.24], [0.9, 0.52], [0.98, 0.8], [1, 1]] }, // a shallow saucer bowl
  rocks: { stem: 0, base: 0.016, bowl: [[0.96, 0], [1, 1]] },
  soju: { stem: 0, base: 0.008, bowl: [[0.78, 0], [1, 1]] },
  beer: { stem: 0, base: 0.012, bowl: [[0.8, 0], [0.86, 0.45], [1, 1]] },
};
const dglassLay = (W, D, H) => { const g = DGLASS[S.style] || DGLASS.wine; return g.stem ? { hw: 0.024, hd: 0.02, hc: 0.006 + Math.min(g.stem, H * 0.5) * 0.5 } : { hw: W * 0.92, hd: D * 0.92, hc: H * 0.42 }; }; // by the stem's middle; else round the lower body
GRIP_LAYS.dglass = dglassLay;
function dglassGeo(group, W, D, H) {
  const own = meshIn(group), g = DGLASS[S.style] || DGLASS.wine, R = W / 2, cz = -D / 2, V2 = THREE.Vector2, wall = 0.0018, gl = mats.glass;
  const stem = Math.min(g.stem || 0, H * 0.5), y0 = stem ? 0.006 + stem : 0, bh = H - y0, outer = g.bowl.length > 2 ? new THREE.SplineCurve(g.bowl.map(([r, y]) => new V2(Math.max(0.0008, r * R), y0 + y * bh))).getPoints(40) : g.bowl.map(([r, y]) => new V2(Math.max(0.0008, r * R), y0 + y * bh)); // a curved bowl drawn smooth through its points, not in straight facets
  const pts = [];
  if (stem) { const fr = Math.min(g.foot, R * 1.05); pts.push(new V2(0, 0), new V2(fr, 0), new V2(fr, 0.003), new V2(0.006, 0.006), new V2(0.0035, 0.012), new V2(0.0035, y0 - 0.006), new V2(0.008, y0)); } // the foot, the stem flaring into the bowl
  else pts.push(new V2(0, 0)); // a flat bottom
  for (const q of outer) if (!stem || q.y > y0 + 0.001 || q.x > 0.009) pts.push(q);
  const inner = outer.slice().reverse().map((q) => new V2(Math.max(0.0005, q.x - wall), q.y)), floor = stem ? y0 + 0.004 : (g.base || 0.006);
  for (const q of inner) if (q.y >= floor) pts.push(q);
  pts.push(new V2(Math.max(0.0005, (stem ? 0.004 : outer[0].x - wall)), floor), new V2(0, floor));
  own(new THREE.LatheGeometry(pts, 72).translate(0, 0, cz), gl).renderOrder = 3; // drawn after the drink inside it, always: left to sorting by distance, the two swap order as the glass tips and flicker
  if (stem) { const rim = outer[outer.length - 1]; own(new THREE.TorusGeometry(rim.x - wall / 2, wall * 0.7, 8, 72).rotateX(Math.PI / 2).translate(0, rim.y, cz), gl).renderOrder = 3; // a fine rounded rim
    const lv = { wine: 0.38, coupe: 0.6, martini: 0.62 }[S.style] || 0, col = { wine: 0x7a1424, coupe: 0xe8cf86, martini: 0xdfe8de }[S.style]; // a pour in it: red wine to the widest point, a coupe of champagne, a martini
    if (lv) { const ly = y0 + 0.004 + (bh - 0.004) * lv, lp = [new V2(0, y0 + 0.004)]; for (const q of inner.slice().reverse()) if (q.y > y0 + 0.004 && q.y < ly) lp.push(new V2(Math.max(0.0005, q.x - 0.0004), q.y)); const top = lp[lp.length - 1]; lp.push(new V2(top.x, ly), new V2(0, ly));
      own(new THREE.LatheGeometry(lp, 64).translate(0, 0, cz), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.08, transparent: true, opacity: S.style === 'wine' ? 0.88 : 0.55, depthWrite: false })).renderOrder = 2;
      if (S.style === 'martini') { const oy = ly - 0.012; own(new THREE.CylinderGeometry(0.0012, 0.0012, (ly + 0.03) - (y0 + 0.01), 8).rotateZ(0.35).translate(0.006, (ly + 0.03 + y0 + 0.01) / 2, cz), new THREE.MeshStandardMaterial({ color: 0xcfa36a, roughness: 0.5 })); own(new THREE.SphereGeometry(0.008, 14, 10).scale(1, 1.25, 1).translate(0.002, oy, cz), new THREE.MeshStandardMaterial({ color: 0x6f8a2c, roughness: 0.5 })); } } } // an olive on a pick
  if (S.style === 'soju' || S.style === 'beer') { const y = S.style === 'soju' ? H * 0.55 : H * 0.62, r = (y - y0) / bh; const rr = R * (r > 0.45 && S.style === 'beer' ? 0.86 + (r - 0.45) / 0.55 * 0.14 : (S.style === 'soju' ? 0.78 + 0.22 * r : 0.8 + r / 0.45 * 0.06)); own(new THREE.CylinderGeometry(rr + 0.0015, rr + 0.0015, S.style === 'soju' ? 0.012 : 0.03, 48, 1, true).translate(0, y, cz), new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.5, side: THREE.DoubleSide })); } // a printed band (a soju glass's brand ring, a beer glass's logo)
}
DETAIL.dglass = [];
/* lighters and e-cigarettes, held upright in the fist: a disposable lighter (a translucent body, the metal hood with its striker wheel and the press
   lever), a flip-top lighter (a brushed metal case, its lid hinged at the side over the chimney), a pod vape (a flat body, a mouthpiece pod), a stick vape */
const smokeLay = (W, D, H) => (S.style === 'candle' ? { hw: W, hd: 0.024, hc: 0.052 } : { hw: W, hd: D, hc: H * (S.style === 'flip' ? 0.1 : 0.3) });
GRIP_LAYS.smoke = smokeLay;
function smokeGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'lighter', cz = -D / 2, col = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.35 }), { color: mats.foam.color }), steel = new THREE.MeshStandardMaterial({ color: 0xc9cdd1, roughness: 0.3, metalness: 0.6 }), dark = new THREE.MeshStandardMaterial({ color: 0x232528, roughness: 0.5 });
  const flame = () => { const f = new THREE.Group(); const m = Object.assign(glowM(0xffa23a, 1.4), { transparent: true, opacity: 0.85 }), c = Object.assign(glowM(0x7fb4ff, 1.2), { transparent: true, opacity: 0.7 }); const tp = []; for (let k = 0; k <= 16; k++) { const t = k / 16; tp.push(new THREE.Vector2(0.0065 * Math.sin(Math.PI * Math.pow(t, 0.7)) * (1 - 0.4 * t), t * 0.03)); } f.add(new THREE.Mesh(new THREE.LatheGeometry(tp, 16), m), new THREE.Mesh(new THREE.SphereGeometry(0.0035, 10, 8).scale(1, 1.4, 1).translate(0, 0.005, 0), c)); f.visible = false; return f; }; // a small flame: the yellow tongue over a blue root
  if (st === 'candle') { // a candle lighter, as in the photos: one straight stick standing up out of the fist — a flat oval handle, a loop opening over the fist with the trigger at its lower edge under the index finger, a grey collar, a long thin steel wand up to the nozzle
    const T = W, hl = 0.165, rw = 0.024, lw = Math.min(D, 0.036), h0 = 0.056, h1 = 0.112, hw2 = 0.0065; // thickness, handle length, rear-grip width, loop width, the opening from h0 to h1
    const sh = new THREE.Shape(), rr = rw / 2; sh.moveTo(-rr, 0.012); sh.quadraticCurveTo(-rr, 0, 0, 0); sh.quadraticCurveTo(rr, 0, rr, 0.012); sh.lineTo(rr, h0 - 0.016); sh.quadraticCurveTo(lw / 2, h0 - 0.006, lw / 2, h0 + 0.01); sh.lineTo(lw / 2, h1 + 0.006); sh.quadraticCurveTo(lw / 2, hl - 0.004, 0.009, hl); sh.lineTo(-0.009, hl); sh.quadraticCurveTo(-lw / 2, hl - 0.004, -lw / 2, h1 + 0.006); sh.lineTo(-lw / 2, h0 + 0.01); sh.quadraticCurveTo(-lw / 2, h0 - 0.006, -rr, h0 - 0.016); sh.closePath();
    const hole = new THREE.Path(), hr = hw2; hole.absarc(0, h0 + hr, hr, Math.PI, 0, false); hole.lineTo(hr, h1 - hr); hole.absarc(0, h1 - hr, hr, 0, Math.PI, false); hole.closePath(); sh.holes.push(hole); // the loop opening the index finger goes into
    const hg = new THREE.ExtrudeGeometry(sh, { depth: T - 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 3, curveSegments: 16 }); hg.translate(0, 0, -(T - 0.004) / 2); hg.rotateY(Math.PI / 2); hg.translate(0, 0, cz); own(hg, col); // the handle, flat, its broad faces to the sides
    own(new RoundedBoxGeometry(T * 0.55, 0.014, 0.007, 2, 0.0025).translate(0, h0 + 0.004, cz), dark); // the trigger at the bottom of the opening, under the index finger
    for (const sx of [-1, 1]) { own(new RoundedBoxGeometry(0.0015, 0.04, 0.005, 1, 0.0007).translate(sx * (T / 2 + 0.0004), 0.035, cz), Object.assign(new THREE.MeshStandardMaterial({ color: 0xff8a2a, roughness: 0.3, transparent: true, opacity: 0.85 }))); } // the fuel window low on each face
    own(new RoundedBoxGeometry(0.003, 0.012, 0.008, 2, 0.002).translate(T / 2 + 0.0008, h0 - 0.012, cz), new THREE.MeshStandardMaterial({ color: 0x9a9da2, roughness: 0.4 })); // the child-lock slide on the face, by the thumb
    const grey = new THREE.MeshStandardMaterial({ color: 0x8e9196, roughness: 0.45 }), wy0 = hl - 0.002, wl = H - hl - 0.03;
    own(new THREE.CylinderGeometry(0.0062, 0.0085, 0.028, 20).translate(0, wy0 + 0.014, cz), grey); // the collar
    own(new THREE.CylinderGeometry(0.0045, 0.0045, wl, 20).translate(0, wy0 + 0.026 + wl / 2, cz), steel); // the steel wand
    own(new THREE.CylinderGeometry(0.0055, 0.0048, 0.012, 20).translate(0, H - 0.006, cz), steel); own(new THREE.CylinderGeometry(0.003, 0.003, 0.001, 12).translate(0, H + 0.0004, cz), dark); // the nozzle and its mouth
    const fl = flame(); fl.position.set(0, H + 0.001, cz); group.add(fl);
    group.userData.canopy = { a: 0, dur: 1.4, afterReach: true, set(e) { fl.visible = e > 0.12 && e < 0.92; const k = 0.8 + 0.2 * Math.sin(e * 40); fl.scale.set(1, k, 1); if (fl.parent) { const wq = new THREE.Quaternion(); fl.parent.getWorldQuaternion(wq); fl.quaternion.copy(wq.invert()); } } }; // Play: the trigger pulled, the flame at the nozzle, burning upward whichever way the wand points
    return; }
  if (st === 'lighter') { const bh = H * 0.8; own(new RoundedBoxGeometry(W, bh, D, 4, Math.min(W, D) * 0.45).translate(0, bh / 2, cz), Object.assign(new THREE.MeshPhysicalMaterial({ roughness: 0.25, transmission: 0.35, thickness: 0.004 }), { color: mats.foam.color })); // the fuel body
    own(new RoundedBoxGeometry(W * 0.98, H * 0.2, D * 0.98, 2, 0.002).translate(0, bh + H * 0.1 - 0.001, cz), steel); // the metal hood
    own(new THREE.CylinderGeometry(D * 0.32, D * 0.32, D * 0.7, 18).rotateX(Math.PI / 2).translate(W * 0.18, bh + H * 0.16, cz), dark); // the striker wheel
    own(new RoundedBoxGeometry(W * 0.42, H * 0.06, D * 0.8, 2, 0.002).translate(-W * 0.2, bh + 0.003, cz), dark); // the gas lever
    group.userData.ctrlPt = new V3(W * 0.18, bh + H * 0.2, cz); { const fl = flame(); fl.position.set(-W * 0.12, H + 0.001, cz); group.add(fl); group.userData.canopy = { a: 0, dur: 1.4, afterReach: true, set(e) { fl.visible = e > 0.15 && e < 0.9; } }; } return; }
  if (st === 'flip') { const bh = H * 0.66; own(new RoundedBoxGeometry(W, bh, D, 4, 0.004).translate(0, bh / 2, cz), steel); // the case
    const lid = new THREE.Group(); lid.position.set(W / 2 + 0.0012, bh, cz); group.add(lid); meshIn(lid)(new RoundedBoxGeometry(W, H - bh - 0.001, D, 4, 0.004).translate(-W / 2 - 0.0012, (H - bh) / 2 + 0.001, 0), steel); // the lid, on its side hinge
    const ch = Math.min(H - bh - 0.006, 0.016); own(new THREE.BoxGeometry(W * 0.5, ch, D * 0.62).translate(-W * 0.12, bh + ch / 2, cz), steel); for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.0011, 0.0011, 0.0006, 8).rotateX(Math.PI / 2).translate(-W * 0.12 - W * 0.18 + c * W * 0.12, bh + ch * (0.35 + r * 0.35), cz + sz * D * 0.311), dark); // the chimney with its vent holes
    own(new THREE.CylinderGeometry(0.0045, 0.0045, D * 0.4, 16).rotateX(Math.PI / 2).translate(W * 0.25, bh + 0.005, cz), dark); // the striker wheel
    const fl = flame(); fl.position.set(-W * 0.12, bh + ch, cz); group.add(fl);
    group.userData.canopy = { a: 0, dur: 1.8, afterReach: true, set(e) { const o = Math.min(1, e / 0.25) * (e > 0.85 ? Math.max(0, (1 - e) / 0.15) : 1); lid.rotation.z = -2.7 * o; fl.visible = e > 0.3 && e < 0.82; } }; // Play: the lid flipped open, the wheel struck, the flame
    own(new THREE.CylinderGeometry(0.0022, 0.0022, H * 0.14, 10).translate(W / 2 + 0.0012, bh, cz), steel); // the hinge on the side
    own(new THREE.BoxGeometry(W * 0.7, bh * 0.45, 0.0006).translate(0, bh * 0.5, 0.0003), col); return; } // an inlaid panel in the product colour
  const glass = (c, o = 0.45) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, clearcoat: 1, transparent: true, opacity: o, depthWrite: false }), liq = new THREE.MeshStandardMaterial({ color: 0xc98a3a, roughness: 0.2, transparent: true, opacity: 0.85 });
  if (st === 'pod') { // a pod vape: a flat stadium body, a metal band, a tinted pod with its juice window and coil, a duckbill mouthpiece; the light and the charge port
    const bh = H * 0.66, ph = H * 0.24, mh = H - bh - ph, sec = (w, d, h, y, m, seg = 5) => own(new RoundedBoxGeometry(w, h, d, seg, Math.min(d * 0.49, w * 0.49)).translate(0, y + h / 2, cz), m);
    sec(W, D, bh, 0, col); // the battery body
    sec(W * 1.002, D * 1.002, 0.004, bh - 0.004, steel, 3); // the metal band where the pod clicks in
    sec(W * 0.94, D * 0.88, ph, bh, glass(0x3a4048, 0.82)); // the pod
    own(new RoundedBoxGeometry(W * 0.34, ph * 0.6, 0.0006, 2, 0.0003).translate(0, bh + ph * 0.42, cz + D * 0.44 + 0.0003), glass(0xe8b46a, 0.75)); own(new THREE.BoxGeometry(W * 0.3, ph * 0.38, D * 0.4).translate(0, bh + ph * 0.3, cz), liq); // its juice window, the juice inside
    own(new THREE.CylinderGeometry(0.0022, 0.0022, ph * 0.7, 10).translate(0, bh + ph * 0.45, cz), steel); // the chimney and coil
    { const m = new THREE.Group(); m.position.set(0, bh + ph, cz); group.add(m); const mo = meshIn(m); mo(new RoundedBoxGeometry(W * 0.62, mh, D * 0.62, 4, D * 0.28).translate(0, mh / 2 - 0.001, 0), new THREE.MeshStandardMaterial({ color: 0x1f2226, roughness: 0.3 })); mo(new RoundedBoxGeometry(W * 0.3, 0.001, D * 0.12, 2, 0.0005).translate(0, mh - 0.0008, 0), dark); } // the mouthpiece, flattened, its slot
    own(new RoundedBoxGeometry(W * 0.2, 0.0035, 0.0006, 2, 0.0003).translate(0, bh * 0.72, cz + D / 2 + 0.0003), glowM(0x9fd8ff, 0.8)); // the status light
    own(new RoundedBoxGeometry(0.009, 0.0006, 0.0034, 2, 0.0003).translate(0, 0.0003, cz), dark); // the USB-C port underneath
    for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.0006, 0.006, 0.0015).translate(sx * (W / 2 + 0.0002), bh - 0.012, cz), dark); // the airflow slots either side
    return; }
  const r = W / 2, bt = H * 0.6, tk = H * 0.24, drip = H - bt - tk; // a stick (a pen vape): the battery tube, the tank, the drip tip
  own(new THREE.CylinderGeometry(r, r, bt - 0.004, 32).translate(0, 0.004 + (bt - 0.004) / 2, cz), col); own(new THREE.CylinderGeometry(r * 0.96, r * 0.9, 0.004, 32).translate(0, 0.002, cz), steel); // the battery tube, its steel foot
  for (let i = 0; i < 6; i++) own(new THREE.TorusGeometry(r * 1.002, 0.0004, 4, 28).rotateX(Math.PI / 2).translate(0, bt - 0.012 + i * 0.0018, cz), steel); // the knurled ring at its top
  own(new THREE.CylinderGeometry(r * 1.004, r * 1.004, 0.003, 32).translate(0, bt + 0.0015, cz), steel); // the 510 collar
  own(new THREE.CylinderGeometry(r * 0.96, r * 0.96, tk - 0.008, 32, 1, true).translate(0, bt + 0.003 + (tk - 0.008) / 2, cz), glass(0xbfd0d8, 0.4)); own(new THREE.CylinderGeometry(r * 0.88, r * 0.88, (tk - 0.008) * 0.7, 24).translate(0, bt + 0.003 + (tk - 0.008) * 0.35, cz), liq); own(new THREE.CylinderGeometry(r * 0.3, r * 0.3, tk - 0.006, 12).translate(0, bt + tk / 2, cz), steel); // the glass tank, the juice, the chimney
  own(new THREE.CylinderGeometry(r * 1.004, r * 1.004, 0.005, 32).translate(0, bt + tk - 0.0025, cz), steel); // the top cap
  own(new THREE.CylinderGeometry(r * 0.45, r * 0.7, drip, 24).translate(0, bt + tk + drip / 2, cz), dark); // the drip tip
  own(new THREE.CylinderGeometry(0.0032, 0.0032, 0.0012, 20).rotateX(Math.PI / 2).translate(0, bt * 0.72, cz + r + 0.0005), steel); own(new THREE.TorusGeometry(0.0036, 0.0005, 6, 20).translate(0, bt * 0.72, cz + r + 0.0003), glowM(0x9fd8ff, 0.8)); // the fire button in its light ring
  own(new RoundedBoxGeometry(0.008, 0.0035, 0.0008, 2, 0.0003).translate(0, bt * 0.2, cz + r + 0.0002), dark); // the charge port
}
DETAIL.smoke = [];
/* hand tools (공구), held upright by the handle: a screwdriver, a claw hammer, a hand saw, diagonal nippers, a sanding block, an angle grinder (held by its motor
   body). The grips in the product colour, the working ends steel */
const TOOL_LAY = { driver: { hw: 0.032, hd: 0.032, hl: 0.1 }, hammer: { hw: 0.03, hd: 0.024, hl: 0.16 }, saw: { hw: 0.03, hd: 0.024, hl: 0.12 }, nipper: { hw: 0.03, hd: 0.018, hl: 0.1 }, grinder: { hw: 0.062, hd: 0.062, hl: 0.2 } };
const toolLay = (W, D, H) => { const st = S.style || 'driver'; if (st === 'drill') return { hw: 0.042, hd: 0.05, hc: H * 0.52, hl: H * 0.45 }; if (st === 'sand') return { hw: W, hd: D, hc: H * 0.5, hl: H }; const t = TOOL_LAY[st] || TOOL_LAY.driver, hl = Math.min(t.hl, H * 0.6); return { hw: t.hw, hd: t.hd, hc: hl * 0.5, hl }; };
GRIP_LAYS.tool = toolLay;
function toolGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'driver', cz = -D / 2, L = toolLay(W, D, H), hl = L.hl, steel = new THREE.MeshStandardMaterial({ color: 0xc4c9ce, roughness: 0.32, metalness: 0.6, side: THREE.DoubleSide }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.55 });
  const grip = mats.foam, n0 = group.children.length, turn = (a) => { for (const m of group.children.slice(n0)) if (m.geometry) m.geometry.translate(0, 0, -cz).rotateY(a).translate(0, 0, cz); }; // turn what was built about the handle's own axis
  if (st === 'drill') { // a cordless drill-driver: the battery pack under the grip, the motor body across the top pointing forward (+z, where the person looks), clutch ring, keyless chuck and a twist bit
    const k = H / 0.23, by = 0.195 * k, br = 0.031 * k, zr = cz - 0.06 * k, zf = cz + 0.06 * k, rub = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.85 });
    own(new RoundedBoxGeometry(0.076 * k, 0.062 * k, 0.118 * k, 3, 0.008 * k).translate(0, 0.031 * k, cz + 0.012 * k), dark); // the battery pack
    own(new RoundedBoxGeometry(0.072 * k, 0.01 * k, 0.11 * k, 2, 0.003 * k).translate(0, 0.064 * k, cz + 0.012 * k), grip); // its latch collar in the body colour
    for (let i = 0; i < 4; i++) own(new RoundedBoxGeometry(0.006 * k, 0.003 * k, 0.0015, 1, 0.0005).translate(-0.01 * k + i * 0.0075 * k, 0.045 * k, cz + 0.072 * k), glowM(i < 3 ? 0x5fd06a : 0x333333, 0.6)); // the charge gauge on its front
    own(new RoundedBoxGeometry(0.03 * k, 0.012 * k, 0.012 * k, 2, 0.003 * k).translate(0, 0.008 * k, cz + 0.07 * k), rub); // the release button
    const gp = new THREE.Group(); gp.position.set(0, 0.068 * k, cz); gp.rotation.x = -0.12; group.add(gp); const gm = meshIn(gp);
    gm(new RoundedBoxGeometry(0.04 * k, 0.11 * k, 0.05 * k, 4, 0.016 * k).translate(0, 0.055 * k, 0), grip); // the pistol grip, raked back a little
    for (const sx of [-1, 1]) gm(new RoundedBoxGeometry(0.004 * k, 0.085 * k, 0.04 * k, 3, 0.002 * k).translate(sx * 0.0195 * k, 0.055 * k, -0.002 * k), rub); // rubber overmould on its sides
    gm(new RoundedBoxGeometry(0.014 * k, 0.03 * k, 0.016 * k, 2, 0.005 * k).translate(0, 0.088 * k, 0.03 * k), rub); // the trigger at the front of the grip
    gm(new RoundedBoxGeometry(0.05 * k, 0.008 * k, 0.01 * k, 2, 0.003 * k).translate(0, 0.108 * k, 0.012 * k), rub); // the forward / reverse button through the top of the grip
    own(new THREE.CylinderGeometry(br, br, zf - zr, 32).rotateX(Math.PI / 2).translate(0, by, (zr + zf) / 2), grip); // the motor housing
    own(new THREE.SphereGeometry(br, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 1, 0.5).translate(0, by, zr), dark); // its domed rear cap
    for (let i = 0; i < 6; i++) own(new THREE.BoxGeometry(0.003 * k, 0.018 * k, 0.012 * k).translate(br * 1.0 * (i % 2 ? 1 : -1), by + (Math.floor(i / 2) - 1) * 0.008 * k, zr + 0.02 * k), rub); // vents either side
    own(new THREE.CylinderGeometry(br * 0.98, br * 0.98, 0.012 * k, 32).rotateX(Math.PI / 2).translate(0, by, zr + 0.06 * k), rub); // the gearbox band with the speed switch on top
    own(new RoundedBoxGeometry(0.012 * k, 0.008 * k, 0.02 * k, 2, 0.003 * k).translate(0, by + br, zr + 0.06 * k), dark);
    own(new THREE.CylinderGeometry(br * 0.92, br * 0.98, 0.026 * k, 32).rotateX(Math.PI / 2).translate(0, by, zf + 0.013 * k), rub); for (let i = 0; i < 24; i++) own(new THREE.BoxGeometry(0.0018 * k, 0.003 * k, 0.022 * k).translate(0, br * 0.96, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(i / 24 * Math.PI * 2)).translate(0, by, zf + 0.013 * k), dark); // the clutch ring, ribbed
    const ch = new THREE.Group(); ch.position.set(0, by, zf + 0.026 * k); group.add(ch); const cm = meshIn(ch);
    cm(new THREE.CylinderGeometry(0.016 * k, 0.021 * k, 0.04 * k, 28).rotateX(-Math.PI / 2).translate(0, 0, 0.02 * k), dark); for (let i = 0; i < 16; i++) cm(new THREE.BoxGeometry(0.0016 * k, 0.003 * k, 0.03 * k).translate(0, 0.0185 * k, 0.018 * k).applyMatrix4(new THREE.Matrix4().makeRotationZ(i / 16 * Math.PI * 2)), rub); // the keyless chuck, ribbed sleeve
    cm(new THREE.CylinderGeometry(0.008 * k, 0.012 * k, 0.008 * k, 20).rotateX(-Math.PI / 2).translate(0, 0, 0.044 * k), steel); // its jaws' nose
    cm(new THREE.CylinderGeometry(0.0035, 0.0035, 0.06 * k, 12).rotateX(-Math.PI / 2).translate(0, 0, 0.078 * k), steel); for (let i = 0; i < 12; i++) cm(new THREE.TorusGeometry(0.0034, 0.0007, 5, 10).rotateY(0.6).translate(0, 0, 0.056 * k + i * 0.0035 * k), steel); cm(new THREE.ConeGeometry(0.0035, 0.006, 12).rotateX(Math.PI / 2).translate(0, 0, 0.111 * k), steel); // a twist bit, its flutes, the point
    own(new THREE.CylinderGeometry(0.004 * k, 0.004 * k, 0.002, 14).rotateX(Math.PI / 2).translate(0, 0.074 * k, cz + 0.042 * k), glowM(0xffffff, 0.9)); // the work light over the battery
    group.userData.canopy = { a: 0, dur: 2.2, set(e) { ch.rotation.z = -e * 60; } }; // Play: the trigger pulled, the chuck and bit spin
    turn(0); return; }
  if (st === 'driver') { const r = L.hw / 2;
    own(new THREE.CylinderGeometry(r * 0.82, r, hl, 6).translate(0, hl / 2, cz), grip); own(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.4, 1).translate(0, 0.002, cz), grip); // a hex-fluted handle, a domed end
    own(new THREE.CylinderGeometry(r * 0.55, r * 0.82, 0.014, 18).translate(0, hl + 0.007, cz), dark); // the ferrule
    own(new THREE.CylinderGeometry(0.0032, 0.0032, H - hl - 0.022, 12).translate(0, hl + 0.014 + (H - hl - 0.022) / 2, cz), steel); own(new THREE.BoxGeometry(0.006, 0.008, 0.0012).translate(0, H - 0.004, cz), steel); return; } // the shaft, the flat tip
  if (st === 'hammer') { own(new RoundedBoxGeometry(L.hd, H - 0.02, L.hw * 0.8, 3, 0.008).translate(0, (H - 0.02) / 2, cz), grip); // the handle up into the head
    const hy = H - 0.015; own(new THREE.CylinderGeometry(0.014, 0.0125, W * 0.45, 20).rotateZ(Math.PI / 2).translate(W * 0.225, hy, cz), steel); own(new THREE.CylinderGeometry(0.0145, 0.0145, 0.004, 20).rotateZ(Math.PI / 2).translate(W * 0.45, hy, cz), steel); // the neck and the striking face on +x
    own(new RoundedBoxGeometry(0.03, 0.032, 0.03, 2, 0.004).translate(0, hy, cz), steel); // the eye round the handle
    const c = new THREE.Shape(); c.moveTo(0, 0.012); c.quadraticCurveTo(-W * 0.3, 0.02, -W * 0.55, -0.025); c.lineTo(-W * 0.52, -0.03); c.quadraticCurveTo(-W * 0.3, -0.005, 0, -0.012); c.closePath();
    for (const z of [-0.006, 0.006]) own(new THREE.ExtrudeGeometry(c, { depth: 0.005, bevelEnabled: false }).translate(0, hy, cz + z - 0.0025), steel); turn(-Math.PI / 2); return; } // the split claw curving down; then the whole head turned so the striking face looks where the person looks (+z), the claw back toward them
  if (st === 'saw') { own(new RoundedBoxGeometry(L.hd, hl, L.hw * 0.8, 3, 0.008).translate(0, hl / 2, cz), grip); // the grip bar in the fist
    own(new RoundedBoxGeometry(0.09, 0.024, L.hw * 0.8, 3, 0.008).translate(0.028, hl + 0.012, cz), grip); // the bridge over the fist into the blade
    own(new THREE.SphereGeometry(0.014, 16, 10).scale(1.3, 0.8, 0.9).translate(0.006, -0.002, cz), grip); // the heel knob under the little finger
    const b = new THREE.Shape(), y0 = hl + 0.015, xa = W - 0.072, xb = 0.02, ln = Math.hypot(xa - xb, H - y0), nt = Math.max(20, Math.round(ln / 0.0045)), ux = (xb - xa) / ln, uy = (H - y0) / ln, nx = uy, ny = -ux; // the blade tapering to its tip, the back straight on −x
    b.moveTo(-0.012, y0); b.lineTo(xa, y0); for (let i = 0; i < nt; i++) { const t1 = ((i + 0.62) / nt) * ln; b.lineTo(xa + ux * t1 + nx * 0.0032, y0 + uy * t1 + ny * 0.0032); b.lineTo(xa + ux * ((i + 1) / nt) * ln, y0 + uy * ((i + 1) / nt) * ln); } b.lineTo(-0.012, H); b.closePath(); // the toothed edge on +x: a 4.5 mm pitch (about 6 TPI), raked teeth 3 mm deep
    own(new THREE.ExtrudeGeometry(b, { depth: 0.0009, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, cz - 0.00045), steel);
    { const tb = new THREE.Shape(); tb.moveTo(xa - 0.004, y0); for (let i = 0; i <= 8; i++) { const t = (i / 8) * ln; tb.lineTo(xa + ux * t - nx * 0.006, y0 + uy * t - ny * 0.006); } tb.lineTo(xb - nx * 0.0005, H - 0.0005); for (let i = 8; i >= 0; i--) { const t = (i / 8) * ln; tb.lineTo(xa + ux * t - nx * 0.0005, y0 + uy * t - ny * 0.0005); } tb.closePath();
      const hm = new THREE.MeshStandardMaterial({ color: 0x8e959c, roughness: 0.25, metalness: 0.8, side: THREE.DoubleSide }); for (const z of [-0.0005, 0.0005]) own(new THREE.ShapeGeometry(tb).translate(0, 0, cz + z), hm); } // the hardened tooth band, darker along the edge on both faces
    own(new RoundedBoxGeometry(0.02, hl - 0.02, L.hw * 0.8, 3, 0.007).translate(0.07, 0.01 + (hl - 0.02) / 2, cz), grip); own(new RoundedBoxGeometry(0.075, 0.018, L.hw * 0.8, 3, 0.007).translate(0.035, 0.009, cz), grip); // the closed handle: the front horn and the lower bar round the finger hole
    for (const [x, y] of [[0.03, hl + 0.012], [0.062, hl + 0.012]]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.0055, 0.0055, 0.002, 18).rotateX(Math.PI / 2).translate(x, y, cz + sz * (L.hw * 0.4 + 0.0008)), new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.3, metalness: 0.9 })); // the brass screws through the handle and the blade
    return; }
  if (st === 'nipper') { for (const s of [-1, 1]) { own(new RoundedBoxGeometry(0.012, hl, L.hd * 0.9, 2, 0.005).rotateZ(-s * 0.08).translate(s * 0.008, hl / 2, cz), grip); // the two dipped handles, side by side in the fist
      own(new RoundedBoxGeometry(0.008, H - hl - 0.01, 0.01, 2, 0.002).rotateZ(s * 0.06).translate(s * 0.004, hl + (H - hl) / 2 - 0.004, cz), steel); } // the jaws
    own(new THREE.CylinderGeometry(0.009, 0.009, 0.014, 18).rotateX(Math.PI / 2).translate(0, hl + 0.018, cz), steel); return; } // the joint
  if (st === 'sand') { own(new RoundedBoxGeometry(W, H * 0.85, D, 4, Math.min(W, D, H) * 0.25).translate(0, H * 0.85 / 2 + H * 0.15, cz), grip); // a foam block with its paper face down
    own(new RoundedBoxGeometry(W * 0.99, H * 0.16, D * 0.99, 2, 0.002).translate(0, H * 0.08, cz), new THREE.MeshStandardMaterial({ color: 0xb08a5a, roughness: 0.95 })); return; }
  { const r = L.hw / 2; own(new THREE.CylinderGeometry(r, r * 0.92, hl, 28).translate(0, hl / 2, cz), grip); // a grinder: the motor body in the fist
    own(new THREE.CylinderGeometry(r * 0.7, r * 0.6, 0.02, 24).translate(0, -0.01, cz), dark); // the tail
    { const cab = new THREE.CatmullRomCurve3([new V3(0, -0.02, cz), new V3(0, -0.06, cz), new V3(0.01, -0.12, cz + 0.02), new V3(0.03, -0.22, cz + 0.05)]); own(new THREE.TubeGeometry(cab, 20, 0.004, 8), dark); own(new THREE.CylinderGeometry(0.0055, 0.008, 0.045, 14).translate(0, -0.042, cz), dark); } // the cable off it, in its strain relief
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; own(new THREE.BoxGeometry(0.004, 0.026, 0.004).translate(Math.cos(a) * r * 0.97, 0.022, cz + Math.sin(a) * r * 0.97), dark); } // the air vents round the tail end
    own(new RoundedBoxGeometry(0.014, 0.05, 0.008, 2, 0.003).translate(0, hl * 0.62, cz + r * 0.95), dark); // the slide switch on top of the body
    const gy = hl + 0.03; own(new RoundedBoxGeometry(r * 2.1, 0.06, r * 2, 3, 0.012).translate(0, gy, cz), dark); // the gear head
    for (let i = 0; i < 6; i++) own(new THREE.BoxGeometry(r * 1.6, 0.0025, 0.003).translate(0, gy - 0.02 + i * 0.008, cz + r + 0.0005), new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.6 })); // its cooling slots
    own(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 16).translate(0, gy + 0.033, cz + r * 0.2), new THREE.MeshStandardMaterial({ color: 0xc9332a, roughness: 0.5 })); // the spindle lock button
    const dr = Math.min(W, H - hl) / 2, dx = 0, dy = gy + 0.03 + dr * 0.6, dz = cz - r - 0.004;
    { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#3b3d40'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) { g.fillStyle = Math.random() < 0.5 ? '#505357' : '#2a2b2e'; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } g.fillStyle = '#d8d4c8'; g.beginPath(); g.arc(128, 128, 62, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3b3d40'; g.beginPath(); g.arc(128, 128, 54, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#c9332a'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 90, -0.6, 0.6); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const dm = new THREE.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: 0.95 }); own(new THREE.CylinderGeometry(dr, dr, 0.0025, 56).rotateX(Math.PI / 2).translate(dx, dy, dz), [new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.95 }), dm, dm]); } // the abrasive disc, its grit face and label toward −z
    own(new THREE.CylinderGeometry(dr * 0.24, dr * 0.3, 0.005, 32).rotateX(Math.PI / 2).translate(dx, dy, dz - 0.003), new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.9 })); // its depressed centre
    own(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 6).rotateX(Math.PI / 2).translate(dx, dy, dz - 0.008), steel); for (const s2 of [-1, 1]) own(new THREE.CylinderGeometry(0.0018, 0.0018, 0.0015, 10).rotateX(Math.PI / 2).translate(dx + s2 * 0.006, dy, dz - 0.0112), dark); // the flange nut with its two pin holes
    own(new THREE.CylinderGeometry(0.007, 0.007, Math.abs(dz - (cz - r)) + 0.004, 14).rotateX(Math.PI / 2).translate(dx, dy, (dz + cz - r) / 2), steel); // the spindle out of the gear head
    own(new THREE.CylinderGeometry(dr + 0.006, dr + 0.006, 0.018, 48, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(dx, dy, dz + 0.004), new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.35, metalness: 0.7, side: THREE.DoubleSide })); // the guard's rim over the back half
    own(new THREE.CircleGeometry(dr + 0.006, 48, -Math.PI / 2, Math.PI).rotateZ(Math.PI).translate(dx, dy, dz + 0.0128), new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.35, metalness: 0.7, side: THREE.DoubleSide })); // and its plate behind the disc
    own(new THREE.CylinderGeometry(0.011, 0.013, 0.09, 16).rotateZ(Math.PI / 2).translate(-r - 0.05, gy, cz), dark); for (let i = 0; i < 5; i++) own(new THREE.TorusGeometry(0.0122, 0.0012, 6, 20).rotateY(Math.PI / 2).translate(-r - 0.075 + i * 0.012, gy, cz), dark); own(new THREE.CylinderGeometry(0.004, 0.004, 0.01, 10).rotateZ(Math.PI / 2).translate(-r - 0.003, gy, cz), steel); turn(Math.PI); } // the side handle, ribbed, on its threaded stud; all turned so the disc faces where the person looks, its guard toward them
}
DETAIL.tool = [MAT_ROW];
/* a hex dumbbell held upright in the fist (neutral grip): bevelled rubber hex heads, steel end caps with the weight cast in, a collar each side and the knurled handle */
GRIP_LAYS.dumbbell = (W, D, H) => ({ hw: 0.033, hd: 0.033, hc: H / 2 });
function tubeVar(curve, rf, seg = 64, rad = 16) { // a tube along curve whose radius rf(u) changes along it, both ends capped
  const pos = [], idx = [], fr = curve.computeFrenetFrames(seg, false);
  for (let i = 0; i <= seg; i++) { const u = i / seg, p = curve.getPointAt(u), r = rf(u), N = fr.normals[i], B = fr.binormals[i]; for (let k = 0; k < rad; k++) { const a = (k / rad) * Math.PI * 2; pos.push(p.x + r * (Math.cos(a) * N.x + Math.sin(a) * B.x), p.y + r * (Math.cos(a) * N.y + Math.sin(a) * B.y), p.z + r * (Math.cos(a) * N.z + Math.sin(a) * B.z)); } }
  for (let i = 0; i < seg; i++) for (let k = 0; k < rad; k++) { const a = i * rad + k, b = i * rad + ((k + 1) % rad), c = a + rad, d = b + rad; idx.push(a, b, d, a, d, c); }
  const c0 = pos.length / 3; { const p = curve.getPointAt(0); pos.push(p.x, p.y, p.z); } const c1 = pos.length / 3; { const p = curve.getPointAt(1); pos.push(p.x, p.y, p.z); }
  for (let k = 0; k < rad; k++) { idx.push(c0, (k + 1) % rad, k); idx.push(c1, seg * rad + k, seg * rad + ((k + 1) % rad)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function dumbbellGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, hh = Math.max(0.02, (H - 0.13) / 2), r = W / 2, kg = (S.pkey || '').replace(/\D/g, '') || '5';
  const rub = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.78 }), steel = new THREE.MeshStandardMaterial({ color: 0xc8cdd2, roughness: 0.25, metalness: 0.85, envMap: mats.metal && mats.metal.envMap });
  const hex = new THREE.Shape(); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6, x = Math.cos(a) * r * 0.97, y = Math.sin(a) * r * 0.97; k ? hex.lineTo(x, y) : hex.moveTo(x, y); }
  const bev = Math.min(0.006, hh * 0.15), head = new THREE.ExtrudeGeometry(hex, { depth: hh - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3 }).rotateX(-Math.PI / 2); // a hex head, its edges softened
  const capT = texOnce('dbCap' + kg, 256, 256, (x, w, h) => { x.fillStyle = '#b9bec3'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8d9297'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, h / 2, w * 0.44, 0, Math.PI * 2); x.stroke(); x.fillStyle = '#4c5156'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 92px sans-serif'; x.fillText(kg, w / 2, h / 2 - 14); x.font = '700 46px sans-serif'; x.fillText('KG', w / 2, h / 2 + 62); });
  const capM = new THREE.MeshStandardMaterial({ map: capT, bumpMap: capT, bumpScale: 1.5, roughness: 0.3, metalness: 0.75 });
  for (const [y0, dn] of [[0, -1], [H - hh, 1]]) {
    own(head.clone().translate(0, y0 + bev, cz), rub);
    own(new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.0024, 40).translate(0, dn > 0 ? H - 0.0004 : 0.0004 + 0.0008, cz), steel); // the end cap, set into the rubber
    own(new THREE.CircleGeometry(r * 0.46, 40).rotateX(dn > 0 ? -Math.PI / 2 : Math.PI / 2).translate(0, dn > 0 ? H + 0.0009 : -0.0001, cz), capM); // the weight cast on it
    const yi = dn > 0 ? H - hh : hh; own(new THREE.CylinderGeometry(dn > 0 ? 0.026 : 0.022, dn > 0 ? 0.022 : 0.026, 0.008, 32).translate(0, yi - dn * 0.004, cz), steel); // the collar where the handle meets the head: its wide end against the head, top and bottom alike
  }
  const hl = H - 2 * hh - 0.016; own(new THREE.CylinderGeometry(0.0155, 0.0155, hl, 28).translate(0, H / 2, cz), new THREE.MeshStandardMaterial({ color: 0xa4a9ae, roughness: 0.4, metalness: 0.8, envMap: mats.metal && mats.metal.envMap })); // the handle: plain solid steel
}
DETAIL.dumbbell = [];
NEWK.add('dumbbell'); NEWGEO.dumbbell = dumbbellGeo;
/* a cast kettlebell on the floor: a slightly flattened bell on a flat foot ring, the handle's horns thickening as they flow into the bell, the weight on a raised disc */
function kbellGeo(group, W, D, H) {
  const own0 = meshIn(group), KX = 0.02, own = (g, m) => own0(g.translate(KX, 0, 0), m), cz = -D / 2, R = W / 2, cy = R * 0.92, kg = (S.pkey || '').replace(/\D/g, '') || '8';
  const m = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.55, metalness: 0.2 }), V2 = THREE.Vector2;
  const prof = [new V2(0, 0.004), new V2(R * 0.5, 0.004), new V2(R * 0.54, 0)]; for (let k = 0; k <= 24; k++) { const t = -Math.PI * 0.36 + (k / 24) * Math.PI * 0.86; prof.push(new V2(R * Math.cos(t), cy + R * 0.94 * Math.sin(t))); } prof.push(new V2(0.0001, cy + R * 0.94));
  own(new THREE.LatheGeometry(prof, 64).translate(0, 0, cz), m); // the bell, a touch flattened, on its foot ring
  own(new THREE.TorusGeometry(R * 0.52, 0.0025, 8, 48).rotateX(Math.PI / 2).translate(0, 0.004, cz), new THREE.MeshStandardMaterial({ color: 0x2b2c2e, roughness: 0.8 })); // the rubber ring under the foot
  const tr = kbTube(), hw = R * 0.95, top = H - tr, base = cy + R * 0.45, c = new THREE.CatmullRomCurve3([new V3(-hw * 0.86, base - 0.012, 0), new V3(-hw, (base + top) / 2, 0), new V3(-hw * 0.9, top - 0.012, 0), new V3(-hw * 0.6, top, 0), new V3(0, top, 0), new V3(hw * 0.6, top, 0), new V3(hw * 0.9, top - 0.012, 0), new V3(hw, (base + top) / 2, 0), new V3(hw * 0.86, base - 0.012, 0)]); // a wide window: the whole hand fits in it
  own(tubeVar(c, (u) => tr * (1 + 0.55 * Math.max(0, 1 - Math.min(u, 1 - u) / 0.22) ** 2), 96, 20).translate(0, 0, cz), m); // the handle, its horns swelling into the bell
  const lt = texOnce('kbDisc' + kg, 256, 256, (x, w, h) => { x.fillStyle = '#f1f1ef'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9c9c5'; x.lineWidth = 10; x.beginPath(); x.arc(w / 2, h / 2, w * 0.45, 0, Math.PI * 2); x.stroke(); x.fillStyle = '#2a2b2d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 104px sans-serif'; x.fillText(kg, w / 2, h / 2 - 16); x.font = '700 44px sans-serif'; x.fillText('KG', w / 2, h / 2 + 62); });
  const zf = cz + R * 0.995; own(new THREE.CylinderGeometry(R * 0.24, R * 0.25, 0.003, 40).rotateX(Math.PI / 2).translate(0, cy, zf - 0.001), m); own(new THREE.CircleGeometry(R * 0.215, 40).translate(0, cy, zf + 0.0006), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.5 })); // the raised weight disc on its face
}
DETAIL.kbell = [MAT_ROW];
NEWK.add('kbell'); NEWGEO.kbell = kbellGeo;
/* alarm clocks on the desk: a twin-bell clock (a round case with a domed crystal, lathe-turned bells and the hammer between them, wind keys behind, splayed feet) and a
   digital clock: a soft block with a smoked front, seven-segment digits with the unlit segments faintly showing, a snooze bar on top */
function sevenSeg(x, str, x0, y0, dh, col, ghost) { // draws str (digits and ':') as seven-segment figures dh tall, slanted a little
  const dw = dh * 0.52, th = dh * 0.12, sl = dh * 0.08, segs = { a: [0, 0, 1, 0], b: [1, 0, 1, 0.5], c: [1, 0.5, 1, 1], d: [0, 1, 1, 1], e: [0, 0.5, 0, 1], f: [0, 0, 0, 0.5], g: [0, 0.5, 1, 0.5] }, on = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  let cx = x0; x.lineCap = 'round'; x.lineWidth = th;
  for (const ch of str) {
    if (ch === ':') { x.fillStyle = col; for (const fy of [0.32, 0.68]) { x.beginPath(); x.arc(cx + th * 0.6 - sl * (fy - 0.5) * 2, y0 + fy * dh, th * 0.55, 0, Math.PI * 2); x.fill(); } cx += th * 2.4; continue; }
    for (const [k, [ax, ay, bx, by]] of Object.entries(segs)) { const lit = on[ch] && on[ch].includes(k); x.strokeStyle = lit ? col : ghost; const g = th * 0.42, P = (u, v) => [cx + u * dw - sl * (v - 0.5) * 2, y0 + v * dh];
      const [x1, y1] = P(ax, ay), [x2, y2] = P(bx, by), L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; x.beginPath(); x.moveTo(x1 + ux * g, y1 + uy * g); x.lineTo(x2 - ux * g, y2 - uy * g); x.stroke(); }
    cx += dw + th * 2.2;
  }
}
function aclockGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, body = mats.foam, V2 = THREE.Vector2, steel = new THREE.MeshStandardMaterial({ color: 0xd2d6da, roughness: 0.18, metalness: 0.9, envMap: mats.metal && mats.metal.envMap }), blk = new THREE.MeshStandardMaterial({ color: 0x1f2022, roughness: 0.5 });
  if ((S.style || 'bell') === 'digital') {
    own(new RoundedBoxGeometry(W, H, D, 6, Math.min(W, H, D) * 0.28).translate(0, H / 2, cz), body); // the body
    const fw = W * 0.86, fh = H * 0.7, ft = texOnce('aclockSeg', 512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16181b'); g.addColorStop(1, '#0b0c0e'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      sevenSeg(x, '07:30', w * 0.07, h * 0.27, h * 0.46, '#f4f1ea', 'rgba(255,255,255,0.06)'); x.fillStyle = '#f4f1ea'; x.font = '600 22px sans-serif'; x.textAlign = 'left'; x.fillText('AM', w * 0.875, h * 0.34); x.beginPath(); x.arc(w * 0.9, h * 0.62, 6, 0, Math.PI * 2); x.fill(); x.font = '500 18px sans-serif'; x.fillStyle = 'rgba(244,241,234,0.7)'; x.fillText('ALM', w * 0.875, h * 0.8); });
    own(new RoundedBoxGeometry(fw, fh, 0.004, 4, 0.006).translate(0, H * 0.5, -0.0015), blk); // the bezel the face sits in
    own(new THREE.PlaneGeometry(fw - 0.006, fh - 0.006).translate(0, H * 0.5, 0.0007), new THREE.MeshPhysicalMaterial({ map: ft, emissive: 0xffffff, emissiveMap: ft, emissiveIntensity: 0.55, roughness: 0.08, clearcoat: 1 })); // the smoked face, its digits lit
    own(new RoundedBoxGeometry(W * 0.62, 0.007, D * 0.42, 3, 0.003).translate(0, H + 0.0025, cz + D * 0.12), new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.6 })); // the snooze bar
    for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.004, 0.004, 0.003, 16).translate(sx * W * 0.38, H + 0.001, cz - D * 0.22), blk); // set buttons
    for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.006, 0.006, 0.003, 16).translate(sx * W * 0.34, 0.0015, cz), blk); // rubber feet
    return; }
  const R = Math.min(W * 0.4, (H - 0.02) * 0.36), cy = 0.014 + R + 0.004, dep = D * 0.62, zf = cz + dep / 2;
  const pc = [new V2(0.0001, -dep / 2), new V2(R - 0.004, -dep / 2), new V2(R, -dep / 2 + 0.004), new V2(R, dep / 2 - 0.004), new V2(R - 0.003, dep / 2), new V2(R * 0.9, dep / 2)];
  own(new THREE.LatheGeometry(pc, 64).rotateX(Math.PI / 2).translate(0, cy, cz), body); // the case, its edges rounded
  own(new THREE.CircleGeometry(R * 0.9, 48).translate(0, cy, cz - dep / 2 - 0.0002).rotateY(0), body);
  const dial = texOnce('clockDial2', 512, 512, (x, w) => { x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, w); x.fillStyle = '#26272a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '500 54px serif'; for (let k = 1; k <= 12; k++) { const a = (k / 12) * Math.PI * 2; x.fillText(String(k), w / 2 + Math.sin(a) * w * 0.36, w / 2 - Math.cos(a) * w * 0.36); }
    for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2, r0 = k % 5 ? 0.462 : 0.44; x.strokeStyle = '#26272a'; x.lineWidth = k % 5 ? 2 : 6; x.beginPath(); x.moveTo(w / 2 + Math.sin(a) * w * r0, w / 2 - Math.cos(a) * w * r0); x.lineTo(w / 2 + Math.sin(a) * w * 0.485, w / 2 - Math.cos(a) * w * 0.485); x.stroke(); }
    x.font = '600 20px sans-serif'; x.fillStyle = '#9a9a96'; x.fillText('QUARTZ', w / 2, w * 0.66); });
  own(new THREE.CircleGeometry(R * 0.88, 48).translate(0, cy, zf - 0.002), new THREE.MeshStandardMaterial({ map: dial, roughness: 0.6 }));
  own(new THREE.TorusGeometry(R * 0.9, 0.0045, 12, 64).translate(0, cy, zf), steel); // the chrome bezel
  own(new THREE.SphereGeometry(R * 2.2, 48, 12, 0, Math.PI * 2, 0, Math.asin(0.9 / 2.2)).rotateX(Math.PI / 2).translate(0, cy, zf - R * 2.2 * Math.cos(Math.asin(0.9 / 2.2)) + 0.0005), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transmission: 0.95, transparent: true, opacity: 0.25, clearcoat: 1 })); // the domed crystal
  const hz = zf - 0.0014; for (const [l, a, w0, c] of [[0.52, deg(300), 0.0045, blk], [0.74, deg(60), 0.0032, blk], [0.8, deg(160), 0.0012, new THREE.MeshStandardMaterial({ color: 0xd2382b })], [0.42, deg(205), 0.0026, new THREE.MeshStandardMaterial({ color: 0xc8a24a, metalness: 0.6, roughness: 0.3 })]]) own(new THREE.BoxGeometry(w0, R * l, 0.0008).translate(0, R * l / 2 - R * 0.06, 0).rotateZ(-a).translate(0, cy, hz), c); // hour, minute, seconds and the alarm hand
  own(new THREE.CylinderGeometry(0.003, 0.003, 0.002, 16).rotateX(Math.PI / 2).translate(0, cy, hz + 0.0008), steel); // the hub
  const bellM = steel.clone(); bellM.side = THREE.DoubleSide;
  const bellP = [new V2(0.0001, R * 0.42), new V2(R * 0.06, R * 0.42), new V2(R * 0.22, R * 0.36), new V2(R * 0.34, R * 0.22), new V2(R * 0.41, R * 0.06), new V2(R * 0.43, 0), new V2(R * 0.41, 0)];
  for (const s of [-1, 1]) { const a = s * deg(36), ux = Math.sin(a), uy = Math.cos(a), bx = ux * (R + 0.014), by = cy + uy * (R + 0.014);
    own(new THREE.LatheGeometry(bellP, 40).rotateZ(-a).translate(bx, by, cz), bellM); // the bells
    own(new THREE.CylinderGeometry(0.0028, 0.0028, 0.018, 10).rotateZ(-a).translate(ux * (R + 0.007), cy + uy * (R + 0.007), cz), steel); // their posts
    own(new THREE.CylinderGeometry(0.0035, 0.005, 0.022, 12).rotateZ(s * 0.55).translate(s * (R * 0.6), 0.0125, cz), steel); own(new THREE.SphereGeometry(0.0055, 14, 10).translate(s * (R * 0.6 + 0.006), 0.005, cz), steel); // splayed feet on balls
    own(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 16).rotateX(Math.PI / 2).translate(s * R * 0.4, cy - R * 0.25, cz - dep / 2 - 0.002), steel); own(new THREE.BoxGeometry(0.014, 0.005, 0.0025).translate(s * R * 0.4, cy - R * 0.25, cz - dep / 2 - 0.005), steel); } // the wind keys behind
  own(new THREE.CylinderGeometry(0.0022, 0.0022, R * 0.5, 8).translate(0, cy + R + R * 0.25, cz), steel); own(new THREE.SphereGeometry(0.0055, 14, 10).translate(0, cy + R + R * 0.5, cz), steel); // the hammer between the bells
  own(new THREE.TorusGeometry(R * 0.55, 0.003, 10, 32, Math.PI).translate(0, cy + R + 0.004, cz - dep * 0.32), steel); // the carrying loop
}
DETAIL.aclock = [MAT_ROW];
/* makeup brushes held by the handle (a powder brush, a flat-top kabuki, a thin eyeshadow brush) and a silicone facial cleansing brush (an oval pad with
   soft nubs, held round its body) */
const mbrushLay = (W, D, H) => S.style === 'cleanse' ? { hw: 0.03, hd: D * 0.75, hc: H * 0.22 } : S.style === 'kabuki' ? { hw: 0.03, hd: 0.03, hc: H * 0.25 } : { hw: 0.014, hd: 0.014, hc: H * 0.3 };
GRIP_LAYS.mbrush = mbrushLay;
GRIP_LAYS.gluco = (W, D, H) => ({ hw: W * 0.95, hd: D * 0.95, hc: H * 0.1 }); // the glucose meter (p3s), held round its lower body
let BRISTLE_TEX = null; // fine streaks running along the hairs, darker at the root
function bristleTex() {
  if (BRISTLE_TEX) return BRISTLE_TEX;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, '#2c221d'); gr.addColorStop(0.55, '#4a3a31'); gr.addColorStop(1, '#a88a72'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); // dark at the ferrule, pale tips
  for (let i = 0; i < 900; i++) { const x = Math.random() * 256, l = 40 + Math.random() * 88; g.strokeStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,240,225'},${0.08 + Math.random() * 0.12})`; g.lineWidth = 0.6 + Math.random(); g.beginPath(); g.moveTo(x, 128); g.lineTo(x + (Math.random() - 0.5) * 3, 128 - l); g.stroke(); }
  BRISTLE_TEX = new THREE.CanvasTexture(c); BRISTLE_TEX.colorSpace = THREE.SRGBColorSpace; BRISTLE_TEX.wrapS = THREE.RepeatWrapping; BRISTLE_TEX.repeat.set(3, 1); return BRISTLE_TEX;
}
function mbrushGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'powder', cz = -D / 2, V2 = THREE.Vector2, tex = bristleTex(), hair = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.6, roughness: 0.85 }), ferr = new THREE.MeshStandardMaterial({ color: 0xd4cfc6, roughness: 0.25, metalness: 0.8 });
  if (st === 'cleanse') { // a silicone cleansing brush: an oval pad head with soft nubs on its face, a neck into a short rounded handle held in the fist
    const sil = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.55 }), hh = H * 0.56, hy = H - hh / 2, dz = D / 2;
    own(new THREE.SphereGeometry(1, 48, 28).scale(W / 2, hh / 2, dz).translate(0, hy, cz), sil); // the head
    const prof = [[0, 0], [0.012, 0], [0.0155, 0.004], [0.0165, H * 0.14], [0.0145, H * 0.3], [0.0125, H * 0.42], [0.016, H * 0.5], [0.0001, H * 0.5]].map(([x, y]) => new V2(x, y));
    own(new THREE.LatheGeometry(prof, 40).scale(1, 1, 0.72).translate(0, 0, cz), sil); // the handle and its neck
    own(new THREE.TorusGeometry(0.0158, 0.0012, 8, 40).rotateX(Math.PI / 2).scale(1, 1, 0.72).translate(0, H * 0.14, cz), new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.3, metalness: 0.5 })); // a bright ring band
    const nub = new THREE.CylinderGeometry(0.0008, 0.0012, 0.0032, 8); for (let k = 0; k < 110; k++) { const a = k * 2.399, r = Math.sqrt(k / 110) * 0.84, x = Math.cos(a) * r * W / 2, y = hy + Math.sin(a) * r * hh / 2; const zz = dz * Math.sqrt(Math.max(0, 1 - (x / (W / 2)) ** 2 - ((y - hy) / (hh / 2)) ** 2)); own(nub.clone().rotateX(Math.PI / 2).translate(x, y, cz - zz + 0.0006), sil); } // nubs on the face, out from the palm
    own(new THREE.CylinderGeometry(0.0045, 0.0045, 0.0012, 20).rotateX(Math.PI / 2).translate(0, H * 0.3, cz + 0.0145 * 0.72 + 0.0003), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })); // the button, under the thumb
    return; }
  if (st === 'eye') { // a flat shader: a long slim handle, a ferrule pinched flat, a short paddle of hair with a rounded tip
    const bl = 0.014, fl = 0.024, hl = H - bl - fl, hr = 0.0042;
    own(new THREE.CylinderGeometry(hr, hr * 0.6, hl, 20).translate(0, hl / 2, cz), mats.foam);
    const fg = new THREE.CylinderGeometry(1, 1, fl, 24), fp = fg.attributes.position; for (let k = 0; k < fp.count; k++) { const t = fp.getY(k) / fl + 0.5, rx = hr + (W / 2 - hr) * t, rz = hr + (W * 0.17 - hr) * t; fp.setX(k, fp.getX(k) * rx); fp.setZ(k, fp.getZ(k) * rz); } fg.computeVertexNormals(); own(fg.translate(0, hl + fl / 2, cz), ferr); // round at the handle, flat at the hair
    const sh = new THREE.Shape(), w = W / 2 - 0.0003; sh.moveTo(-w, 0); sh.lineTo(-w * 0.98, bl * 0.45); sh.quadraticCurveTo(-w * 0.95, bl, 0, bl); sh.quadraticCurveTo(w * 0.95, bl, w * 0.98, bl * 0.45); sh.lineTo(w, 0); sh.lineTo(-w, 0);
    const th = W * 0.32, bg = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0008, bevelSegments: 3, curveSegments: 16, steps: 1 }).translate(0, 0, -th / 2), bp = bg.attributes.position;
    for (let k = 0; k < bp.count; k++) { const t = Math.max(0, bp.getY(k)) / bl; bp.setZ(k, bp.getZ(k) * (1 - 0.7 * t * t)); } bg.computeVertexNormals(); // thinning to a fine edge at the tip
    own(bg.translate(0, hl + fl - 0.001, cz), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); return; }
  const hl = st === 'kabuki' ? H * 0.5 : H * 0.6, hr = st === 'kabuki' ? 0.014 : 0.006;
  own(new THREE.CylinderGeometry(hr, hr * 0.7, hl, 20).translate(0, hl / 2, cz), mats.foam); // the handle
  const fl = st === 'kabuki' ? H * 0.16 : H * 0.11; own(new THREE.CylinderGeometry(hr * 1.05, hr, fl, 20).translate(0, hl + fl / 2, cz), ferr); // the ferrule
  const y0 = hl + fl, bh = H - y0, br = W / 2;
  if (st === 'kabuki') { const pts = [new V2(hr * 1.02, 0), new V2(br * 0.92, bh * 0.55), new V2(br, bh * 0.85)]; for (let k = 1; k <= 6; k++) { const t = (k / 6) * Math.PI / 2; pts.push(new V2(br * Math.cos(t) * (k === 6 ? 0 : 1) + (k === 6 ? 0 : 0), bh * 0.85 + bh * 0.15 * Math.sin(t))); } own(new THREE.LatheGeometry(pts, 40).translate(0, y0, cz), hair); } // a dense flat top, its edge rounded
  else { const pts = [new V2(hr * 1.02, 0), new V2(br * 0.55, bh * 0.12), new V2(br * 0.86, bh * 0.3), new V2(br, bh * 0.5)]; for (let k = 1; k <= 12; k++) { const t = (k / 12) * Math.PI / 2; pts.push(new V2(br * Math.cos(t), bh * 0.5 + bh * 0.5 * Math.sin(t) ** 0.9)); } own(new THREE.LatheGeometry(pts, 48).translate(0, y0, cz), hair); } // a full round head, swelling out of the ferrule to a soft dome
}
DETAIL.mbrush = [MAT_ROW];
/* a big handled travel tumbler (a generic quencher type): a tapered steel body narrowing to fit a cup holder, a side D-handle held in the fist, a press-on lid
   with a straw. The product's origin is the handle's grip bar, the cup to one side of it */
const QSIDE = 1; // the cup on the torso side of the fist, the handle out
const qtumbArms = (H) => { const ch = H * 0.86; return [ch * 0.38 - 0.008, ch - 0.02]; }; // the handle's lower and upper arms
GRIP_LAYS.qtumb = (W, D, H) => { const [b, t] = qtumbArms(H); return { hw: 0.026, hd: 0.022, hc: (b + t) / 2 }; };
function qtumbGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, R = D / 2, ch = H * 0.86, cx = QSIDE * (W - R - 0.012), V2 = THREE.Vector2, steel = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.45, metalness: 0.25 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2c2f, roughness: 0.4 });
  const rb = R * 0.74, yk = ch * 0.38; // the narrow foot up to the knee where it widens
  const steelM = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.28, metalness: 0.9 }); steel.roughness = 0.62; steel.metalness = 0.1; // a powder-coated body, a bare steel rim
  own(new THREE.LatheGeometry([[0, 0.006], [rb - 0.004, 0.006], [rb, 0.01], [rb, yk - 0.01], [R * 0.97, yk + 0.02], [R, ch - 0.03], [R, ch - 0.016]].map(([x, y]) => new V2(x, y)), 64).translate(cx, 0, cz), steel);
  own(new THREE.LatheGeometry([[0, 0], [rb - 0.006, 0], [rb - 0.002, 0.002], [rb - 0.0015, 0.0075], [0, 0.0075]].map(([x, y]) => new V2(x, y)), 56).translate(cx, 0, cz), dark); // the rubber foot
  own(new THREE.LatheGeometry([[R - 0.0005, ch - 0.017], [R + 0.0005, ch - 0.016], [R + 0.0005, ch - 0.002], [R - 0.0015, ch]].map(([x, y]) => new V2(x, y)), 64).translate(cx, 0, cz), steelM); // the steel lip at the top
  own(new THREE.LatheGeometry([[0, ch + 0.024], [R * 0.9, ch + 0.024], [R * 0.98, ch + 0.02], [R * 1.005, ch + 0.012], [R * 1.005, ch + 0.002], [R * 0.96, ch - 0.004]].map(([x, y]) => new V2(x, y)).reverse(), 64).translate(cx, 0, cz), dark); // the press-on lid
  own(new THREE.CylinderGeometry(R * 0.62, R * 0.64, 0.004, 48).translate(cx - QSIDE * R * 0.08, ch + 0.026, cz), new THREE.MeshPhysicalMaterial({ color: 0x8a9096, roughness: 0.2, transmission: 0.4, transparent: true, opacity: 0.85 })); // the turning cover over the straw and drink openings
  own(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 20).translate(cx + QSIDE * R * 0.2, ch + 0.029, cz), dark); // the straw's grommet
  own(new THREE.CylinderGeometry(0.0042, 0.0042, H - ch, 14).translate(cx + QSIDE * R * 0.2, ch + (H - ch) / 2, cz), new THREE.MeshPhysicalMaterial({ color: 0xd8dde2, roughness: 0.15, transmission: 0.6, transparent: true, opacity: 0.7 })); // the clear straw
  const gx = 0, top = qtumbArms(H)[1], bot = qtumbArms(H)[0], arm = Math.abs(cx) - R * 0.98, s = Math.sign(cx); // the handle: a grip bar on the origin, arms back to the body
  own(new RoundedBoxGeometry(0.024, top - bot, 0.026, 4, 0.0105).translate(gx, (top + bot) / 2, cz), mats.foam); // a thick rounded grip that fills the fist
  for (const y of [top, bot]) own(new RoundedBoxGeometry(arm + 0.012, 0.022, 0.024, 3, 0.008).translate(gx + s * (arm / 2), y, cz), mats.foam);
}
DETAIL.qtumb = [MAT_ROW];
/* a clothes iron carried by its handle as you carry one to the board: the soleplate down, its nose pointing ahead, the way the person looks. W: heel to nose, D: across, H: soleplate to the top of the handle */
function ironGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, plateM = new THREE.MeshStandardMaterial({ color: 0xd4d8dc, roughness: 0.22, metalness: 0.8, envMap: mats.metal.envMap }), dark = new THREE.MeshStandardMaterial({ color: 0x26272a, roughness: 0.6 }), N = -1; /* the nose toward -x: ahead when carried at the side */
  const prof = (l, w) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.bezierCurveTo(w / 2, l * 0.55, w * 0.18, l * 0.9, 0, l); sh.bezierCurveTo(-w * 0.18, l * 0.9, -w / 2, l * 0.55, -w / 2, 0); return sh; }; // the soleplate outline: a square heel, a pointed nose
  const flat = (g, y) => { g.rotateX(-Math.PI / 2); g.rotateY(-N * Math.PI / 2); g.translate(-N * W / 2, y, cz); return g; }; // the outline drawn heel at 0, nose up its y, laid flat with the nose to N
  own(flat(new THREE.ExtrudeGeometry(prof(W, D), { depth: 0.009, bevelEnabled: false, curveSegments: 20 }), 0), plateM); // the soleplate
  const sh = Math.min(0.055, H * 0.4), bt = 0.012; // the shell on it, rounded over
  own(flat(new THREE.ExtrudeGeometry(prof(W * 0.9, D * 0.86), { depth: Math.max(0.005, sh - 2 * bt), bevelEnabled: true, bevelThickness: bt, bevelSize: 0.008, bevelSegments: 5, curveSegments: 20 }), 0.009 + bt).translate(N * W * 0.03, 0, 0), mats.foam);
  const top = sh + 0.009, hy = H - 0.013, hx0 = -N * W * 0.4, hx1 = N * W * 0.24; // the handle: a bar along the top from over the heel to forward of the middle
  own(new RoundedBoxGeometry(Math.abs(hx1 - hx0) + 0.02, 0.026, 0.026, 3, 0.011).translate((hx0 + hx1) / 2, hy, cz), mats.foam);
  own(new RoundedBoxGeometry(0.026, hy - top + 0.01, 0.03, 3, 0.01).translate(hx0, (hy + top) / 2, cz), mats.foam); // its rear post
  { const a = new V3(hx1, hy, cz), b = new V3(N * W * 0.38, top - 0.004, cz), m = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b); const g = new RoundedBoxGeometry(0.028, L + 0.02, 0.03, 3, 0.011); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), b.clone().sub(a).normalize())); g.translate(m.x, m.y, m.z); own(g, mats.foam); } // the front post sloping down to the nose
  own(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 24).translate(-N * W * 0.05, top + 0.002, cz), dark); // the heat dial
  own(new THREE.CylinderGeometry(0.0065, 0.0065, 0.008, 16).translate(hx1 - N * 0.012, hy + 0.014, cz), dark); // the button under the thumb
  own(new THREE.CylinderGeometry(0.008, 0.011, 0.05, 12).rotateZ(Math.PI / 2).translate(hx0 - N * 0.035, top * 0.6, cz), dark); // the cord boot off the heel
}
/* a handheld garment steamer: the upright handle in the fist, a head across its top with the steam plate facing ahead, a water tank under the head, the cord out of the foot */
GRIP_LAYS.gsteam = (W, D, H) => ({ hw: 0.036, hd: 0.034, hc: (H - 0.09) * 0.5 });
function gsteamGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, M = gMats(), dark = new THREE.MeshStandardMaterial({ color: 0x8c9096, roughness: 0.5 }), plateM = new THREE.MeshStandardMaterial({ color: 0xd8dbe0, roughness: 0.25, metalness: 0.75, envMap: mats.metal.envMap });
  const r = Math.min(W * 0.5, 0.045), ht = H - r * 2, hz0 = cz + 0.025, hz1 = -D; // the head, an oval drum along z, from just behind the handle to the front
  own(new RoundedBoxGeometry(0.036, ht - 0.004, 0.034, 4, 0.014).translate(0, ht / 2, cz), mats.foam); // the handle
  own(new THREE.CylinderGeometry(0.008, 0.01, 0.03, 12).translate(0, -0.012, cz), M.white); // the cord boot
  { const g = new THREE.CylinderGeometry(r, r, hz0 - hz1, 40, 1); g.rotateX(Math.PI / 2); g.scale(1.15, 1, 1); g.translate(0, ht + r, (hz0 + hz1) / 2); own(g, mats.foam); }
  { const g = new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(Math.PI / 2); g.scale(1.15, 1, 0.25); g.translate(0, ht + r, hz0); own(g, mats.foam); } // its rounded back
  { const g = new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.004, 40); g.rotateX(Math.PI / 2); g.scale(1.15, 1, 1); g.translate(0, ht + r, hz1 - 0.002); own(g, plateM); } // the steam plate on the front
  for (const [x, y, rr] of [[0, 0, 0.004], [-0.014, 0, 0.0024], [0.014, 0, 0.0024], [-0.026, 0, 0.0018], [0.026, 0, 0.0018]]) own(new THREE.CircleGeometry(rr, 14).rotateY(Math.PI).translate(x, ht + r + y, hz1 - 0.0045), new THREE.MeshBasicMaterial({ color: 0x2a2b2e })); // the steam holes
  own(new RoundedBoxGeometry(0.013, 0.026, 0.006, 2, 0.003).translate(0, ht * 0.72, cz - 0.017), dark); // the steam button under the forefinger
  own(new RoundedBoxGeometry(0.03, 0.05, 0.004, 2, 0.002).translate(0, ht + r * 0.5, cz + 0.016), new THREE.MeshPhysicalMaterial({ color: 0xbfe4f2, roughness: 0.1, transparent: true, opacity: 0.6 })); // the water window on its back
  { const g = new THREE.TorusGeometry(r * 0.93, 0.0025, 8, 48); g.scale(1.15, 1, 1); g.translate(0, ht + r, hz1 + 0.002); own(g, M.white); } // the bezel round the steam plate
  { const g = new THREE.TorusGeometry(r * 1.005, 0.0012, 6, 48); g.scale(1.15, 1, 1); g.translate(0, ht + r, (hz0 + hz1) / 2 + 0.01); own(g, dark); } // the seam where the tank meets the head
  own(new RoundedBoxGeometry(0.016, 0.006, 0.026, 2, 0.0025).translate(0, ht + r * 2 + 0.002, cz - 0.004), dark); own(new THREE.SphereGeometry(0.0022, 10, 8).translate(0, ht + r * 2 + 0.003, cz - 0.022), new THREE.MeshBasicMaterial({ color: 0x46d27a })); // the power switch on top, its ready light
  own(new THREE.TorusGeometry(0.009, 0.003, 8, 16, Math.PI).rotateY(Math.PI / 2).translate(0, ht * 0.9, cz - 0.02), mats.foam); // the trigger guard round the steam button
  for (let k = 0; k < 5; k++) own(new THREE.BoxGeometry(0.038, 0.0018, 0.0015).translate(0, ht * 0.15 + k * 0.012, cz + 0.0172), dark); // grip ribs on the back of the handle
  if (dv('brush') === 'on') { const bm = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.9 }); { const g = new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.012, 40); g.rotateX(Math.PI / 2); g.scale(1.15, 1, 1); g.translate(0, ht + r, hz1 - 0.008); own(g, M.white); } for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { if (i * i / 12 + j * j / 5 > 1) continue; own(new THREE.CylinderGeometry(0.0016, 0.0016, 0.012, 5).rotateX(Math.PI / 2).translate(i * 0.011, ht + r + j * 0.011, hz1 - 0.02), bm); } } // the fabric-brush cap, bristles out
  const flip = new THREE.Matrix4().makeTranslation(0, 0, cz).multiply(new THREE.Matrix4().makeRotationY(Math.PI)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -cz)); group.traverse((o) => { if (o.isMesh && !o.userData.gsFlip) { o.geometry.applyMatrix4(flip); o.userData.gsFlip = 1; } }); // the steam plate faces away from the person, out at the clothes: never at the one holding it
}
DETAIL.gsteam = [{ k: 'brush', ko: '브러시 캡', en: 'Brush cap', opts: [['off', '없음', 'Off'], ['on', '있음', 'On']], def: 'off' }, MAT_ROW];
/* a standing garment steamer: the water tank on the floor, a telescopic pole up from it with a hanger on top, the hose from the tank looping up to the steam head on its hook */
function gsteamSGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, M = gMats(), steel = steelM(), hoseM = new THREE.MeshStandardMaterial({ color: 0xe8e9ea, roughness: 0.6 });
  const bw = Math.min(W, 0.3), bd = Math.min(D, 0.26), bh = 0.3;
  own(new RoundedBoxGeometry(bw, bh, bd, 5, 0.05).translate(0, bh / 2, cz), mats.foam); // the tank
  own(new RoundedBoxGeometry(bw * 0.5, 0.012, bd * 0.4, 2, 0.005).translate(0, bh * 0.75, cz - bd / 2 - 0.004).rotateX(0), M.white); // the front panel
  const px = 0, pz = cz + bd * 0.15, ptop = H - 0.12; // the pole: two telescopic tubes
  own(new THREE.CylinderGeometry(0.012, 0.012, ptop * 0.55, 16).translate(px, bh + ptop * 0.275 - bh * 0.5, pz), steel);
  own(new THREE.CylinderGeometry(0.009, 0.009, ptop * 0.5, 16).translate(px, ptop * 0.75, pz), steel);
  own(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 16).translate(px, bh + ptop * 0.55 - bh * 0.5, pz), M.white); // the lock collar
  { const hw = Math.min(W * 0.5, 0.2), yb = H - 0.09, ya = H - 0.035; const c = new THREE.CatmullRomCurve3([new V3(-hw, yb, pz), new V3(-hw * 0.5, yb + (ya - yb) * 0.62, pz), new V3(0, ya, pz), new V3(hw * 0.5, yb + (ya - yb) * 0.62, pz), new V3(hw, yb, pz)], false, 'catmullrom', 0.2); own(new THREE.TubeGeometry(c, 40, 0.008, 10), M.white); own(new THREE.CylinderGeometry(0.006, 0.006, hw * 2, 10).rotateZ(Math.PI / 2).translate(0, yb, pz), M.white); [-hw, hw].forEach(x => own(new THREE.SphereGeometry(0.009, 12, 8).translate(x, yb, pz), M.white)); own(new THREE.CylinderGeometry(0.009, 0.012, ya - ptop + 0.02, 14).translate(px, (ya + ptop) / 2 - 0.01, pz), M.white); } // the hanger
  const hy = H * 0.68, hz = pz - 0.05; // the steam head on its hook, its handle at about elbow height
  own(new RoundedBoxGeometry(0.03, 0.03, 0.034, 2, 0.008).translate(px, hy + 0.05, pz - 0.008), M.white); own(new RoundedBoxGeometry(0.12, 0.016, 0.01, 2, 0.004).translate(px, hy + 0.05, pz - 0.024), M.white); for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.009, 0.016, 0.026, 2, 0.003).translate(px + s * 0.0555, hy + 0.05, pz - 0.036), M.white); // the cradle: a bar on the pole, two prongs into the head's back either side of its plate
  own(new RoundedBoxGeometry(0.12, 0.16, 0.05, 4, 0.02).translate(px, hy + 0.02, hz - 0.02), mats.foam);
  own(new RoundedBoxGeometry(0.1, 0.12, 0.004, 3, 0.002).translate(px, hy + 0.03, hz + 0.0065), new THREE.MeshStandardMaterial({ color: 0xd8dbe0, roughness: 0.25, metalness: 0.7 })); // its plate, parked toward the pole: never at the one taking it
  own(new THREE.CylinderGeometry(0.014, 0.014, 0.08, 14).translate(px, hy - 0.09, hz - 0.02), mats.foam); // its handle
  { const c = new THREE.CatmullRomCurve3([new V3(bw * 0.3, bh - 0.02, cz - bd * 0.3), new V3(bw * 0.55, bh + 0.15, cz - bd * 0.4), new V3(bw * 0.45, hy * 0.72, hz - 0.03), new V3(bw * 0.15, hy - 0.2, hz - 0.03), new V3(px, hy - 0.135, hz - 0.02)]); own(new THREE.TubeGeometry(c, 60, 0.011, 10), hoseM); } // the hose
  { const flip = new THREE.Matrix4().makeTranslation(0, 0, 2 * cz).multiply(new THREE.Matrix4().makeRotationY(Math.PI)); for (const m of group.children) if (m.isMesh) m.geometry.applyMatrix4(flip); } // its front, the panel and the head on its hook, toward the person
  group.userData.ctrlPt = new V3(0, bh * 0.75, cz + bd / 2 + 0.01); group.userData.handle = new V3(px, hy - 0.09, 2 * cz - hz + 0.02); group.userData.handleAxis = 'y'; group.userData.handleR = 0.014; // the steam head taken off its hook by its handle
}
DETAIL.gsteamS = [MAT_ROW];
NEWK.add('gsteam'); NEWK.add('gsteamS'); Object.assign(NEWGEO, { gsteam: gsteamGeo, gsteamS: gsteamSGeo });
DETAIL.iron = [MAT_ROW];
/* a slide phone, slid open: the screen half pushed up off the keypad half, a d-pad and number keys showing, held round the keypad half */
/* a spinning rod carried upright: the butt cap, the reel seat with the spinning reel out in front below the hand, the cork grip in the fist, the blank tapering up with its guide rings to the tip */
GRIP_LAYS.fishrod = (W, D, H) => ({ hw: 0.024, hd: 0.024, hc: 0.3 }); // the fist just above the reel foot, as a spinning rod is held
/* a cast: from ready (rod up at 55° ahead) the rod goes back past upright over the shoulder (the hand up by the ear), loads, then is driven
   forward and stopped at about 30°, the lure let go at 0.44; it flies out on a high arc, ~25 m, and the rod comes down to 20° as the line runs out */
let FISHC = 0;
const FISH_K = [[0, 36, -0.43, 0.25], [0.22, 112, 0.2, 0.12], [0.32, 108, 0.2, 0.12], [0.44, 32, -0.12, 0.4], [0.58, 24, -0.32, 0.32], [1, 22, -0.4, 0.27]]; // ready: the hand low in front of the belly, the elbow bent, the rod up at 40° // e, rod elevation (deg), hand up and forward of the shoulder (m, for 1.7 m)
const FISH_REL = 0.44, FISH_FAR = 3.6, FISH_HI = 1.5;
function fishPose(e) { let i = 0; while (i < FISH_K.length - 2 && e > FISH_K[i + 1][0]) i++; const a = FISH_K[i], b = FISH_K[i + 1], t = clamp((e - a[0]) / (b[0] - a[0]), 0, 1), u = t * t * (3 - 2 * t); return { el: a[1] + (b[1] - a[1]) * u, up: a[2] + (b[2] - a[2]) * u, fw: a[3] + (b[3] - a[3]) * u }; }
function fishrodGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, cork = new THREE.MeshStandardMaterial({ color: 0xc9a77c, roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5 }), steel = steelM();
  own(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 16).translate(0, 0.015, cz), dark); own(new THREE.CylinderGeometry(0.0115, 0.0115, 0.18, 16).translate(0, 0.12, cz), cork); // the butt cap, the rear grip
  own(new THREE.CylinderGeometry(0.0105, 0.0105, 0.06, 16).translate(0, 0.24, cz), dark); // the reel seat
  { /* the spinning reel, hanging under the rod as on a real one: its stem down from the reel foot, the gearbox body, the rotor and spool out ahead
       along the rod's line with the bail wire round the spool's front, the crank through the body and its handle on the LEFT side (+x here, the
       person's left), its arm turned forward along the rod so the left hand pinches the knob from the side */
    const n0 = group.children.length, piv = new V3(0, 0.27, cz), RK = 1.3; /* built at 1:1.3 then grown about the reel seat: a real 2500-size reel */
    const ry = 0.235, rz = cz + 0.062, line = new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.7 });
    own(new RoundedBoxGeometry(0.008, 0.024, 0.04, 2, 0.003).translate(0, 0.242, cz + 0.03), dark); /* the stem */
    own(new RoundedBoxGeometry(0.004, 0.05, 0.012, 2, 0.002).translate(0, 0.242, cz + 0.011), dark); /* its foot in the seat */
    own(new RoundedBoxGeometry(0.036, 0.05, 0.042, 4, 0.012).translate(0, ry, rz), mats.foam); /* the gearbox body */
    own(new THREE.CylinderGeometry(0.023, 0.019, 0.026, 28).translate(0, ry + 0.037, rz), mats.foam); /* the rotor cup */
    own(new THREE.CylinderGeometry(0.018, 0.018, 0.022, 28).translate(0, ry + 0.061, rz), line); /* line on the spool */
    own(new THREE.CylinderGeometry(0.021, 0.019, 0.004, 28).translate(0, ry + 0.073, rz), steel); /* the spool lip */
    own(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 14).translate(0, ry + 0.078, rz), dark); /* the drag knob */
    own(new THREE.TorusGeometry(0.025, 0.0014, 6, 24, Math.PI).rotateX(Math.PI / 2).translate(0, ry + 0.066, rz), steel); /* the bail wire */
    own(new THREE.CylinderGeometry(0.0045, 0.0045, 0.02, 12).rotateZ(Math.PI / 2).translate(0.026, ry - 0.004, rz), dark); /* the crank shaft out of the left side */
    const a = 1.2, Lc = 0.052, sx = 0.037, d = new V3(0, Math.sin(a), -Math.cos(a)), y0 = ry - 0.004;
    own(new RoundedBoxGeometry(0.005, Lc + 0.008, 0.009, 2, 0.002).rotateX(a - Math.PI / 2).translate(sx, y0 + d.y * Lc / 2, rz + d.z * Lc / 2), dark); /* the crank arm */
    const kc = new V3(sx + 0.012, y0 + d.y * Lc, rz + d.z * Lc);
    own(new THREE.CylinderGeometry(0.0022, 0.0022, 0.008, 8).rotateZ(Math.PI / 2).translate(sx + 0.003, kc.y, kc.z), steel); /* the knob's pin */
    own(new THREE.CapsuleGeometry(0.0072, 0.012, 6, 14).rotateZ(Math.PI / 2).translate(kc.x, kc.y, kc.z), mats.foam); /* the knob the left hand turns */
    for (let i = n0; i < group.children.length; i++) { const m = group.children[i]; if (m.geometry) m.geometry.translate(-piv.x, -piv.y, -piv.z).scale(RK, RK, RK).translate(piv.x, piv.y, piv.z); }
    group.userData.knob = { c: kc.clone().sub(piv).multiplyScalar(RK).add(piv), ax: new V3(1, 0, 0), r: 0.0072 * RK }; }
  own(new THREE.CylinderGeometry(0.0115, 0.0105, 0.15, 16).translate(0, 0.345, cz), cork); // the fore grip, in the fist
  const L = H - 0.42, sag = Math.min(0.16, L * 0.075), bend = (y) => { const t = Math.max(0, (y - 0.42) / L); return sag * t * t; }; // the blank bows under its own weight toward the reel side (down, as held)
  const bg = new THREE.CylinderGeometry(0.0012, 0.0075, L, 10, 40).translate(0, 0.42 + L / 2, cz), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) bp.setZ(i, bp.getZ(i) + bend(bp.getY(i))); bg.computeVertexNormals(); own(bg, mats.foam); // the blank, tapering to the tip
  for (let i = 0; i < 7; i++) { const t = 0.1 + i * 0.14, y = 0.42 + (H - 0.42) * t * t * 0.9 + 0.08, r = Math.max(0.003, 0.016 * (1 - t)); own(new THREE.TorusGeometry(r, 0.0011, 5, 14).rotateY(Math.PI / 2).translate(0, y, cz + r + 0.006 + bend(y)), steel); } // the guide rings, smaller toward the tip, out on the reel's side
  own(new THREE.SphereGeometry(0.0022, 8, 6).translate(0, H, cz + sag), steel); // the tip top
  FISHC = 0; group.userData.tip = new V3(0, H, cz + sag); group.userData.canopy = { a: 0, dur: 3.4, afterReach: true, set(e) { FISHC = anim.played ? e : 0; } }; // Play: one cast (back over the shoulder, forward, the line out)
}
DETAIL.fishrod = [];
NEWK.add('fishrod'); NEWGEO.fishrod = fishrodGeo;
/* thermometers held in the fist: an infrared forehead thermometer (a pistol grip under a head with the sensor ahead and a backlit screen toward the user, the trigger under the thumb's reach) and a digital stick thermometer (a slim body, a steel tip, a small screen) */
GRIP_LAYS.thermo = (W, D, H) => S.style === 'stick' ? { hw: W, hd: D, hc: H * 0.35 } : { hw: 0.034, hd: 0.026, hc: H * 0.33 };
function thermoGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, white = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.4 }), { color: mats.foam.color }), scr = new THREE.MeshStandardMaterial({ color: 0x0f1a14, roughness: 0.2, emissive: 0x3a8f5c, emissiveIntensity: 0.6 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 });
  if (S.style === 'stick') { own(new RoundedBoxGeometry(W, H * 0.82, D, 3, Math.min(W, D) * 0.45).translate(0, H * 0.41, cz), white); own(new THREE.CylinderGeometry(0.0022, 0.0028, H * 0.2, 12).translate(0, H * 0.9, cz), steelM()); own(new THREE.SphereGeometry(0.0022, 10, 8).translate(0, H, cz), steelM()); own(new THREE.BoxGeometry(W * 0.7, H * 0.14, 0.001).translate(0, H * 0.6, -D - 0.0004), scr); own(new THREE.CylinderGeometry(W * 0.18, W * 0.18, 0.002, 16).rotateX(Math.PI / 2).translate(0, H * 0.18, -D - 0.0008), dark); return; } // the body, the probe tip, the screen and the button
  const gh = H * 0.62; own(new RoundedBoxGeometry(0.03, gh, 0.026, 3, 0.011).translate(0, gh / 2, cz), white); // the grip
  const hz = cz - 0.016; own(new RoundedBoxGeometry(W, H - gh + 0.01, -hz, 4, 0.016).translate(0, gh + (H - gh) / 2 - 0.005, hz / 2), white); // the head over it, out ahead of the grip, clear of the hand behind
  own(new THREE.CylinderGeometry(0.009, 0.012, 0.012, 20).rotateX(Math.PI / 2).translate(0, gh + (H - gh) / 2, 0.004), dark); // the sensor ahead, away from the user
  own(new THREE.BoxGeometry(W * 0.6, (H - gh) * 0.55, 0.002).translate(0, gh + (H - gh) / 2, hz - 0.0006), scr); // the screen toward the user
  own(new RoundedBoxGeometry(0.012, 0.022, 0.01, 2, 0.004).translate(0, gh - 0.02, cz + 0.016), dark); // the trigger, on the grip's front
}
DETAIL.thermo = [];
NEWK.add('thermo'); NEWGEO.thermo = thermoGeo;
/* small gadgets held between the fingers: a car key fob (a rounded body with lock, unlock and boot buttons, a key ring), a USB flash drive (a body with its metal plug and a lanyard hole) and a tracker tag (a round puck with a key-ring tab) */
GRIP_LAYS.gadget = (W, D, H) => ({ hw: W, hd: D, hc: H * 0.4 });
function gadgetGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = S.style || 'fob', body = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.35 }), { color: mats.foam.color }), dark = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.5 }), steel = steelM();
  if (st === 'usb') { const bh = H * 0.7; own(new RoundedBoxGeometry(W, bh, D, 3, Math.min(W, D) * 0.4).translate(0, bh / 2, cz), body); own(new THREE.BoxGeometry(W * 0.75, H - bh + 0.001, D * 0.5).translate(0, bh + (H - bh) / 2 - 0.0005, cz), steel); own(new THREE.TorusGeometry(0.0025, 0.0008, 6, 14).translate(0, 0.002, cz), dark); return; } // the body, the plug, the lanyard hole
  if (st === 'tag') { const r = W / 2; own(new THREE.CylinderGeometry(r, r, D, 40).rotateX(Math.PI / 2).translate(0, r, cz), body); own(new THREE.CylinderGeometry(r * 0.75, r * 0.75, 0.001, 40).rotateX(Math.PI / 2).translate(0, r, 0.0004), new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.3 })); own(new THREE.TorusGeometry(0.004, 0.0012, 8, 16).translate(0, 2 * r + 0.002, cz), steel); return; } // the puck, its face, the ring tab
  const bh = H * 0.8; own(new RoundedBoxGeometry(W, bh, D, 4, Math.min(W, D) * 0.45).translate(0, bh / 2, cz), body); // the fob
  for (let i = 0; i < 3; i++) own(new THREE.CylinderGeometry(W * 0.16, W * 0.16, 0.002, 20).rotateX(Math.PI / 2).translate(0, bh * (0.28 + i * 0.22), 0.0006), dark); // lock, unlock, boot
  own(new THREE.TorusGeometry(0.007, 0.0012, 8, 20).translate(0, bh + 0.006, cz), steel); // the key ring
}
DETAIL.gadget = [];
NEWK.add('gadget'); NEWGEO.gadget = gadgetGeo;
function phoneKeyMat(key, r, c) { // a keypad key with its digit printed on it: 1 2 3 on the top row down to * 0 #
  const lab = [['*', '0', '#'], ['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3']][r][c], cv = document.createElement('canvas'); cv.width = 96; cv.height = 64;
  const g = cv.getContext('2d'); g.fillStyle = '#' + key.color.getHexString(); g.fillRect(0, 0, 96, 64);
  g.fillStyle = '#' + key.color.clone().multiplyScalar(0.45).getHexString(); g.font = 'bold 46px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lab, 48, 35);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 });
}
function phoneNav(add, mat, W, y, z, kh, t) { // a d-pad (ring with up/down/left/right keys round a centre key) and two keys either side, each as tall as a keypad key
  const R = W * 0.17, gap = kh * 0.18;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#' + mat.color.getHexString(); g.fillRect(0, 0, 128, 128); // the ring's face, with < > and up / down marks printed on it
  g.strokeStyle = '#' + mat.color.clone().multiplyScalar(0.45).getHexString(); g.lineWidth = 7; g.lineCap = g.lineJoin = 'round';
  for (let k = 0; k < 4; k++) { g.save(); g.translate(64, 64); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(-9, -40); g.lineTo(0, -49); g.lineTo(9, -40); g.stroke(); g.restore(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.CylinderGeometry(R, R, t, 36).rotateX(Math.PI / 2).translate(0, y, z), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5 }));
  add(new THREE.CylinderGeometry(R * 0.4, R * 0.4, t * 1.8, 28).rotateX(Math.PI / 2).translate(0, y, z + t * 0.4), mat);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(new RoundedBoxGeometry(W * 0.2, kh, t, 2, Math.min(0.0008, kh * 0.2)).translate(sx * W * 0.31, y + sy * (kh + gap) / 2, z), mat);
}
function slidephoneGeo(group, W, D, H) { // closed in the hand: the screen half over the keypad half; Play slides the screen half up, uncovering the keys
  const own = meshIn(group), cz = -D / 2, sl = H * 0.5, sf = SLIDE_FACE, dark = new THREE.MeshStandardMaterial({ color: 0x1e1f22, roughness: 0.35 }), key = new THREE.MeshStandardMaterial({ color: mats.foam.color.clone().lerp(new THREE.Color(0xffffff), 0.18), roughness: 0.5 });
  own(new RoundedBoxGeometry(W, H, D * 0.5, 4, 0.006).translate(0, H / 2, cz - sf * D * 0.25), mats.foam); // the keypad half, behind
  const kz = cz + sf * 0.0004 + sf * 0.0006, ky0 = sl * 0.1, kst = (sl * 0.8) / 4; // the keypad alone fills the keypad half's face that the slide bares: four rows of three, edge to edge
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) own(new RoundedBoxGeometry(W * 0.24, kst * 0.7, 0.0016, 2, 0.0008).translate((c - 1) * W * 0.28, ky0 + (r + 0.5) * kst, kz), phoneKeyMat(key, r, c));
  const top = new THREE.Group(); group.add(top); const ot = meshIn(top); // the screen half: it slides
  ot(new RoundedBoxGeometry(W, H, D * 0.5, 4, 0.006).translate(0, H / 2, cz + sf * D * 0.25), mats.foam);
  const sw = W * 0.84, sh = H * 0.56, fz = cz + sf * D * 0.5 + sf * 0.0005;
  const scr = userImgMat('screen', sw, sh) || screenLit();
  ot(fitUV(new THREE.PlaneGeometry(sw, sh)).rotateY(sf < 0 ? Math.PI : 0).translate(0, H * 0.58, fz), scr); // the screen (your image, if you gave one)
  ot(new THREE.BoxGeometry(W * 0.22, 0.0015, 0.001).translate(0, H * 0.93, fz), dark); // the earpiece slot
  phoneNav(ot, key, W, H * 0.17, fz, ((sl * 0.8) / 4) * 0.7, 0.0014); // under the screen: the d-pad and menu keys, as tall as the keypad keys
  const set = (e) => { top.position.y = sl * e; }; group.userData.canopy = { set, dur: 0.6, afterReach: true }; set(typeof anim !== 'undefined' && anim.played ? 1 : 0); // Play: the screen half slides up
}
const SLIDE_FACE = 1; /* the screen half on the front (+z), which the phone hold turns to the eyes, as with the flip and folder phones */
/* an old folder (clamshell) phone: closed in the hand with a small square screen on its lid; Play swings the lid up on its hinge, baring the keypad and the big inner screen */
function folderphGeo(group, W, D, H) {
  if (dv('swivel') !== 'off') return swivelPhoneGeo(group, W, D, H);
  const own = meshIn(group), cz = -D / 2, t = D * 0.5, dark = new THREE.MeshStandardMaterial({ color: 0x1e1f22, roughness: 0.3 }), key = new THREE.MeshStandardMaterial({ color: mats.foam.color.clone().lerp(new THREE.Color(0xffffff), 0.18), roughness: 0.5 });
  own(new RoundedBoxGeometry(W, H, t, 4, 0.006).translate(0, H / 2, -D + t / 2), mats.foam); // the keypad half, behind
  const kz = cz + 0.0008, ky0 = H * 0.08, kst = (H * 0.54) / 4, ny = H * 0.78; // its face: the twelve keys filling the lower part, and above them the round centre key with two keys either side, as on the slide phone
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) own(new RoundedBoxGeometry(W * 0.24, kst * 0.7, 0.0016, 2, 0.0008).translate((c - 1) * W * 0.28, ky0 + (r + 0.5) * kst, kz), phoneKeyMat(key, r, c));
  phoneNav(own, key, W, ny, kz, kst * 0.7, 0.0016);
  own(new THREE.CylinderGeometry(t * 0.42, t * 0.42, W * 0.5, 20).rotateZ(Math.PI / 2).translate(0, H - t * 0.1, cz), mats.foam); // the hinge barrel, across the top
  const lid = new THREE.Group(); lid.position.set(0, H - t * 0.1, cz); group.add(lid); const ol = meshIn(lid), lh = H - t * 0.1; // the lid, hung from the hinge
  const sw = W * 0.82, sh = Math.min(lh * 0.62, sw * 1.3), iz = -0.0005;
  const scr = userImgMat('screen', sw, sh) || screenLit();
  ol(new RoundedBoxGeometry(W, lh, t, 4, 0.006).translate(0, -lh / 2, t / 2), mats.foam);
  const os = Math.min(W * 0.5, lh * 0.32); // outside: the little square screen, and the camera over it
  ol(new RoundedBoxGeometry(os + 0.004, os + 0.004, 0.0012, 2, 0.001).translate(0, -lh * 0.4, t + 0.0003), dark);
  ol(new THREE.PlaneGeometry(os * 0.86, os * 0.86).translate(0, -lh * 0.4, t + 0.001), screenLit());
  ol(new THREE.CylinderGeometry(0.0035, 0.0035, 0.002, 20).rotateX(Math.PI / 2).translate(0, -lh * 0.14, t + 0.0008), dark);
  ol(fitUV(new THREE.PlaneGeometry(sw, sh)).rotateX(Math.PI).translate(0, -lh * 0.5, iz), scr); // turned over: it reads upright once the lid is swung open
  ol(new THREE.BoxGeometry(W * 0.24, 0.0015, 0.001).translate(0, -lh * 0.9, iz), dark);
  const set = (e) => { lid.rotation.x = -deg(162) * e; }; group.userData.canopy = { set, dur: 0.7, afterReach: true }; set(typeof anim !== 'undefined' && anim.played ? 1 : 0); // Play: the lid swings up and back
}

/* a swivel folder phone (가로본능), after the real ones: the top half is two layers. Outside, a narrow arm runs the lid's full length from the
   hinge barrel, carrying the camera at the top and the outer screen; under it, the full-width inner panel with the big screen in black glass
   and the earpiece at its far end. Closed it is an ordinary folder. Play: it opens like an ordinary folder, then the inner panel alone turns a
   quarter round on a pivot near the arm's far end to stand landscape across it, the arm showing beneath */
function swivelPhoneGeo(group, W, D, H) {
  const own = meshIn(group), tb = D * 0.48, tp = D * 0.32, ta = D - tb - tp - 0.002, r = (tp + ta) / 2, zf = -D + tb, ax = H - r, hz = r + 0.0008, lh = ax - hz - 0.002;
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0c0d10, roughness: 0.08, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 }), dark = new THREE.MeshStandardMaterial({ color: 0x1e1f22, roughness: 0.4 }), key = new THREE.MeshStandardMaterial({ color: mats.foam.color.clone().lerp(new THREE.Color(0xffffff), 0.18), roughness: 0.5 });
  own(new RoundedBoxGeometry(W, H, tb, 4, 0.006).translate(0, H / 2, -D + tb / 2), mats.foam); // the keypad body
  const kz = zf + 0.0008, ky0 = H * 0.07, kst = (H * 0.5) / 4; // the twelve keys, the d-pad and its side keys above them
  for (let rr = 0; rr < 4; rr++) for (let cc = 0; cc < 3; cc++) own(new RoundedBoxGeometry(W * 0.24, kst * 0.68, 0.0016, 2, 0.0008).translate((cc - 1) * W * 0.28, ky0 + (rr + 0.5) * kst, kz), phoneKeyMat(key, rr, cc));
  phoneNav(own, key, W, H * 0.72, kz, kst * 0.68, 0.0016);
  const lz = zf + 0.002 + r, aw = W * 0.74, kw = (W - aw) / 2 - 0.001; // the hinge axis, across the top of the body's face
  for (const sx of [-1, 1]) { own(new THREE.CylinderGeometry(r, r, kw, 24).rotateZ(Math.PI / 2).translate(sx * (W / 2 - kw / 2), ax, lz), mats.foam); own(new THREE.BoxGeometry(kw, r * 1.4, 0.0024).translate(sx * (W / 2 - kw / 2), ax, zf + 0.0012), mats.foam); } // the two knuckles on the corners, on their feet
  const lid = new THREE.Group(); lid.position.set(0, ax, lz); group.add(lid); const ol = meshIn(lid);
  ol(new THREE.CylinderGeometry(r, r, aw, 24).rotateZ(Math.PI / 2), mats.foam); // the arm's barrel, between the knuckles
  const za = r - ta / 2; ol(new RoundedBoxGeometry(aw, lh + hz, ta, 3, Math.min(0.004, ta * 0.45)).translate(0, -(lh + hz) / 2, za), mats.foam); // the outer layer: the arm, the lid's full length
  ol(new THREE.TorusGeometry(0.0042, 0.0009, 8, 24).translate(0, -hz - 0.006, r + 0.0002), steelM()); ol(new THREE.CylinderGeometry(0.0034, 0.0034, 0.0006, 20).rotateX(Math.PI / 2).translate(0, -hz - 0.006, r + 0.0002), glass); // its camera at the top
  const oh = lh * 0.5, oy = -hz - 0.014 - oh / 2; ol(new RoundedBoxGeometry(aw * 0.78, oh, 0.0006, 2, 0.002).translate(0, oy, r + 0.0001), glass); ol(new THREE.PlaneGeometry(aw * 0.68, oh * 0.6).translate(0, oy + oh * 0.06, r + 0.0005), screenLit()); // the outer screen
  const zp = -r + tp / 2, swv = new THREE.Group(); swv.position.set(0, -hz - lh + W / 2, zp); lid.add(swv); const os = meshIn(swv); // the inner layer, on its pivot half its width from the arm's far end: turned landscape, its edge meets the arm's end
  const dy = lh / 2 - W / 2;
  os(new RoundedBoxGeometry(W, lh, tp, 4, 0.006).translate(0, dy, 0), mats.foam);
  os(new RoundedBoxGeometry(W - 0.003, lh - 0.003, 0.0008, 2, 0.0045).translate(0, dy, -tp / 2 - 0.0002), glass); // its inside: all black glass
  const sw = W * 0.84, sh = Math.min(lh * 0.68, sw * 1.45), scr = userImgMat('screen', sw, sh) || screenLit();
  os(fitUV(new THREE.PlaneGeometry(sw, sh)).rotateX(Math.PI).translate(0, dy + lh * 0.06, -tp / 2 - 0.0007), scr); // the screen; turned over, it reads upright once open
  for (let i = 0; i < 5; i++) os(new THREE.BoxGeometry(W * 0.22, 0.0006, 0.0003).translate(0, dy - lh / 2 + 0.006 + i * 0.0012, -tp / 2 - 0.0007), dark); // the earpiece grille at the far end
  const set = (e) => { const a = Math.min(1, e * 1.6), b = Math.max(0, (e - 0.62) / 0.38); lid.rotation.x = -deg(162) * a; const q = b * b * (3 - 2 * b); swv.rotation.z = -Math.PI / 2 * q; swv.position.x = -dy * q; }; group.userData.canopy = { set, dur: 1.3, afterReach: true }; set(typeof anim !== 'undefined' && anim.played ? 1 : 0); // Play: open like a folder, then the inner panel turns landscape, sliding over as it turns so it ends centred over the arm, its top edge on the arm's end
}
DETAIL.folderph = [{ k: 'swivel', ko: '종류', en: 'Type', opts: [['on', '가로본능 (회전)', 'Swivel'], ['off', '일반 폴더', 'Classic']], def: 'on' }, MAT_ROW];
NEWK.add('folderph'); NEWGEO.folderph = folderphGeo;
DETAIL.slidephone = [MAT_ROW];
NEWK.add('slidephone'); NEWGEO.slidephone = slidephoneGeo;

NEWK.add('iron'); NEWGEO.iron = ironGeo;

/* a cordless water flosser, held round its body: the clear water tank at the foot, the body with its button, the nozzle angled at the top */
GRIP_LAYS.flosser = (W, D, H) => ({ hw: W * 0.8, hd: D * 0.8, hc: H * 0.5 });
function flosserGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, th = H * 0.3, nh = H * 0.16, bh = H - th - nh, wh = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.35 });
  own(new RoundedBoxGeometry(W, th, D, 4, Math.min(W, D) * 0.3).translate(0, th / 2, cz), new THREE.MeshPhysicalMaterial({ color: 0xcfe4ee, roughness: 0.15, transmission: 0.6, thickness: 0.01 })); // the tank
  own(new RoundedBoxGeometry(W * 0.86, bh, D * 0.86, 4, Math.min(W, D) * 0.3).translate(0, th + bh / 2 - 0.002, cz), mats.foam); // the body
  own(new THREE.CylinderGeometry(0.006, 0.006, 0.002, 20).rotateX(Math.PI / 2).translate(0, th + bh * 0.62, cz + D * 0.43), wh); // the button
  own(new THREE.CylinderGeometry(W * 0.18, W * 0.3, 0.014, 20).translate(0, th + bh + 0.005, cz), wh); // the nozzle collar
  own(new THREE.CylinderGeometry(0.0022, 0.0035, nh, 12).rotateX(-0.35).translate(0, th + bh + nh / 2 + 0.008, cz - Math.sin(0.35) * nh / 2), wh); // the nozzle, bent toward the mouth
}
DETAIL.flosser = [MAT_ROW];
/* briefcases carried by the top handle, hanging from the hand: a hard attaché case (a boxy shell, the lid seam round it, metal edge trim, two latches) and a
   structured leather briefcase (soft corners, a zip along the top, a front pocket). The handle's grip bar sits where the fingers hook */
function briefGeo(group, W, D, H) {
  const own = meshIn(group), hard = S.style !== 'soft', cz = -D / 2, gold = new THREE.MeshStandardMaterial({ color: 0xc9cdd1, roughness: 0.25, metalness: 0.85 }), dark = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.5 }), body = hard ? mats.foam : (dv('mat') === 'leather' ? mats.leather : mats.foam);
  if (S.style === 'kelly') { // a structured trapezoid handbag (sellier: crisp edges): front and back panels with piped edges, triangular side gussets folded in, a flap over the top and down the front, two straps across it to a gold hasp with a round turn-lock and a little padlock, a leather key tag, one curved handle on gold rings, four gold studs underneath. Its flap faces away from the body as it is carried
    const n0 = group.children.length, L = bagMat(), au = new THREE.MeshStandardMaterial({ color: 0xe0b85c, roughness: 0.3, metalness: 0.55, emissive: 0x3a2a08, emissiveIntensity: 0.35 }), tw = 0.41, pt = 0.005, kW = (y) => W * (0.5 - (0.5 - tw) * (y / H));
    const trapS = (ins, y0, y1, rc, insTop = ins) => { const a = kW(y0) - ins, c = kW(y1) - insTop, sh = new THREE.Shape(); sh.moveTo(-a + rc, y0); sh.lineTo(a - rc, y0); sh.quadraticCurveTo(a, y0, a - (a - c) * rc / (y1 - y0), y0 + rc); sh.lineTo(c, y1); sh.lineTo(-c, y1); sh.lineTo(-a + (a - c) * rc / (y1 - y0), y0 + rc); sh.quadraticCurveTo(-a, y0, -a + rc, y0); return sh; };
    const ext = (sh, z0, t, bv, m = L) => own(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, z0), m);
    const gi = (y) => 0.004 + 0.012 * (y / H); // the gusset set in from the panel edge: a little at the foot, more at the top (the triangle folds in)
    ext(trapS(gi(0), 0.003, H - 0.003, 0.004, gi(H)), -D + pt, D - 2 * pt, 0.0012); // the body between the panels
    for (const z0 of [-pt, -D]) ext(trapS(0.0012, 0.0012, H - 0.0012, 0.006), z0 + 0.0003, pt - 0.0006, 0.0012); // the front and back panels, crisp-edged
    const edge = (z, y0, y1, ins, r0 = 0.006) => { const a = kW(y0) - ins, c = kW(y1) - ins; return new THREE.CatmullRomCurve3([new V3(-c, y1, z), new V3(-a + 0.001, y0 + r0, z), new V3(-a + r0, y0 + 0.0005, z), new V3(a - r0, y0 + 0.0005, z), new V3(a - 0.001, y0 + r0, z), new V3(c, y1, z)], false, 'catmullrom', 0.05); };
    for (const z of [-0.0003, -D + 0.0003]) own(new THREE.TubeGeometry(edge(z, 0.0005, H - 0.0005, 0.0005), 90, 0.0016, 6), L); // the piping round each panel
    for (const s of [-1, 1]) { const xs = (y) => s * (kW(y) - gi(y) + 0.0004), ap = new V3(xs(H * 0.96), H * 0.96, cz); for (const zf of [-pt - 0.004, -D + pt + 0.004]) own(new THREE.TubeGeometry(new THREE.LineCurve3(ap, new V3(xs(0.006), 0.006, zf)), 2, 0.0011, 5), L); } // the fold of each triangular gusset: a V from the top of the side to its two bottom corners
    const fy = H * 0.58, ft = 0.0035, tW = kW(H) + 0.002; own(new THREE.BoxGeometry(2 * tW, ft, D + 0.003).translate(0, H + ft / 2, cz), L); // the flap over the top
    ext(trapS(-0.002, fy, H + 0.001, 0.01), 0.0003, ft, 0.0006); own(new THREE.TubeGeometry(edge(0.0003 + ft / 2, fy - 0.0006, H, -0.002, 0.01), 70, 0.0013, 6), L); // ...and down the front, piped round its edge
    const sy = H * 0.72, k = kW(sy), sz = ft + 0.0025; for (const s of [-1, 1]) { own(new THREE.BoxGeometry(k - 0.022, 0.015, 0.003).translate(s * (k / 2 + 0.008), sy, sz), L); own(new THREE.BoxGeometry(0.003, 0.015, D * 0.3).translate(s * (k + 0.0035), sy, -D * 0.12), L); own(new THREE.CylinderGeometry(0.0012, 0.0012, 0.001, 6).rotateX(Math.PI / 2).translate(s * (k * 0.25 + 0.016), sy, sz + 0.0015), au); } // the two straps (sangles) from round the sides to the middle, a pin in each
    own(new THREE.BoxGeometry(0.038, 0.026, 0.0035).translate(0, sy, sz + 0.002), au); own(new THREE.CylinderGeometry(0.0065, 0.0065, 0.004, 24).rotateX(Math.PI / 2).translate(0, sy, sz + 0.005), au); own(new RoundedBoxGeometry(0.0035, 0.011, 0.004, 1, 0.0012).translate(0, sy, sz + 0.008), au); // the hasp plate, the round turn-lock (touret) and its turning bar
    own(new RoundedBoxGeometry(0.019, 0.017, 0.006, 2, 0.0025).translate(0, sy - 0.034, sz + 0.006), au); own(new THREE.TorusGeometry(0.0062, 0.0016, 8, 20, Math.PI).translate(0, sy - 0.0255, sz + 0.006), au); own(new THREE.CylinderGeometry(0.0016, 0.0016, 0.001, 8).rotateX(Math.PI / 2).translate(0, sy - 0.036, sz + 0.0092), new THREE.MeshStandardMaterial({ color: 0x2a2418, roughness: 0.6 })); // the little padlock (cadena) on its shackle, its keyhole
    const drop = bagDrop() * (S.scale || 1), a = W * 0.17, hy = H + 0.026, pts = [new V3(-a, hy - 0.004, cz), new V3(-a * 0.92, H + drop * 0.82, cz), new V3(-a * 0.35, H + drop, cz), new V3(a * 0.35, H + drop, cz), new V3(a * 0.92, H + drop * 0.82, cz), new V3(a, hy - 0.004, cz)];
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.0085, 14), L); // the curved handle
    for (const s of [-1, 1]) { own(new THREE.BoxGeometry(0.024, 0.01, 0.016).translate(s * a, H + 0.005, cz), au); own(new THREE.TorusGeometry(0.0085, 0.0022, 8, 22).translate(s * a, H + 0.017, cz), au); own(new THREE.CylinderGeometry(0.0095, 0.0095, 0.004, 16).rotateZ(Math.PI / 2).translate(s * a, hy - 0.002, cz), L); } // its gold plates on the flap, the rings it hangs from, the leather loops round them
    const kx = -a - 0.004, ky = H + 0.012; own(new THREE.TorusGeometry(0.0045, 0.0012, 6, 14).rotateY(Math.PI / 2).translate(kx, ky, cz + 0.004), au); own(new RoundedBoxGeometry(0.016, 0.05, 0.005, 2, 0.0024).translate(kx, ky - 0.03, cz + 0.012), L); // the leather key tag (clochette) on the handle's ring
    for (const sx of [-1, 1]) for (const sz2 of [-1, 1]) own(new THREE.CylinderGeometry(0.005, 0.0062, 0.004, 16).translate(sx * (W / 2 - 0.035), -0.0015, cz + sz2 * (D / 2 - 0.028)), au); // the four studs underneath
    const topD = 0.6, hd = D / 2; for (let i = n0; i < group.children.length; i++) { const g = group.children[i].geometry; if (!g) continue; const ps = g.attributes.position; // seen from the side too it narrows to the top: the front and back faces lean in (to 60% of the depth at the top); what sits on them leans with them
      for (let v = 0; v < ps.count; v++) { const y = ps.getY(v), z = ps.getZ(v), t = Math.min(1, Math.max(0, y / H)), w = Math.max(-1, Math.min(1, (z - cz) / (hd * 0.6))); ps.setZ(v, z - w * hd * (1 - topD) * t); }
      ps.needsUpdate = true; g.computeVertexNormals(); g.translate(0, 0, -cz).rotateY(Math.PI).translate(0, 0, cz); } // carried with the flap to the outside
    return; }
  if (S.style === 'box') own(new RoundedBoxGeometry(W, H, D, 5, Math.min(0.025, D * 0.3)).translate(0, H / 2, cz), mats.foam);
  else if (hard) { own(new RoundedBoxGeometry(W, H, D, 3, 0.008).translate(0, H / 2, cz), body);
    own(new THREE.BoxGeometry(W + 0.002, H + 0.002, 0.004).translate(0, H / 2, cz), dark); // the seam where the two shells meet, round the middle of its depth
    for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.03, 0.02, 0.01, 2, 0.003).translate(s * W * 0.32, H - 0.006, cz + D / 2 + 0.002), gold); } // the two latches on the front at the top
  else { own(new RoundedBoxGeometry(W, H, D, 5, Math.min(0.03, D * 0.35)).translate(0, H / 2, cz), body);
    own(new RoundedBoxGeometry(W * 0.8, H * 0.55, 0.01, 3, 0.004).translate(0, H * 0.4, cz + D / 2 + 0.002), body); // the front pocket
    own(new THREE.BoxGeometry(W * 0.86, 0.003, 0.006).translate(0, H - 0.0005, cz), gold); } // the zip
  if (S.style === 'box') { // a top-handle box bag: a rigid rounded box, a flap over the front with a turn-lock, one arched handle
    const dropB = bagDrop() * (S.scale || 1), gyB = H + dropB, a = W * 0.3, gl = Math.min(0.1, W * 0.32);
    own(new THREE.BoxGeometry(W * 0.98, H * 0.42, 0.006).translate(0, H * 0.79, cz + D / 2 + 0.002), body); own(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 20).rotateX(Math.PI / 2).translate(0, H * 0.58, cz + D / 2 + 0.006), gold); // the flap, its turn-lock
    const pts = [new V3(-a, H - 0.004, cz), new V3(-a * 0.92, H + dropB * 0.75, cz), new V3(-gl / 2, gyB, cz), new V3(gl / 2, gyB, cz), new V3(a * 0.92, H + dropB * 0.75, cz), new V3(a, H - 0.004, cz)];
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.008, 10), body); for (const s of [-1, 1]) own(new THREE.TorusGeometry(0.008, 0.0025, 6, 14).translate(s * a, H + 0.004, cz), gold); for (const c of group.children) if (c.userData.own && c.geometry) c.geometry.translate(0, 0, -cz).rotateY(Math.PI).translate(0, 0, cz); return; } // the handle, its rings; then the whole bag turned so its flap faces away from the body
  const drop = BAG_DROP.brief * (S.scale || 1), gy = H + drop, gl = Math.min(0.12, W * 0.3), r = 0.011, post = gl / 2 + 0.012;
  own(new THREE.CapsuleGeometry(r, gl, 6, 14).rotateZ(Math.PI / 2).translate(0, gy, cz), body); // the grip bar
  for (const s of [-1, 1]) { own(new THREE.CylinderGeometry(0.007, 0.007, drop, 12).translate(s * post, H + drop / 2, cz), body); own(new THREE.CylinderGeometry(0.0085, 0.0085, 0.008, 14).translate(s * post, H + 0.003, cz), gold); } // its posts and their fittings
  own(new THREE.CapsuleGeometry(0.0075, 2 * post, 4, 10).rotateZ(Math.PI / 2).translate(0, gy, cz), body); // the bar carried out over the posts
}
DETAIL.brief = [MAT_ROW];
NEWK.add('brief'); NEWGEO.brief = briefGeo;
/* a handheld two-way radio: a rounded body with a speaker grille and a small screen on the front, a keypad below, the volume and channel knobs and a rubber antenna on top,
   the push-to-talk key on its left side, a belt clip on the back. H overall: the body ~62% of it, the antenna the rest */
function walkieGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, bh = H * 0.62, dark = new THREE.MeshStandardMaterial({ color: 0x1d1e21, roughness: 0.6 }), scr = new THREE.MeshStandardMaterial({ color: 0x9fb3a0, roughness: 0.3, emissive: 0x24301f, emissiveIntensity: 0.4 });
  own(new RoundedBoxGeometry(W, bh, D, 4, Math.min(0.008, D * 0.25)).translate(0, bh / 2, cz), mats.foam); // the body
  own(new RoundedBoxGeometry(W * 0.86, bh * 0.36, 0.003, 2, 0.0012).translate(0, bh * 0.72, 0.0008), dark); for (let i = 0; i < 6; i++) own(new THREE.BoxGeometry(W * 0.66, 0.0018, 0.002).translate(0, bh * (0.6 + i * 0.045), 0.0028), mats.foam); // the speaker grille, its slots
  own(new RoundedBoxGeometry(W * 0.6, bh * 0.13, 0.003, 2, 0.001).translate(0, bh * 0.45, 0.0008), scr); // the screen
  for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) own(new RoundedBoxGeometry(W * 0.2, bh * 0.045, 0.003, 2, 0.0012).translate((q - 1) * W * 0.25, bh * (0.32 - r * 0.07), 0.0012), dark); // the keypad
  own(new RoundedBoxGeometry(0.005, bh * 0.22, D * 0.5, 2, 0.002).translate(-W / 2 - 0.0015, bh * 0.62, cz), dark); // the push-to-talk key on the left side
  for (const [x, r, h] of [[-W * 0.22, 0.0075, 0.014], [W * 0.18, 0.0065, 0.012]]) { own(new THREE.CylinderGeometry(r, r, h, 18).translate(x, bh + h / 2, cz), dark); own(new THREE.CylinderGeometry(r * 0.35, r * 0.35, 0.002, 10).translate(x, bh + h + 0.001, cz), mats.foam); } // the volume and channel knobs
  const al = H - bh; own(new THREE.CylinderGeometry(0.0045, 0.006, al, 14).translate(W * 0.18, bh + al / 2, cz - D * 0.12), dark); own(new THREE.SphereGeometry(0.0045, 12, 8).translate(W * 0.18, H, cz - D * 0.12), dark); // the rubber antenna
  own(new RoundedBoxGeometry(W * 0.5, bh * 0.55, 0.004, 2, 0.0015).translate(0, bh * 0.58, -D - 0.002), dark); // the belt clip
}
NEWK.add('walkie'); NEWGEO.walkie = walkieGeo;

NEWK.add('flosser'); NEWGEO.flosser = flosserGeo;

NEWK.add('qtumb'); NEWGEO.qtumb = qtumbGeo;

NEWK.add('mbrush'); NEWGEO.mbrush = mbrushGeo;

NEWK.add('aclock'); NEWGEO.aclock = aclockGeo;

NEWK.add('tool'); NEWGEO.tool = toolGeo;

NEWK.add('smoke'); NEWGEO.smoke = smokeGeo;

NEWK.add('dglass'); NEWGEO.dglass = dglassGeo;

NEWK.add('ktool'); NEWGEO.ktool = ktoolGeo;
/* a roll of tape on the desk: a paper core, the tape wound round it (clear, coloured washi, or brown packing), its free end lifted a little */
function troll2Geo(group, W, D, H) {
  const own = meshIn(group), R = W / 2, w = H, ri = Math.min(R * 0.66, R - 0.006), kind = S.style, cz = -D / 2;
  const tape = kind === 'pack' ? new THREE.MeshStandardMaterial({ color: 0xb98a4e, roughness: 0.35, transparent: true, opacity: 0.92 }) : kind === 'washi' ? new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.8 }) : new THREE.MeshStandardMaterial({ color: 0xe9eef0, roughness: 0.15, transparent: true, opacity: 0.6 });
  const ring = (r0, r1, m) => own(new THREE.LatheGeometry([new THREE.Vector2(r0, 0), new THREE.Vector2(r1, 0), new THREE.Vector2(r1, w), new THREE.Vector2(r0, w), new THREE.Vector2(r0, 0)], 48).translate(0, 0, cz), m);
  ring(ri - 0.003, ri, new THREE.MeshStandardMaterial({ color: 0xc9b38d, roughness: 0.9 })); ring(ri, R, tape); // the core, the tape
  if (kind === 'washi') for (let i = 0; i < 3; i++) own(new THREE.LatheGeometry([new THREE.Vector2(R + 0.0003, w * (0.2 + i * 0.3)), new THREE.Vector2(R + 0.0003, w * (0.3 + i * 0.3))], 48).translate(0, 0, cz), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide })); // its printed stripes
  own(new THREE.BoxGeometry(w, 0.0006, 0.02).translate(0, 0.003, cz + R + 0.008).rotateY(0), tape).position.set(0, 0, 0); // the free end, laid out toward the front
}
DETAIL.troll2 = [MAT_ROW];
/* glue: a liquid-glue bottle with a sponge tip, a glue stick with its twist base and cap, or a wood-glue bottle with a nozzle */
function glueGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, R = W / 2, k = S.style, white = new THREE.MeshStandardMaterial({ color: 0xf3f2ee, roughness: 0.5 });
  if (k === 'stick') { own(new THREE.CylinderGeometry(R, R, H * 0.72, 32).translate(0, H * 0.36, cz), white); own(new THREE.CylinderGeometry(R * 1.02, R * 1.02, H * 0.28, 32).translate(0, H * 0.86, cz), mats.foam); own(new THREE.CylinderGeometry(R * 0.96, R * 0.96, H * 0.06, 32).translate(0, H * 0.03, cz), mats.foam); own(new THREE.BoxGeometry(R * 1.2, H * 0.3, 0.001).translate(0, H * 0.4, cz + R + 0.0003), new THREE.MeshStandardMaterial({ color: 0x2d6fb5, roughness: 0.5 })); } // tube, cap, twist base, label
  else if (k === 'wood') { const bh = H * 0.72; own(new RoundedBoxGeometry(W, bh, D, 3, Math.min(W, D) * 0.3).translate(0, bh / 2, cz), white); own(new THREE.CylinderGeometry(R * 0.4, R * 0.5, H * 0.1, 20).translate(0, bh + H * 0.05, cz), mats.foam); own(new THREE.CylinderGeometry(0.003, R * 0.25, H * 0.18, 16).translate(0, bh + H * 0.19, cz), mats.foam); own(new THREE.BoxGeometry(W * 0.8, bh * 0.45, 0.001).translate(0, bh * 0.45, cz + D / 2 + 0.0003), new THREE.MeshStandardMaterial({ color: 0xc8a050, roughness: 0.6 })); } // squeeze bottle, cap, nozzle, label
  else { const bh = H * 0.7; own(new THREE.CylinderGeometry(R * 0.92, R, bh, 32).translate(0, bh / 2, cz), new THREE.MeshStandardMaterial({ color: 0xeef3f6, roughness: 0.15, transparent: true, opacity: 0.85 })); own(new THREE.CylinderGeometry(R * 0.6, R * 0.92, H * 0.12, 32).translate(0, bh + H * 0.06, cz), mats.foam); own(new THREE.CylinderGeometry(R * 0.5, R * 0.6, H * 0.18, 24).translate(0, bh + H * 0.21, cz), new THREE.MeshStandardMaterial({ color: 0xe8d9a8, roughness: 0.95 })); } // bottle, collar, sponge tip
}
DETAIL.glue = [MAT_ROW];
/* a ruler flat on the desk: clear acrylic with printed millimetre marks, or a square (grid) ruler */
function rulerGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, acr = new THREE.MeshStandardMaterial({ color: 0xeaf3f5, roughness: 0.08, transparent: true, opacity: 0.4 }), ink = new THREE.MeshBasicMaterial({ color: 0x1e1e1e }), sq = S.style === 'sq';
  own(new RoundedBoxGeometry(W, H, D, 2, Math.min(H / 2, 0.003)).translate(0, H / 2, cz), acr);
  const L = W - 0.01, n = Math.round(L * 1000); const geos = [];
  for (let i = 0; i <= n; i++) { const l = i % 10 === 0 ? 0.008 : i % 5 === 0 ? 0.006 : 0.004; geos.push(new THREE.PlaneGeometry(0.0003, l).rotateX(-Math.PI / 2).translate(-L / 2 + i / 1000, H + 0.0002, -l / 2 - 0.001)); }
  own(new THREE.BoxGeometry(W, H * 1.02, 0.003).translate(0, H / 2, -D + 0.0015), mats.foam); // a coloured edge strip
  if (sq) for (let j = 1; j * 0.01 < D - 0.005; j++) { geos.push(new THREE.PlaneGeometry(L, 0.0003).rotateX(-Math.PI / 2).translate(0, H + 0.0002, -j * 0.01)); } // the grid
  if (sq) for (let i = 0; i * 0.01 <= L; i++) geos.push(new THREE.PlaneGeometry(0.0003, D - 0.004).rotateX(-Math.PI / 2).translate(-L / 2 + i * 0.01, H + 0.0002, cz));
  own(mergeGeos(geos.map((g) => g.toNonIndexed())), ink);
}
DETAIL.ruler = [MAT_ROW];
/* a tape measure: a rounded case with the belt clip, the yellow blade out a little with its hook, the lock button on top */
function tmeasGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, dark = new THREE.MeshStandardMaterial({ color: 0x26282b, roughness: 0.7 });
  own(new RoundedBoxGeometry(W, H, D, 4, Math.min(W, H) * 0.3).translate(0, H / 2, cz), mats.foam); own(new THREE.CylinderGeometry(H * 0.32, H * 0.32, W + 0.002, 32).rotateZ(Math.PI / 2).translate(0, H * 0.5, cz), dark); // the case, its round side caps
  own(new THREE.BoxGeometry(0.019, 0.0015, 0.03).translate(0, 0.008, cz - D / 2 - 0.015), new THREE.MeshStandardMaterial({ color: 0xf2c81f, roughness: 0.4 })); own(new THREE.BoxGeometry(0.02, 0.008, 0.0015).translate(0, 0.011, cz - D / 2 - 0.03), mats.metal || dark); // the blade out the front, its hook
  own(new RoundedBoxGeometry(0.014, 0.008, 0.02, 2, 0.003).translate(0, H + 0.002, cz - D * 0.25), dark); own(new THREE.BoxGeometry(0.02, H * 0.6, 0.002).translate(0, H * 0.5, cz + D / 2 + 0.002), mats.metal || dark); // lock, belt clip
}
DETAIL.tmeas = [MAT_ROW];
/* balls, one family: a football (black pentagons), a basketball (black seams), a tennis ball (felt, its white seam), a shuttlecock (cork and a
   feather skirt), a golf ball (dimples), a ping-pong ball, a bowling ball (three finger holes). Patterns are painted once onto a sphere map:
   the white of the map takes the product colour, so a picked colour shows */
const BALL_TEX = {};
function ballTex(kind) {
  if (BALL_TEX[kind]) return BALL_TEX[kind];
  const w = kind === 'golf' ? 512 : 1024, h = w / 2, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), px = im.data;
  const ico = [], t = (1 + Math.sqrt(5)) / 2; for (const [a, b] of [[1, t], [-1, t], [1, -t], [-1, -t]]) ico.push(new V3(0, a, b), new V3(a, b, 0), new V3(b, 0, a)); ico.forEach((v) => v.normalize());
  const fib = []; if (kind === 'golf') { const n = 360; for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5)); fib.push(new V3(Math.cos(a) * r, y, Math.sin(a) * r)); } }
  const d = new V3(), up = new V3(0, 1, 0), e1 = new V3(), e2 = new V3();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const lon = (i / w) * Math.PI * 2, lat = Math.PI / 2 - (j / h) * Math.PI; d.set(-Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)); // as three.js wraps a sphere's uv
    let v = 255;
    if (kind === 'soccer') { let best = -2, bi = 0; for (let k = 0; k < 12; k++) { const q = ico[k].dot(d); if (q > best) { best = q; bi = k; } } const ang = Math.acos(Math.min(1, best)), c0 = ico[bi];
      e1.crossVectors(Math.abs(c0.y) > 0.9 ? new V3(1, 0, 0) : up, c0).normalize(); e2.crossVectors(c0, e1); const th = Math.atan2(d.dot(e2), d.dot(e1)) + 10, sec = (2 * Math.PI) / 5, a = ((th % sec) + sec) % sec - sec / 2, R = 0.37 * Math.cos(Math.PI / 5) / Math.cos(a);
      if (ang < R) v = 30; } // the black pentagons
    else if (kind === 'basket') { const lw = 0.012; if (Math.abs(d.y) < lw || Math.abs(d.x) < lw || Math.abs(Math.abs(d.x) - 0.62 * (1 - 0.62 * d.y * d.y)) < lw * 1.1) v = 25; else v = 225 + ((i * 7 + j * 13) % 5) * 6; } // the seams: two great circles and the two curved ones; a pebbled grain
    else if (kind === 'golf') { let best = -2; for (const f of fib) { const q = f.dot(d); if (q > best) best = q; } const ang = Math.acos(Math.min(1, best)); v = ang < 0.085 ? 200 + ang * 500 : 250; } // the dimples, a shade darker
    const o = (j * w + i) * 4; px[o] = px[o + 1] = px[o + 2] = v; px[o + 3] = 255; }
  g.putImageData(im, 0, 0); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return (BALL_TEX[kind] = tx);
}
function sportBallGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = S.style || 'soccer', dark = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.5 });
  const body = (o) => new THREE.MeshPhysicalMaterial({ color: mats.foam.color, roughness: 0.6, ...o });
  if (st === 'shuttle') { // a cork base, a band, sixteen feathers flaring up into a skirt
    const cr = Math.min(W, D) * 0.2, cork = new THREE.MeshStandardMaterial({ color: 0xd9c7a4, roughness: 0.9 }), fm = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.7, side: THREE.DoubleSide });
    own(new THREE.SphereGeometry(cr, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(0, cr, cz), cork); own(new THREE.CylinderGeometry(cr, cr, cr * 0.7, 32).translate(0, cr + cr * 0.35, cz), cork);
    own(new THREE.CylinderGeometry(cr * 1.03, cr * 1.03, cr * 0.4, 32, 1, true).translate(0, cr * 1.5, cz), new THREE.MeshStandardMaterial({ color: 0x1d5fbf, roughness: 0.6, side: THREE.DoubleSide }));
    const y0 = cr * 1.7, y1 = H, r1 = W / 2; own(new THREE.CylinderGeometry(r1, cr * 0.95, y1 - y0, 32, 1, true).translate(0, (y0 + y1) / 2, cz), fm); // the skirt
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; own(rodGeo(new V3(Math.cos(a) * cr * 0.95, y0, cz + Math.sin(a) * cr * 0.95), new V3(Math.cos(a) * r1, y1, cz + Math.sin(a) * r1), 0.0008), fm); } // the quills
    for (const f of [0.35, 0.62]) { const y = y0 + (y1 - y0) * f, r = cr * 0.95 + (r1 - cr * 0.95) * f; own(new THREE.TorusGeometry(r, 0.0006, 4, 40).rotateX(Math.PI / 2).translate(0, y, cz), dark); } // the two threads round the skirt
    return; }
  const r = Math.min(W, D, H) / 2, cy = H / 2, sph = new THREE.SphereGeometry(r, 64, 40).translate(0, cy, cz);
  if (st === 'soccer') own(sph, body({ map: ballTex('soccer'), roughness: 0.45, clearcoat: 0.4 }));
  else if (st === 'basket') own(sph, body({ map: ballTex('basket'), roughness: 0.85 }));
  else if (st === 'golf') own(sph, body({ map: ballTex('golf'), roughness: 0.35, clearcoat: 0.6 }));
  else if (st === 'baseball') { own(sph, new THREE.MeshStandardMaterial({ color: 0xf6f3ea, roughness: 0.75 })); /* white leather, the red double-stitched seam round it (the same figure-eight path as a tennis ball's) */
    const path = (u) => new V3(Math.cos(u) + 0.38 * Math.cos(3 * u), Math.sin(u) - 0.38 * Math.sin(3 * u), 0.95 * Math.sin(2 * u)).normalize(), red = new THREE.MeshStandardMaterial({ color: 0xc8202a, roughness: 0.7 }), n = 108;
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 160 }, (_, i) => path((i / 160) * Math.PI * 2).multiplyScalar(r * 0.998).add(new V3(0, cy, cz))), true), 200, r * 0.012, 4, true), new THREE.MeshStandardMaterial({ color: 0xd9d4c6, roughness: 0.8 })); // the seam groove
    for (let i = 0; i < n; i++) { const u = (i / n) * Math.PI * 2, p = path(u), t = path(u + 0.01).sub(p).normalize(), b = new V3().crossVectors(p, t).normalize();
      for (const sd of [-1, 1]) { const a0 = p.clone().addScaledVector(b, sd * 0.03).normalize().multiplyScalar(r * 1.001), a1 = p.clone().addScaledVector(b, sd * 0.11).addScaledVector(t, 0.035).normalize().multiplyScalar(r * 1.004); own(rodGeo(a0.add(new V3(0, cy, cz)), a1.add(new V3(0, cy, cz)), r * 0.016, 4), red); } } } // the stitches, slanting off either side of it
  else if (st === 'tennis') { own(sph, body({ roughness: 1, sheen: 1, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xffffff) })); // felt, and its seam: a white band running round the ball like a baseball's
    const pts = []; for (let i = 0; i <= 160; i++) { const t2 = (i / 160) * Math.PI * 2, p = new V3(Math.cos(t2) + 0.38 * Math.cos(3 * t2), Math.sin(t2) - 0.38 * Math.sin(3 * t2), 0.95 * Math.sin(2 * t2)).normalize().multiplyScalar(r * 1.002); pts.push(p.add(new V3(0, cy, cz))); }
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 200, r * 0.035, 6, true), new THREE.MeshStandardMaterial({ color: 0xf4f3ee, roughness: 0.8 })); }
  else if (st === 'bowl') { own(sph, body({ roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 })); // a polished ball, three finger holes on top toward the hand
    for (const [x, z, hr] of [[-0.012, -0.03, 0.0105], [0.012, -0.03, 0.0105], [0, 0.035, 0.0125]]) { const n = new V3(x, 1, z).normalize(), p = n.clone().multiplyScalar(r - 0.02).add(new V3(0, cy, cz)), m = own(new THREE.CylinderGeometry(hr, hr, 0.04, 20), dark); m.position.copy(p); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), n); } }
  else own(sph, body({ roughness: 0.3, clearcoat: 0.3 })); // a ping-pong ball
}
DETAIL.ball = [];
const ballCol = () => ({ soccer: '#f4f4f2', tennis: '#d6e53c', shuttle: '#fbfbf8', golf: '#f7f7f5', ping: '#fbfbf8' }[S.style || 'soccer'] || null); // its own colour until one is picked; a basketball and a bowling ball start in the product orange
/* a ten-pin bowling lane: the approach with its dots, the foul line, the wooden lane with its target arrows, gutters on both sides, the pin deck
   with ten pins in their triangle, the pit and the masking unit behind; the person stands on the approach */
function bowlaneGeo(group, W, D, H) {
  const own = meshIn(group), lw = 1.054, gw = 0.24, ap = 4.6, LL = Math.min(18.29, D - ap - 1.2), z0 = -ap, zp = z0 - LL, wood = new THREE.MeshStandardMaterial({ color: 0xdcb784, roughness: 0.25, metalness: 0.0 }), wood2 = new THREE.MeshStandardMaterial({ color: 0xcfa775, roughness: 0.3 }), blk = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.6 });
  own(new THREE.BoxGeometry(W, 0.02, ap).translate(0, 0.01, -ap / 2), wood2); // the approach
  for (const [dz, n] of [[-0.3, 7], [-1.8, 7]]) for (let i = 0; i < n; i++) own(new THREE.CylinderGeometry(0.008, 0.008, 0.002, 12).translate((i - (n - 1) / 2) * 0.127, 0.021, dz), blk); // its dots
  own(new THREE.BoxGeometry(lw + 2 * gw, 0.003, 0.012).translate(0, 0.021, z0), new THREE.MeshStandardMaterial({ color: 0xc62828 })); // the foul line
  own(new THREE.BoxGeometry(lw, 0.02, LL).translate(0, 0.01, z0 - LL / 2), wood); // the lane
  for (let i = 0; i < 39; i++) own(new THREE.BoxGeometry(0.001, 0.0005, LL).translate(-lw / 2 + (i + 0.5) * lw / 39, 0.0203, z0 - LL / 2), wood2); // its boards
  for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.135, z = z0 - 4.3 - Math.abs(i - 3) * 0.15, s = new THREE.Shape(); s.moveTo(0, 0.08); s.lineTo(0.022, -0.04); s.lineTo(-0.022, -0.04); s.closePath(); own(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(x, 0.0206, z), blk); } // the target arrows
  for (const sx of [-1, 1]) { const x = sx * (lw / 2 + gw / 2); const gs = new THREE.CylinderGeometry(gw / 2, gw / 2, LL, 24, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI).translate(x, gw / 2 - 0.03, z0 - LL / 2); own(gs, new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.35, metalness: 0.4, side: THREE.DoubleSide })); // the gutters, a half pipe each
    own(new THREE.BoxGeometry(0.08, 0.06, LL + 1.0).translate(sx * (lw / 2 + gw + 0.04), 0.03, z0 - (LL + 1.0) / 2), mats.foam); } // the cappings either side, in the product colour
  own(new THREE.BoxGeometry(lw, 0.02, 0.9).translate(0, 0.01, zp - 0.45), wood); // the pin deck
  const pinG = (() => { const p = []; const prof = [[0, 0], [0.026, 0], [0.042, 0.03], [0.0605, 0.114], [0.054, 0.18], [0.03, 0.25], [0.0225, 0.27], [0.027, 0.31], [0.032, 0.34], [0.026, 0.37], [0.012, 0.381], [0, 0.381]]; for (const [x, y] of prof) p.push(new THREE.Vector2(x, y)); return new THREE.LatheGeometry(p, 28); })();
  const pinM = new THREE.MeshStandardMaterial({ color: 0xf8f7f3, roughness: 0.25 }), red = new THREE.MeshStandardMaterial({ color: 0xc62828, roughness: 0.4 });
  const row = [[0], [-0.5, 0.5], [-1, 0, 1], [-1.5, -0.5, 0.5, 1.5]]; row.forEach((xs, k) => xs.forEach((u) => { const x = u * 0.3048, z = zp - 0.12 - k * 0.264; own(pinG.clone().translate(x, 0.02, z), pinM); for (const y of [0.262, 0.285]) own(new THREE.CylinderGeometry(0.0236, 0.0236, 0.008, 20).translate(x, 0.02 + y, z), red); })); // ten pins, 12 in apart, two red stripes round each neck
  own(new THREE.BoxGeometry(lw + 2 * gw, 0.3, 0.5).translate(0, -0.13, zp - 1.15), blk); // the pit
  own(new THREE.BoxGeometry(lw + 2 * gw + 0.2, Math.max(0.4, H - 0.9), 0.08).translate(0, 0.9 + Math.max(0.4, H - 0.9) / 2, zp - 0.6), mats.foam); // the masking unit hanging over the deck
  own(new THREE.BoxGeometry(lw + 2 * gw + 0.2, H, 0.1).translate(0, H / 2, zp - 1.45), blk); // the back wall
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.06, Math.max(0.4, H - 0.9), 0.9).translate(sx * ((lw + 2 * gw + 0.2) / 2 - 0.03), 0.9 + Math.max(0.4, H - 0.9) / 2, zp - 1.0), blk); // the housing cheeks: the masking unit hangs between them, tied back to the wall
}
DETAIL.bowlane = [];
Object.assign(NEWGEO, { ball: sportBallGeo, bowlane: bowlaneGeo });
/* sport fields: flat painted planes (offset so their lines never flicker into the grass), the real markings to scale */
const fieldMat = (c, off) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
const withWhite = (f) => { const keep = mats.foam; mats.foam = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.45 }); try { f(); } finally { mats.foam = keep; } }; // goals and posts drawn white whatever the product colour
function fieldLines(own, y, off) { const white = new THREE.MeshBasicMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off }), w = 0.1;
  return { L: (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0); own(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2).rotateY(Math.atan2(x1 - x0, z1 - z0)).translate((x0 + x1) / 2, y, (z0 + z1) / 2), white); },
    arc: (x, z, r, a0, a1) => own(new THREE.RingGeometry(r - w / 2, r + w / 2, 72, 1, a0, a1 - a0).rotateX(-Math.PI / 2).translate(x, y, z), white),
    dot: (x, z, r) => own(new THREE.CircleGeometry(r, 24).rotateX(-Math.PI / 2).translate(x, y, z), white) }; }
function pitchGeo(group, W, D, H) { // a football pitch (105 x 68 m): mown stripes, the markings, a goal at each end, the ball on the centre spot
  const own = meshIn(group), cz = -D / 2, k = Math.min(W / 105, D / 68), run = 4;
  own(new THREE.PlaneGeometry(W + 2 * run, D + 2 * run).rotateX(-Math.PI / 2).translate(0, 0.004, cz), fieldMat(0x3f8a4a, -1));
  const n = 18, sw = W / n; for (let i = 0; i < n; i++) own(new THREE.PlaneGeometry(sw, D).rotateX(-Math.PI / 2).translate(-W / 2 + sw * (i + 0.5), 0.006, cz), fieldMat(i % 2 ? 0x4c9a55 : 0x438f4d, -2)); // mowing stripes
  const { L, arc, dot } = fieldLines(own, 0.008, -4), x0 = -W / 2, x1 = W / 2, z0 = 0, z1 = -D;
  L(x0, z0, x1, z0); L(x0, z1, x1, z1); L(x0, z0, x0, z1); L(x1, z0, x1, z1); L(0, z0, 0, z1); arc(0, cz, 9.15 * k, 0, Math.PI * 2); dot(0, cz, 0.15);
  for (const s of [-1, 1]) { const gx = s * W / 2, pa = 16.5 * k, pw = 40.32 * k / 2, ga = 5.5 * k, gw = 18.32 * k / 2, ps = gx - s * 11 * k;
    L(gx, cz - pw, gx - s * pa, cz - pw); L(gx, cz + pw, gx - s * pa, cz + pw); L(gx - s * pa, cz - pw, gx - s * pa, cz + pw); // the penalty area
    L(gx, cz - gw, gx - s * ga, cz - gw); L(gx, cz + gw, gx - s * ga, cz + gw); L(gx - s * ga, cz - gw, gx - s * ga, cz + gw); dot(ps, cz, 0.12); // the goal area, the penalty spot
    const t = Math.acos(Math.min(1, (pa - 11 * k) / (9.15 * k))); arc(ps, cz, 9.15 * k, s > 0 ? Math.PI - t : -t, s > 0 ? Math.PI + t : t); // the arc outside the box
    for (const zc of [z0, z1]) { const a = s > 0 ? (zc === z0 ? Math.PI / 2 : Math.PI) : (zc === z0 ? 0 : -Math.PI / 2); arc(gx, zc, 1, a, a + Math.PI / 2); } // the corner arcs
    const g = new THREE.Group(); withWhite(() => goalGeo(g, 7.32, 2.0, 2.44)); g.rotation.y = s * -Math.PI / 2; g.position.set(gx, 0, cz); group.add(g); } // a goal on each goal line, the net behind it
  own(new THREE.SphereGeometry(0.11, 32, 20).translate(0, 0.11, cz), new THREE.MeshStandardMaterial({ map: ballTex('soccer'), roughness: 0.45 }));
}
function bcourtGeo(group, W, D, H) { // a basketball court (28 x 15 m): wood, the keys painted in the product colour, three-point lines, a hoop at each end
  const own = meshIn(group), cz = -D / 2, k = Math.min(W / 28, D / 15), run = 2;
  own(new THREE.PlaneGeometry(W + 2 * run, D + 2 * run).rotateX(-Math.PI / 2).translate(0, 0.004, cz), fieldMat(0x6b7280, -1));
  own(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2).translate(0, 0.006, cz), fieldMat(0xd9b07c, -2));
  const key = mats.foam.clone(); key.color = mats.foam.color; key.polygonOffset = true; key.polygonOffsetFactor = -3; key.polygonOffsetUnits = -3;
  const { L, arc } = fieldLines(own, 0.008, -5), x0 = -W / 2, x1 = W / 2;
  L(x0, 0, x1, 0); L(x0, -D, x1, -D); L(x0, 0, x0, -D); L(x1, 0, x1, -D); L(0, 0, 0, -D); arc(0, cz, 1.8 * k, 0, Math.PI * 2);
  for (const s of [-1, 1]) { const bx = s * W / 2, hc = bx - s * 1.575 * k, kl = 5.8 * k, kw = 4.9 * k / 2;
    own(new THREE.PlaneGeometry(kl, 2 * kw).rotateX(-Math.PI / 2).translate(bx - s * kl / 2, 0.007, cz), key); // the key
    L(bx, cz - kw, bx - s * kl, cz - kw); L(bx, cz + kw, bx - s * kl, cz + kw); L(bx - s * kl, cz - kw, bx - s * kl, cz + kw); arc(bx - s * kl, cz, 1.8 * k, 0, Math.PI * 2); // its lines, the free-throw circle
    const r3 = 6.75 * k, sz = D / 2 - 0.9 * k, t = Math.asin(Math.min(1, sz / r3)), xs = hc - s * r3 * Math.cos(t);
    L(bx, cz - sz, xs, cz - sz); L(bx, cz + sz, xs, cz + sz); arc(hc, cz, r3, s > 0 ? Math.PI - t : -t, s > 0 ? Math.PI + t : t); // the three-point line
    const g = new THREE.Group(); hoopGeo(g, 1.8, 2.3, 3.95); g.rotation.y = s * -Math.PI / 2; g.position.set(bx - s * (1.2 * k - 0.61), 0, cz); group.add(g); } // the board 1.2 m in from the baseline
}
function bdcourtGeo(group, W, D, H) { // a badminton court (6.1 x 13.4 m, doubles): the lines, posts and a net 1.55 m at the posts
  const own = meshIn(group), cz = -D / 2, run = 2;
  own(new THREE.PlaneGeometry(W + 2 * run, D + 2 * run).rotateX(-Math.PI / 2).translate(0, 0.004, cz), fieldMat(0x6b7280, -1));
  const court = mats.foam.clone(); court.color = mats.foam.color; court.polygonOffset = true; court.polygonOffsetFactor = -2; court.polygonOffsetUnits = -2;
  own(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2).translate(0, 0.006, cz), court);
  const { L } = fieldLines(own, 0.008, -4), x0 = -W / 2, x1 = W / 2, si = W / 2 - 0.46 * (W / 6.1), sv = 1.98 * (D / 13.4), lb = 0.76 * (D / 13.4);
  L(x0, 0, x1, 0); L(x0, -D, x1, -D); L(x0, 0, x0, -D); L(x1, 0, x1, -D); L(-si, 0, -si, -D); L(si, 0, si, -D); L(x0, cz - sv, x1, cz - sv); L(x0, cz + sv, x1, cz + sv); L(x0, -lb, x1, -lb); L(x0, -D + lb, x1, -D + lb); L(0, 0, 0, cz + sv); L(0, -D, 0, cz - sv);
  for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.02, 0.02, H, 10).translate(sx * (W / 2 + 0.05), H / 2, cz), new THREE.MeshStandardMaterial({ color: 0x2a2b2e }));
  own(new THREE.PlaneGeometry(W + 0.1, 0.76).translate(0, H - 0.38, cz), new THREE.MeshStandardMaterial({ color: 0x1b1c1f, transparent: true, opacity: 0.45, side: THREE.DoubleSide })); own(new THREE.BoxGeometry(W + 0.1, 0.04, 0.01).translate(0, H - 0.02, cz), new THREE.MeshBasicMaterial({ color: 0xffffff })); // the net and its white tape
}
DETAIL.pitch = []; DETAIL.bcourt = []; DETAIL.bdcourt = [];
Object.assign(NEWGEO, { pitch: pitchGeo, bcourt: bcourtGeo, bdcourt: bdcourtGeo });
/* a golf club (an iron) stood on its sole, the hand on the grip's top like a cane; a golf ball on the ground in front of its face */
function golfclubGeo(group, W, D, H) { /* an iron at address: the sole flat on the turf out in front, the shaft leaning up toward the hands in front of the left
     thigh at its 62° lie, the face square to the ball, which sits just ahead of it toward the target (the player's left, -x here); a 37-inch 7-iron */
  const own = meshIn(group), steel = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.85, roughness: 0.25 }), grip = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.85 });
  const top = new V3(-0.04, H - 0.014, -0.05), heel = new V3(0, 0.032, -D + 0.09), u = heel.clone().sub(top).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, -1, 0), u);
  const seg = (a, len, r0, r1, m, segs = 14) => { const g = new THREE.CylinderGeometry(r0, r1, len, segs); g.applyQuaternion(q); const c = a.clone().addScaledVector(u, len / 2); g.translate(c.x, c.y, c.z); return own(g, m); }; /* r0 at the top end, r1 down the shaft */
  const L = top.distanceTo(heel);
  seg(top, L - 0.05, 0.0062, 0.0045, steel); seg(top, 0.27, 0.0125, 0.0088, grip); own(new THREE.SphereGeometry(0.0125, 14, 8).translate(top.x, top.y, top.z), grip); /* the shaft, the grip and its cap */
  seg(heel.clone().addScaledVector(u, -0.07), 0.075, 0.0062, 0.0085, steel); /* the hosel */
  const bl = Math.min(W, 0.08), head = new RoundedBoxGeometry(0.02, 0.046, bl, 3, 0.006); head.translate(0, 0.023, -bl / 2 + 0.006); head.rotateZ(-0.3); head.translate(heel.x + 0.004, 0, heel.z); own(head, steel); /* the blade along the line out from the player, its face lofted toward the target */
  own(new THREE.SphereGeometry(0.0214, 32, 20).translate(heel.x - 0.032, 0.0214, heel.z - bl / 2 + 0.004), new THREE.MeshStandardMaterial({ map: ballTex('golf'), roughness: 0.4 })); /* the ball, just ahead of the face */
  group.userData.grip = { p: top.clone().addScaledVector(u, 0.045), ax: u, r: 0.0115, two: 0.115, topL: true }; /* the left hand at the top of the grip, the right under it */
}
/* an ice-hockey stick leant forward, its blade flat on the ice in front, a puck by the blade; the hand on the shaft's top */
function hstickGeo(group, W, D, H) { // held low in both hands like a player ready for the pass: the top end by the left hip, the stick down across the body to the blade flat on the ice, out front to one side
  const own = meshIn(group), top = new V3(-0.14, H, -0.2), heel = new V3(0.22, 0.03, -D + 0.28), shaft = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.5 }), { color: mats.foam.color }), tape = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.9 }), cap0 = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.9 });
  const u = heel.clone().sub(top), L = u.length(); u.normalize(); const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), u);
  /* one piece, as composite sticks are: the shaft sweeps down, bends at the heel and runs on as the flat blade along the same line, its toe hooked a little to the forehand */
  const uh = new V3(u.x, 0, u.z).normalize(), n = new V3(uh.z, 0, -uh.x), bl = Math.min(W, 0.32), hb = 0.036, tK = (hb - top.y) / u.y, K = top.clone().addScaledVector(u, tK); // K: where the shaft line meets the blade's mid-height
  const B = K.clone().addScaledVector(u, -0.09), C = K.clone().addScaledVector(uh, 0.07), toe = K.clone().addScaledVector(uh, bl), hook = (f) => n.clone().multiplyScalar(0.022 * f * f);
  const path = new THREE.CurvePath(); path.add(new THREE.LineCurve3(top, B)); path.add(new THREE.QuadraticBezierCurve3(B, K, C)); path.add(new THREE.CatmullRomCurve3([C, C.clone().lerp(toe, 0.5).add(hook(0.5)), toe.clone().add(hook(1))]));
  const lens = path.getCurveLengths(), Lt = lens[lens.length - 1], sB = lens[0], sC = lens[1], N = 120, R = 12, pos = [], idx = [];
  for (let i = 0; i <= N; i++) { const t = i / N, sAt = t * Lt, P = path.getPointAt(t), T = path.getTangentAt(t).normalize(), b = new V3().crossVectors(T, n).normalize(), f = clamp((sAt - sB) / (sC - sB), 0, 1), e = f * f * (3 - 2 * f);
    const tw = (0.022 + (0.012 - 0.022) * e) / 2, th = (0.03 + (0.075 - 0.03) * e) / 2, tip = sAt > Lt - 0.03 ? Math.sqrt(Math.max(0.25, 1 - ((sAt - (Lt - 0.03)) / 0.03) ** 2)) : 1; // the section: shaft 30 x 22 mm, easing to the blade's 75 x 12 mm, the toe rounded
    for (let r = 0; r < R; r++) { const a = (r / R) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), sx = Math.sign(c) * Math.abs(c) ** 0.4, sy = Math.sign(sn) * Math.abs(sn) ** 0.4; pos.push(...P.clone().addScaledVector(n, sx * tw).addScaledVector(b, sy * th * (sy < 0 ? 1 : tip)).toArray()); } }
  for (let i = 0; i < N; i++) for (let r = 0; r < R; r++) { const a = i * R + r, b2 = i * R + ((r + 1) % R), c2 = a + R, d2 = b2 + R; idx.push(a, c2, b2, b2, c2, d2); }
  const cap = (i0, flip) => { const c0 = pos.length / 3; let cx = 0, cy = 0, cz2 = 0; for (let r = 0; r < R; r++) { cx += pos[(i0 + r) * 3]; cy += pos[(i0 + r) * 3 + 1]; cz2 += pos[(i0 + r) * 3 + 2]; } pos.push(cx / R, cy / R, cz2 / R); for (let r = 0; r < R; r++) { const a = i0 + r, b2 = i0 + ((r + 1) % R); flip ? idx.push(c0, b2, a) : idx.push(c0, a, b2); } };
  cap(0, false); cap(N * R, true);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setIndex(idx); sg.computeVertexNormals(); own(sg, shaft); // the stick
  const capG = new RoundedBoxGeometry(0.034, 0.12, 0.026, 2, 0.006); capG.applyQuaternion(q); const cp = top.clone().addScaledVector(u, 0.06); capG.translate(cp.x, cp.y, cp.z); own(capG, cap0); // the white taped knob at its top
  const bt = K.clone().addScaledVector(uh, bl * 0.45).add(hook(0.45)); { const tg = new THREE.BoxGeometry(bl * 0.5, 0.05, 0.0135); tg.rotateY(Math.atan2(-uh.z, uh.x)); tg.translate(bt.x, hb, bt.z); own(tg, tape); } // black tape round the blade's middle
  const pk = K.clone().addScaledVector(uh, bl * 0.55).addScaledVector(n, 0.07); own(new THREE.CylinderGeometry(0.038, 0.038, 0.025, 28).translate(pk.x, 0.0125, pk.z), new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.6 })); // the puck on the forehand
  group.userData.grip = { p: top.clone().addScaledVector(u, 0.05), ax: u, r: 0.014, two: 0.55 * L, topL: true }; // a right shot: the left hand on the knob by the left hip, the right hand 40% down the shaft
}
function puckGeo(group, W, D, H) { meshIn(group)(new THREE.CylinderGeometry(W / 2, W / 2, H, 32).translate(0, H / 2, -D / 2), new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.6 })); }
/* an ice rink (60 x 30 m, corners 8.5 m): the ice, its boards, red centre and goal lines, blue lines, face-off circles and a goal at each end */
function rinkGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, R = Math.min(8.5, W / 4, D / 3), sh = (inset) => { const s = new THREE.Shape(), a = W / 2 - inset, b = D / 2 - inset, r = R - inset; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };
  own(new THREE.ShapeGeometry(sh(0), 24).rotateX(-Math.PI / 2).translate(0, 0.005, cz), fieldMat(0xeef4f8, -2)); // the ice
  const ring = sh(-0.12); ring.holes.push(new THREE.Path(sh(0).getPoints(48).reverse()));
  own(new THREE.ExtrudeGeometry(ring, { depth: 1.07, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, 0, cz), new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.5 })); // the boards
  const kick = sh(-0.13); kick.holes.push(new THREE.Path(sh(-0.005).getPoints(48).reverse())); own(new THREE.ExtrudeGeometry(kick, { depth: 0.2, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, 0, cz), new THREE.MeshStandardMaterial({ color: 0xe8c22a, roughness: 0.6 })); // the yellow kick plate
  const red = fieldMat(0xd12a2a, -4), blue = fieldMat(0x2a55c4, -4), band = (x, w, m) => own(new THREE.PlaneGeometry(w, D - 0.4).rotateX(-Math.PI / 2).translate(x, 0.007, cz), m), circ = (x, z, r, m, t = 0.05) => own(new THREE.RingGeometry(r - t, r + t, 64).rotateX(-Math.PI / 2).translate(x, 0.008, z), m);
  band(0, 0.3, red); for (const s of [-1, 1]) { band(s * 7.62 * (W / 60), 0.3, blue); const gx = s * (W / 2 - 4); own(new THREE.PlaneGeometry(0.05, D - 2 * Math.max(0, R - Math.sqrt(Math.max(0, R * R - (R - 4) ** 2)))).rotateX(-Math.PI / 2).translate(gx, 0.007, cz), red); // the goal line, its ends cut by the rounded corners
    for (const dz of [-1, 1]) circ(s * (W / 2 - 10), cz + dz * 6.7, 4.5, red); own(new THREE.CircleGeometry(1.8, 32, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(gx, 0.008, cz), fieldMat(0x8fb4e8, -5)); // the face-off circles, the crease
    const gm = new THREE.MeshStandardMaterial({ color: 0xd12a2a, roughness: 0.4 }), g = new THREE.Group(), o = meshIn(g); for (const dz of [-0.915, 0.915]) o(new THREE.CylinderGeometry(0.03, 0.03, 1.22, 12).translate(0, 0.61, dz), gm); o(new THREE.CylinderGeometry(0.03, 0.03, 1.83, 12).rotateX(Math.PI / 2).translate(0, 1.22, 0), gm);
    o(new THREE.BoxGeometry(1.0, 1.22, 1.83).translate(s * 0.5, 0.61, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, side: THREE.DoubleSide })); g.position.set(gx, 0, cz); group.add(g); } // the goal and its net
  circ(0, cz, 4.5, blue); own(new THREE.CircleGeometry(0.3, 20).rotateX(-Math.PI / 2).translate(0, 0.009, cz), blue);
}
function greenGeo(group, W, D, H) { // a putting green: the fringe, the green, a hole with its flagstick, a ball rolling up to it
  const own = meshIn(group), cz = -D / 2, e = (sx, sz, y, c, o) => own(new THREE.CircleGeometry(0.5, 64).scale(sx, sz, 1).rotateX(-Math.PI / 2).translate(0, y, cz), fieldMat(c, o));
  e(W, D, 0.004, 0x5f9a4f, -1); e(W * 0.86, D * 0.86, 0.006, 0x77b55e, -2);
  const hx = W * 0.12, hz = cz - D * 0.1; own(new THREE.CircleGeometry(0.054, 32).rotateX(-Math.PI / 2).translate(hx, 0.008, hz), fieldMat(0x1b1c1a, -4)); // the hole, 108 mm
  own(new THREE.CylinderGeometry(0.0065, 0.0065, H, 10).translate(hx, H / 2, hz), new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.5 })); // the flagstick
  const fl = new THREE.BufferGeometry().setFromPoints([new V3(0, 0, 0), new V3(0.5, -0.17, 0), new V3(0, -0.34, 0)]); fl.computeVertexNormals(); own(fl.translate(hx + 0.006, H - 0.02, hz), Object.assign(mats.foam.clone(), { side: THREE.DoubleSide })); // the flag
  own(new THREE.SphereGeometry(0.0214, 24, 16).translate(hx - 1.2, 0.0254, hz + 0.9), new THREE.MeshStandardMaterial({ map: ballTex('golf'), roughness: 0.4 }));
}
/* an athletics track: the IAAF 400 m standard oval, 84.39 m straights and 36.5 m inner radius, eight 1.22 m lanes in red polyurethane round a grass infield,
   the white lane lines, the raised inner kerb, the finish line at the end of the home straight with the lane numbers, a row of hurdles on the back straight */
function trackGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, L = 84.39, r0 = 36.5, lw = 1.22, n = 8, rO = r0 + n * lw;
  const stad = (r) => { const s = new THREE.Shape(); s.moveTo(-L / 2, -r); s.lineTo(L / 2, -r); s.absarc(L / 2, 0, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-L / 2, r); s.absarc(-L / 2, 0, r, Math.PI / 2, Math.PI * 1.5, false); return s; };
  const band = (ra, rb, y, m) => { const s = stad(rb); s.holes.push(new THREE.Path(stad(ra).getPoints(96).reverse())); own(new THREE.ShapeGeometry(s, 96).rotateX(-Math.PI / 2).translate(0, y, cz), m); };
  own(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2).translate(0, 0.002, cz), fieldMat(0x9a4a36, -1)); // the apron round it, the same red
  own(new THREE.ShapeGeometry(stad(r0 - 0.3), 96).rotateX(-Math.PI / 2).translate(0, 0.004, cz), fieldMat(0x5f9e4c, -2)); // the infield grass
  band(r0 - 0.3, rO + 0.5, 0.004, fieldMat(0xb5482f, -2)); // the lanes
  const wl = fieldMat(0xffffff, -4); for (let i = 1; i <= n; i++) band(r0 + i * lw - 0.025, r0 + i * lw + 0.025, 0.006, wl); // the lane lines, 50 mm
  { const s = stad(r0 + 0.05); s.holes.push(new THREE.Path(stad(r0 - 0.0).getPoints(96).reverse())); own(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 96 }).rotateX(-Math.PI / 2).translate(0, 0, cz), new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.4, metalness: 0.3 })); } // the raised inner kerb, 50 mm
  const fx = L / 2 - 0.5; own(new THREE.PlaneGeometry(0.05, rO - r0).rotateX(-Math.PI / 2).translate(fx, 0.007, cz + (r0 + rO) / 2), wl); // the finish line across the home straight
  for (let i = 1; i <= n; i++) { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = '700 110px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i), 64, 70); const t = new THREE.CanvasTexture(c);
    own(new THREE.PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2).rotateY(Math.PI / 2).translate(fx - 1.5, 0.007, cz + r0 + (i - 0.5) * lw), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); } // the lane numbers before the line
  const hw = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.5 }), hb = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.5 }), hh = 1.067;
  for (let i = 0; i < n; i++) { const z = cz - r0 - (i + 0.5) * lw, x = 0, g = new THREE.Group(), o = meshIn(g); g.position.set(x, 0, z); group.add(g); // a hurdle in each lane of the back straight, the 110 m height
    for (const sz of [-0.55, 0.55]) { o(new THREE.BoxGeometry(0.03, hh - 0.07, 0.03).translate(-0.02, (hh - 0.07) / 2, sz), hw); o(new THREE.BoxGeometry(0.7, 0.03, 0.04).translate(-0.33, 0.015, sz), hw); }
    o(new THREE.BoxGeometry(0.02, 0.07, 1.18).translate(0, hh - 0.035, 0), hb); o(new THREE.BoxGeometry(0.021, 0.07 / 3, 1.18).translate(0, hh - 0.035, 0), hw); }
  for (let i = 0; i < n; i++) { const g = new THREE.Group(), o = meshIn(g); g.position.set(-L / 2 + 10, 0, cz + r0 + (i + 0.5) * lw); group.add(g); // the starting blocks on the home straight
    o(new THREE.BoxGeometry(0.75, 0.025, 0.06).translate(0, 0.0125, 0), mats.metal); for (const [dx, dz] of [[-0.1, -0.1], [0.2, 0.1]]) { o(new THREE.BoxGeometry(0.08, 0.14, 0.13).rotateZ(0.8).translate(dx, 0.07, dz), hb); } }
}
/* a weight bench, lain on: 'wbenchF' a flat bench, one long pad; 'wbenchA' an adjustable bench, a short seat and a back pad hinged behind it, raised on a
   ladder rack (0 to 85 degrees). W: the feet's spread, D: the length, H: the pad's top. The head end at the back (-z), the foot end at the front (z 0) */
const WB = { pad: 0.3, pt: 0.065, seat: 0.4 };
const wbenchA = () => (S.look === 'wbenchA' ? deg(clamp(+(dv('back') ?? 30), 0, 85)) : 0);
function wbenchGeo(group, W, D, H) {
  const own = meshIn(group), steel = new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.45, metalness: 0.6 }), rub = darkM(), F = finM(mats.foamDS || mats.foam), board = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.8 });
  const adj = S.look === 'wbenchA', pw = WB.pad, pt = WB.pt, by = H - pt - 0.018, bh = 0.06, beamY = by - 0.02 - bh / 2; // the pad's board, the main beam under it
  const zf = -0.13, zr = -D + 0.13; // the front and rear legs
  own(new RoundedBoxGeometry(0.08, bh, -zr + zf + 0.16, 2, 0.006).translate(0, beamY, (zf + zr) / 2), steel); // the main beam, a 80 x 60 steel tube
  for (const [z, w, wheel] of [[zf, W, false], [zr, W * 0.92, adj]]) { // a T-foot at each end: a post down from the beam to a cross tube on the floor, rubber caps (wheels at the back of the adjustable one)
    own(new RoundedBoxGeometry(0.07, beamY - 0.05, 0.06, 2, 0.006).translate(0, (beamY - 0.05) / 2 + 0.03, z), steel);
    own(new RoundedBoxGeometry(w - 0.06, 0.06, 0.08, 2, 0.008).translate(0, 0.03, z), steel);
    for (const s of [-1, 1]) { if (wheel) own(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 20).rotateZ(Math.PI / 2).translate(s * (w / 2 - 0.01), 0.035, z - 0.05), rub); own(new RoundedBoxGeometry(0.05, 0.02, 0.09, 2, 0.008).translate(s * (w / 2 - 0.035), 0.01, z), rub); }
  }
  const pad = (len, z1, g) => { const m = meshIn(g || group); m(new THREE.BoxGeometry(pw - 0.02, 0.018, len - 0.01).translate(0, -0.009, -len / 2 + z1), board); m(gymPadGeo(pw, pt, len, 1).translate(0, pt / 2 - 0.001, -len / 2 + z1), F); }; // a padded top on its board
  if (!adj) { const g = new THREE.Group(); g.position.y = by + 0.018; group.add(g); pad(D, 0, g); for (const z of [zf - 0.02, zr + 0.02]) own(new THREE.BoxGeometry(0.1, by - beamY - bh / 2 + 0.002, 0.1).translate(0, (by + beamY + bh / 2) / 2, z), steel); return; } // flat: one long pad on two brackets
  const zb = -WB.seat, a = wbenchA(), bl = D - WB.seat - 0.03;
  { const g = new THREE.Group(); g.position.y = by + 0.018; group.add(g); pad(WB.seat - 0.02, 0, g); } own(new THREE.BoxGeometry(0.1, by - beamY - bh / 2 + 0.002, 0.12).translate(0, (by + beamY + bh / 2) / 2, -WB.seat / 2), steel); // the seat on its bracket
  own(new THREE.BoxGeometry(0.12, 0.05, 0.05).translate(0, by - 0.006, zb), steel); // the hinge block
  const g = new THREE.Group(); g.position.set(0, by + 0.018, zb - 0.01); g.rotation.x = a; group.add(g); pad(bl, 0, g); // the back pad, hinged at its foot
  const m = meshIn(g); m(new THREE.BoxGeometry(0.06, 0.03, bl * 0.5).translate(0, -0.03, -bl * 0.45), steel); // its rail underneath
  const ra = zb - 0.12, rz = zr + 0.2; own(new THREE.BoxGeometry(0.1, 0.022, ra - rz).translate(0, beamY + bh / 2 + 0.011, (ra + rz) / 2), steel); // the ladder rack on the beam
  for (let z = ra - 0.03; z > rz + 0.01; z -= 0.055) own(new THREE.BoxGeometry(0.11, 0.016, 0.012).translate(0, beamY + bh / 2 + 0.03, z), steel); // its notches
  const sp = new V3(0, by + 0.018 - 0.045 * Math.cos(a) + 0.5 * bl * Math.sin(a) * 0.98, zb - 0.01 - 0.5 * bl * Math.cos(a) - 0.045 * Math.sin(a)), L0 = sp.y - (beamY + bh / 2 + 0.03), foot = new V3(0, beamY + bh / 2 + 0.03, clamp(sp.z + (a > 0.05 ? L0 * 0.25 : 0), rz + 0.02, ra - 0.02)); // the prop from under the back pad down into a notch
  if (a > 0.05) { for (const s of [-1, 1]) own(rodGeo(new V3(s * 0.035, sp.y, sp.z), new V3(s * 0.035, foot.y, foot.z), 0.011), steel); own(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 10).rotateZ(Math.PI / 2).translate(0, foot.y, foot.z), steel); }
  own(rodGeo(new V3(0, beamY, zf + 0.02), new V3(0, beamY - 0.02, zf + 0.16), 0.016), steel); // the front of the beam turned down to a handle for wheeling it
}
NEWK.add('track'); NEWGEO.track = trackGeo; DETAIL.track = [];
/* a bouldering wall: plywood panels on a timber frame, a 200 mm grid of T-nut holes, holds bolted on (jugs, crimps, slopers, pinches, a few big
   volumes) in several colours, one problem in the product's colour; a 300 mm crash mat on the floor in front. The wall can lean out over the mat
   (0 to 30 degrees). W x D x H: the wall's width, the depth to the mat's front, the height */
function climbGeo(group, W, D, H) {
  const own = meshIn(group), ang = deg(clamp(+(dv('lean') ?? 15), 0, 30)), mt = 0.3, base = -D + 0.25, kick = 0.6; // a kicker panel upright at the bottom, the rest leaning out
  const tex = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#d9c39a'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(150,110,60,${Math.random() * 0.12})`; g.fillRect(Math.random() * 512, Math.random() * 512, 30 + Math.random() * 90, 1 + Math.random() * 2); } // the ply's grain
    g.fillStyle = '#3a3026'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(32 + x * 64 + (y % 2) * 0, 32 + y * 64, 4, 0, 6.3); g.fill(); } // the T-nuts, 200 mm apart (a tile is 1.6 m)
    g.strokeStyle = 'rgba(60,45,30,0.6)'; g.lineWidth = 2; g.strokeRect(1, 1, 510, 510); return c; })());
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const ply = (w, h) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(w / 1.6, h / 1.6); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); };
  const timber = new THREE.MeshStandardMaterial({ color: 0xb08a5a, roughness: 0.8 }), Lw = (H - kick) / Math.cos(ang);
  own(new THREE.BoxGeometry(W, kick, 0.018).translate(0, kick / 2, base), ply(W, kick)); // the kicker
  const wall = new THREE.Group(); wall.position.set(0, kick, base); wall.rotation.x = ang; group.add(wall); const wm = meshIn(wall);
  wm(new THREE.BoxGeometry(W, Lw, 0.018).translate(0, Lw / 2, 0), ply(W, Lw)); // the leaning face
  for (const s of [-1, 1]) wm(new THREE.BoxGeometry(0.045, Lw, 0.14).translate(s * (W / 2 - 0.0225), Lw / 2, -0.08), timber); // its side frames
  for (let i = 0; i <= 3; i++) wm(new THREE.BoxGeometry(W - 0.09, 0.045, 0.14).translate(0, (Lw * i) / 3 - (i === 3 ? 0.03 : 0), -0.08), timber);
  const top = new V3(0, kick + Lw * Math.cos(ang), base + Lw * Math.sin(ang)); // the top edge, out over the mat
  for (const s of [-1, 1]) { // the posts behind holding it up: a rake from the top back down to the floor
    own(rodGeo(new V3(s * (W / 2 - 0.05), top.y - 0.12 * Math.cos(ang), top.z - 0.12 * Math.sin(ang) - 0.16), new V3(s * (W / 2 - 0.05), 0.09, base - 0.35), 0.04), timber); own(new THREE.BoxGeometry(0.09, 0.09, 0.5).translate(s * (W / 2 - 0.05), 0.045, base - 0.25), timber); }
  const cols = [0xffc21a, 0x2e7dd7, 0x2fb35a, 0xe23b3b, 0x8a4fd1, 0x111111, 0xf2f2f2], hm = cols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })), mine = finM(mats.foam);
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const hold = (m, u, v, kind, sz, rot) => { // a hold on the face at (u along the width, v up the face): a jug, a crimp, a sloper or a pinch
    let g; if (kind === 0) g = new THREE.SphereGeometry(1, 14, 10, 0, 6.3, 0, 1.9).scale(sz * 1.1, sz * 0.75, sz * 0.7); // a jug: a deep round lip
    else if (kind === 1) g = new RoundedBoxGeometry(sz * 1.6, sz * 0.35, sz * 0.45, 2, sz * 0.12); // a crimp: a thin edge
    else if (kind === 2) g = new THREE.SphereGeometry(1, 16, 10, 0, 6.3, 0, Math.PI / 2 + 0.15).scale(sz * 1.3, sz * 0.45, sz * 1.3); // a sloper: a wide low dome, its rim into the face
    else g = new RoundedBoxGeometry(sz * 0.6, sz * 1.4, sz * 0.6, 2, sz * 0.2); // a pinch
    if (kind === 0 || kind === 2) g.rotateX(Math.PI / 2); g.rotateZ(rot); g.translate(u, v, 0.009 + (kind === 1 ? sz * 0.22 : 0));
    wm(g, m); };
  const nx = Math.max(2, Math.floor(W / 0.2) - 1), ny = Math.max(2, Math.floor(Lw / 0.2) - 1), used = new Set();
  for (let i = 0; i < Math.round(W * Lw * 3.2); i++) { const ix = Math.floor(rnd() * nx), iy = Math.floor(rnd() * ny), key = ix + ',' + iy; if (used.has(key)) continue; used.add(key); hold(hm[Math.floor(rnd() * cols.length)], -W / 2 + 0.2 + ix * 0.2, 0.15 + iy * 0.2, Math.floor(rnd() * 4), 0.05 + rnd() * 0.06, rnd() * 6.3); } // the set: holds all over in seven colours
  for (let j = 0, u = -W * 0.25; j < Math.round(Lw / 0.42); j++) { u = clamp(u + (rnd() - 0.45) * 0.5, -W / 2 + 0.25, W / 2 - 0.25); hold(mine, u, 0.25 + j * 0.42, j % 4 === 3 ? 2 : j % 2, 0.07 + rnd() * 0.03, rnd() * 6.3); } // one problem in my colour, start to top
  for (let k = 0; k < Math.max(1, Math.round(W / 1.6)); k++) { const vu = -W / 2 + 0.6 + rnd() * (W - 1.2), vv = Lw * (0.3 + rnd() * 0.45), s = 0.28 + rnd() * 0.18, g = new THREE.TetrahedronGeometry(s, 0); g.scale(1.2, 1, 0.55); g.rotateZ(rnd() * 6.3); g.translate(vu, vv, 0.009 + s * 0.28); wm(g, hm[(k + 3) % cols.length]); } // a big volume or two
  { const mz = base + 0.03, md = -mz; own(new RoundedBoxGeometry(W + 0.2, mt, md, 3, 0.04).translate(0, mt / 2, mz / 2), new THREE.MeshStandardMaterial({ color: 0x2a3b55, roughness: 0.9 })); // the crash mat
    for (const z of [mz * 0.66, mz * 0.33]) own(new THREE.BoxGeometry(W + 0.21, 0.006, 0.01).translate(0, mt - 0.004, z), new THREE.MeshStandardMaterial({ color: 0x1b2638, roughness: 0.9 })); } // its section seams
}
NEWK.add('climb'); NEWGEO.climb = climbGeo; DETAIL.climb = [{ ...DR('lean', '오버행 각도', 'Overhang', 0, 30, 15, 5, '°') }];
NEWK.add('wbenchF'); NEWK.add('wbenchA'); NEWGEO.wbenchF = wbenchGeo; NEWGEO.wbenchA = wbenchGeo; DETAIL.wbenchF = []; DETAIL.wbenchA = [{ ...DR('back', '등받이 각도', 'Back angle', 0, 85, 30, 5, '°') }];
DETAIL.golfclub = []; DETAIL.hstick = []; DETAIL.puck = []; DETAIL.rink = []; DETAIL.green = [];
Object.assign(NEWGEO, { golfclub: golfclubGeo, hstick: hstickGeo, puck: puckGeo, rink: rinkGeo, green: greenGeo });
/* a coat stand: a single pole on a cross base, hooks in staggered pairs round its upper part curving up at their tips, a cap on top.
   The hand reaches for the front hook */
function coatstandGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, m = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.45 }), { color: mats.foam.color }), pr = 0.019, foot = Math.min(W, D) / 2;
  own(new THREE.CylinderGeometry(pr, pr, H - 0.06, 20).translate(0, 0.03 + (H - 0.06) / 2, cz), m); own(new THREE.CylinderGeometry(pr + 0.004, pr + 0.004, 0.04, 20).translate(0, H - 0.02, cz), m); // the pole, its cap
  own(new THREE.CylinderGeometry(0.045, 0.05, 0.05, 20).translate(0, 0.045, cz), m); // the hub
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, g = new RoundedBoxGeometry(foot, 0.03, 0.045, 2, 0.01); g.translate(foot / 2, 0.02, 0); g.rotateY(a); g.translate(0, 0, cz); own(g, m);
    own(new THREE.CylinderGeometry(0.02, 0.022, 0.012, 14).translate(Math.cos(a) * (foot - 0.02), 0.006, cz - Math.sin(a) * (foot - 0.02)), new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.8 })); } // the cross feet and their pads
  const hook = (a, y) => { const d = new V3(Math.sin(a), 0, Math.cos(a)), p = (s, h) => new V3(d.x * s, y + h, cz + d.z * s); own(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 16).translate(0, y, cz), m); // its collar on the pole
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p(0.02, 0), p(0.1, 0.0), p(0.13, 0.02), p(0.135, 0.06)]), 20, 0.009, 10), m); own(new THREE.SphereGeometry(0.011, 12, 8).translate(...p(0.135, 0.06).toArray()), m); return p(0.135, 0.06); }; // out, then curving up
  const top = H - 0.12; let front = null;
  [[Math.PI / 2, top], [-Math.PI / 2, top], [0, top - 0.17], [Math.PI, top - 0.17], [Math.PI / 4, top - 0.34], [-3 * Math.PI / 4, top - 0.34]].forEach(([a, y]) => { const t = hook(a, y); if (a === 0) front = t; });
  group.userData.ctrlPt = front; group.userData.handle = new V3(0, front.y - 0.12, cz); group.userData.handleAxis = 'y'; group.userData.handleR = pr; // the hand round the pole under the front hook
}
DETAIL.coatstand = [];
Object.assign(NEWGEO, { coatstand: coatstandGeo });
/* economy airline seats: my seat, the one on my right, and the one in front of mine (31-32" pitch). Seats face +z; I sit in mine with the
   armrests either side; the tray on the seat in front folds down on Play (holder.userData.tray). The middle armrest can be raised */
const PLANE_REC = 0.18;
const PLANE = { sw: 0.44, aw: 0.05, pitch: 0.81, seat: 0.45, cd: 0.47, rec: 0.26 };
const PLANE_E = { ...PLANE }, PLANE_T = { sw: 0.48, aw: 0.065, pitch: 0.98, seat: 0.45, cd: 0.49, rec: 0.24 }; // a high-speed train seat: wider, a longer pitch (about 98 cm), a little more upright
const planeSync = () => Object.assign(PLANE, S.look === 'plane' && S.style === 'train' ? PLANE_T : PLANE_E);
const planeMine = (W, D) => (planeSync(), { x: (PLANE.sw + PLANE.aw) / 2, zb: -D + 0.2 }); // my seat: on the left of the row as seen from behind = +x (my right hand is -x)
/* the train seat's parts. A side profile (u forward, v up) extruded across the seat's width, its edges rounded */
function trProf(pts, w, b = 0.012, smooth = true) { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); if (smooth) sh.splineThru(pts.slice(1).map(([u, v]) => new THREE.Vector2(u, v))); else pts.slice(1).forEach(([u, v]) => sh.lineTo(u, v)); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.001, w - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 24 }); g.rotateY(-Math.PI / 2); g.translate((w - 2 * b) / 2, 0, 0); return g; }
/* a top-view sector of a ring (a = 0 straight behind the centre, + toward +x), extruded up h */
const darker = (m, k) => Object.assign(m.clone(), { color: m.color.clone().multiplyScalar(k) });
/* the cushion: a waterfall front edge, a gentle dish, raised side bolsters, a seam where the inset meets them; the pan and frame under it, the pedestal legs down to the floor rail */
function trainSeatPan(own, xc, zb, cush, shell, dark, steel, mine) {
  const P = PLANE, w = P.sw, d = P.cd, y = P.seat, inset = darker(cush, 0.86);
  own(trProf([[0.03, -0.12], [d - 0.05, -0.12], [d + 0.005, -0.075], [d - 0.005, -0.02], [d - 0.06, 0.0], [d * 0.55, -0.006], [d * 0.25, -0.016], [0.05, -0.012], [0.02, -0.05]], w * 0.72, 0.012).translate(xc, y, zb), inset); // the centre inset
  for (const sx of [-1, 1]) own(trProf([[0.03, -0.12], [d - 0.05, -0.12], [d + 0.008, -0.075], [d - 0.002, -0.012], [d - 0.06, 0.012], [d * 0.5, 0.012], [0.05, 0.01], [0.02, -0.05]], w * 0.16, 0.014).translate(xc + sx * w * 0.42, y, zb), cush); // the side bolsters
  own(new RoundedBoxGeometry(w - 0.02, 0.05, d - 0.06, 2, 0.012).translate(xc, y - 0.145, zb + d / 2 - 0.01), shell); // the seat pan
  own(new THREE.BoxGeometry(w * 0.86, 0.05, 0.05).translate(xc, y - 0.19, zb + 0.08), dark); own(new THREE.BoxGeometry(w * 0.86, 0.05, 0.05).translate(xc, y - 0.19, zb + d - 0.1), dark); // the frame's cross beams
  for (const sx of [-1, 1]) { const x = xc + sx * w * 0.3; own(rodGeo(new V3(x, 0.02, zb + 0.02), new V3(x, y - 0.2, zb + 0.1), 0.02), steel); own(rodGeo(new V3(x, 0.02, zb + d - 0.02), new V3(x, y - 0.2, zb + d - 0.12), 0.02), steel); // the pedestal legs, splayed
    own(new RoundedBoxGeometry(0.05, 0.03, d + 0.02, 2, 0.008).translate(x, 0.025, zb + d / 2), dark); } // to the floor rails
  if (mine) { own(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 16).rotateZ(Math.PI / 2).translate(xc - w / 2 - 0.005, y - 0.08, zb + d - 0.08), dark); } // the recline button under the cushion's side
}
/* the back: a contoured cushion (a lumbar swell, the shoulders set back) between bolsters, a padded headrest with a white cover, wings curving
   forward round the head; behind it a moulded shell with a grab handle, a coat hook, a net pocket, a folding footrest */
function trainBack(bk, ob, cush, shell, dark, steel, front) {
  const P = PLANE, w = P.sw, inset = darker(cush, 0.86);
  ob(trProf([[-0.06, 0.0], [0.01, 0.02], [0.05, 0.17], [0.035, 0.32], [0.015, 0.5], [0.01, 0.64], [-0.06, 0.64]], w * 0.72, 0.014).translate(0, 0, 0), inset); // the back's centre, its lumbar swell
  for (const sx of [-1, 1]) ob(trProf([[-0.07, -0.02], [0.03, 0.02], [0.07, 0.16], [0.06, 0.34], [0.04, 0.52], [0.025, 0.64], [-0.07, 0.64]], w * 0.16, 0.016).translate(sx * w * 0.42, 0, 0), cush); // its side bolsters
  for (let i = 1; i <= 2; i++) ob(new THREE.BoxGeometry(w * 0.7, 0.004, 0.004).translate(0, 0.17 + i * 0.15, 0.048 - i * 0.012), darker(cush, 0.7)); // stitched seams across it
  const hy = 0.65, hh = 0.27; // the headrest's foot, height and the head's centre ahead of it
  { const hw = w - 0.04, x0 = 0.11, Rb = 0.08, pr = [[-0.07, 0.0], [0.0, 0.012], [0.024, 0.07], [0.026, 0.15], [0.016, 0.225], [-0.01, hh], [-0.07, hh]];
    const bend = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), ax = Math.abs(x); if (ax <= x0) continue; const th = (ax - x0) / Rb, r = Rb - z; p.setX(i, Math.sign(x) * (x0 + r * Math.sin(th))); p.setZ(i, Rb - r * Math.cos(th)); } g.computeVertexNormals(); return g; }; // the sides past x0 bent forward round a vertical axis
    const sh = new THREE.Shape(); sh.moveTo(pr[0][0], pr[0][1]); sh.splineThru(pr.slice(1).map(([u, v]) => new THREE.Vector2(u, v))); sh.closePath();
    const hg = new THREE.ExtrudeGeometry(sh, { depth: hw - 0.04, steps: 36, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 5, curveSegments: 24 }); hg.rotateY(-Math.PI / 2); hg.translate((hw - 0.04) / 2, 0, 0);
    ob(bend(hg).translate(0, hy, -0.02), cush); // the headrest: one soft cushion, its two wings folded forward round the head
    const seam = darker(cush, 0.72); for (const sx of [-1, 1]) { const pts = pr.slice(1, 6).map(([u, v]) => new V3(sx * (x0 + 0.004), hy + v, -0.02 + u + 0.019)); ob(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0025, 6), seam); } // the stitched folds where the wings turn
    ob(bend(new RoundedBoxGeometry(hw + 0.006, hh + 0.02, 0.016, 2, 0.006).translate(0, 0, -0.008)).translate(0, hy + hh / 2, -0.088), shell); // the shell's band behind it, bent round with it
  }
  const cover = new THREE.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.9 }); ob(new RoundedBoxGeometry(0.17, 0.12, 0.004, 2, 0.002).translate(0, hy + 0.14, 0.03), cover); // the white cloth over its middle // the wings, curving forward round the head, the shell round their backs
  ob(trProf([[-0.065, -0.04], [-0.07, hy], [-0.075, hy + hh - 0.01], [-0.065, hy + hh + 0.025], [-0.09, hy + hh + 0.035], [-0.12, hy + hh - 0.02], [-0.13, hy - 0.05], [-0.14, 0.4], [-0.125, 0.12], [-0.11, -0.04]], w + 0.016, 0.014).translate(0, 0, 0), shell); // the moulded shell, bellied out behind and rising round the headrest's back to a rounded top
  if (!front) return;
  const gh = new THREE.CatmullRomCurve3([new V3(-w * 0.5 + 0.02, hy + hh - 0.02, -0.1), new V3(-w * 0.5 + 0.03, hy + hh + 0.01, -0.13), new V3(-w * 0.5 + 0.12, hy + hh + 0.01, -0.13), new V3(-w * 0.5 + 0.13, hy + hh - 0.02, -0.1)]); ob(new THREE.TubeGeometry(gh, 20, 0.011, 10), dark); // the grab handle on the aisle corner
  ob(new THREE.TorusGeometry(0.012, 0.004, 8, 16, Math.PI).rotateZ(Math.PI).translate(w * 0.32, 0.62, -0.13), steel); // the coat hook
  ob(new RoundedBoxGeometry(w * 0.78, 0.15, 0.012, 2, 0.004).translate(0, 0.12, -0.124), dark); for (let i = 0; i < 9; i++) ob(new THREE.BoxGeometry(0.003, 0.13, 0.004).translate(-w * 0.36 + i * w * 0.09, 0.12, -0.132), shell); ob(new RoundedBoxGeometry(w * 0.78, 0.014, 0.02, 2, 0.006).translate(0, 0.2, -0.13), dark); // the net pocket, its band
  ob(new RoundedBoxGeometry(0.03, 0.02, 0.012, 2, 0.004).translate(0, 0.555, -0.135), steel); // the tray's turn latch
}
/* an armrest: a padded top with rounded ends on a curved side panel that hides the frame, a cup recess in its front */
function trainArm(own, x, zb, cush, shell, dark) {
  const P = PLANE, d = P.cd, y = P.seat;
  own(trProf([[0.0, y - 0.22], [d - 0.08, y - 0.22], [d - 0.02, y - 0.1], [d - 0.04, y + 0.17], [0.02, y + 0.17], [-0.02, y + 0.05]], P.aw - 0.01, 0.008).translate(x, 0, zb), shell); // the side panel
  own(trProf([[0.0, y + 0.165], [d - 0.04, y + 0.165], [d - 0.02, y + 0.2], [d - 0.06, y + 0.22], [0.03, y + 0.22], [-0.01, y + 0.195]], P.aw + 0.012, 0.012).translate(x, 0, zb), cush); // the padded top
  own(new THREE.CylinderGeometry(0.02, 0.018, 0.012, 20).translate(x, y + 0.217, zb + d - 0.1), dark); // a cup recess near its front
}
function planeGeo(group, W, D, H) {
  planeSync(); const train = S.style === 'train', wood = TOP_MAT.wood;
  const own = meshIn(group), P = PLANE, me = planeMine(W, D), cush = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.85 }), { color: mats.foam.color }), shell = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.5 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.6 }), steel = new THREE.MeshStandardMaterial({ color: 0xb6bbc1, metalness: 0.7, roughness: 0.35 });
  const myRec = dv('myrec') === 'rec' ? PLANE_REC : 0, frRec = dv('frrec') === 'rec' ? PLANE_REC : 0; // reclined: about 10° further back (15 cm at the head)
  const seat = (xc, zb, front, mine) => { const rec = P.rec + (front ? frRec : mine ? myRec : 0);
    if (train) trainSeatPan(own, xc, zb, cush, shell, dark, steel, mine);
    else { own(new RoundedBoxGeometry(P.sw, 0.11, P.cd, 3, 0.03).translate(xc, P.seat - 0.055, zb + P.cd / 2), cush); // the cushion
    own(new RoundedBoxGeometry(P.sw, 0.04, P.cd - 0.04, 2, 0.01).translate(xc, P.seat - 0.13, zb + P.cd / 2), shell); } // the pan under it
    const bk = new THREE.Group(); bk.position.set(xc, P.seat - 0.02, zb); bk.rotation.x = -rec; group.add(bk); const ob = meshIn(bk); // the back, reclined
    if (train) { trainBack(bk, ob, cush, shell, dark, steel, front);
    } else {
    ob(new RoundedBoxGeometry(P.sw, 0.74, 0.09, 3, 0.03).translate(0, 0.35, -0.03), cush); /* down into the seat's back edge */ ob(new RoundedBoxGeometry(P.sw * 0.86, 0.2, 0.1, 3, 0.04).translate(0, 0.79, -0.015), cush); for (const sx of [-1, 1]) ob(new RoundedBoxGeometry(0.05, 0.18, 0.1, 2, 0.02).translate(sx * P.sw * 0.4, 0.79, 0.0).rotateY(0), cush); // the back, its headrest (neck at about 66 cm above the seat) with side wings
    }
    if (!train) ob(new RoundedBoxGeometry(P.sw + 0.006, 0.9, 0.03, 2, 0.01).translate(0, 0.42, -0.085), shell); // its rear shell
    if (front) { if (!train) ob(new RoundedBoxGeometry(0.24, 0.14, 0.012, 2, 0.004).translate(0, 0.64, -0.104), dark); // the seat-back screen (a train seat has none)
      if (!train) ob(new RoundedBoxGeometry(P.sw * 0.8, 0.1, 0.012, 2, 0.004).translate(0, 0.08, -0.104), dark); // the seat pocket
      const tp = new THREE.Group(), ty = 0.27, tz = train ? 0.15 : 0.105; tp.position.set(xc, P.seat - 0.02 + ty * Math.cos(rec) - (tz - 0.105) * Math.sin(rec), zb - tz - ty * Math.sin(rec)); tp.rotation.x = -rec; group.add(tp); const ot = meshIn(tp); // the tray: hinged on two arms from the seat's sides
      ot(new RoundedBoxGeometry(train ? 0.42 : 0.4, 0.27, 0.016, 2, 0.006).translate(0, 0.15, -0.012), train ? wood : shell); ot(new THREE.BoxGeometry(0.06, 0.012, 0.01).translate(0, 0.27, -0.022), dark); // the tray, its latch
      for (const sx of [-1, 1]) ot(new THREE.BoxGeometry(0.012, 0.16, 0.012).translate(sx * (P.sw / 2 - 0.008), 0.06, -0.01), steel); // its arms
      group.userData.tray = { g: tp, up: -rec, down: -Math.PI / 2 }; }
    if (!train) for (const sx of [-1, 1]) own(rodGeo(new V3(xc + sx * 0.15, 0, zb + 0.05), new V3(xc + sx * 0.15, P.seat - 0.15, zb + 0.15), 0.016), steel); // the legs to the track
    if (!train) for (const sx of [-1, 1]) own(rodGeo(new V3(xc + sx * 0.15, 0, zb + P.cd - 0.03), new V3(xc + sx * 0.15, P.seat - 0.15, zb + P.cd - 0.1), 0.016), steel); 
  };
  const arm = (x, zb, up) => { if (train) { trainArm(own, x, zb, cush, shell, dark); return; } // a train seat: the arm on a solid side panel down to the floor, a padded top
    own(new RoundedBoxGeometry(P.aw, 0.19, 0.06, 2, 0.01).translate(x, P.seat - 0.055, zb + 0.02), shell); /* the fixed post between the seats, down to the pans */ const g = new THREE.Group(); g.position.set(x, P.seat + 0.02, zb + 0.02); group.add(g); if (up) g.rotation.x = -Math.PI / 2 + P.rec; const o = meshIn(g); // an armrest on its pivot at the back
    o(new RoundedBoxGeometry(P.aw, 0.05, 0.42, 2, 0.015).translate(0, 0.2, 0.2), shell); o(new RoundedBoxGeometry(P.aw * 0.8, 0.2, 0.05, 2, 0.01).translate(0, 0.08, 0.0), shell); };
  const mid = DET_ON && dv('midarm') === 'up';
  for (const zb of [me.zb]) { seat(me.x, zb, false, true); seat(-me.x, zb, false); arm(me.x + (P.sw + P.aw) / 2, zb, false); arm(0, zb, mid); arm(-me.x - (P.sw + P.aw) / 2, zb, false); } // my row: me and my neighbour
  const zf = me.zb + P.pitch; seat(me.x, zf, true); arm(me.x + (P.sw + P.aw) / 2, zf, false); arm(me.x - (P.sw + P.aw) / 2, zf, false); // the seat in front of mine
  own(new THREE.BoxGeometry(W + 0.2, 0.012, D + 0.2).translate(0, 0.006, -D / 2), new THREE.MeshStandardMaterial({ color: 0x5d636b, roughness: 0.95 })); // the cabin carpet
}
DETAIL.plane = [{ k: 'myrec', ko: '내 등받이', en: 'My seat back', opts: [['up', '세움', 'Upright'], ['rec', '젖힘', 'Reclined']], def: 'up' }, { k: 'frrec', ko: '앞좌석 등받이', en: 'Seat in front', opts: [['up', '세움', 'Upright'], ['rec', '젖힘', 'Reclined']], def: 'up' }, { k: 'midarm', ko: '가운데 팔걸이', en: 'Middle armrest', opts: [['down', '내림', 'Down'], ['up', '올림', 'Up']], def: 'down' }];
Object.assign(NEWGEO, { plane: planeGeo });
const TRAY = { a: null };
function trayStep(dt) { const t = holder.userData.tray; if (!t) return; const want = anim.played ? 1 : 0, a = TRAY.a ?? want, n = reduceMotion ? want : a + Math.sign(want - a) * Math.min(Math.abs(want - a), dt / 0.8); TRAY.a = n; const e = n * n * (3 - 2 * n); t.g.rotation.x = t.up + (t.down - t.up) * e; }
/* a baby crib (cot): corner posts, slatted sides (gaps under 6 cm), solid head and foot boards, the mattress high (newborn) or low.
   A baby lies asleep on its back on the mattress as a support (hidden with the support): a soft dummy, eyes shut */
function cribGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, wood = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.6 }), { color: mats.foam.color }), post = 0.045, rail = 0.035, mh = dv('mlevel') === 'low' ? 0.25 : 0.5;
  for (const sx of [-1, 1]) for (const sz of [0, -1]) own(new RoundedBoxGeometry(post, H, post, 2, 0.008).translate(sx * (W / 2 - post / 2), H / 2, sz ? -D + post / 2 : -post / 2), wood); // the corner posts
  for (const zz of [-rail / 2 - 0.005, -D + rail / 2 + 0.005]) { for (const y of [H - 0.05, mh - 0.06]) own(new RoundedBoxGeometry(W - 2 * post, rail, rail, 2, 0.006).translate(0, y, zz), wood); // the long rails, top and bottom
    const n = Math.floor((W - 2 * post) / 0.075); for (let i = 1; i < n; i++) own(new THREE.CylinderGeometry(0.011, 0.011, H - 0.05 - mh + 0.06 - rail, 10).translate(-W / 2 + post + (i * (W - 2 * post)) / n, (H - 0.05 + mh - 0.06) / 2, zz), wood); } // the slats
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.02, H - 0.15 - (mh - 0.08), D - 2 * post, 2, 0.006).translate(sx * (W / 2 - post / 2), (H - 0.15 + mh - 0.08) / 2, cz), wood); // the head and foot boards
  own(new RoundedBoxGeometry(W - 2 * post - 0.01, 0.1, D - 2 * post - 0.01, 3, 0.03).translate(0, mh + 0.05, cz), new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.9 })); // the mattress
  own(new RoundedBoxGeometry(W - post - 0.018, 0.02, D - 2 * post - 0.02, 2, 0.006).translate(0, mh - 0.01, cz), wood); // the base it sits on, fixed into the head and foot boards at either end (it stopped short of them, floating)
  group.userData.ctrlPt = new V3(0, H - 0.05 + rail / 2, -rail / 2 - 0.005); group.userData.handle = new V3(0, H - 0.05, -rail / 2 - 0.005); group.userData.handleAxis = 'x'; group.userData.handleR = rail / 2; // the hand round the front rail
  if (!S.propOff) babyDummy(group, new V3(-0.05, mh + 0.1, cz));
}
/* a newborn's head: the people's own mannequin head (GEO.head), reshaped to a newborn's proportions - a bigger, rounder skull, the face
   shorter and lower, a short low nose, full cheeks, a small receding chin, no neck - then laid face up (+y) with the crown toward -x.
   Its back rests on the mattress at hc.y - 0.95 hr; hr sets the size (crown to chin about 2.1 hr) */
function babyHeadGeo(hr, hc) {
  const g = GEO.head.clone(), p = g.attributes.position, sm = THREE.MathUtils.smoothstep, cz = 0.1;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = Math.max(p.getY(i), -0.56), z = p.getZ(i); // the neck drawn up under the jaw
    const up = sm(y, -0.15, 0.35); // 0 at the face, 1 over the crown
    const k = 1 + 0.12 * up; x *= k * 1.04; z = cz + (z - cz) * k; // the skull bigger and rounder than the face
    y = y > 0 ? y * 1.18 : y * 0.82; // the crown taller, the face shorter
    const face = sm(z, 0.3, 0.5) * sm(y, -0.36, -0.22) * (1 - sm(y, 0.02, 0.1)); if (face > 0) z = z - face * Math.max(0, z - 0.42) * 0.3; // the nose short and low
    const ch = sm(-y, 0.08, 0.16) * (1 - sm(-y, 0.3, 0.38)) * sm(Math.abs(x), 0.1, 0.24) * sm(z, 0.05, 0.3); z += 0.012 * ch; // the cheeks a little full, soft, not pushed out sideways
    const cn = sm(-y, 0.26, 0.38) * sm(z, 0.2, 0.45); z -= 0.025 * cn; // the small chin, a little set back
    p.setXYZ(i, x, y, z);
  }
  g.applyMatrix4(new THREE.Matrix4().makeBasis(new V3(0, 0, -1), new V3(-1, 0, 0), new V3(0, 1, 0))); // up to -x, forward to +y, across to -z
  g.computeBoundingBox(); let b = g.boundingBox; const sc = 2.1 * hr / (b.max.x - b.min.x); g.scale(sc, sc, sc);
  g.computeBoundingBox(); b = g.boundingBox; g.translate(hc.x - (b.min.x + b.max.x) / 2, hc.y - 0.95 * hr - b.min.y, hc.z - (b.min.z + b.max.z) / 2);
  g.computeVertexNormals(); return g;
}
function babyDummy(group, at) { // a newborn display mannequin (about 52 cm), in the same finish and build as the people: lying on its back, head toward -x, the arms down by its sides, the legs drawn up and out a little (a newborn's frog legs)
  const own = meshIn(group), body = mats.body, jnt = mats.joint, P = (x, y, z) => new V3(at.x + x, at.y + y, at.z + z);
  const seg = (a, b, r0, r1) => { const d = new V3().subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, 20, 1, true); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); own(g, body); }; // a limb piece, tapering, its ends hidden in the joint balls
  const ball = (c, r, m = jnt) => own(new THREE.SphereGeometry(r, 20, 14).translate(c.x, c.y, c.z), m);
  const hr = 0.058, hc = P(-0.215, hr * 0.98, 0); // the head: big, a quarter of the length
  own(babyHeadGeo(hr, hc), body); // the people's own sculpted head, reshaped to a newborn's proportions
  own(new THREE.CylinderGeometry(0.029, 0.032, 0.04, 20).rotateZ(Math.PI / 2).scale(1, 0.85, 1).translate(at.x - 0.16, at.y + 0.05, at.z), body); // the short, thick neck, tucked between head and chest
  { // the trunk in one smooth piece, turned on a profile down the body: the neck, round shoulders, the chest, a full tummy, the hips, the nappy-round bottom; flatter front to back than across
    const pr = [[0.001, -0.172], [0.027, -0.168], [0.036, -0.152], [0.054, -0.14], [0.068, -0.126], [0.072, -0.108], [0.07, -0.085], [0.064, -0.045], [0.07, -0.008], [0.066, 0.025], [0.061, 0.052], [0.05, 0.075], [0.03, 0.09], [0.001, 0.097]];
    const cv = new THREE.SplineCurve(pr.map(([r, x]) => new THREE.Vector2(r, x))), g = new THREE.LatheGeometry(cv.getPoints(48), 40);
    g.rotateZ(-Math.PI / 2); g.scale(1, 0.76, 1); g.translate(at.x, at.y + 0.05, at.z); g.computeVertexNormals(); own(g, body); }
  for (const s of [-1, 1]) {
    const sh = P(-0.12, 0.052, s * 0.07), el = P(-0.062, 0.02, s * 0.097), wr = P(-0.008, 0.017, s * 0.092); // the arms down by the sides, the elbows a little out and resting on the mattress, the hands by the hips
    ball(sh, 0.0225); seg(sh, el, 0.021, 0.0175); ball(el, 0.0178); seg(el, wr, 0.0172, 0.0138); ball(wr, 0.0138); /* chubby, as a newborn's arms are */
    const hd = new V3().subVectors(wr, el).normalize(), hcn = wr.clone().addScaledVector(hd, 0.017); hcn.y = at.y + 0.013;
    own(new THREE.SphereGeometry(1, 16, 12).scale(0.022, 0.0125, 0.0165).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(1, 0, 0), hd)).translate(hcn.x, hcn.y, hcn.z), body); // the hand: a soft, loosely curled mitten, palm down
    own(new THREE.SphereGeometry(1, 12, 8).scale(0.009, 0.006, 0.006).translate(hcn.x - 0.004, hcn.y + 0.003, hcn.z - s * 0.012), body); // the thumb, tucked in along the inside
    const hp = P(0.068, 0.036, s * 0.036), kn = P(0.13, 0.058, s * 0.078), an = P(0.19, 0.022, s * 0.07); // the legs: knees up and out, feet down near the mattress
    ball(hp, 0.03); seg(hp, kn, 0.03, 0.023); ball(kn, 0.023); seg(kn, an, 0.022, 0.0158); ball(an, 0.0155);
    own(new RoundedBoxGeometry(0.048, 0.024, 0.028, 3, 0.011).translate(an.x + 0.016, an.y - 0.004, an.z), body); // the feet
  }
}
DETAIL.crib = [{ k: 'mlevel', ko: '매트 높이', en: 'Mattress', opts: [['high', '높게 (신생아)', 'High (newborn)'], ['low', '낮게', 'Low']], def: 'high' }];
Object.assign(NEWGEO, { crib: cribGeo });
/* an infant car seat (a rear-facing carrier, group 0+), as installed: on a car's rear bench, clicked into its base (belt or ISOFIX), a load leg from the base's front down to the floor,
   the carrier facing the bench's back, the baby reclined about 40 degrees in it, head toward the front of the car, a five-point harness, the carry handle up. The bench is the car's, drawn grey */
const INF_SEAT = { cush: 0.32, tilt: 35, floor: 0.4 }; // cushion over the car's floor; the car's floor over the road (a hatchback or small SUV: about 40 cm)
function infseatGeo(group, W, D, H) {
  const root = new THREE.Group(), CF = INF_SEAT.floor; root.position.y = CF; group.add(root); // the car's floor stands above the road the person stands on
  const own = meshIn(root), cz = -D / 2, y0 = INF_SEAT.cush, uph = new THREE.MeshStandardMaterial({ color: 0x5c6067, roughness: 0.92 }), dark = new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.7 }), pad = new THREE.MeshStandardMaterial({ color: 0x45484e, roughness: 0.95 }), shell = mats.foam;
  const bx0 = -W / 2 - 0.1, bx1 = W / 2 + 0.12, bz0 = 0.06, bz1 = -D - 0.4; // the bench: its back toward -x, its front edge toward +x
  { const fl = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.85 }), g0 = meshIn(group); g0(new RoundedBoxGeometry(bx1 - bx0 + 0.45, CF, bz0 - bz1 + 0.04, 2, 0.02).translate((bx0 + bx1) / 2 + 0.2, CF / 2, (bz0 + bz1) / 2 - 0.02), fl); } // the car's floor and door sill, up from the road
  own(new RoundedBoxGeometry(bx1 - bx0, y0 - 0.06, bz0 - bz1, 3, 0.03).translate((bx0 + bx1) / 2, (y0 - 0.06) / 2, (bz0 + bz1) / 2), uph); own(new RoundedBoxGeometry(bx1 - bx0 - 0.02, 0.1, bz0 - bz1 - 0.02, 4, 0.045).translate((bx0 + bx1) / 2 + 0.01, y0 - 0.05, (bz0 + bz1) / 2), uph); // the seat base and its cushion
  { const bk = new RoundedBoxGeometry(0.12, 0.66, bz0 - bz1, 4, 0.05); bk.translate(0, 0.33, 0); bk.rotateZ(INF_SEAT.tilt * 0 + 0.33); bk.translate(bx0 + 0.02, y0 - 0.04, (bz0 + bz1) / 2); own(bk, uph); } // the backrest, raked back
  const bL = W * 0.9, bH = 0.1, bxC = 0.02; own(new RoundedBoxGeometry(bL, bH, D * 0.88, 3, 0.03).translate(bxC, y0 + bH / 2, cz), dark); // the base, flat on the cushion
  const lx = bxC + bL / 2 - 0.03; own(new RoundedBoxGeometry(0.05, 0.05, 0.12, 2, 0.015).translate(lx, y0 + 0.03, cz), dark); own(rodGeo(new V3(lx + 0.02, y0 + 0.02, cz), new V3(bx1 + 0.06, 0.03, cz), 0.016, 14), dark); own(new RoundedBoxGeometry(0.08, 0.025, 0.07, 2, 0.01).translate(bx1 + 0.065, 0.0125, cz), dark); // the load leg, down past the bench's front to the floor, its foot
  for (const sz of [-1, 1]) own(rodGeo(new V3(bx0 + 0.08, y0 + 0.02, cz + sz * D * 0.3), new V3(bx0 + 0.02, y0 + 0.01, cz + sz * D * 0.3), 0.007, 8), dark); // the ISOFIX arms into the seat bight
  const sub = new THREE.Group(), o = meshIn(sub), hw = D / 2 - 0.02; root.add(sub); // the carrier, laid out flat (head toward -x), then turned and tilted into place
  o(new RoundedBoxGeometry(0.62, 0.035, 2 * hw, 3, 0.015).translate(0.0, -0.0175, 0), shell); o(new RoundedBoxGeometry(0.6, 0.012, 2 * hw - 0.06, 2, 0.005).translate(0.0, 0.004, 0), pad); // the shell's bed, its padded insert
  for (const sz of [-1, 1]) o(new RoundedBoxGeometry(0.2, 0.09, 0.04, 3, 0.018).translate(-0.2, 0.06, sz * (hw - 0.05)), pad); // the padded head wings either side of the head
  o(new RoundedBoxGeometry(0.035, 0.2, 2 * hw, 3, 0.014).translate(-0.31, 0.08, 0), shell); // the head end
  if (!S.propOff) { babyDummy(sub, new V3(0.02, 0.012, 0)); // the baby, strapped in: the five-point harness over the shoulders and hips to the buckle between the legs
    const strap = (a, b) => { const d = new V3().subVectors(b, a); o(new THREE.BoxGeometry(0.022, 0.003, d.length()).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), d.clone().normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), dark); };
    const bk = new V3(0.07, 0.07, 0); for (const sz of [-1, 1]) { strap(new V3(-0.19, 0.05, sz * 0.05), new V3(-0.145, 0.085, sz * 0.045)); strap(new V3(-0.145, 0.085, sz * 0.045), bk); strap(new V3(0.05, 0.035, sz * 0.085), bk); }
    o(new RoundedBoxGeometry(0.035, 0.012, 0.045, 2, 0.004).translate(bk.x, bk.y + 0.004, 0), dark); o(new RoundedBoxGeometry(0.03, 0.01, 0.06, 2, 0.004).translate(-0.12, 0.09, 0), dark); } // the buckle, the chest clip
  { const hr = 0.235, hc = new V3(0.02, 0.07, 0), arc = new THREE.TorusGeometry(hr, 0.014, 10, 40, Math.PI); arc.rotateY(Math.PI / 2); arc.translate(hc.x, hc.y, 0); o(arc, shell); /* the carry handle, raised: an arch over the baby, pivoting on the side walls */ arc.computeBoundingBox(); for (const sz of [-1, 1]) o(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 20).rotateX(Math.PI / 2).translate(hc.x, hc.y, sz * (hw + 0.002)), dark); }
  sub.rotation.order = 'ZYX'; sub.rotation.set(0, Math.PI, deg(INF_SEAT.tilt)); sub.position.set(bxC, 0, cz); sub.updateMatrix(); // turned head toward the car's front (+x), that end up
  { const bb = new THREE.Box3(); for (const m of sub.children) if (m.geometry) { m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox.clone().applyMatrix4(sub.matrix)); } sub.position.y = y0 + bH + 0.07 - bb.min.y; } // its underside seated down into the base
  sub.updateMatrix(); { const P = (x, y) => new V3(x, y, 0).applyMatrix4(sub.matrix), F = P(0.31, -0.035), Hd = P(-0.33, -0.035), yb = y0 + bH + 0.005, x0 = Math.min(F.x, Hd.x) - 0.015, x1 = Math.max(F.x, Hd.x) + 0.015, sg = Hd.x > F.x ? 1 : -1, xh = sg > 0 ? x1 : x0, xf = sg > 0 ? x0 : x1, V = (x, y) => new THREE.Vector2(x, y);
    const tub = new THREE.Shape([V(xf, yb + 0.012), V(xh, yb + 0.012), V(Hd.x, Hd.y), V(F.x, F.y)]); // below the bed, down to the base: the tub
    const tg = new THREE.ExtrudeGeometry(tub, { depth: 2 * hw - 0.07, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 3 }); tg.translate(0, 0, cz - hw + 0.035); own(tg, shell);
    const ht = Hd.y + 0.15, ft = F.y + 0.1, sw = new THREE.Shape(); sw.moveTo(xf, yb + 0.05); sw.quadraticCurveTo((xf + xh) / 2, yb - 0.01, xh, yb + 0.05); sw.lineTo(xh, ht - 0.06); sw.quadraticCurveTo(xh, ht, xh - sg * 0.08, ht); sw.quadraticCurveTo((xf + xh) / 2 + sg * 0.02, (ht + ft) / 2 + 0.035, xf + sg * 0.03, ft); sw.quadraticCurveTo(xf, ft, xf, ft - 0.04); sw.lineTo(xf, yb + 0.05); // a side wall, side on: a rocker bottom, the tall rounded head end, the top edge falling in a curve to the low foot end
    for (const sz of [-1, 1]) { const g = new THREE.ExtrudeGeometry(sw, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 16 }); g.translate(0, 0, cz + sz * (hw - 0.015) - 0.011); own(g, shell); } } // the two side walls
  const hTop = new V3(0.02, 0.07 + 0.235, 0).applyMatrix4(sub.matrix); group.userData.ctrlPt = hTop.add(new V3(0, CF, 0)); // the hand at the handle's top, to lift it out
}
NEWK.add('infseat'); Object.assign(NEWGEO, { infseat: infseatGeo }); DETAIL.infseat = [MAT_ROW];
/* first class: one wide seat in its own suite. A high shell round it, a side console with a lamp on my right, an ottoman in front
   (it doubles as the foot of the bed), a big screen on the suite's front wall; on Play the seat goes into a flat bed is too much: the back reclines further */
const PLANEF = { sw: 0.58, seat: 0.45, cd: 0.5, rec: 0.3, back: 0.88, leg: 0.45 }; // the back 88 cm (its top about 1.27 m up, the head pillow at the head)
const planeFMine = (W, D) => ({ x: 0.08, zb: -D + 0.8 }); // room behind for the back to go flat
const planeFPos = () => (S.look === 'planeF' && dv('fpos')) || 'seat';
const planeFA = () => ({ seat: Math.PI / 2 - PLANEF.rec, relax: deg(42), bed: deg(1) })[planeFPos()]; // the back from the floor
function planeFGeo(group, W, D, H) {
  const own = meshIn(group), P = PLANEF, me = planeFMine(W, D), cush = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.8 }), { color: mats.foam.color }), shell = new THREE.MeshStandardMaterial({ color: 0xe7e2da, roughness: 0.45 }), wood = new THREE.MeshStandardMaterial({ color: 0x6b4b34, roughness: 0.5 }), dark = new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: 0.5 });
  const xc = me.x, zb = me.zb, pos = planeFPos(), lift = { seat: 0, relax: 0.55, bed: 1 }[pos];
  own(new RoundedBoxGeometry(P.sw, 0.14, P.cd, 3, 0.04).translate(xc, P.seat - 0.07, zb + P.cd / 2), cush); // the seat
  own(new RoundedBoxGeometry(P.sw + 0.04, P.seat - 0.14, P.cd - 0.08, 2, 0.02).translate(xc, (P.seat - 0.14) / 2, zb + P.cd / 2 - 0.02), shell); // the plinth under it
  const bk = new THREE.Group(); bk.position.set(xc, P.seat - 0.03, zb + 0.02); bk.rotation.x = -(Math.PI / 2 - planeFA()); group.add(bk); const ob = meshIn(bk); // the back: upright, eased back, or flat
  ob(new RoundedBoxGeometry(P.sw, P.back, 0.13, 3, 0.04).translate(0, P.back / 2 + 0.01, -0.05), cush); ob(new RoundedBoxGeometry(P.sw * 0.7, 0.16, 0.05, 3, 0.025).translate(0, 0.8, 0.02), cush); // the back, the head pillow (head about 80 cm up the back)
  const lg = new THREE.Group(); lg.position.set(xc, P.seat - 0.06, zb + P.cd - (lift ? 0.01 : 0.16)); lg.rotation.x = -Math.PI / 2 * lift; group.add(lg); meshIn(lg)(new RoundedBoxGeometry(P.sw - 0.02, lift ? P.leg : 0.32, 0.08, 3, 0.03).translate(0, lift ? -P.leg / 2 : -0.16, 0.0), cush); // the leg rest: stowed under the seat (clear of the calves), raised, or level with the seat
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.1, 0.16, P.cd + 0.04, 2, 0.03).translate(xc + sx * (P.sw / 2 + 0.05), P.seat + (pos === 'bed' ? -0.02 : 0.12), zb + P.cd / 2 - 0.02), shell); // the armrests (down flush in bed)
  const cx = xc - P.sw / 2 - 0.1 - 0.21;
  own(new RoundedBoxGeometry(0.42, 0.62, 1.4, 2, 0.02).translate(cx, 0.31, zb + 0.2), shell); own(new RoundedBoxGeometry(0.4, 0.02, 1.38, 2, 0.008).translate(cx, 0.63, zb + 0.2), wood); // the side console on my right (-x), its wood top
  own(new THREE.CylinderGeometry(0.012, 0.016, 0.3, 12).translate(cx + 0.1, 0.79, zb - 0.1), dark); own(new THREE.ConeGeometry(0.07, 0.08, 20, 1, true).translate(cx + 0.1, 0.96, zb - 0.1), shell); own(new THREE.CylinderGeometry(0.009, 0.012, 0.062, 12).translate(cx + 0.1, 0.966, zb - 0.1), dark); own(new THREE.SphereGeometry(0.016, 12, 8).translate(cx + 0.1, 0.945, zb - 0.1), bulbMat); // a reading lamp: the socket runs up the stem to the shade's crown, the bulb under it
  own(new RoundedBoxGeometry(0.05, H, D - 0.1, 2, 0.015).translate(Math.max(-W / 2 + 0.025, cx - 0.24), H / 2, -D / 2), shell); // the suite's walls: beyond the console, the aisle side open in the middle, the front
  const wx = W / 2 - 0.02; own(new RoundedBoxGeometry(0.05, H, 0.7, 2, 0.015).translate(wx, H / 2, -D + 0.4), shell); own(new RoundedBoxGeometry(0.05, H, 0.4, 2, 0.015).translate(wx, H / 2, -0.25), shell);
  own(new RoundedBoxGeometry(W - 0.04, H, 0.05, 2, 0.015).translate(0, H / 2, -0.03), shell); own(new RoundedBoxGeometry(W - 0.04, H, 0.05, 2, 0.015).translate(0, H / 2, -D + 0.03), shell);
  own(new RoundedBoxGeometry(0.62, 0.36, 0.03, 2, 0.008).translate(xc, 1.05, -0.07), dark); // the screen on the front wall
  const oz = zb + P.cd + P.leg + 0.02, od = Math.max(0.3, -0.07 - oz); own(new RoundedBoxGeometry(P.sw - 0.04, 0.36, od, 3, 0.03).translate(xc, 0.18, oz + od / 2), shell); own(new RoundedBoxGeometry(P.sw - 0.06, 0.05, od - 0.02, 3, 0.02).translate(xc, 0.385, oz + od / 2), cush); // the ottoman: the foot of the bed
  own(new THREE.BoxGeometry(W + 0.2, 0.012, D + 0.2).translate(0, 0.006, -D / 2), new THREE.MeshStandardMaterial({ color: 0x4f5560, roughness: 0.95 })); // the carpet
}
DETAIL.planeF = [{ k: 'fpos', ko: '좌석 모드', en: 'Seat mode', opts: [['seat', '앉기', 'Upright'], ['relax', '휴식', 'Relax'], ['bed', '침대 (눕기)', 'Flat bed']], def: 'seat' }];
/* theatre / cinema seats: a row of three on a riser, each seat folds up on its own spring when nobody is on it; the person sits in the middle one
   (it folds down for them). Armrests with cup holders between; the backs of the row in front at 95 cm */
const THEAT = { sw: 0.52, aw: 0.07, seat: 0.44, cd: 0.46, rec: 0.2, pitch: 0.95 };
const theatMine = (W, D) => ({ x: 0, zb: -D + 0.24 });
function theatreGeo(group, W, D, H) {
  const own = meshIn(group), P = THEAT, me = theatMine(W, D), cush = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.9 }), { color: mats.foam.color }), side = new THREE.MeshStandardMaterial({ color: 0x2e3034, roughness: 0.6 }), cup = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.5 });
  const sat = S.mode === 'use' && human.visible && !carried();
  const seatAt = (xc, zb, down, backOnly) => {
    const bk = new THREE.Group(); bk.position.set(xc, P.seat, zb); bk.rotation.x = -P.rec; group.add(bk); const ob = meshIn(bk); // the back, a little reclined
    ob(new RoundedBoxGeometry(P.sw - 0.02, 0.62, 0.12, 3, 0.04).translate(0, 0.33, -0.05), cush); ob(new RoundedBoxGeometry(P.sw, 0.66, 0.03, 2, 0.01).translate(0, 0.33, -0.12), side); for (const k of [-1, 1]) ob(new RoundedBoxGeometry(0.024, 0.14, 0.11, 2, 0.006).translate(k * (P.sw / 2 + 0.004), 0.09, -0.075), side); // the back's side brackets, bolted to the standards
    if (backOnly) return;
    const pv = new THREE.Group(); pv.position.set(xc, P.seat - 0.1, zb + 0.06); pv.rotation.x = down ? 0 : -Math.PI / 2 + 0.12; group.add(pv); const op = meshIn(pv); // the flip seat on its pivot at the back
    op(new RoundedBoxGeometry(P.sw - 0.03, 0.1, P.cd - 0.04, 3, 0.03).translate(0, 0.05, (P.cd - 0.04) / 2), cush); op(new RoundedBoxGeometry(P.sw - 0.04, 0.02, P.cd - 0.06, 2, 0.006).translate(0, -0.005, (P.cd - 0.06) / 2), side);
    for (const k of [-1, 1]) { op(new RoundedBoxGeometry(0.02, 0.07, 0.09, 2, 0.006).translate(k * (P.sw / 2 - 0.006), 0.02, 0.04), side); op(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 16).rotateZ(Math.PI / 2).translate(k * (P.sw / 2 + 0.001), 0, 0.02), side); } // the seat's hinge brackets, pinned into the standards either side
  };
  const arm = (x, zb) => { own(new RoundedBoxGeometry(P.aw, P.seat + 0.18, 0.5, 2, 0.015).translate(x, (P.seat + 0.18) / 2, zb + 0.18), side); own(new RoundedBoxGeometry(P.aw + 0.01, 0.025, 0.46, 2, 0.01).translate(x, P.seat + 0.19, zb + 0.18), cush); // the standard with the armrest on top
    const cy = P.seat + 0.15, cz = zb + 0.43; own(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 24, 1, true).translate(x, cy, cz), cup); own(new THREE.TorusGeometry(0.045, 0.008, 8, 24).rotateX(Math.PI / 2).translate(x, cy + 0.05, cz), cup); own(new THREE.CircleGeometry(0.04, 20).rotateX(-Math.PI / 2).translate(x, cy - 0.049, cz), cup); own(new RoundedBoxGeometry(0.04, 0.03, 0.06, 2, 0.01).translate(x, cy + 0.03, cz - 0.05), side); }; // a cup holder ring at its front: the cup, its rim, its floor, the arm into the standard
  const drink = (x, zb) => { const cy = P.seat + 0.1, cz = zb + 0.43, paper = new THREE.MeshStandardMaterial({ color: 0xe23b2f, roughness: 0.7 }), lid = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.4 }); // a big soft-drink cup in my right holder: tapered paper cup, white lid, a straw
    own(new THREE.CylinderGeometry(0.047, 0.035, 0.17, 24).translate(x, cy + 0.085, cz), paper); own(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 24).translate(x, cy + 0.176, cz), lid); own(new THREE.CylinderGeometry(0.044, 0.044, 0.008, 24).translate(x, cy + 0.185, cz), lid);
    own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.1, 8).rotateZ(0.12).translate(x - 0.005, cy + 0.23, cz), new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.4 })); };
  const step = P.sw + P.aw;
  for (const i of [-1, 0, 1]) seatAt(me.x + i * step, me.zb, i === 0 && sat, false);
  for (const i of [-1.5, -0.5, 0.5, 1.5]) arm(me.x + i * step, me.zb);
  if (!S.propOff) drink(me.x - 0.5 * step, me.zb); // my drink in the holder on my right
  const zf = me.zb + P.pitch; for (const i of [-1, 0, 1]) seatAt(me.x + i * step, zf, false, true); for (const i of [-1.5, -0.5, 0.5, 1.5]) arm(me.x + i * step, zf); // the row in front (backs and standards)
  own(new THREE.BoxGeometry(W + 0.2, 0.012, D + 0.2).translate(0, 0.006, -D / 2), new THREE.MeshStandardMaterial({ color: 0x3b2a2a, roughness: 0.95 })); // the carpet
}
Object.assign(NEWGEO, { planeF: planeFGeo, theatre: theatreGeo });
for (const k of ['crib', 'plane', 'planeF', 'theatre']) NEWK.add(k); // their own option rows
/* pet beds and houses: a round donut cushion, a square bolster bed (low at the front to step in), a soft dome house with a round door for a cat, a wooden dog house with a gable roof and an arched door. The door and the open side face the front (+z) */
function pethouseGeo(group, W, D, H) {
  if (S.style === 'cabinet' || S.style === 'cabinetP') return dogCabGeo(group, W, D, H);
  if (S.style === 'tent') return dogTentGeo(group, W, D, H);
  const own = meshIn(group), V = V3, cz = -D / 2, st = S.style || 'round', main = mats.foam.color.getHex(), cream = 0xeee6d8;
  const soft = (sdf, col, lo, hi) => { const g = sdfMesh(sdf, col, lo, hi, Math.max(W, D, H) / (st === "dome" ? 140 : 100)); g.translate(0, 0, cz); own(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: Math.max(0.6, mats.foam.roughness ?? 0.95), metalness: Math.min(0.2, mats.foam.metalness ?? 0), map: mats.foam.map || null, normalMap: mats.foam.normalMap || null })); }; // the fabric follows the picked material's texture and sheen
  if (st === 'round') {
    const R = Math.min(W, D) / 2, rb = Math.min(H * 0.5, R * 0.3), Rm = R - rb, ph = Math.min(0.06, H * 0.35);
    const sdf = (x, y, z) => { const rr = Math.hypot(x, z), bol = Math.hypot(rr - Rm, (y - rb) * 1.08) - rb, pad = Math.max(rr - Rm, Math.abs(y - ph / 2) - ph / 2) - 0.012; return sdSmin(bol, pad, 0.03); };
    soft(sdf, (x, y, z) => (Math.hypot(x, z) < Rm - rb * 0.25 && y < ph + 0.02 ? cream : main), new V(-R - 0.02, -0.004, -R - 0.02), new V(R + 0.02, H + 0.02, R + 0.02));
    group.userData.petSpot = new V(0, ph, cz); return;
  }
  if (st === 'rect') {
    const hw = W / 2, hd = D / 2, rb = Math.min(H * 0.5, hw * 0.24, hd * 0.3), rf = rb * 0.5, ph = Math.min(0.07, H * 0.35);
    const cap = (x, y, z, a, b, r) => sdCone(x, y, z, a, b, r, r);
    const sdf = (x, y, z) => {
      const back = cap(x, y, z, new V(-hw + rb, rb, -hd + rb), new V(hw - rb, rb, -hd + rb), rb), l = cap(x, y, z, new V(-hw + rb, rb, -hd + rb), new V(-hw + rb, rb * 0.9, hd - rb), rb), r = cap(x, y, z, new V(hw - rb, rb, -hd + rb), new V(hw - rb, rb * 0.9, hd - rb), rb);
      const front = cap(x, y, z, new V(-hw + rb, rf, hd - rf), new V(hw - rb, rf, hd - rf), rf);
      const bx = Math.max(Math.abs(x) - (hw - 0.015), Math.abs(y - ph / 2) - ph / 2, Math.abs(z) - (hd - 0.015)) - 0.012;
      return sdSmin(sdSmin(Math.min(back, l, r, front), bx, 0.03), Infinity, 1);
    };
    soft(sdf, (x, y, z) => (Math.abs(x) < hw - rb * 1.6 && z > -hd + rb * 1.6 && z < hd - rf * 1.8 && y < ph + 0.02 ? cream : main), new V(-hw - 0.03, -0.004, -hd - 0.03), new V(hw + 0.03, H + 0.03, hd + 0.03));
    group.userData.petSpot = new V(0, ph, cz); return;
  }
  if (st === 'dome') {
    const R = Math.min(W, D) / 2, t = Math.max(0.025, R * 0.12), Hd = H, rd = Math.min(R * 0.42, H * 0.3), yd = rd + 0.05;
    const sdf = (x, y, z) => {
      const out = Math.hypot(x / R, (y) / Hd, z / R) - 1, inn = Math.hypot(x / (R - t), y / (Hd - t), z / (R - t)) - 1;
      let d = Math.max(out * Math.min(R, Hd), -inn * Math.min(R - t, Hd - t)); d = Math.max(d, -y);
      const door = Math.max(Math.hypot(x, y - yd) - rd, -z); d = Math.max(d, -door + 0.004); // the round door, through the front only
      const pad = Math.max(Math.hypot(x, z) - (R - t * 0.6), Math.abs(y - 0.025) - 0.025) - 0.006; return Math.min(d, pad);
    };
    soft(sdf, (x, y, z) => (y < 0.05 && Math.hypot(x, z) < R - t * 0.9 ? cream : main), new V(-R - 0.02, -0.004, -R - 0.02), new V(R + 0.02, H + 0.02, R + 0.02));
    group.userData.petSpot = new V(0, 0.05, cz); return;
  }
  /* the wooden dog house */
  const wood = new THREE.MeshStandardMaterial({ color: 0xc89b68, roughness: 0.8 }), dark = new THREE.MeshStandardMaterial({ color: 0x8b6440, roughness: 0.8 }), t = 0.018, fh = 0.06, hw = W / 2;
  const ov = Math.min(0.08, W * 0.1), ya = H - 0.03, hwall = fh + (H - fh) * 0.58, slope = (ya - hwall) / hw;
  own(new THREE.BoxGeometry(W + 0.02, fh, D + 0.02).translate(0, fh / 2, cz), dark); // the raised floor, off the ground
  const gable = (hole) => { const s = new THREE.Shape(); s.moveTo(-hw, fh); s.lineTo(hw, fh); s.lineTo(hw, hwall); s.lineTo(0, ya); s.lineTo(-hw, hwall); s.closePath(); if (hole) { const dw = W * 0.21, dh = (hwall - fh) * 0.82, h = new THREE.Path(); h.moveTo(-dw, fh + 0.004); h.lineTo(dw, fh + 0.004); h.lineTo(dw, fh + dh - dw); h.absarc(0, fh + dh - dw, dw, 0, Math.PI, false); h.lineTo(-dw, fh + 0.004); s.holes.push(h); } return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 24 }); };
  own(gable(true).translate(0, 0, -t), wood); own(gable(false).translate(0, 0, -D), wood); // the front with its arched door, the back
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(t, hwall - fh, D - 2 * t).translate(sx * (hw - t / 2), (fh + hwall) / 2, cz), wood); // the side walls
  for (let i = 1; i < 6; i++) for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.002, 0.004, D - 2 * t).translate(sx * (hw + 0.0005), fh + (i * (hwall - fh)) / 6, cz), dark); // the siding lines
  { const dw = W * 0.21, dh = (hwall - fh) * 0.82, trim = new THREE.Shape(); trim.moveTo(-dw - 0.025, fh); trim.lineTo(dw + 0.025, fh); trim.lineTo(dw + 0.025, fh + dh - dw); trim.absarc(0, fh + dh - dw, dw + 0.025, 0, Math.PI, false); trim.closePath();
    const h = new THREE.Path(); h.moveTo(-dw, fh); h.lineTo(dw, fh); h.lineTo(dw, fh + dh - dw); h.absarc(0, fh + dh - dw, dw, 0, Math.PI, false); h.closePath(); trim.holes.push(h); own(new THREE.ExtrudeGeometry(trim, { depth: 0.008, bevelEnabled: false, curveSegments: 24 }), dark); } // the door's trim
  const dx = hw + ov, dy = slope * dx, L = Math.hypot(dx, dy), a = Math.atan2(dy, dx), rt = 0.024;
  for (const sx of [-1, 1]) { const g = new RoundedBoxGeometry(L + 0.01, rt, D + ov * 2, 2, 0.006); g.translate(sx * L / 2, rt / 2, 0); g.rotateZ(-sx * a); g.translate(0, ya + 0.004, cz); own(g, mats.foam); } // the roof's two slopes, overhanging
  own(new THREE.CylinderGeometry(0.018, 0.018, D + ov * 2 + 0.01, 16).rotateX(Math.PI / 2).translate(0, ya + rt + 0.004, cz), dark); // the ridge cap
  { const pad = new RoundedBoxGeometry(W - 2 * t - 0.02, 0.03, D - 2 * t - 0.02, 2, 0.012); pad.translate(0, fh + 0.015, cz); own(pad, new THREE.MeshStandardMaterial({ color: cream, roughness: 0.95 })); } // a cushion inside
  group.userData.petSpot = new V(0, fh + 0.03, cz);
}
NEWK.add('pethouse'); NEWGEO.pethouse = pethouseGeo; DETAIL.pethouse = [MAT_ROW, { ...FRAME_ROW('wood'), show: () => S.style === 'cabinet' }];

/* ---------- cutlery: spoon, fork, table knife, chopsticks (held), and a restaurant place setting ---------- */
/* a piece laid out along +y from its butt (y = 0) to its tip (y = L), its width along x, its face (the bowl's hollow, the fork's curve) toward +z */
/* a stamped strip of steel or a moulded handle, butt (y = yA) to (y = yB), its section a flat lens: half-width Wd(y), top face at zc(y) - dip(x, y) + crown(r, y), thickness th(y) under it (the under face crowned by botK of the top's crown, negative to dome it the other way) */
function stampStrip(yA, yB, N, Wd, zc, th, dip, crown, botK = 0.6) { const M = 18, pos = [], idx = [], T = [], B = [];
    for (let i = 0; i <= N; i++) { const u = i / N, y = yA + (yB - yA) * (0.5 - 0.5 * Math.cos(Math.PI * u)) * 0 + (yB - yA) * u, w = Wd(y), t = th(y), rowT = [], rowB = [];
      for (let j = 0; j <= M; j++) { const r = -Math.cos((Math.PI * j) / M), x = r * w, z = zc(y) - dip(x, y) + crown(r, y); rowT.push(pos.length / 3); pos.push(x, y, z); rowB.push(pos.length / 3 + 0); pos.push(x, y, z - t + crown(r, y) * botK - (botK < 0 ? 0 : 0)); }
      T.push(rowT); B.push(rowB); }
    const quad = (a, b, c, d) => idx.push(a, b, c, b, d, c); // a b on one row, c d on the next
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { quad(T[i][j], T[i][j + 1], T[i + 1][j], T[i + 1][j + 1]); quad(B[i][j + 1], B[i][j], B[i + 1][j + 1], B[i + 1][j]); }
    const side = (j, out) => { const base = pos.length / 3; for (let i = 0; i <= N; i++) { pos.push(pos[T[i][j] * 3], pos[T[i][j] * 3 + 1], pos[T[i][j] * 3 + 2], pos[B[i][j] * 3], pos[B[i][j] * 3 + 1], pos[B[i][j] * 3 + 2]); } for (let i = 0; i < N; i++) { const t0 = base + 2 * i, b0 = t0 + 1, t1 = t0 + 2, b1 = t0 + 3; if (out) idx.push(t0, b0, t1, b0, b1, t1); else idx.push(t0, t1, b0, b0, t1, b1); } };
    side(M, true); side(0, false);
    const cap = (i, back) => { const base = pos.length / 3; for (let j = 0; j <= M; j++) { pos.push(pos[T[i][j] * 3], pos[T[i][j] * 3 + 1], pos[T[i][j] * 3 + 2], pos[B[i][j] * 3], pos[B[i][j] * 3 + 1], pos[B[i][j] * 3 + 2]); } for (let j = 0; j < M; j++) { const t0 = base + 2 * j, b0 = t0 + 1, t1 = t0 + 2, b1 = t0 + 3; if (back) idx.push(t0, t1, b0, b0, t1, b1); else idx.push(t0, b0, t1, b0, b1, t1); } };
    cap(0, true); cap(N, false);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* a table fork as one stamped piece, butt (y = 0) to tine tips (y = L), its curve toward +z: the handle like the spoon's, rising above the head, narrowing to a slim neck,
   the shoulders flaring out into the head, four tines tapering to rounded points; the head dips and then curls its tips up again, the way a fork's head is pressed */
function forkBody(L, hmat, steel) {
  const s = L / 0.205, hd = Math.min(0.064, L * 0.31), y1 = L - hd, w = Math.min(0.026, L * 0.128), n = 4, tl = hd * 0.56, yr = L - tl, gap = w * 0.085, tw = (w - (n - 1) * gap) / n, ys = L * 0.5, cl = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, y) => { const u = cl((y - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const zc = (y) => 0.0062 * s * (1 - sm(L * 0.4, y1, y)) + (y > y1 ? -0.0036 * s * Math.sin(Math.PI * Math.min(1, (y - y1) / hd)) + 0.0068 * s * ((y - y1) / hd) ** 2 : 0);
  const hw = (y) => { const u = cl(y / (y1 - 0.008 * s), 0, 1); let v = 0.0023 * s + 0.0042 * s * Math.pow(1 - u, 1.35); const re = 0.0065 * s; if (y < re) v *= Math.sqrt(Math.max(0, 1 - ((re - y) / re) ** 2)); return v; };
  const fl = (y) => (w / 2) * Math.pow(sm(y1 - 0.016 * s, yr - 0.002 * s, y), 0.85), Wd = (y) => { const a = hw(y), b = fl(y), k = 0.0016 * s; return Math.max(0.00005, (a + b + Math.sqrt((a - b) ** 2 + k * k)) / 2 - k / 2); };
  const th = (y) => 0.0025 * s + 0.0006 * s * sm(L * 0.4, y1 - 0.01 * s, y) - 0.0007 * s * sm(y1 - 0.005 * s, yr, y), crown = (r, y) => 0.00045 * s * (1 - r * r) * (1 - sm(y1 - 0.02 * s, y1, y)), flat = () => 0;
  const out = [[stampStrip(0, ys, 60, Wd, zc, th, flat, crown), hmat], [stampStrip(ys, yr + 0.0015 * s, 70, Wd, zc, th, flat, crown), steel]];
  for (let i = 0; i < n; i++) { const xc = -w / 2 + tw / 2 + i * (tw + gap), ti = (y) => { const u = cl((y - yr) / tl, 0, 1), te = 0.0032 * s; let v = (tw / 2) * (1 - 0.42 * u); if (y > L - te) v *= Math.sqrt(Math.max(0.0001, 1 - ((y - (L - te)) / te) ** 2)); return v; }; // a tine, slimming toward its point, its end rounded
    out.push([stampStrip(yr - 0.0008 * s, L, 30, ti, zc, (y) => 0.0021 * s - 0.0004 * s * cl((y - yr) / tl, 0, 1), flat, flat).translate(xc, 0, 0), steel]); }
  return out;
}
/* a table knife's handle and bolster, moulded: a lens section (flat-sided, domed on both faces), swelling a little to its rounded butt; the steel bolster tapering into the blade's root */
function knifeHandle(L, hl, hmat, steel, slim) {
  const s = L / 0.23, k = slim ? 0.85 : 1, cl = (v, a, b) => Math.min(b, Math.max(a, v)), flat = () => 0;
  const Wd = (y) => { let v = (0.0056 + 0.0018 * Math.pow(1 - cl(y / hl, 0, 1), 1.5)) * s * k; const re = 0.0068 * s; if (y < re) v *= Math.sqrt(Math.max(0, 1 - ((re - y) / re) ** 2)); return v; };
  const tf = 0.0042 * s * k, zc = () => tf / 2, crown = (r) => 0.0021 * s * k * (1 - r * r);
  const bW = () => Wd(hl), bT = (y) => { const u = cl((y - hl) / (0.007 * s), 0, 1); return tf * (1 - u) + 0.0016 * s * u; }, bC = (r, y) => crown(r) * (1 - cl((y - hl) / (0.007 * s), 0, 1)); // the bolster as wide as the handle's end, its edges running on from the handle's, thinning down to the blade
  return [[stampStrip(0, hl, 60, Wd, zc, () => tf, flat, crown, -2), hmat], [stampStrip(hl - 0.0005, hl + 0.007 * s, 16, bW, (y) => bT(y) / 2, bT, flat, bC, -2), steel]];
}
/* a table spoon as one stamped piece, butt (y = 0) to tip (y = L), its hollow toward +z: the handle widest at its rounded end and tapering in one long line to a slender neck, the neck flaring into an egg-shaped bowl (fuller toward the tip), shallow, its steel thinning from the neck into the bowl; the handle rises above the bowl's rim. Two parts cut across at the handle's end of the neck: the handle in the product's colour, the rest steel */
function spoonBody(L, hmat, steel) {
  const s = L / 0.2, bl = 0.058 * s, bw = 0.04 * s, yc = L - bl / 2, dep = 0.0072 * s, ys = L * 0.52, cl = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, y) => { const u = cl((y - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const stemW = (y) => { if (y >= yc) return 0; const u = cl(y / (L - bl + 0.004 * s), 0, 1); let w = 0.0024 * s + 0.0041 * s * Math.pow(1 - u, 1.35); const re = 0.0065 * s; if (y < re) w *= Math.sqrt(Math.max(0, 1 - ((re - y) / re) ** 2)); return w; }; // half-widths
  const bowlW = (y) => { const v = (y - yc) / (bl / 2); return Math.abs(v) >= 1 ? 0 : (bw / 2) * Math.sqrt(1 - v * v) * (1 + 0.1 * v); };
  const Wd = (y) => { const a = stemW(y), b = bowlW(y), k = 0.0016 * s; return Math.max(0.00005, (a + b + Math.sqrt((a - b) ** 2 + k * k)) / 2 - k / 2); }; // the two outlines blended into one, no corner where the neck meets the bowl
  const zc = (y) => 0.0068 * s * (1 - sm(L * 0.42, L - bl + 0.006 * s, y)) + 0.0012 * s * sm(L - 0.012 * s, L, y); // the rim line: the handle up, the tip turned up a touch
  const dip = (x, y) => { const v = (y - yc) / (bl / 2); if (Math.abs(v) >= 1) return 0; const w = bowlW(y), r = w > 1e-5 ? cl(Math.abs(x) / w, 0, 1) : 1; return dep * Math.pow(1 - v * v, 1.15) * (1 - r * r); }; // the hollow
  const th = (y) => 0.0024 * s + 0.0007 * s * sm(L * 0.45, L - bl, y) - 0.0018 * s * sm(L - bl, L - bl * 0.55, y); // a little thicker at the neck, thin in the bowl
  const crown = (r, y) => 0.00045 * s * (1 - r * r) * (1 - sm(L - bl - 0.01 * s, L - bl + 0.01 * s, y)); // the handle's face softly domed
  const build = (yA, yB, N) => stampStrip(yA, yB, N, Wd, zc, th, dip, crown);
  return [[build(0, ys, 70), hmat], [build(ys, L, 110), steel]];
}
function cutlPieces(kind, L, hmat, steel) {
  const out = [], V2 = THREE.Vector2;
  const flat = (pts, t, bev) => { const sh = new THREE.Shape(pts.map((p) => new V2(p[0], p[1]))); const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.0002, t - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 16 }); g.translate(0, 0, -(t - 2 * bev) / 2); return g; };
  if (kind === 'spoon' || kind === 'fork' || kind === 'dspoon' || kind === 'dfork' || kind === 'sfork') {
    const isF = kind.includes('fork'); // the handle sits up above the bowl's rim
    if (!isF) { for (const part of spoonBody(L, hmat, steel)) out.push(part); } // one continuous piece: handle, neck and bowl flowing into each other
    if (isF) for (const part of forkBody(L, hmat, steel)) out.push(part); // one stamped piece, the tines split from the head
  } else if (kind === 'knife' || kind === 'bknife') { const hl = L * 0.44;
    for (const part of knifeHandle(L, hl, hmat, steel, kind === 'bknife')) out.push(part); // the moulded handle and the bolster
    const sk = L / 0.23, bk = kind === 'bknife', hwe = 0.0056 * sk * (bk ? 0.85 : 1), b = (bk ? 0.019 : 0.017) * sk, y0 = hl + 0.007 * sk, e = hwe - b, rr = (bk ? 0.007 : 0.0025) * sk, yE = y0 + (L - y0) * (bk ? 0.42 : 0.6); // the blade: its spine (+x) straight on from the handle's and bolster's edge, the heel dropping below the handle's other edge to the edge (-x), straight, then a belly curving up to a tip on the spine line (broad and round on a butter knife)
    const P = [[hwe, y0], [-hwe, y0]];
    for (let i = 1; i <= 6; i++) { const t = i / 6, u = t * t * (3 - 2 * t); P.push([-hwe + (e + hwe) * u, y0 + 0.008 * sk * t]); } // the heel: a soft drop from the bolster's edge
    P.push([e, yE]);
    for (let i = 1; i <= 16; i++) { const th = (i / 16) * Math.PI / 2; P.push([hwe - rr - (hwe - rr - e) * Math.cos(th), yE + (L - yE) * Math.sin(th)]); } // the belly up to the tip
    for (let i = 1; i < 6; i++) { const th = Math.PI / 2 - (i / 6) * Math.PI / 2; P.push([hwe - rr + rr * Math.cos(th), L - rr + rr * Math.sin(th)]); } // the tip rounded into the spine
    P.push([hwe, L - rr]);
    out.push([flat(P, 0.0016, 0.0003), steel]);
    if (kind === 'knife') for (let i = 0; i < 18; i++) out.push([new THREE.BoxGeometry(0.0006, 0.0018, 0.0017).translate(e + 0.0006, y0 + 0.012 + (yE - y0 - 0.014) * (i / 17), 0), steel]); // a fine serration along the edge
  }
  return out;
}
/* one chopstick, butt (y = 0) to tip (y = L): flat stainless, square at the tip, a coloured band at the top */
function chopStick(L, hmat, steel) { const g = new THREE.CylinderGeometry(0.0021, 0.0036, L, 4, 1).rotateY(Math.PI / 4).scale(1.35, 1, 0.62).translate(0, L / 2, 0); const band = new THREE.CylinderGeometry(0.0037, 0.0038, L * 0.3, 4, 1).rotateY(Math.PI / 4).scale(1.4, 1, 0.68).translate(0, L * 0.15, 0); return [[g, steel], [band, hmat]]; }
function cutlGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'spoon', cz = -D / 2, steel = new THREE.MeshStandardMaterial({ color: 0xd9dde0, metalness: 0.85, roughness: 0.24, side: THREE.DoubleSide, envMap: mats.metal.envMap || null });
  if (st === 'chop') { for (const [g, m] of chopStick(H, mats.foam, steel)) own(g.clone().translate(0.0055, 0, cz), m);
    const lo = new THREE.Group(); lo.name = 'lowerStick'; lo.position.set(-0.0055, 0, cz); for (const [g, m] of chopStick(H, mats.foam, steel)) { const x = new THREE.Mesh(g, m); x.castShadow = true; x.userData.own = true; lo.add(x); } group.add(lo); return; }
  for (const [g, m] of cutlPieces(st, H, mats.foam, steel)) own(g.translate(0, 0, cz), m);
}
NEWK.add('cutl'); NEWGEO.cutl = cutlGeo;
/* a restaurant place setting on the table: the plate in the middle with a folded napkin, forks on the left, knife and soup spoon on the right, the dessert fork and spoon above, the bread plate top left with its butter knife, water and wine glasses top right */
function cutsetGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, V2 = THREE.Vector2, steel = new THREE.MeshStandardMaterial({ color: 0xd9dde0, metalness: 0.85, roughness: 0.24, side: THREE.DoubleSide, envMap: mats.metal.envMap || null });
  const china = new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.25 }), glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.9, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  const lay = (kind, L, x, z, ang = 0, base = 0) => { const ps = cutlPieces(kind, L, mats.foam, steel); let lo = Infinity; for (const [g] of ps) { g.rotateX(-Math.PI / 2); g.rotateY(ang); g.computeBoundingBox(); lo = Math.min(lo, g.boundingBox.min.y); } for (const [g, m] of ps) { g.translate(x, -lo + base, z); own(g, m); } }; // laid flat, the tip away from the diner (-z), face up
  const plate = (R, x, z, h) => { own(new THREE.LatheGeometry([new V2(0, 0), new V2(R * 0.32, 0), new V2(R * 0.36, 0.0045), new V2(R * 0.62, 0.006), new V2(R * 0.74, h * 0.55), new V2(R, h), new V2(R * 0.995, h + 0.002), new V2(R * 0.72, h * 0.75), new V2(R * 0.6, h * 0.45), new V2(0, h * 0.45)], 64).translate(x, 0, z), china); };
  const zc = cz + 0.03, R = 0.135; plate(R, 0, zc, 0.022); // the dinner plate, the diner's side toward +z
  { const fy = 0.022 * 0.45, M = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r }); // the main course on the plate's well: a steak, a mound of mash, asparagus, a cherry tomato, a pool of sauce
    const st = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, r = 1 + 0.12 * Math.cos(2 * a) + 0.05 * Math.sin(3 * a); (i ? st.lineTo.bind(st) : st.moveTo.bind(st))(Math.cos(a) * 0.05 * r, Math.sin(a) * 0.036 * r); }
    own(new THREE.ExtrudeGeometry(st, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 4, curveSegments: 6 }).rotateX(-Math.PI / 2).rotateY(0.3).translate(-0.022, fy + 0.005, zc - 0.012), M(0x5a2f1c, 0.55)); // the steak, seared
    for (let i = 0; i < 4; i++) own(new THREE.BoxGeometry(0.052 - Math.abs(i - 1.5) * 0.008, 0.0012, 0.003).rotateY(0.3 + 0.7).translate(-0.022 + (i - 1.5) * 0.016 * Math.cos(0.3), fy + 0.0245, zc - 0.012 + (i - 1.5) * 0.016 * Math.sin(-0.3)), M(0x2a150c, 0.7)); // its grill marks
    own(new THREE.SphereGeometry(0.03, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.75, 1).translate(0.045, fy, zc + 0.025), M(0xf0e2b8, 0.8)); own(new THREE.SphereGeometry(0.006, 10, 8).translate(0.045, fy + 0.023, zc + 0.025), M(0xd9a441, 0.4)); // the mash, a knob of butter on it
    for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.07, x = 0.03 + i * 0.006, z = zc - 0.035; own(new THREE.CylinderGeometry(0.0032, 0.0036, 0.09, 8).rotateZ(Math.PI / 2).rotateY(a).translate(x, fy + 0.0035 + i * 0.0008, z), M(0x5d8a3a, 0.5)); own(new THREE.ConeGeometry(0.0042, 0.012, 8).rotateZ(-Math.PI / 2).translate(0.051, 0, 0).rotateY(a).translate(x, fy + 0.0035 + i * 0.0008, z), M(0x4a7530, 0.5)); } // asparagus spears, their tips
    own(new THREE.SphereGeometry(0.011, 16, 12).translate(-0.07, fy + 0.011, zc + 0.04), M(0xc8281e, 0.25)); own(new THREE.CylinderGeometry(0.0012, 0.0012, 0.004, 6).translate(-0.07, fy + 0.023, zc + 0.04), M(0x3d6a2a)); // a cherry tomato with its stalk
    own(new THREE.CircleGeometry(0.035, 24).scale(1, 0.8, 1).rotateX(-Math.PI / 2).translate(-0.03, fy + 0.0004, zc + 0.0), M(0x5b2a17, 0.2)); // the jus pooled under the steak
  }
  { const nx = -R - 0.115, nz = zc + 0.02; own(new RoundedBoxGeometry(0.06, 0.008, 0.2, 2, 0.003).translate(nx, 0.004, nz), mats.foam); own(new RoundedBoxGeometry(0.058, 0.004, 0.18, 2, 0.0015).translate(nx + 0.001, 0.009, nz), mats.foam); } // the napkin folded in a long oblong, left of the forks
  const zN = zc + R - 0.01; // the near ends of the pieces line up with the plate's near edge
  lay('fork', 0.205, -R - 0.03, zN); lay('sfork', 0.18, -R - 0.06, zN); // the dinner fork, the salad fork outside it
  lay('knife', 0.23, R + 0.03, zN); lay('spoon', 0.2, R + 0.065, zN); // the knife (edge toward the plate), the soup spoon outside
  lay('dfork', 0.16, -0.075, zc - R - 0.02, -Math.PI / 2); lay('dspoon', 0.16, 0.075, zc - R - 0.045, Math.PI / 2); // above the plate: the dessert fork (handle left) and spoon (handle right)
  const bx = -R - 0.085, bz = zc - R - 0.03; plate(0.075, bx, bz, 0.014); lay('bknife', 0.15, bx + 0.075, bz - 0.022, Math.PI / 2, 0.0162); // laid across the top of the plate, handle right, blade left, its ends resting on the rim (above its lip) // the bread plate, the butter knife across it
  own(new THREE.BoxGeometry(0.03, 0.012, 0.022).translate(bx - 0.012, 0.0124, bz + 0.024), new THREE.MeshStandardMaterial({ color: 0xf3e3a2, roughness: 0.6 })); // a pat of butter
  const gx = R + 0.04, gz = zc - R - 0.02; own(new THREE.LatheGeometry([new V2(0, 0), new V2(0.036, 0), new V2(0.04, 0.12), new V2(0.038, 0.12), new V2(0.034, 0.005), new V2(0, 0.005)], 40).translate(gx - 0.035, 0, gz + 0.01), glass); // the water tumbler
  own(new THREE.LatheGeometry([new V2(0, 0), new V2(0.036, 0), new V2(0.004, 0.006), new V2(0.004, 0.1), new V2(0.03, 0.125), new V2(0.043, 0.17), new V2(0.036, H - 0.002), new V2(0.034, H - 0.003), new V2(0.04, 0.17), new V2(0.028, 0.128), new V2(0, 0.108)], 48).translate(gx + 0.035, 0, gz - 0.04), glass); // the wine glass behind it
}
NEWK.add('cutset'); NEWGEO.cutset = cutsetGeo;
/* held cutlery. Spoon, fork, chopsticks: a tripod (pen) grip, the shaft pinched between the thumb and forefinger pads, lying on the middle finger, back over the web; the
   chopsticks' lower stick fixed in the thumb's web and on the ring finger's tip, the two tips together. A knife: the pointer grip, the forefinger along its spine */
const PENT = { d: new V3(0.45, -0.72, 0.6), x: new V3(-0.15, -0.75, -0.67) }; // which way the pen points and the palm faces
function utensilHold(HD, P) {
  const pen = penLike(), st = pen ? 'pen' : S.style || 'spoon', L = P.H, ex = new V3(1, 0, 0), ey = new V3(0, 1, 0);
  const fit = (dh, D, Xp) => { const q1 = new THREE.Quaternion().setFromUnitVectors(dh, D), x1 = ex.clone().applyQuaternion(q1), a = x1.addScaledVector(D, -x1.dot(D)), b = Xp.clone().addScaledVector(D, -Xp.dot(D)); const phi = Math.atan2(D.dot(new V3().crossVectors(a, b)), a.dot(b)); const q = new THREE.Quaternion().setFromAxisAngle(D, phi).multiply(q1); return handFrame(ex.clone().applyQuaternion(q), ey.clone().applyQuaternion(q)); };
  if (st === 'knife') {
    const hr = 0.0045, A = new V3(HD.palmT / 2 + hr + 0.001, 0.12 * HD.palmLen, 0.3 * HD.palmW), B = new V3(HD.palmT / 2 + hr - 0.002, HD.palmLen + 0.02, HD.fingers[0].z), d = B.clone().sub(A).normalize();
    const sh0 = 0.03, sdf3 = (x, y, z) => { const p = new V3(x, y, z).sub(A), t = clamp(p.dot(d), sh0 - 0.012, sh0 - 0.012 + L * 0.44); return p.addScaledVector(d, -t).length() - hr * 1.4; }; // the handle runs from the heel of the hand to just past the curled fingers
    const f = HD.fingers.map((g, i) => (i === 0 ? [deg(8), deg(12), deg(6)] : solveClear({ sdf3 }, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85])));
    const hp = { f, ...thumbRest(HD, sdf3, f, new V3(0.2, 0.4, -0.9), A.clone().addScaledVector(d, 0.06).add(new V3(0, 0, -0.012))) };
    const F = fit(d, new V3(0.3, -0.45, 1).normalize(), new V3(0.1, -1, 0));
    const Xp = new V3(1, 0, 0).addScaledVector(d, -d.x).normalize(), Zp = new V3().crossVectors(Xp, d); // the edge (product -x) away from the palm, down toward the plate
    return { kind: 'utensil', hp, F, ub: [Xp, d, Zp], uo: A.clone().addScaledVector(d, sh0 - 0.012) };
  }
  // the sticks as lines in the hand; the fingers curl until they touch them, the thumb presses the upper one
  const Fg = HD.fingers, sr = st === 'chop' ? 0.0028 : pen ? (S.look === 'mbrush' && S.style === 'powder' ? 0.007 : Math.min(P.W, P.D) * (S.look === 'wpen' ? 0.5 : 0.35)) : 0.0045;
  const cap = (A, B, r) => (x, y, z) => { const p = new V3(x, y, z), ab = B.clone().sub(A), t = clamp(p.clone().sub(A).dot(ab) / ab.lengthSq(), 0, 1); return p.distanceTo(A.clone().addScaledVector(ab, t)) - r; };
  const W = new V3(0.002, Fg[0].y - 0.012, Math.min(Fg[0].z - 0.014, pen ? -Math.max(HD.palmW / 2, -Fg[0].z + Fg[0].r[0]) - sr - 0.001 : 0)); // clear of the palm's edge, however thick the pen: the upper stick rests in the web, on the forefinger's root
  const mf = [deg(46), deg(50), deg(28)], mp = digitPts(new V3(0, Fg[1].y, Fg[1].z), UP, FAX, Fg[1].L, mf), Q = mp[2].clone().lerp(mp[3], 0.55).add(new V3(0.002, 0, -(Fg[1].r[2] + sr) * 0.98)); // the middle finger's tip, its thumb side
  let du, dl, Tu, Tl, W2;
  if (st === 'chop') { W2 = new V3(0.016, Fg[0].y - 0.03, Fg[0].z - 0.008); dl = Q.clone().sub(W2).normalize(); Tl = W2.clone().addScaledVector(dl, L * 0.7); // the lower stick: deep in the web, on the middle finger's tip, fixed
    const it0 = digitPts(new V3(0, Fg[0].y, Fg[0].z), UP, FAX, Fg[0].L, [deg(30), deg(40), deg(22)])[3]; Tu = Tl.clone().add(new V3(-0.003, 0.0, -0.002)); du = Tu.clone().sub(W).normalize(); if (it0.y < 0) du.negate(); }
  else { Tu = Q.clone().add(new V3(-0.002, 0.004, -0.004)); du = Tu.clone().sub(W).normalize(); Tu = W.clone().addScaledVector(du, 0.08); } // a spoon or fork: on the middle finger's tip, pinched above by the forefinger and thumb
  const upS = cap(W.clone().addScaledVector(du, -0.06), W.clone().addScaledVector(du, 0.2), sr), loS = st === 'chop' ? cap(W2.clone().addScaledVector(dl, -0.06), Tl, sr) : () => 9, both = (x, y, z) => Math.min(upS(x, y, z), loS(x, y, z));
  const f = Fg.map((g, i) => (i === 1 ? mf : solveClear({ sdf3: i === 0 ? upS : both }, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, i === 0 ? [80, 95, 70] : [95, 105, 85])));
  const ip = digitPts(new V3(0, Fg[0].y, Fg[0].z), UP, FAX, Fg[0].L, f[0]), spot = ip[3].clone().add(new V3(0, -0.012, -0.012));
  const hp = { f, ...thumbRest(HD, upS, f, new V3(-0.3, 0.5, -0.8), spot) };
  const F = pen ? fit(du, PENT.d.clone().normalize(), PENT.x.clone().normalize()) : fit(du, new V3(0.45, -0.3, 1).normalize(), new V3(0.85, -0.45, 0).normalize()), up = new V3(UP.dot(F.x), UP.dot(F.y), UP.dot(F.z));
  const Zp = up.clone().addScaledVector(du, -up.dot(du)).normalize(), Xp = new V3().crossVectors(du, Zp);
  const front = { spoon: 0.125, fork: 0.125, pen: S.look === 'wpen' ? 0.07 : S.style === 'powder' ? 0.095 : 0.075 }[st], uo = st === 'chop' ? Tu.clone().addScaledVector(du, -L) : W.clone().addScaledVector(du, 0.045 + front - L); // a spoon: the pinch ~4.5 cm past the web, the bowl beyond
  const plan = { kind: 'utensil', hp, F, ub: [Xp, du, Zp], uo: st === 'chop' ? uo.addScaledVector(Xp, -0.0055) : uo };
  if (st === 'chop') plan.lower = { tip: Tl, back: Tl.clone().addScaledVector(dl, -L) };
  return plan;
}
GRIP_LAYS.hbell = (W, D, H) => ({ hw: 0.03, hd: 0.03, hc: H - (H - Math.min(W, D) * 0.58) * 0.45 });
for (const k of ['gimbal', 'bevdisp', 'wpitch', 'wdisp']) NEWK.add(k);

/* a kitchen scrub sponge: a soft foam block pinched in at the waist for the fingers, its surface faintly pitted, a green scouring pad bonded to one face.
   Held upright in the fist round its waist, the pad facing away to scrub */
function spongeGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, pad = Math.min(0.009, D * 0.25), fd = D - pad, rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const g = new RoundedBoxGeometry(W, H, fd, 6, 0.008), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = Math.exp(-(((y) / (H * 0.2)) ** 2)); p.setX(i, x * (1 - 0.1 * w) + (rnd(i) - 0.5) * 0.0008); p.setZ(i, z * (1 - 0.06 * w) + (rnd(i + 7) - 0.5) * 0.0008); } // the waist pinched in, the foam's pitted surface
  g.computeVertexNormals(); own(g.translate(0, H / 2, cz - pad / 2), Object.assign(new THREE.MeshStandardMaterial({ roughness: 1 }), { color: mats.foam.color }));
  const pg = new RoundedBoxGeometry(W - 0.001, H - 0.001, pad, 4, 0.003), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, pp.getZ(i) + (rnd(i * 3.1) - 0.5) * 0.0016); pg.computeVertexNormals();
  own(pg.translate(0, H / 2, cz + fd / 2), new THREE.MeshStandardMaterial({ color: 0x2e7d3a, roughness: 1 })); // the scouring pad, its fibres roughened
}
DETAIL.sponge = [];
Object.assign(NEWGEO, { sponge: spongeGeo }); NEWK.add('sponge');
GRIP_LAYS.sponge = (W, D, H) => ({ hw: W * 0.9, hd: D * 0.94, hc: H / 2 });

/* a hospital blood pressure monitor of the arm-in kind: a tabletop housing with a padded tunnel tipped up toward the back that the bare upper arm
   slides into, an elbow rest in front of it, a tilted panel on top with the readout (SYS, DIA, pulse), a big start key and a stop key, and a printer slot */
function bpmHGeo(group, W, D, H) {
  const own = meshIn(group), body = mats.foam, white = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.45 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.55 });
  const f0 = -0.1, fH = H - 0.09, dd = 0.22, f1 = f0 - dd, ty = 0.13, rh = 0.085, ro = 0.1, rr = 0.03; // the front block's face, its height and depth, the arm hole
  { const sh = new THREE.Shape(), w2 = W / 2; sh.moveTo(-w2, 0); sh.lineTo(w2, 0); sh.lineTo(w2, fH - rr); sh.quadraticCurveTo(w2, fH, w2 - rr, fH); sh.lineTo(-w2 + rr, fH); sh.quadraticCurveTo(-w2, fH, -w2, fH - rr); sh.closePath();
    const hole = new THREE.Path(); hole.absarc(0, ty, rh, 0, Math.PI * 2, true); sh.holes.push(hole);
    own(new THREE.ExtrudeGeometry(sh, { depth: dd, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 40 }).translate(0, 0, f1), body); } // the front block, an arm hole right through it
  own(trProf([[f1 + 0.002, 0], [f1 + 0.002, fH], [-D + 0.07, H], [-D, H], [-D, 0]], W, 0.02, false), body); // behind it the housing, its top sloping up to the back
  own(new THREE.CylinderGeometry(rh - 0.009, rh - 0.009, dd + 0.004, 48, 1, true).rotateX(Math.PI / 2).translate(0, ty, f1 + dd / 2), new THREE.MeshStandardMaterial({ color: 0x3a4250, roughness: 0.95, side: THREE.DoubleSide })); // the cuff lining the hole
  own(new THREE.CircleGeometry(rh, 40).translate(0, ty, f1 + 0.004), new THREE.MeshStandardMaterial({ color: 0x23272e, roughness: 1 })); // its dark far end
  own(new THREE.TorusGeometry(rh + 0.008, 0.01, 12, 48).translate(0, ty, f0 + 0.004), white); own(new THREE.RingGeometry(rh + 0.016, ro + 0.02, 48).translate(0, ty, f0 + 0.0065), white); // the soft white mouth and its trim
  own(new RoundedBoxGeometry(W * 0.5, 0.025, 0.1, 3, 0.01).translate(0, 0.0125, f0 + 0.05), new THREE.MeshStandardMaterial({ color: 0x4a4d52, roughness: 0.9 })); // the elbow rest before it
  const sx0 = f1, sy0 = fH, sx1 = -D + 0.07, sl = Math.atan2(H - fH, sx0 - sx1), pan = new THREE.Group(); pan.position.set(0, (sy0 + H) / 2, (sx0 + sx1) / 2).addScaledVector(new V3(0, Math.cos(sl), Math.sin(sl)), 0.021); pan.rotation.x = sl; group.add(pan); const op = meshIn(pan), pl = Math.hypot(H - fH, sx0 - sx1);
  op(new RoundedBoxGeometry(W * 0.86, 0.004, pl * 0.86, 2, 0.002), dark); // the panel
  const lcd = texOnce('bpmHLcd', 256, 128, (x, w, h) => { x.fillStyle = '#c7d6c9'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f2a22'; x.font = '700 54px sans-serif'; x.textAlign = 'right'; x.fillText('118', 92, 70); x.fillText('76', 172, 70); x.fillText('68', 244, 70); x.font = '600 20px sans-serif'; x.fillText('SYS', 92, 104); x.fillText('DIA', 172, 104); x.fillText('PUL', 244, 104); });
  op(new THREE.PlaneGeometry(W * 0.5, pl * 0.5).rotateX(-Math.PI / 2).translate(-W * 0.12, 0.0025, -pl * 0.1), new THREE.MeshStandardMaterial({ map: lcd, roughness: 0.3 })); // the readout
  op(new THREE.CylinderGeometry(0.017, 0.017, 0.008, 32).translate(W * 0.28, 0.004, -pl * 0.12), new THREE.MeshStandardMaterial({ color: 0x2f9a57, roughness: 0.4 })); op(new THREE.CylinderGeometry(0.011, 0.011, 0.007, 28).translate(W * 0.28, 0.004, pl * 0.22), new THREE.MeshStandardMaterial({ color: 0xc8402f, roughness: 0.4 })); // start (green) and stop (red)
  op(new RoundedBoxGeometry(W * 0.4, 0.003, 0.008, 2, 0.001).translate(-W * 0.12, 0.002, pl * 0.33), dark); // the printer slot
  const sp = new V3(W * 0.28, 0.009, -pl * 0.12).applyEuler(pan.rotation).add(pan.position); group.userData.ctrlPt = sp; // the start key
}
DETAIL.bpmH = [];
/* an AED in its wall cabinet: a box with a clear door hinged at the left, a green sign above with a heart and a lightning bolt, the defibrillator inside
   on a shelf (a carry handle on top, its lid with the pads drawn on it, a round shock key). On Play the door is pulled open by its handle */
function aedGeo(group, W, D, H) {
  const own = meshIn(group), body = mats.foam, dark = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.5 }), green = new THREE.MeshStandardMaterial({ color: 0x14955a, roughness: 0.45 }), wht = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  const sH = 0.09, bH = H - sH, t = 0.012; // the sign's height, the box below it
  own(new RoundedBoxGeometry(W, t, D, 2, 0.004).translate(0, t / 2, -D / 2), body); own(new RoundedBoxGeometry(W, t, D, 2, 0.004).translate(0, bH - t / 2, -D / 2), body); for (const sx of [-1, 1]) own(new RoundedBoxGeometry(t, bH, D, 2, 0.004).translate(sx * (W / 2 - t / 2), bH / 2, -D / 2), body); own(new THREE.BoxGeometry(W - 2 * t, bH - 2 * t, 0.006).translate(0, bH / 2, -D + 0.003), body); // the box, open at the front
  own(new RoundedBoxGeometry(W, sH, D * 0.6, 3, 0.01).translate(0, bH + sH / 2, -D * 0.3), green); // the sign
  { const hs = new THREE.Shape(), s = sH * 0.36; hs.moveTo(0, -s); hs.bezierCurveTo(-s * 1.6, -s * 0.1, -s * 1.1, s * 1.2, 0, s * 0.45); hs.bezierCurveTo(s * 1.1, s * 1.2, s * 1.6, -s * 0.1, 0, -s); own(new THREE.ShapeGeometry(hs, 16).translate(-W * 0.22, bH + sH / 2, 0.0015), wht);
    const bs = new THREE.Shape(); bs.moveTo(s * 0.15, s * 0.6); bs.lineTo(-s * 0.35, -s * 0.05); bs.lineTo(-s * 0.02, -s * 0.05); bs.lineTo(-s * 0.2, -s * 0.65); bs.lineTo(s * 0.35, s * 0.08); bs.lineTo(s * 0.02, s * 0.08); bs.closePath(); own(new THREE.ShapeGeometry(bs).translate(-W * 0.22, bH + sH / 2, 0.002), green);
    const lab = texOnce('aedLab', 256, 64, (x, w, h) => { x.fillStyle = '#14955a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 40px sans-serif'; x.textAlign = 'center'; x.fillText('AED', w / 2, 46); }); own(new THREE.PlaneGeometry(W * 0.45, sH * 0.6).translate(W * 0.15, bH + sH / 2, 0.0012), new THREE.MeshBasicMaterial({ map: lab })); } // a white heart with a bolt, and the letters
  own(new THREE.BoxGeometry(W - 2 * t - 0.01, 0.01, D - 0.03).translate(0, 0.04, -D / 2 - 0.01), dark); // the shelf
  const aw = Math.min(0.27, W - 0.07), ah = Math.min(0.24, bH - 0.12), ad = Math.min(0.09, D - 0.06), ay = 0.045, az = -D + 0.01 + ad / 2, unit = new THREE.MeshStandardMaterial({ color: 0xe8eae6, roughness: 0.5 });
  own(new RoundedBoxGeometry(aw, ah, ad, 4, 0.02).translate(0, ay + ah / 2, az), unit); own(new RoundedBoxGeometry(aw * 0.96, ah * 0.7, 0.006, 3, 0.004).translate(0, ay + ah * 0.42, az + ad / 2), green); // the defibrillator, its green lid
  own(new THREE.TorusGeometry(0.035, 0.008, 10, 24, Math.PI).translate(0, ay + ah + 0.002, az), dark); // its carry handle
  own(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 28).rotateX(Math.PI / 2).translate(aw * 0.3, ay + ah * 0.85, az + ad / 2 + 0.002), new THREE.MeshStandardMaterial({ color: 0xd9352b, roughness: 0.4 })); // the shock key
  for (const [x, y, a] of [[-aw * 0.14, ay + ah * 0.52, 0.3], [aw * 0.16, ay + ah * 0.3, -0.2]]) own(new RoundedBoxGeometry(0.06, 0.04, 0.002, 2, 0.006).rotateZ(a).translate(x, y, az + ad / 2 + 0.0045), wht); // the pads drawn on its lid
  const door = new THREE.Group(); door.position.set(-W / 2 + 0.004, 0, 0.002); group.add(door); const od = meshIn(door);
  od(new THREE.BoxGeometry(W - 0.008, bH - 0.008, 0.004).translate(W / 2 - 0.004, bH / 2, 0), new THREE.MeshPhysicalMaterial({ color: 0xeef6f8, roughness: 0.05, transmission: 0.9, transparent: true, opacity: 0.25, depthWrite: false })); // the clear door
  od(new RoundedBoxGeometry(0.018, 0.09, 0.022, 2, 0.006).translate(W - 0.03, bH * 0.5, 0.012), dark); // its pull
  for (const y of [0.05, bH - 0.05]) own(new THREE.CylinderGeometry(0.005, 0.005, 0.03, 12).translate(-W / 2 + 0.006, y, 0.004), dark); // the hinges
  group.userData.canopy = { set: (e) => { door.rotation.y = -1.6 * e; }, dur: 1 };
  group.userData.ctrlPt = new V3(W / 2 - 0.03, bH * 0.5, 0.024); // the door's pull
}
DETAIL.aed = [];
Object.assign(NEWGEO, { bpmH: bpmHGeo, aed: aedGeo }); for (const k of ['bpmH', 'aed']) NEWK.add(k);

/* a massage table: a padded top with rounded corners and a face hole (an oval cut through near the head end, so a person lying face down breathes freely),
   piped seams round its edge, on four legs joined by side and end rails, with a shelf for towels between them. The therapist stands at its long side */
function mtableGeo(group, W, D, H) {
  const own = meshIn(group), pad = mats.foam, leg = frameMat(TOP_MAT.wood), tT = 0.065, bT = 0.018, top = H - tT, cz = -D / 2, r = 0.09, w2 = W / 2, d2 = D / 2;
  const sh = new THREE.Shape(); sh.moveTo(-w2 + r, -d2); sh.lineTo(w2 - r, -d2); sh.quadraticCurveTo(w2, -d2, w2, -d2 + r); sh.lineTo(w2, d2 - r); sh.quadraticCurveTo(w2, d2, w2 - r, d2); sh.lineTo(-w2 + r, d2); sh.quadraticCurveTo(-w2, d2, -w2, d2 - r); sh.lineTo(-w2, -d2 + r); sh.quadraticCurveTo(-w2, -d2, -w2 + r, -d2);
  const hx = w2 - 0.25, fa = 0.15, fb = 0.1, hole = new THREE.Path(); hole.absellipse(hx, 0, fa, fb, 0, Math.PI * 2, true); sh.holes.push(hole); // the face hole near the head end
  own(new THREE.ExtrudeGeometry(sh, { depth: tT - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.014, bevelSegments: 5, curveSegments: 32 }).rotateX(-Math.PI / 2).translate(0, top + 0.015, cz), pad); // the padded top
  const sh2 = new THREE.Shape(sh.getPoints(16)); { const h2 = new THREE.Path(); h2.absellipse(hx, 0, fa, fb, 0, Math.PI * 2, true); sh2.holes.push(h2); } own(new THREE.ExtrudeGeometry(sh2, { depth: bT, bevelEnabled: false, curveSegments: 16 }).rotateX(-Math.PI / 2).translate(0, top - bT, cz), leg); // the board under it
  own(new THREE.CylinderGeometry(fa - 0.002, fa - 0.002, tT + bT, 40, 1, true).scale(1, 1, fb / fa).translate(hx, top + (tT - bT) / 2 - 0.004, cz), new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.9, side: THREE.DoubleSide })); // the hole's dark lining through the board
  { const seam = new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), pts = sh.getPoints(24).map((p) => new V3(p.x, top + 0.012, cz - p.y)); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.0025, 6, true), seam); } // the piping along the lower edge
  const lx = w2 - 0.12, lz = d2 - 0.07, lh = top - bT, ls = 0.045;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { own(new RoundedBoxGeometry(ls, lh, ls, 2, 0.008).translate(sx * lx, lh / 2, cz + sz * lz), leg); own(new THREE.CylinderGeometry(0.024, 0.026, 0.012, 20).translate(sx * lx, 0.006, cz + sz * lz), new THREE.MeshStandardMaterial({ color: 0x222326, roughness: 0.8 })); } // the legs, rubber feet
  for (const sz of [-1, 1]) { own(new RoundedBoxGeometry(2 * lx, 0.07, 0.022, 2, 0.006).translate(0, lh - 0.045, cz + sz * lz), leg); own(new RoundedBoxGeometry(2 * lx, 0.035, 0.022, 2, 0.006).translate(0, 0.16, cz + sz * lz), leg); } // the side aprons and low rails
  for (const sx of [-1, 1]) { own(new RoundedBoxGeometry(0.022, 0.07, 2 * lz, 2, 0.006).translate(sx * lx, lh - 0.045, cz), leg); own(new RoundedBoxGeometry(0.022, 0.035, 2 * lz, 2, 0.006).translate(sx * lx, 0.16, cz), leg); } // the end aprons and rails
  own(new RoundedBoxGeometry(2 * lx - 0.03, 0.015, 2 * lz - 0.03, 2, 0.004).translate(0, 0.185, cz), leg); // the shelf on the rails
  const tw = new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.95 }); for (let i = 0; i < 3; i++) own(new RoundedBoxGeometry(0.32, 0.035, 0.24, 3, 0.014).translate(-lx * 0.45, 0.193 + 0.0175 + i * 0.036, cz), tw); // folded towels on it
  group.userData.ctrlPt = new V3(-0.15, H, -0.12); // where the therapist's hands rest
}
DETAIL.mtable = [FRAME_ROW('wood')];
Object.assign(NEWGEO, { mtable: mtableGeo }); NEWK.add('mtable');

/* face masks, worn: stiff shells, not cloth (the reference photos). Each is built from its own outline and laid on the face only where it touches: the
   top edge over the bridge of the nose and the cheekbones, the side edges on the cheeks a little in front of the ears; everywhere else it stands off.
   KF94 - three flat panels: from the side a sharp "<", the nose panel straight down and out from the bridge to a horizontal centre fold held well in
   front of the lips, the chin panel straight back under the chin; across, each panel a gentle arc to the cheeks; heat-sealed seams.
   Bird-beak (2D) - two firm halves joined in a vertical seam down the middle: a rounded beak in profile, a ridge down the front.
   Dental - a flat sheet with three pleats, curved round the face from cheek to cheek, bound side edges and a wire in the top binding.
   Elastic loops run from the side corners round the backs of the ears (head units: y up, the face toward +z) */
function fmaskGeo(group, W, D, H) {
  const A = headA(), hh = A.headH, own = meshIn(group), E = earOf(A), sty = S.style === 'db' ? 'sb' : S.style || 'kf', ey = HEAD_MESH.eye[0] * hh;
  const fzv = (x, y) => { const z = faceZ(Math.abs(x) / hh, y / hh) * hh; return z > -1 ? z : null; };
  const jawX = (y) => A.headW / 2 * (y > -0.035 ? 1 : 1 - 0.32 * clamp((-0.035 - y) / 0.085, 0, 1)), zc0 = -0.005;
  const inside = (x, y, z) => { const f = fzv(x, y); if (f != null && z <= f) return true; if (y > -0.115) { const ax = jawX(y), bz = A.headD / 2 * 0.9; return (x / ax) ** 2 + ((z - zc0) / bz) ** 2 <= 1; } const ax = A.neckR || 0.05; return (x / (ax * 1.05)) ** 2 + (z / (ax * 1.1)) ** 2 <= 1; };
  const skinZ = (x, y) => { let z = 0.2; while (z > -0.1 && !inside(x, y, z)) z -= 0.001; return z; }; // the skin seen from the front
  const skinX = (y, z) => { let x = 0.13; while (x > 0 && !inside(x, y, z)) x -= 0.001; return x; }; // the skin seen from the side
  const T = { kf: { yT: ey - 0.022, yS: [ey - 0.034, -0.1], zS: E.zf + 0.062, fold: 0.47, off: 0.02, pw: 1.8 }, sb: { yT: ey - 0.022, yS: [ey - 0.034, -0.056], zS: E.zf + 0.058, fold: 0.5, off: 0.011, pw: 1.45 }, dt: { yT: ey - 0.026, yS: [ey - 0.036, -0.056], zS: E.zf + 0.048, fold: 0.5, off: 0.009, pw: 2.6 } }[sty];
  const yT = T.yT, yB = (sty === 'kf' ? -0.55 : -0.525) * hh, ym = yT + (yB - yT) * T.fold;
  // the centre line in profile (y, z) at v from 0 (top) to 1 (bottom), clear of the nose, the lips and the chin
  const prof = [], NP = 40; for (let k = 0; k <= NP; k++) { const y = yT + (yB - yT) * k / NP; prof.push([y, skinZ(0, y)]); }
  const zT = skinZ(0, yT) + 0.004, nose = Math.max(...prof.filter(([y]) => y > ym).map(([, z]) => z)), lips = Math.max(...prof.filter(([y]) => y <= ym && y > ym - 0.03).map(([, z]) => z)), chin = Math.max(...prof.filter(([y]) => y < ym - 0.03).map(([, z]) => z));
  let zM0 = Math.max(nose + ({ kf: 0.004, sb: 0.0, dt: -0.004 })[sty], lips + T.off); for (const [y, z] of prof) { const t = (yT - y) / (yT - ym); if (sty !== 'kf' && t >= 0.3 && t <= 1) zM0 = Math.max(zM0, zT + (z + 0.004 - zT) / t); } // the nose panel clears the tip of the nose
  const zM = zM0, zB = Math.max(chin - 0.022, skinZ(0, yB) + 0.006); // the fold just in front of the tip of the nose, a couple of centimetres off the lips; the lower edge tucked under the chin
  const nY = prof.filter(([y]) => y > ym).reduce((m, q) => (q[1] > m[1] ? q : m))[0], v1 = sty === 'kf' ? Math.min(0.42, Math.max(0.2, (yT - nY + 0.003) / (yT - yB))) : 0.33, v2 = 0.78, y1 = yT + (yB - yT) * v1, y2 = yT + (yB - yT) * v2, z1 = Math.max(nose + 0.003, skinZ(0, y1) + 0.006), z2 = Math.max(chin + 0.004, skinZ(0, y2) + 0.008), zBk = Math.max(skinZ(0, yB) + 0.008, chin - 0.016); // KF94: three panels, the middle one a near-upright front just clear of the nose and the chin
  const cen = (v) => { if (sty === 'kf') { const L = (a, b, t) => a + (b - a) * t; if (v <= v1) { const t = v / v1; return [L(yT, y1, t), L(zT, z1, t)]; } if (v <= v2) { const t = (v - v1) / (v2 - v1); return [L(y1, y2, t), L(z1, z2, t)]; } const t = (v - v2) / (1 - v2); return [L(y2, yB, t), L(z2, zBk, t)]; }
    const t = v, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t, zc = sty === 'sb' ? zM + 0.004 : zM + 0.002; return [a * yT + b * ym + c * yB, a * zT + b * zc + c * zB]; }; // the others a smooth curve
  const sideY = (v) => { if (sty !== 'kf') return T.yS[0] + (T.yS[1] - T.yS[0]) * v; const yC = -0.06, t = v / v2; return v <= v2 ? T.yS[0] + (yC - T.yS[0]) * Math.pow(t, 1.6) : yC + (T.yS[1] - yC) * (v - v2) / (1 - v2); }, side = (v) => { const y = sideY(v), z = T.zS - 0.012 * v; return [skinX(y, z) + 0.002, y, z]; };
  const NU = 40, NV = 36, pos = [], idx = [], P = [];
  const CEN = []; for (let j = 0; j <= NV; j++) CEN.push(cen(j / NV));
  if (sty !== 'kf') { const req = CEN.map(([y]) => [y, skinZ(0, y) + 0.009]), H = []; for (const q of req) { while (H.length >= 2) { const [a1, b1] = H[H.length - 2], [a2, b2] = H[H.length - 1]; if ((a2 - a1) * (q[1] - b1) - (b2 - b1) * (q[0] - a1) <= 0) H.pop(); else break; } H.push(q); } // the convex hull over the face's profile (y falling, z forward): a curve that bows out, never in
    const hz = (y) => { for (let i = 1; i < H.length; i++) if (y >= H[i][0]) { const t = (H[i - 1][0] - y) / Math.max(1e-6, H[i - 1][0] - H[i][0]); return H[i - 1][1] + (H[i][1] - H[i - 1][1]) * t; } return H[H.length - 1][1]; };
    for (const q of CEN) q[1] = Math.max(q[1], hz(q[0])); } // the front line kept clear of the lips and the chin,
  if (sty !== 'kf') for (let it = 0; it < 6; it++) { const c = CEN.map((q) => q[1]); for (let j = 1; j < NV; j++) CEN[j][1] = Math.max(c[j], (c[j - 1] + 2 * c[j] + c[j + 1]) / 4); } // then eased so it runs smooth, never dipping onto the face
  const ptAt = (i, j, sj) => { const v = j / NV, [cy, cz0] = CEN[j], cz = cz0 + sj, [sx, sy, sz] = side(v), u = (i / NU) * 2 - 1, a = Math.abs(u), sh = 1 - Math.pow(a, T.pw);
      const X = sty === 'dt' ? u * sx : Math.sign(u) * sx * Math.sin(a * Math.PI / 2), Y = sy + (cy - sy) * (sty === 'kf' || sty === 'dt' ? sh : 1 - Math.pow(a, 1.9 + 0.9 * (1 - v))); let Z = sz + (cz - sz) * sh; // the outline a rounded shield seen from the front
      if (sty === 'dt') for (const pp of [0.3, 0.5, 0.7]) if (v > pp - 0.1 && v <= pp) Z += 0.0022 * (1 - a * a) * (v - (pp - 0.1)) / 0.1; // the pleats: each a small ledge that drops at its fold
      return [X, Y, Z, a]; };
  const SJ = new Array(NV + 1).fill(0);
  if (sty !== 'kf') { for (let j = 0; j <= NV; j++) { let sj = 0; const hits = (q) => { for (let i = 0; i <= NU; i++) { const [X, Y, Z, a] = ptAt(i, j, q); if (a < 0.82 && inside(X, Y, Z - 0.003)) return true; } return false; }; while (sj < 0.03 && hits(sj)) sj += 0.0005; SJ[j] = sj; }
    for (let it = 0; it < 10; it++) { const c = SJ.slice(); for (let j = 0; j <= NV; j++) { const l = c[Math.max(0, j - 1)], r = c[Math.min(NV, j + 1)]; SJ[j] = Math.max(c[j], (l + 2 * c[j] + r) / 4); } }
    for (let j = 0; j <= NV; j++) { const t = clamp(j / NV / 0.4, 0, 1); SJ[j] *= t * t * (3 - 2 * t); } } // the nose wire: the top edge pinched onto the bridge of the nose, the shell easing out from it toward the mouth // a stiff shell: each row stands off the face as a whole (never dented by the lips or the chin), the offsets eased from row to row
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { let [X, Y, Z, a] = ptAt(i, j, SJ[j]);
      if (sty === 'kf' || a >= 0.82 || j < NV * 0.4) { let k = 0; while (k < 40 && inside(X, Y, Z - 0.0025)) { const d = Math.hypot(X, Z - zc0) || 1; X += X / d * 0.001; Z += (Z - zc0) / d * 0.001; k++; } } // only its sealed edges rest on the cheeks
      P.push(new V3(X, Y, Z)); pos.push(X, Y, Z); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const shell = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.9, side: THREE.DoubleSide }); own(g, shell); // the mask
  const at = (i, j, l = 0.0007) => { const q = P[j * (NU + 1) + i].clone(), n = new V3(q.x, 0, q.z - zc0).normalize(); return q.addScaledVector(n, l); };
  const line = (pts, r, m) => own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 2), r, 5), m);
  const row = (j, i0 = 0, i1 = NU, l) => { const o = []; for (let i = i0; i <= i1; i++) o.push(at(i, j, l)); return o; }, col = (i, j0 = 0, j1 = NV, l) => { const o = []; for (let j = j0; j <= j1; j++) o.push(at(i, j, l)); return o; };
  const seam = new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }), edge = new THREE.MeshStandardMaterial({ color: mats.foam.color.clone().lerp(new THREE.Color(0xffffff), 0.06), roughness: 0.85 });
  const ring = [...row(0), ...col(NU, 1), ...row(NV).reverse().slice(1), ...col(0).reverse().slice(1)];
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 300, 0.0009, 6, true), edge); // the sealed (or bound) edge all round: a stiff lip
  if (sty === 'kf') { for (const jf of [Math.round(NV * v1), Math.round(NV * v2)]) { line(row(jf, 0, NU, 0.0008), 0.0008, edge); line(row(jf, 0, NU, 0.0016), 0.0006, seam); } for (const i of [3, NU - 3]) line(col(i, 0, NV, 0.0009), 0.0007, seam); } // the centre fold, a welded ridge; the side seals
  if (sty === 'sb') { line(col(NU / 2, 0, NV, 0.0008), 0.0008, edge); line(col(NU / 2, 0, NV, 0.0018), 0.0005, seam); for (const i of [3, NU - 3]) line(col(i, 0, NV, 0.0009), 0.0006, seam); } // the vertical seam down the front
  if (sty === 'dt') { for (const pp of [0.3, 0.5, 0.7]) line(row(Math.round(NV * pp), 0, NU, 0.0009), 0.0007, seam); for (const i of [2, NU - 2]) line(col(i, 0, NV, 0.0009), 0.0006, seam); line(row(2, 0, NU, 0.0009), 0.0006, seam); } // the pleat folds, the bound side edges and the top binding
  const loopM = new THREE.MeshStandardMaterial({ color: mats.foam.color.clone().lerp(new THREE.Color(0xffffff), 0.2), roughness: 0.9 }), ez = (E.zf + E.zb) / 2;
  for (const s of [-1, 1]) { const i = s < 0 ? 0 : NU, t = at(i, 1, 0.001), b = at(i, sty === 'kf' ? Math.round(NV * v2) : NV - 1, 0.001);
    line([t, new V3(s * (E.root + 0.003), E.top - 0.002, E.zf - 0.002), new V3(s * (E.root + 0.0035), E.top + 0.002, ez), new V3(s * (E.root + 0.002), E.top - 0.012, E.zb - 0.005), new V3(s * (E.root + 0.001), (E.top + E.bot) / 2 - 0.012, E.zb - 0.006), new V3(s * (E.root + 0.001), E.bot + 0.004, E.zb + 0.002), b], 0.0011, loopM); } // the ear loops, over the root of the ear and round behind it
}
DETAIL.fmask = [];
/* clear safety goggles: a wraparound clear lens standing off the eyes, a soft frame skirt from its edge back to the skin all round (vents in it), a nose notch,
   and a wide elastic strap round the back of the head */
function gogglesGeo(group, W, D, H) {
  const A = headA(), hh = A.headH, own = meshIn(group), fz = (x, y) => faceZ(x / hh, y / hh) * hh, ey = HEAD_MESH.eye[0] * hh, E = earOf(A);
  const hw = Math.min(A.headW / 2 * 0.98, W / 2), yT = ey + 0.034, yB = ey - 0.034, k = 9; // the lens curves round the face: z = z0 − k x²
  const sk = (x, y) => { const z = fz(x, y); return z > -1 ? z : 0; };
  let z0 = -1; for (let i = 0; i <= 30; i++) for (let j = 0; j <= 12; j++) { const x = (i / 30 * 2 - 1) * 0.045, y = yB + (yT - yB) * j / 12; z0 = Math.max(z0, sk(x, y) + k * x * x + 0.01); }
  const lz = (x) => z0 - k * x * x, edge = (t) => { const a = t * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), x = hw * Math.sign(c) * Math.pow(Math.abs(c), 0.55), yc = (yT + yB) / 2, hy = (yT - yB) / 2; let y = yc + hy * Math.sign(s) * Math.pow(Math.abs(s), 0.5); if (s < 0) y += 0.012 * Math.exp(-((x / 0.018) ** 2)); return new V3(x, y, 0); }; // the lens outline, a nose notch at the bottom
  const N = 96, rim = [], skin = []; for (let i = 0; i < N; i++) { const p = edge(i / N); const zl = Math.max(lz(p.x), sk(p.x, p.y) + 0.004); rim.push(new V3(p.x, p.y, zl)); skin.push(new V3(p.x * 1.02, p.y + (p.y > (yT + yB) / 2 ? 0.004 : -0.004), Math.min(zl - 0.002, sk(p.x * 1.02, p.y) + 0.002))); }
  const lens = new THREE.Shape(rim.map((p) => new THREE.Vector2(p.x, p.y))), lg = new THREE.ShapeGeometry(lens, 24), lp = lg.attributes.position; for (let i = 0; i < lp.count; i++) lp.setZ(i, lz(lp.getX(i)) + 0.001); lg.computeVertexNormals();
  own(lg, new THREE.MeshPhysicalMaterial({ color: 0xf2f8fa, roughness: 0.04, transmission: 0.92, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); // the clear lens
  const sp = [], si = []; for (let i = 0; i < N; i++) { const a = rim[i], b = skin[i]; sp.push(a.x, a.y, a.z, b.x, b.y, b.z); const j = (i + 1) % N; si.push(2 * i, 2 * i + 1, 2 * j, 2 * j, 2 * i + 1, 2 * j + 1); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setIndex(si); sg.computeVertexNormals();
  own(sg, new THREE.MeshPhysicalMaterial({ color: mats.foam.color, roughness: 0.4, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); // the soft frame skirt
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 140, 0.0022, 6, true), mats.foam); // the frame's lip round the lens
  for (const s of [-1, 1]) for (const yy of [0.012, -0.004]) { const p = rim.reduce((m, q) => (s * q.x > s * m.x - 0.004 && Math.abs(q.y - ey - yy) < Math.abs(m.y - ey - yy) ? q : m), rim[0]); own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.004, 14).rotateZ(Math.PI / 2).translate(p.x - s * 0.003, ey + yy, p.z - 0.01), new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.6 })); } // vents in the sides
  const sy = ey + 0.002, back = new THREE.CatmullRomCurve3([new V3(-hw, sy, sk(-hw, sy) + 0.004), new V3(-(E.out + 0.004), sy + 0.006, E.zf), new V3(-(A.headW / 2) * 0.96, sy + 0.012, -A.headD * 0.3), new V3(0, sy + 0.016, -A.headD / 2 - 0.004), new V3((A.headW / 2) * 0.96, sy + 0.012, -A.headD * 0.3), new V3(E.out + 0.004, sy + 0.006, E.zf), new V3(hw, sy, sk(hw, sy) + 0.004)]);
  { const pts = back.getPoints(80), pp = [], ii = []; pts.forEach((p, i) => { pp.push(p.x, p.y - 0.011, p.z, p.x, p.y + 0.011, p.z); if (i) ii.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1); }); const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); bg.setIndex(ii); bg.computeVertexNormals(); own(bg, new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.9, side: THREE.DoubleSide })); } // the elastic strap
}
DETAIL.goggles = [];
/* a stethoscope worn round the neck: the tube over the back of the neck, on one side down the chest to the chestpiece (a diaphragm on a steel stem), on the
   other to the steel headset, its two ear tubes lying on the chest with their soft tips. Laid on this body like a medal ribbon (body frame at the neck base) */
function stethGeo(group, W, D, H) {
  const own = meshIn(group), A = S.A || { neckR: 0.055, chestD: 0.2, H: 1.7 }, k = A.H / 1.7, gap = 0.004, tubeM = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.55 }), chrome = steel;
  const topAt = (x, z) => { const p = torsoSkin(new V3(x, 0.3, z), new V3(x, -0.2, z)); return p ? p.y : null; }, frontAt = (x, y) => { const p = skinAt(x, y, 1); return p ? p.z : null; };
  const rx = A.neckR + 0.02, rz = A.neckR * 0.95 + 0.02, loop = [];
  { const N = 16, rs = [], ds = []; for (let i = 0; i <= N; i++) { const a = Math.PI * (0.4 + (1.2 * i) / N), dx = Math.sin(a), dz = Math.cos(a), r0 = Math.hypot(rx * dx, rz * dz), ty0 = topAt(rx * dx, rz * dz) ?? 0, yh = ty0 + 0.012, hit = torsoSkin(new V3(dx * 0.25, yh, dz * 0.25), new V3(0, yh, 0)); ds.push([dx, dz]); rs.push(hit ? Math.min(r0, Math.hypot(hit.x, hit.z) + 0.0055) : null); }
    const ok = rs.filter((r) => r != null), rm = ok.length ? ok.reduce((m, r) => Math.max(m, r), 0) : null; for (let i = 0; i <= N; i++) if (rs[i] == null) rs[i] = rm ?? Math.hypot(rx * ds[i][0], rz * ds[i][1]);
    for (let it = 0; it < 4; it++) { const c = rs.slice(); for (let i = 1; i < N; i++) rs[i] = Math.max(c[i], (c[i - 1] + 2 * c[i] + c[i + 1]) / 4); } // smoothed, never pulled inside the neck
    const ys = rs.map((r, i) => (topAt(ds[i][0] * r, ds[i][1] * r) ?? 0) + 0.005); for (let it = 0; it < 3; it++) { const c = ys.slice(); for (let i = 1; i < N; i++) ys[i] = Math.max(c[i], (c[i - 1] + 2 * c[i] + c[i + 1]) / 4); }
    for (let i = 0; i <= N; i++) loop.push(new V3(ds[i][0] * rs[i], ys[i], ds[i][1] * rs[i])); } // round the back of the neck, against it at its base, lying on the shoulders
  const down = (P, M) => { const out = []; for (let i = 1; i <= 24; i++) { const t = i / 24, p = P.clone().lerp(M, t), f = frontAt(p.x, p.y); if (f != null && (p.z < f + gap || p.y < P.y - 0.03)) p.z = f + gap; if (i < 5) { const ty = topAt(p.x, p.z); if (ty != null && p.y < ty + gap) p.y = ty + gap; } out.push(p); } return out; }; // over the shoulder, then hanging down the chest
  const L = loop[0], R = loop[loop.length - 1], cpY = -0.22 * k, hsY = -0.13 * k, mL = new V3(L.x * 1.05, cpY, 0), mR = new V3(R.x * 1.1, hsY, 0);
  { const f = frontAt(mL.x, mL.y); mL.z = (f ?? A.chestD * 0.6) + gap; const g = frontAt(mR.x, mR.y); mR.z = (g ?? A.chestD * 0.6) + gap; }
  const path = [...down(L, mL).reverse(), L, ...loop.slice(1, -1), R, ...down(R, mR)];
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 200, 0.0045, 10), tubeM); // the tube
  { const c = mL.clone().add(new V3(0, -0.028, 0)); const f = frontAt(c.x, c.y); if (f != null) c.z = f + 0.008; own(new THREE.CylinderGeometry(0.004, 0.004, 0.022, 10).translate(mL.x, mL.y - 0.011, mL.z + 0.002), chrome); // the stem
    own(new THREE.CylinderGeometry(0.022, 0.022, 0.009, 36).rotateX(Math.PI / 2).translate(c.x, c.y, c.z), chrome); own(new THREE.CylinderGeometry(0.0205, 0.0205, 0.0012, 36).rotateX(Math.PI / 2).translate(c.x, c.y, c.z + 0.0048), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5 })); // the chestpiece, its diaphragm
    own(new THREE.TorusGeometry(0.0215, 0.0016, 8, 36).translate(c.x, c.y, c.z + 0.0046), new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.6 })); } // its rim
  { const yk = mR.clone(); own(new THREE.SphereGeometry(0.006, 16, 12).translate(yk.x, yk.y, yk.z + 0.001), chrome); // the yoke where the tube splits
    for (const s of [-1, 1]) { const end = new V3(yk.x + s * 0.035, yk.y - 0.1 * k, 0); const f = frontAt(end.x, end.y); end.z = (f ?? yk.z) + 0.004; const mid = yk.clone().lerp(end, 0.5); const fm = frontAt(mid.x, mid.y); if (fm != null) mid.z = fm + 0.004; const tube = new THREE.CatmullRomCurve3([yk, mid, end]);
      own(new THREE.TubeGeometry(tube, 24, 0.0024, 8), chrome); own(new THREE.SphereGeometry(0.0062, 16, 12).scale(1, 1.2, 0.8).translate(end.x, end.y - 0.004, end.z), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.7 })); } } // the ear tubes, their soft tips
}
DETAIL.steth = [];
/* an eye chart on the wall, laid out like the clinic charts sold for a 5 m test: a heading band, then rows that shrink by decimal acuity (0.1 to 2.0), digits on the
   left half and Landolt rings on the right, each row's acuity printed at both edges with a hairline under it, and a red / green duochrome band at the foot.
   The marks are drawn at their true size for 5 m: a 1.0 mark is 7.27 mm tall (5 arc-minutes), a 0.1 mark ten times that, so the chart scales with the board */
function eyechartGeo(group, W, D, H) {
  const own = meshIn(group), t = Math.min(D, 0.012);
  own(new RoundedBoxGeometry(W, H, t, 2, 0.003).translate(0, H / 2, -t / 2), new THREE.MeshStandardMaterial({ color: 0xf7f7f4, roughness: 0.6 })); // the board
  own(new RoundedBoxGeometry(W + 0.012, H + 0.012, t * 0.6, 2, 0.003).translate(0, H / 2, -t * 0.8), mats.foam); // its frame behind
  const Wm = Math.round((W - 0.02) * 1000), Hm = Math.round((H - 0.02) * 1000), px = Math.min(3, 2400 / Math.max(Wm, Hm)), cw = Math.round(Wm * px), ch = Math.round(Hm * px);
  const rows = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2, 1.5, 2.0], cnt = [1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 5, 5];
  const tex = texOnce('eyechart2:' + Wm + 'x' + Hm, cw, ch, (x, w, h) => { const mm = (v) => v * px; x.fillStyle = '#f7f7f4'; x.fillRect(0, 0, w, h);
    const head = Math.min(46, Hm * 0.075), duo = Math.min(70, Hm * 0.11); x.fillStyle = '#1d3f73'; x.fillRect(0, 0, w, mm(head)); // the heading band
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${mm(head * 0.42)}px sans-serif`; x.fillText('시 력 표', w / 2, mm(head * 0.42)); x.font = `500 ${mm(head * 0.2)}px sans-serif`; x.fillText('VISUAL ACUITY CHART · 5 m', w / 2, mm(head * 0.8));
    const avail = Hm - head - duo - 16, k0 = 7.27; let tot = 0; for (const a of rows) tot += k0 / a; const gapK = Math.max(0, (avail - tot) / rows.length), fit = Math.min(1, avail / (tot + rows.length * 4)); // true size if it fits, else shrunk to the board
    const half = Wm / 2, edge = Math.max(14, Wm * 0.07), digits = '5274839601', ring = (cx, cy, sz, dir) => { const r = sz / 2, sw = sz / 5; x.save(); x.translate(mm(cx), mm(cy)); x.rotate(dir * Math.PI / 4); const ao = Math.asin(Math.min(1, sw / 2 / r)), ai = Math.asin(Math.min(1, sw / 2 / (r - sw))); x.fillStyle = '#111'; x.beginPath(); x.arc(0, 0, mm(r), ao, Math.PI * 2 - ao); x.arc(0, 0, mm(r - sw), Math.PI * 2 - ai, ai, true); x.closePath(); x.fill(); x.restore(); }; // the gap cut out, so it shows whatever is behind
    let y = head + 6, di = 0; const dirs = [0, 2, 4, 6, 1, 3, 5, 7];
    rows.forEach((a, ri) => { const sz = (k0 / a) * fit, n = cnt[ri], rowH = sz + Math.max(4, gapK * fit), cy = y + rowH / 2;
      const span = (n) => { const g = Math.min(sz, (half - edge - 8 - n * sz) / Math.max(1, n - 1)); return [g, n * sz + (n - 1) * g]; }, [g, sp] = span(n);
      x.fillStyle = '#111'; x.font = `700 ${mm(sz * 1.36)}px Arial, Helvetica, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      for (let i = 0; i < n; i++) { const cx = edge + 4 + (half - edge - 4 - sp) / 2 + sz / 2 + i * (sz + g); x.fillText(digits[(di++) % digits.length], mm(cx), mm(cy + sz * 0.04)); } // the digits, cap height = the mark size
      for (let i = 0; i < n; i++) { const cx = half + 4 + (half - edge - 4 - sp) / 2 + sz / 2 + i * (sz + g); ring(cx, cy, sz, dirs[(ri * 3 + i) % dirs.length]); } // the Landolt rings: stroke and gap each a fifth of the ring
      x.fillStyle = '#c03a2b'; x.font = `700 ${mm(Math.min(7.5, Math.max(5.2, sz * 0.5)))}px sans-serif`; x.textAlign = 'left'; x.fillText(a.toFixed(1), mm(3), mm(cy)); x.textAlign = 'right'; x.fillText(a.toFixed(1), w - mm(3), mm(cy)); // its acuity at both edges
      x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(mm(edge - 2), mm(y + rowH), w - mm(2 * (edge - 2)), Math.max(1, mm(0.3))); x.fillRect(w / 2 - Math.max(1, mm(0.15)), mm(y + 2), Math.max(1, mm(0.3)), mm(rowH - 4)); y += rowH; }); // the hairlines
    const dy = Hm - duo - 4, dh = duo - 4; x.fillStyle = '#c8262c'; x.fillRect(mm(edge - 2), mm(dy), (w - mm(2 * (edge - 2))) / 2, mm(dh)); x.fillStyle = '#1f8a3a'; x.fillRect(w / 2, mm(dy), (w - mm(2 * (edge - 2))) / 2, mm(dh)); // the duochrome band
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const cx = half + sd * (half - edge) * (0.25 + 0.25 * i), sz = Math.min(dh * 0.5, 12); ring(cx, dy + dh / 2, sz, (i * 2 + (sd > 0 ? 1 : 0)) % 8); } });
  own(new THREE.PlaneGeometry(W - 0.02, H - 0.02).translate(0, H / 2, 0.0006), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); // the chart
}
DETAIL.eyechart = [];
Object.assign(NEWGEO, { fmask: fmaskGeo, goggles: gogglesGeo, steth: stethGeo, eyechart: eyechartGeo }); for (const k of ['fmask', 'goggles', 'steth', 'eyechart']) NEWK.add(k);
