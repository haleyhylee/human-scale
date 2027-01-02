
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
  const hr = 0.007, hz = -D - hr * 0.7, lid = new THREE.Group(); lid.position.set(0, bh, hz); group.add(lid); const lo = cz - hz;
  backHinges(own, meshIn(lid), lid.position, { xs: [-W * 0.27, W * 0.27], len: 0.05, r: hr, y: bh, z: hz, zb: -D, zl: -D, hb: 0.03, hl: Math.min(0.028, lh * 0.45), in: 0.003, m: dark }); // two hinges across its back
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
  const own = meshIn(group), V2 = THREE.Vector2, lt = Math.min(0.024, H * 0.075), bh = H - lt, t = 0.005, rr = Math.min(W * 0.42, 0.075);
  const dark = new THREE.MeshStandardMaterial({ color: 0x1f2022, roughness: 0.7, side: THREE.DoubleSide }), grey = new THREE.MeshStandardMaterial({ color: 0x8c8f93, roughness: 0.5 }), steelM = new THREE.MeshStandardMaterial({ color: 0xdfe2e5, metalness: 0.45, roughness: 0.3 });
  const shape = (w, d, r) => roundRect(w, d, r), ext = (sh, h, y, m, zoff = 0) => own(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 16 }).applyMatrix4(ON_DECK).translate(0, y, zoff), m);
  const hd = D * 0.5, dz = -D + hd; // the back half: the filter and the heater under a closed top; the bucket in the front half
  { const o = shape(W, D, rr); o.holes.push(new THREE.Path(shape(W - 2 * t, D - 2 * t, rr - t).getPoints(16).map((p) => new V2(p.x, p.y + t)))); ext(o, bh, 0, mats.foam); } // the walls
  ext(shape(W - 0.004, D - 0.004, rr - 0.002), 0.008, 0, mats.foam, -0.002); // the floor
  ext(shape(W - 0.02, D - 0.02, Math.max(rr - 0.012, 0.004)), 0.006, -0.0005, dark, -0.01); // a dark foot under it, set in
  const br = Math.min(W / 2 - 0.022, (D - hd) * 0.42), bz = (dz + 0) / 2 - 0.005, deck = bh - 0.03; // the bucket: round, in the open front part
  { const dsh = new THREE.Shape(shape(W - 2 * t, D - hd - t, rr - t).getPoints(16).map((p) => new V2(p.x, p.y + t))), hole = new THREE.Path(); hole.absarc(0, -bz, br + 0.004, 0, Math.PI * 2, true); dsh.holes.push(hole); own(new THREE.ExtrudeGeometry(dsh, { depth: 0.006, bevelEnabled: false, curveSegments: 24 }).applyMatrix4(ON_DECK).translate(0, deck - 0.006, 0), grey); } // the deck round the bucket
  const by = deck - Math.min(0.2, bh * 0.62); own(lathe([[0, by], [br - 0.006, by], [br, by + 0.008], [br, deck + 0.004], [br - 0.004, deck + 0.004], [br - 0.004, by + 0.012], [0, by + 0.004]], 48).translate(0, 0, bz), dark); // the bucket
  own(new BoxG(br * 1.5, 0.008, 0.016).translate(0, by + 0.012, bz), steelM); own(new THREE.CylinderGeometry(0.012, 0.012, 0.016, 20).translate(0, by + 0.014, bz), steelM); // the blade bar on its spindle
  own(new RoundedBoxGeometry(br * 1.1, 0.03, 0.02, 2, 0.004).translate(0, deck + 0.012, bz - br - 0.002), grey); for (let i = 0; i < 7; i++) own(new BoxG(0.003, 0.018, 0.022).translate((i - 3) * br * 0.14, deck + 0.012, bz - br - 0.002), dark); // the comb at the bucket's back edge
  const hy = H; { const fb = new THREE.Shape(shape(W - 2 * t, hd - t, Math.max(rr - t, 0.004)).getPoints(16).map((p) => new V2(p.x, p.y + t))); own(new THREE.ExtrudeGeometry(fb, { depth: bh, bevelEnabled: false, curveSegments: 16 }).applyMatrix4(ON_DECK).translate(0, 0, -(D - hd)), mats.foam); } // the filter and heater block, level with the rim
  for (let i = 0; i < 9; i++) own(new BoxG(W * 0.5, 0.002, 0.004).translate(0, bh + 0.0005, -D + hd * 0.18 + i * hd * 0.07), dark); // its vent grille, seen with the lid up
  { const dy = bh - Math.min(0.06, H * 0.16); own(new THREE.TorusGeometry(0.012, 0.0018, 8, 36).translate(-W * 0.2, dy, 0.0006), new THREE.MeshStandardMaterial({ color: 0xbfc2c6, metalness: 0.6, roughness: 0.3 })); own(new THREE.CircleGeometry(0.01, 28).translate(-W * 0.2, dy, 0.0004), mats.foam); } // the round button on the front
  const hr = 0.006, hz = -D - hr * 0.7, lid = new THREE.Group(); lid.position.set(0, bh, hz); group.add(lid); const ml = meshIn(lid); backHinges(own, ml, lid.position, { xs: [0], len: W * 0.36, r: hr, y: bh, z: hz, zb: -D, zl: -D, hb: 0.022, hl: lt * 0.7, in: 0.004, m: grey, n: 7 }); // one lid over the whole top, hinged at the back: nothing on it
  ml(new THREE.ExtrudeGeometry(shape(W, D - 0.002, rr), { depth: lt, bevelEnabled: false, curveSegments: 16 }).applyMatrix4(ON_DECK).translate(0, hy - bh - lt, -hz), mats.foam);
  group.userData.door = { g: lid, max: deg(95), axis: 'x', sign: -1, hinge: new V3(0, bh, hz), auto: true };
  group.userData.ctrlPt = new V3(0, H + 0.002, bz);
}

/* ---------- the kitchen round the product (and a utility room): base cabinets under a worktop, wall cabinets over it, a sink and a hob, a
   fridge or a washer with a dryer on it. The product on the worktop, in the cabinet under the sink, at the end of the run, in the gap by the
   fridge, or between the washer and the wall. Sizes after Korean fitted kitchens: the worktop 850 high (set with the counter height) and
   600 deep on a 100 mm plinth, wall cabinets 350 deep from 600 over the worktop. Everything here in metres, the product's front at z 0 ---------- */
