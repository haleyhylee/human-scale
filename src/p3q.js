
/* ---------- batch Q: eyeshadow palettes, swim rings, a terrace railing, two salon chairs, a cosmetics carton ---------- */
/* an eyeshadow palette (the cushion compact's frame: round or square, the lid hinged at the back): pans of pressed powder in a grid, the lid
   clear (the shades seen through it) or solid with a mirror inside */
const SHADES = [0xe9c6b1, 0xd6a088, 0xb87a5f, 0x8b5543, 0x5c3529, 0xcf9e72, 0xe7b9a3, 0xa9675a, 0x7e4c40, 0xf1dccb, 0xb68c79, 0x6c4036];
const shadowGrid = (n, W, D) => { const g = { 1: [1, 1], 2: [2, 1], 4: [2, 2], 6: [3, 2], 9: [3, 3], 10: [5, 2], 12: [4, 3] }[n] || [2, 2]; return W >= D ? g : [g[1], g[0]]; }; // columns along the longer side
function shadowGeo(group, W, D, H) {
  const own = meshIn(group), sq = dv('form') === 'cube', bh = H * 0.6, lh = H - bh, cm = propMat(), clear = dv('slid') === 'clear', n = +(dv('pans') ?? 4), rc = Math.max(0.0003, (+(dv('rad') ?? 3)) / 1000); // rc: the edge radius as set
  const body = (w, d, h, r) => { const e = Math.min(r, h / 2 - 0.0003, Math.min(w, d) / 2 - 0.0005); return sq ? new RoundedBoxGeometry(w, h, d, 4, Math.max(0.0002, e)).translate(0, h / 2, -d / 2) : stadiumPlate(w, d, h, Math.max(0.0001, e)).applyMatrix4(ON_DECK); };
  own(body(W, D, bh, rc), cm);
  const [cx, cy] = shadowGrid(n, W, D), m = 0.006, gap = 0.003, cw = (W - 2 * m - gap * (cx - 1)) / cx, cd = (D - 2 * m - gap * (cy - 1)) / cy, tin = new THREE.MeshStandardMaterial({ color: 0xbfc3c8, roughness: 0.35, metalness: 0.8 });
  const round = !sq || n === 1; let i = 0;
  for (let b = 0; b < cy; b++) for (let a = 0; a < cx; a++, i++) {
    const x = -W / 2 + m + cw / 2 + a * (cw + gap), z = -m - cd / 2 - b * (cd + gap), sh = new THREE.MeshStandardMaterial({ color: SHADES[(i * 5) % SHADES.length], roughness: i % 3 === 2 ? 0.35 : 0.9, metalness: i % 3 === 2 ? 0.25 : 0 }); // every third one shimmering
    if (round) { const r = Math.min(cw, cd) / 2; own(new THREE.CylinderGeometry(r, r, 0.0035, 40).translate(x, bh - 0.0012, z), tin); own(new THREE.CylinderGeometry(r - 0.0012, r - 0.0012, 0.0012, 40).translate(x, bh + 0.0011, z), sh); } // a round tin pressed into the base, the powder in it
    else { own(new RoundedBoxGeometry(cw, 0.0035, cd, 2, 0.0012).translate(x, bh - 0.0012, z), tin); own(new RoundedBoxGeometry(cw - 0.0024, 0.0012, cd - 0.0024, 2, 0.0005).translate(x, bh + 0.0011, z), sh); }
  }
  const lid = new THREE.Group(); lid.position.set(0, bh, -D + 0.004); group.add(lid); const ol = meshIn(lid);
  if (clear) { const g = new THREE.MeshPhysicalMaterial({ color: 0xf6f8fa, roughness: 0.04, transmission: 0.9, transparent: true, opacity: 0.32, clearcoat: 1, depthWrite: false }); ol(body(W * 1.005, D * 1.005, lh, rc).translate(0, 0, D - 0.004 + D * 0.0025), g); } // clear acrylic: the shades show through
  else { ol(body(W * 1.005, D * 1.005, lh, rc).translate(0, 0, D - 0.004 + D * 0.0025), cm); ol(body(W * 0.84, D * 0.84, 0.0012, 0.002).translate(0, -0.0007, D - 0.004 - D * 0.08), mats.metal); { const mp = mirrorPane(W * 0.84 - 0.002, D * 0.84 - 0.002, !sq, 0.002); mp.position.set(0, -0.0009, 0.5 * D - 0.004); lid.add(mp); } /* the mirror's glass: the face shows in it */ topDecal(lid, 'cosm', W * 0.86, D * 0.86, lh, D - 0.004 + D * 0.0025 - D / 2, !sq); } // solid, a mirror inside, your image on top
  group.userData.door = { g: lid, max: deg(100), axis: 'x', sign: -1, hinge: new V3(0, bh, -D + 0.004), auto: true };
}
DETAIL.cushion.push({ k: 'pans', ko: '구수', en: 'Pans', opts: [[1, '1구', '1'], [2, '2구', '2'], [4, '4구', '4'], [6, '6구', '6'], [9, '9구', '9'], [10, '10구', '10'], [12, '12구', '12']], def: 4, apply: true, show: () => S.style === 'shadow' },
  { k: 'slid', ko: '커버', en: 'Lid', opts: [['clear', '투명', 'Clear'], ['solid', '솔리드 (거울)', 'Solid (mirror)']], def: 'solid', apply: true, show: () => S.style === 'shadow' });

/* a swim ring or a lifebuoy, stood up in front of the body in both hands: the tube in coloured and white bands; the buoy with a grab line round it */
function swimringGeo(group, W, D, H) {
  if (S.style === 'hula') { const own = meshIn(group), r = D / 2, R = W / 2 - r, wh = new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.3 }), n = 12; for (let i = 0; i < n; i++) own(new THREE.TorusGeometry(R, r, 12, 16, (Math.PI * 2) / n + 0.002).rotateZ((i * Math.PI * 2) / n).translate(0, H / 2, -D / 2), i % 3 === 2 ? wh : mats.foam); return; } // a hula hoop: a thin tube, taped in bands
  const own = meshIn(group), r = D / 2, R = W / 2 - r, buoy = S.style === 'buoy', k = buoy ? 4 : 8, wh = new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: buoy ? 0.7 : 0.25 }), cm = buoy ? mats.foam : Object.assign(mats.foam.clone(), { roughness: 0.25 });
  for (let i = 0; i < k; i++) own(new THREE.TorusGeometry(R, r, 20, 24, (Math.PI * 2) / k + 0.002).rotateZ((i * Math.PI * 2) / k).translate(0, H / 2, -D / 2), i % 2 ? wh : cm); // the bands
  if (buoy) { const line = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.85 }), Rl = R + r + 0.008; own(new THREE.TorusGeometry(Rl, 0.006, 8, 96).translate(0, H / 2, -D / 2), line); // the grab line, held off the tube by four straps
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; own(new THREE.TorusGeometry(r + 0.004, 0.005, 6, 24).rotateX(Math.PI / 2).rotateY(Math.PI / 2).rotateZ(a).translate(R * Math.cos(a), H / 2 + R * Math.sin(a), -D / 2), line); } }
  else own(new THREE.CylinderGeometry(0.009, 0.009, 0.02, 12).rotateX(Math.PI / 2).translate(0, H / 2 + R + r * 0.55, -D / 2 + r * 0.8), wh); // the valve
}

/* a terrace (balcony) railing: posts at the ends and about every 1.2 m, a top rail to lean on, glass panels or upright bars between; the
   hand on the top rail */
function railGeo(group, W, D, H) {
  const own = meshIn(group), st = dv('rstyle') || 'glass', pm = propMat(), n = Math.max(1, Math.round(W / 1.2)), pw = 0.05, rw = Math.min(D, 0.07), cz = -D / 2, wood = dv('rtop') === 'wood';
  for (let i = 0; i <= n; i++) { const x = -W / 2 + pw / 2 + ((W - pw) * i) / n; own(new RoundedBoxGeometry(pw, H - 0.04, pw, 2, 0.004).translate(x, (H - 0.04) / 2, cz), pm); own(new THREE.BoxGeometry(pw + 0.04, 0.008, Math.max(D, pw + 0.04)).translate(x, 0.004, cz), pm); } // posts on base plates
  own(new RoundedBoxGeometry(W, 0.045, rw, 3, 0.012).translate(0, H - 0.0225, cz), wood ? new THREE.MeshStandardMaterial({ color: 0x9c6b43, roughness: 0.7 }) : pm); // the top rail
  own(new RoundedBoxGeometry(W - 0.02, 0.03, 0.03, 2, 0.006).translate(0, 0.1, cz), pm); // the bottom rail
  const y0 = 0.115, y1 = H - 0.045;
  for (let i = 0; i < n; i++) { const x0 = -W / 2 + pw + ((W - pw) * i) / n, x1 = -W / 2 + ((W - pw) * (i + 1)) / n, w = x1 - x0;
    if (st === 'glass') { own(new THREE.BoxGeometry(w - 0.01, y1 - y0 - 0.01, 0.012).translate((x0 + x1) / 2, (y0 + y1) / 2, cz), new THREE.MeshPhysicalMaterial({ color: 0xdfeef0, roughness: 0.05, transparent: true, opacity: 0.3, clearcoat: 1, depthWrite: false })); for (const x of [x0 + 0.012, x1 - 0.012]) for (const y of [y0 + 0.12, y1 - 0.12]) own(new THREE.CylinderGeometry(0.01, 0.01, 0.03, 12).rotateX(Math.PI / 2).translate(x, y, cz), mats.metal); } // a toughened glass panel on clamps
    else { const m = Math.max(1, Math.ceil(w / 0.11)); for (let j = 1; j < m; j++) own(new THREE.CylinderGeometry(0.009, 0.009, y1 - y0, 10).translate(x0 + (w * j) / m, (y0 + y1) / 2, cz), pm); } // upright bars, gaps under 100 mm
  }
  group.userData.ctrlPt = new V3(0, H - 0.0225, cz); // the top rail, where the hands rest
}
DETAIL.rail = [{ k: 'rstyle', ko: '난간 형태', en: 'Infill', opts: [['glass', '강화유리', 'Glass'], ['bar', '세로 살', 'Upright bars']], def: 'glass', apply: true }, { k: 'rtop', ko: '손잡이 재질', en: 'Top rail material', opts: [['plain', '제품 색', 'Product colour'], ['wood', '나무', 'Wood']], def: 'plain', apply: true }, MAT_ROW];

/* a cosmetics carton: a small folding box with tuck flaps at the top and the bottom; your image on its front */
function cartonGeo(group, W, D, H) {
  const own = meshIn(group), m = Object.assign(mats.foam.clone(), { roughness: 0.55 }), seam = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.8, transparent: true, opacity: 0.22 });
  own(new RoundedBoxGeometry(W, H, D, 2, 0.0006).translate(0, H / 2, -D / 2), m);
  for (const y of [H - 0.0008, 0.0008]) own(new THREE.BoxGeometry(W + 0.0004, 0.0005, 0.0005).translate(0, y, -0.0002), seam); // the tuck flaps' folds at the front edge
  own(new THREE.BoxGeometry(0.0005, H * 0.998, 0.0005).translate(W / 2 - 0.0002, H / 2, -D + 0.004), seam); // the glue flap down one back corner
  frontDecal(group, 'cosm', W - 0.0004, H - 0.0004, H / 2, 0); // edge to edge: an image fills the whole front
}

/* a shampoo unit (salon): a long padded seat and leg rest, the back laid back at the set angle, the neck on the rest at the bowl's lip, the
   head back over a white bowl with its spray behind; the person lies back on it in use */
const shampooLay = () => { const k = 1, top = 0.5, zb = -Math.min(0.98, S.d / 1000 * 0.56), a = deg(clamp(+(dv('srec') ?? 42), 25, 60)); return { zb, a, t: 0, top, kn: 0, k }; };
function shampooGeo(group, W, D, H) {
  const L = shampooLay(), A = S.A && S.A.H ? S.A : null; L.Lb = Math.max(0.4, (A ? lieHeadS(A, lieHipOff(A, 0.1)) : 0.7) - 0.19 * (A ? A.H / 1.65 : 1)); // the rest stops at the neck, the head beyond it over the bowl
  const own = meshIn(group), cm = propMat(), M = gMats(), pad = Object.assign(mats.foam.clone(), { roughness: 0.6 }), sw = Math.min(W, 0.6) - 0.04, r = new V3(0, Math.sin(L.a), -Math.cos(L.a)), nrm = new V3(0, Math.cos(L.a), Math.sin(L.a)), P0 = new V3(0, L.top, L.zb);
  own(new RoundedBoxGeometry(sw, 0.09, -L.zb, 3, 0.03).translate(0, L.top - 0.045, L.zb / 2), pad); // the seat and leg rest in one long cushion
  own(new RoundedBoxGeometry(sw - 0.06, L.top - 0.09, -L.zb - 0.2, 2, 0.02).translate(0, (L.top - 0.09) / 2, L.zb / 2 - 0.05), cm); // the base under it
  const b0 = P0.clone().addScaledVector(nrm, -0.04), b1 = b0.clone().addScaledVector(r, L.Lb); own(boxAt(sw, 0, 0.08, b0, b1, 0.03), pad); // the back, its face on the line from the hinge
  for (const s of [-1, 1]) { const x = s * (sw / 2 + 0.02); own(new RoundedBoxGeometry(0.06, 0.05, 0.5, 2, 0.02).translate(x, L.top + 0.17, L.zb + 0.12), cm); own(boxAt(0.05, 0, 0.05, new V3(x, L.top - 0.05, L.zb + 0.25), new V3(x, L.top + 0.15, L.zb + 0.25), 0.015), cm); own(boxAt(0.05, 0, 0.05, new V3(x, L.top - 0.05, L.zb - 0.05), new V3(x, L.top + 0.15, L.zb - 0.05), 0.015), cm); } // arms on their posts
  const lip = P0.clone().addScaledVector(r, L.Lb + 0.03), bw = 0.23, bc = lip.clone().addScaledVector(new V3(0, 0, -1), bw - 0.01), ry = lip.y - 0.005; // the bowl's near lip just past the rest, its rim a little higher
  const bowl = new THREE.LatheGeometry([new THREE.Vector2(0, -0.17), new THREE.Vector2(bw * 0.55, -0.165), new THREE.Vector2(bw * 0.86, -0.12), new THREE.Vector2(bw, -0.02), new THREE.Vector2(bw + 0.012, 0), new THREE.Vector2(bw + 0.012, 0.012), new THREE.Vector2(bw - 0.008, 0.012), new THREE.Vector2(bw - 0.02, -0.02), new THREE.Vector2(bw * 0.84, -0.11), new THREE.Vector2(bw * 0.53, -0.152), new THREE.Vector2(0, -0.157)], 48).scale(1.1, 1, 1).translate(0, ry, bc.z), ceram = new THREE.MeshStandardMaterial({ color: 0xf5f4f0, roughness: 0.25, side: THREE.DoubleSide });
  own(bowl, ceram); own(new RoundedBoxGeometry(0.14, 0.035, 0.07, 2, 0.015).translate(0, ry + 0.012, bc.z + bw - 0.01), M.dark); // the bowl; the neck pad on its near lip
  own(new RoundedBoxGeometry(0.34, ry - 0.16, 0.3, 2, 0.03).translate(0, (ry - 0.16) / 2, bc.z), cm); // the pedestal under the bowl
  const fz = bc.z - bw - 0.02; own(new THREE.CylinderGeometry(0.012, 0.014, 0.18, 16).translate(0.04, ry + 0.09, fz), mats.metal); own(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 12).rotateX(Math.PI / 2).translate(0.04, ry + 0.17, fz + 0.07), mats.metal); // the spout
  own(new THREE.CylinderGeometry(0.016, 0.013, 0.12, 16).translate(-0.08, ry + 0.06, fz), mats.metal); own(new RoundedBoxGeometry(0.04, 0.012, 0.025, 2, 0.004).translate(0.04, ry + 0.184, fz - 0.005), mats.metal); // the hand spray in its holder; the lever
}
DETAIL.shampoo = [{ ...DR('srec', '등받이 기울기 (바닥 기준)', 'Back recline (° from level)', 25, 60, 42, 1, '°'), apply: true }, MAT_ROW];

