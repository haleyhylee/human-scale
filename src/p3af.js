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
/* a sleeping bag. Laid out: a mummy bag (1880 long, 740 across the shoulders and 500 at the foot laid flat — a regular bag's listed 58" shoulder and 39" foot girths halved), one lofted shell stitched in baffles, a hood drawn round the face, a side zip; in use the person lies in it zipped up, the face in the hood.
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
    for (const fx of [-0.22, 0.22]) own(new RoundedBoxGeometry(0.02, 0.012, 0.034, 2, 0.004).translate(fx * Lc, 2 * R + 0.004, cz), dk); // their buckles on top
    { const g = new THREE.BoxGeometry(Lc * 0.46, 0.0025, 0.022, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.02 * Math.cos((p.getX(i) / (Lc * 0.46)) * Math.PI)); g.computeVertexNormals(); own(g.translate(0, 2 * R + 0.004, cz), dk); } // the carrying handle, a webbing strap bowed between the two straps
    own(new THREE.TorusGeometry(0.022, 0.005, 8, 20).translate(-Lc / 2 - 0.016, R, cz), dk); // the grab loop at the closed end, sewn into its tip
    return;
  }
  // one closed, lofted shell from the foot box to the crown: each station a full rounded section lying on the ground, pinched at every baffle seam; round the head it opens in an oval that frames the face
  const L = D, inUse = typeof matLie === 'function' && matLie(), A = inUse && S.A ? S.A : null, k = S.scale, hd = A ? A.headH / k : 0.22, zC = L - (A ? 0.08 / k : 0.09) - hd * 0.5, zN = zC - hd * 0.62, zS = zN - 0.13; // distances from the foot: the face's centre, the neck, the shoulders
  const kn = (P) => { const n = P.length, m = P.map((_, i) => { if (!i || i === n - 1) return 0; const a = (P[i][1] - P[i - 1][1]) / (P[i][0] - P[i - 1][0]), b = (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }); return (x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < n; i++) if (x <= P[i][0]) { const h = P[i][0] - P[i - 1][0], t = (x - P[i - 1][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i - 1][1] + (t3 - 2 * t2 + t) * h * m[i - 1] + (3 * t2 - 2 * t3) * P[i][1] + (t3 - t2) * h * m[i]; } return P[n - 1][1]; }; }; // a smooth line through the given points, no overshoot
  const top = A ? Math.max(A.hipD, A.waistD, A.chestD) / k + 0.085 : 0.17, toe = A ? A.footL / k + 0.15 : 0.15, zFt = A ? Math.max(0.02, L - 0.08 / k - A.H / k) : 0; // lofted over the body in it, the toes at the foot
  const wB = kn([[0, 0.25], [L * 0.4, 0.29], [zS, W / 2 - 0.012], [zN, W / 2 - 0.075], [zC, hd * 0.5 + 0.085], [L, hd * 0.5 + 0.055]]), hB = kn([[0, toe], [zFt + 0.16, toe], [zFt + 0.55, top + 0.012], [zFt + 0.8, top + 0.02], [zS, top + 0.005], [zN + 0.02, A ? hd * 0.95 + 0.035 : 0.165], [zC, hd * 0.8 + 0.02], [L, hd * 0.7]]);
  const cap = (z) => { const e = (d, r) => (d >= r ? 1 : Math.sqrt(Math.max(0, 1 - (1 - d / r) ** 2))); return Math.max(0.02, e(z, 0.11) * e(L - z, 0.15)); }, BF = 0.15, puff = (z) => (z > zN - 0.02 ? 1 : 1 - 0.075 * (1 - Math.abs(Math.sin((z / BF) * Math.PI)) ** 0.55)); // both ends close round; the loft between baffle seams
  const NX = 2.5, at = (z, a, off = 0) => { const c = cap(z), w = Math.max(0.004, wB(z) * c * puff(z) - off), h = Math.max(0.012, hB(z) * (0.35 + 0.65 * c) * puff(z) - off), y0 = Math.min(0.075, h * 0.42), sn = Math.sin(a), cs = Math.cos(a); return new V3(Math.sign(sn) * Math.abs(sn) ** (2 / NX) * w, cs >= 0 ? y0 + Math.abs(cs) ** (2 / NX) * (h - y0) : y0 - Math.abs(cs) ** 0.5 * (y0 - off * 0.5), -z); };
  const fa = hd * 0.52, fb = hd * 0.36, gap = (z) => { const q = 1 - ((z - zC) / fa) ** 2; return q <= 0 ? 0 : Math.asin(Math.min(1, (fb * Math.sqrt(q) / (wB(z) * cap(z))) ** (NX / 2))); }; // the oval round the face
  const zs = []; { const z0 = zC - fa, z1 = zC + fa, n0 = Math.round(z0 / 0.0107); for (let i = 0; i < n0; i++) { const u = i / n0; zs.push(z0 * (u < 0.04 ? u * u / 0.08 : u - 0.02)); } for (let i = 0; i <= 36; i++) zs.push(zC - fa * Math.cos((i / 36) * Math.PI)); for (let i = 1; i <= 12; i++) zs.push(z1 + (L - z1) * Math.sin((i / 12) * Math.PI / 2)); }
  const skin = (from, off, mat) => { const Z = zs.filter((z) => z >= from), nv = 64, pos = [], idx = []; for (const z of Z) { const g = gap(z); for (let j = 0; j <= nv; j++) { const p = at(z, g + (2 * Math.PI - 2 * g) * (j / nv), off); pos.push(p.x, p.y, p.z); } }
    for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < Z.length; i++) if (gap(Z[i]) < 0.02) { const a = i * (nv + 1), b = a + nv, v = new V3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } // no crease along the join on top
    const m = new THREE.Mesh(g, Object.assign(mat.clone(), { side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.userData.own = true; group.add(m); };
  skin(0, 0, shell); skin(zN - 0.06, 0.016, lin); // the shell; the hood's lining inside it
  const tube = (pts, r, mat, closed = false, n = 90) => own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), n, r, 8, closed), mat);
  { const pts = []; for (const s of [1, -1]) for (let i = 0; i < 24; i++) { const z = zC - s * fa * Math.cos((i / 24) * Math.PI); const g = gap(z); pts.push(at(z, s * g, 0.008)); } tube(pts, 0.0115, shell, true, 140); } // the padded rim with the drawcord in it
  for (let z = BF; z < zN - 0.03; z += BF) tube(Array.from({ length: 25 }, (_, j) => at(z, -1.9 + (3.8 * j) / 24, 0.0006)), 0.0016, seam, false, 60); // the baffle seams
  { const pts = [], za = zN - 0.03; for (let i = 0; i <= 70; i++) pts.push(at(0.16 + ((za - 0.16) * i) / 70, 1.62, -0.0015)); tube(pts, 0.0045, dk, false, 160); const e = at(za - 0.01, 1.62, -0.006); own(new RoundedBoxGeometry(0.008, 0.016, 0.034, 2, 0.003).translate(e.x, e.y, e.z), dk); } // the side zip, its slider at the neck
  for (const s of [-1, 1]) { const z0 = zC - fa * 0.97, pts = [0, 0.03, 0.06, 0.085].map((d, i) => at(z0 - d, s * (0.05 + 0.09 * i), -0.002)); tube(pts, 0.0016, dk, false, 16); if (s > 0) { const e = at(z0 - 0.045, 0.13, -0.005); own(new RoundedBoxGeometry(0.016, 0.01, 0.022, 2, 0.004).translate(e.x, e.y, e.z), dk); } } // the drawcord's ends and its lock under the chin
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
  L(new THREE.LatheGeometry([[0.0001, lidH - 0.002], [R * 0.5, lidH - 0.001], [R - 0.004, lidH - 0.005], [R + 0.003, lidH - 0.008], [R + 0.003, -0.002], [R + 0.0005, -0.002], [R + 0.0005, lidH - 0.01], [0.0001, lidH - 0.006]].map(([r, y]) => new V2(r, y)).reverse(), 72), st); // the lid, its skirt over the top rim
  L(new THREE.TorusGeometry(R - 0.002, 0.0025, 8, 64).rotateX(Math.PI / 2).translate(0, 0.001, 0), seal); // the silicone seal under it
  L(new THREE.CylinderGeometry(0.014, 0.016, 0.008, 24).translate(0, lidH + 0.002, 0), st); L(new THREE.CylinderGeometry(0.009, 0.014, 0.004, 24).translate(0, lidH + 0.008, 0), seal); // the knob
  for (const sx of [-1, 1]) { own(new RoundedBoxGeometry(0.014, 3 * th - 0.004, 0.003, 1, 0.001).translate(sx * (R + 0.0035), (3 * th) / 2, cz), st); L(new RoundedBoxGeometry(0.016, 0.022, 0.005, 2, 0.002).translate(sx * (R + 0.005), -0.004, 0), st); for (let i = 0; i < 3; i++) own(new THREE.CylinderGeometry(0.002, 0.002, 0.016, 8).rotateZ(Math.PI / 2).translate(sx * (R + 0.003), i * th + th * 0.5, cz), st); } // a strap down each side riveted to each tier, its clip on the lid
  group.userData.canopy = { set: (e) => { const k = Math.sin(Math.min(1, e) * Math.PI); lid.position.y = 3 * th + 0.09 * k; lid.position.x = 0.05 * k; lid.rotation.z = -0.3 * k; }, dur: 2.4 }; pinchAt(group, new V3(0, 3 * th + lidH + 0.004, cz), 0.014, lid);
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
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + cols + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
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
    const blk = new THREE.ExtrudeGeometry(sp, { depth: H - yb + 0.6, bevelEnabled: false, curveSegments: 24 }); blk.rotateX(-Math.PI / 2); blk.scale(1, 1, -1); blk.translate(0, yb - 0.6, 0); own(outward(blk), black);
    const seg = 160, pos = [], uv = [], idx = [], P = (s) => { if (s <= W - rc) return [-W / 2 + s, 0, 0, 1]; s -= W - rc; if (s <= Math.PI / 2 * rc) { const a = s / rc; return [W / 2 - rc + Math.sin(a) * rc, -rc + Math.cos(a) * rc, Math.sin(a), Math.cos(a)]; } s -= Math.PI / 2 * rc; return [W / 2, -rc - s, 1, 0]; };
    for (let i = 0; i <= seg; i++) { const t = i / seg, s0 = t < 0.5 ? t / 0.5 * (W - rc) : t < 0.7 ? (W - rc) + (t - 0.5) / 0.2 * Math.PI / 2 * rc : (W - rc) + Math.PI / 2 * rc + (t - 0.7) / 0.3 * (Ds - rc), [x, z, nx, nz] = P(s0); for (const [y, v] of [[yb, 0], [yt, 1]]) { pos.push(x + nx * 0.25, y, z + nz * 0.25); /* a cabinet's depth proud of the block */ uv.push(s0 / L, v); } }
    for (let i = 0; i < seg; i++) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); own(g, scrMat(L, sh)); // the screen, one picture round the corner
    for (const y of [yb - 0.3, yt + 0.3]) { const fr = new THREE.ExtrudeGeometry(sp, { depth: 0.18, bevelEnabled: false, curveSegments: 24 }); fr.rotateX(-Math.PI / 2); fr.scale(1.0, 1, -1); fr.translate(0, y - 0.09, 0.0); own(outward(fr), fm); } // the metal trims along its top and bottom
    own(new THREE.BoxGeometry(0.5, H - yb, D * 0.18).translate(-W / 2 + 0.25, yb + (H - yb) / 2, -D * 0.82), mull); // the plain return at the left end
    return;
  }
  // flat: a glass tower whose whole front is a screen of LED bars on the curtain wall
  const yb = Math.min(6, H * 0.08), sh = H - yb - 1.5, fl = 3.6;
  own(new THREE.BoxGeometry(W, H, D).translate(0, H / 2, -D / 2 - 0.3), glassM); own(new THREE.BoxGeometry(W + 0.4, 1.2, D + 0.4).translate(0, H - 0.6, -D / 2 - 0.3), fm); // the tower, its roof parapet (in the product's colour)
  own(new THREE.BoxGeometry(W, yb, 0.4).translate(0, yb / 2, -0.1), stone); const ew = Math.min(16, W * 0.2); own(new THREE.BoxGeometry(ew, Math.min(4.5, yb - 0.8), 0.06).translate(0, Math.min(4.5, yb - 0.8) / 2, 0.12), glassM); own(new THREE.BoxGeometry(ew + 2, 0.25, 2.2).translate(0, Math.min(4.5, yb - 0.8) + 0.5, 1.0), fm); // the stone base, its glazed entrance and canopy
  own(new THREE.PlaneGeometry(W - 0.6, sh).translate(0, yb + sh / 2, 0.02), scrMat(W - 0.6, sh)); // the screen
  for (let y = yb + fl; y < yb + sh; y += fl) own(new THREE.BoxGeometry(W, 0.12, 0.08).translate(0, y, 0.06), new THREE.MeshStandardMaterial({ color: 0x0c0d0f, transparent: true, opacity: 0.25 })); // the floor slabs, faint behind the LED bars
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

