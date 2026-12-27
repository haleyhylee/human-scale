/* ---------- batch H: desk things, phones, boards and screens, display furniture, speakers, wall things, flowers ---------- */
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const TEXC = {}; const texOnce = (k, w, h, draw) => TEXC[k] || (TEXC[k] = canvasTex(w, h, draw));
const glossDark = () => new THREE.MeshPhysicalMaterial({ color: 0x18191b, roughness: 0.25, clearcoat: 0.6 });
const brass = () => new THREE.MeshStandardMaterial({ color: 0xc8a050, roughness: 0.3, metalness: 0.9 });
const MAG_COLS = [0xd94f3d, 0x2f6db5, 0xf2c14e, 0x3a9d6b, 0x8e5bb5, 0xf08a5d, 0x1f2a44, 0xe9e4d8];
function magazine(own, w, h, t, i) { const m = new THREE.MeshStandardMaterial({ color: MAG_COLS[i % MAG_COLS.length], roughness: 0.55 }); return own(new THREE.BoxGeometry(w, h, t), [mats.paper, mats.paper, mats.paper, mats.paper, m, mats.paper]); } // a magazine: its cover on the +z face

/* a pen holder: a cup, round or square, a few pens and pencils standing in it */
function penholdGeo(group, W, D, H) {
  const own = meshIn(group), sq = (S.style || 'round') === 'square', cz = -D / 2, t = 0.003, inner = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.8 });
  if (sq) { own(new RoundedBoxGeometry(W, 0.006, D, 2, 0.002).translate(0, 0.003, cz), mats.foam); for (const s of [-1, 1]) { own(new RoundedBoxGeometry(W, H, t, 2, 0.0012).translate(0, H / 2, cz + s * (D / 2 - t / 2)), mats.foam); own(new RoundedBoxGeometry(t, H, D - 2 * t, 2, 0.0012).translate(s * (W / 2 - t / 2), H / 2, cz), mats.foam); } }
  else { const R = W / 2; own(new THREE.LatheGeometry([new THREE.Vector2(0.0001, 0), new THREE.Vector2(R, 0), new THREE.Vector2(R, H), new THREE.Vector2(R - t, H), new THREE.Vector2(R - t, 0.006), new THREE.Vector2(0.0001, 0.006)], 48).translate(0, 0, cz), mats.foam); }
  own((sq ? new THREE.BoxGeometry(W - 2 * t - 0.001, 0.001, D - 2 * t - 0.001) : new THREE.CylinderGeometry(W / 2 - t - 0.0005, W / 2 - t - 0.0005, 0.001, 40)).translate(0, 0.0065, cz), inner);
  const pens = [[-0.4, -0.3, 0.13, 0x1f2a44, 0.006], [0.35, -0.25, 0.14, 0xd94f3d, 0.0055], [-0.1, 0.35, 0.155, 0xf2c14e, 0.0045], [0.3, 0.3, 0.12, 0x2f6db5, 0.0055], [0, -0.05, 0.15, 0x2a2b2e, 0.005]]; // x, z (fraction of the half-width), length, colour, radius
  const room = Math.min(W, D) / 2 - t - 0.008;
  for (const [fx, fz, L, col, r] of pens) { const b = new V3(fx * room * 0.4, 0.0072, cz + fz * room * 0.4), tip = new V3(fx * room * 0.95, 0.007 + L * 0.97, cz + fz * room * 0.95); own(cylAt(b, tip, r, r, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })); own(new THREE.ConeGeometry(r, r * 2.4, 12).translate(0, r * 1.2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), tip.clone().sub(b).normalize())).translate(tip.x, tip.y, tip.z), mats.frame); }
}
DETAIL.penhold = [MAT_ROW];

/* a business-card holder: a low block with a slot cut on a slant, a stack of cards leaning back in it */
/* a seven-day pill organizer: a clear-lidded tray of seven compartments in a row, each lid tinted and lettered by its day, a few tablets inside */
function pillboxGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, n = 7, cw = W / n, base = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.4 }), { color: mats.foam.color }), wall = 0.0015;
  own(new RoundedBoxGeometry(W, H * 0.7, D, 2, 0.003).translate(0, H * 0.35, cz), base); // the tray
  const cols = [0xe85d5d, 0xf2a03d, 0xf2d43d, 0x6cc070, 0x4fa3e0, 0x6c6fd8, 0xb46cd8];
  for (let i = 0; i < n; i++) { const x = -W / 2 + cw * (i + 0.5); own(new RoundedBoxGeometry(cw - wall * 2, H * 0.3, D - 0.004, 2, 0.002).translate(x, H * 0.85 - 0.0005, cz), new THREE.MeshPhysicalMaterial({ color: cols[i], roughness: 0.2, transmission: 0.5, thickness: 0.002, transparent: true, opacity: 0.8 })); // the day's lid
    own(new THREE.SphereGeometry(0.0035, 10, 8).scale(1, 0.5, 1).translate(x - 0.003, H * 0.7 + 0.001, cz + 0.004), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })); } // a tablet in it
}
DETAIL.pillbox = [];
NEWK.add('pillbox'); NEWGEO.pillbox = pillboxGeo;
function cardholdGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, bh = Math.min(0.02, H * 0.4), lean = deg(16), cw = Math.min(0.09, W - 0.008), ch = 0.05;
  own(new RoundedBoxGeometry(W, bh, D, 3, 0.004).translate(0, bh / 2, cz), mats.foam);
  const g = new THREE.Group(); g.position.set(0, bh - 0.008, cz + 0.004); g.rotation.x = -lean; group.add(g); const gm = meshIn(g);
  for (let i = 0; i < 6; i++) gm(new THREE.BoxGeometry(cw, ch, 0.0004).translate(0, ch / 2, -i * 0.0006), mats.paper);
  gm(new THREE.PlaneGeometry(cw * 0.6, 0.006).translate(-cw * 0.12, ch * 0.62, 0.0004), new THREE.MeshStandardMaterial({ color: 0x2a2b2e })); gm(new THREE.PlaneGeometry(cw * 0.4, 0.003).translate(-cw * 0.22, ch * 0.45, 0.0004), new THREE.MeshStandardMaterial({ color: 0x8a8c90 }));
}
DETAIL.cardhold = [MAT_ROW];

/* a desk nameplate: a weighted bar, a plate leaning back in its groove, the name printed on it */
function nameplateGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, bh = Math.min(0.022, H * 0.32), ph = H - bh * 0.4, lean = deg(12);
  own(new RoundedBoxGeometry(W, bh, D, 3, 0.005).translate(0, bh / 2, cz), mats.foam);
  const tex = texOnce('nameplate', 512, 128, (x, w, h) => { x.fillStyle = '#fafaf7'; x.fillRect(0, 0, w, h); x.fillStyle = '#26272a'; x.textAlign = 'center'; x.font = '700 54px sans-serif'; x.fillText('홍 길 동', w / 2, 66); x.font = '400 24px sans-serif'; x.fillStyle = '#6a6c70'; x.fillText('PRODUCT DESIGNER', w / 2, 104); });
  const g = new THREE.Group(); g.position.set(0, bh * 0.55, cz + 0.004); g.rotation.x = -lean; group.add(g);
  meshIn(g)(new THREE.BoxGeometry(W * 0.94, ph / Math.cos(lean), 0.003).translate(0, ph / Math.cos(lean) / 2, 0), [mats.trim, mats.trim, mats.trim, mats.trim, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), mats.trim]);
}
DETAIL.nameplate = [MAT_ROW];

/* a desk calculator: a wedge, thicker at the back, a display along its top, the keys in five rows */
function calcGeo(group, W, D, H) {
  const own = meshIn(group), h0 = H * 0.45;
  own(profX([[0, 0], [0, h0], [-D, H], [-D, 0]], W), mats.foam);
  const sl = Math.atan2(H - h0, D), n = new V3(0, Math.cos(sl), Math.sin(sl)), at = (u, x, up = 0) => new V3(x, h0 + (H - h0) * u, -D * u).addScaledVector(n, up); // a point on the sloped face, u from the front
  const q = new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), -sl), dk = new THREE.MeshStandardMaterial({ color: 0x3a3d3a, roughness: 0.3 }), lcd = texOnce('calcLcd', 256, 64, (x, w, h) => { x.fillStyle = '#b9c4ad'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b2f29'; x.font = '600 46px monospace'; x.textAlign = 'right'; x.fillText('1234.5', w - 12, 50); });
  const dp = at(0.84, 0, 0.0008); own(new THREE.PlaneGeometry(W * 0.78, D * 0.17).rotateX(-Math.PI / 2).applyQuaternion(q).translate(dp.x, dp.y, dp.z), new THREE.MeshStandardMaterial({ map: lcd, roughness: 0.4 })); // the display
  const kw = (W * 0.84) / 4, kd = (D * 0.62) / 5, keyM = [mats.trim, dk]; let ctr = null;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const p = at(0.08 + (r + 0.5) * 0.62 / 5, -W * 0.42 + (c + 0.5) * kw, 0.003); own(new RoundedBoxGeometry(kw * 0.8, 0.006, kd * 0.72, 2, 0.002).applyQuaternion(q).translate(p.x, p.y, p.z), c === 3 ? keyM[1] : keyM[0]); if (r === 2 && c === 1) ctr = at(0.08 + 2.5 * 0.62 / 5, p.x, 0.006); }
  group.userData.ctrlPt = ctr;
}
DETAIL.calc = [];
/* an upper-arm blood pressure monitor on the table: a sloped unit with a big LCD (systolic, diastolic, pulse) and a start button, its cuff lying beside it on a tube */
function bpmGeo(group, W, D, H) {
  const own = meshIn(group), uw = W * 0.6, h0 = H * 0.5, ux = -W / 2 + uw / 2, dk = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.5 });
  own(profX([[0, 0], [0, h0], [-D * 0.85, H], [-D * 0.85, 0]], uw).translate(ux, 0, 0), new THREE.MeshStandardMaterial({ color: 0xf3f3f1, roughness: 0.45 })); // the white unit
  const sl = Math.atan2(H - h0, D * 0.85), n = new V3(0, Math.cos(sl), Math.sin(sl)), q = new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), -sl), at = (u, x, up = 0) => new V3(ux + x, h0 + (H - h0) * u, -D * 0.85 * u).addScaledVector(n, up);
  const lcd = texOnce('bpmLcd', 256, 256, (x, w, h) => { x.fillStyle = '#c9d3c2'; x.fillRect(0, 0, w, h); x.fillStyle = '#23271f'; x.textAlign = 'right'; x.font = '700 92px sans-serif'; x.fillText('120', w - 22, 92); x.fillText('80', w - 22, 182); x.font = '600 44px sans-serif'; x.fillText('72', w - 22, 244); x.textAlign = 'left'; x.font = '600 22px sans-serif'; x.fillText('SYS', 14, 40); x.fillText('mmHg', 14, 66); x.fillText('DIA', 14, 130); x.fillText('PULSE', 14, 222); x.fillStyle = '#c0392b'; x.beginPath(); x.arc(40, 172, 9, 0, Math.PI * 2); x.fill(); });
  const dp = at(0.62, 0, 0.0008); own(new THREE.PlaneGeometry(uw * 0.72, D * 0.85 * 0.5).rotateX(-Math.PI / 2).applyQuaternion(q).translate(dp.x, dp.y, dp.z), new THREE.MeshStandardMaterial({ map: lcd, roughness: 0.35 })); // the display
  own(new RoundedBoxGeometry(uw * 0.84, 0.002, D * 0.85 * 0.62, 2, 0.001).applyQuaternion(q).translate(dp.x, dp.y - 0.0006, dp.z), dk); // its dark frame
  const bp = at(0.16, 0, 0.002); own(new THREE.CylinderGeometry(0.011, 0.011, 0.005, 28).applyQuaternion(q).translate(bp.x, bp.y, bp.z), mats.foam); group.userData.ctrlPt = at(0.16, 0, 0.0045); // the start button
  for (const sx of [-1, 1]) { const p = at(0.16, sx * uw * 0.3, 0.0015); own(new RoundedBoxGeometry(0.012, 0.004, 0.007, 2, 0.0015).applyQuaternion(q).translate(p.x, p.y, p.z), dk); } // memory and set buttons
  const cw = W - uw - 0.01, cx = W / 2 - cw / 2, cl = D * 0.9; // the cuff, rolled flat beside it
  own(new RoundedBoxGeometry(cw, 0.018, cl, 4, 0.008).translate(cx, 0.009, -D / 2), new THREE.MeshStandardMaterial({ color: 0x3c4a5a, roughness: 0.9 }));
  own(new THREE.PlaneGeometry(cw * 0.7, cl * 0.25).rotateX(-Math.PI / 2).translate(cx, 0.0185, -D / 2 + cl * 0.25), new THREE.MeshStandardMaterial({ color: 0xd8dde3, roughness: 0.8 })); // the artery marker strip
  const tube = new THREE.CatmullRomCurve3([new V3(cx - cw * 0.2, 0.012, -D / 2 - cl * 0.35), new V3(cx - cw * 0.6, 0.006, -D * 0.92), new V3(ux + uw / 2 - 0.004, H * 0.35, -D * 0.6)]); own(new THREE.TubeGeometry(tube, 30, 0.0028, 8), new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.6 })); // the air tube into the unit's side
}
DETAIL.bpm = [];
NEWK.add('bpm'); NEWGEO.bpm = bpmGeo;
/* a blood glucose meter held in the hand: a rounded body, a screen with the reading, a button, a test strip in the port at its top */
function glucoGeo(group, W, D, H) {
  glucoNew(meshIn(group), W, D, H); group.userData.ctrlPt = new V3(0, H * 0.43, 0.002); // the button
}
DETAIL.gluco = [MAT_ROW];
NEWK.add('gluco'); NEWGEO.gluco = glucoGeo;

/* a power bank: a plain slab (ports along its top, four charge lights), or a stub plugged into the bottom of a phone */
function pbankGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, dk = darkM(), led = new THREE.MeshStandardMaterial({ color: 0x7fe0ff, emissive: 0x4fc3f7, emissiveIntensity: 0.9 });
  if ((S.style || 'flat') === 'flat') {
    own(new RoundedBoxGeometry(W, H, D, 4, Math.min(0.008, D / 2.1)).translate(0, H / 2, cz), mats.foam);
    for (const x of [-W * 0.22, 0, W * 0.22]) own(new RoundedBoxGeometry(x === 0 ? 0.009 : 0.013, 0.0012, x === 0 ? 0.0035 : 0.005, 1, 0.0005).translate(x, H + 0.0004, cz), dk); // USB-C, USB-A, USB-A
    for (let i = 0; i < 4; i++) own(new THREE.CircleGeometry(0.0012, 10).translate(-0.006 + i * 0.004, H * 0.9, 0.0002), led);
    return;
  }
  const bh = H, bw = W, PW = 0.075, ph = 0.16, pd = 0.0085, pz = cz + D / 2 - pd / 2 - 0.002; // the stub is the product (W x D x H); the phone plugged in above it stays a phone's size whatever the stub's
  own(new RoundedBoxGeometry(bw, bh, D, 4, Math.min(0.009, D / 2.1, bw / 2.1)).translate(0, bh / 2, cz), mats.foam);
  own(new RoundedBoxGeometry(0.009, 0.007, 0.0034, 1, 0.0012).translate(0, bh + 0.0035, pz), mats.frame); // the plug, into the phone's port
  own(new RoundedBoxGeometry(PW, ph, pd, 4, 0.0042).translate(0, bh + 0.006 + ph / 2, pz), dk); // the phone
  own(new THREE.PlaneGeometry(PW - 0.006, ph - 0.008).translate(0, bh + 0.006 + ph / 2, pz + pd / 2 + 0.0002), new THREE.MeshPhysicalMaterial({ color: 0x0c0d0f, roughness: 0.08, clearcoat: 1 }));
  for (let i = 0; i < 4; i++) own(new THREE.CircleGeometry(0.0011, 10).translate(-0.006 + i * 0.004, bh * 0.35, 0.0002), led);
}
DETAIL.pbank = [];

/* a revolving spice rack: a turntable, a post, two tiers of jars round it, a knob to carry it by. Play turns it */
function spiceGeo(group, W, D, H) {
  const own = meshIn(group), R = Math.min(W, D) / 2, cz = -D / 2, st = steelM(), spin = new THREE.Group(); spin.position.set(0, 0, cz); group.add(spin); const sm = meshIn(spin);
  own(new THREE.CylinderGeometry(R * 0.6, R * 0.62, 0.012, 40).translate(0, 0.006, cz), mats.foam); // the base
  const tiers = H > 0.2 ? 2 : 1, th = (H - 0.05) / tiers, nj = Math.max(5, Math.round((2 * Math.PI * R * 0.72) / 0.055)), jr = Math.min(0.022, Math.PI * R * 0.72 / nj * 0.85), jh = Math.min(th - 0.03, 0.1);
  const cols = [0xb5442a, 0x7a5230, 0x6b8f3a, 0xd9a43a, 0x3a3a38, 0xc76b2e];
  sm(new THREE.CylinderGeometry(0.008, 0.008, H - 0.03, 16).translate(0, 0.012 + (H - 0.03) / 2, 0), st); // the post
  for (let t = 0; t < tiers; t++) { const y = 0.014 + t * th; sm(new THREE.CylinderGeometry(R, R, 0.008, 48).translate(0, y + 0.004, 0), mats.foam); sm(new THREE.TorusGeometry(R - 0.003, 0.0025, 6, 48).rotateX(Math.PI / 2).translate(0, y + 0.03, 0), st); // a tier and its rail
    for (let i = 0; i < nj; i++) { const a = (i / nj) * Math.PI * 2, x = Math.sin(a) * R * 0.72, z = Math.cos(a) * R * 0.72; sm(new THREE.CylinderGeometry(jr, jr, jh * 0.78, 20).translate(x, y + 0.008 + jh * 0.39, z), mats.glass); sm(new THREE.CylinderGeometry(jr * 0.9, jr * 0.9, jh * 0.6, 16).translate(x, y + 0.009 + jh * 0.3, z), new THREE.MeshStandardMaterial({ color: cols[(i + t) % cols.length], roughness: 0.9 })); sm(new THREE.CylinderGeometry(jr * 1.02, jr * 1.02, jh * 0.2, 20).translate(x, y + 0.008 + jh * 0.88, z), mats.trim); } }
  sm(new THREE.SphereGeometry(0.016, 20, 14).translate(0, H - 0.016, 0), mats.foam); // the knob
  group.userData.canopy = { set: (e) => { spin.rotation.y = e * Math.PI; }, dur: 1.6 };
}
DETAIL.spice = [MAT_ROW];

/* a desk telephone, the classic form: a body sloping up from a low front to a rounded back, the handset lying across two cradle horns,
   its ear and mouth cups turned down at the ends; a rotary dial (number ring, clear finger wheel, metal finger stop) or a 4 × 3 key pad on the slope; a coiled cord to the body's side */
function deskphoneGeo(group, W, D, H) {
  if (S.style === 'lcd') { officePhoneGeo(group, W, D, H); return; }
  const own = meshIn(group), rot = (S.style || 'rotary') === 'rotary', dk = new THREE.MeshStandardMaterial({ color: 0x2c2e31, roughness: 0.45 }), ivory = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.5 });
  const bw = 2 * (W / 2 - 0.03 * 0.85 - 0.006), hy = H - 0.05, fy = Math.min(0.045, hy * 0.5), sz = -D * 0.52; // body width, the handset's half-thickness, the body's top, its front height, where the slope meets the top
  const sh = new THREE.Shape(); sh.moveTo(-0.004, 0); sh.lineTo(-0.004, fy); sh.lineTo(sz, hy - 0.004); sh.quadraticCurveTo(sz - 0.01, hy, sz - 0.02, hy); sh.lineTo(-D + 0.045, hy); sh.quadraticCurveTo(-D + 0.004, hy, -D + 0.004, hy - 0.04); sh.lineTo(-D + 0.004, 0); sh.closePath(); // the side profile (z as x, y up)
  const bv = 0.01, CR = 0.03, ex = W / 2 - CR * 0.85, tw = ex - 0.019 - 0.006, yT = hy + bv, yS = yT - 0.014; // the handset spans the body: its cups (radius CR) at ±ex; the body's top as wide as the gap between them (±tw), its sides stepping out below to the full base
  const sm3 = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, hw = (y) => bw / 2 - (bw / 2 - tw) * sm3((y - yT * 0.45) / (yT * 0.55)); // a plain trapezoid: the base a little narrower than the handset, the top narrower still, the cups resting over its top edges // the half-width at height y: full below y0, narrowing in a soft shoulder to the top's width at yS, where the cups rest
  { const zf = (y) => (y <= fy ? 0 : sz * Math.min(1, (y - fy) / (hy - fy))), NY = 48, NR = 64, rT = 0.012, pos = [], idx = []; // the body lofted in slices: each a rounded rectangle, the front following the slope, the top edge rounded
    for (let i = 0; i <= NY; i++) { const y = (i / NY) * yT, e = y > yT - rT ? rT - Math.sqrt(Math.max(0, rT * rT - (y - (yT - rT)) ** 2)) : 0, a = hw(y) - e, zb = -D + 0.002 + e, zfr = zf(y) - 0.002 - e, b = (zfr - zb) / 2, zc = (zfr + zb) / 2;
      for (let j = 0; j < NR; j++) { const q = (j / NR) * Math.PI * 2, c = Math.cos(q), sn = Math.sin(q); pos.push(Math.sign(c) * Math.pow(Math.abs(c), 2 / 7) * a, y, zc + Math.sign(sn) * Math.pow(Math.abs(sn), 2 / 7) * b); } }
    for (let i = 0; i < NY; i++) for (let j = 0; j < NR; j++) { const a2 = i * NR + j, b2 = i * NR + (j + 1) % NR; idx.push(a2, a2 + NR, b2, b2, a2 + NR, b2 + NR); }
    for (const [i, up] of [[0, false], [NY, true]]) { const base = pos.length / 3; for (let j = 0; j < NR; j++) pos.push(pos[(i * NR + j) * 3], pos[(i * NR + j) * 3 + 1], pos[(i * NR + j) * 3 + 2]); let cx = 0, cz2 = 0; for (let j = 0; j < NR; j++) { cz2 += pos[(base + j) * 3 + 2] / NR; } pos.push(cx, i ? yT : 0, cz2); for (let j = 0; j < NR; j++) up ? idx.push(base + NR, base + (j + 1) % NR, base + j) : idx.push(base + NR, base + j, base + (j + 1) % NR); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, Object.assign(mats.foam.clone(), { side: THREE.DoubleSide })); } // the body

  const sl = Math.atan2(hy - fy, -sz), q = new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), sl), t = 0.5, fc = new V3(0, fy + (hy - fy) * t + 0.001, sz * t).add(new V3(0, Math.cos(sl), Math.sin(sl)).multiplyScalar(bv - 0.011)); // on the slope's face (measured: the body's skin lies 11 mm inside the bv offset there, so the dial and pad sit down on it) // the slope's angle, the face's centre on it
  if (rot) { const R = Math.min(hw(fc.y) * 0.86, -sz * 0.95 / 2, 0.05); // the dial: number ring, clear wheel with ten holes, the hub card, the finger stop
    own(new THREE.CylinderGeometry(R * 1.04, R * 1.08, 0.004, 48).applyQuaternion(q).translate(fc.x, fc.y + 0.002 * Math.cos(sl), fc.z - 0.002 * Math.sin(sl)), ivory);
    const ws = new THREE.Shape(); ws.absarc(0, 0, R, 0, Math.PI * 2); for (let i = 0; i < 10; i++) { const a = deg(60) + i * deg(28), h = new THREE.Path(); h.absarc(Math.cos(a) * R * 0.72, Math.sin(a) * R * 0.72, R * 0.17, 0, Math.PI * 2, true); ws.holes.push(h); }
    const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.0035, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, 0.006, 0).applyQuaternion(q).translate(fc.x, fc.y, fc.z); own(wg, new THREE.MeshPhysicalMaterial({ color: 0xf8fafb, roughness: 0.08, transparent: true, opacity: 0.45, clearcoat: 1, depthWrite: false }));
    for (let i = 0; i < 10; i++) { const a = deg(60) + i * deg(28), p = new V3(Math.cos(a) * R * 0.72, 0.0045, -Math.sin(a) * R * 0.72).applyQuaternion(q).add(fc); own(new THREE.CylinderGeometry(R * 0.13, R * 0.13, 0.0008, 16).applyQuaternion(q).translate(p.x, p.y, p.z), dk); } // the numbers seen through the holes
    own(new THREE.CylinderGeometry(R * 0.36, R * 0.36, 0.008, 32).applyQuaternion(q).translate(fc.x, fc.y + 0.004 * Math.cos(sl), fc.z - 0.004 * Math.sin(sl)), ivory); // the hub
    { const a = deg(60) - deg(34), p = new V3(Math.cos(a) * R * 0.95, 0.008, -Math.sin(a) * R * 0.95).applyQuaternion(q).add(fc); own(new RoundedBoxGeometry(0.004, 0.006, R * 0.3, 1, 0.0015).rotateY(-a).applyQuaternion(q).translate(p.x, p.y, p.z), steelM()); } // the finger stop
    group.userData.ctrlPt = new V3(Math.cos(deg(60)) * R * 0.72, 0.006, -Math.sin(deg(60)) * R * 0.72).applyQuaternion(q).add(fc);
  } else { // the push-button pad: 12 number keys with their digits and letters, a column of function keys, a row of memory keys above
    let c0 = null; const kw = Math.min(0.016, bw * 0.075), kh = Math.min(0.012, -sz * 0.8 / 7.2), gx = kw * 1.28, gz = kh * 1.32, grey = new THREE.MeshStandardMaterial({ color: 0x8d9094, roughness: 0.5 });
    const lab = (t, sub, w, h, dark) => { const c = document.createElement('canvas'); c.width = 64; c.height = Math.round(64 * h / w); const x = c.getContext('2d'); x.fillStyle = dark ? '#f4f4f4' : '#2a2b2e'; x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = Math.round(c.height * (sub ? 0.5 : 0.62)); x.font = `600 ${fs}px system-ui, sans-serif`; const tw = x.measureText(t).width; if (tw > 56) { fs = Math.floor(fs * 56 / tw); x.font = `600 ${fs}px system-ui, sans-serif`; } x.fillText(t, 32, c.height * (sub ? 0.4 : 0.52)); /* long words shrink to fit the key */ if (sub) { x.font = `500 ${Math.round(c.height * 0.24)}px system-ui, sans-serif`; x.fillText(sub, 32, c.height * 0.8); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }); };
    const key = (cx, cr, w, h, m, t, sub, dark) => { const p = new V3(cx, 0.0042, cr).applyQuaternion(q).add(fc); own(new RoundedBoxGeometry(w, 0.0055, h, 2, 0.0018).applyQuaternion(q).translate(p.x, p.y, p.z), m); const lp = new V3(cx, 0.0072, cr).applyQuaternion(q).add(fc); own(new THREE.PlaneGeometry(w * 0.9, h * 0.9).rotateX(-Math.PI / 2).applyQuaternion(q).translate(lp.x, lp.y, lp.z), lab(t, sub, w, h, dark)); return p; };
    const x0 = -gx * 0.5, z0 = gz * 0.35; own(new RoundedBoxGeometry(gx * 4.3, 0.003, gz * 5.6, 2, 0.002).applyQuaternion(q).translate(...new V3(0, 0.0012, z0 - gz * 0.15).applyQuaternion(q).add(fc).toArray()), dk); // the pad's dark surround
    const NUM = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', 'OPER'], ['#', '']];
    NUM.forEach(([t, sub], i) => { const r = Math.floor(i / 3), c = i % 3, p = key(x0 + (c - 1) * gx, z0 + (r - 1.5) * gz, kw, kh, ivory, t, sub); if (t === '5') c0 = p.clone().add(new V3(0, 0.004, 0)); });
    ['R', 'HOLD', 'FLASH', 'MEM'].forEach((t, r) => key(x0 + 2 * gx, z0 + (r - 1.5) * gz, kw, kh, grey, t, '', true)); // the function keys
    for (let i = 0; i < 5; i++) key((i - 2) * gx * 0.8, z0 - 2.55 * gz, kw * 0.72, kh * 0.6, grey, 'M' + (i + 1), '', true); // the memory keys
    group.userData.ctrlPt = c0; }
  // the handset lies across the top: the bar on the top's flat, the cups down either side over the shoulders (no separate cradle), as on the classic desk phone
  const hz = Math.min((sz - 0.02 + (-D + 0.045)) / 2, -D + 0.004 + 0.03 + 0.012), /* the handset back at the rear of the top, as on the real desk phone: the body ends just behind it, not a long deck behind */ barY = 0, cb = yS - 0.005; /* the cups' faces sit down onto the rounded shoulders, not over them */ const hs = new THREE.Group(); hs.position.set(0, 0, hz); group.add(hs); const hm = meshIn(hs);
  { // the handset as one smooth piece, like the classic one: a straight bar whose ends bend down (radius rr) into the two cups; a rounded-square
    // section swept along that path, small through the bar, swelling down each end into the wide cup with its flat face (and grille) underneath
    const ctp = yT + 0.0005 + 0.012, rr = Math.min(0.022, (yT + 0.0125 - cb) * 0.7), v = ctp - rr - cb, aL = Math.PI / 2 * rr, sL = 2 * (ex - rr), L = 2 * (v + aL) + sL;
    const half = (d) => { if (d < v) return [new V3(-ex, cb + d, 0), new V3(0, 1, 0)]; if (d < v + aL) { const th = (d - v) / rr; return [new V3(-ex + rr - rr * Math.cos(th), ctp - rr + rr * Math.sin(th), 0), new V3(Math.sin(th), Math.cos(th), 0)]; } return [new V3(-ex + rr + (d - v - aL), ctp, 0), new V3(1, 0, 0)]; };
    const at = (d) => { if (d <= L / 2) return half(d); const [p, t] = half(L - d); return [new V3(-p.x, p.y, 0), new V3(t.x, -t.y, 0)]; };
    const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, aG = 0.012, bG = 0.0155, aC = 0.019, bC = 0.022;
    const size = (d) => { const e = Math.min(d, L - d), k = sm((e - 0.004) / 0.06), ch = 0.94 + 0.06 * sm(e / 0.004), mid = 1 + 0.035 * Math.sin(Math.PI * clamp((d - v - aL) / sL, 0, 1)); return [(aC + (aG - aC) * k) * ch, (bC + (bG - bC) * k) * ch, mid]; }; // the face edge eased round (ch); the bar swelling evenly, a little fuller along its middle (no lump), the section a soft rounded square
    const NS = 220, NR = 48, nE = 2.6, pos = [], idx = [], ring = (d, out) => { const [c0, T] = at(d), N = new V3(-T.y, T.x, 0), [ah, bh, m] = size(d), c = c0.clone().addScaledVector(N, (aG - ah) * m); /* the outer (top) edge kept a constant height off the path, one smooth line end to end; the cups swell only underneath */ for (let j = 0; j < NR; j++) { const q = (j / NR) * Math.PI * 2, cq = Math.cos(q), sq = Math.sin(q), u = Math.sign(cq) * Math.pow(Math.abs(cq), 2 / nE) * ah * m, w = Math.sign(sq) * Math.pow(Math.abs(sq), 2 / nE) * bh * m; out.push(c.x + N.x * u, c.y + N.y * u, w); } return c; };
    for (let i = 0; i <= NS; i++) ring((i / NS) * L, pos);
    for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a2 = i * NR + j, b2 = i * NR + (j + 1) % NR; idx.push(a2, b2, a2 + NR, b2, b2 + NR, a2 + NR); }
    for (const d of [0, L]) { const base = pos.length / 3, c = ring(d, pos); pos.push(c.x, c.y, 0); for (let j = 0; j < NR; j++) idx.push(base + NR, base + j, base + (j + 1) % NR); } // the flat faces (own vertices, so their edges stay crisp)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); hm(g, Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }));
    } // the faces plain: no grille bits to stick out at the ends
  // the cord: coils from the mouth end down to the body's left side
  const a0 = new V3(-ex - 0.012 + 0.003, barY + cb + 0.008, hz) /* out of the cup's outer face (the top line kept straight, so that face is at the bar's own half-width) */, a1 = new V3(-bw / 2 - 0.004, hy * 0.35, -D * 0.82), pts = []; for (let i = 0; i <= 300; i++) { const u = i / 300, c = a0.clone().lerp(a1, u).add(new V3(-0.02 * Math.sin(u * Math.PI), 0, 0)), a = u * Math.PI * 2 * 18; pts.push(c.add(new V3(Math.cos(a) * 0.006, Math.sin(a) * 0.006, 0))); }
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 700, 0.0016, 5), mats.foam);
}
DETAIL.deskphone = [MAT_ROW];

/* a whiteboard: an aluminium frame round the white face, a tray along its foot with a marker; on the wall, or on a stand with wheels */
function wboardGeo(group, W, D, H) {
  const own = meshIn(group), stand = (S.style || 'wall') === 'stand', al = steelM(), white = new THREE.MeshStandardMaterial({ color: 0xfbfbfb, roughness: 0.18 }), fr = 0.018;
  const bw = stand ? Math.min(W - 0.1, 1.2) : W, bh = stand ? Math.min(0.9, H * 0.5) : H, by = stand ? H - bh - 0.06 : 0, bz = stand ? -D / 2 + 0.012 : -0.012; // the board's foot at by, its face at bz
  own(new THREE.BoxGeometry(bw - 0.01, bh - 0.01, 0.012).translate(0, by + bh / 2, bz - 0.006), [white, white, white, white, white, white]);
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(bw, fr, 0.02, 2, 0.004).translate(0, by + (s > 0 ? bh - fr / 2 : fr / 2), bz - 0.006), al); own(new RoundedBoxGeometry(fr, bh, 0.02, 2, 0.004).translate(s * (bw / 2 - fr / 2), by + bh / 2, bz - 0.006), al); }
  own(new RoundedBoxGeometry(bw * 0.6, 0.012, 0.05, 2, 0.004).translate(0, by + 0.006, bz + 0.025), al); own(new RoundedBoxGeometry(0.008, 0.02, 0.05, 2, 0.003).translate(0, by + 0.016, bz + 0.046), al); // the tray, its lip
  own(new THREE.CapsuleGeometry(0.008, 0.11, 4, 12).rotateZ(Math.PI / 2).translate(-bw * 0.12, by + 0.021, bz + 0.026), mats.foam); // a marker in it
  if (stand) { const X = kit(group, al), lz = -D / 2; for (const s of [-1, 1]) { const x = s * (bw / 2 + 0.03); X.rod(new V3(x, 0.08, lz), new V3(x, H - 0.02, lz), 0.016); X.rod(new V3(x, 0.08, lz - D / 2 + 0.04), new V3(x, 0.08, lz + D / 2 - 0.04), 0.016); for (const z of [lz - D / 2 + 0.05, lz + D / 2 - 0.05]) { own(new THREE.CylinderGeometry(0.03, 0.03, 0.022, 18).rotateZ(Math.PI / 2).translate(x, 0.03, z), darkM()); X.rod(new V3(x, 0.03, z), new V3(x, 0.08, z), 0.008); } X.rod(new V3(s * bw / 2, by + bh / 2, lz), new V3(x, by + bh / 2, lz), 0.01); } X.rod(new V3(-bw / 2 - 0.03, 0.2, lz), new V3(bw / 2 + 0.03, 0.2, lz), 0.012); }
  group.userData.ctrlPt = new V3(bw * 0.05, by + bh * 0.55, bz + 0.002);
}
DETAIL.wboard = [];

