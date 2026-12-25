/* drawing tools: colouring sets (pencils in a tin, crayons in a box, oil pastels in a tray), paints (a tube, a square well palette, a round wooden palette), artist brushes (small round, angled flat, flat), house paint (a can with its bail, a wide brush), a colour chip fan deck */
const ART_HUES = [0xd8262c, 0xf06a22, 0xf6b51c, 0xf2e33a, 0x9cc93b, 0x2e9e4f, 0x1f8a8a, 0x2d9bd8, 0x1f4fa8, 0x5b3fa0, 0xb03a8c, 0xe87aa8, 0x8a5a33, 0x4a4a4a, 0x111111, 0xf5f2ea];
const artM = (c, r = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const hexPrism = (r, h) => new THREE.CylinderGeometry(r, r, h, 6);

function colorSetGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'pencil', cz = -D / 2, n = st === 'pencil' ? 12 : st === 'crayon' ? 12 : 16;
  if (st === 'pencil') { // a hinged tin, its lid open behind, a row of hexagonal colour pencils sharpened to points
    own(new RoundedBoxGeometry(W, 0.012, D, 2, 0.004).translate(0, 0.006, cz), mats.foam); own(new THREE.BoxGeometry(W - 0.006, 0.002, D - 0.006).translate(0, 0.0115, cz), artM(0xf3efe6, 0.8)); // the tin's base, a card insert
    const lid = new THREE.Group(); lid.position.set(0, 0.012, -D); lid.rotation.x = -deg(100); group.add(lid); meshIn(lid)(new RoundedBoxGeometry(W, 0.006, D, 2, 0.003).translate(0, 0.003, D / 2), mats.foam); // the lid, swung open past upright
    const pl = W - 0.02, r = 0.0037, gap = (D - 0.016) / n;
    for (let i = 0; i < n; i++) { const z = -0.008 - gap * (i + 0.5), c = ART_HUES[i % ART_HUES.length], body = hexPrism(r, pl * 0.86).rotateZ(Math.PI / 2).translate(-pl * 0.07, 0.016, z);
      own(body, artM(c, 0.45)); own(new THREE.ConeGeometry(r * 0.98, pl * 0.1, 6).rotateZ(-Math.PI / 2).translate(pl * 0.41, 0.016, z), artM(0xe7c99a, 0.8)); own(new THREE.ConeGeometry(r * 0.4, pl * 0.04, 12).rotateZ(-Math.PI / 2).translate(pl * 0.47, 0.016, z), artM(c, 0.4)); } // the barrel, the shaved wood cone, the lead
    return; }
  if (st === 'crayon') { // a card box, its flip top open, wax crayons in paper wraps standing in a row
    const bh = H * 0.7; own(new THREE.BoxGeometry(W, bh, D).translate(0, bh / 2, cz), mats.foam); own(new THREE.BoxGeometry(W - 0.006, 0.001, D - 0.006).translate(0, bh + 0.0005, cz), artM(0x222222));
    own(new THREE.BoxGeometry(W, 0.03, 0.002).rotateX(-deg(20)).translate(0, bh + 0.012, -D - 0.006), mats.foam); // the flap folded back
    const r = 0.0045, cols = Math.min(n, Math.floor((W - 0.006) / (2 * r + 0.001))); for (let i = 0; i < n; i++) { const row = i < cols ? 0 : 1, k = row ? i - cols : i, x = -W / 2 + 0.006 + r + k * (2 * r + 0.0012), z = cz + (row ? -D / 4 : D / 4) * (n > cols ? 1 : 0), c = ART_HUES[i % ART_HUES.length], h = H - 0.012 - (i % 3) * 0.004;
      own(new THREE.CylinderGeometry(r, r, h, 16).translate(x, h / 2, z), artM(c, 0.55)); own(new THREE.CylinderGeometry(r + 0.0004, r + 0.0004, h * 0.62, 16).translate(x, h * 0.42, z), artM(0xf4efe2, 0.9)); own(new THREE.ConeGeometry(r, 0.008, 16).translate(x, h + 0.004, z), artM(c, 0.55)); } // the crayon, its paper wrap, the blunt point
    return; }
  own(new RoundedBoxGeometry(W, H * 0.6, D, 2, 0.003).translate(0, H * 0.3, cz), mats.foam); own(new THREE.BoxGeometry(W - 0.008, 0.002, D - 0.008).translate(0, H * 0.6, cz), artM(0xf3efe6, 0.9)); // an oil pastel tray: the box, a moulded insert
  const r = 0.0055, cols = n / 2; for (let i = 0; i < n; i++) { const row = Math.floor(i / cols), k = i % cols, x = -W / 2 + 0.01 + r + k * ((W - 0.02 - 2 * r) / (cols - 1)), z = cz + (row ? -D / 4 : D / 4), c = ART_HUES[i % ART_HUES.length];
    own(new THREE.CylinderGeometry(r, r, D * 0.42, 16).rotateX(Math.PI / 2).translate(x, H * 0.6 + r * 0.6, z), artM(c, 0.7)); own(new THREE.CylinderGeometry(r + 0.0004, r + 0.0004, D * 0.3, 16).rotateX(Math.PI / 2).translate(x, H * 0.6 + r * 0.6, z), artM(0xf4efe2, 0.9)); } // the sticks lying in their slots, papered
}
NEWK.add('colorset'); NEWGEO.colorset = colorSetGeo; DETAIL.colorset = [];

