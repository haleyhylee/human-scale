
/* ---------- batch F: bathroom (shower enclosure, hand shower, rain shower, toothbrush), outdoor (parasol set, sun lounger), a 3-in-1 charger,
   home objects (tray, potted plants, perfume, candle, clothes rack) and lab glass (petri dish, flask, beaker) ---------- */
const NEWK = new Set(['styler', 'projector', 'lightswitch', 'showerbooth', 'showerR', 'patio', 'sunbed', 'charger', 'tray', 'plant', 'perfume', 'candle', 'petri', 'flask', 'beaker', 'rack', 'locker', 'tent', 'loft']); // looks with rows of their own
const labGlass = () => new THREE.MeshPhysicalMaterial({ color: 0xeef6f7, roughness: 0.04, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1 });
const chromeOr = () => (colOn() ? mats.foam : mats.metal); // taps and showers: chrome, unless a colour or a finish is picked
const mergeG = (gs) => { // many small pieces (leaves) as one mesh
  let n = 0; const l = gs.map((g) => { const h = g.index ? g.toNonIndexed() : g; if (!h.attributes.normal) h.computeVertexNormals(); n += h.attributes.position.count; return h; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
  for (const g of l) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return out;
};
const lathe = (pts, n = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)), n);
/* a shower set on the wall at z0: a bar mixer at y0 with two knobs, and a hand shower; used by the rail, the rain column and the enclosure */
function barMixer(own, C, x, y, z0, w) {
  own(new THREE.CylinderGeometry(0.026, 0.026, w * 0.7, 32).rotateZ(Math.PI / 2).translate(x, y, z0 + 0.06), C); // the thermostat body
  for (const s of [-1, 1]) { own(new THREE.CylinderGeometry(0.03, 0.03, w * 0.15, 32).rotateZ(Math.PI / 2).translate(x + s * w * 0.42, y, z0 + 0.06), C); own(new THREE.CylinderGeometry(0.032, 0.032, 0.006, 32).rotateZ(Math.PI / 2).translate(x + s * w * 0.35, y, z0 + 0.06), mats.stemBlack); } // the knobs, a dark band between
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.02, 0.022, 0.05, 20).rotateX(Math.PI / 2).translate(x + s * w * 0.25, y, z0 + 0.025), C); // the wall elbows
  own(new THREE.CylinderGeometry(0.011, 0.011, 0.03, 16).translate(x, y - 0.035, z0 + 0.06), C); // the outlet under it, for the hose
}
function handShower(own, C, at, tilt = 0.35) { // the handset: a handle, its round head facing forward, at `at` (its bottom), leaned forward by tilt
  const g = new THREE.Group(); g.position.copy(at); g.rotation.x = tilt; const m = meshIn(g);
  m(new THREE.CylinderGeometry(0.013, 0.011, 0.17, 24).translate(0, 0.085, 0), C);
  m(new THREE.CylinderGeometry(0.05, 0.05, 0.018, 40).rotateX(Math.PI / 2).translate(0, 0.205, 0.006), C);
  m(new THREE.CircleGeometry(0.044, 40).translate(0, 0.205, 0.0155), mats.stemBlack); // the nozzle plate
  own.group.add(g); return g;
}
/* a hand shower on a slide rail: a bar mixer at the bottom, the rail up the wall, the handset in its slider near the top, the hose looping down */
function showerHGeo(group, W, D, H) {
  const own = meshIn(group); own.group = group; const C = chromeOr(), z0 = -D, my = clamp(S.ctrl / 1000, 0.04, H * 0.4);
  barMixer(own, C, 0, my, z0, W);
  const rx = W * 0.25, y0 = Math.min(my + 0.25, H * 0.4), y1 = H - 0.02;
  own(new THREE.CylinderGeometry(0.0115, 0.0115, y1 - y0, 24).translate(rx, (y0 + y1) / 2, z0 + 0.045), C); // the rail
  for (const y of [y0, y1]) { own(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 24).rotateX(Math.PI / 2).translate(rx, y, z0 + 0.02), C); own(new THREE.SphereGeometry(0.0125, 16, 12).translate(rx, y, z0 + 0.045), C); } // its wall brackets
  const sy = H - 0.22; own(new RoundedBoxGeometry(0.04, 0.05, 0.04, 2, 0.008).translate(rx, sy, z0 + 0.055), C); // the slider
  const hs = handShower(own, C, new V3(rx, sy - 0.07, z0 + 0.085));
  own(tubeAlong([new V3(0, my - 0.05, z0 + 0.06), new V3(0.02, my - 0.25, z0 + 0.12), new V3(rx * 0.6, my - 0.32, z0 + 0.12), new V3(rx + 0.05, my - 0.1, z0 + 0.1), new V3(rx + 0.01, sy - 0.25, z0 + 0.09), new V3(rx, sy - 0.07, z0 + 0.085)], 0.0065, 48), C); // the hose
  group.userData.ctrlZ = z0 + 0.09; return hs;
}
/* a rain shower column: a bar mixer, a pipe up the wall, an arm out to a round head overhead; a hand shower on its holder by the mixer */
function showerRGeo(group, W, D, H) {
  const own = meshIn(group); own.group = group; const C = chromeOr(), z0 = -D, my = clamp(S.ctrl / 1000, 0.04, H * 0.3), hr = clamp(+(dv('headD') ?? 250), 150, 450) / 2000;
  barMixer(own, C, 0, my, z0, W);
  const px = 0, top = H - 0.035, zp = z0 + 0.06, zh = Math.min(-hr, z0 + 0.2);
  own(new THREE.CylinderGeometry(0.011, 0.011, top - my - 0.03, 24).translate(px, (top + my + 0.03) / 2, zp), C); // the riser
  own(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 24).rotateX(Math.PI / 2).translate(px, top - 0.25, z0 + 0.02), C); // its wall bracket
  own(tubeAlong([new V3(px, top - 0.05, zp), new V3(px, top, zp + 0.02), new V3(px, top, zp + 0.06), new V3(px, top, zh)], 0.011, 24), C); // the arm
  own(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 20).translate(px, top - 0.018, zh), C);
  own(new THREE.CylinderGeometry(hr, hr, 0.01, 64).translate(px, top - 0.033, zh), C); own(new THREE.CircleGeometry(hr * 0.92, 64).rotateX(Math.PI / 2).translate(px, top - 0.0385, zh), mats.stemBlack); // the head, its nozzle plate under
  const hx = W * 0.38, hy = my + 0.22; own(new RoundedBoxGeometry(0.035, 0.045, 0.04, 2, 0.008).translate(hx, hy, z0 + 0.02), C); handShower(own, C, new V3(hx, hy - 0.06, z0 + 0.05), 0.25); // the hand shower on its holder
  own(tubeAlong([new V3(0, my - 0.05, zp), new V3(0.03, my - 0.25, zp + 0.06), new V3(hx + 0.04, my - 0.2, zp + 0.05), new V3(hx, hy - 0.08, z0 + 0.05)], 0.006, 40), C);
  group.userData.ctrlZ = z0 + 0.09;
}
/* a shower enclosure on its low tray, against the wall behind: square (glass both sides, a door at the front) or a quadrant in the corner
   (a curved front); a rain column on the back wall; the door shut or open */
