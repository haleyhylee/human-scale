/* public batch: subway fare gate, platform screen door with the train beyond (the gap and step adjustable), bus seat, photo booth, tactile paving, stair platform lift, service carts */
const aaSteel = () => new THREE.MeshStandardMaterial({ color: 0xc4c8cc, metalness: 0.7, roughness: 0.3 }), aaDark = () => new THREE.MeshStandardMaterial({ color: 0x232527, roughness: 0.6 }), aaGlass = (o = 0.22) => new THREE.MeshStandardMaterial({ color: 0xdfeef0, transparent: true, opacity: o, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });

function gateGeo(group, W, D, H) { // a flap fare gate: two cabinets, the aisle between, the card reader on the right cabinet's front end, flaps that fold away on Play
  const own = meshIn(group), cw = 0.26, aisle = W - 2 * cw, st = aaSteel(), dk = aaDark(), m = mats.foam;
  const flaps = [];
  for (const s of [-1, 1]) { const x = s * (aisle / 2 + cw / 2);
    own(new RoundedBoxGeometry(cw, H - 0.06, D, 3, 0.03).translate(x, (H - 0.06) / 2, -D / 2), st); // the cabinet
    own(new RoundedBoxGeometry(cw + 0.01, 0.06, D + 0.01, 3, 0.025).translate(x, H - 0.03, -D / 2), m); // its top in the product colour
    own(new THREE.BoxGeometry(0.004, 0.05, D * 0.8).translate(x - s * (cw / 2 + 0.001), H - 0.2, -D / 2), glowM(0x46d17a, 1.2)); // the lit strip along the aisle side
    for (const z of [0.002, -D - 0.002]) { own(new THREE.PlaneGeometry(0.1, 0.1).translate(x, H - 0.25, z), dk); own(new THREE.CircleGeometry(0.03, 20).translate(x, H - 0.25, z + (z > 0 ? 0.001 : -0.001)), glowM(s > 0 ? 0x46d17a : 0xe03a2c, 1.4)); } // the go / no-entry lamps on the ends
    const fg = new THREE.Group(); fg.position.set(s * aisle / 2, 0, -D / 2); group.add(fg); const o = meshIn(fg); const fl = aisle / 2 - 0.01;
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-s * fl, 0.06); sh.lineTo(-s * fl, 0.4); sh.lineTo(0, 0.46); sh.closePath();
    o(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }).translate(0, H * 0.42, -0.006), aaGlass(0.55)); // the flap
    o(new THREE.BoxGeometry(0.02, 0.48, 0.03).translate(-s * 0.01, H * 0.42 + 0.23, 0), m);
    flaps.push([fg, s]); }
  const rx = aisle / 2 + cw / 2, ry = H, rz = -0.18; // the reader on the right cabinet's top, tilted toward the walker
  const rg = new THREE.Group(); rg.position.set(rx, ry, rz); rg.rotation.x = -deg(20); group.add(rg); const ro = meshIn(rg);
  ro(new RoundedBoxGeometry(cw - 0.03, 0.03, 0.2, 3, 0.01).translate(0, 0.015, 0), dk); ro(new THREE.PlaneGeometry(cw - 0.08, 0.13).rotateX(-Math.PI / 2).translate(0, 0.031, 0.01), glowM(0x2f8cff, 0.9)); // the card target, lit
  ro(new THREE.PlaneGeometry(0.1, 0.05).rotateX(-Math.PI / 2).translate(0, 0.031, -0.08), glowM(0xeaf2ff, 0.7)); // the fare display
  group.userData.ctrlPt = new V3(rx, ry + 0.04, rz);
  group.userData.canopy = { set: (e) => flaps.forEach(([g]) => { g.scale.x = 1 - 0.92 * e; }), dur: 0.6 }; // the flaps fold into the cabinets
}
NEWK.add('gate'); NEWGEO.gate = gateGeo; DETAIL.gate = [];

