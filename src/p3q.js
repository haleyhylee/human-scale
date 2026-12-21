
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
  group.userData.ctrlPt = new V3(W * 0.12, H, cz + rw / 2);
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
  for (const s of [-1, 1]) { const x = s * (sw / 2 + 0.035); own(new RoundedBoxGeometry(0.06, 0.05, 0.5, 2, 0.02).translate(x, L.top + 0.17, L.zb + 0.12), cm); own(boxAt(0.05, 0, 0.05, new V3(x, L.top - 0.05, L.zb + 0.25), new V3(x, L.top + 0.15, L.zb + 0.25), 0.015), cm); own(boxAt(0.05, 0, 0.05, new V3(x, L.top - 0.05, L.zb - 0.05), new V3(x, L.top + 0.15, L.zb - 0.05), 0.015), cm); } // arms on their posts
  const lip = P0.clone().addScaledVector(r, L.Lb + 0.03), bw = 0.23, bc = lip.clone().addScaledVector(new V3(0, 0, -1), bw - 0.01), ry = lip.y - 0.005; // the bowl's near lip just past the rest, its rim a little higher
  const bowl = new THREE.LatheGeometry([new THREE.Vector2(0, -0.17), new THREE.Vector2(bw * 0.55, -0.165), new THREE.Vector2(bw * 0.86, -0.12), new THREE.Vector2(bw, -0.02), new THREE.Vector2(bw + 0.012, 0), new THREE.Vector2(bw + 0.012, 0.012), new THREE.Vector2(bw - 0.008, 0.012), new THREE.Vector2(bw - 0.02, -0.02), new THREE.Vector2(bw * 0.84, -0.11), new THREE.Vector2(bw * 0.53, -0.152), new THREE.Vector2(0, -0.157)], 48).scale(1.1, 1, 1).translate(0, ry, bc.z), ceram = new THREE.MeshStandardMaterial({ color: 0xf5f4f0, roughness: 0.25, side: THREE.DoubleSide });
  own(bowl, ceram); own(new RoundedBoxGeometry(0.14, 0.035, 0.07, 2, 0.015).translate(0, ry + 0.012, bc.z + bw - 0.01), M.dark); // the bowl; the neck pad on its near lip
  own(new RoundedBoxGeometry(0.34, ry - 0.16, 0.3, 2, 0.03).translate(0, (ry - 0.16) / 2, bc.z), cm); // the pedestal under the bowl
  const fz = bc.z - bw - 0.02; own(new THREE.CylinderGeometry(0.012, 0.014, 0.18, 16).translate(0.04, ry + 0.09, fz), mats.metal); own(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 12).rotateX(Math.PI / 2).translate(0.04, ry + 0.17, fz + 0.07), mats.metal); // the spout
  own(new THREE.CylinderGeometry(0.016, 0.013, 0.12, 16).translate(-0.08, ry + 0.06, fz), mats.metal); own(new RoundedBoxGeometry(0.04, 0.012, 0.025, 2, 0.004).translate(0.04, ry + 0.2, fz - 0.01), mats.metal); // the hand spray in its holder; the lever
}
DETAIL.shampoo = [{ ...DR('srec', '등받이 기울기 (°, 바닥 기준)', 'Back recline (° from level)', 25, 60, 42, 1), apply: true }, MAT_ROW];

/* a salon styling chair: a round chrome base, a hydraulic column with its pump pedal, a padded seat with arms and a low back, a footrest bar
   in front; H is the seat's top, raised and lowered by the pump (the feet on the footrest once the seat is up) */
const SALON = { foot: 0.38 }; // how far under the seat the footrest sits
const salonHipZ = () => (-S.d / 1000 * 0.55 - 0.06) * S.scale; // where the hips sit (holder z): back in the seat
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
  const own = meshIn(group), cm = mats.foam, dark = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.45 }), post = new THREE.MeshStandardMaterial({ color: 0x232528, roughness: 0.35, metalness: 0.4 });
  const t = deg(clamp(+(dv('otilt') ?? 15), 0, 60)), sh = W * 0.64, st = 0.018, yc = S.ctrl / 1000, cz = -D / 2, yaw = (orderSide() ? 1 : 0) * deg(22);
  const Y = new THREE.Group(); Y.position.set(0, 0, cz); Y.rotation.y = yaw; group.add(Y); const O = meshIn(Y); // turned on the post toward the diner
  O(new RoundedBoxGeometry(0.11, 0.008, 0.11, 2, 0.003).translate(0, 0.004, 0), post); for (const sx of [-1, 1]) for (const sz of [-1, 1]) O(new THREE.CylinderGeometry(0.004, 0.004, 0.002, 12).translate(sx * 0.04, 0.009, sz * 0.04), mats.metal); // the foot plate and its four screws
  const g = new THREE.Group(); g.position.set(0, yc, 0.02); g.rotation.x = -t; Y.add(g); const G = meshIn(g);
  G(new RoundedBoxGeometry(W, sh, st, 4, 0.008).translate(0, 0, -st / 2), cm); // the case
  G(new RoundedBoxGeometry(W - 0.018, sh - 0.018, 0.002, 2, 0.005).translate(0, 0, 0.0002), dark); // the black glass, a 9 mm bezel round it
  G(new THREE.PlaneGeometry(W - 0.03, sh - 0.03).translate(0, 0, 0.0014), userImgMat('screen', W - 0.03, sh - 0.03) || orderTex()); // the menu
  G(new THREE.CylinderGeometry(0.0025, 0.0025, 0.002, 16).rotateX(Math.PI / 2).translate(0, sh / 2 - 0.0055, 0.0004), dark); // the camera
  G(new RoundedBoxGeometry(0.03, sh * 0.82, st + 0.012, 3, 0.008).translate(W / 2 + 0.012, 0, -st / 2 - 0.004), cm); G(new THREE.BoxGeometry(0.002, sh * 0.42, 0.003).translate(W / 2 + 0.0275, -sh * 0.05, -st / 2), dark); // the card module on its right edge, its slot down the side
  G(new RoundedBoxGeometry(0.1, 0.1, 0.012, 2, 0.003).translate(0, 0, -st - 0.006), post); // the VESA plate on its back
  const zl = -(st + 0.016), hy = yc + zl * Math.sin(t), hz = 0.02 + zl * Math.cos(t); // the hinge, behind the plate
  O(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 24).rotateZ(Math.PI / 2).translate(0, hy, hz), post); O(new RoundedBoxGeometry(0.07, 0.03, 0.03, 2, 0.006).translate(0, hy - 0.012, hz), post); // the tilt hinge and its yoke
  O(new RoundedBoxGeometry(0.04, Math.max(0.02, hy - 0.022), 0.04, 2, 0.006).translate(0, 0.008 + (hy - 0.022) / 2, hz), post); // the square post, straight up from the plate
  { const cab = new THREE.CatmullRomCurve3([new V3(0, 0.03, hz - 0.021), new V3(0, 0.012, hz - 0.03), new V3(0, 0.004, -0.07), new V3(0, 0.004, -0.12)]); O(new THREE.TubeGeometry(cab, 16, 0.003, 8), dark); } // the power lead off the back of the post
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
