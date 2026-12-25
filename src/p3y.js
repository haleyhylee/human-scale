/* sockets by country: the face a plug goes into, as each place builds it (the population standard picked decides it, or the detail row overrides it).
   F: the round recessed cup with two round holes and earth clips top and bottom (Korea, most of Europe); B: two flat slots, one taller, and a round earth
   hole under them (North America); A: the same two flat slots, no earth (Japan); I: an earthed three-pin of angled slots, with a two-flat-slot pair
   over it (China); G: three rectangular slots, the earth on top (UK). Each face is drawn in the XY plane facing +z, its front at z 0 */
const SOCK_OF = { ko: 'F', eu: 'F', intl: 'F', us: 'B', jp: 'A', cn: 'I' };
const SOCK_ROW = { k: 'sock', ko: '콘센트 규격', en: 'Socket type', opts: [['auto', '국가 따라 (자동)', 'Follow country'], ['F', '한국·유럽 (F형)', 'Korea / Europe (F)'], ['B', '미국 (B형)', 'US (B)'], ['A', '일본 (A형)', 'Japan (A)'], ['I', '중국 (I형)', 'China (I)'], ['G', '영국 (G형)', 'UK (G)']], def: 'auto', apply: true };
const sockType = () => { const v = typeof dv === 'function' ? dv('sock') : null; return v && v !== 'auto' ? v : SOCK_OF[typeof STD !== 'undefined' ? STD : 'ko'] || 'F'; };
function socketFace(R, t = sockType()) { // R: the half-width the socket may take
  const g = new THREE.Group(), o = meshIn(g), face = new THREE.MeshStandardMaterial({ color: 0xebebe8, roughness: 0.5 }), cup = new THREE.MeshStandardMaterial({ color: 0xd2d2ce, roughness: 0.6 }), hole = new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.85 }), stl = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.85, roughness: 0.28 });
  const slot = (x, y, a, l, w) => o(new RoundedBoxGeometry(w, l, 0.0016, 1, Math.min(w, l) * 0.3).rotateZ(a).translate(x, y, 0.0024), hole);
  if (t === 'F') { const cr = R * 0.84;
    o(new THREE.CylinderGeometry(R, R, 0.0016, 48).rotateX(Math.PI / 2).translate(0, 0, 0.0008), face); // the flat ring round the cup
    o(new THREE.TorusGeometry(cr + R * 0.03, R * 0.05, 8, 48).translate(0, 0, 0.0016), face); // its rolled lip
    o(new THREE.CircleGeometry(cr, 48).translate(0, 0, 0.0018), cup); o(new THREE.RingGeometry(cr * 0.88, cr, 48).translate(0, 0, 0.0019), new THREE.MeshStandardMaterial({ color: 0xa9a9a5, roughness: 0.7 })); // the cup's floor, shaded darker at its wall so it reads deep
    for (const sx of [-1, 1]) { o(new THREE.CircleGeometry(R * 0.13, 18).translate(sx * cr * 0.48, 0, 0.0021), hole); }
    for (const sy of [-1, 1]) { o(new RoundedBoxGeometry(R * 0.36, R * 0.09, 0.002, 1, 0.0004).translate(0, sy * cr * 0.86, 0.0022), stl); } // the two earth clips, on the cup's wall top and bottom
    return g; }
  const w = R * 1.8, h = t === 'I' ? R * 2.3 : t === 'G' ? R * 2 : R * 1.95;
  o(new RoundedBoxGeometry(w, h, 0.0032, 2, R * 0.22).translate(0, 0, 0.0016), face); // a flat face plate
  if (t === 'A' || t === 'B') { const L = R * 0.4, y = t === 'B' ? R * 0.28 : 0; slot(-R * 0.36, y, 0, L, R * 0.1); slot(R * 0.36, y, 0, t === 'B' ? L * 1.2 : L, R * 0.1); // the two slots, the neutral the taller (B)
    if (t === 'B') { o(new THREE.CircleGeometry(R * 0.15, 20, 0, Math.PI).rotateZ(Math.PI).translate(0, -R * 0.36, 0.0025), hole); o(new THREE.PlaneGeometry(R * 0.3, R * 0.1).translate(0, -R * 0.31, 0.0025), hole); } } // the D-shaped earth hole
  else if (t === 'I') { slot(-R * 0.38, R * 0.62, 0, R * 0.34, R * 0.09); slot(R * 0.38, R * 0.62, 0, R * 0.34, R * 0.09); // the two-pin pair on top
    slot(0, -R * 0.12, 0, R * 0.36, R * 0.1); slot(-R * 0.38, -R * 0.6, 0.52, R * 0.36, R * 0.1); slot(R * 0.38, -R * 0.6, -0.52, R * 0.36, R * 0.1); } // the earthed three: the earth upright, the two angled under it
  else { slot(0, R * 0.48, 0, R * 0.46, R * 0.16); slot(-R * 0.45, -R * 0.3, Math.PI / 2, R * 0.4, R * 0.14); slot(R * 0.45, -R * 0.3, Math.PI / 2, R * 0.4, R * 0.14); } // G: the earth on top, the two flat slots across below
  return g;
}
/* a plug for the socket type: its axis +y, the pins pointing −y from y 0 */
function plugFor(t = sockType()) {
  const g = new THREE.Group(), o = meshIn(g), w = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.45 }), stl = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.85, roughness: 0.28 });
  if (t === 'F') { o(new THREE.CylinderGeometry(0.019, 0.018, 0.022, 28).translate(0, 0.011, 0), w); o(new THREE.CylinderGeometry(0.012, 0.016, 0.02, 24).translate(0, 0.032, 0), w); for (const sx of [-1, 1]) o(new THREE.CylinderGeometry(0.0024, 0.0024, 0.019, 10).translate(sx * 0.0095, -0.0095, 0), stl); }
  else { const G = t === 'G', bw = G ? 0.044 : 0.03, bd = G ? 0.026 : 0.018; o(new RoundedBoxGeometry(bw, 0.03, bd, 3, 0.005).translate(0, 0.015, 0), w); o(new RoundedBoxGeometry(bw * 0.6, 0.016, bd * 0.75, 3, 0.004).translate(0, 0.037, 0), w);
    const blade = (x, z, a, l, th, wd) => o(new THREE.BoxGeometry(wd, l, th).rotateY(a).translate(x, -l / 2, z), stl);
    if (t === 'A' || t === 'B') { blade(-0.0064, 0, Math.PI / 2, 0.016, 0.0015, 0.0063); blade(0.0064, 0, Math.PI / 2, 0.016, 0.0015, t === 'B' ? 0.0079 : 0.0063); if (t === 'B') o(new THREE.CylinderGeometry(0.0024, 0.0024, 0.019, 10).translate(0, -0.0095, 0.0078), stl); }
    else if (t === 'I') { blade(0, 0.009, Math.PI / 2, 0.018, 0.0015, 0.0065); blade(-0.0068, -0.004, Math.PI / 2 + 0.52, 0.018, 0.0015, 0.0065); blade(0.0068, -0.004, Math.PI / 2 - 0.52, 0.018, 0.0015, 0.0065); }
    else { blade(0, 0.0112, 0, 0.022, 0.004, 0.008); blade(-0.0114, -0.0108, 0, 0.018, 0.0062, 0.004); blade(0.0114, -0.0108, 0, 0.018, 0.0062, 0.004); } }
  o(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0, 0.044, 0), new V3(0, 0.09, 0.01), new V3(0.03, 0.16, 0.06), new V3(0.05, 0.22, 0.14)]), 20, 0.004, 8), w); // the cord
  return g;
}
const usbPort = (o, c, x, y, z, rot = 0) => { const dk = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.6 }), A = new THREE.MeshStandardMaterial({ color: 0x2f6fd0, roughness: 0.5 }); const m = c ? new RoundedBoxGeometry(0.009, 0.0032, 0.002, 2, 0.0015) : new RoundedBoxGeometry(0.0125, 0.0048, 0.002, 1, 0.0004); m.rotateZ(rot).translate(x, y, z); o(m, dk); if (!c) o(new THREE.BoxGeometry(0.0105, 0.0016, 0.0006).rotateZ(rot).translate(x, y, z + 0.0011), A); };
/* where Play plugs in: the socket's centre and outward normal (product frame); a plug hidden there till the hand brings one */
function plugInAt(group, at, n) { const p = plugFor(); p.visible = false; group.add(p); group.userData.plug = p; group.userData.socket = { at, n }; const back = at.clone().addScaledVector(n, PLUG_L); group.userData.ctrlPt = back; group.userData.switchPt = back; }