function psdGeo(group, W, D, H) { // a platform screen door: the platform with its edge strip, the glass wall and sliding doors, the train beyond across the gap (gap and step set in the panel)
  const own = meshIn(group), gap = (dv('pgap') || 100) / 1000, step = (dv('pstep') || 0) / 1000, st = aaSteel(), dk = aaDark(), m = mats.foam, conc = new THREE.MeshStandardMaterial({ color: 0xb9b6b0, roughness: 0.9 });
  const zl = -1.2; // the screen door line, back from the front
  own(new THREE.BoxGeometry(W + 1, 0.3, -zl + 2.6).translate(0, -0.15, (zl - 0.1 + 2.5) / 2), conc); // the platform slab, running back 2.5 m behind the person so they stand on it
  own(new THREE.BoxGeometry(W, 0.004, 0.3).translate(0, 0.002, zl + 0.5), m); // the warning strip back from the doors
  for (let x = -W / 2 + 0.15; x < W / 2; x += 0.3) own(new THREE.BoxGeometry(0.29, 0.005, 0.29).translate(x, 0.0025, zl + 0.5), m);
  own(new THREE.BoxGeometry(W, 0.004, 0.08).translate(0, 0.002, zl + 0.04), new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.6 })); // the edge line at the doors' sill
  const dw = 1.0, hh = 2.15, fw = (W - 2 * dw) / 2; // door leaves 1 m each, fixed glass either side
  own(new THREE.BoxGeometry(W, 0.36, 0.25).translate(0, hh + 0.18, zl), m); own(new THREE.PlaneGeometry(0.9, 0.16).translate(0, hh + 0.18, zl + 0.126), glowM(0xf28c28, 0.9)); // the header with its line display
  for (const s of [-1, 1]) { own(new THREE.BoxGeometry(0.08, hh, 0.12).translate(s * dw, hh / 2, zl), st); own(new THREE.BoxGeometry(fw - 0.08, hh - 0.1, 0.02).translate(s * (dw + fw / 2), hh / 2, zl), aaGlass()); own(new THREE.BoxGeometry(0.06, hh, 0.12).translate(s * (W / 2 - 0.03), hh / 2, zl), st); } // posts, fixed panels
  own(new THREE.BoxGeometry(W, 0.03, 0.2).translate(0, 0.015, zl), st); // the sill
  const leaves = []; for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * dw / 2, 0, zl - 0.04); group.add(g); const o = meshIn(g); o(new THREE.BoxGeometry(dw - 0.04, hh - 0.08, 0.025).translate(0, hh / 2, 0), aaGlass(0.3)); for (const y of [0.04, hh - 0.04]) o(new THREE.BoxGeometry(dw - 0.04, 0.05, 0.035).translate(0, y, 0), st); for (const x of [-1, 1]) o(new THREE.BoxGeometry(0.04, hh - 0.04, 0.035).translate(x * (dw / 2 - 0.04), hh / 2, 0), st); leaves.push([g, s]); }
  const tz = zl - 0.12 - gap; // the train's sill, across the gap
  own(new THREE.BoxGeometry(W + 1, 1.2, 0.04).translate(0, -0.6, zl - 0.12), dk); // the platform edge face, down into the trackbed
  own(new THREE.BoxGeometry(W + 1, 0.01, gap + 0.2).translate(0, -1.2, zl - 0.12 - gap / 2), dk); // the trackbed far below
  const car = new THREE.Group(); car.position.set(0, step, tz); group.add(car); const co = meshIn(car), body = new THREE.MeshStandardMaterial({ color: 0xd9dcdf, metalness: 0.4, roughness: 0.4 });
  const ow = 1.3, ch = 2.4, cd = 2.9; // the car's door opening, its height and depth
  for (const s of [-1, 1]) co(new THREE.BoxGeometry((W + 1 - ow) / 2, ch + 0.9, 0.06).translate(s * (ow / 2 + (W + 1 - ow) / 4), (ch - 0.9) / 2 - 0.0, -0.03), body); // the car side either side of the door
  co(new THREE.BoxGeometry(ow, 0.5, 0.06).translate(0, ch + 0.05, -0.03), body); co(new THREE.BoxGeometry(W + 1, 0.9, 0.06).translate(0, -0.45 - 0.0, -0.03), body); // above the door; the skirt below the floor
  co(new THREE.BoxGeometry(W + 1, 0.03, cd).translate(0, -0.015, -cd / 2), new THREE.MeshStandardMaterial({ color: 0x6e7176, roughness: 0.8 })); // the car floor
  co(new THREE.BoxGeometry(ow, 0.012, 0.08).translate(0, 0.006, -0.04), new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.6 })); // its door sill, edged yellow
  for (const s of [-1, 1]) { co(new RoundedBoxGeometry(1.6, 0.1, 0.45, 2, 0.03).translate(s * (ow / 2 + 0.9), 0.43, -cd + 0.3), new THREE.MeshStandardMaterial({ color: 0x3f6fb5, roughness: 0.8 })); co(new THREE.BoxGeometry(1.56, 0.39, 0.4).translate(s * (ow / 2 + 0.9), 0.195, -cd + 0.2), st); co(new THREE.CylinderGeometry(0.018, 0.018, ch, 14).translate(s * (ow / 2 + 0.1), ch / 2, -0.4), st); } // long seats along the far wall, grab poles by the door
  co(new THREE.BoxGeometry(W + 1, 0.04, cd).translate(0, ch + 0.02, -cd / 2), new THREE.MeshStandardMaterial({ color: 0xeeeeea, emissive: 0xfff8ee, emissiveIntensity: 0.25 })); // the ceiling
  co(new THREE.BoxGeometry(W + 1, ch, 0.04).translate(0, ch / 2, -cd), body); // the far side wall
  { const L = new THREE.PointLight(0xfff3e4, 1.6, 6, 1.2); L.position.set(0, ch - 0.2, -cd / 2); car.add(L); }
  const cdoors = []; for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * ow / 4, 0, -0.07); car.add(g); const o = meshIn(g); o(new THREE.BoxGeometry(ow / 2, ch - 0.02, 0.03).translate(0, ch / 2, 0), body); o(new THREE.BoxGeometry(ow / 2 - 0.12, 0.9, 0.032).translate(0, ch * 0.62, 0), aaGlass(0.5)); cdoors.push([g, s]); }
  own(new THREE.BoxGeometry(0.01, 0.01, gap).translate(0, 0.02, zl - 0.12 - gap / 2), glowM(0xff5a1e, 1.5)); // a mark across the gap, its length the gap
  group.userData.ctrlPt = new V3(0, 1.1, zl + 0.1);
  group.userData.canopy = { set: (e) => { leaves.forEach(([g, s]) => { g.position.x = s * (dw / 2 + e * (dw - 0.04)); }); cdoors.forEach(([g, s]) => { g.position.x = s * (ow / 4 + e * ow / 2 * 0.95); }); }, dur: 2.2 }; // both sets of doors slide open
}
NEWK.add('psd'); NEWGEO.psd = psdGeo;
DETAIL.psd = [{ ...DR('pgap', '열차와 승강장 사이 간격', 'Gap, platform to train', 0, 300, 100, 5, 'mm'), apply: true }, { ...DR('pstep', '열차 바닥 단차 (+ 높음)', 'Train floor step (+ higher)', -100, 150, 0, 5, 'mm'), apply: true }];