/* a projection screen: a pull-down one (a case at the top, black borders and a drop above the picture), or one on a tripod. Play rolls it up */
function pscreenGeo(group, W, D, H) {
  const own = meshIn(group), tri = (S.style || 'wall') === 'tripod', cs = 0.075, matte = new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), blk = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.9, side: THREE.DoubleSide });
  const top = H - cs / 2, cz = tri ? -D / 2 : -cs / 2 - 0.005, sw = W - 0.1, vw = sw - 0.1, vh = vw * 9 / 16, drop = tri ? H - cs - vh - 0.1 - 0.85 : H - cs - vh - 0.1; // the case's axis at top; the fabric down from it
  own(new THREE.CylinderGeometry(cs / 2, cs / 2, W, 24).rotateZ(Math.PI / 2).translate(0, top, cz), mats.foam); for (const s of [-1, 1]) own(new THREE.CylinderGeometry(cs / 2 + 0.004, cs / 2 + 0.004, 0.02, 24).rotateZ(Math.PI / 2).translate(s * (W / 2 - 0.01), top, cz), darkM()); // the case and its end caps
  const roll = new THREE.Group(); roll.position.set(0, top - cs / 2, cz + cs * 0.38); group.add(roll); const rm = meshIn(roll), fh = drop + vh + 0.1; rm(new THREE.PlaneGeometry(sw, cs * 0.24).translate(0, cs * 0.12, 0), blk); /* the fabric comes out of the case's slot */
  rm(new THREE.PlaneGeometry(sw, drop).translate(0, -drop / 2, 0), blk); rm(new THREE.PlaneGeometry(sw, vh + 0.1).translate(0, -drop - (vh + 0.1) / 2, 0), blk); rm(new THREE.PlaneGeometry(vw, vh).translate(0, -drop - 0.05 - vh / 2, 0.002), userImgMat('screen', vw, vh) || matte); // the drop, the border, the picture (your image projected on it)
  rm(new THREE.CylinderGeometry(0.008, 0.008, sw + 0.01, 12).rotateZ(Math.PI / 2).translate(0, -fh, 0.004), darkM()); rm(new THREE.CylinderGeometry(0.01, 0.01, 0.03, 12).translate(0, -fh - 0.02, 0.004), darkM()); // the weight bar, its pull
  if (tri) { const X = kit(group, steelM()), py = top - cs / 2 - 0.02; X.rod(new V3(0, 0.12, cz - 0.03), new V3(0, py, cz - 0.03), 0.014); X.rod(new V3(0, py - 0.01, cz - 0.03), new V3(0, top, cz - 0.03), 0.008); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 2; X.rod(new V3(0, 0.3, cz - 0.03), new V3(Math.cos(a) * 0.42, 0.01, cz - 0.03 + Math.sin(a) * 0.42), 0.01); } X.rod(new V3(0, fh > 0 ? top - cs / 2 - fh : 0.8, cz - 0.03), new V3(0, top - cs / 2 - fh, cz + 0.004), 0.006); }
  group.userData.canopy = { set: (e) => { roll.scale.y = Math.max(0.02, 1 - e * 0.98); }, dur: 1.4, rest: 0 }; // down at rest; Play rolls it up
}
DETAIL.pscreen = [MAT_ROW];
/* a cinema screen: a stage across the front, black velour masking round a white perforated screen; the IMAX one taller (1.43:1), near the floor and gently curved */
function cscreenGeo(group, W, D, H) {
  const own = meshIn(group), imax = S.style === 'imax', velv = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 1 }), stage = new THREE.MeshStandardMaterial({ color: 0x1d1d20, roughness: 0.9 });
  const sd = Math.min(1.2, D - 0.3), sb = imax ? 0.45 : 1.0, sh = H - sb - (imax ? 0.35 : 0.6), sw = Math.min(W - 0.8, sh * (imax ? 31 / 22.4 : 2.39)) /* picture: IMAX laser in Seoul 31 x 22.4 m; a multiplex scope screen 2.39:1 */, zb = -D + 0.15, R = imax ? W * 3 : 0;
  own(new THREE.BoxGeometry(W, sb, sd).translate(0, sb / 2, -sd / 2 - 0.05), stage); own(new THREE.BoxGeometry(W, 0.02, 0.06).translate(0, sb - 0.01, -0.03), mats.foam); // the stage, its nosing (in the product's colour and material, as the curtains)
  for (let i = 0; i < Math.max(4, Math.round(W / 0.6)); i++) own(new THREE.BoxGeometry(0.06, 0.012, 0.012).translate(-W / 2 + (i + 0.5) * W / Math.max(4, Math.round(W / 0.6)), 0.08, -0.046), glowM(0x6aa0ff, 0.6)); // aisle lights along its foot, set in the stage's face
  own(new THREE.BoxGeometry(W, H, 0.12).translate(0, H / 2, zb - 0.08), velv); // the masking wall
  const seg = 48, g = new THREE.PlaneGeometry(sw, sh, imax ? seg : 1, 1), pa = g.attributes.position; // the screen: bent round a circle for IMAX
  if (imax) for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), a = x / R; pa.setX(i, Math.sin(a) * R); pa.setZ(i, R * (1 - Math.cos(a))); }
  g.computeVertexNormals(); g.translate(0, sb + sh / 2 + (imax ? 0.05 : 0.2), zb); own(g, userImgMat('screen', sw, sh) || new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0.06 })); // the screen (your image projected on it)
  const y0 = sb + (imax ? 0.05 : 0.2), y1 = y0 + sh, ex = imax ? Math.sin(sw / 2 / R) * R : sw / 2, ez = imax ? R * (1 - Math.cos(sw / 2 / R)) : 0;
  for (const sx of [-1, 1]) { own(new THREE.BoxGeometry(0.35, H - sb, 0.06).translate(sx * (ex + 0.17), sb + (H - sb) / 2, zb + ez + 0.04), velv); } // side masking against its edges
  own(new THREE.BoxGeometry(W, H - y1, 0.06).translate(0, y1 + (H - y1) / 2, zb + 0.03), velv); own(new THREE.BoxGeometry(W, y0 - sb, 0.06).translate(0, sb + (y0 - sb) / 2, zb + 0.03), velv); // top and bottom masking
  if (!imax) for (const sx of [-1, 1]) { const cur = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, H - sb, 10, 1, false, 0, Math.PI).translate(0, (H - sb) / 2 + sb, 0), mats.foam); cur.position.set(sx * (W / 2 - 0.15), 0, zb + 0.12); cur.scale.set(1.5, 1, 0.6); group.add(cur); } // drawn curtains each side
}
DETAIL.cscreen = [];
NEWK.add('cscreen'); NEWGEO.cscreen = cscreenGeo;

/* a museum vitrine: a plinth (or a table case on legs), a glass box on it with thin seams, one piece on a small block inside, lit from above */
function vitrineGeo(group, W, D, H) {
  const own = meshIn(group), table = (S.style || 'tall') === 'table', cz = -D / 2, gh = table ? Math.min(0.3, H * 0.28) : Math.min(0.55, H * 0.42), ph = H - gh, gl = new THREE.MeshPhysicalMaterial({ color: 0xf2f7f8, roughness: 0.02, transparent: true, opacity: 0.16, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  if (table) { kit(group, mats.foam).box(W, 0.12, D, 0, ph - 0.06, cz, 0, 0.004); for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit(group, mats.foam).box(0.05, ph - 0.12, 0.05, sx * (W / 2 - 0.05), (ph - 0.12) / 2, cz + sz * (D / 2 - 0.05), 0, 0.004); }
  else kit(group, mats.foam).box(W, ph, D, 0, ph / 2, cz, 0, 0.003); // the plinth
  const ins = 0.004; for (const s of [-1, 1]) { own(new THREE.BoxGeometry(W - 2 * ins, gh, 0.008).translate(0, ph + gh / 2, cz + s * (D / 2 - ins - 0.004)), gl); own(new THREE.BoxGeometry(0.008, gh, D - 2 * ins - 0.016).translate(s * (W / 2 - ins - 0.004), ph + gh / 2, cz), gl); }
  own(new THREE.BoxGeometry(W - 2 * ins, 0.008, D - 2 * ins).translate(0, H - 0.004, cz), gl); // the glass box, its lid
  const seam = steelM(); for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.BoxGeometry(0.003, gh, 0.003).translate(sx * (W / 2 - ins - 0.0015), ph + gh / 2, cz + sz * (D / 2 - ins - 0.0015)), seam);
  const bh = gh * 0.18, by = ph + bh / 2, ow = Math.min(W, D) * 0.28; own(new THREE.BoxGeometry(ow * 1.3, bh, ow * 1.3).translate(0, by, cz), new THREE.MeshStandardMaterial({ color: 0x2b2c2f, roughness: 0.8 })); // the block
  const vh = Math.min(gh - bh - 0.05, ow * 2.2), y0 = ph + bh, pts = [[0.0001, 0], [0.32, 0], [0.4, 0.06], [0.5, 0.3], [0.48, 0.55], [0.3, 0.78], [0.22, 0.88], [0.28, 0.98], [0.26, 1]].map(([r, y]) => new THREE.Vector2(r * ow, y0 + y * vh));
  own(new THREE.LatheGeometry(pts, 48).translate(0, 0, cz), new THREE.MeshStandardMaterial({ color: 0x9a7b54, roughness: 0.6, metalness: 0.15 })); // the piece: an old jar
  own(new THREE.BoxGeometry(W - 0.03, 0.002, 0.02).translate(0, H - 0.01, cz), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3dc, emissiveIntensity: 0.9 })); // the light strip under its top
}
DETAIL.vitrine = [];
/* studio softbox lights: 1, 2 or 4 units across W. Each a square diffuser box (white face, black shell tapering back to the head) on a light stand: three splayed legs, a telescoping column */
function aroundPerson(group, D, build, n, r) { // copies stood round the person (who is at the origin, facing -z) on the diagonals — front-left and front-right, and for four the back-left and back-right too — each turned to face them
  const g0 = new THREE.Group(); build(g0); g0.position.z = D / 2;
  for (const a of (n === 2 ? [-40, 40] : [-45, 45, -135, 135])) { const t = deg(a), c = new THREE.Group(), x = Math.sin(t) * r, z = -Math.cos(t) * r; c.add(g0.clone(true)); c.position.set(x, 0, z); c.rotation.y = Math.atan2(-x, -z); group.add(c); }
}
function softboxGeo(group, W, D, H) {
  if (S.style === 'four' && !softboxGeo.one) { softboxGeo.one = true; try { aroundPerson(group, D, (g) => softboxGeo(g, 0.8, D, H), 4, 1.5); } finally { softboxGeo.one = false; } return; } // four: round the person on the diagonals, each lighting them
  const own = meshIn(group), n = softboxGeo.one ? 1 : S.style === 'four' ? 4 : S.style === 'two' ? 2 : 1, cz = -D / 2, blk = new THREE.MeshStandardMaterial({ color: 0x1e1f22, roughness: 0.7 }), wh = new THREE.MeshStandardMaterial({ color: 0xe9e6dc, emissive: 0xfff3dc, emissiveIntensity: 0.25, roughness: 0.9 }), steel = steelM();
  const step = W / n, bs = Math.min(0.6, step * 0.86, H * 0.35), by = H - bs / 2;
  for (let i = 0; i < n; i++) { const x = -W / 2 + step * (i + 0.5), sw = n > 1 ? (i < n / 2 ? 1 : -1) * 0.18 : 0, g = new THREE.Group(); // turned in a little toward the middle
    const box = new THREE.CylinderGeometry(bs * 0.7071, 0.06, bs * 0.55, 4, 1, true).rotateY(Math.PI / 4).rotateX(Math.PI / 2).translate(0, 0, -bs * 0.275 - 0.01); g.add(new THREE.Mesh(box, blk)); // the shell, square, tapering back
    g.add(new THREE.Mesh(new THREE.BoxGeometry(bs * 0.94, bs * 0.94, 0.006), wh)); for (const e of [-1, 1]) { g.add(new THREE.Mesh(new THREE.BoxGeometry(bs, bs * 0.035, 0.012).translate(0, e * bs * 0.4825, 0), blk)); g.add(new THREE.Mesh(new THREE.BoxGeometry(bs * 0.035, bs, 0.012).translate(e * bs * 0.4825, 0, 0), blk)); } // the diffuser face in its black rim
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 16).rotateX(Math.PI / 2).translate(0, 0, -bs * 0.55 - 0.05), blk)); // the speed ring / head
    g.rotation.set(-0.12, sw, 0); g.position.set(x, by, cz + 0.05); g.updateMatrix(); g.children.forEach((m) => own(m.geometry.applyMatrix4(g.matrix), m.material));
    const hy = by - 0.03, top = new V3(x, hy, cz - bs * 0.3); own(new THREE.CylinderGeometry(0.014, 0.014, hy - 0.58, 12).translate(x, (hy + 0.58) / 2, cz - bs * 0.3), steel); own(new THREE.CylinderGeometry(0.019, 0.019, 0.5, 12).translate(x, 0.33, cz - bs * 0.3), blk); // the column, two sections
    own(cylAt(top, new V3(x, hy + 0.02, cz - bs * 0.55 - 0.05), 0.012), blk); // the yoke up to the head
    for (let k = 0; k < 3; k++) { const a = (k * Math.PI * 2) / 3 + Math.PI / 2, r = Math.min(0.42, step * 0.45); own(cylAt(new V3(x, 0.15, cz - bs * 0.3), new V3(x + Math.cos(a) * r, 0.012, cz - bs * 0.3 + Math.sin(a) * r), 0.01), blk); own(new THREE.SphereGeometry(0.014, 10, 8).translate(x + Math.cos(a) * r, 0.012, cz - bs * 0.3 + Math.sin(a) * r), blk); } // three legs
  }
}
DETAIL.softbox = [];

/* a cake dome: a round cake board (a stand with a short foot, as an option) under a clear glass bell with a knob on top, a cake inside */
function cakedomeGeo(group, W, D, H) {
  if (S.style === 'cloche') { // a room-service cloche: a white plate with its rim, the meal on it, a polished steel dome with a rolled edge and a knob; Play lifts the dome off by its knob and sets it back
    const own = meshIn(group), cz = -D / 2, R = W / 2, V2 = THREE.Vector2, plate = new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.25 }), steel = new THREE.MeshStandardMaterial({ color: 0xe2e4e6, metalness: 1, roughness: 0.1, envMap: mats.metal.envMap });
    own(new THREE.LatheGeometry([[0.0001, 0], [R * 0.55, 0], [R * 0.6, 0.006], [R * 0.68, 0.01], [R * 0.97, 0.016], [R, 0.02], [R * 0.98, 0.022], [R * 0.7, 0.015], [R * 0.62, 0.012], [0.0001, 0.012]].map(([r, y]) => new V2(r, y)), 64).translate(0, 0, cz), plate); // the plate: a foot ring, the well, the wide rim
    const food = (c, x, z, rx, ry, rz) => own(new THREE.SphereGeometry(1, 20, 12).scale(rx, ry, rz).translate(x, 0.012 + ry * 0.6, cz + z), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
    food(0x7a4a2a, -R * 0.12, 0, R * 0.3, 0.022, R * 0.22); food(0xf0e2b0, R * 0.25, -R * 0.15, R * 0.17, 0.025, R * 0.15); food(0x5c9a3c, R * 0.22, R * 0.2, R * 0.12, 0.015, R * 0.1); food(0xd24a2c, -R * 0.05, R * 0.3, R * 0.07, 0.012, R * 0.07); // the meal: a steak, a mash, greens, a tomato
    const lid = new THREE.Group(); lid.position.z = cz; group.add(lid); const ld = meshIn(lid), Rd = R * 0.9, dh = H - 0.016 - 0.03, prof = [new V2(Rd + 0.004, 0), new V2(Rd + 0.006, 0.004), new V2(Rd, 0.008)];
    for (let i = 1; i <= 28; i++) { const a = (i / 28) * Math.PI / 2; prof.push(new V2(Math.max(0.0001, Rd * Math.cos(a)), 0.008 + (dh - 0.008) * Math.pow(Math.sin(a), 0.85))); }
    ld(new THREE.LatheGeometry(prof, 72).translate(0, 0.014, 0), mats.foam); ld(new THREE.TorusGeometry(Rd + 0.004, 0.004, 10, 72).rotateX(Math.PI / 2).translate(0, 0.016, 0), mats.foam); // the dome, its rolled edge sitting on the rim
    const top = 0.014 + dh; ld(new THREE.CylinderGeometry(0.008, 0.014, 0.012, 20).translate(0, top + 0.004, 0), mats.foam); ld(new THREE.SphereGeometry(0.016, 20, 14).scale(1, 0.85, 1).translate(0, top + 0.022, 0), mats.foam); // the knob on its collar
    group.userData.canopy = { set: (e) => { const k = Math.sin(Math.min(1, e) * Math.PI); lid.position.y = 0.16 * k; lid.position.x = 0.06 * k; lid.rotation.z = -0.35 * k; }, dur: 2.6 }; pinchAt(group, new V3(0, 0.014 + dh + 0.022, cz), 0.015, lid);
    return;
  }
  if (S.style === 'turn') { // a cake decorating turntable: a heavy cast foot, a short column, a turning top plate, a cake on it half covered in cream; it turns on Play
    const own = meshIn(group), cz = -D / 2, R = W / 2, alu = new THREE.MeshStandardMaterial({ color: 0xc9cdd1, roughness: 0.35, metalness: 0.6 }), th = 0.11, V2 = THREE.Vector2;
    own(new THREE.LatheGeometry([[0.0001, 0], [R * 0.52, 0], [R * 0.53, 0.006], [R * 0.44, 0.022], [R * 0.16, th * 0.45], [R * 0.11, th - 0.022], [0.0001, th - 0.022]].map(([r, y]) => new V2(r, y)), 56).translate(0, 0, cz), alu); // the foot and column, one casting
    own(new THREE.CylinderGeometry(R * 0.07, R * 0.07, 0.014, 32).translate(0, th - 0.015, cz), new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.5 })); // the bearing
    const spin = new THREE.Group(); spin.position.z = cz; group.add(spin); const sp = meshIn(spin);
    sp(new THREE.CylinderGeometry(R, R, 0.007, 72).translate(0, th - 0.0035, 0), mats.foam); sp(new THREE.CylinderGeometry(R * 0.995, R * 0.995, 0.0006, 72).translate(0, th + 0.0003, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, transparent: true, opacity: 0.25 })); // the plate (the product's colour), a non-slip top
    for (let i = 1; i <= 3; i++) sp(new THREE.TorusGeometry(R * 0.3 * i, 0.0006, 4, 72).rotateX(Math.PI / 2).translate(0, th + 0.0007, 0), new THREE.MeshStandardMaterial({ color: 0x9aa0a6 })); // centring rings
    const bd = Math.min(R * 0.62, 0.1), ch = Math.min(H - th - 0.012, 0.1), y0 = th + 0.0035; sp(new THREE.CylinderGeometry(bd + 0.008, bd + 0.008, 0.003, 56).translate(0, y0 + 0.0015, 0), new THREE.MeshStandardMaterial({ color: 0xd8c08a, roughness: 0.7 })); // a cake board
    const cream = new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.55 }), sponge = new THREE.MeshStandardMaterial({ color: 0xe8c88a, roughness: 0.85 });
    sp(new THREE.CylinderGeometry(bd, bd, ch, 64, 1, false, 0, Math.PI * 1.35).translate(0, y0 + 0.003 + ch / 2, 0), cream); sp(new THREE.CylinderGeometry(bd - 0.003, bd - 0.003, ch, 64, 1, false, Math.PI * 1.35, Math.PI * 0.65).translate(0, y0 + 0.003 + ch / 2, 0), sponge); // the cream round most of it, the bare sponge still showing where the spatula has not reached
    sp(new THREE.CylinderGeometry(bd + 0.002, bd + 0.002, 0.006, 64).translate(0, y0 + 0.003 + ch, 0), cream); // the smoothed top
    group.userData.canopy = { set: (e) => { spin.rotation.y = e * Math.PI * 2; }, dur: 2.4 };
    return;
  }
  const own = meshIn(group), cz = -D / 2, R = W / 2, stand = S.style === 'stand', fh = stand ? Math.min(0.1, H * 0.3) : 0, gl = new THREE.MeshPhysicalMaterial({ color: 0xf4f8f9, roughness: 0.02, transparent: true, opacity: 0.18, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  const plate = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.35 });
  if (stand) own(new THREE.LatheGeometry([[0.0001, 0], [R * 0.45, 0], [R * 0.42, 0.012], [R * 0.12, fh * 0.35], [R * 0.1, fh - 0.012], [R * 0.2, fh - 0.004], [0.0001, fh]].map(([r, y]) => new THREE.Vector2(r, y)), 40).translate(0, 0, cz), plate); // the foot
  own(new THREE.CylinderGeometry(R, R * 0.97, 0.014, 56).translate(0, fh + 0.007, cz), plate); // the plate
  const gh = H - fh - 0.014, Rg = R - 0.012, kh = 0.03, wh = (gh - kh) * 0.5, dh = gh - kh - wh, prof = [new THREE.Vector2(Rg + 0.004, 0), new THREE.Vector2(Rg + 0.004, 0.004), new THREE.Vector2(Rg, 0.007)]; // a cake dome: a bead at the foot, a straight glass wall, then a round dome over it (a quarter ellipse), the knob on top
  for (let i = 1; i <= 6; i++) prof.push(new THREE.Vector2(Rg, 0.007 + (wh - 0.007) * i / 6));
  for (let i = 1; i <= 24; i++) { const a = (i / 24) * Math.PI / 2; prof.push(new THREE.Vector2(Math.max(0.0001, Rg * Math.cos(a)), wh + dh * Math.sin(a))); }
  const lid = new THREE.Group(); lid.position.set(0, fh + 0.014, cz); group.add(lid); const ld = meshIn(lid), top = wh + dh;
  ld(new THREE.LatheGeometry(prof, 72), gl); ld(new THREE.CylinderGeometry(0.007, 0.011, kh * 0.45, 20).translate(0, top + kh * 0.22, 0), gl); ld(new THREE.SphereGeometry(0.016, 20, 14).scale(1, 0.8, 1).translate(0, top + kh * 0.45 + 0.011, 0), gl);
  const y1 = fh + 0.014; group.userData.canopy = { set: (e) => { const k = Math.sin(Math.min(1, e) * Math.PI); lid.position.y = y1 + 0.14 * k; lid.position.x = 0.05 * k; }, dur: 2.6 }; pinchAt(group, new V3(0, y1 + top + kh * 0.45 + 0.011, cz), 0.015, lid); // Play: the dome lifted by its knob and set back; the dome, the knob's neck and ball
  const cr = Rg * 0.62, ch = Math.min(gh * 0.42, cr * 0.8), y0 = fh + 0.014; own(new THREE.CylinderGeometry(cr, cr, ch, 48).translate(0, y0 + ch / 2, cz), new THREE.MeshStandardMaterial({ color: 0xf3e6d0, roughness: 0.7 })); // the cake
  own(new THREE.CylinderGeometry(cr + 0.002, cr + 0.002, ch * 0.18, 48).translate(0, y0 + ch * 0.5, cz), new THREE.MeshStandardMaterial({ color: 0xe9a7a4, roughness: 0.6 })); // a layer of jam showing
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; own(new THREE.SphereGeometry(cr * 0.11, 10, 8).translate(Math.cos(a) * cr * 0.72, y0 + ch + cr * 0.06, cz + Math.sin(a) * cr * 0.72), new THREE.MeshStandardMaterial({ color: 0xc8243a, roughness: 0.4 })); } // berries round the top
}
DETAIL.cakedome = [{ ...MAT_ROW, get def() { return S.style === 'cloche' ? 'metal' : MAT_ROW.def; } }]; // every style keeps its material row; the cloche's dome is chrome by default

/* a bakery / deli showcase: a counter-height base, a curved glass front over two or three shelves of trays, lit, a sliding service door at the back. Meat style: one cold deck, no shelves, a steel trim */
/* goods on a supermarket shelf: bottles, cartons, cans and trays, each kind one instanced mesh with its own colours (the packaging,
   not the product colour) */
const SC_PACK = [0xd94b3d, 0x2f6fb5, 0xf2c230, 0x3c9a5f, 0xf4f1ea, 0x8a4fa8, 0xe8833a, 0x1f2a36, 0x6fb8d6, 0xc7d64f];
function scStock(group, items) {
  const geo = { bottle: new THREE.CylinderGeometry(0.034, 0.034, 0.2, 14).translate(0, 0.1, 0), neck: new THREE.CylinderGeometry(0.012, 0.03, 0.07, 10).translate(0, 0.235, 0), cap: new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10).translate(0, 0.28, 0),
    carton: new THREE.BoxGeometry(0.07, 0.19, 0.07).translate(0, 0.095, 0), roof: new THREE.CylinderGeometry(0.0001, 0.05, 0.03, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 1).translate(0, 0.205, 0), can: new THREE.CylinderGeometry(0.033, 0.033, 0.122, 14).translate(0, 0.061, 0),
    tray: new THREE.BoxGeometry(0.2, 0.05, 0.14).translate(0, 0.025, 0), film: new THREE.BoxGeometry(0.19, 0.012, 0.13).translate(0, 0.056, 0), pack: new THREE.BoxGeometry(0.18, 0.07, 0.24).translate(0, 0.035, 0) };
  const parts = { bottle: [['bottle', 'c'], ['neck', 'c'], ['cap', 0xf4f4f2]], carton: [['carton', 'c'], ['roof', 'c']], can: [['can', 'c']], tray: [['tray', 0xf2f2ee], ['film', 'c']], pack: [['pack', 'c']] };
  const by = {}; for (const it of items) for (const [g, c] of parts[it[3]]) (by[g] = by[g] || []).push([it[0], it[1], it[2], c === 'c' ? it[4] : c, it[5] || 0]);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  for (const g in by) { const L = by[g], im = new THREE.InstancedMesh(geo[g], new THREE.MeshStandardMaterial({ roughness: g === 'can' || g === 'cap' ? 0.3 : 0.55, metalness: g === 'can' ? 0.6 : 0, transparent: g === 'film', opacity: g === 'film' ? 0.75 : 1 }), L.length);
    L.forEach(([x, y, z, c, r], i) => { q.setFromAxisAngle(new V3(0, 1, 0), r); m4.compose(new V3(x, y, z), q, new V3(1, 1, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(c)); });
    im.castShadow = true; im.receiveShadow = true; im.userData.own = true; group.add(im); } }
/* the big-store cases. 'multideck': an open upright chiller - back wall, side walls, five shelves stepping out toward the bottom, a lit canopy
   with the night blind rolled under it, price rails on every shelf front, the air-curtain grille in the base well. 'reachin': a glass-door
   cooler - frame, doors on full-height handles, wire shelves of drinks behind, a lit header. 'island': a chest freezer island - a low tub
   with bumper rails, sliding glass lids and wire baskets of packs, the stock seen through the glass. Products on every shelf */
function bigCaseGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = S.style, body = mats.foam, steel = steelM(), dark = new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: 0.7 }), inner = new THREE.MeshStandardMaterial({ color: 0xeef0f1, roughness: 0.5 }), gl = new THREE.MeshPhysicalMaterial({ color: 0xeef5f7, roughness: 0.03, transparent: true, opacity: 0.18, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }), lit = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4fbff, emissiveIntensity: 1 }), price = new THREE.MeshStandardMaterial({ color: 0xf6f3d8, roughness: 0.6 });
  const items = [], pk = (i) => SC_PACK[(i * 7 + 3) % SC_PACK.length];
  const row = (x0, x1, y, z0, z1, kind, seed) => { const pitch = { bottle: 0.075, carton: 0.08, can: 0.072, tray: 0.22, pack: 0.2 }[kind], dz = { bottle: 0.08, carton: 0.08, can: 0.075, tray: 0.16, pack: 0.26 }[kind], n = Math.floor((x1 - x0) / pitch), m = Math.max(1, Math.floor((z0 - z1) / dz)); for (let i = 0; i < n; i++) { const c = pk(seed + Math.floor(i / 4)); for (let j = 0; j < m; j++) items.push([x0 + (i + 0.5) * (x1 - x0) / n, y, z0 - (j + 0.5) * (z0 - z1) / m, kind, c, 0]); } };
  if (st === 'island') {
    const tubH = H - 0.05, wl = tubH - 0.32; kit(group, body).box(W, wl - 0.12, D, 0, 0.12 + (wl - 0.12) / 2, cz, 0, 0.006); for (const s of [-1, 1]) { kit(group, body).box(W, 0.33, 0.06, 0, wl + 0.165, cz + s * (D / 2 - 0.03), 0, 0.006); kit(group, body).box(0.06, 0.33, D - 0.1, s * (W / 2 - 0.03), wl + 0.165, cz, 0, 0.006); } own(new THREE.BoxGeometry(W - 0.04, 0.12, D - 0.04).translate(0, 0.06, cz), dark); // the tub on its kick plinth
    for (const s of [-1, 1]) own(new RoundedBoxGeometry(W + 0.02, 0.06, 0.035, 3, 0.012).translate(0, 0.42, cz + s * (D / 2 + 0.012)), dark); // the bumper rails along both long sides
    for (const s of [-1, 1]) { own(new THREE.BoxGeometry(W, 0.03, 0.06).translate(0, tubH + 0.015, cz + s * (D / 2 - 0.03)), steel); own(new THREE.BoxGeometry(0.06, 0.03, D - 0.12).translate(s * (W / 2 - 0.03), tubH + 0.015, cz), steel); } // the rim round the opening
    for (const s of [-1, 1]) { own(new THREE.BoxGeometry(W - 0.12, 0.32, 0.008).translate(0, tubH - 0.16, cz + s * (D / 2 - 0.064)), inner); own(new THREE.BoxGeometry(0.008, 0.32, D - 0.12).translate(s * (W / 2 - 0.064), tubH - 0.16, cz), inner); } // the white walls of the well
    const well = tubH - 0.32; own(new THREE.BoxGeometry(W - 0.12, 0.01, D - 0.12).translate(0, well, cz), inner); // the floor of the well, 30 cm down
    for (const s of [-1, 1]) own(new THREE.BoxGeometry(W - 0.12, 0.004, D / 2 - 0.04).translate(0, tubH + 0.032 + (s > 0 ? 0.006 : 0), cz + s * (D / 4 - 0.035)), gl); // the two sliding glass lids, one riding over the other
    for (const s of [-1, 1]) own(new THREE.BoxGeometry(W - 0.12, 0.018, 0.02).translate(0, tubH + 0.039 + (s > 0 ? 0.006 : 0), cz + s * (D / 2 - 0.07)), steel); // their handle rails
    const nb = Math.max(2, Math.round(W / 0.62)); for (let i = 0; i < nb; i++) { const x0 = -W / 2 + 0.08 + i * (W - 0.16) / nb, x1 = x0 + (W - 0.16) / nb - 0.02; for (const s of [-1, 1]) { const z0 = cz + (s > 0 ? D / 2 - 0.08 : -0.01), z1 = cz + (s > 0 ? 0.01 : -D / 2 + 0.08); row(x0, x1, well + 0.01, z0, z1, 'pack', i * 2 + s); row(x0 + 0.02, x1 - 0.02, well + 0.08, z0 - 0.03, z1 + 0.03, 'pack', i * 2 + s + 5); } own(new THREE.BoxGeometry(0.008, 0.2, D - 0.14).translate(x1 + 0.01, well + 0.1, cz), steel); } // packs in wire baskets, divided along the length
    scStock(group, items); return; }
  if (st === 'reachin') {
    const fr = 0.05, n = Math.max(1, Math.round(W / 0.62)), dw = (W - 2 * fr) / n, hh = 0.18, top = H - hh, base = 0.12;
    kit(group, body).box(W, H, 0.04, 0, H / 2, -D + 0.02, 0, 0.004); for (const s of [-1, 1]) kit(group, body).box(0.04, H, D, s * (W / 2 - 0.02), H / 2, cz, 0, 0.004); kit(group, body).box(W, hh, D, 0, top + hh / 2, cz, 0, 0.004); // the cabinet: back, ends and header box
    own(new THREE.BoxGeometry(W - 0.08, base, D - 0.04).translate(0, base / 2, cz), dark);
    own(new THREE.BoxGeometry(W - 0.12, H - hh - base, 0.01).translate(0, base + (H - hh - base) / 2, -D + 0.045), inner); // the white liner at the back
    own(new THREE.BoxGeometry(W - 0.1, 0.06, 0.006).translate(0, top + hh / 2, 0.001), lit); // the lit header panel
    const ns = 5, sy = (y) => base + 0.03 + y * (top - base - 0.08) / ns;
    for (let k = 0; k < ns; k++) { const y = sy(k); own(new THREE.BoxGeometry(W - 0.12, 0.012, D - 0.16).translate(0, y, cz - 0.04), steel); const kind = k < 1 ? 'pack' : k % 2 ? 'bottle' : k === 4 ? 'can' : 'carton'; row(-W / 2 + 0.08, W / 2 - 0.08, y + 0.006, -0.1, -D + 0.08, kind, k * 3); } // wire shelves of drinks
    for (let i = 0; i < n; i++) { const x = -W / 2 + fr + (i + 0.5) * dw; own(new THREE.BoxGeometry(dw - 0.01, top - base, 0.012).translate(x, base + (top - base) / 2, -0.03), gl); // each glass door
      for (const e of [-1, 1]) own(new THREE.BoxGeometry(0.03, top - base, 0.03).translate(x + e * (dw / 2 - 0.015), base + (top - base) / 2, -0.03), body); for (const y of [base + 0.015, top - 0.015]) own(new THREE.BoxGeometry(dw, 0.03, 0.03).translate(x, y, -0.03), body); // its frame
      const hx = x + (i % 2 ? -1 : 1) * (dw / 2 - 0.06); own(cylAt(new V3(hx, base + 0.25, 0.01), new V3(hx, top - 0.25, 0.01), 0.012), steel); for (const y of [base + 0.25, top - 0.25]) own(cylAt(new V3(hx, y, -0.02), new V3(hx, y, 0.01), 0.008), steel); } // the full-height pull, on standoffs
    scStock(group, items); return; }
  /* the open multideck */
  const base = 0.42, can = 0.3, top = H - can, back = -D + 0.06;
  kit(group, body).box(W, H, 0.06, 0, H / 2, -D + 0.03, 0, 0.004); for (const s of [-1, 1]) { const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(D, 0), new THREE.Vector2(D, H), new THREE.Vector2(D - 0.55, H), new THREE.Vector2(D - 0.6, top), new THREE.Vector2(0, base + 0.22), new THREE.Vector2(0, 0)]); own(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }).rotateY(Math.PI / 2).translate(s * (W / 2) - 0.02 * (s + 1), 0, 0), body); } // the back and the two end walls, cut away down the open front
  kit(group, body).box(W, can, 0.55, 0, top + can / 2, -D + 0.275, 0, 0.004); own(new THREE.BoxGeometry(W - 0.1, 0.012, 0.03).translate(0, top - 0.008, -D + 0.53), lit); // the canopy and its strip light
  own(new THREE.CylinderGeometry(0.03, 0.03, W - 0.1, 14).rotateZ(Math.PI / 2).translate(0, top - 0.04, -D + 0.5), dark); // the night blind, rolled up
  kit(group, body).box(W, base, D, 0, base / 2, cz, 0, 0.004); own(new THREE.BoxGeometry(W - 0.08, 0.1, 0.012).translate(0, 0.06, 0.001), dark); // the base, its kick grille
  own(new THREE.BoxGeometry(W - 0.08, 0.01, 0.1).translate(0, base + 0.005, -0.06), dark); // the air-curtain grille at the front of the well
  own(new THREE.BoxGeometry(W - 0.08, 0.004, D - 0.18).translate(0, base + 0.002, cz - 0.04), inner); own(new THREE.BoxGeometry(W - 0.08, H - base - can, 0.004).translate(0, base + (H - base - can) / 2, back + 0.003), inner); // the white liner of the well and the back
  row(-W / 2 + 0.06, W / 2 - 0.06, base + 0.01, -0.13, back + 0.03, 'tray', 1); // trays of meat and fish in the well
  const ns = 4; for (let k = 0; k < ns; k++) { const y = base + 0.4 + k * (top - base - 0.5) / ns, dep = 0.48 - k * 0.07, zf = back + dep; own(new THREE.BoxGeometry(W - 0.08, 0.014, dep).translate(0, y, back + dep / 2), steel); own(new THREE.BoxGeometry(W - 0.08, 0.035, 0.012).translate(0, y - 0.004, zf + 0.006), price); // the shelf and its price rail
    const kind = ['carton', 'bottle', 'can', 'carton'][k]; row(-W / 2 + 0.06, W / 2 - 0.06, y + 0.007, zf - 0.02, back + 0.02, kind, k * 5 + 2); }
  scStock(group, items);
}
function showcaseGeo(group, W, D, H) {
  if (S.style === 'multideck' || S.style === 'reachin' || S.style === 'island') return bigCaseGeo(group, W, D, H);
  const own = meshIn(group), meat = S.style === 'meat', sq = dv('form') === 'square', cz = -D / 2, bh = Math.min(0.85, H * 0.6), gh = H - bh, fm = frameMatOf(dv('fmat'), mats.foam), gt = 0.006, y0 = bh + 0.02, yt = H - 0.03, zb = -D + 0.03,
    gl = new THREE.MeshPhysicalMaterial({ color: 0xf2f7f8, roughness: 0.02, transparent: true, opacity: 0.16, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }), edge = new THREE.MeshStandardMaterial({ color: 0x9cc4bd, roughness: 0.15, transparent: true, opacity: 0.75 });
  kit(group, mats.foam).box(W, bh - 0.1, D, 0, 0.1 + (bh - 0.1) / 2, cz, 0, 0.004); own(new THREE.BoxGeometry(W - 0.04, 0.1, D - 0.06).translate(0, 0.05, cz + 0.01 - 0.02), new THREE.MeshStandardMaterial({ color: 0x222326, roughness: 0.8 })); // the base, its kick plinth
  own(new THREE.BoxGeometry(W - 0.12, 0.09, 0.004).translate(0, 0.17, 0.001), new THREE.MeshStandardMaterial({ color: 0x2b2c2f, roughness: 0.7 })); for (let i = 0; i < 4; i++) own(new THREE.BoxGeometry(W - 0.16, 0.006, 0.004).translate(0, 0.14 + i * 0.02, 0.004), fm); // the condenser's louvred grille
  own(new RoundedBoxGeometry(W, 0.02, D, 2, 0.004).translate(0, bh + 0.01, cz), fm); // the deck
  // the glass's outline from the side: straight up and square over the top, or one bent sheet curving back into it
  const zf = -0.012, side = [];
  if (sq) side.push([zf, y0], [zf, yt]);
  else { const c = new THREE.CubicBezierCurve(new THREE.Vector2(zf, y0), new THREE.Vector2(zf - 0.01, y0 + (yt - y0) * 0.62), new THREE.Vector2(-D * 0.1, yt), new THREE.Vector2(-D * 0.42, yt)); for (const p of c.getPoints(28)) side.push([p.x, p.y]); }
  const gw = W - 0.012, skin = (pts) => { const pos = [], idx = []; pts.forEach(([z, y], i) => { for (const sx of [-1, 1]) pos.push(sx * gw / 2, y, z); if (i) { const b = (i - 1) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  own(skin(side), gl); // the front glass
  const zt = side[side.length - 1][0]; own(new THREE.BoxGeometry(gw, gt, zt - zb).translate(0, yt + (sq ? gt / 2 : -gt / 2), (zt + zb) / 2), sq ? gl : fm); // the top: glass on the square one, a slim canopy behind the bent glass on the round one
  { const sh = new THREE.Shape(); sh.moveTo(zb, y0); for (const [z, y] of side) sh.lineTo(z, y); sh.lineTo(zb, yt); sh.closePath(); const g = new THREE.ShapeGeometry(sh).rotateY(-Math.PI / 2); for (const s of [-1, 1]) own(g.clone().translate(s * gw / 2, 0, 0), gl); } // the ends: clear glass cut to the same outline, no solid panels
  const rod = (a, b, r, mt) => own(cylAt(new V3(...a), new V3(...b), r, r, 10), mt);
  for (const s of [-1, 1]) { const x = s * gw / 2; for (let i = 1; i < side.length; i++) rod([x, side[i - 1][1], side[i - 1][0]], [x, side[i][1], side[i][0]], 0.0028, edge); // the polished edge where the front meets each end
    if (sq) rod([x, yt, zt], [x, yt, zb], 0.0028, edge);
    own(new RoundedBoxGeometry(0.022, H - y0, 0.022, 2, 0.003).translate(s * (W / 2 - 0.013), y0 + (H - y0) / 2, zb - 0.013), fm); } // the back posts that carry the top and the shelves
  if (sq) rod([-gw / 2, yt, zt], [gw / 2, yt, zt], 0.0028, edge);
  own(new RoundedBoxGeometry(W - 0.004, 0.028, 0.03, 2, 0.003).translate(0, H - 0.014, zb - 0.01), fm); // the rail across the back posts
  { const dw = (W - 0.05) / 2, dh = H - 0.03 - y0; for (const s of [-1, 1]) { const z = zb - 0.012 - (s > 0 ? 0.008 : 0); own(new THREE.BoxGeometry(dw + 0.015, dh, 0.004).translate(s * (dw / 2 - 0.006), y0 + dh / 2, z), gl); own(new THREE.BoxGeometry(0.014, dh * 0.35, 0.008).translate(s * (dw - 0.03), y0 + dh / 2, z - 0.004), fm); } } // two sliding glass doors at the back, a pull on each, on the server's side
  const lz = sq ? zt - 0.03 : -D * 0.42 - 0.02, lit = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3dc, emissiveIntensity: 0.9 }); own(new THREE.BoxGeometry(W - 0.06, 0.014, 0.022).translate(0, yt - 0.007 - (sq ? 0 : gt), lz), fm); own(new THREE.BoxGeometry(W - 0.08, 0.004, 0.014).translate(0, yt - 0.016 - (sq ? 0 : gt), lz), lit); // the light bar under the top
  const tray = new THREE.MeshStandardMaterial({ color: meat ? 0xb0b6bb : 0xf1ede4, roughness: 0.45, metalness: meat ? 0.5 : 0 }), nt = Math.max(2, Math.round(W / 0.4)), ih = yt - y0;
  const zAt = (y) => { let z = zf; for (const [a, b] of side) if (b <= y) z = a; return z; }; // how far forward the glass is at a height
  const levels = meat ? [y0] : ih > 0.42 ? [y0, y0 + ih * 0.36, y0 + ih * 0.68] : [y0, y0 + ih * 0.5];
  levels.forEach((y, li) => { const front = Math.min(zAt(y + (li ? 0.1 : 0.03)), zf) - (li ? 0.06 + 0.05 * li : 0.03), back = zb - 0.0 + 0.012, depth = front - back, zc = (front + back) / 2;
    if (li) { own(new THREE.BoxGeometry(W - 0.03, 0.008, depth).translate(0, y - 0.004, zc), gl); rod([-(W - 0.03) / 2, y - 0.004, front], [(W - 0.03) / 2, y - 0.004, front], 0.0042, edge); for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.012, 0.022, depth * 0.92 + 0.02).translate(s * (W / 2 - 0.022), y - 0.019, back + depth * 0.46 - 0.01), fm); // a glass shelf on a bracket from each back post
      own(new THREE.BoxGeometry(W - 0.05, 0.022, 0.003).translate(0, y + 0.008, front + 0.002), tray); } // its price rail
    for (let i = 0; i < nt; i++) { const pw = (W - 0.07) / nt, x = -W / 2 + 0.035 + (i + 0.5) * pw, tw = pw - 0.02, td = depth * 0.88; own(new RoundedBoxGeometry(tw, 0.012, td, 2, 0.004).translate(x, y + 0.006, zc), tray); caseFood(own, meat ? 'meat' + (i % 3) : ['cake', 'croissant', 'bun', 'tart'][(i + li * 2) % 4], x, y + 0.012, zc, tw, td); } });
}
/* what lies on a tray in a counter case: slices of cake, croissants, buns, tarts; steaks, chops, sausages */
const FOODM = {}; const foodM = (c, r = 0.75) => FOODM[c + r] || (FOODM[c + r] = new THREE.MeshStandardMaterial({ color: c, roughness: r }));
function caseFood(own, k, x, y, z, w, d) {
  const grid = (sx, sz, f) => { const nx = Math.max(1, Math.floor((w - 0.01) / sx)), nz = Math.max(1, Math.floor((d - 0.01) / sz)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) f(x + (i - (nx - 1) / 2) * sx, z + (j - (nz - 1) / 2) * sz, i + j); };
  if (k === 'cake') grid(0.085, 0.13, (a, b) => { const tri = (r, h) => { const s = new THREE.Shape(); s.moveTo(0, -0.05 * r); s.lineTo(0.03 * r, 0.05 * r); s.lineTo(-0.03 * r, 0.05 * r); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2).rotateY(Math.PI); }; [[0, 0.018, 0xe9c98f], [0.018, 0.008, 0xfff6ea], [0.026, 0.018, 0xe9c98f], [0.044, 0.01, 0xfff6ea]].forEach(([h, t, c]) => own(tri(1, t).translate(a, y + h, b), foodM(c))); own(new THREE.SphereGeometry(0.009, 12, 10).translate(a, y + 0.06, b - 0.028), foodM(0xc22a30, 0.35)); });
  else if (k === 'croissant') grid(0.13, 0.085, (a, b) => { for (let q = -3; q <= 3; q++) { const t = q / 3, r = 0.024 * (1 - 0.6 * t * t); own(new THREE.SphereGeometry(1, 14, 10).scale(0.013, r, r).rotateY(-t * 0.7).translate(a + t * 0.046, y + r * 0.92, b + t * t * 0.022), foodM(q % 2 ? 0xc98a3e : 0xb87430, 0.55)); } });
  else if (k === 'bun') grid(0.1, 0.1, (a, b) => { own(new THREE.SphereGeometry(0.041, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.85, 1).translate(a, y + 0.006, b), foodM(0xc4803a, 0.45)); own(new THREE.CylinderGeometry(0.041, 0.037, 0.006, 20).translate(a, y + 0.003, b), foodM(0xe0b070)); });
  else if (k === 'tart') grid(0.1, 0.1, (a, b) => { own(new THREE.CylinderGeometry(0.041, 0.032, 0.022, 24).translate(a, y + 0.011, b), foodM(0xd9a95f)); own(new THREE.CylinderGeometry(0.036, 0.036, 0.003, 24).translate(a, y + 0.0225, b), foodM(0xf6e3a8, 0.4)); for (let q = 0; q < 5; q++) { const t = q * 1.2566; own(new THREE.SphereGeometry(0.0095, 10, 8).translate(a + Math.cos(t) * 0.019, y + 0.03, b + Math.sin(t) * 0.019), foodM(q % 2 ? 0x3a3f7a : 0xc22a30, 0.35)); } });
  else if (k === 'meat0') grid(0.15, 0.12, (a, b) => { own(new RoundedBoxGeometry(0.125, 0.024, 0.09, 3, 0.011).translate(a, y + 0.012, b), foodM(0xa8262c, 0.5)); own(new RoundedBoxGeometry(0.125, 0.0245, 0.014, 3, 0.006).translate(a, y + 0.0125, b - 0.043), foodM(0xf1e2d3, 0.6)); }); // steaks, the fat along one edge
  else if (k === 'meat1') grid(0.17, 0.05, (a, b) => own(new THREE.CapsuleGeometry(0.0155, 0.11, 6, 14).rotateZ(Math.PI / 2).translate(a, y + 0.0155, b), foodM(0xb5563c, 0.45))); // sausages
  else grid(0.16, 0.2, (a, b, i) => { for (let q = 0; q < 5; q++) own(new RoundedBoxGeometry(0.13, 0.008, 0.1, 2, 0.0035).rotateX(0.16).translate(a, y + 0.013 + q * 0.0028, b + (q - 2) * 0.017), foodM(q % 2 ? 0xe39a90 : 0xd8837b, 0.55)); }); // sliced belly, shingled
}
DETAIL.showcase = [{ k: 'form', ko: '앞유리 모양', en: 'Front glass', opts: [['round', '둥근형', 'Curved'], ['square', '사각형', 'Square']], def: 'round', apply: true, show: () => S.style === 'bakery' || S.style === 'meat' }, { ...FRAME_ROW('alu'), show: () => S.style === 'bakery' || S.style === 'meat' }];

