/* batch J: medical (casts fitted to the person, a syringe, a dental chair, an operating table), an arched doorway, a folding hand fan */
const castM = () => new THREE.MeshStandardMaterial({ color: 0xf4f3ee, roughness: 0.95 });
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
  const own = meshIn(group), A = S.A, V2 = THREE.Vector2; if (!A) return;
  const pr = limbProfiles(A, PERSONAS[S.persona]).leg[1], L = A.shank, th = 0.01, y1 = L * 0.82, n = 24, pts = [];
  const rAt = (y) => profAt(pr, 1 - y / L) + 0.004 + th;
  for (let i = 0; i <= n; i++) { const y = 0.02 + (y1 - 0.02) * (i / n); pts.push(new V2(rAt(y), y)); } pts.push(new V2(rAt(y1) - th, y1 + 0.004));
  own(new THREE.LatheGeometry(pts, 40), castM());
  own(new THREE.TorusGeometry(rAt(y1 - 0.01) - th * 0.5, 0.006, 8, 40).rotateX(Math.PI / 2).translate(0, y1 - 0.01, 0), castEdge());
  const ay = A.ankleY || 0.066, fw = (A.footW || 0.096) + 0.035, fl = (A.footL || 0.26) + 0.05, hz = -0.08; // the boot: from behind the heel to past the toes
  own(new RoundedBoxGeometry(fw, ay + 0.045, fl, 4, 0.04).translate(0, (ay + 0.045) / 2 - ay, hz + fl / 2), castM());
  own(new RoundedBoxGeometry(fw + 0.006, 0.022, fl + 0.004, 2, 0.01).translate(0, -ay + 0.011, hz + fl / 2), darkM()); // the walking sole
  for (let i = 0; i < 3; i++) own(new THREE.BoxGeometry(fw + 0.004, 0.012, 0.028).translate(0, -ay + 0.045, hz + fl * (0.22 + i * 0.25)), new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.8 })); // velcro straps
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
DETAIL.cast = [];