const KIT = { top: 0.03, deep: 0.6, over: 0.02, get toe() { return toeH(); }, get toeIn() { return toeIn(); }, upD: 0.35, upH: 0.72, sinkW: 0.8, hobW: 0.6, bowl: 0.2, bowlW: 0.62, bowlD: 0.42, door: 0.018, drop: 0.11, hose: 0.09, fr: { w: 0.91, d: 0.72, h: 1.85 }, wa: { w: 0.6, d: 0.66, h: 0.85 } };
const KIT_SLOTS = [['top', '조리대 위', 'On worktop'], ['under', '싱크대 아래', 'Under sink'], ['end', '하부장 옆', 'End of run'], ['gap', '냉장고 틈새', 'Fridge gap'], ['util', '다용도실', 'Utility room'], ['built', '빌트인 칸', 'Built-in']];
const BUILT_IN = new Set(['dishwasher', 'oven']); // made to slot into a base cabinet run, under the worktop
const builtIn = () => S.source === 'box' && BUILT_IN.has(S.pkey);
const kitPlace = (k) => (k === 'top' ? 'counter' : 'floor');
const KIT_NO = ['bdry', 'mower', 'dryrack', 'balcony', 'stepmill', 'hover', 'bscale', 'rail', 'shampoo', 'massage', 'salon', 'swimring', 'treadmill', 'stairs', 'squeegee', 'stickvac', 'broom', 'shovel', 'mop', 'recycle', 'foodrfid', 'binchute', 'kick', 'robotst', 'tub', 'display', 'dispwall', 'vanity', 'rollator', 'foldchair', 'styler', 'mbed', 'campchair', 'bed', 'tent', 'loft', 'sunbed', 'patio', 'showerbooth', 'phonebooth', 'pingpong', 'tennis', 'hoop', 'goal', 'locker', 'cart', 'shoptrolley', 'stroller', 'wheelchair', 'scooter', 'bike']; // room-sized or rolling things: no kitchen run round them
const KIT_FIT = new Set(['coffee', 'purifier', 'fridge', 'bin', 'fam:aispeaker', 'pump', 'tray', 'fam:plant']); // beyond the kitchen and tableware (and the plain forms): what belongs in a kitchen run
const kitFits = () => { if (S.source !== 'box' || !S.pkey || !PRESETS[S.pkey]) return true; const gi = groupOf(S.pkey), gn = gi >= 0 ? PRESET_GROUPS[gi][0][1] : ''; if (['Kitchen', 'Tableware', 'Objects'].includes(gn)) return true; const f = Object.keys(FAMILIES).find((n) => FAMILIES[n].sizes.some((x) => x[0] === S.pkey)); return KIT_FIT.has(S.pkey) || (!!f && KIT_FIT.has(`fam:${f}`)); }; // a phone, a hair dryer or a helmet gets no kitchen round it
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
  if (toe > 0.0005) box(g, r.x1 - r.x0, toe, zF - KIT.toeIn - zW, (r.x0 + r.x1) / 2, toe / 2, (zW + zF - KIT.toeIn) / 2, M.dark); // the plinth, set in
  if (K.slot && segs.length === 2) { const o = K.slot, t = KIT.door, yb = product.position.y; // the built-in slot: its sides, and under an oven a drawer front down to the plinth
    for (const x of [o.x0 + t / 2, o.x1 - t / 2]) box(g, t, cTop - toe, dz, x, (toe + cTop) / 2, zW + dz / 2, mats.surface);
    if (yb - toe > 0.04) { box(g, o.x1 - o.x0 - 0.003, yb - toe - 0.006, KIT.door, (o.x0 + o.x1) / 2, toe + (yb - toe - 0.006) / 2, zF - KIT.door / 2, mats.surface); box(g, 0.2, 0.012, 0.016, (o.x0 + o.x1) / 2, yb - 0.03, zF + 0.008, steel); } }
  if (K.open && segs.length === 2) { // the sink cabinet, its doors open: the sides, floor and back in the cabinets' color, the space between empty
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
  const s = b.getSize(new V3()), c = b.getCenter(new V3()), e = new THREE.LineSegments(new THREE.EdgesGeometry(new BoxG(s.x, s.y, s.z)), new THREE.LineDashedMaterial({ color: 0x7a7d82, dashSize: 0.012, gapSize: 0.008, transparent: true, opacity: 0.9 }));
  e.computeLineDistances(); e.position.copy(c); kitMark.add(e);
}
function kitClear() { for (const c of [...kitMark.children]) { kitMark.remove(c); c.geometry.dispose(); c.material.dispose(); } KIT_TAG = null; }
const mmS = (m) => `${Math.round(m * 1000)}`;
function kitChecks(out) {
  kitClear();
  const K = kitLay(); if (!K || !out) return;
  const add = (k, v, level) => { out.checks.push({ k, v, level }); if (RANK[level] > RANK[out.verdict]) out.verdict = level; };
  const E = rowExt(), y0 = product.position.y, x0 = E.c - E.w / 2, x1 = E.c + E.w / 2, zb = product.position.z - E.d, yT = y0 + E.h, lid = lidOpenBox(), inner = S.source === 'box' && binLike();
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
const OV_EXS = { cupnS: ["작은컵 (신라면 컵 65g급) 윗지름 98–102 · 밑지름 68–72 · 높이 108–112 (용기 업계 일반 범위, 공식 도면 없음)", "Small cup (Shin Ramyun cup 65 g class) top 98–102 · foot 68–72 · height 108–112 (packaging trade range, no official drawing)"], cupnL: ["1000cc 라면컵 (파워팩) 윗지름 145 · 밑지름 112 · 높이 109\n큰컵 (110g급) 윗지름 140–145 · 높이 108–115 (용기 업계 일반 범위)", "1000 cc ramen cup (Power-Pack) top 145 · foot 112 · height 109\nLarge cup (110 g class) top 140–145 · height 108–115 (packaging trade range)"], binchute: ["Logiwaste 옥외 투입구 C형 DN400 560×560×1470\nLogiwaste V-40 상부 투입형 720×684×1499", "Logiwaste outdoor inlet type C DN400 560×560×1470\nLogiwaste V-40 top-fed 720×684×1499"], binwall: ["방화 호퍼 도어 (ProTenders) 투입구 450×450 · 외곽 프레임 590×750\n주거용 표준 15×18인치 (380×450) · 전자식 470×480 (WSROC)", "Fire-rated hopper door (ProTenders) opening 450×450 · faceplate 590×750\nResidential standard 15×18 in (380×450) · electronic 470×480 (WSROC)"], syringe1: ["KD Scientific 1cc 외경 6.4 · 전체 94.8 (밀대 끝까지)", "KD Scientific 1cc OD 6.4 · overall 94.8 (plunger in)"], syringe3: ["KD Scientific 3cc 외경 10.8 · 전체 74.9 (밀대 끝까지)", "KD Scientific 3cc OD 10.8 · overall 74.9 (plunger in)"], syringe5: ["KD Scientific 5cc 외경 13.7 · 전체 87 (밀대 끝까지)", "KD Scientific 5cc OD 13.7 · overall 87 (plunger in)"], syringe: ["KD Scientific 10cc 외경 17.3 · 전체 98.5 (밀대 끝까지)", "KD Scientific 10cc OD 17.3 · overall 98.5 (plunger in)"], syringe20: ["KD Scientific 20cc 외경 21.55 · 전체 115.1 (밀대 끝까지)", "KD Scientific 20cc OD 21.55 · overall 115.1 (plunger in)"], syringe50: ["KD Scientific 50cc 외경 30.9 · 전체 150 (밀대 끝까지)", "KD Scientific 50cc OD 30.9 · overall 150 (plunger in)"], ordertab: ["갤럭시 탭 A 10.1 (2019) 245.2×149.4×7.5", "Galaxy Tab A 10.1 (2019) 245.2×149.4×7.5"], ordertab8: ["갤럭시 탭 A 8.0 (2019) 210×124.4×8", "Galaxy Tab A 8.0 (2019) 210×124.4×8"], rdoor: ["Boon Edam Tourniket 3날개 지름 2400 · 캐노피 아래 높이 2200–3600\ndormakaba KTV 3/4 내경 2000–3800 · 통과 높이 최대 4000", "Boon Edam Tourniket 3-wing dia 2400 · height under canopy 2200–3600\ndormakaba KTV 3/4 inside dia 2000–3800 · clear height up to 4000"], tactD: ["홍우비앤티 점자블록 점형·선형 300×300×15 (실내용 15T)", "Hongwoo B&T tactile block, dot & bar, 300×300×15 (indoor 15T)"], tactL: ["홍우비앤티 점자블록 점형·선형 300×300×15 (실내용 15T)", "Hongwoo B&T tactile block, dot & bar, 300×300×15 (indoor 15T)"], tactP: ["홍우비앤티 점자블록 점형·선형 300×300×15 (실내용 15T)", "Hongwoo B&T tactile block, dot & bar, 300×300×15 (indoor 15T)"], robotS: ['로보락 S8 MaxV Ultra 409×419×470\n로보락 S8 Pro Ultra 424×510×450', 'Roborock S8 MaxV Ultra 409×419×470\nRoborock S8 Pro Ultra 424×510×450'], fwaste: [OV_EX, OV_EX_EN], fridge: ["삼성 BESPOKE 4도어 875L RF85DB90B1 912×930×1853\nLG 디오스 오브제 4도어 870L T873MEE111 914×918×1787\nLG 디오스 오브제 양문형 832L S834MGW1D 913×913×1790\n삼성 양문형 846L RS84B5061B4 912×915×1780", "Samsung BESPOKE 4-door 875L RF85DB90B1 912×930×1853\nLG DIOS Objet 4-door 870L T873MEE111 914×918×1787\nLG DIOS Objet side-by-side 832L S834MGW1D 913×913×1790\nSamsung side-by-side 846L RS84B5061B4 912×915×1780"], washer: ["삼성 BESPOKE AI 세탁기 25kg WF80F25BDT 686×875×984\n삼성 BESPOKE 그랑데 AI 24kg WF24B9600KV 686×850×984\nLG 트롬 오브제 25kg FX25VSQ 700×830×990\nLG 트롬 24kg F24WDWP 700×830×990\n삼성 BESPOKE 그랑데 건조기 20kg DV20B8710BE 686×872×984\nLG 트롬 오브제 건조기 20kg RD20KSQ 700×820×990", "Samsung BESPOKE AI washer 25kg WF80F25BDT 686×875×984\nSamsung BESPOKE Grande AI 24kg WF24B9600KV 686×850×984\nLG TROMM Objet 25kg FX25VSQ 700×830×990\nLG TROMM 24kg F24WDWP 700×830×990\nSamsung BESPOKE Grande dryer 20kg DV20B8710BE 686×872×984\nLG TROMM Objet dryer 20kg RD20KSQ 700×820×990"], dishwasher: ["LG 디오스 오브제 식기세척기 14인용 DUE6GLH 598×567×815\n삼성 BESPOKE 식기세척기 키친핏 14인용 DW60BB815UTET 595×572×815", "LG DIOS Objet dishwasher 14-place DUE6GLH 598×567×815\nSamsung BESPOKE dishwasher Kitchen Fit 14-place DW60BB815UTET 595×572×815"], microwave: ["삼성 전자레인지 23L MS23T5018 489×363×275\nLG 전자레인지 23L MW23WD 476×369×272\nLG 네오셰프 23L MS2336GIB 476×357×272\n쿠쿠 전자레인지 20L CMW-A201DW 440×341×258\n쿠쿠 전자레인지 20L CMW-N2010EW 455×335×265", "Samsung microwave 23L MS23T5018 489×363×275\nLG microwave 23L MW23WD 476×369×272\nLG NeoChef 23L MS2336GIB 476×357×272\nCuckoo microwave 20L CMW-A201DW 440×341×258\nCuckoo microwave 20L CMW-N2010EW 455×335×265"], airpurifier: ["LG 퓨리케어 360° 알파 AS351NNFA 377×377×1100\nLG 퓨리케어 360° 알파UP AS204NS3A 347×347×612\n코웨이 노블 AP-1521B 320×320×757\n코웨이 노블2 AP-1623M 320×320×805\n다이슨 퓨리파이어 쿨 TP07 220×220×1050", "LG PuriCare 360° Alpha AS351NNFA 377×377×1100\nLG PuriCare 360° Alpha UP AS204NS3A 347×347×612\nCoway Noble AP-1521B 320×320×757\nCoway Noble 2 AP-1623M 320×320×805\nDyson Purifier Cool TP07 220×220×1050"], standac: ["삼성 비스포크 무풍 갤러리 19평 (2023) 415×309×1910\n삼성 비스포크 무풍 갤러리 20평 (2023) 492×307×1910\nLG 휘센 타워 FQ20SCNWH1 380×295×1915\nLG 휘센 FQ17SBDWC1M 390×332×1870\nLG 휘센 FQ20VAWWA1 350×300×1820", "Samsung BESPOKE WindFree Gallery 19-pyeong (2023) 415×309×1910\nSamsung BESPOKE WindFree Gallery 20-pyeong (2023) 492×307×1910\nLG WHISEN Tower FQ20SCNWH1 380×295×1915\nLG WHISEN FQ17SBDWC1M 390×332×1870\nLG WHISEN FQ20VAWWA1 350×300×1820"], styler: ["LG 스타일러 3벌 S3CMC 445×585×1850\nLG 스타일러 오브제 5벌 SC5MSR41 600×620×1965\n삼성 에어드레서 일반용량 DF60A8500TG 445×632×1850\n삼성 비스포크 에어드레서 대용량 (2023) 595×595×1960", "LG Styler 3-hanger S3CMC 445×585×1850\nLG Styler Objet 5-hanger SC5MSR41 600×620×1965\nSamsung AirDresser standard DF60A8500TG 445×632×1850\nSamsung BESPOKE AirDresser large (2023) 595×595×1960"], projector: ["삼성 더 프리스타일 2세대 SP-LFF3CLA 102×95×173\nLG 시네빔 Q HU710PB (손잡이 포함) 108×137×135\nLG 시네빔 PF610P 225×192×69\n엡손 EpiqVision Mini EF-21 197×191×111\nXGIMI Horizon S Pro 273×174×234", "Samsung The Freestyle 2nd Gen SP-LFF3CLA 102×95×173\nLG CineBeam Q HU710PB (with handle) 108×137×135\nLG CineBeam PF610P 225×192×69\nEpson EpiqVision Mini EF-21 197×191×111\nXGIMI Horizon S Pro 273×174×234"], aispeaker: ["구글 네스트 미니 98×98×42\n구글 네스트 오디오 124×78×175\n아마존 에코 닷 5세대 100×100×89\n아마존 에코 4세대 144×144×133\n애플 홈팟 미니 98×98×84\n애플 홈팟 2세대 142×142×168", "Google Nest Mini 98×98×42\nGoogle Nest Audio 124×78×175\nAmazon Echo Dot 5th Gen 100×100×89\nAmazon Echo 4th Gen 144×144×133\nApple HomePod mini 98×98×84\nApple HomePod 2nd gen 142×142×168"], office: ["허먼밀러 에어론 B (최대) 772×719×1045\n스틸케이스 립 V2 680×620×1000\n허먼밀러 엠바디 (최대) 749×737×1143\n시디즈 T50 (최대) 678×564×1062\n시디즈 T80 734×556×1318", "Herman Miller Aeron size B (max) 772×719×1045\nSteelcase Leap V2 680×620×1000\nHerman Miller Embody (max) 749×737×1143\nSIDIZ T50 (max) 678×564×1062\nSIDIZ T80 734×556×1318"], stool: ["이케아 FRANKLIN 74cm 520×440×1030\n이케아 FRANKLIN 63cm 500×440×950\n이케아 INGOLF 74cm 400×460×1020\nHAY About A Stool AAS32 하이 500×430×850\n무토 너드 바 스툴 75cm 450×460×890", "IKEA FRANKLIN 74 cm 520×440×1030\nIKEA FRANKLIN 63 cm 500×440×950\nIKEA INGOLF 74 cm 400×460×1020\nHAY About A Stool AAS32 High 500×430×850\nMuuto Nerd bar stool 75 cm 450×460×890"], tv65: ["삼성 Neo QLED 65\" QN90D 1446×27×829\nLG OLED evo 65\" C4 1441×45×826", "Samsung Neo QLED 65\" QN90D 1446×27×829\nLG OLED evo 65\" C4 1441×45×826"], mon27: ["델 울트라샤프 U2724D (최저) 612×192×386\nLG 울트라기어 27GR83Q (최저) 614×254×468\n삼성 오디세이 G7 27\" G70D 613×264×553\n삼성 오디세이 OLED G6 27\" G60SD 612×264×554", "Dell UltraSharp U2724D (lowest) 612×192×386\nLG UltraGear 27GR83Q (lowest) 614×254×468\nSamsung Odyssey G7 27\" G70D 613×264×553\nSamsung Odyssey OLED G6 27\" G60SD 612×264×554"] }; // from the makers' and big retailers' spec pages (Dec 2026); washers list their dryers too
Object.assign(OV_EXS, {
  basinQ: ["GSI Sand 38 bowl 380×380×140\nVilleroy & Boch Collaro bowl 380×380×145", "GSI Sand 38 bowl 380×380×140\nVilleroy & Boch Collaro bowl 380×380×145"],
  basinO: ["Oval above-counter bowl 525×300×110", "Oval above-counter bowl 525×300×110"],
  basinR: ["Round above-counter bowl 360×360×120", "Round above-counter bowl 360×360×120"],
  basinH: ["Caroma Caravelle wall basin 550×435×220 (body)", "Caroma Caravelle wall basin 550×435×220 (body)"],
  basinP: ["Duravit DuraStyle 650 with full pedestal 650×480×745\nRoca Carmen with pedestal 650×480×700", "Duravit DuraStyle 650 with full pedestal 650×480×745\nRoca Carmen with pedestal 650×480×700"],
  basinT: ["Vellamo City 500×380×450 (body)\nVitrA Zentrum 450×370×425 (body)", "Vellamo City 500×380×450 (body)\nVitrA Zentrum 450×370×425 (body)"],
  basinV: ["Kobe vanity 1200×550×418 (body)\nLusso Regent vanity 1200×550×462 (body)", "Kobe vanity 1200×550×418 (body)\nLusso Regent vanity 1200×550×462 (body)"],
  jet: ["Airbus A320neo 35800×37570×11760\nBoeing 737-800 35800×39500×12500", "Airbus A320neo 35800×37570×11760\nBoeing 737-800 35800×39500×12500"],
  train: ["KTX-Eum car 3150×26250\nShinkansen E5 end car 3350×26500×3650", "KTX-Eum car 3150×26250\nShinkansen E5 end car 3350×26500×3650"],
  watchR: ["Samsung Galaxy Watch7 44mm 44.4×9.7×44.4", "Samsung Galaxy Watch7 44mm 44.4×9.7×44.4"],
  watchSq: ["Apple Watch Series 10 46mm 39×9.7×46", "Apple Watch Series 10 46mm 39×9.7×46"],
  watchA: ["Hamilton Khaki Field Mechanical 지름 38 × 두께 9.5", "Hamilton Khaki Field Mechanical Ø38 × 9.5 thick"],
  airpodsR: ["Samsung Galaxy Buds2 Pro 케이스 50.1×27.7×50.2", "Samsung Galaxy Buds2 Pro case 50.1×27.7×50.2"],
  airpods: ["AirPods Pro 3 케이스 62.2×21.8×47.2", "AirPods Pro 3 case 62.2×21.8×47.2"],
  stool: ["Artek Stool 60 지름 380 × 높이 440", "Artek Stool 60 Ø380 × 440 high"],
  office: ["Herman Miller Aeron B 719×698~719×933~1045 (좌면 376~579)", "Herman Miller Aeron B 719×698–719×933–1045 (seat 376–579)"],
  dishwasher: ["Bosch 60cm 빌트인 598×550×815", "Bosch 60 cm built-in 598×550×815"],
  microwave: ["Samsung MS23T5018AK (23L) 489×363×275", "Samsung MS23T5018AK (23 L) 489×363×275"],
  standac: ["Samsung 무풍 갤러리 프로 360×290×1930\nLG 휘센 타워I 380×295×1915", "Samsung WindFree Gallery Pro 360×290×1930\nLG Whisen Tower I 380×295×1915"],
  fridge: ["Samsung 4도어 키친핏 RM70F63R2A 912×697×1853", "Samsung 4-door Kitchen Fit RM70F63R2A 912×697×1853"],
  washer: ["Samsung WW11B1944DGBFH (11kg) 600×600×850\n판매 제품 깊이 565~675", "Samsung WW11B1944DGBFH (11 kg) 600×600×850\nFront loaders on sale: 565–675 deep"],
  robotS: ["Roborock S8 MaxV Ultra 도크 409×419×470", "Roborock S8 MaxV Ultra dock 409×419×470"],
  gameswitch: ["Nintendo Switch 239×13.9×102 (컨트롤러 포함)", "Nintendo Switch 239×13.9×102 (controllers attached)"],
  gameboy: ["Nintendo Game Boy 90×32×148", "Nintendo Game Boy 90×32×148"],
  mouseV: ["Logitech Lift 70×108×71", "Logitech Lift 70×108×71"],
  keyboardTkl: ["Logitech G413 TKL SE 355×127×36.3", "Logitech G413 TKL SE 355×127×36.3"],
  keyboard: ["Leopold FC900R 440×140×35\nDucky One 2 445×134×38 (측정값)", "Leopold FC900R 440×140×35\nDucky One 2 445×134×38 (as measured)"],
  tv65: ["LG 올레드 65 (OLED65A2KNA) 1449×45.9×832 (스탠드 제외)", "LG OLED65A2 1449×45.9×832 (without stand)"],
  mon27: ["Dell P2725H 610.7×192.3×384.6~534.6 (스탠드 포함)", "Dell P2725H 610.7×192.3×384.6–534.6 (with stand)"],
  macbook17: ["LG 그램 17 (17Z90R) 378.8×258.8×17.8", "LG gram 17 (17Z90R) 378.8×258.8×17.8"],
  macbook15: ["MacBook Air 15 (M4) 340.4×237.6×11.5", "MacBook Air 15 (M4) 340.4×237.6×11.5"],
  macbook: ["MacBook Air 13 (M4) 깊이 215 × 두께 11.3", "MacBook Air 13 (M4) 215 deep × 11.3 thick"],
  ipad13: ["iPad Pro 13 215.5×5.1×281.6", "iPad Pro 13 215.5×5.1×281.6"],
  ipadair: ["iPad Air 11 (M3) 178.5×6.1×247.6", "iPad Air 11 (M3) 178.5×6.1×247.6"],
  ipadmini: ["iPad mini (A17 Pro) 134.8×6.3×195.4", "iPad mini (A17 Pro) 134.8×6.3×195.4"],
  galaxy: ["Samsung Galaxy S25 Ultra 77.6×8.2×162.8", "Samsung Galaxy S25 Ultra 77.6×8.2×162.8"],
  phone: ["iPhone 16 Pro 71.5×8.25×149.6", "iPhone 16 Pro 71.5×8.25×149.6"],
  phonemini: ["iPhone 13 mini 64.2×7.65×131.5", "iPhone 13 mini 64.2×7.65×131.5"],
  card: ["국내 표준 명함 90×50 (인쇄 가이드)", "Korean standard business card 90×50 (print guide)"],
});
/* more real sizes (published W×D×H, mm), shared by every size of a kind */
const OV_PHONE = ['아이폰 15 71.6×7.8×147.6\n아이폰 15 Pro Max 76.7×8.3×159.9\n갤럭시 S24 70.6×7.6×147\n갤럭시 S24 울트라 79×8.6×162.3', 'iPhone 15 71.6×7.8×147.6\niPhone 15 Pro Max 76.7×8.3×159.9\nGalaxy S24 70.6×7.6×147\nGalaxy S24 Ultra 79×8.6×162.3'];
const OV_LAPTOP = ['맥북 에어 13 (M2) 304.1×215×11.3\n맥북 프로 14 (M3) 312.6×221.2×15.5\n맥북 에어 15 340.4×237.6×11.5', 'MacBook Air 13 (M2) 304.1×215×11.3\nMacBook Pro 14 (M3) 312.6×221.2×15.5\nMacBook Air 15 340.4×237.6×11.5'];
const OV_TABLET = ['아이패드 미니 (6세대) 134.8×6.3×195.4\n아이패드 에어 11 (M2) 178.5×6.1×247.6\n아이패드 프로 13 (M4) 215.5×5.1×281.6', 'iPad mini (6th gen) 134.8×6.3×195.4\niPad Air 11 (M2) 178.5×6.1×247.6\niPad Pro 13 (M4) 215.5×5.1×281.6'];
const OV_CONSOLE = ['닌텐도 스위치 OLED 242×13.9×102\n닌텐도 스위치 라이트 208×13.9×91.1\n스팀 덱 OLED 298×49×117', 'Nintendo Switch OLED 242×13.9×102\nNintendo Switch Lite 208×13.9×91.1\nSteam Deck OLED 298×49×117'];
const OV_WATCH = ['애플워치 시리즈 9 45mm 38×10.7×45\n애플워치 시리즈 9 41mm 35×10.7×41\n갤럭시 워치6 44mm 44.4×9×42.8', 'Apple Watch Series 9 45mm 38×10.7×45\nApple Watch Series 9 41mm 35×10.7×41\nGalaxy Watch6 44mm 44.4×9×42.8'];
const OV_BUDS = ['에어팟 프로 (2세대) 케이스 60.6×21.7×45.2\n에어팟 4 케이스 50.1×21.2×46.2', 'AirPods Pro (2nd gen) case 60.6×21.7×45.2\nAirPods 4 case 50.1×21.2×46.2'];
const OV_MOUSE = ['로지텍 MX Master 3S 84.3×124.9×51\n로지텍 MX Vertical 79×120×78.5\n로지텍 G Pro X Superlight 63.5×125×40', 'Logitech MX Master 3S 84.3×124.9×51\nLogitech MX Vertical 79×120×78.5\nLogitech G Pro X Superlight 63.5×125×40'];
const OV_MOUSE_S = ['삼성 슬림 무선 마우스 EJ-M3400 62.26×106.81×26.05', 'Samsung Slim EJ-M3400 62.26×106.81×26.05'];
const OV_MOUSE_G = ['소니 인존 마우스-A 64.2×119.8×40.8\n로지텍 G Pro X Superlight 63.5×125×40', 'Sony INZONE Mouse-A 64.2×119.8×40.8\nLogitech G Pro X Superlight 63.5×125×40'];
const OV_KEYS = ['애플 매직 키보드 (숫자 키패드) 418.7×114.9×10.9\n애플 매직 키보드 278.6×114.9×10.9\n로지텍 MX Keys S 430.2×131.6×20.5', 'Apple Magic Keyboard with numeric keypad 418.7×114.9×10.9\nApple Magic Keyboard 278.6×114.9×10.9\nLogitech MX Keys S 430.2×131.6×20.5'];
Object.assign(OV_EXS, { gameswitch: OV_CONSOLE, gameboy: OV_CONSOLE, watchA: OV_WATCH, watchSq: OV_WATCH, watchR: OV_WATCH, airpods: OV_BUDS, airpodsR: OV_BUDS, mouseS: OV_MOUSE_S, mouseG: OV_MOUSE_G, mouseV: OV_MOUSE, keyboard: OV_KEYS, keyboardTkl: OV_KEYS,
  card: ['한국 명함 90×0.3×50\n신용카드 (ISO/IEC 7810 ID-1) 85.6×0.8×54\n미국 명함 88.9×0.3×50.8', 'Korean business card 90×0.3×50\nCredit card (ISO/IEC 7810 ID-1) 85.6×0.8×54\nUS business card 88.9×0.3×50.8'],
  proftS: ["isel AT 1 알루미늄 프로파일 작업대 1000×500×755\nisel AT 2 알루미늄 프로파일 작업대 1500×750×770", "isel AT 1 aluminium-profile workbench 1000×500×755\nisel AT 2 aluminium-profile workbench 1500×750×770"],
  proftM: ["isel AT 2 알루미늄 프로파일 작업대 1500×750×770\nisel AT 1 알루미늄 프로파일 작업대 1000×500×755", "isel AT 2 aluminium-profile workbench 1500×750×770\nisel AT 1 aluminium-profile workbench 1000×500×755"],
  proftL: ["isel AT 3 알루미늄 프로파일 작업대 1500×1000×770\nisel AT 1 알루미늄 프로파일 작업대 1000×500×755", "isel AT 3 aluminium-profile workbench 1500×1000×770\nisel AT 1 aluminium-profile workbench 1000×500×755"],
  photocard: ["K-pop album photocard (industry standard per guides) 55×85\nVograce photocard guide 55×85×54", "K-pop album photocard (industry standard per guides) 55×85\nVograce photocard guide 55×85×54"],
  air: ["LG PuriCare 360 AS60GDWV0 343×343×587\nXiaomi Smart Air Purifier 4 250×250×555\nJaycar/Digitech GH1950 rechargeable desktop purifier 85×67×217\nSheerAIRE car purifier 75×75×160", "LG PuriCare 360 AS60GDWV0 343×343×587\nXiaomi Smart Air Purifier 4 250×250×555\nJaycar/Digitech GH1950 rechargeable desktop purifier 85×67×217\nSheerAIRE car purifier 75×75×160"],
  eblD: ["KookIl microfiber carbon heated pad Single (Costco KR 698524) 1050×1800\nKookIl microfiber carbon heated pad Double (Costco KR 698525) 1350×1800\nNavien sleep mat water cushion Single EMW522-SH 1000×1950\nIlwol Aero Silver Dual Heart Plus hot-water mat Single 1000×2000", "KookIl microfiber carbon heated pad Single (Costco KR 698524) 1050×1800\nKookIl microfiber carbon heated pad Double (Costco KR 698525) 1350×1800\nNavien sleep mat water cushion Single EMW522-SH 1000×1950\nIlwol Aero Silver Dual Heart Plus hot-water mat Single 1000×2000"],
  drawer: ["IKEA MALM chest of 4 drawers 304.035.71 800×480×1000\nIKEA MALM 4-drawer (Dimensions.com) 800×480×1000", "IKEA MALM chest of 4 drawers 304.035.71 800×480×1000\nIKEA MALM 4-drawer (Dimensions.com) 800×480×1000"],
  bar: ["Cane-line Cut bar table 11501 1200×600×1050\nvidaXL bar table black 1200×600×1050", "Cane-line Cut bar table 11501 1200×600×1050\nvidaXL bar table black 1200×600×1050"],
  stagelight: ["Chauvet DJ CH-03 T-bar lighting stand 1220×2100×3700\nChauvet DJ CH-06 T-bar stand 9×2743", "Chauvet DJ CH-03 T-bar lighting stand 1220×2100×3700\nChauvet DJ CH-06 T-bar stand 9×2743"],
  wmirA: ["Melody Maison gold arched mirror 100x60 600×50×1000\nWestwing Laviena arch mirror 600×20×1010\nIKEA LINDBYN round mirror 800×1100\nB&Q 60x90 arched wall mirror 600×900", "Melody Maison gold arched mirror 100x60 600×50×1000\nWestwing Laviena arch mirror 600×20×1010\nIKEA LINDBYN round mirror 800×1100\nB&Q 60x90 arched wall mirror 600×900"],
  walletC: ["Dior Saddle business card holder 105×25×75\nDior zipped long wallet 198×25×110\nDolce&Gabbana calfskin bifold with coin section 110×20×87\nFossil Logan Small Bifold 102×25×89", "Dior Saddle business card holder 105×25×75\nDior zipped long wallet 198×25×110\nDolce&Gabbana calfskin bifold with coin section 110×20×87\nFossil Logan Small Bifold 102×25×89"],
  hdryC: ["Mitsubishi Jet Towel Smart JT-S2AP (hands-under) 250×160×290\nDyson Airblade V 234×100×394\nMitsubishi Jet Towel Slim (hands-in) 300×219×670", "Mitsubishi Jet Towel Smart JT-S2AP (hands-under) 250×160×290\nDyson Airblade V 234×100×394\nMitsubishi Jet Towel Slim (hands-in) 300×219×670"],
  traffic: ["CDOT standard plan S-614-40 single mast arm signal pole 15×55×5\nNorth Dakota D-772-04 pedestrian signal mounting 8×2", "CDOT standard plan S-614-40 single mast arm signal pole 15×55×5\nNorth Dakota D-772-04 pedestrian signal mounting 8×2"],
  manhole: ["Saint-Gobain PAM PAMREX 600 D400 round 850×673×600\nWrekin ductile iron gully grate D400 600×450×100", "Saint-Gobain PAM PAMREX 600 D400 round 850×673×600\nWrekin ductile iron gully grate D400 600×450×100"],
  adoor: ["dormakaba ES 200 sliding door operator 800×3000×2100\ndormakaba KTV ATRIUM FLEX 3 revolving door 2400×2498×2100", "dormakaba ES 200 sliding door operator 800×3000×2100\ndormakaba KTV ATRIUM FLEX 3 revolving door 2400×2498×2100"],
  escal: ["Schindler 9300 (catalog) 1065×1465×30", "Schindler 9300 (catalog) 1065×1465×30"],
  yacht: ["Princess 40 (1997–2003) 12400×3960×3630\nBoatTEST 40'7 comparison 12370×3730", "Princess 40 (1997–2003) 12400×3960×3630\nBoatTEST 40'7 comparison 12370×3730"],
  hstick: ["IIHF rule book: puck 76×25\nIIHF World Championship rink 60000×30000×1070", "IIHF rule book: puck 76×25\nIIHF World Championship rink 60000×30000×1070"],
  vault: ["Niels Larsen vaulting box type A/B 1290×910×1020", "Niels Larsen vaulting box type A/B 1290×910×1020"],
  pool1: ["World Aquatics pool certification (25 m) 2500×1350×2000", "World Aquatics pool certification (25 m) 2500×1350×2000"],
  maskDB: ["Cosmes surgical 3-ply mask 175×95\nFDA 510(k) K230617 surgical face mask L 175×95", "Cosmes surgical 3-ply mask 175×95\nFDA 510(k) K230617 surgical face mask L 175×95"],
  shopbag: ["Choice natural kraft shopping bag (WebstaurantStore) 330×150×400\nVogue-style kraft shopper 305×152×406", "Choice natural kraft shopping bag (WebstaurantStore) 330×150×400\nVogue-style kraft shopper 305×152×406"],
  lounge: ["Herman Miller Eames Lounge Chair 851×889×800\nKnoll Barcelona Chair 749×762×768", "Herman Miller Eames Lounge Chair 851×889×800\nKnoll Barcelona Chair 749×762×768"],
  bdry: ["섬세이 에어샤워 AS01 398×508×177\n보보 바디드라이어 BD-7700W (코스트코) 460×530×175\n검색 결과에 인용된 판매 페이지 치수", "Sumsei Air Shower AS01 398×508×177\nBobo body dryer BD-7700W (Costco KR) 460×530×175\nSizes as quoted from seller pages in search results"],
  bdryO: ["윈드롬 바디드라이어 BV-100BD 420×515×165\n포미니 AP-AIR BODY 300×290×115\n검색 결과에 인용된 판매 페이지 치수", "Windrome body dryer BV-100BD 420×515×165\nPomini AP-AIR BODY 300×290×115\nSizes as quoted from seller pages in search results"],
  atm: ["Hyosung 9D drive-up 775×1321×1550\nHyosung MX2800T 400×670×1828\nHyosung 8D 775×1189×1623", "Hyosung 9D drive-up 775×1321×1550\nHyosung MX2800T 400×670×1828\nHyosung 8D 775×1189×1623"],
  fuelpump: ["Wayne Helix 4000 1056×669×2368\nTokheim Elite master module 510×470×1565", "Wayne Helix 4000 1056×669×2368\nTokheim Elite master module 510×470×1565"],
  jetski: ["Sea-Doo GTI 130 (2022) 1250×3318×1137\nYamaha VX (2022) 1240×3370×1200", "Sea-Doo GTI 130 (2022) 1250×3318×1137\nYamaha VX (2022) 1240×3370×1200"],
  trekpole: ["Black Diamond Trail trekking poles 1000×1400×640\nLeki Legacy Lite 1000×1350×660", "Black Diamond Trail trekking poles 1000×1400×640\nLeki Legacy Lite 1000×1350×660"],
  steth: ["3M Littmann Classic III 690×43\n3M Littmann Classic III (3M page) 43×27", "3M Littmann Classic III 690×43\n3M Littmann Classic III (3M page) 43×27"],
  conveyor: ["Richmond belt conveyor CPR001 3000×660×900\nOkura Yusoki WBH belt conveyor 2150×12000×460", "Richmond belt conveyor CPR001 3000×660×900\nOkura Yusoki WBH belt conveyor 2150×12000×460"],
  magnif: ["Lightcraft 90mm handheld magnifier 90×30×200\nCarson 2.5x 90mm with handle 86×229", "Lightcraft 90mm handheld magnifier 90×30×200\nCarson 2.5x 90mm with handle 86×229"],
  rose1: ["FTD two dozen red roses 430×430×17\nFiftyFlowers dozen roses 380×510×15", "FTD two dozen red roses 430×430×17\nFiftyFlowers dozen roses 380×510×15"],
  signB: ["Poundland projecting sign (Camden planning drawing) 600×600×120\nUK Sign Shop 600 mm hanging bar sign 600×600×750\nCamden illuminated fascia applications 2000×500×5110", "Poundland projecting sign (Camden planning drawing) 600×600×120\nUK Sign Shop 600 mm hanging bar sign 600×600×750\nCamden illuminated fascia applications 2000×500×5110"],
  pchFlat: ["ePac standard stand-up pouch 600 ml 140×220×80\nePac coffee pouch 250 g 160×230×100\nFujimori 1 L spout standing pouch (KoreaScience 2016) 170×260×90", "ePac standard stand-up pouch 600 ml 140×220×80\nePac coffee pouch 250 g 160×230×100\nFujimori 1 L spout standing pouch (KoreaScience 2016) 170×260×90"],
  instphoto: ["Fujifilm instax WIDE film (WIDE 300 spec) 108×86×99\nFujifilm instax SQUARE film 86×72×62\nFujifilm instax mini film 86×54×62", "Fujifilm instax WIDE film (WIDE 300 spec) 108×86×99\nFujifilm instax SQUARE film 86×72×62\nFujifilm instax mini film 86×54×62"],
  banL: ["Korean outdoor banner industry standard (foxcg guide) 5000×900×6000\nDaejeon Dong-gu designated banner board (cited in same guide) 6000×700", "Korean outdoor banner industry standard (foxcg guide) 5000×900×6000\nDaejeon Dong-gu designated banner board (cited in same guide) 6000×700"],
  efanB: ["Shinil SIF-H16F 16in stand fan 440×400×1200\nVornado 683 pedestal 18×18×32\nDyson Cool AM07 tower 190×110×230\nUtilitech HVT-20L 20in high-velocity floor fan 23×23×592", "Shinil SIF-H16F 16in stand fan 440×400×1200\nVornado 683 pedestal 18×18×32\nDyson Cool AM07 tower 190×110×230\nUtilitech HVT-20L 20in high-velocity floor fan 23×23×592"],
  wine: ["Standard 750 mL wine bottle (dimensions.com) 75×300\nWineRacks.com bottle guide, 750 mL 76×290×305", "Standard 750 mL wine bottle (dimensions.com) 75×300\nWineRacks.com bottle guide, 750 mL 76×290×305"],
  softbox2: ["NEEWER NK103 2-pack softbox kit 600×600×2100\nNEEWER NK200 softbox kit 600×600×2100", "NEEWER NK103 2-pack softbox kit 600×600×2100\nNEEWER NK200 softbox kit 600×600×2100"],
  chair: ["IKEA TEODORES 460×540×800", "IKEA TEODORES 460×540×800"],
  wardrobe: ["IKEA PAX frame 100×58×201 1000×580×2012\nIKEA PAX STORKLINTA combination 1000×600×2010", "IKEA PAX frame 100×58×201 1000×580×2012\nIKEA PAX STORKLINTA combination 1000×600×2010"],
  glasses: ["Ray-Ban RX5154 Clubmaster 51-21 135×40×145\nRay-Ban RX5154 49-21 (Clearly) 131×38×140", "Ray-Ban RX5154 Clubmaster 51-21 135×40×145\nRay-Ban RX5154 49-21 (Clearly) 131×38×140"],
  parcel2: ["Costco KR post-office spec box No.5 480×380×340\nCostco KR post-office spec box No.3 340×250×210\nPost box No.4 (Weekly Kyunghyang) 410×310×280", "Costco KR post-office spec box No.5 480×380×340\nCostco KR post-office spec box No.3 340×250×210\nPost box No.4 (Weekly Kyunghyang) 410×310×280"],
  mop: ["Libman Wonder Mop (Target) 62×6×4\nLibman 18in microfiber flat mop (Walmart) 52×1320×6\nO-Cedar MicroTwist Max (Target) 54×1370", "Libman Wonder Mop (Target) 62×6×4\nLibman 18in microfiber flat mop (Walmart) 52×1320×6\nO-Cedar MicroTwist Max (Target) 54×1370"],
  calDesk: ["Desk calendar package (kmong designer) 200×150×420", "Desk calendar package (kmong designer) 200×150×420"],
  incH: ["HEM 120-stick box (eBay) 9×229\nHEM Frankincense 6 hex tubes (desertcart) 180×20×250\nBamboo incense holder 9×1×0", "HEM 120-stick box (eBay) 9×229\nHEM Frankincense 6 hex tubes (desertcart) 180×20×250\nBamboo incense holder 9×1×0"],
  pcan: ["Uline 1-gallon paint can RS-12980 7×8×167\nWurth LAC 1-gal lined can 7×8×168\nPurdy 2in angle sash brush (Zoro) 12×1×4\nPurdy 2in angle sash brush (Zoro, other) 11×7×8", "Uline 1-gallon paint can RS-12980 7×8×167\nWurth LAC 1-gal lined can 7×8×168\nPurdy 2in angle sash brush (Zoro) 12×1×4\nPurdy 2in angle sash brush (Zoro, other) 11×7×8"],
  chess: ["Korea Baduk Association standard Go board 420×450×25", "Korea Baduk Association standard Go board 420×450×25"],
  tmeas: ["Stanley FATMAX 33-725 25ft 3×1×8", "Stanley FATMAX 33-725 25ft 3×1×8"],
  scartA: ["ATLAS full-size airline trolley (Wikipedia) 300×810×1030", "ATLAS full-size airline trolley (Wikipedia) 300×810×1030"],
  scartH: ["Barker & Stonehouse 골드 3단 트롤리 370×820×930\nElectrolux Professional 2단 서비스 트롤리 695×695×916", "Barker & Stonehouse gold 3-tier trolley 370×820×930\nElectrolux Professional two-tier service trolley 695×695×916"],
  scartT: ["1stdibs 오벌 2단 드링크 트롤리 500×780×700\nRelaxdays 2단 서빙 트롤리 450×600×820", "1stdibs oval two-tier drinks trolley 500×780×700\nRelaxdays 2-tier serving trolley 450×600×820"],
  scartB: ["Forbes Industries Birdcage 2519 (43\") 610×1092×1981\nForbes Industries Birdcage 2437 (48\") 610×1219×1829", "Forbes Industries Birdcage 2519 (43 in) 610×1092×1981\nForbes Industries Birdcage 2437 (48 in) 610×1219×1829"],
  cloche: ["Yardwe 스테인리스 음식 덮개 지름 320 · 높이 180\nEastern Tabletop 9412 손잡이 달린 덮개 지름 305 · 높이 197\n검색 결과에 인용된 판매 페이지 치수", "Yardwe stainless food dome Ø320 · H 180\nEastern Tabletop 9412 dome with knob Ø305 · H 197\nSizes as quoted from seller pages in search results"],
  mealtray: ["깊은홈 스텐 식판 5칸 (다나와) 280×220×45\n키즈빌 K65S 스텐 5구 식판 290×230\n검색 결과에 인용된 판매 페이지 치수", "Deep-well stainless 5-well tray (Danawa) 280×220×45\nKidsvill K65S stainless 5-well tray 290×230\nSizes as quoted from seller pages in search results"],
  lunchbox3: ["스테인리스 피크닉도시락 3단(중) 175×175×150", "Stainless picnic lunch box, 3 tiers (M) 175×175×150"],
  whtrB: ["진성 전자동 온수기 JS-1 (10L) 243×353×553 (판매 이미지)", "Jinsung JS-1 auto water boiler (10 L) 243×353×553 (seller image)"],
  whtrU: ["우성 스텐 전기물통 20호 (20L) 280×280×610 (다나와)", "Woosung stainless electric urn No. 20 (20 L) 280×280×610 (Danawa)"],
  patio: ["Metro Lane 90cm round garden table (Wayfair) 900×730\nOutsunny 90cm cast aluminium table with parasol hole (Aosom) 900×720", "Metro Lane 90cm round garden table (Wayfair) 900×730\nOutsunny 90cm cast aluminium table with parasol hole (Aosom) 900×720"],
  archC: ["RELIABILT/Lowe's 3-piece casing kit for 36in door 83×3×4", "RELIABILT/Lowe's 3-piece casing kit for 36in door 83×3×4"],
  rail: ["MOLIT balcony conversion guidance 1×50", "MOLIT balcony conversion guidance 1×50"],
  sledP: ["Flexible Flyer 48in plastic sled (Ace) 48×24×7\nFlexible Flyer Spitfire (Cabela's) 39×24×6\nL.L.Bean Dash Runnered Sled (wood) small 44×22×5\nVispronet children's wooden sled 39×13×9", "Flexible Flyer 48in plastic sled (Ace) 48×24×7\nFlexible Flyer Spitfire (Cabela's) 39×24×6\nL.L.Bean Dash Runnered Sled (wood) small 44×22×5\nVispronet children's wooden sled 39×13×9"],
  frollG: ["TriggerPoint GRID 1.0 13×6×330\nFitness Gear 18in smooth foam roller 18×6×457", "TriggerPoint GRID 1.0 13×6×330\nFitness Gear 18in smooth foam roller 18×6×457"],
  pslide: ["KOMPAN PCM303 freestanding slide, 1.78 m fall height 65×426×256\nLifespan Kids Slippery Slide 3 (1 m platform, 1.8 m slide) 1700×800×1050", "KOMPAN PCM303 freestanding slide, 1.78 m fall height 65×426×256\nLifespan Kids Slippery Slide 3 (1 m platform, 1.8 m slide) 1700×800×1050"],
  dive1: ["World Aquatics rules (via search snippet) 4880×500×5\nWA (Australia) sports dimensions guide 5×0", "World Aquatics rules (via search snippet) 4880×500×5\nWA (Australia) sports dimensions guide 5×0"],
  goggles: ["3M GoggleGear 3000 series 175×80\n3M GoggleGear 2890 series 170×86", "3M GoggleGear 3000 series 175×80\n3M GoggleGear 2890 series 170×86"],
  armrest: ["Clamp-on desk arm rest (RS datasheet) 404×110×75\nErgorest 330-026 16×396×8", "Clamp-on desk arm rest (RS datasheet) 404×110×75\nErgorest 330-026 16×396×8"],
  desk: ["IKEA LAGKAPTEN/ALEX 1200×600×730\nIKEA LAGKAPTEN/KRILLE 1200×600×730", "IKEA LAGKAPTEN/ALEX 1200×600×730\nIKEA LAGKAPTEN/KRILLE 1200×600×730"],
  tray: ["Room & Board Brando leather tray 10×7×2\nFrette leather tray 235×125×40", "Room & Board Brando leather tray 10×7×2\nFrette leather tray 235×125×40"],
  checkout: ["ITAB CheckMate Compact 1900×850×970\nITAB Linear (min) 2550×1080×1820", "ITAB CheckMate Compact 1900×850×970\nITAB Linear (min) 2550×1080×1820"],
  streetlight: ["Philips Urban catalogue, Basic poles 3×4×4\nPhilips Stela Square 4×6", "Philips Urban catalogue, Basic poles 3×4×4\nPhilips Stela Square 4×6"],
  skateboard: ["World Industries Devilman complete 8×32×203\nSanta Cruz Classic Dot 8.0 complete 8×31×203", "World Industries Devilman complete 8×32×203\nSanta Cruz Classic Dot 8.0 complete 8×31×203"],
  hack: ["Hammer Strength Plate-Loaded Hack Squat PL-HSQ2 216×155×153\nHoist CF-3356 Hack Squat 216×155×140", "Hammer Strength Plate-Loaded Hack Squat PL-HSQ2 216×155×153\nHoist CF-3356 Hack Squat 216×155×140"],
  optable: ["STERIS 7080 2111×548×559\nSTERIS 5095 2057×508×581", "STERIS 7080 2111×548×559\nSTERIS 5095 2057×508×581"],
  brochure: ["Vistaprint DL tri-fold brochure (folded) 99×210×4\nHelloprint DL leaflet 99×210", "Vistaprint DL tri-fold brochure (folded) 99×210×4\nHelloprint DL leaflet 99×210"],
  broch3: ["Vistaprint DL 3단 리플렛 펼침 (A4) 297×210\n크몽 리플렛 업체 3단 펼침 A4 297×210", "Vistaprint DL tri-fold brochure, open (A4) 297×210\nKmong leaflet printers: tri-fold, open A4 297×210"],
  broch4: ["DL 4단 접지 리플렛 펼침 396×210 (접힘 99×210)\n4단 지그재그 리플렛 8면", "DL 4-panel leaflet, open 396×210 (folded 99×210)\nZig-zag 4-panel leaflet, 8 pages"],
  flyer: ["B5 전단지 (국내 인쇄 규격) 182×257\nISO B5 176×250", "B5 flyer (JIS B5) 182×257\nISO B5 176×250"],
  flyerS: ["B6 소형 전단지 128×182 (B5 182×257의 절반, JIS B6)\nISO B6 125×176", "B6 small flyer 128×182\nISO B6 125×176"],
  pump: ["Bower Collective 500ml PET pump dispenser 80×195\nDunelm reusable shampoo bottle 500ml 65×65×180\nSass & Belle glass shampoo pump 75×75×215", "Bower Collective 500ml PET pump dispenser 80×195\nDunelm reusable shampoo bottle 500ml 65×65×180\nSass & Belle glass shampoo pump 75×75×215"],
  tocup: ["Choice 16 oz paper hot cup (WebstaurantStore) 89×4×60\nSolo 16 oz Mistique hot cup 316MS 89×60×137", "Choice 16 oz paper hot cup (WebstaurantStore) 89×4×60\nSolo 16 oz Mistique hot cup 316MS 89×60×137"],
  hhfanB: ["JISULIFE Handheld Fan 5 Plus 43×82×167\nMINI Handy Fan FH-011 54×51×146\nShelly hand fan (folding) 171×60×52\nJISULIFE Portable Neck Fan 3 200×206×60", "JISULIFE Handheld Fan 5 Plus 43×82×167\nMINI Handy Fan FH-011 54×51×146\nShelly hand fan (folding) 171×60×52\nJISULIFE Portable Neck Fan 3 200×206×60"],
  bowl: ["IKEA HARMYNTA rice bowl 120×60\nNitori lightweight rice bowl medium 113×60\nMUJI white porcelain rice bowl large 123×55", "IKEA HARMYNTA rice bowl 120×60\nNitori lightweight rice bowl medium 113×60\nMUJI white porcelain rice bowl large 123×55"],
  dining: ["IKEA DANDERYD table (4 seat) 1300×800×750\nIKEA PINNTORP table (4 seat) 1250×750×750", "IKEA DANDERYD table (4 seat) 1300×800×750\nIKEA PINNTORP table (4 seat) 1250×750×750"],
  pstool: ["IKEA FROSTA stool (IKEA description via Gardenista) 350×450×14\nIKEA FROSTA vintage 1990s (Chairish) 450×340×450", "IKEA FROSTA stool (IKEA description via Gardenista) 350×450×14\nIKEA FROSTA vintage 1990s (Chairish) 450×340×450"],
  ebench: ["IKEA HEMNES bench with shoe storage 850×320×650\nIKEA NIPÅSEN bench with shoe storage 790×350×520\nIKEA KALLSÖ bench with shoe storage 800×380×560", "IKEA HEMNES bench with shoe storage 850×320×650\nIKEA NIPÅSEN bench with shoe storage 790×350×520\nIKEA KALLSÖ bench with shoe storage 800×380×560"],
  cap: ["New Era 9TWENTY mesh back NE215 (SanMar spec) 168×70×197\nNew Era NE201 unstructured adjustable (SanMar spec) 159×70", "New Era 9TWENTY mesh back NE215 (SanMar spec) 168×70×197\nNew Era NE201 unstructured adjustable (SanMar spec) 159×70"],
  moveS: ["U-Haul Small Moving Box 416×321×321\nU-Haul Medium Moving Box 460×457×406\nU-Haul Large Moving Box 457×457×610", "U-Haul Small Moving Box 416×321×321\nU-Haul Medium Moving Box 460×457×406\nU-Haul Large Moving Box 457×457×610"],
  thermoR: ["Google Nest Learning Thermostat (4th gen) 98×29\nGoogle Nest Thermostat 84×27\nKyungdong Navien NR-40D room controller (Danawa listing) 92×120", "Google Nest Learning Thermostat (4th gen) 98×29\nGoogle Nest Thermostat 84×27\nKyungdong Navien NR-40D room controller (Danawa listing) 92×120"],
  dryrackW: ["Leifheit Pegasus 200 Deluxe Mobile (gull-wing) 1670×660×870\nLeifheit Pegasus 200 Solid 1670×660×870", "Leifheit Pegasus 200 Deluxe Mobile (gull-wing) 1670×660×870\nLeifheit Pegasus 200 Solid 1670×660×870"],
  hfan: ["Arts & Science bamboo folding fan 210×227", "Arts & Science bamboo folding fan 210×227"],
  chip: ["Benjamin Moore Classic Colors fan deck (retailer listing) 265×50×70\nPantone Formula Guide GP1601B (Dick Blick) 267×98×73", "Benjamin Moore Classic Colors fan deck (retailer listing) 265×50×70\nPantone Formula Guide GP1601B (Dick Blick) 267×98×73"],
  bgboard: ["Catan 6th edition box 297×297×74\nTicket to Ride box (Staples) 298×298×76", "Catan 6th edition box 297×297×74\nTicket to Ride box (Staples) 298×298×76"],
  toolboxP: ["DeWALT plastic tool box (RS 793-2733) 500×300×300\nStanley HD steel tool box 92-070 (cantilever tray) 462×205×190\nDraper 86673 2-tray cantilever tool box (Rapid) 430×170×210", "DeWALT plastic tool box (RS 793-2733) 500×300×300\nStanley HD steel tool box 92-070 (cantilever tray) 462×205×190\nDraper 86673 2-tray cantilever tool box (Rapid) 430×170×210"],
  tconeS: ["18in traffic cone (Traffic Safety Warehouse) 259×259×457\nBarco 28in / 36in cone 368×711×368\nMcMaster-Carr 36in PVC cone 387×387×914", "18in traffic cone (Traffic Safety Warehouse) 259×259×457\nBarco 28in / 36in cone 368×711×368\nMcMaster-Carr 36in PVC cone 387×387×914"],
  slk: ["Garaventa Artira inclined platform lift 800×1220×800\nGaraventa Genesis Opal vertical platform lift 914×1242", "Garaventa Artira inclined platform lift 800×1220×800\nGaraventa Genesis Opal vertical platform lift 914×1242"],
  sbagO: ["Coleman PEAK1 20F mummy (Regular) 787×2032×190\nColeman Kompact 20F rectangle 838×1905×249", "Coleman PEAK1 20F mummy (Regular) 787×2032×190\nColeman Kompact 20F rectangle 838×1905×249"],
  hoodbin: ["Glasdon Topsy 65 (hooded) 480×957\nGlasdon Luna 60L hooded 566×443×945\nCentrum litter bin (NBS) 502×502×1078\nAJ Products pedal-operated wheelie bin 120L / 240L 550×460×940", "Glasdon Topsy 65 (hooded) 480×957\nGlasdon Luna 60L hooded 566×443×945\nCentrum litter bin (NBS) 502×502×1078\nAJ Products pedal-operated wheelie bin 120L / 240L 550×460×940"],
  fenceG: ["Pedestrian guardrail PG1/PG2 (BS 7818, NBS) 2000×1000×1100\nF.H. Brundle temporary pedestrian barrier 2262×452×1100\nFirst Fence standard crowd control barrier 2300×460×1100\nWelded wire mesh panel (Azertexnolayn catalogue) 2500×1200", "Pedestrian guardrail PG1/PG2 (BS 7818, NBS) 2000×1000×1100\nF.H. Brundle temporary pedestrian barrier 2262×452×1100\nFirst Fence standard crowd control barrier 2300×460×1100\nWelded wire mesh panel (Azertexnolayn catalogue) 2500×1200"],
  trunkU: ["Hyundai Tucson (2026, AU) 1865×4640×1665\nToyota RAV4 Edge (2025, AU) 1865×4615×1690", "Hyundai Tucson (2026, AU) 1865×4640×1665\nToyota RAV4 Edge (2025, AU) 1865×4615×1690"],
  jumprope: ["Decathlon skipping rope 3000×120×15\nGymshark skipping rope 2750×135", "Decathlon skipping rope 3000×120×15\nGymshark skipping rope 2750×135"],
  trampSS: ["Skywalker 12ft round with enclosure 3658×3658×2682\nACON Air 12ft with enclosure 3658×2840\nSpringfree Large Square 3353×3353×2713\n40in foldable mini trampoline (Target) 1020×226×1150", "Skywalker 12ft round with enclosure 3658×3658×2682\nACON Air 12ft with enclosure 3658×2840\nSpringfree Large Square 3353×3353×2713\n40in foldable mini trampoline (Target) 1020×226×1150"],
  stageR: ["뉴욕 패션 런웨이 대여 (Staging Rental NYC) 폭 8·12ft (2438·3658) · 높이 12·16·24·32in (305·406·610·813)\nProX 조립식 무대 24×4ft 1219×7315×406–559", "Fashion runway rental, NYC (Staging Rental NYC) 8 / 12 ft wide (2438 / 3658), 12 / 16 / 24 / 32 in high (305 / 406 / 610 / 813)\nProX portable stage 24×4 ft 1219×7315×406–559"],
  stageI: ["대형 행사용 무대 요건 (David Upton Music 라이더) 42×35×5ft 12802×10668×1524", "Large-event stage requirement (David Upton Music rider) 42×35×5 ft 12802×10668×1524"],
  stageT: ["대형 행사용 무대 요건 (David Upton Music 라이더) 42×35×5ft 12802×10668×1524\n패션 런웨이 대여 (House of Jax) 중간 규모 T자 돌출부 길이 24–40ft (7315–12192)\nRunway Rentals 런웨이 폭 8·12ft (2438·3658)\n돌출부 치수는 검색 결과에 인용된 판매 페이지 치수", "Large-event stage requirement (David Upton Music rider) 42×35×5 ft 12802×10668×1524\nRunway rental (House of Jax): T-shape for medium shows 24–40 ft long (7315–12192)\nRunway Rentals: runway 8 or 12 ft wide (2438 / 3658)\nRunway sizes as quoted from seller pages in search results"],
  mpodium: ["Kuebler victory podium stackable L3174 1500×540×450\nAthletics Direct winners podium (singles) 600×530×450\nSport-Thieme winners podium 540×540×450", "Kuebler victory podium stackable L3174 1500×540×450\nAthletics Direct winners podium (singles) 600×530×450\nSport-Thieme winners podium 540×540×450"],
  eyechart: ["Good-Lite 10/20 ft Snellen chart 673900 280×600×11\nStandard Snellen wall chart (StatPearls) 279×559×11", "Good-Lite 10/20 ft Snellen chart 673900 280×600×11\nStandard Snellen wall chart (StatPearls) 279×559×11"],
  clipboard: ["Olympia wood effect A4 menu clipboard GM300 230×4×330\nGenWare wooden menu clipboard A4 (Caterboss) 240×6×320", "Olympia wood effect A4 menu clipboard GM300 230×4×330\nGenWare wooden menu clipboard A4 (Caterboss) 240×6×320"],
  washerT: ["LG 통돌이 21kg (Danawa buying guide) 690×730×1070\nLG T2721SSAV 21kg top load (Malaysia) 690×740×1023", "LG 통돌이 21kg (Danawa buying guide) 690×730×1070\nLG T2721SSAV 21kg top load (Malaysia) 690×740×1023"],
  sunglasses: ["Ray-Ban RB2140 Wayfarer 50-22 50×22×150\nRay-Ban RB2140 Wayfarer 54-18 54×18×150", "Ray-Ban RB2140 Wayfarer 50-22 50×22×150\nRay-Ban RB2140 Wayfarer 54-18 54×18×150"],
  trophy: ["Helm Trophy Xenia 23.0 cm 230×80×83\nMetal cup trophies, plastic base (supplier catalog) 222×368×8", "Helm Trophy Xenia 23.0 cm 230×80×83\nMetal cup trophies, plastic base (supplier catalog) 222×368×8"],
  phonebooth: ["GPO K6 telephone kiosk (Science Museum) 910×910×2540\nBT KX100 kiosk 890×890×2192", "GPO K6 telephone kiosk (Science Museum) 910×910×2540\nBT KX100 kiosk 890×890×2192"],
  brack: ["Sheffield cycle stand (spec sheet) 715×800×800\nManutan Sheffield cycle stand (2 places) 715×800", "Sheffield cycle stand (spec sheet) 715×800×800\nManutan Sheffield cycle stand (2 places) 715×800"],
  ski: ["Decathlon Freeride 95 (165 cm) 1650×136×95\nAtomic Rival (165 cm) 1650×122×83", "Decathlon Freeride 95 (165 cm) 1650×136×95\nAtomic Rival (165 cm) 1650×122×83"],
  barre: ["Costway 4ft freestanding ballet barre 1210×750×1215\nRelaxdays ballet barre 1200×660×1195\nDance Direct 1st Position portable barre 1380×350×740", "Costway 4ft freestanding ballet barre 1210×750×1215\nRelaxdays ballet barre 1200×660×1195\nDance Direct 1st Position portable barre 1380×350×740"],
  book: ["Korean statutory print sizes table: 4x6배판(16절) 188x257, 국판 148x210, 신국판 152x222 5×188×257\nISO 216 A-series (A4 210x297, A5 148x210, A6 105x148) 4×210×297", "Korean statutory print sizes table: 4x6배판(16절) 188x257, 국판 148x210, 신국판 152x222 5×188×257\nISO 216 A-series (A4 210x297, A5 148x210, A6 105x148) 4×210×297"],
  cushion: ["Aptar cushion compact packaging (push-button round cases) 77×78×21\nFlower Knows Bunny Garden cushion case (Watsons, unit not stated, likely cm) 93×84×38", "Aptar cushion compact packaging (push-button round cases) 77×78×21\nFlower Knows Bunny Garden cushion case (Watsons, unit not stated, likely cm) 93×84×38"],
  dmicC: ["Logitech/Blue Yeti (stand extended) 120×125×295\nShure MV7+ with yoke mount (B&H) 90×207×164\nLogitech Yeti Nano with stand 96×109×211", "Logitech/Blue Yeti (stand extended) 120×125×295\nShure MV7+ with yoke mount (B&H) 90×207×164\nLogitech Yeti Nano with stand 96×109×211"],
  pstation: ["EcoFlow DELTA 2 400×211×281\nJackery Explorer 1000 v2 327×224×247", "EcoFlow DELTA 2 400×211×281\nJackery Explorer 1000 v2 327×224×247"],
  coffeeR: ["IKEA LACK coffee table 1180×780×450\nIKEA LISTERBY coffee table round 900×370", "IKEA LACK coffee table 1180×780×450\nIKEA LISTERBY coffee table round 900×370"],
  sofa: ["IKEA KIVIK 3-seat sofa 2280×950×830\nIKEA KIVIK 2-seat sofa 1900×950×830", "IKEA KIVIK 3-seat sofa 2280×950×830\nIKEA KIVIK 2-seat sofa 1900×950×830"],
  wshelf: ["IKEA LACK wall shelf 110x26 1100×260×50\nIKEA LACK wall shelf 30x26 300×260×50", "IKEA LACK wall shelf 110x26 1100×260×50\nIKEA LACK wall shelf 30x26 300×260×50"],
  helmetM: ["MSA V-Gard H1 hard hat 255×217×160\nMSA V-Gard H2 hard hat 260×217×161\nGiro Saga bicycle helmet 51-55 (retailer) 355×235×185", "MSA V-Gard H1 hard hat 255×217×160\nMSA V-Gard H2 hard hat 260×217×161\nGiro Saga bicycle helmet 51-55 (retailer) 355×235×185"],
  cont20: ["ISO 6346 20ft standard (DHL) 6058×2438×2591\nISO 40ft high cube (DHL) 12192×2438×2896", "ISO 6346 20ft standard (DHL) 6058×2438×2591\nISO 40ft high cube (DHL) 12192×2438×2896"],
  jerry10: ["Isop jerry can 20L / 10L / 5L 20×363×166\nManutan jerrycan 10L 246×156×360\nCARAC guide, standard HDPE 20L 340×170×530", "Isop jerry can 20L / 10L / 5L 20×363×166\nManutan jerrycan 10L 246×156×360\nCARAC guide, standard HDPE 20L 340×170×530"],
  towelS: ["Costco Korea yarn-dyed bath towel 700×1400\nIKEA VÅGSJÖN hand towel 400×700", "Costco Korea yarn-dyed bath towel 700×1400\nIKEA VÅGSJÖN hand towel 400×700"],
  bench: ["BSFG park bench 1800×635×830\nMerri-bek council park bench B120.05 1800×600×450\nHouzz rustic church pew 120in 3048×584×432\nEarly 1900s oak church pew (Chairish) 483×19×381", "BSFG park bench 1800×635×830\nMerri-bek council park bench B120.05 1800×600×450\nHouzz rustic church pew 120in 3048×584×432\nEarly 1900s oak church pew (Chairish) 483×19×381"],
  rmir: ["Kingfisher Direct 80cm convex traffic mirror (pole mounted) 800×126×200", "Kingfisher Direct 80cm convex traffic mirror (pole mounted) 800×126×200"],
  umbrella: ["Masai folding umbrella 230×980\nMuji compact foldable umbrella 260×600\nBEAMS F long umbrella 920×1080\nManipuri long umbrella 820×550", "Masai folding umbrella 230×980\nMuji compact foldable umbrella 260×600\nBEAMS F long umbrella 920×1080\nManipuri long umbrella 820×550"],
  balconyS: ["US code overview (Brainbound) 1219×48×914", "US code overview (Brainbound) 1219×48×914"],
  outlet: ["Panasonic Cosmo Wide21 1-gang plate WTC7101F (Cainz) 70×120×9\nPanasonic Advance series 1-gang plate (MonotaRO) 120×70", "Panasonic Cosmo Wide21 1-gang plate WTC7101F (Cainz) 70×120×9\nPanasonic Advance series 1-gang plate (MonotaRO) 120×70"],
  plane: ["Economy seat width/pitch (Wikipedia seat pitch; Vietnam Airlines B787) 424×467×30\nKTX standard class seat pitch (blog) 930×1×960\nSingapore Airlines Suites / Korean Air Kosmo Suite 889×2083×35", "Economy seat width/pitch (Wikipedia seat pitch; Vietnam Airlines B787) 424×467×30\nKTX standard class seat pitch (blog) 930×1×960\nSingapore Airlines Suites / Korean Air Kosmo Suite 889×2083×35"],
  spinbike: ["Keiser M3i (retailer listing) 1245×660×1143\nPeloton Bike 1370×590×1540", "Keiser M3i (retailer listing) 1245×660×1143\nPeloton Bike 1370×590×1540"],
  atarget: ["Archery target stand (dimensions.com) 1220×1800×1300\nOlympic recurve: 25in riser + medium/long limbs (Archery360) 68×70×1727", "Archery target stand (dimensions.com) 1220×1800×1300\nOlympic recurve: 25in riser + medium/long limbs (Archery360) 68×70×1727"],
  gbed: ["Medstein ELITE-E3 hospital bed 1020×2160×420\nStryker ProCuity 1066×292×762\nUNFPA medical cot (folding) 1800×2100×650\nJiangsu Aegean accompaniment chair (unfolded) 2060×650×450", "Medstein ELITE-E3 hospital bed 1020×2160×420\nStryker ProCuity 1066×292×762\nUNFPA medical cot (folding) 1800×2100×650\nJiangsu Aegean accompaniment chair (unfolded) 2060×650×450"],
  firstaidH: ["Durable FIRST AID BOX M 302×118×280\nWallace Cameron first aid cabinet 300×140×370", "Durable FIRST AID BOX M 302×118×280\nWallace Cameron first aid cabinet 300×140×370"],
  tube: ["Function Packaging D40 flip-top tube 40×85×175", "Function Packaging D40 flip-top tube 40×85×175"],
  bugzap: ["Lukvuzo electric fly swatter (Lowe's) 440×170\nElectric mosquito racket (Shein) 480×210", "Lukvuzo electric fly swatter (Lowe's) 440×170\nElectric mosquito racket (Shein) 480×210"],
  tshirt: ["Gildan 5000 size L 559×22×762\nGildan 5000 spec sheet (Blankstyle) 30×31", "Gildan 5000 size L 559×22×762\nGildan 5000 spec sheet (Blankstyle) 30×31"],
  chime: ["Willow and Stone traditional shop keeper's bell 250×80×90\nDrew Pritchard antique shop door bell 350×90", "Willow and Stone traditional shop keeper's bell 250×80×90\nDrew Pritchard antique shop door bell 350×90"],
  door: ["국내 문 시공 기본 견적 크기 (숨고) 900×2100\n기본 크기는 문틀을 포함해 휠체어가 지나갈 폭(약 900mm)이 나오게 잡았어요", "Korean door installer basic quote size (Soomgo) 900×2100\nThe default is wider, frame included, to leave about 900 mm clear for a wheelchair"],
  theatre: ["Lino Sonego EMBASSY auditorium seat 440×840\nOctane 5003 series home theater seat 430×17", "Lino Sonego EMBASSY auditorium seat 440×840\nOctane 5003 series home theater seat 430×17"],
  hjump: ["Mondo High Jump Standard WA 80×80×1170\nAVK Group steel telescopic high jump stands 2600×600×500\nWA dimensions guide (Govt of Western Australia) 4020×20", "Mondo High Jump Standard WA 80×80×1170\nAVK Group steel telescopic high jump stands 2600×600×500\nWA dimensions guide (Govt of Western Australia) 4020×20"],
  teddy: ["Pop Mart Labubu Pin for Love pendant 60×50×105\nJellycat Bartholomew Bear bag charm 180×60×50", "Pop Mart Labubu Pin for Love pendant 60×50×105\nJellycat Bartholomew Bear bag charm 180×60×50"],
  nbPlain: ["Muji double ring notebook A5 / B5 5×148×210\nTarget Anko A5 spiral notebook 157×211×15", "Muji double ring notebook A5 / B5 5×148×210\nTarget Anko A5 spiral notebook 157×211×15"],
  pillowSq: ["IKEA INNER cushion pad 50x50 500×500\nTarget 14x36 lumbar throw pillow 914×190×356\nRooms To Go Ivrinne lumbar pillow 914×152×356", "IKEA INNER cushion pad 50x50 500×500\nTarget 14x36 lumbar throw pillow 914×190×356\nRooms To Go Ivrinne lumbar pillow 914×152×356"],
  carton: ["Masterfold serum carton 06.04.ST.4040120 40×40×120\nZhibang packaging guide: serum bottle cartons 40×55×40", "Masterfold serum carton 06.04.ST.4040120 40×40×120\nZhibang packaging guide: serum bottle cartons 40×55×40"],
  cdJewel: ["Standard CD jewel case (Wikipedia, optical disc packaging) 142×125×10\ncdrom2go jewel case 142×125×10", "Standard CD jewel case (Wikipedia, optical disc packaging) 142×125×10\ncdrom2go jewel case 142×125×10"],
  plugKR: ["SKROSS PRO Light World travel adapter 65×61×68\nSKROSS MUV Micro (2-pole) 50×54×53\nCompuzone premium 220V F to 110V M adapter (돼지코) 40×45", "SKROSS PRO Light World travel adapter 65×61×68\nSKROSS MUV Micro (2-pole) 50×54×53\nCompuzone premium 220V F to 110V M adapter (돼지코) 40×45"],
  pendant: ["Hongli HL-CA018 linear pendant 1200×50×70\nLighting Collective Dual Shine linear pendant 1200 1200×80×60", "Hongli HL-CA018 linear pendant 1200×50×70\nLighting Collective Dual Shine linear pendant 1200 1200×80×60"],
  cafeS: ["Fermob Bistro table Ø60 600×740\nWayfair Rosalind Wheeler Montilla square bistro table 600×600×730\nHAY Bella coffee table Ø45 / Ø60 450×490×450", "Fermob Bistro table Ø60 600×740\nWayfair Rosalind Wheeler Montilla square bistro table 600×600×730\nHAY Bella coffee table Ø45 / Ø60 450×490×450"],
  beanbag: ["Fatboy Original 1400×1800\nFatboy Original Slim 1200×1550\nYogibo Max 1830×610×610", "Fatboy Original 1400×1800\nFatboy Original Slim 1200×1550\nYogibo Max 1830×610×610"],
  standing: ["IKEA BEKANT sit/stand 120x80 1200×800×650\nFlexiSpot E7 frame 580×1230×23", "IKEA BEKANT sit/stand 120x80 1200×800×650\nFlexiSpot E7 frame 580×1230×23"],
  ring: ["GLAMIRA Classic Choice 3 mm wedding band 3×2\nFrank Darling 3mm Round Band 3×2", "GLAMIRA Classic Choice 3 mm wedding band 3×2\nFrank Darling 3mm Round Band 3×2"],
  bidet: ["TOTO Drake two-piece CST744SLD 495×711×775\nTOTO Drake 10in rough-in MS776124CEFG-10 437×721×765\nTOTO Drake II round bowl 419×673×762", "TOTO Drake two-piece CST744SLD 495×711×775\nTOTO Drake 10in rough-in MS776124CEFG-10 437×721×765\nTOTO Drake II round bowl 419×673×762"],
  xtM: ["Lowe's 6 ft artificial tree (36 in diameter) 914×1830\nWalmart HOMCOM-type 6 ft full tree 1100×1800×43\nPuleo 2 ft tabletop tree 406×406×610\nNational Tree Co. 2 ft Majestic Spruce 457×457×610", "Lowe's 6 ft artificial tree (36 in diameter) 914×1830\nWalmart HOMCOM-type 6 ft full tree 1100×1800×43\nPuleo 2 ft tabletop tree 406×406×610\nNational Tree Co. 2 ft Majestic Spruce 457×457×610"],
  hmirrorS: ["Dear Dahlia classic octagonal hand mirror 115×250\nDaiso Korea lettering stand mirror (folding handle) 140×225\nDaiso Korea colorful hand mirror with handle 95×165", "Dear Dahlia classic octagonal hand mirror 115×250\nDaiso Korea lettering stand mirror (folding handle) 140×225\nDaiso Korea colorful hand mirror with handle 95×165"],
  crayon: ["Sakura Cray-Pas Junior Artist 16 (XEP16) 149×79×15\nSakura Cray-Pas 16 colors LP16S (Japan) 220×97×18\nFaber-Castell Goldfaber color pencil tin of 12 181×102×13", "Sakura Cray-Pas Junior Artist 16 (XEP16) 149×79×15\nSakura Cray-Pas 16 colors LP16S (Japan) 220×97×18\nFaber-Castell Goldfaber color pencil tin of 12 181×102×13"],
  cards1: ["Bicycle Gold Standard (poker size) 63×88\nPoker tuck box (packaging guide) 66×19×91", "Bicycle Gold Standard (poker size) 63×88\nPoker tuck box (packaging guide) 66×19×91"],
  postit: ["3M Post-it Notes 654-1 76×76×100\nRS Post-It yellow 76x76 76×76×100", "3M Post-it Notes 654-1 76×76×100\nRS Post-It yellow 76x76 76×76×100"],
  gate: ["Asis Technologies flap barrier (subway use) 300×1400×1000\nGunnebo Metro Bi-Parting Gate 1072×1930×300", "Asis Technologies flap barrier (subway use) 300×1400×1000\nGunnebo Metro Bi-Parting Gate 1072×1930×300"],
  rsignR: ["US MUTCD 11th ed. STOP sign R1-1 762×762×30\nUS MUTCD warning signs 762×762×30", "US MUTCD 11th ed. STOP sign R1-1 762×762×30\nUS MUTCD warning signs 762×762×30"],
  awnR: ["Trade Tested retractable awning 3m x 2m (cassette) 3000×2000\nAwntech Chicago elongated dome awning 2248×819×667\nAwntech Dallas Retro slope awning 1029×914×610", "Trade Tested retractable awning 3m x 2m (cassette) 3000×2000\nAwntech Chicago elongated dome awning 2248×819×667\nAwntech Dallas Retro slope awning 1029×914×610"],
  broom: ["Rubbermaid Executive Lobby Pro dustpan FG253100BLA 324×127×826\nRubbermaid Commercial 10 in upright angle broom 1403×55×254\nHarper 12 in upright broom 1346×53×305", "Rubbermaid Executive Lobby Pro dustpan FG253100BLA 324×127×826\nRubbermaid Commercial 10 in upright angle broom 1403×55×254\nHarper 12 in upright broom 1346×53×305"],
  spiral: ["Gamia Wood Deluxe spiral stair kit 1600 1600×2100×2760\nArke Enduro 63 in × 10 ft spiral staircase kit 1600×63×3050\nMisterstep Exterior Zink 1600 1600×210×230", "Gamia Wood Deluxe spiral stair kit 1600 1600×2100×2760\nArke Enduro 63 in × 10 ft spiral staircase kit 1600×63×3050\nMisterstep Exterior Zink 1600 1600×210×230"],
  bike: ["Orbea MX Team 20 / 16 (2020) 20×1343×540\nGuardian kids bikes 16×1118×20\nRadio Flyer Classic 10 tricycle 660×560×540\nRadio Flyer Classic Red Dual Deck tricycle 708×505×606", "Orbea MX Team 20 / 16 (2020) 20×1343×540\nGuardian kids bikes 16×1118×20\nRadio Flyer Classic 10 tricycle 660×560×540\nRadio Flyer Classic Red Dual Deck tricycle 708×505×606"],
  ballTen: ["ITF Rules of Tennis 2026 24×11×1\nWilson Pro Staff 97 v14 686×27×97", "ITF Rules of Tennis 2026 24×11×1\nWilson Pro Staff 97 v14 686×27×97"],
  mgym: ["Body-Solid Best Fitness Multi-Station Gym 1819×1184×2108\nBody-Solid G3S 2032×1194×2134\nBody-Solid P2X 1803×1270×2108", "Body-Solid Best Fitness Multi-Station Gym 1819×1184×2108\nBody-Solid G3S 2032×1194×2134\nBody-Solid P2X 1803×1270×2108"],
  rifle50: ["Walther LP500 air pistol 420×50×140", "Walther LP500 air pistol 420×50×140"],
  castArm: ["Össur Formfit Walker Air (short) 295×320×340", "Össur Formfit Walker Air (short) 295×320×340"],
  cream: ["Berlin Packaging cream glass jar 50 ml 58/400 60×43\nPackhelp 50ml glass jar with lid 57×44\nMiron Mira jar 50 ml 58×48", "Berlin Packaging cream glass jar 50 ml 58/400 60×43\nPackhelp 50ml glass jar with lid 57×44\nMiron Mira jar 50 ml 58×48"],
  dish: ["IKEA DINERA plate 26 cm 260×22\nIKEA 365+ plate 27 cm 270×30", "IKEA DINERA plate 26 cm 260×22\nIKEA 365+ plate 27 cm 270×30"],
  boxcart: ["B&Q 50L collapsible rolling utility crate 395×415×410\nFolding crate trolley (Walmart listing) 457×368×991", "B&Q 50L collapsible rolling utility crate 395×415×410\nFolding crate trolley (Walmart listing) 457×368×991"],
  podium: ["AdirOffice 46in podium lectern 661-01 570×420×1168\nFlash Furniture adjustable lectern 508×464×902", "AdirOffice 46in podium lectern 661-01 570×420×1168\nFlash Furniture adjustable lectern 508×464×902"],
  parkpay: ["Hectronic Citea 420×325×1580\nScheidt & Bachmann Espas30-P Ultra 670×435×1657", "Hectronic Citea 420×325×1580\nScheidt & Bachmann Espas30-P Ultra 670×435×1657"],
  stairs: ["Korean building rule (건축물의 피난·방화구조 등의 기준에 관한 규칙 제15조) 1200×200×600\n04noti summary of stair rules 150×300", "Korean building rule (건축물의 피난·방화구조 등의 기준에 관한 규칙 제15조) 1200×200×600\n04noti summary of stair rules 150×300"],
  track: ["Dimensions.com 400m running track (World Athletics standard) 177×92×1\nWA Dept of Sport sports dimensions guide: athletics 400×8×1", "Dimensions.com 400m running track (World Athletics standard) 177×92×1\nWA Dept of Sport sports dimensions guide: athletics 400×8×1"],
  ecart: ["Pride Go Go Compact 560×1000×930\neTravel portable scooter 490×1020×920\nPride Go Go Sport 521×559×20", "Pride Go Go Compact 560×1000×930\neTravel portable scooter 490×1020×920\nPride Go Go Sport 521×559×20"],
  a3: ["ISO 216 A4 / A3 / A2 / A1 4×210×297\npapersizes.org A-series table 4×210×297", "ISO 216 A4 / A3 / A2 / A1 4×210×297\npapersizes.org A-series table 4×210×297"],
  signstand: ["Slimline Warehouse 1210mm free standing signage (A4, double sided) 330×330×1210\nSlimline Warehouse 1420mm floor stand (A3) 360×360×1420", "Slimline Warehouse 1210mm free standing signage (A4, double sided) 330×330×1210\nSlimline Warehouse 1420mm floor stand (A3) 360×360×1420"],
  floppy: ["3.5-inch floppy disk (standard cartridge) 90×94×3\nVHS cassette shell 187×103×25", "3.5-inch floppy disk (standard cartridge) 90×94×3\nVHS cassette shell 187×103×25"],
  usbhub8: ["Anker Nano USB-C Hub 8-in-1 (A210B) 140×47×16\nAnker USB-C Data Hub 8-in-1 (A8307) 150×50×20\nAnker 533 USB-C Hub 5-in-1 Slim (A8338) 112×23×17\nAnker USB-C Hub 5-in-1 4K HDMI 120×30×12", "Anker Nano USB-C Hub 8-in-1 (A210B) 140×47×16\nAnker USB-C Data Hub 8-in-1 (A8307) 150×50×20\nAnker 533 USB-C Hub 5-in-1 Slim (A8338) 112×23×17\nAnker USB-C Hub 5-in-1 4K HDMI 120×30×12"],
  chandC: ["8등 크리스탈 샹들리에 Elegant Lighting St. Francis 지름 660×높이 585\nCrystorama Bridgehampton 8등 지름 710×높이 735", "8-light crystal chandelier Elegant Lighting St. Francis 660 W × 585 H\nCrystorama Bridgehampton 8-light 710 W × 735 H"],
  chandR: ["4링 LED 샹들리에 Circu 링 지름 200·400·600·800, 천장판 200~250, 와이어 1000", "4-ring LED chandelier Circu rings 200/400/600/800, canopy 200–250, cable 1000"],
  colI: ["HB&G PermaCast 12인치 원형 플루트 기둥 지름 305 · 길이 8피트(2438) 재고품\n12인치용 스카모치 주두: 윗판 폭 425(16-3/4인치) · 높이 124(4-7/8인치)\n12인치용 아틱 주초 판 폭 약 410(16-1/8인치, 검색 결과의 표를 읽은 값)", "HB&G PermaCast 12 in round fluted column Ø305 · 8 ft (2438) stock\nScamozzi capital for a 12 in column: abacus 425 (16-3/4 in) · 124 high (4-7/8 in)\nAttic base plinth for a 12 in column about 410 (16-1/8 in, read from a table in search results)"],
  colC: ["다윈 20층 사무동 원형 콘크리트 기둥 저층 지름 1000 · 고층 800\nSonotube 원형 거푸집 지름 150–1500\n상업 건물 층 높이 보통 4000–5000 → 높이 4000", "Darwin 20-storey office tower round concrete columns Ø1000 low floors · Ø800 upper\nSonotube round forms Ø150–1500\nCommercial storeys are typically 4000–5000 high → 4000"],
  mfacC: ["코엑스 K-POP 스퀘어 (SMTOWN) 화면 가로 80.9m · 세로 20.1m\n앞면/옆면 나눔(62+19m)과 화면 아래 높이 9m는 공개된 수치가 없어 추정", "COEX K-Pop Square (SMTOWN) screen 80.9 m wide · 20.1 m tall\nThe front/side split (62+19 m) and the 9 m below the screen are estimates; no figure is published"],
  mfacF: ["서울스퀘어 미디어캔버스 99×78m (LED 42,000개, 2009)\n건물 지붕 높이 81.9m (옥상 구조물 포함 118m)\n깊이 30m: 기준층 면적 약 2,975㎡ ÷ 폭 99m로 계산\n1층 입구 자리를 남겨 화면은 약 74m 높이로 그림", "Seoul Square Media Canvas 99×78 m (42,000 LEDs, 2009)\nRoof height 81.9 m (118 m with rooftop structures)\nDepth 30 m: worked out as the typical floor, about 2,975 m², ÷ 99 m\nThe screen is drawn about 74 m high to leave room for the entrance"],
  atmB: ["ATM 방호 부스 (룽파이 캐비닛) 1000×1000×2400\n고릴라 ATM 보안 케이스 686×660×1829\n효성 MX8800 기기 881×1130×1397", "ATM protective booth (Longpai Cabinet) 1000×1000×2400\nGorilla full ATM surround 686×660×1829\nHyosung MX8800 machine 881×1130×1397"],
  shopfT: ["소형 점포 폭 5300–6000 (상가 계획 자료)\n캐나다 리치먼드힐 1층 상가 지침 전면 폭 6000–7500\n소규모 건물 1층 층고 4m 내외, 계단 단 높이 150", "Small shop width 5300–6000 (retail planning data)\nRichmond Hill, Canada, at-grade retail guide: storefront 6000–7500 wide\nSmall building ground floor about 4 m; 150 mm steps"],
  shopfS: ["소형 점포 폭 5300–6000, 가장 흔한 값 5400 (상가 계획 자료)\n소규모 건물 1층 층고 4m 내외", "Small shop width 5300–6000, mostly 5400 (retail planning data)\nSmall building ground floor about 4 m"],
  pergL: ["Steelmates 루버 파고라 3000×4000×2500, 기둥 120×120\nTriomphe 3×4m: 출입 높이 2.36m, 기둥 110", "Steelmates louvred pergola 3000×4000×2500, 120×120 posts\nTriomphe 3×4 m: 2.36 m walk-through, 110 posts"],
  pergW: ["목재 파고라 키트 2.4m×2.4m, 기둥 높이 2.4m 또는 3m 선택형\nB&Q 벤치형 아버 2200×1790×800 (벤치 길이 참고)", "Timber pergola kit 2.4 m × 2.4 m, post height 2.4 m or 3 m\nB&Q arbour with bench 2200×1790×800 (bench length reference)"],
  ironbd: ["Brabantia 다리미판 C: 판 1240×450, 높이 750~980, 사용 시 1495×490", "Brabantia ironing board C: top 1240×450, 750-980 high, 1495×490 in use"],
  fireC: ["Legend Flame MT321D-W 48\" 1219×249×1049, 인서트 23\"\nReal Flame Silverton 48\" 1219×1041, 개구부 600×368", "Legend Flame MT321D-W 48\" 1219×249×1049, 23\" insert\nReal Flame Silverton 48\" 1219×1041, opening 600×368"],
  fireM: ["Modern Flames Allwood 벽난로 벽 세트 폭 3048 · 높이 2388\nEnviro C72 라인형: 화구 약 1780×290, 본체 1880×430×457 → 벽 깊이 500", "Modern Flames Allwood fireplace wall system 3048 wide · 2388 high\nEnviro C72 linear: viewing ~1780×290, unit 1880×430×457 → wall depth 500"],
  robarm: ["UR5e: 베이스 Ø149, 도달거리 850mm, 20.6kg\n작업대: Welectron 코봇 테이블 1200×600×820, Phoenix Mecano 로봇 테이블 1270×756×840", "UR5e: base Ø149, reach 850 mm, 20.6 kg\nBench: Welectron cobot table 1200×600×820, Phoenix Mecano robot table 1270×756×840"],
  chandT: ["Fallen 계단용 튜브 샹들리에 30등 지름 600 · 높이 최대 5000\nMinimalism 계단용 펜던트 30등 지름 600 · 높이 3500\n검색 결과에 인용된 판매 페이지 치수", "Fallen staircase tube chandelier, 30 lights Ø600 · H up to 5000\nMinimalism staircase pendant, 30 lights Ø600 · H 3500\nSizes as quoted from seller pages in search results"],
  chandL: ["Pagazzi Sparkle Gold LED linear pendant 1200×400×1500\nTom Kirk Linear Chandelier 1261×280\nZebbies Imperial crystal chandelier 800×550×810", "Pagazzi Sparkle Gold LED linear pendant 1200×400×1500\nTom Kirk Linear Chandelier 1261×280\nZebbies Imperial crystal chandelier 800×550×810"],
  tvsM: ["IKEA BESTÅ TV bench 180 with doors 1800×420×380\nIKEA BESTÅ TV bench 180 with drawers 1800×420×480", "IKEA BESTÅ TV bench 180 with doors 1800×420×380\nIKEA BESTÅ TV bench 180 with drawers 1800×420×480"],
  pbed: ["Whalesleep Luce wood bed frame Q (Costco KR) 1600×2100×260\nSealy flat-type bed frame Queen (Costco KR) 1540×2270×1010", "Whalesleep Luce wood bed frame Q (Costco KR) 1600×2100×260\nSealy flat-type bed frame Queen (Costco KR) 1540×2270×1010"],
  fmirror: ["Woodwell standing full-length mirror (Coupang) 400×1560\nParoma Raf wide arch standing mirror 800×50×1800", "Woodwell standing full-length mirror (Coupang) 400×1560\nParoma Raf wide arch standing mirror 800×50×1800"],
  medal: ["Paris 2024 Olympic medal (Chaumet / Monnaie de Paris) 85×9\nIOC minimum medal spec (Wikipedia Olympic medal) 60×3", "Paris 2024 Olympic medal (Chaumet / Monnaie de Paris) 85×9\nIOC minimum medal spec (Wikipedia Olympic medal) 60×3"],
  flossC: ["Orku stainless tongue scraper (Woolworths) 147×24\nOral-B Glide Scope Outlast floss pick 3×70", "Orku stainless tongue scraper (Woolworths) 147×24\nOral-B Glide Scope Outlast floss pick 3×70"],
  giftS: ["Rajapack magnetic gift box ivory 375×265×65\nPackhelp rigid magnetic box 280×200×100", "Rajapack magnetic gift box ivory 375×265×65\nPackhelp rigid magnetic box 280×200×100"],
  nailC: ["OPI Nail Lacquer 15 ml (marketplace listing) 35×35×81\nOPI Nail Lacquer 15 ml (another listing) 25×25×83", "OPI Nail Lacquer 15 ml (marketplace listing) 35×35×81\nOPI Nail Lacquer 15 ml (another listing) 25×25×83"],
  ptube: ["Winsor & Newton Artists' Oil Color 37 ml (Officeworks) 25×25×106\nLoxley wooden oval palette large 350×250\nMetron oval wooden palette 400×300\nNano plastic watercolour palette (DeSerres) 330×230", "Winsor & Newton Artists' Oil Color 37 ml (Officeworks) 25×25×106\nLoxley wooden oval palette large 350×250\nMetron oval wooden palette 400×300\nNano plastic watercolour palette (DeSerres) 330×230"],
  pcoin: ["Casino chip standard (size-charts.com guide) 39×3×4\nMaterials article on poker chips 39×3×3", "Casino chip standard (size-charts.com guide) 39×3×4\nMaterials article on poker chips 39×3×3"],
  penSign: ["Monami 153 ballpoint 146×9\nKoh-I-Noor hexagonal pencil 175×7\nEXPO XL dry erase marker (Staples) 5×138", "Monami 153 ballpoint 146×9\nKoh-I-Noor hexagonal pencil 175×7\nEXPO XL dry erase marker (Staples) 5×138"],
  banquet: ["RFT1800 round table (theodist, non-rotating banquet table) 1835×750", "RFT1800 round table (theodist, non-rotating banquet table) 1835×750"],
  bstop: ["Intelligent bus shelter (bimobject, ML System) 5202×1360×2536\nKiel IDEO bus seat (double, back-to-back) 440×880\nEAO Series 84 stop-request pushbutton 35×111×39", "Intelligent bus shelter (bimobject, ML System) 5202×1360×2536\nKiel IDEO bus seat (double, back-to-back) 440×880\nEAO Series 84 stop-request pushbutton 35×111×39"],
  pbayA: ["주차장법 시행규칙 주차단위구획 (easylaw) 2000×3600×2500\n장애인전용주차구획 (easylaw) 3300×5000", "주차장법 시행규칙 주차단위구획 (easylaw) 2000×3600×2500\n장애인전용주차구획 (easylaw) 3300×5000"],
  mowerG: ["Honda HRX217VLA petrol mower 64×23×40\nHonda HRX217VKA (Home Depot) 62×21×40\nFiskars StaySharp Plus 17in reel mower (Home Depot CA) 46×22×34", "Honda HRX217VLA petrol mower 64×23×40\nHonda HRX217VKA (Home Depot) 62×21×40\nFiskars StaySharp Plus 17in reel mower (Home Depot CA) 46×22×34"],
  elevC13: ["Hyundai elevator 8-person 630 kg (spec table, Scribd copy) 1100×1400\nTK Elevator KR planning guide KS2018, 13-person 1000 kg 1600×1450\nTK Elevator enta200 1150 kg (17-person) 1600×1650×1800\nMitsubishi bed elevator B1150-2S 1150 kg (17-person) 1800×1500×2500", "Hyundai elevator 8-person 630 kg (spec table, Scribd copy) 1100×1400\nTK Elevator KR planning guide KS2018, 13-person 1000 kg 1600×1450\nTK Elevator enta200 1150 kg (17-person) 1600×1650×1800\nMitsubishi bed elevator B1150-2S 1150 kg (17-person) 1800×1500×2500"],
  scooter: ["Honda PCX125 (2025, Honda UK) 1935×740×1125\nHarley-Davidson Softail Slim 2021 (H-D spec sheet / motorcycle.com) 2310×970×1095", "Honda PCX125 (2025, Honda UK) 1935×740×1125\nHarley-Davidson Softail Slim 2021 (H-D spec sheet / motorcycle.com) 2310×970×1095"],
  racketB: ["BWF Laws of Badminton court 13×6×2", "BWF Laws of Badminton court 13×6×2"],
  mgun: ["Therabody Theragun Prime 238×153×61\nTheragun Prime (other retailer) 225×160×69", "Therabody Theragun Prime 238×153×61\nTheragun Prime (other retailer) 225×160×69"],
  kiosk: ["Posiflex TK-3252 32 floor kiosk 495×602×1859\nZuppler Kiosk Pro 540×490×1850", "Posiflex TK-3252 32 floor kiosk 495×602×1859\nZuppler Kiosk Pro 540×490×1850"],
  sink: ["Travis Perkins flatpack sink base unit 600 600×570×870", "Travis Perkins flatpack sink base unit 600 600×570×870"],
  basin: ["Duravit DuraStyle 650 basin with full pedestal 650×480×745\nRoca Carmen basin with pedestal 650×480×700", "Duravit DuraStyle 650 basin with full pedestal 650×480×745\nRoca Carmen basin with pedestal 650×480×700"],
  lipstick: ["MAC Matte Lipstick Ruby Woo (retail listing) 70×30×30\nQuadpack plastic mini lipstick 16×48", "MAC Matte Lipstick Ruby Woo (retail listing) 70×30×30\nQuadpack plastic mini lipstick 16×48"],
  rboxM: ["Xiaomi Mi Electric Toothbrush (packed size) 211×135×42\nPhilips Sonicare HX3651/11 (gross pack) 63×109×220", "Xiaomi Mi Electric Toothbrush (packed size) 211×135×42\nPhilips Sonicare HX3651/11 (gross pack) 63×109×220"],
  fishrod: ["Shimano SLX 7' Medium spinning rod 7×2134×9\nDaiwa Tatula XT 7' 2-piece spinning rod 7×2134", "Shimano SLX 7' Medium spinning rod 7×2134×9\nDaiwa Tatula XT 7' 2-piece spinning rod 7×2134"],
  snowman: ["Christmas Central 18 folk art snowman table-top figure 457×127×127", "Christmas Central 18 folk art snowman table-top figure 457×127×127"],
  mwalk: ["Schindler 9500AE moving walk 800×1000×1100\nKONE TransitMaster 165 travelator 800×1000×1100", "Schindler 9500AE moving walk 800×1000×1100\nKONE TransitMaster 165 travelator 800×1000×1100"],
  climb: ["Wide Boyz freestanding wall 2420×2200×2700\nEN 12572 summary (Alpine Trek) 4000×4500", "Wide Boyz freestanding wall 2420×2200×2700\nEN 12572 summary (Alpine Trek) 4000×4500"],
  cane: ["Drive Medical adjustable offset cane 29×38×730\nMedline TriGlide folding cane 32×37×813", "Drive Medical adjustable offset cane 29×38×730\nMedline TriGlide folding cane 32×37×813"],
});
Object.assign(OV_EXS, { phonemini: OV_PHONE, phone: OV_PHONE, galaxy: OV_PHONE, macbook: OV_LAPTOP, macbook15: OV_LAPTOP, macbook17: OV_LAPTOP, ipadmini: OV_TABLET, ipadair: OV_TABLET, ipad13: OV_TABLET,
  luggage: ['리모와 에센셜 캐빈 390×230×550\n리모와 에센셜 체크인 L 510×265×775\nIATA 기내 반입 권장 한도 450×250×560', 'Rimowa Essential Cabin 390×230×550\nRimowa Essential Check-In L 510×265×775\nIATA cabin bag guideline 450×250×560'],
  ricecooker: ['쿠쿠 CRP-DHSR0609F (6인용) 378×266×256\n쿠쿠 CRP-ST0609F (6인용) 354×261×265', 'Cuckoo CRP-DHSR0609F (6 cup) 378×266×256\nCuckoo CRP-ST0609F (6 cup) 354×261×265'],
  bed: ['싱글 매트리스 1000×2000×250\n슈퍼싱글 매트리스 1100×2000×250\n퀸 매트리스 1500×2000×250\n킹 매트리스 1600×2000×250', 'Single mattress (KR) 1000×2000×250\nSuper single mattress (KR) 1100×2000×250\nQueen mattress (KR) 1500×2000×250\nKing mattress (KR) 1600×2000×250'] });
/* published outer sizes (W×D×H mm) of real models for many more products, each from a manufacturer or retailer spec page (sources in tools/market-sizes-sources.json) */
Object.assign(OV_EXS, {
  aboard: ["아르코 RAF-5 A형 입간판 (24×36인치) 610×673×1067", "Aarco RAF-5 A-frame sidewalk sign (24×36 in) 610×673×1067"],
  aclockB: ["칼슨 아이코닉 트윈벨 자명종 110×55×165\n피킵 4인치 트윈벨 자명종 114.3×38.1×165.1", "Karlsson Iconic twin-bell alarm clock 110×55×165\nPeakeep 4\" twin-bell alarm clock 114.3×38.1×165.1"],
  aclockD: ["렉슨 플립 디지털 알람시계 105×65×30", "Lexon Flip digital alarm clock 105×65×30"],
  aed: ["필립스 AED 표면부착형 보관함 989803136531 419×156×381", "Philips surface-mount AED cabinet 989803136531 419×156×381"],
  airbuds: ["애플 에어팟 프로 3 (이어버드 1개) 19.2×27×30.9\n애플 에어팟 프로 2 (이어버드 1개) 21.8×24×30.9", "Apple AirPods Pro 3 (one earbud) 19.2×27×30.9\nApple AirPods Pro 2 (one earbud) 21.8×24×30.9"],
  airfryB: ["필립스 프리미엄 에어프라이어 XXL HD9650 321×433×315\n코소리 프로 LE 4.7L 272×275×303\n닌자 AF101 (3.8L) 279×345×338", "Philips Premium Airfryer XXL HD9650 321×433×315\nCosori Pro LE 5 qt 272×275×303\nNinja AF101 (4 qt) 279×345×338"],
  airfryO: ["인스턴트 보텍스 플러스 10쿼트 에어프라이어 오븐 336×336×365\n브레빌 스마트 오븐 에어프라이어 프로 BOV900 544×439×323", "Instant Vortex Plus 10 qt air fryer oven 336×336×365\nBreville Smart Oven Air Fryer Pro BOV900 544×439×323"],
  airmax: ["애플 에어팟 맥스 168.6×83.4×187.3", "Apple AirPods Max 168.6×83.4×187.3"],
  babybath: ["스토케 플렉시 바스 660×390×240\n스토케 플렉시 바스 XL 800×400×240", "Stokke Flexi Bath 660×390×240\nStokke Flexi Bath X-Large 800×400×240"],
  babybathS: ["스토케 플렉시 바스 스탠드 870×570×960", "Stokke Flexi Bath Stand 870×570×960"],
  backpack: ["피엘라벤 칸켄 클래식 16L 270×130×380", "Fjällräven Kånken Classic 16 L 270×130×380"],
  ballBowl: ["USBC 공인 규격 볼링공 (최대 직경) 218.3×218.3×218.3", "USBC-legal bowling ball (max diameter) 218.3×218.3×218.3"],
  bathshelf: ["이케아 RÅGRUND 선반유닛 370×370×1040", "IKEA RÅGRUND shelving unit 370×370×1040"],
  bathshelfC: ["이케아 RÅGRUND 코너 선반유닛 340×340×990\n이케아 RÅGRUND 세면대/코너 선반 340×340×600", "IKEA RÅGRUND corner shelf unit 340×340×990\nIKEA RÅGRUND sink/corner shelf 340×340×600"],
  bathtub: ["콜러 리치 1500 K-15847T 700×1500×460\n콜러 오베 1700 K-1707T-Z 750×1700×470\n콜러 에복 20 오벌 1500 (독립형) 750×1500×610", "Kohler Reach 1500 K-15847T 700×1500×460\nKohler Ove 1700 K-1707T-Z 750×1700×470\nKohler Evok 20 Oval 1500 (freestanding) 750×1500×610"],
  bathtubJ: ["콜러 파티오 1700 버블마사지 800×1700×450", "Kohler Patio 1700 BubbleMassage 800×1700×450"],
  bbqG: ["웨버 스피릿 E-310 (뚜껑 닫힘) 1321×610×1156\n웨버 제네시스 E-325s (뚜껑 닫힘) 1575×686×1232", "Weber Spirit E-310 (lid closed) 1321×610×1156\nWeber Genesis E-325s (lid closed) 1575×686×1232"],
  bbqK: ["웨버 오리지널 케틀 57cm (뚜껑 닫힘) 572×635×1003\n웨버 오리지널 케틀 47cm (뚜껑 닫힘) 470×584×914\n웨버 오리지널 케틀 E-4710 47cm (뚜껑 닫힘) 600×570×970", "Weber Original Kettle 57 cm (lid closed) 572×635×1003\nWeber Original Kettle 47 cm (lid closed) 470×584×914\nWeber Original Kettle E-4710 47 cm (lid closed) 600×570×970"],
  beaker: ["파이렉스 그리핀 비커 헤비듀티 250mL 68×68×90\n파이렉스 그리핀 비커 저형 1000mL (1000-1L) 108×108×158", "Pyrex Griffin beaker, heavy duty, 250 mL 68×68×90\nPyrex low-form Griffin beaker 1000 mL (1000-1L) 108×108×158"],
  bed: ["이케아 MALM 침대 (퀸) 1680×2110×1000", "IKEA MALM bed frame (Queen) 1680×2110×1000"],
  bedtable: ["이케아 KLIPSK 클립스크 베드 트레이 560×360×260", "IKEA KLIPSK bed tray 560×360×260"],
  beerG: ["슈피겔라우 비어 클래식 IPA 글라스 540ml 82×82×186", "Spiegelau Beer Classics IPA glass 540 ml 82×82×186"],
  beercan: ["크라운 표준 500ml 음료캔 (16.9oz) 66×66×168\n아르다그 500ml 표준캔 (빈 캔) 66.3×66.3×168", "Crown standard 500 ml beverage can (16.9 oz) 66×66×168\nArdagh 500 ml standard can (empty) 66.3×66.3×168"],
  beercanS: ["크라운 표준 355ml 음료캔 (12oz) 66×66×122.22\n비지 355ml 표준캔 66.5×66.5×122.22", "Crown standard 355 ml beverage can (12 oz) 66×66×122.22\nVisy 355 ml standard can 66.5×66.5×122.22"],
  cola: ["크라운 표준 355ml 음료캔 (12oz) 66×66×122.22\n비지 355ml 표준캔 66.5×66.5×122.22", "Crown standard 355 ml beverage can (12 oz) 66×66×122.22\nVisy 355 ml standard can 66.5×66.5×122.22"],
  colaS: ["크라운 250ml 슬림캔 (8.3oz) 53×53×133\n아르다그 250ml 슬림캔 53.4×53.4×134", "Crown 250 ml slim can (8.3 oz) 53×53×133\nArdagh 250 ml slim can 53.4×53.4×134"],
  bevdisp: ["제이컴퍼니 스타일세터 잭슨 2갤런 유리 음료 디스펜서 266.7×266.7×381", "Jay Companies Style Setter Jaxon 2 gal glass beverage dispenser 266.7×266.7×381"],
  bin: ["심플휴먼 30L 사각 페달 휴지통 340×318×653\n심플휴먼 45L 사각 페달 휴지통 404×338×655\n브라반티아 Bo 터치빈 36L 540×312×680", "simplehuman 30 L rectangular step can 340×318×653\nsimplehuman 45 L rectangular step can 404×338×655\nBrabantia Bo Touch Bin 36 L 540×312×680"],
  binder: ["라이츠 180° 레버아치 파일 A4 80mm 80×285×318", "Leitz 180° lever arch file A4 80 mm 80×285×318"],
  birdL: ["프리뷰 F040 연철 플라이트 케이지 (스탠드 포함) 787.4×520.7×1346.2", "Prevue F040 Wrought Iron Flight Cage (with stand) 787.4×520.7×1346.2"],
  blender: ["바이타믹스 E310 익스플로리안 203.2×279.4×457.2", "Vitamix Explorian E310 203.2×279.4×457.2"],
  board: ["조셉조셉 컷앤카브 플러스 L 410×290×25\n조셉조셉 컷앤카브 플러스 XL 471×334×25", "Joseph Joseph Cut&Carve Plus Large 410×290×25\nJoseph Joseph Cut&Carve Plus Extra Large 471×334×25"],
  bookcase: ["이케아 빌리 책장 80x28x202 800×280×2020\n이케아 헴네스 책장 90x197 900×370×1970\n이케아 칼락스 선반유닛 77x147 765×390×1465", "IKEA BILLY bookcase 80x28x202 800×280×2020\nIKEA HEMNES bookcase 90x197 900×370×1970\nIKEA KALLAX shelving unit 77x147 765×390×1465"],
  bookcaseL: ["이케아 빌리 책장 80x28x106 800×280×1060\n이케아 칼락스 선반유닛 77x77 765×390×765", "IKEA BILLY bookcase 80x28x106 800×280×1060\nIKEA KALLAX shelving unit 77x77 765×390×765"],
  bookstand: ["야마자키 토스카 쿡북 스탠드 195×185×200", "Yamazaki Tosca cookbook stand 195×185×200"],
  booth: ["프레이머리 원 컴팩트 1030×1000×2250\n프레이머리 원 1220×1000×2255", "Framery One Compact 1030×1000×2250\nFramery One 1220×1000×2255"],
  boxbag: ["셀린느 16 스몰 235×114×184", "Celine 16 Small 235×114×184"],
  bpm: ["오므론 HEM-7156 (본체) 105×152×85\n오므론 HEM-7120 (본체) 103×129×80", "Omron HEM-7156 (main unit) 105×152×85\nOmron HEM-7120 (main unit) 103×129×80"],
  bpmH: ["인바디 BPBIO320 489×450×284\n오므론 HBP-9030 (팔걸이 제외) 460×420×270", "InBody BPBIO320 489×450×284\nOmron HBP-9030 (excl. armrest) 460×420×270"],
  briefH: ["리모와 알루미늄 브리프케이스 415×85×350\n샘소나이트 알루미늄 아타셰 457×102×330", "Rimowa Aluminium Briefcase 415×85×350\nSamsonite Aluminum Attaché 457×102×330"],
  briefS: ["투미 알파 3 슬림 브리프케이스 415×75×305\n투미 알파 브라보 아카데미 브리프케이스 (가죽) 395×50×300", "TUMI Alpha 3 Slim Briefcase 415×75×305\nTUMI Alpha Bravo Academy Briefcase (leather) 395×50×300"],
  bscale: ["샤오미 미 스마트 체중계 2 280×280×22\n유피 스마트 체중계 C1 280×280×23", "Xiaomi Mi Smart Scale 2 280×280×22\neufy Smart Scale C1 280×280×23"],
  bscaleS: ["샤오미 미 체성분 체중계 2 300×300×25\n위딩스 바디 스마트 325×325×25.6\n인바디 다이얼 H20N 310.3×356.4×58.3", "Xiaomi Mi Body Composition Scale 2 300×300×25\nWithings Body Smart 325×325×25.6\nInBody Dial H20N 310.3×356.4×58.3"],
  budsSq: ["삼성 갤럭시 버즈2 프로 케이스 50.1×50.2×27.7\n삼성 갤럭시 버즈 FE 케이스 50×50×27.5\n삼성 갤럭시 버즈 라이브 케이스 50×50.2×27.8", "Samsung Galaxy Buds2 Pro case 50.1×50.2×27.7\nSamsung Galaxy Buds FE case 50×50×27.5\nSamsung Galaxy Buds Live case 50×50.2×27.8"],
  cakeTT: ["아테코 612 회전 케이크 돌림판 (12인치) 304.8×304.8×127", "Ateco 612 revolving cake stand (12\") 304.8×304.8×127"],
  cakedome: ["리비 셀레네 유리 케이크 돔 (돔만) 266.7×266.7×209.6", "Libbey Selene glass cake dome (dome only) 266.7×266.7×209.6"],
  cakedomeS: ["타겟 스레숄드 클래식 유리 케이크 스탠드+돔 330.2×330.2×345.4", "Threshold Classic glass cake stand with dome 330.2×330.2×345.4"],
  calc: ["카시오 DM-1200BM 155×209×36.3\n카시오 MJ-12Da 126×143×30\n카시오 MJ-12GST 122.5×149.5×29.6", "Casio DM-1200BM 155×209×36.3\nCasio MJ-12Da 126×143×30\nCasio MJ-12GST 122.5×149.5×29.6"],
  camcorder: ["소니 핸디캠 FDR-AX43 73×142.5×80.5", "Sony Handycam FDR-AX43 73×142.5×80.5"],
  campchair: ["헬리녹스 체어원 525×510×650\n헬리녹스 선셋체어 590×730×980", "Helinox Chair One 525×510×650\nHelinox Sunset Chair 590×730×980"],
  candle: ["양키캔들 오리지널 라지 자 (623g) 107×107×168\n양키캔들 시그니처 멀티윅 라지 자 90×90×160", "Yankee Candle Original Large Jar (22 oz) 107×107×168\nYankee Candle Signature multi-wick Large Jar 90×90×160"],
  cardhold: ["디플렉토 70101 데스크 명함꽂이 98×35×46", "Deflecto 70101 desktop business card holder 98×35×46"],
  cardterm: ["인제니코 Move/5000 78×169×57\n베리폰 V400m 72.85×160.75×59", "Ingenico Move/5000 78×169×57\nVerifone V400m 72.85×160.75×59"],
  cart: ["마르산스 100리터 마트 카트 514×816×967\nVFM 100리터 네스팅 카트 525×905×975", "Marsanz 100 L shopping cart 514×816×967\nVFM 100 L nesting supermarket trolley 525×905×975"],
  cattowerL: ["캣잇 베스퍼 트리하우스 L 720×575×1630\n프리스코 68인치 퍼 캣타워 711×660×1727", "Catit Vesper Treehouse Large 720×575×1630\nFrisco 68-in faux fur cat tree 711×660×1727"],
  cattowerM: ["캣잇 베스퍼 하이베이스 오크 560×560×1210\n캣잇 베스퍼 트리하우스 M 720×575×1245\n캣잇 베스퍼 파티오 L 630×420×1100", "Catit Vesper High Base, Oak 560×560×1210\nCatit Vesper Treehouse Medium 720×575×1245\nCatit Vesper Patio Large 630×420×1100"],
  cattowerS: ["캣잇 베스퍼 큐보 타워 425×425×870\n캣잇 베스퍼 콘도 485×485×800\n캣잇 베스퍼 트리하우스 S 590×575×865", "Catit Vesper Cubo Tower 425×425×870\nCatit Vesper Condo 485×485×800\nCatit Vesper Treehouse Small 590×575×865"],
  cctvB: ["한화비전 XNO-6080R (본체, ø91×368.6) 91×368.6×91\n하이크비전 DS-2CD2043G2-I (본체, ø70×162) 70×162×70", "Hanwha Vision XNO-6080R (body, ø91×368.6) 91×368.6×91\nHikvision DS-2CD2043G2-I (body, ø70×162) 70×162×70"],
  cctvD: ["하이크비전 DS-2CD2143G2-I 110.8×110.8×84.7", "Hikvision DS-2CD2143G2-I 110.8×110.8×84.7"],
  cctvH: ["TP-Link Tapo C200 86.6×85×117.7\n샤오미 C301 78×76×115", "TP-Link Tapo C200 86.6×85×117.7\nXiaomi C301 78×76×115"],
  cdD: ["마란츠 CD6007 440×340×105\n야마하 CD-S303 435×260×86", "Marantz CD6007 440×340×105\nYamaha CD-S303 435×260×86"],
  cdP: ["소니 CD 워크맨 D-NE20 127×132×13\n소니 CD 워크맨 D-NE270 135.8×135.8×30.7", "Sony CD Walkman D-NE20 127×132×13\nSony CD Walkman D-NE270 135.8×135.8×30.7"],
  cdW: ["무인양품 벽걸이 CD 플레이어 CPD-4 172×41×172", "MUJI Wall Mounted CD Player CPD-4 172×41×172"],
  changer: ["스토케 케어 기저귀 교환대 670×750×1060\n이케아 SMÅGÖRA 기저귀 교환대 600×810×1040", "Stokke Care changing table 670×750×1060\nIKEA SMÅGÖRA changing table 600×810×1040"],
  changerW: ["코알라 케어 KB200 (펼침) 894×571.5×565.2", "Koala Kare KB200 (open) 894×571.5×565.2"],
  projFilm: ["벨앤하우얼 필모사운드 16mm 영사기 (1947년경) 16×10½×17¼in = 406×267×438 (이스트먼 박물관 소장품)", "Bell & Howell Filmosound 16mm projector (c. 1947) 16×10½×17¼ in = 406×267×438 (Eastman Museum collection)"],
  scrCin: ["멀티플렉스 일반관 스크린 폭 약 10~15m, 높이 4~6m (2.39:1)\n13m는 그 범위 안에서 고른 값", "A standard multiplex screen is about 10-15 m wide and 4-6 m tall (2.39:1)\n13 m is a value picked inside that range"],
  scrImax: ["CGV 용산아이파크몰 IMAX 스크린 31×22.4m (CJ CGV 발표, 1.43:1)", "CGV Yongsan I'Park Mall IMAX screen 31×22.4 m (CJ CGV release, 1.43:1)"],
  plinthp: ["디자인스플러스 전시 좌대 16×16×36in = 406×406×914 (스쿨스페셜티)\n디스플레이즈투고 아크릴 좌대 14×14×36in", "Designs Plus display pedestal 16×16×36 in = 406×406×914 (School Specialty)\nDisplays2go acrylic pedestal 14×14×36 in"],
  balloon1: ["Standard 11-inch latex balloon 폭 279 · 깊이 279 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Standard 11-inch latex balloon W 279 · D 279 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  balloonM: ["Joy Avenue 헬륨 풍선 다발 폭 700–800 · 높이 1500–1700\nGive Fun 헬륨 풍선 12개 묶음 높이 1800\n검색 결과에 인용된 판매 페이지 치수", "Joy Avenue helium bouquet W 700–800 · H 1500–1700\nGive Fun 12-balloon helium cluster H 1800\nSizes as quoted from seller pages in search results"],
  cardsH: ["Bicycle Standard poker-size card 폭 64 · 높이 89 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Bicycle Standard poker-size card W 64 · H 89 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  cardsB: ["Poker tuck box, standard 52-card deck 66×19×91\nThe Game Crafter Poker Tuck Box (36) 66×17×91\n검색 결과에 인용된 판매 페이지 치수", "Poker tuck box, standard 52-card deck 66×19×91\nThe Game Crafter Poker Tuck Box (36) 66×17×91\nSizes as quoted from seller pages in search results"],
  chips: ["Toy Time Maverick 300 chip set (case) 381×203×64\nvidaXL poker chip set 300 pcs (case) 385×220×65\n검색 결과에 인용된 판매 페이지 치수", "Toy Time Maverick 300 chip set (case) 381×203×64\nvidaXL poker chip set 300 pcs (case) 385×220×65\nSizes as quoted from seller pages in search results"],
  diceS: ["Chessex 12mm d6 dice block 12×12×12\n검색 결과에 인용된 판매 페이지 치수", "Chessex 12mm d6 dice block 12×12×12\nSizes as quoted from seller pages in search results"],
  diceL: ["Koplow Games 25mm d6 25×25×25\nSteve Jackson Munchkin Jumbo D6 25×25×25\n검색 결과에 인용된 판매 페이지 치수", "Koplow Games 25mm d6 25×25×25\nSteve Jackson Munchkin Jumbo D6 25×25×25\nSizes as quoted from seller pages in search results"],
  baduk: ["Typical Japanese 19x19 go board (gomagic) 폭 455 · 깊이 425 (나머지 치수 미공개)\nJapanwelt Go board 19x19 폭 455 · 깊이 420 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Typical Japanese 19x19 go board (gomagic) W 455 · D 425 (other sizes not published)\nJapanwelt Go board 19x19 W 455 · D 420 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  janggi: ["Penn Museum antique wooden janggi board 515×530×63\n검색 결과에 인용된 판매 페이지 치수", "Penn Museum antique wooden janggi board 515×530×63\nSizes as quoted from seller pages in search results"],
  bgbox: ["Azul box 260×260×70\nPandemic box 305×224×46\n검색 결과에 인용된 판매 페이지 치수", "Azul box 260×260×70\nPandemic box 305×224×46\nSizes as quoted from seller pages in search results"],
  walletB: ["Saddleback Leather bifold wallet 108×13×89\nShinola Slim Bifold 111×13×83\n검색 결과에 인용된 판매 페이지 치수", "Saddleback Leather bifold wallet 108×13×89\nShinola Slim Bifold 111×13×83\nSizes as quoted from seller pages in search results"],
  wallet: ["House of Silviano Helen zip-around wallet 195×25×100\nDior Zipped Long Wallet 198×25×110\n검색 결과에 인용된 판매 페이지 치수", "House of Silviano Helen zip-around wallet 195×25×100\nDior Zipped Long Wallet 198×25×110\nSizes as quoted from seller pages in search results"],
  walletCoin: ["Fossil Coin Pouch (kisslock) 118×57×102\nDior Zipped Coin Purse 110×25×80\n검색 결과에 인용된 판매 페이지 치수", "Fossil Coin Pouch (kisslock) 118×57×102\nDior Zipped Coin Purse 110×25×80\nSizes as quoted from seller pages in search results"],
  parcel1: ["Korea Post box No.1 220×190×90\n검색 결과에 인용된 판매 페이지 치수", "Korea Post box No.1 220×190×90\nSizes as quoted from seller pages in search results"],
  parcel3: ["Costco KR No.3 shipping box (Korea Post spec) 340×250×210\n검색 결과에 인용된 판매 페이지 치수", "Costco KR No.3 shipping box (Korea Post spec) 340×250×210\nSizes as quoted from seller pages in search results"],
  parcel6: ["Korea Post-style parcel box No.6 (private seller) 520×480×400\n검색 결과에 인용된 판매 페이지 치수", "Korea Post-style parcel box No.6 (private seller) 520×480×400\nSizes as quoted from seller pages in search results"],
  parcel7: ["예전 우체국 상자 규격표 7호 600×550×440\n검색 결과에 인용된 판매 페이지 치수", "Older Korea Post box size table, No.7 600×550×440\nSizes as quoted from seller pages in search results"],
  moveM: ["Danpla moving box M (Korean moving-box guide) 490×360×360\n검색 결과에 인용된 판매 페이지 치수", "Danpla moving box M (Korean moving-box guide) 490×360×360\nSizes as quoted from seller pages in search results"],
  moveL: ["Danpla moving box L (Korean moving-box guide) 550×400×360\nU-Haul Extra-Large Moving Box 610×457×610\n검색 결과에 인용된 판매 페이지 치수", "Danpla moving box L (Korean moving-box guide) 550×400×360\nU-Haul Extra-Large Moving Box 610×457×610\nSizes as quoted from seller pages in search results"],
  moveP: ["Qingdao King Tai KT-PC340 crate 600×400×340\nVogue attached-lid crate (Bunnings) 600×400×320\n검색 결과에 인용된 판매 페이지 치수", "Qingdao King Tai KT-PC340 crate 600×400×340\nVogue attached-lid crate (Bunnings) 600×400×320\nSizes as quoted from seller pages in search results"],
  helmet: ["성인용 스케이트·자전거 헬멧 (아마존 B082MZMFFX) 220×260×170\nPOC Air 헬멧 220×240×180\n검색 결과에 인용된 판매 페이지 치수", "Adult skate and bike helmet (Amazon B082MZMFFX) 220×260×170\nPOC Air helmet 220×240×180\nSizes as quoted from seller pages in search results"],
  helmetJ: ["YEMA YM-627 open-face helmet 267×330×267\nsugift three-quarter open-face helmet XL 254×325×236\n검색 결과에 인용된 판매 페이지 치수", "YEMA YM-627 open-face helmet 267×330×267\nsugift three-quarter open-face helmet XL 254×325×236\nSizes as quoted from seller pages in search results"],
  hardhat: ["MSA V-Gard H1 Novent 217×255×160\nMSA V-Gard H2 non-vented MIPS 227×265×165\n검색 결과에 인용된 판매 페이지 치수", "MSA V-Gard H1 Novent 217×255×160\nMSA V-Gard H2 non-vented MIPS 227×265×165\nSizes as quoted from seller pages in search results"],
  boneph: ["Shokz OpenRun Pro 130×97×47\nShokz OpenRun Pro (retailer) 101×51×126\n검색 결과에 인용된 판매 페이지 치수", "Shokz OpenRun Pro 130×97×47\nShokz OpenRun Pro (retailer) 101×51×126\nSizes as quoted from seller pages in search results"],
  earpiece: ["Motorola PMLN5724A 투명 튜브 이어피스 폭 16 · 길이 25.4\nWirefr3 11ACH2042 이어피스 16.2×10.6 (귀에 걸리는 깊이는 귀에 맞춤)\n검색 결과에 인용된 제품 자료 치수", "Motorola PMLN5724A clear-tube earpiece W 16 · L 25.4\nWirefr3 11ACH2042 earpiece 16.2×10.6 (the depth is fitted to the ear here)\nSizes as quoted from product pages in search results"],
  headset: ["AKG C555 L 헤드셋 마이크 지름 134 · 길이 195 (귀에 거는 부분 치수 미공개, 크기는 머리에 맞춤)\n검색 결과에 인용된 판매 페이지 치수", "AKG C555 L headset microphone Ø 134 · L 195 (ear hook size not published; fitted to the head here)\nSizes as quoted from seller pages in search results"],
  nbSpiral: ["Muji double-ring notebook A5 폭 148 · 깊이 210 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Muji double-ring notebook A5 W 148 · D 210 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  nbSketch: ["Canson XL Book sketchbook A4 폭 210 · 깊이 297 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Canson XL Book sketchbook A4 W 210 · D 297 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  postitW: ["Post-it Super Sticky Wall Pad 566SS (one sheet) 폭 508 · 높이 584 (나머지 치수 미공개)\nPost-it Super Sticky Big Notes BN11 폭 279 · 높이 279 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Post-it Super Sticky Wall Pad 566SS (one sheet) W 508 · H 584 (other sizes not published)\nPost-it Super Sticky Big Notes BN11 W 279 · H 279 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  penBall: ["BIC Cristal 9×9×149\n검색 결과에 인용된 판매 페이지 치수", "BIC Cristal 9×9×149\nSizes as quoted from seller pages in search results"],
  penName: ["Zebra EX-McKee twin marker 12×12×142\nZebra McKee double-sided YYTS-5 높이 140 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Zebra EX-McKee twin marker 12×12×142\nZebra McKee double-sided YYTS-5 H 140 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  penMark: ["EXPO 2-in-1 dry erase marker 19×19×183\n검색 결과에 인용된 판매 페이지 치수", "EXPO 2-in-1 dry erase marker 19×19×183\nSizes as quoted from seller pages in search results"],
  pencil: ["Staedtler Noris HB 7×7×175\n검색 결과에 인용된 판매 페이지 치수", "Staedtler Noris HB 7×7×175\nSizes as quoted from seller pages in search results"],
  tapeRS: ["3M Scotch 600 Crystal tape 19 mm x 33 m 높이 19 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "3M Scotch 600 Crystal tape 19 mm x 33 m H 19 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  tapeRL: ["3M 스카치 600 (1인치 × 72야드, 3인치 지관) 106×106×25\n검색 결과에 인용된 판매 페이지 치수", "3M Scotch 600 (1 in × 72 yd, 3 in core) 106×106×25\nSizes as quoted from seller pages in search results"],
  tapeG: ["3M Tartan HB903 pistol-grip dispenser 51×249×143\n검색 결과에 인용된 판매 페이지 치수", "3M Tartan HB903 pistol-grip dispenser 51×249×143\nSizes as quoted from seller pages in search results"],
  ruler10: ["스테인리스 자 10cm 폭 120 · 깊이 15 (두께 0.6)\n자석 자 10cm 폭 100 · 깊이 30\n검색 결과에 인용된 판매 페이지 치수", "Stainless steel ruler 10 cm W 120 · D 15 (0.6 thick)\nMagnetic ruler 10 cm W 100 · D 30\nSizes as quoted from seller pages in search results"],
  rulerSq: ["Omnigrid 6-1/2 x 6-1/2 in square ruler with grid 폭 165 · 깊이 165 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Omnigrid 6-1/2 x 6-1/2 in square ruler with grid W 165 · D 165 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  toolDriver: ["Wera screwdriver, 230 mm overall 높이 230 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Wera screwdriver, 230 mm overall H 230 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  toolHammer: ["Estwing E3-16C 16 oz curved claw hammer 폭 124 · 높이 330 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Estwing E3-16C 16 oz curved claw hammer W 124 · H 330 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  toolSaw: ["Stanley 20-527 20 in SharpTooth saw 높이 584 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Stanley 20-527 20 in SharpTooth saw H 584 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  toolDrill: ["DeWalt DCD771 compact drill/driver 깊이 219 · 높이 191 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "DeWalt DCD771 compact drill/driver D 219 · H 191 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  toolboxM: ["BiGDUG steel cantilever toolbox, 5 tray 450×205×200\nSCA metal cantilever 5-tray toolbox 450×210×230\n검색 결과에 인용된 판매 페이지 치수", "BiGDUG steel cantilever toolbox, 5 tray 450×205×200\nSCA metal cantilever 5-tray toolbox 450×210×230\nSizes as quoted from seller pages in search results"],
  mbedC: ["Kenmak K012-E 3-motor electric bed 폭 1020 · 깊이 2110 (나머지 치수 미공개)\nJiangsu Fuyou FY-E03C 3-motor bed 폭 960 · 깊이 2200 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Kenmak K012-E 3-motor electric bed W 1020 · D 2110 (other sizes not published)\nJiangsu Fuyou FY-E03C 3-motor bed W 960 · D 2200 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  castLeg: ["Aircast AirSelect Standard 보조기 (M) 폭 117 · 높이 406\nMedline 공기압 보조기 (M) 폭 121 · 길이 292 · 높이 457\n검색 결과에 인용된 판매 페이지 치수", "Aircast AirSelect Standard walking boot (M) W 117 · H 406\nMedline pneumatic walking boot (M) W 121 · L 292 · H 457\nSizes as quoted from seller pages in search results"],
  castHead: ["머리 붕대용 그물 캡 펼친 크기 170×135\n귀·머리 압박 밴드 폭 99 · 펼친 길이 635 (착용 크기는 머리에 맞춤)\n검색 결과에 인용된 판매 페이지 치수", "Net cap for head dressings 170×135 laid flat\nPost-surgery head and ear band W 99 · L 635 laid flat (fitted to the head here)\nSizes as quoted from seller pages in search results"],
  crutchU: ["Drive Medical RTL10400 aluminum crutches, adult 216×89×1156\nDrive aluminum crutches adult (Global Industrial) 높이 1346 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Drive Medical RTL10400 aluminum crutches, adult 216×89×1156\nDrive aluminum crutches adult (Global Industrial) H 1346 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  maskKF: ["Kukje Pharma KF94 mask 폭 212 · 높이 81 (나머지 치수 미공개)\nPure Mate KF94 large 폭 205 · 높이 160 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Kukje Pharma KF94 mask W 212 · H 81 (other sizes not published)\nPure Mate KF94 large W 205 · H 160 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  maskDT: ["Lisera value mask regular (3-ply surgical) 폭 175 · 높이 95 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Lisera value mask regular (3-ply surgical) W 175 · H 95 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  firstaid: ["Flambeau medical box small, 2 cantilever trays 381×171×165\nHealth Care Logistics 17265B 441×222×260\n검색 결과에 인용된 판매 페이지 치수", "Flambeau medical box small, 2 cantilever trays 381×171×165\nHealth Care Logistics 17265B 441×222×260\nSizes as quoted from seller pages in search results"],
  archW: ["One Stop Hop 아치 벽 (8피트) 폭 2440 · 높이 2440 (두께 미공개)\nOne Stop Hop 아치 벽 (10피트) 폭 2440 · 높이 3050, 아치 폭 1220\n검색 결과에 인용된 판매 페이지 치수", "One Stop Hop open arch wall (8 ft) W 2440 · H 2440 (depth not published)\nOne Stop Hop open arch wall (10 ft) W 2440 · H 3050, arch 1220 wide\nSizes as quoted from seller pages in search results"],
  dryrackL: ["High & Dry 이동식 빨랫줄 1850×950×1810\n검색 결과에 인용된 판매 페이지 치수", "High & Dry portable washing line 1850×950×1810\nSizes as quoted from seller pages in search results"],
  efanD: ["Good Housekeeping 12in retro metal desk fan 338×254×428\nLasko D12225 12in oscillating table fan 356×295×465\nVornado 133 compact circulator 188×150×221\n검색 결과에 인용된 판매 페이지 치수", "Good Housekeeping 12in retro metal desk fan 338×254×428\nLasko D12225 12in oscillating table fan 356×295×465\nVornado 133 compact circulator 188×150×221\nSizes as quoted from seller pages in search results"],
  efanI: ["Commercial Electric 20in high-velocity floor fan SFC1-500B 640×285×580\nDeWalt DXF2042 20in drum fan 610×270×600\n검색 결과에 인용된 판매 페이지 치수", "Commercial Electric 20in high-velocity floor fan SFC1-500B 640×285×580\nDeWalt DXF2042 20in drum fan 610×270×600\nSizes as quoted from seller pages in search results"],
  efanL: ["Dyson Purifier Cool TP07 220×220×1050\n검색 결과에 인용된 판매 페이지 치수", "Dyson Purifier Cool TP07 220×220×1050\nSizes as quoted from seller pages in search results"],
  hhfanL: ["Pro Metal Ice Fan (cooling-plate handheld fan) 59×58×188\nAcson AHF02A handheld fan 57×55×169\n검색 결과에 인용된 판매 페이지 치수", "Pro Metal Ice Fan (cooling-plate handheld fan) 59×58×188\nAcson AHF02A handheld fan 57×55×169\nSizes as quoted from seller pages in search results"],
  nfan: ["Jisulife Neck Fan Pro1 (NECKFANPRO1) 175×218×50\nJisulife Neck Fan Pro1 180×220×40\n검색 결과에 인용된 판매 페이지 치수", "Jisulife Neck Fan Pro1 (NECKFANPRO1) 175×218×50\nJisulife Neck Fan Pro1 180×220×40\nSizes as quoted from seller pages in search results"],
  eblS: ["KookIl microfiber carbon heated pad single KI-C7500S 폭 1050 · 깊이 1800 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "KookIl microfiber carbon heated pad single KI-C7500S W 1050 · D 1800 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  eblW: ["Parklon washable water heating mat single 1000×1900×15\n검색 결과에 인용된 판매 페이지 치수", "Parklon washable water heating mat single 1000×1900×15\nSizes as quoted from seller pages in search results"],
  wbottle: ["APS Lines glass carafe 1 L 90×90×275\nLibbey 1 L glass carafe 95×95×276\n검색 결과에 인용된 판매 페이지 치수", "APS Lines glass carafe 1 L 90×90×275\nLibbey 1 L glass carafe 95×95×276\nSizes as quoted from seller pages in search results"],
  spoon: ["Goldenbell ceramic spoon & chopstick set (6 persons) 깊이 3 · 높이 215 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Goldenbell ceramic spoon & chopstick set (6 persons) D 3 · H 215 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  chopst: ["Goldenbell ceramic spoon & chopstick set (6 persons) 높이 220 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Goldenbell ceramic spoon & chopstick set (6 persons) H 220 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  fork: ["Walco Mastaba 8 1/8in table fork 폭 25 · 높이 206 (나머지 치수 미공개)\nAcopa Hepburn 7 7/8in dinner fork 높이 200 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Walco Mastaba 8 1/8in table fork W 25 · H 206 (other sizes not published)\nAcopa Hepburn 7 7/8in dinner fork H 200 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  cutset: ["Minimum individual place setting (reference) 폭 610 · 깊이 533 (나머지 치수 미공개)\nStandard cover space (table-service training) 폭 610 · 깊이 381 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Minimum individual place setting (reference) W 610 · D 533 (other sizes not published)\nStandard cover space (table-service training) W 610 · D 381 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  pcupT: ["TPBI 6.5 oz paper cup 70×70×79\nHotpack 6.5 oz white paper cup 70×70×77\n검색 결과에 인용된 판매 페이지 치수", "TPBI 6.5 oz paper cup 70×70×79\nHotpack 6.5 oz white paper cup 70×70×77\nSizes as quoted from seller pages in search results"],
  cupdisp: ["San Jamar C4160WH pull-type water cup dispenser 높이 406 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "San Jamar C4160WH pull-type water cup dispenser H 406 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  inductR: ["Xiaomi Induction Cooker Lite 280×265×75\n검색 결과에 인용된 판매 페이지 치수", "Xiaomi Induction Cooker Lite 280×265×75\nSizes as quoted from seller pages in search results"],
  knifeC: ["Victorinox Fibrox 8in chef's knife 5.2063.20 폭 53 · 높이 335 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Victorinox Fibrox 8in chef's knife 5.2063.20 W 53 · H 335 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  knifeT: ["Acopa Blair 6 1/2in butter knife 높이 165 (나머지 치수 미공개)\nBon Chef S2217 Wave 7in butter knife 높이 178 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Acopa Blair 6 1/2in butter knife H 165 (other sizes not published)\nBon Chef S2217 Wave 7in butter knife H 178 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  turner: ["OXO Good Grips silicone flexible turner 76×38×305\n검색 결과에 인용된 판매 페이지 치수", "OXO Good Grips silicone flexible turner 76×38×305\nSizes as quoted from seller pages in search results"],
  teaset: ["Korean 3-person white porcelain tea set 높이 83 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Korean 3-person white porcelain tea set H 83 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  dishwasherT: ["Danby DDW621WDB 6-place countertop dishwasher 550×500×438\nMagic Chef MCSCD6B5 6-place countertop dishwasher 551×500×437\n검색 결과에 인용된 판매 페이지 치수", "Danby DDW621WDB 6-place countertop dishwasher 550×500×438\nMagic Chef MCSCD6B5 6-place countertop dishwasher 551×500×437\nSizes as quoted from seller pages in search results"],
  fwasteM: ["Minix The Plender Pro 2L 195×422×341\nCuckoo Eco Whale 2L 199×445×348\n검색 결과에 인용된 판매 페이지 치수", "Minix The Plender Pro 2L 195×422×341\nCuckoo Eco Whale 2L 199×445×348\nSizes as quoted from seller pages in search results"],
  fwasteMini: ["Minix The Plender (29CM listing) 170×365×290\n검색 결과에 인용된 판매 페이지 치수", "Minix The Plender (29CM listing) 170×365×290\nSizes as quoted from seller pages in search results"],
  toilet: ["American Standard Cadet 3 one-piece 2403.128 394×724×419\n검색 결과에 인용된 판매 페이지 치수", "American Standard Cadet 3 one-piece 2403.128 394×724×419\nSizes as quoted from seller pages in search results"],
  showerH: ["hansgrohe Unica shower bar Crometta 90 cm 높이 959 (나머지 치수 미공개)\nhansgrohe Crometta shower set 100 1jet with 65 cm bar 높이 669 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "hansgrohe Unica shower bar Crometta 90 cm H 959 (other sizes not published)\nhansgrohe Crometta shower set 100 1jet with 65 cm bar H 669 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  tbrush: ["Curaprox CS 5460 높이 180 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Curaprox CS 5460 H 180 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  flossP: ["Plackers Micro Mint flossers 높이 76 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Plackers Micro Mint flossers H 76 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  tongueP: ["JTI plastic tongue scraper 30×5×180\n검색 결과에 인용된 판매 페이지 치수", "JTI plastic tongue scraper 30×5×180\nSizes as quoted from seller pages in search results"],
  tongueS: ["Orku stainless steel tongue scraper 폭 24 · 높이 147 (나머지 치수 미공개)\nAyzeze U-shaped stainless tongue scraper 폭 38 · 높이 130 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Orku stainless steel tongue scraper W 24 · H 147 (other sizes not published)\nAyzeze U-shaped stainless tongue scraper W 38 · H 130 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  razor: ["Dalvey Signature razor (Mach3 head) 높이 145 (나머지 치수 미공개)\nGillette Mach3 (measured handle) 높이 113 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Dalvey Signature razor (Mach3 head) H 145 (other sizes not published)\nGillette Mach3 (measured handle) H 113 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  hdryJ: ["Dyson Airblade dB AB14 303×247×661\n검색 결과에 인용된 판매 페이지 치수", "Dyson Airblade dB AB14 303×247×661\nSizes as quoted from seller pages in search results"],
  hairironC: ["Conair Double Ceramic 1in curling iron 폭 25 · 깊이 25 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Conair Double Ceramic 1in curling iron W 25 · D 25 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  troll: ["Katrin 2-ply toilet roll 104749 115×115×117\n검색 결과에 인용된 판매 페이지 치수", "Katrin 2-ply toilet roll 104749 115×115×117\nSizes as quoted from seller pages in search results"],
  mopF: ["Vileda ActiveMax flat mop 폭 460 · 깊이 160 (나머지 치수 미공개)\nSwiffer Sweeper dry+wet 254×121×1219\n검색 결과에 인용된 판매 페이지 치수", "Vileda ActiveMax flat mop W 460 · D 160 (other sizes not published)\nSwiffer Sweeper dry+wet 254×121×1219\nSizes as quoted from seller pages in search results"],
  squeegee: ["Scotch-Brite bathroom squeegee 30 cm, telescopic 폭 300 · 높이 1200 (나머지 치수 미공개)\nScotch-Brite bathroom squeegee wiper 폭 300 · 높이 1290 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Scotch-Brite bathroom squeegee 30 cm, telescopic W 300 · H 1200 (other sizes not published)\nScotch-Brite bathroom squeegee wiper W 300 · H 1290 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  squeegeeL: ["Libman 191 18in flex blade floor squeegee 폭 457 · 높이 1321 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Libman 191 18in flex blade floor squeegee W 457 · H 1321 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  thermoW: ["Navien NR-40D room controller 폭 92 · 높이 120 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Navien NR-40D room controller W 92 · H 120 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  living: ["Beliani Waco coffee table 1100×550×420\nvidaXL coffee table solid oak 1100×550×400\n검색 결과에 인용된 판매 페이지 치수", "Beliani Waco coffee table 1100×550×420\nvidaXL coffee table solid oak 1100×550×400\nSizes as quoted from seller pages in search results"],
  coffeeD: ["Dare Studio Drum coffee table 920×920×300\nCoricraft Taj drum coffee table 900×900×400\n검색 결과에 인용된 판매 페이지 치수", "Dare Studio Drum coffee table 920×920×300\nCoricraft Taj drum coffee table 900×900×400\nSizes as quoted from seller pages in search results"],
  cafeR: ["Emeco CAFESQ-23 cafe table 600×600×723\nFermob Concorde Premium pedestal table Ø60 600×600×730\n검색 결과에 인용된 판매 페이지 치수", "Emeco CAFESQ-23 cafe table 600×600×723\nFermob Concorde Premium pedestal table Ø60 600×600×730\nSizes as quoted from seller pages in search results"],
  cafeLR: ["Gudbergnerger Solid 01 side table 500×500×450\nZocohome round teak table 50 cm 500×500×455\n검색 결과에 인용된 판매 페이지 치수", "Gudbergnerger Solid 01 side table 500×500×450\nZocohome round teak table 50 cm 500×500×455\nSizes as quoted from seller pages in search results"],
  cafeLS: ["Müller Small Living Vertiko Dice side table 450×450×450\nUnion Rustic DiGiovanni side table 450×450×400\n검색 결과에 인용된 판매 페이지 치수", "Müller Small Living Vertiko Dice side table 450×450×450\nUnion Rustic DiGiovanni side table 450×450×400\nSizes as quoted from seller pages in search results"],
  cafeLW: ["Fermob Sixties 로우 테이블 760×555×410\nHerman Miller Eames 와이어 베이스 로우 테이블 394×337×254\n검색 결과에 인용된 판매 페이지 치수", "Fermob Sixties low table 760×555×410\nHerman Miller Eames wire base low table 394×337×254\nSizes as quoted from seller pages in search results"],
  cafeB: ["Fermob Bistro table Ø60 600×600×740\n검색 결과에 인용된 판매 페이지 치수", "Fermob Bistro table Ø60 600×600×740\nSizes as quoted from seller pages in search results"],
  tvsL: ["IKEA BESTÅ TV bench 180x40x38 1800×400×380\n검색 결과에 인용된 판매 페이지 치수", "IKEA BESTÅ TV bench 180x40x38 1800×400×380\nSizes as quoted from seller pages in search results"],
  tvsS: ["IKEA BESTÅ TV bench 120x40x48 1200×400×480\n검색 결과에 인용된 판매 페이지 치수", "IKEA BESTÅ TV bench 120x40x48 1200×400×480\nSizes as quoted from seller pages in search results"],
  armchair: ["IKEA EKTORP armchair 1040×880×880\n검색 결과에 인용된 판매 페이지 치수", "IKEA EKTORP armchair 1040×880×880\nSizes as quoted from seller pages in search results"],
  sofa2: ["IKEA KLIPPAN 2-seat sofa 1800×880×660\n검색 결과에 인용된 판매 페이지 치수", "IKEA KLIPPAN 2-seat sofa 1800×880×660\nSizes as quoted from seller pages in search results"],
  sofa4: ["Canora Grey Millerville 4 seater sofa 2400×930×930\nIKEA STOCKHOLM 2025 4-seat sofa 폭 3080 · 깊이 990 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Canora Grey Millerville 4 seater sofa 2400×930×930\nIKEA STOCKHOLM 2025 4-seat sofa W 3080 · D 990 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  sbedH: ["계단 수납형 로우 로프트 침대 (트윈) 1060×2360×1100\n수납장·서랍·계단형 침대 (트윈) 1077×2370×1560\n기본 폭과 길이는 슈퍼싱글 매트리스에 계단을 더한 값\n검색 결과에 인용된 판매 페이지 치수", "Twin low loft bed with stair storage 1060×2360×1100\nTwin bed with cabinets, drawers and stairs 1077×2370×1560\nWidth and length here follow a super-single mattress plus the steps\nSizes as quoted from seller pages in search results"],
  sbedB: ["Living Spaces Kory twin reversible bookcase corner bed with underbed storage 1359×2248×953\nCostco Finlandia bookshelf-type storage bed frame (Super Single) 1160×2208×1145\n검색 결과에 인용된 판매 페이지 치수", "Living Spaces Kory twin reversible bookcase corner bed with underbed storage 1359×2248×953\nCostco Finlandia bookshelf-type storage bed frame (Super Single) 1160×2208×1145\nSizes as quoted from seller pages in search results"],
  dhBall: ["Elegant Home Fashions over-the-door 5 hook rack with porcelain balls 391×133×279\nHome Depot over-the-door steel rack with porcelain ball hooks (spec sheet) 457×127×191\n검색 결과에 인용된 판매 페이지 치수", "Elegant Home Fashions over-the-door 5 hook rack with porcelain balls 391×133×279\nHome Depot over-the-door steel rack with porcelain ball hooks (spec sheet) 457×127×191\nSizes as quoted from seller pages in search results"],
  magS: ["Zin Home Aesop brown leather magazine rack 502×349×502\nCarl Auböck leather sling brass magazine rack (1950s) 470×279×508\n검색 결과에 인용된 판매 페이지 치수", "Zin Home Aesop brown leather magazine rack 502×349×502\nCarl Auböck leather sling brass magazine rack (1950s) 470×279×508\nSizes as quoted from seller pages in search results"],
  magL: ["Yamazaki Home Tower leaning storage ladder 660×250×1600\nTarget leaning blanket ladder 489×133×1664\n검색 결과에 인용된 판매 페이지 치수", "Yamazaki Home Tower leaning storage ladder 660×250×1600\nTarget leaning blanket ladder 489×133×1664\nSizes as quoted from seller pages in search results"],
  magW: ["Displays2go 3-shelf wire newspaper rack (P-8079) 401×343×1092\n검색 결과에 인용된 판매 페이지 치수", "Displays2go 3-shelf wire newspaper rack (P-8079) 401×343×1092\nSizes as quoted from seller pages in search results"],
  magA: ["ETwoodCrafts organic wooden slatted arch magazine rack 610×305×1067\n검색 결과에 인용된 판매 페이지 치수", "ETwoodCrafts organic wooden slatted arch magazine rack 610×305×1067\nSizes as quoted from seller pages in search results"],
  magC: ["The Library Store oak periodical unit, 1 base + 2 sloped shelves 508×305×1067\nSouthwest Solutions sloped library display shelving, single-sided 914×305×1937\n검색 결과에 인용된 판매 페이지 치수", "The Library Store oak periodical unit, 1 base + 2 sloped shelves 508×305×1067\nSouthwest Solutions sloped library display shelving, single-sided 914×305×1937\nSizes as quoted from seller pages in search results"],
  dispW: ["Shopfitting Warehouse black retail wall shelving with LED lighting 1250×500×2100\n검색 결과에 인용된 판매 페이지 치수", "Shopfitting Warehouse black retail wall shelving with LED lighting 1250×500×2100\nSizes as quoted from seller pages in search results"],
  dispM: ["TRINITY black 4-tier steel wire shelving 914×356×1372\nStyle Selections 4-tier black metal wire shelving 907×356×1346\n검색 결과에 인용된 판매 페이지 치수", "TRINITY black 4-tier steel wire shelving 914×356×1372\nStyle Selections 4-tier black metal wire shelving 907×356×1346\nSizes as quoted from seller pages in search results"],
  dispC: ["Southwest Solutions sloped library display shelving, single-sided 914×305×1937\n검색 결과에 인용된 판매 페이지 치수", "Southwest Solutions sloped library display shelving, single-sided 914×305×1937\nSizes as quoted from seller pages in search results"],
  dispA: ["Uline H-2519 acrylic wall-mount magazine rack, 9-pocket 787×51×991\nSafco 5603CL Reveal 9-compartment wall display rack 762×51×933\n검색 결과에 인용된 판매 페이지 치수", "Uline H-2519 acrylic wall-mount magazine rack, 9-pocket 787×51×991\nSafco 5603CL Reveal 9-compartment wall display rack 762×51×933\nSizes as quoted from seller pages in search results"],
  wmirR: ["IKEA RAGGARÖN mirror 60x90 폭 600 · 높이 900 (나머지 치수 미공개)\nZara Home rectangular wall mirror with wooden frame 90x60 600×30×900\n검색 결과에 인용된 판매 페이지 치수", "IKEA RAGGARÖN mirror 60x90 W 600 · H 900 (other sizes not published)\nZara Home rectangular wall mirror with wooden frame 90x60 600×30×900\nSizes as quoted from seller pages in search results"],
  wmirO: ["Dunelm Sutton oval wall mirror 550×45×900\nBeliani Besson oval steel wall mirror 550×30×900\n검색 결과에 인용된 판매 페이지 치수", "Dunelm Sutton oval wall mirror 550×45×900\nBeliani Besson oval steel wall mirror 550×30×900\nSizes as quoted from seller pages in search results"],
  wmirC: ["Dunelm metal cog edged round wall mirror 70cm 700×30×700\nDunelm triple edge round wall mirror 70cm 700×25×700\n검색 결과에 인용된 판매 페이지 치수", "Dunelm metal cog edged round wall mirror 70cm 700×30×700\nDunelm triple edge round wall mirror 70cm 700×25×700\nSizes as quoted from seller pages in search results"],
  wmirF: ["Lamps Plus Galvin 24x36 frameless beveled wall mirror 610×13×914\n검색 결과에 인용된 판매 페이지 치수", "Lamps Plus Galvin 24x36 frameless beveled wall mirror 610×13×914\nSizes as quoted from seller pages in search results"],
  softbox1: ["NEEWER NK200 24x24in softbox kit (per light) 600×600×2100\n검색 결과에 인용된 판매 페이지 치수", "NEEWER NK200 24x24in softbox kit (per light) 600×600×2100\nSizes as quoted from seller pages in search results"],
  softbox4: ["VEVOR 소프트박스 키트, 조명 1개 폭 508 · 높이 660–2030 (갓 508 × 711)\nSmallRig RA-S200 스탠드 다리 벌림 600 · 높이 2000\n전체 폭은 조명 4개를 사람 둘레에 놓은 배치\n검색 결과에 인용된 판매 페이지 치수", "VEVOR softbox kit, one light W 508 · H 660–2030 (box 508 × 711)\nSmallRig RA-S200 stand, leg spread 600 · H 2000\nThe overall width is four lights set round the person\nSizes as quoted from seller pages in search results"],
  lboxXL: ["StoreStack 85 litre storage box (RB11090) 660×440×390\nFellowes ProStore 85L storage box 660×450×390\n검색 결과에 인용된 판매 페이지 치수", "StoreStack 85 litre storage box (RB11090) 660×440×390\nFellowes ProStore 85L storage box 660×450×390\nSizes as quoted from seller pages in search results"],
  jerry5: ["Hünersdorff 5 L HDPE jerrycan (UN) 195×145×252\nAvantor narrow-neck 5 L jerrycan 192×145×251\n검색 결과에 인용된 판매 페이지 치수", "Hünersdorff 5 L HDPE jerrycan (UN) 195×145×252\nAvantor narrow-neck 5 L jerrycan 192×145×251\nSizes as quoted from seller pages in search results"],
  jerry20: ["Pressol HDPE army fuel can 20 L 350×175×480\n검색 결과에 인용된 판매 페이지 치수", "Pressol HDPE army fuel can 20 L 350×175×480\nSizes as quoted from seller pages in search results"],
  xtS: ["Puleo 2 ft pre-lit tabletop tree 406×406×610\nVickerman 2 ft Felton pine tabletop tree 356×356×610\n검색 결과에 인용된 판매 페이지 치수", "Puleo 2 ft pre-lit tabletop tree 406×406×610\nVickerman 2 ft Felton pine tabletop tree 356×356×610\nSizes as quoted from seller pages in search results"],
  xtL: ["Northlight 20' Olympia pine commercial tower tree 3658×3658×6096\nNorthlight 20' Everest fir commercial tower tree 3048×3048×6096\n검색 결과에 인용된 판매 페이지 치수", "Northlight 20' Olympia pine commercial tower tree 3658×3658×6096\nNorthlight 20' Everest fir commercial tower tree 3048×3048×6096\nSizes as quoted from seller pages in search results"],
  giftM: ["Magnetic-lid gift box 9.5x7x4 in (outside) 241×178×102\nPACKHOME gift box with lid 9x6.5x3.8 in 229×165×97\n검색 결과에 인용된 판매 페이지 치수", "Magnetic-lid gift box 9.5x7x4 in (outside) 241×178×102\nPACKHOME gift box with lid 9x6.5x3.8 in 229×165×97\nSizes as quoted from seller pages in search results"],
  giftL: ["Large black magnetic gift box 13.5x10x3.5 in 343×254×89\nUline Deluxe Gift Box 14x14x6 (S-13213) 356×356×152\n검색 결과에 인용된 판매 페이지 치수", "Large black magnetic gift box 13.5x10x3.5 in 343×254×89\nUline Deluxe Gift Box 14x14x6 (S-13213) 356×356×152\nSizes as quoted from seller pages in search results"],
  giftT: ["Nashville Wraps 6단 선물상자 탑 203×203×419 (안치수 합, 리본 제외)\n검색 결과에 인용된 판매 페이지 치수", "Nashville Wraps 6-piece gift box tower 203×203×419 (inside sizes added up, without the bow)\nSizes as quoted from seller pages in search results"],
  rose5: ["텔레플로라코리아 빨간장미 5송이 꽃다발 폭 200 · 높이 450 (깊이 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Teleflora Korea bouquet of 5 red roses W 200 · H 450 (depth not published)\nSizes as quoted from seller pages in search results"],
  rose10: ["Costco Korea fresh rose bouquet, 10 stems 150×100×550\nMaison Lachaume Le Bouquet Rouge size I (10 roses + foliage) 370×370×360\n검색 결과에 인용된 판매 페이지 치수", "Costco Korea fresh rose bouquet, 10 stems 150×100×550\nMaison Lachaume Le Bouquet Rouge size I (10 roses + foliage) 370×370×360\nSizes as quoted from seller pages in search results"],
  rose100: ["Odeal a Rose 100 red roses 508×508×610\nBosii's Flowers Crimson Grandeur (100 roses) 1000×1000×700\n검색 결과에 인용된 판매 페이지 치수", "Odeal a Rose 100 red roses 508×508×610\nBosii's Flowers Crimson Grandeur (100 roses) 1000×1000×700\nSizes as quoted from seller pages in search results"],
  calWall: ["AT-A-GLANCE PM2-28 12x17 monthly wall calendar 폭 305 · 높이 432 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "AT-A-GLANCE PM2-28 12x17 monthly wall calendar W 305 · H 432 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  towelF: ["이케아 VÅGSJÖN 목욕수건 70×140 (접어 포장한 크기) 310×150×100\n검색 결과에 인용된 판매 페이지 치수", "IKEA VÅGSJÖN bath towel 70×140 (folded, as packed) 310×150×100\nSizes as quoted from seller pages in search results"],
  towelK: ["이케아 VÅGSJÖN 목욕수건 (접어 포장한 크기) 310×150×100, 3장을 쌓은 높이\n검색 결과에 인용된 판매 페이지 치수", "IKEA VÅGSJÖN bath towel (folded, as packed) 310×150×100, three stacked here\nSizes as quoted from seller pages in search results"],
  binO: ["Staples round open-top plastic wastebasket 2.8 gal 254×254×286\n검색 결과에 인용된 판매 페이지 치수", "Staples round open-top plastic wastebasket 2.8 gal 254×254×286\nSizes as quoted from seller pages in search results"],
  tailcomb: ["KISS Colors & Care rat tail comb 폭 25 · 높이 235 (나머지 치수 미공개)\nSibel Carbon Line pintail comb 높이 232 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "KISS Colors & Care rat tail comb W 25 · H 235 (other sizes not published)\nSibel Carbon Line pintail comb H 232 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  paddleR: ["OXX Haircare styling oval paddle brush 79×43×231\n검색 결과에 인용된 판매 페이지 치수", "OXX Haircare styling oval paddle brush 79×43×231\nSizes as quoted from seller pages in search results"],
  paddleS: ["Aveda wooden paddle brush 폭 86 · 높이 251 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Aveda wooden paddle brush W 86 · H 251 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  ventS: ["Kent LPF2 Pure Flow large vented paddle brush 폭 85 · 높이 240 (나머지 치수 미공개)\nKent KCR2 Create cushion vented paddle 폭 50 · 높이 235 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Kent LPF2 Pure Flow large vented paddle brush W 85 · H 240 (other sizes not published)\nKent KCR2 Create cushion vented paddle W 50 · H 235 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  mbrushK: ["Violette_FR Le Kabuki complexion brush 35×35×65\nParisax Terre de Soleil kabuki brush 30×30×60\n검색 결과에 인용된 판매 페이지 치수", "Violette_FR Le Kabuki complexion brush 35×35×65\nParisax Terre de Soleil kabuki brush 30×30×60\nSizes as quoted from seller pages in search results"],
  mbrushE: ["MAC 217S blending brush 높이 175 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "MAC 217S blending brush H 175 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  hmirrorR: ["RAGUPEL round hand mirror with handle 119×10×216\nWood-handle round hand mirror 160×8×290\n검색 결과에 인용된 판매 페이지 치수", "RAGUPEL round hand mirror with handle 119×10×216\nWood-handle round hand mirror 160×8×290\nSizes as quoted from seller pages in search results"],
  nailS: ["essie nail polish 13.5 ml square bottle 29×29×90\n검색 결과에 인용된 판매 페이지 치수", "essie nail polish 13.5 ml square bottle 29×29×90\nSizes as quoted from seller pages in search results"],
  nailRC: ["Azar Displays 2-tier cosmetic display (222882) 305×216×165\nAzar Displays 3-tier 21-compartment counter display (222988) 305×203×267\n검색 결과에 인용된 판매 페이지 치수", "Azar Displays 2-tier cosmetic display (222882) 305×216×165\nAzar Displays 3-tier 21-compartment counter display (222988) 305×203×267\nSizes as quoted from seller pages in search results"],
  nailRS: ["Azar Displays 2-tier cosmetic display (222882) 305×216×165\n검색 결과에 인용된 판매 페이지 치수", "Azar Displays 2-tier cosmetic display (222882) 305×216×165\nSizes as quoted from seller pages in search results"],
  lighterC: ["BIC Multi-Purpose lighter 폭 45 · 높이 293 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "BIC Multi-Purpose lighter W 45 · H 293 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  incS: ["Satya Nag Champa incense stick 높이 220 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Satya Nag Champa incense stick H 220 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  incB: ["HEM hexagon incense box (20 sticks) 35×27×250\n검색 결과에 인용된 판매 페이지 치수", "HEM hexagon incense box (20 sticks) 35×27×250\nSizes as quoted from seller pages in search results"],
  hbell: ["1930s vintage schoolhouse hand bell 102×102×197\nAntique English brass hand bell, mahogany handle 114×114×191\n검색 결과에 인용된 판매 페이지 치수", "1930s vintage schoolhouse hand bell 102×102×197\nAntique English brass hand bell, mahogany handle 114×114×191\nSizes as quoted from seller pages in search results"],
  cpencil: ["Faber-Castell Polychromos tin of 12 (110012) 185×105×11\n검색 결과에 인용된 판매 페이지 치수", "Faber-Castell Polychromos tin of 12 (110012) 185×105×11\nSizes as quoted from seller pages in search results"],
  pastel: ["Pentel Arts oil pastels 16 (PHN16) 171×84×16\n검색 결과에 인용된 판매 페이지 치수", "Pentel Arts oil pastels 16 (PHN16) 171×84×16\nSizes as quoted from seller pages in search results"],
  palS: ["Reeves large rectangular watercolor palette 폭 343 · 깊이 238 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Reeves large rectangular watercolor palette W 343 · D 238 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  palR: ["Creative Mark deluxe wood palette, oval 12x16 폭 406 · 깊이 305 (나머지 치수 미공개)\nKingart oval wooden palette 높이 5 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Creative Mark deluxe wood palette, oval 12x16 W 406 · D 305 (other sizes not published)\nKingart oval wooden palette H 5 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  hpbrush: ["Wooster 4412-2 2in flat sash brush 51×14×312\n검색 결과에 인용된 판매 페이지 치수", "Wooster 4412-2 2in flat sash brush 51×14×312\nSizes as quoted from seller pages in search results"],
  carF: ["Hyundai Sonata (2026, AU) 1860×4910×1445\nToyota Camry (XV80) 1840×4885×1445\n검색 결과에 인용된 판매 페이지 치수", "Hyundai Sonata (2026, AU) 1860×4910×1445\nToyota Camry (XV80) 1840×4885×1445\nSizes as quoted from seller pages in search results"],
  planeF: ["International first class seat (range) 폭 890 · 깊이 2390 (나머지 치수 미공개)\nJAL SUITE (B777, first) 폭 840 · 깊이 1990 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "International first class seat (range) W 890 · D 2390 (other sizes not published)\nJAL SUITE (B777, first) W 840 · D 1990 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  planeT: ["Shinkansen N700S Green car seat 폭 480 · 깊이 1160 (나머지 치수 미공개)\nShinkansen E5 Green car seat 폭 475 · 깊이 1160 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Shinkansen N700S Green car seat W 480 · D 1160 (other sizes not published)\nShinkansen E5 Green car seat W 475 · D 1160 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  ballSoc: ["Size 5 football (Laws of the Game) 223×223×223\n검색 결과에 인용된 판매 페이지 치수", "Size 5 football (Laws of the Game) 223×223×223\nSizes as quoted from seller pages in search results"],
  pitch: ["FIFA recommended pitch 105000×68000×2440\n검색 결과에 인용된 판매 페이지 치수", "FIFA recommended pitch 105000×68000×2440\nSizes as quoted from seller pages in search results"],
  ballBas: ["Size 7 basketball 245×245×245\n검색 결과에 인용된 판매 페이지 치수", "Size 7 basketball 245×245×245\nSizes as quoted from seller pages in search results"],
  bcourt: ["FIBA court 28000×15000×3950\n검색 결과에 인용된 판매 페이지 치수", "FIBA court 28000×15000×3950\nSizes as quoted from seller pages in search results"],
  racket: ["ITF racket limits / standard 27 in racket 폭 317 · 높이 737 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "ITF racket limits / standard 27 in racket W 317 · H 737 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  tennis: ["ITF tennis court 10970×23770×1070\n검색 결과에 인용된 판매 페이지 치수", "ITF tennis court 10970×23770×1070\nSizes as quoted from seller pages in search results"],
  ballShu: ["Feather shuttlecock (BWF spec) 폭 68 · 깊이 68 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Feather shuttlecock (BWF spec) W 68 · D 68 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  bdcourt: ["BWF badminton court 6100×13400×1550\n검색 결과에 인용된 판매 페이지 치수", "BWF badminton court 6100×13400×1550\nSizes as quoted from seller pages in search results"],
  ballPing: ["ITTF 40 mm ball 40×40×40\n검색 결과에 인용된 판매 페이지 치수", "ITTF 40 mm ball 40×40×40\nSizes as quoted from seller pages in search results"],
  pbat: ["Butterfly Freitas ALC FL blade 150×25×257\nDecathlon TTW 900 ALL blade 150×5×257\n검색 결과에 인용된 판매 페이지 치수", "Butterfly Freitas ALC FL blade 150×25×257\nDecathlon TTW 900 ALL blade 150×5×257\nSizes as quoted from seller pages in search results"],
  ballGolf: ["Rules of Golf minimum ball 43×43×43\n검색 결과에 인용된 판매 페이지 치수", "Rules of Golf minimum ball 43×43×43\nSizes as quoted from seller pages in search results"],
  golfclub: ["Golf club shaft length range 높이 1219 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Golf club shaft length range H 1219 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  green: ["Average US putting green (USGA study)  (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Average US putting green (USGA study)  (other sizes not published)\nSizes as quoted from seller pages in search results"],
  minigolf: ["WMF standard eternit (miniaturegolf) lane 폭 900 · 깊이 6250 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "WMF standard eternit (miniaturegolf) lane W 900 · D 6250 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  bowlane: ["USBC ten-pin lane 폭 1524 · 깊이 22860 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "USBC ten-pin lane W 1524 · D 22860 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  puck: ["Standard ice hockey puck 76×76×25\n검색 결과에 인용된 판매 페이지 치수", "Standard ice hockey puck 76×76×25\nSizes as quoted from seller pages in search results"],
  rink: ["IIHF rink 60000×30000×1220\n검색 결과에 인용된 판매 페이지 치수", "IIHF rink 60000×30000×1220\nSizes as quoted from seller pages in search results"],
  bglove: ["Everlast Pro Style Training Gloves 16 oz 173×122×351\nRDX KARA 16 oz 폭 158 · 높이 350 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Everlast Pro Style Training Gloves 16 oz 173×122×351\nRDX KARA 16 oz W 158 · H 350 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  bring: ["Standard boxing ring 7300×7300×2720\n검색 결과에 인용된 판매 페이지 치수", "Standard boxing ring 7300×7300×2720\nSizes as quoted from seller pages in search results"],
  ballBase: ["MLB baseball 75×75×75\n검색 결과에 인용된 판매 페이지 치수", "MLB baseball 75×75×75\nSizes as quoted from seller pages in search results"],
  mitt: ["Rawlings Heart of the Hide 11.5 in 높이 292 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Rawlings Heart of the Hide 11.5 in H 292 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  ballfield: ["Jamsil Baseball Stadium, Seoul 141400×125000×2600\n검색 결과에 인용된 판매 페이지 치수", "Jamsil Baseball Stadium, Seoul 141400×125000×2600\nSizes as quoted from seller pages in search results"],
  thunder: ["Inflatable thunder stick (4imprint) 101×101×580\nGOGO Thunder Sticks 102×102×597\n검색 결과에 인용된 판매 페이지 치수", "Inflatable thunder stick (4imprint) 101×101×580\nGOGO Thunder Sticks 102×102×597\nSizes as quoted from seller pages in search results"],
  pilCad: ["Merrithew STOTT PILATES Cadillac/Trapeze Table 2261×914×2108\nGratz Aluminum Cadillac 2083×648×2038\n검색 결과에 인용된 판매 페이지 치수", "Merrithew STOTT PILATES Cadillac/Trapeze Table 2261×914×2108\nGratz Aluminum Cadillac 2083×648×2038\nSizes as quoted from seller pages in search results"],
  pilBar: ["Balanced Body Ladder Barrel 1200×622×965\nGratz Ladder Barrel 1100×820×950\n검색 결과에 인용된 판매 페이지 치수", "Balanced Body Ladder Barrel 1200×622×965\nGratz Ladder Barrel 1100×820×950\nSizes as quoted from seller pages in search results"],
  frollS: ["Rogue High Density Foam Roller 18 in 457×152×152\nMind Reader 18 in round foam roller 451×152×152\n검색 결과에 인용된 판매 페이지 치수", "Rogue High Density Foam Roller 18 in 457×152×152\nMind Reader 18 in round foam roller 451×152×152\nSizes as quoted from seller pages in search results"],
  trampSR: ["Leaps & Rebounds 40 in mini trampoline 1016×1016×330\nUpper Bounce 40 in hexagonal 1016×1016×305\n검색 결과에 인용된 판매 페이지 치수", "Leaps & Rebounds 40 in mini trampoline 1016×1016×330\nUpper Bounce 40 in hexagonal 1016×1016×305\nSizes as quoted from seller pages in search results"],
  trampLR: ["SereneLife 12 ft trampoline with net 3658×3658×2700\nYourYard 12 ft round with enclosure 3658×3658×2804\n검색 결과에 인용된 판매 페이지 치수", "SereneLife 12 ft trampoline with net 3658×3658×2700\nYourYard 12 ft round with enclosure 3658×3658×2804\nSizes as quoted from seller pages in search results"],
  trampLS: ["10 x 10 ft square trampoline (Walmart listing) 3048×3048×2591\nSkywalker 13 ft square with enclosure 3962×3962×2743\n검색 결과에 인용된 판매 페이지 치수", "10 x 10 ft square trampoline (Walmart listing) 3048×3048×2591\nSkywalker 13 ft square with enclosure 3962×3962×2743\nSizes as quoted from seller pages in search results"],
  bow: ["Olympic recurve, 25 in riser + medium limbs 높이 1727 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Olympic recurve, 25 in riser + medium limbs H 1727 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  pistol: ["Walther LP500 (10 m air pistol) 50×420×140\nISSF air pistol size box 50×420×200\n검색 결과에 인용된 판매 페이지 치수", "Walther LP500 (10 m air pistol) 50×420×140\nISSF air pistol size box 50×420×200\nSizes as quoted from seller pages in search results"],
  rifle300: ["Bleiker 300m 소총 길이 1260\nBleiker 300m Rifle Standard 길이 1200\n콘크리트 사격대 앞폭 762 · 길이 1234 (AccurateShooter 실측 글)\n검색 결과에 인용된 치수", "Bleiker 300 m match rifle L 1260\nBleiker 300m Rifle Standard L 1200\nConcrete shooting bench 762 wide in front · 1234 long (measured, AccurateShooter forum)\nSizes as quoted in search results"],
  ringA: ["Intex Giant Tire swim tube 36 in 폭 910 · 높이 910 (나머지 치수 미공개)\nDecathlon large pool ring 92 cm 폭 920 · 높이 920 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Intex Giant Tire swim tube 36 in W 910 · H 910 (other sizes not published)\nDecathlon large pool ring 92 cm W 920 · H 920 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  ringK: ["Intex Lively Print Swim Ring 59230EP (ages 3-6) 폭 510 · 높이 510 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Intex Lively Print Swim Ring 59230EP (ages 3-6) W 510 · H 510 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  pool6: ["Gocheok Sky Dome sports center adult pool, Seoul 14000×25000×1200\nWorld Aquatics lane width 15000×25000×1350\n검색 결과에 인용된 판매 페이지 치수", "Gocheok Sky Dome sports center adult pool, Seoul 14000×25000×1200\nWorld Aquatics lane width 15000×25000×1350\nSizes as quoted from seller pages in search results"],
  dive3: ["World Aquatics springboard 500×4880×3000\n검색 결과에 인용된 판매 페이지 치수", "World Aquatics springboard 500×4880×3000\nSizes as quoted from seller pages in search results"],
  dive5: ["World Aquatics 5 m platform (P-5) 2900×6000×5000\n검색 결과에 인용된 판매 페이지 치수", "World Aquatics 5 m platform (P-5) 2900×6000×5000\nSizes as quoted from seller pages in search results"],
  dive10: ["World Aquatics 10 m platform (P-10) 3000×6000×10000\n검색 결과에 인용된 판매 페이지 치수", "World Aquatics 10 m platform (P-10) 3000×6000×10000\nSizes as quoted from seller pages in search results"],
  petbowl2: ["PetRageous Designs Set The Table wire stand, small 330×152×108\nWhisker City Melamine Cat Head Double Diner 286×127×64\n검색 결과에 인용된 판매 페이지 치수", "PetRageous Designs Set The Table wire stand, small 330×152×108\nWhisker City Melamine Cat Head Double Diner 286×127×64\nSizes as quoted from seller pages in search results"],
  balconyR: ["Diomet 걸어 나가는 금속 발코니 최대 폭 2400 · 돌출 1200\nPremier Glass 원형 발코니 지름 1250 · 1500\n검색 결과에 인용된 판매 페이지 치수", "Diomet walk-out metal balcony up to W 2400 · projection 1200\nPremier Glass round walk-on balcony Ø1250 · Ø1500\nSizes as quoted from seller pages in search results"],
  elevC8: ["KONE MonoSpace 500 DX, 630 kg / 8 persons 1100×1400×2200\nWittur luxury car, 630 kg / 8 persons 1100×1400×2200\n검색 결과에 인용된 판매 페이지 치수", "KONE MonoSpace 500 DX, 630 kg / 8 persons 1100×1400×2200\nWittur luxury car, 630 kg / 8 persons 1100×1400×2200\nSizes as quoted from seller pages in search results"],
  elevC17: ["TK Elevator synergy 200, 1275 kg / 17 persons 폭 2000 · 깊이 1400 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "TK Elevator synergy 200, 1275 kg / 17 persons W 2000 · D 1400 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  elevBed: ["TK Elevator EOX, 1600 kg / 21 persons (bed size) 1400×2400×2200\n검색 결과에 인용된 판매 페이지 치수", "TK Elevator EOX, 1600 kg / 21 persons (bed size) 1400×2400×2200\nSizes as quoted from seller pages in search results"],
  elevcall: ["KONE signalization hall station 102×19×348\n검색 결과에 인용된 판매 페이지 치수", "KONE signalization hall station 102×19×348\nSizes as quoted from seller pages in search results"],
  ropepost: ["몬투어 라인 크라운탑 로프 차단봉 기둥 높이 39in (991) · 밑판 지름 14in (356) · 기둥 지름 2in (51) · 로프 6ft (1829)\n로렌스 메탈 어른탑 로프 차단봉 높이 38½in (978) · 밑판 지름 11½in (292) · 기둥 지름 2in (51)\n기둥 간격은 로프 길이에 맞춘 추정값", "Montour Line crown-top rope post 39 in (991) high, base 14 in (356), tube 2 in (51), rope 6 ft (1829)\nLawrence Metal urn-top post 38½ in (978) high, base 11½ in (292), tube 2 in (51)\nThe gap between posts is an estimate from the rope length"],
  beltpost: ["텐세이터 벨트 차단봉 높이 1016 · 지름 356 · 벨트 2300\nAJ 프로덕츠 벨트 차단봉 높이 975 · 벨트 2300\n기둥 간격은 벨트 길이 안에서 잡은 추정값", "Tensator belt barrier 1016 high, Ø356, belt 2300\nAJ Products belt barrier 975 high, belt 2300\nThe gap between posts is an estimate within the belt length"],
  fenceC: ["First Fence standard crowd control barrier 2300×452×1100\n검색 결과에 인용된 판매 페이지 치수", "First Fence standard crowd control barrier 2300×452×1100\nSizes as quoted from seller pages in search results"],
  fenceM: ["Fenceweb V mesh fence 5/5, 50x200 mesh 폭 2506 · 높이 1230 (나머지 치수 미공개)\nFirst Fence V mesh sheets 높이 1230 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Fenceweb V mesh fence 5/5, 50x200 mesh W 2506 · H 1230 (other sizes not published)\nFirst Fence V mesh sheets H 1230 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  fenceE: ["Lochrin ExGUARD expanded metal security fence 폭 3000 · 높이 1800 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Lochrin ExGUARD expanded metal security fence W 3000 · H 1800 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  fenceE2: ["Lochrin ExGUARD expanded metal security fence (tallest panel) 폭 3000 · 높이 2400 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Lochrin ExGUARD expanded metal security fence (tallest panel) W 3000 · H 2400 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  cardtermF: ["Clover Mini 3 (8in screen) 210×170×107\n검색 결과에 인용된 판매 페이지 치수", "Clover Mini 3 (8in screen) 210×170×107\nSizes as quoted from seller pages in search results"],
  cardtermU: ["Clover Mini (gen 1/2) 203×95×164\n검색 결과에 인용된 판매 페이지 치수", "Clover Mini (gen 1/2) 203×95×164\nSizes as quoted from seller pages in search results"],
  banquetL: ["Flash Furniture YT-WRFT72-TBL-GG 72in round banquet table (seats up to 10) 1829×1829×762\nRound walnut pedestal table with built-in lazy susan 1829×1829×762\n검색 결과에 인용된 판매 페이지 치수", "Flash Furniture YT-WRFT72-TBL-GG 72in round banquet table (seats up to 10) 1829×1829×762\nRound walnut pedestal table with built-in lazy susan 1829×1829×762\nSizes as quoted from seller pages in search results"],
  tconeM: ["Work Area Protection W28PVCS 28in cone, 7 lb 387×387×711\nXpose Safety OTC28-6-1-X 28in cone 364×364×711\n검색 결과에 인용된 판매 페이지 치수", "Work Area Protection W28PVCS 28in cone, 7 lb 387×387×711\nXpose Safety OTC28-6-1-X 28in cone 364×364×711\nSizes as quoted from seller pages in search results"],
  tconeL: ["36in traffic cone, 10 lb base, double bands (466365010MM) 387×387×914\nCortina DW Series 36in cone 03-500-08LI 365×365×914\n검색 결과에 인용된 판매 페이지 치수", "36in traffic cone, 10 lb base, double bands (466365010MM) 387×387×914\nCortina DW Series 36in cone 03-500-08LI 365×365×914\nSizes as quoted from seller pages in search results"],
  gateW: ["Gunnebo Metro Swing Gate (wide passage) 높이 940 (나머지 치수 미공개)\nVix Smart Gates (wide aisle)  (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Gunnebo Metro Swing Gate (wide passage) H 940 (other sizes not published)\nVix Smart Gates (wide aisle)  (other sizes not published)\nSizes as quoted from seller pages in search results"],
  strap: ["HUG Technik hanging strap (Halteschlaufe) for coaches/light rail 높이 673 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "HUG Technik hanging strap (Halteschlaufe) for coaches/light rail H 673 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  psd: ["Seoul subway design standard, platform screen door 폭 2000 · 높이 2000 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Seoul subway design standard, platform screen door W 2000 · H 2000 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  busbell: ["EAO Series 84 하차벨 (지름 35 봉용) 높이 111 · 깊이 39\n봉 높이는 저상버스 표준모델 기준의 차내 천장 높이 2100 이상에 맞춤\n검색 결과에 인용된 자료", "EAO Series 84 stop button (for a 35 mm pole) H 111 · D 39\nThe pole runs floor to ceiling: 2100 or more in the Korean low-floor bus standard\nAs quoted in search results"],
  busseat: ["Kiel IDEO double seat 폭 880 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Kiel IDEO double seat W 880 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  trafficC: ["GE 16in pedestrian countdown LED module 폭 406 · 높이 449 (나머지 치수 미공개)\nBoston BTD pedestrian signal housing spec (max) 470×229×476\n검색 결과에 인용된 판매 페이지 치수", "GE 16in pedestrian countdown LED module W 406 · H 449 (other sizes not published)\nBoston BTD pedestrian signal housing spec (max) 470×229×476\nSizes as quoted from seller pages in search results"],
  trafficV: ["McCain 12in vehicle signal section 343×178×343\nKorean signal mounting height (KoreaScience paper) 높이 4500 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "McCain 12in vehicle signal section 343×178×343\nKorean signal mounting height (KoreaScience paper) H 4500 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  trafficD: ["서울시 신호등주 규격 부착대 길이 9000 (300mm-9m)\n유니온씨티 교통신호등주 기둥 높이 7000 · 8000, 부착대 3000–11000\n교통신호기 설치·관리 매뉴얼: 신호등면 아래 끝은 노면에서 4500 이상\n검색 결과에 인용된 자료", "Seoul signal pole standard, arm length 9000 (300mm-9m type)\nUnion City traffic signal pole 7000 or 8000 high, arm 3000–11000\nTraffic signal manual: the signal's lower edge at least 4500 above the road\nAs quoted in search results"],
  vlift: ["Bruno VPL-3200 vertical platform lift 914×1219×1067\n검색 결과에 인용된 판매 페이지 치수", "Bruno VPL-3200 vertical platform lift 914×1219×1067\nSizes as quoted from seller pages in search results"],
  rmirS: ["Bennett DuraVision DeLuxe 600mm acrylic traffic mirror 18066C 폭 600 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Bennett DuraVision DeLuxe 600mm acrylic traffic mirror 18066C W 600 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  rmirL: ["RSEA 1000mm outdoor convex mirror with visor 6495P 폭 1000 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "RSEA 1000mm outdoor convex mirror with visor 6495P W 1000 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  rsignT: ["Vienna Convention danger warning sign (equilateral triangle) 폭 900 · 높이 900 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Vienna Convention danger warning sign (equilateral triangle) W 900 · H 900 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  rsignS: ["Vienna Convention give-way sign (inverted triangle) 폭 900 · 높이 900 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Vienna Convention give-way sign (inverted triangle) W 900 · H 900 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  rsignD: ["Vienna Convention mandatory sign 폭 600 · 높이 600 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Vienna Convention mandatory sign W 600 · H 600 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  pbayC: ["Korea Parking Act Enforcement Rule art.3 parking unit (경형) 폭 2000 · 깊이 3600 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Korea Parking Act Enforcement Rule art.3 parking unit (경형) W 2000 · D 3600 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  pbayS: ["Korea Parking Act Enforcement Rule art.3 parking unit (일반형) 폭 2500 · 깊이 5000 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Korea Parking Act Enforcement Rule art.3 parking unit (일반형) W 2500 · D 5000 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  pbayW: ["Korea Parking Act Enforcement Rule art.3 parking unit (확장형) 폭 2600 · 깊이 5200 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Korea Parking Act Enforcement Rule art.3 parking unit (확장형) W 2600 · D 5200 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  pbayL: ["홍콩 계획기준 버스·대형버스 주차구획 폭 3500 · 길이 12000\n홍콩 계획기준 중·대형 화물차 주차구획 폭 3500 · 길이 11000\n검색 결과에 인용된 판매 페이지 치수", "Hong Kong Planning Standards, coach and bus bay W 3500 · L 12000\nHong Kong Planning Standards, medium and heavy goods bay W 3500 · L 11000\nSizes as quoted from seller pages in search results"],
  drain: ["Wrekin Highways ductile iron gully grate D400 450×600×100\nACO Universal Gully grating D400 폭 565 · 높이 100 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Wrekin Highways ductile iron gully grate D400 450×600×100\nACO Universal Gully grating D400 W 565 · H 100 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  sbagP: ["Coleman Kompact 20F rectangle sleeping bag (packed) 399×249×249\n검색 결과에 인용된 판매 페이지 치수", "Coleman Kompact 20F rectangle sleeping bag (packed) 399×249×249\nSizes as quoted from seller pages in search results"],
  pew: ["Houzz rustic church pew 120in 3048×584×1016\n검색 결과에 인용된 판매 페이지 치수", "Houzz rustic church pew 120in 3048×584×1016\nSizes as quoted from seller pages in search results"],
  awnD: ["Awntech Chicago 6.38 ft elongated dome awning CG22-6TER 1945×610×787\n검색 결과에 인용된 판매 페이지 치수", "Awntech Chicago 6.38 ft elongated dome awning CG22-6TER 1945×610×787\nSizes as quoted from seller pages in search results"],
  awnS: ["Awntech Dallas Retro 고정 어닝 (8.38피트) 2553×914×610\n검색 결과에 인용된 판매 페이지 치수", "Awntech Dallas Retro fixed awning (8.38 ft) 2553×914×610\nSizes as quoted from seller pages in search results"],
  ausbin: ["AJ Products pedal-operated wheelie bin 240L 750×590×1000\nCamden PBL two-door twin bin enclosure (140-240L) 1380×900×1490\n검색 결과에 인용된 판매 페이지 치수", "AJ Products pedal-operated wheelie bin 240L 750×590×1000\nCamden PBL two-door twin bin enclosure (140-240L) 1380×900×1490\nSizes as quoted from seller pages in search results"],
  umbrellaL: ["Luggage City Kensington 1 walking umbrella 높이 880 (나머지 치수 미공개)\nWittchen automatic umbrella 높이 830 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Luggage City Kensington 1 walking umbrella H 880 (other sizes not published)\nWittchen automatic umbrella H 830 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  dustpan: ["Vikan 56585 upright compact lobby dustpan 295×98×1059\n검색 결과에 인용된 판매 페이지 치수", "Vikan 56585 upright compact lobby dustpan 295×98×1059\nSizes as quoted from seller pages in search results"],
  broomset: ["OXO Good Grips Large Sweep Set with extendable broom 276×83×991\n검색 결과에 인용된 판매 페이지 치수", "OXO Good Grips Large Sweep Set with extendable broom 276×83×991\nSizes as quoted from seller pages in search results"],
  mowerE: ["EGO LM2114SP 21in cordless mower 615×1035×505\n검색 결과에 인용된 판매 페이지 치수", "EGO LM2114SP 21in cordless mower 615×1035×505\nSizes as quoted from seller pages in search results"],
  mowerR: ["Scotts 16in push reel mower 457×356×1219\n검색 결과에 인용된 판매 페이지 치수", "Scotts 16in push reel mower 457×356×1219\nSizes as quoted from seller pages in search results"],
  shovelS: ["True Temper 1641200 18in aluminum snow shovel 457×368×1321\n검색 결과에 인용된 판매 페이지 치수", "True Temper 1641200 18in aluminum snow shovel 457×368×1321\nSizes as quoted from seller pages in search results"],
  bikeK: ["Guardian 20in Small kids bike 깊이 1346 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Guardian 20in Small kids bike D 1346 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  bikeT: ["RoyalBaby Chipmunk 16in with training wheels 432×1148×805\n검색 결과에 인용된 판매 페이지 치수", "RoyalBaby Chipmunk 16in with training wheels 432×1148×805\nSizes as quoted from seller pages in search results"],
  trike: ["Radio Flyer Classic Red Dual Deck Tricycle 505×708×606\n검색 결과에 인용된 판매 페이지 치수", "Radio Flyer Classic Red Dual Deck Tricycle 505×708×606\nSizes as quoted from seller pages in search results"],
  scooterSC: ["Cozy left sidecar with trunk and windshield (for Vespa) 750×1850×850\nVespa GTS 300 (2025) 폭 755 · 깊이 1948 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Cozy left sidecar with trunk and windshield (for Vespa) 750×1850×850\nVespa GTS 300 (2025) W 755 · D 1948 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  cruiser: ["Harley-Davidson Street Bob (2025, mini-ape bars) 925×2320×1160\nHarley-Davidson Breakout 2024 950×2370×1085\n검색 결과에 인용된 판매 페이지 치수", "Harley-Davidson Street Bob (2025, mini-ape bars) 925×2320×1160\nHarley-Davidson Breakout 2024 950×2370×1085\nSizes as quoted from seller pages in search results"],
  sledW: ["Flexible Flyer 1048 steel runner wood sled 48in 521×1219×165\n검색 결과에 인용된 판매 페이지 치수", "Flexible Flyer 1048 steel runner wood sled 48in 521×1219×165\nSizes as quoted from seller pages in search results"],
  carseat: ["Graco Extend2Fit convertible car seat 2216092 495×546×597\n검색 결과에 인용된 판매 페이지 치수", "Graco Extend2Fit convertible car seat 2216092 495×546×597\nSizes as quoted from seller pages in search results"],
  carseatK: ["Joie Elevate 450×530×630\nJoie Bold 469×470×660\n카시트만의 크기예요", "Joie Elevate 450×530×630\nJoie Bold 469×470×660\nThe child seat on its own"],
  pillowL: ["HomeRoots 14x36 lumbar throw pillow 914×191×356\nRooms To Go Sailan lumbar pillow 914×152×356\n검색 결과에 인용된 판매 페이지 치수", "HomeRoots 14x36 lumbar throw pillow 914×191×356\nRooms To Go Sailan lumbar pillow 914×152×356\nSizes as quoted from seller pages in search results"],
  signP: ["Poundland projecting sign (Camden planning drawing) 120×600×600\nUK Sign Shop 600mm foam PVC hanging bar sign 19×600×600\n검색 결과에 인용된 판매 페이지 치수", "Poundland projecting sign (Camden planning drawing) 120×600×600\nUK Sign Shop 600mm foam PVC hanging bar sign 19×600×600\nSizes as quoted from seller pages in search results"],
  banW: ["Slimline Warehouse media/exhibition backdrop banner 폭 2390 · 높이 2000 (나머지 치수 미공개)\nExtreme Marquees PVC custom banner 3000x1500 폭 3000 · 높이 1500 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Slimline Warehouse media/exhibition backdrop banner W 2390 · H 2000 (other sizes not published)\nExtreme Marquees PVC custom banner 3000x1500 W 3000 · H 1500 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  banT: ["Korean vertical banner sizes (foxcg guide) 폭 900 · 높이 5000 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Korean vertical banner sizes (foxcg guide) W 900 · H 5000 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  shadow1: ["L'Oreal Color Riche Monos eyeshadow 46×46×13\n검색 결과에 인용된 판매 페이지 치수", "L'Oreal Color Riche Monos eyeshadow 46×46×13\nSizes as quoted from seller pages in search results"],
  shadow4: ["Sigma Beauty Bonbon Eyeshadow Quad 70×70×10\nEstee Lauder Pure Color Envy Luxe Eyeshadow Quad 76×76×19\n검색 결과에 인용된 판매 페이지 치수", "Sigma Beauty Bonbon Eyeshadow Quad 70×70×10\nEstee Lauder Pure Color Envy Luxe Eyeshadow Quad 76×76×19\nSizes as quoted from seller pages in search results"],
  shadow10: ["wet n wild Color Icon 10-pan palette 110×65×14\n검색 결과에 인용된 판매 페이지 치수", "wet n wild Color Icon 10-pan palette 110×65×14\nSizes as quoted from seller pages in search results"],
  cartonW: ["Easysigns cosmetic box (fixed size) 100×60×120\n검색 결과에 인용된 판매 페이지 치수", "Easysigns cosmetic box (fixed size) 100×60×120\nSizes as quoted from seller pages in search results"],
  rboxS: ["Paco Rabanne 1 Million Elixir 100 ml (package) 66×50×160\nDior Sauvage EDP 100 ml (package) 68×61×130\n검색 결과에 인용된 판매 페이지 치수", "Paco Rabanne 1 Million Elixir 100 ml (package) 66×50×160\nDior Sauvage EDP 100 ml (package) 68×61×130\nSizes as quoted from seller pages in search results"],
  rboxL: ["Gigabyte GB-AC300W rev2.0 PC case (package) 520×286×521\n검색 결과에 인용된 판매 페이지 치수", "Gigabyte GB-AC300W rev2.0 PC case (package) 520×286×521\nSizes as quoted from seller pages in search results"],
  pchStick: ["Sorbent Systems StikPAK foil stick pack 1.4x6.0in 폭 36 · 높이 152 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Sorbent Systems StikPAK foil stick pack 1.4x6.0in W 36 · H 152 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  dripbag: ["ePac standard stand-up pouch 600 ml 140×80×220\nePac standard stand-up pouch 400 ml 130×80×203\n검색 결과에 인용된 판매 페이지 치수", "ePac standard stand-up pouch 600 ml 140×80×220\nePac standard stand-up pouch 400 ml 130×80×203\nSizes as quoted from seller pages in search results"],
  pchSpout: ["Vivopak 500ml stand-up spout pouch 130×80×190\nFujimori 1 L spout standing pouch (KoreaScience 2016) 170×90×260\n검색 결과에 인용된 판매 페이지 치수", "Vivopak 500ml stand-up spout pouch 130×80×190\nFujimori 1 L spout standing pouch (KoreaScience 2016) 170×90×260\nSizes as quoted from seller pages in search results"],
  pchGusset: ["Aris Pack side gusset bag 500 g 90×60×320\nCoffee packaging spec sheet side gusset 500 g 105×60×340\n검색 결과에 인용된 판매 페이지 치수", "Aris Pack side gusset bag 500 g 90×60×320\nCoffee packaging spec sheet side gusset 500 g 105×60×340\nSizes as quoted from seller pages in search results"],
  keyboardSep: ["3Dconnexion Keyboard Pro with Numpad 480×229×16\nHP 965 Ergonomic Wireless Keyboard + numpad 516×234×39\n검색 결과에 인용된 판매 페이지 치수", "3Dconnexion Keyboard Pro with Numpad 480×229×16\nHP 965 Ergonomic Wireless Keyboard + numpad 516×234×39\nSizes as quoted from seller pages in search results"],
  keyboardSplit: ["StenoKeyboards Polyglot steno keyboard 248×76×30\n검색 결과에 인용된 판매 페이지 치수", "StenoKeyboards Polyglot steno keyboard 248×76×30\nSizes as quoted from seller pages in search results"],
  keyboardBr: ["Papenmeier Braille In II 285×133×36\nOrbit Research Orbit Writer 160×65×8\n검색 결과에 인용된 판매 페이지 치수", "Papenmeier Braille In II 285×133×36\nOrbit Research Orbit Writer 160×65×8\nSizes as quoted from seller pages in search results"],
  pentabD: ["Wacom Cintiq 16 (DTK-1660) 422×285×25\nWacom Cintiq Pro 16 410×266×22\n검색 결과에 인용된 판매 페이지 치수", "Wacom Cintiq 16 (DTK-1660) 422×285×25\nWacom Cintiq Pro 16 410×266×22\nSizes as quoted from seller pages in search results"],
  travU: ["SKROSS PRO Light World travel adapter 65×61×68\nVerbatim UTA-03 universal travel adapter 70×50×54\n검색 결과에 인용된 판매 페이지 치수", "SKROSS PRO Light World travel adapter 65×61×68\nVerbatim UTA-03 universal travel adapter 70×50×54\nSizes as quoted from seller pages in search results"],
  plugEU: ["SKROSS 1.500211 Single Travel Adapter Europe (Type F plug) 58×45×58\n검색 결과에 인용된 판매 페이지 치수", "SKROSS 1.500211 Single Travel Adapter Europe (Type F plug) 58×45×58\nSizes as quoted from seller pages in search results"],
  ps2: ["Pulse Electronics 2-socket power strip (Costco KR) 200×50×60\nPulse Electronics 2구 대용량콘센트 (Costco KR 3-pc set) 97×53×40\n검색 결과에 인용된 판매 페이지 치수", "Pulse Electronics 2-socket power strip (Costco KR) 200×50×60\nPulse Electronics 2구 대용량콘센트 (Costco KR 3-pc set) 97×53×40\nSizes as quoted from seller pages in search results"],
  ps3: ["Sinsung SS-M-16A3 3-socket strip 158×48×40\nMountzone grounded 3-socket strip 2M 160×50×41\n검색 결과에 인용된 판매 페이지 치수", "Sinsung SS-M-16A3 3-socket strip 158×48×40\nMountzone grounded 3-socket strip 2M 160×50×41\nSizes as quoted from seller pages in search results"],
  ps5: ["Sinsung grounded 5-socket strip, main switch 1.5m 320×48×40\nSinsung SS-M-16A5 5-socket strip, individual switches 280×72×40\n검색 결과에 인용된 판매 페이지 치수", "Sinsung grounded 5-socket strip, main switch 1.5m 320×48×40\nSinsung SS-M-16A5 5-socket strip, individual switches 280×72×40\nSizes as quoted from seller pages in search results"],
  ps6: ["Pulse Electronics e-Zero 6구 개별스위치 (Costco KR) 310×77×38\nBelkin 6-outlet power strip F9P609 269×38×74\n검색 결과에 인용된 판매 페이지 치수", "Pulse Electronics e-Zero 6구 개별스위치 (Costco KR) 310×77×38\nBelkin 6-outlet power strip F9P609 269×38×74\nSizes as quoted from seller pages in search results"],
  psCube: ["Allocacoc PowerCube Original 5-socket 75×75×75\nAllocacoc PowerCube Original USB Type E 76×76×116\n검색 결과에 인용된 판매 페이지 치수", "Allocacoc PowerCube Original 5-socket 75×75×75\nAllocacoc PowerCube Original USB Type E 76×76×116\nSizes as quoted from seller pages in search results"],
  psTower: ["Tripp Lite TLP606UCTOWER 6-outlet tower 150×102×198\n검색 결과에 인용된 판매 페이지 치수", "Tripp Lite TLP606UCTOWER 6-outlet tower 150×102×198\nSizes as quoted from seller pages in search results"],
  psReel: ["Masterplug CMU10134SL 10m 4-socket cassette reel 235×235×88\nMasterplug Pro-XT 4-socket cassette reel 10m 233×270×85\n검색 결과에 인용된 판매 페이지 치수", "Masterplug CMU10134SL 10m 4-socket cassette reel 235×235×88\nMasterplug Pro-XT 4-socket cassette reel 10m 233×270×85\nSizes as quoted from seller pages in search results"],
  usbhub5: ["UGREEN Revodok 105 5-in-1 USB-C hub (CM478) 122×28×12\nAnker 533 USB-C Hub 5-in-1 Slim (A8338) 112×23×17\n검색 결과에 인용된 판매 페이지 치수", "UGREEN Revodok 105 5-in-1 USB-C hub (CM478) 122×28×12\nAnker 533 USB-C Hub 5-in-1 Slim (A8338) 112×23×17\nSizes as quoted from seller pages in search results"],
  keyfob: ["Arrival UWB/BLE/NFC vehicle keyless access fob 32×14×80\n검색 결과에 인용된 판매 페이지 치수", "Arrival UWB/BLE/NFC vehicle keyless access fob 32×14×80\nSizes as quoted from seller pages in search results"],
  aispeakerM: ["Amazon Echo Dot (3rd Gen) 99×99×43\n검색 결과에 인용된 판매 페이지 치수", "Amazon Echo Dot (3rd Gen) 99×99×43\nSizes as quoted from seller pages in search results"],
  aispeakerT: ["Google Nest Audio 124×78×175\n검색 결과에 인용된 판매 페이지 치수", "Google Nest Audio 124×78×175\nSizes as quoted from seller pages in search results"],
  aispeakerB: ["Amazon Echo Dot (4th Gen) 100×100×89\n검색 결과에 인용된 판매 페이지 치수", "Amazon Echo Dot (4th Gen) 100×100×89\nSizes as quoted from seller pages in search results"],
  aispeakerC: ["Amazon Echo (1st Gen) 84×84×235\n검색 결과에 인용된 판매 페이지 치수", "Amazon Echo (1st Gen) 84×84×235\nSizes as quoted from seller pages in search results"],
  aispeakerD: ["Apple HomePod (1st generation) 142×142×172\n검색 결과에 인용된 판매 페이지 치수", "Apple HomePod (1st generation) 142×142×172\nSizes as quoted from seller pages in search results"],
  aispeakerS: ["Google Home (original) 96×96×143\n검색 결과에 인용된 판매 페이지 치수", "Google Home (original) 96×96×143\nSizes as quoted from seller pages in search results"],
  projectorR: ["Samsung The Freestyle 104×95×173\n검색 결과에 인용된 판매 페이지 치수", "Samsung The Freestyle 104×95×173\nSizes as quoted from seller pages in search results"],
  projectorB: ["LG CineBeam Q HU710PB 108×135×137\n검색 결과에 인용된 판매 페이지 치수", "LG CineBeam Q HU710PB 108×135×137\nSizes as quoted from seller pages in search results"],
  scr60: ["Duronic MPS60/43 60인치 수동 스크린 폭 1395 · 높이 1055 (화면 1220 × 910, 깊이 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Duronic MPS60/43 60 in pull-down screen W 1395 · H 1055 (viewing area 1220 × 910, depth not published)\nSizes as quoted from seller pages in search results"],
  guitarB: ["Warwick Corvette Standard 4 (Bubinga) 폭 1100 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Warwick Corvette Standard 4 (Bubinga) W 1100 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  cello: ["Full-size 4/4 cello (Wikipedia dimension table) 폭 1209 (나머지 치수 미공개)\nYamaha SVC-110 Silent Cello 1266×243×430\n검색 결과에 인용된 판매 페이지 치수", "Full-size 4/4 cello (Wikipedia dimension table) W 1209 (other sizes not published)\nYamaha SVC-110 Silent Cello 1266×243×430\nSizes as quoted from seller pages in search results"],
  flute: ["Classic Cantabile FL-200U flute (straight headjoint) 폭 670 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Classic Cantabile FL-200U flute (straight headjoint) W 670 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  sax: ["Beginner Eb alto saxophone (digitalzakka listing) 높이 640 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "Beginner Eb alto saxophone (digitalzakka listing) H 640 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  micStand: ["K&M 210/9 tripod boom mic stand 높이 1605 (나머지 치수 미공개)\nGravity MS 4322 HDB tripod boom stand 높이 1690 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "K&M 210/9 tripod boom mic stand H 1605 (other sizes not published)\nGravity MS 4322 HDB tripod boom stand H 1690 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  dmicY: ["HyperX QuadCast S (with stand) 103×129×250\n검색 결과에 인용된 판매 페이지 치수", "HyperX QuadCast S (with stand) 103×129×250\nSizes as quoted from seller pages in search results"],
  dmicS: ["Elgato Wave:3 MK.2 (with desk stand) 100×100×213\n검색 결과에 인용된 판매 페이지 치수", "Elgato Wave:3 MK.2 (with desk stand) 100×100×213\nSizes as quoted from seller pages in search results"],
  dmicG: ["Shure MX412D/C desktop gooseneck mic 102×162×429\n검색 결과에 인용된 판매 페이지 치수", "Shure MX412D/C desktop gooseneck mic 102×162×429\nSizes as quoted from seller pages in search results"],
  album: ["SEVENTEEN Jeonghan & Wonwoo 'THIS MAN' (outbox) 185×250×15\nENHYPEN 'Dark Blood' photobook ver. 폭 175 · 깊이 245 (나머지 치수 미공개)\n검색 결과에 인용된 판매 페이지 치수", "SEVENTEEN Jeonghan & Wonwoo 'THIS MAN' (outbox) 185×250×15\nENHYPEN 'Dark Blood' photobook ver. W 175 · D 245 (other sizes not published)\nSizes as quoted from seller pages in search results"],
  airP: ["LG PuriCare Mini AP151MBA1 69×64×200\nJaycar/Digitech GH1950 rechargeable desktop purifier 85×67×217\n검색 결과에 인용된 판매 페이지 치수", "LG PuriCare Mini AP151MBA1 69×64×200\nJaycar/Digitech GH1950 rechargeable desktop purifier 85×67×217\nSizes as quoted from seller pages in search results"],
  stickvacR: ["Samsung Bespoke Jet AI VS28C9762UK with All-in-One Clean Station 300×300×1166\nSamsung Bespoke Jet Lite VS80F28DMP with station 300×300×1166\n검색 결과에 인용된 판매 페이지 치수", "Samsung Bespoke Jet AI VS28C9762UK with All-in-One Clean Station 300×300×1166\nSamsung Bespoke Jet Lite VS80F28DMP with station 300×300×1166\nSizes as quoted from seller pages in search results"],
  cdryer: ["Bosch Series 4 WTH85225GB heat pump dryer 598×613×842\n검색 결과에 인용된 판매 페이지 치수", "Bosch Series 4 WTH85225GB heat pump dryer 598×613×842\nSizes as quoted from seller pages in search results"],
  stylerS: ["LG Styler S3MFC (3 hangers) 445×585×1850\n검색 결과에 인용된 판매 페이지 치수", "LG Styler S3MFC (3 hangers) 445×585×1850\nSizes as quoted from seller pages in search results"],
  stylerL: ["LG Styler SC5GMR80H (5 hangers + trousers) 600×620×1965\n검색 결과에 인용된 판매 페이지 치수", "LG Styler SC5GMR80H (5 hangers + trousers) 600×620×1965\nSizes as quoted from seller pages in search results"],
  dogHM: ["Ironovacage 협탁형 강아지 집 500×600×650\nJapovker 삼나무 협탁형 531×516×600\n검색 결과에 인용된 판매 페이지 치수", "Ironovacage nightstand dog crate 500×600×650\nJapovker cedar 2-in-1 nightstand 531×516×600\nSizes as quoted from seller pages in search results"],
  dogHP: ["원목 실내 강아지 집 협탁 699×508×610 (eBay)\nDream Pet House 서랍형 500×580×685\n검색 결과에 인용된 판매 페이지 치수", "Wooden indoor dog crate end table 699×508×610 (eBay)\nDream Pet House crate with drawer 500×580×685\nSizes as quoted from seller pages in search results"],
  dogHT: ["면 텐트형 펫하우스 60×60×70cm (15kg 이하용, 쿠션 분리)\n칠판 달린 펫 텐트 60×60×70cm", "Cotton pet tent 60×60×70 cm (pets under 15 kg, removable cushion)\nPet tent with blackboard 60×60×70 cm"],
  wchgS: ["벨킨 부스트차지 10W 스탠드 WIB001 100×100×110 (110g)", "Belkin BoostCharge 10W stand WIB001 100×100×110 (110 g)"],
  wchgR: ["앤커 313 패드 지름 100 · 벨킨 WIA001 지름 90×13.3", "Anker 313 pad Ø100 · Belkin WIA001 Ø90×13.3"],
  wchgQ: ["벨킨 부스트차지 15W 패드 WIA012 102×102×10.75", "Belkin BoostCharge 15W pad WIA012 102×102×10.75"],
  chargerF: ["벨킨 부스트차지 프로 3-in-1 트래블 패드 WIZ024 (펼침) 259×79×15", "Belkin BoostCharge Pro 3-in-1 travel pad WIZ024 (open) 259×79×15"],
  chargerS: ["벨킨 부스트차지 프로 3-in-1 스탠드 WIZ032 133.73×133.73×143.64", "Belkin BoostCharge Pro 3-in-1 stand WIZ032 133.73×133.73×143.64"],
  cleanser: ["포레오 루나 4 플러스 90×40×110", "FOREO LUNA 4 plus 90×40×110"],
  clipmic: ["DJI Mic 2 송신기 30.96×21.83×46.06\nDJI Mic Mini 송신기 26.06×15.96×26.55\n로데 와이어리스 GO II 송신기 45.3×18.3×44", "DJI Mic 2 transmitter 30.96×21.83×46.06\nDJI Mic Mini transmitter 26.06×15.96×26.55\nRØDE Wireless GO II transmitter 45.3×18.3×44"],
  coatstand: ["이케아 NIPASEN 니파센 스탠드 옷걸이 560×560×1810\n이케아 HEMNES 헴네스 스탠드 옷걸이 500×500×1850", "IKEA NIPASEN hat and coat stand 560×560×1810\nIKEA HEMNES hat and coat stand 500×500×1850"],
  coffee: ["네스프레소 버츄오 넥스트 142×429×314\n드롱기 마그니피카 S ECAM22.110 230×430×340\n브레빌 바리스타 익스프레스 BES870 338×313×407", "Nespresso Vertuo Next 142×429×314\nDe'Longhi Magnifica S ECAM22.110 230×430×340\nBreville Barista Express BES870 338×313×407"],
  coolerL: ["콜맨 칠러 48쿼트 (45.5L) 650×361×381\n콜맨 퍼포먼스 48쿼트 646×346×362\n예티 툰드라 45 650×404×394", "Coleman Chiller 48 qt (45.5 L) 650×361×381\nColeman Performance 48 qt 646×346×362\nYETI Tundra 45 650×404×394"],
  coolerM: ["콜맨 익스트림 28쿼트 (26L) 465×325×396\n이글루 BMX 25쿼트 (23.7L) 510×335×415", "Coleman Xtreme 28 qt (26 L) 465×325×396\nIgloo BMX 25 qt (23.7 L) 510×335×415"],
  coolerS: ["콜맨 익스커션 16쿼트 (15L) 400×302×286\n콜맨 칠러 16쿼트 (15.1L) 399×305×284", "Coleman Excursion 16 qt (15 L) 400×302×286\nColeman Chiller 16 qt (15.1 L) 399×305×284"],
  coolerXL: ["콜맨 익스트림 70쿼트 (66L) 721×401×445\n예티 툰드라 65 775×445×406", "Coleman Xtreme 70 qt (66 L) 721×401×445\nYETI Tundra 65 775×445×406"],
  coupeF: ["로열 스콧 크리스털 누보 샴페인 쿠페 210ml 110×110×155\n어 바 어보브 클래식 쿠페 205ml 100×100×160", "Royal Scot Crystal Nouveau champagne coupe 210 ml 110×110×155\nA Bar Above Classic Coupe 205 ml 100×100×160"],
  margaritaG: ["리비 스플래시 마가리타 12oz 111×111×175\n리비 아루바 마가리타 12oz 118×118×162", "Libbey Splash margarita 12 oz 111×111×175\nLibbey Aruba margarita 12 oz 118×118×162"],
  coupeG: ["리델 레스토랑 쿠페/칵테일 글라스 108×108×170\n리델 닉앤노라 글라스 140ml 77×77×153", "Riedel Restaurant Coupe/Cocktail glass 108×108×170\nRiedel Nick & Nora glass 140 ml 77×77×153"],
  crate: ["16쿼트 정사각 밀크크레이트 330×330×279\n오르비스 DY16 밀크크레이트 333×333×279", "16 qt square milk crate 330×330×279\nOrbis DY16 milk crate 333×333×279"],
  cratew24: ["미드웨스트 아이크레이트 24인치 610×457×483\n아마존베이직 접이식 철제 크레이트 24인치 610×457×508", "MidWest iCrate 24\" 610×457×483\nAmazon Basics folding metal crate 24\" 610×457×508"],
  cratew30: ["미드웨스트 아이크레이트 1530DD (30인치) 762×483×533\n아마존베이직 접이식 철제 크레이트 9001-30A 762×483×533", "MidWest iCrate 1530DD (30\") 762×483×533\nAmazon Basics folding metal crate 9001-30A 762×483×533"],
  cratew36: ["미드웨스트 아이크레이트 1536DD (36인치) 914×584×635\n아마존베이직 접이식 철제 크레이트 9001N-36A 914×584×635", "MidWest iCrate 1536DD (36\") 914×584×635\nAmazon Basics folding metal crate 9001N-36A 914×584×635"],
  cratew42: ["미드웨스트 아이크레이트 더블도어 42인치 1070×705×770\n아마존베이직 접이식 철제 크레이트 9001N-42A 1067×711×762", "MidWest iCrate double door 42\" 1070×705×770\nAmazon Basics folding metal crate 9001N-42A 1067×711×762"],
  crib: ["이케아 SNIGLAR 아기침대 (60×120) 1230×660×800\n이케아 SNIGLAR 아기침대 (북미형) 1370×740×840\n스토케 슬리피 베드 1413×742×780", "IKEA SNIGLAR crib (60×120) 1230×660×800\nIKEA SNIGLAR crib (North America) 1370×740×840\nStokke Sleepi Bed 1413×742×780"],
  crossHM: ["아페쎄 하프문 백 240×80×170", "A.P.C. Demi-Lune bag 240×80×170"],
  crossHS: ["아페쎄 미니 하프문 백 195×75×150", "A.P.C. Mini Demi-Lune bag 195×75×150"],
  crossRS: ["프라이탁 F153 제이미 185×55×125", "FREITAG F153 Jamie 185×55×125"],
  ctlBox: ["투어박스 엘리트 116×101×44\n루프덱 라이브 S 150×85.5×30", "TourBox Elite 116×101×44\nLoupedeck Live S 150×85.5×30"],
  ctlKnob: ["마이크로소프트 서피스 다이얼 59×59×30", "Microsoft Surface Dial 59×59×30"],
  cutter18: ["NT커터 L-500GP (18mm) 40×24×157", "NT Cutter L-500GP (18 mm) 40×24×157"],
  cutter9: ["NT커터 A-300 (9mm) 18×11×147", "NT Cutter A-300 (9 mm) 18×11×147"],
  dbell: ["윈코 CBEL-1 호출벨 89×89×64\n테이블크래프트 8381 호출벨 83×83×57", "Winco CBEL-1 call bell 89×89×64\nTablecraft 8381 call bell 83×83×57"],
  dehum: ["LG 퓨리케어 제습기 16L DD16GMWE1 410×210×640\n미디어 큐브 제습기 20파인트 MC20MSWBA3RCM 343×340×343", "LG PuriCare dehumidifier 16 L DD16GMWE1 410×210×640\nMidea Cube dehumidifier 20 pint MC20MSWBA3RCM 343×340×343"],
  delivbot: ["스타십 배달 로봇 (깃발 제외) 569×697×571", "Starship delivery robot (without flag) 569×697×571"],
  dental: ["오스템 K5 유니트체어 1524×1859×1920", "Osstem/Hiossen K5 unit chair 1524×1859×1920"],
  digicam: ["소니 RX100 VII 102×43×58\n캐논 파워샷 G7 X Mark III 105.5×41.4×60.9", "Sony RX100 VII 102×43×58\nCanon PowerShot G7 X Mark III 105.5×41.4×60.9"],
  djctrl: ["파이오니어 DDJ-FLX4 482×272.8×59.2\n파이오니어 DDJ-REV1 526×255.5×59.2\n파이오니어 DDJ-FLX10 716×400.3×73.4", "Pioneer DJ DDJ-FLX4 482×272.8×59.2\nPioneer DJ DDJ-REV1 526×255.5×59.2\nPioneer DJ DDJ-FLX10 716×400.3×73.4"],
  dogramp: ["펫세이프 코지업 베드 램프 406.4×1778×635", "PetSafe CozyUp Bed Ramp 406.4×1778×635"],
  dogstairs: ["펫세이프 코지업 접이식 계단 406.4×609.6×508", "PetSafe CozyUp Folding Pet Steps 406.4×609.6×508"],
  doorlock: ["삼성 SHP-DP609 (외부) 88×68.5×391\n삼성 SHP-DP738 (외부) 88×63.8×392", "Samsung SHP-DP609 (outside unit) 88×68.5×391\nSamsung SHP-DP738 (outside unit) 88×63.8×392"],
  dripM: ["모카마스터 KBG 셀렉트 320×170×360\n필립스 데일리 컬렉션 HD7462 240×210×330", "Moccamaster KBG Select 320×170×360\nPhilips Daily Collection HD7462 240×210×330"],
  drums: ["롤랜드 TD-17KVX2 (전자드럼) 1315×1100×1200\n롤랜드 TD-17KV2 (전자드럼) 1315×1100×1200", "Roland TD-17KVX2 (electronic kit) 1315×1100×1200\nRoland TD-17KV2 (electronic kit) 1315×1100×1200"],
  timp: ["야마하 TP-4326R (26\") 너비 800 × 길이 900 × 높이 850 · 29kg\n야마하 TP-7326R (26\") 800 × 940 × 850 · 38kg\n프리미어 엘리트 26\" 북통 지름 660, 높이 890, 전체 지름 820", "Yamaha TP-4326R (26\") 800 W × 900 L × 850 H · 29 kg\nYamaha TP-7326R (26\") 800 × 940 × 850 · 38 kg\nPremier Elite 26\" bowl Ø660, 890 high, Ø820 overall"],
  timpP: ["야마하 TP-4329R (29\") 너비 880 × 길이 940 × 높이 850\n야마하 TP-4326R (26\") 800 × 900 × 850\n두 대를 놓는 간격은 추정", "Yamaha TP-4329R (29\") 880 W × 940 L × 850 H\nYamaha TP-4326R (26\") 800 × 900 × 850\nThe gap between the two is estimated"],
  mstand: ["K&M 11960 보면판 490×340, 높이 740–1270\nManhasset 48 보면판 508×318, 받침턱 높이 660–1219", "K&M 11960 desk 490×340, height 740–1270\nManhasset 48 desk 508×318, lip height 660–1219"],
  dryerR: ["다이슨 슈퍼소닉 HD07 (본체) 77×98×288", "Dyson Supersonic HD07 (body) 77×98×288"],
  dryerS: ["파나소닉 나노케어 EH-NA0J (노즐 제외) 74×148×221", "Panasonic nanocare EH-NA0J (without nozzle) 74×148×221"],
  dslr: ["캐논 EOS 5D Mark IV (바디) 150.7×75.9×116.4\n니콘 D850 (바디) 146×78.5×124", "Canon EOS 5D Mark IV (body) 150.7×75.9×116.4\nNikon D850 (body) 146×78.5×124"],
  earbud: ["애플 이어팟 14.5×17.5×35.6", "Apple EarPods 14.5×17.5×35.6"],
  earhook: ["비츠 파워비츠 프로 2 41×23×46", "Beats Powerbeats Pro 2 41×23×46"],
  easel: ["블릭 줄리앙 컨버터블 H프레임 이젤 (최저 높이) 666.7×774.7×2070\n마베프 M/09 스튜디오 이젤 (최대 높이) 520×550×2350", "Blick by Jullian Convertible H-Frame Easel (lowest) 666.7×774.7×2070\nMabef M/09 Studio Easel (fully extended) 520×550×2350"],
  ebrush: ["오랄비 iO 시리즈 9 30×25×235", "Oral-B iO Series 9 30×25×235"],
  ecobag: ["롱샴 르 플리아쥬 오리지널 토트 L (바닥 기준) 310×190×300\n루이비통 네버풀 MM 470×140×280\n프라이탁 F52 마이애미 바이스 330×160×400", "Longchamp Le Pliage Original tote L (base) 310×190×300\nLouis Vuitton Neverfull MM 470×140×280\nFREITAG F52 Miami Vice 330×160×400"],
  epiano: ["야마하 아리우스 YDP-145 1357×422×815\n롤랜드 RP107 1378×410×982", "Yamaha Arius YDP-145 1357×422×815\nRoland RP107 1378×410×982"],
  eshaver: ["브라운 시리즈 9 프로+ 9655cc 66×44×168", "Braun Series 9 Pro+ 9655cc 66×44×168"],
  espresso: ["라마르조꼬 리네아 PB 2그룹 711×592×533\n누오바 시모넬리 아피아 라이프 2그룹 컴팩트 554×545×500\n누오바 시모넬리 아피아 라이프 XT 2그룹 784×545×500", "La Marzocco Linea PB 2-group 711×592×533\nNuova Simonelli Appia Life 2-group Compact 554×545×500\nNuova Simonelli Appia Life XT 2-group 784×545×500"],
  espresso3: ["라마르조꼬 리네아 PB 3그룹 953×592×533", "La Marzocco Linea PB 3-group 953×592×533"],
  evcharger: ["차지포인트 CT4021 (스탠드형) 347×483×1811", "ChargePoint CT4021 (pedestal) 347×483×1811"],
  extg: ["아메렉스 B500 (5 lb ABC) 184×108×387", "Amerex B500 (5 lb ABC) 184×108×387"],
  feeder: ["펫리브로 그래너리 5L 스마트 190×190×340\n펫리브로 그래너리 3L 190×190×280", "PETLIBRO Granary Smart 5 L 190×190×340\nPETLIBRO Granary 3 L 190×190×280"],
  flask: ["파이렉스 삼각 플라스크 250mL (4980-250) 82×82×132\n파이렉스 삼각 플라스크 500mL (4980-500) 101×101×176", "Pyrex Erlenmeyer flask 250 mL (4980-250) 82×82×132\nPyrex Erlenmeyer flask 500 mL (4980-500) 101×101×176"],
  flip: ["삼성 갤럭시 Z 플립7 (접었을 때) 75.2×13.7×85.5\n삼성 갤럭시 Z 플립6 (접었을 때) 71.9×14.9×85.1\n모토로라 레이저 2024 (접었을 때) 74×15.9×88.1", "Samsung Galaxy Z Flip7 (folded) 75.2×13.7×85.5\nSamsung Galaxy Z Flip6 (folded) 71.9×14.9×85.1\nMotorola razr 2024 (folded) 74×15.9×88.1"],
  floordesk: ["이케아 MOXBODA 목스보다 접이식 좌식 테이블 650×450×300", "IKEA MOXBODA foldable coffee table (floor height) 650×450×300"],
  floorlamp: ["이케아 헥타르 플로어 스탠드 (받침 Ø340) 340×340×1810", "IKEA HEKTAR floor lamp (base Ø340) 340×340×1810"],
  flosser: ["워터픽 코드리스 어드밴스드 2.0 WP-583 (팁 포함) 71.1×101.6×294.6", "Waterpik Cordless Advanced 2.0 WP-583 (with tip) 71.1×101.6×294.6"],
  fold: ["삼성 갤럭시 Z 폴드7 (접었을 때) 72.8×8.9×158.4\n삼성 갤럭시 Z 폴드6 (접었을 때) 68.1×12.1×153.5\n구글 픽셀 9 Pro 폴드 (접었을 때) 77.1×10.5×155.2", "Samsung Galaxy Z Fold7 (folded) 72.8×8.9×158.4\nSamsung Galaxy Z Fold6 (folded) 68.1×12.1×153.5\nGoogle Pixel 9 Pro Fold (folded) 77.1×10.5×155.2"],
  foldchair: ["이케아 TERJE 접이식 의자 430×490×780\n이케아 GUNDE 접이식 의자 410×450×780", "IKEA TERJE folding chair 430×490×780\nIKEA GUNDE folding chair 410×450×780"],
  folderph: ["모토로라 레이저 V3 (접었을 때) 53×13.9×98\n삼성 갤럭시 폴더2 (접었을 때) 60.2×16.1×122", "Motorola RAZR V3 (closed) 53×13.9×98\nSamsung Galaxy Folder2 (closed) 60.2×16.1×122"],
  foldxl: ["구글 픽셀 폴드 (1세대, 접었을 때) 79.5×12.1×139.7", "Google Pixel Fold (1st gen, folded) 79.5×12.1×139.7"],
  fspa: ["보이로 FB 50 족욕기 500×390×220", "Beurer FB 50 foot spa 500×390×220"],
  gimbal: ["DJI 오즈모 포켓 3 42.2×33.5×139.7", "DJI Osmo Pocket 3 42.2×33.5×139.7"],
  glass: ["이케아 POKAL 유리잔 35cl 90×90×140\n이케아 POKAL 유리잔 27cl 90×90×100", "IKEA POKAL glass 35 cl 90×90×140\nIKEA POKAL glass 27 cl 90×90×100"],
  gluco: ["아이센스 케어센스 N 47×15×93\n아큐첵 가이드 47×20×80", "i-SENS CareSens N 47×15×93\nAccu-Chek Guide 47×20×80"],
  goal: ["포르자 Alu60 24×8피트 축구 골대 7320×2400×2440", "FORZA Alu60 24×8 ft soccer goal 7320×2400×2440"],
  guitarA: ["야마하 FG800 1038×118×412", "Yamaha FG800 1038×118×412"],
  hairironF: ["다이슨 코랄 스트레이트너 41×45×292", "Dyson Corrale straightener 41×45×292"],
  hamsterL: ["사빅 햄스터 헤븐 800×500×500\n페르플라스트 두나 멀티 710×460×315", "Savic Hamster Heaven 800×500×500\nFerplast Duna Multy 710×460×315"],
  hamsterS: ["페르플라스트 콤비 1 405×295×225\n페르플라스트 콤비 1 펀 405×295×325", "Ferplast Combi 1 405×295×225\nFerplast Combi 1 Fun 405×295×325"],
  harp: ["라이언앤힐리 스타일 23 550×980×1880", "Lyon & Healy Style 23 550×980×1880"],
  heaterC: ["젠더 찰스턴 4주형 4060/14 (높이 600, 14섹션) 668×136×600", "Zehnder Charleston 4-column 4060/14 (600 high, 14 sections) 668×136×600"],
  heaterO: ["드롱기 드래곤4 오일 라디에이터 TRD40820 440×160×650", "De'Longhi Dragon 4 oil-filled radiator TRD40820 440×160×650"],
  heaterS: ["도요토미 옴니 230 석유난로 440×440×583\n도요토미 KS-67H 석유난로 482×482×583", "Toyotomi Omni 230 kerosene heater 440×440×583\nToyotomi KS-67H kerosene heater 482×482×583"],
  campfire: ["돌 화로 만들기 안내 (Neri Landscape) 안지름 914 · 바깥지름 1219 · 높이 305–406\nMantels Direct Grand Stone 화로 바깥지름 1219 · 안지름 787 · 높이 305\n장작 길이 16in (406)\n검색 결과에 인용된 판매 페이지 치수", "Stone fire pit guide (Neri Landscape): inside \u00d8914 \u00b7 outside \u00d81219 \u00b7 H 305\u2013406\nMantels Direct Grand Stone fire ring: outside \u00d81219 \u00b7 inside \u00d8787 \u00b7 H 305\nFirewood 16 in (406) long\nSizes as quoted from seller pages in search results"],
  campfireN: ["미국 소방서 규정 (West Metro · Mastic) 야외 모닥불 지름 914 이하 · 높이 610 이하\n텐트형 장작 쌓기 안내 높이 305–381\n장작 길이 16in (406)\n검색 결과에 인용된 자료", "US fire-department rules (West Metro, Mastic): recreational fire at most Ø914 · H 610\nTeepee lay for cooking 305–381 high\nFirewood length 16 in (406)\nAs quoted in search results"],
  heavybag: ["에버라스트 파워샷 100 lb (샌드백 본체) 368×368×1499\n에버라스트 C3 폼 100 lb (샌드백 본체) 337×337×1499", "Everlast Powershot 100 lb (bag only) 368×368×1499\nEverlast C3 Foam 100 lb (bag only) 337×337×1499"],
  hifiB: ["KEF LS50 Meta 200×280.5×302\nB&W 607 S3 165×207×300", "KEF LS50 Meta 200×280.5×302\nBowers & Wilkins 607 S3 165×207×300"],
  hifiC: ["뱅앤올룹슨 베오랩 18 (바닥 설치) 200×200×1324", "Bang & Olufsen Beolab 18 (floor-standing) 200×200×1324"],
  hifiL: ["뱅앤올룹슨 베오랩 5 490×490×970", "Bang & Olufsen BeoLab 5 490×490×970"],
  hifiLS: ["뱅앤올룹슨 베오사운드 2 200×200×431", "Bang & Olufsen Beosound 2 200×200×431"],
  hifiT: ["KEF Q750 (받침 제외) 210×306×923\nB&W 603 S3 (받침 제외) 190×340×985", "KEF Q750 (without plinth) 210×306×923\nBowers & Wilkins 603 S3 (without plinth) 190×340×985"],
  hoop: ["라이프타임 90073 이동식 농구대 (44인치) 1118×1753×3708", "Lifetime 90073 portable hoop (44 in) 1118×1753×3708"],
  hoverboard: ["호버-1 슈퍼플라이 635×254×254", "Hover-1 Superfly 635×254×254"],
  hulaA: ["데카트론 도모스 웨이티드 훌라후프 1.4kg 900×30×900\n짐빔 훌라후프 1000×35×1000", "Decathlon Domyos weighted hoop 1.4 kg 900×30×900\nGymBeam hula hoop 1000×35×1000"],
  humidifier: ["필립스 2000 시리즈 HU4803 249×249×339\n코웨이 MHS-E5010X 280×182×350", "Philips 2000 Series HU4803 249×249×339\nCoway MHS-E5010X 280×182×350"],
  icingS: ["빅토리녹스 우드 스패출러 (5.2600.20) 33×15×315", "Victorinox Wood spatula (5.2600.20) 33×15×315"],
  induct1: ["필립스 HD4911 인덕션 280×350×65\n덕스탑 9600LS 290×356×64", "Philips HD4911 induction cooker 280×350×65\nDuxtop 9600LS 290×356×64"],
  induct2: ["누웨이브 듀얼 인덕션 (900W/1800W) 599×358×66", "NuWave Dual induction cooktop (900 W/1800 W) 599×358×66"],
  infseat: ["Maxi-Cosi CabrioFix i-Size 440×730×555\nCybex Cloud T i-Size 440×645×380~600", "Maxi-Cosi CabrioFix i-Size 440×730×555\nCybex Cloud T i-Size 440×645×380–600"],
  ironD: ["필립스 어피니아 건식 다리미 GC160 280×120×140", "Philips Affinia dry iron GC160 280×120×140"],
  ironS: ["필립스 3000 시리즈 핸디 스티머 STH3020 95×205×175", "Philips 3000 Series handheld steamer STH3020 95×205×175"],
  ironST: ["테팔 프로스타일 스탠드 스티머 IT3480 457×296×1611\n테팔 프로스타일 케어 IT8480 206×400×1635", "Tefal Pro Style garment steamer IT3480 457×296×1611\nTefal Pro Style Care IT8480 206×400×1635"],
  jar: ["볼 메이슨자 레귤러 마우스 16oz (파인트) 80.5×80.5×130.6", "Ball Mason Jar Regular Mouth 16 oz (pint) 80.5×80.5×130.6"],
  kbell16: ["로그 컴페티션 케틀벨 16kg 208×208×282", "Rogue Competition Kettlebell 16 kg 208×208×282"],
  kbell24: ["로그 컴페티션 케틀벨 24kg 208×208×282", "Rogue Competition Kettlebell 24 kg 208×208×282"],
  kbell8: ["로그 컴페티션 케틀벨 8kg 208×208×282", "Rogue Competition Kettlebell 8 kg 208×208×282"],
  kelly: ["에르메스 켈리 28 280×110×220\n에르메스 버킨 25 250×130×200", "Hermès Kelly 28 280×110×220\nHermès Birkin 25 250×130×200"],
  kettle: ["발뮤다 더 팟 (베이스 포함) 269×142×194\n스메그 KLF03 전기주전자 226×171×248", "BALMUDA The Pot (with base) 269×142×194\nSmeg KLF03 kettle 226×171×248"],
  kick: ["나인봇 맥스 G30 472×1167×1203\n나인봇 맥스 G30LP 472×1109×1146", "Segway Ninebot Max G30 472×1167×1203\nSegway Ninebot Max G30LP 472×1109×1146"],
  knifeB: ["빅토리녹스 스위스 클래식 빵칼 21cm (6.8633.21B) 33×18×341\n빅토리녹스 스위스 클래식 빵칼 26cm (6.8633.26B) 47×19×381", "Victorinox Swiss Classic bread knife 21 cm (6.8633.21B) 33×18×341\nVictorinox Swiss Classic bread & pastry knife 26 cm (6.8633.26B) 47×19×381"],
  knifeP: ["빅토리녹스 스위스 클래식 과도 8cm (6.7601) 20×11×189\n빅토리녹스 스위스 클래식 과도 10cm (6.7701) 23×13×211", "Victorinox Swiss Classic paring knife 8 cm (6.7601) 20×11×189\nVictorinox Swiss Classic paring knife 10 cm (6.7701) 23×13×211"],
  knifeV: ["빅토리녹스 스위스 클래식 중식도 18cm (6.8561.18G) 85×18×309\n빅토리녹스 우드 키친 클리버 18cm (5.4000.18) 94×20×324", "Victorinox Swiss Classic Chinese-style chef's knife 18 cm (6.8561.18G) 85×18×309\nVictorinox Wood kitchen cleaver 18 cm (5.4000.18) 94×20×324"],
  ladderM: ["워너 6004 4피트 사다리 483×733×1219\n워너 6204 4피트 사다리 506×737×1219", "Werner 6004 4 ft step ladder 483×733×1219\nWerner 6204 4 ft step ladder 506×737×1219"],
  ladderS: ["이케아 BEKVÄM 스텝스툴 50cm 430×390×500", "IKEA BEKVÄM step stool, 50 cm 430×390×500"],
  ladle: ["옥소 굿그립 나일론 국자 (1190800) 89×76×330\n옥소 굿그립 스테인리스 국자 91×81×302", "OXO Good Grips nylon ladle (1190800) 89×76×330\nOXO Good Grips polished stainless ladle 91×81×302"],
  latte: ["아크미 라떼컵 280ml 108×108×65", "Acme latte cup 280 ml 108×108×65"],
  lboxL: ["이케아 SAMLA 뚜껑 수납함 65L 570×390×420", "IKEA SAMLA box with lid 65 L 570×390×420"],
  lboxM: ["이케아 SAMLA 뚜껑 수납함 45L 570×390×290", "IKEA SAMLA box with lid 45 L 570×390×290"],
  lboxS: ["이케아 SAMLA 뚜껑 수납함 22L 390×280×280", "IKEA SAMLA box with lid 22 L 390×280×280"],
  lboxSlim: ["이케아 SAMLA 뚜껑 수납함 55L (침대밑) 790×570×180", "IKEA SAMLA box with lid 55 L (under-bed) 790×570×180"],
  ledstrip: ["필립스 휴 라이트스트립 플러스 V4 (2m) 2000×15×5.5\n필립스 휴 라이트스트립 플러스 V4 연장 (1m) 1000×15×5.5", "Philips Hue Lightstrip Plus V4 (2 m) 2000×15×5.5\nPhilips Hue Lightstrip Plus V4 extension (1 m) 1000×15×5.5"],
  lighter: ["빅 맥시 J26 라이터 25×15×82", "BIC Maxi J26 lighter 25×15×82"],
  lighterF: ["지포 클래식 라이터 38.1×12.7×57.2", "Zippo Classic lighter 38.1×12.7×57.2"],
  lightstick: ["BTS 공식 응원봉 ver.4 (아미밤) 93×93×218", "BTS Official Light Stick ver.4 (ARMY Bomb) 93×93×218"],
  litterH: ["캣잇 후드 화장실 점보 569×500×465\n캣잇 후드 화장실 라지 569×389×465", "Catit hooded cat pan, Jumbo 569×500×465\nCatit hooded cat pan, Large 569×389×465"],
  kibble: ["샤피 건식 사료 15kg 484×153×664\n라이프롱 컴플리트 15kg 375×150×700", "Chappie dry dog food 15 kg 484×153×664\nLifelong Complete 15 kg 375×150×700"],
  litterO: ["펫메이트 베이직 오픈 화장실 점보 559×419×165\n펫메이트 하이백 오픈 화장실 점보 584×475×305", "Petmate Basic open litter pan, Jumbo 559×419×165\nPetmate Hi-Back open litter pan, Jumbo 584×475×305"],
  lockboxL: ["락앤락 HPL826 (2.6L) 248×180×93\n락앤락 HPL834 (3.9L) 295×230×84", "LocknLock HPL826 (2.6 L) 248×180×93\nLocknLock HPL834 (3.9 L) 295×230×84"],
  lockboxM: ["락앤락 HPL817 (1.0L) 205×134×69", "LocknLock HPL817 (1.0 L) 205×134×69"],
  lockboxS: ["락앤락 HPL806 (350ml) 135×102×52\n락앤락 HPL815 (550ml) 181×128×52", "LocknLock HPL806 (350 ml) 135×102×52\nLocknLock HPL815 (550 ml) 181×128×52"],
  locker: ["실리 산업용 양문 캐비닛 1800mm 900×450×1800\nRS PRO 1도어 철제 락커 450×450×1800", "Sealey industrial cabinet, 2-door, 1800 mm 900×450×1800\nRS PRO 1-door steel locker 450×450×1800"],
  loft: ["이케아 STORÅ 로프트베드 140×200 2130×1520×2140", "IKEA STORÅ loft bed frame, 140×200 2130×1520×2140"],
  lug20: ["리모와 에센셜 캐빈 390×230×550\n쌤소나이트 프록시스 스피너 55 400×200×550", "Rimowa Essential Cabin 390×230×550\nSamsonite Proxis Spinner 55 400×200×550"],
  lug24: ["리모와 에센셜 체크인 M 430×240×670", "Rimowa Essential Check-In M 430×240×670"],
  lug26: ["쌤소나이트 프록시스 스피너 69 480×290×690\n쌤소나이트 매그넘 에코 스피너 69 480×300×690\n리모와 오리지널 체크인 M 440×275×690", "Samsonite Proxis Spinner 69 480×290×690\nSamsonite Magnum Eco Spinner 69 480×300×690\nRimowa Original Check-In M 440×275×690"],
  lug28: ["쌤소나이트 프록시스 스피너 75 510×310×750\n쌤소나이트 매그넘 에코 스피너 75 510×320×750\n리모와 에센셜 체크인 L 500×265×770", "Samsonite Proxis Spinner 75 510×310×750\nSamsonite Magnum Eco Spinner 75 510×320×750\nRimowa Essential Check-In L 500×265×770"],
  lug30: ["쌤소나이트 프록시스 스피너 81 570×320×810\n리모와 에센셜 트렁크 플러스 410×370×800", "Samsonite Proxis Spinner 81 570×320×810\nRimowa Essential Trunk Plus 410×370×800"],
  martiniG: ["리델 익스트림 마티니 글라스 113×113×175", "Riedel Extreme Martini glass 113×113×175"],
  massage: ["파나소닉 EP-MA73 (기본자세) 830.6×1219.2×1150.6\n바디프랜드 팬텀 로보 BFR-8060 (기본자세) 850×1630×1200", "Panasonic EP-MA73 (upright) 830.6×1219.2×1150.6\nBodyfriend Phantom Rovo BFR-8060 (upright) 850×1630×1200"],
  mbed: ["씰리 이즈 모션베드 (트윈 XL) 952.5×2019.3×398.8", "Sealy Ease adjustable base (Twin XL) 952.5×2019.3×398.8"],
  mbedQ: ["템퍼 에르고 스마트 베이스 (퀸) 1524×2032×406.4", "Tempur-Pedic Ergo Smart Base (Queen) 1524×2032×406.4"],
  megaph: ["TOA ER-3215 (마이크 장착) 210×381×291", "TOA ER-3215 (with mic attached) 210×381×291"],
  mfpD: ["엡손 에코탱크 L3250 375×347×179\n캐논 픽스마 G3510 445×330×163", "Epson EcoTank L3250 375×347×179\nCanon PIXMA G3510 445×330×163"],
  mfpF: ["캐논 이미지러너 어드밴스 DX C3926i (DADF-C1 장착) 565×722×897\n신도리코 D420 (본체) 615×685×906", "Canon imageRUNNER ADVANCE DX C3926i (with DADF-C1) 565×722×897\nSindoh D420 (main unit) 615×685×906"],
  mic: ["슈어 SM58 51×51×162\n슈어 SM57 32×32×157", "Shure SM58 51×51×162\nShure SM57 32×32×157"],
  mixer: ["키친에이드 아티산 5KSM175 (4.8L) 240×370×360\n스메그 SMF02 221×402×378\n켄우드 셰프 KVC3100 280×380×300", "KitchenAid Artisan 5KSM175 (4.8 L) 240×370×360\nSmeg SMF02 221×402×378\nKenwood Chef KVC3100 280×380×300"],
  moka: ["비알레띠 모카 익스프레스 3컵 140×100×170", "Bialetti Moka Express 3-cup 140×100×170"],
  mon24: ["델 P2425H 24인치 (스탠드 포함, 최저 높이) 538.64×181.75×364\nLG 24MR400 23.8인치 (스탠드 포함) 540×200×414", "Dell P2425H 24\" (with stand, lowest) 538.64×181.75×364\nLG 24MR400 23.8\" (with stand) 540×200×414"],
  mon27c: ["삼성 오디세이 G5 27인치 커브드 (스탠드 포함) 616.6×272.6×477.4", "Samsung Odyssey G5 27\" curved (with stand) 616.6×272.6×477.4"],
  mon32: ["LG 32UN650 31.5인치 4K (스탠드 포함, 최저 높이) 714.3×226.7×485.9\n델 S3225QS 31.5인치 4K (스탠드 포함, 최저 높이) 712.54×221.84×445.74", "LG 32UN650 31.5\" 4K (with stand, lowest) 714.3×226.7×485.9\nDell S3225QS 31.5\" 4K (with stand, lowest) 712.54×221.84×445.74"],
  mon32c: ["삼성 오디세이 G5 32인치 커브드 C32G55T (스탠드 포함) 710.1×272.6×533.6\n델 S3222DGM 32인치 커브드 (스탠드 포함, 최저 높이) 708.76×237.61×455.98", "Samsung Odyssey G5 32\" curved C32G55T (with stand) 710.1×272.6×533.6\nDell S3222DGM 32\" curved (with stand, lowest) 708.76×237.61×455.98"],
  mtable: ["얼스라이트 스피릿 마사지 테이블 (최고 높이) 1860×760×840", "Earthlite Spirit massage table (max height) 1860×760×840"],
  mug: ["하리오 스테인리스 서멀 머그 470ml (손잡이 포함) 124×89×128", "Hario Stainless Thermal Mug 470 ml (with handle) 124×89×128"],
  mushroom: ["루이스폴센 판텔라 160 포터블 160×160×232\n플로스 벨홉 125×125×210", "Louis Poulsen Panthella 160 Portable 160×160×232\nFlos Bellhop 125×125×210"],
  night: ["이케아 HEMNES 침대협탁 460×350×700\n이케아 MALM 2칸 서랍장 400×480×550", "IKEA HEMNES nightstand 460×350×700\nIKEA MALM 2-drawer chest 400×480×550"],
  oven: ["삼성 NV7B41201AS 빌트인 오븐 (76L) 595×570×596", "Samsung NV7B41201AS built-in oven (76 L) 595×570×596"],
  overbed: ["드라이브 메디컬 오버베드 테이블 (최고 높이) 762×394×1143", "Drive Medical overbed table (max height) 762×394×1143"],
  p3dC: ["뱀부랩 P1S 389×389×458\n뱀부랩 X1 카본 389×389×457", "Bambu Lab P1S 389×389×458\nBambu Lab X1 Carbon 389×389×457"],
  p3dO: ["뱀부랩 A1 385×410×430\n프루사 MK4S 500×550×400", "Bambu Lab A1 385×410×430\nOriginal Prusa MK4S 500×550×400"],
  padctrl: ["노베이션 런치패드 X 241×241×17.5\n에이블톤 푸시 3 380×318×44.5", "Novation Launchpad X 241×241×17.5\nAbleton Push 3 380×318×44.5"],
  pager: ["LRS 코스터 페이저 RX-CS7 108×108×20", "LRS coaster pager RX-CS7 108×108×20"],
  pan: ["휘슬러 아다만트 클래식 28cm 280×480×95\n휘슬러 아다만트 컴포트 28cm 319×480×80", "Fissler Adamant Classic 28 cm 280×480×95\nFissler Adamant Comfort 28 cm 319×480×80"],
  panL: ["롯지 무쇠 스킬렛 12인치 L10SK3 319×457×57", "Lodge cast iron skillet 12\" L10SK3 319×457×57"],
  panS: ["WMF 프로피 프라이팬 20cm 215×399×76\nWMF 논스틱 프라이팬 20cm 216×420×74", "WMF Profi fry pan 20 cm 215×399×76\nWMF Non-Stick fry pan 20 cm 216×420×74"],
  pbankF: ["삼성 보조배터리 10,000mAh EB-P3400 70×15.6×148\n삼성 보조배터리 10,000mAh EB-P3401 72×14.9×148", "Samsung 10,000 mAh battery pack EB-P3400 70×15.6×148\nSamsung 10,000 mAh battery pack EB-P3401 72×14.9×148"],
  pbankP: ["앤커 나노 보조배터리 22.5W 일체형 USB-C A1653 77×25×36.8", "Anker Nano Power Bank 22.5W built-in USB-C A1653 77×25×36.8"],
  pctower: ["프랙탈 디자인 North (받침 포함) 215×447×469\nNZXT H5 Flow (2024) 225×430×465", "Fractal Design North (incl. feet) 215×447×469\nNZXT H5 Flow (2024) 225×430×465"],
  pencase: ["코쿠요 C2 펜케이스 S 200×45×45\n코쿠요 C2 펜케이스 L 200×50×50", "KOKUYO C2 pen case S 200×45×45\nKOKUYO C2 pen case L 200×50×50"],
  penholdS: ["무인양품 아크릴 펜 스탠드 55×45×90\n무인양품 아크릴 펜 스탠드 L 73×57×88\n이케아 DRÖNJÖNS 드뢴엔스 펜꽂이 100×100×110", "MUJI acrylic pen stand 55×45×90\nMUJI acrylic pen stand, Large 73×57×88\nIKEA DRÖNJÖNS pen cup 100×100×110"],
  pentabM: ["와콤 인튜어스 M (CTL-6100) 264×200×8.8\n와콤 인튜어스 프로 M (PTH-660) 338×219×8\n와콤 인튜어스 프로 M (PTK-670) 291×206×7", "Wacom Intuos M (CTL-6100) 264×200×8.8\nWacom Intuos Pro M (PTH-660) 338×219×8\nWacom Intuos Pro M (PTK-670) 291×206×7"],
  pentabS: ["와콤 인튜어스 S (CTL-4100) 200×160×8.8\nXP-Pen 데코 미니7 260.2×162.2×9.3\n휴이온 인스피로이 H640P 260×147.7×8", "Wacom Intuos S (CTL-4100) 200×160×8.8\nXP-Pen Deco Mini7 260.2×162.2×9.3\nHuion Inspiroy H640P 260×147.7×8"],
  pet: ["페테이너 1.5L 탄산 PET병 (28mm PCO 1810) 94.75×94.75×300\n페테이너 1.5L 탄산 PET병 (돔형) 94.4×94.4×317", "Petainer 1.5 L soda PET bottle (28 mm PCO 1810) 94.75×94.75×300\nPetainer 1.5 L soda PET bottle (dome) 94.4×94.4×317"],
  petcarrier: ["셰르파 오리지널 디럭스 캐리어 M 279×432×267\n셰르파 오리지널 디럭스 캐리어 L 298×483×292\n펫메이트 투도어 탑로드 켄넬 19인치 325×493×254", "Sherpa Original Deluxe carrier, Medium 279×432×267\nSherpa Original Deluxe carrier, Large 298×483×292\nPetmate Two Door Top Load kennel 19\" 325×493×254"],
  petfount: ["캣잇 플라워 분수 3L 221×211×190.5\n펫세이프 드링크웰 360 스테인리스 362×362×171.5", "Catit Flower Fountain 3 L 221×211×190.5\nPetSafe Drinkwell 360 Stainless 362×362×171.5"],
  petri: ["팔콘 351029 페트리 접시 (공칭 100×15mm) 87.91×87.91×13.72\n팔콘 351007 페트리 접시 (공칭 60×15mm) 54.81×54.81×15", "Falcon 351029 petri dish (nominal 100×15 mm) 87.91×87.91×13.72\nFalcon 351007 petri dish (nominal 60×15 mm) 54.81×54.81×15"],
  petstroller: ["펫기어 노집 스페셜 에디션 유모차 540×775×1016", "Pet Gear NO-ZIP Special Edition stroller 540×775×1016"],
  phonePush: ["파나소닉 KX-TS500 유선 전화기 150×200×96\n파나소닉 KX-TS880 유선 전화기 172×220×93", "Panasonic KX-TS500 corded phone 150×200×96\nPanasonic KX-TS880 corded phone 172×220×93"],
  phoneLcd: ["파나소닉 KX-TS880 (LCD 발신자 표시) 172×220×104 (설명서 기준 높이 93)\n파나소닉 KX-TSC11 150×200×96", "Panasonic KX-TS880 (caller-ID LCD) 172×220×104 (manual gives height 93)\nPanasonic KX-TSC11 150×200×96"],
  phoneRot: ["웨스턴 일렉트릭 모델 500 다이얼 전화기 (1955) 203×216×127", "Western Electric Model 500 rotary telephone (1955) 203×216×127"],
  pianoG: ["야마하 GB1K 1460×1510×990\n야마하 C3X 1490×1860×1010\n야마하 C7X 1550×2270×1020", "Yamaha GB1K 1460×1510×990\nYamaha C3X 1490×1860×1010\nYamaha C7X 1550×2270×1020"],
  pingpong: ["코르닐로 500X 아웃도어 1670×2740×760", "Cornilleau 500X Outdoor 1670×2740×760"],
  pinmic: ["슈어 BLX1 바디팩 송신기 64×21×110", "Shure BLX1 bodypack transmitter 64×21×110"],
  plantL: ["이케아 FEJKA 인조화분 벤자민 (화분Ø21cm) 210×210×1700", "IKEA FEJKA artificial potted plant, weeping fig (Ø21 cm pot) 210×210×1700"],
  plantM: ["이케아 FEJKA 인조화분 몬스테라 (화분Ø19cm) 190×190×900", "IKEA FEJKA artificial potted plant, monstera (Ø19 cm pot) 190×190×900"],
  plantS: ["이케아 FEJKA 인조화분 장미 (화분Ø12cm) 120×120×470", "IKEA FEJKA artificial potted plant, rose (Ø12 cm pot) 120×120×470"],
  pos: ["스퀘어 레지스터 (판매자 단말) 175×127×254", "Square Register (seller display) 175×127×254"],
  pot: ["르크루제 시그니처 원형 무쇠냄비 22cm (손잡이 포함) 300×233×152", "Le Creuset Signature round casserole 22 cm (with handles) 300×233×152"],
  powerstrip: ["APC 서지어레스트 P11VT3 (11구) 302×119×40", "APC SurgeArrest P11VT3 (11 outlets) 302×119×40"],
  prtI: ["엡손 에코탱크 L1250 375×347×169\n캐논 픽스마 G1020 (트레이 접은 상태) 445×330×135", "Epson EcoTank L1250 375×347×169\nCanon PIXMA G1020 (trays retracted) 445×330×135"],
  prtL: ["HP 레이저젯 M211dw 355×279.5×205\n브라더 HL-L2350DW 356×360×183", "HP LaserJet M211dw 355×279.5×205\nBrother HL-L2350DW 356×360×183"],
  pullup: ["웨이더 파워타워 1040×1450×2130", "Weider Power Tower 1040×1450×2130"],
  purifier: ["LG 퓨리케어 오브제컬렉션 정수기 WD518AN 168×398×400\n코웨이 CHP-06DL 260×440×510", "LG PuriCare Objet Collection WD518AN 168×398×400\nCoway CHP-06DL 260×440×510"],
  qtumbL: ["스탠리 퀜처 H2.0 플로우스테이트 40oz (1.18L) 147.8×98×312.4", "Stanley Quencher H2.0 FlowState 40 oz 147.8×98×312.4"],
  qtumbM: ["스탠리 퀜처 H2.0 플로우스테이트 30oz (887ml) 137.2×87.9×274.3", "Stanley Quencher H2.0 FlowState 30 oz 137.2×87.9×274.3"],
  rack: ["이케아 MULIG 뮬리그 옷걸이 990×460×1520\n이케아 TURBO 투르보 옷걸이 1170×590×1480\n이케아 RIGGA 리가 옷걸이 (최대 높이) 1110×510×1750", "IKEA MULIG clothes rack 990×460×1520\nIKEA TURBO clothes rack 1170×590×1480\nIKEA RIGGA clothes rack (max height) 1110×510×1750"],
  rack2: ["샵포샵스 헤비듀티 2단 행거 R1260-2CH (최대 높이) 1530×560×1800", "Shop for Shops heavy-duty double-rail rack R1260-2CH (max height) 1530×560×1800"],
  rackS: ["이케아 ELVARLI 엘바를리 옷장 조합 165cm 1648×400×2160\n이케아 ELVARLI 엘바를리 오픈수납 조합 165cm 1650×550×2160\n이케아 BOAXEL 보악셀 조합 165cm 1650×400×2010", "IKEA ELVARLI wardrobe combination 165 cm 1648×400×2160\nIKEA ELVARLI open storage combination 165 cm 1650×550×2160\nIKEA BOAXEL combination 165 cm 1650×400×2010"],
  radio: ["소니 ICF-506 223.5×62×126.5\n파나소닉 RF-2400D 234×82×122", "Sony ICF-506 223.5×62×126.5\nPanasonic RF-2400D 234×82×122"],
  reformer: ["밸런스드바디 알레그로2 리포머 (풋바·다리 포함) 2387.6×793.8×381\n밸런스드바디 알레그로2 리포머 (다리 없음) 2387.6×793.8×228.6", "Balanced Body Allegro 2 Reformer (with footbar and legs) 2387.6×793.8×381\nBalanced Body Allegro 2 Reformer (no legs) 2387.6×793.8×228.6"],
  remoteTV: ["LG 매직리모컨 MR23GN 31.2×32.3×191", "LG Magic Remote MR23GN 31.2×32.3×191"],
  retropc: ["애플 아이맥 G3 (1998, 본다이 블루) 386×447×401\n애플 아이맥 G3 (2001) 381×435×381", "Apple iMac G3 (1998, Bondi Blue) 386×447×401\nApple iMac G3 (2001) 381×435×381"],
  retropcD: ["애플 아이맥 G4 15\" (2002, 키보드 제외) 폭 384–415 × 깊이 270–415 × 높이 329–509, 받침 지름 270\n이 모델은 앞에 놓은 키보드까지의 크기, 반구 높이는 추정", "Apple iMac G4 15\" (2002, without keyboard) 384–415 W × 270–415 D × 329–509 H, base Ø270\nThis model's size includes the keyboard in front; the dome's height is estimated"],
  ricecooker: ["쿠쿠 CRP-DHSR0609F (6인용) 378×266×256\n조지루시 NP-HCC10 (5.5컵) 254×356×203", "Cuckoo CRP-DHSR0609F (6-cup) 378×266×256\nZojirushi NP-HCC10 (5.5-cup) 254×356×203"],
  robot: ["로보락 S8+ 353×350×96.5\n삼성 파워봇 VR05R5050WK 340×340×85", "Roborock S8+ 353×350×96.5\nSamsung POWERbot VR05R5050WK 340×340×85"],
  rocksG: ["리델 드링크 스페시픽 락 글라스 283ml 82×82×83", "Riedel Drink Specific Rocks Glass 283 ml 82×82×83"],
  rollator: ["드라이브 메디컬 니트로 DLX 609.6×711.2×850.9\n드라이브 메디컬 니트로 스프린트 (최고 높이) 609.6×698.5×927.1", "Drive Medical Nitro DLX 609.6×711.2×850.9\nDrive Medical Nitro Sprint (max height) 609.6×698.5×927.1"],
  safeL: ["리버티 센추리온 12 총기 금고 464×406×1511", "Liberty Centurion 12 gun safe 464×406×1511"],
  safeM: ["센트리세이프 SFW123 내화 금고 (1.23 cu ft) 414×490×452\n센트리세이프 SFW082 내화 금고 (0.82 cu ft) 414×490×348", "SentrySafe SFW123 fire/water safe (1.23 cu ft) 414×490×452\nSentrySafe SFW082 fire/water safe (0.82 cu ft) 414×490×348"],
  safeS: ["예일 YSV/200/DB1 소형 금고 310×200×200\n예일 YSV/250/DB1 중형 금고 350×250×250", "Yale YSV/200/DB1 small value safe 310×200×200\nYale YSV/250/DB1 medium value safe 350×250×250"],
  salon: ["타카라벨몬트 초코 스타일링 체어 590×970×860\n타카라벨몬트 카딜라 M 575×975×930", "Takara Belmont Choco styling chair 590×970×860\nTakara Belmont Cadilla M 575×975×930"],
  sauce16: ["WMF 인스피레이션 편수냄비 16cm 187×331×91\nWMF 미니 편수냄비 16cm 172×307×65", "WMF Inspiration saucepan 16 cm 187×331×91\nWMF Mini saucepan 16 cm 172×307×65"],
  sauce20: ["WMF 컴팩트 퀴진 편수냄비 20cm 215×388×116", "WMF Compact Cuisine saucepan 20 cm 215×388×116"],
  sauna1: ["다이내믹 사우나 바르셀로나 DYN-6106-01 (1~2인) 990.6×914.4×1854.2", "Dynamic Saunas Barcelona DYN-6106-01 (1–2 person) 990.6×914.4×1854.2"],
  sauna2: ["다이내믹 사우나 베니스 DYN-6210-01 (2인) 1270×1066.8×1905\n다이내믹 사우나 산마리노 DYN-6206-01 (2인) 1193.8×1066.8×1905", "Dynamic Saunas Venice DYN-6210-01 (2 person) 1270×1066.8×1905\nDynamic Saunas San Marino DYN-6206-01 (2 person) 1193.8×1066.8×1905"],
  sbar: ["소노스 빔 (2세대) 651×100×68\n보스 스마트 울트라 사운드바 1045×107×58", "Sonos Beam (Gen 2) 651×100×68\nBose Smart Ultra Soundbar 1045×107×58"],
  sbarL: ["삼성 HW-Q990D (메인 바) 1232×138×70\n삼성 HW-S800D 울트라 슬림 (메인 바) 1160×39.9×38", "Samsung HW-Q990D (main bar) 1232×138×70\nSamsung HW-S800D Ultra Slim (main bar) 1160×39.9×38"],
  scr100: ["엘리트스크린 M100H 수동 풀다운 100인치 2383×71×1519\n엘리트스크린 세이블프레임2 ER100WH2 고정형 100인치 2334×41×1364", "Elite Screens Manual B M100H 100\" 2383×71×1519\nElite Screens SableFrame 2 ER100WH2 100\" fixed frame 2334×41×1364"],
  scr120: ["엘리트스크린 M120H 수동 풀다운 120인치 2817×69×1763", "Elite Screens Manual B M120H 120\" 2817×69×1763"],
  scr150: ["엘리트스크린 M150XWH2 수동 풀다운 150인치 3520×69×2149", "Elite Screens Manual M150XWH2 150\" 3520×69×2149"],
  scr80: ["엘리트스크린 매뉴얼 시리즈 수동 풀다운 80인치 1930×69×1255", "Elite Screens Manual Series pull-down 80\" 1930×69×1255"],
  scrTri: ["엘리트스크린 삼각대 T85UWS1 85인치 (펼친 상태) 1697×1100×2685", "Elite Screens Tripod T85UWS1 85\" (set up) 1697×1100×2685"],
  scratchF: ["프리스코 더블와이드 스크래처 457×248×51\n캣잇 스크래처 와이드 445×178×51\n캣잇 스크래처 내로우 483×127×51", "Frisco Double-Wide cat scratcher 457×248×51\nCatit scratcher, wide 445×178×51\nCatit scratcher, narrow 483×127×51"],
  scratchW: ["펫퓨전 얼티밋 스크래처 라운지 267×864×267", "PetFusion Ultimate Cat Scratcher Lounge 267×864×267"],
  servebot: ["LG 클로이 서브봇 LDLTR30 550×560×1370\n푸두 벨라봇 565×537×1290\n푸두 벨라봇 프로 570×550×1290", "LG CLOi ServeBot LDLTR30 550×560×1370\nPudu BellaBot 565×537×1290\nPudu BellaBot Pro 570×550×1290"],
  shampoo: ["타카라벨몬트 에스포아 샴푸대 (고정 다리받침) 650×1958×930\n타카라벨몬트 RS 프라임 샴푸대 (최저) 592×1254×893", "Takara Belmont Espoir backwash (fixed leg rest) 650×1958×930\nTakara Belmont RS Prime backwash (lowest) 592×1254×893"],
  shelf: ["이케아 이바르 2섹션 1340×300×1790\n이케아 이바르 1섹션 890×300×1790", "IKEA IVAR 2 sections 1340×300×1790\nIKEA IVAR 1 section 890×300×1790"],
  shoecab: ["이케아 HEMNES 신발장 2칸 890×300×1270\n이케아 HEMNES 신발장 4칸 1070×220×1010", "IKEA HEMNES shoe cabinet, 2 compartments 890×300×1270\nIKEA HEMNES shoe cabinet, 4 compartments 1070×220×1010"],
  shoptrolley: ["롤서 I-Max 2륜 410×320×1050\n롤서 로직 투어 395×325×1060", "Rolser I-Max 2-wheel 410×320×1050\nRolser Logic Tour 395×325×1060"],
  shovel: ["피스카스 솔리드+ 삽 (XL 날) 210×150×1270", "Fiskars Solid+ spade (XL blade) 210×150×1270"],
  showB15: ["터보에어 냉장 베이커리 쇼케이스 TBP60-54FN-S (3단) 1500×700×1318\n터보에어 TBP60-46FDN (2단) 1498.6×698.5×1127.1", "Turbo Air refrigerated bakery case TBP60-54FN-S (3-tier) 1500×700×1318\nTurbo Air TBP60-46FDN (2-tier) 1498.6×698.5×1127.1"],
  showB9: ["터보에어 냉장 베이커리 쇼케이스 TBP36-46NN (캐스터 제외) 898.5×698.5×1127.1", "Turbo Air refrigerated bakery case TBP36-46NN (excl. casters) 898.5×698.5×1127.1"],
  showGD: ["트루 3도어 유리문 음료 냉장고 GDM-72 (손잡이 제외) 1985×759×1998", "True 3-door glass merchandiser GDM-72 (excl. handles) 1985×759×1998"],
  showIF: ["AHT 파리 210 아일랜드 냉동 쇼케이스 (후면 높이) 2102×853×833", "AHT Paris 210 island freezer (rear height) 2102×853×833"],
  showM18: ["트루 커브드 글라스 델리 쇼케이스 TCGG-72 1835.2×895.4×1212.9", "True curved glass deli case TCGG-72 1835.2×895.4×1212.9"],
  showOD: ["캐리어 옵티머 로우프런트 다단 오픈쇼케이스 1948L 1875×840×2040\n터보에어 오픈 다단 냉장 쇼케이스 TOM-72EB-N 1828.8×758.8×2060.6", "Carrier Optimer Low Front multideck 1948 L 1875×840×2040\nTurbo Air open multideck TOM-72EB-N 1828.8×758.8×2060.6"],
  showerbooth: ["멀린 NIX 코너형 샤워부스 900×900×1900\n멀린 8 시리즈 코너형 샤워부스 900×900×1950\n멀린 10 시리즈 코너형 샤워부스 900×900×2000", "Merlyn NIX quadrant enclosure 900×900×1900\nMerlyn 8 Series quadrant 900×900×1950\nMerlyn 10 Series quadrant 900×900×2000"],
  slidephone: ["삼성 SGH-D900 (닫았을 때) 51×12.9×103.5\n노키아 8800 (닫았을 때) 45×15×107", "Samsung SGH-D900 (closed) 51×12.9×103.5\nNokia 8800 (closed) 45×15×107"],
  speaker: ["얼티밋이어스 BOOM 3 73×73×184\n보스 사운드링크 리볼브+ II 105×105×184", "Ultimate Ears BOOM 3 73×73×184\nBose SoundLink Revolve+ II 105×105×184"],
  spice: ["카멘스타인 워너 16병 회전 양념통 랙 178×178×260", "Kamenstein Warner 16-jar revolving spice rack 178×178×260"],
  sponge: ["스카치브라이트 헤비듀티 수세미 420E 66×17×111\n스카치브라이트 스크럽 도트 헤비듀티 66×15×111", "Scotch-Brite Heavy Duty Scrub Sponge 420E 66×17×111\nScotch-Brite Scrub Dots Heavy Duty 66×15×111"],
  stepmill: ["스테어마스터 8Gx 864×1473×2007", "StairMaster 8Gx 864×1473×2007"],
  stickvac: ["다이슨 V15 디텍트 250×266×1260\n삼성 비스포크 제트 VS20B95973B (스틱) 250×210×1000\nLG 코드제로 오브제컬렉션 A9S (본체) 300×245×1120", "Dyson V15 Detect 250×266×1260\nSamsung Bespoke Jet VS20B95973B (stick) 250×210×1000\nLG CordZero Objet Collection A9S (body) 300×245×1120"],
  stickvacS: ["삼성 비스포크 제트 VS20B95973B (청정스테이션 거치) 300×300×1165\nLG 코드제로 A9S 올인원타워 (타워) 256×298×1009\nLG 코드제로 A9T 올인원타워 (타워) 260×300×1010", "Samsung Bespoke Jet VS20B95973B (on Clean Station) 300×300×1165\nLG CordZero A9S All-in-One Tower (tower) 256×298×1009\nLG CordZero A9T All-in-One Tower (tower) 260×300×1010"],
  stretchP: ["펀노 108-AF 접이식 들것 559×2286×152", "Ferno Model 108-AF folding stretcher 559×2286×152"],
  stretchT: ["스트라이커 파워프로 XT (최고 높이) 580×2060×1050\n펀노 파워 X1 (최대 적재 높이) 607×2030×914", "Stryker Power-PRO XT (highest position) 580×2060×1050\nFerno POWER X1 (max loading height) 607×2030×914"],
  stroller: ["부가부 폭스 5 (펼침) 600×930×1050\n싸이벡스 프리암 4 (펼침, 최대) 603×921×1130", "Bugaboo Fox 5 (unfolded) 600×930×1050\nCybex Priam 4 (unfolded, max) 603×921×1130"],
  sunbed: ["이케아 NÄMMARÖ 선베드 670×1930×780\n이케아 SEGERÖN 선베드 720×2050×380", "IKEA NÄMMARÖ sun lounger 670×1930×780\nIKEA SEGERÖN sun lounger 720×2050×380"],
  swheel: ["로지텍 G29 드라이빙 포스 (휠) 260×278×270\n트러스트마스터 T300 RS GT 350×450×320", "Logitech G29 Driving Force (wheel) 260×278×270\nThrustmaster T300 RS GT 350×450×320"],
  tablelamp: ["루이스폴센 PH 3/2 테이블 290×290×472\n루이스폴센 판텔라 400 테이블 400×400×550", "Louis Poulsen PH 3/2 Table 290×290×472\nLouis Poulsen Panthella 400 Table 400×400×550"],
  tankL: ["주웰 리오 240 + 전용 캐비닛 1210×410×1280\n주웰 리오 180 + 전용 캐비닛 1010×410×1230", "Juwel Rio 240 with base cabinet 1210×410×1280\nJuwel Rio 180 with base cabinet 1010×410×1230"],
  tankS: ["플루발 스펙 III (10L) 275×223×300\n플루발 엣지 23L (후드 포함) 430×260×355\n플루발 스펙 V (19L) 520×190×295", "Fluval Spec III (10 L) 275×223×300\nFluval Edge 23 L (incl. hood) 430×260×355\nFluval Spec V (19 L) 520×190×295"],
  tape: ["스카치 C-38 테이프 디스펜서 69×163×68", "Scotch C-38 desktop tape dispenser 69×163×68"],
  tapeL: ["3M 스카치 C25 헤비듀티 디스펜서 129.5×269.2×154.9", "3M Scotch C25 heavy-duty dispenser 129.5×269.2×154.9"],
  tapeRD: ["mt 마스킹테이프 솔리드 15mm×7m 44×44×15", "mt Solids washi tape 15 mm × 7 m 44×44×15"],
  tapeRP: ["스카치 3850 헤비듀티 박스테이프 48mm×50m 102×102×48", "Scotch 3850 heavy-duty packaging tape 48 mm × 50 m 102×102×48"],
  tapeS: ["3M 스카치 C38 테이프 디스펜서 67.3×161.7×68", "3M Scotch C38 desktop dispenser 67.3×161.7×68"],
  teainf: ["하리오 점핑 리프 티팟 600ml 162×122×140\n보덤 아쌈 티프레스 1.0L 194×148×155\n하리오 점핑 리프 P 350 125×98×127", "Hario Jumping Leaf tea pot 600ml 162×122×140\nBodum Assam tea press 1.0 L 194×148×155\nHario Jumping Leaf P 350 125×98×127"],
  teapotE: ["하리오 점핑 티팟 800ml 225×137×130", "Hario Jumping Tea Pot 800ml 225×137×130"],
  tent: ["콜맨 선돔 4인용 2743×2134×1499", "Coleman Sundome 4-Person 2743×2134×1499"],
  thermoIR: ["아이헬스 PT3 비접촉 이마 체온계 34×39.1×136.9", "iHealth PT3 no-touch forehead thermometer 34×39.1×136.9"],
  thermoS: ["오므론 MC-246 19.4×10×132.5", "Omron MC-246 19.4×10×132.5"],
  tknife: ["빅토리녹스 스위스 클래식 스테이크 나이프 (6.7233.20) 21×12×220", "Victorinox Swiss Classic steak knife (6.7233.20) 21×12×220"],
  toaster: ["스메그 TSF01 2구 토스터 310×195×198\n듀얼릿 클래식 2구 토스터 260×210×220", "Smeg TSF01 2-slice toaster 310×195×198\nDualit Classic 2-slice toaster 260×210×220"],
  toasterO: ["발뮤다 더 토스터 357×321×209\n발뮤다 더 토스터 프로 358×325×208", "BALMUDA The Toaster 357×321×209\nBALMUDA The Toaster Pro 358×325×208"],
  toolGrinder: ["마끼다 GA4530 115mm 그라인더 (세워둔 상태) 128×103×266", "Makita GA4530 115 mm angle grinder (standing upright) 128×103×266"],
  toolNipper: ["크니펙스 니퍼 70 01 160 50×13×160", "Knipex diagonal cutter 70 01 160 50×13×160"],
  trackertag: ["애플 에어태그 (세워둔 상태) 31.9×8×31.9", "Apple AirTag (standing on edge) 31.9×8×31.9"],
  treadmill: ["노르딕트랙 커머셜 1750 864×1835×1549\n라이프피트니스 인테그리티 920×2090×1420\n라이프피트니스 심비오 러너 930×2160×1670", "NordicTrack Commercial 1750 864×1835×1549\nLife Fitness Integrity 920×2090×1420\nLife Fitness Symbio Runner 930×2160×1670"],
  trolley: ["이케아 로스코그 트롤리 380×280×610\n이케아 로스코그 트롤리 (대) 450×350×770", "IKEA RÅSKOG trolley 380×280×610\nIKEA RÅSKOG trolley (large) 450×350×770"],
  tumbler: ["스탠리 클래식 트리거액션 트래블 머그 350ml 68×68×209\n스탠리 스태킹 텀블러 470ml 87×87×145", "Stanley Classic Trigger-Action Travel Mug 350 ml 68×68×209\nStanley Stacking Tumbler 470 ml 87×87×145"],
  turntable: ["오디오테크니카 AT-LP120XUSB 452×352×141.6\n오디오테크니카 AT-LP60X 359.5×373.3×97.5", "Audio-Technica AT-LP120XUSB 452×352×141.6\nAudio-Technica AT-LP60X 359.5×373.3×97.5"],
  tv115: ["TCL QM8 115인치 115QM891G (스탠드 제외) 2565.6×55.9×1470", "TCL QM8 115\" 115QM891G (without stand) 2565.6×55.9×1470"],
  tv32: ["삼성 FHD 스마트TV T5300 32인치 (스탠드 제외) 737.4×74.1×438\nLG HD 스마트TV 32LQ630 (스탠드 제외) 736×82.9×437", "Samsung FHD Smart TV T5300 32\" (without stand) 737.4×74.1×438\nLG HD Smart TV 32LQ630 (without stand) 736×82.9×437"],
  tv43: ["LG UHD UT80 43인치 43UT8050 (스탠드 제외) 967×57.1×564\n삼성 크리스탈 UHD U7000 43인치 (2026, 스탠드 제외) 957.8×76.3×558.8", "LG UHD UT80 43\" 43UT8050 (without stand) 967×57.1×564\nSamsung Crystal UHD U7000 43\" (2026, without stand) 957.8×76.3×558.8"],
  tv50: ["LG UHD UT80 50인치 50UT8000 (스탠드 제외) 1121×57.1×651\n삼성 크리스탈 UHD U7000 50인치 (2026, 스탠드 제외) 1110.8×76.4×643.8", "LG UHD UT80 50\" 50UT8000 (without stand) 1121×57.1×651\nSamsung Crystal UHD U7000 50\" (2026, without stand) 1110.8×76.4×643.8"],
  tv55: ["LG 올레드 evo C4 55인치 OLED55C4 (스탠드 제외) 1222×45.1×703\n삼성 Neo QLED QN90F 55인치 (스탠드 제외) 1227.4×26.9×705.6\n삼성 크리스탈 UHD U7000 55인치 (2026, 스탠드 제외) 1224.6×76.6×707.8", "LG OLED evo C4 55\" OLED55C4 (without stand) 1222×45.1×703\nSamsung Neo QLED QN90F 55\" (without stand) 1227.4×26.9×705.6\nSamsung Crystal UHD U7000 55\" (2026, without stand) 1224.6×76.6×707.8"],
  tv75: ["소니 브라비아 7 K-75XR70 (스탠드 제외) 1668×57×960\n삼성 크리스탈 UHD DU7100 75인치 (스탠드 제외) 1677.5×61.1×962.4", "Sony BRAVIA 7 K-75XR70 (without stand) 1668×57×960\nSamsung Crystal UHD DU7100 75\" (without stand) 1677.5×61.1×962.4"],
  tv85: ["소니 브라비아 7 K-85XR70 (스탠드 제외) 1891×57×1087\n삼성 크리스탈 UHD DU8000 85인치 (스탠드 제외) 1900.9×26.9×1086.1", "Sony BRAVIA 7 K-85XR70 (without stand) 1891×57×1087\nSamsung Crystal UHD DU8000 85\" (without stand) 1900.9×26.9×1086.1"],
  tv98: ["삼성 QLED Q80C 98인치 (스탠드 제외) 2180.6×48.4×1243.9", "Samsung QLED Q80C 98\" (without stand) 2180.6×48.4×1243.9"],
  usbstick: ["샌디스크 울트라 플레어 USB 3.0 13.21×6.6×42.42\n삼성 BAR Plus USB 3.1 15.46×12.02×40.05", "SanDisk Ultra Flair USB 3.0 13.21×6.6×42.42\nSamsung BAR Plus USB 3.1 15.46×12.02×40.05"],
  ustandR: ["이케아 니포센 우산꽂이 250×250×760", "IKEA NIPÅSEN umbrella stand 250×250×760"],
  ustandS: ["야마자키 브릭 우산꽂이 스퀘어 2363 150×150×430", "Yamazaki BRICK square umbrella stand 2363 150×150×430"],
  vanity: ["이케아 HEMNES 화장대 (거울 포함) 1000×500×1590\n이케아 MALM 화장대 1200×410×780", "IKEA HEMNES dressing table with mirror 1000×500×1590\nIKEA MALM dressing table 1200×410×780"],
  vapePod: ["베이포레소 엑스로스 3 23.6×13.7×115.1\n베이포레소 엑스로스 미니 23.4×13.5×98.9", "Vaporesso XROS 3 23.6×13.7×115.1\nVaporesso XROS Mini 23.4×13.5×98.9"],
  vapeStick: ["아이코스 일루마 프라임 홀더 14.5×14.5×101", "IQOS ILUMA PRIME holder 14.5×14.5×101"],
  vending: ["후지전기 캔·PET 음료 자판기 1181×731×1830\n후지전기 36컬럼 자판기 1190×768×1830", "Fuji Electric can & PET beverage vending machine 1181×731×1830\nFuji Electric 36-column vending machine 1190×768×1830"],
  violin: ["야마하 SV-250 사일런트 바이올린 591×117×206", "Yamaha SV-250 Silent Violin 591×117×206"],
  vitM: ["게일로드 큐레이터 아트리움 UCTC24 600×600×1949\nSDB 비트리너바우 전면 유리 진열장 516×500×1800", "Gaylord Archival Curator Atrium case UCTC24 600×600×1949\nSDB Vitrinebouw full-height vitrine 516×500×1800"],
  vitS: ["이케아 데톨프 유리장 430×370×1630", "IKEA DETOLF glass-door cabinet 430×370×1630"],
  vitT: ["게일로드 큐레이터 테라스 테이블형 UCSLG48 1200×600×1003\n게일로드 큐레이터 테라스 테이블형 UCSLG36 902×600×1003", "Gaylord Archival Curator Terrace table-leg case UCSLG48 1200×600×1003\nGaylord Archival Curator Terrace table-leg case UCSLG36 902×600×1003"],
  vr: ["메타 퀘스트 3S 164×197×105", "Meta Quest 3S 164×197×105"],
  wagon: ["맥스포츠 헤비듀티 폴딩 웨건 513×902×572\n콜맨 XL 웨건 533×1016×572", "Mac Sports Heavy Duty folding wagon 513×902×572\nColeman XL Wagon 533×1016×572"],
  walkie: ["모토로라 토크어바웃 T470 56×33×191", "Motorola Talkabout T470 56×33×191"],
  wallac: ["LG 휘센 SQ07BCAWKS (실내기) 754×189×308\nLG 휘센 SQ07BBJWAJ (실내기) 837×189×302\n다이킨 퍼페라 FTXM25R (실내기) 778×272×295", "LG Whisen SQ07BCAWKS (indoor unit) 754×189×308\nLG Whisen SQ07BBJWAJ (indoor unit) 837×189×302\nDaikin Perfera FTXM25R (indoor unit) 778×272×295"],
  wb120: ["노보 에센스 스틸 자석 화이트보드 1200x900 1191×8×891", "Nobo Essence steel magnetic whiteboard 1200x900 1191×8×891"],
  wb180: ["노보 임프레션 프로 스틸 자석 화이트보드 1800x900 1796×19×883\n노보 프리미엄 플러스 스틸 화이트보드 1800x900 1810×14×897", "Nobo Impression Pro steel magnetic whiteboard 1800x900 1796×19×883\nNobo Premium Plus steel whiteboard 1800x900 1810×14×897"],
  wb60: ["노보 에센스 스틸 자석 화이트보드 600x450 595×14×438\n노보 프리미엄 플러스 법랑 화이트보드 600x450 600×14×443", "Nobo Essence steel magnetic whiteboard 600x450 595×14×438\nNobo Premium Plus enamel whiteboard 600x450 600×14×443"],
  wb90: ["노보 에센스 스틸 자석 화이트보드 900x600 898×14×589", "Nobo Essence steel magnetic whiteboard 900x600 898×14×589"],
  wbStand: ["노보 임프레션 프로 이동식 자석 화이트보드 1200x900 1371×600×1788", "Nobo Impression Pro steel magnetic mobile whiteboard 1200x900 1371×600×1788"],
  wbenchA: ["로그 어저스터블 벤치 3.0 (평평할 때) 628.7×1435.1×444.5", "Rogue Adjustable Bench 3.0 (flat) 628.7×1435.1×444.5"],
  wbenchF: ["로그 플랫 유틸리티 벤치 2.0 355.6×1193.8×457.2", "Rogue Flat Utility Bench 2.0 355.6×1193.8×457.2"],
  wclockR: ["이케아 트롬마 벽시계 250×40×250", "IKEA TROMMA wall clock 250×40×250"],
  wdisp: ["프리모 상단 급수형 냉온수기 601130-C (생수통 제외) 274.3×299.7×929.6\n브리오 430 시리즈 하단 급수형 냉온수기 299.7×360.7×1059.2", "Primo top-loading dispenser 601130-C (without bottle) 274.3×299.7×929.6\nBrio 430 Series bottom-load water cooler 299.7×360.7×1059.2"],
  wheelie: ["AJ 버젯 240L 바퀴 쓰레기통 580×740×1070\n영국 테스트밸리 240L 규격 (최대) 580×740×1100", "AJ Budget 240 L wheelie bin 580×740×1070\nTest Valley (UK) 240 L spec (max) 580×740×1100"],
  wheelie120: ["엥겔스 120L 바퀴 쓰레기통 480×550×940\n크래머 MGBneo 120 (최대) 505×555×1005", "Engels 120 L wheelie bin 480×550×940\nCraemer MGBneo 120 (max) 505×555×1005"],
  wheelie360: ["데니오스 360L 바퀴 쓰레기통 625×860×1095\n영국 크로이던 360L 규격 610×880×1098", "DENIOS 360 L wheelie bin 625×860×1095\nCroydon (UK) 360 L spec 610×880×1098"],
  whistle: ["폭스40 클래식 25×51×25", "Fox 40 Classic 25×51×25"],
  winac: ["LG 휘센 오브제컬렉션 엣지 창호형 WQ06FEWB90 329×259×925\n삼성 윈도우핏 AW05B5171TWAS (5평형) 400×290×750", "LG Whisen Objet Collection Edge window AC WQ06FEWB90 329×259×925\nSamsung WindowFit AW05B5171TWAS 400×290×750"],
  wineG: ["리델 비눔 보르도 와인잔 95×95×225\n리델 비눔 보르도 그랑크뤼 108×108×265", "Riedel Vinum Bordeaux glass 95×95×225\nRiedel Vinum Bordeaux Grand Cru 108×108×265"],
  whiteG: ["에바솔로 리슬링 화이트와인잔 지름 80 · 높이 220 (300ml)\n리델 레스토랑 익스트림 리슬링/소비뇽 블랑 지름 87 · 높이 240 (490ml)\n검색 결과에 인용된 판매 페이지 치수", "Eva Solo Riesling white wine glass Ø80 · H 220 (300 ml)\nRiedel Restaurant Extreme Riesling/Sauvignon Blanc Ø87 · H 240 (490 ml)\nSizes as quoted from seller pages in search results"],
  fluteG: ["리델 비눔 샴페인 플루트 최대 지름 74 · 높이 226 (160ml)\n쇼트즈위젤 미오비노 샴페인잔 지름 74 · 높이 228 (260ml)\n검색 결과에 인용된 판매 페이지 치수", "Riedel Vinum Champagne Flute, widest Ø74 · H 226 (160 ml)\nSchott Zwiesel MioVino champagne flute Ø74 · H 228 (260 ml)\nSizes as quoted from seller pages in search results"],
  wok: ["테팔 티타늄 포스 웍 28cm 294×472×104\n테팔 토탈 논스틱 웍 28cm 288×475×120", "Tefal Titanium Force wok 28 cm 294×472×104\nTefal Total Non-Stick wok 28 cm 288×475×120"],
  wpitch: ["브리타 마렐라 정수기 물병 2.4L 258×105×258\n브리타 마렐라 XL 3.5L 258×148×258", "BRITA Marella filter jug 2.4 L 258×105×258\nBRITA Marella XL 3.5 L 258×148×258"],
  yogamat: ["만두카 PRO 6mm 660×1800×6\n만두카 PRO 롱 6mm 660×2150×6\n룰루레몬 더 매트 5mm 660×1800×5", "Manduka PRO 6 mm 660×1800×6\nManduka PRO Long 6 mm 660×2150×6\nlululemon The Mat 5 mm 660×1800×5"]
});
/* published outer sizes (W×D×H mm) of real models, second pass (sources in tools/market-sizes-sources.json) */
Object.assign(OV_EXS, {
  stickvacH: ["다이슨 V15 디텍트 250×266×1260\n다이슨 Gen5디텍트 250×276×1276", "Dyson V15 Detect 250×266×1260\nDyson Gen5detect 250×276×1276"],
  smartgl: ["레이밴 메타 웨이페어러 (스탠다드) 146×150×47\n레이밴 메타 웨이페어러 (라지) 152×155×49", "Ray-Ban Meta Wayfarer (Standard) 146×150×47\nRay-Ban Meta Wayfarer (Large) 152×155×49"],
  speakerbox: ["디붐 디투 플러스 114×90×121\n마샬 윌렌 II 100×43×100", "Divoom Ditoo Plus 114×90×121\nMarshall Willen II 100×43×100"],
  pouch13: ["톰톡 디펜더 A13 (13인치) 320×28×230\n인케이스 컴팩트 슬리브 (13인치) 349×19×248", "tomtoc Defender-A13 (13\") 320×28×230\nIncase Compact Sleeve (13\") 349×19×248"],
  pouch16: ["톰톡 디펜더 A13 (16인치) 385×40×275\n인케이스 컴팩트 슬리브 플라이트 나일론 (16인치) 381×20×274", "tomtoc Defender-A13 (16\") 385×40×275\nIncase Compact Sleeve Flight Nylon (16\") 381×20×274"],
  dbell2: ["글래디에이터핏 육각 덤벨 2kg 70×70×230\n핏컴 육각 덤벨 2kg 70×80×220", "Gladiatorfit Hex Dumbbell 2 kg 70×70×230\nFitcom Hex Dumbbell 2 kg 70×80×220"],
  dbell5: ["글래디에이터핏 육각 덤벨 5kg 95×95×280\n케이마트 육각 덤벨 5kg 108×94×285", "Gladiatorfit Hex Dumbbell 5 kg 95×95×280\nKmart Hexagonal Dumbbell 5 kg 108×94×285"],
  budsR: ["삼성 갤럭시 버즈2 프로 케이스 50×50×28\n삼성 갤럭시 버즈2 케이스 50×50×28\n삼성 갤럭시 버즈 FE 케이스 50×50×28", "Samsung Galaxy Buds2 Pro case 50×50×28\nSamsung Galaxy Buds2 case 50×50×28\nSamsung Galaxy Buds FE case 50×50×28"],
  tasklamp: ["앵글포이즈 Type 75 데스크 램프 430×195×520\n앵글포이즈 Type 80 테이블 램프 315×145×480", "Anglepoise Type 75 Desk Lamp 430×195×520\nAnglepoise Type 80 Table Lamp 315×145×480"],
  beer: ["코로나 엑스트라 355ml 병 62×62×242", "Corona Extra 355 ml bottle 62×62×242"],
  hobo: ["롱샴 르 플리아쥬 엑스트라 M 호보백 315×110×250\n롱샴 르 슬라우치 M 호보백 300×180×280", "Longchamp Le Pliage Xtra M Hobo bag 315×110×250\nLongchamp Le Slouchy M Hobo bag 300×180×280"],
  crossHL: ["롱샴 르 플리아쥬 엑스트라 L 숄더백 360×100×220\n아페쎄 드미룬 백 240×80×170", "Longchamp Le Pliage Xtra L Shoulder bag 360×100×220\nA.P.C. Demi-Lune bag 240×80×170"],
  crossRM: ["코치 태비 숄더백 26 260×70×140\n코치 태비 숄더백 26 (CH857) 260×83×152\n롱샴 르 풀로네 S 크로스백 250×75×160", "Coach Tabby Shoulder Bag 26 260×70×140\nCoach Tabby Shoulder Bag 26 (CH857) 260×83×152\nLongchamp Le Foulonné S Crossbody bag 250×75×160"],
  crossRL: ["코치 태비 숄더백 33 퀼팅 330×102×178", "Coach Tabby Shoulder Bag 33 with Quilting 330×102×178"],
  armlamp: ["캐노라 그레이 아크 플로어 램프 1000×260×1800\n메트로 레인 브루니 170cm 아치형 플로어 램프 1100×300×1700", "Canora Grey Arc Floor Lamp 1000×260×1800\nMetro Lane Bruny 170cm Arched Floor Lamp 1100×300×1700"],
  sojuG: ["비젼글래스 내열유리 소주잔 65ml 44×44×60", "Visionglass borosilicate soju glass 65 ml 44×44×60"],
  toolSand: ["3M 샌딩 블록 P60 (중목) 67×25×95\n3M 샌딩 스펀지 블록 ALOX (세목) 68×26×100", "3M Sanding Block P60 Medium 67×25×95\n3M Sanding Sponge Block ALOX Fine 68×26×100"],
  mbrushP: ["리얼테크닉 엑스트라 빅 파우더 브러시 53×39×208", "Real Techniques Extra Big Powder Brush 53×39×208"],
  dbell10: ["핏컴 육각 덤벨 10kg 139×161×310\n스벨투스 육각 덤벨 10kg 140×125×310", "Fitcom Hex Dumbbell 10 kg 139×161×310\nSveltus Hex Dumbbell 10 kg 140×125×310"],
  frame: ["엑사콤타 A4 포토프레임 218×26×305\n닐슨 알파 알루미늄 포스터 프레임 A4 219×26×306", "Exacompta Photo Frame A4 218×26×305\nNielsen Alpha Aluminium Poster Frame A4 219×26×306"],
  guitarE: ["펜더 Player II 스트라토캐스터 991×44×318\n에피폰 레스폴 스탠다드 991×51×330", "Fender Player II Stratocaster 991×44×318\nEpiphone Les Paul Standard 991×51×330"],
  micVint: ["K&M 26010 원형 받침 마이크 스탠드 (최대 높이) 250×250×1575", "K&M 26010 round-base mic stand (max height) 250×250×1575"],
  potL: ["볼라스 78640 클래식 스테인리스 곰솥 60쿼트(56.8L) 426×426×457", "Vollrath 78640 Classic stainless stock pot 60 qt 426×426×457"],
  buoy: ["Safetyware LIFEBUOY25CCS 구명환 710×105×710", "Safetyware LIFEBUOY25CCS lifebuoy 710×105×710"],
  handtruck: ["RS PRO 접이식 평판대차 120kg (손잡이 접음) 410×680×80", "RS PRO foldable flatbed platform trolley 120 kg (handle folded) 410×680×80"],
  ladderL: ["워너 7407 7피트 FRP 사다리 (펼침) 680×1245×2134", "Werner 7407 7 ft fiberglass stepladder (open) 680×1245×2134"],
  lightswitch: ["르그랑 HPM 스탠다드 2구 스위치 커버 2/770PLWE 70×12×114", "Legrand HPM Standard 2-gang switch 2/770PLWE 70×12×114"],
  powerstripF: ["벨킨 6구 멀티탭 F9P609 269×38×74", "Belkin 6-outlet power strip F9P609 269×38×74"],
  sauce: ["테팔 티타늄 엑스트라 편수냄비 18cm 200×375×115\n테팔 에베레스트 편수냄비 18cm C6362902 180×360×90\nWMF 아이코닉 편수냄비 18cm 203×392×108", "Tefal Titanium Extra saucepan 18 cm 200×375×115\nTefal Everest saucepan 18 cm C6362902 180×360×90\nWMF Iconic saucepan 18 cm 203×392×108"],
  shadow12: ["어반디케이 네이키드3 팔레트 (12색) 202×69×20", "Urban Decay Naked3 palette (12 shades) 202×69×20"],
  dmirror: ["이케아 LASSBYN 라스뷘 탁상거울 200×100×250\n이케아 KARMSUND 카름순드 탁상거울 270×120×430", "IKEA LASSBYN table mirror 200×100×250\nIKEA KARMSUND table mirror 270×120×430"],
  banner: ["Easy Signs X배너 스탠드 600×1600 600×400×1600", "Easy Signs X banner stand 600×1600 600×400×1600"],
  showerR: ["그로헤 유포리아 스마트컨트롤 시스템 310 큐브 듀오 306×441×1104", "GROHE Euphoria SmartControl System 310 Cube Duo 306×441×1104"],
  trumpet: ["블레싱 BTR-1460 학생용 트럼펫 533×152×127", "Blessing BTR-1460 student trumpet 533×152×127"],
  hulaK: ["아밀라 훌라후프 70cm 700×19×700\n데카트론 도마이오스 리듬체조 후프 65cm 650×20×650\n데카트론 도마이오스 리듬체조 후프 75cm 750×20×750", "Amila hula hoop 70 cm 700×19×700\nDecathlon Domyos rhythmic gymnastics hoop 65 cm 650×20×650\nDecathlon Domyos rhythmic gymnastics hoop 75 cm 750×20×750"],
  spray: ["러버메이드 커머셜 32oz 트리거 스프레이 9C03 86×86×244", "Rubbermaid Commercial 32 oz trigger spray bottle 9C03 86×86×244"],
  roundbrush: ["탱글티저 스몰 블로우 스타일링 라운드 툴 65×58×280", "Tangle Teezer Small Blow-Styling Round Tool 65×58×280"],
  ventR: ["탱글티저 벤티드 블로우드라이 이지 드라이 앤 고 68×35×220", "Tangle Teezer Vented Blow-Dry Easy Dry & Go 68×35×220"],
  wclockS: ["이케아 SKOGSSVALA 벽시계 240×60×240\nDecorlife 정사각 벽시계 (8445393406336) 300×45×300", "IKEA SKOGSSVALA wall clock 240×60×240\nDecorlife square wall clock (8445393406336) 300×45×300"],
  sbedD: ["이케아 BRIMNES 브림네스 수납침대+헤드보드 (160x200) 1660×2340×1110\n더브릭 Ethan 책장헤드 수납침대 (퀸) 1600×2330×1346\nGracie Oaks 책장헤드 4서랍 퀸 침대 1583×2333×1422", "IKEA BRIMNES bed frame w/ storage and headboard (160x200) 1660×2340×1110\nThe Brick Ethan storage bed w/ bookcase headboard (Queen) 1600×2330×1346\nGracie Oaks bookcase Queen bed with four drawers 1583×2333×1422"],
  scissors: ["피스카스 Renew 다용도 가위 21cm 85×210×15", "Fiskars Renew Universal Scissors 21 cm 85×210×15"],
  nameplate: ["디플렉토 데스크 명패 홀더 (JP68901) 150×55×55\n디플렉토 A5 명패 홀더 가로형 (JP48701) 210×65×75", "Deflecto Desk Name Holder (JP68901) 150×55×55\nDeflecto A5 Name Card Holder, landscape (JP48701) 210×65×75"],
  penholdR: ["오토 와이어 펜꽂이 로즈골드 78×78×100\n오토 골드 메탈 펜꽂이 82×82×100", "Otto Wire Pen Cup, rose gold 78×78×100\nOtto Gold Metal Pen Cup 82×82×100"],
  glueS: ["UHU 딱풀 40g 30×30×110\n스터디메이트 내추럴 딱풀 40g 32×32×116", "UHU Glue Stick 40g 30×30×110\nStudymate Natural Glue Stick 40g 32×32×116"],
  ruler30: ["신와 스테인리스 직자 30cm 335×25×1 (무광 실버)\n스터디메이트 재생 플라스틱 자 30cm 320×40×3\n스터디메이트 바인더 자 30cm 310×40×5", "Shinwa stainless steel rule 30 cm 335×25×1 (matt silver)\nStudymate Printed Recycled Ruler 30cm 320×40×3\nStudymate Binder Ruler 30cm 310×40×5"],
  ruler15: ["신와 스테인리스 직자 15cm 175×15×0.5\n스터디메이트 플라스틱 자 15cm 165×36×2\n레가미 미야옹 자 15cm 210×30×5", "Shinwa stainless steel rule 15 cm 175×15×0.5\nStudymate Plastic Ruler 15cm Clear 165×36×2\nLegami Meow Ruler 15cm 210×30×5"],
  cutterP: ["J.Burrows 헤비듀티 커터칼 18mm (JBOWCT004) 40×18×155\n셀코 다이캐스트 메탈 커터칼 19mm (PE358960) 75×18×214", "J.Burrows Heavy Duty 18mm Box Cutter (JBOWCT004) 40×18×155\nCelco 19mm die-cast metal utility knife (PE358960) 75×18×214"],
  glueL: ["스터디메이트 클리어 물풀 125mL 50×50×140", "Studymate Clear Gum Glue 125mL 50×50×140"],
  glueC: ["라이슨스 만능 순간접착제 20g 33×33×96\n검색 결과에 인용된 판매 페이지 치수, 축 이름은 표기되지 않음", "Rysons All Purpose Super Glue 20 g 33×33×96\nSize quoted from the shop page in search results, axes not labelled"],
  glueGun: ["보쉬 GKP 200 CE 길이 205 · 높이 175 (너비 미공개)\n대만 K-1000A 100W 38×240×230 (너비 38은 여기서 가져옴)\n검색 결과에 인용된 판매 페이지 치수, 글루스틱과 전선 제외", "Bosch GKP 200 CE L 205 · H 175 (width not published)\nK-1000A 100 W 38×240×230 (the 38 width is taken from this one)\nSizes quoted from shop pages in search results, without the stick and cord"],
  glueW: ["셀리스 아쿠아데어 익스테리어 목공풀 250ml 57×57×160\n타이트본드 III 얼티밋 목공풀 8oz(237ml) 76×38×184", "Selleys Aquadhere Exterior wood glue 250ml 57×57×160\nTitebond III Ultimate Wood Glue 8 oz (237 ml) 76×38×184"],
  pcup: ["WF Plastic 6oz 화이트 싱글월 종이컵 (CAFE6W) 73×73×77", "WF Plastic White Single Wall 6oz Paper Cup (CAFE6W) 73×73×77"],
  dhBar: ["Simplify 문걸이 10구 후크 랙 490×100×220\nRichelieu 문걸이 4구 후크 318×58×202", "Simplify over-the-door 10-hook rack 490×100×220\nRichelieu utility over-the-door hook, 4 hooks 318×58×202"],
  teapotK: ["요시엔 도코나메 큐스 아카네 160ml 130×77×71", "Yoshi-en Tokoname Kyusu Akane 160 ml 130×77×71"],
  tankBowl: ["앵커호킹 드럼형 유리 어항 2갤런 286×178×270", "Anchor Hocking Drum glass fish bowl, 2 gal 286×178×270"],
  magX: ["Robert Allen X 매거진랙 (메이플) 460×300×460\nGracie Oaks Brexlee 매거진랙 (X 프레임) 400×260×286", "Robert Allen X Magazine Rack, maple 460×300×460\nGracie Oaks Brexlee magazine rack (X frame) 400×260×286"],
  golfbagS: ["타이틀리스트 제트 블랙 프리미엄 스탠드백 (2020) 218×371×889", "Titleist Jet Black Premium Stand Bag (2020) 218×371×889"],
  golfbagC: ["캘러웨이 ORG 14 카트백 254×406×914", "Callaway ORG 14 Cart Bag 254×406×914"],
  ivpole: ["드라이브 메디컬 이코노미 수액걸이 13033 (최대 높이) 610×610×2083\n알리메드 크롬 수액 스탠드 (최대 높이) 635×635×2159", "Drive Medical Economy IV Pole 13033 (max height) 610×610×2083\nAliMed Chrome-Plated Steel IV Stand (max height) 635×635×2159"],
  pethouseD: ["이케아 루르비그 고양이 이글루 하우스 340×340×250", "IKEA LURVIG cat house, igloo 340×340×250"],
  pethouseW: ["트릭시 나투라 코티지 강아지집 M 770×880×820\n트릭시 나투라 코티지 강아지집 S-M 710×770×760\n트릭시 나투라 평지붕 강아지집 850×580×580", "TRIXIE natura Cottage Dog House M 770×880×820\nTRIXIE natura Cottage Dog House S-M 710×770×760\nTRIXIE natura Flat-Roof Dog House 850×580×580"],
  petbedR: ["이케아 우트소드 반려동물 침대 M 650×650×150\n이케아 우트소드 반려동물 침대 L 900×900×200", "IKEA UTSÅDD pet bed M 650×650×150\nIKEA UTSÅDD pet bed L 900×900×200"],
  petbedS: ["이케아 루르비그 고양이/강아지 침대 700×680×300", "IKEA LURVIG cat/dog bed 700×680×300"],
  birdS: ["페르플라스트 레코드 2 새장 390×250×410\n페르플라스트 레코드 3 새장 490×300×485\n하리 비전 새장 S 475×370×508", "Ferplast Rekord 2 bird cage 390×250×410\nFerplast Rekord 3 bird cage 490×300×485\nHari Vision bird cage, small 475×370×508"],
  trollW: ["이케아 복스난 휴지걸이 140×38×114\n이케아 칼크그룬드 휴지걸이 140×44×117\n이케아 에누덴 휴지걸이 130×90×80", "IKEA VOXNAN toilet roll holder 140×38×114\nIKEA KALKGRUND toilet roll holder 140×44×117\nIKEA ENUDDEN toilet roll holder 130×90×80"],
  tissueC: ["크리넥스 울트라 소프트 큐브 티슈 127×114×111", "Kleenex Ultra Soft cube tissue box 127×114×111"],
  hsauna: ["휴먼사우나 로벤스 LPH-300 반신욕기 520×900×720\n에버조이 온담 건식 반신욕기 585×880×680\n에버조이 온돌 건식 반신욕기 KN-102 618×828×795", "Human Sauna Lovens LPH-300 half-body sauna 520×900×720\nEverjoy ONDAM dry half-body sauna 585×880×680\nEverjoy ONDOL dry half-body sauna KN-102 618×828×795"],
  tissue: ["크리넥스 각티슈 (미국 판매, 직사각) 225×121×118", "Kleenex Trusted Care facial tissue box (rectangular) 225×121×118"],
  rtub: ["아이디얼 스탠다드 G8275 원형 월풀 욕조 1800×1800×485", "Ideal Standard G8275 round whirlpool bath 1800×1800×485"],
  steamer: ["BR 홈 30cm 3단 스텐 찜기 300×300×380\nSOGA 30cm 3단 스텐 찜기 300×300×330", "BR Home 30 cm 3-tier stainless steamer 300×300×380\nSOGA 30 cm 3-tier stainless steamer 300×300×330"],
  pillbox: ["이지도즈 7일 약통 소형 (67004) 190×70×19\n이지도즈 7일 약통 중형 (67005) 190×70×25\n이지도즈 7면 약통 159×83×19", "Ezy Dose 7-Day Pill Planner, small (67004) 190×70×19\nEzy Dose 7-Day Pill Planner, medium (67005) 190×70×25\nEzy Dose 7-Day 7-Sided Pill Reminder 159×83×19"],
  mbed2: ["웨일슬립 클래식 모션베드 트윈 SS+SS (헤드 미포함) 1800×2000×480", "Whalesleep Classic motion bed, twin SS+SS (no headboard) 1800×2000×480"],
  remoteP: ["KH 인더스트리 8버튼 펜던트 스위치 CPH08-C3C 83×38×340", "KH Industries 8-button pendant station CPH08-C3C 83×38×340"],
  petbowl: ["이케아 루르비그 반려동물 밥그릇 0.3L (핑크) 130×130×50", "IKEA LURVIG cat/dog bowl 0.3 L (pink) 130×130×50"],
  bat: ["루이빌 슬러거 BBCOR 메이플 배트 32인치 (배럴 2 5/8인치) 67×67×813", "Louisville Slugger BBCOR maple bat 32 in (2 5/8 in barrel) 67×67×813"],
  crutchF: ["드라이브 메디컬 경량 팔꿈치 목발 성인용 (1개) 122×203×848", "Drive Medical Lightweight Walking Forearm Crutch, adult (single) 122×203×848"],
  dispE: ["VEVOR 바닥형 리플렛 매거진 스탠드 475×399×1354\nAJ 프로덕츠 바닥형 브로슈어 랙 (10칸) 300×380×1610", "VEVOR floor-standing literature/magazine rack 475×399×1354\nAJ Products floor-standing brochure rack (10 compartments) 300×380×1610"],
  remoteAC: ["삼성 솔라셀 시스템에어컨 리모컨 AR-CH01 36×13×160", "Samsung solar-cell system A/C remote AR-CH01 36×13×160"],
});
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
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new BoxG(w, h, d)), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: avg ? 1 : 0.85, depthTest: !avg })); e.position.copy(isFurniture() ? new V3(product.position.x, y0 + h / 2, zf) : new V3(E.c, y0 + h / 2, zf - d / 2)); // furniture stands centred on its place; the rest line up at the front
    if (avg) e.renderOrder = 9; ovGroup.add(e);
    if (avg) { const f = new THREE.Mesh(new BoxG(w, h, d), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.1, depthWrite: false })); f.position.copy(e.position); ovGroup.add(f); } };
  all.forEach((u, i) => { if (ovIsOn(u)) put(u, OV_COL[i % OV_COL.length], false); }); // each keeps its color in the list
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