function ptubeGeo(group, W, D, H) { // an artist's paint tube held up: the crimped tail at the bottom, the soft body flattening toward it, the shoulder, the screw cap on top; a colour band round it
  const own = meshIn(group), cz = -D / 2, r = W / 2, alu = new THREE.MeshStandardMaterial({ color: 0xe9e9e6, metalness: 0.5, roughness: 0.35 }), ch = 0.018, bh = H - ch - 0.006;
  const g = new THREE.CylinderGeometry(r, r, bh, 32, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + bh / 2) / bh, f = 0.28 + 0.72 * Math.min(1, t * 1.6); p.setZ(i, p.getZ(i) * f); p.setX(i, p.getX(i) * (1 + (1 - f) * 0.35)); } g.computeVertexNormals(); // flattened toward the crimp
  own(g.translate(0, 0.006 + bh / 2, cz), alu); own(new THREE.BoxGeometry(W * 1.2, 0.008, r * 0.5).translate(0, 0.004, cz), alu); // the body, the crimped tail
  own(new THREE.CylinderGeometry(r * 1.003, r * 1.003, bh * 0.3, 32).translate(0, 0.006 + bh * 0.62, cz), mats.foam); // the colour band (the paint's colour)
  own(new THREE.CylinderGeometry(r * 0.35, r, 0.006, 32).translate(0, H - ch - 0.003 + 0.003, cz), alu); own(new THREE.CylinderGeometry(r * 0.55, r * 0.55, ch, 24).translate(0, H - ch / 2, cz), artM(0x1d1e20, 0.4)); // the shoulder, the cap
}
NEWK.add('ptube'); NEWGEO.ptube = ptubeGeo; DETAIL.ptube = [];

function paletteGeo(group, W, D, H) { // a square palette: a white tray with wells round a mixing field and dabs of paint; or a round wooden palette with a thumb hole and dabs round its edge
  const own = meshIn(group), cz = -D / 2, round = S.style === 'round';
  if (round) { const sh = new THREE.Shape(); sh.absellipse(0, 0, W / 2, D / 2, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absellipse(-W * 0.3, -D * 0.12, 0.016, 0.02, 0, Math.PI * 2, true); sh.holes.push(hole); const notch = new THREE.Path(); notch.absellipse(-W * 0.42, D * 0.06, 0.03, 0.045, 0, Math.PI * 2, true); sh.holes.push(notch);
    own(new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.004, H - 0.004), bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 48 }).rotateX(-Math.PI / 2).translate(0, 0.002, cz), TOP_MAT.wood); // the wooden palette, its thumb hole
    for (let i = 0; i < 9; i++) { const a = -0.3 + i * 0.42, x = Math.cos(a) * W * 0.36, z = -Math.sin(a) * D * 0.34; own(new THREE.SphereGeometry(0.012, 16, 8).scale(1, 0.35, 1).translate(x, H + 0.001, cz + z), artM(ART_HUES[(i * 2) % 16], 0.3)); } // dabs of paint round the edge
    return; }
  own(new RoundedBoxGeometry(W, H, D, 2, 0.006).translate(0, H / 2, cz), artM(0xf7f7f5, 0.35)); // the plastic tray
  const n = Math.max(6, Math.round(W / 0.033)), ww = (W - 0.02) / n; for (let i = 0; i < n; i++) for (const zr of [0.06, D - 0.06 + 0.0]) { const x = -W / 2 + 0.01 + ww * (i + 0.5), z = -Math.min(zr, D - 0.03); if (zr > D / 2) continue; own(new THREE.BoxGeometry(ww - 0.004, 0.003, 0.04).translate(x, H - 0.0005, z), artM(0xe8e8e5, 0.4)); if (i % 2 === 0) own(new THREE.SphereGeometry(0.008, 12, 8).scale(1, 0.35, 1).translate(x, H, z), artM(ART_HUES[i % 16], 0.3)); } // the row of wells along the front, paint in some
  for (let i = 0; i < 4; i++) own(new THREE.BoxGeometry(W * 0.4, 0.003, D * 0.25).translate(-W * 0.22 + (i % 2) * W * 0.44, H - 0.0005, cz - D * 0.12 + Math.floor(i / 2) * D * 0.3), artM(0xe8e8e5, 0.4)); // the mixing fields
  own(new THREE.SphereGeometry(0.02, 16, 8).scale(1.4, 0.15, 1).translate(-W * 0.2, H, cz - D * 0.1), artM(0x6fa8d8, 0.3)); // a smear being mixed
}
NEWK.add('palette'); NEWGEO.palette = paletteGeo; DETAIL.palette = [];