function showerBoothGeo(group, W, D, H) {
  const own = meshIn(group); own.group = group; const cz = -D / 2, tray = 0.045, quad = dv('sform') === 'quad', open = dv('sdoor') === 'open';
  const white = new THREE.MeshStandardMaterial({ color: 0xf5f5f3, roughness: 0.3 }), tile = new THREE.MeshStandardMaterial({ color: 0xe4e4e0, roughness: 0.55 }), glass = labGlass(), F = mats.foam, p = 0.022;
  own(new RoundedBoxGeometry(W, tray, D, 3, 0.012).translate(0, tray / 2, cz), white); // the tray
  own(new THREE.CylinderGeometry(0.05, 0.05, 0.003, 32).translate(0, tray + 0.0015, cz), steel); // its drain
  own(new THREE.BoxGeometry(W + 0.12, H + 0.1, 0.04).translate(0, (H + 0.1) / 2, -D - 0.02), tile); // the wall behind
  { const ts = 0.3, lm = new THREE.MeshBasicMaterial({ color: 0xcfcfca }); for (let y = ts; y < H; y += ts) own(new THREE.PlaneGeometry(W + 0.12, 0.002).translate(0, y, -D + 0.0005), lm); for (let x = -W / 2 - 0.06 + ts; x < W / 2 + 0.06; x += ts) own(new THREE.PlaneGeometry(0.002, H + 0.1).translate(x, (H + 0.1) / 2, -D + 0.0005), lm); } // its tile joints
  const gH = H - tray - 0.01, gy = tray + 0.005 + gH / 2;
  const post = (x, z) => own(new THREE.BoxGeometry(p, gH, p).translate(x, gy, z), F);
  if (!quad) {
    for (const s of [-1, 1]) { own(new THREE.BoxGeometry(0.008, gH, D - p).translate(s * (W / 2 - p / 2), gy, cz), glass); post(s * (W / 2 - p / 2), -p / 2); post(s * (W / 2 - p / 2), -D + p / 2); own(new THREE.BoxGeometry(p, p, D).translate(s * (W / 2 - p / 2), H - p / 2, cz), F); } // the side panels in their frames
    own(new THREE.BoxGeometry(W, p, p).translate(0, H - p / 2, -p / 2), F); // the top rail at the front
    const fw = W / 2 - p; own(new THREE.BoxGeometry(fw, gH, 0.008).translate(-W / 2 + p + fw / 2 - p / 2, gy, -p / 2), glass); // the fixed half
    const dg = new THREE.Group(); dg.position.set(W / 2 - p, 0, -p / 2); dg.rotation.y = open ? -1.25 : 0; group.add(dg); const dm = meshIn(dg); // the door, hinged at the right
    dm(new THREE.BoxGeometry(fw, gH, 0.008).translate(-fw / 2, gy, 0), glass); dm(new THREE.BoxGeometry(0.012, 0.3, 0.012).translate(-fw + 0.04, 1.05, 0.03), mats.metal); for (const y of [0.93, 1.17]) dm(new THREE.CylinderGeometry(0.005, 0.005, 0.03, 10).rotateX(Math.PI / 2).translate(-fw + 0.04, y, 0.015), mats.metal); // its bar handle
  } else {
    own(new THREE.BoxGeometry(0.04, H + 0.1, D).translate(-W / 2 - 0.02, (H + 0.1) / 2, cz), tile); // the side wall: it stands in the corner
    const N = 40, pts = []; for (let i = 0; i <= N; i++) { const t = (i / N) * Math.PI / 2, c = Math.cos(t), s = Math.sin(t); pts.push([-W / 2 + (W - p) * Math.sign(c) * Math.abs(c) ** 0.7, -D + (D - p) * Math.abs(s) ** 0.7]); } // a fuller quarter: from the right of the back wall round to the front of the side wall
    const strip = (a, b) => { const pos = [], idx = []; for (let i = a; i <= b; i++) { const [x, z] = pts[i]; pos.push(x, tray + 0.005, z, x, H - 0.005, z); } for (let i = 0; i < b - a; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const a = Math.round(N * 0.3), b = Math.round(N * 0.7);
    own(strip(0, a), glass); own(strip(b, N), glass); // the fixed curved panels
    if (!open) own(strip(a, b), glass); // the sliding door in the middle (open: slid behind)
    else { const g = strip(a, b); g.translate(0, 0, 0); const m = own(g, glass); m.position.set(-0.02, 0, -0.02); m.rotation.y = -0.45; }
    const rail = (y) => own(tubeAlong(pts.map(([x, z]) => new V3(x, y, z)), 0.009, 48), F); rail(H - 0.01); rail(tray + 0.012); // the curved rails top and bottom
    for (const i of [0, N]) post(pts[i][0], pts[i][1]);
    const [hx, hz] = pts[a]; own(new THREE.BoxGeometry(0.012, 0.25, 0.012).translate(hx * 0.98, 1.05, hz * 0.98 + 0.02), mats.metal); // a handle
  }
  // the rain column on the back wall
  const C = chromeOr(), my = clamp(S.ctrl / 1000, 0.6, H - 0.6), z0 = -D, top = H - 0.08, hr = 0.11, zh = Math.max(z0 + 0.3, -D / 2 - 0.05), px = quad ? -W * 0.08 : 0;
  barMixer(own, C, px, my, z0, 0.3);
  own(new THREE.CylinderGeometry(0.011, 0.011, top - my - 0.03, 24).translate(px, (top + my + 0.03) / 2, z0 + 0.06), C);
  own(tubeAlong([new V3(px, top - 0.05, z0 + 0.06), new V3(px, top, z0 + 0.08), new V3(px, top, zh)], 0.011, 20), C);
  own(new THREE.CylinderGeometry(hr, hr, 0.01, 48).translate(px, top - 0.02, zh), C); own(new THREE.CircleGeometry(hr * 0.92, 48).rotateX(Math.PI / 2).translate(px, top - 0.0255, zh), mats.stemBlack);
  const hx = px + 0.12, hy = my + 0.22; handShower(own, C, new V3(hx, hy - 0.06, z0 + 0.05), 0.25); own(tubeAlong([new V3(px, my - 0.05, z0 + 0.06), new V3(px + 0.03, my - 0.25, z0 + 0.12), new V3(hx + 0.04, my - 0.2, z0 + 0.1), new V3(hx, hy - 0.08, z0 + 0.05)], 0.006, 40), C);
  group.userData.ctrlZ = z0 + 0.09;
}
/* an electric toothbrush standing on its end: a round-ish handle with its button, a thin neck, the brush head facing forward */
function ebrushGeo(group, W, D, H) {
  const own = meshIn(group), r = W / 2, cz = -D / 2, white = new THREE.MeshStandardMaterial({ color: 0xf5f5f3, roughness: 0.35 }), hH = H * 0.7;
  own(lathe([[0, 0], [r * 0.9, 0], [r, 0.004], [r, hH * 0.3], [r * 0.92, hH * 0.7], [r * 0.72, hH * 0.96], [r * 0.6, hH], [0, hH]], 40).translate(0, 0, cz), mats.foam); // the handle
  own(new RoundedBoxGeometry(r * 0.7, 0.018, 0.004, 2, 0.0015).translate(0, hH * 0.55, cz + r - 0.0005), mats.trim); // the button
  for (let i = 0; i < 3; i++) own(new THREE.CircleGeometry(0.0012, 10).translate(0, hH * 0.38 - i * 0.006, cz + r * 0.995), new THREE.MeshBasicMaterial({ color: 0x9fd5ff })); // its charge lights
  const nb = hH, nt = H - 0.03;
  own(lathe([[r * 0.6, nb - 0.002], [r * 0.32, nb + 0.02], [0.0045, nb + 0.04], [0.004, nt], [0, nt]], 24).translate(0, 0, cz), white); // the neck
  own(new RoundedBoxGeometry(0.011, 0.03, 0.008, 2, 0.003).translate(0, H - 0.017, cz), white); // the head
  const br = new THREE.MeshStandardMaterial({ color: 0xdde8f0, roughness: 0.8 }), br2 = new THREE.MeshStandardMaterial({ color: 0x4aa3df, roughness: 0.8 });
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.0013, 0.0013, 0.01, 6).rotateX(Math.PI / 2).translate(s * 0.0025, H - 0.028 + i * 0.0055, cz + 0.008), i % 2 ? br2 : br); // the bristle tufts
}
/* a patio set: a table (round or square) on a pedestal, chairs round it, a parasol through its middle */
function patioGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, alu = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.45, metalness: 0.5 }), wood = TOP_MAT.wood, sq = dv('ptop') === 'square';
  if (sq) own(new RoundedBoxGeometry(W, 0.03, D, 2, 0.006).translate(0, H - 0.015, cz), wood); else own(new THREE.CylinderGeometry(W / 2, W / 2, 0.03, 64).scale(1, 1, D / W).translate(0, H - 0.015, cz), wood); // the top
  own(new THREE.CylinderGeometry(0.03, 0.03, H - 0.05, 20).translate(0, (H - 0.05) / 2 + 0.02, cz), alu); // the pedestal
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4, l = Math.min(W, D) * 0.33; own(new THREE.BoxGeometry(0.04, 0.03, l).translate(0, 0.015, l / 2).applyMatrix4(new THREE.Matrix4().makeRotationY(a)).translate(0, 0, cz), alu); } // its cross feet
  const n = +(dv('chairs') ?? 4), R = Math.max(W, D) / 2 + 0.28;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, g = new THREE.Group(); g.position.set(Math.sin(a) * R, 0, cz + Math.cos(a) * R); g.rotation.y = a + Math.PI; group.add(g); const m = meshIn(g), sw = 0.46, sh = 0.45; // each faces the table
    m(new THREE.BoxGeometry(sw, 0.025, sw).translate(0, sh, 0), wood); m(new THREE.BoxGeometry(sw, 0.36, 0.025).rotateX(-0.12).translate(0, sh + 0.22, -sw / 2 + 0.01), wood); // the seat and back
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m(new THREE.CylinderGeometry(0.013, 0.013, sh, 10).translate(x * (sw / 2 - 0.03), sh / 2, z * (sw / 2 - 0.03)), alu);
    for (const x of [-1, 1]) { m(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 10).rotateX(0.12).translate(x * (sw / 2 - 0.03), sh + 0.2, -sw / 2 + 0.01), alu); m(new THREE.BoxGeometry(0.04, 0.02, sw * 0.85).translate(x * (sw / 2 + 0.005), sh + 0.21, 0), alu); m(new THREE.CylinderGeometry(0.012, 0.012, 0.21, 10).translate(x * (sw / 2 + 0.005), sh + 0.105, sw * 0.32), alu); } } // legs, back posts, arms
  if (dv('para') !== 'off') { const pH = clamp(+(dv('pH') ?? 2400), 1800, 3000) / 1000, pr = clamp(+(dv('pD') ?? 2400), 1500, 3500) / 2000, rise = pr * 0.26, ribs = 8;
    own(new THREE.CylinderGeometry(0.019, 0.019, pH, 16).translate(0, pH / 2, cz), alu); // the pole, through the table
    own(new THREE.CylinderGeometry(0.13, 0.15, 0.08, 24).translate(0, 0.04, cz), alu); // its weighted base
    const cloth = TOP_MAT.cloth.clone(); cloth.side = THREE.DoubleSide; cloth.color = mats.foam.color; // the canopy in a woven fabric, the product's colour
    const yTop = pH - 0.02, step = (2 * Math.PI) / ribs, sag = pr * 0.022;
    const canopy = (r0, r1, yAt, nr = 24, nt = ribs * 16, sg = sag) => { // a surface between ribs: straight-edged panels that sag a little between the ribs
      const pos = [], idx = [];
      for (let j = 0; j <= nr; j++) { const u = j / nr; for (let i = 0; i <= nt; i++) { const t = (i / nt) * 2 * Math.PI, m = ((t % step) + step) % step - step / 2, f = Math.sin((Math.PI * (m + step / 2)) / step), edge = Math.cos(step / 2) / Math.cos(m); // f: 0 at a rib, 1 mid-panel
        const r = (r0 + (r1 - r0) * u) * (0.94 + 0.06 * edge) , y = yAt(u) - sg * u * f * f; pos.push(Math.cos(t) * r, y, cz + Math.sin(t) * r); } }
      for (let j = 0; j < nr; j++) for (let i = 0; i < nt; i++) { const a0 = j * (nt + 1) + i, b0 = a0 + 1, c0 = a0 + nt + 1, d0 = c0 + 1; idx.push(a0, c0, b0, b0, c0, d0); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const ventR = pr * 0.2;
    own(canopy(ventR * 0.85, pr, (u) => yTop - 0.06 - rise * Math.pow(u, 1.35)), cloth); // the main canopy, open at the top under the vent
    own(canopy(0.02, ventR * 1.15, (u) => yTop + 0.06 - 0.07 * Math.pow(u, 1.2), 8, ribs * 8, 0.008), cloth); // the wind vent: a small cap over the gap
    for (let i = 0; i < ribs; i++) { // the valance: a short flap hanging from each panel's edge, its hem cut in a shallow curve
      const t0 = i * step, t1 = t0 + step, p0 = new V3(Math.cos(t0) * pr * 0.94, 0, Math.sin(t0) * pr * 0.94), p1 = new V3(Math.cos(t1) * pr * 0.94, 0, Math.sin(t1) * pr * 0.94), y0 = yTop - 0.06 - rise, pos = [], idx = [], n = 16;
      for (let k = 0; k <= n; k++) { const v = k / n, p = p0.clone().lerp(p1, v), drop = sag * Math.sin(Math.PI * v) ** 2, hem = 0.05 + 0.035 * Math.sin(Math.PI * v); pos.push(p.x, y0 - drop, cz + p.z, p.x, y0 - drop - hem, cz + p.z); }
      for (let k = 0; k < n; k++) { const q = k * 2; idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, cloth);
    }
    own(new THREE.SphereGeometry(0.028, 16, 12).translate(0, yTop + 0.085, cz), alu); own(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 10).translate(0, yTop + 0.055, cz), alu); // the finial on top
    own(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 20).translate(0, yTop - 0.06, cz), alu); // the top hub the ribs hang from
    const yRun = yTop - 0.06 - rise - 0.32; own(new THREE.CylinderGeometry(0.034, 0.034, 0.09, 20).translate(0, yRun, cz), alu); // the runner, pushed up the pole to open it
    for (let i = 0; i < ribs; i++) { const t = i * step, c = Math.cos(t), sn = Math.sin(t), at = (u) => new V3(c * (0.04 + (pr * 0.94 - 0.04) * u), yTop - 0.075 - rise * Math.pow(u, 1.35), cz + sn * (0.04 + (pr * 0.94 - 0.04) * u));
      own(tubeAlong([0, 0.25, 0.5, 0.75, 1].map(at), 0.007, 16), alu); // a rib under the fabric
      own(new THREE.SphereGeometry(0.011, 10, 8).translate(...at(1).toArray()), alu); // its tip cap
      own(tubeAlong([new V3(c * 0.035, yRun + 0.03, cz + sn * 0.035), at(0.45).add(new V3(0, -0.012, 0))], 0.005, 8), alu); } } // a stretcher from the runner to mid-rib
}
/* a sun lounger: a slatted frame on legs, a cushion on it, the back raised at the head end (the back, −z) */
function sunbedGeo(group, W, D, H) {
  const own = meshIn(group), wood = TOP_MAT.wood, F = mats.foamDS || mats.foam, bl = Math.min(0.72, D * 0.38), a = deg(clamp(+(dv('back') ?? 45), 0, 80)), ft = 0.05, ct = 0.06;
  const deckY = H - ct, flat = D - bl, zb = -flat; // the flat part runs from the foot (z 0) to the hinge at zb
  own(new THREE.BoxGeometry(W, ft, flat).translate(0, deckY - ft / 2, -flat / 2), wood); // the frame under the flat part
  for (const s of [-1, 1]) for (const z of [-0.08, -flat + 0.08]) own(new THREE.BoxGeometry(0.05, deckY - ft, 0.05).translate(s * (W / 2 - 0.04), (deckY - ft) / 2, z), wood); // legs
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 20).rotateZ(Math.PI / 2).translate(s * (W / 2 + 0.001), 0.05, -flat + 0.08), mats.stemBlack); // wheels at the head end, on the outside of the head legs
  own(new RoundedBoxGeometry(W - 0.04, ct, flat - 0.02, 3, 0.02).translate(0, deckY + ct / 2, -flat / 2 - 0.01), F); // the cushion
  const g = new THREE.Group(); g.position.set(0, deckY, zb); g.rotation.x = a; group.add(g); const m = meshIn(g); // the back, hinged
  m(new THREE.BoxGeometry(W, ft, bl).translate(0, -ft / 2, -bl / 2), wood); m(new RoundedBoxGeometry(W - 0.04, ct, bl - 0.02, 3, 0.02).translate(0, ct / 2, -bl / 2), F);
  if (a > 0.05) { const sl = bl * Math.sin(a) * 0.9; own(new THREE.BoxGeometry(W - 0.12, 0.025, 0.025).translate(0, deckY - Math.min(sl, deckY - 0.05) * 0.0 - 0.03, zb - bl * Math.cos(a) * 0.6), wood); } // the prop under the back
}
/* a 3-in-1 wireless charger: flat (a pad: earbuds, phone, watch in a row) or a stand (the phone upright on a MagSafe arm, the watch on a post) */
function chargerGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, dark = new THREE.MeshStandardMaterial({ color: 0x2b2c30, roughness: 0.5 }), puck = new THREE.MeshStandardMaterial({ color: 0xf3f3f1, roughness: 0.25 }), ring = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.6, roughness: 0.3 }), phoneOn = dv('phone') !== 'off';
  const phone = (g, w = 0.0716, h = 0.1476, t = 0.0083) => { const m = meshIn(g); m(new RoundedBoxGeometry(w, h, t, 4, 0.009), new THREE.MeshStandardMaterial({ color: 0x1d1e21, roughness: 0.3, metalness: 0.3 })); m(new THREE.CircleGeometry(0.012, 24).translate(-w * 0.22, h * 0.36, -t / 2 - 0.002).rotateY(Math.PI), dark); };
  if (S.style !== 'stand') {
    const bt = Math.min(H, 0.014); own(new RoundedBoxGeometry(W, bt, D, 4, Math.min(bt / 2, 0.006)).translate(0, bt / 2, cz), mats.foam); // the pad
    const px = 0; own(new THREE.CylinderGeometry(0.028, 0.028, 0.002, 48).translate(px, bt + 0.001, cz), puck); own(new THREE.TorusGeometry(0.0255, 0.0012, 6, 48).rotateX(Math.PI / 2).translate(px, bt + 0.002, cz), ring); // the MagSafe spot in the middle
    own(new THREE.CylinderGeometry(0.014, 0.015, 0.008, 40).translate(W * 0.33, bt + 0.004, cz), puck); // the watch puck
    own(new RoundedBoxGeometry(0.05, 0.002, 0.06, 2, 0.0009).translate(-W * 0.33, bt + 0.001, cz), dark); // the earbuds' spot
    if (phoneOn) { const g = new THREE.Group(); g.position.set(px, bt + 0.0065, cz); g.rotation.x = -Math.PI / 2; group.add(g); phone(g); }
  } else {
    const bt = 0.014; own(new RoundedBoxGeometry(W, bt, D, 4, 0.006).translate(0, bt / 2, cz), mats.foam); // the base
    own(new RoundedBoxGeometry(0.05, 0.002, 0.058, 2, 0.0009).translate(-W * 0.3, bt + 0.001, cz + D * 0.12), dark); // the earbuds' spot
    const wx = W * 0.32, wz = cz, wy = 0.07; own(new THREE.CylinderGeometry(0.006, 0.008, wy - bt, 16).translate(wx, (wy + bt) / 2, wz), mats.foam); const wp = new THREE.Group(); wp.position.set(wx, wy, wz); wp.rotation.x = -0.35; group.add(wp); meshIn(wp)(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 40).rotateX(Math.PI / 2), mats.foam); meshIn(wp)(new THREE.CylinderGeometry(0.014, 0.014, 0.002, 40).rotateX(Math.PI / 2).translate(0, 0, 0.007), puck); // the watch on its post, its face tipped back
    const ax = 0, az = cz - D * 0.12, ah = H - 0.04; own(new RoundedBoxGeometry(0.03, ah - bt, 0.012, 2, 0.005).translate(ax, (ah + bt) / 2, az), mats.foam); // the arm
    const dg = new THREE.Group(); dg.position.set(ax, ah - 0.015, az + 0.006); dg.rotation.x = -0.18; group.add(dg); meshIn(dg)(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 48).rotateX(Math.PI / 2).translate(0, 0, 0.005), mats.foam); meshIn(dg)(new THREE.TorusGeometry(0.0255, 0.0012, 6, 48).translate(0, 0, 0.0105), ring); // the MagSafe disc
    if (phoneOn) { const g = new THREE.Group(); g.position.set(0, 0.0, 0.016); dg.add(g); phone(g); g.rotation.y = 0; }
  }
}
/* a valet tray: round (oval), square or rounded square, a low rim; an incense holder and a stick on it if wanted */
function trayGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, f = dv('tform') || 'rrect', t = Math.min(0.006, W * 0.04, D * 0.04), base = Math.min(0.006, H * 0.4), V2 = THREE.Vector2;
  const outline = (w, d) => { if (f === 'round') { const s = new THREE.Shape(); s.absellipse(0, 0, w / 2, d / 2, 0, Math.PI * 2, false, 0); return s; } return roundRect(w, d, f === 'rect' ? Math.min(0.002, w * 0.02) : Math.min(w, d) * 0.22); };
  const center = (s, d) => { const pts = s.getPoints(48); return pts.map((p) => new V2(p.x, f === 'round' ? p.y : p.y - d / 2)); };
  const o = outline(W, D); const oc = new THREE.Shape(center(o, D)); const i = outline(W - 2 * t, D - 2 * t); oc.holes.push(new THREE.Path(center(i, D - 2 * t)));
  own(new THREE.ExtrudeGeometry(oc, { depth: H, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, 0, cz), mats.foam); // the rim
  own(new THREE.ExtrudeGeometry(new THREE.Shape(center(outline(W - 0.001, D - 0.001), D - 0.001)), { depth: base, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, 0, cz), mats.foam); // the floor
  if (dv('incense') === 'on') { const stone = new THREE.MeshStandardMaterial({ color: 0x4a4a48, roughness: 0.9 }), hx = W * 0.18, hz = cz;
    own(new THREE.CylinderGeometry(0.016, 0.018, 0.012, 32).translate(hx, base + 0.006, hz), stone); // the holder
    const L = Math.min(0.22, W * 0.7), a = deg(62), dir = new V3(-Math.cos(a), Math.sin(a), 0); own(new THREE.CylinderGeometry(0.0012, 0.0012, L, 6).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), dir)).translate(hx, base + 0.012, hz), new THREE.MeshStandardMaterial({ color: 0x6b3f26, roughness: 0.9 })); // the stick, leaned over the tray
    const tip = new V3(hx, base + 0.012, hz).addScaledVector(dir, L); own(new THREE.SphereGeometry(0.0018, 8, 6).translate(tip.x, tip.y, tip.z), new THREE.MeshBasicMaterial({ color: 0xff7a2a }));
    const smoke = []; for (let k = 0; k < 14; k++) smoke.push(new V3(tip.x + Math.sin(k * 0.9) * 0.006 * (k / 4), tip.y + k * 0.012, tip.z + Math.cos(k * 1.3) * 0.004 * (k / 4))); own(tubeAlong(smoke, 0.0008, 40), new THREE.MeshBasicMaterial({ color: 0xcfcfcf, transparent: true, opacity: 0.35, depthWrite: false })); } // a wisp of smoke
}
/* potted plants: a pot (round, flared or square) in the product's colour and soil, and a well-known houseplant over it */
const PLANTS = [['monstera', '몬스테라', 'Monstera'], ['olive', '올리브나무', 'Olive tree'], ['fiddle', '떡갈고무나무', 'Fiddle-leaf fig'], ['snake', '산세베리아', 'Snake plant'], ['cactus', '선인장', 'Cactus'], ['palm', '아레카야자', 'Areca palm'], ['none', '없음 (화분만)', 'None (pot only)']];
const leafAt = (g, pos, dir, s, roll = 0) => { // a flat leaf (drawn along +y) at pos, pointing along dir, its face mostly up
  const d = dir.clone().normalize(), side = new V3().crossVectors(new V3(0, 1, 0), d); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize(); const n = new V3().crossVectors(side, d).normalize();
  const m = new THREE.Matrix4().makeBasis(side, d, n).multiply(new THREE.Matrix4().makeRotationY(roll)); m.scale(new V3(s, s, s)); m.setPosition(pos); return g.clone().applyMatrix4(m); };
