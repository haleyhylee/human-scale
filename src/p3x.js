/* fans, hand dryers */
const xRB = (own) => (w, h, d, x, y, z, m, r = 0.02) => own(new RoundedBoxGeometry(w, h, d, 3, Math.max(0.0005, Math.min(r, w / 2, h / 2, d / 2) * 0.98)).translate(x, y, z), m);
const fanMats = () => ({ wire: new THREE.MeshStandardMaterial({ color: 0xe8e9eb, metalness: 0.5, roughness: 0.35 }), blade: new THREE.MeshStandardMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.55, roughness: 0.15, side: THREE.DoubleSide }), dk: new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.6 }), grey: new THREE.MeshStandardMaterial({ color: 0xc9cbce, roughness: 0.45 }), lit: new THREE.MeshStandardMaterial({ color: 0x9fe0ff, emissive: 0x4cc0ff, emissiveIntensity: 0.9 }) });
/* a round fan head: rear and front wire guards (rings and spokes, domed), the blades on a hub inside, a badge in the front; facing +z. Returns the rotor */
function fanHead(own, g, R, n, m, bladeM) {
  const o = meshIn(g), ringsAt = (dz, dome, sgn) => { for (let k = 1; k <= 6; k++) { const r = R * k / 6, z = dz + sgn * dome * (1 - (k / 6) ** 2); o(new THREE.TorusGeometry(r, R * 0.006 + 0.0006, 6, 48).translate(0, 0, z), m.wire); } for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, pts = []; for (let k = 0; k <= 8; k++) { const r = R * (0.14 + 0.86 * k / 8); pts.push(new V3(Math.cos(a) * r, Math.sin(a) * r, dz + sgn * dome * (1 - (r / R) ** 2))); } o(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, R * 0.004 + 0.0005, 4), m.wire); } };
  ringsAt(R * 0.12, R * 0.25, 1); ringsAt(-R * 0.12, R * 0.2, -1); // front and back guards, domed outwards
  o(new THREE.TorusGeometry(R, R * 0.025, 8, 64), m.wire); // the clip ring joining them
  o(new THREE.CylinderGeometry(R * 0.16, R * 0.16, R * 0.02, 32).rotateX(Math.PI / 2).translate(0, 0, R * 0.38), m.grey); // the front badge
  const rot = new THREE.Group(); g.add(rot); const ro = meshIn(rot);
  ro(new THREE.SphereGeometry(R * 0.14, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.8).translate(0, 0, R * 0.04), m.grey); // the spinner cap
  for (let i = 0; i < n; i++) { const sh = new THREE.Shape(); sh.moveTo(R * 0.1, -R * 0.06); sh.bezierCurveTo(R * 0.5, -R * 0.32, R * 0.92, -R * 0.2, R * 0.88, R * 0.08); sh.bezierCurveTo(R * 0.82, R * 0.3, R * 0.45, R * 0.24, R * 0.1, R * 0.06); const bg = new THREE.ShapeGeometry(sh, 16), p = bg.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j); p.setZ(j, -y * 0.35); } bg.computeVertexNormals(); bg.rotateZ(i / n * Math.PI * 2); ro(bg, bladeM); } // the blades, pitched
  return rot;
}
/* a floor fan: the pedestal kind (round base with its keys, a telescopic pole, the motor behind a guarded head that turns side to side),
   or a bladeless tower (a drum base drawing air in through its perforations, a tall loop above blowing a sheet of it); Play turns it on */