/* ---------- a shop front: the street face of a small shop. 'tile': a wall of small cream tiles round a deep opening, a tiled knee wall under a
   wide dark-timber window with one mullion, a timber door with a glazed top on the right, two stone steps across the front, a little oval sign
   hung inside the glass. 'stucco': a white plastered block set into the wall, a deep plain reveal, an oak door and a big fixed pane in oak
   frames, the shop's name above (your image), two small wall lights. A warm lit room behind the glass */
function shopfTile() { return texOnce('shopTile', 256, 256, (x, w, h) => { x.fillStyle = '#8f8678'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 228 + ((i * 7 + j * 13) % 9) - 4; x.fillStyle = `rgb(${v},${v - 4},${v - 12})`; x.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); } }); }
function shopfStucco() { return texOnce('shopStucco', 256, 256, (x, w, h) => { x.fillStyle = '#efece6'; x.fillRect(0, 0, w, h); let sd = 3; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5000; i++) { const v = 220 + r() * 30 | 0; x.fillStyle = `rgba(${v},${v},${v - 6},0.5)`; x.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } }); }
function shopfSign(w, h) { return userImgMat('sign', w, h) || new THREE.MeshStandardMaterial({ map: texOnce('shopSign', 512, 160, (x, W2, H2) => { x.clearRect(0, 0, W2, H2); x.fillStyle = '#2b2a28'; x.font = '64px Georgia, serif'; x.textAlign = 'center'; x.fillText('our shop', W2 / 2, 84); x.font = '20px Georgia, serif'; x.fillText('coffee · bread · dessert', W2 / 2, 128); }), transparent: true, roughness: 0.8 }); }
function shopfGeo(group, W, D, H) {
  const own = meshIn(group), tile = S.style !== 'stucco', fin = dv('sffin') || 'tex', fr = frameMat(TOP_MAT.wood), V2 = THREE.Vector2;
  const tex = tile ? shopfTile() : shopfStucco(), wallM = fin === 'paint' ? mats.foam : new THREE.MeshStandardMaterial({ map: tex, roughness: tile ? 0.35 : 0.95 }); if (wallM.map) { wallM.map.wrapS = wallM.map.wrapT = THREE.RepeatWrapping; wallM.map.repeat.set(tile ? 2.5 : 0.8, tile ? 2.5 : 0.8); }
  const stone = new THREE.MeshStandardMaterial({ color: tile ? 0xd8d1c4 : 0xbdb8ae, roughness: 0.85 }), glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.92, roughness: 0.04, transparent: true, opacity: 0.35, envMapIntensity: 1.4 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.6 });
  const st = tile ? 0.15 : 0.12, nst = tile ? 2 : 1, sd = tile ? 0.36 : 0.3, wz = -nst * sd - 0.02, wt = 0.3; // steps, the wall's front face, its thickness
  for (let i = 0; i < nst; i++) own(new RoundedBoxGeometry(W - (tile ? 0.6 : 1.2) * i, st * (i + 1), nst * sd - i * sd + 0.04, 2, 0.01).translate(0, st * (i + 1) / 2, -(nst * sd - i * sd + 0.04) / 2 - (i ? 0 : 0) - i * 0), stone); // the steps, the upper one set back
  const y0 = st * nst, ow = Math.min(W - 1.2, W * (tile ? 0.66 : 0.6)), oh = Math.min(H - y0 - 0.8, tile ? 2.55 : 2.35), ox = tile ? -W * 0.02 : 0;
  const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, H); sh.lineTo(-W / 2, H); sh.lineTo(-W / 2, 0);
  const ho = new THREE.Path(); ho.moveTo(ox - ow / 2, y0); ho.lineTo(ox + ow / 2, y0); ho.lineTo(ox + ow / 2, y0 + oh); ho.lineTo(ox - ow / 2, y0 + oh); ho.lineTo(ox - ow / 2, y0); sh.holes.push(ho);
  const wg = new THREE.ExtrudeGeometry(sh, { depth: wt, bevelEnabled: false }); wg.translate(0, 0, wz - wt); own(wg, wallM); // the wall with the opening through it
  const iz = wz - (tile ? 0.12 : 0.2), gz = iz; // the frame line, set back in the reveal
  if (tile) {
    const kh = 0.8, dw = Math.min(0.95, ow * 0.24), xw0 = ox - ow / 2, xw1 = ox + ow / 2 - dw - 0.06;
    { const km = wallM.map ? Object.assign(wallM.clone(), { map: wallM.map.clone() }) : wallM; if (km.map) { km.map.repeat.set((xw1 - xw0) / 0.4, kh / 0.4); km.map.needsUpdate = true; } own(new THREE.BoxGeometry(xw1 - xw0, kh, 0.22).translate((xw0 + xw1) / 2, y0 + kh / 2, iz - 0.05), km); } own(new THREE.BoxGeometry(xw1 - xw0 + 0.04, 0.035, 0.3).translate((xw0 + xw1) / 2, y0 + kh + 0.017, iz - 0.02), stone); // the tiled knee wall and its sill
    const gy0 = y0 + kh + 0.035, gy1 = y0 + oh, fw = 0.07;
    for (const x of [xw0 + fw / 2, xw1 - fw / 2, xw0 + (xw1 - xw0) * 0.38]) own(new THREE.BoxGeometry(fw, gy1 - gy0, 0.09).translate(x, (gy0 + gy1) / 2, gz), fr); // the jambs and the mullion
    own(new THREE.BoxGeometry(xw1 - xw0, fw, 0.09).translate((xw0 + xw1) / 2, gy1 - fw / 2, gz), fr); own(new THREE.BoxGeometry(xw1 - xw0, 0.04, 0.1).translate((xw0 + xw1) / 2, gy0 + 0.02, gz), fr);
    own(new THREE.PlaneGeometry(xw1 - xw0 - fw, gy1 - gy0 - fw).translate((xw0 + xw1) / 2, (gy0 + gy1) / 2, gz), glassM); // the glass
    const dx = ox + ow / 2 - dw / 2 - 0.03; own(new THREE.BoxGeometry(dw + 0.12, oh, 0.1).translate(dx, y0 + oh / 2, gz - 0.06), dark); // the door's frame (seen round it)
    const dg = new THREE.Group(); dg.position.set(dx, y0, gz + 0.01); group.add(dg); const dm = meshIn(dg); dm(new RoundedBoxGeometry(dw, oh - 0.06, 0.045, 2, 0.006).translate(0, (oh - 0.06) / 2, 0), fr); // the door leaf
    dm(new THREE.PlaneGeometry(dw - 0.16, oh * 0.5).translate(0, oh * 0.62, 0.024), glassM); for (const [y, h2] of [[0.14, oh * 0.28]]) dm(new RoundedBoxGeometry(dw - 0.2, h2, 0.012, 2, 0.004).translate(0, y + h2 / 2, 0.026), fr); // its glazed top and the raised panel below
    dm(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 10).translate(-dw / 2 + 0.07, 1.0, 0.06), steelM()); dm(new THREE.BoxGeometry(0.02, 0.02, 0.04).translate(-dw / 2 + 0.07, 1.08, 0.04), steelM()); dm(new THREE.BoxGeometry(0.02, 0.02, 0.04).translate(-dw / 2 + 0.07, 0.92, 0.04), steelM()); // the pull handle
    own(new THREE.CylinderGeometry(0.004, 0.004, 0.18, 6).translate(xw0 + 0.4, gy1 - 0.12, gz - 0.06), dark); own(new THREE.CylinderGeometry(0.004, 0.004, 0.18, 6).translate(xw0 + 0.62, gy1 - 0.12, gz - 0.06), dark); { const sg = new THREE.CircleGeometry(1, 40).scale(0.2, 0.065, 1).translate(xw0 + 0.51, gy1 - 0.26, gz - 0.058); own(sg, new THREE.MeshStandardMaterial({ color: 0xf7f5ef, roughness: 0.6 })); own(new THREE.PlaneGeometry(0.36, 0.11).translate(xw0 + 0.51, gy1 - 0.26, gz - 0.055), shopfSign(0.36, 0.11)); } // the little oval sign hung on two rods inside the glass
  } else {
    const fw = 0.07, dw = Math.min(0.9, ow * 0.27), x0 = -ow / 2 + 0.02, x1 = ow / 2 - 0.02, y1 = y0 + oh - 0.02;
    for (const x of [x0 + fw / 2, x0 + dw + fw * 1.5, x1 - fw / 2]) own(new THREE.BoxGeometry(fw, oh - 0.02, 0.1).translate(x, y0 + (oh - 0.02) / 2, gz), fr); own(new THREE.BoxGeometry(ow - 0.04, fw, 0.1).translate(0, y1 - fw / 2, gz), fr); own(new THREE.BoxGeometry(x1 - x0 - dw - 2 * fw, fw, 0.1).translate((x0 + dw + 2 * fw + x1) / 2, y0 + fw / 2, gz), fr); // the oak frame
    const gx0 = x0 + dw + 2 * fw, gx1 = x1 - fw; own(new THREE.PlaneGeometry(gx1 - gx0, oh - 2 * fw - 0.02).translate((gx0 + gx1) / 2, y0 + oh / 2, gz), glassM); // the fixed pane
    const dg = new THREE.Group(); dg.position.set(x0 + fw + dw / 2, y0, gz + 0.005); group.add(dg); const dm = meshIn(dg); // the door: a narrow oak frame round full glass, a long bar handle
    for (const x of [-dw / 2 + 0.05, dw / 2 - 0.05]) dm(new THREE.BoxGeometry(0.1, oh - fw - 0.02, 0.05).translate(x, (oh - fw - 0.02) / 2, 0), fr); for (const y of [0.06, oh - fw - 0.08]) dm(new THREE.BoxGeometry(dw, y < 0.1 ? 0.12 : 0.1, 0.05).translate(0, y, 0), fr);
    dm(new THREE.PlaneGeometry(dw - 0.2, oh - fw - 0.24).translate(0, (oh - fw) / 2, 0), glassM); dm(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 12).translate(dw / 2 - 0.12, 1.05, 0.06), steelM()); for (const y of [0.8, 1.3]) dm(new THREE.CylinderGeometry(0.008, 0.008, 0.035, 8).rotateX(Math.PI / 2).translate(dw / 2 - 0.12, y, 0.04), steelM());
    const sw = Math.min(ow * 0.62, 2.4), sy = y0 + oh + (H - y0 - oh) * 0.5; own(new THREE.PlaneGeometry(sw, sw * 0.3).translate(-ow * 0.08, sy, wz + 0.003), shopfSign(sw, sw * 0.3)); // the name, painted on the plaster
    for (const sx of [-1, 1]) { own(new RoundedBoxGeometry(0.09, 0.05, 0.08, 2, 0.01).translate(sx * (ow / 2 + 0.25), y0 + oh + 0.25, wz + 0.04), new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.5 })); own(new THREE.BoxGeometry(0.07, 0.004, 0.06).translate(sx * (ow / 2 + 0.25), y0 + oh + 0.223, wz + 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe2b0, emissiveIntensity: 1.4 })); } // the two small lights
  }
  const rz = gz - 1.6, room = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf0cf9c, emissiveIntensity: 0.55, roughness: 0.9, map: texOnce('shopRoom', 512, 256, (x, w, h) => { const g2 = x.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#f3e2c4'); g2.addColorStop(1, '#c79c6c'); x.fillStyle = g2; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(90,60,35,0.55)'; for (const y of [96, 150]) x.fillRect(40, y, w - 80, 6); x.fillStyle = 'rgba(70,50,30,0.6)'; x.fillRect(0, 186, w, 70); for (let i = 0; i < 10; i++) { x.fillStyle = `rgba(${150 + i * 8},${110 + i * 5},80,0.7)`; x.fillRect(60 + i * 40, 70 + (i % 3) * 6, 24, 26); } }) });
  own(new THREE.PlaneGeometry(ow, oh).translate(ox, y0 + oh / 2, rz), room); own(new THREE.PlaneGeometry(ow, 1.6).rotateX(Math.PI / 2).translate(ox, y0 + oh, rz + 0.8), new THREE.MeshStandardMaterial({ color: 0xf2ead8, emissive: 0xf2dcb0, emissiveIntensity: 0.4, side: THREE.DoubleSide })); own(new THREE.PlaneGeometry(ow, 1.6).rotateX(-Math.PI / 2).translate(ox, y0 + 0.002, rz + 0.8), new THREE.MeshStandardMaterial({ color: 0x9a8a76, roughness: 0.8 })); // the lit room behind
  { const bd = 2.2, bz0 = wz - wt, inner = new THREE.MeshStandardMaterial({ color: 0xe9dcc4, roughness: 0.9 }); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(wt, H, bd).translate(sx * (W / 2 - wt / 2), H / 2, bz0 - bd / 2), wallM); own(new THREE.BoxGeometry(W, wt, bd).translate(0, H - wt / 2, bz0 - bd / 2), wallM); own(new THREE.BoxGeometry(W, H, wt).translate(0, H / 2, bz0 - bd - wt / 2), wallM); own(new THREE.BoxGeometry(W - 2 * wt, 0.02, bd).translate(0, y0 - 0.01, bz0 - bd / 2), inner); } // the building behind: side walls, roof slab, back wall, floor
  for (const sx of [-1, 1]) own(new THREE.PlaneGeometry(1.6, oh).rotateY(sx * Math.PI / 2).translate(ox - sx * ow / 2, y0 + oh / 2, rz + 0.8), new THREE.MeshStandardMaterial({ color: 0xe9dcc4, emissive: 0xe9cfa0, emissiveIntensity: 0.3, side: THREE.DoubleSide }));
  void V2;
}
DETAIL.shopf = [{ k: 'sffin', ko: '벽 마감', en: 'Wall finish', opts: [['tex', '사진처럼 (타일 · 스터코)', 'As pictured (tile · stucco)'], ['paint', '도장 (제품 색)', 'Painted (product colour)']], def: 'tex' }, { ...MAT_ROW, show: () => dv('sffin') === 'paint' }, FRAME_ROW('wood')];
NEWK.add('shopf'); NEWGEO.shopf = shopfGeo;