/* a book stand on the desk: a slotted easel back, a ledge for the book, a prop behind. With the support toggle on, an open book sits on it */
function bookstandGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, ang = 0.42, bw = 0.012, L = H / Math.cos(ang), wood = mats.foam;
  const M = new THREE.Matrix4().makeRotationX(-ang).setPosition(0, 0, -D * 0.25);
  own(new RoundedBoxGeometry(W, L, bw, 2, 0.004).translate(0, L / 2, -bw / 2).applyMatrix4(M), wood); // the back board, leaning back
  own(new RoundedBoxGeometry(W, 0.012, 0.035, 2, 0.004).translate(0, 0.02, 0.012).applyMatrix4(M), wood); own(new THREE.BoxGeometry(W, 0.03, 0.006).translate(0, 0.035, 0.03).applyMatrix4(M), wood); // the ledge and its lip
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.012, 0.008, D * 0.8).translate(s * (W / 2 - 0.03), 0.004, cz), wood); // the base runners
  own(cylAt(new V3(0, 0.006, -D + 0.02), new V3(0, L * 0.55 * Math.cos(ang), -D * 0.25 - L * 0.55 * Math.sin(ang) - 0.006), 0.005), steelM()); // the prop
  if (dv('book') !== 'off') { const pw = W * 0.47, ph = Math.min(L * 0.85, pw * 1.35), pg = new THREE.MeshStandardMaterial({ color: 0xf8f6f0, roughness: 0.9, side: THREE.DoubleSide }), cv = new THREE.MeshStandardMaterial({ color: 0x3c5a78, roughness: 0.6 });
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(pw, ph, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = (x + pw / 2) / pw; p.setZ(i, 0.012 * Math.sin(Math.PI * u) + 0.005); } g.translate(s * pw / 2, ph / 2 + 0.03, 0.012); g.computeVertexNormals(); own(g.applyMatrix4(M), pg); // the pages, curling up off the spine
      own(new THREE.BoxGeometry(pw, ph + 0.006, 0.004).translate(s * pw / 2, ph / 2 + 0.03, 0.004).applyMatrix4(M), cv); } } // the covers behind
}
DETAIL.bookstand = [{ k: 'book', ko: '펼친 책', en: 'Open book', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }];
/* a supermarket checkout: the cashier's side faces the person. A long counter with a belt running toward the scanner, a flatbed scanner window in the top, a POS screen and a card terminal on the cashier side, a bagging shelf at the far end */
function checkoutGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, dark = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.6 }), steel = steelM();
  kit(group, mats.foam).box(W, H - 0.03, D, 0, (H - 0.03) / 2, cz, 0, 0.004); own(new THREE.BoxGeometry(W, 0.03, D).translate(0, H - 0.015, cz), steel); // the counter and its top
  const bl = W * 0.55, bx = W / 2 - bl / 2 - 0.04; own(new THREE.BoxGeometry(bl, 0.012, D * 0.62).translate(bx, H + 0.006, cz - 0.04), dark); for (const e of [-1, 1]) own(new THREE.BoxGeometry(bl, 0.04, 0.02).translate(bx, H + 0.02, cz - 0.04 + e * (D * 0.31 + 0.01)), steel); // the belt between its rails
  const sx = W / 2 - bl - 0.2; own(new THREE.BoxGeometry(0.3, 0.004, 0.3).translate(sx, H + 0.002, cz), new THREE.MeshStandardMaterial({ color: 0x2c3a40, roughness: 0.1, metalness: 0.2 })); own(new THREE.BoxGeometry(0.3, 0.16, 0.06).translate(sx, H + 0.08, cz - 0.18), dark); own(new THREE.BoxGeometry(0.26, 0.1, 0.004).translate(sx, H + 0.085, cz - 0.148), new THREE.MeshStandardMaterial({ color: 0x3a1010, emissive: 0x801010, emissiveIntensity: 0.5 })); // the scanner bed and its tower window
  const px = sx - 0.42; own(cylAt(new V3(px, H, cz + 0.15), new V3(px, H + 0.3, cz + 0.15), 0.02), dark); own(new RoundedBoxGeometry(0.36, 0.25, 0.04, 2, 0.008).rotateX(-0.25).translate(px, H + 0.37, cz + 0.17), dark); own(new THREE.PlaneGeometry(0.33, 0.21).rotateX(-0.25).translate(px, H + 0.372, cz + 0.192), new THREE.MeshStandardMaterial({ color: 0x9ec6e8, emissive: 0x335577, emissiveIntensity: 0.5 })); // the POS screen facing the cashier
  own(new RoundedBoxGeometry(0.08, 0.03, 0.16, 2, 0.008).rotateX(0.5).translate(sx + 0.05, H + 0.05, cz - D / 2 + 0.12), dark); // the card terminal, toward the customer
  own(new THREE.BoxGeometry(0.4, 0.1, 0.32).translate(px - 0.05, H - 0.2, -0.155), dark); // the cash drawer under the top, its front proud of the cashier side
  if (dv('cdiv') !== 'off') { const pm = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.5 }), strip = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.6 }), tri = new THREE.CylinderGeometry(0.024, 0.024, D * 0.56, 3).rotateX(Math.PI / 2); // the divider bars: triangular plastic bars lying across the belt between orders, spares in a trough along its rail
    for (const fx of [0.15, 0.55]) { const x = bx - bl / 2 + bl * fx; own(tri.clone().rotateZ(Math.PI / 6).translate(x, H + 0.024, cz - 0.04), pm); own(new THREE.PlaneGeometry(0.022, D * 0.5).rotateX(-Math.PI / 2).rotateZ(0).translate(x, H + 0.0365, cz - 0.04), strip); }
    const tz = cz + D * 0.31 + 0.06; own(new THREE.BoxGeometry(bl * 0.4, 0.05, 0.07).translate(bx - bl * 0.2, H + 0.025, tz), steel); for (let k = 0; k < 3; k++) own(new THREE.CylinderGeometry(0.018, 0.018, bl * 0.36, 3).rotateZ(Math.PI / 2).translate(bx - bl * 0.2, H + 0.058 + k * 0.004, tz - 0.015 + k * 0.015), pm); } // the trough of spares on the customer side
  const gx = -W / 2 + 0.3; own(new THREE.BoxGeometry(0.5, 0.01, D * 0.8).translate(gx, H - 0.08, cz), steel); for (const e of [-1, 1]) own(new THREE.BoxGeometry(0.01, 0.12, D * 0.8).translate(gx + e * 0.25, H - 0.02, cz), steel); // the bagging well
}
DETAIL.checkout = [{ k: 'cdiv', ko: '계산 구분봉', en: 'Divider bars', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', apply: true }];

/* a sidewalk delivery robot: a rounded cargo box on six wheels, a lid on top, a light bar round its front, a tall flag on a whip */
function delivbotGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, dark = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.7 }), wr = Math.min(0.1, H * 0.15), bh = H * 0.62 - wr;
  own(new RoundedBoxGeometry(W - 0.04, bh, D, 4, 0.06).translate(0, wr * 1.2 + bh / 2, cz), mats.foam); // the body
  own(new RoundedBoxGeometry(W - 0.08, 0.04, D - 0.06, 3, 0.015).translate(0, wr * 1.2 + bh + 0.01, cz), mats.foam); own(new THREE.BoxGeometry(W - 0.1, 0.004, 0.004).translate(0, wr * 1.2 + bh - 0.005, -0.04), dark); // the lid, its seam
  own(new RoundedBoxGeometry(W * 0.7, 0.05, 0.02, 2, 0.008).translate(0, wr * 1.2 + bh * 0.72, 0.001), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe8f4ff, emissiveIntensity: 0.8 })); // the light bar
  for (const e of [-1, 1]) own(new THREE.SphereGeometry(0.018, 12, 8).translate(e * W * 0.22, wr * 1.2 + bh * 0.55, 0.001), dark); // camera eyes
  for (const sx of [-1, 1]) for (const z of [-0.12, -D / 2, -D + 0.12]) own(new THREE.CylinderGeometry(wr, wr, 0.06, 20).rotateZ(Math.PI / 2).translate(sx * (W / 2 - 0.03), wr, z), dark); // six wheels
  const fx = W / 2 - 0.08, fz = -D + 0.08, top = H; own(new THREE.CylinderGeometry(0.004, 0.006, top - wr * 1.2 - bh, 8).translate(fx, (top + wr * 1.2 + bh) / 2, fz), dark); own(new THREE.PlaneGeometry(0.14, 0.1).translate(fx + 0.07, top - 0.06, fz), new THREE.MeshStandardMaterial({ color: 0xff6a1a, side: THREE.DoubleSide, roughness: 0.8 })); // the flag on its whip
}
DETAIL.delivbot = [];

/* a studio easel: an A-frame of three wooden legs (two front, one raked back), a ledge on the front legs holding the canvas, a top clamp sliding on the mast */
function easelGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, wood = new THREE.MeshStandardMaterial({ color: 0xc8a06a, roughness: 0.7 }), cv = new THREE.MeshStandardMaterial({ color: 0xf6f3ec, roughness: 0.95 }), lean = 0.12;
  const top = new V3(0, H, cz + 0.04), fz = cz + D * 0.22;
  for (const s of [-1, 1]) own(cylAt(new V3(s * W * 0.42, 0, fz), top.clone().add(new V3(s * 0.02, -0.02, 0)), 0.016), wood); // the front legs
  const mz = (y) => fz + (top.z - fz) * (y / H) + 0.025; own(cylAt(new V3(0, 0.3, mz(0.3)), new V3(0, H + 0.08, mz(H) ), 0.018), wood); // the mast
  own(cylAt(new V3(0, 0, -D + 0.04), new V3(0, H * 0.78, mz(H * 0.78) - 0.02), 0.014), wood); // the back leg, hinged on the mast's back
  const ly = Math.min(0.85, H * 0.48), cw = Math.min(W * 0.95, 0.6), ch = Math.min(H - ly - 0.12, cw * 1.25);
  own(new THREE.BoxGeometry(W * 0.9, 0.02, 0.07).translate(0, ly, mz(ly) + 0.03), wood); // the ledge
  const g = new THREE.BoxGeometry(cw, ch, 0.025).translate(0, ch / 2, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationX(-lean)); g.translate(0, ly + 0.01, mz(ly) + 0.045); own(g, cv); // the canvas, leaning back with the mast
  own(new THREE.BoxGeometry(0.12, 0.03, 0.06).translate(0, ly + 0.01 + ch * Math.cos(lean) + 0.012, mz(ly) + 0.045 - ch * Math.sin(lean) + 0.0), wood); // the top clamp
  if (easelSit()) { const z = 0.32, st = EASEL_STOOL, X = kit(group, steelM()); own(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 32).translate(0, st - 0.02, z), wood); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) X.rod(new V3(a * 0.09, st - 0.04, z + b * 0.09), new V3(a * 0.17, 0, z + b * 0.17), 0.011); X.rod(new V3(-0.15, 0.25, z + 0.15), new V3(0.15, 0.25, z + 0.15), 0.008); X.rod(new V3(-0.15, 0.25, z - 0.15), new V3(0.15, 0.25, z - 0.15), 0.008); } // the tall stool, its foot ring
}
DETAIL.easel = [{ k: 'epose', ko: '자세', en: 'Pose', opts: [['stand', '서서', 'Standing'], ['sit', '의자에 앉아', 'On a stool']], def: 'stand' }];
/* a swimming pool lane (or a whole pool of lanes) seen from the start end: the water level with the deck, the lane ropes of floats, the black lane line and T on the floor, a starting block at the head of each lane, the backstroke flags 5 m out */
function poolGeo(group, W, D, H) {
  const own = meshIn(group), n = S.style === 'six' ? 6 : 1, lw = 2.5, cz = -D / 2, water = new THREE.MeshPhysicalMaterial({ color: 0x5fb8de, roughness: 0.08, transparent: true, opacity: 0.85, clearcoat: 1 }), deck = new THREE.MeshStandardMaterial({ color: 0xe7e5df, roughness: 0.85 }), dark = new THREE.MeshStandardMaterial({ color: 0x1d2a44, roughness: 0.7 });
  const pw = n * lw, L = D - 0.6; own(new THREE.BoxGeometry(W, 0.004, D).translate(0, 0.002, cz), deck); own(new THREE.BoxGeometry(pw, 0.004, L).translate(0, 0.005, -0.6 - L / 2), water); // the deck and the water
  for (const e of [-1, 1]) own(new THREE.BoxGeometry(0.3, 0.03, L + 0.3).translate(e * (pw / 2 + 0.15), 0.015, -0.6 - L / 2), deck); own(new THREE.BoxGeometry(pw + 0.6, 0.03, 0.3).translate(0, 0.015, -0.45), deck); // the coping
  const ropeM = [new THREE.MeshStandardMaterial({ color: 0xd8302c, roughness: 0.5 }), new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.5 }), new THREE.MeshStandardMaterial({ color: 0x2d5fbf, roughness: 0.5 })];
  for (let i = 1; i < n; i++) { const x = -pw / 2 + i * lw, k = Math.round(L / 0.12); for (let j = 0; j < k; j++) { const z = -0.6 - (j + 0.5) * (L / k), m = j * (L / k) < 5 || j * (L / k) > L - 5 ? 0 : (j % 2 ? 1 : 2); own(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10).rotateX(Math.PI / 2).translate(x, 0.03, z), ropeM[m]); } own(new THREE.CylinderGeometry(0.006, 0.006, L + 0.3, 6).rotateX(Math.PI / 2).translate(x, 0.03, -0.6 - L / 2), ropeM[1]); } // the lane ropes (the floats threaded on a steel cable hooked at both ends over the coping): red for the last 5 m at each end
  for (let i = 0; i < n; i++) { const x = -pw / 2 + (i + 0.5) * lw; own(new THREE.BoxGeometry(0.25, 0.002, L - 4).translate(x, 0.008, -0.6 - L / 2), dark); own(new THREE.BoxGeometry(1, 0.002, 0.25).translate(x, 0.008, -0.6 - 2), dark); own(new THREE.BoxGeometry(1, 0.002, 0.25).translate(x, 0.008, -0.6 - L + 2), dark); // the lane line and its Ts
    const bz = -0.6 + 0.0; own(new RoundedBoxGeometry(0.5, 0.06, 0.6, 2, 0.01).rotateX(0.17).translate(x, 0.72, bz - 0.05), mats.foam); own(new THREE.BoxGeometry(0.4, 0.68, 0.06).translate(x, 0.34, -0.35), new THREE.MeshStandardMaterial({ color: 0xbfc4c8, roughness: 0.4, metalness: 0.6 })); // the starting block: a tilted platform on its post
    own(new THREE.BoxGeometry(0.3, 0.2, 0.02).translate(x, 0.45, -0.39), dark); } // its lane number plate, on the post's face toward the water
  for (const z of [-0.6 - 5, -0.6 - L + 5]) { for (const e of [-1, 1]) own(new THREE.CylinderGeometry(0.02, 0.02, 1.8, 8).translate(e * (pw / 2 + 0.25), 0.9, z), dark); own(new THREE.CylinderGeometry(0.004, 0.004, pw + 0.5, 6).rotateZ(Math.PI / 2).translate(0, 1.8, z), dark); for (let q = 0; q < Math.round(pw / 0.3); q++) { const fg = new THREE.BufferGeometry().setFromPoints([new V3(-0.1, 0, 0), new V3(0.1, 0, 0), new V3(0, -0.2, 0)]); fg.computeVertexNormals(); own(fg.translate(-pw / 2 + 0.15 + q * 0.3, 1.8, z), new THREE.MeshStandardMaterial({ color: q % 2 ? 0xffffff : 0xd8302c, side: THREE.DoubleSide })); } } // backstroke flags
}
DETAIL.pool = [];
NEWK.add('pool'); NEWGEO.pool = poolGeo;
/* animals, generic, standing side-on in front of the person, head to the +x side: one parametric quadruped (body, neck, head and muzzle, ears, legs, tail) set per kind */
const ANIMALS = {
  maltese: { c: 0xf4f1ea, legH: 0.2, bodyH: 0.44, bodyL: 0.62, hr: 0.2, sl: 0.5, ear: 'flop', tail: 'curl', legR: 0.05, fluff: 1.25 },
  jindo: { c: 0xd9a066, c2: 0xf3e6d2, legH: 0.34, bodyH: 0.36, bodyL: 0.62, hr: 0.15, sl: 0.9, ear: 'prick', tail: 'curl', legR: 0.04 },
  retriever: { c: 0xd8a85e, legH: 0.33, bodyH: 0.37, bodyL: 0.62, hr: 0.14, sl: 1.0, ear: 'flop', tail: 'plume', legR: 0.04, fluff: 1.08 },
  dachshund: { c: 0x7a4426, legH: 0.18, bodyH: 0.42, bodyL: 0.72, hr: 0.22, sl: 1.0, ear: 'flop', tail: 'straight', legR: 0.045 },
  husky: { c: 0x7e8288, c2: 0xf2f2ee, legH: 0.34, bodyH: 0.36, bodyL: 0.62, hr: 0.15, sl: 0.9, ear: 'prick', tail: 'plume', legR: 0.04, fluff: 1.08 },
  catT: { c: 0xb08a5c, c2: 0xefe6d6, legH: 0.29, bodyH: 0.39, bodyL: 0.62, hr: 0.17, sl: 0.3, ear: 'cat', tail: 'cat', legR: 0.034, stripes: 0x6e5236 },
  catB: { c: 0x1f1f22, legH: 0.29, bodyH: 0.39, bodyL: 0.62, hr: 0.17, sl: 0.3, ear: 'cat', tail: 'cat', legR: 0.034, eye: 0xd9c23a },
  catL: { c: 0xf2ede4, c2: 0xd8cdbd, legH: 0.25, bodyH: 0.43, bodyL: 0.62, hr: 0.18, sl: 0.25, ear: 'cat', tail: 'plume', legR: 0.035, fluff: 1.3 },
  horse: { c: 0x6b3f22, c2: 0x1e1612, legH: 0.39, bodyH: 0.29, bodyL: 0.6, hr: 0.075, sl: 2.6, ear: 'horse', tail: 'hair', legR: 0.027, neck: 0.45, hoof: 0x1e1a17 },
  cow: { c: 0xf4f2ee, c2: 0x1e1e20, legH: 0.32, bodyH: 0.43, bodyL: 0.64, hr: 0.12, sl: 1.5, ear: 'cow', tail: 'hair', legR: 0.032, neck: 0.12, hoof: 0x2a2624, patches: true },
  sheep: { c: 0xf1ece0, c2: 0x2b2522, legH: 0.29, bodyH: 0.47, bodyL: 0.66, hr: 0.14, sl: 0.75, ear: 'sheep', tail: 'straight', legR: 0.03, neck: 0.1, hoof: 0x1e1a17, wool: true },
  chicken: { bird: 'chicken', c: 0xb5582c, c2: 0xe8d9b8 },
  duck: { bird: 'duck', c: 0xf7f5ee, c2: 0xf0f0ea },
  pig: { c: 0xf0b8ae, legH: 0.25, bodyH: 0.55, bodyL: 0.7, hr: 0.2, sl: 0.7, ear: 'pig', tail: 'curl', legR: 0.05, snout: 0xe59a8f },
};
/* an implicit surface made into a mesh (surface nets): sdf(x, y, z) < 0 inside; col(x, y, z) gives each vertex its colour. One smooth skin, with no seams between the parts blended into it */
function sdfMesh(sdf, col, lo, hi, cs) {
  const nx = Math.ceil((hi.x - lo.x) / cs) + 1, ny = Math.ceil((hi.y - lo.y) / cs) + 1, nz = Math.ceil((hi.z - lo.z) / cs) + 1, val = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k);
  { // a narrow band: sampled on a coarse grid first, and only the blocks the surface can pass through sampled finely (far from it the sign is all that matters)
    const B = 4, thr = B * cs * 2.5, gx = Math.ceil((nx - 1) / B) + 1, gy = Math.ceil((ny - 1) / B) + 1, gz = Math.ceil((nz - 1) / B) + 1, cv0 = new Float32Array(gx * gy * gz), G = (a, b, c) => a + gx * (b + gy * c), fi = (a, n) => Math.min(a * B, n - 1), st = new Uint8Array(nx * ny * nz);
    for (let c = 0; c < gz; c++) for (let b = 0; b < gy; b++) for (let a = 0; a < gx; a++) cv0[G(a, b, c)] = sdf(lo.x + fi(a, nx) * cs, lo.y + fi(b, ny) * cs, lo.z + fi(c, nz) * cs);
    for (let c = 0; c < gz - 1; c++) for (let b = 0; b < gy - 1; b++) for (let a = 0; a < gx - 1; a++) {
      let mn = Infinity, mx = -Infinity; for (let q = 0; q < 8; q++) { const v = cv0[G(a + (q & 1), b + ((q >> 1) & 1), c + ((q >> 2) & 1))]; if (v < mn) mn = v; if (v > mx) mx = v; }
      const far = mn > thr ? thr : mx < -thr ? -thr : 0, i0 = a * B, j0 = b * B, k0 = c * B, i1 = fi(a + 1, nx), j1 = fi(b + 1, ny), k1 = fi(c + 1, nz);
      for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = I(i, j, k); if (st[q] === 2) continue; if (far) { if (!st[q]) { val[q] = far; st[q] = 1; } } else { val[q] = sdf(lo.x + i * cs, lo.y + j * cs, lo.z + k * cs); st[q] = 2; } } } }
  const cx = nx - 1, cy = ny - 1, C = (i, j, k) => i + cx * (j + cy * k), vid = new Int32Array(cx * cy * (nz - 1)).fill(-1), pos = [], cols = [], idx = [];
  const E = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const d = a ^ b; if (d === 1 || d === 2 || d === 4) E.push([a, b]); }
  const cv = new Float32Array(8), c3 = new THREE.Color();
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
    let neg = 0; for (let c = 0; c < 8; c++) { cv[c] = val[I(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))]; if (cv[c] < 0) neg++; }
    if (neg === 0 || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of E) { const va = cv[a], vb = cv[b]; if ((va < 0) === (vb < 0)) continue; const t = va / (va - vb); sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); sz += ((a >> 2) & 1) + t * (((b >> 2) & 1) - ((a >> 2) & 1)); n++; }
    const x = lo.x + (i + sx / n) * cs, y = lo.y + (j + sy / n) * cs, z = lo.z + (k + sz / n) * cs; vid[C(i, j, k)] = pos.length / 3; pos.push(x, y, z); c3.set(col(x, y, z)); cols.push(c3.r, c3.g, c3.b); }
  const quad = (a, b, c, d, out) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; const P = (q) => new V3(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]); if (P(a).distanceToSquared(P(c)) > P(b).distanceToSquared(P(d))) { const t = a; a = b; b = c; c = d; d = t; } /* split along the shorter diagonal */ const n = new V3().crossVectors(P(b).sub(P(a)), P(c).sub(P(a))); if (n.dot(out) < 0) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < cy; j++) for (let i = 0; i < cx; i++) { const v0 = val[I(i, j, k)], v1 = val[I(i + 1, j, k)]; if ((v0 < 0) !== (v1 < 0)) quad(vid[C(i, j - 1, k - 1)], vid[C(i, j, k - 1)], vid[C(i, j, k)], vid[C(i, j - 1, k)], new V3(v0 < 0 ? 1 : -1, 0, 0)); }
  for (let k = 1; k < nz - 1; k++) for (let j = 0; j < cy; j++) for (let i = 1; i < cx; i++) { const v0 = val[I(i, j, k)], v1 = val[I(i, j + 1, k)]; if ((v0 < 0) !== (v1 < 0)) quad(vid[C(i - 1, j, k - 1)], vid[C(i, j, k - 1)], vid[C(i, j, k)], vid[C(i - 1, j, k)], new V3(0, v0 < 0 ? 1 : -1, 0)); }
  for (let k = 0; k < nz - 1; k++) for (let j = 1; j < cy; j++) for (let i = 1; i < cx; i++) { const v0 = val[I(i, j, k)], v1 = val[I(i, j, k + 1)]; if ((v0 < 0) !== (v1 < 0)) quad(vid[C(i - 1, j - 1, k)], vid[C(i, j - 1, k)], vid[C(i, j, k)], vid[C(i - 1, j, k)], new V3(0, 0, v0 < 0 ? 1 : -1)); }
  { const h = cs * 0.25; for (let q = 0; q < pos.length; q += 3) for (let it = 0; it < 2; it++) { const x = pos[q], y = pos[q + 1], z = pos[q + 2], d = sdf(x, y, z), gx = (sdf(x + h, y, z) - d) / h, gy = (sdf(x, y + h, z) - d) / h, gz = (sdf(x, y, z + h) - d) / h, g2 = gx * gx + gy * gy + gz * gz; if (g2 < 1e-8) break; const k = Math.max(-cs * 0.5, Math.min(cs * 0.5, d / g2)); pos[q] -= gx * k; pos[q + 1] -= gy * k; pos[q + 2] -= gz * k; } } // each vertex settled onto the surface itself, so the grid's steps don't show as ripples
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); const nm = [], e = cs * 0.5; for (let q = 0; q < pos.length; q += 3) { const x = pos[q], y = pos[q + 1], z = pos[q + 2], n = new V3(sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)).normalize(); nm.push(n.x, n.y, n.z); } g.setAttribute('normal', new THREE.Float32BufferAttribute(nm, 3)); return g; // normals from the surface itself, smooth across folded quads
}
/* a drop ear as its own flap: an outline (side view, x y) filled by rings from a centre, two faces whose half thickness falls off
   to a rounded rim; laid on the side of the head at surfZ(x, y) (the widest the head gets above that point, so the flap hangs
   straight down off the cheek rather than tucking under the jaw) plus a gap that grows from the root (sunk in) to the free tip */