const leafShape = (w, notch = 0) => { // a leaf of length 1 and width w: pointed at the tip, round at the base (a heart's notch if asked)
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w * 0.7, -notch, w * 0.62, 0.62, 0, 1); s.bezierCurveTo(-w * 0.62, 0.62, -w * 0.7, -notch, 0, 0); return s; };
function plantGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, form = dv('pform') || 'taper', pH = clamp(+(dv('potH') ?? H * 0.3 * 1000) / 1000, 0.04, H), rt = W / 2, rb = form === 'taper' ? rt * 0.72 : rt, wall = Math.max(0.004, W * 0.035), sy = pH - Math.min(0.03, pH * 0.12);
  if (form === 'square') { const sh = roundRect(W, D, Math.min(W, D) * 0.06), V2 = THREE.Vector2, inner = roundRect(W - 2 * wall, D - 2 * wall, Math.min(W, D) * 0.04).getPoints(12).map((p) => new V2(p.x, p.y + wall)); sh.holes.push(new THREE.Path(inner));
    own(new THREE.ExtrudeGeometry(sh, { depth: pH, bevelEnabled: false, curveSegments: 12 }).applyMatrix4(ON_DECK).translate(0, 0, cz + D / 2), mats.foam); own(new THREE.BoxGeometry(W - 2 * wall, 0.004, D - 2 * wall).translate(0, sy, cz), new THREE.MeshStandardMaterial({ color: 0x3a2a1d, roughness: 1 })); }
  else { own(lathe([[0, 0], [rb - 0.004, 0], [rb, 0.006], [rt, pH], [rt - wall, pH], [rt - wall - (rt - rb) * 0.9, wall], [0, wall]], 64).translate(0, 0, cz), mats.foam); own(new THREE.CircleGeometry(rt - wall - (rt - rb) * ((pH - sy) / pH) - 0.001, 48).rotateX(-Math.PI / 2).translate(0, sy, cz), new THREE.MeshStandardMaterial({ color: 0x3a2a1d, roughness: 1 })); }
  const k = dv('pk') || 'monstera'; if (k === 'none') return;
  const h = Math.max(0.05, H - sy), sp = Math.max(W * 1.6, h * 0.7), base = new V3(0, sy, cz); let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const green = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide }), stemM = new THREE.MeshStandardMaterial({ color: 0x5b4632, roughness: 0.9 }), stems = [], leaves = [];
  const GA = 2.39996;
  if (k === 'monstera') { const lg = new THREE.ShapeGeometry((() => { const sh = leafShape(0.95, 0.18); for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const hp = new THREE.Path(); const cy = 0.22 + i * 0.17, cx = sd * (0.2 + 0.06 * (i % 2)); hp.absellipse(cx, cy, 0.035, 0.07, 0, Math.PI * 2, sd < 0, sd * 0.5); sh.holes.push(hp); } return sh; })(), 10); // a split heart leaf
    for (let i = 0; i < 9; i++) { const a = i * GA, r = sp * (0.18 + 0.22 * rnd()), top = base.clone().add(new V3(Math.cos(a) * r, h * (0.45 + 0.4 * rnd()), Math.sin(a) * r)); stems.push(tubeAlong([base.clone().add(new V3(Math.cos(a) * 0.01, 0, Math.sin(a) * 0.01)), base.clone().add(new V3(Math.cos(a) * r * 0.2, h * 0.3, Math.sin(a) * r * 0.2)), top], 0.004 + h * 0.004, 12));
      const out = new V3(Math.cos(a), 0, Math.sin(a)); leaves.push(leafAt(lg, top, out.clone().multiplyScalar(0.8).add(new V3(0, -0.15 + 0.4 * rnd(), 0)), h * (0.3 + 0.1 * rnd()), (rnd() - 0.5) * 0.6)); }
    own(mergeG(stems), green(0x3f7a3a)); own(mergeG(leaves), green(0x2f6a34, 0.5)); }
  else if (k === 'olive') { const tr = h * 0.5; own(tubeAlong([base, base.clone().add(new V3(0.01, tr * 0.5, 0.005)), base.clone().add(new V3(-0.01, tr, 0))], 0.006 + h * 0.012, 16), stemM);
    const c = base.clone().add(new V3(0, tr + (h - tr) * 0.5, 0)), cr = Math.min(sp * 0.42, (h - tr) * 0.6), lg = new THREE.ShapeGeometry(leafShape(0.16), 3);
    for (let i = 0; i < 6; i++) { const a = i * GA; stems.push(tubeAlong([base.clone().add(new V3(0, tr * 0.95, 0)), c.clone().add(new V3(Math.cos(a) * cr * 0.6, (rnd() - 0.3) * cr * 0.6, Math.sin(a) * cr * 0.6))], 0.004 + h * 0.004, 8)); }
    for (let i = 0; i < 420; i++) { const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, rr = Math.cbrt(rnd()), p = new V3(Math.sqrt(1 - u * u) * Math.cos(th), u * 0.75, Math.sqrt(1 - u * u) * Math.sin(th)).multiplyScalar(cr * rr).add(c); leaves.push(leafAt(lg, p, new V3(rnd() - 0.5, rnd() * 0.6, rnd() - 0.5), h * 0.04 + 0.015, rnd() * 3)); }
    own(mergeG(stems), stemM); own(mergeG(leaves), green(0x7b8f64, 0.7)); }
  else if (k === 'fiddle') { own(tubeAlong([base, base.clone().add(new V3(0.005, h * 0.5, 0)), base.clone().add(new V3(0, h * 0.95, 0.005))], 0.005 + h * 0.008, 16), stemM);
    const lg = new THREE.ShapeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.25, 0.02, 0.2, 0.45, 0.4, 0.75); sh.bezierCurveTo(0.5, 1.0, -0.5, 1.0, -0.4, 0.75); sh.bezierCurveTo(-0.2, 0.45, -0.25, 0.02, 0, 0); return sh; })(), 10); // a violin-shaped leaf, wide at the top
    for (let i = 0; i < 16; i++) { const a = i * GA, y = h * (0.35 + 0.6 * (i / 16)), p = base.clone().add(new V3(0, y, 0)), out = new V3(Math.cos(a), 0.5 + 0.3 * (i / 16), Math.sin(a)); leaves.push(leafAt(lg, p, out, h * 0.3 * (1 - 0.3 * (i / 16)), (rnd() - 0.5) * 0.4)); }
    own(mergeG(leaves), green(0x2a5a28, 0.35)); }
  else if (k === 'snake') { const lg = new THREE.ShapeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(-0.05, 0); sh.quadraticCurveTo(-0.09, 0.5, 0, 1); sh.quadraticCurveTo(0.09, 0.5, 0.05, 0); sh.lineTo(-0.05, 0); return sh; })(), 8); // a sword
    for (let i = 0; i < 11; i++) { const a = i * GA, r = W * 0.18 * rnd(), p = base.clone().add(new V3(Math.cos(a) * r, 0, Math.sin(a) * r)), d = new V3(Math.cos(a) * 0.18, 1, Math.sin(a) * 0.18); const g = leafAt(lg, p, d, h * (0.7 + 0.3 * rnd()), a); leaves.push(g); }
    own(mergeG(leaves), green(0x355f35, 0.5)); }
  else if (k === 'cactus') { const r = Math.min(W * 0.28, h * 0.16), body = (rad, len) => { const g = new THREE.CapsuleGeometry(rad, len, 6, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), t = Math.atan2(z, x), f = 1 + 0.08 * Math.cos(t * 10); p.setX(i, x * f); p.setZ(i, z * f); } g.computeVertexNormals(); return g; };
    const M = green(0x4f7f47, 0.7); own(body(r, h - 2 * r).translate(base.x, base.y + h / 2 - 0.002, base.z), M);
    if (h > 0.12) for (const [sd, y0, l] of [[1, 0.35, 0.3], [-1, 0.5, 0.22]]) { const ar = r * 0.65, ax = sd * (r + ar * 1.4), ay = base.y + h * y0; own(body(ar, ar * 1.2).rotateZ(Math.PI / 2).translate(base.x + sd * (r + ar * 0.3), ay, base.z), M); own(body(ar, h * l).translate(base.x + ax, ay + h * l / 2 + ar * 0.3, base.z), M); } }
  else if (k === 'palm') { const lg = new THREE.ShapeGeometry(leafShape(0.09), 3);
    for (let i = 0; i < 6; i++) { const a = i * GA, top = base.clone().add(new V3(Math.cos(a) * sp * 0.1, h * (0.5 + 0.25 * rnd()), Math.sin(a) * sp * 0.1)); stems.push(tubeAlong([base.clone(), base.clone().add(new V3(Math.cos(a) * sp * 0.03, h * 0.25, Math.sin(a) * sp * 0.03)), top], 0.003 + h * 0.004, 10));
      const out = new V3(Math.cos(a), 0, Math.sin(a)), L = h * 0.5, pts = []; for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push(top.clone().addScaledVector(out, L * 0.8 * u).add(new V3(0, L * (0.45 * u - 0.7 * u * u), 0))); } const cv = new THREE.CatmullRomCurve3(pts); stems.push(new THREE.TubeGeometry(cv, 16, 0.002 + h * 0.002, 5));
      for (let j = 1; j < 18; j++) { const u = j / 18, p = cv.getPoint(u), t = cv.getTangent(u), sd = new V3().crossVectors(t, new V3(0, 1, 0)).normalize(); for (const q of [-1, 1]) leaves.push(leafAt(lg, p, sd.clone().multiplyScalar(q).add(t.clone().multiplyScalar(0.6)).add(new V3(0, -0.25, 0)), h * 0.17 * Math.sin(Math.PI * (0.15 + 0.85 * u)), 0)); } }
    own(mergeG(stems), green(0x6e8f3a)); own(mergeG(leaves), green(0x6a9a3c, 0.55)); }
}
/* a perfume: a heavy clear bottle (round or square) with the scent inside, a plain label, a cap (a cylinder or a ball) in the product's colour */
function perfumeGeo(group, W, D, H) {
  const own0 = meshIn(group), own = (g, m) => { const o = own0(g, m); if (m.transparent) o.castShadow = o.receiveShadow = false; return o; }, cz = -D / 2, sq = dv('bform') === 'square', ball = dv('cap') === 'ball', capH = ball ? Math.min(W * 0.72, H * 0.4) : H * 0.32, bH = H - capH - 0.006, glass = labGlass(), juice = new THREE.MeshPhysicalMaterial({ color: 0xead9a8, roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false });
  const wall = Math.min(0.004, W * 0.06), bot = Math.min(0.012, bH * 0.15);
  if (sq) { own(new RoundedBoxGeometry(W, bH, D, 3, 0.004).translate(0, bH / 2, cz), glass); own(new RoundedBoxGeometry(W - 2 * wall, bH * 0.8 - bot, D - 2 * wall, 2, 0.002).translate(0, bot + (bH * 0.8 - bot) / 2, cz), juice); own(new THREE.PlaneGeometry(W * 0.62, bH * 0.36).translate(0, bH * 0.45, 0.0006), new THREE.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 0.8 })); }
  else { const r = W / 2; own(new THREE.CylinderGeometry(r, r, bH, 48).translate(0, bH / 2, cz), glass); own(new THREE.CylinderGeometry(r - wall, r - wall, bH * 0.8 - bot, 48).translate(0, bot + (bH * 0.8 - bot) / 2, cz), juice); own(new THREE.CylinderGeometry(r + 0.0004, r + 0.0004, bH * 0.36, 32, 1, true, -0.55, 1.1).translate(0, bH * 0.45, cz), new THREE.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 0.8 })); }
  own(new THREE.CylinderGeometry(W * 0.16, W * 0.16, 0.008, 24).translate(0, bH + 0.004, cz), mats.metal); // the collar
  if (ball) own(new THREE.SphereGeometry(capH / 2, 40, 24).translate(0, bH + 0.006 + capH / 2, cz), mats.foam);
  else own(new THREE.CylinderGeometry(Math.min(W, D) * 0.36, Math.min(W, D) * 0.36, capH, 48).translate(0, bH + 0.006 + capH / 2, cz), mats.foam); // the cap
}
/* a candle: wax in a glass jar, or a pillar of wax; its wick, lit if asked */
function candleGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, r = W / 2, jar = dv('cform') !== 'pillar', lit = dv('lit') === 'on';
  let top;
  if (jar) { own(lathe([[0, 0], [r - 0.003, 0], [r, 0.004], [r, H], [r - 0.004, H], [r - 0.004, 0.008], [0, 0.008]], 48).translate(0, 0, cz), new THREE.MeshPhysicalMaterial({ color: 0xd8c9b4, roughness: 0.08, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide })); top = H * 0.72; own(new THREE.CylinderGeometry(r - 0.0045, r - 0.0045, top - 0.008, 48).translate(0, 0.008 + (top - 0.008) / 2, cz), mats.foam); }
  else { top = H; own(lathe([[0, 0], [r, 0], [r, H - 0.002], [r - 0.004, H], [r * 0.7, H - 0.006], [0, H - 0.009]], 48).translate(0, 0, cz), mats.foam); top = H - 0.009; } // a pillar, its top melted a little hollow
  own(new THREE.CylinderGeometry(0.0009, 0.0009, 0.012, 6).rotateZ(0.12).translate(0, top + 0.006, cz), mats.stemBlack); // the wick
  if (lit) { own(new THREE.SphereGeometry(0.004, 16, 12).scale(1, 2.6, 1).translate(0, top + 0.02, cz), new THREE.MeshBasicMaterial({ color: 0xffc35a })); own(new THREE.SphereGeometry(0.0022, 12, 10).scale(1, 1.6, 1).translate(0, top + 0.016, cz), new THREE.MeshBasicMaterial({ color: 0xfff3d0 })); }
}
/* lab glass: a petri dish (with its lid, agar in it if asked), a conical flask and a beaker, filled to a level in the product's colour */
const liquidMat = () => { const m = new THREE.MeshPhysicalMaterial({ roughness: 0.15, transparent: true, opacity: 0.72, depthWrite: false }); m.color = mats.foam.color; return m; };
function petriGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, r = W / 2 - 0.0015, g = labGlass(), bh = H * 0.85, t = 0.0008;
  own(lathe([[0, 0], [r - 0.002, 0], [r - 0.002, bh], [r - 0.002 - t, bh], [r - 0.002 - t, t], [0, t]], 64).translate(0, 0, cz), g); // the dish
  own(lathe([[0, H], [r + 0.0015, H], [r + 0.0015, H - bh * 0.7], [r + 0.0015 - t, H - bh * 0.7], [r + 0.0015 - t, H - t], [0, H - t]], 64).translate(0, 0, cz), g); // the lid over it
  if (dv('agar') !== 'off') own(new THREE.CylinderGeometry(r - 0.003, r - 0.003, bh * 0.4, 64).translate(0, t + bh * 0.2, cz), liquidMat());
}
function flaskGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, r = W / 2, nr = Math.max(0.008, W * 0.15), nb = H * 0.66, t = 0.0012, fill = clamp(+(dv('fill') ?? 40), 0, 95) / 100;
  const outer = [[0, 0], [r - 0.008, 0], [r, 0.008], [nr, nb], [nr, H - 0.004], [nr + 0.002, H - 0.002], [nr + 0.002, H], [nr - t, H]], inner = [[nr - t, H], [nr - t, nb], [r - t - 0.006, t + 0.006], [r - t - 0.012, t], [0, t]];
  own(lathe([...outer, ...inner], 64).translate(0, 0, cz), labGlass());
  if (fill > 0) { const ly = t + fill * (nb - t); const rr = (y) => (r - t) + (nr - t - (r - t)) * clamp((y - 0.008) / (nb - 0.008), 0, 1); own(lathe([[0, t], [rr(t) - 0.008, t], [rr(0.008), 0.008], [rr(ly), ly], [0, ly]], 48).translate(0, 0, cz), liquidMat()); }
}
function beakerGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, r = W / 2, t = 0.0012, fill = clamp(+(dv('fill') ?? 40), 0, 95) / 100;
  own(lathe([[0, 0], [r - 0.004, 0], [r, 0.004], [r, H - 0.003], [r + 0.0025, H], [r - t, H], [r - t, t], [0, t]], 64).translate(0, 0, cz), labGlass());
  own(tubeAlong([new V3(-0.012, H - 0.001, cz + r - 0.002), new V3(0, H + 0.002, cz + r + 0.004), new V3(0.012, H - 0.001, cz + r - 0.002)], 0.0012, 12), labGlass()); // the spout
  const lm = new THREE.MeshBasicMaterial({ color: 0xffffff }); for (let i = 1; i <= 5; i++) { const y = (H * 0.82 * i) / 5, w = i % 2 ? 0.006 : 0.012; own(new THREE.CylinderGeometry(r + 0.0003, r + 0.0003, 0.0007, 24, 1, true, Math.PI / 2 - w / r / 2 + 0.6, w / r).translate(0, y, cz), lm); } // the graduations
  if (fill > 0) own(new THREE.CylinderGeometry(r - t - 0.0002, r - t - 0.0002, fill * (H - t), 48).translate(0, t + fill * (H - t) / 2, cz), liquidMat());
}
/* a clothes rack: two uprights on feet, the rail across the top, casters if wanted; shirts and coats on hangers along it */
function rackGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, F = mats.foam, tr = 0.0125, wh = dv('wheels') !== 'off' ? 0.06 : 0, n = Math.round(clamp(+(dv('cloth') ?? 6), 0, 20));
  for (const s of [-1, 1]) { const x = s * (W / 2 - tr); own(new THREE.CylinderGeometry(tr, tr, H - wh - 0.03, 20).translate(x, wh + 0.03 + (H - wh - 0.03) / 2, cz), F); own(new RoundedBoxGeometry(0.04, 0.03, D, 2, 0.008).translate(x, wh + 0.015, cz), F); // an upright on its foot
    if (wh) for (const z of [-0.03, -D + 0.03]) { own(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 20).rotateZ(Math.PI / 2).translate(x, 0.025, z), mats.stemBlack); own(new THREE.BoxGeometry(0.03, wh - 0.025, 0.02).translate(x, 0.025 + (wh - 0.025) / 2, z), mats.trim); } }
  own(new THREE.CylinderGeometry(tr, tr, W, 20).rotateZ(Math.PI / 2).translate(0, H - tr, cz), F); // the rail
  own(new THREE.CylinderGeometry(tr * 0.8, tr * 0.8, W - 2 * tr, 16).rotateZ(Math.PI / 2).translate(0, wh + 0.12, cz), F); // the low bar
  if (!n) return;
  const cols = [0xe9e4da, 0x2f3a4a, 0x9a7b5c, 0x3f5a46, 0xc9ccd2, 0x7b2f35, 0x1f1f22, 0xd8c39b], wood = TOP_MAT.wood; let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const span = W - 0.14, ry = H - tr;
  for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : -span / 2 + (span * i) / (n - 1), g = new THREE.Group(); g.position.set(x, ry, cz); g.rotation.y = Math.PI / 2; group.add(g); const m = meshIn(g), sw = Math.min(D * 0.95, 0.44), coat = rnd() < 0.3, L = coat ? 0.95 + rnd() * 0.15 : 0.65 + rnd() * 0.12;
    m(new THREE.TorusGeometry(0.02, 0.0018, 6, 20, Math.PI * 1.3).rotateZ(-0.3).translate(0, 0.002, 0), mats.metal); m(new THREE.CylinderGeometry(0.0018, 0.0018, 0.045, 6).translate(0, -0.035, 0), mats.metal); // the hook
    m(new THREE.BoxGeometry(sw, 0.012, 0.012).translate(0, -0.065, 0), wood); // the hanger's bar
    const sh = new THREE.Shape(), hw = sw / 2, nk = 0.05, sl = 0.09, y0 = -0.06; // a shirt or a coat: shoulders, sleeves hanging down by its sides
    sh.moveTo(-nk, y0); sh.lineTo(-hw, y0 - 0.05); sh.lineTo(-hw - 0.03, y0 - L * 0.62); sh.lineTo(-hw + 0.03, y0 - L * 0.62); sh.lineTo(-hw + 0.04, y0 - L); sh.lineTo(hw - 0.04, y0 - L); sh.lineTo(hw - 0.03, y0 - L * 0.62); sh.lineTo(hw + 0.03, y0 - L * 0.62); sh.lineTo(hw, y0 - 0.05); sh.lineTo(nk, y0); sh.quadraticCurveTo(0, y0 - sl * 0.4, -nk, y0);
    m(new THREE.ExtrudeGeometry(sh, { depth: coat ? 0.05 : 0.025, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }).translate(0, 0, -(coat ? 0.025 : 0.0125)), new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.9 })); }
}
/* a steel locker, as in a school or a changing room: a sheet-steel cabinet on a low plinth, its front split into doors in columns and rows;
   on each door a name-card slot, louvres top and bottom, a lever handle with a lock on the left, hinged on the right; one door may stand open */