/* ---------- a pergola. 'louver': an aluminium louvred pergola: four 120 mm posts on base plates, a deep beam frame with gutters inside, the
   roof of aerofoil blades that turn open on Play, an LED strip under the beam. 'wood': a park shelter: a dark steel frame, two posts clad in
   timber, a roof of timber slats on steel purlins, screens of vertical slats on two sides, two benches facing in */
function pergolaGeo(group, W, D, H) {
  const own = meshIn(group), fm = frameMat(mats.foam), body = mats.foam;
  if (S.style !== 'wood') {
    const p = 0.12, bh = 0.22, plate = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.5, metalness: 0.4 });
    for (const sx of [-1, 1]) for (const sz of [0, 1]) { const x = sx * (W / 2 - p / 2), z = sz ? -D + p / 2 : -p / 2; own(new RoundedBoxGeometry(p, H - bh, p, 2, 0.006).translate(x, (H - bh) / 2, z), fm); own(new THREE.BoxGeometry(0.22, 0.012, 0.22).translate(x, 0.006, z), plate); for (const a of [-1, 1]) for (const b of [-1, 1]) own(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8).translate(x + a * 0.085, 0.016, z + b * 0.085), plate); } // posts, base plates, anchor bolts
    for (const z of [-p / 2, -D + p / 2]) own(new RoundedBoxGeometry(W, bh, p, 2, 0.006).translate(0, H - bh / 2, z), fm); for (const sx of [-1, 1]) own(new RoundedBoxGeometry(p, bh, D, 2, 0.006).translate(sx * (W / 2 - p / 2), H - bh / 2, -D / 2), fm); // the beam frame
    for (const sx of [-1, 1]) { own(new THREE.BoxGeometry(0.06, 0.08, D - 2 * p).translate(sx * (W / 2 - p - 0.03), H - bh + 0.06, -D / 2), fm); own(new THREE.BoxGeometry(0.012, 0.012, D - 2 * p).translate(sx * (W / 2 - p - 0.004), H - bh + 0.012, -D / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d6, emissiveIntensity: 1.2 })); } // the gutter ledgers carrying the blades, the LED strip
    const n = Math.max(6, Math.round((D - 2 * p) / 0.16)), bw = (D - 2 * p) / n, blades = [], bg = new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-bw * 0.56, 0); s.quadraticCurveTo(0, 0.026, bw * 0.56, 0); s.quadraticCurveTo(0, -0.006, -bw * 0.56, 0); return s; })(), { depth: W - 2 * p - 0.12, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-(W - 2 * p - 0.12) / 2, 0, 0);
    for (let i = 0; i < n; i++) { const g = new THREE.Group(); g.position.set(0, H - bh + 0.12, -p - (i + 0.5) * bw); group.add(g); meshIn(g)(bg.clone(), body); blades.push(g); } // the blades
    group.userData.canopy = { set: (e) => blades.forEach((b) => { b.rotation.x = e * 1.35; }), dur: 2.2 };
    return;
  }
  const p = 0.1, bh = 0.16, wood = body, clad = 0.15;
  for (const sx of [-1, 1]) for (const sz of [0, 1]) { const x = sx * (W / 2 - p / 2), z = sz ? -D + p / 2 : -p / 2; own(new THREE.BoxGeometry(p, H - bh, p).translate(x, (H - bh) / 2, z), fm); own(new THREE.BoxGeometry(0.22, 0.012, 0.22).translate(x, 0.006, z), fm); if ((sx < 0) !== (sz === 1)) own(new RoundedBoxGeometry(clad, H - bh - 0.25, clad, 2, 0.008).translate(x, (H - bh) / 2 + 0.02, z), wood); } // posts; two clad in timber
  for (const z of [-p / 2, -D + p / 2]) own(new THREE.BoxGeometry(W, bh, p).translate(0, H - bh / 2, z), fm); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(p, bh, D).translate(sx * (W / 2 - p / 2), H - bh / 2, -D / 2), fm); // the perimeter beams
  for (const x of [-W / 6, W / 6]) own(new THREE.BoxGeometry(0.06, 0.08, D - 2 * p).translate(x, H - bh + 0.06, -D / 2), fm); // purlins, front to back
  for (let i = 0, m = Math.round((D - 2 * p) / 0.2); i < m; i++) own(new RoundedBoxGeometry(W - 2 * p - 0.04, 0.03, 0.12, 2, 0.006).translate(0, H - bh + 0.11, -p - (i + 0.5) * (D - 2 * p) / m), wood); // timber slats across the roof
  for (const sx of [-1, 1]) { const x = sx * (W / 2 - p / 2), zs0 = sx < 0 ? -p : -D / 2, zs1 = sx < 0 ? -D / 2 : -D + p; own(new THREE.BoxGeometry(0.06, H - bh, 0.06).translate(x, (H - bh) / 2, sx < 0 ? -D / 2 : -D / 2), fm); for (const y of [0.15, H * 0.55]) own(new THREE.BoxGeometry(0.04, 0.05, Math.abs(zs1 - zs0)).translate(x, y, (zs0 + zs1) / 2), fm);
    const ns = Math.round(Math.abs(zs1 - zs0) / 0.14); for (let i = 0; i < ns; i++) own(new RoundedBoxGeometry(0.04, H - bh - 0.32, 0.07, 2, 0.005).translate(x, 0.12 + (H - bh - 0.32) / 2, zs0 + (zs1 - zs0) * (i + 0.5) / ns), wood); } // the slatted side screens
  for (const [bx, bz, ry] of [[-W / 2 + 0.32, -D * 0.28, Math.PI / 2], [W / 2 - 0.32, -D * 0.72, -Math.PI / 2]]) { const g = new THREE.Group(); g.position.set(bx, 0, bz); g.rotation.y = ry; group.add(g); const K = kit(g, fm), o2 = meshIn(g), bl = Math.min(1.5, D * 0.55);
    for (const s of [-1, 1]) { K.rod(new V3(s * bl * 0.42, 0, 0.22), new V3(s * bl * 0.42, 0.43, 0.2), 0.02); K.rod(new V3(s * bl * 0.42, 0, -0.22), new V3(s * bl * 0.42, 0.85, -0.26), 0.02); K.rod(new V3(s * bl * 0.42, 0.43, 0.22), new V3(s * bl * 0.42, 0.43, -0.24), 0.018); }
    for (let i = 0; i < 4; i++) o2(new RoundedBoxGeometry(bl, 0.03, 0.095, 2, 0.006).translate(0, 0.45, 0.17 - i * 0.11), wood); for (let i = 0; i < 2; i++) o2(new RoundedBoxGeometry(bl, 0.1, 0.03, 2, 0.006).rotateX(-0.2).translate(0, 0.62 + i * 0.14, -0.25 - i * 0.028), wood); } // the benches
}
DETAIL.pergola = [MAT_ROW, FRAME_ROW('black')];
NEWK.add('pergola'); NEWGEO.pergola = pergolaGeo;