/* a syringe: a clear barrel with printed graduations, a finger flange, the plunger rod and its thumb pad, a needle hub and a capped needle */
const syringeLay = (W, D, H) => ({ hw: 0.016, hd: 0.016, hc: H * 0.6 }); // the fist round the barrel above the flange
function syringeGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, r = Math.min(W, D) * 0.32, bL = H * 0.5, b0 = H * 0.28; // the barrel from b0 up
  own(new THREE.CylinderGeometry(r, r, bL, 24, 1, true).translate(0, b0 + bL / 2, cz), new THREE.MeshPhysicalMaterial({ color: 0xf2f7fa, roughness: 0.05, transmission: 0.8, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
  own(new THREE.CylinderGeometry(r * 0.9, r * 0.9, bL * 0.45, 20).translate(0, b0 + bL * 0.75, cz), new THREE.MeshStandardMaterial({ color: 0xbfe3f2, roughness: 0.2, transparent: true, opacity: 0.6 })); // the dose in it
  for (let i = 0; i < 9; i++) own(new THREE.CylinderGeometry(r + 0.0003, r + 0.0003, 0.0006, 24, 1, true, -0.7, 1.4).translate(0, b0 + bL * (0.12 + i * 0.1), cz), darkM()); // graduations
  own(new RoundedBoxGeometry(r * 5, 0.003, r * 2.6, 2, 0.001).translate(0, b0, cz), mats.foam); // the finger flange
  own(new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.004, 20).translate(0, b0 + bL * 0.52, cz), darkM()); // the plunger's rubber stopper
  own(new THREE.BoxGeometry(r * 0.9, b0 - 0.004 + bL * 0.5, 0.0016).translate(0, (b0 + bL * 0.5) / 2 + 0.002, cz), mats.foam); own(new THREE.BoxGeometry(0.0016, b0 - 0.004 + bL * 0.5, r * 0.9).translate(0, (b0 + bL * 0.5) / 2 + 0.002, cz), mats.foam); // the cross-ribbed rod
  own(new THREE.CylinderGeometry(r * 1.4, r * 1.4, 0.003, 24).translate(0, 0.0015, cz), mats.foam); // the thumb pad
  own(new THREE.CylinderGeometry(r * 0.35, r * 0.6, 0.008, 16).translate(0, b0 + bL + 0.004, cz), new THREE.MeshStandardMaterial({ color: 0x3a8fd6, roughness: 0.4 })); // the hub
  const nl = H - (b0 + bL + 0.008); own(new THREE.CylinderGeometry(r * 0.45, r * 0.55, nl, 16).translate(0, b0 + bL + 0.008 + nl / 2, cz), new THREE.MeshStandardMaterial({ color: 0x3a8fd6, roughness: 0.4, transparent: true, opacity: 0.7 })); // the needle cap
  own(new THREE.CylinderGeometry(0.0004, 0.0004, nl * 0.9, 6).translate(0, b0 + bL + 0.008 + nl * 0.45, cz), mats.metal);
}
DETAIL.syringe = [];

/* a dental chair: a pedestal on a base plate, the chair reclined (seat, back, a headrest), an arm with the operator's light over the head, an instrument tray on a swing arm, a cuspidor with a bowl and a cup filler */
function dentalGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, up = mats.foam, wh = new THREE.MeshStandardMaterial({ color: 0xf1f2f0, roughness: 0.5 }), dk = darkM(), sy = 0.5, bk = 0.62;
  kit(group, wh).box(W * 0.7, 0.04, D * 0.45, 0, 0.02, cz + D * 0.05, 0, 0.01); own(new THREE.CylinderGeometry(0.12, 0.16, sy - 0.12, 24).translate(0, 0.04 + (sy - 0.12) / 2, cz + D * 0.05), wh); // base plate, the lift column
  kit(group, up).box(W * 0.72, 0.1, D * 0.34, 0, sy, cz + D * 0.12, 0, 0.04); // the seat
  kit(group, up).box(W * 0.62, 0.09, D * 0.28, 0, sy + 0.02, cz + D * 0.36, 0, 0.035); // the leg rest, sloping down to the foot (front)
  const g = new THREE.Group(); g.position.set(0, sy + 0.03, cz - D * 0.04); g.rotation.x = -(Math.PI / 2 - bk); group.add(g); const o = meshIn(g); // the back, reclined
  o(new RoundedBoxGeometry(W * 0.66, D * 0.36, 0.1, 3, 0.04).translate(0, D * 0.18, -0.05), up); o(new RoundedBoxGeometry(W * 0.34, 0.2, 0.08, 3, 0.03).translate(0, D * 0.36 + 0.11, -0.03), up); // backrest, headrest
  for (const s of [-1, 1]) kit(group, wh).box(0.06, 0.05, D * 0.22, s * (W * 0.36 + 0.03), sy + 0.17, cz + D * 0.1, 0, 0.02); // armrests
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.015, 0.015, 0.17, 10).translate(s * (W * 0.36 + 0.03), sy + 0.085, cz + D * 0.04), wh);
  const px = W / 2 - 0.05, pz = cz - D * 0.2; own(new THREE.CylinderGeometry(0.035, 0.04, H - 0.1, 16).translate(px, (H - 0.1) / 2, pz), wh); // the light pole behind
  const lz = cz - D * 0.12, ly = H - 0.08; own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(px, H - 0.1, pz), new V3(px * 0.5, H - 0.02, pz + 0.05), new V3(0, ly + 0.06, lz)]), 20, 0.018, 10), wh); // its arm
  own(new RoundedBoxGeometry(0.3, 0.07, 0.14, 3, 0.03).translate(0, ly, lz), wh); own(new THREE.PlaneGeometry(0.22, 0.08).rotateX(Math.PI / 2).translate(0, ly - 0.036, lz), glowM(0xfffbe8, 1.4)); // the light head
  const cx = -W / 2 - 0.12; kit(group, wh).box(0.22, 0.75, 0.3, cx, 0.375, cz - D * 0.08, 0, 0.03); own(new THREE.LatheGeometry([new THREE.Vector2(0.02, 0), new THREE.Vector2(0.09, 0.03), new THREE.Vector2(0.1, 0.06), new THREE.Vector2(0.095, 0.06), new THREE.Vector2(0.08, 0.03), new THREE.Vector2(0.015, 0.008)], 32).translate(cx, 0.75, cz - D * 0.08), new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.15 })); // the cuspidor and its bowl
  const tx = W / 2 + 0.25, tz = cz + D * 0.12; own(new THREE.CylinderGeometry(0.02, 0.02, 0.88, 12).translate(tx, 0.44, tz - 0.25), wh); kit(group, wh).box(0.42, 0.03, 0.3, tx, 0.9, tz, 0, 0.01); kit(group, wh).box(0.05, 0.03, 0.26, tx, 0.9, tz - 0.14, 0, 0.01); // the tray table
  for (let i = 0; i < 5; i++) own(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 10).rotateX(Math.PI / 2).translate(tx - 0.12 + i * 0.06, 0.921, tz), i % 2 ? mats.metal : dk); // handpieces on the tray
}
DETAIL.dental = [];

