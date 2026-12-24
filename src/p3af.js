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
    const c = base.clone().offsetHSL(n === 1 ? 0 : ((i % 4) - 1.5) * 0.02, 0, n === 1 ? 0 : ((i % 3) - 1) * 0.08), m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.25, clearcoat: 0.8, sheen: 0.3 });
    const cy = top - bh / 2; own(lat.clone().translate(x, cy, z), m); own(new THREE.ConeGeometry(br * 0.08, br * 0.12, 12).rotateX(Math.PI).translate(x, cy - bh / 2 - br * 0.04, z), m); own(new THREE.TorusGeometry(br * 0.05, br * 0.025, 6, 12).rotateX(Math.PI / 2).translate(x, cy - bh / 2 - br * 0.11, z), m); // the balloon, its neck and knot
    const y1 = cy - bh / 2 - br * 0.12, p = []; for (let k = 0; k <= 16; k++) { const t = k / 16, w = Math.sin(t * Math.PI * 3) * 0.01 * (1 - t); p.push(new V3(x * (1 - t) + w, y1 * (1 - t) + 0.02 * t, z * (1 - t) + cz * t)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, 0.0012, 5), rib); } // its ribbon down to the hand
  own(new THREE.SphereGeometry(0.008, 10, 8).translate(0, 0.02, cz), rib); // the ribbons tied together
}
NEWK.add('balloon'); NEWGEO.balloon = balloonGeo; DETAIL.balloon = [];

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
  own(new THREE.BoxGeometry(W + 2, 0.02, 3).translate(0, -0.01, 0.2), conc); // the pool deck behind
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
  own(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 32).translate(0, H - 0.02, cz), fm); // the ceiling canopy
  if (S.style === 'line') { const y = H - drop, bl = W, bd = Math.max(0.08, D * 0.3); own(new RoundedBoxGeometry(bl, 0.05, bd, 2, 0.01).translate(0, y, cz), fm); for (const x of [-bl * 0.4, bl * 0.4]) { own(new THREE.CylinderGeometry(0.0008, 0.0008, drop, 6).translate(x, y + drop / 2, cz), fm); } own(new THREE.PlaneGeometry(bl * 0.96, bd * 0.7).rotateX(Math.PI / 2).translate(0, y - 0.026, cz), bulbMat);
    const n = Math.round(bl / 0.03); for (let r = -1; r <= 1; r++) for (let i = 0; i < n; i++) { const x = -bl / 2 + (i + 0.5) * bl / n, L = 0.08 + 0.12 * Math.abs(Math.sin(i * 0.37 + r * 1.3)) + (r === 0 ? 0.1 : 0); own(new THREE.CylinderGeometry(0.0004, 0.0004, L, 4).translate(x, y - 0.025 - L / 2, cz + r * bd * 0.3), cry); own(new THREE.OctahedronGeometry(0.009).scale(0.7, 1.6, 0.7).translate(x, y - 0.03 - L, cz + r * bd * 0.3), cry); } return; } // the bar, its cables, its glowing underside, the prisms
  const top = H - drop, bh = 0.5, yb = top - bh, R = W / 2 - 0.06, n = dv('carms') === '12' ? 12 : 8, V2 = THREE.Vector2;
  own(new THREE.CylinderGeometry(0.006, 0.006, drop, 8).translate(0, top + drop / 2, cz), fm); // the stem (a chain cover) down from the canopy
  own(new THREE.LatheGeometry([[0.0001, bh], [0.02, bh], [0.03, bh - 0.04], [0.016, bh - 0.12], [0.05, bh - 0.22], [0.07, bh - 0.32], [0.05, bh - 0.42], [0.02, bh - 0.46], [0.03, bh - 0.52], [0.012, bh - 0.6], [0.0001, 0]].map(([x, y]) => new V2(x, y)), 32).translate(0, yb, cz), fm); // the turned column
  own(new THREE.SphereGeometry(0.03, 24, 16).translate(0, yb - 0.02, cz), cry); // the crystal ball at its foot
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), P = (r, y) => new V3(sa * r, y, cz + ca * r), ya = yb + 0.3;
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([P(0.06, ya), P(R * 0.35, ya - 0.1), P(R * 0.7, ya - 0.06), P(R, ya + 0.05), P(R, ya + 0.12)]), 32, 0.007, 8), fm); // the arm, out and up
    const tip = P(R, ya + 0.12); own(new THREE.CylinderGeometry(0.045, 0.02, 0.012, 24).translate(tip.x, tip.y, tip.z), cry); own(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 16).translate(tip.x, tip.y + 0.056, tip.z), cand); own(new THREE.SphereGeometry(0.012, 12, 10).scale(1, 1.8, 1).translate(tip.x, tip.y + 0.125, tip.z), bulbMat); // the bobeche, candle sleeve, flame bulb
    for (const k of [-1, 1]) { const d = P(R + 0.035 * 0.7, ya + 0.11).add(new V3(ca * k * 0.03, 0, -sa * k * 0.03)); own(new THREE.OctahedronGeometry(0.01).scale(0.7, 1.7, 0.7).translate(d.x, d.y - 0.03, d.z), cry); } // drops off the bobeche
    const b = (i + 1) / n * Math.PI * 2, Q = new V3(Math.sin(b) * R * 0.85, ya + 0.02, cz + Math.cos(b) * R * 0.85), s0 = P(R * 0.85, ya + 0.02), mid = s0.clone().add(Q).multiplyScalar(0.5); mid.y -= 0.09; own(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(s0, mid, Q), 20, 0.004, 6), cry); // a crystal swag to the next arm
  }
  group.userData.focus = new V3(0, yb + bh / 2, cz);
}
NEWK.add('chand'); NEWGEO.chand = chandGeo; DETAIL.chand = [{ k: 'carms', ko: '팔 수', en: 'Arms', opts: [['8', '8개', '8'], ['12', '12개', '12']], def: '8', apply: true }, DR('cdrop', '천장에서 거리', 'Drop from ceiling', 50, 1500, 120, 10, 'mm')];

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
