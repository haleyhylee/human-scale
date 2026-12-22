
/* ---------- batch I: a top-loading washer and a dryer (with the drum washer, reached into to load), a shoe cabinet, an entry bench,
   a baby bath, changing tables, a subway strap, a bus stop bell, tissues, toilet rolls, remote controls ---------- */
const PCTRL = new Set(['shoecab', 'babybath', 'changer', 'strap', 'busbell', 'tissue', 'troll', 'remote']); // these set their own control point (userData.ctrlPt)
const ctrlOwn = () => S.source === 'box' && holder.userData.ctrlPt && (PCTRL.has(S.look) || (S.look === 'washer' && (dv('wact') === 'load' || !!S.style)));
for (const k of PCTRL) NEWK.add(k);
const softWhite = () => new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.55 });
const chromeM = () => new THREE.MeshStandardMaterial({ color: 0xd9dcdf, roughness: 0.18, metalness: 0.9 });
const holedFront = (W, H, D, r, cx, cy, hr) => { const s = roundRect(W, H, r); const h = new THREE.Path(); h.absarc(cx, cy, hr, 0, Math.PI * 2, true); s.holes.push(h); return new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -D); }; // a cabinet with a real round opening through its front, so a hand reaching in is in the drum, not in the box
const ringPlate = (w, d, r, hx, hz, hr) => { const s = roundRect(w, d, r); const h = new THREE.Path(); h.absarc(hx, hz, hr, 0, Math.PI * 2, true); s.holes.push(h); return s; }; // a rounded plate with a round hole (x across, the second axis from its near edge)

/* the washer's front opening, reached into: a door hung on its left, swung open, the drum's dark mouth behind */
function openPorthole(own, cx, cy, R, z0 = 0) {
  own(new THREE.TorusGeometry(R * 0.86, R * 0.09, 12, 64).translate(cx, cy, z0 + 0.01), new THREE.MeshStandardMaterial({ color: 0x8e9398, roughness: 0.6 })); // the rubber gasket
  own(new THREE.CylinderGeometry(R * 0.8, R * 0.8, 0.5, 48, 1, true).rotateX(Math.PI / 2).translate(cx, cy, z0 - 0.25), new THREE.MeshStandardMaterial({ color: 0xb9bdc2, roughness: 0.35, metalness: 0.7, side: THREE.BackSide })); // the steel drum inside
  own(new THREE.CircleGeometry(R * 0.8, 48).translate(cx, cy, z0 - 0.5), new THREE.MeshStandardMaterial({ color: 0x55595e, roughness: 0.5, metalness: 0.5 })); // its back
}
function wDoorLeaf(group, own, cx, cy, R, z0) { // the round door, hinged on the left of the opening, swung out
  const g = new THREE.Group(); g.position.set(cx - R * 1.02, cy, z0 + 0.02); g.rotation.y = -deg(130); g.userData.swingDoor = true; group.add(g); const m = meshIn(g);
  m(new THREE.CylinderGeometry(R, R, 0.04, 64).rotateX(Math.PI / 2).translate(R * 1.02, 0, 0.02), new THREE.MeshStandardMaterial({ color: 0xd9dcdf, roughness: 0.4, metalness: 0.3 })); // its silver ring
  m(new THREE.CylinderGeometry(R * 0.74, R * 0.7, 0.03, 64).rotateX(Math.PI / 2).translate(R * 1.02, 0, 0.022), new THREE.MeshStandardMaterial({ color: 0x3a4148, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.55 })); // the smoked glass bowl
}
/* a front-loading dryer: a big round door low on the front, a control strip with a dial along the top, the lint filter by the door */
function cdryerGeo(group, W, D, H) {
  const own = meshIn(group), r = Math.min(0.03, W * 0.05), load = dv('wact') === 'load', cy = H * 0.46, R = Math.min(W * 0.4, H * 0.27);
  own(load ? holedFront(W, H, D, r, 0, cy, R * 0.8) : new RoundedBoxGeometry(W, H, D, 3, r).translate(0, H / 2, -D / 2), mats.foam);
  const py = H - 0.06; own(new RoundedBoxGeometry(W - 0.02, 0.09, 0.008, 2, 0.003).translate(0, py, 0.002), mats.trim); // the control strip
  own(new THREE.BoxGeometry(W * 0.2, 0.022, 0.004).translate(-W * 0.22, py, 0.007), darkGloss);
  own(new THREE.CylinderGeometry(0.026, 0.026, 0.02, 40).rotateX(Math.PI / 2).translate(W * 0.2, py, 0.016), darkGloss); // the dial
  for (let i = 0; i < 6; i++) own(new THREE.BoxGeometry(W * 0.5, 0.004, 0.002).translate(0, 0.04 + i * 0.012, 0.001), mats.trim); // the vent low on the front
  if (load) { openPorthole(own, 0, cy, R); wDoorLeaf(group, own, 0, cy, R, 0); group.userData.ctrlPt = new V3(0, cy - R * 0.35, -0.07); } // reaching in for the laundry: just inside the mouth, low in the drum
  else { drum(own, 0, cy, R); group.userData.ctrlPt = new V3(W * 0.2, py, 0.026); } // the dial
}
/* a top-loading washer (통돌이): a deck with a round opening and a glass lid hinged at its back, the drum below, a console of buttons along the back */
var TUB_IN = { d: 0.12, b: 0.07 }; // the hand into a top loader's tub: how deep below the deck, how far back of its middle (the forearm comes down steeply, over the front of the opening, not through its wall)
function topWasherGeo(group, W, D, H) {
  const own = meshIn(group), M = gMats(), r = Math.min(0.03, W * 0.05), load = dv('wact') === 'load', dk = H - 0.12, cd = 0.13, oz = -(D - cd) / 2, oR = Math.min(W * 0.31, (D - cd) * 0.37); // the opening in the middle of the deck, a clear margin of deck all round it (front, sides and the console behind)
  own(new THREE.ExtrudeGeometry(ringPlate(W, D, r, 0, -oz, oR * 0.98), { depth: dk, bevelEnabled: false, curveSegments: 48 }).applyMatrix4(ON_DECK), mats.foam); // the cabinet, open down into the tub
  const deck = new THREE.ExtrudeGeometry(ringPlate(W - 0.01, D - cd, 0.02, 0, -oz, oR), { depth: 0.012, bevelEnabled: false, curveSegments: 48 }).applyMatrix4(ON_DECK).translate(0, dk, 0); own(deck, mats.trim); // the deck, a hole for the drum
  own(new THREE.CylinderGeometry(oR * 0.98, oR * 0.98, 0.5, 48, 1, true).translate(0, dk - 0.25, oz), new THREE.MeshStandardMaterial({ color: 0xbfc3c8, roughness: 0.35, metalness: 0.7, side: THREE.BackSide })); // the steel tub
  own(new THREE.CircleGeometry(oR * 0.98, 48).rotateX(-Math.PI / 2).translate(0, dk - 0.5, oz), new THREE.MeshStandardMaterial({ color: 0x6d7176, roughness: 0.5, metalness: 0.4 })); // the pulsator at its bottom
  own(new THREE.CylinderGeometry(oR * 0.5, oR * 0.6, 0.03, 32).translate(0, dk - 0.485, oz), M.dark);
  own(new THREE.TorusGeometry(oR, 0.012, 10, 64).rotateX(Math.PI / 2).translate(0, dk + 0.012, oz), new THREE.MeshStandardMaterial({ color: 0xe6e8ea, roughness: 0.4 })); // the rim
  const lid = new THREE.Group(); lid.position.set(0, dk + 0.014, -D + cd); lid.rotation.x = load ? -deg(80) : 0; group.add(lid); const L = meshIn(lid); // the lid, hinged at the console
  L(new RoundedBoxGeometry(W - 0.04, 0.014, D - cd - 0.02, 2, 0.006).translate(0, 0.007, (D - cd - 0.02) / 2), M.glass);
  L(new RoundedBoxGeometry(0.12, 0.012, 0.025, 2, 0.005).translate(0, 0.016, D - cd - 0.035), M.dark); // its grip at the front
  const cg = new THREE.Group(); cg.position.set(0, dk, -D + cd); group.add(cg); const C = meshIn(cg), ch = H - dk; // the console: higher at the back, its face sloping toward you
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-cd, 0); sh.lineTo(-cd, ch); sh.lineTo(-0.035, ch); sh.lineTo(0, ch * 0.35); sh.lineTo(0, 0);
  C(new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(W / 2, 0, 0), mats.foam); // behind the lid's hinge, over the back of the cabinet
  const fa = Math.atan2(ch * 0.65, 0.035), fy = ch * 0.67, fz = -0.018, nrm = new V3(0, Math.cos(fa), Math.sin(fa)).normalize(); // the console's sloping face
  const pnl = new THREE.Group(); pnl.position.set(0, fy, fz); pnl.quaternion.setFromUnitVectors(new V3(0, 0, 1), nrm); cg.add(pnl); const Pn = meshIn(pnl);
  Pn(new THREE.PlaneGeometry(W * 0.3, ch * 0.4).translate(0, 0, 0.004), darkGloss); // the display
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) Pn(new THREE.CylinderGeometry(0.009, 0.009, 0.005, 20).rotateX(Math.PI / 2).translate(s * (W * 0.22 + i * 0.03), 0, 0.004), mats.trim); // the buttons
  if (load) group.userData.ctrlPt = new V3(0, dk - TUB_IN.d, oz - TUB_IN.b); // reaching down into the tub, for the laundry in it
  else { cg.updateMatrix(); group.userData.ctrlPt = new V3(W * 0.22, fy, fz).applyMatrix4(cg.matrix).add(nrm.clone().multiplyScalar(0.006)); group.userData.ctrlTilt = Math.PI / 2 - fa; } // a button on the console
}