/* an operating table: a narrow padded top in sections on a column, a cross-shaped base on castors, arm boards out at the sides, a surgical light on a stand beside it */
function optableGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.3, metalness: 0.6 }), pad = mats.foam, tw = Math.min(W, 0.56), th = 0.9;
  kit(group, st).box(0.4, 0.08, 0.9, 0, 0.06, cz, 0, 0.02); for (const z of [-0.4, 0.4]) for (const x of [-0.17, 0.17]) own(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 14).rotateZ(Math.PI / 2).translate(x, 0.025, cz + z), darkM()); // the base, its castors
  own(new THREE.BoxGeometry(0.22, th - 0.2, 0.3).translate(0, 0.1 + (th - 0.2) / 2, cz), st); kit(group, st).box(tw, 0.04, D - 0.02, 0, th - 0.1, cz, 0, 0.008); // the column, the top's frame
  const secs = [0.36, 0.7, 0.55, 0.3]; let z = -D + 0.01 + 0.0; secs.forEach((L, i) => { const l = L * (D - 0.02) / 1.91; kit(group, pad).box(tw - 0.01, 0.06, l - 0.006, 0, th - 0.05, z + l / 2, 0, 0.02); z += l; }); // the padded sections, head to foot
  kit(group, pad).box(0.16, 0.05, 0.06, 0, th + 0.005, -D + 0.06, 0, 0.02); // a head ring pad
  for (const s of [-1, 1]) { kit(group, st).box(0.6, 0.02, 0.1, s * (tw / 2 + 0.3), th - 0.07, cz - D * 0.12, 0, 0.005); kit(group, pad).box(0.6, 0.04, 0.12, s * (tw / 2 + 0.3), th - 0.04, cz - D * 0.12, 0, 0.015); } // arm boards
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.01, 0.03, D - 0.1).translate(s * (tw / 2 + 0.006), th - 0.1, cz), st); // the side rails
  const lx = W / 2 - 0.15, lz = -D + 0.25; own(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 24).translate(lx, 0.02, lz), st); own(new THREE.CylinderGeometry(0.025, 0.025, H - 0.25, 12).translate(lx, (H - 0.25) / 2, lz), st); // the light's stand
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(lx, H - 0.26, lz), new V3(lx * 0.4, H - 0.12, lz + 0.2), new V3(0, H - 0.18, cz - 0.1)]), 20, 0.02, 10), st);
  own(new THREE.CylinderGeometry(0.28, 0.32, 0.1, 32).translate(0, H - 0.27, cz - 0.1), new THREE.MeshStandardMaterial({ color: 0xeef0f2, roughness: 0.4 })); own(new THREE.CircleGeometry(0.27, 32).rotateX(Math.PI / 2).translate(0, H - 0.321, cz - 0.1), glowM(0xffffff, 1.6)); // the light head, lit underneath
}
DETAIL.optable = [];

/* an arched doorway: a casing of two jambs and a half-round head round an opening; or a partition wall with the arch cut through it */
function archGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, wall = S.style === 'wall', ow = wall ? Math.min(W - 0.3, 0.9) : W - 0.14, R = ow / 2, sh = H - (wall ? 0.25 : 0.07) - R; // the opening's width, its spring height
  const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.lineTo(-W / 2, 0);
  const hole = new THREE.Path(); hole.moveTo(-R, 0); hole.lineTo(-R, sh); hole.absarc(0, sh, R, Math.PI, 0, true); hole.lineTo(R, 0); hole.lineTo(-R, 0); s.holes.push(hole);
  if (wall) { own(new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -D), mats.foam); }
  else { const o = new THREE.Shape(); const Ro = R + 0.07; o.moveTo(-Ro, 0); o.lineTo(-Ro, sh); o.absarc(0, sh, Ro, Math.PI, 0, true); o.lineTo(Ro, 0); o.lineTo(R, 0); o.lineTo(R, sh); o.absarc(0, sh, R, 0, Math.PI, false); o.lineTo(-R, 0); o.lineTo(-Ro, 0);
    own(new THREE.ExtrudeGeometry(o, { depth: D, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -D + 0.004), mats.foam); }
}
DETAIL.arch = [];

/* a folding hand fan: bamboo ribs on a rivet at the foot, a pleated paper leaf over their upper part; Play spreads it open in a sweep */
const hfanLay = (W, D, H) => ({ hw: 0.02, hd: 0.012, hc: H * 0.16 });
function hfanGeo(group, W, D, H) {
  const N = 15, py = 0.012, cz = -D / 2, rL = H - py, rib = new THREE.MeshStandardMaterial({ color: 0xb48a5a, roughness: 0.6 }), paper = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.85, side: THREE.DoubleSide }), own = meshIn(group);
  own(new THREE.CylinderGeometry(0.0045, 0.0045, D + 0.003, 16).rotateX(Math.PI / 2).translate(0, py, cz), mats.metal); // the rivet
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
DETAIL.hfan = [MAT_ROW];

NEWK.add('cast'); NEWK.add('syringe'); NEWK.add('dental'); NEWK.add('optable'); NEWK.add('arch'); NEWK.add('hfan');
Object.assign(NEWGEO, { cast: castGeo, syringe: syringeGeo, dental: dentalGeo, optable: optableGeo, arch: archGeo, hfan: hfanGeo });
