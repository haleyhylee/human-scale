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
  const kx = (px + W / 2) / 2, ky = 1.2; own(new RoundedBoxGeometry(0.4, 0.55, 0.06, 3, 0.02).translate(kx, ky, 0.03), dk); own(new THREE.PlaneGeometry(0.3, 0.2).translate(kx, ky + 0.1, 0.061), glowM(0xeaf2ff, 0.8)); // the payment panel: touch screen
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
  if (S.style === 'hotel') {
    const top = H - 0.02; own(new THREE.BoxGeometry(W, 0.025, D).translate(0, top, -D / 2), m); // the table top
    own(new THREE.BoxGeometry(W + 0.02, 0.32, D + 0.02).translate(0, top - 0.15, -D / 2), new THREE.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 0.95 })); own(new THREE.BoxGeometry(W + 0.04, 0.012, D + 0.04).translate(0, top + 0.014, -D / 2), new THREE.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 0.95 })); // the cloth over it, hanging down
    for (const sx of [-1, 1]) for (const z of [-0.06, -D + 0.06]) { own(new THREE.CylinderGeometry(0.014, 0.014, top - 0.36, 12).translate(sx * (W / 2 - 0.06), 0.06 + (top - 0.36) / 2, z), st); own(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 16).rotateZ(Math.PI / 2).translate(sx * (W / 2 - 0.06), 0.035, z), rub); } // legs on castors
    own(new THREE.CylinderGeometry(0.15, 0.15, 0.012, 32).translate(0, top + 0.026, -D / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })); own(new THREE.SphereGeometry(0.13, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, top + 0.032, -D / 2), st); own(new THREE.SphereGeometry(0.015, 12, 8).translate(0, top + 0.17, -D / 2), st); // the plate under a cloche
    own(new THREE.CylinderGeometry(0.03, 0.025, 0.12, 16).translate(W * 0.3, top + 0.08, -D * 0.3), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05 })); // a glass
    group.userData.ctrlPt = new V3(0, top, -0.02); return; }
  own(new RoundedBoxGeometry(W, H - 0.08, D, 3, 0.012).translate(0, 0.08 + (H - 0.08) / 2, -D / 2), st); // the trolley's box
  for (const z of [0.001, -D - 0.001]) { own(new THREE.PlaneGeometry(W - 0.04, H - 0.2).translate(0, 0.08 + (H - 0.08) / 2, z).rotateY(z < 0 ? 0 : 0), m); own(new THREE.BoxGeometry(0.02, 0.15, 0.025).translate(W / 2 - 0.04, H * 0.6, z + (z > 0 ? 0.012 : -0.012)), rub); } // the door at each end in the colour, its latch
  own(new THREE.BoxGeometry(W - 0.02, 0.025, D - 0.02).translate(0, H + 0.01, -D / 2), rub); for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.012, 0.03, D - 0.04).translate(s * (W / 2 - 0.01), H + 0.035, -D / 2), st); // the top with its rails
  for (const z of [0.01, -D - 0.01]) { own(new THREE.BoxGeometry(W - 0.08, 0.025, 0.03).translate(0, H - 0.04, z + (z > 0 ? 0.01 : -0.01)), rub); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.016, 0.018, 0.012).translate(sx * (W / 2 - 0.05), H - 0.04, z > 0 ? 0.005 : -D - 0.005), st); } // the hand grips at both ends, on their standoffs
  for (const sx of [-1, 1]) for (const z of [-0.07, -D + 0.07]) own(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 16).rotateZ(Math.PI / 2).translate(sx * (W / 2 - 0.05), 0.04, z), rub); // the castors
  own(new THREE.BoxGeometry(0.12, 0.02, 0.05).translate(0, 0.05, 0.01), new THREE.MeshStandardMaterial({ color: 0xd8262c, roughness: 0.5 })); own(new THREE.BoxGeometry(0.03, 0.045, 0.02).translate(0, 0.0675, -0.008), rub); // the brake pedal on its lever up into the trolley's underside
  group.userData.ctrlPt = new V3(0, H - 0.04, 0.03);
}
NEWK.add('scart'); NEWGEO.scart = scartGeo; DETAIL.scart = [];
