/* batch: full-face motorcycle helmet, balloons, wine bottle, diving boards, medal podium, chandeliers */
const afCrystal = () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.04, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });

function motoShell(group, jet) { // a full-face motorcycle helmet fitted to this head: one shell following the skull 26 mm out, swelling forward over the jaw into the chin bar, its bottom edge rising from under the chin to the nape; the eye port cut from the brow to under the nose, a smoked visor over it on side plates, a vented chin, brow vents, rubber trim
  const A = S.A, hh = A.headH, own = meshIn(group), c0 = new V3(0, HEAD_EGG.cy * hh, HEAD_EGG.cz * hh), gap = 0.022, sstep = (a, b, x) => { const f = clamp((x - a) / (b - a), 0, 1); return f * f * (3 - 2 * f); };
  const dir = (ph, t) => new V3(Math.sin(t) * Math.sin(ph), Math.cos(t), Math.sin(t) * Math.cos(ph)).normalize();
  const bulge = (ph, t) => jet ? 0.006 * Math.max(0, Math.cos(ph)) : 0.024 * Math.max(0, Math.cos(ph)) ** 1.6 * sstep(1.25, 2.05, t) + 0.012 * Math.max(0, Math.cos(ph)) * sstep(0.9, 1.4, t); // the chin bar standing off the jaw, the face a little more room than the skull
  const P = (ph, t, k = 0) => { const d = dir(ph, t); return c0.clone().addScaledVector(d, eggRay(d.x, d.y, d.z) * hh + gap + bulge(ph, t) + k); };
  const yBot = (ph) => { const f = (1 + Math.cos(ph)) / 2; if (jet) return -0.6 * hh * f ** 0.6 - 0.47 * hh * (1 - f ** 0.6); return -0.6 * hh * f ** 0.35 - 0.3 * hh * (1 - f ** 0.35); }; // just under the chin point in front, running back level along the jaw // the bottom edge: under the chin in front, rising to the nape
  const tAt = (ph, y, k = 0) => { let lo = 0.01, hi = 2.9; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (P(ph, m, k).y > y) lo = m; else hi = m; } return (lo + hi) / 2; };
  const ym = jet ? -0.52 * hh : -0.02 * hh, hy = jet ? 0.62 * hh : 0.19 * hh, pu = jet ? 1.15 : 1.02, nose = (ph) => jet ? 1 : 1 - 0.32 * Math.max(0, Math.cos(ph / pu * Math.PI / 2)) ** 3, pe = (ph, y) => Math.abs(ph / pu) ** 4 + Math.abs((y - ym) / (y < ym ? hy * nose(ph) : hy)) ** 4; // full-face: the port's lower edge peaks over the nose, as the chin bar does // the eye port
  const nU = 200, nV = 90, W1 = nV + 1, tE = Array.from({ length: nU + 1 }, (_, j) => tAt(-Math.PI + (j / nU) * Math.PI * 2, yBot(-Math.PI + (j / nU) * Math.PI * 2)));
  const sheet = (k, mat) => { const Q = [], inn = [], pos = [], idx = [];
    for (let j = 0; j <= nU; j++) { const ph = -Math.PI + (j / nU) * Math.PI * 2; for (let i = 0; i <= nV; i++) { const t = (i / nV) * tE[j], y = P(ph, t, k).y; Q.push([ph, y, t]); inn.push(pe(ph, y) < 1 && Math.abs(ph) < 1.6); } }
    const snapped = inn.map((v, n) => { if (!v) return false; const j = Math.floor(n / W1), i = n % W1; return [[j - 1, i], [j + 1, i], [j, i - 1], [j, i + 1]].some(([jj, ii]) => jj >= 0 && jj <= nU && ii >= 0 && ii <= nV && !inn[jj * W1 + ii]); });
    Q.forEach((q, n) => { let p; if (snapped[n]) { const f = pe(q[0], q[1]) ** -0.25, ph = q[0] * f, y = ym + (q[1] - ym) * f; q[0] = ph; q[1] = y; p = P(ph, tAt(ph, y, k), k); } else p = P(q[0], q[2], k); pos.push(p.x, p.y, p.z); });
    for (let j = 0; j < nU; j++) for (let i = 0; i < nV; i++) { const a = j * W1 + i, b = (j + 1) * W1 + i, v = [a, a + 1, b, b + 1]; if (v.every((n) => inn[n])) continue; if (v.some((n) => inn[n]) && pe(v.reduce((s2, n) => s2 + Q[n][0], 0) / 4, v.reduce((s2, n) => s2 + Q[n][1], 0) / 4) < 0.999) continue; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return own(g, mat); };
  sheet(0, Object.assign(mats.foam.clone(), { side: THREE.DoubleSide, roughness: 0.25 })); sheet(-0.022, new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.95, side: THREE.DoubleSide }));
  const rub = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.75 }), tube = (pts, r, closed) => own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), pts.length * 2, r, 8, closed), rub);
  { const pts = []; for (let i = 0; i < 160; i++) { const s = -Math.PI / 2 + (i / 160) * Math.PI * 2, c = Math.cos(s), n = Math.sin(s), ph = Math.sign(c) * Math.abs(c) ** 0.5 * pu, y = ym + Math.sign(n) * Math.abs(n) ** 0.5 * hy * (n < 0 ? nose(ph) : 1); if (jet && y < yBot(ph) + 0.004) continue; pts.push(P(ph, tAt(ph, y, -0.006), -0.006)); }
    tube(pts, jet ? 0.011 : 0.007, !jet); } // the port seal (the open face's padded leather edge)
  { let p0 = 0; if (jet) { while (p0 < Math.PI && pe(p0, yBot(p0) + 0.005) < 1) p0 += 0.01; } const pts = []; for (let j = 0; j <= 120; j++) { const ph = p0 + (j / 120) * (Math.PI * 2 - 2 * p0); pts.push(P(ph, tAt(ph, yBot(ph), -0.011), -0.011)); }
    tube(pts, 0.011, !jet); } // the rubber edge round the bottom (round the back only, on the open face)
  if (!jet) { const pos = [], idx = [], k = 0.005, nS = 96, nR = 14, su = 1.14, sv = 1.16, yc = ym + hy * 0.08; for (let i = 0; i < nS; i++) { const sA = (i / nS) * Math.PI * 2, cs = Math.cos(sA), sn = Math.sin(sA); for (let j = 0; j <= nR; j++) { const u = j / nR, ph = Math.sign(cs) * Math.abs(cs) ** 0.5 * pu * su * u, y = yc + Math.sign(sn) * Math.abs(sn) ** 0.5 * hy * sv * u * (sn < 0 ? nose(ph / su) : 1), p = P(ph, tAt(ph, y, k), k); pos.push(p.x, p.y, p.z); } }
    for (let i = 0; i < nS; i++) for (let j = 0; j < nR; j++) { const a = i * (nR + 1) + j, b = ((i + 1) % nS) * (nR + 1) + j; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, new THREE.MeshPhysicalMaterial({ color: 0x22262b, transparent: true, opacity: 0.6, roughness: 0.04, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })).renderOrder = 3;
    const ed = []; for (let i = 0; i < nS; i++) { const o = (i * (nR + 1) + nR) * 3; ed.push(new V3(pos[o], pos[o + 1], pos[o + 2])); } tube(ed, 0.0018, true); } // the smoked visor, its edge
  const flat = (geo, ph, y, k, mat) => { const p = P(ph, tAt(ph, y, k), k), n = P(ph, tAt(ph, y, k + 0.01), k + 0.01).sub(p).normalize(); geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), n)); return own(geo.translate(p.x, p.y, p.z), mat); };
  if (!jet) for (const s of [-1, 1]) flat(new THREE.CylinderGeometry(0.014, 0.014, 0.003, 24).rotateX(Math.PI / 2).scale(1, 1.2, 1), s * (pu * 1.14 + 0.1), ym + hy * 0.1, 0.004, rub); // the visor's side pivots
  else { const sn = new THREE.MeshStandardMaterial({ color: 0x9a9da2, metalness: 0.85, roughness: 0.25 }); for (const s of [-1, 1]) for (const [ph, y] of [[s * 1.0, 0.3 * hh], [s * 1.75, -0.05 * hh]]) flat(new THREE.SphereGeometry(0.0055, 14, 8).scale(1, 1, 0.45), ph, y, 0.0005, sn); } // the open face's snaps for a visor or peak
  if (!jet) for (let k = 0; k < 3; k++) flat(new THREE.PlaneGeometry(0.034 - k * 0.005, 0.0035), 0, -0.47 * hh - k * 0.011, 0.0008, new THREE.MeshStandardMaterial({ color: 0x8c9094, metalness: 0.6, roughness: 0.4 })); // the chin vent slots
  if (!jet) for (const s of [-1, 1]) flat(new THREE.PlaneGeometry(0.008, 0.026), s * 0.1, 0.36 * hh, 0.0006, new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.6 })); // the brow vent slots, flush
}

function balloonGeo(group, W, D, H) { // latex balloons on ribbons, gathered in the hand: one, five, or a bunch; the knot at each neck, the ribbon curling a little
  const own = meshIn(group), cz = -D / 2, n = S.style === 'five' ? 5 : S.style === 'many' ? 12 : 1, br = n === 1 ? Math.min(W, D) / 2 : 0.14, bh = br * 2.3, V2 = THREE.Vector2;
  const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = t * Math.PI; pts.push(new V2(Math.max(0.0001, Math.sin(a) * br * (1 - 0.18 * t * t) * (t < 0.15 ? 0.6 + t * 2.6 : 1)), -Math.cos(a) * bh / 2)); } // a teardrop, the neck at the bottom
  const lat = new THREE.LatheGeometry(pts, 36), base = mats.foam.color, rib = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.6 });
  for (let i = 0; i < n; i++) { const a = i * 2.39996, rr = n === 1 ? 0 : Math.sqrt((i + 0.5) / n) * br * (n > 6 ? 2.6 : 2.0), x = Math.cos(a) * rr, z = cz + Math.sin(a) * rr * 0.7, top = H - (n === 1 ? 0 : (i % 3) * 0.06);
    const c = base.clone().offsetHSL(n === 1 ? 0 : ((i % 4) - 1.5) * 0.02, 0, n === 1 ? 0 : ((i % 3) - 1) * 0.08), mk = dv('mat') || 'latex', m = mk === 'foil' ? new THREE.MeshStandardMaterial({ color: c.clone().lerp(new THREE.Color(0xffffff), 0.25), metalness: 0.95, roughness: 0.18 }) : mk === 'matte' ? new THREE.MeshStandardMaterial({ color: c.clone().lerp(new THREE.Color(0xffffff), 0.35), roughness: 0.85 }) : new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.25, clearcoat: 0.8, sheen: 0.3 }); // latex glossy, pastel matte latex, or a metallic foil (mylar) balloon
    const cy = top - bh / 2; own(lat.clone().translate(x, cy, z), m); own(new THREE.ConeGeometry(br * 0.08, br * 0.12, 12).rotateX(Math.PI).translate(x, cy - bh / 2 - br * 0.04, z), m); own(new THREE.TorusGeometry(br * 0.05, br * 0.025, 6, 12).rotateX(Math.PI / 2).translate(x, cy - bh / 2 - br * 0.11, z), m); // the balloon, its neck and knot
    const y1 = cy - bh / 2 - br * 0.12, p = []; for (let k = 0; k <= 16; k++) { const t = k / 16, w = Math.sin(t * Math.PI * 3) * 0.01 * (1 - t); p.push(new V3(x * (1 - t) + w, y1 * (1 - t) + 0.058 * t, z * (1 - t) + cz * t)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, 0.0012, 5), rib); } // its ribbon down to the hand
  own(new THREE.CylinderGeometry(0.006, 0.008, 0.06, 12).translate(0, 0.03, cz), rib); // the ribbon ends gathered and tied, a short bundle for the fist
  group.userData.stemR = 0.008; group.userData.gripY = 0.03; // held like a rose by its stem: the fist round the knot of ribbons, the ribbons rising out of it
}
NEWK.add('balloon'); NEWGEO.balloon = balloonGeo; DETAIL.balloon = [{ k: 'mat', ko: '재질', en: 'Material', opts: [['latex', '라텍스', 'Latex'], ['matte', '무광 라텍스', 'Matte latex'], ['foil', '은박', 'Foil']], def: 'latex' }];