const lockerLay = () => { const H = S.h / 1000, base = 0.06, top = 0.02, r = Math.round(clamp(+(dv('lrows') ?? 2), 1, 4)), c = Math.round(clamp(+(dv('lcols') ?? 3), 1, 4)), dh = (H - base - top) / r; return { base, top, r, c, dh, hy: (i) => base + (r - 1 - i) * dh + (r === 1 ? Math.min(1.05, dh * 0.55) : dh * 0.5) }; }; // hy(row from the top): the handle's height
const lockerCtrl = () => Math.round(lockerLay().hy(0) * 1000); // the top row's handle: the one to reach
function lockerGeo(group, W, D, H) {
  const own = meshIn(group), L = lockerLay(), F = mats.foam, t = 0.008, g = 0.003, inner = new THREE.MeshStandardMaterial({ color: F.color.clone().multiplyScalar(0.5), roughness: 0.6, metalness: 0.25 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.7 }), cz = -D / 2, fz = -0.012; // the doors' faces sit a little behind the front of the frame
  own(new THREE.BoxGeometry(W, H - L.base, t).translate(0, L.base + (H - L.base) / 2, -D + t / 2), F); // the back
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(t, H - L.base, D).translate(sx * (W / 2 - t / 2), L.base + (H - L.base) / 2, cz), F); // the sides
  own(new THREE.BoxGeometry(W, L.top, D).translate(0, H - L.top / 2, cz), F); own(new THREE.BoxGeometry(W, t, D).translate(0, L.base + t / 2, cz), F); // top and floor
  own(new THREE.BoxGeometry(W - 0.03, L.base, D - 0.03).translate(0, L.base / 2, cz - 0.01), dark); // the plinth, set back
  const cw = (W - 2 * t) / L.c;
  for (let i = 1; i < L.c; i++) own(new THREE.BoxGeometry(t * 0.6, H - L.base - L.top, D - 0.02).translate(-W / 2 + t + i * cw, L.base + (H - L.base - L.top) / 2, cz - 0.01), F); // the walls between the columns
  for (let j = 1; j < L.r; j++) own(new THREE.BoxGeometry(W - 2 * t, t * 0.6, D - 0.02).translate(0, L.base + j * L.dh, cz - 0.01), F); // the shelves between the rows
  for (let i = 0; i < L.c; i++) for (let j = 0; j < L.r; j++) own(new THREE.BoxGeometry(cw - 0.004, L.dh - 0.004, 0.002).translate(-W / 2 + t + (i + 0.5) * cw, L.base + j * L.dh + L.dh / 2, -D + t + 0.002), inner); // the inside, darker
  if (L.r === 1) for (let i = 0; i < L.c; i++) { const x = -W / 2 + t + (i + 0.5) * cw, sy = H - L.top - 0.3; own(new THREE.BoxGeometry(cw - 0.01, 0.006, D - 0.04).translate(x, sy, cz - 0.01), F); own(new THREE.CylinderGeometry(0.009, 0.009, cw - 0.02, 12).rotateZ(Math.PI / 2).translate(x, sy - 0.06, cz - 0.02), mats.metal); } // a hat shelf and a hanging rail in a full-height locker
  const openAt = dv('ldoor') === 'open' ? [L.c - 1, 0] : null, dw = cw - 2 * g, dhh = L.dh - 2 * g;
  const vents = (m, x0, y0) => { for (let k = 0; k < 6; k++) m(new RoundedBoxGeometry(0.03, 0.005, 0.003, 1, 0.0015).translate(x0, y0 - k * 0.011, 0.0012), dark); }; // a block of louvres
  for (let i = 0; i < L.c; i++) for (let j = 0; j < L.r; j++) { // j counts rows from the top
    const xr = -W / 2 + t + (i + 1) * cw - g, yb = L.base + (L.r - 1 - j) * L.dh + g, dg = new THREE.Group(); dg.position.set(xr, yb, fz); group.add(dg); // hinged on the right
    if (openAt && openAt[0] === i && openAt[1] === j) dg.rotation.y = -1.75;
    const m = meshIn(dg), cx = -dw / 2;
    m(new RoundedBoxGeometry(dw, dhh, 0.016, 2, 0.003).translate(cx, dhh / 2, -0.008), F); // the door, a folded steel pan
    m(new RoundedBoxGeometry(0.06, 0.016, 0.003, 1, 0.0015).translate(cx - dw * 0.28, dhh - 0.04, 0.0012), mats.metal); m(new THREE.PlaneGeometry(0.052, 0.009).translate(cx - dw * 0.28, dhh - 0.04, 0.003), new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.8 })); // the name-card holder
    vents(m, cx + dw * 0.3, dhh - 0.025); if (dhh > 0.55) vents(m, cx + dw * 0.3, 0.09); // louvres, top and bottom
    const hy = (L.r === 1 ? Math.min(1.05, L.dh * 0.55) : L.dh * 0.5) - g, hx = cx - dw / 2 + 0.045;
    m(new RoundedBoxGeometry(0.04, 0.05, 0.006, 2, 0.008).translate(hx, hy, 0.003), mats.metal); m(new RoundedBoxGeometry(0.03, 0.012, 0.012, 2, 0.005).translate(hx, hy + 0.008, 0.01), mats.metal); m(new THREE.CircleGeometry(0.004, 12).translate(hx, hy - 0.013, 0.0065), dark); // the handle plate, its lever and the lock
    for (const hy2 of [0.12, dhh - 0.12]) m(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 10).translate(0.001, hy2, -0.002), mats.metal); // the hinges
  }
}