/* a salon styling chair: a round chrome base, a hydraulic column with its pump pedal, a padded seat with arms and a low back, a footrest bar
   in front; H is the seat's top, raised and lowered by the pump (the feet on the footrest once the seat is up) */
const SALON = { foot: 0.38 }; // how far under the seat the footrest sits
const salonHipZ = () => Math.max(-S.d / 1000 * 0.55 - 0.06, -S.d / 1000 * 0.55 + 0.31 - (S.A ? S.A.thigh / S.scale : 1)) * S.scale; // where the hips sit (holder z): back in the seat, or (short thighs) far enough forward that the knees clear the cushion's front
const salonFront = () => (-S.d / 1000 * 0.55 + 0.24) * S.scale; // the cushion's front edge (holder z)
const salonSit = () => S.source === 'box' && S.look === 'salon' && S.mode === 'use' && !carried() && S.place === 'floor';
function salonGeo(group, W, D, H) {
  const own = meshIn(group), cm = propMat(), pad = Object.assign(mats.foam.clone(), { roughness: 0.6 }), ch = new THREE.MeshStandardMaterial({ color: 0xd5d8dc, roughness: 0.15, metalness: 0.95 }), cz = -D * 0.55, st = 0.1;
  own(new THREE.CylinderGeometry(0.29, 0.3, 0.03, 48).translate(0, 0.015, cz), ch); own(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 32).translate(0, 0.07, cz), ch); // the base
  const top = H - st - 0.05; own(new THREE.CylinderGeometry(0.045, 0.045, Math.max(0.02, top - 0.11), 24).translate(0, 0.11 + (top - 0.11) / 2, cz), ch); // the column
  { const dx = 0.735, dz = 0.678, at = (r, y) => new V3(dx * r, y, cz + dz * r); own(boxAt(0.014, 0, 0.014, at(0.05, 0.06), at(0.165, 0.062), 0.003), ch); const p = at(0.205, 0.068); own(new RoundedBoxGeometry(0.09, 0.012, 0.045, 2, 0.004).rotateZ(0.18).rotateY(-Math.atan2(dz, dx)).translate(p.x, p.y, p.z), ch); } // the pump pedal: an arm out of the base's collar to the foot plate
  own(new RoundedBoxGeometry(W - 0.12, 0.05, 0.46, 2, 0.015).translate(0, top + 0.025, cz), cm); // the seat pan
  own(new RoundedBoxGeometry(W - 0.14, st, 0.46, 3, 0.04).translate(0, top + 0.05 + st / 2, cz + 0.01), pad); // the cushion, its top at H
  own(new RoundedBoxGeometry(W - 0.14, 0.42, 0.1, 3, 0.04).rotateX(-0.12).translate(0, H + 0.26, cz - 0.27), pad); own(boxAt(0.06, 0, 0.03, new V3(0, top + 0.03, cz - 0.24), new V3(0, H + 0.1, cz - 0.29), 0.01), cm); // the back on its stem
  for (const s of [-1, 1]) { const x = s * (W / 2 - 0.04); own(new RoundedBoxGeometry(0.07, 0.06, 0.42, 2, 0.025).translate(x, H + 0.2, cz + 0.02), pad); own(boxAt(0.06, 0, 0.3, new V3(x, top + 0.02, cz + 0.02), new V3(x, H + 0.17, cz + 0.02), 0.02), cm); } // the arms
  const fy = Math.max(0.12, H - SALON.foot), fz = cz + 0.42; own(boxAt(0.03, 0, 0.03, new V3(0, top, cz + 0.16), new V3(0, fy, fz - 0.04), 0.01), ch); own(new RoundedBoxGeometry(Math.min(0.44, W - 0.12), 0.02, 0.1, 2, 0.006).translate(0, fy, fz), ch); // the footrest on its arm
  { const mz = cz + 1.25, mw = 0.7, mg = new THREE.Group(); mg.position.set(0, 0, mz); mg.rotation.y = Math.PI; group.add(mg); const M = meshIn(mg), dk = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 }); /* the station's full-length mirror on the floor in front of the chair, facing the seat, a shelf under the glass for the tools */
    M(new RoundedBoxGeometry(mw + 0.06, 1.95, 0.04, 2, 0.008).translate(0, 0.975, -0.02), dk); // its backing panel
    const gl = planarMirror(new THREE.PlaneGeometry(mw - 0.04, 1.35).translate(0, 1.3, 0.0015)); gl.userData.own = true; mg.add(gl); // you, in it
    M(new RoundedBoxGeometry(mw + 0.06, 0.03, 0.2, 2, 0.008).translate(0, 0.58, 0.1), dk); // the shelf
    M(new RoundedBoxGeometry(mw + 0.14, 0.04, 0.3, 2, 0.01).translate(0, 0.02, 0.1), dk); } // its foot
}
DETAIL.salon = [MAT_ROW];

for (const k of ['swimring', 'rail', 'carton', 'shampoo', 'salon']) NEWK.add(k);
Object.assign(NEWGEO, { swimring: swimringGeo, rail: railGeo, carton: cartonGeo, shampoo: shampooGeo, salon: salonGeo });

/* ---------- batch R: a table-order tablet (the kind on every Korean BBQ table) and a restaurant pager ---------- */
/* the menu on the order tablet: a dark screen with the shop's tabs down the left, dishes in a grid with prices, the staff-call button at the top
   and the order button with the basket at the bottom right */
let ORDER_TEX = null;
function orderTex() {
  if (ORDER_TEX) return ORDER_TEX;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'), F = 'Pretendard, Inter, "Noto Sans KR", sans-serif';
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  g.fillStyle = '#16181c'; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = '#1f2227'; g.fillRect(0, 0, 190, 640); // the tabs
  const tabs = ['고기', '식사', '찌개', '주류', '음료'];
  tabs.forEach((t, i) => { if (!i) { g.fillStyle = '#e0561a'; rr(14, 96 + i * 92, 162, 72, 14); g.fill(); } g.fillStyle = i ? '#9aa0a8' : '#ffffff'; g.font = `600 34px ${F}`; g.textAlign = 'center'; g.fillText(t, 95, 144 + i * 92); });
  g.fillStyle = '#ffffff'; g.font = `700 30px ${F}`; g.textAlign = 'center'; g.fillText('MENU', 95, 58);
  g.textAlign = 'left'; g.font = `700 38px ${F}`; g.fillText('고기', 220, 62);
  g.strokeStyle = '#e0561a'; g.lineWidth = 3; rr(800, 22, 196, 56, 28); g.stroke(); g.fillStyle = '#e0561a'; g.font = `600 28px ${F}`; g.textAlign = 'center'; g.fillText('직원 호출', 898, 60);
  const dish = [['삼겹살 200g', '15,000', '#b9513f', '#e8b7a3'], ['목살 200g', '15,000', '#9e4a3b', '#d79a85'], ['항정살 150g', '17,000', '#c46a58', '#f0c9b8'], ['양념갈비 250g', '19,000', '#7a3a26', '#b5643f'], ['차돌박이 150g', '16,000', '#c25a52', '#f3d6cf'], ['모둠 한 판', '42,000', '#8c4632', '#d9a07f']];
  dish.forEach(([n, p, a, b], i) => { const x = 220 + (i % 3) * 266, y = 96 + Math.floor(i / 3) * 228;
    g.fillStyle = '#23262c'; rr(x, y, 246, 210, 16); g.fill();
    const lg = g.createLinearGradient(x, y, x + 246, y + 120); lg.addColorStop(0, a); lg.addColorStop(1, b); g.fillStyle = lg; rr(x + 10, y + 10, 226, 112, 10); g.fill(); // the picture
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + 30 + k * 60, y + 30); g.quadraticCurveTo(x + 60 + k * 60, y + 70, x + 40 + k * 60, y + 110); g.stroke(); } // fat marbling
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = `600 27px ${F}`; g.fillText(n, x + 14, y + 160); g.fillStyle = '#c7ccd3'; g.font = `500 25px ${F}`; g.fillText(`${p}원`, x + 14, y + 194); });
  g.fillStyle = '#1f2227'; g.fillRect(190, 560, 834, 80);
  g.fillStyle = '#c7ccd3'; g.font = `500 26px ${F}`; g.textAlign = 'left'; g.fillText('장바구니 2개 · 30,000원', 220, 610);
  g.fillStyle = '#e0561a'; rr(770, 572, 230, 58, 29); g.fill(); g.fillStyle = '#ffffff'; g.font = `700 30px ${F}`; g.textAlign = 'center'; g.fillText('주문하기', 885, 612);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (ORDER_TEX = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.85, roughness: 0.25 }));
}
/* a table-order tablet: a landscape tablet in a rubber case on a short neck with a tilt hinge, the neck in a weighted base; the base
   plate sits flat at the table's edge and the screen leans back to the seated diner */
function ordertabGeo(group, W, D, H) { // after the stands in Korean restaurants (티오더 and the like): a square black post on a foot plate screwed to the table at its side, a VESA arm and tilt hinge at its top, the tablet in a thick case with a card module on its right edge, turned toward the diner beside it
  const cm = mats.foam, dark = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.45 }), post = new THREE.MeshStandardMaterial({ color: 0x232528, roughness: 0.35, metalness: 0.4 });
  const t = deg(clamp(+(dv('otilt') ?? 15), 0, 60)), sh = W * 0.64, st = 0.018, yc = S.ctrl / 1000, cz = -D / 2, yaw = (orderSide() ? 1 : 0) * deg(32);
  const Y = new THREE.Group(); Y.position.set(0, 0, cz); Y.rotation.y = yaw; group.add(Y); const O = meshIn(Y); // turned on the post toward the diner
  const side = orderSide(), py0 = side ? -0.07 : 0.008; // at the table's side: a C-clamp gripping the tabletop's edge (30 mm thick), the post rising outside the edge
  if (side) { const C = meshIn(group), jz = cz; C(new RoundedBoxGeometry(0.1, 0.012, 0.07, 2, 0.003).translate(0.03, 0.006, jz), post); C(new RoundedBoxGeometry(0.1, 0.012, 0.07, 2, 0.003).translate(0.03, -0.036, jz), post); C(new RoundedBoxGeometry(0.016, 0.06, 0.07, 2, 0.003).translate(-0.012, -0.015, jz), post); /* the top jaw on the board, the bottom jaw under it, the spine outside the edge */
    C(new THREE.CylinderGeometry(0.005, 0.005, 0.05, 12).translate(0.055, -0.06, jz), mats.metal); C(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 20).translate(0.055, -0.088, jz), post); C(new THREE.CylinderGeometry(0.013, 0.013, 0.004, 20).translate(0.055, -0.033, jz), dark); } /* the clamp screw, its knob and pressure pad */
  else { O(new RoundedBoxGeometry(0.11, 0.008, 0.11, 2, 0.003).translate(0, 0.004, 0), post); for (const sx of [-1, 1]) for (const sz of [-1, 1]) O(new THREE.CylinderGeometry(0.004, 0.004, 0.002, 12).translate(sx * 0.04, 0.009, sz * 0.04), mats.metal); } // or the foot plate and its four screws
  const g = new THREE.Group(); g.position.set(0, yc, 0.02); g.rotation.x = -t; Y.add(g); const G = meshIn(g);
  G(new RoundedBoxGeometry(W, sh, st, 4, 0.008).translate(0, 0, -st / 2), cm); // the case
  G(new RoundedBoxGeometry(W - 0.018, sh - 0.018, 0.002, 2, 0.005).translate(0, 0, 0.0002), dark); // the black glass, a 9 mm bezel round it
  G(new THREE.PlaneGeometry(W - 0.03, sh - 0.03).translate(0, 0, 0.0014), userImgMat('screen', W - 0.03, sh - 0.03) || orderTex()); // the menu
  G(new THREE.CylinderGeometry(0.0025, 0.0025, 0.002, 16).rotateX(Math.PI / 2).translate(0, sh / 2 - 0.0055, 0.0004), dark); // the camera
  G(new RoundedBoxGeometry(0.03, sh * 0.82, st + 0.012, 3, 0.008).translate(W / 2 + 0.012, 0, -st / 2 - 0.004), cm); G(new THREE.BoxGeometry(0.002, sh * 0.42, 0.003).translate(W / 2 + 0.0275, -sh * 0.05, -st / 2), dark); // the card module on its right edge, its slot down the side
  G(new RoundedBoxGeometry(0.1, 0.1, 0.012, 2, 0.003).translate(0, 0, -st - 0.006), post); // the VESA plate on its back
  const zl = -(st + 0.016), hy = yc + zl * Math.sin(t), hz = 0.02 + zl * Math.cos(t); // the hinge, behind the plate
  O(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 24).rotateZ(Math.PI / 2).translate(0, hy, hz), post); O(new RoundedBoxGeometry(0.07, 0.03, 0.03, 2, 0.006).translate(0, hy - 0.012, hz), post); // the tilt hinge and its yoke
  O(new RoundedBoxGeometry(0.04, Math.max(0.02, hy - 0.014 - py0), 0.04, 2, 0.006).translate(0, py0 + (hy - 0.014 - py0) / 2, side ? 0 : hz), post); if (side) O(new RoundedBoxGeometry(0.04, 0.03, Math.abs(hz) + 0.04, 2, 0.006).translate(0, hy - 0.012, hz / 2), post); // the square post, straight up from the plate
  { const cab = new THREE.CatmullRomCurve3(side ? [new V3(0, py0 + 0.01, -0.021), new V3(0, py0 - 0.02, -0.03), new V3(0, py0 - 0.1, -0.05), new V3(0, py0 - 0.25, -0.06)] : [new V3(0, 0.03, hz - 0.021), new V3(0, 0.012, hz - 0.03), new V3(0, 0.004, -0.07), new V3(0, 0.004, -0.12)]); O(new THREE.TubeGeometry(cab, 16, 0.003, 8), dark); } // the power lead off the back of the post
  Y.updateMatrix(); g.updateMatrix(); const c = new V3(0, 0, 0.0016).applyMatrix4(g.matrix).applyMatrix4(Y.matrix);
  group.userData.ctrlPt = c; group.userData.ctrlTilt = t; group.userData.focus = c.clone(); // the touch on the screen's middle
}
/* a restaurant pager (a vibrating buzzer): a puck in the product colour with a clear top, a ring of LEDs round its edge and the order number
   in the middle; stacked on its charging base when waiting. Play: it buzzes, the ring flashing, and the hand comes to it */