function wineGeo(group, W, D, H) { // a 750 ml Bordeaux bottle: dark green glass with a punt, high shoulders, a long neck, the foil capsule, a label (or your image)
  const own = meshIn(group), cz = -D / 2, r = W / 2, V2 = THREE.Vector2, ns = 0.0148;
  const prof = [[0, 0.012], [r * 0.5, 0.006], [r * 0.93, 0], [r, 0.006], [r, H * 0.62], [r * 0.97, H * 0.66], [r * 0.7, H * 0.72], [ns * 1.05, H * 0.79], [ns, H * 0.86], [ns, H - 0.006], [ns * 1.12, H - 0.004], [ns * 1.12, H], [0, H]];
  own(new THREE.LatheGeometry(prof.map(([x, y]) => new V2(Math.max(0.0001, x), y)), 40).translate(0, 0, cz), new THREE.MeshPhysicalMaterial({ color: 0x1b3320, roughness: 0.08, metalness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 })); // the glass
  own(new THREE.CylinderGeometry(ns * 1.16, ns * 1.1, H * 0.16, 32).translate(0, H - H * 0.08 + 0.001, cz), mats.foam); own(new THREE.CylinderGeometry(ns * 1.16, ns * 1.16, 0.002, 32).translate(0, H + 0.002, cz), mats.foam); // the foil capsule
  const im = userImgMat('cosm', 0.09, 0.1), lab = im || new THREE.MeshStandardMaterial({ roughness: 0.8, map: texOnce('wineL' + mats.foam.color.getHexString(), 256, 256, (c, w, h) => { c.fillStyle = '#f3ecdf'; c.fillRect(0, 0, w, h); c.fillStyle = '#' + mats.foam.color.getHexString(); c.fillRect(0, h * 0.72, w, 14); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#2a2a2a'; c.font = 'italic 34px serif'; c.textAlign = 'center'; c.fillText('Vin Rouge', w / 2, h * 0.45); c.font = '18px serif'; c.fillText('2024', w / 2, h * 0.6); }) });
  own(new THREE.CylinderGeometry(r + 0.0006, r + 0.0006, H * 0.32, 40, 1, true, -Math.PI * 0.42, Math.PI * 0.84).translate(0, H * 0.25, cz), lab); // the label round the front
}
NEWK.add('wine'); NEWGEO.wine = wineGeo; DETAIL.wine = [];

function diveGeo(group, W, D, H) { // a diving board over the pool: a springboard (a long board on its stand with a fulcrum wheel and a ladder) or a concrete platform tower with a stair and rails; the water ahead and below
  const own = meshIn(group), plat = S.style === 'plat', fm = frameMatOf(dv('fmat'), mats.foam), conc = new THREE.MeshStandardMaterial({ color: 0xcfcbc4, roughness: 0.9 }), steel = new THREE.MeshStandardMaterial({ color: 0xc9cdd1, metalness: 0.7, roughness: 0.3 }), wz = -2.2;
  own(new THREE.BoxGeometry(W + 2, 0.02, 1.7 - (wz + 0.4)).translate(0, -0.01, (1.7 + wz + 0.4) / 2), conc); // the pool deck behind, up to the coping
  own(new THREE.BoxGeometry(W + 6, 0.01, D + 4 - 1.2).translate(0, -0.25, wz - (D + 4 - 1.2) / 2 + 0.4), new THREE.MeshPhysicalMaterial({ color: 0x5fb4d6, transparent: true, opacity: 0.75, roughness: 0.05, clearcoat: 1 })); // the water
  own(new THREE.BoxGeometry(W + 6, 0.25, 0.3).translate(0, -0.125, wz + 0.25), new THREE.MeshStandardMaterial({ color: 0xeef2f3, roughness: 0.5 })); // the pool's coping
  if (!plat) { const L = Math.min(4.88, D - 0.3), bw = 0.5, bz0 = -0.3, bz1 = bz0 - L, fz = bz0 - L * 0.4; // the springboard: its back end fixed, the fulcrum under its first third, the tip out over the water
    own(new RoundedBoxGeometry(bw, 0.06, L, 2, 0.02).translate(0, H, (bz0 + bz1) / 2), fm); own(new THREE.BoxGeometry(bw * 0.9, 0.002, L * 0.95).translate(0, H + 0.031, (bz0 + bz1) / 2), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 1 })); // the board, its sanded tread
    for (const s of [-1, 1]) { own(new THREE.BoxGeometry(0.08, H - 0.05, 0.08).translate(s * 0.35, (H - 0.05) / 2, bz0 - 0.05), steel); own(new THREE.BoxGeometry(0.08, H - 0.1, 0.08).translate(s * 0.35, (H - 0.1) / 2, fz), steel); own(new THREE.BoxGeometry(0.06, 0.06, Math.abs(fz - bz0)).translate(s * 0.35, H - 0.08, (fz + bz0) / 2), steel); }
    own(new THREE.CylinderGeometry(0.06, 0.06, bw + 0.2, 24).rotateZ(Math.PI / 2).translate(0, H - 0.1, fz), steel); own(new THREE.BoxGeometry(0.9, 0.04, 1.2).translate(0, 0.02, (bz0 + fz) / 2), conc); // the fulcrum, the plinth
    const n = Math.max(3, Math.round(H / 0.25)), lz = bz0 + 0.05; for (let i = 1; i < n; i++) { const y = (i / n) * H; own(new THREE.BoxGeometry(0.5, 0.04, 0.12).translate(0, y, lz + (n - i) * (0.6 / n) + 0.1), steel); } // the steps up its back
    for (const s of [-1, 1]) own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(s * 0.3, 0, lz + 0.8), new V3(s * 0.3, H * 0.6 + 0.9, lz + 0.35), new V3(s * 0.3, H + 0.9, lz - 0.1), new V3(s * 0.3, H + 0.9, lz - 0.9), new V3(s * 0.3, H + 0.05, lz - 1.0)]), 48, 0.022, 10), steel); // the handrails
    group.userData.standOn = { y: H + 0.031, z: bz1 + 0.5, x: 0 }; return; }
  const pl = Math.min(6, D - 1), pw = Math.min(W, H >= 7 ? 3 : 2), pz = 0.3 - pl, ct = 0.25; // a platform: the slab off the tower out over the water
  own(new THREE.BoxGeometry(pw, ct, pl).translate(0, H - ct / 2, pz + pl / 2 - 0.6), conc); own(new THREE.BoxGeometry(pw, 0.004, pl).translate(0, H + 0.002, pz + pl / 2 - 0.6), new THREE.MeshStandardMaterial({ color: 0x8aa0a8, roughness: 1 })); // the slab, its non-slip top
  own(new THREE.BoxGeometry(pw, H - ct, 1.0).translate(0, (H - ct) / 2, 0.1), conc); // the tower
  for (const s of [-1, 1]) { const x = s * (pw / 2 - 0.03); for (const z of [0.4, -0.6, -1.6]) own(new THREE.CylinderGeometry(0.024, 0.024, 1.0, 12).translate(x, H + 0.5, z), steel); own(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 12).rotateX(Math.PI / 2).translate(x, H + 1.0, -0.6), steel); own(new THREE.CylinderGeometry(0.02, 0.02, 2.1, 12).rotateX(Math.PI / 2).translate(x, H + 0.5, -0.6), steel); } // the side rails back from the edge
  const sw = 0.9, n = Math.ceil(H / 0.18), run = 0.25; for (let i = 0; i < n; i++) own(new THREE.BoxGeometry(sw, 0.04, run + 0.02).translate(pw / 2 + sw / 2, (i + 1) * (H / n) - 0.02, 0.6 - i * run * 0 + (i % 2 ? -0.3 : 0.3)), conc); // a stair up the side of the tower
  own(new THREE.BoxGeometry(sw, H, 0.15).translate(pw / 2 + sw / 2, H / 2, 0.85), conc);
  own(new THREE.PlaneGeometry(0.6, 0.3).translate(0, H - ct / 2, pz - 0.6 - 0.001).rotateY(Math.PI).translate(0, 0, 2 * (pz - 0.6) - 0.002), new THREE.MeshStandardMaterial({ map: texOnce('diveH' + H, 256, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; c.font = 'bold 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(H + 'm', w / 2, h / 2 + 4); }) })); // its height on the edge face
  group.userData.standOn = { y: H + 0.004, z: pz - 0.6 + 0.6, x: 0 };
}
NEWK.add('dive'); NEWGEO.dive = diveGeo; DETAIL.dive = [];

function mpodiumGeo(group, W, D, H) { // a medal podium: three blocks, the winner's tallest in the middle, second to its left as seen from the front, third to its right, each numbered on its face
  const own = meshIn(group), bw = W / 3, hs = [H * 0.46, H, H * 0.68], nums = ['3', '1', '2']; // numbered on the face the person looks out over: seen from there, second on the left, third on the right
  for (let i = 0; i < 3; i++) { const x = -W / 2 + bw * (i + 0.5), h = hs[i]; kit(group, mats.foam).box(bw - 0.004, h, D, x, h / 2, -D / 2, 0, 0.006);
    own(new THREE.PlaneGeometry(bw * 0.5, Math.min(h * 0.7, bw * 0.5)).rotateY(Math.PI).translate(x, h * 0.5, -D - 0.0012), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: texOnce('podN' + nums[i], 256, 256, (c, w, hh) => { c.clearRect(0, 0, w, hh); c.fillStyle = '#ffffff'; c.font = 'bold 220px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nums[i], w / 2, hh / 2 + 10); }) })); }
  group.userData.standOn = { y: H + 0.002, z: -D / 2, x: 0 };
}
NEWK.add('mpodium'); NEWGEO.mpodium = mpodiumGeo; DETAIL.mpodium = [];

function chandGeo(group, W, D, H) { // a chandelier hung from the ceiling: classic (a turned column, curved arms out to candle lights with glass bobeches, crystal drops and swags) or linear (a long bar hung on two cables, rows of crystal prisms under it)
  const own = meshIn(group), fm = frameMatOf(dv('fmat'), mats.foam), cz = -D / 2, cry = afCrystal(), cand = new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.5 });
  const drop = clamp((+dv('cdrop') || (S.style === 'line' ? 450 : 120)) / 1000, 0.05, H - 0.8);
  for (const x of S.style === 'line' ? [-W * 0.4, W * 0.4] : S.style === 'classic' ? [0] : []) own(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 32).translate(x, H - 0.02, cz), fm); // the ceiling canopy (a linear one has one over each cable)
  if (S.style === 'line') { const y = H - drop, bl = W, bd = Math.max(0.08, D * 0.3); own(new RoundedBoxGeometry(bl, 0.05, bd, 2, 0.01).translate(0, y, cz), fm); for (const x of [-bl * 0.4, bl * 0.4]) { own(new THREE.CylinderGeometry(0.0008, 0.0008, drop, 6).translate(x, y + drop / 2, cz), fm); } own(new THREE.PlaneGeometry(bl * 0.96, bd * 0.7).rotateX(Math.PI / 2).translate(0, y - 0.026, cz), bulbMat);
    const n = Math.round(bl / 0.03); for (let r = -1; r <= 1; r++) for (let i = 0; i < n; i++) { const x = -bl / 2 + (i + 0.5) * bl / n, L = 0.08 + 0.12 * Math.abs(Math.sin(i * 0.37 + r * 1.3)) + (r === 0 ? 0.1 : 0); own(new THREE.CylinderGeometry(0.0004, 0.0004, L, 4).translate(x, y - 0.025 - L / 2, cz + r * bd * 0.3), cry); own(new THREE.OctahedronGeometry(0.009).scale(0.7, 1.6, 0.7).translate(x, y - 0.03 - L, cz + r * bd * 0.3), cry); } return; } // the bar, its cables, its glowing underside, the prisms
  if (S.style === 'ring') { // LED rings: four flat aluminium rings (20/40/60/80 cm on an 80 cm set), each tipped a little its own way, stacked down from a round ceiling plate, each hung on three steel wires; the light along each ring's underside
    const rs = [1, 0.75, 0.5, 0.25].map((k) => k * (W / 2 - 0.01)), gap = 0.2 + 0.05 * W, led = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4f6ff, emissiveIntensity: 1.3 }), plate = Math.min(0.125, W * 0.15), top = H - drop;
    own(new THREE.CylinderGeometry(plate, plate, 0.03, 48).translate(0, H - 0.015, cz), fm); // the ceiling plate
    const tilt = [[0.1, 0], [-0.16, 0.6], [0.2, 2.2], [-0.12, 3.6]];
    rs.forEach((r, k) => { const y = top - k * gap, g = new THREE.Group(); g.position.set(0, y, cz); g.rotation.set(tilt[k][0], tilt[k][1], 0, 'YXZ'); group.add(g); const gown = meshIn(g), hw = 0.0125, hh = 0.02;
      gown(new THREE.LatheGeometry([[r - hw, -hh], [r + hw, -hh], [r + hw, hh], [r - hw, hh], [r - hw, -hh]].map(([x, yy]) => new THREE.Vector2(x, yy)), 96), mats.foam); // the ring's body, flat sides, a rectangle in section
      gown(new THREE.RingGeometry(r - hw * 0.8, r + hw * 0.8, 96).rotateX(Math.PI / 2).translate(0, -hh - 0.0005, 0), led); // the diffuser along its underside, lit
      g.updateMatrixWorld(true);
      for (let q = 0; q < 3; q++) { const a = q * Math.PI * 2 / 3 + k * 0.5, p = new V3(Math.sin(a) * r, hh, Math.cos(a) * r).applyMatrix4(g.matrix).add(new V3(0, 0, 0)), w = new V3(Math.sin(a) * plate * 0.8, H - 0.03, cz + Math.cos(a) * plate * 0.8), len = w.distanceTo(p), wire = new THREE.CylinderGeometry(0.0006, 0.0006, len, 4); // a wire from the plate's edge to its clip on the ring
        const m = own(wire, fm); m.position.copy(p).add(w).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), w.clone().sub(p).normalize()); own(new THREE.SphereGeometry(0.004, 8, 6).translate(p.x, p.y, p.z), fm); }
    });
    group.userData.focus = new V3(0, top - 1.5 * gap, cz); return;
  }
  if (S.style === 'cascade') { // a cascade of slim tube pendants: a round ceiling plate, the tubes hung on cords of rising length so they wind down in a loose spiral; each tube a metal cylinder with a brass band and a lit end
    const n = 24, plate = W / 2, span = clamp(H - drop - 2.4, 0.3, 3), gold = frameMatOf('gold', mats.foam), led = new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffe2a8, emissiveIntensity: 1.6 }), tl = 0.3, tr = 0.02;
    own(new THREE.CylinderGeometry(plate, plate, 0.035, 64).translate(0, H - 0.0175, cz), fm); // the ceiling plate
    for (let i = 0; i < n; i++) { const t = i / (n - 1), a = t * Math.PI * 2 * 2.5, r = (plate - 0.05) * [1, 0.68, 0.36][i % 3], x = Math.sin(a) * r, z = cz + Math.cos(a) * r, cord = drop + span * t, yt = H - 0.035 - cord; // down the spiral
      own(new THREE.CylinderGeometry(0.0012, 0.0012, cord, 5).translate(x, yt + cord / 2, z), fm); // the cord
      own(new THREE.CylinderGeometry(0.006, 0.006, 0.012, 12).translate(x, yt - 0.006, z), gold); // its grip into the tube's cap
      own(new THREE.CylinderGeometry(tr, tr, tl - 0.03, 24).translate(x, yt - 0.012 - (tl - 0.03) / 2, z), mats.foam); // the tube
      own(new THREE.CylinderGeometry(tr, tr, 0.03, 24).translate(x, yt - 0.012 - tl + 0.015, z), gold); // the brass band at its foot
      own(new THREE.CircleGeometry(tr * 0.8, 20).rotateX(Math.PI / 2).translate(x, yt - 0.012 - tl - 0.0005, z), led); } // the light, down
    group.userData.focus = new V3(0, H - drop - span / 2 - 0.2, cz); return;
  }
  // classic: a crystal-hung candle chandelier. From a chain: a crystal crown, a glass baluster column round the stem, a brass bowl at the hub, S-curved arms
  // that dip and rise to candle cups on crystal bobeches, a ring hung under each arm with a pear drop, strands of beads swagged from the crown to every candle
  // and between them, a long strand with a ball under the hub. Sized from its width (an 8-arm 70 cm stands about 70 cm tall).
  const s = W / 0.7, top = H - drop, R = W / 2 - 0.035, n = dv('carms') === '12' ? 12 : 8, V2 = THREE.Vector2, yH = top - 0.4 * s;
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.02, transmission: 1, ior: 1.52, thickness: 0.01, specularIntensity: 1, envMapIntensity: 1.6, clearcoat: 1, flatShading: true, transparent: true, side: THREE.DoubleSide }); // cut crystal: clear, every facet catching the light
  const glassB = glass.clone(); glassB.transmission = 0.7; glassB.roughness = 0.06; glassB.color.set(0xf4f7fa); // the baluster: thicker glass, it reads as glass against a light wall
  const BEADS = [], DROPS = [], M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), S1 = new V3(1, 1, 1);
  const lathe = (pts, seg, mat, x, y, z) => own(new THREE.LatheGeometry(pts.map(([a, b]) => new V2(a, b)), seg).translate(x, y, z), mat);
  const bead = (a, b, sag, rr = 0.0055, gapb = 0.0125) => { const mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= sag; const c = new THREE.QuadraticBezierCurve3(a, mid, b), k = Math.max(3, Math.round(c.getLength() / gapb)); own(new THREE.TubeGeometry(c, k * 2, 0.0005, 4), fm); for (let q = 1; q < k; q++) { const p = c.getPoint(q / k), t = c.getTangent(q / k); BEADS.push([p, new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), t), rr]); } }; // a strand of octagon beads threaded on brass wire, one touching the next
  const tear = (p, sc = 1) => { own(new THREE.CylinderGeometry(0.0006, 0.0006, 0.014 * sc, 4).translate(p.x, p.y - 0.007 * sc, p.z), fm); own(new THREE.TorusGeometry(0.0035 * sc, 0.0008, 4, 10).translate(p.x, p.y - 0.016 * sc, p.z), fm); DROPS.push([new V3(p.x, p.y - 0.0195 * sc, p.z), sc]); }; // a cut pear drop on its pin and jump ring
  const links = Math.max(2, Math.round(drop / 0.024)); for (let q = 0; q < links; q++) { const y = H - 0.04 - (q + 0.5) * (drop - 0.04) / links; own(new THREE.TorusGeometry(0.008, 0.0022, 6, 14).scale(0.75, 1.4, 1).rotateY(q % 2 ? Math.PI / 2 : 0).translate(0, y, cz), fm); } // the chain, link by link
  // the crown: a brass ring with a cut-crystal bowl in it, a fringe of small drops round its rim
  lathe([[0.0001, 0], [0.025, 0.004], [0.06 * s, 0.03 * s], [0.08 * s, 0.045 * s], [0.0001, 0.045 * s]], 12, glass, 0, top - 0.045 * s, cz);
  own(new THREE.TorusGeometry(0.081 * s, 0.004, 8, 48).rotateX(Math.PI / 2).translate(0, top, cz), fm); own(new THREE.CylinderGeometry(0.018, 0.026, 0.024, 24).translate(0, top + 0.012, cz), fm);
  for (let q = 0; q < 16; q++) { const a = q / 16 * Math.PI * 2; tear(new V3(Math.sin(a) * 0.081 * s, top - 0.003, cz + Math.cos(a) * 0.081 * s), 0.55 * s); }
  own(new THREE.CylinderGeometry(0.006, 0.006, top - yH, 10).translate(0, (top + yH) / 2, cz), fm); // the stem
  lathe([[0.0001, 0], [0.018, 0.008], [0.03, 0.05], [0.034, 0.1], [0.026, 0.16], [0.03, 0.19], [0.018, 0.23], [0.012, 0.26], [0.016, 0.28], [0.0001, 0.29]].map(([x, y]) => [x * s, y * s]), 12, glassB, 0, yH + 0.03 * s, cz); // the cut-glass baluster round it
  lathe([[0.0001, -0.035], [0.03, -0.03], [0.07, -0.006], [0.074, 0.006], [0.068, 0.014], [0.05, 0.02], [0.012, 0.032], [0.0001, 0.032]].map(([x, y]) => [x * s, y * s]), 48, fm, 0, yH, cz); // the brass hub bowl
  own(new THREE.TorusGeometry(0.074 * s, 0.003, 6, 48).rotateX(Math.PI / 2).translate(0, yH, cz), fm); // its rolled rim
  lathe([[0.0001, -0.03], [0.03, -0.028], [0.062, -0.012], [0.066, 0], [0.0001, 0]].map(([x, y]) => [x * s, y * s]), 12, glass, 0, yH - 0.036 * s, cz); // a cut-crystal dish under it
  bead(new V3(0, yH - 0.066 * s, cz), new V3(0, yH - 0.27 * s, cz), 0, 0.006); own(new THREE.IcosahedronGeometry(0.022 * s, 1).translate(0, yH - 0.293 * s, cz), glass); // the long strand and its faceted ball
  const cups = [], AT = 0.0075 * Math.min(1.4, s);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), P = (r, y) => new V3(sa * r, y, cz + ca * r);
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([P(0.05 * s, yH + 0.005), P(0.25 * R, yH - 0.07 * s), P(0.5 * R, yH - 0.11 * s), P(0.78 * R, yH - 0.08 * s), P(0.96 * R, yH - 0.01 * s), P(R, yH + 0.06 * s)]), 64, AT, 12), fm); // the S-curved arm, down and up
    own(new THREE.SphereGeometry(AT * 1.6, 12, 8).translate(...P(0.5 * R, yH - 0.11 * s).toArray()), fm); // a turned knuckle at its low point
    const lr = 0.03 * s, lp = P(0.5 * R, yH - 0.11 * s - lr - AT); own(new THREE.TorusGeometry(lr, 0.004, 10, 32).rotateY(a + Math.PI / 2).translate(lp.x, lp.y, lp.z), fm); tear(P(0.5 * R, yH - 0.11 * s - 2 * lr - AT), 1.25 * s); // the ring hung under it and its big drop
    const tip = P(R, yH + 0.06 * s); lathe([[0.0001, -0.006], [0.011, -0.006], [0.016, 0.004], [0.012, 0.01], [0.0001, 0.01]], 24, fm, tip.x, tip.y, tip.z); // the cup the arm ends in
    lathe([[0.0001, 0], [0.018, 0], [0.04, 0.008], [0.052, 0.016], [0.05, 0.02], [0.036, 0.016], [0.0001, 0.014]].map(([x, y]) => [x * s, y * s]), 12, glass, tip.x, tip.y + 0.01, tip.z); // the cut-crystal bobeche, a shallow star dish
    for (let q = 0; q < 8; q++) { const b = q / 8 * Math.PI * 2 + 0.2; tear(new V3(tip.x + Math.sin(b) * 0.05 * s, tip.y + 0.01 + 0.016 * s, tip.z + Math.cos(b) * 0.05 * s), 0.5 * s); } // the small drops round its rim
    const sy = tip.y + 0.01 + 0.014 * s, sh = 0.07 * s; lathe([[0.0001, 0], [0.016, 0], [0.016, 0.006], [0.012, 0.01], [0.012, sh - 0.008], [0.014, sh - 0.004], [0.014, sh], [0.0001, sh]], 24, fm, tip.x, sy, tip.z); // the brass candle sleeve, a ring at its foot and its rim
    const fy = sy + sh; lathe([[0.0001, 0], [0.009, 0.004], [0.013, 0.018], [0.01, 0.034], [0.004, 0.048], [0.0001, 0.054]], 20, glass, tip.x, fy, tip.z); // the clear flame-tip bulb
    own(new THREE.CylinderGeometry(0.0016, 0.0016, 0.024, 6).translate(tip.x, fy + 0.02, tip.z), bulbMat); // its glowing filament
    cups.push(P(R + 0.05 * s, tip.y + 0.01 + 0.018 * s));
    bead(P(0.08 * s, top - 0.004), P(R - 0.045 * s, tip.y + 0.01 + 0.02 * s), 0.05 * s); } // a strand from the crown out to this candle
  for (let i = 0; i < n; i++) { bead(cups[i], cups[(i + 1) % n], 0.07 * s); bead(cups[i], cups[(i + 1) % n], 0.12 * s); } // two swags between each pair of candles
  const bg = new THREE.IcosahedronGeometry(1, 0).scale(1, 0.75, 1), ib = new THREE.InstancedMesh(bg, glass, BEADS.length); BEADS.forEach(([p, q, r], k) => ib.setMatrixAt(k, M4.compose(p, q, new V3(r, r, r)))); ib.userData.own = true; group.add(ib); // all the beads in one go
  const dg = new THREE.LatheGeometry([[0.0001, 0], [0.006, -0.004], [0.011, -0.016], [0.01, -0.026], [0.005, -0.036], [0.0001, -0.04]].map(([a, b]) => new V2(a, b)), 8), id = new THREE.InstancedMesh(dg, glass, DROPS.length); DROPS.forEach(([p, sc], k) => id.setMatrixAt(k, M4.compose(p, Q0, new V3(sc, sc, sc * 0.9)))); id.userData.own = true; id.castShadow = true; group.add(id); // the cut pear drops
  group.userData.focus = new V3(0, yH, cz);
}
NEWK.add('chand'); NEWGEO.chand = chandGeo; DETAIL.chand = [{ k: 'carms', ko: '팔 수', en: 'Arms', opts: [['8', '8개', '8'], ['12', '12개', '12']], def: '8', apply: true, show: () => S.style === 'classic' }, DR('cdrop', '천장에서 거리', 'Drop from ceiling', 50, 1500, 120, 10, 'mm')];