function busseatGeo(group, W, D, H) { // two moulded bus seats on a cantilever frame from the side wall, the grab handle on top of the backs, a pole with the stop button beside them
  const own = meshIn(group), m = mats.foam, st = aaSteel(), sw = W / 2 - 0.02, sh = 0.44, bk = deg(12);
  own(new THREE.BoxGeometry(W + 0.1, 0.06, 0.06).translate(0, sh - 0.12, -D + 0.06), st); for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.05, sh - 0.12, 0.05).translate(s * W * 0.3, (sh - 0.12) / 2, -D + 0.1), st); // the frame and its legs to the floor
  for (const s of [-1, 1]) { const x = s * (sw / 2 + 0.01);
    own(new RoundedBoxGeometry(sw, 0.05, D - 0.06, 3, 0.02).translate(x, sh - 0.025, -(D - 0.06) / 2 - 0.02), m); // the seat shell
    own(new THREE.BoxGeometry(sw * 0.6, 0.06, 0.06).translate(x, sh - 0.075, -D + 0.06), st); own(new THREE.BoxGeometry(0.05, 0.05, D - 0.2).translate(x, sh - 0.075, -D / 2 - 0.02), st); // the bracket from the frame up under the shell
    const bh = H - sh - 0.06, g = new THREE.Group(); g.position.set(x, sh, -D + 0.04); g.rotation.x = -bk; group.add(g); const o = meshIn(g);
    o(new RoundedBoxGeometry(sw, bh, 0.05, 3, 0.02).translate(0, bh / 2, 0.02), m); // the back shell
    o(new RoundedBoxGeometry(sw * 0.82, bh * 0.55, 0.02, 3, 0.008).translate(0, bh * 0.4, 0.05), new THREE.MeshStandardMaterial({ color: 0x3f4a63, roughness: 0.9 })); // the fabric insert
    o(new THREE.TorusGeometry(0.11, 0.013, 10, 24, Math.PI).translate(0, bh + 0.0, 0.01), st); } // the grab handle over its top, held by the standing passenger
  const px = W / 2 + 0.12; own(new THREE.CylinderGeometry(0.018, 0.018, 2.3, 16).translate(px, 1.15, -D + 0.1), st); // the floor-to-ceiling pole
  own(new RoundedBoxGeometry(0.06, 0.11, 0.05, 2, 0.01).translate(px, 1.2, -D + 0.1 + 0.035), m); own(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 20).rotateX(Math.PI / 2).translate(px, 1.2, -D + 0.1 + 0.062), glowM(0xe03a2c, 1.0)); // the stop button on it
  const t = new V3(sw / 2 + 0.01, H + 0.08, -D + 0.04 - Math.sin(bk) * (H - sh)); group.userData.ctrlPt = t;
  group.userData.ctrlPt = new V3(px, 1.2, -D + 0.1 + 0.068); group.userData.stopX = px; // a standing passenger presses the stop button on the pole
}
NEWK.add('busseat'); NEWGEO.busseat = busseatGeo; DETAIL.busseat = [];