function efanGeo(group, W, D, H) {
  const own = meshIn(group), rb = xRB(own), m = fanMats(), cz = -D / 2;
  let rotor = null, osc = null, flow = null;
  if (S.style !== 'bladeless') {
    const br = Math.min(W, D) * 0.45; own(new THREE.CylinderGeometry(br, br + 0.01, 0.045, 48).translate(0, 0.0225, cz), mats.foam); own(new THREE.TorusGeometry(br + 0.006, 0.006, 8, 48).rotateX(Math.PI / 2).translate(0, 0.004, cz), m.dk); // the base and its rubber foot
    for (let i = 0; i < 4; i++) own(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 16).translate(-0.06 + i * 0.04, 0.05, cz + br * 0.55), i === 0 ? m.dk : m.grey); own(new THREE.CircleGeometry(0.006, 12).rotateX(-Math.PI / 2).translate(0.1, 0.0455, cz + br * 0.55), m.lit); // keys and lamp on top
    const R = Math.min(W / 2, 0.2), hy = H - R - 0.02; own(new THREE.CylinderGeometry(0.03, 0.04, 0.07, 24).translate(0, 0.08, cz), mats.foam); own(new THREE.CylinderGeometry(0.019, 0.019, hy * 0.55, 20).translate(0, 0.08 + hy * 0.275, cz), mats.foam); own(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 20).translate(0, 0.08 + hy * 0.55, cz), m.grey); own(new THREE.CylinderGeometry(0.013, 0.013, hy * 0.45, 16).translate(0, 0.08 + hy * 0.55 + hy * 0.2, cz), m.wire); // the pole, its clamp collar, the inner tube up
    osc = new THREE.Group(); osc.position.set(0, hy - 0.06, cz); group.add(osc); const oo = meshIn(osc); oo(new RoundedBoxGeometry(0.06, 0.07, 0.07, 2, 0.02).translate(0, 0.0, 0), mats.foam); // the neck joint that turns
    const head = new THREE.Group(); head.position.set(0, 0.06, 0.02); head.rotation.x = -0.08; osc.add(head); const ho = meshIn(head); ho(new THREE.CylinderGeometry(0.065, 0.075, 0.13, 32).rotateX(Math.PI / 2).translate(0, 0, -R * 0.12 - 0.07), mats.foam); ho(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 16).rotateX(Math.PI / 2).translate(0, 0, -R * 0.12 - 0.15), m.dk); ho(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 12).translate(0, 0.08, -R * 0.12 - 0.07), m.dk); // the motor housing, its rear knob, the oscillation pin on top
    rotor = fanHead(own, head, R, 5, m, m.blade);
  } else {
    const br = Math.min(W, D) * 0.4, bh = H * 0.36; own(new THREE.CylinderGeometry(br, br, bh, 48).translate(0, bh / 2, cz), mats.foam); own(new THREE.CylinderGeometry(br + 0.002, br + 0.002, bh * 0.55, 48, 1, true).translate(0, bh * 0.45, cz), new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 0.5, transparent: true, opacity: 0.25 })); // the drum base
    for (let r = 0; r < 9; r++) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + (r % 2) * 0.08, y = bh * (0.22 + r * 0.055); own(new THREE.CircleGeometry(0.0035, 6).translate(0, 0, br + 0.003).applyMatrix4(new THREE.Matrix4().makeRotationY(a)).translate(0, y, cz), m.dk); } // its air intake perforations
    own(new RoundedBoxGeometry(0.05, 0.03, 0.006, 2, 0.003).translate(0, bh * 0.82, cz + br + 0.001), m.dk); own(new THREE.CircleGeometry(0.008, 16).translate(0, bh * 0.82, cz + br + 0.005), m.lit); own(new THREE.CylinderGeometry(0.01, 0.01, 0.006, 16).translate(0, bh + 0.003, cz + br * 0.6), m.grey); // a display, the power key on top
    const lw = Math.min(W * 0.9, 0.3), lh = H - bh - 0.01, t = 0.032, lp = new THREE.Shape(), ip = new THREE.Path(), sr = (s, w, h, r) => { s.moveTo(-w / 2 + r, 0); s.lineTo(w / 2 - r, 0); s.quadraticCurveTo(w / 2, 0, w / 2, r); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, r); s.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0); };
    sr(lp, lw, lh, 0.04); sr(ip, lw - 2 * t, lh - t, 0.02); ip.curves.forEach((c) => c.v1 && c.v1.y !== undefined); { const ipts = ip.getPoints(48).map((p) => new THREE.Vector2(p.x, p.y + t * 0.6)); lp.holes.push(new THREE.Path(ipts)); }
    const lg = new THREE.ExtrudeGeometry(lp, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 4, curveSegments: 24 }); lg.translate(0, bh - 0.004, cz - 0.035); own(lg, mats.foam); // the loop the air comes out of
    { const ap = new THREE.Shape(); sr(ap, lw - 2 * t - 0.004, lh - t - 0.004, 0.02); const ag = new THREE.ShapeGeometry(ap, 24); ag.translate(0, bh + t * 0.6, cz + 0.047); flow = own(ag, new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0, depthWrite: false })); } // the sheet of air, seen on Play
  }
  const cp = group.userData.canopy = { set: () => {}, dur: 0.8 }; let ang = 0, last = performance.now();
  group.userData.tick = () => { const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000), on = cp.a || 0; last = now; if (rotor) { ang += dt * 40 * on; rotor.rotation.z = -ang; } if (osc) osc.rotation.y = on > 0.01 ? Math.sin(now / 1800) * 0.6 * on : osc.rotation.y * 0.95; if (flow) flow.material.opacity = 0.18 * on * (0.8 + 0.2 * Math.sin(now / 150)); };
  group.userData.ctrlPt = S.style === 'bladeless' ? new V3(0, H * 0.36 + 0.003, cz + Math.min(W, D) * 0.24) : new V3(-0.06, 0.056, cz + Math.min(W, D) * 0.25);
}
/* a hand fan, held up to the face: a small guarded propeller head, or a little bladeless loop, on a round handle with its key and charge lamp */
function hhfanGeo(group, W, D, H) {
  const own = meshIn(group), m = fanMats(), cz = -D / 2, hr = 0.017, hl = Math.min(0.13, H * 0.55);
  own(new THREE.CylinderGeometry(hr, hr * 1.1, hl, 28).translate(0, hl / 2, cz), mats.foam); own(new THREE.CylinderGeometry(hr * 1.1, hr * 1.1, 0.006, 28).translate(0, 0.003, cz), m.dk); own(new THREE.CircleGeometry(0.003, 12).rotateX(-Math.PI / 2).translate(0, 0.0005, cz + 0.008), m.dk); // the handle, its foot and charging port
  own(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 20).rotateX(Math.PI / 2).translate(0, hl * 0.72, cz + hr + 0.001), m.grey); for (let i = 0; i < 3; i++) own(new THREE.CircleGeometry(0.0018, 10).translate(-0.005 + i * 0.005, hl * 0.58, cz + hr + 0.0005), i ? m.dk : m.lit); // the key, three lamps for the speed
  let rotor = null, flow = null;
  if (S.style !== 'bladeless') { const R = Math.min(W / 2, H - hl) * 0.95, g = new THREE.Group(); g.position.set(0, hl + R * 0.92, cz); g.rotation.y = Math.PI; group.add(g); meshIn(g)(new THREE.TorusGeometry(R * 1.02, R * 0.07, 10, 48), mats.foam); meshIn(g)(new THREE.CylinderGeometry(R * 0.32, R * 0.32, R * 0.4, 24).rotateX(Math.PI / 2).translate(0, 0, -R * 0.18), mats.foam); rotor = fanHead(own, g, R, 3, m, new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.4, side: THREE.DoubleSide })); own(new THREE.CylinderGeometry(hr * 0.9, hr, 0.03, 24).translate(0, hl + 0.01, cz), mats.foam); } // the round head on its neck
  else { const lw = W * 0.95, lh = H - hl - 0.005, t = 0.014, sh = new THREE.Shape(); sh.absellipse(0, 0, lw / 2, lh / 2, 0, Math.PI * 2); sh.holes.push(new THREE.Path().absellipse(0, 0, lw / 2 - t, lh / 2 - t, 0, Math.PI * 2, true)); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.026, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 3, curveSegments: 32 }); g.translate(0, hl + lh / 2, cz - 0.013); own(g, mats.foam); const fg = new THREE.CircleGeometry(1, 32).scale(lw / 2 - t, lh / 2 - t, 1).translate(0, hl + lh / 2, cz); flow = own(fg, new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); }
  const cp = group.userData.canopy = { set: () => {}, dur: 0.5 }; let ang = 0, last = performance.now();
  group.userData.tick = () => { const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000), on = cp.a || 0; last = now; if (rotor) { ang += dt * 60 * on; rotor.rotation.z = -ang; } if (flow) flow.material.opacity = 0.2 * on; };
}
const hhfanLay = (W, D, H) => ({ hw: 0.034, hd: 0.034, hc: Math.min(0.13, H * 0.55) * 0.45 });
/* a neckband fan: a soft horseshoe round the back of the neck, resting on the shoulders, its two ends turned up to the face with a grille
   of slots each; made to this person's neck, on the neck's base */