/* ---------- a collaborative robot arm (6 joints, after the UR5e: base Ø149, shoulder 162.5 up, upper arm 425, forearm 392, three wrist joints)
   bolted on an aluminium-profile workbench with a T-slot rail along its back, a two-finger gripper on the flange; Play runs a pick move */
function robarmGeo(group, W, D, H) {
  const own = meshIn(group), fm = frameMat(mats.alu || mats.metal), body = mats.foam, cap = new THREE.MeshStandardMaterial({ color: 0xe9ebee, roughness: 0.35 }), ring = new THREE.MeshStandardMaterial({ color: 0x8e959c, roughness: 0.35, metalness: 0.6 }), blk = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.5 });
  const th = Math.min(0.82, H * 0.5), pr = 0.045, s = Math.max(0.5, Math.min(2, (H - th) / 0.85)); // the bench height, its profiles, the arm's scale
  for (const sx of [-1, 1]) for (const sz of [0, 1]) { const x = sx * (W / 2 - pr / 2), z = sz ? -D + pr / 2 : -pr / 2; own(new THREE.BoxGeometry(pr, th - 0.06, pr).translate(x, 0.06 + (th - 0.06) / 2 - 0.02, z), fm); own(new THREE.CylinderGeometry(0.035, 0.04, 0.015, 20).translate(x, 0.0075, z), blk); own(new THREE.CylinderGeometry(0.008, 0.008, 0.04, 8).translate(x, 0.03, z), ring); } // legs on levelling feet
  for (const y of [0.14, th - 0.06]) { for (const z of [-pr / 2, -D + pr / 2]) own(new THREE.BoxGeometry(W - 2 * pr, pr, pr).translate(0, y, z), fm); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(pr, pr, D - 2 * pr).translate(sx * (W / 2 - pr / 2), y, -D / 2), fm); } own(new THREE.BoxGeometry(pr, pr, D - 2 * pr).translate(0, 0.14, -D / 2), fm); // the rails, top and bottom, a middle stretcher
  for (const sx of [-1, 1]) for (const sz of [0, 1]) for (const f of [0, 1]) own(new THREE.BoxGeometry(f ? 0.008 : pr + 0.001, th - 0.1, f ? pr + 0.001 : 0.008).translate(sx * (W / 2 - pr / 2), th / 2, sz ? -D + pr / 2 : -pr / 2), new THREE.MeshStandardMaterial({ color: 0x5b6066, roughness: 0.6, metalness: 0.4 })); // the T-slots down the legs
  own(new RoundedBoxGeometry(W, 0.025, D, 2, 0.004).translate(0, th - 0.0375 + 0.025, -D / 2), new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.6 })); // the white top
  own(new THREE.BoxGeometry(W, 0.04, 0.16).translate(0, th + 0.02, -D + 0.08), fm); for (const z of [-D + 0.04, -D + 0.08, -D + 0.12]) own(new THREE.BoxGeometry(W, 0.002, 0.008).translate(0, th + 0.041, z), blk); own(new THREE.BoxGeometry(0.004, 0.04, 0.16).translate(-W / 2 - 0.002, th + 0.02, -D + 0.08), blk); // the T-slot rail along the back, its end cap
  const bx = -W / 2 + Math.min(0.42, W * 0.3), bz = -D + 0.08, by = th + 0.04; own(new RoundedBoxGeometry(0.22 * s, 0.015, 0.2 * s, 2, 0.004).translate(bx, by + 0.0075, bz), cap); // the mounting plate
  const J = (parent, pos) => { const g = new THREE.Group(); g.position.copy(pos); parent.add(g); return g; };
  const housing = (g, r, len, axis, at, col = body) => { const o = meshIn(g), geo = (rr, l) => { const c = new THREE.CylinderGeometry(rr, rr, l, 40); if (axis === 'x') c.rotateZ(Math.PI / 2); if (axis === 'z') c.rotateX(Math.PI / 2); return c.translate(at.x, at.y, at.z); }; o(geo(r, len), col); for (const e of [-1, 1]) { const off = new V3(axis === 'x' ? e * len / 2 : 0, axis === 'y' ? e * len / 2 : 0, axis === 'z' ? e * len / 2 : 0), c = new THREE.CylinderGeometry(r * 0.98, r * 0.98, 0.006, 40); if (axis === 'x') c.rotateZ(Math.PI / 2); if (axis === 'z') c.rotateX(Math.PI / 2); o(c.translate(at.x + off.x * 1.04, at.y + off.y * 1.04, at.z + off.z * 1.04), cap); const t = new THREE.TorusGeometry(r * 0.98, 0.004 * s, 6, 40); if (axis === 'x') t.rotateY(Math.PI / 2); if (axis === 'y') t.rotateX(Math.PI / 2); o(t.translate(at.x + off.x * 1.02, at.y + off.y * 1.02, at.z + off.z * 1.02), ring); } };
  const tube = (g, r, a, b) => { const o = meshIn(g), d = b.clone().sub(a), c = new THREE.CylinderGeometry(r, r, d.length(), 32); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())); o(c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), body); };
  const base = J(group, new V3(bx, by + 0.015, bz)); { const o = meshIn(base); o(new THREE.CylinderGeometry(0.0745 * s, 0.08 * s, 0.03 * s, 40).translate(0, 0.015 * s, 0), body); o(new THREE.CylinderGeometry(0.06 * s, 0.066 * s, 0.06 * s, 40).translate(0, 0.06 * s, 0), body); o(new THREE.TorusGeometry(0.06 * s, 0.004 * s, 6, 40).rotateX(Math.PI / 2).translate(0, 0.09 * s, 0), ring); }
  const j1 = J(base, new V3(0, 0.09 * s, 0)); housing(j1, 0.06 * s, 0.08 * s, 'y', new V3(0, 0.04 * s, 0)); housing(j1, 0.06 * s, 0.13 * s, 'x', new V3(0.03 * s, 0.0725 * s + 0.04 * s, 0)); // base joint, shoulder
  const j2 = J(j1, new V3(0.1 * s, 0.1125 * s, 0)); tube(j2, 0.045 * s, new V3(0.02 * s, 0, 0), new V3(0.02 * s, 0.425 * s, 0)); housing(j2, 0.055 * s, 0.12 * s, 'x', new V3(0.02 * s, 0.425 * s, 0)); // upper arm, elbow
  const j3 = J(j2, new V3(-0.06 * s, 0.425 * s, 0)); tube(j3, 0.038 * s, new V3(-0.02 * s, 0, 0), new V3(-0.02 * s, 0.37 * s, 0)); housing(j3, 0.045 * s, 0.1 * s, 'x', new V3(-0.02 * s, 0.392 * s, 0)); // forearm, wrist 1
  const j4 = J(j3, new V3(-0.06 * s, 0.392 * s, 0)); tube(j4, 0.038 * s, new V3(-0.02 * s, 0, 0), new V3(-0.02 * s, 0.07 * s, 0)); housing(j4, 0.045 * s, 0.1 * s, 'z', new V3(-0.02 * s, 0.1 * s, 0)); // wrist 2
  const j5 = J(j4, new V3(-0.02 * s, 0.1 * s, 0.05 * s)); housing(j5, 0.04 * s, 0.08 * s, 'z', new V3(0, 0, 0.04 * s)); { const o = meshIn(j5); o(new THREE.CylinderGeometry(0.032 * s, 0.032 * s, 0.012 * s, 32).rotateX(Math.PI / 2).translate(0, 0, 0.09 * s), ring); // wrist 3, the tool flange
    o(new RoundedBoxGeometry(0.06 * s, 0.06 * s, 0.07 * s, 2, 0.008 * s).translate(0, 0, 0.13 * s), blk); }
  const fingers = []; for (const e of [-1, 1]) { const f = new THREE.Group(); f.position.set(e * 0.016 * s, 0, 0.165 * s); j5.add(f); meshIn(f)(new RoundedBoxGeometry(0.012 * s, 0.03 * s, 0.05 * s, 2, 0.002).translate(0, 0, 0.025 * s), ring); fingers.push([f, e]); } // the two fingers
  const pose = (e) => { j1.rotation.y = 0.55 - 0.75 * e; j2.rotation.x = 0.55 + 0.15 * e; j3.rotation.x = 1.55 - 0.2 * e; j4.rotation.x = 0.75 + 0.1 * e; j5.rotation.z = e * 1.2; fingers.forEach(([f, k]) => { f.position.x = k * (0.016 - 0.008 * e) * s; }); };
  pose(0); group.userData.canopy = { set: pose, dur: 2.4 };
}
DETAIL.robarm = [MAT_ROW, FRAME_ROW('alu')];
NEWK.add('robarm'); NEWGEO.robarm = robarmGeo;