function flapGeo(outline, O, surfZ, yTop, yBot, gTop, gBot, th, s) {
  const NU = outline.length, NV = 14, pos = [], idx = [];
  for (const f of [1, -1]) { const b0 = pos.length / 3;
    for (let i = 0; i < NU; i++) for (let j = 0; j <= NV; j++) { const v = j / NV, x = O.x + (outline[i].x - O.x) * v, y = O.y + (outline[i].y - O.y) * v, t = Math.min(1, Math.max(0, (yTop - y) / (yTop - yBot))), g = gTop + (gBot - gTop) * Math.sqrt(t), h = th * Math.sqrt(Math.max(0, 1 - v ** 4)); pos.push(x, y, s * (surfZ(x, y) + g + f * h)); }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = b0 + i * (NV + 1) + j, b = b0 + ((i + 1) % NU) * (NV + 1) + j; if (f * s > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const hangZ = (side, yTop) => { const memo = new Map(); return (x, y) => { const k = Math.round(x * 5000) + "," + Math.round(y * 5000); if (memo.has(k)) return memo.get(k); let m = 0; for (let yy = yTop; yy >= y; yy -= 0.003) m = Math.max(m, side(x, yy)); m = Math.max(m, side(x, y)); memo.set(k, m); return m; }; }; // the widest the head is from the root down to y
const sdSmin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const sdEll = (x, y, z, c, r) => { const px = (x - c.x) / r.x, py = (y - c.y) / r.y, pz = (z - c.z) / r.z, k0 = Math.hypot(px, py, pz), k1 = Math.hypot(px / r.x, py / r.y, pz / r.z); return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(r.x, r.y, r.z); };
const sdCone = (x, y, z, a, b, ra, rb) => { const bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z, px = x - a.x, py = y - a.y, pz = z - a.z, t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t); };
/* a boxing glove made to this person's fist, in the hand's own frame (origin at the wrist, y to the knuckles, x out of the palm, z across): the padded mitt round the closed fingers, the thumb sewn to its side, the cuff up the wrist with its strap; mirror for the left hand */
function bgloveGeom(W, D, H, mirror) {
  const HD = S.A ? S.A.hd : null, V = V3, tz = mirror ? -1 : 1;
  if (!HD || !S.plan || !S.plan.hp || typeof fingerPts !== 'function') { const g = new THREE.SphereGeometry(1, 24, 16).scale(D / 2, H * 0.35, W / 2).translate(0, H * 0.15, 0); return g; }
  const L = HD.palmLen, pad = clamp((W - HD.palmW) / 2, 0.012, 0.045), segs = []; // the glove is the fist itself padded out: each finger bone, the palm and the thumb, swelled and blended into one mitt
  fingerPts(HD, S.plan.hp).forEach((d, i) => { const r = i < 4 ? HD.fingers[i].r : HD.thumb.r; for (let k = 0; k + 1 < d.length; k++) segs.push([new V(d[k].x, d[k].y, d[k].z * tz), new V(d[k + 1].x, d[k + 1].y, d[k + 1].z * tz), (r[Math.min(k, r.length - 1)] || 0.008), i === 4]); });
  const palm = [new V(0, L * 0.5, 0), new V(HD.palmT / 2, L / 2, HD.palmW / 2)], c0 = new V(0, -Math.min(0.09, (H - L) * 0.45), 0), c1 = new V(0, L * 0.25, 0), cr = Math.max(HD.palmW * 0.42, HD.palmT * 0.9) + pad * 0.55;
  const lace = dv('bclose') === 'lace', bk = new V(-HD.palmT * 0.3, L * 0.64, 0), bkr = new V(HD.palmT * 0.42 + pad * 1.15, L * 0.42 + pad * 0.55, HD.palmW * 0.48 + pad * 0.7), sy0 = c0.y * 0.82, sy1 = c0.y * 0.12;
  const parts = (x, y, z) => { let f = 1e9, t = 1e9; for (const [a, b, r, th] of segs) { const d = sdCone(x, y, z, a, b, r + pad, r + pad); if (th) t = Math.min(t, d); else f = sdSmin(f, d, pad * 2.6); }
    f = sdSmin(f, sdEll(x, y, z, palm[0], new V(palm[1].x + pad, palm[1].y + pad * 0.6, palm[1].z + pad)), pad * 2.2); // the mitt round the fingers and palm
    f = sdSmin(f, sdEll(x, y, z, bk, bkr), pad * 2); // the thick striking pad over the knuckles and the back of the hand
    f = sdSmin(f, Math.max(sdCone(x, y, z, c0, c1, cr, cr * 1.05), c0.y - y), pad * 1.5); // the cuff up the wrist, open at its end
    const st = 1e9;
    return { f, t: t - pad * 0.3, st }; };
  const sdf = (x, y, z) => { const q = parts(x, y, z); return Math.min(sdSmin(q.f, q.t, pad * 0.18), q.st); }; // the thumb padded and sewn on with a deep crease; the strap a layer over the cuff
  const base = new THREE.Color(mats.foam.color), dark = base.clone().multiplyScalar(0.62), seam = base.clone().multiplyScalar(0.45), oc = new THREE.Color();
  const col = (x, y, z) => { const q = parts(x, y, z); oc.copy(base);
    if (Math.abs(q.f - q.t) < 0.003) oc.copy(seam); // the seam round the thumb
    else if (x > HD.palmT * 0.9 && y > L * 0.3 && y < L * 0.95 && Math.abs(z) < HD.palmW * 0.35) oc.copy(dark); // the grip bar inside the curled fingers
    return oc.getHex(); };
  const lo = new V(-HD.palmT / 2 - pad, c0.y - cr, -HD.palmW / 2 - pad), hi = new V(HD.palmT / 2 + pad, L + pad, HD.palmW / 2 + pad); // the box round every finger joint, the palm and the cuff, with room for the padding: nothing of the fist cut open at its edge
  for (const [a, b, r] of segs) for (const q of [a, b]) { lo.min(q.clone().addScalar(-(r + pad))); hi.max(q.clone().addScalar(r + pad)); }
  lo.min(new V(-cr, c0.y - cr, -cr)); hi.max(new V(cr, c1.y, cr)); lo.addScalar(-pad * 1.5 - 0.01); hi.addScalar(pad * 1.5 + 0.01);
  const out = [sdfMesh(sdf, col, lo, hi, 0.0045).toNonIndexed()], put = (g, hex) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const c = new THREE.Color(hex), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set([c.r, c.g, c.b], i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); out.push(g); };
  const ring = (r0, r1, ya, yb, p0 = 0, pl = Math.PI * 2, n = 40) => new THREE.LatheGeometry([new THREE.Vector2(r0, ya), new THREE.Vector2(r1, ya + 0.0015), new THREE.Vector2(r1, yb - 0.0015), new THREE.Vector2(r0, yb)], n, p0, pl);
  put(new THREE.TorusGeometry(cr * 1.0 + 0.001, 0.0035, 8, 40).rotateX(Math.PI / 2).translate(0, c0.y + 0.002, 0), 0xf4f4f2); // the white binding round the open end of the cuff
  if (!lace) { const r0 = cr * 1.02, r1 = cr * 1.02 + 0.005; put(ring(r0, r1, sy0, sy1), 0xf4f4f2); put(ring(r1 - 0.001, r1 + 0.004, sy0 + 0.003, sy1 - 0.003, mirror ? Math.PI * 0.35 : Math.PI * 0.15, Math.PI * 0.5, 16), 0xe2e2de); // the hook-and-loop strap wrapped round the cuff, and its flap lapped over it
  }
  else { const n = 5, ya = c0.y + 0.012, yb = c1.y - 0.004, a0 = 0.42, rr = cr * 1.035, P = (a, y) => new V(Math.cos(a) * rr, y, Math.sin(a) * rr); // laces up the palm side of the cuff, eyelets either side
    for (let k = 0; k <= n; k++) { const y = ya + (yb - ya) * k / n; for (const a of [-a0, a0]) put(new THREE.TorusGeometry(0.0028, 0.0011, 6, 12).rotateY(Math.PI / 2 - a).translate(P(a, y).x, y, P(a, y).z), 0xc9c9c4);
      if (k < n) { const y2 = ya + (yb - ya) * (k + 1) / n; for (const [a, b] of [[-a0, a0], [a0, -a0]]) { const A = P(a, y), B = P(b, y2), m = A.clone().add(B).multiplyScalar(0.5).multiplyScalar(1.02); put(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, m, B), 8, 0.0014, 5), 0xf4f4f2); } } }
    const T = P(0, yb + 0.004); put(new THREE.TorusGeometry(0.008, 0.0013, 6, 16).translate(T.x, T.y + 0.006, T.z), 0xf4f4f2); } // tied off in a bow at the top
  let n = 0; out.forEach((g) => (n += g.attributes.position.count)); const P3 = new Float32Array(n * 3), N3 = new Float32Array(n * 3), C3 = new Float32Array(n * 3); let o = 0; for (const g of out) { P3.set(g.attributes.position.array, o * 3); N3.set(g.attributes.normal.array, o * 3); C3.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P3, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N3, 3)); G.setAttribute('color', new THREE.BufferAttribute(C3, 3)); return G;
}
function bgloveGeo(group, W, D, H) { const own = meshIn(group); BGL_PUNCH = 0; group.userData.canopy = { a: 0, dur: 0.8, afterReach: true, set(e) { BGL_PUNCH = e >= (this.le ?? 0) ? Math.sin(Math.PI * e) ** 1.5 : 0; this.le = e; } }; /* Play: the straight right goes out and comes back (only on the way in, not again when Play is undone) */ own(bgloveGeom(W, D, H, false), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, side: THREE.DoubleSide })); } // the right glove; the left is put on the left fist each frame
DETAIL.bglove = [MAT_ROW, { k: 'bclose', ko: '여밈', en: 'Closure', opts: [['velcro', '벨크로', 'Hook-and-loop'], ['lace', '끈', 'Laces']], def: 'velcro' }];
/* a pea whistle: the round drum at the far end, the mouthpiece running back to the lips along its top, the sound window cut in its top, a ring for the lanyard */
function whistleGeo(group, W, D, H) {
  const own = meshIn(group), r = H / 2, dk = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.6 });
  own(new THREE.CylinderGeometry(r, r, W, 32).rotateZ(Math.PI / 2).translate(0, r, -r), mats.foam); // the drum
  own(new RoundedBoxGeometry(W * 0.86, H * 0.42, D - r, 3, 0.003).translate(0, H - H * 0.21, -r - (D - r) / 2), mats.foam); // the mouthpiece along the top
  own(new THREE.BoxGeometry(W * 0.6, 0.0015, H * 0.3).translate(0, H + 0.0002, -r * 1.25), dk); // the sound window
  own(new THREE.BoxGeometry(W * 0.5, H * 0.14, 0.001).translate(0, H - H * 0.21, -D - 0.0002), dk); // the slot at the lips
  own(new THREE.TorusGeometry(0.0055, 0.0014, 8, 20).rotateY(Math.PI / 2).translate(0, r * 0.9, 0.004), mats.metal); // the lanyard ring
}
DETAIL.whistle = [MAT_ROW];
/* a hand megaphone: the flared horn at the front, the body with the speaker behind it, the mouthpiece with its rubber rim at the back toward the lips, a pistol grip under its middle with the talk trigger, a siren button on top */
function megaphGeo(group, W, D, H) {
  const own = meshIn(group), R = W / 2, ay = H - R, cz = -D / 2, white = new THREE.MeshStandardMaterial({ color: 0xf2f2ef, roughness: 0.5 }), dk = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.55 });
  const zb = -D * 0.46, zm = -D * 0.8, rb = R * 0.42, rm = R * 0.3;
  const pts = []; for (let k = 0; k <= 24; k++) { const t = k / 24, z = t * zb, rr = rb + (R - rb) * Math.pow(1 - t, 2.2); pts.push(new THREE.Vector2(rr, z)); } // the horn flaring out to its mouth
  { const g = new THREE.LatheGeometry(pts, 48); g.rotateX(Math.PI / 2); g.translate(0, ay, 0); g.applyMatrix4(new THREE.Matrix4().makeScale(1, 1, 1)); own(g, new THREE.MeshStandardMaterial({ color: white.color, roughness: 0.5, side: THREE.DoubleSide })); }
  { } // (the horn is open: its inside shows)
  own(new THREE.TorusGeometry(R, 0.004, 8, 48).translate(0, ay, -0.002), mats.foam); // the rim round its mouth
  own(new THREE.CircleGeometry(rb * 0.98, 32).translate(0, ay, zb + 0.002), dk); // the speaker deep in the horn
  own(new THREE.CylinderGeometry(rb, rb, zb - zm, 40).rotateX(Math.PI / 2).translate(0, ay, (zb + zm) / 2), mats.foam); // the body
  own(new THREE.CylinderGeometry(rm * 0.75, rb * 0.95, D + zm, 32).rotateX(Math.PI / 2).translate(0, ay, (zm - D) / 2), mats.foam); // tapering to the mouthpiece
  own(new THREE.TorusGeometry(rm * 0.78, 0.007, 10, 32).translate(0, ay, -D + 0.006), dk); own(new THREE.CircleGeometry(rm * 0.7, 28).rotateY(Math.PI).translate(0, ay, -D + 0.004), new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.9 })); // the rubber rim and the mic grille at the lips
  const hy0 = 0.004, hy1 = ay - rb * 0.6; own(new RoundedBoxGeometry(0.03, hy1 - hy0, 0.036, 3, 0.012).translate(0, (hy0 + hy1) / 2, cz), dk); // the pistol grip under its middle
  own(new RoundedBoxGeometry(0.012, 0.03, 0.012, 2, 0.004).translate(0, hy1 - 0.03, cz + 0.022), mats.foam); // the talk trigger under the forefinger
  own(new RoundedBoxGeometry(0.03, 0.01, 0.05, 2, 0.004).translate(0, ay + rb + 0.003, (zb + zm) / 2), dk); own(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 16).translate(0, ay + rb + 0.009, (zb + zm) / 2 - 0.01), new THREE.MeshStandardMaterial({ color: 0xd33b2c, roughness: 0.4 })); // the switch panel, its siren button
  own(new THREE.TorusGeometry(0.012, 0.003, 6, 16, Math.PI).rotateY(Math.PI / 2).translate(0, hy1 - 0.035, cz + 0.026), dk); // the trigger guard
}
DETAIL.megaph = [MAT_ROW];
/* thundersticks: an inflatable tube through the fist, most of it up past the thumb, rounded at both ends, a heat-sealed seam down its length */
function thunderGeom(W, D, H, mirror) {
  const HD = S.A ? S.A.hd : null, V = V3, tz = mirror ? -1 : 1, r = Math.min(W, D) / 2;
  let c = new V(0, 0, 0), dir = new V(0, 1, 0);
  if (HD && S.plan && S.plan.hp && typeof fingerPts === 'function') { const F = fingerPts(HD, S.plan.hp), ring = []; F.slice(0, 4).forEach((d) => d.forEach((p) => ring.push(new V(p.x, p.y, p.z * tz)))); const m = ring.reduce((a, p) => a.add(p), new V()).multiplyScalar(1 / ring.length); c = m.lerp(new V(HD.palmT / 2, HD.palmLen * 0.5, 0), 0.4); const th = F[4].reduce((a, p) => a + p.z * tz, 0) / F[4].length; dir = new V(0, 0, (Math.sign(th) || 1) * tz); } // the bore of the fist and which way the thumb is
  // squeezed a little where the fingers close on it
  const pts = [], L0 = -0.045, L1 = H + L0, nb = 10; for (let k = 0; k <= nb; k++) { const a = (k / nb) * Math.PI / 2; pts.push(new THREE.Vector2(r * Math.sin(a), L0 + r - r * Math.cos(a))); } for (let k = 1; k <= 40; k++) { const y = L0 + r + (k / 40) * (L1 - L0 - 2 * r), w = 1 - 0.55 * Math.exp(-(((y - 0.01) / 0.045) ** 2)); pts.push(new THREE.Vector2(r * w, y)); } for (let k = 1; k <= nb; k++) { const a = Math.PI / 2 - (k / nb) * Math.PI / 2; pts.push(new THREE.Vector2(r * Math.sin(a), L1 - r + r * Math.cos(a))); }
  const g = new THREE.LatheGeometry(pts, 40).scale(1, 1, 0.8); // an inflated poly tube is a flattened oval, not round
  const fw = 0.007, sh = new THREE.Shape(); sh.moveTo(pts[0].x * 0.9, pts[0].y); pts.forEach((p) => sh.lineTo(p.x + fw * Math.min(1, p.x / (r * 0.3)), p.y)); for (let i = pts.length - 1; i >= 0; i--) sh.lineTo(pts[i].x * 0.9, pts[i].y); // the heat-sealed edge that runs round each side, flat, past the swell
  const fin = new THREE.ExtrudeGeometry(sh, { depth: 0.0012, bevelEnabled: false }).translate(0, 0, -0.0006), finL = fin.clone().rotateY(Math.PI);
  const tab = new THREE.BoxGeometry(r * 1.1, 0.03, 0.0014).translate(0, L0 - 0.012, 0), valve = new THREE.CylinderGeometry(0.0028, 0.0028, 0.07, 8).translate(r * 0.3, L0 - 0.045, 0); // the flat sealed tab at the foot, and the straw valve it is blown up through
  const I4 = new THREE.Matrix4(), gs = mergeGeo([[g, I4], [fin, I4], [finL, I4], [tab, I4], [valve, I4]]);
  const q = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), dir); gs.applyQuaternion(q); gs.translate(c.x + r * 0.15, c.y, c.z); return gs;
}
let THB = 0; // how far the two thundersticks have swung together (0 apart to 1 touching)
function thunderGeo(group, W, D, H) { const own = meshIn(group); THB = 0; group.userData.canopy = { a: 0, dur: 1.8, afterReach: true, set(e) { THB = e >= (this.le ?? 0) ? Math.sin(3 * Math.PI * e) ** 2 : 0; this.le = e; } }; /* Play: bang, bang, bang */ own(thunderGeom(W, D, H, false), new THREE.MeshPhysicalMaterial({ color: mats.foam.color, roughness: 0.25, clearcoat: 0.6 })); } // the right one; the left is put in the left fist each frame
DETAIL.thunder = [];
NEWK.add('whistle'); NEWK.add('megaph'); NEWK.add('thunder'); Object.assign(NEWGEO, { whistle: (g, W, D, H) => (S.place === 'head' ? medalGeo(g, W, D, H) : whistleGeo(g, W, D, H)), megaph: megaphGeo, thunder: thunderGeo });
/* a fielder's glove, made round the open hand inside it (the right hand's frame: x out of the palm, y to the fingertips, the thumb to -z): a stall
   over each finger running on past its tip, the thumb's stall apart with a crease, a laced web between thumb and first finger, a padded heel
   and palm, the pocket hollowed on the palm side, a cuff open at the wrist with a strap over the back; leather in the product colour, laces darker */
function mittGeom(W, D, H) {
  const HD = S.A ? S.A.hd : null, V = V3;
  if (!HD || typeof fingerPts !== 'function') return new THREE.SphereGeometry(1, 24, 16).scale(D / 2, H * 0.45, W / 2).translate(0, H * 0.3, 0);
  const L = HD.palmLen, pad = 0.015, hp = MITT_HP(), pts = fingerPts(HD, hp), lenF = Math.max(...pts.slice(0, 4).map((d) => d[d.length - 1].y)), ext = clamp(H - 0.035 - lenF, 0.025, 0.09), fs = [], th = [];
  pts.forEach((d, i) => { const r = i < 4 ? HD.fingers[i].r : HD.thumb.r, rr = (k) => r[Math.min(k, r.length - 1)] || 0.008, out = i < 4 ? fs : th;
    for (let k = 0; k + 1 < d.length; k++) out.push([d[k], d[k + 1], rr(k) + pad, rr(k + 1) + pad]);
    const a = d[d.length - 2], b = d[d.length - 1], t = b.clone().sub(a).normalize(), e = b.clone().addScaledVector(t, i < 4 ? ext * (1 - 0.18 * Math.abs(i - 1.2) / 1.8) : ext * 0.55).add(new V(0.012, 0, 0)); out.push([b, e, rr(d.length - 2) + pad, rr(d.length - 2) + pad * 0.85]); });
  const thE = th[th.length - 1][1], idxM = pts[0][2].clone(), webC = thE.clone().lerp(idxM, 0.5).add(new V(0.012, 0, 0)), webR = new V(0.009, Math.max(0.035, thE.distanceTo(idxM) * 0.5), 0.034);
  const palmC = new V(0, L * 0.48, 0), palmR = new V(HD.palmT / 2 + pad, L * 0.6 + pad, HD.palmW / 2 + pad * 1.5), c0 = new V(0, -0.035, 0), c1 = new V(0, L * 0.2, 0), cr = Math.max(HD.palmW * 0.46, HD.palmT * 0.95) + pad * 0.7;
  const pk = new V(HD.palmT / 2 + pad + 0.055, L * 1.05, -0.01), pkr = 0.062;
  const parts = (x, y, z) => { let f = 1e9, t = 1e9; for (const [a, b, ra, rb] of fs) f = sdSmin(f, sdCone(x, y, z, a, b, ra, rb), pad * 1.5); /* the four stalls run together into one broad paddle, a shallow groove between */ for (const [a, b, ra, rb] of th) t = sdSmin(t, sdCone(x, y, z, a, b, ra, rb), pad * 0.7);
    const hand = sdSmin(sdSmin(f, sdEll(x, y, z, palmC, palmR), pad * 2), Math.max(sdCone(x, y, z, c0, c1, cr, cr * 1.04), c0.y - y), pad * 1.5), w = sdEll(x, y, z, webC, webR);
    return { body: sdSmin(hand, t, pad * 0.35), web: w, pocket: pkr - Math.hypot(x - pk.x, y - pk.y, z - pk.z), f, t }; };
  const sdf = (x, y, z) => { const q = parts(x, y, z); return Math.max(Math.min(q.body, q.web), q.pocket); };
  const base = new THREE.Color(mats.foam.color), lace = base.clone().multiplyScalar(0.42), webc = base.clone().multiplyScalar(0.8), oc = new THREE.Color();
  const col = (x, y, z) => { const q = parts(x, y, z); oc.copy(base);
    if (q.web < q.body - 0.001) { oc.copy((Math.floor((y + z) / 0.012) & 1) ? webc : lace); return oc.getHex(); } // the web: laced strips
    if (Math.abs(q.f - q.t) < 0.0025) oc.copy(lace); // the lacing where the thumb's stall meets the fingers'
    else if (y > lenF + ext * 0.55 && x < 0) oc.copy(lace); // the laces over the stall tips at the back
    else if (y < c0.y + 0.008) oc.copy(lace); // the binding round the cuff
    else if (x < -HD.palmT / 2 - pad * 0.4 && y > c0.y + 0.012 && y < c0.y + 0.04) oc.copy(base.clone().multiplyScalar(0.7)); // the strap across the back of the wrist
    return oc.getHex(); };
  const lo = new V(-HD.palmT / 2 - pad, c0.y - cr, -HD.palmW / 2 - pad), hi = new V(HD.palmT / 2 + pad, L + pad, HD.palmW / 2 + pad);
  for (const [a, b, ra, rb] of [...fs, ...th]) for (const [q, r] of [[a, ra], [b, rb]]) { lo.min(q.clone().addScalar(-r)); hi.max(q.clone().addScalar(r)); }
  lo.min(webC.clone().sub(webR)); hi.max(webC.clone().add(webR)); lo.min(new V(-cr, c0.y, -cr)); hi.max(new V(cr, c1.y, cr)); lo.addScalar(-0.01); hi.addScalar(0.01);
  const g = sdfMesh(sdf, col, lo, hi, 0.0042); return g.scale(1, 1, -1); /* made for the right hand, turned over for the left one it is worn on */
}
function mittGeo(group, W, D, H) { const own = meshIn(group); MITT_E = 0; group.userData.canopy = { a: 0, dur: 1.4, afterReach: true, set(e) { MITT_E = Math.sin(Math.PI * clamp(e, 0, 1)) ** 1.2; } }; /* Play: out and up for the catch, and back */
  own(mittGeom(W, D, H), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide })); }
DETAIL.mitt = [MAT_ROW];
NEWK.add('mitt'); NEWGEO.mitt = mittGeo;
NEWK.add('bglove'); NEWGEO.bglove = bgloveGeo;
/* a heavy punching bag hung from its stand: an L frame (base on the floor with weight plates, the upright at the back, the boom out over the bag), four chains to a swivel, the leather bag (the product colour) with its seams and bottom ring; Play: it swings back from a punch */
function heavybagGeo(group, W, D, H) {
  const own = meshIn(group), fm = frameMatOf(dv('fmat') || 'black', mats.foam), bagR = Math.min(0.2, W * 0.16), bagL = Math.min(1.2, H * 0.52), bz = -Math.max(bagR + 0.12, D * 0.32), pz = -D + 0.06, armY = H - 0.06, sq = 0.06;
  own(new THREE.BoxGeometry(sq, H, sq).translate(0, H / 2, pz), fm); // the upright
  own(new THREE.BoxGeometry(sq, sq, pz - bz < 0 ? bz - pz + 0.12 : 0.12).translate(0, armY, (bz + pz) / 2 + 0.03), fm); // the boom
  own(cylAt(new V3(0, armY - 0.45, pz + 0.03), new V3(0, armY - 0.03, pz + 0.45), 0.018), fm); // its brace
  own(new THREE.BoxGeometry(W * 0.9, sq, sq).translate(0, sq / 2, pz), fm); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(sq, sq, D * 0.9).translate(sx * W * 0.42, sq / 2, -D / 2 - 0.02), fm); own(new THREE.BoxGeometry(sq, sq, -pz).translate(0, sq / 2, pz / 2), fm); // the base: a cross bar and two feet out under the bag
  for (const sx of [-1, 1]) for (const k of [0, 1]) own(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 28).rotateZ(Math.PI / 2).translate(sx * (0.12 + k * 0.04), 0.2 + sq, pz + 0.045), new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.6 })); // weight plates on the base pegs
  for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 10).rotateZ(Math.PI / 2).translate(sx * 0.15, 0.2 + sq, pz + 0.045), fm);
  const sw = new THREE.Group(); sw.position.set(0, armY - sq / 2, bz); group.add(sw); const sown = meshIn(sw), steel = steelM(), chainL = armY - sq / 2 - 0.08 - (0.5 + bagL) - 0.02; // the bag swings from the boom
  sown(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 12).translate(0, -0.03, 0), steel); sown(new THREE.TorusGeometry(0.02, 0.005, 6, 16).translate(0, -0.07, 0), steel); // the swivel and ring
  const top = -0.08 - Math.max(0.2, chainL);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4, e = new V3(Math.cos(a) * bagR * 0.75, top, Math.sin(a) * bagR * 0.75); const n = Math.ceil(e.distanceTo(new V3(0, -0.075, 0)) / 0.013); for (let j = 0; j < n; j++) { const p = new V3(0, -0.075, 0).lerp(e, (j + 0.5) / n), dir = e.clone().sub(new V3(0, -0.075, 0)).normalize(); const lk = new THREE.TorusGeometry(0.008, 0.0022, 5, 10); lk.rotateY(j % 2 ? Math.PI / 2 : 0); lk.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir)); sown(lk.translate(p.x, p.y, p.z), steel); } } // four chains to the swivel
  const lea = mats.foam, prof = [new THREE.Vector2(0, 0), new THREE.Vector2(bagR * 0.9, 0), new THREE.Vector2(bagR, 0.03), new THREE.Vector2(bagR, bagL - 0.03), new THREE.Vector2(bagR * 0.9, bagL), new THREE.Vector2(0, bagL)];
  sown(new THREE.LatheGeometry(prof, 40).translate(0, top - bagL, 0), lea); // the bag
  const dark = new THREE.MeshStandardMaterial({ color: 0x1d1d1f, roughness: 0.6 });
  for (const y of [0.04, bagL - 0.04]) sown(new THREE.TorusGeometry(bagR * 0.995, 0.004, 6, 48).rotateX(Math.PI / 2).translate(0, top - bagL + y, 0), dark); // the stitched rims
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; sown(new THREE.BoxGeometry(0.004, bagL - 0.08, 0.004).translate(Math.cos(a) * bagR, top - bagL / 2, Math.sin(a) * bagR), dark); } // the side seams
  sown(new THREE.TorusGeometry(0.03, 0.006, 6, 16).translate(0, top - bagL - 0.03, 0), steel); // the D-ring underneath
  group.userData.canopy = { a: 0, dur: 1.6, set(e) { sw.rotation.x = -0.22 * Math.sin(e * Math.PI * 3) * (1 - e); } }; // Play: knocked back, it swings and settles
}
DETAIL.heavybag = [FRAME_ROW('black')];
NEWK.add('heavybag'); NEWGEO.heavybag = heavybagGeo;
/* a boxing ring: the platform (its skirt in the product colour) with the canvas on top, four corner posts with their pads (red, blue and two white), four ropes on each side joined by spacers, steps up at one corner */
function bringGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, ph = Math.min(1.0, H * 0.4), ins = Math.min(W, D) - 1.2, half = ins / 2, ap = (W - ins) / 2;
  const skirt = mats.foam, canvas = new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.95 }), rope = new THREE.MeshStandardMaterial({ color: 0xc8202a, roughness: 0.55 }), post = steelM(), dark = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.6 });
  own(new THREE.BoxGeometry(W, ph - 0.06, D).translate(0, (ph - 0.06) / 2, cz), skirt); // the platform's skirt
  own(new RoundedBoxGeometry(W + 0.02, 0.07, D + 0.02, 3, 0.025).translate(0, ph - 0.03, cz), canvas); // the padded canvas
  own(new THREE.BoxGeometry(ins * 0.25, 0.002, ins * 0.25).translate(0, ph + 0.006, cz), new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })); // the centre logo square
  const padC = [0xc8202a, 0xf1f1ee, 0x2547a8, 0xf1f1ee], ys = [0.46, 0.76, 1.07, 1.37], cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  cs.forEach(([sx, sz], i) => { const x = sx * half, z = cz + sz * half; own(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 14).translate(x, ph + 0.75, z), post); own(new RoundedBoxGeometry(0.16, 1.15, 0.16, 3, 0.04).translate(x * 0.985, ph + 0.82, z + (z - cz) * -0.015), new THREE.MeshStandardMaterial({ color: padC[i], roughness: 0.55 })); }); // posts and corner pads
  for (let i = 0; i < 4; i++) { const [ax, az] = cs[i], [bx, bz] = cs[(i + 1) % 4]; for (const y of ys) own(cylAt(new V3(ax * half, ph + y, cz + az * half), new V3(bx * half, ph + y, cz + bz * half), 0.017), rope); // the ropes
    for (const t of [1 / 3, 2 / 3]) { const x = (ax + (bx - ax) * t) * half, z = cz + (az + (bz - az) * t) * half; own(new THREE.BoxGeometry(0.05, ys[3] - ys[0] + 0.06, 0.05).translate(x, ph + (ys[0] + ys[3]) / 2, z), new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.6 })); } } // the spacer straps
  const st = 4, sd = 0.28; for (let k = 0; k < st; k++) { const h = ((k + 1) * ph) / (st + 1); own(new THREE.BoxGeometry(0.7, h, sd).translate(-W / 2 + ap + 0.6, h / 2, (st - k) * sd - sd / 2 + 0.0), dark); } // the steps up at the front left corner
  void ap;
}
DETAIL.bring = [];
NEWK.add('bring'); NEWGEO.bring = bringGeo;
/* a bird standing side-on, head to +x: body, neck and head one smooth skin with its wings folded on its sides and its tail; beak, eyes, comb and wattles (a hen) or a flat bill (a duck), two legs on spread toes (webbed for a duck) */
function birdGeo(group, W, D, H, A) {
  const own = meshIn(group), cz = -D / 2 - 0.18, V = V3, duck = A.bird === 'duck', legH = H * (duck ? 0.1 : 0.3), bL = W * 0.66, bH = H * (duck ? 0.5 : 0.45), bz = D / 2 * 0.9, bx = -W * 0.05, by = legH + bH * 0.5;
  const hr = H * (duck ? 0.085 : 0.08), hx = bx + bL * (duck ? 0.5 : 0.42), hy = H - hr * (duck ? 1.05 : 1.6) - (duck ? H * 0.12 : 0), nr = hr * 0.7;
  const body = [new V(bx, by, 0), new V(bL / 2, bH / 2, bz)], breast = [new V(bx + bL * 0.18, by - bH * 0.05, 0), new V(bL * 0.3, bH * 0.45, bz * 0.95)], N0 = new V(bx + bL * 0.3, by + bH * 0.15, 0), N1 = new V(hx - hr * 0.2, hy - hr * 0.3, 0);
  const tail0 = new V(bx - bL * 0.42, by + bH * (duck ? 0.12 : 0.2), 0), tail1 = new V(bx - bL * (duck ? 0.58 : 0.55), by + bH * (duck ? 0.32 : 0.75), 0);
  const sdf = (x, y, z) => { let d = sdEll(x, y, z, body[0], body[1]); d = sdSmin(d, sdEll(x, y, z, breast[0], breast[1]), bH * 0.3); d = sdSmin(d, sdCone(x, y, z, N0, N1, nr * 1.35, nr * 0.85), nr * 0.6); d = sdSmin(d, sdEll(x, y, z, new V(hx, hy, 0), new V(hr * 1.1, hr, hr * 0.85)), nr * 0.35); d = sdSmin(d, sdCone(x, y, z, tail0, tail1, bH * 0.22, bH * (duck ? 0.05 : 0.08)), bH * 0.2); return d; };
  const c1 = new THREE.Color(A.c), c2 = new THREE.Color(A.c2), dark = new THREE.Color(duck ? 0xe9e6dc : 0x3a2418), gold = new THREE.Color(0xd99a4a), oc = new THREE.Color();
  const col = (x, y, z) => { oc.copy(c1); if (!duck) { if (y < by - bH * 0.1) oc.copy(c2); if (x > hx - hr * 2.5 && y > by + bH * 0.2) oc.copy(gold); if (x < tail0.x + bL * 0.05 && y > by + bH * 0.1) oc.copy(dark); } return oc.getHex(); };
  const pad = hr * 1.5, cs = Math.max(W, H) / 100, g = sdfMesh(sdf, col, new V(-W / 2 - pad, legH * 0.5, -bz - pad), new V(W / 2 + pad, H + pad, bz + pad), cs); g.translate(0, 0, cz);
  own(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide })); // the bird
  const at = (p) => p.clone().add(new V(0, 0, cz)), feather = new THREE.MeshStandardMaterial({ color: duck ? 0xeae7de : 0x8e3f1f, roughness: 0.9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const wsh = new THREE.Shape(); wsh.moveTo(0, 0); wsh.bezierCurveTo(-bL * 0.2, bH * 0.16, -bL * 0.45, bH * 0.1, -bL * 0.58, -bH * 0.06); wsh.bezierCurveTo(-bL * 0.38, -bH * 0.16, -bL * 0.12, -bH * 0.18, 0, 0);
    const wg = new THREE.ExtrudeGeometry(wsh, { depth: bz * 0.06, bevelEnabled: true, bevelThickness: bz * 0.04, bevelSize: bz * 0.03, bevelSegments: 2, curveSegments: 10 }); const p = wg.attributes.position; const ox = bx + bL * 0.22, oy = by + bH * 0.08; for (let i = 0; i < p.count; i++) { const X = p.getX(i) + ox, Y = p.getY(i) + oy; let zs = 0; for (const [c, r] of [body, breast]) { const q = 1 - ((X - c.x) / r.x) ** 2 - ((Y - c.y) / r.y) ** 2; if (q > 0) zs = Math.max(zs, r.z * Math.sqrt(q)); } p.setZ(i, p.getZ(i) + zs + bz * 0.01); } wg.computeVertexNormals(); if (s < 0) wg.scale(1, 1, -1); /* each point laid on the body's side where it sits */
    own(wg.translate(ox, oy, cz), feather); } // the folded wings, close on the sides
  const eye = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.3 }), orange = new THREE.MeshStandardMaterial({ color: duck ? 0xf0a020 : 0xe2b13c, roughness: 0.5 }), red = new THREE.MeshStandardMaterial({ color: 0xd62a20, roughness: 0.55 });
  for (const s of [-1, 1]) own(new THREE.SphereGeometry(hr * 0.15, 12, 8).translate(...at(new V(hx + hr * 0.35, hy + hr * 0.2, s * hr * 0.78)).toArray()), eye); // the eyes
  if (duck) { own(new THREE.SphereGeometry(1, 18, 10).scale(hr * 0.75, hr * 0.16, hr * 0.42).translate(...at(new V(hx + hr * 1.35, hy - hr * 0.3, 0)).toArray()), orange); } // the flat bill
  else { own(new THREE.ConeGeometry(hr * 0.28, hr * 0.7, 10).rotateZ(-Math.PI / 2 - 0.25).translate(...at(new V(hx + hr * 1.25, hy - hr * 0.1, 0)).toArray()), orange); // the beak
    for (let i = 0; i < 5; i++) { const u = i / 4; own(new THREE.SphereGeometry(hr * (0.24 - Math.abs(u - 0.4) * 0.12), 10, 8).scale(0.8, 1.3, 0.35).translate(...at(new V(hx - hr * 0.6 + u * hr * 1.4, hy + hr * (0.95 + 0.25 * Math.sin(Math.PI * u)), 0)).toArray()), red); } // the comb along the crown
    for (const s of [-1, 1]) own(new THREE.SphereGeometry(hr * 0.2, 10, 8).scale(0.7, 1.4, 0.4).translate(...at(new V(hx + hr * 0.75, hy - hr * 0.9, s * hr * 0.12)).toArray()), red); } // the wattles under the beak
  for (const s of [-1, 1]) { const z = s * bz * 0.35, hip = new V(bx + bL * 0.05, by - bH * 0.25, z), ank = new V(bx + bL * 0.03, H * 0.012, z); own(cylAt(at(hip), at(new V(bx + bL * 0.06, legH * 0.85, z)), hr * 0.3), feather); own(cylAt(at(new V(bx + bL * 0.06, legH * 0.9, z)), at(ank), hr * (duck ? 0.12 : 0.09)), orange); // a feathered thigh, the bare shank
    for (const a of [-0.5, 0, 0.5]) { const tl = hr * (duck ? 1.0 : 1.1), e = new V(ank.x + Math.cos(a) * tl, 0.006, z + Math.sin(a) * tl); own(cylAt(at(new V(ank.x, 0.008, z)), at(e), hr * 0.06), orange); } own(cylAt(at(new V(ank.x, 0.008, z)), at(new V(ank.x - hr * 0.45, 0.006, z)), hr * 0.05), orange); // three toes forward, one back
    if (duck) { const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(Math.cos(-0.5) * hr, Math.sin(-0.5) * hr), new THREE.Vector2(hr * 1.05, 0), new THREE.Vector2(Math.cos(0.5) * hr, Math.sin(0.5) * hr)]); own(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2).translate(ank.x, 0.007, cz + z), new THREE.MeshStandardMaterial({ color: 0xf0a020, roughness: 0.5, side: THREE.DoubleSide })); } } // the web between a duck's toes
}
/* an animal standing side-on, head to +x: its body (chest, waist, rump), neck, skull and muzzle and its four legs (upper arm, forearm, pastern and paw in front; thigh, gaskin down to the hock, cannon and paw behind) all one smooth skin; ears, eyes, nose, hooves, tail and mane on it */
/* a retriever traced from a side-view reference: the outline of its trunk, neck and head is the reference's own silhouette (top and
   bottom line every 3 px of the picture, at life size, withers 58 cm), each upright slice through it an oval whose half width follows
   the body (hips, a slim loin, the broad ribcage, the shoulders, the neck, the skull, the muzzle); the legs, thighs, paws, tail and
   drop ears are added on that body where the reference has them, all blended into one smooth skin; then fitted to W x H x D */