function nfanGeo(group, W, D, H) {
  const own = meshIn(group), m = fanMats(), A = S.A || { neckR: 0.046, H: 1.7 }, rx = A.neckR + 0.036, rz = A.neckR + 0.034, y0 = 0.018, tall = 0.046, thick = 0.026;
  const at = (a) => new V3(Math.sin(a) * rx, y0 + 0.035 * (1 - Math.cos(a)) / 2, Math.cos(a) * rz + 0.006), a0 = deg(52), a1 = deg(308), N = 64, M = 20, pos = [], idx = [];
  const C = [], T = []; for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; C.push(at(a)); T.push(at(a + 0.01).sub(at(a - 0.01)).normalize()); }
  for (let i = 0; i <= N; i++) { const t = T[i], up = new V3(0, 1, 0), n = new V3().crossVectors(t, up).normalize(), u = new V3().crossVectors(n, t).normalize(); for (let j = 0; j < M; j++) { const q = j / M * Math.PI * 2, c = Math.cos(q), sn = Math.sin(q), e = (v) => Math.sign(v) * Math.abs(v) ** 0.7; const p = C[i].clone().addScaledVector(n, e(c) * thick / 2).addScaledVector(u, e(sn) * tall / 2); pos.push(p.x, p.y, p.z); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M; idx.push(a, c, b, b, c, d); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals(); own(bg, Object.assign(mats.foam.clone(), { side: THREE.DoubleSide })); // the band: a flattened oval in section, taller than it is thick, hugging the neck
  const face = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.35 });
  for (const [i, sgn] of [[0, -1], [N, 1]]) { const c = C[i], dir = T[i].clone().multiplyScalar(sgn).setY(0).normalize(), pod = new THREE.Group(); pod.position.copy(c); pod.quaternion.setFromUnitVectors(new V3(0, 0, 1), dir); group.add(pod); const po = meshIn(pod), R = 0.031;
    po(new THREE.CylinderGeometry(R - 0.004, R - 0.004, 0.044, 40).rotateX(Math.PI / 2).translate(0, 0.002, 0.004), mats.foam); po(new THREE.TorusGeometry(R - 0.004, 0.004, 10, 40).translate(0, 0.002, 0.022), mats.foam); po(new THREE.TorusGeometry(R - 0.004, 0.004, 10, 40).translate(0, 0.002, -0.014), mats.foam); po(new THREE.CylinderGeometry(R, R, 0.036, 40).rotateX(Math.PI / 2).translate(0, 0.002, 0.004).scale(0.999, 0.999, 1), mats.foam); // the round fan pod at the end of the band
    po(new THREE.CircleGeometry(R * 0.78, 40).translate(0, 0.002, 0.0262), face); po(new THREE.TorusGeometry(R * 0.79, 0.0012, 6, 40).translate(0, 0.002, 0.026), m.grey); // its flat round face
    { const k = i ? N - 9 : 9, t = T[k], n = new V3().crossVectors(t, new V3(0, 1, 0)).normalize(), inw0 = C[k].clone().setY(0).dot(n) > 0 ? n.clone().negate() : n.clone(); for (const inw of [inw0, inw0.clone().negate()]) { const gr = new THREE.Group(); gr.position.copy(C[k]).addScaledVector(inw, thick / 2 + 0.0008); gr.quaternion.setFromUnitVectors(new V3(0, 0, 1), inw); group.add(gr); const go = meshIn(gr), r1 = tall * 0.42; // the intake grille on the band's inner face behind the pod: slots fanned round a hub
      go(new THREE.CircleGeometry(r1 + 0.002, 32).translate(0, 0, 0.0004), face); go(new THREE.CircleGeometry(r1 * 0.38, 24).translate(0, 0, 0.0009), m.grey); for (let q = 0; q < 20; q++) go(new THREE.PlaneGeometry(0.0024, r1 * 0.5).translate(0, r1 * 0.68, 0.0008).rotateZ(q / 20 * Math.PI * 2), m.dk); } } }
  own(new THREE.CylinderGeometry(0.004, 0.004, 0.003, 16).rotateZ(Math.PI / 2).translate(...C[Math.round(N * 0.22)].clone().add(new V3(0.0135, 0.008, 0)).toArray()), m.grey); own(new THREE.TorusGeometry(0.0045, 0.0006, 6, 20).rotateY(Math.PI / 2).translate(...C[Math.round(N * 0.22)].clone().add(new V3(0.0137, 0.008, 0)).toArray()), m.dk); // the power key on the side of the band
}
/* hand dryers on the washroom wall: the hands-in jet kind (a U-shaped well open at the front and top, air knives along its lips, a drip tray
   at the foot) or the compact warm-air box (a nozzle underneath, the sensor beside it). Play blows */