function gymPadGeo(w, h, d, side = 0) { // an upholstered gym pad: well-rounded edges and a face that swells in the middle, like foam under vinyl, not a box. The thinnest side is its thickness; side 0 swells both faces, +1 only the face toward +axis
  const dims = [w, h, d], ax = dims.indexOf(Math.min(w, h, d)), t = dims[ax], r = Math.min(t * 0.46, 0.045, Math.min(...dims.filter((_, i) => i !== ax)) * 0.3), g = new RoundedBoxGeometry(w, h, d, 6, r), p = g.attributes.position, o = [0, 1, 2].filter((i) => i !== ax), b = t * 0.32;
  for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], c = v[ax], sg = Math.sign(c); if (!sg || (side && sg !== side)) continue; const f = o.reduce((m, k) => m * Math.max(0, 1 - Math.abs(2 * v[k] / dims[k]) ** 3), 1); v[ax] = c + sg * b * f * Math.min(1, Math.abs(c) / (t / 2)); p.setXYZ(i, v[0], v[1], v[2]); }
  g.computeVertexNormals(); return g;
}

const liftRide = (x, y, z) => { if (typeof human === 'undefined' || !S.A || typeof ladderOn !== 'function' || !ladderOn()) return; human.position.set(x * S.scale, y * S.scale, z * S.scale + 0.3 * S.A.footL); }; // the rider carried with the platform while Play runs