function pboothGeo(group, W, D, H) { // a self photo booth: the room with a curtain over its opening, the camera and screen with a ring light on the back wall, the payment panel on the front
  const own = meshIn(group), m = mats.foam, dk = aaDark(), t = 0.04, ow = W * 0.55;
  own(new THREE.BoxGeometry(W, t, D).translate(0, H - t / 2, -D / 2), m); own(new THREE.BoxGeometry(W, 0.04, D).translate(0, 0.02, -D / 2), dk); // the roof and the floor plinth
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(t, H - t, D).translate(s * (W / 2 - t / 2), (H - t) / 2, -D / 2), m); own(new THREE.BoxGeometry(W, H - t, t).translate(0, (H - t) / 2, -D + t / 2), m); // the side and back walls
  const px = -W / 2 + ow; own(new THREE.BoxGeometry(W - ow, H - t, t).translate((px + W / 2) / 2, (H - t) / 2, -t / 2), m); own(new THREE.BoxGeometry(ow, 0.3, t).translate(-W / 2 + ow / 2, H - t - 0.15, -t / 2), m); // the front: a panel right of the opening, a lintel over it
  own(new THREE.BoxGeometry(W - 2 * t, H * 0.85, 0.01).translate(0, H * 0.45, -0.06), new THREE.MeshStandardMaterial({ color: 0xf0eeea, roughness: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 0.0 })); // (kept invisible: the backdrop is the curtain side)
  { const cs = new THREE.Shape(), n = 14, cwid = ow * 0.6; cs.moveTo(0, 0); for (let i = 0; i <= n; i++) cs.lineTo((i / n) * cwid, Math.sin(i * 1.7) * 0.025); cs.lineTo(cwid, 0.05); for (let i = n; i >= 0; i--) cs.lineTo((i / n) * cwid, Math.sin(i * 1.7) * 0.025 + 0.012); cs.closePath();
    own(new THREE.ExtrudeGeometry(cs, { depth: H - 0.42, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(-W / 2 + 0.02, 0.06, -0.02), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.95, side: THREE.DoubleSide })); // the curtain, half drawn
    own(new THREE.CylinderGeometry(0.01, 0.01, ow, 10).rotateZ(Math.PI / 2).translate(-W / 2 + ow / 2, H - 0.34, -0.03), aaSteel()); }
  const cz = -D + t + 0.12, cy = 1.45; own(new RoundedBoxGeometry(0.6, 0.85, 0.2, 3, 0.03).translate(0, cy, cz - 0.04), dk); own(new THREE.PlaneGeometry(0.42, 0.3).translate(0, cy - 0.15, cz + 0.061), glowM(0xbfd9ff, 0.8)); // the camera unit and its screen
  own(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 20).rotateX(Math.PI / 2).translate(0, cy + 0.2, cz + 0.07), new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.1, metalness: 0.5 })); // the lens
  own(new THREE.TorusGeometry(0.16, 0.018, 10, 40).translate(0, cy + 0.2, cz + 0.07), glowM(0xffffff, 1.6)); // the ring light round it
  { const L = new THREE.PointLight(0xffffff, 1.2, 3, 1.5); L.position.set(0, cy + 0.2, cz + 0.4); group.add(L); }
  const kx = (px + W / 2) / 2, ky = 1.05; own(new RoundedBoxGeometry(0.4, 0.55, 0.06, 3, 0.02).translate(kx, ky, 0.03), dk); own(new THREE.PlaneGeometry(0.3, 0.2).translate(kx, ky + 0.1, 0.061), glowM(0xeaf2ff, 0.8)); // the payment panel: touch screen
  own(new THREE.BoxGeometry(0.16, 0.012, 0.01).translate(kx, ky - 0.08, 0.062), new THREE.MeshStandardMaterial({ color: 0x0b0b0c })); own(new THREE.BoxGeometry(0.1, 0.06, 0.04).translate(kx + 0.1, ky - 0.18, 0.07), aaSteel()); // the bill slot, the card reader
  own(new THREE.BoxGeometry(0.22, 0.012, 0.08).translate(kx, 0.85, 0.035), new THREE.MeshStandardMaterial({ color: 0x0b0b0c })); // the slot the prints drop out of
  group.userData.ctrlPt = new V3(kx, ky + 0.1, 0.07);
}
NEWK.add('pbooth'); NEWGEO.pbooth = pboothGeo; DETAIL.pbooth = [];

function tactGeo(group, W, D, H) { // tactile paving: 300 mm tiles, bars (go this way) or dots (stop, take care)
  const own = meshIn(group), m = new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.75 }), dots = S.style === 'dot', t = Math.max(0.006, H - 0.005), n = Math.max(1, Math.round(W / 0.3)), k = Math.max(1, Math.round(D / 0.3)), tw = W / n, td = D / k;
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const x = -W / 2 + (i + 0.5) * tw, z = -(j + 0.5) * td;
    own(new THREE.BoxGeometry(tw - 0.004, t, td - 0.004).translate(x, t / 2, z), m);
    if (dots) { for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) own(new THREE.CylinderGeometry(0.011, 0.0165, 0.005, 20).translate(x - tw / 2 + (a + 0.5) * tw / 6, t + 0.0025, z - td / 2 + (b + 0.5) * td / 6), m); } // the domes
    else { const sh = new THREE.Shape(); sh.moveTo(-0.0175, 0); sh.lineTo(0.0175, 0); sh.lineTo(0.0125, 0.005); sh.lineTo(-0.0125, 0.005); sh.closePath(); const bar = new THREE.ExtrudeGeometry(sh, { depth: 0.27, bevelEnabled: false }).translate(0, 0, -0.135); for (let a = 0; a < 4; a++) own(bar.clone().translate(x - tw / 2 + (a + 0.5) * tw / 4, t, z), m); } } // the bars: 4 to a tile, 35 mm at the foot, 25 mm on top, 5 mm high, 270 mm long // the bars, running away from the walker
  if (D > 2) group.userData.standOn = { y: H, z: -0.45 }; // a long path: stand at its near end, the way ahead along it
}
NEWK.add('tact'); NEWGEO.tact = tactGeo; DETAIL.tact = [];