function hdryGeo(group, W, D, H) {
  const own = meshIn(group), rb = xRB(own), m = fanMats(), dk = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.55 }), air = new THREE.MeshBasicMaterial({ color: 0xcfeeff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  let flow;
  if (S.style !== 'compact') {
    const bd = 0.1, wy0 = H * 0.42, wy1 = H - 0.03; rb(W, H, bd, 0, H / 2, -D + bd / 2, mats.foam, 0.03); // the back, full height
    rb(W, wy0, D - bd + 0.01, 0, wy0 / 2, -(D - bd) / 2 - 0.005, mats.foam, 0.035); // the lower body under the well
    for (const s of [-1, 1]) rb(0.05, wy1 - wy0 + 0.04, D - bd, s * (W / 2 - 0.025), (wy0 + wy1) / 2, -(D - bd) / 2, mats.foam, 0.02); // the side cheeks round the well
    rb(W - 0.1, 0.012, D - bd - 0.01, 0, wy0 + 0.006, -(D - bd) / 2 - 0.005, dk, 0.004); // the well's floor, a drain slot in it
    own(new THREE.PlaneGeometry(W - 0.1, wy1 - wy0).translate(0, (wy0 + wy1) / 2, -D + bd + 0.001), dk); // the well's back
    for (const z of [-D + bd + 0.012, -0.012]) rb(W - 0.12, 0.006, 0.006, 0, wy1 - 0.01, z, dk, 0.002); // the air knives along both lips
    rb(W * 0.9, 0.03, 0.08, 0, 0.015, -0.04 - (D - bd) * 0.4, m.grey, 0.01); // the drip tray clipped in at the foot
    own(new THREE.CircleGeometry(0.006, 16).translate(0.0, wy0 * 0.75, 0.001), m.lit); // the ready lamp
    flow = new THREE.Group(); group.add(flow); for (const z of [-D + bd + 0.02, -0.02]) { const p = new THREE.PlaneGeometry(W - 0.14, wy1 - wy0 - 0.02); p.translate(0, (wy0 + wy1) / 2 - 0.01, z); meshIn(flow)(p, air); }
    group.userData.ctrlPt = new V3(0, (wy0 + wy1) / 2, -(D - bd) / 2);
  } else {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(D * 0.55, 0); sh.quadraticCurveTo(D, H * 0.05, D, H * 0.45); sh.quadraticCurveTo(D, H, D * 0.3, H); sh.lineTo(0, H); sh.lineTo(0, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: W - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 4, curveSegments: 16 }); g.translate(-D, 0, -(W - 0.03) / 2); g.rotateY(-Math.PI / 2); own(g, mats.foam); // the body, its face curving under to the nozzle
    own(new THREE.CylinderGeometry(0.035, 0.03, 0.03, 28).translate(0, -0.01, -D * 0.45), dk); own(new THREE.CircleGeometry(0.026, 24).rotateX(Math.PI / 2).translate(0, -0.0255, -D * 0.45), new THREE.MeshStandardMaterial({ color: 0x0c0c0d })); // the nozzle underneath
    rb(0.04, 0.012, 0.03, 0.07, 0.004, -D * 0.4, new THREE.MeshStandardMaterial({ color: 0x3a1010, roughness: 0.2, transparent: true, opacity: 0.8 }), 0.004); // the sensor window
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) rb(0.004, 0.006, D * 0.5, s * (W / 2 + 0.004), H * 0.35 + i * 0.016, -D * 0.5, dk, 0.002); // intake slots on each side
    own(new THREE.CircleGeometry(0.005, 16).translate(0, H * 0.75, 0.001), m.lit);
    flow = new THREE.Group(); group.add(flow); meshIn(flow)(new THREE.CylinderGeometry(0.03, 0.09, 0.3, 24, 1, true).translate(0, -0.18, -D * 0.45), air);
    group.userData.ctrlPt = new V3(0, -0.12, -D * 0.45);
  }
  const cp = group.userData.canopy = { set: (e) => { flow.children.forEach((c) => (c.material.opacity = 0.22 * e)); }, dur: 0.5 };
}
NEWK.add('efan'); NEWK.add('hhfan'); NEWK.add('nfan'); NEWK.add('hdry');
Object.assign(NEWGEO, { efan: efanGeo, hhfan: hhfanGeo, nfan: nfanGeo, hdry: hdryGeo });
GRIP_LAYS.hhfan = hhfanLay;
/* desk microphones for streaming and games: a front-address USB mic in a U yoke on a round base (a foam cover, two knobs, a light ring round its foot),
   a tall capsule mic on a sculpted arched stand (a grille dome, a knob each side), or a gooseneck mic on a weighted oval base (a foam ball at the tip, a lit ring at the neck's foot) */
