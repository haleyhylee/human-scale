/* street batch: fences (crowd barrier, guard rail, welded mesh, expanded metal 1 and 2 tier), road mirror, parking bay, no-parking rubber cone, manhole and drain grate, road signs, bus stop shelter, snow sled */
const abSteel = () => new THREE.MeshStandardMaterial({ color: 0xc9cdd1, metalness: 0.75, roughness: 0.32 }), abConc = () => new THREE.MeshStandardMaterial({ color: 0xb8b4ad, roughness: 0.92 }), abAsph = () => new THREE.MeshStandardMaterial({ color: 0x46484b, roughness: 0.95 });
const abTube = (own, a, b, r, m, seg = 12) => { const d = new V3().subVectors(b, a), l = d.length(); return own(new THREE.CylinderGeometry(r, r, l, seg).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), m); };
const abUV = (g, u, v) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return g; };
const abDiamond = () => { const t = texOnce('abDiamond', 128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#8f969c'; c.lineWidth = 16; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w / 2, 0); c.lineTo(w, h / 2); c.lineTo(w / 2, h); c.closePath(); c.stroke(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide }); };

function fenceGeo(group, W, D, H) {
  const own = meshIn(group), fm = frameMatOf(dv('fmat'), mats.foam), st = abSteel(), style = S.style || 'crowd', cz = -D / 2;
  if (style === 'crowd') { // a crowd-control barrier: a tube frame, its top corners bent round, vertical bars, a flat foot bar across each end
    const r = 0.019, fy = 0.12, x0 = W / 2 - 0.08, rb = 0.08; // the frame stands 12 cm above the ground on its legs
    const p = new THREE.CurvePath(); const L = (a, b) => p.add(new THREE.LineCurve3(a, b)); const Q = (a, c, b) => p.add(new THREE.QuadraticBezierCurve3(a, c, b));
    L(new V3(-x0, fy, cz), new V3(-x0, H - rb, cz)); Q(new V3(-x0, H - rb, cz), new V3(-x0, H, cz), new V3(-x0 + rb, H, cz)); L(new V3(-x0 + rb, H, cz), new V3(x0 - rb, H, cz)); Q(new V3(x0 - rb, H, cz), new V3(x0, H, cz), new V3(x0, H - rb, cz)); L(new V3(x0, H - rb, cz), new V3(x0, fy, cz));
    own(new THREE.TubeGeometry(p, 80, r, 12, false), fm);
    abTube(own, new V3(-x0, fy + 0.04, cz), new V3(x0, fy + 0.04, cz), r, fm); abTube(own, new V3(-x0, H * 0.48, cz), new V3(x0, H * 0.48, cz), 0.009, fm); // the bottom rail, a flat middle bar
    const n = Math.max(4, Math.round((2 * x0) / 0.17)); for (let i = 1; i < n; i++) { const x = -x0 + (i / n) * 2 * x0; abTube(own, new V3(x, fy + 0.04, cz), new V3(x, H, cz), 0.009, fm, 8); } // the bars
    for (const s of [-1, 1]) { abTube(own, new V3(s * x0, 0.02, cz), new V3(s * x0, fy + 0.02, cz), r * 0.8, fm); own(new THREE.BoxGeometry(0.05, 0.03, D - 0.02).translate(s * x0, 0.015, cz), fm); } // the legs into the foot bars
    { const h = new THREE.BoxGeometry(0.03, 0.04, 0.03); own(h.translate(x0 + 0.03, H * 0.75, cz), st); } // the hook to link the next one
    return; }
  if (style === 'guard') { // a pedestrian guard rail: a low concrete curb, square posts with caps, three stainless pipes through them
    own(new THREE.BoxGeometry(W, 0.15, D).translate(0, 0.075, cz), abConc());
    const n = Math.max(1, Math.round(W / 1.8)), ps = 0.08; for (let i = 0; i <= n; i++) { const x = -W / 2 + 0.06 + (i / n) * (W - 0.12); own(new THREE.BoxGeometry(ps, H - 0.15, ps).translate(x, 0.15 + (H - 0.15) / 2, cz), fm); own(new THREE.CylinderGeometry(0.03, 0.035, 0.03, 20).translate(x, H + 0.015, cz), new THREE.MeshStandardMaterial({ color: 0xc8a050, metalness: 0.85, roughness: 0.3 })); } // posts and their brass caps
    for (const y of [0.42, 0.66, 0.9].map((f) => 0.15 + (H - 0.15) * f)) abTube(own, new V3(-W / 2, y, cz), new V3(W / 2, y, cz), 0.022, st, 16);
    return; }
  if (style === 'mesh') { // a welded mesh panel: 4 mm wires every 5 cm, the panel's top and bottom folded into a V for stiffness, a post at each end
    const ph = H - 0.05, wr = 0.0025, n = Math.round((W - 0.1) / 0.05), z = cz;
    const v = new THREE.CatmullRomCurve3([new V3(0, 0.05, 0), new V3(0, 0.1, 0), new V3(0, 0.14, 0.03), new V3(0, 0.18, 0), new V3(0, ph - 0.12, 0), new V3(0, ph - 0.08, 0.03), new V3(0, ph - 0.04, 0), new V3(0, ph, 0)], false, 'catmullrom', 0.1);
    const vg = new THREE.TubeGeometry(v, 24, wr, 5, false); for (let i = 0; i <= n; i++) own(vg.clone().translate(-W / 2 + 0.05 + i * (W - 0.1) / n, 0, z), fm);
    for (const y of [0.05, 0.14, 0.3, 0.5, 0.7, 0.9].map((f) => f < 0.2 ? f : 0.18 + (ph - 0.36) * (f - 0.3) / 0.6 + 0.0)) abTube(own, new V3(-W / 2 + 0.05, y, z + (Math.abs(y - 0.14) < 0.01 ? 0.03 : 0)), new V3(W / 2 - 0.05, y, z + (Math.abs(y - 0.14) < 0.01 ? 0.03 : 0)), wr, fm, 5);
    for (const y of [ph - 0.08, ph, ph - 0.18]) abTube(own, new V3(-W / 2 + 0.05, y, z + (Math.abs(y - (ph - 0.08)) < 0.01 ? 0.03 : 0)), new V3(W / 2 - 0.05, y, z + (Math.abs(y - (ph - 0.08)) < 0.01 ? 0.03 : 0)), wr, fm, 5); // the horizontals, in the folds too
    for (const s of [-1, 1]) { own(new THREE.CylinderGeometry(0.03, 0.03, H + 0.02, 16).translate(s * (W / 2 - 0.015), (H + 0.02) / 2, z - 0.035), fm); for (const y of [0.25, ph / 2, ph - 0.25]) own(new THREE.BoxGeometry(0.05, 0.03, 0.05).translate(s * (W / 2 - 0.03), y, z - 0.015), st); } // the posts and their clips
    return; }
  // expanded metal: galvanised square posts, each panel a tube frame filled with diamond mesh; two tiers stack a second panel on top
  const tiers = style === 'exp2' ? 2 : 1, th = (H - 0.06) / tiers, n = Math.max(1, Math.round(W / 2.0)), pw = W / n, mesh = abDiamond(), ps = 0.075;
  for (let i = 0; i <= n; i++) { const x = -W / 2 + i * pw; own(new THREE.BoxGeometry(ps, H, ps).translate(x, H / 2, cz), fm); own(new THREE.BoxGeometry(ps + 0.01, 0.01, ps + 0.01).translate(x, H + 0.005, cz), fm); own(new THREE.BoxGeometry(0.3, 0.12, 0.3).translate(x, 0.06, cz), abConc()); } // posts on concrete footings
  for (let i = 0; i < n; i++) for (let t = 0; t < tiers; t++) { const x = -W / 2 + (i + 0.5) * pw, w = pw - ps - 0.04, y0 = 0.1 + t * th, h = th - 0.08, fr = 0.016;
    for (const [a, b] of [[[-w / 2, 0], [w / 2, 0]], [[-w / 2, h], [w / 2, h]], [[-w / 2, 0], [-w / 2, h]], [[w / 2, 0], [w / 2, h]]]) abTube(own, new V3(x + a[0], y0 + a[1], cz), new V3(x + b[0], y0 + b[1], cz), fr, fm, 10);
    own(abUV(new THREE.PlaneGeometry(w, h), w / 0.06, h / 0.03).translate(x, y0 + h / 2, cz), mesh); // the mesh, 6 by 3 cm diamonds
    for (const s of [-1, 1]) for (const f of [0.2, 0.8]) own(new THREE.BoxGeometry(0.04, 0.04, 0.03).translate(x + s * (w / 2 + 0.02), y0 + h * f, cz), st); } // the clamps to the posts
}
NEWK.add('fence'); NEWGEO.fence = fenceGeo; DETAIL.fence = [];

function rmirGeo(group, W, D, H) { // a road traffic mirror: a convex round mirror in its housing with a hood, on a tall pole, turned to look round the corner
  const own = meshIn(group), m = mats.foam, R = W / 2, cy = H - R - 0.05, cz = -D / 2, st = abSteel();
  own(new THREE.CylinderGeometry(0.038, 0.038, cy - 0.1, 20).translate(0, (cy - 0.1) / 2, cz - 0.12), st); own(new THREE.CylinderGeometry(0.08, 0.1, 0.05, 24).translate(0, 0.025, cz - 0.12), st); // the pole, its base flange
  const g = new THREE.Group(); g.position.set(0, cy, cz + 0.02); g.rotation.y = deg(15); g.rotation.x = deg(4); group.add(g); const o = meshIn(g);
  o(new THREE.CylinderGeometry(R, R * 0.95, 0.08, 64).rotateX(Math.PI / 2).translate(0, 0, -0.04), m); // the housing, its back in the colour
  o(new THREE.TorusGeometry(R - 0.015, 0.02, 10, 64), m); // the rim
  const SR = R * 1.5, th = Math.asin((R - 0.03) / SR), cap = new THREE.SphereGeometry(SR, 64, 24, 0, Math.PI * 2, 0, th).rotateX(Math.PI / 2); cap.translate(0, 0, -SR * Math.cos(th) + 0.005); // a strongly domed acrylic mirror
  { const uv = cap.attributes.uv, p = cap.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * R), 0.5 + p.getY(i) / (2 * R)); }
  const fish = texOnce('abFish', 512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#cfe3f2'); g.addColorStop(0.5, '#eef4f7'); g.addColorStop(0.52, '#8d9196'); g.addColorStop(1, '#5d6064'); c.fillStyle = g; c.fillRect(0, 0, w, h); // the street seen in it, bent round: sky above a curved horizon, road below, a kerb and the lane line bowing out
    c.strokeStyle = '#f2f2ee'; c.lineWidth = 10; c.setLineDash([40, 30]); c.beginPath(); c.moveTo(256, 512); c.quadraticCurveTo(250, 380, 256, 268); c.stroke(); c.setLineDash([]); c.strokeStyle = '#b9b4ac'; c.lineWidth = 26; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256 + s * 300, 512); c.quadraticCurveTo(256 + s * 120, 330, 256 + s * 40, 268); c.stroke(); }
    c.fillStyle = '#9aa29a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256 + s * 60, 268); c.quadraticCurveTo(256 + s * 200, 150, 256 + s * 300, 120); c.lineTo(256 + s * 300, 268); c.closePath(); c.fill(); }
    const r = c.createRadialGradient(256, 256, 120, 256, 256, 256); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(40,50,60,0.45)'); c.fillStyle = r; c.fillRect(0, 0, w, h); });
  o(cap, new THREE.MeshPhysicalMaterial({ map: fish, emissiveMap: fish, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.05, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03 })); // the convex mirror, showing the bent street (no real reflection: the scene has no street to show)
  for (const y of [-R * 0.5, R * 0.5]) o(new THREE.BoxGeometry(0.08, 0.04, 0.16).translate(0, y, -0.14), st); // the bracket arms to the pole
}
NEWK.add('rmir'); NEWGEO.rmir = rmirGeo; DETAIL.rmir = [];