function slkGeo(group, W, D, H) { // an inclined platform lift on the stairs to a door: the flight, a rail along its side on posts, the carriage with its folding platform, end flaps and safety arms, call stations at both ends; Play rides it up
  const own = meshIn(group), m = mats.foam, st = aaSteel(), conc = new THREE.MeshStandardMaterial({ color: 0xbdb9b2, roughness: 0.9 });
  const n = Math.max(3, Math.round(H / 0.15)), rise = H / n, tread = 0.3, run = n * tread, sw = W - 1.0, z0 = -0.6; // the flight starts 0.6 m back
  for (let i = 0; i < n; i++) own(new THREE.BoxGeometry(sw, rise * (i + 1), tread).translate(-0.5 + 0, rise * (i + 1) / 2, z0 - (i + 0.5) * tread), conc); // the steps
  own(new THREE.BoxGeometry(sw + 1.0, H, 1.6).translate(0, H / 2, z0 - run - 0.8), conc); // the landing at the top
  const rx = -0.5 + sw / 2 + 0.25, a = Math.atan2(H, run), L = Math.hypot(H, run) + 1.6, mid = new V3(rx, H / 2 + 0.75, z0 - run / 2); // the rail, on the stairs' open side
  for (const dy of [0, -0.18]) { const g = new THREE.CylinderGeometry(0.035, 0.035, L, 18).rotateX(a - Math.PI / 2); own(g.translate(rx, mid.y + dy, mid.z), st); }
  for (let i = 0; i <= 3; i++) { const f = i / 3, ex = 0.8 * Math.cos(a) - 0.04, z = z0 + ex - f * (run + 2 * ex), y = Math.max(0, Math.min(H, (z0 - z) / run * H)); own(new THREE.CylinderGeometry(0.03, 0.03, 0.75 + (z0 - z) / run * H - y + 0.05, 12).translate(rx, y + (0.75 + (z0 - z) / run * H - y) / 2, z), st); } // its posts
  const car = new THREE.Group(); group.add(car); const co = meshIn(car), pw = 0.8, pl = 1.0;
  co(new THREE.BoxGeometry(0.25, 0.7, 0.4).translate(pw / 2 + 0.1, 0.55, 0), m); // the drive unit riding the rail
  co(new THREE.BoxGeometry(pw, 0.05, pl).translate(0, 0.08, 0), st); for (const s of [-1, 1]) co(new THREE.BoxGeometry(pw, 0.012, 0.2).rotateX(s * deg(10)).translate(0, 0.06, s * (pl / 2 + 0.09)), st); // the platform and its end flaps
  for (const s of [-1, 1]) co(new THREE.CylinderGeometry(0.02, 0.02, pw, 12).rotateZ(Math.PI / 2).translate(0, 0.85, s * (pl / 2 - 0.05)), m); for (const s of [-1, 1]) co(new THREE.BoxGeometry(0.05, 0.8, 0.05).translate(pw / 2 + 0.02, 0.48, s * (pl / 2 - 0.05)), st); // the safety arms across each end, on their pivot posts at the carriage side
  co(new RoundedBoxGeometry(0.12, 0.18, 0.06, 2, 0.01).translate(pw / 2 + 0.06, 0.95, 0.15), aaDark()); co(new THREE.CylinderGeometry(0.015, 0.015, 0.01, 16).rotateX(Math.PI / 2).translate(pw / 2 + 0.06, 0.97, 0.185), glowM(0x46d17a, 1)); // the rider's control
  const p0 = new V3(rx - pw / 2 - 0.2, 0, z0 + 0.4), p1 = new V3(rx - pw / 2 - 0.2, H, z0 - run - 0.5);
  const so = { x: p0.x, y: 0.105, z: p0.z + 0.1 }; group.userData.standOn = so; // the wheelchair on the platform
  const at = (e) => { const z = p0.z + (p1.z - p0.z) * e, y = Math.max(0, Math.min(H, (z0 - z) / run * H)); car.position.set(p0.x, y, z); liftRide(so.x, so.y + y, z + 0.1); }; at(0);
  { const ex = 0.8 * Math.cos(a) - 0.04; for (const [z, y, x] of [[z0 + ex, 0, rx + 0.07], [z0 - run - 1.2, H, rx + 0.25]]) { own(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 14).translate(x, y + 0.5, z), st); own(new RoundedBoxGeometry(0.12, 0.2, 0.08, 2, 0.01).translate(x, y + 1.0, z + 0.03), m); own(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 16).rotateX(Math.PI / 2).translate(x, y + 1.0, z + 0.075), glowM(0x46d17a, 1.2)); } } // the call stations at the bottom (beside the rail's end post) and top
  group.userData.ctrlPt = new V3(rx + 0.25, 1.0, z0 + 1.08);
  group.userData.canopy = { set: at, dur: 6 };
}
NEWK.add('slk'); NEWGEO.slk = slkGeo; DETAIL.slk = [];

function scartGeo(group, W, D, H) { // a service cart: the airline trolley (an aluminium box, doors at the ends, a brake pedal) or a hotel room-service table (a cloth, a domed dish, drop leaves)
  const own = meshIn(group), m = mats.foam, st = aaSteel(), rub = aaDark();
  if (S.style === 'hotel' || S.style === 'tea') { scartHotel(group, W, D, H); return; }
  if (S.style === 'bell') { scartBell(group, W, D, H); return; }
  own(new RoundedBoxGeometry(W, H - 0.08, D, 3, 0.012).translate(0, 0.08 + (H - 0.08) / 2, -D / 2), st); // the trolley's box
  for (const z of [0.001, -D - 0.001]) { own(new THREE.PlaneGeometry(W - 0.04, H - 0.2).translate(0, 0.08 + (H - 0.08) / 2, z).rotateY(z < 0 ? 0 : 0), m); own(new THREE.BoxGeometry(0.02, 0.15, 0.025).translate(W / 2 - 0.04, H * 0.6, z + (z > 0 ? 0.012 : -0.012)), rub); } // the door at each end in the colour, its latch
  own(new THREE.BoxGeometry(W - 0.02, 0.025, D - 0.02).translate(0, H + 0.01, -D / 2), rub); for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.012, 0.03, D - 0.04).translate(s * (W / 2 - 0.01), H + 0.035, -D / 2), st); // the top with its rails
  for (const z of [0.01, -D - 0.01]) { own(new THREE.BoxGeometry(W - 0.08, 0.025, 0.03).translate(0, H - 0.04, z + (z > 0 ? 0.01 : -0.01)), rub); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.016, 0.018, 0.012).translate(sx * (W / 2 - 0.05), H - 0.04, z > 0 ? 0.005 : -D - 0.005), st); } // the hand grips at both ends, on their standoffs
  for (const sx of [-1, 1]) for (const z of [-0.07, -D + 0.07]) own(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 16).rotateZ(Math.PI / 2).translate(sx * (W / 2 - 0.05), 0.04, z), rub); // the castors
  own(new THREE.BoxGeometry(0.12, 0.02, 0.05).translate(0, 0.05, 0.01), new THREE.MeshStandardMaterial({ color: 0xd8262c, roughness: 0.5 })); own(new THREE.BoxGeometry(0.03, 0.045, 0.02).translate(0, 0.0675, -0.008), rub); // the brake pedal on its lever up into the trolley's underside
  group.userData.ctrlPt = new V3(0, H - 0.04, 0.03);
}
/* tubes between two points, and a bent tube through a list of points (round corners at each bend) */
function aaTube(own, a, b, r, m, seg = 12) { const d = new V3().subVectors(b, a), L = d.length(); if (L < 1e-5) return; const g = new THREE.CylinderGeometry(r, r, L, seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); own(g, m); }
function aaBent(own, pts, r, m, bend = 0.04) { const path = new THREE.CurvePath(); let p0 = pts[0].clone(); for (let i = 1; i < pts.length; i++) { const a = pts[i], last = i === pts.length - 1; if (last) { path.add(new THREE.LineCurve3(p0, a.clone())); break; } const b = pts[i + 1], ia = new V3().subVectors(p0, a), ib = new V3().subVectors(b, a), rr = Math.min(bend, ia.length() / 2, ib.length() / 2), q0 = a.clone().addScaledVector(ia.normalize(), rr), q1 = a.clone().addScaledVector(ib.normalize(), rr); path.add(new THREE.LineCurve3(p0, q0)); path.add(new THREE.QuadraticBezierCurve3(q0, a.clone(), q1)); p0 = q1; }
  own(new THREE.TubeGeometry(path, Math.max(24, pts.length * 12), r, 12, false), m); }