function deskmicGeo(group, W, D, H) {
  const own = meshIn(group), rb = xRB(own), cz = -D / 2, blk = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.5, metalness: 0.2 }), foam = new THREE.MeshStandardMaterial({ color: 0x6d6f73, roughness: 1 }), grille = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.45, metalness: 0.7 }), rgb = new THREE.MeshStandardMaterial({ color: 0xff4fa0, emissive: 0xc040ff, emissiveIntensity: 0.9, roughness: 0.3 }), red = new THREE.MeshStandardMaterial({ color: 0xd8262a, emissive: 0x9a1010, emissiveIntensity: 0.6, roughness: 0.3 });
  const st = S.style || 'yoke';
  if (st === 'yoke') {
    const br = Math.min(W, D) / 2; own(new THREE.CylinderGeometry(br, br + 0.002, 0.014, 48).translate(0, 0.007, cz), mats.foam); own(new THREE.CylinderGeometry(br - 0.004, br - 0.004, 0.002, 48).translate(0, 0.0005, cz), blk); // the round weighted base
    own(new THREE.CylinderGeometry(0.013, 0.015, 0.012, 24).translate(0, 0.02, cz), blk); own(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 20).translate(0, 0.055, cz), blk); // the collar and the stem
    const py = H - 0.105, ax = 0.045; rb(ax * 2 + 0.012, 0.008, 0.024, 0, 0.088, cz, blk, 0.004); for (const s of [-1, 1]) { const arm = new THREE.Shape(); own(new RoundedBoxGeometry(0.008, py - 0.088 + 0.012, 0.024, 2, 0.003).translate(s * (ax + 0.002), (py + 0.088) / 2, cz), blk); own(new THREE.CylinderGeometry(0.014, 0.014, 0.014, 24).rotateZ(Math.PI / 2).translate(s * (ax + 0.013), py, cz), mats.foam); } // the U yoke, its two tension knobs
    const m = new THREE.Group(); m.position.set(0, py, cz); m.rotation.x = 0.18; group.add(m); const mo = meshIn(m), bw = 0.072, bh = 0.13, bd = 0.062;
    mo(new RoundedBoxGeometry(bw, bh, bd, 4, 0.016).translate(0, -0.015, 0), mats.foam); // the body
    mo(new RoundedBoxGeometry(bw + 0.006, 0.012, bd + 0.006, 3, 0.005).translate(0, -0.015 - bh / 2 + 0.006, 0), rgb); mo(new RoundedBoxGeometry(bw - 0.006, 0.004, bd - 0.006, 2, 0.002).translate(0, -0.015 - bh / 2 - 0.001, 0), blk); // the light ring round its foot, the black underside with its ports
    mo(new RoundedBoxGeometry(bw + 0.008, 0.1, bd + 0.008, 5, 0.03).translate(0, -0.015 + bh / 2 + 0.035, 0), foam); // the foam cover over the capsule
    for (const [y, r] of [[0.0, 0.009], [-0.035, 0.009]]) { mo(new THREE.CylinderGeometry(r, r, 0.009, 24).rotateX(Math.PI / 2).translate(0, y, bd / 2 + 0.004), mats.foam); mo(new THREE.BoxGeometry(0.0015, 0.006, 0.001).translate(0, y + 0.004, bd / 2 + 0.0088), blk); } mo(new THREE.CylinderGeometry(0.008, 0.008, 0.001, 24).rotateX(Math.PI / 2).translate(0, 0.032, bd / 2 + 0.0006), new THREE.MeshStandardMaterial({ color: 0xe9e9e9, roughness: 0.3 })); // the gain and headphone knobs, the mute pad over them
  } else if (st === 'capsule') {
    const bw = W, bd = D * 0.75; { const sh = new THREE.Shape(); sh.absellipse(0, 0, bw / 2, bd / 2, 0, Math.PI * 2); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 40 }); g.rotateX(Math.PI / 2).translate(0, 0.014, cz + D * 0.08); own(g, mats.foam); } // the oval base
    const arch = [new V3(0, 0.014, cz + D * 0.08 - bd * 0.25), new V3(0, 0.035, cz - D * 0.22), new V3(0, 0.06, cz - D * 0.26), new V3(0, 0.075, cz - D * 0.12), new V3(0, 0.078, cz)]; for (const s of [-1, 1]) own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arch.map((p) => p.clone().setX(s * 0.03))), 30, 0.008, 10), mats.foam); // the arched stand, two legs swept up from the back of the base
    own(new RoundedBoxGeometry(0.1, 0.012, 0.03, 2, 0.005).translate(0, 0.08, cz), mats.foam); for (const s of [-1, 1]) { own(new RoundedBoxGeometry(0.009, 0.075, 0.026, 2, 0.004).translate(s * 0.0485, 0.115, cz), mats.foam); own(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 24).rotateZ(Math.PI / 2).translate(s * 0.0575, 0.14, cz), blk); } // the yoke and its two big thumb knobs
    const r = 0.04, b0 = 0.092, b1 = H - r, bl = b1 - b0, by = b0 + bl * 0.42; own(new THREE.CylinderGeometry(r, r * 0.9, bl, 40).translate(0, b0 + bl / 2, cz), mats.foam); own(new THREE.CylinderGeometry(r * 1.005, r * 1.005, bl * 0.42, 40, 1, true).translate(0, b1 - bl * 0.21, cz), grille); own(new THREE.SphereGeometry(r * 1.005, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, b1, cz), grille); // the body, its grille round the capsule and the dome on top
    for (let k = 0; k < 14; k++) own(new THREE.TorusGeometry(r * 1.01, 0.0007, 4, 40).rotateX(Math.PI / 2).translate(0, b1 - bl * 0.42 + k * bl * 0.03, cz), blk); // its mesh lines
    rb(0.024, 0.03, 0.004, 0, by - 0.01, cz + r - 0.001, new THREE.MeshStandardMaterial({ color: 0x58c4ff, emissive: 0x2288cc, emissiveIntensity: 0.6 }), 0.003); own(new THREE.CylinderGeometry(0.009, 0.009, 0.008, 24).rotateX(Math.PI / 2).translate(0, by - 0.045, cz + r + 0.002), blk); // a small screen on the front, the knob under it
  } else {
    const bw = Math.min(W, 0.13), bd = Math.min(D, 0.15); rb(bw, 0.035, bd, 0, 0.0175, cz + D / 2 - bd / 2, mats.foam, 0.016); rb(bw * 0.4, 0.004, bd * 0.3, 0, 0.036, cz + D / 2 - bd * 0.28, blk, 0.003); for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 20).translate(s * 0.013, 0.04, cz + D / 2 - bd * 0.3), blk); own(new THREE.CylinderGeometry(0.009, 0.009, 0.003, 24).translate(0, 0.036, cz + D / 2 - 0.018), blk); // the weighted base: its panel with two knobs, the power key
    const nz = cz + D / 2 - bd * 0.68; own(new THREE.CylinderGeometry(0.013, 0.013, 0.006, 28).translate(0, 0.038, nz), red); own(new THREE.CylinderGeometry(0.009, 0.011, 0.04, 20).translate(0, 0.058, nz), blk); // the lit ring at its foot, the collar
    const top = H - 0.025, pts = [new V3(0, 0.075, nz), new V3(0, top * 0.55, nz - 0.02), new V3(0, top * 0.88, nz - 0.005), new V3(0, top, nz + 0.05), new V3(0, top - 0.015, nz + 0.1)]; const c = new THREE.CatmullRomCurve3(pts); own(new THREE.TubeGeometry(c, 60, 0.005, 10), blk); // the gooseneck
    const tip = c.getPoint(1), tg = c.getTangent(1); own(new THREE.CylinderGeometry(0.008, 0.006, 0.008, 16).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), tg)).translate(...tip.toArray()), red); own(new THREE.SphereGeometry(0.02, 24, 16).scale(1, 1.25, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), tg)).translate(...tip.clone().addScaledVector(tg, 0.024).toArray()), foam); // its red tip ring, the foam ball
  }
}
NEWK.add('deskmic'); NEWGEO.deskmic = deskmicGeo;
/* a body dryer: a square step you stand on after the shower, warm air blown up from a grille in its top round the feet, a lit display and touch keys
   at its front edge, rubber feet; Play blows (a column of air up round the person) */