/* ---------- a fireplace. 'classic': an electric fireplace in a painted mantel (after 48" mantel suites: 1219 x 249 x 1049, a 23" insert): a hearth
   plinth, two fluted pilasters with capitals and bases, a frieze with a carved garland, a stepped crown shelf; the black insert with its heater
   grille over the glass, logs on an ember bed, flames. 'modern': a boxed-out wall in plaster with a long linear burner slot near the floor
   (viewing area after 72" linear units, about 1780 x 290), a dark lined firebox, a bed of white stones, a row of flames */
function fireTex() { return texOnce('fireFlame', 256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const cx = r() * w, fh = h * (0.35 + r() * 0.6), fw = 8 + r() * 14, g = x.createLinearGradient(0, h, 0, h - fh); g.addColorStop(0, 'rgba(255,240,180,0.95)'); g.addColorStop(0.35, 'rgba(255,170,40,0.85)'); g.addColorStop(1, 'rgba(255,80,0,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(cx - fw, h); x.quadraticCurveTo(cx - fw * 0.6, h - fh * 0.5, cx + (r() - 0.5) * fw, h - fh); x.quadraticCurveTo(cx + fw * 0.6, h - fh * 0.5, cx + fw, h); x.fill(); } }); }
const flameMat = () => new THREE.MeshBasicMaterial({ map: fireTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
function fireplaceGeo(group, W, D, H) {
  const own = meshIn(group), body = mats.foam, blk = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.5, metalness: 0.3 }), dk = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.9 });
  if (S.style !== 'modern') {
    const hh = 0.06, pw = Math.min(0.2, W * 0.16), sh = Math.min(0.12, H * 0.12), fy = H - sh - 0.2, iw = W - 2 * pw - 0.12, ih = fy - hh - 0.02; // hearth, pilasters, crown, frieze bottom, the insert opening
    own(new RoundedBoxGeometry(W - 0.04, hh, D, 2, 0.008).translate(0, hh / 2, -D / 2), body); own(new RoundedBoxGeometry(W - 0.1, 0.02, D - 0.02, 2, 0.004).translate(0, hh + 0.01, -D / 2), body); // the hearth plinth
    for (const sx of [-1, 1]) { const x = sx * (W / 2 - pw / 2 - 0.04);
      own(new RoundedBoxGeometry(pw, fy - hh, D * 0.8, 2, 0.006).translate(x, hh + (fy - hh) / 2, -D * 0.4 - D * 0.1), body); // the pilaster
      own(new RoundedBoxGeometry(pw + 0.03, 0.08, D * 0.8 + 0.02, 2, 0.008).translate(x, hh + 0.04 + 0.02, -D * 0.5 + 0.01), body); own(new RoundedBoxGeometry(pw + 0.03, 0.06, D * 0.8 + 0.02, 2, 0.008).translate(x, fy - 0.03, -D * 0.5 + 0.01), body); // its base and capital blocks
      for (let k = 0; k < 4; k++) own(new THREE.CylinderGeometry(0.009, 0.009, fy - hh - 0.26, 10).translate(x + (k - 1.5) * pw * 0.2, hh + (fy - hh) / 2, 0.002 - D * 0.1), new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.12 })); // the flutes, shadow lines
      for (let k = 0; k < 5; k++) own(new THREE.CylinderGeometry(0.01, 0.01, fy - hh - 0.28, 12).translate(x + (k - 2) * pw * 0.2, hh + (fy - hh) / 2, 0.004 - D * 0.1), body); } // and the reeds between
    own(new RoundedBoxGeometry(W - 0.08, sh + 0.2, D * 0.8, 2, 0.006).translate(0, fy + (sh + 0.2) / 2 - 0.02, -D * 0.5), body); // the frieze
    for (const sx of [-1, 1]) own(new RoundedBoxGeometry(pw * 0.7, 0.12, 0.012, 2, 0.003).translate(sx * (W / 2 - pw / 2 - 0.04), fy + 0.09, -D * 0.1 + 0.006), body); // the frieze blocks over the pilasters
    { const gm = body; own(new THREE.SphereGeometry(0.03, 16, 10).scale(1.2, 0.8, 0.4).translate(0, fy + 0.09, -D * 0.1), gm); for (const sx of [-1, 1]) for (let k = 1; k <= 4; k++) own(new THREE.SphereGeometry(0.02 - k * 0.002, 12, 8).scale(1.6, 0.7, 0.4).rotateZ(sx * (0.3 - k * 0.12)).translate(sx * k * 0.05, fy + 0.09 + Math.sin(k) * 0.012, -D * 0.1), gm); } // a carved garland
    for (let i = 0; i < 3; i++) own(new RoundedBoxGeometry(W - 0.06 + i * 0.03, 0.035, D * 0.8 + 0.04 + i * 0.04, 2, 0.008).translate(0, H - sh + 0.02 + i * 0.035, -D * 0.5 + 0.02 + i * 0.02), body); // the stepped crown shelf
    const iy = hh + 0.02 + ih / 2, iz = -D * 0.1; const gw = iw - 0.08, gh = ih - 0.18, gy = iy - 0.03; for (const e of [-1, 1]) own(new THREE.BoxGeometry(0.04, ih, 0.04).translate(e * (iw / 2 - 0.02), iy, iz - 0.02), blk); own(new THREE.BoxGeometry(iw, iy + ih / 2 - (gy + gh / 2), 0.04).translate(0, (iy + ih / 2 + gy + gh / 2) / 2, iz - 0.02), blk); own(new THREE.BoxGeometry(iw, gy - gh / 2 - (iy - ih / 2), 0.04).translate(0, (gy - gh / 2 + iy - ih / 2) / 2, iz - 0.02), blk); // the insert's black frame round the glass
    own(new THREE.BoxGeometry(gw, gh, 0.01).translate(0, gy, iz - 0.215), dk); for (const e of [-1, 1]) own(new THREE.BoxGeometry(0.01, gh, 0.2).translate(e * (gw / 2 - 0.005), gy, iz - 0.12), dk); own(new THREE.BoxGeometry(gw, 0.01, 0.2).translate(0, gy + gh / 2 - 0.005, iz - 0.12), dk); own(new THREE.BoxGeometry(gw, 0.03, 0.2).translate(0, gy - gh / 2 + 0.015, iz - 0.12), dk); // the firebox, open to the front
    for (let k = 0; k < 6; k++) own(new THREE.BoxGeometry(gw, 0.008, 0.012).translate(0, iy + ih / 2 - 0.025 - k * 0.014, iz + 0.002), new THREE.MeshStandardMaterial({ color: 0x050505 })); // the heater grille slots
    own(new THREE.BoxGeometry(gw - 0.02, gh * 0.12, 0.15).translate(0, gy - gh / 2 + gh * 0.06, iz - 0.14), new THREE.MeshStandardMaterial({ color: 0x331a0c, emissive: 0xff5a10, emissiveIntensity: 0.6, roughness: 0.9 })); // the ember bed
    for (let k = 0; k < 4; k++) { const lg = new THREE.CylinderGeometry(0.025, 0.028, gw * (0.45 + (k % 2) * 0.15), 10).rotateZ(Math.PI / 2 + (k - 1.5) * 0.15).rotateY((k % 2 ? 1 : -1) * 0.25).translate((k - 1.5) * gw * 0.12, gy - gh / 2 + gh * 0.14 + (k % 2) * 0.03, iz - 0.1); own(lg, new THREE.MeshStandardMaterial({ color: 0x4a2a16, roughness: 0.95, emissive: 0x6a1c00, emissiveIntensity: 0.4 })); } // the logs
    own(new THREE.PlaneGeometry(gw * 0.9, gh * 0.6).translate(0, gy - gh / 2 + gh * 0.36, iz - 0.09), flameMat()); // the flames
    own(new THREE.PlaneGeometry(gw, gh).translate(0, gy, iz - 0.015), new THREE.MeshStandardMaterial({ color: 0x101010, transparent: true, opacity: 0.1, roughness: 0.05, depthWrite: false })); // the glass
    own(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 20).rotateX(Math.PI / 2).translate(0, hh + 0.05, iz + 0.002), new THREE.MeshStandardMaterial({ color: 0xc9a85a, metalness: 0.9, roughness: 0.3 })); // the maker's badge, plain
    return;
  }
  const sy = Math.min(0.45, H * 0.18), sh2 = Math.min(0.32, H * 0.13), sw = Math.min(W - 0.6, Math.max(0.8, W * 0.62)), sx0 = -W / 2 + 0.3 + sw / 2; // slot height off the floor, its height and width
  const shp = new THREE.Shape(); shp.moveTo(-W / 2, 0); shp.lineTo(W / 2, 0); shp.lineTo(W / 2, H); shp.lineTo(-W / 2, H); shp.lineTo(-W / 2, 0);
  const ho = new THREE.Path(); ho.moveTo(sx0 - sw / 2, sy); ho.lineTo(sx0 + sw / 2, sy); ho.lineTo(sx0 + sw / 2, sy + sh2); ho.lineTo(sx0 - sw / 2, sy + sh2); ho.lineTo(sx0 - sw / 2, sy); shp.holes.push(ho);
  own(new THREE.ExtrudeGeometry(shp, { depth: D, bevelEnabled: false }).translate(0, 0, -D), body); // the boxed-out wall with the slot through it
  const fd = Math.min(0.38, D - 0.08); own(new THREE.BoxGeometry(sw, 0.01, fd).translate(sx0, sy - 0.005, -fd / 2 - 0.02), dk); own(new THREE.BoxGeometry(sw, sh2, 0.01).translate(sx0, sy + sh2 / 2, -fd - 0.02), dk); own(new THREE.BoxGeometry(sw, 0.01, fd).translate(sx0, sy + sh2 - 0.005, -fd / 2 - 0.02), dk); for (const e of [-1, 1]) own(new THREE.BoxGeometry(0.01, sh2, fd).translate(sx0 + e * (sw / 2 - 0.005), sy + sh2 / 2, -fd / 2 - 0.02), dk); // the black firebox lining
  own(new THREE.BoxGeometry(sw - 0.1, 0.03, 0.12).translate(sx0, sy + 0.015, -fd / 2 - 0.02), blk); // the burner
  { const n = Math.round(sw * 90), g = new THREE.IcosahedronGeometry(0.012, 1), st = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xf2f1ee, roughness: 0.6 }), n), m4 = new THREE.Matrix4(); let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const s = 0.7 + r() * 0.8; m4.compose(new V3(sx0 + (r() - 0.5) * (sw - 0.04), sy + 0.012 + r() * 0.02, -0.03 - r() * (fd - 0.03)), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)), new V3(s, s * 0.7, s)); st.setMatrixAt(i, m4); } st.castShadow = st.receiveShadow = true; st.userData.own = true; group.add(st); } // the bed of white stones
  own(new THREE.PlaneGeometry(sw * 0.6, sh2 * 0.7).translate(sx0 + sw * 0.08, sy + 0.03 + sh2 * 0.35, -fd / 2 - 0.02), flameMat()); // the flames, in a row along the burner
  own(new THREE.BoxGeometry(sw - 0.04, 0.006, fd).translate(sx0, sy + sh2 - 0.012, -fd / 2 - 0.02), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, emissive: 0xff7a20, emissiveIntensity: 0.15 })); // the glow on the firebox roof
}
DETAIL.fireplace = [MAT_ROW];
NEWK.add('fireplace'); NEWGEO.fireplace = fireplaceGeo;

