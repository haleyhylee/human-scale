
/* ---------- a food waste processor: a rounded box over a dark bucket, a deep lid hinged at the back that lifts when its button (or sensor,
   or pedal) is used; a small round display on the front. Sized by default to the average of 17 fermenting and grind-and-dry models ---------- */
const binLike = () => S.look === 'bin' || S.look === 'fwaste'; // a lid over a bin: opened by a button, a sensor or a pedal
function fwasteGeo(group, W, D, H) {
  if (S.style === 'minix') return fwasteMinixGeo(group, W, D, H);
  const own = meshIn(group), lh = Math.min(0.08, H * 0.16), bh = H - lh, r = Math.min(0.035, W * 0.12, D * 0.12), t = 0.005, cz = -D / 2, V2 = THREE.Vector2;
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.75, side: THREE.DoubleSide }), mid = new THREE.MeshStandardMaterial({ color: 0x4a4c50, roughness: 0.6, side: THREE.DoubleSide });
  const shell = (w, d, rr, h, m, y = 0) => { const o = roundRect(w, d, rr), i = roundRect(w - 2 * t, d - 2 * t, Math.max(rr - t, 0.002)).getPoints(12).map((p) => new V2(p.x, p.y + t)); o.holes.push(new THREE.Path(i)); return own(new THREE.ExtrudeGeometry(o, { depth: h, bevelEnabled: false, curveSegments: 12 }).applyMatrix4(ON_DECK).translate(0, y, cz + d / 2), m); };
  const slab = (w, d, rr, h, m, y) => own(new THREE.ExtrudeGeometry(roundRect(w, d, rr), { depth: h, bevelEnabled: false, curveSegments: 12 }).applyMatrix4(ON_DECK).translate(0, y, cz + d / 2), m);
  const foot = 0.012;
  slab(W - 0.03, D - 0.03, Math.max(r - 0.015, 0.003), foot, dark, 0); // a dark plinth under it, set in
  shell(W, D, r, bh - foot, mats.foam, foot); // the walls
  slab(W - 2 * t, D - 2 * t, Math.max(r - t, 0.002), 0.01, mats.foam, foot); // the floor
  const bw = W - 2 * t - 0.03, bd = D - 2 * t - 0.03, by = foot + 0.012, bht = bh - foot - 0.03;
  shell(bw, bd, Math.max(r - 0.02, 0.004), bht, mid, by); slab(bw - 0.01, bd - 0.01, Math.max(r - 0.025, 0.003), 0.004, mid, by); // the bucket inside: lifted out to empty
  { const yb = by + bht - 0.022, xi = bw / 2 - t, zf = cz + Math.min(0.06, bd * 0.3); // its bail handle: pivots on the bucket's side walls, the wire folded down flat toward the front
    for (const k of [-1, 1]) own(new THREE.CylinderGeometry(0.009, 0.009, 0.008, 20).rotateZ(Math.PI / 2).translate(k * (xi - 0.004), yb, cz), dark); // the pivot bosses on the walls
    own(tubeAlong([new V3(-(xi - 0.006), yb, cz), new V3(-(xi - 0.012), yb, cz + (zf - cz) * 0.7), new V3(-(xi - 0.03), yb, zf), new V3(xi - 0.03, yb, zf), new V3(xi - 0.012, yb, cz + (zf - cz) * 0.7), new V3(xi - 0.006, yb, cz)], 0.0028, 60), dark); // the wire
    own(new THREE.CylinderGeometry(0.008, 0.008, Math.min(0.1, bw * 0.4), 16).rotateZ(Math.PI / 2).translate(0, yb, zf), dark); } // the grip on it
  shell(W + 0.0015, D + 0.0015, r + 0.001, 0.008, dark, bh - 0.007); // the gasket the lid closes on (1 mm proud of the body's rim: no flicker)
  const hz = -D + 0.01, lid = new THREE.Group(); lid.position.set(0, bh, hz); group.add(lid); const lo = cz - hz;
  const lg = new THREE.ExtrudeGeometry(roundRect(W - 0.008, D - 0.008, Math.max(r - 0.004, 0.003)), { depth: lh - 0.012, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.004, bevelSegments: 4, curveSegments: 12 }).applyMatrix4(ON_DECK).translate(0, 0.012, (D - 0.008) / 2);
  meshIn(lid)(lg.translate(0, 0, lo), mats.foam);
  meshIn(lid)(new THREE.ExtrudeGeometry(roundRect(W - 0.05, D - 0.05, Math.max(r - 0.02, 0.003)), { depth: 0.004, bevelEnabled: false, curveSegments: 12 }).applyMatrix4(ON_DECK).translate(0, -0.002, (D - 0.05) / 2 + lo), dark); // the seal under it
  const bz = -topCtrlZ(D) - hz, op = dv('op'), ly = lh + 0.012 + 0.0005; // on the lid's top (its bevel adds 12 mm)
  if (op === 'button') { meshIn(lid)(new THREE.CylinderGeometry(0.018, 0.018, 0.004, 40).translate(0, ly + 0.001, bz), mats.trim); meshIn(lid)(new THREE.TorusGeometry(0.022, 0.0015, 6, 40).rotateX(Math.PI / 2).translate(0, ly, bz), dark); }
  else if (op === 'sensor') { meshIn(lid)(new RoundedBoxGeometry(0.05, 0.004, 0.018, 2, 0.002).translate(0, ly + 0.001, bz), new THREE.MeshPhysicalMaterial({ color: 0x141416, roughness: 0.1, clearcoat: 1 })); meshIn(lid)(new THREE.CircleGeometry(0.0018, 12).rotateX(-Math.PI / 2).translate(0.03, ly + 0.0035, bz), new THREE.MeshBasicMaterial({ color: 0x3ddc84 })); }
  else { const pw = Math.min(0.16, W * 0.45), pd = new THREE.Group(); pd.position.set(0, 0.03, -0.01); group.add(pd); meshIn(pd)(new RoundedBoxGeometry(pw, 0.016, 0.07, 2, 0.006).translate(0, 0, 0.035), mats.trim); group.userData.pedal = { g: pd, at: new V3(0, 0.045, 0.04) };  group.userData.ctrlPt = new V3(0, bh + 0.002, cz);}
  { const dy = bh - Math.min(0.07, H * 0.14), dx = W * 0.28; own(new THREE.TorusGeometry(0.014, 0.0016, 8, 40).translate(dx, dy, 0.0004), dark); for (const k of [-1, 1]) own(new THREE.CircleGeometry(0.002, 12).translate(dx + k * 0.006, dy - 0.026, 0.0004), dark); } // the display on the front: a ring and two dots
  group.userData.door = { g: lid, max: deg(84), axis: 'x', sign: -1, hinge: new V3(0, bh, hz), auto: true };
}

/* a slim grind-and-dry processor for the worktop, after the Minix: a tall body rounded at the front, a raised block across the back that the lid hinges on
   (a vent grille on it), the lid a flat panel with a round steel disc; under it a deck with a round black bucket, a blade bar in its floor */