function bdryGeo(group, W, D, H) {
  const own = meshIn(group), rb = xRB(own), cz = -D / 2, dk = new THREE.MeshStandardMaterial({ color: 0x2b2c2f, roughness: 0.5 }), gr = new THREE.MeshStandardMaterial({ color: 0x9a9da2, roughness: 0.35, metalness: 0.6 }), m = fanMats();
  rb(W, H - 0.012, D, 0, (H - 0.012) / 2 + 0.012, cz, mats.foam, 0.04); for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.018, 0.02, 0.012, 20).translate(sx * (W / 2 - 0.05), 0.006, cz + sz * (D / 2 - 0.05)), dk); // the body, its rubber feet
  const gw = W - 0.09, gd = D - 0.16; rb(gw, 0.006, gd, 0, H - 0.001, cz - 0.03, dk, 0.02); // the top's grille well
  for (let i = 0; i < 24; i++) rb(0.007, 0.004, gd - 0.03, -gw / 2 + 0.03 + i * (gw - 0.06) / 23, H + 0.003, cz - 0.03, gr, 0.002); // its bars, the feet on them
  for (const sx of [-1, 1]) rb(0.1, 0.002, 0.22, sx * 0.09, H + 0.0055, cz - 0.03, new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 0.9 }), 0.03); // the foot marks on the grille
  rb(0.12, 0.002, 0.03, 0, H + 0.0005, cz + D / 2 - 0.045, new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.2 }), 0.006); own(new THREE.PlaneGeometry(0.05, 0.014).rotateX(-Math.PI / 2).translate(0, H + 0.0018, cz + D / 2 - 0.045), m.lit); for (const sx of [-1, 1]) own(new THREE.CircleGeometry(0.008, 20).rotateX(-Math.PI / 2).translate(sx * 0.1, H + 0.001, cz + D / 2 - 0.045), m.grey); // the display and touch keys at the front edge
  const air = new THREE.MeshBasicMaterial({ color: 0xffd9b0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), flow = own(new THREE.CylinderGeometry(gw * 0.42, gw * 0.5, 1.2, 32, 1, true).translate(0, H + 0.6, cz - 0.03), air);
  group.userData.standOn = { y: H + 0.006, z: cz - 0.03 };
  group.userData.canopy = { set: (e) => { air.opacity = 0.12 * e; }, dur: 0.6 };
}
/* a portable power station: a boxy case with a carry handle arched over its top, a front panel of outlets (AC, USB-A and C, car socket) round a small screen,
   vent grilles in its ends, rubber feet */