function stairRail(own, x, zF, zB, n, rise, run, st) { // a stair balustrade: a round handrail 900 mm over the nosings, running on 300 mm level past the bottom riser and onto the landing, its ends turned down; steel posts from the treads, three tensioned cables under the rail
  const nose = (z) => rise + (zF - z) / run * rise, hr = 0.9, H = n * rise, zB1 = zB + run; // the nosing line: the first nosing at the front riser, the last at the top
  const pts = [new V3(x, rise + hr - 0.1, zF + 0.34), new V3(x, rise + hr, zF + 0.3), new V3(x, rise + hr, zF), new V3(x, H + hr, zB1), new V3(x, H + hr, zB - 0.3), new V3(x, H + hr - 0.1, zB - 0.34)];
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; own(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 2, 0.021, 14), st); if (i) own(new THREE.SphereGeometry(0.021, 14, 10).translate(b.x, b.y, b.z).translate(a.x - b.x, a.y - b.y, a.z - b.z), st); } own(new THREE.SphereGeometry(0.021, 14, 10).translate(pts[pts.length - 1].x, pts[pts.length - 1].y, pts[pts.length - 1].z), st); own(new THREE.SphereGeometry(0.021, 14, 10).translate(pts[0].x, pts[0].y, pts[0].z), st); // the rail and its rounded bends
  const posts = [[zF + 0.25, 0]]; for (let i = 1; i < n; i += 2) posts.push([zF - (i + 0.5) * run, rise * (i + 1)]); posts.push([zB - 0.25, H]);
  const railY = (z) => z >= zF ? rise + hr : z <= zB1 ? H + hr : nose(z) + hr;
  for (const [z, y0] of posts) { const top = railY(z) - 0.03; own(new THREE.BoxGeometry(0.04, top - y0, 0.04).translate(x, (y0 + top) / 2, z), st); own(new THREE.BoxGeometry(0.1, 0.008, 0.1).translate(x, y0 + 0.004, z), st); own(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 8).translate(x, top + 0.015, z), st); } // the posts, their base plates, the rail saddles
  for (const f of [0.25, 0.5, 0.75]) { const dy = -hr * f, q = [new V3(x, rise + hr + dy, zF + 0.25), new V3(x, rise + hr + dy, zF), new V3(x, H + hr + dy, zB1), new V3(x, H + hr + dy, zB - 0.25)]; for (let i = 0; i < 3; i++) own(new THREE.TubeGeometry(new THREE.LineCurve3(q[i], q[i + 1]), 2, 0.003, 6), st); } // the cables
}

function vliftGeo(group, W, D, H) { // a vertical platform lift for a wheelchair beside a short flight of stairs: the platform in a guard of steel panels and glass, an entry gate at the front, open to the upper landing behind, a control panel on its side, black bellows under it as it rises
  const own = meshIn(group), m = mats.foam, st = aaSteel(), conc = new THREE.MeshStandardMaterial({ color: 0xcfcac2, roughness: 0.85 }), gl = aaGlass(), dk = aaDark();
  const pw = 1.0, pl = 1.45, pz0 = -0.15, pz1 = pz0 - pl, cx = -W / 2 + pw / 2 + 0.15, deck = 0.06, gh = 1.1; // the platform: 1.0 x 1.45 m
  own(new THREE.BoxGeometry(W + 0.6, H, D + pz1 + 0.5).translate(0, H / 2, pz1 - (D + pz1 + 0.5) / 2), conc); own(new THREE.BoxGeometry(W + 0.6, 0.02, 0.06).translate(0, H + 0.01, pz1 - 0.03), new THREE.MeshStandardMaterial({ color: 0xf2c200 })); // the upper landing, its yellow edge
  { const sx0 = cx + pw / 2 + 0.25, sw = W / 2 + 0.3 - sx0, n = Math.max(3, Math.round(H / 0.16)), rise = H / n, run = 0.3; for (let i = 0; i < n; i++) own(new THREE.BoxGeometry(sw, rise * (i + 1), run).translate(sx0 + sw / 2, rise * (i + 1) / 2, pz1 + (n - i - 0.5) * run), conc); // the stairs beside it
    for (const x of [sx0 + 0.06, W / 2 + 0.24]) stairRail(own, x, pz1 + n * run, pz1, n, rise, run, st); } // its balustrades
  for (const x of [-W / 2 - 0.3 + 0.05, cx + pw / 2 + 0.1]) { own(new THREE.BoxGeometry(0.05, 1.1, 0.05).translate(x, H + 0.55, pz1 - 0.5), st); } own(new THREE.BoxGeometry(cx + pw / 2 + 0.1 + W / 2 + 0.25, 0.04, 0.04).translate((cx + pw / 2 + 0.1 - W / 2 - 0.25) / 2, H + 1.1, pz1 - 0.5), st); // the landing's rail
  const shaft = (x) => { own(new THREE.BoxGeometry(0.08, H + gh + 0.05, 0.08).translate(x, (H + gh + 0.05) / 2, pz1 + 0.04), st); }; shaft(cx - pw / 2 - 0.05); shaft(cx + pw / 2 + 0.05); // the masts it climbs, at the landing's edge
  const car = new THREE.Group(); group.add(car); const o = meshIn(car);
  o(new THREE.BoxGeometry(pw, deck, pl).translate(cx, deck / 2, (pz0 + pz1) / 2), st); o(new THREE.PlaneGeometry(pw - 0.04, pl - 0.04).rotateX(-Math.PI / 2).translate(cx, deck + 0.001, (pz0 + pz1) / 2), new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.7 })); // the deck, its non-slip mat
  o(new THREE.BoxGeometry(pw, 0.012, 0.18).rotateX(deg(-9)).translate(cx, 0.014, pz0 + 0.085), st); // the ramp flap at the entry
  for (const s of [-1, 1]) { const x = cx + s * (pw / 2 + 0.02); o(new THREE.BoxGeometry(0.03, 0.3, pl).translate(x, deck + 0.15, (pz0 + pz1) / 2), m); o(new THREE.BoxGeometry(0.012, gh - 0.34, pl - 0.08).translate(x, deck + 0.3 + (gh - 0.34) / 2, (pz0 + pz1) / 2), gl); for (const z of [pz0 + 0.02, pz1 + 0.02]) o(new THREE.BoxGeometry(0.05, gh, 0.05).translate(x, deck + gh / 2, z), st); o(new THREE.BoxGeometry(0.05, 0.05, pl).translate(x, deck + gh, (pz0 + pz1) / 2), st); } // the side guards: a steel kick panel, glass, posts and a top rail
  o(new THREE.CylinderGeometry(0.018, 0.018, pl - 0.2, 12).rotateX(Math.PI / 2).translate(cx + pw / 2 - 0.04, deck + 0.85, (pz0 + pz1) / 2), st); // the handrail inside
  o(new RoundedBoxGeometry(0.06, 0.24, 0.14, 2, 0.01).translate(cx + pw / 2 - 0.02, deck + 0.95, pz0 - 0.45), dk); o(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 16).rotateZ(Math.PI / 2).translate(cx + pw / 2 - 0.055, deck + 0.98, pz0 - 0.45), glowM(0x46d17a, 1)); o(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 16).rotateZ(Math.PI / 2).translate(cx + pw / 2 - 0.055, deck + 0.92, pz0 - 0.45), glowM(0xe03a2c, 1)); // the control panel on the side, up and down
  { const g = new THREE.Group(); g.position.set(cx, deck, pz0); car.add(g); const q = meshIn(g); for (const s of [-1, 1]) q(new THREE.BoxGeometry(0.04, gh - 0.1, 0.04).translate(s * (pw / 2 - 0.04), (gh - 0.1) / 2, 0), st); q(new THREE.BoxGeometry(pw - 0.08, 0.04, 0.04).translate(0, gh - 0.1, 0), st); q(new THREE.BoxGeometry(pw - 0.12, gh - 0.3, 0.01).translate(0, (gh - 0.1) / 2 + 0.05, 0), gl); } // the entry gate, shut behind the chair
  const bel = new THREE.Group(); group.add(bel); const bm = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.8 }), NB = 12; for (let i = 0; i < NB; i++) meshIn(bel)(new THREE.BoxGeometry(pw - (i % 2 ? 0.04 : 0), 1 / NB * 0.8, pl - (i % 2 ? 0.04 : 0)).translate(cx, (i + 0.5) / NB, (pz0 + pz1) / 2), bm); // the bellows skirt
  const so = { x: cx, y: deck + 0.002, z: (pz0 + pz1) / 2 + 0.25 }; group.userData.standOn = so;
  const set = (e) => { const y = e * H; car.position.y = y; bel.visible = y > 0.02; bel.scale.y = Math.max(0.001, y); liftRide(so.x, so.y + y, so.z); }; set(0);
  group.userData.canopy = { set, dur: 6 }; group.userData.ctrlPt = new V3(cx + pw / 2 - 0.055, deck + 0.95, pz0 - 0.45);
}
NEWK.add('vlift'); NEWGEO.vlift = vliftGeo; DETAIL.vlift = [];
/* a sleeping bag. Laid out: a mummy bag (1880 long, 740 across the shoulders and 500 at the foot laid flat — a regular bag's listed 58" shoulder and 39" foot girths halved), a lofted shell stitched in baffles over a flat base, a hood round the head end, the side zip folded back at the top; in use the person lies in it, the shell up to the chest.
   Packed: its stuff sack (406 long, 241 across, as a listed packed size), drawcord and toggle at the top, four compression straps down its sides */