function pagerTex(n) { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#0d0e10'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#ff3b2a'; g.font = '700 120px "DSEG7 Classic", Inter, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n).padStart(2, '0'), 128, 86); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let PAGER_TEX = null;
function pagerGeo(group, W, D, H) {
  const own = meshIn(group), round = dv('pform') === 'round', n = clamp(+(dv('pstack') ?? 1), 1, 10), base = n > 1, bh = base ? 0.03 : 0, cz = -D / 2, dark = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.5 });
  PAGER_TEX = PAGER_TEX || pagerTex(7);
  const body = (w, h, d, r, bev = 0.002) => { const b = Math.min(bev, h / 2 - 0.0002), sh = round ? (() => { const c = new THREE.Shape(); c.absarc(0, 0, Math.min(w, d) / 2 - b, 0, Math.PI * 2, false); return c; })() : roundRect(w - 2 * b, d - 2 * b, Math.max(0.001, r - b)); return new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.0002, h - 2 * b), bevelEnabled: b > 0.0001, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 32 }).rotateX(-Math.PI / 2).translate(0, b, round ? 0 : (d - 2 * b) / 2); }; // straight sides, the edges just softened
  if (base) { own(new RoundedBoxGeometry(W + 0.02, bh, D + 0.02, 4, 0.01).translate(0, bh / 2, cz), dark); own(new RoundedBoxGeometry(0.03, 0.006, 0.003, 2, 0.001).translate(0, bh * 0.5, 0.0105), new THREE.MeshStandardMaterial({ color: 0x3ad16b, emissive: 0x2ac15b, emissiveIntensity: 0.8 })); for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.003, 0.003, 0.002, 12).translate(sx * 0.012, bh + 0.001, cz), new THREE.MeshStandardMaterial({ color: 0xd9b45a, metalness: 0.9, roughness: 0.3 })); } // the charging base: a dark tray, a green charge light, the pins
  const ph = H, ledOff = new THREE.MeshStandardMaterial({ color: 0xf2e9e4, roughness: 0.3, transparent: true, opacity: 0.85 }); let top = null, led = null, num = null;
  for (let i = 0; i < n; i++) {
    const pg = new THREE.Group(); pg.position.set(0, bh + i * ph, cz); group.add(pg); const P = meshIn(pg), last = i === n - 1;
    P(body(W, ph * 0.78, D, 0.018, 0.003), mats.foam); // the shell
    const lm = last ? ledOff.clone() : ledOff; P(body(W - 0.003, ph * 0.12, D - 0.003, 0.017, 0.0008).translate(0, ph * 0.78 - 0.0004, 0), lm); // the LED ring round the top edge, behind the clear band
    P(body(W - 0.004, ph * 0.1, D - 0.004, 0.016, 0.002).translate(0, ph * 0.9 - 0.0006, 0), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false })); // the clear top
    const dw = Math.min(W, D) * 0.46, dm = new THREE.MeshStandardMaterial({ map: PAGER_TEX, emissive: 0xffffff, emissiveMap: PAGER_TEX, emissiveIntensity: 0.25, roughness: 0.2 }); P(new THREE.PlaneGeometry(dw, dw * 0.62).rotateX(-Math.PI / 2).translate(0, ph * 0.9 + 0.0003, 0), dm); // the number, under the clear top
    P(body(W * 0.86, 0.0015, D * 0.86, 0.012, 0.0004).translate(0, -0.0012, 0), dark); // the rubber foot ring
    if (last) { top = pg; led = lm; num = dm; }
  }
  const lit = new THREE.Color(0xff2a1a), off = new THREE.Color(0xf2e9e4);
  group.userData.buzz = { set: (s) => { if (!top) return; const on = s >= 0, f = on ? (Math.floor(s * 6) % 2 === 0) : false; top.position.x = on ? Math.sin(s * 170) * 0.0007 : 0; top.position.z = cz + (on ? Math.cos(s * 150) * 0.0007 : 0); led.color.copy(f ? lit : off); led.emissive = led.emissive || new THREE.Color(); led.emissive.copy(f ? lit : new THREE.Color(0)); led.emissiveIntensity = f ? 1.4 : 0; num.emissiveIntensity = on ? 1 : 0.25; } }; // buzzing: shaking on the table, the ring flashing red, the number lit
  const ty = bh + n * ph; group.userData.ctrlPt = new V3(0, ty + 0.0005, cz); group.userData.ctrlTilt = Math.PI / 2; group.userData.focus = new V3(0, ty, cz); // pressed on its top to stop it
}
DETAIL.ordertab = [{ ...DR('otilt', '화면 기울기 (°)', 'Screen tilt (°)', 0, 60, 15, 1), apply: true }];
DETAIL.pager = [{ k: 'pform', ko: '형태', en: 'Form', opts: [['square', '사각', 'Square'], ['round', '원형', 'Round']], def: 'square', apply: true }, { k: 'pstack', ko: '충전대에 쌓기', en: 'On the charger', opts: [[1, '1개 (테이블 위)', '1 (on the table)'], [5, '5개', '5'], [10, '10개', '10']], def: 1, apply: true }];
for (const k of ['ordertab', 'pager']) NEWK.add(k);
Object.assign(NEWGEO, { ordertab: ordertabGeo, pager: pagerGeo });
/* ---------- bins, as styles of the trash bin: a Sydney street pair opened by a foot pedal, a wheelie bin, a park bin under a hood, a
   stainless swing-top. The bodies in the product's colour; waste-stream colours (doors, lids) as the streets use them ---------- */
const binCol = (hex, r = 0.5) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: 0.1 });
const sideExtrude = (pts, w, x0 = 0) => { const s = new THREE.Shape(pts.map(([d, y]) => new THREE.Vector2(d, y))); return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(x0 + w / 2, 0, 0); }; // a side profile ([back from the front, height]) run across the width, centred on x0
/* the street pair (about 1200 x 560 x 1150): two cabinets side by side, each with its stream's door, a sloped top with a steel flap over the
   slot, a pedal plate at the foot. The left one is used: its pedal pressed, its flap tipping in */
function ausBinGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), hole = binDark(), cw = W / 2, kick = 0.07, top = H - 0.2, sl = 0.17, streams = [[L('재활용', 'Recycling'), 0xe2b322, '#e2b322'], [L('일반', 'General'), 0xc63d2f, '#c63d2f']];
  own(new THREE.BoxGeometry(W - 0.04, kick, D - 0.06).translate(0, kick / 2, -D / 2), m.black); // the plinth, set back
  streams.forEach(([t, col, css], i) => { const x = -W / 2 + cw / 2 + i * cw, used = i === 0;
    own(sideExtrude([[0, kick], [0, top], [-sl, H], [-D, H], [-D, kick]], cw - 0.012, x), mats.foam); // the cabinet: straight front, a top sloping back
    own(new RoundedBoxGeometry(cw - 0.08, top - kick - 0.1, 0.012, 2, 0.004).translate(x, kick + 0.04 + (top - kick - 0.1) / 2, 0.006), binCol(col)); // the door in its stream's colour
    own(new THREE.PlaneGeometry(cw * 0.42, cw * 0.21).translate(x, top - 0.2, 0.0125), binLabel(t, css));
    own(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 16).rotateX(Math.PI / 2).translate(x + cw * 0.36, top - 0.36, 0.014), m.steel); // the cleaner's lock
    const a = Math.atan2(sl, H - top), b = Math.PI / 2 - a, Ls = Math.hypot(sl, H - top), fw = cw * 0.56, fl = 0.12, fh = 0.82, hy = top + (H - top) * fh, hz = -sl * fh, fc = fh - fl / 2 / Ls, nY = Math.sin(a), nZ = Math.cos(a); // the slot along the slope (a: the slope's normal from upright, b: the slope below level), its flap hinged at the slot's top edge
    own(new THREE.PlaneGeometry(fw, fl).rotateX(-a).translate(x, top + (H - top) * fc + nY * 0.0015, -sl * fc + nZ * 0.0015), hole); // the slot's dark throat, on the slope
    const fg = new THREE.Group(); fg.position.set(x, hy + nY * 0.004, hz + nZ * 0.004); group.add(fg);
    meshIn(fg)(new RoundedBoxGeometry(fw - 0.006, 0.006, fl, 2, 0.002).translate(0, 0, fl / 2).rotateX(b), m.steel); // the flap, down the slope from its hinge; it tips in as the pedal goes down
    const pg = new THREE.Group(); pg.position.set(x, kick + 0.012, 0.004); group.add(pg); meshIn(pg)(new RoundedBoxGeometry(0.17, 0.014, 0.085, 2, 0.005).translate(0, 0, 0.0425), m.steel); // the pedal plate, out from the door's foot
    if (used) { group.userData.door = { g: fg, max: deg(62), axis: 'x', sign: 1, hinge: new V3(x, hy, hz), auto: true }; group.userData.pedal = { g: pg, at: new V3(x, kick + 0.02, 0.06) }; group.userData.ctrlPt = new V3(x, top + 0.02, -0.02); } });
  own(sideExtrude([[-0.004, kick], [-0.004, top - 0.003], [-sl - 0.001, H - 0.004], [-D + 0.006, H - 0.004], [-D + 0.006, kick]], 0.012, 0), m.black); // the seam between them, inside the cabinets' own profile (a full box stood up through the sloping top)
}
/* a wheelie bin (120 / 240 / 360 L): a tapered moulded body, two wheels and an axle at the back foot, a handle bar across the back, a lid
   hinged on it with a lip at the front to lift it by; the lid in its stream's colour */
const WHEELIE_LID = { yellow: 0xe5bd1f, red: 0xc63d2f, green: 0x2f8a46, blue: 0x2f62b0, purple: 0x7a4bb0 };
function wheelieGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), lidM = dv('lidc') === 'same' ? mats.foam : binCol(WHEELIE_LID[dv('lidc')] || WHEELIE_LID.yellow, 0.45), wr = Math.min(0.1, H * 0.1), lt = 0.035, bh = H - lt - 0.005;
  const bw = W * 0.94, bd = D - 0.07, bz = -0.035 - bd / 2 + 0.035; // the body's top footprint (the lid overhangs it), its foot narrower
  const g = new RoundedBoxGeometry(bw, bh - 0.02, bd, 4, 0.03), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.84 + (0.16 * (p.getY(i) + (bh - 0.02) / 2)) / (bh - 0.02); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals();
  own(g.translate(0, 0.02 + (bh - 0.02) / 2, bz), mats.foam); // tapering in toward the foot
  own(new THREE.PlaneGeometry(bw - 0.05, bd - 0.05).rotateX(-Math.PI / 2).translate(0, bh + 0.001, bz), binDark()); // its open mouth, seen once the lid is up
  own(new RoundedBoxGeometry(bw + 0.012, 0.03, bd + 0.012, 2, 0.01).translate(0, bh - 0.015, bz), mats.foam); // the thick rim the lid closes on
  own(new RoundedBoxGeometry(bw * 0.5, 0.03, 0.06, 2, 0.01).translate(0, 0.015, bz + bd * 0.84 / 2 - 0.04), mats.foam); // the moulded foot at the front
  const ay = wr, az = -D + wr + 0.005; // the axle, at the back foot
  for (const sx of [-1, 1]) { own(new THREE.CylinderGeometry(wr, wr, 0.05, 32).rotateZ(Math.PI / 2).translate(sx * (bw * 0.42), ay, az), m.black); own(new THREE.CylinderGeometry(wr * 0.45, wr * 0.45, 0.052, 24).rotateZ(Math.PI / 2).translate(sx * (bw * 0.42), ay, az), m.steel); }
  own(new THREE.CylinderGeometry(0.01, 0.01, bw * 0.84 + 0.05, 12).rotateZ(Math.PI / 2).translate(0, ay, az), m.steel);
  own(new RoundedBoxGeometry(bw * 0.72, 0.09, 0.06, 2, 0.015).translate(0, ay + 0.03, az + 0.035), mats.foam); // the wheel housing moulded into the back
  const hy = bh - 0.05, hz = -D + 0.02; own(new THREE.CylinderGeometry(0.016, 0.016, bw * 0.72, 16).rotateZ(Math.PI / 2).translate(0, hy, hz), mats.foam); // the handle bar across the back
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.04, 0.08, 0.06, 2, 0.01).translate(sx * bw * 0.38, hy + 0.01, hz + 0.03), mats.foam);
  const lid = new THREE.Group(), lz = -D + 0.03; lid.position.set(0, bh, lz); group.add(lid); const ld = meshIn(lid), ll = -lz + 0.005; // hinged just in front of the bar
  ld(new RoundedBoxGeometry(W, lt, ll, 3, 0.012).translate(0, lt / 2, ll / 2), lidM);
  ld(new RoundedBoxGeometry(W * 0.6, 0.045, 0.012, 2, 0.004).translate(0, lt - 0.03, ll - 0.002), lidM); // the lip at the front, to lift it by
  group.userData.canopy = { set: (e) => { lid.rotation.x = -deg(108) * e; }, dur: 1 };
  group.userData.ctrlPt = new V3(0, bh + lt - 0.05, 0.004);
}
/* a park bin under a hood (about 620 x 620 x 1150): a ribbed steel cabinet with a door at the front, and on it a hood with a round mouth in
   its face and a roof curving back over it; rubbish is pushed in through the mouth */
function hoodBinGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), hood = binCol(0xe2b322, 0.45), bh = H - 0.22, hh = 0.17, cz = -D / 2;
  own(new RoundedBoxGeometry(W, bh - 0.03, D, 2, 0.006).translate(0, 0.03 + (bh - 0.03) / 2, cz), mats.foam); // the cabinet
  own(new THREE.BoxGeometry(W - 0.03, 0.03, D - 0.03).translate(0, 0.015, cz), m.black); // its foot
  for (let i = 0; i < 9; i++) { const u = -W / 2 + 0.05 + (i * (W - 0.1)) / 8; own(new THREE.BoxGeometry(0.014, bh - 0.12, 0.006).translate(u, 0.07 + (bh - 0.12) / 2, 0.003), mats.foam); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.006, bh - 0.12, 0.014).translate(sx * (W / 2 + 0.003), 0.07 + (bh - 0.12) / 2, cz - D / 2 + 0.05 + (i * (D - 0.1)) / 8), mats.foam); } // the ribs of the steel skin
  own(new THREE.BoxGeometry(W - 0.03, 0.004, 0.008).translate(0, bh - 0.04, 0.004), m.black); own(new THREE.BoxGeometry(0.004, bh - 0.1, 0.008).translate(W / 2 - 0.016, (bh + 0.02) / 2, 0.004), m.black); // the door's seams, cut into the skin from its face out past the ribs
  own(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 20).rotateX(Math.PI / 2).translate(W / 2 - 0.05, bh * 0.62, 0.01), m.steel); // its lock
  const prof = [[0, bh], [0, bh + hh]]; for (let i = 1; i <= 10; i++) { const t = i / 10; prof.push([-D * t, bh + hh - (hh - 0.05) * t * t]); } prof.push([-D, bh]); // the hood's side: its face up front, the roof curving down to the back
  own(sideExtrude(prof, W, 0), hood);
  const mr = Math.min(0.09, hh * 0.42, W * 0.2), my = bh + hh * 0.5; own(new THREE.CircleGeometry(mr, 40).translate(0, my, 0.0015), binDark()); own(new THREE.TorusGeometry(mr, 0.005, 8, 48).translate(0, my, 0.003), m.black); // the round mouth in its face, a black ring round it
  const roof = []; for (let i = 0; i <= 12; i++) { const t = i / 12; roof.push([0.05 - (D + 0.07) * t, bh + hh + 0.012 - (hh - 0.05) * Math.max(0, t) * t]); } // the roof sheet, out past the face and the sides
  { const s = new THREE.Shape(); roof.forEach(([d, y], i) => (i ? s.lineTo(d, y) : s.moveTo(d, y))); for (let i = roof.length - 1; i >= 0; i--) s.lineTo(roof[i][0], roof[i][1] - 0.008); own(new THREE.ExtrudeGeometry(s, { depth: W + 0.06, bevelEnabled: false }).rotateY(-Math.PI / 2).translate((W + 0.06) / 2, 0, 0), m.black); }
  group.userData.ctrlPt = new V3(0, my, 0.002); group.userData.drop = new V3(0, my, 0.002); // pushed in through the mouth
}
/* a stainless swing-top (about 300 across, 720 tall): a drum, a cap ring on it, a flap across the opening on a pin through its middle;
   pushed at its front edge it tips in and swings back */
function swingBinGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), R = Math.min(W, D) / 2, cz = -D / 2, ch = Math.min(0.08, H * 0.12), bh = H - ch, V2 = THREE.Vector2, ro = R * 0.74;
  own(new THREE.LatheGeometry([new V2(0, 0), new V2(R - 0.006, 0), new V2(R, 0.006), new V2(R, bh), new V2(0, bh)], 72).translate(0, 0, cz), mats.foam); // the drum
  own(new THREE.LatheGeometry([new V2(ro, H - 0.004), new V2(R * 0.9, H), new V2(R + 0.002, H - 0.008), new V2(R + 0.003, bh - 0.004), new V2(R - 0.002, bh - 0.006)].reverse(), 72).translate(0, 0, cz), mats.foam); // the cap, sloping down from the opening to its edge
  own(new THREE.CylinderGeometry(ro, ro, 0.004, 48).translate(0, H - ch + 0.01, cz), binDark()); // the dark inside under the flap
  own(new THREE.CylinderGeometry(ro + 0.001, ro + 0.001, ch - 0.014, 48, 1, true).translate(0, H - ch / 2 + 0.003, cz), binDark()); // the throat's wall
  const fy = H - 0.006, fl = new THREE.Group(); fl.position.set(0, fy, cz); group.add(fl);
  meshIn(fl)(new THREE.CylinderGeometry(ro - 0.004, ro - 0.004, 0.006, 48), mats.foam); // the flap
  for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.005, 0.005, 0.012, 12).rotateZ(Math.PI / 2).translate(sx * (ro + 0.002), fy, cz), m.steel); // its pins
  group.userData.canopy = { set: (e) => { fl.rotation.x = deg(38) * e; }, dur: 0.6 };
  group.userData.ctrlPt = new V3(0, fy + 0.004, cz + ro * 0.6);
}
const BIN_STYLE = { ausbin: ausBinGeo, wheelie: wheelieGeo, hoodbin: hoodBinGeo, swingbin: swingBinGeo };
/* ---------- pets: a cat tower, a litter box, a wire crate, an automatic feeder (and a pet stroller: a style of the stroller) ---------- */
const sisalMat = () => new THREE.MeshStandardMaterial({ color: 0xcdb48a, roughness: 0.95 });
const plushMat = () => new THREE.MeshStandardMaterial({ color: 0xece7de, roughness: 1 });
/* a sisal post from a to b (straight up), the rope's turns as fine rings */
function sisalPost(own, x, y0, y1, z, r = 0.042) { const h = y1 - y0; if (h <= 0.01) return; own(new THREE.CylinderGeometry(r, r, h, 24).translate(x, y0 + h / 2, z), sisalMat()); for (let y = y0 + 0.012; y < y1 - 0.006; y += 0.012) own(new THREE.TorusGeometry(r + 0.0006, 0.0014, 4, 24).rotateX(Math.PI / 2).translate(x, y, z), sisalMat()); }
/* a cat tower, laid out so nothing passes through anything: a base board; a den (a box with a round door) in the back left corner; a front post
   at the front right carrying the first platform, and above it on up to the round bed on top; a second post standing on the den's roof up to
   a platform over the den (tall ones), the large one a perch higher still. Each post stops under its platform and the next starts on top;
   every platform and the bed kept inside the base and clear of the other post. The boards in the product's colour, sisal posts, plush pads */
function catTowerGeo(group, W, D, H) {
  const own = meshIn(group), t = 0.018, plush = plushMat(), r = 0.042, gap = 0.012, tall = H > 1.05, huge = H > 1.5, V2 = THREE.Vector2;
  own(new RoundedBoxGeometry(W, t, D, 2, 0.006).translate(0, t / 2, -D / 2), mats.foam); // the base
  const dn = Math.min(0.34, W * 0.55, D * 0.55), dh = Math.min(0.3, H * 0.28), dx = -W / 2 + 0.02 + dn / 2, dz = -D + 0.02 + dn / 2; // the den, back left
  own(new RoundedBoxGeometry(dn, dh, dn, 3, 0.012).translate(dx, t + dh / 2, dz), mats.foam);
  const dr = Math.min(dn, dh) * 0.3; own(new THREE.CircleGeometry(dr, 32).translate(dx, t + dh * 0.45, dz + dn / 2 + 0.0008), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 1 })); own(new THREE.TorusGeometry(dr, 0.006, 8, 40).translate(dx, t + dh * 0.45, dz + dn / 2 + 0.001), plush); // its door
  const p1 = { x: W / 2 - 0.08, z: -0.08 }, p2 = { x: dx, z: dz }; // the two posts
  const plat = (x0, x1, z0, z1, y) => { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; own(new RoundedBoxGeometry(w, t, d, 2, 0.008).translate(cx, y + t / 2, cz), mats.foam); own(new RoundedBoxGeometry(w - 0.02, 0.008, d - 0.02, 2, 0.004).translate(cx, y + t + 0.004, cz), plush); return { x0, x1, z0, z1, top: y + t + 0.008 }; }; // a board with a plush pad
  // the first platform round the front post: inside the base, short of the den's post
  const h1 = H * (tall ? 0.38 : 0.45), a = plat(Math.max(p2.x + r + gap, W / 2 - 0.34), W / 2 - 0.005, Math.max(p2.z + r + gap, -0.34), -0.005, h1);
  sisalPost(own, p1.x, t, h1, p1.z, r);
  const bedR = Math.min(0.19, W / 2 - 0.01, D / 2 - 0.01), bedH = 0.055, topY = H - bedH; let bx, bz;
  if (!tall) { sisalPost(own, p2.x, t + dh, topY - 0.012, p2.z, r); bx = clamp(p2.x, -W / 2 + bedR + 0.005, W / 2 - bedR - 0.005); bz = clamp(p2.z, -D + bedR + 0.005, -bedR - 0.005); } // small: the den's post goes up to the bed
  else {
    const h2 = H * 0.62, b2 = plat(-W / 2 + 0.005, Math.min(p1.x - r - gap, dx + 0.17), -D + 0.005, Math.min(p1.z - r - gap, dz + 0.17), h2); // the platform over the den
    sisalPost(own, p2.x, t + dh, h2, p2.z, r); sisalPost(own, p1.x, a.top, topY - 0.012, p1.z, r); // the den's post up to it; the front post on from the first platform to the bed
    if (huge) { const h3 = H * 0.8; sisalPost(own, p2.x, b2.top, h3, p2.z, r * 0.9); plat(Math.max(-W / 2 + 0.005, p2.x - 0.13), Math.min(p1.x - r - gap, p2.x + 0.13), Math.max(-D + 0.005, p2.z - 0.13), Math.min(p1.z - r - gap, p2.z + 0.13), h3); } // a perch higher still
    bx = clamp(p1.x, -W / 2 + bedR + 0.005, W / 2 - bedR - 0.005); bz = clamp(p1.z, -D + bedR + 0.005, -bedR - 0.005);
  }
  own(new THREE.CylinderGeometry(bedR * 0.92, bedR * 0.92, 0.012, 40).translate(bx, topY - 0.006, bz), mats.foam); // the bed's board, on the post's top
  own(new THREE.LatheGeometry([new V2(0, 0), new V2(bedR, 0), new V2(bedR + 0.008, 0.025), new V2(bedR, bedH), new V2(bedR - 0.022, bedH - 0.004), new V2(bedR - 0.028, 0.025), new V2(0, 0.022)], 40).translate(bx, topY, bz), plush); // the round bed, its rim raised
  own(new THREE.CylinderGeometry(bedR - 0.03, bedR - 0.03, 0.02, 40).translate(bx, topY + 0.032, bz), plush); // the loose cushion in it
  const shY = S.A ? S.A.shoulderY / (S.scale || 1) : 1.4; // where Play rests a palm: on the cushion in the bed, its near side, when the bed is well under the shoulder; else down on the first platform, the arm clear of the rim and the posts
  group.userData.palmPt = topY + 0.05 < shY - 0.2 ? new V3(bx, topY + 0.05, bz + bedR * 0.35) : new V3(Math.min(a.x0 + 0.09, p1.x - r - 0.1), a.top + 0.012, a.z1 - 0.07);
  const tx = a.x1 - 0.016, tz = a.z1 - 0.016, cm = new THREE.MeshStandardMaterial({ color: 0x777777 }); own(new THREE.CylinderGeometry(0.0012, 0.0012, 0.14, 6).translate(tx, h1 - 0.07, tz), cm); own(new THREE.SphereGeometry(0.022, 16, 12).translate(tx, h1 - 0.162, tz), plush); // a toy on a cord from the first platform's outer corner
}
/* a cat litter box: a tray, and (hooded) a dome over it with a swing flap at the front, a handle on top and a filter vent at the back */
/* a cardboard cat scratcher: the corrugated core packed on edge (its flutes showing as fine lines on top), in a card tray;
   flat, a plain board in a low tray; the lounge, a long wave that dips in the middle for lying in, its sides solid card */
function scratchTex() { if (scratchTex.t) return scratchTex.t; const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#b98a5a'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#8e6439'; for (let i = 0; i < 64; i += 4) x.fillRect(0, i, 64, 1.4); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return (scratchTex.t = t); }
function scratchGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, t = 0.006, core = (rx, rz) => { const tx = scratchTex().clone(); tx.needsUpdate = true; tx.repeat.set(rx, rz); return new THREE.MeshStandardMaterial({ map: tx, roughness: 1 }); };
  if (S.style !== 'wave') {
    own(new RoundedBoxGeometry(W, H * 0.7, D, 2, 0.004).translate(0, H * 0.35, cz), mats.foam); // the card tray
    own(new THREE.BoxGeometry(W - 2 * t, H - H * 0.7 + 0.001, D - 2 * t).translate(0, H * 0.7 + (H * 0.3) / 2 - 0.0005, cz), core(1, (D - 2 * t) / 0.016)); // the corrugated core, filling it to just over the rim
    group.userData.palmPt = new V3(0, H + 0.002, cz); return; }
  const N = 40, dip = H * 0.55, prof = (u) => H - dip * Math.sin(Math.PI * u) ** 1.6, sh = new THREE.Shape(); // the side profile (z along the length, y up)
  sh.moveTo(0, 0); for (let i = 0; i <= N; i++) { const u = i / N; sh.lineTo(-u * D, prof(u)); } sh.lineTo(-D, 0); sh.closePath();
  for (const sx of [-1, 1]) { const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 1 }); g.rotateY(-Math.PI / 2); g.translate(sx > 0 ? W / 2 : -W / 2 + t, 0, 0); g.computeVertexNormals(); own(g, mats.foam); } // the two side panels
  const cg = new THREE.ExtrudeGeometry(sh, { depth: W - 2 * t, bevelEnabled: false, curveSegments: 1 }); cg.rotateY(-Math.PI / 2); cg.translate(W / 2 - t, 0, 0); cg.computeVertexNormals();
  { const uv = cg.attributes.uv, p = cg.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.06, -p.getZ(i) / 0.016); } own(cg, core(1, 1)); // the core between them, its flutes across the length
  group.userData.palmPt = new V3(0, H + 0.003, -0.05); // on the near crest: a flat palm in the dip would put its fingers into the rising slope
}
function litterGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, hood = (S.style || 'hood') === 'hood', th = hood ? Math.min(0.16, H * 0.38) : H, pale = new THREE.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.6 });
  if (!hood) { // an open tray: a floor and four walls, a rolled rim round the top, the litter showing inside
    const t = 0.008; own(new RoundedBoxGeometry(W, 0.012, D, 2, 0.005).translate(0, 0.006, cz), mats.foam);
    for (const sx of [-1, 1]) own(new RoundedBoxGeometry(t, th, D, 2, 0.003).translate(sx * (W / 2 - t / 2), th / 2, cz), mats.foam);
    for (const z of [-t / 2, -D + t / 2]) own(new RoundedBoxGeometry(W - 2 * t + 0.002, th, t, 2, 0.003).translate(0, th / 2, z), mats.foam);
    const rim = new THREE.CatmullRomCurve3([new V3(-W / 2, th, 0), new V3(W / 2, th, 0), new V3(W / 2, th, -D), new V3(-W / 2, th, -D)], true, 'catmullrom', 0.02); own(new THREE.TubeGeometry(rim, 96, 0.006, 8, true), mats.foam);
    own(new RoundedBoxGeometry(W - 2 * t, th * 0.5, D - 2 * t, 2, 0.004).translate(0, 0.012 + th * 0.25, cz), new THREE.MeshStandardMaterial({ color: 0xbfb6a6, roughness: 1 })); // the litter, half full
    { // the scoop lying on the litter (330 mm slotted plastic scoops: Frisco, Petmate; about 127 mm across the head), its handle angled across the tray
      const ly = 0.012 + th * 0.5, sl = Math.min(0.33, W * 0.82), hw = Math.min(0.127, D * 0.4, sl * 0.4), bw = hw * 0.86, hl = sl * 0.46, x0 = -sl / 2, xb = x0 + hl, hb = Math.min(0.03, hw * 0.24), hf = 0.006;
      const sc = new THREE.Group(); sc.position.set(0, ly, cz); sc.rotation.y = deg(18); group.add(sc); const so = meshIn(sc), sm = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.55 }), sd = sm.clone(); sd.side = THREE.DoubleSide;
      const halfW = (x) => hw / 2 + (bw / 2 - hw / 2) * Math.min(1, Math.max(0, (x - x0) / hl)), rc = 0.014;
      const pl = new THREE.Shape(); pl.moveTo(x0, -hw / 2); pl.quadraticCurveTo(x0 - 0.009, 0, x0, hw / 2); pl.lineTo(xb - rc, bw / 2); pl.quadraticCurveTo(xb, bw / 2, xb, bw / 2 - rc); pl.lineTo(xb, -bw / 2 + rc); pl.quadraticCurveTo(xb, -bw / 2, xb - rc, -bw / 2); pl.closePath(); // the head's bottom: wider at the lip, rounded at the back
      const ns = 7, sx0 = x0 + 0.018, sx1 = xb - 0.016, sw2 = 0.0021; for (let i = 0; i < ns; i++) { const f = (i + 0.5) / ns - 0.5, zz = f * 2 * (bw / 2 - 0.013), h = new THREE.Path(); h.absarc(sx1, zz, sw2, -Math.PI / 2, Math.PI / 2, false); h.absarc(sx0, zz, sw2, Math.PI / 2, Math.PI * 1.5, false); h.closePath(); pl.holes.push(h); } // the sifting slots, cut right through
      so(new THREE.ExtrudeGeometry(pl, { depth: 0.0024, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0006, bevelSegments: 1, curveSegments: 10 }).rotateX(Math.PI / 2).translate(0, 0.003, 0), sm);
      const op = []; { const N = 14; for (let i = 0; i <= N; i++) { const x = x0 + (xb - rc - x0) * i / N; op.push([x, halfW(x)]); } for (let i = 1; i <= 6; i++) { const a = (Math.PI / 2) * (1 - i / 6); op.push([xb - rc + Math.cos(a) * rc, bw / 2 - rc + Math.sin(a) * rc]); } for (let i = 1; i <= 6; i++) { const a = -(Math.PI / 2) * (i / 6); op.push([xb - rc + Math.cos(a) * rc, -bw / 2 + rc + Math.sin(a) * rc]); } for (let i = N; i >= 0; i--) { const x = x0 + (xb - rc - x0) * i / N; op.push([x, -halfW(x)]); } } // the wall's foot: up one side, round the back, down the other
      const wp = [], wi = [], top = []; op.forEach(([x, z], i) => { const [xa, za] = op[Math.max(0, i - 1)], [xc, zc] = op[Math.min(op.length - 1, i + 1)], tx = xc - xa, tz = zc - za, tl = Math.hypot(tx, tz) || 1, nx = tz / tl, nz = -tx / tl, f = Math.min(1, (x - x0) / hl), h = hf + (hb - hf) * Math.pow(f, 1.4), fl = 0.004 + 0.004 * f; wp.push(x, 0.0015, z, x + nx * fl, h, z + nz * fl); top.push(new V3(x + nx * fl, h, z + nz * fl)); if (i) { const k = (i - 1) * 2; wi.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } });
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setIndex(wi); wg.computeVertexNormals(); so(wg, sd); // the walls, flaring out, low at the lip and tall at the back
      so(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(top), 80, 0.0016, 6, false), sm); // the rolled rim along their top
      const hx0 = xb - 0.004, hx1 = -x0, hr = 0.017, hwid = 0.028, hd = 0.005, hy = hb - hd - 0.001, hs = new THREE.Shape(); hs.moveTo(hx0, -hwid / 2); hs.lineTo(hx1 - hr, -hr * 0.95); hs.absarc(hx1 - hr, 0, hr * 0.95, -Math.PI / 2, Math.PI / 2, false); hs.lineTo(hx0, hwid / 2); hs.closePath();
      const hole = new THREE.Path(); hole.absellipse(hx1 - hr, 0, 0.0085, 0.0055, 0, Math.PI * 2, false, 0); hs.holes.push(hole); // the hang-up hole, cut through the paddle end
      so(new THREE.ExtrudeGeometry(hs, { depth: hd, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 2, curveSegments: 16 }).rotateX(Math.PI / 2).translate(0, hy + hd, 0), sm); // the handle, straight out of the back wall's top
      so(new RoundedBoxGeometry(hx1 - hr - hx0 - 0.01, 0.006, 0.004, 1, 0.0015).translate((hx0 + hx1 - hr) / 2, hy - 0.002, 0), sm); // the stiffening rib under it
      const gs = new THREE.Shape(); gs.moveTo(0, 0); gs.lineTo(0.045, hy); gs.lineTo(0, hy); gs.closePath(); so(new THREE.ExtrudeGeometry(gs, { depth: 0.004, bevelEnabled: false }).translate(xb - 0.002, 0.0015, -0.002), sm); } // the gusset from the bottom up to the handle, behind the back wall
    group.userData.palmPt = new V3(0, 0.012 + th * 0.5 + 0.002, -D * 0.4); // Play: the palm down on the litter
    return; }
  own(new RoundedBoxGeometry(W, th, D, 6, Math.min(0.06, th * 0.42)).translate(0, th / 2, cz), pale); // the tray, its corners well rounded
  own(new RoundedBoxGeometry(W - 0.03, 0.01, D - 0.03, 2, 0.02).translate(0, th + 0.004, cz), new THREE.MeshStandardMaterial({ color: 0xbfb6a6, roughness: 1 })); // the litter in it, heaped level with the tray's rim (seen through the door)
  const hh = H - th, hm = new RoundedBoxGeometry(W, hh + 0.02, D, 8, Math.min(0.11, hh * 0.45, W * 0.2)).translate(0, th - 0.02 + (hh + 0.02) / 2, cz); own(hm, mats.foam); // the hood, over the tray's top
  const dw = W * 0.5, dh = Math.min(hh * 0.62, 0.2), dy = th + dh / 2 - 0.005; own(new RoundedBoxGeometry(dw + 0.03, dh + 0.03, 0.01, 2, 0.012).translate(0, dy, 0.0045), mats.foam); // the door's frame
  own(new RoundedBoxGeometry(dw - 0.006, dh - 0.006, 0.006, 2, 0.008).translate(0, dy, 0.004), new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 1 })); // the dark opening behind it
  const flap = new THREE.Group(); flap.position.set(0, dy + dh / 2, 0.0115); group.add(flap); const fo = meshIn(flap);
  fo(new RoundedBoxGeometry(dw, dh, 0.004, 2, 0.01).translate(0, -dh / 2, 0.002), new THREE.MeshPhysicalMaterial({ color: 0xc9d1d6, roughness: 0.2, transparent: true, opacity: 0.55 })); // the clear swing flap, hung from its top edge
  fo(new THREE.CylinderGeometry(0.004, 0.004, dw + 0.02, 12).rotateZ(Math.PI / 2), mats.foam); // the hinge pin across the frame's top
  group.userData.canopy = { set: (e) => { flap.rotation.x = -deg(70) * e; }, dur: 0.8 }; // Play: the flap swings out and up
  const hw = W * 0.36, hb = kit(group, mats.foam); hb.rod(new V3(-hw / 2, H - 0.01, cz), new V3(-hw / 2 + 0.02, H + 0.02, cz), 0.008); hb.rod(new V3(-hw / 2 + 0.02, H + 0.02, cz), new V3(hw / 2 - 0.02, H + 0.02, cz), 0.009); hb.rod(new V3(hw / 2 - 0.02, H + 0.02, cz), new V3(hw / 2, H - 0.01, cz), 0.008); // the handle
  for (let i = 0; i < 5; i++) own(new RoundedBoxGeometry(0.07, 0.006, 0.004, 2, 0.002).translate(0, H - 0.07 - i * 0.014, -D - 0.004), M.dark); // the filter vent at the back
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.018, 0.03, 0.012, 2, 0.004).translate(sx * (W / 2 + 0.004), th - 0.01, cz), pale); // the clips holding the hood on
}
/* a dry pet food sack, standing: a side-gusset bag of laminated film, square at its flat bottom, its front and back puffed out by the
   kibble, pressed flat over the top to a sewn seam with a carry slot cut through it; a printed label on the front (your image goes there) */
function kibbleGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, seal = Math.min(0.045, H * 0.08), bodyH = H - seal, e = 6, im = userImgMat('cosm', W * 0.78, bodyH * 0.6);
  const film = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.5, side: THREE.DoubleSide }), seam = new THREE.MeshStandardMaterial({ color: mats.foam.color.clone().multiplyScalar(0.8), roughness: 0.6 });
  const bOf = (t) => (D / 2) * (t < 0.08 ? 0.86 + 0.14 * Math.sin((t / 0.08) * Math.PI / 2) : t < 0.8 ? 1 - 0.05 * Math.sin(((t - 0.08) / 0.72) * Math.PI) * 0 : Math.max(0.006, Math.cos(((t - 0.8) / 0.2) * Math.PI / 2)));
  const aOf = (t) => (W / 2) * (t < 0.8 ? 1 : 1 - 0.015 * ((t - 0.8) / 0.2));
  const mk = (pos, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  { const nu = 72, nv = 48, pos = [], idx = []; // the body, lofted up from the square bottom
    for (let j = 0; j <= nv; j++) { const t = j / nv, y = t * bodyH, a = aOf(t), b = bOf(t), ee = t < 0.8 ? e : e - 3 * ((t - 0.8) / 0.2);
      for (let i = 0; i <= nu; i++) { const g = (i / nu) * Math.PI * 2, c = Math.cos(g), sn = Math.sin(g); pos.push(a * Math.sign(c) * Math.pow(Math.abs(c), 2 / ee), y, cz + b * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / ee)); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    own(mk(pos, idx), film); }
  own(new RoundedBoxGeometry(W * 0.99, 0.004, D * 0.86, 2, 0.0018).translate(0, 0.002, cz), film); // the flat square bottom it stands on
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.002, bodyH * 0.78, 0.002).translate(sx * (W / 2 - 0.001), bodyH * 0.4, cz), seam); // the side gusset folds
  // the label on the front, following the puffed face
  { const lw = W * 0.78, y0 = bodyH * 0.14, y1 = bodyH * 0.74, nu = 24, nv = 16, pos = [], uv = [], idx = [];
    for (let j = 0; j <= nv; j++) { const y = y0 + ((y1 - y0) * j) / nv, t = y / bodyH, a = aOf(t), b = bOf(t);
      for (let i = 0; i <= nu; i++) { const x = -lw / 2 + (lw * i) / nu, f = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / a, e)), 1 / e); pos.push(x, y, cz + b * f + 0.0012); uv.push(i / nu, j / nv); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
    const g = mk(pos, idx); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const lab = im || new THREE.MeshStandardMaterial({ map: texOnce('kibbleL', 384, 384, (c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9b48f'; for (let k = 0; k < 40; k++) { const x = w * (0.2 + 0.6 * ((k * 37) % 40) / 40), y = h * (0.62 + 0.22 * ((k * 17) % 40) / 40); c.beginPath(); c.ellipse(x, y, 14, 10, k, 0, Math.PI * 2); c.fill(); } c.fillStyle = '#3a342c'; c.fillRect(w * 0.14, h * 0.16, w * 0.72, h * 0.07); c.fillRect(w * 0.24, h * 0.3, w * 0.52, h * 0.035); c.fillRect(w * 0.34, h * 0.39, w * 0.32, h * 0.03); c.fillStyle = '#e0561a'; c.fillRect(w * 0.06, h * 0.9, w * 0.88, h * 0.05); }), roughness: 0.5 });
    own(g, lab); }
  own(new THREE.BoxGeometry(W * 0.985, seal, 0.004).translate(0, bodyH + seal / 2 - 0.002, cz), film); // the flat top, pressed together
  for (const z of [0.0026, -0.0026]) { own(new THREE.BoxGeometry(W * 0.985, 0.012, 0.0012).translate(0, bodyH + seal * 0.35, cz + z), seam); // the sewn tape across the top
    for (let k = 0; k < 40; k++) own(new THREE.BoxGeometry(0.004, 0.0012, 0.0008).translate(-W * 0.47 + (W * 0.94 * k) / 39, bodyH + seal * 0.35, cz + z * 1.4), new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.8 })); } // its stitches
  const hw = Math.min(0.11, W * 0.24), hh = Math.min(0.022, seal * 0.4); own(new RoundedBoxGeometry(hw, hh, 0.0062, 2, hh / 2 - 0.0005).translate(0, bodyH + seal * 0.72, cz), new THREE.MeshStandardMaterial({ color: 0x1c1b1a, roughness: 1 })); // the carry slot cut through it
  group.userData.palmPt = new V3(0, H - seal * 0.3, cz); // Play: the hand at the top seam
}
/* a wire crate: a plastic tray in the product's colour, a grid of wire on a frame, a door in the front (it swings open on Play), a carry handle on top */
function crateWireGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, wm = new THREE.MeshStandardMaterial({ color: 0x2c2d30, roughness: 0.4, metalness: 0.6 }), X = kit(group, wm), r = 0.0028, fr = 0.0045, sp = 0.05, th = 0.04;
  own(new RoundedBoxGeometry(W - 0.01, th, D - 0.01, 2, 0.008).translate(0, th / 2 + 0.008, cz), mats.foam); // the tray
  for (const x of [-W / 2, W / 2]) for (const z of [0, -D]) X.rod(new V3(x, 0.006, z), new V3(x, H, z), fr); // the corner posts
  for (const y of [0.006, H]) { X.rod(new V3(-W / 2, y, 0), new V3(W / 2, y, 0), fr); X.rod(new V3(-W / 2, y, -D), new V3(W / 2, y, -D), fr); X.rod(new V3(-W / 2, y, 0), new V3(-W / 2, y, -D), fr); X.rod(new V3(W / 2, y, 0), new V3(W / 2, y, -D), fr); } // the frame round the bottom and the top
  const n = (L) => Math.max(2, Math.round(L / sp)); const nw = n(W), nd = n(D), nh = Math.max(3, Math.round(H / 0.1));
  for (let i = 1; i < nw; i++) { const x = -W / 2 + (i * W) / nw; X.rod(new V3(x, 0.006, -D), new V3(x, H, -D), r); X.rod(new V3(x, H, 0), new V3(x, H, -D), r); } // the back's uprights; the top's wires across
  for (let i = 1; i < nd; i++) { const z = -(i * D) / nd; for (const x of [-W / 2, W / 2]) X.rod(new V3(x, 0.006, z), new V3(x, H, z), r); } // the sides' uprights
  for (let j = 1; j < nh; j++) { const y = (j * H) / nh; X.rod(new V3(-W / 2, y, -D), new V3(W / 2, y, -D), r); for (const x of [-W / 2, W / 2]) X.rod(new V3(x, y, 0), new V3(x, y, -D), r); } // the rails round the back and sides
  for (let i = 1; i < nd; i++) { const z = -(i * D) / nd; X.rod(new V3(-W / 2, H, z), new V3(W / 2, H, z), r); } // the top's wires along
  const dw = Math.min(W * 0.5, 0.34), dh = H * 0.82, dx0 = -dw / 2, door = new THREE.Group(); door.position.set(dx0, 0.012, 0.002); group.add(door); const DX = kit(door, wm); // the door, hinged on its left side
  DX.rod(new V3(0, 0, 0), new V3(0, dh, 0), fr); DX.rod(new V3(dw, 0, 0), new V3(dw, dh, 0), fr); DX.rod(new V3(0, 0, 0), new V3(dw, 0, 0), fr); DX.rod(new V3(0, dh, 0), new V3(dw, dh, 0), fr);
  for (let i = 1; i < n(dw); i++) { const x = (i * dw) / n(dw); DX.rod(new V3(x, 0, 0), new V3(x, dh, 0), r); } for (let j = 1; j < Math.round(dh / 0.1); j++) { const y = (j * dh) / Math.round(dh / 0.1); DX.rod(new V3(0, y, 0), new V3(dw, y, 0), r); }
  for (const f of [0.3, 0.7]) meshIn(door)(new RoundedBoxGeometry(0.012, 0.05, 0.016, 2, 0.003).translate(dw + 0.004, dh * f, 0.004), wm); // the two slide latches, low and high
  for (const x of [-W / 2, W / 2]) for (let i = 1; i < Math.max(2, Math.round((W / 2 - dw / 2) / sp) + 1); i++) { const xx = x + Math.sign(-x) * (i * (W / 2 - dw / 2)) / Math.max(2, Math.round((W / 2 - dw / 2) / sp) + 1); if (Math.abs(xx) < dw / 2 + 0.005) continue; X.rod(new V3(xx, 0.006, 0), new V3(xx, H, 0), r); } // the front's uprights beside the door
  for (let j = 1; j < nh; j++) { const y = (j * H) / nh; for (const s of [-1, 1]) X.rod(new V3(s * W / 2, y, 0), new V3(s * (dw / 2 + 0.006), y, 0), r); } X.rod(new V3(-W / 2, dh + 0.02, 0), new V3(W / 2, dh + 0.02, 0), r); // its rails, and one over the door
  X.rod(new V3(-W / 2, H, cz), new V3(W / 2, H, cz), fr); /* a heavier spine wire across the top's middle, side to side: the handle's feet are clipped to it */ const hb = kit(group, mats.foam); hb.rod(new V3(-0.06, H, cz), new V3(-0.05, H + 0.03, cz), 0.007); hb.rod(new V3(-0.05, H + 0.03, cz), new V3(0.05, H + 0.03, cz), 0.009); hb.rod(new V3(0.05, H + 0.03, cz), new V3(0.06, H, cz), 0.007); // the carry handle
  X.rod(new V3(dx0 + dw + 0.014, 0.006, 0), new V3(dx0 + dw + 0.014, H, 0), fr); for (const f of [0.3, 0.7]) own(new RoundedBoxGeometry(0.014, 0.03, 0.014, 2, 0.003).translate(dx0 + dw + 0.016, 0.012 + dh * f, 0.006), wm); // the post the door shuts against, with the latches' keepers
  group.userData.ctrlPt = new V3(dx0 + dw + 0.03, 0.012 + dh * 0.5, 0.012); // the hand on the post beside the door, halfway up (knelt down to), holding the crate as the door swings open
  group.userData.canopy = { set: (e) => { door.rotation.y = -deg(172) * e; }, dur: 0.9 };
}
/* an automatic feeder: a base with the bowl set into its front, a clear hopper of kibble on it, a lid with the feed button and a little screen */
function feederGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), bh = H * 0.36, glass = new THREE.MeshPhysicalMaterial({ color: 0xe9eef0, roughness: 0.05, transparent: true, opacity: 0.32, depthWrite: false, clearcoat: 1 });
  const br = Math.min(W * 0.32, 0.058), fz = 2 * br + 0.02, Db = D - fz, cz = -fz - Db / 2, bz = -fz / 2; // the bowl stands in front of the body, not in it
  own(new RoundedBoxGeometry(W * 0.92, 0.012, fz + 0.03, 2, 0.006).translate(0, 0.006, -(fz + 0.03) / 2), mats.foam); // the foot run forward under the bowl
  own(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(br * 0.7, 0), new THREE.Vector2(br, 0.042), new THREE.Vector2(br * 1.06, 0.042), new THREE.Vector2(br * 1.06, 0.039), new THREE.Vector2(br * 0.97, 0.039), new THREE.Vector2(br * 0.68, 0.003), new THREE.Vector2(0, 0.003)], 40).translate(0, 0.012, bz), M.steel); // the steel bowl
  own(new RoundedBoxGeometry(W, bh, Db, 4, 0.03).translate(0, bh / 2, cz), mats.foam); // the base
  own(new RoundedBoxGeometry(0.05, 0.026, 0.03, 2, 0.008).translate(0, bh - 0.05, -fz + 0.014), M.dark); // the chute, out over the bowl
  const hw = W * 0.92, hd = Db * 0.9, hh = H - bh - 0.045; own(new RoundedBoxGeometry(hw, hh, hd, 4, 0.03).translate(0, bh + hh / 2, cz), glass); // the clear hopper, on the base
  own(new RoundedBoxGeometry(hw - 0.012, hh * 0.55, hd - 0.012, 3, 0.025).translate(0, bh + hh * 0.275 + 0.004, cz), new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: 1 })); // the kibble in it
  own(new RoundedBoxGeometry(hw + 0.008, 0.045, hd + 0.008, 3, 0.02).translate(0, H - 0.0225, cz), mats.foam); // the lid
  own(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 24).translate(0, H + 0.003, cz + hd * 0.22), M.white); own(new RoundedBoxGeometry(0.034, 0.002, 0.018, 1, 0.0008).translate(0, H + 0.001, cz - hd * 0.15), M.dark); // the feed button; the little screen
  group.userData.ctrlPt = new V3(0, H + 0.006, cz + hd * 0.22);
}
/* a pet water fountain: a squarish body holding the water, a clear window on its front showing the level, a dished top with the water standing in it and a little dome of it welling up out of the spout in the middle */
function petfountGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, k = Math.max(0, Math.min(1, (S.rr ?? 60) / 100)), water = new THREE.MeshPhysicalMaterial({ color: 0x9cc9e4, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.75, thickness: 0.01 });
  const rrs = (hw, hd, rr) => { rr = Math.max(0.0005, Math.min(rr, hw - 0.0002, hd - 0.0002)); const sh = new THREE.Shape(); sh.moveTo(-hw + rr, -hd); sh.lineTo(hw - rr, -hd); sh.absarc(hw - rr, -hd + rr, rr, -Math.PI / 2, 0); sh.lineTo(hw, hd - rr); sh.absarc(hw - rr, hd - rr, rr, 0, Math.PI / 2); sh.lineTo(-hw + rr, hd); sh.absarc(-hw + rr, hd - rr, rr, Math.PI / 2, Math.PI); sh.lineTo(-hw, -hd + rr); sh.absarc(-hw + rr, -hd + rr, rr, Math.PI, Math.PI * 1.5); return sh; };
  const slab = (hw, hd, rr, y0, h, m, bv = 0) => { const g = new THREE.ExtrudeGeometry(rrs(hw - bv, hd - bv, rr - bv), { depth: Math.max(0.0005, h - 2 * bv), bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelSegments: 3, curveSegments: 24 }); g.rotateX(-Math.PI / 2); g.translate(0, y0 + bv, cz); return own(g, m); };
  const R = Math.min(W, D) / 2 * k; // one corner radius from the R slider for the body, the dish and the water in it: square at 0, round at 100 when W = D
  slab(W / 2, D / 2, R, 0, H - 0.01, mats.foam, 0.008); // the body
  slab(W / 2 - 0.015, D / 2 - 0.015, R - 0.015, H - 0.012, 0.012, M.white); // the dish set into its top
  slab(W / 2 - 0.021, D / 2 - 0.021, R - 0.021, H - 0.0025, 0.002, water); // the water standing in it, the same shape
  own(new THREE.CylinderGeometry(0.016, 0.022, 0.012, 24).translate(0, H + 0.006, cz), M.white); // the spout
  own(new THREE.SphereGeometry(0.018, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1).translate(0, H + 0.012, cz), water); // the water welling out of it
  { const jet = water.clone(); jet.color.set(0x6fb4e0); jet.transmission = 0.3; jet.opacity = 0.7; own(new THREE.CylinderGeometry(0.005, 0.007, 0.03, 16).translate(0, H + 0.027, cz), jet); // the jet up out of the spout
    const bell = new THREE.LatheGeometry([0, 0.25, 0.5, 0.75, 1].map((u) => new THREE.Vector2(0.006 + u * 0.03, H + 0.042 - 0.034 * u * u)), 32).translate(0, 0, cz); own(bell, Object.assign(jet.clone(), { side: THREE.DoubleSide })); // falling back over it in a bell onto the dish
    const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.98, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); group.add(r); return r; });
    const set = (e) => rings.forEach((r, i) => { const u = ((e * 3 + i / 3) % 1 + 1) % 1, rad = 0.04 + u * (Math.min(W, D) / 2 - 0.05); r.scale.setScalar(rad); r.position.set(0, H - 0.0003, cz); r.material.opacity = 0.45 * (1 - u); }); // ripples running out from where it falls
    set(0); group.userData.canopy = { dur: 3, set }; }
  own(new RoundedBoxGeometry(0.024, (H - 0.01) * 0.55, 0.004, 2, 0.002).translate(0, (H - 0.01) * 0.45, 0.001), water); // the level window, at the middle of the front where it is flat at any R
  own(new THREE.CircleGeometry(0.003, 12).translate(0, H * 0.09, 0.0012), M.lit); // the pump's light
}
for (const k of ['scratch', 'cattower', 'litter', 'kibble', 'cratew', 'feeder', 'petfount']) NEWK.add(k);
Object.assign(NEWGEO, { scratch: scratchGeo, cattower: catTowerGeo, litter: litterGeo, kibble: kibbleGeo, cratew: crateWireGeo, feeder: feederGeo, petfount: petfountGeo });
DETAIL.petfount = [MAT_ROW];
/* ---------- small pets: a hamster cage, a bird cage; a dog's stairs and ramp ---------- */
const wireMat = () => new THREE.MeshStandardMaterial({ color: 0xe8e8e6, roughness: 0.35, metalness: 0.6 });
/* bars round a box from y0 to y1 (each face's uprights at the spacing, rails at the top and bottom), skipping where a door sits: skip(x, face) */
function barsBox(K, W, D, y0, y1, sp, r, skip = () => false) {
  const n = (L) => Math.max(2, Math.round(L / sp));
  for (const z of [0, -D]) for (let i = 0; i <= n(W); i++) { const x = -W / 2 + (i * W) / n(W); if (!skip(x, z === 0 ? 'f' : 'b')) K.rod(new V3(x, y0, z), new V3(x, y1, z), r); }
  for (const x of [-W / 2, W / 2]) for (let i = 1; i < n(D); i++) { const z = -(i * D) / n(D); K.rod(new V3(x, y0, z), new V3(x, y1, z), r); }
  for (const y of [y0, y1]) { K.rod(new V3(-W / 2, y, 0), new V3(W / 2, y, 0), r * 1.6); K.rod(new V3(-W / 2, y, -D), new V3(W / 2, y, -D), r * 1.6); K.rod(new V3(-W / 2, y, 0), new V3(-W / 2, y, -D), r * 1.6); K.rod(new V3(W / 2, y, 0), new V3(W / 2, y, -D), r * 1.6); }
}
/* a hamster cage: a deep plastic tray (bedding in it) under a wire top; a hatch in the top, hinged at its back, lifts on Play; a wheel, a little
   house, a bowl and a drinking bottle hung on the side bars inside */
function hamsterGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, bh = Math.min(0.17, H * 0.42), t = 0.008, wm = wireMat(), r = 0.0018;
  own(new RoundedBoxGeometry(W, 0.012, D, 2, 0.006).translate(0, 0.006, cz), mats.foam); // the tray: floor, walls, rim
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(t, bh, D, 2, 0.003).translate(sx * (W / 2 - t / 2), bh / 2, cz), mats.foam);
  for (const z of [-t / 2, -D + t / 2]) own(new RoundedBoxGeometry(W - 2 * t + 0.002, bh, t, 2, 0.003).translate(0, bh / 2, z), mats.foam);
  own(new RoundedBoxGeometry(W - 2 * t, bh * 0.45, D - 2 * t, 2, 0.004).translate(0, 0.012 + bh * 0.225, cz), new THREE.MeshStandardMaterial({ color: 0xe7d9b8, roughness: 1 })); // the bedding
  const fy = 0.012 + bh * 0.45; // the bedding's top: what stands inside stands on it
  const Wi = W - 0.01, Di = D - 0.01; const top = new THREE.Group(); top.position.set(0, 0, -0.005); group.add(top);
  const KT = kit(top, wm); barsBox(KT, Wi, Di, bh - 0.004, H, 0.025, r); // the wire top, standing on the tray's rim
  const hw = Math.min(0.24, Wi * 0.45), hd = Math.min(0.2, Di * 0.5), hz0 = -Di / 2 + hd / 2, hx = -Math.min(0.08, Wi / 2 - hw / 2 - 0.03); // the hatch: a hole in the top grid, its own lid
  for (let i = 1; i < Math.round(Wi / 0.025); i++) { const x = -Wi / 2 + (i * Wi) / Math.round(Wi / 0.025); if (Math.abs(x - hx) < hw / 2) { KT.rod(new V3(x, H, 0), new V3(x, H, hz0 + 0.004), r); KT.rod(new V3(x, H, hz0 - hd - 0.004), new V3(x, H, -Di), r); } else KT.rod(new V3(x, H, 0), new V3(x, H, -Di), r); } // the top's wires, cut round the hatch
  KT.rod(new V3(hx - hw / 2 - 0.004, H, hz0 + 0.004), new V3(hx + hw / 2 + 0.004, H, hz0 + 0.004), r * 1.6); KT.rod(new V3(hx - hw / 2 - 0.004, H, hz0 - hd - 0.004), new V3(hx + hw / 2 + 0.004, H, hz0 - hd - 0.004), r * 1.6);
  const hatch = new THREE.Group(); hatch.position.set(hx, H + 0.004, hz0 - hd); top.add(hatch); const KH = kit(hatch, wm); // hinged on its back edge
  for (const x of [-hw / 2, hw / 2]) KH.rod(new V3(x, 0, 0), new V3(x, 0, hd), r * 1.6); for (const z of [0, hd]) KH.rod(new V3(-hw / 2, 0, z), new V3(hw / 2, 0, z), r * 1.6);
  for (let i = 1; i < Math.round(hw / 0.025); i++) { const x = -hw / 2 + (i * hw) / Math.round(hw / 0.025); KH.rod(new V3(x, 0, 0), new V3(x, 0, hd), r); }
  meshIn(hatch)(new RoundedBoxGeometry(0.04, 0.008, 0.012, 2, 0.003).translate(0, 0.004, hd + 0.004), mats.foam); // its tab
  group.userData.canopy = { set: (e) => { hatch.rotation.x = -deg(105) * e; }, dur: 0.8 };
  group.userData.ctrlPt = new V3(hx + hw / 2 + 0.04, H + 0.004, -0.03); // the hand on the top's front edge, beside the hatch
  // inside: a wheel on its stand (left), a house (right, back), a bowl, a bottle on the right bars
  const wr = Math.min(0.1, (H - fy) * 0.42, D * 0.3), wx = -W / 2 + 0.05 + 0.03, wy = fy + wr + 0.03, wz = cz;
  own(new THREE.TorusGeometry(wr, 0.006, 8, 40).rotateY(Math.PI / 2).translate(wx + 0.025, wy, wz), mats.foam); own(new THREE.CylinderGeometry(wr, wr, 0.004, 40).rotateZ(Math.PI / 2).translate(wx, wy, wz), mats.foam); // the wheel: its back and rim
  own(new THREE.CylinderGeometry(wr * 0.98, wr * 0.98, 0.05, 40, 1, true).rotateZ(Math.PI / 2).translate(wx + 0.025, wy, wz), Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }));
  own(new RoundedBoxGeometry(0.012, wy - fy, 0.03, 2, 0.004).translate(wx - 0.008, fy + (wy - fy) / 2, wz), M.dark); own(new RoundedBoxGeometry(0.03, 0.006, 0.12, 2, 0.002).translate(wx - 0.008, fy + 0.003, wz), M.dark); // its stand and foot
  const hs = Math.min(0.13, (W - 0.2) * 0.4, (H - fy) * 0.6); own(new RoundedBoxGeometry(hs, hs * 0.8, hs, 3, 0.012).translate(W / 2 - 0.02 - hs / 2, fy + hs * 0.4, -D + 0.02 + hs / 2), new THREE.MeshStandardMaterial({ color: 0xc8a272, roughness: 0.9 })); // the wooden house
  own(new THREE.CircleGeometry(hs * 0.22, 24).translate(W / 2 - 0.02 - hs / 2, fy + hs * 0.32, -D + 0.02 + hs + 0.0008), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 1 }));
  own(new THREE.CylinderGeometry(0.035, 0.03, 0.022, 24).translate(0.02, fy + 0.011, -0.07), M.white); // the bowl
  const bx = W / 2 - 0.016, by = H - 0.1; own(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 20).translate(bx, by, cz + 0.06), new THREE.MeshPhysicalMaterial({ color: 0xd6eef7, roughness: 0.1, transparent: true, opacity: 0.5 })); own(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 8).rotateZ(-0.6).translate(bx - 0.014, by - 0.07, cz + 0.06), M.steel); // the bottle and its spout
}
/* a bird cage: a tray base, bars round it with rails part way, a flat top with a ring to lift it by; a door in the front swings open on Play;
   perches across inside and two cups. The tall one stands on a stand with casters and a shelf */