function pstationGeo(group, W, D, H) {
  const own = meshIn(group), rb = xRB(own), cz = -D / 2, dk = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.55 }), blk = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.4 }), m = fanMats(), bh = H * 0.78;
  rb(W, bh, D, 0, bh / 2, cz, dk, 0.025); // the case
  for (const s of [-1, 1]) { rb(0.012, bh * 0.82, D * 0.8, s * (W / 2 + 0.002), bh / 2, cz, mats.foam, 0.006); for (let i = 0; i < 9; i++) rb(0.004, bh * 0.66, 0.006, s * (W / 2 + 0.008), bh / 2, cz - D * 0.32 + i * D * 0.08, blk, 0.002); } // the side panels in the product colour with their vent slots
  rb(W * 0.9, bh * 0.75, 0.006, 0, bh * 0.52, cz + D / 2 + 0.001, new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.4 }), 0.012); // the front panel
  rb(0.06, 0.035, 0.003, 0, bh * 0.72, cz + D / 2 + 0.005, new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.15 }), 0.004); own(new THREE.PlaneGeometry(0.03, 0.012).translate(0, bh * 0.72, cz + D / 2 + 0.0068), m.lit); // the screen
  for (const s of [-1, 1]) { rb(0.05, 0.03, 0.004, s * W * 0.3, bh * 0.72, cz + D / 2 + 0.005, blk, 0.005); for (const k of [0, 1]) rb(0.03, 0.03, 0.004, s * W * 0.18 + s * k * W * 0.2, bh * 0.38, cz + D / 2 + 0.005, blk, 0.004); } // USB-A and C, the AC outlets
  for (const k of [0, 1, 2]) { own(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 16).rotateX(Math.PI / 2).translate(-W * 0.35 + k * 0.03, bh * 0.2, cz + D / 2 + 0.005), m.grey); } own(new THREE.CylinderGeometry(0.012, 0.012, 0.005, 24).rotateX(Math.PI / 2).translate(W * 0.33, bh * 0.2, cz + D / 2 + 0.005), blk); // the keys, the car socket
  const hw = W * 0.82, hy = H - 0.02; for (const s of [-1, 1]) rb(0.03, H - bh + 0.01, 0.06, s * hw / 2, bh + (H - bh) / 2 - 0.01, cz, mats.foam, 0.01); rb(hw + 0.03, 0.03, 0.06, 0, hy + 0.005, cz, mats.foam, 0.012); rb(hw * 0.6, 0.012, 0.045, 0, hy - 0.013, cz, blk, 0.005); // the carry handle and its grip
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.012, 0.014, 0.006, 16).translate(sx * (W / 2 - 0.03), -0.002, cz + sz * (D / 2 - 0.03)), blk);
}
/* plug adapters: a universal travel adapter (a cube with a socket that takes every plug, USB ports, and sliders that push out US, UK or EU pins),
   a small black 220 V round-pin to flat-pin adapter, or a white Schuko adapter (a round body, two round pins, earth clips) */