/* a shoe cabinet: a tall one with two doors (a handle each, on the meeting edges), a low one with doors and a top for keys,
   or an open rack of shelves with pairs of shoes on them; the open rack is reached into, at the shelf picked */
const SHOE_SHELVES = (H, open) => { const n = open ? Math.max(2, Math.round((H - 0.06) / 0.2)) : Math.max(2, Math.round((H - 0.12) / 0.22)); const y0 = open ? 0.05 : 0.1, step = (H - y0 - 0.03) / n; return Array.from({ length: n }, (_, i) => y0 + i * step); };
function shoePair(own, x, y, z, m) { // a pair of trainers, toes toward you
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(x + s * 0.05, y, z); own.group.add(g); const o = meshIn(g);
    o(new RoundedBoxGeometry(0.085, 0.022, 0.26, 3, 0.01).translate(0, 0.011, 0), softWhite()); // the sole
    o(new THREE.SphereGeometry(0.05, 16, 12).scale(0.85, 0.75, 2.2).translate(0, 0.038, 0.0), m); // the upper
    o(new THREE.CylinderGeometry(0.032, 0.036, 0.05, 16).translate(0, 0.075, -0.07), m); } // the collar, at the heel
}
function shoecabGeo(group, W, D, H) {
  const own = meshIn(group); own.group = group; const st = dv('scstyle') || 'tall', open = st === 'open', t = 0.018, M = gMats(), wood = dv('scmat') === 'wood' ? TOP_MAT.wood : mats.foam;
  const shoeM = [new THREE.MeshStandardMaterial({ color: 0x2f3a4c, roughness: 0.8 }), new THREE.MeshStandardMaterial({ color: 0x9a6b45, roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: 0xd8d6d0, roughness: 0.8 }), new THREE.MeshStandardMaterial({ color: 0x3d3d3f, roughness: 0.6 })];
  const ys = SHOE_SHELVES(H, open), pick = dv('scshelf') || 'low', pi = pick === 'top' ? ys.length - 1 : pick === 'mid' ? Math.floor((ys.length - 1) / 2) : 0;
  if (open) { // two side panels, the shelves on them (slatted, tilted a little toward you), a back rail
    for (const s of [-1, 1]) own(new RoundedBoxGeometry(t, H, D, 2, 0.004).translate(s * (W / 2 - t / 2), H / 2, -D / 2), wood);
    own(new RoundedBoxGeometry(W - 2 * t, t, D, 2, 0.004).translate(0, H - t / 2, -D / 2), wood);
    ys.forEach((y, i) => { for (let k = 0; k < 3; k++) own(new RoundedBoxGeometry(W - 2 * t, 0.012, D * 0.28, 2, 0.004).translate(0, y + 0.006, -D * (0.17 + k * 0.33)), wood); // the slats
      const n = Math.max(1, Math.floor((W - 0.04) / 0.25)); for (let j = 0; j < n; j++) if ((i * 3 + j) % 4 !== 3 || i === pi) shoePair(own, -W / 2 + 0.02 + (j + 0.5) * ((W - 0.04) / n), y + 0.012, -D / 2 + 0.01, shoeM[(i + j) % 4]); });
    const n = Math.max(1, Math.floor((W - 0.04) / 0.25)), x = -W / 2 + 0.02 + (Math.max(0, Math.ceil(n / 2) - 1) + 0.5) * ((W - 0.04) / n); // the pair nearest the middle, on the shelf picked
    group.userData.ctrlPt = new V3(x + 0.05, ys[pi] + 0.012 + 0.08, -D / 2 + 0.1); // the heel of the right shoe, picked up by its collar
    return; }
  own(new RoundedBoxGeometry(W, H - 0.08, D, 3, 0.006).translate(0, 0.08 + (H - 0.08) / 2, -D / 2), wood); // the carcass, up on a plinth set back
  own(new THREE.BoxGeometry(W - 0.04, 0.08, D - 0.05).translate(0, 0.04, -D / 2 - 0.02), M.dark);
  const nd = W > 0.7 ? 2 : 1, dw = (W - 0.006 * (nd + 1)) / nd, dh = H - 0.08 - 0.008, hy = clamp(S.ctrl / 1000, 0.15, H - 0.05);
  for (let i = 0; i < nd; i++) { const x = -W / 2 + 0.006 + dw / 2 + i * (dw + 0.006); own(new RoundedBoxGeometry(dw, dh, 0.004, 2, 0.002).translate(x, 0.084 + dh / 2, 0.002), mats.trim); } // the door fronts
  if (st === 'low') { own(new RoundedBoxGeometry(W + 0.02, 0.025, D + 0.015, 2, 0.006).translate(0, H + 0.0125, -D / 2 + 0.005), TOP_MAT.wood); } // a wooden top for keys and post
  for (let i = 0; i < nd; i++) { const x = nd === 2 ? (i ? 0.035 : -0.035) : W / 2 - 0.045; own(new RoundedBoxGeometry(0.014, 0.16, 0.018, 2, 0.006).translate(x, hy, 0.016), M.steel); } // the bar handles, by the meeting edges
  group.userData.ctrlPt = new V3(nd === 2 ? 0.035 : W / 2 - 0.045, hy, 0.026);
}
/* an entry bench (현관 벤치): a padded seat on a low frame, a shelf for shoes beneath; its seat's front at z 0 (the chair frame) */
function entryBenchGeo(group, W, D, H) {
  const own = meshIn(group); own.group = group; const sd = Math.min(0.36, D), t = 0.02, wood = dv('bslat') === 'solid' ? mats.foam : TOP_MAT.wood, pad = finM(mats.pad);
  own(new RoundedBoxGeometry(W, 0.06, sd, 4, 0.025).translate(0, H - 0.03, -sd / 2), pad); // the cushion
  own(new RoundedBoxGeometry(W, t, sd, 2, 0.004).translate(0, H - 0.06 - t / 2, -sd / 2), wood); // the seat board under it
  for (const s of [-1, 1]) own(new RoundedBoxGeometry(t * 1.5, H - 0.06 - t, sd, 2, 0.004).translate(s * (W / 2 - t * 0.75), (H - 0.06 - t) / 2, -sd / 2), wood); // the end panels
  own(new RoundedBoxGeometry(W - 3 * t, t, sd - 0.03, 2, 0.004).translate(0, 0.1, -sd / 2 - 0.01), wood); // the shoe shelf
  own(new RoundedBoxGeometry(W - 3 * t, H - 0.08 - t, 0.012, 2, 0.003).translate(0, (H - 0.06 - t) / 2 + 0.02, -sd + 0.006), wood); // the back panel
  const m = [new THREE.MeshStandardMaterial({ color: 0x2f3a4c, roughness: 0.8 }), new THREE.MeshStandardMaterial({ color: 0x9a6b45, roughness: 0.7 })], n = Math.max(1, Math.floor((W - 0.1) / 0.3));
  for (let j = 0; j < n; j++) shoePair(own, -W / 2 + 0.05 + (j + 0.5) * ((W - 0.1) / n), 0.1 + t / 2, -sd / 2, m[j % 2]);
}

