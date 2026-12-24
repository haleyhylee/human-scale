/* batch: full-face motorcycle helmet, balloons, wine bottle, diving boards, medal podium, chandeliers */
const afCrystal = () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.04, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });

function motoFace(own, A, hh, c0, gap, yBrow) { // a full-face helmet's front, on the plain helmet's shell: the chin bar wrapping round in front of the jaw with a vent, and the smoked visor from the brow down to it, on pivots at the sides
  const R = { x: 0.40 * hh + gap + 0.004, f: (0.633 - 0.098) * hh + 0.03, up: 0.5 * hh + gap, dn: 0.62 * hh + 0.03 };
  const at = (a, y, k = 0) => { const ry = (y > c0.y ? R.up : R.dn) + k, cy = clamp((y - c0.y) / ry, -0.999, 0.999), s = Math.sqrt(1 - cy * cy); return new V3(c0.x + Math.sin(a) * s * (R.x + k), y, c0.z + Math.cos(a) * s * (Math.cos(a) > 0 ? R.f + k : R.x + k)); };
  const patch = (a0, a1, y0, y1, k, mat, nA = 64, nY = 20) => { const pos = [], idx = []; for (let j = 0; j <= nA; j++) for (let i = 0; i <= nY; i++) { const p = at(a0 + (j / nA) * (a1 - a0), y0 + (i / nY) * (y1 - y0), k); pos.push(p.x, p.y, p.z); } for (let j = 0; j < nA; j++) for (let i = 0; i < nY; i++) { const a = j * (nY + 1) + i, b = a + nY + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return own(g, mat); };
  const edge = (a0, a1, y, k, r, m) => own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 33 }, (_, i) => at(a0 + (i / 32) * (a1 - a0), y, k))), 64, r, 8), m);
  const shell = Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }), rub = mats.tire, liner = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.95, side: THREE.DoubleSide });
  const yb = c0.y - 0.6 * hh, yt = c0.y - 0.27 * hh, aw = 1.45; // the chin bar: under the chin to just below the nose
  patch(-aw, aw, yb, yt, 0, shell); patch(-aw, aw, yb, yt, -0.02, liner); edge(-aw, aw, yt, -0.008, 0.011, rub); edge(-aw, aw, yb, -0.008, 0.011, rub);
  { const p = at(0, (yb + yt) / 2, 0.001), g = new THREE.CircleGeometry(0.016, 24).scale(1.5, 0.6, 1); own(g.translate(p.x, p.y, p.z + 0.0005), rub); for (let k = -2; k <= 2; k++) own(new THREE.PlaneGeometry(0.003, 0.007).translate(p.x + k * 0.008, p.y, p.z + 0.0012), shell); } // the chin vent
  const vy0 = yt - 0.004, vy1 = yBrow + 0.03, va = 1.32, vm = new THREE.MeshPhysicalMaterial({ color: 0x2a2e33, transparent: true, opacity: 0.5, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  patch(-va, va, vy0, vy1, 0.006, vm).renderOrder = 3; edge(-va, va, vy1, 0.006, 0.003, rub); for (const s of [-1, 1]) own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => at(s * va, vy0 + (i / 8) * (vy1 - vy0), 0.006))), 16, 0.003, 6), rub); // the visor and its edge
  for (const s of [-1, 1]) { const p = at(s * 1.42, (vy0 + vy1) / 2 + 0.01, 0.007), n = new V3(Math.sin(s * 1.42), 0, Math.cos(s * 1.42)); own(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 24).rotateX(Math.PI / 2).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), n)).translate(p.x, p.y, p.z), rub); } // the pivots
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

function gymPadGeo(w, h, d, side = 0) { // an upholstered gym pad: well-rounded edges and a face that swells in the middle, like foam under vinyl, not a box. The thinnest side is its thickness; side 0 swells both faces, +1 only the face toward +axis
  const dims = [w, h, d], ax = dims.indexOf(Math.min(w, h, d)), t = dims[ax], r = Math.min(t * 0.46, 0.045, Math.min(...dims.filter((_, i) => i !== ax)) * 0.3), g = new RoundedBoxGeometry(w, h, d, 6, r), p = g.attributes.position, o = [0, 1, 2].filter((i) => i !== ax), b = t * 0.32;
  for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], c = v[ax], sg = Math.sign(c); if (!sg || (side && sg !== side)) continue; const f = o.reduce((m, k) => m * Math.max(0, 1 - Math.abs(2 * v[k] / dims[k]) ** 3), 1); v[ax] = c + sg * b * f * Math.min(1, Math.abs(c) / (t / 2)); p.setXYZ(i, v[0], v[1], v[2]); }
  g.computeVertexNormals(); return g;
}