function travadpGeo(group, W, D, H) {
  const own = meshIn(group), rb = xRB(own), cz = -D / 2, blk = new THREE.MeshStandardMaterial({ color: 0x0f0f10, roughness: 0.4 }), steel = new THREE.MeshStandardMaterial({ color: 0xd6d9dc, metalness: 0.95, roughness: 0.2 }), st = S.style || 'uni';
  if (st === 'uni') {
    rb(W, H, D, 0, H / 2, cz, mats.foam, 0.008); const fz = cz + D / 2 + 0.0005; // the cube
    { const sh = new THREE.Shape(); sh.moveTo(-0.004, 0); sh.lineTo(0.004, 0); sh.lineTo(0.004, 0.012); sh.lineTo(-0.004, 0.012); const pts = [[-0.009, 0.01, 0.003, 0.012], [0.009, 0.01, 0.003, 0.012], [0, -0.006, 0.006, 0.006]]; for (const [x, y, w, h] of pts) rb(w, h, 0.002, x, H * 0.55 + y, fz, blk, 0.001); own(new THREE.CircleGeometry(0.0025, 16).translate(-0.009, H * 0.55 - 0.004, fz + 0.001), blk); own(new THREE.CircleGeometry(0.0025, 16).translate(0.009, H * 0.55 - 0.004, fz + 0.001), blk); } // the universal socket's slots and holes
    for (let i = 0; i < 4; i++) rb(0.0085, 0.004, 0.002, -W / 2 + 0.012 + i * 0.012, H * 0.14, fz, i < 2 ? blk : new THREE.MeshStandardMaterial({ color: 0x1c6ef0 }), 0.0008); // USB-A and C along the foot
    for (let k = 0; k < 3; k++) { rb(0.0025, 0.002, D * 0.75, W / 2 + 0.0005, H * (0.3 + k * 0.22), cz, blk, 0.001); rb(0.008, 0.009, 0.012, W / 2 + 0.003, H * (0.3 + k * 0.22), cz - D * 0.2 + k * 0.012, new THREE.MeshStandardMaterial({ color: 0x3b3c3f, roughness: 0.5 }), 0.003); } // the three slider tracks and their slides on the side
    for (const s of [-1, 1]) rb(0.0016, 0.006, 0.016, s * 0.006, H * 0.55, cz - D / 2 - 0.008, steel, 0.0005); // the US pins pushed out the back
  } else if (st === 'kr') { // the small pig-nose: an oval body with two round holes in its face, flat pins out the back
    const sh = new THREE.Shape(); sh.absellipse(0, 0, W / 2, H / 2, 0, Math.PI * 2); const g = new THREE.ExtrudeGeometry(sh, { depth: D * 0.7, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 32 }); g.translate(0, H / 2, cz - D * 0.35 + 0.002 - 0.006); own(g, mats.foam);
    for (const s of [-1, 1]) own(new THREE.CircleGeometry(0.0024, 20).translate(s * 0.0095, H / 2, cz + D * 0.35 + 0.0005 - 0.004 + 0.002), blk); for (let i = 0; i < 4; i++) rb(W * 0.4, 0.0008, 0.0005, 0, H * 0.75 + i * 0.002, cz + D * 0.35 - 0.0015, blk, 0.0002); // the two round holes, the ribs over them
    for (const s of [-1, 1]) rb(0.0015, 0.006, 0.016, s * 0.0063, H / 2, cz - D * 0.35 - 0.012, steel, 0.0005); // the flat pins
  } else { // the Schuko adapter: a white square body round a universal socket, a round plug back with two round pins and earth clips
    rb(W, H, D * 0.55, 0, H / 2, cz + D * 0.2, mats.foam, 0.008); own(new THREE.CylinderGeometry(H * 0.42, H * 0.42, D * 0.4, 40).rotateX(Math.PI / 2).translate(0, H / 2, cz - D * 0.2), mats.foam); const fz = cz + D * 0.475 + 0.0005;
    for (const [x, y, w, h] of [[-0.012, 0, 0.004, 0.011], [0.012, 0, 0.004, 0.011], [0, 0.008, 0.004, 0.004], [0, -0.008, 0.004, 0.006]]) rb(w, h, 0.002, x, H / 2 + y, fz, blk, 0.0012); // its socket face
    for (const s of [-1, 1]) { own(new THREE.CylinderGeometry(0.0024, 0.0024, 0.019, 16).rotateX(Math.PI / 2).translate(s * 0.0095, H / 2, cz - D * 0.4 - 0.009), steel); rb(0.006, 0.003, 0.014, 0, H / 2 + s * H * 0.42, cz - D * 0.25, steel, 0.001); } // the round pins, the earth clips
  }
}
/* a USB-C hub: a slim aluminium bar with ports down its sides (USB-A, C, HDMI, card slots), a status light, a short braided cable to a C plug */
function usbhubGeo(group, W, D, H) {
  const own = meshIn(group), rb = xRB(own), cz = -D / 2, blk = new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: 0.45 }), alu = new THREE.MeshStandardMaterial({ color: 0x8e9297, metalness: 0.75, roughness: 0.35 }), big = S.style === 'big';
  const bw = W * 0.62, bx = W / 2 - bw / 2; rb(bw, H, D * 0.62, bx, H / 2, cz + D * 0.12, mats.foam, Math.min(0.005, H / 2.2)); rb(0.006, H * 0.9, D * 0.6, bx - bw / 2 + 0.002, H / 2, cz + D * 0.12, blk, 0.002); rb(0.006, H * 0.9, D * 0.6, bx + bw / 2 - 0.002, H / 2, cz + D * 0.12, blk, 0.002); // the bar and its black end caps
  const fz = cz + D * 0.12 + D * 0.31 + 0.0004, n = big ? 6 : 4; for (let i = 0; i < n; i++) { const x = bx - bw / 2 + 0.018 + i * (bw - 0.036) / (n - 1), kind = i < 2 ? 'a' : i === n - 1 ? 'sd' : 'c'; rb(kind === 'a' ? 0.013 : kind === 'sd' ? 0.016 : 0.009, kind === 'a' ? 0.0055 : 0.0025, 0.002, x, H / 2, fz, blk, 0.0008); } // the ports along its front
  rb(0.015, 0.006, 0.002, bx + bw / 2 - 0.02, H / 2, cz + D * 0.12 - D * 0.31 - 0.0004, blk, 0.001); own(new THREE.CircleGeometry(0.0012, 12).rotateX(-Math.PI / 2).translate(bx - bw / 2 + 0.014, H + 0.0003, cz + D * 0.3), new THREE.MeshBasicMaterial({ color: 0x55c3ff })); // HDMI behind, the status light
  const c0 = new V3(bx - bw / 2 - 0.004, H / 2, cz + D * 0.12), pts = [c0, new V3(c0.x - 0.03, H / 2, c0.z - 0.005), new V3(-W / 2 + 0.03, H / 2, cz + D * 0.05), new V3(-W / 2 + 0.02, H / 2, cz - D * 0.3), new V3(-W / 2 + 0.035, H / 2, cz - D * 0.45)]; own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0028, 10), blk); // the braided cable
  const pe = pts[4]; rb(0.012, 0.008, 0.022, pe.x + 0.002, H / 2, pe.z - 0.004, alu, 0.003); rb(0.0085, 0.0028, 0.008, pe.x + 0.002, H / 2, pe.z - 0.018, alu, 0.0012); // its C plug
}
NEWK.add('bdry'); NEWK.add('pstation'); NEWK.add('travadp'); NEWK.add('usbhub');
Object.assign(NEWGEO, { bdry: bdryGeo, pstation: pstationGeo, travadp: travadpGeo, usbhub: usbhubGeo });