function fwasteMinixGeo(group, W, D, H) {
  const own = meshIn(group), V2 = THREE.Vector2, lt = Math.min(0.024, H * 0.075), bh = H - lt, t = 0.005, rr = Math.min(W * 0.42, 0.075), cz = -D / 2;
  const dark = new THREE.MeshStandardMaterial({ color: 0x1f2022, roughness: 0.7, side: THREE.DoubleSide }), grey = new THREE.MeshStandardMaterial({ color: 0x8c8f93, roughness: 0.5 }), steelM = new THREE.MeshStandardMaterial({ color: 0xdfe2e5, metalness: 0.45, roughness: 0.3 });
  const shape = (w, d, r) => roundRect(w, d, r), ext = (sh, h, y, m, zoff = 0) => own(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 16 }).applyMatrix4(ON_DECK).translate(0, y, zoff), m);
  const hd = D * 0.5, dz = -D + hd; // the back half: the filter and the heater under a closed top; the bucket in the front half
  { const o = shape(W, D, rr); o.holes.push(new THREE.Path(shape(W - 2 * t, D - 2 * t, rr - t).getPoints(16).map((p) => new V2(p.x, p.y + t)))); ext(o, bh, 0, mats.foam); } // the walls
  ext(shape(W - 0.004, D - 0.004, rr - 0.002), 0.008, 0, mats.foam, -0.002); // the floor
  ext(shape(W - 0.02, D - 0.02, Math.max(rr - 0.012, 0.004)), 0.006, -0.0005, dark, -0.01); // a dark foot under it, set in
  const br = Math.min(W / 2 - 0.022, (D - hd) * 0.42), bz = (dz + 0) / 2 - 0.005, deck = bh - 0.03; // the bucket: round, in the open front part
  { const dsh = new THREE.Shape(shape(W - 2 * t, D - hd - t, rr - t).getPoints(16).map((p) => new V2(p.x, p.y + t))), hole = new THREE.Path(); hole.absarc(0, -bz, br + 0.004, 0, Math.PI * 2, true); dsh.holes.push(hole); own(new THREE.ExtrudeGeometry(dsh, { depth: 0.006, bevelEnabled: false, curveSegments: 24 }).applyMatrix4(ON_DECK).translate(0, deck - 0.006, 0), grey); } // the deck round the bucket
  const by = deck - Math.min(0.2, bh * 0.62); own(lathe([[0, by], [br - 0.006, by], [br, by + 0.008], [br, deck + 0.004], [br - 0.004, deck + 0.004], [br - 0.004, by + 0.012], [0, by + 0.004]], 48).translate(0, 0, bz), dark); // the bucket
  own(new THREE.BoxGeometry(br * 1.5, 0.008, 0.016).translate(0, by + 0.012, bz), steelM); own(new THREE.CylinderGeometry(0.012, 0.012, 0.016, 20).translate(0, by + 0.014, bz), steelM); // the blade bar on its spindle
  own(new RoundedBoxGeometry(br * 1.1, 0.03, 0.02, 2, 0.004).translate(0, deck + 0.012, bz - br - 0.002), grey); for (let i = 0; i < 7; i++) own(new THREE.BoxGeometry(0.003, 0.018, 0.022).translate((i - 3) * br * 0.14, deck + 0.012, bz - br - 0.002), dark); // the comb at the bucket's back edge
  const hy = H; { const fb = new THREE.Shape(shape(W - 2 * t, hd - t, Math.max(rr - t, 0.004)).getPoints(16).map((p) => new V2(p.x, p.y + t))); own(new THREE.ExtrudeGeometry(fb, { depth: bh, bevelEnabled: false, curveSegments: 16 }).applyMatrix4(ON_DECK).translate(0, 0, -(D - hd)), mats.foam); } // the filter and heater block, level with the rim
  for (let i = 0; i < 9; i++) own(new THREE.BoxGeometry(W * 0.5, 0.002, 0.004).translate(0, bh + 0.0005, -D + hd * 0.18 + i * hd * 0.07), dark); // its vent grille, seen with the lid up
  { const dy = bh - Math.min(0.06, H * 0.16); own(new THREE.TorusGeometry(0.012, 0.0018, 8, 36).translate(-W * 0.2, dy, 0.0006), new THREE.MeshStandardMaterial({ color: 0xbfc2c6, metalness: 0.6, roughness: 0.3 })); own(new THREE.CircleGeometry(0.01, 28).translate(-W * 0.2, dy, 0.0004), mats.foam); } // the round button on the front
  const hz = -D + 0.006, lid = new THREE.Group(); lid.position.set(0, hy, hz); group.add(lid); const ml = meshIn(lid); // one lid over the whole top, hinged at the back: nothing on it
  ml(new THREE.ExtrudeGeometry(shape(W, D - 0.002, rr), { depth: lt, bevelEnabled: false, curveSegments: 16 }).applyMatrix4(ON_DECK).translate(0, -lt, D - 0.002 - 0.006 + 0.002), mats.foam);
  ml(new THREE.CylinderGeometry(0.005, 0.005, W * 0.5, 16).rotateZ(Math.PI / 2).translate(0, -lt - 0.004, 0.006), grey); // the hinge pin, under it
  group.userData.door = { g: lid, max: deg(95), axis: 'x', sign: -1, hinge: new V3(0, hy, hz), auto: true };
  group.userData.ctrlPt = new V3(0, H + 0.002, bz);
}

/* ---------- the kitchen round the product (and a utility room): base cabinets under a worktop, wall cabinets over it, a sink and a hob, a
   fridge or a washer with a dryer on it. The product on the worktop, in the cabinet under the sink, at the end of the run, in the gap by the
   fridge, or between the washer and the wall. Sizes after Korean fitted kitchens: the worktop 850 high (set with the counter height) and
   600 deep on a 100 mm plinth, wall cabinets 350 deep from 600 over the worktop. Everything here in metres, the product's front at z 0 ---------- */