/* a baby bath: an oval tub with a sloped back to lean the baby on, on the floor or on a folding stand; reached into, at its middle */
function babybathGeo(group, W, D, H) {
  const own = meshIn(group); own.group = group; const stand = (S.style || 'floor') === 'stand', th = stand ? 0.24 : H, y0 = stand ? H - th : 0, cz = -D / 2, M = gMats();
  const prof = [[0, 0], [0.82, 0], [0.92, 0.12], [1, 0.97], [1.03, 1], [0.99, 1], [0.95, 0.92], [0.86, 0.1], [0.78, 0.03], [0, 0.03]].map(([r, y]) => new THREE.Vector2(r, y * th));
  own(new THREE.LatheGeometry(prof, 64).scale(W / 2, 1, D / 2).translate(0, y0, cz), mats.foam); // the tub, oval
  { const x0 = -W * 0.06, x1 = -W * 0.43, y1 = th * 0.62, fl = th * 0.03, sh = new THREE.Shape(); // the moulded back rest: a smooth slope up from the floor to the end wall, for the baby to lie back on
    sh.moveTo(x0, fl); sh.quadraticCurveTo((x0 + x1) / 2, fl + y1 * 0.18, x1 + W * 0.05, y1); sh.lineTo(x1 - W * 0.02, y1); sh.lineTo(x1 - W * 0.02, fl); sh.closePath();
    const wz = D * 0.42, g = new THREE.ExtrudeGeometry(sh, { depth: wz, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 4, curveSegments: 16 }); g.translate(0, y0, cz - wz / 2); own(g, mats.foam); }
  own(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 20).translate(W * 0.3, y0 + th * 0.03 + 0.003, cz), M.dark); // the plug, in the tub's floor
  if (stand) { const X = kit(group, M.steel), hw = W * 0.38, hd = D * 0.36;
    for (const sx of [-1, 1]) { X.rod(new V3(sx * hw, 0.01, cz - hd), new V3(sx * hw, y0 + 0.02, cz + hd), 0.011); X.rod(new V3(sx * hw, 0.01, cz + hd), new V3(sx * hw, y0 + 0.02, cz - hd), 0.011); // the crossed legs
      X.rod(new V3(sx * hw, y0 + 0.02, cz - hd), new V3(sx * hw, y0 + 0.02, cz + hd), 0.01); }
    for (const sz of [-1, 1]) X.rod(new V3(-hw, y0 + 0.02, cz + sz * hd), new V3(hw, y0 + 0.02, cz + sz * hd), 0.01); }
  group.userData.ctrlPt = new V3(W * 0.08, y0 + th * 0.35, cz + D * 0.12); // the water, about the baby's chest
}
/* a changing table: a chest of drawers with a padded tray on top (raised edges all round), or a fold-down one on the wall (a public toilet's) */
function changerGeo(group, W, D, H) {
  const own = meshIn(group); own.group = group; const wall = (S.style || 'chest') === 'wall', M = gMats(), pw = wall ? W - 0.06 : W - 0.06, pd = wall ? D - 0.06 : D - 0.05;
  let top;
  if (wall) { // the case on the wall (the back of it), the bed let down on two stays
    own(new RoundedBoxGeometry(W, H, 0.1, 3, 0.02).translate(0, H / 2, -D + 0.05), mats.foam);
    top = H * 0.5; own(new RoundedBoxGeometry(W - 0.02, 0.05, D - 0.1, 3, 0.02).translate(0, top - 0.025, -D / 2 + 0.05), mats.foam); // the let-down bed
    const X = kit(group, M.steel); for (const s of [-1, 1]) X.rod(new V3(s * (W / 2 - 0.03), top - 0.04, -D + 0.1), new V3(s * (W / 2 - 0.03), top - 0.01, -D * 0.45), 0.006);
    own(new RoundedBoxGeometry(W * 0.3, 0.05, 0.02, 2, 0.008).translate(0, top + 0.05, -0.06), M.dark); // the strap's buckle
  } else {
    top = H - 0.1; own(new RoundedBoxGeometry(W, top, D, 3, 0.008).translate(0, top / 2, -D / 2), mats.foam);
    for (let i = 0; i < 3; i++) { const dh = (top - 0.1) / 3, y = 0.07 + dh * (i + 0.5); own(new RoundedBoxGeometry(W - 0.03, dh - 0.008, 0.006, 2, 0.002).translate(0, y, 0.003), mats.trim); own(new RoundedBoxGeometry(0.12, 0.016, 0.02, 2, 0.006).translate(0, y + dh * 0.25, 0.014), M.steel); } // the drawers
    own(new RoundedBoxGeometry(W, 0.02, D, 2, 0.006).translate(0, top + 0.01, -D / 2), TOP_MAT.wood);
    for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.02, 0.09, D, 2, 0.006).translate(s * (W / 2 - 0.01), top + 0.065, -D / 2), TOP_MAT.wood); // the side rails
    own(new RoundedBoxGeometry(W, 0.09, 0.02, 2, 0.006).translate(0, top + 0.065, -D + 0.01), TOP_MAT.wood); top += 0.02;
  }
  const pad = new THREE.MeshStandardMaterial({ color: 0xeef0f2, roughness: 0.85 });
  own(new RoundedBoxGeometry(pw * (wall ? 0.9 : 1), 0.04, pd * (wall ? 0.75 : 1), 4, 0.018).translate(0, top + 0.02, wall ? -D / 2 + 0.05 : -D / 2), pad); // the changing pad
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.035, 0.035, pd * (wall ? 0.72 : 0.97), 16).rotateX(Math.PI / 2).translate(s * (pw * (wall ? 0.43 : 0.47)), top + 0.04, wall ? -D / 2 + 0.05 : -D / 2), pad); // its raised edges
  group.userData.ctrlPt = new V3(0, top + 0.045, wall ? -D / 2 + 0.02 : -D * 0.42); // the middle of the pad, the baby's tummy
}