function sbagGeo(group, W, D, H) {
  const own = meshIn(group), shell = mats.foam, lin = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.85 }), seam = new THREE.MeshStandardMaterial({ color: new THREE.Color(S.color || 0xe8622a).multiplyScalar(0.62), roughness: 0.9 }), dk = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.5 });
  if (S.style === 'pack') { // the stuff sack, a puffy capsule lying on its side: drawcord at one end, compression straps round it
    const R = Math.min(D, H) / 2, Lc = W, cz = -D / 2, body = Lc - 2 * R * 0.55; // the ends domed in, not full half-spheres: a stuffed sack
    const g = new THREE.CapsuleGeometry(R, Math.max(0.01, body), 12, 40); g.scale(1, (Lc / 2) / (body / 2 + R), 1); g.rotateZ(Math.PI / 2); g.translate(0, R, cz); { const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i) - R, z = pa.getZ(i) - cz, e = Math.abs(x) / (Lc / 2); if (e > 0.6) { const k = 1 - 0.12 * (e - 0.6) / 0.4; pa.setY(i, R + y * k); pa.setZ(i, cz + z * k); } } g.computeVertexNormals(); } own(g, shell);
    const ex = Lc / 2 - 0.004; { const lg = new THREE.LatheGeometry([[R * 0.42, 0], [R * 0.3, 0.012], [R * 0.12, 0.022], [0.006, 0.026]].map(([x, y]) => new THREE.Vector2(x, y)), 28); lg.rotateZ(-Math.PI / 2); lg.translate(ex - 0.012, R, cz); own(lg, seam); } // the gathered mouth at one end
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; own(new THREE.BoxGeometry(0.002, 0.002, R * 0.36).rotateX(a).translate(ex - 0.004, R + Math.sin(a) * R * 0.2, cz + Math.cos(a) * R * 0.2), seam); } // its gathers
    own(new RoundedBoxGeometry(0.03, 0.016, 0.014, 2, 0.005).translate(ex + 0.025, R, cz), dk); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(ex + 0.008, R, cz), new V3(ex + 0.04, R - 0.01, cz + 0.01), new V3(ex + 0.06, R - 0.04, cz + 0.02), new V3(ex + 0.065, 0.004, cz + 0.03)]), 20, 0.0022, 6), dk); // the cord lock, the cord's loose end down to the ground
    for (const fx of [-0.22, 0.22]) own(new THREE.TorusGeometry(R + 0.003, 0.0022, 6, 48).rotateY(Math.PI / 2).translate(fx * Lc, R, cz), dk); // two compression straps round it
    for (const fx of [-0.22, 0.22]) own(new RoundedBoxGeometry(0.012, 0.03, 0.04, 2, 0.004).translate(fx * Lc, 2 * R + 0.004, cz), dk); // their buckles on top
    own(new THREE.BoxGeometry(Lc * 0.8, 0.0025, 0.022).translate(0, 2 * R + 0.001, cz), dk); // a strap along its length
    own(new THREE.TorusGeometry(0.022, 0.005, 8, 20).translate(-Lc / 2 - 0.016, R, cz), dk); // the grab loop at the closed end, sewn into its tip
    return;
  }
  const L = D, half = (u) => { const sh = W / 2, ft = 0.25; return u < 0.78 ? ft + (sh - ft) * Math.pow(u / 0.78, 0.8) : sh * Math.sqrt(Math.max(0, 1 - ((u - 0.78) / 0.24) ** 2)) * 0.85 + sh * 0.15 * (1 - (u - 0.78) / 0.22); }; // half its width along it: u from the foot (0) to the head end (1)
  const zOf = (u) => -u * L, base = 0.03; // the head toward −z, as a person lies (head away)
  { const sh = new THREE.Shape(), n = 60; for (let i = 0; i <= n; i++) { const u = i / n; i ? sh.lineTo(half(u), zOf(u)) : sh.moveTo(half(0), 0); } for (let i = n; i >= 0; i--) sh.lineTo(-half(i / n), zOf(i / n)); const g = new THREE.ExtrudeGeometry(sh, { depth: base * 0.5, bevelEnabled: true, bevelThickness: base * 0.25, bevelSize: 0.02, bevelSegments: 3, curveSegments: 8 }); g.rotateX(Math.PI / 2); g.translate(0, base * 0.75, 0); own(g, shell); } // the base, flat on the ground
  const inUse = typeof matLie === 'function' && matLie(), u1 = inUse ? 0.66 : 0.8, H0 = inUse ? 0.24 : 0.12; // in use the shell is turned down to the chest; laid out, zipped up to the hood and lofted flat
  const foot = (u) => (u < 0.07 ? Math.sqrt(Math.max(0, 1 - ((0.07 - u) / 0.07) ** 2)) : 1); // the foot box closes round, no open end
  const sweep = (ua, ub, ta, tb, wf, hf, mat, nu = 40, nv = 22) => { const pos = [], idx = []; for (let i = 0; i <= nu; i++) { const u = ua + (ub - ua) * (i / nu), w = wf(u), h = hf(u); for (let j = 0; j <= nv; j++) { const t = ta + (tb - ta) * (j / nv), c = Math.cos(t), sn = Math.sin(t); pos.push(Math.sign(c) * Math.abs(c) ** 0.8 * w, base + Math.abs(sn) ** 0.45 * h, zOf(u)); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p0 = i * (nv + 1) + j, p1 = p0 + nv + 1; idx.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData.own = true; group.add(m); return m; }; // a lofted surface: across each station a squared-off arch (steep sides, a flat-ish top), so arms lying at the sides stay inside
  const sh2 = Object.assign(shell.clone(), { side: THREE.DoubleSide }), wS = (u) => half(u) * 0.98 * foot(u), hS = (u) => H0 * (0.85 + 0.15 * Math.abs(Math.sin((u * L / 0.2) * Math.PI))) * foot(u);
  sweep(0, u1, 0, Math.PI, wS, hS, sh2, 60);
  for (let k = 1; k * 0.2 < u1 * L; k++) { const u = (k * 0.2) / L, w = wS(u), h = H0 * 0.85; own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, j) => { const t = Math.PI * j / 14, c = Math.cos(t); return new V3(Math.sign(c) * Math.abs(c) ** 0.8 * w * 1.004, base + Math.abs(Math.sin(t)) ** 0.45 * h, zOf(u)); })), 30, 0.004, 5), seam); } // baffle seams across
  { const w = wS(u1), h = hS(u1); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, j) => { const t = Math.PI * j / 14, c = Math.cos(t); return new V3(Math.sign(c) * Math.abs(c) ** 0.8 * w, base + Math.abs(Math.sin(t)) ** 0.45 * h, zOf(u1)); })), 40, 0.024, 8), shell); } // the turned-down top: a rolled draft collar
  const uh = 0.82, wH = (u) => half(u) * 0.98 * (u > 0.94 ? Math.sqrt(Math.max(0.02, 1 - ((u - 0.94) / 0.06) ** 2)) : 1), hH = (u) => 0.15 * (u > 0.94 ? Math.sqrt(Math.max(0.02, 1 - ((u - 0.94) / 0.06) ** 2)) : 1); // the hood: round the sides and crown of the head, open over the face
  if (u1 < uh) { sweep(u1, uh, 0, 0.5, wS, (u) => hS(u) * 0.6, sh2, 12, 6); sweep(u1, uh, Math.PI - 0.5, Math.PI, wS, (u) => hS(u) * 0.6, sh2, 12, 6); } // the open zip's sides up to the hood
  sweep(Math.max(u1, uh - 0.02), 1, 0, 0.95, wH, hH, sh2, 24, 10); sweep(Math.max(u1, uh - 0.02), 1, Math.PI - 0.95, Math.PI, wH, hH, sh2, 24, 10); sweep(0.95, 1, 0, Math.PI, wH, hH, sh2, 8, 22); // its two cheeks and the crown behind the head
  { const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * 0.08 + (i / 24) * Math.PI * 0.84, u = 0.95 - Math.sin(a) * 0.12; pts.push(new V3(Math.cos(a) * wH(u) * 0.62, base + 0.12 - Math.sin(a) * 0.02, zOf(u) - 0.01)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 8), shell); } // the hood's drawcord tunnel, framing the face
  own(new THREE.PlaneGeometry(half(0.9) * 1.6, L * 0.2).rotateX(-Math.PI / 2).translate(0, base + 0.003, zOf(0.9)), lin); // the lining where the head lies
  { const pts = []; for (let i = 0; i <= 30; i++) { const u = (i / 30) * u1; pts.push(new V3(wS(u) + 0.004, base + 0.014, zOf(u))); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.006, 6), dk); own(new RoundedBoxGeometry(0.02, 0.008, 0.035, 2, 0.003).translate(wS(u1) + 0.01, base + 0.02, zOf(u1) + 0.03), dk); } // the side zip and its puller
}
NEWK.add('sbag'); NEWGEO.sbag = sbagGeo; DETAIL.sbag = [];