/* a dome tent: the fly over a rectangle (W across, D deep, H high), two poles crossing corner to corner on clips, a dark bathtub band round the
   bottom, a D-shaped door on the front (the tan inner tent showing when it is open, the fly with its zip round it when shut), guy lines to pegs */
const maskMat = (m, glsl, key) => { m.onBeforeCompile = (sh) => { sh.vertexShader = 'varying vec3 vOP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vOP = position;'); sh.fragmentShader = 'varying vec3 vOP;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', glsl + '\n#include <clipping_planes_fragment>'); }; m.customProgramCacheKey = () => key; return m; }; // drawn only where glsl does not discard (by the point's own position)
function tentGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, N = 56, open = dv('tdoor') !== 'shut', inside = tentIn('sit') || tentIn('lie'), see = (m) => (inside ? Object.assign(m, { transparent: true, opacity: 0.38, depthWrite: false }) : m);
  const cloth = see(TOP_MAT.cloth.clone()); cloth.side = THREE.DoubleSide; cloth.color = mats.foam.color;
  const f = (u, v) => Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)) * Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 2.2)); // steep walls, a broad top
  const P = (u, v, o = 0) => { const x = (u * W) / 2, y = H * f(u, v), z = (v * D) / 2, l = Math.hypot(x, y, z) || 1; return new V3(x + (o * x) / l, y + (o * y) / l, cz + z + (o * z) / l); };
  const surf = (o) => { const pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const p = P(-1 + (2 * i) / N, -1 + (2 * j) / N, o); pos.push(p.x, p.y, p.z); } for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  own(surf(0), cloth); // the fly
  const band = Math.min(0.15, H * 0.12), dark = 0x2c2d30, n = (x) => x.toFixed(4);
  own(surf(0.0015), see(maskMat(new THREE.MeshStandardMaterial({ color: dark, roughness: 0.7, side: THREE.DoubleSide }), `if (vOP.y > ${n(band)}) discard;`, 'tentBand' + n(band)))); // the bathtub band, a clean edge at its height
  const a = Math.min(W * 0.22, 0.5), yb = band + 0.03, h = H * 0.8 - yb, zf = n(cz), door = `float dq = pow(abs(vOP.x) / ${n(a)}, 2.6) + pow(max(vOP.y - ${n(yb)}, 0.0) / ${n(h)}, 2.6); bool inD = vOP.z > ${zf} && vOP.y > ${n(yb)} && dq < 1.0; bool trim = inD && (dq > 0.86 || vOP.y < ${n(yb + 0.014)});`;
  own(surf(0.0025), see(maskMat(new THREE.MeshStandardMaterial({ color: open ? 0xb48c5c : mats.foam.color.getHex(), roughness: 0.85, side: THREE.DoubleSide }), door + ' if (!inD || trim) discard;', 'tentDoor' + [a, yb, h, cz].map(n).join()))); // the door: the inner tent (open) or the fly (shut)
  own(surf(0.003), see(maskMat(new THREE.MeshStandardMaterial({ color: mats.foam.color.clone().multiplyScalar(0.62).getHex(), roughness: 0.6, side: THREE.DoubleSide }), door + ' if (!trim) discard;', 'tentTrim' + [a, yb, h, cz].map(n).join()))); // its zip and binding round the edge
  if (inside) own(new RoundedBoxGeometry(Math.min(1.85, W - 0.25), TENT_PAD, Math.min(0.56, D * 0.4), 2, 0.01).translate(0, TENT_PAD / 2 + 0.002, cz), new THREE.MeshStandardMaterial({ color: 0x3d5a73, roughness: 0.8 })); // a sleeping pad under whoever is in it
  own(new THREE.PlaneGeometry(W - 0.02, D - 0.02).rotateX(-Math.PI / 2).translate(0, 0.002, cz), new THREE.MeshStandardMaterial({ color: dark, roughness: 0.9 })); // the floor
  const pole = new THREE.MeshStandardMaterial({ color: 0x6f6a5e, roughness: 0.35, metalness: 0.5 }), red = new THREE.MeshStandardMaterial({ color: 0xd2232a, roughness: 0.5 }), M = 48;
  for (const sg of [-1, 1]) {
    const pts = []; for (let k = 0; k <= M; k++) { const t = -0.99 + (1.98 * k) / M; pts.push(P(t, sg * t, 0.014)); } own(tubeAlong(pts, 0.0055, 80), pole); // the pole, over the top corner to corner
    for (let k = 3; k < M - 2; k += 5) { const p = pts[k], tg = pts[k + 1].clone().sub(pts[k - 1]).normalize(); own(new THREE.TorusGeometry(0.009, 0.0035, 6, 14).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), tg)).translate(p.x, p.y, p.z), red); } // the clips holding the fly
    for (const e of [pts[0], pts[M]]) { own(new THREE.CylinderGeometry(0.011, 0.011, 0.05, 12).translate(e.x, 0.025, e.z), red); own(new THREE.ConeGeometry(0.004, 0.03, 8).rotateX(Math.PI).translate(e.x * 1.02, 0.01, cz + (e.z - cz) * 1.02), red); } // the red pole ends in their corner grommets, a peg beside
  }
  const line = [], pegs = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = P(sx * 0.55, sz * 0.55, 0.016), g = new V3(p.x + sx * 0.65, 0, p.z + sz * 0.65); line.push(p.x, p.y, p.z, g.x, 0.02, g.z); pegs.push(g); } // guy lines from high on the poles out past the corners
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(line, 3)); group.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x8e9297 })));
  for (const g of pegs) own(new THREE.CylinderGeometry(0.005, 0.002, 0.05, 8).translate(g.x, 0.02, g.z), red);
}
/* a loft bed: four posts, the bed deck up top on rails and slats with a mattress, a guard rail round it, a ladder at the front's right end;
   under it a desk across the back on cleats, a shelf over the desk, low rails to brace it */