/* a subway car's hanging straps: a bar between two poles, straps hung along it, a ring at each one's foot; the hand closes round the middle one's ring */
function strapGeo(group, W, D, H) {
  const own = meshIn(group); own.group = group; const C = chromeM(), cz = -D / 2, ry = clamp(S.ctrl / 1000, 1.2, H - 0.12), X = kit(group, C), n = Math.max(1, Math.round(W / 0.25));
  for (const s of [-1, 1]) X.rod(new V3(s * W / 2, 0, cz), new V3(s * W / 2, H, cz), 0.017); // the poles
  X.rod(new V3(-W / 2, H, cz), new V3(W / 2, H, cz), 0.016); // the bar
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.04, 0.045, 0.012, 24).translate(s * W / 2, 0.006, cz), C);
  const band = mats.foam, ringM = new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.45 }), rr = 0.07;
  for (let i = 0; i < n; i++) { const x = -W / 2 + (i + 0.5) * (W / n), top = H - 0.018, low = ry + rr * 2 - 0.01;
    own(new THREE.TorusGeometry(0.021, 0.006, 8, 20).translate(x, H, cz), band); // the loop round the bar
    own(new RoundedBoxGeometry(0.03, top - low, 0.006, 2, 0.002).translate(x, (top + low) / 2, cz), band); // the strap
    own(new THREE.TorusGeometry(rr, 0.011, 12, 40).scale(1, 1.05, 1).translate(x, ry + rr, cz), ringM); } // the ring, its foot at the height set
  const mid = -W / 2 + (Math.floor((n - 1) / 2) + 0.5) * (W / n);
  group.userData.handle = new V3(mid, ry + 0.012, cz); group.userData.handleAxis = 'x'; group.userData.handleR = 0.011; group.userData.ctrlPt = group.userData.handle.clone();
}
/* a bus stop bell on a grab pole (floor to the roof): a box clamped round the pole at the height set, its red button facing you */
function busbellGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, by = clamp(S.ctrl / 1000, 0.6, H - 0.2), pole = mats.foam, X = kit(group, pole);
  X.rod(new V3(0, 0, cz), new V3(0, H, cz), 0.017); own(new THREE.CylinderGeometry(0.04, 0.045, 0.012, 24).translate(0, 0.006, cz), pole); own(new THREE.CylinderGeometry(0.04, 0.045, 0.012, 24).translate(0, H - 0.006, cz), pole); // the pole, its feet
  own(new RoundedBoxGeometry(0.075, 0.11, 0.05, 3, 0.012).translate(0, by, cz + 0.022), new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.4 })); // the box round the pole
  own(new THREE.CylinderGeometry(0.024, 0.026, 0.014, 32).rotateX(Math.PI / 2).translate(0, by, cz + 0.053), new THREE.MeshStandardMaterial({ color: 0xd8262c, roughness: 0.35 })); // the red button
  const lbl = document.createElement('canvas'); lbl.width = 128; lbl.height = 48; const g = lbl.getContext('2d'); g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, 128, 48); g.fillStyle = '#d8262c'; g.font = '700 26px Pretendard, Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', 64, 26);
  own(new THREE.PlaneGeometry(0.06, 0.0225).translate(0, by + 0.04, cz + 0.0475), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lbl) }));
  group.userData.ctrlPt = new V3(0, by, cz + 0.06);
}