/* power strips of other forms: a cube (sockets on three faces, the cord and two USB-C out of the fourth), a tower (a column of sockets up each of four
   faces on a wider foot, USB ports under the front pair, a lit switch on top), a cord reel (a round drum lying flat, the cord wound in its rim, three
   sockets, a USB pod and a pilot lamp on its face, a hanging tab) */
function pstrip2Geo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'cube', cz = -D / 2, body = mats.foam, panel = new THREE.MeshStandardMaterial({ color: 0xeeeeeb, roughness: 0.5 });
  const put = (sg, x, y, z, ry, rx = 0) => { sg.position.set(x, y, z); sg.rotation.set(rx, ry, 0, 'YXZ'); group.add(sg); return sg; };
  if (st === 'cube') { const s = Math.min(W, D, H), r = s * 0.12;
    own(new RoundedBoxGeometry(s, s, s, 4, r).translate(0, s / 2, cz), body); const R = s * 0.31;
    put(socketFace(R), 0, s / 2, cz + s / 2, 0); put(socketFace(R), s / 2, s / 2, cz, Math.PI / 2); put(socketFace(R), 0, s / 2, cz - s / 2, Math.PI); // the front, the right, the back
    const lx = -s / 2; own(new THREE.CylinderGeometry(0.0062, 0.0062, 0.012, 20).rotateZ(Math.PI / 2).translate(lx - 0.004, s * 0.62, cz), body); // the cord's strain relief out of the left face
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(lx - 0.01, s * 0.62, cz), new V3(lx - 0.05, s * 0.5, cz + 0.01), new V3(lx - 0.09, 0.005, cz + 0.05), new V3(lx - 0.3, 0.004, cz + 0.08)]), 30, 0.0042, 10), body); // the cord
    { const ug = new THREE.Group(); ug.position.set(lx, s * 0.3, cz); ug.rotation.y = -Math.PI / 2; group.add(ug); const uo = meshIn(ug); usbPort(uo, true, -0.007, 0, 0.0004, Math.PI / 2); usbPort(uo, true, 0.007, 0, 0.0004, Math.PI / 2); } // two USB-C under it
    plugInAt(group, new V3(0, s / 2, cz + s / 2 + 0.002), new V3(0, 0, 1)); return; }
  if (st === 'tower') { const fh = H * 0.07, fw = Math.min(W, D), tw = fw * 0.8, th = H - fh - 0.004, r = tw * 0.26;
    own(new RoundedBoxGeometry(fw, fh, fw, 4, fw * 0.2).translate(0, fh / 2, cz), body); // the foot
    own(new RoundedBoxGeometry(tw, th, tw, 6, r).translate(0, fh + th / 2, cz), body); // the tower, its corners well rounded
    own(new RoundedBoxGeometry(tw * 0.38, 0.006, tw * 0.22, 2, 0.003).translate(0, H - 0.001, cz), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2e0, emissiveIntensity: 0.3 })); // the lit switch on top
    const R = tw * 0.27, pw = tw * 0.66;
    for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, nx = Math.sin(a), nz = Math.cos(a), x = nx * (tw / 2), z = cz + nz * (tw / 2), fg = new THREE.Group(); put(fg, x, 0, z, a); const fo = meshIn(fg);
      fo(new RoundedBoxGeometry(pw, th - 0.02, 0.003, 3, pw * 0.3).translate(0, fh + th / 2, 0.0005), panel); // the pale panel down the face
      const n = f === 0 ? 2 : 3, top = fh + th - 0.012 - R * 1.15; for (let i = 0; i < n; i++) { const sg = socketFace(R); sg.position.set(0, top - i * R * 2.35, 0.002); fg.add(sg); }
      if (f === 0) { const y0 = top - 2 * R * 2.35 + R * 0.4; usbPort(fo, false, 0, y0, 0.0022); usbPort(fo, false, 0, y0 - 0.011, 0.0022); usbPort(fo, true, 0, y0 - 0.022, 0.0022); usbPort(fo, true, 0, y0 - 0.032, 0.0022); } } // two USB-A and two USB-C under the front pair
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(fw * 0.3, 0.012, cz - fw * 0.3), new V3(fw * 0.6, 0.005, cz - fw * 0.5), new V3(fw * 1.2, 0.004, cz - fw * 0.55)]), 24, 0.004, 10), panel); // the cord off the foot
    plugInAt(group, new V3(0, fh + th - 0.012 - R * 1.15, cz + tw / 2 + 0.004), new V3(0, 0, 1)); return; }
  // the cord reel: lying flat, face up
  const R0 = Math.min(W, D) / 2, rr = [1, 0.93, 0.86, 0.8];
  rr.forEach((k, i) => own(new THREE.CylinderGeometry(R0 * k, R0 * k, H * (0.55 + i * 0.15) - 0.001, 64).translate(0, (H * (0.55 + i * 0.15) - 0.001) / 2, cz), body)); // the stepped rim, the cord wound inside it
  for (let i = 0; i < 3; i++) own(new THREE.TorusGeometry(R0 * (0.985 - i * 0.07), H * 0.04, 8, 64).rotateX(Math.PI / 2).translate(0, H * (0.52 + i * 0.12), cz), body); // its rolled ridges
  const fr = R0 * 0.72; own(new THREE.CylinderGeometry(fr, fr, 0.003, 64).translate(0, H - 0.0005, cz), panel); // the face plate
  const R = fr * 0.3, sp = [[-fr * 0.38, -fr * 0.3], [fr * 0.38, -fr * 0.3], [-fr * 0.38, fr * 0.36]];
  for (const [x, z] of sp) put(socketFace(R), x, H + 0.001, cz + z, 0, -Math.PI / 2);
  { const pod = new THREE.Group(); put(pod, fr * 0.38, H + 0.001, cz + fr * 0.36, 0, -Math.PI / 2); const po = meshIn(pod); po(new THREE.CylinderGeometry(R, R, 0.002, 40).rotateX(Math.PI / 2).translate(0, 0, 0.001), panel); usbPort(po, true, 0, 0.005, 0.0024); usbPort(po, false, 0, -0.006, 0.0024); } // the USB pod
  own(new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 20).translate(-fr * 0.8, H + 0.001, cz + fr * 0.05), new THREE.MeshStandardMaterial({ color: 0xe0352b, emissive: 0xe0352b, emissiveIntensity: 0.5 })); // the pilot lamp
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.003, 0.003, 0.002, 12).translate(s * fr * 0.62, H + 0.001, cz + s * fr * 0.55), new THREE.MeshStandardMaterial({ color: 0xbfc2c6, metalness: 0.7, roughness: 0.3 })); // its screws
  { const tab = new THREE.Shape(), tw = R0 * 0.36, tl = 0.05; tab.moveTo(-tw / 2, 0); tab.lineTo(tw / 2, 0); tab.lineTo(tw / 2, tl); tab.lineTo(-tw / 2, tl); tab.closePath(); const hl = new THREE.Path(); hl.moveTo(-tw * 0.3, tl * 0.4); hl.lineTo(tw * 0.3, tl * 0.4); hl.lineTo(tw * 0.3, tl * 0.75); hl.lineTo(-tw * 0.3, tl * 0.75); hl.closePath(); tab.holes.push(hl); own(new THREE.ExtrudeGeometry(tab, { depth: H * 0.3, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }).rotateX(Math.PI / 2).translate(0, H * 0.45, cz - R0 + 0.01).rotateY(0), body); } // the hanging tab, a slot through it
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(R0 * 0.96, H * 0.35, cz + R0 * 0.2), new V3(R0 * 1.15, 0.006, cz + R0 * 0.4), new V3(R0 * 1.5, 0.004, cz + R0 * 0.3)]), 24, 0.004, 10), body); // the cord out of the rim
  plugInAt(group, new V3(sp[0][0], H + 0.004, cz + sp[0][1]), new V3(0, 1, 0));
}
DETAIL.pstrip2 = [SOCK_ROW];
if (!DETAIL.powerstrip) DETAIL.powerstrip = [SOCK_ROW];
NEWK.add('pstrip2'); NEWGEO.pstrip2 = pstrip2Geo;