function retrieverGeo(group, W, D, H) {
  const own = meshIn(group), V = V3, S0 = 0.0021245, cz = -D / 2 - 0.18;
  const P = (x, y, z = 0) => new V((x - 300) * S0, (463 - y) * S0, z); // a point of the reference picture (px) at life size
  const TOP = [464,476,488,500,508,514,520,525,530,534,538,542,546,549,551,553,555,557,559,561,562,563,564,564,565,565,565,565,565,565,565,564,564,563,563,562,562,561,561,560,559,559,559,559,558,557,557,557,557,557,557,557,557,557,557,557,558,559,559,560,561,563,564,566,567,568,569,570,572,573,575,577,580,583,586,590,593,596,599,601,603,605,608,611,616,621,628,635,644,652,661,671,680,689,698,707,716,724,733,741,748,754,760,764,768,771,773,775,777,777,778,778,778,777,777,776,775,774,773,771,769,767,764,760,756,752,747,741,732,722,712,704,698,695,692,689,686,682,678,673,670,667].map((v) => v / 1000), BOT = [360,356,345,332,321,318,317,317,315,314,312,311,309,308,306,304,303,301,300,298,296,295,293,292,290,287,282,278,278,283,294,308,322,334,344,351,353,352,351,348,345,342,338,334,329,325,321,317,315,313,310,308,306,304,302,300,297,295,293,291,289,288,286,284,283,281,280,279,278,276,275,274,272,271,271,269,268,267,269,270,272,273,274,275,276,277,278,279,280,282,283,284,286,288,291,294,298,302,305,310,315,321,328,336,344,353,363,375,398,433,482,526,559,576,586,591,594,596,597,598,599,599,598,598,597,596,596,595,595,595,595,595,595,596,597,599,603,609,616,624,632,639].map((v) => v / 1000), N = TOP.length, xa = (86 - 300) * S0, dx = 3 * S0;
  const WX = [86, 100, 130, 165, 200, 240, 280, 320, 350, 375, 400, 420, 440, 460, 475, 490, 505, 511].map((x) => (x - 300) * S0);
  const WB = [0.05, 0.09, 0.105, 0.098, 0.09, 0.11, 0.124, 0.125, 0.12, 0.112, 0.095, 0.06, 0.056, 0.048, 0.04, 0.035, 0.029, 0.018]; // half widths low in each slice
  const WT = [0.05, 0.085, 0.098, 0.092, 0.088, 0.1, 0.108, 0.106, 0.098, 0.08, 0.072, 0.072, 0.073, 0.066, 0.052, 0.038, 0.031, 0.018]; // and high in it
  const lerpT = (A, x) => { if (x <= WX[0]) return A[0]; for (let i = 1; i < WX.length; i++) if (x <= WX[i]) { const t = (x - WX[i - 1]) / (WX[i] - WX[i - 1]); return A[i - 1] + (A[i] - A[i - 1]) * t; } return A[A.length - 1]; };
  const prof = (A, x) => { const f = clamp((x - xa) / dx, 0, N - 1), i = Math.min(N - 2, Math.floor(f)), t = f - i; return A[i] + (A[i + 1] - A[i]) * t; };
  const xb = xa + dx * (N - 1);
  const trunk = (x, y, z) => { const xc = clamp(x, xa, xb), yt = prof(TOP, xc), yb = prof(BOT, xc), h = Math.max(0.004, (yt - yb) / 2), yc = (yt + yb) / 2, t = clamp((y - yb) / (yt - yb), 0, 1), s3 = t * t * (3 - 2 * t), w = lerpT(WB, xc) + (lerpT(WT, xc) - lerpT(WB, xc)) * s3, u = (y - yc) / h, d = (Math.hypot(u, z / w) - 1) * Math.min(h, w); const ox = x < xa ? xa - x : x > xb ? x - xb : 0; return ox ? Math.hypot(Math.max(d, 0), ox) : d; };
  const legs = [];
  for (const s of [-1, 1]) {
    legs.push({ thigh: [P(334, 318, s * 0.074), new V(0.055, 0.085, 0.045)], segs: [[P(330, 262, s * 0.07), P(343, 372, s * 0.077), 0.058, 0.031], [P(343, 372, s * 0.077), P(347, 420, s * 0.078), 0.031, 0.024], [P(347, 420, s * 0.078), P(351, 444, s * 0.078), 0.024, 0.022]], paw: P(358, 453, s * 0.078), k: 0.06 }); // a front leg: the shoulder and upper arm widening into the chest like the thigh behind, then a straight forearm with no knob at the elbow, the pastern
    legs.push({ thigh: [P(132, 318, s * 0.072), new V(0.075, 0.07, 0.05)], segs: [[P(128, 300, s * 0.075), P(142, 346, s * 0.075), 0.06, 0.045], [P(142, 346, s * 0.075), P(97, 385, s * 0.072), 0.042, 0.022], [P(97, 385, s * 0.072), P(108, 444, s * 0.072), 0.021, 0.02]], paw: P(117, 453, s * 0.072) }); // the hock is the bare angle where the gaskin meets the pastern: no added knob // a hind leg: the thigh, the gaskin back to the hock, the rear pastern
  }
  const tail = [], tailR = []; { const T0 = [P(93, 268), P(84, 290), P(74, 310), P(63, 330), P(48, 350)], R0 = [0.026, 0.02, 0.016, 0.012, 0.008], cv = new THREE.CatmullRomCurve3(T0); for (let i = 0; i <= 16; i++) { const u = i / 16, f = u * 4, j = Math.min(3, Math.floor(f)); tail.push(cv.getPoint(u)); tailR.push(R0[j] + (R0[j + 1] - R0[j]) * (f - j)); } } // the tail along one smooth curve, finely cut, so it bends without knuckles
  const EYER = new V(0.013, 0.009, 0.007), EYES = [-1, 1].map((sg) => { const e = P(466, 128); let z = 0; while (z < 0.2 && trunk(e.x, e.y, z) < 0) z += 0.0005; return new V(e.x, e.y, sg * (z + 0.001)); });
  const parts = (x, y, z) => {
    let b = trunk(x, y, z);
    for (const L of legs) { let d = 1e9; for (const [a, c, ra, rb] of L.segs) d = Math.min(d, sdCone(x, y, z, a, c, ra, rb)); // the segments meet end to end at the same radius: a plain union, as any blend there swells into a ring round the joint
      if (L.thigh) d = sdSmin(d, sdEll(x, y, z, L.thigh[0], L.thigh[1]), 0.04);
      if (L.hock) d = sdSmin(d, sdEll(x, y, z, L.hock, new V(0.016, 0.02, 0.015)), 0.012);
      const Q = L.paw; let pw = sdEll(x, y, z, Q, new V(0.036, 0.02, 0.03)); for (const t of [-0.75, -0.25, 0.25, 0.75]) pw = sdSmin(pw, sdEll(x, y, z, Q.clone().add(new V(0.028 - 0.008 * Math.abs(t), -0.004, t * 0.025)), new V(0.015, 0.015, 0.012)), 0.006);
      d = sdSmin(d, pw, 0.014); b = sdSmin(b, d, L.k || 0.035); }
    for (const E of EYES) b = -sdSmin(-b, sdEll(x, y, z, E, EYER), 0.006); // the eye sockets, so the eyes sit in under the brow
    let t = 1e9; for (let i = 0; i + 1 < tail.length; i++) t = Math.min(t, sdCone(x, y, z, tail[i], tail[i + 1], tailR[i], tailR[i + 1])); // end to end at matching radii, no rings
    b = sdSmin(b, t, 0.025);
    const e = 1e9; // the ears are their own flaps, below
    return { b, e }; };
  const sdf = (x, y, z) => { const q = parts(x, y, z); return sdSmin(q.b, q.e, 0.008); };
  const gold = new THREE.Color(0xcf9a52), light = new THREE.Color(0xe8c48c), dark = new THREE.Color(0xb07a38), out = new THREE.Color();
  const col = (x, y, z) => { const q = parts(x, y, z); out.copy(gold);
    const yb = prof(BOT, clamp(x, xa, xb)), yt = prof(TOP, clamp(x, xa, xb)), t = clamp((y - yb) / Math.max(0.01, yt - yb), 0, 1);
    out.lerp(light, (1 - t) * 0.35 * (x > xa && x < xb ? 1 : 0)); // paler underneath
    out.lerp(dark, clamp((t - 0.75) / 0.25, 0, 1) * 0.18); // a shade deeper along the top
    if (q.e < q.b + 0.002) out.lerp(dark, 0.3); // the ears deeper
    if (x > P(470, 0).x) out.lerp(light, 0.2); // the muzzle paler
    { const e = 0.003, a = sdf(x + e, y - e, z - e), b2 = sdf(x - e, y - e, z + e), c = sdf(x - e, y + e, z - e), f2 = sdf(x + e, y + e, z + e), n = new V(a - b2 - c + f2, -a - b2 + c + f2, -a + b2 - c + f2).normalize(); let ao = 0;
      for (const hh of [0.012, 0.035]) ao += clamp((hh - sdf(x + n.x * hh, y + n.y * hh, z + n.z * hh)) / hh, 0, 1); out.multiplyScalar(clamp(1 - ao * 0.25, 0.6, 1)); }
    return out.getHex(); };
  const L0 = (511 - 43) * S0, H0 = (463 - 97) * S0, D0 = 0.24, X0 = ((511 + 43) / 2 - 300) * S0;
  const g = sdfMesh(sdf, col, new V(-0.56, -0.003, -0.15), new V(0.5, 0.8, 0.15), 0.005);
  const fit = (geo) => geo.translate(-X0, 0, 0).scale(W / L0, H / H0, D / D0).translate(0, 0, cz);
  own(fit(g), new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.8, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xf0d39a).multiplyScalar(0.4), side: THREE.DoubleSide }));
  { const side = (x, y) => { let z = 0; if (trunk(x, y, 0) >= 0) return 0; while (z < 0.2 && trunk(x, y, z) < 0) z += 0.0005; return z; }; // the drop ears: a rounded triangle from a narrow root high on the skull behind the eye, its front edge down the cheek, its tip low and to the back, hanging clear of the face
    const OL = new THREE.CatmullRomCurve3([[415, 112], [432, 112], [443, 136], [448, 154], [442, 169], [423, 183], [410, 170], [408, 146], [409, 125]].map(([x, y]) => P(x, y)), true, 'centripetal').getSpacedPoints(64).slice(0, 64), yT = P(0, 112).y, yB = P(0, 183).y, hz = hangZ(side, yT);
    for (const sg of [-1, 1]) own(fit(flapGeo(OL, P(427, 148), hz, yT, yB, -0.004, 0.009, 0.0042, sg)), new THREE.MeshPhysicalMaterial({ color: 0xc08c48, roughness: 0.85, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xf0d39a).multiplyScalar(0.4), side: THREE.DoubleSide })); }
  const black = new THREE.MeshPhysicalMaterial({ color: 0x17110e, roughness: 0.35, clearcoat: 0.5 }), iris = new THREE.MeshPhysicalMaterial({ color: 0x2b1709, roughness: 0.15, clearcoat: 1 });
  for (const E of EYES) { const sg = Math.sign(E.z), n = new V(0.25, 0.1, sg).normalize(); // the eyes: dark almonds set in their sockets, only a low dome showing, with a soft sheen rather than a bead
    own(fit(new THREE.SphereGeometry(0.0095, 20, 14).scale(1.15, 0.72, 0.55).lookAt(n).translate(...E.clone().addScaledVector(n, -0.0045).toArray())), iris); }
  { const t = P(508, 151), ng = new THREE.SphereGeometry(0.021, 28, 20).scale(0.8, 0.72, 1), np = ng.attributes.position; // the nose, its nostrils pressed in as two commas on its front, not stuck on
    for (let k = 0; k < np.count; k++) { const x = np.getX(k), y = np.getY(k), z = np.getZ(k); for (const s of [-1, 1]) { const d = Math.hypot((y + 0.002) / 0.0042, (z - s * 0.0075) / 0.0034); if (x > 0.008 && d < 1) np.setX(k, x - 0.0035 * (1 - d * d)); } } ng.computeVertexNormals(); own(fit(ng.translate(t.x - 0.006, t.y, 0)), black); }
  for (const L of legs) for (const t of [-0.75, -0.25, 0.25, 0.75]) { const q = L.paw.clone().add(new V(0.043 - 0.008 * Math.abs(t), 0.002, t * 0.025)); own(fit(new THREE.ConeGeometry(0.004, 0.012, 6).rotateZ(-1.9).translate(...q.toArray())), black); } // the claws
  if (dv('harness') === 'on') { /* the harness: a strap round the ribcage behind the elbows and one round the neck, each laid on the coat, joined along the back, the leash ring on top */
    const ring = (c, u, v) => { const pts = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, d = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)); let r = 0.01; while (r < 0.4 && sdf(c.x + d.x * r, c.y + d.y * r, c.z + d.z * r) < 0) r += 0.002; pts.push(c.clone().addScaledVector(d, r + 0.005)); } return pts; };
    const strap = (pts, closed) => own(fit(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), closed ? 80 : 30, 0.0065, 6, closed)), mats.foam);
    const chest = ring(P(312, 255), new V(0, 1, 0), new V(0, 0, 1)); strap(chest, true);
    const ax = new V(0.45, 0.89, 0).normalize(), neck = ring(P(392, 222), new V(-ax.y, ax.x, 0), new V(0, 0, 1)); strap(neck, true);
    const top = (x0, y0) => { const q = new V(x0, y0, 0); while (q.y < 0.9 && sdf(q.x, q.y, 0) < 0) q.y += 0.002; return q.add(new V(0, 0.005, 0)); };
    const t0 = chest[0], t1 = neck[0]; strap([t0, top((t0.x * 2 + t1.x) / 3, t0.y), top((t0.x + t1.x * 2) / 3, (t0.y + t1.y) / 2), t1], false); // along the back
    own(fit(new THREE.TorusGeometry(0.014, 0.0025, 6, 18).translate(t0.x, t0.y + 0.014, 0)), steelM()); } // the leash ring
}
function animalGeo(group, W, D, H) {
  if (S.style === 'retriever') return retrieverGeo(group, W, D, H);
  if (typeof QUADS !== 'undefined' && QUADS[S.style]) return quadGeo(group, W, D, H, QUADS[S.style]);
  const own = meshIn(group), A = ANIMALS[S.style] || ANIMALS.jindo, cz = -D / 2 - 0.18, fl = A.fluff || 1, V = V3;
  if (A.bird) return birdGeo(group, W, D, H, A);
  const black = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.35 }), fur = new THREE.MeshStandardMaterial({ color: A.c, roughness: 0.85 });
  const legH = A.legH * H, bH = A.bodyH * H, bL = A.bodyL * W, hr = A.hr * H, bx = -W * 0.06, by = legH + bH / 2, bz = D / 2 * 0.86, lr = A.legR * H, hoof = !!A.hoof, cat = A.ear === 'cat', horse = A.ear === 'horse', pig = A.ear === 'pig';
  const longHead = horse || A.ear === 'cow', HL = hr * (horse ? 3.5 : 2.7), hAng = horse ? -0.9 : -0.75, Hd = new V(Math.cos(hAng), Math.sin(hAng), 0), Hn = new V(-Hd.y, Hd.x, 0); // a horse's or a cow's long head, held sloping down: one tapered section swept from the poll (HP) to the muzzle (HT)
  const hx = longHead ? W / 2 - HL * Hd.x - hr * (horse ? 0.6 : 0.75) : W / 2 - hr * (A.sl + 1) * 0.95, hy = H - hr * (A.ear === 'prick' || cat || horse ? 1.6 : 1.1), sl = A.sl * hr, mz = hr * (horse ? 0.55 : pig ? 0.6 : 0.5);
  const HP = new V(hx - hr * 0.1, hy - hr * 0.1, 0), HT = HP.clone().addScaledVector(Hd, HL), prof = horse ? { h: [[0, 0.95], [0.25, 0.85], [0.55, 0.56], [0.8, 0.47], [1, 0.5]], w: [[0, 0.62], [0.3, 0.64], [0.6, 0.4], [0.85, 0.38], [1, 0.44]], c: 0.25 } : { h: [[0, 0.9], [0.3, 0.85], [0.6, 0.7], [0.85, 0.62], [1, 0.62]], w: [[0, 0.8], [0.3, 0.88], [0.6, 0.62], [0.85, 0.62], [1, 0.72]], c: 0.15 };
  const pl = (tab, t) => { for (let i = 1; i < tab.length; i++) if (t <= tab[i][0]) { const [t0, v0] = tab[i - 1], [t1, v1] = tab[i], u = (t - t0) / (t1 - t0); return v0 + (v1 - v0) * u * u * (3 - 2 * u); } return tab[tab.length - 1][1]; };
  const headSweep = (x, y, z) => { const px = x - HP.x, py = y - HP.y, tr = (px * Hd.x + py * Hd.y) / HL, t = clamp(tr, 0, 1), h = pl(prof.h, t) * hr, w = pl(prof.w, t) * hr, cn = -prof.c * hr * Math.max(0, 1 - t / 0.5), a = px * Hn.x + py * Hn.y - cn; return Math.max((Math.hypot(a / h, z / w) - 1) * Math.min(h, w), (Math.abs(tr - 0.5) - 0.5) * HL); }; // the section deep at the jowl, broad at the forehead, slim down the face, the muzzle flaring a little
  const hEnd = pl(prof.h, 1) * hr, wEnd = pl(prof.w, 1) * hr, muzC = HT.clone().addScaledVector(Hd, -hEnd * 0.45);
  const tipX = longHead ? HT.x + Hd.x * hEnd * 0.4 - mz * 0.5 : hx + hr * 0.4 + sl + mz * 0.6, tipY = longHead ? HT.y + Hd.y * hEnd * 0.4 : hy - hr * 0.3, nr = Math.max(hr * 0.62, (A.neck || 0.1) * H * 0.16);
  const fx = bx + bL * 0.3, rx = bx - bL * 0.3, lz = bz * 0.52, pawY = hoof ? lr * 1.4 : lr * 0.7, infl = (fl - 1) * bH * 0.12;
  const chest = [new V(bx + bL * 0.22, by + bH * 0.02, 0), new V(bL * 0.3, bH * 0.5, bz * 0.95)], waist = [new V(bx - bL * 0.02, by + bH * (pig ? 0 : 0.08), 0), new V(bL * 0.3, bH * (pig ? 0.5 : 0.4), bz * (pig ? 0.98 : 0.82))], rump = [new V(bx - bL * 0.3, by + bH * 0.04, 0), new V(bL * 0.22, bH * 0.47, bz * 0.92)];
  const N0 = horse ? new V(bx + bL * 0.4, by + bH * 0.1, 0) : new V(bx + bL * 0.36, by + bH * 0.18, 0), N1 = longHead ? HP.clone().addScaledVector(Hn, -hr * 0.45).addScaledVector(Hd, -hr * 0.1) : new V(hx - hr * 0.45, hy - hr * 0.25, 0), skull = [new V(hx, hy, 0), new V(hr * 1.02, hr * 0.95, hr * 0.88)];
  const M0 = new V(hx + hr * 0.35, hy - hr * 0.28, 0), M1 = new V(tipX - mz * 0.5, tipY, 0);
  const legs = [], knobs = []; for (const z of [-lz, lz]) {
    if (hoof) { // a hoofed leg: elbow to the knee (the forearm tapering), a straight cannon to the fetlock, a short sloped pastern to the hoof; the hind leg's hock pointing back
      const el = new V(fx - bL * 0.07, legH * 1.02, z), kn = new V(fx - bL * 0.055, legH * 0.5, z), fk = new V(fx - bL * 0.055, legH * 0.17, z), ht = new V(fx - bL * 0.055 + lr * 0.55, pawY, z);
      legs.push([[new V(fx - bL * 0.03, by + bH * 0.12, z), el, lr * 2.1, lr * 1.4], [el, kn, lr * 1.35, lr * 0.8], [kn, fk, lr * 0.66, lr * 0.62], [fk, ht, lr * 0.66, lr * 0.74]]); knobs.push([kn, new V(lr * 0.9, lr * 1.15, lr * 0.85)], [fk.clone().add(new V(-lr * 0.12, 0, 0)), new V(lr * 0.92, lr * 0.85, lr * 0.82)]);
      const st = new V(rx + bL * 0.04, legH + bH * 0.1, z), hk = new V(rx - bL * 0.1, legH * 0.56, z), hf = new V(rx - bL * 0.085, legH * 0.17, z), hh = new V(rx - bL * 0.085 + lr * 0.55, pawY, z);
      legs.push([[new V(rx, by + bH * 0.12, z), st, lr * 2.4, lr * 1.7], [st, hk, lr * 1.6, lr * 0.75], [hk, hf, lr * 0.68, lr * 0.62], [hf, hh, lr * 0.66, lr * 0.74]]); knobs.push([hk.clone().add(new V(-lr * 0.45, lr * 0.15, 0)), new V(lr * 0.6, lr * 0.7, lr * 0.55)], [hf.clone().add(new V(-lr * 0.12, 0, 0)), new V(lr * 0.92, lr * 0.85, lr * 0.82)]);
      continue; }
    legs.push([[new V(fx - bL * 0.03, by + bH * 0.12, z), new V(fx - bL * 0.07, legH * 1.02, z), lr * 2.0, lr * 1.25], [new V(fx - bL * 0.07, legH * 1.02, z), new V(fx - bL * 0.01, legH * 0.27, z), lr * 1.2, lr * 0.82], [new V(fx - bL * 0.01, legH * 0.27, z), new V(fx + lr * 0.25, pawY, z), lr * 0.8, lr * 0.85]]); // the front leg: shoulder to elbow, forearm, pastern
    { const kn = new V(rx + bL * 0.04, legH + bH * 0.1, z); /* the stifle kept up inside the rump: no knob shows under the belly */ legs.push([[new V(rx, by + bH * 0.12, z), kn, lr * 2.3, lr * 1.6], [kn, new V(rx - bL * 0.08, legH * 0.36, z), lr * 1.45, lr * 0.75], [new V(rx - bL * 0.08, legH * 0.36, z), new V(rx - bL * 0.04 + lr * 0.25, pawY, z), lr * 0.75, lr * 0.85]]); } } // the hind leg: thigh to stifle, gaskin to the hock, cannon
  const foot = (L) => L[L.length - 1][1], lean = !pig && !A.wool && fl < 1.2, mus = []; // the masses under the skin that keep it from reading as clay: shoulder blade and forearm, the haunch, the withers
  if (lean) for (const s of [-1, 1]) { mus.push([new V(fx + bL * 0.01, by + bH * 0.04, s * bz * 0.58), new V(bL * 0.12, bH * 0.36, bz * 0.36), bH * 0.14]); mus.push([new V(rx - bL * 0.03, by + bH * 0.0, s * bz * 0.58), new V(bL * 0.17, bH * 0.4, bz * 0.38), bH * 0.16]); }
  if (lean) mus.push([new V(fx - bL * 0.03, by + bH * 0.42, 0), new V(bL * 0.15, bH * 0.13, bz * 0.3), bH * 0.16]);
  const eyeAt = (s) => longHead ? HP.clone().addScaledVector(Hd, HL * 0.2).addScaledVector(Hn, hr * 0.32).add(new V(0, 0, s * hr * 0.75)) : new V(hx + hr * 0.55, hy + hr * 0.22, s * hr * 0.6);
  const brows = (pig || A.wool) ? [] : [-1, 1].map((s) => [eyeAt(s).add(longHead ? new V(-hr * 0.02, hr * 0.13, -s * hr * 0.15) : new V(-hr * 0.05, hr * 0.18, -s * hr * 0.18)), new V(hr * 0.22, hr * 0.12, hr * 0.2)]);
  const kz = horse ? 1.55 : hoof ? 1.2 : 1.12; // the neck deeper than wide
  const sdf = (x, y, z) => {
    let d = sdEll(x, y, z, chest[0], chest[1]); d = sdSmin(d, sdEll(x, y, z, waist[0], waist[1]), bH * 0.3); d = sdSmin(d, sdEll(x, y, z, rump[0], rump[1]), bH * 0.3); d -= infl;
    for (const [c, r, k] of mus) d = sdSmin(d, sdEll(x, y, z, c, r), k);
    d = sdSmin(d, sdCone(x, y, z * kz, N0, N1, nr * (horse ? 1.9 : 1.35), nr * (horse ? 0.85 : 0.95)) / kz, nr * 0.8);
    let hd;
    if (longHead) { hd = headSweep(x, y, z); hd = sdSmin(hd, sdEll(x, y, z, HP.clone().addScaledVector(Hn, hr * 0.12), new V(hr * 0.62, hr * 0.62, hr * (horse ? 0.58 : 0.75))), hr * 0.25); // the poll and forehead
      hd = sdSmin(hd, sdEll(x, y, z, muzC, new V(hEnd * 1.0, hEnd * 1.0, wEnd * 0.98)), hEnd * 0.4); // the rounded muzzle
      if (horse) hd = sdSmin(hd, sdEll(x, y, z, HT.clone().addScaledVector(Hd, -hEnd * 0.9).addScaledVector(Hn, -hEnd * 0.85), new V(hEnd * 0.55, hEnd * 0.42, wEnd * 0.6)), hEnd * 0.3); } // the soft chin under the lips
    else { hd = sdEll(x, y, z, skull[0], skull[1]); hd = sdSmin(hd, sdCone(x, y, z, M0, M1, mz, mz * (pig ? 0.95 : 0.72)), hr * 0.35); }
    for (const [c, r] of brows) hd = sdSmin(hd, sdEll(x, y, z, c, r), hr * 0.15); // the brow over each eye
    d = sdSmin(d, hd - infl * 0.5, nr * 0.6);
    for (const L of legs) { let ld = 1e9; for (const [a, b, ra, rb] of L) ld = sdSmin(ld, sdCone(x, y, z, a, b, ra, rb), lr * (hoof ? 0.45 : 0.7));
      if (!hoof) { const f = foot(L); ld = sdSmin(ld, sdEll(x, y, z, new V(f.x + lr * 0.3, lr * 0.75, f.z), new V(lr * 1.3, lr * 0.75, lr * 1.05)), lr * 0.5); if (!pig && y < lr * 1.4) for (const t of [-0.72, -0.24, 0.24, 0.72]) ld = sdSmin(ld, sdEll(x, y, z, new V(f.x + lr * (1.15 - 0.2 * Math.abs(t)), lr * 0.5, f.z + t * lr), new V(lr * 0.42, lr * 0.45, lr * 0.3)), lr * 0.12); } // the paw and its four toes
      d = sdSmin(d, ld, lr * 1.6); }
    for (const [c, r] of knobs) d = sdSmin(d, sdEll(x, y, z, c, r), lr * 0.35); // knees, fetlocks, the point of the hock
    if (A.wool) { const bd = sdSmin(sdSmin(sdEll(x, y, z, chest[0], chest[1]), sdEll(x, y, z, waist[0], waist[1]), bH * 0.3), sdEll(x, y, z, rump[0], rump[1]), bH * 0.3); if (bd < bH * 0.35 && y > legH * 0.8) { const c = bH * 0.24, gx = x / c, gy = y / c, gz = z / c, ix = Math.floor(gx), iy = Math.floor(gy), iz = Math.floor(gz); let m = 9; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) { const X = ix + a, Y = iy + b, Z = iz + e, h = Math.sin(X * 127.1 + Y * 311.7 + Z * 74.7) * 43758.5453, j = h - Math.floor(h), k2 = Math.sin(X * 269.5 + Y * 183.3 + Z * 246.1) * 43758.5453, j2 = k2 - Math.floor(k2); const dx = gx - (X + 0.25 + 0.5 * j), dy = gy - (Y + 0.25 + 0.5 * j2), dz = gz - (Z + 0.5); m = Math.min(m, dx * dx + dy * dy + dz * dz); } const q = 1 - Math.min(1, Math.sqrt(m) / 0.9), puff = q * q * (3 - 2 * q); d = Math.min(d, bd - bH * 0.13 - bH * 0.06 * puff); } } // a sheep's fleece: a coat of soft round puffs over the body, the legs and face bare // a sheep's fleece: a lumpy coat over the body, the legs and face bare
    return d; };
  const c1 = new THREE.Color(A.c), c2 = new THREE.Color(A.c2 || A.c), cs3 = A.stripes ? new THREE.Color(A.stripes) : null, out = new THREE.Color();
  const patch = [[-0.22, 0.12, 1, 0.17], [0.18, 0.02, 1, 0.13], [0.05, 0.2, -1, 0.16], [-0.3, -0.05, -1, 0.12], [0.3, 0.3, 1, 0.1]];
  const col = (x, y, z) => { out.copy(c1);
    if (A.patches) { for (const [px, py, pz, r] of patch) { const dx = (x - (bx + px * bL)) / (bL * r * 1.2), dy = (y - (by + py * bH)) / (bH * r * 2), dz = z * pz > 0 ? 0 : 1; if (dx * dx + dy * dy + dz < 1) out.copy(c2); } if (headSweep(x, y, z) < hr * 0.3 && (x - HP.x) * Hd.x + (y - HP.y) * Hd.y > -hr * 0.6) out.copy(Math.abs(z) < hr * (0.2 + 0.08 * Math.sin(y * 40)) && (x - HP.x) * Hn.x + (y - HP.y) * Hn.y > 0 ? c1 : c2); } // a black face with a white blaze down its front
    else if (A.wool) { const bd = sdSmin(sdSmin(sdEll(x, y, z, chest[0], chest[1]), sdEll(x, y, z, waist[0], waist[1]), bH * 0.3), sdEll(x, y, z, rump[0], rump[1]), bH * 0.3); if (y < legH * 0.8 || bd > bH * 0.24) out.copy(c2); } // bare dark legs, neck and face: whatever lies off the fleece // bare dark legs and face
    else if (horse) { if (y < legH * 0.4) out.copy(c2); }
    else if (A.c2) { const ss = (e0, e1, v) => { const t = clamp((v - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }; /* soft-edged markings, blended, never cut in blocks */
      const belly = ss(by - bH * 0.02, by - bH * 0.28, y) * ss(rx - bL * 0.25, rx, x), face = ss(hx + hr * 0.05, hx + hr * 0.45, x) * ss(hy + hr * 0.25, hy - hr * 0.1, y), chestP = ss(fx - bL * 0.05, fx + bL * 0.12, x) * ss(by + bH * 0.2, by - bH * 0.05, y), sock = A.ear === 'prick' ? ss(legH * 0.45, legH * 0.2, y) : 0;
      out.lerp(c2, Math.max(belly, face, chestP, sock)); }
    if (cs3 && y > by - bH * 0.15) { const st = clamp((Math.sin((x / bL) * 34 + Math.sin(y * 40) * 0.6) - 0.15) / 0.5, 0, 1) * clamp((y - (by - bH * 0.15)) / (bH * 0.2), 0, 1) * clamp((fx + bL * 0.1 - x) / (bL * 0.1), 0, 1); out.lerp(cs3, st * 0.85); } // tabby stripes, soft at their edges, fading down the flanks
    if (cs3 && x > hx - hr * 0.3 && y > hy + hr * 0.3 && Math.sin(z * 260) > 0.6) out.copy(cs3);
    { const e = cs * 0.5, a = sdf(x + e, y - e, z - e), b = sdf(x - e, y - e, z + e), c = sdf(x - e, y + e, z - e), f = sdf(x + e, y + e, z + e), n = new V(a - b - c + f, -a - b + c + f, -a + b - c + f).normalize(); let ao = 0; // the creases darkened (a little occlusion), the back a touch darker than the belly
      for (const h of [0.035, 0.1]) { const q = h * Math.max(bH, hr * 2); ao += clamp((q - sdf(x + n.x * q, y + n.y * q, z + n.z * q)) / q, 0, 1); }
      out.multiplyScalar(clamp(1 - ao * 0.3, 0.5, 1) * (1.02 - 0.06 * clamp((y - by) / bH, 0, 1))); }
    return out.getHex(); };
  const pad = Math.max(lr, hr) * 1.2 + infl + (A.wool ? bH * 0.2 : 0), lo = new V(-W / 2 - pad, -0.002, -bz - pad - lr), hi = new V(W / 2 + pad, H + pad, bz + pad + lr), cs = Math.max(W, H) / (A.wool ? 150 : hoof ? 135 : 115);
  const g = sdfMesh(sdf, col, lo, hi, cs); g.translate(0, 0, cz); own(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: fl > 1 ? 1 : 0.8, sheen: 0.6, sheenRoughness: 0.55, sheenColor: new THREE.Color(A.c).lerp(new THREE.Color(0xffffff), 0.5).multiplyScalar(0.45), side: THREE.DoubleSide })); // the skin (both sides: a quad folded where the surface turns sharply is still drawn)
  const proj = (p) => { const q = p.clone(), e = cs * 0.5; for (let it = 0; it < 12; it++) { const d = sdf(q.x, q.y, q.z), gx = sdf(q.x + e, q.y, q.z) - sdf(q.x - e, q.y, q.z), gy = sdf(q.x, q.y + e, q.z) - sdf(q.x, q.y - e, q.z), gz = sdf(q.x, q.y, q.z + e) - sdf(q.x, q.y, q.z - e), n = new V(gx, gy, gz).normalize(); q.addScaledVector(n, -d); } return q; }; // onto the skin
  const nrm = (p) => { const e = cs * 0.5; return new V(sdf(p.x + e, p.y, p.z) - sdf(p.x - e, p.y, p.z), sdf(p.x, p.y + e, p.z) - sdf(p.x, p.y - e, p.z), sdf(p.x, p.y, p.z + e) - sdf(p.x, p.y, p.z - e)).normalize(); };
  const at = (p) => p.clone().add(new V(0, 0, cz));
  const eyeM = A.eye ? new THREE.MeshStandardMaterial({ color: A.eye, roughness: 0.2, emissive: A.eye, emissiveIntensity: 0.2 }) : black;
  for (const s of [-1, 1]) { const e = proj(eyeAt(s)), n = nrm(e); const er = hr * (cat ? 0.15 : longHead ? 0.15 : 0.11); own(new THREE.SphereGeometry(er, 16, 12).scale(1, cat ? 0.9 : horse ? 0.8 : 1, 0.7).lookAt(n).translate(...at(e.clone().addScaledVector(n, -hr * 0.03)).toArray()), eyeM); own(new THREE.SphereGeometry(er * 0.22, 8, 6).translate(...at(e.clone().addScaledVector(n, er * 0.62 - hr * 0.03).add(new V(er * 0.25, er * 0.35, 0))).toArray()), new THREE.MeshBasicMaterial({ color: 0xffffff })); } // the eyes, set into the skull, each with its catch-light
  { const t = proj(new V(tipX + mz, tipY + mz * 0.15, 0)), n = nrm(t);
    if (A.snout) own(new THREE.CylinderGeometry(mz * 0.85, mz * 0.85, mz * 0.25, 22).rotateZ(Math.PI / 2).translate(...at(t).toArray()), new THREE.MeshStandardMaterial({ color: A.snout, roughness: 0.6 })); // a pig's snout disc
    else if (horse) for (const s of [-1, 1]) { const q = proj(HT.clone().addScaledVector(Hd, -hEnd * 0.2).addScaledVector(Hn, hEnd * 0.35).add(new V(0, 0, s * wEnd * 0.7))), qn = nrm(q); own(new THREE.SphereGeometry(mz * 0.16, 12, 8).scale(1, 1.6, 0.4).lookAt(qn).translate(...at(q.addScaledVector(qn, -mz * 0.05)).toArray()), new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.6 })); } // a horse's nostrils, on the sides of the muzzle
    else { const cow = A.ear === 'cow', nr = mz * (cow ? 0.5 : cat ? 0.3 : 0.36), ng = new THREE.SphereGeometry(nr, 28, 20).scale(cat ? 0.5 : 0.62, cat ? 0.6 : 0.72, cat ? 0.85 : 1.05), np = ng.attributes.position; // the nose sunk half into the muzzle, its front flattened, the nostrils pressed in as two commas
      for (let k = 0; k < np.count; k++) { let x = np.getX(k); const y = np.getY(k), z = np.getZ(k); if (x > nr * 0.35) x = nr * 0.35 + (x - nr * 0.35) * 0.55; if (!cat) for (const sg of [-1, 1]) { const d = Math.hypot((y + nr * 0.08) / (nr * 0.22), (z - sg * nr * 0.38) / (nr * 0.17)); if (x > nr * 0.2 && d < 1) x -= nr * 0.16 * (1 - d * d); } np.setX(k, x); } ng.computeVertexNormals();
      own(ng.translate(...at(t.addScaledVector(n, -mz * 0.02)).toArray()), A.ear === 'cow' ? new THREE.MeshStandardMaterial({ color: 0xd9a6a0, roughness: 0.5 }) : cat && !A.eye ? new THREE.MeshStandardMaterial({ color: 0xc98a86, roughness: 0.45 }) : black); }
    if (cat) for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const w0 = proj(new V(tipX + mz * 0.2, tipY - mz * 0.25, s * mz * 0.5)), w1 = w0.clone().add(new V(hr * 0.35, k * hr * 0.12 + hr * 0.05, s * hr * 0.75)); own(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(at(w0), at(w0.clone().lerp(w1, 0.5).add(new V(0, hr * 0.05, 0))), at(w1)), 8, Math.max(0.0005, hr * 0.006), 4), new THREE.MeshStandardMaterial({ color: A.eye ? 0x8a8a8a : 0xf6f3ee, roughness: 0.5 })); } } // the nose; a cat's whiskers
  const furOf = (y) => new THREE.MeshStandardMaterial({ color: A.c, roughness: 0.9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { // the ears, rooted on the skull
    const poll = longHead ? HP.clone().addScaledVector(Hn, hr * 0.85).addScaledVector(Hd, -hr * 0.12) : new V(hx - hr * 0.2, hy + hr * 0.9, 0), root = proj(poll.clone().add(new V(0, 0, s * hr * (horse ? 0.36 : 0.5)))).add(new V(0, -hr * 0.05, 0));
    if (A.ear === 'prick' || cat || horse) { const eh = hr * (cat ? 0.75 : horse ? 0.85 : 0.85), ew = hr * (horse ? 0.24 : cat ? 0.42 : 0.38), sh = new THREE.Shape([new THREE.Vector2(-ew, 0), new THREE.Vector2(ew, 0), new THREE.Vector2(ew * 0.15, eh), new THREE.Vector2(-ew * 0.15, eh)]); const ge = new THREE.ExtrudeGeometry(sh, { depth: hr * 0.08, bevelEnabled: true, bevelThickness: hr * 0.04, bevelSize: hr * 0.04, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -hr * 0.04).rotateY(Math.PI / 2 + s * 0.35).rotateX(s * 0.18); own(ge.translate(...at(root).toArray()), fur);
      own(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-ew * 0.6, eh * 0.08), new THREE.Vector2(ew * 0.6, eh * 0.08), new THREE.Vector2(0, eh * 0.8)])).rotateY(Math.PI / 2 + s * 0.35).rotateX(s * 0.18).translate(...at(root.clone().add(new V(hr * 0.09, 0, 0))).toArray()), new THREE.MeshStandardMaterial({ color: 0xd9a7a0, roughness: 0.8, side: THREE.DoubleSide })); } // the pink inside
    else if (A.ear === 'flop') { const L = fl * (S.style === 'dachshund' ? 1.2 : 1), side = (x, y) => { let z = 0; if (sdf(x, y, 0) >= 0) return 0; while (z < hr * 2 && sdf(x, y, z) < 0) z += hr * 0.005; return z; }; // a drop ear: its own flap, a rounded triangle from a narrow root high on the skull, the tip low and back, hanging clear of the cheek
      const OL = new THREE.CatmullRomCurve3([[-0.5, 0.62], [-0.05, 0.64], [0.1, 0.25], [0.14, -0.15 * L], [0.04, -0.55 * L], [-0.32, -0.95 * L], [-0.58, -0.6 * L], [-0.62, -0.1], [-0.6, 0.35]].map(([u, v]) => new V(hx + u * hr, hy + v * hr, 0)), true, 'centripetal').getSpacedPoints(64).slice(0, 64), yT = hy + hr * 0.64, yB = hy - hr * 0.95 * L;
      own(flapGeo(OL, new V(hx - hr * 0.25, hy - hr * 0.1, 0), hangZ(side, yT), yT, yB, -hr * 0.04, hr * 0.12, hr * 0.045, s).translate(0, 0, cz), furOf()); }
    else if (A.ear === 'cow') { const ec = proj(HP.clone().addScaledVector(Hn, hr * 0.15).add(new V(0, 0, s * hr * 0.9))); own(new THREE.SphereGeometry(1, 14, 10).scale(hr * 0.3, hr * 0.13, hr * 0.48).rotateX(s * 0.25).translate(...at(ec.add(new V(0, 0, s * hr * 0.3))).toArray()), fur); own(new THREE.ConeGeometry(hr * 0.12, hr * 0.5, 10).rotateX(-s * 0.9).translate(...at(proj(HP.clone().addScaledVector(Hn, hr * 0.7).add(new V(0, 0, s * hr * 0.42))).add(new V(0, 0, s * hr * 0.1))).toArray()), new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.5 })); } // ears out to the sides and two short horns
    else if (A.ear === 'sheep') own(new THREE.SphereGeometry(1, 14, 10).scale(hr * 0.32, hr * 0.12, hr * 0.5).rotateX(s * 0.3).translate(...at(proj(new V(hx - hr * 0.2, hy + hr * 0.2, s * hr * 0.9)).add(new V(0, 0, s * hr * 0.3))).toArray()), new THREE.MeshStandardMaterial({ color: A.c2, roughness: 0.9 })); // ears out flat to the sides
    else if (pig) own(new THREE.ConeGeometry(hr * 0.42, hr * 0.75, 3).scale(1, 1, 0.3).rotateZ(-1.0).translate(...at(root.add(new V(hr * 0.25, hr * 0.15, 0))).toArray()), fur); }
  if (hoof) for (const L of legs) { const p = foot(L); own(new THREE.CylinderGeometry(lr * 0.82, lr * 1.0, pawY, 16).translate(p.x, pawY / 2, cz + p.z), new THREE.MeshStandardMaterial({ color: A.hoof, roughness: 0.5 })); } // the hooves under the cannons
  if (A.ear === 'cow') own(new THREE.SphereGeometry(1, 16, 12).scale(bL * 0.1, bH * 0.15, bz * 0.32).translate(bx - bL * 0.2, legH + bH * 0.02, cz), new THREE.MeshStandardMaterial({ color: 0xe8b2ab, roughness: 0.6 })); // the udder
  if (horse) { const mane = new THREE.MeshStandardMaterial({ color: A.c2, roughness: 0.95, side: THREE.DoubleSide }), ax = N1.clone().sub(N0).normalize(), up = new V(-ax.y, ax.x, 0), crest = []; // the mane: locks of hair falling from the crest down the near side of the neck, a ridge along the top, and the forelock over the brow
    const nb = 26; for (let i = 0; i <= nb; i++) { const t = i / nb, c = N1.clone().lerp(N0, 0.04 + t * 0.86).addScaledVector(up, nr * 3); crest.push(proj(c)); }
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crest.map((p) => p.clone().addScaledVector(nrm(p), nr * 0.03))), 60, nr * 0.07, 8).scale(1, 1, 1).translate(0, 0, cz), mane);
    for (const [lay, sc, dz] of [[0, 1.8, 0.018], [1, 1.25, 0.03]]) { const pos = [], idx = [], R = 5; // two layers of locks, the outer one shorter
      for (let i = 0; i <= nb; i++) { const B = crest[i], t = i / nb, L = nr * sc * (0.95 - 0.35 * t) * (0.85 + 0.25 * Math.sin(i * 2.7 + lay)); for (let r = 0; r <= R; r++) { const u = r / R, g = proj(B.clone().add(new V(-L * 0.15 * u, -L * u, nr * 1.1 * Math.sin(u * 1.3)))), p = g.addScaledVector(nrm(g), nr * (dz + 0.01 * (1 - u))); pos.push(p.x, p.y, p.z + cz); } }
      for (let i = 0; i < nb; i++) for (let r = 0; r < R; r++) { const a2 = i * (R + 1) + r, b2 = a2 + R + 1; idx.push(a2, b2, a2 + 1, b2, b2 + 1, a2 + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, mane); }
    for (const dz of [-0.25, 0, 0.25]) { const f = []; for (let k = 0; k <= 6; k++) { const u = k / 6, g = proj(HP.clone().addScaledVector(Hn, hr * (0.9 - 0.25 * u)).addScaledVector(Hd, HL * (-0.02 + 0.22 * u)).add(new V(0, 0, dz * hr * (0.4 + u)))); f.push(at(g.addScaledVector(nrm(g), hr * 0.03))); } const tg2 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(f), 16, hr * 0.06, 6); { const pa = tg2.attributes.position; for (let i = 0; i <= 16; i++) { const c = new THREE.CatmullRomCurve3(f).getPoint(i / 16), k = 1 - 0.75 * (i / 16); for (let j = 0; j <= 6; j++) { const q = i * 7 + j, v = new V().fromBufferAttribute(pa, q).sub(c).multiplyScalar(k).add(c); pa.setXYZ(q, v.x, v.y, v.z); } } tg2.computeVertexNormals(); } own(tg2, mane); } } // the forelock
  // the tail, off the top of the rump
  const r0 = proj(new V(rx - bL * 0.2, by + bH * 0.3, 0)), tr = Math.max(0.006, lr * (A.tail === 'plume' ? 0.9 : A.tail === 'cat' ? 0.62 : 0.55));
  const path = { curl: [[0, 0], [-0.4, 0.8], [0.2, 1.4], [0.8, 1.1]], up: [[0, 0], [-0.6, 0.5], [-0.7, 1.6], [-0.4, 2.6]], cat: [[0, 0], [-0.5, 0.15], [-0.85, 0.7], [-0.9, 1.5], [-0.75, 2.2], [-0.4, 2.55], [-0.1, 2.45]], plume: [[0, 0], [-0.8, 0.2], [-1.6, -0.1], [-2.2, -0.6]], straight: [[0, 0], [-1, -0.2], [-2, -0.5]], hair: [[0, 0], [-0.4, -0.6], [-0.5, -1.8], [-0.45, -3.2]] }[A.tail];
  const ts = A.tail === 'hair' ? bH * 0.5 : A.tail === 'curl' ? bH * 0.3 : bH * 0.33, tp = path.map(([u, v]) => new V(r0.x + u * ts, r0.y + v * ts, cz));
  const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp), 30, tr * (A.tail === 'hair' ? 1.4 : 1), 10); { const pa = tg.attributes.position, n = 31, m = 11; for (let i = 0; i < n; i++) { const u = i / (n - 1), c = new THREE.CatmullRomCurve3(tp).getPoint(u), k = A.tail === 'plume' ? 0.7 + 0.8 * Math.sin(Math.PI * Math.min(1, u * 1.1)) : A.tail === 'hair' ? 0.6 + u * 1.2 : A.tail === 'cat' ? 1.05 - 0.25 * u - 0.5 * Math.max(0, u - 0.9) / 0.1 : 1 - 0.55 * u; for (let j = 0; j < m; j++) { const q = i * m + j, v = new V().fromBufferAttribute(pa, q).sub(c).multiplyScalar(k).add(c); pa.setXYZ(q, v.x, v.y, v.z); } } tg.computeVertexNormals(); } // tapered (a plume full in the middle, a horse's tail spreading)
  own(tg, A.tail === 'hair' ? new THREE.MeshStandardMaterial({ color: A.c2 || A.c, roughness: 1 }) : fur);
  if (S.look === 'animal' && !cat && !hoof && !pig && dv('harness') === 'on') { const hm = mats.foam; // a dog's harness: a band round the chest behind the front legs, one round the neck, the leash ring on the back
    const hb = (x) => { const top = proj(new V(x, by + bH, 0)).y + 0.004, bot = proj(new V(x, by - bH, 0)).y - 0.004, sd = proj(new V(x, (top + bot) / 2, bz * 1.5)).z + 0.004; return { y: (top + bot) / 2, ry: (top - bot) / 2, rz: sd }; };
    const b1 = hb(fx - bL * 0.06); own(new THREE.TorusGeometry(1, 0.05, 8, 40).scale(b1.ry, b1.ry, b1.rz).rotateY(Math.PI / 2).translate(fx - bL * 0.06, b1.y, cz), hm);
    const nc = N0.clone().lerp(N1, 0.3); own(new THREE.TorusGeometry(nr * 1.3, nr * 0.14, 8, 24).rotateY(Math.PI / 2).rotateZ(-0.7).translate(nc.x, nc.y, cz), hm);
    own(new THREE.TorusGeometry(Math.max(0.008, H * 0.025), 0.0025, 6, 16).translate(fx - bL * 0.06, b1.y + b1.ry + H * 0.02, cz), steelM()); }
  void furOf;
}
DETAIL.animal = [{ k: 'harness', ko: '하네스', en: 'Harness', opts: [['off', '없음', 'Off'], ['on', '있음', 'On']], def: 'off', show: () => ['maltese', 'jindo', 'retriever', 'dachshund', 'husky'].includes(S.style) }];
NEWK.add('animal'); NEWGEO.animal = animalGeo;
/* a baseball field from home plate: the grass fan out to the fence, the dirt infield arc, the base paths and bases on the 27.43 m diamond, the pitcher's mound 18.44 m out, chalk foul lines, the batter's boxes */
function ballfieldGeo(group, W, D, H) {
  const own = meshIn(group), grass = new THREE.MeshStandardMaterial({ color: 0x5f9c4a, roughness: 0.95 }), dirt = new THREE.MeshStandardMaterial({ color: 0xc08a5a, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), grass2 = new THREE.MeshStandardMaterial({ color: 0x5f9c4a, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), dirt2 = new THREE.MeshStandardMaterial({ color: 0xc08a5a, roughness: 1, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }), chalk = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16 });
  const hz = -1.5, R = Math.min(D - 3, W / 2 / Math.sin(Math.PI / 4) - 2), b = 27.43, d2 = b / Math.SQRT2;
  const fan = (r, y, m, a0 = -Math.PI / 4, a1 = Math.PI / 4) => { const g = new THREE.CircleGeometry(r, 48, Math.PI / 2 + a0, a1 - a0).rotateX(-Math.PI / 2); g.translate(0, y, hz); own(g, m); }; // a fan from home, toward −z
  fan(R + 1.5, 0.001, grass, -Math.PI / 4 - 0.12, Math.PI / 4 + 0.12); { const pts = []; for (let k = 0; k <= 180; k++) { const f = -Math.PI + (k / 180) * 2 * Math.PI; let u = 18.44 + 29 * Math.cos(f), v = 29 * Math.sin(f); if (u < 0) u = 0; if (Math.abs(v) > u + 3) v = Math.sign(v) * (u + 3); pts.push(new THREE.Vector2(v, u)); } const g = new THREE.ShapeGeometry(new THREE.Shape(pts)).rotateX(-Math.PI / 2); g.translate(0, 0.002, hz); own(g, dirt); } // the outfield grass; the infield dirt out to the grass line 29 m (95 ft) round the pitcher's rubber
  for (const s2 of [-1, 1]) own(new THREE.PlaneGeometry(1.8, b).rotateX(-Math.PI / 2).translate(0, 0.004, -b / 2).applyMatrix4(new THREE.Matrix4().makeRotationY(-s2 * Math.PI / 4)).translate(0, 0, hz), dirt2); // the base paths home to first and to third
  const ig = new THREE.PlaneGeometry(b - 1.8, b - 1.8).rotateX(-Math.PI / 2).rotateY(Math.PI / 4).translate(0, 0.003, hz - d2); own(ig, grass2); // the infield grass inside the base paths
  own(new THREE.CircleGeometry(2.74, 28).rotateX(-Math.PI / 2).translate(0, 0.004, hz - 18.44), dirt2); own(new THREE.CylinderGeometry(1.2, 2.7, 0.25, 28).translate(0, 0.125, hz - 18.44), dirt); own(new THREE.BoxGeometry(0.61, 0.02, 0.15).translate(0, 0.26, hz - 18.44), chalk); // the mound and its rubber
  own(new THREE.CircleGeometry(4, 28).rotateX(-Math.PI / 2).translate(0, 0.004, hz), dirt2); const hp = new THREE.Shape([[-0.216, 0], [0.216, 0], [0.216, -0.216], [0, -0.432], [-0.216, -0.216]].map(([x, y]) => new THREE.Vector2(x, y))); own(new THREE.ShapeGeometry(hp).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0.006, hz), chalk); // home plate
  for (const [x, z] of [[d2, -d2], [0, -2 * d2], [-d2, -d2]]) own(new THREE.BoxGeometry(0.38, 0.08, 0.38).rotateY(Math.PI / 4).translate(x, 0.04, hz + z), chalk); // the bases
  for (const s of [-1, 1]) { const L = R; own(new THREE.BoxGeometry(0.08, 0.004, L).translate(0, 0.006, -L / 2).applyMatrix4(new THREE.Matrix4().makeRotationY(-s * Math.PI / 4)).translate(0, 0, hz), chalk); // the foul lines
    own(new THREE.BoxGeometry(1.22, 0.004, 1.83).translate(s * 0.9, 0.005, hz + 0.1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, transparent: true, opacity: 0.35, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16 })); // the batter's boxes
    const pz = hz - R * Math.cos(Math.PI / 4), px = s * R * Math.sin(Math.PI / 4); own(new THREE.CylinderGeometry(0.15, 0.15, 10, 10).translate(px, 5, pz), new THREE.MeshStandardMaterial({ color: 0xf2d33a, roughness: 0.5 })); } // the foul poles
  const fg = new THREE.CylinderGeometry(R + 1.5, R + 1.5, 2.4, 64, 1, true, Math.PI - Math.PI / 4 - 0.12, Math.PI / 2 + 0.24); fg.translate(0, 1.2, hz); own(fg, new THREE.MeshStandardMaterial({ color: 0x24533a, roughness: 0.8, side: THREE.DoubleSide })); // the outfield fence
}
DETAIL.ballfield = [];