function birdcageGeo(group, W, D, H) {
  const M = gMats(), stand = H > 1.0, wm = wireMat(), r = 0.0022, dark = new THREE.MeshStandardMaterial({ color: 0x2c2d30, roughness: 0.5, metalness: 0.4 });
  const ch = stand ? Math.min(0.85, H * 0.58) : H - 0.04, y0 = stand ? H - ch - 0.04 : 0, bh = 0.09;
  if (stand) { const own = meshIn(group), KD = kit(group, dark), lx = W / 2 - 0.014, lz = 0.014; for (const x of [-lx, lx]) for (const z of [-lz, -D + lz]) { KD.rod(new V3(x, 0.045, z), new V3(x, y0, z), 0.012); own(new THREE.SphereGeometry(0.022, 14, 10).translate(x, 0.024, z), mats.tire); } own(new RoundedBoxGeometry(W - 0.03, 0.012, D - 0.03, 2, 0.004).translate(0, 0.2, -D / 2), dark); own(new RoundedBoxGeometry(W, 0.016, D, 2, 0.004).translate(0, y0 - 0.008, -D / 2), dark); } // legs on casters at the corners, a shelf, the table the cage sits on
  const off = stand ? 0.15 : 0, cg = new THREE.Group(); cg.position.z = -off; group.add(cg); const Dc = D - off, own = meshIn(cg), K = kit(cg, wm), cz = -Dc / 2; // on its stand the cage sits back, the table's front edge before it
  own(new RoundedBoxGeometry(W, bh, Dc, 3, 0.012).translate(0, y0 + bh / 2, cz), mats.foam); // the tray base
  own(new RoundedBoxGeometry(W * 0.86, 0.004, 0.003, 1, 0.001).translate(0, y0 + bh * 0.4, 0.0015), M.dark); // the drawer's seam
  const dome = dv('ctop') === 'dome', dH = dome ? Math.min((W - 0.01) * 0.34, ch * 0.32) : 0; // a dome top: the walls stop lower and a vault of arched bars rises over them to the same overall height
  const yb = y0 + bh, yt = y0 + ch - dH, dw = Math.min(0.17, W * 0.42), dh = Math.min(0.2, (yt - yb) * 0.4), dyb = yb + Math.max(0.03, (yt - yb) * 0.28);
  barsBox(K, W - 0.01, Dc - 0.01, yb, yt, 0.025, r, (x, f) => f === 'f' && Math.abs(x) < dw / 2 - 0.004);
  for (const f of [0.35, 0.7]) { const y = yb + (yt - yb) * f; K.rod(new V3(-W / 2 + 0.005, y, -0.005), new V3(W / 2 - 0.005, y, -0.005), r * 1.3); K.rod(new V3(-W / 2 + 0.005, y, -Dc + 0.005), new V3(W / 2 - 0.005, y, -Dc + 0.005), r * 1.3); } // rails part way up
  for (let x = -dw / 2; x <= dw / 2 + 0.001; x += dw / Math.round(dw / 0.025)) { K.rod(new V3(x, dyb + dh + 0.004, -0.005), new V3(x, yt, -0.005), r); K.rod(new V3(x, yb, -0.005), new V3(x, dyb - 0.004, -0.005), r); } // bars over and under the door's opening
  for (const y of [dyb - 0.004, dyb + dh + 0.004]) K.rod(new V3(-dw / 2 - 0.004, y, -0.005), new V3(dw / 2 + 0.004, y, -0.005), r * 1.6);
  for (const x of [-dw / 2 - 0.006, dw / 2 + 0.006]) K.rod(new V3(x, dyb - 0.004, -0.0005), new V3(x, Math.min(yt, dyb + 2 * dh + 0.01), -0.0005), r * 1.2); // the guides the door slides up in
  if (!dome) { own(new RoundedBoxGeometry(W - 0.004, 0.012, Dc - 0.004, 2, 0.004).translate(0, yt + 0.006, cz), dark); own(new THREE.TorusGeometry(0.03, 0.004, 8, 28).translate(0, yt + 0.042, cz), dark); own(new THREE.CylinderGeometry(0.006, 0.006, 0.014, 10).translate(0, yt + 0.012, cz), dark); } // the flat top and its ring
  else { const w2 = (W - 0.01) / 2, z1 = -(Dc - 0.01), arcY = (x) => yt + dH * Math.sqrt(Math.max(0, 1 - (x / w2) ** 2)), nW = Math.max(2, Math.round((W - 0.01) / 0.025)), nD = Math.max(2, Math.round((Dc - 0.01) / 0.025)); // the dome: a barrel vault over the cage
    const arch = (z, rr) => { const pts = []; for (let i = 0; i <= 32; i++) { const t = Math.PI * i / 32; pts.push(new V3(-w2 * Math.cos(t), yt + dH * Math.sin(t), z)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, rr, 6), wm); };
    for (let i = 0; i <= nD; i += 2) arch((i / nD) * z1, i === 0 || i === nD ? r * 1.6 : r); if (nD % 2) arch(z1, r * 1.6); // arched ribs across it, heavier at the ends
    for (const z of [0, z1]) for (let i = 1; i < nW; i++) { const x = -w2 + (i * 2 * w2) / nW; if (z === 0 && Math.abs(x) < dw / 2 - 0.004 && dyb + 2 * dh + 0.01 > yt) continue; K.rod(new V3(x, yt, z), new V3(x, arcY(x) - 0.001, z), r); } // the end walls' bars up into the arch
    for (const th of [0.3, 0.6, 0.9, 1.2, Math.PI / 2, Math.PI - 1.2, Math.PI - 0.9, Math.PI - 0.6, Math.PI - 0.3]) K.rod(new V3(-w2 * Math.cos(th), yt + dH * Math.sin(th), 0), new V3(-w2 * Math.cos(th), yt + dH * Math.sin(th), z1), th === Math.PI / 2 ? r * 1.6 : r); // the rails along the vault
    own(new THREE.CylinderGeometry(0.006, 0.006, 0.016, 10).translate(0, yt + dH + 0.007, cz), dark); own(new THREE.TorusGeometry(0.03, 0.004, 8, 28).translate(0, yt + dH + 0.046, cz), dark); } // the hanging ring on its crown
  const door = new THREE.Group(); door.position.set(-dw / 2, dyb, 0.004); cg.add(door); const KR = kit(door, wm); KR.rod(new V3(0, 0, 0), new V3(dw, 0, 0), r * 1.6); KR.rod(new V3(0, dh, 0), new V3(dw, dh, 0), r * 1.6); for (let x = 0; x <= dw + 0.001; x += dw / Math.round(dw / 0.025)) KR.rod(new V3(x, 0, 0), new V3(x, dh, 0), r); // the door: it slides up in front of the bars over it
  meshIn(door)(new RoundedBoxGeometry(0.03, 0.008, 0.01, 2, 0.003).translate(dw / 2, 0.002, 0.006), dark); // its lift tab
  const dmax = Math.min(dh * 0.9, yt - dyb - dh - 0.01); group.userData.canopy = { set: (e) => { door.position.y = dyb + dmax * e; }, dur: 0.8 };
  group.userData.ctrlPt = new V3(dw / 2 + 0.03, dyb + dh * 0.5, 0.01 - off); // the hand on the bars beside the door as it slides up
  const wood = new THREE.MeshStandardMaterial({ color: 0xb08a5a, roughness: 0.8 }), WK = kit(cg, wood); // perches across, at two heights and depths
  WK.rod(new V3(-W / 2 + 0.006, yb + (yt - yb) * 0.42, cz - Dc * 0.12), new V3(W / 2 - 0.006, yb + (yt - yb) * 0.42, cz - Dc * 0.12), 0.007); WK.rod(new V3(-W / 2 + 0.006, yb + (yt - yb) * 0.64, cz + Dc * 0.15), new V3(W / 2 - 0.006, yb + (yt - yb) * 0.64, cz + Dc * 0.15), 0.007);
  for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.04), y = yb + 0.05; own(new RoundedBoxGeometry(0.05, 0.035, 0.04, 2, 0.006).translate(x, y, -0.0275), mats.foam); // the two cups, hung on the front bars
    for (const hx of [-0.016, 0.016]) { K.rod(new V3(x + hx, y + 0.012, -0.0078), new V3(x + hx, y + 0.034, -0.0078), r * 1.2); K.rod(new V3(x + hx, y + 0.034, -0.0078), new V3(x + hx, y + 0.034, -0.0015), r * 1.2); K.rod(new V3(x + hx, y + 0.034, -0.0015), new V3(x + hx, y + 0.024, -0.0015), r * 1.2); } } // each on two wire hooks over the bars
}
/* a dog's way up onto a sofa or bed: foam stairs (three or four steps rising to the back) or a ramp, in a fabric cover with a grippy top */
function dogstepGeo(group, W, D, H) {
  const own = meshIn(group), pad = new THREE.MeshStandardMaterial({ color: 0x8c8a86, roughness: 1 }), ramp = (S.style || 'stairs') === 'ramp';
  if (!ramp) { const n = H > 0.45 ? 4 : 3, dz = D / n, h = H / n;
    for (let i = 0; i < n; i++) { const y = (i + 1) * h, z0 = -i * dz; own(new RoundedBoxGeometry(W, y, dz + (i < n - 1 ? 0.002 : 0), 3, 0.012).translate(0, y / 2, z0 - dz / 2), mats.foam); own(new RoundedBoxGeometry(W - 0.03, 0.004, dz - 0.03, 2, 0.002).translate(0, y + 0.002, z0 - dz / 2), pad); } // each step a block from the floor, a grippy pad on its tread
    group.userData.palmPt = new V3(0, H + 0.004, -D + dz / 2 + 0.02); return; }
  const top = Math.min(0.28, D * 0.28), sl = D - top, sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(sl, H), new THREE.Vector2(D, H), new THREE.Vector2(D, 0)]); // the side profile: a slope up to a landing
  const g = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }); g.rotateY(Math.PI / 2); g.translate(-W / 2, 0, 0); g.computeVertexNormals(); // laid along -z: low at the front
  own(g, mats.foam);
  const a = Math.atan2(H, sl); for (let i = 1; i < 9; i++) { const f = i / 9; own(new RoundedBoxGeometry(W - 0.04, 0.006, 0.02, 2, 0.002).rotateX(a).translate(0, H * f + 0.004 * Math.cos(a), -sl * f - 0.004 * Math.sin(a) * 0), pad); } // grip strips across the slope
  own(new RoundedBoxGeometry(W - 0.03, 0.004, top - 0.03, 2, 0.002).translate(0, H + 0.008, -sl - top / 2), pad); // the landing's pad
  group.userData.palmPt = new V3(0, H + 0.012, -sl - top / 2);
}
DETAIL.birdcage = [{ k: 'ctop', ko: '윗면', en: 'Top', opts: [['flat', '평평', 'Flat'], ['dome', '돔', 'Dome']], def: 'flat' }];
for (const k of ['hamster', 'birdcage', 'dogstep']) NEWK.add(k);
Object.assign(NEWGEO, { hamster: hamsterGeo, birdcage: birdcageGeo, dogstep: dogstepGeo });

/* a massage chair: a padded seat between two big arm shells (the arm airbag channels on top), a reclining back with shoulder wings and a head
   pillow, and a calf-and-foot rest hinged at the knees that rises as the back goes down (zero-gravity); the rest's length follows the legs,
   as real chairs measure them. D is the upright footprint: reclined, the leg rest reaches past the front */
const massageLay = () => { const D = S.d / 1000, H = S.h / 1000, a = deg(clamp(+(dv('mrec') ?? 50), 35, 62)), ad = (a * 180) / Math.PI, lb = deg(clamp(12 + ((ad - 30) * 58) / 45, 12, 70)), top = 0.47, Lb = clamp((H - top - 0.03) / Math.sin(deg(60)), 0.6, 1.05), zb = -D + Lb * Math.cos(a) + 0.2 * Math.sin(a) + 0.03; return { zb, a, t: 0, top, kn: 0, lb, Lb }; };
const massageKnee = (A) => { const L = massageLay(), k = S.scale || 1; if (!A || !A.H) return { kz: L.zb + 0.1 + 0.44, ky: L.top + 0.09, sh: 0.4, cr: 0.05 }; return { kz: L.zb + lieHipOff(A, 0.1) + A.thigh / k, ky: L.top + (0.066 * A.H) / k, sh: A.shank / k, cr: (0.05 * A.H) / 1.75 / k }; };
function massageGeo(group, W, D, H) {
  const L = massageLay(), A = S.A && S.A.H ? S.A : null, K = massageKnee(A), own = meshIn(group), cm = propMat(), M = gMats(), pad = Object.assign(mats.foam.clone(), { roughness: 0.65 });
  const aw = clamp(W * 0.17, 0.11, 0.15), sw = W - 2 * aw - 0.006, r = new V3(0, Math.sin(L.a), -Math.cos(L.a)), nrm = new V3(0, Math.cos(L.a), Math.sin(L.a)), P0 = new V3(0, L.top, L.zb), z0 = L.zb - 0.06, z1 = K.kz - 0.06;
  own(new RoundedBoxGeometry(W - 0.05, L.top - 0.1, z1 - z0 + 0.1, 3, 0.04).translate(0, (L.top - 0.1) / 2 + 0.004, (z0 + z1) / 2 - 0.05), cm); // the base under the seat
  own(new RoundedBoxGeometry(sw, 0.1, z1 - z0 + 0.04, 3, 0.04).translate(0, L.top - 0.05, (z0 + z1) / 2 + 0.02), pad); // the seat cushion, its top at the seat line
  for (const s of [-1, 1]) { const x = s * (W / 2 - aw / 2), az0 = L.zb - 0.16, az1 = L.zb + 0.56; own(new RoundedBoxGeometry(aw, L.top + 0.12, az1 - az0, 3, 0.05).translate(x, (L.top + 0.12) / 2 + 0.004, (az0 + az1) / 2), cm); own(new RoundedBoxGeometry(aw - 0.03, 0.03, az1 - az0 - 0.08, 2, 0.012).translate(x, L.top + 0.124 + 0.012, (az0 + az1) / 2 + 0.01), pad); } // the arm shells, a pad on each (the arm airbag channel)
  own(new RoundedBoxGeometry(0.05, 0.11, 0.018, 2, 0.008).translate(W / 2 - aw / 2, L.top - 0.02, L.zb + 0.56 + 0.009), M.dark); // the remote docked on the right arm's front
  const b0 = P0.clone().addScaledVector(nrm, -0.07).addScaledVector(r, -0.02), b1 = P0.clone().addScaledVector(nrm, -0.07).addScaledVector(r, L.Lb); own(boxAt(sw, 0, 0.14, b0, b1, 0.05), pad); // the back pad, its face on the line from the hinge
  const c0 = P0.clone().addScaledVector(nrm, -0.2).addScaledVector(r, -0.06), c1 = P0.clone().addScaledVector(nrm, -0.2).addScaledVector(r, L.Lb + 0.06); own(boxAt(sw + 0.03, 0, 0.12, c0, c1, 0.05), cm); // the shell behind it, between the arms
  for (const s of [-1, 1]) { const o = new V3(s * (sw / 2 + 0.04), 0, 0), w0 = P0.clone().add(o).addScaledVector(nrm, -0.05).addScaledVector(r, L.Lb * 0.5), w1 = P0.clone().add(o).addScaledVector(nrm, -0.05).addScaledVector(r, L.Lb + 0.05); own(boxAt(0.08, 0, 0.26, w0, w1, 0.035), cm); } // the shoulder wings
  const hs = A ? clamp(lieHeadS(A, lieHipOff(A, 0.1)) / (S.scale || 1), 0.4, L.Lb - 0.12) : L.Lb - 0.16, hc = P0.clone().addScaledVector(r, hs - 0.04).addScaledVector(nrm, -0.012); own(boxAt(Math.min(0.3, sw - 0.06), 0, 0.05, hc.clone().addScaledVector(r, -0.11), hc.clone().addScaledVector(r, 0.11), 0.024), pad); // the head pillow, its face just proud of the back
  const u = new V3(0, -Math.sin(L.lb), Math.cos(L.lb)), n2 = new V3(0, Math.cos(L.lb), Math.sin(L.lb)), Kp = new V3(0, K.ky, K.kz), len = K.sh - 0.08, off = -K.cr - 0.07; // the leg rest: hinged under the knees, its trough face under the calves
  const p0 = Kp.clone().addScaledVector(n2, off), p1 = p0.clone().addScaledVector(u, len); own(boxAt(sw - 0.02, 0, 0.06, p0.clone().addScaledVector(n2, -0.012).addScaledVector(u, 0.02), p1.clone().addScaledVector(n2, -0.012), 0.025), pad); // the calf trough's floor
  for (const s of [-1, 1]) { const o = new V3(s * (sw / 2 - 0.035), 0, 0); own(boxAt(0.06, 0, 0.2, p0.clone().add(o).addScaledVector(n2, 0.07).addScaledVector(u, 0.06), p1.clone().add(o).addScaledVector(n2, 0.07), 0.025), cm); } // its side walls
  { const k = S.scale || 1, ay = A ? A.ankleY / k : 0.065, fl = A ? A.footL / k : 0.24, dy = 0.012 + K.sh * Math.sin(L.lb), ay0 = K.ky - dy, az = K.kz + Math.sqrt(Math.max(0, K.sh * K.sh - dy * dy)), fy = ay0 - 0.075, zw = az + ay + 0.032, fz0 = az - 0.1; // the feet stand up in it (toes up): the heels on its floor, the soles against its front plate
    own(new RoundedBoxGeometry(sw - 0.02, 0.05, zw - fz0, 3, 0.02).translate(0, fy - 0.025, (fz0 + zw) / 2), pad); own(new RoundedBoxGeometry(sw - 0.02, fl * 0.95 + 0.05, 0.05, 3, 0.02).translate(0, fy - 0.05 + (fl * 0.95 + 0.05) / 2, zw + 0.025), pad);
    const ph = fl * 0.95 + 0.1, pz0 = fz0 - 0.02, pz1 = zw + 0.1; own(new RoundedBoxGeometry(sw + 0.04, 0.07, pz1 - pz0, 3, 0.03).translate(0, fy - 0.085, (pz0 + pz1) / 2), cm); own(new RoundedBoxGeometry(sw + 0.04, ph, 0.06, 3, 0.03).translate(0, fy - 0.05 + ph / 2, zw + 0.08), cm); for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.05, ph, pz1 - pz0, 3, 0.02).translate(s * (sw / 2 - 0.005), fy - 0.05 + ph / 2, (pz0 + pz1) / 2), cm); } // the foot pocket
  const s0 = p0.clone().addScaledVector(n2, -0.07), s1 = p1.clone().addScaledVector(n2, -0.07); own(boxAt(sw + 0.02, 0, 0.09, s0, s1, 0.035), cm); // the shell under it
  own(boxAt(0.05, 0, 0.05, new V3(0, L.top - 0.12, z1 - 0.02), s0.clone().addScaledVector(u, 0.12), 0.015), cm); // the hinge arm from the base
  group.userData.massage = { u, n2, p1 };
  group.userData.loungeArms = { ax: sw / 2 + 0.04, y: L.top + 0.124 + 0.036 + 0.014 * clamp((deg(50) - L.a) / deg(15), 0, 1), z: L.zb + 0.32 }; // the forearms along the arm channels, the hands toward their front
}
DETAIL.massage = [{ ...DR('mrec', '등받이 기울기 (바닥 기준)', 'Back recline (° from level)', 35, 62, 50, 1, '°'), apply: true }, MAT_ROW];
NEWK.add('massage'); Object.assign(NEWGEO, { massage: massageGeo });