function loftBedGeo(group, W, D, H) {
  const own = meshIn(group), F = kit(group, mats.foam), cz = -D / 2, pw = 0.06, hb = Math.min(+(dv('deckH') ?? 1400) / 1000, H - 0.3), xi = W / 2 - pw, wood = TOP_MAT.wood, bed = new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.9 });
  for (const sx of [-1, 1]) for (const z of [-pw / 2, -D + pw / 2]) F.box(pw, H, pw, sx * (W / 2 - pw / 2), H / 2, z, 0, 0.006); // the posts
  for (const z of [-0.02, -D + 0.02]) F.box(W - 2 * pw, 0.14, 0.04, 0, hb - 0.07, z); for (const sx of [-1, 1]) F.box(0.04, 0.14, D - 2 * pw, sx * (xi + 0.02), hb - 0.07, cz); // the deck's rails
  for (const z of [-0.045, -D + 0.045]) F.box(W - 2 * pw, 0.025, 0.012, 0, hb - 0.0325, z); const ns = 14; for (let i = 0; i < ns; i++) F.box(0.07, 0.02, D - 0.1, -xi + 0.06 + ((2 * xi - 0.12) * i) / (ns - 1), hb - 0.01, cz); // the ledges and the slats on them
  own(new RoundedBoxGeometry(W - 2 * pw - 0.01, 0.15, D - 0.09, 3, 0.04).translate(0, hb + 0.075, cz), bed); // the mattress
  const low = dv('ldesk') === 'off' ? 'none' : (dv('lower') ?? 'desk'); // what's under the deck: a desk, a second bed (a bunk) or nothing (an old 'no desk' code reads as nothing)
  const lw = 0.42, lx1 = xi, lx0 = xi - lw; // the ladder between the right front post and a stile
  F.box(W - 2 * pw, 0.06, 0.04, 0, H - 0.03, -D + 0.02); F.box(W - 2 * pw, 0.08, 0.04, 0, hb + 0.24, -D + 0.02); // the guard along the back
  for (const sx of [-1, 1]) { F.box(0.04, 0.06, D - 2 * pw, sx * (xi + 0.02), H - 0.03, cz); F.box(0.04, 0.08, D - 2 * pw, sx * (xi + 0.02), hb + 0.24, cz); } // and the ends
  F.box(lx0 + xi, 0.06, 0.04, (-xi + lx0) / 2, H - 0.03, -0.02); F.box(lx0 + xi, 0.08, 0.04, (-xi + lx0) / 2, hb + 0.24, -0.02); // and the front, up to the ladder
  F.box(0.04, H, 0.05, lx0 - 0.02, H / 2, -0.025, 0, 0.004); // the ladder's stile
  const nr = Math.max(3, Math.round(hb / 0.28)); for (let i = 1; i <= nr; i++) { const y = (hb * i) / nr - 0.015 - (i === nr ? 0.07 : 0); if (low === 'bed' && y > 0.14 && y < 0.34) continue; F.box(lw, 0.03, 0.06, (lx0 + lx1) / 2, y, -0.03, 0, 0.004); } // its rungs (a bunk's lower rail is the first step)
  if (low === 'bed') { // a bunk: a lower bed on its own rails and slats, its mattress set back off the ladder
    const lb = 0.3;
    for (const z of [-0.02, -D + 0.02]) F.box(W - 2 * pw, 0.14, 0.04, 0, lb - 0.07, z); for (const sx of [-1, 1]) F.box(0.04, 0.14, D - 2 * pw, sx * (xi + 0.02), lb - 0.07, cz);
    for (const z of [-0.085, -D + 0.045]) F.box(W - 2 * pw, 0.025, 0.012, 0, lb - 0.0325, z); for (let i = 0; i < ns; i++) F.box(0.07, 0.02, D - 0.14, -xi + 0.06 + ((2 * xi - 0.12) * i) / (ns - 1), lb - 0.01, cz - 0.02);
    own(new RoundedBoxGeometry(W - 2 * pw - 0.01, 0.15, D - 0.13, 3, 0.04).translate(0, lb + 0.075, cz - 0.02), bed);
    F.box(W - 2 * pw, 0.06, 0.04, 0, lb + 0.36, -D + 0.02); for (const sx of [-1, 1]) F.box(0.04, 0.06, D - 2 * pw, sx * (xi + 0.02), lb + 0.36, cz); // a low rail along the back and the ends, at pillow height
  }
  if (low === 'desk') {
    const dt = loftDeskTop(), dd = Math.min(0.62, D - 0.08), zb = -D + 0.04;
    own(new THREE.BoxGeometry(2 * xi, 0.025, dd).translate(0, dt - 0.0125, zb + dd / 2), wood); // the desk top
    for (const sx of [-1, 1]) F.box(0.04, 0.05, D - 2 * pw, sx * (xi + 0.02), dt - 0.05, cz); F.box(2 * xi, 0.06, 0.02, 0, dt - 0.055, zb + 0.01); // the cleats under it
    const sh = Math.min(dt + 0.36, hb - 0.2); own(new THREE.BoxGeometry(2 * xi, 0.02, 0.24).translate(0, sh, zb + 0.12), wood); F.box(2 * xi, sh - dt - 0.03, 0.012, 0, (dt + sh) / 2, -D + 0.026); // the shelf over it, a back panel under the shelf
  }
  if (low !== 'bed') { for (const sx of [-1, 1]) F.box(0.04, 0.05, D - 2 * pw, sx * (xi + 0.02), 0.12, cz); F.box(2 * xi, 0.05, 0.04, 0, 0.12, -D + 0.02); } // the low braces (a bunk's lower bed braces it instead)
  group.userData.ctrlZ = -0.3;
}
/* the loft's desk: its top fitted to the seated person's elbow unless set by hand; where they sit, a desk's reach from its front edge */
const loftDesk = () => S.source === 'box' && S.look === 'loft' && dv('ldesk') !== 'off' && (dv('lower') ?? 'desk') === 'desk';
const loftDeskTop = () => (dv('ldfit') === 'set' ? +(dv('ldeskH') ?? 740) : S._ldt ?? 740) / 1000;
const loftDeskSit = () => loftDesk() && S.posture === 'sit' && S.A && S.A.seated;
const loftDeskFront = () => -S.d / 1000 + 0.04 + Math.min(0.62, S.d / 1000 - 0.08);

/* a clothing care cabinet (a steam closet): a tall cabinet, its whole front one door on a right hinge with a slim bar by the left edge; a dot display up the door;
   inside, a white liner, a moving hanger rail with clothes hung side-on (front to back), a vent grille at the floor, two water tanks below; a trouser press on the door's back */