/* a wall socket outlet: a plate in the product colour with one or two sockets of the country's type, their centres stacked (or side by side) */
function outletGeo(group, W, D, H) {
  const own = meshIn(group), n = +(dv('gang') ?? 2), side = dv('olay') === 'side', pd = D * 0.6, plate = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.4 });
  own(new RoundedBoxGeometry(W, H, pd, 3, 0.004).translate(0, H / 2, -D + pd / 2), plate); // the plate on the wall
  const z0 = -D + pd, R = Math.min(side ? W / (2 * n) : W / 2, side ? H / 2 : H / (2 * n)) * 0.72, pts = [];
  for (let i = 0; i < n; i++) { const x = side ? -W / 2 + (i + 0.5) * W / n : 0, y = side ? H / 2 : H - (i + 0.5) * H / n; const sg = socketFace(R); sg.position.set(x, y, z0); group.add(sg); pts.push(new V3(x, y, z0 + 0.003)); }
  plugInAt(group, pts[n - 1], new V3(0, 0, 1));
}
DETAIL.outlet = [SOCK_ROW, { k: 'gang', ko: '구 수', en: 'Sockets', opts: [['1', '1구', '1'], ['2', '2구', '2']], def: '2', apply: true }, { k: 'olay', ko: '배치', en: 'Layout', opts: [['stack', '위아래', 'Stacked'], ['side', '좌우', 'Side by side']], def: 'stack', apply: true }];
NEWK.add('outlet'); NEWGEO.outlet = outletGeo;