/* a living box (lidded storage box): a thin-walled body with stiffening ribs, a flange round its mouth with a finger ledge under it at each end,
   and a lid that sits over the flange, its top recessed with a raised stacking panel, two latches at the front. The lid lifts at the front
   on Play (hinged at the back, as the person lifts it). Stack them or set more beside it with the units row */
function livingboxGeo(group, W, D, H) {
  const own = meshIn(group), t = 0.005, lh = clamp(H * 0.11, 0.022, 0.04), bh = H - lh, ins = 0.01, bw = W - 2 * ins, bd = D - 2 * ins, M = gMats(), inner = M.dark || mats.trim;
  own(new RoundedBoxGeometry(bw - 0.01, 0.008, bd - 0.01, 2, 0.004).translate(0, 0.004, -D / 2), mats.foam); // the floor
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(bw, bh - 0.012, t, 2, 0.002).translate(0, (bh - 0.012) / 2, -D / 2 + s * (bd / 2 - t / 2)), mats.foam); own(new RoundedBoxGeometry(t, bh - 0.012, bd - 2 * t, 2, 0.002).translate(s * (bw / 2 - t / 2), (bh - 0.012) / 2, -D / 2), mats.foam); } // the walls
  own(new THREE.PlaneGeometry(bw - 2 * t, bd - 2 * t).rotateX(-Math.PI / 2).translate(0, 0.0085, -D / 2), inner); // the inside floor, darker, seen with the lid up
  const fw = W - 0.012, fd = D - 0.012, fz = -D / 2; for (const s of [-1, 1]) { own(new RoundedBoxGeometry(fw, 0.012, (fd - bd) / 2 + t, 2, 0.003).translate(0, bh - 0.006, fz + s * (fd / 2 - ((fd - bd) / 2 + t) / 2)), mats.foam); own(new RoundedBoxGeometry((fw - bw) / 2 + t, 0.012, bd - 2 * t, 2, 0.003).translate(s * (fw / 2 - ((fw - bw) / 2 + t) / 2), bh - 0.006, fz), mats.foam); } // the flange round the mouth
  const nr = Math.max(2, Math.round(bw / 0.12)); for (let i = 1; i < nr; i++) { const x = -bw / 2 + (bw * i) / nr; for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.008, bh - 0.04, 0.003, 1, 0.001).translate(x, (bh - 0.04) / 2 + 0.015, fz + s * (bd / 2 + 0.0015)), mats.foam); } // stiffening ribs on the long walls
  for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.014, 0.01, Math.min(0.16, bd * 0.45), 2, 0.004).translate(s * (bw / 2 + 0.007), bh - 0.03, fz), mats.foam); // the finger ledge under the flange at each end
  const lid = new THREE.Group(); lid.position.set(0, bh, -D); group.add(lid); const ld = meshIn(lid), sk = 0.005; // hinged at the back
  ld(new RoundedBoxGeometry(W, 0.008, D, 3, 0.006).translate(0, lh - 0.012, D / 2), mats.foam); // the lid's top sheet
  for (const s of [-1, 1]) { ld(new RoundedBoxGeometry(W, lh - 0.008, sk, 2, 0.002).translate(0, (lh - 0.008) / 2, D / 2 + s * (D / 2 - sk / 2)), mats.foam); ld(new RoundedBoxGeometry(sk, lh - 0.008, D - 2 * sk, 2, 0.002).translate(s * (W / 2 - sk / 2), (lh - 0.008) / 2, D / 2), mats.foam); } // its skirt over the flange
  ld(new RoundedBoxGeometry(W * 0.78, 0.006, D * 0.72, 2, 0.003).translate(0, lh - 0.005, D / 2), mats.foam); // the raised stacking panel
  for (const s of [-1, 1]) ld(new RoundedBoxGeometry(Math.min(0.05, W * 0.12), 0.034, 0.006, 2, 0.002).translate(s * W * 0.3, lh - 0.02 - 0.012, D + 0.003), mats.foam); // the latches down the front
  group.userData.canopy = { set: (e) => { lid.rotation.x = -deg(80) * e; }, dur: 0.8 };
  group.userData.ctrlPt = new V3(0, H - 0.012, 0.006);
}
DETAIL.livingbox = [MAT_ROW];
NEWK.add('livingbox'); Object.assign(NEWGEO, { livingbox: livingboxGeo });

/* a projecting balcony: a slab out from the facade, round (a flattened half-ellipse) or square, a railing round its edge (the same glass or
   bars as the plain railing), and behind it the facade with a sliding balcony door. Built from the railing's front at z = 0 back toward +z to
   the wall (the person stands on the slab, facing out), the deck's top level with the floor; the hands on the top rail at the front */
const BALC = { wallT: 0.2, slab: 0.18, lip: 0.06, door: { w: 1.8, h: 2.2 } };
function balcPath(W, Dp, round) { // the railing's line, from the wall on the left round the front to the wall on the right
  const P = [], a = W / 2;
  if (round) { const n = 2.4, N = 64; for (let i = 0; i <= N; i++) { const th = Math.PI * i / N, c = Math.cos(th), s = Math.sin(th); P.push(new V3(-a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), 0, Dp - Dp * Math.pow(s, 2 / n))); } }
  else { const r = 0.08, arc = (cx, cz, a0) => { for (let i = 0; i <= 6; i++) { const t = a0 + (Math.PI / 2) * i / 6; P.push(new V3(cx + r * Math.cos(t), 0, cz + r * Math.sin(t))); } }; P.push(new V3(-a, 0, Dp)); arc(-a + r, r, Math.PI); arc(a - r, r, Math.PI * 1.5); P.push(new V3(a, 0, Dp)); }
  return P;
}
function sweepRect(P, w, h, yc) { // a rectangle w across (horizontal, out from the line) by h tall swept along a flat polyline
  const pos = [], idx = [], n = P.length;
  for (let i = 0; i < n; i++) { const t = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).setY(0).normalize(), o = new V3(t.z, 0, -t.x); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = P[i].clone().addScaledVector(o, u * w / 2); pos.push(q.x, yc + v * h / 2, q.z); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) { const a0 = i * 4 + j, a1 = i * 4 + (j + 1) % 4; idx.push(a0, a1, a0 + 4, a1, a1 + 4, a0 + 4); }
  idx.push(0, 1, 2, 0, 2, 3); const e = (n - 1) * 4; idx.push(e, e + 2, e + 1, e, e + 3, e + 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function balconyGeo(group, W, D, H) {
  const own = meshIn(group), round = S.style !== 'square', st = dv('rstyle') || 'glass', pm = propMat(), wood = dv('rtop') === 'wood', Dp = D, P = balcPath(W, Dp, round);
  const len = []; let L = 0; P.forEach((p, i) => { if (i) L += p.distanceTo(P[i - 1]); len.push(L); }); const at = (s) => { for (let i = 1; i < P.length; i++) if (len[i] >= s) { const t = (s - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]); return P[i - 1].clone().lerp(P[i], t); } return P[P.length - 1].clone(); };
  const sub = (s0, s1) => { const out = [at(s0)]; P.forEach((p, i) => { if (len[i] > s0 && len[i] < s1) out.push(p.clone()); }); out.push(at(s1)); return out; };
  const pw = 0.05, rw = 0.07, y0 = 0.115, y1 = H - 0.045, nSp = Math.max(2, Math.ceil(L / 1.2)), posts = []; for (let i = 0; i <= nSp; i++) posts.push(Math.min(L - 0.03, Math.max(0.03, (L * i) / nSp)));
  if (round) { const mid = L / 2; posts.forEach((s, i) => { if (Math.abs(s - mid) < 0.45) posts[i] = s < mid ? mid - 0.45 : mid + 0.45; }); } // no post where the hands go
  for (const s of posts) { const p = at(s); own(new RoundedBoxGeometry(pw, H - 0.04, pw, 2, 0.004).translate(p.x, (H - 0.04) / 2, p.z), pm); own(new THREE.BoxGeometry(pw + 0.04, 0.008, pw + 0.04).translate(p.x, 0.004, p.z), pm); } // posts on base plates
  own(sweepRect(P, rw, 0.045, H - 0.0225), wood ? new THREE.MeshStandardMaterial({ color: 0x9c6b43, roughness: 0.7 }) : pm); own(sweepRect(P, 0.03, 0.03, 0.1), pm); // the top rail, the bottom rail
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdfeef0, roughness: 0.05, transparent: true, opacity: 0.3, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  const ps = [...posts].sort((a, b) => a - b);
  for (let i = 0; i < ps.length - 1; i++) { const s0 = ps[i] + pw / 2 + 0.005, s1 = ps[i + 1] - pw / 2 - 0.005; if (s1 - s0 < 0.05) continue;
    if (st === 'glass') { own(sweepRect(sub(s0, s1), 0.012, y1 - y0 - 0.01, (y0 + y1) / 2), glass); for (const s of [s0 + 0.01, s1 - 0.01]) for (const y of [y0 + 0.12, y1 - 0.12]) { const p = at(s); own(new THREE.SphereGeometry(0.012, 10, 8).translate(p.x, y, p.z), mats.metal); } } // curved toughened glass on clamps
    else { const m = Math.max(1, Math.ceil((s1 - s0) / 0.11)); for (let j = 1; j < m; j++) { const p = at(s0 + ((s1 - s0) * j) / m); own(new THREE.CylinderGeometry(0.009, 0.009, y1 - y0, 10).translate(p.x, (y0 + y1) / 2, p.z), pm); } } // upright bars, gaps under 100 mm
  }
  { // the slab: its outline the railing's line set out by the lip, closed along the wall; a tiled deck on top, a fascia edge and a drip under it
    const ol = P.map((p, i) => { const t = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); return p.clone().add(new V3(-t.z, 0, t.x).multiplyScalar(BALC.lip)); }); ol[0].z = Dp; ol[ol.length - 1].z = Dp;
    const sh = new THREE.Shape(ol.map((p) => new THREE.Vector2(p.x, -p.z))), con = new THREE.MeshStandardMaterial({ color: 0xc9c6bf, roughness: 0.9 }), tile = new THREE.MeshStandardMaterial({ color: 0xb9b2a6, roughness: 0.75 });
    own(new THREE.ExtrudeGeometry(sh, { depth: BALC.slab, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, -BALC.slab, 0), con);
    const di = new THREE.Shape(P.map((p) => new THREE.Vector2(p.x, -p.z))); own(new THREE.ShapeGeometry(di).rotateX(-Math.PI / 2).translate(0, 0.002, 0), tile);
    const gl = new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.8 }); for (let x = -W / 2 + 0.3; x < W / 2; x += 0.3) own(new THREE.BoxGeometry(0.003, 0.0015, Dp).translate(x, 0.0028, Dp / 2), gl); for (let z = 0.3; z < Dp; z += 0.3) own(new THREE.BoxGeometry(W, 0.0015, 0.003).translate(0, 0.0028, z), gl); // the tile joints (under the railing they are out of sight)
  }
  { // the facade: a plastered wall with the door opening, a sliding glass balcony door in a dark aluminium frame, a sill
    const ww = W / 2 + 0.9, wt = BALC.wallT, dw = Math.min(BALC.door.w, W - 0.5), dh = BALC.door.h, plaster = new THREE.MeshStandardMaterial({ color: 0xece9e3, roughness: 0.95 }), alu = new THREE.MeshStandardMaterial({ color: 0x2c2e31, metalness: 0.5, roughness: 0.4 });
    const ws = new THREE.Shape([new THREE.Vector2(-ww, -0.6), new THREE.Vector2(ww, -0.6), new THREE.Vector2(ww, 2.8), new THREE.Vector2(-ww, 2.8)]); ws.holes.push(new THREE.Path([new THREE.Vector2(-dw / 2, 0), new THREE.Vector2(-dw / 2, dh), new THREE.Vector2(dw / 2, dh), new THREE.Vector2(dw / 2, 0)]));
    own(new THREE.ExtrudeGeometry(ws, { depth: wt, bevelEnabled: false }).translate(0, 0, Dp), plaster);
    const fz = Dp + wt * 0.45, fw = 0.06; own(new THREE.BoxGeometry(dw, fw, 0.08).translate(0, dh - fw / 2, fz), alu); own(new THREE.BoxGeometry(dw, 0.03, 0.1).translate(0, 0.015, fz), alu); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(fw, dh, 0.08).translate(sx * (dw / 2 - fw / 2), dh / 2, fz), alu); // the outer frame and its track
    const pwid = (dw - 2 * fw) / 2 + 0.03; [[-1, -0.02], [1, 0.02]].forEach(([sx, dz]) => { const cx = sx * (pwid / 2 - 0.015), z = fz + dz, sw = 0.05; own(new THREE.BoxGeometry(pwid, dh - 2 * fw, 0.008).translate(cx, dh / 2, z), new THREE.MeshPhysicalMaterial({ color: 0xcfe2e6, roughness: 0.04, transparent: true, opacity: 0.28, depthWrite: false }));
      for (const x of [cx - pwid / 2 + sw / 2, cx + pwid / 2 - sw / 2]) own(new THREE.BoxGeometry(sw, dh - 2 * fw, 0.035).translate(x, dh / 2, z), alu); for (const y of [fw + sw / 2, dh - fw - sw / 2]) own(new THREE.BoxGeometry(pwid, sw, 0.035).translate(cx, y, z), alu); }); // two sliding leaves, their stiles and rails
    own(new RoundedBoxGeometry(0.02, 0.16, 0.025, 2, 0.006).translate(-0.04, 1.05, fz - 0.04), alu); own(new RoundedBoxGeometry(0.02, 0.16, 0.025, 2, 0.006).translate(0.04, 1.05, fz + 0.04), alu); // the pulls at the meeting stiles
    own(new THREE.BoxGeometry(dw + 0.06, 0.02, 0.06).translate(0, 0.01, Dp + 0.01), new THREE.MeshStandardMaterial({ color: 0x8d8a85, roughness: 0.6 })); // the threshold
  }
  group.userData.ctrlPt = new V3(0, H - 0.0225, round ? 0.002 : 0); // the top rail's front middle, where the hands rest
}
NEWK.add('balcony'); NEWGEO.balcony = balconyGeo; DETAIL.balcony = DETAIL.rail;