/* a castor: the top plate, the swivel fork, a grey rubber wheel on its axle, a brake tab on one */
function aaCastor(own, x, z, wr, metal, brake) { const rub = new THREE.MeshStandardMaterial({ color: 0x8a8d91, roughness: 0.75 }), hub = new THREE.MeshStandardMaterial({ color: 0xd4d6d8, metalness: 0.7, roughness: 0.3 }), top = 2 * wr + 0.03;
  own(new THREE.BoxGeometry(wr * 1.3, 0.005, wr * 1.3).translate(x, top, z), hub); own(new THREE.CylinderGeometry(wr * 0.45, wr * 0.5, 0.012, 16).translate(x, top - 0.008, z), hub);
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.004, wr + 0.02, wr * 0.9).translate(x + s * (wr * 0.42), wr + 0.012 + (wr + 0.02) / 2 - 0.004, z - wr * 0.2), hub); // the fork's two cheeks, trailing behind the stem
  own(new THREE.CylinderGeometry(wr, wr, wr * 0.6, 24).rotateZ(Math.PI / 2).translate(x, wr, z - wr * 0.3), rub); own(new THREE.CylinderGeometry(wr * 0.45, wr * 0.45, wr * 0.64, 16).rotateZ(Math.PI / 2).translate(x, wr, z - wr * 0.3), hub); // the wheel and its hub
  if (brake) own(new THREE.BoxGeometry(wr * 0.7, 0.006, wr * 0.6).rotateX(-0.4).translate(x, wr * 1.75, z + wr * 0.55), new THREE.MeshStandardMaterial({ color: 0x9a9da1, metalness: 0.5, roughness: 0.4 })); return top; }