function pbayGeo(group, W, D, H) { // a parking bay painted on asphalt: side lines, wheel stops near the back; the accessible bay blue with its symbol and the side aisle hatched
  const own = meshIn(group), acc = S.style === 'acc', aisle = acc ? 1.0 : 0, line = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.7 }), bw = W - aisle;
  own(new THREE.BoxGeometry(W + 1.2, 0.02, D + 0.6).translate(0, -0.01, -D / 2), abAsph());
  const x0 = -W / 2, xs = [x0, x0 + bw]; if (acc) xs.push(W / 2);
  for (const x of xs) own(new THREE.BoxGeometry(0.1, 0.003, D).translate(x, 0.0015, -D / 2), line); // the 10 cm lines
  const tag = S.style === 'small' ? '경차' : S.style === 'large' ? '대형' : null; if (tag) own(new THREE.PlaneGeometry(1.4, 0.7).rotateX(-Math.PI / 2).translate(x0 + bw / 2, 0.0035, -D * 0.35), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.7, map: texOnce('pbayT' + tag, 512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#f4f4f0'; c.font = 'bold 170px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(w / 2, h / 2); c.rotate(Math.PI); c.fillText(tag, 0, 8); c.restore(); }) })); // the bay's word painted on, read from the aisle
  if (acc) { own(new THREE.BoxGeometry(bw - 0.1, 0.002, D).translate(x0 + bw / 2, 0.001, -D / 2), new THREE.MeshStandardMaterial({ color: 0x2f5fb3, roughness: 0.8 }));
    const sym = texOnce('abWheel', 256, 256, (c, w, h) => { c.fillStyle = '#2f5fb3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = 14; c.beginPath(); c.arc(118, 160, 52, 0.2, Math.PI * 1.75); c.stroke(); c.beginPath(); c.arc(120, 52, 18, 0, 7); c.fill(); c.fillRect(110, 72, 18, 70); c.fillRect(110, 132, 70, 16); c.fillRect(166, 132, 16, 70); c.fillRect(166, 190, 34, 14); });
    own(new THREE.PlaneGeometry(1.2, 1.2).rotateX(-Math.PI / 2).translate(x0 + bw / 2, 0.0035, -D * 0.45), new THREE.MeshStandardMaterial({ map: sym, roughness: 0.8 })); // the symbol on the bay
    for (let z = -0.3; z > -D; z -= 0.5) own(new THREE.BoxGeometry(0.08, 0.003, aisle * 1.35).rotateY(deg(45)).translate(x0 + bw + aisle / 2, 0.0015, z), line); } // the hatched aisle beside it
  for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.5, 0.1, 0.15, 2, 0.02).translate(x0 + bw / 2 + s * 0.65, 0.05, -D + 0.85), mats.foam); // the wheel stops, 85 cm from the back
}
NEWK.add('pbay'); NEWGEO.pbay = pbayGeo; DETAIL.pbay = [];

function npconeGeo(group, W, D, H) { // a no-parking rubber cone: a square weighted rubber base, the cone with two reflective bands, a plaque on its top reading 'no parking'
  const own = meshIn(group), m = mats.foam, cz = -D / 2, bh = 0.04, ph = 0.16;
  own(new RoundedBoxGeometry(W, bh, D, 3, 0.02).translate(0, bh / 2, cz), new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.95 })); // the rubber base
  const ch = H - bh - ph + 0.03; own(new THREE.CylinderGeometry(0.03, W * 0.36, ch, 40).translate(0, bh + ch / 2, cz), m); // the cone
  for (const f of [0.35, 0.65]) { const r0 = W * 0.36 + (0.03 - W * 0.36) * (f - 0.06), r1 = W * 0.36 + (0.03 - W * 0.36) * (f + 0.06); own(new THREE.CylinderGeometry(r1 + 0.002, r0 + 0.002, ch * 0.12, 40, 1, true).translate(0, bh + ch * f, cz), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.35, metalness: 0.2 })); } // the reflective bands
  const tex = texOnce('abNoPark', 512, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d02a22'; c.lineWidth = 16; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#d02a22'; c.font = 'bold 120px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('주차금지', w / 2, h / 2 + 6); });
  const py = H - ph / 2, pw = Math.min(0.34, W * 0.9); own(new THREE.BoxGeometry(pw, ph, 0.012).translate(0, py, cz), new THREE.MeshStandardMaterial({ color: 0xffffff })); for (const z of [0.0065, -0.0065]) own(new THREE.PlaneGeometry(pw - 0.01, ph - 0.01).rotateY(z > 0 ? 0 : Math.PI).translate(0, py, cz + z), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); // the plaque, both faces
  own(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 20).translate(0, H - ph - 0.0, cz), m); // its socket in the cone's top
}
NEWK.add('npcone'); NEWGEO.npcone = npconeGeo; DETAIL.npcone = [];