/* ---------- an ironing board (after Brabantia size C: a 124 x 45 cm top, 75-98 cm high, 149.5 cm long with the iron rest): a perforated steel
   top with a pointed nose under a padded cover, the cover's drawstring hem; two tube legs crossed in an X under it, pivoting in the middle, the
   long rear leg sliding in the rail under the top; plastic foot caps; a wire iron rest at the square end. The height follows H */
function ironbdGeo(group, W, D, H) {
  const own = meshIn(group), fm = frameMat(steelM()), cover = mats.foam, cap = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.7 });
  const rl = Math.min(0.26, W * 0.17), L = W - rl, bw = D * 0.92, x0 = -W / 2 + rl, x1 = W / 2, th = 0.035, top = H; // the rest, the board's length and width
  const sh = new THREE.Shape(), hw = bw / 2, nose = L * 0.38; sh.moveTo(x0, -hw + 0.03); sh.quadraticCurveTo(x0, -hw, x0 + 0.03, -hw); sh.lineTo(x1 - nose, -hw); sh.bezierCurveTo(x1 - nose * 0.35, -hw, x1, -hw * 0.25, x1, 0); sh.bezierCurveTo(x1, hw * 0.25, x1 - nose * 0.35, hw, x1 - nose, hw); sh.lineTo(x0 + 0.03, hw); sh.quadraticCurveTo(x0, hw, x0, hw - 0.03); sh.lineTo(x0, -hw + 0.03);
  const pad = new THREE.ExtrudeGeometry(sh, { depth: th - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, bevelSegments: 3, curveSegments: 24 }); pad.rotateX(-Math.PI / 2).translate(0, top - th + 0.006, -D / 2); own(pad, cover); // the padded cover on the top
  const pl = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false, curveSegments: 24 }); pl.rotateX(-Math.PI / 2).translate(0, top - th - 0.004, -D / 2); own(pl, fm); // the steel plate under it
  { const hem = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false, curveSegments: 24 }); hem.scale(0.985, 1, 0.97); hem.rotateX(-Math.PI / 2).translate(0, top - th - 0.014, -D / 2); own(hem, cover); } // the cover's hem tucked under
  const ry = top - th - 0.025; for (const z of [-D / 2 - bw * 0.3, -D / 2 + bw * 0.3]) own(new THREE.BoxGeometry(L * 0.7, 0.02, 0.025).translate(x0 + L * 0.42, ry + 0.01, z), fm); // the rails under the top
  const lx = x0 + L * 0.4, sp = Math.min(0.55, L * 0.42), legW = bw * 0.78, tub = 0.0125; // the X: two U-frames crossing at the pivot
  for (const [a, b] of [[lx - sp, lx + sp], [lx + sp, lx - sp]]) { for (const s of [-1, 1]) { const z = -D / 2 + s * legW / 2 * (a < b ? 1 : 0.86); const p0 = new V3(a, 0.03, z), p1 = new V3(b, ry, z), d = p1.clone().sub(p0); const c = new THREE.CylinderGeometry(tub, tub, d.length(), 12); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())); own(c.translate((a + b) / 2, (0.03 + ry) / 2, z), fm); }
    own(new THREE.CylinderGeometry(tub, tub, legW * (a < b ? 1 : 0.86), 12).rotateX(Math.PI / 2).translate(a, 0.03, -D / 2), fm); for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 12).rotateZ(Math.PI / 2).translate(a, 0.025, -D / 2 + s * legW / 2 * (a < b ? 1 : 0.86)), cap); } // the foot bars and their caps
  own(new THREE.CylinderGeometry(0.008, 0.008, legW + 0.03, 10).rotateX(Math.PI / 2).translate(lx, (0.03 + ry) / 2, -D / 2), fm); // the pivot bolt
  const rx = -W / 2 + rl / 2; for (const s of [-1, 1]) { own(new THREE.CylinderGeometry(0.005, 0.005, rl + 0.02, 8).rotateZ(Math.PI / 2).translate(rx + 0.01, top - th, -D / 2 + s * bw * 0.32), fm); } for (const k of [0, 1]) own(new THREE.CylinderGeometry(0.005, 0.005, bw * 0.64, 8).rotateX(Math.PI / 2).translate(-W / 2 + 0.01 + k * rl * 0.45, top - th, -D / 2), fm); // the wire iron rest
  { const ix = x0 + 0.2, iyb = top + 0.001, il = 0.26, iw2 = 0.11, isp = new THREE.Shape(); isp.moveTo(-il / 2, -iw2 / 2); isp.lineTo(il * 0.1, -iw2 / 2); isp.quadraticCurveTo(il / 2, -iw2 * 0.3, il / 2, 0); isp.quadraticCurveTo(il / 2, iw2 * 0.3, il * 0.1, iw2 / 2); isp.lineTo(-il / 2, iw2 / 2); isp.lineTo(-il / 2, -iw2 / 2); // a steam iron lying on the board near the rest, nose to the point
    const sole = new THREE.ExtrudeGeometry(isp, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }); sole.rotateX(-Math.PI / 2).translate(ix, iyb + 0.002, -D / 2); own(sole, new THREE.MeshStandardMaterial({ color: 0xcfd3d8, metalness: 0.9, roughness: 0.25 })); // the soleplate
    const shell = new THREE.ExtrudeGeometry(isp, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4 }); shell.scale(0.94, 0.9, 1).rotateX(-Math.PI / 2).translate(ix - 0.005, iyb + 0.03, -D / 2); own(shell, new THREE.MeshStandardMaterial({ color: 0x3a6fb0, roughness: 0.35 })); // the body
    own(new THREE.SphereGeometry(0.045, 20, 12).scale(1.3, 0.55, 0.9).translate(ix + 0.04, iyb + 0.075, -D / 2), new THREE.MeshPhysicalMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.55, roughness: 0.1 })); // the water tank
    const hc = new THREE.CatmullRomCurve3([new V3(ix - 0.1, iyb + 0.08, -D / 2), new V3(ix - 0.08, iyb + 0.15, -D / 2), new V3(ix + 0.03, iyb + 0.155, -D / 2), new V3(ix + 0.09, iyb + 0.09, -D / 2)]); own(new THREE.TubeGeometry(hc, 24, 0.016, 10), new THREE.MeshStandardMaterial({ color: 0x2b2c30, roughness: 0.5 })); // the handle loop
    own(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 12).translate(ix + 0.03, iyb + 0.165, -D / 2), new THREE.MeshStandardMaterial({ color: 0x3a6fb0 })); // the steam button
    const cc = new THREE.CatmullRomCurve3([new V3(ix - 0.13, iyb + 0.05, -D / 2), new V3(ix - 0.2, iyb + 0.03, -D / 2 + 0.05), new V3(x0 - 0.02, iyb + 0.006, -D / 2 + 0.12), new V3(x0 - 0.06, iyb - 0.2, -D / 2 + 0.15)]); own(new THREE.TubeGeometry(cc, 30, 0.004, 6), cap); } // its cord, over the end
}
DETAIL.ironbd = [MAT_ROW, FRAME_ROW('chrome')];
NEWK.add('ironbd'); NEWGEO.ironbd = ironbdGeo;
/* a single wireless charger: a round pad (aluminium rim, fabric top), a square pad (soft tray with a thin trim line, 3 LED dots) or an upright stand (tilted panel, ledge, rear prop); a USB-C cable out of the back */
function wchgGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = S.style || 'round', body = mats.foam, phoneOn = dv('phone') !== 'off', V2 = THREE.Vector2;
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.6 }), cabM = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.5 }), led = new THREE.MeshBasicMaterial({ color: 0xffd28a }), mag = new THREE.MeshBasicMaterial({ color: 0xff6a1a }), magBg = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -1 });
  const magRing = (m, flatUp, y, z, x = 0) => { const bg = new THREE.RingGeometry(0.0238, 0.0272, 64), ln = new THREE.TorusGeometry(0.0255, 0.00055, 6, 64); if (flatUp) { bg.rotateX(-Math.PI / 2); ln.rotateX(Math.PI / 2); } m(bg.translate(x, y, z), magBg); m(ln.translate(x, y + (flatUp ? 0.0002 : 0), z + (flatUp ? 0 : 0.0002)), mag); }; // the MagSafe mark: a thin orange line on a light band, so it reads on any body colour
  const phone = (g) => { const m = meshIn(g), w = 0.0716, h = 0.1476, t = 0.0083; m(new RoundedBoxGeometry(w, h, t, 4, 0.009), new THREE.MeshStandardMaterial({ color: 0x1d1e21, roughness: 0.3, metalness: 0.3 })); m(new THREE.PlaneGeometry(w - 0.006, h - 0.006).translate(0, 0, t / 2 + 0.0002), userImgMat('screen', w - 0.006, h - 0.006) || new THREE.MeshStandardMaterial({ color: 0x0e1a2c, roughness: 0.25, metalness: 0.1 })); m(new THREE.CircleGeometry(0.012, 24).rotateY(Math.PI).translate(-w * 0.22, h * 0.36, -t / 2 - 0.0005), dark); };
  const cable = (x, y, z0) => { own(new RoundedBoxGeometry(0.009, 0.0055, 0.018, 2, 0.002).translate(x, y, z0 - 0.009), cabM); // the plug's overmould
    own(tubeAlong([new V3(x, y, z0 - 0.016), new V3(x, y, z0 - 0.03), new V3(x + 0.006, Math.max(0.0018, y * 0.4), z0 - 0.055), new V3(x + 0.02, 0.0018, z0 - 0.09), new V3(x + 0.05, 0.0018, z0 - 0.13)], 0.0018, 30), cabM); };
  if (st === 'round') {
    const r = W / 2, fm = frameMat(mats.alu || mats.metal);
    own(new THREE.CylinderGeometry(r - 0.006, r - 0.006, 0.0016, 48).translate(0, 0.0008, cz), dark); // the rubber foot
    own(new THREE.LatheGeometry([new V2(0, 0.0012), new V2(r - 0.003, 0.0012), new V2(r, 0.0042), new V2(r, H - 0.0028), new V2(r - 0.0022, H - 0.0006), new V2(0, H - 0.0006)], 72).translate(0, 0, cz), fm); // the aluminium body, chamfered rim
    own(new THREE.CylinderGeometry(r - 0.0035, r - 0.0035, 0.0012, 72).translate(0, H - 0.0004, cz), body); // the fabric / glass top
    magRing(own, true, H + 0.0003, cz);
    own(new THREE.CircleGeometry(0.0012, 16).rotateX(-Math.PI / 2).translate(0, H + 0.0003, cz + r * 0.8), led); // the status light
    own(new RoundedBoxGeometry(0.0095, 0.0035, 0.004, 2, 0.0015).translate(0, H * 0.5, -D + 0.0015), dark); cable(0, H * 0.5, -D);
    if (phoneOn) { const g = new THREE.Group(); g.position.set(0, H + 0.0045, cz); g.rotation.x = -Math.PI / 2; group.add(g); phone(g); }
  } else if (st === 'square') {
    const rr = Math.min(W, D) * 0.2, trim = new THREE.MeshStandardMaterial({ color: 0xd9bf93, roughness: 0.4, metalness: 0.4 });
    const shp = (w, d, r) => { const s = new THREE.Shape(), x = w / 2 - r, z = d / 2 - r; s.moveTo(-x, -d / 2); s.lineTo(x, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -z); s.lineTo(w / 2, z); s.quadraticCurveTo(w / 2, d / 2, x, d / 2); s.lineTo(-x, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, z); s.lineTo(-w / 2, -z); s.quadraticCurveTo(-w / 2, -d / 2, -x, -d / 2); return s; };
    const flat = (s, h, b) => new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 16 }).rotateX(-Math.PI / 2);
    own(flat(shp(W - 0.002, D - 0.002, rr), 0.0016, 0).translate(0, 0, cz), trim); // the thin trim line underneath
    const ring = shp(W - 0.008, D - 0.008, rr - 0.004); ring.holes.push(new THREE.Path(shp(W - 0.026, D - 0.026, rr - 0.012).getPoints(48)));
    own(flat(ring, H - 0.0016 - 0.008, 0.004).translate(0, 0.0016 + 0.004, cz), body); // the soft raised rim
    own(flat(shp(W - 0.02, D - 0.02, rr - 0.01), H - 0.0016 - 0.0045, 0).translate(0, 0.0016, cz), body); // the dished top
    magRing(own, true, H - 0.0045 + 0.0003, cz);
    for (let k = -1; k <= 1; k++) own(new RoundedBoxGeometry(0.0026, 0.0006, 0.0018, 1, 0.0003).translate(k * 0.0045, H - 0.0045 + 0.0003, cz - D * 0.12), led); // the three LED dots
    own(new RoundedBoxGeometry(0.0095, 0.0035, 0.004, 2, 0.0015).translate(W * 0.28, H * 0.5, -D + 0.002), dark); cable(W * 0.28, H * 0.5, -D);
    if (phoneOn) { const g = new THREE.Group(); g.position.set(0, H - 0.0045 + 0.0042, cz); g.rotation.x = -Math.PI / 2; group.add(g); phone(g); }
  } else {
    const bt = 0.012, tilt = deg(22), pw = W * 0.78, pt = 0.012, L = (H - bt) / Math.cos(tilt), pz = -0.03;
    own(new RoundedBoxGeometry(W, bt, D, 4, 0.005).translate(0, bt / 2, cz), body); // the base
    own(new RoundedBoxGeometry(W * 0.98, 0.0015, D * 0.98, 2, 0.0006).translate(0, 0.0007, cz), dark); // the anti-slip foot
    own(new RoundedBoxGeometry(pw, 0.012, 0.022, 3, 0.004).translate(0, bt + 0.006 - 0.002, pz + 0.009), body); // the shelf the phone stands on
    own(new RoundedBoxGeometry(pw, 0.018, 0.009, 3, 0.0035).translate(0, bt + 0.009 - 0.002, pz + 0.024), body); // the front lip
    own(new THREE.BoxGeometry(pw * 0.9, 0.0016, 0.0012).translate(0, bt + 0.006, pz + 0.0288), dark); // the groove along the lip
    own(new THREE.CircleGeometry(0.001, 12).translate(0, bt + 0.012, pz + 0.0287), led); // the status light
    const pg = new THREE.Group(); pg.position.set(0, bt - 0.002, pz); pg.rotation.x = -tilt; group.add(pg); const pm = meshIn(pg);
    pm(new RoundedBoxGeometry(pw, L, pt, 4, 0.006).translate(0, L / 2, -pt / 2), body); // the tilted charging panel
    magRing(pm, false, L * 0.55, 0.0003);
    pg.updateMatrix(); const top = new V3(0, L * 0.5, -pt).applyMatrix4(pg.matrix); // the rear prop meets the panel's back here
    own(new RoundedBoxGeometry(pw * 0.5, top.y - bt + 0.006, 0.014, 3, 0.004).translate(0, (top.y + bt) / 2 - 0.001, top.z - 0.004), body); // the rear prop
    own(new RoundedBoxGeometry(0.0095, 0.0035, 0.004, 2, 0.0015).translate(0, bt * 0.5, -D + 0.0015), dark); cable(0, bt * 0.5, -D);
    if (phoneOn) { const g = new THREE.Group(); g.position.set(0, (0.024 - bt + 0.002) / Math.cos(tilt) + 0.0738, 0.0046); pg.add(g); phone(g); }
  }
}
NEWK.add('wchg'); NEWGEO.wchg = wchgGeo;
DETAIL.wchg = [{ k: 'phone', ko: '폰 올리기', en: 'Phone on it', opts: [['on', '보이기', 'Show'], ['off', '숨기기', 'Hide']], def: 'on' }, MAT_ROW, { ...FRAME_ROW('alu'), show: () => S.style === 'round' }];
/* modern dog houses: an end-table cabinet with an arched door (on wooden peg legs, or on a recessed plinth with a little name tag), or a fabric gable tent with a white front and a bolster in front */
function dogCabGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, legs = S.style === 'cabinet', body = mats.foam, fm = frameMat(TOP_MAT.wood), t = 0.018, cream = new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 0.98 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.8 }), lh = legs ? 0.06 : 0.025, y0 = lh, ih = H - y0 - 2 * t, top = H - t;
  if (legs) { for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.019, 0.015, lh + 0.002, 16).translate(sx * (W / 2 - 0.05), lh / 2, cz + sz * (D / 2 - 0.05)), fm); } // the tapered peg legs
  else own(new THREE.BoxGeometry(W - 0.04, lh + 0.002, D - 0.05).translate(0, lh / 2, cz - 0.005), dark); // the recessed plinth
  own(new RoundedBoxGeometry(W, t, D, 2, 0.003).translate(0, y0 + t / 2, cz), body); // the bottom
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(t, ih + 0.002, D, 2, 0.003).translate(sx * (W / 2 - t / 2), y0 + t + ih / 2, cz), body); // the sides
  own(new THREE.BoxGeometry(W - 2 * t, ih + 0.002, t).translate(0, y0 + t + ih / 2, -D + t / 2), body); // the back
  own(new RoundedBoxGeometry(W + 0.004, t, D + 0.004, 2, 0.004).translate(0, top + t / 2, cz), body); // the top, a hair proud
  own(new THREE.BoxGeometry(W - 0.01, 0.0015, 0.001).translate(0, top - 0.0008, 0.0012), dark); // the shadow line under the top
  const dx = legs ? -W * 0.2 : 0, dw = Math.min(W * 0.34, ih * 0.62) / 2, dh = ih * 0.72, fz = -0.004; // the arched door's centre, half width, height
  const fs = new THREE.Shape(); fs.moveTo(-W / 2 + t, 0); fs.lineTo(W / 2 - t, 0); fs.lineTo(W / 2 - t, ih); fs.lineTo(-W / 2 + t, ih); fs.closePath();
  const hole = new THREE.Path(); hole.moveTo(dx - dw, 0); hole.lineTo(dx + dw, 0); hole.lineTo(dx + dw, dh - dw); hole.absarc(dx, dh - dw, dw, 0, Math.PI, false); hole.closePath(); fs.holes.push(hole);
  own(new THREE.ExtrudeGeometry(fs, { depth: t, bevelEnabled: false, curveSegments: 32 }).translate(0, y0 + t, fz - t + 0.002), body); // the front panel with the door cut out
  { const g = new THREE.Shape(); g.moveTo(dx - dw - 0.003, 0); g.lineTo(dx + dw + 0.003, 0); g.lineTo(dx + dw + 0.003, dh - dw); g.absarc(dx, dh - dw, dw + 0.003, 0, Math.PI, false); g.closePath(); const h2 = new THREE.Path(); h2.moveTo(dx - dw, 0); h2.lineTo(dx + dw, 0); h2.lineTo(dx + dw, dh - dw); h2.absarc(dx, dh - dw, dw, 0, Math.PI, false); h2.closePath(); g.holes.push(h2);
    own(new THREE.ExtrudeGeometry(g, { depth: t - 0.002, bevelEnabled: false, curveSegments: 32 }).translate(0, y0 + t, fz - t + 0.003), dark); } // the door's dark inner edge
  own(new RoundedBoxGeometry(W - 2 * t - 0.01, 0.045, D - 2 * t - 0.02, 3, 0.02).translate(0, y0 + t + 0.0225, cz - 0.004), cream); // the fluffy cushion inside
  for (let k = 0; k < 7; k++) own(new THREE.SphereGeometry(0.03, 10, 8).scale(1.4, 0.45, 1).translate(-W * 0.32 + k * W * 0.105, y0 + t + 0.045, cz + Math.sin(k * 2.1) * D * 0.12), cream); // its fur tufts
  if (!legs) { own(new RoundedBoxGeometry(0.035, 0.11, 0.008, 2, 0.002).translate(-W / 2 + 0.09, y0 + t + ih * 0.66, fz + 0.004), TOP_MAT.wood); own(new THREE.CylinderGeometry(0.0025, 0.0025, 0.006, 8).rotateX(Math.PI / 2).translate(-W / 2 + 0.09, y0 + t + ih * 0.66 + 0.045, fz + 0.009), dark); } // the hanging name tag and its pin
  group.userData.petSpot = new V3(dx, y0 + t + 0.045, cz);
}
const ginghamTex = () => texOnce('gingham', 256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const n = 8, s = w / n; c.fillStyle = 'rgba(120,110,95,0.35)'; for (let i = 0; i < n; i += 2) { c.fillRect(i * s, 0, s, h); c.fillRect(0, i * s, w, s); } });
function dogTentGeo(group, W, D, H) {
  const own = meshIn(group), cz0 = 0, hd = D * 0.78, cz = -D + hd / 2, hw = W / 2, hwall = H * 0.56, ft = 0.035;
  const fab = mats.foam.clone(); const gt = ginghamTex().clone(); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(W / 0.12, H / 0.12); gt.needsUpdate = true; fab.map = gt; fab.roughness = Math.max(0.85, fab.roughness ?? 0.9);
  const white = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.9 }), navy = new THREE.MeshStandardMaterial({ color: 0x24324f, roughness: 0.9 });
  own(new RoundedBoxGeometry(W, 0.02, hd, 2, 0.008).translate(0, 0.01, cz), navy); // the waterproof base
  const gable = (hole) => { const s = new THREE.Shape(); s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, hwall); s.lineTo(0, H); s.lineTo(-hw, hwall); s.closePath(); if (hole) { const dw = W * 0.3, dh = H * 0.62, p = new THREE.Path(); p.moveTo(-dw, 0); p.lineTo(dw, 0); p.lineTo(dw, dh - dw); p.absarc(0, dh - dw, dw, 0, Math.PI, false); p.closePath(); s.holes.push(p); } return s; };
  own(new THREE.ExtrudeGeometry(gable(true), { depth: ft - 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 32 }).translate(0, 0.02, -D + hd - ft + 0.004), white); // the padded white front with its arched door
  own(new THREE.ExtrudeGeometry(gable(false), { depth: 0.012, bevelEnabled: false }).translate(0, 0.02, -D), fab); // the back
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.012, hwall, hd - ft).translate(sx * (hw - 0.006), 0.02 + hwall / 2, -D + (hd - ft) / 2), fab); // the side walls
  const dx = hw, dy = H - hwall, L = Math.hypot(dx, dy) + 0.012, a = Math.atan2(dy, dx);
  for (const sx of [-1, 1]) { const g = new THREE.BoxGeometry(L, 0.014, hd + 0.004); g.translate(sx * L / 2, 0, 0); g.rotateZ(-sx * a); g.translate(0, 0.02 + H - 0.004, cz); own(g, fab); } // the roof's two slopes
  { const lb = new THREE.Shape(); lb.moveTo(-0.02, -0.008); lb.lineTo(0.02, -0.008); lb.lineTo(0.02, 0.008); lb.lineTo(-0.02, 0.008); lb.closePath(); own(new THREE.ExtrudeGeometry(lb, { depth: 0.002, bevelEnabled: false }).translate(0, 0.02 + hwall + (H - hwall) * 0.45, -D + hd + 0.0005), navy); } // the little woven label
  own(new RoundedBoxGeometry(W - 0.04, 0.05, hd - ft - 0.02, 3, 0.022).translate(0, 0.02 + 0.025, -D + (hd - ft) / 2 + 0.005), fab); // the quilted mattress inside
  const br = Math.min(0.075, (D - hd) * 0.55), bl = W * 0.92; own(new THREE.CapsuleGeometry(br, bl - 2 * br, 8, 24).rotateZ(Math.PI / 2).translate(0, br, -D + hd + br * 0.85), fab); // the bolster lying across the doorway
  group.userData.petSpot = new V3(0, 0.07, cz);
}