const KIT = { top: 0.03, deep: 0.6, over: 0.02, toe: 0.1, toeIn: 0.05, upD: 0.35, upH: 0.72, sinkW: 0.8, hobW: 0.6, bowl: 0.2, bowlW: 0.62, bowlD: 0.42, door: 0.018, drop: 0.11, hose: 0.09, fr: { w: 0.91, d: 0.72, h: 1.85 }, wa: { w: 0.6, d: 0.66, h: 0.85 } };
const KIT_SLOTS = [['top', '조리대 위', 'On worktop'], ['under', '싱크대 아래', 'Under sink'], ['end', '하부장 옆', 'End of run'], ['gap', '냉장고 틈새', 'Fridge gap'], ['util', '다용도실', 'Utility room'], ['built', '빌트인 칸', 'Built-in']];
const BUILT_IN = new Set(['dishwasher', 'oven']); // made to slot into a base cabinet run, under the worktop
const builtIn = () => S.source === 'box' && BUILT_IN.has(S.pkey);
const kitPlace = (k) => (k === 'top' ? 'counter' : 'floor');
const KIT_NO = ['balcony', 'stepmill', 'hover', 'bscale', 'rail', 'shampoo', 'massage', 'salon', 'swimring', 'treadmill', 'stairs', 'squeegee', 'stickvac', 'broom', 'shovel', 'mop', 'recycle', 'foodrfid', 'binchute', 'kick', 'robotst', 'tub', 'display', 'dispwall', 'vanity', 'rollator', 'foldchair', 'styler', 'mbed', 'campchair', 'bed', 'tent', 'loft', 'sunbed', 'patio', 'showerbooth', 'phonebooth', 'pingpong', 'tennis', 'hoop', 'goal', 'locker', 'cart', 'shoptrolley', 'stroller', 'wheelchair', 'scooter', 'bike']; // room-sized or rolling things: no kitchen run round them
const KIT_FIT = new Set(['coffee', 'purifier', 'fridge', 'bin', 'fam:aispeaker', 'pump', 'tray', 'fam:plant']); // beyond the kitchen and tableware (and the plain forms): what belongs in a kitchen run
const kitFits = () => { if (S.source !== 'box' || !S.pkey || !PRESETS[S.pkey]) return true; const gi = groupOf(S.pkey), gn = gi >= 0 ? PRESET_GROUPS[gi][0][1] : ''; if (gn === 'Kitchen & tableware' || gn === 'Objects') return true; const f = Object.keys(FAMILIES).find((n) => FAMILIES[n].sizes.some((x) => x[0] === S.pkey)); return KIT_FIT.has(S.pkey) || (!!f && KIT_FIT.has(`fam:${f}`)); }; // a phone, a hair dryer or a helmet gets no kitchen round it
const kitOkFor = (k) => (k === 'built' ? builtIn() : !(k === 'under' && builtIn())) && kitFits() && !isFurniture() && !(S.source === 'box' && KIT_NO.includes(S.look)) && !(S.d > 1000 || S.w > 2000 || S.h > 2400) && S.mode !== 'compare' && S.place !== 'head' && S.place !== 'back' && placeOk(kitPlace(k)) && !(k === 'top' && S.source === 'box' && ['pan', 'pot'].includes(S.look));
const kitSlot = () => { const k = S.surf && S.surf.kit; return k && !S.supOff && S.place === kitPlace(k) && kitOkFor(k) ? k : null; };
const kitNum = (k, d, lo, hi) => clamp(S.surf && S.surf[k] != null ? +S.surf[k] : d, lo, hi);
const kitUp = () => kitNum('kitUp', 600, 300, 1000) / 1000; // the worktop up to the wall cabinets
const kitPrep = () => kitNum('kitPrep', 800, 400, 1500) / 1000; // the stretch of worktop between the sink and the hob
const kitGapAuto = () => Math.ceil((rowExt().w * 1000 + 40) / 10) * 10; // 20 mm each side, to start with
const kitGap = () => kitNum('kitGap', kitGapAuto(), 100, 1500) / 1000;
const kitSide = () => kitNum('kitSide', 20, 0, 600) / 1000;
const kitStack = () => !(S.surf && S.surf.kitStack === 'off');
const kitLift = () => { const k = kitSlot(); if (k === 'under') return KIT.toe + KIT.door; if (k === 'built' && S.look === 'oven') { const H = dims().H, y = SURF.counter - KIT.top - 0.005 - H; return y >= KIT.toe ? y : 0; } return 0; }; // in the sink cabinet the product stands on its floor; a built-in oven hangs just under the worktop, a drawer under it
function kitLay() {
  const k = kitSlot(); if (!k) return null;
  const E = rowExt(), h = SURF.counter, D = E.d, xl = E.c - E.w / 2;
  const K = { k, h, up: h + kitUp(), runs: [], uppers: [], walls: [], sink: null, hob: null, fridge: null, washer: null, open: null, gap: null, prep: null };
  if (k === 'top') {
    const zT = EDGE, zW = Math.min(zT - KIT.deep, -D - 0.005), pr = kitPrep(), p0 = E.c - pr / 2, p1 = E.c + pr / 2; // the worktop's front where a counter's is, the wall behind the product
    Object.assign(K, { zF: zT - KIT.over, zW, prep: [p0, p1] });
    K.sink = { x0: p0 - KIT.sinkW, x1: p0 }; K.hob = { x0: p1, x1: p1 + KIT.hobW };
    K.runs.push({ x0: K.sink.x0 - 0.3, x1: K.hob.x1 + 0.3 });
  } else if (k === 'under') {
    const zF = 0.045, c = E.c; // the doors' faces 45 mm in front of the product
    Object.assign(K, { zF, zW: zF - (KIT.deep - KIT.over) });
    K.sink = { x0: c - KIT.sinkW / 2, x1: c + KIT.sinkW / 2 }; K.open = K.sink; K.hob = { x0: K.sink.x1 + 0.3, x1: K.sink.x1 + 0.3 + KIT.hobW };
    K.runs.push({ x0: K.sink.x0 - 0.9, x1: K.hob.x1 + 0.2 });
  } else if (k === 'built') { // in its own slot in the run, its front flush with the doors: a 600 module, wider only if it must be
    const zF = 0, sw = E.w <= 0.598 ? 0.6 : E.w + 0.004, c = E.c, a = c - sw / 2, b = c + sw / 2;
    Object.assign(K, { zF, zW: zF - (KIT.deep - KIT.over), slot: { x0: a, x1: b } });
    if (S.look === 'oven') { K.hob = { x0: c - KIT.hobW / 2, x1: c + KIT.hobW / 2 }; K.sink = { x0: a - 1.1, x1: a - 1.1 + KIT.sinkW }; } // the hob over the oven, the sink further along
    else { K.sink = { x0: a - KIT.sinkW, x1: a }; K.hob = { x0: b + 0.5, x1: b + 0.5 + KIT.hobW }; } // the dishwasher beside the sink
    K.runs.push({ x0: a - 1.3, x1: b + 1.2 });
  } else {
    const zW = -D - 0.02; Object.assign(K, { zW, zF: zW + KIT.deep - KIT.over }); // pushed back to the wall, 20 mm off it
    if (k === 'end') { const x1 = xl - kitSide(); K.runs.push({ x0: x1 - 2.0, x1 }); K.sink = { x0: x1 - 1.4, x1: x1 - 0.6 }; }
    else { const g = kitGap(), x1 = E.c - g / 2, x2 = E.c + g / 2; K.gap = [x1, x2];
      if (k === 'gap') { K.fridge = { x0: x1 - KIT.fr.w, x1 }; K.runs.push({ x0: x2, x1: x2 + 2.0 }); K.sink = { x0: x2 + 0.6, x1: x2 + 1.4 }; } // the fridge on the far side, the low run on the near one: the view in stays open
      else { K.washer = { x0: x1 - KIT.wa.w, x1 }; K.walls.push({ x: x2 }); } }
  }
  for (const r of K.runs) K.uppers.push({ x0: k === 'gap' ? K.fridge.x1 : r.x0, x1: r.x1 }); // by the fridge the wall cabinets run on over the gap
  return K;
}
let KIT_M = null;
const kitMats = () => (KIT_M ||= {
  dark: new THREE.MeshStandardMaterial({ color: 0x6d7074, roughness: 0.9 }), // the carcass seen through the joints, the plinth
  white: new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.45 }), // appliances
  glass: new THREE.MeshPhysicalMaterial({ color: 0x1d2024, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05 }),
  bowl: new THREE.MeshStandardMaterial({ color: 0xbfc3c7, roughness: 0.28, metalness: 0.75, side: THREE.DoubleSide }),
  hose: new THREE.MeshStandardMaterial({ color: 0x9a9da1, roughness: 0.6 }),
  tile: new THREE.MeshStandardMaterial({ color: 0xc9cdd0, roughness: 0.85 }),
  hood: new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.4, metalness: 0.5 }),
  see: new THREE.MeshStandardMaterial({ color: 0xd8dadc, roughness: 0.9, transparent: true, opacity: 0.22, depthWrite: false }),
});
/* a slab (the worktop), a rectangle from x0 to x1 and z0 (back) to z1 (front), its top at y, with holes cut through it */
function kitSlab(g, x0, x1, z0, z1, y, t, holes, mat) {
  const sh = new THREE.Shape(); sh.moveTo(x0, -z0); sh.lineTo(x1, -z0); sh.lineTo(x1, -z1); sh.lineTo(x0, -z1); sh.closePath();
  for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x0, -o.z0); p.lineTo(o.x0, -o.z1); p.lineTo(o.x1, -o.z1); p.lineTo(o.x1, -o.z0); p.closePath(); sh.holes.push(p); }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y - t, 0), mat);
  m.castShadow = m.receiveShadow = true; m.userData.own = true; g.add(m); return m;
}
const kitBowl = (K) => { const cx = (K.sink.x0 + K.sink.x1) / 2, w = Math.min(KIT.bowlW, K.sink.x1 - K.sink.x0 - 0.12), z0 = K.zW + 0.08; return { x0: cx - w / 2, x1: cx + w / 2, z0, z1: Math.min(z0 + KIT.bowlD, K.zF - 0.03), y: K.h - KIT.top - KIT.bowl, cx }; }; // the bowl's opening and its bottom
const kitDrain = (K) => { const b = kitBowl(K); return { x: b.cx + 0.1, z: (b.z0 + b.z1) / 2, y: b.y - KIT.drop, zb: K.zW + KIT.door + KIT.hose / 2 }; }; // the drain: down from the bowl, back to the wall and down a hose to the floor
/* fronts in a row from x0 to x1, y0 to y1: doors about 450 wide with 3 mm joints, their faces at zF */
function kitFronts(g, x0, x1, y0, y1, zF, drawer) {
  const n = Math.max(1, Math.round((x1 - x0) / 0.45)), w = (x1 - x0) / n, j = 0.003;
  for (let i = 0; i < n; i++) { const xa = x0 + i * w;
    if (drawer && y1 - y0 > 0.4) { box(g, w - j, 0.16 - j, KIT.door, xa + w / 2, y1 - 0.08, zF - KIT.door / 2, mats.surface); box(g, w - j, y1 - y0 - 0.16 - j, KIT.door, xa + w / 2, y0 + (y1 - y0 - 0.16) / 2, zF - KIT.door / 2, mats.surface); }
    else box(g, w - j, y1 - y0 - j, KIT.door, xa + w / 2, (y0 + y1) / 2, zF - KIT.door / 2, mats.surface); }
}
function kitRun(g, K, r) {
  const M = kitMats(), cTop = K.h - KIT.top, toe = KIT.toe, zF = K.zF, zW = K.zW, dz = zF - KIT.door - zW;
  const hole = K.open || K.slot, segs = hole && hole.x0 > r.x0 && hole.x1 < r.x1 ? [[r.x0, hole.x0], [hole.x1, r.x1]] : [[r.x0, r.x1]];
  const bwl = K.sink && !K.open && K.sink.x0 >= r.x0 - 0.01 && K.sink.x1 <= r.x1 + 0.01 ? kitBowl(K) : null, dd = dz - 0.002;
  const carcass = (a, b) => { const parts = bwl && bwl.x1 > a && bwl.x0 < b ? [[a, Math.max(a, bwl.x0), cTop], [Math.max(a, bwl.x0), Math.min(b, bwl.x1), bwl.y - 0.003], [Math.min(b, bwl.x1), b, cTop]] : [[a, b, cTop]];
    for (const [x0, x1, yt] of parts) if (x1 - x0 > 0.001) box(g, x1 - x0, yt - toe, dd, (x0 + x1) / 2, (toe + yt) / 2, zW + dd / 2, mats.surface);
    if (bwl && bwl.x1 > a && bwl.x0 < b) { const x0 = Math.max(a, bwl.x0), x1 = Math.min(b, bwl.x1), zf = zW + dd; // round the bowl: strips in front of it and behind it, up to the worktop
      if (zf - bwl.z1 > 0.002) box(g, x1 - x0, cTop - bwl.y, zf - bwl.z1 - 0.001, (x0 + x1) / 2, (bwl.y + cTop) / 2, (bwl.z1 + 0.001 + zf) / 2, mats.surface);
      if (bwl.z0 - zW > 0.002) box(g, x1 - x0, cTop - bwl.y, bwl.z0 - zW - 0.001, (x0 + x1) / 2, (bwl.y + cTop) / 2, (zW + bwl.z0 - 0.001) / 2, mats.surface); } };
  for (const [a, b] of segs) { carcass(a, b); box(g, b - a - 0.004, cTop - toe - 0.002, 0.001, (a + b) / 2, (toe + cTop) / 2, zF - KIT.door - 0.0012, M.dark); kitFronts(g, a, b, toe, cTop, zF, !(K.sink && K.sink.x0 <= a + 0.01 && K.sink.x1 >= b - 0.01)); }
  box(g, r.x1 - r.x0, toe, zF - KIT.toeIn - zW, (r.x0 + r.x1) / 2, toe / 2, (zW + zF - KIT.toeIn) / 2, M.dark); // the plinth, set in
  if (K.slot && segs.length === 2) { const o = K.slot, t = KIT.door, yb = product.position.y; // the built-in slot: its sides, and under an oven a drawer front down to the plinth
    for (const x of [o.x0 + t / 2, o.x1 - t / 2]) box(g, t, cTop - toe, dz, x, (toe + cTop) / 2, zW + dz / 2, mats.surface);
    if (yb - toe > 0.04) { box(g, o.x1 - o.x0 - 0.003, yb - toe - 0.006, KIT.door, (o.x0 + o.x1) / 2, toe + (yb - toe - 0.006) / 2, zF - KIT.door / 2, mats.surface); box(g, 0.2, 0.012, 0.016, (o.x0 + o.x1) / 2, yb - 0.03, zF + 0.008, steel); } }
  if (K.open && segs.length === 2) { // the sink cabinet, its doors open: the sides, floor and back in the cabinets' colour, the space between empty
    const o = K.open, t = KIT.door, iw = o.x1 - o.x0;
    for (const x of [o.x0 + t / 2, o.x1 - t / 2]) box(g, t, cTop - toe, dz, x, (toe + cTop) / 2, zW + dz / 2, mats.surface);
    box(g, iw - 2 * t, t, dz, (o.x0 + o.x1) / 2, toe + t / 2, zW + dz / 2, mats.surface); box(g, iw - 2 * t, cTop - toe - t, t, (o.x0 + o.x1) / 2, (toe + t + cTop) / 2, zW + t / 2, mats.surface);
    const dw = iw / 2 - 0.002, dh = cTop - toe - 0.006;
    for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s < 0 ? o.x0 : o.x1, 0, zF); piv.rotation.y = s * deg(-105); g.add(piv); box(piv, dw, dh, t, -s * dw / 2, toe + 0.003 + dh / 2, -t / 2, mats.surface); } // the doors swung open
    const d = kitDrain(K), b = kitBowl(K), R = 0.02, pipe = (a, c, r = R, m = M.hose) => { const mm = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16), m); seg(mm, a, c, r); mm.userData.own = true; mm.castShadow = true; g.add(mm); };
    pipe(new V3(d.x, b.y, d.z), new V3(d.x, d.y, d.z), R, M.bowl); pipe(new V3(d.x, d.y + R, d.z), new V3(d.x, d.y + R, d.zb)); pipe(new V3(d.x, d.y + 2 * R, d.zb), new V3(d.x, toe + t, d.zb), KIT.hose / 2); // tail, back to the wall, the hose down to the floor drain
    for (const s of [-1, 1]) pipe(new V3(b.cx + s * 0.25, cTop - 0.02, zW + 0.03), new V3(b.cx + s * 0.25, toe + 0.25, zW + 0.03), 0.006, M.bowl); // the water feeds
  }
  const holes = []; let bw = null; if (K.sink && K.sink.x0 >= r.x0 - 0.01 && K.sink.x1 <= r.x1 + 0.01) { bw = kitBowl(K); holes.push(bw); }
  kitSlab(g, r.x0, r.x1, zW, zF + KIT.over, K.h, KIT.top, holes, mats.surfaceTop);
  if (bw) { const B = kitMats().bowl, w = bw.x1 - bw.x0, d = bw.z1 - bw.z0, cz = (bw.z0 + bw.z1) / 2, cy = cTop - KIT.bowl / 2; // the bowl: a steel box open at the top
    box(g, w, 0.002, d, bw.cx, bw.y, cz, B); for (const s of [-1, 1]) { box(g, 0.002, KIT.bowl, d, bw.cx + s * w / 2, cy, cz, B); box(g, w, KIT.bowl, 0.002, bw.cx, cy, cz + s * d / 2, B); }
    const tz = K.zW + 0.045; box(g, 0.04, 0.05, 0.04, bw.cx, K.h + 0.025, tz, steel); const sp = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.011, 10, 32, Math.PI), steel); sp.rotation.y = Math.PI / 2; sp.position.set(bw.cx, K.h + 0.05, tz + 0.11); sp.userData.own = true; sp.castShadow = true; g.add(sp); } // the tap: a swan neck over the bowl
  if (K.hob && K.hob.x0 >= r.x0 - 0.01 && K.hob.x1 <= r.x1 + 0.01) { const hw = K.hob.x1 - K.hob.x0 - 0.04, hd = Math.min(0.52, zF + KIT.over - zW - 0.08), hx = (K.hob.x0 + K.hob.x1) / 2, hz = (zW + zF + KIT.over) / 2;
    box(g, hw, 0.005, hd, hx, K.h + 0.0025, hz, kitMats().glass); for (const [dx, dz, rr] of [[-0.14, -0.1, 0.09], [0.14, -0.1, 0.075], [0, 0.11, 0.1]]) { const ring = new THREE.Mesh(new THREE.RingGeometry(rr - 0.003, rr, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8a8d92 })); ring.position.set(hx + dx, K.h + 0.0055, hz + dz); ring.userData.own = true; ring.userData.dispose = () => ring.material.dispose(); g.add(ring); } }
}
function kitUpper(g, K, u) {
  const M = kitMats(), y0 = K.up, top = S.ceil.on ? Math.min(S.ceil.h / 1000 - 0.005, y0 + KIT.upH) : y0 + KIT.upH, zf = K.zW + KIT.upD; if (top - y0 < 0.1) return;
  const parts = K.hob && K.hob.x0 > u.x0 && K.hob.x1 < u.x1 ? [[u.x0, K.hob.x0], [K.hob.x0, K.hob.x1, true], [K.hob.x1, u.x1]] : [[u.x0, u.x1]];
  for (const [a, b, hood] of parts) {
    const ya = hood ? y0 + 0.16 : y0; box(g, b - a, top - ya, KIT.upD - KIT.door - 0.002, (a + b) / 2, (ya + top) / 2, K.zW + (KIT.upD - KIT.door - 0.002) / 2, mats.surface); box(g, b - a - 0.004, top - ya - 0.004, 0.001, (a + b) / 2, (ya + top) / 2, zf - KIT.door - 0.0012, M.dark); kitFronts(g, a, b, ya, top, zf, false);
    if (hood) { box(g, b - a, 0.16, KIT.upD + 0.1, (a + b) / 2, y0 + 0.08, K.zW + (KIT.upD + 0.1) / 2, kitMats().hood); } } // the hood over the hob, a short cabinet over it
}
function kitFridge(g, K) {
  const M = kitMats(), f = K.fridge, F = KIT.fr, w = f.x1 - f.x0, zf = K.zW + F.d, cx = (f.x0 + f.x1) / 2, j = 0.004;
  box(g, w, F.h, F.d - 0.05, cx, F.h / 2, K.zW + (F.d - 0.05) / 2, M.dark);
  const dy = F.h * 0.58; for (const s of [-1, 1]) { box(g, w / 2 - j, F.h - dy - j, 0.05, cx + s * w / 4, (dy + F.h) / 2, zf - 0.025, M.white); box(g, 0.016, 0.5, 0.02, cx - s * 0.03, dy + 0.4, zf + 0.012, steel); } // two doors over two drawers
  for (const i of [0, 1]) { const ya = 0.05 + i * (dy - 0.05) / 2, yb = ya + (dy - 0.05) / 2; box(g, w - j, yb - ya - j, 0.05, cx, (ya + yb) / 2, zf - 0.025, M.white); box(g, w * 0.5, 0.02, 0.02, cx, yb - 0.05, zf + 0.012, steel); }
  box(g, w, 0.05, F.d - 0.08, cx, 0.025, K.zW + (F.d - 0.08) / 2, M.dark);
  const ya = F.h + 0.03, top = Math.max(K.up + KIT.upH, ya + 0.3); box(g, w, top - ya, 0.6 - KIT.door - 0.002, cx, (ya + top) / 2, K.zW + (0.6 - KIT.door - 0.002) / 2, mats.surface); box(g, w - 0.004, top - ya - 0.004, 0.001, cx, (ya + top) / 2, K.zW + 0.6 - KIT.door - 0.0012, M.dark); kitFronts(g, f.x0, f.x1, ya, top, K.zW + 0.6, false); // a cabinet over it
}
function kitWasher(g, K) {
  const M = kitMats(), wa = K.washer, A = KIT.wa, w = wa.x1 - wa.x0, cx = (wa.x0 + wa.x1) / 2, zf = K.zW + A.d;
  const unit = (y, dryer) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, A.h, A.d, 3, 0.012), M.white); m.position.set(cx, y + A.h / 2, K.zW + A.d / 2); m.castShadow = m.receiveShadow = true; m.userData.own = true; g.add(m);
    box(g, w - 0.04, 0.09, 0.004, cx, y + A.h - 0.07, zf + 0.002, M.glass); // the control strip
    const ring = new THREE.Mesh(new THREE.TorusGeometry(dryer ? 0.2 : 0.22, 0.022, 12, 48), new THREE.MeshStandardMaterial({ color: 0xbfc2c6, roughness: 0.35, metalness: 0.5 })); ring.position.set(cx, y + A.h * 0.45, zf + 0.012); ring.userData.own = true; g.add(ring);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(dryer ? 0.18 : 0.2, 48), M.glass); gl.position.set(cx, y + A.h * 0.45, zf + 0.006); gl.userData.own = true; g.add(gl); };
  unit(0.01, false); if (kitStack()) { box(g, w, 0.02, A.d - 0.02, cx, A.h + 0.02, K.zW + A.d / 2, M.dark); unit(A.h + 0.03, true); } // the dryer stacked on the washer
}
function kitBuild(g) {
  const K = kitLay(); if (!K) return false;
  const E = rowExt(); let xa = E.c - E.w / 2 - 0.4, xb = E.c + E.w / 2 + 0.4;
  for (const r of K.runs) { xa = Math.min(xa, r.x0); xb = Math.max(xb, r.x1); kitRun(g, K, r); }
  for (const u of K.uppers) kitUpper(g, K, u);
  if (K.fridge) { xa = Math.min(xa, K.fridge.x0); kitFridge(g, K); }
  if (K.washer) { xa = Math.min(xa, K.washer.x0 - 0.2); kitWasher(g, K); }
  const wh = S.ceil.on ? S.ceil.h / 1000 : 2.4;
  for (const w of K.walls) { xb = Math.min(xb, w.x); const m = box(g, 0.1, wh, 1.3, w.x + 0.05, wh / 2, K.zW + 0.65, kitMats().see); m.castShadow = false; const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x9a9da1 })); e.position.copy(m.position); e.userData.dispose = () => { e.geometry.dispose(); e.material.dispose(); }; g.add(e); } // the utility room's side wall, see-through so the product shows
  box(g, xb - xa, wh, 0.1, (xa + xb) / 2, wh / 2, K.zW - 0.05, mats.surfaceTop); // the wall behind
  if (K.k === 'util') { const t = new THREE.Mesh(new THREE.PlaneGeometry(xb - xa, 1.3).rotateX(-Math.PI / 2), kitMats().tile); t.position.set((xa + xb) / 2, 0.002, K.zW + 0.65); t.receiveShadow = true; t.userData.own = true; g.add(t); } // a tiled floor
  return true;
}
/* where the person may stand: clear of the worktop's edge and the fridge or washer fronts they are in front of */
function kitStand(z, A) {
  const K = kitLay(); if (!K || K.k === 'top') return z;
  const half = A.shoulderHalf + 0.06, P0 = basePose(A, PP(), 0), fAt = (y0, y1) => { let f = 0; for (let y = y0; y <= y1 + 1e-6; y += 0.04) for (const u of [-0.1, 0, 0.1]) f = Math.max(f, torsoFrontAt(A, P0, y, u) || 0); return f; };
  const obs = K.runs.map((r) => ({ x0: r.x0, x1: r.x1, z: K.zF + KIT.over, y0: K.h - 0.1, y1: K.h }));
  if (K.fridge) obs.push({ x0: K.fridge.x0, x1: K.fridge.x1, z: K.zW + KIT.fr.d + 0.03, y0: 0.8, y1: 1.4 });
  if (K.washer) obs.push({ x0: K.washer.x0, x1: K.washer.x1, z: K.zW + KIT.wa.d, y0: 0.6, y1: kitStack() ? 1.4 : 0.85 });
  for (const o of obs) if (o.x1 > -half && o.x0 < half) z = Math.max(z, o.z + fAt(o.y0, o.y1) + 0.01);
  return z;
}
/* the lid at its widest open, as a box in the world (lids hinged at the back: a bin's, a food waste processor's, a rice cooker's) */
function lidOpenBox() {
  const wd = holder.userData.door; if (!wd || wd.axis !== 'x' || !wd.g) return null;
  const g = wd.g, r = g.rotation.x; g.rotation.x = doorSwing(wd) * (wd.sign || 1); g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(g); g.rotation.x = r; g.updateMatrixWorld(true); return b.isEmpty() ? null : b;
}
/* ---------- the checks: what is over it, beside it and behind it, and how high its opening is for this person ---------- */
const KIT_COL = { good: 0x2a9d5c, warn: 0xd99a00, bad: 0xd8342c, info: 0x7a7d82 };
const kitMark = new THREE.Group(); kitMark.renderOrder = 10; scene.add(kitMark);
let KIT_TAG = null; // the tag's text, level and the point it marks
function kitDimLine(a, b, level, tick = 0.03) {
  const col = KIT_COL[level] || KIT_COL.info, d = b.clone().sub(a), side = Math.abs(d.y) > Math.abs(d.x) ? new V3(tick / 2, 0, 0) : new V3(0, tick / 2, 0);
  const g = new THREE.BufferGeometry().setFromPoints([a, b, a.clone().sub(side), a.clone().add(side), b.clone().sub(side), b.clone().add(side)]);
  const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: col, depthTest: false, transparent: true })); m.renderOrder = 10; kitMark.add(m);
}
function kitGhost(b) { // the open lid's reach, drawn as a thin outline box
  const s = b.getSize(new V3()), c = b.getCenter(new V3()), e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s.x, s.y, s.z)), new THREE.LineDashedMaterial({ color: 0x7a7d82, dashSize: 0.012, gapSize: 0.008, transparent: true, opacity: 0.9 }));
  e.computeLineDistances(); e.position.copy(c); kitMark.add(e);
}
function kitClear() { for (const c of [...kitMark.children]) { kitMark.remove(c); c.geometry.dispose(); c.material.dispose(); } KIT_TAG = null; }
const mmS = (m) => `${Math.round(m * 1000)}`;
function kitChecks(out) {
  kitClear();
  const K = kitLay(); if (!K || !out) return;
  const add = (k, v, level) => { out.checks.push({ k, v, level }); if (RANK[level] > RANK[out.verdict]) out.verdict = level; };
  const E = rowExt(), y0 = product.position.y, x0 = E.c - E.w / 2, x1 = E.c + E.w / 2, zb = product.position.z - E.d, yT = y0 + E.h, lid = lidOpenBox(), yL = lid ? lid.max.y : yT, inner = S.source === 'box' && binLike();
  const over = (a0, a1, b0, b1) => a1 > b0 + 1e-4 && a0 < b1 - 1e-4;
  const lv = (d, tight = 0.03) => (d < 0 ? 'bad' : d < tight ? 'warn' : 'good');
  let best = null; const mark = (d, a, b, ko, en) => { if (!best || d < best.d) best = { d, a, b, ko, en }; };
  if (K.k === 'top' || K.k === 'gap') { // the wall cabinets over it
    const zs = [K.zW, K.zW + KIT.upD], under = K.uppers.some((u) => over(x0, x1, u.x0, u.x1)) && over(zb, product.position.z, zs[0], zs[1]);
    if (under) {
      const dc = K.up - yT; add(L('상부장', 'Wall cabinet'), dc < 0 ? L(`제품이 상부장보다 ${mmS(-dc)}mm 높아요`, `${mmS(-dc)} mm taller than the space`) : L(`제품 위로 ${mmS(dc)}mm 남아요 (조리대~상부장 ${mmS(K.up - K.h)}mm)`, `${mmS(dc)} mm over the product (worktop to cabinet ${mmS(K.up - K.h)} mm)`), lv(dc));
      mark(dc, new V3(E.c, yT, (zb + Math.min(product.position.z, zs[1])) / 2), null, dc < 0 ? `상부장보다 ${mmS(-dc)}mm 높아요` : `상부장까지 ${mmS(dc)}mm`, dc < 0 ? `${mmS(-dc)} mm too tall` : `${mmS(dc)} mm to the cabinet`);
      if (lid) { const hit = over(lid.min.z, lid.max.z, zs[0], zs[1]), dl = K.up - lid.max.y;
        add(L('뚜껑 열림', 'Lid open'), !hit ? L('열린 뚜껑이 상부장 앞으로 나와 안 닿아요', 'the open lid stands clear in front of the cabinet') : dl < 0 ? L(`열면 상부장에 닿아요 · ${mmS(-dl)}mm 모자라요`, `hits the cabinet · ${mmS(-dl)} mm short`) : L(`다 열어도 상부장까지 ${mmS(dl)}mm`, `${mmS(dl)} mm to spare, fully open`), hit ? lv(dl) : 'good');
        if (hit && dc >= 0) mark(dl, new V3(E.c, lid.max.y, Math.max(lid.min.z, zs[0]) + 0.02), null, dl < 0 ? `뚜껑이 상부장에 ${mmS(-dl)}mm 걸려요` : `열린 뚜껑~상부장 ${mmS(dl)}mm`, dl < 0 ? `lid hits by ${mmS(-dl)} mm` : `open lid ${mmS(dl)} mm clear`); }
    } else if (K.k === 'top') add(L('상부장', 'Wall cabinet'), L('제품 위에 상부장이 없어요', 'no cabinet over it'), 'info');
  }
  if (K.k === 'top') { const pw = K.prep[1] - K.prep[0], d = pw - E.w; add(L('조리대 폭', 'Worktop space'), d < 0 ? L(`개수대와 가열대 사이 ${mmS(pw)}mm보다 ${mmS(-d)}mm 넓어요`, `${mmS(-d)} mm wider than the ${mmS(pw)} mm between sink and hob`) : L(`${mmS(pw)}mm 중 ${mmS(E.w)}mm · 양옆 ${mmS(d / 2)}mm`, `${mmS(E.w)} of ${mmS(pw)} mm · ${mmS(d / 2)} mm each side`), d < 0 ? 'bad' : d < 0.2 ? 'warn' : 'good'); }
  if (K.k === 'built') { const o = K.slot, sw = o.x1 - o.x0, dw = sw - E.w, top = K.h - KIT.top, dc = top - yT;
    add(L('빌트인 칸 폭', 'Slot width'), dw < 0 ? L(`칸 ${mmS(sw)}mm보다 ${mmS(-dw)}mm 넓어요`, `${mmS(-dw)} mm wider than the ${mmS(sw)} mm slot`) : L(`표준 ${mmS(sw)}mm 칸 · 양옆 ${mmS(dw / 2)}mm`, `standard ${mmS(sw)} mm slot · ${mmS(dw / 2)} mm each side`), dw < 0 ? 'bad' : 'good');
    add(L('상판 밑', 'Under the worktop'), dc < -0.001 ? L(`상판 밑 ${mmS(top)}mm보다 ${mmS(-dc)}mm 높아 안 들어가요`, `${mmS(-dc)} mm taller than the ${mmS(top)} mm under the worktop`) : S.look === 'oven' ? L(`상판 바로 밑에 넣고 아래는 서랍 · 위로 ${mmS(dc)}mm`, `just under the worktop, a drawer below · ${mmS(dc)} mm over it`) : L(`바닥에 서서 상판까지 ${mmS(dc)}mm · ${dc > 0.03 ? '높이 조절 발로 맞춰요' : '딱 맞아요'}`, `on the floor, ${mmS(dc)} mm to the worktop · ${dc > 0.03 ? 'level it up on its feet' : 'a close fit'}`), dc < -0.001 ? 'bad' : 'good');
    const dd = (zb - K.zW); add(L('깊이', 'Depth'), dd < -0.001 ? L(`벽까지 ${mmS(KIT.deep - KIT.over)}mm보다 ${mmS(-dd)}mm 깊어요`, `${mmS(-dd)} mm deeper than the ${mmS(KIT.deep - KIT.over)} mm to the wall`) : L(`문 면이 하부장 문과 나란해요 · 뒤로 ${mmS(dd)}mm 배관 공간`, `its front flush with the doors · ${mmS(dd)} mm behind for the pipes`), dd < -0.001 ? 'bad' : 'good');
  }
  if (K.k === 'under') {
    const o = K.open, iw = o.x1 - o.x0 - 2 * KIT.door, dw = iw - E.w, b = kitBowl(K), dr = kitDrain(K);
    add(L('하부장 폭', 'Cabinet width'), dw < 0 ? L(`안쪽 폭 ${mmS(iw)}mm보다 ${mmS(-dw)}mm 넓어요`, `${mmS(-dw)} mm wider than the ${mmS(iw)} mm inside`) : L(`안쪽 ${mmS(iw)}mm · 양옆 ${mmS(dw / 2)}mm`, `${mmS(iw)} mm inside · ${mmS(dw / 2)} mm each side`), lv(dw, 0.02));
    let top = K.h - KIT.top - KIT.door, what = L('상판 밑', 'the worktop'); // the lowest thing over its footprint: the bowl, the drain
    if (over(x0, x1, b.x0, b.x1) && over(zb, 0, b.z0, b.z1) && b.y < top) { top = b.y; what = L('싱크볼', 'the bowl'); }
    if (over(x0, x1, dr.x - 0.02, dr.x + 0.02) && over(zb, 0, dr.zb, dr.z + 0.02) && dr.y < top) { top = dr.y; what = L('배수관', 'the drain'); }
    K.roomTop = top; const dc = top - yT; add(L('싱크대 아래 높이', 'Height under the sink'), dc < 0 ? L(`${what}보다 ${mmS(-dc)}mm 높아 안 들어가요`, `${mmS(-dc)} mm too tall for ${what}`) : L(`${what}까지 ${mmS(dc)}mm 남아요`, `${mmS(dc)} mm under ${what}`), lv(dc));
    mark(dc, new V3(E.c, yT, zb / 2), null, dc < 0 ? `${what}보다 ${mmS(-dc)}mm 높아요` : `${what}까지 ${mmS(dc)}mm`, dc < 0 ? `${mmS(-dc)} mm over ${what}` : `${mmS(dc)} mm to ${what}`);
    if (lid) { const dl = top - lid.max.y; add(L('뚜껑 열림', 'Lid open'), dl < 0 ? L(`안에서는 다 못 열어요 · ${mmS(-dl)}mm 모자라요 (꺼내서 열어야 해요)`, `can't open fully in there · ${mmS(-dl)} mm short (pull it out first)`) : L(`안에서도 다 열려요 · ${mmS(dl)}mm 남아요`, `opens fully in place · ${mmS(dl)} mm to spare`), lv(dl)); if (dl < dc && dc >= 0) mark(dl, new V3(E.c, lid.max.y, Math.max(zb, lid.min.z) + 0.02), null, dl < 0 ? `뚜껑이 ${mmS(-dl)}mm 걸려요` : `열린 뚜껑~${what} ${mmS(dl)}mm`, dl < 0 ? `lid short by ${mmS(-dl)} mm` : `open lid ${mmS(dl)} mm clear`); }
    const dd = zb - (dr.zb + KIT.hose / 2); add(L('안쪽 깊이', 'Depth'), dd < 0 ? L(`뒤쪽 배수 호스에 ${mmS(-dd)}mm 걸려요`, `${mmS(-dd)} mm into the drain hose at the back`) : L(`문 안쪽 45mm에 두면 뒤 배관까지 ${mmS(dd)}mm`, `45 mm in from the doors, ${mmS(dd)} mm to the pipes behind`), lv(dd, 0.02));
  }
  if (K.gap) { const g = K.gap[1] - K.gap[0], d = (g - E.w) / 2, nm = K.k === 'util' ? L('세탁기~벽 틈', 'washer to wall') : L('하부장~냉장고 틈', 'cabinet to fridge'), y = Math.min(yT, 0.3);
    add(L('틈새 폭', 'Gap'), d < 0 ? L(`${nm} ${mmS(g)}mm보다 ${mmS(-2 * d)}mm 넓어요`, `${mmS(-2 * d)} mm wider than the ${mmS(g)} mm ${nm}`) : L(`${nm} ${mmS(g)}mm · 양옆 ${mmS(d)}mm`, `${nm} ${mmS(g)} mm · ${mmS(d)} mm each side`), d < 0 ? 'bad' : d < 0.01 ? 'warn' : 'good');
    const lvG = d < 0 ? 'bad' : d < 0.01 ? 'warn' : 'good'; kitDimLine(new V3(K.gap[0], y, 0.01), new V3(x0, y, 0.01), lvG, 0.04); kitDimLine(new V3(x1, y, 0.01), new V3(K.gap[1], y, 0.01), lvG, 0.04);
    mark(d - 0.5, new V3(x1 + d / 2, y, 0.01), 'h', `양옆 ${mmS(d)}mm`, `${mmS(d)} mm each side`); }
  if (K.k === 'end') add(L('하부장 옆', 'Beside the run'), L(`하부장에서 ${mmS(kitSide())}mm · 윗면이 조리대보다 ${yT > K.h ? `${mmS(yT - K.h)}mm 높아요` : `${mmS(K.h - yT)}mm 낮아요`}`, `${mmS(kitSide())} mm from the cabinets · the top ${mmS(Math.abs(yT - K.h))} mm ${yT > K.h ? 'over' : 'under'} the worktop`), 'info');
  if (['end', 'gap', 'util'].includes(K.k)) { const fz = K.k === 'util' ? K.zW + KIT.wa.d : K.zF + KIT.over, d = fz - product.position.z; add(L('앞면', 'Front'), Math.abs(d) < 0.005 ? L(`${K.k === 'util' ? '세탁기' : '하부장'} 앞면과 나란해요`, `flush with the ${K.k === 'util' ? 'washer' : 'cabinets'}`) : d > 0 ? L(`${K.k === 'util' ? '세탁기' : '하부장'}보다 ${mmS(d)}mm 들어가 있어요`, `${mmS(d)} mm back from the ${K.k === 'util' ? 'washer' : 'cabinets'}`) : L(`${K.k === 'util' ? '세탁기' : '하부장'}보다 ${mmS(-d)}mm 나와 있어요`, `${mmS(-d)} mm proud of the ${K.k === 'util' ? 'washer' : 'cabinets'}`), 'info'); }
  { const el = out.land && K.k !== 'built' ? out.land.elY : null; if (el) { const d = yT - el, nm = inner ? L('투입구', 'Opening') : L('윗면', 'Top'), lvl = d > 0.05 ? 'warn' : d < -0.35 ? 'warn' : 'good'; // put in from above: between about the elbow and a hand's length under it, no bending and no lifting
    add(nm, L(`바닥에서 ${mmS(yT)}mm · 팔꿈치(${mmS(el)}mm)보다 ${d > 0 ? `${mmS(d)}mm 높아 팔을 들어 넣어요` : `${mmS(-d)}mm 낮아${d < -0.35 ? ' 허리를 숙여요' : '요'}`}`, `${mmS(yT)} mm off the floor · ${mmS(Math.abs(d))} mm ${d > 0 ? 'over the elbow: arms raised' : `under the elbow${d < -0.35 ? ': bending down' : ''}`}`), lvl); } }
  if (lid && anim.open < 0.5) kitGhost(lid);
  if (best) { const lvl = best.b === 'h' ? lv(best.d + 0.5, 0.01) : lv(best.d), a = best.a; if (!best.b) { const b = a.clone(); b.y += best.d || 0.001; kitDimLine(a, b, lvl); KIT_TAG = { t: L(best.ko, best.en), lvl, at: a.clone().add(new V3(0, best.d / 2, 0)) }; } else KIT_TAG = { t: L(best.ko, best.en), lvl, at: a }; }
  kitOvChecks(K, add, y0);
}
/* ---------- other products' sizes, outlined over this one: each W × D × H, fronts in line and centred, standing where it stands ---------- */
const OV_EX_EN = 'Minix The Plender PRO MNFD-120G 195×422×341\nMinix The Plender MAX MNFD-200G 195×422×341\nMinix The Plender mini MNFD-300G 170×365×290\nBluevent FG-AWM240 320×450×384\nCuckoo CFD-C151MONW 300×450×530\nLincle RC-GT500 315×348×522\nXi Final Kitchen 260×450×504\nCarrier KFCS-B010GMTW 320×390×420';
const OV_EX = '미닉스 더플렌더 PRO MNFD-120G 195×422×341\n미닉스 더플렌더 MAX MNFD-200G 195×422×341\n미닉스 더플렌더 mini MNFD-300G 170×365×290\n블루벤트 FG-AWM240 320×450×384\n쿠쿠 CFD-C151MONW 300×450×530\n린클 RC-GT500 315×348×522\n자이 파이널키친 260×450×504\n캐리어 KFCS-B010GMTW 320×390×420';
/* examples by product: real models' published outer sizes (W×D×H mm); a product with none shows no example button */
const OV_EXS = { robotS: ['로보락 S8 MaxV Ultra 409×419×470\n로보락 S8 Pro Ultra 424×510×450', 'Roborock S8 MaxV Ultra 409×419×470\nRoborock S8 Pro Ultra 424×510×450'], fwaste: [OV_EX, OV_EX_EN], fridge: ["삼성 BESPOKE 4도어 875L RF85DB90B1 912×930×1853\nLG 디오스 오브제 4도어 870L T873MEE111 914×918×1787\nLG 디오스 오브제 양문형 832L S834MGW1D 913×913×1790\n삼성 양문형 846L RS84B5061B4 912×915×1780", "Samsung BESPOKE 4-door 875L RF85DB90B1 912×930×1853\nLG DIOS Objet 4-door 870L T873MEE111 914×918×1787\nLG DIOS Objet side-by-side 832L S834MGW1D 913×913×1790\nSamsung side-by-side 846L RS84B5061B4 912×915×1780"], washer: ["삼성 BESPOKE AI 세탁기 25kg WF80F25BDT 686×875×984\n삼성 BESPOKE 그랑데 AI 24kg WF24B9600KV 686×850×984\nLG 트롬 오브제 25kg FX25VSQ 700×830×990\nLG 트롬 24kg F24WDWP 700×830×990\n삼성 BESPOKE 그랑데 건조기 20kg DV20B8710BE 686×872×984\nLG 트롬 오브제 건조기 20kg RD20KSQ 700×820×990", "Samsung BESPOKE AI washer 25kg WF80F25BDT 686×875×984\nSamsung BESPOKE Grande AI 24kg WF24B9600KV 686×850×984\nLG TROMM Objet 25kg FX25VSQ 700×830×990\nLG TROMM 24kg F24WDWP 700×830×990\nSamsung BESPOKE Grande dryer 20kg DV20B8710BE 686×872×984\nLG TROMM Objet dryer 20kg RD20KSQ 700×820×990"], dishwasher: ["LG 디오스 오브제 식기세척기 14인용 DUE6GLH 598×567×815\n삼성 BESPOKE 식기세척기 키친핏 14인용 DW60BB815UTET 595×572×815", "LG DIOS Objet dishwasher 14-place DUE6GLH 598×567×815\nSamsung BESPOKE dishwasher Kitchen Fit 14-place DW60BB815UTET 595×572×815"], microwave: ["삼성 전자레인지 23L MS23T5018 489×363×275\nLG 전자레인지 23L MW23WD 476×369×272\nLG 네오셰프 23L MS2336GIB 476×357×272\n쿠쿠 전자레인지 20L CMW-A201DW 440×341×258\n쿠쿠 전자레인지 20L CMW-N2010EW 455×335×265", "Samsung microwave 23L MS23T5018 489×363×275\nLG microwave 23L MW23WD 476×369×272\nLG NeoChef 23L MS2336GIB 476×357×272\nCuckoo microwave 20L CMW-A201DW 440×341×258\nCuckoo microwave 20L CMW-N2010EW 455×335×265"], airpurifier: ["LG 퓨리케어 360° 알파 AS351NNFA 377×377×1100\nLG 퓨리케어 360° 알파UP AS204NS3A 347×347×612\n코웨이 노블 AP-1521B 320×320×757\n코웨이 노블2 AP-1623M 320×320×805\n다이슨 퓨리파이어 쿨 TP07 220×220×1050", "LG PuriCare 360° Alpha AS351NNFA 377×377×1100\nLG PuriCare 360° Alpha UP AS204NS3A 347×347×612\nCoway Noble AP-1521B 320×320×757\nCoway Noble 2 AP-1623M 320×320×805\nDyson Purifier Cool TP07 220×220×1050"], standac: ["삼성 비스포크 무풍 갤러리 19평 (2023) 415×309×1910\n삼성 비스포크 무풍 갤러리 20평 (2023) 492×307×1910\nLG 휘센 타워 FQ20SCNWH1 380×295×1915\nLG 휘센 FQ17SBDWC1M 390×332×1870\nLG 휘센 FQ20VAWWA1 350×300×1820", "Samsung BESPOKE WindFree Gallery 19-pyeong (2023) 415×309×1910\nSamsung BESPOKE WindFree Gallery 20-pyeong (2023) 492×307×1910\nLG WHISEN Tower FQ20SCNWH1 380×295×1915\nLG WHISEN FQ17SBDWC1M 390×332×1870\nLG WHISEN FQ20VAWWA1 350×300×1820"], styler: ["LG 스타일러 3벌 S3CMC 445×585×1850\nLG 스타일러 오브제 5벌 SC5MSR41 600×620×1965\n삼성 에어드레서 일반용량 DF60A8500TG 445×632×1850\n삼성 비스포크 에어드레서 대용량 (2023) 595×595×1960", "LG Styler 3-hanger S3CMC 445×585×1850\nLG Styler Objet 5-hanger SC5MSR41 600×620×1965\nSamsung AirDresser standard DF60A8500TG 445×632×1850\nSamsung BESPOKE AirDresser large (2023) 595×595×1960"], projector: ["삼성 더 프리스타일 2세대 SP-LFF3CLA 102×95×173\nLG 시네빔 Q HU710PB (손잡이 포함) 108×137×135\nLG 시네빔 PF610P 225×192×69\n엡손 EpiqVision Mini EF-21 197×191×111\nXGIMI Horizon S Pro 273×174×234", "Samsung The Freestyle 2nd Gen SP-LFF3CLA 102×95×173\nLG CineBeam Q HU710PB (with handle) 108×137×135\nLG CineBeam PF610P 225×192×69\nEpson EpiqVision Mini EF-21 197×191×111\nXGIMI Horizon S Pro 273×174×234"], aispeaker: ["구글 네스트 미니 98×98×42\n구글 네스트 오디오 124×78×175\n아마존 에코 닷 5세대 100×100×89\n아마존 에코 4세대 144×144×133\n애플 홈팟 미니 98×98×84\n애플 홈팟 2세대 142×142×168", "Google Nest Mini 98×98×42\nGoogle Nest Audio 124×78×175\nAmazon Echo Dot 5th Gen 100×100×89\nAmazon Echo 4th Gen 144×144×133\nApple HomePod mini 98×98×84\nApple HomePod 2nd gen 142×142×168"], office: ["허먼밀러 에어론 B (최대) 772×719×1045\n스틸케이스 립 V2 680×620×1000\n허먼밀러 엠바디 (최대) 749×737×1143\n시디즈 T50 (최대) 678×564×1062\n시디즈 T80 734×556×1318", "Herman Miller Aeron size B (max) 772×719×1045\nSteelcase Leap V2 680×620×1000\nHerman Miller Embody (max) 749×737×1143\nSIDIZ T50 (max) 678×564×1062\nSIDIZ T80 734×556×1318"], stool: ["이케아 FRANKLIN 74cm 520×440×1030\n이케아 FRANKLIN 63cm 500×440×950\n이케아 INGOLF 74cm 400×460×1020\nHAY About A Stool AAS32 하이 500×430×850\n무토 너드 바 스툴 75cm 450×460×890", "IKEA FRANKLIN 74 cm 520×440×1030\nIKEA FRANKLIN 63 cm 500×440×950\nIKEA INGOLF 74 cm 400×460×1020\nHAY About A Stool AAS32 High 500×430×850\nMuuto Nerd bar stool 75 cm 450×460×890"], tv65: ["삼성 Neo QLED 65\" QN90D 1446×27×829\nLG OLED evo 65\" C4 1441×45×826", "Samsung Neo QLED 65\" QN90D 1446×27×829\nLG OLED evo 65\" C4 1441×45×826"], mon27: ["델 울트라샤프 U2724D (최저) 612×192×386\nLG 울트라기어 27GR83Q (최저) 614×254×468\n삼성 오디세이 G7 27\" G70D 613×264×553\n삼성 오디세이 OLED G6 27\" G60SD 612×264×554", "Dell UltraSharp U2724D (lowest) 612×192×386\nLG UltraGear 27GR83Q (lowest) 614×254×468\nSamsung Odyssey G7 27\" G70D 613×264×553\nSamsung Odyssey OLED G6 27\" G60SD 612×264×554"] }; // from the makers' and big retailers' spec pages (Dec 2026); washers list their dryers too
/* more real sizes (published W×D×H, mm), shared by every size of a kind */
const OV_PHONE = ['아이폰 15 71.6×7.8×147.6\n아이폰 15 Pro Max 76.7×8.3×159.9\n갤럭시 S24 70.6×7.6×147\n갤럭시 S24 울트라 79×8.6×162.3', 'iPhone 15 71.6×7.8×147.6\niPhone 15 Pro Max 76.7×8.3×159.9\nGalaxy S24 70.6×7.6×147\nGalaxy S24 Ultra 79×8.6×162.3'];
const OV_LAPTOP = ['맥북 에어 13 (M2) 304.1×215×11.3\n맥북 프로 14 (M3) 312.6×221.2×15.5\n맥북 에어 15 340.4×237.6×11.5', 'MacBook Air 13 (M2) 304.1×215×11.3\nMacBook Pro 14 (M3) 312.6×221.2×15.5\nMacBook Air 15 340.4×237.6×11.5'];
const OV_TABLET = ['아이패드 미니 (6세대) 134.8×6.3×195.4\n아이패드 에어 11 (M2) 178.5×6.1×247.6\n아이패드 프로 13 (M4) 215.5×5.1×281.6', 'iPad mini (6th gen) 134.8×6.3×195.4\niPad Air 11 (M2) 178.5×6.1×247.6\niPad Pro 13 (M4) 215.5×5.1×281.6'];
const OV_CONSOLE = ['닌텐도 스위치 OLED 242×13.9×102\n닌텐도 스위치 라이트 208×13.9×91.1\n스팀 덱 OLED 298×49×117', 'Nintendo Switch OLED 242×13.9×102\nNintendo Switch Lite 208×13.9×91.1\nSteam Deck OLED 298×49×117'];
const OV_WATCH = ['애플워치 시리즈 9 45mm 38×10.7×45\n애플워치 시리즈 9 41mm 35×10.7×41\n갤럭시 워치6 44mm 44.4×9×42.8', 'Apple Watch Series 9 45mm 38×10.7×45\nApple Watch Series 9 41mm 35×10.7×41\nGalaxy Watch6 44mm 44.4×9×42.8'];
const OV_BUDS = ['에어팟 프로 (2세대) 케이스 60.6×21.7×45.2\n에어팟 4 케이스 50.1×21.2×46.2', 'AirPods Pro (2nd gen) case 60.6×21.7×45.2\nAirPods 4 case 50.1×21.2×46.2'];
const OV_MOUSE = ['로지텍 MX Master 3S 84.3×124.9×51\n로지텍 MX Vertical 79×120×78.5\n로지텍 G Pro X Superlight 63.5×125×40', 'Logitech MX Master 3S 84.3×124.9×51\nLogitech MX Vertical 79×120×78.5\nLogitech G Pro X Superlight 63.5×125×40'];
const OV_KEYS = ['애플 매직 키보드 (숫자 키패드) 418.7×114.9×10.9\n애플 매직 키보드 278.6×114.9×10.9\n로지텍 MX Keys S 430.2×131.6×20.5', 'Apple Magic Keyboard with numeric keypad 418.7×114.9×10.9\nApple Magic Keyboard 278.6×114.9×10.9\nLogitech MX Keys S 430.2×131.6×20.5'];
Object.assign(OV_EXS, { gameswitch: OV_CONSOLE, gameboy: OV_CONSOLE, watchA: OV_WATCH, watchSq: OV_WATCH, watchR: OV_WATCH, airpods: OV_BUDS, airpodsR: OV_BUDS, mouseG: OV_MOUSE, mouseV: OV_MOUSE, keyboard: OV_KEYS, keyboardTkl: OV_KEYS,
  card: ['한국 명함 90×0.3×50\n신용카드 (ISO/IEC 7810 ID-1) 85.6×0.8×54\n미국 명함 88.9×0.3×50.8', 'Korean business card 90×0.3×50\nCredit card (ISO/IEC 7810 ID-1) 85.6×0.8×54\nUS business card 88.9×0.3×50.8'] });