/* the hotel trolleys: a three-tier service trolley (square gold tube, wood shelves in tube borders, the lower two railed, a raised handle) and a tea trolley (two oval railed trays, two big spoked wheels, castors under the handle) */
function scartHotel(group, W, D, H) {
  const own = meshIn(group), fm = frameMat(mats.foam), sh = mats.foam;
  if (S.style === 'hotel') {
    const t = 0.02, wr = 0.05, ct = 2 * wr + 0.03, xi = W / 2 - t / 2, zf = -t / 2 - 0.05, zb = -D + t / 2, hTop = H - 0.13, levels = [ct + 0.08, ct + 0.08 + (hTop - ct - 0.08) / 2, hTop];
    for (const sx of [-1, 1]) for (const z of [zf, zb]) { own(new THREE.BoxGeometry(t, (z === zf ? H - 0.06 : hTop) - ct, t).translate(sx * xi, ct + ((z === zf ? H - 0.06 : hTop) - ct) / 2, z), fm); aaCastor(own, sx * xi, z, wr, fm, sx < 0 && z === zf); } // four square posts on castors; the two at the handle end run on up
    levels.forEach((y, li) => { const L = -zb + zf; own(new RoundedBoxGeometry(W - 2 * t, 0.018, L - t, 2, 0.004).translate(0, y - 0.009, (zf + zb) / 2), sh); // the shelf panel
      for (const sx of [-1, 1]) own(new THREE.BoxGeometry(t, t * 0.9, L + t).translate(sx * xi, y - 0.004, (zf + zb) / 2), fm); for (const z of [zf, zb]) own(new THREE.BoxGeometry(W, t * 0.9, t).translate(0, y - 0.004, z), fm); // its tube border
      if (li < 2) { const ry = y + 0.075, r = 0.006; for (const sx of [-1, 1]) aaTube(own, new V3(sx * xi, ry, zf), new V3(sx * xi, ry, zb), r, fm); aaTube(own, new V3(-xi, ry, zb), new V3(xi, ry, zb), r, fm); } }); // a rail round the lower two, open at the handle end
    const hy = H - 0.012, r = 0.011; aaBent(own, [new V3(-xi, H - 0.07, zf), new V3(-xi, hy, zf + 0.0), new V3(-xi, hy, zf + 0.06), new V3(xi, hy, zf + 0.06), new V3(xi, hy, zf), new V3(xi, H - 0.07, zf)], r, fm, 0.035); // the push handle: up from the posts and over, leaning out to the pusher
    group.userData.ctrlPt = new V3(0, hy, zf + 0.06); group.userData.gripX = Math.min(0.17, xi - 0.07); group.userData.gripR = r; return; // the hands on the straight run of the bar, clear of its bends
  }
  // the tea trolley
  const r = 0.009, wrB = Math.min(0.17, H * 0.21), wrS = 0.035, tz0 = -0.09, tz1 = -D + wrB * 0.55, Lt = tz0 - tz1, zc = (tz0 + tz1) / 2, tw = W - 0.09, y1 = Math.max(0.3, H * 0.36), y2 = H - 0.12;
  const oval = (y, m) => { const sh2 = new THREE.Shape(), rx = tw / 2, rz = Lt / 2, rc = Math.min(rx, rz) * 0.95; sh2.moveTo(-rx + rc, -rz); sh2.lineTo(rx - rc, -rz); sh2.absarc(rx - rc, -rz + rc, rc, -Math.PI / 2, 0); sh2.lineTo(rx, rz - rc); sh2.absarc(rx - rc, rz - rc, rc, 0, Math.PI / 2); sh2.lineTo(-rx + rc, rz); sh2.absarc(-rx + rc, rz - rc, rc, Math.PI / 2, Math.PI); sh2.lineTo(-rx, -rz + rc); sh2.absarc(-rx + rc, -rz + rc, rc, Math.PI, Math.PI * 1.5);
    own(new THREE.ExtrudeGeometry(sh2, { depth: 0.02, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 16 }).rotateX(Math.PI / 2).translate(0, y, zc), m); return { rx, rz, rc }; };
  const ringPts = (rx, rz, rc, n = 48) => { const out = []; const per = [[rx - rc, rz - rc, 0], [-rx + rc, rz - rc, Math.PI / 2], [-rx + rc, -rz + rc, Math.PI], [rx - rc, -rz + rc, Math.PI * 1.5]]; for (const [cx, cz2, a0] of per) for (let i = 0; i <= n / 4; i++) { const a = a0 + (i / (n / 4)) * Math.PI / 2; out.push(new V3(cx + rc * Math.cos(a), 0, cz2 + rc * Math.sin(a))); } return out; };
  for (const y of [y1, y2]) { const o = oval(y, sh), pts = ringPts(o.rx - 0.006, o.rz - 0.006, o.rc - 0.006); const gy = y + 0.055; const loop = new THREE.CatmullRomCurve3(pts.map((p) => new V3(p.x, gy, p.z + zc)), true); own(new THREE.TubeGeometry(loop, 96, 0.005, 8, true), fm); // the tray, its gallery rail
    for (let i = 0; i < pts.length; i += 3) aaTube(own, new V3(pts[i].x, y, pts[i].z + zc), new V3(pts[i].x, gy, pts[i].z + zc), 0.003, fm, 8); } // and the spindles under the rail
  const px = tw / 2 - 0.05, zpF = tz0 - 0.06, zpB = tz1 + 0.06;
  for (const sx of [-1, 1]) { aaTube(own, new V3(sx * px, wrS * 2 + 0.03, zpF), new V3(sx * px, y2 + 0.01, zpF), r, fm); aaTube(own, new V3(sx * px, wrB, zpB), new V3(sx * px, y2 + 0.01, zpB), r, fm); aaCastor(own, sx * px, zpF, wrS, fm, sx < 0); } // four posts through both trays: castors under the handle end, the big wheels' axle at the far end
  const wx = W / 2 - 0.012, wz = zpB, rim = fm, tyre = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.8 });
  aaTube(own, new V3(-wx, wrB, wz), new V3(wx, wrB, wz), 0.007, fm); // the axle across, under the lower tray
  for (const sx of [-1, 1]) { const x = sx * wx; own(new THREE.TorusGeometry(wrB - 0.008, 0.008, 10, 48).rotateY(Math.PI / 2).translate(x, wrB, wz), tyre); own(new THREE.TorusGeometry(wrB - 0.018, 0.005, 8, 48).rotateY(Math.PI / 2).translate(x, wrB, wz), rim); own(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 16).rotateZ(Math.PI / 2).translate(x, wrB, wz), rim);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; aaTube(own, new V3(x, wrB, wz), new V3(x, wrB + Math.sin(a) * (wrB - 0.02), wz + Math.cos(a) * (wrB - 0.02)), 0.0025, rim, 6); } } // two big spoked wheels: the tyre, the rim, the hub, twelve spokes
  const hy = H - 0.012, hz = tz0 + 0.02; aaBent(own, [new V3(-px, y2 + 0.01, zpF), new V3(-px, hy, zpF + 0.03), new V3(-px * 0.6, hy, hz + 0.05), new V3(px * 0.6, hy, hz + 0.05), new V3(px, hy, zpF + 0.03), new V3(px, y2 + 0.01, zpF)], 0.011, fm, 0.06); // the handle sweeping up and out from the near posts
  group.userData.ctrlPt = new V3(0, hy, hz + 0.05); group.userData.gripX = px * 0.42; group.userData.gripR = 0.011; // on the straight middle of the swept handle, not its bends
}
/* a bellman's luggage cart (a 'birdcage'): a carpeted deck in a black bumper on four big castors; two arched tubes rise from its corners and lean in to meet in a crown with a ball on top; a straight post inside each arch leg, joined to it by a short bar; a garment bar hung under the crown. Pushed by the two arch legs at the near end */
function scartBell(group, W, D, H) {
  const own = meshIn(group), fm = frameMat(mats.foam), blk = new THREE.MeshStandardMaterial({ color: 0x1d1d1f, roughness: 0.55 }), r = 0.016;
  const wr = Math.min(0.1, H * 0.05), ct = 2 * wr + 0.03, dT = 0.07, yd = ct + dT, zc = -D / 2, inset = 0.03, xa = W / 2 - inset - r, zf = -inset - r, zb = -D + inset + r;
  for (const sx of [-1, 1]) for (const [z, br] of [[-0.12, sx < 0], [-D + 0.12, false]]) aaCastor(own, sx * (W / 2 - 0.1), z, wr, fm, br); // four castors, one braked
  own(new RoundedBoxGeometry(W - 0.02, dT - 0.012, D - 0.02, 2, 0.006).translate(0, ct + (dT - 0.012) / 2, zc), blk); // the deck's board
  own(new RoundedBoxGeometry(W - 0.03, 0.012, D - 0.03, 2, 0.004).translate(0, yd - 0.006, zc), mats.foam); // the carpet on it
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.022, dT * 0.7, D, 2, 0.008).translate(sx * (W / 2 - 0.011), ct + dT * 0.4, zc), blk); for (const z of [-0.011, -D + 0.011]) own(new RoundedBoxGeometry(W, dT * 0.7, 0.022, 2, 0.008).translate(0, ct + dT * 0.4, z), blk); // the rubber bumper round it
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(W - 0.04, 0.004, 0.012).translate(0, yd + 0.002, sx < 0 ? -0.024 : -D + 0.024), fm); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.012, 0.004, D - 0.04).translate(sx * (W / 2 - 0.024), yd + 0.002, zc), fm); // a metal trim strip round the carpet
  const yTop = H - 0.13, y1 = Math.max(yd + 0.4, yTop - Math.min(0.55, (D / 2) * 0.9)), xTop = 0.03, pts = (sx) => { const a = [], leg = (z, rev) => { const q = []; for (let i = 0; i < 8; i++) q.push(new V3(sx * xa, yd + ((y1 - yd) * i) / 8, z)); return rev ? q.reverse() : q; }; a.push(...leg(zf)); for (let i = 0; i <= 40; i++) { const t = (i / 40) * Math.PI, sn = Math.sin(t); a.push(new V3(sx * (xa - (xa - xTop) * sn * sn), y1 + (yTop - y1) * sn, zc + (zf - zc) * Math.cos(t))); } a.push(...leg(zb, true)); return a; };
  for (const sx of [-1, 1]) { own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts(sx), false, 'centripetal'), 240, r, 14, false), fm); for (const z of [zf, zb]) own(new THREE.CylinderGeometry(r * 1.7, r * 1.9, 0.03, 16).translate(sx * xa, yd + 0.015, z), fm); } // the two arches, each leaning in from a long side; a cup where each leg meets the deck
  own(new THREE.CylinderGeometry(0.045, 0.05, 0.07, 6).translate(0, yTop + 0.01, zc), fm); own(new THREE.CylinderGeometry(0.012, 0.02, H - (yTop + 0.045) - 0.07, 12).translate(0, yTop + 0.045 + (H - (yTop + 0.045) - 0.07) / 2, zc), fm); own(new THREE.SphereGeometry(0.045, 24, 16).translate(0, H - 0.045, zc), fm); // the crown where they meet, its stem and the ball on top
  const zp = (z) => z + (z > zc ? -1 : 1) * 0.16, yb = yd + (y1 - yd) * 0.62; for (const sx of [-1, 1]) for (const z of [zf, zb]) { own(new THREE.CylinderGeometry(r * 0.85, r * 0.85, yb + 0.12 - yd, 12).translate(sx * xa, yd + (yb + 0.12 - yd) / 2, zp(z)), fm); aaTube(own, new V3(sx * xa, yb, z), new V3(sx * xa, yb, zp(z)), r * 0.8, fm); own(new THREE.SphereGeometry(r * 0.95, 12, 8).translate(sx * xa, yb + 0.12, zp(z)), fm); } // a straight post inside each leg, a short bar across to it, a knob on its top
  const hy = yTop - 0.16, hl = Math.min(0.55, D * 0.5); aaTube(own, new V3(0, yTop - 0.03, zc), new V3(0, hy, zc), 0.01, fm); aaTube(own, new V3(0, hy, zc - hl / 2), new V3(0, hy, zc + hl / 2), 0.011, fm); for (const z of [zc - hl / 2, zc + hl / 2]) own(new THREE.SphereGeometry(0.014, 12, 8).translate(0, hy, z), fm); // the garment bar hung from the crown
  group.userData.ctrlPt = new V3(0, Math.min(1.02, y1 - 0.05), zf); group.userData.bellX = xa; // both hands on the near arch legs
}
NEWK.add('scart'); NEWGEO.scart = scartGeo; DETAIL.scart = [{ ...MAT_ROW }, { ...FRAME_ROW('gold'), show: () => S.style === 'hotel' || S.style === 'tea' || S.style === 'bell' }];
