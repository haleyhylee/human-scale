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
  const own = meshIn(group), m = fanMats(), A = S.A || { neckR: 0.046, H: 1.7 }, rx = A.neckR + 0.072, rz = A.neckR + 0.062, y0 = -0.012;
  const at = (a) => new V3(Math.sin(a) * rx, y0 + 0.05 * (-Math.cos(a) + 1) / 2, Math.cos(a) * rz + 0.004), a0 = deg(60), a1 = deg(300), pts = []; for (let i = 0; i <= 40; i++) pts.push(at(a0 + (a1 - a0) * i / 40));
  const crv = new THREE.CatmullRomCurve3(pts), tg = new THREE.TubeGeometry(crv, 80, 0.019, 14), p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const v = new V3(p.getX(i), p.getY(i), p.getZ(i)); } own(tg, mats.foam); // the band
  for (const a of [a0, a1]) { const c = at(a), dir = crv.getTangent(a === a0 ? 0 : 1).multiplyScalar(a === a0 ? -1 : 1), up = new V3(0, 1, 0.35).normalize(); const pod = new THREE.Group(); pod.position.copy(c); pod.quaternion.setFromUnitVectors(new V3(0, 0, 1), dir.clone().add(new V3(0, -0.5, 0)).normalize()); group.add(pod); const po = meshIn(pod); po(new THREE.SphereGeometry(0.021, 24, 16).scale(1.05, 0.85, 1.05).translate(0, 0.0, 0.0), mats.foam);
    const gr = new THREE.Group(); gr.position.copy(c).add(new V3(0, 0.0205, 0.004)); gr.quaternion.setFromUnitVectors(new V3(0, 0, 1), up); group.add(gr); const go = meshIn(gr); go(new THREE.CircleGeometry(0.014, 24), m.dk); for (let k = 0; k < 5; k++) go(new THREE.PlaneGeometry(0.02, 0.0018).translate(0, -0.01 + k * 0.005, 0.0008), m.grey); } // the end pods and their outlet grilles, looking up at the chin
  own(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 16).rotateX(Math.PI / 2).translate(...at(deg(80)).add(new V3(0.016, 0.006, 0)).toArray()), m.grey); // the key on the right arm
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