/* a box of tissues (a flat one, or a cube), a tissue standing up out of its slot; pulled out by its top */
function tissueGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, cube = (S.style || 'flat') === 'cube', sw = cube ? W * 0.5 : W * 0.55, sd = cube ? D * 0.5 : D * 0.22;
  const sh = new THREE.Shape(); sh.moveTo(-W / 2, -D / 2); sh.lineTo(W / 2, -D / 2); sh.lineTo(W / 2, D / 2); sh.lineTo(-W / 2, D / 2); sh.lineTo(-W / 2, -D / 2);
  const hole = new THREE.Path(); if (cube) hole.absellipse(0, 0, sw / 2, sd / 2, 0, Math.PI * 2, true); else hole.absellipse(0, 0, sw / 2, sd / 2, 0, Math.PI * 2, true); sh.holes.push(hole);
  own(new THREE.BoxGeometry(W, H - 0.002, D).translate(0, (H - 0.002) / 2, cz), mats.foam); // the box
  own(new THREE.ShapeGeometry(sh, 32).rotateX(-Math.PI / 2).translate(0, H, cz), mats.trim); // its top, the slot in it
  own(new THREE.ShapeGeometry((() => { const e = new THREE.Shape(); e.absellipse(0, 0, sw / 2, sd / 2, 0, Math.PI * 2, false); return e; })(), 32).rotateX(-Math.PI / 2).translate(0, H - 0.001, cz), new THREE.MeshStandardMaterial({ color: 0xd9d6cf, roughness: 0.9 })); // the film in the slot
  const tw = cube ? 0.12 : 0.14, nx = 10, ny = 6, pos = [], idx = []; // the tissue: soft, pinched in the middle, fanning out at the top
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx - 0.5, v = j / ny, w = tw * (0.25 + 0.75 * v); pos.push(u * w, H + v * 0.085, cz + 0.012 * Math.sin(u * Math.PI * 3) * v + 0.006 * Math.sin(v * 3)); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setIndex(idx); tg.computeVertexNormals();
  own(tg, new THREE.MeshStandardMaterial({ color: 0xfbfbf8, roughness: 0.95, side: THREE.DoubleSide }));
  group.userData.ctrlPt = new V3(0, H + 0.07, cz + 0.01);
}
/* a roll of toilet paper: on its own, or on a holder on the wall (an arm under a hood); the hand takes the hanging end */
function trollGeo(group, W, D, H) {
  const own = meshIn(group), wall = (S.style || 'wall') === 'wall', R = wall ? Math.min(0.06, H * 0.42) : Math.min(W, D) / 2, L = wall ? Math.min(0.11, W * 0.75) : H, paper = new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.95 });
  const core = new THREE.MeshStandardMaterial({ color: 0xa9805a, roughness: 0.9 });
  if (!wall) { const pf = Object.assign(mats.foam.clone(), { roughness: Math.max(0.9, mats.foam.roughness) }); pf.name = 'foam'; // the roll on its own is the product: white until a colour or finish is picked
    own(new THREE.CylinderGeometry(R, R, L, 48, 1, true).translate(0, L / 2, -R), pf); for (const y of [0, L]) own(new THREE.RingGeometry(0.021, R, 48).rotateX(y ? -Math.PI / 2 : Math.PI / 2).translate(0, y, -R), pf); own(new THREE.CylinderGeometry(0.021, 0.021, L, 24, 1, true).translate(0, L / 2, -R), core);
    group.userData.ctrlPt = new V3(0, L + 0.004, -R); return; }
  const C = mats.foam, cy = H * 0.55, cz = -D + 0.016 + R + 0.012;
  own(new RoundedBoxGeometry(W, 0.06, 0.016, 2, 0.006).translate(0, cy + R * 0.2, -D + 0.008), C); // the plate on the wall
  own(new THREE.CylinderGeometry(0.019, 0.019, W * 0.92, 20).rotateZ(Math.PI / 2).translate(0, cy, cz), C); // the roller the roll turns on, filling its core
  const hood = new THREE.CylinderGeometry(R + 0.012, R + 0.012, W * 0.96, 40, 1, true, Math.PI / 4, Math.PI * 0.75); own(hood.rotateZ(Math.PI / 2).translate(0, cy, cz), Object.assign(C.clone(), { side: THREE.DoubleSide })); // the hood over its top and back, its back against the plate
  for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.004, R + 0.012, 0.016).translate(s * W * 0.46, cy + (R + 0.012) / 2, cz), C); // the arm's ends hung from the hood
  own(new THREE.CylinderGeometry(R, R, L, 48, 1, true).rotateZ(Math.PI / 2).translate(0, cy, cz), paper);
  for (const s of [-1, 1]) own(new THREE.RingGeometry(0.021, R, 48).rotateY(s * Math.PI / 2).translate(s * L / 2, cy, cz), paper);
  own(new THREE.PlaneGeometry(L * 0.98, 0.09).translate(0, cy - 0.045, cz + R + 0.0005), Object.assign(paper.clone(), { side: THREE.DoubleSide })); // the end, hanging down in front
  group.userData.ctrlPt = new V3(0, cy - 0.07, cz + R + 0.004);
}
/* remote controls: a TV's (slim, a pad of round keys, a ring for moving), an air conditioner's (a screen at the top, a few keys), or an industrial pendant (a chunky box on its cable, big buttons in pairs, a red stop mushroom on top) */
function remoteGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, st = S.style || 'tv', M = gMats(), key = (x, y, r, m, h = 0.003) => own(new THREE.CylinderGeometry(r, r, h, 20).rotateX(Math.PI / 2).translate(x, y, h / 2), m);
  const kd = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.5 }), kl = new THREE.MeshStandardMaterial({ color: 0xe6e6e3, roughness: 0.5 }), red = new THREE.MeshStandardMaterial({ color: 0xd8262c, roughness: 0.4 });
  if (st === 'pendant') { const yel = mats.foam; // a crane's pendant: yellow (its own colour, NAT_COL) until a colour is picked
    const turn = new THREE.Group(); turn.rotation.y = Math.PI; turn.position.z = 2 * cz; group.add(turn); const own = meshIn(turn); // held, its keys face the person holding it (made facing +z, then turned round to face back)
    own(new RoundedBoxGeometry(W, H * 0.86, D, 4, 0.015).translate(0, H * 0.43, cz), yel);
    own(new THREE.CylinderGeometry(W * 0.32, W * 0.36, H * 0.08, 24).translate(0, H * 0.86 + H * 0.04, cz), kd); // the cap at the top, the cable out of it
    own(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 12).translate(0, H * 0.94 + 0.06, cz), kd); // the cable, out of the cap
    own(new THREE.CylinderGeometry(W * 0.2, W * 0.16, 0.025, 28).rotateX(Math.PI / 2).translate(0, H * 0.74, 0.012), red); // the stop mushroom
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const y = H * (0.56 - i * 0.16); own(new RoundedBoxGeometry(W * 0.3, 0.032, 0.012, 2, 0.005).translate(s * W * 0.2, y, 0.004), kd); own(new THREE.ConeGeometry(0.008, 0.012, 3).rotateZ(s < 0 ? 0 : Math.PI).translate(s * W * 0.2, y, 0.012), kl); } // up/down, east/west, north/south
    group.userData.ctrlPt = new V3(-W * 0.2, H * 0.56, -D - 0.012); group.userData.ctrlTilt = Math.PI; return; }
  own(new RoundedBoxGeometry(W, H, D, 4, Math.min(W, D) * 0.4).translate(0, H / 2, cz), mats.foam);
  if (st === 'ac') { own(new RoundedBoxGeometry(W * 0.78, H * 0.24, 0.002, 2, 0.001).translate(0, H * 0.8, 0.001), new THREE.MeshStandardMaterial({ color: 0xbfcac2, roughness: 0.4 })); // the screen
    own(new THREE.PlaneGeometry(W * 0.62, H * 0.16).translate(0, H * 0.8, 0.0025), lcdTex('24°C', 256, 128, '#cfeadb')); // the display (lcdTex gives the material)
    key(0, H * 0.6, W * 0.13, red); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) key(s * W * 0.22, H * (0.46 - i * 0.12), W * 0.1, kl);
    group.userData.ctrlPt = new V3(0, H * 0.6, 0.004); return; }
  key(-W * 0.28, H * 0.9, W * 0.09, red); // power
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) key((j - 1) * W * 0.27, H * (0.78 - i * 0.065), W * 0.085, kd); // the numbers
  own(new THREE.TorusGeometry(W * 0.22, W * 0.05, 10, 32).translate(0, H * 0.46, 0.002), kd); key(0, H * 0.46, W * 0.13, kl); // the ring and OK
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) own(new RoundedBoxGeometry(W * 0.18, H * 0.1, 0.004, 2, 0.002).translate(s * W * 0.27, H * (0.27 - i * 0.12), 0.002), kd); // volume and channel rockers
  group.userData.ctrlPt = new V3(0, H * 0.46, 0.004);
}
Object.assign(NEWGEO, { shoecab: shoecabGeo, babybath: babybathGeo, changer: changerGeo, strap: strapGeo, busbell: busbellGeo, tissue: tissueGeo, troll: trollGeo, remote: remoteGeo });
DETAIL.shoecab = [{ k: 'scstyle', ko: '형태', en: 'Kind', opts: [['tall', '키큰 도어형', 'Tall, doors'], ['low', '낮은 도어형', 'Low, doors'], ['open', '오픈 선반', 'Open rack']], def: 'tall', apply: true }, { k: 'scshelf', ko: '꺼내는 칸', en: 'Shelf reached', opts: [['low', '맨 아래', 'Bottom'], ['mid', '가운데', 'Middle'], ['top', '맨 위', 'Top']], def: 'low', show: () => dv('scstyle') === 'open' }, { k: 'scmat', ko: '재질', en: 'Material', opts: [['plain', '제품 색', 'Product colour'], ['wood', '나무', 'Wood']], def: 'plain' }];
DETAIL.remote = [];