function stylerGeo(group, W, D, H) {
  const own = meshIn(group), F = kit(group, mats.foam), dD = 0.045, zb = -dD, bd = D - dD, base = 0.05, t = 0.018, liner = mats.cup, dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 }), grey = new THREE.MeshStandardMaterial({ color: 0xb9bcc0, roughness: 0.45, metalness: 0.4 });
  for (const sx of [-1, 1]) F.box(t, H - base, bd, sx * (W / 2 - t / 2), base + (H - base) / 2, zb - bd / 2, 0, 0.004); // the sides
  F.box(W, t, bd, 0, H - t / 2, zb - bd / 2, 0, 0.004); F.box(W - 2 * t, 0.012, bd, 0, base + 0.006, zb - bd / 2); F.box(W - 2 * t, H - base - t, 0.012, 0, base + (H - base - t) / 2, zb - bd + 0.006); // top, floor, back
  own(new THREE.BoxGeometry(W - 0.03, base, 0.02).translate(0, base / 2, zb - 0.03), dark); // the toe kick
  const iw = W - 2 * t, y0 = base + 0.012, tankH = Math.min(0.3, H * 0.16), cy0 = y0 + tankH + 0.02, cy1 = H - t - 0.11, id = bd - 0.014;
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.002, cy1 - cy0, id).translate(sx * (iw / 2 - 0.001), (cy0 + cy1) / 2, zb - id / 2), liner); // the liner walls
  own(new THREE.BoxGeometry(iw, cy1 - cy0, 0.002).translate(0, (cy0 + cy1) / 2, zb - id + 0.001), liner); own(new THREE.BoxGeometry(iw, 0.002, id).translate(0, cy1, zb - id / 2), liner);
  own(new RoundedBoxGeometry(iw, 0.016, id, 2, 0.004).translate(0, cy0 - 0.008, zb - id / 2), liner); // the cavity's floor, over the tanks
  for (let i = 0; i < 7; i++) own(new THREE.BoxGeometry(iw * 0.6, 0.004, 0.002).translate(0, cy0 + 0.03 + i * 0.012, zb - id + 0.003), dark); // the steam vent grille in the back, low down
  own(new RoundedBoxGeometry(iw * 0.92, 0.012, id * 0.8, 2, 0.004).translate(0, cy0 + (cy1 - cy0) * 0.42, zb - id / 2 - 0.01), liner); // the shelf for knits, half way
  const tw = iw / 2 - 0.01, tk = new THREE.MeshPhysicalMaterial({ color: 0xdfe3e6, roughness: 0.25, transmission: 0.3, transparent: true, opacity: 0.85 }); // the two water tanks, fill and drain
  for (const sx of [-1, 1]) { const x = sx * (tw / 2 + 0.005); own(new RoundedBoxGeometry(tw, tankH - 0.01, id * 0.9, 3, 0.012).translate(x, y0 + tankH / 2, zb - id * 0.45 - 0.005), tk); own(new RoundedBoxGeometry(tw * 0.5, 0.018, 0.02, 2, 0.006).translate(x, y0 + tankH - 0.03, zb - 0.012), dark); own(new THREE.BoxGeometry(tw * 0.7, 0.012, 0.002).translate(x, y0 + tankH * 0.45, zb - 0.0045), sx < 0 ? new THREE.MeshStandardMaterial({ color: 0x4a90c8, roughness: 0.4 }) : grey); } // their grips and labels
  // the moving hanger rail along the depth, and the hangers on it, each across the width
  const ry = cy1 - 0.035, n = Math.max(3, Math.min(5, +(dv('hangers') ?? 3))), X = kit(group, grey);
  X.rod(new V3(0, ry, zb - 0.03), new V3(0, ry, zb - id + 0.03), 0.009); own(new RoundedBoxGeometry(0.05, 0.03, 0.06, 2, 0.008).translate(0, ry + 0.02, zb - id / 2), dark); // the rail, its motor box
  const cloth = ['#3b4a63', '#c9b79c', '#8d9196', '#6e5848', '#e8e6df'], show = dv('clothes') !== 'off';
  for (let i = 0; i < n; i++) { const z = zb - 0.06 - ((id - 0.12) * i) / Math.max(1, n - 1), hw = Math.min(iw - 0.04, 0.4), hy = ry - 0.045;
    const hg = kit(group, dark); hg.rod(new V3(0, ry - 0.008, z), new V3(0, hy, z), 0.0025); hg.rod(new V3(-hw / 2, hy - 0.05, z), new V3(0, hy, z), 0.006); hg.rod(new V3(hw / 2, hy - 0.05, z), new V3(0, hy, z), 0.006); // a hook, the shoulders
    if (show && i < n - 1) { const L = Math.min(0.75, (cy1 - cy0) * 0.62), sh = new THREE.Shape(), a = Math.min(hw / 2 + 0.02, iw / 2 - 0.045), b = a * 0.8; // a shirt or coat hung on it, flat and side-on
      sh.moveTo(-0.05, 0); sh.lineTo(-a + 0.02, -0.05); sh.lineTo(-a - 0.03, -0.32); sh.lineTo(-a + 0.04, -0.34); sh.lineTo(-b + 0.02, -0.16); sh.lineTo(-b, -L); sh.lineTo(b, -L); sh.lineTo(b - 0.02, -0.16); sh.lineTo(a - 0.04, -0.34); sh.lineTo(a + 0.03, -0.32); sh.lineTo(a - 0.02, -0.05); sh.lineTo(0.05, 0); sh.quadraticCurveTo(0, -0.04, -0.05, 0);
      const cm = TOP_MAT.cloth.clone(); cm.color = new THREE.Color(cloth[i % cloth.length]); own(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }).translate(0, 0, -0.006).translate(0, hy - 0.035, z), cm); }
  }
  // the door: one panel, hinged at the right; a slim bar by its left edge; a dot display up top; inside, a liner and a trouser press
  const door = new THREE.Group(); door.position.set(W / 2, 0, 0); group.add(door); const own2 = meshIn(door), dx = -W / 2, dh = H - base - 0.006;
  own2(new RoundedBoxGeometry(W - 0.004, dh, dD - 0.004, 3, 0.006).translate(dx, base + 0.003 + dh / 2, -dD / 2), mats.foam);
  own2(new THREE.BoxGeometry(W - 0.05, dh - 0.06, 0.004).translate(dx, base + dh / 2, -dD - 0.002), liner); // its inner liner
  own2(new RoundedBoxGeometry(0.075, 0.028, 0.002, 2, 0.006).translate(dx, H - 0.2, 0.0005), new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.25 })); // the display window
  for (let i = 0; i < 4; i++) own2(new THREE.CircleGeometry(0.0022, 12).translate(dx - 0.021 + i * 0.014, H - 0.2, 0.0017), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.7 }));
  const pz = -dD - 0.004, pw = Math.min(0.3, W * 0.55), ph = Math.min(0.95, dh * 0.5), py = base + dh * 0.32; // the trouser press: a clear panel on the door's back, a clamp bar across its top
  own2(new RoundedBoxGeometry(pw, ph, 0.006, 2, 0.01).translate(dx, py, pz - 0.006), TOP_MAT.glass); own2(new RoundedBoxGeometry(pw + 0.02, 0.03, 0.02, 2, 0.006).translate(dx, py + ph / 2, pz - 0.012), grey);
  const hx = dx + W / 2 - 0.035 - W + 0.06, hb = kit(door, grey), hy0 = Math.min(H - 0.35, S.ctrl / 1000); // the bar by the left edge (in the door's frame)
  hb.rod(new V3(hx, hy0 - 0.18, PULL_Z), new V3(hx, hy0 + 0.18, PULL_Z), 0.006); for (const yy of [hy0 - 0.17, hy0 + 0.17]) hb.rod(new V3(hx, yy, -0.001), new V3(hx, yy, PULL_Z), 0.004);
  group.userData.door = { g: door, max: deg(95), hinge: new V3(W / 2, 0, 0), hold: true };
  group.userData.handle = new V3(hx + W / 2, hy0, PULL_Z); group.userData.handleR = 0.006;
}
/* a projector: a cube with a lens in its front and vents in its sides and a strap handle (box), or a lens drum held in a cradle, tilted up (round); its beam, when on, a soft cone forward */
function projectorGeo(group, W, D, H) {
  const own = meshIn(group), round = dv('pform') === 'round', dark = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.35 }), glass = new THREE.MeshPhysicalMaterial({ color: 0x0e1622, roughness: 0.05, metalness: 0.2, clearcoat: 1 }), grill = new THREE.MeshStandardMaterial({ color: 0x55585e, roughness: 0.7 }), cz = -D / 2;
  let lens;
  if (!round) {
    const bh = H * 0.86; own(new RoundedBoxGeometry(W, bh, D, 4, Math.min(W, D) * 0.12).translate(0, bh / 2, cz), mats.foam); // the body
    const lr = Math.min(W, bh) * 0.22; own(new THREE.CylinderGeometry(lr * 1.15, lr * 1.2, 0.01, 40).rotateX(Math.PI / 2).translate(0, bh * 0.52, 0.002), dark); own(new THREE.CylinderGeometry(lr, lr, 0.006, 40).rotateX(Math.PI / 2).translate(0, bh * 0.52, 0.006), glass); // the lens in its dark ring
    lens = new V3(0, bh * 0.52, 0.01);
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) own(new THREE.BoxGeometry(0.002, bh * 0.5, 0.006).translate(sx * (W / 2 + 0.0006), bh * 0.5, cz - D * 0.3 + i * D * 0.12), grill); // side vents
    const hw = W * 0.7, tube = Math.min(0.006, H * 0.03), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-hw / 2, bh - 0.004, cz), new V3(-hw / 2, H - tube, cz), new V3(hw / 2, H - tube, cz), new V3(hw / 2, bh - 0.004, cz)], false, 'catmullrom', 0.2), 32, tube, 8); own(g, new THREE.MeshStandardMaterial({ color: 0x8a6d52, roughness: 0.8 })); // the strap handle on top
    own(new THREE.CircleGeometry(Math.min(W, D) * 0.06, 24).rotateX(-Math.PI / 2).translate(W * 0.28, bh + 0.0008, cz + D * 0.2), dark); // the power key
    group.userData.ctrlPt = new V3(W * 0.28, bh + 0.002, cz + D * 0.2);
  } else {
    const r = Math.min(W * 0.8, D) / 2 * 0.94, L = Math.min(H * 0.72, 0.13), base = 0.014, py = base + Math.max(r + 0.012, L * 0.5 * 0.3 + r * 0.95), tilt = deg(+(dv('ptilt') ?? 75)); // a spotlight-like drum: its lens on the flat end, held at its middle by a U, turned forward from upright
    const drum = new THREE.Group(); drum.position.set(0, py, cz); drum.rotation.x = tilt; group.add(drum); const od = meshIn(drum); // +y in the drum: toward the lens
    od(new THREE.CylinderGeometry(r, r, L, 56), mats.foam); od(new THREE.TorusGeometry(r - 0.001, 0.0025, 8, 56).rotateX(Math.PI / 2).translate(0, L / 2 - 0.001, 0), mats.foam);
    od(new THREE.CircleGeometry(r * 0.96, 56).rotateX(-Math.PI / 2).translate(0, L / 2 + 0.0004, 0), dark); od(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.004, 40).translate(0, L / 2 + 0.002, 0), new THREE.MeshStandardMaterial({ color: 0x34363a, roughness: 0.4, metalness: 0.5 })); od(new THREE.CircleGeometry(r * 0.42, 40).rotateX(-Math.PI / 2).translate(0, L / 2 + 0.0042, 0), glass); // the lens end: a dark face, a ring, the glass
    for (let i = 0; i < 10; i++) od(new THREE.TorusGeometry(r + 0.0004, 0.0007, 4, 56).rotateX(Math.PI / 2).translate(0, -L / 2 + 0.008 + i * 0.004, 0), grill); od(new THREE.CircleGeometry(r * 0.98, 56).rotateX(Math.PI / 2).translate(0, -L / 2 - 0.0004, 0), grill); // the speaker grille round the back end
    for (const sx of [-1, 1]) { own(new RoundedBoxGeometry(0.012, py - base + 0.012, 0.03, 2, 0.004).translate(sx * (r + 0.009), base + (py - base) / 2 + 0.006, cz), dark); own(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 20).rotateZ(Math.PI / 2).translate(sx * (r + 0.0035), py, cz), new THREE.MeshStandardMaterial({ color: 0x34363a, roughness: 0.4, metalness: 0.5 })); } // the cradle's arms, the pivots
    own(new RoundedBoxGeometry(2 * r + 0.03, 0.01, 0.03, 2, 0.004).translate(0, base + 0.005, cz), dark); own(new THREE.CylinderGeometry(Math.min(W, D) * 0.46, Math.min(W, D) * 0.48, base, 48).translate(0, base / 2, cz), dark); // its bar and round foot
    lens = new V3(0, py + Math.cos(tilt) * (L / 2 + 0.004), cz + Math.sin(tilt) * (L / 2 + 0.004));
    group.userData.ctrlPt = new V3(0, py + r * Math.sin(tilt) + Math.cos(tilt) * 0, cz - r * Math.cos(tilt)); // the key on the drum's top side
  }
  if (dv('beam') === 'on') { const len = 1.4, a = round ? Math.PI / 2 - deg(+(dv('ptilt') ?? 75)) : 0, sp = 0.35; const cone = new THREE.CylinderGeometry(sp, 0.01, len, 32, 1, true).rotateX(Math.PI / 2).translate(0, 0, len / 2).rotateX(-a).translate(lens.x, lens.y, lens.z); own(cone, new THREE.MeshBasicMaterial({ color: 0xfff3d6, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); } // the light thrown forward
}
/* a smart speaker: a fabric puck with four dots (mini), a fabric pill standing up (tall), or a ball with a light ring at its foot (ball) */
function aispeakerGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'mini', fab = Object.assign(new THREE.MeshPhysicalMaterial({ roughness: 1, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff) }), { color: mats.foam.color }), cz = -D / 2, dark = new THREE.MeshStandardMaterial({ color: 0x2b2c2f, roughness: 0.6 }), dot = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.8 });
  if (st === 'mini') {
    const R = W / 2, b = H * 0.35; own(new THREE.CylinderGeometry(R * 0.96, R * 0.9, b, 48).translate(0, b / 2, cz), dark); // the base
    const top = new THREE.LatheGeometry([new THREE.Vector2(R * 0.97, b - 0.001), new THREE.Vector2(R, b), new THREE.Vector2(R, H - H * 0.35), new THREE.Vector2(R * 0.85, H - H * 0.12), new THREE.Vector2(R * 0.5, H - 0.002), new THREE.Vector2(0, H)], 64).translate(0, 0, cz); own(top, fab); // the fabric dome
    for (let i = 0; i < 4; i++) own(new THREE.SphereGeometry(0.0018, 10, 8).translate(-0.0105 + i * 0.007, H - 0.0008, cz), dot); // the four lights
    group.userData.ctrlPt = new V3(0, H, cz);
  } else if (st === 'tall') {
    const w = W, d = D, bh = H; own(new RoundedBoxGeometry(w, bh, d, 8, Math.min(w, d) * 0.48).translate(0, bh / 2, cz), fab); // the pill, fabric all over
    own(new RoundedBoxGeometry(w * 0.8, 0.006, d * 0.7, 3, 0.002).translate(0, 0.003, cz), dark); // its foot
    for (let i = 0; i < 4; i++) own(new THREE.SphereGeometry(0.0022, 10, 8).translate(-0.012 + i * 0.008, bh * 0.62, 0.0006), dot); // the four lights through the fabric
    group.userData.ctrlPt = new V3(0, bh - 0.002, cz);
  } else {
    const R = Math.min(W, H) / 2, cy = R; own(new THREE.SphereGeometry(R, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.82).translate(0, cy, cz), fab); // the ball, fabric over the top
    own(new THREE.SphereGeometry(R * 0.99, 48, 12, 0, Math.PI * 2, Math.PI * 0.82, Math.PI * 0.18).translate(0, cy, cz), dark); // its flat foot
    own(new THREE.TorusGeometry(R * Math.sin(Math.PI * 0.82) * 0.96, 0.002, 6, 64).rotateX(Math.PI / 2).translate(0, cy + R * Math.cos(Math.PI * 0.82) + 0.002, cz), new THREE.MeshStandardMaterial({ color: 0x4fc3f7, emissive: 0x4fc3f7, emissiveIntensity: 0.9 })); // the light ring
    for (const sx of [-1, 1, 0]) own(new THREE.CircleGeometry(0.004, 16).rotateX(-Math.PI / 2).translate(sx * 0.013, 2 * R - 0.0004, cz), dark); // the keys on top
    group.userData.ctrlPt = new V3(0, 2 * R, cz);
  }
}
/* their rows */
DETAIL.showerbooth = [{ k: 'sform', ko: '형태', en: 'Form', opts: [['sq', '사각 (여닫이)', 'Square (hinged door)'], ['quad', '코너 라운드 (슬라이딩)', 'Quadrant (sliding)']], def: 'sq' }, { k: 'sdoor', ko: '문', en: 'Door', opts: [['shut', '닫힘', 'Shut'], ['open', '열림', 'Open']], def: 'shut' }];
DETAIL.showerR = [DR('headD', '헤드 지름', 'Head diameter', 150, 450, 250, 10)];
DETAIL.patio = [{ k: 'ptop', ko: '테이블', en: 'Table', opts: [['round', '원형', 'Round'], ['square', '사각', 'Square']], def: 'round' }, { k: 'chairs', ko: '의자', en: 'Chairs', opts: [[0, '없음', 'None'], [2, '2개', '2'], [4, '4개', '4']], def: 4 }, { k: 'para', ko: '파라솔', en: 'Parasol', opts: [['on', '보이기', 'Show'], ['off', '숨기기', 'Hide']], def: 'on' }, { ...DR('pD', '파라솔 지름', 'Parasol diameter', 1500, 3500, 2400, 50), show: () => dv('para') !== 'off' }, { ...DR('pH', '파라솔 높이', 'Parasol height', 1800, 3000, 2400, 50), show: () => dv('para') !== 'off' }];
DETAIL.sunbed = [{ ...DR('back', '등받이 각도', 'Back angle', 0, 80, 45, 1, '°') }];
DETAIL.charger = [{ k: 'phone', ko: '폰 올리기', en: 'Phone on it', opts: [['on', '보이기', 'Show'], ['off', '숨기기', 'Hide']], def: 'on' }];
DETAIL.tray = [{ k: 'tform', ko: '형태', en: 'Form', opts: [['round', '원형', 'Round'], ['rect', '사각', 'Square'], ['rrect', '라운드 사각', 'Rounded square']], def: 'rrect' }, { k: 'incense', ko: '향 (인센스)', en: 'Incense', opts: [['off', '없음', 'None'], ['on', '올리기', 'On it']], def: 'off' }];
DETAIL.plant = [{ k: 'pk', ko: '식물', en: 'Plant', opts: PLANTS, def: 'monstera' }, { k: 'pform', ko: '화분 형태', en: 'Pot form', opts: [['cyl', '원통', 'Cylinder'], ['taper', '위가 넓은 원통', 'Flared'], ['square', '사각', 'Square']], def: 'taper' }, DR('potH', '화분 높이', 'Pot height', 40, 800, 260, 5)];
DETAIL.perfume = [{ k: 'bform', ko: '병', en: 'Bottle', opts: [['cyl', '원통', 'Round'], ['square', '사각', 'Square']], def: 'cyl' }, { k: 'cap', ko: '뚜껑', en: 'Cap', opts: [['cyl', '원통', 'Cylinder'], ['ball', '구', 'Ball']], def: 'cyl' }];
DETAIL.candle = [{ k: 'cform', ko: '형태', en: 'Form', opts: [['jar', '유리 용기', 'In a glass jar'], ['pillar', '원통 초', 'Pillar']], def: 'jar' }, { k: 'lit', ko: '불', en: 'Flame', opts: [['off', '끄기', 'Out'], ['on', '켜기', 'Lit']], def: 'off' }];
DETAIL.petri = [{ k: 'agar', ko: '배지 (내용물)', en: 'Agar in it', opts: [['on', '보이기', 'Show'], ['off', '비우기', 'Empty']], def: 'on' }];
DETAIL.flask = [DR('fill', '채움 (%)', 'Fill (%)', 0, 95, 40, 1, '%')];
DETAIL.beaker = DETAIL.flask;
DETAIL.rack = [DR('cloth', '걸린 옷 (벌)', 'Clothes on it', 0, 20, 6, 1, ''), { k: 'wheels', ko: '바퀴', en: 'Casters', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }];
DETAIL.locker = [{ k: 'lcols', ko: '가로 (열)', en: 'Columns', opts: [[1, '1열', '1'], [2, '2열', '2'], [3, '3열', '3'], [4, '4열', '4']], def: 3, apply: true }, { k: 'lrows', ko: '세로 (단)', en: 'Rows', opts: [[1, '1단', '1'], [2, '2단', '2'], [3, '3단', '3'], [4, '4단', '4']], def: 2, apply: true }, { k: 'ldoor', ko: '문', en: 'Door', opts: [['shut', '닫힘', 'Shut'], ['open', '하나 열기', 'One open']], def: 'shut' }];
DETAIL.tent = [{ k: 'tpose', ko: '사용하기 자세', en: 'Pose in use', opts: [['sit', '안에 앉기', 'Sit inside'], ['lie', '안에 눕기', 'Lie inside'], ['out', '밖에 서기', 'Stand outside']], def: 'sit' }, { k: 'tdoor', ko: '문', en: 'Door', opts: [['open', '말아 올림', 'Rolled up'], ['shut', '닫힘', 'Shut']], def: 'open' }];
DETAIL.loft = [{ ...DR('deckH', '침대 바닥 높이', 'Bed deck height', 1000, 1700, 1400, 10), apply: true }, { k: 'lower', ko: '아래층', en: 'Below', opts: [['desk', '책상', 'Desk'], ['bed', '침대 (2층 침대)', 'Bed (bunk)'], ['none', '비움', 'Empty']], def: 'desk' }, { k: 'ldfit', ko: '책상 높이', en: 'Desk height', opts: [['fit', '앉은 사람에 맞춤', 'Fit the seated person'], ['set', '직접', 'Set']], def: 'fit', show: () => loftDesk() }, { ...DR('ldeskH', '책상 높이 (직접)', 'Desk height (set)', 400, 800, 740, 10), show: () => loftDesk() && dv('ldfit') === 'set' }, { k: 'lchair', ko: '의자', en: 'Chair', opts: [['std', '기본 의자', 'Standard'], ['low', '낮은 의자 (사람에 맞춤)', 'Low (fits the person)']], def: 'std', show: () => loftDesk() }, { k: 'lfoot', ko: '발받침', en: 'Footrest', opts: [['off', '없음', 'None'], ['on', '있음 (발이 뜨는 만큼)', 'On (as high as the feet hang)']], def: 'off', show: () => loftDesk() }];
DETAIL.lightswitch = [{ k: 'swform', ko: '형태', en: 'Form', opts: [['wide', '와이드 (세로 긴 버튼)', 'Wide rockers'], ['square', '사각 (평판)', 'Square, flat']], def: 'wide', apply: true }, { k: 'gang', ko: '버튼 수', en: 'Buttons', opts: [[1, '1구', '1'], [2, '2구', '2'], [3, '3구', '3'], [4, '4구', '4']], def: 2 }];
DETAIL.styler = [{ k: 'hangers', ko: '옷걸이', en: 'Hangers', opts: [[3, '3개', '3'], [4, '4개', '4'], [5, '5개', '5']], def: 3 }, { k: 'clothes', ko: '걸린 옷', en: 'Clothes on it', opts: [['on', '보이기', 'Show'], ['off', '숨기기', 'Hide']], def: 'on' }];
DETAIL.projector = [{ k: 'pform', ko: '형태', en: 'Form', opts: [['box', '큐브 (손잡이)', 'Cube with a strap'], ['round', '원통 (거치대)', 'Drum in a cradle']], def: 'box' }, { ...DR('ptilt', '기울기 (원통)', 'Tilt (drum)', 0, 120, 75, 5, '°'), show: () => dv('pform') === 'round' }, { k: 'beam', ko: '빛 (투사)', en: 'Beam', opts: [['off', '끄기', 'Off'], ['on', '켜기', 'On']], def: 'off' }];
DETAIL.toilet = [{ k: 'bidet', ko: '비데', en: 'Bidet seat', opts: [['off', '없음', 'None'], ['on', '있음', 'On']], def: 'off' }];
const NEWGEO = { styler: stylerGeo, projector: projectorGeo, aispeaker: aispeakerGeo, showerbooth: showerBoothGeo, showerH: showerHGeo, showerR: showerRGeo, ebrush: ebrushGeo, patio: patioGeo, sunbed: sunbedGeo, charger: chargerGeo, tray: trayGeo, plant: plantGeo, perfume: perfumeGeo, candle: candleGeo, petri: petriGeo, flask: flaskGeo, beaker: beakerGeo, locker: lockerGeo, rack: rackGeo, tent: tentGeo, loft: loftBedGeo };
/* lying on the sun lounger (the back as raised, the legs out along it) and sitting on the patio set's front chair */
const sunLie = () => S.source === 'box' && S.look === 'sunbed' && S.mode === 'use' && !carried() && S.place === 'floor';
const tentIn = (p) => S.source === 'box' && S.look === 'tent' && S.mode === 'use' && !carried() && S.place === 'floor' && (dv('tpose') ?? 'sit') === p; // inside the tent: sitting up or lying on the pad
const TENT_PAD = 0.03; // the sleeping pad's thickness
const patioSit = () => S.source === 'box' && S.look === 'patio' && S.mode === 'use' && S.place === 'floor' && +(dv('chairs') ?? 4) > 0;
const sunLay = () => { const D = S.d / 1000, bl = Math.min(0.72, D * 0.38); return { zb: -(D - bl), a: deg(clamp(+(dv('back') ?? 45), 0, 80)) }; };
const sunFlex = () => -(90 - (sunLay().a * 180) / Math.PI); // the trunk laid back along the back rest: 90° back when it is flat
const patioChairZ = () => -S.d / 2000 + Math.max(S.w, S.d) / 2000 + 0.28; // the front chair's middle (product's own frame)
function seatSpecial(A) { // set the seat up for these two; true when done
  const k = S.scale;
  if (sunLie()) { const top = S.h / 1000 * k, py = top + 0.055 * A.H; Object.assign(A, { seated: true, chair: 'product', seatTop: top, hipZ: 0, seatEdge: A.thigh, seatRound: null, lounge: false, parked: false, thighA: 0, headRecline: deg(Math.max(8, 30 - (sunLay().a * 180) / Math.PI * 0.3)), footrest: { y: py - A.ankleY - 0.045, z: A.thigh + A.shank, zMin: -5, zMax: 5 } }); return true; } // the thighs and shins straight out along the cushion, the heels on it
  if (tentIn('sit')) { const top = TENT_PAD * k, py = top + 0.055 * A.H; Object.assign(A, { seated: true, chair: 'product', seatTop: top, hipZ: 0, seatEdge: A.thigh, seatRound: null, lounge: false, parked: false, thighA: 0, headRecline: 0, footrest: { y: py - A.ankleY - 0.045, z: A.thigh + A.shank, zMin: -5, zMax: 5 } }); return true; } // on the pad, the legs straight out toward the door
  if (patioSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: 0.4625 * k, hipZ: 0, seatEdge: 0.3 * k, seatRound: null, footrest: null, lounge: false, parked: false }); return true; }
  return false;
}
function placeSpecial() { // after the usual layout: on the lounger's cushion with the hips by the hinge, or on the front chair facing the table
  if (!S.A || !S.A.seated) return;
  let at = null, ry = Math.PI;
  if (sunLie()) { at = new V3(0, 0, sunLay().zb + 0.1); ry = 0; } // facing the foot end: the legs run toward the front, the back lies back on the raised rest
  else if (tentIn('sit')) { at = new V3(0, 0, -S.d / 1000 * 0.72); ry = 0; } // back of the middle, facing the door
  else if (patioSit()) at = new V3(0, 0, patioChairZ() + 0.09); // the hips a little back on the seat
  else if (loftDeskSit()) { holder.updateMatrixWorld(true); const w = holder.localToWorld(new V3(0, 0, loftDeskFront() + 0.2 * S.scale)); if (human.parent) human.parent.worldToLocal(w); human.position.z = w.z; GAP_NOW = null; return; } // at the desk under the deck, as far from its edge as at any desk, the chair with them
  if (!at) return;
  holder.updateMatrixWorld(true); const w = holder.localToWorld(at); if (human.parent) human.parent.worldToLocal(w);
  human.position.set(w.x, 0, w.z); human.rotation.set(0, ry, 0); GAP_NOW = null;
}
