
/* ---------- batch F: bathroom (shower enclosure, hand shower, rain shower, toothbrush), outdoor (parasol set, sun lounger), a 3-in-1 charger,
   home objects (tray, potted plants, perfume, candle, clothes rack) and lab glass (petri dish, flask, beaker) ---------- */
const NEWK = new Set(['stepmill', 'hover', 'bscale', 'comb', 'hmirror', 'treadmill', 'stairs', 'squeegee', 'toaster', 'stickvac', 'broom', 'shovel', 'mop', 'recycle', 'foodrfid', 'binchute', 'robotst', 'tub', 'overbed', 'floordesk', 'mbed', 'digicam', 'camcorder', 'dslr', 'instphoto', 'shaver', 'blender', 'espresso', 'night', 'bathshelf', 'wshelf', 'airfryB', 'airfryO', 'oven', 'pctower', 'mixer', 'hairiron', 'tape', 'scissors', 'lockbox', 'induct', 'board', 'bedtable', 'petcarrier', 'petbowl', 'campchair', 'styler', 'projector', 'lightswitch', 'showerbooth', 'showerR', 'patio', 'sunbed', 'charger', 'tray', 'plant', 'perfume', 'candle', 'petri', 'flask', 'beaker', 'rack', 'locker', 'tent', 'loft']); // looks with rows of their own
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
function showerCup(own, C, at, tilt, dy, zb) { // the holder's cup round the handset's handle dy up from its bottom, on a neck out from zb (the slider's or the wall bracket's front)
  const s = dy / Math.cos(tilt), y = at.y + dy, z = at.z + s * Math.sin(tilt);
  own(new THREE.CylinderGeometry(0.0175, 0.016, 0.034, 24, 1, true).rotateX(tilt).translate(at.x, y, z), C); own(new THREE.BoxGeometry(0.02, 0.022, z - zb).translate(at.x, y, (z + zb) / 2), C);
}
/* a hand shower on a slide rail: a bar mixer at the bottom, the rail up the wall, the handset in its slider near the top, the hose looping down */
function showerHGeo(group, W, D, H) {
  const own = meshIn(group); own.group = group; const C = chromeOr(), z0 = -D, my = clamp(S.ctrl / 1000, 0.04, H * 0.4);
  barMixer(own, C, 0, my, z0, W);
  const rx = W * 0.25, y0 = Math.min(my + 0.25, H * 0.4), y1 = H - 0.02;
  own(new THREE.CylinderGeometry(0.0115, 0.0115, y1 - y0, 24).translate(rx, (y0 + y1) / 2, z0 + 0.045), C); // the rail
  for (const y of [y0, y1]) { own(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 24).rotateX(Math.PI / 2).translate(rx, y, z0 + 0.02), C); own(new THREE.SphereGeometry(0.0125, 16, 12).translate(rx, y, z0 + 0.045), C); } // its wall brackets
  const sy = H - 0.22; own(new RoundedBoxGeometry(0.04, 0.05, 0.04, 2, 0.008).translate(rx, sy, z0 + 0.055), C); // the slider
  const hs = handShower(own, C, new V3(rx, sy - 0.07, z0 + 0.085)); showerCup(own, C, new V3(rx, sy - 0.07, z0 + 0.085), 0.35, 0.07, z0 + 0.07);
  own(tubeAlong([new V3(0, my - 0.05, z0 + 0.06), new V3(0.02, my - 0.25, z0 + 0.12), new V3(rx * 0.6, my - 0.32, z0 + 0.12), new V3(rx + 0.05, my - 0.1, z0 + 0.1), new V3(rx + 0.01, sy - 0.25, z0 + 0.09), new V3(rx, sy - 0.07, z0 + 0.085)], 0.0065, 48), C); // the hose
  group.userData.ctrlZ = z0 + 0.09; return hs;
}
/* a rain shower column: a bar mixer, a pipe up the wall, an arm out to a round head overhead; a hand shower on its holder by the mixer */
function showerRGeo(group, W, D, H) {
  const own = meshIn(group); own.group = group; const C = chromeOr(), z0 = -D, my = clamp(S.ctrl / 1000, 0.04, H * 0.3), hr = clamp(+(dv('headD') ?? 250), 150, 450) / 2000;
  barMixer(own, C, 0, my, z0, W);
  const px = 0, top = H - 0.035, zp = z0 + 0.06, zh = Math.min(-hr, z0 + 0.2);
  own(new THREE.CylinderGeometry(0.011, 0.011, top - my - 0.03, 24).translate(px, (top + my + 0.03) / 2, zp), C); // the riser
  own(new THREE.CylinderGeometry(0.02, 0.02, 0.052, 24).rotateX(Math.PI / 2).translate(px, top - 0.25, z0 + 0.026), C); // its wall bracket
  own(tubeAlong([new V3(px, top - 0.05, zp), new V3(px, top, zp + 0.02), new V3(px, top, zp + 0.06), new V3(px, top, zh)], 0.011, 24), C); // the arm
  own(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 20).translate(px, top - 0.018, zh), C);
  own(new THREE.CylinderGeometry(hr, hr, 0.01, 64).translate(px, top - 0.033, zh), C); own(new THREE.CircleGeometry(hr * 0.92, 64).rotateX(Math.PI / 2).translate(px, top - 0.0385, zh), mats.stemBlack); // the head, its nozzle plate under
  const hx = W * 0.38, hy = my + 0.22; own(new RoundedBoxGeometry(0.035, 0.045, 0.04, 2, 0.008).translate(hx, hy, z0 + 0.02), C); handShower(own, C, new V3(hx, hy - 0.06, z0 + 0.05), 0.25); showerCup(own, C, new V3(hx, hy - 0.06, z0 + 0.05), 0.25, 0.06, z0 + 0.035); // the hand shower on its holder
  own(tubeAlong([new V3(0, my - 0.05, zp), new V3(0.03, my - 0.25, zp + 0.06), new V3(hx + 0.04, my - 0.2, zp + 0.05), new V3(hx, hy - 0.058, z0 + 0.05)], 0.006, 40), C);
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
  const hx = px + 0.12, hy = my + 0.22; handShower(own, C, new V3(hx, hy - 0.06, z0 + 0.05), 0.25); own(new RoundedBoxGeometry(0.035, 0.045, 0.04, 2, 0.008).translate(hx, hy, z0 + 0.02), C); showerCup(own, C, new V3(hx, hy - 0.06, z0 + 0.05), 0.25, 0.06, z0 + 0.035); own(tubeAlong([new V3(px, my - 0.05, z0 + 0.06), new V3(px + 0.03, my - 0.25, z0 + 0.12), new V3(hx + 0.04, my - 0.2, z0 + 0.1), new V3(hx, hy - 0.058, z0 + 0.05)], 0.006, 40), C); // the hand shower in a holder on the wall, its hose up into the handle
  group.userData.ctrlZ = z0 + 0.09;
}
/* an electric toothbrush standing on its end: a round-ish handle with its button, a thin neck, the brush head facing forward */
function ebrushGeo(group, W, D, H) {
  const own = meshIn(group), r = W / 2, cz = -D / 2, white = new THREE.MeshStandardMaterial({ color: 0xf5f5f3, roughness: 0.35 }), hH = H * 0.7;
  if (S.style === 'manual') { // a plain toothbrush: an oval handle with a soft grip, a thin neck curving up, a small head with its tufts facing you
    const ov = (pts, sz = 0.72) => lathe(pts, 32).scale(1, 1, sz).translate(0, 0, cz), hl = H * 0.58;
    own(ov([[0, 0], [r * 0.75, 0], [r * 0.95, 0.006], [r, hl * 0.35], [r * 0.82, hl * 0.75], [r * 0.55, hl], [r * 0.36, H * 0.72], [r * 0.3, H * 0.84], [r * 0.34, H * 0.9], [0, H * 0.9]]), mats.foam); // the handle and neck, one moulding
    own(lathe([[0, hl * 0.3], [r * 1.03, hl * 0.32], [r * 1.04, hl * 0.62], [r * 0.9, hl * 0.78], [0, hl * 0.8]], 32).scale(1, 1, 0.74).translate(0, 0, cz), mats.trim); // the rubber grip round its middle
    own(new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.002, 20).rotateX(Math.PI / 2).translate(0, hl * 0.5, cz + r * 0.77), white); // the thumb pad
    const hd = H * 0.1, hy = H - hd / 2 - 0.002; own(new RoundedBoxGeometry(r * 0.78, hd + 0.004, r * 0.42, 3, r * 0.2).translate(0, hy, cz - r * 0.05), mats.foam); // the head, flat
    const br = new THREE.MeshStandardMaterial({ color: 0xf2f4f6, roughness: 0.85 }), br2 = new THREE.MeshStandardMaterial({ color: 0x4aa3df, roughness: 0.85 });
    for (let i = 0; i < 7; i++) for (const sx of [-1, 0, 1]) own(new THREE.CylinderGeometry(0.0011, 0.0011, 0.011, 6).rotateX(Math.PI / 2).translate(sx * r * 0.22, hy - hd / 2 + 0.002 + i * (hd - 0.004) / 6, cz + r * 0.16 + 0.0055), (i + sx) % 3 ? br : br2); // the tufts, in rows
    return; }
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
    const yTop = pH - 0.02, ventR = pr * 0.2;
    own(new THREE.SphereGeometry(0.028, 16, 12).translate(0, yTop + 0.085, cz), alu); own(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 10).translate(0, yTop + 0.055, cz), alu); // the finial on top
    own(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 20).translate(0, yTop - 0.06, cz), alu); // the top hub the ribs hang from
    const rig = canopyRig(group, { at: new V3(0, yTop - 0.06, cz), L: Math.hypot(pr * 0.94, rise), rise: rise * 0.94, h0: 0.04, ribs, u0: (ventR * 0.85) / pr, sag: pr * 0.022, cloth, ribMat: alu, ribR: 0.007, valance: true, vent: ventR * 1.15, runR: 0.034, runH: 0.09, runY: -rise - 0.32, poleR: 0.019 });
    group.userData.canopy = { set: rig.set, fold: true }; // Play folds it: the runner slides down the pole, the ribs drop, the cloth hangs in pleats
  }
}
/* an umbrella's working parts (a parasol, a long umbrella, a folding one): ribs from a hub, the cloth stretched over them, a runner on the shaft with a
   stretcher up to each rib. set(s): s 1 open (the ribs sloping out at the canopy's rise), 0 closed (the ribs down along the shaft, the cloth bunched
   in pleats between them, the runner slid down to keep the stretchers their length). The hub at o.at, the canopy over it along +y */
function canopyRig(parent, o) {
  const g = new THREE.Group(); g.position.copy(o.at); parent.add(g); const m = meshIn(g), pw = o.dome || 1.35, n = o.ribs, step = (2 * Math.PI) / n, L = o.L, h0 = o.h0, phO = Math.atan2(o.rise, L), phC = deg(o.closed ?? 86.5);
  const nr = 22, nt = n * 14, u0 = o.u0 || 0.02, pos = new Float32Array((nr + 1) * (nt + 1) * 3), idx = [];
  for (let j = 0; j < nr; j++) for (let i = 0; i < nt; i++) { const a0 = j * (nt + 1) + i, b0 = a0 + 1, c0 = a0 + nt + 1, d0 = c0 + 1; idx.push(a0, c0, b0, b0, c0, d0); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.setIndex(idx); m(cg, o.cloth);
  let fg = null, fpos = null; if (o.valance) { fpos = new Float32Array((nt + 1) * 2 * 3); const fi = []; for (let i = 0; i < nt; i++) { const q = i * 2; fi.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fpos, 3)); fg.setIndex(fi); m(fg, o.cloth); } // the valance: a short flap hanging from the hem
  const vent = o.vent ? m(new THREE.CylinderGeometry(0.02, 1, 1, n * 4, 1, true), o.cloth) : null; // the wind vent: a little cap over the gap at the top
  const ribs = [], ribOff = o.ribR * 1.6;
  const rg = new THREE.CylinderGeometry(o.ribR, o.ribR, L, 8, 16).rotateZ(-Math.PI / 2).translate(L / 2, -ribOff, 0), rp = rg.attributes.position, ry0 = Float32Array.from(rp.array); // one rib, bent to the canopy's curve as it opens
  for (let i = 0; i < n; i++) { const pv = new THREE.Group(), t = i * step; pv.position.set(Math.cos(t) * h0, 0, Math.sin(t) * h0); pv.rotation.order = 'YZX'; pv.rotation.y = -t; g.add(pv); const pm = meshIn(pv);
    pm(rg, o.ribMat); pm(new THREE.SphereGeometry(o.ribR * 1.6, 10, 8).translate(L, -ribOff * 0.5, 0), o.ribMat); ribs.push(pv); } // a rib and its tip cap
  const bend = (u, s, ph) => (s * o.rise * (u - Math.pow(u, pw))) / Math.max(Math.cos(ph), 0.3); // how far the rib bows up off the straight line, across it
  const run = m(new THREE.CylinderGeometry(o.runR, o.runR, o.runH, 20), o.ribMat), str = []; for (let i = 0; i < n; i++) str.push(m(new THREE.CylinderGeometry(o.ribR * 0.7, o.ribR * 0.7, 1, 8), o.ribMat)); // the runner and the stretchers
  const ribPt = (ph, u, t, s = 1) => { const bo = s * o.rise * (u - Math.pow(u, pw)), r = h0 + L * u * Math.cos(ph) - ribOff * Math.sin(ph), y = -L * u * Math.sin(ph) - ribOff * Math.cos(ph) + bo; return [r * Math.cos(t), y, r * Math.sin(t), r]; };
  const us = 0.45, p0 = ribPt(phO, us, 0), sLen = Math.hypot(p0[3] - o.runR, p0[1] - o.runY), Y = new V3(0, 1, 0), dv0 = new V3();
  const set = (s) => { s = clamp(s, 0, 1); const ph = phC + (phO - phC) * s, sg = o.sag * s, B = Math.min(0.045, L * 0.035) * (1 - s);
    for (let j = 0, k = 0; j <= nr; j++) { const u = u0 + (1 - u0) * (j / nr); for (let i = 0; i <= nt; i++, k += 3) { const t = (i / nt) * 2 * Math.PI, mm = ((t % step) + step) % step - step / 2, f = Math.sin((Math.PI * (mm + step / 2)) / step), edge = Math.cos(step / 2) / Math.cos(mm);
      const r = (h0 + L * u * Math.cos(ph)) * (0.94 + 0.06 * (s * edge + (1 - s))) + B * Math.pow(u, 0.8) * f, y = -L * u * Math.sin(ph) + s * o.rise * (u - Math.pow(u, pw)) - sg * u * f * f;
      pos[k] = Math.cos(t) * r; pos[k + 1] = y; pos[k + 2] = Math.sin(t) * r;
      if (fpos && j === nr) { const v = (mm + step / 2) / step, hem = (0.05 + 0.035 * Math.sin(Math.PI * v)) * (0.6 + 0.4 * s), q = i * 6; fpos[q] = pos[k]; fpos[q + 1] = y; fpos[q + 2] = pos[k + 2]; fpos[q + 3] = pos[k] * (1 + 0.02 * (1 - s)); fpos[q + 4] = y - hem; fpos[q + 5] = pos[k + 2] * (1 + 0.02 * (1 - s)); } } }
    cg.attributes.position.needsUpdate = true; cg.computeVertexNormals(); cg.computeBoundingSphere(); cg.computeBoundingBox(); if (fg) { fg.attributes.position.needsUpdate = true; fg.computeVertexNormals(); fg.computeBoundingSphere(); fg.computeBoundingBox(); }
    if (vent) { const vr = o.vent * (0.4 + 0.6 * s); vent.scale.set(vr, 0.07 + 0.05 * (1 - s), vr); vent.position.y = 0.12 - 0.035 * (1 - s) - vent.scale.y / 2; }
    for (const pv of ribs) pv.rotation.z = -ph;
    for (let i = 0; i < rp.count; i++) { const u = clamp(ry0[i * 3] / L, 0, 1); rp.setY(i, ry0[i * 3 + 1] + bend(u, s, ph)); } rp.needsUpdate = true; rg.computeBoundingSphere();
    const q = ribPt(ph, us, 0, s), dyR = Math.sqrt(Math.max(0, sLen * sLen - (q[3] - o.runR) ** 2)), ry = q[1] - dyR; run.position.y = ry;
    for (let i = 0; i < n; i++) { const t = i * step, a = new V3(Math.cos(t) * o.runR, ry, Math.sin(t) * o.runR), qq = ribPt(ph, us, t, s), b = new V3(qq[0], qq[1], qq[2]); dv0.subVectors(b, a); const l = dv0.length(); str[i].position.copy(a).addScaledVector(dv0, 0.5); str[i].scale.set(1, l, 1); str[i].quaternion.setFromUnitVectors(Y, dv0.normalize()); }
  };
  set(1); return { g, set };
}
/* a sun lounger: a slatted frame on legs, a cushion on it, the back raised at the head end (the back, −z) */
function sunbedGeo(group, W, D, H) {
  const own = meshIn(group), wood = TOP_MAT.wood, F = finM(mats.foamDS || mats.foam), bl = Math.min(0.72, D * 0.38), a = deg(clamp(+(dv('back') ?? 45), 0, 80)), ft = 0.05, ct = 0.06;
  const deckY = H - ct, flat = D - bl, zb = -flat; // the flat part runs from the foot (z 0) to the hinge at zb
  own(new THREE.BoxGeometry(W, ft, flat).translate(0, deckY - ft / 2, -flat / 2), wood); // the frame under the flat part
  for (const s of [-1, 1]) for (const z of [-0.08, -flat + 0.08]) own(new THREE.BoxGeometry(0.05, deckY - ft, 0.05).translate(s * (W / 2 - 0.04), (deckY - ft) / 2, z), wood); // legs
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 20).rotateZ(Math.PI / 2).translate(s * (W / 2 + 0.001), 0.05, -flat + 0.08), mats.stemBlack); // wheels at the head end, on the outside of the head legs
  own(new RoundedBoxGeometry(W - 0.04, ct, flat - 0.02, 3, 0.02).translate(0, deckY + ct / 2, -flat / 2 - 0.01), F); // the cushion
  const g = new THREE.Group(); g.position.set(0, deckY, zb); g.rotation.x = a; group.add(g); const m = meshIn(g); // the back, hinged
  m(new THREE.BoxGeometry(W, ft, bl).translate(0, -ft / 2, -bl / 2), wood); m(new RoundedBoxGeometry(W - 0.04, ct, bl - 0.02, 3, 0.02).translate(0, ct / 2, -bl / 2), F);
  if (a > 0.05) { const py = deckY + bl * 0.6 * Math.sin(a) - (ft + 0.0125) * Math.cos(a), pz = zb - bl * 0.6 * Math.cos(a) - (ft + 0.0125) * Math.sin(a); own(new THREE.BoxGeometry(W - 0.12, 0.025, 0.025).translate(0, py, pz), wood); for (const s of [-1, 1]) own(rodGeo(new V3(s * (W / 2 - 0.08), deckY - ft / 2, zb + 0.02), new V3(s * (W / 2 - 0.08), py, pz), 0.012), wood); } // the prop under the back: a bar across its underside on two struts up from the frame's end
}
/* a robot vacuum in its all-in-one station (after a Roborock Ultra dock): a ramp plate on the floor, the robot backed into the bay, and over it the box of
   clean and dirty water tanks (a line between them, a grip on top), the station's back and sides down to the plate */
function robotstGeo(group, W, D, H) {
  const own = meshIn(group), dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.8 }), pt = 0.012, rr = Math.min(0.17, W / 2 - 0.03), rh = Math.min(0.103, H * 0.25), bay = pt + rh + 0.012, zf = -Math.min(D * 0.3, 0.13), cw = 0.022, rb = 0.03;
  own(new THREE.ExtrudeGeometry(roundRect(W - 0.01, D, 0.03), { depth: pt, bevelEnabled: false, curveSegments: 10 }).applyMatrix4(ON_DECK), dark); // the ramp plate
  own(new RoundedBoxGeometry(W, H - bay, D + zf, 4, rb).translate(0, (bay + H) / 2, (-D + zf) / 2), mats.foam); // the tank box over the bay
  for (const s of [-1, 1]) own(new RoundedBoxGeometry(cw, bay - pt + rb, D + zf, 3, Math.min(rb, cw / 2.2)).translate(s * (W / 2 - cw / 2), (pt + bay + rb) / 2, (-D + zf) / 2), mats.foam); // the sides down to the plate
  own(new THREE.BoxGeometry(W - 2 * cw, bay - pt, 0.03).translate(0, (pt + bay) / 2, -D + 0.015), mats.foam); own(new THREE.BoxGeometry(W - 2 * cw - 0.002, bay - pt - 0.002, 0.002).translate(0, (pt + bay) / 2, -D + 0.031), dark); // the bay's back
  own(new THREE.BoxGeometry(W - 0.03, 0.003, 0.002).translate(0, bay + (H - bay) * 0.52, zf + 0.0008), dark); // the line between the two tanks
  own(new RoundedBoxGeometry(W * 0.3, 0.004, 0.03, 2, 0.0015).translate(0, H + 0.0015, zf - 0.05), dark); // the grip on top
  const rz = -0.03 - rr; // the robot: its front a little in from the plate's edge, its back under the box
  own(new THREE.CylinderGeometry(rr, rr, rh * 0.82, 64).translate(0, pt + rh * 0.41, rz), mats.foam); own(new THREE.CylinderGeometry(rr * 0.97, rr, 0.006, 64).translate(0, pt + rh * 0.82 + 0.003, rz), mats.trim); // its body and top
  own(new THREE.CylinderGeometry(rr + 0.0012, rr + 0.0012, rh * 0.32, 64, 1, true, -Math.PI * 0.45, Math.PI * 0.9).translate(0, pt + rh * 0.35, rz), Object.assign(mats.tire.clone(), { side: THREE.DoubleSide })); // the bumper's dark band at its front
  own(new THREE.CylinderGeometry(0.04, 0.042, rh * 0.18, 32).translate(0, pt + rh * 0.82 + rh * 0.09, rz - rr * 0.35), mats.tire); // the laser turret
}
/* a bathtub: rectangular (acrylic, a faucet on the foot rim) or a hotel whirlpool (jets in the walls, a pillow, a control pad, bubbles on Play); the back end (−z) slopes to lie against */
const TUB_FL = 0.06; // the inside floor's height
const tubLay = () => { const D = S.d / 1000, H = S.h / 1000, sp = S.style === 'spa', r = sp ? 0.09 : 0.07, a = deg(sp ? 50 : 55), run = (H - 0.012 - TUB_FL) / Math.tan(a); return { r, a, zb: -D + r + run, top: TUB_FL, t: 0, wl: TUB_FL + (H - TUB_FL) * 0.72 }; };
function tubGeo(group, W, D, H) {
  const own = meshIn(group), sp = S.style === 'spa', L = tubLay(), r = L.r, V2 = THREE.Vector2, cr = sp ? 0.12 : 0.06, use = S.mode === 'use';
  const sh = roundRect(W, D, cr), hole = roundRect(W - 2 * r, D - 2 * r, Math.max(0.03, cr - r * 0.5)).getPoints(16).map((p) => new V2(p.x, p.y + r)); sh.holes.push(new THREE.Path(hole));
  own(new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false, curveSegments: 16 }).applyMatrix4(ON_DECK), mats.foam); // the shell: the walls and the rim
  const iw = W - 2 * r, id = D - 2 * r; own(new THREE.BoxGeometry(iw, TUB_FL, id).translate(0, TUB_FL / 2, -D / 2), mats.foam); // the inside floor
  { const len = (H - 0.012 - TUB_FL) / Math.sin(L.a), g = new THREE.Group(); g.position.set(0, TUB_FL, L.zb); g.rotation.x = L.a; group.add(g); meshIn(g)(new THREE.BoxGeometry(iw, 0.02, len).translate(0, -0.01, -len / 2), mats.foam); // the sloped back to lie on
    const fill = new THREE.Shape([new V2(0, 0), new V2(L.zb - (-D + r), 0), new V2(0, H - 0.012 - TUB_FL)]); own(new THREE.ExtrudeGeometry(fill, { depth: iw, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(iw / 2, TUB_FL, -D + r), mats.foam); } // solid under the slope
  const steel = new THREE.MeshStandardMaterial({ color: 0xd9dcdf, metalness: 0.9, roughness: 0.2 });
  own(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 24).translate(0, TUB_FL + 0.002, -r - 0.12), steel); // the drain, at the foot end
  if (!sp) { const fz = -r * 0.5; own(new THREE.CylinderGeometry(0.018, 0.022, 0.12, 20).translate(0, H + 0.06, fz), steel); own(tubeAlong([new V3(0, H + 0.11, fz), new V3(0, H + 0.13, fz - 0.06), new V3(0, H + 0.08, fz - 0.12)], 0.012, 12), steel); // the spout over the foot end
    for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.02, 0.022, 0.05, 20).translate(s * 0.12, H + 0.025, fz), steel); } // hot and cold handles
  else { const dark = new THREE.MeshStandardMaterial({ color: 0x2b2c30, roughness: 0.4 });
    const jets = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) jets.push(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 20).rotateZ(Math.PI / 2).translate(s * (iw / 2 - 0.002), TUB_FL + 0.16, L.zb + 0.15 + i * (-r - 0.25 - L.zb - 0.15) / 2)); // side jets along the hips and legs
    for (let i = 0; i < 2; i++) jets.push(new THREE.CylinderGeometry(0.02, 0.02, 0.008, 20).rotateX(Math.PI / 2).translate((i ? 1 : -1) * 0.12, TUB_FL + 0.12, -r + 0.002)); // at the feet
    own(mergeG(jets), steel);
    own(new RoundedBoxGeometry(0.06, 0.012, 0.16, 2, 0.005).translate(W / 2 - r / 2, H + 0.006, -D * 0.4), dark); for (let i = 0; i < 3; i++) own(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 16).translate(W / 2 - r / 2, H + 0.013, -D * 0.4 + (i - 1) * 0.045), new THREE.MeshBasicMaterial({ color: i === 0 ? 0x5fd0ff : 0xe8e8e8 })); // the control pad on the side rim
    own(new RoundedBoxGeometry(0.3, 0.06, 0.16, 3, 0.025).rotateX(-L.a + 0.15).translate(0, H - 0.04, -D + r + 0.045), new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.8 })); // the headrest pillow at the top of the slope
    own(new THREE.CylinderGeometry(0.02, 0.022, 0.05, 20).translate(-W / 2 + r / 2, H + 0.025, -D * 0.5), steel); own(new THREE.CylinderGeometry(0.014, 0.018, 0.1, 20).translate(-W / 2 + r / 2, H + 0.05, -D * 0.62), steel); } // a deck filler on the side rim
  if (use) { const wl = L.wl, wsh = roundRect(iw - 0.004, id - 0.004, Math.max(0.03, cr - r * 0.5)); const water = new THREE.Mesh(new THREE.ShapeGeometry(wsh, 16).rotateX(-Math.PI / 2).translate(0, wl, -r - 0.002), new THREE.MeshStandardMaterial({ userData: { noGlass: true }, color: 0x8fc8e8, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide })); group.add(water); // the water, see-through
    if (sp) { const N = 140, ball = new THREE.SphereGeometry(1, 8, 6), bm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, roughness: 0.2, depthWrite: false }), im = new THREE.InstancedMesh(ball, bm, N); let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      const P = []; for (let i = 0; i < N; i++) { const side = i % 3 === 2 ? 0 : i % 2 ? 1 : -1, x = side ? side * (iw / 2 - 0.03 - rnd() * 0.12) : (rnd() - 0.5) * 0.3, z = side ? L.zb + 0.1 + rnd() * (-r - 0.2 - L.zb) : -r - 0.03 - rnd() * 0.1; P.push({ x, z, ph: rnd(), sp: 0.5 + rnd() * 0.7, s: 0.006 + rnd() * 0.01 }); }
      im.visible = false; group.add(im); const M = new THREE.Matrix4(), t0 = performance.now();
      const top = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(iw - 0.01, id - 0.01, Math.max(0.03, cr - r * 0.5)), 16).rotateX(-Math.PI / 2).translate(0, wl + 0.002, -r - 0.005), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false })); top.visible = false; group.add(top); // foam on the surface
      group.userData.tick = (on) => { im.visible = top.visible = on; if (!on) return; const t = (performance.now() - t0) / 1000; for (let i = 0; i < N; i++) { const p = P[i], u = (t * p.sp + p.ph) % 1, y = TUB_FL + 0.1 + u * (wl - TUB_FL - 0.1), w = Math.sin((t + p.ph * 7) * 6) * 0.01, sc = p.s * (0.6 + u * 0.8); M.makeScale(sc, sc, sc).setPosition(p.x + w, y, p.z + w * 0.6); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; }; } } // bubbles rising from the jets while it runs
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
  { // the finish: a lip round the rim, a groove near the foot, pebbles dressed over the soil, a saucer under a round pot on the floor
    const lipM = mats.foam, lt = Math.min(0.03, pH * 0.08), lo = Math.max(0.003, W * 0.012);
    if (form === 'square') { const ring = roundRect(W + 2 * lo, D + 2 * lo, Math.min(W, D) * 0.07); ring.holes.push(new THREE.Path(roundRect(W - 2 * wall, D - 2 * wall, Math.min(W, D) * 0.04).getPoints(12).map((p) => new THREE.Vector2(p.x, p.y + wall + lo)))); own(new THREE.ExtrudeGeometry(ring, { depth: lt, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 12 }).applyMatrix4(ON_DECK).translate(0, pH - lt - 0.002, cz + D / 2 + lo), lipM);
      if (pH > 0.15) own(new THREE.BoxGeometry(W + 0.001, 0.004, D + 0.001).translate(0, Math.min(0.05, pH * 0.1), cz), new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 1, transparent: true, opacity: 0.18 })); }
    else { own(new THREE.TorusGeometry(rt + lo * 0.3, Math.max(0.003, lt * 0.35), 10, 64).rotateX(Math.PI / 2).translate(0, pH - lt * 0.3, cz), lipM);
      if (S.place === 'floor') own(lathe([[0, 0], [rb + 0.03, 0], [rb + 0.035, 0.02], [rb + 0.028, 0.02], [rb + 0.02, 0.006], [0, 0.006]], 48).translate(0, 0, cz), Object.assign(mats.foam.clone(), {})); }
    if (W > 0.15) { const pg = [], ps = new THREE.SphereGeometry(1, 8, 6); let q = 7; const r2 = () => ((q = (q * 16807) % 2147483647) / 2147483647), iw = (form === 'square' ? W : 2 * (rt - wall - (rt - rb) * ((pH - sy) / pH))) - 2 * wall - 0.01, id = form === 'square' ? D - 2 * wall - 0.01 : iw, n = Math.round(iw * id * 2600);
      for (let i = 0; i < n; i++) { let x = (r2() - 0.5) * iw, z = (r2() - 0.5) * id; if (form !== 'square' && x * x + z * z > (iw / 2) ** 2) continue; const sz = 0.006 + r2() * 0.008; pg.push(ps.clone().scale(sz, sz * 0.55, sz * (0.7 + r2() * 0.4)).rotateY(r2() * 3).translate(x, sy + sz * 0.3, cz + z)); }
      if (pg.length) own(mergeG(pg), new THREE.MeshStandardMaterial({ color: 0xa8a294, roughness: 0.85 })); } // white-grey river pebbles
  }
  const k = dv('pk') || 'monstera'; if (k === 'none') return;
  const h = Math.max(0.05, H - sy), sp = Math.max(W * 1.6, h * 0.7), base = new V3(0, sy, cz); let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const green = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide }), stemM = new THREE.MeshStandardMaterial({ color: 0x5b4632, roughness: 0.9 }), stems = [], leaves = [];
  const GA = 2.39996;
  if (k === 'monstera') { const lg = new THREE.ShapeGeometry((() => { const sh = leafShape(0.95, 0.18); for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const hp = new THREE.Path(); const cy = 0.22 + i * 0.17, cx = sd * (0.2 + 0.06 * (i % 2)); hp.absellipse(cx, cy, 0.035, 0.07, 0, Math.PI * 2, sd < 0, sd * 0.5); sh.holes.push(hp); } return sh; })(), 10); // a split heart leaf
    for (let i = 0; i < 9; i++) { const a = i * GA, r = sp * (0.18 + 0.22 * rnd()), top = base.clone().add(new V3(Math.cos(a) * r, h * (0.45 + 0.4 * rnd()), Math.sin(a) * r)); stems.push(tubeAlong([base.clone().add(new V3(Math.cos(a) * 0.01, 0, Math.sin(a) * 0.01)), base.clone().add(new V3(Math.cos(a) * r * 0.2, h * 0.3, Math.sin(a) * r * 0.2)), top], 0.004 + h * 0.004, 12));
      const out = new V3(Math.cos(a), 0, Math.sin(a)); leaves.push(leafAt(lg, top, out.clone().multiplyScalar(0.8).add(new V3(0, -0.15 + 0.4 * rnd(), 0)), h * (0.3 + 0.1 * rnd()), (rnd() - 0.5) * 0.6)); }
    own(mergeG(stems), green(0x3f7a3a)); own(mergeG(leaves), green(0x2f6a34, 0.5)); }
  else if (k === 'olive') { const tr = h * 0.45, tR = 0.008 + h * 0.014; // a standard olive: a gnarled, leaning trunk, branches up and out to clumps of grey-green leaves
    const tp = [base.clone(), base.clone().add(new V3(0.02 * h, tr * 0.35, 0.008)), base.clone().add(new V3(-0.012 * h, tr * 0.7, -0.01 * h)), base.clone().add(new V3(0.006 * h, tr, 0))];
    const tc = new THREE.CatmullRomCurve3(tp), tg = new THREE.TubeGeometry(tc, 24, 1, 12), tq = tg.attributes.position; { const prev = []; for (let i = 0; i < tq.count; i++) prev.push(i); } // a tube of radius 1, then tapered per ring
    { const segs = 24, rad = 12; for (let a = 0; a <= segs; a++) { const u = a / segs, c = tc.getPoint(u), r = tR * (1.15 - 0.45 * u) * (1 + 0.12 * Math.sin(u * 19)); for (let b = 0; b <= rad; b++) { const ix = a * (rad + 1) + b, v = new V3(tq.getX(ix), tq.getY(ix), tq.getZ(ix)).sub(c); const kn = 1 + 0.1 * Math.sin(b * 2.3 + u * 7); v.multiplyScalar(r * kn); tq.setXYZ(ix, c.x + v.x, c.y + v.y, c.z + v.z); } } tg.computeVertexNormals(); }
    own(tg, stemM); own(new THREE.SphereGeometry(tR * 1.4, 12, 8).scale(1, 0.4, 1).translate(base.x, base.y + 0.004, base.z), stemM); // the trunk and its flare into the soil
    const top = tp[3], cr = Math.min(sp * 0.45, (h - tr) * 0.55), lg = new THREE.ShapeGeometry(leafShape(0.15), 3), clumps = [];
    for (let i = 0; i < 7; i++) { const a = i * GA + 0.4, up = 0.35 + 0.55 * rnd(), end = top.clone().add(new V3(Math.cos(a) * cr * (0.55 + 0.35 * rnd()), (h - tr) * up, Math.sin(a) * cr * (0.55 + 0.35 * rnd()))); const mid = top.clone().lerp(end, 0.5).add(new V3((rnd() - 0.5) * 0.04, 0.03, (rnd() - 0.5) * 0.04)); stems.push(tubeAlong([top.clone(), mid, end], tR * 0.38 * (0.7 + 0.3 * rnd()), 8)); clumps.push(end, mid.clone().lerp(end, 0.4)); // a branch
      for (let t = 0; t < 2; t++) { const tw = end.clone().add(new V3((rnd() - 0.5) * cr * 0.5, (0.1 + rnd() * 0.25) * cr, (rnd() - 0.5) * cr * 0.5)); stems.push(tubeAlong([mid.clone().lerp(end, 0.6), tw], tR * 0.16, 6)); clumps.push(tw); } } // its twigs
    clumps.push(top.clone().add(new V3(0, (h - tr) * 0.85, 0)));
    for (const c of clumps) { const R = cr * (0.26 + 0.1 * rnd()); for (let i = 0; i < 110; i++) { const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, rr = Math.cbrt(rnd()), p = new V3(Math.sqrt(1 - u * u) * Math.cos(th), u * 0.7, Math.sqrt(1 - u * u) * Math.sin(th)).multiplyScalar(R * rr).add(c); leaves.push(leafAt(lg, p, new V3(rnd() - 0.5, rnd() * 0.4 - 0.1, rnd() - 0.5), h * 0.032 + 0.012, rnd() * 3)); } }
    own(mergeG(stems), stemM); const lm = leaves.length; own(mergeG(leaves.slice(0, lm >> 1)), green(0x7a8c66, 0.7)); own(mergeG(leaves.slice(lm >> 1)), green(0x9aa58a, 0.75)); } // the leaves: grey-green above, silvery below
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
  const own0 = meshIn(group), own = (g, m) => { const o = own0(g, m); if (m.transparent) o.castShadow = o.receiveShadow = false; return o; }, cz = -D / 2, sq = dv('bform') === 'square', ball = dv('cap') === 'ball', capH = ball ? Math.min(W * 0.72, H * 0.4) : H * 0.32, bH = H - capH - 0.006, glass = labGlass(), juice = new THREE.MeshPhysicalMaterial({ userData: { noGlass: true }, color: 0xead9a8, roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false });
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
const liquidMat = () => { const m = new THREE.MeshPhysicalMaterial({ userData: { noGlass: true }, roughness: 0.15, transparent: true, opacity: 0.72, depthWrite: false }); m.color = mats.foam.color; return m; };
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
  group.userData.stemR = nr; group.userData.gripY = (nb + H) / 2; // held as in a lab: the fist round the neck, the body hanging below it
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
const RACK_SIDE = 0.35; // a side shelf tower's width (m)
const rackSides = () => [dv('rsideL') === 'shelf' ? RACK_SIDE : 0, dv('rsideR') === 'shelf' ? RACK_SIDE : 0];
function rackGeo(group, W, D, H) { // the rack, with a shelf tower added at either end if wanted (the width counts them)
  const [wl, wr] = rackSides(); if (!wl && !wr) return rackGeo0(group, W, D, H);
  const g = new THREE.Group(); g.position.x = (wl - wr) / 2; group.add(g); rackGeo0(g, W - wl - wr, D, H);
  const sys = (dv('rform') || 'single') === 'system', own = meshIn(group), cz = -D / 2, shelf = sys ? new THREE.MeshStandardMaterial({ color: 0xf5f4f0, roughness: 0.5 }) : mats.foam, n = 5, cl = +(dv('cloth') ?? 6) > 0;
  for (const [x0, x1, seed] of [wl ? [-W / 2, -W / 2 + wl, 3] : null, wr ? [W / 2 - wr, W / 2, 7] : null].filter(Boolean)) {
    for (const x of [x0 + 0.012, x1 - 0.012]) for (const z of [-0.03, -D + 0.03]) own(new THREE.CylinderGeometry(0.011, 0.011, H - 0.01, 14).translate(x, (H - 0.01) / 2 + 0.01, z), mats.foam); // its four posts
    for (let i = 0; i < n; i++) { const y = 0.08 + (i * (H - 0.12)) / (n - 1); own(new THREE.BoxGeometry(x1 - x0 - 0.01, 0.016, D - 0.03).translate((x0 + x1) / 2, y, cz), shelf); for (const z of [-0.03, -D + 0.03]) own(new THREE.CylinderGeometry(0.006, 0.006, x1 - x0, 10).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, y - 0.012, z), mats.foam); // a shelf on its rails
      if (cl && i > 0 && i < n - 1) foldedStacks(group, x0 + 0.03, x1 - 0.03, y + 0.008, cz, D, Math.min(0.22, (H - 0.12) / (n - 1) - 0.08), seed + i); }
  }
}
function rackGeo0(group, W, D, H) {
  const rf = dv('rform') || 'single';
  if (rf === 'double') { // two rails one over the other in a black frame on T feet
    const own = meshIn(group), cz = -D / 2, blk = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.45, metalness: 0.3 }), F = dv('rcol') === 'black' ? blk : mats.foam, b = 0.025;
    for (const sx of [-1, 1]) { const x = sx * (W / 2 - b / 2); own(new THREE.BoxGeometry(b, H - 0.03, b).translate(x, 0.03 + (H - 0.03) / 2, cz), F); own(new THREE.BoxGeometry(0.03, 0.03, D).translate(x, 0.015, cz), F); for (const z of [-0.02, -D + 0.02]) own(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 12).translate(x, 0.003, z), blk); } // the posts on their feet
    const r1 = H - b / 2, r2 = H * 0.5; for (const y of [r1, r2]) own(new THREE.BoxGeometry(W, b, b).translate(0, y, cz), F); own(new THREE.BoxGeometry(W - 2 * b, b * 0.8, b * 0.8).translate(0, 0.05, cz), F); // the two rails, a low bar
    if (Math.round(+(dv('cloth') ?? 6)) > 0) { hangClothes(group, -W / 2 + b, W / 2 - b, r1, cz, r1 - r2 - 0.12, Math.max(D, 0.35), 3, b / 2); hangClothes(group, -W / 2 + b, W / 2 - b, r2, cz, r2 - 0.12, Math.max(D, 0.35), 8, b / 2); }
    return; }
  if (rf === 'system') { // a metal system wardrobe: posts in bays, a shelf on top, rails, shelves down one bay, a bottom shelf
    const own = meshIn(group), cz = -D / 2, F = mats.foam, pr = 0.012, nb = Math.max(1, Math.round(W / 0.8)), bw = W / nb, shelf = new THREE.MeshStandardMaterial({ color: 0xf5f4f0, roughness: 0.5 });
    for (let i = 0; i <= nb; i++) for (const z of [-0.03, -D + 0.03]) { own(new THREE.CylinderGeometry(pr, pr, H - 0.01, 16).translate(-W / 2 + i * bw, (H - 0.01) / 2 + 0.01, z), F); own(new THREE.CylinderGeometry(0.016, 0.018, 0.012, 16).translate(-W / 2 + i * bw, 0.006, z), mats.stemBlack); } // the posts on their levelling feet
    const sh = (x, w, y) => { own(new THREE.BoxGeometry(w, 0.018, D - 0.03).translate(x, y, cz), shelf); for (const z of [-0.03, -D + 0.03]) own(new THREE.CylinderGeometry(0.006, 0.006, w, 10).rotateZ(Math.PI / 2).translate(x, y - 0.0135, z), F); };
    for (let i = 0; i < nb; i++) { const x = -W / 2 + (i + 0.5) * bw; sh(x, bw, H - 0.04); sh(x, bw, 0.08); // the top and bottom shelves
      if (i % 2 === 1) { for (const y of [H * 0.38, H * 0.62]) { sh(x, bw, y); if (+(dv('cloth') ?? 6) > 0) foldedStacks(group, x - bw / 2 + 0.03, x + bw / 2 - 0.03, y + 0.009, cz, D, 0.22, 5 + i); } }
      else { const ry = H - 0.14; own(new THREE.CylinderGeometry(0.011, 0.011, bw, 16).rotateZ(Math.PI / 2).translate(x, ry, cz), F); for (const ex of [x - bw / 2, x + bw / 2]) own(new THREE.CylinderGeometry(0.008, 0.008, D - 0.06, 12).rotateX(Math.PI / 2).translate(ex, ry, cz), F); // the rail on cross bars between the front and back posts
        if (+(dv('cloth') ?? 6) > 0) hangClothes(group, x - bw / 2, x + bw / 2, ry, cz, ry - 0.2, D, 4 + i, 0.011); } }
    return; }
  const own = meshIn(group), cz = -D / 2, F = mats.foam, tr = 0.0125, wh = dv('wheels') !== 'off' ? 0.06 : 0, n = Math.round(clamp(+(dv('cloth') ?? 6), 0, 20));
  for (const s of [-1, 1]) { const x = s * (W / 2 - tr); own(new THREE.CylinderGeometry(tr, tr, H - wh - 0.03, 20).translate(x, wh + 0.03 + (H - wh - 0.03) / 2, cz), F); own(new RoundedBoxGeometry(0.04, 0.03, D, 2, 0.008).translate(x, wh + 0.015, cz), F); // an upright on its foot
    if (wh) for (const z of [-0.03, -D + 0.03]) { own(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 20).rotateZ(Math.PI / 2).translate(x, 0.025, z), mats.stemBlack); own(new THREE.BoxGeometry(0.03, wh - 0.025, 0.02).translate(x, 0.025 + (wh - 0.025) / 2, z), mats.trim); } }
  own(new THREE.CylinderGeometry(tr, tr, W, 20).rotateZ(Math.PI / 2).translate(0, H - tr, cz), F); // the rail
  own(new THREE.CylinderGeometry(tr * 0.8, tr * 0.8, W - 2 * tr, 16).rotateZ(Math.PI / 2).translate(0, wh + 0.12, cz), F); // the low bar
  if (!n) return;
  const cols = [0xe9e4da, 0x2f3a4a, 0x9a7b5c, 0x3f5a46, 0xc9ccd2, 0x7b2f35, 0x1f1f22, 0xd8c39b], wood = TOP_MAT.wood; let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const span = W - 0.14, ry = H - tr;
  for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : -span / 2 + (span * i) / (n - 1); if (n > 2 && span > 0.5 && Math.abs(x) < 0.15) continue; /* a space in the middle of the rail, where the hand goes */ const g = new THREE.Group(); g.position.set(x, ry, cz); g.rotation.y = Math.PI / 2; group.add(g); const m = meshIn(g), sw = Math.min(D * 0.95, 0.44), coat = rnd() < 0.3, L = coat ? 0.95 + rnd() * 0.15 : 0.65 + rnd() * 0.12;
    m(new THREE.TorusGeometry(0.02, 0.0018, 6, 20, Math.PI * 1.3).rotateZ(-Math.PI / 2).translate(0, tr - 0.0182, 0), mats.metal); m(new THREE.CylinderGeometry(0.0018, 0.0018, 0.034, 6).translate(0, -0.0405, 0), mats.metal); // the hook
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
    if (j === 0 && i === Math.floor((L.c - 1) / 2)) group.userData.ctrlPt = new V3(xr + hx, yb + hy + 0.008, fz + 0.018); // the hand on the top row's lever (the middle door)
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
    for (const e of [pts[0], pts[M]]) { own(new THREE.CylinderGeometry(0.011, 0.011, 0.05, 12).translate(e.x, 0.025, e.z), red); { const o = new V3(e.x, 0, e.z - cz).normalize().multiplyScalar(0.0135); own(new THREE.ConeGeometry(0.004, 0.03, 8).rotateX(Math.PI).translate(e.x + o.x, 0.01, e.z + o.z), red); } } // the red pole ends in their corner grommets, a peg tight against each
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
const loftBunkSit = () => S.source === 'box' && S.look === 'loft' && S.mode === 'use' && !carried() && S.place === 'floor' && S.posture === 'sit' && dv('ldesk') !== 'off' && (dv('lower') ?? 'desk') === 'bed'; // sitting on the lower bunk's edge, the feet on the floor
const loftDeskSit = () => loftDesk() && S.posture === 'sit' && S.A && S.A.seated;
const loftDeskFront = () => -S.d / 1000 + 0.04 + Math.min(0.62, S.d / 1000 - 0.08);

/* a clothing care cabinet (a steam closet): a tall cabinet, its whole front one door on a right hinge with a slim bar by the left edge; a dot display up the door;
   inside, a white liner, a moving hanger rail with clothes hung side-on (front to back), a vent grille at the floor, two water tanks below; a trouser press on the door's back */
function stylerGeo(group, W, D, H) {
  const own = meshIn(group), F = kit(group, mats.foam), dD = 0.045, zb = -dD, bd = D - dD, base = 0.05, t = 0.018, liner = mats.cup, dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 }), grey = new THREE.MeshStandardMaterial({ color: 0xb9bcc0, roughness: 0.45, metalness: 0.4 });
  for (const sx of [-1, 1]) F.box(t, H - base, bd, sx * (W / 2 - t / 2), base + (H - base) / 2, zb - bd / 2, 0, 0.004); // the sides
  F.box(W, t, bd, 0, H - t / 2, zb - bd / 2, 0, 0.004); F.box(W - 2 * t, 0.012, bd, 0, base + 0.006, zb - bd / 2); F.box(W - 2 * t, H - base - t, 0.012, 0, base + (H - base - t) / 2, zb - bd + 0.006); // top, floor, back
  own(new THREE.BoxGeometry(W - 0.03, base, bd - 0.04).translate(0, base / 2, zb - bd / 2), dark); // the plinth under the whole cabinet, set back a little all round
  const iw = W - 2 * t, y0 = base + 0.012, tankH = Math.min(0.3, H * 0.16), cy0 = y0 + tankH + 0.02, cy1 = H - t - 0.11, id = bd - 0.014;
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.002, cy1 - cy0, id).translate(sx * (iw / 2 - 0.001), (cy0 + cy1) / 2, zb - id / 2), liner); // the liner walls
  own(new THREE.BoxGeometry(iw, cy1 - cy0, 0.002).translate(0, (cy0 + cy1) / 2, zb - id + 0.001), liner); own(new THREE.BoxGeometry(iw, 0.002, id).translate(0, cy1, zb - id / 2), liner);
  own(new RoundedBoxGeometry(iw, 0.016, id, 2, 0.004).translate(0, cy0 - 0.008, zb - id / 2), liner); // the cavity's floor, over the tanks
  for (let i = 0; i < 7; i++) own(new THREE.BoxGeometry(iw * 0.6, 0.004, 0.002).translate(0, cy0 + 0.03 + i * 0.012, zb - id + 0.003), dark); // the steam vent grille in the back, low down
  own(new RoundedBoxGeometry(iw - 0.004, 0.012, id * 0.8, 2, 0.004).translate(0, cy0 + (cy1 - cy0) * 0.42, zb - id * 0.6 + 0.002), liner); // the shelf for knits, half way
  const tw = iw / 2 - 0.01, tk = new THREE.MeshPhysicalMaterial({ userData: { noGlass: true }, color: 0xdfe3e6, roughness: 0.25, transmission: 0.3, transparent: true, opacity: 0.85 }); // the two water tanks, fill and drain
  for (const sx of [-1, 1]) { const x = sx * (tw / 2 + 0.005); own(new RoundedBoxGeometry(tw, tankH - 0.01, id * 0.9, 3, 0.012).translate(x, y0 + tankH / 2, zb - id * 0.45 - 0.005), tk); own(new RoundedBoxGeometry(tw * 0.5, 0.018, 0.02, 2, 0.006).translate(x, y0 + tankH - 0.03, zb - 0.012), dark); own(new THREE.BoxGeometry(tw * 0.7, 0.012, 0.002).translate(x, y0 + tankH * 0.45, zb - 0.0045), sx < 0 ? new THREE.MeshStandardMaterial({ color: 0x4a90c8, roughness: 0.4 }) : grey); } // their grips and labels
  // the moving hanger rail along the depth, and the hangers on it, each across the width
  const ry = cy1 - 0.035, n = Math.max(3, Math.min(5, +(dv('hangers') ?? 3))), X = kit(group, grey);
  X.rod(new V3(0, ry, zb - 0.03), new V3(0, ry, zb - id + 0.03), 0.009); own(new RoundedBoxGeometry(0.05, 0.03, 0.06, 2, 0.008).translate(0, ry + 0.02, zb - id / 2), dark); // the rail, its motor box
  const cloth = ['#3b4a63', '#c9b79c', '#8d9196', '#6e5848', '#e8e6df'], show = dv('clothes') !== 'off';
  for (let i = 0; i < n; i++) { const z = zb - 0.06 - ((id - 0.12) * i) / Math.max(1, n - 1), hw = Math.min(iw - 0.04, 0.4), hy = ry - 0.045;
    const hg = kit(group, dark); hg.rod(new V3(0, ry - 0.008, z), new V3(0, hy, z), 0.0025); hg.rod(new V3(-hw / 2, hy - 0.05, z), new V3(0, hy, z), 0.006); hg.rod(new V3(hw / 2, hy - 0.05, z), new V3(0, hy, z), 0.006); // a hook, the shoulders
    if (show && i < n - 1) { const L = Math.min(0.75, (cy1 - cy0) * 0.62, hy - (cy0 + (cy1 - cy0) * 0.42) - 0.02), sh = new THREE.Shape(), a = Math.min(hw / 2 + 0.02, iw / 2 - 0.045), b = a * 0.8; // a shirt or coat hung on it, flat and side-on
      sh.moveTo(-0.05, 0); sh.lineTo(-a + 0.02, -0.05); sh.lineTo(-a - 0.03, -0.32); sh.lineTo(-a + 0.04, -0.34); sh.lineTo(-b + 0.02, -0.16); sh.lineTo(-b, -L); sh.lineTo(b, -L); sh.lineTo(b - 0.02, -0.16); sh.lineTo(a - 0.04, -0.34); sh.lineTo(a + 0.03, -0.32); sh.lineTo(a - 0.02, -0.05); sh.lineTo(0.05, 0); sh.quadraticCurveTo(0, -0.04, -0.05, 0);
      const cm = TOP_MAT.cloth.clone(); cm.color = new THREE.Color(cloth[i % cloth.length]); own(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }).translate(0, 0, -0.006).translate(0, hy + 0.004, z), cm); }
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
    group.userData.ctrlPt = new V3(0, py + (r + 0.003) * Math.sin(tilt), cz - (r + 0.003) * Math.cos(tilt)); group.userData.ctrlTilt = tilt - Math.PI / 2; // the key on the drum's top side
    od(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 24).rotateX(Math.PI / 2).translate(0, 0, -r - 0.001), dark); // the key itself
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
  } else if (st === 'cylT' || st === 'cyl') { // a fabric cylinder, tall or short: a light ring round its top, keys on the top face
    const R = Math.min(W, D) / 2, top = H - 0.012; own(new THREE.CylinderGeometry(R, R, top, 64).translate(0, top / 2, cz), fab);
    own(new THREE.CylinderGeometry(R, R, 0.012, 64).translate(0, top + 0.006, cz), st === 'cylT' ? dark : mats.trim);
    own(new THREE.TorusGeometry(R * 0.93, 0.0022, 6, 64).rotateX(Math.PI / 2).translate(0, H + 0.0003, cz), new THREE.MeshStandardMaterial({ color: 0x4fc3f7, emissive: 0x4fc3f7, emissiveIntensity: 0.9 })); // the light ring
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; own(new THREE.CircleGeometry(0.0045, 16).rotateX(-Math.PI / 2).translate(Math.cos(a) * R * 0.45, H + 0.0004, cz + Math.sin(a) * R * 0.45), dark); }
    group.userData.ctrlPt = new V3(0, H, cz);
  } else if (st === 'dome') { // a rounded drum in mesh fabric, a touch surface on its top
    const R = Math.min(W, D) / 2, pts = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; pts.push(new THREE.Vector2(R - R * 0.28 * (1 - Math.cos(a)), H * 0.72 + H * 0.28 * Math.sin(a) * 0.999)); } pts.unshift(new THREE.Vector2(R * 0.9, 0), new THREE.Vector2(R, H * 0.08)); pts.push(new THREE.Vector2(0, H));
    own(new THREE.LatheGeometry(pts, 64).translate(0, 0, cz), fab);
    own(new THREE.CircleGeometry(R * 0.4, 40).rotateX(-Math.PI / 2).translate(0, H - 0.0015, cz), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.3 })); // the touch top, lit
    group.userData.ctrlPt = new V3(0, H, cz);
  } else if (st === 'slant') { // a short cylinder, its top cut on a slant: hard plastic over a fabric base
    const R = Math.min(W, D) / 2, fh = H * 0.45, n = 64, g = new THREE.CylinderGeometry(R, R, 1, n, 1).translate(0, 0.5, 0), pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) { if (pa.getY(i) > 0.5) pa.setY(i, (H - fh) * (1 - 0.5 * (1 + pa.getZ(i) / R) / 2)); else pa.setY(i, 0); } g.computeVertexNormals(); own(g.translate(0, fh, cz), mats.trim);
    own(new THREE.CylinderGeometry(R * 1.002, R * 0.98, fh, n).translate(0, fh / 2, cz), fab);
    group.userData.ctrlPt = new V3(0, H - (H - fh) * 0.14, cz);
  } else {
    const R = Math.min(W, H) / 2, cy = R; own(new THREE.SphereGeometry(R, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.82).translate(0, cy, cz), fab); // the ball, fabric over the top
    own(new THREE.SphereGeometry(R * 0.99, 48, 12, 0, Math.PI * 2, Math.PI * 0.82, Math.PI * 0.18).translate(0, cy, cz), dark); // its flat foot
    own(new THREE.TorusGeometry(R * Math.sin(Math.PI * 0.82) * 0.96, 0.002, 6, 64).rotateX(Math.PI / 2).translate(0, cy + R * Math.cos(Math.PI * 0.82) + 0.002, cz), new THREE.MeshStandardMaterial({ color: 0x4fc3f7, emissive: 0x4fc3f7, emissiveIntensity: 0.9 })); // the light ring
    for (const sx of [-1, 1, 0]) own(new THREE.CircleGeometry(0.004, 16).rotateX(-Math.PI / 2).translate(sx * 0.013, 2 * R - 0.0004, cz), dark); // the keys on top
    group.userData.ctrlPt = new V3(0, 2 * R, cz);
  }
}

/* ---------- batch G: kitchen, desk and home things ---------- */
const gMats = () => ({ dark: new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.45 }), steel: new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.3, metalness: 0.8 }), glass: new THREE.MeshPhysicalMaterial({ color: 0x15181c, roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false }), black: new THREE.MeshPhysicalMaterial({ color: 0x101113, roughness: 0.12, clearcoat: 1 }), lit: new THREE.MeshStandardMaterial({ color: 0xff6a3d, emissive: 0xff5a2a, emissiveIntensity: 0.9 }), white: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.7 }), clear: new THREE.MeshPhysicalMaterial({ color: 0xf4f7f8, roughness: 0.08, transmission: 0.85, thickness: 0.004, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }) });
/* a digit readout on a canvas, for a display */
const lcdTex = (txt, w = 256, h = 96, col = '#ff6a3d') => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#0d0e10'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.font = `600 ${Math.round(h * 0.42)}px Inter, Pretendard, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; const ls = String(txt).split('\n'); ls.forEach((l, i) => g.fillText(l, w / 2, h * (ls.length === 1 ? 0.5 : 0.3 + 0.42 * i))); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t }); };
const knobAt = (own, m, x, y, z, r = 0.017, d = 0.02) => { own(new THREE.CylinderGeometry(r, r * 1.04, d, 32).rotateX(Math.PI / 2).translate(x, y, z + d / 2), m); own(new THREE.BoxGeometry(0.003, r * 1.2, 0.002).translate(x, y + r * 0.35, z + d + 0.001), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })); }; // a round knob with a line on it

/* an air fryer, basket type: a rounded body wider at the middle, a flat lid with fine rings, a control column on the front with a touch display, the basket below with a handle (pulled out when open) */
function airfryBGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D * 0.55, R = Math.min(W, D * 0.9) / 2, bh = H * 0.52, open = dv('basket') === 'open';
  const prof = [new THREE.Vector2(R * 0.82, 0), new THREE.Vector2(R * 0.97, H * 0.12), new THREE.Vector2(R, H * 0.45), new THREE.Vector2(R * 0.95, H * 0.8), new THREE.Vector2(R * 0.82, H * 0.95), new THREE.Vector2(R * 0.7, H), new THREE.Vector2(0, H)];
  const rk = clamp(0.62 * (S.rr ?? 60) / 60, 0.06, 1); // the corner slider shapes the shell itself: 0 a square box, 60 as modelled, 100 and up a round drum
  const body = rsqLathe(prof, rk, 16).scale(1, 1, (D * 0.8) / (2 * R)).translate(0, 0, cz); own(body, mats.foam); // the shell: a rounded square swelling at the middle
  for (let i = 1; i < 6; i++) own(new THREE.TorusGeometry(R * 0.66 * (i / 6), 0.0009, 4, 48).rotateX(Math.PI / 2).scale(1, 1, (D * 0.8) / (2 * R)).translate(0, H + 0.0006, cz), mats.trim); // the lid's fine rings
  const fz = cz + (D * 0.8) / 2 * 0.98, cw = W * 0.32, ch = H * 0.36, cy = bh + ch / 2 + 0.01; // the control column standing off the front
  own(new RoundedBoxGeometry(cw, ch, 0.045, 3, 0.014).translate(0, cy, fz - 0.005), mats.foam);
  own(new RoundedBoxGeometry(cw * 0.8, ch * 0.78, 0.004, 2, 0.006).translate(0, cy + 0.004, fz + 0.0175), M.black);
  own(new THREE.PlaneGeometry(cw * 0.6, ch * 0.28).translate(0, cy + ch * 0.18, fz + 0.0198), lcdTex('15 min\n180 °C', 256, 128, '#ffffff'));
  for (const [x, y] of [[-0.3, -0.05], [0.3, -0.05], [-0.3, -0.22], [0.3, -0.22], [0, -0.13]]) own(new THREE.TorusGeometry(0.004, 0.0006, 4, 20).translate(x * cw, cy + y * ch, fz + 0.02), M.white); // the touch keys
  const bk = new THREE.Group(); bk.position.z = open ? D * 0.38 : 0; group.add(bk); const ob = meshIn(bk); // the basket and its drawer front
  const bw = W * 0.8, bd = D * 0.62;
  ob(rsqLathe([new THREE.Vector2(bw / 2 * 0.95, 0.03), new THREE.Vector2(bw / 2, bh)], rk, 12).scale(1, 1, bd / bw).translate(0, 0, cz + 0.01), M.dark); // the drawer pan, dark inside
  ob(rsqLathe([new THREE.Vector2(0, 0.068), new THREE.Vector2(bw / 2 * 0.962, 0.068), new THREE.Vector2(bw / 2 * 0.962, 0.072), new THREE.Vector2(0, 0.072)], rk, 12).scale(1, 1, bd / bw).translate(0, 0, cz + 0.01), M.dark); // the grid plate, the pan's own shape, its edge resting on the pan's tapered wall
  const half = (t) => { const a = Math.abs(t), c = 1 - rk; return a <= c ? 1 : Math.sqrt(Math.max(0, 1 - ((a - c) / rk) ** 2)); }; // the plate's half width at a depth (as a share of its half depth)
  for (let i = -4; i <= 4; i++) { const w = bw * 0.8 * Math.min(1, half(i * 0.09 / 0.45) * 0.9 / 0.8); if (w > 0.01) ob(new THREE.BoxGeometry(w, 0.002, 0.004).translate(0, 0.073, cz + 0.01 + i * bd * 0.09), new THREE.MeshStandardMaterial({ color: 0x0b0b0c })); } // the grid's slots, inside the plate
  own(rsqLathe([new THREE.Vector2(R * 1.004, bh - 0.0018), new THREE.Vector2(R * 1.004, bh + 0.0018)], rk, 16).scale(1, 1, (D * 0.8) / (2 * R)).translate(0, 0, cz), M.dark); // the seam between the body and the drawer, the shell's own shape
  { const z0 = cz + 0.01 + bd / 2 - 0.006, z1 = fz - 0.003, y0 = bh * 0.3 - 0.015, y1 = bh * 0.85; ob(new RoundedBoxGeometry(0.08, y1 - y0, z1 - z0, 2, 0.004).translate(0, (y0 + y1) / 2, (z0 + z1) / 2), M.dark); } // the drawer's front wall, joining the pan to the face the handle stands on
  const hx = fz + 0.004; ob(new RoundedBoxGeometry(0.05, bh * 0.62, 0.022, 3, 0.009).translate(0, bh * 0.52, hx + 0.04), mats.foam); for (const y of [bh * 0.3, bh * 0.76]) ob(new RoundedBoxGeometry(0.044, 0.024, 0.05, 2, 0.008).translate(0, y, hx + 0.017), mats.foam); // the handle: a grip standing off the drawer front on two arms
  ob(new RoundedBoxGeometry(0.014, 0.022, 0.004, 2, 0.002).translate(0, bh * 0.8, hx + 0.052), M.dark); // the release button on top of the grip
  group.userData.ctrlPt = new V3(0, cy + 0.004 - ch * 0.13, fz + 0.022);
}
/* an air fryer oven: a box with a glass door that drops open, a row of knobs over it, racks and a wire basket of fries inside, vents in the sides */
function airfryOGeo(group, W, D, H, big = false) {
  const own = meshIn(group), F = kit(group, mats.foam), M = gMats(), cz = -D / 2, foot = 0.012, ph = big ? H * 0.12 : H * 0.17, open = dv('odoor') === 'open';
  for (const sx of [-1, 1]) for (const z of [-0.03, -D + 0.03]) own(new THREE.CylinderGeometry(0.008, 0.009, foot, 16).translate(sx * (W / 2 - 0.03), foot / 2, z), M.dark); // the feet
  const y0 = foot, ih = H - foot - ph - 0.02, iw = W * (big ? 0.84 : 0.8), id = D - 0.06, ix = big ? 0 : -W * 0.04;
  F.box(W, 0.012, D, 0, y0 + 0.006, cz); F.box(W, 0.012, D, 0, H - 0.006, cz, 0, 0.006); for (const sx of [-1, 1]) F.box(0.012, H - y0, D, sx * (W / 2 - 0.006), y0 + (H - y0) / 2, cz, 0, 0.004); F.box(W, H - y0, 0.012, 0, y0 + (H - y0) / 2, -D + 0.006); // the case
  const cav = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.6, metalness: 0.3 });
  own(new THREE.BoxGeometry(iw, ih, 0.004).translate(ix, y0 + 0.02 + ih / 2, -D + 0.014), cav); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.004, ih, id).translate(ix + sx * iw / 2, y0 + 0.02 + ih / 2, -D / 2), cav); own(new THREE.BoxGeometry(iw, 0.008, id).translate(ix, y0 + 0.016, -D / 2), cav); own(new THREE.BoxGeometry(iw, 0.004, id).translate(ix, y0 + 0.02 + ih, -D / 2), cav); // the cavity
  for (let i = 0; i < 4; i++) own(new THREE.BoxGeometry(iw * 0.7, 0.002, 0.012).translate(ix, y0 + 0.02 + ih - 0.003, -D * (0.25 + i * 0.15)), M.lit); // the heaters glowing
  const rack = (y) => { const X = kit(group, M.steel); X.rod(new V3(ix - iw / 2 - 0.002, y, -0.03), new V3(ix + iw / 2 + 0.002, y, -0.03), 0.002); X.rod(new V3(ix - iw / 2 - 0.002, y, -D + 0.03), new V3(ix + iw / 2 + 0.002, y, -D + 0.03), 0.002); /* the rails reach into the side walls: the rack rests on them */ for (let i = 0; i <= 9; i++) X.rod(new V3(ix - iw / 2 + 0.01 + (i * (iw - 0.02)) / 9, y, -0.03), new V3(ix - iw / 2 + 0.01 + (i * (iw - 0.02)) / 9, y, -D + 0.03), 0.0015); };
  rack(y0 + 0.02 + ih * 0.3); if (big) rack(y0 + 0.02 + ih * 0.62);
  if (!big) { const by = y0 + 0.02 + ih * 0.3 + 0.003, bw = iw * 0.86, bd = id * 0.8, X = kit(group, M.steel); for (let i = 0; i <= 8; i++) { X.rod(new V3(ix - bw / 2 + (i * bw) / 8, by, -D / 2 + bd / 2), new V3(ix - bw / 2 + (i * bw) / 8, by, -D / 2 - bd / 2), 0.0012); X.rod(new V3(ix - bw / 2, by, -D / 2 - bd / 2 + (i * bd) / 8), new V3(ix + bw / 2, by, -D / 2 - bd / 2 + (i * bd) / 8), 0.0012); } for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) X.rod(new V3(ix + ax * bw / 2, by + 0.03, -D / 2 + az * bd / 2), new V3(ix + bx * bw / 2, by + 0.03, -D / 2 + bz * bd / 2), 0.0015); for (let i = 0; i <= 4; i++) for (const sx of [-1, 1]) { X.rod(new V3(ix + sx * bw / 2, by, -D / 2 - bd / 2 + (i * bd) / 4), new V3(ix + sx * bw / 2, by + 0.03, -D / 2 - bd / 2 + (i * bd) / 4), 0.0012); X.rod(new V3(ix - bw / 2 + (i * bw) / 4, by, -D / 2 + sx * bd / 2), new V3(ix - bw / 2 + (i * bw) / 4, by + 0.03, -D / 2 + sx * bd / 2), 0.0012); } // the wire basket, its walls' uprights joining the floor to the rim
    const fry = new THREE.MeshStandardMaterial({ color: 0xd9a24a, roughness: 0.7 }); let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 26; i++) own(new THREE.BoxGeometry(0.009, 0.009, 0.06 + rnd() * 0.03).rotateY(rnd() * Math.PI).rotateX((rnd() - 0.5) * 0.4).translate(ix + (rnd() - 0.5) * bw * 0.8, by + 0.0058 + rnd() * 0.005, -D / 2 + (rnd() - 0.5) * bd * 0.7), fry); } // potatoes in it, lying on the basket's floor
  // the door: glass in a frame, a bar handle, dropping open on its bottom hinge
  const door = new THREE.Group(); door.position.set(0, y0 + 0.004, 0.002); door.rotation.x = open ? deg(88) : 0; group.add(door); const od = meshIn(door), dw = big ? W - 0.024 : W * 0.86 - 0.02, dx = big ? 0 : -W * 0.07, dh = ih + 0.03;
  od(new RoundedBoxGeometry(dw, dh, 0.012, 2, 0.004).translate(dx, dh / 2, 0.006), mats.foam); od(new THREE.BoxGeometry(dw - 0.04, dh - 0.05, 0.004).translate(dx, dh / 2 - 0.004, 0.0125), big ? M.black : M.glass);
  const X = kit(door, big ? M.steel : M.dark), hy = dh - 0.03; X.rod(new V3(dx - dw * 0.35, hy, 0.04), new V3(dx + dw * 0.35, hy, 0.04), 0.007); for (const sx of [-1, 1]) X.rod(new V3(dx + sx * dw * 0.33, hy, 0.012), new V3(dx + sx * dw * 0.33, hy, 0.04), 0.005);
  if (!open) group.userData.door = { g: door, max: deg(88), axis: 'x', sign: 1, hinge: new V3(0, y0 + 0.004, 0.002), auto: true };
  // the controls: a band over the door (oven) or a column at its right (fryer oven)
  if (big) { const py = H - ph / 2; own(new THREE.BoxGeometry(W - 0.02, ph - 0.012, 0.004).translate(0, py, 0.002), M.black); for (const x of [-0.36, -0.22, 0.22, 0.36]) knobAt(own, M.steel, x * W, py, 0.004, 0.019, 0.022); own(new THREE.PlaneGeometry(0.12, 0.04).translate(0, py, 0.0045), lcdTex('180°  0:45')); group.userData.ctrlPt = new V3(0.22 * W, py, 0.03); }
  else { const px = W / 2 - W * 0.07, cw = W * 0.12; own(new THREE.BoxGeometry(cw, H - y0 - 0.02, 0.004).translate(px, y0 + (H - y0) / 2, 0.002), mats.foam); { const yt = y0 + 0.004 + dh, x0 = -W / 2, x1 = px - cw / 2; if (H - yt > 0.002) own(new THREE.BoxGeometry(x1 - x0, H - yt, 0.012).translate((x0 + x1) / 2, (yt + H) / 2, -0.006), mats.foam); } // the front over the door, closing the case
    for (let i = 0; i < 4; i++) knobAt(own, M.steel, px, H - 0.06 - i * (H - 0.1) / 4.2, 0.004, 0.016, 0.02); own(new THREE.CircleGeometry(0.003, 12).translate(px, 0.05, 0.005), M.lit); group.userData.ctrlPt = new V3(px, H - 0.06, 0.026);
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) own(new THREE.BoxGeometry(0.002, 0.004, D * 0.3).translate(sx * (W / 2 + 0.0008), H * 0.7 - i * 0.012, -D * 0.25), M.dark); }
}
function ovenGeo(group, W, D, H) { airfryOGeo(group, W, D, H, true); }
/* a desktop tower: a case with a tinted glass side, fans lit in the front behind a mesh, a graphics card and a cooler inside, ports and a power button on top */
function pctowerGeo(group, W, D, H) {
  const own = meshIn(group), F = kit(group, mats.foam), M = gMats(), cz = -D / 2, ft = 0.015;
  for (const sx of [-1, 1]) for (const z of [-0.04, -D + 0.04]) own(new RoundedBoxGeometry(0.03, ft, 0.05, 2, 0.004).translate(sx * (W / 2 - 0.025), ft / 2, z), M.dark);
  const y0 = ft, ch = H - ft; F.box(W, 0.01, D, 0, H - 0.005, cz, 0, 0.004); F.box(W, 0.01, D, 0, y0 + 0.005, cz); F.box(0.01, ch, D, -W / 2 + 0.005, y0 + ch / 2, cz, 0, 0.003); F.box(W, ch, 0.01, 0, y0 + ch / 2, -D + 0.005); // top, floor, the solid side, back
  F.box(W, ch, 0.016, 0, y0 + ch / 2, -0.008, 0, 0.004); own(new THREE.BoxGeometry(W - 0.03, ch - 0.06, 0.002).translate(0, y0 + ch / 2, 0.0005), mats.foam); // the front, its mesh panel in the product colour
  const fan = (x, y, z, r, axis) => { const g = new THREE.Group(); g.position.set(x, y, z); if (axis === 'x') g.rotation.y = Math.PI / 2; group.add(g); const m = meshIn(g); m(new THREE.TorusGeometry(r, 0.004, 8, 40), new THREE.MeshStandardMaterial({ color: 0x9d7dff, emissive: 0x7d5cff, emissiveIntensity: 1 })); m(new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.012, 24).rotateX(Math.PI / 2), M.dark); for (let i = 0; i < 7; i++) m(new THREE.BoxGeometry(r * 0.7, 0.012, 0.003).translate(r * 0.5, 0, 0).rotateZ((i * Math.PI * 2) / 7 + 0.3), M.dark); };
  for (let i = 0; i < 3; i++) fan(0, y0 + ch * (0.22 + i * 0.27), -0.0205, Math.min(W, 0.14) * 0.42, 'z'); fan(0, H - 0.1, -D + 0.017, 0.05, 'z'); // the front fans, one at the back
  own(new THREE.BoxGeometry(0.004, ch - 0.06, D - 0.1).translate(-W / 2 + 0.03, y0 + ch / 2, cz), new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.7 })); // the motherboard tray
  own(new RoundedBoxGeometry(0.05, 0.13, D * 0.55, 2, 0.006).translate(-W / 2 + 0.057, y0 + ch * 0.42, -D * 0.5), M.dark); own(new THREE.BoxGeometry(0.004, 0.006, D * 0.5).translate(-W / 2 + 0.083, y0 + ch * 0.42, -D * 0.5), new THREE.MeshStandardMaterial({ color: 0x9d7dff, emissive: 0x7d5cff, emissiveIntensity: 0.6 })); // the graphics card, its light strip
  own(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 32).rotateZ(Math.PI / 2).translate(-W / 2 + 0.057, H - ch * 0.3, -D * 0.55), M.steel); own(new THREE.TorusGeometry(0.036, 0.003, 6, 32).rotateY(Math.PI / 2).translate(-W / 2 + 0.083, H - ch * 0.3, -D * 0.55), new THREE.MeshStandardMaterial({ color: 0x9d7dff, emissive: 0x7d5cff, emissiveIntensity: 1 })); // the cooler
  for (let i = 0; i < 2; i++) own(new THREE.BoxGeometry(0.006, 0.06, 0.12).translate(-W / 2 + 0.035 + i * 0.006, H - ch * 0.3, -D * 0.3), M.dark); // memory sticks
  own(new THREE.BoxGeometry(W - 0.02, ch * 0.16, D - 0.03).translate(0, y0 + ch * 0.08, cz), new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.7 })); // the power supply shroud
  own(new THREE.BoxGeometry(0.004, ch - 0.02, D - 0.03).translate(W / 2 - 0.004, y0 + ch / 2, cz), M.glass); // the tinted glass side
  own(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 24).translate(W * 0.2, H + 0.002, -0.05), M.dark); own(new THREE.TorusGeometry(0.008, 0.0012, 6, 24).rotateX(Math.PI / 2).translate(W * 0.2, H + 0.004, -0.05), M.white); // the power button
  for (let i = 0; i < 2; i++) own(new THREE.BoxGeometry(0.012, 0.002, 0.005).translate(-W * 0.1 + i * 0.02, H + 0.001, -0.05), M.dark); own(new THREE.CylinderGeometry(0.003, 0.003, 0.002, 12).translate(-W * 0.1 + 0.045, H + 0.001, -0.05), M.dark); // USB ports, the headphone jack
  group.userData.ctrlPt = new V3(W * 0.2, H + 0.004, -0.05);
}
/* a stand mixer: a base with the bowl on a plate, a column, a tilting head over it with the beater down into the bowl, a speed lever, a hub on the front */
function mixerGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, bh = H * 0.1, up = dv('mhead') === 'up';
  own(new RoundedBoxGeometry(W * 0.75, bh, D * 0.95, 3, Math.min(0.012, bh * 0.3)).translate(0, bh / 2, cz), mats.foam); // the base
  const hr = H * 0.32, colZ = -D + D * 0.12, colD = D * 0.28, colH = H - hr - bh + 0.02; own(new RoundedBoxGeometry(W * 0.5, colH, colD, 4, Math.min(0.022, W * 0.1)).translate(0, bh + colH / 2 - 0.01, colZ + D * 0.08), mats.foam); // the column at the back
  const br = Math.min(W * 0.42, D * 0.32), bz = colZ + D * 0.08 + colD / 2 + br * 1.03 + 0.006, bwH = H * 0.42; // the bowl clear of the column's front
  own(new THREE.CylinderGeometry(br * 0.55, br * 0.5, 0.012, 32).translate(0, bh + 0.006, bz), M.steel); // the bowl plate
  const bowl = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(br * 0.5, 0), new THREE.Vector2(br * 0.86, bwH * 0.35), new THREE.Vector2(br, bwH * 0.9), new THREE.Vector2(br * 1.02, bwH), new THREE.Vector2(br * 0.99, bwH), new THREE.Vector2(br * 0.97, bwH * 0.9), new THREE.Vector2(br * 0.84, bwH * 0.36), new THREE.Vector2(br * 0.48, 0.004), new THREE.Vector2(0, 0.004)], 56).translate(0, bh + 0.012, bz); own(bowl, M.steel); // the steel bowl
  const hg = kit(group, M.steel); hg.rod(new V3(br * 0.96, bh + 0.012 + bwH * 0.75, bz), new V3(br * 1.3, bh + 0.012 + bwH * 0.7, bz), 0.005); hg.rod(new V3(br * 1.3, bh + 0.012 + bwH * 0.7, bz), new V3(br * 1.18, bh + 0.012 + bwH * 0.25, bz), 0.005); hg.rod(new V3(br * 1.18, bh + 0.012 + bwH * 0.25, bz), new V3(br * 0.85, bh + 0.012 + bwH * 0.3, bz), 0.005); // its handle
  const hy = H - hr, head = new THREE.Group(); head.position.set(0, hy, colZ + D * 0.08); head.rotation.x = up ? -deg(55) : 0; group.add(head); const oh = meshIn(head); // the head, hinged at the column's top
  const hl = D * 0.74; oh(new RoundedBoxGeometry(W * 0.56, hr * 1.0, hl, 5, hr * 0.3).translate(0, hr * 0.5 - 0.005, hl / 2 - D * 0.1), mats.foam);
  oh(new THREE.CylinderGeometry(hr * 0.36, hr * 0.4, 0.016, 32).rotateX(Math.PI / 2).translate(0, hr * 0.5, hl - D * 0.1 + 0.006), M.steel); // the front hub cover
   // a trim band round it
  const sx = bz - (colZ + D * 0.08); oh(new THREE.CylinderGeometry(0.012, 0.016, 0.03, 20).translate(0, -0.012, sx), M.steel); // the beater shaft
  const beat = new THREE.Shape(); beat.moveTo(-br * 0.42, 0); beat.quadraticCurveTo(-br * 0.5, -bwH * 0.5, 0, -bwH * 0.72); beat.quadraticCurveTo(br * 0.5, -bwH * 0.5, br * 0.42, 0); beat.lineTo(br * 0.3, 0); beat.quadraticCurveTo(br * 0.35, -bwH * 0.45, 0, -bwH * 0.6); beat.quadraticCurveTo(-br * 0.35, -bwH * 0.45, -br * 0.3, 0); beat.closePath();
  oh(new THREE.ExtrudeGeometry(beat, { depth: 0.008, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2 }).translate(0, -0.024, sx - 0.004), M.beat ||= new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.35 })); oh(new THREE.BoxGeometry(br * 0.84, 0.012, 0.012).translate(0, -0.024, sx), M.beat); // the flat beater, white coated, its top bar on the shaft
  own(new RoundedBoxGeometry(0.012, 0.012, 0.05, 2, 0.004).rotateX(-0.3).translate(W * 0.25, bh + colH * 0.75, colZ + D * 0.1), M.steel); // the speed lever on the side
  group.userData.ctrlPt = new V3(W * 0.25 + 0.006, bh + colH * 0.75, colZ + D * 0.12);
}
/* a hair iron: flat plates on two arms (straightener) or a barrel with a clamp (curler); a cord off its end */
function hairironGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), curl = (S.style || 'flat') === 'curl', cz = -D / 2, gl = H * 0.42, plate = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.25, metalness: 0.6 });
  if (!curl) { const aw = W * 0.9, ad = D * 0.42;
    for (const s of [-1, 1]) { own(new RoundedBoxGeometry(aw, H - 0.01, ad, 4, Math.min(aw, ad) * 0.45).translate(0, (H - 0.01) / 2 + 0.01, cz + s * (ad / 2 + 0.001)), mats.foam); own(new THREE.BoxGeometry(aw * 0.82, H - gl - 0.02, 0.003).translate(0, gl + (H - gl - 0.02) / 2 + 0.01, cz + s * 0.0016), plate); } // the two arms, the plates facing
    own(new THREE.CylinderGeometry(aw * 0.45, aw * 0.4, 0.016, 24).translate(0, 0.008, cz), M.dark); own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.002, 16).rotateX(Math.PI / 2).translate(0, gl * 0.55, cz + ad + 0.001), M.lit); // the swivel cord end, the power light
    own(new RoundedBoxGeometry(aw * 0.6, 0.02, 0.003, 2, 0.001).translate(0, gl * 0.75, cz + ad + 0.0015), M.dark);
  } else { const r = Math.min(W, D) * 0.28; own(new RoundedBoxGeometry(W * 0.9, gl, D * 0.9, 4, Math.min(W, D) * 0.42).translate(0, gl / 2 + 0.012, cz), mats.foam); // the handle
    own(new THREE.CylinderGeometry(r, r, H - gl - 0.03, 32).translate(0, gl + (H - gl - 0.03) / 2 + 0.012, cz), plate); own(new THREE.SphereGeometry(r * 1.1, 20, 12).translate(0, H - 0.012, cz), M.dark); // the barrel, its cool tip
    const cl = new THREE.Group(); cl.position.set(0, gl + 0.012, cz); group.add(cl); meshIn(cl)(new THREE.CylinderGeometry(r * 1.15, r * 1.15, H - gl - 0.05, 24, 1, true, -Math.PI * 0.45, Math.PI * 0.9).translate(0, (H - gl - 0.05) / 2 + 0.006, 0).rotateY(Math.PI), mats.foam); meshIn(cl)(new RoundedBoxGeometry(0.012, 0.05, 0.01, 2, 0.004).translate(0, -0.02, r * 1.4), mats.foam); // the clamp, its lever
    own(new THREE.CylinderGeometry(W * 0.36, W * 0.3, 0.014, 24).translate(0, 0.007, cz), M.dark); }
}
/* a tape dispenser: a heavy rounded base, a roll on its hub, the toothed blade at the front */
function tapeGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, s = new THREE.Shape(), L = D, hh = H - Math.min(H * 0.38, D * 0.28) * 0.72; // the cheeks rise past the roll's axle, so it sits held between them
  s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, hh * 0.45); s.quadraticCurveTo(L / 2 - 0.01, hh * 0.62, L / 2 - 0.035, hh * 0.6); s.lineTo(-L / 2 + 0.06, hh); s.quadraticCurveTo(-L / 2, hh, -L / 2, hh * 0.7); s.closePath(); // the side profile: low at the front, up at the back for the roll
  const bv = Math.min(0.004, W * 0.08), ex = (d) => new THREE.ExtrudeGeometry(s, { depth: d - 2 * bv, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 3, curveSegments: 12 }).translate(0, 0, -(d - 2 * bv) / 2).rotateY(-Math.PI / 2);
  { const twq = Math.min(+dv('tw') / 1000, W - 0.012), cw = (W - twq) / 2; for (const sx of [-1, 1]) own(ex(cw).translate(sx * (W / 2 - cw / 2), 0, cz), mats.foam); // the two cheeks either side of the roll
    const b = new THREE.Shape(); b.moveTo(-L / 2, 0); b.lineTo(L / 2, 0); b.lineTo(L / 2, hh * 0.45); b.quadraticCurveTo(L / 2 - 0.01, hh * 0.62, L / 2 - 0.035, hh * 0.6); b.lineTo(-L / 2 + 0.02, hh * 0.32); b.lineTo(-L / 2, hh * 0.3); b.closePath(); own(new THREE.ExtrudeGeometry(b, { depth: twq + 0.001, bevelEnabled: false }).translate(0, 0, -(twq + 0.001) / 2).rotateY(-Math.PI / 2).translate(0, 0, cz), mats.foam); } // the low floor between them, up to the blade
  const tr = Math.min(H * 0.38, D * 0.28), ty = H - tr, tz = cz - L * 0.12, tw = Math.min(+dv('tw') / 1000, W - 0.012);
  own(new THREE.CylinderGeometry(tr, tr, tw, 48).rotateZ(Math.PI / 2).translate(0, ty, tz), new THREE.MeshPhysicalMaterial({ userData: { noGlass: true }, color: 0xf0e6c8, roughness: 0.2, transmission: 0.4, transparent: true, opacity: 0.85 })); own(new THREE.CylinderGeometry(tr * 0.55, tr * 0.55, tw + 0.001, 40).rotateZ(Math.PI / 2).translate(0, ty, tz), new THREE.MeshStandardMaterial({ color: 0xc9a06a, roughness: 0.9 })); // the tape, its card core
  for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(tr * 0.3, tr * 0.3, 0.004, 24).rotateZ(Math.PI / 2).translate(sx * (tw / 2 + 0.003), ty, tz), mats.foam); // the hub's cheeks
  const bz = cz + L / 2 - 0.02, by = hh * 0.58; own(new THREE.BoxGeometry(tw + 0.012, 0.012, 0.002).translate(0, by, bz + 0.006), M.steel); for (let i = 0; i < 9; i++) own(new THREE.ConeGeometry(0.0012, 0.003, 4).translate(-(tw + 0.012) / 2 + (i + 0.5) * (tw + 0.012) / 9, by + 0.0075, bz + 0.006), M.steel); // the blade, toothed
  const k = new THREE.CatmullRomCurve3([new V3(0, ty - tr, tz), new V3(0, by + 0.002, bz - 0.04), new V3(0, by + 0.004, bz + 0.004)]); own(new THREE.TubeGeometry(k, 16, 0.0006, 3).scale(tw / 0.0012, 1, 1), new THREE.MeshPhysicalMaterial({ color: 0xf6efd8, transparent: true, opacity: 0.6 })); // the tape run out to the blade
  group.userData.ctrlPt = new V3(0, by + 0.006, bz + 0.004);
}
/* scissors lying flat: two steel blades crossed at a screw, the handles' loops in the product's colour */
function scissorsGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, bl = D * 0.55, t = 0.0025, py = H - 0.004, open = deg(+(dv('sopen') ?? 12));
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(0, s > 0 ? py : py - t - 0.0005, cz + D * 0.05); g.rotation.y = s * open / 2; group.add(g); const m = meshIn(g);
    const b = new THREE.Shape(); b.moveTo(0, -0.006); b.lineTo(bl, -0.0005 * s); b.quadraticCurveTo(bl + 0.004, 0, bl, 0.002 * s); b.lineTo(0, 0.008 * s + (s < 0 ? 0 : 0)); b.lineTo(-0.012, 0.004); b.closePath();
    m(new THREE.ExtrudeGeometry(b, { depth: t, bevelEnabled: false }).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(0, t, 0), M.steel); // the blade, toward −z
    const lp = new THREE.Shape(), lw = W * 0.42, ll = D * 0.32; lp.absellipse(0, 0, lw / 2, ll / 2, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absellipse(0, 0, lw / 2 - 0.006, ll / 2 - 0.007, 0, Math.PI * 2, true); lp.holes.push(hole);
    m(new THREE.ExtrudeGeometry(lp, { depth: 0.008, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2 }).rotateX(-Math.PI / 2).translate(s * lw * 0.42, -0.004, ll / 2 + 0.018), mats.foam); m(new THREE.BoxGeometry(0.008, 0.007, 0.024).translate(s * 0.006, -0.0035, 0.012), mats.foam); } // the loop handle and its neck
  own(new THREE.CylinderGeometry(0.0035, 0.0035, 2 * t + 0.002, 16).translate(0, py - t / 2, cz + D * 0.05), M.steel); // the screw
}
/* an airtight food box: a clear tub, a lid with a seal, four clips folded down over its sides */
function lockboxGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, lh = Math.min(0.016, H * 0.2), bh = H - lh, k = Math.min(W, D) * 0.12;
  own(new RoundedBoxGeometry(W * 0.94, bh, D * 0.94, 4, k).translate(0, bh / 2, cz), M.clear); // the tub
  own(new RoundedBoxGeometry(W * 0.9, bh * 0.92, D * 0.9, 4, k * 0.9).translate(0, bh * 0.92 / 2 + 0.003, cz), new THREE.MeshPhysicalMaterial({ color: 0xf8fafb, roughness: 0.1, transmission: 0.9, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.BackSide })); // its inside, seen through
  own(new RoundedBoxGeometry(W, lh, D, 4, k).translate(0, bh + lh / 2, cz), M.clear); own(new RoundedBoxGeometry(W * 0.9, 0.003, D * 0.9, 3, k).translate(0, bh + 0.0015, cz), new THREE.MeshStandardMaterial({ color: 0xdedede, roughness: 0.8 })); // the lid, its seal
  const cw = (side) => Math.min(side * 0.45, 0.07), chh = Math.min(0.03, H * 0.42);
  for (const [x, z, w, rot] of [[0, 0.001, cw(W), 0], [0, -D - 0.001, cw(W), Math.PI], [W / 2 + 0.001, cz, cw(D), Math.PI / 2], [-W / 2 - 0.001, cz, cw(D), -Math.PI / 2]]) { const g = new THREE.Group(); g.position.set(x, bh + lh, z); g.rotation.y = rot; group.add(g); const m = meshIn(g); m(new RoundedBoxGeometry(w, chh, 0.004, 2, 0.0015).translate(0, -chh / 2 + 0.004, 0.002), mats.foam); m(new RoundedBoxGeometry(w, 0.004, 0.008, 2, 0.0015).translate(0, 0.002, -0.002), mats.foam); } // the four clips, in the product's colour
}
/* a portable induction plate: a thin slab with a glass top, one or two zones (guide lines), a band at the front with a display and a knob per zone */
function inductGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, n = W > 0.45 ? 2 : 1, round = n === 1 && dv('pform') === 'round', bd = Math.min(0.04, D * 0.12), top = new THREE.MeshPhysicalMaterial({ color: 0xe9e9e6, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
  if (round) { own(new THREE.CylinderGeometry(W / 2, W / 2 * 0.98, H - 0.006, 64).translate(0, (H - 0.006) / 2, cz), mats.foam); own(new THREE.CylinderGeometry(W / 2 - 0.01, W / 2 - 0.01, 0.006, 64).translate(0, H - 0.003, cz), top); own(new THREE.TorusGeometry(W * 0.3, 0.0008, 4, 64).rotateX(Math.PI / 2).translate(0, H + 0.0002, cz), new THREE.MeshStandardMaterial({ color: 0xbdbdb8 }));
    knobAt(own, new THREE.MeshStandardMaterial({ color: 0xe0a07a, roughness: 0.3, metalness: 0.7 }), 0, (H - 0.006) / 2, 0.0, Math.min(0.014, (H - 0.006) * 0.42), 0.012); group.userData.ctrlPt = new V3(0, (H - 0.006) / 2, 0.012); return; }
  own(new RoundedBoxGeometry(W, H - 0.004, D, 3, 0.008).translate(0, (H - 0.004) / 2, cz), mats.foam); // the slab
  own(new RoundedBoxGeometry(W - 0.016, 0.005, D - bd - 0.012, 2, 0.01).translate(0, H - 0.0025, cz - bd / 2 + 0.002), top); // the glass, the band left in front
  for (let i = 0; i < n; i++) { const zx = n === 1 ? 0 : (i ? 1 : -1) * W / 4; own(new THREE.BoxGeometry(Math.min(0.17, W / n * 0.55), 0.0004, 0.0012).translate(zx, H + 0.0002, cz - bd / 2), new THREE.MeshStandardMaterial({ color: 0xc4c4bf })); // the zone's guide line
    const kx = zx + (n === 1 ? W * 0.3 : W * 0.12); knobAt(own, new THREE.MeshStandardMaterial({ color: 0xe0a07a, roughness: 0.3, metalness: 0.7 }), kx, (H - 0.004) / 2, 0, Math.min(0.012, (H - 0.004) * 0.42), 0.01);
    own(new THREE.PlaneGeometry(0.018, 0.012).translate(kx - 0.04, (H - 0.004) / 2, 0.0005), lcdTex(String(4 + i), 64, 48, '#ffffff')); if (i === n - 1) group.userData.ctrlPt = new V3(kx, (H - 0.004) / 2, 0.011); }
  own(new THREE.TorusGeometry(0.004, 0.0006, 4, 16).translate(-W * 0.12, (H - 0.004) / 2, 0.0006), new THREE.MeshStandardMaterial({ color: 0x9a9a95 })); // the power key
}
/* a cutting board: a rounded slab (wood with its grain, or plastic in the product's colour), a juice groove round the top, a hole to hang it */
function boardGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, wood = dv('bmat') === 'wood', m = wood ? TOP_MAT.wood : mats.foam, s = new THREE.Shape(), r = Math.min(W, D) * 0.1, hw = W / 2, hd = D / 2;
  s.moveTo(-hw + r, -hd); s.lineTo(hw - r, -hd); s.quadraticCurveTo(hw, -hd, hw, -hd + r); s.lineTo(hw, hd - r); s.quadraticCurveTo(hw, hd, hw - r, hd); s.lineTo(-hw + r, hd); s.quadraticCurveTo(-hw, hd, -hw, hd - r); s.lineTo(-hw, -hd + r); s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  if (dv('bhole') !== 'off') { const h = new THREE.Path(); h.absellipse(hw - Math.min(0.045, W * 0.12), 0, 0.012, 0.02, 0, Math.PI * 2, true); s.holes.push(h); } // the hanging hole near the right end
  own(new THREE.ExtrudeGeometry(s, { depth: H - 0.004, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, 0.002, cz), m);
  const g = 0.018; for (const [w, d, x, z] of [[W - 2 * g - 0.04, 0.004, 0, cz - hd + g], [W - 2 * g - 0.04, 0.004, 0, cz + hd - g]]) own(new THREE.BoxGeometry(w, 0.0012, d).translate(x, H + 0.0001, z), new THREE.MeshStandardMaterial({ color: wood ? 0x7a5634 : 0x000000, transparent: true, opacity: wood ? 0.6 : 0.18 })); for (const x of [-hw + g, hw - g - (dv('bhole') !== 'off' ? 0.06 : 0)]) own(new THREE.BoxGeometry(0.004, 0.0012, D - 2 * g).translate(x, H + 0.0001, cz), new THREE.MeshStandardMaterial({ color: wood ? 0x7a5634 : 0x000000, transparent: true, opacity: wood ? 0.6 : 0.18 })); // the juice groove
}
/* a bed table: a top that tilts up on a stay, a fixed side tray with a cup hole, U legs that fold */
function bedtableGeo(group, W, D, H) {
  const n0 = group.children.length; bedtableGeo0(group, W, D, H); if (!btIn()) return;
  for (const c of group.children.slice(n0)) c.position.y += BT_MT; // in use: the table stands on the mattress, over the sitter's thighs
  btBed(group, 1.1);
}
function btBed(group, bw) { // the bed the person sits up in (not the product): a mattress on a base, a headboard, a pillow behind the back
  const own = meshIn(group), mat = new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.9 }), frame = new THREE.MeshStandardMaterial({ color: 0xcfcac1, roughness: 0.7 }), z0 = BT_HIP + 0.086 - 0.08 * Math.max(0, 1.62 - (S.A ? S.A.H : 1.62)), z1 = BT_HIP - 1.485, mt = 0.2, zh = z0 + 0.258; // z0 the pillow's front face at the mattress, right against the sitter's back; zh the headboard's face, the leaning pillow's top just touching it
  own(new RoundedBoxGeometry(bw, mt, zh - z1 - 0.01, 3, 0.04).translate(0, BT_MT - mt / 2, (zh + z1) / 2 - 0.005), mat); // the mattress, the sitter's bed (not the product)
  own(new RoundedBoxGeometry(bw + 0.04, 0.12, zh - z1, 2, 0.01).translate(0, BT_MT - mt - 0.06, (zh + z1) / 2), frame); for (const sx of [-1, 1]) for (const z of [zh - 0.06, z1 + 0.06]) own(new THREE.BoxGeometry(0.06, BT_MT - mt - 0.12, 0.06).translate(sx * (bw / 2 - 0.02), (BT_MT - mt - 0.12) / 2, z), frame); // its base on four legs
  own(new RoundedBoxGeometry(bw + 0.04, 0.9, 0.05, 2, 0.015).translate(0, 0.45, zh + 0.025), frame); // the headboard
  const pg = new THREE.Group(); pg.position.set(0, BT_MT, z0); pg.rotation.x = BT_LEAN; group.add(pg); meshIn(pg)(new RoundedBoxGeometry(0.62, 0.5, 0.14, 4, 0.06).translate(0, 0.25, 0.07), mat); // a pillow propped against it, behind the back
}
const BT_MT = 0.5, BT_HIP = 0.14, BT_LEAN = deg(14); // the mattress top (m), the hips' place in front of the table's front edge, the back's lean onto the pillow
const btIn = () => S.source === 'box' && (S.look === 'bedtable' || S.look === 'overbed') && S.mode === 'use' && !carried() && S.place === 'floor';
/* an overbed table: a top across the bed on telescoping posts, each on a caster base (span), or on one post at the bed's side with its base reaching in under the bed (C) */
function overbedGeo(group, W, D, H) {
  if (btIn()) btBed(group, dv('obtype') === 'c' ? 1.0 : Math.min(1.0, W - 0.16));
  const own = meshIn(group), M = gMats(), cz = -D / 2, F = kit(group, mats.foam), c = dv('obtype') === 'c', tT = 0.025, mid = H * 0.58; group.userData.palmPt = new V3(Math.min(0.17, W / 2 - 0.1), H, -Math.min(0.16, D / 2)); // where a hand rests on the top
  own(new RoundedBoxGeometry(W, tT, D, 3, 0.01).translate(0, H - tT / 2, cz), mats.foam); own(new RoundedBoxGeometry(W - 0.02, 0.014, 0.014, 2, 0.006).translate(0, H + 0.006, -D + 0.012), mats.foam); // the top, a lip along its far edge
  const post = (x) => { own(new RoundedBoxGeometry(0.05, mid - 0.06, 0.04, 2, 0.006).translate(x, 0.06 + (mid - 0.06) / 2, cz), mats.foam); own(new THREE.BoxGeometry(0.036, H - tT - mid + 0.02, 0.028).translate(x, mid - 0.02 + (H - tT - mid + 0.02) / 2, cz), M.steel); own(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 16).rotateZ(Math.PI / 2).translate(x + Math.sign(x) * 0.035, mid - 0.03, cz), M.dark); own(new RoundedBoxGeometry(0.07, 0.03, 0.12, 2, 0.006).translate(x, H - tT - 0.015, cz), mats.foam); }; // an outer tube, the inner one sliding out of it, its height knob, the bracket under the top
  const caster = (x, z) => { own(new THREE.BoxGeometry(0.02, 0.03, 0.02).translate(x, 0.045, z), M.dark); own(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 18).rotateZ(Math.PI / 2).translate(x, 0.025, z), M.dark); };
  if (!c) { for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.035); post(x); F.box(0.05, 0.035, D + 0.06, x, 0.075, cz, 0, 0.006); for (const z of [0.01, -D - 0.01]) caster(x, z); } } // a post at each end, each on its own foot (the bed runs between them)
  else { const x = W / 2 - 0.04, x1 = -W / 2 + 0.12; post(x); for (const z of [-0.04, -D + 0.04]) { F.box(x - x1, 0.03, 0.04, (x + x1) / 2, 0.072, z, 0, 0.006); caster(x1, z); caster(x, z); } F.box(0.05, 0.03, D - 0.04, x, 0.072, cz); } // one post at the side, its two feet reaching in under the bed
}
/* a floor desk: a low top on four legs or two panel legs, for sitting on the floor */
function floordeskGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, tT = 0.025, wood = dv('fdmat') === 'wood', m = wood ? TOP_MAT.wood : mats.foam;
  own(new RoundedBoxGeometry(W, tT, D, 3, 0.008).translate(0, H - tT / 2, cz), m); // the top
  if (dv('fdleg') === 'panel') { for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.025, H - tT, D - 0.06, 2, 0.006).translate(sx * (W / 2 - 0.05), (H - tT) / 2, cz), m); own(new RoundedBoxGeometry(W - 0.12, 0.08, 0.018, 2, 0.005).translate(0, H - tT - 0.04, -D + 0.05), m); } // two panel legs, a modesty rail behind
  else { for (const sx of [-1, 1]) for (const z of [-0.05, -D + 0.05]) own(new THREE.CylinderGeometry(0.018, 0.014, H - tT, 16).translate(sx * (W / 2 - 0.05), (H - tT) / 2, z), m); own(new RoundedBoxGeometry(W - 0.1, 0.04, D - 0.1, 2, 0.006).translate(0, H - tT - 0.02, cz), m); } // four legs under an apron
  if (fdIn() && dv('fdcush') !== 'off') own(new RoundedBoxGeometry(0.5, FD_CUSH, 0.5, 3, 0.025).translate(0, FD_CUSH / 2, FD_HIP - 0.07), new THREE.MeshStandardMaterial({ color: 0xe9e5dc, roughness: 0.95 })); // the floor cushion they sit on (not the product)
}
/* cross-legged on the floor: each thigh out to its side and forward, the knee low; the shin back in under the other leg, the ankle near the middle
   (the left one in front of and a little over the right); the feet turned in along the shins */
function crossLegs(A, P) {
  const fl = crossFloor(), T = A.thigh, Sh = A.shank;
  P.legs.forEach((l, i) => {
    const side = Math.sign(l.hip.x - P.pelvis.x) || (i ? 1 : -1), front = side > 0 ? 1 : 0;
    const kd = new V3(side * 0.56, 0, 0.83); kd.y = (fl + 0.075 * A.H / 1.7 - l.hip.y) / T; kd.normalize(); l.knee = l.hip.clone().addScaledVector(kd, T);
    const ay = fl + A.ankleY * 0.85 + front * 0.045, az = l.hip.z + T * 0.42 + (front ? 0.06 : -0.02), dy = ay - l.knee.y, dz = az - l.knee.z, r2 = Sh * Sh - dy * dy - dz * dz;
    l.ankle = r2 > 0 ? new V3(l.knee.x - side * Math.sqrt(r2), ay, az) : l.knee.clone().add(new V3(-side, dy, dz).normalize().multiplyScalar(Sh));
    l.toe = 0; l.footA = 0; l.footYaw = -side * 1.2;
  });
}
/* a yoga mat: a thin rounded sheet on the floor (its edge a little softer), sat on cross-legged in its middle, facing its front end */
function yogamatGeo(group, W, D, H) {
  const own = meshIn(group), t = Math.max(0.002, H);
  own(new RoundedBoxGeometry(W, t, D, 2, Math.min(t / 2, 0.003)).translate(0, t / 2, -D / 2), mats.foam);
}
const matIn = () => S.source === 'box' && S.look === 'yogamat' && S.mode === 'use' && !carried() && S.place === 'floor';
const crossFloor = () => (fdIn() ? (dv('fdcush') !== 'off' ? FD_CUSH : 0) : matIn() ? S.h / 1000 : 0) * S.scale; // what the crossed legs rest on: the cushion, the mat, or the floor
const FD_HIP = 0.3, FD_CUSH = 0.06; // a floor desk: the hips' place in front of its front edge, the cushion's thickness
const fdIn = () => S.source === 'box' && S.look === 'floordesk' && S.mode === 'use' && !carried() && S.place === 'floor';
function bedtableGeo0(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, wood = dv('btmat') !== 'plain', top = wood ? TOP_MAT.wood : mats.foam, legM = wood ? TOP_MAT.wood : M.dark, t = 0.016, th = H - t, tilt = deg(+(dv('btilt') ?? 20)), tw = W * 0.66, sw = W - tw - 0.006;
  for (const sx of [-1, 1]) { const lx = sx * (W / 2 - 0.03), X = kit(group, legM); X.rod(new V3(lx, 0.012, -0.04), new V3(lx, th - 0.02, -0.07), 0.011); X.rod(new V3(lx, 0.012, -D + 0.04), new V3(lx, th - 0.02, -D + 0.07), 0.011); X.rod(new V3(lx, 0.012, -0.04), new V3(lx, 0.012, -D + 0.04), 0.011); } // the U legs, splayed a little
  own(new RoundedBoxGeometry(W - 0.02, 0.05, 0.02, 2, 0.004).translate(0, th - 0.025, -0.035), top); own(new RoundedBoxGeometry(W - 0.02, 0.05, 0.02, 2, 0.004).translate(0, th - 0.025, -D + 0.035), top); for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.02, 0.05, D - 0.06, 2, 0.004).translate(sx * (W / 2 - 0.03), th - 0.025, cz), top); // the apron under the top
  const ox = -W / 2 + tw / 2, tg = new THREE.Group(); tg.position.set(ox, th, -0.01); tg.rotation.x = tilt; group.add(tg); const ot = meshIn(tg); // the tilting top, hinged at its back edge
  ot(new RoundedBoxGeometry(tw, t, D - 0.02, 3, 0.005).translate(0, t / 2, -(D - 0.02) / 2), top); ot(new RoundedBoxGeometry(tw * 0.92, 0.014, 0.012, 2, 0.004).translate(0, t + 0.007, -0.014), top); // with a stop along its front
  if (tilt > 0.01) { const X = kit(group, M.steel), L = (D - 0.02) * 0.55; X.rod(new V3(ox, th - 0.01, -D + 0.04), new V3(ox, th + Math.sin(tilt) * L - 0.004, -0.01 - Math.cos(tilt) * L), 0.003); } // the stay under it
  own(new RoundedBoxGeometry(sw, t, D - 0.02, 3, 0.005).translate(W / 2 - sw / 2, th + t / 2, cz), top); // the fixed side tray
  own(new THREE.CylinderGeometry(0.036, 0.036, 0.004, 32).translate(W / 2 - sw / 2, th + t + 0.0005, cz - D * 0.18), M.dark); own(new THREE.TorusGeometry(0.036, 0.003, 6, 32).rotateX(Math.PI / 2).translate(W / 2 - sw / 2, th + t + 0.002, cz - D * 0.18), M.dark); // the cup hole, a dark ring
}
/* a pet carrier: a two-part shell (top in the product's colour, a pale tray below), a wire door, vents along the sides, a handle on top */
function petcarrierGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, lowH = H * 0.42, pale = new THREE.MeshStandardMaterial({ color: 0xece9e2, roughness: 0.6 });
  own(new RoundedBoxGeometry(W, lowH, D, 4, 0.025).translate(0, lowH / 2, cz), pale); // the tray
  own(new RoundedBoxGeometry(W * 1.01, H - lowH - 0.03, D * 1.01, 5, 0.04).translate(0, lowH + (H - lowH - 0.03) / 2, cz), mats.foam); own(new RoundedBoxGeometry(W * 1.02, 0.014, D * 1.02, 2, 0.006).translate(0, lowH, cz), mats.foam); // the top, its rim over the join
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) own(new RoundedBoxGeometry(0.004, 0.06, 0.016, 2, 0.002).translate(sx * (W * 0.505 + 0.001), lowH + 0.06, cz - D * 0.3 + i * D * 0.13), M.dark); // the side vents
  const dw = W * 0.62, dh = H * 0.66, dy = 0.03 + dh / 2, X = kit(group, M.steel); own(new RoundedBoxGeometry(dw + 0.02, dh + 0.02, 0.012, 2, 0.008).translate(0, dy, 0.004), pale); own(new RoundedBoxGeometry(dw - 0.01, dh - 0.01, 0.014, 2, 0.006).translate(0, dy, 0.005), new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.9 })); // the door's frame, dark behind the bars
  for (let i = 0; i <= 9; i++) { const x = -dw / 2 + (i * dw) / 9; X.rod(new V3(x, dy - dh / 2, 0.013), new V3(x, dy + dh / 2, 0.013), 0.0018); } for (let j = 0; j <= 4; j++) { const y = dy - dh / 2 + (j * dh) / 4; X.rod(new V3(-dw / 2, y, 0.014), new V3(dw / 2, y, 0.014), 0.0018); } // the wire door
  own(new RoundedBoxGeometry(0.03, 0.04, 0.02, 2, 0.006).translate(dw / 2 - 0.02, dy, 0.022), M.dark); // its latch
  const hw = W * 0.5, hb = kit(group, mats.foam); hb.rod(new V3(-hw / 2, H - 0.03, cz), new V3(-hw / 2 + 0.02, H, cz), 0.009); hb.rod(new V3(-hw / 2 + 0.02, H, cz), new V3(hw / 2 - 0.02, H, cz), 0.011); hb.rod(new V3(hw / 2 - 0.02, H, cz), new V3(hw / 2, H - 0.03, cz), 0.009); // the handle, a bridge over the top
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 12).rotateZ(Math.PI / 2).translate(sx * (W / 2 + 0.004), lowH, cz + sz * D * 0.36), M.steel); // the bolts holding the halves
  group.userData.handle = new V3(0, H, cz); group.userData.handleAxis = 'x'; group.userData.handleR = 0.011;
}
/* a pet bowl: one steel bowl in a rubber-footed ring (single), or two bowls set into a raised stand (double) */
function petbowlGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, dbl = (S.style || 'one') === 'two';
  const bowl = (x, z, r, h, y0) => { own(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(r * 0.7, 0), new THREE.Vector2(r, h), new THREE.Vector2(r * 1.06, h), new THREE.Vector2(r * 1.06, h - 0.003), new THREE.Vector2(r * 0.97, h - 0.003), new THREE.Vector2(r * 0.68, 0.003), new THREE.Vector2(0, 0.003)], 48).translate(x, y0, z), M.steel); };
  if (!dbl) { const r = W / 2; own(new THREE.LatheGeometry([new THREE.Vector2(r * 0.85, 0), new THREE.Vector2(r, 0), new THREE.Vector2(r * 0.96, H * 0.65), new THREE.Vector2(r * 0.74, H * 0.65)], 48).translate(0, 0, cz), mats.foam); own(new THREE.TorusGeometry(r * 0.92, 0.003, 6, 48).rotateX(Math.PI / 2).translate(0, 0.002, cz), M.dark); bowl(0, cz, r * 0.82, H, 0.004); return; } // a rubber-footed ring round one bowl
  const sh = H * 0.62, r = Math.min(D * 0.4, W * 0.21); own(new RoundedBoxGeometry(W, 0.022, D, 3, 0.012).translate(0, sh - 0.011, cz), mats.foam); // the stand's top
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.018, sh - 0.02, D * 0.8, 2, 0.006).translate(sx * (W / 2 - 0.03), (sh - 0.02) / 2, cz), mats.foam); // its legs
  for (const sx of [-1, 1]) bowl(sx * W * 0.24, cz, r, H - sh + 0.03, sh - 0.03);
}
/* a camping chair: an X-braced folding frame, a fabric seat sagging between the side rails, a fabric back, arms with a cup holder in the right one */
const CAMP = { zs: 0.15, lean: -20 }; // the back post at the seat (m in from the back), how far one leans back in it (°)
function campchairGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), sy = H * 0.45, ay = H * 0.66, X = kit(group, M.steel), r = 0.009, fab = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide }), { color: mats.foam.color }), hw = W / 2 - 0.02;
  const zf = -D + CAMP.zs + 0.02, zs = -D + CAMP.zs, zt = -D + 0.012, bz = (y) => (y <= sy ? zf + ((zs - zf) * y) / sy : zs + ((zt - zs) * (y - sy)) / (H - sy)); // the back post: the leg up to the seat, then raked back above it, so one sits leaning back
  for (const sx of [-1, 1]) { const x = sx * hw; X.rod(new V3(x, 0.01, -0.03), new V3(x, ay, -0.06), r); X.rod(new V3(x, 0.01, zf), new V3(x, sy, zs), r); X.rod(new V3(x, sy, zs), new V3(x, H, zt), r); own(new THREE.SphereGeometry(r, 10, 8).translate(x, sy, zs), M.steel); X.rod(new V3(x, 0.01, -0.03), new V3(x, sy, zs + 0.02), r * 0.8); X.rod(new V3(x, 0.01, zf), new V3(x, sy, -0.06), r * 0.8); X.rod(new V3(x, ay, -0.06), new V3(x, ay, bz(ay)), r * 0.9); for (const z of [-0.03, zf]) own(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 12).translate(x, 0.006, z), M.dark); } // each side: a front leg up to the arm, a back leg up into the raked back post, an X between, the arm rail to the back post
  for (const [y, z] of [[0.08, -0.03], [0.08, zf + 0.002]]) { X.rod(new V3(-hw, y, z), new V3(0, y + 0.18, z), r * 0.7); X.rod(new V3(hw, y, z), new V3(0, y + 0.18, z), r * 0.7); X.rod(new V3(-hw, y + 0.18, z), new V3(0, y, z), r * 0.7); X.rod(new V3(hw, y + 0.18, z), new V3(0, y, z), r * 0.7); } // the X braces across the front and back
  const nx = 16, nz = 10, sw = 2 * hw, sd = -0.035 - zs, pos = [], idx = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx - 0.5, v = j / nz; pos.push(u * sw, sy - 0.05 * (1 - (2 * u) ** 2) * Math.sin(Math.PI * v) - 0.025 * v, -0.035 - v * sd); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  const seat = new THREE.BufferGeometry(); seat.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); seat.setIndex(idx); seat.computeVertexNormals(); own(seat, fab); // the seat, sagging in the middle, a little lower at the back, its sides sewn round the side rails
  for (const sx of [-1, 1]) X.rod(new V3(sx * hw, sy - 0.003, -0.035), new V3(sx * hw, sy - 0.025, zs + 0.01), r * 0.8); // the seat's side rails, inside its sleeves
  const by0 = sy + 0.03, by1 = H - 0.015, bp = [], bi = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx - 0.5, v = j / nz, y = by0 + v * (by1 - by0); bp.push(u * sw, y, bz(y) - 0.012 * (1 - (2 * u) ** 2) * Math.sin(Math.PI * v)); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; bi.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  const back = new THREE.BufferGeometry(); back.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); back.setIndex(bi); back.computeVertexNormals(); own(back, fab); // the back, stretched post to post, bellied a little
  for (const sx of [-1, 1]) { const p0 = new V3(sx * hw, by0, bz(by0)), p1 = new V3(sx * hw, by1, bz(by1)), d = p1.clone().sub(p0); own(new THREE.CylinderGeometry(0.015, 0.015, d.length(), 14).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())).translate((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2), fab); for (const v of [p0, p1]) own(new THREE.SphereGeometry(0.015, 14, 8).translate(v.x, v.y, v.z), fab); } // the back's sleeves, pulled over the posts
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.06, 0.01, -0.07 - bz(ay), 2, 0.004).translate(sx * hw, ay + 0.013, (-0.05 + bz(ay)) / 2), fab); // the arm pads
  own(new THREE.CylinderGeometry(0.04, 0.035, 0.07, 24, 1, true).translate(hw + 0.045, ay - 0.02, -0.12), fab); own(new THREE.CircleGeometry(0.035, 24).rotateX(-Math.PI / 2).translate(hw + 0.045, ay - 0.054, -0.12), fab); // the cup holder off the right arm
}

/* ---------- batch H: cameras, a blender, an espresso machine, nightstands, shelves ---------- */
const ringStack = (own, m, rs, z0, dir = -1) => { let z = z0; for (const [r, l, mm] of rs) { own(new THREE.CylinderGeometry(r, r, l, 48).rotateX(Math.PI / 2).translate(0, 0, z + (dir * l) / 2), mm || m); z += dir * l; } return z; }; // cylinders stacked along z, each [radius, length, material]
const faceOut = (fn) => (group, W, D, H) => { if (S.place === 'hand') return fn(group, W, D, H); const g = new THREE.Group(); g.rotation.y = Math.PI; g.position.z = -D; group.add(g); fn(g, W, D, H); const c = g.userData.ctrlPt; if (c) { g.updateMatrix(); group.userData.ctrlPt = c.clone().applyMatrix4(g.matrix); } }; // built with the lens to −z: in the hand that is already away from the holder (the hand turns the product's front to them), so the screen faces them; set down, it is turned so the lens faces the front
const camScreen = (txt) => { const c = document.createElement('canvas'); c.width = 256; c.height = 176; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 176); gr.addColorStop(0, '#9fc3e6'); gr.addColorStop(0.62, '#dbe7ef'); gr.addColorStop(0.63, '#7d9a6b'); gr.addColorStop(1, '#4f6b46'); g.fillStyle = gr; g.fillRect(0, 0, 256, 176); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2; g.strokeRect(108, 68, 40, 40); g.fillStyle = '#fff'; g.font = '600 15px Inter, monospace'; g.fillText(txt, 10, 22); g.fillText('▮▮▮', 210, 22); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t }); };
/* shavers: a rotary shaver (a waisted body, a head tipped forward with three round cutters in a triangle, the side that goes on the skin) or a cartridge razor (a slim handle,
   a cartridge across its top, the blades on its front); the person's side of each is +z */
const shaverLay = (W, D, H) => ((S.style || 'rotary') === 'razor' ? { razor: true, hw: 0.014, hd: 0.012, hc: H * 0.36 } : { razor: false, hw: Math.min(W * 0.7, 0.048), hd: Math.min(D * 0.62, 0.042), hc: H * 0.33 });
function shaverGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, L = shaverLay(W, D, H), silver = new THREE.MeshStandardMaterial({ color: 0xd6d8db, roughness: 0.2, metalness: 0.85 }), rub = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.85 });
  if (!L.razor) { const bh = H * 0.74, hr = Math.min(W * 0.27, 0.019), tilt = 0.42, navy = new THREE.MeshStandardMaterial({ color: 0x1b2a55, roughness: 0.35 });
    own(lathe([[0, 0], [0.42, 0], [0.47, 0.05], [0.5, 0.3], [0.44, 0.62], [0.4, 0.8], [0.44, 0.94], [0.36, 1], [0, 1]].map(([r, y]) => [r, y * bh]), 40).scale(L.hw, 1, L.hd).translate(0, 0, cz), mats.foam); // the body: full in the palm, waisted under the head
    for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.004, bh * 0.55, L.hd * 0.5, 2, 0.0015).translate(sx * L.hw * 0.47, bh * 0.42, cz), rub); // the grip strips
    own(new THREE.CylinderGeometry(0.0065, 0.0065, 0.003, 24).rotateX(Math.PI / 2).translate(0, bh * 0.36, cz + L.hd / 2 - 0.0008), mats.trim); for (let i = 0; i < 3; i++) own(new RoundedBoxGeometry(0.0022, 0.005, 0.001, 1, 0.0005).translate(0, bh * 0.5 + i * 0.008, cz + L.hd / 2 - 0.0004), new THREE.MeshBasicMaterial({ color: 0xffffff })); // the power key, the charge bars
    own(new THREE.CylinderGeometry(L.hw * 0.22, L.hw * 0.3, 0.014, 24).scale(1, 1, L.hd / L.hw).translate(0, bh + 0.005, cz), rub); // the neck the head pivots on
    const hg = new THREE.Group(); hg.position.set(0, bh + 0.012, cz); hg.rotation.x = tilt; group.add(hg); const oh = meshIn(hg), pts = [[-hr * 1.08, hr * 0.62], [hr * 1.08, hr * 0.62], [0, -hr * 1.15]]; // three cutters in a triangle, one low at the front
    const tri = new THREE.Shape(); pts.forEach(([x, z], i) => { const a0 = Math.atan2(z, x); for (let k = -6; k <= 6; k++) { const a = a0 + (k / 6) * 1.1, px = x + Math.cos(a) * hr * 1.2, pz = z + Math.sin(a) * hr * 1.2; if (i === 0 && k === -6) tri.moveTo(px, -pz); else tri.lineTo(px, -pz); } }); tri.closePath();
    oh(new THREE.ExtrudeGeometry(tri, { depth: 0.008, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 8 }).rotateX(-Math.PI / 2), M.dark); // the head unit
    for (const [x, z] of pts) { oh(new THREE.CylinderGeometry(hr, hr, 0.004, 40).translate(x, 0.011, z), navy); oh(new THREE.CylinderGeometry(hr * 0.8, hr * 0.8, 0.003, 40).translate(x, 0.0135, z), silver); // a cutter: its ring, the steel cap
      for (const rr of [0.72, 0.55, 0.38]) oh(new THREE.TorusGeometry(hr * rr, 0.0004, 4, 40).rotateX(Math.PI / 2).translate(x, 0.0152, z), M.dark); oh(new THREE.CylinderGeometry(hr * 0.2, hr * 0.2, 0.0015, 20).translate(x, 0.0155, z), silver); } // its rings of slots, the hub
    const n = new V3(0, 1, 0).applyAxisAngle(new V3(1, 0, 0), tilt); group.userData.shave = { pt: new V3(0, bh + 0.012, cz).addScaledVector(n, 0.016), n, a: tilt }; // where the cutters meet the skin, their face's normal
  } else { const hb = H - 0.016;
    own(lathe([[0, 0], [0.0075, 0], [0.008, 0.004], [0.0072, hb * 0.45], [0.0058, hb * 0.8], [0.0045, hb], [0, hb]], 28).scale(1, 1, L.hd / 0.016).translate(0, 0, cz), mats.foam); // the handle, slimming to the neck
    own(new RoundedBoxGeometry(0.009, hb * 0.32, L.hd * 0.5, 2, 0.003).translate(0, hb * 0.32, cz + 0.004), rub); // the thumb grip
    const ct = -0.6, cg = new THREE.Group(); cg.position.set(0, H - 0.008, cz); cg.rotation.x = ct; group.add(cg); { const n = new V3(0, 0, 1).applyAxisAngle(new V3(1, 0, 0), ct); group.userData.shave = { pt: new V3(0, H - 0.008, cz).addScaledVector(n, 0.0064), n, a: ct + Math.PI / 2 }; } /* the cartridge set back on its neck, so the handle stands off the jaw as one holds a razor */ const oc = meshIn(cg);
    oc(new RoundedBoxGeometry(W, 0.016, 0.012, 3, 0.004), mats.trim); // the cartridge
    for (let i = 0; i < 3; i++) oc(new THREE.BoxGeometry(W * 0.86, 0.0012, 0.0008).translate(0, -0.004 + i * 0.0035, 0.0061), silver); // the blades on its face
    oc(new THREE.BoxGeometry(W * 0.86, 0.003, 0.0008).translate(0, 0.0065, 0.0061), new THREE.MeshStandardMaterial({ color: 0x8fd0e8, roughness: 0.5 })); // the lubricating strip
    oc(new THREE.BoxGeometry(W * 0.86, 0.0025, 0.0008).translate(0, -0.0068, 0.0061), rub); // the guard
  }
}
/* a compact digital camera: a slim rounded body, a grip ridge at the right, a zoom lens in stepped silver rings, a flash window, shutter and zoom ring on top, the screen on the back (toward the person) */
function digicamGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), bd = Math.min(D * 0.62, 0.024), lx = -W * 0.1, silver = new THREE.MeshStandardMaterial({ color: 0xd9dadc, roughness: 0.22, metalness: 0.85 }), glass = new THREE.MeshPhysicalMaterial({ color: 0x0c0f14, roughness: 0.02, clearcoat: 1 });
  own(new RoundedBoxGeometry(W, H, bd, 5, Math.min(bd, H) * 0.32).translate(0, H / 2, -bd / 2), mats.foam); // the body
  own(new RoundedBoxGeometry(W * 0.2, H * 0.9, 0.004, 3, 0.002).translate(W * 0.36, H / 2, -bd - 0.001), mats.trim); own(new THREE.BoxGeometry(W * 0.26, 0.0015, 0.0015).translate(W * 0.3, H * 0.5, -bd - 0.0035), silver); // the grip panel, its bright line
  const lg = new THREE.Group(); lg.position.set(lx, H * 0.52, -bd); group.add(lg); const ol = meshIn(lg), r = Math.min(H * 0.38, (D - bd) * 3);
  const ze = ringStack(ol, silver, [[r, 0.003, silver], [r * 0.86, (D - bd) * 0.45, mats.trim], [r * 0.74, (D - bd) * 0.35, silver], [r * 0.62, (D - bd) * 0.18, M.dark]], 0); // the lens barrel stepping in
  ol(new THREE.TorusGeometry(r * 0.93, 0.0012, 6, 48).translate(0, 0, -0.003), silver); ol(new THREE.CircleGeometry(r * 0.42, 40).translate(0, 0, ze - 0.0004).rotateY(Math.PI), glass); ol(new THREE.BoxGeometry(r * 0.46, r * 0.46, 0.001).rotateZ(Math.PI / 4).translate(0, 0, ze - 0.0006), new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.4 })); // a ring line, the glass behind a square iris
  own(new RoundedBoxGeometry(W * 0.16, H * 0.12, 0.002, 2, 0.002).translate(W * 0.08, H * 0.82, -bd - 0.001), new THREE.MeshPhysicalMaterial({ color: 0xf6f3e8, roughness: 0.15, transmission: 0.3, emissive: 0x30302a })); // the flash window
  own(new THREE.CylinderGeometry(0.0055, 0.006, 0.003, 24).translate(W * 0.32, H + 0.0015, -bd / 2), silver); own(new THREE.TorusGeometry(0.0072, 0.0012, 6, 24).rotateX(Math.PI / 2).translate(W * 0.32, H + 0.001, -bd / 2), silver); own(new THREE.CylinderGeometry(0.003, 0.003, 0.002, 16).translate(W * 0.1, H + 0.001, -bd / 2), M.dark); // the shutter and its zoom ring, the power key
  own(new RoundedBoxGeometry(W * 0.62, H * 0.72, 0.003, 2, 0.002).translate(-W * 0.12, H * 0.5, 0.0005), M.black); own(new THREE.PlaneGeometry(W * 0.56, H * 0.62).translate(-W * 0.12, H * 0.5, 0.0021), camScreen('4K  P')); // the screen on the back
  for (const [x, y] of [[0.33, 0.7], [0.33, 0.3], [0.42, 0.5], [0.24, 0.5]]) own(new THREE.CylinderGeometry(0.0028, 0.0028, 0.002, 16).rotateX(Math.PI / 2).translate(W * x, H * y, 0.001), M.dark); own(new THREE.TorusGeometry(W * 0.075, 0.0012, 6, 32).translate(W * 0.33, H * 0.5, 0.0008), M.dark); // the buttons round a wheel
  own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.002, 16).translate(-W * 0.48, H * 0.82, -bd / 2).rotateZ(0), silver); // a strap lug
  group.userData.ctrlPt = new V3(W * 0.32, H + 0.003, -bd / 2);
}
/* a DSLR: the body with a deep grip at the right, a prism hump with a hot shoe, dials, a zoom lens with ribbed rings and a dark front glass, the screen and eyepiece on the back */
function dslrGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), bd = Math.min(D * 0.4, 0.06), bh = H * 0.74, rub = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.95 }), cz = -bd / 2;
  own(new RoundedBoxGeometry(W, bh, bd, 5, 0.012).translate(0, bh / 2, cz), mats.foam); // the body
  own(new RoundedBoxGeometry(W * 0.26, bh * 1.02, bd + 0.02, 5, 0.018).translate(W * 0.37, bh * 0.51, -bd / 2 - 0.016), rub); // the grip, deeper in front, its back face kept inside the body (not a black slab over the back)
  const ph = H - bh, ps = new THREE.Shape(); ps.moveTo(-W * 0.2, 0); ps.lineTo(W * 0.2, 0); ps.lineTo(W * 0.12, ph * 0.9); ps.quadraticCurveTo(0, ph * 1.05, -W * 0.12, ph * 0.9); ps.closePath(); own(new THREE.ExtrudeGeometry(ps, { depth: bd * 0.72, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3 }).translate(0, bh - 0.004, -bd * 0.86), mats.foam); // the prism hump
  own(new THREE.BoxGeometry(0.022, 0.004, 0.02).translate(0, H + 0.001, -bd * 0.5), M.steel); // the hot shoe
  own(new THREE.CylinderGeometry(0.014, 0.014, 0.008, 32).translate(-W * 0.3, bh + 0.004, cz), M.dark); for (let i = 0; i < 24; i++) own(new THREE.BoxGeometry(0.0012, 0.006, 0.002).translate(0, 0, 0.014).applyMatrix4(new THREE.Matrix4().makeRotationY((i / 24) * Math.PI * 2)).translate(-W * 0.3, bh + 0.004, cz), M.dark); // the mode dial, knurled
  own(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 24).translate(W * 0.37, bh * 1.02 + 0.006, -bd - 0.002), M.steel); own(new THREE.CylinderGeometry(0.0085, 0.0085, 0.004, 24).translate(W * 0.37, bh * 1.02 + 0.002, -bd - 0.002), M.dark); own(new THREE.CylinderGeometry(0.011, 0.011, 0.005, 32).translate(W * 0.37, bh + 0.004, cz - 0.004), M.dark); // the shutter, the control dial behind it
  const lr = Math.min(bh * 0.4, W * 0.28), lz = -bd, lx = -W * 0.04, ly = bh * 0.48, L = D - bd, lg = new THREE.Group(); lg.position.set(lx, ly, lz); group.add(lg); const ol = meshIn(lg);
  ol(new THREE.CylinderGeometry(lr * 1.08, lr * 1.08, 0.006, 48).rotateX(Math.PI / 2).translate(0, 0, -0.003), M.steel); // the mount ring
  const ze = ringStack(ol, M.dark, [[lr * 0.98, L * 0.18, M.dark], [lr, L * 0.32, rub], [lr * 0.95, L * 0.12, M.dark], [lr * 1.02, L * 0.3, rub], [lr * 1.06, L * 0.08, M.dark]], -0.006);
  for (const [z0, l] of [[-0.006 - L * 0.18, L * 0.32], [-0.006 - L * 0.62, L * 0.3]]) for (let i = 0; i < 40; i++) ol(new THREE.BoxGeometry(0.0016, 0.0016, l * 0.9).translate(0, (z0 === -0.006 - L * 0.18 ? lr : lr * 1.02) + 0.0004, z0 - l / 2).applyMatrix4(new THREE.Matrix4().makeRotationZ((i / 40) * Math.PI * 2)), rub); // the rings' ribs
  ol(new THREE.TorusGeometry(lr * 0.95, 0.0016, 6, 48).translate(0, 0, ze + 0.001), M.steel); ol(new THREE.SphereGeometry(lr * 0.86, 40, 16, 0, Math.PI * 2, 0, Math.PI * 0.22).rotateX(-Math.PI / 2).translate(0, 0, ze + lr * 0.86 * 0.85), new THREE.MeshPhysicalMaterial({ color: 0x1b1430, roughness: 0.02, clearcoat: 1, iridescence: 0.8, iridescenceIOR: 1.6 })); // the front glass, coated
  own(new RoundedBoxGeometry(W * 0.5, bh * 0.62, 0.004, 2, 0.003).translate(-W * 0.12, bh * 0.42, 0.001), M.black); own(new THREE.PlaneGeometry(W * 0.46, bh * 0.54).translate(-W * 0.12, bh * 0.42, 0.0032), camScreen('1/250  F5.6')); // the screen
  own(new RoundedBoxGeometry(0.034, 0.026, 0.016, 3, 0.007).translate(0, bh + ph * 0.45, 0.004), rub); own(new THREE.BoxGeometry(0.022, 0.014, 0.002).translate(0, bh + ph * 0.45, 0.0125), M.black); // the eyepiece
  { const dx = W * 0.22, dy = bh * 0.42, dr = Math.min(W * 0.075, bh * 0.16); own(new THREE.CylinderGeometry(dr, dr, 0.003, 40).rotateX(Math.PI / 2).translate(dx, dy, 0.0015), M.dark); own(new THREE.TorusGeometry(dr * 0.72, 0.0006, 6, 40).translate(dx, dy, 0.0031), M.steel); own(new THREE.CylinderGeometry(dr * 0.38, dr * 0.38, 0.0035, 28).rotateX(Math.PI / 2).translate(dx, dy, 0.0018), M.black); own(new THREE.CylinderGeometry(0.004, 0.004, 0.003, 16).rotateX(Math.PI / 2).translate(W * 0.22, bh * 0.8, 0.0015), M.dark); } // a round four-way dial with its middle button, and one button above
  for (const sx of [-1, 1]) own(new THREE.TorusGeometry(0.004, 0.0012, 6, 16).rotateY(Math.PI / 2).translate(sx * (W / 2 + 0.002), bh * 0.85, cz), M.steel); // strap lugs
  group.userData.ctrlPt = new V3(W * 0.37, bh * 1.02 + 0.008, -bd - 0.002);
}
/* an instant photo held like a card: a white frame wider at the bottom, the picture in it */
const instPic = (() => { let m = null; return () => { if (m) return m; const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#cfdbe3'); gr.addColorStop(1, '#e9e4dc'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 })); }; })(); // a blank print, a soft sky tone, until an image is put in (the panel's image field)
function instphotoGeo(group, W, D, H) {
  const own = meshIn(group), t = Math.max(0.0008, D), side = W * 0.075, top = H * 0.075, bot = H * 0.2, iw = W - 2 * side, ih = H - top - bot, white = mats.foam; // the card: white (its own colour) until a colour or a finish is picked
  own(new RoundedBoxGeometry(W, H, t, 2, Math.min(t / 2, 0.0004)).translate(0, H / 2, -t / 2), white); // the card
  own(new THREE.PlaneGeometry(iw, ih).translate(0, bot + ih / 2, 0.00005), userImgMat('photo', iw, ih) || instPic()); // the picture: your image, or a blank print
}
/* a blender: a motor base with a dial and keys, a tall clear jar with a handle and measure lines, blades at its foot, a lid with a cap, fruit in it */
function blenderGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, bh = H * 0.27, jw = Math.min(W, D) * 0.78, jh = H - bh - H * 0.08, y0 = bh + 0.012;
  own(rsqLathe([new THREE.Vector2(Math.min(W, D) / 2 * 0.9, 0), new THREE.Vector2(Math.min(W, D) / 2, bh * 0.15), new THREE.Vector2(Math.min(W, D) / 2 * 0.86, bh), new THREE.Vector2(0, bh)], 0.55, 12).translate(0, 0, cz), mats.foam); // the base, a rounded square
  own(new THREE.CylinderGeometry(jw * 0.34, jw * 0.36, 0.014, 32).translate(0, bh + 0.007, cz), M.dark); // the jar's collar
  const fz = cz + Math.min(W, D) / 2 * 0.93; knobAt(own, M.steel, 0, bh * 0.5, fz - 0.004, 0.022, 0.016); own(new THREE.CylinderGeometry(0.026, 0.026, 0.002, 40).rotateX(Math.PI / 2).translate(0, bh * 0.5, fz + 0.002), M.black); for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.018, 0.01, 0.004, 2, 0.002).translate(sx * 0.045, bh * 0.5, fz + 0.002), M.dark); // the dial, the pulse keys
  const jar = rsqLathe([new THREE.Vector2(jw * 0.34, 0), new THREE.Vector2(jw * 0.42, jh * 0.2), new THREE.Vector2(jw / 2, jh)], 0.4, 12).translate(0, y0, cz); own(jar, M.clear); // the jar, widening up
  for (let i = 1; i < 6; i++) own(new THREE.BoxGeometry(0.012, 0.0012, 0.001).translate(-jw * (0.36 + i * 0.012), y0 + jh * (0.18 + i * 0.13), cz + jw * (0.36 + i * 0.012) * 0.0), new THREE.MeshStandardMaterial({ color: 0x9aa2a8 })); // the measure lines
  const hb = kit(group, M.clear); hb.rod(new V3(jw * 0.46, y0 + jh * 0.85, cz), new V3(jw * 0.8, y0 + jh * 0.8, cz), 0.009); hb.rod(new V3(jw * 0.8, y0 + jh * 0.8, cz), new V3(jw * 0.78, y0 + jh * 0.25, cz), 0.011); hb.rod(new V3(jw * 0.78, y0 + jh * 0.25, cz), new V3(jw * 0.4, y0 + jh * 0.2, cz), 0.009); // the handle
  for (let i = 0; i < 4; i++) own(new THREE.BoxGeometry(jw * 0.36, 0.002, 0.012).rotateX(i % 2 ? 0.35 : -0.35).rotateY((i * Math.PI) / 2 + 0.3).translate(0, y0 + 0.02 + (i % 2) * 0.006, cz), M.steel); own(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 16).translate(0, y0 + 0.012, cz), M.steel); // the blades on their shaft
  if (dv('bfruit') !== 'off') { const cols = [0xf2c94c, 0xe2483f, 0x7fbf4d, 0xf08a3c, 0xb03a5b]; let sd = 3; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 16; i++) { const yy = 0.04 + rnd() * jh * 0.45, rr = jw * (0.34 + yy / jh * 0.12) - 0.03, a = rnd() * Math.PI * 2, d = rnd() * rr * 0.8; own(new THREE.DodecahedronGeometry(0.014 + rnd() * 0.012, 1).translate(Math.cos(a) * d, y0 + yy, cz + Math.sin(a) * d), new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.55 })); } } // cut fruit
  own(rsqLathe([new THREE.Vector2(jw / 2 + 0.003, 0), new THREE.Vector2(jw / 2 + 0.003, 0.022), new THREE.Vector2(0, 0.024)], 0.4, 12).translate(0, y0 + jh - 0.012, cz), M.dark); own(new THREE.CylinderGeometry(0.022, 0.024, 0.02, 24).translate(0, y0 + jh + 0.02, cz), M.clear); // the lid, its cap
  group.userData.ctrlPt = new V3(0, bh * 0.5, fz + 0.012);
  { const hy = y0 + jh * 0.52, rj = jw * (0.34 + (0.5 - 0.34) * 0.52) * 0.9; group.userData.handle = new V3(jw * 0.79, hy, cz); group.userData.handleAxis = 'y'; group.userData.handleR = 0.011; group.userData.handleGap = Math.max(0.02, jw * 0.79 - 0.011 - rj); } // the jar's handle: a fist round its upright, steadying the jar while it runs
}
/* a water pitcher for a restaurant table: a clear glass jug, a pinched spout on the left, a loop handle on the right (held like a kettle's), water with lemon slices and a little ice floating in it */
function wpitchGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, V2 = THREE.Vector2, R = Math.min(D / 2, (W - 0.07) / 2), gl = new THREE.MeshPhysicalMaterial({ color: 0xeef6f8, roughness: 0.03, transmission: 0.92, thickness: 0.006, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
  const prof = [[0, R * 0.8], [0.06, R * 0.97], [0.3, R], [0.55, R * 0.9], [0.74, R * 0.74], [0.86, R * 0.76], [1, R * 0.86]], rAt = (y) => { const f = Math.min(1, Math.max(0, y / H)); for (let i = 1; i < prof.length; i++) if (f <= prof[i][0]) { const [f0, r0] = prof[i - 1], [f1, r1] = prof[i], t = (f - f0) / (f1 - f0), e = t * t * (3 - 2 * t); return r0 + (r1 - r0) * e; } return prof[prof.length - 1][1]; };
  const outer = [new V2(0.0001, 0)]; for (let i = 0; i <= 40; i++) { const y = (i / 40) * H; outer.push(new V2(rAt(y), y)); } const inner = []; for (let i = 40; i >= 0; i--) { const y = Math.max(0.014, (i / 40) * H); inner.push(new V2(rAt(y) - 0.003, y)); }
  { const jg = new THREE.LatheGeometry([...outer, ...inner, new V2(0.0001, 0.014)], 64), pp = jg.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), r = Math.hypot(x, z); if (r < 1e-4 || x >= 0) continue; const c = Math.max(0, -x / r), k = Math.pow(c, 10) * THREE.MathUtils.smoothstep(y, H * 0.84, H); pp.setX(i, x - k * 0.022); pp.setY(i, y + k * 0.004); } jg.computeVertexNormals(); own(jg.translate(0, 0, cz), gl); } // the jug: a round belly, drawn in at the neck, flared out to the rim, a thick base
   // the pinched spout on the left
  const hT = H * 0.86, hB = H * 0.3, hx = R + 0.042, hr = 0.0085, pts = [new V3(rAt(hT) - 0.002, hT, 0), new V3(rAt(hT) + 0.025, hT + 0.012, 0), new V3(hx, hT - 0.02, 0), new V3(hx + 0.003, (hT + hB) / 2, 0), new V3(hx - 0.006, hB + 0.025, 0), new V3(rAt(hB) - 0.002, hB, 0)];
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, hr, 14).translate(0, 0, cz), gl); // the handle, a solid glass loop from the neck down to the belly
  const wl = H * 0.7, water = new THREE.MeshPhysicalMaterial({ userData: { noGlass: true }, color: 0xe4f1d8, roughness: 0.04, transparent: true, opacity: 0.3, depthWrite: false }), wp = [new V2(0.0001, 0.014)]; for (let i = 0; i <= 20; i++) { const y = 0.014 + (i / 20) * (wl - 0.014); wp.push(new V2(rAt(y) - 0.004, y)); } wp.push(new V2(0.0001, wl));
  own(new THREE.LatheGeometry(wp, 56).translate(0, 0, cz), water); // the water, the belly's shape
  const peel = new THREE.MeshStandardMaterial({ color: 0xf0cf2a, roughness: 0.5 }), pulp = new THREE.MeshStandardMaterial({ color: 0xf6ea9c, roughness: 0.6 }), seg = new THREE.MeshStandardMaterial({ color: 0xfffbea, roughness: 0.6 });
  const lemon = (a, y, tilt, r = 0.027) => { const rr = rAt(y) - 0.012, g = new THREE.Group(); g.position.set(Math.sin(a) * rr, y, cz - Math.cos(a) * rr); g.rotation.set(0, -a, 0); group.add(g); const k = new THREE.Group(); k.rotation.set(Math.PI / 2 + tilt, 0, 0); g.add(k); const o = meshIn(k); o(new THREE.CylinderGeometry(r, r, 0.005, 36), peel); o(new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.0056, 36), pulp); o(new THREE.CylinderGeometry(r * 0.12, r * 0.12, 0.0058, 12), seg); for (let i = 0; i < 9; i++) o(new THREE.BoxGeometry(r * 1.75, 0.0058, 0.0009).rotateY((i / 9) * Math.PI), seg); }; // a slice pressed upright against the glass: the rind, the flesh, its pale segment lines
  lemon(Math.PI, wl * 0.72, 0.1); lemon(Math.PI + 0.9, wl * 0.45, -0.15); lemon(Math.PI - 0.95, wl * 0.4, 0.2); lemon(0.2, wl * 0.6, 0.0); lemon(Math.PI - 0.3, wl * 0.2, 0.05, 0.025);
  const ice = new THREE.MeshPhysicalMaterial({ userData: { noGlass: true }, color: 0xf6fbff, roughness: 0.12, transparent: true, opacity: 0.4, depthWrite: false }); for (const [x, z, a] of [[0.02, 0.012, 0.4], [-0.018, -0.016, 1.1], [0.004, -0.03, 2.2], [-0.01, 0.022, 0.8]]) own(new RoundedBoxGeometry(0.022, 0.02, 0.022, 2, 0.004).rotateY(a).rotateX(0.3).translate(x, wl - 0.006, cz + z), ice); // ice at the top
  const mint = new THREE.MeshStandardMaterial({ color: 0x5aa04f, roughness: 0.6, side: THREE.DoubleSide }); for (const [x, z, a] of [[0.006, 0.02, 0.5], [-0.022, 0.006, 2.4], [0.016, -0.014, 4]]) own(new THREE.CircleGeometry(0.009, 12).scale(1, 1.7, 1).rotateX(-Math.PI / 2 + 0.2).rotateY(a).translate(x, wl + 0.001, cz + z), mint); // mint leaves floating
  group.userData.handle = new V3(hx + 0.001, (hT + hB) / 2, cz); group.userData.handleAxis = 'y'; group.userData.handleR = hr; group.userData.handleGap = Math.max(0.015, hx - hr - rAt((hT + hB) / 2));
}
DETAIL.wpitch = [];
/* a floor-standing water dispenser (a water cooler): a cabinet with a recessed tap bay (hot red, cold blue, push levers) over a grated drip tray, a door below, an 18.9 L bottle upside down on top. On Play a cup fills under the cold tap */
function wdispGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, M = gMats(), cabH = Math.min(1.0, H - 0.45), dark = new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.5 });
  own(new RoundedBoxGeometry(W, cabH, D, 4, 0.025).translate(0, cabH / 2, cz), mats.foam); // the cabinet
  const bayT = cabH - 0.06, bayB = cabH - 0.3, fz = 0; own(new RoundedBoxGeometry(W * 0.74, bayT - bayB, 0.09, 3, 0.02).translate(0, (bayT + bayB) / 2, fz - 0.04), dark); // the tap bay, set in
  own(new RoundedBoxGeometry(W * 0.7, 0.012, 0.1, 2, 0.004).translate(0, bayB + 0.006, fz - 0.04), M.steel); for (let i = 0; i < 9; i++) own(new THREE.BoxGeometry(W * 0.62, 0.002, 0.004).translate(0, bayB + 0.0125, fz - 0.08 + i * 0.01), dark); // the drip tray's grate
  const tapY = bayT - 0.07, taps = [[-0.055, 0xd8402f], [0.055, 0x2f78d8]];
  for (const [x, c] of taps) { const col = new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }); own(new RoundedBoxGeometry(0.045, 0.05, 0.05, 2, 0.01).translate(x, tapY, fz - 0.012), M.white); own(new THREE.CylinderGeometry(0.006, 0.005, 0.02, 14).translate(x, tapY - 0.032, fz - 0.005), M.white); own(new RoundedBoxGeometry(0.03, 0.04, 0.012, 2, 0.004).rotateX(0.2).translate(x, tapY + 0.002, fz + 0.016), col); } // the taps, their push levers (hot red, cold blue)
  for (const [x, c] of [[-0.03, 0xff5b3d], [0.03, 0x48d16a]]) own(new THREE.CircleGeometry(0.004, 16).translate(x, bayT + 0.03, 0.0005), new THREE.MeshBasicMaterial({ color: c })); // heating and power lights
  own(new RoundedBoxGeometry(W - 0.03, cabH - 0.42, 0.01, 2, 0.006).translate(0, 0.04 + (cabH - 0.42) / 2, 0.001), mats.foam); own(new RoundedBoxGeometry(0.012, 0.08, 0.012, 2, 0.004).translate(W / 2 - 0.05, cabH * 0.38, 0.008), dark); // the cabinet door, its pull
  own(new THREE.CylinderGeometry(0.075, 0.09, 0.03, 40).translate(0, cabH + 0.015, cz), dark); // the bottle's collar
  const bR = Math.min(0.135, W / 2 - 0.01), bH = Math.min(0.49, H - cabH - 0.02), y0 = cabH + 0.02, V2 = THREE.Vector2, pc = new THREE.MeshPhysicalMaterial({ color: 0x9fd3ea, roughness: 0.05, transmission: 0.85, thickness: 0.01, transparent: true, opacity: 0.5 });
  own(new THREE.LatheGeometry([new V2(0.0001, y0 - 0.005), new V2(0.028, y0 - 0.005), new V2(0.028, y0 + 0.05), new V2(bR * 0.55, y0 + 0.09), new V2(bR, y0 + 0.15), new V2(bR, y0 + bH - 0.03), new V2(bR * 0.92, y0 + bH), new V2(0.0001, y0 + bH)], 56).translate(0, 0, cz), pc); // the bottle, neck down
  for (let i = 0; i < 3; i++) own(new THREE.TorusGeometry(bR + 0.001, 0.003, 6, 56).rotateX(Math.PI / 2).translate(0, y0 + 0.2 + i * 0.1, cz), pc); // its moulded ribs
  own(new THREE.CylinderGeometry(bR - 0.005, 0.026, bH * 0.82, 48).translate(0, y0 + bH * 0.41 + 0.005, cz), new THREE.MeshPhysicalMaterial({ userData: { noGlass: true }, color: 0x7fc4e2, roughness: 0.05, transparent: true, opacity: 0.25, depthWrite: false })); // the water in it
  const cup = new THREE.Group(); group.add(cup); const oc = meshIn(cup), cupY = bayB + 0.013; oc(new THREE.LatheGeometry([new V2(0.0001, 0), new V2(0.024, 0), new V2(0.032, 0.09), new V2(0.03, 0.09), new V2(0.022, 0.003), new V2(0.0001, 0.003)], 32).translate(0.055, cupY, fz - 0.04), new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.6, side: THREE.DoubleSide })); // a paper cup under the cold tap
  const flow = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.0025, tapY - 0.045 - cupY - 0.03, 10).translate(0.055, (tapY - 0.045 + cupY + 0.03) / 2, fz - 0.005), new THREE.MeshPhysicalMaterial({ color: 0xcfeaf5, roughness: 0.05, transparent: true, opacity: 0.6 })); group.add(flow);
  cup.visible = flow.visible = false; group.userData.tick = (on) => { cup.visible = flow.visible = on; };
  group.userData.ctrlPt = new V3(0.055, tapY + 0.002, fz + 0.022); // the cold tap's lever, pushed
}
DETAIL.wdisp = [];
/* a glass beverage dispenser for a party table: a square mason jar with rounded corners (a raised emblem moulded in its front), a metal screw lid, a
   chrome tap near the foot, the jar set in a wire stand (a ring round its waist, splayed legs with curled feet). On Play the tap's lever is pushed
   and a glass under it fills */
function bevdispGeo(group, W, D, H) {
  const chrome = steel, own = meshIn(group), cz = -D / 2 - 0.04, V2 = THREE.Vector2, sH = 0.16, jw = W - 0.11, jh = H - sH - 0.06, jy = sH + 0.006;
  const gl = new THREE.MeshPhysicalMaterial({ color: 0xeef6f8, roughness: 0.04, transmission: 0.9, thickness: 0.008, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
  own(new RoundedBoxGeometry(jw, jh, jw, 5, 0.045).translate(0, jy + jh / 2, cz), gl); // the jar
  own(new THREE.LatheGeometry([new V2(jw * 0.45, 0), new V2(jw * 0.4, 0.02), new V2(0.068, 0.04), new V2(0.068, 0.05)], 48).translate(0, jy + jh - 0.012, cz), gl); // its shoulder up to the neck
  { const em = new THREE.Shape(); em.absellipse(0, 0, jw * 0.3, jh * 0.2, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absellipse(0, 0, jw * 0.27, jh * 0.17, 0, Math.PI * 2); em.holes.push(hole); own(new THREE.ExtrudeGeometry(em, { depth: 0.002, bevelEnabled: false, curveSegments: 40 }).translate(0, jy + jh * 0.58, 0.001 + cz + jw / 2), gl); } // the emblem's raised frame
  const drink = dv('bdrink') || 'lemon', col = drink === 'orange' ? 0xf08a24 : drink === 'berry' ? 0xe5484d : 0xeef3d6, lvl = jh * 0.78;
  own(new RoundedBoxGeometry(jw - 0.008, lvl, jw - 0.008, 4, 0.04).translate(0, jy + 0.004 + lvl / 2, cz), new THREE.MeshPhysicalMaterial({ userData: { noGlass: true }, color: col, roughness: 0.08, transparent: true, opacity: drink === 'lemon' ? 0.3 : 0.7, depthWrite: false })); // the drink in it
  if (drink === 'lemon') { const peel = new THREE.MeshStandardMaterial({ color: 0xf0cf2a, roughness: 0.5 }), pulp = new THREE.MeshStandardMaterial({ color: 0xf6ea9c, roughness: 0.6 }); for (const [x, z, a] of [[-0.03, 0.02, 0.2], [0.035, -0.01, -0.3], [0.0, -0.04, 0.5], [0.04, 0.045, 0.1]]) { own(new THREE.CylinderGeometry(0.028, 0.028, 0.005, 32).rotateX(a).translate(x, jy + lvl - 0.002, cz + z), peel); own(new THREE.CylinderGeometry(0.025, 0.025, 0.0056, 32).rotateX(a).translate(x, jy + lvl - 0.002, cz + z), pulp); } } // lemon slices floating on top
  own(new THREE.CylinderGeometry(0.076, 0.076, 0.035, 48).translate(0, jy + jh + 0.055, cz), mats.foam); for (let i = 0; i < 3; i++) own(new THREE.TorusGeometry(0.0765, 0.0018, 6, 48).rotateX(Math.PI / 2).translate(0, jy + jh + 0.044 + i * 0.011, cz), mats.foam); own(new THREE.CylinderGeometry(0.07, 0.074, 0.004, 48).translate(0, jy + jh + 0.074, cz), mats.foam); // the screw lid, its threads, its top: in the product's material (the stand in the frame's)
  const ty = jy + 0.04, fz = cz + jw / 2; own(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 20).rotateX(Math.PI / 2).translate(0, ty, fz + 0.004), chrome); own(new THREE.CylinderGeometry(0.011, 0.011, 0.04, 20).rotateX(Math.PI / 2).translate(0, ty, fz + 0.03), chrome); // the tap's nut and body
  own(new THREE.CylinderGeometry(0.007, 0.006, 0.026, 16).translate(0, ty - 0.017, fz + 0.042), chrome); own(new RoundedBoxGeometry(0.014, 0.04, 0.01, 2, 0.004).rotateX(-0.25).translate(0, ty + 0.03, fz + 0.04), chrome); // its spout, its lever
  const wire = frameMat(mats.foam), rr = 0.0045, ring = (y, half) => { const h = half; own(rodGeo(new V3(-h, y, cz - h), new V3(h, y, cz - h), rr), wire); own(rodGeo(new V3(h, y, cz - h), new V3(h, y, cz + h), rr), wire); own(rodGeo(new V3(h, y, cz + h), new V3(-h, y, cz + h), rr), wire); own(rodGeo(new V3(-h, y, cz + h), new V3(-h, y, cz - h), rr), wire); };
  ring(sH + 0.07, jw / 2 + 0.008); ring(sH, jw / 2 - 0.01); own(rodGeo(new V3(-jw / 2 + 0.01, sH, cz), new V3(jw / 2 - 0.01, sH, cz), rr), wire); own(rodGeo(new V3(0, sH, cz - jw / 2 + 0.01), new V3(0, sH, cz + jw / 2 - 0.01), rr), wire); // a ring round the jar's waist, the frame and cross under it
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = new V3(sx * (jw / 2 + 0.008), sH + 0.07, cz + sz * (jw / 2 + 0.008)), k = new V3(sx * (jw / 2 - 0.01), sH, cz + sz * (jw / 2 - 0.01)), f = new V3(sx * (jw / 2 + 0.035), rr - 0.003, cz + sz * (jw / 2 + 0.035));
    own(rodGeo(c, k, rr), wire); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([k, new V3(sx * (jw / 2 + 0.01), sH * 0.5, cz + sz * (jw / 2 + 0.01)), f, new V3(sx * (jw / 2 + 0.05), 0.014, cz + sz * (jw / 2 + 0.05)), new V3(sx * (jw / 2 + 0.042), 0.035, cz + sz * (jw / 2 + 0.042))]), 24, rr, 8), wire); } // the legs, splayed out, their feet curled up
  const cup = new THREE.Group(); group.add(cup); const oc = meshIn(cup); oc(new THREE.LatheGeometry([new V2(0.0001, 0), new V2(0.03, 0), new V2(0.032, 0.095), new V2(0.03, 0.095), new V2(0.028, 0.008), new V2(0.0001, 0.008)], 32).translate(0, 0, fz + 0.042), gl); // a glass under the tap
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.05, 28).translate(0, 0.034, fz + 0.042), new THREE.MeshPhysicalMaterial({ userData: { noGlass: true }, color: col, transparent: true, opacity: drink === 'lemon' ? 0.3 : 0.7 })); group.add(fill);
  const flow = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.002, ty - 0.03 - 0.06, 10).translate(0, (ty - 0.03 + 0.06) / 2, fz + 0.042), new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: 0.6 })); group.add(flow);
  cup.visible = fill.visible = flow.visible = false; group.userData.tick = (on) => { cup.visible = fill.visible = flow.visible = on; };
  group.userData.ctrlPt = new V3(0, ty + 0.045, fz + 0.04); // the tap's lever
}
DETAIL.bevdisp = [FRAME_ROW('solid'), { k: 'bdrink', ko: '음료', en: 'Drink', opts: [['lemon', '레몬물', 'Lemon water'], ['orange', '오렌지', 'Orange'], ['berry', '베리', 'Berry']], def: 'lemon' }];

/* an espresso machine for a café: a long body on steel legs, two (or three) group heads with portafilters, steam wands at each end, a hot-water tap, gauges, a cup-warmer tray with rails on top, a drip tray with grates */
function espressoGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), cz = -D / 2, legH = 0.05, n = +(dv('groups') ?? 2), steel = M.steel, bh = H - legH, dty = legH + 0.05;
  for (const sx of [-1, 1]) for (const z of [-0.08, -D + 0.06]) own(new THREE.CylinderGeometry(0.014, 0.018, legH, 16).translate(sx * (W / 2 - 0.06), legH / 2, z), steel); // the legs
  own(new RoundedBoxGeometry(W, bh * 0.22, D - 0.06, 3, 0.01).translate(0, legH + bh * 0.11, cz - 0.03), steel); // the base
  own(new RoundedBoxGeometry(W, bh * 0.78, D * 0.62, 4, 0.02).translate(0, legH + bh * 0.22 + bh * 0.39, -D + D * 0.31), mats.foam); // the body (the product's colour)
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.02, bh * 0.78, D * 0.62, 3, 0.008).translate(sx * (W / 2 - 0.01), legH + bh * 0.61, -D + D * 0.31), steel); // steel side panels
  const ty = H - 0.004; own(new THREE.BoxGeometry(W - 0.04, 0.008, D * 0.58).translate(0, ty, -D + D * 0.31), steel); const R = kit(group, steel); for (const z of [-D + 0.03, -D + D * 0.6]) R.rod(new V3(-W / 2 + 0.03, ty + 0.04, z), new V3(W / 2 - 0.03, ty + 0.04, z), 0.005); for (const sx of [-1, 1]) for (const z of [-D + 0.03, -D + D * 0.6]) R.rod(new V3(sx * (W / 2 - 0.03), ty, z), new V3(sx * (W / 2 - 0.03), ty + 0.04, z), 0.005); // the cup warmer and its rails
  for (let i = 0; i < 3; i++) own(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 32).translate(-W * 0.12 + i * W * 0.12, ty + 0.034, -D * 0.6), new THREE.MeshStandardMaterial({ color: 0xf6f5f1, roughness: 0.3 })); // cups warming
  const front = -D + D * 0.62, gy = legH + bh * 0.47;
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * Math.min(0.32, (W - 0.3) / Math.max(1, n - 1) * 0.9);
    own(new THREE.CylinderGeometry(0.026, 0.03, 0.06, 32).rotateX(Math.PI / 2).translate(x, gy + 0.036, front + 0.02), steel); // the group's neck, out of the body level (lying down)
    own(new THREE.CylinderGeometry(0.042, 0.046, 0.064, 40).translate(x, gy + 0.032, front + 0.05), steel); own(new THREE.CylinderGeometry(0.047, 0.047, 0.008, 40).translate(x, gy + 0.004, front + 0.05), steel); // the head, round, its rim at the bottom where the portafilter locks
    own(new THREE.CylinderGeometry(0.041, 0.034, 0.028, 32).translate(x, gy - 0.014, front + 0.05), steel); for (const a of [0.35, Math.PI + 0.35]) own(new THREE.BoxGeometry(0.014, 0.006, 0.01).translate(0.044, 0, 0).rotateY(a).translate(x, gy - 0.003, front + 0.05), steel); // the portafilter basket under it, its two lugs twisted into the rim
    { const pf = kit(group, steel); pf.rod(new V3(x, gy - 0.016, front + 0.084), new V3(x, gy - 0.02, front + 0.115), 0.007); } { const pf = kit(group, M.dark); pf.rod(new V3(x, gy - 0.02, front + 0.112), new V3(x, gy - 0.032, front + 0.22), 0.012); } // its handle, level, out toward the barista: a steel shank, then the grip
    own(new THREE.CylinderGeometry(0.004, 0.003, 0.02, 12).translate(x - 0.012, gy - 0.036, front + 0.05), steel); own(new THREE.CylinderGeometry(0.004, 0.003, 0.02, 12).translate(x + 0.012, gy - 0.036, front + 0.05), steel); // its spouts
    own(new RoundedBoxGeometry(0.06, 0.03, 0.012, 2, 0.004).translate(x, gy + 0.115, front + 0.006), M.black); for (let k = 0; k < 4; k++) own(new THREE.CylinderGeometry(0.004, 0.004, 0.003, 12).rotateX(Math.PI / 2).translate(x - 0.021 + k * 0.014, gy + 0.115, front + 0.013), M.white); // the key pad over it
    own(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 32).rotateX(Math.PI / 2).translate(x, gy + 0.2, front + 0.006), steel); own(new THREE.CircleGeometry(0.024, 32).translate(x, gy + 0.2, front + 0.0125), new THREE.MeshStandardMaterial({ color: 0xf4f2ea, roughness: 0.4 })); own(new THREE.BoxGeometry(0.002, 0.018, 0.001).rotateZ(-0.6).translate(x, gy + 0.2, front + 0.013), new THREE.MeshStandardMaterial({ color: 0xc23b2b })); } // a pressure gauge
  for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.08), wd = kit(group, steel); own(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 20).translate(x, gy + 0.12, front + 0.02), steel); own(new THREE.SphereGeometry(0.022, 20, 12).translate(x, gy + 0.155, front + 0.02), M.dark); wd.rod(new V3(x, gy + 0.1, front + 0.03), new V3(x + sx * 0.02, gy - 0.12, front + 0.09), 0.005); } // the steam wands under their knobs
  { const hw = kit(group, steel); hw.rod(new V3(0, gy + 0.02, front - 0.002), new V3(0, gy + 0.02, front + 0.03), 0.006); hw.rod(new V3(0, gy + 0.02, front + 0.03), new V3(0, gy - 0.03, front + 0.032), 0.005); } // the hot-water tap, out of the body and down
  { // the working parts: a cup under each group, coffee running from the first group's spouts, steam from the left wand, the pressed key lit; shown on Play
    const cup = new THREE.MeshStandardMaterial({ color: 0xf6f5f1, roughness: 0.3 }), cupY = dty + 0.02, cupH = 0.055, sp = Math.min(0.32, (W - 0.3) / Math.max(1, n - 1) * 0.9), x0 = (-(n - 1) / 2) * sp;
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * sp, cz2 = front + 0.05; own(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.02, 0), new THREE.Vector2(0.028, cupH * 0.6), new THREE.Vector2(0.03, cupH), new THREE.Vector2(0.027, cupH), new THREE.Vector2(0.025, cupH * 0.6), new THREE.Vector2(0.017, 0.006), new THREE.Vector2(0, 0.006)], 32).translate(x, cupY, cz2), cup); own(new THREE.TorusGeometry(0.012, 0.003, 6, 16, Math.PI * 1.2).rotateZ(-Math.PI * 0.6).translate(x + 0.034, cupY + cupH * 0.55, cz2), cup); own(new THREE.CylinderGeometry(0.045, 0.045, 0.004, 32).translate(x, cupY + 0.002, cz2), cup); } // espresso cups on saucers, on the grate
    const crema = new THREE.MeshStandardMaterial({ color: 0x6b3f1f, roughness: 0.3, emissive: 0x2a1408, emissiveIntensity: 0.3 }), brew = new THREE.Group(); group.add(brew); const ob = meshIn(brew), top = gy - 0.046, bot = cupY + cupH * 0.5;
    for (const dx of [-0.012, 0.012]) ob(new THREE.CylinderGeometry(0.0018, 0.0012, top - bot, 8).translate(x0 + dx, (top + bot) / 2, front + 0.05), crema); ob(new THREE.CylinderGeometry(0.024, 0.024, 0.002, 24).translate(x0, cupY + cupH * 0.5, front + 0.05), crema); // two thin streams, coffee rising in the cup
    const steam = new THREE.Group(); group.add(steam); const os = meshIn(steam), wx = -(W / 2 - 0.08) - 0.02, smat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false, roughness: 1 }); for (let i = 0; i < 10; i++) os(new THREE.SphereGeometry(0.006 + i * 0.0025, 12, 8).translate(wx + Math.sin(i * 1.7) * 0.006 * i * 0.4, gy - 0.115 + i * 0.022, front + 0.095 + i * 0.004), smat); // a plume off the wand's tip
    const lit = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9fd8ff, emissiveIntensity: 0.25 }), key = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 16).rotateX(Math.PI / 2).translate(x0 - 0.021, gy + 0.115, front + 0.0135), lit); group.add(key); // the pressed key
    brew.visible = steam.visible = false; group.userData.tick = (on) => { brew.visible = steam.visible = on; lit.emissiveIntensity = on ? 1.6 : 0.25; };
    own(new RoundedBoxGeometry(0.03, 0.05, 0.012, 2, 0.004).translate(-W / 2 + 0.06, legH + bh * 0.3, front + 0.004), M.black); own(new RoundedBoxGeometry(0.02, 0.022, 0.01, 2, 0.003).rotateX(-0.25).translate(-W / 2 + 0.06, legH + bh * 0.3 + 0.008, front + 0.012), M.lit); // the power rocker, lit
    own(new RoundedBoxGeometry(0.03, 0.03, 0.01, 2, 0.004).translate(0, gy + 0.115, front + 0.004), M.black); own(new THREE.CircleGeometry(0.008, 20).translate(0, gy + 0.115, front + 0.0095), M.white); // the hot-water key
  }
  const tw = W - 0.12, td = D - D * 0.62 - 0.02; own(new THREE.BoxGeometry(tw, 0.04, td).translate(0, dty, front + td / 2), steel); for (let i = 0; i < 30; i++) own(new THREE.BoxGeometry(0.004, 0.003, td * 0.9).translate(-tw / 2 + 0.02 + (i * (tw - 0.04)) / 29, dty + 0.021, front + td / 2), M.dark); // the drip tray, its grate slots
  group.userData.ctrlPt = new V3((-(n - 1) / 2) * Math.min(0.32, (W - 0.3) / Math.max(1, n - 1) * 0.9), gy + 0.115, front + 0.014);
}
/* a nightstand in nine forms: metal frame with a drawer and shelf, a cabinet with a drawer over a cubby, a C-shaped side table, a box on splayed legs, two shelves on round posts, an upholstered cube, two drawers, two shelves on black legs, a drawer box on a pedestal */
function nightGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = dv('nstyle') || 'drawer2', wood = dv('nmat') === 'wood', B = wood ? TOP_MAT.wood : mats.foam, blk = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.5, metalness: 0.3 }), K = kit(group, B), X = kit(group, blk), t = 0.018, dOpen = dv('ndrawer') === 'open' ? D * 0.4 : 0;
  const drawer = (y, h, w, x = 0, open = 0) => { const g = new THREE.Group(); g.position.z = open; group.add(g); const k = kit(g, B), o = meshIn(g); k.box(w - 0.006, h - 0.006, 0.018, x, y + h / 2, -0.009, 0, 0.003); if (open) { k.box(w - 0.05, h * 0.7, 0.012, x, y + h * 0.4, -D + 0.04); for (const sx of [-1, 1]) k.box(0.012, h * 0.7, D - 0.06, x + sx * (w / 2 - 0.03), y + h * 0.4, -D / 2 + 0.005); k.box(w - 0.05, 0.01, D - 0.06, x, y + 0.012, -D / 2 + 0.005); o(new THREE.BoxGeometry(w * 0.4, 0.006, D * 0.3).translate(x, y + 0.02, -D * 0.4), mats.paper); } return g; }; // a drawer: front, with its box when pulled out
  const carcass = (y0, h) => { for (const sx of [-1, 1]) K.box(t, h, D, sx * (W / 2 - t / 2), y0 + h / 2, cz); K.box(W, t, D, 0, y0 + h - t / 2, cz); K.box(W - 2 * t, t, D, 0, y0 + t / 2, cz); K.box(W - 2 * t, h - 2 * t, 0.006, 0, y0 + h / 2, -D + 0.003); };
  if (st === 'metal') { const top = H * 0.55; for (const sx of [-1, 1]) for (const sz of [0, 1]) X.box(0.018, H - 0.004, 0.018, sx * (W / 2 - 0.009), (H - 0.004) / 2, -0.009 - sz * (D - 0.018)); for (const y of [0.04, top]) { for (const sz of [0, 1]) X.box(W, 0.018, 0.018, 0, y, -0.009 - sz * (D - 0.018)); for (const sx of [-1, 1]) X.box(0.018, 0.018, D, sx * (W / 2 - 0.009), y, cz); } K.box(W - 0.036, 0.016, D - 0.036, 0, 0.14, cz); K.box(W - 0.036, 0.016, D - 0.036, 0, 0.14, cz); for (const sx of [-1, 1]) X.box(0.012, 0.012, D - 0.036, sx * (W / 2 - 0.024), 0.13, cz); // the frame, a low shelf on its rails
    carcass(top + 0.009, H - top - 0.009); const dg = drawer(top + 0.03, H - top - 0.06, W - 0.06, 0, dOpen); kit(dg, blk).box(0.1, 0.008, 0.01, 0, top + 0.03 + (H - top - 0.06) * 0.72, 0.003); }
  else if (st === 'cube') { const dh = H * 0.36; carcass(0.02, H - 0.02); K.box(W - 2 * t, t, D - 0.02, 0, H - dh - 0.02, cz - 0.01); drawer(H - dh, dh - 0.02, W - 2 * t, 0, dOpen); own(new RoundedBoxGeometry(W - 0.04, 0.02, D - 0.06, 2, 0.004).translate(0, 0.01, cz - 0.02), blk); }
  else if (st === 'cside') { const tw = W, td = D, s = new THREE.Shape(); s.absellipse(0, 0, tw / 2, td / 2, 0, Math.PI * 2); const top = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 48 }).rotateX(-Math.PI / 2); own(top.clone().translate(0, H - 0.026, cz), B); own(new THREE.ExtrudeGeometry((() => { const b = new THREE.Shape(); b.absellipse(0, 0, tw * 0.42, td * 0.42, 0, Math.PI * 2); return b; })(), { depth: 0.014, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 48 }).rotateX(-Math.PI / 2).translate(0, 0.003, cz), B); own(new RoundedBoxGeometry(0.05, H - 0.05, 0.05, 3, 0.012).translate(-tw * 0.32, H / 2, cz), B); } // an oval top, a post at one end over an oval foot: slides over a sofa's or bed's edge
  else if (st === 'legs') { const lh = H * 0.24, bx = H - lh; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = kit(group, B); l.rod(new V3(sx * (W / 2 - 0.06), lh + 0.01, cz + sz * (D / 2 - 0.06)), new V3(sx * (W / 2 - 0.035), 0.004, cz + sz * (D / 2 - 0.035)), 0.014); } own(new RoundedBoxGeometry(W, bx, D, 3, 0.01).translate(0, lh + bx / 2, cz), B); own(new THREE.BoxGeometry(W - 0.04, 0.03, 0.004).translate(0, lh + 0.02, 0.0005), B); drawer(lh + bx * 0.42, bx * 0.5, W - 0.04, 0, dOpen); own(new THREE.BoxGeometry(W - 0.04, 0.003, 0.002).translate(0, lh + bx * 0.4, 0.001), blk); } // a box on splayed legs: a drawer, a shelf gap under it
  else if (st === 'posts') { const pr = 0.016; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (W / 2 - 0.03), z = cz + sz * (D / 2 - 0.03); own(new THREE.CylinderGeometry(pr, pr, H + 0.02, 24).translate(x, (H + 0.02) / 2, z), TOP_MAT.wood); } for (const y of [H * 0.2, H - 0.009]) own(new RoundedBoxGeometry(W, 0.018, D, 2, 0.004).translate(0, y, cz), B); } // two boards on four round posts that poke through the top
  else if (st === 'soft') { own(new RoundedBoxGeometry(W, H - 0.01, D, 8, Math.min(W, D) * 0.18).translate(0, (H - 0.01) / 2 + 0.01, cz), Object.assign(new THREE.MeshPhysicalMaterial({ roughness: 1, sheen: 0.7, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff) }), { color: mats.foam.color })); for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12).translate(sx * (W / 2 - 0.05), 0.005, cz + sz * (D / 2 - 0.05)), blk); } // an upholstered cube with soft round edges
  else if (st === 'tier2') { const lr = 0.02; for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(lr, lr, H - 0.02, 24).translate(sx * (W / 2 - 0.06), (H - 0.02) / 2, cz + sz * (D / 2 - 0.06)), blk); for (const y of [H * 0.28, H - 0.011]) own(new RoundedBoxGeometry(W, 0.022, D, 3, 0.03).translate(0, y, cz), B); own(new RoundedBoxGeometry(W - 0.04, 0.012, D - 0.04, 2, 0.004).translate(0, H * 0.28 + 0.016, cz), B); } // two rounded boards (the lower with a lip) on black legs
  else if (st === 'pedestal') { const bh = H * 0.3; own(new RoundedBoxGeometry(W, bh, D, 3, 0.008).translate(0, H - bh / 2, cz), B); drawer(H - bh + 0.02, bh - 0.04, W - 0.03, 0, dOpen); own(new THREE.CylinderGeometry(0.03, 0.03, H - bh - 0.02, 24).translate(0, (H - bh) / 2 + 0.01, cz), B); own(new THREE.CylinderGeometry(Math.min(W, D) * 0.45, Math.min(W, D) * 0.46, 0.022, 48).translate(0, 0.011, cz), B); }
  else { carcass(0.03, H - 0.03); own(new THREE.BoxGeometry(W - 0.03, 0.03, D - 0.03).translate(0, 0.015, cz - 0.01), B); const n = st === 'drawer1' ? 1 : 2, fh = (H - 0.03 - 2 * t) / n; for (let i = 0; i < n; i++) { const y = 0.03 + t + i * fh; drawer(y, fh, W - 2 * t, 0, i === n - 1 ? dOpen : 0); own(new THREE.BoxGeometry(W * 0.4, 0.004, 0.01).translate(0, y + fh - 0.008, 0.002), new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.25 })); } } // a box of two drawers, a finger groove along each top edge
}
/* a bathroom shelf: tiers of trays on tubular posts, rectangular or a corner triangle, the trays perforated */
const dotsTex = (() => { let m = null; return () => { if (m) return m; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(30,30,30,0.55)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(16 + i * 32 + (j % 2) * 16, 16 + j * 32, 7, 0, Math.PI * 2); g.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; m = t; return t; }; })();
function bathshelfGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, n = +(dv('tiers2') ?? 3), tri = (S.style || dv('bsform')) === 'corner' || dv('bsform') === 'corner', pr = 0.011, lip = 0.03;
  const pts = tri ? [[-W / 2, 0], [W / 2, 0], [0, -D]] : [[-W / 2, 0], [W / 2, 0], [W / 2, -D], [-W / 2, -D]], inset = (p) => [p[0] * 0.92, (p[1] - cz) * 0.88 + cz];
  const posts = pts.map(inset); for (const [x, z] of posts) { own(new THREE.CylinderGeometry(pr, pr, H - 0.01, 20).translate(x, (H - 0.01) / 2 + 0.01, z), mats.foam); own(new THREE.CylinderGeometry(pr * 1.3, pr * 1.4, 0.012, 20).translate(x, 0.006, z), mats.foam); }
  const shp = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? shp.lineTo(x, -z) : shp.moveTo(x, -z))); shp.closePath();
  const tex = dotsTex().clone(); tex.needsUpdate = true; tex.repeat.set(W / 0.06, D / 0.06); const dots = new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.8 });
  for (let i = 0; i < n; i++) { const y = 0.12 + (i * (H - 0.16)) / Math.max(1, n - 1), last = i === n - 1;
    own(new THREE.ExtrudeGeometry(shp, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.002, bevelSegments: 2 }).rotateX(-Math.PI / 2).translate(0, y - 0.006, 0), mats.foam); // the tray's floor
    if (!last) { const flat = new THREE.ShapeGeometry(shp); const uv = flat.attributes.uv, p = flat.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, (p.getX(k) + W / 2) / W, p.getY(k) / D); own(flat.rotateX(-Math.PI / 2).translate(0, y + 0.0015, 0), dots); } // the holes (the top tray solid)
    for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = (last ? 2.2 : 1) * lip; own(new RoundedBoxGeometry(len + 0.006, h, 0.006, 2, 0.002).rotateY(-ang).translate((a[0] + b[0]) / 2, y + h / 2 - 0.004, (a[1] + b[1]) / 2), mats.foam); } } // the walls round it, deeper on the top tray
}
/* a wall shelf in five kinds: wire ladders carrying boards (string style), one board hung on wire hooks, a panel with thin shelves, floating boards with a lip and a light under them, a plain floating board */
function wshelfGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = dv('wsform') || 'string', n = +(dv('wstiers') ?? 3), wood = dv('wsmat') === 'wood', B = wood ? TOP_MAT.wood : mats.foam, wire = new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.4, metalness: 0.4 }), X = kit(group, wire), t = 0.018;
  const ys = (k, lo, hi) => (n === 1 ? (lo + hi) / 2 : lo + ((hi - lo) * k) / (n - 1));
  if (st === 'string') { for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.01); X.rod(new V3(x, 0, -D + 0.004), new V3(x, H, -D + 0.004), 0.003); X.rod(new V3(x, 0, -0.01), new V3(x, H * 0.9, -0.01), 0.003); X.rod(new V3(x, H * 0.9, -0.01), new V3(x, H, -D * 0.5), 0.003); for (let k = 0; k < 6; k++) { const y = 0.03 + (k * (H - 0.05)) / 5; X.rod(new V3(x, y, -D + 0.004), new V3(x, y, -0.01), 0.0022); } own(new THREE.CylinderGeometry(0.005, 0.005, 0.004, 12).rotateX(Math.PI / 2).translate(x, H - 0.02, -D + 0.002), wire); } // two wire ladders screwed to the wall
    for (let k = 0; k < n; k++) { const y = ys(k, 0.03, H - 0.05); own(new THREE.BoxGeometry(W - 0.03, t, D - 0.008).translate(0, y + 0.003 + t / 2, cz - 0.002), B); own(new THREE.BoxGeometry(W - 0.03, t * 0.4, 0.002).translate(0, y + 0.003 + t / 2, cz - 0.002 + (D - 0.008) / 2 + 0.0009), TOP_MAT.wood); } } // the boards, a ply edge at the front
  else if (st === 'wire') { own(new RoundedBoxGeometry(W, t, D, 2, 0.003).translate(0, 0.03 + t / 2, cz), B); for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.012); X.rod(new V3(x, 0.03, -0.012), new V3(x, H - 0.02, -D + 0.008), 0.0025); X.rod(new V3(x, 0.03, -0.012), new V3(x, 0.03, -D + 0.008), 0.0025); X.rod(new V3(x, 0.03, -D + 0.008), new V3(x, H - 0.02, -D + 0.008), 0.0025); own(new THREE.TorusGeometry(0.008, 0.0025, 6, 16, Math.PI).translate(x, H - 0.02, -D + 0.008).rotateY(0), wire); } } // a board in two wire triangles, hooked at the top
  else if (st === 'panel') { own(new THREE.BoxGeometry(W, H, 0.012).translate(0, H / 2, -D + 0.006), B); for (let k = 0; k < n; k++) { const y = ys(k, 0.01, H - 0.012); own(new THREE.BoxGeometry(W, 0.006, D - 0.012).translate(0, y + 0.003, cz + 0.006), B); } } // a back panel, thin shelves standing off it
  else { const led = st === 'float'; for (let k = 0; k < n; k++) { const y = ys(k, 0, H - 0.04); own(new RoundedBoxGeometry(W, 0.04, D, 2, 0.003).translate(0, y + 0.02, cz), B); if (led) { own(new THREE.BoxGeometry(W - 0.02, 0.016, 0.012).translate(0, y + 0.048, -D + 0.012), B); own(new THREE.BoxGeometry(W - 0.06, 0.003, 0.008).translate(0, y - 0.0012, -0.03), new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc06a, emissiveIntensity: 1.4 })); } } } // thick boards with hidden brackets; with a lip at the back and a warm strip light under the front
}

/* ---------- a motion bed: a home bed or a care bed, one person or two (two beds side by side, or one wide bed), the back and the knees raised ---------- */
const mbedLay = () => { const care = (dv('mkind') || 'home') === 'care', W = S.w / 1000, D = S.d / 1000, fr = care ? 0.06 : 0.06, ml = D - 2 * fr - (care ? 0.06 : 0.04), mt = care ? 0.11 : 0.2, dk = care ? clamp(+(dv('mdeck') ?? 480), 380, 760) / 1000 - mt : 0.3, twin = dv('mtwin') || 'single', a = deg(clamp(+(dv('mback') ?? 40), 0, 75)), kn = deg(clamp(+(dv('mknee') ?? 15), 0, 35)), Lb = ml * 0.48, Ls = ml * 0.12, Lt = ml * 0.2;
  const hz = -fr - ml + Lb, n = twin === 'split' ? 2 : 1, dw = n === 2 ? (W - (care ? 0.12 : 0.1) - 0.012) / 2 : W - (care ? 0.12 : 0.1); return { care, W, D, fr, ml, mt, dk, top: dk + mt, twin, n, dw, a, kn, Lb, Ls, Lt, hz, zf: -fr }; };
const mbedLie = () => S.source === 'box' && S.look === 'mbed' && S.mode === 'use' && !carried() && S.place === 'floor';
function mbedGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), L = mbedLay(), cz = -D / 2, cloth = new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.95 }), band = new THREE.MeshStandardMaterial({ color: L.care ? 0x3d4a5c : 0x8d8f93, roughness: 0.9 }), steel = new THREE.MeshStandardMaterial({ color: 0xe9e9e6, roughness: 0.4, metalness: 0.3 }), plastic = mats.foam;
  const soft = Object.assign(new THREE.MeshPhysicalMaterial({ roughness: 1, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff) }), { color: mats.foam.color });
  const mat = L.care ? new THREE.MeshStandardMaterial({ color: 0x3d4a5c, roughness: 0.6 }) : cloth; // the care bed's mattress: a wipe-clean cover
  const deck = (x, w, a, kn) => { // the hinged deck and its mattress, sections chained: back (up from the hinge), seat (flat), thigh (up), calf (down again)
    const sec = (g, len, dir) => { const o = meshIn(g), z0 = dir * len / 2; o(new THREE.BoxGeometry(w, 0.012, len - 0.004).translate(0, 0.006, z0), M.dark); o(new RoundedBoxGeometry(w, L.mt, len + 0.01, 3, Math.min(0.03, L.mt * 0.3)).translate(0, 0.012 + L.mt / 2, z0), mat); if (!L.care) o(new THREE.BoxGeometry(w + 0.002, L.mt * 0.45, len + 0.012).translate(0, 0.012 + L.mt * 0.32, z0), band); }; // the board, the mattress (a band round a home mattress's sides)
    const root = new THREE.Group(); root.position.set(x, L.dk, L.hz); group.add(root);
    const back = new THREE.Group(); back.rotation.x = a; root.add(back); sec(back, L.Lb, -1);
    const pl = meshIn(back); const ps = mbedLie() && S.A && !S.A.lyingOff ? clamp(lieHeadS(S.A, lieHipOff(S.A, 0.12)) + 0.15, 0.12, L.Lb - 0.13) : L.Lb - 0.2; const pt = 0.08 * (S.A ? Math.min(1, S.A.H / (S.scale || 1) / 1.725) ** 2 : 1); pl(new RoundedBoxGeometry(Math.min(w * 0.75, 0.62), pt, 0.26, 4, pt * 0.44).translate(0, 0.012 + L.mt + pt / 2 - 0.01, -ps), cloth); // thinner for a small person, whose head sits further back off the line of the back // the pillow, under the head of the person lying there
    const seat = new THREE.Group(); root.add(seat); sec(seat, L.Ls, 1);
    const th = new THREE.Group(); th.position.z = L.Ls; th.rotation.x = -kn; root.add(th); sec(th, L.Lt, 1);
    const calf = new THREE.Group(); calf.position.z = L.Lt; calf.rotation.x = kn * 1.12; th.add(calf); sec(calf, L.ml - L.Lb - L.Ls - L.Lt, 1);
  };
  const side = dv('mside') || 'both';
  if (L.n === 2) { const off = (L.dw + 0.012) / 2; deck(-off, L.dw, L.a, L.kn); deck(off, L.dw, side === 'one' ? 0 : L.a, side === 'one' ? 0 : L.kn); } else deck(0, L.dw, L.a, L.kn);
  if (!L.care) { // a home bed: an upholstered base round the decks (two bases side by side when split), the lifting frame dark under them, an upholstered headboard
    const parts = L.n === 2 ? [[-W / 4, W / 2 - 0.004], [W / 4, W / 2 - 0.004]] : [[0, W]];
    for (const [x, w] of parts) { const bz = cz + 0.04; own(new RoundedBoxGeometry(w, L.dk - 0.06, D - (dv('mhb') === 'off' ? 0.08 : 0.12), 4, 0.03).translate(x, 0.02 + (L.dk - 0.06) / 2, cz + (dv('mhb') === 'off' ? 0.04 : 0.03)), soft); own(new THREE.BoxGeometry(w - 0.12, 0.06, D - 0.3).translate(x, L.dk - 0.03, bz), M.dark); for (const sx of [-1, 1]) for (const z of [bz - D * 0.4, bz + D * 0.4]) own(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 12).translate(x + sx * (w / 2 - 0.08), 0.01, z), M.dark); } // the base, the lift's frame showing under the raised deck, feet
    if (dv('mhb') !== 'off') { const hh = H, hw = W + 0.04, s = new THREE.Shape(); s.moveTo(-hw / 2, 0); s.lineTo(hw / 2, 0); s.lineTo(hw / 2, hh * 0.78); s.quadraticCurveTo(hw / 2, hh, hw / 2 - 0.2, hh); s.lineTo(-hw / 2 + 0.2, hh); s.quadraticCurveTo(-hw / 2, hh, -hw / 2, hh * 0.78); s.closePath(); own(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 16 }).translate(0, 0, -D + 0.02), soft); } // the headboard, soft round corners
    group.userData.ctrlPt = new V3(W / 2 - 0.02, L.dk * 0.6, cz); return; }
  // a care bed: a steel frame on casters, head and foot boards in moulded plastic with hand holds, side rails, an overbed table if asked
  const fw = W - 0.06, fy = L.dk - 0.06; for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.05, 0.05, D - 0.16).translate(sx * fw / 2, fy, cz), steel); for (const z of [-0.12, -D + 0.12, cz]) own(new THREE.BoxGeometry(fw, 0.04, 0.04).translate(0, fy, z), steel); // the frame
  own(new THREE.BoxGeometry(0.06, fy - 0.1, 0.06).translate(0, 0.1 + (fy - 0.1) / 2, cz), steel); own(new THREE.BoxGeometry(fw * 0.9, 0.05, 0.08).translate(0, 0.14, cz), steel); kit(group, M.dark).rod(new V3(0, 0.1 + (fy - 0.1) * 0.6, cz - 0.03), new V3(0, fy - 0.02, L.hz + 0.12), 0.026); // the lift column, its foot, the actuator
  for (const sx of [-1, 1]) for (const z of [-0.08, -D + 0.08]) { const x = sx * (fw / 2 - 0.01); own(new THREE.BoxGeometry(0.05, fy - 0.12, 0.05).translate(x, 0.12 + (fy - 0.12) / 2, z), steel); own(new THREE.CylinderGeometry(0.05, 0.05, 0.025, 24).rotateZ(Math.PI / 2).translate(x, 0.05, z + 0.02), M.dark); own(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 16).rotateZ(Math.PI / 2).translate(x, 0.05, z + 0.02), M.steel); own(new THREE.BoxGeometry(0.05, 0.04, 0.06).translate(x, 0.1, z + 0.01), M.steel); } // the legs and their casters
  const board = (z, h, dir) => { const s = new THREE.Shape(), w = W, r = 0.08; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - r); s.quadraticCurveTo(w / 2, h, w / 2 - r, h); s.lineTo(-w / 2 + r, h); s.quadraticCurveTo(-w / 2, h, -w / 2, h - r); s.closePath(); for (const sx of [-1, 1]) { const p = new THREE.Path(), hx = sx * (w / 2 - 0.16), hy = h - 0.07; p.moveTo(hx - 0.08, hy - 0.025); p.lineTo(hx + 0.08, hy - 0.025); p.quadraticCurveTo(hx + 0.1, hy, hx + 0.08, hy + 0.025); p.lineTo(hx - 0.08, hy + 0.025); p.quadraticCurveTo(hx - 0.1, hy, hx - 0.08, hy - 0.025); s.holes.push(p); } // two hand holds near the top
    own(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 10 }).translate(0, fy - 0.1, z - 0.02), plastic); own(new RoundedBoxGeometry(W - 0.32, (h - 0.1) * 0.42, 0.012, 2, 0.006).translate(0, fy - 0.1 + h * 0.42, z + dir * 0.03), new THREE.MeshStandardMaterial({ color: 0xc58b52, roughness: 0.55 })); }; // the board, a wood-look panel on its inside face
  board(-D + 0.04, H - fy + 0.1, 1); board(-0.04, Math.max(0.3, (H - fy + 0.1) * 0.82), -1);
  const rail = dv('mrail') || 'up'; if (rail !== 'off') { const ry = rail === 'up' ? L.top + 0.28 : L.top + 0.02, rl = L.Lb + L.Ls + 0.15; for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.035), z0 = L.hz - L.Lb + 0.05, R = kit(group, M.steel); R.rod(new V3(x, ry, z0), new V3(x, ry, z0 + rl), 0.012); R.rod(new V3(x, ry - 0.2, z0), new V3(x, ry - 0.2, z0 + rl), 0.009); for (let i = 0; i <= 5; i++) R.rod(new V3(x, ry - 0.2, z0 + (i * rl) / 5), new V3(x, ry, z0 + (i * rl) / 5), 0.007); for (const z of [z0 + 0.08, z0 + rl - 0.08]) R.rod(new V3(x, fy, z), new V3(x, ry - 0.2, z), 0.009); } } // aluminium side rails along the back half
  if (dv('mtable') === 'on') { const ty = L.top + 0.33, tz = L.hz + L.Ls + 0.05, R = kit(group, M.steel); own(new RoundedBoxGeometry(W - 0.04, 0.022, 0.42, 3, 0.012).translate(0, ty, tz), plastic); own(new RoundedBoxGeometry(W - 0.1, 0.012, 0.36, 2, 0.006).translate(0, ty + 0.012, tz), new THREE.MeshStandardMaterial({ color: 0xf6f5f1, roughness: 0.4 })); for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.01); R.rod(new V3(x, fy, tz), new V3(x, ty - 0.01, tz), 0.014); own(new THREE.BoxGeometry(0.06, 0.03, 0.06).translate(x, fy + 0.02, tz), M.dark); } } // the overbed table: a top across the bed on two posts clamped to the frame
  own(new RoundedBoxGeometry(0.05, 0.12, 0.025, 2, 0.01).translate(W / 2 + 0.015, L.top + 0.05, L.hz + 0.15), plastic); { const k = new THREE.CatmullRomCurve3([new V3(W / 2 - 0.03, fy, L.hz), new V3(W / 2 + 0.03, fy + 0.05, L.hz + 0.08), new V3(W / 2 + 0.015, L.top - 0.01, L.hz + 0.15)]); own(new THREE.TubeGeometry(k, 12, 0.003, 6), M.dark); } // the hand control on its cord
  group.userData.ctrlPt = new V3(W / 2 + 0.03, L.top + 0.07, L.hz + 0.15);
}

/* ---------- a wardrobe with choices: doors (2-4, a mirror on one), drawers under them, what is inside (a rail, two rails, shelves, or half and half), clothes in it; doors shut, open or none ---------- */
const CLOTH_COLS = [0xe9e4da, 0x2f3a4a, 0x9a7b5c, 0x3f5a46, 0xc9ccd2, 0x7b2f35, 0x1f1f22, 0xd8c39b, 0xbfc8d6, 0xe8d9c4];
function hangClothes(group, x0, x1, ry, zc, maxLen, depth, seed = 5, railR = 0.012) { // shirts and coats on hangers, side-on along a rail
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), n = Math.max(1, Math.floor((x1 - x0) / 0.07)), wood = TOP_MAT.wood;
  for (let i = 0; i < n; i++) { const x = x0 + 0.04 + ((x1 - x0 - 0.08) * i) / Math.max(1, n - 1); if (x0 < -0.2 && x1 > 0.2 && Math.abs(x) < 0.13) continue; /* a space left in the middle of the rail, where the person reaches in */ const g = new THREE.Group(); g.position.set(x, ry + railR - 0.0165, zc); g.rotation.y = Math.PI / 2; group.add(g); const m = meshIn(g), sw = Math.min(depth * 0.9, 0.44), L = Math.min(maxLen, 0.55 + rnd() * 0.5), coat = rnd() < 0.3;
    m(new THREE.TorusGeometry(0.018, 0.0016, 6, 16, Math.PI * 1.3).rotateZ(-Math.PI / 2), mats.metal); m(new THREE.CylinderGeometry(0.0016, 0.0016, 0.04, 6).translate(0, -0.036, 0), mats.metal); m(new THREE.BoxGeometry(sw, 0.012, 0.012).translate(0, -0.06, 0), wood);
    const sh = new THREE.Shape(), hw = sw / 2, nk = 0.045, y0 = -0.055; sh.moveTo(-nk, y0); sh.lineTo(-hw, y0 - 0.05); sh.lineTo(-hw - 0.025, y0 - L * 0.6); sh.lineTo(-hw + 0.025, y0 - L * 0.6); sh.lineTo(-hw + 0.035, y0 - L); sh.lineTo(hw - 0.035, y0 - L); sh.lineTo(hw - 0.025, y0 - L * 0.6); sh.lineTo(hw + 0.025, y0 - L * 0.6); sh.lineTo(hw, y0 - 0.05); sh.lineTo(nk, y0); sh.quadraticCurveTo(0, y0 - 0.03, -nk, y0);
    m(new THREE.ExtrudeGeometry(sh, { depth: coat ? 0.04 : 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }).translate(0, 0, -(coat ? 0.02 : 0.01)), new THREE.MeshStandardMaterial({ color: CLOTH_COLS[(i + seed) % CLOTH_COLS.length], roughness: 0.92 })); }
}
function foldedStacks(group, x0, x1, y, zc, depth, maxH, seed = 3) { // folded clothes in piles on a shelf
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), n = Math.max(1, Math.floor((x1 - x0) / 0.3)), w = Math.min(0.28, (x1 - x0) / n - 0.03);
  for (let i = 0; i < n; i++) { const cx = x0 + ((i + 0.5) * (x1 - x0)) / n; let yy = y; const k = 2 + Math.floor(rnd() * 4); for (let j = 0; j < k && yy - y < maxH - 0.05; j++) { const h = 0.035 + rnd() * 0.02; const own = meshIn(group); own(new RoundedBoxGeometry(w, h, Math.min(depth * 0.75, 0.3), 2, 0.012).translate(cx + (rnd() - 0.5) * 0.01, yy + h / 2, zc), new THREE.MeshStandardMaterial({ color: CLOTH_COLS[(i * 3 + j + seed) % CLOTH_COLS.length], roughness: 0.95 })); yy += h; } }
}
function wardrobeSolid(group, W, D, H, mat) {
  const B = topMat(mat), K = kit(group, B), X = kit(group, mats.frame), base = 0.06, t = 0.02, zb = -0.02, cd = D - 0.02, cz = zb - cd / 2;
  const nDr = Math.round(clamp(+(dv('wdrw') ?? 0), 0, 3)), drH = 0.2, y0 = base + nDr * drH, nd = +(dv('wdoors') ?? 0) || (W < 1.1 ? 2 : W < 1.6 ? 3 : 4), dmode = dv('wdoor') || 'shut', lay = dv('wlay') || 'hang', cloth = dv('wcloth') !== 'off', ix = W / 2 - t;
  for (const sx of [-1, 1]) K.box(t, H - base, cd, sx * (W / 2 - t / 2), base + (H - base) / 2, cz); K.box(W, t, cd, 0, H - t / 2, cz); K.box(W - 2 * t, t, cd, 0, base + t / 2, cz); K.box(W - 2 * t, H - base - 2 * t, 0.008, 0, base + (H - base) / 2, zb - cd + 0.004); // the carcass
  if (nDr) { K.box(W - 2 * t, t, cd, 0, y0 + t / 2, cz); for (let i = 0; i < nDr; i++) { const y = base + i * drH; K.box(W - 0.008, drH - 0.006, 0.019, 0, y + drH / 2, -0.0095, 0, 0.003); X.box(Math.min(0.4, W * 0.4), 0.012, 0.014, 0, y + drH - 0.05, 0.007); } } // drawers under the doors, each with a bar pull
  const two = lay === 'mix' || nd >= 4 || W >= 1.3, bays = two ? [[-ix, -t / 2], [t / 2, ix]] : [[-ix, ix]]; if (two) K.box(t, H - y0 - t - (nDr ? t : t), cd - 0.02, 0, y0 + (nDr ? t : t) + (H - y0 - 2 * t) / 2, cz - 0.01); // a partition down the middle
  bays.forEach(([a, b], bi) => { const kind = lay === 'mix' ? (bi === 0 ? 'hang' : 'shelf') : lay, bw = b - a, mx = (a + b) / 2, rail = (y) => X.rod(new V3(a + 0.002, y, cz), new V3(b - 0.002, y, cz), 0.012);
    if (kind === 'shelf') { const n = Math.max(2, Math.floor((H - y0 - 0.1) / 0.33)), step = (H - y0 - t) / (n + 1); for (let i = 1; i <= n; i++) { const y = y0 + t + i * step; K.box(bw, 0.018, cd - 0.05, mx, y, cz - 0.01); if (cloth) foldedStacks(group, a + 0.02, b - 0.02, y + 0.009, cz, cd, step - 0.02, 3 + i + bi); } if (cloth) foldedStacks(group, a + 0.02, b - 0.02, y0 + t, cz, cd, step - 0.02, 2 + bi); }
    else if (kind === 'double') { const r1 = H - 0.16, mid = y0 + (H - y0) * 0.5; K.box(bw, 0.018, cd - 0.05, mx, H - 0.09, cz - 0.01); rail(r1); K.box(bw, 0.018, cd - 0.05, mx, mid + 0.06, cz - 0.01); rail(mid); if (cloth) { hangClothes(group, a, b, r1, cz, r1 - mid - 0.16, cd, 7 + bi); hangClothes(group, a, b, mid, cz, mid - y0 - 0.12, cd, 2 + bi); } }
    else { const r1 = H - 0.16; K.box(bw, 0.018, cd - 0.05, mx, H - 0.09, cz - 0.01); rail(r1); if (cloth) hangClothes(group, a, b, r1, cz, r1 - y0 - 0.12, cd, 4 + bi); } });
  const hy = Math.min(1.1, H * 0.5), dw = W / nd, dh = H - y0 - 0.006, dy = y0 + dh / 2 + 0.003, mirror = dv('wmirror') === 'on';
  group.userData.wardrobe = { rail: H - 0.12, shelf: H - 0.06, handle: hy, hx: W / 2 - dw + 0.04 };
  if (dmode === 'none') return;
  for (let i = 0; i < nd; i++) { const l = -W / 2 + i * dw, hingeR = i >= nd / 2, hx = hingeR ? l + dw : l, g = new THREE.Group(); g.position.set(hx, 0, 0); group.add(g);
    if (dmode === 'open') g.rotation.y = (hingeR ? 1 : -1) * deg(100);
    const cx = l + dw / 2 - hx, Kd = kit(g, B), Xd = kit(g, mats.frame); Kd.box(dw - 0.004, dh, 0.019, cx, dy, -0.0095, 0, 0.003);
    if (mirror && i === 0) meshIn(g)(new THREE.BoxGeometry(dw - 0.05, dh - 0.08, 0.003).translate(cx, dy, 0.0015), mats.metal); // a full-length mirror on the first door
    const px = cx + (hingeR ? -1 : 1) * (dw / 2 - 0.04); Xd.rod(new V3(px, hy - 0.2, PULL_Z), new V3(px, hy + 0.2, PULL_Z), 0.006); for (const py of [hy - 0.19, hy + 0.19]) Xd.rod(new V3(px, py, -0.001), new V3(px, py, PULL_Z), 0.004); // the long bar pull by its free edge
    if (i === nd - 1 && dmode === 'shut') group.userData.door = { g, max: deg(80), hinge: new V3(hx, 0, 0), hold: true }; }
}
/* their rows */
DETAIL.showerbooth = [{ k: 'sform', ko: '형태', en: 'Form', opts: [['sq', '사각 (여닫이)', 'Square (hinged door)'], ['quad', '코너 라운드 (슬라이딩)', 'Quadrant (sliding)']], def: 'sq' }, { k: 'sdoor', ko: '문', en: 'Door', opts: [['shut', '닫힘', 'Shut'], ['open', '열림', 'Open']], def: 'shut' }];
DETAIL.showerR = [DR('headD', '헤드 지름', 'Head diameter', 150, 450, 250, 10)];
DETAIL.patio = [{ k: 'ptop', ko: '테이블', en: 'Table', opts: [['round', '원형', 'Round'], ['square', '사각', 'Square']], def: 'round' }, { k: 'chairs', ko: '의자', en: 'Chairs', opts: [[0, '없음', 'None'], [2, '2개', '2'], [4, '4개', '4']], def: 4 }, { k: 'para', ko: '파라솔', en: 'Parasol', opts: [['on', '보이기', 'Show'], ['off', '숨기기', 'Hide']], def: 'on' }, { ...DR('pD', '파라솔 지름', 'Parasol diameter', 1500, 3500, 2400, 50), show: () => dv('para') !== 'off' }, { ...DR('pH', '파라솔 높이', 'Parasol height', 1800, 3000, 2400, 50), show: () => dv('para') !== 'off' }];
DETAIL.sunbed = [{ ...DR('back', '등받이 각도', 'Back angle', 0, 80, 45, 1, '°') }];
DETAIL.charger = [{ k: 'phone', ko: '폰 올리기', en: 'Phone on it', opts: [['on', '보이기', 'Show'], ['off', '숨기기', 'Hide']], def: 'on' }];
DETAIL.tray = [{ k: 'tform', ko: '형태', en: 'Form', opts: [['round', '원형', 'Round'], ['rect', '사각', 'Square'], ['rrect', '라운드 사각', 'Rounded square']], def: 'rrect' }, { k: 'incense', ko: '향 (인센스)', en: 'Incense', opts: [['off', '없음', 'None'], ['on', '올리기', 'On it']], def: 'off' }];
DETAIL.tape = [{ k: 'tw', ko: '테이프 폭', en: 'Tape width', opts: [[12, '12mm', '12 mm'], [18, '18mm', '18 mm'], [24, '24mm', '24 mm'], [48, '48mm', '48 mm']], def: () => [12, 18, 24, 48].reduce((a, b) => (Math.abs(b - (S.w - 22)) < Math.abs(a - (S.w - 22)) ? b : a)), onPick: (v) => { S.w = +v + 22; } }, MAT_ROW];
DETAIL.plant = [{ k: 'pk', ko: '식물', en: 'Plant', opts: PLANTS, def: 'monstera' }, { k: 'pform', ko: '화분 형태', en: 'Pot form', opts: [['cyl', '원통', 'Cylinder'], ['taper', '위가 넓은 원통', 'Flared'], ['square', '사각', 'Square']], def: 'taper' }, DR('potH', '화분 높이', 'Pot height', 40, 800, 260, 5)];
DETAIL.perfume = [{ k: 'bform', ko: '병', en: 'Bottle', opts: [['cyl', '원통', 'Round'], ['square', '사각', 'Square']], def: 'cyl' }, { k: 'cap', ko: '뚜껑', en: 'Cap', opts: [['cyl', '원통', 'Cylinder'], ['ball', '구', 'Ball']], def: 'cyl' }];
DETAIL.candle = [{ k: 'cform', ko: '형태', en: 'Form', opts: [['jar', '유리 용기', 'In a glass jar'], ['pillar', '원통 초', 'Pillar']], def: 'jar' }, { k: 'lit', ko: '불', en: 'Flame', opts: [['off', '끄기', 'Out'], ['on', '켜기', 'Lit']], def: 'off' }];
DETAIL.petri = [{ k: 'agar', ko: '배지 (내용물)', en: 'Agar in it', opts: [['on', '보이기', 'Show'], ['off', '비우기', 'Empty']], def: 'on' }];
DETAIL.flask = [DR('fill', '채움 (%)', 'Fill (%)', 0, 95, 40, 1, '%')];
DETAIL.beaker = DETAIL.flask;
DETAIL.rack = [{ k: 'rform', ko: '형태', en: 'Kind', opts: [['single', '1단 행거', 'Single rail'], ['double', '2단 행거', 'Two rails'], ['system', '시스템 행거 (선반)', 'System, with shelves']], def: 'single' }, DR('cloth', '걸린 옷 (벌)', 'Clothes on it', 0, 20, 6, 1, ''), { k: 'wheels', ko: '바퀴', en: 'Casters', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', show: () => (dv('rform') || 'single') === 'single' }, { k: 'rsideL', ko: '왼쪽 사이드 선반 (정면 기준)', en: 'Side shelf, left (seen from the front)', opts: [['off', '없음', 'None'], ['shelf', '추가 (350mm)', 'Add (350 mm)']], def: 'off', apply: true }, { k: 'rsideR', ko: '오른쪽 사이드 선반', en: 'Side shelf, right', opts: [['off', '없음', 'None'], ['shelf', '추가 (350mm)', 'Add (350 mm)']], def: 'off', apply: true }, { k: 'rcol', ko: '프레임 색', en: 'Frame colour', opts: [['plain', '제품 색', 'Product colour'], ['black', '블랙', 'Black']], def: 'plain', show: () => dv('rform') === 'double' }];
DETAIL.locker = [{ k: 'lcols', ko: '가로 (열)', en: 'Columns', opts: [[1, '1열', '1'], [2, '2열', '2'], [3, '3열', '3'], [4, '4열', '4']], def: 3, apply: true }, { k: 'lrows', ko: '세로 (단)', en: 'Rows', opts: [[1, '1단', '1'], [2, '2단', '2'], [3, '3단', '3'], [4, '4단', '4']], def: 2, apply: true }, { k: 'ldoor', ko: '문', en: 'Door', opts: [['shut', '닫힘', 'Shut'], ['open', '하나 열기', 'One open']], def: 'shut' }];
DETAIL.tent = [{ k: 'tpose', ko: '사용하기 자세', en: 'Pose in use', opts: [['sit', '안에 앉기', 'Sit inside'], ['lie', '안에 눕기', 'Lie inside'], ['out', '밖에 서기', 'Stand outside']], def: 'sit' }, { k: 'tdoor', ko: '문', en: 'Door', opts: [['open', '말아 올림', 'Rolled up'], ['shut', '닫힘', 'Shut']], def: 'open' }];
DETAIL.loft = [{ ...DR('deckH', '침대 바닥 높이', 'Bed deck height', 1000, 2000, 1400, 10), apply: true }, { k: 'lower', ko: '아래층', en: 'Below', opts: [['desk', '책상', 'Desk'], ['bed', '침대 (2층 침대)', 'Bed (bunk)'], ['none', '비움', 'Empty']], def: 'desk' }, { k: 'ldfit', ko: '책상 높이', en: 'Desk height', opts: [['fit', '앉은 사람에 맞춤', 'Fit the seated person'], ['set', '직접', 'Set']], def: 'fit', show: () => loftDesk() }, { ...DR('ldeskH', '책상 높이 (직접)', 'Desk height (set)', 400, 800, 740, 10), show: () => loftDesk() && dv('ldfit') === 'set' }, { k: 'lchair', ko: '의자', en: 'Chair', opts: [['std', '기본 의자', 'Standard'], ['low', '낮은 의자 (사람에 맞춤)', 'Low (fits the person)']], def: 'std', show: () => loftDesk() }, { k: 'lfoot', ko: '발받침', en: 'Footrest', opts: [['off', '없음', 'None'], ['on', '있음 (발이 뜨는 만큼)', 'On (as high as the feet hang)']], def: 'off', show: () => loftDesk() }];
DETAIL.lightswitch = [{ k: 'swform', ko: '형태', en: 'Form', opts: [['wide', '와이드 (세로 긴 버튼)', 'Wide rockers'], ['square', '사각 (평판)', 'Square, flat']], def: 'wide', apply: true }, { k: 'gang', ko: '버튼 수', en: 'Buttons', opts: [[1, '1구', '1'], [2, '2구', '2'], [3, '3구', '3'], [4, '4구', '4']], def: 2 }, { k: 'swAct', ko: '누를 버튼', en: 'Button pressed', opts: [[1, '1번 (왼쪽)', '1st (left)'], [2, '2번', '2nd'], [3, '3번', '3rd'], [4, '4번', '4th']], def: () => +(dv('gang') ?? 2), show: () => +(dv('gang') ?? 2) > 1 }];
DETAIL.styler = [{ k: 'hangers', ko: '옷걸이', en: 'Hangers', opts: [[3, '3개', '3'], [4, '4개', '4'], [5, '5개', '5']], def: 3 }, { k: 'clothes', ko: '걸린 옷', en: 'Clothes on it', opts: [['on', '보이기', 'Show'], ['off', '숨기기', 'Hide']], def: 'on' }];
DETAIL.projector = [{ k: 'pform', ko: '형태', en: 'Form', opts: [['box', '큐브 (손잡이)', 'Cube with a strap'], ['round', '원통 (거치대)', 'Drum in a cradle']], def: 'box' }, { ...DR('ptilt', '기울기 (원통)', 'Tilt (drum)', 0, 120, 75, 5, '°'), show: () => dv('pform') === 'round' }, { k: 'beam', ko: '빛 (투사)', en: 'Beam', opts: [['off', '끄기', 'Off'], ['on', '켜기', 'On']], def: 'off' }];
DETAIL.airfryB = [{ k: 'basket', ko: '바스켓', en: 'Basket', opts: [['shut', '닫힘', 'In'], ['open', '빼기', 'Pulled out']], def: 'shut' }];
DETAIL.airfryO = [{ k: 'odoor', ko: '문', en: 'Door', opts: [['shut', '닫힘', 'Shut'], ['open', '열림', 'Open']], def: 'shut' }];
DETAIL.oven = DETAIL.airfryO;
DETAIL.mixer = [{ k: 'mhead', ko: '헤드', en: 'Head', opts: [['down', '내림', 'Down'], ['up', '올림', 'Tilted up']], def: 'down' }];
DETAIL.scissors = [DR('sopen', '벌림 각도', 'Opened', 0, 50, 12, 1, '°')];
DETAIL.induct = [{ k: 'pform', ko: '형태', en: 'Form', opts: [['square', '사각', 'Square'], ['round', '원형', 'Round']], def: 'square', apply: true, show: () => S.w <= 450 }]; // round only for one zone
DETAIL.board = [{ k: 'bmat', ko: '재질', en: 'Material', opts: [['plastic', '플라스틱', 'Plastic'], ['wood', '나무', 'Wood']], def: 'plastic' }, { k: 'bhole', ko: '걸이 구멍', en: 'Hanging hole', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }];
DETAIL.overbed = [{ k: 'obtype', ko: '형태', en: 'Kind', opts: [['span', '양쪽 기둥 (침대를 가로질러)', 'Two posts (across the bed)'], ['c', '한쪽 기둥 (C형)', 'One post (C-shape)']], def: 'span' }];
DETAIL.floordesk = [{ k: 'fdsit', ko: '앉는 자세', en: 'Sitting', opts: [['cross', '양반다리', 'Cross-legged'], ['long', '다리 뻗기', 'Legs out']], def: 'cross' }, { k: 'fdleg', ko: '다리', en: 'Legs', opts: [['four', '네 다리', 'Four legs'], ['panel', '판 다리', 'Panel legs']], def: 'four' }, { k: 'fdmat', ko: '재질', en: 'Material', opts: [['plain', '제품 색', 'Product colour'], ['wood', '나무', 'Wood']], def: 'plain' }, { k: 'fdcush', ko: '방석', en: 'Floor cushion', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }];
DETAIL.bedtable = [DR('btilt', '상판 기울기', 'Top tilt', 0, 40, 20, 1, '°'), { k: 'btmat', ko: '재질', en: 'Material', opts: [['plain', '제품 색', 'Product colour'], ['wood', '나무', 'Wood']], def: 'plain' }];
DETAIL.blender = [{ k: 'bfruit', ko: '과일', en: 'Fruit in it', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }];
DETAIL.espresso = [{ k: 'groups', ko: '그룹 헤드', en: 'Group heads', opts: [[1, '1구', '1'], [2, '2구', '2'], [3, '3구', '3']], def: 2 }];
DETAIL.night = [{ k: 'nstyle', ko: '형태', en: 'Style', opts: [['drawer2', '2단 서랍', '2 drawers'], ['drawer1', '1단 서랍', '1 drawer'], ['cube', '서랍 + 수납칸', 'Drawer over a cubby'], ['metal', '철제 프레임', 'Metal frame'], ['legs', '다리형', 'On legs'], ['pedestal', '원형 받침', 'Pedestal'], ['posts', '기둥 2단', 'Posts, 2 tiers'], ['tier2', '2단 블랙 다리', '2 tiers, black legs'], ['soft', '패브릭', 'Upholstered'], ['cside', 'C형 사이드', 'C-shaped side table']], def: 'drawer2' }, { k: 'nmat', ko: '재질', en: 'Material', opts: [['plain', '제품 색', 'Product colour'], ['wood', '나무', 'Wood']], def: 'plain' }, { k: 'ndrawer', ko: '서랍', en: 'Drawer', opts: [['shut', '닫힘', 'Shut'], ['open', '열림', 'Open']], def: 'shut' }];
DETAIL.bathshelf = [{ k: 'bsform', ko: '형태', en: 'Form', opts: [['rect', '네모형', 'Rectangular'], ['corner', '세모형 (코너)', 'Corner triangle']], def: 'rect' }, { k: 'tiers2', ko: '단 수', en: 'Tiers', opts: [[2, '2단', '2'], [3, '3단', '3'], [4, '4단', '4']], def: 3 }];
DETAIL.wshelf = [{ k: 'wspos', ko: '사람 기준 위치', en: 'Beside the person', opts: [['left', '왼쪽', 'Left'], ['center', '정면', 'In front'], ['right', '오른쪽', 'Right']], def: 'center' }, { k: 'wsform', ko: '형태', en: 'Kind', opts: [['string', '와이어 사다리', 'Wire ladders'], ['wire', '와이어 걸이', 'On wire hooks'], ['panel', '패널형', 'Panel'], ['float', '플로팅 + 조명', 'Floating with light'], ['plain', '플로팅', 'Floating']], def: 'string' }, { k: 'wstiers', ko: '단 수', en: 'Tiers', opts: [[1, '1단', '1'], [2, '2단', '2'], [3, '3단', '3'], [4, '4단', '4'], [5, '5단', '5']], def: 3 }, { k: 'wsmat', ko: '재질', en: 'Material', opts: [['plain', '제품 색', 'Product colour'], ['wood', '나무', 'Wood']], def: 'plain' }];
DETAIL.mbed = [{ k: 'mkind', ko: '종류', en: 'Kind', opts: [['home', '일반용', 'Home'], ['care', '환자용 (전동침대)', 'Care bed']], def: 'home' }, { k: 'mtwin', ko: '인원', en: 'Sleeps', opts: [['single', '1인 / 2인 일체형', 'One deck'], ['split', '2인 분리형 (1인 2개)', 'Two decks, split']], def: 'single' }, DR('mback', '등판 각도', 'Back raised', 0, 75, 40, 1, '°'), DR('mknee', '무릎 각도', 'Knees raised', 0, 35, 15, 1, '°'),
  { k: 'mside', ko: '움직이는 쪽', en: 'Raised side', opts: [['both', '양쪽', 'Both'], ['one', '왼쪽만', 'Left only']], def: 'one', show: () => dv('mtwin') === 'split' }, { k: 'mhb', ko: '헤드보드', en: 'Headboard', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', show: () => dv('mkind') !== 'care' },
  DR('mdeck', '매트리스 높이', 'Mattress height', 380, 760, 480, 10, 'mm'), { k: 'mrail', ko: '사이드 레일', en: 'Side rails', opts: [['up', '올림', 'Up'], ['down', '내림', 'Down'], ['off', '없음', 'Off']], def: 'up', show: () => dv('mkind') === 'care' }, { k: 'mtable', ko: '식탁 (오버베드 테이블)', en: 'Overbed table', opts: [['off', '없음', 'Off'], ['on', '있음', 'On']], def: 'off', show: () => dv('mkind') === 'care' }];
DETAIL.mbed.find((r) => r.k === 'mdeck').show = () => dv('mkind') === 'care';
DETAIL.toilet = [{ k: 'bidet', ko: '비데', en: 'Bidet seat', opts: [['off', '없음', 'None'], ['on', '있음', 'On']], def: 'off' }, { k: 'grab', ko: '안전손잡이', en: 'Grab bars', opts: [['off', '없음', 'None'], ['one', '한쪽', 'One side'], ['both', '양쪽', 'Both sides'], ['lwall', '벽 L자', 'L-bar on wall']], def: 'off' }, { ...DR('grabh', '손잡이 높이', 'Bar height', 600, 920, 700, 10), show: () => dv('grab') !== 'off' }];
/* public waste points: an apartment recycling row (five bins, each a hood with its own mouth: round for bottles and cans, a slot for paper, a square for vinyl), an RFID food-waste bin (tag the card, the lid lifts) and a bin-chute inlet (a pneumatic pipe's hopper door that tips out) */
const BIN_LBL = {};
function binLabel(txt, col) { const k = txt + col; if (BIN_LBL[k]) return BIN_LBL[k];
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#f7f7f5'; g.fillRect(0, 0, 256, 128); g.fillStyle = col; g.fillRect(0, 0, 256, 34);
  g.fillStyle = '#1f2023'; g.font = `bold ${txt.length > 6 ? 30 : 40}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 82);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (BIN_LBL[k] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); }
const binDark = () => new THREE.MeshStandardMaterial({ color: 0x141517, roughness: 0.9 });
function recycleGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), hole = binDark(), n = 5, gap = 0.02, bw = (W - gap * (n - 1)) / n, kick = 0.08, bh = H * 0.8, hd = D * 0.55;
  const kinds = [[L('플라스틱', 'Plastic'), '#2f6fb5', 'o'], [L('캔·고철', 'Cans'), '#c8402e', 'o'], [L('유리병', 'Glass'), '#2f9b57', 'o'], [L('종이', 'Paper'), '#d8b62a', 'slot'], [L('비닐', 'Vinyl'), '#7b4fb0', 'sq']];
  own(new THREE.BoxGeometry(W, kick, D - 0.04).translate(0, kick / 2, -D / 2 - 0.01), m.black); // the plinth they stand on
  let oy = 0;
  kinds.forEach(([t, col, mouth], i) => { const x = -W / 2 + bw / 2 + i * (bw + gap);
    own(new RoundedBoxGeometry(bw, bh - kick, D, 3, 0.012).translate(x, kick + (bh - kick) / 2, -D / 2), mats.foam); // the bin
    own(new THREE.BoxGeometry(bw - 0.06, 0.004, 0.002).translate(x, kick + (bh - kick) * 0.88, 0.001), m.black); // the front door's top seam (it opens for the cleaner)
    own(new RoundedBoxGeometry(0.1, 0.02, 0.02, 2, 0.006).translate(x + bw * 0.32, kick + (bh - kick) * 0.6, 0.008), m.steel); // its handle
    own(new THREE.PlaneGeometry(bw * 0.62, bw * 0.31).translate(x, kick + (bh - kick) * 0.66, 0.0015), binLabel(t, col)); // the label
    const hh = H - bh, hz = -(D - hd); // the hood: set back, its front a sloped face with the mouth in it
    const hg = new THREE.Group(); hg.position.set(x, bh, 0); group.add(hg); const ho = meshIn(hg);
    ho(new RoundedBoxGeometry(bw, hh, hd, 3, 0.012).translate(0, hh / 2, hz - hd / 2), mats.foam); // the hood's back
    const sl = Math.hypot(hh, -hz), a = Math.atan2(-hz, hh), fg = new THREE.Group(); fg.position.set(0, 0, 0); fg.rotation.x = -a; hg.add(fg); const fo = meshIn(fg);
    fo(new THREE.BoxGeometry(bw - 0.002, sl, 0.02).translate(0, sl / 2, -0.01), mats.foam); // the sloped front
    const my = sl * 0.52; if (!oy) oy = bh + Math.cos(a) * my;
    if (mouth === 'o') { fo(new THREE.CylinderGeometry(0.065, 0.065, 0.004, 40).rotateX(Math.PI / 2).translate(0, my, 0.001), hole); fo(new THREE.TorusGeometry(0.067, 0.006, 8, 40).translate(0, my, 0.002), m.black); }
    else if (mouth === 'slot') { fo(new RoundedBoxGeometry(bw * 0.7, 0.05, 0.004, 2, 0.0019).translate(0, my, 0.001), hole); }
    else fo(new RoundedBoxGeometry(bw * 0.5, bw * 0.34, 0.004, 2, 0.0019).translate(0, my, 0.001), hole);
    own(new THREE.BoxGeometry(bw * 0.4, 0.012, 0.004).translate(x, bh - 0.015, 0.002), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })); }); // a colour strip under each hood
  const a = Math.atan2(D - hd, H - bh), my = Math.hypot(H - bh, D - hd) * 0.52;
  group.userData.ctrlPt = new V3(0, bh + Math.cos(a) * my, -Math.sin(a) * my + 0.003); group.userData.ctrlTilt = a; // the glass bin's mouth, in the middle
}
function foodRfidGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), hole = binDark(), td = Math.min(0.16, D * 0.25), bh = Math.min(0.95, H - 0.3), bd = D - td, use = S.mode === 'use', fy = bh - 0.14, fd = 0.15; // fy..bh: the sloped panel at the front, fd deep
  own(new RoundedBoxGeometry(W, fy, bd, 3, 0.015).translate(0, fy / 2, -bd / 2), mats.foam); // the body with the bucket inside
  const ld = bd - fd - 0.01, iw = W - 0.1, ml = ld - 0.08, mzc = -bd + ld / 2, wellD = Math.min(0.12, bh - fy - 0.005); // the mouth: iw × ml, centred at mzc, a dark well under it
  { const rs = (x0, y0, w, h, r, P) => { P.moveTo(x0 + r, y0); P.lineTo(x0 + w - r, y0); P.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); P.lineTo(x0 + w, y0 + h - r); P.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h); P.lineTo(x0 + r, y0 + h); P.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); P.lineTo(x0, y0 + r); P.quadraticCurveTo(x0, y0, x0 + r, y0); return P; }, b = 0.006;
    const sh = rs(-W / 2 + b, fd + b, W - 2 * b, bd - fd - 2 * b, 0.01, new THREE.Shape()); sh.holes.push(rs(-iw / 2 - b, -mzc - ml / 2 - b, iw + 2 * b, ml + 2 * b, 0.012, new THREE.Path())); // y here is −z
    own(new THREE.ExtrudeGeometry(sh, { depth: bh - fy + 0.02 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 8 }).rotateX(-Math.PI / 2).translate(0, fy - 0.02 + b, 0), mats.foam); } // the upper body behind the panel, open through its top where the mouth is
  own(new THREE.BoxGeometry(iw, wellD, ml).translate(0, bh - wellD / 2, mzc), new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.8, side: THREE.BackSide })); // the well under the mouth, dark inside
  own(new THREE.BoxGeometry(iw - 0.01, 0.003, ml - 0.01).translate(0, bh - wellD + 0.003, mzc), new THREE.MeshStandardMaterial({ color: 0x2b2c2f, roughness: 0.6, metalness: 0.4 })); // the grate at its bottom, into the bucket
  const a = Math.atan2(fd, bh - fy), sl = Math.hypot(fd, bh - fy), pg = new THREE.Group(); pg.position.set(0, fy, 0); pg.rotation.x = -a; group.add(pg); const po = meshIn(pg);
  po(new RoundedBoxGeometry(W, sl, 0.03, 3, 0.012).translate(0, sl / 2, -0.015), mats.foam); // the sloped panel
  po(new RoundedBoxGeometry(W * 0.5, 0.06, 0.008, 2, 0.003).translate(-W * 0.12, sl * 0.55, 0.002), m.black); po(new THREE.PlaneGeometry(W * 0.45, 0.045).translate(-W * 0.12, sl * 0.55, 0.0065), screenLit()); // the display (weight, fee)
  const rx = W * 0.3, rr = sl * 0.5; po(new RoundedBoxGeometry(0.09, 0.09, 0.01, 2, 0.004).translate(rx, rr, 0.003), m.black); po(new THREE.TorusGeometry(0.018, 0.003, 8, 32).translate(rx, rr, 0.009), m.lit); // the card reader
  own(new RoundedBoxGeometry(W, H - bh + 0.02, td, 3, 0.015).translate(0, bh - 0.02 + (H - bh + 0.02) / 2, -bd - td / 2), mats.foam); // the back tower
  own(new THREE.PlaneGeometry(W * 0.62, W * 0.31).translate(0, bh + (H - bh) * 0.55, -bd + 0.001), binLabel(L('음식물', 'Food waste'), '#2f9b57')); // its sign
  own(new THREE.BoxGeometry(W - 0.08, fy - 0.14, 0.003).translate(0, 0.06 + (fy - 0.14) / 2, 0.0015), new THREE.MeshStandardMaterial({ color: 0xe9e3dc, roughness: 0.7 })); own(new RoundedBoxGeometry(0.16, 0.025, 0.025, 2, 0.008).translate(0, fy - 0.12, 0.012), m.steel); // the service door and its handle
  void hole;
  const lid = new THREE.Group(); lid.position.set(0, bh, -bd); lid.rotation.x = use ? -1.3 : 0; group.add(lid); const lo = meshIn(lid);
  lo(new RoundedBoxGeometry(W - 0.02, 0.03, ld, 3, 0.012).translate(0, 0.015, ld / 2), mats.foam); lo(new RoundedBoxGeometry(0.2, 0.02, 0.03, 2, 0.008).translate(0, 0.02, ld - 0.005), m.black); // the lid and its front lip
  if (use) own(new THREE.BoxGeometry(iw * 0.5, 0.004, ml * 0.4).translate(-iw * 0.12, bh - wellD + 0.007, mzc + ml * 0.1), new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 1 })); // scraps on the grate
  group.userData.ctrlPt = new V3(rx, fy + Math.cos(a) * rr, -Math.sin(a) * rr + 0.01); group.userData.ctrlTilt = a; // the card reader
}
function binChuteGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), hole = binDark(), use = S.mode === 'use', R = Math.min(W, D) / 2, cz = -D / 2, cap = 0.06;
  own(new THREE.CylinderGeometry(R * 1.02, R * 1.06, 0.06, 64).scale(1, 1, D / W).translate(0, 0.03, cz), m.black); // the foot
  own(new THREE.CylinderGeometry(R, R, H - cap - 0.06, 64).scale(1, 1, D / W).translate(0, 0.06 + (H - cap - 0.06) / 2, cz), mats.foam); // the column
  own(new THREE.CylinderGeometry(R * 1.04, R * 1.04, cap, 64).scale(1, 1, D / W).translate(0, H - cap / 2, cz), m.steel); own(new THREE.SphereGeometry(R * 1.04, 64, 12, 0, Math.PI * 2, 0, 0.35).scale(1, 0.4, D / W).translate(0, H - R * 1.04 * 0.4 * Math.cos(0.35), cz), m.steel); // the domed cap
  const dw = Math.min(0.42, W * 0.62), dh = 0.32, dy = Math.min(0.86, H - 0.59), dz = cz + D / 2 - 0.006, zb = cz + (D / 2) * Math.sqrt(Math.max(0, 1 - ((dw + 0.08) / 2 / R) ** 2)) - 0.01; // the hopper door's frame, a flat-faced housing standing just proud of the round column, back to where its edges meet it
  own(new RoundedBoxGeometry(dw + 0.08, dh + 0.24, dz + 0.01 - zb, 3, 0.015).translate(0, dy + dh / 2 - 0.07, (dz + 0.01 + zb) / 2), m.steel); // (the label's plate under the door is part of it)
  own(new THREE.BoxGeometry(dw, dh, 0.004).translate(0, dy + dh / 2, dz + 0.0105), hole); // its dark throat
  const door = new THREE.Group(); door.position.set(0, dy, dz + 0.012); group.add(door); group.userData.canopy = { set: (e) => { door.rotation.x = 0.6 * e; }, dur: 0.9 }; /* Play pulls it open, Play again lets it fall shut */ const d = meshIn(door);
  d(new RoundedBoxGeometry(dw - 0.006, dh - 0.006, 0.02, 3, 0.006).translate(0, dh / 2, 0.01), m.steel); // the door, hinged at its foot, tipping out like a drawer
  { const th = 0.6, V2 = THREE.Vector2, tri = new THREE.Shape([new V2(0, 0), new V2(0, dh - 0.01), new V2(-(dh - 0.01) * Math.sin(th), (dh - 0.01) * Math.cos(th))]); for (const s of [-1, 1]) d(new THREE.ExtrudeGeometry(tri, { depth: 0.006, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(s * (dw / 2 - 0.012) + 0.003, 0, 0), m.steel); } // the hopper's side wedges, closing the gap when it tips out
  d(new RoundedBoxGeometry(dw * 0.6, 0.03, 0.035, 2, 0.01).translate(0, dh - 0.03, 0.035), m.black); // the handle along its top
  const ry = dy + dh + 0.17, fz = cz + D / 2 + 0.002; own(new RoundedBoxGeometry(0.16, 0.12, 0.04, 2, 0.008).translate(0, ry, fz - 0.01), m.black); own(new THREE.PlaneGeometry(0.12, 0.05).translate(0, ry + 0.02, fz + 0.0105), screenLit()); own(new THREE.TorusGeometry(0.014, 0.0025, 8, 32).translate(0, ry - 0.033, fz + 0.011), m.lit); // the card reader and its little screen
  own(new THREE.PlaneGeometry(0.2, 0.1).translate(0, dy - 0.12, dz + 0.0105), binLabel(L('일반쓰레기', 'General'), '#4a4b4d'));
  const hp = new V3(0, dy + dh - 0.03, dz + 0.012 + 0.052).sub(new V3(0, dy, dz + 0.012)).applyAxisAngle(new V3(1, 0, 0), 0.6).add(new V3(0, dy, dz + 0.012)); group.userData.ctrlPt = hp; /* where the handle is once Play has pulled the door open: the hand there, not left where it was shut */ void use; // the handle you pull, on the shut door
}
/* cleaning tools held by a pole: a cordless stick vacuum (in use, its wand off for handheld, or docked in a floor station), a broom, a mop (string or flat). userData.grip: where the hand closes (p), the grip's axis top to bottom (ax), the rod's radius (r); two: a second hand lower down the pole */
const cylAt = (p0, p1, r0, r1 = r0, seg = 24) => { const d = p1.clone().sub(p0), L = d.length(); return new THREE.CylinderGeometry(r1, r0, L, seg).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())).translate(p0.x, p0.y, p0.z); }; // from p0 (radius r0) to p1 (r1)
const boxAt = (w, h, d, p0, p1, r = 0.01) => { const dir = p1.clone().sub(p0), L = dir.length(); return new RoundedBoxGeometry(w, L, d, 3, Math.min(r, w / 2.1, d / 2.1)).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), dir.normalize())).translate(p0.x, p0.y, p0.z); }; // a rounded bar from p0 to p1
const vacMats = () => ({ clear: new THREE.MeshPhysicalMaterial({ color: 0xdfe8ec, roughness: 0.08, transparent: true, opacity: 0.35, depthWrite: false }), dark: new THREE.MeshStandardMaterial({ color: 0x222326, roughness: 0.6 }), grey: new THREE.MeshStandardMaterial({ color: 0x8d9095, roughness: 0.45, metalness: 0.4 }), fuzz: new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 1 }) });
/* the vacuum's body, built round its grip (g its middle, ax its axis top to bottom, fw forward off it), the motor, cyclones, clear bin and wand all on one straight line toward "to" (the floor head); the battery under the grip's foot. Returns the inlet at the bin's nose and that line */
function vacBody(own, m, g, ax, fw, to) {
  const P = (f, d) => g.clone().addScaledVector(fw, f).addScaledVector(ax, d), M = P(0.035, -0.1), u = to.clone().sub(M).normalize(), A = (t) => M.clone().addScaledVector(u, t);
  own(cylAt(P(0, 0.07), P(0, -0.075), 0.017, 0.016), m.dark); // the grip
  own(new THREE.SphereGeometry(0.008, 12, 8).translate(...P(0.017, -0.045).toArray()), m.grey); // the trigger
  { const pb = P(0, 0.075), t = Math.max(-0.04, Math.min(0.14, pb.clone().sub(M).dot(u))), q = A(t), d = pb.clone().sub(q), dl = d.length(); if (dl > 0.03) { const e = q.clone().addScaledVector(d, 0.03 / dl); own(boxAt(0.05, 0, 0.055, e, pb.clone().addScaledVector(d, 0.012 / dl), 0.014), mats.foam); own(cylAt(pb, pb.clone().addScaledVector(ax, 0.012), 0.018, 0.018), m.dark); } } // the battery pack: the grip's foot run across into the body, closing the handle into a loop as on a real stick vacuum, nothing left hanging under the hand
  own(cylAt(A(-0.065), A(0.05), 0.04, 0.044, 32), mats.foam); own(cylAt(A(-0.067), A(-0.063), 0.032, 0.032, 24), m.dark); // the motor (its screen at the back), on the line
  own(cylAt(A(0.05), A(0.15), 0.05, 0.052, 32), mats.trim); // the cyclone pack
  own(cylAt(A(0.15), A(0.35), 0.054, 0.052, 32), m.clear); own(cylAt(A(0.15), A(0.32), 0.032, 0.024, 24), m.grey); // the clear bin and its shroud
  own(cylAt(A(0.35), A(0.37), 0.052, 0.052, 32), m.dark); own(cylAt(A(0.37), A(0.42), 0.04, 0.022, 24), mats.foam); // the bin's flap, the nose tapering to the wand
  return { inl: A(0.42), u };
}
function stickvacGeo(group, W, D, H) {
  const own = meshIn(group), m = vacMats(), st = S.style || 'stick';
  if (st === 'station' || st === 'stationR') { // a floor tower (Samsung Bespoke Jet / LG CordZero style, 300×755×300): it empties the bin; the stick stands upright in front of it, its wand in a clip on the tower, the head parked on the base
    const td = Math.min(0.18, D * 0.6), th = Math.min(0.755, H - 0.25), tz = -D + td / 2, r = 0.014; let tf = -D + td, tfR = null; // r: a moulded appliance's edge, about 14 mm on a 300 mm tower
    if (st === 'stationR') { // round: a disc base, a column with a soft top edge (LG All-in-One Tower style)
      const R = Math.min(W, D) / 2, cz = -D / 2, cr = Math.min(td / 2 + 0.03, R * 0.62), ccz = -D + cr + 0.005; tfR = ccz + cr;
      own(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(R - 0.01, 0), new THREE.Vector2(R, 0.01), new THREE.Vector2(R, 0.04), new THREE.Vector2(R - 0.01, 0.05), new THREE.Vector2(0, 0.05)], 64).translate(0, 0, cz), mats.foam); // the base disc, its edges rounded 10 mm
      const pr = [new THREE.Vector2(0, 0.05), new THREE.Vector2(cr, 0.05)]; for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pr.push(new THREE.Vector2(cr - 0.02 + 0.02 * Math.cos(a), th - 0.02 + 0.02 * Math.sin(a))); } pr.push(new THREE.Vector2(0, th));
      own(new THREE.LatheGeometry(pr, 64).translate(0, 0, ccz), mats.foam); // the column, its top edge rounded 20 mm
      own(new THREE.CylinderGeometry(cr * 0.55, cr * 0.55, 0.003, 48).translate(0, th + 0.0015, ccz), m.dark); own(new THREE.CircleGeometry(cr * 0.18, 32).rotateX(-Math.PI / 2).translate(0, th + 0.0035, ccz), screenLit()); // the status ring on top
    } else {
    own(new RoundedBoxGeometry(W, 0.05, D, 3, 0.01).translate(0, 0.025, -D / 2), mats.foam); // the base
    own(new RoundedBoxGeometry(W * 0.92, th - 0.05, td, 4, r).translate(0, 0.05 + (th - 0.05) / 2, tz), mats.foam); // the tower
    own(new RoundedBoxGeometry(W * 0.5, 0.003, 0.05, 2, 0.0012).translate(0, th + 0.0015, tz + td * 0.2), m.dark); own(new THREE.PlaneGeometry(W * 0.42, 0.022).rotateX(-Math.PI / 2).translate(0, th + 0.0035, tz + td * 0.2), screenLit()); // its status strip on top
    own(new THREE.BoxGeometry(W * 0.6, 0.004, 0.002).translate(0, 0.05 + (th - 0.05) * 0.3, tf + 0.001), m.dark); } // the dust-bag door's seam
    if (tfR !== null) tf = tfR; const ax = new V3(0, -1, 0.35).normalize(), fw = new V3(0, -ax.z, ax.y), vz = tf + 0.08, g = new V3(0, H - 0.09, 0); g.z = vz - (fw.z * 0.035 - ax.z * 0.1); // the grip on top; the line below it straight down
    const foot = new V3(0, 0.1, vz), { inl } = vacBody(own, m, g, ax, fw, foot);
    own(cylAt(inl, foot, 0.017), mats.trim); // the wand, straight down to the head
    own(new RoundedBoxGeometry(0.25, 0.05, 0.1, 2, r).translate(0, 0.075, vz + 0.005), mats.trim); own(new THREE.CylinderGeometry(0.022, 0.022, 0.235, 20).rotateZ(Math.PI / 2).translate(0, 0.073, vz + 0.058), m.fuzz); // the floor head on the base, its roller forward
    const cy = 0.42; own(new RoundedBoxGeometry(0.05, 0.03, vz - tf, 2, 0.004).translate(0, cy, (tf + vz) / 2), m.dark); own(new THREE.TorusGeometry(0.021, 0.005, 8, 24).rotateX(Math.PI / 2).translate(0, cy, vz), m.dark); // the clip from the tower round the wand
    group.userData.grip = { p: g, ax, r: 0.017 }; return;
  }
  if (st === 'hand') { // the wand off: the body and a crevice tool, held out at the grip's height
    const g = new V3(0, H, -0.05), ax = new V3(0, -1, 0.1).normalize(), fw = new V3(0, -0.1, -1).normalize();
    const { inl, u } = vacBody(own, m, g, ax, fw, g.clone().add(new V3(0, -0.8, -1)));
    const nk = inl.clone().addScaledVector(u, 0.07); own(cylAt(inl, nk, 0.021, 0.018), m.dark); // a short neck
    const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), u); const hd = nk.clone().addScaledVector(u, 0.025);
    own(new RoundedBoxGeometry(0.13, 0.05, 0.055, 3, 0.015).applyQuaternion(q).translate(hd.x, hd.y, hd.z), m.dark); // the mini brush head
    own(new THREE.CylinderGeometry(0.019, 0.019, 0.115, 20).rotateZ(Math.PI / 2).translate(hd.x, hd.y, hd.z).translate(...u.clone().multiplyScalar(0.02).toArray()), m.fuzz); // its spinning roller, at the mouth
    group.userData.grip = { p: g, ax, r: 0.017 }; return;
  }
  const hz = -D + 0.07, head = new V3(0, 0.07, hz), g = new V3(0, H, -0.04); // in use: the floor head out in front, the grip at H
  own(new RoundedBoxGeometry(W, 0.055, 0.1, 3, 0.02).translate(0, 0.04, hz + 0.005), mats.trim); own(new THREE.CylinderGeometry(0.03, 0.03, W - 0.03, 24).rotateZ(Math.PI / 2).translate(0, 0.03, hz - 0.035), m.fuzz); // the floor head and its soft roller
  own(new THREE.BoxGeometry(W - 0.04, 0.004, 0.004).translate(0, 0.069, hz + 0.02), new THREE.MeshStandardMaterial({ color: 0x9be36b, emissive: 0x4fbf2a, emissiveIntensity: 0.8 })); // its green light
  own(new THREE.SphereGeometry(0.032, 20, 12).translate(0, 0.07, hz + 0.03), m.dark); // the swivel neck
  const up = g.clone().sub(head).normalize(); // toward: off the wand, up-front
  const ax = new V3(0, -1, 0.25).normalize(), fw = new V3(0, -ax.z, ax.y); // the grip near upright, the bin along the wand
  const { inl } = vacBody(own, m, g, ax, fw, head);
  own(cylAt(head.clone().addScaledVector(up, 0.03), inl, 0.017), mats.trim); // the wand, straight on from the bin
  group.userData.grip = { p: g, ax, r: 0.017 };
}
/* a shovel in both hands like a broom: a D-grip on top for the right hand, the left down the shaft. A digging spade (a pointed, dished steel blade with a
   tread on top) or a snow shovel (a wide, shallow scoop) at the floor end, the shaft running straight into its socket */
function shovelGeo(group, W, D, H) {
  const own = meshIn(group), snow = S.style === 'snow', top = new V3(0, H + 0.02, -0.02), F = new V3(0, snow ? 0.005 : -0.003, -D + 0.02), steel = new THREE.MeshStandardMaterial({ color: snow ? mats.foam.color : 0x8a9096, roughness: 0.45, metalness: snow ? 0.05 : 0.6, side: THREE.DoubleSide });
  const dir = F.clone().sub(top).normalize(), bl = snow ? 0.38 : 0.29, base = F.clone().addScaledVector(dir, -bl);
  if (snow) { // a snow shovel: a wide plastic scoop, a flat bed curving up into a back wall, low side walls, ribs under it, a steel wear strip; the shaft into a socket on the back wall
    const org = new V3(0, 0.005, F.z + bl), B = new THREE.Matrix4().makeBasis(new V3(-1, 0, 0), new V3(0, 0, 1), new V3(0, 1, 0)).setPosition(org), w = W / 2, R = 0.12, yc = -R, plastic = Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.6, side: THREE.DoubleSide });
    const prof = []; for (let k = 0; k <= 14; k++) prof.push([-bl + (k / 14) * (yc + bl), 0]); for (let k = 1; k <= 12; k++) { const t = (k / 12) * Math.PI / 2; prof.push([yc + R * Math.sin(t), R - R * Math.cos(t)]); } // the profile: the flat bed, then the curl up into the back wall
    const NX = 24, pos = [], idx = [], dish = (x) => 0.012 * (x / w) ** 2;
    prof.forEach(([y, z]) => { for (let a = 0; a <= NX; a++) { const x = -w + (a / NX) * 2 * w; pos.push(x, y, z + dish(x)); } });
    for (let k = 0; k < prof.length - 1; k++) for (let a = 0; a < NX; a++) { const q = k * (NX + 1) + a; idx.push(q, q + 1, q + NX + 2, q, q + NX + 2, q + NX + 1); }
    const bed = new THREE.BufferGeometry(); bed.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bed.setIndex(idx); bed.computeVertexNormals(); own(bed.applyMatrix4(B), plastic);
    for (const sx of [-1, 1]) { const sp = [], si = []; prof.forEach(([y, z], k) => { const hs = 0.025 + (R + 0.01 - z) * 0 + k / prof.length * 0.03; sp.push(sx * w, y, z + dish(w), sx * w * 0.985, y, Math.max(z, 0) + dish(w) + hs); }); for (let k = 0; k < prof.length - 1; k++) { const q = k * 2; si.push(q, q + 1, q + 3, q, q + 3, q + 2); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setIndex(si); sg.computeVertexNormals(); own(sg.applyMatrix4(B), plastic); } // the side walls, rising toward the back
    { const tp = []; for (let a = 0; a <= NX; a++) { const x = -w + (a / NX) * 2 * w; tp.push(new V3(x, 0, R + dish(x))); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp), 32, 0.006, 8).applyMatrix4(B), plastic); } // the rolled rim along the top of the back wall
    { const y0 = -bl + 0.05, y1 = yc + 0.02; for (const fx of [-0.6, -0.3, 0, 0.3, 0.6]) own(new THREE.BoxGeometry(0.006, y1 - y0, 0.004).translate(fx * w, (y0 + y1) / 2, 0.002 + dish(fx * w)).applyMatrix4(B), plastic); } // the stiffening ribs under the bed
    own(new THREE.BoxGeometry(W * 1.004, 0.03, 0.004).translate(0, -bl + 0.012, 0.0005).applyMatrix4(B), new THREE.MeshStandardMaterial({ color: 0xb8bdc2, roughness: 0.35, metalness: 0.7 })); // the steel wear strip on the front edge
    const cp = (t, off) => [yc + R * Math.sin(t) + Math.sin(t) * off, R - R * Math.cos(t) - Math.cos(t) * off]; // a point on the back of the curl, off its surface
    { const pp = [], pi = [], T0 = 0.55, T1 = 1.5, NT = 10, NA = 6, hw = 0.055; for (let k = 0; k <= NT; k++) { const t = T0 + (T1 - T0) * k / NT; for (let a = 0; a <= NA; a++) { const x = -hw + 2 * hw * a / NA, [y, z] = cp(t, 0.005); pp.push(x, y, z + dish(x)); } } for (let k = 0; k < NT; k++) for (let a = 0; a < NA; a++) { const q = k * (NA + 1) + a; pi.push(q, q + 1, q + NA + 2, q, q + NA + 2, q + NA + 1); } const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); pg.setIndex(pi); pg.computeVertexNormals(); own(pg.applyMatrix4(B), dark); } // the socket plate, moulded to the back of the curl
    const sc = cp(1.0, 0.03), sock = new V3(0, sc[0], sc[1]).applyMatrix4(B), d2 = top.clone().sub(sock).normalize();
    own(cylAt(sock.clone(), sock.clone().addScaledVector(d2, 0.13), 0.022), dark); // the socket on the back wall
    own(cylAt(sock.clone().addScaledVector(d2, 0.1), top, 0.0155), mats.trim); // the shaft
    own(cylAt(top.clone().addScaledVector(d2, -0.2), top.clone().addScaledVector(d2, 0.012), 0.018), dark); own(new THREE.SphereGeometry(0.019, 16, 10).translate(top.x, top.y, top.z), dark); // the grip sleeve and the round end
    group.userData.grip = { p: top.clone().addScaledVector(d2, -0.02), ax: d2.clone().negate(), r: 0.015, two: 0.38 }; return; }
  own(cylAt(base.clone().addScaledVector(dir, 0.012), top, 0.0155), snow ? mats.trim : new THREE.MeshStandardMaterial({ color: 0xc8a066, roughness: 0.7 })); // the shaft
  own(cylAt(top.clone().addScaledVector(dir, 0.2), top.clone().addScaledVector(dir, -0.012), 0.018), mats.foam); own(new THREE.SphereGeometry(0.019, 16, 10).translate(top.x, top.y, top.z), mats.foam); // a moulded grip sleeve on the top, a round end for the palm
  const B = new THREE.Matrix4().compose(base, new THREE.Quaternion().setFromUnitVectors(new V3(0, -1, 0), dir), new V3(1, 1, 1)), w = W / 2, sh = new THREE.Shape();
  if (snow) { sh.moveTo(-w * 0.35, 0); sh.lineTo(w * 0.35, 0); sh.lineTo(w, -bl * 0.25); sh.lineTo(w, -bl); sh.lineTo(-w, -bl); sh.lineTo(-w, -bl * 0.25); sh.closePath(); }
  else { sh.moveTo(-0.025, 0.02); sh.lineTo(0.025, 0.02); sh.lineTo(w, -0.03); sh.lineTo(w, -bl * 0.6); sh.quadraticCurveTo(w * 0.7, -bl * 0.92, 0, -bl); sh.quadraticCurveTo(-w * 0.7, -bl * 0.92, -w, -bl * 0.6); sh.lineTo(-w, -0.03); sh.closePath(); } // a pointed digging blade, its socket at the top
  const g = new THREE.ShapeGeometry(sh, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, (snow ? 0.03 : 0.022) * (x / w) ** 2 - (snow ? 0.012 : 0.008)); } // dished: the sides curl up toward you
  g.computeVertexNormals(); own(g.applyMatrix4(B), steel);
  if (snow) own(new THREE.BoxGeometry(W, 0.006, 0.03).translate(0, -bl, 0.012).applyMatrix4(B), mats.trim); // the wear strip
  else { const tp = []; for (let i = 0; i <= 12; i++) { const x = -w * 0.9 + (i / 12) * w * 1.8; tp.push(new V3(x, -0.03, 0.022 * (x / w) ** 2 - 0.008 - 0.004)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp), 24, 0.006, 8).scale(1, 0.55, 1).translate(0, -0.03 * 0.45, 0).applyMatrix4(B), steel); } // the tread for the foot: a rolled fold along the blade's top edge, following its dish
  group.userData.grip = { p: top.clone().addScaledVector(dir, 0.02), ax: dir, r: 0.015, two: 0.38 };
}
/* a lobby dustpan: a pan 30 cm wide and 24 deep, its mouth a thin rubber lip flat on the floor, the sides rising to a 12 cm back wall with a cover over the rear half (so the dirt stays in when it is lifted),
   the long handle rising from the back. o: the middle of the mouth on the floor, facing +z (toward the broom); top: where the handle ends */
function dustpanGeo(own, o, top) {
  const pm = mats.foam, dk = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.7 }), w = 0.3, d = 0.24, hb = 0.12, t = 0.004, P = (x, y, z) => new V3(o.x + x, o.y + y, o.z + z);
  own(new THREE.BoxGeometry(w, t, d).translate(o.x, t / 2 + 0.001, o.z - d / 2), pm); // the floor of the pan
  own(new THREE.BoxGeometry(w, 0.003, 0.025).translate(o.x, 0.0015, o.z + 0.01), dk); // the rubber lip
  const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 0.025), new THREE.Vector2(d, hb), new THREE.Vector2(d, 0)]);
  for (const sx of [-1, 1]) own(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }).rotateY(Math.PI / 2).translate(o.x + sx * (w / 2) - (sx > 0 ? t : 0), o.y, o.z), pm); // the sides, rising to the back
  own(new THREE.BoxGeometry(w, hb, t).translate(o.x, hb / 2, o.z - d + t / 2), pm); // the back wall
  own(boxAt(w, 0.003, t * 1.5, P(0, hb - 0.002, -d + 0.003), P(0, hb * 0.62, -d * 0.5), 0.001), pm); // the cover over the rear half
  const hb0 = P(0, hb - 0.01, -d - 0.012); own(new RoundedBoxGeometry(0.05, 0.05, 0.03, 2, 0.008).translate(hb0.x, hb0.y, hb0.z), dk); // the socket on the back
  own(cylAt(hb0, top, 0.012), pm); own(cylAt(top, top.clone().add(top.clone().sub(hb0).normalize().multiplyScalar(0.012)), 0.013, 0.011), mats.trim); // the handle and its cap
  return top.clone().sub(hb0).normalize().negate(); // the handle's axis, top to bottom
}
function dustpanOnly(group, W, D, H) { // the dustpan alone, its handle in the right hand
  const own = meshIn(group), top = new V3(0, H, -0.02), ax = dustpanGeo(own, new V3(0, 0, -D + 0.24 + 0.02), top);
  group.userData.grip = { p: top.clone().addScaledVector(ax, 0.06), ax, r: 0.012 };
}
function broomGeo(group, W, D, H) {
  if (S.style === 'pan') { dustpanOnly(group, W, D, H); return; }
  const set = S.style === 'set', bx = set ? 0.07 : 0; if (set) { W = 0.28; } // the set: the broom in the right hand, the dustpan to the left in front, its handle in the left
  const own = meshIn(group), bris = new THREE.MeshStandardMaterial({ color: 0xd9c08a, roughness: 1 }), top = new V3(bx, H + 0.04, -0.02), F = new V3(bx, 0, set ? -D + 0.36 : -D + 0.08);
  const dir = F.clone().sub(top).normalize(), base = F.clone().addScaledVector(dir, -0.2); // one straight line: the push runs down the pole, through the block, into the bristles
  own(cylAt(base.clone().addScaledVector(dir, -0.005), top, 0.013), mats.foam); own(cylAt(top, top.clone().addScaledVector(dir, -0.012), 0.014, 0.012), mats.trim); // the pole (seated in the block) and its cap
  own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.03, 10).rotateZ(Math.PI / 2).translate(bx, top.y + 0.01, top.z), mats.trim); // the hanging loop
  const M = new THREE.Matrix4().compose(base, new THREE.Quaternion().setFromUnitVectors(new V3(0, -1, 0), dir), new V3(1, 1, 1)); // the head's frame: its −y down the pole
  own(new RoundedBoxGeometry(W, 0.05, 0.04, 3, 0.006).translate(0, -0.01, 0).applyMatrix4(M), mats.trim); // the block
  const sh = new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(W / 2 + 0.03, -0.17), new THREE.Vector2(-W / 2 - 0.03, -0.17)]);
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.032, bevelEnabled: false }).translate(0, -0.03, -0.016); const p = bg.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -0.1) p.setZ(i, p.getZ(i) * 1.5); } // splayed a little toward the tips
  bg.applyMatrix4(M); const q = new V3();
  for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); if (q.distanceTo(base) > 0.15) { q.addScaledVector(dir, -q.y / dir.y); p.setXYZ(i, q.x, q.y, q.z); } } // the tips cut on the slant, flat on the floor
  bg.computeVertexNormals(); own(bg, bris);
  group.userData.grip = { p: top.clone().addScaledVector(dir, 0.07), ax: dir, r: 0.013, two: 0.28 };
  if (set) { const pt = new V3(-0.2, 0.9, -0.15), pax = dustpanGeo(own, new V3(-0.1, 0, -D + 0.3), pt); // the pan in front of the bristles, its mouth to them
    group.userData.grip.pan = { p: pt.clone().addScaledVector(pax, 0.06), ax: pax }; group.userData.ctrlPt = top.clone().addScaledVector(dir, 0.07); }
}
function mopGeo(group, W, D, H) {
  const own = meshIn(group), m = vacMats(), flat = S.style === 'flat', hz = -D + (flat ? 0.08 : 0.12), top = new V3(0, H + 0.05, -0.02), base = new V3(0, flat ? 0.06 : 0.13, hz), dir = base.clone().sub(top).normalize();
  own(cylAt(base, top, 0.012), m.grey); own(cylAt(top.clone().addScaledVector(dir, 0.02), top.clone().addScaledVector(dir, 0.2), 0.015), mats.foam); own(cylAt(top, top.clone().addScaledVector(dir, 0.02), 0.016, 0.015), m.dark); // the steel pole, its soft grip and cap
  if (flat) { // a flat microfibre pad on a swivel plate
    own(new THREE.SphereGeometry(0.02, 16, 10).translate(0, 0.055, hz), m.dark);
    own(new RoundedBoxGeometry(W - 0.01, 0.022, 0.12, 3, 0.008).translate(0, 0.036, hz), mats.trim); // the plate
    own(new RoundedBoxGeometry(W, 0.024, 0.13, 3, 0.01).translate(0, 0.012, hz), new THREE.MeshStandardMaterial({ color: 0xe9eaec, roughness: 1 })); // the pad
  } else { // a string mop: a clamp with a fan of cords
    own(new RoundedBoxGeometry(0.11, 0.05, 0.05, 3, 0.012).translate(0, base.y, hz), mats.trim);
    const cords = [], N = 70; let sd = 3; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, rr = 0.06 + rnd() * W * 0.42, e = new V3(Math.cos(a) * rr, 0.0065, hz + Math.sin(a) * rr * 0.75); cords.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(Math.cos(a) * 0.03, base.y - 0.01, hz + Math.sin(a) * 0.02), new V3(Math.cos(a) * (0.05 + rr * 0.4), 0.05, hz + Math.sin(a) * rr * 0.4), e]), 6, 0.006, 5, false)); }
    own(mergeG(cords), new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 1 }));
  }
  group.userData.grip = { p: top.clone().addScaledVector(dir, 0.08), ax: dir, r: 0.015, two: 0.28 };
}
/* toasters: a two-slot pop-up (lever and browning dial on the right side; the bread up when idle, down while it toasts) or an oven toaster after Balmuda (a glass door, two knobs on the right, a water cup on top; the heaters glow while it runs) */
const breadMat = () => new THREE.MeshStandardMaterial({ color: 0xd8a35e, roughness: 0.95 });
function toasterGeo(group, W, D, H) {
  const own = meshIn(group), m = vacMats(), use = S.mode === 'use', cz = -D / 2, chrome = new THREE.MeshStandardMaterial({ color: 0xd4d6d9, metalness: 0.85, roughness: 0.2 });
  if (S.style !== 'oven') {
    const ft = 0.012; for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.01, 0.011, ft, 16).translate(sx * (W / 2 - 0.035), ft / 2, cz + sz * (D / 2 - 0.03)), m.dark); // the feet
    own(new RoundedBoxGeometry(W, H - ft, D, 6, Math.min(0.05, D * 0.24)).translate(0, ft + (H - ft) / 2, cz), mats.foam); // the body, rounded hard
    const sw = Math.min(0.13, W * 0.42), sd = 0.03; [-1, 1].forEach((s) => { const z = cz + s * D * 0.18;
      own(new RoundedBoxGeometry(sw + 0.012, 0.004, sd + 0.012, 2, 0.005).translate(0, H + 0.001, z), chrome); own(new THREE.BoxGeometry(sw, 0.002, sd).translate(0, H + 0.0035, z), m.dark); // the slot's rim and mouth
      const by = use ? Math.max(H - 0.1, ft + 0.072) : H - 0.04; own(new RoundedBoxGeometry(sw - 0.01, 0.12, 0.014, 3, 0.02).translate(0, by, z), breadMat()); }); // a slice of bread: up, or down in the slot while it toasts
    const sx = W / 2 + 0.001, ly = use ? ft + 0.05 : H - 0.06, lz = cz + D * 0.12; own(new THREE.BoxGeometry(0.002, H - 0.1, 0.008).translate(sx, ft + (H - ft) / 2, lz), m.dark); // the lever's track
    own(new RoundedBoxGeometry(0.03, 0.016, 0.034, 2, 0.006).translate(sx + 0.014, ly, lz), chrome); // the lever
    own(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 32).rotateZ(Math.PI / 2).translate(sx + 0.007, ft + (H - ft) * 0.45, cz - D * 0.2), chrome); // the browning dial
    own(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 20).rotateZ(Math.PI / 2).translate(sx + 0.003, ft + (H - ft) * 0.22, cz - D * 0.2), new THREE.MeshStandardMaterial({ color: 0xff8a3a, emissive: use ? 0xff5a1a : 0x000000, emissiveIntensity: 0.7 })); // cancel, lit while it toasts
    group.userData.ctrlPt = new V3(sx + 0.022, ly, lz); group.userData.ctrlTilt = 0; return;
  }
  const ft = 0.014, bh = H - ft, pw = Math.min(0.085, W * 0.24), dw = W - pw, dx = -W / 2 + dw / 2, dy0 = ft + 0.02, dh = bh - 0.06;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new RoundedBoxGeometry(0.03, ft, 0.03, 2, 0.006).translate(sx * (W / 2 - 0.03), ft / 2, cz + sz * (D / 2 - 0.035)), m.dark); // the feet
  { const yT = dy0 + dh, wl = 0.012, rb = (w, h, d, x, y, z, mt = mats.foam) => own(new RoundedBoxGeometry(w, h, d, 3, Math.min(0.012, w / 2.1, h / 2.1, d / 2.1)).translate(x, y, z), mt); // the body as a shell round the cavity (Balmuda: 357×321×209)
    rb(W, ft + bh - yT, D - 0.01, 0, (yT + ft + bh) / 2, cz - 0.005); rb(W, dy0 - ft + 0.004, D - 0.01, 0, (ft + dy0) / 2, cz - 0.005); // top and floor
    rb(wl, dh + 0.01, D - 0.01, -W / 2 + wl / 2, dy0 + dh / 2, cz - 0.005); rb(pw + 0.01, dh + 0.01, D - 0.01, W / 2 - (pw + 0.01) / 2, dy0 + dh / 2, cz - 0.005); // the left wall, the control side
    rb(dw, dh, 0.02, dx, dy0 + dh / 2, -D + 0.02); } // the back
  { const fw = 0.022, fy = dy0 + dh / 2, fz = -0.002, fr = (w, h, x, y) => own(new RoundedBoxGeometry(w, h, 0.012, 2, 0.004).translate(x, y, fz), m.dark); fr(dw - 0.012, fw, dx, dy0 + fw / 2); fr(dw - 0.012, fw, dx, dy0 + dh - fw / 2); fr(fw, dh, dx - (dw - 0.012) / 2 + fw / 2, fy); fr(fw, dh, dx + (dw - 0.012) / 2 - fw / 2, fy); } // the door's dark frame round the glass
  const win = new THREE.Mesh(new THREE.PlaneGeometry(dw - 0.05, dh - 0.03), new THREE.MeshPhysicalMaterial({ color: 0x15161a, roughness: 0.05, transparent: true, opacity: use ? 0.35 : 0.6, clearcoat: 1, depthWrite: false })); win.position.set(dx, dy0 + dh / 2, 0.001); group.add(win); // the glass, see-through when lit
  own(new RoundedBoxGeometry(dw * 0.7, 0.012, 0.018, 2, 0.005).translate(dx, dy0 + dh - 0.012, 0.012), chrome); // the handle along the door's top
  const inside = new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 0.6, emissive: use ? 0x7a2a05 : 0x000000, emissiveIntensity: 0.8 }); // lit orange by the heaters while it runs
  own(new THREE.BoxGeometry(dw - 0.03, dh - 0.01, 0.003).translate(dx, dy0 + dh / 2, -D + 0.032), inside); own(new THREE.BoxGeometry(dw - 0.03, 0.003, D - 0.05).translate(dx, dy0 + 0.004, cz), inside); // the cavity's dark back and floor
  const glow = new THREE.MeshStandardMaterial({ color: use ? 0xff7a2a : 0x5a5b5e, emissive: use ? 0xff6a1a : 0x000000, emissiveIntensity: 2, roughness: 0.5 });
  for (const y of [dy0 + 0.03, dy0 + dh - 0.03]) own(new THREE.CylinderGeometry(0.006, 0.006, dw - 0.022, 12).rotateZ(Math.PI / 2).translate(dx + 0.001, y, cz - 0.03), glow); // the heaters, top and bottom
  for (let i = 0; i < 7; i++) own(new THREE.CylinderGeometry(0.0015, 0.0015, D - 0.08, 6).rotateX(Math.PI / 2).translate(dx - (dw - 0.08) / 2 + i * (dw - 0.08) / 6, dy0 + 0.05, cz), chrome); for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.002, 0.002, dw - 0.022, 6).rotateZ(Math.PI / 2).translate(dx + 0.001, dy0 + 0.05, cz + sz * (D - 0.08) / 2), chrome); // the rack, its end wires out to the side walls
  own(new RoundedBoxGeometry(0.1, 0.012, 0.1, 2, 0.02).translate(dx - 0.01, dy0 + 0.058, cz + 0.01), breadMat()); // a slice on the rack
  const kx = W / 2 - pw / 2, kn = (y) => { own(new THREE.CylinderGeometry(0.021, 0.022, 0.032, 32).rotateX(Math.PI / 2).translate(kx, y, 0.006), chrome); own(new THREE.BoxGeometry(0.003, 0.016, 0.002).translate(kx, y + 0.006, 0.023), m.dark); };
  const ky1 = ft + bh * 0.68, ky2 = ft + bh * 0.3; kn(ky1); kn(ky2); // the mode knob above, the timer below
  own(new THREE.CylinderGeometry(0.004, 0.004, 0.003, 16).rotateX(Math.PI / 2).translate(kx, ft + bh * 0.88, -0.0085), new THREE.MeshStandardMaterial({ color: 0xffb070, emissive: use ? 0xff7a2a : 0x000000, emissiveIntensity: 1 })); // the lamp
  own(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 32).translate(-W * 0.3, H - 0.007, cz - D * 0.28), chrome); own(new THREE.CylinderGeometry(0.014, 0.014, 0.002, 24).translate(-W * 0.3, H - 0.003, cz - D * 0.28), m.dark); // the water inlet on top
  group.userData.ctrlPt = new V3(kx, ky2, 0.022); group.userData.ctrlTilt = 0;
}
/* a squeegee: short (a hand one for shower glass and windows: the blade up at H, the handle back toward the hand, thumb toward the blade) or long (a floor water pusher on a pole, in both hands) */
function squeegeeGeo(group, W, D, H) {
  const own = meshIn(group), m = vacMats(), rub = new THREE.MeshStandardMaterial({ color: 0x1e1f22, roughness: 0.85 });
  if (S.style !== 'floor') { // the blade across the top, flat on the glass in front; the handle hangs down and back from its middle to an upright fist (thumb up): it wipes the pane top to bottom
    const bz = -D + 0.008, by = H - 0.02, end = new V3(0, by - 0.2, bz + 0.07);
    own(new RoundedBoxGeometry(W, 0.032, 0.016, 3, 0.007).translate(0, by, bz + 0.014), mats.foam); // the blade's holder
    own(new THREE.BoxGeometry(W - 0.006, 0.022, 0.008).translate(0, by + 0.004, bz + 0.002), rub); // the rubber edge, against the glass
    const neck = new V3(0, by - 0.012, bz + 0.02); own(tubeAlong([neck, new V3(0, by - 0.06, bz + 0.03), new V3(0, by - 0.11, bz + 0.05), end], 0.013, 24), mats.foam); // the handle, curving down and back
    own(new THREE.SphereGeometry(0.0135, 16, 10).translate(end.x, end.y, end.z), mats.foam);
    const g = new V3(0, by - 0.15, bz + 0.058); group.userData.grip = { p: g, ax: end.clone().sub(new V3(0, by - 0.1, bz + 0.047)).normalize(), r: 0.014 }; return;
  }
  const hz = -D + 0.05, top = new V3(0, H + 0.05, -0.02), base = new V3(0, 0.07, hz), dir = base.clone().sub(top).normalize();
  own(cylAt(base, top, 0.012), m.grey); own(cylAt(top.clone().addScaledVector(dir, 0.02), top.clone().addScaledVector(dir, 0.2), 0.015), mats.foam); own(cylAt(top, top.clone().addScaledVector(dir, 0.02), 0.016, 0.015), m.dark); // the pole, its grip and cap
  own(new RoundedBoxGeometry(0.06, 0.05, 0.04, 3, 0.01).translate(0, 0.075, hz), mats.trim); // the socket
  own(new RoundedBoxGeometry(W, 0.045, 0.035, 3, 0.01).translate(0, 0.05, hz), mats.foam); // the frame across
  for (const s of [0, 1]) own(new THREE.BoxGeometry(W - 0.01, 0.03, 0.006).translate(0, 0.015, hz + (s ? 0.01 : -0.01)), rub); // the two rubber blades
  group.userData.grip = { p: top.clone().addScaledVector(dir, 0.08), ax: dir, r: 0.015, two: 0.28 };
}
/* combs and brushes held by the handle, head up (z from 0 toward −D, the pins or glass facing +z): a tail comb, a round brush, a paddle brush (oval or square), an open spiral vent brush (oval or square); and a hand mirror (round or square) */
const handLay = (look, st, W, D, H) => look === 'hmirror' ? { hw: 0.028, hd: Math.min(D, 0.016), hc: H * 0.2 } : st === 'tail' ? { hw: 0.008, hd: D, hc: H * 0.24 } : st === 'round' ? { hw: 0.027, hd: 0.027, hc: H * 0.22 } : { hw: 0.03, hd: 0.019, hc: H * 0.22 };
function flatPlate(shape, t, z0, bev = 0.0012) { return new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.0005, t - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, z0 + bev); }
const supEll = (a, b, n, sg = 64) => { const pts = []; for (let i = 0; i < sg; i++) { const t = (i / sg) * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t); pts.push(new THREE.Vector2(a * Math.sign(c) * Math.abs(c) ** (2 / n), b * Math.sign(sn) * Math.abs(sn) ** (2 / n))); } return pts; }; // n 2 an ellipse, 4+ a soft rectangle
function pinsAt(pts, z0, L, r = 0.0011, tip = 0.0022) { const g = []; for (const p of pts) { g.push(new THREE.CylinderGeometry(r, r, L, 6).rotateX(Math.PI / 2).translate(p.x, p.y, z0 + L / 2)); g.push(new THREE.SphereGeometry(tip, 8, 6).translate(p.x, p.y, z0 + L)); } return mergeG(g); }
function neckHandle(y1, wg, wn, we, tg, te, cz, dz = 0) { // a brush handle in one piece with its head: rounded at the end (y 0), full in the palm (wg across, tg thick), waisted (wn) and flaring out to we at y1 while it thins to the head's own te; cz the head's middle, dz how far the grip sits off it
  const N = 56, M = 40, pos = [], idx = [], sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, r = wg / 2;
  for (let i = 0; i <= N; i++) { const y = i < 14 ? r * 0.9 * (1 - Math.cos((i / 14) * Math.PI / 2)) : r * 0.9 + (y1 - r * 0.9) * ((i - 14) / (N - 14)), u = y / y1, cap = Math.sqrt(Math.max(0, 1 - ((r * 0.9 - Math.min(y, r * 0.9)) / (r * 0.9)) ** 2));
    const w = (wg + (wn - wg) * sm(0.35, 0.8, u) + (we - wn) * sm(0.8, 1, u)) * cap, t = (tg + (te - tg) * sm(0.55, 0.97, u)) * Math.max(cap, 0.02), z = cz + dz * (1 - sm(0.55, 0.97, u));
    for (const p of supEll(w / 2, t / 2, 2.6, M)) pos.push(p.x, y, z + p.y); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M; idx.push(a, c, b, b, c, d); }
  const top = pos.length / 3; pos.push(0, y1, cz); for (let j = 0; j < M; j++) idx.push(top, N * M + (j + 1) % M, N * M + j);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((_, k) => k % 3 ? [] : [pos[k], pos[k + 1]]), 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function combGeo(group, W, D, H) { const n0 = group.children.length; combGeo0(group, W, D, H); group.children.slice(n0).forEach((o) => o.geometry && o.geometry.translate(0, 0, D / 2).rotateY(Math.PI).translate(0, 0, -D / 2)); } // the pins and bristles toward −z, the side put to the hair
const headAy = (look, st, W, H) => look === 'hmirror' ? H - (st === 'square' ? Math.min(H * 0.6, W * 1.3) : W) / 2 : st === 'tail' ? H * 0.765 : st === 'round' ? H * 0.72 : H * 0.74; // the middle of the brush head or the glass (product frame y)
function combGeo0(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'paddleS', pinM = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 }), pale = new THREE.MeshStandardMaterial({ color: 0xf1ede6, roughness: 0.6 });
  if (st === 'tail') { // a rat-tail comb: the teeth off a spine along one side, a spike for parting below
    const hh = H * 0.47, y0 = H - hh, sp = 0.007, s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-0.002, y0 * 0.6, -0.003, y0 - 0.025); s.quadraticCurveTo(-0.004, y0 - 0.004, -W / 2, y0); s.lineTo(W / 2 - sp, y0); s.lineTo(W / 2 - sp, H - 0.004); s.quadraticCurveTo(W / 2 - sp, H, W / 2 - sp + 0.004, H); s.lineTo(W / 2 - 0.002, H); s.quadraticCurveTo(W / 2, H, W / 2, H - 0.003); s.lineTo(W / 2, y0 - 0.03); s.quadraticCurveTo(0.004, y0 * 0.55, 0, 0);
    own(flatPlate(s, D * 0.9, -D * 0.95, 0.0008), mats.foam); // the spine, the tail and the root the teeth hang from
    const teeth = [], tl = W - sp - 0.001; for (let y = y0 + 0.0015; y < H - 0.002; y += 0.0024) teeth.push(new RoundedBoxGeometry(tl, 0.0012, D * 0.7, 1, 0.0004).translate(W / 2 - sp - tl / 2 + 0.0005, y, -D / 2)); own(mergeG(teeth), mats.foam); // fine teeth
    return; }
  if (st === 'round') { // a round brush: a lathed handle, a slim barrel, rings of bristles out to W
    const hl = H * 0.44, R = W / 2, br = Math.min(0.012, R * 0.4), cz = -D / 2;
    own(lathe([[0, 0], [0.75, 0], [0.95, 0.03], [1, 0.4], [0.86, 0.85], [0.62, 0.94], [0.7, 1], [0, 1]].map(([r, y]) => [r * 0.0135, y * hl]), 32).translate(0, 0, cz), mats.foam); // the handle
    own(new THREE.CylinderGeometry(br, br, H - hl - 0.004, 24).translate(0, hl + (H - hl - 0.004) / 2, cz), pinM); own(new THREE.SphereGeometry(br, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, H - 0.004, cz), pinM); // the barrel and its cap
    const g = []; for (let y = hl + 0.012; y < H - 0.008; y += 0.0075) for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + (y * 400) % 1, dir = new V3(Math.cos(a), 0, Math.sin(a)), p0 = new V3(0, y, cz).addScaledVector(dir, br * 0.9), p1 = new V3(0, y, cz).addScaledVector(dir, R - 0.002); g.push(cylAt(p0, p1, 0.0008, 0.0008, 5)); g.push(new THREE.SphereGeometry(0.0018, 8, 6).translate(p1.x, p1.y, p1.z)); }
    own(mergeG(g), pinM); return; }
  const vent = st === 'ventR' || st === 'ventS', sq = st === 'paddleS' || st === 'ventS', hh = H * 0.52, cy = H - hh / 2, A = W / 2, B = hh / 2, t = vent ? 0.006 : 0.011, n = sq ? 5 : 2;
  own(neckHandle(vent ? H - hh + 0.005 : H - hh + 0.012, 0.028, vent ? 0.015 : 0.018, vent ? 0.026 : 0.034, 0.018, t - 0.0006, -D + t / 2, 0.003), mats.foam); // the handle runs into the head through a slim neck, as thick there as the head
  if (!vent) { // a paddle: a shell with an air cushion, pins through it
    const ol = supEll(A, B, n).map((p) => p.add(new THREE.Vector2(0, cy))); own(flatPlate(new THREE.Shape(ol), t, -D, 0.002), mats.foam);
    const cu = supEll(A - 0.006, B - 0.006, n).map((p) => p.add(new THREE.Vector2(0, cy))); own(flatPlate(new THREE.Shape(cu), 0.005, -D + t - 0.002, 0.0015), new THREE.MeshStandardMaterial({ color: 0x1f2023, roughness: 0.8 })); // the rubber cushion
    const pts = []; for (let y = -B + 0.012; y <= B - 0.012; y += 0.0105) for (let x = -A + 0.011; x <= A - 0.011; x += 0.0105) { const q = Math.abs(x / (A - 0.009)) ** n + Math.abs(y / (B - 0.009)) ** n; if (q < 1) pts.push(new THREE.Vector2(x + ((Math.round(y / 0.0105) % 2) * 0.005), y + cy)); }
    own(pinsAt(pts, -D + t + 0.003, D - t - 0.006), pale); return; }
  // a vent brush: a closed rim, even on both sides of the neck, and a ribbon spiralling in from it, open between the turns, pins standing along both
  { const rim = new THREE.Shape(supEll(A, B, n, 128).map((p) => p.add(new THREE.Vector2(0, cy)))); rim.holes.push(new THREE.Path(supEll(A - 0.0065, B - 0.0065, n, 128).map((p) => p.add(new THREE.Vector2(0, cy))).reverse())); own(flatPlate(rim, t, -D, 0.001), mats.foam); }
  const turns = 2.6, rw = 0.0065, inner = 0.16, N = 360, cen = [], P = (th) => { const s0 = 1 - (th / (Math.PI * 2 * turns)) * (1 - inner), c = Math.cos(th - Math.PI / 2), sn = Math.sin(th - Math.PI / 2); return new THREE.Vector2((A - rw / 2) * s0 * Math.sign(c) * Math.abs(c) ** (2 / n), cy + (B - rw / 2) * s0 * Math.sign(sn) * Math.abs(sn) ** (2 / n)); };
  for (let i = 0; i <= N; i++) cen.push(P((i / N) * Math.PI * 2 * turns));
  const z1 = -D + t, outer = [], innerS = []; cen.forEach((p, i) => { const a = cen[Math.max(0, i - 1)], b = cen[Math.min(N, i + 1)], tg = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize(), nr = new THREE.Vector2(tg.y, -tg.x); outer.push(p.clone().addScaledVector(nr, rw / 2)); innerS.push(p.clone().addScaledVector(nr, -rw / 2)); });
  { const e = cen[N], a = cen[N - 1], tg = new THREE.Vector2(e.x - a.x, e.y - a.y).normalize(), nr = new THREE.Vector2(tg.y, -tg.x), cap = []; for (let k = 1; k < 8; k++) { const q = (k / 8) * Math.PI; cap.push(e.clone().addScaledVector(nr, (rw / 2) * Math.cos(q)).addScaledVector(tg, (rw / 2) * Math.sin(q))); } // the inner end rounded off
    const sh = new THREE.Shape([...outer, ...cap, ...innerS.reverse()]); own(new THREE.ExtrudeGeometry(sh, { depth: t - 0.002, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.0008, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -D + 0.001), mats.foam); } // one flat ribbon, its edges softened
  const pts = []; let acc = 0; for (let i = 1; i <= N; i++) { acc += cen[i].distanceTo(cen[i - 1]); if (acc > 0.0075) { acc = 0; pts.push(cen[i]); } }
  own(pinsAt(pts, z1, D - t - 0.004, 0.001, 0.002), pale);
}
function hmirrorGeo(group, W, D, H) {
  const own = meshIn(group), sq = S.style === 'square', hh = sq ? Math.min(H * 0.6, W * 1.3) : W, cy = H - hh / 2;
  own(neckHandle(H - hh + 0.005, 0.026, 0.017, 0.032, Math.min(D * 1.1, 0.017), D * 0.9, -D / 2), mats.foam); // the handle, through a slim neck into the frame
  const ol = sq ? supEll(W / 2, hh / 2, 6, 96) : supEll(W / 2, W / 2, 2, 96), gl = sq ? supEll(W / 2 - 0.006, hh / 2 - 0.006, 6, 96) : supEll(W / 2 - 0.006, W / 2 - 0.006, 2, 96);
  own(flatPlate(new THREE.Shape(ol.map((p) => p.add(new THREE.Vector2(0, cy)))), D, -D, 0.0025), mats.foam); // the frame
  { const gm = planarMirror(new THREE.ShapeGeometry(new THREE.Shape(gl.map((p) => p.add(new THREE.Vector2(0, cy)))), 48)); gm.rotation.y = Math.PI; gm.position.z = -D - 0.0015; gm.userData.own = true; group.add(gm); } // glass on both faces, as most hand mirrors are // the glass on the back face (−z), toward the holder's face; the plain back shows to the room
}
/* a treadmill: a deck with the belt between two foot rails, the motor hood at the far end, two uprights up to the console (start key in the middle), side handrails; stood on mid-belt in use */
const TREAD = { deck: 0.2 };
const GCUP_ROW = { k: 'gcup', ko: '텀블러', en: 'Tumbler', opts: [['on', '있음', 'On'], ['off', '빈 컵홀더', 'Empty holder']], def: 'on', apply: true };
const cupRing = (own, mt, x, y, z) => { own(new THREE.CylinderGeometry(0.048, 0.042, 0.075, 28, 1, true).translate(x, y, z), mt); own(new THREE.CylinderGeometry(0.042, 0.042, 0.004, 28).translate(x, y - 0.036, z), mt); own(new THREE.TorusGeometry(0.048, 0.006, 8, 28).rotateX(Math.PI / 2).translate(x, y + 0.037, z), mt); };
/* a steel tumbler standing in a cup holder (its ring centred at x, y, z): about 75 mm across and 200 mm tall, narrower at the foot, a lid with a sip slider */
function gymTumbler(own, dark, x, y, z) {
  const st = new THREE.MeshStandardMaterial({ color: 0xe7e9ea, roughness: 0.32, metalness: 0.35 }), y0 = y - 0.034, V2 = THREE.Vector2;
  own(new THREE.LatheGeometry([[0, 0], [0.028, 0], [0.031, 0.003], [0.0325, 0.05], [0.0375, 0.12], [0.0375, 0.178]].map(([a, b]) => new V2(a, b)), 40).translate(x, y0, z), st);
  own(new THREE.LatheGeometry([[0.0375, 0.178], [0.039, 0.18], [0.039, 0.194], [0.036, 0.199], [0, 0.199]].map(([a, b]) => new V2(a, b)), 40).translate(x, y0, z), dark); own(new RoundedBoxGeometry(0.016, 0.005, 0.03, 2, 0.002).translate(x, y0 + 0.201, z), st);
}
DETAIL.stepmill = [GCUP_ROW];
DETAIL.treadmill = [{ k: 'tinc', ko: '경사', en: 'Incline', opts: [['0', '0%', '0%'], ['5', '5%', '5%'], ['10', '10%', '10%'], ['15', '15%', '15%']], def: '0', apply: true }, GCUP_ROW];
function treadmillGeo(group, W, D, H) {
  const inc = Math.atan(+(dv('tinc') || 0) / 100), zp = -0.08, outer = group, piv = new THREE.Group(); piv.position.set(0, 0, zp); piv.rotation.x = inc; const inner = new THREE.Group(); inner.position.set(0, 0, -zp); piv.add(inner); outer.add(piv); group = inner; // the incline: the whole machine tilts up at the front about its rear feet
  const own = meshIn(group), m = vacMats(), dk = TREAD.deck, hoodD = 0.32, z0 = -0.02, z1 = -D + 0.02, bw = Math.min(0.52, W - 0.2), rail = (W - bw) / 2 - 0.01;
  own(new RoundedBoxGeometry(W - 0.02, dk - 0.06, D - hoodD - 0.04, 3, 0.012).translate(0, 0.025 + (dk - 0.06) / 2, (z0 + z1 + hoodD) / 2), m.dark); // the deck's frame
  own(new THREE.BoxGeometry(bw, 0.012, D - hoodD - 0.08).translate(0, dk - 0.012, (z0 + z1 + hoodD) / 2), new THREE.MeshStandardMaterial({ color: 0x2b2c2f, roughness: 0.95 })); // the belt
  for (const sx of [-1, 1]) {
    own(new RoundedBoxGeometry(rail, 0.03, D - hoodD - 0.04, 2, 0.006).translate(sx * (bw / 2 + 0.005 + rail / 2), dk - 0.015, (z0 + z1 + hoodD) / 2), mats.trim); // the foot rails, level with the belt
    for (const z of [z0 - 0.06, z1 + 0.06]) own(new THREE.CylinderGeometry(0.02, 0.022, 0.025, 16).translate(sx * (W / 2 - 0.06), 0.0125, z), m.dark); // the feet
  }
  own(new RoundedBoxGeometry(bw + 0.02, 0.07, 0.07, 3, 0.012).translate(0, dk - 0.03, z0 - 0.035), m.dark); // the rear roller's cap
  own(new RoundedBoxGeometry(W, dk + 0.06, hoodD, 3, 0.02).translate(0, 0.025 + (dk + 0.06) / 2, z1 + hoodD / 2), mats.foam); // the motor hood
  const cy = H - 0.12, cz = z1 + hoodD + 0.18, px = W / 2 - 0.05, ph = [];
  for (const sx of [-1, 1]) { const a = new V3(sx * px, dk + 0.06, z1 + hoodD * 0.5), b = new V3(sx * px, cy - 0.04, cz); own(boxAt(0.05, 0, 0.07, a, b, 0.008), mats.foam); ph.push(b); // the uprights, leaning back toward the runner
    own(new RoundedBoxGeometry(0.085, 0.07, 0.15, 3, 0.02).translate(a.x, a.y + 0.02, a.z), m.dark); // the pivot shroud where the upright goes into the hood
    own(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 20).rotateZ(Math.PI / 2).translate(a.x, a.y + 0.025, a.z), m.grey); // its hinge bolt boss
    own(new RoundedBoxGeometry(0.075, 0.1, 0.11, 3, 0.02).translate(b.x, b.y - 0.02, b.z), m.dark); // the collar where the upright meets the console
    const hy0 = cy - 0.25, ht = (hy0 - a.y) / (b.y - a.y), h0 = new V3(sx * (px + 0.005), hy0, a.z + ht * (b.z - a.z) - 0.03), h1 = new V3(sx * (px + 0.005), cy - 0.3, cz + 0.4); own(cylAt(h0, h1, 0.016), m.dark); own(new RoundedBoxGeometry(0.06, 0.06, 0.07, 2, 0.015).translate(h0.x - sx * 0.005, h0.y, h0.z + 0.015), m.dark); // the handrail's clamp on the upright
    own(new THREE.SphereGeometry(0.016, 16, 10).translate(h1.x, h1.y, h1.z), m.dark); } // the handrails, the runner's hands either side
  const con = new THREE.Group(); con.position.set(0, cy, cz); con.rotation.x = deg(30); group.add(con); const co = meshIn(con); // the console, its face up toward the eyes
  co(new RoundedBoxGeometry(W - 0.02, 0.06, 0.26, 3, 0.012), mats.foam);
  co(new THREE.BoxGeometry(0.26, 0.004, 0.13).translate(0, 0.031, -0.02), new THREE.MeshStandardMaterial({ color: 0x0f1012, roughness: 0.3, emissive: 0x16303a, emissiveIntensity: 0.6 })); // the screen
  co(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 24).translate(0, 0.033, 0.085), new THREE.MeshStandardMaterial({ color: 0x3cb371, roughness: 0.4 })); // start
  co(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 24).translate(0.2, 0.033, 0.07), new THREE.MeshStandardMaterial({ color: 0xd8382e, roughness: 0.4 })); // stop
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) co(new RoundedBoxGeometry(0.04, 0.008, 0.025, 2, 0.003).translate(-0.24 + j * 0.05, 0.033, 0.03 + i * 0.045), m.grey); // speed and incline keys
  { const z = cz + 0.2, y = cy - 0.25, x = px - 0.062; for (const sx of [-1, 1]) { cupRing(own, m.dark, sx * x, y, z); own(new RoundedBoxGeometry(0.035, 0.04, 0.05, 2, 0.01).translate(sx * (px - 0.004), y - 0.012, z), m.dark); } // a cup holder clamped on each handrail, on the runner's side of the console: beside the hand, not out past it
    if (dv('gcup') !== 'off') gymTumbler(own, m.dark, x, y, z); }
  if (inc > 0) { const lift = (D - 0.08 + zp) * Math.sin(inc); for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.06, 0.03, 0.08, 2, 0.008).translate(sx * (W / 2 - 0.06), -0.004, z1 + 0.06), m.dark); outer.add(new THREE.Mesh(new RoundedBoxGeometry(W * 0.5, Math.max(0.01, lift), 0.06, 2, 0.008).translate(0, Math.max(0.01, lift) / 2, z1 + 0.08 + zp - zp), m.dark)); } // the lift motor's foot under the front
  piv.updateMatrix(); inner.updateMatrix(); con.updateMatrix(); const M = piv.matrix.clone().multiply(inner.matrix).multiply(con.matrix);
  outer.userData.ctrlPt = new V3(0, 0.035, 0.085).applyMatrix4(M); outer.userData.ctrlTilt = deg(60) - inc;
  const sz = Math.min(cz + 0.5, -0.35), fL = S.A ? S.A.footL / (S.scale || 1) : 0.26, deckY = (z) => dk * Math.cos(inc) - (z - zp) * Math.sin(inc);
  outer.userData.standOn = { y: deckY(sz - fL * 0.62) + 0.002, z: sz }; // about half a metre behind the console; on a slope the soles sit on the belt at the toes (they stay level)
}
/* a stair climber (step mill): a revolving staircase of three steps in a frame, the side rails up to the console, the climber on the second step holding the rails */
function stepmillGeo(group, W, D, H) {
  const own = meshIn(group), m = vacMats(), sw = Math.min(0.6, W - 0.2), rise = 0.2, run = 0.24, z0 = -0.1;
  own(new RoundedBoxGeometry(W, 0.08, D - 0.04, 3, 0.012).translate(0, 0.04, -D / 2), m.dark); // the base
  for (let i = 0; i < 3; i++) { const y = 0.08 + (i + 1) * rise, z = z0 - i * run; own(new RoundedBoxGeometry(sw, 0.03, run + 0.02, 2, 0.006).translate(0, y - 0.015, z - run / 2), new THREE.MeshStandardMaterial({ color: 0x2b2c2f, roughness: 0.9 })); own(new THREE.BoxGeometry(sw, rise, 0.01).translate(0, y - rise / 2, z), m.dark); } // the steps and their risers
  for (const sx of [-1, 1]) { const xs = sx * (sw / 2 + 0.06); own(new RoundedBoxGeometry(0.1, 0.08 + 3 * rise + 0.1, D - 0.3, 3, 0.02).translate(xs, (0.08 + 3 * rise + 0.1) / 2, -D / 2 - 0.1), mats.foam); // the side housings
    const a = new V3(xs, 0.08 + 3 * rise + 0.1, -0.35), b = new V3(xs, 1.25, -0.45), c = new V3(xs, 1.25, -0.05); if (sx > 0) { group.userData.handle = new V3(xs, 1.25, -0.42); group.userData.handleAxis = 'z'; group.userData.handleR = 0.016; } /* the climber's hand on the side rail */ own(cylAt(a, b, 0.016), m.dark); own(cylAt(b, c, 0.016), m.dark); own(new THREE.SphereGeometry(0.016, 14, 10).translate(b.x, b.y, b.z), m.dark); own(new THREE.SphereGeometry(0.016, 14, 10).translate(c.x, c.y, c.z), m.dark); } // the handrails, forward to the climber's hands
  const cnz = Math.max(-D + 0.3, -1.08), cw = Math.min(0.5, sw - 0.04), con = new THREE.Group(); con.position.set(0, H - 0.4, cnz); con.rotation.x = deg(35); group.add(con); const co = meshIn(con); // the console out at arm's length ahead of the climber's face, not in it: a hooded unit the size of a real one, on a neck from the mast
  { const nb = new V3(0, H - 0.27, -D + 0.12), nf = new V3(0, H - 0.43, cnz - 0.09); own(boxAt(0.1, 0, 0.08, nb, nf, 0.02), mats.foam); } // the neck, as wide as the mast, into the console's back
  co(new RoundedBoxGeometry(cw, 0.07, 0.3, 4, 0.025).translate(0, -0.005, 0), mats.foam); // the console body
  co(new RoundedBoxGeometry(cw - 0.03, 0.006, 0.26, 2, 0.003).translate(0, 0.031, 0), m.dark); // its dark face
  co(new RoundedBoxGeometry(cw - 0.02, 0.05, 0.035, 3, 0.012).translate(0, 0.045, -0.13), mats.foam); // the hood over the screen
  const scr = new THREE.MeshStandardMaterial({ color: 0x0f1012, roughness: 0.3, emissive: 0x16303a, emissiveIntensity: 0.6 }); co(new THREE.BoxGeometry(0.22, 0.004, 0.13).translate(0, 0.035, -0.045), scr); group.userData.tick = (on) => { scr.emissive.setHex(on ? 0x2a8fb0 : 0x16303a); scr.emissiveIntensity = on ? 1.4 : 0.6; }; // the screen, lit while it runs
  for (let i = 0; i < 6; i++) co(new RoundedBoxGeometry(0.03, 0.006, 0.02, 2, 0.003).translate(-0.1 + i * 0.04, 0.036, 0.055), m.grey); // the level keys under it
  co(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 24).translate(-0.06, 0.037, 0.1), new THREE.MeshStandardMaterial({ color: 0x3cb371, roughness: 0.4 })); co(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 24).translate(0.06, 0.037, 0.1), new THREE.MeshStandardMaterial({ color: 0xd8382e, roughness: 0.4 })); // start, stop
  for (const sx of [-1, 1]) co(new RoundedBoxGeometry(0.04, 0.012, 0.06, 2, 0.005).translate(sx * (cw / 2 - 0.03), 0.037, 0.09), m.dark); // the up/down rockers at the ends
  own(new RoundedBoxGeometry(0.12, H - 0.2, 0.1, 3, 0.02).translate(0, (H - 0.2) / 2, -D + 0.12), mats.foam); // the column up to the console
  { const x = sw / 2 + 0.06, y = 1.24, z = -0.575; for (const sx of [-1, 1]) { cupRing(own, m.dark, sx * x, y, z); own(new RoundedBoxGeometry(0.03, 0.035, 0.085, 2, 0.01).translate(sx * x, y, -0.49), m.dark); } // a cup holder on the front end of each side rail, just ahead of the climber's hand
    if (dv('gcup') !== 'off') gymTumbler(own, m.dark, x, y, z); }
  { const zb = z0 - 3 * run, ht = 0.08 + 3 * rise + 0.1, L = zb - (-D + 0.02); // behind the top step: the housing over the turning stair and its drive, closed up between the sides
    own(new RoundedBoxGeometry(sw + 0.02, ht - 0.08, L, 3, 0.02).translate(0, 0.08 + (ht - 0.08) / 2, zb - L / 2), mats.foam);
    own(new RoundedBoxGeometry(sw + 0.04, 0.05, 0.14, 2, 0.015).translate(0, ht - 0.025, zb + 0.03), m.dark); // its hood lip over the top step, where the stair turns in
    own(new RoundedBoxGeometry(sw - 0.04, 0.012, L - 0.06, 2, 0.004).translate(0, ht + 0.006, zb - 0.03 - (L - 0.06) / 2), m.dark); } // a dark tread mat on its top
  con.updateMatrix(); group.userData.ctrlPt = new V3(-0.06, 0.041, 0.1).applyMatrix4(con.matrix); group.userData.ctrlTilt = deg(55);
  group.userData.standOn = { y: 0.08 + 2 * rise, z: z0 - run - run / 2 }; // on the second step
}
/* a self-balancing hoverboard: two wheels in fenders at the ends, the deck between with a rubber footpad over each, a light bar in front; stood on, a foot on each pad */
function hoverGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, r = H * 0.47, dark = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.8 }), wl = 0.06;
  for (const s of [-1, 1]) { const x = s * (W / 2 - wl / 2); own(new THREE.CylinderGeometry(r, r, wl, 32).rotateZ(Math.PI / 2).translate(x, r, cz), dark); own(new THREE.CylinderGeometry(r * 0.55, r * 0.55, wl + 0.004, 24).rotateZ(Math.PI / 2).translate(x, r, cz), steelM()); // the wheels and hubs
    own(new THREE.CylinderGeometry(r + 0.012, r + 0.012, wl + 0.04, 32, 1, true, -Math.PI / 2 - 1.2, 2.4).rotateZ(Math.PI / 2).translate(x - s * 0.014, r, cz), mats.foam); } // the fenders over them
  const dw = W - 2 * wl - 0.01; own(new RoundedBoxGeometry(dw, H * 0.42, D, 4, 0.03).translate(0, r, cz), mats.foam); // the deck
  for (const s of [-1, 1]) own(new RoundedBoxGeometry(dw * 0.42, 0.008, D * 0.78, 2, 0.003).translate(s * dw * 0.25, r + H * 0.21 + 0.004, cz), dark); // the footpads
  own(new THREE.BoxGeometry(dw * 0.5, 0.012, 0.004).translate(0, r, 0.002), new THREE.MeshStandardMaterial({ color: 0x9fd9ff, emissive: 0x4fb3ff, emissiveIntensity: 0.8 })); // the light bar
  group.userData.standOn = { y: r + H * 0.21 + 0.008, z: cz };
}
/* a bathroom scale: a square tempered-glass (or white) plate on a slim base with four small feet, the readout under the glass near the front edge;
   the smart (body-composition) one has four steel electrode pads where the heels and balls of the feet go. Stood on, barefoot, a foot each side */
function bscaleGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, smart = S.style === 'smart', ft = 0.004, base = H * 0.45, dark = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.6 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.011, 0.012, ft + 0.001, 16).translate(sx * (W / 2 - 0.035), (ft + 0.001) / 2, cz + sz * (D / 2 - 0.035)), dark); // the feet
  own(new RoundedBoxGeometry(W - 0.02, base, D - 0.02, 3, 0.012).translate(0, ft + base / 2, cz), mats.foam); // the base
  const gt = H - ft - base, glass = new THREE.MeshPhysicalMaterial({ color: smart ? 0x2a2c30 : 0xf4f6f7, roughness: 0.08, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 });
  own(new RoundedBoxGeometry(W, gt, D, 3, Math.min(0.018, gt / 2 - 0.0005)).translate(0, ft + base + gt / 2, cz), glass); // the plate
  const top = H, lcd = new THREE.MeshStandardMaterial({ color: 0x0c0d0e, emissive: smart ? 0x6fd3ff : 0xd8f0ff, emissiveIntensity: 0.25, roughness: 0.3 });
  own(new THREE.BoxGeometry(0.07, 0.0008, 0.024).translate(0, top + 0.0004, -D + 0.017), lcd); // the readout window, at the edge in front of the toes
  { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 68; const x = cv.getContext('2d'); x.fillStyle = smart ? '#6fd3ff' : '#e9f6ff'; x.font = 'bold 50px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('65.4', 74, 36); x.font = 'bold 18px sans-serif'; x.fillText('kg', 142, 50);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; own(new THREE.PlaneGeometry(0.062, 0.022).rotateX(-Math.PI / 2).translate(0, top + 0.0009, -D + 0.017), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); } // the weight, read the right way up by the person standing on it
  if (smart) { const steel = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.25, metalness: 0.9 }); for (const sx of [-1, 1]) for (const [zz, len] of [[cz - D * 0.13, 0.085], [cz + D * 0.3, 0.06]]) own(new RoundedBoxGeometry(0.07, 0.0016, len, 2, 0.0007).translate(sx * 0.075, top + 0.0008, zz), steel); } // the electrode pads: balls of the feet forward, heels back
  const fL = S.A ? S.A.footL / (S.scale || 1) : 0.26; group.userData.standOn = { y: top + 0.0015, z: Math.max(-0.008 - 0.55 * fL, -D + 0.45 * fL + 0.03) }; // the whole foot on the plate: the heel just in from the back edge, the toes short of the readout
}
/* stairs up half a storey: equal risers (about 165 mm) and treads (270 mm, 20 mm nosing) to a landing, closed sides, a handrail on the right at 900 mm over the nosings; stood on the third step in use */
function stairLay(D, H) { const land = 0.9, n = Math.max(2, Math.round(H / 0.165)), rise = H / n, run = (D - land) / (n - 1); return { n, rise, run, land }; }
function stairsGeo(group, W, D, H) {
  const own = meshIn(group), m = vacMats(), L = stairLay(D, H), wood = new THREE.MeshStandardMaterial({ color: 0xc9a77c, roughness: 0.7 });
  const sh = new THREE.Shape(); sh.moveTo(0, 0); for (let i = 0; i < L.n; i++) { const z = i * L.run; sh.lineTo(z, (i + 1) * L.rise); sh.lineTo(i === L.n - 1 ? D : z + L.run, (i + 1) * L.rise); } sh.lineTo(D, 0); sh.lineTo(0, 0); // the side profile (z back from the first riser, y up)
  const body = new THREE.ExtrudeGeometry(sh, { depth: W - 0.04, bevelEnabled: false, curveSegments: 1 }); body.rotateY(Math.PI / 2); body.translate(-(W - 0.04) / 2, 0, 0); // x across, z back to −z
  body.computeVertexNormals(); own(body, mats.trim);
  for (let i = 0; i < L.n; i++) { const d = i === L.n - 1 ? L.land : L.run + 0.02; own(new RoundedBoxGeometry(W - 0.04, 0.025, d, 2, 0.004).translate(0, (i + 1) * L.rise - 0.0125 + 0.0005, -(i * L.run) - d / 2 + 0.02), wood); } // the treads, nosed 20 mm over the riser
  for (const sx of [-1, 1]) { const st = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false, curveSegments: 1 }); st.rotateY(Math.PI / 2); const p = st.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (p.getY(i) > 0.001 ? 0.05 : 0)); st.translate(sx > 0 ? W / 2 - 0.02 : -W / 2, 0, 0); st.computeVertexNormals(); own(st, mats.foam); } // the closed side stringers, 50 mm over the treads
  const rx = W / 2 - 0.035, rh = 0.9, nz = (i) => -(i * L.run) + 0.02, pitch = L.rise / L.run, ny = (z) => L.rise + (nz(0) - z) * pitch; // the pitch line through the nosings
  const railY = (z) => Math.min(ny(z), L.n * L.rise) + rh, zTop = nz(L.n - 1), zEnd = -D + 0.06, rr = 0.022; // 900 over the nosings, level along the landing
  const z0 = -L.run / 2 + 0.02, p0 = new V3(rx, railY(z0), z0), p1 = new V3(rx, railY(zTop), zTop), p2 = new V3(rx, railY(zTop), zEnd);
  own(cylAt(p0, p1, rr), mats.foam); own(cylAt(p1, p2, rr), mats.foam); for (const p of [p0, p1, p2]) own(new THREE.SphereGeometry(rr, 20, 12).translate(p.x, p.y, p.z), mats.foam); // the rail up the flight, along the landing, its joints rounded
  for (const [z, y0] of [[z0, L.rise], [zEnd, L.n * L.rise]]) own(new RoundedBoxGeometry(0.05, railY(z) - rr - y0, 0.05, 2, 0.006).translate(rx, y0 + (railY(z) - rr - y0) / 2, z), m.grey); // newel posts at the foot and the far end
  for (let i = 1; i < L.n - 1; i++) { const z = -(i * L.run) - L.run / 2 + 0.02, y0 = (i + 1) * L.rise; own(cylAt(new V3(rx, y0, z), new V3(rx, railY(z) - rr * 0.6, z), 0.008), m.grey); } // a baluster on every tread, tread to the rail's underside
  for (let z = zTop - 0.3; z > zEnd + 0.15; z -= 0.3) own(cylAt(new V3(rx, L.n * L.rise, z), new V3(rx, railY(z) - rr * 0.6, z), 0.008), m.grey); // and along the landing
  const sz = -(2.5 * L.run) + 0.02, hz = sz - 0.12; group.userData.standOn = { y: 3 * L.rise + 0.0015, z: sz, x: Math.max(0, rx - 0.36) }; // on the third tread, toward the rail
  group.userData.handle = new V3(rx, railY(hz), hz); group.userData.handleAxis = 'z'; group.userData.handleR = rr; group.userData.handleRise = -pitch; // the right hand on the rail a little ahead, the rail running down toward the climber
  group.userData.ctrlPt = group.userData.handle.clone(); group.userData.ctrlTilt = 0;
}
const NEWGEO = { bevdisp: bevdispGeo, wpitch: wpitchGeo, wdisp: wdispGeo, stepmill: stepmillGeo, hover: hoverGeo, bscale: bscaleGeo, comb: combGeo, hmirror: hmirrorGeo, treadmill: treadmillGeo, stairs: stairsGeo, squeegee: squeegeeGeo, toaster: toasterGeo, stickvac: stickvacGeo, broom: broomGeo, shovel: shovelGeo, mop: mopGeo, recycle: recycleGeo, foodrfid: foodRfidGeo, binchute: binChuteGeo, overbed: overbedGeo, floordesk: floordeskGeo, mbed: mbedGeo, digicam: faceOut(digicamGeo), camcorder: faceOut(camcorderGeo), dslr: faceOut(dslrGeo), instphoto: instphotoGeo, shaver: shaverGeo, blender: blenderGeo, espresso: espressoGeo, night: nightGeo, bathshelf: bathshelfGeo, wshelf: wshelfGeo, airfryB: airfryBGeo, airfryO: airfryOGeo, oven: ovenGeo, pctower: pctowerGeo, mixer: mixerGeo, hairiron: hairironGeo, tape: tapeGeo, scissors: scissorsGeo, lockbox: lockboxGeo, induct: inductGeo, board: boardGeo, bedtable: bedtableGeo, petcarrier: petcarrierGeo, petbowl: petbowlGeo, campchair: campchairGeo, styler: stylerGeo, projector: faceOut(projectorGeo), aispeaker: aispeakerGeo, showerbooth: showerBoothGeo, showerH: showerHGeo, showerR: showerRGeo, ebrush: ebrushGeo, patio: patioGeo, sunbed: sunbedGeo, charger: chargerGeo, tray: trayGeo, plant: plantGeo, perfume: perfumeGeo, candle: candleGeo, petri: petriGeo, flask: flaskGeo, beaker: beakerGeo, locker: lockerGeo, rack: rackGeo, tent: tentGeo, loft: loftBedGeo, yogamat: yogamatGeo, tub: tubGeo, robotst: robotstGeo };
/* lying on the sun lounger (the back as raised, the legs out along it) and sitting on the patio set's front chair */
const sunLie = () => S.source === 'box' && ((S.look === 'planeF' && planeFPos() !== 'seat') || S.look === 'sunbed' || S.look === 'mbed' || S.look === 'tub' || S.look === 'shampoo' || S.look === 'massage' || S.look === 'dental' || S.look === 'optable' || S.look === 'wbenchF' || S.look === 'wbenchA') && (S.mode === 'use' || S.look === 'optable') && !carried() && S.place === 'floor'; // an operating table: always with its patient on it
const tentIn = (p) => S.source === 'box' && S.look === 'tent' && S.mode === 'use' && !carried() && S.place === 'floor' && (dv('tpose') ?? 'sit') === p; // inside the tent: sitting up or lying on the pad
const TENT_PAD = 0.03; // the sleeping pad's thickness
const patioSit = () => S.source === 'box' && S.look === 'patio' && S.mode === 'use' && S.place === 'floor' && +(dv('chairs') ?? 4) > 0;
const sunLay = () => { if (S.look === 'planeF') { const me = planeFMine(S.w / 1000, S.d / 1000); return { x: me.x, zb: me.zb + 0.02, a: planeFA(), t: 0.03, top: PLANEF.seat, kn: 0 }; } if (S.look === 'shampoo') return shampooLay(); if (S.look === 'massage') return massageLay(); if (S.look === 'dental') { const D = S.d / 1000; return { zb: -D / 2 - D * 0.04, a: deg(36), t: 0, top: 0.55, kn: 0 }; } /* the dental chair: on the reclined back, the seat top at 55 cm */ if (S.look === 'wbenchF' || S.look === 'wbenchA') { const A = S.A && S.A.H ? S.A : null, k = S.scale || 1, D = S.d / 1000, th = A ? A.thigh / k : 0.43, Hk = A ? A.H / k : 1.7, flat = S.look === 'wbenchF', top = S.h / 1000; /* a weight bench: on the back on the pad, the knees just past its front end, the feet down on the floor either side */
    const hip = flat ? -Math.max(Math.min(D - 0.52 * Hk, th - 0.04), 0.12) : -WB.seat + 0.02, zb = flat ? hip - 0.1 : -WB.seat; return { zb, a: wbenchA(), t: WB.pt - 0.025, top: top - 0.025, kn: 0, noFoot: true }; } /* sunk 25 mm into the foam */ if (S.look === 'optable') return { zb: -S.d / 1000 + 0.07 + 0.47 * (S.A ? S.A.H / S.scale : 1.7), a: 0, t: 0, top: OPT_TOP, kn: 0 }; /* flat on its back, the head on the ring at the head end */ if (S.look === 'tub') { const L = tubLay(); return { zb: L.zb, a: L.a, t: 0, top: L.top }; } if (S.look === 'mbed') { const L = mbedLay(); return { zb: L.hz, a: L.a, t: 0.012 + L.mt, top: L.top, kn: L.kn, x: L.n === 2 ? -(L.dw + 0.012) / 2 : 0 }; } const D = S.d / 1000, bl = Math.min(0.72, D * 0.38); return { zb: -(D - bl), a: deg(clamp(+(dv('back') ?? 45), 0, 80)) }; };
/* lying back on a raised back rest: how far in front of its hinge the hips sit (m), so the seat takes the buttocks and the rest takes the back (no gap behind) */
const lieHipOff = (A, def) => { const sl = sunLay(), a = sl.a, t = sl.t || 0, d1 = 0.055 * A.H, d2 = 0.5 * (A.hipD || 0.2) + 0.01; return a > deg(8) ? clamp((t + d2 - (t + d1) * Math.cos(a)) / Math.sin(a), 0, Math.max(def, 0.25)) : def; }; // the rest pivots at its foot, t under its top face
const lieHeadS = (A, off) => { const sl = sunLay(), a = sl.a; return ((sl.t || 0) + 0.055 * A.H) * Math.sin(a) - off * Math.cos(a) + 0.43 * A.H; }; // how far up the rest from its hinge the head lies
const sunFlex = () => -(90 - (sunLay().a * 180) / Math.PI); // the trunk laid back along the back rest: 90° back when it is flat
const patioChairZ = () => -S.d / 2000 + Math.max(S.w, S.d) / 2000 + 0.28; // the front chair's middle (product's own frame)
const FSPA_HIP = 0.3, FSPA_STOOL = 0.42; // a foot spa is used sitting on a low stool in front of it (m, product frame)
/* fitted to the body: the stool no higher than the knee hollow over the rollers, the hips back so the shins drop into the basin, the feet in its middle (a child's nearer its front) */
const fspaFit = (A) => { const k = S.scale || 1, D = S.d / 1000; if (!A || !A.thigh) return { seat: FSPA_STOOL, hip: FSPA_HIP, feet: -D / 2 }; const seat = clamp((A.shank + A.ankleY) / k + 0.055, 0.25, FSPA_STOOL), fz = A.thigh / k + 0.06, hip = Math.max(0.2, -D / 2 + fz), feet = clamp(hip - fz, -D / 2, -0.08); return { seat, hip, feet }; };
const fspaSit = () => S.source === 'box' && S.look === 'fspa' && S.mode === 'use' && !carried() && S.place === 'floor';
const saunaSit = () => S.source === 'box' && (S.look === 'hsauna' || S.look === 'sauna') && S.mode === 'use' && !carried() && S.place === 'floor';
const boothSit = () => S.source === 'box' && S.look === 'booth' && S.mode === 'use' && !carried() && S.place === 'floor';
const planeSit = () => typeof carSeatIn === 'function' && carSeatIn() ? true : S.source === 'box' && ['plane', 'planeF', 'theatre'].includes(S.look) && !(S.look === 'planeF' && planeFPos() !== 'seat') && S.mode === 'use' && !carried() && S.place === 'floor';
const rowSeat = () => { const W = S.w / 1000, D = S.d / 1000, hz = (front, lo, hi) => (S.A ? clamp(front + 0.085 - S.A.thigh / S.scale, lo, hi) : lo + 0.06); // the hips as far forward as puts the knees past the seat's front (the calves clear of it)
  if (S.look === 'car') { const f = carFit(S.A), kc = carK(); return { x: carSideX() * CAR.seatX * kc.x, zb: 0, z: -(f.u + f.back) * kc.z, seat: carSeatTop(S.A), edge: 0.375, lean: carKind() === 'rear' ? CAR.leanR : f.lean }; }
  return S.look === 'planeF' ? { ...planeFMine(W, D), seat: PLANEF.seat, edge: 0.3, z: hz(PLANEF.cd, 0.16, 0.4), lean: -15 } : S.look === 'theatre' ? { ...theatMine(W, D), seat: THEAT.seat, edge: 0.3, z: hz(THEAT.cd + 0.02, 0.14, 0.36), lean: -10 } : { ...planeMine(W, D), seat: PLANE.seat, edge: 0.3, z: 0.15, lean: -((PLANE.rec + (dv('myrec') === 'rec' ? PLANE_REC : 0)) * 180 / Math.PI) - 2 } /* back in the seat: the pelvis against the back's foot, the trunk laid along the back at its angle, no gap behind */; }; // where I sit in these seats
const campSit = () => S.source === 'box' && S.look === 'campchair' && S.mode === 'use' && S.place === 'floor';
const LIE_SINK = { shampoo: 0.05, dental: 0.016, rect: 0.012, spa: 0.016, massage: 0.017, optable: 0.017 }; // lying on these: the body down onto the cushion or the tub's floor (m, product frame), so the buttocks and back rest on it
function seatSpecial(A) { // set the seat up for these two; true when done
  const k = S.scale;
  if (planeSit()) { const r = rowSeat(); Object.assign(A, { seated: true, chair: 'product', seatTop: (r.seat - 0.01) * k, hipZ: 0, seatEdge: r.edge * k, seatRound: null, footrest: S.look === 'car' && carFeet(A, r) ? { side: carFeet(A, r) } : null, lounge: false, parked: false }); return true; } // in my seat
  if (boothSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: BOOTH_SEAT * k, hipZ: 0, seatEdge: 0.3 * k, seatRound: null, footrest: null, lounge: false, parked: false }); return true; } // on the study chair at the desk
  if (saunaSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: (S.look === 'sauna' ? SAUNA.seat : HSAUNA.seat) * k, hipZ: 0, seatEdge: 0.22 * k, seatRound: null, footrest: null, lounge: false, parked: false }); return true; } // on the stool or the bench inside
  if (rifleSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: rifleSeat(A), hipZ: 0, seatEdge: 0.15 * k, seatRound: null, footrest: null, lounge: false, parked: false }); return true; } // on the stool behind the bench
  if (typeof celloSit === 'function' && celloSit()) { const kk = k, fr = (sd) => ({ x: sd * CELLO.fx * kk, y: 0, z: (sd > 0 ? CELLO.fz.L : CELLO.fz.R) * kk, pole: new V3(sd * 0.6, 0.8, 0.6) }); Object.assign(A, { seated: true, chair: 'product', seatTop: CELLO.seat * k, hipZ: 0, seatEdge: 0.15 * k, seatRound: null, footrest: { side: fr }, lounge: false, parked: false }); return true; } // a cellist on the front of the chair, the feet wide either side of the cello
  if (typeof harpSit === 'function' && harpSit()) { const kk = k, fr = (sd) => ({ x: sd * (sd > 0 ? HARP.fx.L : HARP.fx.R) * kk, y: 0, z: HARP.fz * kk, pole: new V3(sd * 0.7, 0.8, 0.5) }); Object.assign(A, { seated: true, chair: 'product', seatTop: HARP.seat * k, hipZ: 0, seatEdge: 0.15 * k, seatRound: null, footrest: { side: fr }, lounge: false, parked: false }); return true; } // a harpist on the stool, the knees either side of the soundbox, the feet by the pedals
  if (typeof drumSit === 'function' && drumSit()) { const kk = k, fr = (sd) => ({ x: sd * (sd > 0 ? DRUM.fx.L : DRUM.fx.R) * kk, y: DRUM.fy * kk, z: DRUM.fz * kk }); Object.assign(A, { seated: true, chair: 'product', seatTop: DRUM.seat * k, hipZ: 0, seatEdge: 0.12 * k, seatRound: null, footrest: { side: fr }, lounge: false, parked: false }); return true; } // on the throne, the right foot on the kick pedal, the left on the hi-hat's
  if (easelSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: EASEL_STOOL * k, hipZ: 0, seatEdge: 0.15 * k, seatRound: null, footrest: null, lounge: false, parked: false }); return true; } // on the tall stool at the easel
  if (fspaSit()) { const f = fspaFit(A); Object.assign(A, { seated: true, chair: 'product', seatTop: f.seat * k, hipZ: 0, seatEdge: 0.15 * k, seatRound: null, footrest: { y: 0.075 * k, z: (f.hip - f.feet) * k }, lounge: false, parked: false }); return true; } // on the stool, both feet down in the basin on its rollers (nobody stands in a foot spa)
  if (vanSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: VAN_STOOL * k, hipZ: 0, seatEdge: 0.15 * k, seatRound: null, footrest: null, lounge: false, parked: false }); return true; } // on the stool at the vanity
  if (foldSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: (S.h / 1000 * 0.56 + 0.005) * k, hipZ: 0, seatEdge: 0.2 * k, seatRound: null, footrest: null, lounge: false, parked: false }); return true; } // on the padded seat
  if (busSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: 0.44 * k, hipZ: 0, seatEdge: 0.2 * k, seatRound: null, footrest: null, lounge: false, parked: false }); return true; } // on one of the pair of bus seats
  if (campSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: (S.h / 1000 * 0.45 - 0.035) * k, hipZ: 0, seatEdge: 0.36 * k, seatRound: null, footrest: null, lounge: false, parked: false, headRecline: deg(5) }); return true; } // in the sagging seat, the head back with the body (not bowed)
  if (sunLie()) { const sl = sunLay(), kr = sl.kn ?? 0, kn = kr ? Math.asin(Math.min(0.9, (A.thigh - 0.12 * k) * Math.sin(kr) / A.thigh)) : 0, top = ((sunLay().top ?? S.h / 1000) + (S.look === 'shampoo' ? 0.03 : 0) - (LIE_SINK[S.look === 'tub' ? S.style : S.look] || 0)) * k + 0.011 * A.H, py = top + 0.055 * A.H; /* a shampoo chair: on its firm seat, not sunk into it */ Object.assign(A, { seated: true, chair: 'product', seatTop: top, hipZ: 0, seatEdge: A.thigh, seatRound: null, lounge: false, parked: false, thighA: kn, headRecline: S.look === 'optable' || S.look === 'wbenchF' || S.look === 'wbenchA' ? 0 : S.look === 'mbed' ? deg(4) : S.look === 'shampoo' ? -deg(32) : S.look === 'massage' ? deg(0) : deg(Math.max(8, 30 - (sunLay().a * 180) / Math.PI * 0.3)), footrest: sl.noFoot ? null : sl.lb ? { y: py - A.ankleY - 0.012 - A.shank * Math.sin(sl.lb), z: A.thigh + A.shank * Math.cos(sl.lb), zMin: -5, zMax: 5 } : { y: py - A.ankleY - 0.012 + (kr ? (mbedLay().Lt * Math.sin(kr) - 0.3 * Math.sin(kr * 0.12)) * k : 0), z: A.thigh + A.shank, zMin: -5, zMax: 5 } }); return true; } // the thighs and shins straight out along the cushion, the heels on it
  if (loftBunkSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: 0.45 * k, hipZ: 0, seatEdge: 0.12 * k, seatRound: null, footrest: null, lounge: false, parked: false }); return true; } // on the lower mattress's front edge
  if (matIn()) { const top = Math.max(0.005, S.h / 1000) * k, py = top + 0.055 * A.H; Object.assign(A, { seated: true, chair: 'product', seatTop: top, hipZ: 0, seatEdge: A.thigh, seatRound: null, lounge: false, parked: false, thighA: 0, headRecline: 0, footrest: { y: py - A.ankleY - 0.045, z: A.thigh + A.shank, zMin: -5, zMax: 5 } }); return true; } // on the mat, cross-legged
  if (fdIn()) { const top = (dv('fdcush') !== 'off' ? FD_CUSH : 0.005) * k, py = top + 0.055 * A.H; Object.assign(A, { seated: true, chair: 'product', seatTop: top, hipZ: 0, seatEdge: A.thigh, seatRound: null, lounge: false, parked: false, thighA: 0, headRecline: 0, footrest: { y: py - A.ankleY - 0.045, z: A.thigh + A.shank, zMin: -5, zMax: 5 } }); return true; } // on the floor (on a cushion), the legs straight out under the desk
  if (btIn()) { const top = BT_MT * k, py = top + 0.055 * A.H; Object.assign(A, { seated: true, chair: 'product', seatTop: top, hipZ: 0, seatEdge: A.thigh, seatRound: null, lounge: false, parked: false, thighA: 0, headRecline: 0, footrest: { y: py - A.ankleY - 0.012, z: A.thigh + A.shank, zMin: -5, zMax: 5 } }); return true; } // sitting up in bed, the legs straight out under the table
  if (tentIn('sit')) { const top = TENT_PAD * k, py = top + 0.055 * A.H; Object.assign(A, { seated: true, chair: 'product', seatTop: top, hipZ: 0, seatEdge: A.thigh, seatRound: null, lounge: false, parked: false, thighA: 0, headRecline: 0, footrest: { y: py - A.ankleY - 0.045, z: A.thigh + A.shank, zMin: -5, zMax: 5 } }); return true; } // on the pad, the legs straight out toward the door
  if (salonSit()) { const k = S.scale, fy = Math.max(0.12, S.h / 1000 - SALON.foot) * k, fz = (-0.55 * S.d / 1000 + 0.42) * k - salonHipZ(), free = A.shank + A.ankleY + 0.02 < S.h / 1000 * k && Math.hypot(fz, S.h / 1000 * k - fy) < 0.97 * (A.thigh + A.shank + A.ankleY); Object.assign(A, { seated: true, chair: 'product', seatTop: (S.h / 1000) * k, hipZ: 0, seatEdge: 0.22 * k, seatRound: null, footrest: free ? { y: fy + 0.012 * k, z: fz - 0.06 * k } : null, lounge: false, parked: false }); const fr = salonFront() - salonHipZ(); if (A.thigh + 0.04 * k < fr) Object.assign(A, { thighA: 0, footrest: null, seatFrontRel: { y: (S.h / 1000) * k, z: fr } }); return true; } // on the cushion; once the seat is pumped up past the shins, the feet on the footrest's plate (fz: its middle ahead of the hips), if the legs reach it; thighs shorter than the seat (a child): the legs out along it, the shins down past its front edge
  if (patioSit()) { Object.assign(A, { seated: true, chair: 'product', seatTop: 0.4625 * k, hipZ: 0, seatEdge: 0.3 * k, seatRound: null, footrest: null, lounge: false, parked: false }); return true; }
  return false;
}
function placeSpecial() { // after the usual layout: on the lounger's cushion with the hips by the hinge, or on the front chair facing the table
  if (!S.A || !S.A.seated) return;
  let at = null, ry = Math.PI;
  if (sunLie()) { const sl = sunLay(); at = new V3(sl.x ?? 0, 0, sl.zb + lieHipOff(S.A, S.look === 'mbed' ? 0.12 : 0.1)); ry = 0; } // facing the foot end: the legs run toward the front, the back lies back on the raised rest
  else if (btIn()) at = new V3(0, 0, BT_HIP);
  else if (fdIn()) at = new V3(0, 0, FD_HIP);
  else if (matIn()) { at = new V3(0, 0, -S.d / 1000 * S.scale / 2); ry = 0; } // in the middle of the mat, facing its front end
  else if (loftBunkSit()) { at = new V3(0, 0, -0.085 - 0.12); ry = 0; } // under the deck, the hips back on the mattress, facing out // in bed facing the table, its front edge over the lap
  else if (tentIn('sit')) { at = new V3(0, 0, -S.d / 1000 * 0.72); ry = 0; } // back of the middle, facing the door
  else if (salonSit()) { at = new V3(0, 0, salonHipZ()); ry = 0; } // back in the seat, facing out
  else if (rifleSit()) at = new V3(rifleHipX(), 0, rifleHipZ()); // on the stool, the shoulder to the butt
  else if (typeof drumSit === 'function' && drumSit()) at = new V3(0, 0, (DRUM.zs + DRUM.hip) * S.scale);
  else if (typeof harpSit === 'function' && harpSit()) at = new V3(0, 0, (HARP.zs + HARP.hip) * S.scale);
  else if (typeof celloSit === 'function' && celloSit()) at = new V3(0, 0, (CELLO.zs + CELLO.hip) * S.scale); // on the throne, behind the snare
  else if (easelSit()) at = new V3(0, 0, 0.36 * S.scale); // on the stool, facing the canvas
  else if (S.source === 'box' && S.look === 'easel' && S.mode === 'use' && S.place === 'floor') at = new V3(0, 0, 0.3 * S.scale); // standing back from the canvas, an arm's length to paint
  else if (vanSit()) at = new V3(0, 0, 0.4 * S.scale);
  else if (fspaSit()) at = new V3(0, 0, fspaFit(S.A).hip * S.scale); // on the stool, facing the spa // on the stool, facing the mirror
  else if (foldSit()) { at = new V3(0, 0, -0.21 * S.scale); ry = 0; } // the hips at the back of the seat, facing out
  else if (busSit()) { at = busHip(); ry = 0; } // back in the seat beside the pole, facing forward
  else if (campSit()) { at = new V3(0, 0, -S.d / 1000 + CAMP.zs + 0.02 + 0.074 * S.A.H / S.scale); ry = 0; } // the back against the sling's back (the hips as far ahead of it as this body is deep behind them), facing out
  else if (patioSit()) at = new V3(0, 0, patioChairZ() + 0.09); // the hips a little back on the seat
  else if (loftDeskSit()) { holder.updateMatrixWorld(true); const lk = [S.persona, S.height, S.bmi, S.pkey, S.h, S.w, S.d, S.scale, JSON.stringify(S.det || {})].join('|'); if (lk !== S._loftKey) { S._loftKey = lk; S.loftBack = 0; } const w = holder.localToWorld(new V3(0, 0, loftDeskFront() + 0.2 * S.scale + (S.loftBack || 0))); /* sat back when too tall to bend under the deck at the desk */ if (human.parent) human.parent.worldToLocal(w); human.position.z = w.z; GAP_NOW = null; return; } // at the desk under the deck, as far from its edge as at any desk, the chair with them
  if (planeSit()) { const me = rowSeat(); at = new V3(me.x * S.scale, 0, (me.zb + me.z) * S.scale); ry = 0; } // back in my seat, facing the seat in front
  if (boothSit()) { at = new V3(0, 0, (boothSeatZ(S.d / 1000) + 0.1) * S.scale); ry = Math.PI; } // back on the chair, facing the desk
  if (saunaSit()) { at = new V3(0, 0, -S.d / 1000 * S.scale + (S.look === 'sauna' ? 0.04 + SAUNA.back : 0.022 + HSAUNA.back) * S.scale); ry = 0; } // back on the seat, facing the door
  if (!at) return;
  holder.updateMatrixWorld(true); const w = holder.localToWorld(at); if (human.parent) human.parent.worldToLocal(w);
  human.position.set(w.x, 0, w.z); human.rotation.set(0, ry, 0); GAP_NOW = null;
}

/* coplanar faces of two parts (a panel laid flush on a body, a screen on its bezel) fight for the same depth and flicker as the camera
   moves. After each build: faces bucketed by plane; where two parts' faces overlap in the same plane, the part added later (the detail)
   is drawn with a polygon offset so it always wins. Its material is a copy that follows the original's colour and finish each frame */
const ZF_SYNC = ['color', 'emissive', 'opacity', 'transparent', 'map', 'roughness', 'metalness', 'visible', 'side'];
const ZF_V = new WeakMap(), ZF_OF = new WeakMap();
function zfVariant(m, lvl) {
  if (ZF_OF.has(m)) return m; let vs = ZF_V.get(m); if (!vs) ZF_V.set(m, (vs = {})); let v = vs[lvl];
  if (!v) { v = m.clone(); v.polygonOffset = true; v.polygonOffsetFactor = -lvl; v.polygonOffsetUnits = -4 * lvl; ZF_OF.set(v, m); vs[lvl] = v; }
  return v;
}
const zfSync = function () { const ms = [].concat(this.material); for (const v of ms) { const o = v && ZF_OF.get(v); if (!o) continue; for (const k of ZF_SYNC) { const a = o[k]; if (a && a.isColor) v[k].copy(a); else if (v[k] !== a) { v[k] = a; if (k === 'map' || k === 'transparent' || k === 'side') v.needsUpdate = true; } } } };
function deZfight(root) {
  try {
    root.updateMatrixWorld(true); const meshes = [];
    root.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.attributes.position && !o.isInstancedMesh) meshes.push(o); });
    if (meshes.length < 2) return;
    const B = new Map(), a = new V3(), b = new V3(), c = new V3(), e1 = new V3(), e2 = new V3(), n = new V3(); let tris = 0;
    meshes.forEach((o, id) => {
      const g = o.geometry, pa = g.attributes.position, ix = g.index, cnt = ix ? ix.count : pa.count, ms = [].concat(o.material);
      if (cnt > 60000 || tris > 120000) return; tris += cnt / 3;
      const grs = g.groups.length ? g.groups : [{ start: 0, count: cnt, materialIndex: 0 }];
      for (const gr of grs) { const m = ms[gr.materialIndex] || ms[0]; if (!m || m.depthWrite === false || m.depthTest === false || (m.transparent && m.opacity < 0.3)) continue;
        for (let i = gr.start; i < Math.min(cnt, gr.start + gr.count); i += 3) {
          const i0 = ix ? ix.getX(i) : i, i1 = ix ? ix.getX(i + 1) : i + 1, i2 = ix ? ix.getX(i + 2) : i + 2;
          a.fromBufferAttribute(pa, i0).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(pa, i1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(pa, i2).applyMatrix4(o.matrixWorld);
          n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)); const ar = n.length() / 2; if (ar < 1e-6) continue; n.multiplyScalar(0.5 / ar);
          const ax = Math.abs(n.x) > Math.abs(n.y) && Math.abs(n.x) > Math.abs(n.z) ? 0 : Math.abs(n.y) > Math.abs(n.z) ? 1 : 2, u = (ax + 1) % 3, w = (ax + 2) % 3, A = [a, b, c].map((p) => [p.getComponent(u), p.getComponent(w)]);
          const key = Math.round(n.x * 40) + ',' + Math.round(n.y * 40) + ',' + Math.round(n.z * 40) + ',' + Math.round(n.dot(a) / 0.0001);
          let arr = B.get(key); if (!arr) B.set(key, (arr = [])); arr.push({ id, A, ar });
        } }
    });
    const pen = (t1, t2) => { let mn = 1e9; for (const T of [t1, t2]) for (let e = 0; e < 3; e++) { const p0 = T[e], p1 = T[(e + 1) % 3]; let nx = p1[1] - p0[1], ny = p0[0] - p1[0]; const L = Math.hypot(nx, ny); if (L < 1e-9) continue; nx /= L; ny /= L; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const q of t1) { const d = q[0] * nx + q[1] * ny; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const q of t2) { const d = q[0] * nx + q[1] * ny; b0 = Math.min(b0, d); b1 = Math.max(b1, d); } mn = Math.min(mn, Math.min(a1, b1) - Math.max(a0, b0)); if (mn <= 0) return mn; } return mn; };
    const pairs = new Set();
    for (const [key, arr] of B) { const k = key.split(','), nb = B.get(k[0] + ',' + k[1] + ',' + k[2] + ',' + (+k[3] + 1)), all = nb ? arr.concat(nb) : arr; if (all.length < 2 || all.length > 3000) continue;
      const ids = new Set(all.map((t) => t.id)); if (ids.size < 2) continue;
      for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < all.length; j++) { const P = arr[i], Q = all[j]; if (P.id === Q.id) continue; const lo = Math.min(P.id, Q.id), hi = Math.max(P.id, Q.id), pk = lo * 100000 + hi; if (pairs.has(pk)) continue; if (pen(P.A, Q.A) > 0.0003) pairs.add(pk); } }
    if (!pairs.size) return;
    const lvl = new Array(meshes.length).fill(0); [...pairs].sort((x, y) => x - y).forEach((pk) => { const lo = Math.floor(pk / 100000), hi = pk % 100000; lvl[hi] = Math.min(4, Math.max(lvl[hi], lvl[lo] + 1)); });
    meshes.forEach((o, id) => { if (!lvl[id] || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return; o.material = Array.isArray(o.material) ? o.material.map((m) => zfVariant(m, lvl[id])) : zfVariant(o.material, lvl[id]); o.onBeforeRender = zfSync; });
  } catch (e) { console.warn('deZfight', e); }
}

/* ---------- a rollator (a walker on four wheels) and a folding chair ---------- */
// half the distance between the rollator's grips (m)
/* product frame: the grips toward the person at +z, running fore and aft, the frame ahead; big castors at the front, fixed wheels at the back,
   a padded seat over a bag, a padded back bar across, brake levers under the grips with their cables */
function rollatorGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), X = kit(group, mats.foam), r = 0.012, hb = luggageHandle() / S.scale, hw = W / 2 - 0.035, wr = 0.1;
  const tyre = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.8 }), hub = new THREE.MeshStandardMaterial({ color: 0x5c5f62, roughness: 0.4, metalness: 0.4 }), grip = new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.9 });
  const zr = -0.13, zf = -D + 0.1, sy = Math.min(0.6, hb - 0.28), J = (s) => new V3(s * hw, sy - 0.03, zr - 0.09);
  const wheel = (x, z) => { own(new THREE.CylinderGeometry(wr, wr, 0.03, 32).rotateZ(Math.PI / 2).translate(x, wr, z), tyre); own(new THREE.CylinderGeometry(wr * 0.62, wr * 0.62, 0.034, 24).rotateZ(Math.PI / 2).translate(x, wr, z), hub); own(new THREE.CylinderGeometry(0.014, 0.014, 0.04, 12).rotateZ(Math.PI / 2).translate(x, wr, z), M.steel); };
  for (const s of [-1, 1]) {
    const x = s * hw, xi = s * (hw - 0.03);
    wheel(s * (hw + 0.005), zr); X.rod(new V3(xi, wr, zr), new V3(xi, wr + 0.05, zr), r * 0.8); // the back wheel on its axle stub
    wheel(s * (hw - 0.01), zf - 0.035); X.rod(new V3(s * (hw - 0.01), wr, zf - 0.035), new V3(s * (hw - 0.01), wr + 0.09, zf), 0.008); own(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 16).translate(s * (hw - 0.01), wr + 0.1, zf), hub); // a castor: its fork and swivel
    X.rod(new V3(xi, wr + 0.05, zr), J(s), r); // the back leg up to the hinge
    X.rod(new V3(s * (hw - 0.01), wr + 0.11, zf), J(s).add(new V3(0, 0.12, 0.02)), r); // the front post, raked back up to the stem
    const top = new V3(x, hb - 0.04, -0.15);
    X.rod(J(s), top, r); // the stem up to the handle
    const tube = new THREE.CatmullRomCurve3([top, new V3(x, hb - 0.005, -0.12), new V3(x, hb, -0.08)]); own(new THREE.TubeGeometry(tube, 12, r, 10), mats.foam);
    own(new THREE.CylinderGeometry(0.016, 0.016, 0.13, 20).rotateX(Math.PI / 2).translate(x, hb, -0.04 + 0.025), grip); own(new THREE.CylinderGeometry(0.019, 0.019, 0.01, 20).rotateX(Math.PI / 2).translate(x, hb, 0.04), grip); // the grip, a flared end
    own(new RoundedBoxGeometry(0.02, 0.012, 0.115, 2, 0.005).translate(x, hb - 0.035, -0.0425), grip); own(new RoundedBoxGeometry(0.03, 0.038, 0.03, 2, 0.008).translate(x, hb - 0.016, -0.1), grip); // the brake lever under it, its housing
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(x, hb - 0.02, -0.11), new V3(s * (hw + 0.05), hb - 0.15, -0.2), new V3(s * (hw + 0.03), sy - 0.05, zr - 0.06), new V3(s * (hw + 0.01), wr + 0.08, zr)]), 24, 0.003, 6), tyre); // its cable down to the back wheel
    X.rod(new V3(x, sy - 0.03, zr - 0.09), new V3(s * (hw - 0.01), sy - 0.03, zf + 0.04), r * 0.8); // the seat rail
  }
  for (const [a, b] of [[new V3(-hw, 0.24, -D * 0.45), new V3(hw, sy - 0.06, -D * 0.45)], [new V3(hw, 0.24, -D * 0.45), new V3(-hw, sy - 0.06, -D * 0.45)]]) X.rod(a, b, 0.009); // the folding cross brace
  own(new RoundedBoxGeometry(2 * hw - 0.02, 0.05, Math.min(0.32, D * 0.5), 3, 0.015).translate(0, sy, (zr - 0.09 + zf + 0.04) / 2), mats.trim); // the seat
  own(new RoundedBoxGeometry(2 * hw - 0.1, 0.17, Math.min(0.26, D * 0.4), 2, 0.02).translate(0, sy - 0.12, (zr - 0.09 + zf + 0.04) / 2), tyre); // the bag under it
  own(new THREE.CylinderGeometry(0.03, 0.03, 2 * hw - 0.03, 20).rotateZ(Math.PI / 2).translate(0, sy + 0.2, zr - 0.06), mats.trim); // the back bar
}
DETAIL.rollator = [{ ...DR('bar', '손잡이 높이', 'Handle height', 750, 1000, 880, 10), apply: true }];

/* a folding chair, open: the back posts run on down as the front legs, the back legs cross them at the seat's pivot; a padded seat, an
   arched padded back with a hand slot. Folded: all of it flat in one plane, the seat turned up between the posts under the back */
function foldchairGeo(group, W, D, H) {
  const own = meshIn(group), X = kit(group, mats.foam), r = 0.011, hw = W / 2 - 0.014, fold = dv('fold') === 'fold', pad = mats.trim;
  const cap = new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.8 }), bh = 0.24, bw = W - 0.02;
  const back = () => { const sh = new THREE.Shape(), hwb = bw / 2, rr = hwb; sh.moveTo(-hwb, 0); sh.lineTo(hwb, 0); sh.lineTo(hwb, bh - rr * 0.45); sh.absarc(0, bh - rr * 0.45 - Math.sqrt(rr * rr - hwb * hwb + 1e-9), rr, 0, Math.PI, false); sh.lineTo(-hwb, 0);
    const hole = new THREE.Path(), hy = bh - 0.05; hole.absellipse(0, hy, 0.045, 0.014, 0, Math.PI * 2, true); sh.holes.push(hole);
    return new THREE.ExtrudeGeometry(sh, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, -0.016); };
  const foot = (p) => own(new THREE.CylinderGeometry(0.014, 0.012, 0.022, 12).translate(p.x, 0.011, p.z), cap);
  if (fold) {
    const zu = -0.025, zl = -D + 0.015, top = H - bh + 0.02;
    for (const s of [-1, 1]) { X.rod(new V3(s * hw, 0.01, zu), new V3(s * hw, top + 0.05, zu - 0.004), r); X.rod(new V3(s * (hw - 0.026), 0.01, zl), new V3(s * (hw - 0.026), top - 0.12, zl + 0.012), r); foot(new V3(s * hw, 0, zu)); foot(new V3(s * (hw - 0.026), 0, zl)); }
    for (const [y, z, x] of [[0.1, zu, hw], [0.14, zl, hw - 0.026]]) X.rod(new V3(-x, y, z), new V3(x, y, z), r * 0.8); // the bars across, low down
    own(new RoundedBoxGeometry(W - 0.07, 0.4, 0.04, 3, 0.012).translate(0, top - 0.23, (zu + zl) / 2), pad); // the seat, turned up
    own(back().translate(0, top - 0.02, zu - 0.002), pad); return;
  }
  const sy = H * 0.56, sd = Math.min(0.4, D * 0.8), ft = new V3(0, 0, -D * 0.28), tp = new V3(0, H - 0.04, -D + 0.05), lean = Math.atan2(tp.z - ft.z, tp.y - ft.y); // the posts' line, from the front foot up to the top of the back
  const post = (s, y) => new V3(s * hw, y, ft.z + (tp.z - ft.z) * (y / tp.y));
  for (const s of [-1, 1]) {
    X.rod(post(s, 0.01), post(s, H - 0.03), r); foot(post(s, 0));
    const rf = new V3(s * (hw - 0.026), 0.01, -D + 0.012), rt = new V3(s * (hw - 0.026), sy - 0.045, -0.04); X.rod(rf, rt, r); foot(rf); // the back leg, from behind up to the seat's front
    X.rod(new V3(s * (hw - 0.012), sy - 0.04, -0.03), post(s, sy - 0.04), r * 0.8); // the seat's side rail, to its pivot on the post
  }
  X.rod(post(-1, 0.13), post(1, 0.13), r * 0.8); { const zb = -D + 0.012 + (D - 0.052) * 0.14 / (sy - 0.055); X.rod(new V3(-(hw - 0.026), 0.15, zb), new V3(hw - 0.026, 0.15, zb), r * 0.8); } // the bars across, low down, each on its pair of legs
  own(new RoundedBoxGeometry(W - 0.03, 0.045, sd, 3, 0.014).translate(0, sy - 0.0225 + 0.005, -0.01 - sd / 2), pad); // the seat
  const bk = back().rotateX(lean); const c = post(0, H - bh - 0.01); own(bk.translate(0, c.y, c.z + 0.02), pad); // the back, on the posts' slope
}
DETAIL.foldchair = [{ k: 'fold', ko: '상태', en: 'State', opts: [['open', '펼침', 'Open'], ['fold', '접힘', 'Folded']], def: 'open', apply: true }];
const busSit = () => S.source === 'box' && S.look === 'busseat' && S.mode === 'use' && !carried() && S.place === 'floor';
const busHip = () => new V3((S.w / 1000 / 4) * S.scale, 0, (-S.d / 1000 + 0.2) * S.scale); // the hips against the foot of the back
const foldSit = () => S.source === 'box' && S.look === 'foldchair' && S.mode === 'use' && S.place === 'floor' && dv('fold') !== 'fold';
NEWK.add('rollator'); NEWK.add('foldchair'); NEWGEO.rollator = rollatorGeo; NEWGEO.foldchair = foldchairGeo;
/* sat back in a chair, sofa, bench or seat with a back: the trunk laid back from its hips, past the seat's own lean f0 (degrees, negative is back), till the upper back is on the backrest,
   found by casting rays back at the product from where the shoulder blades would be (a seat with no back, or one out of reach, leaves f0) */
/* the same for a seat drawn as a product of its own (a theatre or plane seat, a folding or camping chair, a salon chair, a sauna bench): where its hips sit is asked, and the back goes at most 22 degrees further */
const REST_LEAN = { key: '', v: 0 };
const restHips = () => { const k = S.scale; if (planeSit()) { const me = rowSeat(); return S.look === 'car' ? null : new V3(me.x * k, 0, (me.zb + me.z) * k); }
  return foldSit() ? new V3(0, 0, -0.21 * k) : busSit() ? busHip() : campSit() ? new V3(0, 0, -S.d / 1000 + CAMP.zs + 0.02 + 0.074 * S.A.H / k) : salonSit() ? new V3(0, 0, salonHipZ()) : saunaSit() ? new V3(0, 0, -S.d / 1000 * k + (S.look === 'sauna' ? 0.04 + SAUNA.back : 0.022 + HSAUNA.back) * k) : null; }; // holder frame, facing +z
function restLean(f0) {
  const A = S.A, c = A && A.seated && A.chair === 'product' && restHips(); if (!c) return f0;
  const key = [S.pkey, S.persona, S.height, S.bmi, S.w, S.d, S.h, S.scale, JSON.stringify(S.det || {}), c.x, c.z, A.seatTop, f0].join('|'); if (REST_LEAN.key === key) return REST_LEAN.v;
  product.updateMatrixWorld(true); holder.updateMatrixWorld(true); const parts = []; product.traverse((o) => { if (o.isMesh && o.visible) parts.push(o); }); if (!parts.length) return f0;
  const dir = new V3(0, 0, -1).transformDirection(holder.matrixWorld), hy = A.seatTop + 0.055 * A.H, h = 0.3 * A.H, wx = 0.05 * A.H, memo = new Map();
  const face = (y) => { const q = Math.round(y * 200); if (memo.has(q)) return memo.get(q); let b = null; for (const x of [-wx, wx]) { CHAIR_RC.set(holder.localToWorld(new V3(c.x + x, y, c.z)), dir); CHAIR_RC.far = 0.7; const hit = CHAIR_RC.intersectObjects(parts, false)[0]; if (hit) { const z = holder.worldToLocal(hit.point.clone()).z; b = b === null ? z : Math.max(b, z); } } memo.set(q, b); return b; };
  let v = f0; for (let e = 0; e <= 22 && v === f0; e += 1) { const t = deg(Math.max(0, -f0) + e); for (const [f, d] of [[1, 0.052], [0.8, 0.06], [0.6, 0.068], [0.45, 0.074]].map(([f, q]) => [f, q * A.H])) { const b = face(hy + f * h * Math.cos(t) - d * Math.sin(t)); if (b !== null && c.z - d * Math.cos(t) - f * h * Math.sin(t) <= b + 0.006) { v = -(Math.max(0, -f0) + e); break; } } }
  REST_LEAN.key = key; REST_LEAN.v = v; return v;
}
const CHAIR_LEAN = { key: '', v: 0 }, CHAIR_RC = new THREE.Raycaster();
function chairLean(f0) {
  const A = S.A; if (!A || !A.seated || A.chair !== 'product' || S.mode !== 'use' || carried() || !isFurniture() || A.lounge || A.recliner || !['sofa', 'armchair', 'chair', 'bench', 'office', 'carseat'].includes(furn()) || (furn() === 'bench' && dv('bkind') === 'entry')) return f0;
  const key = [S.pkey, S.persona, S.height, S.bmi, S.w, S.d, S.h, S.scale, JSON.stringify(S.det || {}), A.hipZ, A.seatTop, f0].join('|'); if (CHAIR_LEAN.key === key) return CHAIR_LEAN.v;
  product.updateMatrixWorld(true); holder.updateMatrixWorld(true); const parts = []; product.traverse((o) => { if (o.isMesh && o.visible && !(o.material && o.material.transparent)) parts.push(o); });
  const dir = new V3(0, 0, -1).transformDirection(holder.matrixWorld), hy = A.seatTop + 0.055 * A.H, d = 0.0756 * A.H, h = 0.3 * A.H, wx = 0.05 * A.H; // the back's surface this far behind the hip joint; the shoulder blades this far above it
  const face = (y) => { let b = null; for (const x of [-wx, 0, wx]) { CHAIR_RC.set(holder.localToWorld(new V3(x, y, A.hipZ)), dir); CHAIR_RC.far = 1.2; const hit = CHAIR_RC.intersectObjects(parts, false)[0]; if (hit) { const z = holder.worldToLocal(hit.point.clone()).z; b = b === null ? z : Math.max(b, z); } } return b; }; // the backrest's face at height y (holder frame), or null
  let v = f0, seen = false; for (let a = Math.max(0, -f0); a <= 35 && v === f0; a += 1) { const t = deg(a); for (const f of [1, 0.8, 0.6, 0.45]) { const y = hy + f * h * Math.cos(t) - d * Math.sin(t), z = A.hipZ - d * Math.cos(t) - f * h * Math.sin(t), b = face(y); if (b === null) continue; seen = true; if (z <= b + 0.008) { v = -a; break; } } if (!seen) break; } // the highest point of the back that the rest reaches touches first (a low sofa back meets the back lower down)
  CHAIR_LEAN.key = key; CHAIR_LEAN.v = v; return v;
}
const restSit = () => planeSit() || campSit() || foldSit() || busSit() || vanSit() || (S.source === 'box' && S.look === 'fspa' && S.mode === 'use' && !carried()) || (S.source === 'box' && ['display', 'dispwall'].includes(S.look) && S.mode === 'use'); // also: stood looking at a display, nothing to reach for // sat in the product chair itself: the hands rest on the thighs, the back upright

/* ---------- batch I: CD players, a turntable, a ring binder, display stands, a vanity ---------- */
const PAPER_COLS = [0xf2d7c9, 0xcfe0e8, 0xe9e3c8, 0xd9d0e6, 0xf4f1ea, 0xc9dccb, 0xe8c4c4, 0x2f3a4a];
const paperMats = () => PAPER_COLS.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
const textTex = (txt, w = 256, h = 64, fg = '#7fe9ff', bg = '#0b0d10', fs = 0.55) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `bold ${Math.round(h * fs)}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); };
const cdDisc = (own, r, y, x = 0, z = 0) => { own(new THREE.CylinderGeometry(r, r, 0.0012, 48).translate(x, y, z), new THREE.MeshPhysicalMaterial({ color: 0xd9dde4, metalness: 0.9, roughness: 0.15, iridescence: 1, iridescenceIOR: 1.6 })); own(new THREE.CylinderGeometry(r * 0.36, r * 0.36, 0.0014, 32).translate(x, y + 0.0002, z), mats.trim); own(new THREE.CylinderGeometry(r * 0.12, r * 0.12, 0.0016, 24).translate(x, y + 0.0003, z), new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.4 })); };
function cdplayerGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), st = S.style || 'port';
  if (st === 'deck') { // a hi-fi deck: the tray slot at the left, a display, buttons, a volume knob, on four feet
    const fh = 0.012; own(new RoundedBoxGeometry(W, H - fh, D, 3, 0.004).translate(0, fh + (H - fh) / 2, -D / 2), mats.foam);
    for (const sx of [-1, 1]) for (const z of [-0.04, -D + 0.04]) own(new THREE.CylinderGeometry(0.018, 0.02, fh, 20).translate(sx * (W / 2 - 0.05), fh / 2, z), M.dark);
    own(new RoundedBoxGeometry(W * 0.34, 0.012, 0.004, 2, 0.002).translate(-W * 0.24, fh + (H - fh) * 0.62, 0.0005), M.dark); // the tray's slot
    own(new THREE.PlaneGeometry(W * 0.22, (H - fh) * 0.34).translate(W * 0.05, fh + (H - fh) * 0.55, 0.0012), textTex('01  12:34')); // the display
    for (let i = 0; i < 4; i++) own(new THREE.CylinderGeometry(0.0055, 0.0055, 0.004, 16).rotateX(Math.PI / 2).translate(W * (0.2 + i * 0.045), fh + (H - fh) * 0.4, 0.001), M.dark);
    own(new THREE.CylinderGeometry(0.022, 0.024, 0.016, 32).rotateX(Math.PI / 2).translate(W * 0.4, fh + (H - fh) * 0.5, 0.008), M.steel); // the volume knob
    own(new THREE.CylinderGeometry(0.004, 0.004, 0.004, 12).rotateX(Math.PI / 2).translate(-W * 0.44, fh + (H - fh) * 0.3, 0.001), M.dark); // power
    group.userData.ctrlPt = new V3(W * 0.2, fh + (H - fh) * 0.4, 0.004); return; }
  if (st === 'wall') { // a square body on the wall, the disc turning behind a clear cover, a pull cord hanging from it
    const bd = Math.min(D, 0.04); own(new RoundedBoxGeometry(W, H, bd, 4, 0.01).translate(0, H / 2, -D + bd / 2), mats.foam);
    const fz = -D + bd; own(new THREE.CylinderGeometry(W * 0.4, W * 0.4, 0.002, 48).rotateX(Math.PI / 2).translate(0, H / 2, fz + 0.001), M.dark); // the speaker cloth round it
    const dg = new THREE.Group(); dg.rotation.x = Math.PI / 2; dg.position.set(0, H / 2, fz + 0.004); group.add(dg); cdDisc(meshIn(dg), W * 0.34, 0);
    own(new THREE.CylinderGeometry(W * 0.36, W * 0.36, 0.006, 48).rotateX(Math.PI / 2).translate(0, H / 2, fz + 0.008), M.clear); // its clear cover
    const cx = W * 0.32, ly = -0.3; own(rodGeo(new V3(cx, 0.005, fz - 0.01), new V3(cx, ly, fz - 0.01), 0.0012), M.dark); own(new THREE.CylinderGeometry(0.006, 0.008, 0.03, 16).translate(cx, ly - 0.015, fz - 0.01), mats.trim); // the cord, its pull
    pinchAt(group, new V3(cx, ly - 0.015, fz - 0.01), 0.008); group.userData.pinch.front = true; return; } // the pull taken between the fingertips
  // portable: a round body, the disc under a window in the lid, buttons round the front edge
  const r = Math.min(W, D) / 2, cz = -D / 2; own(new THREE.CylinderGeometry(r, r, H * 0.7, 64).translate(0, H * 0.35, cz), mats.foam);
  own(new THREE.CylinderGeometry(r * 0.99, r * 0.97, H * 0.3, 64).translate(0, H * 0.85, cz), mats.trim); // the lid, a shade off
  cdDisc(own, r * 0.6, H * 0.99, 0, cz - r * 0.08); own(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.0015, 48).translate(0, H + 0.0004, cz - r * 0.08), M.clear); // the window, the disc under it
  for (let i = 0; i < 4; i++) { const a = -0.5 + i * 0.33; own(new RoundedBoxGeometry(0.012, 0.006, 0.006, 2, 0.002).rotateY(a).translate(Math.sin(a) * r * 1.0, H * 0.4, cz + Math.cos(a) * r * 1.0), M.dark); } // the keys round the edge
  own(new RoundedBoxGeometry(0.02, 0.004, 0.01, 2, 0.002).translate(r * 0.55, H + 0.001, cz + r * 0.62), M.dark); // the open key
  group.userData.ctrlPt = new V3(r * 0.55, H + 0.004, cz + r * 0.62);
}
/* a record player: a plinth on four feet, a platter with a record, the tone arm on its pivot with a counterweight, start key and speed knob */
function turntableGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), ph = Math.min(H * 0.55, 0.075), fh = 0.012, cz = -D / 2, px = -W * 0.08, pr = Math.min(D * 0.44, W * 0.36);
  own(new RoundedBoxGeometry(W, ph - fh, D, 3, 0.006).translate(0, fh + (ph - fh) / 2, cz), dv('ttmat') === 'wood' ? TOP_MAT.wood : mats.foam);
  for (const sx of [-1, 1]) for (const z of [-0.04, -D + 0.04]) own(new THREE.CylinderGeometry(0.022, 0.026, fh, 20).translate(sx * (W / 2 - 0.05), fh / 2, z), M.dark);
  own(new THREE.CylinderGeometry(pr, pr, 0.014, 64).translate(px, ph + 0.007, cz), M.steel); // the platter
  own(new THREE.CylinderGeometry(pr * 0.98, pr * 0.98, 0.0016, 64).translate(px, ph + 0.0148, cz), new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.35 })); // the record
  own(new THREE.CylinderGeometry(pr * 0.33, pr * 0.33, 0.0018, 40).translate(px, ph + 0.0152, cz), mats.trim); own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.02, 12).translate(px, ph + 0.02, cz), M.steel); // the label, the spindle
  const pv = new V3(W / 2 - 0.07, ph, -D + 0.08); own(new THREE.CylinderGeometry(0.024, 0.026, 0.03, 24).translate(pv.x, ph + 0.015, pv.z), M.steel); // the arm's pivot
  const tip = new V3(px + pr * 0.85, ph + 0.03, cz + pr * 0.3), base = new V3(pv.x, ph + 0.035, pv.z);
  own(rodGeo(base, tip, 0.0035), M.steel); own(new RoundedBoxGeometry(0.02, 0.01, 0.03, 2, 0.003).translate(tip.x, tip.y - 0.006, tip.z), M.dark); // the arm, the headshell
  const back = base.clone().add(base.clone().sub(tip).normalize().multiplyScalar(0.05)); own(rodGeo(base, back, 0.0035), M.steel); own(new THREE.CylinderGeometry(0.013, 0.013, 0.025, 20).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, back.clone().sub(base).normalize())).translate(back.x, back.y, back.z), M.dark); // the counterweight
  own(rodGeo(new V3(pv.x + 0.03, ph + 0.03, pv.z + 0.06), new V3(pv.x + 0.03, ph + 0.03, pv.z + 0.14), 0.002), M.steel); own(rodGeo(new V3(pv.x + 0.03, ph, pv.z + 0.1), new V3(pv.x + 0.03, ph + 0.03, pv.z + 0.1), 0.004), M.steel); // the arm rest, on its post
  own(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 20).translate(-W / 2 + 0.05, ph + 0.002, -0.045), M.dark); own(new THREE.CylinderGeometry(0.009, 0.01, 0.01, 20).translate(-W / 2 + 0.085, ph + 0.005, -0.045), M.steel); // start key, speed knob
  if (dv('ttcover') === 'open') { const g = new THREE.Group(); g.position.set(0, ph, -D); g.rotation.x = -1.35; group.add(g); const og = meshIn(g), ch = Math.max(0.06, H - ph); og(new THREE.BoxGeometry(W, ch, D).translate(0, ch / 2, D / 2), new THREE.MeshPhysicalMaterial({ color: 0x20242a, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false })); } // the dust cover, raised
  group.userData.ctrlPt = new V3(-W / 2 + 0.05, ph + 0.005, -0.045);
}
/* a ring binder: closed, stood on its edge with the spine toward you (a label, a finger hole); open, laid flat with its rings and the paper */
function binderGeo(group, W, D, H) { // one binder, or a row of them on the shelf: as many more to its left and right as set, spines side by side
  if (dv('bopen') !== 'open') for (const [k, s] of [['bL', -1], ['bR', 1]]) for (let i = 1; i <= (+dv(k) || 0); i++) { const g = new THREE.Group(); g.position.x = s * i * (W + 0.002); g.userData.own = true; group.add(g); binderOne(g, W, D, H); }
  binderOne(group, W, D, H);
}
function binderOne(group, W, D, H) {
  const own = meshIn(group), M = gMats(), t = 0.003, steel = M.steel, paper = new THREE.MeshStandardMaterial({ color: 0xf6f5f0, roughness: 0.8 });
  if (dv('bopen') === 'open') { const sp = Math.min(0.07, W * 0.1), cw = (W - sp) / 2;
    for (const sx of [-1, 1]) own(new RoundedBoxGeometry(cw, t, D, 2, 0.0012).translate(sx * (sp / 2 + cw / 2), t / 2, -D / 2), mats.foam);
    own(new RoundedBoxGeometry(sp, t, D, 2, 0.0012).translate(0, t / 2, -D / 2), mats.foam); // the spine, laid flat
    own(new THREE.BoxGeometry(cw * 0.92, 0.012, D * 0.94).translate(sp / 2 + cw / 2 + 0.004, t + 0.006, -D / 2), paper); // the paper, on the right
    own(new THREE.BoxGeometry(0.03, 0.002, D * 0.8).translate(sp / 2 + 0.02, t + 0.001, -D / 2), steel); // the ring plate
    for (const z of [-D * 0.25, -D * 0.5, -D * 0.75]) own(new THREE.TorusGeometry(0.015, 0.0018, 8, 24, Math.PI).rotateY(Math.PI / 2).translate(sp / 2 + 0.02, t + 0.002, z), steel);
    return; }
  const ov = 0.004; // a lever-arch file: board covers a little proud of the paper, the spine toward you with a label up top, two steel eyelets and a ringed finger hole low down
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(t, H, D, 2, 0.0012).translate(sx * (W / 2 - t / 2), H / 2, -D / 2), mats.foam); // the covers
  own(new RoundedBoxGeometry(W, H, t, 2, 0.0012).translate(0, H / 2, -t / 2), mats.foam); // the spine
  own(new THREE.BoxGeometry(W - 2 * t - 0.002, H - 2 * ov, D - t - ov).translate(0, H / 2, -t - (D - t - ov) / 2), new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.85 })); // the paper's edges, seen at the top
  own(new THREE.BoxGeometry(0.012, H * 0.5, D * 0.6).translate(0, H / 2, -D * 0.45), steel); // the lever arch inside
  own(new RoundedBoxGeometry(W * 0.62, H * 0.36, 0.0012, 2, 0.0005).translate(0, H * 0.74, 0.0006), paper); own(new RoundedBoxGeometry(W * 0.66, H * 0.38, 0.0008, 2, 0.0004).translate(0, H * 0.74, 0.0002), M.clear); // the label in its clear pocket
  for (const y of [0.46, 0.3]) own(new RoundedBoxGeometry(W * 0.36, 0.011, 0.003, 2, 0.0045).translate(0, H * y, 0.0012), steel); // the steel eyelets
  const fr = Math.min(W * 0.2, 0.013); own(new THREE.TorusGeometry(fr, 0.0028, 10, 32).translate(0, H * 0.12, 0.0012), steel); own(new THREE.CircleGeometry(fr, 32).translate(0, H * 0.12, 0.0004), M.dark); // the finger hole, its steel ring
}
DETAIL.binder = [{ k: 'bopen', ko: '상태', en: 'State', opts: [['closed', '세워 둠', 'Stood up'], ['open', '펼침', 'Open']], def: 'closed', apply: true }, { k: 'bspine', ko: '등 폭', en: 'Spine', opts: [['50', '5cm', '5 cm'], ['70', '7cm', '7 cm']], def: '70', apply: true }, { k: 'bL', ko: '왼쪽에 더', en: 'More on the left', opts: [['0', '없음', 'None'], ['1', '1', '1'], ['2', '2', '2'], ['3', '3', '3'], ['4', '4', '4'], ['5', '5', '5']], def: '0', show: () => dv('bopen') !== 'open' }, { k: 'bR', ko: '오른쪽에 더', en: 'More on the right', opts: [['0', '없음', 'None'], ['1', '1', '1'], ['2', '2', '2'], ['3', '3', '3'], ['4', '4', '4'], ['5', '5', '5']], def: '0', show: () => dv('bopen') !== 'open' }];
DETAIL.cdplayer = [];
DETAIL.turntable = [{ k: 'ttcover', ko: '덮개', en: 'Dust cover', opts: [['off', '없음', 'None'], ['open', '열림', 'Open']], def: 'open' }, { k: 'ttmat', ko: '재질', en: 'Material', opts: [['plain', '제품 색', 'Product colour'], ['wood', '나무', 'Wood']], def: 'plain' }];

/* display stands: a steel frame with a mesh back, wall shelving with lit shelves, a magazine cubby case, a magazine stand on legs, clear wall pockets */
const meshTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 32); g.lineTo(32, 0); g.lineTo(64, 32); g.lineTo(32, 64); g.closePath(); g.stroke(); t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }; })();
const dispMat = () => (dv('dmat') === 'wood' ? TOP_MAT.wood : dv('dmat') === 'white' ? new THREE.MeshStandardMaterial({ color: 0xf3f2ee, roughness: 0.6 }) : mats.foam);
const mags = (own, x0, x1, y, z, h, lean, P, n) => { const w = h * 0.72, k = Math.max(1, Math.min(n || 9, Math.floor((x1 - x0) / (w + 0.02)))), gap = (x1 - x0 - k * w) / (k + 1); for (let i = 0; i < k; i++) { const x = x0 + gap + w / 2 + i * (w + gap); own(new THREE.BoxGeometry(w, h, 0.004).translate(0, h / 2, 0).rotateX(-lean).translate(x, y, z), P[(i * 3 + Math.round(y * 10)) % P.length]); } };
function displayGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), st = S.style || 'mesh', m = dispMat(), P = paperMats();
  if (st === 'mesh') {
    const tb = 0.03, bh = 0.08;
    own(new RoundedBoxGeometry(W, bh, D, 2, 0.006).translate(0, bh / 2 + 0.012, -D / 2), m); for (const sx of [-1, 1]) for (const z of [-0.04, -D + 0.04]) own(new THREE.CylinderGeometry(0.015, 0.015, 0.012, 12).translate(sx * (W / 2 - 0.05), 0.006, z), M.dark);
    for (const x of [-W / 2 + tb / 2, -W / 2 + 0.11, W / 2 - 0.11, W / 2 - tb / 2]) own(new THREE.BoxGeometry(tb, H - bh, tb).translate(x, bh + (H - bh) / 2, -D + tb / 2 + 0.01), m); // the posts
    own(new THREE.BoxGeometry(W, tb, tb).translate(0, H - tb / 2, -D + tb / 2 + 0.01), m); own(new THREE.BoxGeometry(W, tb, tb).translate(0, bh + tb / 2 + 0.01, -D + tb / 2 + 0.01), m);
    const mw = W - 0.25, mh = H - bh - 0.08, tex = meshTex().clone(); tex.needsUpdate = true; tex.repeat.set(mw / 0.07, mh / 0.07);
    own(new THREE.PlaneGeometry(mw, mh).translate(0, bh + 0.04 + mh / 2, -D + 0.025), Object.assign(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5 }), { color: m.color })); // the back panel: a solid sheet
    const n = Math.max(1, Math.min(6, +dv('tiers') || 3)); for (let i = 1; i <= n; i++) { const y = bh + (H - bh) * i / (n + 1); own(new THREE.BoxGeometry(W - 0.02, 0.02, D - 0.03).translate(0, y, -D / 2 + 0.015), m); mags(own, -W / 2 + 0.06, W / 2 - 0.06, y + 0.01, -D / 2, 0.22, 0.12, P, 4); }
    return; }
  if (st === 'wall') {
    const sd = 0.06, bh = 0.42, n = Math.max(1, Math.min(7, +dv('tiers') || 4)), led = new THREE.MeshStandardMaterial({ color: 0xfff4d8, emissive: 0xffe9b0, emissiveIntensity: 1.2 });
    own(new THREE.BoxGeometry(W, H, 0.02).translate(0, H / 2, -D + 0.01), m); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.04, H, sd + 0.02).translate(sx * (W / 2 - 0.02), H / 2, -D + 0.02 + sd / 2), m); // the back, the side posts
    own(new THREE.BoxGeometry(W, bh, D).translate(0, bh / 2, -D / 2), m); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(W / 2 - 0.02, bh - 0.06, 0.004).translate(sx * W / 4, bh / 2, 0.002), m); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.12, 0.012, 0.01).translate(sx * W / 4, bh - 0.06, 0.006), M.dark); // the base cabinet, its drawers and pulls
    const top = H - 0.06; for (let i = 0; i < n; i++) { const y = bh + 0.25 + (top - bh - 0.25) * i / Math.max(1, n - 1), dd = i === n - 1 ? 0.3 : D - 0.1; own(new THREE.BoxGeometry(W - 0.08, 0.035, dd).translate(0, y, -D + 0.02 + dd / 2), m); own(new THREE.BoxGeometry(W - 0.16, 0.004, 0.012).translate(0, y - 0.0195, -D + 0.02 + dd - 0.03), led); if (i < n - 1) mags(own, -W / 2 + 0.1, W / 2 - 0.1, y + 0.0175, -D + 0.1, 0.26, 0.08, P, 5); } // the shelves, an LED strip under each
    return; }
  if (st === 'cubby') {
    const t = 0.018, cols = Math.max(1, Math.round(W / 0.3)), rows = Math.max(2, Math.round((H - 0.06) / 0.34)), cw = (W - t) / cols, rh = (H - 0.06 - t) / rows;
    own(new THREE.BoxGeometry(W, H - 0.06, 0.01).translate(0, 0.06 + (H - 0.06) / 2, -D + 0.005), m); own(new THREE.BoxGeometry(W - 0.02, 0.06, D - 0.02).translate(0, 0.03, -D / 2 - 0.01), m); // the back, the plinth
    for (let i = 0; i <= cols; i++) own(new THREE.BoxGeometry(t, H - 0.06, D).translate(-W / 2 + t / 2 + i * cw, 0.06 + (H - 0.06) / 2, -D / 2), m);
    for (let j = 0; j <= rows; j++) own(new THREE.BoxGeometry(W, t, D).translate(0, 0.06 + t / 2 + j * rh, -D / 2), m);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = -W / 2 + t + cw * (i + 0.5) - t / 2, y0 = 0.06 + t + j * rh, a = 0.42; // a sloped board in each, a lip at its foot, a magazine on it
      own(new THREE.BoxGeometry(cw - t - 0.002, 0.012, rh * 0.95 / Math.cos(a)).rotateX(-(Math.PI / 2 - a)).translate(x, y0 + rh * 0.45, -D * 0.55), m); own(new THREE.BoxGeometry(cw - t - 0.002, 0.05, 0.014).translate(x, y0 + 0.025, -0.03), m);
      if ((i + j) % 3 !== 2) { const up = (rh * 0.31 * Math.cos(a) + 0.004 - rh * 0.45) / Math.cos(a); own(new THREE.BoxGeometry((cw - t) * 0.75, rh * 0.62, 0.004).rotateX(-a).translate(x, y0 + rh * 0.45 + up * Math.cos(a) + 0.009 * Math.sin(a), -D * 0.55 - up * Math.sin(a) + 0.009 * Math.cos(a)), P[(i + 2 * j) % P.length]); } } // the magazine lies back on the board, its foot on the cubby's floor
    return; }
  if (st === 'easel') { // a magazine stand on splayed legs: a slanted back, three ledges
    const lh = 0.3, t = 0.02, X = kit(group, TOP_MAT.wood), lean = 0.12;
    for (const sx of [-1, 1]) X.rod(new V3(sx * (W / 2 - 0.04), 0, -0.02), new V3(sx * (W / 2 - 0.06), lh + 0.02, -0.06), 0.017);
    const g = new THREE.Group(); g.position.set(0, lh, -0.06); g.rotation.x = -lean; group.add(g); const og = meshIn(g), ph = H - lh;
    for (const sx of [-1, 1]) { const tp = new V3(sx * (W / 2 - 0.05), ph * 0.72, -0.13).applyEuler(g.rotation).add(g.position); X.rod(tp, new V3(sx * (W / 2 - 0.05), 0, Math.min(tp.z - 0.3, -D + 0.02)), 0.015); } // the back legs: from behind the panel down to the floor, so it stands as an A-frame
    { const y = 0.25 ; const tpz = new V3(0, ph * 0.72, -0.13).applyEuler(g.rotation).add(g.position).z, fz = Math.min(tpz - 0.3, -D + 0.02), z = tpz + (fz - tpz) * (1 - y / (lh + ph * 0.72 * Math.cos(lean))); X.rod(new V3(-(W / 2 - 0.05), y, z), new V3(W / 2 - 0.05, y, z), 0.01); } // a stretcher between them
    og(new THREE.BoxGeometry(W - 0.04, ph, 0.012).translate(0, ph / 2, -0.12), m); for (const sx of [-1, 1]) og(new THREE.BoxGeometry(t, ph, 0.13).translate(sx * (W / 2 - t / 2), ph / 2, -0.065), m);
    for (let i = 0; i < 3; i++) { const y = 0.02 + ph * i / 3; og(new THREE.BoxGeometry(W - 0.04, 0.02, 0.12).translate(0, y, -0.06), m); og(new THREE.BoxGeometry(W - 0.04, 0.035, 0.012).translate(0, y + 0.02, -0.002), m); mags(og, -W / 2 + 0.04, W / 2 - 0.04, y + 0.01, -0.1, Math.min(0.26, ph / 3 - 0.06), 0.08, P, 3); } // the ledges, their lips, magazines
    return; }
}
function dispwallGeo(group, W, D, H) { // clear acrylic pockets in a grid on the wall, cards standing in them
  const own = meshIn(group), M = gMats(), P = paperMats(), cols = Math.max(1, Math.round(W / 0.3)), rows = Math.max(1, Math.round(H / 0.15)), cw = W / cols, rh = H / rows, pd = Math.min(D, 0.07), ac = finM(new THREE.MeshPhysicalMaterial({ color: S.color ? new THREE.Color(0xf2f6f8).lerp(new THREE.Color(S.color), 0.7) : 0xf2f6f8, roughness: 0.05, transparent: true, opacity: S.color ? 0.45 : 0.3, depthWrite: false, side: THREE.DoubleSide })); // clear acrylic, tinted in the colour picked
  own(new THREE.BoxGeometry(W, H, 0.002).translate(0, H / 2, -D + 0.001), ac); // one clear backing sheet the pockets are bonded to
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = -W / 2 + cw * (i + 0.5), y = rh * j + 0.004, w = cw - 0.012, ph = rh * 0.62;
    own(new THREE.BoxGeometry(w, ph, 0.003).translate(x, y + ph / 2, -D + 0.0015), ac); own(new THREE.BoxGeometry(w, 0.004, pd).translate(x, y, -D + pd / 2), ac); own(new THREE.BoxGeometry(w, ph * 0.7, 0.003).translate(x, y + ph * 0.35, -D + pd), ac); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.003, ph * 0.7, pd).translate(x + sx * w / 2, y + ph * 0.35, -D + pd / 2), ac); // the back, floor, front, ends
    const k = Math.max(1, Math.floor(w / 0.1)); for (let n = 0; n < k; n++) own(new THREE.BoxGeometry(w / k - 0.012, rh * 0.82, 0.003).rotateX(-0.25).translate(x - w / 2 + (n + 0.5) * w / k, y + rh * 0.4, -D + pd * 0.45), P[(n + i * 2 + j * 3) % P.length]); // the cards, leaning back
    own(new THREE.BoxGeometry(0.03, 0.025, 0.004).translate(x, y + ph + 0.008, -D + 0.002), M.clear); } // a hook tab
}
DETAIL.display = [{ k: 'tiers', ko: '선반 수', en: 'Shelves', opts: [['2', '2', '2'], ['3', '3', '3'], ['4', '4', '4'], ['5', '5', '5']], def: '3', show: () => ['mesh', 'wall'].includes(S.style) }, { k: 'dmat', ko: '재질', en: 'Material', opts: [['plain', '제품 색', 'Product colour'], ['wood', '나무', 'Wood'], ['white', '화이트', 'White']], def: 'plain' }];
DETAIL.dispwall = [];

/* a vanity: a desk with a drawer under its top, a mirror on its back (square, round, arched, or ringed with bulbs, or none), open shelves
   beside the mirror and drawer pedestals under the top, left, right or both; a stool in front when sat at */
const VAN_DH = 0.75, VAN_STOOL = 0.45;
const EASEL_STOOL = 0.6; // a tall studio stool
const easelSit = () => S.source === 'box' && S.look === 'easel' && S.mode === 'use' && S.place === 'floor' && dv('epose') === 'sit';
/* the painting point on the easel's canvas (product frame, unscaled): a little below the middle, on its face */
function easelPt() { const W = S.w / 1000, D = S.d / 1000, H = S.h / 1000, cz = -D / 2, lean = 0.12, top = cz + 0.04, fz = cz + D * 0.22, mz = (y) => fz + (top - fz) * (y / H) + 0.025, ly = Math.min(0.85, H * 0.48), cw = Math.min(W * 0.95, 0.6), ch = Math.min(H - ly - 0.12, cw * 1.25), u0 = ch * (easelSit() ? 0.32 : 0.45), yc = S.A && S.A.H ? (easelSit() ? null : S.A.seated ? basePose(S.A, PP(), 0).shR.y - 0.06 * S.A.H : 0.7 * S.A.H) : null, u = yc == null ? u0 : clamp((yc - ly - 0.01) / Math.cos(lean), ch * 0.12, ch * 0.88); /* standing: the brush at the painter's own chest height, wherever that falls on the canvas */
  return new V3(-cw * 0.12, ly + 0.01 + u * Math.cos(lean), mz(ly) + 0.045 - u * Math.sin(lean) + 0.0125 * Math.cos(lean) + 0.002); }

const vanSit = () => S.source === 'box' && S.look === 'vanity' && S.mode === 'use' && S.place === 'floor';
const sides = (v) => (v === 'both' ? [-1, 1] : v === 'left' ? [-1] : v === 'right' ? [1] : []); // as seen by the person facing it
function vanityGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), m = dv('vmat') === 'wood' ? TOP_MAT.wood : dv('vmat') === 'white' ? new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.55 }) : mats.foam, t = 0.02, dh = VAN_DH, P = paperMats();
  const pw = Math.min(0.4, W * 0.32), peds = sides(dv('vlow')), tops = sides(dv('vtop'));
  own(new THREE.BoxGeometry(W, 0.025, D).translate(0, dh - 0.0125, -D / 2), m); // the top
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(t, dh - 0.025, D - 0.01).translate(sx * (W / 2 - t / 2), (dh - 0.025) / 2, -D / 2 - 0.005), m); // the sides
  own(new THREE.BoxGeometry(W - 2 * t, dh - 0.2, 0.012).translate(0, (dh - 0.2) / 2 + 0.05, -D + 0.006), m); // the back
  const dx0 = -W / 2 + t + (peds.includes(-1) ? pw : 0), dx1 = W / 2 - t - (peds.includes(1) ? pw : 0);
  own(new THREE.BoxGeometry(dx1 - dx0 - 0.004, 0.13, 0.018).translate((dx0 + dx1) / 2, dh - 0.025 - 0.067, -0.009), m); own(new THREE.BoxGeometry(Math.min(0.16, (dx1 - dx0) * 0.4), 0.01, 0.006).translate((dx0 + dx1) / 2, dh - 0.11, 0.003), M.steel); // the drawer under the top, its pull
  own(new THREE.BoxGeometry(dx1 - dx0, 0.012, D - 0.05).translate((dx0 + dx1) / 2, 0.08, -D / 2 - 0.02), m); // a low shelf
  for (const s of peds) { const x = s * (W / 2 - t - pw / 2), n = 3, hh = (dh - 0.025 - 0.02) / n; own(new THREE.BoxGeometry(t, dh - 0.025, D - 0.01).translate(s * (W / 2 - t - pw) - s * t / 2, (dh - 0.025) / 2, -D / 2 - 0.005), m); for (let i = 0; i < n; i++) { own(new THREE.BoxGeometry(pw - t - 0.004, hh - 0.004, 0.018).translate(x - s * t / 2, 0.02 + hh * (i + 0.5), -0.009), m); own(new THREE.BoxGeometry(0.1, 0.01, 0.006).translate(x - s * t / 2, 0.02 + hh * (i + 0.5) + hh * 0.3, 0.003), M.steel); } } // a drawer pedestal
  // above the top
  const uh = H - dh, sw = 0.15, sd = Math.min(0.18, D * 0.45), form = dv('vmir') || 'rect';
  for (const s of tops) { const x = s * (W / 2 - sw / 2); own(new THREE.BoxGeometry(sw, uh, t / 2).translate(x, dh + uh / 2, -D + t / 4), m); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(t * 0.8, uh, sd).translate(x + sx * (sw / 2 - t * 0.4), dh + uh / 2, -D + sd / 2), m); for (let i = 0; i <= 3; i++) { const y = dh + i * (uh - t * 0.8) / 3 + t * 0.4; own(new THREE.BoxGeometry(sw - 1.6 * t, t * 0.8, sd).translate(x, y, -D + sd / 2), m); if (i < 3 && i > 0) { own(new THREE.CylinderGeometry(0.018, 0.02, 0.07, 16).translate(x - 0.02, y + 0.035 + t * 0.4, -D + sd / 2), P[i]); own(new THREE.CylinderGeometry(0.013, 0.013, 0.1, 16).translate(x + 0.03, y + 0.05 + t * 0.4, -D + sd / 2), P[i + 3]); } } } // open shelves beside the mirror, a few bottles on them
  if (form !== 'off') { const xl = -W / 2 + (tops.includes(-1) ? sw : 0.03), xr = W / 2 - (tops.includes(1) ? sw : 0.03), cx = (xl + xr) / 2, aw = xr - xl - 0.02, ah = uh - 0.03, z = -D + 0.03, holly = form === 'holly';
    let mw = aw, mh = ah, f = form === 'round' ? 'oval' : form === 'arch' ? 'arch' : 'rect'; if (form === 'round') mw = mh = Math.min(aw, ah); if (form === 'arch') mw = Math.min(aw, ah * 0.8);
    const fr = holly ? 0.075 : 0.012, back = fmirShape(f, mw, mh), g = new THREE.Group(); g.position.set(cx, dh, z); group.add(g); const og = meshIn(g); // standing on the desk's top
    og(new THREE.ExtrudeGeometry(back, { depth: 0.022, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -0.022), m); // the frame
    const glass = planarMirror(new THREE.ShapeGeometry(fmirShape(f, mw - 2 * fr, mh - 2 * fr), 64).translate(0, fr, 0.002)); glass.userData.own = true; g.add(glass);
    if (holly) { const bulb = new THREE.MeshStandardMaterial({ color: 0xfff6e6, emissive: 0xffe2b0, emissiveIntensity: 1.4 }), nb = Math.max(2, Math.round((mh - 0.08) / 0.16)); for (const sx of [-1, 1]) for (let i = 0; i < nb; i++) og(new THREE.SphereGeometry(0.024, 20, 14).translate(sx * (mw / 2 - fr / 2), 0.06 + i * (mh - 0.12) / Math.max(1, nb - 1), 0.012), bulb); } // the bulbs down each side
    own(new THREE.CylinderGeometry(0.02, 0.022, 0.09, 16).translate(cx + mw * 0.3, dh + 0.045, -D + 0.08), P[1]); own(new THREE.CylinderGeometry(0.016, 0.016, 0.06, 16).translate(cx + mw * 0.3 + 0.05, dh + 0.03, -D + 0.08), P[4]); } // a couple of bottles at its foot
  if (vanSit()) { const z = 0.36, X = kit(group, M.steel); own(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 32).translate(0, VAN_STOOL - 0.025, z), m); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) X.rod(new V3(a * 0.1, VAN_STOOL - 0.05, z + b * 0.1), new V3(a * 0.16, 0, z + b * 0.16), 0.01); } // the stool, pulled up
}
DETAIL.vanity = [{ k: 'vmir', ko: '거울', en: 'Mirror', opts: [['rect', '사각', 'Square'], ['round', '원형', 'Round'], ['arch', '반원 (아치)', 'Arched'], ['holly', '조명 (배우 거울)', 'With bulbs'], ['off', '없음', 'None']], def: 'rect' },
  { k: 'vtop', ko: '거울 옆 선반', en: 'Shelves by the mirror', opts: [['off', '없음', 'None'], ['left', '왼쪽', 'Left'], ['right', '오른쪽', 'Right'], ['both', '양쪽', 'Both']], def: 'right' },
  { k: 'vlow', ko: '아래 서랍장', en: 'Drawers below', opts: [['off', '없음', 'None'], ['left', '왼쪽', 'Left'], ['right', '오른쪽', 'Right'], ['both', '양쪽', 'Both']], def: 'off' },
  { k: 'vmat', ko: '재질', en: 'Material', opts: [['plain', '제품 색', 'Product colour'], ['white', '화이트', 'White'], ['wood', '나무', 'Wood']], def: 'plain' }];
for (const k of ['cdplayer', 'turntable', 'binder', 'display', 'dispwall', 'vanity']) NEWK.add(k);
Object.assign(NEWGEO, { cdplayer: cdplayerGeo, turntable: turntableGeo, binder: binderGeo, display: displayGeo, dispwall: dispwallGeo, vanity: vanityGeo });

/* a 3D printer: open frame (a bed that slides front to back under a gantry on two posts, the spool on top), or enclosed (a box with glass
   door, sides and lid round the bed and the head on its gantry); a small screen and knob at the front, a print on the bed */
function printer3dGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), al = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.5, metalness: 0.5 }), bedM = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.35 }), cz = -D / 2;
  const print = (y, z) => own(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.03, 0), new THREE.Vector2(0.036, 0.03), new THREE.Vector2(0.026, 0.06), new THREE.Vector2(0.02, 0.07), new THREE.Vector2(0, 0.07)], 32).translate(0, y, z), mats.trim);
  const screen = (x, y, z, tilt) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = -tilt; group.add(g); const og = meshIn(g); og(new RoundedBoxGeometry(0.1, 0.07, 0.012, 2, 0.004).translate(0, 0, -0.006), al); og(new THREE.PlaneGeometry(0.085, 0.055).translate(0, 0, 0.0005), textTex('PRINT 42%', 256, 160, '#e8f1ff', '#203040', 0.22)); return g; };
  if (S.style !== 'closed') {
    const bh = 0.06, px = W / 2 - 0.05, top = H - 0.02, gy = H * 0.5, bw = Math.min(0.235, W - 0.12);
    own(new RoundedBoxGeometry(W - 0.06, bh, D - 0.04, 2, 0.006).translate(0, bh / 2, cz), mats.foam); // the base
    for (const sx of [-1, 1]) { own(new THREE.BoxGeometry(0.02, 0.012, D - 0.04).translate(sx * 0.06, bh + 0.006, cz), M.steel); for (const dz of [-0.05, 0.05]) own(new THREE.BoxGeometry(0.03, 0.005, 0.04).translate(sx * 0.06, bh + 0.0135, cz + 0.03 + dz), al); } // the rails, the bed's carriages riding on them
    own(new THREE.BoxGeometry(bw + 0.02, 0.008, bw + 0.02).translate(0, bh + 0.02, cz + 0.03), M.steel); own(new THREE.BoxGeometry(bw, 0.002, bw).translate(0, bh + 0.025, cz + 0.03), bedM); // the bed, its sheet
    print(bh + 0.026, cz + 0.03);
    for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.02, top - bh, 0.04).translate(sx * px, bh + (top - bh) / 2, cz - 0.04), mats.foam); own(new THREE.BoxGeometry(2 * px + 0.02, 0.02, 0.04).translate(0, top - 0.01, cz - 0.04), mats.foam); // the posts, the top bar
    own(new THREE.BoxGeometry(2 * px - 0.02, 0.02, 0.02).translate(0, gy, cz - 0.01), al); // the gantry
    own(new RoundedBoxGeometry(0.06, 0.07, 0.05, 2, 0.006).translate(0.02, gy - 0.01, cz + 0.02), al); own(new THREE.CylinderGeometry(0.003, 0.0005, 0.012, 8).translate(0.02, gy - 0.051, cz + 0.03), M.steel); // the head, its nozzle
    own(new THREE.CylinderGeometry(0.02, 0.02, 0.004, 24).rotateX(Math.PI / 2).translate(0.02, gy - 0.01, cz + 0.046), M.dark); // its fan
    own(rodGeo(new V3(0, top, cz - 0.04), new V3(0, top + 0.03, cz - 0.04), 0.006), M.steel); own(new THREE.CylinderGeometry(0.1, 0.1, 0.065, 40).rotateZ(Math.PI / 2).translate(0, top + 0.1, cz - 0.04), new THREE.MeshStandardMaterial({ color: 0xe9e7e1, roughness: 0.5 })); own(new THREE.CylinderGeometry(0.03, 0.03, 0.068, 24).rotateZ(Math.PI / 2).translate(0, top + 0.1, cz - 0.04), M.dark); // the spool on top
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0, top + 0.03, cz - 0.02), new V3(0.06, top + 0.02, cz + 0.05), new V3(0.03, gy + 0.03, cz + 0.03)]), 16, 0.002, 6), M.clear); // the feed tube
    screen(W * 0.28, bh * 0.6, 0.0, 0.5); own(new THREE.CylinderGeometry(0.012, 0.012, 0.026, 20).rotateX(Math.PI / 2).translate(W * 0.28 - 0.075, bh * 0.5, -0.009), M.dark); // the screen, the knob beside it on the base's front
    group.userData.ctrlPt = new V3(W * 0.28 - 0.075, bh * 0.5, 0.006); return;
  }
  const f = 0.022, glass = new THREE.MeshPhysicalMaterial({ color: 0x2a3038, roughness: 0.05, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide }), bot = 0.07;
  for (const sx of [-1, 1]) for (const z of [-f / 2, -D + f / 2]) own(new THREE.BoxGeometry(f, H, f).translate(sx * (W / 2 - f / 2), H / 2, z), mats.foam); // the corner posts
  for (const y of [bot, H - f / 2]) { own(new THREE.BoxGeometry(W, f, f).translate(0, y, -f / 2), mats.foam); own(new THREE.BoxGeometry(W, f, f).translate(0, y, -D + f / 2), mats.foam); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(f, f, D).translate(sx * (W / 2 - f / 2), y, cz), mats.foam); }
  own(new THREE.BoxGeometry(W, bot, D).translate(0, bot / 2, cz), mats.foam); own(new THREE.BoxGeometry(W - 2 * f, H - bot - f, 0.004).translate(0, (H + bot) / 2, -D + 0.002), mats.foam); // the base, the back
  own(new THREE.BoxGeometry(W - 2 * f, H - bot - f, 0.004).translate(0, (H + bot) / 2, -0.002), glass); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.004, H - bot - f, D - 2 * f).translate(sx * (W / 2 - 0.002), (H + bot) / 2, cz), glass); own(new THREE.BoxGeometry(W - 2 * f, 0.004, D - 2 * f).translate(0, H - 0.002, cz), glass); // the glass door, sides, lid
  own(new THREE.BoxGeometry(0.012, 0.12, 0.012).translate(W / 2 - f - 0.02, H * 0.55, 0.004), M.dark); // the door's handle
  const bw = Math.min(W - 0.1, D - 0.1), by = bot + 0.08; own(new THREE.BoxGeometry(bw, 0.008, bw).translate(0, by, cz), bedM); print(by + 0.004, cz); for (const sx of [-1, 1]) own(rodGeo(new V3(sx * (bw / 2 - 0.03), bot, cz - bw / 2 + 0.008), new V3(sx * (bw / 2 - 0.03), H - 0.06, cz - bw / 2 + 0.008), 0.005), M.steel); // the bed, carried on two lead screws up from the base at its back edge
  const gy = H - 0.06; own(new THREE.BoxGeometry(W - 2 * f, 0.018, 0.018).translate(0, gy, cz + 0.02), al); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.018, 0.018, D - 2 * f).translate(sx * (W / 2 - f - 0.012), gy, cz), al); // the XY gantry
  own(new RoundedBoxGeometry(0.06, 0.08, 0.06, 2, 0.008).translate(-0.03, gy - 0.03, cz + 0.02), M.dark); own(new THREE.CylinderGeometry(0.003, 0.0005, 0.012, 8).translate(-0.03, gy - 0.076, cz + 0.02), M.steel); // the head
  for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 16).translate(sx * (W / 2 - 0.05), bot + 0.002, cz), mats.foam);
  screen(-W / 2 + 0.08, bot * 0.5, 0.0, 0.25); group.userData.ctrlPt = new V3(-W / 2 + 0.08, bot * 0.5, 0.004);
}
DETAIL.printer3d = [];
NEWK.add('printer3d'); NEWGEO.printer3d = printer3dGeo;
/* run at once after a single change; while builds come thick and fast (a slider dragged) wait until they stop, so dragging stays smooth on a phone.
   Things worn on the body are built again with every pose: left alone */
const ZF_T = new Map();
function deZfightSoon(root) {
  if (root === holder && (S.place === 'head' || S.place === 'back')) return;
  const now = performance.now(), st = ZF_T.get(root) || { last: 0, id: 0 }; clearTimeout(st.id);
  if (now - st.last > 300) deZfight(root); else st.id = setTimeout(() => deZfight(root), 180);
  st.last = now; ZF_T.set(root, st);
}

/* a menu on a clipboard: a hardboard board, a printed sheet on it, the steel clip across the top holding it */
const menuTex = (() => { let m = null; return () => { if (m) return m; const c = document.createElement('canvas'); c.width = 512; c.height = 704; const g = c.getContext('2d');
  g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 512, 704); g.strokeStyle = '#222'; g.lineWidth = 3; g.strokeRect(26, 26, 460, 652); g.lineWidth = 1; g.strokeRect(34, 34, 444, 636);
  g.fillStyle = '#222'; g.textAlign = 'center'; g.font = 'bold 22px sans-serif'; g.fillText('CAFE', 256, 98); g.font = '13px sans-serif'; g.fillText('MENU', 256, 120);
  const sec = (x, y, title, items) => { g.textAlign = 'left'; g.font = 'bold 19px sans-serif'; g.fillText(title, x, y); g.font = '12px sans-serif'; items.forEach((it, i) => { g.textAlign = 'left'; g.fillText(it, x + 4, y + 24 + i * 19); g.textAlign = 'right'; g.fillText((4 + (i % 3) * 0.5).toFixed(1), x + 170, y + 24 + i * 19); }); };
  sec(70, 170, 'Coffee', ['Espresso', 'Americano', 'Cafe latte', 'Cappuccino', 'Vanilla latte', 'Mocha', 'Caramel macchiato']); sec(275, 170, 'Tea', ['Earl grey', 'Chamomile', 'Peppermint', 'Ginger', 'Yuja']);
  sec(70, 345, 'Non-Coffee', ['Choco', 'Green tea latte', 'Lemonade', 'Yogurt smoothie']); sec(275, 300, 'Dessert', ['Ice cream', 'Tiramisu', 'Cheesecake', 'Waffle']);
  sec(70, 480, 'Signature', ['Cream latte', 'Honey cold brew']); sec(275, 430, 'Season', ['Strawberry latte', 'Bingsu']);
  g.textAlign = 'center'; g.font = '10px sans-serif'; g.fillText('one drink per person, please', 256, 640);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); return m; }; })();
function clipboardGeo(group, W, D, H) {
  const own = meshIn(group), bt = 0.003, z0 = -D, steel = new THREE.MeshStandardMaterial({ color: 0xd6d4cf, roughness: 0.25, metalness: 0.9 }), m = mats.foam; // the board in the product's material (wood, chrome… from Material)
  own(new RoundedBoxGeometry(W, H, bt, 2, 0.0014).translate(0, H / 2, z0 + bt / 2), m); // the board
  const pw = W * 0.84, ph = pw * 1.375, py = Math.min(H - 0.03, ph + W * 0.05); const sh = dv('cbsheet') || 'blank', ui = sh !== 'none' && userImgMat('clip', pw, ph); // the sheet: blank, the sample menu, your image, or none
  if (sh !== 'none') { own(new THREE.BoxGeometry(pw, ph, 0.0006).translate(0, py - ph / 2, z0 + bt + 0.0003), new THREE.MeshStandardMaterial({ color: 0xfbfbf8, roughness: 0.8 }));
    if (ui || sh === 'menu') own(new THREE.PlaneGeometry(pw, ph).translate(0, py - ph / 2, z0 + bt + 0.0007), ui || menuTex()); }
  const cw = Math.min(0.12, W * 0.5), cy = H - 0.035, zc = z0 + bt + 0.001;
  own(new RoundedBoxGeometry(cw, 0.045, 0.004, 2, 0.0018).translate(0, cy, zc + 0.002), steel); // the clip's plate across the top of the sheet
  own(new THREE.CylinderGeometry(0.006, 0.006, cw * 0.9, 20).rotateZ(Math.PI / 2).translate(0, cy + 0.022, zc + 0.008), steel); // its rolled hinge
  const lever = new THREE.Shape(); lever.moveTo(-0.028, 0); lever.lineTo(0.028, 0); lever.lineTo(0.02, 0.034); lever.absarc(0, 0.034, 0.02, 0, Math.PI, false); lever.lineTo(-0.028, 0); const hole = new THREE.Path(); hole.absellipse(0, 0.032, 0.009, 0.007, 0, Math.PI * 2, true); lever.holes.push(hole);
  own(new THREE.ExtrudeGeometry(lever, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 1 }).rotateX(-0.5).translate(0, cy + 0.022, zc + 0.008), steel); // the lever with its hanging hole, sprung back
  for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.004, 12).rotateX(Math.PI / 2).translate(sx * cw * 0.38, cy - 0.006, zc + 0.004), steel); // the rivets
}
DETAIL.clipboard = [{ k: 'cbsheet', ko: '끼운 종이', en: 'Sheet', opts: [['blank', '빈 종이', 'Blank'], ['menu', '메뉴판 예시', 'Sample menu'], ['none', '없음', 'None']], def: 'blank' }];
NEWK.add('clipboard'); NEWGEO.clipboard = clipboardGeo;
/* storage and display pieces: stood in front of, or set to the person's left or right (they stand beside it) */
const SIDE_KINDS = ['display', 'dispwall', 'drawer', 'wardrobe', 'rack', 'locker', 'shelf', 'night', 'bathshelf'];
for (const k of SIDE_KINDS) if (DETAIL[k] && !DETAIL[k].some((r) => r.k === 'spos')) DETAIL[k].unshift({ k: 'spos', ko: '사람 기준 위치', en: 'Beside the person', opts: [['left', '왼쪽', 'Left'], ['center', '정면', 'In front'], ['right', '오른쪽', 'Right']], def: 'center' });
const sidePos = () => { if (S.source !== 'box' && !isFurniture()) return null; const k = detKind(); return k === 'wshelf' ? dv('wspos') : SIDE_KINDS.includes(k) ? dv('spos') : null; };

/* ---------- cameras held to shoot: up before the face, the screen to the eyes, the lens out; the right hand round the grip end ---------- */
const CAM_HOLD = new Set(['digicam', 'camcorder', 'dslr']);
const camHeld = () => S.source === 'box' && S.place === 'hand' && CAM_HOLD.has(S.look);
/* the camera's solid parts in its own frame (x to its right = the person's right, y up, z toward the person; the screen face at z = 0),
   where the index finger goes (the shutter, or the zoom lever), where the thumb goes, and which way that face looks */
function camSpec(P) {
  const { W, D, H } = P;
  if (S.look === 'camcorder') { const bl = D * 0.74, lr = Math.min(W, H) * 0.36;
    const pt = S.A.hd.palmT / 2 + 0.0015; // the hand in the strap: the palm flat up the right side (the ㅣ of a ㄱ), the fingers bent over onto the top (the ㅡ), the thumb out of the strap on the back, holding it up
    const gp = S.A.hd.palmT + 0.016, yr = H * 0.8, yf = H * 0.45; // the strap high at the back, in the web between thumb and index, slanting down to the front // the strap's ends where it turns back to the body, the zoom lever on top, the record key on the back: all kept clear
    return { box: [[-W / 2, W / 2, 0, H, -bl, 0], [W * 0.16, W * 0.28, H, H + 0.0045, -bl * 0.62 - 0.007, -bl * 0.62 + 0.007], [W / 2 - 0.0195, W / 2 - 0.0045, H * 0.4 - 0.0075, H * 0.4 + 0.0075, 0, 0.0045], [W / 2 - 0.006, W / 2 + gp * 0.6, yr - 0.012, yr + 0.012, 0.004, 0.016], [W / 2 - 0.006, W / 2 + gp + 0.003, yf - 0.012, yf + 0.012, -bl - 0.007, -bl + 0.005]], cyl: [[0, H * 0.56, lr * 1.12, -D, -bl]], idx: null, thumb: new V3(W / 2 - 0.014, H * 0.82, 0.001), tn: new V3(0, 0, 1), up: true, o: [[W / 2 - 0.012, W / 2 + pt + 0.003], [H - S.A.hd.palmLen - 0.022, H - S.A.hd.palmLen + 0.016], [-bl * 0.64, -bl * 0.5]], ang: [[-0.25, 0.45], [-0.4, 0.08], [-0.3, 0.3]], cl: [[1.15, 1.75], [0, 0.9], [0, 0.7]], touch: [0, 1, 2, 3], topLay: H, strapY: [yr, yf, bl], thumbUp: true, heel: true }; } // the whole hand under the strap (it crosses the palm, H × 0.6 up), the fingers leaning a little forward; the thumb round on the back (the face toward the person), up toward the sky, holding it
  if (S.look === 'dslr') { const bd = Math.min(D * 0.4, 0.06), bh = H * 0.74, cz = -bd / 2, lr = Math.min(bh * 0.4, W * 0.28); // as built in dslrGeo
    return { box: [[-W / 2, W / 2, 0, bh, -bd, 0], [W * 0.24, W / 2, 0, bh * 1.02, -bd - 0.026, 0], [-W * 0.2, W * 0.2, bh, H, -bd * 0.86 - 0.004, -bd * 0.14 + 0.004], [W * 0.37 - 0.0085, W * 0.37 + 0.0085, bh, bh * 1.02 + 0.008, -bd - 0.0105, -bd + 0.0065], [W * 0.37 - 0.011, W * 0.37 + 0.011, bh, bh + 0.0065, cz - 0.015, cz + 0.007]], cyl: [[-W * 0.04, bh * 0.48, lr * 1.08, -D, -bd]], idx: new V3(W * 0.37, bh * 1.02 + 0.008, -bd - 0.002), thumb: new V3(W / 2 - 0.01, bh * 0.9, 0.001), tn: new V3(0, 0, 1), up: false, ang: [[-0.3, 0.3], [-0.12, 0.15], [-0.18, 0.18]], cl: [[0.8, 1.6], [0.8, 1.8], [0.4, 1.3]], thumbLay: false, idxArch: true, wPalm: 2, palmFlat: 3, wThumb: 3, wrap: { z: -bd - 0.026, x: W * 0.42, x0: W * 0.27, w: 10, y0: bh * 0.02, y1: bh * 0.75 } /* the fingertips on the grip's front face, short of the lens */, sink: 0.01, o: [[W / 2 + S.A.hd.palmT / 2 - 0.012, W / 2 + S.A.hd.palmT / 2 - 0.002], [bh * 0.25, bh * 0.55], [0.0, 0.035]] }; } // the right hand round the deep grip, its fingers across the grip's front, the index over onto the shutter, the thumb on the back by the screen; the left hand under the lens
  const bd = Math.min(D * 0.62, 0.024), r = Math.min(H * 0.38, (D - bd) * 3);
  return { box: [[-W / 2, W / 2, 0, H, -bd, 0]], cyl: [[-W * 0.1, H * 0.52, r + 0.008, -D - 0.15, -bd]], idx: new V3(W * 0.32, H + 0.003, -bd / 2), thumb: new V3(W * 0.41, H * 0.72, 0.001), tn: new V3(0, 0, 1), up: true, o: [[W / 2 - 0.015, W / 2 + 0.045], [-0.1, 0.02], [-0.05, 0.03]], ang: [[-0.45, 0.45], [-0.45, 0.45], [-1.4, 1.4]], cl: [[0, 1.6], [0, 1.6], [0, 1.1]], thumbLay: false, idxSide: W / 2, idxArch: true, rest: [1.25, 1.35, 0.7] }; // the hand stood up under the right end, cupping it: the thumb up the back by the screen's right edge, the fingers round it, the index over the top onto the shutter
}
let camHoldMemo = null;
/* the right hand fitted to the camera: searched for the hand's place and turn and the fingers' bend that puts the index fingertip on the
   shutter, the thumb's pad on the back, and the other fingers wrapped on the grip, touching it and nowhere through it */
function camHold(P) {
  const HD = S.A.hd, key = [S.look, P.W, P.D, P.H, HD.HL].map((v) => (typeof v === 'number' ? v.toFixed(4) : v)).join();
  if (camHoldMemo && camHoldMemo.key === key) return camHoldMemo;
  const sp = camSpec(P), T = HD.thumb, pos = (a) => Math.max(a, 0);
  const sd = (p) => { let m = Infinity;
    for (const b of sp.box) { const qx = Math.max(b[0] - p.x, p.x - b[1]), qy = Math.max(b[2] - p.y, p.y - b[3]), qz = Math.max(b[4] - p.z, p.z - b[5]); m = Math.min(m, Math.hypot(pos(qx), pos(qy), pos(qz)) + Math.min(Math.max(qx, qy, qz), 0)); }
    for (const c of sp.cyl) { const dr = Math.hypot(p.x - c[0], p.y - c[1]) - c[2], dz = Math.max(c[3] - p.z, p.z - c[4]); m = Math.min(m, Math.hypot(pos(dr), pos(dz)) + Math.min(Math.max(dr, dz), 0)); }
    return m; };
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const an = sp.ang || [[-0.7, 0.7], [-0.7, 0.9], [-0.7, 0.7]], cu = sp.curl, lim = [sp.o[0], sp.o[1], sp.o[2], ...an, ...(sp.cl ? [...sp.cl, ...sp.cl] : cu ? [cu, cu, cu, cu, cu, cu] : [[0, 1.6], [0, 1.6], [0, 1.1], [0.3, 1.75], [0.3, 1.75], [0.1, 1.2]])], touch = sp.touch || [1, 2, 3];
  const frame = (v) => { if (sp.up) { const y = new V3(-v[4], 1, -v[3]).normalize(), z = new V3(0, 0, -1).addScaledVector(y, y.z).normalize().applyAxisAngle(y, v[5]); return { x: new V3().crossVectors(y, z), y, z, o: new V3(v[0], v[1], v[2]) }; } // fingers up the side
    const [b, g, dl] = [v[3], v[4], v[5]], y = new V3(-Math.sin(b) * Math.cos(g), Math.sin(g), -Math.cos(b) * Math.cos(g)), z = new V3(0, -1, 0).addScaledVector(y, y.y).normalize().applyAxisAngle(y, dl), x = new V3().crossVectors(y, z); return { x, y, z, o: new V3(v[0], v[1], v[2]) }; };
  const toP = (F, h) => F.o.clone().addScaledVector(F.x, h.x).addScaledVector(F.y, h.y).addScaledVector(F.z, h.z);
  const toH = (F, w) => new V3(w.dot(F.x), w.dot(F.y), w.dot(F.z));
  const thumbOf = (F) => { if (sp.thumbFree) { const tm = new V3(-0.08, 0.2, -0.97).normalize(), tq = new V3(0, 1, 0).addScaledVector(tm, -tm.y).normalize(); return { tm, tq, t: [0, 0.04], miss: 0, E: null }; } // spread flat, holding it up, pressing nothing
    const tb = toP(F, T.base), tt = sp.thumb.clone().addScaledVector(sp.tn, T.r[1] * 0.9), ik = ik2(tb, tt, T.L[0], T.L[1], F.x.clone().addScaledVector(F.y, 0.4));
    const tm = toH(F, ik.E.clone().sub(tb).normalize()), d2 = toH(F, ik.W.clone().sub(ik.E).normalize()); let ax = new V3().crossVectors(tm, d2); if (ax.lengthSq() < 1e-10) ax = new V3(0, 0, 1); ax.normalize();
    return { tm, tq: new V3().crossVectors(ax, tm), t: [0, Math.acos(clamp(tm.dot(d2), -1, 1))], miss: Math.max(0, ik.d - (T.L[0] + T.L[1]) * 0.999), E: ik.E }; };
  const palm = []; for (const hx of [-0.5, 0.5]) for (const hy of [0.15, 0.5, 0.85, 1]) for (const hz of [-0.5, -0.25, 0, 0.25, 0.5]) palm.push(new V3(hx * HD.palmT, hy * HD.palmLen, hz * HD.palmW));
  const cost = (v, full) => { const F = frame(v), th = thumbOf(F), g = [v[9], v[10], v[11]], hp = { f: [[v[6], v[7], v[8]], g, g.map((a) => a * 1.05), g.map((a) => a * 1.1)], tm: th.tm, tq: th.tq, t: th.t };
    const fp = fingerPts(HD, hp); let c = 0, pen = 0;
    if (sp.idx) c += toP(F, fp[0][3]).distanceTo(sp.idx.clone().add(new V3(0, HD.fingers[0].r[2] * 0.9, 0))) * 1000;
    fp.forEach((d, i) => { const r = i < 4 ? HD.fingers[i].r : T.r; let mn = Infinity;
      for (let j = 0; j + 1 < d.length; j++) for (let t = 0; t <= 3; t++) { if (i === 0 && sp.idx && j === d.length - 2 && t === 3) continue; const p = toP(F, d[j].clone().lerp(d[j + 1], t / 3)), e = sd(p) - r[Math.min(j, r.length - 1)]; pen += pos(-e); mn = Math.min(mn, e); }
      if (touch.includes(i)) c += pos(mn) * 1000 * 0.7 * (sp.wTouch || 1); });
    if (sp.wrap) { let e = 0; for (let i = 1; i < 4; i++) { const q = toP(F, fp[i][fp[i].length - 1]), r = HD.fingers[i].r; e += Math.abs(q.z - (sp.wrap.z - r[r.length - 1])) + pos(q.x - sp.wrap.x) + pos(sp.wrap.x0 - q.x) + (sp.wrap.y1 != null ? pos(q.y - sp.wrap.y1) + pos(sp.wrap.y0 - q.y) : 0); } c += (e / 3) * 1000 * (sp.wrap.w || 2); } // the fingertips round onto the grip's front, not lying flat along its side
    if (sp.rest) c += sp.rest.reduce((a, r, k) => a + Math.abs(v[9 + k] - r), 0) * 4; // the other fingers curled in loosely, not splayed
    if (sp.idxSide != null) { const d = fp[0], ri = HD.fingers[0].r[0]; let e = 0; for (let t = 1; t <= 3; t++) { const p = toP(F, d[0].clone().lerp(d[1], t / 4)); e += Math.abs(p.x - (sp.idxSide + ri)) + pos(-p.y) + pos(p.y - P.H - ri); } const r1 = HD.fingers[0].r[1]; for (let t = 1; t <= 3; t++) { const p = toP(F, d[1].clone().lerp(d[2], t / 3)); e += Math.abs(p.y - (P.H + 0.003 + r1)); } c += (e / 6) * 1000 * 1.5; } // ...and its next joint lying along the top, its underside on the shutter // the index's first joint stood flat up the camera's right end, bearing its weight (the ㅣ of a ㄱ), then over the top
    if (sp.topLay != null) { let e = 0, n = 0; for (let i = 0; i < 3; i++) { const d = fp[i], r = HD.fingers[i].r; for (let t = 1; t <= 3; t++) { const p = toP(F, d[0].clone().lerp(d[1], t / 4)); e += Math.abs(p.y - (sp.topLay + r[0])); n++; } for (let j = 1; j + 1 < d.length; j++) { const p = toP(F, d[j + 1]); e += pos(sp.topLay + r[Math.min(j, r.length - 1)] * 0.6 - p.y); n++; } } c += (e / n) * 1000 * 3; } // the knuckles at the top edge, the fingers' first joints lying flat on the top (the ㅡ of the ㄱ), none hooked down past it; the little finger, its knuckle lower, round the edge
    if (sp.heel) { let e = 0, n = 0; for (const hy of [0.06, 0.16, 0.26]) for (const hz of [-0.3, 0, 0.3]) { const q = toP(F, new V3(0.5 * HD.palmT, hy * HD.palmLen, hz * HD.palmW)); e += pos(sd(q) - 0.003) + pos(q.y - 0.006); n++; } c += (e / n) * 1000 * 0.8; } // the heel of the palm under the bottom's right edge, bearing the weight (the lower bar of a backward ㄷ)
    if (sp.thumbUp) { const t = fp[4], u = toP(F, t[t.length - 1]).sub(toP(F, t[t.length - 2])).normalize(); c += (1 - u.y) * 1000 * 0.06; } // the thumb's tip joint stood up the back, toward the sky
    let pc = Infinity; for (const h of palm) { const e = sd(toP(F, h)) - 0.002 + (sp.sink || 0); /* sink: the soft palm pressed in round a hard grip */ pen += pos(-e); if (h.x > 0 && h.y > 0.4 * HD.palmLen) pc = Math.min(pc, e); }
    if (sp.palmFlat) { let e = 0, n = 0; for (const h of palm) if (h.x > 0) { e += pos(sd(toP(F, h)) - 0.004 + (sp.sink || 0)); n++; } c += (e / Math.max(1, n)) * 1000 * sp.palmFlat; } // the whole palm flat against the grip's side, not only one point of it
    c += pos(pc) * 1000 * 0.5 * (sp.wPalm || 1) + pen * 1000 * 6 + th.miss * 1000 * 0.8;
    if (!sp.thumbFree) { const tt = toP(F, fp[4][2]); c += tt.distanceTo(sp.thumb.clone().addScaledVector(sp.tn, T.r[1] * 0.9)) * 1000 * 0.6 * (sp.wThumb || 1); if (th.E && sp.thumbLay !== false) c += Math.abs(th.E.clone().sub(sp.thumb).dot(sp.tn) - T.r[0]) * 1000 * 0.8; } // the thumb laid along the back, not stood off it
    return full ? { c, F, hp } : c; };
  let best = null, bc = Infinity;
  for (let i = 0; i < 3000; i++) { const v = lim.map(([a, b]) => a + (b - a) * rnd()), c = cost(v); if (c < bc) { bc = c; best = v; } }
  for (let i = 0, s = 0.25; i < 4000; i++, s *= 0.9993) { const v = best.map((x, k) => clamp(x + (rnd() - 0.5) * s * (lim[k][1] - lim[k][0]), lim[k][0], lim[k][1])), c = cost(v); if (c < bc) { bc = c; best = v; } }
  if (sp.idxArch) { // the hand and the other fingers stay as found; only the index's three joints are set again, into an arch that presses the shutter
    const F = frame(best), th = thumbOf(F), ri = HD.fingers[0].r, ic = (a) => { const g = [best[9], best[10], best[11]], fp = fingerPts(HD, { f: [a, g, g.map((x) => x * 1.05), g.map((x) => x * 1.1)], tm: th.tm, tq: th.tq, t: th.t })[0];
      const q = fp.map((h) => toP(F, h)); let pen = 0; for (let j = 0; j + 1 < q.length; j++) for (let t = 0; t <= 3; t++) { if (j === q.length - 2 && t === 3) continue; pen += pos(ri[Math.min(j, ri.length - 1)] - sd(q[j].clone().lerp(q[j + 1], t / 3))); }
      return q[3].distanceTo(sp.idx.clone().add(new V3(0.003, ri[2] * 0.7, 0))) * 1000 * 2 + pen * 6000 + (pos(0.65 * (q[2].x - q[3].x) - (q[2].y - q[3].y)) + pos(q[1].y + 0.006 - q[2].y) + pos(q[3].x - q[2].x + 0.003)) * 1000 * 1.5; }; // the tip ending on the shutter, not past it; the knuckle before it the arch's top, the last bone coming down onto the button at 33° or more
    let ba = [best[6], best[7], best[8]], bi = ic(ba); const il = [lim[6], lim[7], [0, 1.4]]; // the last joint may bend to 80°, as a fingertip pressing does
    for (let i = 0; i < 1500; i++) { const a = il.map(([x, y]) => x + (y - x) * rnd()), c = ic(a); if (c < bi) { bi = c; ba = a; } }
    for (let i = 0, s = 0.25; i < 2500; i++, s *= 0.998) { const a = ba.map((x, k) => clamp(x + (rnd() - 0.5) * s * (il[k][1] - il[k][0]), il[k][0], il[k][1])), c = ic(a); if (c < bi) { bi = c; ba = a; } }
    best = [...best.slice(0, 6), ...ba, ...best.slice(9)]; }
  const r = cost(best, true), Hm = new THREE.Matrix4().makeBasis(r.F.x, r.F.y, r.F.z).setPosition(r.F.o);
  let strapX = null; if (sp.strapY != null) { const [yr, yf, bl] = sp.strapY, fq = fingerPts(HD, r.hp), pts = []; // the back of the hand where the strap crosses it, station by station front to back, so the strap can hug it
    for (const hx of [-0.5, 0.5]) for (let hy = 0; hy <= 1.0001; hy += 0.05) for (let hz = -0.5; hz <= 0.5001; hz += 0.05) pts.push([toP(r.F, new V3(hx * HD.palmT, hy * HD.palmLen, hz * HD.palmW)), 0.0012]);
    fq.forEach((d, i) => { const rr = i < 4 ? HD.fingers[i].r : T.r; d.forEach((h, j) => pts.push([toP(r.F, h), rr[Math.min(j, rr.length - 1)]])); });
    strapX = [0.004, -bl * 0.25, -bl * 0.5, -bl * 0.75, -bl * 0.94].map((z0) => { let m = P.W / 2; for (const [q, rad] of pts) { const yc = yr + (yf - yr) * clamp(-q.z / bl, 0, 1); if (Math.abs(q.y - yc) < 0.014 && Math.abs(q.z - z0) < 0.016) m = Math.max(m, q.x + rad); } return [z0, m]; }); }
  return (camHoldMemo = { key, hp: r.hp, Hm, rel: Hm.clone().invert(), score: bc, strapX });
}
/* where the camera is held, in the body frame: before the face and a little below, the screen square to the eyes (a camcorder off to the right, its side screen toward them) */
function camFrame(P) {
  const D3 = dims(), cc = S.look === 'camcorder', k = (S.A ? S.A.H : 1.6) / 1.6, C = new V3(cc ? -0.07 : 0, P.eye.y - (S.look === 'digicam' ? 0.1 : 0.12) * k, P.eye.z + (S.look === 'dslr' ? 0.32 : 0.25) * k); // near enough that the forearm rises to it and the wrist stays easy, a child's nearer still
  const n = P.eye.clone().add(new V3(cc ? -0.07 : 0, 0, 0)).sub(C); n.y = 0; n.normalize(); // level, the lens filming straight ahead
  const Yp = UP.clone().addScaledVector(n, -n.dot(UP)).normalize(), Xp = new V3().crossVectors(Yp, n);
  const O = C.clone().addScaledVector(Yp, -D3.H / 2).addScaledVector(Xp, cc ? 0 : 0.12 * D3.W).addScaledVector(n, cc ? 0.4 * D3.D : 0);
  return new THREE.Matrix4().makeBasis(Xp, Yp, n).setPosition(O);
}
function camGoal(plan, P) {
  const M = camFrame(P).multiply(plan.Hm), x = new V3(), y = new V3(), z = new V3(); M.extractBasis(x, y, z);
  return { F: { x, y, z, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)) }, W: new V3().setFromMatrixPosition(M), pole: new V3(-0.6, -1, -0.35), hp: plan.hp };
}
/* a flat band along a path, its width across the path and the given side (a strap) */
function bandGeo(pts, hw, th, side) {
  const pos = [], idx = [], n = pts.length;
  for (let i = 0; i < n; i++) { const t = pts[Math.min(i + 1, n - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(), b = new V3().crossVectors(t, side).normalize(), o = new V3().crossVectors(b, t).normalize();
    for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = pts[i].clone().addScaledVector(b, u * hw).addScaledVector(o, w * th / 2); pos.push(p.x, p.y, p.z); } }
  for (let i = 0; i + 1 < n; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + ((k + 1) % 4), c = a + 4, d = b + 4; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* a camcorder: a long rounded body, the lens and its hood in front, the screen swung out on the left toward the person, a hand strap down
   the right side, the zoom lever on top, the record key and the eyepiece on the back */
function camcorderGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), bl = D * 0.74, lr = Math.min(W, H) * 0.36, ly = H * 0.56, rub = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.85 }), glass = new THREE.MeshPhysicalMaterial({ color: 0x0c0f14, roughness: 0.02, clearcoat: 1 }), silver = new THREE.MeshStandardMaterial({ color: 0xd9dadc, roughness: 0.22, metalness: 0.85 });
  own(new RoundedBoxGeometry(W, H, bl, 5, Math.min(W, H) * 0.28).translate(0, H / 2, -bl / 2), mats.foam); // the body
  const lg = new THREE.Group(); lg.position.set(0, ly, 0); group.add(lg); const ol = meshIn(lg), L = D - bl;
  const ze = ringStack(ol, M.dark, [[lr, L * 0.55, rub], [lr * 1.04, 0.002, silver], [lr * 1.12, L * 0.45 - 0.002 + 0.004, M.dark]], -bl + 0.004);
  ol(new THREE.CircleGeometry(lr * 0.72, 40).rotateY(Math.PI).translate(0, 0, ze - 0.0004), glass); ol(new THREE.TorusGeometry(lr * 0.8, 0.0012, 6, 40).translate(0, 0, ze - 0.0006), silver); // the glass, a bright ring round it
  own(new RoundedBoxGeometry(W * 0.12, 0.005, 0.014, 2, 0.002).translate(W * 0.22, H + 0.002, -bl * 0.62), M.dark); // the zoom lever
  for (let i = 0; i < 3; i++) own(new THREE.CylinderGeometry(0.0018, 0.0018, 0.002, 10).translate(-W * 0.18 + i * 0.006, H + 0.0006, -bl * 0.86), M.dark); // the mic holes
  const vf = new THREE.Group(); vf.position.set(-W * 0.12, H * 0.78, 0); group.add(vf); const ov = meshIn(vf); ov(new RoundedBoxGeometry(W * 0.5, H * 0.3, 0.02, 3, 0.006).translate(0, 0, 0.006), rub); ov(new THREE.PlaneGeometry(W * 0.34, H * 0.18).translate(0, 0, 0.0162), M.black); // the eyepiece
  own(new THREE.CylinderGeometry(0.0075, 0.0075, 0.003, 24).rotateX(Math.PI / 2).translate(W / 2 - 0.012, H * 0.4, 0.0015), M.dark); own(new THREE.CylinderGeometry(0.0042, 0.0042, 0.002, 20).rotateX(Math.PI / 2).translate(W / 2 - 0.012, H * 0.4, 0.0035), new THREE.MeshStandardMaterial({ color: 0xd8262e, roughness: 0.4 })); // the record key
  const pw = Math.min(0.075, bl * 0.62), ph = H * 0.78, pt = 0.007, pz = -bl * 0.84, px = -W / 2 - 0.004 - pw / 2; // the screen, swung out
  own(new RoundedBoxGeometry(pw, ph, pt, 2, 0.002).translate(px, H * 0.5, pz), rub); own(new THREE.PlaneGeometry(pw - 0.008, ph - 0.008).translate(px, H * 0.5, pz + pt / 2 + 0.0004), camScreen('● REC 00:12'));
  own(new THREE.CylinderGeometry(0.003, 0.003, ph * 0.5, 12).translate(-W / 2 - 0.002, H * 0.5, pz), M.dark); own(new THREE.PlaneGeometry(pw, ph).rotateY(-Math.PI / 2).translate(-W / 2 - 0.0006, H * 0.5, pz + pw / 2 + 0.002), rub); // its hinge, the dark bay it swung out of
  let hx = null; if (S.A && S.A.hd && S.look === 'camcorder') { try { hx = camHold({ W, D, H }).strapX; } catch (e) { hx = null; } } // the strap snug on this hand's own back, station by station // the strap laid just outside this hand's own back, wherever its fit put it
  const gap = (S.A && S.A.hd ? S.A.hd.palmT : 0.029) + 0.016, gx = (k) => (hx ? hx[k][1] + 0.0028 : W / 2 + gap), sx = W / 2, side = new V3(1, 0, 0), yr = H * 0.8, yf = H * 0.45, yz = (z) => yr + (yf - yr) * clamp(-z / bl, 0, 1); // the strap across the right side, front to back, the hand slid in under it
  const strap = new THREE.CatmullRomCurve3([new V3(sx - 0.004, yr, 0.003), new V3((sx + gx(0)) / 2, yr, 0.011), new V3(gx(0), yr, 0.004), new V3(gx(1), yz(-bl * 0.25), -bl * 0.25), new V3(gx(2), yz(-bl * 0.5), -bl * 0.5), new V3(gx(3), yz(-bl * 0.75), -bl * 0.75), new V3(Math.max(gx(4), sx + 0.004), yz(-bl * 0.94), -bl * 0.94), new V3(sx + 0.002, yf, -bl - 0.002), new V3(sx - 0.004, yf, -bl - 0.003)], false, 'centripetal'); // anchored round the back and front corners, so the band runs flat the whole way past the hand
  own(bandGeo(strap.getPoints(30), 0.011, 0.004, side), rub); for (const z of [0.002, -bl - 0.002]) own(new RoundedBoxGeometry(0.012, 0.026, 0.006, 2, 0.002).translate(sx - 0.004, yz(z), z), rub); // the hand strap, its two anchors
  group.userData.ctrlPt = new V3(W / 2 - 0.012, H * 0.4, 0.004);
}