/* ---- tableware: a school meal tray, a three-tier lunch box; kitchen: two commercial water heaters ---- */
const tbRR = (p, u0, v0, u1, v1, r) => { r = Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2); p.moveTo(u0 + r, v0); p.lineTo(u1 - r, v0); p.quadraticCurveTo(u1, v0, u1, v0 + r); p.lineTo(u1, v1 - r); p.quadraticCurveTo(u1, v1, u1 - r, v1); p.lineTo(u0 + r, v1); p.quadraticCurveTo(u0, v1, u0, v1 - r); p.lineTo(u0, v0 + r); p.quadraticCurveTo(u0, v0, u0 + r, v0); return p; }; // a rounded rectangle in shape space (u = x, v = -z)
const tbExt = (shape, h, y0) => new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, y0, 0); // a flat shape stood up as a slab from y0 to y0 + h
const tbRect = (cx, cz, w, d) => [cx - w / 2, -cz - d / 2, cx + w / 2, -cz + d / 2];
/* a stainless school-lunch tray: a flat deck with a rolled outer lip, five pressed wells (three small side-dish wells at the back, the middle one shallow; rice and soup in front), the day's meal in them */
function mealtrayGeo(group, W, D, H) {
  const own = meshIn(group), st = mats.foam, t = 0.0016, m = 0.014, g = 0.011, rw = 0.02, cz = -D / 2;
  const dB = (D - 2 * m - g) * 0.58, dT = D - 2 * m - g - dB, wB = (W - 2 * m - g) / 2, wT = (W - 2 * m - 2 * g) / 3, zB = -m - dB / 2, zT = -D + m + dT / 2;
  const wells = [[-W / 2 + m + wB / 2, zB, wB, dB, 'rice'], [W / 2 - m - wB / 2, zB, wB, dB, 'soup'], ...[0, 1, 2].map((i) => [-W / 2 + m + wT / 2 + i * (wT + g), zT, wT, dT, ['kimchi', 'greens', 'egg'][i]])];
  const deck = tbRR(new THREE.Shape(), ...tbRect(0, cz, W, D), 0.03); for (const [x, z, w, d] of wells) deck.holes.push(tbRR(new THREE.Path(), ...tbRect(x, z, w, d), rw));
  own(tbExt(deck, t, H - t), st); // the flat deck between the wells
  { const lip = tbRR(new THREE.Shape(), ...tbRect(0, cz, W, D), 0.03); lip.holes.push(tbRR(new THREE.Path(), ...tbRect(0, cz, W - 0.006, D - 0.006), 0.027)); own(tbExt(lip, 0.007, H - 0.007), st); } // the outer lip turned down
  for (const [x, z, w, d, food] of wells) { const shallow = food === 'greens', fy = shallow ? H * 0.5 : 0; // each well: its wall ring and its floor
    const ring = tbRR(new THREE.Shape(), ...tbRect(x, z, w, d), rw); ring.holes.push(tbRR(new THREE.Path(), ...tbRect(x, z, w - 2 * t, d - 2 * t), rw - t)); own(tbExt(ring, H - fy - t, fy + t * 0.5), st);
    own(tbExt(tbRR(new THREE.Shape(), ...tbRect(x, z, w - 0.004, d - 0.004), rw - 0.002), t, fy), st);
    const top = fy + t, c = (col, r = 0.6) => new THREE.MeshStandardMaterial({ color: col, roughness: r });
    if (food === 'rice') { const g2 = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); g2.scale(w * 0.4, (H - top) * 0.95, d * 0.38); own(g2.translate(x, top, z), c(0xf5f2ea, 0.85)); }
    else if (food === 'soup') { own(tbExt(tbRR(new THREE.Shape(), ...tbRect(x, z, w - 2 * t, d - 2 * t), rw - t), 0.001, top + (H - top) * 0.62), c(0xc7642e, 0.25)); for (let i = 0; i < 4; i++) own(new RoundedBoxGeometry(0.016, 0.01, 0.016, 2, 0.002).rotateY(i).translate(x + (i % 2 - 0.5) * w * 0.35, top + (H - top) * 0.62, z + (i < 2 ? -1 : 1) * d * 0.18), c(0xf1ede0, 0.7)); } // a red stew, tofu in it
    else { const col = { kimchi: 0xd2462a, greens: 0x4f7a2e, egg: 0xf2c94c }[food]; for (let i = 0; i < 5; i++) { const s = new THREE.SphereGeometry(1, 12, 8); s.scale(w * 0.17, Math.max(0.004, (H - top) * 0.55), d * 0.17); own(s.translate(x + (i - 2) * w * 0.12, top, z + ((i % 2) - 0.5) * d * 0.2), c(col, food === 'egg' ? 0.5 : 0.7)); } } }
}
/* a round stainless three-tier lunch box: three nesting tiers with rolled rims, a lid with a silicone seal and a knob, a clip strap up each side; Play lifts the lid off the rice */
function lunchbox3Geo(group, W, D, H) {
  const own = meshIn(group), st = mats.foam, V2 = THREE.Vector2, R = Math.min(W, D) / 2 - 0.004, cz = -D / 2, lidH = 0.016, th = (H - lidH) / 3, seal = new THREE.MeshStandardMaterial({ color: 0x8fb8a8, roughness: 0.6 });
  const tier = [[0.0001, 0.002], [R - 0.009, 0.002], [R - 0.005, 0], [R - 0.005, 0.006], [R, 0.009], [R, th - 0.004], [R + 0.002, th - 0.002], [R + 0.001, th], [R - 0.0015, th], [R - 0.0015, 0.011], [R - 0.006, 0.007], [0.0001, 0.007]].map(([r, y]) => new V2(r, y));
  for (let i = 0; i < 3; i++) own(new THREE.LatheGeometry(tier, 72).translate(0, i * th, cz), st); // the three tiers, each nesting into the one below
  { const g = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(R * 0.8, th * 0.55, R * 0.8); own(g.translate(0, 2 * th + 0.007, cz), new THREE.MeshStandardMaterial({ color: 0xf5f2ea, roughness: 0.85 })); } // rice in the top tier
  const lid = new THREE.Group(); lid.position.set(0, 3 * th, cz); group.add(lid); const L = meshIn(lid);
  L(new THREE.LatheGeometry([[0.0001, lidH - 0.002], [R * 0.5, lidH - 0.001], [R - 0.004, lidH - 0.005], [R + 0.003, lidH - 0.008], [R + 0.003, -0.002], [R + 0.0005, -0.002], [R + 0.0005, lidH - 0.01], [0.0001, lidH - 0.006]].map(([r, y]) => new V2(r, y)), 72), st); // the lid, its skirt over the top rim
  L(new THREE.TorusGeometry(R - 0.002, 0.0025, 8, 64).rotateX(Math.PI / 2).translate(0, 0.001, 0), seal); // the silicone seal under it
  L(new THREE.CylinderGeometry(0.014, 0.016, 0.008, 24).translate(0, lidH + 0.002, 0), st); L(new THREE.CylinderGeometry(0.009, 0.014, 0.004, 24).translate(0, lidH + 0.008, 0), seal); // the knob
  for (const sx of [-1, 1]) { own(new RoundedBoxGeometry(0.014, 3 * th - 0.004, 0.003, 1, 0.001).translate(sx * (R + 0.0035), (3 * th) / 2, cz), st); L(new RoundedBoxGeometry(0.016, 0.022, 0.005, 2, 0.002).translate(sx * (R + 0.005), -0.004, 0), st); for (let i = 0; i < 3; i++) own(new THREE.CylinderGeometry(0.002, 0.002, 0.016, 8).rotateZ(Math.PI / 2).translate(sx * (R + 0.003), i * th + th * 0.5, cz), st); } // a strap down each side riveted to each tier, its clip on the lid
  group.userData.canopy = { set: (e) => { const k = Math.sin(Math.min(1, e) * Math.PI); lid.position.y = 3 * th + 0.09 * k; lid.position.x = 0.05 * k; lid.rotation.z = -0.3 * k; }, dur: 2.4 };
}
/* two commercial water heaters: 'box' an electric countertop boiler (a stainless case, a black front panel with a red read-out and buttons, a lever tap over a slotted drip tray); 'urn' a round stainless boiling urn (ribbed drum, domed lid with a knob, side handles, a front tap with a blue lever, its cord) */
function whtrDigits(txt) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#1a0606'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#ff3b2a'; x.font = 'bold 46px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 64, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t }); }
function whtrGeo(group, W, D, H) {
  const own = meshIn(group), st = mats.foam, cz = -D / 2, blk = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.35 }), chrome = new THREE.MeshStandardMaterial({ color: 0xdfe2e5, metalness: 1, roughness: 0.12, envMap: mats.metal.envMap }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 });
  if (S.style === 'urn') {
    const V2 = THREE.Vector2, R = Math.min(W, D) / 2 - 0.03, bodyH = H - 0.06;
    own(new THREE.LatheGeometry([[0.0001, 0.004], [R - 0.012, 0.004], [R - 0.01, 0], [R - 0.004, 0], [R - 0.004, 0.02], [R, 0.026], [R, bodyH - 0.03], [R - 0.006, bodyH - 0.012], [R - 0.012, bodyH], [0.0001, bodyH]].map(([r, y]) => new V2(r, y)), 72).translate(0, 0, cz), st); // the drum on its foot ring, rolled in at the top
    for (const y of [0.05, bodyH * 0.42, bodyH * 0.78, bodyH - 0.045]) own(new THREE.TorusGeometry(R + 0.001, 0.004, 8, 72).rotateX(Math.PI / 2).translate(0, y, cz), st); // the pressed bands
    own(new THREE.LatheGeometry([[R - 0.004, bodyH - 0.006], [R - 0.004, bodyH + 0.006], [R * 0.8, bodyH + 0.03], [R * 0.4, bodyH + 0.045], [0.0001, bodyH + 0.048], [0.0001, bodyH - 0.006]].map(([r, y]) => new V2(r, y)), 72).translate(0, 0, cz), st); // the domed lid
    own(new THREE.CylinderGeometry(0.016, 0.02, 0.006, 20).translate(0, bodyH + 0.05, cz), st); own(new THREE.SphereGeometry(0.014, 16, 10).scale(1, 0.7, 1).translate(0, bodyH + 0.058, cz), chrome); // its knob
    for (const sx of [-1, 1]) { const y0 = bodyH - 0.13, x0 = sx * R; own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(x0, y0 + 0.05, cz - 0.04), new V3(x0 + sx * 0.035, y0 + 0.045, cz - 0.04), new V3(x0 + sx * 0.04, y0 + 0.025, cz), new V3(x0 + sx * 0.035, y0 + 0.045, cz + 0.04), new V3(x0, y0 + 0.05, cz + 0.04)]), 30, 0.005, 8), chrome); for (const z of [-0.04, 0.04]) own(new RoundedBoxGeometry(0.008, 0.03, 0.016, 1, 0.003).translate(x0 + sx * 0.002, y0 + 0.05, cz + z), st); } // a bent handle each side on two bosses
    const ty = 0.16, tz = cz + R; own(new RoundedBoxGeometry(0.07, 0.04, 0.012, 2, 0.004).translate(0, ty, tz + 0.004), st); own(new THREE.CylinderGeometry(0.009, 0.009, 0.045, 14).rotateX(Math.PI / 2).translate(0, ty, tz + 0.03), chrome); own(new THREE.CylinderGeometry(0.007, 0.006, 0.028, 14).translate(0, ty - 0.018, tz + 0.05), chrome); // the tap boss, its body, the spout turned down
    own(new RoundedBoxGeometry(0.014, 0.05, 0.012, 2, 0.004).rotateX(-0.25).translate(0, ty + 0.03, tz + 0.05), new THREE.MeshStandardMaterial({ color: 0x2c5fd6, roughness: 0.4 })); // the blue lever
    { const p = [new V3(R * 0.62, 0.06, cz - R * 0.75), new V3(R * 0.8, 0.04, cz - R * 0.95), new V3(R * 1.1, 0.012, cz - R * 1.05), new V3(R * 1.25, 0.006, cz - R * 0.6), new V3(R * 1.35, 0.006, cz + R * 0.1)]; own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, 0.004, 8), blk); own(new RoundedBoxGeometry(0.03, 0.022, 0.05, 2, 0.006).translate(R * 1.35, 0.011, cz + R * 0.1 + 0.025), blk); own(new RoundedBoxGeometry(0.024, 0.02, 0.012, 2, 0.004).translate(R * 0.64, 0.06, cz - R * 0.72), dark); } // the cord out of a grommet low on the back, along the counter to its plug
    group.userData.ctrlPt = new V3(0, ty + 0.05, tz + 0.05); return;
  }
  const fH = 0.016, bH = H - fH, k = 0.006;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.009, 0.011, fH, 14).translate(sx * (W / 2 - 0.025), fH / 2, cz + sz * (D / 2 - 0.03)), blk); // four rubber feet
  own(new RoundedBoxGeometry(W, bH, D, 3, k).translate(0, fH + bH / 2, cz), st); // the stainless case
  own(new RoundedBoxGeometry(W + 0.002, 0.012, D + 0.002, 2, 0.004).translate(0, H - 0.006, cz), st); // its lid band
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.002, 0.004, D * 0.4).translate(sx * (W / 2 + 0.0005), H - 0.05 - i * 0.01, cz - D * 0.1), dark); // vent slots high on each side
  const pw = W * 0.6, py0 = fH + 0.1, py1 = H - 0.035; own(new RoundedBoxGeometry(pw, py1 - py0, 0.006, 2, 0.003).translate(0, (py0 + py1) / 2, 0.002), blk); // the black front panel
  const dy = py1 - 0.06; own(new THREE.PlaneGeometry(pw * 0.42, pw * 0.21).translate(0, dy, 0.0055), whtrDigits('95')); for (const [i, x] of [-1, 0, 1].entries()) own(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 16).rotateX(Math.PI / 2).translate(x * pw * 0.22, dy - pw * 0.2, 0.006), i === 1 ? new THREE.MeshStandardMaterial({ color: 0xd9dbdd, roughness: 0.3 }) : dark); // the red read-out and three buttons under it
  const ty = fH + 0.1 + (py1 - py0) * 0.42; own(new RoundedBoxGeometry(0.05, 0.05, 0.03, 2, 0.008).translate(0, ty, 0.017), chrome); own(new THREE.CylinderGeometry(0.008, 0.007, 0.05, 14).translate(0, ty - 0.045, 0.024), chrome); own(new THREE.CylinderGeometry(0.0095, 0.008, 0.012, 14).translate(0, ty - 0.075, 0.024), blk); // the tap and its nozzle
  own(new RoundedBoxGeometry(0.016, 0.06, 0.014, 2, 0.005).rotateX(-0.35).translate(0, ty + 0.045, 0.03), blk); // its lever, pulled forward to pour
  const tw = W * 0.7, tdp = 0.075; own(new RoundedBoxGeometry(tw, 0.03, tdp, 2, 0.005).translate(0, fH + 0.015, tdp / 2 - 0.01), st); for (let i = 0; i < 7; i++) own(new THREE.BoxGeometry(tw * 0.8, 0.002, 0.004).translate(0, fH + 0.0305, 0.004 + i * 0.008), dark); // the drip tray, its slotted grille
  group.userData.ctrlPt = new V3(0, ty + 0.07, 0.04);
}
NEWK.add('mealtray'); NEWGEO.mealtray = mealtrayGeo; DETAIL.mealtray = [{ ...MAT_ROW, def: 'metal' }];
NEWK.add('lunchbox3'); NEWGEO.lunchbox3 = lunchbox3Geo; DETAIL.lunchbox3 = [{ ...MAT_ROW, def: 'metal' }];
NEWK.add('whtr'); NEWGEO.whtr = whtrGeo; DETAIL.whtr = [{ ...MAT_ROW, def: 'metal' }];