/* ---------- a second person to compare with: the same scene worked out for them (at rest and in use), drawn see-through over the first ---------- */
const CMP = { busy: false, inB: false, ppl: [], infos: [] };
const CMP_COL = { me: 0x3a3d42, wheel: 0x2f6fd0, child: 0x2e9e5b, elderF: 0xe8832a, elderM: 0xc0392b, teen: 0x8e5cc8, adultF: 0xd04f8c, adultM: 0x1f9aa0, short: 0xb8860b }; // each person their own colour; me (the base person) charcoal
const CMP_CNAME = { wheel: ['파랑', 'blue'], child: ['초록', 'green'], elderF: ['주황', 'orange'], elderM: ['빨강', 'red'], teen: ['보라', 'purple'], adultF: ['분홍', 'pink'], adultM: ['청록', 'teal'], short: ['황토', 'ochre'] };
const cmpHex = (k) => '#' + (CMP_COL[k] ?? 0x2f6fd0).toString(16).padStart(6, '0');
const cmpList = () => (S.view === 'first' ? [] : (S.cmps || []).filter((k, i, a) => PERSONAS[k] && k !== S.persona && a.indexOf(k) === i).slice(0, 4));
const cmpWant = () => cmpList().length > 0;
const cmpMats = {}; // per person: a pale see-through fill that marks the stencil, and an outline drawn only round it (where the fill is not)
function cmpMatsFor(k, n) {
  const key = k + n; if (cmpMats[key]) return cmpMats[key]; const color = CMP_COL[k] ?? 0x2f6fd0, ref = n + 1;
  const fill = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, depthWrite: false, depthTest: false, stencilWrite: true, stencilRef: ref, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilFail: THREE.ReplaceStencilOp });
  const line = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false, depthTest: false, stencilWrite: true, stencilRef: ref, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp,
    vertexShader: 'void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * 0.0045 * max(1.0, -mv.z * 0.35); gl_Position = projectionMatrix * mv; }', // pushed out along the normal, a little more far off so the line keeps its width on screen
    fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 0.95); }' });
  return (cmpMats[key] = { fill, line });
}
function cmpClear() { for (const q of CMP.ppl) for (const g of q.g) if (g) { scene.remove(g); g.traverse((m) => m.isMesh && m.geometry && m.geometry.dispose()); } CMP.ppl = []; CMP.infos = []; eyeLinesClear(); }
function cmpSnap(k, n) { // a frozen copy of the person as now posed: a coloured see-through fill with a coloured outline round it
  human.updateMatrixWorld(true); const g = human.clone(true), M = cmpMatsFor(k, n), add = [];
  g.traverse((m) => { if (m.isLine || m.isSprite || m.isPoints) { m.visible = false; return; } if (!m.isMesh) return; m.geometry = m.geometry.clone(); m.material = M.fill; m.castShadow = false; m.receiveShadow = false; m.renderOrder = 20 + n * 2; if (m.geometry.attributes.normal) add.push(m); });
  for (const m of add) { const o = new THREE.Mesh(m.geometry, M.line); o.renderOrder = 21 + n * 2; o.castShadow = false; m.add(o); }
  g.position.copy(human.position); g.quaternion.copy(human.quaternion); g.scale.copy(human.scale); g.visible = false; scene.add(g); return g;
}
const eyeWorld = () => (S.E && S.E.land && S.E.land.eye ? human.localToWorld(S.E.land.eye.clone()) : null); // the eyes at rest (standing, or sat in the chair)
function cmpBuild() { // run the scene for each other person twice (standing back, then in use), keep the poses and where their eyes are, then put everything back
  cmpClear(); const list = cmpList(); if (!list.length) return false;
  const sv = { ...S }, av = { ...anim };
  CMP.busy = true; CMP.inB = true; human.remove(REACH);
  try {
    list.forEach((key, n) => { const p = PERSONAS[key], q = { k: key, g: [null, null], eye: null, E: null };
      Object.assign(S, { persona: key, height: p.h, bmi: p.bmi, stoop: null, bow: 0, pv: null });
      for (const k of [0, 1]) {
        anim.key = [S.pkey, S.place, S.mode, S.persona, S.posture, S.source].join('|'); Object.assign(anim, k ? { played: true, phase: 'hold', reach: 1 } : { played: false, phase: 'idle', reach: 0 });
        refresh({}); human.updateMatrixWorld(true); q.g[k] = cmpSnap(key, n); if (!k) q.eye = eyeWorld(); else q.E = S.E;
      }
      CMP.ppl.push(q); });
  } catch (e) { console.warn(e); cmpClear(); }
  finally { for (const k of Object.keys(S)) if (!(k in sv)) delete S[k]; Object.assign(S, sv); Object.assign(anim, av); CMP.inB = false; CMP.busy = false; human.add(REACH); }
  for (const q of CMP.ppl) { const E = q.E, p = PERSONAS[q.k]; if (!E) continue; const bad = E.checks.filter((c) => c.level === 'bad' || c.level === 'warn').slice(0, 2).map((c) => c.v).join(' · '), lv = E.verdict === 'bad' ? 'bad' : E.verdict === 'warn' ? 'warn' : 'good', cn = CMP_CNAME[q.k] || ['파랑', 'blue'];
    CMP.infos.push({ k: L(`비교: ${pLabel(p)}`, `Compared: ${pLabel(p)}`), v: (lv === 'good' ? L('이 사람도 무리 없이 써요', 'This person manages it too') : bad) + L(` (${cn[0]} 반투명)`, ` (see-through ${cn[1]})`), level: lv }); }
  return true;
}
/* eye-height lines: for me and each person compared, a thin dashed line in their colour at their eye height, from the eyes out to the product and a little past, with their name and the height at its end */
const EYEL = new THREE.Group(); scene.add(EYEL);
function eyeLinesClear() { disposeGroup(EYEL); EYEL.children.slice().forEach((c) => { EYEL.remove(c); if (c.material) { if (c.material.map) c.material.map.dispose(); c.material.dispose(); } }); }
function eyeLabel(txt, hex) { const c = document.createElement('canvas'), g = c.getContext('2d'), f = 'bold 34px system-ui, sans-serif'; g.font = f; const w = Math.ceil(g.measureText(txt).width) + 28; c.width = w; c.height = 52; g.font = f; g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(0, 0, w, 52); g.fillStyle = hex; g.fillRect(0, 0, 6, 52); g.fillText(txt, 16, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true })); sp.scale.set(0.034 * w / 52, 0.034, 1); sp.center.set(0, 0.5); sp.renderOrder = 40; return sp; }
function eyeLinesBuild() {
  eyeLinesClear(); if (!cmpWant() || !S.E || !human.visible) return; holder.updateMatrixWorld(true);
  const T = (typeof controlWorld === 'function' ? controlWorld() : null) || new THREE.Box3().setFromObject(holder).getCenter(new V3());
  const rows = [{ k: 'me', name: L('나', 'Me'), eye: eyeWorld() }, ...CMP.ppl.map((q, n) => ({ k: q.k, name: pLabel(PERSONAS[q.k]), eye: q.eye && q.eye.clone().add(cmpOff(n)) }))];
  rows.forEach((r, i) => { if (!r.eye) return; const d = new V3(T.x - r.eye.x, 0, T.z - r.eye.z); let len = d.length(); if (len < 0.12) { d.set(0, 0, 1).applyQuaternion(human.quaternion); len = 0.12; } d.normalize();
    const a = r.eye.clone().addScaledVector(d, 0.06), b = r.eye.clone().addScaledVector(d, len + 0.18), hex = cmpHex(r.k);
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), new THREE.LineDashedMaterial({ color: CMP_COL[r.k], dashSize: 0.03, gapSize: 0.02, depthTest: false, depthWrite: false, transparent: true })); l.computeLineDistances(); l.renderOrder = 39; EYEL.add(l);
    const sp = eyeLabel(`${r.name} ${L('눈', 'eyes')} ${cmi(r.eye.y)}cm`, hex); sp.position.copy(b).addScaledVector(d, 0.02 + i * 0.0); sp.position.y += 0.0; EYEL.add(sp); });
  // labels at close heights would sit on each other: step them apart up the screen
  const sps = EYEL.children.filter((c) => c.isSprite).sort((p, q) => p.position.y - q.position.y); for (let i = 1; i < sps.length; i++) if (sps[i].position.y - sps[i - 1].position.y < 0.04) sps[i].position.y = sps[i - 1].position.y + 0.04;
}
const cmpOff = (n) => { const sp = (S.cmpSpread || 0) / 100; return new V3(-1, 0, 0).applyQuaternion(human.quaternion).multiplyScalar(sp * (n + 1) * 0.72); }; // side by side: each person compared one step further to my right (0 = all on my spot)
function cmpTick() { const on = cmpWant() && human.visible, k = effReach() >= 0.5 ? 1 : 0; CMP.ppl.forEach((q, n) => { const o = cmpOff(n); q.g.forEach((g, i) => { if (!g) return; g.visible = on && i === k; g.position.copy(human.position).add(o); }); }); EYEL.visible = on; }