Object.assign(OV_EXS, { phonemini: OV_PHONE, phone: OV_PHONE, galaxy: OV_PHONE, macbook: OV_LAPTOP, macbook15: OV_LAPTOP, macbook17: OV_LAPTOP, ipadmini: OV_TABLET, ipadair: OV_TABLET, ipad13: OV_TABLET,
  luggage: ['리모와 에센셜 캐빈 390×230×550\n리모와 에센셜 체크인 L 510×265×775\nIATA 기내 반입 권장 한도 450×250×560', 'Rimowa Essential Cabin 390×230×550\nRimowa Essential Check-In L 510×265×775\nIATA cabin bag guideline 450×250×560'],
  ricecooker: ['쿠쿠 CRP-DHSR0609F (6인용) 378×266×256\n쿠쿠 CRP-ST0609F (6인용) 354×261×265', 'Cuckoo CRP-DHSR0609F (6 cup) 378×266×256\nCuckoo CRP-ST0609F (6 cup) 354×261×265'],
  bed: ['싱글 매트리스 1000×2000×250\n슈퍼싱글 매트리스 1100×2000×250\n퀸 매트리스 1500×2000×250\n킹 매트리스 1600×2000×250', 'Single mattress (KR) 1000×2000×250\nSuper single mattress (KR) 1100×2000×250\nQueen mattress (KR) 1500×2000×250\nKing mattress (KR) 1600×2000×250'] });