/* a column. 'ionic': a classical Ionic column on a square plinth: an Attic base (two tori round a scotia), a fluted shaft that swells a little
   and narrows to the top (24 flutes with fillets, rounded at their ends), an astragal, then the capital: an egg-and-dart echinus, the
   cushioned volutes front and back joined by the channel, and a thin moulded abacus. 'concrete': a plain cast round column, fair-faced,
   the faint spiral seam of its paper form tube, floor to ceiling. Proportions after the usual orders (base 1/2 diameter, capital ~2/3) */
function colGeo(group, W, D, H) {
  const own = meshIn(group), V2 = THREE.Vector2, fm = mats.foam, fin = (S.style === 'concrete' ? dv('colfin') : dv('colfinI')) || 'paint';
  if (S.style === 'concrete') {
    const R = Math.min(W, D) / 2, con = fin === 'paint' ? fm : colConcrete(fin === 'board' ? 1 : 0);
    own(new THREE.CylinderGeometry(R, R, H, 64, 1, true).translate(0, H / 2, 0), con); own(new THREE.CircleGeometry(R, 64).rotateX(-Math.PI / 2).translate(0, H, 0), con);
    if (fin !== 'board') { const turns = H / (Math.PI * 2 * R) / Math.tan(0.35), pts = []; for (let i = 0; i <= 400; i++) { const t = i / 400, a = t * turns * Math.PI * 2; pts.push(new V3(Math.sin(a) * (R + 0.0004), 0.02 + t * (H - 0.04), Math.cos(a) * (R + 0.0004))); }
      own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1200, 0.0012, 4), new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.12, roughness: 1 })); } // the spiral seam the form tube leaves
    own(new THREE.CylinderGeometry(R + 0.012, R + 0.012, 0.012, 64).translate(0, 0.006, 0), new THREE.MeshStandardMaterial({ color: 0x8a8a86, roughness: 0.95 })); // a thin grout ring where it meets the floor
    return;
  }
  const Dm = Math.min(W, D) / 1.64, r0 = Dm / 2, mar = fin === 'marble' ? colMarble() : fm;
  const ph = 0.16 * Dm, pw = 1.4 * Dm; own(new THREE.BoxGeometry(pw, ph, pw).translate(0, ph / 2, 0), mar); // the plinth
  const prof = (pts, y0, seg = 64) => own(new THREE.LatheGeometry(pts.map(([x, y]) => new V2(x * r0, y0 + y * r0)), seg), mar);
  const arc = (cx, cy, rr, a0, a1, n = 10) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return o; };
  const base = [[0.0001, 0], [1.36, 0], ...arc(1.24, 0.13, 0.13, -Math.PI / 2, Math.PI / 2), [1.18, 0.27], [1.18, 0.3], ...arc(1.18, 0.4, 0.1, -Math.PI / 2, -Math.PI * 1.5, 8).map(([x, y]) => [2.36 - x, y]), [1.15, 0.5], [1.15, 0.53], ...arc(1.06, 0.62, 0.09, -Math.PI / 2, Math.PI / 2), [1.0, 0.71], [1.0, 0.76], [0.0001, 0.76]];
  prof(base, ph); const sy0 = ph + 0.76 * r0; // the Attic base: lower torus, scotia, upper torus, fillet
  const capH = 0.9 * r0, sy1 = H - capH, sl = sy1 - sy0, nf = 24, per = 10, cols = nf * per, rows = 60, pos = [], idx = [];
  const rad = (t) => r0 * (t < 0.33 ? 1 : 1 - 0.16 * Math.pow((t - 0.33) / 0.67, 1.3)); // entasis: straight for a third, then easing in to 0.84 at the neck
  for (let j = 0; j <= rows; j++) { const t = j / rows, y = sy0 + 0.06 * r0 + t * (sl - 0.18 * r0), rr = rad(t), endk = Math.min(1, Math.min(t, 1 - t) / 0.03);
    for (let i = 0; i <= cols; i++) { const a = i / cols * Math.PI * 2, s = (i % per) / per, f = s < 0.82 ? Math.sin(Math.PI * s / 0.82) : 0, d = rr * (1 - 0.1 * f * Math.sqrt(Math.max(0, endk))); pos.push(Math.sin(a) * d, y, Math.cos(a) * d); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + cols + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setIndex(idx); sg.computeVertexNormals(); own(sg, mar); // the fluted shaft
  prof([[0.0001, 0], [1.0, 0], [1.0, 0.06], [0.0001, 0.06]], sy0); prof([[0.0001, 0], [0.84, 0], [0.84, 0.12], [0.0001, 0.12]], sy1 - 0.12 * r0); // plain bands where the flutes stop (apophyge)
  const rt = rad(1); own(new THREE.TorusGeometry(rt + 0.04 * r0, 0.05 * r0, 10, 64).rotateX(Math.PI / 2).translate(0, sy1 - 0.02 * r0, 0), mar); // the astragal
  const ey = sy1, rq = rt / r0; prof([[0.0001, 0], [rq, 0], [rq + 0.1, 0.06], [rq + 0.22, 0.16], [rq + 0.26, 0.24], [rq + 0.24, 0.3], [0.0001, 0.3]], ey); // the echinus, a quarter-round
  for (let q = 0; q < 20; q++) { const a = q / 20 * Math.PI * 2; own(new THREE.SphereGeometry(0.075 * r0, 10, 8).scale(0.75, 1.2, 0.5).rotateY(a).translate(Math.sin(a) * (rt + 0.17 * r0), ey + 0.16 * r0, Math.cos(a) * (rt + 0.17 * r0)), mar);
    const b = a + Math.PI / 20; own(new THREE.ConeGeometry(0.022 * r0, 0.16 * r0, 4).rotateX(Math.PI).rotateY(b).translate(Math.sin(b) * (rt + 0.19 * r0), ey + 0.15 * r0, Math.cos(b) * (rt + 0.19 * r0)), mar); } // egg and dart round it
  const ah = 0.14 * r0, vx = 1.2 * r0, vr = 0.42 * r0, chTop = H - ah + 0.003, vy = chTop - vr, zf = 0.86 * r0; // the volutes: centred out at each side, the bolster running front to back
  own(new THREE.BoxGeometry(2 * vx, chTop - ey - 0.26 * r0, 2 * zf).translate(0, (chTop + ey + 0.26 * r0) / 2, 0), mar); // the channel between them, resting on the echinus
  for (const sx of [-1, 1]) {
    const cx = sx * vx; own(new THREE.LatheGeometry([[vr, 0], [vr * 0.86, 0.5 * zf], [vr * 0.8, zf], [vr * 0.86, 1.5 * zf], [vr, 2 * zf]].map(([x, y]) => new V2(x, y)), 40).rotateX(Math.PI / 2).translate(cx, vy, -zf), mar); // the bolster, waisted
    for (const sz of [-1, 1]) { const zz = sz * (zf + 0.004), pts = []; for (let i = 0; i <= 160; i++) { const t = i / 160, th = t * Math.PI * 5, r = vr * (1 - 0.8 * t); pts.push(new V3(cx + sx * Math.sin(th) * r, vy + Math.cos(th) * r, zz)); }
      own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.028 * r0, 6), mar); own(new THREE.SphereGeometry(0.09 * r0, 14, 10).scale(1, 1, 0.5).translate(cx, vy, zz), mar); // the spiral ridge and the eye
      own(new THREE.CircleGeometry(vr * 0.99, 40).rotateY(sz < 0 ? Math.PI : 0).translate(cx, vy, sz * (zf - 0.001)), mar); }
    for (const bz of [-0.3, 0.3]) own(new THREE.TorusGeometry(vr * 0.82, 0.035 * r0, 6, 40).translate(cx, vy, bz * zf), mar); } // the bands round each bolster's waist
  const aw = 2 * (vx + vr) * 0.94; own(new THREE.BoxGeometry(aw * 0.95, ah / 2 + 0.004, 2 * zf + 0.06 * r0).translate(0, H - ah * 0.75, 0), mar); own(new THREE.BoxGeometry(aw, ah / 2, 2 * zf + 0.14 * r0).translate(0, H - ah * 0.25, 0), mar); // the abacus, moulded in two steps
}
function colConcrete(board) { // fair-faced concrete: warm grey, fine sand speckle, the odd bug hole; board-formed shows the planks
  const k = 'conc' + board; if (IMG_MATS.has(k)) return IMG_MATS.get(k);
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#a9a8a3'; g.fillRect(0, 0, 512, 512);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) { const v = 150 + rnd() * 50 | 0; g.fillStyle = `rgba(${v},${v},${v - 4},0.35)`; g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let i = 0; i < 40; i++) { const x = rnd() * 512, y = rnd() * 512, r = 0.6 + rnd() * 1.6; g.fillStyle = 'rgba(60,60,58,0.55)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 6; i++) { const y = rnd() * 512, gr = g.createLinearGradient(0, y - 40, 0, y + 40); gr.addColorStop(0, 'rgba(120,120,116,0)'); gr.addColorStop(0.5, 'rgba(120,120,116,0.12)'); gr.addColorStop(1, 'rgba(120,120,116,0)'); g.fillStyle = gr; g.fillRect(0, y - 40, 512, 80); }
  if (board) for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(80,80,76,0.35)'; g.fillRect(i * 64, 0, 1.5, 512); for (let j = 0; j < 30; j++) { g.fillStyle = 'rgba(90,90,86,0.08)'; g.fillRect(i * 64 + rnd() * 64, 0, 1, 512); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 4); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, metalness: 0, bumpMap: t, bumpScale: 0.6 }); IMG_MATS.set(k, m); return m;
}
function colMarble() { // white marble with soft grey veins
  if (IMG_MATS.has('marble')) return IMG_MATS.get('marble');
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#f2f0ec'; g.fillRect(0, 0, 512, 512);
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let v = 0; v < 14; v++) { let x = rnd() * 512, y = 0; g.strokeStyle = `rgba(150,150,155,${0.12 + rnd() * 0.25})`; g.lineWidth = 0.6 + rnd() * 1.8; g.beginPath(); g.moveTo(x, y); while (y < 512) { x += (rnd() - 0.5) * 18; y += 6 + rnd() * 10; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 3); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.28, clearcoat: 0.4, clearcoatRoughness: 0.3 }); IMG_MATS.set('marble', m); return m;
}
DETAIL.col = [{ k: 'colfin', ko: '마감', en: 'Finish', opts: [['paint', '도장 (제품 색)', 'Painted'], ['conc', '노출 콘크리트', 'Fair-faced concrete'], ['board', '송판 노출', 'Board-formed']], def: 'paint', show: () => S.style === 'concrete' }, { k: 'colfinI', ko: '마감', en: 'Finish', opts: [['paint', '도장 (제품 색)', 'Painted'], ['marble', '대리석', 'Marble']], def: 'paint', show: () => S.style !== 'concrete' }, { ...MAT_ROW, show: () => ((S.style === 'concrete' ? dv('colfin') : dv('colfinI')) || 'paint') === 'paint' }];
NEWK.add('col'); NEWGEO.col = colGeo;