/* ---------- the reach the person has: a see-through shell round the reaching shoulder (the hand's grip at full stretch), its outline bands, and its top and forward limits ---------- */
const REACH = new THREE.Group(); human.add(REACH); REACH.visible = false;
const reachMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide });
const reachBand = new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.55, depthWrite: false });
function reachBuild() {
  disposeGroup(REACH); REACH.visible = !!S.reachOn && S.view !== 'first'; if (!REACH.visible || !S.A) return;
  const A = S.A, P0 = basePose(A, PP(), 0), sh = P0.shR, r = (A.upperArm + A.forearm) * 0.995 + 0.45 * A.hd.palmLen; // the shoulder as it stands (or sits), the grip's centre at full stretch
  const lo = Math.max(-1, -sh.y / r), sph = new THREE.SphereGeometry(r, 48, 32, -Math.PI / 2 - 0.35, Math.PI + 0.7, 0, Math.acos(Math.max(-1, lo))); // the front half (a little round the side), cut at the floor
  const m = new THREE.Mesh(sph, reachMat); m.position.copy(sh); m.renderOrder = 4; REACH.add(m);
  const arc = (pts) => { const c = new THREE.CatmullRomCurve3(pts); const t = new THREE.Mesh(new THREE.TubeGeometry(c, 64, 0.005, 6, false), reachBand); t.renderOrder = 5; REACH.add(t); };
  const side = []; for (let a = -Math.PI / 2; a <= Math.PI / 2 + 1e-6; a += Math.PI / 48) { const y = sh.y + r * Math.sin(a); if (y < 0.002) continue; side.push(new V3(sh.x, y, sh.z + r * Math.cos(a))); } if (side.length > 1) arc(side); // the arc up and down in front of the shoulder
  const ring = []; for (let a = -Math.PI / 2 - 0.35; a <= Math.PI / 2 + 0.35 + 1e-6; a += Math.PI / 48) ring.push(new V3(sh.x + r * Math.sin(a) * -1, sh.y, sh.z + r * Math.cos(a))); arc(ring); // the ring at shoulder height
  S.reachInfo = { top: sh.y + r, fwd: r, sh: sh.y };
}
function reachUI() { // the two person-panel rows: the reach shell, and the person to compare with
  if (!$('reachSeg')) return; segSet('reachSeg', 'reach', S.reachOn ? 'on' : 'off');
  const r = S.reachInfo, h = $('reachHint'); if (h) h.textContent = S.reachOn && r && S.A ? L(`주황 반투명 막 · 손 닿는 높이 최고 ${cmi(r.top)}cm · 어깨 높이(${cmi(r.sh)}cm)에서 앞으로 ${cmi(r.fwd)}cm`, `Orange shell · hand reaches up to ${cmi(r.top)} cm · ${cmi(r.fwd)} cm forward at shoulder height (${cmi(r.sh)} cm)`) : L('주황 반투명 막: 허리를 숙이지 않고 손이 닿는 끝 (오른쪽 어깨 기준)', 'An orange shell: as far as the hand gets without bending (from the right shoulder)');
  const box = $('cmpChips'); if (!box) return; const list = cmpList(), keys = ORDER.filter((k) => k !== S.persona), sig = keys.join('|') + (S.lang || '');
  if (box.dataset.sig !== sig) { box.dataset.sig = sig; box.replaceChildren(...keys.map((k) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.cmp = k; b.className = 'cmpchip'; const dot = document.createElement('i'); dot.style.background = cmpHex(k); b.append(dot, document.createTextNode(pLabel(PERSONAS[k]))); return b; })); }
  for (const b of box.children) b.setAttribute('aria-pressed', String(list.includes(b.dataset.cmp)));
  { const row = $('cmpSpreadRow'); if (row) { row.hidden = !list.length; $('cmpSpread').value = S.cmpSpread || 0; $('cmpSpreadOut').textContent = `${S.cmpSpread || 0}%`; } }
  const ch = $('cmpHint'); if (ch) ch.textContent = list.length ? (S.cmpSpread || 0) > 0 ? L('고른 사람이 내 오른쪽에 나란히 서요 · 점선은 각자의 눈높이 · 슬라이더를 0으로 하면 겹쳐 봐요', 'The people picked stand side by side on my right · dashed lines at each one\'s eye height · slide to 0 to overlap them') : L('나(차콜 눈높이선)와 고른 사람이 같은 자리에 겹쳐 보여요 · 점선은 각자의 눈높이 · 아래 슬라이더로 나란히 세워요 · ▶ 누르면 쓰는 자세로 바뀌어요', 'You (charcoal eye line) and the people picked, in the same place · dashed lines at each one\'s eye height · the slider below sets them side by side · ▶ shows them in use') : L('여러 명을 켜서 나와 동시에 겹쳐 비교해요 (최대 4명)', 'Turn on several to compare with you at once (up to 4)');
}