function abrushGeo(group, W, D, H) { // an artist's brush, hair up: a long lacquered handle swelling then tapering to the bottom, a nickel ferrule, the hair (a pointed round, an angled flat, or a square flat)
  const own = meshIn(group), cz = -D / 2, st = S.style || 'round', hair = artM(0xc89a5e, 0.85), ferr = new THREE.MeshStandardMaterial({ color: 0xd4cfc6, metalness: 0.85, roughness: 0.25 });
  const hl = st === 'round' ? 0.022 : 0.018, fl = 0.026, al = H - hl - fl, hr = Math.max(0.0035, Math.min(W, D) * 0.42);
  own(new THREE.LatheGeometry([[0, 0], [hr * 0.45, 0], [hr * 0.7, al * 0.3], [hr, al * 0.75], [hr * 0.92, al], [0, al]].map(([x, y]) => new THREE.Vector2(x, y)), 24).translate(0, 0, cz), mats.foam); // the handle
  const flat = st !== 'round', fw = flat ? W * 0.5 : hr * 0.8, fd = flat ? D * 0.22 : hr * 0.8;
  const fg = new THREE.CylinderGeometry(1, hr * 0.92 / Math.max(fw, 0.001) * 0 + 1, fl, 24); fg.scale(fw, 1, fd); own(fg.translate(0, al + fl / 2, cz), ferr); // the ferrule, crimped flat for the flats
  if (!flat) { own(new THREE.LatheGeometry([[0, 0], [hr * 0.8, 0], [hr * 0.95, hl * 0.35], [0.0003, hl]].map(([x, y]) => new THREE.Vector2(x, y)), 24).translate(0, al + fl, cz), hair); return; } // a round, to a point
  const sh = new THREE.Shape(); sh.moveTo(-fw, 0); sh.lineTo(fw, 0); if (st === 'angle') { sh.lineTo(fw * 1.05, hl * 0.55); sh.lineTo(-fw * 1.05, hl); } else { sh.lineTo(fw * 1.05, hl * 0.95); sh.quadraticCurveTo(0, hl * 1.05, -fw * 1.05, hl * 0.95); } sh.closePath();
  own(new THREE.ExtrudeGeometry(sh, { depth: fd * 1.6, bevelEnabled: true, bevelThickness: fd * 0.2, bevelSize: 0.0006, bevelSegments: 2 }).translate(0, al + fl, cz - fd * 0.8), hair); // the flat of hair, cut square or on the slant
}
NEWK.add('abrush'); NEWGEO.abrush = abrushGeo; DETAIL.abrush = [];

function pcanGeo(group, W, D, H) { // a paint can: a steel can with rolled rims, the label in the paint's colour, the lid pressed in, the wire bail on its ears
  const own = meshIn(group), cz = -D / 2, R = W / 2, tin = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.8, roughness: 0.3 });
  own(new THREE.CylinderGeometry(R, R, H - 0.01, 48).translate(0, (H - 0.01) / 2, cz), tin);
  for (const y of [0.004, H - 0.012]) own(new THREE.TorusGeometry(R, 0.004, 8, 48).rotateX(Math.PI / 2).translate(0, y, cz), tin); own(new THREE.CylinderGeometry(R - 0.012, R - 0.012, 0.004, 48).translate(0, H - 0.01, cz), tin); own(new THREE.TorusGeometry(R - 0.012, 0.003, 8, 48).rotateX(Math.PI / 2).translate(0, H - 0.008, cz), tin); // the rims, the lid and its seal ring
  own(new THREE.CylinderGeometry(R + 0.0008, R + 0.0008, H * 0.62, 48, 1, true).translate(0, H * 0.45, cz), mats.foam); own(new THREE.CylinderGeometry(R + 0.0012, R + 0.0012, H * 0.18, 48, 1, true, -0.8, 1.6).translate(0, H * 0.5, cz), artM(0xf7f5ef, 0.6)); // the label, a white panel on it
  for (const s of [-1, 1]) own(new THREE.SphereGeometry(0.008, 12, 8).scale(0.5, 1, 1).translate(s * (R + 0.003), H * 0.82, cz), tin); // the ears
  const pts = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; pts.push(new V3(-Math.cos(a) * (R + 0.004), H * 0.82 + Math.sin(a) * R * 0.25, cz + Math.sin(a) * R * 0.75 * 0)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0018, 6, false).rotateX(0), tin); // the bail, laid back
  own(new THREE.CylinderGeometry(0.009, 0.009, 0.08, 16).rotateZ(Math.PI / 2).translate(0, H * 0.82 + R * 0.25, cz), artM(0x1d1e20, 0.6)); // its grip
  group.userData.ctrlPt = new V3(0, H * 0.82 + R * 0.25, cz);
}
NEWK.add('pcan'); NEWGEO.pcan = pcanGeo; DETAIL.pcan = [];