/* a media facade: an LED screen wrapped round a building. 'corner': a box of screen on a two-storey stone podium, the screen running along
   the front, round a rounded corner and down the side (COEX K-pop Square, 80.1 x 20.1 m); 'flat': the whole street front of a tower is the
   screen (Seoul Square, 99 x 78 m). Your image plays across the whole screen, unwrapped round the corner */
function mfacGeo(group, W, D, H) {
  const own = meshIn(group), corner = S.style !== 'flat', V2 = THREE.Vector2, fm = mats.foam;
  const stone = new THREE.MeshStandardMaterial({ color: 0xcfcac2, roughness: 0.8 }), glassM = new THREE.MeshPhysicalMaterial({ color: 0x5d7286, roughness: 0.08, metalness: 0.3, envMapIntensity: 1.2 }), black = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.5, metalness: 0.4 }), mull = new THREE.MeshStandardMaterial({ color: 0x9aa1a8, roughness: 0.4, metalness: 0.7 });
  const scrMat = (L, h) => userImgMat('screen', L, h) || mfacWave();
  if (corner) {
    const yb = Math.min(9, H * 0.3), yt = H - 1.2, sh = yt - yb, rc = Math.min(3, W * 0.1, D * 0.2), Ds = Math.min(D - 2, D * 0.82), L = (W - rc) + Math.PI / 2 * rc + (Ds - rc);
    // the podium: stone-clad, set back 1.5 m, a glazed entrance in the middle of its front
    const pd = 1.5; own(new THREE.BoxGeometry(W - 2 * pd, yb, D - pd).translate(-pd / 2 + 0, yb / 2, -(D - pd) / 2 - pd), stone);
    for (let i = 1; i < Math.round((W - 2 * pd) / 1.2); i++) own(new THREE.BoxGeometry(0.02, yb, 0.01).translate(-W / 2 + pd + i * 1.2, yb / 2, -pd + 0.005), new THREE.MeshStandardMaterial({ color: 0xb2ada5, roughness: 0.9 })); // the stone joints
    for (let k = 1; k < 3; k++) own(new THREE.BoxGeometry(W - 2 * pd, 0.02, 0.01).translate(-pd / 2, yb * k / 3, -pd + 0.005), new THREE.MeshStandardMaterial({ color: 0xb2ada5, roughness: 0.9 }));
    const ew = Math.min(14, W * 0.25), eh = Math.min(4.5, yb * 0.55); own(new THREE.BoxGeometry(ew, eh, 0.05).translate(0, eh / 2, -pd + 0.03), glassM); for (let i = 0; i <= Math.round(ew / 2.4); i++) own(new THREE.BoxGeometry(0.08, eh, 0.12).translate(-ew / 2 + i * ew / Math.round(ew / 2.4), eh / 2, -pd + 0.06), mull); own(new THREE.BoxGeometry(ew + 0.4, 0.12, 0.14).translate(0, eh, -pd + 0.07), mull); // the entrance: glass with mullions under a transom
    own(new THREE.BoxGeometry(ew + 2, 0.25, 2.2).translate(0, eh + 0.6, -pd + 1.1), fm); own(new THREE.BoxGeometry(0.12, 0.6, 0.12).translate(-ew / 2 - 0.6, eh + 0.3, -pd + 0.06), mull); own(new THREE.BoxGeometry(0.12, 0.6, 0.12).translate(ew / 2 + 0.6, eh + 0.3, -pd + 0.06), mull); // its canopy, on two brackets to the wall
    // the screen block: rounded at the front right corner, black frame top and bottom
    const sp = new THREE.Shape(); sp.moveTo(-W / 2, 0); sp.lineTo(W / 2 - rc, 0); sp.absarc(W / 2 - rc, -rc, rc, Math.PI / 2, 0, true); sp.lineTo(W / 2, -D); sp.lineTo(-W / 2, -D); sp.lineTo(-W / 2, 0);
    const blk = new THREE.ExtrudeGeometry(sp, { depth: H - yb + 0.6, bevelEnabled: false, curveSegments: 24 }); blk.rotateX(-Math.PI / 2); blk.scale(1, 1, -1); blk.translate(0, yb - 0.6, 0); own(blk, black);
    const seg = 160, pos = [], uv = [], idx = [], P = (s) => { if (s <= W - rc) return [-W / 2 + s, 0, 0, 1]; s -= W - rc; if (s <= Math.PI / 2 * rc) { const a = s / rc; return [W / 2 - rc + Math.sin(a) * rc, -rc + Math.cos(a) * rc, Math.sin(a), Math.cos(a)]; } s -= Math.PI / 2 * rc; return [W / 2, -rc - s, 1, 0]; };
    for (let i = 0; i <= seg; i++) { const t = i / seg, s0 = t < 0.5 ? t / 0.5 * (W - rc) : t < 0.7 ? (W - rc) + (t - 0.5) / 0.2 * Math.PI / 2 * rc : (W - rc) + Math.PI / 2 * rc + (t - 0.7) / 0.3 * (Ds - rc), [x, z, nx, nz] = P(s0); for (const [y, v] of [[yb, 0], [yt, 1]]) { pos.push(x + nx * 0.03, y, z + nz * 0.03); uv.push(s0 / L, v); } }
    for (let i = 0; i < seg; i++) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); own(g, scrMat(L, sh)); // the screen, one picture round the corner
    for (const y of [yb - 0.3, yt + 0.3]) { const fr = new THREE.ExtrudeGeometry(sp, { depth: 0.18, bevelEnabled: false, curveSegments: 24 }); fr.rotateX(-Math.PI / 2); fr.scale(1.0, 1, -1); fr.translate(0, y - 0.09, 0.0); own(fr, fm); } // the metal trims along its top and bottom
    own(new THREE.BoxGeometry(0.5, H - yb, D * 0.18).translate(-W / 2 + 0.25, yb + (H - yb) / 2, -D * 0.82), mull); // the plain return at the left end
    return;
  }
  // flat: a glass tower whose whole front is a screen of LED bars on the curtain wall
  const yb = Math.min(6, H * 0.08), sh = H - yb - 1.5, fl = 3.6;
  own(new THREE.BoxGeometry(W, H, D).translate(0, H / 2, -D / 2 - 0.3), glassM); own(new THREE.BoxGeometry(W + 0.4, 1.2, D + 0.4).translate(0, H - 0.6, -D / 2 - 0.3), fm); // the tower, its roof parapet (in the product's colour)
  own(new THREE.BoxGeometry(W, yb, 0.4).translate(0, yb / 2, -0.1), stone); const ew = Math.min(16, W * 0.2); own(new THREE.BoxGeometry(ew, Math.min(4.5, yb - 0.8), 0.06).translate(0, Math.min(4.5, yb - 0.8) / 2, 0.12), glassM); own(new THREE.BoxGeometry(ew + 2, 0.25, 2.2).translate(0, Math.min(4.5, yb - 0.8) + 0.5, 1.0), fm); // the stone base, its glazed entrance and canopy
  own(new THREE.PlaneGeometry(W - 0.6, sh).translate(0, yb + sh / 2, 0.02), scrMat(W - 0.6, sh)); // the screen
  for (let y = yb + fl; y < yb + sh; y += fl) own(new THREE.BoxGeometry(W, 0.12, 0.08).translate(0, y, 0.06), new THREE.MeshStandardMaterial({ color: 0x0c0d0f, transparent: true, opacity: 0.55 })); // the floor lines through the LED bars
  for (let x = -W / 2 + 1.5; x < W / 2; x += 1.5) own(new THREE.BoxGeometry(0.05, sh, 0.06).translate(x, yb + sh / 2, 0.05), new THREE.MeshStandardMaterial({ color: 0x0c0d0f, transparent: true, opacity: 0.35 })); // and the mullions
  void fm; void V2;
}
let MFAC_WAVE = null;
function mfacWave() { // the screen when it has no picture of yours: a dark sea with a big wave curling over, foam blown off its crest
  if (MFAC_WAVE) return MFAC_WAVE;
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const g = c.getContext('2d'); let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const bg = g.createLinearGradient(0, 0, 0, 512); bg.addColorStop(0, '#a9c4d6'); bg.addColorStop(0.35, '#6f93ab'); bg.addColorStop(0.36, '#1d4a66'); bg.addColorStop(1, '#06223a'); g.fillStyle = bg; g.fillRect(0, 0, 2048, 512); // sky, horizon, sea
  const crest = (x) => { const u = (x - 300) / 1500; return u < 0 || u > 1 ? 330 : 330 - Math.sin(Math.PI * Math.pow(u, 0.8)) * 280; }; // the wave's face rising to the right, peaking ~3/4 along
  g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 2048; x += 4) g.lineTo(x, crest(x)); g.lineTo(2048, 512); g.closePath();
  const fg = g.createLinearGradient(0, 40, 0, 512); fg.addColorStop(0, '#7fd3e6'); fg.addColorStop(0.35, '#2a8fb5'); fg.addColorStop(0.7, '#0d4f7a'); fg.addColorStop(1, '#052a45'); g.fillStyle = fg; g.fill(); // the face, light coming through its top
  g.save(); g.clip(); for (let k = 0; k < 220; k++) { const x = rnd() * 2048, y = crest(x) + 20 + rnd() * 300; g.strokeStyle = `rgba(200,240,255,${0.05 + rnd() * 0.12})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y - 10, x + 90, y + 6, x + 160 + rnd() * 120, y - 4); g.stroke(); } g.restore(); // streaks of foam down the face
  const lip = (t) => { const x = 1120 + t * 520, y = crest(1120) - 10 + Math.sin(t * Math.PI) * -40 + t * t * 180; return [x, y]; }; // the lip throwing forward and down
  g.beginPath(); g.moveTo(1100, crest(1100)); for (let t = 0; t <= 1; t += 0.02) g.lineTo(...lip(t)); for (let t = 1; t >= 0; t -= 0.02) { const [x, y] = lip(t); g.lineTo(x - 30 * t, y + 60 * t + 20); } g.closePath(); const lg = g.createLinearGradient(1100, 40, 1600, 400); lg.addColorStop(0, '#e9fbff'); lg.addColorStop(1, '#5fb6d4'); g.fillStyle = lg; g.fill();
  for (let k = 0; k < 2600; k++) { const x = 300 + rnd() * 1700, y = crest(x) + (rnd() - 0.6) * 40 * (1 + (x > 1100 ? 2 : 0)), r = 0.8 + rnd() * 3.5; g.fillStyle = `rgba(245,252,255,${0.35 + rnd() * 0.6})`; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } // foam and spray along the crest
  for (let k = 0; k < 900; k++) { const x = 1500 + rnd() * 548, y = 380 + rnd() * 132, r = 1 + rnd() * 5; g.fillStyle = `rgba(240,250,255,${0.3 + rnd() * 0.5})`; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } // whitewater where it breaks
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  MFAC_WAVE = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.75, roughness: 0.35, side: THREE.DoubleSide }); return MFAC_WAVE;
}
DETAIL.mfac = [MAT_ROW];
NEWK.add('mfac'); NEWGEO.mfac = mfacGeo;