const ovSlot = () => (S.source === 'box' ? S.look || S.pkey : 'model') || '_';
const ovEx = () => (S.source === 'box' && OV_EXS[S.pkey]) || OV_EXS[ovSlot()] || null; // a size of its own (65" TVs), else its kind
const ovStash = () => { S.ovBy = { ...(S.ovBy || {}), [ovSlot()]: { t: S.ovText || '', off: S.ovOff || [], avg: S.ovAvg, hide: !!S.ovHide } }; }; // leaving a product: keep its outlines with it
const ovLoad = () => { const v = (S.ovBy || {})[ovSlot()]; S.ovText = v ? v.t : ''; S.ovOff = v ? v.off : []; S.ovAvg = v ? v.avg : true; S.ovHide = v ? v.hide : false; };
const OV_COL = [0x3b82c4, 0x8a5cc2, 0x2f9e8f, 0xc2603b, 0x6b8e23, 0xb8860b, 0xc2417a, 0x4f6d8f, 0x8f6b4f, 0x5c8a5c];
function ovParse(txt) {
  const out = [];
  for (const raw of String(txt || '').split(/\n/)) { const ln = raw.trim(); if (!ln) continue;
    const m = ln.match(/^(.*?)[\s:,]*(\d+(?:\.\d+)?)\s*(?:mm)?\s*[x×X*,\s]\s*(\d+(?:\.\d+)?)\s*(?:mm)?\s*[x×X*,\s]\s*(\d+(?:\.\d+)?)\s*(?:mm)?\s*$/);
    if (!m) continue; const [w, d, h] = [m[2], m[3], m[4]].map((v) => Math.round(+v)); if (!(w > 0 && d > 0 && h > 0) || Math.max(w, d, h) > 5000) continue;
    out.push({ n: (m[1] || '').trim() || `#${out.length + 1}`, w, d, h }); if (out.length >= 30) break; }
  return out;
}
const ovEsc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ovList = () => ovParse(S.ovText);
const ovKey = (u) => `${u.n}|${u.w}|${u.d}|${u.h}`;
const ovIsOn = (u) => !(S.ovOff || []).includes(ovKey(u));
const ovShown = () => ovList().filter(ovIsOn); // the ones switched off in the list are not drawn, checked or averaged
const ovAvg = (l) => (l.length ? { n: L('평균', 'Average'), w: Math.round(l.reduce((s, u) => s + u.w, 0) / l.length), d: Math.round(l.reduce((s, u) => s + u.d, 0) / l.length), h: Math.round(l.reduce((s, u) => s + u.h, 0) / l.length) } : null);
const ovGroup = new THREE.Group(); scene.add(ovGroup);
function ovBuild() {
  for (const c of [...ovGroup.children]) { ovGroup.remove(c); c.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
  const all = ovList(), l = all.filter(ovIsOn); ovGroup.visible = !!l.length && !S.ovHide && !carried(); if (!ovGroup.visible) return;
  const E = rowExt(), y0 = product.position.y, zf = product.position.z, put = (u, col, avg) => { const w = u.w / 1000, d = u.d / 1000, h = u.h / 1000;
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: avg ? 1 : 0.85, depthTest: !avg })); e.position.copy(isFurniture() ? new V3(product.position.x, y0 + h / 2, zf) : new V3(E.c, y0 + h / 2, zf - d / 2)); // furniture stands centred on its place; the rest line up at the front if (avg) e.renderOrder = 9; ovGroup.add(e);
    if (avg) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.1, depthWrite: false })); f.position.copy(e.position); ovGroup.add(f); } };
  all.forEach((u, i) => { if (ovIsOn(u)) put(u, OV_COL[i % OV_COL.length], false); }); // each keeps its colour in the list
  if (S.ovAvg !== false) put(ovAvg(l), 0xe0561a, true);
}
function kitOvChecks(K, add, y0) { // how many of the outlined sizes would fit where this one is
  const l = ovShown(); if (!l.length || S.ovHide) return; let room = null, why = '';
  if (K.k === 'top' || K.k === 'gap') room = { h: K.up - y0 }; if (K.k === 'under') { room = { h: (K.roomTop ?? kitBowl(K).y) - y0, w: K.open.x1 - K.open.x0 - 2 * KIT.door }; }
  if (K.gap) room = { ...(room || {}), w: K.gap[1] - K.gap[0] };
  if (!room) return;
  const fit = (u) => (room.h == null || u.h / 1000 <= room.h) && (room.w == null || u.w / 1000 <= room.w), n = l.filter(fit).length, bad = l.filter((u) => !fit(u)).map((u) => u.n);
  why = [room.h != null ? L(`높이 ${mmS(room.h)}mm`, `${mmS(room.h)} mm high`) : '', room.w != null ? L(`폭 ${mmS(room.w)}mm`, `${mmS(room.w)} mm wide`) : ''].filter(Boolean).join(' · ');
  add(L('겹친 크기', 'Outlined sizes'), L(`${l.length}개 중 ${n}개 들어가요 (${why})${bad.length ? ` · 안 들어가는 것: ${bad.slice(0, 4).join(', ')}${bad.length > 4 ? ` 외 ${bad.length - 4}개` : ''}` : ''}`, `${n} of ${l.length} fit (${why})${bad.length ? ` · not: ${bad.slice(0, 4).join(', ')}${bad.length > 4 ? ` +${bad.length - 4}` : ''}` : ''}`), n === l.length ? 'good' : n ? 'warn' : 'bad');
}