function coverGeo(group, W, D, H) { // a road manhole cover (round, cast pattern, in its frame) or a drain grate (slots across a rectangular frame), set flush in asphalt
  const own = meshIn(group), m = mats.foam, grate = S.style === 'drain', fr = new THREE.MeshStandardMaterial({ color: 0x3a3c3f, metalness: 0.5, roughness: 0.6 }), t = Math.max(0.02, H);
  own(new THREE.BoxGeometry(W + 0.6, 0.02, D + 0.6).translate(0, -0.01 + 0.0, -D / 2), abAsph());
  if (!grate) { const R = W / 2, cz = -D / 2;
    own(new THREE.RingGeometry(R - 0.03, R + 0.05, 64).rotateX(-Math.PI / 2).translate(0, 0.001, cz), fr); // the frame ring
    own(new THREE.CylinderGeometry(R - 0.035, R - 0.035, t * 0.5, 64).translate(0, t * 0.25 - t * 0.5 + 0.004, cz), m); // the cover
    for (const r of [R * 0.3, R * 0.6, R * 0.88]) own(new THREE.TorusGeometry(r, 0.008, 6, 64).rotateX(Math.PI / 2).translate(0, 0.004, cz), m); // its raised rings
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r0 = R * 0.3, r1 = R * 0.88; own(new THREE.BoxGeometry(r1 - r0, 0.008, 0.012).translate((r0 + r1) / 2, 0.004, 0).rotateY(a).translate(0, 0, cz), m); } // the radial ribs between them
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2 + 0.08, r = R * (0.45 + 0.29 * (i % 2)); own(new THREE.BoxGeometry(0.03, 0.007, 0.03).rotateY(a).translate(Math.cos(a) * r, 0.0035, cz + Math.sin(a) * r), m); } // the anti-slip studs
    own(new THREE.CylinderGeometry(R * 0.18, R * 0.18, 0.009, 32).translate(0, 0.0045, cz), m); for (const a of [0, Math.PI]) own(new THREE.BoxGeometry(0.06, 0.004, 0.02).translate(Math.cos(a) * R * 0.75, 0.002, cz), new THREE.MeshStandardMaterial({ color: 0x111111 })); // the centre boss, the lifting slots
    return; }
  own(new THREE.BoxGeometry(W, 0.004, D).translate(0, 0.002 - 0.0, -D / 2), fr); own(new THREE.BoxGeometry(W - 0.08, 0.001, D - 0.08).translate(0, 0.0045, -D / 2), new THREE.MeshStandardMaterial({ color: 0x0c0c0d })); // the frame, the dark gully below
  const n = Math.round((W - 0.1) / 0.035); for (let i = 0; i <= n; i++) own(new THREE.BoxGeometry(0.015, 0.012, D - 0.08).translate(-W / 2 + 0.05 + i * (W - 0.1) / n, 0.006, -D / 2), m); // the bars across the flow
  for (const z of [0.3, 0.7]) own(new THREE.BoxGeometry(W - 0.08, 0.012, 0.015).translate(0, 0.006, -D * z), m);
}
NEWK.add('cover'); NEWGEO.cover = coverGeo; DETAIL.cover = [];