/* a pilates reformer: a long frame on low feet, the padded carriage on rails with shoulder blocks and a headrest, the springs to the foot end, a padded footbar, two pulley posts at the head with the straps */
function reformerGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, wood = new THREE.MeshStandardMaterial({ color: 0xcaa274, roughness: 0.6 }), al = steelM(), pad = mats.foam, dark = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.6 });
  const fh = H * 0.55, rail = 0.05; // the frame top
  for (const s of [-1, 1]) { own(new THREE.BoxGeometry(W, rail, 0.06).translate(0, fh - rail / 2, cz + s * (D / 2 - 0.03)), wood); for (const x of [-1, 1]) own(new THREE.BoxGeometry(0.06, fh - rail, 0.06).translate(x * (W / 2 - 0.04), (fh - rail) / 2, cz + s * (D / 2 - 0.03)), wood); }
  for (const x of [-1, 1]) own(new THREE.BoxGeometry(0.06, rail, D).translate(x * (W / 2 - 0.03), fh - rail / 2, cz), wood); // the end rails
  const cw = Math.min(0.8, W * 0.34), cx = -W / 2 + 0.25 + cw / 2, ct = fh + 0.02; own(new RoundedBoxGeometry(cw, 0.08, D - 0.16, 3, 0.02).translate(cx, ct + 0.04, cz), pad); // the carriage
  for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.08, 0.14, 0.1, 3, 0.03).translate(cx + cw / 2 - 0.1, ct + 0.15, cz + s * 0.12), pad); // the shoulder blocks
  own(new RoundedBoxGeometry(0.16, 0.06, 0.28, 3, 0.02).rotateZ(0.25).translate(cx - cw / 2 + 0.05, ct + 0.1, cz), pad); // the headrest
  for (const s of [-1, 1]) for (const x of [cx - cw / 2 + 0.08, cx + cw / 2 - 0.08]) own(new THREE.BoxGeometry(0.06, 0.05, 0.04).translate(x, fh + 0.0, cz + s * 0.255), dark); // the carriage's wheels on the side rails
  own(new THREE.BoxGeometry(0.03, ct - fh + 0.09, 0.4).translate(cx + cw / 2 - 0.015, (ct + fh - 0.09) / 2 + 0.005, cz), dark); own(cylAt(new V3(cx + cw / 2 + W * 0.32, fh - 0.06, cz - (D / 2 - 0.05)), new V3(cx + cw / 2 + W * 0.32, fh - 0.06, cz + (D / 2 - 0.05)), 0.015), al); // the spring hooks under the carriage, the spring bar across the frame
  for (let i = 0; i < 5; i++) own(new THREE.CylinderGeometry(0.012, 0.012, W * 0.32, 10).rotateZ(Math.PI / 2).translate(cx + cw / 2 + W * 0.16, fh - 0.06, cz - 0.16 + i * 0.08), new THREE.MeshStandardMaterial({ color: [0xd8302c, 0x2d5fbf, 0x3bb54a, 0xf2c33a, 0xd8302c][i], roughness: 0.4, metalness: 0.4 })); // the springs
  const fx = W / 2 - 0.2, fy = fh + 0.35; for (const s of [-1, 1]) own(cylAt(new V3(fx + 0.1, fh, cz + s * (D / 2 - 0.08)), new V3(fx, fy, cz + s * (D / 2 - 0.08)), 0.015), al); own(new THREE.CylinderGeometry(0.03, 0.03, D - 0.12, 16).rotateX(Math.PI / 2).translate(fx, fy, cz), pad); // the footbar
  for (const s of [-1, 1]) { const px = -W / 2 + 0.04, pz = cz + s * (D / 2 - 0.03); own(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 12).translate(px, fh + 0.2, pz), al); own(new THREE.TorusGeometry(0.035, 0.008, 8, 16).translate(px + 0.03, fh + 0.4, pz), dark); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(px + 0.03, fh + 0.37, pz), new V3(cx, ct + 0.12, pz - s * 0.05), new V3(cx + cw / 2 - 0.1, ct + 0.1, pz - s * 0.08)]), 20, 0.004, 6), dark); } // the pulley posts and straps
}
DETAIL.reformer = [];
/* a desk-clamp arm rest: a C-clamp on the desk's front edge, a two-link swing arm under the desk top's level, a padded forearm cradle on a swivel, set level with the desk */
function armrestGeo(group, W, D, H) {
  const own = meshIn(group), al = steelM(), dark = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.6 }), pad = mats.foam; // the cradle rim about level with the desk top, so the forearm lies in it as the hand rests on the desk
  const dt = 0.03; // the desk top's thickness the clamp takes: the top jaw on it, the bottom jaw under it, the spine in front of the edge
  const kx = -0.1; own(new THREE.BoxGeometry(0.06, 0.01, 0.07).translate(kx, 0.005, -0.035), dark); own(new THREE.BoxGeometry(0.06, dt + 0.04, 0.014).translate(kx, 0.01 - (dt + 0.04) / 2, 0.007), dark); own(new THREE.BoxGeometry(0.06, 0.012, 0.07).translate(kx, -dt - 0.006, -0.035), dark); own(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 10).translate(kx, -dt - 0.03, -0.04), al); // off to the outside of the forearm, out of its way // the C-clamp round the desk edge: top jaw, spine, bottom jaw and its screw
  const cw = Math.min(0.115, W * 0.45), cl = Math.min(0.18, D * 0.6), cz = cl / 2 + 0.045, cb = 0.012; // the trough's bottom level with the desk top just past its edge, so the forearm reaching to the mouse lies in it, from the wrist back toward the elbow // the cradle: its width, length, centre (wholly in front of the desk edge) and the underside of its trough
  const p0 = new V3(kx, -0.025, 0.014), p1 = new V3(kx * 0.6, -0.025, Math.max(0.06, cz * 0.6)), p2 = new V3(W * 0.05, cb - 0.016, cz); // the arm kept up tight under the cradle, clear of the sitter's thighs
  own(cylAt(p0, p1, 0.011), al); own(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 14).translate(p1.x, p1.y + 0.004, p1.z), dark); own(cylAt(p1, new V3(p1.x, p2.y, p1.z), 0.011), al); own(cylAt(new V3(p1.x, p2.y, p1.z), p2, 0.011), al); // the swing arm out from the clamp, past the edge, its joints
  own(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 14).translate(p2.x, cb - 0.008, cz), dark); // the swivel post up under the cradle, its top at the trough's underside
  const sh = new THREE.Shape(); sh.absarc(0, 0, cw / 2, Math.PI, 2 * Math.PI, false); sh.lineTo(cw / 2 - 0.008, 0); sh.absarc(0, 0, cw / 2 - 0.008, 0, -Math.PI, true); // a U trough
  own(new THREE.ExtrudeGeometry(sh, { depth: cl, bevelEnabled: false, curveSegments: 16 }).translate(0, cw / 2, -cl / 2).rotateX(-0.16).translate(p2.x, cb, cz), pad); // the forearm cradle, its length toward the person, swung out a little along the forearm (the elbow sits wider than the hand on the mouse)
  if (S.A && S.A.seated && S.mode === 'use') { /* the mouse the hand works, just past the desk's edge in line with the cradle (the desk's own blob mouse is left out) */
    const sub = new THREE.Group(), off = new V3(p2.x + 0.004, 0, -0.03); mouseGeo(sub, 0.062, 0.112, 0.038); const seen = new Set(), blk = mats.stemBlack;
    sub.traverse((o) => { if (!o.isMesh) return; if (!seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.translate(off.x, off.y, off.z); } if (o.material === mats.foam) o.material = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.45 }); });
    while (sub.children.length) group.add(sub.children[0]); const u = sub.userData;
    group.userData.mouseBody = u.mouseBody; group.userData.mouseSize = u.mouseSize; group.userData.hump = u.hump && u.hump.clone().add(off); group.userData.wheel = u.wheel && u.wheel.clone().add(off); group.userData.sideBtns = (u.sideBtns || []).map(([c, h]) => [c.clone().add(off), h]); void blk; }
}
DETAIL.armrest = [];
NEWK.add('armrest'); NEWGEO.armrest = armrestGeo;
/* a notebook open on the desk: two page blocks either side of the binding (a spiral of wire rings, or a stitched gutter), ruled or plain pages; a sketchbook bound along its top edge, opened up and over */
function notebookGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = S.style || 'spiral', page = new THREE.MeshStandardMaterial({ color: 0xfbfaf5, roughness: 0.95 }), cover = mats.foam, wire = steelM();
  const ruled = st !== 'sketch' ? texOnce('nbRuled', 256, 256, (x, w, h) => { x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a9c3df'; x.lineWidth = 2; for (let y = 24; y < h; y += 16) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } x.strokeStyle = '#e59a9a'; x.beginPath(); x.moveTo(30, 0); x.lineTo(30, h); x.stroke(); }) : null;
  const pm = ruled ? new THREE.MeshStandardMaterial({ map: ruled, roughness: 0.95 }) : page;
  if (st === 'sketch') { const ph = D / 2; // bound along the top: the cover flipped up behind, the drawing page in front
    own(new THREE.BoxGeometry(W, 0.003, ph).translate(0, 0.0015, cz + ph / 2), cover); own(new THREE.BoxGeometry(W - 0.004, H - 0.003, ph - 0.004).translate(0, 0.003 + (H - 0.003) / 2, cz + ph / 2), page);
    own(new THREE.BoxGeometry(W, 0.003, ph).translate(0, 0.0015, cz - ph / 2), cover); own(new THREE.BoxGeometry(W - 0.004, 0.004, ph - 0.004).translate(0, 0.005, cz - ph / 2), page);
    const n = Math.round(W / 0.012); for (let i = 0; i < n; i++) own(new THREE.TorusGeometry(0.006, 0.0008, 6, 14).rotateY(Math.PI / 2).translate(-W / 2 + 0.008 + i * (W - 0.016) / (n - 1), 0.006, cz), wire); return; }
  const pw = W / 2 - (st === 'spiral' ? 0.008 : 0.002);
  for (const s of [-1, 1]) { const x = s * (W / 2 - pw / 2); own(new THREE.BoxGeometry(pw + 0.003, 0.002, D).translate(x, 0.001, cz), cover);
    const g = new THREE.BoxGeometry(pw, H - 0.002, D - 0.004, 8, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + pw / 2) / pw, k = s < 0 ? 1 - u : u; if (p.getY(i) > 0) p.setY(i, p.getY(i) + 0.003 * Math.sin(Math.PI * Math.min(1, k * 1.2))); } g.computeVertexNormals(); own(g.translate(x, 0.002 + (H - 0.002) / 2, cz), page); // the page block, curving up a little off the binding
    own(new THREE.PlaneGeometry(pw - 0.004, D - 0.008).rotateX(-Math.PI / 2).translate(x, H + 0.0035, cz), pm); } // the top page
  if (st === 'spiral') { const n = Math.round(D / 0.009); for (let i = 0; i < n; i++) own(new THREE.TorusGeometry(0.006, 0.0008, 6, 14).translate(0, H * 0.6, cz - D / 2 + 0.006 + i * (D - 0.012) / (n - 1)), wire); } // the spiral rings
  else own(new THREE.BoxGeometry(0.0015, 0.0005, D - 0.01).translate(0, H + 0.0012, cz), new THREE.MeshStandardMaterial({ color: 0xd8d6cf })); // the stitched gutter
}
DETAIL.notebook = [{ k: 'pen', ko: '펜', en: 'Pen', opts: [['ball', '볼펜', 'Ballpoint'], ['pencil', '연필', 'Pencil'], ['fountain', '만년필', 'Fountain']], def: 'ball' }];
NEWK.add('notebook'); NEWGEO.notebook = notebookGeo;
DETAIL.vr = (DETAIL.vr || []).concat([{ k: 'vrctl', ko: '컨트롤러', en: 'Controllers', opts: [['on', '손에 들기', 'In hands'], ['off', '없음', 'None']], def: 'on' }]);
/* a golf stand bag: a padded tube leaning back on its two fold-out legs, the club heads out of the top under their head covers, a side pocket, a shoulder strap; or a cart bag standing upright on a flat base */
function golfbagGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, stand = S.style !== 'cart', r = Math.min(W, D) * (stand ? 0.4 : 0.44), dark = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.6 }), steel = steelM(), tilt = stand ? 0.22 : 0.04;
  const bag = new THREE.Group(); bag.position.set(0, 0, cz + (stand ? r * 0.6 : 0)); bag.rotation.x = -tilt; group.add(bag); const ob = meshIn(bag), bh = (H - 0.18) / Math.cos(tilt);
  ob(new THREE.CylinderGeometry(r, r * 0.92, bh, 28).translate(0, bh / 2, 0), mats.foam); ob(new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.04, 28).translate(0, 0.02, 0), dark); ob(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.05, 28).translate(0, bh - 0.025, 0), dark); // the tube, its base and top cuff
  ob(new RoundedBoxGeometry(r * 1.1, bh * 0.4, r * 0.5, 3, 0.03).translate(0, bh * 0.4, r * 0.85), mats.foam); // the side pocket, on the front
  const heads = [[-0.4, 0.3, 0.16, 0x232427], [0.35, 0.32, 0.17, 0x2d5fbf], [0, -0.35, 0.18, 0x232427], [-0.1, 0.05, 0.12, 0xd9d9d9], [0.38, -0.2, 0.1, 0xd9d9d9], [-0.4, -0.18, 0.11, 0xd9d9d9]];
  for (const [x, z, h, c] of heads) { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }); ob(new THREE.CylinderGeometry(0.007, 0.007, h, 8).translate(x * r, bh + h / 2, z * r), steel); if (h > 0.14) ob(new THREE.SphereGeometry(0.05, 16, 12).scale(1, 0.85, 1.1).translate(x * r, bh + h + 0.03, z * r), m); else ob(new RoundedBoxGeometry(0.07, 0.03, 0.025, 2, 0.008).translate(x * r + 0.02, bh + h + 0.01, z * r), m); } // woods under covers, irons
  ob(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-r, bh * 0.85, 0), new V3(-r - 0.06, bh * 0.55, 0.02), new V3(-r, bh * 0.25, 0)]), 20, 0.012, 6), dark); // the strap down the back side
  if (stand) for (const s of [-1, 1]) { const top = new V3(s * r * 0.6, H * 0.6, cz - r * 0.2), foot = new V3(s * (r + 0.1), 0, cz - 0.35); own(cylAt(top, foot, 0.006), steel); own(new THREE.SphereGeometry(0.012, 10, 8).translate(foot.x, 0.01, foot.z), dark); } // the stand's legs, out behind
}
DETAIL.golfbag = [];
/* a mini golf hole: a carpet lane with low timber edges, a ramp, a windmill-free bank and a cup with its flag at the far end, a ball on the tee mat */
function minigolfGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, turf = new THREE.MeshStandardMaterial({ color: 0x3f9a4a, roughness: 0.95 }), wood = new THREE.MeshStandardMaterial({ color: 0xc8a06a, roughness: 0.7 }), lw = W - 0.16;
  own(new THREE.BoxGeometry(lw, 0.03, D - 0.16).translate(0, 0.015, cz), turf); // the felt
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.08, 0.12, D).translate(s * (W / 2 - 0.04), 0.06, cz), wood); for (const z of [-0.04, -D + 0.04]) own(new THREE.BoxGeometry(W, 0.12, 0.08).translate(0, 0.06, z), wood); // the timber edges
  const rz = cz + 0.2, rl = 0.6; const ramp = new THREE.BoxGeometry(lw * 0.6, 0.02, rl); ramp.rotateX(0.18); own(ramp.translate(0, 0.08, rz), turf); own(new THREE.BoxGeometry(lw * 0.6, 0.11, 0.3).translate(0, 0.055, rz - rl / 2 - 0.15), turf); const ramp2 = new THREE.BoxGeometry(lw * 0.6, 0.02, rl); ramp2.rotateX(-0.18); own(ramp2.translate(0, 0.08, rz - rl - 0.3), turf); // the ramp up over a hump
  const hz = -D + 0.5; own(new THREE.CylinderGeometry(0.054, 0.054, 0.002, 24).translate(0.1, 0.031, hz), new THREE.MeshStandardMaterial({ color: 0x111111 })); own(new THREE.CylinderGeometry(0.004, 0.004, 0.6, 8).translate(0.1, 0.33, hz), steelM()); own(new THREE.BufferGeometry().setFromPoints([new V3(0.1, 0.63, hz), new V3(0.26, 0.58, hz), new V3(0.1, 0.53, hz)]).setIndex([0, 1, 2]).toNonIndexed(), new THREE.MeshStandardMaterial({ color: 0xd8302c, side: THREE.DoubleSide })); // the cup, its pin and flag
  own(new THREE.BoxGeometry(0.4, 0.006, 0.3).translate(0, 0.033, -0.35), new THREE.MeshStandardMaterial({ color: 0x2d6b38, roughness: 1 })); own(new THREE.SphereGeometry(0.0214, 24, 16).translate(0, 0.057, -0.35), new THREE.MeshStandardMaterial({ map: ballTex('golf'), roughness: 0.4 })); // the tee mat, the ball
}
DETAIL.minigolf = [];
NEWK.add('golfbag'); NEWK.add('minigolf'); Object.assign(NEWGEO, { golfbag: golfbagGeo, minigolf: minigolfGeo });
NEWK.add('ballfield'); NEWK.add('reformer'); Object.assign(NEWGEO, { ballfield: ballfieldGeo, reformer: reformerGeo });
NEWK.add('checkout'); NEWK.add('delivbot'); NEWK.add('easel'); Object.assign(NEWGEO, { checkout: checkoutGeo, delivbot: delivbotGeo, easel: easelGeo });
NEWK.add('softbox'); NEWK.add('cakedome'); NEWK.add('showcase'); NEWK.add('bookstand');
Object.assign(NEWGEO, { softbox: softboxGeo, cakedome: cakedomeGeo, showcase: showcaseGeo, bookstand: bookstandGeo });


/* an over-door hook rack: two clips over the door's top, a bar with double hooks; or a wire frame with ball-tipped hooks in two rows */
function doorhookGeo(group, W, D, H) {
  const own = meshIn(group), ball = (S.style || 'bar') === 'ball', m = ball ? steelM() : mats.foam, X = kit(group, m), bz = -D + 0.006;
  for (const s of [-1, 1]) { const x = s * W * 0.32; X.box(0.028, H * 0.75, 0.003, x, H - H * 0.375, bz, 0, 0.001); X.box(0.028, 0.003, 0.045, x, H - 0.0015, bz - 0.021, 0, 0.001); } // the clips up and over the door's top
  const n = Math.max(3, Math.round(W / 0.09)), y = ball ? H * 0.32 : H * 0.25;
  if (!ball) { X.box(W, 0.035, 0.012, 0, y, bz + 0.008, 0, 0.003); // the bar
    for (let i = 0; i < n; i++) { const x = -W / 2 + (W * (i + 0.5)) / n; for (const [up, len] of [[1, 0.07], [-1, 0.05]]) { const c = new THREE.CatmullRomCurve3([new V3(x, y, bz + 0.012), new V3(x, y + up * len * 0.4, bz + 0.035), new V3(x, y + up * len, bz + 0.05), new V3(x, y + up * len * 1.05, bz + 0.035)]); own(new THREE.TubeGeometry(c, 20, 0.0045, 8), m); } } }
  else { X.rod(new V3(-W / 2, y, bz + 0.008), new V3(W / 2, y, bz + 0.008), 0.004); X.rod(new V3(-W / 2, y - 0.06, bz + 0.008), new V3(W / 2, y - 0.06, bz + 0.008), 0.004);
    const bm = mats.foam; for (let i = 0; i < n; i++) { const x = -W / 2 + (W * (i + 0.5)) / n; for (const [y0, len] of [[y, 0.2], [y - 0.06, 0.05]]) { const c = new THREE.CatmullRomCurve3([new V3(x, y0, bz + 0.008), new V3(x, y0 - 0.03, bz + 0.03), new V3(x, y0 - 0.02, bz + 0.06), new V3(x, y0 + len * 0.6, bz + 0.07), new V3(x, y0 + len, bz + 0.07)]); own(new THREE.TubeGeometry(c, 24, 0.003, 8), m); own(new THREE.SphereGeometry(0.014, 16, 12).translate(x, y0 + len + 0.012, bz + 0.07), bm); } } }
}
DETAIL.doorhook = [];

/* a window air conditioner: the unit stood in the window opening on the sill, a fitting panel up to the top of the frame, a grille and a display on its face */
/* an office desk phone with a caller-ID screen (after the Panasonic KX-TS880, 172 x 220 x 104 mm): a low wedge base, the handset lying along its
   left side front to back on two cradle pads and the hook switch, a small mono LCD at the back right, twelve keys and a column of function keys on
   the slope, a round speaker key, and the coiled cord from the handset's mouth end out of the base's left side */