function hpbrushGeo(group, W, D, H) { // a wide house-paint brush, bristles up: a beaver-tail wooden handle with a hang hole, a long ferrule nailed on, a thick block of bristle
  const own = meshIn(group), cz = -D / 2, hl = H * 0.5, fl = H * 0.16, bl = H - hl - fl, ferr = new THREE.MeshStandardMaterial({ color: 0xd4cfc6, metalness: 0.85, roughness: 0.25 });
  const sh = new THREE.Shape(); sh.moveTo(-0.012, 0.01); sh.quadraticCurveTo(-0.016, hl * 0.5, -W * 0.38, hl); sh.lineTo(W * 0.38, hl); sh.quadraticCurveTo(0.016, hl * 0.5, 0.012, 0.01); sh.quadraticCurveTo(0, -0.004, -0.012, 0.01); const hole = new THREE.Path(); hole.absarc(0, 0.022, 0.004, 0, Math.PI * 2, true); sh.holes.push(hole);
  own(new THREE.ExtrudeGeometry(sh, { depth: D * 0.55, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 3, curveSegments: 16 }).translate(0, 0, cz - D * 0.275), finM(TOP_MAT.wood)); // the handle: wood, or the finish picked (a plastic handle)
  own(new RoundedBoxGeometry(W, fl, D, 2, 0.003).translate(0, hl + fl / 2, cz), ferr); for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.0015, 0.0015, 0.001, 8).rotateX(Math.PI / 2).translate(s * W * 0.25, hl + fl * 0.4, cz + D / 2 + 0.0005), artM(0x666666)); // the ferrule and its nails
  const tex = bristleTex(); own(new RoundedBoxGeometry(W * 0.96, bl, D * 0.82, 2, 0.003).translate(0, hl + fl + bl / 2, cz), new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.5, color: mats.foam.color, roughness: 0.85 })); // the bristle, in the colour
}
NEWK.add('hpbrush'); NEWGEO.hpbrush = hpbrushGeo; DETAIL.hpbrush = [];

function chipGeo(group, W, D, H) { // a colour chip fan deck: long strips riveted at their bottom end, fanned open, each strip printed with a column of graded swatches
  const own = meshIn(group), cz = -D / 2, n = 12, sw = W, sl = H - 0.004, fan = deg(44);
  for (let i = 0; i < n; i++) { const a = -fan / 2 + (i / (n - 1)) * fan, tex = texOnce('chipStrip' + i, 64, 512, (c, w, h) => { const base = new THREE.Color(ART_HUES[i]); c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); for (let k = 0; k < 7; k++) { const col = base.clone().lerp(new THREE.Color(k < 3 ? 0xffffff : 0x000000), Math.abs(k - 3) * 0.22); c.fillStyle = '#' + col.getHexString(); c.fillRect(5, 10 + k * 64, w - 10, 56); } c.fillStyle = '#fbfaf6'; c.fillRect(0, 460, w, 52); });
    const g = new THREE.Group(); g.position.set(0, 0.01, cz + 0.0006 * (i - n / 2)); g.rotation.z = -a; group.add(g); const o = meshIn(g);
    o(new THREE.BoxGeometry(sw, sl, 0.0005).translate(0, sl / 2 - 0.01, 0), [artM(0xfbfaf6), artM(0xfbfaf6), artM(0xfbfaf6), artM(0xfbfaf6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), artM(0xfbfaf6)]); } // the strips
  own(new THREE.CylinderGeometry(0.004, 0.004, D + 0.004, 16).rotateX(Math.PI / 2).translate(0, 0.008, cz), new THREE.MeshStandardMaterial({ color: 0xd4cfc6, metalness: 0.85, roughness: 0.25 })); // the rivet they turn on
}
NEWK.add('chip'); NEWGEO.chip = chipGeo; DETAIL.chip = [];