function rsignGeo(group, W, D, H) { // a road sign on its post: round (speed limit), triangle (warning), inverted triangle (stop), square (direction); the border in the colour
  const own = meshIn(group), m = mats.foam, st = abSteel(), kind = S.style || 'round', s = W, cy = H - s / 2, cz = -D / 2, white = (k, draw) => new THREE.MeshStandardMaterial({ map: texOnce(k, 512, 512, draw), roughness: 0.5 });
  own(new THREE.CylinderGeometry(0.03, 0.03, H - 0.05, 20).translate(0, (H - 0.05) / 2, cz - 0.05), st); own(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 20).translate(0, H - 0.04, cz - 0.05), st); // the post well behind the plate, nothing of it through the face
  for (const y of [cy - s * 0.25, cy + s * 0.25]) own(new THREE.BoxGeometry(0.08, 0.03, 0.016).translate(0, y, cz - 0.012), st); // the band clamps, on the plate's back
  const shape = (n, r, rot) => { const sh = new THREE.Shape(); for (let i = 0; i < n; i++) { const a = rot + (i / n) * Math.PI * 2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } sh.closePath(); return sh; };
  const rtri = (r, rc, rot) => { const sh = new THREE.Shape(), P = [0, 1, 2].map((i) => { const a = rot + (i / 3) * Math.PI * 2; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); }); for (let i = 0; i < 3; i++) { const p = P[i], a = P[(i + 2) % 3], b = P[(i + 1) % 3], k = rc * 1.8 / r, p1 = p.clone().lerp(a, k), p2 = p.clone().lerp(b, k); i ? sh.lineTo(p1.x, p1.y) : sh.moveTo(p1.x, p1.y); sh.quadraticCurveTo(p.x, p.y, p2.x, p2.y); } sh.closePath(); return sh; }; // a triangle with rounded corners, as signs are cut
  const plate = (sh, mat, z) => { const g = new THREE.ShapeGeometry(sh, 32); g.computeBoundingBox(); const b = g.boundingBox, a = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXY(i, (p.getX(i) + s / 2) / s, (p.getY(i) + s / 2) / s); return own(g.translate(0, cy, cz + z), mat); };
  const back = (sh) => own(new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false, curveSegments: 32 }).translate(0, cy, cz - 0.002), st);
  let outer, inner, face; const txt = (c, t, size, col, y = 256) => { c.fillStyle = col; c.font = `bold ${size}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 256, y); };
  if (kind === 'round') { outer = new THREE.Shape(); outer.absarc(0, 0, s / 2, 0, Math.PI * 2); inner = new THREE.Shape(); inner.absarc(0, 0, s * 0.39, 0, Math.PI * 2); face = white('abSign30', (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 512); txt(c, '30', 230, '#111'); }); }
  else if (kind === 'tri') { outer = rtri(s * 0.58, 0.035, Math.PI / 2); inner = rtri(s * 0.44, 0.02, Math.PI / 2); face = white('abSignW2', (c) => { c.fillStyle = '#f6c800'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#111'; c.beginPath(); c.moveTo(232, 175); c.lineTo(280, 175); c.lineTo(268, 330); c.lineTo(244, 330); c.closePath(); c.fill(); c.beginPath(); c.arc(256, 372, 22, 0, Math.PI * 2); c.fill(); }); }
  else if (kind === 'stop') { outer = rtri(s * 0.58, 0.035, -Math.PI / 2); inner = rtri(s * 0.5, 0.02, -Math.PI / 2); face = white('abSignS', (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 512); txt(c, '정지', 120, '#fff', 200); }); }
  else { outer = new THREE.Shape(); const r = roundRect(s, s, 0.04); outer = r; outer = (() => { const q = new THREE.Shape(); q.moveTo(-s / 2, -s / 2); q.lineTo(s / 2, -s / 2); q.lineTo(s / 2, s / 2); q.lineTo(-s / 2, s / 2); q.closePath(); return q; })(); inner = (() => { const q = new THREE.Shape(), k = s * 0.45; q.moveTo(-k, -k); q.lineTo(k, -k); q.lineTo(k, k); q.lineTo(-k, k); q.closePath(); return q; })(); face = white('abSignD', (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#111'; c.beginPath(); c.moveTo(256, 90); c.lineTo(380, 230); c.lineTo(300, 230); c.lineTo(300, 420); c.lineTo(212, 420); c.lineTo(212, 230); c.lineTo(132, 230); c.closePath(); c.fill(); }); }
  back(outer); plate(outer, m, 0.003);
  if (kind === 'stop') { const t = new THREE.MeshStandardMaterial({ map: texOnce('abSignS2', 512, 512, (c) => { c.clearRect(0, 0, 512, 512); txt(c, '정지', 130, '#fff', 190); txt(c, 'STOP', 70, '#fff', 290); }), transparent: true }); own(new THREE.PlaneGeometry(s, s).translate(0, cy, cz + 0.005), t); }
  else plate(inner, face, 0.004); // the white face inside the border
}
NEWK.add('rsign'); NEWGEO.rsign = rsignGeo; DETAIL.rsign = [];

function bstopGeo(group, W, D, H) { // a bus stop shelter: posts at the back, a roof cantilevered forward, glass back and one glass end with the route map lit in it, a long perch bench, the arrival display under the roof, the stop sign on its pole
  const own = meshIn(group), m = mats.foam, st = abSteel(), glass = new THREE.MeshStandardMaterial({ color: 0xdfeef0, transparent: true, opacity: 0.25, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), bz = -D + 0.1;
  own(new THREE.BoxGeometry(W + 0.6, 0.12, D + 0.6).translate(0, 0.06 - 0.12, -D / 2), abConc()); // the pavement
  const n = Math.max(2, Math.round(W / 1.4)); for (let i = 0; i <= n; i++) own(new THREE.BoxGeometry(0.1, H - 0.1, 0.1).translate(-W / 2 + 0.05 + i * (W - 0.1) / n, (H - 0.1) / 2, bz), m); // the back posts
  const rf = new THREE.Group(); rf.position.set(0, H - 0.1, bz); rf.rotation.x = deg(4); group.add(rf); const ro = meshIn(rf); ro(new RoundedBoxGeometry(W + 0.2, 0.1, D + 0.15, 2, 0.03).translate(0, 0.05, (D - 0.1) / 2 + 0.02), m); ro(new THREE.BoxGeometry(W, 0.012, D - 0.1).translate(0, 0.104, (D - 0.1) / 2), glass); // the roof, sloping back to drain
  for (let i = 0; i < n; i++) { const x = -W / 2 + 0.05 + (i + 0.5) * (W - 0.1) / n; own(new THREE.BoxGeometry((W - 0.1) / n - 0.1, H - 0.45, 0.012).translate(x, 0.25 + (H - 0.45) / 2, bz + 0.02), glass); } // the back glass
  const ex = -W / 2 + 0.05; own(new THREE.BoxGeometry(0.06, H - 0.1, 0.06).translate(ex, (H - 0.1) / 2, bz + D * 0.62), m); own(new THREE.BoxGeometry(0.012, H - 0.45, D * 0.62 - 0.1).translate(ex, 0.25 + (H - 0.45) / 2, bz + D * 0.31), glass); // the end post and glass
  own(new THREE.BoxGeometry(0.08, 1.75, 1.2).translate(ex - 0.06, 1.2, bz + D * 0.31), m); own(new THREE.PlaneGeometry(1.1, 1.65).rotateY(Math.PI / 2).translate(ex - 0.019, 1.2, bz + D * 0.31), glowM(0xf3f0e6, 0.7)); // the route map light box
  own(new RoundedBoxGeometry(W * 0.6, 0.04, 0.3, 2, 0.015).translate(W * 0.1, 0.46, bz + 0.2), new THREE.MeshStandardMaterial({ color: 0x9a6b44, roughness: 0.7 })); for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.05, 0.44, 0.24).translate(W * 0.1 + s * W * 0.27, 0.22, bz + 0.18), st); // the bench
  own(new THREE.BoxGeometry(0.9, 0.22, 0.08).translate(W * 0.15, H - 0.33, bz + D * 0.55), new THREE.MeshStandardMaterial({ color: 0x18191b })); own(new THREE.PlaneGeometry(0.84, 0.16).translate(W * 0.15, H - 0.33, bz + D * 0.55 + 0.041), glowM(0xffa020, 1.0)); for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 8).translate(W * 0.15 + s * 0.35, H - 0.13, bz + D * 0.55), st); // the arrival display, hung from the roof
  const sx = W / 2 + 0.3, sz = -0.15; own(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 16).translate(sx, 1.45, sz), st); own(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 40).rotateX(Math.PI / 2).translate(sx, 2.6, sz), m); own(new THREE.CircleGeometry(0.22, 40).translate(sx, 2.6, sz + 0.016), new THREE.MeshStandardMaterial({ map: texOnce('abBus', 256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#1b3f8f'; c.font = 'bold 72px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BUS', 128, 132); }) })); // the stop sign
  group.userData.ctrlPt = new V3(ex - 0.02, 1.4, bz + D * 0.31);
}
NEWK.add('bstop'); NEWGEO.bstop = bstopGeo; DETAIL.bstop = [];

function sledGeo(group, W, D, H) { // a snow sled: the moulded plastic one (a tub with a curled front, side grips, a tow rope) or a wooden one (two curved runners, slats, a rope)
  const own = meshIn(group), m = mats.foam, rope = new THREE.MeshStandardMaterial({ color: 0xe8e2d0, roughness: 0.95 });
  if (S.style === 'wood') { const wd = TOP_MAT.wood, rh = H - 0.03;
    for (const s of [-1, 1]) { const x = s * (W / 2 - 0.03), c = new THREE.CatmullRomCurve3([new V3(x, 0.012, -D + 0.05), new V3(x, 0.012, -0.2), new V3(x, 0.04, -0.05), new V3(x, rh * 0.8, 0.0), new V3(x, rh, -0.1)]); own(new THREE.TubeGeometry(c, 40, 0.011, 8, false), abSteel()); // the steel runner, curled up at the front
      for (const z of [-0.25, -D / 2, -D + 0.15]) own(new THREE.BoxGeometry(0.025, rh - 0.02, 0.03).translate(x, (rh - 0.02) / 2 + 0.015, z), wd); }
    for (let i = 0; i < 6; i++) own(new RoundedBoxGeometry(W - 0.02, 0.018, (D - 0.2) / 6 - 0.015, 2, 0.005).translate(0, rh, -0.15 - (i + 0.5) * (D - 0.2) / 6), wd); // the slats
    own(new THREE.BoxGeometry(W - 0.04, 0.03, 0.04).translate(0, rh * 0.8, -0.02), wd); abTube(own, new V3(-W / 2 + 0.05, rh * 0.8, 0.0), new V3(0, rh * 0.5, 0.35), 0.005, rope, 6); abTube(own, new V3(W / 2 - 0.05, rh * 0.8, 0.0), new V3(0, rh * 0.5, 0.35), 0.005, rope, 6); // the front bar and its rope
    return; }
  const sh = new THREE.Shape(); sh.moveTo(0, 0.02); sh.lineTo(-D + 0.12, 0.02); sh.quadraticCurveTo(-D, 0.02, -D, 0.1); sh.lineTo(-D, H * 0.55); sh.lineTo(-D + 0.03, H * 0.55); sh.lineTo(-D + 0.03, 0.1); sh.quadraticCurveTo(-D + 0.03, 0.05, -D + 0.12, 0.05); sh.lineTo(-0.15, 0.05); sh.quadraticCurveTo(-0.03, 0.05, -0.02, H); sh.lineTo(0.01, H); sh.quadraticCurveTo(0.0, 0.02, -0.15, 0.02); sh.closePath(); // the side profile: flat bottom, a low back lip, the front curled up
  const body = new THREE.ExtrudeGeometry(sh, { depth: W - 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3, curveSegments: 16 }).rotateY(-Math.PI / 2).translate((W - 0.04) / 2, 0, 0); own(body, m);
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(0.03, H * 0.45, D - 0.25, 2, 0.012).translate(s * (W / 2 - 0.01), H * 0.25, -D / 2 - 0.02), m); own(new RoundedBoxGeometry(0.035, 0.03, 0.12, 2, 0.01).translate(s * (W / 2 + 0.005), H * 0.42, -D * 0.4), new THREE.MeshStandardMaterial({ color: 0x1d1e20 })); } // the side walls, their grips
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.02, 0.012, D * 0.8).translate(s * W * 0.25, 0.006, -D * 0.5), m); // the runner ridges underneath
  abTube(own, new V3(-0.06, H - 0.01, 0.0), new V3(0, H * 0.6, 0.3), 0.005, rope, 6); abTube(own, new V3(0.06, H - 0.01, 0.0), new V3(0, H * 0.6, 0.3), 0.005, rope, 6); // the tow rope from the front
}
NEWK.add('sled'); NEWGEO.sled = sledGeo; DETAIL.sled = [];
