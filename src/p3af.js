/* batch: full-face motorcycle helmet, balloons, wine bottle, diving boards, medal podium, chandeliers */
const afCrystal = () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.04, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });

function motoHelmGeo(group) { // a full-face motorcycle helmet fitted to this head: an egg shell down past the chin, the eye port, a smoked visor on side pivots, a chin vent, rubber trim round the port and the neck
  const A = S.A, hh = A.headH, own = meshIn(group), c0 = new V3(0, HEAD_EGG.cy * hh, HEAD_EGG.cz * hh), gap = 0.03;
  const R = { x: 0.40 * hh + gap, up: 0.5 * hh + gap * 0.9, dn: 0.6 * hh + 0.04, f: (0.633 - 0.098) * hh + 0.025, b: (0.358 + 0.098) * hh + gap };
  const at = (ph, th, k = 0) => { const s = Math.sin(th), c = Math.cos(th); return new V3(c0.x + s * Math.sin(ph) * (R.x + k), c0.y + c * ((c > 0 ? R.up : R.dn) + k), c0.z + s * Math.cos(ph) * ((Math.cos(ph) > 0 ? R.f : R.b) + k)); };
  const thY = (y, k = 0) => { const r = (y > c0.y ? R.up : R.dn) + k; return Math.acos(clamp((y - c0.y) / r, -1, 1)); };
  const ym = c0.y + (-0.02) * hh, hy = 0.18 * hh, pu = 0.95, inPort = (ph, y, su = 1, sv = 1) => Math.abs(ph / (pu * su)) ** 4 + Math.abs((y - ym) / (hy * sv)) ** 4 < 1; // the eye port: a rounded oblong from the brow to under the nose
  const thEnd = thY(c0.y - 0.62 * hh), nU = 240, nV = 110;
  const pe = (ph, y) => Math.abs(ph / pu) ** 4 + Math.abs((y - ym) / hy) ** 4;
  const sheet = (k, mat) => { const W1 = nV + 1, P = [], inn = [], pos = [], idx = []; // a grid over the egg; the vertices just inside the port slid out onto its edge, so the opening's outline is smooth, then the quads inside it dropped
    for (let j = 0; j <= nU; j++) { const ph = -Math.PI + (j / nU) * Math.PI * 2; for (let i = 0; i <= nV; i++) { const y = at(ph, (i / nV) * thEnd, k).y; P.push([ph, y]); inn.push(pe(ph, y) < 1); } }
    const snapped = inn.map((v, n) => { if (!v) return false; const j = Math.floor(n / W1), i = n % W1; return [[j - 1, i], [j + 1, i], [j, i - 1], [j, i + 1]].some(([jj, ii]) => jj >= 0 && jj <= nU && ii >= 0 && ii <= nV && !inn[jj * W1 + ii]); });
    P.forEach((q, n) => { if (snapped[n]) { const f = pe(q[0], q[1]) ** -0.25; q[0] *= f; q[1] = ym + (q[1] - ym) * f; } const ii = n % W1, p = ii === 0 ? at(0, 0, k) : at(q[0], thY(q[1], k), k); pos.push(p.x, p.y, p.z); });
    for (let j = 0; j < nU; j++) for (let i = 0; i < nV; i++) { const a = j * W1 + i, b = (j + 1) * W1 + i, v = [a, a + 1, b, b + 1]; if (v.every((n) => inn[n]) ) continue; const cph = v.reduce((t, n) => t + P[n][0], 0) / 4, cy = v.reduce((t, n) => t + P[n][1], 0) / 4; if (v.some((n) => inn[n]) && pe(cph, cy) < 0.999) continue; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, mat); };
  sheet(0, Object.assign(mats.foam.clone(), { side: THREE.DoubleSide })); // the shell
  sheet(-0.024, new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.95, side: THREE.DoubleSide })); // the liner inside
  const rub = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.7 });
  const port = []; for (let i = 0; i < 96; i++) { const s = (i / 96) * Math.PI * 2, cs = Math.cos(s), sn = Math.sin(s), ph = Math.sign(cs) * Math.abs(cs) ** 0.5 * pu, y = ym + Math.sign(sn) * Math.abs(sn) ** 0.5 * hy; port.push(at(ph, thY(y), -0.004)); }
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(port, true), 160, 0.006, 8, true), rub); // the port's rubber seal
  const neck = []; for (let i = 0; i < 96; i++) neck.push(at(-Math.PI + (i / 96) * Math.PI * 2, thEnd, -0.012)); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neck, true), 160, 0.012, 10, true), rub); // the padded neck roll
  { const pos = [], idx = [], k = 0.006, nS = 96, nR = 14, su = 1.2, sv = 1.22, yc = ym + hy * 0.06; // the smoked visor: a fan of rings out to a rounded oblong a little bigger than the port, so its edge is smooth
    for (let i = 0; i < nS; i++) { const sA = (i / nS) * Math.PI * 2, cs = Math.cos(sA), sn = Math.sin(sA); for (let j = 0; j <= nR; j++) { const u = j / nR, ph = Math.sign(cs) * Math.abs(cs) ** 0.5 * pu * su * u, y = yc + Math.sign(sn) * Math.abs(sn) ** 0.5 * hy * sv * u, p = at(ph, thY(y, k), k); pos.push(p.x, p.y, p.z); } }
    for (let i = 0; i < nS; i++) for (let j = 0; j < nR; j++) { const a = i * (nR + 1) + j, b = ((i + 1) % nS) * (nR + 1) + j; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, new THREE.MeshPhysicalMaterial({ color: 0x2a2e33, transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })).renderOrder = 3;
    const ed = []; for (let i = 0; i < nS; i++) { const o = (i * (nR + 1) + nR) * 3; ed.push(new V3(pos[o], pos[o + 1], pos[o + 2])); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ed, true), 160, 0.0025, 6, true), rub); } 
  const onSkin = (geo, ph, y, k, mat) => { const p = at(ph, thY(y, k), k), n = at(ph, thY(y, k), k + 0.01).sub(p).normalize(); geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), n)); return own(geo.translate(p.x, p.y, p.z), mat); }; // a part laid flat on the shell, facing out
  for (const s of [-1, 1]) { const ph = s * (pu * 1.2 + 0.08); onSkin(new THREE.CylinderGeometry(0.014, 0.014, 0.005, 28).rotateX(Math.PI / 2), ph, ym + hy * 0.06, 0.0045, rub); } // the visor pivots, at the ends of the visor
  onSkin(new THREE.CircleGeometry(0.02, 28).scale(1.3, 0.55, 1), 0, c0.y - 0.42 * hh, 0.0015, rub); for (let k = -2; k <= 2; k++) onSkin(new THREE.PlaneGeometry(0.004, 0.006), k * 0.07, c0.y - 0.42 * hh, 0.0025, mats.foam); // the chin vent and its slots
  onSkin(new THREE.CircleGeometry(0.012, 24).scale(1.6, 0.6, 1), 0, ym + hy + 0.035, 0.0015, rub); // the brow vent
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
  const own = meshIn(group), bw = W / 3, hs = [H * 0.68, H, H * 0.46], nums = ['2', '1', '3'];
  for (let i = 0; i < 3; i++) { const x = -W / 2 + bw * (i + 0.5), h = hs[i]; kit(group, mats.foam).box(bw - 0.004, h, D, x, h / 2, -D / 2, 0, 0.006);
    own(new THREE.PlaneGeometry(bw * 0.5, Math.min(h * 0.7, bw * 0.5)).translate(x, h * 0.5, 0.0012), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: texOnce('podN' + nums[i], 256, 256, (c, w, hh) => { c.clearRect(0, 0, w, hh); c.fillStyle = '#ffffff'; c.font = 'bold 220px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nums[i], w / 2, hh / 2 + 10); }) })); }
  group.userData.standOn = { y: H + 0.002, z: -D / 2, x: 0 };
}
NEWK.add('mpodium'); NEWGEO.mpodium = mpodiumGeo; DETAIL.mpodium = [];

function chandGeo(group, W, D, H) { // a chandelier hung from the ceiling: classic (a turned column, curved arms out to candle lights with glass bobeches, crystal drops and swags) or linear (a long bar hung on two cables, rows of crystal prisms under it)
  const own = meshIn(group), fm = frameMatOf(dv('fmat'), mats.foam), cz = -D / 2, cry = afCrystal(), cand = new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.5 });
  const drop = clamp((+dv('cdrop') || 700) / 1000, 0.2, H - 0.8);
  own(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 32).translate(0, H - 0.02, cz), fm); // the ceiling canopy
  if (S.style === 'line') { const y = H - drop, bl = W, bd = Math.max(0.08, D * 0.3); own(new RoundedBoxGeometry(bl, 0.05, bd, 2, 0.01).translate(0, y, cz), fm); for (const x of [-bl * 0.4, bl * 0.4]) { own(new THREE.CylinderGeometry(0.0008, 0.0008, drop, 6).translate(x, y + drop / 2, cz), fm); } own(new THREE.PlaneGeometry(bl * 0.96, bd * 0.7).rotateX(Math.PI / 2).translate(0, y - 0.026, cz), bulbMat);
    const n = Math.round(bl / 0.03); for (let r = -1; r <= 1; r++) for (let i = 0; i < n; i++) { const x = -bl / 2 + (i + 0.5) * bl / n, L = 0.08 + 0.12 * Math.abs(Math.sin(i * 0.37 + r * 1.3)) + (r === 0 ? 0.1 : 0); own(new THREE.CylinderGeometry(0.0004, 0.0004, L, 4).translate(x, y - 0.025 - L / 2, cz + r * bd * 0.3), cry); own(new THREE.OctahedronGeometry(0.009).scale(0.7, 1.6, 0.7).translate(x, y - 0.03 - L, cz + r * bd * 0.3), cry); } return; } // the bar, its cables, its glowing underside, the prisms
  const top = H - drop, bh = 0.62, yb = top - bh, R = W / 2 - 0.06, n = dv('carms') === '12' ? 12 : 8, V2 = THREE.Vector2;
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
NEWK.add('chand'); NEWGEO.chand = chandGeo; DETAIL.chand = [{ k: 'carms', ko: '팔 수', en: 'Arms', opts: [['8', '8개', '8'], ['12', '12개', '12']], def: '8', apply: true }, DR('cdrop', '천장에서 거리', 'Drop from ceiling', 200, 1500, 700, 10, 'mm')];