function officePhoneGeo(group, W, D, H) {
  const own = meshIn(group), bv = 0.006, ht = 0.034, gap = 0.004, hb = Math.max(0.03, H - ht - gap - bv), hf = Math.max(0.018, hb - D * 0.16), sl = Math.atan2(hb - hf, D - 2 * bv);
  const ytop = (z) => hf + bv + (hb - hf) * Math.min(1, Math.max(0, (-z - bv) / (D - 2 * bv))), q = new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), sl), on = (x, z, h = 0) => new V3(x, ytop(z), z).add(new V3(0, 1, 0).applyQuaternion(q).multiplyScalar(h));
  const ivory = new THREE.MeshStandardMaterial({ color: 0xeeece6, roughness: 0.55 }), grey = new THREE.MeshStandardMaterial({ color: 0x9a9da2, roughness: 0.5 }), dk = darkM();
  { const sh = new THREE.Shape(); sh.moveTo(bv, bv); sh.lineTo(D - bv, bv); sh.lineTo(D - bv, hb); sh.lineTo(bv, hf); sh.closePath(); // the base's side profile (front at 0), rounded all round by the bevel
    own(new THREE.ExtrudeGeometry(sh, { depth: W - 2 * bv, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 4, curveSegments: 8 }).rotateY(Math.PI / 2).translate(-W / 2 + bv, 0, 0), mats.foam);
    own(new RoundedBoxGeometry(W - 0.004, 0.004, D - 0.004, 2, 0.0015).translate(0, 0.002, -D / 2), new THREE.MeshStandardMaterial({ color: 0x8e9094, roughness: 0.7 })); } // the grey bottom shell under it, as on the photo's two-tone base
  const hw = Math.min(0.056, W * 0.33), xh = -W / 2 + hw / 2 + 0.004, L = D * 0.93, zc = -D / 2; // the handset along the left side
  { const hs = new THREE.Group(); hs.quaternion.copy(q); hs.position.copy(on(xh, zc, gap + ht / 2)); group.add(hs); const hm = meshIn(hs);
    hm(new RoundedBoxGeometry(hw * 0.86, ht, L, 4, 0.008), mats.foam); // one straight squared bar, as on the office handsets (no bulging ear and mouth ends)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) hm(new THREE.CylinderGeometry(0.0012, 0.0012, 0.001, 8).translate((i - 1) * 0.006, ht / 2 + 0.0002, -L / 2 + L * 0.13 + (j - 1) * 0.006), dk); // the earpiece holes (on top, where it lies on its back)
  }
  for (const zz of [zc - L * 0.36, zc + L * 0.36]) own(new RoundedBoxGeometry(hw * 0.6, gap + 0.004, 0.022, 2, 0.002).applyQuaternion(q).translate(...on(xh, zz, (gap + 0.004) / 2 - 0.002).toArray()), grey); // the cradle pads the handset rests on
  own(new RoundedBoxGeometry(0.012, gap + 0.003, 0.012, 2, 0.003).applyQuaternion(q).translate(...on(xh, zc - L * 0.2, (gap + 0.003) / 2 - 0.0015).toArray()), ivory); // the hook switch, pressed down by the handset
  own(new RoundedBoxGeometry(0.004, 0.008, D * 0.8, 2, 0.0015).applyQuaternion(q).translate(...on(-W / 2 + hw + 0.009, zc, 0.002).toArray()), grey); // the ridge between the cradle and the keys
  const x0 = -W / 2 + hw + 0.016, x1 = W / 2 - 0.01, kx = (x1 - x0) / 4.3, kw = Math.min(0.015, kx * 0.78), kh = Math.min(0.011, D * 0.05), kz = kh * 1.45;
  const tex = (t, w, h, bg, fg) => { const c = document.createElement('canvas'); c.width = 96; c.height = Math.max(16, Math.round(96 * h / w)); const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${Math.round(c.height * 0.62)}px system-ui, sans-serif`; x.fillText(t, c.width / 2, c.height / 2 + 1); const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: tt, roughness: 0.55 }); };
  const key = (x, z, w, h, m, t, round) => { const base = on(x, z, 0.0025); own((round ? new THREE.CylinderGeometry(w / 2, w / 2, 0.005, 24) : new RoundedBoxGeometry(w, 0.005, h, 2, 0.002)).applyQuaternion(q).translate(base.x, base.y, base.z), m); if (t) { const p = on(x, z, 0.0052); own(new THREE.PlaneGeometry(w * 0.8, h * 0.8).rotateX(-Math.PI / 2).applyQuaternion(q).translate(p.x, p.y, p.z), tex(t, w, h, '#eeece6', '#3a3b3e')); } return base; };
  { const lw = Math.min(0.08, (x1 - x0) * 0.72), lh = Math.min(0.034, D * 0.16), lx = x0 + lw / 2 + 0.002, lz = -D + bv + 0.012 + lh / 2, b = on(lx, lz, 0.0008), s2 = on(lx, lz, 0.0018); // the caller-ID screen at the back right: a dark bezel, the mono LCD (your image on it)
    own(new RoundedBoxGeometry(lw + 0.008, 0.0016, lh + 0.008, 2, 0.0008).applyQuaternion(q).translate(b.x, b.y, b.z), dk);
    const lcd = userImgMat('screen', lw, lh) || (() => { const c = document.createElement('canvas'); c.width = 200; c.height = 84; const x = c.getContext('2d'); x.fillStyle = '#b9c3a8'; x.fillRect(0, 0, 200, 84); x.fillStyle = '#2d3428'; x.font = '600 30px monospace'; x.textAlign = 'center'; x.fillText('12-25', 100, 34); x.font = '600 24px monospace'; x.fillText('10:30 AM', 100, 70); const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: tt, roughness: 0.35 }); })();
    own(new THREE.PlaneGeometry(lw, lh).rotateX(-Math.PI / 2).applyQuaternion(q).translate(s2.x, s2.y, s2.z), lcd);
    const ld = on(x1 - 0.006, lz - lh * 0.3, 0.0015); own(new THREE.SphereGeometry(0.0022, 12, 8).translate(ld.x, ld.y, ld.z), new THREE.MeshStandardMaterial({ color: 0xd8402c, emissive: 0x9a2010, emissiveIntensity: 0.6 })); // the ringer lamp
    for (let i = 0; i < 3; i++) key(x0 + kx * 0.5 + i * kx, lz + lh / 2 + 0.012, kw * 0.9, kh * 0.6, ivory, ['MENU', 'CID', 'DEL'][i]); } // the menu row under the screen
  let c5 = null; const z0 = -D + bv + 0.012 + Math.min(0.034, D * 0.16) + 0.024 + kz * 0.6;
  [['1'], ['2'], ['3'], ['4'], ['5'], ['6'], ['7'], ['8'], ['9'], ['*'], ['0'], ['#']].forEach(([t], i) => { const r = Math.floor(i / 3), c = i % 3, p = key(x0 + kx * 0.5 + c * kx, z0 + r * kz, kw, kh, ivory, t); if (t === '5') c5 = p.clone().add(new V3(0, 0.004, 0)); });
  ['REDIAL', 'FLASH', 'HOLD', 'MUTE'].forEach((t, r) => key(x0 + kx * 3.55, z0 + r * kz, kw * 0.85, kh * 0.8, grey, t)); // the function keys
  const zb = z0 + 4 * kz + 0.004; key(x0 + kx * 0.5, zb, kw * 0.8, kh * 0.6, grey, 'VOL'); key(x0 + kx * 1.5, zb, kw * 0.8, kh * 0.6, grey, 'SP'); key(x0 + kx * 2.9, zb + 0.002, Math.min(0.02, kx * 1.1), 0, grey, '', true); // the volume, speaker and the round speakerphone key
  { const a = new THREE.Vector3(); group.updateMatrixWorld(); const hs = group.children.find((o) => o.isGroup); const mouth = hs.localToWorld(new V3(-hw * 0.2, -ht / 2 + 0.003, L / 2 - 0.01)); group.worldToLocal(mouth); // the coiled cord: out of the handset's mouth end, down past the base's front corner, a loop on the table, into the jack on the left side
    const jack = new V3(-W / 2 - 0.001, 0.016, -D * 0.2), ctl = new THREE.CatmullRomCurve3([mouth, mouth.clone().add(new V3(-0.006, -0.012, 0.012)), new V3(-W / 2 - 0.03, 0.01, 0.03), new V3(-W / 2 - 0.07, 0.007, -0.02), new V3(-W / 2 - 0.05, 0.007, -D * 0.32), new V3(-W / 2 - 0.012, 0.012, -D * 0.24), jack]);
    const N = 900, pts = [], fr = ctl.computeFrenetFrames(N, false), turns = 70;
    for (let i = 0; i <= N; i++) { const t = i / N, p = ctl.getPointAt(t), k = Math.min(1, t * 12, (1 - t) * 12), ang = t * turns * Math.PI * 2; pts.push(p.addScaledVector(fr.normals[i], Math.cos(ang) * 0.0055 * k).addScaledVector(fr.binormals[i], Math.sin(ang) * 0.0055 * k)); }
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 2, 0.0016, 6, false), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5 }));
    own(new RoundedBoxGeometry(0.004, 0.012, 0.012, 2, 0.0015).translate(jack.x + 0.001, jack.y, jack.z), dk); a.set(0, 0, 0); }
  group.userData.ctrlPt = c5;
}

function winacGeo(group, W, D, H) {
  const own = meshIn(group), uh = Math.min(H * 0.62, 0.85), cz = -D / 2, dk = darkM();
  kit(group, mats.foam).box(W, uh, D, 0, uh / 2, cz, 0, 0.018); // the unit
  kit(group, new THREE.MeshStandardMaterial({ color: 0xe8e9eb, roughness: 0.6 })).box(W - 0.02, H - uh - 0.004, 0.04, 0, uh + (H - uh) / 2, -D + 0.04, 0, 0.004); // the fitting panel up to the frame's top
  for (let i = 0; i < 12; i++) own(new RoundedBoxGeometry(W * 0.74, 0.006, 0.006, 1, 0.002).translate(0, uh * 0.12 + i * uh * 0.035, 0.002), dk); // the outlet grille
  own(new RoundedBoxGeometry(W * 0.5, 0.05, 0.006, 2, 0.003).translate(0, uh * 0.86, 0.002), glossDark()); own(new THREE.PlaneGeometry(0.03, 0.014).translate(-W * 0.12, uh * 0.86, 0.0052), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x4fc3f7, emissiveIntensity: 0.9 }));
  for (let i = 0; i < 3; i++) own(new THREE.CircleGeometry(0.005, 16).translate(W * 0.04 + i * 0.022, uh * 0.86, 0.0052), new THREE.MeshStandardMaterial({ color: 0xd8d9db }));
  { const al = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, roughness: 0.45, metalness: 0.5 }), gl = new THREE.MeshPhysicalMaterial({ color: 0xdfeef5, roughness: 0.08, transmission: 0.6, transparent: true, opacity: 0.32 }), fw = 0.035, zW = -D + 0.035, x0 = -W / 2 - fw, x1 = W / 2 + 0.6 + fw, fx = (x0 + x1) / 2, fwid = x1 - x0; /* the window it stands in: an aluminium frame round the unit and a sliding glass sash beside it, a sill under both */
    kit(group, al).box(fwid, fw, 0.07, fx, H + fw / 2, zW, 0, 0.004); kit(group, al).box(fw, H + 2 * fw, 0.07, x0 + fw / 2, H / 2, zW, 0, 0.004); kit(group, al).box(fw, H + 2 * fw, 0.07, x1 - fw / 2, H / 2, zW, 0, 0.004); kit(group, al).box(fw * 0.8, H, 0.05, W / 2 + fw * 0.4, H / 2, zW + 0.01, 0, 0.003);
    own(new THREE.BoxGeometry(0.6, H, 0.008).translate(W / 2 + 0.3 + fw * 0.4, H / 2, zW - 0.012), gl); kit(group, al).box(0.6, 0.03, 0.03, W / 2 + 0.3 + fw * 0.4, H * 0.5, zW - 0.012, 0, 0.003);
    kit(group, new THREE.MeshStandardMaterial({ color: 0xe9e6e0, roughness: 0.7 })).box(fwid + 0.06, 0.03, 0.16, fx, -0.015, -D + 0.08, 0, 0.004); }
  group.userData.ctrlPt = new V3(W * 0.06, uh * 0.86, 0.006);
}
DETAIL.winac = [];

/* a soundbar: a long low bar, a fabric grille wrapped round its front and ends, keys on top */
function sbarGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, fab = Object.assign(new THREE.MeshPhysicalMaterial({ roughness: 1, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) }), { color: new THREE.Color(0x2a2b2e) });
  own(new RoundedBoxGeometry(W, H, D, 4, Math.min(0.02, H / 2.2)).translate(0, H / 2, cz), mats.foam);
  own(new RoundedBoxGeometry(W - 0.01, H * 0.72, D * 0.5, 3, Math.min(0.016, H * 0.3)).translate(0, H * 0.42, -D * 0.25 + 0.004), fab); // the grille over its front
  for (let i = 0; i < 4; i++) own(new THREE.CircleGeometry(0.004, 14).rotateX(-Math.PI / 2).translate(-0.03 + i * 0.02, H + 0.0004, cz), darkM());
  { // the TV it sits under: a 55-65" flat panel on a centre pedestal stand behind the bar, its bottom edge just clear of the bar's top, so the bar's height against the screen reads right
    const tw = Math.max(1.23, W * 1.2), th = tw * 0.575, z = cz - D / 2 - 0.06, y0 = H + 0.035, bez = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.45, metalness: 0.3 }), scr = new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.12, metalness: 0.2 });
    own(new RoundedBoxGeometry(tw, th, 0.028, 2, 0.004).translate(0, y0 + th / 2, z), bez); own(new THREE.PlaneGeometry(tw - 0.012, th - 0.012).translate(0, y0 + th / 2, z + 0.0145), scr); // the panel, the black screen
    own(new RoundedBoxGeometry(0.06, y0 + 0.08, 0.02, 2, 0.006).translate(0, (y0 + 0.08) / 2, z - 0.03), bez); own(new RoundedBoxGeometry(0.36, 0.012, 0.24, 2, 0.005).translate(0, 0.006, z - 0.03), bez); // the pedestal neck and its flat foot, behind the bar
  }
}
DETAIL.sbar = [MAT_ROW];

/* hi-fi speakers: a bookshelf box (tweeter, two ports, a woofer), a floor tower on a plinth with spikes, a fabric column, a cone with an acoustic lens on its top.
   More of them beside it with the units row: two for a stereo pair, four for surround */
function driver(own, x, y, z, r, cone = true) {
  const dk = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.7 }), sur = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.95 });
  own(new THREE.CylinderGeometry(r * 1.14, r * 1.14, 0.006, 40).rotateX(Math.PI / 2).translate(x, y, z + 0.003), dk); // the frame ring
  own(new THREE.TorusGeometry(r * 0.94, r * 0.08, 8, 40).translate(x, y, z + 0.006), sur); // the surround
  if (cone) { own(new THREE.ConeGeometry(r * 0.88, r * 0.3, 40, 1, true).rotateX(-Math.PI / 2).translate(x, y, z + 0.0035), new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.55, side: THREE.DoubleSide })); own(new THREE.SphereGeometry(r * 0.26, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).translate(x, y, z - 0.008), dk); }
  else own(new THREE.SphereGeometry(r * 0.62, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).translate(x, y, z + 0.004), steelM()); // a dome tweeter
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.004, 10).rotateX(Math.PI / 2).translate(x + Math.cos(a) * r * 1.04, y + Math.sin(a) * r * 1.04, z + 0.006), brass()); }
}
function hifiGeo(group, W, D, H) {
  const hn = +dv('hnum') || 1; if (hn > 1 && !hifiGeo.one) { hifiGeo.one = true; try { if (S.place === 'floor') aroundPerson(group, D, (g) => hifiGeo(g, W, D, H), hn, 1.8); else { // on the table (1 m x 0.7 m, its back edge 0.65 m behind the product's front): the pair in the back corners, the other two at the side edges toward the front, each wholly on the top and turned toward the listener
    const r = Math.hypot(W, D) / 2 + 0.01, hx = 0.5 - r, zb = -0.65 + r, zf = -0.05 - r, pts = hn === 2 ? [[-hx, zb], [hx, zb]] : [[-hx, zb], [hx, zb], [-hx, Math.max(zb + 2 * r, zf)], [hx, Math.max(zb + 2 * r, zf)]];
    for (const [x, z] of pts) { const c = new THREE.Group(), g0 = new THREE.Group(); hifiGeo(g0, W, D, H); g0.position.z = D / 2; c.add(g0); c.position.set(x, 0, z); c.rotation.y = Math.atan2(-x, 0.45 - z); group.add(c); } } } finally { hifiGeo.one = false; } return; } // a stereo pair or four for surround, round the listener on the diagonals
  const own = meshIn(group), st = S.style || 'book', cz = -D / 2, dk = darkM();
  if (st === 'book' || st === 'tower') {
    const pl = st === 'tower' ? 0.045 : 0, bw = W - 0.002;
    if (pl) { kit(group, dk).box(W + 0.04, 0.03, D + 0.04, 0, 0.03, cz, 0, 0.004); /* up to the cabinet's foot at pl */ for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.ConeGeometry(0.008, 0.015, 12).rotateX(Math.PI).translate(sx * (W / 2 + 0.005), 0.0075, cz + sz * (D / 2 + 0.005)), steelM()); } // the plinth on spikes
    kit(group, mats.foam).box(bw, H - pl, D, 0, pl + (H - pl) / 2, cz, 0, 0.008); // the cabinet
    const r = Math.min(bw * 0.4, 0.085), x = 0;
    if (st === 'book') { driver(own, x, H - bw * 0.36, 0, Math.min(0.045, bw * 0.2), false); for (const s of [-1, 1]) { own(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 24).rotateX(Math.PI / 2).translate(s * bw * 0.26, H * 0.56, 0.0015), dk); } driver(own, x, H * 0.28, 0, Math.min(r, bw * 0.38)); }
    else { const tr = Math.min(0.03, bw * 0.15); driver(own, x, H - 0.11, 0, Math.min(r, bw * 0.36)); driver(own, x, H - 0.22, 0, tr, false); driver(own, x, H - 0.36, 0, Math.min(r, bw * 0.36)); driver(own, x, H - 0.55, 0, Math.min(r, bw * 0.36)); }
    return;
  }
  if (st === 'cyl') { const R = Math.min(W, D) / 2, fab = Object.assign(new THREE.MeshPhysicalMaterial({ roughness: 1, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) }), { color: new THREE.Color(0x2a2b2e) });
    own(turnG([[0, 0], [R * 1.04, 0, 0.003], [R * 1.08, 0.006, 0.004], [R * 1.05, 0.026, 0.004], [R * 0.95, 0.03]], cz, 96), dk); own(turnG([[R * 0.97, 0.029], [R * 1.005, 0.03, 0.001], [R * 1.005, 0.038, 0.001], [R * 0.97, 0.039]], cz, 96), satinM()); own(ribbed(R, 0.0045, 60, 0.038, H - 0.044, cz, 0.0003), fab); own(turnG([[R * 0.97, H - 0.047], [R * 1.005, H - 0.046, 0.001], [R * 1.005, H - 0.04, 0.001], [R * 0.985, H - 0.039]], cz, 96), satinM()); own(turnG([[R * 0.985, H - 0.0395], [R, H - 0.039, 0.0006], [R, H, 0.012], [R * 0.72, H, 0.002], [R * 0.7, H - 0.002, 0.001], [0, H - 0.002]], cz, 96), mats.foam); own(turnG([[0, H - 0.0019], [R * 0.68, H - 0.0019, 0.0004], [R * 0.68, H - 0.0008, 0.0004], [0, H - 0.0008]], cz, 80), darkGloss); own(new THREE.TorusGeometry(R * 0.62, 0.0009, 6, 80).rotateX(Math.PI / 2).translate(0, H - 0.0006, cz), glowM(0xfff2d8, 0.9)); return; } // a foot, slatted cloth from floor to shoulder between two satin rings, a touch panel in the top with its ring of light
  // the cone with an acoustic lens: a dark foot, the cone body rising narrower, a stem, two flared discs with a tweeter between
  const R = Math.min(W, D) / 2, bh = H * (st === 'lensS' ? 0.72 : 0.66), fy = 0.04, lens = st === 'lensS' ? 1 : 2;
  own(new THREE.CylinderGeometry(R * 0.6, R * 0.66, fy, 48).translate(0, fy / 2, cz), dk);
  own(new THREE.CylinderGeometry(R * 0.42, R, bh, 64).translate(0, fy + bh / 2, cz), mats.foam);
  if (st === 'lensS') own(new THREE.CylinderGeometry(R * 0.42, R * 0.42, 0.003, 48).translate(0, fy + bh + 0.0015, cz), dk);
  const sy = fy + bh, sh = H - sy, stTop = lens > 1 ? sy + sh * 0.62 - 0.012 : H - sh * 0.32 + 0.002; own(new THREE.CylinderGeometry(R * 0.12, R * 0.15, stTop - sy + 0.004, 24).translate(0, (sy - 0.004 + stTop) / 2, cz), glossDark()); // the stem: from the cone's top right up into the disc (or the cap), no gap
  const disc = (y, r) => { own(new THREE.LatheGeometry([new THREE.Vector2(r * 0.12, y - 0.02), new THREE.Vector2(r * 0.4, y - 0.006), new THREE.Vector2(r, y), new THREE.Vector2(r, y + 0.006), new THREE.Vector2(0.0001, y + 0.008)], 48).translate(0, 0, cz), steelM()); };
  if (lens > 1) { const ty = sy + sh * 0.62, lr = R * 0.78; disc(ty, R * 0.5); own(new THREE.SphereGeometry(R * 0.11, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, ty + 0.008, cz), glossDark()); // the tweeter, facing up
    own(new THREE.LatheGeometry([new THREE.Vector2(0.0001, ty + 0.03), new THREE.Vector2(lr * 0.35, ty + 0.045), new THREE.Vector2(lr, H - 0.012), new THREE.Vector2(lr, H - 0.004), new THREE.Vector2(0.0001, H)], 64).translate(0, 0, cz), steelM()); // the acoustic lens over it: a shallow reflector, its point down
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + 0.5; own(new THREE.CylinderGeometry(0.003, 0.003, H - 0.012 - ty, 8).translate(Math.cos(a) * R * 0.42, (ty + H - 0.012) / 2, cz + Math.sin(a) * R * 0.42), glossDark()); } } // three slim posts hold it
  else { own(new THREE.CylinderGeometry(R * 0.5, R * 0.5, sh * 0.32, 32).translate(0, H - sh * 0.16, cz), glossDark()); }
}
DETAIL.hifi = [{ k: 'hnum', ko: '개수', en: 'Count', opts: [['1', '1개', '1'], ['2', '2개 (스테레오)', '2 (stereo)'], ['4', '4개 (서라운드)', '4 (surround)']], def: '1', apply: true }];

/* a bookcase: a carcass with a back, its shelves as many as set, books on them (or left empty). More of them beside it with the units row */
function bookcaseGeo(group, W, D, H) {
  const own = meshIn(group), n = +(dv('bshelf') ?? 5), t = 0.018, cz = -D / 2, K = kit(group, mats.foam), base = 0.06, books = dv('books') !== 'off';
  for (const s of [-1, 1]) K.box(t, H, D, s * (W / 2 - t / 2), H / 2, cz, 0, 0.002);
  K.box(W - 2 * t, t, D, 0, H - t / 2, cz, 0, 0.002); K.box(W - 2 * t, base, D - 0.02, 0, base / 2, cz - 0.01, 0, 0.002); K.box(W - 2 * t, 0.006, 0.006, 0, base + 0.003, cz, 0, 0); K.box(W - 2 * t, H - t - base, 0.006, 0, base + (H - t - base) / 2, -D + 0.003, 0, 0);
  const gap = (H - t - base - t) / n; const BC = [0x7a2e2a, 0x2f4a6b, 0xc9b48a, 0x3a5a40, 0x8a6a3a, 0x2b2c2f, 0xd9c7a6, 0x5a3a5a];
  for (let i = 0; i <= n - 1; i++) { const y = base + t + i * gap; if (i > 0) K.box(W - 2 * t, t, D - 0.008, 0, y - t / 2, cz - 0.004, 0, 0.001);
    if (books) { let x = -W / 2 + t + 0.004, j = i * 3; const fill = (W - 2 * t) * (0.55 + 0.35 * ((i * 7) % 4) / 3); while (x < -W / 2 + t + fill) { const bw = 0.018 + ((j * 13) % 5) * 0.005, bh = Math.min(gap - 0.03, 0.17 + ((j * 7) % 4) * 0.025), bd = Math.min(D - 0.03, 0.16 + ((j * 5) % 3) * 0.03); own(new RoundedBoxGeometry(bw, bh, bd, 1, 0.002).translate(x + bw / 2, (i ? y : base) + bh / 2 + 0.0005, -D + 0.01 + bd / 2), new THREE.MeshStandardMaterial({ color: BC[j % BC.length], roughness: 0.75 })); x += bw + 0.001; j++; } } }
}
DETAIL.bookcase = [{ k: 'bshelf', ko: '단 수', en: 'Tiers', opts: [[3, '3단', '3'], [4, '4단', '4'], [5, '5단', '5'], [6, '6단', '6'], [7, '7단', '7']], def: 5, apply: true }, { k: 'books', ko: '책', en: 'Books', opts: [['on', '꽂기', 'On'], ['off', '비우기', 'Empty']], def: 'on' }, MAT_ROW];

/* magazine racks: a chrome X frame holding a clear sheet, a leather sling on crossed legs, a ladder rack leaning on the wall, a tiered wire stand,
   an arched board with two ledges, a cabinet of slanted cubbies over drawers. Magazines in each */
function magrackGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'sling', cz = -D / 2, allF = st === 'xframe' || st === 'wire', ch = allF ? (dv('mat') === 'metal' ? steelM() : propMat()) : frameMat(steelM()), X = kit(group, st === 'wire' ? propMat() : ch);
  group.userData.matSelf = allF; // an X frame or a wire stand puts the material on its frame itself
  if (st === 'xframe' || st === 'sling') { /* two bent chrome tube loops crossing in an X seen from the side: each from a floor bar at one end up to a top bar
       spread out over the other end, crossing a little above the middle; below the crossing the legs, above it the V that holds the magazines */
    const rt = 0.0075, sp = D * 0.36, foot = 0.012, yc = foot + (H - foot) * (0.5 / (0.5 + 0.36 * D / D)), loops = [];
    for (const s of [-1, 1]) { const b = cz + s * D / 2, t = cz - s * sp, rr = 0.025;
      for (const x of [-W / 2 + rt, W / 2 - rt]) X.rod(new V3(x, foot + rr, b), new V3(x, H - rr, t), rt); // the side rails
      X.rod(new V3(-W / 2 + rt + rr, foot, b), new V3(W / 2 - rt - rr, foot, b), rt); X.rod(new V3(-W / 2 + rt + rr, H, t), new V3(W / 2 - rt - rr, H, t), rt); // the floor bar and the top bar
      for (const [x, y, z, sx] of [[-W / 2 + rt, foot, b, 1], [W / 2 - rt, foot, b, -1], [-W / 2 + rt, H, t, 1], [W / 2 - rt, H, t, -1]]) { const up = y < H / 2 ? 1 : -1, d = new V3(0, H - foot, t - b).normalize().multiplyScalar(up), c0 = new V3(x, y, z), p0 = c0.clone().add(new V3(sx * rr, 0, 0)), p1 = c0.clone().addScaledVector(d, rr), cv = new THREE.QuadraticBezierCurve3(p0, c0, p1); own(new THREE.TubeGeometry(cv, 8, rt, 10), ch); } // the bends
      for (const x of [-W / 2 + 0.03, W / 2 - 0.03]) own(new THREE.CylinderGeometry(0.009, 0.009, foot, 12).translate(x, foot / 2, b), darkM()); // rubber feet under the floor bar
      loops.push({ b, t }); }
    const fy = (s, z) => foot + (H - foot) * ((z - (cz + s * D / 2)) / ((cz - s * sp) - (cz + s * D / 2))); // the height of loop s's rail at z
    X.rod(new V3(-W / 2 + rt, yc, cz), new V3(W / 2 - rt, yc, cz), rt * 0.8); // the pin through the crossing
    if (st === 'sling') { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, z = cz + sp - u * 2 * sp, y = H - Math.sin(u * Math.PI) * (H - yc - 0.02); pts.push(new THREE.Vector2(-z, y)); } // the leather hung between the two top bars, down into the V
      const sh = new THREE.Shape(); pts.forEach((p, i) => (i ? sh.lineTo(p.x, p.y) : sh.moveTo(p.x, p.y))); for (let i = 24; i >= 0; i--) sh.lineTo(pts[i].x, pts[i].y - 0.004);
      own(new THREE.ExtrudeGeometry(sh, { depth: W - 4 * rt, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-(W - 4 * rt) / 2, 0, 0), mats.leather);
      const yb = yc + 0.022; for (let i = 0; i < 3; i++) { const mh = Math.min(0.28, H * 0.62), g = magazine(own, W * 0.7, mh, 0.006, i); g.rotation.x = (i - 1) * 0.07; g.position.set(-W * 0.04 + i * 0.02, yb + 0.004 + (mh / 2) * Math.cos(g.rotation.x), cz + (mh / 2) * Math.sin(g.rotation.x) + (i - 1) * 0.004); } } // standing in the sling's bottom
    else { for (const s of [-1, 1]) for (const f of [0.35, 0.7]) { const z = cz - s * sp * f, y = fy(s, z); X.rod(new V3(-W / 2 + rt, y, z), new V3(W / 2 - rt, y, z), rt * 0.6); } // rods across each upper arm, the V's grille
      X.rod(new V3(-W / 2 + rt, yc + 0.012, cz - 0.012), new V3(W / 2 - rt, yc + 0.012, cz - 0.012), rt * 0.6); X.rod(new V3(-W / 2 + rt, yc + 0.012, cz + 0.012), new V3(W / 2 - rt, yc + 0.012, cz + 0.012), rt * 0.6); // the bottom of the V
      const d = new V3(0, H - foot, (cz - sp) - (cz + D / 2)).normalize(), n = new V3(0, -d.z, d.y), mh = Math.min(0.28, (H - yc) / d.y * 0.95); // leaning on loop +1's upper arm
      for (let i = 0; i < 3; i++) { const g = magazine(own, W * 0.72, mh, 0.006, i + 3); g.rotation.x = Math.atan2(d.z, d.y); g.position.copy(new V3(-W * 0.03 + i * W * 0.03, yc + 0.012, cz - 0.012).addScaledVector(d, mh / 2 + 0.003).addScaledVector(n, rt * 0.6 + 0.0035 + i * 0.0065)); } }
    return;
  }
  if (st === 'ladder') { // leaning back on the wall: two rails, ledges with a rail across each, a magazine on each ledge
    const lean = Math.atan2(D - 0.04, H), T = new THREE.Group(); T.position.set(0, 0, -0.03); T.rotation.x = -lean; group.add(T); const Kt = kit(T, mats.foam), L = H / Math.cos(lean) - 0.01;
    for (const s of [-1, 1]) Kt.box(0.03, L, 0.035, s * (W / 2 - 0.015), L / 2, 0, 0, 0.004);
    const n = Math.max(3, Math.round(L / 0.32)); for (let i = 0; i < n; i++) { const y = 0.12 + i * (L - 0.2) / n; Kt.box(W - 0.06, 0.012, 0.07, 0, y, 0.03, 0, 0.002); kit(T, ch).rod(new V3(-W / 2 + 0.03, y + 0.1, 0.055), new V3(W / 2 - 0.03, y + 0.1, 0.055), 0.003); for (let j = 0; j < 3; j++) { const g = magazine(meshIn(T), (W - 0.1) / 3.3, 0.26, 0.006, i * 3 + j); g.position.set(-W / 3 + 0.03 + j * (W - 0.1) / 3, y + 0.137, 0.045); g.rotation.x = -0.06; } }
    return;
  }
  if (st === 'wire') { // a tiered wire stand: a frame of round rod, the pockets stepping back as they rise
    const n = 4; for (const s of [-1, 1]) { const x = s * W / 2; X.rod(new V3(x, 0.006, cz + D / 2 - 0.02), new V3(x, H, cz - D / 2 + 0.05), 0.006); X.rod(new V3(x, 0.006, cz - D / 2 + 0.02), new V3(x, H * 0.92, cz - D / 2 + 0.02), 0.006); X.rod(new V3(x, 0.006, cz + D / 2 - 0.02), new V3(x, 0.006, cz - D / 2 + 0.02), 0.006); }
    X.rod(new V3(-W / 2, H, cz - D / 2 + 0.05), new V3(W / 2, H, cz - D / 2 + 0.05), 0.006);
    for (let i = 0; i < n; i++) { const u = (i + 0.3) / n, y = 0.02 + u * (H - 0.04) * 0.92, z = cz + D / 2 - 0.02 - (y - 0.02) / (H - 0.02) * (D - 0.07); /* the pocket's rail on the side frames' slope */ X.rod(new V3(-W / 2, y, z), new V3(W / 2, y, z), 0.004); X.rod(new V3(-W / 2, y - 0.06, z - 0.05), new V3(W / 2, y - 0.06, z - 0.05), 0.004); X.rod(new V3(-W / 2, y - 0.06, z - 0.05), new V3(-W / 2, y, z), 0.003); X.rod(new V3(W / 2, y - 0.06, z - 0.05), new V3(W / 2, y, z), 0.003); const g = magazine(own, W * 0.78, 0.28, 0.006, i); g.position.set(0, y + 0.081, z - 0.08); g.rotation.x = -0.22; } // each magazine's foot on its pocket's low rail, leaning back
    return;
  }
  if (st === 'arch') { // an arched board on a foot, two ledges, magazines stood on them
    const sh = new THREE.Shape(), r = W / 2; sh.moveTo(-r, 0); sh.lineTo(r, 0); sh.lineTo(r, H - r); sh.absarc(0, H - r, r, 0, Math.PI, false); sh.lineTo(-r, 0);
    const bz = -D + 0.03; own(new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 32 }).translate(0, 0, bz), mats.foam);
    const wood = new THREE.MeshStandardMaterial({ color: 0xc89a64, roughness: 0.7 }), K = kit(group, frameMat(wood));
    for (const y of [0.08, H * 0.52]) { K.box(W * 0.9, 0.014, D - 0.04, 0, y, bz + 0.018 + (D - 0.04) / 2 - 0.004, 0, 0.002); K.box(W * 0.9, 0.04, 0.012, 0, y + 0.02, bz + D - 0.03, 0, 0.002); const g = magazine(own, W * 0.6, 0.3, 0.006, y > 0.1 ? 4 : 1); g.position.set(0, y + 0.157, bz + 0.035); g.rotation.x = -0.05; }
    for (const s of [-1, 1]) K.box(0.03, 0.06, D, s * W * 0.3, 0.03, cz, 0, 0.003); // its feet
    return;
  }
  // a cabinet of cubbies: each with a slanted display flap, drawers along the foot
  const t = 0.018, K = kit(group, mats.foam), cols = Math.max(2, Math.round(W / 0.4)), dh = Math.min(0.16, H * 0.18), rows = Math.max(1, Math.round((H - dh - t) / 0.4)), cw = (W - 2 * t) / cols, rh = (H - dh - 2 * t) / rows;
  for (const s of [-1, 1]) K.box(t, H, D, s * (W / 2 - t / 2), H / 2, cz, 0, 0.002); K.box(W - 2 * t, t, D, 0, H - t / 2, cz, 0, 0.002); K.box(W - 2 * t, 0.006, D, 0, 0.003, cz, 0, 0); K.box(W - 2 * t, H, 0.006, 0, H / 2, -D + 0.003, 0, 0);
  const dk = frameMat(darkM()); for (let c = 0; c < cols; c++) kit(group, dk).box(cw - 0.006, dh - 0.01, 0.016, -W / 2 + t + (c + 0.5) * cw, dh / 2 + 0.005, -0.008, 0, 0.003); // the drawers
  const panel = frameMat(new THREE.MeshStandardMaterial({ color: 0xdedfe0, roughness: 0.6 })), fa = deg(14);
  for (let r = 0; r < rows; r++) { const y0 = dh + t + r * rh; K.box(W - 2 * t, t, D, 0, y0 - t / 2, cz, 0, 0.001); for (let c = 1; c < cols; c++) K.box(t, rh, D - 0.006, -W / 2 + t + c * cw, y0 + rh / 2, cz, 0, 0.001);
    for (let c = 0; c < cols; c++) { const x = -W / 2 + t + (c + 0.5) * cw, ph = rh - 0.03; const g = new THREE.Group(); g.position.set(x, y0 + 0.004, -0.03); g.rotation.x = -fa; group.add(g); meshIn(g)(new THREE.BoxGeometry(cw - 0.02, ph, 0.01).translate(0, ph / 2, -0.005), panel); const m = magazine(meshIn(g), cw * 0.62, ph * 0.78, 0.005, r * cols + c); m.position.set(0, ph * 0.5, 0.003); } }
}
DETAIL.magrack = [{ ...MAT_ROW, def: () => (S.style === 'xframe' ? 'metal' : 'solid') }, { ...FRAME_ROW('same', 'def'), show: () => !['xframe', 'wire'].includes(S.style) }]; // an X frame or a wire stand is all frame: the product's material is the frame's

/* a wall clock: a round or square case, a printed dial, hour and minute hands and a red seconds hand */
function wclockGeo(group, W, D, H) {
  const own = meshIn(group), sq = (S.style || 'round') === 'square', cz = -D / 2, R = Math.min(W, H) / 2, cy = H / 2;
  if (sq) own(new RoundedBoxGeometry(W, H, D, 3, 0.008).translate(0, cy, cz), mats.foam); else own(new THREE.CylinderGeometry(R, R, D, 64).rotateX(Math.PI / 2).translate(0, cy, cz), mats.foam);
  const dial = sq ? texOnce('clockDialSq', 512, 512, (x, w) => { // a square face: the marks run along the square's edge, the numerals on a square inside them, each on its own hour's line from the centre
    x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, w, w); x.fillStyle = '#26272a'; x.strokeStyle = '#26272a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 52px sans-serif';
    const on = (a, h) => { const sn = Math.sin(a), c = Math.cos(a), k = h / Math.max(Math.abs(sn), Math.abs(c)); return [w / 2 + sn * k * w, w / 2 - c * k * w]; };
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2, [px, py] = on(a, 0.37); x.fillText(String(i), px, py); }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, [x0, y0] = on(a, i % 5 ? 0.462 : 0.44), [x1, y1] = on(a, 0.485); x.lineWidth = i % 5 ? 2 : 5; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); } })
    : texOnce('clockDial', 512, 512, (x, w) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, w, w); x.fillStyle = '#26272a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 52px sans-serif'; for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; x.fillText(String(i), w / 2 + Math.sin(a) * w * 0.38, w / 2 - Math.cos(a) * w * 0.38); } for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 0.465 : 0.445; x.lineWidth = i % 5 ? 2 : 5; x.beginPath(); x.moveTo(w / 2 + Math.sin(a) * w * r0, w / 2 - Math.cos(a) * w * r0); x.lineTo(w / 2 + Math.sin(a) * w * 0.485, w / 2 - Math.cos(a) * w * 0.485); x.stroke(); } });
  const dm = new THREE.MeshStandardMaterial({ map: dial, roughness: 0.6 }), fr = R * 0.86; own((sq ? new THREE.PlaneGeometry(fr * 2, fr * 2) : new THREE.CircleGeometry(fr, 64)).translate(0, cy, 0.0006), dm);
  const hand = (len, w, a, z, m) => own(new THREE.BoxGeometry(w, len, 0.0015).translate(0, len / 2 - len * 0.15, 0).rotateZ(-a).translate(0, cy, z), m), blk = new THREE.MeshStandardMaterial({ color: 0x1f2022 });
  hand(fr * 0.55, 0.008, deg(300), 0.0025, blk); hand(fr * 0.8, 0.006, deg(60), 0.004, blk); const sec = new THREE.Group(); sec.position.set(0, cy, 0.0055); group.add(sec); meshIn(sec)(new THREE.BoxGeometry(0.002, fr * 0.85, 0.0015).translate(0, fr * 0.85 * 0.35, 0), new THREE.MeshStandardMaterial({ color: 0xd8342c })); const s0 = deg(200);
  const setS = (e) => { sec.rotation.z = -(s0 + deg(6) * Math.floor(e * 6 + 1e-6)); }; setS(0); group.userData.canopy = { dur: 6, set: (e) => setS(e >= 1 ? 0 : e) }; /* Play: the second hand ticks round, a step a second */ own(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 16).rotateX(Math.PI / 2).translate(0, cy, 0.004), blk);
  own((sq ? new THREE.BoxGeometry(fr * 2, fr * 2, 0.002) : new THREE.CylinderGeometry(fr, fr, 0.002, 64).rotateX(Math.PI / 2)).translate(0, cy, 0.007), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.12, clearcoat: 1, depthWrite: false })); // the glass
}
DETAIL.wclock = [MAT_ROW];

/* a fire extinguisher: a red cylinder with a domed top, the valve with its carrying handle and squeeze lever, the pin, a gauge, the hose to its nozzle */
function extgGeo(group, W, D, H) {
  const own = meshIn(group), R = Math.min(W, D) / 2 * 0.86, cz = -D / 2, bh = H * 0.78, st = steelM(), dk = darkM();
  own(new THREE.LatheGeometry([new THREE.Vector2(0.0001, 0), new THREE.Vector2(R * 0.9, 0), new THREE.Vector2(R, 0.012), new THREE.Vector2(R, bh - R * 0.5), new THREE.Vector2(R * 0.75, bh - R * 0.1), new THREE.Vector2(R * 0.3, bh), new THREE.Vector2(0.0001, bh)], 48).translate(-W / 2 + R + 0.004, 0, cz), mats.foam);
  const cx = -W / 2 + R + 0.004, vy = bh; own(new THREE.CylinderGeometry(0.018, 0.02, 0.05, 20).translate(cx, vy + 0.025, cz), st); // the valve
  own(new THREE.SphereGeometry(0.02, 18, 12).scale(1, 1, 0.4).translate(cx, vy + 0.04, cz + 0.022), new THREE.MeshStandardMaterial({ color: 0xf4f4f1 })); // the gauge
  const X = kit(group, dk); X.box(0.12, 0.012, 0.03, cx + 0.04, vy + 0.06, cz, 0, 0.004); const lever = new THREE.Group(); lever.position.set(cx - 0.015, vy + 0.07, cz); lever.rotation.z = deg(-12); group.add(lever); kit(lever, dk).box(0.12, 0.01, 0.028, 0.055, 0.008, 0, 0, 0.004); Object.assign(group.userData, { handle: new V3(cx + 0.04, vy + 0.069, cz), handleAxis: 'x', handleR: 0.016 }); // the handle under, the lever over it
  X.rod(new V3(cx + 0.005, vy + 0.035, cz - 0.02), new V3(cx + 0.005, vy + 0.035, cz - 0.045), 0.002); own(new THREE.TorusGeometry(0.01, 0.0018, 6, 16).rotateY(Math.PI / 2).translate(cx + 0.005, vy + 0.035, cz - 0.0548), st); // the pin and its ring, threaded on the pin's end
  const c = new THREE.CatmullRomCurve3([new V3(cx + 0.02, vy + 0.02, cz), new V3(cx + R + 0.03, vy - 0.02, cz + 0.01), new V3(W / 2 - 0.025, bh * 0.55, cz + 0.01), new V3(W / 2 - 0.022, bh * 0.28, cz + 0.01)]); own(new THREE.TubeGeometry(c, 30, 0.007, 10), dk); own(new THREE.CylinderGeometry(0.012, 0.009, 0.06, 16).translate(W / 2 - 0.022, bh * 0.28 - 0.03, cz + 0.01), dk); // the hose and nozzle, clipped down its side
  own(new THREE.CylinderGeometry(R * 1.003, R * 1.003, bh * 0.3, 48, 1, true).translate(cx, bh * 0.42, cz), new THREE.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.6, side: THREE.DoubleSide })); // the label band
}
const NAT_EXTG = '#c8261c';
DETAIL.extg = [];

/* a CCTV camera: a dome under its ceiling plate, or a bullet camera on a wall bracket */
function cctvGeo(group, W, D, H) {
  const own = meshIn(group), dome = (S.style || 'bullet') === 'dome', dk = darkM();
  if (dome) { cctvDome(own, W, D, H); return; } if (S.style === 'home') { cctvHome(group, W, D, H); return; }
  const bl = D * 0.6, br = Math.min(W, H) * 0.32, by = H * 0.62; // the bracket from the wall plate, the body tipped down toward you
  own(new THREE.CylinderGeometry(W * 0.4, W * 0.4, 0.012, 32).rotateX(Math.PI / 2).translate(0, by, -D + 0.006), mats.foam); kit(group, mats.foam).rod(new V3(0, by, -D + 0.01), new V3(0, by + 0.01, -D + 0.08), 0.012);
  const g = new THREE.Group(); g.position.set(0, by + 0.01, -D + 0.08); g.rotation.x = deg(15); group.add(g); group.userData.canopy = { dur: 5, set: (e) => { g.rotation.y = Math.sin(e * Math.PI * 2) * 0.6; } }; /* Play: it pans one way and the other, back to rest */ const gm = meshIn(g);
  gm(new THREE.CylinderGeometry(br, br, bl, 32).rotateX(Math.PI / 2).translate(0, br + 0.004, bl / 2 - 0.02), mats.foam); gm(new THREE.BoxGeometry(br * 2.3, 0.004, bl * 0.9).translate(0, 2 * br + 0.01, bl / 2 + 0.01), mats.foam); // the body and its sun hood
  gm(new THREE.CircleGeometry(br * 0.8, 32).translate(0, br + 0.004, bl - 0.019), new THREE.MeshPhysicalMaterial({ color: 0x0e0f11, roughness: 0.05, clearcoat: 1 })); gm(new THREE.CircleGeometry(br * 0.32, 24).translate(0, br + 0.004, bl - 0.018), new THREE.MeshStandardMaterial({ color: 0x2b4a7a, roughness: 0.1, metalness: 0.6 })); // the window and the lens
}
DETAIL.cctv = [MAT_ROW];
/* a home camera for a shelf: a round foot, a ball head cradled in it with a black face, the lens in the middle; Play turns it from side to side, nodding */
function cctvHome(group, W, D, H) {
  const own = meshIn(group), r = Math.min(W, D) / 2, cz = -D / 2, yc = H - r, dk = darkM(), hb = yc - r * 0.66;
  own(turnG([[0, 0], [r * 0.9, 0, 0.0015], [r * 0.96, 0.004, 0.003], [r * 0.94, hb, 0.0035], [r * 0.86, hb, 0.0015], [r * 0.72, hb - r * 0.06, 0.003], [0, hb - r * 0.4]], cz, 96), mats.foam); // the foot, hollowed on top for the head
  own(turnG([[r * 0.7, 0.0002], [r * 0.7, -0.0006], [r * 0.6, -0.0006], [r * 0.6, 0.0002]], cz, 48).translate(0, 0.0007, 0), dk); { const s = -D + r * 0.055; own(new RoundedBoxGeometry(0.01, 0.0055, 0.003, 2, 0.001).translate(0, 0.012, s), dk); } // the pad under it, the power socket at the back
  const pan = new THREE.Group(); pan.position.set(0, yc, cz); group.add(pan); const g = new THREE.Group(); pan.add(g); const o = meshIn(g), a = deg(50), sr = r * 0.995;
  { const P = []; for (let i = 0; i <= 48; i++) { const t = Math.PI - (Math.PI - a) * i / 48; P.push(new THREE.Vector2(Math.max(0.0001, Math.sin(t) * sr), Math.cos(t) * sr)); } o(new THREE.LatheGeometry(P, 96).rotateX(Math.PI / 2), mats.foam); } // the shell of the ball, open at the front
  const fz = Math.cos(a) * sr, fr = Math.sin(a) * sr; o(turnG([[fr, -0.004], [fr, 0.0012, 0.0008], [fr * 0.96, 0.0024, 0.001], [fr * 0.93, 0.001, 0.0006], [fr * 0.93, -0.004]].reverse(), 0, 96).rotateX(Math.PI / 2).translate(0, 0, fz), mats.foam); // the rolled rim
  { const P = []; for (let i = 0; i <= 20; i++) { const t = i / 20; P.push(new THREE.Vector2(fr * 0.945 * t + 0.0001, r * 0.2 * (1 - t * t) + fz * 0.998)); } o(new THREE.LatheGeometry(P.reverse(), 72).rotateX(Math.PI / 2), panelBlack()); } // the black face, slightly domed
  const lz = fz + r * 0.2; o(turnG([[r * 0.3, -0.003], [r * 0.3, 0.0012, 0.0006], [r * 0.24, 0.0016, 0.0006], [r * 0.21, -0.001], [0, -0.0012]], 0, 64).rotateX(Math.PI / 2).translate(0, 0, lz), dk); o(new THREE.SphereGeometry(r * 0.21, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.32, 1).rotateX(Math.PI / 2).translate(0, 0, lz - 0.0008), new THREE.MeshPhysicalMaterial({ color: 0x1d3550, roughness: 0.04, metalness: 0.4, clearcoat: 1 })); // the lens
  for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2 + deg(30), q = fr * 0.66; o(new THREE.SphereGeometry(0.0021, 14, 8).scale(1, 1, 0.4).translate(Math.cos(t) * q, Math.sin(t) * q, fz + r * 0.2 * (1 - 0.66 ** 2 * 0.893) + 0.0002), new THREE.MeshStandardMaterial({ color: 0x3a1218, roughness: 0.3 })); } // the infra-red lamps
  o(new THREE.SphereGeometry(0.0012, 12, 8).translate(0, fr * 0.8, fz + r * 0.075), new THREE.MeshStandardMaterial({ color: 0x5fe08a, emissive: 0x35d06a, emissiveIntensity: 0.9 })); // the status light
  g.rotation.x = 0; group.userData.canopy = { dur: 6, set: (e) => { pan.rotation.y = Math.sin(e * Math.PI * 2) * 1.0; g.rotation.x = -0.16 * Math.sin(e * Math.PI) ** 2 * Math.sin(e * Math.PI * 4); } };
}

/* a door chime: a hook and a cord, a wooden bead, bells on a ring below it, a striker in the middle. Play sets them swinging */
function chimeGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, b = brass(), cord = new THREE.MeshStandardMaterial({ color: 0xb0302a, roughness: 0.8 });
  own(new RoundedBoxGeometry(0.02, 0.008, 0.016, 2, 0.003).translate(0, H - 0.004, -D + 0.008), b); own(new THREE.BoxGeometry(0.01, 0.004, D / 2 - 0.006).translate(0, H - 0.004, (-D + 0.008 + cz) / 2 - 0.001), b); own(new THREE.TorusGeometry(0.008, 0.0016, 6, 16, Math.PI * 1.5).rotateZ(Math.PI).translate(0, H - 0.0135, cz), b); // the clip on the door, an arm out from it, the hook at its end
  const sw = new THREE.Group(); sw.position.set(0, H - 0.0205, cz); group.add(sw); const sm = meshIn(sw), ry = -(H * 0.42);
  sm(new THREE.CylinderGeometry(0.0012, 0.0012, -ry, 6).translate(0, ry / 2, 0), cord); sm(new THREE.SphereGeometry(0.014, 16, 12).translate(0, ry * 0.45, 0), mats.foam); // the cord and its bead
  sm(new THREE.TorusGeometry(Math.min(W, D) * 0.36, 0.002, 6, 32).rotateX(Math.PI / 2).translate(0, ry, 0), b); for (const t of [0, Math.PI / 2]) sm(new THREE.CylinderGeometry(0.0012, 0.0012, Math.min(W, D) * 0.72, 6).rotateZ(Math.PI / 2).rotateY(t).translate(0, ry, 0), b); // the ring on a cross of wire, the cord tied at its middle
  const n = 5, rr = Math.min(W, D) * 0.36; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rr, z = Math.sin(a) * rr, l = 0.03 + (i % 2) * 0.02; sm(new THREE.CylinderGeometry(0.0008, 0.0008, l, 4).translate(x, ry - l / 2, z), cord); sm(new THREE.LatheGeometry([new THREE.Vector2(0.0001, 0), new THREE.Vector2(0.006, -0.002), new THREE.Vector2(0.011, -0.016), new THREE.Vector2(0.016, -0.03), new THREE.Vector2(0.0155, -0.031)].reverse(), 24).translate(x, ry - l, z), b); }
  sm(new THREE.CylinderGeometry(0.0008, 0.0008, H * 0.4, 4).translate(0, ry - H * 0.2, 0), cord); sm(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 16).rotateX(Math.PI / 2).translate(0, ry - H * 0.4 - 0.009, 0), mats.foam); // the striker and its tag
  group.userData.canopy = { set: (e) => { sw.rotation.z = Math.sin(e * Math.PI * 4) * 0.12 * (1 - e * 0.5); sw.rotation.x = Math.sin(e * Math.PI * 3) * 0.08; }, dur: 2 };
}
DETAIL.chime = [];

/* roses: one long stem, or a bouquet of 5, 10 or 100 heads in layered wrapping paper, tied with a ribbon bow.
   Each head is built once (a tight spiral bud, three rings of cupped petals opening outward, five sepals) and copied, its petals merged into one mesh per material */
function petalG(w, h, cup, curl) { // one petal: a rounded blade, cupped across, its tip curled back; base at the origin, up +y, its inside toward +z
  const nu = 6, nv = 7, P = [], I = [];
  for (let j = 0; j <= nv; j++) { const v = j / nv, wd = w * (0.35 + 0.65 * Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.62)) * (v > 0.85 ? 1 - (v - 0.85) * 2.2 : 1);
    for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1; P.push(u * wd / 2, v * h, cup * wd * (u * u - 0.35) - curl * h * Math.max(0, v - 0.55) ** 2 * 3); } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function roseParts(open) { // a unit head (about 1 across, its base at y 0): [petals, green]
  const pet = [], grn = [];
  const bud = new THREE.LatheGeometry([new THREE.Vector2(0.0001, 0.05), new THREE.Vector2(0.16, 0.12), new THREE.Vector2(0.2, 0.32), new THREE.Vector2(0.14, 0.5), new THREE.Vector2(0.05, 0.56), new THREE.Vector2(0.0001, 0.55)], 14); pet.push(bud); // the tight centre
  const rings = [[3, 0.36, 0.5, 0.28, 0.12, 0.04], [5, 0.5, 0.56, 0.55 + open * 0.2, 0.2, 0.09], [6, 0.62, 0.55, 0.85 + open * 0.35, 0.28, 0.13], [7, 0.66, 0.5, 1.2 + open * 0.4, 0.35, 0.16]];
  rings.forEach(([n, w, h, tilt, curl, r], k) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + k * 0.9; pet.push(petalG(w, h, 0.35, curl).rotateX(-tilt * 0.55).translate(0, 0.04, r).rotateY(a)); } });
  for (let i = 0; i < 5; i++) grn.push(petalG(0.16, 0.36, 0.1, 0.6).rotateX(-2.1).translate(0, 0.08, 0.08).rotateY(i * Math.PI * 0.4 + 0.3)); // the sepals, turned down
  grn.push(new THREE.SphereGeometry(0.11, 10, 8).scale(1, 0.8, 1).translate(0, 0.02, 0)); // the hip under them
  return [mergeG(pet), mergeG(grn)];
}
function leafG(len) { // a serrated rose leaflet, slightly folded along its midrib
  const s = new THREE.Shape(), n = 7; s.moveTo(0, 0); for (let i = 1; i <= n; i++) { const t = i / n, w = len * 0.32 * Math.sin(t * Math.PI) ** 0.8; s.lineTo(w * 1.08, t * len - len * 0.04); s.lineTo(w, t * len); }
  for (let i = n; i >= 1; i--) { const t = i / n, w = len * 0.32 * Math.sin(t * Math.PI) ** 0.8; s.lineTo(-w, t * len); s.lineTo(-w * 1.08, t * len - len * 0.04); } s.closePath();
  const g = new THREE.ShapeGeometry(s, 2), pa = g.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.abs(pa.getX(i)) * 0.35 - (pa.getY(i) / len) ** 2 * len * 0.12); g.computeVertexNormals(); return g;
}
function leafSprig(at, dir, len) { // a petiole with three or five leaflets, at the end and in pairs
  const out = [], q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), dir.clone().normalize()), m = new THREE.Matrix4().compose(at, q, new V3(1, 1, 1));
  out.push(new THREE.CylinderGeometry(0.0012, 0.0016, len, 5).translate(0, len / 2, 0).applyMatrix4(m));
  out.push(leafG(len * 0.55).translate(0, len, 0).applyMatrix4(m)); for (const [t, s] of [[0.6, 1], [0.6, -1], [0.3, 1], [0.3, -1]]) out.push(leafG(len * 0.42).rotateZ(s * -1.05).translate(0, len * t, 0).applyMatrix4(m));
  return out;
}
function roseGeo(group, W, D, H) {
  const own = meshIn(group), st = S.style || 'one', cz = -D / 2;
  const red = new THREE.MeshStandardMaterial({ color: 0xa50f2a, roughness: 0.6, side: THREE.DoubleSide }), stemM = new THREE.MeshStandardMaterial({ color: 0x3d6a2c, roughness: 0.65, side: THREE.DoubleSide }), leafM = new THREE.MeshStandardMaterial({ color: 0x2f5f2a, roughness: 0.55, side: THREE.DoubleSide });
  const heads = [], greens = [], stems = [], put = (p, up, sz, open) => { const [pg, gg] = roseParts(open), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), up.clone().normalize()), m = new THREE.Matrix4().compose(p, q, new V3(sz, sz, sz)); heads.push(pg.applyMatrix4(m)); greens.push(gg.applyMatrix4(m)); };
  if (st === 'one') {
    const hs = Math.min(W, D) * 0.95, top = H - hs * 0.62, k = new THREE.CatmullRomCurve3([new V3(0, 0, cz), new V3(0.004, top * 0.4, cz), new V3(-0.003, top * 0.75, cz), new V3(0, top, cz)]);
    stems.push(new THREE.TubeGeometry(k, 24, 0.0032, 8)); put(new V3(0, top - 0.002, cz), new V3(0.03, 1, 0.08), hs, 0.25);
    for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.1, p = k.getPoint(t), a = i * 2.4; stems.push(new THREE.ConeGeometry(0.0016, 0.005, 5).rotateZ(-Math.PI / 2 + 0.5).rotateY(a).translate(p.x, p.y, p.z)); } // the thorns
    for (const [t, d] of [[0.42, new V3(1, 0.9, 0.3)], [0.62, new V3(-1, 1, -0.2)], [0.78, new V3(0.6, 1, -0.6)]]) greens.push(...leafSprig(k.getPoint(t), d, Math.min(0.09, H * 0.14)));
    group.userData.stemR = 0.0032; group.userData.gripY = top * 0.38;
  } else {
    const n = { b5: 5, b10: 10, b100: 100 }[st] || 5, R = Math.min(W, D) / 2, big = n >= 100, tieY = H * (big ? 0.2 : 0.26), domeY = H - R * (big ? 0.62 : 0.55), hs = big ? R * 0.24 : n >= 10 ? R * 0.5 : R * 0.62;
    // the heads on a dome: a golden-angle spiral from the centre outward, each facing out along the dome
    for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : Math.sqrt((i + 0.5) / n), a = i * 2.39996, rr = t * (R - hs * 0.42), y = domeY - (rr / R) ** 2 * R * (big ? 0.35 : 0.42), up = new V3(Math.cos(a) * rr / R * 0.9, 1, Math.sin(a) * rr / R * 0.9), p = new V3(Math.cos(a) * rr, y, cz + Math.sin(a) * rr);
      put(p, up, hs, 0.2 + (i % 3) * 0.12); stems.push(new THREE.CylinderGeometry(0.0028, 0.0028, 1, 6).translate(0, 0.5, 0).applyMatrix4(new THREE.Matrix4().compose(new V3(rr * 0.12 * Math.cos(a), tieY, cz + rr * 0.12 * Math.sin(a)), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), p.clone().sub(new V3(rr * 0.12 * Math.cos(a), tieY, cz + rr * 0.12 * Math.sin(a))).normalize()), new V3(1, p.distanceTo(new V3(rr * 0.12 * Math.cos(a), tieY, cz + rr * 0.12 * Math.sin(a))), 1)))); }
    // greenery and baby's breath tucked round the outer ring
    const gn = big ? 22 : n >= 10 ? 9 : 6, sm = []; for (let i = 0; i < gn; i++) { const a = (i / gn) * Math.PI * 2 + 0.2, rr = R * 0.72, p = new V3(Math.cos(a) * rr, domeY - R * (big ? 0.3 : 0.38), cz + Math.sin(a) * rr); greens.push(...leafSprig(p.clone().setY(p.y - R * 0.1), new V3(Math.cos(a) * 0.6, 1, Math.sin(a) * 0.6), R * (big ? 0.2 : 0.32)));
      for (let j = 0; j < (big ? 6 : 9); j++) { const b = a + (j - 4) * 0.06, r2 = rr * (0.92 + (j % 3) * 0.05); sm.push(new THREE.IcosahedronGeometry(0.0035, 0).translate(Math.cos(b) * r2, p.y + R * 0.08 + (j % 4) * 0.006, cz + Math.sin(b) * r2)); } }
    own(mergeG(sm), new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.8 })); // baby's breath
    // the stems bundled below the tie, cut square
    const sb = big ? 0.03 : n >= 10 ? 0.014 : 0.011; own(new THREE.CylinderGeometry(sb, sb * 0.9, tieY, 20).translate(0, tieY / 2, cz), stemM); own(new THREE.CircleGeometry(sb * 0.9, 20).rotateX(Math.PI / 2).translate(0, 0.0005, cz), new THREE.MeshStandardMaterial({ color: 0x9cb87a, roughness: 0.8 }));
    // the wrapping: three sheets, each a fan of paper with a soft wavy top, an inner tissue and two outer kraft sheets, overlapping round the bunch
    const sheet = (rIn, rOut, h0, h1, a0, len, col) => { const g = new THREE.CylinderGeometry(rOut, rIn, h1 - h0, 40, 6, true, a0, len), pa = g.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i), f = (y + (h1 - h0) / 2) / (h1 - h0), x = pa.getX(i), z = pa.getZ(i), ang = Math.atan2(x, z), s = 1 + 0.06 * Math.sin(ang * 9) * f * f; pa.setX(i, x * s); pa.setZ(i, z * s); pa.setY(i, y + Math.sin(ang * 5 + a0) * 0.012 * f * f); } g.computeVertexNormals(); own(g.translate(0, (h0 + h1) / 2, cz), new THREE.MeshStandardMaterial({ color: col, roughness: 0.92, side: THREE.DoubleSide })); };
    const rT = sb * 1.15, top = domeY - R * (big ? 0.34 : 0.4); // the paper stops below the heads, so the roses show
    sheet(rT, R * 0.9, tieY - 0.02, top + R * 0.08, 0, Math.PI * 2, 0xf7f2ec); // the tissue, all round
    sheet(rT * 1.08, R * 0.93, tieY - 0.03, top, -0.4, Math.PI * 1.25, 0xd9bf9a); sheet(rT * 1.12, R * 0.95, tieY - 0.035, top - R * 0.1, Math.PI * 0.9, Math.PI * 1.15, 0xc9a77c); // two kraft sheets, offset
    own(new THREE.ConeGeometry(rT * 1.12, R * 0.25, 24, 1, true).rotateX(Math.PI).translate(0, tieY - 0.035 - R * 0.06, cz), new THREE.MeshStandardMaterial({ color: 0xc9a77c, roughness: 0.92, side: THREE.DoubleSide })); // the paper gathered under the tie
    // the ribbon: a band round the tie, a bow with two loops, two tails
    const rb = mats.foam, ry = tieY, rr = rT * 1.16; own(new THREE.CylinderGeometry(rr, rr, 0.022, 32, 1, true).translate(0, ry, cz), rb);
    for (const s of [-1, 1]) { own(new THREE.TorusGeometry(R * 0.09, 0.0045, 6, 20).scale(1.3, 0.75, 0.35).translate(s * R * 0.1, ry + 0.004, cz + rr + 0.006), rb); own(new RoundedBoxGeometry(0.018, R * 0.32, 0.002, 1, 0.001).translate(0, -R * 0.16, 0).rotateZ(s * 0.28).translate(s * 0.006, ry - 0.004, cz + rr + 0.005), rb); }
    own(new THREE.SphereGeometry(0.008, 12, 8).scale(1, 1, 0.6).translate(0, ry, cz + rr + 0.006), rb); // the knot
    group.userData.stemR = sb; group.userData.gripY = tieY * 0.5; group.userData.wrap = { y0: tieY - 0.035, y1: top, r0: rT * 1.12, r1: R * 0.95 }; // the outer paper cone, for holding a big bouquet by it
  }
  own(mergeG(heads), red); own(mergeG(greens), leafM); if (stems.length) own(mergeG(stems), stemM);
}
DETAIL.rose = [];

/* a packing tape gun: a pistol grip under a body, the roll of wide tape on a hub above it with a tension knob, the tape running down to a rubber roller and a toothed steel blade at the front */
function tapegunLay(W, D, H) { return { hw: 0.032, hd: 0.036, hh: Math.min(0.105, H * 0.42), hc: Math.min(0.105, H * 0.42) * 0.5, hz: -D / 2 }; }
function tapegunGeo(group, W, D, H) {
  const own = meshIn(group), L = tapegunLay(W, D, H), dk = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.6 }), rub = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.85 });
  const tw = Math.min(0.05, W - 0.026), R = Math.min(0.062, (H - L.hh - 0.018) / 2, D * 0.33), yc = H - R, zc = L.hz + 0.006, px = -tw / 2 - 0.006; // the roll: its axis along x, its centre; the side plate's x
  const tape = new THREE.MeshStandardMaterial({ color: 0xc29452, roughness: 0.3, metalness: 0.05 }), card = new THREE.MeshStandardMaterial({ color: 0xb08a5a, roughness: 0.95 });
  const ax = (g) => g.rotateZ(Math.PI / 2); // a cylinder laid along x
  own(ax(new THREE.CylinderGeometry(R, R, tw, 64)).translate(0, yc, zc), tape); // the tape
  own(ax(new THREE.CylinderGeometry(R * 0.66, R * 0.66, tw + 0.001, 48)).translate(0, yc, zc), card); // the card core's ends
  own(ax(new THREE.CylinderGeometry(R * 0.6, R * 0.6, tw - 0.002, 40)).translate(0, yc, zc), dk); // the hub inside the core
  own(ax(new THREE.CylinderGeometry(R * 0.52, R * 0.52, 0.004, 40)).translate(px, yc, zc), mats.foam); // the hub's plate
  own(ax(new THREE.CylinderGeometry(0.011, 0.013, 0.008, 24)).translate(px - 0.006, yc, zc), dk); own(new RoundedBoxGeometry(0.006, 0.032, 0.01, 2, 0.0025).translate(px - 0.008, yc, zc), dk); // the tension knob with its wing
  const bar = (y0, z0, y1, z1, w) => { const l = Math.hypot(y1 - y0, z1 - z0); own(new RoundedBoxGeometry(0.005, l + w, w, 2, 0.002).rotateX(Math.atan2(z1 - z0, y1 - y0)).translate(px, (y0 + y1) / 2, (z0 + z1) / 2), mats.foam); }; // a flat arm of the side plate
  const ry = L.hh + 0.01, rz = -0.018; // the roller's centre
  bar(yc, zc, L.hh + 0.005, zc, 0.024); bar(yc, zc, ry, rz, 0.02); // the side plate: down from the hub to the body, and forward to the roller
  own(new RoundedBoxGeometry(tw + 0.016, 0.018, Math.abs(L.hz) + 0.02 + rz, 3, 0.006).translate(0, L.hh - 0.004, (L.hz - 0.02 + rz) / 2 - 0.004), mats.foam); // the body over the grip, out to the front
  own(new RoundedBoxGeometry(L.hw, L.hh, L.hd, 4, 0.012).rotateX(0.12).translate(0, L.hh / 2, L.hz - 0.004), mats.foam); // the pistol grip
  for (let i = 0; i < 4; i++) own(new RoundedBoxGeometry(L.hw + 0.001, 0.004, L.hd * 0.55, 2, 0.0015).rotateX(0.12).translate(0, 0.022 + i * 0.016, L.hz - 0.002 + L.hd * 0.2 - i * 0.002), rub); // finger ridges on its front
  for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.004, 0.03, 0.03, 2, 0.0015).translate(s * (tw / 2 + 0.004), ry - 0.004, rz + 0.002), mats.foam); // the roller's brackets
  own(ax(new THREE.CylinderGeometry(0.011, 0.011, tw + 0.002, 32)).translate(0, ry, rz), rub); // the pressure roller
  const bl = new THREE.Shape(), bw = tw + 0.008; bl.moveTo(-bw / 2, 0.012); bl.lineTo(bw / 2, 0.012); bl.lineTo(bw / 2, 0); const nT = 16; for (let i = nT; i >= 0; i--) bl.lineTo(-bw / 2 + (i / nT) * bw, i % 2 ? -0.003 : 0); bl.lineTo(-bw / 2, 0.012);
  own(new THREE.ExtrudeGeometry(bl, { depth: 0.0008, bevelEnabled: false }).rotateX(-0.5).translate(0, ry - 0.022, -0.006), steel); // the toothed blade, under the roller at the front
  // the tape running from the roll's front to the roller, and its end hanging over the blade
  const strip = (y0, z0, y1, z1) => { const l = Math.hypot(y1 - y0, z1 - z0), g = new THREE.PlaneGeometry(tw, l).rotateX(Math.atan2(z1 - z0, y1 - y0)); own(g.translate(0, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.MeshStandardMaterial({ color: 0xc89a56, roughness: 0.35, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); };
  strip(yc - R * 0.2, zc + R * 0.98, ry + 0.004, rz + 0.0115); strip(ry, rz + 0.0112, ry - 0.026, -0.002);
}
/* an instant-noodle cup: a tapered paper cup with a rolled rim, white inside, a printed band near the top; a foil-paper lid sealed on the rim with
   its pull tab at the front */
function cupnoodleGeo(group, W, D, H) {
  const own = meshIn(group), R = Math.min(W, D) / 2, rb = R * (R > 0.06 ? 0.76 : 0.7), t = 0.0012 /* foot to top: about 70 of 100 mm on a small cup, 108 of 143 on a large one */, cz = -D / 2, V2 = THREE.Vector2, white = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.8, side: THREE.DoubleSide });
  const body = Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }), rr = (y) => rb + (R - rb) * (y / H);
  own(new THREE.LatheGeometry([new V2(rb - 0.003, 0), new V2(rb, 0.003), new V2(rr(H - 0.004), H - 0.004)], 64).translate(0, 0, cz), body); // the printed outside
  own(new THREE.LatheGeometry([new V2(rr(H - 0.004) - t, H - 0.004), new V2(rb - t, 0.006), new V2(0, 0.006)], 64).translate(0, 0, cz), white); // white inside
  own(new THREE.CylinderGeometry(rb - 0.003, rb - 0.003, 0.001, 48).translate(0, 0.0005, cz), white); // the foot
  { const wood = new THREE.MeshStandardMaterial({ color: 0xd9b98a, roughness: 0.75 }), L = 0.21; // a pair of disposable wooden chopsticks lying beside it on the table, tapered square sticks, still joined at the top
    for (const sx of [-1, 1]) { const g = new THREE.CylinderGeometry(0.0022, 0.0034, L, 4, 1).rotateY(Math.PI / 4).rotateX(Math.PI / 2).translate(sx * 0.0029, 0.0034, 0); g.rotateY(-0.35); g.translate(R + 0.035, 0, cz + 0.01); own(g, wood); }
    const sl = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.9 }), sg = new THREE.BoxGeometry(0.0125, 0.0072, 0.05).translate(0, 0.0034, -L * 0.18).rotateY(-0.35); sg.translate(R + 0.035, 0, cz + 0.01); own(sg, sl); } // a paper sleeve round the upper part
  if (S.pkey === 'cupnS') own(new THREE.CylinderGeometry(rr(H * 0.985) + 0.0004, rr(H * 0.93) + 0.0004, H * 0.055, 64, 1, true).translate(0, H * 0.957, cz), white); else own(new THREE.CylinderGeometry(rr(H * 0.86) + 0.0004, rr(H * 0.66) + 0.0004, H * 0.2, 64, 1, true).translate(0, H * 0.76, cz), white); // a band round the top of the print (a thin white lip on the small tall cup)
  own(new THREE.TorusGeometry(R - 0.001, 0.0015, 8, 64).rotateX(Math.PI / 2).translate(0, H - 0.002, cz), white); // the rolled rim
  if (S.pkey === 'cupnS') { const yb = H * 0.72, br = new THREE.MeshStandardMaterial({ color: 0x9a4a1e, roughness: 0.15, transparent: true, opacity: 0.85 }), nd = new THREE.MeshStandardMaterial({ color: 0xe8c27a, roughness: 0.55 }); // the small tall cup, opened, hot water in: the broth and the curly noodles
    own(new THREE.CircleGeometry(rr(yb) - t, 48).rotateX(-Math.PI / 2).translate(0, yb, cz), br);
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < 70; k++) { const a0 = rnd() * 6.28, r0 = Math.sqrt(rnd()) * (rr(yb) - 0.006), pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18, a = a0 + u * 1.6 + Math.sin(u * 20 + k) * 0.25, r = Math.max(0.002, Math.min(rr(yb) - 0.004, r0 + Math.sin(u * 16 + k) * 0.005)), heap = 0.006 * (1 - r / R); pts.push(new V3(Math.cos(a) * r, yb - 0.003 + heap + Math.sin(u * 26 + k) * 0.0025 + rnd() * 0.0015, cz + Math.sin(a) * r)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 54, 0.0016, 6), nd); } /* a nest of wavy noodles heaped a little in the middle */
    return; }
  const lid = new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.45, metalness: 0.25 }), sh = new THREE.Shape(); sh.absarc(0, 0, R + 0.0015, 0, Math.PI * 2);
  own(new THREE.ExtrudeGeometry(sh, { depth: 0.0008, bevelEnabled: false, curveSegments: 48 }).rotateX(-Math.PI / 2).translate(0, H + 0.0002, cz), lid); // the sealed lid
  { const tb = new THREE.Shape(), tw = R * 0.32; tb.moveTo(-tw / 2, 0); tb.lineTo(tw / 2, 0); tb.lineTo(tw * 0.32, 0.016); tb.quadraticCurveTo(0, 0.02, -tw * 0.32, 0.016); tb.closePath(); own(new THREE.ExtrudeGeometry(tb, { depth: 0.0008, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, H + 0.0002, cz + R - 0.002), lid); } // the pull tab, out past the rim toward you
  group.userData.ctrlPt = new V3(0, H + 0.002, cz + R + 0.01);
}
DETAIL.cupnoodle = [MAT_ROW];
NEWK.add('cupnoodle'); NEWGEO.cupnoodle = cupnoodleGeo;
NEWK.add('tapegun'); NEWK.add('penhold'); NEWK.add('cardhold'); NEWK.add('nameplate'); NEWK.add('calc'); NEWK.add('pbank'); NEWK.add('spice'); NEWK.add('deskphone'); NEWK.add('wboard'); NEWK.add('pscreen'); NEWK.add('vitrine'); NEWK.add('doorhook'); NEWK.add('winac'); NEWK.add('sbar'); NEWK.add('hifi'); NEWK.add('bookcase'); NEWK.add('magrack'); NEWK.add('wclock'); NEWK.add('extg'); NEWK.add('cctv'); NEWK.add('chime'); NEWK.add('rose');
Object.assign(NEWGEO, { tapegun: tapegunGeo, penhold: penholdGeo, cardhold: cardholdGeo, nameplate: nameplateGeo, calc: calcGeo, pbank: pbankGeo, spice: spiceGeo, deskphone: deskphoneGeo, wboard: wboardGeo, pscreen: pscreenGeo, vitrine: vitrineGeo, doorhook: doorhookGeo, winac: winacGeo, sbar: sbarGeo, hifi: hifiGeo, bookcase: bookcaseGeo, magrack: magrackGeo, wclock: wclockGeo, extg: extgGeo, cctv: cctvGeo, chime: chimeGeo, rose: roseGeo });
NAT_COL.extg = NAT_EXTG;
